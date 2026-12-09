// 서금사5구역 조합원 정보소통공간 — 기사 원문 대표 이미지(og:image) 추출 API (/api/article-meta)
// POST { urls: string[] } 또는 GET ?url=... 요청을 받아 원문 HTML의 og:image / twitter:image / JSON-LD image를 반환합니다.
// 응답: { ok: true, images: { [url]: imageUrl }, failed: [ { url, status, reason } ] }  ← failed는 하위 호환용 추가 필드

const FETCH_TIMEOUT_MS = 9000;   // Vercel 리전(서울)에서 한국 언론사 응답을 받을 시간을 넉넉히 준다
const RETRY_DELAY_MS = 350;
const BATCH_SIZE = 5;            // 동시에 5건씩 — 언론사가 동시 요청을 차단하지 않도록

const BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

function decodeEntities(s) {
  return String(s || '')
    .replace(/&amp;/g, '&')
    .replace(/&#38;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function resolveUrl(base, target) {
  const t = String(target || '').trim();
  if (!t || t.startsWith('data:')) return '';
  try {
    return new URL(t, base).toString();
  } catch (e) {
    return '';
  }
}

// 로고·아이콘·기본 이미지처럼 기사 사진이 아닌 것
const BAD_IMAGE = /logo|icon|favicon|blank|noimage|no-image|default|sns_default|sprite|spinner|reporter_pic|articlePromotion|loading\.gif|\/img\/comm\//i;

function pickImage(candidate, pageUrl) {
  const resolved = resolveUrl(pageUrl, decodeEntities(candidate));
  if (!resolved) return '';
  if (!/^https?:/i.test(resolved)) return '';
  if (BAD_IMAGE.test(resolved)) return '';
  return resolved;
}

function extractMetaImage(html, pageUrl) {
  const patterns = [
    /<meta[^>]+(?:property|name)=["']og:image(?::url)?["'][^>]*>/i,
    /<meta[^>]+content=["'][^"']+["'][^>]+(?:property|name)=["']og:image(?::url)?["']/i,
    /<meta[^>]+(?:property|name)=["']twitter:image(?::src)?["'][^>]*>/i,
    /<meta[^>]+content=["'][^"']+["'][^>]+(?:property|name)=["']twitter:image(?::src)?["']/i,
    /<meta[^>]+itemprop=["']image["'][^>]*>/i,
    /<link[^>]+rel=["']image_src["'][^>]*>/i
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (!m) continue;
    const tag = m[0];
    const c = tag.match(/content=["']([^"']+)["']/i) || tag.match(/href=["']([^"']+)["']/i);
    if (!c || !c[1]) continue;
    const picked = pickImage(c[1], pageUrl);
    if (picked) return picked;
  }
  // og/twitter 메타가 로고뿐인 언론사 — JSON-LD의 image 로 한 번 더
  return extractJsonLdImage(html, pageUrl);
}

function extractJsonLdImage(html, pageUrl) {
  const blocks = html.match(/<script[^>]*application\/ld\+json[^>]*>[\s\S]*?<\/script>/gi) || [];
  for (const block of blocks) {
    const body = block.replace(/^<script[^>]*>/i, '').replace(/<\/script>$/i, '');
    // "image": "..." 또는 "image": ["...", ...] / "url": "..." (ImageObject)
    const single = body.match(/"image"\s*:\s*"([^"]+)"/i);
    const arrayFirst = body.match(/"image"\s*:\s*\[\s*"([^"]+)"/i);
    const objUrl = body.match(/"image"\s*:\s*\{[^}]*"url"\s*:\s*"([^"]+)"/i);
    for (const cand of [arrayFirst, objUrl, single]) {
      if (!cand || !cand[1]) continue;
      const picked = pickImage(cand[1], pageUrl);
      if (picked) return picked;
    }
  }
  return '';
}

async function fetchHtml(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const r = await fetch(url, {
      redirect: 'follow',
      headers: {
        'User-Agent': BROWSER_UA,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'ko-KR,ko;q=0.9,en;q=0.8',
        'Accept-Encoding': 'gzip, deflate, br',
        'Referer': refererOf(url),
        'Cache-Control': 'no-cache'
      },
      signal: controller.signal
    });
    if (!r.ok) {
      // 본문은 버리고 상태 코드만 남긴다
      try { await r.arrayBuffer(); } catch (e) {}
      return { ok: false, status: r.status, reason: 'http_' + r.status };
    }
    const html = (await r.text()).slice(0, 160000);
    return { ok: true, html, finalUrl: r.url || url };
  } catch (e) {
    const reason = e && e.name === 'AbortError' ? 'timeout' : 'fetch_error';
    return { ok: false, status: 0, reason };
  } finally {
    clearTimeout(timer);
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function hostOf(url) {
  try { return new URL(url).host; } catch (e) { return ''; }
}

/* 언론사가 레퍼러 없는 요청을 막는 경우가 있어 그 사이트 주소를 붙인다 */
function refererOf(url) {
  try { return new URL(url).origin + '/'; } catch (e) { return ''; }
}

async function fetchOneImageOnce(url) {
  const u = new URL(url);
  if (u.protocol !== 'http:' && u.protocol !== 'https:') {
    return { image: '', status: 0, reason: 'bad_protocol' };
  }
  const res = await fetchHtml(url);
  if (!res.ok) return { image: '', status: res.status, reason: res.reason };
  const image = extractMetaImage(res.html, res.finalUrl || url);
  return { image, status: 200, reason: image ? '' : 'no_image_meta' };
}

// 실패하면 한 번 더 시도한다 (일시적인 타임아웃·차단 대비)
async function fetchOneImage(url) {
  let last = { image: '', status: 0, reason: 'unknown' };
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      last = await fetchOneImageOnce(url);
    } catch (e) {
      last = { image: '', status: 0, reason: 'exception' };
    }
    if (last.image) return last;
    if (attempt === 0) await sleep(last.status === 429 ? 1400 : RETRY_DELAY_MS);
  }
  return last;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  // 성공 결과는 캐시하되, 실패(failed)가 섞인 응답은 오래 캐시하지 않는다
  const noStore = (v) => res.setHeader('Cache-Control', v);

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
    noStore('s-maxage=300, stale-while-revalidate=600');
    return res.status(200).json({ ok: true, images: {}, failed: [] });
  }

  const images = {};
  const failed = [];
  /* 같은 언론사(호스트)는 한 건씩 띄어서, 다른 언론사끼리는 동시에 받는다.
     한꺼번에 여러 건을 보내면 한국 언론사가 429(과다 요청)로 막는다. */
  const byHost = new Map();
  for (const u of urls) {
    const h = hostOf(u);
    if (!byHost.has(h)) byHost.set(h, []);
    byHost.get(h).push(u);
  }
  let active = 0;
  const waiters = [];
  function acquire() {
    return new Promise((resolve) => {
      if (active < BATCH_SIZE) { active += 1; resolve(); } else waiters.push(resolve);
    });
  }
  function release() {
    active -= 1;
    const next = waiters.shift();
    if (next) { active += 1; next(); }
  }
  const results = new Map();
  await Promise.all([...byHost.values()].map(async (list) => {
    for (let i = 0; i < list.length; i++) {
      await acquire();
      let r;
      try { r = await fetchOneImage(list[i]); } catch (e) { r = { image: '', status: 0, reason: 'exception' }; }
      finally { release(); }
      results.set(list[i], r);
      if (i < list.length - 1) await sleep(280 + Math.floor(Math.random() * 160));
    }
  }));
  for (const u of urls) {
    const r = results.get(u) || { image: '', status: 0, reason: 'skipped' };
    if (r.image) images[u] = r.image;
    else failed.push({ url: u, status: r.status || 0, reason: r.reason || 'no_image_meta' });
  }

  if (failed.length) {
    // 실패가 섞이면 짧게만 캐시 — 다음 요청에서 다시 시도한다
    noStore('s-maxage=60, stale-while-revalidate=300');
  } else {
    noStore('s-maxage=3600, stale-while-revalidate=7200');
  }
  if (failed.length) {
    try { console.warn('[article-meta] failed', failed.length, JSON.stringify(failed).slice(0, 800)); } catch (e) {}
  }
  return res.status(200).json({ ok: true, images, failed });
}
