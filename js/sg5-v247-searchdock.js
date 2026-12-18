/* ═══════════════════════════════════════════════════════════════════════════
   v247 · 검색 도킹 + 자동완성 펼침 밀어올리기
   ───────────────────────────────────────────────────────────────────────────
   ① 하단 탭바 '검색' 을 누르면 검색창이 하단 탭바 바로 위에 딱 앉는다.
      · 흐름 안에 있던 검색창을 fixed 로 옮겨도 아래 내용이 튀지 않게 자리(spacer)를 남긴다.
      · 키보드가 올라와 visualViewport 가 줄어드는 동안(resize · visualViewport.resize)
        에도 다시 앉힌다. 키보드가 탭바를 덮는 기기에서는 키보드 위에 앉는다.
   ② 초성·첫 글자를 치면 자동완성 목록이 검색창 아래로 펼쳐지고, 펼친 높이만큼
      검색창이 위로 밀려 올라간다(cubic-bezier(.16,1,.3,1) 420ms).
      목록이 닫히면 제자리로 내려온다.
   ③ v245(검색창 z-index 61 — 상단 헤더 아래로 지나감)·v246(탭 스와이프·목차 알약)은
      건드리지 않는다. 도킹 중에만 알약·맨위로 버튼을 잠시 감춘다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v247dock) return;
  window.__sg5v247dock = 1;

  var GAP = 10;        /* 탭바와 검색창 사이 숨 */
  var LIST_GAP = 6;    /* .ph-sug 의 top: calc(100% + 6px) */
  var DUR = 420;
  var EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

  function $(id) { return document.getElementById(id); }
  function raf(fn) {
    return (window.requestAnimationFrame || function (f) { return setTimeout(f, 16); })(fn);
  }
  function px(n) { return Math.round(n) + 'px'; }

  var form = null, input = null, sug = null, spacer = null;
  var state = 'off';          /* off · pending(여는 중) · on(도킹) */
  var watched = false;

  function pick() {
    form = $('phSearchForm');
    input = $('phSearch');
    sug = $('phSug');
  }
  function isDocked() { return state === 'on' && !!form && form.classList.contains('sg5-dock'); }
  function tabbarEl() { return document.querySelector('.rv-tabbar'); }

  /* ── 좌표 ──────────────────────────────────────────────────────────── */
  function vvBottom() {
    var vv = window.visualViewport;
    if (vv) return vv.offsetTop + vv.height;
    return window.innerHeight;
  }
  /* 검색창 아래 모서리가 앉을 y — 탭바 위, 키보드가 탭바를 덮으면 키보드 위 */
  function dockEdge() {
    var tb = tabbarEl();
    var tbTop = tb ? tb.getBoundingClientRect().top : (window.innerHeight - 64);
    return Math.min(tbTop, vvBottom()) - GAP;
  }
  function headerBottom() {
    var hd = $('rvHeader');
    if (!hd) return 8;
    var r = hd.getBoundingClientRect();
    if (r.height > 0 && r.top <= 4 && r.bottom > 8) return Math.round(r.bottom) + 8;
    return 8;
  }
  function applyBottom() {
    if (!form) return;
    var bottom = Math.round(window.innerHeight - dockEdge());
    var v = px(bottom);
    if (form.style.getPropertyValue('--sg5-dock-bottom') !== v) {
      form.style.setProperty('--sg5-dock-bottom', v);
    }
  }
  function setShift(v) {
    if (!form) return;
    var s = px(v);
    if (form.style.getPropertyValue('--sg5-dock-shift') !== s) {
      form.style.setProperty('--sg5-dock-shift', s);
    }
  }

  /* ── 자동완성 높이 맞춤 + 검색창 밀어올리기 ───────────────────────── */
  function fitSug() {
    if (!isDocked() || !sug) return;
    applyBottom();
    var edge = dockEdge();
    var fh = form.offsetHeight || 44;
    var top = headerBottom();
    var room = Math.round(edge - LIST_GAP - fh - top);
    var maxH = Math.min(430, Math.max(96, room));
    var v = px(maxH);
    if (sug.style.maxHeight !== v) sug.style.maxHeight = v;
    var h = Math.min(sug.offsetHeight || 0, maxH);
    var shift = Math.min(h + LIST_GAP, Math.max(0, Math.round(edge - fh - top)));
    setShift(-shift);
  }
  function resetShift() {
    if (!form) return;
    setShift(0);
  }
  function sync() {
    if (!isDocked()) return;
    applyBottom();
    if (sug && sug.classList.contains('open')) fitSug();
    else resetShift();
  }

  /* ── 자리(spacer) ─────────────────────────────────────────────────── */
  function removeSpacer() {
    if (spacer && spacer.parentNode) spacer.parentNode.removeChild(spacer);
    spacer = null;
    var old = $('sg5DockSpacer');
    if (old && old.parentNode) old.parentNode.removeChild(old);
  }
  function addSpacer(h) {
    if (!form || !form.parentNode) return;
    removeSpacer();
    var sp = document.createElement('div');
    sp.id = 'sg5DockSpacer';
    sp.className = 'sg5-dock-spacer';
    sp.setAttribute('aria-hidden', 'true');
    sp.style.cssText = 'height:' + Math.max(0, Math.round(h)) + 'px;width:100%;';
    form.parentNode.insertBefore(sp, form.nextSibling);
    spacer = sp;
  }

  /* ── 도킹 / 해제 ──────────────────────────────────────────────────── */
  function dock() {
    pick();
    if (!form || !input) { state = 'off'; return; }
    watch();
    if (isDocked()) { sync(); return; }
    var r0 = form.getBoundingClientRect();
    var held = r0.height + 10;                    /* margin-bottom: 10px 까지 자리로 남긴다 */
    addSpacer(held);
    document.body.classList.add('sg5-dock-on');
    form.style.transition = 'none';
    form.classList.add('sg5-dock');
    state = 'on';
    applyBottom();
    /* v471 — 홈이 아닌 탭에서는 도킹 클래스가 붙은 뒤에야 보이므로 여기서 다시 포커스 */
    try { if (document.activeElement !== input) input.focus(); } catch (e0) {}
    if (sug && sug.classList.contains('open')) fitSug();
    else resetShift();
    var r1 = form.getBoundingClientRect();
    var dy = Math.round(r0.top - r1.top);
    if (dy) {
      setShift(dy);
      void form.offsetHeight;                     /* 되돌릴 지점을 먼저 그려 둔다 */
    }
    form.style.transition = '';
    raf(function () {
      sync();
      raf(sync);
    });
    settle();
    startGuard();
  }

  function undock() {
    pick();
    state = 'off';
    stopGuard();
    document.body.classList.remove('sg5-dock-on');
    removeSpacer();
    if (!form) return;
    form.style.transition = 'none';
    form.classList.remove('sg5-dock');
    form.style.removeProperty('--sg5-dock-shift');
    form.style.removeProperty('--sg5-dock-bottom');
    void form.offsetHeight;
    form.style.transition = '';
    if (sug) sug.style.removeProperty('max-height');
  }

  /* 키보드가 올라오는 동안(≈0.7초) 몇 번 더 앉혀 둔다 */
  function settle() {
    var i = 0;
    raf(function step() {
      if (!isDocked() || i++ > 44) return;
      sync();
      raf(step);
    });
  }

  /* 모달·시트가 열리면 .rv-app 에 transform/filter 가 걸린다(fixed 의 기준 상자가 바뀐다).
     그때는 검색 도킹을 조용히 걷어 검색창이 화면 밖으로 날아가지 않게 한다. */
  var guardTimer = 0;
  function stopGuard() {
    if (guardTimer) { clearInterval(guardTimer); guardTimer = 0; }
  }
  function startGuard() {
    if (guardTimer) return;
    guardTimer = setInterval(function () {
      if (!isDocked()) { stopGuard(); return; }
      var app = $('rvApp');
      if (!app) return;
      try {
        var cs = getComputedStyle(app);
        if ((cs.transform && cs.transform !== 'none') || (cs.filter && cs.filter !== 'none')) undock();
      } catch (e) {}
    }, 400);
  }

  /* ── 감시 ─────────────────────────────────────────────────────────── */
  function watch() {
    if (watched) return;
    watched = true;
    try {
      if (form) {
        new MutationObserver(function () {
          if (!isDocked()) return;
          if (form.getClientRects().length === 0 || getComputedStyle(form).display === 'none') undock();
        }).observe(form, { attributes: true, attributeFilter: ['style', 'class'] });
      }
      if (sug) {
        new MutationObserver(function () {
          if (!isDocked()) return;
          if (sug.classList.contains('open')) fitSug();
          else resetShift();
        }).observe(sug, { attributes: true, attributeFilter: ['class', 'style'], childList: true, subtree: true });
      }
      if (document.body) {
        new MutationObserver(function () {
          if (!isDocked()) return;
          if ((document.body.getAttribute('data-rv-tab') || 'home') !== 'home') undock();
        }).observe(document.body, { attributes: true, attributeFilter: ['data-rv-tab'] });
      }
    } catch (e) {}
    function onViewport() { if (isDocked()) sync(); }
    window.addEventListener('resize', onViewport, { passive: true });
    window.addEventListener('orientationchange', onViewport, { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', onViewport);
      window.visualViewport.addEventListener('scroll', onViewport);
    }
    document.addEventListener('focusout', function (e) {
      if (!isDocked() || !sug) return;
      if (e.target === input) setTimeout(function () { if (isDocked()) fitSug(); }, 60);
    }, true);
    /* 다른 탭·지도·내 정보로 움직이면 검색 도킹도 함께 걷힌다 */
    document.addEventListener('click', function (e) {
      if (!isDocked()) return;
      var nav = e.target && e.target.closest ? e.target.closest('[data-nav-action],[data-tab]') : null;
      if (!nav) return;
      if (nav.getAttribute('data-nav-action') === 'search') return;
      undock();
    }, true);
  }

  /* ── 열기 훅 — 앱의 검색 열기(상단 인기바 검색·하단 탭바 검색)를 감싼다 ── */
  function onOpenSearch() {
    pick();
    if (!form || !input) { state = 'off'; return; }
    /* 빈 검색창으로 열었을 때는 목록을 접어 두고, 하단 탭바 위에 딱 앉힌다.
       (글자를 치면 그때 목록이 펼쳐지며 검색창이 밀려 올라간다) */
    if (sug && !input.value) {
      sug.classList.remove('open');
      input.setAttribute('aria-expanded', 'false');
    }
    dock();
  }

  function hook() {
    if (typeof window.sg5OpenSearchFromRank === 'function' && !window.sg5OpenSearchFromRank.__v247) {
      var orig = window.sg5OpenSearchFromRank;
      var wrapped = function () {
        state = 'pending';                 /* 포커스가 먼저 스크롤을 건드리지 않게 */
        try {
          return orig.apply(this, arguments);
        } finally {
          try { onOpenSearch(); } catch (e) { state = 'off'; }
        }
      };
      wrapped.__v247 = 1;
      window.sg5OpenSearchFromRank = wrapped;
    }
  }

  /* ── 스타일 ───────────────────────────────────────────────────────── */
  function style() {
    if ($('sg5V247Css')) return;
    var st = document.createElement('style');
    st.id = 'sg5V247Css';
    st.textContent = [
      /* v245 의 .ph-search z-index 61 !important 보다 우선(id+class) — 도킹 중에만 */
      '#phSearchForm.sg5-dock{',
      /* v471 — 홈이 아닌 탭에서도 도킹 상태면 보이게(열 때 입력칸 포커스 가능) */
      'display:flex !important;',
      'position:fixed !important;left:50% !important;right:auto !important;top:auto !important;',
      'bottom:var(--sg5-dock-bottom,74px) !important;',
      'width:min(calc(100vw - 32px),848px) !important;max-width:none;',
      'margin:0 !important;z-index:75 !important;',
      'transform:translate3d(-50%,var(--sg5-dock-shift,0px),0);',
      'transition:transform ' + DUR + 'ms ' + EASE + ';',
      'will-change:transform;',
      'box-shadow:0 14px 34px rgba(2,20,40,.20),0 2px 8px rgba(2,20,40,.10);',
      /* 내용 위에 떠 있으므로 유리 질감은 살리되 뒤 내용이 비치지 않게 불투명하게 */
      'background:linear-gradient(180deg,#FFFFFF 0%,#FBFCFE 100%) !important;',
      '}',
      'html[data-theme="dark"] #phSearchForm.sg5-dock{',
      'background:linear-gradient(180deg,#232B36 0%,#1B232D 100%) !important;',
      '}',
      '#phSearchForm.sg5-dock .ph-sug{transform-origin:50% 0;}',
      '#phSearchForm.sg5-dock .ph-sug.open{animation:sg5DockUnfold ' + DUR + 'ms ' + EASE + ' both;}',
      '@keyframes sg5DockUnfold{',
      'from{opacity:0;transform:translate3d(0,-10px,0) scaleY(.94);}',
      'to{opacity:1;transform:translate3d(0,0,0) scaleY(1);}',
      '}',
      'body.sg5-dock-on .a246-pill,body.sg5-dock-on .to-top{opacity:0 !important;pointer-events:none !important;}',
      '.sg5-dock-spacer{pointer-events:none;}',
      '@media (prefers-reduced-motion: reduce){',
      '#phSearchForm.sg5-dock{transition:none;}',
      '#phSearchForm.sg5-dock .ph-sug.open{animation:none;}',
      '}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ── 공개 ─────────────────────────────────────────────────────────── */
  window.SG5SearchDock = {
    version: 247,
    active: function () { return state !== 'off'; },
    docked: isDocked,
    open: function () { state = 'pending'; onOpenSearch(); },
    close: undock,
    fitSug: function () { if (isDocked()) fitSug(); },
    refresh: sync
  };

  style();
  pick();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { pick(); hook(); });
  } else {
    hook();
  }
  /* 앱 스크립트가 늦게 window.sg5OpenSearchFromRank 를 만들 수 있어 한 번 더 */
  setTimeout(function () { pick(); hook(); }, 600);
  setTimeout(function () { pick(); hook(); }, 2400);
})();
