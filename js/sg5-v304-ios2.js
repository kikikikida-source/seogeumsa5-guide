/* ═══════════════════════════════════════════════════════════════════════════
   v304 · iOS 2차 고도화 — 추천 20건 (#5·6·7·8·9·12·17·18·19·22·23·25·29·30·31·32·36·38·39·40)
   ───────────────────────────────────────────────────────────────────────────
   · 1차(v302) 모듈·토큰은 그대로 두고, 그 위에 한 겹만 더 얹는다(비파괴 DOM 후처리).
   · 금지: 숫자 카운트업 없음 · 진동(haptic / navigator.vibrate) 없음.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v304) return;
  window.__sg5v304 = 1;

  var D = document;
  function $(id) { return typeof id === 'string' && id.charAt(0) === '#' ? D.querySelector(id) : D.getElementById(id); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function safe(n, fn) { try { return fn(); } catch (e) { if (window.console && console.warn) console.warn('[v304] ' + n, e && e.message); } }
  function el(tag, cls, html) { var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function comma(n) { return Number(n || 0).toLocaleString('ko-KR'); }
  /* 화면에 실제로 붙어 있고 폭이 있는 요소만 손댄다 — 탭을 열면 그때 처리 */
  function live(e) { return !!(e && e.isConnected && e.getClientRects().length); }
  function off(k) { return (window.__v304off || '').indexOf(k) >= 0; }
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ═══════════════════════════════════════════════════════════════════════
     ① CSS — 2차 토큰·컴포넌트 한 겹
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [

    /* ── 공통: iOS 상태 3색 · 인셋 카드 토큰 ──────────────────────── */
    'html:root body{--ios2-green:#30A94E;--ios2-orange:#E08A00;--ios2-gray:#8E8E93;--ios2-hair:rgba(60,60,67,.10);--ios2-card:#FFFFFF;--ios2-group:#F2F2F7;}',
    'html:root[data-theme="dark"] body{--ios2-green:#5BD97B;--ios2-orange:#FFB340;--ios2-gray:#98989D;--ios2-hair:rgba(255,255,255,.12);--ios2-card:#1C1C1E;--ios2-group:#0E1014;}',

    /* ══ #17 인셋 그룹드 카드 — 테두리·그림자·파란 링 삼중 제거 ═════ */
    'html:root body #apNumbers .ap-card{border-color:transparent !important;box-shadow:0 1px 2px rgba(17,24,39,.05) !important;background:var(--ap-tile,#fff) !important;}',
    'html:root[data-theme="dark"] body #apNumbers .ap-card{background:rgba(255,255,255,.055) !important;box-shadow:none !important;}',
    'html:root body #apNumbers .ap-card.is-hero{background:var(--ap-tile,#fff) !important;border-color:transparent !important;}',
    'html:root[data-theme="dark"] body #apNumbers .ap-card.is-hero{background:rgba(255,255,255,.075) !important;}',
    'html:root body #rvMy .rv-my-cell{border-color:transparent !important;box-shadow:none !important;background:rgba(255,255,255,.10) !important;}',
    'html:root[data-theme="dark"] body #rvMy .rv-my-cell{background:rgba(255,255,255,.09) !important;}',
    'html:root body #safetyMargin .sm-comp-card,html:root body #safetyMargin .sm-kpi-card,html:root body #safetyMargin .sm-chart-card,html:root body #safetyMargin .sm-table-card{border-color:transparent !important;}',
    'html:root body #taxDiagnosis .tdx-card,html:root body #loanDsrCalc .dsr-card,html:root body #moveLoanCalc .sg5x-out{border-color:transparent !important;}',
    'html:root body .rv-pane .section{border-color:transparent !important;box-shadow:0 1px 2px rgba(17,24,39,.045) !important;}',
    'html:root[data-theme="dark"] body .rv-pane .section{box-shadow:none !important;background:var(--ap-tile,#171A1F) !important;}',

    /* ══ #5 부산 정비사업 — 필터 1줄 세그먼트 + 유형 분포 스택 바 ═══ */
    'html:root body #busanRdev .bx-filters{display:flex;flex-direction:column;gap:6px;}',
    'html:root body #busanRdev .bx-frow{display:flex;align-items:center;gap:8px;min-width:0;}',
    'html:root body #busanRdev .bx-fl{flex:0 0 30px;font-size:11px;font-weight:800;color:var(--ios2-gray);letter-spacing:-.01em;}',
    'html:root body #bxChipsK.sg5-bxseg{display:flex !important;flex-wrap:nowrap !important;overflow-x:auto !important;overflow-y:hidden;gap:2px !important;padding:3px;border-radius:999px;background:rgba(120,120,128,.13);scrollbar-width:none;scroll-snap-type:x proximity;min-height:36px;align-items:center;}',
    'html:root body #bxChipsK.sg5-bxseg::-webkit-scrollbar{display:none;}',
    'html:root body #bxChipsK.sg5-bxseg .bx-chip{flex:0 0 auto;scroll-snap-align:center;border:0 !important;background:transparent !important;color:#3C3C43 !important;border-radius:999px !important;padding:6px 10px !important;font-size:12.5px !important;font-weight:700 !important;line-height:1.2;min-height:30px;display:inline-flex;align-items:baseline;gap:4px;white-space:nowrap;transform:none !important;}',
    'html:root[data-theme="dark"] body #bxChipsK.sg5-bxseg .bx-chip{color:#D1D1D6 !important;}',
    'html:root body #bxChipsK.sg5-bxseg .bx-chip.is-on{background:#fff !important;color:#000 !important;font-weight:800 !important;box-shadow:0 1px 3px rgba(0,0,0,.16);}',
    'html:root[data-theme="dark"] body #bxChipsK.sg5-bxseg .bx-chip.is-on{background:#636366 !important;color:#fff !important;}',
    /* v492 — 지역 칩 개수 숫자: opacity .62 로는 3.45~3.65:1 이었다 → 보조 색(라이트 #444B57 · 다크 #C4CEDB), 다크 활성은 흰색 100% */
    'html:root body #bxChipsK.sg5-bxseg .bx-chip small{font-size:10.5px;font-weight:700;opacity:1;color:#444B57 !important;font-variant-numeric:tabular-nums;}',
    'html:root[data-theme="dark"] body #bxChipsK.sg5-bxseg .bx-chip small{color:#C4CEDB !important;}',
    'html:root[data-theme="dark"] body #bxChipsK.sg5-bxseg .bx-chip.is-on small{color:#fff !important;}',
    'html:root body #busanRdev .bx-chips{flex-wrap:nowrap !important;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;}',
    'html:root body #busanRdev .bx-chips::-webkit-scrollbar{display:none;}',
    'html:root body #busanRdev .bx-kpis{display:none !important;}',
    '.sg5-bx-dist{margin:12px 0 4px;padding:13px 14px 12px;border-radius:16px;background:rgba(120,120,128,.075);}',
    'html:root[data-theme="dark"] .sg5-bx-dist{background:rgba(255,255,255,.06);}',
    '.sg5-bx-dist .h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:9px;}',
    '.sg5-bx-dist .h b{font-size:13px;font-weight:800;color:var(--ap-ink,#1D1D1F);letter-spacing:-.02em;}',
    'html:root[data-theme="dark"] .sg5-bx-dist .h b{color:#F2F2F7;}',
    '.sg5-bx-dist .h span{font-size:11px;font-weight:700;color:var(--ios2-gray);font-variant-numeric:tabular-nums;}',
    '.sg5-bx-dist .bar{display:flex;gap:2px;height:14px;border-radius:7px;overflow:hidden;background:rgba(120,120,128,.14);position:relative;}',
    '.sg5-bx-dist .bar i{height:100%;min-width:2px;transition:flex-basis .32s cubic-bezier(.32,.72,0,1);}',
    '.sg5-bx-dist .bar i:nth-child(1){background:#0A4A8A;}',
    '.sg5-bx-dist .bar i:nth-child(2){background:#0A84FF;}',
    '.sg5-bx-dist .bar i:nth-child(3){background:#3AA8F0;}',
    '.sg5-bx-dist .bar i:nth-child(4){background:#7DC6F5;}',
    '.sg5-bx-dist .bar i:nth-child(5){background:#B9DEF8;}',
    '.sg5-bx-dist .bar i.is-dim{opacity:.28;}',
    '.sg5-bx-dist .lg{display:grid;grid-template-columns:1fr 1fr;gap:4px 12px;margin-top:9px;}',
    '.sg5-bx-dist .lg span{display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:700;color:var(--ap-dim,#6E6E73);min-width:0;}',
    'html:root[data-theme="dark"] .sg5-bx-dist .lg span{color:#C7C7CC;}',
    '.sg5-bx-dist .lg i{width:8px;height:8px;border-radius:2px;flex:0 0 auto;}',
    '.sg5-bx-dist .lg b{margin-left:auto;font-weight:800;color:var(--ap-ink,#1D1D1F);font-variant-numeric:tabular-nums;white-space:nowrap;}',
    'html[data-sg5-fs] .sg5-bx-dist .lg{grid-template-columns:1fr;}',
    'html[data-sg5-fs] .sg5-bx-dist .lg span{font-size:12px;}',
    'html:root[data-theme="dark"] .sg5-bx-dist .lg b{color:#F2F2F7;}',

    /* ══ #6 분양 캘린더 — 9% 지시선 라벨 · 요약 세그먼트 · 페이저 ══ */
    'html:root body #sg5PreSaleSum{position:relative;display:flex;flex-wrap:wrap;gap:2px;padding:3px;border-radius:12px;background:rgba(120,120,128,.11);margin:0 0 10px;}',
    'html:root body #sg5PreSaleSum>span{flex:1 1 0;display:inline-flex;align-items:baseline;justify-content:center;gap:4px;padding:5px 6px;border-radius:9px;background:transparent !important;font-size:11.5px;font-weight:700;color:#3C3C43 !important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    'html:root[data-theme="dark"] body #sg5PreSaleSum>span{color:#D1D1D6 !important;}',
    'html:root body #sg5PreSaleSum>span b{font-size:13px;font-weight:900;color:inherit !important;font-variant-numeric:tabular-nums;}',
    'html:root body #sg5PreSaleSum>span.is-live b{color:#D93025 !important;}',
    'html:root[data-theme="dark"] body #sg5PreSaleSum>span.is-live b{color:#FF8A80 !important;}',
    'html:root body #sg5PreSaleSum>span.is-plan b{color:#B45309 !important;}',
    'html:root[data-theme="dark"] body #sg5PreSaleSum>span.is-plan b{color:#FFC46B !important;}',
    'html:root body #sg5PreSaleSum .ig-stack{flex:1 1 100%;margin:6px 2px 4px;}',
    'html[data-sg5-fs] #sg5PreSaleSum{align-items:stretch;}',
    'html[data-sg5-fs] #sg5PreSaleSum>span,html[data-fs="xlarge"] #sg5PreSaleSum>span,html.fs-xlarge #sg5PreSaleSum>span{flex:1 1 100% !important;justify-content:flex-start;padding-left:10px;}',
    '@media (max-width:380px){html:root body #sg5PreSaleSum>span{flex:1 1 100% !important;justify-content:flex-start;padding-left:10px;}}',
    'html:root body #sg5PreSaleSum .ig-stack-bar{height:16px;}',
    'html:root body #sg5PreSaleSum .ig-stack-bar i{font-size:10px;min-width:0;white-space:nowrap;}',
    /* v324 — 좁은 구간 라벨은 바 밖 알약 대신 막대 안에(v233 psbarLayout). 옛 알약은 숨긴다 */
    '.sg5-ps-out{display:none !important;}',
    '.sg5-ps-pager{display:flex;align-items:center;justify-content:center;gap:10px;margin:10px 0 2px;}',
    '.sg5-ps-pager .c{font-size:12px;font-weight:800;color:var(--ap-dim,#6E6E73);font-variant-numeric:tabular-nums;letter-spacing:.02em;}',
    '.sg5-ps-pager button{width:34px;height:34px;border-radius:50%;border:0;background:rgba(120,120,128,.13);color:var(--ap-ink,#1D1D1F);font-size:15px;line-height:1;display:grid;place-items:center;}',
    'html:root[data-theme="dark"] .sg5-ps-pager button{background:rgba(255,255,255,.10);color:#F2F2F7;}',
    'html:root body #busanPreSaleCal .sg5ps-pager-old{display:none !important;}',

    /* ══ #7 출석 — 12개월 히트맵 + 연속일 링 2개 ══════════════════ */
    '.sg5-heat-card{margin:12px 0 4px;padding:13px 14px 12px;border-radius:16px;background:rgba(120,120,128,.075);}',
    'html:root[data-theme="dark"] .sg5-heat-card{background:rgba(255,255,255,.06);}',
    '.sg5-heat-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:10px;}',
    '.sg5-heat-h b{font-size:13px;font-weight:800;color:var(--ap-ink,#1D1D1F);letter-spacing:-.02em;}',
    'html:root[data-theme="dark"] .sg5-heat-h b{color:#F2F2F7;}',
    '.sg5-heat-h span{font-size:11px;font-weight:700;color:var(--ios2-gray);}',
    '.sg5-heat-rows{display:flex;flex-direction:column;gap:3px;}',
    '.sg5-heat-row{display:flex;align-items:center;gap:6px;}',
    '.sg5-heat-row>em{flex:0 0 26px;font-style:normal;font-size:11px;font-weight:800;color:var(--ios2-gray);font-variant-numeric:tabular-nums;text-align:right;letter-spacing:-.02em;}',
    '.sg5-heat-row .g{flex:1 1 auto;display:grid;grid-template-columns:repeat(31,minmax(0,1fr));gap:2px;}',
    '.sg5-heat-row .g i{display:block;aspect-ratio:1/1;border-radius:2px;background:rgba(120,120,128,.13);}',
    '.sg5-heat-row .g i.l1{background:rgba(48,169,78,.28);}',
    '.sg5-heat-row .g i.l2{background:rgba(48,169,78,.52);}',
    '.sg5-heat-row .g i.l3{background:rgba(48,169,78,.78);}',
    '.sg5-heat-row .g i.l4{background:#2E9E4B;}',
    'html:root[data-theme="dark"] .sg5-heat-row .g i.l4{background:#4CC46C;}',
    '.sg5-heat-row .g i.is-future{background:transparent;box-shadow:inset 0 0 0 1px rgba(120,120,128,.10);}',
    '.sg5-heat-row .g i.is-today{box-shadow:0 0 0 1.5px #0A84FF;}',
    '.sg5-heat-row.is-na .g i{background:rgba(120,120,128,.09);}',
    '.sg5-heat-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;}',
    '.sg5-heat-foot span{font-size:11px;font-weight:600;color:var(--ios2-gray);line-height:1.4;}',
    '.sg5-heat-lg{display:flex;align-items:center;gap:3px;flex:0 0 auto;}',
    '.sg5-heat-lg em{font-style:normal;font-size:11px;font-weight:700;color:var(--ios2-gray);}',
    '.sg5-heat-lg i{width:8px;height:8px;border-radius:2px;background:rgba(120,120,128,.13);}',

    'html:root body #sg5AttBadges{display:flex;gap:10px;align-items:stretch;flex-wrap:nowrap;}',
    'html:root body #sg5AttBadges .att-badge{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:5px;padding:10px 6px 9px;border-radius:14px;background:rgba(120,120,128,.075) !important;border:0 !important;color:var(--ap-ink,#1D1D1F) !important;font-size:11px !important;font-weight:700 !important;text-align:center;box-shadow:none !important;}',
    'html:root[data-theme="dark"] body #sg5AttBadges .att-badge{background:rgba(255,255,255,.06) !important;color:#F2F2F7 !important;}',
    'html:root body #sg5AttBadges .att-badge>svg{display:none !important;}',
    'html:root body #sg5AttBadges .att-badge .sg5-ring{position:relative;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#30A94E calc(var(--p,0) * 1%),rgba(120,120,128,.16) 0);}',
    'html:root body #sg5AttBadges .att-badge .sg5-ring::before{content:"";position:absolute;inset:5px;border-radius:50%;background:var(--ap-tile,#fff);}',
    'html:root[data-theme="dark"] body #sg5AttBadges .att-badge .sg5-ring::before{background:#191C21;}',
    'html:root body #sg5AttBadges .att-badge .sg5-ring b{position:relative;font-size:11px;font-weight:900;letter-spacing:-.03em;color:#1B7A36;}',
    'html:root[data-theme="dark"] body #sg5AttBadges .att-badge .sg5-ring b{color:#6EE787;}',
    'html:root body #sg5AttBadges .att-badge em{font-style:normal;font-size:11px;font-weight:700;color:var(--ios2-gray);}',
    'html:root body #sg5AttBadges .att-badge.is-on{background:rgba(48,169,78,.12) !important;}',

    /* ══ #8 안전마진 — 체크 1종 · 시세 밴드 리본 · Δ 칩 ════════════ */
    'html:root body .sm-radio{display:none !important;}',
    'html:root body .sm-comp-card{position:relative;padding-left:46px !important;}',
    'html:root body .sm-comp-card::before{content:"";position:absolute;left:14px;top:14px;width:20px;height:20px;border-radius:50%;background:rgba(120,120,128,.16);box-sizing:border-box;}',
    'html:root body .sm-comp-card.is-active::before{content:"✓";background:#0A84FF;color:#fff;font-size:12px;font-weight:900;line-height:20px;text-align:center;box-shadow:0 0 0 3px rgba(10,132,255,.16);}',
    'html:root body .sm-comp-card{flex-wrap:wrap;row-gap:8px;}',
    'html:root body .sm-comp-card .sm-comp-l{flex:1 1 0;min-width:0;}',
    'html:root body .sm-comp-card .sm-comp-price{flex:0 0 auto;}',
    'html:root body .sm-comp-info small{white-space:normal !important;overflow:visible !important;text-overflow:clip !important;line-height:1.4;}',
    'html:root body .sm-comp-price{display:flex;flex-direction:column;align-items:flex-end;gap:2px;font-variant-numeric:tabular-nums;}',
    'html:root body .sm-comp-price .sg5-sm-delta{font-size:11px;font-weight:800;letter-spacing:-.02em;padding:1px 6px;border-radius:999px;background:rgba(48,169,78,.14);color:#1B7A36;white-space:nowrap;}',
    'html:root body .sm-comp-price .sg5-sm-delta.down{background:rgba(255,59,48,.13);color:#C4271F;}',
    'html:root[data-theme="dark"] body .sm-comp-price .sg5-sm-delta{background:rgba(52,199,89,.2);color:#6EE787;}',
    'html:root[data-theme="dark"] body .sm-comp-price .sg5-sm-delta.down{background:rgba(255,69,58,.2);color:#FF8A80;}',
    '.sg5-sm-band{flex:1 0 100%;position:relative;height:26px;margin-top:2px;}',
    '.sg5-sm-band .trk{position:absolute;left:0;right:0;top:13px;height:4px;border-radius:2px;background:linear-gradient(90deg,rgba(120,120,128,.10),rgba(120,120,128,.22),rgba(120,120,128,.10));}',
    '.sg5-dots-counter button{display:none !important;}',
    '.sg5-dots-counter{justify-content:flex-end !important;gap:0 !important;}',
    '.sg5-heat-lg i.l1{background:rgba(48,169,78,.28);}.sg5-heat-lg i.l2{background:rgba(48,169,78,.52);}.sg5-heat-lg i.l3{background:rgba(48,169,78,.78);}.sg5-heat-lg i.l4{background:#2E9E4B;}',
    '.sg5-sm-band .tick{position:absolute;top:10px;width:1px;height:10px;background:rgba(120,120,128,.18);}',
    '.sg5-sm-band i{position:absolute;top:9px;width:7px;height:12px;border-radius:3px;transform:translateX(-50%);}',
    '.sg5-sm-band i.ours{background:#0A84FF;box-shadow:0 0 0 2px rgba(10,132,255,.18);}',
    '.sg5-sm-band i.theirs{background:#8E8E93;width:5px;height:10px;top:10px;}',
    '.sg5-sm-band i.theirs::after{content:"";position:absolute;inset:0;border-radius:3px;}',
    '.sg5-sm-band .cap{position:absolute;top:-2px;font-size:11px;font-weight:700;color:var(--ios2-gray);letter-spacing:-.02em;}',
    '.sg5-sm-band .cap.l{left:0;}',
    '.sg5-sm-band .cap.r{right:0;}',
    '.sg5-sm-band .cap.mid{left:50%;transform:translateX(-50%);top:-3px;font-size:11px;opacity:.75;}',
    '.sg5-sm-legend{display:flex;gap:12px;margin:8px 0 0;font-size:11px;font-weight:700;color:var(--ios2-gray);}',
    '.sg5-sm-legend span{display:inline-flex;align-items:center;gap:5px;}',
    '.sg5-sm-legend i{width:7px;height:11px;border-radius:2px;background:#0A84FF;}',
    '.sg5-sm-legend i.g{background:#8E8E93;width:5px;height:9px;}',

    /* ══ #9 평형 구성 — 4단 램프 마감(라벨·범례 정렬) ═══════════════ */
    'html:root body #design .ig2-mix-bar{height:30px;border-radius:8px;gap:2px;background:transparent;}',
    'html:root body #design .ig2-mix-bar i{font-size:11.5px;font-weight:800;letter-spacing:-.02em;display:flex;align-items:center;justify-content:center;min-width:0;padding:0 2px;overflow:hidden;}',
    'html:root body #design .ig2-mix-bar i:last-child{justify-content:flex-start !important;padding-left:6px;}',
    'html:root body #design .ig2-mix-legend{gap:5px 10px;}',
    'html:root body #design .ig2-mix-it i{width:9px;height:9px;border-radius:2.5px;}',
    'html:root body #design .ig2-mix-it span{font-size:11.5px;font-weight:700;}',
    'html:root body #design .ig2-mix-it b{font-size:11.5px;font-weight:800;}',

    /* ══ #12 팩트 벤토 — 상태 3색(확인/필요/중립)만 ════════════════ */
    'html:root body .ig3-tile.b,html:root body .ig3-tile.i{background:rgba(120,120,128,.10) !important;}',
    'html:root[data-theme="dark"] body .ig3-tile.b,html:root[data-theme="dark"] body .ig3-tile.i{background:rgba(255,255,255,.06) !important;}',
    'html:root body .ig3-tile.b .ig3-tn,html:root body .ig3-tile.i .ig3-tn{color:var(--ap-ink,#1D1D1F) !important;}',
    'html:root[data-theme="dark"] body .ig3-tile.b .ig3-tn,html:root[data-theme="dark"] body .ig3-tile.i .ig3-tn{color:#F2F2F7 !important;}',
    'html:root body .ig3-tile.g{background:rgba(48,169,78,.11) !important;}',
    'html:root body .ig3-tile.a{background:rgba(224,138,0,.12) !important;}',
    'html:root body .ig3-tile .ig3-tk{font-size:11px !important;line-height:1.3 !important;}',
    'html:root body .ig3-tile .ig3-tn{font-size:1.35rem !important;margin-top:4px !important;}',
    'html:root body .ig3-tile .ig3-td{font-size:11px !important;margin-top:4px !important;}',
    'html:root body .ig3-bento{gap:8px !important;}',

    /* ══ #18 설정 — 인셋 카드 + 컬러 스퀘어 아이콘 · 56px 구분선 ══ */
    'html:root body #sg5SettingsBackdrop .sg5-set-in{padding:0 0 18px !important;background:var(--ios2-group) !important;}',
    'html:root[data-theme="dark"] body #sg5SettingsBackdrop .sg5-set-in{background:#0E1014 !important;}',
    'html:root body #sg5SettingsBackdrop .sg5-set-top{background:transparent !important;}',
    'html:root body #sg5SettingsBackdrop .sg5-set-title{padding:0 18px 10px !important;font-size:24px !important;letter-spacing:-.03em !important;}',
    'html:root body #sg5SettingsBackdrop .sg5-set-sec{margin:0 14px 18px !important;background:var(--ios2-card) !important;border-radius:16px !important;overflow:hidden;padding:0 !important;border:0 !important;box-shadow:0 0 0 .5px rgba(0,0,0,.04);}',
    'html:root[data-theme="dark"] body #sg5SettingsBackdrop .sg5-set-sec{background:#1C1C1E !important;box-shadow:none;}',
    'html:root body #sg5SettingsBackdrop .sg5-set-label{padding:14px 16px 6px !important;font-size:12px !important;font-weight:700 !important;color:var(--ios2-gray) !important;letter-spacing:.01em !important;text-transform:none;}',
    'html:root body #sg5SettingsBackdrop .sg5-set-row{position:relative;padding:11px 14px !important;border:0 !important;border-radius:0 !important;background:transparent !important;min-height:52px;}',
    'html:root body #sg5SettingsBackdrop .sg5-set-row+.sg5-set-row::before{content:"";position:absolute;left:56px;right:0;top:0;height:.5px;background:var(--ios2-hair);}',
    'html:root body #sg5SettingsBackdrop .sg5-set-ic{width:28px !important;height:28px !important;padding:6px !important;border-radius:7px !important;background:var(--sic,#0A84FF) !important;color:#fff !important;flex:0 0 28px;box-sizing:border-box;}',
    'html:root body #sg5SettingsBackdrop .sg5-set-row-t{font-size:15px !important;font-weight:600 !important;letter-spacing:-.01em;}',
    'html:root body #sg5SettingsBackdrop .sg5-set-back{background:rgba(120,120,128,.14) !important;border-radius:50% !important;width:32px !important;height:32px !important;}',
    'html:root body #sg5SettingsBackdrop .sg5-set-fs-pills{background:rgba(120,120,128,.13) !important;border-radius:9px !important;padding:2px !important;}',
    'html:root body #sg5SettingsBackdrop .sg5-set-fs-pill{border-radius:7px !important;font-size:12px !important;}',
    'html:root body #sg5SettingsBackdrop .sg5-set-fs-pill.is-on{background:#fff !important;color:#000 !important;box-shadow:0 1px 2px rgba(0,0,0,.14);}',
    'html:root[data-theme="dark"] body #sg5SettingsBackdrop .sg5-set-fs-pill.is-on{background:#636366 !important;color:#fff !important;}',

    /* ══ #19 더보기 — 2줄 클램프 + 흐림, 회색 13px ═════════════════ */
    'html:root body .ios-desc{-webkit-line-clamp:2 !important;position:relative;max-height:calc(2 * 1.55em);}',
    /* v471 — 접힌 설명 끝을 뿌옇게 바래게 하던 세로 mask-image 제거(줄 클램프만 유지) */
    'html:root body .ios-desc:not(.is-open){-webkit-mask-image:none;mask-image:none;}',
    'html:root body .ios-desc.is-open{-webkit-mask-image:none !important;mask-image:none !important;max-height:none;}',
    'html:root body .ios-desc-more{color:var(--ios2-gray) !important;font-size:13px !important;font-weight:600 !important;margin:-2px 0 10px !important;padding:6px 0 !important;letter-spacing:-.01em;display:inline-flex !important;align-items:center;gap:3px;width:max-content !important;}',
    'html:root body .ios-desc-more::after{content:"›";display:inline-block;position:static !important;transform:none !important;color:var(--ios2-gray);font-size:13px;line-height:1;margin:0 0 0 3px;}',

    /* ══ #22·#23 헤더 — a120 히어로와 MY BOX 알약 겹침 정리 · 엣지 ══ */
    'html:root body .a120-hero{transition:opacity .22s ease, transform .26s cubic-bezier(.32,.72,0,1), top .26s cubic-bezier(.32,.72,0,1);}',
    'html:root body.sg5-has-cap .a120-hero{top:calc(var(--a120-hdr,52px) + 42px) !important;}',
    'html:root body .sg5-scrolledge{transition:opacity .18s linear;}',
    'html:root body #rvHeader.rv-header{box-shadow:0 .5px 0 rgba(255,255,255,.22) inset;}',
    'html:root body #rvHeader::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:1px;background:rgba(4,30,60,.12);pointer-events:none;}',
    'html:root body #sg5V212Crumb{max-width:44vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    'html:root body section.section:focus,html:root body section.section:focus-visible{outline:0 !important;}',

    /* ══ #25 가 버튼 → 설정·Aa 로 이동 ═════════════════════════════ */
    'html:root body .v243-zbtn{display:none !important;}',
    'html:root body .v243-ztools{display:none !important;}',
    '.sg5-aa-sep{height:.5px;background:var(--ios2-hair);margin:6px 6px;}',
    '.sg5-aa-item{display:flex !important;align-items:center;justify-content:space-between;gap:10px;font-size:13px !important;}',
    '.sg5-aa-item i{font-style:normal;width:34px;height:20px;border-radius:999px;background:rgba(120,120,128,.28);position:relative;transition:background .2s ease;}',
    '.sg5-aa-item i::after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .2s cubic-bezier(.32,.72,0,1);}',
    '.sg5-aa-item.is-on i{background:#30A94E;}',
    '.sg5-aa-item.is-on i::after{transform:translateX(14px);}',

    /* ══ #29 모달 2겹 방지 — 뒤 시트는 항상 닫고 스크림 68% ════════ */

    /* ══ #30 사주 폼 — 회색 채움 입력 · 단색 CTA · 날짜 휠 ═════════ */
    'html:root body #fortune .ft1-datebox{background:rgba(120,120,128,.12) !important;border:0 !important;border-radius:12px !important;padding:4px 10px !important;min-height:44px;display:flex;align-items:center;gap:6px;}',
    'html:root body #fortune #myeBirth{border:0 !important;background:transparent !important;border-radius:0 !important;height:38px;box-shadow:none !important;font-variant-numeric:tabular-nums;}',
    'html:root body #fortune .ft1-datebox:focus-within{box-shadow:0 0 0 2px rgba(10,132,255,.45);}',
    'html:root body #fortune .ft1-go{background:#0A84FF !important;background-image:none !important;height:50px !important;border-radius:12px !important;font-size:15.5px !important;font-weight:800 !important;box-shadow:none !important;gap:6px;}',
    'html:root body #fortune .ft1-go svg{width:17px;height:17px;}',
    'html:root body #fortune .ft1-selwrap{background:rgba(120,120,128,.12) !important;border:0 !important;border-radius:12px !important;min-height:44px;}',
    'html:root body #fortune .ft1-selwrap select{background:transparent !important;border:0 !important;font-size:15px !important;font-weight:600 !important;height:42px;-webkit-appearance:none;appearance:none;width:100%;min-width:0;text-align:center;padding:0 16px 0 6px;}',
    'html:root body #fortune .ft1-datewheels .ft1-chev{right:4px;width:14px;height:14px;opacity:.55;}',
    'html:root body #fortune .ft1-datebox{gap:4px !important;padding:4px 8px !important;}',
    'html:root body #fortune .ft1-datebox>svg.ft1-cal{display:none;}',
    'html:root body #fortune .ft1-seg.ft1-seg-dense>button{font-size:11.5px !important;padding:0 2px !important;letter-spacing:-.03em;min-width:0;}',
    'html:root body #fortune .ft1-seg{display:flex;gap:2px;padding:3px;border-radius:11px;background:rgba(120,120,128,.13) !important;border:0 !important;min-height:38px;align-items:center;}',
    'html:root body #fortune .ft1-seg button{flex:1 1 0;border:0 !important;background:transparent !important;border-radius:8px !important;color:#3C3C43 !important;font-size:12.5px !important;font-weight:700 !important;height:30px;padding:0 6px !important;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    'html:root[data-theme="dark"] body #fortune .ft1-seg button{color:#D1D1D6 !important;}',
    'html:root body #fortune .ft1-seg button.active{background:#fff !important;color:#000 !important;font-weight:800 !important;box-shadow:0 1px 2px rgba(0,0,0,.14);}',
    'html:root[data-theme="dark"] body #fortune .ft1-seg button.active{background:#636366 !important;color:#fff !important;}',
    'html:root body #fortune .ft1-datewheels{display:flex;align-items:center;gap:6px;flex:1 1 auto;min-width:0;}',
    'html:root body #fortune .ft1-datewheels .ft1-selwrap{flex:1 1 0;min-width:0;position:relative;}',
    'html:root body #fortune .ft1-datewheels .ft1-selwrap.w-y{flex:1.35 1 0;}',
    'html:root body #fortune .ft1-wu{font-size:12px;font-weight:600;color:var(--ios2-gray);flex:0 0 auto;}',
    'html:root body #fortune #myeBirth.sg5-date-hidden{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;left:-9999px;}',
    'html:root body #fortune .ft1-datebox{position:relative;}',
    'html:root body #fortune .ft1-datebox>svg.ft1-cal{flex:0 0 18px;width:18px;height:18px;color:#8E8E93;}',

    /* ══ #31 계산기 — 입력 + 스테퍼 + 프리셋 3칩 ══════════════════ */
    'html:root body #loanDsrCalc #dsrAmountRange,html:root body #loanDsrCalc #dsrAmountRange+.dsr-scale{display:none !important;}',
    'html:root body #loanDsrCalc .dsr-input-row{display:flex;align-items:center;gap:8px;}',
    'html:root body #loanDsrCalc .dsr-input-row #dsrAmount{flex:1 1 auto;min-width:0;}',
    '.sg5-step{display:inline-flex;align-items:center;gap:0;flex:0 0 auto;background:rgba(120,120,128,.13);border-radius:10px;overflow:hidden;height:38px;}',
    '.sg5-step button{width:38px;height:38px;border:0;background:transparent;color:#0A84FF;font-size:19px;font-weight:600;line-height:1;display:grid;place-items:center;}',
    '.sg5-step button:active{background:rgba(10,132,255,.12);}',
    'html:root[data-theme="dark"] .sg5-step button{color:#64B5FF;}',
    'html:root body #loanDsrCalc #dsrChips button[data-amt="20000"],html:root body #loanDsrCalc #dsrChips button[data-amt="40000"]{display:none !important;}',
    'html:root body #loanDsrCalc #dsrChips{gap:6px;}',
    'html:root body #loanDsrCalc #dsrChips button{flex:1 1 0;height:34px;}',
    'html:root body #moveLoanCalc #mlcLtvRange,html:root body #moveLoanCalc #mlcMonthsRange{display:none !important;}',
    'html:root body #moveLoanCalc #mlcMonthChips button{flex:0 0 auto;padding:0 12px;height:34px;}',
    'html:root body #moveLoanCalc .mlc-stepline{display:flex;align-items:center;gap:8px;margin-top:6px;}',

    /* ══ #32 44pt 히트 영역 ═══════════════════════════════════════ */
    'html:root body .sg5-hit{position:relative;}',
    'html:root body .sg5-hit::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:max(100%,44px);height:max(100%,44px);border-radius:12px;}',
    'html:root body .sg5-hit-only::after{pointer-events:auto;}',

    /* ══ #36 탭바 최소화(transform/opacity만) ════════════════════ */
    'html:root body .rv-tabbar .rv-tabbar-in{transition:transform .34s cubic-bezier(.32,.72,0,1);}',
    'html:root body .rv-tabbar{transition:opacity .24s ease;}',
    'html:root body.sg5-tb-min .rv-tabbar .rv-tabbar-in{transform:translateY(6px) scale(.955);}',
    'html:root body.sg5-tb-min .rv-tab .ic{transform:scale(.94);transition:transform .3s cubic-bezier(.32,.72,0,1);}',
    'html:root body.sg5-tb-min .rv-tab span{opacity:0;transform:translateY(4px);transition:opacity .18s ease,transform .24s ease;}',
    'html:root body .rv-tab span{transition:opacity .2s ease,transform .24s ease;}',
    '@media (prefers-reduced-motion:reduce){html:root body.sg5-tb-min .rv-tabbar .rv-tabbar-in{transform:none;}}',

    /* ══ #38 차트 스크러빙 룰러 + 유리 툴팁 ══════════════════════ */
    '.sg5-scrub{position:absolute;top:0;bottom:0;width:1px;background:rgba(10,132,255,.55);opacity:0;transition:opacity .16s ease;pointer-events:none;z-index:3;}',
    '.sg5-scrub.on{opacity:1;}',
    /* v500 — 반투명도 강화: 0.48 + blur 4px 로 뒤 막대·선이 또렷이 비친다 */
    '.sg5-tip{position:absolute;z-index:6;transform:translate(-50%,-100%);opacity:0;pointer-events:none;transition:opacity .16s ease,transform .2s cubic-bezier(.32,.72,0,1);background:rgba(17,24,39,.48);-webkit-backdrop-filter:blur(4px) saturate(130%);backdrop-filter:blur(4px) saturate(130%);color:#fff;border:1px solid rgba(255,255,255,.24);border-radius:10px;padding:6px 9px;font-size:11.5px;font-weight:700;line-height:1.35;white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,.22),inset 0 1px 0 rgba(255,255,255,.20);text-shadow:0 1px 2px rgba(0,0,0,.45),0 0 8px rgba(0,0,0,.20);}',
    'html:root[data-theme="dark"] .sg5-tip{background:rgba(17,24,39,.46);border-color:rgba(255,255,255,.22);}',
    '.sg5-tip.on{opacity:1;}',
    '.sg5-tip b{font-weight:900;font-variant-numeric:tabular-nums;}',
    '.sg5-tip em{font-style:normal;font-weight:600;opacity:.86;margin-left:4px;}',
    'html:root body .sg5-dim .sg5-seg-dim{opacity:.25;transition:opacity .16s ease;}',

    /* ══ #39 슬라이더 thumb 말풍선 + 채움 ═════════════════════════ */
    '.sg5-rng-host{position:relative;}',
    '.sg5-rng-tip{position:absolute;z-index:8;transform:translate(-50%,-100%) scale(.92);transform-origin:50% 100%;opacity:0;pointer-events:none;transition:opacity .14s ease,transform .18s cubic-bezier(.32,.72,0,1);background:rgba(28,28,30,.84);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#fff;border-radius:9px;padding:4px 8px;font-size:11.5px;font-weight:800;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.22);font-variant-numeric:tabular-nums;}',
    '.sg5-rng-tip.on{opacity:1;transform:translate(-50%,-100%) scale(1);}',
    '.sg5-rng-tip::after{content:"";position:absolute;left:50%;bottom:-4px;width:8px;height:8px;margin-left:-4px;transform:rotate(45deg);background:inherit;border-radius:1px;}',
    '.sg5-rng-filled{-webkit-appearance:none;appearance:none;}',
    '.sg5-rng-filled::-webkit-slider-runnable-track{background:linear-gradient(90deg,#0A84FF 0 var(--p,50%),rgba(120,120,128,.24) var(--p,50%) 100%) !important;height:4px;border-radius:2px;}',
    '.sg5-rng-filled::-moz-range-track{background:rgba(120,120,128,.24);height:4px;border-radius:2px;}',
    '.sg5-rng-filled::-moz-range-progress{background:#0A84FF;height:4px;border-radius:2px;}',
    '.sg5-rng-filled::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.28),0 0 0 .5px rgba(0,0,0,.06);margin-top:-9px;border:1.5px solid rgba(0,0,0,.06);}',

    /* ══ #40 가로 레일 — 24px 페이드 + › 원형 버튼 ════════════════ */
    '.sg5-rail-wrap{position:relative;min-width:0;}',
    '.sg5-rail{scroll-padding-inline-end:36px;}',
    'html:root body .sg5-rail.ice-rail{--ice-fade:24px !important;}',
    'html:root body .sg5-rail.sg5-rail-fade{-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 26px),transparent 100%);mask-image:linear-gradient(90deg,#000 calc(100% - 26px),transparent 100%);}',
    '.sg5-rail-next{position:absolute;right:0;top:50%;transform:translateY(-50%);width:30px;min-width:30px;height:30px;border-radius:50%;border:0;display:none;place-items:center;background:rgba(255,255,255,.84);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#3C3C43;box-shadow:0 2px 8px rgba(0,0,0,.16);font-size:15px;line-height:1;padding:0 0 1px;z-index:6;}',
    'html:root[data-theme="dark"] .sg5-rail-next{background:rgba(44,44,46,.86);color:#F2F2F7;}',
    '.sg5-rail-host.sg5-rail-more>.sg5-rail-next{display:grid;}',
    '.sg5-rail-host.sg5-rail-end>.sg5-rail-next{display:none;}',
    '.sg5-rail-host.sg5-rail-end>.sg5-rail.sg5-rail-fade{-webkit-mask-image:none;mask-image:none;}',

    /* a120 레일 페이지 — 10점 불릿을 n / m 카운터로 */
    'html:root body .a120-dots{display:none !important;}',
    'html:root body #busanRdev .a120-nav{display:none !important;}',
    'html:root body .a120-nav{justify-content:flex-end !important;gap:8px !important;}',
    'html:root body .a120-nav .sg5-a120c{font-size:11px;font-weight:800;color:var(--ios2-gray);font-variant-numeric:tabular-nums;letter-spacing:.06em;margin-right:auto;padding-left:2px;}',
    'html:root body .a120-nav .a120-pad{width:32px;height:32px;}',
  ].join('\n');

  function injectCss() {
    var st = $('sg5V304Css');
    if (!st) { st = D.createElement('style'); st.id = 'sg5V304Css'; (D.head || D.documentElement).appendChild(st); }
    if (st.getAttribute('data-v') !== 'v304') { st.textContent = CSS; st.setAttribute('data-v', 'v304'); }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ② #5 부산 정비사업 — 필터 1줄 세그먼트 + 유형 분포 스택 바
     ═══════════════════════════════════════════════════════════════════════ */
  function bxSplitChip(btn) {
    if (!btn || btn.getAttribute('data-sg5sp') === '1') return;
    var t = (btn.textContent || '').trim();
    var m = t.match(/^(.+?)\s+([\d,]+)$/);
    if (!m) return;
    btn.setAttribute('data-sg5sp', '1');
    btn.textContent = '';
    var s = D.createElement('span'); s.textContent = m[1];
    var c = D.createElement('small'); c.textContent = m[2];
    btn.appendChild(s); btn.appendChild(c);
  }
  function bxDressChips() {
    var k = $('bxChipsK');
    if (!k) return;
    k.classList.add('sg5-bxseg');
    $$('.bx-chip', k).forEach(bxSplitChip);
    /* 구·군·단계 칩도 한 줄 레일로 (줄바꿈 대신 가로 스크롤) */
    ['bxChipsG', 'bxChipsS'].forEach(function (id) {
      var box = $(id);
      if (box) box.classList.add('sg5-rail');
    });
  }
  function bxDist() {
    var sec = $('busanRdev');
    if (!sec || !live(sec) || sec.querySelector('.sg5-bx-dist')) return;
    var kpis = $$('.bx-kpis .bx-kpi', sec);
    if (!kpis.length) return;
    var rows = kpis.map(function (k) {
      var lb = k.querySelector('span');
      var b = k.querySelector('b');
      var n = b ? parseInt(String(b.textContent).replace(/[^0-9]/g, ''), 10) || 0 : 0;
      return { k: lb ? lb.textContent.trim() : '', n: n };
    }).filter(function (r) { return r.n > 0 && !/^전체/.test(r.k); });   /* '전체 추진 구역'은 합계라 분포에서 뺀다 */
    var total = rows.reduce(function (a, r) { return a + r.n; }, 0);
    if (!total) return;

    var box = el('div', 'sg5-bx-dist');
    var h = '<div class="h"><b>유형 분포</b><span>합계 ' + comma(total) + '곳</span></div><div class="bar" role="img" aria-label="' +
      rows.map(function (r) { return r.k + ' ' + r.n + '곳'; }).join(', ') + '">';
    rows.forEach(function (r) {
      h += '<i style="flex:0 0 ' + (r.n / total * 100).toFixed(2) + '%" data-n="' + r.n + '" data-k="' + esc(r.k) + '"></i>';
    });
    h += '</div><div class="lg">';
    rows.forEach(function (r, i) {
      h += '<span><i style="background:' + ['#0A4A8A', '#0A84FF', '#3AA8F0', '#7DC6F5', '#B9DEF8'][i % 5] + '"></i>' + esc(r.k) + '<b>' + comma(r.n) + '</b></span>';
    });
    h += '</div>';
    box.innerHTML = h;
    var target = sec.querySelector('.bx-kpis');
    target.parentNode.insertBefore(box, target);

    /* 터치 스크러빙 — 구간을 짚으면 그 구간만 남기고 나머지는 흐리게 */
    var bar = box.querySelector('.bar');
    var tips = el('div', 'sg5-tip');
    box.appendChild(tips);
    var segs = $$('i', bar);
    function show(seg, x) {
      segs.forEach(function (s) { s.classList.toggle('is-dim', s !== seg); });
      var n = Number(seg.getAttribute('data-n'));
      tips.innerHTML = esc(seg.getAttribute('data-k')) + ' <b>' + comma(n) + '곳</b><em>' + (n / total * 100).toFixed(1) + '%</em>';
      var br = seg.getBoundingClientRect(), pr = box.getBoundingClientRect();
      var cx = clamp(x - pr.left, 46, pr.width - 46);
      tips.style.left = cx + 'px';
      tips.style.top = (bar.getBoundingClientRect().top - pr.top - 6) + 'px';
      tips.classList.add('on');
    }
    function hide() {
      tips.classList.remove('on');
      segs.forEach(function (s) { s.classList.remove('is-dim'); });
    }
    function pick(e) {
      var br = bar.getBoundingClientRect();
      var ratio = clamp((e.clientX - br.left) / br.width, 0, 1);
      var acc = 0, hit = segs[0];
      for (var i = 0; i < segs.length; i++) {
        acc += Number(segs[i].getAttribute('data-n')) / total;
        if (ratio <= acc + 0.0001) { hit = segs[i]; break; }
      }
      show(hit, e.clientX);
    }
    bar.addEventListener('pointerdown', function (e) { pick(e); });
    bar.addEventListener('pointermove', function (e) { if (e.buttons || e.pointerType !== 'mouse') pick(e); });
    bar.addEventListener('pointerup', function () { setTimeout(hide, 1400); });
    bar.addEventListener('pointercancel', hide);
    bar.addEventListener('pointerleave', function (e) { if (!e.buttons) hide(); });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ③ #6 분양 캘린더 — 좁은 구간 라벨을 바 밖으로 + 페이저 카운터
     ═══════════════════════════════════════════════════════════════════════ */
  function psLabels() {
    var sum = $('sg5PreSaleSum');
    if (!sum || !live(sum)) return;
    var stack = sum.querySelector('.ig-stack');
    if (!stack || !stack.querySelector('.ig-stack-bar')) {
      /* 필터를 누르면 숫자 줄이 통째로 다시 그려져 바가 사라진다 → 다시 세운다 */
      if (typeof window.SG5_PSBAR_BUILD === 'function') window.SG5_PSBAR_BUILD();
      stack = sum.querySelector('.ig-stack');
    }
    if (!stack) return;
    var bar = stack.querySelector('.ig-stack-bar');
    if (!bar) return;
    var segs = $$(':scope > i', bar);
    if (segs.length < 3) return;

    /* v324 — 좁은 구간(9% 등)도 바 밖 알약 없이 막대 안 흰 글씨로.
       폭은 v233 psbarLayout 이 px 로 나눠 세 막대가 한 줄에 정확히 맞춘다. */
    var box = stack.querySelector('.sg5-ps-out');
    if (box) box.parentNode.removeChild(box);
    if (typeof window.SG5_PSBAR === 'function' && window.SG5_PSBAR(sum)) return;

    /* v233 이 없을 때만: 비율만 다시 잡고 글씨는 0% 초과 구간 모두 넣는다 */
    var nums = $$(':scope > span', sum).slice(0, 3).map(function (s) {
      var b = s.querySelector('b');
      return b ? parseInt(String(b.textContent).replace(/[^0-9]/g, ''), 10) || 0 : 0;
    });
    var tot = nums[0] + nums[1] + nums[2];
    if (!tot) return;
    segs.forEach(function (s, i) {
      var p = nums[i] / tot * 100;
      if (p <= 0) { s.style.display = 'none'; s.textContent = ''; return; }
      s.style.display = '';
      s.style.flex = '0 0 ' + Math.max(p, 7).toFixed(2) + '%';
      s.textContent = Math.round(p) + '%';
    });
  }

  /* a120 레일 페이지의 10점 불릿 → 'n / m' 카운터 */
  function a120Counter() {
    $$('.a120-nav').forEach(function (nav) {
      if (nav.getAttribute('data-v304c') === '1') return;
      var dots = nav.querySelector('.a120-dots');
      if (!dots) return;
      nav.setAttribute('data-v304c', '1');
      var c = el('span', 'sg5-a120c');
      nav.insertBefore(c, nav.firstChild);
      function upd() {
        var all = dots.querySelectorAll('.a120-dot');
        /* v373 · 넘길 면이 한 장뿐이면(점 0~1개) 카운터를 그리지 않는다.
           라인업 비교 카드처럼 페이저가 없는 카드에서 점이 비어 있어
           '1 / 0' 이라는 잘못된 카운터가 생겼다. */
        if (all.length < 2) {
          c.hidden = true;
          if (c.textContent) c.textContent = '';
          return;
        }
        c.hidden = false;
        var on = dots.querySelector('.a120-dot.is-on');
        var idx = on ? Array.prototype.indexOf.call(all, on) + 1 : 1;
        var txt = idx + ' / ' + all.length;
        if (c.textContent !== txt) c.textContent = txt;
      }
      upd();
      new MutationObserver(upd).observe(dots, { attributes: true, subtree: true, attributeFilter: ['class'] });
    });
  }
  /* 10점 페이저가 있는 자리(뉴스 카드 스택 등)를 찾아 'n / m' 카운터로 줄인다 */
  function pagerToCounter() {
    $$('.v234-dots, .v241-dots, .sg5-dots').forEach(function (dots) {
      if (dots.getAttribute('data-v304') === '1') return;
      var n = dots.querySelectorAll('button, i').length;
      if (n < 4) return;
      dots.setAttribute('data-v304', '1');
      dots.classList.add('sg5-dots-counter');
    });
    $$('.sg5-dots-counter').forEach(function (dots) {
      var on = dots.querySelector('.is-on');
      var all = dots.querySelectorAll('button, i').length;
      var idx = on ? Array.prototype.indexOf.call(dots.children, on) + 1 : 1;
      var tag = dots.querySelector('.sg5-dc');
      if (!tag) {
        tag = el('span', 'sg5-dc');
        tag.style.cssText = 'font-size:11px;font-weight:800;color:var(--ios2-gray);font-variant-numeric:tabular-nums;letter-spacing:.04em;';
        dots.appendChild(tag);
      }
      var txt = idx + ' / ' + all;
      if (tag.textContent !== txt) tag.textContent = txt;
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ④ #7 출석 — 최근 12개월 히트맵 + 연속일 링 2개
     ═══════════════════════════════════════════════════════════════════════ */
  var ATT_API = 'https://script.google.com/macros/s/AKfycbykghdtMtP18IjzlCkKX2qNNZH6DLgEjr4Hs8RhXcrSswK_bVDXsRWTaIfRS8-om7SN/exec';
  var ATT_START = '2026-11-10';
  var attCache = {};
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function monthKeyOf(y, m) { return y + '-' + pad2(m); }
  function attMonths() {
    var out = [], d = new Date();
    for (var i = 0; i < 12; i++) {
      var y = d.getFullYear(), m = d.getMonth() + 1 - i;
      while (m < 1) { m += 12; y -= 1; }
      out.push({ key: monthKeyOf(y, m), y: y, m: m });
    }
    return out.reverse();
  }
  function fetchMonth(key) {
    if (attCache[key]) return Promise.resolve(attCache[key]);
    return fetch(ATT_API + '?action=attendance_get&month=' + key, { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var counts = {};
        ((d && d.entries) || []).forEach(function (e) {
          if (!e || !e.day) return;
          counts[String(e.day)] = (counts[String(e.day)] || 0) + 1;
        });
        attCache[key] = counts;
        return counts;
      })
      .catch(function () { attCache[key] = {}; return {}; });
  }
  function heatLevel(n) { return n >= 6 ? 'l4' : n >= 3 ? 'l3' : n >= 2 ? 'l2' : n >= 1 ? 'l1' : ''; }
  function buildHeat(host, months, data) {
    var today = new Date();
    var tkey = today.getFullYear() + '-' + pad2(today.getMonth() + 1) + '-' + pad2(today.getDate());
    var rows = '';
    months.forEach(function (mo) {
      var k = mo.key;
      var counts = data[k] || null;
      var len = new Date(mo.y, mo.m, 0).getDate();
      var na = k < ATT_START.slice(0, 7);
      var g = '';
      for (var d = 1; d <= 31; d++) {
        if (d > len) { g += '<i class="is-future"></i>'; continue; }
        var day = k + '-' + pad2(d);
        var cls = !na && counts ? heatLevel(counts[day] || 0) : '';
        if (day === tkey) cls += ' is-today';
        g += '<i class="' + cls.trim() + '" title="' + mo.m + '월 ' + d + '일' + (counts && counts[day] ? ' · ' + counts[day] + '명' : '') + '"></i>';
      }
      rows += '<div class="sg5-heat-row' + (na ? ' is-na' : '') + '"><em>' + mo.m + '월</em><div class="g">' + g + '</div></div>';
    });
    var head = months.length >= 12 ? '최근 12개월 출석' : '월별 출석 · ' + months[0].y + '.' + pad2(months[0].m) + '부터';
    host.innerHTML =
      '<div class="sg5-heat-h"><b>' + head + '</b><span>진한 칸일수록 그날 인증이 많았어요</span></div>' +
      '<div class="sg5-heat-rows">' + rows + '</div>' +
      '<div class="sg5-heat-foot"><span>출석 기록은 ' + ATT_START.replace(/-/g, '. ') + '.부터 모았습니다. 오늘 칸은 파란 테두리.</span>' +
      '<span class="sg5-heat-lg"><em>적음</em><i></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><em>많음</em></span></div>';
  }
  function attendanceHeat() {
    var sec = $('attendance');
    if (!sec || !live(sec) || sec.querySelector('.sg5-heat-card')) return;
    var card = sec.querySelector('.sky-att-card');
    if (!card) return;
    var host = el('div', 'sg5-heat-card');
    card.parentNode.insertBefore(host, card);

    var months = attMonths().filter(function (mo) { return mo.key >= ATT_START.slice(0, 7); });
    if (!months.length) months = attMonths().slice(-1);
    /* 먼저 격자를 그리고(빈 칸), 자료가 오면 칸만 채운다 — 불러오기 지연에 화면이 비지 않게 */
    buildHeat(host, months, attCache);
    var jobs = months.filter(function (mo) { return mo.key >= ATT_START.slice(0, 7); }).map(function (mo) {
      return fetchMonth(mo.key).then(function (c) { return { key: mo.key, c: c }; });
    });
    var done = false;
    function paint() { if (done) return; done = true; buildHeat(host, months, attCache); }
    Promise.all(jobs).then(function (res) {
      res.forEach(function (r) { attCache[r.key] = r.c; });
      paint();
    }).catch(paint);
    setTimeout(function () { if (!done) { paint(); setTimeout(function () { if (host.isConnected) buildHeat(host, months, attCache); }, 2500); } }, 6000);
  }
  function attRings() {
    var host = $('sg5AttBadges');
    if (!host || !live(host)) return;
    [['sg5AttB7', 7, '7일 연속'], ['sg5AttB30', 30, '30일 개근']].forEach(function (cfg) {
      var b = $(cfg[0]);
      if (!b) return;
      var em = b.querySelector('em');
      var txt = em ? em.textContent : '';
      var m = txt.match(/([\d]+)\s*\/\s*(\d+)/);
      var cur = m ? Number(m[1]) : 0;
      var max = m ? Number(m[2]) : cfg[1];
      var p = clamp(cur / (max || cfg[1]) * 100, 0, 100);
      if (b.getAttribute('data-v304') === p + '') return;
      b.setAttribute('data-v304', String(p));
      b.textContent = '';
      var ring = el('span', 'sg5-ring');
      ring.style.setProperty('--p', p.toFixed(0));
      ring.innerHTML = '<b>' + cur + '</b>';
      ring.setAttribute('aria-hidden', 'true');
      b.appendChild(ring);
      var lb = el('span');
      lb.textContent = '연속 ' + cfg[1] + '일';
      lb.style.cssText = 'font-size:11px;font-weight:700;opacity:.72;';
      b.appendChild(lb);
      if (em) { em.style.cssText = 'font-size:11px;font-weight:700;'; b.appendChild(em); }
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑤ #8 안전마진 — 단지 행마다 시세 밴드 리본 + Δ 칩
     ═══════════════════════════════════════════════════════════════════════ */
  function eokToWon(t) {
    var s = String(t || '').replace(/\s/g, '');
    var e = /([\d.]+)억/.exec(s), m = /([\d,]+)만/.exec(s);
    var n = 0;
    if (e) n += parseFloat(e[1]) * 100000000;
    if (m) n += parseInt(m[1].replace(/,/g, ''), 10) * 10000;
    return n;
  }
  function safetyBands() {
    var host = $('smComplexes');
    if (!host || !live(host)) return;
    var cards = $$('.sm-comp-card', host);
    if (!cards.length) return;
    var ours = eokToWon(($('smKpiSg5Price') || {}).textContent || '');
    if (!ours) return;
    var vals = cards.map(function (c) {
      var p = c.querySelector('.sm-comp-price');
      var t = p ? String(p.textContent || '').split('Δ')[0] : '';
      return eokToWon(t);
    });
    var all = vals.concat([ours]).filter(function (v) { return v > 0; });
    if (!all.length) return;
    var min = Math.min.apply(null, all), max = Math.max.apply(null, all);
    var pad = (max - min) * 0.18 || 50000000;
    min -= pad; max += pad;
    var span = max - min || 1;
    var pos = function (v) { return clamp((v - min) / span * 100, 2, 98); };

    cards.forEach(function (c, i) {
      var v = vals[i];
      var band = c.querySelector('.sg5-sm-band');
      if (!band) {
        band = el('div', 'sg5-sm-band');
        band.innerHTML = '<span class="trk"></span><span class="cap l">' + (min / 100000000).toFixed(1) + '억</span><span class="cap r">' + (max / 100000000).toFixed(1) + '억</span>' +
          '<span class="tick" style="left:50%"></span><i class="ours"></i><i class="theirs"></i>';
        c.appendChild(band);
      }
      var o = band.querySelector('.ours'), t = band.querySelector('.theirs');
      if (o) o.style.left = pos(ours) + '%';
      if (t) { t.style.left = pos(v) + '%'; t.style.display = v ? '' : 'none'; }
      band.querySelector('.cap.l').textContent = (min / 100000000).toFixed(1) + '억';
      band.querySelector('.cap.r').textContent = (max / 100000000).toFixed(1) + '억';

      /* Δ 칩 — 대장 단지 − 우리 분양가 */
      var p = c.querySelector('.sm-comp-price');
      if (p && v) {
        var d = v - ours;
        var chip = p.querySelector('.sg5-sm-delta');
        if (!chip) { chip = el('span', 'sg5-sm-delta'); p.appendChild(chip); }
        chip.className = 'sg5-sm-delta' + (d < 0 ? ' down' : '');
        chip.textContent = (d >= 0 ? '+ ' : '− ') + (Math.abs(d) / 100000000).toFixed(1) + '억';
        chip.title = '우리 84타입 분양가 대비';
      }
    });

    var box = $('smComplexes');
    if (box && !$('sg5SmLegend')) {
      var lg = el('p', 'sg5-sm-legend');
      lg.id = 'sg5SmLegend';
      lg.innerHTML = '<span><i></i>우리 구역 분양가</span><span><i class="g"></i>비교 단지 시세</span>';
      box.parentNode.insertBefore(lg, box.nextSibling);
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑥ #18 설정 — 컬러 스퀘어 아이콘 색 배정
     ═══════════════════════════════════════════════════════════════════════ */
  var SET_COLORS = ['#0A84FF', '#30A94E', '#FF9500', '#FF3B30', '#5E5CE6', '#00A3A3', '#8E8E93', '#AF52DE'];
  function settingsInset() {
    if (off('settings')) return;
    var bd = $('sg5SettingsBackdrop');
    if (!bd || !bd.classList.contains('is-open')) return;
    $$('.sg5-set-sec', bd).forEach(function (sec, si) {
      $$('.sg5-set-row', sec).forEach(function (row, ri) {
        var ic = row.querySelector('.sg5-set-ic');
        if (ic && !ic.getAttribute('data-c')) {
          ic.setAttribute('data-c', '1');
          ic.style.setProperty('--sic', SET_COLORS[(si * 2 + ri) % SET_COLORS.length]);
        }
      });
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑦ #22/#23 헤더 — a120 히어로와 MY BOX 알약이 겹치지 않게
     ═══════════════════════════════════════════════════════════════════════ */
  function headerGuard() {
    var cap = $('sg5StickyKpiCapsule') || D.querySelector('.f231-cap');
    var on = !!(cap && cap.classList && cap.classList.contains('is-on'));
    D.body.classList.toggle('sg5-has-cap', on);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑧ #25 가 버튼 → 설정·Aa 글자 크기 메뉴로
     ═══════════════════════════════════════════════════════════════════════ */
  function zToggle() {
    var src = D.querySelector('[data-zbtn]');
    if (src) { src.click(); return; }
    var tap = window.SG5BigHand && window.SG5BigHand.toggle;
    if (typeof tap === 'function') { tap(); return; }
    if (typeof window.sg5ZTapToggle === 'function') window.sg5ZTapToggle();
  }
  function aaMenu() {
    if (off('aa')) return;
    var menu = $('rvFsMenu');
    if (menu && !menu.querySelector('.sg5-aa-item')) {
      var sep = el('div', 'sg5-aa-sep');
      var b = el('button', 'sg5-aa-item');
      b.type = 'button';
      b.setAttribute('role', 'menuitemcheckbox');
      b.setAttribute('aria-checked', 'false');
      b.innerHTML = '<span>숫자 꾹 눌러 크게</span><i aria-hidden="true"></i>';
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        var on = !b.classList.contains('is-on');
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-checked', on ? 'true' : 'false');
        zToggle();
      });
      menu.appendChild(sep);
      menu.appendChild(b);
    }
    /* 설정 화면 — 글자 크기 줄 아래에 같은 스위치 한 줄 */
    var setIn = D.querySelector('#sg5SettingsBackdrop .sg5-set-in');
    if (setIn && !$('sg5SetZTap')) {
      var pills = $('sg5SetFsPills');
      var row = pills ? pills.closest('.sg5-set-row') : null;
      if (row) {
        var nr = el('button', 'sg5-set-row');
        nr.type = 'button';
        nr.id = 'sg5SetZTap';
        nr.innerHTML = '<svg class="sg5-set-ic"><use href="#i-ruler"></use></svg><span class="sg5-set-row-t">숫자를 눌러 크게 보기<span class="sg5-set-sub">표·계산기의 숫자를 길게 눌러 확대</span></span><span class="sg5-switch" id="sg5SetZTapSwitch"></span>';
        nr.querySelector('.sg5-set-ic').style.setProperty('--sic', '#5E5CE6');
        row.parentNode.insertBefore(nr, row.nextSibling);
        nr.addEventListener('click', function () {
          nr.classList.toggle('is-on');
          var sw = $('sg5SetZTapSwitch');
          if (sw) sw.classList.toggle('is-on', nr.classList.contains('is-on'));
          zToggle();
        });
      }
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑨ #29 모달 2겹 — 새 시트가 열리면 뒤에 열린 시트를 닫는다
     ═══════════════════════════════════════════════════════════════════════ */
  var SHEETS = ['sg5SettingsBackdrop', 'sg5AuthModal', 'sg5MyPageModal', 'ownApplyModal', 'sg5NoticeModal', 'sg5InstallGuide', 'rvShareSheet', 'attModal'];
  function modalStack() {
    if (off('modal')) return;
    SHEETS.forEach(function (id) {
      var m = $(id);
      if (!m || m.__v304obs) return;
      m.__v304obs = 1;
      var mo = new MutationObserver(function () {
        var open = m.classList.contains('is-open') || (m.hasAttribute('hidden') && !m.hidden && id !== 'rvShareSheet');
        if (!open) return;
        SHEETS.forEach(function (o) {
          if (o === id) return;
          var x = $(o);
          if (!x) return;
          var isOpen = x.classList.contains('is-open') || (x.hasAttribute('hidden') && !x.hidden && o !== 'rvShareSheet');
          if (!isOpen) return;
          /* 로그인은 설정의 하위 화면 — 설정만 닫고, 다른 시트는 모두 닫는다 */
          x.classList.remove('is-open');
          if (x.hasAttribute('hidden')) x.hidden = true;
          D.body.classList.remove('sg5-modal-open');
        });
      });
      mo.observe(m, { attributes: true, attributeFilter: ['class', 'hidden'] });
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑩ #30 사주 — 생년월일을 날짜 휠(년·월·일)로
     ═══════════════════════════════════════════════════════════════════════ */
  function fortuneForm() {
    var sec = $('fortune');
    if (!sec || !live(sec)) return;
    var birth = $('myeBirth');
    var box = sec.querySelector('.ft1-datebox');
    if (!birth || !box || box.querySelector('.ft1-datewheels')) return;

    var wrap = el('div', 'ft1-datewheels');
    function mk(cls, label, unit) {
      var w = el('div', 'ft1-selwrap' + (cls ? ' ' + cls : ''));
      var s = D.createElement('select');
      s.setAttribute('aria-label', label);
      w.appendChild(s);
      var chev = D.createElementNS('http://www.w3.org/2000/svg', 'svg');
      chev.setAttribute('class', 'ft1-chev');
      chev.setAttribute('viewBox', '0 0 24 24');
      chev.innerHTML = '<path d="M6 9.5l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>';
      w.appendChild(chev);
      if (unit) { var u = el('span', 'ft1-wu'); u.textContent = unit; }
      return { w: w, s: s };
    }
    var y = mk('w-y', '출생 연도'), m = mk('', '출생 월'), d = mk('', '출생 일');
    [y, m, d].forEach(function (o) { wrap.appendChild(o.w); });

    var nowY = new Date().getFullYear();
    var oy = '<option value="">년</option>';
    for (var yy = nowY; yy >= 1920; yy--) oy += '<option value="' + yy + '">' + yy + '년</option>';
    y.s.innerHTML = oy;
    var om = '<option value="">월</option>';
    for (var mm = 1; mm <= 12; mm++) om += '<option value="' + pad2(mm) + '">' + mm + '월</option>';
    m.s.innerHTML = om;

    function fillDays(sel) {
      var yv = Number(y.s.value) || 2000, mv = Number(m.s.value) || 1;
      var len = new Date(yv, mv, 0).getDate();
      var cur = sel || d.s.value;
      var html = '<option value="">일</option>';
      for (var i = 1; i <= len; i++) html += '<option value="' + pad2(i) + '">' + i + '일</option>';
      d.s.innerHTML = html;
      if (cur && Number(cur) <= len) d.s.value = cur;
      sync();
    }
    function sync() {
      var v = '';
      if (y.s.value && m.s.value && d.s.value) v = y.s.value + m.s.value + d.s.value;
      if (birth.value !== v) {
        birth.value = v;
        birth.dispatchEvent(new Event('input', { bubbles: true }));
      }
      /* 기존 폼이 읽는 힌트 문구도 함께 갱신 */
      var echo = $('ftEcho');
      if (echo && v) echo.textContent = Number(y.s.value) + '년 ' + Number(m.s.value) + '월 ' + Number(d.s.value) + '일';
    }
    y.s.addEventListener('change', function () { fillDays(); });
    m.s.addEventListener('change', function () { fillDays(); });
    d.s.addEventListener('change', sync);

    /* 기존 8자리 입력은 값 보관용으로만 남기고 화면에서는 감춘다 */
    birth.classList.add('sg5-date-hidden');
    birth.setAttribute('tabindex', '-1');
    birth.setAttribute('aria-hidden', 'true');
    box.appendChild(wrap);
    fillDays();

    var rq = sec.querySelector('.ft1-rq');
    if (rq) rq.textContent = '년 · 월 · 일';
    var echoEl = $('ftEcho');
    if (echoEl) {
      if (!echoEl.textContent.trim() || /8자리/.test(echoEl.textContent)) echoEl.textContent = '년·월·일을 고르면 바로 볼 수 있어요';
      echoEl.setAttribute('data-sg5def', '1');
    }

    /* 이미 값이 있으면 휠에 되살린다 */
    if (birth.value && birth.value.length === 8) {
      y.s.value = birth.value.slice(0, 4);
      m.s.value = birth.value.slice(4, 6);
      fillDays(birth.value.slice(6, 8));
      d.s.value = birth.value.slice(6, 8);
    }
    sync();
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑪ #31 계산기 — 입력 + 스테퍼 + 프리셋 3칩
     ═══════════════════════════════════════════════════════════════════════ */
  function stepper(host, opts) {
    var box = el('div', 'sg5-step');
    box.innerHTML = '<button type="button" data-d="-1" aria-label="' + opts.down + '">−</button><button type="button" data-d="1" aria-label="' + opts.up + '">＋</button>';
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-d]');
      if (!b) return;
      opts.step(Number(b.getAttribute('data-d')));
    });
    host.appendChild(box);
    return box;
  }
  function calcControls() {
    /* DSR 잔금대출 금액 */
    var row = D.querySelector('#loanDsrCalc .dsr-input-row');
    var amt = $('dsrAmount');
    if (row && amt && !row.querySelector('.sg5-step')) {
      stepper(row, {
        down: '금액 1,000만 원 줄이기', up: '금액 1,000만 원 늘리기',
        step: function (dir) {
          var cur = parseInt(String(amt.value).replace(/[^0-9]/g, ''), 10) || 0;
          var next = clamp(cur + dir * 1000, 0, 200000);
          amt.value = next.toLocaleString('ko-KR');
          amt.dispatchEvent(new Event('input', { bubbles: true }));
          amt.dispatchEvent(new Event('blur', { bubbles: true }));
        }
      });
    }

    /* 이주비 기간 — 3칩 + 스테퍼(±6개월) */
    var mchips = $('mlcMonthChips');
    var mrange = $('mlcMonthsRange');
    /* v354 — 예전 가드는 '지금 부모'만 봐서, 한 번 감싼 뒤에도 다시 감쌌다
       (훑기가 돌 때마다 .mlc-stepline 이 한 겹씩 더 — 실측 10겹). 자기 자신을 기준으로 본다. */
    if (mchips && mrange && !(mchips.closest && mchips.closest('.mlc-stepline'))) {
      var line = el('div', 'mlc-stepline');
      mchips.parentNode.insertBefore(line, mchips.nextSibling);
      line.appendChild(mchips);
      stepper(line, {
        down: '이주 기간 6개월 줄이기', up: '이주 기간 6개월 늘리기',
        step: function (dir) {
          var v = clamp((Number(mrange.value) || 30) + dir * 6, 12, 72);
          mrange.value = v;
          mrange.dispatchEvent(new Event('input', { bubbles: true }));
          var on = null;
          $$('button', mchips).forEach(function (b) { if (Number(b.getAttribute('data-months')) === v) on = b; });
          $$('button', mchips).forEach(function (b) { b.classList.toggle('on', b === on); });
        }
      });
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑫ #32 44pt 히트 영역 — 단독 컨트롤만 (밀집 칩은 그대로)
     ═══════════════════════════════════════════════════════════════════════ */
  var HIT_SEL = [
    '.att-badge', '.ios-desc-more', '.sky-band-btn', '.np-date>button', '.sg5-ps-pager button',
    '.sg5-rail-next', '.sg5-more-btn', '.ap-link', '.v4-po-check', '.sg5-poll-n',
    '.sg5-set-chev', '.rv-sheet-x', '.att-close', '.att-zoom-x', '.sg5-auth-x', '.v220-x',
    '.sm-comp-price', '.sg5-sm-delta', '.sg5-heat-legend i'
  ].join(',');
  var hitScope = null;
  function hitSel() {
    if (hitScope) return hitScope;
    var parts = HIT_SEL.split(',');
    var a = [], b = [];
    for (var i = 0; i < parts.length; i++) {
      var s = parts[i].trim();
      if (!s) continue;
      a.push('.rv-pane.is-active ' + s);
      b.push('#sg5SettingsBackdrop.is-open ' + s);
    }
    hitScope = a.join(',') + ',' + b.join(',');
    return hitScope;
  }
  function hitFix() {
    if (off('hit')) return 0;
    /* v332 — 활성 팬의 '모든 자손'을 훑은 뒤 matches 로 거르던 것을, 처음부터
       히트 대상 선택자로 바로 찾는다(12,000노드 화면에서 674ms → 몇 ms). */
    var panes;
    try { panes = D.querySelectorAll(hitSel()); } catch (e) { panes = D.querySelectorAll('.rv-pane.is-active *, #sg5SettingsBackdrop.is-open *'); }
    var n = 0;
    for (var i = 0; i < panes.length; i++) {
      var e = panes[i];
      if (e.matches && !e.matches(HIT_SEL)) continue;
      if (e.classList.contains('sg5-hit')) continue;
      var r = e.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      if (r.width >= 44 && r.height >= 44) continue;
      if (r.width < 18) continue;
      e.classList.add('sg5-hit');
      n++;
    }
    return n;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑬ #36 탭바 최소화 — 스크롤 다운 시 아이콘 캡슐로
     ═══════════════════════════════════════════════════════════════════════ */
  var tbLast = 0, tbAccum = 0, tbRaf = 0;
  function tabbarMin() {
    if (RM) return;
    var y = window.pageYOffset || 0;
    var dy = y - tbLast;
    tbLast = y;
    if (y < 60) { tbAccum = 0; D.body.classList.remove('sg5-tb-min'); return; }
    if (Math.abs(dy) < 2) return;
    if (dy > 0) {
      tbAccum += dy;
      if (tbAccum > 72) D.body.classList.add('sg5-tb-min');
    } else {
      tbAccum -= Math.abs(dy) * 2;
      if (tbAccum < 12) D.body.classList.remove('sg5-tb-min');
    }
  }
  function onScroll() {
    if (tbRaf) return;
    tbRaf = requestAnimationFrame(function () { tbRaf = 0; tabbarMin(); });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑭ #38 차트 터치 스크러빙 — 룰러 + 유리 툴팁
     ═══════════════════════════════════════════════════════════════════════ */
  function scrubbable(host, segs, tipFor, opts) {
    if (!host || !segs.length || host.getAttribute('data-v304scrub') === '1') return;
    host.setAttribute('data-v304scrub', '1');
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    var ruler = el('div', 'sg5-scrub');
    var tip = el('div', 'sg5-tip');
    host.appendChild(ruler); host.appendChild(tip);
    var pinnedAt = 0;
    function nearest(x) {
      var best = null, bd = 1e9;
      segs.forEach(function (s) {
        var r = s.getBoundingClientRect();
        var d = Math.abs((r.left + r.width / 2) - x);
        if (d < bd) { bd = d; best = s; }
      });
      return best;
    }
    function show(x) {
      var s = nearest(x);
      if (!s) return;
      var hr = host.getBoundingClientRect();
      var br = s.getBoundingClientRect();
      var cx = br.left - hr.left + br.width / 2;
      ruler.style.left = cx + 'px';
      ruler.classList.add('on');
      var html = tipFor(s);
      if (!html) return;
      tip.innerHTML = html;
      var tw = tip.offsetWidth || 90;
      tip.style.left = clamp(cx, tw / 2 + 2, hr.width - tw / 2 - 2) + 'px';
      tip.style.top = (br.top - hr.top - 8) + 'px';
      tip.classList.add('on');
      if (opts && opts.dim) {
        segs.forEach(function (o) { o.classList.toggle('sg5-seg-dim', o !== s); });
        host.classList.add('sg5-dim');
      }
    }
    function hide() {
      ruler.classList.remove('on');
      tip.classList.remove('on');
      segs.forEach(function (o) { o.classList.remove('sg5-seg-dim'); });
      host.classList.remove('sg5-dim');
    }
    host.addEventListener('pointerdown', function (e) {
      pinnedAt = Date.now();
      show(e.clientX);
      e.stopPropagation();
    });
    host.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse' && !e.buttons) return;
      show(e.clientX);
    });
    host.addEventListener('pointerup', function () { pinnedAt = Date.now(); setTimeout(function () { if (Date.now() - pinnedAt >= 900) hide(); }, 900); });
    host.addEventListener('pointercancel', hide);
    host.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !e.buttons) hide(); });
  }
  function chartScrub() {
    /* #bigdata — 기존 v219 알약을 그대로 쓰고, 손가락 드래그로도 따라오게 */
    $$('#bigdata .bd-chart').forEach(function (chart) {
      if (chart.getAttribute('data-v304drag') === '1') return;
      chart.setAttribute('data-v304drag', '1');
      var drag = false;
      function put(e) {
        var cols = $$('.bd-col', chart);
        var hit = null, bd = 1e9;
        cols.forEach(function (c) {
          var r = c.getBoundingClientRect();
          var d = Math.abs((r.left + r.width / 2) - e.clientX);
          if (d < bd) { bd = d; hit = c; }
        });
        if (!hit) return;
        hit.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse', clientX: e.clientX, clientY: e.clientY }));
      }
      chart.addEventListener('pointerdown', function (e) { drag = true; put(e); }, { passive: true });
      chart.addEventListener('pointermove', function (e) {
        if (!drag && e.pointerType !== 'mouse') return;
        put(e);
      }, { passive: true });
      chart.addEventListener('pointerup', function () {
        drag = false;
        chart.dispatchEvent(new PointerEvent('pointerleave', { bubbles: true, pointerType: 'mouse' }));
      }, { passive: true });
      chart.addEventListener('pointercancel', function () {
        drag = false;
        chart.dispatchEvent(new PointerEvent('pointerleave', { bubbles: true, pointerType: 'mouse' }));
      }, { passive: true });
    });

    /* #design 평형 스택 */
    var mix = D.querySelector('#design .ig2-mix-bar');
    if (mix && live(mix)) {
      var seg = $$(':scope > i', mix);
      scrubbable(mix, seg, function (s) {
        var t = (s.getAttribute('aria-label') || '');
        var pct = (s.textContent || '').trim();
        var d = s.getAttribute('data-ig2lbl') || '';
        return d + ' <b>' + pct + '</b>';
      });
    }

    /* #busanPreSaleCal 스택 */
    var psb = D.querySelector('#sg5PreSaleSum .ig-stack-bar');
    if (psb && live(psb)) {
      var lbl = { live: '청약 중·대기', plan: '분양 예정', done: '분양완료' };
      scrubbable(psb, $$(':scope > i', psb), function (s) {
        var k = s.classList.contains('live') ? 'live' : s.classList.contains('plan') ? 'plan' : 'done';
        var t = (s.textContent || '').trim() || '';
        return lbl[k] + ' <b>' + t + '</b>';
      }, { dim: true });
    }

    /* #busanRdev 단계별 추진 구역 막대 */
    var secR = $('busanRdev');
    var barsBox = null;
    if (secR) {
      var charts = $$('.bx-chart', secR);
      barsBox = charts[1] || null;
    }
    if (barsBox && live(barsBox) && !barsBox.getAttribute('data-v304scrub')) {
      var rows = $$('.bx-bar-row', barsBox);
      scrubbable(barsBox, rows, function (r) {
        var l = r.querySelector('.bx-bar-l'), v = r.querySelector('.bx-bar-v');
        return esc(l ? l.textContent : '') + ' <b>' + (v ? v.textContent : '') + '곳</b>';
      }, { dim: true });
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑮ #39 슬라이더 — thumb 위 유리 말풍선 + 채움
     ═══════════════════════════════════════════════════════════════════════ */
  function unitFor(input) {
    if (input.hasAttribute('data-unit')) return input.getAttribute('data-unit');
    var id = (input.id || '').toLowerCase();
    if (/rate|ltv/.test(id)) return '%';
    if (/month/.test(id)) return '개월';
    if (/amount|asset|prem|loan|income|other|living|deposit/.test(id)) return '만원';
    var aria = input.getAttribute('aria-label') || '';
    if (/만\s*원/.test(aria)) return '만원';
    if (/%/.test(aria)) return '%';
    if (/개월/.test(aria)) return '개월';
    if (/억/.test(aria)) return '억';
    return '';
  }
  function valText(input) {
    var v = Number(input.value);
    if (!isFinite(v)) return String(input.value);
    var u = unitFor(input);
    if (u === '만원') {
      if (v >= 10000) {
        var eok = Math.floor(v / 10000), man = Math.round(v % 10000);
        return eok + '억' + (man ? ' ' + man.toLocaleString('ko-KR') + '만' : '');
      }
      return v.toLocaleString('ko-KR') + '만';
    }
    if (u === '%') return (Math.round(v * 10) / 10).toString().replace(/\.0$/, '') + '%';
    if (u === '개월') return v + '개월';
    return v.toLocaleString('ko-KR') + u;
  }
  function bindRange(input) {
    if (!input || input.getAttribute('data-v304rng') === '1') return;
    input.setAttribute('data-v304rng', '1');
    input.classList.add('sg5-rng-filled');
    var host = input.parentNode;
    if (!host || host.querySelector('.sg5-rng-tip')) return;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    var tip = el('div', 'sg5-rng-tip');
    host.appendChild(tip);
    function pct() {
      var min = Number(input.min || 0), max = Number(input.max || 100);
      var v = Number(input.value || 0);
      return max > min ? clamp((v - min) / (max - min) * 100, 0, 100) : 0;
    }
    function place() {
      var p = pct();
      input.style.setProperty('--p', p.toFixed(2) + '%');
      var w = input.offsetWidth, x = input.offsetLeft + w * p / 100;
      tip.style.left = clamp(x, 34, w - 34) + 'px';
      tip.style.top = (input.offsetTop - 6) + 'px';
      tip.textContent = valText(input);
    }
    var hideT = 0;
    function show() {
      clearTimeout(hideT);
      place();
      tip.classList.add('on');
    }
    function hide() {
      clearTimeout(hideT);
      hideT = setTimeout(function () { tip.classList.remove('on'); }, 140);
    }
    input.addEventListener('pointerdown', show);
    input.addEventListener('input', place);
    input.addEventListener('focus', show);
    input.addEventListener('blur', hide);
    D.addEventListener('pointerup', function () { if (tip.classList.contains('on')) hide(); }, { passive: true });
    place();
  }
  function sliderFix() {
    $$('body input[type="range"]').forEach(bindRange);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑯ #40 가로 레일 — 끝 24px 페이드 + › 원형 버튼
     ═══════════════════════════════════════════════════════════════════════ */
  var RAIL_SEL = '.zc-chips, #sg5PreSaleChips, #bxChipsG, #bxChipsS, .cch-rail, .um-rail';
  var RAIL_NOBTN = { bxChipsG: 1, bxChipsS: 1 };
  /* 레일을 감싸지 않는다 — 다른 모듈(a120-nav·ice-rail)이 붙인 컨트롤의 위치가 틀어지기 때문.
     스크롤 컨테이너 자체에 페이드만 주고, 컨트롤이 없는 곳에만 › 를 붙인다. */
  function railDecorate(box) {
    if (!box || !live(box) || box.getAttribute('data-v304rail') === '1') return null;
    box.setAttribute('data-v304rail', '1');
    box.classList.add('sg5-rail');
    var p = box.parentNode;
    if (!p) return null;
    var hasNav = !!p.querySelector('.a120-nav, .ice-nav, .v250-railnav') || !!RAIL_NOBTN[box.id] || p.tagName === 'SECTION';
    var btn = null;
    if (!hasNav) {
      if (getComputedStyle(p).position === 'static') p.style.position = 'relative';
      p.classList.add('sg5-rail-host');
      btn = el('button', 'sg5-rail-next', '›');
      btn.type = 'button';
      btn.setAttribute('aria-label', '더 보기');
      p.appendChild(btn);
      btn.addEventListener('click', function () {
        box.scrollBy({ left: Math.round(box.clientWidth * 0.8), behavior: RM ? 'auto' : 'smooth' });
      });
    }
    function upd() {
      var more = box.scrollWidth - box.clientWidth - box.scrollLeft;
      box.classList.toggle('sg5-rail-fade', more > 8);
      if (!hasNav && p.classList.contains('sg5-rail-host')) {
        p.classList.toggle('sg5-rail-more', more > 8);
        p.classList.toggle('sg5-rail-end', more <= 8);
      }
    }
    box.addEventListener('scroll', upd, { passive: true });
    p.__v304upd = upd;
    setTimeout(upd, 60);
    setTimeout(upd, 600);
    setTimeout(upd, 1800);
    return p;
  }
  function railFix() {
    $$(RAIL_SEL).forEach(railDecorate);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑰ 평형 구성 범례 라벨 보강 (#9)
     ═══════════════════════════════════════════════════════════════════════ */
  function mixLabels() {
    var mix = D.querySelector('#design .ig2-mix-bar');
    if (!mix) return;
    var segs = $$(':scope > i', mix);
    var names = ['소형 59', '중소형 84', '중대형 95~127', '임대 39'];
    segs.forEach(function (s, i) { if (!s.getAttribute('data-ig2lbl')) s.setAttribute('data-ig2lbl', names[i] || ''); });
    /* 범례 순서를 램프 순서(진함→연함)로 맞춘다 */
    var lg = D.querySelector('#design .ig2-mix-legend');
    if (lg && lg.getAttribute('data-v304') !== '1') {
      lg.setAttribute('data-v304', '1');
      var items = $$('.ig2-mix-it', lg);
      items.forEach(function (b) {
        var ic = b.querySelector('i');
        if (ic) { var m = ic.className.match(/m\d/); if (m) b.setAttribute('data-m', m[0]); }
      });
      items.sort(function (a, b) { return (a.getAttribute('data-m') || '').localeCompare(b.getAttribute('data-m') || ''); });
      items.forEach(function (b) { lg.appendChild(b); });
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑱ 부트
     ═══════════════════════════════════════════════════════════════════════ */
  /* v354 — 같은 화면·같은 DOM 이면 다시 훑지 않는다(탭 클릭·관찰자·5초 폴링이
     겹쳐 같은 12,000노드를 몇 번씩 재던 것). 활성 화면이 바뀌거나 노드 수가 달라졌을 때만. */
  var lastSig = '';
  function domSig() {
    var p = D.querySelector('.rv-pane.is-active');
    if (!p) return '';
    return p.id + ':' + p.getElementsByTagName('*').length;
  }
  function runAll(force) {
    /* v328·v354 — 전환 중에는 미룬다. 라이브 trace: 세그먼트 한 번에 이 함수가 208ms(1배속)를
       화면이 바뀌는 순간에 썼다(클릭 320ms 뒤). 창이 닫힌 뒤로 미루고, 항목은
       프레임 사이로 나눠서 돌린다. */
    if (window.SG5Sched && window.SG5Sched.busy()) { window.SG5Sched.after('v304run', function () { runAll(force); }); return; }
    var sg = domSig();
    if (!force && sg && sg === lastSig) return;
    lastSig = sg;
    var tasks = [
      function () { safe('bxChips', bxDressChips); },
      function () { safe('bxDist', bxDist); },
      function () { safe('psLabels', psLabels); },
      function () { safe('a120c', a120Counter); },
      function () { safe('pager', pagerToCounter); },
      function () { safe('attHeat', attendanceHeat); },
      function () { safe('attRings', attRings); },
      function () { safe('safety', safetyBands); },
      function () { safe('settings', settingsInset); },
      function () { safe('header', headerGuard); },
      function () { safe('aa', aaMenu); },
      function () { safe('modal', modalStack); },
      function () { safe('fortune', fortuneForm); },
      function () { safe('calc', calcControls); },
      function () { safe('hit', hitFix); },
      function () { safe('scrub', chartScrub); },
      function () { safe('slider', sliderFix); },
      function () { safe('rail', railFix); },
      function () { safe('mix', mixLabels); }
    ];
    if (window.SG5Sched && window.SG5Sched.sweep) { window.SG5Sched.sweep('v304run', tasks); return; }
    if (window.SG5V328 && window.SG5V328.sweep) { window.SG5V328.sweep('v304run', tasks); return; }
    tasks.forEach(function (f) { f(); });
  }

  function boot() {
    injectCss();
    runAll();
    setTimeout(runAll, 600);
    setTimeout(runAll, 1600);
    setTimeout(runAll, 3600);
    setTimeout(runAll, 7000);

    window.addEventListener('scroll', onScroll, { passive: true });

    /* 탭·세부탭이 바뀌면 다시 (패널이 그때 DOM에 붙는다) — 창이 닫힌 뒤 한 번 */
    new MutationObserver(function () {
      lastSig = '';
      if (window.SG5Sched && window.SG5Sched.after('v304run', runAll, 120)) return;
      setTimeout(function () { runAll(true); }, 220);
    }).observe(D.body, { attributes: true, attributeFilter: ['data-rv-tab'] });

    D.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('.rv-tab,.rv-subtab,[data-subtab],[data-nav-action]') : null;
      if (!t) return;
      lastSig = '';
      if (window.SG5Sched && window.SG5Sched.after('v304run', runAll, 160)) return;
      setTimeout(function () { runAll(true); }, 360);
    }, { passive: true, capture: true });

    /* v354 — 화면 안 자식이 바뀔 때마다 300ms 타이머를 새로 걸던 것.
       붙는 중(지연 마운트·카드 갱신)에는 조용히 있다가, 멎은 뒤 한 번만. */
    var panes = $('rvPanes');
    if (panes) {
      var t = 0;
      new MutationObserver(function () {
        lastSig = '';
        if (window.SG5Sched && window.SG5Sched.after('v304run', runAll, 280)) return;
        clearTimeout(t);
        t = setTimeout(function () { runAll(true); }, 500);
      }).observe(panes, { childList: true, subtree: true });
    }

    /* MY BOX 알약 표시 여부 */
    var cap = $('sg5StickyKpiCapsule') || D.querySelector('.f231-cap');
    if (cap) new MutationObserver(headerGuard).observe(cap, { attributes: true, attributeFilter: ['class'] });

    /* 분양 캘린더 필터 → 스택 라벨 다시 (내가 쓴 style 은 보지 않는다 — 무한 반복 방지) */
    var sumEl = $('sg5PreSaleSum');
    if (sumEl) {
      var psT = 0;
      new MutationObserver(function () {
        clearTimeout(psT);
        psT = setTimeout(function () { safe('ps', psLabels); }, 140);
      }).observe(sumEl, { childList: true, subtree: true, characterData: true });
    }

    /* 글씨 크기·테마가 바뀌면 막대 폭을 다시 나눈다(글씨가 커져도 막대 안에 남게) */
    new MutationObserver(function () {
      setTimeout(function () { safe('ps', psLabels); }, 80);
    }).observe(D.documentElement, { attributes: true, attributeFilter: ['data-sg5-fs', 'data-theme'] });

    /* 설정 모달이 열릴 때마다 아이콘 색 */
    var setBd = $('sg5SettingsBackdrop');
    if (setBd) new MutationObserver(function () { if (setBd.classList.contains('is-open')) setTimeout(function () { settingsInset(); aaMenu(); }, 40); }).observe(setBd, { attributes: true, attributeFilter: ['class'] });

    /* 슬라이더가 늦게 그려지는 카드 */
    setInterval(function () { safe('slider', sliderFix); safe('hit', hitFix); }, 5000);

    window.addEventListener('resize', function () {
      safe('ps', psLabels);
      $$('.sg5-rail').forEach(function (b) { var p = b.parentNode; if (p && p.__v304upd) p.__v304upd(); });
      safe('sliders', function () { $$('input[type="range"]').forEach(function (i) { if (i.__v304rng) i.dispatchEvent(new Event('input')); }); });
    }, { passive: true });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
