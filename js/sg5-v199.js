/* ═══════════════════════════════════════════════════════════════════════════
   v199 · 고도화 배치 B (디자인 3종 + 구성 3종)
   ───────────────────────────────────────────────────────────────────────────
   5) 다크모드 리퀴드 글래스 정교화 — 카드 테두리·유리 캡슐·지도 클러스터/알약·
      그래프를 애플 다크모드처럼 눈부심 없는 대비로 일괄 보정
   6) 숫자 카운트업 & 스프링 터치 — MY BOX·핵심 수치 0→목표값(380ms, rAF 1패스,
      tabular-nums, prefers-reduced-motion 존중) + iOS 스프링 눌림 통일
   7) 모든 시트 아래로 끌어 닫기 — 지도 레이어·APK·설정·구역 상세·수첩 시트
   8) 내 정보 = 나만의 재개발 수첩 — MY BOX·찜한 자료·참여한 투표/의견 대시보드
   9) 공고·자료 북마크(☆/★) & NEW 점 — localStorage 저장, 수첩과 즉시 연동
  10) 단톡방 1장 요약 이미지 카드 — Canvas 1080×1620 PNG 저장/공유
   ───────────────────────────────────────────────────────────────────────────
   · 새 api/*.js 파일은 만들지 않는다(Vercel Hobby 함수 12개 제한).
   · 수치는 화면에 이미 있는 값(#rvMyStage·#smKpi*·#anDelayMonths 등)에서 읽는다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v199) return;
  window.__sg5v199 = 1;
  var V = 'v199';

  function $(id) { return document.getElementById(id); }
  function qsa(s, r) { try { return Array.prototype.slice.call((r || document).querySelectorAll(s)); } catch (e) { return []; } }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function txt(el) { return el ? String(el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function LSget(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function LSjson(k, d) { try { var v = localStorage.getItem(k); return v ? (JSON.parse(v) || d) : d; } catch (e) { return d; } }
  function LSset(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function kst() {
    var d = new Date();
    return new Date(d.getTime() + (d.getTimezoneOffset() * 60000) + (9 * 3600000));
  }
  function ymd(d) { d = d || kst(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  var WEEK = ['일', '월', '화', '수', '목', '금', '토'];
  function koreanDate(d) {
    d = d || kst();
    return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + WEEK[d.getDay()] + ')';
  }
  function shortDate(d) {
    d = d || kst();
    return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) + '. ' + WEEK[d.getDay()] + '요일';
  }
  function eok(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    var e = Math.floor(n / 100000000), m = Math.round((n % 100000000) / 10000);
    if (e && m) return e + '억 ' + m.toLocaleString() + '만';
    if (e) return e + '억';
    return m.toLocaleString() + '만';
  }
  var REDUCED = false;
  try { REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  /* ═══════════════════════════════════════════════════════════════════════
     1) CSS — 다크모드 보정 · 스프링 터치 · 수첩 · 별표 · 요약 카드
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* ── 6) 카운트업 숫자 ───────────────────────────────────────────── */
    '.v199-cu{font-variant-numeric:tabular-nums;-webkit-font-feature-settings:"tnum" 1;font-feature-settings:"tnum" 1;}',

    /* ── 6) iOS 스프링 눌림 — 주요 버튼·카드 통일 ──────────────────── */
    ':root[data-theme] :is(.ap-card,.arc-btn,.arc-tab,.arc-chip,.share-btn,.dl-btn,.sm-comp-card,.sm-period-btn,',
    '.v4-poll-opt,.rv-my-save,.type-tab,.news-refresh,.be-row,.sg5is-btn,.copy-btn,.an-more,.sg5-aps-go,',
    '.sg5is-tab,.sg5-rank-item,.sg5-set-row,.rv-subtab,.rv-tab,.v199-sc-btn,.v199-nb-chip,.v199-nb-go,',
    '.v199-nb-mini,.v199-star,.v199-nb-close){',
    '  transition:transform 300ms cubic-bezier(.34,1.56,.64,1),background-color 180ms ease,color 180ms ease,opacity 180ms ease;',
    '  will-change:auto;}',
    ':root[data-theme] :is(.ap-card,.arc-btn,.arc-tab,.arc-chip,.share-btn,.dl-btn,.sm-comp-card,.sm-period-btn,',
    '.v4-poll-opt,.rv-my-save,.type-tab,.news-refresh,.be-row,.sg5is-btn,.copy-btn,.sg5-aps-go,',
    '.sg5is-tab,.sg5-rank-item,.v199-sc-btn,.v199-nb-chip,.v199-nb-go,.v199-nb-mini,.v199-star):active{',
    '  transform:scale(.97);transition-duration:90ms;}',
    '@media (prefers-reduced-motion: reduce){',
    '  :root[data-theme] :is(.ap-card,.arc-btn,.arc-tab,.arc-chip,.share-btn,.dl-btn,.sm-comp-card,.sm-period-btn,',
    '  .v4-poll-opt,.rv-my-save,.type-tab,.news-refresh,.be-row,.sg5is-btn,.copy-btn,.sg5-aps-go,',
    '  .sg5is-tab,.sg5-rank-item,.v199-sc-btn,.v199-nb-chip,.v199-nb-go,.v199-nb-mini,.v199-star){transition:none!important;}',
    '  :root[data-theme] :is(.ap-card,.arc-btn,.arc-tab,.v4-poll-opt,.v199-sc-btn):active{transform:none;}',
    '}',

    /* ── 7) 끌어 내리기 ─────────────────────────────────────────────── */
    '.v199-drag{transition:none!important;will-change:transform;}',
    '.v199-grip{display:none;}',
    '.um-layer-card,.sg5-aps-sheet,.jb-panel{touch-action:pan-y;}',

    /* ── 8) 수첩 ────────────────────────────────────────────────────── */
    '.v199-nb{margin:0 0 14px;padding:15px 15px 13px;border-radius:20px;position:relative;overflow:hidden;',
    '  background:linear-gradient(158deg,#0B2A5B 0%,#123C79 46%,#0E2F63 100%);color:#EAF2FF;',
    '  box-shadow:0 16px 34px -20px rgba(8,28,64,.9),inset 0 1px 0 rgba(255,255,255,.14);}',
    '.v199-nb::after{content:"";position:absolute;right:-46px;top:-58px;width:168px;height:168px;border-radius:50%;',
    '  background:radial-gradient(circle,rgba(120,190,255,.34),rgba(120,190,255,0) 68%);pointer-events:none;}',
    '.v199-nb-h{display:flex;align-items:center;gap:10px;position:relative;z-index:1;}',
    '.v199-nb-h .v199-nb-ic{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;flex:0 0 34px;',
    '  background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.22);}',
    '.v199-nb-h .v199-nb-ic svg{width:18px;height:18px;color:#CFE6FF;}',
    '.v199-nb-h b{display:block;font-size:1.02rem;font-weight:800;letter-spacing:-.03em;line-height:1.25;}',
    '.v199-nb-h span{display:block;margin-top:2px;font-size:.68rem;font-weight:600;color:#A9C6E8;letter-spacing:-.01em;}',
    '.v199-nb-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:12px;position:relative;z-index:1;}',
    '.v199-nb-cell:nth-child(3){grid-column:1 / -1;}',
    '.v199-nb-cell{padding:9px 8px;border-radius:13px;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.13);min-width:0;}',
    '.v199-nb-cell span{display:block;font-size:.62rem;font-weight:700;color:#A6C3E4;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '.v199-nb-cell b{display:block;margin-top:3px;font-size:.86rem;font-weight:800;letter-spacing:-.03em;line-height:1.25;',
    '  font-variant-numeric:tabular-nums;word-break:keep-all;overflow-wrap:anywhere;}',
    '.v199-nb-cell.is-dim b{font-size:.72rem;font-weight:700;color:#BFD6F2;}',
    '.v199-nb-sec{margin-top:12px;position:relative;z-index:1;}',
    '.v199-nb-sec-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;}',
    '.v199-nb-sec-h b{font-size:.76rem;font-weight:800;color:#D7E7FA;letter-spacing:-.02em;}',
    '.v199-nb-sec-h em{font-style:normal;font-size:.64rem;font-weight:700;color:#9EB9DA;}',
    '.v199-nb-chips{display:flex;flex-wrap:wrap;gap:6px;}',
    '.v199-nb-chip{display:inline-flex;align-items:center;gap:5px;max-width:100%;padding:6px 9px;border-radius:999px;',
    '  border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.1);color:#E9F2FF;font-family:inherit;',
    '  font-size:.7rem;font-weight:700;letter-spacing:-.01em;cursor:pointer;}',
    '.v199-nb-chip .k{flex:0 0 auto;font-size:.6rem;font-weight:800;color:#8FB6E4;}',
    '.v199-nb-chip .t{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.v199-nb-chip .x{margin-left:2px;color:#9EB9DA;font-weight:900;}',
    '.v199-nb-empty{font-size:.72rem;font-weight:600;line-height:1.5;color:#A9C6E8;letter-spacing:-.01em;}',
    '.v199-nb-list{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:4px;}',
    '.v199-nb-list li{display:flex;align-items:flex-start;gap:6px;font-size:.72rem;font-weight:600;line-height:1.45;color:#DCE9F8;letter-spacing:-.01em;}',
    '.v199-nb-list li i{flex:0 0 auto;width:5px;height:5px;margin-top:6px;border-radius:50%;background:#7FB6F5;}',
    '.v199-nb-list li b{font-weight:800;color:#FFFFFF;}',
    '.v199-nb-go{width:100%;margin-top:12px;padding:11px;border-radius:14px;border:1px solid rgba(255,255,255,.24);',
    '  background:rgba(255,255,255,.14);color:#FFFFFF;font-family:inherit;font-size:.8rem;font-weight:800;letter-spacing:-.02em;cursor:pointer;',
    '  display:flex;align-items:center;justify-content:center;gap:6px;position:relative;z-index:1;}',
    '.v199-nb-go svg{width:15px;height:15px;}',
    '.v199-nb-mini{width:100%;margin:0 0 12px;padding:11px 12px;border-radius:16px;border:1px solid rgba(11,42,91,.16);',
    '  background:linear-gradient(150deg,#0B2A5B,#15427F);color:#EAF2FF;font-family:inherit;text-align:left;cursor:pointer;',
    '  display:flex;align-items:center;gap:10px;box-shadow:0 10px 24px -16px rgba(8,28,64,.9);}',
    '.v199-nb-mini .ic{width:18px;height:18px;flex:0 0 18px;color:#CFE6FF;}',
    '.v199-nb-mini b{display:block;font-size:.86rem;font-weight:800;letter-spacing:-.02em;}',
    '.v199-nb-mini span{display:block;margin-top:1px;font-size:.66rem;font-weight:600;color:#A9C6E8;}',
    ':root[data-theme="dark"] .v199-nb-mini{background:linear-gradient(150deg,#132C54,#1B3D74);border-color:rgba(255,255,255,.12);}',
    '.v199-nb-cta{display:flex;align-items:center;justify-content:center;gap:5px;width:100%;margin-top:8px;padding:9px;border-radius:12px;',
    '  border:1px dashed rgba(255,255,255,.32);background:rgba(255,255,255,.06);color:#DCEBFF;font-family:inherit;',
    '  font-size:.74rem;font-weight:800;letter-spacing:-.02em;cursor:pointer;}',

    /* 수첩 시트 */
    '#v199NoteSheet{position:fixed;inset:0;z-index:10020;display:none;align-items:flex-end;justify-content:center;',
    '  background:rgba(8,14,26,.5);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);}',
    '#v199NoteSheet.is-open{display:flex;}',
    '#v199NoteSheet .v199-ns-card{width:100%;max-width:520px;max-height:92dvh;overflow-y:auto;overscroll-behavior:contain;',
    '  background:var(--an-card,#fff);color:var(--ink,#191f28);border-radius:24px 24px 0 0;padding:8px 16px calc(20px + env(safe-area-inset-bottom,0px));',
    '  box-shadow:0 -18px 44px rgba(2,12,27,.3);animation:v199NsUp .28s cubic-bezier(.22,1,.36,1);}',
    '@keyframes v199NsUp{from{transform:translateY(26px);opacity:.4}to{transform:none;opacity:1}}',
    '.v199-ns-grab{width:38px;height:4px;border-radius:99px;background:rgba(148,163,184,.5);margin:2px auto 10px;}',
    '.v199-ns-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 2px 10px;}',
    '.v199-ns-hd b{font-size:1.02rem;font-weight:800;letter-spacing:-.02em;}',
    '.v199-nb-close{width:30px;height:30px;border-radius:999px;border:0;background:rgba(148,163,184,.16);',
    '  color:inherit;font-size:.95rem;line-height:1;cursor:pointer;}',
    ':root[data-theme="dark"] #v199NoteSheet .v199-ns-card{background:#131A24;color:#EAF1FB;}',
    '#v199NoteSheet .v199-nb-h{display:none;}',
    '#v199NoteSheet .v199-nb{margin-top:4px;}',
    '.v199-ns-sub{margin:-4px 2px 10px;font-size:.7rem;font-weight:600;color:var(--muted,#64748b);letter-spacing:-.01em;}',
    '@media (prefers-reduced-motion: reduce){#v199NoteSheet .v199-ns-card{animation:none;}}',

    /* ── 9) 별표 북마크 · NEW 점 ────────────────────────────────────── */
    '.v199-host{position:relative;}',
    '.v199-star{position:absolute;top:7px;right:7px;z-index:3;width:28px;height:28px;padding:0;border:0;border-radius:999px;',
    '  background:rgba(255,255,255,.72);color:#98A6B8;font-size:16px;line-height:1;cursor:pointer;display:grid;place-items:center;',
    '  -webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);box-shadow:0 1px 3px rgba(15,23,42,.14);}',
    '.v199-star.is-on{color:#E0A100;background:rgba(255,236,179,.92);}',
    ':root[data-theme="dark"] .v199-star{background:rgba(24,36,58,.82);color:#8FA3BC;}',
    ':root[data-theme="dark"] .v199-star.is-on{color:#FFCE4D;background:rgba(94,70,10,.55);}',
    '.np-item.v199-has-star{position:relative;grid-template-columns:22px minmax(0,1fr) 24px;}',
    '@media (max-width:560px){.np-item.v199-has-star{grid-template-columns:26px minmax(0,1fr) 24px;}}',
    '.np-item .v199-star{position:static;width:24px;height:24px;font-size:14px;align-self:start;background:transparent;box-shadow:none;}',
    '.np-item .v199-star.is-on{background:transparent;color:#E0A100;}',
    '.v199-new{display:inline-block;width:7px;height:7px;border-radius:50%;background:#FF3B30;margin-right:6px;',
    '  vertical-align:middle;box-shadow:0 0 0 2.5px rgba(255,59,48,.16);animation:v199NewPulse 2.4s ease-in-out infinite;}',
    '@keyframes v199NewPulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.82);opacity:.72}}',
    '@media (prefers-reduced-motion: reduce){.v199-new{animation:none;}}',
    '.v199-toast{position:fixed;left:50%;bottom:calc(88px + env(safe-area-inset-bottom,0px));transform:translate(-50%,10px);',
    '  z-index:10060;padding:9px 14px;border-radius:999px;background:rgba(17,24,39,.92);color:#fff;font-size:.76rem;font-weight:700;',
    '  letter-spacing:-.01em;opacity:0;pointer-events:none;transition:opacity .2s ease,transform .2s ease;max-width:86vw;text-align:center;}',
    '.v199-toast.is-on{opacity:1;transform:translate(-50%,0);}',

    /* ── 10) 단톡방 1장 요약 카드 ──────────────────────────────────── */
    '.v199-sc{display:flex;flex-direction:column;gap:12px;}',
    '.v199-sc-view{border-radius:20px;overflow:hidden;border:1px solid rgba(15,23,42,.09);background:#F6F8FB;',
    '  box-shadow:0 16px 34px -24px rgba(8,28,64,.75);}',
    '.v199-sc-view canvas{display:block;width:100%;height:auto;}',
    ':root[data-theme] .v199-sc-view{border-color:rgba(255,255,255,.08);}',
    '.v199-sc-btns{display:grid;grid-template-columns:1fr 1fr;gap:8px;}',
    '.v199-sc-btn{display:flex;align-items:center;justify-content:center;gap:6px;padding:13px 10px;border-radius:14px;',
    '  border:1px solid rgba(15,23,42,.12);background:#fff;color:#16233B;font-family:inherit;font-size:.84rem;font-weight:800;',
    '  letter-spacing:-.02em;cursor:pointer;}',
    '.v199-sc-btn svg{width:16px;height:16px;}',
    '.v199-sc-btn.primary{border-color:transparent;background:linear-gradient(180deg,#1E90FF,#0B6BE0);color:#fff;',
    '  box-shadow:0 8px 20px -10px rgba(11,107,224,.75);}',
    '.v199-sc-btn.kk{border-color:transparent;background:#FEE500;color:#3C1E1E;}',
    ':root[data-theme="dark"] .v199-sc-btn{background:#182233;border-color:rgba(255,255,255,.1);color:#E7EDF6;}',
    ':root[data-theme="dark"] .v199-sc-btn.primary{background:linear-gradient(180deg,#2E86E8,#1A5EC0);border-color:transparent;color:#fff;}',
    ':root[data-theme="dark"] .v199-sc-btn.kk{background:#FEE500;color:#3C1E1E;border-color:transparent;}',
    '.v199-sc-note{margin:0;font-size:.7rem;font-weight:600;line-height:1.55;color:var(--muted,#64748b);letter-spacing:-.01em;}',

    /* ── 5) 다크모드 리퀴드 글래스 정교화 ──────────────────────────── */
    /* 표면: 순수 검정 대신 한 단 밝은 중성 카드 + 흰 헤어라인 (애플 다크) */
    'html:root[data-theme="dark"]{',
    '  --v199-card:rgba(255,255,255,.045);',
    '  --v199-line:rgba(255,255,255,.075);',
    '  --v199-line-2:rgba(255,255,255,.115);',
    '  --v199-txt:#E7EDF6;',
    '  --v199-dim:#94A3B8;',
    '  --v199-blue:#61A6FF;',
    '  --border:rgba(255,255,255,.09);',
    '  --border-soft:rgba(255,255,255,.065);',
    '  --sky-line:rgba(255,255,255,.09);',
    '  --sky-line-2:rgba(255,255,255,.055);',
    '  --muted:#98A7BC;',
    '  --ink:#E7EDF6;',
    '  --ink-2:#B9C7DA;',
    '  --bg-soft:rgba(255,255,255,.07);',
    '}',
    'html:root[data-theme="dark"] body{background-color:#070C15;',
    '  background-image:radial-gradient(760px 420px at 50% -180px,rgba(28,110,200,.20),transparent 70%),',
    '  linear-gradient(rgba(140,180,230,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(140,180,230,.035) 1px,transparent 1px);}',
    /* 카드 표면 — 점 하나 가라앉힌 중성 유리 (강조 카드는 아래에서 따로) */
    'html:root[data-theme="dark"] :is(.arc-card:not(.is-active),.pdf-doc-card,.apt-card,.sm-kpi-card:not(.highlight),.sm-block,.sm-chart-card,.sm-table-card,',
    '.an-card,.ap-card:not(.is-hero),.v4-poll,.share-box,.stat-box,.bd-kpi,.calc-box,.loc-row,.att-panel,.dl-card,.dtl-card,',
    '.mye-card,.be-card,.sg5is-card){',
    '  background:var(--v199-card)!important;',
    '  border-color:var(--v199-line)!important;',
    '  box-shadow:inset 0 1px 0 rgba(255,255,255,.055),0 10px 26px -22px rgba(0,0,0,.95)!important;}',
    'html:root[data-theme="dark"] .ap-card.is-hero{',
    '  background:radial-gradient(120% 120% at 100% 0%,rgba(70,150,245,.15) 0%,rgba(70,150,245,0) 62%),rgba(255,255,255,.055)!important;',
    '  border-color:rgba(255,255,255,.1)!important;}',
    'html:root[data-theme="dark"] .sm-kpi-card.highlight{background:rgba(16,185,129,.11)!important;border-color:rgba(16,185,129,.34)!important;}',
    'html:root[data-theme="dark"] .um-layer-body .um-tg.is-on{background:rgba(255,255,255,.055)!important;color:var(--v199-txt)!important;}',
    'html:root[data-theme="dark"] .um-layer-body .um-tg.is-on .um-sw{background:var(--ios-green,#34C759)!important;}',
    'html:root[data-theme="dark"] .um-layer-body .um-hk[aria-expanded="true"]{background:rgba(255,255,255,.05)!important;color:var(--v199-txt)!important;}',
    /* 유리 캡슐 — 반투명 + 블러 + 흰 헤어라인 (지도·상단·알약) */
    'html:root[data-theme="dark"] :is(#sg5TickerBar,.rg-chip,.rg-map-hint,.um-layer-btn,.um-fs-chips .um-chip,',
    '.rg-map-hint .rg-zoom,.um-mini,.jb-head,.um-layer-head,.sg5-zd-header){',
    '  background:rgba(16,23,35,.76)!important;',
    '  -webkit-backdrop-filter:blur(22px) saturate(160%)!important;backdrop-filter:blur(22px) saturate(160%)!important;',
    '  border-color:rgba(255,255,255,.1)!important;',
    '  box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 10px 26px -18px rgba(0,0,0,.9)!important;color:var(--v199-txt)!important;}',
    'html:root[data-theme="dark"] .rg-chip.is-live{background:rgba(0,112,240,.82)!important;color:#fff!important;}',
    /* 지도 클러스터·알약 — 눈부신 흰 링 제거, 은은한 외곽선 */
    'html:root[data-theme="dark"] .um-clu{background:rgba(21,31,46,.94)!important;color:#A8C9F5!important;',
    '  border-color:rgba(150,185,235,.34)!important;',
    '  box-shadow:0 2px 9px -3px rgba(0,0,0,.85),0 0 0 2.5px rgba(8,14,24,.55)!important;}',
    'html:root[data-theme="dark"] .um-clu.is-big{background:linear-gradient(180deg,#2F7BF0,#1D5FD0)!important;color:#fff!important;',
    '  border-color:rgba(255,255,255,.5)!important;box-shadow:0 6px 16px -6px rgba(0,0,0,.85),0 0 0 2.5px rgba(8,14,24,.6)!important;}',
    'html:root[data-theme="dark"] .um-clu.is-mine{background:linear-gradient(180deg,#2F7BF0,#1B58C8)!important;border-color:rgba(255,255,255,.55)!important;}',
    /* 시트·모달 표면 */
    'html:root[data-theme="dark"] :is(.um-layer-card,.jb-panel,.sg5-aps-sheet,.sg5-set-backdrop,.news-modal,.pdf-modal,',
    '.sg5-auth-box,.sg5is-modal .sg5is-card){',
    '  background:#101826!important;color:var(--v199-txt)!important;',
    '  border-color:var(--v199-line)!important;',
    '  box-shadow:0 -18px 50px rgba(0,0,0,.55)!important;}',
    'html:root[data-theme="dark"] :is(.um-layer-body,.sg5-set-sec){border-color:var(--v199-line)!important;}',
    'html:root[data-theme="dark"] .um-layer-grab,html:root[data-theme="dark"] .jb-grab i,',
    'html:root[data-theme="dark"] .sg5-aps-grab,html:root[data-theme="dark"] .v199-ns-grab{background:rgba(255,255,255,.22)!important;}',
    /* 그래프 선명도 — 어두운 배경에서 묻히던 선/막대를 한 단 밝게 */
    'html:root[data-theme="dark"] .apt-card svg polyline[stroke="#e11d48"]{stroke:#FF8090!important;}',
    'html:root[data-theme="dark"] .apt-card svg circle[fill="#e11d48"]{fill:#FF8090!important;}',
    'html:root[data-theme="dark"] .apt-card svg polyline[stroke="#1d4ed8"]{stroke:#6DB2FF!important;}',
    'html:root[data-theme="dark"] .apt-card svg circle[fill="#1d4ed8"]{fill:#6DB2FF!important;}',
    'html:root[data-theme="dark"] :is(.bd-chart,.sm-bars,.sm-chart-card .sm-bar-axis){border-color:rgba(255,255,255,.09)!important;}',
    'html:root[data-theme="dark"] :is(.dl-chart-wrap,.v3-chart) svg line[stroke="#e2e8f0"]{stroke:rgba(255,255,255,.14)!important;}',
    'html:root[data-theme="dark"] :is(.bd-bar,.sm-bar){box-shadow:0 0 0 1px rgba(255,255,255,.05) inset;}',
    'html:root[data-theme="dark"] .sm-bars .sm-bar-fill{filter:saturate(1.06) brightness(1.08);}',
    'html:root[data-theme="dark"] :is(.dl-seg,.dl-period-tabs){background:rgba(255,255,255,.07)!important;}',
    'html:root[data-theme="dark"] :is(.dl-seg,.dl-period-tabs) button{color:#98A7BC!important;}',
    'html:root[data-theme="dark"] :is(.dl-seg,.dl-period-tabs) button.active{background:rgba(255,255,255,.16)!important;color:#fff!important;box-shadow:none!important;}',
    'html:root[data-theme="dark"] .dl-apt-pill{background:rgba(255,255,255,.06)!important;border-color:rgba(255,255,255,.1)!important;color:#B9C7DA!important;}',
    'html:root[data-theme="dark"] .dl-apt-pill.active{background:#2F7BF0!important;border-color:#2F7BF0!important;color:#fff!important;}',
    /* 링크·포인트 색 — 순백 대신 눈이 편한 톤 */
    'html:root[data-theme="dark"] a:not(.kk-btn):not(.btn-kakao){color:#6FAEFF;}',
    'html:root[data-theme="dark"] :is(.nh-kicker,.an-more,.np-more){color:#6FAEFF!important;}',
    'html:root[data-theme="dark"] :is(.v199-nb-cell b,.v199-nb-list li b){color:#fff;}'
  ].join('\n');

  function injectCss() {
    if (document.getElementById('sg5v199Css')) return;
    var st = document.createElement('style');
    st.id = 'sg5v199Css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* 작은 토스트 */
  var toastTimer = 0;
  function toast(msg) {
    var el = document.getElementById('v199Toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v199Toast';
      el.className = 'v199-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-on'); }, 2200);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     2) 숫자 카운트업 (0 → 목표값, 380ms, rAF 1패스)
     ═══════════════════════════════════════════════════════════════════════ */
  var CU_SEL = '.ap-num, #rvMyPay, #rvMyGain, #rvMyDays';
  var cuNodes = [];          /* {node, parts:[{pre,val,post,comma}], el} */
  var cuRunning = false;

  function collectTargets() {
    cuNodes = [];
    qsa(CU_SEL).forEach(function (el) {
      if (!el || el.nodeType !== 1) return;
      el.classList.add('v199-cu');
      /* v146의 기존 카운트업(620ms·MutationObserver)이 같은 글자를 다시 애니메이션하면
         서로 중간값을 목표로 삼아 숫자가 깨진다 → 이 요소들은 v199가 전담한다고 표시. */
      if (el.id === 'rvMyPay' || el.id === 'rvMyGain' || el.id === 'rvMyDays') {
        try { el.__sg5cu = true; } catch (e) {}
      }
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      var n;
      while ((n = walker.nextNode())) {
        var s = n.nodeValue;
        if (!s || !/\d/.test(s)) continue;
        var parts = [], last = 0, m;
        var re = /\d[\d,]*(?:\.\d+)?/g;
        while ((m = re.exec(s))) {
          parts.push({ pre: s.slice(last, m.index), raw: m[0], comma: m[0].indexOf(',') > -1 });
          last = m.index + m[0].length;
        }
        if (!parts.length) continue;
        parts[parts.length - 1].post = s.slice(last);
        for (var i = 0; i < parts.length - 1; i++) parts[i].post = '';
        cuNodes.push({ node: n, parts: parts, src: s });
      }
    });
  }

  function fmtNum(v, comma) {
    v = Math.max(0, Math.round(v));
    return comma ? v.toLocaleString('ko-KR') : String(v);
  }

  function countUp() {
    if (REDUCED) return;
    if (window.__sg5num204) return;   /* v204 숫자 카운트업이 전담한다(중복 애니메이션 방지) */
    if (cuRunning) return;            /* 도중에 다시 걸리면 먼저 것의 목표값을 망치지 않는다 */
    collectTargets();
    if (!cuNodes.length) return;
    var nodes = cuNodes;              /* 이번 패스는 자기 스냅샷만 쓴다 */
    cuRunning = true;
    var t0 = 0, DUR = 380;
    function frame(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / DUR);
      var e = 1 - Math.pow(1 - k, 3);
      for (var i = 0; i < nodes.length; i++) {
        var it = nodes[i];
        if (!it.node || !it.node.parentNode) continue;
        var out = '';
        for (var j = 0; j < it.parts.length; j++) {
          var p = it.parts[j];
          var val = parseFloat(String(p.raw).replace(/,/g, '')) || 0;
          out += p.pre + fmtNum(val * e, p.comma);
        }
        out += it.parts[it.parts.length - 1].post || '';
        try { it.node.nodeValue = out; } catch (err) {}
      }
      if (k < 1) requestAnimationFrame(frame);
      else { cuRunning = false; }
    }
    requestAnimationFrame(frame);
  }

  var cuAt = 0;
  function countUpSoon(delay) {
    var now = Date.now();
    if (now - cuAt < 500) return;   /* 연속 호출 방지 */
    cuAt = now;
    setTimeout(function () { try { countUp(); } catch (e) {} }, delay || 0);
  }

  function initCountUp() {
    /* 먼저 v146 카운터에서 MY BOX 글자를 떼어 낸다(경합 방지) */
    ['rvMyPay', 'rvMyGain', 'rvMyDays'].forEach(function (id) {
      var el = $(id);
      if (el) { try { el.__sg5cu = true; } catch (e) {} }
    });
    /* 첫 진입 */
    countUpSoon(140);
    /* 탭 전환·홈 복귀 */
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-tab],[data-nav-action],.rv-tab') : null;
      if (!t) return;
      countUpSoon(260);
    }, true);
    /* MY BOX 저장 → 카드 다시 그려진 뒤 */
    var save = window.rvSaveMy;
    if (typeof save === 'function' && !save.__v199) {
      var wrapped = function () {
        var r = save.apply(this, arguments);
        countUpSoon(320);
        return r;
      };
      wrapped.__v199 = 1;
      window.rvSaveMy = wrapped;
    }
    /* 화면에 들어올 때 한 번 더 (스크롤로 늦게 볼 때) */
    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (rows) {
        rows.forEach(function (row) {
          if (row.isIntersecting) { countUpSoon(60); io.disconnect(); }
        });
      }, { threshold: 0.35 });
      var host = $('apNumbers') || $('rvMy');
      if (host) io.observe(host);
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     3) 시트 아래로 끌어 닫기
     ═══════════════════════════════════════════════════════════════════════ */
  function bindDrag(cfg) {
    var sheet = typeof cfg.sheet === 'string' ? document.querySelector(cfg.sheet) : cfg.sheet;
    if (!sheet) return false;
    var card = sheet.querySelector(cfg.card);
    if (!card) return false;
    if (card.__v199drag) return true;
    /* v212 — 지도 레이어·구역 상세 시트는 3단 스냅(v212)이 직접 끈다.
       같은 손짓에 두 리스너가 붙으면 시트가 튀므로 여기서는 건너뛴다. */
    if (window.__sg5v212 && card.matches && card.matches('.jb-panel,.um-layer-card')) return true;
    card.__v199drag = 1;

    var startY = 0, startX = 0, dy = 0, mode = '', t0 = 0, active = false;

    function scrollEl() {
      if (!cfg.scroll) return null;
      if (cfg.scroll === 'self') return card;
      return sheet.querySelector(cfg.scroll);
    }

    card.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      if (cfg.handle && !e.target.closest(cfg.handle)) return;
      var sc = scrollEl();
      if (sc && sc.scrollTop > 0) { mode = 'lock'; return; }
      mode = ''; active = false; dy = 0;
      startY = e.touches[0].clientY;
      startX = e.touches[0].clientX;
      t0 = Date.now();
    }, { passive: true });

    card.addEventListener('touchmove', function (e) {
      if (mode === 'lock' || e.touches.length !== 1) return;
      var y = e.touches[0].clientY, x = e.touches[0].clientX;
      var dY = y - startY, dX = x - startX;
      if (!mode) {
        if (Math.abs(dY) < 7 && Math.abs(dX) < 7) return;
        if (Math.abs(dY) <= Math.abs(dX)) { mode = 'lock'; return; }
        var sc = scrollEl();
        if (dY < 0 || (sc && sc.scrollTop > 0)) { mode = 'lock'; return; }
        mode = 'drag';
        active = true;
        card.classList.add('v199-drag');
      }
      if (!active) return;
      dy = Math.max(0, dY);
      if (e.cancelable) e.preventDefault();
      card.style.transform = 'translate3d(0,' + dy + 'px,0)';
      if (cfg.scrim) {
        var s = sheet.querySelector(cfg.scrim);
        if (s) s.style.opacity = String(Math.max(0, 1 - dy / 320));
      }
    }, { passive: false });

    function end() {
      if (!active) { mode = ''; return; }
      active = false; mode = '';
      card.classList.remove('v199-drag');
      var h = card.offsetHeight || 420;
      var speed = dy / Math.max(1, Date.now() - t0);
      if (dy > Math.min(150, h * 0.24) || speed > 0.6) {
        card.style.transition = 'transform 190ms cubic-bezier(.32,.72,0,1)';
        card.style.transform = 'translate3d(0,100%,0)';
        setTimeout(function () {
          card.style.transition = '';
          card.style.transform = '';
          try { cfg.close(); } catch (e) {}
        }, 180);
      } else {
        card.style.transition = 'transform 300ms cubic-bezier(.34,1.56,.64,1)';
        card.style.transform = 'translate3d(0,0,0)';
        if (cfg.scrim) {
          var s = sheet.querySelector(cfg.scrim);
          if (s) s.style.opacity = '';
        }
        setTimeout(function () { card.style.transition = ''; card.style.transform = ''; }, 320);
      }
    }
    card.addEventListener('touchend', end);
    card.addEventListener('touchcancel', end);
    return true;
  }

  function clickClose(sel) {
    return function () {
      var b = document.querySelector(sel);
      if (b) b.click();
    };
  }

  function buildNoteSheet() {
    if (document.getElementById('v199NoteSheet')) return;
    var d = document.createElement('div');
    d.id = 'v199NoteSheet';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-modal', 'true');
    d.setAttribute('aria-label', '나만의 재개발 수첩');
    d.innerHTML = '<div class="v199-ns-card" role="document">'
      + '  <div class="v199-ns-grab" aria-hidden="true"></div>'
      + '  <div class="v199-ns-hd"><b>나만의 재개발 수첩</b>'
      + '    <button type="button" class="v199-nb-close" data-v199-ns-close aria-label="닫기">✕</button></div>'
      + '  <div class="v199-ns-sub">내 권리·찜한 자료·참여 기록 · 이 기기에만 저장</div>'
      + '  <div id="v199NoteSheetBody"></div>'
      + '</div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) {
      if (e.target === d || e.target.closest('[data-v199-ns-close]')) closeNoteSheet();
    });
    bindDrag({
      sheet: '#v199NoteSheet', card: '.v199-ns-card', scroll: '.v199-ns-card',
      close: closeNoteSheet, scrim: null
    });
  }
  function openNoteSheet() {
    buildNoteSheet();
    renderNotebook();
    var s = document.getElementById('v199NoteSheet');
    if (s) { s.classList.add('is-open'); document.body.classList.add('sg5-aps-open'); }
  }
  function closeNoteSheet() {
    var s = document.getElementById('v199NoteSheet');
    if (s) { s.classList.remove('is-open'); document.body.classList.remove('sg5-aps-open'); }
  }

  function initSwipe() {
    bindDrag({ sheet: '#umLayerSheet', card: '.um-layer-card', scroll: 'self', scrim: '.um-layer-scrim',
      close: function () { if (typeof window.sg5MapLayerClose === 'function') window.sg5MapLayerClose(); } });
    bindDrag({ sheet: '#sg5ApkSheet', card: '.sg5-aps-sheet', scroll: 'self',
      close: function () { if (typeof window.sg5CloseApkSheet === 'function') window.sg5CloseApkSheet(); } });
    /* v206 · 설정 화면은 시트가 아니라 풀스크린 페이지다. 맨 위에서 손가락을 아래로
       내리면(또는 화면을 내리다 스크롤이 0에 닿으면) 시트처럼 닫혀 "팅겨" 보였다.
       그래서 당겨서 닫기를 끄고, 닫기는 ‹ 뒤로 버튼·폰 뒤로가기로만 한다. */
    bindDrag({ sheet: '#jbSheet', card: '.jb-panel', scroll: '#jbBody',
      close: clickClose('#jbClose') });
    bindDrag({ sheet: '.sg5-rank-modal', card: '.sg5-rank-card,.sg5is-card', scroll: '.sg5is-body',
      close: function () { if (typeof window.sg5CloseRankModal === 'function') window.sg5CloseRankModal(); } });
    bindDrag({ sheet: '#sg5AptModal', card: '.news-modal', scroll: '#aptModalBody',
      close: clickClose('#aptModalCloseBtn') });
  }

  /* 시트는 필요할 때 만드는 것들이 있어(#jbSheet 등) 생길 때마다 다시 건다 */
  function watchSheets() {
    if (!window.MutationObserver || window.__sg5v199SheetWatch) return;
    window.__sg5v199SheetWatch = 1;
    var t = 0;
    new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(function () { try { initSwipe(); } catch (e) {} }, 180);
    }).observe(document.body, { childList: true });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     4) 북마크 · NEW 점
     ═══════════════════════════════════════════════════════════════════════ */
  var K_BM = 'sg5_bm_v1';
  var K_SEEN = 'sg5_new_seen_v1';
  var BMS = LSjson(K_BM, {}) || {};
  var SEEN = LSjson(K_SEEN, {}) || {};
  var KIND_LABEL = { pdf: '자료', arc: '자료', news: '뉴스', dtl: '고시', notice: '공지' };
  var KIND_GO = { pdf: 'archive', arc: 'archive', news: 'news', dtl: 'docTimeline', notice: 'anNotice' };

  function bmSave() { LSset(K_BM, JSON.stringify(BMS)); }
  function seenSave() { LSset(K_SEEN, JSON.stringify(SEEN)); }
  function bmCount() { return Object.keys(BMS).length; }

  function addStar(host, meta) {
    if (!host || host.querySelector(':scope > .v199-star')) return;
    host.classList.add('v199-host');
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'v199-star' + (BMS[meta.k] ? ' is-on' : '');
    b.setAttribute('data-v199-bm', meta.k);
    b.setAttribute('aria-pressed', BMS[meta.k] ? 'true' : 'false');
    b.setAttribute('aria-label', (BMS[meta.k] ? '북마크 해제 — ' : '북마크에 저장 — ') + meta.title.slice(0, 40));
    b.title = '내 수첩에 저장';
    b.textContent = BMS[meta.k] ? '★' : '☆';
    b.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      toggleBm(meta);
    });
    host.appendChild(b);
  }

  function toggleBm(meta) {
    if (BMS[meta.k]) {
      delete BMS[meta.k];
      toast('수첩에서 뺐어요');
    } else {
      BMS[meta.k] = { k: meta.k, kind: meta.kind, title: meta.title, sub: meta.sub || '', go: KIND_GO[meta.kind] || '', ts: Date.now() };
      toast('내 수첩에 저장했어요 ★');
    }
    bmSave();
    syncStars();
    renderNotebook();
  }

  function syncStars() {
    qsa('[data-v199-bm]').forEach(function (b) {
      var k = b.getAttribute('data-v199-bm');
      var on = !!BMS[k];
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.textContent = on ? '★' : '☆';
      var t = (BMS[k] && BMS[k].title) || '';
      b.setAttribute('aria-label', (on ? '북마크 해제' : '북마크에 저장') + (t ? ' — ' + t.slice(0, 40) : ''));
    });
  }

  function dateFromText(s) {
    var m = String(s || '').match(/(20\d{2})\s*[.\-\/]\s*(\d{1,2})\s*[.\-\/]\s*(\d{1,2})/);
    if (!m) return null;
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }
  function daysAgo(d) {
    if (!d) return 9999;
    var now = kst();
    var a = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    var b = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.round((a - b) / 86400000);
  }
  function addNewDot(host, titleEl, key, isNew, onClickKey) {
    if (!host || !titleEl || !isNew) return;
    if (titleEl.querySelector('.v199-new')) return;
    var dot = document.createElement('i');
    dot.className = 'v199-new';
    dot.setAttribute('data-v199-new', key);
    dot.setAttribute('title', '아직 안 읽은 새 소식');
    dot.setAttribute('aria-label', '새 소식');
    titleEl.insertBefore(dot, titleEl.firstChild);
    host.setAttribute('data-v199-new-host', key);
  }

  function decorateStars() {
    /* 뉴스 */
    qsa('#newsPaperRoot .np-item').forEach(function (item) {
      var hl = item.querySelector('.np-hl');
      if (!hl) return;
      var id = item.getAttribute('data-news-id') || txt(hl);
      item.classList.add('v199-has-star');
      addStar(item, { k: 'news:' + id, kind: 'news', title: txt(hl), sub: txt(item.querySelector('.np-src')) });
      /* NEW 점 — 오늘 신문에서 아직 안 읽은 기사 */
      var unread = !item.classList.contains('is-read');
      addNewDot(item, hl, 'news:' + id, unread);
    });
    /* 자료실 PDF·문서 */
    qsa('#archive .arc-slot').forEach(function (slot) {
      var card = slot.querySelector('.pdf-doc-card');
      var titleEl = slot.querySelector('.post-title');
      var meta = slot.querySelector('.post-meta');
      if (card && titleEl) {
        var onclick = card.getAttribute('onclick') || '';
        var m = onclick.match(/openPdfModal\('([^']+)'\)/);
        var key = 'pdf:' + (m ? m[1] : txt(titleEl).slice(0, 40));
        addStar(card, { k: key, kind: 'pdf', title: txt(titleEl), sub: meta ? txt(meta) : '' });
        var d = dateFromText(meta ? txt(meta) : '');
        addNewDot(card, titleEl, key, daysAgo(d) <= 21 && !SEEN[key]);
        card.__v199key = key;
      }
      var arc = slot.querySelector('.arc-card');
      var arcT = slot.querySelector('.arc-title');
      if (arc && arcT) {
        var akey = 'arc:' + txt(arcT).slice(0, 60);
        addStar(arc, { k: akey, kind: 'arc', title: txt(arcT), sub: txt(slot.querySelector('.arc-cat')) });
        var ad = dateFromText(txt(arcT));
        addNewDot(arc, arcT, akey, daysAgo(ad) <= 21 && !SEEN[akey]);
        arc.__v199key = akey;
      }
    });
    /* 고시·공문 타임라인 카드 */
    qsa('#docTimeline .dtl-item').forEach(function (item) {
      var card = item.querySelector('.dtl-card, .dtl-b');
      var t = item.querySelector('.dtl-t');
      if (!card || !t) return;
      var dEl = item.querySelector('.dtl-date');
      var key = 'dtl:' + txt(t).slice(0, 60);
      addStar(card, { k: key, kind: 'dtl', title: txt(t), sub: dEl ? txt(dEl) : '' });
      var d = dateFromText(txt(dEl));
      addNewDot(card, t, key, daysAgo(d) <= 21 && !SEEN[key]);
      card.__v199key = key;
    });
    /* 공지사항 줄 */
    qsa('.an-notice .an-row').forEach(function (row) {
      var b = row.querySelector('b');
      if (!b) return;
      var dEl = row.querySelector('em');
      var key = 'notice:' + txt(b).slice(0, 60);
      var d = dateFromText(txt(dEl));
      addNewDot(row, b, key, daysAgo(d) <= 21 && !SEEN[key]);
      row.__v199key = key;
    });
  }

  function markSeen(key) {
    if (!key || SEEN[key]) return;
    SEEN[key] = 1;
    seenSave();
    qsa('[data-v199-new="' + key.replace(/"/g, '\\"') + '"]').forEach(function (d) {
      var p = d.parentNode;
      if (d.parentNode) d.parentNode.removeChild(d);
    });
  }

  function initStars() {
    decorateStars();
    /* 카드 클릭 → 읽음 처리 (NEW 점 제거) */
    document.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      if (e.target.closest('.v199-star')) return;
      var host = e.target.closest('[data-v199-new-host], .arc-slot .pdf-doc-card, .arc-slot .arc-card, #docTimeline .dtl-card, .an-notice .an-row');
      if (!host) return;
      var key = host.getAttribute('data-v199-new-host') || host.__v199key;
      if (key) setTimeout(function () { markSeen(key); }, 40);
    }, true);
    /* 뉴스는 읽음 상태가 바뀌므로 다시 칠한다 */
    var root = document.getElementById('newsPaperRoot');
    if (root && window.MutationObserver) {
      var t = 0;
      new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(function () { try { decorateStars(); syncStars(); } catch (e) {} }, 120);
      }).observe(root, { childList: true });
    }
    setTimeout(function () { decorateStars(); syncStars(); }, 1200);
    setTimeout(function () { decorateStars(); syncStars(); }, 3200);
    setTimeout(function () { decorateStars(); syncStars(); }, 6400);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     5) 나만의 재개발 수첩
     ═══════════════════════════════════════════════════════════════════════ */
  var TYPES_MAP = {
    '450000000': '59타입(25평)', '627780000': '84타입(34평)', '740000000': '99타입(40평)',
    '860000000': '116타입', '940000000': '127타입', '780000000': '95T타입', '840000000': '103T타입'
  };

  function myBox() {
    var d = LSjson('sg5_my_home_v1', null);
    if (d && typeof d.right === 'number' && d.right > 0 && d.price) return d;
    return null;
  }

  function pollSummary() {
    var out = [];
    qsa('.v4-poll').forEach(function (card) {
      var q = card.querySelector('.v4-poll-q');
      var mine = card.querySelector('.v4-poll-opt.mine');
      if (!q || !mine) return;
      var label = mine.querySelector('.v4-po-label');
      var t = label ? txt(label).replace(/^✓\s*/, '') : '';
      out.push({ q: txt(q).replace(/^[①②③④⑤]\s*/, ''), a: t });
    });
    return out;
  }

  function myComments() {
    var nick = txt($('sg5AuthTopBtn'));
    if (!nick || /로그인|내 정보/.test(nick)) return 0;
    nick = nick.replace(/[✔\s]+$/, '');
    var n = 0;
    qsa('#cmtList .cmt-item .cmt-nick').forEach(function (el) {
      if (txt(el).indexOf(nick) === 0) n++;
    });
    return n;
  }

  function readStat(label) {
    var hit = '';
    qsa('.an-stats .an-stat').forEach(function (el) {
      if (txt(el).indexOf(label) > -1 && !hit) {
        var b = el.querySelector('b');
        if (b) hit = txt(b);
      }
    });
    return hit;
  }

  function notebookHTML() {
    var d = myBox();
    var bms = Object.keys(BMS).map(function (k) { return BMS[k]; }).sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    var polls = pollSummary();
    var cmtN = myComments();

    var cells = '';
    if (d) {
      var price = Number(d.price) || 627780000;
      var pay = Math.max(0, price - d.right);
      var refund = Math.max(0, d.right - price);
      cells += '<div class="v199-nb-cell"><span>내 권리가액</span><b>' + esc(eok(d.right)) + '</b></div>'
        + '<div class="v199-nb-cell"><span>관심 평형</span><b>' + esc(TYPES_MAP[String(price)] || '선택 평형') + '</b></div>'
        + '<div class="v199-nb-cell"><span>' + (refund > 0 ? '예상 환급' : '예상 분담금') + '</span><b>' + esc(eok(refund > 0 ? refund : pay)) + ' 원</b></div>';
    } else {
      cells += '<div class="v199-nb-cell is-dim"><span>내 권리가액</span><b>아직 없음</b></div>'
        + '<div class="v199-nb-cell is-dim"><span>관심 평형</span><b>아직 없음</b></div>'
        + '<div class="v199-nb-cell is-dim"><span>예상 분담금</span><b>아직 없음</b></div>';
    }

    var chips = '';
    if (bms.length) {
      chips = bms.slice(0, 6).map(function (b) {
        return '<button type="button" class="v199-nb-chip" data-v199-jump="' + esc(b.k) + '">'
          + '<span class="k">' + esc(KIND_LABEL[b.kind] || '자료') + '</span>'
          + '<span class="t">' + esc(String(b.title || '')) + '</span></button>';
      }).join('');
      if (bms.length > 6) chips += '<span class="v199-nb-empty">외 ' + (bms.length - 6) + '개</span>';
    } else {
      chips = '<span class="v199-nb-empty">공고·뉴스·자료 카드의 ☆를 누르면 여기에 모입니다.</span>';
    }

    var join = '';
    if (polls.length) {
      join += polls.map(function (p) {
        return '<li><i aria-hidden="true"></i><span>' + esc(p.q) + ' — <b>' + esc(p.a) + '</b></span></li>';
      }).join('');
    }
    if (cmtN > 0) join += '<li><i aria-hidden="true"></i><span>조합원 의견 <b>' + cmtN + '건</b> 남김</span></li>';
    if (!join) join = '<li><i aria-hidden="true"></i><span>아직 참여한 투표·의견이 없습니다. <b>투표</b>와 <b>조합원 의견</b>에 한 번씩 남겨 보세요.</span></li>';

    return '<div class="v199-nb">'
      + '  <div class="v199-nb-h">'
      + '    <span class="v199-nb-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.2c2.4-1 4.9-1 7.4.5v13c-2.5-1.5-5-1.5-7.4-.5Z"/><path d="M20 5.2c-2.4-1-4.9-1-7.4.5v13c2.5-1.5 5-1.5 7.4-.5Z"/><path d="M12 5.7v13"/></svg></span>'
      + '    <div><b>나만의 재개발 수첩</b><span>내 권리·찜한 자료·참여 기록을 한눈에 · 이 기기에만 저장</span></div>'
      + '  </div>'
      + '  <div class="v199-nb-grid">' + cells + '</div>'
      + (d ? '' : '  <button type="button" class="v199-nb-cta" data-v199-go-my>내 권리가액·관심 평형 30초 설정 ›</button>')
      + '  <div class="v199-nb-sec">'
      + '    <div class="v199-nb-sec-h"><b>찜한 공고·자료</b><em>' + bms.length + '개</em></div>'
      + '    <div class="v199-nb-chips">' + chips + '</div>'
      + '  </div>'
      + '  <div class="v199-nb-sec">'
      + '    <div class="v199-nb-sec-h"><b>내가 참여한 투표·의견</b><em>' + (polls.length + (cmtN ? 1 : 0)) + '건</em></div>'
      + '    <ul class="v199-nb-list">' + join + '</ul>'
      + '  </div>'
      + '  <button type="button" class="v199-nb-go" data-v199-go-share>'
      + '    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.4 14.4v3.8a2.2 2.2 0 0 0 2.2 2.2h10.8a2.2 2.2 0 0 0 2.2-2.2v-3.8"/><path d="M12 15.4V3.2M7.9 7.3 12 3.2l4.1 4.1"/></svg>'
      + '    단톡방 1장 요약 이미지 만들기</button>'
      + '</div>';
  }

  function renderNotebook() {
    var full = $('v199NoteBody');
    if (full) full.innerHTML = notebookHTML();
    var sheet = $('v199NoteSheetBody');
    if (sheet) sheet.innerHTML = notebookHTML();
  }

  var nbBound = false;
  function initNotebook() {
    /* v219 · 마이페이지는 Bento 위젯 그리드로 개편됐다. 수첩은 전용 시트
       (#v199NoteSheet)에서만 보여 주고, 마이페이지 안에는 끼워 넣지 않는다. */
    if (nbBound) { renderNotebook(); return; }
    nbBound = true;
    /* 로그인 안 했을 때 — 로그인 창 맨 위에 수첩 바로가기 */
    var authBox = document.querySelector('#sg5AuthModal .sg5-auth-box');
    if (authBox && !authBox.querySelector('.v199-nb-mini')) {
      var mini = document.createElement('button');
      mini.type = 'button';
      mini.className = 'v199-nb-mini';
      mini.innerHTML = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.2c2.4-1 4.9-1 7.4.5v13c-2.5-1.5-5-1.5-7.4-.5Z"/><path d="M20 5.2c-2.4-1-4.9-1-7.4.5v13c2.5-1.5 5-1.5 7.4-.5Z"/><path d="M12 5.7v13"/></svg>'
        + '<span><b>나만의 재개발 수첩</b><span>로그인 없이 찜한 자료 · MY BOX 보기</span></span>';
      mini.addEventListener('click', function (e) { e.preventDefault(); openNoteSheet(); });
      var hd = authBox.querySelector('.sg5-auth-hd');
      if (hd && hd.nextSibling) authBox.insertBefore(mini, hd.nextSibling);
      else authBox.insertBefore(mini, authBox.firstChild);
    }
    /* 수첩 안에서의 클릭 처리 (찜 이동·요약 이동·MY BOX 설정) */
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target : null;
      if (!t) return;
      var jump = t.closest('[data-v199-jump]');
      if (jump) {
        e.preventDefault();
        var k = jump.getAttribute('data-v199-jump');
        var target = document.querySelector('[data-v199-bm="' + k.replace(/"/g, '\\"') + '"]');
        var host = target ? target.parentElement : null;
        closeNoteSheet();
        if (host) {
          if (typeof window.sg5JumpTo === 'function') {
            var bid = host.closest('.arc-slot') ? 'archive' : (host.closest('#newsPaperRoot') ? 'news' : '');
            if (bid) window.sg5JumpTo(bid);
          }
          setTimeout(function () {
            host.scrollIntoView({ behavior: 'smooth', block: 'center' });
            host.classList.add('ph-flash');
            setTimeout(function () { host.classList.remove('ph-flash'); }, 1600);
            if (host.classList.contains('np-item')) host.click();
          }, 260);
        } else {
          var go = (BMS[k] && BMS[k].go) || '';
          if (go && window.sg5JumpTo) window.sg5JumpTo(go);
          toast('그 화면에서 카드를 찾지 못했어요');
        }
        return;
      }
      var goShare = t.closest('[data-v199-go-share]');
      if (goShare) {
        e.preventDefault();
        closeNoteSheet();
        /* v310 — 홈 1장 요약 카드를 지웠으니(#16031) 그 이미지를 바로 띄운다 */
        if (typeof window.SG5ShareOne === 'function') { window.SG5ShareOne(); return; }
        if (typeof window.sg5JumpTo === 'function') window.sg5JumpTo('sg5ShareCard');
        setTimeout(function () {
          var b = document.getElementById('v199ScShare');
          if (b) b.classList.add('ph-flash');
          setTimeout(function () { if (b) b.classList.remove('ph-flash'); }, 1700);
        }, 520);
        return;
      }
      var myGo = t.closest('[data-v199-go-my]');
      if (myGo) {
        e.preventDefault();
        closeNoteSheet();
        if ($('sg5MyPageModal')) $('sg5MyPageModal').classList.remove('is-open');
        if (typeof window.anToggleMy === 'function') { try { window.anToggleMy(); } catch (err) {} }
        if (window.sg5JumpTo) window.sg5JumpTo('rvMy');
      }
    }, false);
    /* 모달이 열릴 때마다 최신 값으로 */
    var mp = $('sg5MyPageModal');
    if (mp && window.MutationObserver) {
      new MutationObserver(function () {
        if (mp.classList.contains('is-open')) setTimeout(renderNotebook, 60);
      }).observe(mp, { attributes: true, attributeFilter: ['class'] });
    }
    setTimeout(renderNotebook, 900);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     6) 단톡방 1장 요약 이미지 카드
     ═══════════════════════════════════════════════════════════════════════ */
  function readStage() {
    var raw = txt($('rvMyStage'));
    var m = raw.match(/(\d+)\s*\/\s*(\d+)/);
    var name = raw.indexOf('·') > -1 ? raw.split('·')[1].trim() : '사업시행인가';
    return { cur: m ? m[1] : '4', all: m ? m[2] : '8', name: name || '사업시행인가' };
  }
  function readMonths() {
    var m = txt($('anDelayMonths')).match(/\d+/);
    if (m) return m[0];
    var t = txt($('sg5TickerBar')) + ' ' + txt($('anNotice'));
    var mm = t.match(/(\d+)\s*개월/);
    return mm ? mm[1] : '28';
  }
  function readDday() {
    var el = $('dtlDday');
    if (!el) return 'D-26';
    var head = el.firstChild && el.firstChild.nodeType === 3 ? el.firstChild.textContent : el.textContent;
    var m = (head || '').match(/D\s*-?\s*\d{1,3}/);
    return m ? m[0].replace(/\s+/g, '') : 'D-26';
  }
  function shareData() {
    var stage = readStage();
    var my = myBox();
    var compLabel = txt($('smKpiCompLabel')) || '포레스티지 시세';
    var compSub = txt($('smKpiCompSub')).split('·')[0].trim() || '1년 평균';
    var d = {
      dateLabel: shortDate(),
      fullDate: koreanDate(),
      stage: stage,
      months: readMonths(),
      sg5Price: txt($('smKpiSg5Price')) || '6억 2,778만',
      sg5Sub: txt($('smKpiSg5Sub')) || '84타입 · 34평',
      compLabel: compLabel,
      compPrice: txt($('smKpiCompPrice')) || '9억 4,900만',
      compSub: compSub,
      my: null,
      dday: readDday(),
      notice: '',
      news: ''
    };
    if (my) {
      var price = Number(my.price) || 627780000;
      var pay = Math.max(0, price - my.right);
      var refund = Math.max(0, my.right - price);
      d.my = { type: TYPES_MAP[String(price)] || '선택 평형', pay: refund > 0 ? refund : pay, refund: refund > 0, right: my.right };
    } else {
      d.margin = txt($('smKpiMarginVal'));
      d.marginSub = txt($('smKpiMarginSub')).split('·')[0].trim();
    }
    var n = document.querySelector('.an-notice .an-row b');
    if (n) d.notice = txt(n);
    var w = document.querySelector('#newsPaperRoot .np-item .np-hl');
    if (w) d.news = txt(w);
    return d;
  }

  function roundRect(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  function wrapText(g, text, x, y, maxW, lineH, maxLines) {
    var words = String(text || '').split(/\s+/);
    var line = '', lines = [];
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (g.measureText(test).width > maxW && line) {
        lines.push(line);
        line = words[i];
        if (lines.length === maxLines) break;
      } else line = test;
    }
    if (lines.length < maxLines && line) lines.push(line);
    if (lines.length === maxLines) {
      /* 마지막 줄이 잘렸으면 말줄임 */
      var joined = lines.join(' ');
      if (joined.length < String(text).length) {
        var last = lines[maxLines - 1];
        while (g.measureText(last + '…').width > maxW && last.length > 1) last = last.slice(0, -1);
        lines[maxLines - 1] = last + '…';
      }
    }
    for (var j = 0; j < lines.length; j++) g.fillText(lines[j], x, y + j * lineH);
    return lines.length;
  }

  var FONT = '"Pretendard Variable","Pretendard","Apple SD Gothic Neo","Noto Sans KR",-apple-system,sans-serif';

  function drawCard(cv) {
    var d = shareData();
    var W = 1080, H = 1400, PX = 72;
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    g.clearRect(0, 0, W, H);
    function f(size, weight) { g.font = (weight || 700) + ' ' + size + 'px ' + FONT; }

    /* 배경 */
    g.fillStyle = '#F5F7FB';
    g.fillRect(0, 0, W, H);
    var bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, 'rgba(219,234,254,.75)');
    bg.addColorStop(.42, 'rgba(245,247,251,0)');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    var top = g.createLinearGradient(0, 0, W, 0);
    top.addColorStop(0, '#1688F0');
    top.addColorStop(1, '#0B5FBD');
    g.fillStyle = top;
    g.fillRect(0, 0, W, 14);

    /* 헤더 */
    f(30, 700); g.fillStyle = '#6B7A90'; g.textAlign = 'left';
    g.fillText(d.dateLabel, PX, 112);
    f(54, 800); g.fillStyle = '#0F172A';
    g.fillText('서금사5구역 오늘의 한 장', PX, 186);
    f(26, 600); g.fillStyle = '#7C8CA1';
    g.fillText('부산 금정구 서동 557-16 일원 · 조합원 안내', PX, 232);

    /* 사업 단계 카드 */
    var cy = 282, ch = 226, cw = W - PX * 2;
    g.fillStyle = '#FFFFFF';
    roundRect(g, PX, cy, cw, ch, 32); g.fill();
    g.strokeStyle = '#E4ECF6'; g.lineWidth = 2; g.stroke();
    f(26, 700); g.fillStyle = '#6B7A90';
    g.fillText('현재 사업 단계', PX + 40, cy + 60);
    f(24, 700); g.fillStyle = '#1D6CE0'; g.textAlign = 'right';
    g.fillText('인가 후 ' + d.months + '개월째', PX + cw - 40, cy + 60);
    g.textAlign = 'left';
    f(46, 900); g.fillStyle = '#0F172A';
    g.fillText(d.stage.cur + '/' + d.stage.all + ' · ' + d.stage.name, PX + 40, cy + 124);
    /* 8단계 진행 막대 */
    var bx = PX + 40, by = cy + 160, bw = cw - 80, gap = 8;
    var n = Number(d.stage.all) || 8, cur = Number(d.stage.cur) || 4;
    var segW = (bw - gap * (n - 1)) / n;
    for (var i = 0; i < n; i++) {
      g.fillStyle = i < cur ? '#1688F0' : '#E3ECF7';
      roundRect(g, bx + i * (segW + gap), by, segW, 12, 6); g.fill();
    }

    /* KPI 2×2 */
    var gx = PX, gy = 546, gw = (cw - 24) / 2, gh = 196;
    function kpi(x, y, label, value, sub, accent) {
      g.fillStyle = '#FFFFFF';
      roundRect(g, x, y, gw, gh, 28); g.fill();
      g.strokeStyle = '#E4ECF6'; g.lineWidth = 2; g.stroke();
      f(24, 700); g.fillStyle = '#6B7A90';
      g.fillText(label, x + 30, y + 52);
      f(46, 900); g.fillStyle = accent || '#0F172A';
      g.fillText(value, x + 30, y + 116);
      if (sub) { f(21, 600); g.fillStyle = '#8494A8'; g.fillText(sub, x + 30, y + 156); }
    }
    kpi(gx, gy, '84타입 분양가', d.sg5Price, d.sg5Sub.replace(/· 평당.*/, ''), '#0B6BE0');
    kpi(gx + gw + 24, gy, d.compLabel.replace(' 시세', '') + ' 시세', d.compPrice, d.compSub, '#0F172A');
    if (d.my) {
      kpi(gx, gy + gh + 24, d.my.type + (d.my.refund ? ' 예상 환급' : ' 예상 분담금'), eok(d.my.pay), '권리가액 ' + eok(d.my.right) + ' 기준', d.my.refund ? '#0E9F6E' : '#0F172A');
    } else {
      kpi(gx, gy + gh + 24, '예상 안전마진', d.margin || '+3억 2,122만', d.marginSub || '취득가 대비', '#0E9F6E');
    }
    kpi(gx + gw + 24, gy + gh + 24, '다음 확인 일정', d.dday, '2027. 1. 7. 이사회 · 통합심의', '#C2410C');

    /* 공고·뉴스 */
    var ny = gy + gh * 2 + 24 + 34;
    f(24, 800); g.fillStyle = '#1D6CE0';
    g.fillText('오늘의 공고·뉴스', PX + 4, ny);
    f(30, 700); g.fillStyle = '#0F172A';
    var yy = ny + 48;
    if (d.notice) {
      g.fillStyle = '#FF3B30';
      g.beginPath(); g.arc(PX + 12, yy - 10, 6, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#0F172A'; f(29, 700);
      yy += wrapText(g, d.notice, PX + 32, yy, cw - 40, 40, 2) * 40 + 12;
    }
    if (d.news) {
      g.fillStyle = '#94A3B8';
      g.beginPath(); g.arc(PX + 12, yy - 10, 6, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#243449'; f(28, 600);
      wrapText(g, d.news, PX + 32, yy, cw - 40, 38, 2);
    }

    /* 푸터 */
    var fy = H - 172;
    g.strokeStyle = '#DDE6F2'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(PX, fy - 26); g.lineTo(W - PX, fy - 26); g.stroke();
    f(28, 800); g.fillStyle = '#0B6BE0';
    g.fillText((typeof window.sg5LiveHostLabel === 'function') ? window.sg5LiveHostLabel() : 'kikikikida-source.github.io/seogeumsa5-guide', PX, fy + 18);
    f(21, 600); g.fillStyle = '#8494A8';
    g.fillText('출처 · 국토교통부 실거래가 · 금정구 고시 · 조합 공개자료', PX, fy + 58);
    g.fillText(d.fullDate + ' 기준 · 추정치는 확정치가 아닙니다', PX, fy + 90);

    return d;
  }

  function downloadBlob(blob, name) {
    try {
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 1500);
      return true;
    } catch (e) { return false; }
  }

  function initShareCard() {
    /* v310 — 홈 '단톡방 1장 요약 / 오늘 내용, 이미지 한 장으로' 카드 삭제(#16031).
       같은 이미지는 마이페이지 공유·수첩 공유가 window.SG5ShareOne(v255)으로 계속 만들 수 있다. */
    return;
    if ($('sg5ShareCard')) return;
    var sec = document.createElement('section');
    sec.className = 'section v199-sc-sec';
    sec.id = 'sg5ShareCard';
    sec.setAttribute('data-group', 'home');
    sec.setAttribute('aria-labelledby', 'v199ScTitle');
    sec.innerHTML = '<span class="section-kicker">단톡방 1장 요약</span>'
      + '<h2 class="ap-h2" id="v199ScTitle">오늘 내용, 이미지 한 장으로</h2>'
      + '<p class="section-desc">날짜·사업 단계·핵심 시세·최신 공고를 한 장에 담았습니다. 저장해 단톡방에 사진으로 올리세요.</p>'
      + '<div class="v199-sc">'
      + '  <div class="v199-sc-view"><canvas id="v199ScCanvas" role="img" aria-label="서금사5구역 오늘의 요약 이미지"></canvas></div>'
      + '  <div class="v199-sc-btns">'
      + '    <button type="button" class="v199-sc-btn kk" id="v199ScShare">'
      + '      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3.2c-5.15 0-9.3 3.24-9.3 7.24 0 2.55 1.66 4.8 4.16 6.1l-.85 3.2c-.1.4.34.72.69.49l3.86-2.55c.47.06.95.09 1.44.09 5.15 0 9.3-3.24 9.3-7.24S17.15 3.2 12 3.2Z"/></svg>카톡으로 공유</button>'
      + '    <button type="button" class="v199-sc-btn primary" id="v199ScSave">'
      + '      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.4v10.2M7.9 9.4 12 13.5l4.1-4.1"/><path d="M4.4 15.4v2.6a2.2 2.2 0 0 0 2.2 2.2h10.8a2.2 2.2 0 0 0 2.2-2.2v-2.6"/></svg>PNG로 저장</button>'
      + '  </div>'
      + '  <p class="v199-sc-note" id="v199ScNote">이미지는 이 기기에서 바로 만들어집니다. 개인 권리가액·분담금은 넣지 않았습니다.</p>'
      + '</div>';

    var anchor = $('apNumbers');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
    else {
      var my = $('rvMy');
      if (my && my.parentNode) my.parentNode.insertBefore(sec, my.nextSibling);
      else {
        var pane = $('pane-home');
        if (pane) pane.appendChild(sec);
      }
    }

    var cv = $('v199ScCanvas');
    var drawn = null;
    function redraw() {
      if (!cv) return;
      try { drawn = drawCard(cv); } catch (e) {}
      var note = $('v199ScNote');
      if (note && drawn && drawn.my) {
        note.textContent = '내 예상 분담금은 이 기기의 MY BOX 값으로 그립니다. 이미지는 기기 안에서만 만들어집니다.';
      }
    }
    redraw();
    setTimeout(redraw, 1500);
    setTimeout(redraw, 4200);

    function blob(cb) {
      redraw();
      try { cv.toBlob(cb, 'image/png'); } catch (e) { cb(null); }
    }
    function fname() { return '서금사5구역_요약_' + ymd() + '.png'; }

    /* 전용 앱(.apk) WebView — 네이티브 브리지가 있으면 카톡 공유는 브리지로 보낸다.
       앱은 blob/data 다운로드를 막고 "이 파일은 앱에서 바로 저장할 수 없습니다. 공유 버튼을 이용해 주세요."
       토스트만 띄우므로, 브리지 없이 downloadBlob 으로 넘어가면 공유가 실패한 것처럼 보였다. */
    function appBridge() {
      return (window.SG5Android && typeof window.SG5Android.shareImages === 'function') ? window.SG5Android : null;
    }
    function canvasDataUrl() {
      try { return cv ? cv.toDataURL('image/png') : ''; } catch (e) { return ''; }
    }
    function shareViaApp(dataUrl) {
      var bridge = appBridge();
      if (!bridge || !dataUrl || dataUrl.indexOf('data:image/png') !== 0) return false;
      try {
        bridge.shareImages(JSON.stringify([dataUrl]));
        toast('카카오톡 공유창을 열었습니다.');
        return true;
      } catch (e) { return false; }
    }

    var saveBtn = $('v199ScSave');
    if (saveBtn) saveBtn.addEventListener('click', function () {
      blob(function (b) {
        if (!b) { toast('이미지를 만들지 못했어요'); return; }
        if (appBridge()) {
          /* 앱은 바로 저장(downloadBlob)을 막는다 — 저장 대신 공유로 안내 */
          toast('전용 앱에서는 바로 저장이 안 돼요. [카톡으로 공유]를 누른 뒤 카톡에서 사진을 저장해 주세요.');
          return;
        }
        if (downloadBlob(b, fname())) toast('이미지를 저장했어요. 사진첩에서 확인하세요.');
        else toast('저장이 막혔어요. 이미지를 길게 눌러 저장해 주세요.');
      });
    });
    var shareBtn = $('v199ScShare');
    if (shareBtn) shareBtn.addEventListener('click', function () {
      redraw();
      /* ① 전용 앱 브리지 최우선 — data:image/png;base64 1건 배열 */
      if (shareViaApp(canvasDataUrl())) return;
      /* ② 브라우저 — 파일 공유 시트, 안 되면 PNG 저장 */
      blob(function (b) {
        if (!b) { toast('이미지를 만들지 못했어요'); return; }
        var file = null;
        try { file = new File([b], fname(), { type: 'image/png' }); } catch (e) { file = null; }
        if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
          navigator.share({ files: [file], text: '서금사5구역 ' + shortDate() + ' 요약' }).catch(function () {
            if (downloadBlob(b, fname())) toast('공유를 취소해 PNG로 저장했어요');
          });
        } else if (downloadBlob(b, fname())) {
          toast('이 기기는 이미지 바로 공유가 안 돼 PNG로 저장했어요. 카톡에서 사진으로 보내 주세요.');
        }
      });
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     boot
     ═══════════════════════════════════════════════════════════════════════ */
  var booted = {};
  function boot() {
    try { injectCss(); } catch (e) {}
    try { initSwipe(); } catch (e) {}
    try { watchSheets(); } catch (e) {}
    try { initCountUp(); } catch (e) {}
    try { initNotebook(); } catch (e) {}
    try { initStars(); } catch (e) {}
    try { initShareCard(); } catch (e) {}
    booted.n = (booted.n || 0) + 1;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 300); });
  else setTimeout(boot, 300);
  [1000, 2200, 4000, 6500].forEach(function (ms) {
    setTimeout(function () {
      try { injectCss(); } catch (e) {}
      try { initSwipe(); } catch (e) {}
      try { watchSheets(); } catch (e) {}
      try { if (!$('v199NoteBody')) initNotebook(); } catch (e) {}
      try { decorateStars(); syncStars(); } catch (e) {}
      try { if (!$('sg5ShareCard')) initShareCard(); } catch (e) {}
    }, ms);
  });

  window.SG5V199 = {
    version: V,
    countUp: function () { collectTargets(); countUp(); return cuNodes.length; },
    shareData: shareData,
    drawCard: drawCard,
    bookmarks: function () { return BMS; },
    counts: function () {
      return {
        bookmarks: Object.keys(BMS).length,
        polls: pollSummary().length,
        comments: myComments()
      };
    },
    renderNotebook: renderNotebook,
    openNotebook: openNoteSheet
  };
})();
