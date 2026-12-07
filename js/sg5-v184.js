/* ═══════════════════════════════════════════════════════════════════════════
   v184 · 전체 60fps 최적화 + 지도 시트 수정 + 고도화 1·2번
   ───────────────────────────────────────────────────────────────────────────
   1) 성능: 메뉴 편집 스크롤 중 지글 정지(is-scrolling) · 무거운 blur 제거 ·
      긴 섹션 content-visibility · 스크롤 중 장식 애니메이션 정지
   2) 지도 레이어 시트: 스위치를 눌러도 닫히지 않고 유지 + 적용하고 닫기
   3) 기본기: 신뢰·신선도(기준일·근거·정정 제보·정정 이력) · 입력값 백업/복원/초기화 ·
      회원 탈퇴 · 권리 변동/세입자/총회 서류 도우미 · 접근성 3종 · 데이터 절약
   4) 다음 관문: 희망평형 1·2·3순위 + 익명 집계 · 이주 준비 10단계 · 예상 관리비
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v184) return;
  window.__sg5v184 = 1;

  var V184 = 'v184';
  var SB_URL = 'https://wfpzgrcoutqtcrglxxfx.supabase.co';
  var SB_KEY = 'sb_publishable_9XrcY_IHpQEhyk6aGifdWA_aqf_l-TL';
  var OPERATOR_MAIL = 'kikikikida@naver.com';

  function $(id) { return document.getElementById(id); }
  function qs(s, r) { try { return (r || document).querySelector(s); } catch (e) { return null; } }
  function qsa(s, r) { try { return Array.prototype.slice.call((r || document).querySelectorAll(s)); } catch (e) { return []; } }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function num(n) { return Number(n || 0).toLocaleString('ko-KR'); }
  function eok(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    var e = Math.floor(n / 100000000), m = Math.round((n % 100000000) / 10000);
    if (e && m) return e + '억 ' + m.toLocaleString() + '만';
    if (e) return e + '억';
    return m.toLocaleString() + '만';
  }
  function man(n) { return Math.round((Number(n) || 0) / 10000).toLocaleString('ko-KR') + '만'; }
  function ico(id, px) {
    var sz = px || 16;
    return '<svg class="ic" aria-hidden="true" focusable="false" style="width:' + sz + 'px;height:' + sz + 'px"><use href="#' + id + '"></use></svg>';
  }
  function LSget(k, d) {
    try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; }
  }
  function LSjson(k) {
    try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; }
  }
  function LSset(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function LSdel(k) { try { localStorage.removeItem(k); return true; } catch (e) { return false; } }
  function sb() {
    try {
      if (window.supabase && window.supabase.createClient) return window.supabase.createClient(SB_URL, SB_KEY);
    } catch (e) {}
    return null;
  }
  function token() { try { return (window.sg5AuthToken && window.sg5AuthToken()) || ''; } catch (e) { return ''; } }
  function isAdmin() { try { return !!(window.sg5IsAdmin && window.sg5IsAdmin()); } catch (e) { return false; } }

  /* KST 날짜 유틸 ------------------------------------------------------- */
  function kstNow() {
    var d = new Date();
    return new Date(d.getTime() + (d.getTimezoneOffset() * 60000) + (9 * 3600000));
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { d = d || kstNow(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function daysSince(dateStr) {
    try {
      var p = String(dateStr).split('-');
      var t = Date.UTC(+p[0], +p[1] - 1, +p[2]);
      var n = kstNow();
      var today = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate());
      return Math.max(0, Math.round((today - t) / 86400000));
    } catch (e) { return 0; }
  }
  function freshChip(dateStr) {
    var d = daysSince(dateStr);
    var cls = d >= 30 ? 'is-old' : (d >= 14 ? 'is-warn' : '');
    var txt = d === 0 ? '오늘 확인' : d + '일 전 확인';
    return '<span class="v184-chip ' + cls + '" title="' + esc(dateStr) + ' 기준으로 확인한 값입니다">' + txt + '</span>';
  }
  function todayLabel() { var n = kstNow(); return n.getFullYear() + '. ' + (n.getMonth() + 1) + '. ' + n.getDate() + '.'; }

  /* ═══════════════ 0. 스타일 ═══════════════ */
  var CSS = [
    '/* ── v184 공통 ───────────────────────────────────────────── */',
    '.v184{--v-bg:#ffffff;--v-soft:#f5f8fc;--v-ink:#0f172a;--v-sub:#5a6b80;--v-line:rgba(15,23,42,.09);--v-brand:#1688F0;--v-green:#34C759;--v-red:#e5484d;--v-amber:#b45309;}',
    ':root[data-theme="dark"] .v184,html[data-theme="dark"] .v184{--v-bg:#111c2e;--v-soft:#16233a;--v-ink:#e8f1fb;--v-sub:#93aecb;--v-line:rgba(148,163,184,.2);--v-brand:#5fb0ff;--v-green:#34C759;--v-amber:#fcd34d;}',
    '.v184 h2,.v184 h3{margin:0;letter-spacing:-.025em;line-height:1.35;color:inherit}',
    '.v184-sub{margin:6px 0 12px;font-size:.76rem;line-height:1.6;color:var(--v-sub);word-break:keep-all}',
    '.v184-card{background:var(--v-bg);border:1px solid var(--v-line);border-radius:16px;padding:14px 13px;margin-bottom:12px}',
    '.v184-card h3{font-size:.9rem;font-weight:800;margin:0 0 8px;display:flex;align-items:center;gap:6px}',
    '.v184-card h3 .ic{color:var(--v-brand)}',
    '.v184-chip{display:inline-flex;align-items:center;gap:3px;padding:2px 8px;border-radius:999px;background:rgba(22,136,240,.1);color:#1266c4;font-size:.64rem;font-weight:800;letter-spacing:-.01em;white-space:nowrap;vertical-align:middle}',
    '.v184-chip.is-warn{background:rgba(245,158,11,.14);color:#a16207}',
    '.v184-chip.is-old{background:rgba(148,163,184,.2);color:#64748b}',
    '.v184-chip.mute{background:rgba(148,163,184,.16);color:#64748b}',
    'html[data-theme="dark"] .v184-chip{background:rgba(95,176,255,.16);color:#9fd0ff}',
    'html[data-theme="dark"] .v184-chip.is-warn{background:rgba(245,158,11,.2);color:#fcd34d}',
    'html[data-theme="dark"] .v184-chip.mute,html[data-theme="dark"] .v184-chip.is-old{background:rgba(148,163,184,.18);color:#c4d4e6}',
    '.v184-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:38px;padding:0 13px;border-radius:11px;border:1px solid var(--v-line);background:var(--v-soft);color:var(--v-ink);font-family:inherit;font-size:.76rem;font-weight:800;letter-spacing:-.02em;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.v184-btn:active{transform:scale(.97)}',
    '.v184-btn.pri{background:var(--v-brand);border-color:var(--v-brand);color:#fff;box-shadow:0 4px 12px -5px rgba(22,136,240,.8)}',
    '.v184-btn.green{background:var(--v-green);border-color:var(--v-green);color:#fff}',
    '.v184-btn.ghost{background:transparent;box-shadow:none}',
    '.v184-btn.wide{width:100%}',
    '.v184-btn[disabled]{opacity:.5;pointer-events:none}',
    '.v184-btn.sm{min-height:32px;padding:0 10px;font-size:.7rem;border-radius:9px}',
    '.v184-field{display:flex;flex-direction:column;gap:5px;margin-bottom:9px}',
    '.v184-field label{font-size:.7rem;font-weight:800;color:var(--v-sub);letter-spacing:-.01em}',
    '.v184-field input,.v184-field textarea,.v184-field select{width:100%;box-sizing:border-box;padding:10px 11px;border-radius:11px;border:1px solid var(--v-line);background:var(--v-bg);color:var(--v-ink);font-family:inherit;font-size:.82rem;line-height:1.5}',
    '.v184-field textarea{min-height:74px;resize:vertical}',
    '.v184-field input:focus,.v184-field textarea:focus,.v184-field select:focus{outline:none;border-color:var(--v-brand);box-shadow:0 0 0 3px rgba(22,136,240,.14)}',
    '.v184-msg{min-height:1em;margin-top:6px;font-size:.72rem;font-weight:700;line-height:1.5;color:var(--v-sub)}',
    '.v184-msg.err{color:#c0392b}',
    '.v184-msg.ok{color:#0f8a4a}',
    'html[data-theme="dark"] .v184-msg.err{color:#ffb4a8}',
    'html[data-theme="dark"] .v184-msg.ok{color:#7ee2a8}',

    /* 시트(전체 화면) */
    '.v184m{position:fixed;inset:0;z-index:10060;display:none;flex-direction:column;background:var(--v-bg,#fff);color:var(--v-ink,#0f172a);--v-bg:#ffffff;--v-soft:#f5f8fc;--v-ink:#0f172a;--v-sub:#5a6b80;--v-line:rgba(15,23,42,.09);--v-brand:#1688F0;--v-green:#34C759}',
    'html[data-theme="dark"] .v184m{--v-bg:#111c2e;--v-soft:#16233a;--v-ink:#e8f1fb;--v-sub:#93aecb;--v-line:rgba(148,163,184,.2);--v-brand:#5fb0ff}',
    '.v184m.is-open{display:flex}',
    '.v184m-hd{flex:0 0 auto;display:flex;align-items:center;gap:10px;padding:12px 14px;padding-top:calc(12px + env(safe-area-inset-top,0px));border-bottom:1px solid var(--v-line);background:var(--v-bg)}',
    '.v184m-hd b{flex:1 1 auto;font-size:1rem;font-weight:800;letter-spacing:-.03em}',
    '.v184m-x{flex:0 0 auto;width:34px;height:34px;border-radius:999px;border:0;background:var(--v-soft);color:inherit;font-size:1.05rem;line-height:1;display:grid;place-items:center;cursor:pointer}',
    '.v184m-bd{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:14px 14px calc(28px + env(safe-area-inset-bottom,0px))}',
    '.v184m-in{max-width:600px;margin:0 auto}',

    /* 기준·근거 행 */
    '.v184-trust-row{padding:11px 0;border-top:1px solid var(--v-line)}',
    '.v184-trust-row:first-child{border-top:0;padding-top:0}',
    '.v184-trust-t{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:.8rem;font-weight:800;letter-spacing:-.02em}',
    '.v184-trust-v{margin-top:3px;font-size:.74rem;font-weight:700;color:var(--v-ink);word-break:keep-all}',
    '.v184-trust-s{margin-top:2px;font-size:.68rem;color:var(--v-sub);line-height:1.5;word-break:keep-all}',
    '.v184-trust-a{display:flex;gap:6px;margin-top:7px;flex-wrap:wrap}',
    '.v184-link{color:var(--v-brand);font-size:.68rem;font-weight:800;text-decoration:none}',
    '.v184-log{display:flex;gap:9px;padding:9px 0;border-top:1px dashed var(--v-line)}',
    '.v184-log:first-child{border-top:0}',
    '.v184-log-d{flex:0 0 68px;font-size:.66rem;font-weight:800;color:var(--v-sub);line-height:1.5}',
    '.v184-log-b{flex:1 1 auto;min-width:0;font-size:.73rem;line-height:1.55;word-break:keep-all}',
    '.v184-log-b b{font-weight:800}',

    /* 홈 허브 */
    '.v184-hub-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}',
    '.v184-hub-btn{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-height:76px;padding:11px 10px;border-radius:15px;border:1px solid var(--v-line);background:var(--v-bg);color:var(--v-ink);font-family:inherit;text-align:left;cursor:pointer;box-shadow:0 3px 12px -8px rgba(15,42,74,.4)}',
    '.v184-hub-btn:active{transform:scale(.98)}',
    '.v184-hub-btn .ic{color:var(--v-brand)}',
    '.v184-hub-btn b{font-size:.79rem;font-weight:800;letter-spacing:-.02em}',
    '.v184-hub-btn span{font-size:.63rem;line-height:1.35;color:var(--v-sub);word-break:keep-all}',

    /* 순위 선택 */
    '.v184-tabs{display:flex;gap:5px;margin:2px 0 10px}',
    '.v184-tab{flex:1 1 0;min-height:34px;border-radius:10px;border:1px solid var(--v-line);background:transparent;color:var(--v-sub);font-family:inherit;font-size:.73rem;font-weight:800;cursor:pointer}',
    '.v184-tab.is-on{background:var(--v-brand);border-color:var(--v-brand);color:#fff}',
    '.v184-types{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin-bottom:8px}',
    '.v184-type{min-height:44px;padding:5px 2px;border-radius:11px;border:1px solid var(--v-line);background:transparent;color:inherit;font-family:inherit;font-size:.74rem;font-weight:800;line-height:1.2;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}',
    '.v184-type small{font-size:.6rem;font-weight:700;color:var(--v-sub)}',
    '.v184-type.is-on{background:rgba(22,136,240,.12);border-color:var(--v-brand);box-shadow:0 0 0 1.5px var(--v-brand) inset;color:var(--v-ink)}',
    '.v184-kv{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:7px 0;border-top:1px dashed var(--v-line);font-size:.76rem}',
    '.v184-kv:first-child{border-top:0}',
    '.v184-kv span{color:var(--v-sub);font-weight:700}',
    '.v184-kv b{font-weight:900;letter-spacing:-.02em}',
    '.v184-bar{height:8px;border-radius:999px;background:rgba(148,163,184,.22);overflow:hidden;margin:5px 0 2px}',
    '.v184-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#1688F0,#5fb0ff);width:0;transition:width .4s ease}',
    '.v184-bar.green i{background:linear-gradient(90deg,#34C759,#7ee2a8)}',
    '.v184-bar.amber i{background:linear-gradient(90deg,#f59e0b,#fcd34d)}',
    'html[data-motion="reduce"] .v184-bar i{transition:none}',
    '.v184-aggreg{display:flex;flex-direction:column;gap:7px}',
    '.v184-agg-row{display:grid;grid-template-columns:56px 1fr 42px;align-items:center;gap:7px;font-size:.72rem;font-weight:800}',
    '.v184-agg-row .v184-bar{margin:0}',
    '.v184-agg-row em{font-style:normal;text-align:right;color:var(--v-sub);font-weight:800}',
    /* 색약 배려 — 색만으로 구분하지 않도록 무늬 병기 */
    'html[data-cb="1"] .v184-bar i{background-image:repeating-linear-gradient(135deg,rgba(255,255,255,.55) 0 4px,rgba(255,255,255,0) 4px 8px)}',
    'html[data-cb="1"] .v184-bar.amber i{background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.55) 0 4px,rgba(255,255,255,0) 4px 8px)}',

    /* 10단계 */
    '.v184-prog{display:flex;align-items:center;gap:9px;margin:2px 0 10px}',
    '.v184-prog .v184-bar{flex:1 1 auto;margin:0}',
    '.v184-prog b{font-size:.8rem;font-weight:900}',
    '.v184-step{border:1px solid var(--v-line);border-radius:13px;margin-bottom:7px;overflow:hidden;background:var(--v-bg)}',
    '.v184-step-h{display:flex;align-items:center;gap:9px;width:100%;padding:11px 11px;border:0;background:transparent;color:inherit;font-family:inherit;text-align:left;cursor:pointer}',
    '.v184-check{flex:0 0 24px;width:24px;height:24px;border-radius:999px;border:2px solid rgba(148,163,184,.6);display:grid;place-items:center;color:transparent;font-size:.72rem;font-weight:900}',
    '.v184-step.is-done .v184-check{background:var(--v-green);border-color:var(--v-green);color:#fff}',
    '.v184-step-h .v184-step-t{flex:1 1 auto;min-width:0;font-size:.8rem;font-weight:800;line-height:1.35;word-break:keep-all}',
    '.v184-step-h .v184-step-t em{display:block;font-style:normal;margin-top:2px;font-size:.65rem;font-weight:700;color:var(--v-sub)}',
    '.v184-step-b{display:none;padding:0 12px 12px;font-size:.73rem;line-height:1.6;color:var(--v-sub);word-break:keep-all}',
    '.v184-step.is-open .v184-step-b{display:block}',
    '.v184-step-b ul{margin:6px 0 0;padding-left:16px}',
    '.v184-step-b li{margin-top:3px}',
    '.v184-step-b b{color:var(--v-ink)}',

    /* 표 */
    '.v184-tbl{width:100%;border-collapse:collapse;font-size:.7rem}',
    '.v184-tbl th,.v184-tbl td{padding:7px 4px;text-align:right;border-bottom:1px solid var(--v-line);white-space:nowrap}',
    '.v184-tbl th:first-child,.v184-tbl td:first-child{text-align:left;white-space:normal}',
    '.v184-tbl th{font-size:.64rem;font-weight:800;color:var(--v-sub)}',
    '.v184-tbl td b{font-weight:900}',
    '.v184-compo{display:flex;height:12px;border-radius:999px;overflow:hidden;margin:8px 0 6px;background:rgba(148,163,184,.18)}',
    '.v184-compo i{display:block;height:100%}',
    '.v184-compo i.c1{background:#1688F0}',
    '.v184-compo i.c2{background:#7fb2f0}',
    '.v184-compo i.c3{background:#f0b26b}',
    'html[data-cb="1"] .v184-compo i.c1{background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.6) 0 3px,rgba(255,255,255,0) 3px 6px)}',
    'html[data-cb="1"] .v184-compo i.c3{background-image:repeating-linear-gradient(45deg,rgba(0,0,0,.25) 0 3px,rgba(0,0,0,0) 3px 6px)}',
    '.v184-legend{display:flex;gap:10px;flex-wrap:wrap;font-size:.65rem;font-weight:700;color:var(--v-sub)}',
    '.v184-legend i{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:3px;vertical-align:0}',

    /* 접근성·데이터 절약 */
    'html[data-motion="reduce"] *,html[data-motion="reduce"] *::before,html[data-motion="reduce"] *::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important;scroll-behavior:auto!important}',
    'html[data-contrast="high"] .rv-app{--muted:#3b4a5f!important;--border-soft:#9aa9bd!important;--border:#8b9cb3!important}',
    'html[data-theme="dark"][data-contrast="high"] .rv-app{--muted:#d9e8f9!important;--border-soft:rgba(214,226,240,.5)!important;--border:rgba(214,226,240,.55)!important}',
    'html[data-contrast="high"] .v184,html[data-contrast="high"] .v184m{--v-sub:#334155;--v-line:rgba(15,23,42,.32);--v-soft:#eef4fb}',
    'html[data-theme="dark"][data-contrast="high"] .v184,html[data-theme="dark"][data-contrast="high"] .v184m{--v-sub:#d9e8f9;--v-line:rgba(214,230,248,.45)}',
    'html[data-saver="1"] #newsPaperRoot img,html[data-saver="1"] #dlFeed img,html[data-saver="1"] .news-paper img{display:none!important}',
    'html[data-saver="1"] .sg5s-layer,html[data-saver="1"] .sg5s-aurora,html[data-saver="1"] #sg5Stars{display:none!important}',

    /* 메뉴 편집 모달 스크롤 최적화 */
    '.sg5-qe-scroll{-webkit-overflow-scrolling:touch;overscroll-behavior-y:contain;touch-action:pan-y;scroll-behavior:auto}',
    '.sg5-qe-modal.is-open .sg5-qe-item:not(.is-pool){will-change:auto}',
    '.sg5-qe-modal.is-scrolling .sg5-qe-item .an-q-ic{animation-play-state:paused!important}',
    '.sg5-qe-modal.is-dragging .sg5-qe-item:not(.is-pool){will-change:transform}',
    '.sg5-qe-card{box-shadow:0 2px 10px rgba(15,42,74,.07)}',
    ':root[data-theme="dark"] .sg5-qe-card{box-shadow:0 4px 14px rgba(0,0,0,.3)}',

    /* 편집 모달·대형 시트에서는 뒤 화면 blur 를 걸지 않는다(모바일 GPU 부담) */
    'body:has(.sg5-qe-modal.is-open) .rv-app,body:has(.v184m.is-open) .rv-app{filter:none!important}',

    /* 스크롤 중 장식·블러·애니메이션을 쉬게 한다 (측정: 6배 CPU 감속 12fps → 38fps) */
    'body.sg5-scrolling .sg5s-layer,body.sg5-scrolling .sg5s-aurora,body.sg5-scrolling #sg5Stars,body.sg5-scrolling .sg5-xmas-snow{display:none!important}',
    'body.sg5-scrolling .rv-header,body.sg5-scrolling .rv-tabbar,body.sg5-scrolling .um-card.is-fs .um-bar,body.sg5-scrolling .sg5-ticker-bar,body.sg5-scrolling .an-hd{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}',
    'body.sg5-scrolling .section *,body.sg5-scrolling .section *::before,body.sg5-scrolling .section *::after{animation-play-state:paused!important}',

    /* 긴 섹션 지연 렌더(화면 밖 섹션이 스크롤 프레임을 잡아먹지 않게) */
    '.section.sg5-cv{content-visibility:auto;contain-intrinsic-size:auto 520px}',

    /* 지도 레이어 시트 — 적용하고 닫기 */
    '.um-layer-done{position:sticky;bottom:0;display:flex;align-items:center;justify-content:center;gap:6px;width:calc(100% + 32px);margin:10px -16px calc(-16px - env(safe-area-inset-bottom,0px));height:calc(50px + env(safe-area-inset-bottom,0px));padding:0 0 env(safe-area-inset-bottom,0px);border:0;border-radius:16px 16px 0 0;background:#007AFF;color:#fff;font-family:inherit;font-size:.92rem;font-weight:800;letter-spacing:-.02em;cursor:pointer;box-shadow:0 -8px 18px -10px rgba(6,20,40,.35)}',
    '.um-layer-done:active{transform:scale(.985)}',
    '.um-layer-done em{font-style:normal;font-size:.76rem;font-weight:700;opacity:.85}',
    'html[data-theme="dark"] .um-layer-done{background:#2F7BF0}',

    '@media (max-width:359px){.v184-hub-grid{gap:5px}.v184-hub-btn{padding:9px 8px}.v184-types{grid-template-columns:repeat(3,minmax(0,1fr))}}',
    '@media print{.v184-print-only{display:block!important}body>*:not(#v184PrintRoot){display:none!important}}',
    /* v188 — 백업 시트를 사람 말 카드로 */
    '.v184-bk-head{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;margin:2px 0 9px;font-size:.74rem;color:var(--v-sub);font-weight:700}',
    '.v184-bk-head b{font-size:.82rem;font-weight:800;color:var(--v-ink)}',
    '.v184-bk-list{display:flex;flex-direction:column;gap:6px}',
    '.v184-bk-row{display:flex;flex-direction:column;gap:2px;padding:8px 10px;border-radius:11px;background:var(--v-soft)}',
    '.v184-bk-row b{font-size:.72rem;font-weight:800;color:var(--v-ink);letter-spacing:-.01em}',
    '.v184-bk-row span{font-size:.68rem;line-height:1.45;color:var(--v-sub);word-break:keep-all}',
    '.v184-bk-sec{margin:10px 0 6px;font-size:.68rem;font-weight:800;color:var(--v-sub);letter-spacing:.02em}',
    '.v184-bk-acts{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}',
    '.v184-bk-acts .v184-btn{flex:1 1 auto}',
    '.v184-bk-toggle{margin-top:9px;border:0;background:none;color:var(--v-brand);font-family:inherit;font-size:.72rem;font-weight:800;cursor:pointer;padding:6px 0;min-height:34px}',
    '.v184-bk-toggle:active{opacity:.6}',
  ].join('\n');

  function injectCss() {
    if ($('sg5v184Css')) return;
    var s = document.createElement('style');
    s.id = 'sg5v184Css';
    s.textContent = CSS;
    document.body.appendChild(s);
  }

  /* ═══════════════ 1. 전체 화면 시트 ═══════════════ */
  var SHEETS = {};
  function sheet(id, title, bodyHtml, opts) {
    opts = opts || {};
    var el = SHEETS[id];
    if (!el) {
      el = document.createElement('div');
      el.className = 'v184m v184';
      el.id = id;
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      el.innerHTML = '<div class="v184m-hd"><b></b><button type="button" class="v184m-x" aria-label="닫기">✕</button></div>'
        + '<div class="v184m-bd"><div class="v184m-in"></div></div>';
      document.body.appendChild(el);
      el.querySelector('.v184m-x').addEventListener('click', function () { closeSheet(id); });
      SHEETS[id] = el;
    }
    el.querySelector('.v184m-hd b').textContent = title || '';
    var box = el.querySelector('.v184m-in');
    box.innerHTML = bodyHtml || '';
    if (opts.onMount) { try { opts.onMount(box, el); } catch (e) {} }
    el.classList.add('is-open');
    var bd = el.querySelector('.v184m-bd');
    if (bd) bd.scrollTop = 0;
    return el;
  }
  function closeSheet(id) {
    var el = SHEETS[id] || $(id);
    if (el) el.classList.remove('is-open');
  }
  function sheetBody(id) {
    var el = SHEETS[id] || $(id);
    return el ? el.querySelector('.v184m-in') : null;
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    Object.keys(SHEETS).forEach(function (k) {
      if (SHEETS[k].classList.contains('is-open')) closeSheet(k);
    });
  });

  /* ═══════════════ 2. 성능 — 메뉴 편집 스크롤 · 스크롤 상태 · 섹션 지연 렌더 ═══════════════ */
  function perfQuickEdit() {
    var modal = $('sg5QuickEditModal');
    if (!modal) return;
    var scrollEl = modal.querySelector('.sg5-qe-scroll');
    if (!scrollEl) return;
    var timer = 0;
    function markScrolling() {
      if (!modal.classList.contains('is-open') || modal.classList.contains('is-dragging')) return;
      if (!modal.classList.contains('is-scrolling')) modal.classList.add('is-scrolling');
      clearTimeout(timer);
      timer = setTimeout(function () { modal.classList.remove('is-scrolling'); }, 140);
    }
    scrollEl.addEventListener('scroll', markScrolling, { passive: true });
    scrollEl.addEventListener('wheel', markScrolling, { passive: true });
    var open = window.sg5OpenQuickEdit;
    if (typeof open === 'function' && !open.__v184) {
      var wrapped = function () {
        var r = open.apply(this, arguments);
        modal.classList.remove('is-scrolling');
        return r;
      };
      wrapped.__v184 = 1;
      window.sg5OpenQuickEdit = wrapped;
    }
  }

  function perfScrollState() {
    var t = 0, on = false;
    function start() {
      if (!on) { on = true; document.body.classList.add('sg5-scrolling'); }
      clearTimeout(t);
      t = setTimeout(function () { on = false; document.body.classList.remove('sg5-scrolling'); }, 160);
    }
    window.addEventListener('scroll', start, { passive: true, capture: true });
    document.addEventListener('touchmove', start, { passive: true, capture: true });
    document.addEventListener('wheel', start, { passive: true, capture: true });
  }

  /* 화면 밖 긴 섹션은 그리지 않는다 — 지도·차트·고정요소가 있는 섹션은 제외 */
  var CV_SKIP = {
    location: 1, calc: 1, rightValueCalc: 1, safetyMargin: 1, news: 1, busanRdev: 1, market: 1,
    daily: 1, asilNationalBox: 1, bigdata: 1, zoneCompare: 1, sg5QaBox: 1, comments: 1, attendance: 1,
    rvMy: 1, scheduleCal: 1, progress: 1, delay: 1, dataTrust: 1, wishSim: 1, movePrep: 1, maintFee: 1,
    rightsPack: 1, v184Hub: 1, glossary: 1, faq: 1
  };
  function perfContentVisibility() {
    if (!window.CSS || !window.CSS.supports || !window.CSS.supports('content-visibility', 'auto')) return;
    var list = qsa('.rv-pane .section');
    list.forEach(function (sec) {
      if (!sec.id || CV_SKIP[sec.id]) return;
      if (sec.querySelector('.rg-map,.um-stage,canvas,.leaflet-container,iframe,[style*="position:fixed"]')) return;
      if (sec.offsetHeight && sec.offsetHeight < 360) return;
      sec.classList.add('sg5-cv');
    });
  }

  /* ═══════════════ 3. 지도 레이어 시트 — 스위치를 눌러도 유지 ═══════════════ */
  function mapSheetFix() {
    var sheetEl = $('umLayerSheet');
    if (!sheetEl) return;
    var card = sheetEl.querySelector('.um-layer-card');
    if (!card) return;
    if (!card.querySelector('.um-layer-done')) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'um-layer-done';
      b.setAttribute('data-uml-close', '');
      b.innerHTML = '<span>적용하고 닫기</span><em id="umLayerDoneCount"></em>';
      card.appendChild(b);
    }
    function sync() {
      var on = qsa('.um-tg[aria-pressed="true"]', card).length
        + qsa('.jb-tb[aria-pressed="true"]', card).length
        + (qsa('#umHakgun .um-fly-i.is-on', card).length ? 1 : 0);
      var em = $('umLayerDoneCount');
      if (em) em.textContent = on ? on + '개 켜짐' : '';
      var badge = $('umLayerCount');
      if (badge) {
        badge.textContent = String(on);
        if (on) badge.removeAttribute('data-off'); else badge.setAttribute('data-off', '1');
      }
    }
    sync();
    sheetEl.addEventListener('click', function () { setTimeout(sync, 60); }, false);
    if (window.MutationObserver) {
      try {
        new MutationObserver(function () { sync(); }).observe(card, { subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'class'] });
      } catch (e) {}
    }
  }

  /* ═══════════════ 4. 신뢰 · 신선도 (기준일 · 근거 · 정정 제보 · 정정 이력) ═══════════════ */
  var CORR_KEY = 'sg5_corr_v1';
  var TRUST_ROWS = [
    {
      id: 'gosi', t: '사업시행계획인가', v: '2024-07-29 · 금정구 고시 제2024-113호 (8단계 중 4단계)',
      s: '금정구 고시문 · 사업시행계획(변경) 인가', date: '2026-12-04',
      href: 'https://www.geumjeong.go.kr/'
    },
    {
      id: 'zone', t: '정비구역 면적 · 세대수', v: '194,548.10㎡ · 28개동 3,802세대(임대 386 포함)',
      s: '사업시행계획인가 고시 · 공개 단지 정보', date: '2026-12-04',
      href: 'https://www.geumjeong.go.kr/'
    },
    {
      id: 'price', t: '평형별 분양가(추정)', v: '59타입 4억 5,000만 ~ 127타입 9억 4,000만 · 7개 평형',
      s: '2025.02 분양 통지 기준 · 공사비 750만원/평 가정 (확정치 아님)', date: '2026-12-04',
      href: '#calc'
    },
    {
      id: 'deal', t: '인근 단지 실거래', v: '15개 단지 · 계약일 2025-12-05 ~ 2026-12-04',
      s: '국토교통부 실거래가 공개시스템 신고 자료', date: '2026-12-04',
      href: 'https://rt.molit.go.kr/'
    },
    {
      id: 'zones', t: '부산 정비구역 378곳', v: '구역별 단계·세대수·거래순 · 인기 순위',
      s: '재개발닷컴 구역 DB · 호갱노노 주간·실시간 순위', date: '2026-12-04',
      href: '#busanRdev'
    },
    {
      id: 'maint', t: '인근 단지 관리비(추정)', v: '㎡당 1,906 ~ 2,235원 · 2026.09~10 부과분',
      s: 'K-apt 공동주택관리정보시스템 공개 자료', date: '2026-12-06',
      href: '#maintFee'
    }
  ];
  /* 사이트가 실제로 값을 고친 기록 (메모리에 남은 변경만) */
  var CORR_LOG = [
    { d: '2026-12-06', t: '지도 레이어 시트 수정', b: '위성·지적·용도지역 등 스위치를 누를 때마다 시트가 닫히던 동작을 고쳤습니다. 이제 <b>적용하고 닫기</b>로 닫습니다.' },
    { d: '2026-12-03', t: '사라졌던 기능 복구', b: '아침 자동 배포가 전날 작업을 덮어써 없어졌던 <b>상단 새로고침·카톡 버튼·안전마진 비교</b>를 복구했습니다.' },
    { d: '2026-12-02', t: '부산 인기 순위 연동', b: '고정 목록이던 순위를 <b>호갱노노 주간·실시간</b> 자료로 바꿨습니다.' }
  ];

  function correctionQueue() { return LSjson(CORR_KEY) || []; }
  function saveCorrection(rec) {
    var q = correctionQueue();
    q.unshift(rec);
    LSset(CORR_KEY, JSON.stringify(q.slice(0, 30)));
  }

  function buildTrustSection(host) {
    var sec = document.createElement('section');
    sec.className = 'section v184';
    sec.id = 'dataTrust';
    sec.setAttribute('data-group', 'status');
    sec.setAttribute('aria-labelledby', 'v184TrustT');
    sec.style.scrollMarginTop = '80px';

    var rows = TRUST_ROWS.map(function (r) {
      return '<div class="v184-trust-row">'
        + '<div class="v184-trust-t">' + esc(r.t) + freshChip(r.date) + '</div>'
        + '<div class="v184-trust-v">' + esc(r.v) + '</div>'
        + '<div class="v184-trust-s">근거 · ' + esc(r.s) + ' · ' + esc(r.date) + ' 확인' + '</div>'
        + '<div class="v184-trust-a">'
        + '<a class="v184-link" href="' + esc(r.href) + '"' + (r.href.charAt(0) === '#' ? '' : ' target="_blank" rel="noopener noreferrer"') + '>근거 보기 ›</a>'
        + '<button type="button" class="v184-btn sm ghost" data-corr="' + esc(r.id) + '">정정 제보</button>'
        + '</div></div>';
    }).join('');

    var logHtml = CORR_LOG.map(function (l) {
      return '<div class="v184-log"><span class="v184-log-d">' + esc(l.d) + '</span><span class="v184-log-b"><b>' + esc(l.t) + '</b><br>' + l.b + '</span></div>';
    }).join('');

    var mine = correctionQueue();
    var mineHtml = mine.length ? mine.slice(0, 5).map(function (m) {
      return '<div class="v184-log"><span class="v184-log-d">' + esc((m.at || '').slice(2, 10)) + '</span><span class="v184-log-b"><b>내 제보 · ' + esc(m.itemTitle || '') + '</b><br>' + esc(m.claim || '')
        + (m.sent ? ' · <span style="color:#0f8a4a">접수됨</span>' : ' · <span style="color:#b45309">전송 대기</span> <button type="button" class="v184-btn sm ghost" data-corr-retry="' + esc(m.id) + '">다시 보내기</button>') + '</span></div>';
    }).join('') : '';

    sec.innerHTML = '<span class="section-kicker">' + ico('i-shield-check') + '숫자의 근거 · 신선도</span>'
      + '<h2 id="v184TrustT">이 숫자, 언제 확인한 값인가요?</h2>'
      + '<p class="section-desc">모든 수치 옆에 <b>기준일</b>과 <b>근거</b>를 붙였습니다. 달라진 값은 <b>정정 이력</b>에 남기고, 틀린 부분은 조합원이 바로 제보할 수 있습니다.</p>'
      + '<div class="v184-card">' + rows + '</div>'
      + '<div class="v184-card"><h3>' + ico('i-clock', 15) + '사이트 정정 이력</h3>'
      + '<div id="v184CorrMine">' + mineHtml + '</div>'
      + '<div>' + logHtml + '</div>'
      + '<p class="v184-sub" style="margin:10px 0 0">제보는 운영진 확인 대기열로 들어가고, 확인되면 이 이력에 <b>정정</b>으로 남깁니다.</p></div>'
      + '<div class="v184-card" id="v184CorrQueue" hidden></div>';

    sec.addEventListener('click', function (e) {
      var b = e.target.closest('[data-corr]');
      if (b) { openCorrectionForm(b.getAttribute('data-corr')); return; }
      var r = e.target.closest('[data-corr-retry]');
      if (r) { retryCorrection(r.getAttribute('data-corr-retry'), r); return; }
      var q = e.target.closest('[data-corr-resolve]');
      if (q) { resolveCorrection(q.getAttribute('data-corr-resolve'), q); }
    });

    host.appendChild(sec);
  }

  function openCorrectionForm(itemId) {
    var row = TRUST_ROWS.filter(function (x) { return x.id === itemId; })[0] || TRUST_ROWS[0];
    var opts = TRUST_ROWS.map(function (r) {
      return '<option value="' + esc(r.id) + '"' + (r.id === row.id ? ' selected' : '') + '>' + esc(r.t) + '</option>';
    }).join('');
    var html = '<p class="v184-sub" style="margin-top:0">현장에서 본 공문·공고와 사이트 숫자가 다르면 알려 주세요. 운영진이 확인해 <b>정정 이력</b>에 남깁니다.</p>'
      + '<div class="v184-field"><label for="v184CorrItem">어떤 숫자인가요?</label><select id="v184CorrItem">' + opts + '</select></div>'
      + '<div class="v184-field"><label for="v184CorrCur">사이트에 적힌 값</label><input id="v184CorrCur" type="text" value="' + esc(row.v) + '" readonly></div>'
      + '<div class="v184-field"><label for="v184CorrClaim">맞는 값 · 근거 (필수)</label><textarea id="v184CorrClaim" maxlength="600" placeholder="예: 12/05 정정공고에서 84타입 분양가가 6억 4,100만으로 바뀌었습니다. 고시문 링크: …"></textarea></div>'
      + '<div class="v184-field"><label for="v184CorrEv">근거 링크 · 사진 설명 (선택)</label><input id="v184CorrEv" type="text" maxlength="300" placeholder="공고 링크나 사진을 찍은 문서 이름"></div>'
      + '<div class="v184-field"><label for="v184CorrContact">연락처 (선택 · 운영진 확인용)</label><input id="v184CorrContact" type="text" maxlength="80" placeholder="전화·이메일 (비워도 됩니다)"></div>'
      + '<button type="button" class="v184-btn pri wide" id="v184CorrSend">제보 보내기</button>'
      + '<div class="v184-msg" id="v184CorrMsg" role="status" aria-live="polite"></div>'
      + '<p class="v184-sub" style="margin-top:12px">연결이 안 되면 이 기기에 저장해 두었다가 다시 보낼 수 있습니다. 급하면 운영진 메일 <a class="v184-link" href="mailto:' + OPERATOR_MAIL + '">' + OPERATOR_MAIL + '</a>로도 보내 주세요.</p>';

    var el = sheet('v184CorrSheet', '정정 제보', html, {
      onMount: function (box) {
        var sel = box.querySelector('#v184CorrItem');
        sel.addEventListener('change', function () {
          var r = TRUST_ROWS.filter(function (x) { return x.id === sel.value; })[0] || TRUST_ROWS[0];
          box.querySelector('#v184CorrCur').value = r.v;
        });
        box.querySelector('#v184CorrSend').addEventListener('click', function () {
          var btn = this;
          var item = TRUST_ROWS.filter(function (x) { return x.id === sel.value; })[0] || TRUST_ROWS[0];
          var claim = (box.querySelector('#v184CorrClaim').value || '').trim();
          var ev = (box.querySelector('#v184CorrEv').value || '').trim();
          var contact = (box.querySelector('#v184CorrContact').value || '').trim();
          var msg = box.querySelector('#v184CorrMsg');
          if (claim.length < 5) { msg.className = 'v184-msg err'; msg.textContent = '맞는 값과 근거를 5자 이상 적어 주세요.'; return; }
          var rec = {
            id: 'c' + Date.now().toString(36),
            at: new Date().toISOString(),
            item: item.id, itemTitle: item.t, current: item.v,
            claim: claim, evidence: ev, contact: contact, sent: false
          };
          btn.disabled = true;
          msg.className = 'v184-msg';
          msg.textContent = '보내는 중…';
          sendCorrection(rec).then(function (ok) {
            btn.disabled = false;
            rec.sent = ok;
            saveCorrection(rec);
            if (ok) {
              msg.className = 'v184-msg ok';
              msg.textContent = '제보를 접수했습니다. 운영진 확인 뒤 정정 이력에 남깁니다.';
              box.querySelector('#v184CorrClaim').value = '';
              box.querySelector('#v184CorrEv').value = '';
              refreshCorrectionMine();
            } else {
              msg.className = 'v184-msg err';
              msg.textContent = '지금은 전송이 안 돼 기기에 저장했습니다. 정정 이력에서 [다시 보내기]를 눌러 주세요.';
              refreshCorrectionMine();
            }
          });
        });
      }
    });
    return el;
  }

  function sendCorrection(rec) {
    return fetch('/api/qa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'correction',
        item: rec.item, itemTitle: rec.itemTitle, current: rec.current,
        claim: rec.claim, evidence: rec.evidence, contact: rec.contact
      })
    }).then(function (r) { return r.json(); }).then(function (d) { return !!(d && d.ok); })
      .catch(function () { return false; });
  }
  function retryCorrection(id, btn) {
    var q = correctionQueue();
    var rec = null;
    for (var i = 0; i < q.length; i++) if (q[i].id === id) { rec = q[i]; break; }
    if (!rec) return;
    if (btn) { btn.disabled = true; btn.textContent = '보내는 중…'; }
    sendCorrection(rec).then(function (ok) {
      rec = null;
      var q2 = correctionQueue();
      for (var i = 0; i < q2.length; i++) if (q2[i].id === id) { q2[i].sent = ok; rec = q2[i]; break; }
      LSset(CORR_KEY, JSON.stringify(q2));
      refreshCorrectionMine();
    });
  }
  function refreshCorrectionMine() {
    var host = $('v184CorrMine');
    if (!host) return;
    var mine = correctionQueue();
    host.innerHTML = mine.length ? mine.slice(0, 5).map(function (m) {
      return '<div class="v184-log"><span class="v184-log-d">' + esc((m.at || '').slice(2, 10)) + '</span><span class="v184-log-b"><b>내 제보 · ' + esc(m.itemTitle || '') + '</b><br>' + esc(m.claim || '')
        + (m.sent ? ' · <span style="color:#0f8a4a">접수됨</span>' : ' · <span style="color:#b45309">전송 대기</span> <button type="button" class="v184-btn sm ghost" data-corr-retry="' + esc(m.id) + '">다시 보내기</button>') + '</span></div>';
    }).join('') : '';
  }

  /* 운영진 전용 — 정정 제보 큐 (제보가 실제로 처리되는 곳) */
  function maybeCorrQueue() {
    if (!isAdmin() || !token()) return;
    var host = $('v184CorrQueue');
    if (!host) return;
    host.hidden = false;
    fetch('/api/qa?type=correction', { headers: { Authorization: 'Bearer ' + token() }, cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok) throw new Error('load');
        var items = d.items || [];
        host.innerHTML = '<h3>' + ico('i-shield-check', 15) + '정정 제보 큐 · 운영진</h3>'
          + (items.length ? items.map(function (it) {
            return '<div class="v184-trust-row"><div class="v184-trust-t">' + esc(it.itemTitle || it.item)
              + '<span class="v184-chip mute">' + esc(String(it.created_at || '').slice(5, 10)) + '</span></div>'
              + '<div class="v184-trust-v">' + esc(it.claim) + '</div>'
              + (it.evidence ? '<div class="v184-trust-s">근거 · ' + esc(it.evidence) + '</div>' : '')
              + (it.contact ? '<div class="v184-trust-s">연락 · ' + esc(it.contact) + '</div>' : '')
              + '<div class="v184-trust-a"><button type="button" class="v184-btn sm" data-corr-resolve="' + esc(it.id) + '">확인·처리완료</button></div></div>';
          }).join('') : '<p class="v184-sub" style="margin:0">대기 중인 정정 제보가 없습니다.</p>')
          + '<p class="v184-sub" style="margin:8px 0 0">처리완료를 누르면 큐에서 내려갑니다. 값이 실제로 바뀌면 위 <b>정정 이력</b>에 한 줄 남겨 주세요.</p>';
      })
      .catch(function () { host.hidden = true; });
  }
  function resolveCorrection(id, btn) {
    if (!id || !token()) return;
    if (btn) { btn.disabled = true; btn.textContent = '처리 중…'; }
    fetch('/api/qa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token() },
      body: JSON.stringify({ action: 'correction-resolve', id: id })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok) throw new Error('fail');
      maybeCorrQueue();
    }).catch(function () { if (btn) { btn.disabled = false; btn.textContent = '확인·처리완료'; } });
  }

  /* 섹션 제목 옆에 기준일 칩을 붙인다 (실제 카드에 보이는 신선도 표시) */
  var FRESH_TARGETS = [
    { id: 'rgSummary', date: '2026-12-04', src: '금정구 고시 제2024-113호' },
    { id: 'progress', date: '2026-12-04', src: '사업시행인가 고시' },
    { id: 'calc', date: '2026-12-04', src: '2025.02 분양통지·공사비 가정' },
    { id: 'safetyMargin', date: '2026-12-04', src: '국토교통부 실거래' },
    { id: 'market', date: '2026-12-04', src: '국토교통부 실거래' }
  ];
  function attachFreshChips() {
    FRESH_TARGETS.forEach(function (t) {
      var sec = $(t.id);
      if (!sec) return;
      var kicker = sec.querySelector('.section-kicker');
      if (!kicker || kicker.querySelector('[data-v184fresh]')) return;
      var span = document.createElement('span');
      span.setAttribute('data-v184fresh', '1');
      span.innerHTML = freshChip(t.date);
      span.title = '근거 · ' + t.src + ' · ' + t.date + ' 확인';
      span.style.marginLeft = '6px';
      kicker.appendChild(span);
    });
  }

  /* ═══════════════ 5. 입력값 백업 · 복원 · 초기화 ═══════════════ */
  var BACKUP_KEYS = [
    'sg5_calc_v1', 'sg5_my_home_v1', 'sg5_check_v1', 'sg5_fund_plan_v1',
    'sg5_quick_order_v1', 'sg5_calc_mode_v1', 'sg5_buyer_v1', 'sg5_like_on',
    'sg5_cmt_hearts_v1', 'sg5_recent_q_v1', 'sg5_theme', 'sg5_fs', 'sg5_season_off',
    'sg5_wish_v1', 'sg5_move_v1', 'sg5_a11y_v1', 'sg5_saver_v1',
    'sg5_pay_ledger_v1', 'sg5_loan_block_v1',
    'sg5_notice_verify_v1', 'sg5_haptic_v1', 'sg5_stack_auto_v1'
  ];
  function b64enc(str) {
    return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64dec(s) {
    s = String(s).replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    return decodeURIComponent(escape(atob(s)));
  }
  function backupCollect() {
    var out = {};
    BACKUP_KEYS.forEach(function (k) {
      var v = LSget(k, null);
      if (v != null && v !== '') out[k] = v;
    });
    return out;
  }
  function backupCode() {
    var payload = { v: 1, at: new Date().toISOString(), app: 'seogeumsa5', data: backupCollect() };
    return 'SG5-1.' + b64enc(JSON.stringify(payload));
  }
  var BACKUP_LABELS = {
    sg5_calc_v1: '분담금 계산기 입력값', sg5_my_home_v1: 'MY BOX 카드',
    sg5_check_v1: '정상화 체크리스트', sg5_fund_plan_v1: '이주비 자금계획',
    sg5_quick_order_v1: '바로가기 순서', sg5_calc_mode_v1: '계산 기준(매수자)',
    sg5_buyer_v1: '입주권 매수 계산', sg5_like_on: '좋아요 표시',
    sg5_cmt_hearts_v1: '의견 공감', sg5_recent_q_v1: '최근 검색어',
    sg5_theme: '다크모드', sg5_fs: '글자 크기', sg5_season_off: '계절 효과',
    sg5_wish_v1: '희망평형 순위', sg5_move_v1: '이주 준비 체크',
    sg5_a11y_v1: '접근성 설정', sg5_saver_v1: '데이터 절약',
    sg5_pay_ledger_v1: '납부 영수증 대장', sg5_loan_block_v1: '이주비 점검 답',
    sg5_notice_verify_v1: '통지서 검산 입력', sg5_haptic_v1: '진동(햅틱)', sg5_stack_auto_v1: '홈 카드 자동 넘김'
  };
  function manWon(n) {
    n = Number(n) || 0;
    if (!n) return '0';
    if (n >= 100000000) {
      var eok = Math.floor(n / 100000000), man = Math.round((n % 100000000) / 10000);
      return eok + '억' + (man ? ' ' + man.toLocaleString('ko-KR') + '만' : '');
    }
    return Math.round(n / 10000).toLocaleString('ko-KR') + '만';
  }
  function bkJson(v) { if (v && typeof v === 'object') return v; try { return JSON.parse(v); } catch (e) { return null; } }
  function bkArr(v) { var a = bkJson(v); return Array.isArray(a) ? a : []; }

  /* 저장된 값을 사람 말로 — 원본 JSON·base64 를 화면에 늘어놓지 않는다 */
  function backupRows(data) {
    var out = [];
    Object.keys(data || {}).forEach(function (k) {
      var v = data[k], d = '저장됨';
      try {
        if (k === 'sg5_calc_v1') {
          var c = bkJson(v) || {};
          d = '종전자산 ' + manWon(c.asset) + ' · 분양가 ' + manWon(c.price) +
            ' · 공사비 ' + (c.cost || 750) + '만/평' + (c.delay ? ' · 지연 ' + c.delay + '년' : '');
        } else if (k === 'sg5_my_home_v1') {
          var m = bkJson(v) || {};
          d = '권리가액 ' + manWon(m.right) + ' · 분양가 ' + manWon(m.price);
        } else if (k === 'sg5_check_v1') {
          var a = bkArr(v);
          d = a.length ? a.length + '개 항목 확인함 (5개 중)' : '확인한 항목 없음';
        } else if (k === 'sg5_fund_plan_v1') {
          var f = bkJson(v) || {};
          d = 'LTV ' + Math.round((Number(f.ltv) || 0) * 100) + '% · 금리 ' + (f.rate || 0) + '% · ' + (f.months || 0) + '개월';
        } else if (k === 'sg5_quick_order_v1') {
          d = bkArr(v).length + '개 바로가기 순서';
        } else if (k === 'sg5_calc_mode_v1') {
          d = String(v).indexOf('buyer') >= 0 || String(v) === '1' ? '입주권 매수자 기준' : '조합원 기준';
        } else if (k === 'sg5_buyer_v1') {
          var b = bkJson(v) || {};
          d = '분양가 ' + manWon(b.price) + ' · 권리가액 ' + manWon(b.right) + (b.prem ? ' · 프리미엄 ' + manWon(b.prem) : '');
        } else if (k === 'sg5_like_on') {
          d = String(v) === '1' || v === true ? '켜짐' : '꺼짐';
        } else if (k === 'sg5_cmt_hearts_v1') {
          var h = bkJson(v) || {};
          d = Object.keys(h).filter(function (x) { return h[x]; }).length + '개 의견에 공감';
        } else if (k === 'sg5_recent_q_v1') {
          var r = bkArr(v);
          d = r.length ? r.slice(0, 3).join(' · ') : '없음';
        } else if (k === 'sg5_theme') {
          d = String(v) === 'dark' ? '다크' : '라이트';
        } else if (k === 'sg5_fs') {
          d = ({ normal: '보통', large: '크게', xlarge: '아주 크게' })[String(v)] || '보통';
        } else if (k === 'sg5_season_off') {
          d = (String(v) === 'true' || String(v) === '1') ? '계절 효과 끔' : '계절 효과 켬';
        } else if (k === 'sg5_wish_v1') {
          var w = bkJson(v) || {}, ty = w.ranks || w.types || w.type || w.order;
          if (ty && ty.length) d = (Array.isArray(ty) ? ty.join(' · ') : String(ty)).replace(/타입/g, '') + '타입 순위';
          else if (Number(w.right) > 0) d = '권리가액 ' + manWon(w.right);
        } else if (k === 'sg5_move_v1') {
          var mv = bkJson(v) || {};
          if (Array.isArray(mv)) d = '완료 ' + mv.filter(Boolean).length + '단계';
          else d = '완료 ' + Object.keys(mv).filter(function (x) { return mv[x]; }).length + '단계';
        } else if (k === 'sg5_a11y_v1') {
          var a2 = bkJson(v) || {}, parts = [];
          if (a2.motion) parts.push('모션 줄이기');
          if (a2.contrast) parts.push('고대비');
          if (a2.cb) parts.push('색약 배려');
          d = parts.length ? parts.join(' · ') : '켜진 항목 없음';
        } else if (k === 'sg5_saver_v1') {
          d = '데이터 절약 켜짐';
        } else if (k === 'sg5_pay_ledger_v1') {
          var pl = bkArr(v), tot = 0;
          pl.forEach(function (x) { tot += Number(x && x.amount) || 0; });
          d = pl.length ? pl.length + '건 · ' + manWon(tot) + ' 원' : '기록 없음';
        } else if (k === 'sg5_loan_block_v1') {
          var lb = bkJson(v) || {};
          d = '7문항 중 ' + Object.keys(lb).length + '개 답함';
        } else if (k === 'sg5_notice_verify_v1') {
          var nv = bkJson(v) || {};
          d = (nv.asset ? '종전자산 ' + manWon(nv.asset) : '입력 전') +
            (nv.ratio ? ' · 비례율 ' + nv.ratio + '%' : '') +
            (nv.pay || nv.right ? ' · 권리가액 ' + manWon(nv.right) : '');
        } else if (k === 'sg5_haptic_v1') {
          d = String(v) === '0' ? '진동 끔' : '진동 켬';
        } else if (k === 'sg5_stack_auto_v1') {
          d = String(v) === '0' ? '자동 넘김 끔' : '자동 넘김 켬';
        }
      } catch (e) { d = '저장됨'; }
      out.push({ k: k, t: BACKUP_LABELS[k] || '저장 항목', d: d });
    });
    return out;
  }
  /* 사람 말 요약 목록 (내보내기 · 복원 미리보기 공통) */
  function backupSummary(data, opts) {
    opts = opts || {};
    var rows = backupRows(data);
    if (!rows.length) return '<div class="v184-msg err">담긴 항목이 없습니다.</div>';
    return '<div class="v184-bk-list">' + rows.map(function (r) {
      return '<div class="v184-bk-row"><b>' + esc(r.t) + '</b><span>' + esc(r.d) + '</span></div>';
    }).join('') + '</div>';
  }
  function bkStamp(iso) {
    var d = iso ? new Date(iso) : new Date();
    if (isNaN(d.getTime())) d = new Date();
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function bkSize(txt) {
    var b = String(txt || '').length;
    return b < 1024 ? b + 'B' : (Math.round(b / 1024 * 10) / 10) + 'KB';
  }
  /* 복사 — Clipboard API 가 막힌 WebView 에서도 되게 예비 경로를 둔다 */
  function bkCopy(text) {
    return new Promise(function (res, rej) {
      function fallback() {
        try {
          var ta = document.createElement('textarea');
          ta.value = text; ta.setAttribute('readonly', '');
          ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
          document.body.appendChild(ta); ta.select();
          var ok = document.execCommand && document.execCommand('copy');
          ta.remove();
          ok ? res() : rej();
        } catch (e) { rej(); }
      }
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(res, fallback);
          return;
        }
      } catch (e) {}
      fallback();
    });
  }

  function openBackupSheet() {
    var html = '<p class="v184-sub" style="margin-top:0">MY BOX · 체크리스트 · 바로가기 순서처럼 <b>이 기기에만</b> 저장되는 입력값입니다. 이름·주소·연락처는 담기지 않습니다.</p>'
      + '<div class="v184-card"><h3>' + ico('i-download', 15) + '내 데이터 내보내기</h3>'
      + '<div class="v184-bk-head" id="v184BackupHead"></div>'
      + '<div id="v184BackupList"></div>'
      + '<div class="v184-bk-acts">'
      + '<button type="button" class="v184-btn pri" id="v184BackupCopy">복사</button>'
      + '<button type="button" class="v184-btn ghost" id="v184BackupSave">파일로 저장(.txt)</button>'
      + '<button type="button" class="v184-btn ghost" id="v184BackupKakao">카톡으로 보내기</button></div>'
      + '<button type="button" class="v184-bk-toggle" id="v184CodeToggle" aria-expanded="false">코드 보기</button>'
      + '<div id="v184CodeBox" hidden>'
      + '<textarea id="v184BackupCode" readonly style="width:100%;box-sizing:border-box;min-height:80px;padding:10px;border-radius:11px;border:1px solid var(--v-line);font-size:.64rem;line-height:1.5;background:var(--v-soft);color:var(--v-sub);word-break:break-all"></textarea>'
      + '<button type="button" class="v184-btn ghost sm" id="v184BackupRefresh" style="margin-top:6px">지금 값으로 새로 만들기</button></div>'
      + '<div class="v184-msg" id="v184BackupMsg1" role="status" aria-live="polite"></div></div>'
      + '<div class="v184-card"><h3>' + ico('i-copy', 15) + '코드로 복원</h3>'
      + '<p class="v184-sub" style="margin-top:0">받은 코드를 붙여넣으면 <b>어떤 항목이 바뀌는지</b> 사람 말로 먼저 보여 드립니다.</p>'
      + '<button type="button" class="v184-btn wide" id="v184RestoreOpen">받은 코드 붙여넣기</button>'
      + '<div id="v184RestoreBox" hidden style="margin-top:9px">'
      + '<div class="v184-field"><label for="v184RestoreCode">받은 코드</label>'
      + '<textarea id="v184RestoreCode" placeholder="여기에 붙여넣기" style="min-height:64px;font-size:.68rem;word-break:break-all"></textarea></div>'
      + '<button type="button" class="v184-btn wide" id="v184RestoreCheck">복원할 내용 확인</button>'
      + '<div id="v184RestorePrev" style="margin-top:8px"></div></div>'
      + '<div class="v184-msg" id="v184BackupMsg2" role="status" aria-live="polite"></div></div>'
      + '<div class="v184-card"><h3>' + ico('i-alert', 15) + '이 기기 데이터 초기화</h3>'
      + '<p class="v184-sub" style="margin-top:0">MY BOX·체크리스트·바로가기 순서 등 이 기기에 저장된 입력값만 지웁니다. 계정·로그인은 지워지지 않습니다.</p>'
      + '<button type="button" class="v184-btn wide" id="v184ResetBtn" style="color:#b91c1c;border-color:rgba(239,68,68,.35);background:rgba(239,68,68,.07)">초기화하기</button>'
      + '<div class="v184-msg" id="v184BackupMsg3" role="status" aria-live="polite"></div></div>';

    var pending = null, currentCode = '';
    sheet('v184BackupSheet', '내 데이터 백업 · 복원', html, {
      onMount: function (box) {
        function refreshCode() {
          currentCode = backupCode();
          var payload = null;
          try { payload = JSON.parse(b64dec(currentCode.slice(6))); } catch (e) { payload = null; }
          var data = (payload && payload.data) || {};
          var rows = backupRows(data);
          box.querySelector('#v184BackupHead').innerHTML = '<b>항목 ' + rows.length + '개</b><span>약 ' + bkSize(currentCode) + ' · ' + bkStamp(payload && payload.at) + ' 저장</span>';
          box.querySelector('#v184BackupList').innerHTML = backupSummary(data);
          box.querySelector('#v184BackupCode').value = currentCode;
        }
        refreshCode();
        box.querySelector('#v184BackupRefresh').addEventListener('click', function () {
          refreshCode();
          var m = box.querySelector('#v184BackupMsg1');
          m.className = 'v184-msg ok'; m.textContent = '지금 값으로 새로 만들었습니다.';
        });
        box.querySelector('#v184CodeToggle').addEventListener('click', function () {
          var on = this.getAttribute('aria-expanded') !== 'true';
          this.setAttribute('aria-expanded', on ? 'true' : 'false');
          this.textContent = on ? '코드 접기' : '코드 보기';
          box.querySelector('#v184CodeBox').hidden = !on;
        });
        box.querySelector('#v184BackupCopy').addEventListener('click', function () {
          var msg = box.querySelector('#v184BackupMsg1');
          var done = function (ok) {
            msg.className = 'v184-msg ' + (ok ? 'ok' : 'err');
            msg.textContent = ok ? '백업 코드를 복사했습니다. 메모나 ‘나에게 보내기’로 보관하세요.' : '복사가 안 됐습니다. 코드 보기를 열어 길게 눌러 직접 복사해 주세요.';
          };
          try {
            bkCopy(currentCode).then(function () { done(true); }, function () { done(false); });
          } catch (e) { done(false); }
        });
        box.querySelector('#v184BackupSave').addEventListener('click', function () {
          var msg = box.querySelector('#v184BackupMsg1');
          try {
            var name = '서금사5_내데이터_' + bkStamp().replace(/[^0-9]/g, '').slice(0, 12) + '.txt';
            var blob = new Blob(['서금사5구역 안내 — 내 데이터 백업\n저장 ' + bkStamp() + '\n\n' + currentCode + '\n'], { type: 'text/plain;charset=utf-8' });
            var a = document.createElement('a');
            a.href = URL.createObjectURL(blob); a.download = name;
            document.body.appendChild(a); a.click();
            setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1200);
            msg.className = 'v184-msg ok'; msg.textContent = '파일로 저장했습니다. (다운로드 폴더 · ' + name + ')';
          } catch (e) {
            msg.className = 'v184-msg err'; msg.textContent = '파일 저장이 안 됐습니다. 코드 보기를 열어 복사해 주세요.';
          }
        });
        box.querySelector('#v184BackupKakao').addEventListener('click', function () {
          var msg = box.querySelector('#v184BackupMsg1');
          var text = '서금사5구역 내 데이터 백업 (' + bkStamp() + ')\n' + currentCode;
          if (navigator.share) {
            navigator.share({ title: '서금사5구역 내 데이터 백업', text: text }).then(function () {
              msg.className = 'v184-msg ok'; msg.textContent = '공유 창을 열었습니다. 카카오톡을 고르면 ‘나에게 보내기’로 보관할 수 있어요.';
            }, function () {});
            return;
          }
          try {
            bkCopy(text).then(function () {
              msg.className = 'v184-msg ok'; msg.textContent = '복사했습니다. 카카오톡 ‘나에게 보내기’에 붙여넣어 주세요.';
            }, function () {
              msg.className = 'v184-msg err'; msg.textContent = '이 브라우저에서는 바로 보낼 수 없습니다. 코드 보기를 열어 복사해 주세요.';
            });
            return;
          } catch (e) {}
          msg.className = 'v184-msg err'; msg.textContent = '이 브라우저에서는 바로 보낼 수 없습니다. 코드 보기를 열어 복사해 주세요.';
        });
        box.querySelector('#v184RestoreOpen').addEventListener('click', function () {
          var b = box.querySelector('#v184RestoreBox');
          b.hidden = !b.hidden;
          this.textContent = b.hidden ? '받은 코드 붙여넣기' : '붙여넣기 접기';
        });
        box.querySelector('#v184RestoreCheck').addEventListener('click', function () {
          var msg = box.querySelector('#v184BackupMsg2');
          var prev = box.querySelector('#v184RestorePrev');
          var raw = (box.querySelector('#v184RestoreCode').value || '').trim();
          prev.innerHTML = '';
          if (raw.indexOf('SG5-1.') !== 0) { msg.className = 'v184-msg err'; msg.textContent = '백업 코드 형식이 아닙니다. 복사한 코드가 잘리지 않았는지 확인해 주세요.'; return; }
          var payload = null;
          try { payload = JSON.parse(b64dec(raw.slice(6))); } catch (e) { payload = null; }
          if (!payload || payload.v !== 1 || !payload.data) { msg.className = 'v184-msg err'; msg.textContent = '코드를 읽지 못했습니다. 복사한 코드가 잘리지 않았는지 확인해 주세요.'; return; }
          pending = payload;
          var inc = {}, now = backupCollect();
          Object.keys(payload.data).forEach(function (k) { if (BACKUP_KEYS.indexOf(k) >= 0) inc[k] = payload.data[k]; });
          var keep = {};
          Object.keys(now).forEach(function (k) { if (!(k in inc)) keep[k] = now[k]; });
          msg.className = 'v184-msg';
          msg.textContent = bkStamp(payload.at) + ' 백업 · 아래 ' + Object.keys(inc).length + '개 항목을 바꿉니다.';
          prev.innerHTML = '<div class="v184-bk-sec">덮어쓸 항목</div>' + backupSummary(inc)
            + (Object.keys(keep).length ? '<div class="v184-bk-sec">그대로 둘 항목</div>' + backupSummary(keep) : '')
            + '<button type="button" class="v184-btn green wide" id="v184RestoreGo" style="margin-top:10px">이 값으로 복원하기</button>';
          prev.querySelector('#v184RestoreGo').addEventListener('click', function () {
            var n = 0;
            Object.keys(pending.data).forEach(function (k) {
              if (BACKUP_KEYS.indexOf(k) < 0) return;
              if (LSset(k, pending.data[k])) n += 1;
            });
            msg.className = 'v184-msg ok';
            msg.textContent = n + '개 항목을 복원했습니다. 화면을 새로 고치면 적용됩니다.';
            setTimeout(function () { location.reload(); }, 900);
          });
        });
        var resetStep = 0;
        box.querySelector('#v184ResetBtn').addEventListener('click', function () {
          var btn = this;
          var msg = box.querySelector('#v184BackupMsg3');
          resetStep += 1;
          if (resetStep === 1) {
            msg.className = 'v184-msg err';
            msg.textContent = '정말 지우려면 한 번 더 눌러 주세요. 되돌릴 수 없습니다.';
            btn.textContent = '그래도 초기화';
            setTimeout(function () { resetStep = 0; btn.textContent = '초기화하기'; }, 6000);
            return;
          }
          var n = 0;
          ['sg5_calc_v1', 'sg5_my_home_v1', 'sg5_check_v1', 'sg5_fund_plan_v1', 'sg5_quick_order_v1', 'sg5_calc_mode_v1', 'sg5_buyer_v1', 'sg5_wish_v1', 'sg5_move_v1'].forEach(function (k) { if (LSdel(k)) n += 1; });
          msg.className = 'v184-msg ok';
          msg.textContent = n + '개 항목을 지웠습니다. 화면을 새로 고치면 처음 상태로 돌아갑니다.';
          btn.textContent = '초기화하기';
          resetStep = 0;
          setTimeout(function () { location.reload(); }, 1000);
        });
      }
    });
  }

  /* ═══════════════ 6. 회원 탈퇴 · 내 데이터 삭제 ═══════════════ */
  function openDeleteSheet() {
    var logged = !!token();
    if (!logged) {
      sheet('v184DelSheet', '회원 탈퇴', '<div class="v184-card"><p class="v184-sub" style="margin:0">탈퇴는 로그인한 계정에서만 할 수 있습니다. 먼저 로그인해 주세요.</p>'
        + '<button type="button" class="v184-btn pri wide" id="v184DelLogin" style="margin-top:10px">로그인 열기</button></div>', {
        onMount: function (box) {
          box.querySelector('#v184DelLogin').addEventListener('click', function () {
            closeSheet('v184DelSheet');
            var b = $('sg5AuthTopBtn'); if (b) b.click();
          });
        }
      });
      return;
    }
    var html = '<div class="v184-card">'
      + '<h3>' + ico('i-alert', 15) + '탈퇴하면 이렇게 됩니다</h3>'
      + '<ul class="v184-sub" style="margin:0;padding-left:16px">'
      + '<li>계정과 프로필(닉네임·동호)이 <b>삭제</b>되고 되돌릴 수 없습니다.</li>'
      + '<li>Q&amp;A·의견에 남긴 글은 작성자 표시만 남고 그대로 공개됩니다.</li>'
      + '<li>MY BOX·체크리스트 같은 기기 데이터는 아래 선택에 따라 함께 지웁니다.</li>'
      + '</ul></div>'
      + '<div class="v184-card"><label style="display:flex;align-items:center;gap:8px;font-size:.78rem;font-weight:800"><input type="checkbox" id="v184DelLocal" style="width:17px;height:17px"> 이 기기에 저장된 내 데이터도 함께 지우기</label></div>'
      + '<div class="v184-field"><label for="v184DelWord">확인을 위해 <b>탈퇴</b>라고 적어 주세요</label><input id="v184DelWord" type="text" autocomplete="off" placeholder="탈퇴"></div>'
      + '<button type="button" class="v184-btn wide" id="v184DelGo" style="color:#fff;background:#d33a3a;border-color:#d33a3a">회원 탈퇴 실행</button>'
      + '<div class="v184-msg" id="v184DelMsg" role="status" aria-live="polite"></div>';
    sheet('v184DelSheet', '회원 탈퇴 · 내 데이터 삭제', html, {
      onMount: function (box) {
        box.querySelector('#v184DelGo').addEventListener('click', function () {
          var btn = this;
          var msg = box.querySelector('#v184DelMsg');
          var word = (box.querySelector('#v184DelWord').value || '').trim();
          if (word !== '탈퇴') { msg.className = 'v184-msg err'; msg.textContent = '확인 문구가 다릅니다. 탈퇴라고 적어 주세요.'; return; }
          btn.disabled = true;
          msg.className = 'v184-msg';
          msg.textContent = '계정을 지우는 중입니다…';
          fetch('/api/members', { method: 'DELETE', headers: { Authorization: 'Bearer ' + token() } })
            .then(function (r) { return r.json(); })
            .then(function (d) {
              if (!d || !d.ok) throw new Error((d && d.error) || 'fail');
              if (box.querySelector('#v184DelLocal').checked) {
                BACKUP_KEYS.forEach(function (k) { LSdel(k); });
              }
              var c = sb();
              var after = function () { msg.className = 'v184-msg ok'; msg.textContent = '탈퇴했습니다. 잠시 뒤 화면을 새로 고칩니다.'; setTimeout(function () { location.reload(); }, 1200); };
              if (c && c.auth && c.auth.signOut) c.auth.signOut().then(after, after); else after();
            })
            .catch(function (err) {
              btn.disabled = false;
              msg.className = 'v184-msg err';
              msg.textContent = '탈퇴 처리에 실패했습니다(' + (err && err.message ? err.message : '연결 오류') + '). 운영진 메일 ' + OPERATOR_MAIL + ' 로 요청해 주세요.';
            });
        });
      }
    });
  }

  /* ═══════════════ 7. 접근성 3종 · 데이터 절약 ═══════════════ */
  var A11Y_KEY = 'sg5_a11y_v1';
  var SAVER_KEY = 'sg5_saver_v1';
  function a11yState() { return LSjson(A11Y_KEY) || {}; }
  function applyPrefs() {
    var st = a11yState();
    var html = document.documentElement;
    if (st.motion) html.setAttribute('data-motion', 'reduce'); else html.removeAttribute('data-motion');
    if (st.contrast) html.setAttribute('data-contrast', 'high'); else html.removeAttribute('data-contrast');
    if (st.cb) html.setAttribute('data-cb', '1'); else html.removeAttribute('data-cb');
    if (LSget(SAVER_KEY, '') === '1') html.setAttribute('data-saver', '1'); else html.removeAttribute('data-saver');
    syncPrefSwitches();
  }
  function setA11y(key, on) {
    var st = a11yState();
    st[key] = !!on;
    LSset(A11Y_KEY, JSON.stringify(st));
    applyPrefs();
  }
  function setSaver(on) {
    if (on) LSset(SAVER_KEY, '1'); else LSdel(SAVER_KEY);
    applyPrefs();
    var layer = $('sg5SeasonLayer');
    if (on && layer) layer.style.display = 'none';
    if (!on && layer) layer.style.display = '';
  }
  function syncPrefSwitches() {
    var st = a11yState();
    [['sg5SetMotionSwitch', st.motion], ['sg5SetContrastSwitch', st.contrast], ['sg5SetCbSwitch', st.cb], ['sg5SetSaverSwitch', LSget(SAVER_KEY, '') === '1']]
      .forEach(function (p) {
        var el = $(p[0]);
        if (el) { el.classList.toggle('is-on', !!p[1]); el.setAttribute('aria-checked', p[1] ? 'true' : 'false'); }
      });
  }

  function injectSettings() {
    var backdrop = $('sg5SettingsBackdrop');
    if (!backdrop || $('v184SetSec')) return;
    var inner = backdrop.querySelector('.sg5-set-in');
    if (!inner) return;
    var sec = document.createElement('div');
    sec.className = 'sg5-set-sec';
    sec.id = 'v184SetSec';
    sec.innerHTML = '<div class="sg5-set-label">내 데이터 · 접근성</div>'
      + '<button type="button" class="sg5-set-row" id="v184SetBackupRow"><svg class="sg5-set-ic"><use href="#i-download"></use></svg><span class="sg5-set-row-t">내 데이터 백업 · 복원<span class="sg5-set-sub">MY BOX·체크리스트를 한 줄 코드로 옮기기</span></span><span class="sg5-set-chev">›</span></button>'
      + '<button type="button" class="sg5-set-row" id="v184SetA11yRow"><svg class="sg5-set-ic"><use href="#i-eye"></use></svg><span class="sg5-set-row-t">모션 줄이기<span class="sg5-set-sub">눈·불꽃·전환 애니메이션을 멈춥니다</span></span><span class="sg5-switch" id="sg5SetMotionSwitch"></span></button>'
      + '<button type="button" class="sg5-set-row" id="v184SetContrastRow"><svg class="sg5-set-ic"><use href="#i-sun"></use></svg><span class="sg5-set-row-t">고대비 화면<span class="sg5-set-sub">글자·테두리 대비를 높입니다</span></span><span class="sg5-switch" id="sg5SetContrastSwitch"></span></button>'
      + '<button type="button" class="sg5-set-row" id="v184SetCbRow"><svg class="sg5-set-ic"><use href="#i-chart"></use></svg><span class="sg5-set-row-t">색약 배려<span class="sg5-set-sub">색만으로 구분하던 그래프에 무늬를 더합니다</span></span><span class="sg5-switch" id="sg5SetCbSwitch"></span></button>'
      + '<button type="button" class="sg5-set-row" id="v184SetSaverRow"><svg class="sg5-set-ic"><use href="#i-device"></use></svg><span class="sg5-set-row-t">데이터 절약 모드<span class="sg5-set-sub">뉴스 사진·장식 효과를 끕니다</span></span><span class="sg5-switch" id="sg5SetSaverSwitch"></span></button>'
      + '<button type="button" class="sg5-set-row" id="v184SetDeleteRow"><svg class="sg5-set-ic"><use href="#i-user"></use></svg><span class="sg5-set-row-t">회원 탈퇴 · 내 데이터 삭제<span class="sg5-set-sub">계정과 기기 데이터를 직접 지웁니다</span></span><span class="sg5-set-chev">›</span></button>';

    var secs = qsa('.sg5-set-sec', inner);
    var target = null;
    secs.forEach(function (s) {
      var l = s.querySelector('.sg5-set-label');
      if (!target && l && /서비스\s*정보/.test(l.textContent || '')) target = s;
    });
    if (target) inner.insertBefore(sec, target); else inner.appendChild(sec);

    $('v184SetBackupRow').addEventListener('click', openBackupSheet);
    $('v184SetA11yRow').addEventListener('click', function () { setA11y('motion', !a11yState().motion); });
    $('v184SetContrastRow').addEventListener('click', function () { setA11y('contrast', !a11yState().contrast); });
    $('v184SetCbRow').addEventListener('click', function () { setA11y('cb', !a11yState().cb); });
    $('v184SetSaverRow').addEventListener('click', function () { setSaver(LSget(SAVER_KEY, '') !== '1'); });
    $('v184SetDeleteRow').addEventListener('click', openDeleteSheet);
    /* v219 · 마이페이지 “관리” 패널의 회원 탈퇴 행이 같은 시트를 연다 */
    window.sg5OpenDeleteSheet = openDeleteSheet;
    syncPrefSwitches();
  }

  /* ═══════════════ 8. 희망평형 1·2·3순위 + 익명 집계 ═══════════════ */
  var WISH_KEY = 'sg5_wish_v1';
  var TYPES = [
    { k: '59', price: 450000000, py: 25 },
    { k: '84', price: 627780000, py: 34 },
    { k: '99', price: 740000000, py: 40 },
    { k: '116', price: 860000000, py: 47 },
    { k: '127', price: 940000000, py: 51 },
    { k: '95T', price: 780000000, py: 38 },
    { k: '103T', price: 840000000, py: 42 }
  ];
  function typeOf(k) { for (var i = 0; i < TYPES.length; i++) if (TYPES[i].k === k) return TYPES[i]; return TYPES[1]; }
  function wishState() {
    var st = LSjson(WISH_KEY) || {};
    var ranks = Array.isArray(st.ranks) ? st.ranks.slice(0, 3) : [];
    while (ranks.length < 3) ranks.push(['84', '99', '59'][ranks.length]);
    var tab = (st.tab === 1 || st.tab === 2) ? st.tab : 0;
    return { right: Number(st.right) || 0, ranks: ranks.map(function (r) { return typeOf(r).k; }), tab: tab, agg: st.agg || null };
  }
  function wishSave(st) {
    LSset(WISH_KEY, JSON.stringify({ right: st.right, ranks: st.ranks, tab: (st.tab === 1 || st.tab === 2) ? st.tab : 0, agg: st.agg || null }));
  }
  function readRightFromMyBox() {
    var my = LSjson('sg5_my_home_v1');
    if (my && Number(my.right) > 0) return Number(my.right);
    var c = LSjson('sg5_calc_v1');
    if (c && Number(c.asset) > 0) return Number(c.asset);
    return 0;
  }

  function buildWishSection(host) {
    var sec = document.createElement('section');
    sec.className = 'section v184 want';
    sec.id = 'wishSim';
    sec.setAttribute('data-group', 'status');
    sec.setAttribute('aria-labelledby', 'v184WishT');
    sec.style.scrollMarginTop = '80px';
    sec.innerHTML = '<span class="section-kicker">' + ico('i-target') + '희망평형 1 · 2 · 3순위</span>'
      + '<h2 id="v184WishT">84타입을 1순위로 쓸까, 99타입을 쓸까</h2>'
      + '<p class="section-desc">배정은 <b>1순위 우선</b>, 경합하면 정관에 따라 <b>권리가액 다액순 또는 추첨</b>입니다. 세 순위를 미리 정해 두고, 내 분담금과 사이트 참여자 집계를 함께 봅니다.</p>'
      + '<div class="v184-card" id="v184WishCard"></div>'
      + '<div class="v184-card" id="v184WishAgg"></div>';
    host.appendChild(sec);
    renderWish();
    sec.addEventListener('click', function (e) {
      var t = e.target.closest('[data-wtab]');
      if (t) { var st = wishState(); st.tab = Number(t.getAttribute('data-wtab')); wishSave(st); renderWish(); return; }
      var ty = e.target.closest('[data-wtype]');
      if (ty) {
        var s2 = wishState();
        s2.ranks[s2.tab] = ty.getAttribute('data-wtype');
        wishSave(s2); renderWish(); return;
      }
      if (e.target.closest('#v184WishLoad')) {
        var v = readRightFromMyBox();
        var s3 = wishState();
        var msg = $('v184WishMsg');
        if (!v) { if (msg) { msg.className = 'v184-msg err'; msg.textContent = 'MY BOX에 권리가액이 없습니다. 아래에 직접 넣어 주세요.'; } return; }
        s3.right = v; wishSave(s3); renderWish();
        if ($('v184WishMsg')) { $('v184WishMsg').className = 'v184-msg ok'; $('v184WishMsg').textContent = 'MY BOX의 권리가액 ' + eok(v) + '원을 불러왔습니다.'; }
        return;
      }
      if (e.target.closest('#v184WishShare')) { shareWish(); return; }
      if (e.target.closest('#v184WishJoin')) { joinWish(); return; }
      if (e.target.closest('#v184WishReload')) { loadWishAgg(); return; }
    });
    sec.addEventListener('change', function (e) {
      if (!e.target || e.target.id !== 'v184WishRight') return;
      var st = wishState();
      st.right = Math.max(0, Number(String(e.target.value).replace(/[^0-9]/g, '')) || 0);
      wishSave(st);
      renderWish();
    });
    loadWishAgg();
  }

  function renderWish() {
    var card = $('v184WishCard');
    if (!card) return;
    var st = wishState();
    var right = st.right;
    var tabs = [0, 1, 2].map(function (i) {
      var t = typeOf(st.ranks[i]);
      return '<button type="button" class="v184-tab' + (st.tab === i ? ' is-on' : '') + '" data-wtab="' + i + '" aria-pressed="' + (st.tab === i ? 'true' : 'false') + '">' + (i + 1) + '순위 · ' + t.k + '</button>';
    }).join('');
    var grid = TYPES.map(function (t) {
      return '<button type="button" class="v184-type' + (st.ranks[st.tab] === t.k ? ' is-on' : '') + '" data-wtype="' + t.k + '" aria-pressed="' + (st.ranks[st.tab] === t.k ? 'true' : 'false') + '">' + t.k + '<small>' + eok(t.price) + '</small></button>';
    }).join('');

    var rows = st.ranks.map(function (k, i) {
      var t = typeOf(k);
      var add = Math.max(0, t.price - right);
      var cover = t.price ? Math.min(100, (right / t.price) * 100) : 0;
      return '<div class="v184-kv"><span>' + (i + 1) + '순위 · ' + t.k + '타입</span><b>' + (right ? (add > 0 ? '추가 ' + eok(add) + '원' : '환급 ' + eok(right - t.price) + '원') : eok(t.price) + '원') + '</b></div>'
        + (right ? '<div class="v184-bar' + (i === 0 ? '' : ' green') + '"><i style="width:' + cover.toFixed(1) + '%"></i></div>' : '');
    }).join('');

    var first = typeOf(st.ranks[0]);
    var add1 = Math.max(0, first.price - right);
    var cover1 = first.price ? Math.min(100, (right / first.price) * 100) : 0;
    var next = typeOf(st.ranks[1]);

    card.innerHTML = '<h3>' + ico('i-target', 15) + '내 순위 고르기</h3>'
      + '<div class="v184-tabs" role="tablist">' + tabs + '</div>'
      + '<div class="v184-types">' + grid + '</div>'
      + '<div class="v184-field" style="margin-top:4px"><label for="v184WishRight">내 권리가액(감정평가액)</label>'
      + '<input id="v184WishRight" type="text" inputmode="numeric" value="' + (right ? num(right) : '') + '" placeholder="예) 200,000,000"></div>'
      + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">'
      + '<button type="button" class="v184-btn sm ghost" id="v184WishLoad">MY BOX 값 불러오기</button>'
      + '<button type="button" class="v184-btn sm ghost" id="v184WishShare">' + ico('i-share', 13) + '카톡 카드로 저장</button></div>'
      + '<div class="v184-msg" id="v184WishMsg" role="status" aria-live="polite"></div>'
      + (right ? '' : '<p class="v184-sub" style="margin:0 0 6px">권리가액을 넣으면 분양가를 얼마나 충당하는지 막대로 보여 드립니다.</p>')
      + '<div style="margin-top:8px">' + rows + '</div>'
      + '<p class="v184-sub" style="margin:10px 0 0">1순위 <b>' + first.k + '타입</b>' + (right ? (add1 > 0 ? ' → 추가 분담금 <b>' + eok(add1) + '원</b> (권리가액이 분양가의 ' + cover1.toFixed(1) + '%를 충당)' : ' → 추가 분담금 없이 <b>' + eok(right - first.price) + '원</b> 환급 예상') : '') + '. '
      + (st.ranks[0] !== st.ranks[1] ? '1순위가 안 되면 2순위 <b>' + next.k + '타입</b>, 그것도 안 되면 3순위 <b>' + typeOf(st.ranks[2]).k + '타입</b>입니다.' : '세 순위를 서로 다르게 골라 두면 밀렸을 때를 대비할 수 있습니다.') + '</p>';
  }

  function loadWishAgg() {
    var host = $('v184WishAgg');
    if (!host) return;
    var st = wishState();
    function paint(d) {
      if (!d || !d.ok) {
        host.innerHTML = '<h3>' + ico('i-chart', 15) + '조합원 익명 집계</h3><p class="v184-sub" style="margin:6px 0 0">집계를 불러오지 못했습니다. 잠시 뒤 [다시 불러오기]를 눌러 주세요.</p><button type="button" class="v184-btn sm ghost" id="v184WishReload" style="margin-top:8px">다시 불러오기</button>';
        return;
      }
      var total = Number(d.total) || 0;
      var r1 = (d.ranks && d.ranks['1']) || {};
      var arr = Object.keys(r1).map(function (k) { return { k: k, n: r1[k] }; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 5);
      var max = total || 1;
      var bars = arr.map(function (x) {
        var pct = total ? (x.n / total) * 100 : 0;
        return '<div class="v184-agg-row"><span>' + esc(x.k) + '타입</span><span class="v184-bar"><i style="width:' + Math.max(2, pct).toFixed(1) + '%"></i></span><em>' + pct.toFixed(0) + '%</em></div>';
      }).join('');
      host.innerHTML = '<h3>' + ico('i-chart', 15) + '조합원 익명 집계 · 1순위</h3>'
        + (total ? '<div class="v184-aggreg" style="margin-top:6px">' + bars + '</div>' : '<p class="v184-sub" style="margin:6px 0 0">아직 집계된 순위가 없습니다. 첫 참여자가 되어 주세요.</p>')
        + '<p class="v184-sub" style="margin:9px 0 0">표본 <b>' + total + '명</b> · 사이트에 <b>로그인해 참여한 조합원</b> 기준입니다(전체 조합원 비율이 아닙니다). 이름·동호는 집계에 쓰지 않습니다.</p>'
        + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">'
        + '<button type="button" class="v184-btn pri sm" id="v184WishJoin">' + (token() ? '내 순위 집계에 보내기' : '로그인하고 집계 참여') + '</button>'
        + '<button type="button" class="v184-btn sm ghost" id="v184WishReload">다시 불러오기</button></div>'
        + '<div class="v184-msg" id="v184WishAggMsg" role="status" aria-live="polite"></div>';
    }
    paint(st.agg);
    fetch('/api/members?wish=1', { cache: 'no-store' }).then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.ok) { var s = wishState(); s.agg = d; wishSave(s); }
        paint(d);
      }).catch(function () { if (!st.agg) paint(null); });
  }
  function joinWish() {
    var msg = $('v184WishAggMsg');
    if (!token()) {
      if (msg) { msg.className = 'v184-msg err'; msg.textContent = '로그인하면 집계에 참여할 수 있습니다. 로그인 창을 엽니다.'; }
      var b = $('sg5AuthTopBtn'); if (b) b.click();
      return;
    }
    var st = wishState();
    if (msg) { msg.className = 'v184-msg'; msg.textContent = '보내는 중…'; }
    fetch('/api/members', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token() },
      body: JSON.stringify({ action: 'wish-save', order: st.ranks })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok) throw new Error((d && d.error) || 'fail');
      st.agg = d; wishSave(st);
      loadWishAgg();
      var m2 = $('v184WishAggMsg');
      if (m2) { m2.className = 'v184-msg ok'; m2.textContent = '내 순위를 익명 집계에 보냈습니다.'; }
    }).catch(function (e) {
      if (msg) { msg.className = 'v184-msg err'; msg.textContent = e && e.message === 'login_required' ? '로그인이 만료됐습니다. 다시 로그인해 주세요.' : '집계에 보내지 못했습니다. 잠시 뒤 다시 시도해 주세요.'; }
    });
  }
  function shareWish() {
    var st = wishState();
    var rows = st.ranks.map(function (k, i) {
      var t = typeOf(k);
      var add = Math.max(0, t.price - st.right);
      return { k: (i + 1) + '순위 · ' + t.k + '타입', v: eok(t.price) + (st.right ? (add > 0 ? ' · 추가 ' + eok(add) : ' · 환급 ' + eok(st.right - t.price)) : '') };
    });
    if (st.right) rows.unshift({ k: '내 권리가액', v: eok(st.right) + '원' });
    if (!window.SG5Share) { alert('공유 카드를 만들 수 없습니다.'); return; }
    window.SG5Share.share({
      chip: '희망평형 1·2·3순위',
      title: '제 희망평형 순위표입니다',
      lead: '서금사5구역 분양가(2025.02 통지 기준)로 계산한 참고값입니다.',
      rows: rows,
      note: '배정은 1순위 우선, 경합 시 정관에 따라 권리가액 다액순 또는 추첨입니다. 확정 전 참고용입니다.',
      shareTitle: '서금사5구역 희망평형 순위',
      name: '서금사5구역-희망평형-' + window.SG5Share.stamp() + '.png'
    }).then(function (res) {
      var m = $('v184WishMsg');
      if (!m) return;
      if (res === 'preview') { m.className = 'v184-msg ok'; m.textContent = '카드 이미지를 만들었어요. 미리보기에서 [카톡으로 공유]를 눌러 보세요.'; }
      else if (res === 'shared') { m.className = 'v184-msg ok'; m.textContent = '카톡으로 카드를 보냈습니다.'; }
    }, function () {});
  }

  /* ═══════════════ 9. 이주 준비 10단계 ═══════════════ */
  var MOVE_KEY = 'sg5_move_v1';
  var MOVE_STEPS = [
    { t: '관리처분계획 인가·고시 확인', s: '인가 고시일 · 분양신청 기간', b: '인가 고시가 나면 사업이 <b>관리처분 단계</b>로 넘어갑니다. 고시일과 분양신청 기간을 먼저 확인하세요.', d: ['구청 고시공고(금정구)', '조합 게시판·문자 안내'] },
    { t: '분양신청서 제출', s: '기간 안에 내야 권리가 유지', b: '기간 안에 신청하지 않으면 <b>현금청산</b> 대상이 됩니다. 희망평형 1·2·3순위를 적어 냅니다.', d: ['분양신청서', '신분증', '인감도장'] },
    { t: '이주개시일·이주계획 공고 확인', s: '이주 기간 · 순차 이주', b: '동별 순차 이주 일정이 공고됩니다. 세입자가 있으면 <b>최소 3~6개월 전</b>부터 협의를 시작하세요.', d: ['이주계획 공고문'] },
    { t: '종전자산 평가액 · 권리가액 통지서 확인', s: '내 권리가 얼마인지', b: '평가액에 이의가 있으면 <b>이의신청 기간</b> 안에 신청해야 합니다. 기간이 지나면 다툴 수 없습니다.', d: ['감정평가 통지서', '이의신청서'] },
    { t: '이주비 대출 상담 · 한도 확인', s: 'HUG 보증 통상 70% 범위', b: '이주비는 <b>감정평가액의 통상 70%</b> 범위에서 HUG 보증으로 빌립니다. 한도≠입금액이라 실행일·이자 주체를 함께 확인하세요.', d: ['은행 상담 예약', '이주비 한도 계산기(사이트)'] },
    { t: '은행 약정 · 담보 서류 준비', s: '근저당 · 압류 확인', b: '기존 <b>근저당·압류·가압류</b>가 있으면 말소하거나 은행과 조정해야 대출이 실행됩니다.', d: ['등기사항전부증명서', '주민등록등본', '인감증명서', '소득·재직 서류'] },
    { t: '세입자 보증금 · 명도 일정 협의', s: '보증금 반환 계획', b: '세입자에게 <b>공람공고일 3개월 이상 거주</b>면 주거이전비(4개월분)가 나옵니다. 보증금 반환 시점을 문서로 남기세요.', d: ['임대차계약서', '전입세대 열람', '주거이전비 지급 확인서'] },
    { t: '이주비 실행 신청', s: '서류 6종 · 실행일', b: '서류가 하나만 빠져도 실행이 밀립니다. 신청 후 <b>입금일</b>을 은행에 확인하세요.', d: ['신분증', '등기필증', '주민등록등본', '인감증명서', '이주비 대출 신청서', '통장사본'] },
    { t: '이사 · 공가(空家) 확인서 제출', s: '철거 전 필수', b: '이사 후 <b>공가확인서</b>를 조합에 내야 이주비 이자·관리비 정산이 끝납니다. 전출 신고도 함께 하세요.', d: ['공가확인서', '전출 신고 확인', '관리비·수도 정산 영수증'] },
    { t: '이주비 이자 · 추가분담금 정산', s: '입주 시 잔금', b: '이주비 이자는 <b>입주 시 정산</b>되는 경우가 많습니다. 추가분담금·입주 시기를 자금계획에 미리 넣어 두세요.', d: ['이주비 상환 안내', '입주 안내문', '추가분담금 고지서'] }
  ];
  function moveState() {
    var st = LSjson(MOVE_KEY) || {};
    return { done: Array.isArray(st.done) ? st.done : [], open: Array.isArray(st.open) ? st.open : [0] };
  }
  function moveSave(st) { LSset(MOVE_KEY, JSON.stringify({ done: st.done, open: st.open })); }

  function buildMoveSection(host) {
    var sec = document.createElement('section');
    sec.className = 'section v184';
    sec.id = 'movePrep';
    sec.setAttribute('data-group', 'status');
    sec.setAttribute('aria-labelledby', 'v184MoveT');
    sec.style.scrollMarginTop = '80px';
    sec.innerHTML = '<span class="section-kicker">' + ico('i-check-circle') + '이주 준비 10단계</span>'
      + '<h2 id="v184MoveT">관리처분 인가부터 공가확인서까지</h2>'
      + '<p class="section-desc">서류가 하나만 빠져도 이주비 실행이 밀립니다. 단계별로 체크하고 진행률을 저장해 두세요.</p>'
      + '<div class="v184-card" id="v184MoveCard"></div>';
    host.appendChild(sec);
    renderMove();
    sec.addEventListener('click', function (e) {
      var h = e.target.closest('[data-mstep]');
      if (h) {
        var i = Number(h.getAttribute('data-mstep'));
        var st = moveState();
        var k = st.open.indexOf(i);
        if (k >= 0) st.open.splice(k, 1); else st.open.push(i);
        moveSave(st); renderMove(); return;
      }
      var c = e.target.closest('[data-mdone]');
      if (c) {
        var j = Number(c.getAttribute('data-mdone'));
        var s2 = moveState();
        var p = s2.done.indexOf(j);
        if (p >= 0) s2.done.splice(p, 1); else s2.done.push(j);
        moveSave(s2); renderMove(); return;
      }
      if (e.target.closest('#v184MoveShare')) { shareMove(); return; }
      if (e.target.closest('#v184MoveReset')) {
        moveSave({ done: [], open: [0] }); renderMove(); return;
      }
    });
  }
  function renderMove() {
    var card = $('v184MoveCard');
    if (!card) return;
    var st = moveState();
    var n = st.done.length;
    var pct = Math.round((n / MOVE_STEPS.length) * 100);
    var steps = MOVE_STEPS.map(function (s, i) {
      var done = st.done.indexOf(i) >= 0;
      var open = st.open.indexOf(i) >= 0;
      return '<div class="v184-step' + (done ? ' is-done' : '') + (open ? ' is-open' : '') + '">'
        + '<div class="v184-step-h" style="cursor:default">'
        + '<button type="button" class="v184-check" data-mdone="' + i + '" aria-pressed="' + (done ? 'true' : 'false') + '" aria-label="' + (i + 1) + '단계 완료 표시">✓</button>'
        + '<button type="button" class="v184-step-t" data-mstep="' + i + '" aria-expanded="' + (open ? 'true' : 'false') + '" style="border:0;background:transparent;color:inherit;font-family:inherit;text-align:left;padding:0">'
        + (i + 1) + '. ' + esc(s.t) + '<em>' + esc(s.s) + '</em></button>'
        + '<span style="font-size:.7rem;color:var(--v-sub)">' + (open ? '▴' : '▾') + '</span></div>'
        + '<div class="v184-step-b">' + s.b
        + '<div style="margin-top:6px"><b>준비물</b> · ' + s.d.map(function (x) { return esc(x); }).join(' · ') + '</div></div></div>';
    }).join('');
    card.innerHTML = '<h3>' + ico('i-check-circle', 15) + '진행률</h3>'
      + '<div class="v184-prog"><b>' + n + '/' + MOVE_STEPS.length + ' · ' + pct + '%</b><span class="v184-bar green"><i style="width:' + pct + '%"></i></span></div>'
      + steps
      + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">'
      + '<button type="button" class="v184-btn sm ghost" id="v184MoveShare">' + ico('i-share', 13) + '진행률 카톡 카드</button>'
      + '<button type="button" class="v184-btn sm ghost" id="v184MoveReset">체크 초기화</button></div>'
      + '<p class="v184-sub" style="margin:10px 0 0">이 체크는 <b>이 기기에만</b> 저장되고, 설정 › 내 데이터 백업 코드로 옮길 수 있습니다. 실제 일정·서류는 조합 공고가 우선입니다.</p>';
  }
  function shareMove() {
    var st = moveState();
    if (!window.SG5Share) return;
    window.SG5Share.share({
      chip: '이주 준비 10단계',
      title: '이주 준비, 어디까지 하셨어요?',
      lead: MOVE_STEPS.length + '단계 가운데 ' + st.done.length + '단계를 마쳤습니다.',
      rows: MOVE_STEPS.map(function (s, i) { return { k: (i + 1) + '. ' + s.t, v: st.done.indexOf(i) >= 0 ? '완료' : '남음' }; }),
      note: '서금사5구역 조합원 정보소통공간에서 체크한 진행률입니다. 일정·서류는 조합 공고가 우선입니다.',
      shareTitle: '서금사5구역 이주 준비',
      name: '서금사5구역-이주준비-' + window.SG5Share.stamp() + '.png'
    });
  }

  /* ═══════════════ 10. 입주 후 예상 관리비 ═══════════════ */
  var MAINT = [
    { n: '래미안포레스티지', hh: '4,043세대', y: '2024.09', m: '2026.10', per: 1906, pub: 781, ind: 955, lt: 169 },
    { n: '래미안장전', hh: '1,938세대', y: '2017.09', m: '2026.09', per: 2113, pub: 960, ind: 986, lt: 189 },
    { n: '삼한골든뷰에듀스테이션', hh: '610세대', y: '2019', m: '2026년 최근', per: 2235, pub: 0, ind: 0, lt: 0 }
  ];
  /* 공급면적(㎡) — 84타입 112㎡, 59타입 82㎡ (일반적 공급면적 기준) */
  var SUPPLY = { '84': 112, '59': 82 };
  function buildMaintSection(host) {
    var sec = document.createElement('section');
    sec.className = 'section v184';
    sec.id = 'maintFee';
    sec.setAttribute('data-group', 'status');
    sec.setAttribute('aria-labelledby', 'v184MaintT');
    sec.style.scrollMarginTop = '80px';

    var rows = MAINT.map(function (m) {
      var p84 = Math.round(m.per * SUPPLY['84']);
      var p59 = Math.round(m.per * SUPPLY['59']);
      return '<tr><td>' + esc(m.n) + '<div style="font-size:.6rem;color:var(--v-sub)">' + esc(m.hh) + ' · ' + esc(m.y) + ' · ' + esc(m.m) + '</div></td>'
        + '<td><b>' + num(m.per) + '원</b></td>'
        + '<td>' + man(p84) + '</td><td>' + man(p59) + '</td></tr>';
    }).join('');

    var avgPub = Math.round((MAINT[0].pub + MAINT[1].pub) / 2);
    var avgInd = Math.round((MAINT[0].ind + MAINT[1].ind) / 2);
    var avgLt = Math.round((MAINT[0].lt + MAINT[1].lt) / 2);
    var avgPer = Math.round((MAINT[0].per + MAINT[1].per + MAINT[2].per) / 3);
    var lo84 = Math.round(MAINT[0].per * SUPPLY['84']), hi84 = Math.round(MAINT[2].per * SUPPLY['84']);
    var lo59 = Math.round(MAINT[0].per * SUPPLY['59']), hi59 = Math.round(MAINT[2].per * SUPPLY['59']);
    var mid84 = Math.round(avgPer * SUPPLY['84']);
    var mid59 = Math.round(avgPer * SUPPLY['59']);
    var sumBreak = (avgPub + avgInd + avgLt) || 1;
    var pctPub = (avgPub / sumBreak) * 100;
    var pctInd = (avgInd / sumBreak) * 100;
    var pctLt = (avgLt / sumBreak) * 100;

    sec.innerHTML = '<span class="section-kicker">' + ico('i-calc') + '입주 후 예상 관리비</span>'
      + '<h2 id="v184MaintT">입주하면 관리비는 한 달에 얼마일까요?</h2>'
      + '<p class="section-desc">인근 신축·준신축 3단지의 <b>K-apt 공개 관리비</b>로 84·59타입의 월 예상 범위를 계산했습니다. 실제 고지액은 사용량에 따라 달라집니다.</p>'
      + '<div class="v184-card">'
      + '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap"><h3 style="margin:0">' + ico('i-trend', 15) + '84타입 · 59타입 예상</h3>' + freshChip('2026-12-06') + '</div>'
      + '<div class="v184-kv" style="border-top:0"><span>84타입(공급 112㎡)</span><b>' + man(lo84) + ' ~ ' + man(hi84) + '원</b></div>'
      + '<div class="v184-kv"><span>59타입(공급 82㎡)</span><b>' + man(lo59) + ' ~ ' + man(hi59) + '원</b></div>'
      + '<div class="v184-kv"><span>3단지 평균으로 본 값</span><b>84타입 ' + man(mid84) + ' / 59타입 ' + man(mid59) + '원</b></div>'
      + '<p class="v184-sub" style="margin:8px 0 0">3단지 평균 ㎡당 ' + num(avgPer) + '원을 공급면적으로 환산한 <b>추정</b>입니다. 기준일 2026-12-06 · K-apt 공개(2026.09~10 부과분).</p></div>'
      + '<div class="v184-card"><h3>' + ico('i-chart', 15) + '공용 · 개별 · 장기수선 비중</h3>'
      + '<div class="v184-compo" aria-hidden="true"><i class="c1" style="width:' + pctPub.toFixed(1) + '%"></i><i class="c2" style="width:' + pctInd.toFixed(1) + '%"></i><i class="c3" style="width:' + pctLt.toFixed(1) + '%"></i></div>'
      + '<div class="v184-legend"><span><i style="background:#1688F0"></i>공용관리비 ' + pctPub.toFixed(0) + '%</span><span><i style="background:#7fb2f0"></i>개별사용료 ' + pctInd.toFixed(0) + '%</span><span><i style="background:#f0b26b"></i>장기수선충당금 ' + pctLt.toFixed(0) + '%</span></div>'
      + '<p class="v184-sub" style="margin:6px 0 0;font-size:.64rem">비중은 공용·개별·장기수선을 함께 공개한 2단지(래미안포레스티지·래미안장전) 평균 기준입니다.</p>'
      + '<div class="v184-kv" style="margin-top:8px"><span>84타입 공용(추정)</span><b>' + man(avgPub * SUPPLY['84']) + '원</b></div>'
      + '<div class="v184-kv"><span>84타입 개별사용료(추정)</span><b>' + man(avgInd * SUPPLY['84']) + '원</b></div>'
      + '<div class="v184-kv"><span>84타입 장기수선(추정)</span><b>' + man(avgLt * SUPPLY['84']) + '원</b></div></div>'
      + '<div class="v184-card"><h3>' + ico('i-buildings', 15) + '비교한 3단지 (㎡당 · 최근 공개월)</h3>'
      + '<table class="v184-tbl"><thead><tr><th>단지</th><th>㎡당</th><th>84타입</th><th>59타입</th></tr></thead><tbody>' + rows + '</tbody></table>'
      + '<p class="v184-sub" style="margin:9px 0 0">출처 · 국토교통부 K-apt 공동주택관리정보시스템 공개 관리비(관리비 부과면적 기준). 단지별 최근 공개월이 달라 기준월을 함께 적었습니다.</p>'
      + '<p class="v184-sub" style="margin:6px 0 0"><b>주의</b> · 개별사용료(전기·수도·난방)는 사용량에 따라 크게 달라지고, 개별난방 단지는 겨울 난방비가 관리비에 포함되지 않습니다. 이 값은 <b>예상 범위</b>이며 확정 고지액이 아닙니다.</p></div>';
    host.appendChild(sec);
  }

  /* ═══════════════ 11. 권리 변동 · 세입자 · 총회 서류 도우미 ═══════════════ */
  var RIGHTS_DOC = [
    { h: '① 등기 이전', b: '매매·상속·증여로 소유자가 바뀌면 먼저 <b>소유권이전등기</b>를 마칩니다. 등기 없이는 조합원 권리를 주장하기 어렵습니다.' },
    { h: '② 14일 안에 조합에 신고', b: '표준정관은 소유권 변동을 <b>14일 이내</b> 조합에 신고하도록 정하고 있습니다. 등기필증·계약서·신분증·인감을 챙기세요.' },
    { h: '③ 조합원 자격 확인', b: '<b>투기과열지구 재개발</b>은 관리처분계획 인가 후 양수인에게 조합원 자격을 주지 않는 것이 원칙입니다(재건축은 조합설립인가 후). 상속·이혼·해외이주 등 예외는 정관·법령 확인이 필요합니다.' },
    { h: '④ 분양신청', b: '자격이 확인돼도 <b>분양신청 기간</b>을 놓치면 현금청산 대상이 됩니다. 신고와 신청은 별개입니다.' }
  ];
  var RIGHTS_NOTES = [
    { t: '공유지분 · 1세대 여러 명', b: '여러 명이 한 필지를 공유하거나 1세대가 여러 채를 가져도 <b>조합원은 1인</b>입니다. 대표조합원을 지정해 권리를 행사합니다.' },
    { t: '분양신청을 안 하면', b: '<b>현금청산</b> 대상이 됩니다. 감정평가액으로 정산되므로, 원하면 기간 안에 반드시 신청서를 내야 합니다.' },
    { t: '상속으로 받았는데 등기가 안 됐다면', b: '상속등기를 먼저 하고 조합에 신고해야 권리를 행사할 수 있습니다. 상속인 대표를 정해 두면 진행이 빠릅니다.' },
    { t: '양도 제한', b: '투기과열지구에서는 <b>조합설립인가일 이후</b> 지분을 산 사람이 조합원이 되지 못하는 경우가 있습니다. 계약 전 조합·구청에 확인하세요.' }
  ];
  var TENANT = [
    { k: '주거이전비 · 세입자', v: '4개월분' },
    { k: '주거이전비 · 소유자', v: '2개월분' },
    { k: '거주 요건', v: '공람공고일 당시 3개월 이상 거주 (무허가 1년)' },
    { k: '이사비', v: '거주기간 요건 없음 (일정 요건 충족 시)' },
    { k: '인도 거절', v: '손실보상 완료 전에는 인도를 거절할 수 있음' },
    { k: '협의 불성립', v: '재결(토지수용위원회) 절차로 넘어감' }
  ];

  function buildRightsSection(host) {
    var sec = document.createElement('section');
    sec.className = 'section v184';
    sec.id = 'rightsPack';
    sec.setAttribute('data-group', 'status');
    sec.setAttribute('aria-labelledby', 'v184RightsT');
    sec.style.scrollMarginTop = '80px';
    sec.innerHTML = '<span class="section-kicker">' + ico('i-scale') + '권리 · 세입자 · 총회 서류</span>'
      + '<h2 id="v184RightsT">등기 → 신고 → 분양신청, 한 줄로 이어 보기</h2>'
      + '<p class="section-desc">권리가 바뀌었을 때, 세입자에게 알릴 때, 총회 서류를 쓸 때 바로 쓰는 도우미입니다. <b>참고용</b>이며 조합 공고·정관이 우선입니다.</p>'
      + '<div class="v184-tabs" role="tablist" aria-label="권리 도우미 종류">'
      + '<button type="button" class="v184-tab is-on" data-rtab="0" aria-pressed="true">권리 변동</button>'
      + '<button type="button" class="v184-tab" data-rtab="1" aria-pressed="false">세입자 안내</button>'
      + '<button type="button" class="v184-tab" data-rtab="2" aria-pressed="false">총회 서류</button></div>'
      + '<div class="v184-card" id="v184RightsBody"></div>';
    host.appendChild(sec);
    renderRightsTab(0);
    sec.addEventListener('click', function (e) {
      var t = e.target.closest('[data-rtab]');
      if (t) {
        qsa('[data-rtab]', sec).forEach(function (b) {
          var on = b === t;
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        renderRightsTab(Number(t.getAttribute('data-rtab')));
        return;
      }
      if (e.target.closest('#v184TenantCopy')) { tenantCopy(); return; }
      if (e.target.closest('#v184DocMake')) { docPreview(); return; }
      if (e.target.closest('#v184DocCopy')) { docCopy(); return; }
      if (e.target.closest('#v184DocPrint')) { docPrint(); return; }
    });
  }

  function renderRightsTab(i) {
    var body = $('v184RightsBody');
    if (!body) return;
    if (i === 0) {
      body.innerHTML = '<h3>' + ico('i-scale', 15) + '권리 변동 4단계</h3>'
        + RIGHTS_DOC.map(function (d) {
          return '<div class="v184-log"><span class="v184-log-d" style="flex-basis:52px">' + esc(d.h.slice(0, 2)) + '</span><span class="v184-log-b"><b>' + esc(d.h.slice(2)) + '</b><br>' + d.b + '</span></div>';
        }).join('')
        + '<div style="height:1px;background:var(--v-line);margin:10px 0"></div>'
        + RIGHTS_NOTES.map(function (n) {
          return '<div style="margin-bottom:9px"><b style="font-size:.77rem;font-weight:800">' + esc(n.t) + '</b><div style="font-size:.73rem;line-height:1.55;color:var(--v-sub);margin-top:2px">' + n.b + '</div></div>';
        }).join('')
        + '<p class="v184-sub" style="margin:8px 0 0">근거 · 도시 및 주거환경정비법, 조합 표준정관. <a class="v184-link" href="https://www.law.go.kr/" target="_blank" rel="noopener noreferrer">법령 원문 보기 ›</a> · 실제 적용은 조합·구청 확인이 우선입니다.</p>';
      return;
    }
    if (i === 1) {
      body.innerHTML = '<h3>' + ico('i-user', 15) + '세입자 보상 요건</h3>'
        + '<table class="v184-tbl"><tbody>' + TENANT.map(function (t) {
          return '<tr><td>' + esc(t.k) + '</td><td style="white-space:normal"><b>' + esc(t.v) + '</b></td></tr>';
        }).join('') + '</tbody></table>'
        + '<p class="v184-sub" style="margin:9px 0 0">세입자에게는 <b>공람공고일 3개월 전</b>부터 거주 사실을 확인해 두는 것이 가장 중요합니다. 통장 거래·전입세대 열람으로 증빙을 남기세요.</p>'
        + '<label style="display:block;font-size:.7rem;font-weight:800;color:var(--v-sub);margin:12px 0 5px">세입자에게 보낼 안내문</label>'
        + '<textarea id="v184TenantText" readonly style="width:100%;box-sizing:border-box;min-height:150px;padding:11px;border-radius:11px;border:1px solid var(--v-line);background:var(--v-soft);color:var(--v-ink);font-family:inherit;font-size:.74rem;line-height:1.6">' + esc(tenantLetter()) + '</textarea>'
        + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button type="button" class="v184-btn pri sm" id="v184TenantCopy">안내문 복사</button></div>'
        + '<div class="v184-msg" id="v184TenantMsg" role="status" aria-live="polite"></div>'
        + '<p class="v184-sub" style="margin:8px 0 0">법령·조합 안내에 따라 금액과 시기가 달라질 수 있습니다. 지급 전 조합에 확인하세요.</p>';
      return;
    }
    body.innerHTML = '<h3>' + ico('i-doc', 15) + '위임장 · 서면결의서 작성 도우미</h3>'
      + '<div class="v184-field"><label for="v184DocKind">서류 종류</label><select id="v184DocKind"><option value="proxy">위임장 (총회 참석·의결 위임)</option><option value="written">서면결의서 (직접 참석 없이 의결)</option></select></div>'
      + '<div class="v184-field"><label for="v184DocName">성명 (위임인·소유자)</label><input id="v184DocName" type="text" maxlength="20" placeholder="예: 홍길동"></div>'
      + '<div class="v184-field"><label for="v184DocDong">동·호수 / 지번</label><input id="v184DocDong" type="text" maxlength="30" placeholder="예: 서동 302-476"></div>'
      + '<div class="v184-field"><label for="v184DocAgent">수임인 성명 · 관계 (위임장만)</label><input id="v184DocAgent" type="text" maxlength="40" placeholder="예: 김서동 (배우자)"></div>'
      + '<div class="v184-field"><label for="v184DocAgenda">안건</label><textarea id="v184DocAgenda" maxlength="300" placeholder="예: 1호 안건 관리처분계획(안) 승인의 건">1호 안건 관리처분계획(안) 승인의 건</textarea></div>'
      + '<div class="v184-field"><label for="v184DocOpinion">의견 (서면결의서만)</label><select id="v184DocOpinion"><option value="찬성">찬성</option><option value="반대">반대</option><option value="기권">기권</option></select></div>'
      + '<div class="v184-field"><label for="v184DocDate">작성일</label><input id="v184DocDate" type="date" value="' + ymd() + '"></div>'
      + '<button type="button" class="v184-btn pri wide" id="v184DocMake">미리보기 만들기</button>'
      + '<div id="v184DocPrev" style="margin-top:12px"></div>'
      + '<div class="v184-msg" id="v184DocMsg" role="status" aria-live="polite"></div>'
      + '<p class="v184-sub" style="margin:10px 0 0"><b>꼭 확인하세요</b> · 대리 참석은 배우자·직계존비속·형제자매 등 정관이 정한 범위로 제한될 수 있고, 조합이 정한 양식이 있으면 그 양식을 써야 합니다. 제출 기한도 공고문을 보세요.</p>';
  }

  function tenantLetter() {
    return '안녕하세요. 서금사5구역 정비사업 관련하여 안내드립니다.\n\n'
      + '1. 사업 위치: 부산 금정구 서동 일원(서금사5구역)\n'
      + '2. 현재 단계: 관리처분계획 인가 준비\n'
      + '3. 이주 일정: 조합 공고에 따라 동별 순차 이주 예정\n\n'
      + '세입자 보상은 ① 정비계획 공람공고일 당시 3개월 이상 거주(무허가 건축물 1년) 요건을 확인한 뒤 ② 주거이전비(4개월분)와 이사비를 지급하는 순서로 진행됩니다. '
      + '손실보상이 끝나기 전에는 인도를 거절할 수 있습니다.\n\n'
      + '계약서·전입세대 열람 등 거주 사실을 확인할 수 있는 자료를 준비해 주시면 협의가 빨라집니다. 자세한 금액과 일정은 조합 공고와 담당자 안내를 확인해 주세요.\n\n'
      + '문의: (조합 연락처를 적어 주세요)\n' + todayLabel();
  }
  function tenantCopy() {
    var ta = $('v184TenantText');
    var msg = $('v184TenantMsg');
    if (!ta) return;
    ta.select();
    var done = function (ok) {
      if (!msg) return;
      msg.className = 'v184-msg ' + (ok ? 'ok' : 'err');
      msg.textContent = ok ? '안내문을 복사했습니다. 문자·카톡에 붙여 넣으세요.' : '복사가 안 됐습니다. 길게 눌러 직접 복사해 주세요.';
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(function () { done(true); }, function () { done(document.execCommand('copy')); });
      else done(document.execCommand('copy'));
    } catch (e) { done(false); }
  }

  function docHtml() {
    var kind = ($('v184DocKind') && $('v184DocKind').value) || 'proxy';
    var name = (($('v184DocName') && $('v184DocName').value) || '').trim();
    var dong = (($('v184DocDong') && $('v184DocDong').value) || '').trim();
    var agent = (($('v184DocAgent') && $('v184DocAgent').value) || '').trim();
    var agenda = (($('v184DocAgenda') && $('v184DocAgenda').value) || '').trim();
    var opinion = ($('v184DocOpinion') && $('v184DocOpinion').value) || '찬성';
    var date = ($('v184DocDate') && $('v184DocDate').value) || ymd();
    var dl = date.split('-');
    var dateKo = dl.length === 3 ? (+dl[0]) + '년 ' + (+dl[1]) + '월 ' + (+dl[2]) + '일' : date;
    var title = kind === 'proxy' ? '위 임 장' : '서 면 결 의 서';
    var bodyLines = kind === 'proxy'
      ? ['위임인: ' + (name || '__________') + '  (' + (dong || '동·호수') + ')',
         '수임인: ' + (agent || '__________'),
         '',
         '본인은 서금사5구역 정비사업 조합 총회에 참석하여 아래 안건을 위임합니다.',
         '',
         '안건: ' + (agenda || '__________'),
         '',
         '위임 범위: 위 안건에 대한 찬성·반대 의결권 일체',
         '',
         dateKo,
         '',
         '위임인 (서명 또는 인)  __________________']
      : ['소유자: ' + (name || '__________') + '  (' + (dong || '동·호수') + ')',
         '',
         '아래 안건에 대한 의견을 서면으로 제출합니다.',
         '',
         '안건: ' + (agenda || '__________'),
         '의견: ' + opinion,
         '',
         dateKo,
         '',
         '소유자 (서명 또는 인)  __________________'];
    return '<div style="text-align:center;font-size:1.05rem;font-weight:900;letter-spacing:.12em;margin:4px 0 14px">' + title + '</div>'
      + bodyLines.map(function (l) { return '<div style="font-size:.8rem;line-height:1.9;word-break:keep-all">' + (l ? esc(l) : '&nbsp;') + '</div>'; }).join('')
      + '<div style="margin-top:14px;padding-top:9px;border-top:1px dashed var(--v-line);font-size:.64rem;line-height:1.5;color:var(--v-sub)">참고용 서식입니다. 조합이 정한 양식이 있으면 그 양식을 사용하세요. 대리 참석 범위·제출 기한은 정관과 공고문을 확인하세요.</div>';
  }
  function docPreview() {
    var prev = $('v184DocPrev');
    if (!prev) return;
    if (!(($('v184DocName') || {}).value || '').trim() || !(($('v184DocDong') || {}).value || '').trim()) {
      var m = $('v184DocMsg');
      if (m) { m.className = 'v184-msg err'; m.textContent = '성명과 동·호수를 적어 주세요.'; }
      return;
    }
    prev.innerHTML = '<div style="border:1px solid var(--v-line);border-radius:13px;padding:14px 13px;background:var(--v-soft)">' + docHtml() + '</div>'
      + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button type="button" class="v184-btn sm" id="v184DocCopy">문구 복사</button>'
      + '<button type="button" class="v184-btn sm ghost" id="v184DocPrint">' + ico('i-print', 13) + '인쇄 · PDF</button></div>';
    var m2 = $('v184DocMsg');
    if (m2) { m2.className = 'v184-msg ok'; m2.textContent = '미리보기를 만들었습니다. 인쇄·PDF로 저장할 수 있습니다.'; }
  }
  function docCopy() {
    var prev = $('v184DocPrev');
    if (!prev) return;
    var txt = prev.innerText || prev.textContent || '';
    var msg = $('v184DocMsg');
    var done = function (ok) {
      if (!msg) return;
      msg.className = 'v184-msg ' + (ok ? 'ok' : 'err');
      msg.textContent = ok ? '서류 문구를 복사했습니다.' : '복사가 안 됐습니다. 길게 눌러 복사해 주세요.';
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); });
      else done(false);
    } catch (e) { done(false); }
  }
  function docPrint() {
    var old = $('v184PrintRoot');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var root = document.createElement('div');
    root.id = 'v184PrintRoot';
    root.style.cssText = 'position:absolute;left:0;top:0;width:100%;padding:24px 20px;background:#fff;color:#000;z-index:100000';
    root.innerHTML = docHtml();
    document.body.appendChild(root);
    var after = function () {
      if (root.parentNode) root.parentNode.removeChild(root);
      window.removeEventListener('afterprint', after);
    };
    window.addEventListener('afterprint', after);
    try { window.print(); } catch (e) { after(); }
    setTimeout(after, 1500);
  }

  /* ═══════════════ 12. 홈 허브 ═══════════════ */
  function buildHub(anchor) {
    var sec = document.createElement('section');
    sec.className = 'section v184';
    sec.id = 'v184Hub';
    sec.setAttribute('data-group', 'home');
    sec.setAttribute('aria-labelledby', 'v184HubT');
    sec.style.scrollMarginTop = '80px';
    sec.innerHTML = '<span class="section-kicker">' + ico('i-compass') + '다음 관문 미리 보기</span>'
      + '<h2 id="v184HubT">분양신청 · 이주 · 입주까지</h2>'
      + '<p class="section-desc">돈이 걸린 결정을 미리 설계합니다. 숫자마다 기준일을 함께 적었습니다.</p>'
      + '<div class="v184-hub-grid">'
      + '<button type="button" class="v184-hub-btn" data-v184-go="wishSim">' + ico('i-target', 18) + '<b>희망평형</b><span>1·2·3순위 + 집계</span></button>'
      + '<button type="button" class="v184-hub-btn" data-v184-go="movePrep">' + ico('i-check-circle', 18) + '<b>이주 준비</b><span>10단계 체크</span></button>'
      + '<button type="button" class="v184-hub-btn" data-v184-go="maintFee">' + ico('i-calc', 18) + '<b>예상 관리비</b><span>84·59타입 범위</span></button>'
      + '</div>'
      + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">'
      + '<button type="button" class="v184-btn sm ghost" data-v184-go="rightsPack">' + ico('i-scale', 13) + '권리·세입자·총회 서류</button>'
      + '<button type="button" class="v184-btn sm ghost" data-v184-go="dataTrust">' + ico('i-shield-check', 13) + '숫자의 근거</button></div>';
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
    else {
      var pane = $('pane-home');
      if (pane) pane.insertBefore(sec, pane.firstChild);
    }
    sec.addEventListener('click', function (e) {
      var b = e.target.closest('[data-v184-go]');
      if (!b) return;
      var id = b.getAttribute('data-v184-go');
      if (typeof window.sg5JumpTo === 'function') window.sg5JumpTo(id);
      else if (typeof window.rvGoSection === 'function') window.rvGoSection(id);
      else { var el = $(id); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  }

  /* ═══════════════ 13. 부팅 ═══════════════ */
  function buildSections() {
    if (!window.__sg5v184Secs) {
      var bizStatus = $('biz-status');
      if (bizStatus && !$('dataTrust')) buildTrustSection(bizStatus);
      var bizCalc = $('biz-calc');
      if (bizCalc && !$('wishSim')) buildWishSection(bizCalc);
      if (bizCalc && !$('movePrep')) buildMoveSection(bizCalc);
      if (bizCalc && !$('maintFee')) buildMaintSection(bizCalc);
      var bizIssue = $('biz-issue');
      if (bizIssue && !$('rightsPack')) buildRightsSection(bizIssue);
      var my = $('rvMy');
      if (my && !$('v184Hub')) buildHub(my);
      window.__sg5v184Secs = 1;
    }
    attachFreshChips();
    maybeCorrQueue();
  }

  function boot() {
    try { injectCss(); } catch (e) {}
    try { applyPrefs(); } catch (e) {}
    try { perfScrollState(); } catch (e) {}
    try { perfQuickEdit(); } catch (e) {}
    try { mapSheetFix(); } catch (e) {}
    try { buildSections(); } catch (e) {}
    try { injectSettings(); } catch (e) {}
    try { perfContentVisibility(); } catch (e) {}
    /* 늦게 만들어지는 요소 재시도 */
    [400, 1200, 2600, 4200].forEach(function (ms) {
      setTimeout(function () {
        try { mapSheetFix(); } catch (e) {}
        try { perfQuickEdit(); } catch (e) {}
        try { buildSections(); } catch (e) {}
        try { injectSettings(); } catch (e) {}
        try { maybeCorrQueue(); } catch (e) {}
      }, ms);
    });
    setTimeout(function () { try { perfContentVisibility(); } catch (e) {} }, 3000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 80); });
  else setTimeout(boot, 80);
})();
