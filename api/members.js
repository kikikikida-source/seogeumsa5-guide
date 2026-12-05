// Vercel Serverless Function: 조합원 회원 API
// 필요 환경변수: SUPABASE_URL, SUPABASE_SECRET_KEY
//
//  ── v184 추가 (Hobby 플랜 함수 12개 제한 때문에 새 파일 대신 여기에 합쳤습니다) ──
//  DELETE /api/members                       내 계정 탈퇴 (Authorization: Bearer <본인 세션>)
//  GET    /api/members?wish=1                희망평형 익명 집계
//  POST   /api/members {action:'wish-save', order:['84','99','59']}   내 순위 저장
//  POST   /api/members {action:'wish-clear'}
//
//  ── 기존 (관리자 전용) ──
//  GET  /api/members            → 전체 회원 목록
//  POST /api/members            → {targetId, role, status} 상태/권한 변경

const WISH_TYPES = ['59', '84', '99', '116', '127', '95T', '103T'];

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
  return WISH_TYPES.indexOf(s) >= 0 ? s : '';
}

async function verifyUser(req, supabaseUrl, secret) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) return null;
  try {
    const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: secret, Authorization: `Bearer ${token}` },
    });
    if (!userRes.ok) return null;
    const me = await userRes.json();
    return me && me.id ? me : null;
  } catch (e) {
    return null;
  }
}

async function verifyAdmin(me, supabaseUrl, secret) {
  if (!me || !me.id) return null;
  try {
    const profRes = await fetch(
      `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(me.id)}&select=id,role`,
      { headers: sbHeaders(secret) }
    );
    const profs = await profRes.json();
    const prof = Array.isArray(profs) ? profs[0] : null;
    if (!prof || prof.role !== 'admin') return null;
    return prof.id;
  } catch (e) {
    return null;
  }
}

async function wishAggregate(supabaseUrl, secret) {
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
    /* ── v184 · 희망평형 익명 집계 (누구나) ── */
    if (req.method === 'GET' && String((req.query && req.query.wish) || '') === '1') {
      const agg = await wishAggregate(supabaseUrl, supabaseSecret);
      return res.status(200).json({ ok: true, ...agg });
    }

    /* ── v184 · 내 계정 탈퇴 (본인만) ── */
    if (req.method === 'DELETE') {
      const me = await verifyUser(req, supabaseUrl, supabaseSecret);
      if (!me) return res.status(401).json({ ok: false, error: 'login_required' });

      const delProf = await fetch(
        `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(me.id)}`,
        { method: 'DELETE', headers: sbHeaders(supabaseSecret) }
      );
      if (!delProf.ok) {
        const detail = await delProf.text().catch(() => '');
        return res.status(502).json({ ok: false, error: 'profile_delete_failed', detail });
      }
      const delUser = await fetch(
        `${supabaseUrl}/auth/v1/admin/users/${encodeURIComponent(me.id)}`,
        { method: 'DELETE', headers: sbHeaders(supabaseSecret) }
      );
      if (!delUser.ok) {
        const detail = await delUser.text().catch(() => '');
        return res.status(502).json({ ok: false, error: 'auth_delete_failed', detail });
      }
      return res.status(200).json({ ok: true, deleted: true });
    }

    const body = req.method === 'POST' ? parseBody(req) : {};
    const action = String(body.action || '');

    /* ── v184 · 내 희망평형 순위 저장 (본인만) ── */
    if (req.method === 'POST' && (action === 'wish-save' || action === 'wish-clear')) {
      const me = await verifyUser(req, supabaseUrl, supabaseSecret);
      if (!me) return res.status(401).json({ ok: false, error: 'login_required' });

      const curRes = await fetch(
        `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(me.id)}&select=prefs`,
        { headers: sbHeaders(supabaseSecret) }
      );
      const curRows = await curRes.json();
      const curPrefs = (Array.isArray(curRows) && curRows[0] && curRows[0].prefs) || {};
      const nextPrefs = Object.assign({}, curPrefs);

      if (action === 'wish-clear') {
        delete nextPrefs.wish_order;
      } else {
        const order = (Array.isArray(body.order) ? body.order : []).slice(0, 3).map(cleanType);
        if (!order.length || !order[0]) return res.status(400).json({ ok: false, error: 'order_required' });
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

      const agg = await wishAggregate(supabaseUrl, supabaseSecret);
      return res.status(200).json({ ok: true, order: nextPrefs.wish_order || [], ...agg });
    }

    /* ── 기존 · 관리자 전용 ── */
    const me = await verifyUser(req, supabaseUrl, supabaseSecret);
    if (!me) return res.status(401).json({ ok: false, error: 'login_required' });
    const adminId = await verifyAdmin(me, supabaseUrl, supabaseSecret);
    if (!adminId) return res.status(403).json({ ok: false, error: 'admin_only' });

    if (req.method === 'GET') {
      const listRes = await fetch(
        `${supabaseUrl}/rest/v1/profiles?select=id,username,nickname,email,provider,role,status,dong_ho,created_at&order=created_at.desc&limit=200`,
        { headers: sbHeaders(supabaseSecret) }
      );
      const members = await listRes.json();
      return res.status(200).json({ ok: true, members: Array.isArray(members) ? members : [] });
    }

    if (req.method === 'POST') {
      const { targetId, role, status } = body;
      if (!targetId) return res.status(400).json({ ok: false, error: 'missing_target' });

      const patch = { updated_at: new Date().toISOString() };
      if (role === 'member' || role === 'admin') patch.role = role;
      if (status === 'active' || status === 'pending' || status === 'suspended') patch.status = status;

      const updRes = await fetch(
        `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(targetId)}`,
        {
          method: 'PATCH',
          headers: {
            ...sbHeaders(supabaseSecret),
            'Content-Type': 'application/json',
            Prefer: 'return=representation',
          },
          body: JSON.stringify(patch),
        }
      );
      const updated = await updRes.json();
      return res.status(200).json({ ok: true, member: Array.isArray(updated) ? updated[0] : null });
    }

    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  } catch (e) {
    return res.status(500).json({ ok: false, error: e.message || 'server_error' });
  }
}
