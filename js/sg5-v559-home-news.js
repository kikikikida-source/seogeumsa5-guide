/* ============================================================================
   v559 · 홈 '내 리포트' 자리 — 내 집 리포트 시트 (v562 개편 반영)
   ────────────────────────────────────────────────────────────────────────────
   v559(2026-12-31)는 홈 2열 D-7/4/8 카드 아래에 있던 큰 `MY 서금사5 · 내 집
   리포트`(#myReport)를 그 자리에서 빼고, 그 자리에 `오늘의 신문` 텍스트
   카드(#v559NewsCard)를 두었다.
   v562(2027-01-01 사용자 요청 "오늘의 신문이 이중으로 나오네. 밑에 이미지까지
   나오는 오늘의 신문을 위로 올리고 기존꺼는 삭제해줘")에서 이 파일이 하던
   `#v559NewsCard` 만들기·그리기는 **지운다**. 오늘의 신문은 아래 지면
   섹션(#v545SecNews · 썸네일·요약 29건) 하나만 남기고, v546 이 그 섹션을
   내 리포트 바로 아래로 올린다. 날짜·날씨·미세먼지 한 줄은 sg5-v562-home.js
   가 #v545SecNews 상단 서브줄로 합친다.
   ─ 남는 일 (그대로 유지) ────────────────────────────────────────────────────
     · 홈에서는 큰 내 집 리포트(#myReport)를 CSS 로 숨긴다.
     · `내 리포트 전체 ›`(data-v545-go="myReport") → sg5JumpTo('myReport') 를
       가로채 시트(#v545MySlot.v559-open)로 띄운다. DOM 은 옮기지 않는다
       (v504·v546 이 #myReport 를 수시로 제자리에 다시 끼워 넣기 때문).
       계산·내 조건 수정·카톡 공유·표 펼치기 전부 그대로 동작.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5V559n) return;
  window.__sg5V559n = 1;

  var D = document, W = window;

  function $(id) { return D.getElementById(id); }

  /* ── 스타일 ─────────────────────────────────────────────────────────── */
  var CSS = `
/* ① 홈에서 큰 내 집 리포트는 숨긴다 — 아래 시트(.v559-open) 안에서만 보인다 */
html:root[data-theme] body #pane-home #myReport{display:none !important;}
html:root[data-theme] body #pane-home #v545MySlot:not(.v559-open){display:none !important;}

/* ② 내 집 리포트 시트 — #v545MySlot 이 그대로 화면 아래 시트가 된다 */
html:root[data-theme] body #v545MySlot.v559-open{position:fixed !important;left:0;right:0;top:0;bottom:0;z-index:9600;display:flex !important;flex-direction:column;justify-content:flex-end;align-items:center;background:rgba(10,18,34,.46);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);}
#v545MySlot .v559ms-top{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;max-width:520px;min-height:52px;padding:4px 6px 0 18px;box-sizing:border-box;border-radius:22px 22px 0 0;background:var(--v545-card,#fff);}
#v545MySlot .v559ms-top b{font-size:17px;font-weight:900;letter-spacing:-.03em;color:var(--v545-ink,#1C1C1E);}
#v545MySlot .v559ms-x{width:44px;height:44px;padding:0;border:0;border-radius:50%;background:var(--v545-tile,#F4F5F7);color:var(--v545-dim,#636366);font-family:inherit;font-size:16px;font-weight:900;line-height:1;cursor:pointer;}
html:root[data-theme] body #v545MySlot.v559-open #myReport{display:block !important;width:100%;max-width:520px;max-height:calc(100vh - 96px);max-height:calc(100dvh - 96px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;margin:0 !important;border-radius:0 !important;border-left:0 !important;border-right:0 !important;border-bottom:0 !important;box-shadow:none !important;padding-bottom:calc(18px + env(safe-area-inset-bottom,0px)) !important;}
html.v559-noscroll,html.v559-noscroll body{overflow:hidden !important;}
/* #v545MySlot 은 #rvApp(z:1) 안이라, 시트를 연 동안에는 #rvApp 을 올려 하단 탭바(z:9000)·머리글 위에 시트가 온다 */
html.v559-noscroll #rvApp{z-index:9999 !important;}
`;

  function injectCss() {
    if ($('sg5V559nCss')) return;
    var st = D.createElement('style');
    st.id = 'sg5V559nCss';
    st.textContent = CSS;
    (D.head || D.documentElement).appendChild(st);
  }

  /* ── 내 집 리포트 시트 ─────────────────────────────────────────────── */
  function ensureBar() {
    var slot = $('v545MySlot');
    if (!slot) return null;
    var bar = slot.querySelector('.v559ms-top');
    if (!bar) {
      bar = D.createElement('div');
      bar.className = 'v559ms-top';
      bar.innerHTML = '<b>내 집 리포트</b><button type="button" class="v559ms-x" data-v559-myclose aria-label="내 집 리포트 닫기">✕</button>';
      slot.insertBefore(bar, slot.firstChild);
    } else if (slot.firstElementChild !== bar) {
      slot.insertBefore(bar, slot.firstChild);
    }
    return bar;
  }
  function isOpen() {
    var s = $('v545MySlot');
    return !!(s && s.classList.contains('v559-open'));
  }
  function openMy() {
    var slot = $('v545MySlot'), mr = $('myReport');
    if (!slot || !mr) return;
    var bar = ensureBar();
    if (mr.parentNode !== slot) slot.insertBefore(mr, bar ? bar.nextSibling : slot.firstChild);
    else if (bar && mr.previousElementSibling !== bar) slot.insertBefore(mr, bar.nextSibling);
    slot.classList.add('v559-open');
    D.documentElement.classList.add('v559-noscroll');
    slot.setAttribute('role', 'dialog');
    slot.setAttribute('aria-modal', 'true');
    slot.setAttribute('aria-label', '내 집 리포트');
    try { W.sg5Haptic && W.sg5Haptic('light'); } catch (e) {}
    var x = slot.querySelector('[data-v559-myclose]');
    if (x) { try { x.focus({ preventScroll: true }); } catch (e) {} }
  }
  function closeMy() {
    var slot = $('v545MySlot');
    if (!slot || !slot.classList.contains('v559-open')) return;
    slot.classList.remove('v559-open');
    slot.removeAttribute('role');
    slot.removeAttribute('aria-modal');
    slot.removeAttribute('aria-label');
    D.documentElement.classList.remove('v559-noscroll');
  }

  /* `내 리포트 전체 ›`(data-v545-go="myReport") → v546 goTarget → sg5JumpTo('myReport') 를
     가로채 시트를 연다. 내 집 리포트로 가는 모든 길(전체 메뉴 시트 포함)이 같은 문을 쓴다. */
  function hookJump() {
    if (typeof W.sg5JumpTo !== 'function') return;
    if (W.sg5JumpTo.__v559) return;
    var orig = W.sg5JumpTo;
    var wrapper = function (id, opts) {
      if (id === 'myReport' && $('myReport')) { openMy(); return false; }
      return orig.apply(this, arguments);
    };
    wrapper.__v559 = 1;
    W.sg5JumpTo = wrapper;
    try { if (W.rvJumpTo === orig) W.rvJumpTo = wrapper; } catch (e) {}
  }

  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-v559-myclose]')) { e.preventDefault(); closeMy(); return; }
    var slot = $('v545MySlot');
    if (slot && slot.classList.contains('v559-open') && t === slot) { closeMy(); return; }
    /* 시트 안에서 다른 계산기·섹션으로 가는 버튼을 누르면 시트를 먼저 닫는다 */
    if (slot && slot.classList.contains('v559-open') && t.closest('#myReport')) {
      var nav = t.closest('.myr-d-go,[data-go],[data-v545-go],a[href^="#"]');
      if (nav) closeMy();
    }
  }, false);

  D.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen()) closeMy();
  });
  W.addEventListener('popstate', function () { closeMy(); });
  W.addEventListener('hashchange', function () { closeMy(); });

  function tick() {
    injectCss();
    hookJump();
    if (isOpen()) ensureBar();
  }

  function start() {
    tick();
    [0, 80, 220, 500, 1000, 1800, 2800, 4200, 6200, 8800].forEach(function (ms) { setTimeout(tick, ms); });
    D.addEventListener('visibilitychange', function () { if (!D.hidden) tick(); });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
})();
