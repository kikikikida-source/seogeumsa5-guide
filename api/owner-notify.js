// Vercel Serverless Function: 소유주 인증 신청 접수 시 운영진 웹 푸시 알림
//
//  POST /api/owner-notify   (본문 없음 · 개인정보를 받지 않습니다)
//     → push_subscriptions 의 모든 기기로 "[운영진 알림] 새 소유주 인증 신청이 접수됐습니다" 발송
//
// 설계 원칙
//  · 신청자 이름·주소·지번 같은 개인정보는 받지도, 넘기지도 않습니다. "신청이 왔다"만 알립니다.
//  · 푸시 발송에 필요한 비밀키(VAPID·Supabase)는 서버 환경변수에만 있습니다.
//  · 누구나 호출할 수 있는 공개 엔드포인트이므로 IP당 1분 1회, 서버 전체 30초 1회로 제한합니다.
//
// 필요 환경변수: SUPABASE_URL, SUPABASE_SECRET_KEY, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY
//   (push-send 와 같은 값을 씁니다)

import webpush from 'web-push';

const TABLE = 'push_subscriptions';
const TITLE = '[운영진 알림]';
const BODY = '새 소유주 인증 신청이 접수됐습니다. 관리자 화면에서 확인하세요.';
const URL_PATH = '/';
const TAG = 'sg5-owner';

const IP_WINDOW_MS = 60 * 1000;      // 같은 IP 1분에 1회
const GLOBAL_WINDOW_MS = 30 * 1000;  // 서버 전체 30초에 1회
const hits = new Map();
let lastSentAt = 0;

function sbHeaders(secret) {
  return { apikey: secret, Authorization: `Bearer ${secret}` };
}

async function loadSubscriptions(supabaseUrl, secret) {
  const out = [];
  const pageSize = 1000;
  for (let from = 0; from < 5000; from += pageSize) {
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

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  const now = Date.now();
  const ip =
    String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    String(req.headers['x-real-ip'] || '') ||
    'unknown';

  // 인스턴스가 오래 살아남지 않아도, 연속 도배는 이 선에서 막습니다.
  for (const [k, t] of hits) if (now - t > IP_WINDOW_MS * 5) hits.delete(k);
  if (now - (hits.get(ip) || 0) < IP_WINDOW_MS) {
    return res.status(429).json({ ok: false, error: 'too_many_requests' });
  }
  hits.set(ip, now);

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseSecret = process.env.SUPABASE_SECRET_KEY;
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;

  if (!supabaseUrl || !supabaseSecret || !publicKey || !privateKey) {
    return res.status(500).json({ ok: false, error: 'server_env_missing' });
  }

  if (now - lastSentAt < GLOBAL_WINDOW_MS) {
    return res.status(200).json({ ok: true, skipped: 'recent_notify' });
  }
  lastSentAt = now;

  try {
    const subs = await loadSubscriptions(supabaseUrl, supabaseSecret);
    if (!subs.length) {
      return res.status(200).json({ ok: true, total: 0, sent: 0, note: 'no_subscribers' });
    }

    webpush.setVapidDetails(
      process.env.VAPID_SUBJECT || 'mailto:kikikikida@naver.com',
      publicKey,
      privateKey
    );

    const payload = JSON.stringify({ title: TITLE, body: BODY, url: URL_PATH, tag: TAG });
    let sent = 0;
    let failed = 0;
    const stale = [];

    await Promise.all(
      subs.map(async (s) => {
        const subscription = { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } };
        try {
          await webpush.sendNotification(subscription, payload, { TTL: 60 * 60 * 6, urgency: 'high' });
          sent += 1;
        } catch (e) {
          failed += 1;
          const code = e && e.statusCode;
          if (code === 404 || code === 410) stale.push(s.id);
        }
      })
    );

    if (stale.length) {
      const list = stale.map((id) => `"${id}"`).join(',');
      await fetch(`${supabaseUrl}/rest/v1/${TABLE}?id=in.(${encodeURIComponent(list)})`, {
        method: 'DELETE',
        headers: sbHeaders(supabaseSecret),
      }).catch(() => {});
    }

    return res.status(200).json({ ok: true, total: subs.length, sent, failed, removed: stale.length });
  } catch (e) {
    return res.status(500).json({ ok: false, error: (e && e.message) || 'server_error' });
  }
}
