// Vercel Serverless Function: 조합원 Q&A(전체 공유) API
// 필요 환경변수: SUPABASE_URL, SUPABASE_SECRET_KEY
//
//  GET  /api/qa                     → 질문 목록(답변완료·고정 상단 정렬)
//  GET  /api/qa?type=notice         → 관리자 공지 목록(고정 상단)
//  POST /api/qa  {action:'ask', nickname, question}
//  POST /api/qa  {action:'answer', id, answer}   (관리자: Authorization: Bearer <Supabase 세션 토큰>)
//  POST /api/qa  {action:'pin', id, pinned}      (관리자 · 공지 고정에도 사용)
//  POST /api/qa  {action:'delete', id}           (관리자 · 공지 삭제에도 사용)
//  POST /api/qa  {action:'notice-add', title, body, pinned}  (관리자)

const TABLE = 'qa_items';
const SELECT = 'id,nickname,question,answer,answered_at,pinned,created_at';
const ORDER = 'pinned.desc,answered_at.desc.nullslast,created_at.desc';
/* 관리자 공지는 같은 테이블에 예약 닉네임으로 저장합니다(스키마 변경 없이 v157).
   question = 제목, answer = 본문, pinned = 상단 고정. 일반 질문 목록에서는 빼고 내려 줍니다. */
const NOTICE_NICK = '@공지';
/* v184 정정 제보는 같은 테이블에 예약 닉네임으로 쌓입니다(운영진 검토 큐).
   일반 질문 목록에서는 빼고 내려 줍니다. */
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
      const isNotice = String((req.query && req.query.type) || '') === 'notice';
      const isCorrection = String((req.query && req.query.type) || '') === 'correction';
      if (isCorrection) {
        /* v184 · 정정 제보 큐는 운영진만 */
        const adminId = await verifyAdmin(req, supabaseUrl, supabaseSecret);
        if (!adminId) return res.status(401).json({ ok: false, error: 'admin_required' });
        const cr = await fetch(
          `${supabaseUrl}/rest/v1/${TABLE}?select=id,question,answer,created_at&nickname=eq.${encodeURIComponent(CORRECTION_NICK)}&order=created_at.desc&limit=300`,
          { headers: sbHeaders(supabaseSecret) }
        );
        const crows = await cr.json();
        if (!cr.ok) return res.status(502).json({ ok: false, error: 'read_failed' });
        const parsed = (Array.isArray(crows) ? crows : []).map((row) => {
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
        });
        return res.status(200).json({
          ok: true,
          items: parsed.filter((it) => !it.resolved),
          resolved: parsed.filter((it) => it.resolved).length,
        });
      }
      const filter = isNotice
        ? `nickname=eq.${encodeURIComponent(NOTICE_NICK)}`
        : `nickname=neq.${encodeURIComponent(NOTICE_NICK)}`;
      const order = isNotice ? 'pinned.desc,created_at.desc' : ORDER;
      const r = await fetch(`${supabaseUrl}/rest/v1/${TABLE}?select=${SELECT}&${filter}&order=${order}&limit=300`, {
        headers: sbHeaders(supabaseSecret),
      });
      const rows = await r.json();
      if (!r.ok) return res.status(502).json({ ok: false, error: 'read_failed', detail: rows });
      if (isNotice) {
        const notices = (Array.isArray(rows) ? rows : []).map((it) => ({
          id: it.id,
          title: it.question || '',
          body: it.answer || '',
          pinned: !!it.pinned,
          created_at: it.created_at,
        }));
        return res.status(200).json({ ok: true, notices });
      }
      const items = (Array.isArray(rows) ? rows : []).filter((it) => it && it.nickname !== CORRECTION_NICK);
      return res.status(200).json({ ok: true, items });
    }

    if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method_not_allowed' });

    const body = parseBody(req);
    const action = clean(body.action, 20) || 'ask';

    /* ── 2) 질문 등록 (누구나) ── */
    if (action === 'ask') {
      const nickname = clean(body.nickname, 20);
      const question = clean(body.question, 300);
      if (nickname.length < 1) return res.status(400).json({ ok: false, error: 'nickname_required' });
      if (nickname === NOTICE_NICK) return res.status(400).json({ ok: false, error: 'reserved_nickname' });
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

    /* ── 2-2) 수치 정정 제보 (누구나 · 운영진 검토 큐로) ── */
    if (action === 'correction') {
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
      return res.status(200).json({ ok: true, item: Array.isArray(inserted) ? inserted[0] : null });
    }

    /* ── 3) 이하 관리는 관리자(Supabase role=admin)만 ── */
    const adminId = await verifyAdmin(req, supabaseUrl, supabaseSecret);
    if (!adminId) return res.status(401).json({ ok: false, error: 'admin_required' });

    /* 3-1) 공지 등록 (v157) — 같은 테이블에 예약 닉네임으로 저장 */
    if (action === 'notice-add') {
      const title = clean(body.title, 80);
      const text = clean(body.body, 800);
      const pinned = body.pinned !== false;
      if (title.length < 2) return res.status(400).json({ ok: false, error: 'title_too_short' });
      if (text.length < 2) return res.status(400).json({ ok: false, error: 'body_too_short' });
      const insRes = await fetch(`${supabaseUrl}/rest/v1/${TABLE}`, {
        method: 'POST',
        headers: {
          ...sbHeaders(supabaseSecret),
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        },
        body: JSON.stringify({
          nickname: NOTICE_NICK,
          question: title,
          answer: text,
          answered_at: new Date().toISOString(),
          pinned: pinned,
        }),
      });
      const inserted = await insRes.json();
      if (!insRes.ok) return res.status(502).json({ ok: false, error: 'insert_failed', detail: inserted });
      const row = Array.isArray(inserted) ? inserted[0] : null;
      return res.status(200).json({
        ok: true,
        notice: row ? { id: row.id, title: row.question, body: row.answer, pinned: !!row.pinned, created_at: row.created_at } : null,
      });
    }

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

    if (action === 'correction-resolve') {
      const upRes = await fetch(
        `${supabaseUrl}/rest/v1/${TABLE}?id=eq.${encodeURIComponent(id)}&nickname=eq.${encodeURIComponent(CORRECTION_NICK)}`,
        {
          method: 'PATCH',
          headers: { ...sbHeaders(supabaseSecret), 'Content-Type': 'application/json' },
          body: JSON.stringify({ answer: '처리완료', answered_at: new Date().toISOString() }),
        }
      );
      if (!upRes.ok) return res.status(502).json({ ok: false, error: 'update_failed' });
      return res.status(200).json({ ok: true });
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
