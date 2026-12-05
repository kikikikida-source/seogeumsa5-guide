// Vercel Serverless Function: 수치 정정 제보 큐 (v184)
// 필요 환경변수: SUPABASE_URL, SUPABASE_SECRET_KEY
//
//  POST /api/correction  {item, itemTitle, current, claim, evidence, contact}
//     → qa_items 테이블에 예약 닉네임 '@정정' 행으로 저장 (스키마 변경 없이 운영진 검토 큐 역할)
//  GET  /api/correction  (Authorization: Bearer <운영진 세션 토큰>)
//     → 아직 처리하지 않은 정정 제보 목록
//  POST /api/correction  {action:'resolve', id}  (운영진)
//     → 그 제보를 '처리완료'로 표시 (목록에서 내려감)
//
//  일반 Q&A 목록에서는 '@정정' 행을 빼고 보여 줍니다(api/qa.js).

const TABLE = 'qa_items';
const CORRECTION_NICK = '@정정';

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

function clean(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
}

function parsePayload(row) {
  let p = {};
  try { p = JSON.parse(row.question || '{}') || {}; } catch (e) { p = { claim: row.question || '' }; }
  return {
    id: row.id,
    item: String(p.item || ''),
    itemTitle: String(p.itemTitle || p.item || ''),
    current: String(p.current || ''),
    claim: String(p.claim || ''),
    evidence: String(p.evidence || ''),
    contact: String(p.contact || ''),
    created_at: row.created_at,
    resolved: !!row.answer,
  };
}

async function verifyAdmin(req, supabaseUrl, secret) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) return null;
  try {
    const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: secret, Authorization: `Bearer ${token}` },
    });
    if (!userRes.ok) return null;
    const me = await userRes.json();
    if (!me || !me.id) return null;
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

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseSecret = process.env.SUPABASE_SECRET_KEY;
  if (!supabaseUrl || !supabaseSecret) {
    return res.status(500).json({ ok: false, error: 'server_env_missing' });
  }

  try {
    /* ── 운영진: 목록 조회 ── */
    if (req.method === 'GET') {
      const adminId = await verifyAdmin(req, supabaseUrl, supabaseSecret);
      if (!adminId) return res.status(401).json({ ok: false, error: 'admin_required' });
      const r = await fetch(
        `${supabaseUrl}/rest/v1/${TABLE}?select=id,question,answer,created_at&nickname=eq.${encodeURIComponent(CORRECTION_NICK)}&order=created_at.desc&limit=300`,
        { headers: sbHeaders(supabaseSecret) }
      );
      const rows = await r.json();
      if (!r.ok) return res.status(502).json({ ok: false, error: 'read_failed' });
      const items = (Array.isArray(rows) ? rows : []).map(parsePayload);
      return res.status(200).json({
        ok: true,
        items: items.filter((it) => !it.resolved),
        resolved: items.filter((it) => it.resolved).length,
      });
    }

    if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method_not_allowed' });

    const body = parseBody(req);
    const action = clean(body.action, 20) || 'submit';

    /* ── 운영진: 처리완료 ── */
    if (action === 'resolve') {
      const adminId = await verifyAdmin(req, supabaseUrl, supabaseSecret);
      if (!adminId) return res.status(401).json({ ok: false, error: 'admin_required' });
      const id = clean(body.id, 40);
      if (!id) return res.status(400).json({ ok: false, error: 'missing_id' });
      const up = await fetch(
        `${supabaseUrl}/rest/v1/${TABLE}?id=eq.${encodeURIComponent(id)}&nickname=eq.${encodeURIComponent(CORRECTION_NICK)}`,
        {
          method: 'PATCH',
          headers: { ...sbHeaders(supabaseSecret), 'Content-Type': 'application/json' },
          body: JSON.stringify({ answer: '처리완료', answered_at: new Date().toISOString() }),
        }
      );
      if (!up.ok) return res.status(502).json({ ok: false, error: 'update_failed' });
      return res.status(200).json({ ok: true });
    }

    /* ── 누구나: 정정 제보 ── */
    const itemTitle = clean(body.itemTitle || body.item, 80);
    const claim = clean(body.claim, 600);
    if (itemTitle.length < 2) return res.status(400).json({ ok: false, error: 'item_required' });
    if (claim.length < 5) return res.status(400).json({ ok: false, error: 'claim_too_short' });

    const payload = {
      item: clean(body.item, 60),
      itemTitle,
      current: clean(body.current, 120),
      claim,
      evidence: clean(body.evidence, 300),
      contact: clean(body.contact, 80),
    };

    // 도배 방지: 같은 제보가 1분 안에 이미 있으면 거절
    const dupRes = await fetch(
      `${supabaseUrl}/rest/v1/${TABLE}?select=id,created_at&question=eq.${encodeURIComponent(JSON.stringify(payload))}&order=created_at.desc&limit=1`,
      { headers: sbHeaders(supabaseSecret) }
    );
    const dups = await dupRes.json();
    const dup = Array.isArray(dups) ? dups[0] : null;
    if (dup && dup.created_at && Date.now() - new Date(dup.created_at).getTime() < 60 * 1000) {
      return res.status(429).json({ ok: false, error: 'duplicate_too_soon' });
    }

    const insRes = await fetch(`${supabaseUrl}/rest/v1/${TABLE}`, {
      method: 'POST',
      headers: { ...sbHeaders(supabaseSecret), 'Content-Type': 'application/json', Prefer: 'return=representation' },
      body: JSON.stringify({ nickname: CORRECTION_NICK, question: JSON.stringify(payload) }),
    });
    const inserted = await insRes.json();
    if (!insRes.ok) return res.status(502).json({ ok: false, error: 'insert_failed' });
    const row = Array.isArray(inserted) ? inserted[0] : null;
    return res.status(200).json({ ok: true, item: row ? parsePayload(row) : null });
  } catch (e) {
    return res.status(500).json({ ok: false, error: e.message || 'server_error' });
  }
}
