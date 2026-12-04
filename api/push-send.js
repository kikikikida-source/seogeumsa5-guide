// Vercel Serverless Function: 매일 아침 웹 푸시 발송
// 필요 환경변수: SUPABASE_URL, SUPABASE_SECRET_KEY, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, PUSH_CRON_SECRET
//
//  GET  /api/push-send  (x-cron-secret)                → 구독자 수만 확인
//  POST /api/push-send  (x-cron-secret)
//       { title?, body?, url?, tag?, dryRun? }        → 전체 구독자에게 발송
//
// 예약 작업에서는 아래처럼 호출합니다.
//   curl -s -X POST https://seogeumsa5-guide.vercel.app/api/push-send \
//        -H "x-cron-secret: $PUSH_CRON_SECRET" -H "Content-Type: application/json" \
//        -d '{"title":"오늘의 서금사5 소식","body":"오늘의 신문·실거래 시세가 올라왔습니다."}'

import webpush from 'web-push';

const TABLE = 'push_subscriptions';
const DEFAULT_TITLE = '오늘의 서금사5 소식';
const DEFAULT_BODY = '오늘의 신문·실거래 시세·공고가 업데이트됐습니다. 눌러서 확인하세요.';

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

async function loadSubscriptions(supabaseUrl, secret) {
  const out = [];
  const pageSize = 1000;
  for (let from = 0; from < 20000; from += pageSize) {
    const r = await fetch(
      `${supabaseUrl}/rest/v1/${TABLE}?select=id,endpoint,p256dh,auth&order=created_at.asc&limit=${pageSize}&offset=${from}`,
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

  const given =
    str(req.headers['x-cron-secret'], 200) ||
    str(req.query && req.query.secret, 200) ||
    str(parseBody(req).secret, 200);
  if (given !== cronSecret) {
    return res.status(401).json({ ok: false, error: 'bad_cron_secret' });
  }

  try {
    const subs = await loadSubscriptions(supabaseUrl, supabaseSecret);

    if (req.method === 'GET') {
      return res.status(200).json({ ok: true, subscribers: subs.length });
    }
    if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method_not_allowed' });

    const body = parseBody(req);
    const title = str(body.title, 80) || DEFAULT_TITLE;
    const message = str(body.body, 300) || DEFAULT_BODY;
    const url = str(body.url, 300) || '/?view=news';
    const tag = str(body.tag, 40) || 'sg5-daily';

    if (body.dryRun) {
      return res.status(200).json({ ok: true, dryRun: true, subscribers: subs.length, title, body: message, url });
    }
    if (!subs.length) {
      return res.status(200).json({ ok: true, total: 0, sent: 0, failed: 0, removed: 0, note: 'no_subscribers' });
    }

    webpush.setVapidDetails(
      process.env.VAPID_SUBJECT || 'mailto:kikikikida@naver.com',
      publicKey,
      privateKey
    );

    const payload = JSON.stringify({ title, body: message, url, tag });
    let sent = 0;
    let failed = 0;
    const staleIds = [];
    const errors = [];

    await Promise.all(
      subs.map(async (s) => {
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
      sent,
      failed,
      removed: staleIds.length,
      errors,
    });
  } catch (e) {
    return res.status(500).json({ ok: false, error: (e && e.message) || 'server_error' });
  }
}
