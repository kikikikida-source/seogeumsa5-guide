/* ═══════════════════════════════════════════════════════════════════════════
   v201 · 당겨서 새로고침(Pull-to-Refresh) + 헤더 타이틀 → 홈
   ───────────────────────────────────────────────────────────────────────────
   1) 당겨서 새로고침
      · 페이지 맨 위(window.scrollY <= 1)에서 아래로 당길 때만 동작
      · 상단 중앙에 흰색(다크 #1d242d) 원형 배지 + 블루 그라데이션 아크가
        당김 비율대로 내려오며 차오르고 회전한다. 임계치 76px에서 링이 닫히고
        짧은 진동과 함께 "놓으면 새로고침" 상태가 된다.
      · 놓으면 상단 새로고침 버튼(rvRefreshPage)과 같은 최신 강제 리로드
      · 막는 곳: 모달·바텀시트·지도·입력칸·가로 스냅 캐러셀(가로 방향으로
        움직이면 즉시 양보) — 오작동 방지
      · html/body overscroll-behavior-y: contain 으로 크롬 기본 PTR과 충돌 방지
   2) 헤더 왼쪽 '서금사5구역' 타이틀 = 홈 버튼
      · 다른 탭에 있으면 홈 탭으로 전환 + 맨 위로, 홈에서 스크롤 중이면 맨 위로
      · role=button · aria-label · Enter/Space · 햅틱 · 눌림 피드백
   ───────────────────────────────────────────────────────────────────────────
   · 기존 v200 기능(상단 새로고침 버튼·탭·모달·지도·뒤로가기)은 건드리지 않는다.
   · .rv-app 에 transform 을 주면 안쪽 fixed(하단 탭바)가 문서 기준으로 튀므로
     헤더와 main(#rvPanes)만 따로 움직이고, 손을 떼면 인라인 transform 을 지운다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v201) return;
  window.__sg5v201 = 1;
  var V = 'v201';

  var THRESHOLD = 76;     /* 임계치(px) — 72~80 사이 */
  var MAX_PULL = 140;     /* 더 당겨도 늘어나지 않는 손가락 거리 */
  var MAX_SHIFT = 58;     /* 내용이 내려가는 최대 거리(= 배지가 완전히 보이는 높이) */
  var ARC_LEN = 94.25;    /* r=15 원 둘레 (2π·15) */
  var BADGE_H = 46;
  var HIDDEN_Y = -52;     /* 배지가 완전히 숨는 위치 */

  function $(s, r) { try { return (r || document).querySelector(s); } catch (e) { return null; } }
  function reduceMotion() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  }
  function haptic(kind) {
    if (typeof window.sg5Haptic === 'function') { try { window.sg5Haptic(kind); return; } catch (e) {} }
    try { if (navigator.vibrate) navigator.vibrate(typeof kind === 'number' ? kind : 10); } catch (e) {}
  }
  function scrollTop() {
    return window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
  }
  function clamp(n, a, b) { return n < a ? a : (n > b ? b : n); }

  /* ═══════════════════════════════════════════════════════════════════════
     0. 스타일
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* 크롬·안드로이드 기본 당겨서 새로고침과 겹치지 않게 (스크롤은 그대로) */
    'html, body { overscroll-behavior-y: contain; }',

    '#sg5PtrBand{position:fixed;left:0;right:0;top:0;height:0;z-index:96;pointer-events:none;',
    'opacity:0;background:#ffffff;',
    'box-shadow:0 1px 0 rgba(2,132,199,.10),0 8px 18px -14px rgba(2,40,80,.35);}',
    ':root[data-theme="dark"] #sg5PtrBand{background:#0d1521;box-shadow:0 1px 0 rgba(120,170,220,.16),0 10px 22px -16px rgba(0,0,0,.9);}',

    '#sg5Ptr{position:fixed;left:50%;top:env(safe-area-inset-top,0px);z-index:97;',
    'width:' + BADGE_H + 'px;height:' + BADGE_H + 'px;margin-left:-' + (BADGE_H / 2) + 'px;',
    'transform:translate3d(0,' + HIDDEN_Y + 'px,0);opacity:0;pointer-events:none;',
    'transition:transform .3s cubic-bezier(.22,1,.36,1),opacity .2s ease;will-change:transform;}',
    '#sg5Ptr svg{display:block;width:26px;height:26px;overflow:visible;',
    'transition:transform .18s cubic-bezier(.22,1,.36,1);}',

    '#sg5PtrBadge{width:' + BADGE_H + 'px;height:' + BADGE_H + 'px;border-radius:50%;',
    'display:flex;align-items:center;justify-content:center;',
    'background:#ffffff;border:1px solid rgba(2,132,199,.14);',
    'box-shadow:0 6px 16px rgba(2,40,80,.16),0 1px 2px rgba(2,40,80,.08);',
    'transition:transform .2s cubic-bezier(.22,1,.36,1),box-shadow .2s ease;}',
    ':root[data-theme="dark"] #sg5PtrBadge{background:#1d242d;border-color:rgba(120,170,220,.22);',
    'box-shadow:0 8px 20px rgba(0,0,0,.55),0 1px 2px rgba(0,0,0,.5);}',

    '.sg5-ptr-track{fill:none;stroke:#e2ecf7;stroke-width:3.2;}',
    ':root[data-theme="dark"] .sg5-ptr-track{stroke:rgba(255,255,255,.15);}',
    '.sg5-ptr-arc{fill:none;stroke:url(#sg5PtrGrad);stroke-width:3.2;stroke-linecap:round;',
    'stroke-dasharray:' + ARC_LEN + ';stroke-dashoffset:' + ARC_LEN + ';',
    'transform:rotate(-90deg);transform-origin:22px 22px;}',

    '#sg5Ptr.is-armed #sg5PtrBadge{transform:scale(1.07);',
    'box-shadow:0 8px 22px rgba(2,132,199,.28),0 0 0 4px rgba(34,195,245,.14);}',
    ':root[data-theme="dark"] #sg5Ptr.is-armed #sg5PtrBadge{box-shadow:0 10px 24px rgba(0,0,0,.6),0 0 0 4px rgba(34,195,245,.2);}',

    '#sg5Ptr.is-refreshing .sg5-ptr-svg{animation:sg5PtrSpin .78s linear infinite;}',
    '#sg5Ptr.is-refreshing svg{transition:none;}',
    '@keyframes sg5PtrSpin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}',

    /* 헤더·빠른 메뉴·인기 바·검색·본문을 한꺼번에 내린다
       (하단 탭바는 fixed 라 제외 — .rv-app 자체를 변형하면 탭바가 문서 끝으로 튄다) */
    'body.sg5-ptr-shift #rvApp > .rv-header,',
    'body.sg5-ptr-shift #rvApp > .an-quick,',
    'body.sg5-ptr-shift #rvApp > .sg5-rank-bar,',
    'body.sg5-ptr-shift #rvApp > .ph-search,',
    'body.sg5-ptr-shift #rvApp > .rv-panes{',
    'transform:translate3d(0,var(--sg5-ptr-y,0px),0);',
    'transition:transform .3s cubic-bezier(.22,1,.36,1);}',

    /* 당기는 동안에는 복귀 트랜지션이 끼어들지 않게 */
    'body.sg5-ptr-drag #rvApp > *,body.sg5-ptr-drag #sg5Ptr{transition:none !important;}',

    /* 헤더 타이틀 = 홈 버튼 */
    '#sg5HomeTitle{cursor:pointer;-webkit-tap-highlight-color:transparent;',
    '-webkit-user-select:none;user-select:none;transition:opacity .15s ease;}',
    '#sg5HomeTitle:active,#sg5HomeTitle.is-pressed{opacity:.5;}',
    '#sg5HomeTitle:focus-visible{outline:2px solid rgba(14,165,233,.9);outline-offset:3px;border-radius:6px;}',

    '@media (prefers-reduced-motion: reduce){',
    '#sg5Ptr,#sg5Ptr svg,#sg5PtrBadge{transition:none !important;}',
    '#sg5Ptr.is-refreshing .sg5-ptr-svg{animation-duration:1.6s;}}'
  ].join('\n');

  var styleEl = document.getElementById('sg5PtrCss');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'sg5PtrCss';
    styleEl.textContent = CSS;
    (document.head || document.documentElement).appendChild(styleEl);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     1. 표시 요소 (흰 띠 + 원형 배지 + 블루 그라데이션 아크)
     ═══════════════════════════════════════════════════════════════════════ */
  var band = document.getElementById('sg5PtrBand');
  var ptr = document.getElementById('sg5Ptr');
  if (!band) { band = document.createElement('div'); band.id = 'sg5PtrBand'; band.setAttribute('aria-hidden', 'true'); document.body.appendChild(band); }
  if (!ptr) {
    ptr = document.createElement('div');
    ptr.id = 'sg5Ptr';
    ptr.setAttribute('aria-hidden', 'true');
    ptr.innerHTML =
      '<div id="sg5PtrBadge">'
      + '<svg class="sg5-ptr-svg" viewBox="0 0 44 44" aria-hidden="true" focusable="false">'
      + '<defs><linearGradient id="sg5PtrGrad" x1="0" y1="0" x2="1" y2="1">'
      + '<stop offset="0%" stop-color="#3DDCF5"/><stop offset="52%" stop-color="#0EA5E9"/><stop offset="100%" stop-color="#0284C7"/>'
      + '</linearGradient></defs>'
      + '<circle class="sg5-ptr-track" cx="22" cy="22" r="15"/>'
      + '<circle class="sg5-ptr-arc" id="sg5PtrArc" cx="22" cy="22" r="15"/>'
      + '</svg></div>';
    document.body.appendChild(ptr);
  }
  var svgEl = ptr.querySelector('svg');
  var arcEl = ptr.querySelector('.sg5-ptr-arc');
  var rvApp = null;

  function appRoot() {
    if (!rvApp) rvApp = document.getElementById('rvApp') || $('.rv-app');
    return rvApp;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     2. 그리기
     ═══════════════════════════════════════════════════════════════════════ */
  var G = { d: 0, armed: false, dragging: false, refreshing: false };
  var targetTimer = 0;

  function setShift(px) {
    var a = appRoot();
    if (!a) return;
    a.style.setProperty('--sg5-ptr-y', px.toFixed(1) + 'px');
  }

  function shiftOn() { document.body.classList.add('sg5-ptr-shift'); }

  function shiftOff() {
    document.body.classList.remove('sg5-ptr-shift');
    var a = appRoot();
    if (a) a.style.removeProperty('--sg5-ptr-y');
  }

  function render() {
    var d = G.d;
    var p = clamp(d / THRESHOLD, 0, 1);
    var shift = Math.min(d * 0.95, MAX_SHIFT);
    /* 배지는 흰 띠보다 조금 빠르게 내려와, 조금만 당겨도 온전한 원이 보이게 한다 */
    var badgeY = Math.min(HIDDEN_Y + d * 1.55, 8);

    band.style.height = shift.toFixed(1) + 'px';
    band.style.opacity = shift > 1.5 ? '1' : '0';

    ptr.style.transform = 'translate3d(0,' + badgeY.toFixed(1) + 'px,0)';
    ptr.style.opacity = String(clamp(0.18 + p * 2.6, 0, 1));
    arcEl.style.strokeDashoffset = (ARC_LEN * (1 - p)).toFixed(2);
    svgEl.style.transform = 'rotate(' + (p * 200).toFixed(1) + 'deg)';
    setShift(shift);

    if (p >= 1 && !G.armed) {
      G.armed = true;
      ptr.classList.add('is-armed');
      haptic('tab');                     /* 임계치 도달 — 짧은 진동 */
    } else if (p < 0.98 && G.armed) {
      G.armed = false;
      ptr.classList.remove('is-armed');
    }
  }

  function clearTransforms() {
    if (G.dragging) return;
    setShift(0);
    /* 복귀 애니메이션이 끝난 뒤 transform 을 완전히 없앤다
       (남겨 두면 fixed 자식의 기준 상자가 바뀐다) */
    clearTimeout(targetTimer);
    targetTimer = setTimeout(function () {
      if (G.dragging) return;
      shiftOff();
    }, 380);
  }

  function snapBack() {
    G.dragging = false;
    G.d = 0;
    G.armed = false;
    document.body.classList.remove('sg5-ptr-drag');
    ptr.classList.remove('is-armed');
    ptr.style.transform = 'translate3d(0,' + HIDDEN_Y + 'px,0)';
    ptr.style.opacity = '0';
    band.style.height = '0px';
    band.style.opacity = '0';
    arcEl.style.strokeDashoffset = ARC_LEN;
    svgEl.style.transform = 'rotate(0deg)';
    clearTransforms();
  }

  /* ═══════════════════════════════════════════════════════════════════════
     3. 새로고침 — 상단 새로고침 버튼과 같은 최신 강제 리로드
     ═══════════════════════════════════════════════════════════════════════ */
  function doRefresh() {
    G.dragging = false;
    G.refreshing = true;
    document.body.classList.remove('sg5-ptr-drag');
    ptr.classList.remove('is-armed');
    ptr.classList.add('is-refreshing');

    ptr.style.transform = 'translate3d(0,' + (HIDDEN_Y + MAX_SHIFT) + 'px,0)';
    ptr.style.opacity = '1';
    band.style.height = MAX_SHIFT + 'px';
    band.style.opacity = '1';
    svgEl.style.transform = '';
    arcEl.style.strokeDashoffset = (ARC_LEN * 0.72).toFixed(2);
    setShift(MAX_SHIFT);
    haptic('save');

    setTimeout(function () {
      /* 새 서비스워커가 있으면 먼저 확인하고, 화면은 상단 새로고침 버튼과 같게 */
      try {
        if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
          navigator.serviceWorker.getRegistration().then(function (r) { if (r && r.update) r.update(); })['catch'](function () {});
        }
      } catch (e) {}
      if (typeof window.rvRefreshPage === 'function') {
        try { window.rvRefreshPage(); return; } catch (e) {}
      }
      try {
        if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
          navigator.serviceWorker.controller.postMessage({ type: 'SKIP_WAITING' });
        }
      } catch (e) {}
      setTimeout(function () { location.reload(); }, 300);
    }, 280);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     4. 막아야 하는 상황
     ═══════════════════════════════════════════════════════════════════════ */
  function visible(el) {
    if (!el || !el.getClientRects) return false;
    if (el.hasAttribute('hidden')) return false;
    try {
      var cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
    } catch (e) { return false; }
    return el.getClientRects().length > 0;
  }

  var OVERLAY_SEL = [
    '[role="dialog"][aria-modal="true"]',
    '.news-modal-backdrop.open', '.pdf-modal-backdrop.open',
    '.sg5-rank-modal.open', '.sg5-qe-modal.is-open', '.sg5is-modal.open',
    '.sg5v-modal.is-open', '.att-modal.open', '.att-zoom.open',
    '.arc-modal-backdrop.open', '.pwa-modal.open', '.sg5-auth-backdrop.is-open',
    '.mye-cap-modal.open', '.sens-modal-bd.open', '.ai-chat-modal.open',
    '.sky-sheet:not([hidden])', '.jb-sheet:not([hidden])', '.rv-sheet:not([hidden])',
    '#lightbox.open', '.sg5-zoom-modal.open', '#sg5DirZoomModal.open',
    '#v200NotifySheet', '.cmt-photo-modal.open'
  ].join(',');

  function overlayOpen() {
    var b = document.body;
    if (b.classList.contains('ap-sheet-open') || b.classList.contains('rv-sheet-open')) return true;
    if (window.SG5Nav && typeof window.SG5Nav.isOpen === 'function') {
      try { if (window.SG5Nav.isOpen()) return true; } catch (e) {}
    }
    var list;
    try { list = document.querySelectorAll(OVERLAY_SEL); } catch (e) { return false; }
    for (var i = 0; i < list.length; i++) { if (visible(list[i])) return true; }
    return false;
  }

  function blockedTarget(t) {
    if (!t || !t.closest) return true;
    if (t.closest('#sg5Ptr,#sg5PtrBand')) return true;
    /* 입력·편집 중에는 절대 가로채지 않는다 */
    if (t.closest('input,textarea,select,[contenteditable=""],[contenteditable="true"],[contenteditable="plaintext-only"]')) return true;
    /* 지도는 드래그가 곧 조작 */
    if (t.closest('.leaflet-container,.leaflet-pane,.leaflet-control,#bxMap,#rgMap,#sg5OfficeMap,[class*="um-map"],[data-sg5-ptr="off"],.no-ptr')) return true;
    return false;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     5. 터치 제스처 (모바일 웹 + 전용 앱 WebView)
     ═══════════════════════════════════════════════════════════════════════ */
  var st = null;   /* 진행 중인 제스처 */

  function cancelGesture(snap) {
    st = null;
    if (!G.dragging) return;
    if (snap === false) { G.dragging = false; document.body.classList.remove('sg5-ptr-drag'); return; }
    snapBack();
  }

  document.addEventListener('touchstart', function (e) {
    if (G.refreshing) return;
    st = null;
    if (!e.touches || e.touches.length !== 1) return;
    if (scrollTop() > 1) return;
    if (overlayOpen()) return;
    if (blockedTarget(e.target)) return;
    var t = e.touches[0];
    st = { x0: t.clientX, y0: t.clientY, axis: '', d: 0 };
  }, { passive: true });

  document.addEventListener('touchmove', function (e) {
    if (!st || G.refreshing) return;
    if (!e.touches || e.touches.length !== 1) { cancelGesture(); return; }
    var t = e.touches[0];
    var dx = t.clientX - st.x0;
    var dy = t.clientY - st.y0;

    /* 방향을 먼저 확정한다 — 가로로 넘기면 캐러셀·지도에 양보하고 손을 뗀다 */
    if (!st.axis) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dx) > Math.abs(dy)) { st.axis = 'x'; st = null; return; }
      if (dy <= 0) { st = null; return; }
      st.axis = 'y';
      if (G.refreshing) { st = null; return; }
      G.dragging = true;
      shiftOn();
      document.body.classList.add('sg5-ptr-drag');
    }
    if (st.axis !== 'y') return;

    /* 도중에 모달이 열리거나 위로 스크롤되면 즉시 취소 */
    if (scrollTop() > 1 || overlayOpen()) { cancelGesture(); return; }

    if (dy <= 0) {                       /* 다시 위로 밀면 원위치 */
      if (G.d === 0) return;
      G.d = 0;
      e.preventDefault();
      render();
      return;
    }

    e.preventDefault();                   /* 브라우저 스크롤·기본 PTR 차단 */
    var d = Math.min(dy, MAX_PULL);
    if (Math.abs(d - G.d) < 0.5) return;
    G.d = d;
    render();
  }, { passive: false });

  document.addEventListener('touchend', function () {
    if (!st) return;
    var y = st.axis === 'y';
    var d = G.d;
    st = null;
    if (!y) return;
    if (G.refreshing) return;
    if (d >= THRESHOLD) doRefresh();
    else snapBack();
  }, { passive: true });

  document.addEventListener('touchcancel', function () {
    if (!st) return;
    st = null;
    if (G.dragging && !G.refreshing) snapBack();
  }, { passive: true });

  /* 혹시 남아 있는 인라인 transform 청소 (안전장치) */
  window.addEventListener('pagehide', function () {
    G.dragging = false;
    document.body.classList.remove('sg5-ptr-drag');
    shiftOff();
  });
  window.addEventListener('pageshow', function () {
    if (G.refreshing) return;
    G.dragging = false; G.d = 0; G.armed = false; G.refreshing = false;
    document.body.classList.remove('sg5-ptr-drag');
    ptr.classList.remove('is-refreshing', 'is-armed');
    ptr.style.transform = 'translate3d(0,' + HIDDEN_Y + 'px,0)';
    ptr.style.opacity = '0';
    band.style.height = '0px'; band.style.opacity = '0';
    shiftOff();
  });

  /* 지금 상태를 밖에서 확인할 수 있게 (검증·디버그용) */
  window.sg5Ptr = {
    version: V,
    threshold: THRESHOLD,
    state: function () { return { d: G.d, armed: G.armed, dragging: G.dragging, refreshing: G.refreshing }; },
    /* 자동 검증에서 손가락 없이 같은 경로를 태울 때 */
    simulate: function (dist) {
      if (!st) st = { x0: 0, y0: 0, axis: 'y', d: 0 };
      G.dragging = true;
      shiftOn();
      document.body.classList.add('sg5-ptr-drag');
      G.d = Math.min(Math.max(dist, 0), MAX_PULL);
      render();
    },
    release: function () {
      var d = G.d;
      st = null;
      if (d >= THRESHOLD) doRefresh(); else snapBack();
    }
  };

  /* ═══════════════════════════════════════════════════════════════════════
     6. 헤더 왼쪽 '서금사5구역' = 홈 버튼
        · 다른 탭 → 홈 탭 + 맨 위 / 홈에서 스크롤 중 → 맨 위
        · 바로 아래 '로그인 / 서금둥이' 배지(#sg5AuthTopBtn)는 건드리지 않는다
     ═══════════════════════════════════════════════════════════════════════ */
  function goHome(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (e && e.stopPropagation) e.stopPropagation();
    haptic('tab');
    var cur = document.body.getAttribute('data-rv-tab') || 'home';
    if (cur !== 'home' && typeof window.rvShowTab === 'function') {
      window.rvShowTab('home', { scroll: true });
    } else if (scrollTop() > 0) {
      try {
        window.scrollTo({ top: 0, left: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
      } catch (err) { window.scrollTo(0, 0); }
    }
  }
  window.sg5GoHome = goHome;

  function initHomeTitle() {
    var h1 = document.getElementById('sg5HomeTitle') || $('header .an-title');
    if (!h1 || h1.__sg5home) return;
    h1.__sg5home = 1;
    var old = h1.getAttribute('onclick');
    if (old) h1.removeAttribute('onclick');
    h1.setAttribute('role', 'button');
    h1.setAttribute('tabindex', '0');
    h1.setAttribute('aria-label', '홈으로 이동');
    h1.setAttribute('title', '홈으로 이동');
    h1.addEventListener('click', goHome);
    /* 엔터 · 스페이스 (role=button) */
    h1.addEventListener('keydown', function (ev) {
      var k = ev.key || '';
      if (k === 'Enter' || k === ' ' || k === 'Spacebar' || ev.keyCode === 13 || ev.keyCode === 32) goHome(ev);
    });
    /* 모바일에서 :active 가 확실히 보이도록 */
    h1.addEventListener('touchstart', function () { h1.classList.add('is-pressed'); }, { passive: true });
    ['touchend', 'touchcancel'].forEach(function (ev) {
      h1.addEventListener(ev, function () { h1.classList.remove('is-pressed'); }, { passive: true });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { initHomeTitle(); appRoot(); });
  } else {
    initHomeTitle();
    appRoot();
  }
})();
