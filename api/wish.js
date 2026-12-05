// Vercel Serverless Function: 희망평형 1·2·3순위 저장 · 익명 집계 (v184)
// 필요 환경변수: SUPABASE_URL, SUPABASE_SECRET_KEY
//
//  GET  /api/wish
//     → { ok, total, ranks: { '1': { '84': 12, ... }, '2': {...}, '3': {...} } }
//        profiles.prefs.wish_order 에 저장된 값만 세므로 '사이트 로그인 참여자 기준' 집계입니다.
//        이름·동호·연락처는 돌려주지 않습니다.
//  POST /api/wish  { order: ['84','99','59'] }  (Authorization: Bearer <본인 세션 토큰>)
//     → 내 프로필 prefs 에만 저장 (다른 사람 값은 건드리지 않음)
//  POST /api/wish  { action: 'clear' }
//
// 스키마 변경 없이 기존 profiles.prefs(jsonb)를 씁니다.

const TYPES = ['59', '84', '99', '116', '127', '95T', '103T'];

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

function cleanType(v) {
  const s = String(v == null ? '' : v).trim();
  return TYPES.indexOf(s) >= 0 ? s : '';
}

async function aggregate(supabaseUrl, secret) {
  const ranks = { 1: {}, 2: {}, 3: {} };
  let total = 0;
  let from = 0;
  const page = 1000;
  for (let guard = 0; guard < 10; guard++) {
    const r = await fetch(
      `${supabaseUrl}/rest/v1/profiles?select=prefs&order=created_at.asc&limit=${page}&offset=${from}`,
      { headers: sbHeaders(secret) }
    );
    const rows = await r.json();
    if (!r.ok || !Array.isArray(rows)) break;
    rows.forEach((row) => {
      const order = row && row.prefs && row.prefs.wish_order;
      if (!Array.isArray(order) || !order.length) return;
      const picked = order.slice(0, 3).map(cleanType);
      if (!picked.some(Boolean)) return;
      total += 1;
      picked.forEach((t, i) => {
        if (!t) return;
        const k = String(i + 1);
        ranks[k][t] = (ranks[k][t] || 0) + 1;
      });
    });
    if (rows.length < page) break;
    from += page;
  }
  return { total, ranks };
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseSecret = process.env.SUPABASE_SECRET_KEY;
  if (!supabaseUrl || !supabaseSecret) {
    return res.status(500).json({ ok: false, error: 'server_env_missing' });
  }

  try {
    if (req.method === 'GET') {
      const agg = await aggregate(supabaseUrl, supabaseSecret);
      return res.status(200).json({ ok: true, ...agg });
    }
    if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method_not_allowed' });

    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) return res.status(401).json({ ok: false, error: 'login_required' });

    const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: supabaseSecret, Authorization: `Bearer ${token}` },
    });
    if (!userRes.ok) return res.status(401).json({ ok: false, error: 'invalid_session' });
    const me = await userRes.json();
    if (!me || !me.id) return res.status(401).json({ ok: false, error: 'invalid_session' });

    const body = parseBody(req);
    const action = String(body.action || 'save');

    // 현재 prefs 읽기 (다른 설정을 지우지 않도록 병합)
    const curRes = await fetch(
      `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(me.id)}&select=prefs`,
      { headers: sbHeaders(supabaseSecret) }
    );
    const curRows = await curRes.json();
    const curPrefs = (Array.isArray(curRows) && curRows[0] && curRows[0].prefs) || {};
    const nextPrefs = Object.assign({}, curPrefs);

    if (action === 'clear') {
      delete nextPrefs.wish_order;
    } else {
      const order = (Array.isArray(body.order) ? body.order : []).slice(0, 3).map(cleanType);
      if (!order.length || !order[0]) {
        return res.status(400).json({ ok: false, error: 'order_required' });
      }
      nextPrefs.wish_order = order;
    }

    const up = await fetch(
      `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(me.id)}`,
      {
        method: 'PATCH',
        headers: { ...sbHeaders(supabaseSecret), 'Content-Type': 'application/json' },
        body: JSON.stringify({ prefs: nextPrefs, updated_at: new Date().toISOString() }),
      }
    );
    if (!up.ok) return res.status(502).json({ ok: false, error: 'save_failed' });

    const agg = await aggregate(supabaseUrl, supabaseSecret);
    return res.status(200).json({ ok: true, order: nextPrefs.wish_order || [], ...agg });
  } catch (e) {
    return res.status(500).json({ ok: false, error: e.message || 'server_error' });
  }
}
