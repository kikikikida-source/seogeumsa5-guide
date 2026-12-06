/* ═══════════════════════════════════════════════════════════════════════════
   v204 · 당겨서 새로고침 — v202 모양 그대로 + 120Hz 경량 (헤더 타이틀 → 홈)
   ───────────────────────────────────────────────────────────────────────────
   사용자 피드백 (v203 배포 직후 캡처)
     "이상한데?! 아까 처음 그대로 유지하되 부드럽게 120hz 느낌을 살려달라 한건데"
   → v203 은 배지만 떠오르는 모양이라 '처음 그대로'가 아니었다. 모양은 v202 로 되돌린다.

   1) 모양 = v202 그대로
      · 위에서 흰 띠(#sg5PtrBand, 120px 고정 + scaleY)가 열리고
      · 헤더 · 빠른 메뉴 · 인기 바 · 검색 · 본문(.rv-panes)이 함께 아래로 내려오며
        그 빈 공간에 원형 배지(파란 그라데이션 아크)가 따라 올라온다
      · 임계치에서 링이 닫히고(햅틱), 놓으면 배지 바로 아래로 안착한 뒤 rvRefreshPage()
   2) 무게 = v203 의 교훈을 살린 경량화 (v202 가 뻑뻑했던 두 원인 제거)
      · 원인 A: 드래그 시작마다 body.sg5-ptr-drag / sg5-ptr-shift 클래스 + --sg5-ptr-y
        상속 → 4.5MB 트리 전체 스타일 재계산(0.77s). 이번엔 **body 클래스를 전혀 쓰지 않고**
        직계 요소 5개에만 el.style.transform 을 직접 쓴다 (상속·재계산 없음).
        · .rv-header, .an-quick, .sg5-rank-bar, .ph-search, .rv-panes (1회 캐시)
        · 드래그 시작 1회 willChange='transform', 복귀 트랜지션 끝난 뒤에만 비운다
      · 원인 B: v202 의 K=62 는 손가락보다 덜 내려와 뻑뻑했다
        → MAX_SHIFT=100, K=105 : shift = 100 * (1 - exp(-eff / 105))
          출발 기울기 0.95 (손가락 1px → 0.95px), 30→25, 66(임계)→46.7, 120→68.2, 300→94.4
          softStart 감쇄 없음 — 판정 직후부터 거의 1:0.95 로 쫀득하게 따라온다
      · touchmove 는 좌표만 저장, DOM 반영은 requestAnimationFrame 1프레임 1회
   3) 안전장치·기능 100% 유지
      · 모달·바텀시트·지도·입력칸·가로 스냅 캐러셀·중간 스크롤 차단 그대로
      · 헤더 왼쪽 '서금사5구역' 타이틀 = 홈 버튼(role/aria/Enter/Space/햅틱) 그대로
      · 놓으면 상단 새로고침 버튼(rvRefreshPage)과 같은 최신 강제 리로드
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5ptr204) return;
  window.__sg5ptr204 = 1;
  window.__sg5v203 = 1;          /* 이전 모듈과의 중복 실행 가드 호환 */
  var V = 'v204';

  var THRESHOLD = 66;      /* 임계치(px) — 손가락 이동량 기준 */
  var MAX_PULL = 520;      /* 손가락 이동량 안전 상한(사실상 곡선이 먼저 포화) */
  var MAX_SHIFT = 100;     /* 내용이 내려가는 최대 거리 */
  var CURVE_K = 105;       /* 고무줄 곡선 계수 — 클수록 가볍게(1:0.95) 따라온다 */
  var BAND_H = 120;        /* #sg5PtrBand 고정 높이(scaleY 기준값) */
  var BADGE = 46;          /* 배지 지름 */
  var HIDDEN_Y = -54;      /* 배지가 완전히 숨는 위치 */
  var BADGE_TRAVEL = 62;   /* 배지가 내려오는 거리(-54 → +8) */
  var ARC_LEN = 94.25;     /* r=15 원 둘레 (2π·15) */
  var RETURN_MS = 380;     /* 복귀 트랜지션(.36s) 뒤 인라인 스타일 청소 시점 */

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

  /* 고무줄 — 출발 기울기 0.95, 당길수록 서서히 무거워지며 최대 100px 로 포화 */
  function shiftFor(eff) {
    if (!(eff > 0)) return 0;
    return MAX_SHIFT * (1 - Math.exp(-eff / CURVE_K));
  }
  /* 배지 내려오는 거리도 같은 식(조금 더 빠르게) — 작은 당김에도 원이 보이게 */
  function badgeOffset(eff) {
    if (!(eff > 0)) return 0;
    return BADGE_TRAVEL * (1 - Math.exp(-eff / 24));
  }
  var SETTLE = Math.round(shiftFor(THRESHOLD) * 10) / 10;   /* ≈ 46.7px */

  /* ═══════════════════════════════════════════════════════════════════════
     0. 스타일 — 본문에는 규칙을 걸지 않는다(body 클래스·CSS 변수 없음)
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* 크롬·안드로이드 기본 당겨서 새로고침과 겹치지 않게 (스크롤은 그대로) */
    'html, body { overscroll-behavior-y: contain; }',

    /* 띠: 높이는 120px 고정, scaleY 로만 늘린다 → 레이아웃 리플로우 없음 */
    '#sg5PtrBand{position:fixed;left:0;right:0;top:0;height:' + BAND_H + 'px;z-index:96;pointer-events:none;',
    'opacity:0;background:#ffffff;transform-origin:top center;transform:translate3d(0,0,0) scaleY(0);',
    'transition:transform .36s cubic-bezier(.22,1,.36,1),opacity .24s ease-out;',
    'box-shadow:0 1px 0 rgba(2,132,199,.10),0 8px 18px -14px rgba(2,40,80,.35);}',
    ':root[data-theme="dark"] #sg5PtrBand{background:#0d1521;box-shadow:0 1px 0 rgba(120,170,220,.16),0 10px 22px -16px rgba(0,0,0,.9);}',

    '#sg5Ptr{position:fixed;left:50%;top:env(safe-area-inset-top,0px);z-index:97;',
    'width:' + BADGE + 'px;height:' + BADGE + 'px;margin-left:-' + (BADGE / 2) + 'px;',
    'transform:translate3d(0,' + HIDDEN_Y + 'px,0);opacity:0;pointer-events:none;',
    'transition:transform .36s cubic-bezier(.22,1,.36,1),opacity .24s ease-out;will-change:transform;}',

    /* svg 는 트랜지션 없이 당김 비율에 정확히 붙는다 */
    '#sg5Ptr svg{display:block;width:26px;height:26px;overflow:visible;transition:none;}',

    '#sg5PtrBadge{width:' + BADGE + 'px;height:' + BADGE + 'px;border-radius:50%;',
    'display:flex;align-items:center;justify-content:center;',
    'background:#ffffff;border:1px solid rgba(2,132,199,.14);',
    'box-shadow:0 6px 16px rgba(2,40,80,.16),0 1px 2px rgba(2,40,80,.08);',
    'transition:transform .22s cubic-bezier(.22,1,.36,1),box-shadow .22s ease;}',
    ':root[data-theme="dark"] #sg5PtrBadge{background:#232C38;border-color:rgba(125,180,235,.34);',
    'box-shadow:0 8px 20px rgba(0,0,0,.55),0 1px 2px rgba(0,0,0,.5);}',

    '.sg5-ptr-track{fill:none;stroke:#e2ecf7;stroke-width:3.2;}',
    ':root[data-theme="dark"] .sg5-ptr-track{stroke:rgba(255,255,255,.15);}',
    '.sg5-ptr-arc{fill:none;stroke:url(#sg5PtrGrad);stroke-width:3.2;stroke-linecap:round;',
    'stroke-dasharray:' + ARC_LEN + ';stroke-dashoffset:' + ARC_LEN + ';',
    'transform:rotate(-90deg);transform-origin:22px 22px;}',

    /* 임계치 도달 — 배지가 살짝 커지고 파란 링이 번진다 */
    '#sg5Ptr.is-armed #sg5PtrBadge{transform:scale(1.07);',
    'box-shadow:0 8px 22px rgba(2,132,199,.28),0 0 0 4px rgba(34,195,245,.14);}',
    ':root[data-theme="dark"] #sg5Ptr.is-armed #sg5PtrBadge{box-shadow:0 10px 24px rgba(0,0,0,.6),0 0 0 4px rgba(34,195,245,.2);}',

    '#sg5Ptr.is-refreshing #sg5PtrBadge .sg5-ptr-svg{animation:sg5PtrSpin .78s linear infinite;}',
    '@keyframes sg5PtrSpin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}',

    /* 헤더 타이틀 = 홈 버튼 */
    '#sg5HomeTitle{cursor:pointer;-webkit-tap-highlight-color:transparent;',
    '-webkit-user-select:none;user-select:none;transition:opacity .15s ease;}',
    '#sg5HomeTitle:active,#sg5HomeTitle.is-pressed{opacity:.5;}',
    '#sg5HomeTitle:focus-visible{outline:2px solid rgba(14,165,233,.9);outline-offset:3px;border-radius:6px;}',

    '@media (prefers-reduced-motion: reduce){',
    '#sg5Ptr,#sg5PtrBand,#sg5PtrBadge{transition-duration:.01ms !important;}',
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
     1. 표시 요소 — 흰 띠 + 원형 배지(파란 그라데이션 아크)
     ═══════════════════════════════════════════════════════════════════════ */
  var band = document.getElementById('sg5PtrBand');
  if (!band) {
    band = document.createElement('div');
    band.id = 'sg5PtrBand';
    band.setAttribute('aria-hidden', 'true');
    document.body.appendChild(band);
  }
  var ptr = document.getElementById('sg5Ptr');
  if (!ptr) {
    ptr = document.createElement('div');
    ptr.id = 'sg5Ptr';
    ptr.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ptr);
  }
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
     2. 함께 내려갈 직계 요소 5개 — 1회 캐시, 인라인 transform 만 사용
        (body 클래스/CSS 변수 상속 → 4.5MB 트리 스타일 재계산을 만들지 않는다)
     ═══════════════════════════════════════════════════════════════════════ */
  var CONTENT_SEL = ['> .rv-header', '> .an-quick', '> .sg5-rank-bar', '> .ph-search', '> .rv-panes'];
  var els = [];
  function cacheContent() {
    var app = document.getElementById('rvApp') || $('.rv-app');
    if (!app) return false;
    els = [];
    for (var i = 0; i < CONTENT_SEL.length; i++) {
      var el = null;
      try { el = app.querySelector(':scope ' + CONTENT_SEL[i]); } catch (e) { el = null; }
      if (!el) {
        try { el = app.querySelector(CONTENT_SEL[i].replace('> ', '')); } catch (e) { el = null; }
      }
      /* :scope 미지원 WebView 대비 — 직계 자식만 인정 */
      if (el && el.parentNode === app) els.push(el);
    }
    return els.length > 0;
  }

  var shiftNow = 0;
  function applyShift(px) {
    if (!els.length && !cacheContent()) return;
    var t = 'translate3d(0,' + px.toFixed(1) + 'px,0)';
    for (var i = 0; i < els.length; i++) els[i].style.transform = t;
    shiftNow = px;
  }
  function beginContent() {
    cacheContent();
    for (var i = 0; i < els.length; i++) {
      els[i].style.transition = 'none';
      els[i].style.willChange = 'transform';
    }
  }
  function endContent(ms) {
    for (var i = 0; i < els.length; i++) {
      els[i].style.transition = 'transform .36s cubic-bezier(.22,1,.36,1)';
      els[i].style.transform = 'translate3d(0,0,0)';
    }
    shiftNow = 0;
    clearTimeout(cleanTimer);
    cleanTimer = setTimeout(function () {
      if (G.dragging || G.refreshing) return;
      clearContentInline();
    }, ms || RETURN_MS);
  }
  function clearContentInline() {
    for (var i = 0; i < els.length; i++) {
      els[i].style.transform = '';
      els[i].style.transition = '';
      els[i].style.willChange = '';
    }
    shiftNow = 0;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     3. 그리기 — 좌표는 touchmove 에서 저장만, DOM 반영은 rAF 1프레임 1회
     ═══════════════════════════════════════════════════════════════════════ */
  var G = { d: 0, armed: false, dragging: false, refreshing: false };
  var rafId = 0, cleanTimer = 0, refreshTimer = 0;

  function paintBand(shift) {
    band.style.transform = 'translate3d(0,0,0) scaleY(' + (shift / BAND_H).toFixed(4) + ')';
    band.style.opacity = shift > 0.6 ? '1' : '0';
  }

  function paint(d) {
    var eff = d > 0 ? d : 0;
    var shift = shiftFor(eff);
    var p = clamp(eff / THRESHOLD, 0, 1);
    var s = p * p * (3 - 2 * p);                    /* 링 채움은 smoothstep */

    paintBand(shift);
    applyShift(shift);

    ptr.style.transform = 'translate3d(0,' + (HIDDEN_Y + badgeOffset(eff)).toFixed(1) + 'px,0)';
    ptr.style.opacity = String(clamp(0.16 + p * 2.4, 0, 1));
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
  /* 드래그 중에는 트랜지션 없이 손가락에 붙는다(배지·띠도 인라인으로 차단) */
  function dragOnly() {
    ptr.classList.add('is-drag');
    ptr.style.transition = 'none';
    band.style.transition = 'none';
  }
  function dragEnd() {
    ptr.classList.remove('is-drag');
    ptr.style.transition = '';
    band.style.transition = '';
  }

  function hideBadge() {
    ptr.style.transform = 'translate3d(0,' + HIDDEN_Y + 'px,0)';
    ptr.style.opacity = '0';
  }

  function snapBack() {
    G.dragging = false;
    G.d = 0;
    G.armed = false;
    cancelFrame();
    dragEnd();                            /* 여기서부터 복귀 트랜지션이 산다 */
    ptr.classList.remove('is-armed');
    /* 목표값만 되돌린다 → .36s 스프링 감속으로 띠·배지·본문이 한 박자로 복귀 */
    paintBand(0);
    hideBadge();
    arcEl.style.strokeDashoffset = ARC_LEN;
    svgEl.style.transform = 'rotate(0deg)';
    endContent();
  }

  /* ═══════════════════════════════════════════════════════════════════════
     4. 새로고침 — 상단 새로고침 버튼과 같은 최신 강제 리로드
     ═══════════════════════════════════════════════════════════════════════ */
  function doRefresh() {
    G.dragging = false;
    G.refreshing = true;
    G.d = THRESHOLD;
    G.armed = false;
    cancelFrame();
    clearTimeout(refreshTimer);
    dragEnd();
    ptr.classList.remove('is-armed');

    /* 본문은 배지 바로 아래로 부드럽게 안착 */
    paintBand(SETTLE);
    applyShift(SETTLE);
    ptr.style.transform = 'translate3d(0,8px,0)';
    ptr.style.opacity = '1';
    arcEl.style.strokeDashoffset = '0';
    svgEl.style.transform = 'rotate(0deg)';
    haptic('save');

    /* 안착(.36s) 뒤 스피너가 돌면서 넘어간다 */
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
    }, 340);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     5. 막아야 하는 상황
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

  /* 제스처 시작 때 한 번만 부른다 */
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
    if (t.closest('#sg5Ptr,#sg5PtrBand')) return true;
    if (t.closest('input,textarea,select,[contenteditable=""],[contenteditable="true"],[contenteditable="plaintext-only"]')) return true;
    if (t.closest('.leaflet-container,.leaflet-pane,.leaflet-control,#bxMap,#rgMap,#sg5OfficeMap,[class*="um-map"],[data-sg5-ptr="off"],.no-ptr')) return true;
    return false;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     6. 터치 제스처 (모바일 웹 + 전용 앱 WebView)
     ═══════════════════════════════════════════════════════════════════════ */
  var st = null;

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

    /* 방향을 4px에서 확정 — 가로로 넘기면 캐러셀·지도에 양보 */
    if (!st.axis) {
      if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
      if (Math.abs(dx) > Math.abs(dy)) { st = null; return; }
      if (dy <= 0) { st = null; return; }
      st.axis = 'y';
      dragOnly();
      ptr.style.opacity = '1';
      beginContent();                    /* willChange 1회 + transition 차단 */
      G.dragging = true;
      G.d = 0;
    }
    if (st.axis !== 'y') return;

    if (scrollTop() > 1 || sheetOpenQuick()) { cancelGesture(); return; }
    if (e.cancelable === false) { cancelGesture(); return; }

    if (dy <= 0) {
      if (G.d === 0) return;
      G.d = 0;
      e.preventDefault();
      schedule();
      return;
    }

    e.preventDefault();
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

  /* 남아 있는 인라인 상태 청소 */
  window.addEventListener('pagehide', function () {
    G.dragging = false;
    cancelFrame(); clearTimeout(refreshTimer); clearTimeout(cleanTimer);
    dragEnd();
    clearContentInline();
  });
  window.addEventListener('pageshow', function () {
    if (G.refreshing) return;
    G.dragging = false; G.d = 0; G.armed = false; G.refreshing = false;
    cancelFrame(); clearTimeout(refreshTimer); clearTimeout(cleanTimer);
    dragEnd();
    ptr.classList.remove('is-refreshing', 'is-armed');
    hideBadge();
    paintBand(0);
    clearContentInline();
    arcEl.style.strokeDashoffset = ARC_LEN;
    svgEl.style.transform = 'rotate(0deg)';
  });

  /* 지금 상태를 밖에서 확인할 수 있게 (검증·디버그용) */
  window.sg5Ptr = {
    version: V,
    threshold: THRESHOLD,
    maxShift: MAX_SHIFT,
    settle: SETTLE,
    curve: function (eff) { return shiftFor(eff); },
    state: function () { return { d: G.d, armed: G.armed, dragging: G.dragging, refreshing: G.refreshing, shift: shiftNow }; },
    /* 자동 검증에서 손가락 없이 같은 경로를 태울 때 */
    simulate: function (dist) {
      if (!st) st = { x0: 0, y0: 0, axis: 'y', d: 0 };
      dragOnly();
      ptr.style.opacity = '1';
      beginContent();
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
     7. 헤더 왼쪽 '서금사5구역' = 홈 버튼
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
    h1.addEventListener('keydown', function (ev) {
      var k = ev.key || '';
      if (k === 'Enter' || k === ' ' || k === 'Spacebar' || ev.keyCode === 13 || ev.keyCode === 32) goHome(ev);
    });
    h1.addEventListener('touchstart', function () { h1.classList.add('is-pressed'); }, { passive: true });
    ['touchend', 'touchcancel'].forEach(function (ev) {
      h1.addEventListener(ev, function () { h1.classList.remove('is-pressed'); }, { passive: true });
    });
  }

  function boot() {
    cacheContent();
    initHomeTitle();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
  /* 홈 DOM 이 늦게 그려지는 경우 대비 1회 재캐시 */
  setTimeout(cacheContent, 1500);
})();
