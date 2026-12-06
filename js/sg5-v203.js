/* ═══════════════════════════════════════════════════════════════════════════
   v203 · 당겨서 새로고침 — 120Hz 초경량 오버레이(배지 1개) + 헤더 타이틀 → 홈
   ───────────────────────────────────────────────────────────────────────────
   v202 대비 바뀐 것 (사용자 피드백 "아직 뻑뻑한데 120hz 적용되도록 해줄 수 있어?")
   1) 본문 DOM 을 더 이상 움직이지 않는다 (뻑뻑함의 원인 제거)
      · v202: #rvApp > .rv-panes 안의 4.5MB DOM(5개 탭·카드·지도·그림자·블러)을
              매 프레임 translate3d + will-change:transform 으로 밀었다
              → 모바일 WebView 가 대형 텍스처를 매 프레임 다시 합성하며 프레임이 끊겼다
      · v203: 본문 변위 0px. `sg5-ptr-shift` · `--sg5-ptr-y` · `#sg5PtrBand` 전부 삭제.
              화면에서 움직이는 것은 46×46px 배지 1개뿐 → GPU 가 작은 레이어 하나만
              합성하므로 안드로이드 120Hz 기기에서 120fps 풀프레임으로 미끄러진다.
   2) 가볍고 경쾌한 손가락 추종
      · softStart(첫 8px 감쇄) 제거 → 세로 판정(4px) 직후부터 거의 1:1(초반 1.2배)로 따라온다
      · y = -54 + 138 * (1 - exp(-eff / 115))  → 최대 하강 top+84px 점근 곡선
        (eff 0 → -54 숨김, 30 → 21.4px, 64(임계) → 4.9px, 120 → 35.4px, 300 → 73.8px)
      · 임계치 64px(가벼운 당김), 도달 시 햅틱 + scale(1.08) + 파란 링 완성
      · 놓으면 top+20px 에 머물며 스피너 회전 → rvRefreshPage()
      · 미달 시 .28s cubic-bezier(.22,1,.36,1) 로 경쾌하게 위로 사라짐
   3) 드래그 중 전역 스타일 재계산도 없앤다
      · v202 는 드래그 시작마다 body 클래스(sg5-ptr-drag/shift)를 붙여 4.5MB 트리의
        스타일을 다시 계산했다. v203 은 배지 자신의 클래스만 바꾼다(body 클래스 무변경).
      · touchmove 는 좌표만 저장, DOM 반영은 requestAnimationFrame 1프레임 1회
   4) 안전장치·기능 100% 유지
      · 모달·바텀시트·지도·입력칸·가로 스냅 캐러셀·중간 스크롤 차단 그대로
      · 헤더 왼쪽 '서금사5구역' 타이틀 = 홈 버튼(role/aria/Enter/Space/햅틱) 그대로
      · 놓으면 상단 새로고침 버튼(rvRefreshPage)과 같은 최신 강제 리로드
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v203) return;
  window.__sg5v203 = 1;
  var V = 'v203';

  var THRESHOLD = 64;      /* 임계치(px) — 손가락 이동량 기준, 가벼운 당김으로 도달 */
  var BADGE = 46;          /* 배지 지름 */
  var HIDE = 54;           /* 숨김 위치(위로 -54px → 화면 밖, 위 여백 8px) */
  var MAX_TRAVEL = 138;    /* 배지 최대 이동량 → 최대 하강 = -54 + 138 = top+84px */
  var CURVE_K = 115;       /* 점근 곡선 계수 */
  var MAX_PULL = 520;      /* 손가락 이동량 안전 상한(사실상 곡선이 먼저 포화) */
  var SETTLE = 20;         /* 놓았을 때 머무는 위치(top + 20px) */
  var ARC_LEN = 94.25;     /* r=15 원 둘레 (2π·15) */
  var MAX_Y = -HIDE + MAX_TRAVEL;   /* = 84px */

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

  /* 배지가 내려오는 위치 — 손가락 이동량에 거의 1:1(초반 1.2배)로 따라오다
     top+84px 에서 부드럽게 포화된다. softStart 없음 = 뻑뻑한 첫 구간 없음 */
  function travel(eff) {
    if (!(eff > 0)) return 0;
    return MAX_TRAVEL * (1 - Math.exp(-eff / CURVE_K));
  }
  function posFor(eff) { return -HIDE + travel(eff); }

  /* ═══════════════════════════════════════════════════════════════════════
     0. 스타일 — 고정 요소 1개. 본문에는 아무 규칙도 걸지 않는다
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* 크롬·안드로이드 기본 당겨서 새로고침과 겹치지 않게 (스크롤은 그대로) */
    'html, body { overscroll-behavior-y: contain; }',

    '#sg5Ptr{position:fixed;left:50%;top:env(safe-area-inset-top,0px);z-index:97;',
    'width:' + BADGE + 'px;height:' + BADGE + 'px;margin-left:-' + (BADGE / 2) + 'px;',
    'transform:translate3d(0,' + (-HIDE) + 'px,0);opacity:0;pointer-events:none;',
    'transition:transform .28s cubic-bezier(.22,1,.36,1),opacity .18s ease-out;',
    'will-change:transform;contain:layout style paint;backface-visibility:hidden;}',

    /* svg 는 트랜지션 없이 당김 비율에 정확히 붙는다(손가락에 1:1) */
    '#sg5Ptr svg{display:block;width:26px;height:26px;overflow:visible;transition:none;}',

    '#sg5PtrBadge{width:' + BADGE + 'px;height:' + BADGE + 'px;border-radius:50%;',
    'display:flex;align-items:center;justify-content:center;',
    'background:#ffffff;border:1px solid rgba(2,132,199,.14);',
    'box-shadow:0 6px 16px rgba(2,40,80,.16),0 1px 2px rgba(2,40,80,.08);',
    'transition:transform .18s cubic-bezier(.22,1,.36,1),box-shadow .18s ease;}',
    ':root[data-theme="dark"] #sg5PtrBadge{background:#232C38;border-color:rgba(125,180,235,.34);',
    'box-shadow:0 8px 20px rgba(0,0,0,.55),0 1px 2px rgba(0,0,0,.5);}',

    '.sg5-ptr-track{fill:none;stroke:#e2ecf7;stroke-width:3.2;}',
    ':root[data-theme="dark"] .sg5-ptr-track{stroke:rgba(255,255,255,.15);}',
    '.sg5-ptr-arc{fill:none;stroke:url(#sg5PtrGrad);stroke-width:3.2;stroke-linecap:round;',
    'stroke-dasharray:' + ARC_LEN + ';stroke-dashoffset:' + ARC_LEN + ';',
    'transform:rotate(-90deg);transform-origin:22px 22px;}',

    /* 임계치 도달 — 배지가 살짝 커지고 파란 링이 부드럽게 번진다 */
    '#sg5Ptr.is-armed #sg5PtrBadge{transform:scale(1.08);',
    'box-shadow:0 8px 22px rgba(2,132,199,.28),0 0 0 4px rgba(34,195,245,.14);}',
    ':root[data-theme="dark"] #sg5Ptr.is-armed #sg5PtrBadge{box-shadow:0 10px 24px rgba(0,0,0,.6),0 0 0 4px rgba(34,195,245,.2);}',

    '#sg5Ptr.is-refreshing #sg5PtrBadge .sg5-ptr-svg{animation:sg5PtrSpin .78s linear infinite;}',
    '@keyframes sg5PtrSpin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}',

    /* 당기는 동안: 복귀 트랜지션 제거 → 손가락에 0ms 지연 (배지에만 적용, body 무변경) */
    '#sg5Ptr.is-drag{transition:none !important;}',

    /* 헤더 타이틀 = 홈 버튼 */
    '#sg5HomeTitle{cursor:pointer;-webkit-tap-highlight-color:transparent;',
    '-webkit-user-select:none;user-select:none;transition:opacity .15s ease;}',
    '#sg5HomeTitle:active,#sg5HomeTitle.is-pressed{opacity:.5;}',
    '#sg5HomeTitle:focus-visible{outline:2px solid rgba(14,165,233,.9);outline-offset:3px;border-radius:6px;}',

    '@media (prefers-reduced-motion: reduce){',
    '#sg5Ptr,#sg5PtrBadge{transition-duration:.01ms !important;}',
    '#sg5Ptr.is-refreshing #sg5PtrBadge .sg5-ptr-svg{animation-duration:1.6s;}}'
  ].join('\n');

  var styleEl = document.getElementById('sg5PtrCss');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'sg5PtrCss';
    (document.head || document.documentElement).appendChild(styleEl);
  }
  styleEl.textContent = CSS;

  /* ═══════════════════════════════════════════════════════════════════════
     1. 표시 요소 — 원형 배지 1개 + 블루 그라데이션 아크
        (v202 의 흰 띠 #sg5PtrBand 와 본문 변위는 남아 있다면 청소한다)
     ═══════════════════════════════════════════════════════════════════════ */
  var oldBand = document.getElementById('sg5PtrBand');
  if (oldBand && oldBand.parentNode) oldBand.parentNode.removeChild(oldBand);
  try {
    document.body.classList.remove('sg5-ptr-shift', 'sg5-ptr-drag');
    var app0 = document.getElementById('rvApp');
    if (app0) app0.style.removeProperty('--sg5-ptr-y');
  } catch (e) {}

  var ptr = document.getElementById('sg5Ptr');
  if (!ptr) {
    ptr = document.createElement('div');
    ptr.id = 'sg5Ptr';
    ptr.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ptr);
  }
  /* v202 에서 쓰던 내부 구조와 같게 유지(다크 테마·아크 재사용) */
  ptr.innerHTML =
    '<div id="sg5PtrBadge">'
    + '<svg class="sg5-ptr-svg" viewBox="0 0 44 44" aria-hidden="true" focusable="false">'
    + '<defs><linearGradient id="sg5PtrGrad" x1="0" y1="0" x2="1" y2="1">'
    + '<stop offset="0%" stop-color="#3DDCF5"/><stop offset="52%" stop-color="#0EA5E9"/><stop offset="100%" stop-color="#0284C7"/>'
    + '</linearGradient></defs>'
    + '<circle class="sg5-ptr-track" cx="22" cy="22" r="15"/>'
    + '<circle class="sg5-ptr-arc" id="sg5PtrArc" cx="22" cy="22" r="15"/>'
    + '</svg></div>';
  var svgEl = ptr.querySelector('svg');
  var arcEl = ptr.querySelector('.sg5-ptr-arc');

  /* ═══════════════════════════════════════════════════════════════════════
     2. 그리기 — 좌표는 touchmove 에서 저장만, DOM 반영은 rAF 1프레임 1회
        · 건드리는 것은 #sg5Ptr 의 transform/opacity + svg 회전/아크뿐
     ═══════════════════════════════════════════════════════════════════════ */
  var G = { d: 0, armed: false, dragging: false, refreshing: false };
  var rafId = 0, refreshTimer = 0;

  function paint(d) {
    var eff = d > 0 ? d : 0;
    var p = clamp(eff / THRESHOLD, 0, 1);
    var s = p * p * (3 - 2 * p);                    /* 링 채움은 살짝 부드럽게(smoothstep) */

    ptr.style.transform = 'translate3d(0,' + posFor(eff).toFixed(1) + 'px,0)';
    arcEl.style.strokeDashoffset = (ARC_LEN * (1 - s)).toFixed(2);
    svgEl.style.transform = 'rotate(' + (p * 180).toFixed(1) + 'deg)';

    if (p >= 1 && !G.armed) {
      G.armed = true;
      ptr.classList.add('is-armed');
      haptic('tab');                     /* 임계치 도달 — 짧은 진동 */
    } else if (p < 0.97 && G.armed) {
      G.armed = false;
      ptr.classList.remove('is-armed');
    }
  }

  function schedule() {
    if (rafId) return;
    rafId = requestAnimationFrame(function () {
      rafId = 0;
      paint(G.d);
    });
  }

  function cancelFrame() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
  }

  function hideBadge() {
    ptr.style.transform = 'translate3d(0,' + (-HIDE) + 'px,0)';
    ptr.style.opacity = '0';
  }

  function snapBack() {
    G.dragging = false;
    G.d = 0;
    G.armed = false;
    cancelFrame();
    ptr.classList.remove('is-drag');          /* 여기서부터 복귀 트랜지션이 산다 */
    ptr.classList.remove('is-armed');
    /* 목표값만 되돌린다 → .28s cubic-bezier(.22,1,.36,1) 로 경쾌하게 위로 사라진다 */
    hideBadge();
    arcEl.style.strokeDashoffset = ARC_LEN;
    svgEl.style.transform = 'rotate(0deg)';
  }

  /* ═══════════════════════════════════════════════════════════════════════
     3. 새로고침 — 상단 새로고침 버튼과 같은 최신 강제 리로드
     ═══════════════════════════════════════════════════════════════════════ */
  function doRefresh() {
    G.dragging = false;
    G.refreshing = true;
    G.d = THRESHOLD;
    G.armed = false;
    cancelFrame();
    clearTimeout(refreshTimer);
    ptr.classList.remove('is-drag');
    ptr.classList.remove('is-armed');

    /* 배지는 상단 잘 보이는 위치(top+20px)로 안착 — 링은 닫힌 채 */
    ptr.style.transform = 'translate3d(0,' + SETTLE + 'px,0)';
    ptr.style.opacity = '1';
    arcEl.style.strokeDashoffset = '0';
    svgEl.style.transform = 'rotate(0deg)';
    haptic('save');

    /* 안착(.28s) 뒤 스피너가 돌면서 넘어간다 */
    refreshTimer = setTimeout(function () {
      ptr.classList.add('is-refreshing');
      arcEl.style.strokeDashoffset = (ARC_LEN * 0.72).toFixed(2);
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
    }, 320);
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

  /* 제스처 시작 때 한 번만 부른다(터치 이동마다 querySelectorAll 하면 그게 더 무겁다) */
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

  /* 이동 중에는 body 클래스만 싸게 본다(모달이 도중에 열린 경우) */
  function sheetOpenQuick() {
    var c = document.body.classList;
    return c.contains('ap-sheet-open') || c.contains('rv-sheet-open');
  }

  function blockedTarget(t) {
    if (!t || !t.closest) return true;
    if (t.closest('#sg5Ptr')) return true;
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

  function cancelGesture() {
    st = null;
    if (!G.dragging) return;
    snapBack();
  }

  document.addEventListener('touchstart', function (e) {
    if (G.refreshing) return;
    st = null;
    if (!e.touches || e.touches.length !== 1) return;
    if (scrollTop() > 1) return;
    if (blockedTarget(e.target)) return;
    if (overlayOpen()) return;
    var t = e.touches[0];
    st = { x0: t.clientX, y0: t.clientY, axis: '', d: 0 };
  }, { passive: true });

  document.addEventListener('touchmove', function (e) {
    if (!st || G.refreshing) return;
    if (!e.touches || e.touches.length !== 1) { cancelGesture(); return; }
    var t = e.touches[0];
    var dx = t.clientX - st.x0;
    var dy = t.clientY - st.y0;

    /* 방향을 4px에서 확정 — 가로로 넘기면 캐러셀·지도에 양보하고 손을 뗀다.
       세로로 내리면 그 지점(데드존 없이)부터 바로 손가락을 따라온다 */
    if (!st.axis) {
      if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
      if (Math.abs(dx) > Math.abs(dy)) { st = null; return; }
      if (dy <= 0) { st = null; return; }
      st.axis = 'y';
      ptr.classList.add('is-drag');       /* 이 배지만 트랜지션 차단 */
      ptr.style.opacity = '1';            /* 화면 밖에서 잘려 올라오므로 페이드 없이 1회만 */
      G.dragging = true;
      G.d = 0;
    }
    if (st.axis !== 'y') return;

    /* 도중에 모달이 열리거나 위로 스크롤되면 즉시 취소 */
    if (scrollTop() > 1 || sheetOpenQuick()) { cancelGesture(); return; }

    /* 브라우저가 이미 스크롤을 가져간 순간(취소 불가 이동)에는 싸우지 않고 양보한다 */
    if (e.cancelable === false) { cancelGesture(); return; }

    if (dy <= 0) {                       /* 다시 위로 밀면 원위치 */
      if (G.d === 0) return;
      G.d = 0;
      e.preventDefault();
      schedule();
      return;
    }

    e.preventDefault();                   /* 브라우저 스크롤·기본 PTR 차단 */
    var d = dy > MAX_PULL ? MAX_PULL : dy;
    G.d = d;                              /* 좌표만 저장 */
    schedule();                           /* 실제 DOM 반영은 프레임당 1회 */
  }, { passive: false });

  document.addEventListener('touchend', function () {
    if (!st) return;
    var y = st.axis === 'y';
    var d = G.d;
    st = null;
    if (!y) return;
    if (G.refreshing) return;
    if (sheetOpenQuick()) { snapBack(); return; }
    if (d >= THRESHOLD) doRefresh();
    else snapBack();
  }, { passive: true });

  document.addEventListener('touchcancel', function () {
    if (!st) return;
    st = null;
    if (G.dragging && !G.refreshing) snapBack();
  }, { passive: true });

  /* 혹시 남아 있는 인라인 상태 청소 */
  window.addEventListener('pagehide', function () {
    G.dragging = false;
    cancelFrame(); clearTimeout(refreshTimer);
    ptr.classList.remove('is-drag');
  });
  window.addEventListener('pageshow', function () {
    if (G.refreshing) return;
    G.dragging = false; G.d = 0; G.armed = false; G.refreshing = false;
    cancelFrame(); clearTimeout(refreshTimer);
    ptr.classList.remove('is-drag', 'is-refreshing', 'is-armed');
    hideBadge();
    arcEl.style.strokeDashoffset = ARC_LEN;
    svgEl.style.transform = 'rotate(0deg)';
  });

  /* 지금 상태를 밖에서 확인할 수 있게 (검증·디버그용) */
  window.sg5Ptr = {
    version: V,
    threshold: THRESHOLD,
    maxTravel: MAX_TRAVEL,
    maxY: MAX_Y,
    settle: SETTLE,
    curve: function (eff) { return posFor(eff); },
    state: function () { return { d: G.d, armed: G.armed, dragging: G.dragging, refreshing: G.refreshing }; },
    /* 자동 검증에서 손가락 없이 같은 경로를 태울 때 */
    simulate: function (dist) {
      if (!st) st = { x0: 0, y0: 0, axis: 'y', d: 0 };
      ptr.classList.add('is-drag');
      ptr.style.opacity = '1';
      G.dragging = true;
      G.d = clamp(dist, 0, MAX_PULL);
      cancelFrame();
      paint(G.d);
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
    document.addEventListener('DOMContentLoaded', initHomeTitle);
  } else {
    initHomeTitle();
  }
})();
