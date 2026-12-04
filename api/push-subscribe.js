// Vercel Serverless Function: 웹 푸시 구독 저장/해제
// 필요 환경변수: SUPABASE_URL, SUPABASE_SECRET_KEY, VAPID_PUBLIC_KEY
//
//  GET    /api/push-subscribe  → { ok, publicKey, count }
//  POST   /api/push-subscribe  { subscription: { endpoint, keys: { p256dh, auth } } }
//  DELETE /api/push-subscribe  { endpoint }  또는  ?endpoint=...

const TABLE = 'push_subscriptions';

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
      const upRes = await fetch(`${supabaseUrl}/rest/v1/${TABLE}?on_conflict=endpoint`, {
        method: 'POST',
        headers: {
          ...sbHeaders(supabaseSecret),
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=minimal',
        },
        body: JSON.stringify([{ endpoint, p256dh, auth }]),
      });
      if (!upRes.ok) {
        const detail = await upRes.text().catch(() => '');
        return res.status(502).json({ ok: false, error: 'save_failed', detail: detail.slice(0, 300) });
      }
      return res.status(200).json({ ok: true });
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
