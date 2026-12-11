// Vercel Serverless Function: 네이버 OAuth 2.0 로그인 → Supabase 세션 발급 브리지
// 필요 환경변수: NAVER_CLIENT_ID, NAVER_CLIENT_SECRET, SUPABASE_URL, SUPABASE_SECRET_KEY

export default async function handler(req, res) {
  const clientId = process.env.NAVER_CLIENT_ID;
  const clientSecret = process.env.NAVER_CLIENT_SECRET;
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseSecret = process.env.SUPABASE_SECRET_KEY;

  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers.host || 'seogeumsa5-guide.vercel.app';
  const origin = `${proto}://${host}`;
  const redirectUri = `${origin}/api/auth-naver`;

  if (!clientId || !clientSecret) {
    // 키가 아직 설정되지 않은 경우 안내 파라미터와 함께 복귀
    res.writeHead(302, { Location: `${origin}/?auth_notice=naver_setup_needed#home` });
    return res.end();
  }

  const { code, state, error } = req.query || {};

  if (error) {
    res.writeHead(302, { Location: `${origin}/?auth_error=${encodeURIComponent(error)}#home` });
    return res.end();
  }

  // 1단계: 네이버 로그인 페이지로 이동
  if (!code) {
    const st = Math.random().toString(36).slice(2, 14);
    const naverUrl =
      'https://nid.naver.com/oauth2.0/authorize?response_type=code' +
      `&client_id=${encodeURIComponent(clientId)}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&state=${encodeURIComponent(st)}`;
    res.writeHead(302, { Location: naverUrl });
    return res.end();
  }

  // 2단계: code로 네이버 access_token 및 프로필 조회 → Supabase Admin으로 매직링크/세션 생성
  try {
    const tokenRes = await fetch(
      'https://nid.naver.com/oauth2.0/token?grant_type=authorization_code' +
        `&client_id=${encodeURIComponent(clientId)}` +
        `&client_secret=${encodeURIComponent(clientSecret)}` +
        `&code=${encodeURIComponent(code)}` +
        `&state=${encodeURIComponent(state || '')}`
    );
    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      throw new Error(tokenData.error_description || 'naver_token_failed');
    }

    const profRes = await fetch('https://openapi.naver.com/v1/nid/me', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profJson = await profRes.json();
    const nUser = profJson && profJson.response;
    if (!nUser || !nUser.id) throw new Error('naver_profile_failed');

    const email = nUser.email || `naver_${nUser.id}@seogeumsa5.local`;
    const nickname = nUser.nickname || nUser.name || `네이버_${String(nUser.id).slice(0, 6)}`;
    const username = `naver_${String(nUser.id).slice(0, 10)}`;

    if (!supabaseUrl || !supabaseSecret) {
      throw new Error('supabase_env_missing');
    }

    // Supabase Admin API로 사용자 생성(이미 있으면 무시) 후 magiclink 토큰 발급
    await fetch(`${supabaseUrl}/auth/v1/admin/users`, {
      method: 'POST',
      headers: {
        apikey: supabaseSecret,
        Authorization: `Bearer ${supabaseSecret}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        email_confirm: true,
        user_metadata: { username, nickname, provider: 'naver', naver_id: nUser.id },
      }),
    });

    const linkRes = await fetch(`${supabaseUrl}/auth/v1/admin/generate_link`, {
      method: 'POST',
      headers: {
        apikey: supabaseSecret,
        Authorization: `Bearer ${supabaseSecret}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type: 'magiclink',
        email,
        options: { redirect_to: `${origin}/` },
      }),
    });
    const linkData = await linkRes.json();
    const actionLink = linkData && (linkData.action_link || (linkData.properties && linkData.properties.action_link));
    if (!actionLink) throw new Error('supabase_link_failed');

    res.writeHead(302, { Location: actionLink });
    return res.end();
  } catch (e) {
    res.writeHead(302, {
      Location: `${origin}/?auth_error=${encodeURIComponent(e.message || 'naver_error')}#home`,
    });
    return res.end();
  }
}
