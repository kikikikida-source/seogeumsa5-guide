// 서금사5구역 조합원 정보소통공간 — 기사 원문 대표 이미지(og:image) 추출 API (/api/article-meta)
// POST { urls: string[] } 또는 GET ?url=... 요청을 받아 원문 HTML의 og:image / twitter:image를 반환합니다.

function resolveUrl(base, target) {
  const t = String(target || '').trim();
  if (!t || t.startsWith('data:')) return '';
  try {
    return new URL(t, base).toString();
  } catch (e) {
    return '';
  }
}

function extractMetaImage(html, pageUrl) {
  const patterns = [
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i,
    /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["']/i,
    /<link[^>]+rel=["']image_src["'][^>]+href=["']([^"']+)["']/i
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m && m[1]) {
      const resolved = resolveUrl(pageUrl, m[1].replace(/&amp;/g, '&'));
      if (resolved && !/logo|icon|favicon|blank|noimage|default/i.test(resolved)) {
        return resolved;
      }
    }
  }
  return '';
}

async function fetchOneImage(url) {
  try {
    const u = new URL(url);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return '';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const r = await fetch(url, {
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,*/*;q=0.8',
        'Accept-Language': 'ko-KR,ko;q=0.9,en;q=0.8'
      },
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!r.ok) return '';
    const html = (await r.text()).slice(0, 120000);
    return extractMetaImage(html, r.url || url);
  } catch (e) {
    return '';
  }
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=7200');

  let urls = [];
  if (req.method === 'POST') {
    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch (e) { body = {}; }
    }
    if (body && Array.isArray(body.urls)) urls = body.urls;
  } else if (req.query && req.query.url) {
    urls = [String(req.query.url)];
  }

  urls = [...new Set(urls.map((u) => String(u || '').trim()).filter(Boolean))].slice(0, 35);
  if (!urls.length) {
    return res.status(200).json({ ok: true, images: {} });
  }

  const images = {};
  const batchSize = 8;
  for (let i = 0; i < urls.length; i += batchSize) {
    const slice = urls.slice(i, i + batchSize);
    const results = await Promise.all(slice.map(async (u) => [u, await fetchOneImage(u)]));
    for (const [u, img] of results) {
      if (img) images[u] = img;
    }
  }

  return res.status(200).json({ ok: true, images });
};
