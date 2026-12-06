/* ═══════════════════════════════════════════════════════════════════════════
   v198 · 고도화 배치 A (기능 4종)
   ───────────────────────────────────────────────────────────────────────────
   1) 분양신청 vs 현금청산 손익 비교        #liquidationVsSale   (사업·계산 › 계산기)
   2) 조건별 맞춤 푸시 알림                 설정 화면 4개 스위치 + 푸시 구독 메타
   3) 서면결의·이의신청 인쇄/PDF 양식       #sg5PrintForms       (자료·투표)
   4) 평형별 입주 후 자산가치 비교          #typeAssetCompare    (사업·계산 › 계산기)
   ───────────────────────────────────────────────────────────────────────────
   · 새 api/*.js 파일은 만들지 않는다(Vercel Hobby 함수 12개 제한).
   · 수치는 사이트가 이미 쓰는 공개 자료(분양가 추정치·인근 실거래)만 사용하고,
     계산 가정은 화면 안에 그대로 적어 둔다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v198) return;
  window.__sg5v198 = 1;

  function $(id) { return document.getElementById(id); }
  function qsa(s, r) { try { return Array.prototype.slice.call((r || document).querySelectorAll(s)); } catch (e) { return []; } }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ico(id, px) {
    var sz = px || 16;
    return '<svg class="ic" aria-hidden="true" focusable="false" style="width:' + sz + 'px;height:' + sz + 'px"><use href="#' + id + '"></use></svg>';
  }
  function eok(n) {
    n = Math.round(Number(n) || 0);
    var sign = n < 0 ? '-' : '';
    n = Math.abs(n);
    var e = Math.floor(n / 100000000), m = Math.round((n % 100000000) / 10000);
    if (e && m) return sign + e + '억 ' + m.toLocaleString() + '만';
    if (e) return sign + e + '억';
    return sign + m.toLocaleString() + '만';
  }
  function won(n) { return eok(n) + '원'; }
  function num(n) { return Number(n || 0).toLocaleString('ko-KR'); }
  function LSget(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function LSjson(k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function LSset(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function digits(s) { return String(s == null ? '' : s).replace(/[^0-9]/g, ''); }
  function kst() {
    var d = new Date();
    return new Date(d.getTime() + (d.getTimezoneOffset() * 60000) + (9 * 3600000));
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { d = d || kst(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function koreanDate(s) {
    var p = String(s || ymd()).split('-');
    if (p.length !== 3) return s || ymd();
    return p[0] + '년 ' + Number(p[1]) + '월 ' + Number(p[2]) + '일';
  }

  /* ═══════════════ 공용 데이터 ═══════════════
     분양가: 사이트 분담금 계산기와 같은 2025. 2. 통지 기준 추정치.
     실거래: 사이트 '안전마진' 섹션(SM_DATA)의 최근 거래 값과 같은 수치·기준일. */
  var TYPES = [
    { k: '59', name: '59타입', py: 25, price: 450000000 },
    { k: '84', name: '84타입', py: 34, price: 627780000 },
    { k: '99', name: '99타입', py: 40, price: 740000000 }
  ];
  var COMPS = [
    {
      k: 'fore', name: '래미안포레스티지', short: '포레스티지', built: '2024.09',
      area: { '59': '59.92㎡', '84': '84.98㎡', '99': '102.85㎡' },
      px: {
        '59': { p: 710000000, d: '2026.10.15' },
        '84': { p: 910000000, d: '2026.10.26' },
        '99': { p: 1150000000, d: '2026.10.02' }
      }
    },
    {
      k: 'jang', name: '래미안장전', short: '장전래미안', built: '2017.09',
      area: { '59': '59.88㎡', '84': '84.95㎡', '99': '102.72㎡' },
      px: {
        '59': { p: 670000000, d: '2026.09.28' },
        '84': { p: 890000000, d: '2026.10.12' },
        '99': { p: 1090000000, d: '2026.09.11' }
      }
    },
    {
      k: 'samhan', name: '삼한골든뷰에듀스테이션', short: '삼한골든뷰', built: '2021.06',
      area: { '59': '59.95㎡', '84': '84.92㎡', '99': '107.45㎡' },
      px: {
        '59': { p: 475000000, d: '2026.08.19' },
        '84': { p: 595000000, d: '2026.09.04' },
        '99': { p: 760000000, d: '2026.08.05' }
      }
    }
  ];
  var FORECAST = COMPS[0]; /* 입주 시세 예상은 인근 최신 신축(포레스티지) 동일 평형 최근 실거래 */
  var JEONSE_RATIO = 0.61; /* 금정구 평균 84㎡ 2026.12 매매 4억 2,400 / 전세 2억 5,900 = 61% */
  var DATA_NOTE = '실거래 출처 · 국토교통부 실거래가 공개시스템(사이트 안전마진 자료와 같은 값)';

  function typeOf(k) {
    for (var i = 0; i < TYPES.length; i++) if (TYPES[i].k === k) return TYPES[i];
    return TYPES[1];
  }
  function myBox() {
    var d = LSjson('sg5_my_home_v1');
    if (d && typeof d.right === 'number' && d.right > 0 && d.price) return d;
    return null;
  }
  function typeKeyFromPrice(price) {
    var p = String(price || '');
    if (p === '450000000') return '59';
    if (p === '740000000') return '99';
    return '84';
  }

  /* ── 양도세 개략 계산 ─────────────────────────────────────────────
     · 기본세율 누진(2026년 기준 일반 과세표준 구간) + 지방소득세 10%
     · 1주택·2년 이상 보유면 12억 초과분만 과세(비과세 12억)
     · 장기보유특별공제·중과·기본공제 일부는 반영하지 않음 → 실제와 다를 수 있음 */
  function bracketTax(g) {
    if (g <= 0) return 0;
    if (g <= 14000000) return g * 0.06;
    if (g <= 50000000) return g * 0.15 - 1260000;
    if (g <= 88000000) return g * 0.24 - 5760000;
    if (g <= 150000000) return g * 0.35 - 15440000;
    if (g <= 300000000) return g * 0.38 - 19940000;
    if (g <= 500000000) return g * 0.40 - 25940000;
    if (g <= 1000000000) return g * 0.42 - 45940000;
    return g * 0.45 - 75940000;
  }
  function transferTax(gain, opt) {
    opt = opt || {};
    var g = Math.max(0, Number(gain) || 0);
    if (opt.oneHouse12eok && opt.price > 0) {
      var over = Math.max(0, opt.price - 1200000000);
      if (!over) return 0;
      g = g * (over / opt.price);
    }
    g = Math.max(0, g - 2500000);
    if (!g) return 0;
    return Math.round(bracketTax(g) * 1.1);
  }
  function acqTaxRate(price) {
    if (price <= 600000000) return 0.01;
    if (price <= 900000000) return 0.02;
    return 0.03;
  }

  /* ═══════════════ CSS ═══════════════ */
  var CSS = [
    '.v198-lbl{margin:0 0 5px;font-size:.68rem;font-weight:800;color:var(--v5-sub)}',
    '.v198-lbl em{font-style:normal;font-weight:700;color:var(--v5-sub);opacity:.8;margin-left:3px}',
    '.v198-seg{display:flex;gap:6px;flex-wrap:wrap}',
    '.v198-seg>button{flex:1 1 0;min-width:0;min-height:42px;padding:7px 5px;border-radius:12px;border:1px solid var(--v5-line);background:var(--v5-bg);color:var(--v5-sub);font-family:inherit;font-size:.74rem;font-weight:800;letter-spacing:-.02em;line-height:1.25;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.v198-seg>button.on{background:rgba(22,136,240,.12);border-color:var(--v5-brand);color:#1266c4;box-shadow:0 0 0 1.5px var(--v5-brand) inset}',
    'html[data-theme="dark"] .v198-seg>button.on{background:rgba(95,176,255,.18);color:#cbe6ff}',
    '.v198-grid2{display:grid;grid-template-columns:1fr 1fr;gap:9px}',
    '.v198-resgrid{display:grid;grid-template-columns:1fr;gap:9px}',
    '@media (min-width:520px){.v198-resgrid{grid-template-columns:1fr 1fr}}',
    '@media (max-width:359px){.v198-grid2{grid-template-columns:1fr}}',
    '.v198-res{border:1px solid var(--v5-line);border-radius:15px;padding:12px 11px;background:var(--v5-bg)}',
    '.v198-res.is-a{border-color:rgba(22,136,240,.45);box-shadow:0 0 0 1px rgba(22,136,240,.18) inset}',
    '.v198-res-h{display:flex;align-items:center;gap:5px;margin:0 0 7px;font-size:.78rem;font-weight:900;letter-spacing:-.02em}',
    '.v198-res-h .ic{color:var(--v5-brand)}',
    '.v198-row{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:3.5px 0;font-size:.7rem;line-height:1.35;color:var(--v5-sub)}',
    '.v198-row>b{font-weight:800;color:var(--v5-ink);white-space:nowrap;font-variant-numeric:tabular-nums}',
    '.v198-row>b.neg{color:#c0392b}',
    'html[data-theme="dark"] .v198-row>b.neg{color:#ffb4a8}',
    '.v198-total{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-top:7px;padding-top:7px;border-top:1px dashed var(--v5-line)}',
    '.v198-total>span{font-size:.7rem;font-weight:800;color:var(--v5-sub)}',
    '.v198-total>b{font-size:1.02rem;font-weight:900;letter-spacing:-.035em;font-variant-numeric:tabular-nums}',
    '.v198-bars{margin:12px 0 0}',
    '.v198-b{margin-bottom:9px}',
    '.v198-b-l{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:4px;font-size:.68rem;font-weight:800;color:var(--v5-sub)}',
    '.v198-b-l b{font-size:.76rem;color:var(--v5-ink);font-variant-numeric:tabular-nums}',
    '.v198-b-t{height:11px;border-radius:999px;background:rgba(148,163,184,.2);overflow:hidden}',
    '.v198-b-i{display:block;height:100%;width:0;border-radius:999px;background:linear-gradient(90deg,#1688F0,#0B5FBD);transition:width .55s cubic-bezier(.22,.9,.3,1)}',
    '.v198-b-i.g{background:linear-gradient(90deg,#1f9d55,#0e8a5f)}',
    '.v198-hero{margin:12px 0 0;padding:12px 13px;border-radius:14px;background:rgba(22,136,240,.09);border:1px solid rgba(22,136,240,.28)}',
    '.v198-hero p{margin:0;font-size:.7rem;font-weight:700;color:var(--v5-sub)}',
    '.v198-hero b{display:block;margin-top:3px;font-size:.95rem;font-weight:900;letter-spacing:-.03em;line-height:1.4;color:var(--v5-ink)}',
    'html[data-theme="dark"] .v198-hero{background:rgba(95,176,255,.12);border-color:rgba(95,176,255,.34)}',
    '.v198-tip{margin:10px 0 0;padding:10px 11px;border-radius:12px;background:var(--v5-soft);border:1px dashed var(--v5-line);font-size:.68rem;line-height:1.6;color:var(--v5-sub);word-break:keep-all}',
    '.v198-tip b{color:var(--v5-ink)}',
    '.v198-note{margin:9px 0 0;font-size:.64rem;line-height:1.6;color:var(--v5-sub);word-break:keep-all}',
    '.v198-card{border:1px solid var(--v5-line);border-radius:16px;padding:13px 12px;margin-bottom:11px;background:var(--v5-bg);box-shadow:0 3px 14px -10px rgba(15,42,74,.45)}',
    '.v198-card.mine{border-color:rgba(22,136,240,.5);box-shadow:0 0 0 1.5px rgba(22,136,240,.22) inset}',
    '.v198-card-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:7px}',
    '.v198-card-h b{font-size:.88rem;font-weight:900;letter-spacing:-.03em}',
    '.v198-card-h .v185-chip{flex:0 0 auto}',
    '.v198-trg{display:flex;flex-direction:column;gap:6px;margin-top:4px}',
    '.v198-tr{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px dashed var(--v5-line);font-size:.69rem}',
    '.v198-tr:last-child{border-bottom:0}',
    '.v198-tr-l{min-width:0;font-weight:800;color:var(--v5-ink);line-height:1.35}',
    '.v198-tr-l em{display:block;font-style:normal;font-size:.62rem;font-weight:700;color:var(--v5-sub);margin-top:1px}',
    '.v198-tr-r{flex:0 0 auto;text-align:right;font-weight:900;font-variant-numeric:tabular-nums;letter-spacing:-.02em}',
    '.v198-tr-r em{display:block;font-style:normal;font-size:.62rem;font-weight:800;letter-spacing:0}',
    '.v198-tr-r em.up{color:#0f8a4a}',
    '.v198-tr-r em.down{color:#c0392b}',
    'html[data-theme="dark"] .v198-tr-r em.up{color:#7ee2a8}',
    'html[data-theme="dark"] .v198-tr-r em.down{color:#ffb4a8}',
    '.v198-mine-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;padding-top:8px;border-top:1px solid var(--v5-line);font-size:.69rem;font-weight:800}',
    '.v198-mine-row b{font-variant-numeric:tabular-nums}',

    /* ── 서면결의·이의신청 서식 ── */
    '.pf-tabs{display:flex;gap:6px;margin:0 0 11px}',
    '.pf-tabs button{flex:1 1 0;min-height:40px;border-radius:11px;border:1px solid var(--v5-line);background:var(--v5-soft);color:var(--v5-sub);font-family:inherit;font-size:.74rem;font-weight:800;cursor:pointer}',
    '.pf-tabs button.on{background:var(--v5-brand);border-color:var(--v5-brand);color:#fff}',
    '.pf-ag{margin-top:7px}',
    '.pf-ag-row{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin-bottom:9px}',
    '.pf-ag-row input[type=text]{flex:1 1 100%;min-width:0;padding:9px 10px;border-radius:10px;border:1px solid var(--v5-line);background:var(--v5-bg);color:var(--v5-ink);font-family:inherit;font-size:.75rem}',
    '.pf-ag-v{display:flex;gap:3px;flex:0 0 auto;margin-right:auto}',
    '.pf-ag-v button{min-width:38px;min-height:34px;padding:0 6px;border-radius:9px;border:1px solid var(--v5-line);background:transparent;color:var(--v5-sub);font-family:inherit;font-size:.64rem;font-weight:800;cursor:pointer}',
    '.pf-ag-v button.on{background:rgba(31,157,85,.16);border-color:rgba(31,157,85,.55);color:#14733f}',
    '.pf-ag-v button.on.no{background:rgba(192,57,43,.14);border-color:rgba(192,57,43,.5);color:#a03024}',
    'html[data-theme="dark"] .pf-ag-v button.on{color:#8ff0b6}',
    'html[data-theme="dark"] .pf-ag-v button.on.no{color:#ffb4a8}',
    '.pf-ag-del{flex:0 0 auto;width:30px;min-height:34px;border:0;border-radius:9px;background:rgba(148,163,184,.15);color:var(--v5-sub);font-family:inherit;font-size:.8rem;cursor:pointer}',
    '.pf-paper{background:#fff;color:#111827;border-radius:5px;padding:16px 15px;box-shadow:0 6px 22px -12px rgba(15,23,42,.55);border:1px solid rgba(15,23,42,.1);font-size:.6rem;line-height:1.65;word-break:keep-all}',
    '.pf-paper .pf-t{text-align:center;font-size:1.05rem;font-weight:900;letter-spacing:.22em;margin:0 0 3px;padding-left:.22em}',
    '.pf-paper .pf-st{text-align:center;font-size:.6rem;color:#4b5563;margin:0 0 10px}',
    '.pf-paper .pf-hr{height:1.5px;background:#111827;margin:0 0 9px}',
    '.pf-paper .pf-info{display:grid;grid-template-columns:auto 1fr;gap:4px 8px;font-size:.62rem;margin-bottom:9px}',
    '.pf-paper .pf-info dt{color:#4b5563;font-weight:700;white-space:nowrap}',
    '.pf-paper .pf-info dd{margin:0;font-weight:800;border-bottom:1px solid #d1d5db;padding:0 2px 1px;min-height:1em}',
    '.pf-paper table{width:100%;border-collapse:collapse;font-size:.58rem;margin:0 0 9px;table-layout:fixed}',
    '.pf-paper th,.pf-paper td{border:1px solid #9ca3af;padding:4px 3px;text-align:center;word-break:keep-all}',
    '.pf-paper th{background:#f3f4f6;font-weight:800;font-size:.56rem}',
    '.pf-paper td.ag{text-align:left;font-weight:700;line-height:1.45}',
    '.pf-paper .pf-body{font-size:.62rem;line-height:1.8;margin:0 0 9px;white-space:pre-wrap}',
    '.pf-paper .pf-sec-t{font-weight:900;margin:9px 0 3px;font-size:.64rem}',
    '.pf-paper .pf-sign{margin-top:14px;text-align:center;font-size:.64rem;line-height:2}',
    '.pf-paper .pf-to{margin-top:12px;text-align:center;font-size:.66rem;font-weight:900}',
    '.pf-paper .pf-foot{margin-top:10px;border-top:1px dashed #d1d5db;padding-top:6px;font-size:.5rem;color:#6b7280;text-align:center}',
    '.pf-img{display:block;width:100%;height:auto;border-radius:8px;border:1px solid var(--v5-line);margin-top:9px}',
    '@media print{body>*:not(#v198PrintRoot):not(#v185PrintRoot){display:none!important}#v198PrintRoot{display:block!important}}',
    '#v198PrintRoot{display:none}'
  ].join('\n');

  function injectCss() {
    if ($('sg5v198Css')) return;
    var s = document.createElement('style');
    s.id = 'sg5v198Css';
    s.textContent = CSS;
    (document.body || document.head).appendChild(s);
  }

  function insertSection(sec, ref, hostId) {
    if (ref && ref.parentNode) { ref.parentNode.insertBefore(sec, ref.nextSibling); return true; }
    var host = $(hostId);
    if (host) { host.appendChild(sec); return true; }
    return false;
  }

  /* ═══════════════════════════════════════════════════════════════
     ① 분양신청 vs 현금청산 손익 비교
     ═══════════════════════════════════════════════════════════════ */
  var LQ_KEY = 'sg5_liq_v1';
  var lqState = null;
  var lqPaint = null;
  var lqTouched = false;
  var lqHadSaved = !!LSjson(LQ_KEY);

  function lqRead() {
    if (lqState) return lqState;
    var st = LSjson(LQ_KEY) || {};
    var my = myBox();
    lqState = {
      right: typeof st.right === 'number' && st.right > 0 ? st.right : (my ? my.right : 200000000),
      type: st.type || (my ? typeKeyFromPrice(my.price) : '84'),
      hold: st.hold || '2y',
      houses: st.houses || '1',
      acq: typeof st.acq === 'number' ? st.acq : 0
    };
    return lqState;
  }
  function lqSave() { if (lqState) LSset(LQ_KEY, JSON.stringify(lqState)); }

  function lqCalc() {
    var st = lqRead();
    var T = typeOf(st.type);
    var C = FORECAST.px[T.k];
    var A = T.price;
    var right = Math.max(0, st.right);
    var pay = Math.max(0, A - right);
    var refund = Math.max(0, right - A);
    var cost = Math.round(A * (acqTaxRate(A) + 0.002)); /* 취득세 + 등기·법무 등 부대비용 0.2% 가정 */
    var B = C.p;                                        /* 예상 입주 시세 = 포레스티지 동일 평형 최근 실거래 */
    var gainA = Math.max(0, B - A - cost);
    var taxA = transferTax(gainA, { oneHouse12eok: st.houses === '1' && st.hold === '2y', price: B });
    var netA = B - pay + refund - cost - taxA;
    var gainB = st.acq > 0 ? Math.max(0, right - st.acq) : 0;
    var taxB = st.acq > 0 ? transferTax(gainB, { oneHouse12eok: false, price: right }) : 0;
    var netB = right - taxB;
    return {
      T: T, C: C, A: A, right: right, pay: pay, refund: refund, cost: cost, B: B,
      gainA: gainA, taxA: taxA, netA: netA, gainB: gainB, taxB: taxB, netB: netB,
      diff: netA - netB, houses: st.houses, hold: st.hold, acq: st.acq
    };
  }

  function buildLiquidation() {
    if ($('liquidationVsSale')) return;
    var st = lqRead();
    var sec = document.createElement('section');
    sec.className = 'section v185 in';
    sec.id = 'liquidationVsSale';
    sec.setAttribute('data-group', 'status');
    sec.setAttribute('aria-labelledby', 'lqTitle');
    sec.style.scrollMarginTop = '130px';

    var typeChips = TYPES.map(function (t) {
      return '<button type="button" data-lqtype="' + t.k + '"' + (st.type === t.k ? ' class="on"' : '') + '>' + t.name + '<br><span style="font-size:.6rem;font-weight:700;opacity:.8">' + eok(t.price) + '</span></button>';
    }).join('');

    sec.innerHTML = '<span class="section-kicker">' + ico('i-scale') + '분양 vs 현금청산</span>'
      + '<h2 id="lqTitle">분양받기와 현금청산, 어느 쪽이 얼마나 남을까요?</h2>'
      + '<p class="section-desc">내 권리가액과 희망 평형만 넣으면 <b>입주했을 때 손에 남는 돈</b>과 <b>현금청산금</b>을 1:1로 견줘 드립니다.</p>'
      + '<div class="v198-card">'
      + '  <p class="v198-lbl">희망 평형</p>'
      + '  <div class="v198-seg" id="lqTypes" role="group" aria-label="희망 평형">' + typeChips + '</div>'
      + '  <div style="height:11px"></div>'
      + '  <div class="v185-field" style="margin-bottom:9px"><label for="lqRight">내 권리가액 (감정가 상당)</label>'
      + '    <div style="display:flex;gap:6px"><input id="lqRight" type="text" inputmode="numeric" autocomplete="off" value="' + num(st.right) + '" style="flex:1 1 auto;min-width:0">'
      + '    <button type="button" class="v185-btn sm ghost" id="lqFromMy" style="flex:0 0 auto">' + ico('i-user', 13) + 'MY BOX</button></div></div>'
      + '  <p class="v198-lbl">보유 기간 <em>입주 후 매도 기준</em></p>'
      + '  <div class="v198-seg" id="lqHold" role="group" aria-label="보유 기간">'
      + '    <button type="button" data-hold="lt1"' + (st.hold === 'lt1' ? ' class="on"' : '') + '>1년 미만</button>'
      + '    <button type="button" data-hold="1to2"' + (st.hold === '1to2' ? ' class="on"' : '') + '>1~2년</button>'
      + '    <button type="button" data-hold="2y"' + (st.hold === '2y' ? ' class="on"' : '') + '>2년 이상</button></div>'
      + '  <div style="height:11px"></div>'
      + '  <p class="v198-lbl">주택 수 <em>내 명의 기준</em></p>'
      + '  <div class="v198-seg" id="lqHouses" role="group" aria-label="주택 수">'
      + '    <button type="button" data-houses="1"' + (st.houses === '1' ? ' class="on"' : '') + '>1주택</button>'
      + '    <button type="button" data-houses="2"' + (st.houses === '2' ? ' class="on"' : '') + '>2주택</button>'
      + '    <button type="button" data-houses="3"' + (st.houses === '3' ? ' class="on"' : '') + '>3주택 이상</button></div>'
      + '  <div style="height:11px"></div>'
      + '  <div class="v185-field" style="margin-bottom:0"><label for="lqAcq">취득가액 (선택 · 청산 양도세용, 모르면 비워 두세요)</label>'
      + '    <input id="lqAcq" type="text" inputmode="numeric" autocomplete="off" placeholder="예: 80,000,000" value="' + (st.acq ? num(st.acq) : '') + '"></div>'
      + '</div>'
      + '<div class="v198-resgrid">'
      + '  <div class="v198-res is-a"><div class="v198-res-h">' + ico('i-buildings', 15) + '조합원 분양 · 입주</div>'
      + '    <div class="v198-row"><span id="lqPayL">내야 할 분담금</span><b id="lqPay">—</b></div>'
      + '    <div class="v198-row"><span>취득세·부대비용</span><b id="lqCost">—</b></div>'
      + '    <div class="v198-row"><span>예상 입주 시세</span><b id="lqMarket">—</b></div>'
      + '    <div class="v198-row"><span>예상 양도세</span><b id="lqTaxA">—</b></div>'
      + '    <div class="v198-total"><span>손에 남는 돈</span><b id="lqNetA">—</b></div></div>'
      + '  <div class="v198-res"><div class="v198-res-h">' + ico('i-scale', 15) + '현금청산</div>'
      + '    <div class="v198-row"><span>받는 청산금</span><b id="lqCash">—</b></div>'
      + '    <div class="v198-row"><span>예상 양도세</span><b id="lqTaxB">—</b></div>'
      + '    <div class="v198-total"><span>손에 남는 돈</span><b id="lqNetB">—</b></div></div>'
      + '</div>'
      + '<div class="v198-bars">'
      + '  <div class="v198-b"><div class="v198-b-l"><span>조합원 분양·입주</span><b id="lqBarTA">—</b></div><div class="v198-b-t"><i class="v198-b-i" id="lqBarA"></i></div></div>'
      + '  <div class="v198-b" style="margin-bottom:0"><div class="v198-b-l"><span>현금청산</span><b id="lqBarTB">—</b></div><div class="v198-b-t"><i class="v198-b-i g" id="lqBarB"></i></div></div>'
      + '</div>'
      + '<div class="v198-hero"><p id="lqHeroL">비교 결과</p><b id="lqHero">—</b></div>'
      + '<p class="v198-tip" id="lqJeonse"></p>'
      + '<details style="margin-top:11px"><summary style="font-size:.68rem;font-weight:800;color:var(--v5-sub);cursor:pointer">계산 기준과 자료 (펼치기)</summary>'
      + '  <p class="v198-note">· 분양가 = 사이트 분담금 계산기와 같은 <b>2025. 2. 통지 기준 추정치</b>(59형 4억 5,000만 · 84형 6억 2,778만 · 99형 7억 4,000만).<br>'
      + '· 예상 입주 시세 = 인근 최신 신축 <b>래미안포레스티지 같은 평형 최근 실거래</b>(' + DATA_NOTE + ').<br>'
      + '· 취득세 = 분양가 6억 이하 1% · 6~9억 2% · 9억 초과 3%, 여기에 등기·법무 등 0.2%를 더했습니다.<br>'
      + '· 양도세 = 기본세율 누진 + 지방소득세 10%, 1주택 2년 이상은 12억 초과분만 과세. 기본공제 250만 원만 반영하고 <b>장기보유특별공제·다주택 중과는 넣지 않았습니다</b>.<br>'
      + '· 현금청산 양도세 = (청산금 − 취득가액)에 과세. 취득가액을 비우면 0으로 계산합니다.<br>'
      + '· 청산금은 감정가(권리가액) 상당액으로 보고, 이주비·수당·대출이자는 넣지 않았습니다.</p>'
      + '</details>';

    if (!insertSection(sec, $('safetyMargin'), 'biz-calc')) return;

    function paint() {
      var r = lqCalc();
      var q = function (id) { return $(id); };
      q('lqPayL').textContent = r.refund > 0 ? '돌려받는 환급금' : '내야 할 분담금';
      q('lqPay').textContent = eok(r.refund > 0 ? r.refund : r.pay);
      q('lqCost').textContent = eok(r.cost);
      q('lqMarket').textContent = eok(r.B);
      q('lqTaxA').textContent = r.taxA > 0 ? '-' + eok(r.taxA) : '없음';
      q('lqTaxA').className = r.taxA > 0 ? 'neg' : '';
      q('lqNetA').textContent = won(r.netA);
      q('lqCash').textContent = eok(r.right);
      q('lqTaxB').textContent = r.taxB > 0 ? '-' + eok(r.taxB) : (r.acq ? '없음' : '미반영');
      q('lqTaxB').className = r.taxB > 0 ? 'neg' : '';
      q('lqNetB').textContent = won(r.netB);
      q('lqBarTA').textContent = eok(r.netA);
      q('lqBarTB').textContent = eok(r.netB);
      var max = Math.max(r.netA, r.netB, 1);
      q('lqBarA').style.width = Math.max(2, Math.round(r.netA / max * 100)) + '%';
      q('lqBarB').style.width = Math.max(2, Math.round(r.netB / max * 100)) + '%';
      var d = r.diff;
      q('lqHeroL').textContent = Math.abs(d) < 1000000 ? '거의 같습니다' : (d > 0 ? '조합원 분양·입주가 더 남습니다' : '현금청산이 더 남습니다');
      q('lqHero').textContent = Math.abs(d) < 1000000
        ? '두 선택의 차이가 100만 원 안쪽입니다.'
        : (d > 0 ? '약 ' + won(d) + ' 더 남습니다' : '약 ' + won(-d) + ' 더 남습니다');
      var jeonse = Math.round(r.B * JEONSE_RATIO);
      q('lqJeonse').innerHTML = '<b>입주 자금 팁</b> · ' + r.T.name + ' 예상 전세보증금은 시세의 61%(금정구 평균 전세가율)로 보면 약 <b>' + eok(jeonse) + '원</b>입니다. '
        + '분담금 ' + eok(r.pay) + '원 중 전세로 돌려받을 수 있는 몫을 빼고 실제로 준비할 현금을 가늠해 보세요.'
        + (r.acq ? '' : ' <br>취득가액을 넣으면 청산 양도세까지 반영합니다.');
    }

    sec.addEventListener('click', function (e) {
      var t = e.target.closest('[data-lqtype]');
      if (t) {
        lqTouched = true;
        lqRead().type = t.getAttribute('data-lqtype');
        qsa('[data-lqtype]', sec).forEach(function (b) { b.classList.toggle('on', b === t); });
        lqSave(); paint(); return;
      }
      var h = e.target.closest('[data-hold]');
      if (h) {
        lqRead().hold = h.getAttribute('data-hold');
        qsa('[data-hold]', sec).forEach(function (b) { b.classList.toggle('on', b === h); });
        lqSave(); paint(); return;
      }
      var hs = e.target.closest('[data-houses]');
      if (hs) {
        lqRead().houses = hs.getAttribute('data-houses');
        qsa('[data-houses]', sec).forEach(function (b) { b.classList.toggle('on', b === hs); });
        lqSave(); paint(); return;
      }
      if (e.target.closest('#lqFromMy')) {
        var my = myBox();
        if (!my) {
          alert('MY BOX에 권리가액이 아직 없습니다. 홈 화면 MY BOX에서 먼저 저장해 주세요.');
          return;
        }
        lqRead().right = my.right;
        var inp = $('lqRight');
        if (inp) inp.value = num(my.right);
        lqRead().type = typeKeyFromPrice(my.price);
        qsa('[data-lqtype]', sec).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-lqtype') === lqRead().type); });
        lqSave(); paint();
        return;
      }
    });
    sec.addEventListener('input', function (e) {
      if (e.target.id === 'lqRight') {
        var d = digits(e.target.value);
        e.target.value = d ? Number(d).toLocaleString() : '';
        lqTouched = true;
        lqRead().right = parseInt(d, 10) || 0;
        lqSave(); paint();
      } else if (e.target.id === 'lqAcq') {
        var a = digits(e.target.value);
        e.target.value = a ? Number(a).toLocaleString() : '';
        lqRead().acq = parseInt(a, 10) || 0;
        lqSave(); paint();
      }
    });
    paint();
    lqPaint = paint;
  }

  /* MY BOX 저장→ 분양 vs 청산 기본값이 아직 비어 있으면 그 값으로 맞춘다 */
  function syncLqMyBox() {
    if (lqTouched || lqHadSaved || !lqState) return;
    var my = myBox();
    if (!my) return;
    lqState.right = my.right;
    lqState.type = typeKeyFromPrice(my.price);
    var inp = $('lqRight');
    if (inp) inp.value = num(lqState.right);
    var sec = $('liquidationVsSale');
    if (sec) qsa('[data-lqtype]', sec).forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-lqtype') === lqState.type);
    });
    if (lqPaint) lqPaint();
  }

  /* ═══════════════════════════════════════════════════════════════
     ④ 평형별 입주 후 자산가치 비교
     ═══════════════════════════════════════════════════════════════ */
  function typeCardsHtml() {
    var my = myBox();
    var myType = my ? typeKeyFromPrice(my.price) : '';
    return TYPES.map(function (T) {
      var mine = myType === T.k;
      var rows = COMPS.map(function (C) {
        var px = C.px[T.k];
        var gain = px.p - T.price;
        var rate = Math.round(gain / T.price * 100);
        return '<div class="v198-tr"><span class="v198-tr-l">' + esc(C.short) + '<em>' + esc(C.area[T.k]) + ' · ' + px.d + ' 거래</em></span>'
          + '<span class="v198-tr-r">' + eok(px.p)
          + '<em class="' + (gain >= 0 ? 'up' : 'down') + '">' + (gain >= 0 ? '+' : '') + eok(gain) + ' · ' + (rate >= 0 ? '+' : '') + rate + '%</em></span></div>';
      }).join('');
      var payRow = my
        ? '<div class="v198-mine-row"><span>내 권리가액 ' + eok(my.right) + ' 기준 분담금</span><b>' + (my.right >= T.price ? '환급 ' + eok(my.right - T.price) : eok(T.price - my.right)) + '</b></div>'
        : '<div class="v198-mine-row"><span>MY BOX에 권리가액을 저장하면 내 분담금도 보입니다</span><b></b></div>';
      return '<div class="v198-card' + (mine ? ' mine' : '') + '">'
        + '<div class="v198-card-h"><b>' + T.name + ' · ' + T.py + '평</b>' + (mine ? '<span class="v185-chip">내 평형</span>' : '') + '</div>'
        + '<div class="v198-row"><span>조합원 예상 총투자금 (분양가)</span><b>' + won(T.price) + '</b></div>'
        + '<div class="v198-trg">' + rows + '</div>'
        + payRow
        + '</div>';
    }).join('');
  }
  function paintTypeAssets() {
    var host = $('taCards');
    if (host) host.innerHTML = typeCardsHtml();
  }

  function buildTypeAssets() {
    if ($('typeAssetCompare')) { paintTypeAssets(); return; }
    var sec = document.createElement('section');
    sec.className = 'section v185 in';
    sec.id = 'typeAssetCompare';
    sec.setAttribute('data-group', 'status');
    sec.setAttribute('aria-labelledby', 'taTitle');
    sec.style.scrollMarginTop = '130px';

    sec.innerHTML = '<span class="section-kicker">' + ico('i-trend') + '평형별 입주 자산가치</span>'
      + '<h2 id="taTitle">59·84·99, 입주하면 인근 신축과 얼마 차이일까요?</h2>'
      + '<p class="section-desc">평형마다 <b>내 총투자금</b>과 인근 신축 실거래를 나란히 놓고 봤습니다.</p>'
      + '<div id="taCards">' + typeCardsHtml() + '</div>'
      + '<p class="v198-note">위 <b>+금액</b>은 인근 단지 최근 실거래에서 조합원 분양가를 뺀 차액입니다(양도세·취득비용 전). '
      + DATA_NOTE + ' · 기준일은 단지마다 다른 최근 거래일입니다. 래미안장전(2017)·삼한골든뷰(2021)는 준신축입니다.<br>'
      + '분양가는 2025. 2. 통지 기준 추정치이며 확정 분양가가 나오면 이 표도 함께 바뀝니다.</p>';

    insertSection(sec, $('liquidationVsSale'), 'biz-calc');
  }

  /* ═══════════════════════════════════════════════════════════════
     ③ 서면결의·이의신청 인쇄/PDF 양식
     ═══════════════════════════════════════════════════════════════ */
  var PF_KEY = 'sg5_forms_v1';
  var pfState = null;
  var AGENDA_DEFAULT = ['관리처분계획(안) 승인', '사업시행계획 변경(안) 승인', '조합 임원 선출'];

  function pfRead() {
    if (pfState) return pfState;
    var st = LSjson(PF_KEY) || {};
    var agenda = Array.isArray(st.agenda) && st.agenda.length
      ? st.agenda.map(function (a) { return { t: String(a && a.t || ''), v: (a && a.v) || '' }; })
      : AGENDA_DEFAULT.map(function (t) { return { t: t, v: '' }; });
    pfState = {
      kind: st.kind === 'objection' ? 'objection' : 'resolution',
      name: st.name || '',
      birth: st.birth || '',
      dong: st.dong || '',
      ho: st.ho || '',
      phone: st.phone || '',
      date: st.date || ymd(),
      agenda: agenda,
      objTitle: st.objTitle || '',
      objBody: st.objBody || '',
      objReq: st.objReq || ''
    };
    return pfState;
  }
  function pfSave() { if (pfState) LSset(PF_KEY, JSON.stringify(pfState)); }

  function pfInfoRows(s) {
    return [
      ['성명', s.name || ' '],
      ['생년월일', s.birth || ' '],
      ['소유 물건', [s.dong ? s.dong + '동' : '', s.ho ? s.ho + '호' : ''].join(' ').trim() || ' '],
      ['연락처', s.phone || ' ']
    ];
  }

  function pfPaperHtml(s) {
    var info = '<dl class="pf-info">' + pfInfoRows(s).map(function (r) {
      return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>';
    }).join('') + '</dl>';
    if (s.kind === 'objection') {
      return '<div class="pf-t">이 의 신 청 서</div>'
        + '<p class="pf-st">서금사재정비촉진5구역 주택재개발정비사업</p>'
        + '<div class="pf-hr"></div>'
        + info
        + '<p class="pf-sec-t">1. 신청 취지</p>'
        + '<p class="pf-body">' + esc(s.objTitle || ' ') + '</p>'
        + '<p class="pf-sec-t">2. 신청 이유</p>'
        + '<p class="pf-body">' + esc(s.objBody || ' ') + '</p>'
        + '<p class="pf-sec-t">3. 요청 사항</p>'
        + '<p class="pf-body">' + esc(s.objReq || ' ') + '</p>'
        + '<div class="pf-sign">' + esc(koreanDate(s.date)) + '<br><br>신청인 &nbsp; ' + esc(s.name || '') + ' &nbsp;&nbsp; (서명 또는 인)</div>'
        + '<p class="pf-to">서금사재정비촉진5구역 주택재개발정비사업조합 귀중</p>'
        + '<p class="pf-foot">서금사5구역 조합원 정보소통공간에서 만든 서식입니다. 조합이 공고한 서식이 있으면 그것을 우선해 주세요.</p>';
    }
    var rows = s.agenda.map(function (a, i) {
      var mk = function (v) { return a.v === v ? '○' : ''; };
      return '<tr><td>' + (i + 1) + '</td><td class="ag">' + esc(a.t || ' ') + '</td>'
        + '<td>' + mk('yes') + '</td><td>' + mk('no') + '</td><td>' + mk('abstain') + '</td></tr>';
    }).join('');
    return '<div class="pf-t">서 면 결 의 서</div>'
      + '<p class="pf-st">서금사재정비촉진5구역 주택재개발정비사업</p>'
      + '<div class="pf-hr"></div>'
      + info
      + '<table><colgroup><col style="width:34px"><col><col style="width:38px"><col style="width:38px"><col style="width:38px"></colgroup>'
      + '<thead><tr><th>연번</th><th>안건</th><th>찬성</th><th>반대</th><th>기권</th></tr></thead>'
      + '<tbody>' + rows + '</tbody></table>'
      + '<p class="pf-body">위 안건에 대하여 위와 같이 서면으로 의결권을 행사합니다.</p>'
      + '<div class="pf-sign">' + esc(koreanDate(s.date)) + '<br><br>성명 &nbsp; ' + esc(s.name || '') + ' &nbsp;&nbsp; (서명 또는 인)</div>'
      + '<p class="pf-to">서금사재정비촉진5구역 주택재개발정비사업조합 귀중</p>'
      + '<p class="pf-foot">서금사5구역 조합원 정보소통공간에서 만든 서식입니다. 조합이 공고한 서식이 있으면 그것을 우선해 주세요.</p>';
  }

  function pfPrint(s) {
    var old = $('v198PrintRoot');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var root = document.createElement('div');
    root.id = 'v198PrintRoot';
    root.innerHTML = '<style>'
      + '@page{size:A4;margin:16mm 15mm}'
      + '#v198PrintRoot{font-family:"Noto Sans KR","Apple SD Gothic Neo",sans-serif;color:#111827;font-size:11.5px;line-height:1.65;word-break:keep-all}'
      + '#v198PrintRoot .pf-t{text-align:center;font-size:20px;font-weight:900;letter-spacing:.22em;margin:0 0 4px;padding-left:.22em}'
      + '#v198PrintRoot .pf-st{text-align:center;font-size:11px;color:#4b5563;margin:0 0 14px}'
      + '#v198PrintRoot .pf-hr{height:1.6px;background:#111827;margin:0 0 12px}'
      + '#v198PrintRoot .pf-info{display:grid;grid-template-columns:76px 1fr;gap:6px 10px;font-size:11.5px;margin:0 0 14px}'
      + '#v198PrintRoot .pf-info dt{color:#4b5563;font-weight:700}'
      + '#v198PrintRoot .pf-info dd{margin:0;font-weight:800;border-bottom:1px solid #d1d5db;padding:0 3px 2px;min-height:1.1em}'
      + '#v198PrintRoot table{width:100%;border-collapse:collapse;font-size:11px;margin:0 0 14px;table-layout:fixed}'
      + '#v198PrintRoot th,#v198PrintRoot td{border:1px solid #6b7280;padding:7px 5px;text-align:center;word-break:keep-all}'
      + '#v198PrintRoot th{background:#f3f4f6;font-weight:800;font-size:10.5px}'
      + '#v198PrintRoot td.ag{text-align:left;font-weight:700}'
      + '#v198PrintRoot .pf-body{font-size:11.5px;line-height:1.9;margin:0 0 12px;white-space:pre-wrap;min-height:1.9em}'
      + '#v198PrintRoot .pf-sec-t{font-weight:900;margin:14px 0 4px;font-size:12px}'
      + '#v198PrintRoot .pf-sign{margin-top:34px;text-align:center;font-size:12px;line-height:2.1}'
      + '#v198PrintRoot .pf-to{margin-top:24px;text-align:center;font-size:12.5px;font-weight:900}'
      + '#v198PrintRoot .pf-foot{margin-top:16px;border-top:1px dashed #d1d5db;padding-top:8px;font-size:9px;color:#6b7280;text-align:center}'
      + '</style>'
      + pfPaperHtml(s);
    document.body.appendChild(root);
    var after = function () {
      if (root.parentNode) root.parentNode.removeChild(root);
      window.removeEventListener('afterprint', after);
    };
    window.addEventListener('afterprint', after);
    try { window.print(); } catch (e) { after(); }
    setTimeout(after, 2200);
  }

  /* ── 서식 이미지(PNG) ── */
  function wrapText(ctx, text, maxW) {
    var lines = [], cur = '';
    String(text || '').split('\n').forEach(function (para) {
      if (!para) { lines.push(''); return; }
      var line = '';
      for (var i = 0; i < para.length; i++) {
        var t = line + para.charAt(i);
        if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = para.charAt(i); }
        else line = t;
      }
      if (line) lines.push(line);
    });
    return lines;
  }
  function pfPngBlob(s) {
    return new Promise(function (resolve, reject) {
      try {
        var W = 1240, H = 1754, M = 96;
        var cv = document.createElement('canvas');
        cv.width = W; cv.height = H;
        var ctx = cv.getContext('2d');
        ctx.textBaseline = 'top';
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, W, H);
        var FF = '"Noto Sans KR","Apple SD Gothic Neo",sans-serif';
        var f = function (px, w) { return (w || 400) + ' ' + px + 'px ' + FF; };
        var y = 110;
        ctx.fillStyle = '#111827';
        ctx.textAlign = 'center';
        ctx.font = f(46, 900);
        ctx.fillText(s.kind === 'objection' ? '이 의 신 청 서' : '서 면 결 의 서', W / 2, y);
        y += 60;
        ctx.font = f(24, 400);
        ctx.fillStyle = '#4b5563';
        ctx.fillText('서금사재정비촉진5구역 주택재개발정비사업', W / 2, y);
        y += 46;
        ctx.fillStyle = '#111827';
        ctx.fillRect(M, y, W - M * 2, 3);
        y += 34;
        ctx.textAlign = 'left';
        pfInfoRows(s).forEach(function (r) {
          ctx.font = f(24, 700);
          ctx.fillStyle = '#4b5563';
          ctx.fillText(r[0], M, y);
          ctx.font = f(28, 800);
          ctx.fillStyle = '#111827';
          ctx.fillText(r[1], M + 180, y);
          ctx.fillStyle = '#d1d5db';
          ctx.fillRect(M + 180, y + 36, W - M * 2 - 180, 2);
          y += 56;
        });
        y += 14;
        if (s.kind === 'objection') {
          var blocks = [['1. 신청 취지', s.objTitle], ['2. 신청 이유', s.objBody], ['3. 요청 사항', s.objReq]];
          blocks.forEach(function (b) {
            ctx.font = f(27, 900);
            ctx.fillStyle = '#111827';
            ctx.fillText(b[0], M, y);
            y += 42;
            ctx.font = f(25, 400);
            ctx.fillStyle = '#1f2937';
            var lines = wrapText(ctx, b[1] || ' ', W - M * 2);
            lines.forEach(function (ln) {
              if (y > H - 330) return;
              ctx.fillText(ln, M, y);
              y += 40;
            });
            y += 18;
          });
        } else {
          var cw = [70, W - M * 2 - 70 - 120 * 3, 120, 120, 120];
          var x0 = M, hh = 54;
          ctx.strokeStyle = '#6b7280';
          ctx.lineWidth = 2;
          ctx.fillStyle = '#f3f4f6';
          ctx.fillRect(x0, y, cw[0] + cw[1] + cw[2] + cw[3] + cw[4], hh);
          var heads = ['연번', '안건', '찬성', '반대', '기권'];
          var cx = x0;
          ctx.font = f(22, 800);
          ctx.fillStyle = '#111827';
          ctx.textAlign = 'center';
          heads.forEach(function (h, i) {
            ctx.fillText(h, cx + cw[i] / 2, y + 15);
            ctx.strokeRect(cx, y, cw[i], hh);
            cx += cw[i];
          });
          y += hh;
          ctx.textAlign = 'left';
          s.agenda.forEach(function (a, i) {
            var rowH = 62;
            var labels = ['', a.t || ' '];
            ctx.strokeStyle = '#9ca3af';
            ctx.strokeRect(x0, y, cw[0] + cw[1] + cw[2] + cw[3] + cw[4], rowH);
            var c2 = x0;
            ctx.font = f(24, 800);
            ctx.fillStyle = '#111827';
            ctx.textAlign = 'center';
            ctx.fillText(String(i + 1), c2 + cw[0] / 2, y + 18);
            ctx.strokeRect(x0, y, cw[0], rowH);
            c2 += cw[0];
            ctx.textAlign = 'left';
            ctx.font = f(24, 700);
            var agl = wrapText(ctx, labels[1], cw[1] - 20);
            agl.slice(0, 2).forEach(function (ln, k) { ctx.fillText(ln, c2 + 10, y + 8 + k * 28); });
            ctx.strokeRect(c2, y, cw[1], rowH);
            c2 += cw[1];
            ctx.textAlign = 'center';
            ctx.font = f(30, 800);
            ['yes', 'no', 'abstain'].forEach(function (v, k) {
              if (a.v === v) ctx.fillText('○', c2 + cw[2] / 2, y + 14);
              ctx.strokeRect(c2, y, cw[2], rowH);
              c2 += cw[2];
            });
            y += rowH;
            ctx.textAlign = 'left';
          });
          y += 26;
          ctx.font = f(25, 400);
          ctx.fillStyle = '#1f2937';
          ctx.fillText('위 안건에 대하여 위와 같이 서면으로 의결권을 행사합니다.', M, y);
          y += 40;
        }
        /* 서명·날짜 */
        y = Math.max(y + 40, H - 330);
        ctx.textAlign = 'center';
        ctx.font = f(26, 400);
        ctx.fillStyle = '#111827';
        ctx.fillText(koreanDate(s.date), W / 2, y);
        y += 60;
        var label = s.kind === 'objection' ? '신청인' : '성명';
        ctx.fillText(label + '   ' + (s.name || '') + '     (서명 또는 인)', W / 2, y);
        y += 70;
        ctx.font = f(27, 900);
        ctx.fillText('서금사재정비촉진5구역 주택재개발정비사업조합 귀중', W / 2, y);
        ctx.font = f(19, 400);
        ctx.fillStyle = '#6b7280';
        ctx.fillText('서금사5구역 조합원 정보소통공간에서 만든 서식 · 조합이 공고한 서식이 있으면 그것을 우선해 주세요.', W / 2, H - 80);
        cv.toBlob(function (blob) {
          if (blob) resolve(blob); else reject(new Error('png_failed'));
        }, 'image/png');
      } catch (e) { reject(e); }
    });
  }

  function buildPrintForms() {
    if ($('sg5PrintForms')) return;
    var s = pfRead();
    var sec = document.createElement('section');
    sec.className = 'section v185 in';
    sec.id = 'sg5PrintForms';
    sec.setAttribute('data-group', 'info');
    sec.setAttribute('aria-labelledby', 'pfTitle');
    sec.style.scrollMarginTop = '130px';

    sec.innerHTML = '<span class="section-kicker">' + ico('i-print') + '서면결의 · 이의신청 서식</span>'
      + '<h2 id="pfTitle">이름과 동·호수만 넣고 인쇄하면 됩니다</h2>'
      + '<p class="section-desc">어르신도 그대로 쓰실 수 있게 <b>A4 서식</b>으로 만들어 인쇄·PDF 저장합니다.</p>'
      + '<div class="v198-card">'
      + '  <div class="pf-tabs" id="pfTabs"><button type="button" data-pfkind="resolution"' + (s.kind === 'resolution' ? ' class="on"' : '') + '>서면결의서</button>'
      + '    <button type="button" data-pfkind="objection"' + (s.kind === 'objection' ? ' class="on"' : '') + '>이의신청서</button></div>'
      + '  <div class="v198-grid2">'
      + '    <div class="v185-field" style="margin-bottom:9px"><label for="pfName">성명</label><input id="pfName" type="text" autocomplete="off" placeholder="예) 홍길동" value="' + esc(s.name) + '"></div>'
      + '    <div class="v185-field" style="margin-bottom:9px"><label for="pfBirth">생년월일</label><input id="pfBirth" type="text" inputmode="numeric" autocomplete="off" placeholder="예) 1952-03-01" value="' + esc(s.birth) + '"></div>'
      + '    <div class="v185-field" style="margin-bottom:9px"><label for="pfDong">동</label><input id="pfDong" type="text" inputmode="numeric" autocomplete="off" placeholder="예) 101" value="' + esc(s.dong) + '"></div>'
      + '    <div class="v185-field" style="margin-bottom:9px"><label for="pfHo">호수</label><input id="pfHo" type="text" inputmode="numeric" autocomplete="off" placeholder="예) 1203" value="' + esc(s.ho) + '"></div>'
      + '  </div>'
      + '  <div class="v185-field" style="margin-bottom:9px"><label for="pfPhone">연락처 (선택)</label><input id="pfPhone" type="tel" inputmode="tel" autocomplete="off" placeholder="예) 010-0000-0000" value="' + esc(s.phone) + '"></div>'
      + '  <div class="v185-field" style="margin-bottom:9px"><label for="pfDate">작성일</label><input id="pfDate" type="date" value="' + esc(s.date) + '"></div>'
      + '  <div id="pfResWrap">'
      + '    <p class="v198-lbl" style="margin-top:4px">안건별 찬성·반대·기권</p>'
      + '    <div class="pf-ag" id="pfAgenda"></div>'
      + '    <button type="button" class="v185-btn sm ghost" id="pfAddAg">+ 안건 추가</button>'
      + '  </div>'
      + '  <div id="pfObjWrap" hidden>'
      + '    <div class="v185-field" style="margin-bottom:9px"><label for="pfObjTitle">신청 취지 (한 줄)</label><input id="pfObjTitle" type="text" autocomplete="off" placeholder="예) 관리처분계획(안) 분담금 산정에 대한 이의" value="' + esc(s.objTitle) + '"></div>'
      + '    <div class="v185-field" style="margin-bottom:9px"><label for="pfObjBody">신청 이유 (요지)</label><textarea id="pfObjBody" rows="4" placeholder="어떤 점이 맞지 않는지 적어 주세요">' + esc(s.objBody) + '</textarea></div>'
      + '    <div class="v185-field" style="margin-bottom:0"><label for="pfObjReq">요청 사항</label><textarea id="pfObjReq" rows="3" placeholder="예) 산정 내역을 서면으로 알려 주시기 바랍니다">' + esc(s.objReq) + '</textarea></div>'
      + '  </div>'
      + '</div>'
      + '<div class="v198-card" style="padding:11px 10px">'
      + '  <div class="v198-card-h"><b style="font-size:.8rem">미리보기</b><span class="v185-chip mute">A4</span></div>'
      + '  <div class="pf-paper" id="pfPaper"></div>'
      + '</div>'
      + '<div style="display:flex;gap:6px;flex-wrap:wrap">'
      + '  <button type="button" class="v185-btn pri" id="pfPrint" style="flex:1 1 auto">' + ico('i-print', 14) + '인쇄 · PDF 저장</button>'
      + '  <button type="button" class="v185-btn" id="pfPng" style="flex:1 1 auto">' + ico('i-download', 14) + '이미지로 저장</button>'
      + '</div>'
      + '<div class="v185-msg" id="pfMsg" role="status" aria-live="polite"></div>'
      + '<p class="v198-note">· 인쇄 대화상자에서 “PDF로 저장”을 고르면 PDF 파일이 됩니다.<br>'
      + '· 이름·생년월일·동·호수는 이 기기에만 저장되고 서버로 보내지 않습니다.<br>'
      + '· 조합이 공고한 서식이 있으면 그 서식을 우선해 주세요.</p>';

    if (!insertSection(sec, $('infoRequest'), 'pane-docs')) return;

    function paintAgenda() {
      var host = $('pfAgenda');
      if (!host) return;
      var cur = pfRead();
      host.innerHTML = cur.agenda.map(function (a, i) {
        var on = function (v) { return a.v === v ? ' on' : ''; };
        return '<div class="pf-ag-row" data-i="' + i + '">'
          + '<input type="text" data-agt="' + i + '" value="' + esc(a.t) + '" placeholder="안건 ' + (i + 1) + '" aria-label="안건 ' + (i + 1) + '">'
          + '<span class="pf-ag-v">'
          + '<button type="button" data-agv="yes" data-i="' + i + '" class="' + on('yes').trim() + '">찬성</button>'
          + '<button type="button" data-agv="no" data-i="' + i + '" class="' + on('no').trim() + '">반대</button>'
          + '<button type="button" data-agv="abstain" data-i="' + i + '" class="' + on('abstain').trim() + '">기권</button>'
          + '</span>'
          + '<button type="button" class="pf-ag-del" data-agdel="' + i + '" aria-label="안건 삭제">×</button>'
          + '</div>';
      }).join('');
    }
    function paintPaper() {
      var cur = pfRead();
      var paper = $('pfPaper');
      if (paper) paper.innerHTML = pfPaperHtml(cur);
      var res = $('pfResWrap'), obj = $('pfObjWrap');
      if (res) res.hidden = cur.kind !== 'resolution';
      if (obj) obj.hidden = cur.kind !== 'objection';
      qsa('[data-pfkind]', sec).forEach(function (b) {
        b.classList.toggle('on', b.getAttribute('data-pfkind') === cur.kind);
      });
    }
    function msg(t, cls) {
      var m = $('pfMsg');
      if (!m) return;
      m.textContent = t || '';
      m.className = 'v185-msg' + (cls ? ' ' + cls : '');
    }

    paintAgenda();
    paintPaper();

    sec.addEventListener('click', function (e) {
      var k = e.target.closest('[data-pfkind]');
      if (k) { pfRead().kind = k.getAttribute('data-pfkind'); pfSave(); paintPaper(); return; }
      var v = e.target.closest('[data-agv]');
      if (v) {
        var i = Number(v.getAttribute('data-i'));
        var val = v.getAttribute('data-agv');
        var a = pfRead().agenda[i];
        if (a) { a.v = a.v === val ? '' : val; pfSave(); paintAgenda(); paintPaper(); }
        return;
      }
      var del = e.target.closest('[data-agdel]');
      if (del) {
        var di = Number(del.getAttribute('data-agdel'));
        pfRead().agenda.splice(di, 1);
        if (!pfRead().agenda.length) pfRead().agenda.push({ t: '', v: '' });
        pfSave(); paintAgenda(); paintPaper(); return;
      }
      if (e.target.closest('#pfAddAg')) {
        pfRead().agenda.push({ t: '', v: '' });
        pfSave(); paintAgenda(); paintPaper();
        return;
      }
      if (e.target.closest('#pfPrint')) {
        var cur = pfRead();
        if (!cur.name.trim()) { msg('성명을 먼저 적어 주세요.', 'err'); var n = $('pfName'); if (n) n.focus(); return; }
        msg('');
        pfPrint(cur);
        return;
      }
      if (e.target.closest('#pfPng')) {
        var cur2 = pfRead();
        if (!cur2.name.trim()) { msg('성명을 먼저 적어 주세요.', 'err'); var n2 = $('pfName'); if (n2) n2.focus(); return; }
        msg('이미지를 만드는 중입니다…');
        pfPngBlob(cur2).then(function (blob) {
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = (cur2.kind === 'objection' ? '이의신청서' : '서면결의서') + '-' + (cur2.name || '조합원') + '-' + cur2.date + '.png';
          document.body.appendChild(a);
          a.click();
          setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 4000);
          var prev = $('pfPngPrev');
          if (!prev) {
            prev = document.createElement('img');
            prev.id = 'pfPngPrev';
            prev.className = 'pf-img';
            prev.alt = '저장한 서식 미리보기';
            var host = $('pfMsg');
            if (host && host.parentNode) host.parentNode.insertBefore(prev, host.nextSibling);
          }
          prev.src = url;
          msg('이미지를 저장했습니다. 내려받은 파일은 휴대폰 “다운로드” 폴더에 있습니다.', 'ok');
        }).catch(function () { msg('이미지를 만들지 못했습니다. 인쇄(PDF 저장)를 이용해 주세요.', 'err'); });
        return;
      }
    });
    sec.addEventListener('input', function (e) {
      var id = e.target.id;
      var cur = pfRead();
      if (id === 'pfName') cur.name = e.target.value;
      else if (id === 'pfBirth') cur.birth = e.target.value;
      else if (id === 'pfDong') cur.dong = e.target.value;
      else if (id === 'pfHo') cur.ho = e.target.value;
      else if (id === 'pfPhone') cur.phone = e.target.value;
      else if (id === 'pfDate') cur.date = e.target.value || ymd();
      else if (id === 'pfObjTitle') cur.objTitle = e.target.value;
      else if (id === 'pfObjBody') cur.objBody = e.target.value;
      else if (id === 'pfObjReq') cur.objReq = e.target.value;
      else if (e.target.hasAttribute('data-agt')) {
        var i = Number(e.target.getAttribute('data-agt'));
        if (cur.agenda[i]) cur.agenda[i].t = e.target.value;
      } else return;
      pfSave();
      if (id !== 'pfName' && id !== 'pfDate') paintPaper();
      else paintPaper();
    });
  }

  /* ═══════════════════════════════════════════════════════════════
     ② 조건별 맞춤 푸시 알림
     ═══════════════════════════════════════════════════════════════ */
  var TOPIC_KEY = 'sg5_push_topics_v1';
  var TOPICS = [
    { k: 'gosi', label: '새 고시·총회 공고', sub: '구청 고시, 총회·서면결의 공고가 올라오면', icon: 'i-megaphone' },
    { k: 'news', label: '금정구·서금사5 뉴스 속보', sub: '우리 구역·금정구 부동산 뉴스가 뜨면', icon: 'i-news' },
    { k: 'deal', label: '인근 84㎡ 실거래 변동', sub: '비교 단지 84㎡ 신고가·거래가 바뀌면', icon: 'i-trend' },
    { k: 'briefing', label: '아침 7시 브리핑', sub: '매일 아침 오늘의 뉴스·시세 요약', icon: 'i-sun' }
  ];
  function topicsRead() {
    var st = LSjson(TOPIC_KEY) || {};
    var out = {};
    TOPICS.forEach(function (t) { out[t.k] = st[t.k] !== false; });
    return out;
  }
  function topicsSave(st) { LSset(TOPIC_KEY, JSON.stringify(st)); topicsToIdb(st); }
  /* 서비스워커는 localStorage를 못 읽으므로 IndexedDB에 한 번 더 적어 둔다 */
  function topicsToIdb(st) {
    try {
      var rq = indexedDB.open('sg5-prefs', 1);
      rq.onupgradeneeded = function (e) { try { e.target.result.createObjectStore('kv'); } catch (err) {} };
      rq.onsuccess = function (e) {
        try {
          var db = e.target.result;
          var tx = db.transaction('kv', 'readwrite');
          tx.objectStore('kv').put(st, 'pushTopics');
        } catch (err) {}
      };
    } catch (e) {}
  }
  window.sg5PushTopics = function () {
    var st = topicsRead();
    return TOPICS.filter(function (t) { return st[t.k]; }).map(function (t) { return t.k; });
  };

  function topicPushSync() {
    if (typeof navigator === 'undefined' || !navigator.serviceWorker) return;
    navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager ? reg.pushManager.getSubscription() : null;
    }).then(function (sub) {
      if (!sub) return;
      var json = sub.toJSON ? sub.toJSON() : sub;
      fetch('/api/push-subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscription: json, topics: window.sg5PushTopics() })
      }).catch(function () {});
    }).catch(function () {});
  }

  function injectTopics() {
    var back = $('sg5SettingsBackdrop');
    if (!back || $('v198SetTopics')) return;
    var host = back.querySelector('.sg5-set-in');
    if (!host) return;
    var st = topicsRead();
    var sec = document.createElement('div');
    sec.className = 'sg5-set-sec';
    sec.id = 'v198SetTopics';
    sec.innerHTML = '<div class="sg5-set-label">알림 받을 소식</div>'
      + TOPICS.map(function (t) {
        return '<button type="button" class="sg5-set-row" data-v198topic="' + t.k + '">'
          + '<svg class="sg5-set-ic"><use href="#' + t.icon + '"></use></svg>'
          + '<span class="sg5-set-row-t">' + t.label
          + '<span class="sg5-set-sub" style="display:block;font-size:.72rem;font-weight:500;color:#94a3b8;margin-top:2px;">' + t.sub + '</span></span>'
          + '<span class="sg5-switch' + (st[t.k] ? ' is-on' : '') + '" id="v198Sw_' + t.k + '"></span></button>';
      }).join('')
      + '<p class="sg5-set-sub" id="v198TopicHint" style="padding:6px 2px 0;font-size:.7rem;line-height:1.55;color:#94a3b8;">아침 7시 브리핑 알림은 지금 바로 옵니다. 고시·뉴스·실거래 소식은 준비되는 대로 켜 둔 것만 보냅니다. 위의 “뉴스·시세 알림 받기”가 꺼져 있으면 도착하지 않습니다.</p>';
    var anchor = $('sg5SetPushTestRow');
    var anchorSec = anchor ? anchor.closest('.sg5-set-sec') : null;
    if (anchorSec && anchorSec.parentNode) anchorSec.parentNode.insertBefore(sec, anchorSec.nextSibling);
    else {
      var first = host.querySelector('.sg5-set-sec');
      if (first && first.nextSibling) host.insertBefore(sec, first.nextSibling);
      else host.appendChild(sec);
    }
    sec.addEventListener('click', function (e) {
      var row = e.target.closest('[data-v198topic]');
      if (!row) return;
      var k = row.getAttribute('data-v198topic');
      var cur = topicsRead();
      cur[k] = !cur[k];
      topicsSave(cur);
      var sw = $('v198Sw_' + k);
      if (sw) sw.classList.toggle('is-on', cur[k]);
      var hint = $('v198TopicHint');
      var on = typeof window.sg5PushOn === 'function' ? window.sg5PushOn() : false;
      if (hint) {
        hint.textContent = on
          ? '바꾼 설정은 바로 적용됩니다. 아침 7시 브리핑은 지금 바로 오고, 고시·뉴스·실거래 소식은 준비되는 대로 보냅니다.'
          : '위의 “뉴스·시세 알림 받기”를 켜야 실제로 도착합니다.';
      }
      topicPushSync();
    });
  }

  /* MY BOX 저장 → 평형별 자산가치의 '내 평형·분담금' 다시 그리기 */
  function hookMyBox() {
    var save = window.rvSaveMy;
    if (typeof save === 'function' && !save.__v198) {
      var wrapped = function () {
        var r = save.apply(this, arguments);
        setTimeout(function () {
          try { paintTypeAssets(); } catch (e) {}
          try { syncLqMyBox(); } catch (e) {}
        }, 80);
        return r;
      };
      wrapped.__v198 = 1;
      window.rvSaveMy = wrapped;
    }
    var paint = window.rvPaintMy;
    if (typeof paint === 'function' && !paint.__v198) {
      var pw = function () {
        var r = paint.apply(this, arguments);
        try { paintTypeAssets(); } catch (e) {}
        return r;
      };
      pw.__v198 = 1;
      window.rvPaintMy = pw;
    }
  }

  /* ═══════════════ boot ═══════════════ */
  function boot() {
    try { injectCss(); } catch (e) {}
    try { buildLiquidation(); } catch (e) {}
    try { buildTypeAssets(); } catch (e) {}
    try { buildPrintForms(); } catch (e) {}
    try { injectTopics(); } catch (e) {}
    try { hookMyBox(); } catch (e) {}
    try { syncLqMyBox(); } catch (e) {}
    try { topicsToIdb(topicsRead()); } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 260); });
  else setTimeout(boot, 260);
  [900, 2000, 3800, 6000].forEach(function (ms) { setTimeout(boot, ms); });

  window.SG5V198 = { version: 'v198', topics: topicsRead };
})();
