/* ══════════════════════════════════════════════════════════════════════════════
   v504 · 내 집 원클릭 통합 재무 리포트 — `MY 서금사5` 마스터 카드 (2026-12-20)

   사용자 요청(2026-12-20): 홈 고도화 제안 「내 집 원클릭 통합 재무 리포트」를
   바로 라이브로 적용 — `MY 서금사5` 맨 위 + 홈 자주 쓰는 메뉴(`내 집 리포트`).

   · 입력(한 번만 저장 · localStorage, 서버 /api 없음)
       감정평가액(권리가액) · 희망 평형(분담금 계산기와 같은 7개 타입) ·
       보유 주택 수(1주택 / 2주택 / 3주택 이상) · 연소득(DSR 참고용)
       저장소: sg5_my_report_v1  +  sg5_my_home_v1(기존 MY BOX 와 같은 권리가액·평형)
   · 5종 지표를 기존 계산기와 같은 로직·단가로 통합 — 화면마다 숫자가 어긋나지 않게
       ① 예상 분담금/환급금  = 분담금 계산기  max(0, 분양가 − 감정평가액), 비례율 100%
       ② 이주비 한도·예상 이자 = 이주비 한도 계산기(주택 수별 LTV 50/40/30%) +
          이주비·자금계획 산식(실제 활용 = min(한도, 분담금) × 연 4.5% × 30개월 단리)
       ③ 잔금대출 월 상환액·DSR = 잔금대출·DSR 계산기(연 4.0% · 30년 원리금균등 ·
          대출금 = 예상 분담금 ← '분담금 계산기 결과 불러오기' 와 같은 금액)
       ④ 예상 안전마진 = 안전마진 계산기 SM_DATA(래미안포레스티지 · 1년 평균 실거래) —
          59·84·99타입은 같은 값, 그 밖의 타입은 84㎡ 평당가 환산 추정임을 표시
       ⑤ 예상 취득세 참고치 = 이주비·자금계획 fpTax(분양가 × 2.96% / 3.16%)
   · 각 지표를 누르면 세부 산식·근거가 펼쳐지고 상세 계산기 섹션으로 바로 이동한다.
   · 하단 노란 `카톡으로 공유` — window.SG5Share(1080px PNG · 미리보기 모달 ·
     전용 앱/카톡 인앱 폴백) 규칙 그대로.
   · 라이트/다크 · 큰 글자(zoom) · 360px 모두 대응. 진동·카운트업 없음.
   ══════════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v504) return;
  window.__sg5v504 = 1;

  var D = document, W = window;
  var REPORT_KEY = 'sg5_my_report_v1';
  var MY_KEY = 'sg5_my_home_v1';
  var DEF_RIGHT = 200000000, DEF_KEY = '84', DEF_HOUSES = 1, DEF_INCOME = 60000000;

  /* 분담금 계산기·MY BOX 와 같은 7개 평형(분양가·평수) */
  var TYPES = [
    { key: '59', name: '59타입', price: 450000000, py: 25 },
    { key: '84', name: '84타입', price: 627780000, py: 34 },
    { key: '99', name: '99타입', price: 740000000, py: 40 },
    { key: '116', name: '116타입', price: 860000000, py: 47 },
    { key: '127', name: '127타입', price: 940000000, py: 51 },
    { key: '95T', name: '95T타입', price: 780000000, py: 38 },
    { key: '103T', name: '103T타입', price: 840000000, py: 42 }
  ];
  var TMAP = {}, PRICE_KEY = {};
  TYPES.forEach(function (t) { TMAP[t.key] = t; PRICE_KEY[String(t.price)] = t.key; });

  /* 이주비 한도 계산기 기본 LTV(보유 주택 수) · 이주비·자금계획 기본 조건 */
  var LTV_BY_HOUSES = { 1: 0.5, 2: 0.4, 3: 0.3 };
  var LOAN_RATE = 4.5, LOAN_MONTHS = 30;
  /* 잔금대출·DSR 계산기 기본 조건 */
  var DSR_RATE = 4.0, DSR_YEARS = 30;
  /* 취득세 참고치 — 이주비·자금계획(fpTax)과 같은 원시취득 세율 */
  var TAX_SMALL = 0.0296, TAX_LARGE = 0.0316;

  var openIdx = null;          /* 펼친 상세(0=분담금 1=이주비 2=DSR 3=안전마진 4=취득세) */
  var state = null;
  var booted = false, moTimer = 0;

  /* ── 작은 도구 ───────────────────────────────────────────────────────── */
  function $(id) { return D.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function num(n) { return Math.max(0, Math.round(Number(n) || 0)); }
  function eokText(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    var eok = Math.floor(n / 100000000);
    var man = Math.round((n % 100000000) / 10000);
    if (man >= 10000) { eok += Math.floor(man / 10000); man = man % 10000; }
    if (eok && man) return eok + '억 ' + man.toLocaleString('ko-KR') + '만';
    if (eok) return eok + '억';
    return man.toLocaleString('ko-KR') + '만';
  }
  function wonText(n) {
    n = Math.round(Number(n) || 0);
    if (n <= 0) return '0원';
    return eokText(n) + ' 원';
  }
  function signedWon(n) {
    var a = Math.abs(Math.round(Number(n) || 0));
    return (n >= 0 ? '+' : '-') + wonText(a);
  }
  function housesText(h) { return h === 2 ? '2주택' : (h >= 3 ? '3주택 이상' : '1주택'); }

  /* ── 저장소 ──────────────────────────────────────────────────────────── */
  function readJSON(k) {
    try {
      var v = JSON.parse(localStorage.getItem(k) || 'null');
      return (v && typeof v === 'object') ? v : null;
    } catch (e) { return null; }
  }
  function validRight(n) { return typeof n === 'number' && isFinite(n) && n >= 1000000; }
  function keyFromPrice(price) { return PRICE_KEY[String(price)] || DEF_KEY; }

  function loadState() {
    var rep = readJSON(REPORT_KEY);
    var mh = readJSON(MY_KEY);
    var h, inc, ts;
    if (rep && validRight(rep.right) && rep.price) {
      ts = Number(rep.ts) || 0;
      h = (rep.houses === 2 || rep.houses === 3) ? rep.houses : 1;
      inc = (typeof rep.income === 'number' && isFinite(rep.income) && rep.income >= 0) ? Math.round(rep.income) : DEF_INCOME;
      var st = {
        right: Math.round(rep.right), key: keyFromPrice(rep.price),
        houses: h, income: inc, ts: ts, saved: true,
        housesGiven: rep.houses != null, incomeGiven: rep.income != null
      };
      /* MY BOX 시트에서 나중에 권리가액·평형을 바꿨으면 그 값을 따른다 */
      if (mh && validRight(mh.right) && mh.price && (Number(mh.ts) || 0) > st.ts) {
        st.right = Math.round(mh.right); st.key = keyFromPrice(mh.price); st.ts = Number(mh.ts) || st.ts;
      }
      return st;
    }
    if (mh && validRight(mh.right) && mh.price) {
      return {
        right: Math.round(mh.right), key: keyFromPrice(mh.price),
        houses: DEF_HOUSES, income: DEF_INCOME, ts: Number(mh.ts) || 0,
        saved: true, housesGiven: false, incomeGiven: false
      };
    }
    return {
      right: DEF_RIGHT, key: DEF_KEY, houses: DEF_HOUSES, income: DEF_INCOME,
      ts: 0, saved: false, housesGiven: false, incomeGiven: false
    };
  }

  /* ── 안전마진 — 안전마진 계산기(SM_DATA) 와 같은 자료·같은 기본 기준 ───── */
  function safetyMargin(type) {
    var S = W.SG5_SM_DATA && W.SG5_SM_DATA.types;
    var compKey = 'fore', period = 'avg1y';
    var out = {
      ok: true, estimated: false, periodName: '1년 평균',
      compName: '래미안포레스티지', compShort: '포레스티지', compArea: '', compHouseholds: '', compBuilt: '',
      compPrice: 0, compPerPy: 0, myPrice: type.price, myPerPy: Math.round(type.price / type.py),
      margin: 0, rate: 0, diffPerPy: 0, recent: null, maxPeriod: null
    };
    var T = S && S[type.key];
    if (T && T.complexes && T.complexes[compKey] && T.complexes[compKey][period]) {
      var C = T.complexes[compKey];
      var P = C[period];
      out.compName = C.name; out.compShort = C.shortName; out.compArea = C.compArea;
      out.compHouseholds = C.households; out.compBuilt = C.built;
      out.compPrice = P.price; out.compPerPy = P.perPy;
      out.myPrice = T.price; out.myPerPy = T.perPy;
      out.recent = C.recent || null; out.maxPeriod = C.maxPeriod || null;
      out.margin = P.price - T.price;
      out.rate = T.price ? (out.margin / T.price * 100) : 0;
      out.diffPerPy = Math.round((P.perPy - T.perPy) / 10000);
      return out;
    }
    /* SM_DATA 에 없는 평형(116·127·95T·103T) — 84㎡ 대장 단지 1년 평균 평당가로 환산한 참고 추정 */
    var base = S && S['84'] && S['84'].complexes && S['84'].complexes[compKey];
    if (!base || !base[period]) { out.ok = false; return out; }
    var BP = base[period];
    out.estimated = true;
    out.compName = base.name; out.compShort = base.shortName; out.compArea = '84㎡ 평당가 환산';
    out.compHouseholds = base.households; out.compBuilt = base.built;
    out.compPerPy = BP.perPy;
    out.compPrice = Math.round(BP.perPy * type.py);
    out.myPrice = type.price; out.myPerPy = Math.round(type.price / type.py);
    out.margin = out.compPrice - type.price;
    out.rate = type.price ? (out.margin / type.price * 100) : 0;
    out.diffPerPy = Math.round((BP.perPy - out.myPerPy) / 10000);
    return out;
  }

  /* ── 5종 지표 계산 ───────────────────────────────────────────────────── */
  function compute(st) {
    var type = TMAP[st.key] || TMAP[DEF_KEY];
    /* v573 — 85㎡ 초과 건축비 부가세를 '별도 +5%'로 켰을 때도 MY 리포트에 반영 */
    var price = (typeof effPrice === 'function') ? effPrice(type.price) : type.price;
    var py = type.py;
    var asset = Math.max(0, Math.round(Number(st.right) || 0));
    var assetMan = Math.round(asset / 10000), priceMan = Math.round(price / 10000);

    /* ① 예상 분담금 / 환급금 — 분담금 계산기(비례율 100%)·MY BOX 와 같은 값 */
    var payMan = Math.max(0, priceMan - assetMan);
    var refundMan = Math.max(0, assetMan - priceMan);
    var optRightMan = Math.round(assetMan * 1.1);
    var optPayMan = Math.max(0, priceMan - optRightMan);
    var optSaveMan = Math.max(0, payMan - optPayMan);

    /* ② 이주비 한도 · 예상 이자 */
    var houses = st.houses === 2 ? 2 : (st.houses >= 3 ? 3 : 1);
    var ltv = LTV_BY_HOUSES[houses];
    var limitMan = Math.round(assetMan * ltv);
    var useMan = Math.min(limitMan, payMan);
    var intMan = Math.round(useMan * (LOAN_RATE / 100) * (LOAN_MONTHS / 12));
    var monthInt = Math.round(useMan * 10000 * (LOAN_RATE / 100) / 12);

    /* ③ 잔금대출 월 상환액 · DSR — 잔금대출·DSR 계산기(원리금균등 · 4.0% · 30년) */
    var P = payMan * 10000;
    var i = DSR_RATE / 1200, n = DSR_YEARS * 12;
    var monthly = 0, year1 = 0, totalPay = 0, totalInt = 0;
    if (P > 0) {
      var disc = 1 - Math.pow(1 + i, -n);
      monthly = P * i / disc;
      year1 = monthly * 12;
      totalPay = monthly * n;
      totalInt = totalPay - P;
    }
    var income = Math.max(0, Math.round(Number(st.income) || 0));
    var dsr = income > 0 ? year1 / income * 100 : null;
    var cap = income * 0.4;
    var limit40 = 0;
    if (cap > 0 && P > 0) limit40 = cap / (12 * i / (1 - Math.pow(1 + i, -n)));
    var dsrCls = dsr == null ? 'none' : (dsr <= 30 ? 'ok' : (dsr <= 40 ? 'warn' : 'over'));
    var dsrLabel = dsr == null ? '—' : (dsrCls === 'ok' ? '여유' : (dsrCls === 'warn' ? '주의' : '초과'));

    /* ④ 예상 안전마진 */
    var sm = safetyMargin(type);

    /* ⑤ 예상 취득세 참고치 — 이주비·자금계획(fpTax)과 같은 값 */
    var small = /^(59|84)/.test(type.name);
    var taxRate = small ? TAX_SMALL : TAX_LARGE;
    var taxMan = Math.round(priceMan * taxRate);
    var taxBaseMan = Math.round(priceMan * 0.028);
    var taxEduMan = Math.round(priceMan * 0.0016);
    var taxRuralMan = small ? 0 : Math.round(priceMan * 0.002);

    return {
      type: type, py: py, price: price, asset: asset, assetMan: assetMan, priceMan: priceMan,
      payMan: payMan, refundMan: refundMan, optRightMan: optRightMan, optPayMan: optPayMan, optSaveMan: optSaveMan,
      houses: houses, ltv: ltv, limitMan: limitMan, useMan: useMan, intMan: intMan, monthInt: monthInt,
      P: P, monthly: monthly, year1: year1, totalPay: totalPay, totalInt: totalInt,
      income: income, dsr: dsr, dsrCls: dsrCls, dsrLabel: dsrLabel, limit40: limit40,
      sm: sm, small: small, taxRate: taxRate, taxMan: taxMan,
      taxBaseMan: taxBaseMan, taxEduMan: taxEduMan, taxRuralMan: taxRuralMan
    };
  }

  /* ── CSS ─────────────────────────────────────────────────────────────── */
  var CSS = [
    'html:root[data-theme] body #myReport.myr{',
    '  --r-ink:#191F28; --r-dim:#56616E; --r-dim2:#8792A0;',
    '  --r-card:#FFFFFF; --r-soft:rgba(15,42,74,.045); --r-soft2:rgba(15,42,74,.075);',
    '  --r-line:rgba(15,42,74,.08); --r-line2:rgba(15,42,74,.16);',
    '  --r-blue:#0A5FCB; --r-blue-bg:rgba(10,95,203,.10);',
    '  --r-green:#0B7A45; --r-green-bg:rgba(11,122,69,.10);',
    '  --r-indigo:#4B45C6; --r-indigo-bg:rgba(75,69,198,.10);',
    '  --r-orange:#A8570A; --r-orange-bg:rgba(168,87,10,.10);',
    '  --r-red:#B42318;',
    '  position:relative; display:block; margin:0; padding:15px 14px 13px;',
    '  background:var(--r-card); border-radius:20px; border:1px solid var(--r-line);',
    '  box-shadow:0 10px 26px rgba(15,42,74,.12),0 1px 2px rgba(15,42,74,.06);',
    '  color:var(--r-ink); font-family:inherit; letter-spacing:-.02em; text-align:left;',
    '}',
    'html:root[data-theme] body #myReport.myr, html:root[data-theme] body #myReport.myr *{box-sizing:border-box;}',
    'html:root[data-theme="dark"] body #myReport.myr{',
    '  --r-ink:#EEF3F9; --r-dim:#A3AEBB; --r-dim2:#7E8A99;',
    '  --r-card:#1B2330; --r-soft:rgba(255,255,255,.06); --r-soft2:rgba(255,255,255,.10);',
    '  --r-line:rgba(255,255,255,.09); --r-line2:rgba(255,255,255,.18);',
    '  --r-blue:#9ECBFF; --r-blue-bg:rgba(95,176,255,.16);',
    '  --r-green:#5FD3A4; --r-green-bg:rgba(95,211,164,.14);',
    '  --r-indigo:#B3B0FF; --r-indigo-bg:rgba(179,176,255,.16);',
    '  --r-orange:#F0B15E; --r-orange-bg:rgba(240,177,94,.16);',
    '  --r-red:#FF8A80;',
    '  box-shadow:0 10px 26px rgba(0,0,0,.45);',
    '}',

    /* 머리 */
    '#myReport .myr-top{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;}',
    '#myReport .myr-k{display:inline-flex;align-items:center;gap:5px;font-size:.64rem;font-weight:800;line-height:1.2;color:var(--r-blue);}',
    '#myReport .myr-k svg.ic{width:13px;height:13px;}',
    '#myReport .myr-title{margin:2px 0 0;font-size:1.06rem;font-weight:900;letter-spacing:-.04em;line-height:1.25;color:var(--r-ink);word-break:keep-all;}',
    '#myReport .myr-pill{flex:0 0 auto;margin-top:1px;font-size:.62rem;font-weight:800;padding:3px 9px;border-radius:999px;background:var(--r-blue-bg);color:var(--r-blue);white-space:nowrap;line-height:1.3;}',
    '#myReport .myr-sub{margin:5px 0 0;font-size:.68rem;font-weight:600;line-height:1.42;color:var(--r-dim);word-break:keep-all;}',
    '#myReport .myr-sub em{font-style:normal;font-weight:800;color:var(--r-blue);}',

    /* ① 예상 분담금 (히어로) */
    '#myReport .myr-hero{position:relative;display:block;width:100%;margin-top:11px;text-align:left;border:0;cursor:pointer;font-family:inherit;color:inherit;',
    '  background:linear-gradient(135deg,var(--r-blue-bg) 0%,rgba(10,95,203,.03) 100%);border-radius:16px;padding:12px 34px 12px 13px;min-height:44px;',
    '  -webkit-tap-highlight-color:transparent;transition:transform .14s ease;}',
    'html:root[data-theme="dark"] body #myReport .myr-hero{background:linear-gradient(135deg,rgba(95,176,255,.16),rgba(95,176,255,.04));}',
    '#myReport .myr-hero:active{transform:scale(.992);}',
    '#myReport .myr-hero-t{display:flex;align-items:center;gap:6px;font-size:.68rem;font-weight:800;color:var(--r-blue);}',
    '#myReport .myr-hero-v{display:block;margin-top:1px;font-size:1.62rem;font-weight:900;letter-spacing:-.05em;line-height:1.16;color:var(--r-ink);font-variant-numeric:tabular-nums;word-break:keep-all;}',
    '#myReport .myr-hero-v.is-refund{color:var(--r-green);}',
    '#myReport .myr-hero-s{display:block;margin-top:2px;font-size:.64rem;font-weight:600;color:var(--r-dim);line-height:1.38;word-break:keep-all;}',
    '#myReport .myr-chev{position:absolute;right:12px;top:11px;font-size:1rem;font-weight:800;color:var(--r-dim2);line-height:1;transition:transform .22s cubic-bezier(.22,1,.36,1);}',
    '#myReport .myr-hero[aria-expanded="true"] .myr-chev{transform:rotate(90deg);color:var(--r-blue);}',

    /* 번호 배지 */
    '#myReport .myr-no{display:inline-grid;place-items:center;width:16px;height:16px;border-radius:999px;font-style:normal;font-size:.56rem;font-weight:900;background:var(--r-blue);color:#FFFFFF;flex:0 0 auto;line-height:1;}',
    'html:root[data-theme="dark"] body #myReport .myr-no{color:#0E1724;}',
    '#myReport .myr-t-2 .myr-no{background:var(--r-blue);}',
    '#myReport .myr-t-3 .myr-no{background:var(--r-green);}',
    '#myReport .myr-t-4 .myr-no{background:var(--r-indigo);}',
    '#myReport .myr-t-5 .myr-no{background:var(--r-orange);}',

    /* ②~⑤ 2×2 타일 */
    '#myReport .myr-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:7px;}',
    '#myReport .myr-t{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:1px;min-width:0;text-align:left;font-family:inherit;color:inherit;cursor:pointer;',
    '  background:var(--r-soft);border:1px solid transparent;border-radius:14px;padding:10px 11px 9px;min-height:44px;',
    '  -webkit-tap-highlight-color:transparent;transition:transform .14s ease,border-color .16s ease;}',
    '#myReport .myr-t:active{transform:scale(.985);}',
    '#myReport .myr-t[aria-expanded="true"]{border-color:var(--r-line2);background:var(--r-soft2);}',
    '#myReport .myr-t-k{display:flex;align-items:center;gap:5px;font-size:.64rem;font-weight:800;line-height:1.25;white-space:nowrap;}',
    '#myReport .myr-t-2 .myr-t-k{color:var(--r-blue);}',
    '#myReport .myr-t-3 .myr-t-k{color:var(--r-green);}',
    '#myReport .myr-t-4 .myr-t-k{color:var(--r-indigo);}',
    '#myReport .myr-t-5 .myr-t-k{color:var(--r-orange);}',
    '#myReport .myr-t-v{display:block;font-size:.92rem;font-weight:900;letter-spacing:-.04em;line-height:1.22;color:var(--r-ink);font-variant-numeric:tabular-nums;word-break:keep-all;overflow-wrap:anywhere;}',
    '#myReport .myr-t-s{display:block;font-size:.6rem;font-weight:600;color:var(--r-dim);line-height:1.32;word-break:keep-all;}',
    '#myReport .myr-t-s.is-warn{color:var(--r-red);font-weight:800;}',

    /* 상세 펼침 */
    '#myReport .myr-detail{margin-top:8px;border-radius:16px;background:var(--r-soft);border:1px solid var(--r-line);padding:11px 12px 12px;}',
    '#myReport .myr-detail[hidden]{display:none;}',
    '#myReport .myr-d-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;}',
    '#myReport .myr-d-h b{font-size:.76rem;font-weight:900;letter-spacing:-.03em;color:var(--r-ink);word-break:keep-all;}',
    '#myReport .myr-d-x{position:relative;flex:0 0 auto;width:30px;height:30px;border:0;border-radius:999px;background:var(--r-soft2);color:var(--r-dim);font-size:.68rem;font-weight:800;cursor:pointer;line-height:1;}',
    '#myReport .myr-d-x::after{content:"";position:absolute;left:50%;top:50%;width:44px;height:44px;transform:translate(-50%,-50%);}',
    '#myReport .myr-d-rows{display:flex;flex-direction:column;}',
    '#myReport .myr-d-row{display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding:5px 0;border-top:1px solid var(--r-line);}',
    '#myReport .myr-d-row:first-child{border-top:0;}',
    '#myReport .myr-d-row span{flex:1 1 auto;min-width:0;font-size:.65rem;font-weight:600;color:var(--r-dim);line-height:1.42;word-break:keep-all;}',
    '#myReport .myr-d-row b{flex:0 0 auto;max-width:66%;text-align:right;font-size:.71rem;font-weight:800;color:var(--r-ink);font-variant-numeric:tabular-nums;line-height:1.42;word-break:keep-all;}',
    '#myReport .myr-d-row.is-hl b{color:var(--r-blue);}',
    '#myReport .myr-d-row.is-gain b{color:var(--r-green);}',
    '#myReport .myr-d-note{margin:7px 0 0;font-size:.62rem;font-weight:500;color:var(--r-dim);line-height:1.52;word-break:keep-all;}',
    '#myReport .myr-d-links{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;}',
    '#myReport .myr-d-go{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:8px 12px;border:1px solid var(--r-line2);border-radius:999px;background:var(--r-card);color:var(--r-blue);font-family:inherit;font-size:.68rem;font-weight:800;cursor:pointer;letter-spacing:-.02em;position:relative;overflow:hidden;}',
    '#myReport .myr-d-go::after{content:"";position:absolute;left:0;right:0;top:50%;height:44px;transform:translateY(-50%);}',
    '#myReport .myr-d-go:active{background:var(--r-soft2);}',

    /* 내 조건 입력 */
    '#myReport .myr-editrow{margin-top:9px;}',
    '#myReport .myr-editbtn{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:44px;padding:9px 12px;border:1px solid var(--r-line2);border-radius:14px;background:var(--r-card);color:var(--r-ink);font-family:inherit;font-size:.78rem;font-weight:800;cursor:pointer;letter-spacing:-.02em;}',
    '#myReport .myr-editbtn svg.ic{width:14px;height:14px;}',
    '#myReport .myr-editbtn:active{transform:scale(.99);}',
    '#myReport .myr-saved{margin:5px 0 0;min-height:0;text-align:center;font-size:.66rem;font-weight:700;color:var(--r-green);opacity:0;transition:opacity .2s ease;}',
    '#myReport .myr-saved.show{opacity:1;}',
    '#myReport .myr-form{margin-top:9px;padding:12px 12px 11px;border-radius:16px;background:var(--r-soft);border:1px solid var(--r-line);}',
    '#myReport .myr-form[hidden]{display:none;}',
    '#myReport .myr-form-t{display:block;font-size:.82rem;font-weight:900;letter-spacing:-.03em;color:var(--r-ink);}',
    '#myReport .myr-form-s{margin:2px 0 8px;font-size:.63rem;font-weight:600;color:var(--r-dim);line-height:1.45;word-break:keep-all;}',
    '#myReport .myr-fl{display:block;margin:9px 0 5px;font-size:.68rem;font-weight:800;color:var(--r-ink);}',
    '#myReport .myr-fl em{font-style:normal;font-weight:600;color:var(--r-dim);margin-left:4px;}',
    '#myReport .myr-fi{display:flex;align-items:center;gap:6px;}',
    '#myReport .myr-fi input{flex:1 1 auto;min-width:0;height:44px;padding:0 11px;border-radius:12px;border:1px solid var(--r-line2);background:var(--r-card);color:var(--r-ink);font-family:inherit;font-size:.88rem;font-weight:800;font-variant-numeric:tabular-nums;text-align:right;outline:none;}',
    '#myReport .myr-fi input:focus{border-color:#0A5FCB;box-shadow:0 0 0 3px rgba(10,95,203,.16);}',
    'html:root[data-theme="dark"] body #myReport .myr-fi input:focus{border-color:#5FA8FF;box-shadow:0 0 0 3px rgba(95,176,255,.22);}',
    '#myReport .myr-fu{flex:0 0 auto;font-size:.68rem;font-weight:800;color:var(--r-dim);}',
    '#myReport .myr-quick{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;}',
    '#myReport .myr-quick button{position:relative;min-height:34px;padding:5px 11px;border-radius:999px;border:1px solid var(--r-line2);background:var(--r-card);color:var(--r-ink);font-family:inherit;font-size:.66rem;font-weight:800;cursor:pointer;}',
    '#myReport .myr-quick button::after{content:"";position:absolute;inset:-5px 0;}',
    '#myReport .myr-types{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;}',
    '#myReport .myr-type{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:48px;padding:5px 2px;border-radius:12px;border:1px solid var(--r-line2);background:var(--r-card);color:var(--r-ink);font-family:inherit;cursor:pointer;}',
    '#myReport .myr-type b{font-size:.78rem;font-weight:900;line-height:1.15;letter-spacing:-.03em;}',
    '#myReport .myr-type small{font-size:.54rem;font-weight:600;color:var(--r-dim);line-height:1.2;}',
    '#myReport .myr-type.is-sel{background:#0A5FCB;border-color:#0A5FCB;color:#FFFFFF;}',
    'html:root[data-theme="dark"] body #myReport .myr-type.is-sel{background:#2A6FD6;border-color:#2A6FD6;color:#FFFFFF;}',
    '#myReport .myr-type.is-sel small{color:#E4EEFF;}',
    '#myReport .myr-seg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;}',
    '#myReport .myr-seg button{min-height:44px;border-radius:12px;border:1px solid var(--r-line2);background:var(--r-card);color:var(--r-ink);font-family:inherit;font-size:.72rem;font-weight:800;cursor:pointer;}',
    '#myReport .myr-seg button.is-on{background:#0A5FCB;border-color:#0A5FCB;color:#FFFFFF;}',
    'html:root[data-theme="dark"] body #myReport .myr-seg button.is-on{background:#2A6FD6;border-color:#2A6FD6;}',
    '#myReport .myr-form-acts{display:flex;gap:6px;margin-top:11px;}',
    '#myReport .myr-save{flex:1 1 auto;min-height:46px;border:0;border-radius:13px;background:#0A5FCB;color:#FFFFFF;font-family:inherit;font-size:.82rem;font-weight:900;cursor:pointer;letter-spacing:-.02em;box-shadow:0 6px 16px rgba(10,95,203,.24);}',
    'html:root[data-theme="dark"] body #myReport .myr-save{background:#2A6FD6;}',
    '#myReport .myr-save:active{transform:scale(.99);}',
    '#myReport .myr-cancel{flex:0 0 auto;min-height:46px;padding:0 14px;border:1px solid var(--r-line2);border-radius:13px;background:var(--r-card);color:var(--r-dim);font-family:inherit;font-size:.78rem;font-weight:800;cursor:pointer;}',
    '#myReport .myr-form-msg{margin:6px 0 0;font-size:.66rem;font-weight:700;line-height:1.4;color:var(--r-red);}',
    '#myReport .myr-form-msg:empty{display:none;}',

    /* 안내 · 카톡 공유 */
    '#myReport .myr-foot{margin:9px 0 0;font-size:.6rem;font-weight:500;color:var(--r-dim);line-height:1.52;word-break:keep-all;}',
    '#myReport .myr-share{margin-top:9px;}',
    '#myReport .myr-kbtn{display:flex !important;align-items:center;justify-content:center;gap:7px;width:100%;min-height:48px;padding:12px 14px !important;border-radius:14px !important;font-family:inherit;font-size:.9rem !important;letter-spacing:-.02em;cursor:pointer;}',
    '#myReport .myr-kbtn svg.ic.kk-ic{width:18px !important;height:18px !important;}',
    '#myReport .myr-sharemsg{display:block;margin:6px 0 0;min-height:0;text-align:center;font-size:.67rem;font-weight:700;line-height:1.4;}',
    'html:root[data-theme="light"] body #myReport .myr-sharemsg{color:#0B7A45;}',
    'html:root[data-theme="dark"] body #myReport .myr-sharemsg{color:#5FD3A4;}'
  ].join('\n');

  function injectCss() {
    var el = $('sg5V504Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V504Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== 'v504') { el.textContent = CSS; el.setAttribute('data-v', 'v504'); }
  }

  /* ── 카드 DOM ────────────────────────────────────────────────────────── */
  function typeButtonsHtml() {
    return TYPES.map(function (t) {
      var priceTxt = (t.price / 100000000).toFixed(2).replace(/0$/, '').replace(/\.$/, '') + '억';
      if (t.key === '84') priceTxt = '6.28억';
      return '<button type="button" class="myr-type" data-key="' + t.key + '" data-price="' + t.price + '" aria-pressed="false">' +
        '<b>' + t.key + '</b><small>' + priceTxt + '</small></button>';
    }).join('');
  }

  function cardHtml() {
    return '' +
      '<div class="myr-top">' +
        '<div class="myr-top-l">' +
          '<span class="myr-k"><svg class="ic" aria-hidden="true" focusable="false"><use href="#i-v504-report"></use></svg>MY 서금사5 · 내 집 리포트</span>' +
          '<h2 class="myr-title" id="myrTitle">내 집 리포트</h2>' +
        '</div>' +
        '<span class="myr-pill" id="myrPill">84타입 예시</span>' +
      '</div>' +
      '<p class="myr-sub" id="myrSub">—</p>' +

      '<button type="button" class="myr-hero" id="myrHero" data-myr="0" data-myr-open="0" aria-expanded="false" aria-controls="myrDetail">' +
        '<span class="myr-hero-t"><i class="myr-no" aria-hidden="true">1</i><span id="myrHeroK">예상 분담금</span></span>' +
        '<b class="myr-hero-v" id="myrPay">—</b>' +
        '<span class="myr-hero-s" id="myrPaySub">—</span>' +
        '<span class="myr-chev" aria-hidden="true">›</span>' +
      '</button>' +

      '<div class="myr-grid" role="group" aria-label="이주비·잔금대출·안전마진·취득세 요약">' +
        '<button type="button" class="myr-t myr-t-2" data-myr="1" data-myr-open="1" aria-expanded="false" aria-controls="myrDetail">' +
          '<span class="myr-t-k"><i class="myr-no" aria-hidden="true">2</i>이주비 한도</span>' +
          '<b class="myr-t-v" id="myrLoan">—</b>' +
          '<span class="myr-t-s" id="myrLoanSub">—</span>' +
        '</button>' +
        '<button type="button" class="myr-t myr-t-3" data-myr="2" data-myr-open="2" aria-expanded="false" aria-controls="myrDetail">' +
          '<span class="myr-t-k"><i class="myr-no" aria-hidden="true">3</i>잔금대출 월 상환</span>' +
          '<b class="myr-t-v" id="myrDsrPay">—</b>' +
          '<span class="myr-t-s" id="myrDsrSub">—</span>' +
        '</button>' +
        '<button type="button" class="myr-t myr-t-4" data-myr="3" data-myr-open="3" aria-expanded="false" aria-controls="myrDetail">' +
          '<span class="myr-t-k"><i class="myr-no" aria-hidden="true">4</i>예상 안전마진</span>' +
          '<b class="myr-t-v" id="myrMargin">—</b>' +
          '<span class="myr-t-s" id="myrMarginSub">—</span>' +
        '</button>' +
        '<button type="button" class="myr-t myr-t-5" data-myr="4" data-myr-open="4" aria-expanded="false" aria-controls="myrDetail">' +
          '<span class="myr-t-k"><i class="myr-no" aria-hidden="true">5</i>예상 취득세</span>' +
          '<b class="myr-t-v" id="myrTax">—</b>' +
          '<span class="myr-t-s" id="myrTaxSub">—</span>' +
        '</button>' +
      '</div>' +

      '<div class="myr-detail" id="myrDetail" role="region" aria-label="선택한 지표 상세" hidden></div>' +

      '<div class="myr-editrow">' +
        '<button type="button" class="myr-editbtn" id="myrEditBtn" aria-expanded="false" aria-controls="myrForm">' +
          '<svg class="ic" aria-hidden="true" focusable="false"><use href="#i-settings"></use></svg>' +
          '<span id="myrEditTxt">내 조건 입력하고 내 숫자로 보기</span>' +
        '</button>' +
        '<p class="myr-saved" id="myrSaved" role="status" aria-live="polite"></p>' +
      '</div>' +

      '<form class="myr-form" id="myrForm" novalidate hidden>' +
        '<b class="myr-form-t">내 조건 입력</b>' +
        '<p class="myr-form-s">한 번만 넣으면 ①~⑤ 지표와 계산기가 같은 값으로 맞춰집니다. 이 기기에만 저장되고 서버로 보내지 않아요.</p>' +
        '<label class="myr-fl" for="myrRight">감정평가액 (권리가액)</label>' +
        '<div class="myr-fi">' +
          '<input id="myrRight" type="text" inputmode="numeric" autocomplete="off" placeholder="예) 200,000,000" aria-describedby="myrFormMsg" />' +
          '<span class="myr-fu">원</span>' +
        '</div>' +
        '<div class="myr-quick" role="group" aria-label="권리가액 빠른 선택">' +
          '<button type="button" data-rv="100000000">1억</button>' +
          '<button type="button" data-rv="150000000">1.5억</button>' +
          '<button type="button" data-rv="200000000">2억</button>' +
          '<button type="button" data-rv="300000000">3억</button>' +
          '<button type="button" data-rv="400000000">4억</button>' +
        '</div>' +
        '<span class="myr-fl" id="myrTypesLabel">희망 평형 <em>분담금 계산기와 같은 7개 타입</em></span>' +
        '<div class="myr-types" id="myrTypes" role="group" aria-labelledby="myrTypesLabel">' + typeButtonsHtml() + '</div>' +
        '<span class="myr-fl" id="myrHousesLabel">보유 주택 수 <em>이주비 LTV 기준</em></span>' +
        '<div class="myr-seg" id="myrHouses" role="group" aria-labelledby="myrHousesLabel">' +
          '<button type="button" data-h="1">1주택</button>' +
          '<button type="button" data-h="2">2주택</button>' +
          '<button type="button" data-h="3">3주택 이상</button>' +
        '</div>' +
        '<label class="myr-fl" for="myrIncome">연소득 (세전) <em>DSR 참고용</em></label>' +
        '<div class="myr-fi">' +
          '<input id="myrIncome" type="text" inputmode="numeric" autocomplete="off" placeholder="예) 6,000" />' +
          '<span class="myr-fu">만 원</span>' +
        '</div>' +
        '<div class="myr-form-acts">' +
          '<button type="submit" class="myr-save" id="myrSaveBtn">저장하고 내 숫자 보기</button>' +
          '<button type="button" class="myr-cancel" id="myrCancelBtn">취소</button>' +
        '</div>' +
        '<p class="myr-form-msg" id="myrFormMsg" role="status" aria-live="polite"></p>' +
      '</form>' +

      '<p class="myr-foot">※ 분담금·이주비·잔금대출 DSR·안전마진·취득세 계산기와 같은 기준의 <b>추정·참고치</b>입니다. 확정 금액은 관리처분계획(안)·개별 통지서와 조합·금융기관 조건에 따릅니다. 입력값은 이 기기에만 저장됩니다.</p>' +

      '<div class="myr-share">' +
        '<button type="button" class="copy-btn kk-btn myr-kbtn" id="myrShareBtn">' +
          '<svg class="ic kk-ic" aria-hidden="true" focusable="false"><use href="#i-kakao"></use></svg>카톡으로 공유' +
        '</button>' +
        '<span class="copy-msg myr-sharemsg" id="myrShareMsg" role="status" aria-live="polite"></span>' +
      '</div>';
  }

  function buildCard() {
    var sec = $('myReport');
    if (sec) return sec;
    sec = D.createElement('section');
    sec.className = 'section myr';
    sec.id = 'myReport';
    sec.setAttribute('aria-labelledby', 'myrTitle');
    sec.setAttribute('data-group', 'home');
    sec.innerHTML = cardHtml();
    wireCard(sec);
    return sec;
  }

  /* ── 자리 잡기 — `MY 서금사5`(홈 첫 화면) 맨 위, 속보 띠 바로 아래 ───────── */
  function ensureMounted() {
    var pane = $('pane-home');
    if (!pane) return;
    var sec = buildCard();
    var host = $('sg5HomeTop');
    if (host) {
      var mc = $('sg5MasterCard');
      if (mc && mc.parentNode === host) {
        if (sec.parentNode !== host || sec.nextElementSibling !== mc) host.insertBefore(sec, mc);
        return;
      }
      var tick = $('sg5TopTickerSlot');
      if (tick && tick.parentNode === host) {
        if (sec.parentNode !== host || sec.previousElementSibling !== tick) host.insertBefore(sec, tick.nextSibling);
        return;
      }
      if (sec.parentNode !== host) host.insertBefore(sec, host.firstChild);
      return;
    }
    if (sec.parentNode !== pane) pane.insertBefore(sec, pane.firstElementChild);
  }

  /* ── 화면 반영 ───────────────────────────────────────────────────────── */
  function render() {
    ensureMounted();
    var sec = $('myReport');
    if (!sec || !state) return;
    var c = compute(state);
    var sm = c.sm;

    var pill = $('myrPill');
    if (pill) pill.textContent = state.saved ? (c.type.name + ' · ' + housesText(c.houses)) : (c.type.name + ' 예시');

    var sub = $('myrSub');
    if (sub) {
      var base = '권리가액 ' + eokText(c.asset) + ' · ' + c.type.name + ' (' + c.py + '평) · ' + housesText(c.houses) +
        ' · 연소득 ' + (c.income > 0 ? eokText(c.income) : '미입력');
      sub.innerHTML = state.saved ? esc(base) : esc(base) + ' <em>— 예시 값이에요</em>';
    }

    /* ① 예상 분담금 / 환급금 */
    var heroK = $('myrHeroK'), payEl = $('myrPay'), paySub = $('myrPaySub');
    if (heroK) heroK.textContent = c.refundMan > 0 ? '예상 환급금' : '예상 분담금';
    if (payEl) {
      payEl.textContent = wonText((c.refundMan > 0 ? c.refundMan : c.payMan) * 10000);
      payEl.classList.toggle('is-refund', c.refundMan > 0);
    }
    if (paySub) {
      if (c.refundMan > 0) paySub.textContent = '권리가액 ' + eokText(c.asset) + ' − 분양가 ' + eokText(c.price) + ' · 환급 예상';
      else if (c.payMan === 0) paySub.textContent = '권리가액과 분양가가 같아 추가 부담이 없어요';
      else paySub.textContent = '분양가 ' + eokText(c.price) + ' − 권리가액 ' + eokText(c.asset) + ' (비례율 100%)';
    }

    /* ② 이주비 한도 · 이자 */
    var loanEl = $('myrLoan'), loanSub = $('myrLoanSub');
    if (loanEl) loanEl.textContent = wonText(c.limitMan * 10000);
    if (loanSub) {
      var intTxt = c.intMan > 0 ? ('이자 약 ' + eokText(c.intMan * 10000) + ' 원') : '이자 없음';
      loanSub.textContent = intTxt + ' · LTV ' + Math.round(c.ltv * 100) + '%';
      loanSub.classList.remove('is-warn');
    }

    /* ③ 잔금대출 월 상환 · DSR */
    var dsrPay = $('myrDsrPay'), dsrSub = $('myrDsrSub');
    if (dsrPay) dsrPay.textContent = c.P > 0 ? ('월 약 ' + eokText(c.monthly) + ' 원') : '0원';
    if (dsrSub) {
      if (c.P <= 0) dsrSub.textContent = '분담금 없음 · 대출 불필요';
      else if (c.dsr == null) dsrSub.textContent = 'DSR — · 연소득을 넣으면 계산';
      else dsrSub.textContent = 'DSR ' + c.dsr.toFixed(1) + '% · ' + c.dsrLabel;
      dsrSub.classList.toggle('is-warn', !!(c.dsr != null && c.dsr > 40));
    }

    /* ④ 예상 안전마진 */
    var mEl = $('myrMargin'), mSub = $('myrMarginSub');
    if (mEl) {
      mEl.textContent = sm.ok ? signedWon(sm.margin) : '—';
      mEl.style.color = sm.ok && sm.margin >= 0 ? 'var(--r-green)' : (sm.ok ? 'var(--r-red)' : '');
    }
    if (mSub) {
      if (!sm.ok) mSub.textContent = '비교 자료 없음';
      else mSub.textContent = '대장 단지 대비 ' + (sm.rate >= 0 ? '+' : '') + sm.rate.toFixed(1) + '%' + (sm.estimated ? ' · 평당 환산' : '');
    }

    /* ⑤ 예상 취득세 참고치 */
    var taxEl = $('myrTax'), taxSub = $('myrTaxSub');
    if (taxEl) taxEl.textContent = wonText(c.taxMan * 10000);
    if (taxSub) taxSub.textContent = '분양가 × ' + (c.taxRate * 100).toFixed(2) + '% 참고';

    /* 수정 버튼 글자 */
    var editTxt = $('myrEditTxt');
    if (editTxt) editTxt.textContent = state.saved ? '내 조건 수정' : '내 조건 입력하고 내 숫자로 보기';

    /* 펼친 상세가 있으면 새 숫자로 다시 그린다 */
    if (openIdx != null) paintDetail(openIdx, c);
  }

  /* ── 상세 펼침 ───────────────────────────────────────────────────────── */
  function row(k, v, cls) {
    return '<div class="myr-d-row' + (cls ? ' ' + cls : '') + '"><span>' + k + '</span><b>' + v + '</b></div>';
  }
  function linkBtns(list) {
    return '<div class="myr-d-links">' + list.map(function (l) {
      return '<button type="button" class="myr-d-go" data-go="' + l.go + '">' + esc(l.label) + '</button>';
    }).join('') + '</div>';
  }
  function exactWon(n) { return Math.round(n).toLocaleString('ko-KR') + '원'; }

  function detailHtml(idx, c) {
    var sm = c.sm;
    if (idx === 0) {
      var rows = '';
      rows += row('희망 평형 · 분양가', esc(c.type.name + ' (' + c.py + '평) · ' + eokText(c.price) + ' 원'));
      rows += row('권리가액 (감정평가액 × 비례율 100%)', esc(eokText(c.asset) + ' 원'));
      rows += c.refundMan > 0
        ? row('예상 환급금', esc(wonText(c.refundMan * 10000)), 'is-gain')
        : row('예상 분담금', esc(wonText(c.payMan * 10000)), 'is-hl');
      if (c.payMan > 0) {
        rows += row('비례율 110% 정상화 목표 시', esc(wonText(c.optPayMan * 10000)) + (c.optSaveMan > 0 ? ' <span>(' + esc(eokText(c.optSaveMan * 10000)) + ' 절감)</span>' : ''));
      }
      rows += row('권리가액 비중', c.price ? (c.asset / c.price * 100).toFixed(1) + '%' : '—');
      return '<div class="myr-d-h"><b>① 예상 분담금 · 환급금</b><button type="button" class="myr-d-x" data-myr-close aria-label="상세 닫기">✕</button></div>' +
        '<div class="myr-d-rows">' + rows + '</div>' +
        '<p class="myr-d-note">분담금 = 분양가 − 권리가액(감정평가액 × 비례율 100%). 분담금 계산기의 <b>기준 시나리오</b>와 같은 값입니다. 59·84타입은 2025년 2월 분양신청 통지 기준, 99·116·127·95T·103T는 참고 추정가입니다. 확정 분담금은 관리처분계획(안)·개별 통지서로 정해집니다.</p>' +
        linkBtns([{ go: 'calc', label: '분담금 계산기에서 자세히 ›' }]);
    }
    if (idx === 1) {
      var ltvPct = Math.round(c.ltv * 100);
      var r2 = '';
      r2 += row('이주비 대출 한도', esc(wonText(c.limitMan * 10000)), 'is-hl');
      r2 += row('LTV', ltvPct + '% (' + esc(housesText(c.houses)) + ' 기준)');
      r2 += row('실제 활용액 (한도·분담금 중 작은 값)', esc(wonText(c.useMan * 10000)));
      r2 += row('예상 이자 (' + LOAN_MONTHS + '개월)', esc(wonText(c.intMan * 10000)), 'is-hl');
      r2 += row('월 이자 (단리)', exactWon(c.monthInt));
      return '<div class="myr-d-h"><b>② 이주비 한도 · 예상 이자</b><button type="button" class="myr-d-x" data-myr-close aria-label="상세 닫기">✕</button></div>' +
        '<div class="myr-d-rows">' + r2 + '</div>' +
        '<p class="myr-d-note">한도 = 감정평가액 × LTV(이주비 한도 계산기와 같은 보유 주택 수 기본값 — 1주택 50% · 2주택 40% · 3주택 이상 30%). 실제로는 분담금 범위 안에서만 쓰므로 이자는 <b>활용액 × 연 ' + LOAN_RATE + '% × ' + LOAN_MONTHS + '개월 ÷ 12</b> 단리로 계산했습니다(이주비·자금계획과 같은 산식 · 원금 일시상환). 무이자 조건이면 이자는 0원입니다. 이주비 한도 계산기에 보이는 ‘월 이자·기간 총 이자’는 한도 전액 기준이라, 분담금이 한도보다 작으면 이 리포트의 예상 이자가 더 적게 나옵니다. 저장하면 이주비 한도 계산기(보유 주택 수)와 이주비·자금계획의 LTV 칩(40~60%)도 같은 비율로 맞춰집니다(3주택 이상 30%는 자금계획에 칩이 없어 그 화면에서 직접 내려야 합니다). 실제 한도·금리·기간은 조합·금융기관 협약과 관리처분계획에 따릅니다.</p>' +
        linkBtns([{ go: 'fundPlan', label: '이주비·자금계획 ›' }, { go: 'moveLoanCalc', label: '이주비 한도 계산기 ›' }]);
    }
    if (idx === 2) {
      var r3 = '';
      if (c.P <= 0) {
        r3 += row('잔금대출 금액', '0원');
        r3 += row('예상 DSR', '—');
        r3 += row('안내', '분담금이 없어 잔금대출이 필요 없습니다');
        return '<div class="myr-d-h"><b>③ 입주 시 잔금대출 월 상환액 · DSR</b><button type="button" class="myr-d-x" data-myr-close aria-label="상세 닫기">✕</button></div>' +
          '<div class="myr-d-rows">' + r3 + '</div>' +
          '<p class="myr-d-note">권리가액이 분양가보다 많아 환급받는 구조이면 입주 때 잔금대출이 필요하지 않습니다.</p>' +
          linkBtns([{ go: 'loanDsrCalc', label: '잔금대출·DSR 계산기 ›' }]);
      }
      r3 += row('잔금대출 금액 (예상 분담금 기준)', esc(wonText(c.P)), 'is-hl');
      r3 += row('조건', '연 ' + DSR_RATE.toFixed(1) + '% · ' + DSR_YEARS + '년 · 원리금균등');
      r3 += row('매달 갚는 돈', exactWon(c.monthly), 'is-hl');
      r3 += row('총 이자', esc(wonText(c.totalInt)));
      r3 += row('1년 원리금', esc(wonText(c.year1)));
      r3 += row('예상 DSR', c.dsr == null ? '— (연소득 입력 필요)' : (c.dsr.toFixed(1) + '% · ' + c.dsrLabel), c.dsr != null && c.dsr > 40 ? '' : 'is-gain');
      r3 += row('은행권 40% 기준 대출 한도', c.limit40 > 0 ? esc(wonText(c.limit40)) : '—');
      return '<div class="myr-d-h"><b>③ 입주 시 잔금대출 월 상환액 · DSR</b><button type="button" class="myr-d-x" data-myr-close aria-label="상세 닫기">✕</button></div>' +
        '<div class="myr-d-rows">' + r3 + '</div>' +
        '<p class="myr-d-note">DSR = (새 대출 1년차 원리금 + 기존 연 대출 원리금) ÷ 연소득. 잔금대출 금액은 분담금 계산기의 예상 분담금을 그대로 불러온 값(잔금대출·DSR 계산기의 <b>계산기 결과 불러오기</b>와 같음)이고, 기존 대출 원리금은 0원으로 봤습니다. 스트레스 DSR·개인 신용·기존 부채에 따라 실제 한도와 다를 수 있습니다.</p>' +
        linkBtns([{ go: 'loanDsrCalc', label: '잔금대출·DSR 계산기 ›' }]);
    }
    if (idx === 3) {
      var r4 = '';
      if (!sm.ok) {
        return '<div class="myr-d-h"><b>④ 인근 대장 단지 대비 예상 안전마진</b><button type="button" class="myr-d-x" data-myr-close aria-label="상세 닫기">✕</button></div>' +
          '<p class="myr-d-note">안전마진 비교 자료를 불러오지 못했습니다.</p>' +
          linkBtns([{ go: 'safetyMargin', label: '안전마진 계산기 ›' }]);
      }
      r4 += row('비교 단지', esc(sm.compName + ' (' + sm.compHouseholds + ' · ' + sm.compBuilt + ' · ' + sm.compArea + ')'));
      r4 += row('시세 기준', esc(sm.periodName + ' 실거래 ' + eokText(sm.compPrice) + ' 원') + ' <span>(평당 ' + Math.round(sm.compPerPy / 10000).toLocaleString('ko-KR') + '만)</span>');
      r4 += row('내 취득원가 (조합원 분양가)', esc(eokText(c.price) + ' 원') + ' <span>(' + c.py + '평 · 평당 ' + Math.round(sm.myPerPy / 10000).toLocaleString('ko-KR') + '만)</span>');
      r4 += row('예상 안전마진', esc(signedWon(sm.margin)), sm.margin >= 0 ? 'is-gain' : '');
      r4 += row('취득가 대비', (sm.rate >= 0 ? '+' : '') + sm.rate.toFixed(1) + '% · 평당 ' + (sm.diffPerPy >= 0 ? '+' : '') + sm.diffPerPy.toLocaleString('ko-KR') + '만 차이');
      if (sm.recent) r4 += row('참고 · 최근 실거래', esc(eokText(sm.recent.price) + ' 원' + (sm.recent.date ? ' (' + sm.recent.date + ')' : '')));
      if (sm.maxPeriod) r4 += row('참고 · 기간 최고', esc(eokText(sm.maxPeriod.price) + ' 원'));
      var note4 = sm.estimated
        ? (c.type.name + '은(는) 안전마진 계산기의 비교 데이터가 없어, 래미안포레스티지 84㎡ 1년 평균 평당가(' + Math.round(sm.compPerPy / 10000).toLocaleString('ko-KR') + '만 원) × ' + c.py + '평으로 환산한 <b>참고 추정치</b>입니다. ')
        : '';
      note4 += '안전마진 = 비교 단지 실거래 시세 − 내 취득원가(조합원 분양가 + 프리미엄). 조합원은 프리미엄이 0원이고, 입주권을 매수하면 프리미엄만큼 안전마진이 줄어듭니다. 시세는 국토교통부 실거래가 공개시스템 신고 자료(2026.11 확인) 기준이며, 안전마진 계산기의 기본 기준(래미안포레스티지 · 1년 평균)과 같은 값입니다.';
      return '<div class="myr-d-h"><b>④ 인근 대장 단지 대비 예상 안전마진</b><button type="button" class="myr-d-x" data-myr-close aria-label="상세 닫기">✕</button></div>' +
        '<div class="myr-d-rows">' + r4 + '</div>' +
        '<p class="myr-d-note">' + note4 + '</p>' +
        linkBtns([{ go: 'safetyMargin', label: '안전마진 계산기에서 프리미엄 넣어 보기 ›' }]);
    }
    /* ⑤ 취득세 */
    var r5 = '';
    r5 += row('과세표준 참고 (분양가)', esc(eokText(c.price) + ' 원'));
    r5 += row('취득세 본세 2.8%', exactWon(c.taxBaseMan * 10000));
    r5 += row('지방교육세 0.16%', exactWon(c.taxEduMan * 10000));
    r5 += row('농어촌특별세 0.2%', c.small ? '0원 (전용 85㎡ 이하 면제)' : exactWon(c.taxRuralMan * 10000));
    r5 += row('합계', esc(wonText(c.taxMan * 10000)) + ' (' + (c.taxRate * 100).toFixed(2) + '%)', 'is-hl');
    var note5 = (c.small ? '전용 85㎡ 이하(59·84타입)는 농어촌특별세가 붙지 않아 2.96%입니다. '
      : '전용 85㎡ 초과(99·116·127·95T·103T)는 농어촌특별세 0.2%가 더해져 3.16%입니다. ') +
      '2023년 1월 1일 이후 관리처분계획 인가 구역은 분양가가 아니라 <b>건축비 안분액</b>이 과세표준이라 실제 고지액이 더 낮을 수 있습니다. 정비구역 지정 고시일 이전부터 1세대 1주택인 조합원은 전용 60㎡ 이하 75% · 60~85㎡ 50% 감면 대상일 수 있으니 조합·구청에 확인하세요. ' +
      (c.houses >= 2 ? '2주택 이상(특히 3주택 이상)은 취득세 중과세율·감면 요건이 달라질 수 있어 세무사·구청 확인이 필요합니다. ' : '') +
      '입주권을 매수하는 경우의 멸실 전·후 취득세는 입주권 세금 계산기에서 확인하세요. 이 금액은 이주비·자금계획의 취득세 참고치와 같은 값입니다.';
    return '<div class="myr-d-h"><b>⑤ 예상 취득세 참고치</b><button type="button" class="myr-d-x" data-myr-close aria-label="상세 닫기">✕</button></div>' +
      '<div class="myr-d-rows">' + r5 + '</div>' +
      '<p class="myr-d-note">' + note5 + '</p>' +
      linkBtns([{ go: 'taxCalc', label: '입주권 세금 계산기 ›' }, { go: 'fundPlan', label: '이주비·자금계획 ›' }]);
  }

  function paintDetail(idx, c) {
    var box = $('myrDetail');
    if (!box) return;
    if (idx == null) { box.hidden = true; box.innerHTML = ''; return; }
    box.innerHTML = detailHtml(idx, c || compute(state));
    box.hidden = false;
    var sec = $('myReport');
    if (sec) {
      var btns = sec.querySelectorAll('[data-myr]');
      for (var i = 0; i < btns.length; i++) {
        var on = btns[i].getAttribute('data-myr') === String(idx);
        btns[i].setAttribute('aria-expanded', on ? 'true' : 'false');
      }
    }
  }

  function toggleDetail(idx) {
    openIdx = (openIdx === idx) ? null : idx;
    paintDetail(openIdx);
  }

  /* ── 입력 폼 ─────────────────────────────────────────────────────────── */
  function fmtInput(el) {
    var d = String(el.value || '').replace(/[^0-9]/g, '');
    el.value = d ? Number(d).toLocaleString('ko-KR') : '';
  }

  function fillForm() {
    var sec = $('myReport');
    if (!sec || !state) return;
    var rIn = $('myrRight'), iIn = $('myrIncome');
    if (rIn) rIn.value = Number(state.right).toLocaleString('ko-KR');
    if (iIn) iIn.value = state.income > 0 ? Math.round(state.income / 10000).toLocaleString('ko-KR') : '';
    var types = sec.querySelectorAll('.myr-type');
    for (var i = 0; i < types.length; i++) {
      var on = types[i].getAttribute('data-key') === state.key;
      types[i].classList.toggle('is-sel', on);
      types[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var hs = sec.querySelectorAll('#myrHouses button');
    for (var j = 0; j < hs.length; j++) {
      var hon = Number(hs[j].getAttribute('data-h')) === (state.houses >= 3 ? 3 : (state.houses === 2 ? 2 : 1));
      hs[j].classList.toggle('is-on', hon);
      hs[j].setAttribute('aria-pressed', hon ? 'true' : 'false');
    }
    var msg = $('myrFormMsg');
    if (msg) msg.textContent = '';
  }

  function setFormOpen(open) {
    var form = $('myrForm'), btn = $('myrEditBtn');
    if (!form || !btn) return;
    form.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      fillForm();
      var rIn = $('myrRight');
      if (rIn) { try { rIn.focus({ preventScroll: true }); rIn.select && rIn.select(); } catch (e2) {} }
      /* 폼 맨 위가 헤더 아래에 오도록 직접 스크롤 (sticky 헤더~72px + 여유) */
      try {
        var fr = form.getBoundingClientRect();
        var y = Math.max(0, (W.pageYOffset || 0) + fr.top - 88);
        try { W.scrollTo({ top: y, behavior: 'smooth' }); } catch (e3) { W.scrollTo(0, y); }
      } catch (e4) {}
    }
  }

  /* 분담금 계산기(감정평가액·평형)에 같은 값을 넣는다.
     비활성 탭의 계산기는 지연 마운트(v289)로 문서에서 떼어 둔 상태라 class-only 선택자
     (.type-tab)로는 찾지 못한다 — #calc 를 포함한 선택자로 찾아 직접 맞춘다. */
  function applyToCalculators(type) {
    try { if (typeof W.setAsset === 'function') W.setAsset(state.right); } catch (e0) {}
    try {
      var tab = D.querySelector('#calc .type-tab[data-price="' + type.price + '"]');
      if (tab) {
        var tabs = D.querySelectorAll('#calc .type-tab');
        for (var i = 0; i < tabs.length; i++) tabs[i].classList.toggle('active', tabs[i] === tab);
        if (typeof W.selectType === 'function') W.selectType(tab);
      }
    } catch (e1) {}
    /* 기존 '내 조건' 파이프라인(v330)으로 이주비·세금(취득·양도)·1+1·MY BOX에도 같은 권리가액·평형을 밀어 넣는다 */
    try { if (W.SG5V330 && typeof W.SG5V330.set === 'function') W.SG5V330.set(state.right, String(type.price)); } catch (e2) {}
    /* 보유 주택 수 → 이주비 한도 계산기의 기본 LTV(1주택 50% · 2주택 40% · 3주택 이상 30%) */
    try {
      var mh = D.querySelector('#moveLoanCalc [data-houses="' + (state.houses >= 3 ? 3 : state.houses) + '"]');
      if (mh && !mh.classList.contains('on')) mh.click();
    } catch (e3) {}
    /* 안전마진 계산기 평형 칩(59·84·99 만) — 비활성 탭에서도 찾도록 #smTypes 로 */
    try {
      if (/^(59|84|99)$/.test(state.key)) {
        var smb = D.querySelector('#smTypes .sm-type-btn[data-type="' + state.key + '"]');
        if (smb && !smb.classList.contains('is-active')) smb.click();
      }
    } catch (e4) {}
    /* 이주비·자금계획의 LTV 칩(40·50·60%)도 같은 비율로 — 3주택 이상(30%)은 칩이 없어 40% 이상으로 남는다 */
    try {
      var ltv = LTV_BY_HOUSES[state.houses === 2 ? 2 : (state.houses >= 3 ? 3 : 1)];
      var fpc = D.querySelector('#fundPlan .fp-seg [data-ltv="' + String(ltv) + '"]');
      if (fpc && !fpc.classList.contains('active')) fpc.click();
    } catch (e5) {}
  }

  function saveFromForm() {
    var sec = $('myReport');
    if (!sec) return false;
    var rIn = $('myrRight'), iIn = $('myrIncome'), msg = $('myrFormMsg');
    var right = parseInt(String(rIn ? rIn.value : '').replace(/[^0-9]/g, ''), 10) || 0;
    if (right < 1000000) {
      if (msg) msg.textContent = '권리가액을 100만 원 이상 숫자로 입력해 주세요. (예: 200,000,000)';
      if (rIn) { try { rIn.focus(); } catch (e) {} }
      return false;
    }
    var selT = sec.querySelector('.myr-type.is-sel');
    var key = selT ? selT.getAttribute('data-key') : state.key;
    var type = TMAP[key] || TMAP[DEF_KEY];
    var selH = sec.querySelector('#myrHouses button.is-on');
    var houses = selH ? (Number(selH.getAttribute('data-h')) || 1) : state.houses;
    var incMan = parseInt(String(iIn ? iIn.value : '').replace(/[^0-9]/g, ''), 10);
    if (!isFinite(incMan) || incMan < 0) incMan = 0;
    if (incMan > 1000000) incMan = 1000000;           /* 최대 100억 원 */
    var income = incMan * 10000;
    var ts = Date.now();
    state = {
      right: right, key: key, houses: houses, income: income,
      ts: ts, saved: true, housesGiven: true, incomeGiven: true
    };
    try {
      localStorage.setItem(REPORT_KEY, JSON.stringify({ right: right, price: type.price, houses: houses, income: income, ts: ts }));
      localStorage.setItem(MY_KEY, JSON.stringify({ right: right, price: String(type.price), ts: ts }));
    } catch (e) {}
    if (msg) msg.textContent = '';
    setFormOpen(false);
    /* 기존 계산기·MY BOX·홈 마스터 카드도 같은 값으로 */
    applyToCalculators(type);
    try { if (typeof W.rvPaintMy === 'function') W.rvPaintMy(); } catch (e2) {}
    try { if (typeof W.sg5HomeRefresh === 'function') W.sg5HomeRefresh(); } catch (e3) {}
    render();
    var savedEl = $('myrSaved');
    if (savedEl) {
      savedEl.textContent = '저장했어요 — 홈·계산기에도 같은 조건이 적용됩니다.';
      savedEl.classList.add('show');
      clearTimeout(savedEl.__t);
      savedEl.__t = setTimeout(function () { savedEl.classList.remove('show'); }, 3200);
    }
    return true;
  }

  /* ── 카톡 공유 (SG5Share — 기존 카드 규칙 그대로) ─────────────────────── */
  function shareMyReport(btn) {
    if (!W.SG5Share || typeof W.SG5Share.share !== 'function') return;
    var c = compute(state);
    var sm = c.sm;
    var msg = $('myrShareMsg');
    var pct = Math.round(c.ltv * 100);
    var payV = c.refundMan > 0 ? ('환급 ' + wonText(c.refundMan * 10000)) : wonText(c.payMan * 10000);
    var rows = [
      { k: '권리가액 (감정평가액)', v: wonText(c.asset) + ' · ' + c.type.name + ' (' + c.py + '평)' },
      { k: '① 예상 분담금', v: payV },
      { k: '② 이주비 한도 · 예상 이자', v: wonText(c.limitMan * 10000) + ' · ' + (c.intMan > 0 ? ('이자 약 ' + wonText(c.intMan * 10000)) : '이자 없음') + ' (LTV ' + pct + '%)' },
      { k: '③ 잔금대출 월 상환액 · DSR', v: c.P > 0 ? ('월 약 ' + wonText(c.monthly) + ' · DSR ' + (c.dsr == null ? '—' : c.dsr.toFixed(1) + '% (' + c.dsrLabel + ')')) : '잔금대출 없음 (분담금 0원)' },
      { k: '④ 예상 안전마진 (대장 단지 대비)', v: sm.ok ? (signedWon(sm.margin) + ' (' + (sm.rate >= 0 ? '+' : '') + sm.rate.toFixed(1) + '%' + (sm.estimated ? ' · 평당 환산' : '') + ')') : '—' },
      { k: '⑤ 예상 취득세 참고치', v: wonText(c.taxMan * 10000) + ' (분양가 × ' + (c.taxRate * 100).toFixed(2) + '%)' },
      { k: '보유 주택 수 · 연소득', v: housesText(c.houses) + ' · ' + (c.income > 0 ? wonText(c.income) : '미입력') }
    ];
    var spec = {
      chip: '내 집 통합 재무 리포트 · MY 서금사5',
      title: '내 집 원클릭 통합 재무 리포트',
      lead: (state.saved ? '' : '예시 조건 기준 · ') + c.type.name + ' (' + c.py + '평) · 권리가액 ' + wonText(c.asset) + ' · ' + housesText(c.houses),
      rows: rows,
      src: '기준 · 분담금 계산기(비례율 100%) · 이주비(보유 ' + c.houses + '주택 LTV ' + pct + '% · 연 ' + LOAN_RATE + '% · ' + LOAN_MONTHS + '개월) · 잔금대출 DSR(연 ' + DSR_RATE.toFixed(1) + '% · ' + DSR_YEARS + '년 원리금균등 · 예상 분담금 기준) · 안전마진(래미안포레스티지 1년 평균 실거래 · 2026.11 확인) · 취득세(분양가 기준 원시취득세 참고치). 각 상세 계산기와 같은 값입니다.',
      note: '※ 추정·참고치입니다. 확정 금액은 관리처분계획(안)·개별 통지서와 조합·금융기관 조건에 따릅니다.',
      shareTitle: '서금사5구역 내 집 통합 재무 리포트',
      name: '서금사5구역-내집리포트-' + W.SG5Share.stamp() + '.png'
    };
    if (btn) btn.disabled = true;
    W.SG5Share.share(spec).then(function (res) {
      if (btn) btn.disabled = false;
      if (!msg) return;
      if (res === 'preview') {
        msg.textContent = '카드 이미지를 만들었어요. 미리보기에서 [카톡으로 공유]를 눌러 보내 주세요.';
        msg.classList.add('show');
        setTimeout(function () { msg.classList.remove('show'); }, 3600);
      } else if (res === 'shared') {
        msg.textContent = '카톡으로 이미지 카드를 보냈습니다.';
        msg.classList.add('show');
        setTimeout(function () { msg.classList.remove('show'); }, 3200);
      }
    }, function () {
      if (btn) btn.disabled = false;
      if (msg) { msg.textContent = '이미지를 만들지 못했어요. 잠시 뒤 다시 눌러 주세요.'; msg.classList.add('show'); }
    });
  }
  W.shareMyReportCard = shareMyReport;

  /* ── 이벤트 연결 ─────────────────────────────────────────────────────── */
  function wireCard(sec) {
    if (sec.__w504) return;
    sec.__w504 = 1;

    sec.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;

      var clos = t.closest('[data-myr-close]');
      if (clos) { e.preventDefault(); openIdx = null; paintDetail(null); return; }

      var tile = t.closest('[data-myr]');
      if (tile) { e.preventDefault(); toggleDetail(Number(tile.getAttribute('data-myr'))); return; }

      if (t.closest('#myrEditBtn')) {
        e.preventDefault();
        var form = $('myrForm');
        setFormOpen(!!(form && form.hidden));
        return;
      }
      if (t.closest('#myrCancelBtn')) {
        e.preventDefault();
        setFormOpen(false);
        return;
      }
      if (t.closest('#myrShareBtn')) {
        e.preventDefault();
        shareMyReport(t.closest('#myrShareBtn'));
        return;
      }
      var rvBtn = t.closest('.myr-quick [data-rv]');
      if (rvBtn) {
        e.preventDefault();
        var rIn = $('myrRight');
        if (rIn) { rIn.value = Number(rvBtn.getAttribute('data-rv')).toLocaleString('ko-KR'); try { rIn.focus(); } catch (er) {} }
        return;
      }
      var typeBtn = t.closest('.myr-type');
      if (typeBtn) {
        e.preventDefault();
        var all = sec.querySelectorAll('.myr-type');
        for (var i = 0; i < all.length; i++) {
          var on = all[i] === typeBtn;
          all[i].classList.toggle('is-sel', on);
          all[i].setAttribute('aria-pressed', on ? 'true' : 'false');
        }
        return;
      }
      var hBtn = t.closest('#myrHouses button');
      if (hBtn) {
        e.preventDefault();
        var hs = sec.querySelectorAll('#myrHouses button');
        for (var j = 0; j < hs.length; j++) {
          var hon = hs[j] === hBtn;
          hs[j].classList.toggle('is-on', hon);
          hs[j].setAttribute('aria-pressed', hon ? 'true' : 'false');
        }
        return;
      }
    });

    var form = sec.querySelector('#myrForm');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        saveFromForm();
      });
    }
    ['myrRight', 'myrIncome'].forEach(function (id) {
      var inEl = sec.querySelector('#' + id);
      if (!inEl) return;
      inEl.addEventListener('input', function () { fmtInput(this); });
      inEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); saveFromForm(); } });
    });
  }

  /* ── 기존 MY BOX·마스터 카드와 상태 동기화 ───────────────────────────── */
  function adoptFromStore(force) {
    if (!state) return;
    var next = loadState();
    var changed = next.right !== state.right || next.key !== state.key ||
      next.houses !== state.houses || next.income !== state.income || next.saved !== state.saved;
    state = next;
    if (changed || force) { try { render(); } catch (e) {} }
  }

  function wrapFns() {
    ['rvPaintMy', 'rvSaveMy'].forEach(function (n) {
      var orig = W[n];
      if (typeof orig === 'function' && !orig.__v504) {
        var f = function () {
          var r = orig.apply(this, arguments);
          try { adoptFromStore(true); } catch (e) {}
          return r;
        };
        f.__v504 = 1;
        try { W[n] = f; } catch (e2) {}
      }
    });
  }

  /* ── 공개 API ────────────────────────────────────────────────────────── */
  W.sg5OpenMyReport = function (opts) {
    opts = opts || {};
    ensureMounted();
    try {
      if (typeof W.sg5JumpTo === 'function') W.sg5JumpTo('myReport', opts.jump || {});
      else {
        var el = $('myReport');
        if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } catch (e) {}
    if (opts.edit) setTimeout(function () { setFormOpen(true); }, 120);
  };
  W.sg5MyReport = {
    compute: function () { return compute(state); },
    state: function () { return state; },
    render: function () { adoptFromStore(true); },
    toggle: toggleDetail
  };

  /* ── 부팅 ────────────────────────────────────────────────────────────── */
  function boot() {
    if (booted) return;
    if (!$('pane-home')) return;
    booted = true;
    injectCss();
    state = loadState();
    ensureMounted();
    render();
    wrapFns();
    [60, 200, 500, 1000, 1800, 3000, 5000, 8000].forEach(function (ms) {
      setTimeout(function () { try { ensureMounted(); } catch (e) {} }, ms);
    });
    if (W.MutationObserver) {
      var pane = $('pane-home');
      if (pane) {
        try {
          new W.MutationObserver(function () {
            clearTimeout(moTimer);
            moTimer = setTimeout(function () { try { ensureMounted(); } catch (e) {} }, 140);
          }).observe(pane, { childList: true });
        } catch (e3) {}
      }
    }
    W.addEventListener('storage', function (e) {
      if (!e || !e.key || e.key === MY_KEY || e.key === REPORT_KEY) { try { adoptFromStore(true); } catch (er) {} }
    });
    /* 지연 마운트(v289)로 떨어져 있던 사업·계산 탭이 다시 붙으면, 분담금 계산기를 붙은 상태에서
       한 번 다시 계산한다 — 떨어진 상태에서는 일부 선택자(.type-tab.active)를 못 찾아
       취득세 구간(전용 85㎡ 초과 여부)이 기본 84타입으로 남기 때문이다. */
    D.addEventListener('sg5:mounted', function (ev) {
      var p = ev && ev.detail && ev.detail.pane;
      if (p !== 'pane-biz') return;
      [40, 260].forEach(function (ms) {
        setTimeout(function () {
          try { if (typeof W.updateCalc === 'function') W.updateCalc(); } catch (e5) {}
          try { if (typeof W.updateFundPlan === 'function') W.updateFundPlan(); } catch (e6) {}
        }, ms);
      });
    });
    D.addEventListener('visibilitychange', function () {
      if (!D.hidden) { try { ensureMounted(); adoptFromStore(false); } catch (er) {} }
    });
    /* 다른 모듈이 늦게 rvPaintMy 등을 다시 감쌀 수 있으니 가볍게 재확인 */
    setTimeout(function () { try { wrapFns(); adoptFromStore(false); } catch (e4) {} }, 2500);
  }

  var tries = 0;
  function start() {
    try { injectCss(); } catch (e) {}
    if ($('pane-home')) { boot(); return; }
    if (tries++ < 50) setTimeout(start, 100);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
})();
