/* ═══════════════════════════════════════════════════════════════════════════
   v249 · 핫픽스 — 오늘의 신문 모달 크기·흐림 복원 + 좌우 넘김 120Hz 복귀
   ───────────────────────────────────────────────────────────────────────────
   사용자 제보 (2026-12-08, v248.2 캡처)
     "오늘의 신문이 이상하네... 그리고 한장씩 넘어가는 건 되는데
      넘기는 감도가 다시 뻑뻑해."

   1) 신문 모달이 작게 축소·반투명하게 멈추던 문제
      · v222(리퀴드)·v248(카드 줌 모프) 두 곳이 '#newsModal' 을 겹침 화면으로
        잡아 카드 자리에서 확대하는 모프를 걸었고, 그 애니메이션이 시트 등장
        애니메이션과 겹치면서 축소·반투명 프레임에 머무는 경우가 있었다.
      · 두 모프에서 '#newsModal' / '#newsModalCard' 를 아예 제외했고
        (sg5-v222-liquid.js · sg5-v248-motion.js 수정),
        이 파일이 열릴 때 남은 인라인 변형·투명도·스크립트 애니메이션을 청소한다.
        → 시트 등장 모션만 남고, 카드는 언제나 꽉 찬 크기 · opacity 1 로 열린다.

   2) 좌우 넘김이 뻑뻑하던 문제
      · v248.2 는 손끝 반응을 위해 JS 가 scrollLeft 를 rAF 트윈으로 직접 그렸다
        (메인스레드 → 프레임 드랍 시 손가락보다 늦게 따라옴).
      · v249 는 가로 이동을 브라우저 컴포지터(120Hz) 네이티브 스크롤에 돌려주고,
        '한 제스처 한 장'은 CSS 로 못 박는다 —
          #newsFlipStage { scroll-snap-type: x mandatory }
          .nm-slide      { scroll-snap-stop: always }
        (sg5-v240-touch.js · sg5-v241-touch.js 의 가로 개입도 모두 껐다)

   · 새 api/*.js 없음 · 저장하는 개인 입력 없음 · v245~v248 기능은 건드리지 않는다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v249) return;
  window.__sg5v249 = 1;

  var V = 'v249';
  var D = document;
  function $(id) { return D.getElementById(id); }

  var CSS = `
/* ── 1) 기사 모달 — 네이티브 가로 스냅(120Hz) · 한 제스처 한 장 ─────────── */
html:root body #newsModalCard .nm-flip-stage,
html:root body #newsFlipStage {
  scroll-snap-type: x mandatory !important;
  touch-action: pan-x pan-y !important;
  overscroll-behavior-x: contain !important;
  overscroll-behavior-y: contain !important;
  scroll-behavior: auto !important;
  -webkit-overflow-scrolling: touch;
}
html:root body #newsModalCard .nm-flip-stage > .nm-slide,
html:root body #newsFlipStage > .nm-slide {
  scroll-snap-align: start !important;
  scroll-snap-stop: always !important;
  touch-action: pan-x pan-y !important;
}
html:root body #newsFlipStage img { -webkit-user-drag: none; user-select: none; }

/* 사진을 눌러 크게 보기(v233)가 살아 있게 — v241 이 사진에 걸어 둔
   pointer-events:none 을 풀어 준다. (끌기·선택은 위에서 막아 둔다) */
html:root body #newsFlipStage .nm-slide > .nm-figure,
html:root body #newsFlipStage .nm-slide > .nm-figure > .nm-img {
  pointer-events: auto !important;
}

/* ── 2) 신문 모달은 축소·흐림 없이 꽉 찬 크기로 ────────────────────────────
   줌 모프에서 제외했고(스크립트), 그래도 남은 값이 있으면 이 클래스로 눌러 둔다.
   (열려 있는 동안만 — 닫을 때 a249-clean 을 뗀다) */
html:root body #newsModalCard.a249-clean {
  transform: none !important;
  opacity: 1 !important;
  filter: none !important;
  pointer-events: auto !important;
}
html:root body #newsModalCard.a249-clean .a248-zoom { animation: none !important; }

/* ── 3) 모달 위에 떠 있는 알약·맨위로 버튼이 겹치지 않게
     (v246 챕터 알약 z-index 9340 · v231 MY BOX 캡슐 9350 은 모달 위로 떠서 글자를 가린다) ── */
body.news-modal-open .a246-pill,
body.news-modal-open #sg5StickyKpiCapsule,
body.news-modal-open .to-top {
  opacity: 0 !important;
  pointer-events: none !important;
  transition: opacity .16s ease;
}
`;

  function injectCss() {
    var el = $('sg5V249Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V249Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== V) { el.textContent = CSS; el.setAttribute('data-v', V); }
  }

  /* ══════════════════════════════════════════════════════════════════════════
     1) 신문 모달 청소 — 남은 변형·투명도·스크립트 애니메이션 걷어내기
     ══════════════════════════════════════════════════════════════════════════ */
  var timed = [];

  function clearInline(el) {
    if (!el || !el.style) return;
    var st = el.style;
    if (st.transform) st.transform = '';
    if (st.opacity) st.opacity = '';
    if (st.filter) st.filter = '';
    if (st.willChange) st.willChange = '';
    if (st.scale) st.scale = '';
    if (st.translate) st.translate = '';
    if (st.rotate) st.rotate = '';
    /* 줌 모프가 애니메이션을 꺼 둔 채 끝난 경우 — 시트 등장 모션을 되살린다 */
    if (st.animation === 'none') st.animation = '';
    /* 모프가 pointerEvents:none 을 켠 채 끝나면 버튼이 안 눌린다 */
    if (st.pointerEvents === 'none') st.pointerEvents = '';
  }

  function cancelMorphAnims(el, all) {
    if (!el || !el.getAnimations) return;
    var list;
    try { list = el.getAnimations(); } catch (e) { return; }
    for (var i = 0; i < list.length; i++) {
      var a = list[i];
      var isCss = (a.animationName !== undefined);   /* CSSAnimation 이면 이름이 있다 */
      if (isCss && !all) continue;                   /* 시트 등장 모션은 그대로 */
      try { a.cancel(); } catch (e) {}
    }
  }

  /* strict=false: 스크립트(WAAPI) 애니메이션과 인라인 값만 정리 — 시트 모션 유지
     strict=true : 그래도 축소·반투명이면 CSS 애니메이션까지 정리하고 클래스로 고정 */
  function heal(strict) {
    var modal = $('newsModal');
    var card = $('newsModalCard');
    if (!modal || !modal.classList.contains('open')) return;
    if (!card) return;

    cancelMorphAnims(card, strict);
    cancelMorphAnims(modal, strict);
    clearInline(card);
    clearInline(modal);

    if (card.classList.contains('a248-zoom') || card.classList.contains('a248-zoom-out')) {
      card.classList.remove('a248-zoom', 'a248-zoom-out');
    }

    if (!strict) return;

    var small = false, faded = false;
    try {
      var cw = card.getBoundingClientRect().width;
      var mw = modal.getBoundingClientRect().width;
      small = (mw > 40 && cw < mw * 0.9);
      faded = (parseFloat(getComputedStyle(card).opacity) || 1) < 0.95;
    } catch (e) {}
    if (!small && !faded) return;

    /* 애니메이션이 남아 있으면 그 상태로 굳는다 — 모두 취소하고 값을 못 박는다 */
    cancelMorphAnims(card, true);
    cancelMorphAnims(modal, true);
    clearInline(card);
    card.classList.add('a249-clean');
  }

  function scheduleHeal() {
    timed.forEach(function (t) { clearTimeout(t); });
    timed = [];
    [0, 90, 240, 460, 700, 1100].forEach(function (ms, i) {
      timed.push(setTimeout(function () { try { heal(i >= 4); } catch (e) {} }, ms));
    });
  }

  function clearClean() {
    var card = $('newsModalCard');
    if (card) card.classList.remove('a249-clean');
  }

  /* 기사 넘김 무대 — 예전 버전이 남긴 페이저 표시와 스냅 인라인 값을 지운다 */
  function resetStage() {
    var stage = $('newsFlipStage');
    if (!stage) return;
    if (stage.getAttribute('data-a248-pager')) stage.removeAttribute('data-a248-pager');
    if (stage.style.scrollSnapType) stage.style.scrollSnapType = '';
    if (stage.style.scrollBehavior) stage.style.scrollBehavior = '';
    if (stage.style.touchAction) stage.style.touchAction = '';
    for (var i = 0; i < stage.children.length; i++) {
      var s = stage.children[i];
      if (s && s.style && s.style.scrollSnapStop) s.style.scrollSnapStop = '';
    }
  }

  /* ══════════════════════════════════════════════════════════════════════════
     2) 한 제스처 한 장 — 아주 센 플릭이 두 장을 건너뛴 경우만 제자리로
        · 평소 손가락 이동·관성·스냅은 브라우저(120Hz)가 그대로 처리한다.
          이 파일은 넘김 도중에 아무것도 그리지 않는다.
        · scroll-snap-stop: always 로도 크롬이 아주 센 합성 플릭에서 두 칸을
          건너뛰는 경우가 있어(계측 재현), 손을 뗀 뒤 '멈춘 다음'에 한 번만 확인해
          두 칸 이상 움직였으면 한 칸으로 되돌린다. (넘김 감도에는 영향 없음)
     ══════════════════════════════════════════════════════════════════════════ */
  var G = { on: false, startPage: 0, x0: 0, y0: 0, moved: false, watch: 0, snapped: false };

  function stageW(st) { return Math.round(st.clientWidth) || 1; }
  function pageOf(st) { return Math.round(st.scrollLeft / stageW(st)); }
  function modalOpen() { var m = $('newsModal'); return !!(m && m.classList.contains('open')); }

  function watchSettle(st) {
    clearInterval(G.watch);
    var t0 = Date.now(), lastLeft = -1, sameCount = 0, fixed = false;
    G.watch = setInterval(function () {
      if (!st || !st.isConnected || !modalOpen()) { clearInterval(G.watch); G.watch = 0; return; }
      var left = Math.round(st.scrollLeft);
      if (left === lastLeft) sameCount++; else { sameCount = 0; lastLeft = left; }
      var page = pageOf(st);
      var gap = page - G.startPage;
      if (!fixed && sameCount >= 2 && Math.abs(gap) >= 2) {
        fixed = true;
        var w = stageW(st);
        var want = (G.startPage + (gap > 0 ? 1 : -1)) * w;
        try { st.scrollTo({ left: want, top: 0, behavior: 'smooth' }); } catch (e) { st.scrollLeft = want; }
        setTimeout(function () {
          if (!st.isConnected) return;
          if (Math.abs(st.scrollLeft - want) >= 1) { try { st.scrollLeft = want; } catch (e) {} }
        }, 320);
        setTimeout(function () {
          if (!st.isConnected) return;
          if (Math.abs(st.scrollLeft - want) >= 1) { try { st.scrollLeft = want; } catch (e) {} }
        }, 620);
      }
      if ((sameCount >= 2 && (fixed || Math.abs(gap) < 2)) || Date.now() - t0 > 2200) {
        clearInterval(G.watch); G.watch = 0;
      }
    }, 80);
  }

  function initOnePageGuard() {
    if (document.__sg5v249Guard) return;
    document.__sg5v249Guard = 1;

    D.addEventListener('touchstart', function (e) {
      if (!modalOpen() || !e.touches || e.touches.length !== 1) { G.on = false; return; }
      var t = e.target;
      if (!t || !t.closest || !t.closest('#newsFlipStage')) { G.on = false; return; }
      G.on = true; G.moved = false; G.snapped = false;
      G.x0 = e.touches[0].clientX; G.y0 = e.touches[0].clientY;
      var st = $('newsFlipStage');
      G.startPage = st ? pageOf(st) : 0;
    }, { capture: true, passive: true });

    D.addEventListener('touchmove', function (e) {
      if (!G.on || !e.touches || !e.touches.length) return;
      var p = e.touches[0];
      if (Math.abs(p.clientX - G.x0) > 24 && Math.abs(p.clientX - G.x0) > Math.abs(p.clientY - G.y0)) G.moved = true;
    }, { capture: true, passive: true });

    function end() {
      var on = G.on; G.on = false;
      if (!on || !G.moved) return;
      var st = $('newsFlipStage');
      if (st) watchSettle(st);
    }
    D.addEventListener('touchend', end, { capture: true, passive: true });
    D.addEventListener('touchcancel', function () { G.on = false; }, { capture: true, passive: true });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     3) 열림/닫힘 감시
     ══════════════════════════════════════════════════════════════════════════ */
  function watchModal() {
    var modal = $('newsModal');
    if (!modal) return;
    var wasOpen = modal.classList.contains('open');

    function sync() {
      var open = modal.classList.contains('open');
      if (open === wasOpen) return;
      wasOpen = open;
      if (open) {
        resetStage();
        scheduleHeal();
      } else {
        timed.forEach(function (t) { clearTimeout(t); });
        timed = [];
        clearClean();
      }
    }

    if ('MutationObserver' in window) {
      try { new MutationObserver(sync).observe(modal, { attributes: true, attributeFilter: ['class', 'style'] }); } catch (e) {}
    }
    /* 관측자가 붙기 전에 이미 열려 있었던 경우(캐시·딥링크) */
    if (wasOpen) { resetStage(); scheduleHeal(); }
  }

  /* 카드가 실제로 눌리지 않을 만큼 작아졌는지 — 화면이 다시 보일 때 한 번 더 확인 */
  function onVisible() {
    if (D.hidden) return;
    var modal = $('newsModal');
    if (modal && modal.classList.contains('open')) scheduleHeal();
  }

  function boot() {
    try { injectCss(); } catch (e) {}
    try { watchModal(); } catch (e) {}
    try { initOnePageGuard(); } catch (e) {}
    try { resetStage(); } catch (e) {}
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { setTimeout(boot, 240); });
  D.addEventListener('visibilitychange', onVisible);

  window.SG5V249 = {
    version: V,
    heal: function (strict) { try { heal(strict !== false); } catch (e) {} },
    resetStage: resetStage,
    state: function () {
      var card = $('newsModalCard'), modal = $('newsModal');
      if (!modal || !card) return null;
      var cs = null;
      try { cs = getComputedStyle(card); } catch (e) {}
      return {
        open: modal.classList.contains('open'),
        clean: card.classList.contains('a249-clean'),
        opacity: cs ? cs.opacity : '',
        transform: cs ? cs.transform : '',
        w: Math.round(card.getBoundingClientRect().width),
        modalW: Math.round(modal.getBoundingClientRect().width)
      };
    }
  };
})();
