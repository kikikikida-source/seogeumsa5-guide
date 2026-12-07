/* ═══════════════════════════════════════════════════════════════════════════
   v215 배치(빌드 v216) · 고도화 3차 (3종)
   ───────────────────────────────────────────────────────────────────────────
   ② 총회 의결 → 이행 추적표 — 공개 원문·회의록에서 확인되는 안건만 모아
      의결일 · 가결률 · 요구한 것 · 지금 상태 · 근거 · 다음 확인일을 한 표로.
      확인되지 않는 칸은 지어내지 않고 “자료 확인 중”으로 둔다.
   ③ 공고문 리더 — files/*.pdf 를 새 창·다운로드 없이 앱 안 시트에서 페이지
      넘김·확대/축소·페이지 번호·현재 페이지 이미지 저장으로 읽는다.
      PDF.js 는 js/pdfjs/ 에 로컬 번들. 로드 실패·CORS·파일 없음이면
      기존 “원문 새 창에서 열기”로 즉시 폴백한다.
   ④ 내 서류 사진 보관함 — 등기부등본·분양신청 통지서·감정평가 통지·서면결의서
      사본을 분류별로 IndexedDB(기기)에 저장·확대·삭제. 서버 전송 없음.
      썸네일 압축 저장 + JSON 백업/복원.

   · 새 api/*.js 파일은 만들지 않는다(Vercel Hobby 12개 제한).
   · v212~v214 기능은 건드리지 않고, 이 파일 안에서만 동작한다.
   · 모든 기능은 try/catch로 감싸 하나가 실패해도 기존 화면은 그대로 둔다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v215) return;
  window.__sg5v215 = 1;

  var V = 'v215';

  /* ── 작은 도구들 ──────────────────────────────────────────────────────── */
  function $(s, r) {
    try {
      if (!r && s && s.charAt(0) !== '#' && s.charAt(0) !== '.' && s.charAt(0) !== '[') return document.getElementById(s);
      return (r || document).querySelector(s);
    } catch (e) { return null; }
  }
  function $$(s, r) { try { return Array.prototype.slice.call((r || document).querySelectorAll(s)); } catch (e) { return []; } }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clamp(n, a, b) { return n < a ? a : (n > b ? b : n); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()); }
  function haptic(kind) { try { if (window.sg5Haptic) window.sg5Haptic(kind || 'light'); } catch (e) {} }

  /* 공용 토스트 — v212/v213 것이 있으면 그걸 빌려 쓴다 */
  var toastEl = null, toastT = 0;
  function toast(msg) {
    var host = $('#sg5v212Toast') || $('#sg5v213Toast');
    if (host) {
      host.textContent = msg;
      host.classList.add('is-on');
      clearTimeout(toastT);
      toastT = setTimeout(function () { host.classList.remove('is-on'); }, 2600);
      return;
    }
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.id = 'sg5v215Toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     0. 스타일
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* ── 공통 ─────────────────────────────────────────────────────────── */
    '#resolution,#vault{scroll-margin-top:126px;}',
    '.v215-k{display:block;font-size:.6rem;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:var(--muted,#6B7A90);}',
    '.v215-chip{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:999px;',
    '  font-size:.6rem;font-weight:900;letter-spacing:-.02em;line-height:1.35;white-space:nowrap;}',
    '.v215-chip.done{background:rgba(14,159,110,.12);color:#0B7A55;}',
    '.v215-chip.doing{background:rgba(29,108,224,.12);color:#1359B8;}',
    '.v215-chip.wait{background:rgba(107,114,128,.14);color:#4B5563;}',
    '.v215-chip.check{background:rgba(180,83,9,.13);color:#96540A;}',
    'html[data-theme="dark"] .v215-chip.done{background:rgba(16,185,129,.18);color:#6EE7B7;}',
    'html[data-theme="dark"] .v215-chip.doing{background:rgba(59,130,246,.2);color:#93C5FD;}',
    'html[data-theme="dark"] .v215-chip.wait{background:rgba(148,163,184,.18);color:#CBD5E1;}',
    'html[data-theme="dark"] .v215-chip.check{background:rgba(245,158,11,.18);color:#FCD34D;}',

    /* ── ② 의결 이행 추적표 ───────────────────────────────────────────── */
    '.v215-res-sum{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 12px;}',
    '.v215-res-sum .v215-chip{font-size:.64rem;padding:5px 10px;}',
    '.v215-res-list{display:flex;flex-direction:column;gap:9px;}',
    '.v215-res-row{display:grid;grid-template-columns:96px minmax(0,1fr) 118px 84px 104px;align-items:center;gap:10px;',
    '  width:100%;margin:0;padding:13px 14px;border-radius:16px;border:1px solid var(--border-soft,rgba(17,24,39,.1));',
    '  background:var(--card-solid,#fff);color:var(--text,#16233B);font-family:inherit;text-align:left;cursor:pointer;',
    '  box-shadow:0 1px 2px rgba(16,24,40,.04);transition:transform 160ms ease,box-shadow 160ms ease;}',
    '.v215-res-row:active{transform:scale(.992);box-shadow:0 1px 1px rgba(16,24,40,.05);}',
    '.v215-res-row .c-date{font-size:.68rem;font-weight:800;color:var(--muted,#6B7A90);font-variant-numeric:tabular-nums;letter-spacing:-.02em;}',
    '.v215-res-row .c-title{min-width:0;}',
    '.v215-res-row .c-title b{display:block;font-size:.86rem;font-weight:900;letter-spacing:-.035em;line-height:1.3;word-break:keep-all;}',
    '.v215-res-row .c-title i{display:block;margin-top:3px;font-style:normal;font-size:.64rem;font-weight:600;',
    '  color:var(--muted,#6B7A90);letter-spacing:-.01em;line-height:1.45;word-break:keep-all;}',
    '.v215-res-row .c-rate{font-size:.72rem;font-weight:800;letter-spacing:-.02em;word-break:keep-all;}',
    '.v215-res-row .c-rate.is-none{color:var(--muted,#6B7A90);font-weight:700;font-size:.68rem;}',
    '.v215-res-row .c-next{font-size:.68rem;font-weight:700;color:var(--muted,#6B7A90);letter-spacing:-.02em;word-break:keep-all;}',
    '.v215-res-row .c-src{grid-column:1/-1;display:inline-flex;align-items:center;gap:4px;margin-top:2px;',
    '  font-size:.62rem;font-weight:900;color:#1D6CE0;letter-spacing:-.02em;}',
    '.v215-res-head{display:grid;grid-template-columns:96px minmax(0,1fr) 118px 84px 104px;gap:10px;',
    '  padding:0 14px 6px;font-size:.58rem;font-weight:900;letter-spacing:-.01em;color:var(--muted,#6B7A90);}',
    '.v215-res-note{margin:11px 2px 0;font-size:.62rem;line-height:1.65;color:var(--muted,#6B7A90);',
    '  letter-spacing:-.01em;word-break:keep-all;}',
    '.v215-res-note b{color:var(--text,#16233B);font-weight:900;}',
    '.v215-res-next{display:flex;align-items:flex-start;gap:9px;margin:11px 0 0;padding:11px 13px;border-radius:14px;',
    '  border:1px dashed rgba(29,108,224,.34);background:rgba(29,108,224,.05);}',
    '.v215-res-next svg{width:16px;height:16px;flex:0 0 16px;color:#1D6CE0;margin-top:1px;}',
    '.v215-res-next b{display:block;font-size:.7rem;font-weight:900;letter-spacing:-.02em;}',
    '.v215-res-next span{display:block;margin-top:2px;font-size:.64rem;font-weight:600;color:var(--muted,#6B7A90);',
    '  line-height:1.5;letter-spacing:-.01em;word-break:keep-all;}',
    'html[data-theme="dark"] .v215-res-row{background:#111C2E;border-color:#24344f;}',
    'html[data-theme="dark"] .v215-res-next{background:rgba(59,130,246,.1);border-color:rgba(96,165,250,.34);}',
    '@media (max-width:700px){',
    '  .v215-res-head{display:none;}',
    '  .v215-res-row{grid-template-columns:1fr auto;gap:6px 10px;padding:13px 13px 12px;}',
    '  .v215-res-row .c-date{grid-column:1;grid-row:1;}',
    '  .v215-res-row .c-state{grid-column:2;grid-row:1;justify-self:end;}',
    '  .v215-res-row .c-title{grid-column:1/-1;grid-row:2;}',
    '  .v215-res-row .c-rate,.v215-res-row .c-next{grid-column:1/-1;display:flex;gap:7px;font-size:.7rem;}',
    '  .v215-res-row .c-rate::before{content:"가결률";flex:0 0 52px;font-size:.6rem;font-weight:900;color:var(--muted,#6B7A90);}',
    '  .v215-res-row .c-next::before{content:"다음 확인";flex:0 0 52px;font-size:.6rem;font-weight:900;color:var(--muted,#6B7A90);}',
    '  .v215-res-row .c-src{margin-top:4px;}',
    '}',

    /* ── ③ 공고문 리더 ─────────────────────────────────────────────────── */
    '#sg5PdfReader{position:fixed;inset:0;z-index:4800;display:none;flex-direction:column;',
    '  background:radial-gradient(120% 70% at 50% 0%,#16233A 0%,#0B1220 55%,#070C15 100%);color:#fff;}',
    '#sg5PdfReader.is-open{display:flex;}',
    'body.sg5v215-lock{overflow:hidden;}',
    '.v215pr-top{position:relative;z-index:7;flex:none;display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top,0px)) 12px 8px;',
    '  background:rgba(10,17,30,.72);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);',
    '  border-bottom:1px solid rgba(255,255,255,.08);}',
    '.v215pr-close{flex:0 0 auto;display:inline-flex;align-items:center;gap:4px;padding:8px 11px;border-radius:999px;',
    '  border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.08);color:#fff;font-family:inherit;',
    '  font-size:.66rem;font-weight:900;letter-spacing:-.02em;cursor:pointer;}',
    '.v215pr-tt{flex:1 1 auto;min-width:0;}',
    '.v215pr-tt b{display:block;font-size:.76rem;font-weight:900;letter-spacing:-.03em;line-height:1.3;',
    '  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.v215pr-tt span{display:block;margin-top:1px;font-size:.58rem;font-weight:700;color:rgba(190,210,235,.7);',
    '  letter-spacing:-.01em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.v215pr-ext{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;',
    '  border-radius:50%;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.08);color:#fff;cursor:pointer;}',
    '.v215pr-ext svg{width:17px;height:17px;}',
    '.v215pr-stage{flex:1 1 auto;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;',
    '  display:flex;align-items:flex-start;justify-content:center;padding:12px 10px calc(14px + env(safe-area-inset-bottom,0px));',
    '  touch-action:pan-x pan-y;}',
    '.v215pr-wrap{position:relative;margin:auto;}',
    '#sg5prCanvas{display:block;max-width:none;border-radius:6px;background:#fff;',
    '  box-shadow:0 18px 40px -18px rgba(0,0,0,.75);}',
    '.v215pr-load{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;',
    '  gap:9px;min-height:220px;color:rgba(214,230,255,.9);font-size:.7rem;font-weight:800;letter-spacing:-.02em;}',
    '.v215pr-load i{width:22px;height:22px;border-radius:50%;border:2px solid rgba(255,255,255,.22);',
    '  border-top-color:#8FD0FF;animation:sg5v215spin .8s linear infinite;}',
    '@keyframes sg5v215spin{to{transform:rotate(360deg);}}',
    '@media (prefers-reduced-motion: reduce){.v215pr-load i{animation:none;}}',
    '.v215pr-bar{flex:none;display:flex;align-items:center;gap:6px;margin:0 auto calc(10px + env(safe-area-inset-bottom,0px));',
    '  padding:7px 9px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(16,26,44,.9);',
    '  box-shadow:0 12px 30px rgba(0,0,0,.4);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);',
    '  max-width:calc(100vw - 24px);}',
    '.v215pr-bar button{display:inline-flex;align-items:center;justify-content:center;gap:3px;min-width:34px;height:34px;',
    '  padding:0 9px;border-radius:999px;border:0;background:rgba(255,255,255,.08);color:#fff;font-family:inherit;',
    '  font-size:.7rem;font-weight:900;letter-spacing:-.02em;cursor:pointer;white-space:nowrap;}',
    '.v215pr-bar button:active{background:rgba(255,255,255,.2);}',
    '.v215pr-bar button[disabled]{opacity:.35;}',
    '.v215pr-pg{display:flex;align-items:center;gap:3px;padding:0 2px;font-size:.7rem;font-weight:900;color:#fff;}',
    '.v215pr-pg input{width:34px;height:30px;padding:0 2px;border-radius:8px;border:1px solid rgba(255,255,255,.18);',
    '  background:rgba(255,255,255,.06);color:#fff;font-family:inherit;font-size:.72rem;font-weight:900;',
    '  text-align:center;font-variant-numeric:tabular-nums;-moz-appearance:textfield;}',
    '.v215pr-pg input::-webkit-outer-spin-button,.v215pr-pg input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0;}',
    '.v215pr-pg em{font-style:normal;font-size:.64rem;font-weight:700;color:rgba(190,210,235,.72);}',
    '.v215pr-save{background:rgba(59,130,246,.26)!important;color:#CFE6FF!important;}',
    '.v215pr-fb{position:absolute;inset:0;z-index:4;display:none;flex-direction:column;align-items:center;justify-content:center;',
    '  gap:10px;padding:28px 22px;text-align:center;background:rgba(9,16,28,.94);}',
    '.v215pr-fb.is-on{display:flex;}',
    '.v215pr-fb b{font-size:.92rem;font-weight:900;letter-spacing:-.03em;}',
    '.v215pr-fb p{margin:0;font-size:.68rem;font-weight:600;line-height:1.6;color:rgba(198,216,240,.78);',
    '  letter-spacing:-.01em;word-break:keep-all;max-width:300px;}',
    '.v215pr-fb a{display:inline-flex;align-items:center;justify-content:center;gap:5px;margin-top:2px;padding:11px 16px;',
    '  border-radius:12px;background:#2F7BEF;color:#fff;font-size:.72rem;font-weight:900;letter-spacing:-.02em;',
    '  text-decoration:none;box-shadow:0 8px 20px rgba(20,90,200,.35);}',
    '.v215pr-fb a.ghost{background:rgba(255,255,255,.1);box-shadow:none;border:1px solid rgba(255,255,255,.18);}',
    '.v215pr-fb svg{width:30px;height:30px;color:#8FD0FF;opacity:.9;}',

    /* ── ④ 내 서류 사진 보관함 ─────────────────────────────────────────── */
    '.v215-vault{margin-top:2px;}',
    '.v215-vnotice{display:flex;align-items:flex-start;gap:7px;padding:10px 12px;border-radius:13px;',
    '  border:1px solid rgba(14,159,110,.28);background:rgba(14,159,110,.07);color:#0B6B4C;',
    '  font-size:.66rem;font-weight:800;letter-spacing:-.015em;line-height:1.45;position:sticky;top:56px;z-index:6;',
    '  backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);}',
    '.v215-vnotice svg{width:15px;height:15px;flex:0 0 15px;margin-top:1px;}',
    '.v215-vnotice b{font-weight:900;}',
    'html[data-theme="dark"] .v215-vnotice{background:rgba(16,185,129,.12);border-color:rgba(16,185,129,.3);color:#9DF5CE;}',
    '.v215-vtop{display:flex;align-items:center;gap:8px;margin:10px 0 9px;}',
    '.v215-vstat{flex:1 1 auto;min-width:0;font-size:.7rem;font-weight:800;color:var(--muted,#6B7A90);letter-spacing:-.02em;}',
    '.v215-vstat b{font-size:1.02rem;font-weight:900;color:var(--text,#16233B);letter-spacing:-.04em;}',
    '.v215-vstat em{font-style:normal;font-size:.6rem;font-weight:700;margin-left:4px;}',
    '.v215-vadd{flex:0 0 auto;display:inline-flex;align-items:center;gap:5px;padding:9px 14px;border-radius:999px;border:0;',
    '  background:#1D6CE0;color:#fff;font-family:inherit;font-size:.72rem;font-weight:900;letter-spacing:-.02em;',
    '  cursor:pointer;box-shadow:0 6px 16px rgba(29,108,224,.28);}',
    '.v215-vadd:active{transform:scale(.97);}',
    '.v215-vadd svg{width:16px;height:16px;}',
    '.v215-vcats{display:flex;gap:5px;flex-wrap:wrap;margin:0 0 10px;}',
    '.v215-vcat{display:inline-flex;align-items:center;gap:3px;padding:6px 10px;border-radius:999px;',
    '  border:1px solid var(--border-soft,rgba(17,24,39,.12));background:var(--card-tint,#F3F6FC);',
    '  color:var(--muted,#6B7A90);font-family:inherit;font-size:.66rem;font-weight:900;letter-spacing:-.02em;',
    '  cursor:pointer;line-height:1.2;}',
    '.v215-vcat em{font-style:normal;font-size:.56rem;font-weight:800;opacity:.72;}',
    '.v215-vcat.is-on{background:#1D6CE0;border-color:#1D6CE0;color:#fff;}',
    '.v215-vcat.is-on em{opacity:.85;}',
    'html[data-theme="dark"] .v215-vcat{background:#182640;border-color:#24344f;color:#B9C9DF;}',
    'html[data-theme="dark"] .v215-vcat.is-on{background:#2F7BEF;border-color:#2F7BEF;color:#04101F;}',
    '.v215-vgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(94px,1fr));gap:8px;}',
    '.v215-vt{position:relative;display:block;padding:0;border-radius:14px;overflow:hidden;border:1px solid var(--border-soft,rgba(17,24,39,.1));',
    '  background:#E9EEF6;aspect-ratio:3/4;cursor:pointer;font-family:inherit;}',
    '.v215-vt img{display:block;width:100%;height:100%;object-fit:cover;background:#DCE3EE;}',
    '.v215-vt .lb{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:center;justify-content:space-between;',
    '  gap:4px;padding:5px 7px;background:linear-gradient(to top,rgba(7,13,24,.78),rgba(7,13,24,0));color:#fff;}',
    '.v215-vt .lb b{font-size:.56rem;font-weight:900;letter-spacing:-.02em;text-shadow:0 1px 2px rgba(0,0,0,.4);}',
    '.v215-vt .lb em{font-style:normal;font-size:.52rem;font-weight:700;opacity:.8;}',
    '.v215-vt:active{transform:scale(.97);}',
    '.v215-vempty{display:flex;flex-direction:column;align-items:center;gap:8px;padding:26px 16px;border-radius:16px;',
    '  border:1px dashed var(--border-soft,rgba(17,24,39,.16));text-align:center;color:var(--muted,#6B7A90);}',
    '.v215-vempty svg{width:28px;height:28px;opacity:.55;}',
    '.v215-vempty b{font-size:.76rem;font-weight:900;color:var(--text,#16233B);letter-spacing:-.02em;}',
    '.v215-vempty span{font-size:.64rem;font-weight:600;line-height:1.55;letter-spacing:-.01em;word-break:keep-all;}',
    '.v215-vtools{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0 0;}',
    '.v215-vtools button{flex:1 1 0;min-width:92px;padding:10px 8px;border-radius:12px;border:1px solid var(--border-soft,rgba(17,24,39,.12));',
    '  background:var(--card-tint,#F3F6FC);color:var(--text,#16233B);font-family:inherit;font-size:.66rem;font-weight:900;',
    '  letter-spacing:-.02em;cursor:pointer;}',
    '.v215-vtools button.warn{color:#B42318;}',
    'html[data-theme="dark"] .v215-vtools button{background:#182640;border-color:#24344f;color:#DCE7F6;}',
    'html[data-theme="dark"] .v215-vtools button.warn{color:#FF9C93;}',
    '.v215-vfoot{margin:9px 2px 0;font-size:.6rem;line-height:1.65;color:var(--muted,#6B7A90);letter-spacing:-.01em;word-break:keep-all;}',

    /* 홈 · 다음 관문 허브 안의 이행 추적 입구 */
    '.v215-home-entry{display:flex;align-items:center;gap:9px;width:100%;margin:8px 0 0;padding:11px 12px;border-radius:14px;',
    '  border:1px solid rgba(29,108,224,.2);background:linear-gradient(135deg,rgba(29,108,224,.08),rgba(29,108,224,.02));',
    '  color:var(--text,#16233B);font-family:inherit;text-align:left;cursor:pointer;}',
    '.v215-home-entry:active{transform:scale(.99);}',
    '.v215-home-entry>svg{width:19px;height:19px;flex:0 0 19px;color:#1D6CE0;}',
    '.v215-home-entry span{flex:1 1 auto;min-width:0;}',
    '.v215-home-entry b{display:block;font-size:.74rem;font-weight:900;letter-spacing:-.03em;}',
    '.v215-home-entry em{display:block;margin-top:1px;font-style:normal;font-size:.6rem;font-weight:700;color:var(--muted,#6B7A90);}',
    '.v215-home-entry i{flex:0 0 auto;font-style:normal;font-size:.8rem;font-weight:900;color:var(--muted,#6B7A90);}',
    'html[data-theme="dark"] .v215-home-entry{background:rgba(59,130,246,.12);border-color:rgba(96,165,250,.26);}',

    /* 내 정보 · 마이페이지 카드 */
    '.v215-mp-card{display:flex;align-items:center;gap:10px;width:100%;margin:0 0 10px;padding:12px 13px;border-radius:15px;',
    '  border:1px solid rgba(29,108,224,.18);background:linear-gradient(135deg,rgba(29,108,224,.09),rgba(29,108,224,.02));',
    '  color:var(--text,#16233B);font-family:inherit;text-align:left;cursor:pointer;}',
    '.v215-mp-card:active{transform:scale(.99);}',
    '.v215-mp-ic{flex:0 0 34px;width:34px;height:34px;border-radius:11px;display:grid;place-items:center;',
    '  background:rgba(29,108,224,.14);color:#1D6CE0;}',
    '.v215-mp-ic svg{width:18px;height:18px;}',
    '.v215-mp-tx{flex:1 1 auto;min-width:0;}',
    '.v215-mp-tx b{display:block;font-size:.78rem;font-weight:900;letter-spacing:-.03em;}',
    '.v215-mp-tx em{display:block;margin-top:2px;font-style:normal;font-size:.6rem;font-weight:700;color:var(--muted,#6B7A90);',
    '  letter-spacing:-.01em;}',
    '.v215-mp-go{flex:0 0 auto;font-size:.6rem;font-weight:900;color:#1D6CE0;}',
    'html[data-theme="dark"] .v215-mp-card{background:rgba(59,130,246,.12);border-color:rgba(96,165,250,.26);}',
    '.v215-auth-mini{display:flex;align-items:center;gap:9px;width:100%;margin:0 0 10px;padding:11px 12px;border-radius:14px;',
    '  border:1px solid rgba(14,159,110,.26);background:rgba(14,159,110,.07);color:var(--text,#16233B);',
    '  font-family:inherit;text-align:left;cursor:pointer;}',
    '.v215-auth-mini svg{width:18px;height:18px;color:#0B7A55;flex:0 0 18px;}',
    '.v215-auth-mini span{min-width:0;}',
    '.v215-auth-mini b{display:block;font-size:.74rem;font-weight:900;letter-spacing:-.02em;}',
    '.v215-auth-mini em{display:block;margin-top:1px;font-style:normal;font-size:.58rem;font-weight:600;color:var(--muted,#6B7A90);}',

    /* 분류 선택 시트 · 사진 보기 */
    '.v215-sh{position:fixed;inset:0;z-index:5000;display:none;align-items:flex-end;justify-content:center;}',
    '.v215-sh.is-open{display:flex;}',
    '.v215-sh-bd{position:absolute;inset:0;background:rgba(6,14,30,.52);animation:sg5v215fade .22s ease both;}',
    '@keyframes sg5v215fade{from{opacity:0;}to{opacity:1;}}',
    '.v215-sh-p{position:relative;width:100%;max-width:520px;background:var(--card-solid,#fff);color:var(--text,#16233B);',
    '  border-radius:22px 22px 0 0;padding:8px 16px calc(16px + env(safe-area-inset-bottom,0px));',
    '  box-shadow:0 -16px 40px -22px rgba(2,12,32,.8);animation:sg5v215up .28s cubic-bezier(.34,1.2,.64,1) both;}',
    '@keyframes sg5v215up{from{transform:translateY(18px);opacity:.6;}to{transform:none;opacity:1;}}',
    '@media (prefers-reduced-motion: reduce){.v215-sh-bd,.v215-sh-p{animation:none;}}',
    '.v215-sh-grab{width:38px;height:4px;border-radius:99px;background:rgba(120,140,170,.4);margin:4px auto 10px;}',
    '.v215-sh-p h3{margin:0 0 3px;font-size:.98rem;font-weight:900;letter-spacing:-.04em;}',
    '.v215-sh-p p{margin:0 0 12px;font-size:.66rem;font-weight:600;color:var(--muted,#6B7A90);letter-spacing:-.01em;line-height:1.5;word-break:keep-all;}',
    '.v215-cat-list{display:flex;flex-direction:column;gap:7px;}',
    '.v215-cat-btn{display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:13px;',
    '  border:1px solid var(--border-soft,rgba(17,24,39,.12));background:var(--card-tint,#F3F6FC);color:var(--text,#16233B);',
    '  font-family:inherit;text-align:left;cursor:pointer;}',
    '.v215-cat-btn b{font-size:.78rem;font-weight:900;letter-spacing:-.02em;flex:0 0 auto;}',
    '.v215-cat-btn span{font-size:.62rem;font-weight:600;color:var(--muted,#6B7A90);letter-spacing:-.01em;}',
    '.v215-cat-btn:active{transform:scale(.99);}',
    'html[data-theme="dark"] .v215-cat-btn{background:#182640;border-color:#24344f;}',
    '.v215-sh-x{margin-top:10px;width:100%;padding:11px;border-radius:13px;border:1px solid var(--border-soft,rgba(17,24,39,.12));',
    '  background:transparent;color:var(--muted,#6B7A90);font-family:inherit;font-size:.7rem;font-weight:900;cursor:pointer;}',
    'html[data-theme="dark"] .v215-sh-p{background:#111C2E;}',

    /* 사진 보기 (전체 화면) */
    '#v215VViewer{position:fixed;inset:0;z-index:4900;display:none;flex-direction:column;background:#05080F;color:#fff;}',
    '#v215VViewer.is-open{display:flex;}',
    '.v215vv-top{flex:none;display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top,0px)) 12px 8px;',
    '  background:rgba(10,17,30,.72);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);}',
    '.v215vv-top button{width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.16);',
    '  background:rgba(255,255,255,.08);color:#fff;font-size:.9rem;font-weight:900;cursor:pointer;line-height:1;}',
    '.v215vv-top .tt{flex:1 1 auto;min-width:0;}',
    '.v215vv-top .tt b{display:block;font-size:.72rem;font-weight:900;letter-spacing:-.02em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.v215vv-top .tt em{display:block;font-style:normal;font-size:.58rem;font-weight:700;color:rgba(190,210,235,.7);}',
    '.v215vv-stage{flex:1 1 auto;overflow:auto;display:flex;align-items:center;justify-content:center;padding:6px;',
    '  -webkit-overflow-scrolling:touch;overscroll-behavior:contain;}',
    '.v215vv-stage img{display:block;max-width:100%;max-height:100%;object-fit:contain;}',
    '.v215vv-stage.z2 img{max-width:none;width:200%;max-height:none;height:auto;}',
    '.v215vv-stage.z3 img{max-width:none;width:300%;max-height:none;height:auto;}',
    '.v215vv-bar{flex:none;display:flex;align-items:center;justify-content:center;gap:5px;flex-wrap:wrap;',
    '  padding:8px 10px calc(10px + env(safe-area-inset-bottom,0px));background:rgba(10,17,30,.82);}',
    '.v215vv-bar button{display:inline-flex;align-items:center;gap:3px;height:34px;padding:0 10px;border-radius:999px;',
    '  border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.08);color:#fff;font-family:inherit;',
    '  font-size:.64rem;font-weight:900;letter-spacing:-.02em;cursor:pointer;}',
    '.v215vv-bar button.del{color:#FFB4AC;}',
    '.v215vv-bar .n{font-size:.66rem;font-weight:900;padding:0 4px;font-variant-numeric:tabular-nums;}',

    /* 공용 토스트 (v212·v213 토스트가 없을 때만) */
    '#sg5v215Toast{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:6000;',
    '  transform:translate(-50%,10px);opacity:0;pointer-events:none;background:rgba(20,26,36,.94);color:#fff;',
    '  font-size:.74rem;font-weight:700;letter-spacing:-.01em;padding:10px 15px;border-radius:14px;max-width:82vw;',
    '  box-shadow:0 12px 30px rgba(4,12,26,.3);transition:opacity 200ms ease,transform 240ms cubic-bezier(.22,1,.36,1);}',
    '#sg5v215Toast.is-on{opacity:1;transform:translate(-50%,0);}'
  ].join('\n');

  function injectCss() {
    if (document.getElementById('sg5v215Css')) return;
    var st = document.createElement('style');
    st.id = 'sg5v215Css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     1. ② 총회 의결 → 이행 추적표
        · index.html 의 #timeline · #archive · #v4meeting 에 있는 공개 이력만 사용
        · 가결률·집행 여부가 원문에 없으면 “자료 확인 중” (지어내지 않음)
     ═══════════════════════════════════════════════════════════════════════ */
  var RES = [
    {
      date: '2018. 06. 25.',
      title: '조합설립인가',
      ask: '조합 설립 동의 · 정관 승인',
      rate: '자료 확인 중',
      st: 'done',
      src: { t: 'jump', id: 'timeline', label: '사업 연대기' },
      next: '—'
    },
    {
      date: '2024. 07. 29.',
      title: '사업시행계획인가',
      ask: '정비구역 194,548.10㎡ · 28개동 3,802세대 사업시행계획',
      rate: '자료 확인 중',
      st: 'done',
      src: { t: 'pdf', key: 'gosi', label: '고시문 원문 19쪽' },
      next: '—'
    },
    {
      date: '2025. 02.',
      title: '감정평가 통지 · 조합원 분양신청',
      ask: '84타입 분양가 약 6억 2,778만 원 통지, 분양신청 접수',
      rate: '의결 안건 아님(통지)',
      st: 'done',
      src: { t: 'jump', id: 'docTimeline', label: '고시·공문 수치 타임라인' },
      next: '—'
    },
    {
      date: '2026. 11. 19.',
      title: '제86차 임원회의 제1·2호 안건',
      ask: '① 소송위임 착수금 지급 승인 ② 조합 공식 밴드 운영규칙(안) 승인',
      rate: '찬성 7 / 참석 이사 7',
      st: 'check',
      src: { t: 'pdf', key: 'board86', label: '회의록 원문 7쪽' },
      next: '집행 결과 확인 필요'
    },
    {
      date: '2026. 08. (변경안)',
      title: '설계변경안 → 사업시행계획 변경 · 총회 의결',
      ask: '기준층 층고 3.0→2.9m, 지하주차 6,060→5,389대, 스카이브릿지 삭제',
      rate: '의결 전',
      st: 'wait',
      src: { t: 'pdf', key: 'design', label: '설계변경안 28쪽' },
      next: '2026. 12. 31. (시공사 검토 회신)'
    }
  ];

  var STL = {
    done: { label: '이행', cls: 'done' },
    doing: { label: '진행', cls: 'doing' },
    check: { label: '확인 중', cls: 'check' },
    wait: { label: '미착수', cls: 'wait' }
  };

  function renderResolution() {
    var host = $('v215ResList');
    if (!host) return;
    var counts = { done: 0, check: 0, doing: 0, wait: 0 };
    RES.forEach(function (r) { counts[r.st] = (counts[r.st] || 0) + 1; });
    var sum = $('v215ResSummary');
    if (sum) {
      sum.innerHTML =
        '<span class="v215-chip done">이행 ' + counts.done + '</span>' +
        '<span class="v215-chip check">확인 중 ' + counts.check + '</span>' +
        '<span class="v215-chip wait">미착수 ' + counts.wait + '</span>' +
        '<span class="v215-chip" style="background:var(--card-tint,#F3F6FC);color:var(--muted,#6B7A90);">표 ' + RES.length + '건</span>';
    }
    host.innerHTML = RES.map(function (r, i) {
      var st = STL[r.st] || STL.check;
      var rateNone = /자료 확인 중|의결 전|안건 아님/.test(r.rate);
      return '<button type="button" class="v215-res-row" data-res="' + i + '" aria-label="' + esc(r.title + ' · ' + r.date + ' · ' + st.label) + '">' +
        '<span class="c-date">' + esc(r.date) + '</span>' +
        '<span class="c-title"><b>' + esc(r.title) + '</b><i>' + esc(r.ask) + '</i></span>' +
        '<span class="c-rate' + (rateNone ? ' is-none' : '') + '">' + esc(r.rate) + '</span>' +
        '<span class="c-state"><em class="v215-chip ' + st.cls + '">' + st.label + '</em></span>' +
        '<span class="c-next">' + esc(r.next) + '</span>' +
        '<span class="c-src">근거 · ' + esc(r.src.label) + ' ›</span>' +
        '</button>';
    }).join('');
  }

  function openResSrc(i) {
    var r = RES[i];
    if (!r) return;
    haptic('light');
    if (r.src.t === 'pdf') {
      if (!openReader(r.src.key)) {
        toast('원문을 열지 못했습니다. 자료실에서 확인해 주세요.');
        if (window.sg5JumpTo) window.sg5JumpTo('archive');
      }
      return;
    }
    if (r.src.t === 'jump' && window.sg5JumpTo) window.sg5JumpTo(r.src.id);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     2. ③ 공고문 리더 (앱 안 시트 · PDF.js 로컬 번들)
     ═══════════════════════════════════════════════════════════════════════ */
  var DOCS = {
    gosi: {
      title: '사업시행계획인가 고시',
      sub: '금정구 고시 제2024-113호 · 2024. 07. 29. · 19쪽 · 0.4MB',
      href: 'files/seogeumsa5-gosi-2024-113.pdf',
      name: '서금사5구역_사업시행계획인가_고시'
    },
    design: {
      title: '설계변경안 (2026. 08.)',
      sub: '28쪽 · 21MB · 검토 중인 변경안',
      href: 'files/seogeumsa5-design-change-260807.pdf',
      name: '서금사5구역_설계변경안'
    },
    board86: {
      title: '제86차 임원회의 회의록',
      sub: '2026. 11. 19. · 7쪽 · 1.0MB',
      href: 'files/seogeumsa5-board-86-20261119.pdf',
      name: '20261119_서금사5구역_제86차_임원회의_회의록'
    },
    costreply: {
      title: '시공사 공사비 산출·회신 일정 답변 공문',
      sub: '2026. 10. 28. · 1쪽 · 0.2MB',
      href: 'files/seogeumsa5-contractor-cost-reply-20261028.pdf',
      name: '20261028_서금사5구역_시공사_공사비산출_회신일정_답변공문'
    }
  };

  var S = {
    open: false, doc: null, pdf: null, page: 1, total: 0, z: 1,
    run: 0, renderTask: null, loadingTask: null, url: ''
  };
  var pdfjsPromise = null;

  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (pdfjsPromise) return pdfjsPromise;
    pdfjsPromise = new Promise(function (resolve, reject) {
      var done = false;
      var s = document.createElement('script');
      s.src = 'js/pdfjs/pdf.min.js?v=216';
      s.async = true;
      s.onload = function () {
        if (done) return;
        var L = window.pdfjsLib;
        if (!L) { done = true; reject(new Error('pdfjs-missing')); return; }
        try { L.GlobalWorkerOptions.workerSrc = 'js/pdfjs/pdf.worker.min.js?v=216'; } catch (e) {}
        done = true; resolve(L);
      };
      s.onerror = function () { if (!done) { done = true; reject(new Error('pdfjs-load')); } };
      document.head.appendChild(s);
      setTimeout(function () { if (!done && !window.pdfjsLib) { done = true; reject(new Error('pdfjs-timeout')); } }, 10000);
    });
    return pdfjsPromise;
  }

  function readerHtml() {
    return '' +
      '<div id="sg5PdfReader" role="dialog" aria-modal="true" aria-label="공고문 리더">' +
      '  <div class="v215pr-top">' +
      '    <button type="button" class="v215pr-close" id="v215PrClose" aria-label="리더 닫기">‹ 닫기</button>' +
      '    <div class="v215pr-tt"><b id="v215PrTitle">공고문</b><span id="v215PrSub"></span></div>' +
      '    <button type="button" class="v215pr-ext" id="v215PrExt" aria-label="원문을 새 창에서 열기" title="원문 새 창">' +
      '      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>' +
      '    </button>' +
      '  </div>' +
      '  <div class="v215pr-stage" id="v215PrStage">' +
      '    <div class="v215pr-wrap" id="v215PrWrap">' +
      '      <canvas id="sg5prCanvas" aria-label="문서 페이지"></canvas>' +
      '      <div class="v215pr-load" id="v215PrLoad"><i aria-hidden="true"></i><span id="v215PrLoadTx">불러오는 중…</span></div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="v215pr-bar" id="v215PrBar">' +
      '    <button type="button" id="v215PrPrev" aria-label="이전 페이지">‹</button>' +
      '    <span class="v215pr-pg"><input id="v215PrPage" type="number" inputmode="numeric" min="1" value="1" aria-label="페이지 번호"><em>/ <b id="v215PrTotal">-</b></em></span>' +
      '    <button type="button" id="v215PrNext" aria-label="다음 페이지">›</button>' +
      '    <button type="button" id="v215PrOut" aria-label="축소">−</button>' +
      '    <button type="button" id="v215PrIn" aria-label="확대">＋</button>' +
      '    <button type="button" id="v215PrSave" class="v215pr-save">이미지 저장</button>' +
      '  </div>' +
      '  <div class="v215pr-fb" id="v215PrFb">' +
      '    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 19h16"/></svg>' +
      '    <b>앱 안에서 원문을 열지 못했습니다</b>' +
      '    <p id="v215PrFbTx">파일이 없거나 브라우저가 막았습니다. 아래 버튼으로 원문을 새 창에서 열어 주세요.</p>' +
      '    <a id="v215PrFbOpen" href="#" target="_blank" rel="noopener">원문 새 창에서 열기</a>' +
      '    <a id="v215PrFbDl" class="ghost" href="#" download>PDF 다운로드</a>' +
      '  </div>' +
      '</div>';
  }

  function ensureReader() {
    if ($('sg5PdfReader')) return;
    document.body.insertAdjacentHTML('beforeend', readerHtml());
    $('#v215PrClose').addEventListener('click', closeReader);
    $('#v215PrExt').addEventListener('click', function () {
      if (S.doc) window.open(S.doc.href, '_blank', 'noopener');
    });
    $('#v215PrPrev').addEventListener('click', function () { goPage(S.page - 1); });
    $('#v215PrNext').addEventListener('click', function () { goPage(S.page + 1); });
    $('#v215PrOut').addEventListener('click', function () { setZoom(S.z - 0.25); });
    $('#v215PrIn').addEventListener('click', function () { setZoom(S.z + 0.25); });
    $('#v215PrSave').addEventListener('click', savePageImage);
    $('#v215PrPage').addEventListener('change', function () {
      var n = parseInt(this.value, 10);
      if (!isNaN(n)) goPage(n);
      else this.value = S.page;
    });
    $('#v215PrStage').addEventListener('touchstart', prTouchStart, { passive: true });
    $('#v215PrStage').addEventListener('touchmove', prTouchMove, { passive: true });
    $('#v215PrStage').addEventListener('touchend', prTouchEnd, { passive: true });
    document.addEventListener('keydown', function (e) {
      if (!S.open) return;
      if (e.key === 'Escape') closeReader();
      else if (e.key === 'ArrowRight') goPage(S.page + 1);
      else if (e.key === 'ArrowLeft') goPage(S.page - 1);
    });
  }

  var prTouch = { x: 0, y: 0, t: 0, d: 0 };

  function prTouchStart(e) {
    if (!S.open) return;
    if (e.touches.length === 2) {
      prTouch.d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      prTouch.t = 2;
      return;
    }
    var t = e.touches[0];
    if (!t) return;
    prTouch.t = 1; prTouch.x = t.clientX; prTouch.y = t.clientY;
  }

  function prTouchMove(e) {
    if (!S.open || !e.touches || e.touches.length !== 2 || !prTouch.d) return;
    var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    if (!d) return;
    var ratio = d / prTouch.d;
    if (ratio > 1.18 || ratio < 0.85) {
      setZoom(S.z * ratio);
      prTouch.d = d;
    }
  }

  function prTouchEnd(e) {
    if (!S.open) return;
    if (prTouch.t === 2) { prTouch.t = 0; prTouch.d = 0; return; }
    prTouch.t = 0;
    var t = e.changedTouches[0];
    if (!t) return;
    var dx = t.clientX - prTouch.x, dy = t.clientY - prTouch.y;
    if (Math.abs(dy) > 60 || Math.abs(dx) < 56) return;
    if (S.z > 1.05) return;
    if (dx < 0) goPage(S.page + 1); else goPage(S.page - 1);
  }

  function showFallback(reason) {
    var fb = $('v215PrFb');
    if (!fb) return;
    var d = S.doc || {};
    var tx = $('v215PrFbTx');
    if (tx) {
      tx.textContent = reason === 'missing'
        ? '이 자료의 PDF 파일이 아직 올라와 있지 않습니다. 자료실의 다른 원문을 열어 보세요.'
        : '파일을 불러오지 못했습니다(차단·네트워크). 아래 버튼으로 원문을 새 창에서 열어 주세요.';
    }
    var a = $('v215PrFbOpen');
    if (a) a.setAttribute('href', d.href || '#');
    var dl = $('v215PrFbDl');
    if (dl) { dl.setAttribute('href', d.href || '#'); dl.setAttribute('download', (d.name || 'document') + '.pdf'); }
    fb.classList.add('is-on');
    var load = $('v215PrLoad'); if (load) load.style.display = 'none';
    var bar = $('v215PrBar'); if (bar) bar.style.display = 'none';
  }

  function openReader(key) {
    var d = DOCS[key];
    if (!d) return false;
    try {
      ensureReader();
      S.doc = d; S.pdf = null; S.page = 1; S.total = 0; S.z = 1; S.run++;
      var rd = $('sg5PdfReader');
      rd.classList.add('is-open');
      document.body.classList.add('sg5v215-lock');
      S.open = true;
      $('#v215PrTitle').textContent = d.title;
      $('#v215PrSub').textContent = d.sub;
      $('#v215PrTotal').textContent = '-';
      $('#v215PrPage').value = '1';
      $('#v215PrFb').classList.remove('is-on');
      $('#v215PrBar').style.display = '';
      var load = $('#v215PrLoad');
      load.style.display = '';
      $('#v215PrLoadTx').textContent = '불러오는 중…';
      $('#sg5prCanvas').width = 0; $('#sg5prCanvas').height = 0;
      if (S.loadingTask && S.loadingTask.destroy) { try { S.loadingTask.destroy(); } catch (e) {} }
      loadPdfJs().then(function (L) {
        if (!S.open || S.doc !== d) return null;
        var task = L.getDocument({
          url: d.href,
          withCredentials: false,
          onProgress: function (p) {
            if (p && p.total) {
              var pc = Math.round(p.loaded / p.total * 100);
              var tx = $('#v215PrLoadTx');
              if (tx && pc > 0 && pc < 100) tx.textContent = '불러오는 중… ' + pc + '%';
            }
          }
        });
        S.loadingTask = task;
        return task.promise;
      }).then(function (pdf) {
        if (!pdf || !S.open || S.doc !== d) return;
        S.pdf = pdf;
        S.total = pdf.numPages;
        $('#v215PrTotal').textContent = String(S.total);
        renderPage(1);
      }).catch(function (err) {
        if (!S.open || S.doc !== d) return;
        var msg = String((err && err.name) || '') + ' ' + String((err && err.message) || '');
        showFallback(/Missing|404|Unexpected server response/i.test(msg) ? 'missing' : 'error');
      });
      return true;
    } catch (e) {
      toast('리더를 열지 못했습니다');
      return false;
    }
  }

  function closeReader() {
    var rd = $('sg5PdfReader');
    if (rd) rd.classList.remove('is-open');
    document.body.classList.remove('sg5v215-lock');
    S.open = false;
    S.run++;
    if (S.renderTask && S.renderTask.cancel) { try { S.renderTask.cancel(); } catch (e) {} }
    if (S.loadingTask && S.loadingTask.destroy) { try { S.loadingTask.destroy(); } catch (e) {} }
    S.loadingTask = null;
    if (S.pdf && S.pdf.destroy) { try { S.pdf.destroy(); } catch (e) {} }
    S.pdf = null;
  }

  function setZoom(z) {
    z = Math.round(clamp(z, 1, 3) * 4) / 4;
    if (z === S.z) return;
    S.z = z;
    if (S.pdf) renderPage(S.page);
    haptic('light');
  }

  function goPage(n) {
    if (!S.pdf) return;
    n = clamp(n, 1, S.total);
    if (n === S.page && S.page === parseInt($('#v215PrPage').value, 10)) return;
    renderPage(n);
    haptic('light');
  }

  function renderPage(n) {
    if (!S.pdf) return;
    n = clamp(n, 1, S.total);
    S.page = n;
    var run = ++S.run;
    var stage = $('#v215PrStage');
    var canvas = $('#sg5prCanvas');
    var load = $('#v215PrLoad');
    if (!stage || !canvas) return;
    $('#v215PrPage').value = String(n);
    $('#v215PrTotal').textContent = String(S.total);
    $('#v215PrPrev').disabled = n <= 1;
    $('#v215PrNext').disabled = n >= S.total;
    if (load) { load.style.display = ''; $('#v215PrLoadTx').textContent = '페이지 여는 중…'; }
    S.pdf.getPage(n).then(function (pg) {
      if (run !== S.run || !S.open) return null;
      var base = pg.getViewport({ scale: 1 });
      var avail = Math.max(200, stage.clientWidth - 20);
      var cssW = Math.round(avail * S.z);
      var cssH = Math.round(cssW * base.height / base.width);
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var scale = (cssW * dpr) / base.width;
      if (cssW * dpr > 2800) scale = 2800 / base.width;
      var vp = pg.getViewport({ scale: scale });
      canvas.width = Math.round(vp.width);
      canvas.height = Math.round(vp.height);
      canvas.style.width = Math.round(canvas.width / dpr) + 'px';
      canvas.style.height = Math.round(canvas.height / dpr) + 'px';
      var ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.save();
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
      if (S.renderTask && S.renderTask.cancel) { try { S.renderTask.cancel(); } catch (e) {} }
      var task = pg.render({ canvasContext: ctx, viewport: vp });
      S.renderTask = task;
      return task.promise;
    }).then(function () {
      if (run !== S.run) return;
      if (load) load.style.display = 'none';
      try { stage.scrollTop = 0; stage.scrollLeft = S.z > 1 ? 0 : 0; } catch (e) {}
    }).catch(function (err) {
      if (run !== S.run) return;
      if (err && (err.name === 'RenderingCancelledException' || err.name === 'AbortException')) return;
      showFallback('error');
    });
  }

  function savePageImage() {
    var c = $('#sg5prCanvas');
    if (!c || !c.width) { toast('저장할 페이지가 없습니다'); return; }
    try {
      c.toBlob(function (b) {
        if (!b) { toast('이미지를 만들지 못했습니다'); return; }
        var url = URL.createObjectURL(b);
        var a = document.createElement('a');
        a.href = url;
        a.download = (S.doc && S.doc.name ? S.doc.name : 'document') + '_p' + S.page + '.jpg';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 2000);
        toast('현재 페이지(' + S.page + '쪽)를 이미지로 저장했습니다');
      }, 'image/jpeg', 0.92);
    } catch (e) {
      toast('이미지 저장이 막혔습니다. 원문 새 창에서 저장해 주세요.');
    }
  }

  /* 기존 openPdfModal(key)을 리더로 바꾼다. 모르는 자료(제보 PDF·Drive)는 원래 동작. */
  function hookPdf() {
    var orig = window.openPdfModal;
    if (typeof orig !== 'function' || orig.__v215) return;
    var wrapped = function (key) {
      try {
        if (DOCS[key]) { openReader(key); return; }
      } catch (e) {}
      return orig.apply(this, arguments);
    };
    wrapped.__v215 = 1;
    try { window.openPdfModal = wrapped; } catch (e) {}
  }

  /* ═══════════════════════════════════════════════════════════════════════
     3. ④ 내 서류 사진 보관함 (IndexedDB · 기기 저장)
     ═══════════════════════════════════════════════════════════════════════ */
  var DB_NAME = 'sg5_doc_vault', STORE = 'docs';
  var dbP = null;
  var CATS = [
    { k: 'id', label: '신분', desc: '신분증 · 주민등록등본' },
    { k: 'right', label: '권리', desc: '등기부등본 · 감정평가 통지' },
    { k: 'sale', label: '분양', desc: '분양신청 통지서 · 분양계약' },
    { k: 'move', label: '이주', desc: '이주비 · 명도 · 이사 서류' },
    { k: 'asm', label: '총회', desc: '서면결의서 사본 · 위임장' }
  ];
  function catLabel(k) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].k === k) return CATS[i].label;
    return '기타';
  }

  function idb() {
    if (dbP) return dbP;
    dbP = new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error('no-idb')); return; }
      var req;
      try { req = indexedDB.open(DB_NAME, 1); } catch (e) { reject(e); return; }
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(STORE)) {
          var os = db.createObjectStore(STORE, { keyPath: 'id' });
          try { os.createIndex('ts', 'ts'); } catch (e) {}
        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('idb')); };
      req.onblocked = function () { reject(new Error('idb-blocked')); };
    });
    return dbP;
  }

  function tx(mode, fn) {
    return idb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var t;
        try { t = db.transaction(STORE, mode); } catch (e) { reject(e); return; }
        var os = t.objectStore(STORE);
        var out;
        try { out = fn(os); } catch (e) { reject(e); return; }
        t.oncomplete = function () { resolve(out && out.result !== undefined ? out.result : out); };
        t.onerror = function () { reject(t.error || new Error('tx')); };
        t.onabort = function () { reject(t.error || new Error('abort')); };
      });
    });
  }

  function dbAll() {
    return idb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var t = db.transaction(STORE, 'readonly');
        var q = t.objectStore(STORE).getAll();
        q.onsuccess = function () { resolve(q.result || []); };
        q.onerror = function () { reject(q.error); };
      });
    });
  }
  function dbPut(rec) {
    return idb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var t = db.transaction(STORE, 'readwrite');
        t.objectStore(STORE).put(rec);
        t.oncomplete = function () { resolve(rec); };
        t.onerror = function () { reject(t.error); };
      });
    });
  }
  function dbDel(id) {
    return idb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var t = db.transaction(STORE, 'readwrite');
        t.objectStore(STORE).delete(id);
        t.oncomplete = function () { resolve(); };
        t.onerror = function () { reject(t.error); };
      });
    });
  }
  function dbClear() {
    return idb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var t = db.transaction(STORE, 'readwrite');
        t.objectStore(STORE).clear();
        t.oncomplete = function () { resolve(); };
        t.onerror = function () { reject(t.error); };
      });
    });
  }

  var VAULT = { cat: 'all', list: [], urls: [], pendingCat: '', pickMode: 'add', busy: false };

  function fmtBytes(n) {
    n = Number(n) || 0;
    if (n < 1024) return n + 'B';
    if (n < 1048576) return (n / 1024).toFixed(0) + 'KB';
    return (n / 1048576).toFixed(1) + 'MB';
  }

  function vaultShell() {
    return '' +
      '<div class="v215-vault" id="v215VaultBody">' +
      '  <div class="v215-vnotice">' +
      '    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>' +
      '    <span><b>사진은 내 기기에만 저장되며 서버로 보내지 않습니다.</b><br>앱을 지우면 함께 사라지니, 중요한 서류는 백업 파일로 따로 보관하세요.</span>' +
      '  </div>' +
      '  <div class="v215-vtop">' +
      '    <div class="v215-vstat"><b id="v215VCount">0</b>장 <em id="v215VUse"></em></div>' +
      '    <button type="button" class="v215-vadd" id="v215VAdd">' +
      '      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>사진 추가</button>' +
      '  </div>' +
      '  <div class="v215-vcats" id="v215VCats" role="tablist" aria-label="서류 분류"></div>' +
      '  <div class="v215-vgrid" id="v215VGrid"></div>' +
      '  <div class="v215-vempty" id="v215VEmpty">' +
      '    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18"/><path d="m8 16 2.2-2.2a1.4 1.4 0 0 1 2 0L15 17"/><circle cx="16.5" cy="13.5" r="1"/></svg>' +
      '    <b>아직 올린 서류가 없습니다</b>' +
      '    <span>사진 추가를 눌러 등기부등본 · 분양신청 통지서 · 서면결의서 사본을 찍어 두세요.</span>' +
      '  </div>' +
      '  <div class="v215-vtools">' +
      '    <button type="button" id="v215VExport">백업 파일 저장</button>' +
      '    <button type="button" id="v215VImport">백업 복원</button>' +
      '    <button type="button" id="v215VWipe" class="warn">전체 삭제</button>' +
      '  </div>' +
      '  <p class="v215-vfoot">사진은 긴 변 1600px로 줄여 저장하고, 목록에는 작은 썸네일만 씁니다. 백업 파일(JSON)은 조합원님이 직접 보관·이동할 때만 쓰고, 기기를 바꿀 때 복원하세요.</p>' +
      '  <input type="file" id="v215VFile" accept="image/*" multiple hidden>' +
      '  <input type="file" id="v215VImportFile" accept="application/json,.json" hidden>' +
      '</div>';
  }

  function ensureVault() {
    var host = $('v215Vault');
    if (!host) return false;
    if (!$('v215VaultBody')) {
      host.innerHTML = vaultShell();
      bindVault();
    }
    return true;
  }

  function bindVault() {
    $('#v215VAdd').addEventListener('click', function () { openCatPicker(); });
    $('#v215VFile').addEventListener('change', onFilesPicked);
    $('#v215VImportFile').addEventListener('change', onImportFile);
    $('#v215VExport').addEventListener('click', exportVault);
    $('#v215VImport').addEventListener('click', function () { var f = $('#v215VImportFile'); if (f) f.click(); });
    $('#v215VWipe').addEventListener('click', function () {
      if (!VAULT.list.length) { toast('지울 사진이 없습니다'); return; }
      if (window.confirm('보관함의 서류 사진 ' + VAULT.list.length + '장을 모두 지울까요?\n기기에 저장된 사진이 지워지며 되돌릴 수 없습니다.')) {
        dbClear().then(function () {
          VAULT.list = [];
          VAULT.cat = 'all';
          toast('보관함을 비웠습니다');
          renderVault();
        }).catch(function () { toast('삭제하지 못했습니다'); });
      }
    });
    $('#v215VCats').addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-cat]') : null;
      if (!b) return;
      VAULT.cat = b.getAttribute('data-cat') || 'all';
      haptic('light');
      renderVault();
    });
    $('#v215VGrid').addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-vid]') : null;
      if (!b) return;
      openViewer(b.getAttribute('data-vid'));
    });
  }

  function renderCats() {
    var host = $('#v215VCats');
    if (!host) return;
    var counts = { all: VAULT.list.length };
    VAULT.list.forEach(function (r) { counts[r.cat] = (counts[r.cat] || 0) + 1; });
    var html = '<button type="button" class="v215-vcat' + (VAULT.cat === 'all' ? ' is-on' : '') + '" data-cat="all" role="tab" aria-selected="' + (VAULT.cat === 'all') + '">전체 <em>' + (counts.all || 0) + '</em></button>';
    CATS.forEach(function (c) {
      html += '<button type="button" class="v215-vcat' + (VAULT.cat === c.k ? ' is-on' : '') + '" data-cat="' + c.k + '" role="tab" aria-selected="' + (VAULT.cat === c.k) + '">' + c.label + ' <em>' + (counts[c.k] || 0) + '</em></button>';
    });
    host.innerHTML = html;
  }

  function revokeUrls() {
    VAULT.urls.forEach(function (u) { try { URL.revokeObjectURL(u); } catch (e) {} });
    VAULT.urls = [];
  }

  function renderVault() {
    if (!ensureVault()) return;
    var grid = $('#v215VGrid'), empty = $('#v215VEmpty');
    if (!grid) return;
    revokeUrls();
    renderCats();
    var list = VAULT.list.slice().sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    if (VAULT.cat !== 'all') list = list.filter(function (r) { return r.cat === VAULT.cat; });
    grid.innerHTML = list.map(function (r) {
      var u = '';
      try { u = URL.createObjectURL(r.thumb); VAULT.urls.push(u); } catch (e) {}
      var d = new Date(r.ts || Date.now());
      return '<button type="button" class="v215-vt" data-vid="' + esc(r.id) + '" aria-label="' + esc(catLabel(r.cat) + ' 서류 사진 · ' + ymd(d)) + '">' +
        (u ? '<img src="' + u + '" alt="" loading="lazy" decoding="async">' : '') +
        '<span class="lb"><b>' + esc(catLabel(r.cat)) + '</b><em>' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) + '</em></span>' +
        '</button>';
    }).join('');
    grid.style.display = list.length ? '' : 'none';
    if (empty) empty.style.display = list.length ? 'none' : '';
    $('#v215VCount').textContent = String(VAULT.list.length);
    if (navigator.storage && navigator.storage.estimate) {
      navigator.storage.estimate().then(function (e) {
        var el = $('#v215VUse');
        if (el && e && e.usage != null) el.textContent = '· 기기 저장 ' + fmtBytes(e.usage) + ' 사용';
      }).catch(function () {});
    }
    updateMpCount();
  }

  function loadVault() {
    dbAll().then(function (rows) {
      VAULT.list = rows || [];
      renderVault();
    }).catch(function () {
      var host = $('v215Vault');
      if (host) host.innerHTML = '<p class="v215-vfoot">이 브라우저에서는 기기 저장(IndexedDB)을 쓸 수 없습니다. 크롬·삼성인터넷에서 열어 주세요.</p>';
    });
  }

  /* ── 분류 선택 → 사진 선택 ─────────────────────────────────────────── */
  function ensureCatSheet() {
    if ($('v215VCatSheet')) return;
    var html = '' +
      '<div class="v215-sh" id="v215VCatSheet" role="dialog" aria-modal="true" aria-label="서류 분류 선택">' +
      '  <div class="v215-sh-bd" data-close="1"></div>' +
      '  <div class="v215-sh-p">' +
      '    <div class="v215-sh-grab" aria-hidden="true"></div>' +
      '    <h3>어떤 서류인가요?</h3>' +
      '    <p>분류를 고르면 바로 사진을 찍거나 앨범에서 고를 수 있습니다.</p>' +
      '    <div class="v215-cat-list">' + CATS.map(function (c) {
        return '<button type="button" class="v215-cat-btn" data-pickcat="' + c.k + '"><b>' + c.label + '</b><span>' + c.desc + '</span></button>';
      }).join('') + '</div>' +
      '    <button type="button" class="v215-sh-x" data-close="1">닫기</button>' +
      '  </div>' +
      '</div>';
    document.body.insertAdjacentHTML('beforeend', html);
    $('#v215VCatSheet').addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      if (e.target.closest('[data-close]')) { this.classList.remove('is-open'); return; }
      var b = e.target.closest('[data-pickcat]');
      if (!b) return;
      var k = b.getAttribute('data-pickcat');
      this.classList.remove('is-open');
      if (VAULT.pickMode === 'change') {
        VAULT.pickMode = 'add';
        var rec = null;
        for (var i = 0; i < VAULT.list.length; i++) if (VAULT.list[i].id === VW.id) rec = VAULT.list[i];
        if (rec) {
          rec.cat = k;
          VAULT.cat = 'all';
          dbPut(rec).then(function () {
            toast('분류를 ' + catLabel(k) + '(으)로 바꿨습니다');
            loadVault();
            showViewerRec();
          }).catch(function () { toast('분류를 바꾸지 못했습니다'); });
        }
        return;
      }
      VAULT.pendingCat = k;
      var f = $('#v215VFile');
      if (f) { try { f.value = ''; } catch (er) {} f.click(); }
    });
  }

  function openCatPicker() {
    if (!ensureVault()) return;
    ensureCatSheet();
    VAULT.pickMode = 'add';
    var sheet = $('#v215VCatSheet');
    var h3 = sheet.querySelector('h3'), p = sheet.querySelector('p');
    if (h3) h3.textContent = '어떤 서류인가요?';
    if (p) p.textContent = '분류를 고르면 바로 사진을 찍거나 앨범에서 고를 수 있습니다.';
    sheet.classList.add('is-open');
  }

  function onFilesPicked(e) {
    var files = e.target && e.target.files ? Array.prototype.slice.call(e.target.files) : [];
    if (!files.length) return;
    var cat = VAULT.pendingCat || (VAULT.cat !== 'all' ? VAULT.cat : 'id');
    VAULT.pendingCat = '';
    vaultAddMany(files, cat);
  }

  function vaultAddMany(files, cat) {
    if (VAULT.busy) { toast('사진을 저장하는 중입니다'); return; }
    VAULT.busy = true;
    var ok = 0, fail = 0;
    toast(files.length + '장 저장 중…');
    var seq = Promise.resolve();
    files.forEach(function (f, idx) {
      seq = seq.then(function () {
        return compressImage(f).then(function (o) {
          if (!o) { fail++; return; }
          var rec = {
            id: 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
            cat: cat,
            name: String(f.name || '서류 사진').slice(0, 80),
            ts: Date.now(),
            w: o.w, h: o.h, size: (o.blob && o.blob.size) || 0,
            mime: 'image/jpeg',
            blob: o.blob,
            thumb: o.thumb
          };
          return dbPut(rec).then(function () { ok++; });
        }).catch(function () { fail++; });
      });
    });
    seq.then(function () {
      VAULT.busy = false;
      if (ok) { VAULT.cat = 'all'; haptic('success'); toast(ok + '장을 ' + catLabel(cat) + ' 분류로 저장했습니다'); }
      else toast('사진을 저장하지 못했습니다');
      if (fail) setTimeout(function () { toast(fail + '장은 열 수 없는 형식이라 건너뛰었습니다'); }, 1200);
      loadVault();
    });
  }

  function compressImage(file) {
    return new Promise(function (resolve) {
      var url = '';
      try { url = URL.createObjectURL(file); } catch (e) { resolve(null); return; }
      var img = new Image();
      img.onload = function () {
        try {
          var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
          if (!w || !h) { URL.revokeObjectURL(url); resolve(null); return; }
          var max = 1600;
          var sc = Math.min(1, max / Math.max(w, h));
          var cw = Math.max(1, Math.round(w * sc)), ch = Math.max(1, Math.round(h * sc));
          var c = document.createElement('canvas');
          c.width = cw; c.height = ch;
          var ctx = c.getContext('2d');
          ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cw, ch);
          ctx.drawImage(img, 0, 0, cw, ch);
          c.toBlob(function (b) {
            if (!b) { URL.revokeObjectURL(url); resolve(null); return; }
            var tsc = Math.min(1, 320 / Math.max(cw, ch));
            var t = document.createElement('canvas');
            t.width = Math.max(1, Math.round(cw * tsc));
            t.height = Math.max(1, Math.round(ch * tsc));
            var tc = t.getContext('2d');
            tc.fillStyle = '#fff'; tc.fillRect(0, 0, t.width, t.height);
            tc.drawImage(c, 0, 0, t.width, t.height);
            t.toBlob(function (tb) {
              URL.revokeObjectURL(url);
              resolve({ blob: b, thumb: tb || b, w: cw, h: ch });
            }, 'image/jpeg', 0.78);
          }, 'image/jpeg', 0.82);
        } catch (e) {
          URL.revokeObjectURL(url);
          resolve(null);
        }
      };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    });
  }

  /* ── 사진 보기 ──────────────────────────────────────────────────────── */
  var VW = { open: false, id: '', url: '', z: 1 };

  function ensureViewer() {
    if ($('v215VViewer')) return;
    var html = '' +
      '<div id="v215VViewer" role="dialog" aria-modal="true" aria-label="서류 사진 보기">' +
      '  <div class="v215vv-top">' +
      '    <button type="button" id="v215VvClose" aria-label="닫기">✕</button>' +
      '    <div class="tt"><b id="v215VvName">서류 사진</b><em id="v215VvCat"></em></div>' +
      '  </div>' +
      '  <div class="v215vv-stage" id="v215VvStage"><img id="v215VvImg" alt="서류 사진"></div>' +
      '  <div class="v215vv-bar">' +
      '    <button type="button" id="v215VvPrev" aria-label="이전 사진">‹</button>' +
      '    <span class="n" id="v215VvCnt">1 / 1</span>' +
      '    <button type="button" id="v215VvNext" aria-label="다음 사진">›</button>' +
      '    <button type="button" id="v215VvZoom">확대</button>' +
      '    <button type="button" id="v215VvCat2">분류</button>' +
      '    <button type="button" id="v215VvSave">저장</button>' +
      '    <button type="button" id="v215VvDel" class="del">삭제</button>' +
      '  </div>' +
      '</div>';
    document.body.insertAdjacentHTML('beforeend', html);
    $('#v215VvClose').addEventListener('click', closeViewer);
    $('#v215VvPrev').addEventListener('click', function () { vwStep(-1); });
    $('#v215VvNext').addEventListener('click', function () { vwStep(1); });
    $('#v215VvZoom').addEventListener('click', function () {
      VW.z = VW.z >= 3 ? 1 : VW.z + 1;
      applyZoom();
    });
    $('#v215VvCat2').addEventListener('click', function () { vwChangeCat(); });
    $('#v215VvSave').addEventListener('click', vwSave);
    $('#v215VvDel').addEventListener('click', vwDelete);
    $('#v215VvStage').addEventListener('click', function (e) {
      if (e.target && e.target.id === 'v215VvImg') {
        VW.z = VW.z >= 3 ? 1 : VW.z + 1;
        applyZoom();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (!VW.open) return;
      if (e.key === 'Escape') closeViewer();
      else if (e.key === 'ArrowRight') vwStep(1);
      else if (e.key === 'ArrowLeft') vwStep(-1);
    });
  }

  function viewerList() {
    var list = VAULT.list.slice().sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    if (VAULT.cat !== 'all') list = list.filter(function (r) { return r.cat === VAULT.cat; });
    return list;
  }

  function openViewer(id) {
    ensureViewer();
    var list = viewerList();
    var rec = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) { rec = list[i]; break; }
    if (!rec) return;
    VW.open = true;
    VW.id = id;
    VW.z = 1;
    var v = $('#v215VViewer');
    v.classList.add('is-open');
    document.body.classList.add('sg5v215-lock');
    showViewerRec();
  }

  function showViewerRec() {
    var list = viewerList();
    var idx = 0;
    for (var i = 0; i < list.length; i++) if (list[i].id === VW.id) { idx = i; break; }
    var rec = list[idx];
    if (!rec) { closeViewer(); return; }
    if (VW.url) { try { URL.revokeObjectURL(VW.url); } catch (e) {} }
    VW.url = '';
    try { VW.url = URL.createObjectURL(rec.blob); } catch (e) {}
    $('#v215VvImg').src = VW.url || '';
    $('#v215VvName').textContent = rec.name || '서류 사진';
    $('#v215VvCat').textContent = catLabel(rec.cat) + ' · ' + ymd(new Date(rec.ts || Date.now())) + ' · ' + fmtBytes(rec.size);
    $('#v215VvCnt').textContent = (idx + 1) + ' / ' + list.length;
    $('#v215VvPrev').disabled = idx <= 0;
    $('#v215VvNext').disabled = idx >= list.length - 1;
    VW.z = 1;
    applyZoom();
  }

  function applyZoom() {
    var st = $('#v215VvStage');
    if (!st) return;
    st.classList.remove('z2', 'z3');
    if (VW.z === 2) st.classList.add('z2');
    else if (VW.z >= 3) st.classList.add('z3');
  }

  function vwStep(d) {
    var list = viewerList();
    var idx = -1;
    for (var i = 0; i < list.length; i++) if (list[i].id === VW.id) { idx = i; break; }
    var n = idx + d;
    if (n < 0 || n >= list.length) return;
    VW.id = list[n].id;
    showViewerRec();
    haptic('light');
  }

  function vwChangeCat() {
    ensureCatSheet();
    VAULT.pickMode = 'change';
    var sheet = $('#v215VCatSheet');
    var h3 = sheet.querySelector('h3');
    var p = sheet.querySelector('p');
    if (h3) h3.textContent = '분류 바꾸기';
    if (p) p.textContent = '이 사진의 분류를 골라 주세요.';
    sheet.classList.add('is-open');
  }

  function vwSave() {
    var rec = null;
    for (var i = 0; i < VAULT.list.length; i++) if (VAULT.list[i].id === VW.id) rec = VAULT.list[i];
    if (!rec || !VW.url) return;
    var a = document.createElement('a');
    a.href = VW.url;
    a.download = (catLabel(rec.cat) + '_' + rec.name + '.jpg').replace(/[\\/:*?"<>|]/g, '_');
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 1500);
    toast('사진 파일로 저장했습니다');
  }

  function vwDelete() {
    var rec = null;
    for (var i = 0; i < VAULT.list.length; i++) if (VAULT.list[i].id === VW.id) rec = VAULT.list[i];
    if (!rec) return;
    if (!window.confirm('이 서류 사진을 지울까요?\n기기에서 지워지며 되돌릴 수 없습니다.')) return;
    var list = viewerList();
    var idx = 0;
    for (var j = 0; j < list.length; j++) if (list[j].id === VW.id) idx = j;
    dbDel(rec.id).then(function () {
      toast('사진을 지웠습니다');
      return dbAll();
    }).then(function (rows) {
      VAULT.list = rows || [];
      var after = viewerList();
      if (!after.length) { closeViewer(); renderVault(); return; }
      VW.id = after[Math.min(idx, after.length - 1)].id;
      showViewerRec();
      renderVault();
    }).catch(function () { toast('사진을 지우지 못했습니다'); });
  }

  function closeViewer() {
    VW.open = false;
    var v = $('#v215VViewer');
    if (v) v.classList.remove('is-open');
    document.body.classList.remove('sg5v215-lock');
    if (VW.url) { try { URL.revokeObjectURL(VW.url); } catch (e) {} VW.url = ''; }
  }

  /* ── 백업(JSON) · 복원 ─────────────────────────────────────────────── */
  function blobToB64(b) {
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () { resolve(String(fr.result || '').split(',')[1] || ''); };
      fr.onerror = function () { reject(fr.error); };
      fr.readAsDataURL(b);
    });
  }
  function b64ToBlob(b64, mime) {
    try {
      var bin = atob(b64);
      var len = bin.length;
      var arr = new Uint8Array(len);
      for (var i = 0; i < len; i++) arr[i] = bin.charCodeAt(i);
      return new Blob([arr], { type: mime || 'image/jpeg' });
    } catch (e) { return null; }
  }

  function exportVault() {
    if (!VAULT.list.length) { toast('백업할 사진이 없습니다'); return; }
    toast('백업 파일을 만드는 중…');
    var rows = VAULT.list.slice().sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
    var items = [];
    var seq = Promise.resolve();
    rows.forEach(function (r) {
      seq = seq.then(function () {
        return blobToB64(r.blob).then(function (data) {
          items.push({ id: r.id, cat: r.cat, name: r.name, ts: r.ts, w: r.w, h: r.h, size: r.size, mime: r.mime || 'image/jpeg', data: data });
        });
      });
    });
    seq.then(function () {
      var payload = { app: 'seogeumsa5-guide', kind: 'doc-vault', v: 1, at: new Date().toISOString(), count: items.length, items: items };
      var blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = '서금사5_서류보관함_백업_' + ymd(new Date()).replace(/\./g, '-') + '.json';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 2500);
      toast(items.length + '장을 백업 파일로 저장했습니다');
    }).catch(function () { toast('백업 파일을 만들지 못했습니다'); });
  }

  function onImportFile(e) {
    var f = e.target && e.target.files ? e.target.files[0] : null;
    if (!f) return;
    var fr = new FileReader();
    fr.onload = function () {
      var data = null;
      try { data = JSON.parse(String(fr.result || '')); } catch (er) { toast('백업 파일을 읽지 못했습니다'); return; }
      if (!data || data.kind !== 'doc-vault' || !Array.isArray(data.items)) { toast('서류 보관함 백업 파일이 아닙니다'); return; }
      var ok = 0;
      var seq = Promise.resolve();
      data.items.forEach(function (it) {
        seq = seq.then(function () {
          var blob = b64ToBlob(it.data, it.mime);
          if (!blob) return;
          var rec = {
            id: it.id || ('v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)),
            cat: it.cat || 'id', name: it.name || '서류 사진', ts: it.ts || Date.now(),
            w: it.w || 0, h: it.h || 0, size: it.size || blob.size, mime: it.mime || 'image/jpeg',
            blob: blob, thumb: blob
          };
          return dbPut(rec).then(function () { ok++; });
        });
      });
      seq.then(function () {
        toast(ok + '장을 복원했습니다');
        loadVault();
      }).catch(function () { toast('복원하지 못했습니다'); });
    };
    fr.onerror = function () { toast('백업 파일을 읽지 못했습니다'); };
    fr.readAsText(f);
    try { e.target.value = ''; } catch (er) {}
  }

  /* ── 내 정보(마이페이지) · 로그인 창 연결 ─────────────────────────────── */
  function mpCardHtml() {
    return '<span class="v215-mp-ic"><svg class="ic" aria-hidden="true" focusable="false"><use href="#i-folder"></use></svg></span>' +
      '<span class="v215-mp-tx"><b>내 서류 사진 보관함</b><em><span id="v215MpCount">0</span>장 · 기기에만 저장</em></span>' +
      '<span class="v215-mp-go">열기 ›</span>';
  }

  function mountMypage() {
    var box = document.querySelector('#sg5MyPageModal .sg5-auth-box');
    if (box && !$('v215VaultCard')) {
      var card = document.createElement('button');
      card.type = 'button';
      card.id = 'v215VaultCard';
      card.className = 'v215-mp-card';
      card.innerHTML = mpCardHtml();
      card.addEventListener('click', openVault);
      var nb = $('v199NoteBody');
      if (nb && nb.parentNode) nb.parentNode.insertBefore(card, nb.nextSibling);
      else {
        var hd = box.querySelector('.sg5-auth-hd');
        if (hd && hd.nextSibling) box.insertBefore(card, hd.nextSibling);
        else box.appendChild(card);
      }
    }
    var authBox = document.querySelector('#sg5AuthModal .sg5-auth-box');
    if (authBox && !authBox.querySelector('.v215-auth-mini')) {
      var mini = document.createElement('button');
      mini.type = 'button';
      mini.className = 'v215-auth-mini';
      mini.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>' +
        '<span><b>내 서류 사진 보관함</b><em>등기부등본·통지서 · 기기에만 저장</em></span>';
      mini.addEventListener('click', function (e) {
        e.preventDefault();
        var am = $('#sg5AuthModal');
        if (am) am.classList.remove('is-open');
        openVault();
      });
      var anchor = authBox.querySelector('.v199-nb-mini');
      var hd = authBox.querySelector('.sg5-auth-hd');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(mini, anchor.nextSibling);
      else if (hd && hd.nextSibling) authBox.insertBefore(mini, hd.nextSibling);
      else authBox.insertBefore(mini, authBox.firstChild);
    }
    updateMpCount();
  }

  function updateMpCount() {
    var el = $('v215MpCount');
    if (el) el.textContent = String(VAULT.list.length || 0);
  }

  /* 홈 · 다음 관문 허브(#v184Hub)에 이행 추적 입구를 한 줄 더한다.
     #v184Hub 자체 클릭 핸들러가 [data-v184-go] 를 읽어 sg5JumpTo 로 보낸다. */
  function mountHomeEntry() {
    var hub = $('v184Hub');
    if (!hub || hub.querySelector('.v215-home-entry')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'v215-home-entry';
    b.setAttribute('data-v184-go', 'resolution');
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11l2 2 4-4"/><rect x="4" y="4" width="16" height="16" rx="3"/></svg>' +
      '<span><b>의결 이행 추적표</b><em>의결한 일이 지금 어디까지 왔나 · 5건</em></span><i>›</i>';
    var grid = hub.querySelector('.v184-hub-grid');
    if (grid && grid.parentNode) grid.parentNode.insertBefore(b, grid.nextSibling);
    else hub.appendChild(b);
  }

  function openVault() {    try {
      var mp = $('#sg5MyPageModal'); if (mp) mp.classList.remove('is-open');
      var am = $('#sg5AuthModal'); if (am) am.classList.remove('is-open');
      if (window.sg5JumpTo) window.sg5JumpTo('vault', { href: false, flash: false });
      setTimeout(function () { renderVault(); }, 220);
      haptic('light');
    } catch (e) {}
  }

  /* ═══════════════════════════════════════════════════════════════════════
     4. 실행
     ═══════════════════════════════════════════════════════════════════════ */
  function safe(name, fn) {
    try { fn(); } catch (e) {
      if (window.console && console.warn) console.warn('[v215] ' + name, e && e.message);
    }
  }

  function boot() {
    injectCss();
    safe('resolution', renderResolution);
    safe('vault', function () { if (ensureVault()) loadVault(); });
    safe('pdf', hookPdf);
    safe('mypage', mountMypage);
    safe('homeEntry', mountHomeEntry);
    safe('resClick', function () {
      var list = $('v215ResList');
      if (list) list.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('[data-res]') : null;
        if (!b) return;
        openResSrc(parseInt(b.getAttribute('data-res'), 10) || 0);
      });
    });
    [700, 1600, 3200, 6500].forEach(function (ms) {
      setTimeout(function () {
        safe('t-pdf', hookPdf);
        safe('t-mypage', mountMypage);
        safe('t-homeEntry', mountHomeEntry);
        safe('t-vault', function () { if (ensureVault()) loadVault(); });
      }, ms);
    });
    /* 마이페이지가 열릴 때마다 장수 갱신 */
    var mp = $('sg5MyPageModal');
    if (mp && window.MutationObserver) {
      new MutationObserver(function () {
        if (mp.classList.contains('is-open')) setTimeout(function () { safe('mp', mountMypage); updateMpCount(); }, 80);
      }).observe(mp, { attributes: true, attributeFilter: ['class'] });
    }
    window.__sg5v215ready = V;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 80); });
  } else {
    setTimeout(boot, 80);
  }

  window.SG5V215 = {
    version: V,
    openReader: openReader,
    closeReader: closeReader,
    openVault: openVault,
    resolution: { list: function () { return RES.slice(); }, open: openResSrc },
    vault: {
      refresh: loadVault,
      count: function () { return VAULT.list.length; },
      exportJson: exportVault
    }
  };
})();
