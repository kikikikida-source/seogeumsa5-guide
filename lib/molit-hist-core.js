// 임시 수집 모듈 — 국토교통부 실거래가 공개시스템 '자료제공' CSV를 서울(icn1)에서 받아
// 구·군·월별 전용 80~86㎡ 매매 중위가와 거래 건수로 집계해 돌려준다.
// 실거래가 추이 3년·5년·전체 작업이 끝나면 이 파일과 /api/busan-ranking 의 mode=hist 분기를 지운다.

const K = 'mda-hist-20261217-x7q';
const BASE = 'https://rt.molit.go.kr';
const LANDING = BASE + '/pt/xls/xls.do';
const CSV_URL = BASE + '/pt/xls/ptXlsCSVDown.do';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

function form(y, opt = {}) {
  return {
    srhThingNo: opt.asset || 'A',
    srhDelngSecd: opt.deal || '1',
    srhAddrGbn: '1',
    srhLfstsSecd: '1',
    sidoNm: opt.sido || '부산광역시',
    sggNm: opt.sgg || '전체',
    emdNm: '전체',
    loadNm: '전체',
    areaNm: '전체',
    hsmpNm: '전체',
    mobileAt: '',
    srhFromDt: opt.from || (y + '-01-01'),
    srhToDt: opt.to || (y + '-12-31'),
    srhNewRonSecd: '', srhSidoCd: '', srhSggCd: '', srhEmdCd: '', srhLoadCd: '', srhHsmpCd: '', srhRoadNm: '',
    srhArea: '', srhLrArea: '', srhFromAmount: '', srhToAmount: ''
  };
}

function median(arr) {
  if (!arr.length) return null;
  const a = arr.slice().sort((x, y) => x - y);
  const mid = a.length >> 1;
  return a.length % 2 ? a[mid] : (a[mid - 1] + a[mid]) / 2;
}

function sggShort(s) {
  const t = String(s || '').trim().split(/\s+/);
  return t[t.length - 1] || '';
}

function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c === '\r') { /* skip */ }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

function aggregate(text) {
  const rows = parseCsv(text);
  let hdr = -1;
  for (let i = 0; i < Math.min(rows.length, 12); i++) {
    if (rows[i] && rows[i][0] && String(rows[i][0]).replace(/^\ufeff/, '').trim() === 'NO') { hdr = i; break; }
  }
  if (hdr < 0) return { error: 'header_not_found', sample: rows.slice(0, 3) };
  const H = rows[hdr].map((s) => s.replace(/^\ufeff/, '').trim());
  const ix = (name) => H.indexOf(name);
  const iSgg = ix('시군구'), iYm = ix('계약년월');
  const iArea = ix('전용면적') >= 0 ? ix('전용면적') : H.findIndex((h) => h.indexOf('면적') >= 0);
  const iAmt = H.findIndex((h) => h.indexOf('거래금액') >= 0);
  const iCan = H.findIndex((h) => h.indexOf('해제') >= 0);
  if (iSgg < 0 || iYm < 0 || iArea < 0 || iAmt < 0) return { error: 'cols', H };

  const per = {};
  const city = {};
  let total = 0, cancelled = 0;
  for (let r = hdr + 1; r < rows.length; r++) {
    const R = rows[r];
    if (!R || R.length < H.length || !String(R[0]).trim()) continue;
    const ym = String(R[iYm]).trim();
    if (!/^\d{6}$/.test(ym)) continue;
    total++;
    const can = iCan >= 0 ? String(R[iCan]).trim() : '';
    const area = parseFloat(String(R[iArea]).replace(/[^0-9.]/g, ''));
    const amt = parseInt(String(R[iAmt]).replace(/[^0-9]/g, ''), 10);
    if (can && can !== '-') { cancelled++; continue; }
    const g = sggShort(R[iSgg]);
    const is84 = area >= 80 && area <= 86 && Number.isFinite(amt);
    const cellG = (per[g] || (per[g] = {}))[ym] || (per[g][ym] = { n: 0, list: [] });
    const cellC = city[ym] || (city[ym] = { n: 0, list: [] });
    cellG.n++; cellC.n++;
    if (is84) { cellG.list.push(amt); cellC.list.push(amt); }
  }
  const out = { sgg: {}, busan: {} };
  for (const g of Object.keys(per)) {
    out.sgg[g] = {};
    for (const ym of Object.keys(per[g])) {
      const c = per[g][ym];
      out.sgg[g][ym] = [c.n, c.list.length, c.list.length >= 5 ? Math.round(median(c.list)) : null];
    }
  }
  for (const ym of Object.keys(city)) {
    const c = city[ym];
    out.busan[ym] = [c.n, c.list.length, c.list.length >= 5 ? Math.round(median(c.list)) : null];
  }
  return { ok: true, rows: total, cancelled, sgg: out.sgg, busan: out.busan };
}

async function getCsv(y, opt) {
  const f = form(y, opt);
  const jar = [];
  const diag = {};
  try {
    const lr = await fetch(LANDING + '?mobileAt=', { headers: { 'user-agent': UA, referer: BASE + '/' } });
    const sc = lr.headers.getSetCookie ? lr.headers.getSetCookie() : [];
    for (const c of sc) jar.push(String(c).split(';')[0]);
    diag.landing = lr.status + ' ' + (lr.headers.get('server') || '');
    await lr.arrayBuffer().catch(() => {});
  } catch (e) { diag.landingErr = String((e && e.message) || e) + ' | ' + String((e && e.cause && (e.cause.code || e.cause.message)) || ''); }
  const body = new URLSearchParams(f).toString();
  const t0 = Date.now();
  let r;
  try {
    r = await fetch(CSV_URL, {
      method: 'POST',
      headers: {
        'user-agent': UA,
        'content-type': 'application/x-www-form-urlencoded; charset=UTF-8',
        referer: LANDING,
        accept: 'text/csv,application/csv,text/plain,*/*',
        ...(jar.length ? { cookie: jar.join('; ') } : {})
      },
      body
    });
  } catch (e) {
    return { err: 'html', head: 'FETCH_FAIL ' + String((e && e.message) || e) + ' | ' + String((e && e.cause && (e.cause.code || e.cause.message)) || '') + ' | ' + JSON.stringify(diag), ms: Date.now() - t0 };
  }
  const buf = Buffer.from(await r.arrayBuffer());
  let text;
  let enc = 'euc-kr';
  try { text = new TextDecoder('euc-kr').decode(buf); } catch (e) { enc = 'utf-8'; text = buf.toString('utf8'); }
  if (/^\s*</.test(text) && text.indexOf('<csv') < 0) {
    return { status: r.status, err: 'html', head: text.slice(0, 500), ms: Date.now() - t0 };
  }
  return { status: r.status, bytes: buf.length, text, enc, ms: Date.now() - t0, ctype: r.headers.get('content-type'), jar: jar.length, len: text.length };
}

export default async function molitHist(req, res) {
  const q = req.query || {};
  if (q.k !== K) { res.status(403).json({ ok: false }); return; }
  const y = String(q.y || '2024');
  try {
    const r = await getCsv(y, q);
    if (r.err === 'html') { res.status(200).json({ ok: false, status: r.status, err: 'html', head: r.head, ms: r.ms }); return; }
    if (q.raw === '1') {
      res.status(200).json({ ok: true, status: r.status, bytes: r.bytes, len: r.len, enc: r.enc, ctype: r.ctype, ms: r.ms, jar: r.jar, sample: r.text.slice(0, 400), head: r.text.slice(0, 12000) });
      return;
    }
    const a = aggregate(r.text);
    res.status(200).json({ ...a, bytes: r.bytes, ms: r.ms, enc: r.enc, status: r.status });
  } catch (e) {
    res.status(500).json({ ok: false, err: String((e && e.message) || e) });
  }
}
