// Vercel Serverless Function: 조합원 Q&A(전체 공유) API
// 필요 환경변수: SUPABASE_URL, SUPABASE_SECRET_KEY
//
//  GET  /api/qa                     → 질문 목록(답변완료·고정 상단 정렬)
//  POST /api/qa  {action:'ask', nickname, question}
//  POST /api/qa  {action:'answer', id, answer}   (관리자: Authorization: Bearer <Supabase 세션 토큰>)
//  POST /api/qa  {action:'pin', id, pinned}      (관리자)
//  POST /api/qa  {action:'delete', id}           (관리자)

const TABLE = 'qa_items';
const SELECT = 'id,nickname,question,answer,answered_at,pinned,created_at';
const ORDER = 'pinned.desc,answered_at.desc.nullslast,created_at.desc';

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
    /* ── 1) 목록 조회 ── */
    if (req.method === 'GET') {
      const r = await fetch(`${supabaseUrl}/rest/v1/${TABLE}?select=${SELECT}&order=${ORDER}&limit=300`, {
        headers: sbHeaders(supabaseSecret),
      });
      const rows = await r.json();
      if (!r.ok) return res.status(502).json({ ok: false, error: 'read_failed', detail: rows });
      return res.status(200).json({ ok: true, items: Array.isArray(rows) ? rows : [] });
    }

    if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method_not_allowed' });

    const body = parseBody(req);
    const action = clean(body.action, 20) || 'ask';

    /* ── 2) 질문 등록 (누구나) ── */
    if (action === 'ask') {
      const nickname = clean(body.nickname, 20);
      const question = clean(body.question, 300);
      if (nickname.length < 1) return res.status(400).json({ ok: false, error: 'nickname_required' });
      if (question.length < 5) return res.status(400).json({ ok: false, error: 'question_too_short' });
      if (/(https?:\/\/|www\.)/i.test(question)) {
        return res.status(400).json({ ok: false, error: 'link_not_allowed' });
      }

      // 도배 방지: 같은 내용의 글이 1분 안에 이미 있으면 거절
      const dupRes = await fetch(
        `${supabaseUrl}/rest/v1/${TABLE}?select=id,created_at&question=eq.${encodeURIComponent(question)}&order=created_at.desc&limit=1`,
        { headers: sbHeaders(supabaseSecret) }
      );
      const dups = await dupRes.json();
      const dup = Array.isArray(dups) ? dups[0] : null;
      if (dup && dup.created_at && Date.now() - new Date(dup.created_at).getTime() < 60 * 1000) {
        return res.status(429).json({ ok: false, error: 'duplicate_too_soon' });
      }

      const insRes = await fetch(`${supabaseUrl}/rest/v1/${TABLE}`, {
        method: 'POST',
        headers: {
          ...sbHeaders(supabaseSecret),
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        },
        body: JSON.stringify({ nickname, question }),
      });
      const inserted = await insRes.json();
      if (!insRes.ok) return res.status(502).json({ ok: false, error: 'insert_failed', detail: inserted });
      return res.status(200).json({ ok: true, item: Array.isArray(inserted) ? inserted[0] : null });
    }

    /* ── 3) 이하 관리는 관리자(Supabase role=admin)만 ── */
    const adminId = await verifyAdmin(req, supabaseUrl, supabaseSecret);
    if (!adminId) return res.status(401).json({ ok: false, error: 'admin_required' });

    const id = clean(body.id, 40);
    if (!id) return res.status(400).json({ ok: false, error: 'missing_id' });

    if (action === 'answer') {
      const answer = clean(body.answer, 600);
      if (answer.length < 2) return res.status(400).json({ ok: false, error: 'answer_too_short' });
      const upRes = await fetch(`${supabaseUrl}/rest/v1/${TABLE}?id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          ...sbHeaders(supabaseSecret),
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        },
        body: JSON.stringify({ answer, answered_at: new Date().toISOString() }),
      });
      const up = await upRes.json();
      if (!upRes.ok) return res.status(502).json({ ok: false, error: 'update_failed', detail: up });
      return res.status(200).json({ ok: true, item: Array.isArray(up) ? up[0] : null });
    }

    if (action === 'pin') {
      const pinned = !!body.pinned;
      const upRes = await fetch(`${supabaseUrl}/rest/v1/${TABLE}?id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          ...sbHeaders(supabaseSecret),
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        },
        body: JSON.stringify({ pinned }),
      });
      const up = await upRes.json();
      if (!upRes.ok) return res.status(502).json({ ok: false, error: 'update_failed', detail: up });
      return res.status(200).json({ ok: true, item: Array.isArray(up) ? up[0] : null });
    }

    if (action === 'delete') {
      const delRes = await fetch(`${supabaseUrl}/rest/v1/${TABLE}?id=eq.${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: sbHeaders(supabaseSecret),
      });
      if (!delRes.ok) return res.status(502).json({ ok: false, error: 'delete_failed' });
      return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ ok: false, error: 'unknown_action' });
  } catch (e) {
    return res.status(500).json({ ok: false, error: (e && e.message) || 'server_error' });
  }
}
