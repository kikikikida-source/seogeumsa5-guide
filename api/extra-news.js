// 서금사5구역 조합원 정보소통공간 — 추가 뉴스 자동 갱신 API (/api/extra-news)
// v465 — 국제 4건(연합뉴스 세계 RSS) + 부동산·사회 4건(연합뉴스 경제 RSS · 서울경제 부동산 RSS)
// 정적 GitHub Pages 에서는 이 API 대신 scripts/update_extra_news.py 가 만들어 둔
// data/extra-news.json 을 상대 경로로 읽는다(형식 동일).

const FEEDS = {
  ynaEconomy: 'https://www.yna.co.kr/rss/economy.xml',
  sedailyRealty: 'https://www.sedaily.com/rss/realestate',
  ynaInternational: 'https://www.yna.co.kr/rss/international.xml'
};

const REALTY_KW = /부동산|재개발|재건축|정비사업|정비구역|정비계획|도시정비|재정비|분양|청약|아파트|주택|전세|월세|전월세|월셋값|전셋값|주담대|주택담보|토지거래|토허|입주권|분담금|이주비|리모델링|관리처분|공시지가|매매가|집값|임대주택|가로주택|소규모재건축|오피스텔|분양가|청약통장|재초환|주택연금|보유세|재산세|종부세|취득세|양도세|집슐랭|대단지|주거|공급대책|주택공급|세대주택|가구/;
const NOISE_RE = /^\[?(?:인사|부고|동정|알림|정정|사고|지면뉴스)\]?|헤드라인|화재|기부|기탁|나눔|헌혈|연탄|개인정보|온정|봉사|어르신|채용|축제|포럼|컨퍼런스|협약식|수상|자율주행|무인주행|세계유산|데이터센터|국가간선도로|고속도로|어린이재단/;
const INTL_SKIP_RE = /^(?:\[?(?:오늘의\s*)?날씨\]?|세계의\s*날씨|\[?(?:부고|인사|알림)\]?)/i;

// v468 — 부산·울산·경남권이 아닌 다른 시·도 개별 지자체(시·군·구) 단신 거르기
//  예: "고양시, 백송마을 특별정비구역 지정 고시", "강북구 '정비사업 민간합동자문단' 출범"
//  부산·울산·경남권 기사와 전국 공통 정책·시장 흐름 기사는 그대로 둔다.
const OUR_REGION_RE = /부산|울산|경남|창원|김해|양산|진주|거제|통영|사천|밀양|함안|창녕|남해|하동|산청|함양|거창|합천/;
const LOCAL_BRIEF_HEAD_RE = /^([가-힣]{1,4}(?:특별시|광역시|특별자치시|특별자치도|시|군|구))\s*(?:[,·]\s*|['‘“]|(?:는|은|가|이)\s)/;
const NON_PLACE_HEAD_RE = /(?:증시|도시)$/;
const LOCAL_GOV_ACTOR_RE = /구청장|군수|구청|군청|시청/;

// v477 — 부산·울산·경남권이 아닌 타 시·도(서울·경기·수도권 등) 기사 거르기
//  예: "'압구정 현대' 계승 압구정3구역 통합심의…", "서울 전역·경기 12개 지역 토허구역 6개월 연장"
const OTHER_REGION_RE = /서울|경기(?:도)?|인천|대구|대전|광주|세종|제주|강원|충북|충남|전북|전남|경북|강남구|서초구|송파구|용산구|마포구|성동구|광진구|노원구|압구정|여의도|잠실|목동|분당|판교|수원|용인|고양|성남|부천|안양|산본|평촌|미사강변/;

// v477 — 1~2줄 단신·잘린 본문 차단(본문 3문단 미만, `...`/끝이 `…`인 잘린 본문, 핵심 포인트 3개 미만)
const TRUNC_RE = /\.{3,}/;
const ELLIPSIS_TAIL_RE = /…\s*$/;
const MIN_BODY_PARAS = 3;
const MIN_POINTS = 3;

function isTruncatedText(text) {
  const s = String(text || '');
  return TRUNC_RE.test(s) || ELLIPSIS_TAIL_RE.test(s);
}

function isOutOfRegionBrief(it) {
  const title = String(it.title || '').trim();
  const summary = String(it.summary || '');
  const blob = title + ' ' + summary;
  if (OUR_REGION_RE.test(blob)) return false;
  if (OTHER_REGION_RE.test(blob)) return true;
  const m = title.match(LOCAL_BRIEF_HEAD_RE);
  if (m && !NON_PLACE_HEAD_RE.test(m[1])) return true;
  return LOCAL_GOV_ACTOR_RE.test(title) && /[가-힣]{1,4}(?:시|군|구)/.test(title);
}

function isIncompleteOrBrief(it) {
  const body = (Array.isArray(it.body) ? it.body : []).map((p) => String(p || '').trim()).filter(Boolean);
  if (body.length < MIN_BODY_PARAS) return true;
  if (body.some((p) => isTruncatedText(p))) return true;
  if (isTruncatedText(it.summary || '')) return true;
  const points = (Array.isArray(it.points) ? it.points : []).map((p) => String(p || '').trim()).filter(Boolean);
  if (points.length < MIN_POINTS) return true;
  return false;
}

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
    .replace(/&#39;/gi, "'")
    .replace(/&#(\d+);/g, (m, n) => {
      const code = Number(n);
      try { return String.fromCodePoint(code); } catch (e) { return m; }
    })
    .replace(/\u00a0|\u3000/g, ' ')
    .trim();
}

function extractTag(block, tagName) {
  const re = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)</${tagName}>`, 'i');
  const m = block.match(re);
  return m ? decodeCdata(m[1]) : '';
}

function stripTags(text) {
  return String(text || '').replace(/<[^>]+>/g, ' ');
}

function cleanYnaDesc(desc) {
  return stripTags(desc)
    .replace(/^\s*\([^)]{1,24}연합뉴스\)\s*(?:[^=]{1,30}=\s*)?/, '')
    .replace(/^\s*\([^)]{1,24}=연합뉴스\)\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parsePubDate(raw) {
  if (!raw) return null;
  const dt = new Date(raw);
  return isNaN(dt.getTime()) ? null : dt;
}

function parseRss(xml, sourceName, isYna) {
  const out = [];
  const blocks = String(xml || '').match(/<item>[\s\S]*?<\/item>/gi) || [];
  for (const block of blocks) {
    const title = extractTag(block, 'title').replace(/\s+/g, ' ').trim();
    const url = extractTag(block, 'link').trim();
    const descRaw = extractTag(block, 'description');
    const pubRaw = extractTag(block, 'pubDate');
    const mediaMatch = block.match(/<media:content[^>]+url=["']([^"']+)["']/i);
    const image = mediaMatch ? decodeCdata(mediaMatch[1]) : '';
    if (!title || !url) continue;
    const pub = parsePubDate(pubRaw) || new Date();
    const summary = (isYna ? cleanYnaDesc(descRaw) : stripTags(descRaw).replace(/\s+/g, ' ').trim());
    out.push({ sourceName, title, url, summary, image, pub, isToday: getKstDateParts(pub).iso });
  }
  return out;
}

function normUrl(url) {
  return String(url || '').trim().toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/[?#].*$/, '')
    .replace(/\/+$/, '');
}

function normTitle(title) {
  return String(title || '')
    .replace(/^\s*\[[^\]]{1,14}\]\s*/g, ' ')
    .replace(/\(\s*(?:종합|속보|[1-3]보|상보|확대)\s*\)/g, ' ')
    .replace(/^\s*(?:종합|속보|[1-3]보)\s*/, ' ')
    .replace(/[^0-9A-Za-z가-힣]/g, '')
    .toLowerCase();
}

function bigrams(s) {
  const out = new Set();
  if (!s) return out;
  if (s.length === 1) { out.add(s); return out; }
  for (let i = 0; i < s.length - 1; i++) out.add(s.slice(i, i + 2));
  return out;
}

function titleSimilar(a, b) {
  const na = normTitle(a);
  const nb = normTitle(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  if (na.length >= 12 && nb.length >= 12 && (na.includes(nb) || nb.includes(na))) return true;
  const ga = bigrams(na);
  const gb = bigrams(nb);
  if (!ga.size || !gb.size) return false;
  let inter = 0;
  for (const g of ga) if (gb.has(g)) inter++;
  const union = ga.size + gb.size - inter;
  return union > 0 && (inter / union) >= 0.72;
}

async function fetchText(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const r = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; SG5NewsBot/1.0)' },
      signal: controller.signal
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.text();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchArticleMeta(url, title) {
  const meta = { summary: '', image: '' };
  try {
    const page = await fetchText(url, 4500);
    const attrs = {};
    const tags = page.match(/<meta\b[^>]*>/gi) || [];
    for (const tag of tags) {
      const k = tag.match(/(?:property|name|itemprop)\s*=\s*["']([^"']+)["']/i);
      const v = tag.match(/content\s*=\s*["']([^"']*)["']/i);
      if (!k || !v) continue;
      const key = k[1].trim().toLowerCase();
      if (!(key in attrs)) attrs[key] = decodeCdata(v[1]);
    }
    const normT = normTitle(title);
    for (const key of ['og:description', 'description', 'twitter:description']) {
      const cand = String(attrs[key] || '').replace(/\s+/g, ' ').trim();
      if (cand && normTitle(cand) !== normT) { meta.summary = cand; break; }
    }
    meta.image = attrs['og:image'] || attrs['twitter:image'] || '';
  } catch (e) {}
  return meta;
}

async function enrichItems(items, limit) {
  const targets = items.filter((it) => !it.summary || !it.image).slice(0, limit || 6);
  if (!targets.length) return;
  const metas = await Promise.all(targets.map((it) => fetchArticleMeta(it.url, it.title)));
  targets.forEach((it, i) => {
    if (metas[i].summary && !it.summary) it.summary = metas[i].summary;
    if (metas[i].image && !it.image) it.image = metas[i].image;
  });
}

function pickItems(candidates, count, todayIso) {
  const todayItems = candidates
    .filter((it) => it.isToday === todayIso)
    .sort((a, b) => b.pub - a.pub);
  const olderItems = candidates
    .filter((it) => it.isToday !== todayIso)
    .sort((a, b) => b.pub - a.pub);
  const picks = [];
  for (const it of todayItems.concat(olderItems)) {
    if (picks.some((p) => normUrl(p.url) === normUrl(it.url))) continue;
    if (picks.some((p) => titleSimilar(p.title, it.title))) continue;
    picks.push(it);
    if (picks.length >= count) break;
  }
  return picks;
}

function toPublicItem(it) {
  const parts = getKstDateParts(it.pub);
  return {
    title: it.title,
    summary: it.summary || '',
    source: `${it.sourceName} · ${parts.dot}`,
    url: it.url,
    image: it.image || '',
    body: it.summary ? [it.summary] : [],
    points: []
  };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=1800');

  try {
    const now = new Date();
    const todayKst = getKstDateParts(now);
    const [intlXml, ecoXml, sedXml] = await Promise.all([
      fetchText(FEEDS.ynaInternational, 6000).catch(() => ''),
      fetchText(FEEDS.ynaEconomy, 6000).catch(() => ''),
      fetchText(FEEDS.sedailyRealty, 6000).catch(() => '')
    ]);

    if (!intlXml && !ecoXml && !sedXml) {
      return res.status(502).json({ ok: false, error: 'RSS feeds unavailable' });
    }

    // ── 국제 4건 ──
    const intlPool = parseRss(intlXml, '연합뉴스', true).filter((it) => {
      if (INTL_SKIP_RE.test(it.title)) return false;
      if (it.summary.length < 15) return false;
      return true;
    });
    const intlPicks = pickItems(intlPool, 4, todayKst.iso);

    // ── 부동산·사회 4건 ──
    const realtyPool = [];
    for (const it of parseRss(ecoXml, '연합뉴스', true)) {
      if (NOISE_RE.test(it.title)) continue;
      if (isOutOfRegionBrief(it)) continue;
      if (!REALTY_KW.test(it.title + ' ' + it.summary)) continue;
      realtyPool.push(it);
    }
    const sedCandidates = parseRss(sedXml, '서울경제', false)
      .filter((it) => !NOISE_RE.test(it.title))
      .slice(0, 10);
    await enrichItems(sedCandidates, 10);
    for (const it of sedCandidates) {
      if (isOutOfRegionBrief(it)) continue;
      if (REALTY_KW.test(it.title + ' ' + it.summary)) realtyPool.push(it);
    }
    await enrichItems(realtyPool.filter((it) => !it.summary || !it.image), 6);

    const realtyPicks = pickItems(realtyPool, 4, todayKst.iso);

    // v477 — RSS 한 줄 요약(1문장)은 3문단·포인트 3개·잘림 없음 기준을 못 채우므로 싣지 않는다.
    const quality = (items) => items.filter((it) => !isOutOfRegionBrief(it) && !isIncompleteOrBrief(it));
    const realtyPublic = quality(realtyPicks.map(toPublicItem));
    const intlPublic = quality(intlPicks.map(toPublicItem));

    const sections = [];
    if (realtyPublic.length) {
      sections.push({ name: '부동산·사회', items: realtyPublic });
    }
    if (intlPublic.length) {
      sections.push({ name: '국제', items: intlPublic });
    }

    return res.status(200).json({
      ok: true,
      date: todayKst.iso,
      sections
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: String(err && err.message ? err.message : err) });
  }
};
