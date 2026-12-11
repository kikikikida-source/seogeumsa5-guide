// Vercel Serverless Function: 웹 푸시 구독 저장/해제
// 필요 환경변수: SUPABASE_URL, SUPABASE_SECRET_KEY, VAPID_PUBLIC_KEY
//
//  GET    /api/push-subscribe  → { ok, publicKey, count }
//  POST   /api/push-subscribe  { subscription: { endpoint, keys: { p256dh, auth } }, topics?: ['gosi','news','deal','briefing'] }
//         topics 는 알림 주제 설정이다. 테이블에 topics 컬럼이 아직 없으면
//         구독 정보만 안전하게 저장하고(구독을 깨지 않음) topics_saved:false 로 알린다.
//  DELETE /api/push-subscribe  { endpoint }  또는  ?endpoint=...

const TABLE = 'push_subscriptions';
const TOPIC_KEYS = ['gosi', 'news', 'deal', 'briefing'];

function cleanTopics(v) {
  if (!Array.isArray(v)) return null;
  const out = [];
  v.forEach((t) => {
    const k = String(t == null ? '' : t).trim().slice(0, 20);
    if (TOPIC_KEYS.indexOf(k) >= 0 && out.indexOf(k) < 0) out.push(k);
  });
  return out;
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

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseSecret = process.env.SUPABASE_SECRET_KEY;
  const publicKey = process.env.VAPID_PUBLIC_KEY || '';
  if (!supabaseUrl || !supabaseSecret) {
    return res.status(500).json({ ok: false, error: 'server_env_missing' });
  }

  try {
    if (req.method === 'GET') {
      let count = null;
      try {
        const cRes = await fetch(`${supabaseUrl}/rest/v1/${TABLE}?select=id&limit=1`, {
          headers: { ...sbHeaders(supabaseSecret), Prefer: 'count=exact', Range: '0-0' },
        });
        const cr = cRes.headers.get('content-range') || '';
        const m = cr.match(/\/(\d+)/);
        if (m) count = parseInt(m[1], 10);
      } catch (e) {}
      return res.status(200).json({ ok: true, publicKey, count });
    }

    if (req.method === 'POST') {
      const body = parseBody(req);
      const sub = body.subscription || body;
      const endpoint = str(sub && sub.endpoint, 2000);
      const keys = (sub && sub.keys) || {};
      const p256dh = str(keys.p256dh, 500);
      const auth = str(keys.auth, 200);
      if (!endpoint || !p256dh || !auth) {
        return res.status(400).json({ ok: false, error: 'subscription_incomplete' });
      }
      const topics = cleanTopics(body.topics);
      const row = { endpoint, p256dh, auth };
      const upsert = async (withTopics) => {
        const payload = withTopics ? [{ ...row, topics: topics.join(',') }] : [row];
        return fetch(`${supabaseUrl}/rest/v1/${TABLE}?on_conflict=endpoint`, {
          method: 'POST',
          headers: {
            ...sbHeaders(supabaseSecret),
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates,return=minimal',
          },
          body: JSON.stringify(payload),
        });
      };
      let topicsSaved = false;
      let upRes = await upsert(topics !== null);
      if (upRes.ok && topics !== null) topicsSaved = true;
      /* topics 컬럼이 아직 없는 스키마에서도 구독 저장을 깨지 않는다 */
      if (!upRes.ok && topics !== null) {
        upRes = await upsert(false);
      }
      if (!upRes.ok) {
        const detail = await upRes.text().catch(() => '');
        return res.status(502).json({ ok: false, error: 'save_failed', detail: detail.slice(0, 300) });
      }
      return res.status(200).json({ ok: true, topics_saved: topicsSaved });
    }

    if (req.method === 'DELETE') {
      const body = parseBody(req);
      const endpoint = str(body.endpoint || (req.query && req.query.endpoint), 2000);
      if (!endpoint) return res.status(400).json({ ok: false, error: 'missing_endpoint' });
      const delRes = await fetch(
        `${supabaseUrl}/rest/v1/${TABLE}?endpoint=eq.${encodeURIComponent(endpoint)}`,
        { method: 'DELETE', headers: sbHeaders(supabaseSecret) }
      );
      if (!delRes.ok) return res.status(502).json({ ok: false, error: 'delete_failed' });
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  } catch (e) {
    return res.status(500).json({ ok: false, error: (e && e.message) || 'server_error' });
  }
}
