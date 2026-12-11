// Vercel Serverless Function: 카카오 OAuth 2.0 로그인 → Supabase 세션 발급 브리지 (닉네임만 요청)
// 필요 환경변수: KAKAO_CLIENT_ID, KAKAO_CLIENT_SECRET, SUPABASE_URL, SUPABASE_SECRET_KEY

export default async function handler(req, res) {
  const clientId = process.env.KAKAO_CLIENT_ID;
  const clientSecret = process.env.KAKAO_CLIENT_SECRET;
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseSecret = process.env.SUPABASE_SECRET_KEY;

  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers.host || 'seogeumsa5-guide.vercel.app';
  const origin = `${proto}://${host}`;
  const redirectUri = `${origin}/api/auth-kakao`;

  if (!clientId) {
    res.writeHead(302, { Location: `${origin}/?auth_notice=kakao_setup_needed#home` });
    return res.end();
  }

  const { code, error } = req.query || {};

  if (error) {
    res.writeHead(302, { Location: `${origin}/?auth_error=${encodeURIComponent(error)}#home` });
    return res.end();
  }

  // 1단계: 카카오 로그인 페이지로 이동 (profile_nickname만 요청)
  if (!code) {
    const kakaoUrl =
      'https://kauth.kakao.com/oauth/authorize?response_type=code' +
      `&client_id=${encodeURIComponent(clientId)}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      '&scope=profile_nickname';
    res.writeHead(302, { Location: kakaoUrl });
    return res.end();
  }

  // 2단계: code로 카카오 access_token 및 프로필 조회 → Supabase Admin으로 세션 생성
  try {
    const bodyParams = new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: clientId,
      redirect_uri: redirectUri,
      code: String(code),
    });
    if (clientSecret) bodyParams.set('client_secret', clientSecret);

    const tokenRes = await fetch('https://kauth.kakao.com/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8' },
      body: bodyParams.toString(),
    });
    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      throw new Error(tokenData.error_description || tokenData.error || 'kakao_token_failed');
    }

    const profRes = await fetch('https://kapi.kakao.com/v2/user/me', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const kUser = await profRes.json();
    if (!kUser || !kUser.id) throw new Error('kakao_profile_failed');

    const kAcct = kUser.kakao_account || {};
    const kProf = kAcct.profile || {};
    const email = kAcct.email || `kakao_${kUser.id}@seogeumsa5.local`;
    const nickname = kProf.nickname || (kUser.properties && kUser.properties.nickname) || `카카오_${String(kUser.id).slice(-4)}`;
    const username = `kakao_${String(kUser.id).slice(0, 10)}`;

    if (!supabaseUrl || !supabaseSecret) {
      throw new Error('supabase_env_missing');
    }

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
        user_metadata: { username, nickname, provider: 'kakao', kakao_id: kUser.id },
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
      Location: `${origin}/?auth_error=${encodeURIComponent(e.message || 'kakao_error')}#home`,
    });
    return res.end();
  }
}
