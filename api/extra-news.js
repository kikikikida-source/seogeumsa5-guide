// 서금사5구역 조합원 정보소통공간 — 국제 뉴스 자동 갱신 API (/api/extra-news)
// 연합뉴스 세계 최신기사 RSS에서 당일 기사를 우선 추출해 반환합니다.

function getKstDateParts(dateObj) {
  const kst = new Date(dateObj.getTime() + 9 * 3600 * 1000);
  const y = kst.getUTCFullYear();
  const m = String(kst.getUTCMonth() + 1).padStart(2, '0');
  const d = String(kst.getUTCDate()).padStart(2, '0');
  return { iso: `${y}-${m}-${d}`, dot: `${y}.${m}.${d}` };
}

function decodeCdata(str) {
  return String(str || '')
    .replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/i, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (m, n) => {
      const code = Number(n);
      try { return String.fromCodePoint(code); } catch (e) { return m; }
    })
    .trim();
}

function extractTag(block, tagName) {
  const re = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)</${tagName}>`, 'i');
  const m = block.match(re);
  return m ? decodeCdata(m[1]) : '';
}

function cleanDesc(desc) {
  return String(desc || '')
    .replace(/^\([^)]*연합뉴스\)\s*[^=]{1,20}=\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=1800');

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const r = await fetch('https://www.yna.co.kr/rss/international.xml', {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; SG5NewsBot/1.0)' },
      signal: controller.signal
    });
    clearTimeout(timer);

    if (!r.ok) {
      return res.status(502).json({ ok: false, error: `RSS HTTP ${r.status}` });
    }

    const xml = await r.text();
    const todayKst = getKstDateParts(new Date());
    const itemBlocks = xml.match(/<item>[\s\S]*?<\/item>/gi) || [];

    const parsed = [];
    for (const block of itemBlocks) {
      const title = extractTag(block, 'title');
      const url = extractTag(block, 'link');
      const pubRaw = extractTag(block, 'pubDate');
      const desc = cleanDesc(extractTag(block, 'description'));
      const mediaMatch = block.match(/<media:content[^>]+url=["']([^"']+)["']/i);
      const image = mediaMatch ? decodeCdata(mediaMatch[1]) : '';

      if (!title || !url) continue;
      if (/^(?:\[?(?:오늘의\s*)?날씨\]?|세계의\s*날씨|\[?(?:부고|인사|알림)\]?)/i.test(title) || desc.length < 15) continue;

      let pubParts = todayKst;
      if (pubRaw) {
        const dt = new Date(pubRaw);
        if (!isNaN(dt.getTime())) {
          pubParts = getKstDateParts(dt);
        }
      }

      parsed.push({
        isToday: pubParts.iso === todayKst.iso,
        title,
        summary: desc,
        source: `연합뉴스 · ${pubParts.dot}`,
        url,
        image,
        body: desc ? [desc] : [],
        points: []
      });
    }

    const todayItems = parsed.filter((x) => x.isToday);
    const otherItems = parsed.filter((x) => !x.isToday);
    const picked = todayItems.concat(otherItems).slice(0, 4).map(({ isToday, ...rest }) => rest);

    return res.status(200).json({
      ok: true,
      date: todayKst.iso,
      sections: picked.length ? [{ name: '국제', items: picked }] : []
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: String(err && err.message ? err.message : err) });
  }
};
