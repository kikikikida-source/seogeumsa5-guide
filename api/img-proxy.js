// 서금사5구역 조합원 정보소통공간 — 뉴스 이미지 CORS 프록시 (/api/img-proxy)
// 캔버스(PNG 카드 생성) 및 핫링크 차단 환경에서 기사 원문 사진을 안정적으로 불러옵니다.

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(204).end();

  const rawUrl = String((req.query && req.query.url) || '').trim();
  if (!rawUrl) return res.status(400).send('Missing url');

  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch (e) {
    return res.status(400).send('Invalid url');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return res.status(400).send('Unsupported protocol');
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8500);
    const r = await fetch(rawUrl, {
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Referer': `${parsed.origin}/`,
        'Accept': 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8'
      },
      signal: controller.signal
    });
    clearTimeout(timer);

    if (!r.ok) return res.status(502).send('Upstream error');
    const contentType = r.headers.get('content-type') || 'image/jpeg';
    if (!contentType.startsWith('image/')) {
      return res.status(502).send('Not an image');
    }

    const buf = Buffer.from(await r.arrayBuffer());
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');
    return res.status(200).send(buf);
  } catch (e) {
    return res.status(502).send('Fetch failed');
  }
};
