// 서금사5구역 조합원 정보소통공간 — 부산 인기 단지 주간/실시간 랭킹 API (/api/busan-ranking)
// 기본: 호갱노노 공개 랭킹 API(regionCode=26 부산광역시)를 연동하여 주간(rankDateType=4)·실시간(rankDateType=0) 순위를 반환합니다.
// mode=asil: 아실(asil.kr)이 공개하는 지역별 실거래 순위(data_ranking.jsp)와 거래 많은 단지 순위
//            (data_ranking_large.jsp?theme=count)를 그대로 중계합니다. 값 가공·추정 없이 아실 응답만 씁니다.
//            · area=all | 시도 2자리(예 26) | 시군구 5자리(예 26410)
//            · deal=1 매매 / 2 전세
//            · kind=price(최근 1년 최고가 실거래) | count(최근 90일 거래 건수)
//            · q=단지명 필터(아실 응답 안에서만 거름)
//            · list=1 이면 해당 시도의 시/구/군 목록만 반환

import bzGeo from '../lib/bz-geo-core.js';

const ASIL_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
const ASIL_REFERER = 'https://asil.kr/app/ranking.jsp';

/* 아실 시도 코드 — ranking.jsp 의 시도 선택값 그대로 */
const ASIL_SIDO = [
  ['11', '서울'], ['41', '경기'], ['26', '부산'], ['27', '대구'], ['28', '인천'],
  ['30', '대전'], ['31', '울산'], ['36', '세종'], ['12', '광주·전남'], ['51', '강원'],
  ['43', '충북'], ['44', '충남'], ['52', '전북'], ['47', '경북'], ['48', '경남'], ['50', '제주']
];

function formatKstShortDate(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return '';
  const kst = new Date(d.getTime() + 9 * 3600 * 1000);
  const m = kst.getUTCMonth() + 1;
  const day = kst.getUTCDate();
  return `${m}.${day}`;
}

function mapHogangItems(items) {
  if (!Array.isArray(items)) return [];
  return items.slice(0, 10).map((it) => {
    const gu = it.sigunguName || '';
    const dong = it.dongName || '';
    const loc = [gu, dong].filter(Boolean).join(' ');
    const vis = Number(it.visitor || 0);
    const visStr = vis > 0 ? `${vis.toLocaleString('ko-KR')}명` : '-';
    const tag = it.statusTag || (gu ? gu.replace(/구$/, '') : '부산');
    return {
      rank: it.rank,
      name: it.name || '',
      sub: `${loc} · 방문자 ${visStr}`,
      tag: tag,
      trend: visStr,
      visitor: vis,
      hash: it.hash || '',
      url: it.hash ? `https://hogangnono.com/apt/${it.hash}` : ''
    };
  });
}

async function fetchRank(rankDateType) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6500);
  try {
    const url = `https://hogangnono.com/api/v2/ranks/popular?regionCode=26&rankDateType=${rankDateType}`;
    const r = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept': 'application/json'
      },
      signal: controller.signal
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const json = await r.json();
    return json && json.data ? json.data : null;
  } finally {
    clearTimeout(timer);
  }
}

/* ───────────────────────── 아실 연동 ───────────────────────── */

function asilToday() {
  return new Date(Date.now() + 9 * 3600e3); // KST
}
function asilAddDays(d, n) {
  return new Date(d.getTime() + n * 86400e3);
}
function asilYmd(d) {
  return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()];
}

/* 아실은 EUC-KR 페이지와 UTF-8 JSON 을 함께 씁니다 — 앞부분을 보고 고릅니다. */
function decodeAsil(buf) {
  const utf8 = new TextDecoder('utf-8').decode(buf);
  if (utf8.indexOf('\uFFFD') === -1) return utf8;
  try { return new TextDecoder('euc-kr').decode(buf); } catch (e) { return utf8; }
}

async function asilGet(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8500);
  try {
    const r = await fetch(url, {
      headers: {
        'User-Agent': ASIL_UA,
        'Referer': ASIL_REFERER,
        'Accept': 'application/json, text/javascript, */*; q=0.01'
      },
      signal: controller.signal
    });
    const buf = Buffer.from(await r.arrayBuffer());
    const txt = decodeAsil(buf);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    if (!txt.trim()) return [];
    return JSON.parse(txt);
  } finally {
    clearTimeout(timer);
  }
}

function asilRankUrl(area, theme, deal, from, to) {
  const [sy, sm, sd] = asilYmd(from);
  const [ey, em, ed] = asilYmd(to);
  const file = theme === 'count' ? 'data_ranking_large.jsp' : 'data_ranking.jsp';
  const q = [
    'apt=', 'area=' + encodeURIComponent(area), 'theme=' + theme, 'deal=' + deal,
    'range=0', `sY=${sy}`, `sM=${sm}`, `sD=${sd}`, `eY=${ey}`, `eM=${em}`, `eD=${ed}`
  ];
  if (theme === 'count') q.push('maxV=0');
  return `https://asil.kr/app/data/${file}?${q.join('&')}`;
}

/* "14억6천만" · "1,550만" · "10억" → 원 단위 숫자 (정렬·표시용) */
function asilPriceToWon(price) {
  const s = String(price || '').replace(/[,\s]/g, '');
  if (!s) return 0;
  let total = 0, matched = false;
  const eok = s.match(/([\d.]+)억/);
  if (eok) { total += parseFloat(eok[1]) * 1e8; matched = true; }
  const cheon = s.match(/([\d.]+)천만/);
  if (cheon) { total += parseFloat(cheon[1]) * 1e7; matched = true; }
  const man = s.replace(/[^0-9.]/g, '');
  if (!matched) {
    const m = s.match(/([\d.]+)만/);
    if (m) { total += parseFloat(m[1]) * 1e4; matched = true; }
  }
  if (!matched && /^\d+(\.\d+)?$/.test(man)) total = parseFloat(man) * 1e4;
  return Math.round(total);
}

function asilCountToNum(value) {
  const n = parseInt(String(value || '').replace(/[^\d]/g, ''), 10);
  return isFinite(n) ? n : 0;
}

function asilRegionLabel(area) {
  if (!area || area === 'all') return '전국';
  if (area.length === 2) {
    const hit = ASIL_SIDO.filter((s) => s[0] === area)[0];
    return hit ? hit[1] : area;
  }
  return ''; // 시군구는 응답의 addr 로 채웁니다
}

/* 시도 전체를 합칠 때 쓰는 동시 실행 제한 */
async function mapLimit(list, limit, fn) {
  const out = new Array(list.length);
  let idx = 0;
  async function worker() {
    while (idx < list.length) {
      const i = idx++;
      out[i] = await fn(list[i], i);
    }
  }
  const workers = [];
  for (let i = 0; i < Math.min(limit, list.length); i++) workers.push(worker());
  await Promise.all(workers);
  return out;
}

async function asilFetchRanking(area, kind, deal, from, to) {
  const theme = kind === 'count' ? 'count' : 'max';
  const rows = await asilGet(asilRankUrl(area, theme, deal, from, to));
  if (!Array.isArray(rows)) return [];
  return rows.filter((r) => r && r.name);
}

async function handleAsil(req, res) {
  const q = req.query || {};
  const area = String(q.area || 'all');
  const kind = q.kind === 'count' ? 'count' : 'price';
  const deal = String(q.deal || '1') === '2' ? '2' : '1';
  if (area !== 'all' && !/^\d{2}$/.test(area) && !/^\d{5}$/.test(area)) {
    return res.status(400).json({ ok: false, source: 'asil', error: 'bad_area' });
  }

  /* 시/구/군 목록 */
  if (String(q.list || '') === '1') {
    const sido = String(q.sido || area);
    if (!/^\d{2}$/.test(sido) && !/^\d{5}$/.test(sido)) {
      return res.status(400).json({ ok: false, source: 'asil', error: 'bad_sido' });
    }
    try {
      const rows = await asilGet(`https://asil.kr/rts_m/contents/inc/data_area.jsp?area=${sido}`);
      const list = (Array.isArray(rows) ? rows : [])
        .filter((r) => r && r.seq && r.name)
        .map((r) => ({ seq: String(r.seq).trim(), name: String(r.name).trim() }));
      res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
      return res.status(200).json({ ok: true, source: 'asil', sido, gugun: list });
    } catch (e) {
      return res.status(200).json({ ok: false, source: 'asil', error: 'area_list_failed' });
    }
  }

  const now = asilToday();
  const from = kind === 'count' ? asilAddDays(now, -90) : asilAddDays(now, -365);
  const prevFrom = asilAddDays(now, -180);
  const prevTo = asilAddDays(now, -90);

  let items = [];
  let partial = null;

  if (area === 'all') {
    const results = await mapLimit(ASIL_SIDO, 6, async ([code]) => {
      try {
        return { code: code, rows: await asilFetchRanking(code, kind, deal, from, now) };
      } catch (e) {
        return { code: code, rows: [], failed: true };
      }
    });
    const okCount = results.filter((r) => !r.failed).length;
    partial = { requested: ASIL_SIDO.length, ok: okCount };
    results.forEach((r) => { items = items.concat(r.rows); });
  } else {
    items = await asilFetchRanking(area, kind, deal, from, now);
  }

  const qtext = String(q.q || '').replace(/\s+/g, '').toLowerCase();
  if (qtext) {
    items = items.filter((r) => String(r.name || '').replace(/\s+/g, '').toLowerCase().indexOf(qtext) >= 0);
  }

  /* 거래 건수: 같은 기간의 직전 90일과 비교해 증감(Δ건)을 붙입니다 (시도·시군구 선택 시에만) */
  let deltaMap = null;
  if (kind === 'count' && area !== 'all' && items.length) {
    try {
      const prevRows = await asilFetchRanking(area, 'count', deal, prevFrom, prevTo);
      deltaMap = {};
      prevRows.forEach((r) => { deltaMap[String(r.seq)] = asilCountToNum(r.value); });
    } catch (e) { deltaMap = null; }
  }

  const mapped = items.map((r) => {
    const isCount = kind === 'count';
    const priceWon = isCount ? 0 : asilPriceToWon(r.price);
    const countNum = isCount ? asilCountToNum(r.value) : 0;
    let delta = null;
    if (isCount && deltaMap && Object.prototype.hasOwnProperty.call(deltaMap, String(r.seq))) {
      delta = countNum - deltaMap[String(r.seq)];
    }
    return {
      seq: String(r.seq || ''),
      name: String(r.name || '').trim(),
      addr: String(r.addr || '').trim(),
      price: isCount ? '' : String(r.price || '').trim(),
      priceWon: priceWon,
      count: countNum,
      value: isCount ? String(r.value || '').trim() : String(r.price || '').trim(),
      yyyymm: String(r.yyyymm || '').trim(),
      m2: String(r.m2 || '').trim(),
      floor: String(r.floor || '').trim(),
      delta: delta
    };
  });

  mapped.sort((a, b) => (kind === 'count' ? (b.count - a.count) : (b.priceWon - a.priceWon)));
  const top = mapped.slice(0, area === 'all' ? 25 : 40).map((m, i) => Object.assign({ rank: i + 1 }, m));

  const [sy, sm, sd] = asilYmd(from);
  const [ey, em, ed] = asilYmd(now);
  const period = `${sy}.${sm < 10 ? '0' + sm : sm}.${sd < 10 ? '0' + sd : sd}~${ey}.${em < 10 ? '0' + em : em}.${ed < 10 ? '0' + ed : ed}`;

  return res.status(200).json({
    ok: top.length > 0,
    source: 'asil.kr',
    kind: kind,
    deal: deal,
    area: area,
    areaLabel: asilRegionLabel(area) || (top[0] ? top[0].addr : ''),
    period: period,
    countWindow: kind === 'count' ? '최근 90일' : '최근 1년',
    deltaCompared: !!deltaMap,
    partial: partial,
    items: top,
    fetchedAt: new Date().toISOString()
  });
}

/* 임시 진단(vw3d_probe) — 브이월드 3D 스크립트 응답 원인 규명용. 확인 후 제거. */
async function vw3dProbe(req, res) {
  const sub = req.query && req.query.sub;
  if (sub) {
    const url = decodeURIComponent(sub);
    const out = { url };
    try {
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), 10000);
      const resp = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 15; SM-S948N) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36', 'Referer': 'https://seogeumsa5-guide.vercel.app/vworld-3d.html' }, signal: ctl.signal });
      clearTimeout(t);
      const body = await resp.text();
      out.status = resp.status; out.ctype = resp.headers.get('content-type') || ''; out.len = body.length;
      out.head = body.slice(0, 3000);
      out.head_b64 = Buffer.from(out.head, 'utf8').toString('base64');
      const al = body.match(/alert\s*\(\s*['"][^'"]{0,300}['"]\s*\)/g);
      out.alerts = al ? al.slice(0, 12) : [];
      out.marks = {
        isValid: (body.match(/vworldIsValid[^;]{0,80}/g) || []).slice(0, 6),
        errMsg: (body.match(/vworldErrMsg[^;]{0,120}/g) || []).slice(0, 6),
        vwAssign: (body.match(/[^\w.]vw\s*=\s*[^;]{0,40}/g) || []).slice(0, 8)
      };
      if (req.query && req.query.q) {
        const needle = String(req.query.q);
        const hits = [];
        let idx = 0;
        while (hits.length < 30) {
          const at = body.indexOf(needle, idx);
          if (at < 0) break;
          hits.push(body.slice(Math.max(0, at - 120), at + 200).replace(/\s+/g, ' '));
          idx = at + needle.length;
        }
        out.q = needle; out.hits = hits; out.count = hits.length;
      }
    } catch (e) { out.error = String((e && e.message) || e); }
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(out);
  }
  const KEY = '089FECCC-BA37-4300-BC3A-70A56F2FB44F';
  const DOM = 'seogeumsa5-guide.vercel.app';
  const base = 'https://map.vworld.kr/js/webglMapInit.js.do';
  const targets = [
    ['A_domain', `${base}?version=3.0&apiKey=${KEY}&domain=${DOM}`, 'https://seogeumsa5-guide.vercel.app/'],
    ['B_nodomain', `${base}?version=3.0&apiKey=${KEY}`, 'https://seogeumsa5-guide.vercel.app/'],
    ['F_domainSchema', `${base}?version=3.0&apiKey=${KEY}&domain=https%3A%2F%2F${DOM}`, 'https://seogeumsa5-guide.vercel.app/'],
    ['G_oldkey_real', `${base}?version=3.0&apiKey=9CA5E8EA-6CC5-4E76-A926-EAD16E33C32D&domain=${DOM}`, 'https://seogeumsa5-guide.vercel.app/'],
    ['E_apicheck', `https://api.vworld.kr/req/data?service=data&request=GetFeature&data=LT_C_ADEMD_INFO&key=${KEY}&domain=${DOM}&format=json&size=1&geometry=false&attribute=false`, 'https://seogeumsa5-guide.vercel.app/']
  ];
  const out = { region: (process.env.VERCEL_REGION || ''), ts: new Date().toISOString(), results: [] };
  for (const [name, url, referer] of targets) {
    const r = { name, url: url.replace(KEY, KEY.slice(0, 8) + '…') };
    try {
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), 9000);
      const headers = { 'User-Agent': 'Mozilla/5.0 (Linux; Android 15; SM-S948N) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36', 'Accept': '*/*' };
      if (referer) { headers['Referer'] = referer; headers['Origin'] = referer.replace(/\/$/, ''); }
      const resp = await fetch(url, { headers, signal: ctl.signal, redirect: 'manual' });
      clearTimeout(t);
      const body = await resp.text();
      r.status = resp.status;
      r.ctype = resp.headers.get('content-type') || '';
      r.location = resp.headers.get('location') || '';
      r.len = body.length;
      r.head = body.slice(0, 2000);
      r.tail = body.length > 2000 ? body.slice(-600) : '';
      r.hasAlert = /alert\s*\(/.test(body);
      const m1 = body.match(/var isUserDomain = '([^']*)'/);
      r.isUserDomain = m1 ? m1[1] : null;
      const m2 = body.match(/var vworldIsValid = '([^']*)'/);
      r.isValid = m2 ? m2[1] : null;
      const m3 = body.match(/var vworldErrMsg = '([^']*)'/);
      r.errMsg = m3 ? m3[1] : null;
      const m4 = body.match(/var vworld3DUrl = '([^']*)'/);
      r.url3d = m4 ? m4[1] : null;
      if (body.length < 4000) r.body_b64 = Buffer.from(body, 'utf8').toString('base64');
      r.hasWrite = /document\.write/.test(body);
      r.hasVw = /(^|[^.\w])vw\s*=|\.vw\s*=|var\s+vw\b/.test(body);
      const alerts = body.match(/alert\s*\(\s*['"][^'"]{0,200}['"]\s*\)/g);
      r.alerts = alerts ? alerts.slice(0, 6) : [];
    } catch (e) {
      r.error = String((e && e.message) || e);
    }
    out.results.push(r);
  }
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json(out);
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');

  if (String((req.query && req.query.mode) || '') === 'vw3d_probe') {
    return vw3dProbe(req, res);
  }

  /* mode=geo — 브이월드 공간데이터 읽기 전용 프록시(공개 주소 /api/bz-geo, vercel.json 리라이트).
     서버리스 함수 12개 제한 때문에 별도 함수 대신 이 함수로 합쳤습니다. */
  if (String((req.query && req.query.mode) || '') === 'geo') {
    return bzGeo(req, res);
  }

  if (String((req.query && req.query.mode) || '') === 'asil') {
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    try {
      return await handleAsil(req, res);
    } catch (err) {
      return res.status(200).json({ ok: false, source: 'asil', error: (err && err.message) || 'asil_error' });
    }
  }

  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');

  try {
    const [weeklyData, realtimeData] = await Promise.all([
      fetchRank(4).catch(() => null),
      fetchRank(0).catch(() => null)
    ]);

    const weeklyItems = weeklyData ? mapHogangItems(weeklyData.overall) : [];
    const realtimeItems = realtimeData ? mapHogangItems(realtimeData.overall) : [];

    let weeklyPeriod = '최근 1주일 기준';
    if (weeklyData && weeklyData.period) {
      const s = formatKstShortDate(weeklyData.period.startDate);
      const e = formatKstShortDate(weeklyData.period.endDate);
      if (s && e) weeklyPeriod = `${s}~${e} 기준`;
    }

    if (!weeklyItems.length && !realtimeItems.length) {
      return res.status(200).json({ ok: false, source: 'empty' });
    }

    return res.status(200).json({
      ok: true,
      source: 'hogangnono',
      weeklyPeriod,
      weekly: weeklyItems,
      realtime: realtimeItems,
      fetchedAt: new Date().toISOString()
    });
  } catch (err) {
    return res.status(200).json({ ok: false, source: 'error', message: err.message });
  }
};
