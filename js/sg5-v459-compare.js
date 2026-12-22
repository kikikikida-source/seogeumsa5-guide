/* ═══════════════════════════════════════════════════════════════════════════
   v459 · 📊 아실식 두 단지 시세 겹쳐보기 (동시 시세 비교 차트)

   ─ 어디
     ① 시세 › 분양·빅데이터 › `#sg5MarketDataAnalysis` 맨 위 진입 카드 (`📊 두 단지 시세 겹쳐보기`)
     ② 리치고형 아파트 상세 시트(`#mdaAptSheet`) 의 `+ 다른 단지와 비교` 버튼
        → 그 단지가 A(1번) 단지로 자동 선택된 채 비교 시트가 열리고, B 단지만 고르면 바로 차트가 그려진다.

   ─ 데이터 (100% 국토교통부 실거래가 공개자료 — 추측 없음)
     data/apts/index.json(부산 987개 단지) · data/apts/{guCode}.json
       · 84㎡ = 전용 80~86㎡, 그 달 3건 이상일 때 중위가 (ms[3]·mj[3] — v432 기준 그대로)
       · 59㎡ = 전용 55~63㎡, 그 달 3건 이상일 때 중위가 (원자료 s·j 에서 계산)
       · 전체  = 매매 ms[2](거래가 있는 달) · 전세 mj[2](그 달 3건 이상)
       · 계약해제 거래는 원자료(국토부 CSV)에서 이미 빠져 있다.
       · 평당가(v460) = 공급면적 환산 기준(전용률 73%). 전용면적만 있는 국토부 실거래에서
         공급평 = 전용㎡ ÷ 0.73 ÷ 3.3058 로 환산하고, 선택한 평형대(84㎡·59㎡·전체)의
         최근 6개월(2026.06~11) 매매 거래만으로 중위 평당가와 직전 6개월 대비 등락률을 계산한다.
       · 최근 거래가(v460) = 선택 평형대의 가장 최근 계약 1건(계약일 최신, 같은 날은 높은 금액).
     거래가 없거나 표본이 부족한 달은 선을 억지로 잇지 않고 빈 구간으로 둔다.

   ─ 기능
     · 초성(ㄹㅁㅇㅍㄹㅅㅌㅈ → 래미안포레스티지)·부분일치 단지 선택기 + 추천 프리셋 3쌍
     · 매매 추이 | 전세 추이 × 84㎡ | 59㎡ | 전체 — Catmull-Rom 베이지 곡선 두 겹
     · 차트를 짚거나 옆으로 끌면 그 달의 두 단지 시세 + 가격 갭 플로팅 툴팁
     · 핵심 지표 비교 — 최근 거래가 격차(선택 평형의 최신 계약), 6개월 평당가(공급면적 환산)·등락률, 전세가율, 세대수, 준공, 거래량
     · 노란 `카톡으로 공유` — 1080px PNG 카드(겹친 차트 + 비교표) 미리보기 → 카톡 보내기/저장
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v459cmp) return;
  window.__sg5v459cmp = 1;

  var D = document, W = window;
  function $(id) { return D.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function nfmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function trimNum(v, d) { return String(Math.round(v * Math.pow(10, d)) / Math.pow(10, d)); }
  function fmtEok(v) { return v == null ? '—' : trimNum(v, 2) + '억'; }
  function eok2(v) { return v == null ? '—' : v.toFixed(2) + '억'; }
  function f1(n) { return (Math.round(n * 10) / 10).toFixed(1); }
  function sgn(n) { return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(1); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function median(a) {
    if (!a || !a.length) return null;
    var b = a.slice().sort(function (x, y) { return x - y; }), m = Math.floor(b.length / 2);
    return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2;
  }
  function isDark() { return (D.documentElement.getAttribute('data-theme') || '') === 'dark'; }

  var CH = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  function choseong(s) {
    var o = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0xAC00 && c <= 0xD7A3) o += CH[Math.floor((c - 0xAC00) / 588)];
      else if (/[ㄱ-ㅎ]/.test(s[i])) o += s[i];
      else if (/[a-z0-9]/i.test(s[i])) o += s[i].toLowerCase();
    }
    return o;
  }
  function normName(n) { return String(n || '').replace(/\(.*?\)/g, '').replace(/\s+/g, '').toLowerCase().replace(/(아파트|제\d+단지|\d+단지|단지|차)$/g, ''); }
  function shortName(n) { return String(n || '').replace(/\(.*?\)\s*$/g, '').replace(/\s*아파트\s*$/g, '').replace(/^부산\s*/, '').trim() || n; }

  var MONTHS = ['202601', '202602', '202603', '202604', '202605', '202606', '202607', '202608', '202609', '202610', '202611'];
  var BANDS = { '84': '84㎡', '59': '59㎡', 'all': '전체' };
  var KINDS = { sale: '매매', jeonse: '전세' };
  /* 추천 프리셋 — 모두 index.json 에 실제로 있는 단지 id (거래 자료가 가장 두툼한 쌍을 첫 화면에) */
  var PRESETS = [
    { a: 'do2658c9', b: 'ye690e06', label: '동래래미안아이파크 · 거제 레이카운티' },
    { a: 'ge2b1242', b: 'bu539ca3', label: '래미안포레스티지 · 서면아이파크' },
    { a: 'nadf4304', b: 'suaf25ad', label: '대연롯데캐슬레전드 · 삼익비치' }
  ];

  /* 상태 */
  var S = { open: false, a: null, b: null, aptA: null, aptB: null, kind: 'sale', band: '84', pickSlot: null, chart: null, chartIdx: 0 };
  var IDX = null, IDX_MAP = {}, IDX_P = null, GU = {}, GU_P = {}, APT_CACHE = {}, LOAD_TOK = 0;
  var DRAG = false, HIDE_T = 0, RES_T = 0, ENS_T = 0;
  var LAST_CARD = '';
  var FONT = '-apple-system, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif';

  /* ── 데이터접근 ──────────────────────────────────────────────────────── */
  function prepareIdx(arr) { (arr || []).forEach(function (x) { x._n = normName(x.n); x._c = choseong(x.n); IDX_MAP[x.i] = x; }); }
  function loadIndex() {
    if (IDX) return Promise.resolve(IDX);
    if (IDX_P) return IDX_P;
    var fn = (W.sg5AptDetail && typeof W.sg5AptDetail.loadIndex === 'function') ? W.sg5AptDetail.loadIndex : null;
    var p;
    if (fn) p = fn();
    else p = fetch('data/apts/index.json?v=4590', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (j) { return j.apts || []; });
    IDX_P = p.then(function (arr) { IDX = arr || []; prepareIdx(IDX); return IDX; })
      .catch(function (e) { IDX_P = null; try { console.warn('[v459] index', e && e.message); } catch (e2) {} return IDX || []; });
    return IDX_P;
  }
  function loadGu(code) {
    if (GU[code]) return Promise.resolve(GU[code]);
    if (GU_P[code]) return GU_P[code];
    var fn = (W.sg5AptDetail && typeof W.sg5AptDetail.loadGu === 'function') ? W.sg5AptDetail.loadGu : null;
    var p = fn ? fn(code) : fetch('data/apts/' + code + '.json?v=4590', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
    GU_P[code] = p.then(function (j) { GU[code] = j; return j; }).catch(function (e) { GU_P[code] = null; throw e; });
    return GU_P[code];
  }
  function aptFor(item) {
    return loadGu(item.c).then(function (g) {
      var a = g && g.apts ? g.apts[item.i] : null;
      if (!a) throw new Error('apt not found: ' + item.i);
      APT_CACHE[item.i] = a;
      return a;
    });
  }

  /* ── 기준 필터 · 월별 시계열 ─────────────────────────────────────────── */
  function inBand(area, band) {
    if (band === '84') return area >= 80 && area < 86;
    if (band === '59') return area >= 55 && area < 63;
    return true;
  }
  function rawOf(apt, kind) { return (kind === 'sale' ? apt.s : apt.j) || []; }
  function countBand(raw, ym, band) {
    var n = 0;
    for (var i = 0; i < raw.length; i++) {
      var r = raw[i];
      if (String(r[0]).slice(0, 7).replace('-', '') !== ym) continue;
      if (inBand(r[2], band)) n++;
    }
    return n;
  }
  /* 한 단지의 월별 중위가 시계열 (11개월, 표본 없는 달은 null) */
  function buildSeries(apt, kind, band) {
    var out = [];
    if (!apt) return out;
    var arrM = (kind === 'sale' ? apt.ms : apt.mj) || [];
    var raw = rawOf(apt, kind);
    /* 59㎡ 는 개별 거래에서 달마다 모아 3건 이상일 때만 중위값 */
    var by59 = null;
    if (band === '59') {
      by59 = {};
      for (var k = 0; k < raw.length; k++) {
        var rr = raw[k];
        if (!inBand(rr[2], '59')) continue;
        var y59 = String(rr[0]).slice(0, 7).replace('-', '');
        if (MONTHS.indexOf(y59) < 0) continue;
        (by59[y59] = by59[y59] || []).push(rr[1]);
      }
    }
    for (var i = 0; i < MONTHS.length; i++) {
      var m = arrM[i];
      var ym = MONTHS[i];
      var v = null, n = 0;
      if (band === '59') {
        var arr = by59[ym];
        n = arr ? arr.length : 0;
        if (n >= 3) v = median(arr) / 10000;
      } else if (band === '84') {
        if (m && m[3] != null) v = m[3];
        n = countBand(raw, ym, '84');
      } else {
        if (m && m[2] != null) v = m[2];
        n = m ? (m[1] || 0) : 0;
      }
      out.push(v != null ? { ym: ym, v: v, n: n } : null);
    }
    return out;
  }
  /* 최근 N개월 합산 중위 (표본 3건 이상일 때만 값) */
  function pooled(apt, kind, band, months) {
    var raw = rawOf(apt, kind), vals = [];
    for (var i = 0; i < raw.length; i++) {
      var r = raw[i];
      var ym = String(r[0]).slice(0, 7).replace('-', '');
      if (months.indexOf(ym) < 0) continue;
      if (!inBand(r[2], band)) continue;
      vals.push(r[1]);
    }
    var n = vals.length;
    return { v: n >= 3 ? median(vals) / 10000 : null, n: n };
  }
  function subOf(o) {
    if (o.v != null) return o.n + '건';
    return o.n ? '표본 부족 (' + o.n + '건)' : '거래 없음';
  }

  /* ── v460 · 공급면적 환산 평당가 · 최근 거래가 ───────────────────────── */
  /* 전용률 73% — 사이트 전체 평당가 단일 상수(scripts/build_market_treemap.py·data/apts 와同一) */
  var SUPPLY_EFF = 0.73;
  function wonPerPyeong(priceMan, areaM2) {
    return priceMan / (areaM2 / SUPPLY_EFF / 3.3058);
  }
  /* 최근 거래가 — 선택 평형대의 가장 최근 실거래 1건 (계약일 최신, 같은 날은 높은 금액) */
  function latestTx(apt, kind, band) {
    var raw = rawOf(apt, kind), best = null;
    for (var i = 0; i < raw.length; i++) {
      var r = raw[i];
      if (!inBand(r[2], band)) continue;
      if (!best || r[0] > best[0] || (r[0] === best[0] && r[1] > best[1])) best = r;
    }
    if (!best) return { v: null, date: null, a: null, floor: null, n: 0 };
    return { v: best[1] / 10000, date: best[0], a: best[2], floor: best[3], n: 1 };
  }
  function txSub(t) {
    if (t.v == null) return '거래 없음';
    var out = t.date.replace(/-/g, '.') + ' · ' + trimNum(t.a, 1) + '㎡';
    if (t.floor) out += '\n' + t.floor + '층';
    return out;
  }
  /* 최근 6개월 평당가(공급면적 환산) — 선택 평형대 매매 거래만 (최근 2026.06~11 / 직전 ~2026.05) */
  function pyeongStats(apt, band) {
    var raw = rawOf(apt, 'sale'), late = [], early = [];
    for (var i = 0; i < raw.length; i++) {
      var r = raw[i];
      if (!inBand(r[2], band)) continue;
      if (r[0] >= '2026-06-01' && r[0] <= '2026-11-30') late.push(wonPerPyeong(r[1], r[2]));
      else if (r[0] >= '2025-12-18' && r[0] <= '2026-05-31') early.push(wonPerPyeong(r[1], r[2]));
    }
    var pp = late.length ? median(late) : null, ppPre = early.length ? median(early) : null;
    var chg = (pp != null && ppPre) ? Math.round((pp / ppPre - 1) * 1000) / 10 : null;
    return { pp: pp, ppPre: ppPre, chg: chg, nLate: late.length, nPre: early.length };
  }

  /* ── 비교 수치 ───────────────────────────────────────────────────────── */
  function cmpDiff(av, bv, unit, digits, noRel) {
    if (av == null || bv == null) return null;
    var d = av - bv;
    if (Math.abs(d) < (unit === '억' ? 0.005 : 0.05)) return { dir: 0, txtPlain: '두 단지 같음' };
    var hi = d > 0 ? 'A' : 'B', abs = Math.abs(d);
    var dtxt = digits === 0 ? nfmt(abs) + unit : (Math.round(abs * Math.pow(10, digits)) / Math.pow(10, digits)).toFixed(digits).replace(/\.?0+$/, '') + unit;
    var rel = '', pct = null;
    if (!noRel) { var lo = Math.min(av, bv); if (lo) { pct = abs / lo * 100; rel = ' (+' + pct.toFixed(1) + '%)'; } }
    return { dir: d > 0 ? 1 : -1, hi: hi, pct: pct, txtPlain: hi + '가 ' + dtxt + ' 높음' + rel };
  }
  function computeMetrics() {
    if (!S.aptA || !S.aptB || !S.a || !S.b) return null;
    var a = S.aptA, b = S.aptB, ia = S.a, ib = S.b, band = S.band, bl = BANDS[band] || band;
    var sa = latestTx(a, 'sale', band), sb = latestTx(b, 'sale', band);
    var ja = latestTx(a, 'jeonse', band), jb = latestTx(b, 'jeonse', band);
    var psa = pyeongStats(a, band), psb = pyeongStats(b, band);
    var pa = psa.pp, pb = psb.pp, ca = psa.chg, cb = psb.chg;
    var ra = a.st ? a.st.avgJR : null, rb = b.st ? b.st.avgJR : null;
    var ha = (a.k && a.k.hh) || ia.hh || null, hb = (b.k && b.k.hh) || ib.hh || null;
    var ua = (a.k && a.k.ud) || (ia.y ? ia.y : null), ub = (b.k && b.k.ud) || (ib.y ? ib.y : null);
    var rows = [];
    rows.push({ l: '최근 매매 거래가', sub: bl + ' · 최신 계약일',
      a: sa.v != null ? fmtEok(sa.v) : null, aSub: txSub(sa), b: sb.v != null ? fmtEok(sb.v) : null, bSub: txSub(sb),
      diff: cmpDiff(sa.v, sb.v, '억', 2) });
    rows.push({ l: '최근 전세 거래가', sub: bl + ' · 최신 계약일',
      a: ja.v != null ? fmtEok(ja.v) : null, aSub: txSub(ja), b: jb.v != null ? fmtEok(jb.v) : null, bSub: txSub(jb),
      diff: cmpDiff(ja.v, jb.v, '억', 2) });
    rows.push({ l: '최근 6개월 평당가', sub: bl + ' · 매매 거래 중위',
      a: pa != null ? nfmt(pa) + '만원' : null, aSub: pa != null ? '만원/평 · 공급면적' : '표본 없음', b: pb != null ? nfmt(pb) + '만원' : null, bSub: pb != null ? '만원/평 · 공급면적' : '표본 없음',
      diff: cmpDiff(pa, pb, '만원', 0) });
    rows.push({ l: '최근 6개월 평당가 등락률', sub: bl + ' · 직전 6개월 대비',
      a: ca != null ? sgn(ca) + '%' : null, aSub: '', b: cb != null ? sgn(cb) + '%' : null, bSub: '',
      diff: cmpDiff(ca, cb, '%p', 1, true) });
    rows.push({ l: '전세가율', sub: '84㎡ 월별 평균',
      a: ra != null ? f1(ra) + '%' : null, aSub: '', b: rb != null ? f1(rb) + '%' : null, bSub: '',
      diff: cmpDiff(ra, rb, '%p', 1, true) });
    rows.push({ l: '세대수', sub: 'K-apt 공개 단지정보',
      a: ha ? nfmt(ha) + '세대' : null, aSub: '', b: hb ? nfmt(hb) + '세대' : null, bSub: '', na: '미공개',
      diff: cmpDiff(ha, hb, '세대', 0) });
    /* v492 — 두 열의 기준을 그대로 적는다: 사용승인일을 공개한 단지는 '사용승인일',
       없으면 건축년도로 대신 채운 값임을 캡션에 밝힌다 */
    rows.push({ l: '준공', sub: 'K-apt 사용승인일 · 미공개 시 건축년도',
      a: ua, aSub: (a.k && a.k.ud) ? '사용승인일' : (ua ? '건축년도(사용승인일 미공개)' : ''),
      b: ub, bSub: (b.k && b.k.ud) ? '사용승인일' : (ub ? '건축년도(사용승인일 미공개)' : ''), na: '미공개',
      diff: null });
    rows.push({ l: '최근 1년 거래 건수', sub: '매매+전월세 · 국토부 실거래',
      a: ia.k != null ? nfmt(ia.k) + '건' : null, aSub: '', b: ib.k != null ? nfmt(ib.k) + '건' : null, bSub: '',
      diff: cmpDiff(ia.k, ib.k, '건', 0) });
    var ga = S.kind === 'sale' ? sa : ja, gb = S.kind === 'sale' ? sb : jb;
    return { rows: rows, gap: { a: ga.v, b: gb.v, dateA: ga.date, dateB: gb.date, diff: cmpDiff(ga.v, gb.v, '억', 2), kind: S.kind, band: band, bandLabel: bl } };
  }

  /* ── 스타일 ─────────────────────────────────────────────────────────── */
  function style() {
    if ($('sg5v459CmpStyle')) return;
    var css = `
/* 진입 카드 — #sg5MarketDataAnalysis 안 (mda 토큰 사용) */
#sg5CmpEntry{position:relative;margin-top:10px;background:var(--mda-card);border:1px solid var(--mda-line);border-radius:24px;padding:15px 14px 13px;box-shadow:var(--mda-shadow-sm);overflow:hidden;}
#sg5CmpEntry::before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:linear-gradient(90deg,#007AFF 0%,#5856D6 52%,#FF9500 100%);}
#sg5CmpEntry .cmp-entry-h{display:flex;align-items:center;gap:7px;flex-wrap:wrap;}
#sg5CmpEntry .cmp-entry-badge{display:inline-flex;align-items:center;padding:4px 8px;border-radius:999px;background:rgba(0,102,204,.10);color:var(--mda-blue2);font-size:10.5px;font-weight:800;letter-spacing:-.01em;line-height:1.1;}
:root[data-theme="dark"] #sg5CmpEntry .cmp-entry-badge{background:rgba(10,132,255,.2);color:#7DC0FF;}
#sg5CmpEntry h3{margin:0;font-size:16.5px;font-weight:800;letter-spacing:-.03em;line-height:1.25;color:var(--mda-ink);}
#sg5CmpEntry p{margin:6px 0 0;font-size:12.5px;line-height:1.55;color:var(--mda-ink2);letter-spacing:-.01em;}
#sg5CmpEntry p b{color:var(--mda-ink);font-weight:800;}
#sg5CmpEntry .cmp-entry-btn{display:flex;align-items:center;gap:6px;width:100%;min-height:48px;margin-top:11px;padding:0 14px;border-radius:14px;border:0;background:#0066CC;color:#fff;font-family:inherit;font-size:14.5px;font-weight:800;letter-spacing:-.02em;cursor:pointer;text-align:left;transition:transform .14s ease,background .18s;}
#sg5CmpEntry .cmp-entry-btn:active{transform:scale(.985);}
#sg5CmpEntry .cmp-entry-btn .cmp-entry-go{margin-left:auto;font-size:18px;font-weight:600;line-height:1;}
:root[data-theme="dark"] #sg5CmpEntry .cmp-entry-btn{background:#0A84FF;color:#04121F;}

/* 상세 시트(#mdaAptSheet) 안 + 다른 단지와 비교 버튼 */
#mdaAptSheet .apt-cmpbtn{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:44px;margin-top:9px;border-radius:13px;border:1.5px solid rgba(0,102,204,.5);background:rgba(0,122,255,.07);color:#0066CC;font-family:inherit;font-size:13px;font-weight:800;letter-spacing:-.02em;line-height:1;cursor:pointer;}
#mdaAptSheet .apt-cmpbtn:active{background:rgba(0,122,255,.14);}
:root[data-theme="dark"] #mdaAptSheet .apt-cmpbtn{border-color:rgba(10,132,255,.65);background:rgba(10,132,255,.16);color:#7DC0FF;}
#mdaAptSheet .apt-cmpbtn-plus{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;background:#0066CC;color:#fff;font-size:13px;font-weight:700;line-height:1;}
:root[data-theme="dark"] #mdaAptSheet .apt-cmpbtn-plus{background:#0A84FF;color:#04121F;}
#mdaAptSheet .apt-cmpbtn small{font-size:10.5px;font-weight:700;color:var(--as-ink2);}

/* 토큰 — 비교 시트 / 선택 시트 */
#sg5PriceCmpSheet,#cmpPicker{--cmp-card:#FFFFFF;--cmp-soft:#F2F2F7;--cmp-soft2:#E9E9EE;--cmp-ink:#1D1D1F;--cmp-ink2:#5E5E63;--cmp-ink3:#6E6E73;--cmp-line:rgba(60,60,67,.13);--cmp-grid:rgba(60,60,67,.12);--cmp-axis:#6E6E73;--cmp-rule:rgba(60,60,67,.45);--cmp-tip:rgba(17,24,39,.48);--cmp-a:#007AFF;--cmp-a-ink:#0066CC;--cmp-a-bg:rgba(0,122,255,.08);--cmp-a-bd:rgba(0,102,204,.45);--cmp-a-tag:#0066CC;--cmp-a-tagink:#FFFFFF;--cmp-b:#FF9500;--cmp-b-ink:#C93400;--cmp-b-bg:rgba(255,149,0,.10);--cmp-b-bd:rgba(200,110,0,.5);--cmp-b-tag:#FF9500;--cmp-b-tagink:#1D1D1F;--cmp-shadow:0 12px 40px rgba(0,0,0,.24);}
:root[data-theme="dark"] #sg5PriceCmpSheet,:root[data-theme="dark"] #cmpPicker{--cmp-card:#1C1C1E;--cmp-soft:#2C2C2E;--cmp-soft2:#3A3A3C;--cmp-ink:#F5F5F7;--cmp-ink2:#B8B8BD;--cmp-ink3:#A1A1A6;--cmp-line:rgba(255,255,255,.12);--cmp-grid:rgba(255,255,255,.09);--cmp-axis:#A1A1A6;--cmp-rule:rgba(255,255,255,.4);--cmp-tip:rgba(17,24,39,.46);--cmp-a:#0A84FF;--cmp-a-ink:#7DC0FF;--cmp-a-bg:rgba(10,132,255,.16);--cmp-a-bd:rgba(10,132,255,.6);--cmp-a-tag:#0A84FF;--cmp-a-tagink:#04121F;--cmp-b:#FF9F0A;--cmp-b-ink:#FFB340;--cmp-b-bg:rgba(255,159,10,.16);--cmp-b-bd:rgba(255,159,10,.6);--cmp-b-tag:#FF9F0A;--cmp-b-tagink:#1D1D1F;}
#sg5PriceCmpSheet{position:fixed;inset:0;z-index:2300;display:none;}
#sg5PriceCmpSheet.open{display:block;}
html.cmp-sheet-open,html.cmp-sheet-open body{overflow:hidden;}
#sg5PriceCmpSheet .cmp-bd{position:absolute;inset:0;background:rgba(0,0,0,.38);-webkit-backdrop-filter:blur(10px) saturate(1.2);backdrop-filter:blur(10px) saturate(1.2);animation:cmpFade .22s ease;}
@keyframes cmpFade{from{opacity:0}to{opacity:1}}
#sg5PriceCmpSheet .cmp-sheet{position:absolute;left:0;right:0;bottom:0;max-height:93vh;height:93vh;background:var(--cmp-card);border-radius:26px 26px 0 0;box-shadow:var(--cmp-shadow);animation:cmpUp .34s cubic-bezier(.32,.72,0,1);display:flex;flex-direction:column;overflow:hidden;font-family:inherit;color:var(--cmp-ink);}
@keyframes cmpUp{from{transform:translateY(28px);opacity:.55}to{transform:none;opacity:1}}
#sg5PriceCmpSheet .cmp-grab{flex:0 0 auto;width:38px;height:5px;border-radius:3px;background:#C7C7CC;margin:8px auto 2px;}
:root[data-theme="dark"] #sg5PriceCmpSheet .cmp-grab{background:#48484A;}
#sg5PriceCmpSheet .cmp-scroll{flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:0 14px calc(26px + env(safe-area-inset-bottom,0px));}
#sg5PriceCmpSheet .cmp-head{position:sticky;top:0;z-index:8;display:flex;align-items:flex-start;gap:8px;background:var(--cmp-card);padding:4px 0 9px;border-bottom:1px solid var(--cmp-line);}
#sg5PriceCmpSheet .cmp-head-t{flex:1 1 auto;min-width:0;}
#sg5PriceCmpSheet .cmp-kicker{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:800;letter-spacing:-.01em;color:var(--cmp-a-ink);}
#sg5PriceCmpSheet .cmp-head h2{margin:2px 0 0;font-size:20px;font-weight:800;letter-spacing:-.035em;line-height:1.24;color:var(--cmp-ink);}
#sg5PriceCmpSheet .cmp-x{flex:0 0 auto;width:44px;height:44px;border:0;border-radius:50%;background:var(--cmp-soft);color:var(--cmp-ink2);font-size:15px;line-height:1;cursor:pointer;}
#sg5PriceCmpSheet [hidden]{display:none!important;}

/* 단지 선택 슬롯 */
#sg5PriceCmpSheet .cmp-pickers{display:grid;grid-template-columns:1fr auto 1fr;gap:6px;align-items:stretch;margin-top:11px;}
#sg5PriceCmpSheet .cmp-pick{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0;min-height:72px;padding:8px 10px 9px;border-radius:16px;border:1.5px solid var(--cmp-line);background:var(--cmp-card);color:var(--cmp-ink);font-family:inherit;text-align:left;cursor:pointer;transition:transform .14s ease,background .18s;}
#sg5PriceCmpSheet .cmp-pick:active{transform:scale(.98);}
#sg5PriceCmpSheet .cmp-pick-a{border-color:var(--cmp-a-bd);background:var(--cmp-a-bg);}
#sg5PriceCmpSheet .cmp-pick-b{border-color:var(--cmp-b-bd);background:var(--cmp-b-bg);}
#sg5PriceCmpSheet .cmp-pick.empty{border-style:dashed;border-color:var(--cmp-line);background:var(--cmp-soft);}
#sg5PriceCmpSheet .cmp-pick-top{display:flex;align-items:center;gap:5px;}
#sg5PriceCmpSheet .cmp-tag{display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 5px;border-radius:7px;font-size:11px;font-weight:800;line-height:1;letter-spacing:0;}
#sg5PriceCmpSheet .cmp-tag-a{background:var(--cmp-a-tag);color:var(--cmp-a-tagink);}
#sg5PriceCmpSheet .cmp-tag-b{background:var(--cmp-b-tag);color:var(--cmp-b-tagink);}
#sg5PriceCmpSheet .cmp-pick-role{font-size:10px;font-weight:800;color:var(--cmp-ink2);letter-spacing:-.01em;}
#sg5PriceCmpSheet .cmp-pick-nm{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:12.5px;font-weight:800;letter-spacing:-.025em;line-height:1.24;color:var(--cmp-ink);word-break:keep-all;}
#sg5PriceCmpSheet .cmp-pick.empty .cmp-pick-nm{color:var(--cmp-ink2);}
#sg5PriceCmpSheet .cmp-pick-meta{display:block;max-width:100%;font-size:10.5px;font-weight:700;color:var(--cmp-ink2);letter-spacing:-.01em;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
#sg5PriceCmpSheet .cmp-vs{align-self:center;font-size:10px;font-weight:800;color:var(--cmp-ink3);letter-spacing:.02em;}

/* 추천 프리셋 */
#sg5PriceCmpSheet .cmp-presets-wrap{display:flex;align-items:center;gap:6px;margin-top:9px;min-width:0;}
#sg5PriceCmpSheet .cmp-presets-lab{flex:0 0 auto;font-size:10.5px;font-weight:800;color:var(--cmp-ink3);letter-spacing:-.01em;}
#sg5PriceCmpSheet .cmp-presets{display:flex;align-items:center;gap:6px;flex:1 1 auto;min-width:0;overflow-x:auto;-webkit-overflow-scrolling:touch;padding:2px 0;scrollbar-width:none;}
#sg5PriceCmpSheet .cmp-presets::-webkit-scrollbar{display:none;}
#sg5PriceCmpSheet .cmp-preset{flex:0 0 auto;min-height:44px;padding:0 12px;border-radius:999px;border:1px solid var(--cmp-line);background:var(--cmp-card);color:var(--cmp-ink);font-family:inherit;font-size:12px;font-weight:800;letter-spacing:-.02em;line-height:1;white-space:nowrap;cursor:pointer;}
#sg5PriceCmpSheet .cmp-preset.on{background:#0066CC;border-color:#0066CC;color:#fff;}
:root[data-theme="dark"] #sg5PriceCmpSheet .cmp-preset.on{background:#0A84FF;border-color:#0A84FF;color:#04121F;}

/* 컨트롤 */
#sg5PriceCmpSheet .cmp-controls{display:grid;gap:8px;margin-top:11px;}
#sg5PriceCmpSheet .cmp-seg{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:2px;padding:2px;border-radius:13px;background:var(--cmp-soft2);}
#sg5PriceCmpSheet .cmp-seg button{min-height:44px;border:0;border-radius:11px;background:transparent;color:var(--cmp-ink2);font-family:inherit;font-size:13.5px;font-weight:700;line-height:1;cursor:pointer;transition:background .2s,color .2s;}
#sg5PriceCmpSheet .cmp-seg button.on{background:var(--cmp-card);color:var(--cmp-ink);font-weight:800;box-shadow:0 1px 4px rgba(0,0,0,.14);}
:root[data-theme="dark"] #sg5PriceCmpSheet .cmp-seg button.on{background:#636366;color:#fff;}
#sg5PriceCmpSheet .cmp-bands{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;}
#sg5PriceCmpSheet .cmp-bands button{min-height:44px;border-radius:999px;border:1px solid var(--cmp-line);background:var(--cmp-card);color:var(--cmp-ink2);font-family:inherit;font-size:12.5px;font-weight:700;line-height:1;cursor:pointer;}
#sg5PriceCmpSheet .cmp-bands button.on{background:#0066CC;border-color:#0066CC;color:#fff;font-weight:800;}
:root[data-theme="dark"] #sg5PriceCmpSheet .cmp-bands button.on{background:#0A84FF;border-color:#0A84FF;color:#04121F;}

/* 차트 카드 */
#sg5PriceCmpSheet .cmp-card{margin-top:11px;border-radius:20px;border:1px solid var(--cmp-line);background:var(--cmp-card);padding:13px 12px 12px;box-shadow:0 1px 3px rgba(0,0,0,.05);}
:root[data-theme="dark"] #sg5PriceCmpSheet .cmp-card{box-shadow:none;}
#sg5PriceCmpSheet .cmp-card-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;}
#sg5PriceCmpSheet .cmp-card-h h3{margin:0;font-size:14.5px;font-weight:800;letter-spacing:-.03em;color:var(--cmp-ink);}
#sg5PriceCmpSheet .cmp-card-h span{font-size:11px;font-weight:700;color:var(--cmp-ink3);letter-spacing:-.01em;text-align:right;}
#sg5PriceCmpSheet .cmp-legend{display:grid;gap:5px;margin-top:9px;}
#sg5PriceCmpSheet .cmp-leg{display:flex;align-items:center;gap:6px;min-width:0;}
#sg5PriceCmpSheet .cmp-leg i{flex:0 0 auto;width:10px;height:10px;border-radius:50%;}
#sg5PriceCmpSheet .cmp-leg .cmp-tag{flex:0 0 auto;}
#sg5PriceCmpSheet .cmp-leg-nm{flex:1 1 auto;min-width:0;font-size:12.5px;font-weight:800;letter-spacing:-.02em;color:var(--cmp-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
#sg5PriceCmpSheet .cmp-leg-v{flex:0 0 auto;font-size:13px;font-weight:800;color:var(--cmp-ink);font-variant-numeric:tabular-nums;letter-spacing:-.02em;}
#sg5PriceCmpSheet .cmp-leg-v small{font-size:10.5px;font-weight:700;color:var(--cmp-ink3);margin-right:4px;}
#sg5PriceCmpSheet .cmp-chart{position:relative;margin-top:7px;touch-action:pan-y;-webkit-user-select:none;user-select:none;outline:none;}
#sg5PriceCmpSheet .cmp-chart:focus-visible{outline:2px solid var(--cmp-a);outline-offset:3px;border-radius:10px;}
#sg5PriceCmpSheet .cmp-chart svg{display:block;width:100%;height:auto;overflow:visible;}
#sg5PriceCmpSheet .cmp-rule{position:absolute;width:1.5px;background:var(--cmp-rule);opacity:0;pointer-events:none;transition:opacity .12s;}
#sg5PriceCmpSheet .cmp-hdot{position:absolute;width:13px;height:13px;border-radius:50%;border:2px solid var(--cmp-card);transform:translate(-50%,-50%);opacity:0;pointer-events:none;transition:opacity .1s;z-index:4;box-shadow:0 1px 4px rgba(0,0,0,.25);}
#sg5PriceCmpSheet .cmp-tip{position:absolute;left:0;top:0;background:var(--cmp-tip);-webkit-backdrop-filter:blur(4px) saturate(130%);backdrop-filter:blur(4px) saturate(130%);color:#fff;border:1px solid rgba(255,255,255,.24);border-radius:12px;padding:8px 11px 9px;font-size:11px;font-weight:700;line-height:1.4;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .12s;z-index:6;box-shadow:0 8px 22px rgba(0,0,0,.24),inset 0 1px 0 rgba(255,255,255,.20);text-shadow:0 1px 2px rgba(0,0,0,.45),0 0 8px rgba(0,0,0,.20);}
:root[data-theme="dark"] #sg5PriceCmpSheet .cmp-tip{border-color:rgba(255,255,255,.22);}
#sg5PriceCmpSheet .cmp-tip-m{font-size:11px;font-weight:800;opacity:.92;margin-bottom:3px;letter-spacing:-.01em;}
#sg5PriceCmpSheet .cmp-tip-r{display:flex;align-items:center;gap:5px;}
#sg5PriceCmpSheet .cmp-tip-r i{flex:0 0 auto;width:8px;height:8px;border-radius:50%;}
#sg5PriceCmpSheet .cmp-tip-r span{max-width:118px;overflow:hidden;text-overflow:ellipsis;font-size:11px;font-weight:700;opacity:.9;}
#sg5PriceCmpSheet .cmp-tip-r b{margin-left:auto;padding-left:10px;font-size:12.5px;font-weight:800;font-variant-numeric:tabular-nums;}
#sg5PriceCmpSheet .cmp-tip-r em{font-style:normal;font-size:10px;font-weight:700;opacity:.88;margin-left:3px;}
#sg5PriceCmpSheet .cmp-tip-g{margin-top:4px;padding-top:4px;border-top:1px solid rgba(255,255,255,.22);font-size:11px;font-weight:800;color:#FFD60A;letter-spacing:-.01em;}
#sg5PriceCmpSheet .cmp-empty{margin-top:8px;padding:24px 12px;border-radius:14px;background:var(--cmp-soft);color:var(--cmp-ink2);font-size:12.5px;font-weight:700;text-align:center;line-height:1.6;}
#sg5PriceCmpSheet .cmp-empty b{color:var(--cmp-ink);font-weight:800;}
#sg5PriceCmpSheet .cmp-empty button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;margin-top:10px;padding:0 16px;border-radius:12px;border:0;background:#0066CC;color:#fff;font-family:inherit;font-size:13px;font-weight:800;cursor:pointer;}
:root[data-theme="dark"] #sg5PriceCmpSheet .cmp-empty button{background:#0A84FF;color:#04121F;}
#sg5PriceCmpSheet .cmp-note{margin:9px 0 0;font-size:11px;line-height:1.55;color:var(--cmp-ink3);letter-spacing:-.01em;}
#sg5PriceCmpSheet .cmp-note b{color:var(--cmp-ink2);font-weight:800;}

/* 핵심 지표 */
#sg5PriceCmpSheet .cmp-gapbox{margin-top:9px;border-radius:16px;background:var(--cmp-soft);padding:12px 12px 11px;}
#sg5PriceCmpSheet .cmp-gapbox small{display:block;font-size:10.5px;font-weight:800;color:var(--cmp-ink2);letter-spacing:-.01em;}
#sg5PriceCmpSheet .cmp-gapbox b.big{display:block;margin-top:3px;font-size:21px;font-weight:800;color:var(--cmp-ink);letter-spacing:-.035em;line-height:1.2;}
#sg5PriceCmpSheet .cmp-gapbox b.big .cmp-gap-pct{font-size:12.5px;font-weight:800;color:var(--cmp-ink2);margin-left:5px;letter-spacing:-.01em;}
#sg5PriceCmpSheet .cmp-gapbox b.big.na{font-size:14px;color:var(--cmp-ink2);}
#sg5PriceCmpSheet .cmp-gapbars{display:grid;gap:6px;margin-top:9px;}
#sg5PriceCmpSheet .cmp-gbar{display:grid;grid-template-columns:minmax(72px,96px) 1fr auto;align-items:center;gap:7px;font-size:11px;font-weight:700;color:var(--cmp-ink2);font-variant-numeric:tabular-nums;}
#sg5PriceCmpSheet .cmp-gbar span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
#sg5PriceCmpSheet .cmp-gbar .trk{height:9px;border-radius:5px;background:var(--cmp-soft2);overflow:hidden;}
#sg5PriceCmpSheet .cmp-gbar .fil{display:block;height:100%;border-radius:5px;}
#sg5PriceCmpSheet .cmp-gbar b{font-size:12px;font-weight:800;color:var(--cmp-ink);white-space:nowrap;}
#sg5PriceCmpSheet .cmp-tbl{margin-top:11px;border-top:1px solid var(--cmp-line);}
#sg5PriceCmpSheet .cmp-trow{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:5px 6px;padding:9px 0 8px;border-bottom:1px solid var(--cmp-line);align-items:start;}
#sg5PriceCmpSheet .cmp-trow:last-child{border-bottom:0;padding-bottom:2px;}
/* v492 — 표를 내려 읽는 동안에도 A/B 단지 머리글을 붙잡아 둔다 (시트 머리글 바로 아래) */
#sg5PriceCmpSheet .cmp-thead{position:sticky;top:var(--cmp-headh,56px);z-index:7;padding:8px 0 6px;background:var(--cmp-card);box-shadow:0 6px 8px -6px rgba(0,0,0,.14);}
:root[data-theme="dark"] #sg5PriceCmpSheet .cmp-thead{box-shadow:0 6px 8px -6px rgba(0,0,0,.5);}
#sg5PriceCmpSheet .cmp-tl{font-size:11.5px;font-weight:800;color:var(--cmp-ink);letter-spacing:-.02em;line-height:1.3;word-break:keep-all;}
#sg5PriceCmpSheet .cmp-tl small{display:block;margin-top:2px;font-size:10px;font-weight:700;color:var(--cmp-ink3);letter-spacing:-.01em;line-height:1.3;}
#sg5PriceCmpSheet .cmp-tv{min-width:0;text-align:right;font-variant-numeric:tabular-nums;}
#sg5PriceCmpSheet .cmp-tv b{display:block;font-size:13px;font-weight:800;color:var(--cmp-ink);letter-spacing:-.03em;line-height:1.25;overflow-wrap:anywhere;}
#sg5PriceCmpSheet .cmp-tv b.na{color:var(--cmp-ink3);font-weight:700;font-size:12px;}
#sg5PriceCmpSheet .cmp-tv small{display:block;margin-top:1px;font-size:10px;font-weight:700;color:var(--cmp-ink3);line-height:1.25;}
#sg5PriceCmpSheet .cmp-thead .cmp-tv{display:flex;align-items:flex-start;justify-content:flex-end;flex-wrap:wrap;gap:3px 4px;font-size:11px;font-weight:800;color:var(--cmp-ink);letter-spacing:-.02em;line-height:1.25;}
#sg5PriceCmpSheet .cmp-th-nm{min-width:0;text-align:right;word-break:keep-all;}
#sg5PriceCmpSheet .cmp-tdiff{grid-column:1/-1;margin-top:-1px;font-size:10.5px;font-weight:800;color:var(--cmp-ink2);letter-spacing:-.01em;line-height:1.3;}
#sg5PriceCmpSheet .cmp-tdiff::before{content:"↔ ";opacity:.7;}

/* 공유 */
#sg5PriceCmpSheet .cmp-share{display:grid;gap:8px;margin-top:14px;}
#sg5PriceCmpSheet .cmp-share .kk-btn{display:flex;align-items:center;justify-content:center;gap:7px;min-height:50px;border-radius:14px;border:0;background:#FEE500;color:#191919;font-family:inherit;font-weight:800;font-size:15px;line-height:1;cursor:pointer;}
#sg5PriceCmpSheet .cmp-share .kk-btn svg{width:20px;height:20px;}
#sg5PriceCmpSheet .cmp-share .ghost{display:flex;align-items:center;justify-content:center;min-height:46px;border-radius:14px;border:1.5px solid var(--cmp-line);background:var(--cmp-card);color:var(--cmp-ink);font-family:inherit;font-weight:700;font-size:14px;line-height:1;cursor:pointer;}
#sg5PriceCmpSheet .cmp-msg{margin-top:1px;min-height:0;font-size:12px;font-weight:700;color:var(--cmp-ink2);text-align:center;line-height:1.4;}
#sg5PriceCmpSheet .cmp-foot{margin:12px 0 0;font-size:10.5px;line-height:1.6;color:var(--cmp-ink3);letter-spacing:-.01em;}

/* 단지 선택 시트 (#cmpPicker) */
#cmpPicker{position:fixed;inset:0;z-index:2400;display:none;font-family:inherit;color:var(--cmp-ink);}
#cmpPicker.open{display:block;}
#cmpPicker .cmp-pick-bd{position:absolute;inset:0;background:rgba(0,0,0,.32);animation:cmpFade .2s ease;}
#cmpPicker .cmp-pick-sheet{position:absolute;left:0;right:0;bottom:0;max-height:88vh;display:flex;flex-direction:column;background:var(--cmp-card);border-radius:26px 26px 0 0;box-shadow:var(--cmp-shadow);padding:0 14px calc(14px + env(safe-area-inset-bottom,0px));animation:cmpUp .3s cubic-bezier(.32,.72,0,1);}
#cmpPicker .cmp-pick-h{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:2px 0 8px;}
#cmpPicker .cmp-pick-h b{font-size:16px;font-weight:800;letter-spacing:-.03em;}
#cmpPicker .cmp-x{flex:0 0 auto;width:44px;height:44px;border:0;border-radius:50%;background:var(--cmp-soft);color:var(--cmp-ink2);font-size:15px;line-height:1;cursor:pointer;}
#cmpPicker .cmp-srchbox{display:flex;align-items:center;gap:8px;min-height:46px;padding:0 11px;border-radius:14px;background:var(--cmp-soft);border:1px solid var(--cmp-line);transition:border-color .16s ease,box-shadow .16s ease;}
#cmpPicker .cmp-srchbox:focus-within{border-color:var(--cmp-a);box-shadow:0 0 0 3px rgba(0,122,255,.16);}
#cmpPicker .cmp-srch-ic{width:18px;height:18px;flex:0 0 auto;color:var(--cmp-ink2);}
#cmpPicker .cmp-srchbox input{flex:1 1 auto;min-width:0;height:44px;border:0;outline:0;border-radius:0;box-shadow:none;background:transparent;-webkit-appearance:none;appearance:none;color:var(--cmp-ink);font:inherit;font-size:14px;font-weight:600;letter-spacing:-.01em;}
/* v469 — 포커스 링은 바깥 캡슐(.cmp-srchbox:focus-within)에만 단일로. 전역 html:root input:focus-visible 링이 입력칸 안에 겹치지 않게 차단 */
#cmpPicker .cmp-srchbox input:focus,#cmpPicker .cmp-srchbox input:focus-visible,#cmpPicker .cmp-srchbox input:active{border:0 !important;outline:0 !important;outline-offset:0 !important;box-shadow:none !important;background:transparent !important;}
#cmpPicker .cmp-srchbox input::placeholder{color:var(--cmp-ink2);font-weight:500;opacity:.9;}
#cmpPicker .cmp-srchbox input::-webkit-search-cancel-button,#cmpPicker .cmp-srchbox input::-webkit-search-decoration{-webkit-appearance:none;display:none;}
#cmpPicker .cmp-srch-clr{flex:0 0 auto;width:34px;height:34px;border:0;border-radius:50%;background:var(--cmp-soft2);color:var(--cmp-ink2);font-size:13px;cursor:pointer;}
#cmpPicker .cmp-pick-hint{margin:7px 2px 2px;font-size:11px;font-weight:700;color:var(--cmp-ink3);line-height:1.5;letter-spacing:-.01em;}
#cmpPicker .cmp-pick-list{flex:1 1 auto;min-height:120px;overflow-y:auto;-webkit-overflow-scrolling:touch;margin-top:6px;padding-bottom:6px;display:grid;gap:4px;align-content:start;}
#cmpPicker .cmp-pgroup{font-size:11px;font-weight:800;color:var(--cmp-ink3);padding:6px 4px 2px;letter-spacing:-.01em;}
#cmpPicker .cmp-prow{display:grid;grid-template-columns:1fr auto;align-items:center;gap:8px;width:100%;min-height:56px;padding:8px 10px;border-radius:14px;border:1px solid transparent;background:transparent;color:var(--cmp-ink);font-family:inherit;text-align:left;cursor:pointer;}
#cmpPicker .cmp-prow:active{background:var(--cmp-soft);}
#cmpPicker .cmp-prow.on{background:var(--cmp-soft);border-color:var(--cmp-line);}
#cmpPicker .cmp-prow-i{min-width:0;}
#cmpPicker .cmp-prow-i b{display:block;font-size:13.5px;font-weight:800;letter-spacing:-.025em;color:var(--cmp-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
#cmpPicker .cmp-prow-i small{display:block;margin-top:2px;font-size:11px;font-weight:700;color:var(--cmp-ink2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
#cmpPicker .cmp-prow-p{text-align:right;font-variant-numeric:tabular-nums;}
#cmpPicker .cmp-prow-p b{display:block;font-size:12.5px;font-weight:800;color:var(--cmp-ink);letter-spacing:-.02em;white-space:nowrap;}
#cmpPicker .cmp-prow-p em{display:block;margin-top:1px;font-style:normal;font-size:10px;font-weight:700;color:var(--cmp-ink3);white-space:nowrap;}
#cmpPicker .cmp-prow.on .cmp-prow-p em{color:var(--cmp-a-ink);}
#cmpPicker .cmp-pempty{padding:22px 10px;text-align:center;font-size:12.5px;font-weight:700;color:var(--cmp-ink2);line-height:1.6;}

@media(min-width:560px){#sg5PriceCmpSheet .cmp-sheet{left:50%;right:auto;width:480px;transform:translateX(-50%);}#cmpPicker .cmp-pick-sheet{left:50%;right:auto;width:480px;transform:translateX(-50%);}}
@media(prefers-reduced-motion:reduce){#sg5PriceCmpSheet .cmp-bd,#sg5PriceCmpSheet .cmp-sheet,#cmpPicker .cmp-pick-bd,#cmpPicker .cmp-pick-sheet{animation:none;}}
`;
    var st = D.createElement('style');
    st.id = 'sg5v459CmpStyle';
    st.textContent = css;
    (D.head || D.documentElement).appendChild(st);
  }

  /* ── 진입 카드 (#sg5MarketDataAnalysis 안) ───────────────────────────── */
  function ensureEntry() {
    var sec = $('sg5MarketDataAnalysis'); if (!sec) return;
    if ($('sg5CmpEntry')) return;
    var body = $('sg5MarketDataBody');
    var el = D.createElement('div');
    el.id = 'sg5CmpEntry';
    el.className = 'cmp-entry';
    el.innerHTML = '<div class="cmp-entry-h"><span class="cmp-entry-badge">📊 시세 비교</span><h3>두 단지 시세 겹쳐보기</h3></div>'
      + '<p>부산 <b>987개 단지</b> 중 두 곳을 골라 <b>매매·전세 월별 시세</b>를 한 차트에 겹쳐 보고 <b>가격 격차</b>와 전세가율·평당가 등락까지 나란히 비교합니다.</p>'
      + '<button type="button" class="cmp-entry-btn" id="sg5CmpOpen"><span aria-hidden="true">📊</span> 두 단지 시세 겹쳐보기 <span class="cmp-entry-go" aria-hidden="true">›</span></button>';
    if (body && body.parentNode === sec) sec.insertBefore(el, body);
    else sec.appendChild(el);
  }

  /* ── 상세 시트 `+ 다른 단지와 비교` 버튼 ─────────────────────────────── */
  function ensureAptBtn() {
    var sheet = $('mdaAptSheet');
    if (!sheet || !sheet.classList.contains('open')) return;
    if ($('aptCmpBtn')) return;
    var head = $('aptHead'), body = $('aptSheetBody');
    if (!head || !body) return;
    var b = D.createElement('button');
    b.type = 'button'; b.id = 'aptCmpBtn'; b.className = 'apt-cmpbtn';
    b.innerHTML = '<span class="apt-cmpbtn-plus" aria-hidden="true">+</span><span>다른 단지와 비교</span><small>이 단지를 A단지로</small>';
    head.insertAdjacentElement('afterend', b);
  }
  function scheduleEnsure() {
    clearTimeout(ENS_T);
    ENS_T = setTimeout(function () {
      try { ensureEntry(); ensureAptBtn(); } catch (e) {}
    }, 50);
  }

  /* ── 비교 시트 골격 ─────────────────────────────────────────────────── */
  function ensureSheet() {
    var el = $('sg5PriceCmpSheet');
    if (el) return el;
    el = D.createElement('div');
    el.id = 'sg5PriceCmpSheet';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'cmpTitle');
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="cmp-bd" data-cmp-close></div>'
      + '<div class="cmp-sheet" role="document"><div class="cmp-grab" aria-hidden="true"></div>'
      + '<div class="cmp-scroll" id="cmpScroll">'
      + '<div class="cmp-head"><div class="cmp-head-t"><span class="cmp-kicker">📊 아실식 겹쳐보기</span><h2 id="cmpTitle">두 단지 시세 비교</h2></div>'
      + '<button type="button" class="cmp-x" data-cmp-close aria-label="닫기">✕</button></div>'
      + '<div class="cmp-pickers">'
      + '<button type="button" class="cmp-pick cmp-pick-a" id="cmpPickA" data-cmp-pick="A" aria-label="A 단지 고르기"></button>'
      + '<span class="cmp-vs" aria-hidden="true">VS</span>'
      + '<button type="button" class="cmp-pick cmp-pick-b" id="cmpPickB" data-cmp-pick="B" aria-label="B 단지 고르기"></button>'
      + '</div>'
      + '<div class="cmp-presets-wrap"><span class="cmp-presets-lab">추천 비교</span><div class="cmp-presets" id="cmpPresets" role="group" aria-label="추천 비교 쌍"></div></div>'
      + '<div class="cmp-controls">'
      + '<div class="cmp-seg" id="cmpKindSeg" role="tablist" aria-label="거래 유형">'
      + '<button type="button" role="tab" data-cmp-kind="sale" aria-selected="true">매매 추이</button>'
      + '<button type="button" role="tab" data-cmp-kind="jeonse" aria-selected="false">전세 추이</button></div>'
      + '<div class="cmp-bands" id="cmpBands" role="group" aria-label="평형 선택">'
      + '<button type="button" data-cmp-band="84" aria-pressed="true">84㎡</button>'
      + '<button type="button" data-cmp-band="59" aria-pressed="false">59㎡</button>'
      + '<button type="button" data-cmp-band="all" aria-pressed="false">전체</button></div>'
      + '</div>'
      + '<div class="cmp-card" id="cmpChartCard">'
      + '<div class="cmp-card-h"><h3 id="cmpChartTitle">매매 추이</h3><span id="cmpChartSub"></span></div>'
      + '<div class="cmp-legend" id="cmpLegend"></div>'
      + '<div id="cmpChartSlot"></div>'
      + '<p class="cmp-note" id="cmpChartNote"></p>'
      + '</div>'
      + '<div class="cmp-card" id="cmpMetricsCard"></div>'
      + '<div class="cmp-share">'
      + '<button type="button" class="kk-btn" id="cmpShareBtn"><svg class="kk-ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-kakao"></use></svg>카톡으로 공유</button>'
      + '<button type="button" class="ghost" id="cmpSaveBtn">이미지 저장</button>'
      + '<div class="cmp-msg" id="cmpMsg" role="status" aria-live="polite"></div>'
      + '</div>'
      + '<p class="cmp-foot">출처 · 국토교통부 실거래가 공개시스템 자료제공 CSV(계약일 2025-12-18~2026-12-17, 계약해제 제외) · K-apt 공개 단지정보 · 2026.12.17 기준. 평당가는 공급면적 환산 기준(전용률 73% 적용: 공급평 = 전용㎡ ÷ 0.73 ÷ 3.3058)의 3.3㎡당 가격이며, 거래가 없거나 표본이 부족한 달은 차트 선을 잇지 않고 비워 둡니다.</p>'
      + '</div></div>';
    D.body.appendChild(el);
    watchLock(el);
    return el;
  }
  function watchLock(el) {
    if (!el || el.__v459lock) return;
    el.__v459lock = 1;
    try {
      new MutationObserver(function () {
        onSheetMaybeHidden(el);
      }).observe(el, { attributes: true, attributeFilter: ['class', 'style'] });
    } catch (e) {}
  }
  function onSheetMaybeHidden(el) {
    if (el.classList.contains('open')) return;
    S.open = false;
    D.documentElement.classList.remove('cmp-sheet-open');
    var ap = $('mdaAptSheet'), ms = $('mdaSheet');
    if (!(ap && ap.classList.contains('open')) && !(ms && ms.classList.contains('open'))) D.body.classList.remove('sg5-modal-open');
    closePicker(true);
    hideTip();
  }
  function openCompare(opts) {
    opts = opts || {};
    ensureSheet(); watchLock($('sg5PriceCmpSheet'));
    if (opts.a) { S.a = opts.a; S.b = opts.b || null; }
    var el = $('sg5PriceCmpSheet');
    el.style.display = '';
    el.setAttribute('aria-hidden', 'false');
    el.classList.add('open');
    D.documentElement.classList.add('cmp-sheet-open');
    D.body.classList.add('sg5-modal-open');
    S.open = true;
    var sc = $('cmpScroll'); if (sc) sc.scrollTop = 0;
    renderAll();
    if (!S.a || !S.b) {
      loadIndex().then(function () {
        if (!S.open) return;
        if (!S.a && !S.b) {
          var pr = PRESETS[opts.preset != null ? opts.preset : 0];
          if (pr && IDX_MAP[pr.a] && IDX_MAP[pr.b]) { S.a = IDX_MAP[pr.a]; S.b = IDX_MAP[pr.b]; renderAll(); }
        }
        if (opts.autoPickB && S.a && !S.b) { setTimeout(function () { if (S.open && !S.b) openPicker('B'); }, 360); }
      });
    } else if (opts.autoPickB && !S.b) {
      setTimeout(function () { if (S.open && !S.b) openPicker('B'); }, 360);
    }
  }
  function closeCompare() {
    var el = $('sg5PriceCmpSheet'); if (!el) return;
    el.classList.remove('open'); el.setAttribute('aria-hidden', 'true');
    D.documentElement.classList.remove('cmp-sheet-open');
    var ap = $('mdaAptSheet'), ms = $('mdaSheet');
    if (!(ap && ap.classList.contains('open')) && !(ms && ms.classList.contains('open'))) D.body.classList.remove('sg5-modal-open');
    S.open = false;
    closePicker(true);
    hideTip();
  }
  function applyPreset(i) {
    var pr = PRESETS[i]; if (!pr || !IDX) return false;
    var a = IDX_MAP[pr.a], b = IDX_MAP[pr.b];
    if (!a || !b) return false;
    S.a = a; S.b = b;
    renderAll();
    return true;
  }
  function setSlot(slot, item) {
    if (!item) return;
    var sk = slot === 'A' ? 'a' : 'b', ok = slot === 'A' ? 'b' : 'a';
    if (S[ok] && S[ok].i === item.i) S[ok] = S[sk];   /* 이미 반대쪽에 있는 단지를 고르면 자리를 바꾼다 */
    S[sk] = item;
    renderAll();
  }

  /* ── 화면 갱신 ───────────────────────────────────────────────────────── */
  function renderAll() {
    if (!$('sg5PriceCmpSheet')) return;
    renderSlots(); renderPresets(); renderControls();
    if (!S.a || !S.b) {
      $('cmpLegend').innerHTML = '';
      renderLegendPending();
      renderChartPlaceholder();
      $('cmpMetricsCard').innerHTML = '';
      return;
    }
    if (!APT_CACHE[S.a.i] || !APT_CACHE[S.b.i]) {
      $('cmpLegend').innerHTML = '';
      $('cmpChartSlot').innerHTML = '<div class="cmp-empty">두 단지의 실거래 자료를 불러오는 중…</div>';
      $('cmpMetricsCard').innerHTML = '';
      loadPair();
      return;
    }
    S.aptA = APT_CACHE[S.a.i]; S.aptB = APT_CACHE[S.b.i];
    renderLegend();
    renderChart();
    renderMetrics();
  }
  function loadPair() {
    var tok = ++LOAD_TOK;
    var a = S.a, b = S.b;
    if (!a || !b) return;
    var wantA = APT_CACHE[a.i], wantB = APT_CACHE[b.i];
    var pA = wantA ? Promise.resolve(wantA) : aptFor(a);
    var pB = wantB ? Promise.resolve(wantB) : aptFor(b);
    Promise.all([pA, pB]).then(function (res) {
      if (tok !== LOAD_TOK) return;
      if (!S.a || !S.b || S.a.i !== a.i || S.b.i !== b.i) return;
      S.aptA = res[0]; S.aptB = res[1];
      renderLegend(); renderChart(); renderMetrics();
    })['catch'](function (e) {
      if (tok !== LOAD_TOK) return;
      try { console.warn('[v459] load', e && e.message); } catch (e2) {}
      var slot = $('cmpChartSlot'); if (slot) slot.innerHTML = '<div class="cmp-empty">실거래 자료를 불러오지 못했어요.<br>잠시 뒤 다시 선택해 주세요.</div>';
    });
  }
  function renderSlots() {
    var a = $('cmpPickA'), b = $('cmpPickB');
    if (a) {
      a.className = 'cmp-pick cmp-pick-a' + (S.a ? '' : ' empty');
      a.setAttribute('aria-label', S.a ? ('A 단지 ' + S.a.n + ' — 눌러서 바꾸기') : 'A 단지 고르기');
      a.innerHTML = S.a
        ? '<span class="cmp-pick-top"><span class="cmp-tag cmp-tag-a">A</span><span class="cmp-pick-role">1번 단지</span></span><b class="cmp-pick-nm">' + esc(S.a.n) + '</b><small class="cmp-pick-meta">' + esc(S.a.g + ' · ' + S.a.d + (S.a.y ? ' · ' + S.a.y + '년' : '')) + '</small>'
        : '<span class="cmp-pick-top"><span class="cmp-tag cmp-tag-a">A</span><span class="cmp-pick-role">1번 단지</span></span><b class="cmp-pick-nm">A 단지 고르기</b><small class="cmp-pick-meta">눌러서 단지 검색</small>';
    }
    if (b) {
      b.className = 'cmp-pick cmp-pick-b' + (S.b ? '' : ' empty');
      b.setAttribute('aria-label', S.b ? ('B 단지 ' + S.b.n + ' — 눌러서 바꾸기') : 'B 단지 고르기');
      b.innerHTML = S.b
        ? '<span class="cmp-pick-top"><span class="cmp-tag cmp-tag-b">B</span><span class="cmp-pick-role">2번 단지</span></span><b class="cmp-pick-nm">' + esc(S.b.n) + '</b><small class="cmp-pick-meta">' + esc(S.b.g + ' · ' + S.b.d + (S.b.y ? ' · ' + S.b.y + '년' : '')) + '</small>'
        : '<span class="cmp-pick-top"><span class="cmp-tag cmp-tag-b">B</span><span class="cmp-pick-role">2번 단지</span></span><b class="cmp-pick-nm">B 단지 고르기</b><small class="cmp-pick-meta">눌러서 단지 검색</small>';
    }
  }
  function renderPresets() {
    var box = $('cmpPresets'); if (!box) return;
    var html = '';
    PRESETS.forEach(function (p, i) {
      var on = !!(S.a && S.b && S.a.i === p.a && S.b.i === p.b);
      html += '<button type="button" class="cmp-preset' + (on ? ' on' : '') + '" data-cmp-preset="' + i + '" aria-pressed="' + on + '">' + esc(p.label) + '</button>';
    });
    box.innerHTML = html;
  }
  function renderControls() {
    var seg = $('cmpKindSeg');
    if (seg) {
      var bs = seg.querySelectorAll('[data-cmp-kind]');
      for (var i = 0; i < bs.length; i++) {
        var on = bs[i].getAttribute('data-cmp-kind') === S.kind;
        bs[i].classList.toggle('on', on); bs[i].setAttribute('aria-selected', on ? 'true' : 'false');
      }
    }
    var bands = $('cmpBands');
    if (bands) {
      var cs = bands.querySelectorAll('[data-cmp-band]');
      for (var j = 0; j < cs.length; j++) {
        var on2 = cs[j].getAttribute('data-cmp-band') === S.band;
        cs[j].classList.toggle('on', on2); cs[j].setAttribute('aria-pressed', on2 ? 'true' : 'false');
      }
    }
    var t = $('cmpChartTitle'), sub = $('cmpChartSub');
    if (t) t.textContent = KINDS[S.kind] + ' 추이 · ' + BANDS[S.band];
    if (sub) sub.textContent = '2026.01~11 월별 시세 · 억';
  }
  function lastVal(series) { for (var i = series.length - 1; i >= 0; i--) if (series[i]) return series[i]; return null; }
  function renderLegend() {
    var box = $('cmpLegend'); if (!box) return;
    if (!S.aptA || !S.aptB) { box.innerHTML = ''; return; }
    var A = buildSeries(S.aptA, S.kind, S.band), B = buildSeries(S.aptB, S.kind, S.band);
    var la = lastVal(A), lb = lastVal(B);
    box.innerHTML = '<div class="cmp-leg"><i style="background:var(--cmp-a)"></i><span class="cmp-tag cmp-tag-a">A</span><span class="cmp-leg-nm">' + esc(S.a.n) + '</span><span class="cmp-leg-v">' + (la ? '<small>2026.' + la.ym.slice(4) + '</small>' + fmtEok(la.v) : '표본 없음') + '</span></div>'
      + '<div class="cmp-leg"><i style="background:var(--cmp-b)"></i><span class="cmp-tag cmp-tag-b">B</span><span class="cmp-leg-nm">' + esc(S.b.n) + '</span><span class="cmp-leg-v">' + (lb ? '<small>2026.' + lb.ym.slice(4) + '</small>' + fmtEok(lb.v) : '표본 없음') + '</span></div>';
  }
  function renderLegendPending() {
    var box = $('cmpLegend'); if (!box) return;
    var h = '';
    if (S.a) h += '<div class="cmp-leg"><i style="background:var(--cmp-a)"></i><span class="cmp-tag cmp-tag-a">A</span><span class="cmp-leg-nm">' + esc(S.a.n) + '</span><span class="cmp-leg-v">—</span></div>';
    if (S.b) h += '<div class="cmp-leg"><i style="background:var(--cmp-b)"></i><span class="cmp-tag cmp-tag-b">B</span><span class="cmp-leg-nm">' + esc(S.b.n) + '</span><span class="cmp-leg-v">—</span></div>';
    box.innerHTML = h;
  }
  function renderChartPlaceholder() {
    var slot = $('cmpChartSlot'); if (!slot) return;
    S.chart = null;
    var miss = !S.a ? 'A' : (!S.b ? 'B' : null);
    if (!miss) { slot.innerHTML = ''; return; }
    var msg = miss === 'B'
      ? '<b>B 단지</b>를 고르면 두 단지의 월별 시세가 여기에 겹쳐 그려집니다.'
      : '<b>A 단지</b>를 골라 주세요.';
    slot.innerHTML = '<div class="cmp-empty">' + msg + '<br><button type="button" data-cmp-pick="' + miss + '">' + miss + ' 단지 고르기</button></div>';
    var note = $('cmpChartNote'); if (note) note.textContent = '';
  }

  /* ── 차트 (SVG · Catmull-Rom 베이지) ─────────────────────────────────── */
  function runsOf(series, X, Y) {
    var runs = [], cur = null;
    for (var i = 0; i < series.length; i++) {
      if (series[i]) {
        if (!cur) { cur = []; runs.push(cur); }
        cur.push({ i: i, x: X(i), y: Y(series[i].v), v: series[i].v, n: series[i].n });
      } else cur = null;
    }
    return runs;
  }
  function bezierPath(run, top, bottom, f) {
    if (run.length < 2) return '';
    var d = 'M' + f(run[0].x) + ' ' + f(run[0].y);
    for (var i = 0; i < run.length - 1; i++) {
      var p0 = run[i - 1] || run[i], p1 = run[i], p2 = run[i + 1], p3 = run[i + 2] || p2, t = 0.17;
      var y1 = clamp(p1.y + (p2.y - p0.y) * t, top, bottom);
      var y2 = clamp(p2.y - (p3.y - p1.y) * t, top, bottom);
      d += ' C' + f(p1.x + (p2.x - p0.x) * t) + ' ' + f(y1) + ' ' + f(p2.x - (p3.x - p1.x) * t) + ' ' + f(y2) + ' ' + f(p2.x) + ' ' + f(p2.y);
    }
    return d;
  }
  function renderChart() {
    var slot = $('cmpChartSlot'); if (!slot) return;
    var note = $('cmpChartNote');
    if (!S.aptA || !S.aptB) { renderChartPlaceholder(); return; }
    var A = buildSeries(S.aptA, S.kind, S.band), B = buildSeries(S.aptB, S.kind, S.band);
    var vals = [];
    for (var i = 0; i < A.length; i++) if (A[i]) vals.push(A[i].v);
    for (var j = 0; j < B.length; j++) if (B[j]) vals.push(B[j].v);
    var noteTxt = '<b>차트를 짚거나 옆으로 끌면</b> 그 달의 시세와 가격 갭이 뜹니다.';
    if (!vals.length) {
      S.chart = null;
      slot.innerHTML = '<div class="cmp-empty">2026년 1~11월에 두 단지 모두 <b>' + esc(BANDS[S.band]) + ' ' + KINDS[S.kind] + '</b> 표본이 없어 추이를 그리지 않습니다.<br>다른 평형이나 전세 탭을 눌러 보세요.</div>';
      if (note) note.innerHTML = noteTxt;
      return;
    }
    var cw = Math.max(280, Math.round(slot.clientWidth || ($('cmpScroll') ? $('cmpScroll').clientWidth - 24 : 0) || 330));
    var Wd = cw, H = 238, L = 44, R = 12, T = 20, Bm = 26;
    var plotW = Wd - L - R, plotH = H - T - Bm;
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals);
    var span = mx - mn; if (!(span > 0)) span = Math.max(0.3, mx * 0.04);
    mn = Math.max(0, mn - span * 0.22); mx = mx + span * 0.22;
    function X(k) { return L + (k / (MONTHS.length - 1)) * plotW; }
    function Y(v) { return T + (1 - (v - mn) / (mx - mn)) * plotH; }
    function f(n) { return (Math.round(n * 10) / 10).toFixed(1); }
    var svg = '';
    svg += '<defs><linearGradient id="cmpGA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--cmp-a)" stop-opacity=".22"/><stop offset="1" stop-color="var(--cmp-a)" stop-opacity="0"/></linearGradient>'
      + '<linearGradient id="cmpGB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--cmp-b)" stop-opacity=".22"/><stop offset="1" stop-color="var(--cmp-b)" stop-opacity="0"/></linearGradient></defs>';
    /* 가로 격자 4줄 */
    for (var g = 0; g <= 3; g++) {
      var gy = T + plotH * g / 3, gv = mx - (mx - mn) * g / 3;
      svg += '<line x1="' + L + '" y1="' + gy.toFixed(1) + '" x2="' + (Wd - R) + '" y2="' + gy.toFixed(1) + '" stroke="var(--cmp-grid)" stroke-width="1" stroke-dasharray="2 4"/>';
      svg += '<text x="' + (L - 6) + '" y="' + (gy + 3.5).toFixed(1) + '" text-anchor="end" font-size="10" font-weight="700" fill="var(--cmp-axis)">' + gv.toFixed(1) + '</text>';
    }
    /* x 축 — 1,3,5,7,9,11월 */
    for (var mi = 0; mi < MONTHS.length; mi += 2) {
      var lbl = String(Number(MONTHS[mi].slice(4))) + '월';
      var anchor = mi === 0 ? 'start' : (mi === MONTHS.length - 1 ? 'end' : 'middle');
      var lx = mi === 0 ? L - 2 : (mi === MONTHS.length - 1 ? Wd - R + 2 : X(mi));
      svg += '<text x="' + lx.toFixed(1) + '" y="' + (H - 6) + '" text-anchor="' + anchor + '" font-size="10" font-weight="700" fill="var(--cmp-axis)">' + lbl + '</text>';
    }
    var rA = runsOf(A, X, Y), rB = runsOf(B, X, Y);
    function areaOf(run) {
      if (run.length < 2) return '';
      var d = bezierPath(run, T, T + plotH, f);
      return d + ' L' + f(run[run.length - 1].x) + ' ' + f(T + plotH) + ' L' + f(run[0].x) + ' ' + f(T + plotH) + ' Z';
    }
    rA.forEach(function (run) { var a = areaOf(run); if (a) svg += '<path d="' + a + '" fill="url(#cmpGA)"/>'; });
    rB.forEach(function (run) { var a = areaOf(run); if (a) svg += '<path d="' + a + '" fill="url(#cmpGB)"/>'; });
    function lineOf(runs, col, gid) {
      var s = '';
      runs.forEach(function (run) {
        var d = bezierPath(run, T, T + plotH, f);
        if (d) s += '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
      });
      runs.forEach(function (run) {
        run.forEach(function (p) {
          if (run.length === 1) s += '<circle cx="' + f(p.x) + '" cy="' + f(p.y) + '" r="4.6" fill="' + col + '" stroke="var(--cmp-card)" stroke-width="1.6"/>';
          else s += '<circle cx="' + f(p.x) + '" cy="' + f(p.y) + '" r="3.2" fill="var(--cmp-card)" stroke="' + col + '" stroke-width="2"/>';
        });
        var lp = run[run.length - 1];
        s += '<circle cx="' + f(lp.x) + '" cy="' + f(lp.y) + '" r="8.5" fill="' + col + '" opacity=".16"/>';
        s += '<circle cx="' + f(lp.x) + '" cy="' + f(lp.y) + '" r="4.4" fill="' + col + '" stroke="var(--cmp-card)" stroke-width="2"/>';
      });
      return s;
    }
    svg += lineOf(rA, 'var(--cmp-a)');
    svg += lineOf(rB, 'var(--cmp-b)');
    var xs = []; for (var xi = 0; xi < MONTHS.length; xi++) xs.push(X(xi));
    S.chart = { wd: Wd, h: H, T: T, Bot: T + plotH, xs: xs, A: A, B: B, idx: 0, mn: mn, mx: mx };
    var aria = S.a.n + '와 ' + S.b.n + '의 ' + BANDS[S.band] + ' ' + KINDS[S.kind] + ' 월별 시세 비교 차트. 좌우 화살표로 달을 옮겨 값을 볼 수 있습니다.';
    slot.innerHTML = '<div class="cmp-chart" id="cmpChart" data-cmp-chart="1" tabindex="0" role="img" aria-label="' + esc(aria) + '">'
      + '<svg viewBox="0 0 ' + Wd + ' ' + H + '" width="100%" style="display:block;width:100%;height:auto">' + svg + '</svg>'
      + '<div class="cmp-rule" aria-hidden="true"></div>'
      + '<div class="cmp-hdot" id="cmpDotA" style="background:var(--cmp-a)" aria-hidden="true"></div>'
      + '<div class="cmp-hdot" id="cmpDotB" style="background:var(--cmp-b)" aria-hidden="true"></div>'
      + '<div class="cmp-tip" aria-hidden="true"></div></div>';
    if (note) note.innerHTML = noteTxt;
  }
  function gapTextAt(a, b) {
    if (!a && !b) return '두 단지 모두 이 달 표본 없음';
    if (!a || !b) return (a ? 'B' : 'A') + ' 이 달 표본 부족 — 갭 계산 안 함';
    var d = b.v - a.v;
    if (Math.abs(d) < 0.005) return '갭 0 · 두 단지 같음';
    var abs = Math.abs(d), pct = (abs / Math.min(a.v, b.v) * 100).toFixed(1);
    return '갭 ' + fmtEok(abs) + ' · ' + (d > 0 ? 'B' : 'A') + '가 ' + pct + '% 높음';
  }
  function showIdx(idx) {
    var box = $('cmpChart'); if (!box || !S.chart) return;
    idx = clamp(idx, 0, MONTHS.length - 1); S.chart.idx = idx;
    var rect = box.getBoundingClientRect(); if (!rect.width) return;
    var sc = rect.width / S.chart.wd;
    var rule = box.querySelector('.cmp-rule'), tip = box.querySelector('.cmp-tip');
    var dA = $('cmpDotA'), dB = $('cmpDotB');
    if (!rule || !tip) return;
    var x = S.chart.xs[idx] * sc;
    rule.style.left = x + 'px'; rule.style.top = (S.chart.T * sc) + 'px'; rule.style.height = ((S.chart.Bot - S.chart.T) * sc) + 'px'; rule.style.opacity = '1';
    var a = S.chart.A[idx], b = S.chart.B[idx];
    function placeDot(el, p, yv) {
      if (!el) return;
      if (!p) { el.style.opacity = '0'; return; }
      el.style.left = x + 'px'; el.style.top = (yv * sc) + 'px'; el.style.opacity = '1';
    }
    var rng = S.chart.mx - S.chart.mn || 1;
    function yOf(p) { return S.chart.T + (1 - (p.v - S.chart.mn) / rng) * (S.chart.Bot - S.chart.T); }
    var yA = a ? yOf(a) : null;
    var yB = b ? yOf(b) : null;
    placeDot(dA, a, yA); placeDot(dB, b, yB);
    var ym = MONTHS[idx];
    tip.innerHTML = '<div class="cmp-tip-m">2026.' + ym.slice(4) + '</div>'
      + '<div class="cmp-tip-r"><i style="background:var(--cmp-a)"></i><span>' + esc(shortName(S.a.n)) + '</span><b>' + (a ? fmtEok(a.v) : '—') + '</b>' + (a ? '<em>' + a.n + '건</em>' : '') + '</div>'
      + '<div class="cmp-tip-r"><i style="background:var(--cmp-b)"></i><span>' + esc(shortName(S.b.n)) + '</span><b>' + (b ? fmtEok(b.v) : '—') + '</b>' + (b ? '<em>' + b.n + '건</em>' : '') + '</div>'
      + '<div class="cmp-tip-g">' + esc(gapTextAt(a, b)) + '</div>';
    tip.style.opacity = '1';
    var tw = tip.offsetWidth || 180, th = tip.offsetHeight || 86;
    var tl = clamp(x, tw / 2 + 2, Math.max(tw / 2 + 2, rect.width - tw / 2 - 2));
    tip.style.left = tl + 'px';
    var ys = [];
    if (yA != null) ys.push(yA * sc); if (yB != null) ys.push(yB * sc);
    var topY = ys.length ? Math.min.apply(null, ys) : rect.height / 2;
    var headEl = D.querySelector('#sg5PriceCmpSheet .cmp-head');
    var headBottom = headEl ? headEl.getBoundingClientRect().bottom : 0;
    if (topY - th - 12 < 0 || rect.top + topY - th - 12 < headBottom) { tip.style.top = (topY + 14) + 'px'; tip.style.transform = 'translate(-50%,0)'; }
    else { tip.style.top = (topY - 10) + 'px'; tip.style.transform = 'translate(-50%,-100%)'; }
  }
  function hideTip() {
    var box = $('cmpChart'); if (!box) return;
    var r = box.querySelector('.cmp-rule'), t = box.querySelector('.cmp-tip');
    if (r) r.style.opacity = '0'; if (t) t.style.opacity = '0';
    var dA = $('cmpDotA'), dB = $('cmpDotB'); if (dA) dA.style.opacity = '0'; if (dB) dB.style.opacity = '0';
  }
  function scrubAt(clientX) {
    var box = $('cmpChart'); if (!box || !S.chart) return;
    var rect = box.getBoundingClientRect(); if (!rect.width) return;
    var vx = (clientX - rect.left) / rect.width * S.chart.wd;
    var best = 1e9, bi = 0;
    for (var i = 0; i < S.chart.xs.length; i++) { var d = Math.abs(S.chart.xs[i] - vx); if (d < best) { best = d; bi = i; } }
    showIdx(bi);
  }
  function scheduleHide() { clearTimeout(HIDE_T); HIDE_T = setTimeout(hideTip, 2800); }

  /* ── 핵심 지표 카드 ──────────────────────────────────────────────────── */
  function renderMetrics() {
    var box = $('cmpMetricsCard'); if (!box) return;
    var M = computeMetrics();
    if (!M) { box.innerHTML = ''; return; }
    var g = M.gap, bl = g.bandLabel;
    var html = '<div class="cmp-card-h"><h3>핵심 지표 비교</h3><span>2026.12.17 기준 · 계약해제 제외</span></div>';
    html += '<div class="cmp-gapbox"><small>최근 ' + (g.kind === 'sale' ? '매매' : '전세') + ' 거래가 격차 · ' + esc(bl) + '</small>';
    if (g.a != null && g.b != null) {
      html += '<b class="big">' + (g.diff && g.diff.dir !== 0 ? esc(g.diff.txtPlain) : '두 단지 거래가가 같아요') + '</b>';
      var mxn = Math.max(g.a, g.b) || 1;
      html += '<div class="cmp-gapbars">'
        + '<div class="cmp-gbar"><span>' + esc(shortName(S.a.n)) + '</span><div class="trk"><i class="fil" style="width:' + Math.max(6, g.a / mxn * 100).toFixed(1) + '%;background:var(--cmp-a)"></i></div><b>' + fmtEok(g.a) + '</b></div>'
        + '<div class="cmp-gbar"><span>' + esc(shortName(S.b.n)) + '</span><div class="trk"><i class="fil" style="width:' + Math.max(6, g.b / mxn * 100).toFixed(1) + '%;background:var(--cmp-b)"></i></div><b>' + fmtEok(g.b) + '</b></div>'
        + '</div>';
    } else {
      html += '<b class="big na">한쪽 최근 거래가 없어 격차를 계산하지 못했어요</b>';
      html += '<div class="cmp-gapbars">'
        + '<div class="cmp-gbar"><span>' + esc(shortName(S.a.n)) + '</span><div class="trk"><i class="fil" style="width:' + (g.a != null ? Math.max(6, g.a / Math.max(g.a, g.b || 0) * 100).toFixed(1) : 0) + '%;background:var(--cmp-a)"></i></div><b>' + (g.a != null ? fmtEok(g.a) : '—') + '</b></div>'
        + '<div class="cmp-gbar"><span>' + esc(shortName(S.b.n)) + '</span><div class="trk"><i class="fil" style="width:' + (g.b != null ? Math.max(6, g.b / Math.max(g.a || 0, g.b) * 100).toFixed(1) : 0) + '%;background:var(--cmp-b)"></i></div><b>' + (g.b != null ? fmtEok(g.b) : '—') + '</b></div>'
        + '</div>';
    }
    html += '</div>';
    html += '<div class="cmp-tbl" role="table" aria-label="두 단지 핵심 지표 비교">';
    html += '<div class="cmp-trow cmp-thead" role="row"><div class="cmp-tl" role="columnheader">지표</div>'
      + '<div class="cmp-tv a" role="columnheader"><span class="cmp-tag cmp-tag-a">A</span><span class="cmp-th-nm">' + esc(shortName(S.a.n)) + '</span></div>'
      + '<div class="cmp-tv b" role="columnheader"><span class="cmp-tag cmp-tag-b">B</span><span class="cmp-th-nm">' + esc(shortName(S.b.n)) + '</span></div></div>';
    M.rows.forEach(function (r) {
      html += '<div class="cmp-trow" role="row">'
        + '<div class="cmp-tl" role="rowheader">' + esc(r.l) + (r.sub ? '<small>' + esc(r.sub) + '</small>' : '') + '</div>'
        + '<div class="cmp-tv a" role="cell"><b' + (r.a == null ? ' class="na"' : '') + '>' + esc(r.a == null ? (r.na || '—') : r.a) + '</b>' + (r.aSub ? '<small>' + esc(r.aSub).replace(/\n/g, '<br>') + '</small>' : '') + '</div>'
        + '<div class="cmp-tv b" role="cell"><b' + (r.b == null ? ' class="na"' : '') + '>' + esc(r.b == null ? (r.na || '—') : r.b) + '</b>' + (r.bSub ? '<small>' + esc(r.bSub).replace(/\n/g, '<br>') + '</small>' : '') + '</div>'
        + (r.diff ? '<div class="cmp-tdiff">' + esc(r.diff.txtPlain) + '</div>' : '')
        + '</div>';
    });
    html += '</div>';
    html += '<p class="cmp-note">최근 거래가는 선택한 평형의 가장 최근 계약 1건입니다. 평당가는 공급면적 환산 기준(전용률 73% 적용)입니다.</p>';
    box.innerHTML = html;
    syncCmpHead();
  }
  /* v492 — 표 머리글(.cmp-thead)을 sticky 로 붙일 때 시트 상단 머리글(.cmp-head)에 가리지
     않도록 그 실제 높이를 --cmp-headh 로 넘긴다. */
  function syncCmpHead() {
    var sc = $('cmpScroll'); if (!sc) return;
    var hd = sc.querySelector('.cmp-head'), tbl = sc.querySelector('.cmp-tbl');
    if (!hd || !tbl) return;
    var h = Math.max(0, Math.round(hd.getBoundingClientRect().height));
    if (h > 0) tbl.style.setProperty('--cmp-headh', h + 'px');
  }
  window.addEventListener('resize', function () { try { syncCmpHead(); } catch (e) {} });

  /* ── 단지 선택 시트 ──────────────────────────────────────────────────── */
  function ensurePicker() {
    var el = $('cmpPicker');
    if (el) return el;
    el = D.createElement('div');
    el.id = 'cmpPicker';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'cmpPickTitle');
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="cmp-pick-bd" data-cmp-pick-close></div>'
      + '<div class="cmp-pick-sheet" role="document"><div class="cmp-grab" style="margin:8px auto 2px" aria-hidden="true"></div>'
      + '<div class="cmp-pick-h"><b id="cmpPickTitle">A 단지 고르기</b><button type="button" class="cmp-x" data-cmp-pick-close aria-label="닫기">✕</button></div>'
      + '<div class="cmp-srchbox"><svg class="cmp-srch-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16.5 16.5 21 21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
      + '<input type="search" id="cmpPickSearch" enterkeyhint="search" placeholder="단지 이름·초성 (예: ㄹㅁㅇㅍㄹㅅㅌㅈ)" aria-label="단지 검색" autocomplete="off" spellcheck="false">'
      + '<button type="button" class="cmp-srch-clr" id="cmpPickClr" aria-label="검색어 지우기" hidden>✕</button></div>'
      + '<div class="cmp-pick-hint">부산 987개 단지 전체에서 이름 첫 글자·초성(ㄱㄴㄷ…)·법정동으로 찾습니다.</div>'
      + '<div class="cmp-pick-list" id="cmpPickList" role="listbox" aria-label="단지 검색 결과"></div>'
      + '</div>';
    D.body.appendChild(el);
    try { new MutationObserver(function () { if (!el.classList.contains('open')) { S.pickSlot = null; } }).observe(el, { attributes: true, attributeFilter: ['class', 'style'] }); } catch (e) {}
    return el;
  }
  function buildPickList(q) {
    var list = IDX || [];
    var raw = String(q || '').trim();
    if (!raw) return list.slice().sort(function (a, b) { return (b.k || 0) - (a.k || 0); }).slice(0, 16);
    var nq = raw.replace(/\s+/g, '').toLowerCase();
    var qc = choseong(raw);
    var hasKor = /[가-힣]/.test(raw);
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var x = list[i], sc = -1;
      if (x._n.indexOf(nq) === 0) sc = 0;
      else if (x._n.indexOf(nq) > 0) sc = 1;
      else if (qc && x._c.indexOf(qc) === 0) sc = 0;
      else if (qc && qc.length >= 2 && x._c.indexOf(qc) > 0) sc = 2;
      else if (x.d.indexOf(raw) >= 0 || x.g.indexOf(raw) >= 0) sc = 3;
      else if (!hasKor && nq.length >= 2 && x._n.indexOf(nq) >= 0) sc = 1;
      if (sc >= 0) out.push({ x: x, s: sc });
    }
    out.sort(function (a, b) { return a.s - b.s || (b.x.k || 0) - (a.x.k || 0); });
    return out.slice(0, 30).map(function (o) { return o.x; });
  }
  function renderPickList() {
    var box = $('cmpPickList'); if (!box) return;
    var inp = $('cmpPickSearch'); var q = inp ? (inp.value || '') : '';
    var items = buildPickList(q);
    var other = S.pickSlot === 'A' ? S.b : S.a;
    if (!items.length) {
      box.innerHTML = '<div class="cmp-pempty">일치하는 단지를 찾지 못했어요.<br>구·동 이름이나 초성(예: ㄹㅁㅇㅍㄹㅅㅌㅈ)으로도 찾아볼 수 있어요.</div>';
      return;
    }
    var html = '';
    if (!String(q).trim()) html += '<div class="cmp-pgroup">최근 1년 거래가 많은 단지</div>';
    items.forEach(function (x) {
      var sel = !!(other && other.i === x.i);
      var p = x.s != null ? '84㎡ ' + trimNum(x.s, 2) + '억' : (x.p != null ? '평당 ' + nfmt(x.p) + '만' : '시세 표본 적음');
      html += '<button type="button" class="cmp-prow' + (sel ? ' on' : '') + '" role="option" aria-selected="' + sel + '" data-cmp-pick-id="' + esc(x.i) + '">'
        + '<span class="cmp-prow-i"><b>' + esc(x.n) + '</b><small>' + esc(x.g + ' · ' + x.d + (x.y ? ' · ' + x.y + '년' : '') + (x.hh ? ' · ' + nfmt(x.hh) + '세대' : '')) + '</small></span>'
        + '<span class="cmp-prow-p"><b>' + esc(p) + '</b><em>' + (sel ? '비교 중인 단지' : (x.s != null ? '최근 84㎡' : '최근 84㎡ 없음')) + '</em></span></button>';
    });
    box.innerHTML = html;
  }
  function openPicker(slot) {
    ensurePicker();
    S.pickSlot = slot;
    var el = $('cmpPicker');
    var t = $('cmpPickTitle'); if (t) t.textContent = slot + ' 단지 고르기';
    var inp = $('cmpPickSearch'); if (inp) inp.value = '';
    var clr = $('cmpPickClr'); if (clr) clr.hidden = true;
    renderPickList();
    el.style.display = ''; el.setAttribute('aria-hidden', 'false'); el.classList.add('open');
    var list = $('cmpPickList'); if (list) list.scrollTop = 0;
    setTimeout(function () { try { if (inp && el.classList.contains('open')) inp.focus({ preventScroll: true }); } catch (e) {} }, 160);
  }
  function closePicker(silent) {
    var el = $('cmpPicker'); if (!el) return;
    el.classList.remove('open'); el.setAttribute('aria-hidden', 'true');
    if (!silent) S.pickSlot = null;
  }

  /* ── 공유 카드 (1080px PNG) ──────────────────────────────────────────── */
  function drawCard() {
    try {
      if (!S.a || !S.b || !S.aptA || !S.aptB) return '';
      var CWD = 1080;
      var A = buildSeries(S.aptA, S.kind, S.band), B = buildSeries(S.aptB, S.kind, S.band);
      var M = computeMetrics(); if (!M) return '';
      var kindTxt = KINDS[S.kind], bandTxt = BANDS[S.band];
      var aShort = shortName(S.a.n), bShort = shortName(S.b.n);
      var aFull = S.a.n, bFull = S.b.n;
      var cv = D.createElement('canvas');
      var ctx = cv.getContext('2d');
      function font(sz, wt) { ctx.font = String(wt || 700) + ' ' + sz + 'px ' + FONT; }
      function rr(px, py, pw, ph, r) {
        ctx.beginPath();
        ctx.moveTo(px + r, py); ctx.arcTo(px + pw, py, px + pw, py + ph, r); ctx.arcTo(px + pw, py + ph, px, py + ph, r);
        ctx.arcTo(px, py + ph, px, py, r); ctx.arcTo(px, py, px + pw, py, r); ctx.closePath();
      }
      function fit(txt, maxW, start, min, wt) {
        var sz = start;
        for (; sz > min; sz -= 2) { font(sz, wt || 800); if (ctx.measureText(txt).width <= maxW) break; }
        return sz;
      }
      function ellipsis(txt, maxW) {
        if (ctx.measureText(txt).width <= maxW) return txt;
        var s = txt;
        while (s.length > 1 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1);
        return s + '…';
      }
      function wrapText(txt, maxW) {
        var words = String(txt).split(' '), lines = [], cur = '';
        for (var wi = 0; wi < words.length; wi++) {
          var t = cur ? cur + ' ' + words[wi] : words[wi];
          if (cur && ctx.measureText(t).width > maxW) { lines.push(cur); cur = words[wi]; }
          else cur = t;
        }
        if (cur) lines.push(cur);
        return lines;
      }
      /* 세로 배치 */
      var HEAD = 252;
      var LEG_Y = HEAD + 34, LEG_H = 122;
      var CH_TITLE_Y = LEG_Y + LEG_H + 62;
      var CH_Y = LEG_Y + LEG_H + 80, CH_H = 470;
      var GAP_Y = CH_Y + CH_H + 28, GAP_H = 172;
      var MT_TITLE_Y = GAP_Y + GAP_H + 62;
      var MT_Y = GAP_Y + GAP_H + 80;
      var ROW_H = 82;
      var MT_H = 92 + M.rows.length * ROW_H + 14;
      var FOOT_Y = MT_Y + MT_H + 40;
      /* 푸터 문구는 폭(968)에 맞춰 줄바꿈 */
      font(21, 600);
      var footLines = wrapText('출처 · 국토교통부 실거래가 공개시스템 자료제공 CSV(계약일 2025.12.18~2026.12.17, 계약해제 제외) · K-apt 공개 단지정보 · 2026.12.17 기준', 968)
        .concat(wrapText('평당가는 공급면적 환산 기준(전용률 73% 적용: 공급평 = 전용㎡ ÷ 0.73 ÷ 3.3058)이며, 거래가 없거나 표본이 부족한 달은 차트 선을 잇지 않습니다.', 968));
      var total = FOOT_Y + 28 + (footLines.length + 1) * 32 + 14;
      cv.width = CWD; cv.height = total;
      ctx = cv.getContext('2d');
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#F2F2F7'; ctx.fillRect(0, 0, CWD, total);
      /* 헤더 */
      var gr = ctx.createLinearGradient(0, 0, CWD, HEAD);
      gr.addColorStop(0, '#007AFF'); gr.addColorStop(.55, '#5856D6'); gr.addColorStop(1, '#00C7BE');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, CWD, HEAD);
      font(28, 700); ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.textAlign = 'left';
      ctx.fillText('서금사5구역 · 아실식 두 단지 시세 겹쳐보기', 56, 74);
      var title = aFull + ' vs ' + bFull;
      var ts = fit(title, 968, 50, 30, 800);
      font(ts, 800); ctx.fillStyle = '#fff';
      if (ctx.measureText(title).width > 968) {
        font(44, 800); ctx.fillText(ellipsis(aFull, 968), 56, 138);
        font(40, 800); ctx.fillText(ellipsis('vs ' + bFull, 968), 56, 194);
        font(24, 600); ctx.fillStyle = 'rgba(255,255,255,.92)';
        ctx.fillText(kindTxt + ' 추이 · ' + bandTxt + ' 월별 시세 · 2026.01~11 · 국토교통부 실거래(계약일 기준)', 56, 236);
      } else {
        ctx.fillText(title, 56, 152);
        font(24, 600); ctx.fillStyle = 'rgba(255,255,255,.92)';
        ctx.fillText(kindTxt + ' 추이 · ' + bandTxt + ' 월별 시세 · 2026.01~11 · 국토교통부 실거래(계약일 기준)', 56, 206);
      }
      /* 범례 카드 */
      ctx.fillStyle = '#fff'; rr(56, LEG_Y, 968, LEG_H, 30); ctx.fill();
      function legRow(yy, tag, name, col, tagBg, tagInk, valTxt) {
        ctx.beginPath(); ctx.arc(100, yy - 10, 11, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
        ctx.fillStyle = tagBg; rr(122, yy - 30, 44, 40, 12); ctx.fill();
        font(24, 800); ctx.fillStyle = tagInk; ctx.textAlign = 'center'; ctx.fillText(tag, 144, yy - 1);
        ctx.textAlign = 'left'; font(30, 800); ctx.fillStyle = '#1D1D1F';
        var nm = ellipsis(name, 520); ctx.fillText(nm, 180, yy);
        ctx.textAlign = 'right';
        font(34, 800); ctx.fillStyle = '#1D1D1F'; ctx.fillText(valTxt, 992, yy);
        var vw = ctx.measureText(valTxt).width;
        font(21, 700); ctx.fillStyle = '#6E6E73'; ctx.fillText('최근 거래가', 992 - vw - 14, yy - 2);
        ctx.textAlign = 'left';
      }
      var sA = latestTx(S.aptA, 'sale', S.band), sB = latestTx(S.aptB, 'sale', S.band);
      var jA = latestTx(S.aptA, 'jeonse', S.band), jB = latestTx(S.aptB, 'jeonse', S.band);
      var gA = S.kind === 'sale' ? sA : jA, gB = S.kind === 'sale' ? sB : jB;
      legRow(LEG_Y + 46, 'A', aFull, '#007AFF', '#0066CC', '#FFFFFF', gA.v != null ? fmtEok(gA.v) : '거래 없음');
      legRow(LEG_Y + 94, 'B', bFull, '#FF9500', '#FF9500', '#1D1D1F', gB.v != null ? fmtEok(gB.v) : '거래 없음');
      /* 차트 제목 */
      font(32, 800); ctx.fillStyle = '#1D1D1F'; ctx.textAlign = 'left';
      ctx.fillText('① ' + kindTxt + ' 월별 시세 (억)', 56, CH_TITLE_Y);
      font(22, 700); ctx.fillStyle = '#6E6E73'; ctx.textAlign = 'right';
      ctx.fillText('2026.01~11 · ' + bandTxt, 1024, CH_TITLE_Y);
      ctx.textAlign = 'left';
      /* 차트 패널 */
      ctx.fillStyle = '#fff'; rr(56, CH_Y, 968, CH_H, 30); ctx.fill();
      drawDual(ctx, A, B, 56, CH_Y, 968, CH_H, {
        left: 88, right: 46, top: 62, bottom: 64,
        colA: '#007AFF', colB: '#FF9500', tagInkA: '#FFFFFF', tagInkB: '#1D1D1F',
        months: MONTHS, fmt: function (v) { return v.toFixed(2) + '억'; },
        emptyMsg: '표본이 부족해 차트를 그리지 못했어요'
      });
      /* 격차 카드 */
      ctx.fillStyle = '#fff'; rr(56, GAP_Y, 968, GAP_H, 30); ctx.fill();
      font(24, 700); ctx.fillStyle = '#6E6E73'; ctx.textAlign = 'left';
      ctx.fillText('최근 ' + (S.kind === 'sale' ? '매매' : '전세') + ' 거래가 격차 · ' + bandTxt, 88, GAP_Y + 52);
      var gdiff = M.gap.diff;
      if (gA.v != null && gB.v != null) {
        font(54, 800); ctx.fillStyle = '#1D1D1F';
        var gapAmt = gdiff && gdiff.dir !== 0 ? fmtEok(Math.abs(gA.v - gB.v)) : '0억';
        ctx.fillText(gdiff && gdiff.dir !== 0 ? gapAmt : '두 단지 같음', 88, GAP_Y + 118);
        if (gdiff && gdiff.dir !== 0) {
          var gw = ctx.measureText(gapAmt).width;
          var sideTxt = gdiff.hi + '가 높음' + (gdiff.pct != null ? ' (+' + gdiff.pct.toFixed(1) + '%)' : '');
          font(28, 800); ctx.fillStyle = gdiff.dir > 0 ? '#0066CC' : '#C93400';
          ctx.fillText(sideTxt, 88 + gw + 16, GAP_Y + 116);
        }
        font(26, 700); ctx.fillStyle = '#6E6E73'; ctx.textAlign = 'right';
        ctx.fillText('A ' + fmtEok(gA.v) + ' · B ' + fmtEok(gB.v), 992, GAP_Y + 118);
        ctx.textAlign = 'left';
      } else {
        font(36, 800); ctx.fillStyle = '#1D1D1F'; ctx.fillText('한쪽 최근 거래가 없어 격차를 계산하지 못했어요', 88, GAP_Y + 114);
      }
      /* 핵심 지표 표 */
      font(32, 800); ctx.fillStyle = '#1D1D1F'; ctx.textAlign = 'left';
      ctx.fillText('② 핵심 지표 비교', 56, MT_TITLE_Y);
      font(22, 700); ctx.fillStyle = '#6E6E73'; ctx.textAlign = 'right';
      ctx.fillText('2026.12.17 기준 · 계약해제 제외', 1024, MT_TITLE_Y);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fff'; rr(56, MT_Y, 968, MT_H, 30); ctx.fill();
      var COL_A = 700, COL_B = 990, COL_L = 88;
      var hy = MT_Y + 54;
      font(25, 800); ctx.fillStyle = '#1D1D1F';
      ctx.fillText('지표', COL_L, hy);
      /* A · B 머리글 (태그 + 이름) — 이름이 길면 칸 안에 들어오도록 글자를 줄이고, 그래도 넘치면 말줄임 */
      function headCell(txt, rightX, maxW, tag, tagBg, tagInk, ink) {
        var sz = 25;
        font(sz, 800);
        while (sz > 13 && ctx.measureText(txt).width > maxW) { sz -= 1; font(sz, 800); }
        var t = ctx.measureText(txt).width > maxW ? ellipsis(txt, maxW) : txt;
        var w = ctx.measureText(t).width;
        ctx.textAlign = 'right'; font(sz, 800); ctx.fillStyle = ink; ctx.fillText(t, rightX, hy);
        ctx.fillStyle = tagBg; rr(rightX - w - 44, hy - 26, 36, 34, 10); ctx.fill();
        font(21, 800); ctx.fillStyle = tagInk; ctx.textAlign = 'center'; ctx.fillText(tag, rightX - w - 26, hy - 2);
        ctx.textAlign = 'left';
      }
      headCell(aShort, COL_A, 270, 'A', '#0066CC', '#FFFFFF', '#1D1D1F');
      headCell(bShort, COL_B, 230, 'B', '#FF9500', '#1D1D1F', '#1D1D1F');
      M.rows.forEach(function (r, i) {
        var ry = MT_Y + 92 + i * ROW_H;
        ctx.strokeStyle = '#EFEFF4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(COL_L, ry); ctx.lineTo(992, ry); ctx.stroke();
        font(25, 700); ctx.fillStyle = '#6E6E73'; ctx.textAlign = 'left';
        ctx.fillText(ellipsis(r.l, 290), COL_L, ry + 36);
        if (r.sub) { font(18, 600); ctx.fillStyle = '#8E8E93'; ctx.fillText(ellipsis(r.sub, 290), COL_L, ry + 62); }
        ctx.textAlign = 'right';
        font(r.a == null ? 25 : 30, r.a == null ? 700 : 800); ctx.fillStyle = r.a == null ? '#8E8E93' : '#1D1D1F';
        ctx.fillText(ellipsis(r.a == null ? '—' : r.a, 250), COL_A, ry + 50);
        ctx.fillStyle = r.b == null ? '#8E8E93' : '#1D1D1F';
        ctx.fillText(ellipsis(r.b == null ? '—' : r.b, 250), COL_B, ry + 50);
        ctx.textAlign = 'left';
      });
      /* 푸터 */
      font(21, 600); ctx.fillStyle = '#6E6E73'; ctx.textAlign = 'left';
      footLines.forEach(function (ln, li) { ctx.fillText(ln, 56, FOOT_Y + 28 + li * 32); });
      font(20, 600); ctx.fillStyle = '#8E8E93';
      ctx.fillText('세금·투자 판단의 근거가 아닌 참고용 자료입니다. · ' + ((typeof window.sg5LiveHostLabel === 'function') ? window.sg5LiveHostLabel() : 'kikikikida-source.github.io/seogeumsa5-guide') + ' · 서금사5구역 안내', 56, FOOT_Y + 28 + footLines.length * 32);
      return cv.toDataURL('image/png');
    } catch (e) {
      try { console.warn('[v459] card', e && e.message); } catch (e2) {}
      return '';
    }
  }
  /* 캔버스용 두 겹 곡선 차트 */
  function drawDual(ctx, A, B, X, Y, Wd, Ht, o) {
    var L = X + o.left, R = X + Wd - o.right, T = Y + o.top, Bm = Y + Ht - o.bottom;
    var vals = [];
    for (var i = 0; i < A.length; i++) if (A[i]) vals.push(A[i].v);
    for (var j = 0; j < B.length; j++) if (B[j]) vals.push(B[j].v);
    if (!vals.length) {
      ctx.font = '700 28px ' + FONT; ctx.fillStyle = '#6E6E73'; ctx.textAlign = 'center';
      ctx.fillText(o.emptyMsg, X + Wd / 2, Y + Ht / 2); ctx.textAlign = 'left'; return;
    }
    var n = o.months.length;
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals);
    var span = mx - mn; if (!(span > 0)) span = Math.max(0.3, mx * 0.04);
    mn = Math.max(0, mn - span * 0.22); mx = mx + span * 0.22;
    function px(k) { return L + (k / (n - 1)) * (R - L); }
    function py(v) { return Bm - (v - mn) / (mx - mn) * (Bm - T); }
    /* 격자 + y 라벨 */
    for (var g = 0; g <= 3; g++) {
      var gy = T + (Bm - T) * g / 3, gv = mx - (mx - mn) * g / 3;
      ctx.strokeStyle = '#E5E5EA'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(L, gy); ctx.lineTo(R, gy); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = '700 22px ' + FONT; ctx.fillStyle = '#6E6E73'; ctx.textAlign = 'right';
      ctx.fillText(gv.toFixed(1), L - 14, gy + 8);
    }
    ctx.textAlign = 'center';
    for (var m = 0; m < n; m += 2) {
      ctx.font = '700 22px ' + FONT; ctx.fillStyle = '#6E6E73';
      ctx.fillText(String(Number(o.months[m].slice(4))) + '월', px(m), Bm + 40);
    }
    ctx.textAlign = 'left';
    function runs(series) {
      var out = [], cur = null;
      for (var k = 0; k < series.length; k++) {
        if (series[k]) { if (!cur) { cur = []; out.push(cur); } cur.push({ x: px(k), y: py(series[k].v), v: series[k].v, k: k }); }
        else cur = null;
      }
      return out;
    }
    function path(run) {
      var d = 'M' + run[0].x + ' ' + run[0].y;
      for (var k = 0; k < run.length - 1; k++) {
        var p0 = run[k - 1] || run[k], p1 = run[k], p2 = run[k + 1], p3 = run[k + 2] || p2, t = 0.17;
        var y1 = clamp(p1.y + (p2.y - p0.y) * t, T, Bm), y2 = clamp(p2.y - (p3.y - p1.y) * t, T, Bm);
        d += ' C' + (p1.x + (p2.x - p0.x) * t) + ' ' + y1 + ' ' + (p2.x - (p3.x - p1.x) * t) + ' ' + y2 + ' ' + p2.x + ' ' + p2.y;
      }
      return d;
    }
    var rA = runs(A), rB = runs(B);
    function seriesDraw(rr, col) {
      rr.forEach(function (run) {
        if (run.length >= 2) {
          ctx.beginPath(); ctx.moveTo(run[0].x, run[0].y);
          var d = path(run);
          /* Path2D 로 베지어 그대로 */
          var pth = new Path2D(d);
          var grd = ctx.createLinearGradient(0, T, 0, Bm);
          grd.addColorStop(0, col + '38'); grd.addColorStop(1, col + '00');
          ctx.fillStyle = grd;
          var area = new Path2D(d);
          area.lineTo(run[run.length - 1].x, Bm); area.lineTo(run[0].x, Bm); area.closePath();
          ctx.fill(area);
          ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.stroke(pth);
        }
        run.forEach(function (p) {
          if (run.length === 1) { ctx.beginPath(); ctx.arc(p.x, p.y, 10, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); }
          else { ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, Math.PI * 2); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke(); }
        });
        var lp = run[run.length - 1];
        ctx.beginPath(); ctx.arc(lp.x, lp.y, 12, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4; ctx.stroke();
      });
    }
    seriesDraw(rA, o.colA); seriesDraw(rB, o.colB);
    /* 마지막 값 캡슐 (겹치면 아래로) */
    var drew = [];
    function cap(runs, col, ink) {
      var lastRun = runs[runs.length - 1]; if (!lastRun) return; var lp = lastRun[lastRun.length - 1];
      var txt = o.fmt(lp.v); ctx.font = '800 24px ' + FONT;
      var tw = ctx.measureText(txt).width + 28, th = 40;
      var cx = clamp(lp.x - tw / 2, X + 10, X + Wd - tw - 10), cy = lp.y - 54;
      if (cy < Y + 12) cy = lp.y + 18;
      for (var k = 0; k < drew.length; k++) {
        var q = drew[k];
        if (!(cx + tw < q[0] || q[0] + q[2] < cx || cy + th < q[1] || q[1] + q[3] < cy)) { cy = q[1] + q[3] + 6; }
      }
      drew.push([cx, cy, tw, th]);
      ctx.fillStyle = col;
      ctx.beginPath(); var r = 12;
      ctx.moveTo(cx + r, cy); ctx.arcTo(cx + tw, cy, cx + tw, cy + th, r); ctx.arcTo(cx + tw, cy + th, cx, cy + th, r); ctx.arcTo(cx, cy + th, cx, cy, r); ctx.arcTo(cx, cy, cx + tw, cy, r); ctx.closePath(); ctx.fill();
      ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.fillText(txt, cx + tw / 2, cy + 29); ctx.textAlign = 'left';
    }
    cap(rA, '#007AFF', '#FFFFFF'); cap(rB, '#FF9500', '#1D1D1F');
  }
  function cardFileName() {
    var d = new Date(); function p(n) { return (n < 10 ? '0' : '') + n; }
    var nm = (shortName(S.a && S.a.n) + '_vs_' + shortName(S.b && S.b.n)).replace(/[\\/:*?"<>|\s]+/g, '');
    return '두단지시세비교_' + nm + '_' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '.png';
  }
  function shareText() {
    if (!S.a || !S.b || !S.aptA || !S.aptB) return '';
    var M = computeMetrics(); if (!M) return '';
    var bl = BANDS[S.band];
    var out = '[두 단지 시세 겹쳐보기 · 2026.12.17 기준]\n';
    out += '· A ' + S.a.n + ' (' + S.a.g + ' ' + S.a.d + ')\n';
    out += '· B ' + S.b.n + ' (' + S.b.g + ' ' + S.b.d + ')\n';
    var r0 = M.rows[0], r1 = M.rows[1], r2 = M.rows[2], r3 = M.rows[3], r4 = M.rows[4];
    out += '· 최근 매매 거래가(' + bl + '): A ' + (r0.a || '—') + ' · B ' + (r0.b || '—') + (r0.diff ? ' → ' + r0.diff.txtPlain : '') + '\n';
    out += '· 최근 전세 거래가(' + bl + '): A ' + (r1.a || '—') + ' · B ' + (r1.b || '—') + (r1.diff ? ' → ' + r1.diff.txtPlain : '') + '\n';
    out += '· 최근 6개월 평당가(' + bl + ', 공급면적 환산): A ' + (r2.a || '—') + ' · B ' + (r2.b || '—') + '\n';
    out += '· 평당가 등락률(6개월): A ' + (r3.a || '—') + ' · B ' + (r3.b || '—') + '\n';
    out += '· 전세가율(84㎡): A ' + (r4.a || '—') + ' · B ' + (r4.b || '—') + '\n';
    out += '출처: 국토교통부 실거래가 공개시스템(계약해제 제외) · K-apt\n';
    out += ((typeof window.sg5LiveBase === 'function') ? window.sg5LiveBase() : 'https://kikikikida-source.github.io/seogeumsa5-guide/') + '#sg5MarketDataAnalysis';
    return out;
  }
  function cmpToast(msg) {
    var el = $('cmpMsg'); if (!el) return;
    el.textContent = msg || '';
    clearTimeout(cmpToast._t);
    if (msg) cmpToast._t = setTimeout(function () { if (el.textContent === msg) el.textContent = ''; }, 4600);
  }
  function ensureModal() {
    var m = $('cmpCardModal'); if (m) return m;
    m = D.createElement('div');
    m.className = 'sens-modal-bd'; m.id = 'cmpCardModal'; m.setAttribute('aria-hidden', 'true');
    m.innerHTML = '<div class="sens-modal" role="dialog" aria-modal="true" aria-labelledby="cmpCardModalTitle">'
      + '<div class="sens-modal-h"><b id="cmpCardModalTitle">카톡으로 보낼 카드</b><button class="sens-modal-x" type="button" aria-label="닫기" id="cmpCardX">✕</button></div>'
      + '<img class="sens-modal-img" id="cmpCardImg" alt="두 단지 시세 비교 공유 카드 미리보기" />'
      + '<p class="sens-modal-sub">보내기 전에 카드를 한 번 확인하세요. 카카오톡이 열리면 이 이미지와 요약 문구를 그대로 보낼 수 있습니다.</p>'
      + '<div class="sens-modal-btns">'
      + '<button class="copy-btn btn-kakao kk-btn" type="button" id="cmpCardSend"><svg class="kk-ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-kakao"></use></svg>카톡으로 보내기</button>'
      + '<a class="copy-btn ghost" id="cmpCardSave" download="card.png" href="#">이미지로 저장</a>'
      + '</div></div>';
    D.body.appendChild(m);
    return m;
  }
  function closeCardModal() { var m = $('cmpCardModal'); if (m) { m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); } }
  function download(url) {
    try {
      var a = D.createElement('a'); a.href = url; a.download = cardFileName(); a.style.display = 'none';
      D.body.appendChild(a); a.click(); setTimeout(function () { try { D.body.removeChild(a); } catch (e) {} }, 1200);
      return true;
    } catch (e) { return false; }
  }
  function openPreview(onlySave) {
    if (!S.a || !S.b || !S.aptA || !S.aptB) { cmpToast('두 단지를 먼저 골라 주세요.'); return; }
    var url = drawCard();
    if (!url) { cmpToast('카드를 만들지 못했어요. 잠시 뒤 다시 시도해 주세요.'); return; }
    LAST_CARD = url;
    var m = ensureModal(), img = $('cmpCardImg'), link = $('cmpCardSave');
    if (img) img.src = url;
    if (link) { link.href = url; link.setAttribute('download', cardFileName()); }
    if (onlySave) {
      if (download(url)) cmpToast('이미지를 저장했습니다. 카톡에 붙여넣기 하세요.');
      else cmpToast('저장에 실패했어요. 카드를 길게 눌러 저장해 주세요.');
      return;
    }
    m.classList.add('open'); m.setAttribute('aria-hidden', 'false');
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text)['catch'](function () {}); return; }
    try { var ta = D.createElement('textarea'); ta.value = text; D.body.appendChild(ta); ta.select(); D.execCommand('copy'); D.body.removeChild(ta); } catch (e) {}
  }
  function sendCard() {
    var url = LAST_CARD || drawCard(); if (!url) return;
    var text = shareText();
    if (window.SG5Android && typeof window.SG5Android.shareImages === 'function') {
      try { window.SG5Android.shareImages(JSON.stringify([url])); closeCardModal(); cmpToast('카톡으로 카드 이미지를 보냈습니다.'); return; } catch (e) {}
    }
    try {
      if (navigator.canShare && navigator.share) {
        var bin = atob(url.split(',')[1]); var arr = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        var file = new File([arr], cardFileName(), { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) { navigator.share({ files: [file], text: text })['catch'](function () {}); closeCardModal(); return; }
      }
      if (navigator.share) { navigator.share({ title: '두 단지 시세 겹쳐보기', text: text })['catch'](function () {}); closeCardModal(); return; }
    } catch (e) {}
    copyText(text);
    cmpToast('공유를 지원하지 않아 요약 문구를 복사했어요. 이미지는 [이미지 저장]으로 받으세요.');
  }

  /* ── 이벤트 ─────────────────────────────────────────────────────────── */
  function onDocClick(e) {
    var t = e.target; if (!t || !t.closest) return;
    var a;
    if (t.closest('#sg5CmpOpen')) { openCompare({}); return; }
    if (t.closest('#aptCmpBtn')) {
      var st = W.sg5AptDetail && W.sg5AptDetail.state;
      var item = st && st.item;
      if (!item) return;
      if (W.sg5AptDetail.close) { try { W.sg5AptDetail.close(); } catch (e1) {} }
      /* v432 의 시트 잠금 감시(MutationObserver)가 sg5-modal-open 을 떼어 낸 뒤에 연다 */
      setTimeout(function () { openCompare({ a: item, b: null, autoPickB: true }); }, 70);
      return;
    }
    if ((a = t.closest('[data-cmp-pick]'))) { openPicker(a.getAttribute('data-cmp-pick')); return; }
    if (t.closest('[data-cmp-close]')) { closeCompare(); return; }
    if ((a = t.closest('[data-cmp-preset]'))) { applyPreset(parseInt(a.getAttribute('data-cmp-preset'), 10) || 0); return; }
    if ((a = t.closest('[data-cmp-kind]'))) { var k = a.getAttribute('data-cmp-kind'); if (KINDS[k] && S.kind !== k) { S.kind = k; renderAll(); } return; }
    if ((a = t.closest('[data-cmp-band]'))) { var bd = a.getAttribute('data-cmp-band'); if (BANDS[bd] && S.band !== bd) { S.band = bd; renderAll(); } return; }
    /* 단지 선택 시트 */
    if (t.closest('[data-cmp-pick-close]')) { closePicker(); return; }
    if ((a = t.closest('[data-cmp-pick-id]'))) {
      var id = a.getAttribute('data-cmp-pick-id');
      if (IDX_MAP[id]) { var slot = S.pickSlot || 'A'; closePicker(); setSlot(slot, IDX_MAP[id]); }
      return;
    }
    if (t.closest('#cmpPickClr')) {
      var inp = $('cmpPickSearch'); if (inp) { inp.value = ''; inp.focus(); }
      var clr = $('cmpPickClr'); if (clr) clr.hidden = true;
      renderPickList(); return;
    }
    /* 공유 카드 */
    if (t.closest('#cmpShareBtn')) { openPreview(false); return; }
    if (t.closest('#cmpSaveBtn')) { openPreview(true); return; }
    if (t.closest('#cmpCardSend')) { sendCard(); return; }
    if (t.closest('#cmpCardX')) { closeCardModal(); return; }
    if (t.id === 'cmpCardModal') { closeCardModal(); return; }
  }
  function onDocInput(e) {
    var t = e.target;
    if (t && t.id === 'cmpPickSearch') {
      var q = t.value || '';
      var clr = $('cmpPickClr'); if (clr) clr.hidden = !q;
      renderPickList();
    }
  }
  function onDocKey(e) {
    var t = e.target;
    if (t && t.id === 'cmpPickSearch') {
      if (e.key === 'Enter') {
        var list = buildPickList(t.value || '');
        if (list.length) { e.preventDefault(); var slot = S.pickSlot || 'A'; closePicker(); setSlot(slot, list[0]); }
        return;
      }
      if (e.key === 'Escape') { e.preventDefault(); closePicker(); return; }
    }
    if (e.key === 'Escape') {
      var pk = $('cmpPicker');
      if (pk && pk.classList.contains('open')) { closePicker(); e.preventDefault(); return; }
      if (S.open) { closeCompare(); e.preventDefault(); return; }
    }
    if (t && t.closest && t.closest('#cmpChart')) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End') {
        if (!S.chart) return;
        var idx = S.chart.idx;
        if (e.key === 'ArrowRight') idx = Math.min(MONTHS.length - 1, idx + 1);
        else if (e.key === 'ArrowLeft') idx = Math.max(0, idx - 1);
        else if (e.key === 'Home') idx = 0; else idx = MONTHS.length - 1;
        showIdx(idx); clearTimeout(HIDE_T);
        e.preventDefault();
      }
    }
  }
  function onPointer(e) {
    var t = e.target;
    var box = (t && t.closest) ? t.closest('#cmpChart') : null;
    if (box) {
      if (!S.chart) return;
      if (e.type === 'pointerdown') {
        DRAG = true; clearTimeout(HIDE_T);
        if (e.pointerType !== 'mouse') { try { e.preventDefault(); } catch (e1) {} }
        scrubAt(e.clientX); return;
      }
      if (e.type === 'pointermove') {
        if (DRAG || e.pointerType === 'mouse') { clearTimeout(HIDE_T); scrubAt(e.clientX); }
        return;
      }
      if (e.type === 'pointerup' || e.type === 'pointercancel') { DRAG = false; scheduleHide(); return; }
      return;
    }
    if (DRAG) {
      if (e.type === 'pointermove') { scrubAt(e.clientX); }
      else if (e.type === 'pointerup' || e.type === 'pointercancel') { DRAG = false; scheduleHide(); }
    }
  }
  function onResize() {
    if (!S.open) return;
    clearTimeout(RES_T);
    RES_T = setTimeout(function () { if (S.open && S.aptA && S.aptB) { renderChart(); hideTip(); } }, 180);
  }

  /* ── 부팅 ───────────────────────────────────────────────────────────── */
  function boot() {
    style();
    D.addEventListener('click', onDocClick, true);
    D.addEventListener('input', onDocInput, true);
    D.addEventListener('keydown', onDocKey, true);
    D.addEventListener('pointerdown', onPointer, true);
    D.addEventListener('pointermove', onPointer, true);
    D.addEventListener('pointerup', onPointer, true);
    D.addEventListener('pointercancel', onPointer, true);
    W.addEventListener('resize', onResize);
    try {
      new MutationObserver(scheduleEnsure).observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
    /* 다른 모듈(예: v432 시트 잠금 감시)이 sg5-modal-open 을 떼어도 비교 시트가 열려 있으면 다시 건다 */
    try {
      new MutationObserver(function () {
        if (!S.open) return;
        if (!D.body.classList.contains('sg5-modal-open')) D.body.classList.add('sg5-modal-open');
        if (!D.documentElement.classList.contains('cmp-sheet-open')) D.documentElement.classList.add('cmp-sheet-open');
      }).observe(D.body, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
    W.addEventListener('load', scheduleEnsure);
    try { ensureEntry(); } catch (e) {}
    [150, 600, 1400, 2800, 4500, 7000].forEach(function (ms) { setTimeout(scheduleEnsure, ms); });
    loadIndex();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);

  /* 테스트·다른 모듈에서 쓰는 공개 API */
  W.sg5Compare = {
    open: openCompare, close: closeCompare, state: S,
    preset: applyPreset, pick: setSlot, drawCard: drawCard,
    series: function (which, kind, band) {
      var apt = which === 'A' ? S.aptA : S.aptB;
      return buildSeries(apt, kind || S.kind, band || S.band);
    },
    metrics: computeMetrics, months: MONTHS, presets: PRESETS
  };
})();
