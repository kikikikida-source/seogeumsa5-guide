/* ═══════════════════════════════════════════════════════════════════════════
   v302 · iOS 1차 고도화 — 라이브 흠결 15건(A~O) + 핵심 13건
   ───────────────────────────────────────────────────────────────────────────
   · 기존 모듈은 건드리지 않고, 화면이 그려진 뒤 DOM 을 다듬는 방식(비파괴).
   · 금지: 숫자 카운트업 · 진동(haptic/vibrate) 없음.
   · 1) 다크 신문 색 토큰(A·26) 2) 큰 제목 클립·스크롤 엣지(B·37)
     3) 헤더 탭 라벨·전구 겹침(C) 4) 눈송이 뒤로(D·27) 5) MY BOX 알약 1줄(E·24)
     6) 모달 2겹(F) 7) 숫자-단위 붙임(G·H·21) 8) 핵심 수치 6칸 차별화(1·I)
     9) 투표 0%(J) 10) 보관함 용량 명확화(K) 11) ＋비교 대비(L) 12) 가 버튼(M)
     13) 1분 브리핑 자동 노출 제어(N) 14) 신문 공유 아이콘/날짜(O)
     15) 8단계 링 하나(2) 16) 물량 공급률 꺾은선(3) 17) 시세 바(4)
     18) 반경 5단(14) 19) 캡션 11px 하한(15) 20) 세그먼트 통일+슬라이딩(16·35)
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v302) return;
  window.__sg5v302 = 1;

  var D = document;
  function $(id) { return typeof id === 'string' && id.charAt(0) === '#' ? D.querySelector(id) : D.getElementById(id); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function safe(n, fn) { try { return fn(); } catch (e) { if (window.console && console.warn) console.warn('[v302] ' + n, e && e.message); } }
  function el(tag, cls, html) { var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ═══════════════════════════════════════════════════════════════════════
     ① CSS — 한 겹으로 덮는 디자인 토큰
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* ── 반경 5단 토큰 ─────────────────────────────────────────────── */
    'html:root body{--r-1:8px;--r-2:12px;--r-3:16px;--r-4:22px;--r-5:999px;}',

    /* ── 캡션 하한 11px · 보조 13px ─────────────────────────────────── */
    'html:root body .sg5-min11{font-size:11px !important;line-height:1.35 !important;letter-spacing:-.01em !important;font-variant-numeric:tabular-nums;}',

    /* ── 숫자-단위 붙임 ─────────────────────────────────────────────── */
    'html:root body .sg5-nowrap{white-space:nowrap;}',

    /* ── A·26 다크 신문 전용 색 토큰 ────────────────────────────────── */
    'html:root body #news{--np-ink:#F2F2F7;--np-sub:#A1A1A6;--np-band:rgba(255,255,255,.09);--np-line:rgba(255,255,255,.16);}',
    'html:not([data-theme="dark"]) body #news{--np-ink:#0F172A;--np-sub:#54657C;--np-band:#F1F5F9;--np-line:#CBD5E1;}',
    'html:root[data-theme="dark"] body #news .np-title,html:root[data-theme="dark"] body #news .np-wtemp{color:#F2F2F7 !important;}',
    'html:root[data-theme="dark"] body #news .np-wcond{color:#C7C7CC !important;}',
    'html:root[data-theme="dark"] body #news .np-date span,html:root[data-theme="dark"] body #news .np-date{color:#C7C7CC !important;}',
    'html:root[data-theme="dark"] body #news .np-subhead,html:root[data-theme="dark"] body #news .np-subhead>div{color:#E5E5EA !important;}',
    'html:root[data-theme="dark"] body #news .np-subhead b{color:#FFFFFF !important;}',
    'html:root[data-theme="dark"] body #news .np-cat-name{color:#F2F2F7 !important;}',
    'html:root[data-theme="dark"] body #news .np-cat,html:root[data-theme="dark"] body #news .np-cat-hd{background:var(--np-band) !important;border-color:var(--np-line) !important;}',
    'html:root[data-theme="dark"] body #news .np-papers{color:#A1A1A6 !important;}',
    'html:root[data-theme="dark"] body #news .np-rule,html:root[data-theme="dark"] body #news .np-hr{background:var(--np-line) !important;border-color:var(--np-line) !important;}',
    'html:root[data-theme="dark"] body #news .np-headline{color:#F2F2F7 !important;}',
    'html:root[data-theme="dark"] body #news .np-badge{background:rgba(255,255,255,.10) !important;color:#E5E5EA !important;}',
    'html:root[data-theme="dark"] body #news .np-wcard{background:rgba(255,255,255,.07) !important;border-color:rgba(255,255,255,.14) !important;}',

    /* ── O. 신문 공유 아이콘 · 날짜 줄 ──────────────────────────────── */
    /* v471 — 머리줄 아잍콘 3개를 44×44 로(버튼 간격 4px, 44px 히트가 서로 겹치지 않게) */
    'html:root body #news .np-date{display:flex !important;flex-wrap:nowrap !important;align-items:center !important;justify-content:flex-end !important;gap:4px !important;min-width:0;position:relative;z-index:3;}',
    'html:root body #news .np-date>button{flex:0 0 44px !important;width:44px !important;height:44px !important;}',
    'html:root body #news .np-date>span{flex:0 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums;}',
    'html:root body #news .np-masthead{row-gap:6px;}',

    /* ── C. 헤더 — 탭 라벨 캡슐, 불투명도, 장식 뒤로, 스크롤 엣지 ───── */
    'html:root body #rvHeader{z-index:80;overflow:visible !important;}',
    'html:root[data-theme] body #rvHeader{background:linear-gradient(180deg,#1778E2 0%,#1A8CF4 100%) !important;-webkit-backdrop-filter:blur(18px) saturate(160%) !important;backdrop-filter:blur(18px) saturate(160%) !important;}',
    'html:root[data-theme="dark"] body #rvHeader{background:linear-gradient(180deg,#094EA8 0%,#0C64C6 100%) !important;}',
    'html:root body #rvHeader .sg5-xmas-garland-wrap{z-index:0 !important;pointer-events:none;}',
    'html:root body #rvHeader .rv-head,html:root body #rvHeader .an-hd-l{position:relative;z-index:2;}',
    'html:root body #rvHeader .an-title{text-shadow:0 1px 3px rgba(4,30,60,.30);}',
    /* v471 — 상단 파란 페이드 막은 스크롤 시 글자를 뿌옇게 덮어 제거 */
    'html:root body .sg5-scrolledge{display:none !important;position:fixed;left:0;right:0;top:0;height:0;z-index:79;pointer-events:none;transition:opacity 240ms ease;background:linear-gradient(180deg,rgba(18,96,190,.15),rgba(18,96,190,0));opacity:0;}',
    'html:root[data-theme="dark"] body .sg5-scrolledge{background:linear-gradient(180deg,rgba(4,26,58,.55),rgba(4,26,58,0));}',
    'html:root body.ap-scrolled .sg5-scrolledge{opacity:1;}',
    /* 탭 라벨 — 제목 옆 인라인 대신 제목 아래 유리 캡슐 한 줄 */
    'html:root body #sg5V212Crumb{display:none;margin:0 0 0 8px !important;vertical-align:3px !important;font-size:11px !important;font-weight:700 !important;letter-spacing:.04em !important;color:#fff !important;background:rgba(255,255,255,.20);border:1px solid rgba(255,255,255,.34);padding:2px 9px;border-radius:999px;opacity:1 !important;transform:none !important;line-height:1.55;text-shadow:none;box-shadow:0 1px 3px rgba(4,30,60,.18);}',
    'html:root body.sg5-v302-nonhome #sg5V212Crumb{display:inline-block;}',
    'html:root body #rvHeader .sg5-auth-top-btn{position:relative;z-index:2;}',

    /* ── D·27 눈송이는 카드 뒤 · 여백에만 ────────────────────────────── */
    'html:root body #sg5XmasSnow{z-index:0 !important;opacity:.5;}',
    'html:root body .rv-app{position:relative;z-index:1;}',
    'html:root body .rv-tabbar{z-index:9000;}',

    /* ── E·24 MY BOX 알약 — 1줄·낮게, 섹션 머리와 겹치지 않게 ────────── */
    'html:root body .f231-cap{height:34px !important;padding:0 3px 0 10px !important;max-width:calc(100vw - 40px);}',
    'html:root body .f231-cap .f231-cap-v span{display:none !important;}',
    'html:root body .f231-cap .f231-cap-v b{font-size:.76rem !important;letter-spacing:-.02em;}',
    'html:root body .f231-cap .f231-cap-x{width:24px !important;height:24px !important;font-size:.72rem !important;}',
    'html:root body section[id],html:root body div[id].section{scroll-margin-top:58px;}',

    /* ── F. 모달 2겹 — 스크림 강화 ──────────────────────────────────── */
    'html:root body .sg5-auth-backdrop.is-open{background:rgba(8,18,34,.62) !important;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);}',

    /* ── 1·I. 핵심 수치 6칸 ─────────────────────────────────────────── */
    'html:root body #apNumbers .ap-card{display:flex;flex-direction:column;gap:6px;grid-template-rows:auto auto 1fr;position:relative;min-height:0 !important;}',
    'html:root body #apNumbers .ap-card-top{flex-wrap:nowrap !important;align-items:flex-start;}',
    'html:root body #apNumbers .ap-tag{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    'html:root body #apNumbers .ap-pill{flex:0 0 auto;white-space:nowrap;}',
    'html:root body #apNumbers .ap-num{margin-top:2px;line-height:1.1;}',
    'html:root body #apNumbers .ap-line{flex:1 1 auto;min-height:0;}',
    'html:root body #apNumbers .ap-link{display:none !important;}',
    'html:root body #apNumbers .ap-link.sg5-keep{display:inline-flex !important;font-size:.66rem;color:var(--ap-accent,#0A84FF) !important;}',
    'html:root body #apNumbers .ap-card::after{content:"›";position:absolute;bottom:8px;right:10px;font-size:15px;line-height:1;font-weight:700;color:var(--ap-dim-2,#A1A1A6);opacity:.55;}',
    'html:root body #apNumbers .ap-card{padding-right:14px !important;}',
    'html[data-sg5-fs] body #apNumbers .ap-rail.is-grid{grid-template-columns:1fr !important;}',
    'html[data-sg5-fs] body #apNumbers .ap-card{padding:14px 14px 12px !important;}',
    'html[data-sg5-fs] body #apNumbers .ap-num{font-size:1.6rem !important;}',
    'html[data-sg5-fs] body #apNumbers .ap-tag,html[data-sg5-fs] body #apNumbers .ap-pill{font-size:12px !important;}',
    'html:root body #apNumbers .ap-pill{max-width:52% !important;padding:2px 5px !important;overflow:hidden;text-overflow:ellipsis;}',
    'html:root body #apNumbers .ap-tag{letter-spacing:0 !important;}',

    /* 공통 시각화 */
    '.sg5-ap-viz{margin-top:2px;display:flex;flex-direction:column;gap:5px;}',
    '.sg5-ap-gauge{display:flex;gap:3px;height:6px;}',
    '.sg5-ap-gauge i{flex:1 1 0;border-radius:3px;background:rgba(120,120,128,.22);}',
    '.sg5-ap-gauge i.on{background:var(--ap-accent,#0A84FF);}',
    '.sg5-ap-viz .sg5-ap-cap{font-size:11px;line-height:1.35;color:var(--ap-dim,#8E8E93);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '.sg5-ap-range{position:relative;height:6px;border-radius:3px;background:linear-gradient(90deg,rgba(10,132,255,.18),rgba(10,132,255,.34));}',
    '.sg5-ap-range i{position:absolute;top:-3px;width:3px;height:12px;border-radius:2px;background:var(--ap-ink,#1D1D1F);box-shadow:0 0 0 2px rgba(255,255,255,.9);}',
    'html[data-theme="dark"] .sg5-ap-range i{box-shadow:0 0 0 2px rgba(20,28,42,.9);}',
    '.sg5-ap-range u{position:absolute;top:50%;width:2px;height:12px;transform:translateY(-50%);background:rgba(142,142,147,.85);text-decoration:none;}',
    '.sg5-ap-stack{display:flex;height:8px;border-radius:4px;overflow:hidden;background:rgba(120,120,128,.18);}',
    '.sg5-ap-stack i{height:100%;}',
    '.sg5-ap-deltas{display:flex;gap:4px;flex-wrap:wrap;}',
    '.sg5-ap-delta{display:inline-flex;align-items:center;height:17px;padding:0 6px;border-radius:999px;font-size:11px;font-weight:800;letter-spacing:-.02em;background:rgba(52,199,89,.14);color:#0B7A45;}',
    '.sg5-ap-delta.down{background:rgba(255,59,48,.13);color:#C4271F;}',
    'html[data-theme="dark"] .sg5-ap-delta{background:rgba(52,199,89,.18);color:#6EE787;}',
    'html[data-theme="dark"] .sg5-ap-delta.down{background:rgba(255,69,58,.18);color:#FF8A80;}',
    '.sg5-ap-arc{position:relative;width:46px;height:46px;flex:0 0 46px;}',
    '.sg5-ap-arc svg{width:46px;height:46px;transform:rotate(-90deg);}',
    '.sg5-ap-arc .trk{fill:none;stroke:rgba(120,120,128,.25);stroke-width:4;}',
    '.sg5-ap-arc .fil{fill:none;stroke:var(--ap-accent,#0A84FF);stroke-width:4;stroke-linecap:round;}',
    '.sg5-ap-arc em{position:absolute;inset:0;display:grid;place-items:center;font-style:normal;font-size:11px;font-weight:800;color:var(--ap-ink,#1D1D1F);}',
    'html[data-theme="dark"] .sg5-ap-arc em{color:#F2F2F7;}',
    '.sg5-ap-row{display:flex;align-items:center;gap:8px;}',

    /* ── 2. 8단계 — 링 하나(Fitness) ────────────────────────────────── */
    '.sg5-prog-solo{display:flex;align-items:center;gap:14px;padding:4px 2px 2px;}',
    '.sg5-prog-ring{position:relative;width:132px;height:132px;flex:0 0 132px;}',
    '.sg5-prog-ring svg{width:132px;height:132px;transform:rotate(-90deg);}',
    '.sg5-prog-ring .seg{fill:none;stroke:rgba(120,120,128,.20);stroke-width:10;stroke-linecap:round;}',
    '.sg5-prog-ring .seg.on{stroke:#0A84FF;}',
    '.sg5-prog-ring .seg.cur{stroke:#34C759;}',
    '.sg5-prog-ring .c{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;}',
    '.sg5-prog-ring .c b{font-size:30px;font-weight:900;letter-spacing:-.05em;line-height:1;color:var(--ap-ink,#1D1D1F);font-variant-numeric:tabular-nums;}',
    '.sg5-prog-ring .c b small{font-size:14px;font-weight:700;color:var(--ap-dim-2,#A1A1A6);}',
    '.sg5-prog-ring .c span{font-size:11px;font-weight:700;color:var(--ap-dim-2,#A1A1A6);}',
    'html[data-theme="dark"] .sg5-prog-ring .c b{color:#F2F2F7;}',
    '.sg5-prog-side{min-width:0;flex:1 1 auto;display:flex;flex-direction:column;gap:7px;}',
    '.sg5-prog-side .n{font-size:13px;font-weight:800;color:var(--ap-ink,#1D1D1F);line-height:1.35;}',
    'html[data-theme="dark"] .sg5-prog-side .n{color:#F2F2F7;}',
    '.sg5-prog-side .d{font-size:11px;line-height:1.5;color:var(--ap-dim-2,#8E8E93);}',
    '.sg5-prog-side .chips{display:flex;flex-wrap:wrap;gap:4px;}',
    '.sg5-prog-side .chips i{font-style:normal;font-size:11px;font-weight:700;padding:2px 7px;border-radius:999px;background:rgba(52,199,89,.14);color:#0B7A45;}',
    '.sg5-prog-side .chips i.f{background:rgba(120,120,128,.14);color:var(--ap-dim,#8E8E93);}',
    'html[data-theme="dark"] .sg5-prog-side .chips i{background:rgba(52,199,89,.18);color:#6EE787;}',
    'html:root body #progress .ig3-steps{display:none !important;}',
    'html:root body #progress .ig3-prog .ig3-dek{display:none;}',

    /* ── 3. 물량 — 공급률 축(0~120%) ────────────────────────────────── */
    'html:root body #bigdata .bd-chart{position:relative;}',
    'html:root body #bigdata .bd-bars{position:relative;height:150px;margin-top:14px;}',
    'html:root body #bigdata .bd-chart{overflow:visible;}',
    'html:root body #bigdata .bd-bar.demand,html:root body #bigdata .bd-bar.supply{display:none !important;}',
    'html:root body #bigdata .sg5-bd-rate{position:absolute;left:50%;bottom:0;width:5px;margin-left:-2.5px;border-radius:3px 3px 0 0;background:linear-gradient(180deg,#0A84FF,#5AC8FA);}',
    'html:root body #bigdata .bd-col.is-short .sg5-bd-rate{background:linear-gradient(180deg,#FF9F0A,#FFD60A);}',
    'html:root body #bigdata .sg5-bd-val{position:absolute;left:50%;transform:translate(-50%,-100%);font-size:11px;font-weight:800;color:var(--ap-ink,#1D1D1F);font-variant-numeric:tabular-nums;white-space:nowrap;}',
    'html:root body #bigdata .sg5-bd-val.short{color:#9A5200;}',
    'html[data-theme="dark"] body #bigdata .sg5-bd-val{color:#F2F2F7;}',
    'html[data-theme="dark"] body #bigdata .sg5-bd-val.short{color:#FFB340;}',
    'html:root body #bigdata .sg5-bd-grid{position:absolute;left:0;right:0;top:0;bottom:0;pointer-events:none;}',
    'html:root body #bigdata .sg5-bd-grid i{position:absolute;left:0;right:0;height:1px;background:rgba(120,120,128,.16);}',
    'html:root body #bigdata .sg5-bd-grid i.b100{background:rgba(120,120,128,.55);border-top:1px dashed rgba(120,120,128,.85);height:0;}',
    'html:root body #bigdata .sg5-bd-grid b{position:absolute;left:0 !important;right:auto !important;text-align:left !important;transform:translateY(-50%);font-size:11px;font-weight:700;color:var(--ap-dim-2,#8E8E93);background:var(--ap-tile,#fff);padding:0 4px 0 0;text-align:left;white-space:nowrap;}',
    'html[data-theme="dark"] body #bigdata .sg5-bd-grid b{background:transparent;}',
    'html:root body #bigdata .sg5-bd-line{position:absolute;pointer-events:none;overflow:visible;}',
    'html:root body #bigdata .bd-col{position:relative;}',
    'html:root body #bigdata .bd-cols{padding-bottom:18px;}',
    'html:root body #bigdata .sg5-bd-delta{position:absolute;left:50%;bottom:-18px;transform:translateX(-50%);font-size:11px;font-weight:800;color:#9A5200;white-space:nowrap;}',
    'html[data-theme="dark"] body #bigdata .sg5-bd-delta{color:#FFB340;}',
    'html:root body #bigdata .bd-table{display:none;}',
    'html:root body #bigdata .sg5-bd-details{margin-top:10px;}',
    'html:root body #bigdata .sg5-bd-details>summary{font-size:13px;font-weight:700;color:var(--ap-accent,#0A84FF);padding:6px 0;cursor:pointer;}',
    'html:root body #bigdata .sg5-bd-details[open] .bd-table{display:table;}',
    'html:root body #bigdata .bd-legend .rate{display:none;}',

    /* ── 4. 시세 바 — 단색 + 액센트 + 델타 + 기준선 ─────────────────── */
    'html:root body #market .v2-bar{background:#C7C7CC !important;box-shadow:none !important;border-radius:5px !important;}',
    'html:root[data-theme="dark"] body #market .v2-bar{background:#48484A !important;}',
    'html:root body #market .v2-bar-row.ours .v2-bar{background:#0A84FF !important;box-shadow:none !important;}',
    'html:root body #market .v2-bar-row.ours .v2-bar-label{color:#0A84FF !important;}',
    'html:root body #market .v2-bar-track{position:relative;}',
    'html:root body #market .v2-bar-track::after{content:"";position:absolute;top:-4px;bottom:-4px;left:31.4%;width:1px;background:rgba(10,132,255,.55);pointer-events:none;}',
    'html:root body #market .v2-bar-row.ours .v2-bar-track{overflow:visible !important;}',
    'html:root body #market .sg5-mk-delta{position:absolute;left:calc(31.4% + 7px);top:50%;transform:translateY(-50%);display:inline-flex;align-items:center;height:18px;padding:0 7px;border-radius:999px;font-size:11px;font-weight:800;background:rgba(52,199,89,.16);color:#0B7A45;white-space:nowrap;z-index:2;}',
    'html[data-theme="dark"] body #market .sg5-mk-delta{background:rgba(52,199,89,.2);color:#6EE787;}',
    'html:root body #market .sg5-mk-delta em{font-style:normal;font-weight:600;opacity:.8;margin-left:3px;}',
    'html:root body #market .v2-bar-row.ours .v2-bar-val{color:#0A84FF !important;}',

    /* ── 1. 평형 구성 — 한 색조 4단 램프 ────────────────────────────── */
    'html:root body #design .ig2-mix-bar{height:28px;border-radius:9px;}',
    'html:root body #design .ig2-mix-bar i{display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;color:#fff;letter-spacing:-.02em;font-variant-numeric:tabular-nums;text-shadow:0 1px 2px rgba(0,0,0,.18);}',
    'html:root body #design .ig2-mix-bar i.m1{background:#0A4A8A !important;}',
    'html:root body #design .ig2-mix-bar i.m2{background:#0B5FBD !important;}',
    'html:root body #design .ig2-mix-bar i.m3{background:#5AC8FA !important;color:#04305E;}',
    'html:root body #design .ig2-mix-bar i.m4{background:#C7E6FF !important;color:#17456F;}',
    'html:root body #design .ig2-mix-it i.m1{background:#0A4A8A !important;}',
    'html:root body #design .ig2-mix-it i.m2{background:#0B5FBD !important;}',
    'html:root body #design .ig2-mix-it i.m3{background:#5AC8FA !important;}',
    'html:root body #design .ig2-mix-it i.m4{background:#C7E6FF !important;}',
    'html:root[data-theme="dark"] body #design .ig2-mix-bar i.m4{color:#0B2C4D;}',

    /* ── J. 투표 — 0%는 트랙 없이, 참여 수 배지 ─────────────────────── */
    'html:root body #v4poll .v4-poll-opt.is-zero{background:transparent !important;border-color:transparent !important;padding-left:2px;}',
    'html:root body #v4poll .v4-poll-opt.is-zero .v4-po-bar{display:none !important;}',
    'html:root body #v4poll .v4-poll-opt.is-zero .v4-po-label{color:var(--an-ink-3,#8E8E93) !important;font-weight:600;}',
    'html:root body #v4poll .v4-poll-opt.is-zero .v4-po-pct{color:var(--an-ink-3,#8E8E93) !important;font-weight:700;}',
    'html:root body #v4poll .v4-poll-q{display:flex;align-items:flex-start;gap:8px;}',
    'html:root body #v4poll .v4-poll-q .sg5-poll-n{margin-left:auto;flex:0 0 auto;font-style:normal;font-size:11px;font-weight:700;padding:2px 7px;border-radius:999px;background:rgba(120,120,128,.14);color:var(--an-ink-2,#54657C);white-space:nowrap;}',
    'html:root[data-theme="dark"] body #v4poll .v4-poll-q .sg5-poll-n{color:#C7C7CC;}',
    'html:root body #v4poll .v4-poll-opt.mine{background:rgba(10,132,255,.16) !important;border-color:transparent !important;}',
    'html:root body #v4poll .v4-poll-opt.mine .v4-po-pct,html:root body #v4poll .v4-poll-opt.mine .v4-po-check{color:#0A6CD6 !important;}',
    'html:root[data-theme="dark"] body #v4poll .v4-poll-opt.mine .v4-po-pct,html:root[data-theme="dark"] body #v4poll .v4-poll-opt.mine .v4-po-check{color:#79C0FF !important;}',

    /* ── K. 보관함 — 안내 1회, 용량 대상 명시 ───────────────────────── */
    'html:root body #vault .ig3-vaultstat .ig3-dek{display:none !important;}',
    'html:root body #vault .v215-vnotice{margin-bottom:12px;}',

    /* ── L·M. 계산기 비교 칩 · 가 버튼 ─────────────────────────────── */
    'html:root body .type-tab.active .sg5-cmp-add,html:root body .type-tab.is-on .sg5-cmp-add{background:#FFFFFF !important;color:#0A63C4 !important;border-color:transparent !important;box-shadow:0 1px 2px rgba(0,0,0,.14) !important;opacity:1 !important;}',
    'html:root body .sg5-cmp-add{font-size:11px !important;padding:1px 5px !important;line-height:1.15 !important;}',
    'html:root body .type-tab .sg5-cmp-add{top:4px !important;right:4px !important;}',
    'html:root body .type-tab{padding-top:19px !important;}',
    'html:root body .v243-zbtn{top:14px !important;right:12px !important;width:30px !important;height:30px !important;z-index:6;background:var(--ap-tile,#fff) !important;border:1px solid rgba(120,120,128,.22) !important;border-radius:10px !important;box-shadow:0 2px 6px rgba(9,20,38,.10) !important;}',
    'html:root[data-theme="dark"] body .v243-zbtn{background:#1C1C1E !important;border-color:rgba(255,255,255,.18) !important;color:#F2F2F7 !important;}',

    /* ── 16·35. 세그먼트 — 회색 트랙 + 흰 알약 + 슬라이딩 인디케이터 ── */
    'html:root body .sg5-seg{position:relative;display:inline-flex;width:max-content;flex-wrap:nowrap;gap:2px;padding:3px;border-radius:12px;background:rgba(120,120,128,.14) !important;border:0 !important;box-shadow:none !important;overflow:hidden;}',
    'html:root body .sg5-seg.sg5-seg-fill{display:flex;width:100%;}',
    'html:root body .sg5-seg{align-items:center;min-height:34px;opacity:1 !important;visibility:visible !important;}',
    'html:root body .sg5-seg>button,html:root body .sg5-seg>label,html:root body .sg5-seg>a{display:inline-flex;align-items:center;justify-content:center;height:30px;line-height:1;padding:0 10px !important;}',
    'html:root body .seg-row.sg5-seg .seg{height:auto !important;min-height:36px;flex-direction:column;gap:1px;padding:6px 4px !important;line-height:1.2;}',
    'html:root body .rv-subtabs.sg5-seg .rv-subtab{height:34px !important;}',
    'html:root body .sm-types.sg5-seg .sm-type-btn{height:auto !important;min-height:46px;flex-direction:column;gap:1px;padding:6px 4px !important;}',
    'html:root body .sm-types.sg5-seg .sm-type-btn b{color:#1D1D1F !important;font-size:13px !important;}',
    'html:root body .sm-types.sg5-seg .sm-type-btn small{color:#3C3C43 !important;font-size:11px !important;}',
    'html:root body .sm-types.sg5-seg .sm-type-btn.is-active b{color:#000 !important;}',
    'html:root body .sm-types.sg5-seg .sm-type-btn.is-active small{color:#3C3C43 !important;}',
    'html[data-theme="dark"] body .sm-types.sg5-seg .sm-type-btn b{color:#F2F2F7 !important;}',
    'html[data-theme="dark"] body .sm-types.sg5-seg .sm-type-btn small{color:#D1D1D6 !important;}',
    'html[data-theme="dark"] body .sm-types.sg5-seg .sm-type-btn.is-active b{color:#fff !important;}',
    'html[data-sg5-fs] body .rv-subtabs{flex-wrap:nowrap !important;}',
    'html[data-sg5-fs] body .rv-subtabs .rv-subtab{flex:0 0 auto !important;white-space:nowrap !important;overflow:hidden !important;padding:0 8px !important;font-size:11px !important;line-height:34px !important;}',
    'html[data-sg5-fs="xlarge"] body .rv-subtabs{overflow-x:auto !important;overflow-y:hidden;scrollbar-width:none;}',
    'html[data-sg5-fs="xlarge"] body .rv-subtabs::-webkit-scrollbar{display:none;}',
    'html:root body .sg5-seg>button,html:root body .sg5-seg>label,html:root body .sg5-seg>a{position:relative;z-index:1;flex:0 0 auto;min-width:0;border:0 !important;background:transparent !important;box-shadow:none !important;border-radius:9px !important;color:#3C3C43 !important;font-weight:700 !important;transition:color 180ms ease !important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    'html:root body .sg5-seg.sg5-seg-fill>button,html:root body .sg5-seg.sg5-seg-fill>label,html:root body .sg5-seg.sg5-seg-fill>a{flex:1 1 0;}',
    'html:root[data-theme="dark"] body .sg5-seg>button,html:root[data-theme="dark"] body .sg5-seg>label,html:root[data-theme="dark"] body .sg5-seg>a{color:#D1D1D6 !important;}',
    'html:root body .sg5-seg>button.active,html:root body .sg5-seg>button.is-active,html:root body .sg5-seg>button[aria-pressed="true"],html:root body .sg5-seg>button.is-on,html:root body .sg5-seg>label.active{color:#000 !important;font-weight:800 !important;background:transparent !important;}',
    'html:root[data-theme="dark"] body .sg5-seg>button.active,html:root[data-theme="dark"] body .sg5-seg>button.is-active,html:root[data-theme="dark"] body .sg5-seg>button[aria-pressed="true"],html:root[data-theme="dark"] body .sg5-seg>button.is-on{color:#FFF !important;}',
    'html:root body .sg5-seg>small{display:none;}',
    'html:root body .sg5-seg-ind{position:absolute;z-index:0;top:3px;bottom:3px;left:0;width:0;border-radius:9px;background:#FFFFFF;box-shadow:0 1px 3px rgba(0,0,0,.14),0 0 0 .5px rgba(0,0,0,.04);transition:transform 240ms cubic-bezier(.32,.72,0,1),width 240ms cubic-bezier(.32,.72,0,1);pointer-events:none;}',
    'html:root[data-theme="dark"] body .sg5-seg-ind{background:#636366;box-shadow:0 1px 4px rgba(0,0,0,.5);}',
    'html:root body .rv-subtabs.sg5-seg,html:root body .market-tabs.sg5-seg,html:root body .wk-tabs.sg5-seg,html:root body .v3-unit-switch.sg5-seg{border-radius:999px;}',
    'html:root body .sg5-seg.sg5-seg-round>button,html:root body .sg5-seg.sg5-seg-round>label{border-radius:999px !important;}',
    'html:root body .sg5-seg.sg5-seg-round .sg5-seg-ind{border-radius:999px;}',
    'html:root body .rv-subtabs.sg5-seg{padding:3px !important;gap:2px !important;display:flex !important;width:100% !important;overflow-x:auto !important;overflow-y:hidden;scrollbar-width:none;}',
    'html:root body .rv-subtabs.sg5-seg::-webkit-scrollbar{display:none;}',
    'html:root body .rv-subtabs.sg5-seg>button{flex:0 0 auto !important;padding:0 11px !important;}',
    'html:root body .sg5-seg.is-scroll{display:flex;width:100%;overflow-x:auto !important;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity;}',
    'html:root body .sg5-seg.is-scroll::-webkit-scrollbar{display:none;}',
    'html:root body .sg5-seg.is-scroll>button,html:root body .sg5-seg.is-scroll>label{flex:0 0 auto !important;scroll-snap-align:center;}',
    'html:root body .sg5-seg>button,html:root body .sg5-seg>label{overflow:hidden !important;}',
    'html:root body .rv-subtabs.sg5-seg .rv-subtab{border:0 !important;background:transparent !important;min-height:34px;height:34px;padding:0 6px;font-size:13px;}',
    'html:root body .v3-unit-switch.sg5-seg button{font-size:13px;padding:6px 10px;}',
    'html:root body .v2-dc-switch.sg5-seg button{font-size:13px;padding:6px 10px;}',
    'html:root body .market-tabs.sg5-seg .m-tab{font-size:13px;padding:7px 6px;}',
    'html:root body .wk-tabs.sg5-seg .wk-tab{font-size:13px;}',
    'html:root body .seg-row.sg5-seg .seg{font-size:13px;padding:8px 6px;min-width:0;}',
    'html:root body .fp-seg.sg5-seg .seg small{font-size:11px !important;opacity:.75;}',
    'html:root body .fp-seg.sg5-seg .seg.active small{opacity:.9;}',
    'html:root body #fundPlan .seg-row.sg5-seg>button{color:#3C3C43 !important;}',
    'html:root[data-theme="dark"] body #fundPlan .seg-row.sg5-seg>button{color:#D1D1D6 !important;}',
    'html:root body #fundPlan .seg-row.sg5-seg>button.active{color:#000 !important;}',
    'html:root[data-theme="dark"] body #fundPlan .seg-row.sg5-seg>button.active{color:#fff !important;}',

    /* ── 37. 큰 제목이 헤더에 닿기 전에 흐려지게 ─────────────────────── */
    'html:root body #sg5V212LargeTitle{padding-top:8px !important;}',
    'html:root body #sg5V212LargeTitle .t{text-shadow:none;}',

    /* ── 32(일부). 작은 히트 영역 보정 — 시각 크기는 유지 ────────────── */
    'html:root body .ios-desc-more{min-height:36px;display:inline-flex;align-items:center;}'
  ].join('\n');

  function injectCss() {
    var st = $('sg5V302Css');
    if (!st) { st = D.createElement('style'); st.id = 'sg5V302Css'; (D.head || D.documentElement).appendChild(st); }
    if (st.getAttribute('data-v') !== 'v302') { st.textContent = CSS; st.setAttribute('data-v', 'v302'); }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ② A·26 · O — 다크 신문 (계산색이 인라인으로 박혀 있어도 이기게)
     ═══════════════════════════════════════════════════════════════════════ */
  function fixNews() {
    var root = $('newsPaperRoot');
    if (!root) return;
    var dark = D.documentElement.getAttribute('data-theme') === 'dark';
    if (!dark) return;
    $$('.np-wtemp, .np-date span, .np-subhead, .np-cat-name', root).forEach(function (e) {
      e.style.setProperty('color', e.classList.contains('np-wtemp') ? '#F2F2F7' :
        (e.classList.contains('np-cat-name') ? '#F2F2F7' : '#D7DCE3'), 'important');
    });
    $$('.np-date>button', root).forEach(function (b) { b.style.setProperty('z-index', '4'); });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ③ C·B·37 — 헤더: 탭 라벨 캡슐, 스크롤 엣지, 큰 제목 클립 방지
     ═══════════════════════════════════════════════════════════════════════ */
  function headerFix() {
    var hd = $('rvHeader');
    if (!hd) return;
    /* v302 — 다른 모듈이 translucent 그라데이션을 !important 로 다시 깔아도
       뒤 글자가 비치지 않게, 가장 마지막 스타일시트에 더 높은 선택자로 고정한다. */
    try {
      var st = $('sg5V302HeaderCss');
      if (!st) { st = D.createElement('style'); st.id = 'sg5V302HeaderCss'; D.documentElement.appendChild(st); }
      if (st.getAttribute('data-v') !== 'v3022') {
        st.textContent =
          'html[data-theme] body:not(#sg5HdrFreeze) #rvHeader.rv-header{background-image:linear-gradient(180deg,#1778E2 0%,#1A8CF4 100%) !important;background-color:transparent !important;}' +
          'html[data-theme="dark"] body:not(#sg5HdrFreeze) #rvHeader.rv-header{background-image:linear-gradient(180deg,#094EA8 0%,#0C64C6 100%) !important;}';
        st.setAttribute('data-v', 'v3022');
      }
    } catch (e) {}
    if (!$('sg5ScrollEdge')) {
      var se = el('div', 'sg5-scrolledge');
      se.id = 'sg5ScrollEdge';
      se.setAttribute('aria-hidden', 'true');
      D.body.appendChild(se);
    }
    syncScrollEdge();
    applyTabClass();
  }
  function syncScrollEdge() {
    var hd = $('rvHeader'), se = $('sg5ScrollEdge');
    if (!hd || !se) return;
    var r = hd.getBoundingClientRect();
    se.style.top = Math.round(r.bottom) + 'px';
    se.style.height = '24px';
  }
  var lastY = 0;
  function onScroll() {
    /* v332 — 전환 중 스크롤 이벤트마다 헤더를 다시 재지 않는다(전환이 끝나면 한 번) */
    if (window.__sg5v332Hold && window.__sg5v332Hold(onScroll, this, arguments)) return;
    syncScrollEdge();
    var y = window.pageYOffset || 0;
    lastY = y;
    document.body.classList.toggle('sg5-v302-scrolled', y > 8);
  }
  function applyTabClass() {
    var tab = document.body.getAttribute('data-rv-tab') || 'home';
    document.body.classList.toggle('sg5-v302-nonhome', tab !== 'home');
  }
  /* 따라오는 알약이 섹션 첫 줄(아이브로우/제목)을 덮으면 그만큼 더 내린다 */
  function clearPillOverlap(target) {
    if (!target) return;
    var pill = $('sg5StickyKpiCapsule');
    if (!pill || !pill.classList.contains('is-on')) return;
    var pr = pill.getBoundingClientRect();
    if (pr.height <= 0) return;
    var first = target.querySelector('.section-kicker') || target.querySelector('h2') || target;
    var tr = first.getBoundingClientRect();
    var need = pr.bottom + 10 - tr.top;
    if (need > 0 && need < 140) {
      try { window.scrollBy(0, need); } catch (e) {}
    }
  }

  /* 탭 진입 직후 큰 제목이 헤더에 반쯤 걸치는 위치면 맨 위로 — 하드 클립 대신 온전히 */
  function guardLargeTitle() {
    var tab = document.body.getAttribute('data-rv-tab') || 'home';
    if (tab === 'home') return;
    var y = window.pageYOffset || 0;
    if (y > 0 && y < 88) {
      try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, 0); }
    }
  }
  function patchJump() {
    if (!window.sg5JumpTo || window.sg5JumpTo.__v302) return;
    var orig = window.sg5JumpTo;
    var wrapped = function (id, opts) {
      var r = orig.apply(this, arguments);
      setTimeout(function () {
        applyTabClass();
        var pane = D.querySelector('#pane-' + ((document.body.getAttribute('data-rv-tab')) || 'home'));
        var target = D.getElementById(id);
        if (pane && target) {
          var first = pane.querySelector('section[id]');
          if (first === target) {
            try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, 0); }
            clearPillOverlap(target);
            setTimeout(function () { clearPillOverlap(target); }, 700);
          } else {
            /* v302 — 따라오는 MY BOX 알약(34px)이 섹션 아이브로우를 덮지 않게 그만큼 더 내린다 */
            var hd = $('rvHeader');
            var need = (hd ? hd.offsetHeight : 89) + 12 + 42;
            var top = target.getBoundingClientRect().top;
            var delta = need - top;
            if (Math.abs(delta) > 4 && Math.abs(delta) < 130) {
              try { window.scrollBy(0, delta); } catch (e2) {}
            }
            clearPillOverlap(target);
            setTimeout(function () { clearPillOverlap(target); }, 700);
          }
        }
        guardLargeTitle();
      }, 520);
      return r;
    };
    wrapped.__v302 = 1;
    window.sg5JumpTo = wrapped;
    window.rvJumpTo = wrapped;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ④ 1·I — 핵심 수치 6칸을 지표별 시각화로
     ═══════════════════════════════════════════════════════════════════════ */
  function apViz() {
    var rail = $('apRail');
    if (!rail) return;
    $$('.ap-card', rail).forEach(function (card) {
      if (card.getAttribute('data-v302') === '1') return;
      /* v324 · 추정 비례율 카드는 v324 모듈이 자기 게이지를 그린다 */
      if (card.hasAttribute('data-ap-ratio')) { card.setAttribute('data-v302', '1'); return; }
      card.setAttribute('data-v302', '1');
      var go = card.getAttribute('data-ap-go') || '';
      var act = card.getAttribute('data-ap-act') || '';
      var num = card.querySelector('.ap-num');
      var line = card.querySelector('.ap-line');
      if (!num) return;

      /* 카드당 링크 1개만: 내 분담금 카드의 '설정하기'는 남긴다 */
      var link = card.querySelector('.ap-link');
      if (act === 'my') { if (link) link.classList.add('sg5-keep'); }
      else if (link) link.remove();

      if (act === 'my') {
        /* 범위 게이지 — 0 ~ 4.2억(84타입 추정 분담금 상한) 안에서 내 위치 */
        var txt = (num.textContent || '').replace(/\s+/g, '');
        var m = txt.match(/([\d,]+)만/);
        var pay = m ? Number(m[1].replace(/,/g, '')) : 0;
        var max = 42000;
        var pct = clamp(pay / max * 100, 0, 100);
        var v = el('div', 'sg5-ap-viz');
        v.innerHTML = '<div class="sg5-ap-range">' +
          (pay ? '<i style="left:calc(' + pct.toFixed(1) + '% - 1.5px)"></i>' : '<u style="left:0"></u><u style="left:50%"></u><u style="left:100%"></u>') +
          '</div><span class="sg5-ap-cap">' +
          (pay ? '84타입 추정 범위 4.2억 중 ' + Math.round(pct) + '%' : '0 · 2억 · 4.2억 범위') + '</span>';
        line.parentNode.insertBefore(v, line);
        return;
      }

      if (go === 'progress') {
        var cur = 4, all = 8;
        var mm = (line ? line.textContent : '').match(/(\d+)\s*개월/);
        var months = mm ? mm[1] : '28';
        var g = el('div', 'sg5-ap-viz');
        var bars = '';
        for (var i = 0; i < all; i++) bars += '<i class="' + (i < cur ? 'on' : '') + '"></i>';
        g.innerHTML = '<div class="sg5-ap-gauge">' + bars + '</div>' +
          '<span class="sg5-ap-cap">' + cur + '/' + all + ' · 다음 단계까지 ' + months + '개월</span>';
        if (line) line.textContent = '사업시행인가 · 2024. 07.';
        line.parentNode.insertBefore(g, line);
        return;
      }

      if (go === 'location') {
        var split = el('div', 'sg5-ap-viz');
        split.innerHTML = '<div class="sg5-ap-stack"><i style="flex:0 0 89.8%;background:#0A84FF"></i><i style="flex:0 0 10.2%;background:#C7E6FF"></i></div>' +
          '<span class="sg5-ap-cap">분양 3,416 · 임대 386</span>';
        line.parentNode.insertBefore(split, line);
        return;
      }

      if (go === 'calc') {
        var pillEl = card.querySelector('.ap-pill');
        if (pillEl) { pillEl.textContent = '2025.02'; pillEl.title = '2025.02 분양신청 통지 기준'; }
        /* 평당가 게이지 — 1,793만 / 기준 공사비 750만 */
        var pv = el('div', 'sg5-ap-viz');
        var ppct = clamp(1793 / 2500 * 100, 0, 100);
        pv.innerHTML = '<div class="sg5-ap-range"><i style="left:calc(' + ppct.toFixed(1) + '% - 1.5px)"></i><u style="left:' + (750 / 2500 * 100) + '%"></u></div>' +
          '<span class="sg5-ap-cap">평당 1,793만 · 기준 750만</span>';
        line.parentNode.insertBefore(pv, line);
        return;
      }

      if (go === 'docTimeline') {
        /* v558 — 12.31 회신 도착 → 다음 일정 2027. 1. 7. 이사회 */
        var row = el('div', 'sg5-ap-viz sg5-ap-row');
        var dn = new Date();
        var d0 = new Date(dn.getFullYear(), dn.getMonth(), dn.getDate());
        var ddLeft = Math.round((new Date(2027, 0, 7) - d0) / 86400000);
        var p = clamp((30 - Math.min(Math.max(ddLeft, 0), 30)) / 30, 0, 1);
        row.innerHTML = '<div class="sg5-ap-arc"><svg viewBox="0 0 46 46"><circle class="trk" cx="23" cy="23" r="19"></circle>' +
          '<circle class="fil" cx="23" cy="23" r="19" stroke-dasharray="' + (p * 119.4).toFixed(1) + ' 119.4"></circle></svg><em>1.7</em></div>' +
          '<span class="sg5-ap-cap">' + (ddLeft > 0 ? ddLeft + '일 뒤 1.7 이사회' : (ddLeft === 0 ? '오늘 1.7 이사회' : '1.7 이사회 지남')) + '</span>';
        line.parentNode.insertBefore(row, line);
        return;
      }

      if (go === 'design') {
        var dv = el('div', 'sg5-ap-viz');
        dv.innerHTML = '<div class="sg5-ap-deltas"><span class="sg5-ap-delta">세대 +22</span><span class="sg5-ap-delta down">주차 −671대</span></div>';
        line.parentNode.insertBefore(dv, line);
      }
    });
    /* 카드 높이·숫자 기준선을 한 줄로 */
    $$('.ap-card', rail).forEach(function (c) {
      var top = c.querySelector('.ap-card-top');
      if (top) top.style.minHeight = '20px';
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑤ 2 — 8단계를 링 하나로 (세로 타임라인은 그대로)
     ═══════════════════════════════════════════════════════════════════════ */
  function progressFix() {
    var card = D.querySelector('#progress .ig3-prog');
    if (!card) return;
    var body = card.querySelector('.ig3-body');
    if (!body || body.getAttribute('data-v302') === '1') return;
    body.setAttribute('data-v302', '1');
    var steps = $$('.ig3-step', body);
    var done = 0, cur = -1, total = steps.length || 8, curName = '', nextName = '', curSub = '';
    steps.forEach(function (s, i) {
      if (s.classList.contains('done')) done++;
      else if (s.classList.contains('cur')) { cur = i; curName = (s.querySelector('.nm') || {}).textContent || ''; curSub = (s.querySelector('.sb') || {}).textContent || ''; }
    });
    if (cur < 0) { cur = done; }
    var nm = steps[cur] ? ((steps[cur].querySelector('.nm') || {}).textContent || '') : '';
    var next = steps[cur + 1] ? ((steps[cur + 1].querySelector('.nm') || {}).textContent || '') : '';
    var months = (curSub.match(/(\d+)\s*개월/) || [])[1] || '28';

    var R = 56, C = 2 * Math.PI * R, N = total, gapDeg = 10;
    var segLen = (C / N) * ((360 - gapDeg * N) / 360);
    var svg = '';
    for (var i = 0; i < N; i++) {
      var rot = (360 / N) * i;
      var cls = i < done ? 'on' : (i === cur ? 'cur' : '');
      svg += '<circle class="seg ' + cls + '" cx="66" cy="66" r="' + R + '" stroke-dasharray="' + segLen.toFixed(2) + ' ' + C.toFixed(2) + '" transform="rotate(' + rot.toFixed(2) + ' 66 66)"></circle>';
    }
    var dline = /개월/.test(curSub) ? (months + '개월째') : curSub.replace(/^현재 · /, '');
    var solo = el('div', 'sg5-prog-solo');
    solo.innerHTML =
      '<div class="sg5-prog-ring"><svg viewBox="0 0 132 132">' + svg + '</svg>' +
      '<div class="c"><b>' + (cur + 1) + '<small>/' + N + '</small></b><span>현재</span></div></div>' +
      '<div class="sg5-prog-side">' +
      '<span class="n">' + escapeHtml(nm) + '</span>' +
      '<span class="d">' + escapeHtml(dline) + ' · 다음 단계 ' + escapeHtml(next || '—') + '</span>' +
      '<span class="chips"><i>' + (cur + 1) + '단계 진행</i><i class="f">' + (N - cur - 1) + '단계 남음</i></span>' +
      '</div>';
    var old = body.querySelector('.ig3-steps');
    if (old) old.parentNode.insertBefore(solo, old);
    else body.appendChild(solo);
    $$('.ig3-src', card).forEach(function (e) { e.style.display = 'none'; });
  }
  function escapeHtml(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑥ 3 — 수요·입주 → 공급률 축(0~120%) + 100% 기준선 + 델타
     ═══════════════════════════════════════════════════════════════════════ */
  var BDMAX = 120;
  function bigdataFix() {
    $$('#bigdata .bd-panel').forEach(function (panel) {
      if (panel.getAttribute('data-v302') === '1') return;
      var chart = panel.querySelector('.bd-chart');
      var cols = panel.querySelector('.bd-cols');
      if (!chart || !cols) return;
      panel.setAttribute('data-v302', '1');

      /* 그리드: 0 / 50 / 100(%) — 100%가 눈금의 핵심 */
      var grid = chart.querySelector('.bd-grid');
      if (grid) {
        grid.classList.add('sg5-bd-grid');
        grid.innerHTML = '<i class="b100" style="bottom:' + (100 / BDMAX * 100) + '%"><b>100%</b></i>' +
          '<i style="bottom:' + (50 / BDMAX * 100) + '%"><b>50%</b></i>' +
          '<i style="bottom:0"><b>0%</b></i>';
      }
      var bars = [];
      $$('.bd-col', cols).forEach(function (c, i) {
        var rate = Number(c.getAttribute('data-rate')) || 0;
        var judge = c.getAttribute('data-judge') || '';
        c.classList.toggle('is-short', judge === '부족');
        var b = c.querySelector('.bd-bars');
        if (!b) return;
        if (!b.querySelector('.sg5-bd-rate')) {
          var bar = el('i', 'sg5-bd-rate');
          bar.style.height = (rate / BDMAX * 100) + '%';
          var val = el('span', 'sg5-bd-val' + (judge === '부족' ? ' short' : ''), rate + '%');
          val.style.bottom = (rate / BDMAX * 100) + '%';
          b.appendChild(val);
          b.appendChild(bar);
        }
        bars.push({ el: c, rate: rate });
      });

      /* 연결선 — 실측 위치로 그린다(반응형·아코디언 높이 변화에도 정확) */
      var svg = chart.querySelector('.sg5-bd-line');
      if (!svg) { svg = D.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'sg5-bd-line'); chart.appendChild(svg); }
      function draw() {
        if (!panel.getClientRects().length) return;
        var cr = chart.getBoundingClientRect();
        var pts = [];
        $$('.bd-col', cols).forEach(function (c) {
          var b = c.querySelector('.bd-bars');
          if (!b) return;
          var br = b.getBoundingClientRect();
          var rate = Number(c.getAttribute('data-rate')) || 0;
          var x = br.left - cr.left + br.width / 2;
          var y = br.top - cr.top + br.height * (1 - rate / BDMAX);
          pts.push([x, y]);
        });
        if (pts.length < 2) return;
        var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
        var area = d + ' L' + pts[pts.length - 1][0].toFixed(1) + ',' + (chart.querySelector('.bd-cols').getBoundingClientRect().bottom - cr.top).toFixed(1) +
          ' L' + pts[0][0].toFixed(1) + ',' + (chart.querySelector('.bd-cols').getBoundingClientRect().bottom - cr.top).toFixed(1) + ' Z';
        svg.setAttribute('width', cr.width);
        svg.setAttribute('height', cr.height);
        svg.style.left = '0';
        svg.style.top = '0';
        svg.innerHTML = '<defs><linearGradient id="sg5BdFill' + (panel.classList.contains('bd-panel-busan') ? 'B' : 'G') + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#0A84FF" stop-opacity=".22"/><stop offset="1" stop-color="#0A84FF" stop-opacity="0"/></linearGradient></defs>' +
          '<path d="' + area + '" fill="url(#sg5BdFill' + (panel.classList.contains('bd-panel-busan') ? 'B' : 'G') + ')"/>' +
          '<path d="' + d + '" fill="none" stroke="#0A84FF" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' +
          pts.map(function (p) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.4" fill="#fff" stroke="#0A84FF" stroke-width="2"/>'; }).join('') +
          /* 100% 기준선 */
          '<line x1="0" x2="' + cr.width + '" y1="' + (chart.querySelector('.bd-cols').getBoundingClientRect().bottom - cr.top - (chart.querySelector('.bd-bars') ? chart.querySelector('.bd-bars').getBoundingClientRect().height * (100 / BDMAX) : 0)).toFixed(1) + '" y2="' + (chart.querySelector('.bd-cols').getBoundingClientRect().bottom - cr.top - (chart.querySelector('.bd-bars') ? chart.querySelector('.bd-bars').getBoundingClientRect().height * (100 / BDMAX) : 0)).toFixed(1) + '" stroke="rgba(120,120,128,.75)" stroke-width="1" stroke-dasharray="3 3"/>';
      }
      draw();
      panel.__sg5Draw = draw;
      setTimeout(draw, 300);
      setTimeout(draw, 1200);

      /* 연도 델타 칩 + 표는 접어서 */
      $$('.bd-col .bd-yr', cols).forEach(function (yr, i, arr) {
        if (yr.parentNode.querySelector('.sg5-bd-delta')) return;
        var c = yr.parentNode;
        var rate = Number(c.getAttribute('data-rate')) || 0;
        var prev = i > 0 ? (Number(arr[i - 1].parentNode.getAttribute('data-rate')) || 0) : null;
        if (prev == null) { var blank = el('span', 'sg5-bd-delta', '&nbsp;'); blank.setAttribute('aria-hidden', 'true'); yr.parentNode.appendChild(blank); return; }
        var diff = rate - prev;
        var d = el('span', 'sg5-bd-delta', (diff >= 0 ? '▲' : '▼') + Math.abs(diff) + 'p');
        c.appendChild(d);
      });
      var table = panel.querySelector('.bd-table');
      if (table && !table.closest('.sg5-bd-details')) {
        var det = el('details', 'sg5-bd-details');
        det.innerHTML = '<summary>연도별 수치 표로 보기</summary>';
        table.parentNode.insertBefore(det, table);
        det.appendChild(table);
      }
    });
    var insight = D.querySelector('#bigdata .bd-insight');
    if (insight && !D.querySelector('#bigdata .sg5-bd-note')) {
      var note = el('p', 'sg5-bd-note sg5-min11');
      note.style.cssText = 'margin:8px 0 0;color:var(--ap-dim-2,#8E8E93);line-height:1.5;';
      note.textContent = '막대는 공급률(입주÷수요)입니다. 점선 100%보다 낮으면 입주가 수요에 못 미치는 해입니다.';
      insight.parentNode.insertBefore(note, insight);
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑦ 4 — 시세 바: 단색 + 액센트 + −12% 델타
     ═══════════════════════════════════════════════════════════════════════ */
  function marketFix() {
    var chart = $('v2Chart');
    if (!chart) return;
    var ours = chart.querySelector('.v2-bar-row.ours');
    if (!ours) return;
    var track = ours.querySelector('.v2-bar-track');
    var val = ours.querySelector('.v2-bar-val');
    if (val && val.querySelector('.sg5-mk-delta')) { var old = val.querySelector('.sg5-mk-delta'); old.remove(); }
    if (track && !track.querySelector('.sg5-mk-delta')) {
      var d = el('span', 'sg5-mk-delta', '−12%');
      d.title = '더샵 금정위버시티 84.99㎡ 실거래 7억 1,146만 원 대비 11.8% 낮음';
      track.appendChild(d);
    }

    /* 수요·입주 범례는 이제 '공급률' 기준 */
    $$('#bigdata .bd-legend').forEach(function (lg) {
      if (lg.getAttribute('data-v302') === '1') return;
      lg.setAttribute('data-v302', '1');
      lg.innerHTML = '<span><i style="background:#0A84FF"></i>공급률(입주÷수요)</span>' +
        '<span><i style="background:#FF9F0A"></i>100% 미만 = 부족</span>' +
        '<span class="rate">단위 %</span>';
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑧ J — 투표 0% 정리 · 참여 수 배지
     ═══════════════════════════════════════════════════════════════════════ */
  function pollFix() {
    $$('#v4poll .v4-poll').forEach(function (p) {
      $$('.v4-poll-opt', p).forEach(function (b) {
        var pct = b.querySelector('.v4-po-pct');
        var v = pct ? parseFloat(pct.textContent) : 0;
        b.classList.toggle('is-zero', !v);
      });
      var q = p.querySelector('.v4-poll-q');
      var foot = p.querySelector('.v4-poll-foot');
      if (q && foot && !q.querySelector('.sg5-poll-n')) {
        var m = foot.textContent.match(/([\d,]+)\s*표/);
        if (m) {
          var n = el('em', 'sg5-poll-n', Number(m[1].replace(/,/g, '')).toLocaleString() + '명 참여');
          q.appendChild(n);
        }
      }
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑨ K — 보관함 용량의 대상을 밝힌다
     ═══════════════════════════════════════════════════════════════════════ */
  function vaultFix() {
    var body = $('v215VaultBody');
    if (!body) return;
    $$('.ig3-storage .c', body).forEach(function (c) {
      var lb = c.querySelector('span');
      if (lb && /기기\s*저장/.test(lb.textContent)) lb.textContent = '사진 용량';
    });
    var use = $('v215VUse');
    if (use) {
      var m = use.textContent.match(/([\d.]+)\s*(KB|MB|GB)/i);
      var size = m ? m[1] + m[2].toUpperCase() : '';
      var cnt = ($('v215VCount') || {}).textContent || '0';
      var want = '· 사진 ' + cnt + '장 · 0MB' + (size ? ' · 앱 캐시 ' + size : '');
      if (use.textContent.trim() !== want) use.textContent = want;
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑩ 16·35 — 세그먼트 통일 + 유체 슬라이딩 인디케이터
     ═══════════════════════════════════════════════════════════════════════ */
  var SEG_GROUPS = [
    { sel: '.v3-unit-switch', active: '.active', pill: true },
    { sel: '.v2-dc-switch', active: '.active', pill: true },
    { sel: '.wk-tabs', active: '.is-on', pill: true, fill: true },
    { sel: '.seg-row', active: '.active', pill: false, fill: true },
    { sel: '.sm-types', active: '.is-active', pill: false, fill: true },
    { sel: '.sm-periods', active: '.is-active', pill: false, fill: true }
  ];
  function segFix(root) {
    /* v332 — 전환 창 안에서는 세그먼트 배치를 만들지 않는다(창이 닫힌 뒤 한 번) */
    if (window.__sg5v332Hold && window.__sg5v332Hold(segFix, this, arguments)) return;
    SEG_GROUPS.forEach(function (g) {
      $$(g.sel, root || D).forEach(function (box) {
        if (box.getAttribute('data-v302-seg') === '1') return;
        /* 버튼이 2개 이상이고 한 줄로 놓일 때만 */
        var btns = $$(':scope > button, :scope > label, :scope > a', box).filter(function (b) { return b.offsetWidth > 0; });
        if (btns.length < 2) return;
        box.setAttribute('data-v302-seg', '1');
        box.classList.add('sg5-seg');
        if (g.pill) box.classList.add('sg5-seg-round');
        if (g.fill) box.classList.add('sg5-seg-fill');
        var ind = el('span', 'sg5-seg-ind');
        ind.setAttribute('aria-hidden', 'true');
        box.insertBefore(ind, box.firstChild);
        function activeBtn() {
          return btns.filter(function (b) { return b.matches(g.active) || b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-selected') === 'true'; })[0];
        }
        function fit() {
          /* v354 — 전환 창 안에서는 폭을 재지 않는다(창이 닫힌 뒤 placeAllSegs 한 번) */
          if (window.SG5Sched && window.SG5Sched.win()) { try { deferPlace(); } catch (e) {} return; }
          if (box.classList.contains('sg5-seg-fill') || box.classList.contains('rv-subtabs')) {
            box.classList.remove('is-scroll');
            if (box.scrollWidth > box.clientWidth + 2) box.classList.add('is-scroll');
          }
        }
        box.__sg5fit = fit;
        var deferPlace = function () {
          if (window.__v302placeD) return;
          window.__v302placeD = 1;
          window.SG5Sched.after('v302place', function () { window.__v302placeD = 0; placeAllSegs(); }, 80);
        };
        function place() {
          /* v354 — 전환 창 안에서는 세그먼트 폭을 재지 않는다(창이 닫힌 뒤 한 번) */
          if (window.SG5Sched && window.SG5Sched.win()) { deferPlace(); return; }
          fit();
          var a = activeBtn();
          if (!a || !a.offsetWidth) { ind.style.width = '0px'; return; }
          var br = a.getBoundingClientRect(), cr = box.getBoundingClientRect();
          ind.style.width = br.width + 'px';
          ind.style.transform = 'translate3d(' + (br.left - cr.left) + 'px,0,0)';
        }
        box.__sg5place = place;
        btns.forEach(function (b) {
          b.addEventListener('click', function () { setTimeout(place, 0); }, true);
        });
        setTimeout(place, 40);
        setTimeout(place, 400);
      });
    });
  }
  function placeAllSegs() {
    $$('.sg5-seg').forEach(function (box) {
      if (box.__sg5fit) box.__sg5fit();
      if (box.__sg5place) box.__sg5place();
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑪ F — 설정 위로 로그인이 겹칠 때 설정을 먼저 닫는다
     ═══════════════════════════════════════════════════════════════════════ */
  function modalFix() {
    if (window.sg5OpenAuth && !window.sg5OpenAuth.__v302) {
      var orig = window.sg5OpenAuth;
      var w = function () {
        try {
          var set = $('sg5SettingsBackdrop');
          if (set) set.classList.remove('is-open');
          var own = $('ownApplyModal'); if (own) own.classList.remove('is-open');
        } catch (e) {}
        return orig.apply(this, arguments);
      };
      w.__v302 = 1;
      window.sg5OpenAuth = w;
    }
    /* 어느 경로로 열든 로그인 모달이 설정 시트 위에 겹치지 않게 한다 */
    var auth = $('sg5AuthModal');
    if (auth && !auth.__v302watch) {
      auth.__v302watch = 1;
      new MutationObserver(function () {
        if (!auth.classList.contains('is-open')) return;
        ['sg5SettingsBackdrop', 'ownApplyModal', 'sg5MyPageModal'].forEach(function (id) {
          var m = $(id);
          if (m && m !== auth) m.classList.remove('is-open');
        });
      }).observe(auth, { attributes: true, attributeFilter: ['class'] });
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑫ 15 — 11px 미만 캡션 올리기 (한 번만 훑는다)
     ═══════════════════════════════════════════════════════════════════════ */
  var FONT_SKIP = /(^|\s)(sg5-xmas|np-|ig3-ring|att-|cal-|v255-|v234-|map|sun3d|s3-|svg)/;
  /* v382 — 예전 이 함수는 '.rv-panes *'(탭 5개 전체, 약 9,000노드)를 한 번에 훑어
     1회 550ms 안팎의 롱태스크를 만들었고, boot 에서 700·3000·9000ms 에 세 번 더 돌았다.
     이제는 노드를 한가한 시간(requestIdleCallback)에 나눠 처리하고, 부를 때 범위(탭 하나)를 받는다. */
  function fontFloorNode(e) {
    if (e.children.length) return 0;
    if (!e.textContent || !e.textContent.trim()) return 0;
    if (e.closest('svg,script,style,textarea,input,select')) return 0;
    /* v431 — 히트맵 블록 글자는 칸 크기에 맞춰 6~18px 로 쓰는 글자다.
       여기서 11px 로 올리면 작은 블록의 이름·등락률이 블록 밖으로 잘린다. */
    if (e.closest('#sun3d,#sg5XmasSnow,.sg5-snow,#sg5WideRail,.rv-tabbar,#sg5MarketDataAnalysis .mda-tree')) return 0;
    /* v342 — 달력 칸 라벨(.ica-lb)·음력·일정 글자는 칸 폭에 맞춰 7~8px 로 쓰는 글자다.
       11px 로 올리면 칸을 넘쳐 '크리스마스 이브'가 '크리스마스'로 잘리고,
       새로고침 직후와 날짜를 누른 뒤 렌더가 달라 보이던 원인이었다. */
    if (e.closest('#scheduleCal .ica-grid')) return 0;
    if (e.classList.contains('sg5-min11')) return 0;
    var fs = parseFloat(getComputedStyle(e).fontSize) || 0;
    if (fs > 0 && fs < 10.95) { e.classList.add('sg5-min11'); e.style.setProperty('font-size', '11px', 'important'); return 1; }
    return 0;
  }
  function fontFloor() { return 0; }   /* 옛 호출 이름 유지(외부에서 부를 수 있음) */

  /* ═══════════════════════════════════════════════════════════════════════
     ⑬ 14 — 반경을 8/12/16/22/999 5단으로 (원형·표 내부는 그대로)
     ═══════════════════════════════════════════════════════════════════════ */
  var TOKENS = [8, 12, 16, 22];
  function nearest(v) { var b = TOKENS[0], d = 1e9; TOKENS.forEach(function (t) { var dd = Math.abs(t - v); if (dd < d) { d = dd; b = t; } }); return b; }
  function radiusNode(e) {
    if (e.tagName === 'TD' || e.tagName === 'TH' || e.tagName === 'TR' || e.tagName === 'TABLE') return 0;
    if (e.closest('svg')) return 0;
    if (e.closest('.ig-stack-bar')) return 0;   /* v326 — 분양 비율 막대는 캡슐(999px) 고정, 8px 로 깎지 않는다 */
    if (e.closest('.a248-fq-bar')) return 0;    /* v400 — FAQ 주제 비중 막대: 첫 조각만 7px→8px 로 깎여 오른쪽 끝까지 둥글어지던 버그 */
    if (e.classList.contains('sg5-seg') || e.classList.contains('sg5-seg-ind')) return 0;
    var cs = getComputedStyle(e);
    var br = cs.borderTopLeftRadius;
    if (!br || br.indexOf('px') < 0) return 0;
    var v = parseFloat(br);
    if (!((v >= 3 && v <= 26) || (v >= 90 && v <= 120))) return 0;   /* 0·2·50%·999·28+ 제외 */
    var t = (v >= 90) ? 999 : nearest(v);
    if (Math.abs(t - v) < 0.5) return 0;
    e.style.setProperty('border-radius', t + 'px', 'important');
    return 1;
  }
  function radiusSweep() { return 0; }   /* 옛 호출 이름 유지 */

  /* ── v382 · 한가한 시간에 나눠 하는 훑기 도우미 ─────────────────────── */
  function idle(fn) {
    if (!fn) return;
    if (window.requestIdleCallback) { try { window.requestIdleCallback(function () { fn(); }, { timeout: 1500 }); return; } catch (e) {} }
    setTimeout(fn, 60);
  }
  function activePane() {
    var p = D.querySelector('.rv-pane.is-active');
    return p || D.querySelector('.rv-panes');
  }
  function sweepNodes(root) {
    var out = [];
    try {
      if (!root || root === D || (root.classList && root.classList.contains('rv-panes'))) {
        out = [].slice.call(D.querySelectorAll('.rv-panes *, .rv-header *'));
      } else {
        out = [].slice.call(root.querySelectorAll('*'));
      }
    } catch (e) { out = []; }
    return out;
  }
  function idleRun(list, step, done) {
    var i = 0, N = list ? list.length : 0;
    if (!N) { if (done) done(); return; }
    function slice() {
      var t0 = (window.performance && window.performance.now) ? window.performance.now() : Date.now();
      var guard = 0;
      while (i < N) {
        try { step(list[i]); } catch (e) {}
        i++; guard++;
        if ((guard % 60) === 0) {
          var t1 = (window.performance && window.performance.now) ? window.performance.now() : Date.now();
          if (t1 - t0 > 8) break;   /* 이 프레임에는 여기까지 — 남은 노드는 다음 한가한 시간에 */
        }
      }
      if (i < N) idle(slice); else if (done) done();
    }
    idle(slice);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑭ 21 — 숫자-단위 붙임 (텍스트 노드만, 입력값은 건드리지 않음)
     ═══════════════════════════════════════════════════════════════════════ */
  var UNIT_SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, OPTION: 1, CODE: 1, PRE: 1, U: 1 };
  /* v414 · 경량화 — 글자 노드마다 `closest('svg,script,style,…,select,#sg5XmasSnow')` 를
     새로 계산하던 것을 **부모마다 한 번만** 판정해 기억한다(같은 규칙·같은 결과).
     이 함수는 첫 로드에서 25~26번, 10만 개 넘는 글자 노드에 돌기 때문에
     조상 판정을 절반으로 줄이는 것만으로 첫 로드 롱태스크가 줄어든다.
     (교대 A/B 3회: 롱태스크 합 872 → 710ms, DCL 1,092 → 935ms) */
  var UNIT_OK = (typeof WeakMap === 'function') ? new WeakMap() : null;
  var UNIT_SKIP_SEL = 'svg,script,style,input,textarea,select,#sg5XmasSnow';
  function unitParentOk(p) {
    if (!UNIT_OK) return !(p.closest && p.closest(UNIT_SKIP_SEL));
    var v = UNIT_OK.get(p);
    if (v === 1 || v === 0) return v === 1;
    var ok = !(p.closest && p.closest(UNIT_SKIP_SEL));
    try { UNIT_OK.set(p, ok ? 1 : 0); } catch (e) {}
    return ok;
  }
  function fixUnits(root) {
    if (!root) return;
    var _t0 = (window.performance && performance.now) ? performance.now() : 0;
    var w = D.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p || UNIT_SKIP[p.tagName]) return NodeFilter.FILTER_REJECT;
        if (!unitParentOk(p)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var arr = [], n;
    while ((n = w.nextNode())) arr.push(n);
    arr.forEach(function (node) {
      var t = node.nodeValue, o = t;
      if (!t || t.length > 200 || !/\d/.test(t)) return;
      t = t.replace(/(\d)\s+%/g, '$1%');
      t = t.replace(/(\d)\s+개월/g, '$1개월');
      t = t.replace(/(\d)\s+세대/g, '$1세대');
      t = t.replace(/(\d)\s+명/g, '$1명');
      t = t.replace(/(\d)\s+평/g, '$1평');
      t = t.replace(/(\d)\s+㎡/g, '$1㎡');
      t = t.replace(/(억)\s+([\d,]+)\s+만\s*원/g, '$1 $2만 원');
      t = t.replace(/(\d)\s+만원/g, '$1만원');
      if (t !== o) node.nodeValue = t;
    });
    /* 진단용(동작과 무관) — 첫 로드 비용 계측: window.__sg5Units */
    try {
      var S = window.__sg5Units || (window.__sg5Units = { n: 0, ms: 0, nodes: 0 });
      S.n++; S.nodes += arr.length;
      if (_t0) S.ms += (performance.now() - _t0);
    } catch (e) {}
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑮ N — 1분 브리핑: 읽던 중·조작 중에는 자동으로 덮지 않는다
     ═══════════════════════════════════════════════════════════════════════ */
  function briefGuard() {
    /* v302 — 자동 노출은 v200 의 게이트(맨 위·무조작 6초)에서만 일어나고,
       설정·알림에서 사용자가 직접 연 브리핑은 건드리지 않는다. */
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑯ 실행 · 재적용
     ═══════════════════════════════════════════════════════════════════════ */
  /* v328 — 전환 중에는 전체 훑기를 미룬다.
     라이브 trace: 탭 한 번에 이 함수가 두 번(160ms 뒤·또 한 번) 돌며 30~73ms,
     세그먼트 전환에서는 51+32ms 를 화면이 바뀌는 순간에 썼다.
     전환 창이 열려 있으면 창이 닫힌 뒤로 미루고, 창이 닫힌 뒤에는 항목을
     프레임 사이로 나눠서 돌린다(한 프레임이 통째로 막히지 않게). */
  function runAll() {
    if (window.SG5V328 && window.SG5V328.busy()) { window.SG5V328.after('v302run', runAll); return; }
    var tasks = [
      function () { safe('news', fixNews); },
      function () { safe('header', headerFix); },
      function () { safe('ap', apViz); },
      function () { safe('progress', progressFix); },
      function () { safe('bigdata', bigdataFix); },
      function () { safe('market', marketFix); },
      function () { safe('poll', pollFix); },
      function () { safe('vault', vaultFix); },
      function () { safe('seg', segFix); },
      function () { safe('modal', modalFix); },
      function () { safe('jump', patchJump); },
      function () { safe('brief', briefGuard); },
      function () { safe('place', placeAllSegs); },
      function () { safe('units', function () { fixUnits(D.querySelector('.rv-panes')); }); }
    ];
    applyTabClass();
    if (window.SG5V328 && window.SG5V328.sweep) { window.SG5V328.sweep('v302run', tasks); return; }
    tasks.forEach(function (f) { f(); });
  }
  var HERUN = { calls: 0, done: 0, nodes: 0, retry: 0 };
  function heavyPass(root) {
    /* 전환 창(busy)에는 화면을 만지지 않는다 — 예전처럼 타이머로 다시 줄을 선다.
       (SG5V328.after 는 같은 라벨을 덮어쓰고 줄이 30개를 넘으면 버려서, 이 일이 영영 안 돌 수 있었다.) */
    if (window.SG5V328 && window.SG5V328.busy()) {
      HERUN.retry++;
      clearTimeout(root && root.__v302t);
      var wait = root || D.querySelector('.rv-panes');
      wait.__v302t = setTimeout(function () { heavyPass(root); }, 240);
      return;
    }
    var list = sweepNodes(root);
    HERUN.calls++; HERUN.nodes = list.length;
    /* 노드를 8ms 어치씩만 만지고 다음 한가한 시간에 이어서 한다 — 한 프레임을 통째로 막지 않는다 */
    idleRun(list, fontFloorNode, function () {
      idleRun(list, radiusNode, function () {
        safe('units2', function () { fixUnits(root || D.querySelector('.rv-panes')); });
        safe('place', placeAllSegs);
        HERUN.done++;
        if (root && root.setAttribute) root.setAttribute('data-v302sweep', String(list.length));
      });
    });
  }
  function exposeRun() {
    try { window.__v302run = HERUN; } catch (e) {}
  }

  function boot() {
    injectCss();
    runAll();
    /* v382 — 예전: heavyPass 를 700·3000·9000ms 에 '.rv-panes *' 전체에 돌려 회당 1,000ms 안팎
       (fontFloor 559ms + radiusSweep 446ms) 메인 스레드를 막았다.
       이제 지금 보고 있는 탭만, 브라우저가 한가한 시간에 8ms 씩 나눠 처리한다. */
    exposeRun();
    /* ① 지금 보이는 탭부터 — 한가한 시간에 8ms 씩 나눠서 */
    idle(function () { heavyPass(activePane()); });
    /* ② 늦게 그려지는 카드(실거래·신문·385곳)를 따라 한 번 더 — 이미 맞은 노드는 건너뛴다 */
    [2200, 5000].forEach(function (ms) { setTimeout(function () { idle(function () { heavyPass(activePane()); }); }, ms); });
    /* ③ 나머지 탭은 눈에 띄지 않는 시간에 한 번 (예전처럼 화면을 막지 않고 조각내어) */
    setTimeout(function () { idle(function () { heavyPass(D.querySelector('.rv-panes')); }); }, 7000);
    /* ④ 접힌 카드를 펼치거나 목록이 새로 열리면 그 탭만 다시 */
    var sweepT = 0;
    D.addEventListener('click', function (ev) {
      var t2 = ev.target;
      if (!t2 || !t2.closest) return;
      if (!t2.closest('summary, button, [role="button"], .rv-subtab, .rv-tab')) return;
      clearTimeout(sweepT);
      sweepT = setTimeout(function () { idle(function () { heavyPass(activePane()); }); }, 480);
    }, true);
    setTimeout(function () { runAll(); placeAllSegs(); }, 1600);
    setTimeout(function () { runAll(); placeAllSegs(); }, 5200);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () {
      syncScrollEdge(); placeAllSegs();
      $$('#bigdata .bd-panel').forEach(function (p) { if (p.__sg5Draw) p.__sg5Draw(); });
    }, { passive: true });

    /* 탭 전환 · 다시 그려지는 카드 따라가기 */
    new MutationObserver(function () {
      applyTabClass();
      clearTimeout(boot.__t);
      boot.__t = setTimeout(function () {
        runAll();
        syncScrollEdge();
        /* 새로 연 탭은 그 탭만 무거운 훑기를 한 번 받는다 */
        idle(function () { heavyPass(activePane()); });
      }, 160);
    }).observe(D.body, { attributes: true, attributeFilter: ['data-rv-tab'] });

    var panes = $('rvPanes');
    if (panes && window.MutationObserver) {
      var t = 0;
      new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(function () {
          safe('rerun', runAll);
          /* 늦게 채워진 목록(실거래·뉴스·385곳)도 같은 탭 범위에서 다시 훑는다 */
          idle(function () { heavyPass(activePane()); });
        }, 260);
      }).observe(panes, { childList: true, subtree: true });
    }
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  [700, 1500, 2800, 4800, 7600].forEach(function (ms) {
    setTimeout(function () { safe('late', runAll); }, ms);
  });
})();
