// Vercel Serverless Function: 매일 아침 웹 푸시 발송
// 필요 환경변수: SUPABASE_URL, SUPABASE_SECRET_KEY, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, PUSH_CRON_SECRET
//
//  GET  /api/push-send  (x-cron-secret)                → 구독자 수만 확인
//  POST /api/push-send  (x-cron-secret)
//       { title?, body?, url?, tag?, topic?, dryRun? } → 전체 구독자(또는 topic 켠 구독자)에게 발송
//
//  v226 · 맞춤 푸시 토픽
//   topic 을 넣으면 ① 응답 payload 에 topic 이 실려 기기 서비스워커가 설정을 한 번 더 보고,
//   ② push_subscriptions.topics 컬럼이 있으면 서버에서도 그 주제를 켠 구독자만 골라 보낸다.
//   (컬럼이 없거나 아직 비어 있는 예전 구독자는 그대로 보낸다 — 기기에서 최종으로 걸러진다.)
//   topic 키: 'briefing'(아침 7시 브리핑) · 'gosi'(고시·총회 공고) · 'news'(뉴스 속보) · 'deal'(실거래 변동)
//
// 예약 작업에서는 아래처럼 호출합니다.
//   curl -s -X POST https://seogeumsa5-guide.vercel.app/api/push-send \
//        -H "x-cron-secret: $PUSH_CRON_SECRET" -H "Content-Type: application/json" \
//        -d '{"title":"오늘의 서금사5 소식","body":"오늘의 신문·실거래 시세가 올라왔습니다.","topic":"briefing"}'

import webpush from 'web-push';

const TABLE = 'push_subscriptions';
const DEFAULT_TITLE = '오늘의 서금사5 소식';
const DEFAULT_BODY = '오늘의 신문·실거래 시세·공고가 업데이트됐습니다. 눌러서 확인하세요.';
/* v226 · 알림 주제 키 — 페이지 설정 스위치와 같은 값 */
const TOPIC_KEYS = ['gosi', 'news', 'deal', 'briefing'];

/* v153 · 소유주 인증 신청 알림 — 공개 호출이지만 개인정보를 받지 않고,
   IP 1분 1회 · 서버 30초 1회로 제한합니다. (새 함수를 만들지 않고 여기에 붙임) */
const OWNER_NOTIFY = 'owner-applied';
const OWNER_TITLE = '[운영진 알림]';
const OWNER_BODY = '새 소유주 인증 신청이 접수됐습니다. 관리자 화면에서 확인하세요.';
const OWNER_URL = '/';
const OWNER_TAG = 'sg5-owner';
const OWNER_IP_WINDOW_MS = 60 * 1000;
const OWNER_GLOBAL_WINDOW_MS = 30 * 1000;
const ownerHits = new Map();
let ownerLastSentAt = 0;

async function sendToAll(subs, { title, body, url, tag, ttl, urgency }) {
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || 'mailto:kikikikida@naver.com',
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
  const payload = JSON.stringify({ title, body, url, tag });
  let sent = 0;
  let failed = 0;
  const staleIds = [];
  const errors = [];
  await Promise.all(
    subs.map(async (s) => {
      const subscription = { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } };
      try {
        await webpush.sendNotification(subscription, payload, { TTL: ttl, urgency });
        sent += 1;
      } catch (e) {
        failed += 1;
        const code = e && e.statusCode;
        if (code === 404 || code === 410) staleIds.push(s.id);
        if (errors.length < 10) errors.push({ code: code || null, message: str(e && e.body, 200) || (e && e.message) || 'send_failed' });
      }
    })
  );
  return { sent, failed, staleIds, errors };
}

async function handleOwnerNotify(req, res, supabaseUrl, supabaseSecret) {
  const now = Date.now();
  const ip =
    String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    String(req.headers['x-real-ip'] || '') ||
    'unknown';
  for (const [k, t] of ownerHits) if (now - t > OWNER_IP_WINDOW_MS * 5) ownerHits.delete(k);
  if (now - (ownerHits.get(ip) || 0) < OWNER_IP_WINDOW_MS) {
    return res.status(429).json({ ok: false, error: 'too_many_requests' });
  }
  ownerHits.set(ip, now);
  if (now - ownerLastSentAt < OWNER_GLOBAL_WINDOW_MS) {
    return res.status(200).json({ ok: true, skipped: 'recent_notify' });
  }
  ownerLastSentAt = now;
  try {
    const subs = await loadSubscriptions(supabaseUrl, supabaseSecret);
    if (!subs.length) return res.status(200).json({ ok: true, total: 0, sent: 0, note: 'no_subscribers' });
    const r = await sendToAll(subs, {
      title: OWNER_TITLE, body: OWNER_BODY, url: OWNER_URL, tag: OWNER_TAG,
      ttl: 60 * 60 * 6, urgency: 'high'
    });
    if (r.staleIds.length) await removeStale(supabaseUrl, supabaseSecret, r.staleIds);
    return res.status(200).json({ ok: true, total: subs.length, sent: r.sent, failed: r.failed, removed: r.staleIds.length });
  } catch (e) {
    return res.status(500).json({ ok: false, error: (e && e.message) || 'server_error' });
  }
}

function sbHeaders(secret) {
  return { apikey: secret, Authorization: `Bearer ${secret}` };
}

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body || '{}'); } catch (e) { return {}; }
  }
  return req.body;
}

function str(v, max) {
  return String(v == null ? '' : v).trim().slice(0, max);
}

async function loadSubscriptions(supabaseUrl, secret, withTopics) {
  const out = [];
  const pageSize = 1000;
  const select = withTopics ? 'id,endpoint,p256dh,auth,topics' : 'id,endpoint,p256dh,auth';
  for (let from = 0; from < 20000; from += pageSize) {
    const r = await fetch(
      `${supabaseUrl}/rest/v1/${TABLE}?select=${select}&order=created_at.asc&limit=${pageSize}&offset=${from}`,
      { headers: sbHeaders(secret) }
    );
    if (!r.ok) throw new Error('subscription_read_failed');
    const rows = await r.json();
    if (!Array.isArray(rows) || !rows.length) break;
    out.push(...rows);
    if (rows.length < pageSize) break;
  }
  return out;
}

/* v226 · topics 컬럼이 있는 스키마인지 확인한다(없으면 알림을 깨지 않고 컬럼 없이 읽는다) */
async function hasTopicsColumn(supabaseUrl, secret) {
  try {
    const r = await fetch(`${supabaseUrl}/rest/v1/${TABLE}?select=id,topics&limit=1`, {
      headers: sbHeaders(secret),
    });
    return r.ok;
  } catch (e) {
    return false;
  }
}

/* topics 는 'gosi,news' 같은 콤마 문자열이다.
   비어 있으면(예전 구독자·아직 저장 전) 보낸다 — 기기 서비스워커가 설정을 보고 최종으로 거른다. */
function topicsAllow(csv, topic) {
  const s = String(csv == null ? '' : csv).trim();
  if (!s) return true;
  return s.split(',').map((x) => x.trim()).filter(Boolean).indexOf(topic) >= 0;
}

async function removeStale(supabaseUrl, secret, ids) {
  if (!ids.length) return;
  const list = ids.map((id) => `"${id}"`).join(',');
  await fetch(`${supabaseUrl}/rest/v1/${TABLE}?id=in.(${encodeURIComponent(list)})`, {
    method: 'DELETE',
    headers: sbHeaders(secret),
  });
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseSecret = process.env.SUPABASE_SECRET_KEY;
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const cronSecret = process.env.PUSH_CRON_SECRET;

  if (!supabaseUrl || !supabaseSecret || !publicKey || !privateKey || !cronSecret) {
    return res.status(500).json({ ok: false, error: 'server_env_missing' });
  }

  /* v153 · 소유주 인증 신청 → 운영진 알림 (비밀키 없이 호출, 개인정보 없음) */
  if (req.method === 'POST' && str(parseBody(req).notify, 40) === OWNER_NOTIFY) {
    return handleOwnerNotify(req, res, supabaseUrl, supabaseSecret);
  }

  const given =
    str(req.headers['x-cron-secret'], 200) ||
    str(req.query && req.query.secret, 200) ||
    str(parseBody(req).secret, 200);
  if (given !== cronSecret) {
    return res.status(401).json({ ok: false, error: 'bad_cron_secret' });
  }

  try {
    /* v226 · topic 이 오면 서버에서도 걸러 본다(컬럼이 없으면 그냥 전체 발송) */
    const body = req.method === 'POST' ? parseBody(req) : {};
    const topic = str(body.topic, 20);
    const wantTopics = !!topic;
    const withTopics = wantTopics ? await hasTopicsColumn(supabaseUrl, supabaseSecret) : false;
    const subs = await loadSubscriptions(supabaseUrl, supabaseSecret, withTopics);
    const targets = withTopics ? subs.filter((s) => topicsAllow(s.topics, topic)) : subs;
    const topicInfo = {
      topic: topic || null,
      topic_known: !topic || TOPIC_KEYS.indexOf(topic) >= 0,
      topics_column: withTopics,
    };

    if (req.method === 'GET') {
      return res.status(200).json({ ok: true, subscribers: subs.length, ...topicInfo });
    }
    if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method_not_allowed' });

    const title = str(body.title, 80) || DEFAULT_TITLE;
    const message = str(body.body, 300) || DEFAULT_BODY;
    const url = str(body.url, 300) || '/?view=news';
    const tag = str(body.tag, 40) || 'sg5-daily';

    if (body.dryRun) {
      return res.status(200).json({
        ok: true,
        dryRun: true,
        subscribers: subs.length,
        matched: targets.length,
        ...topicInfo,
        title,
        body: message,
        url,
      });
    }
    if (!targets.length) {
      return res.status(200).json({
        ok: true,
        total: subs.length,
        matched: 0,
        sent: 0,
        failed: 0,
        removed: 0,
        ...topicInfo,
        note: subs.length ? 'no_subscribers_for_topic' : 'no_subscribers',
      });
    }

    webpush.setVapidDetails(
      process.env.VAPID_SUBJECT || 'mailto:kikikikida@naver.com',
      publicKey,
      privateKey
    );

    const payload = JSON.stringify(topic ? { title, body: message, url, tag, topic } : { title, body: message, url, tag });
    let sent = 0;
    let failed = 0;
    const staleIds = [];
    const errors = [];

    await Promise.all(
      targets.map(async (s) => {
        const subscription = { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } };
        try {
          await webpush.sendNotification(subscription, payload, { TTL: 60 * 60 * 12, urgency: 'normal' });
          sent += 1;
        } catch (e) {
          failed += 1;
          const code = e && e.statusCode;
          if (code === 404 || code === 410) staleIds.push(s.id);
          if (errors.length < 10) errors.push({ code: code || null, message: str(e && e.body, 200) || (e && e.message) || 'send_failed' });
        }
      })
    );

    await removeStale(supabaseUrl, supabaseSecret, staleIds);

    return res.status(200).json({
      ok: true,
      total: subs.length,
      matched: targets.length,
      sent,
      failed,
      removed: staleIds.length,
      ...topicInfo,
      errors,
    });
  } catch (e) {
    return res.status(500).json({ ok: false, error: (e && e.message) || 'server_error' });
  }
}
