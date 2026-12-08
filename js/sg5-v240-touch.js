/* ═══════════════════════════════════════════════════════════════════════════
   v240 · 손끝이 곧 화면 — 브라우저 네이티브 스크롤 복원 · 탭 전환 부드럽게
   ───────────────────────────────────────────────────────────────────────────
   사용자 제보 (2026-12-08)
     "현재 뉴스공간이 오르락 내리락하는데 버벅거리면서 작동이 제대로 안되네.
      오늘의 뉴스 터치 민감도는 여전히 느려."
     "아래 홈버튼, 지도, 검색, 커뮤니티 등 터치 후 화면 이동과정이 버벅거리면서
      이동하네. 최신 아이폰처럼 부드럽게 이동되었으면 해"

   무엇이 문제였나 (v239)
     · #newsPaperRoot · .np-item · .nm-slide 에 touch-action:none !important 를 걸어
       브라우저의 컴포지터 스레드 스크롤(120Hz)을 끄고, 메인스레드 pointermove 마다
       window.scrollTo / scrollTop 을 직접 옮겼다.
     · 그런데 이 페이지의 html 에는 scroll-behavior:smooth 가 걸려 있다.
       → 매 프레임 새 목표로 '부드러운 스크롤'이 다시 예약되어 손가락보다 늦게 따라오고,
         손을 떼면 관성과 애니메이션이 겹쳐 화면이 앞뒤로 튀었다. (오르락내리락)
     · 포인터 카운터(active++)가 pointerup 을 놓치면 2 이상으로 굳어 엔진이 죽고,
       그 뒤로는 스크롤이 아예 먹지 않았다. (작동이 제대로 안 됨)

   v240 에서는
     1) 뉴스 목록 · 기사 모달의 세로/가로 스크롤을 **전부 브라우저에 돌려준다.**
        touch-action: pan-y (목록) · pan-x pan-y (기사 모달) 로 축만 알려 주고,
        JS 스크롤·관성·포인터 카운터는 모두 걷어냈다.
     2) 뉴스 화면에서는 html scroll-behavior:auto — 중간에 끼어드는 '부드러운 스크롤'
        예약이 없다. (손가락 1px = 화면 1px)
     3) .np-item 누름 피드백은 pointerdown 즉시 0ms, transform 한 번만.
     4) 하단 탭바는 touch-action:manipulation + 누르는 즉시 opacity 피드백.
        탭 전환 스크롤은 index.html 의 sg5ScrollInstant 로 '즉시' 이동하고,
        전환 모션은 transform·opacity 만 쓰는 260ms 로 줄였다. (index.html 쪽 수정)
   기존 디자인(스노우·리퀴드 글래스)과 v235 · v237 · v238 · v239 기능은 건드리지 않는다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v240) return;
  window.__sg5v240 = 1;

  var V = 'v240';
  function $(id) { return document.getElementById(id); }

  var CSS = `
/* ── 1) 오늘의 신문 목록 — 세로는 브라우저가 그대로 (터치 슬롭·탭 지연 없음) ── */
#newsPaperRoot,
#newsPaperRoot .np-item,
.news-paper {
  touch-action: pan-y;
}
#newsPaperRoot .np-item { -webkit-tap-highlight-color: transparent; }
/* 누름 피드백 — pointerdown 즉시(0ms), 합성 속성 하나만 */
.np-item {
  transition: transform 120ms cubic-bezier(.22,1,.36,1),
              background 120ms ease, border-color 120ms ease;
}
.np-item.is-press,
.np-item:active {
  transform: scale(.994);
  transition-duration: 0s !important;
}
.np-item.is-press .np-hl,
.np-item:active .np-hl { text-decoration-thickness: 2px; }

/* ── 2) 기사 모달 — 가로 스냅 · 세로 읽기 모두 네이티브 ──────────────────── */
/* index.html 의 뒤쪽 스타일 블록이 touch-action:auto 를 지정하고 있어,
   그보다 뒤에 주입되도록 !important 로 확실히 덮어쓴다. */
#newsModalCard .nm-flip-stage,
#newsFlipStage {
  touch-action: pan-x pan-y !important;
  overscroll-behavior-x: contain;
  overscroll-behavior-y: contain;
  -webkit-overflow-scrolling: touch;
  scroll-behavior: auto;
}
#newsModalCard .nm-slide,
#newsFlipStage .nm-slide {
  touch-action: pan-x pan-y !important;
  overscroll-behavior-y: contain;
  -webkit-overflow-scrolling: touch;
}

/* ── 3) 뉴스 화면에서는 페이지 스크롤도 즉시 ────────────────────────────── */
html.sg5-news-scroll,
html.sg5-news-scroll body { scroll-behavior: auto !important; }

/* ── 4) 하단 탭바 — 300ms 탭 지연 제거 + 누르는 즉시 반응 ───────────────── */
.rv-tabbar,
.rv-tabbar-in,
.rv-tab { touch-action: manipulation; }
.rv-tab { -webkit-tap-highlight-color: transparent; }
.rv-tab.is-press { opacity: .55; transition-duration: 0s !important; }
.rv-tab.is-active.is-press { opacity: .7; }

/* ── 5) 탭 전환 중에는 섹션 등장 모션을 끈다 ─────────────────────────────── */
/* 새 화면의 섹션이 수십 개 동시에 opacity 0→1 · translateY 로 떠오르면
   화면 전체를 매 프레임 다시 그리느라 전환이 끊긴다.
   (index.html 의 sg5TabMotion 이 전환 중 body.sg5-tab-moving 을 붙인다) */
body.sg5-tab-moving .reveal,
body.sg5-tab-moving .section { transition: none !important; }

@media (prefers-reduced-motion: reduce) {
  .np-item, .np-item.is-press, .np-item:active { transition: none !important; transform: none !important; }
  .rv-tab.is-press, .rv-tab.is-active.is-press { opacity: 1; }
}
`;

  function injectCss() {
    var el = $('sg5V240Css');
    if (!el) {
      el = document.createElement('style');
      el.id = 'sg5V240Css';
      (document.head || document.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== V) { el.textContent = CSS; el.setAttribute('data-v', V); }
  }

  /* ── 뉴스 화면 판별 → html.sg5-news-scroll ─────────────────────────────── */
  function newsActive() {
    var pane = $('pane-market');
    var sub = $('mkt-news');
    if (!pane || !sub) return false;
    if (pane.classList.contains('is-active') && sub.classList.contains('is-active')) return true;
    /* 오늘의 신문 목록이 화면에 떠 있으면(해시·푸시로 바로 온 경우) 그것도 뉴스 화면 */
    var paper = $('newsPaperRoot');
    if (paper && paper.getClientRects().length) {
      var r = paper.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight;
    }
    return false;
  }

  var scrollClassOn = null;
  function syncNewsScroll() {
    var on = false;
    try { on = newsActive(); } catch (e) { on = false; }
    if (on === scrollClassOn) return;
    scrollClassOn = on;
    document.documentElement.classList.toggle('sg5-news-scroll', on);
  }

  /* v239 가 요소에 남겨 둔 인라인 touch-action:none 을 지운다 (한 번) */
  function clearInlineTouch() {
    var paper = $('newsPaperRoot');
    if (paper && paper.style.touchAction) paper.style.touchAction = '';
    var stage = $('newsFlipStage');
    if (!stage) return;
    for (var i = 0; i < stage.children.length; i++) {
      var s = stage.children[i];
      if (s && s.style && s.style.touchAction) s.style.touchAction = '';
    }
  }

  /* ── .np-item 누름 피드백 (v233 이 바인딩하지 못했을 때의 안전망) ────────── */
  function initPress() {
    if (document.__sg5PressBound) return;
    document.__sg5PressBound = 1;
    var cur = null, timer = 0;
    function clear() {
      clearTimeout(timer);
      if (cur) { cur.classList.remove('is-press'); cur = null; }
    }
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      var t = e.target && e.target.closest ? e.target.closest('.np-item') : null;
      if (!t) { clear(); return; }
      clear();
      cur = t;
      t.classList.add('is-press');
      timer = setTimeout(clear, 900);
    }, { capture: true, passive: true });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
      document.addEventListener(ev, function () { clear(); }, { capture: true, passive: true });
    });
  }

  /* ── 하단 탭 — 누르는 즉시 opacity 피드백 ──────────────────────────────── */
  function initTabPress() {
    if (document.__sg5TabPress) return;
    document.__sg5TabPress = 1;
    var cur = null, timer = 0;
    function clear() {
      clearTimeout(timer);
      if (cur) { cur.classList.remove('is-press'); cur = null; }
    }
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      var t = e.target && e.target.closest ? e.target.closest('.rv-tab') : null;
      if (!t) { clear(); return; }
      clear();
      cur = t;
      t.classList.add('is-press');
      timer = setTimeout(clear, 400);
    }, { capture: true, passive: true });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
      document.addEventListener(ev, function () { clear(); }, { capture: true, passive: true });
    });
  }

  /* ── 기사 넘김 — 짧은 스와이프도 한 장씩 ────────────────────────────────
     스크롤 자체는 브라우저가 한다(손가락 1:1). 다만 네이티브 스냅은 페이지 폭의
     절반을 넘겨야 넘어가서, 예전 v239 의 '조금만 밀어도 한 장' 감각보다 둔하다.
     → 손을 뗐는데도 스냅이 제자리로 돌아왔을 때만, 기존 '다음/이전' 버튼과
       같은 경로로 한 장 넘긴다. (DOM·스크롤은 그대로, 이동만 v229 스무스) */
  function initArticleSwipe() {
    if (document.__sg5ArtSwipe) return;
    document.__sg5ArtSwipe = 1;
    var sw = null;

    /* 네이티브 스크롤이 시작되면 브라우저는 pointer 이벤트를 cancel 한다.
       그래서 손을 뗐는지는 touch 이벤트로 받는다. */
    document.addEventListener('touchstart', function (e) {
      var st = $('newsFlipStage');
      var t = e.target;
      if (!st || !t || !t.closest || !t.closest('#newsFlipStage')) { sw = null; return; }
      if (e.touches.length !== 1) { sw = null; return; }        /* 두 손가락(사진 확대)은 그만 */
      var p = e.touches[0];
      var w = Math.round(st.clientWidth) || 1;
      sw = { x: p.clientX, y: p.clientY, i0: Math.round(st.scrollLeft / w), stage: st };
    }, { capture: true, passive: true });

    document.addEventListener('touchend', function (e) {
      var s = sw; sw = null;
      if (!s || !e.changedTouches || e.changedTouches.length !== 1) return;
      /* v248 — 기사 넘김을 v241 의 직접 그리는 페이저가 맡으면 여기서는 손을 뗀다
         (두 곳이 함께 넘겨 '한 번에 두 장'이 되던 원인) */
      if (s.stage && s.stage.getAttribute('data-a248-pager') === '1') return;
      var p = e.changedTouches[0];
      var dx = p.clientX - s.x;
      var dy = Math.abs(p.clientY - s.y);
      if (Math.abs(dx) < 46 || Math.abs(dx) < dy * 1.2) return;   /* 탭·세로 읽기 */
      var dir = dx < 0 ? 1 : -1;
      setTimeout(function () {
        var st = s.stage;
        if (!st || !st.isConnected) return;
        if (document.body && document.body.classList.contains('nmz-on')) return;
        var w = Math.round(st.clientWidth) || 1;
        if (Math.round(st.scrollLeft / w) !== s.i0) return;        /* 이미 네이티브가 넘겼다 */
        var btn = $(dir > 0 ? 'newsNextBtn' : 'newsPrevBtn');
        if (!btn || btn.classList.contains('is-disabled')) return;
        try { btn.click(); } catch (err) {}
      }, 170);
    }, { capture: true, passive: true });

    document.addEventListener('touchcancel', function () { sw = null; }, { capture: true, passive: true });
  }

  /* ── 관찰 — 탭·서브탭이 바뀔 때마다 뉴스 화면 여부를 다시 판단 ─────────── */
  function watch() {
    var mo = ('MutationObserver' in window) ? new MutationObserver(function () {
      try { syncNewsScroll(); } catch (e) {}
    }) : null;
    var targets = [$('pane-market'), $('mkt-news'), document.body];
    for (var i = 0; i < targets.length; i++) {
      if (mo && targets[i]) {
        try { mo.observe(targets[i], { attributes: true, attributeFilter: ['class', 'data-rv-tab', 'hidden', 'style'] }); }
        catch (e) {}
      }
    }
    document.addEventListener('click', function () { setTimeout(syncNewsScroll, 60); }, { passive: true });
    window.addEventListener('resize', syncNewsScroll, { passive: true });
    /* 기사 모달이 열리면 슬라이드가 새로 만들어지므로 그때 인라인 값을 다시 지운다 */
    document.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('.np-item')) setTimeout(clearInlineTouch, 120);
    }, { passive: true });
  }

  function boot() {
    try { injectCss(); } catch (e) {}
    try { initPress(); } catch (e) {}
    try { initTabPress(); } catch (e) {}
    try { initArticleSwipe(); } catch (e) {};
    try { clearInlineTouch(); } catch (e) {}
    try { syncNewsScroll(); } catch (e) {}
    try { watch(); } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { try { boot(); } catch (e) {} });

  window.SG5V240 = {
    version: V,
    newsActive: function () { try { return newsActive(); } catch (e) { return false; } },
    sync: function () { try { syncNewsScroll(); } catch (e) {} },
    clearInlineTouch: clearInlineTouch
  };
})();
