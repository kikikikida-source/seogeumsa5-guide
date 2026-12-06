/* ═══════════════════════════════════════════════════════════════════════════
   v202 · 당겨서 새로고침(Pull-to-Refresh) 네이버·iOS급 부드러운 모션 + 헤더 타이틀 → 홈
   ───────────────────────────────────────────────────────────────────────────
   v201 대비 바뀐 것 (사용자 피드백 "네이버처럼 최대한 부드럽게 땡겨지면 좋겠다")
   1) 직선 저항 → 비선형 고무줄(러버밴드)
      · v201: shift = Math.min(d * 0.95, MAX_SHIFT)  → 58px에서 벽에 부딪히듯 정지
      · v202: shift = MAX_SHIFT * (1 - exp(-eff / 62)) → 당길수록 서서히 무거워지며
              끝없이 늘어나는 점근 곡선(MAX_SHIFT 78px). 임계치를 넘겨도 뚝 멈추지 않는다.
              30px→30, 80px→56, 130px→68, 200px→75 (증가폭이 점점 줄어드는 쫀득함)
   2) 데드존 없이 0px부터 출발
      · 스크롤 방향 판별도 4px에서 즉시 확정하고, eff 는 touchstart 지점부터 그대로 사용
        (초기 이동량을 빼지 않는다). 첫 8px 은 기울기 0에서 부드럽게 올라가는
        미세 출발 이징(softStart)을 태워, 당기기 시작할 때 "툭" 튀는 느낌을 없앤다.
   3) requestAnimationFrame 스로틀 + GPU 전용 애니메이션 (리플로우 0)
      · touchmove 는 좌표만 저장하고 render() 는 1프레임 1회만 실행
      · #sg5PtrBand 는 height 를 매 프레임 바꾸지 않고 height:120px 고정 +
        transform: scaleY(…) → 레이아웃 리플로우 없이 합성기에서만 처리
      · 본문 이동도 transform(translate3d) + opacity / svg 회전만 사용
      · 드래그 중(body.sg5-ptr-drag)에는 #sg5Ptr · #sg5Ptr svg · #sg5PtrBand 에
        transition:none !important + will-change:transform → 손가락에 0ms 지연으로 따라옴
   4) 복귀·새로고침 전환
      · 임계치 미달로 놓으면 .36s cubic-bezier(.22,1,.36,1) 스프링 감속으로
        띠·배지·본문이 한 박자로 복귀
      · 임계치 도달 후 놓으면 본문이 배지 바로 아래(55px)로 부드럽게 안착한 뒤,
        스피너가 돌면서 rvRefreshPage() 로 넘어간다
   5) 안전장치·기능 100% 유지
      · 모달·바텀시트·지도·입력칸·가로 스냅 캐러셀·중간 스크롤 차단 그대로
      · 헤더 왼쪽 '서금사5구역' 타이틀 = 홈 버튼(role/aria/Enter/Space/햅틱) 그대로
      · 놓으면 상단 새로고침 버튼(rvRefreshPage)과 같은 최신 강제 리로드
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v202) return;
  window.__sg5v202 = 1;
  var V = 'v202';

  var THRESHOLD = 76;     /* 임계치(px) — 손가락 이동량 기준 */
  var SETTLE = 0;         /* 새로고침 안착 위치(아래에서 곡선으로 계산) */
  var MAX_PULL = 520;     /* 손가락 이동량 안전 상한(사실상 곡선이 먼저 포화) */
  var MAX_SHIFT = 78;     /* 내용이 내려가는 최대 거리 */
  var RUBBER_K = 62;      /* 고무줄 곡선 계수(작을수록 빨리 무거워짐) */
  var BAND_H = 120;       /* #sg5PtrBand 고정 높이(scaleY 기준값) */
  var BADGE_H = 46;
  var HIDDEN_Y = -54;     /* 배지가 완전히 숨는 위치 */
  var BADGE_TRAVEL = 62;  /* 배지가 내려오는 거리(-54 → +8) */
  var ARC_LEN = 94.25;    /* r=15 원 둘레 (2π·15) */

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

  /* 비선형 고무줄 — 당길수록 서서히 무거워지고 끝없이 포화에 다가간다 */
  function rubber(eff) {
    if (!(eff > 0)) return 0;
    return MAX_SHIFT * (1 - Math.exp(-eff / RUBBER_K));
  }
  /* 미세 출발 이징 — 첫 8px 은 기울기 0에서 부드럽게 올라가 "툭" 튀지 않는다 */
  function softStart(eff) {
    if (eff >= 8) return eff;
    if (eff <= 0) return 0;
    var t = eff / 8;
    return eff * t * t * (3 - 2 * t);
  }
  function shiftFor(eff) { return rubber(softStart(eff)); }
  /* 배지 내려오는 거리도 같은 식(조금 더 빠르게) — 작은 당김에도 원이 보이게 */
  function badgeOffset(eff) {
    if (!(eff > 0)) return 0;
    return BADGE_TRAVEL * (1 - Math.exp(-eff / 24));
  }
  SETTLE = Math.round(shiftFor(THRESHOLD) * 10) / 10;   /* ≈ 55px */

  /* ═══════════════════════════════════════════════════════════════════════
     0. 스타일
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* 크롬·안드로이드 기본 당겨서 새로고침과 겹치지 않게 (스크롤은 그대로) */
    'html, body { overscroll-behavior-y: contain; }',

    /* 띠: 높이는 120px 고정, scaleY 로만 늘린다 → 매 프레임 레이아웃 리플로우 없음 */
    '#sg5PtrBand{position:fixed;left:0;right:0;top:0;height:' + BAND_H + 'px;z-index:96;pointer-events:none;',
    'opacity:0;background:#ffffff;transform-origin:top center;transform:translate3d(0,0,0) scaleY(0);',
    'transition:transform .36s cubic-bezier(.22,1,.36,1),opacity .24s ease-out;',
    'box-shadow:0 1px 0 rgba(2,132,199,.10),0 8px 18px -14px rgba(2,40,80,.35);}',
    ':root[data-theme="dark"] #sg5PtrBand{background:#0d1521;box-shadow:0 1px 0 rgba(120,170,220,.16),0 10px 22px -16px rgba(0,0,0,.9);}',

    '#sg5Ptr{position:fixed;left:50%;top:env(safe-area-inset-top,0px);z-index:97;',
    'width:' + BADGE_H + 'px;height:' + BADGE_H + 'px;margin-left:-' + (BADGE_H / 2) + 'px;',
    'transform:translate3d(0,' + HIDDEN_Y + 'px,0);opacity:0;pointer-events:none;',
    'transition:transform .36s cubic-bezier(.22,1,.36,1),opacity .24s ease-out;will-change:transform;}',
    /* svg 는 트랜지션 없이 당김 비율에 정확히 붙는다(네이버처럼 손가락에 1:1) */
    '#sg5Ptr svg{display:block;width:26px;height:26px;overflow:visible;transition:none;}',

    '#sg5PtrBadge{width:' + BADGE_H + 'px;height:' + BADGE_H + 'px;border-radius:50%;',
    'display:flex;align-items:center;justify-content:center;',
    'background:#ffffff;border:1px solid rgba(2,132,199,.14);',
    'box-shadow:0 6px 16px rgba(2,40,80,.16),0 1px 2px rgba(2,40,80,.08);',
    'transition:transform .22s cubic-bezier(.22,1,.36,1),box-shadow .22s ease;}',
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
    '@keyframes sg5PtrSpin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}',

    /* 헤더·빠른 메뉴·인기 바·검색·본문을 한꺼번에 내린다
       (하단 탭바는 fixed 라 제외 — .rv-app 자체를 변형하면 탭바가 문서 끝으로 튄다) */
    'body.sg5-ptr-shift #rvApp > .rv-header,',
    'body.sg5-ptr-shift #rvApp > .an-quick,',
    'body.sg5-ptr-shift #rvApp > .sg5-rank-bar,',
    'body.sg5-ptr-shift #rvApp > .ph-search,',
    'body.sg5-ptr-shift #rvApp > .rv-panes{',
    'transform:translate3d(0,var(--sg5-ptr-y,0px),0);',
    'transition:transform .36s cubic-bezier(.22,1,.36,1);}',

    /* 당기는 동안: 복귀 트랜지션 제거 + 합성 레이어 승격 → 손가락에 0ms 지연 */
    'body.sg5-ptr-drag #sg5Ptr,body.sg5-ptr-drag #sg5Ptr svg,body.sg5-ptr-drag #sg5PtrBand{',
    'transition:none !important;will-change:transform;}',
    'body.sg5-ptr-drag #rvApp > .rv-header,body.sg5-ptr-drag #rvApp > .an-quick,',
    'body.sg5-ptr-drag #rvApp > .sg5-rank-bar,body.sg5-ptr-drag #rvApp > .ph-search,',
    'body.sg5-ptr-drag #rvApp > .rv-panes{',
    'transition:none !important;will-change:transform;}',

    /* 헤더 타이틀 = 홈 버튼 */
    '#sg5HomeTitle{cursor:pointer;-webkit-tap-highlight-color:transparent;',
    '-webkit-user-select:none;user-select:none;transition:opacity .15s ease;}',
    '#sg5HomeTitle:active,#sg5HomeTitle.is-pressed{opacity:.5;}',
    '#sg5HomeTitle:focus-visible{outline:2px solid rgba(14,165,233,.9);outline-offset:3px;border-radius:6px;}',

    '@media (prefers-reduced-motion: reduce){',
    '#sg5Ptr,#sg5PtrBand,#sg5PtrBadge{transition-duration:.01ms !important;}',
    '#sg5Ptr.is-refreshing .sg5-ptr-svg{animation-duration:1.6s;}}'
  ].join('\n');

  var styleEl = document.getElementById('sg5PtrCss');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'sg5PtrCss';
    (document.head || document.documentElement).appendChild(styleEl);
  }
  styleEl.textContent = CSS;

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
     2. 그리기 — 좌표는 touchmove 에서 저장만, DOM 반영은 rAF 1프레임 1회
     ═══════════════════════════════════════════════════════════════════════ */
  var G = { d: 0, armed: false, dragging: false, refreshing: false };
  var rafId = 0, shiftTimer = 0, refreshTimer = 0;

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

  function paintBand(shift) {
    /* height 대신 scaleY — 레이아웃 계산 없이 합성기에서만 변한다 */
    band.style.transform = 'translate3d(0,0,0) scaleY(' + (shift / BAND_H).toFixed(4) + ')';
    band.style.opacity = shift > 0.6 ? '1' : '0';
  }

  function paint(d) {
    var eff = d > 0 ? d : 0;
    var shift = shiftFor(eff);
    var p = clamp(eff / THRESHOLD, 0, 1);          /* 아크는 임계치에서 링이 닫힌다 */
    var s = p * p * (3 - 2 * p);                   /* 링 채움은 살짝 부드럽게(smoothstep) */

    paintBand(shift);

    ptr.style.transform = 'translate3d(0,' + (HIDDEN_Y + badgeOffset(eff)).toFixed(1) + 'px,0)';
    ptr.style.opacity = String(clamp(0.16 + p * 2.4, 0, 1));
    arcEl.style.strokeDashoffset = (ARC_LEN * (1 - s)).toFixed(2);
    /* 원(아크)은 회전이 눈에 띄지 않도록 각도를 적게, 대신 띠가 따라오는 맛으로 */
    svgEl.style.transform = 'rotate(' + (p * 180).toFixed(1) + 'deg)';
    setShift(shift);

    if (p >= 1 && !G.armed) {
      G.armed = true;
      ptr.classList.add('is-armed');
      haptic('tab');                     /* 임계치 도달 — 짧은 진동 */
    } else if (p < 0.97 && G.armed) {
      G.armed = false;
      ptr.classList.remove('is-armed');
    }
  }

  /* 1프레임 1회만 그린다 */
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

  /* 복귀 트랜지션이 끝난 뒤 transform 을 완전히 없앤다
     (남겨 두면 fixed 자식의 기준 상자가 바뀐다) */
  function releaseAfterReturn() {
    clearTimeout(shiftTimer);
    shiftTimer = setTimeout(function () {
      if (G.dragging || G.refreshing) return;
      shiftOff();
    }, 400);
  }

  function snapBack() {
    G.dragging = false;
    G.d = 0;
    G.armed = false;
    cancelFrame();
    document.body.classList.remove('sg5-ptr-drag');   /* 여기서부터 복귀 트랜지션이 산다 */
    ptr.classList.remove('is-armed');
    /* 목표값만 0으로 → .36s 스프링 감속으로 띠·배지·본문이 한 박자로 되돌아온다 */
    paintBand(0);
    ptr.style.transform = 'translate3d(0,' + HIDDEN_Y + 'px,0)';
    ptr.style.opacity = '0';
    arcEl.style.strokeDashoffset = ARC_LEN;
    svgEl.style.transform = 'rotate(0deg)';
    setShift(0);
    releaseAfterReturn();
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
    document.body.classList.remove('sg5-ptr-drag');
    ptr.classList.remove('is-armed');

    /* 본문은 배지 바로 아래 위치로 부드럽게 안착 */
    paintBand(SETTLE);
    ptr.style.transform = 'translate3d(0,8px,0)';
    ptr.style.opacity = '1';
    arcEl.style.strokeDashoffset = '0';          /* 링은 닫힌 채로 안착 */
    svgEl.style.transform = 'rotate(0deg)';
    setShift(SETTLE);
    haptic('save');

    /* 안착(.36s) 뒤에 스피너가 돌면서 넘어간다 */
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

    /* 방향을 4px에서 확정 — 가로로 넘기면 캐러셀·지도에 양보하고 손을 뗀다.
       세로로 내리면 그 지점(데드존 없이)부터 바로 고무줄 곡선을 탄다 */
    if (!st.axis) {
      if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
      if (Math.abs(dx) > Math.abs(dy)) { st.axis = 'x'; st = null; return; }
      if (dy <= 0) { st = null; return; }
      st.axis = 'y';
      if (G.refreshing) { st = null; return; }
      document.body.classList.add('sg5-ptr-drag');   /* 트랜지션 차단을 먼저 */
      shiftOn();
      G.dragging = true;
      G.d = 0;
    }
    if (st.axis !== 'y') return;

    /* 도중에 모달이 열리거나 위로 스크롤되면 즉시 취소 */
    if (scrollTop() > 1 || overlayOpen()) { cancelGesture(); return; }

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
    cancelFrame(); clearTimeout(shiftTimer); clearTimeout(refreshTimer);
    document.body.classList.remove('sg5-ptr-drag');
    shiftOff();
  });
  window.addEventListener('pageshow', function () {
    if (G.refreshing) return;
    G.dragging = false; G.d = 0; G.armed = false; G.refreshing = false;
    cancelFrame(); clearTimeout(shiftTimer); clearTimeout(refreshTimer);
    document.body.classList.remove('sg5-ptr-drag');
    ptr.classList.remove('is-refreshing', 'is-armed');
    ptr.style.transform = 'translate3d(0,' + HIDDEN_Y + 'px,0)';
    ptr.style.opacity = '0';
    paintBand(0);
    arcEl.style.strokeDashoffset = ARC_LEN;
    svgEl.style.transform = 'rotate(0deg)';
    shiftOff();
  });

  /* 지금 상태를 밖에서 확인할 수 있게 (검증·디버그용) */
  window.sg5Ptr = {
    version: V,
    threshold: THRESHOLD,
    maxShift: MAX_SHIFT,
    settle: SETTLE,
    curve: function (eff) { return shiftFor(eff); },
    state: function () { return { d: G.d, armed: G.armed, dragging: G.dragging, refreshing: G.refreshing }; },
    /* 자동 검증에서 손가락 없이 같은 경로를 태울 때 */
    simulate: function (dist) {
      if (!st) st = { x0: 0, y0: 0, axis: 'y', d: 0 };
      document.body.classList.add('sg5-ptr-drag');
      shiftOn();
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
    document.addEventListener('DOMContentLoaded', function () { initHomeTitle(); appRoot(); });
  } else {
    initHomeTitle();
    appRoot();
  }
})();
