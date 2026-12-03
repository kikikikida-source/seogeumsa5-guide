// Vercel Serverless Function: 조합원 회원관리 API (관리자 전용 목록 조회 및 상태/권한 변경)
// 필요 환경변수: SUPABASE_URL, SUPABASE_SECRET_KEY

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseSecret = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !supabaseSecret) {
    return res.status(500).json({ ok: false, error: 'server_env_missing' });
  }

  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    return res.status(401).json({ ok: false, error: 'login_required' });
  }

  try {
    // 1. 요청자 JWT 검증
    const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: supabaseSecret, Authorization: `Bearer ${token}` },
    });
    if (!userRes.ok) {
      return res.status(401).json({ ok: false, error: 'invalid_session' });
    }
    const me = await userRes.json();

    // 2. 요청자의 profiles.role 확인
    const myProfRes = await fetch(
      `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(me.id)}&select=id,role,username,nickname`,
      { headers: { apikey: supabaseSecret, Authorization: `Bearer ${supabaseSecret}` } }
    );
    const myProfs = await myProfRes.json();
    const myProf = Array.isArray(myProfs) && myProfs[0];
    if (!myProf || myProf.role !== 'admin') {
      return res.status(403).json({ ok: false, error: 'admin_only' });
    }

    // 3. GET: 전체 회원 목록 조회
    if (req.method === 'GET') {
      const listRes = await fetch(
        `${supabaseUrl}/rest/v1/profiles?select=id,username,nickname,email,provider,role,status,dong_ho,created_at&order=created_at.desc&limit=200`,
        { headers: { apikey: supabaseSecret, Authorization: `Bearer ${supabaseSecret}` } }
      );
      const members = await listRes.json();
      return res.status(200).json({ ok: true, members: Array.isArray(members) ? members : [] });
    }

    // 4. POST: 특정 회원의 status 또는 role 변경
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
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
            apikey: supabaseSecret,
            Authorization: `Bearer ${supabaseSecret}`,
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
