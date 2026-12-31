/* ═══════════════════════════════════════════════════════════════════════════
   v230 · 고도화 R2 1차 — 인포그래픽 4종 + A4 한 장 요약 (총 5종)
   ───────────────────────────────────────────────────────────────────────────
   설계: benchmarking/2026-12-07-upgrade-r2.md 의 ④⑤⑥⑦⑨
     ④ 평형 구성 벌집      #sg5HoneycombBox     1칸 ≈ 38세대 · 100칸
     ⑤ 분담금 시나리오 팬   #sg5FanChartBox      2026~2031 · 공사비 0/3/6% · 이주 24/36/48개월
     ⑥ 자금 스윔레인        #sg5SwimlaneBox      나·조합·은행·시공사 4레인 × 6단계
     ⑦ 사업 활동 히트맵     #sg5ActivityHeatmap  2018~2026 · 12개월 × 9년
     ⑨ A4 한 장 요약        #sg5A4Brief(+Btn)    인쇄 · PNG 저장 · 미리보기 모달
   · 새 api/*.js 파일은 만들지 않는다(Vercel Hobby 함수 12개 제한).
   · 기존 기능은 하나도 지우지 않는다. 이 파일은 덧붙이기만 한다.
   · 숫자는 모두 기존 자료에서 다시 계산하거나 그대로 옮겼고, 가정치는 화면에 적었다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v230) return;
  window.__sg5v230 = 1;

  var V = 'v230';

  /* ── 기본 도구 ─────────────────────────────────────────────────────── */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ico(id, px) {
    var sz = px || 16;
    return '<svg class="ic" aria-hidden="true" focusable="false" style="width:' + sz + 'px;height:' + sz + 'px"><use href="#' + id + '"></use></svg>';
  }
  function haptic(kind) {
    try { if (navigator.vibrate) navigator.vibrate(kind === 'tab' ? 8 : 6); } catch (e) {}
  }
  function eok(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    var e = Math.floor(n / 100000000), m = Math.round((n % 100000000) / 10000);
    if (e && m) return e + '억 ' + m.toLocaleString() + '만';
    if (e) return e + '억';
    return m.toLocaleString() + '만';
  }
  function won(n) { return eok(n) + ' 원'; }
  function n0(n) { return (Math.round(Number(n) || 0)).toLocaleString(); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* ── 공통 자료 ─────────────────────────────────────────────────────── */
  var TYPES = [
    { k: '59', label: '59㎡', py: 25, price: 450000000 },
    { k: '84', label: '84㎡', py: 34, price: 627780000 },
    { k: '99', label: '99㎡', py: 40, price: 740000000 },
    { k: '116', label: '116㎡', py: 47, price: 860000000 },
    { k: '127', label: '127㎡', py: 51, price: 940000000 },
    { k: '95T', label: '95T', py: 38, price: 780000000 },
    { k: '103T', label: '103T', py: 42, price: 840000000 }
  ];
  function typeOf(price) {
    var p = String(price || '');
    for (var i = 0; i < TYPES.length; i++) if (String(TYPES[i].price) === p) return TYPES[i];
    return TYPES[1];
  }
  /* MY BOX(권리가액 + 관심 평형) — 없으면 84타입 2억 원으로 계산하고 화면에 적는다 */
  function myBox() {
    try {
      var d = JSON.parse(localStorage.getItem('sg5_my_home_v1') || 'null');
      if (d && typeof d.right === 'number' && d.right > 0 && d.price) {
        return { right: d.right, type: typeOf(d.price), real: true };
      }
    } catch (e) {}
    return { right: 200000000, type: TYPES[1], real: false };
  }

  var HH = 3802;                         /* 금정구 고시 제2024-113호 */
  var MEMBER = 2301;                     /* 조합원 */
  var SALE_HH = 3416;                    /* 분양 3,416 (3,802 − 임대 386) */
  var COST_PER_PY = 7500000;             /* 평당 공사비 750만 원 (2025.02 통지) */
  var FIN_PER_YEAR = 7100000;            /* 세대당 연 금융비용 가정(사이트 #delay와 동일) */
  var LOAN_RATE = 0.045;                 /* 이주비 금리 가정 */
  var SINCE = new Date(2024, 6, 29);     /* 사업시행계획인가 */
  var NEXT_D = new Date(2027, 0, 7);     /* 이사회 — 통합심의 추진의 건 */

  var MIX = [
    { key: '84', label: '84㎡', hh: 2183, cells: 57, color: '#1688F0', dark: '#3C9DF6' },
    { key: '59', label: '59㎡', hh: 596, cells: 16, color: '#1FA34A', dark: '#48C97C' },
    { key: '99', label: '99㎡', hh: 454, cells: 12, color: '#C0871A', dark: '#E2AC47' },
    { key: 'lease', label: '39㎡ 임대', hh: 386, cells: 10, color: '#7B6BD6', dark: '#A597F0', dash: 1 },
    { key: '127', label: '127㎡', hh: 120, cells: 3, color: '#0E7490', dark: '#3BA6C4' },
    { key: '116', label: '116㎡', hh: 55, cells: 1, color: '#64748B', dark: '#9BB0C6' },
    { key: 'small', label: '95T·103T', hh: 8, cells: 1, color: '#9FAEBF', dark: '#7C8CA0', note: '각 4세대' }
  ];
  var MIX_TOTAL = MIX.reduce(function (a, m) { return a + m.hh; }, 0);

  /* ⑦ 히트맵 — 부산 정비구역 378곳 steps의 단계 이정표 날짜를 월별로 센 값
     (data/busan_zone_detail.json에서 빌드 시 1회 계산, 새 API 없음) */
  var HEAT = {
    '2018': [1, 5, 2, 2, 1, 3, 3, 2, 1, 0, 1, 4],
    '2019': [3, 0, 2, 2, 1, 0, 2, 2, 2, 2, 1, 2],
    '2020': [2, 4, 4, 2, 3, 3, 5, 3, 3, 2, 3, 4],
    '2021': [6, 4, 1, 1, 4, 3, 0, 3, 4, 3, 8, 4],
    '2022': [4, 6, 12, 5, 6, 9, 13, 5, 6, 5, 4, 11],
    '2023': [7, 4, 10, 4, 8, 10, 10, 4, 8, 10, 12, 12],
    '2024': [13, 6, 7, 6, 10, 9, 8, 7, 4, 6, 12, 9],
    '2025': [12, 8, 13, 12, 5, 20, 13, 14, 15, 9, 23, 20],
    '2026': [16, 11, 13, 18, 10, 21, 14, 9, 15, 4, 1, 0]
  };
  /* 그 달 대표 구역·단계(최대 3) — 툴팁용 */
  var HEAT_TOP = {
    '2024-07': ['서금사재정비촉진5구역 · 사업시행계획인가', '감만1구역 · 관리처분계획', '우암2구역 · 착공'],
    '2025-06': ['대연8구역 · 관리처분계획', '초량3구역 · 사업시행계획인가', '범일2구역 · 조합설립인가'],
    '2025-11': ['사직3구역 · 관리처분계획', '전포1구역 · 착공', '감천2구역 · 사업시행계획인가'],
    '2025-12': ['수영4구역 · 관리처분계획', '광안1구역 · 준공', '하단3구역 · 사업시행계획인가'],
    '2026-06': ['우암2구역 · 준공', '초읍1구역 · 착공', '정관2구역 · 관리처분계획'],
    '2026-10': ['민락2구역 · 착공', '만덕3구역 · 사업시행계획인가'],
    '2026-11': ['좌천1구역 · 관리처분계획']
  };
  /* 우리 구역에서 날짜가 확인된 기록만 */
  var OUR_EVENTS = {
    '2018-05': '추진위원회 변경승인', '2018-06': '조합설립인가',
    '2022-03': '정비계획·정비구역 지정(변경)', '2022-06': '조합설립 변경인가',
    '2024-07': '사업시행계획인가 고시', '2025-02': '감정평가 통지·분양신청',
    '2026-08': '설계변경안 28쪽 검토'
  };

  /* ═══════════════════════════════════════════════════════════════════════
     1. 스타일
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* 공통 카드 */
    '.v230-card{position:relative;border:1px solid var(--v5-line);border-radius:18px;background:var(--v5-bg);padding:14px 13px 13px;margin-top:10px}',
    '.v230-card:first-of-type{margin-top:0}',
    '.v230-card h3{display:flex;align-items:center;gap:6px;margin:0;font-size:.86rem;font-weight:900;letter-spacing:-.035em;color:var(--v5-ink);word-break:keep-all;line-height:1.3}',
    '.v230-card h3 .ic{width:15px;height:15px;color:var(--v5-brand);flex:0 0 auto}',
    '.v230-sub{margin:5px 0 0;font-size:.66rem;font-weight:700;color:var(--v5-sub);line-height:1.5;word-break:keep-all}',
    '.v230-cap{margin:9px 0 0;font-size:.6rem;line-height:1.55;color:var(--v5-sub);font-weight:600;word-break:keep-all}',
    '.v230-cap b{color:var(--v5-ink);font-weight:800}',
    '.v230-num{font-variant-numeric:tabular-nums}',

    /* ④ 벌집 → v362 10×10 와플 + 가로 비율 바 */
    '.v362-honey{margin:11px 0 0}',
    '.v362-prop{display:flex;gap:2px;height:14px;border-radius:7px;overflow:hidden;background:var(--v5-soft,rgba(15,23,42,.05))}',
    '.v362-prop i{display:block;height:100%;border-radius:2px;transition:opacity .2s ease}',
    '.v362-prop i.is-dim{opacity:.22}',
    '.v362-waffle{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:3px;margin:11px 0 0}',
    '.v362-waffle i{display:block;aspect-ratio:1/1;border-radius:3px;background:var(--c);transition:opacity .2s ease,transform .2s ease,box-shadow .2s ease}',
    '.v362-waffle i.is-dim{opacity:.18}',
    '.v362-waffle i.is-on{transform:scale(1.06);box-shadow:inset 0 0 0 2px rgba(255,255,255,.9)}',
    'html[data-theme="dark"] .v362-waffle i.is-on{box-shadow:inset 0 0 0 2px rgba(10,20,34,.85)}',
    '.v362-waffle-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:9px 0 0;font-size:.55rem;font-weight:800;letter-spacing:-.01em;color:var(--v5-sub,#54657c)}',
    '.v362-waffle-h span{font-variant-numeric:tabular-nums}',
    '.v230-legend{display:flex;flex-direction:column;gap:1px;margin-top:9px}',
    '.v230-leg{display:flex;align-items:center;gap:8px;width:100%;border:0;background:none;font-family:inherit;text-align:left;padding:0 4px;border-radius:10px;cursor:pointer;min-height:44px;-webkit-tap-highlight-color:transparent;transition:background .16s ease,transform .16s ease}',
    '.v230-leg:active{background:var(--v5-soft);transform:scale(.995)}',
    '.v230-leg.is-on{background:var(--v5-soft)}',
    '.v230-leg i{flex:0 0 auto;width:11px;height:11px;border-radius:3.5px}',
    '.v230-leg i.dash{background:none!important;border:2px dashed currentColor;border-radius:3px}',
    '.v230-leg b{flex:0 0 auto;font-size:.72rem;font-weight:900;letter-spacing:-.03em;color:var(--v5-ink);min-width:58px;white-space:nowrap}',
    '.v230-leg .vb{flex:1 1 auto;min-width:24px;height:6px;border-radius:3px;background:var(--v5-soft,rgba(15,23,42,.06));overflow:hidden}',
    '.v230-leg .vb u{display:block;height:100%;border-radius:3px;background:currentColor;text-decoration:none}',
    '.v230-leg .n{flex:0 0 auto;font-size:.68rem;font-weight:800;color:var(--v5-sub);font-variant-numeric:tabular-nums;min-width:56px;text-align:right;white-space:nowrap}',
    '.v230-leg .p{flex:0 0 auto;font-size:.66rem;font-weight:900;color:var(--v5-brand);font-variant-numeric:tabular-nums;min-width:42px;text-align:right;white-space:nowrap}',
    '.v230-leg .w{flex:1 1 auto;text-align:right;font-size:.58rem;font-weight:800;color:var(--v5-sub);white-space:nowrap}',
    '.v230-leg .w em{font-style:normal;color:var(--v5-green)}',
    '.v230-detail{margin-top:9px;padding:9px 11px;border-radius:12px;background:var(--v5-soft);font-size:.68rem;line-height:1.55;font-weight:700;color:var(--v5-sub);word-break:keep-all}',
    '.v230-detail b{color:var(--v5-ink);font-weight:900}',
    '.v230-chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:9px}',
    '.v230-chip{display:inline-flex;align-items:center;gap:4px;padding:5px 9px;border-radius:999px;border:1px solid var(--v5-line);background:var(--v5-soft);color:var(--v5-sub);font-family:inherit;font-size:.62rem;font-weight:800;letter-spacing:-.02em;cursor:pointer;min-height:30px}',
    '.v230-chip[aria-pressed="true"]{background:rgba(22,136,240,.12);border-color:var(--v5-brand);color:#1266c4}',
    '.v230-hint{margin:8px 0 0;font-size:.62rem;line-height:1.5;font-weight:700;color:var(--v5-sub);letter-spacing:-.02em;word-break:keep-all}',
    '.v230-hint b{color:var(--v5-ink);font-weight:900}',
    'html[data-theme="dark"] .v230-chip[aria-pressed="true"]{background:rgba(95,176,255,.18);color:#cbe6ff}',

    /* ⑤ 팬 차트 */
    '.v230-fan{display:block;width:100%;height:auto;margin:6px 0 0;overflow:visible;touch-action:pan-y}',
    '.v230-fan .ax{stroke:var(--v5-line);stroke-width:1}',
    '.v230-fan .tx{fill:var(--v5-sub);font-size:9.5px;font-weight:800;font-family:inherit;font-variant-numeric:tabular-nums}',
    '.v230-fan .grid{stroke:var(--v5-line);stroke-width:.8;stroke-dasharray:2 4;opacity:.7}',
    '.v230-fan .band{opacity:.16;fill:#1688F0}',
    'html[data-theme="dark"] .v230-fan .band{opacity:.2;fill:#5FB0FF}',
    '.v230-fan .ln{fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}',
    '.v230-fan .ln.s0{stroke:#1FA34A}', '.v230-fan .ln.s3{stroke:#1688F0}', '.v230-fan .ln.s6{stroke:#C0392B}',
    'html[data-theme="dark"] .v230-fan .ln.s0{stroke:#57D68A}', 'html[data-theme="dark"] .v230-fan .ln.s3{stroke:#5FB0FF}', 'html[data-theme="dark"] .v230-fan .ln.s6{stroke:#FF9E8E}',
    '.v230-fan .dot{fill:var(--v5-bg);stroke-width:2.2}',
    '.v230-fan .col{fill:transparent;cursor:pointer}',
    '.v230-fan .col.is-on{fill:rgba(22,136,240,.07)}',
    '.v230-fan-num{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;margin-top:2px}',
    '.v230-fan-num b{font-size:1.28rem;font-weight:900;letter-spacing:-.05em;color:var(--v5-ink);font-variant-numeric:tabular-nums;line-height:1.1}',
    '.v230-fan-num span{font-size:.64rem;font-weight:800;color:var(--v5-sub)}',
    '.v230-key{display:flex;flex-wrap:nowrap;gap:4px 6px;margin-top:7px;font-size:.56rem;font-weight:800;color:var(--v5-sub);letter-spacing:-.045em;white-space:nowrap}',
    '.v230-key span{display:inline-flex;align-items:center;gap:4px}',
    '.v230-key i{width:14px;height:3px;border-radius:2px;display:inline-block}',

    /* ⑥ 스윔레인 */
    '.v230-lanes{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}',
    '.v230-ln{display:inline-flex;align-items:center;gap:4px;font-size:.68rem;font-weight:900;padding:3px 7px;border-radius:999px;color:#33415C}',
    'html[data-theme="dark"] .v230-ln{color:#C7D0DA}',
    '.v230-ln i{width:6px;height:6px;border-radius:50%}',
    '.v230-stage{margin-top:9px;padding:9px 10px 10px;border:1px solid var(--v5-line);border-radius:13px;background:var(--v5-soft)}',
    '.v230-stage-h{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap}',
    '.v230-stage-h b{font-size:.74rem;font-weight:900;letter-spacing:-.03em;color:var(--v5-ink)}',
    '.v230-stage-h span{font-size:.58rem;font-weight:800;color:var(--v5-sub)}',
    '.v230-wno{display:inline-grid;place-items:center;width:17px;height:17px;border-radius:50%;background:var(--v5-brand);color:#fff;font-size:.58rem;font-weight:900;flex:0 0 auto}',
    '.v230-flow{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:6px;margin-top:7px}',
    '.v230-p{display:inline-flex;align-items:center;justify-content:center;min-width:42px;padding:4px 7px;border-radius:8px;font-size:.68rem;font-weight:900;color:#fff;white-space:nowrap}',
    '.v230-arr{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0}',
    '.v230-arr .l{position:relative;width:100%;height:2px;border-radius:2px;background:var(--v5-brand);opacity:.62}',
    '.v230-arr .l::after{content:"";position:absolute;right:-1px;top:-3px;border-left:7px solid var(--v5-brand);border-top:4.5px solid transparent;border-bottom:4.5px solid transparent;opacity:.85}',
    '.v230-flow.rev .v230-arr .l::after{right:auto;left:-1px;border-left:0;border-right:7px solid var(--v5-brand)}',
    '.v230-arr em{font-style:normal;font-size:.56rem;font-weight:800;line-height:1.3;color:var(--v5-sub);text-align:center;word-break:keep-all;padding:0 2px}',
    '.v230-arr em b{color:var(--v5-ink);font-weight:900;font-variant-numeric:tabular-nums}',
    '.v230-flow.tbd .v230-arr .l{height:2px;border:0;background:repeating-linear-gradient(90deg,var(--v5-sub) 0 4px,transparent 4px 8px);opacity:.75}',
    '.v230-flow.tbd .v230-arr .l::after{border-left-color:var(--v5-sub);border-right-color:var(--v5-sub);opacity:.85}',

    /* ⑦ 히트맵 */
    '.v230-heat{display:grid;grid-template-columns:31px repeat(12,minmax(0,1fr));gap:3px;margin-top:8px;align-items:center}',
    '.v230-hmonth{font-size:.5rem;font-weight:800;color:var(--v5-sub);text-align:center;line-height:1;font-variant-numeric:tabular-nums}',
    '.v230-hyear{font-size:.52rem;font-weight:900;color:var(--v5-sub);font-variant-numeric:tabular-nums;text-align:right;padding-right:3px;white-space:nowrap;letter-spacing:-.04em}',
    '.v230-cell{position:relative;height:19px;border-radius:4px;border:1px solid transparent;background:#EDF1F6;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    'html[data-theme="dark"] .v230-cell{background:rgba(148,163,184,.13)}',
    '.v230-cell[data-l="1"]{background:rgba(22,136,240,.24)}',
    '.v230-cell[data-l="2"]{background:rgba(22,136,240,.42)}',
    '.v230-cell[data-l="3"]{background:rgba(22,136,240,.64)}',
    '.v230-cell[data-l="4"]{background:rgba(22,136,240,.9)}',
    'html[data-theme="dark"] .v230-cell[data-l="1"]{background:rgba(95,176,255,.26)}',
    'html[data-theme="dark"] .v230-cell[data-l="2"]{background:rgba(95,176,255,.44)}',
    'html[data-theme="dark"] .v230-cell[data-l="3"]{background:rgba(95,176,255,.66)}',
    'html[data-theme="dark"] .v230-cell[data-l="4"]{background:rgba(95,176,255,.92)}',
    '.v230-cell.is-on{box-shadow:0 0 0 2px var(--v5-brand);z-index:2}',
    '.v230-cell .our{position:absolute;left:50%;top:50%;width:5px;height:5px;margin:-2.5px 0 0 -2.5px;border-radius:50%;background:#C0392B;box-shadow:0 0 0 1.5px var(--v5-bg)}',
    'html[data-theme="dark"] .v230-cell .our{background:#FF8A7A}',
    '.v230-scale{display:flex;align-items:center;gap:4px;margin-top:8px;font-size:.55rem;font-weight:800;color:var(--v5-sub)}',
    '.v230-scale i{width:13px;height:9px;border-radius:3px;display:inline-block}',
    'html[data-theme="dark"] .v230-scale i[data-s="1"]{background:rgba(95,176,255,.2)!important}',
    'html[data-theme="dark"] .v230-scale i[data-s="2"]{background:rgba(95,176,255,.38)!important}',
    'html[data-theme="dark"] .v230-scale i[data-s="3"]{background:rgba(95,176,255,.6)!important}',
    'html[data-theme="dark"] .v230-scale i[data-s="4"]{background:rgba(95,176,255,.88)!important}',
    '.v230-quiet{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}',
    '.v230-q{display:inline-flex;align-items:center;gap:4px;padding:4px 8px;border-radius:999px;background:var(--v5-soft);border:1px solid var(--v5-line);font-size:.58rem;font-weight:800;color:var(--v5-sub)}',

    /* ⑨ A4 */
    '.v230-a4row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:10px}',
    '.v230-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 15px;border-radius:13px;border:1px solid var(--v5-line);background:var(--v5-bg);color:var(--v5-ink);font-family:inherit;font-size:.78rem;font-weight:900;letter-spacing:-.03em;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .16s cubic-bezier(.22,.9,.3,1)}',
    '.v230-btn:active{transform:scale(.97)}',
    '.v230-btn.pri{background:var(--v5-brand);border-color:var(--v5-brand);color:#fff}',
    'html[data-theme="dark"] .v230-btn.pri{color:#04121f}',
    '.v230-btn .ic{width:15px;height:15px}',
    '.v230-a4note{font-size:.6rem;font-weight:700;color:var(--v5-sub);line-height:1.5;margin:7px 0 0;word-break:keep-all}',
    'body.sg5-a4-open{overflow:hidden}',

    /* A4 모달 */
    '#sg5A4Modal{position:fixed;inset:0;z-index:10090;display:none;flex-direction:column;background:rgba(10,18,30,.72);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}',
    '#sg5A4Modal.is-open{display:flex}',
    '.v230-a4bar{flex:0 0 auto;display:flex;align-items:center;gap:6px;padding:10px 12px;padding-top:calc(10px + env(safe-area-inset-top,0px));background:rgba(20,28,40,.92);color:#fff}',
    '.v230-a4bar b{flex:1 1 auto;font-size:.8rem;font-weight:900;letter-spacing:-.03em}',
    '.v230-a4bar button{flex:0 0 auto;min-height:36px;padding:0 11px;border-radius:10px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.1);color:#fff;font-family:inherit;font-size:.7rem;font-weight:900;cursor:pointer;display:inline-flex;align-items:center;gap:4px}',
    '.v230-a4bar button.pri{background:#1688F0;border-color:#1688F0;color:#fff}',
    '.v230-a4scroll{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:12px 10px calc(24px + env(safe-area-inset-bottom,0px))}',
    '#sg5A4Shot{display:block;width:100%;max-width:420px;margin:0 auto 10px;border-radius:8px;background:#fff}',

    /* A4 종이 — 화면·인쇄 공용(글자 크기는 .a4sheet의 font-size에 비례) */
    '.a4sheet{box-sizing:border-box;width:100%;max-width:420px;min-height:52.3em;margin:0 auto;background:#fff;color:#101820;font-size:10px;line-height:1.38;padding:1.7em 1.8em 1.5em;border-radius:6px;box-shadow:0 10px 30px rgba(0,0,0,.35);letter-spacing:-.02em;font-family:"Noto Sans KR","Pretendard Variable",Pretendard,-apple-system,"Malgun Gothic",sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}',
    '.a4sheet *{box-sizing:border-box}',
    '.a4-hd{display:flex;align-items:flex-start;justify-content:space-between;gap:1em;border-bottom:.18em solid #101820;padding-bottom:.6em}',
    '.a4-hd b{display:block;font-size:1.55em;font-weight:900;letter-spacing:-.05em;line-height:1.15}',
    '.a4-hd span{display:block;font-size:.86em;font-weight:700;color:#4A5666;margin-top:.2em}',
    '.a4-hd em{font-style:normal;font-size:.8em;font-weight:800;color:#4A5666;text-align:right;white-space:nowrap;line-height:1.5}',
    '.a4-k{font-size:.78em;font-weight:900;color:#1688F0;letter-spacing:.02em;margin:1em 0 .4em}',
    '.a4-nums{display:grid;grid-template-columns:repeat(4,1fr);gap:.5em}',
    '.a4-n{border:1px solid #D5DEE9;border-radius:.5em;padding:.55em .5em .5em}',
    '.a4-n u{display:block;text-decoration:none;font-size:.72em;font-weight:800;color:#4A5666}',
    '.a4-n b{display:block;font-size:1.5em;font-weight:900;letter-spacing:-.05em;line-height:1.1;margin-top:.12em;font-variant-numeric:tabular-nums}',
    '.a4-n b small{font-size:.5em;font-weight:800;letter-spacing:0}',
    '.a4-n i{display:block;font-style:normal;font-size:.66em;font-weight:700;color:#5C6B7F;margin-top:.2em}',
    '.a4-two{display:grid;grid-template-columns:1.25fr 1fr;gap:.7em;margin-top:.9em}',
    '.a4-box{border:1px solid #D5DEE9;border-radius:.5em;padding:.6em .7em}',
    '.a4-box.cal{background:#F5F9FE;border-color:#C6DDF6}',
    '.a4-box u{display:block;text-decoration:none;font-size:.74em;font-weight:900;color:#4A5666;margin-bottom:.3em}',
    '.a4-kv{display:flex;justify-content:space-between;gap:.6em;font-size:.78em;padding:.16em 0;border-bottom:1px dotted #DDE5EF}',
    '.a4-kv:last-child{border-bottom:0}',
    '.a4-kv span{color:#4A5666;font-weight:700}',
    '.a4-kv b{font-weight:900;font-variant-numeric:tabular-nums;text-align:right}',
    '.a4-kv.big b{font-size:1.15em;color:#0B5FBF}',
    '.a4-dday{display:flex;align-items:baseline;gap:.35em;margin:.1em 0 .25em}',
    '.a4-dday b{font-size:2em;font-weight:900;letter-spacing:-.06em;line-height:1;font-variant-numeric:tabular-nums}',
    '.a4-dday span{font-size:.8em;font-weight:800;color:#4A5666}',
    '.a4-step{display:block;width:100%;height:.62em;margin-top:.45em}',
    '.a4-step svg{display:block;width:100%;height:100%}',
    '.a4-sm{font-size:.68em;font-weight:700;color:#4A5666;margin-top:.3em;line-height:1.45}',
    '.a4-mix{margin-top:.9em}',
    '.a4-mix u{display:block;text-decoration:none;font-size:.74em;font-weight:900;color:#4A5666;margin-bottom:.32em}',
    '.a4-mixb{display:block;width:100%;height:1.5em;border-radius:.3em;border:1px solid #C9D5E3}',
    '.a4-mixb svg{display:block;width:100%;height:100%}',
    '.a4-mixl{display:flex;flex-wrap:wrap;gap:.15em .9em;margin-top:.35em;font-size:.68em;font-weight:800;color:#3C4858}',
    '.a4-mixl span{display:inline-flex;align-items:center;gap:.3em}',
    '.a4-mixl i{width:.62em;height:.62em;border-radius:.12em;display:inline-block}',
    '.a4-qrrow{display:grid;grid-template-columns:1fr 4.6em;gap:.8em;align-items:center;margin-top:.9em;border-top:.12em solid #101820;padding-top:.7em}',
    '.a4-qrrow .txt{font-size:.7em;font-weight:700;color:#3C4858;line-height:1.5}',
    '.a4-qrrow .txt b{display:block;font-size:.95em;font-weight:900;color:#101820;letter-spacing:-.03em;word-break:break-all}',
    '.a4-todo{display:grid;grid-template-columns:1fr 1fr;gap:.7em;margin-top:.85em}',
    '.a4-todo u{display:block;text-decoration:none;font-size:.74em;font-weight:900;color:#4A5666;margin-bottom:.3em}',
    '.a4-todo ol{margin:0;padding:0;list-style:none}',
    '.a4-todo li{position:relative;padding-left:1.1em;font-size:.74em;font-weight:700;color:#243040;line-height:1.5}',
    '.a4-todo li::before{content:"☐";position:absolute;left:0;top:0;font-size:.95em;color:#101820}',
    '.a4-todo li b{font-weight:900}',
    '.a4-qrrow .txt em{font-style:normal;display:block;margin-top:.35em;color:#5C6B7F}',
    '.a4-qr{width:4.6em;height:4.6em}',
    '.a4-qr svg{display:block;width:100%;height:100%}',
    '.a4-foot{display:flex;justify-content:space-between;gap:1em;margin-top:.55em;font-size:.62em;font-weight:700;color:#5C6B7F;line-height:1.45}',
    '@page{size:A4 portrait;margin:9mm}',
    '@media print{',
    '  html,body{background:#fff!important;margin:0!important;padding:0!important}',
    '  body>*:not(#sg5A4PrintRoot){display:none!important}',
    '  #sg5A4PrintRoot{display:block!important;position:static!important;width:auto!important;padding:0!important;margin:0!important;background:#fff!important;color:#101820!important;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}',
    '  #sg5A4PrintRoot .a4sheet{max-width:none!important;width:100%!important;height:auto!important;min-height:274mm!important;display:flex!important;flex-direction:column!important;justify-content:space-between!important;box-shadow:none!important;border-radius:0!important;font-size:14pt!important;padding:0!important}',
    '  #sg5A4PrintRoot .a4-n,#sg5A4PrintRoot .a4-box{break-inside:avoid}',
    '}',

    '@media (max-width:359px){.v230-leg b{min-width:56px}.v230-leg .n{min-width:46px}.v230-cell{height:17px}}'
  ].join('\n');

  function injectCss() {
    if ($('sg5v230Css')) return;
    var st = document.createElement('style');
    st.id = 'sg5v230Css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     2. ④ 평형 구성 — v362 가로 비율 바 + 10×10 와플
     ─ 2026-12-14 사용자 제보: 벌집(svg polygon) 100칸 중 93칸이 사라져
       흰 화면에 육각형 몇 개만 떠 있었다. 원인은 v331 중복 정리(sweepSiblings)가
       같은 data-mix·같은 title 글자를 가진 polygon 을 '중복 형제' 로 보고
       지운 것 — 그래서 평형마다 첫 칸 7개만 남았다.
       → 검증이 쉬운 HTML 격자(칸 100개)로 바꾸고, 칸이 지워져도 바로 보이게 했다.
       · 위: 100% 가로 비율 바   · 가운데: 10×10 와플(1칸 ≈ 38세대)
       · 아래: 평형별 리스트(44px 터치 줄 + 비율 미니 바)
     ═══════════════════════════════════════════════════════════════════════ */
  function honeyCells() {
    var list = [];
    MIX.forEach(function (m, gi) {
      for (var i = 0; i < m.cells; i++) list.push({ m: m, gi: gi, i: i });
    });
    return list;
  }

  function honeyBar() {
    return '<div class="v362-prop" role="img" aria-label="' + esc(honeyAria()) + '">'
      + MIX.map(function (m) {
        var pct = m.hh / MIX_TOTAL * 100;
        return '<i data-mix="' + m.key + '" style="flex:' + pct.toFixed(2) + ';background:' + m.color + '"></i>';
      }).join('')
      + '</div>';
  }

  function honeyAria() {
    return '3,802세대 평형 구성 비율. ' + MIX.map(function (m) {
      return m.label + ' ' + (m.hh / MIX_TOTAL * 100).toFixed(1) + '퍼센트';
    }).join(', ');
  }

  function honeyWaffle() {
    var cells = honeyCells();
    return '<div class="v362-waffle" id="v362Waffle" role="img"'
      + ' aria-label="3,802세대 평형 구성 와플. 1칸은 약 38세대, 모두 100칸.">'
      + cells.map(function (c) {
        return '<i data-mix="' + c.m.key + '" style="--c:' + c.m.color + '"'
          + ' title="' + esc(c.m.label + ' · ' + n0(c.m.hh) + '세대') + '"></i>';
      }).join('')
      + '</div>'
      + '<div class="v362-waffle-h"><span>1칸 ≈ 38세대 · 모두 100칸</span><span>'
      + n0(MIX_TOTAL) + '세대</span></div>';
  }

  var wishAgg = null;   /* /api/members?wish=1 결과 */
  function wishOf(key) {
    if (!wishAgg || !wishAgg.ranks || !wishAgg.ranks['1']) return null;
    var r1 = wishAgg.ranks['1'];
    var k = key === 'lease' || key === 'small' ? null : key;
    if (!k || typeof r1[k] !== 'number') return null;
    var total = Number(wishAgg.total) || 0;
    /* 표본이 5명보다 적으면 비율이 뜻이 없어 칩을 달지 않는다 */
    if (!total || total < 5) return null;
    return { n: r1[k], pct: r1[k] / total * 100, total: total };
  }

  function srcLabel(m) {
    var x = wishOf(m.key);
    if (!x) return '';
    return '<span class="w">1순위 <em>' + x.pct.toFixed(0) + '%</em></span>';
  }

  function honeyHtml() {
    var legend = MIX.map(function (m) {
      var pct = m.hh / MIX_TOTAL * 100;
      return '<button type="button" class="v230-leg" data-mix="' + m.key + '"'
        + ' aria-pressed="false" aria-label="' + esc(m.label + ' ' + n0(m.hh) + '세대, 전체 ' + pct.toFixed(1) + '퍼센트') + '">'
        + '<i class="' + (m.dash ? 'dash' : '') + '" style="background:' + m.color + ';color:' + m.color + '"></i>'
        + '<b>' + esc(m.label) + '</b>'
        + '<span class="vb"><u style="width:' + Math.max(3, pct).toFixed(1) + '%;background:' + m.color + '"></u></span>'
        + '<span class="n">' + (m.key === 'small' ? '4+4세대' : n0(m.hh) + '세대') + '</span>'
        + '<span class="p">' + pct.toFixed(1) + '%</span>'
        + srcLabel(m)
        + '</button>';
    }).join('');

    var total = wishAgg && wishAgg.total ? Number(wishAgg.total) : 0;

    return '<div class="v230-card" id="sg5HoneycombBox">'
      + '<h3>' + ico('i-chart', 15) + '① 3,802세대는 어떻게 채워지나</h3>'
      + '<p class="v230-sub">색이 넓을수록 그 평형이 많습니다. 칸을 누르면 그 평형만 남깁니다.</p>'
      + '<div class="v362-honey">' + honeyBar() + honeyWaffle() + '</div>'
      + '<div class="v230-legend">' + legend + '</div>'
      + '<div class="v230-detail" id="v230HoneyDetail"><b>84㎡가 57.4%</b> — 10세대 중 6세대가 84㎡입니다. 95T·103T는 각 4세대뿐입니다.</div>'
      + '<p class="v230-cap">근거 <b>금정구 고시 제2024-113호 8. 주택규모</b>(2024. 7. 29. 사업시행계획인가) · 합계 ' + n0(MIX_TOTAL) + '세대.'
      + (total
        ? ' 희망 1순위는 <b>로그인해 참여한 조합원 ' + total + '명</b> 기준입니다(전체 조합원 비율 아님).'
        : ' 희망 1순위 집계는 로그인 참여가 있어야 표시됩니다.')
      + (total && total < 5 ? ' 지금은 표본이 적어 <b>참고용</b>입니다.' : '')
      + '</p>'
      + '</div>';
  }

  function bindHoney(host) {
    if (host.__bound) return;
    host.__bound = 1;
    var detail = $('v230HoneyDetail');
    var DEFAULT_DETAIL = (detail ? detail.innerHTML : '');
    var curKey = '';
    function paint(key) {
      var cells = host.querySelectorAll('.v362-waffle i, .v362-prop i');
      for (var j = 0; j < cells.length; j++) {
        var on = !key || cells[j].getAttribute('data-mix') === key;
        cells[j].classList.toggle('is-dim', !!key && !on);
        cells[j].classList.toggle('is-on', !!key && on);
      }
      var legs = host.querySelectorAll('.v230-leg');
      for (var k = 0; k < legs.length; k++) {
        var sel = !!key && legs[k].getAttribute('data-mix') === key;
        legs[k].classList.toggle('is-on', sel);
        legs[k].setAttribute('aria-pressed', sel ? 'true' : 'false');
      }
    }
    function pick(key) {
      var m = null;
      for (var i = 0; i < MIX.length; i++) if (MIX[i].key === key) m = MIX[i];
      if (!m) return;
      /* 같은 칸·줄을 다시 누르면 전체로 돌아간다(어프던스) */
      if (curKey === key) {
        curKey = '';
        paint('');
        if (detail) detail.innerHTML = DEFAULT_DETAIL;
        haptic();
        return;
      }
      curKey = key;
      var pct = m.hh / MIX_TOTAL * 100;
      var w = wishOf(m.key);
      if (detail) {
        detail.innerHTML = '<b>' + esc(m.label) + '</b> ' + n0(m.hh) + '세대 · 전체 <b>' + pct.toFixed(1) + '%</b>'
          + (m.note ? ' (' + esc(m.note) + ')' : '')
          + (w ? ' · 희망 1순위 <b>' + w.pct.toFixed(0) + '%</b>(' + w.n + '명)' : '')
          + '<br>100칸 중 ' + m.cells + '칸 — 10세대 중 <b>' + (pct / 10).toFixed(1) + '세대</b>가 이 평형입니다.';
      }
      paint(key);
      haptic();
    }
    host.addEventListener('click', function (e) {
      var leg = e.target.closest ? e.target.closest('.v230-leg') : null;
      if (leg) { pick(leg.getAttribute('data-mix')); return; }
      var cell = e.target.closest ? e.target.closest('.v362-waffle i, .v362-prop i') : null;
      if (cell) pick(cell.getAttribute('data-mix'));
    });
    /* 키보드 — 리스트 줄은 버튼이라 Enter/Space 가 이미 동작한다 */
  }

  /* ═══════════════════════════════════════════════════════════════════════
     3. ⑤ 분담금 시나리오 팬 차트
     ═══════════════════════════════════════════════════════════════════════ */
  /* v531 · ④ 기본 비교 연도를 5년 뒤(2031년)로 — 2026년(기준 해)에서는 +0/3/6% 세 값이 모두 같게
     보여 카드 제목("5년 늦으면 +3% 기준 …")과 아래 숫자가 어긋났다. */
  var FAN = { months: 36, year: 2031 };

  function fanData() {
    var box = myBox();
    var t = box.type;
    var A0 = Math.max(0, t.price - box.right);
    var C = COST_PER_PY * t.py;                 /* 내 몫의 공사비 부분 */
    var years = [2026, 2027, 2028, 2029, 2030, 2031];
    var rates = [0, 0.03, 0.06];
    var series = rates.map(function (r) {
      return years.map(function (y, n) {
        var cost = C * (Math.pow(1 + r, n) - 1);
        var base = A0 + cost + FIN_PER_YEAR * n;
        var loan = 0.7 * base;
        var interest = loan * LOAN_RATE * (FAN.months / 12);
        return { add: base, int: interest, tot: base + interest };
      });
    });
    var flat = [];
    series.forEach(function (s) { s.forEach(function (p) { flat.push(p.tot); }); });
    return { years: years, rates: rates, series: series, A0: A0, C: C, box: box, t: t, min: Math.min.apply(null, flat), max: Math.max.apply(null, flat) };
  }

  function fanSvg(d) {
    var W = 330, H = 172, L = 30, R = 6, T = 16, B = 24;
    var iw = W - L - R, ih = H - T - B;
    var lo = d.min * 0.985, hi = d.max * 1.02;
    if (hi - lo < 1) hi = lo + 1;
    function X(i) { return L + iw * i / (d.years.length - 1); }
    function Y(v) { return T + ih - ih * (v - lo) / (hi - lo); }

    var grid = '', ticks = '';
    for (var g = 0; g <= 3; g++) {
      var v = lo + (hi - lo) * g / 3, y = Y(v);
      grid += '<line class="grid" x1="' + L + '" y1="' + y.toFixed(1) + '" x2="' + (W - R) + '" y2="' + y.toFixed(1) + '"/>';
      ticks += '<text class="tx" x="' + (L - 4) + '" y="' + (y + 3.2).toFixed(1) + '" text-anchor="end">' + (v / 100000000).toFixed(1) + '</text>';
    }
    var yrs = d.years.map(function (y, i) {
      return '<text class="tx" x="' + X(i).toFixed(1) + '" y="' + (H - 7) + '" text-anchor="middle">' + y + '</text>';
    }).join('');
    var unit = '<text class="tx" x="' + L + '" y="' + (T - 3) + '" text-anchor="start" style="font-size:8.4px">억 원</text>';

    function line(si) {
      return d.series[si].map(function (p, i) {
        return (i ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(p.tot).toFixed(1);
      }).join(' ');
    }
    var band = d.series[2].map(function (p, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(p.tot).toFixed(1); }).join(' ')
      + ' ' + d.series[0].slice().reverse().map(function (p, i) {
        var idx = d.series[0].length - 1 - i;
        return 'L' + X(idx).toFixed(1) + ',' + Y(p.tot).toFixed(1);
      }).join(' ') + ' Z';

    var dots = d.series.map(function (s, si) {
      var p = s[s.length - 1];
      var col = si === 0 ? '#1FA34A' : (si === 1 ? '#1688F0' : '#C0392B');
      return '<circle class="dot" cx="' + X(d.years.length - 1).toFixed(1) + '" cy="' + Y(p.tot).toFixed(1) + '" r="3.2" stroke="' + col + '"/>';
    }).join('');

    var cols = d.years.map(function (y, i) {
      var w = iw / (d.years.length - 1);
      return '<rect class="col' + (y === FAN.year ? ' is-on' : '') + '" data-year="' + y + '" x="' + (X(i) - w / 2).toFixed(1) + '" y="' + T + '" width="' + w.toFixed(1) + '" height="' + ih + '"/>';
    }).join('');

    return '<svg class="v230-fan" viewBox="0 0 ' + W + ' ' + H + '" role="img"'
      + ' aria-label="2026년부터 2031년까지 공사비 상승 0퍼센트, 3퍼센트, 6퍼센트 세 경로의 내 추가 분담금.">'
      + grid + ticks + yrs + unit
      + '<path class="band" d="' + band + '"/>'
      + '<path class="ln s0" d="' + line(0) + '"/>'
      + '<path class="ln s3" d="' + line(1) + '"/>'
      + '<path class="ln s6" d="' + line(2) + '"/>'
      + dots + cols
      + '<line class="ax" x1="' + L + '" y1="' + (T + ih) + '" x2="' + (W - R) + '" y2="' + (T + ih) + '"/>'
      + '</svg>';
  }

  function fanSummary(d) {
    var i = d.years.indexOf(FAN.year);
    if (i < 0) i = 0;
    var s = d.series[1][i], w = d.series[2][i], b = d.series[0][i];
    var now = d.series[1][0].tot;
    return '<div class="v230-fan-num"><b>' + eok(s.tot) + '</b><span>' + FAN.year + '년 · 공사비 +3% 기준</span></div>'
      + '<div class="v230-key">'
      + '<span><i style="background:#1FA34A"></i>+0% ' + eok(b.tot) + '</span>'
      + '<span><i style="background:#1688F0"></i>+3% ' + eok(s.tot) + '</span>'
      + '<span><i style="background:#C0392B"></i>+6% ' + eok(w.tot) + '</span>'
      + '</div>'
      + '<p class="v230-cap">' + FAN.year + '년 <b>공사비 +6%면 ' + won(w.tot) + '</b> — 같은 해 +3%(' + won(s.tot) + ')보다 <b>' + won(w.tot - s.tot) + ' 더</b>. '
      + '지금(' + d.years[0] + '년) ' + won(now) + '보다는 +3% 기준 <b>' + won(s.tot - now) + ' 늘어납니다</b>.</p>';
  }

  function fanHtml() {
    var d = fanData();
    var ml = [24, 36, 48].map(function (m) {
      return '<button type="button" class="v230-chip" data-months="' + m + '" aria-pressed="' + (FAN.months === m) + '">이주 ' + m + '개월</button>';
    }).join('');
    return '<div class="v230-card" id="sg5FanChartBox">'
      + '<h3>' + ico('i-trend', 15) + '② 1년 늦으면 얼마 더</h3>'
      + '<p class="v230-sub">공사비가 매년 오르고 이주가 길어질수록 내 부담은 위로 벌어집니다.'
      + (d.box.real ? '' : ' <b>MY BOX를 넣으면 내 값으로 바뀝니다</b>(지금은 84타입 · 권리가액 2억 기준).') + '</p>'
      + '<div id="v230FanChart">' + fanSvg(d) + '</div>'
      + '<div class="v230-chips" role="group" aria-label="이주기간 가정">' + ml + '</div>'
      + '<p class="v230-hint" id="v230FanHint">막대(연도 칸)를 누르면 그 해 기준으로 숫자가 바뀝니다 · 기본은 5년 늦은 <b>2031년</b> 기준입니다.</p>'
      + '<div id="v230FanSum" style="margin-top:8px">' + fanSummary(d) + '</div>'
      + '<p class="v230-cap" id="v230FanCap">' + fanCapText(d) + '</p>'
      + '</div>';
  }
  function fanCapText(d) {
    return '가정 · 평당 공사비 <b>750만 원</b>(2025. 2. 통지) · 이주비 <b>추가분담금의 70%</b> · 금리 <b>연 4.5%</b> · 지연 금융비용 <b>연 710만 원</b>. '
      + '내 값: ' + d.t.label + ' ' + d.t.py + '평 · 권리가액 ' + won(d.box.right) + ' · 분양가 ' + won(d.t.price) + '. 확정 금액이 아닙니다.';
  }

  function bindFan(host) {
    if (host.__bound) return;
    host.__bound = 1;
    var chart = $('v230FanChart'), sum = $('v230FanSum'), d = fanData();

    function paint() {
      d = fanData();
      if (chart) chart.innerHTML = fanSvg(d);
      if (sum) sum.innerHTML = fanSummary(d);
      var cap = $('v230FanCap'); if (cap) cap.innerHTML = fanCapText(d);
      var chips = host.querySelectorAll('.v230-chip');
      for (var i = 0; i < chips.length; i++) {
        chips[i].setAttribute('aria-pressed', String(Number(chips[i].getAttribute('data-months')) === FAN.months));
      }
    }
    host.addEventListener('click', function (e) {
      var c = e.target.closest ? e.target.closest('.v230-chip') : null;
      if (c) { FAN.months = Number(c.getAttribute('data-months')); haptic('tab'); paint(); return; }
      var col = e.target.closest ? e.target.closest('.col[data-year]') : null;
      if (col) {
        FAN.year = Number(col.getAttribute('data-year'));
        var cols = host.querySelectorAll('.col');
        for (var i = 0; i < cols.length; i++) cols[i].classList.toggle('is-on', cols[i] === col);
        if (sum) sum.innerHTML = fanSummary(d);
        haptic();
      }
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     4. ⑥ 자금 스윔레인
     ═══════════════════════════════════════════════════════════════════════ */
  var LANES = {
    na: { label: '나', color: '#0B63C4' },
    jo: { label: '조합', color: '#147A3A' },
    bank: { label: '은행', color: '#5B4AC4' },
    gc: { label: '시공사', color: '#8A5F0A' }
  };

  function swimStages() {
    var box = myBox();
    var t = box.type;
    var add = Math.max(0, t.price - box.right);
    var loan = Math.round(box.right * 0.7);
    var intr = Math.round(loan * LOAN_RATE * 2);
    return [
      {
        t: '분양신청 · 감정평가', s: '인가 후 6~10개월', flows: [
          { a: 'na', b: 'jo', l: '분양신청서 · 희망 1·2·3순위', dir: 0 },
          { a: 'jo', b: 'na', l: '감정평가 통지서 · 권리가액', dir: 1, tbd: 1 }
        ]
      },
      {
        t: '관리처분인가', s: '인가 후 24~28개월', flows: [
          { a: 'jo', b: 'na', l: '추가 분담금 고지', v: '약 ' + won(add), dir: 1 },
          { a: 'na', b: 'jo', l: '분담금 납부(차수별)', v: '약 ' + won(add), dir: 0 }
        ]
      },
      {
        t: '이주비 실행', s: '인가 후 28~30개월', flows: [
          { a: 'bank', b: 'na', l: '이주비 (감정가 70% 한도)', v: '약 ' + won(loan), dir: 1 },
          { a: 'na', b: 'bank', l: '이주비 이자 (24개월 가정)', v: '약 ' + won(intr), dir: 0 }
        ]
      },
      {
        t: '명도 · 이주', s: '이주개시 ~ 철거', flows: [
          { a: 'na', b: 'jo', l: '세입자 보증금 반환 확인', dir: 0, tbd: 1 },
          { a: 'jo', b: 'na', l: '주거이전비 (4개월분)', dir: 1, tbd: 1 }
        ]
      },
      {
        t: '착공', s: '철거 후', flows: [
          { a: 'jo', b: 'gc', l: '공사비 지급(공정률)', dir: 0, tbd: 1 }
        ]
      },
      {
        t: '준공 · 입주', s: '착공 후 36~48개월', flows: [
          { a: 'na', b: 'jo', l: '잔금 · 추가분담금 정산', v: '약 ' + won(add), dir: 0 },
          { a: 'na', b: 'bank', l: '이주비 상환', v: '약 ' + won(loan), dir: 0 }
        ]
      }
    ];
  }

  function flowRow(f) {
    var A = LANES[f.a], B = LANES[f.b];
    var left = '<span class="v230-p" style="background:' + A.color + '">' + A.label + '</span>';
    var right = '<span class="v230-p" style="background:' + B.color + '">' + B.label + '</span>';
    var mid = '<span class="v230-arr"><i class="l"></i><em>' + esc(f.l) + (f.v ? '<br><b>' + esc(f.v) + '</b>' : '') + '</em></span>';
    /* dir 0: 왼쪽→오른쪽, 1: 오른쪽→왼쪽(화살촉 반대) */
    var cls = 'v230-flow' + (f.dir ? ' rev' : '') + (f.tbd ? ' tbd' : '');
    return '<div class="' + cls + '">' + left + mid + right + '</div>';
  }

  function swimHtml() {
    var st = swimStages();
    var lanes = Object.keys(LANES).map(function (k) {
      return '<span class="v230-ln" style="background:' + LANES[k].color + '1a"><i style="background:' + LANES[k].color + '"></i>' + LANES[k].label + '</span>';
    }).join('');
    var body = st.map(function (s, i) {
      return '<div class="v230-stage">'
        + '<div class="v230-stage-h"><span class="v230-wno">' + (i + 1) + '</span><b>' + esc(s.t) + '</b><span>' + esc(s.s) + '</span></div>'
        + s.flows.map(flowRow).join('')
        + '</div>';
    }).join('');
    return '<div class="v230-card" id="sg5SwimlaneBox">'
      + '<h3>' + ico('i-shuffle', 15) + '③ 누가 누구에게, 언제</h3>'
      + '<p class="v230-sub">돈과 서류가 오가는 방향만 그렸습니다. 점선은 금액이 아직 확인되지 않은 칸입니다.</p>'
      + '<div class="v230-lanes">' + lanes + '</div>'
      + body
      + '<p class="v230-cap">금액은 <b>MY BOX(권리가액)</b>와 기존 이주비 계산기 가정(감정가 70% 한도 · 연 4.5%)으로 계산한 참고값입니다. 실제 지급 시점·금액은 관리처분계획(안)과 개별 통지서를 따릅니다.</p>'
      + '</div>';
  }

  /* ═══════════════════════════════════════════════════════════════════════
     5. ⑦ 사업 활동 히트맵
     ═══════════════════════════════════════════════════════════════════════ */
  function heatLevel(v) {
    if (!v) return 0;
    if (v <= 2) return 1;
    if (v <= 5) return 2;
    if (v <= 9) return 3;
    return 4;
  }

  function heatHtml() {
    var years = Object.keys(HEAT);
    var head = '<span class="v230-hyear"></span>';
    for (var m = 1; m <= 12; m++) head += '<span class="v230-hmonth">' + m + '</span>';
    var body = years.map(function (y) {
      var row = '<span class="v230-hyear">' + y + '</span>';
      for (var m = 0; m < 12; m++) {
        var v = HEAT[y][m];
        var key = y + '-' + pad2(m + 1);
        var our = OUR_EVENTS[key];
        row += '<span class="v230-cell" data-l="' + heatLevel(v) + '" data-key="' + key + '" data-v="' + v + '"'
          + (our ? ' data-our="' + esc(our) + '"' : '')
          + ' role="button" tabindex="-1" aria-label="' + y + '년 ' + (m + 1) + '월 ' + v + '건' + (our ? ', 우리 구역 ' + esc(our) : '') + '">'
          + (our ? '<i class="our"></i>' : '') + '</span>';
      }
      return row;
    }).join('');

    var scale = '<div class="v230-scale"><span>적음</span>'
      + '<i style="background:var(--v5-soft);border:1px solid var(--v5-line)"></i>'
      + '<i data-s="1" style="background:rgba(22,136,240,.16)"></i>'
      + '<i data-s="2" style="background:rgba(22,136,240,.34)"></i>'
      + '<i data-s="3" style="background:rgba(22,136,240,.58)"></i>'
      + '<i data-s="4" style="background:rgba(22,136,240,.86)"></i>'
      + '<span>많음</span><span style="margin-left:auto">● 우리 구역 기록</span></div>';

    var quiet = quietMonths();
    var qchips = quiet.map(function (q) {
      return '<span class="v230-q">' + q.label + ' · ' + q.v + '건</span>';
    }).join('');

    return '<div class="v230-card" id="sg5ActivityHeatmap">'
      + '<h3>' + ico('i-calendar', 15) + '④ 조용했던 달은 언제</h3>'
      + '<p class="v230-sub">부산 정비구역 378곳의 단계 이정표 날짜를 월별로 센 격자입니다. 칸을 누르면 그 달 기록이 나옵니다.</p>'
      + '<div class="v230-heat" role="group" aria-label="2018년부터 2026년까지 월별 사업 이벤트 수">' + head + body + '</div>'
      + scale
      + '<div class="v230-detail" id="v230HeatDetail"><b>2026년 6월이 가장 바빴습니다</b> — 부산 전체 21건. 반대로 2026년 10월 4건, 11월 1건으로 최근에는 눈에 띄게 조용합니다.</div>'
      + '<div class="v230-quiet">' + qchips + '</div>'
      + '<p class="v230-cap">근거 <b>부산 정비구역 378곳 단계 이정표(브이월드·재개발닷컴 공개 자료, 2026. 12. 기준)</b>. 자료에 날짜가 없는 구역은 세지 않았습니다(268곳 반영). <b>확인된 자료 기준</b>이라 실제 활동과 다를 수 있습니다.</p>'
      + '</div>';
  }

  function quietMonths() {
    var list = [];
    var now = new Date();
    var curY = now.getFullYear(), curM = now.getMonth() + 1;
    Object.keys(HEAT).forEach(function (y) {
      for (var m = 0; m < 12; m++) {
        if (Number(y) === curY && m + 1 === curM) continue; /* 이번 달은 아직 안 끝나 뺐다 */
        list.push({ key: y + '-' + pad2(m + 1), y: Number(y), m: m + 1, v: HEAT[y][m] });
      }
    });
    list.sort(function (a, b) {
      if (a.v !== b.v) return a.v - b.v;
      return (b.y * 100 + b.m) - (a.y * 100 + a.m);
    });
    return list.slice(0, 3).map(function (x) { return { label: x.y + '.' + pad2(x.m), v: x.v }; });
  }

  function bindHeat(host) {
    if (host.__bound) return;
    host.__bound = 1;
    var detail = $('v230HeatDetail');
    host.addEventListener('click', function (e) {
      var c = e.target.closest ? e.target.closest('.v230-cell') : null;
      if (!c) return;
      var key = c.getAttribute('data-key'), v = Number(c.getAttribute('data-v')) || 0, our = c.getAttribute('data-our');
      var cells = host.querySelectorAll('.v230-cell');
      for (var i = 0; i < cells.length; i++) cells[i].classList.toggle('is-on', cells[i] === c);
      var top = HEAT_TOP[key];
      var parts = key.split('-');
      var txt = '<b>' + parts[0] + '년 ' + Number(parts[1]) + '월</b> — 부산 정비구역 <b>' + v + '건</b>';
      if (our) txt += '<br>우리 구역: <b>' + esc(our) + '</b>';
      if (top && top.length) txt += '<br>' + top.map(esc).join(' · ');
      if (!v && !our) txt += '<br>이 달은 확인된 기록이 없습니다.';
      if (detail) detail.innerHTML = txt;
      haptic();
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     6. ⑨ A4 한 장 요약
     ═══════════════════════════════════════════════════════════════════════ */
  function monthsSince() {
    var now = new Date();
    var m = (now.getFullYear() - SINCE.getFullYear()) * 12 + (now.getMonth() - SINCE.getMonth());
    return Math.max(0, m);
  }
  function dday() {
    var now = new Date();
    var a = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    var b = Date.UTC(NEXT_D.getFullYear(), NEXT_D.getMonth(), NEXT_D.getDate());
    return Math.round((b - a) / 86400000);
  }
  function todayStr() {
    var n = new Date();
    return n.getFullYear() + '. ' + pad2(n.getMonth() + 1) + '. ' + pad2(n.getDate()) + '.';
  }
  function qrSvg() {
    var src = document.querySelector('#share .qr-box svg');
    if (src) return src.outerHTML.replace('<svg ', '<svg style="width:100%;height:100%;display:block" ');
    return '';
  }

  function a4Vals() {
    var box = myBox();
    var t = box.type;
    var add = Math.max(0, t.price - box.right);
    var loan = Math.round(box.right * 0.7);
    var intr = Math.round(loan * LOAN_RATE * 2);
    return {
      box: box, t: t, add: add, loan: loan, intr: intr,
      total: add + intr, dday: dday(), months: monthsSince(),
      salePct: (SALE_HH / HH * 100)
    };
  }

  function mixBarSvg() {
    var x = 0, out = [];
    MIX.forEach(function (m, i) {
      var w = m.hh / MIX_TOTAL * 100;
      out.push('<rect x="' + x.toFixed(2) + '" y="0" width="' + w.toFixed(2) + '" height="10" fill="' + m.color + '"'
        + (i ? ' stroke="#FFFFFF" stroke-width="0.8"' : '') + '/>');
      x += w;
    });
    return '<svg viewBox="0 0 100 10" preserveAspectRatio="none" role="img" aria-label="평형 구성 비율 막대">' + out.join('') + '</svg>';
  }
  function stepSvg() {
    var out = [];
    for (var i = 0; i < 8; i++) {
      out.push('<rect x="' + (i * 13).toFixed(2) + '" y="0.6" width="10" height="8.8" rx="1.6" fill="'
        + (i < 4 ? '#1688F0' : '#FFFFFF') + '" stroke="' + (i < 4 ? '#1688F0' : '#9AA8B8') + '" stroke-width="1"/>');
    }
    return '<svg viewBox="0 0 100 10" preserveAspectRatio="none" role="img" aria-label="8단계 중 4단계 진행">' + out.join('') + '</svg>';
  }

  function a4Html() {
    var v = a4Vals();
    var dd = v.dday;
    return '<div class="a4sheet">'
      + '<div class="a4-hd">'
      + '<div><b>서금사5구역</b><span>조합원 정보 한 장 요약</span></div>'
      + '<em>기준일 ' + todayStr() + '<br>v230 · 참고용</em>'
      + '</div>'

      + '<div class="a4-k">핵심 수치</div>'
      + '<div class="a4-nums">'
      + '<div class="a4-n"><u>계획 세대수</u><b>' + n0(HH) + '<small>세대</small></b><i>28개동 · 임대 386</i></div>'
      + '<div class="a4-n"><u>조합원</u><b>' + n0(MEMBER) + '<small>명</small></b><i>조합설립인가 기준</i></div>'
      + '<div class="a4-n"><u>인가 후</u><b>' + v.months + '<small>개월</small></b><i>관리처분 전</i></div>'
      + '<div class="a4-n"><u>분양 비율</u><b>' + v.salePct.toFixed(1) + '<small>%</small></b><i>3,416 / 3,802</i></div>'
      + '</div>'

      + '<div class="a4-mix"><u>평형 구성 (3,802세대)</u>'
      + '<div class="a4-mixb">' + mixBarSvg() + '</div>'
      + '<div class="a4-mixl">' + MIX.map(function (m) {
        return '<span><i style="background:' + m.color + '"></i>' + esc(m.label) + ' ' + (m.hh / MIX_TOTAL * 100).toFixed(1) + '% (' + n0(m.hh) + ')</span>';
      }).join('') + '</div></div>'

      + '<div class="a4-two">'
      + '<div class="a4-box">'
      + '<u>내 예상 분담금 (MY BOX)</u>'
      + '<div class="a4-kv"><span>내 평형</span><b>' + esc(v.t.label) + ' (' + v.t.py + '평)</b></div>'
      + '<div class="a4-kv"><span>권리가액</span><b>' + won(v.box.right) + '</b></div>'
      + '<div class="a4-kv"><span>분양가</span><b>' + won(v.t.price) + '</b></div>'
      + '<div class="a4-kv big"><span>추가 분담금</span><b>' + won(v.add) + '</b></div>'
      + '<div class="a4-kv"><span>이주비 이자(24개월 가정)</span><b>' + won(v.intr) + '</b></div>'
      + '<div class="a4-kv"><span>합계(참고)</span><b>' + won(v.total) + '</b></div>'
      + '</div>'
      + '<div class="a4-box cal">'
      + '<u>다음 확인 일정</u>'
      + '<div class="a4-dday"><b>' + (dd >= 0 ? 'D-' + dd : 'D+' + Math.abs(dd)) + '</b><span>이사회 · 통합심의 추진의 건</span></div>'
      + '<div class="a4-sm">2027. 1. 7. · 대안1 토대 상정·심의·의결 예정</div>'
      + '<u style="margin-top:.7em">지금 단계</u>'
      + '<div class="a4-step">' + stepSvg() + '</div>'
      + '<div class="a4-sm"><b>4 / 8 · 사업시행인가</b> (2024. 7. 29. 고시) → <b>사업시행계획 변경인가 진행 중</b></div>'
      + '</div>'
      + '</div>'

      + '<div class="a4-todo">'
      + '<div><u>지금 할 일</u><ol>'
      + '<li>등기사항전부증명서로 <b>근저당·압류</b> 확인</li>'
      + '<li><b>분양신청서·인감도장</b> 미리 준비</li>'
      + '<li>이주비 한도를 <b>은행에 먼저</b> 상담</li>'
      + '</ol></div>'
      + '<div><u>앞으로 일정</u><ol>'
      + '<li>2027. 1. 7. 이사회 — 통합심의 추진의 건</li>'
      + '<li>관리처분계획(안) 열람·공람</li>'
      + '<li>이주비 실행 → 명도·이주 → 착공</li>'
      + '</ol></div>'
      + '</div>'

      + '<div class="a4-qrrow">'
      + '<div class="txt"><b>' + ((typeof window.sg5LiveHostLabel === 'function') ? window.sg5LiveHostLabel() : 'kikikikida-source.github.io/seogeumsa5-guide') + '</b>'
      + '휴대폰 카메라로 QR을 비추면 조합원 안내 페이지가 열립니다. 이 종이 한 장에 사업 단계·내 분담금·자금 흐름·월별 기록이 모두 있습니다.'
      + '<em>배포 전 인쇄 미리보기에서 한 장에 들어오는지 확인해 주세요.</em></div>'
      + '<div class="a4-qr">' + qrSvg() + '</div>'
      + '</div>'

      + '<div class="a4-foot"><span>출처 · 금정구 고시 제2024-113호(2024.7.29) · 2025.2 분양신청 통지 · 부산 정비구역 378곳(브이월드·재개발닷컴, 2026.12)<br>문의 · 조합사무소 051-911-0351 (서명로 15-1, 굿닥터의원 3층)</span>'
      + '<span>추정치이며 확정 금액은 관리처분계획(안)과 개별 통지서를 따릅니다.</span></div>'
      + '</div>';
  }

  function a4SectionHtml() {
    return '<span class="section-kicker">' + ico('i-print') + '총회·사무실 배포용</span>'
      + '<h2 id="v230A4T">A4 한 장 요약</h2>'
      + '<p class="section-desc">핵심 수치·내 분담금·다음 일정·QR을 종이 한 장에 담습니다. 그대로 인쇄하거나 PNG로 저장해 단톡방에 올리세요.</p>'
      + '<div class="v230-card" data-lg>'
      + '<h3>' + ico('i-doc', 15) + '한 장으로 보는 우리 구역</h3>'
      + '<p class="v230-sub">내 분담금은 MY BOX 값으로 계산합니다. 화면에서 미리 보고 인쇄하세요.</p>'
      + '<div class="v230-a4row">'
      + '<button type="button" class="v230-btn pri" id="sg5A4BriefBtn">' + ico('i-print', 15) + 'A4 한 장 요약 · 인쇄 / PNG</button>'
      + '</div>'
      + '<p class="v230-a4note">인쇄는 A4 세로 한 장으로 나옵니다. 흑백 프린터에서도 읽히도록 색 없이도 구분되게 만들었습니다.</p>'
      + '</div>';
  }

  function openA4() {
    var m = $('sg5A4Modal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'sg5A4Modal';
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.setAttribute('aria-label', 'A4 한 장 요약 미리보기');
      m.setAttribute('data-sg5-numskip', '1');
      m.innerHTML = '<div class="v230-a4bar"><b>A4 한 장 요약</b>'
        + '<button type="button" id="v230A4Print" class="pri">' + ico('i-print', 13) + '인쇄 / PDF</button>'
        + '<button type="button" id="v230A4Png">' + ico('i-download', 13) + 'PNG</button>'
        + '<button type="button" id="v230A4Close" aria-label="닫기">' + ico('i-x', 13) + '</button></div>'
        + '<div class="v230-a4scroll"><div id="v230A4Sheet"></div><div id="v230A4PngWrap"></div></div>';
      document.body.appendChild(m);
      m.addEventListener('click', function (e) {
        if (e.target === m) closeA4();
        var b = e.target.closest ? e.target.closest('button') : null;
        if (!b) return;
        if (b.id === 'v230A4Print') printA4();
        else if (b.id === 'v230A4Png') pngA4();
        else if (b.id === 'v230A4Close') closeA4();
      });
    }
    var host = $('v230A4Sheet');
    if (host) { host.innerHTML = a4Html(); host.style.display = ''; }
    var pw = $('v230A4PngWrap'); if (pw) pw.innerHTML = '';
    m.classList.add('is-open');
    try { document.body.classList.add('sg5-a4-open'); } catch (e) {}
    haptic('tab');
  }
  function closeA4() {
    var m = $('sg5A4Modal');
    if (m) m.classList.remove('is-open');
    try { document.body.classList.remove('sg5-a4-open'); } catch (e) {}
  }

  function printA4() {
    var old = $('sg5A4PrintRoot');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var root = document.createElement('div');
    root.id = 'sg5A4PrintRoot';
    root.innerHTML = a4Html();
    /* 다른 모듈의 인쇄 규칙(body>*:not(#v184PrintRoot))보다 세게 — 인라인 !important */
    root.style.setProperty('display', 'block', 'important');
    root.style.setProperty('position', 'static', 'important');
    root.style.setProperty('background', '#fff', 'important');
    root.style.setProperty('color', '#101820', 'important');
    document.body.appendChild(root);
    var done = false;
    function after() {
      if (done) return;
      done = true;
      if (root.parentNode) root.parentNode.removeChild(root);
      window.removeEventListener('afterprint', after);
    }
    window.addEventListener('afterprint', after);
    try { window.print(); } catch (e) { after(); }
    setTimeout(after, 2500);
  }

  /* PNG — A4 300dpi의 절반(1240×1754)에 직접 그린다 */
  function pngA4() {
    var v = a4Vals();
    var W = 1240, H = 1754, M = 84;
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var x = c.getContext('2d');
    var FONT = '"Noto Sans KR","Pretendard Variable",Pretendard,-apple-system,"Malgun Gothic",sans-serif';
    function f(sz, w) { return String(w || 400) + ' ' + sz + 'px ' + FONT; }
    function rr(px, py, pw, ph, r) {
      x.beginPath(); x.moveTo(px + r, py);
      x.arcTo(px + pw, py, px + pw, py + ph, r); x.arcTo(px + pw, py + ph, px, py + ph, r);
      x.arcTo(px, py + ph, px, py, r); x.arcTo(px, py, px + pw, py, r); x.closePath();
    }
    function box(bx, by, bw, bh, bg, bc) {
      if (bg) { x.fillStyle = bg; rr(bx, by, bw, bh, 12); x.fill(); }
      x.strokeStyle = bc || '#D5DEE9'; x.lineWidth = 2; rr(bx, by, bw, bh, 12); x.stroke();
    }
    x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, W, H);

    /* ── 머리 ── */
    var y = 118;
    x.fillStyle = '#101820'; x.font = f(54, 900); x.fillText('서금사5구역', M, y);
    x.fillStyle = '#4A5666'; x.font = f(26, 700); x.fillText('조합원 정보 한 장 요약', M, y + 44);
    x.textAlign = 'right';
    x.fillStyle = '#4A5666'; x.font = f(23, 800);
    x.fillText('기준일 ' + todayStr(), W - M, y - 8);
    x.fillText('v230 · 참고용', W - M, y + 26);
    x.textAlign = 'left';
    y += 74;
    x.fillStyle = '#101820'; x.fillRect(M, y, W - M * 2, 4);

    /* ── ① 핵심 수치 ── */
    y += 58;
    x.fillStyle = '#1688F0'; x.font = f(23, 900); x.fillText('핵심 수치', M, y);
    y += 24;
    var gap = 18, bW = (W - M * 2 - gap * 3) / 4, bH = 158;
    var nums = [
      { t: '계획 세대수', v: n0(HH), u: '세대', s: '28개동 · 임대 386' },
      { t: '조합원', v: n0(MEMBER), u: '명', s: '조합설립인가 기준' },
      { t: '인가 후', v: String(v.months), u: '개월', s: '관리처분 전' },
      { t: '분양 비율', v: v.salePct.toFixed(1), u: '%', s: '3,416 / 3,802' }
    ];
    nums.forEach(function (n, i) {
      var bx = M + i * (bW + gap);
      box(bx, y, bW, bH);
      x.fillStyle = '#4A5666'; x.font = f(22, 800); x.fillText(n.t, bx + 20, y + 40);
      x.fillStyle = '#101820'; x.font = f(48, 900); x.fillText(n.v, bx + 20, y + 98);
      var wv = x.measureText(n.v).width;
      x.font = f(22, 800); x.fillText(n.u, bx + 26 + wv, y + 98);
      x.fillStyle = '#5C6B7F'; x.font = f(19, 700); x.fillText(n.s, bx + 20, y + 132);
    });
    y += bH + 54;

    /* ── ② 평형 구성 ── */
    x.fillStyle = '#4A5666'; x.font = f(22, 900); x.fillText('평형 구성 (3,802세대)', M, y);
    y += 16;
    var bx0 = M, barW = W - M * 2;
    MIX.forEach(function (m, i) {
      var w0 = barW * (m.hh / MIX_TOTAL);
      x.fillStyle = m.color; x.fillRect(bx0, y, w0, 30);
      if (i) { x.fillStyle = '#FFFFFF'; x.fillRect(bx0, y, 3, 30); }
      bx0 += w0;
    });
    x.strokeStyle = '#C9D5E3'; x.lineWidth = 1.5; x.strokeRect(M, y, barW, 30);
    y += 52;
    var lx = M;
    MIX.forEach(function (m) {
      var label = m.label + ' ' + (m.hh / MIX_TOTAL * 100).toFixed(1) + '% (' + n0(m.hh) + ')';
      x.font = f(18, 800);
      var tw = x.measureText(label).width;
      if (lx + tw > W - M) { lx = M; y += 28; }
      x.fillStyle = m.color; x.fillRect(lx, y - 12, 12, 12);
      x.fillStyle = '#3C4858'; x.fillText(label, lx + 18, y);
      lx += tw + 36;
    });
    y += 62;

    /* ── ③ 내 분담금 + 일정 ── */
    var colW = (W - M * 2) * 0.56, colW2 = (W - M * 2) - colW - 24, bh = 338;
    box(M, y, colW, bh);
    var yy = y + 42;
    x.fillStyle = '#4A5666'; x.font = f(22, 900); x.fillText('내 예상 분담금 (MY BOX)', M + 24, yy);
    yy += 26;
    var rows = [
      ['내 평형', v.t.label + ' (' + v.t.py + '평)', 0],
      ['권리가액', won(v.box.right), 0],
      ['분양가', won(v.t.price), 0],
      ['추가 분담금', won(v.add), 1],
      ['이주비 이자(24개월 가정)', won(v.intr), 0],
      ['합계(참고)', won(v.total), 0]
    ];
    rows.forEach(function (r) {
      yy += 40;
      x.fillStyle = '#4A5666'; x.font = f(21, 700); x.fillText(r[0], M + 24, yy);
      x.textAlign = 'right';
      x.fillStyle = r[2] ? '#0B5FBF' : '#101820'; x.font = f(r[2] ? 26 : 21, 900);
      x.fillText(r[1], M + colW - 24, yy);
      x.textAlign = 'left';
      x.strokeStyle = '#E4EAF2'; x.lineWidth = 1;
      x.beginPath(); x.moveTo(M + 24, yy + 13); x.lineTo(M + colW - 24, yy + 13); x.stroke();
    });

    var bx2 = M + colW + 24;
    box(bx2, y, colW2, bh, '#F5F9FE', '#C6DDF6');
    var y2 = y + 42;
    x.fillStyle = '#4A5666'; x.font = f(22, 900); x.fillText('다음 확인 일정', bx2 + 24, y2);
    y2 += 58;
    x.fillStyle = '#101820'; x.font = f(54, 900);
    x.fillText(v.dday >= 0 ? 'D-' + v.dday : 'D+' + Math.abs(v.dday), bx2 + 24, y2);
    x.fillStyle = '#4A5666'; x.font = f(20, 800);
    x.fillText('이사회 · 통합심의 추진의 건', bx2 + 24, y2 + 32);
    y2 += 74;
    x.fillStyle = '#3C4858'; x.font = f(20, 700);
    x.fillText('2027. 1. 7. · 대안1 토대 통합심의', bx2 + 24, y2);
    y2 += 48;
    x.fillStyle = '#4A5666'; x.font = f(21, 900); x.fillText('지금 단계', bx2 + 24, y2);
    y2 += 18;
    var sw = (colW2 - 48 - 7 * 7) / 8;
    for (var i = 0; i < 8; i++) {
      x.fillStyle = i < 4 ? '#1688F0' : '#FFFFFF';
      rr(bx2 + 24 + i * (sw + 7), y2, sw, 14, 5); x.fill();
      if (i >= 4) { x.strokeStyle = '#9AA8B8'; x.lineWidth = 2; rr(bx2 + 24 + i * (sw + 7), y2, sw, 14, 5); x.stroke(); }
    }
    y2 += 46;
    x.fillStyle = '#101820'; x.font = f(22, 900); x.fillText('4 / 8 · 사업시행인가', bx2 + 24, y2);
    x.fillStyle = '#5C6B7F'; x.font = f(18, 700); x.fillText('(2024. 7. 29. 고시)', bx2 + 24, y2 + 28);
    y += bh + 66;

    /* ── ④ 지금 할 일 / 앞으로 일정 ── */
    var todo = [
      { h: '지금 할 일', items: ['등기사항전부증명서로 근저당·압류 확인', '분양신청서·인감도장 미리 준비', '이주비 한도를 은행에 먼저 상담'] },
      { h: '앞으로 일정', items: ['2027. 1. 7. 이사회 — 통합심의 추진의 건', '관리처분계획(안) 열람·공람', '이주비 실행 → 명도·이주 → 착공'] }
    ];
    todo.forEach(function (t, ti) {
      var tx = M + ti * (W - M * 2) / 2;
      x.fillStyle = '#4A5666'; x.font = f(22, 900); x.fillText(t.h, tx, y);
      t.items.forEach(function (it, k) {
        var ty = y + 40 + k * 36;
        x.strokeStyle = '#8A98AA'; x.lineWidth = 2; x.strokeRect(tx, ty - 17, 15, 15);
        x.fillStyle = '#243040'; x.font = f(20, 700); x.fillText(it, tx + 26, ty);
      });
    });
    y += 40 + 3 * 36 + 40;

    /* ── ⑤ QR ── */
    x.strokeStyle = '#101820'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(M, y); x.lineTo(W - M, y); x.stroke();
    y += 34;
    var qrPx = 210, qx = W - M - qrPx;
    var svg = document.querySelector('#share .qr-box svg');
    if (svg) {
      var path = svg.querySelector('path');
      var d = path ? path.getAttribute('d') : '';
      var re = /M([\d.]+),([\d.]+)H([\d.]+)V([\d.]+)H([\d.]+)z/g, m;
      var cell = 37;
      x.fillStyle = '#0A1F44';
      while ((m = re.exec(d))) {
        var px = Number(m[1]), py = Number(m[2]), pw2 = Number(m[3]) - px, ph2 = Number(m[4]) - py;
        x.fillRect(qx + px / cell * qrPx, y + py / cell * qrPx, Math.max(1, pw2 / cell * qrPx), Math.max(1, ph2 / cell * qrPx));
      }
    }
    x.fillStyle = '#101820'; x.font = f(32, 900);
    x.fillText((typeof window.sg5LiveHostLabel === 'function') ? window.sg5LiveHostLabel() : 'kikikikida-source.github.io/seogeumsa5-guide', M, y + 44);
    x.fillStyle = '#3C4858'; x.font = f(21, 700);
    wrapText(x, '휴대폰 카메라로 QR을 비추면 조합원 안내 페이지가 열립니다. 이 종이 한 장에 사업 단계·내 분담금·자금 흐름·월별 기록이 모두 있습니다.', M, y + 86, qx - M - 40, 32);
    y += qrPx + 40;

    /* ── 꼬리 ── */
    x.strokeStyle = '#D5DEE9'; x.lineWidth = 1;
    x.beginPath(); x.moveTo(M, y); x.lineTo(W - M, y); x.stroke();
    y += 30;
    x.fillStyle = '#5C6B7F'; x.font = f(18, 700);
    wrapText(x, '출처 · 금정구 고시 제2024-113호(2024.7.29) · 2025.2 분양신청 통지 · 부산 정비구역 378곳(브이월드·재개발닷컴, 2026.12) · 문의 조합사무소 051-911-0351 (서명로 15-1, 굿닥터의원 3층)', M, y, W - M * 2, 28);
    wrapText(x, '추정치이며 확정 금액은 관리처분계획(안)과 개별 통지서를 따릅니다.', M, y + 64, W - M * 2, 28);

    try {
      var url = c.toDataURL('image/png');
      var wrap = $('v230A4PngWrap');
      if (wrap) {
        wrap.innerHTML = '<p class="v230-a4note" style="color:#fff;text-align:center">PNG를 만들었습니다. 이미지를 길게 눌러 저장하거나 아래 버튼을 누르세요.</p>'
          + '<a class="v230-btn pri" style="width:100%;max-width:420px;margin:0 auto 10px;display:flex;text-decoration:none" download="서금사5구역-A4요약-' + (new Date().toISOString().slice(0, 10)) + '.png" href="' + url + '">PNG 저장</a>'
          + '<img id="sg5A4Shot" alt="A4 한 장 요약 PNG 미리보기" src="' + url + '">';
        var sc = $('v230A4Sheet'); if (sc) sc.style.display = 'none';
        var img = $('sg5A4Shot'); if (img) img.scrollIntoView({ block: 'start' });
      }
    } catch (e) {}
  }

  function wrapText(ctx, text, x0, y0, maxW, lh) {
    var line = '', yy = y0;
    for (var i = 0; i < text.length; i++) {
      var t = line + text[i];
      if (ctx.measureText(t).width > maxW && line) {
        ctx.fillText(line, x0, yy); line = text[i]; yy += lh;
      } else line = t;
    }
    if (line) ctx.fillText(line, x0, yy);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     7. 조립
     ═══════════════════════════════════════════════════════════════════════ */
  function place(sec, anchor) {
    if (!sec) return;
    if (anchor && anchor.parentNode) {
      if (sec.previousElementSibling !== anchor || sec.parentNode !== anchor.parentNode) {
        anchor.parentNode.insertBefore(sec, anchor.nextSibling);
      }
      return;
    }
    var pane = $('pane-biz') || $('pane-home');
    if (pane && sec.parentNode !== pane) pane.appendChild(sec);
  }

  /* MY BOX를 나중에 고쳐도 그림이 따라오도록 — 화면에 들어올 때 한 번 다시 계산 */
  function refreshFan() {
    var box = $('sg5FanChartBox');
    if (!box || !box.parentNode) return;
    var tmp = document.createElement('div');
    tmp.innerHTML = fanHtml();
    var fresh = tmp.firstChild;
    box.parentNode.replaceChild(fresh, box);
    bindFan(fresh);
  }
  function refreshSwim() {
    var box = $('sg5SwimlaneBox');
    if (!box || !box.parentNode) return;
    var tmp = document.createElement('div');
    tmp.innerHTML = swimHtml();
    box.parentNode.replaceChild(tmp.firstChild, box);
  }
  function watchMyBox(sec) {
    if (sec.__obs || !('IntersectionObserver' in window)) return;
    sec.__obs = 1;
    var io = new IntersectionObserver(function (es) {
      for (var i = 0; i < es.length; i++) {
        if (!es[i].isIntersecting) continue;
        try { refreshFan(); refreshSwim(); } catch (e) {}
      }
    }, { threshold: 0.1 });
    try { io.observe(sec); } catch (e) {}
  }

  function buildInfo() {
    var sec = $('sg5V230Info');
    if (!sec) {
      sec = document.createElement('section');
      sec.className = 'section v230 v185';
      sec.id = 'sg5V230Info';
      sec.setAttribute('data-group', 'status');
      sec.setAttribute('data-sg5-numskip', '1'); /* v204 카운트업이 그림 속 숫자를 굴리지 않게 */
      sec.setAttribute('aria-labelledby', 'v230InfoT');
      sec.style.scrollMarginTop = '84px';
      sec.innerHTML = '<span class="section-kicker">' + ico('i-chart') + '사업을 그림으로</span>'
        + '<h2 id="v230InfoT">세대 구성 · 내 돈 · 자금 흐름 · 활동 기록</h2>'
        + '<p class="section-desc">표로는 안 보이던 것을 그림 네 장으로 옮겼습니다. 숫자마다 기준과 표본을 적었습니다.</p>'
        + honeyHtml() + fanHtml() + swimHtml() + heatHtml();
      place(sec, $('infoGraphic') || $('calc'));
      bindHoney($('sg5HoneycombBox') || sec);
      bindFan($('sg5FanChartBox') || sec);
      bindHeat($('sg5ActivityHeatmap') || sec);
    } else {
      place(sec, $('infoGraphic') || $('calc'));
    }
    watchMyBox(sec);
    /* 희망 1순위 집계 — 한 번만 */
    if (!wishAgg && !sec.__wishAsk) {
      sec.__wishAsk = 1;
      fetch('/api/members?wish=1', { cache: 'no-store' }).then(function (r) { return r.json(); })
        .then(function (d) {
          if (!d || !d.ok) return;
          wishAgg = d;
          var box = $('sg5HoneycombBox');
          if (box) {
            var old = box;
            var tmp = document.createElement('div');
            tmp.innerHTML = honeyHtml();
            var fresh = tmp.firstChild;
            old.parentNode.replaceChild(fresh, old);
            bindHoney(fresh);
          }
        })['catch'](function () {});
    }
  }

  function buildA4() {
    /* v310 — 홈 '총회·사무실 배포용 / A4 한 장 요약' 카드 삭제(#16024).
       안내·인쇄·PNG 저장 코드는 지우지 않고 마운트만 멈춘다(되살리려면 이 줄만 지우면 된다). */
    return;
    var sec = $('sg5A4Brief');
    if (!sec) {
      sec = document.createElement('section');
      sec.className = 'section v230 v185';
      sec.id = 'sg5A4Brief';
      sec.setAttribute('data-group', 'home');
      sec.setAttribute('data-sg5-numskip', '1');
      sec.style.scrollMarginTop = '84px';
      sec.innerHTML = a4SectionHtml();
      place(sec, $('apNumbers') || $('rvMy'));
      var btn = $('sg5A4BriefBtn');
      if (btn) btn.addEventListener('click', openA4);
    } else {
      place(sec, $('apNumbers') || $('rvMy'));
      var b2 = $('sg5A4BriefBtn');
      if (b2 && !b2.__bound) { b2.__bound = 1; b2.addEventListener('click', openA4); }
    }
  }

  function safe(name, fn) {
    try { fn(); } catch (e) { if (window.console && console.warn) console.warn('[v230] ' + name, e && e.message); }
  }

  function boot() {
    safe('css', injectCss);
    safe('info', buildInfo);
    safe('a4', buildA4);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 220); });
  else setTimeout(boot, 220);

  [600, 1400, 2600, 4400, 7200].forEach(function (ms) {
    setTimeout(function () { safe('info', buildInfo); safe('a4', buildA4); }, ms);
  });
  window.addEventListener('load', function () { setTimeout(boot, 240); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var m = $('sg5A4Modal');
      if (m && m.classList.contains('is-open')) closeA4();
    }
  });

  window.SG5V230 = {
    version: V,
    openA4: openA4,
    closeA4: closeA4,
    printA4: printA4,
    fan: function () { return fanData(); },
    mix: function () { return MIX.map(function (m) { return { k: m.key, hh: m.hh, cells: m.cells }; }); },
    heat: HEAT
  };
})();
