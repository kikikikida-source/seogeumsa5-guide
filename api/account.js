// Vercel Serverless Function: 회원 탈퇴 · 내 계정 삭제 (v184)
// 필요 환경변수: SUPABASE_URL, SUPABASE_SECRET_KEY
//
//  DELETE /api/account   (Authorization: Bearer <본인 Supabase 세션 토큰>)
//    → profiles 행 삭제 → auth 사용자 삭제
//  탈퇴는 본인 세션으로만 가능하며, 운영진이라도 남의 계정을 지울 수 없습니다.
//  기기(localStorage) 데이터는 이 엔드포인트가 아니라 사이트에서 따로 지웁니다.

function sbHeaders(secret) {
  return { apikey: secret, Authorization: `Bearer ${secret}` };
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseSecret = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !supabaseSecret) {
    return res.status(500).json({ ok: false, error: 'server_env_missing' });
  }
  if (req.method !== 'DELETE' && req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return res.status(401).json({ ok: false, error: 'login_required' });

  try {
    // 1) 요청자 본인 확인
    const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: supabaseSecret, Authorization: `Bearer ${token}` },
    });
    if (!userRes.ok) return res.status(401).json({ ok: false, error: 'invalid_session' });
    const me = await userRes.json();
    if (!me || !me.id) return res.status(401).json({ ok: false, error: 'invalid_session' });

    // 2) 프로필 행 삭제 (없어도 계속 진행)
    const delProf = await fetch(
      `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(me.id)}`,
      { method: 'DELETE', headers: sbHeaders(supabaseSecret) }
    );
    if (!delProf.ok) {
      const detail = await delProf.text().catch(() => '');
      return res.status(502).json({ ok: false, error: 'profile_delete_failed', detail });
    }

    // 3) 인증 계정 삭제 (관리자 API)
    const delUser = await fetch(
      `${supabaseUrl}/auth/v1/admin/users/${encodeURIComponent(me.id)}`,
      { method: 'DELETE', headers: sbHeaders(supabaseSecret) }
    );
    if (!delUser.ok) {
      const detail = await delUser.text().catch(() => '');
      return res.status(502).json({ ok: false, error: 'auth_delete_failed', detail });
    }

    return res.status(200).json({ ok: true, deleted: true });
  } catch (e) {
    return res.status(500).json({ ok: false, error: e.message || 'server_error' });
  }
}
