/* ═══════════════════════════════════════════════════════════════════════════
   v261 · 기사 넘김 보장 + 확대 뷰 합성 비용 제거
   ───────────────────────────────────────────────────────────────────────────
   사용자 제보 (2026-12-09 11:02)
     "뉴스기사 슬라이딩이 안되네. 그리고 사진확대해서 볼때 여전히 버벅거려.
      120hz 부드러움일 필요해"

   계측 (Playwright · CDP Input.dispatchTouchEvent, 라이브 v258.2)
     · 402×874 라이트/다크: 기사 모달에서 손가락 가로 이동 280px → scrollLeft
       1910 → 2292 (정확히 1장, 382px). 네이티브 가로 스냅은 정상 동작한다.
     · 그런데 같은 조건에서 10회 중 1회, 손가락이 280px 움직였는데도
       scrollLeft 가 전혀 변하지 않았다(= 그 제스처만 완전히 먹힘).
       → 기기·웹뷰에 따라 가로 스크롤이 통째로 막히는 경우가 있다.
         (기사마다 세로로 넘치는 .nm-slide 안쪽 스크롤이 제스처를 먼저
          가져가는 중첩 스크롤 문제가 대표적이다. 사진이 들어오면서 슬라이드
          세로 길이가 커져 이 경쟁이 잦아졌다 — 현재 기사 슬라이드는
          세로로 최대 436px 넘친다.)
     · 확대 뷰: #nmImgZoom 은 자기 backdrop-filter 를 껐지만(v257), 그 아래
       전면 스크림(#newsModal = .news-modal-backdrop)의 saturate(130%) blur(7px)
       이 살아 있어 97% 어두운 막 아래에서도 매 프레임 다시 합성된다.
       확대한 사진에는 box-shadow 0 30px 80px -26px 이 붙어(v256 이 오히려
       키웠다) 확대·이동하는 레이어마다 80px 흐림 그림자를 다시 그린다.

   v261 이 하는 일
     1) 가로 넘김 — 브라우저 네이티브 스크롤(120Hz)이 계속 주인공이다.
        다만 한 제스처 동안 스크롤 이벤트가 한 번도 없었다면(브라우저가
        넘김을 막은 경우) 그 제스처만 손가락 1:1 로 직접 옮기고, 손을 떼면
        정확히 한 장에 맞춘다. 네이티브가 도는 기기에서는 이 코드가 아무것도
        하지 않으므로 v229~v249 의 감도는 그대로다.
     2) 기사 사진(.nm-figure·.nm-img)이 드래그·이미지 끌기·콜아웃으로
        제스처를 가져가지 않게 touch-action·user-drag 를 못 박는다.
     3) 확대 뷰가 열려 있는 동안 뒤 스크림의 전면 흐림을 끈다(보이지 않는 비용).
     4) 확대한 사진의 그림자를 없앤다(합성 레이어 재도색 제거).
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v261) return;
  window.__sg5v261 = 1;

  var V = 'v261';
  var D = document;

  var CSS = `
/* ── 1) 기사 사진이 넘김 제스처를 가로채지 않게 ─────────────────────────── */
html:root body #newsFlipStage .nm-figure,
html:root body #newsFlipStage .nm-figure > .nm-img {
  touch-action: pan-x pan-y !important;
  -webkit-user-drag: none !important;
  -webkit-touch-callout: none !important;
  -webkit-user-select: none !important;
  user-select: none !important;
}

/* ── 2) 사진 확대 뷰가 열려 있는 동안 뒤 스크림의 전면 흐림을 끈다 ─────────
   (#nmImgZoom 이 97% 어두운 막으로 덮고 있어 화면은 그대로다) */
html:root body.nmz-on .news-modal-backdrop {
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
@supports selector(body:has(.x)) {
  html:root body:has(#nmImgZoom.open) .news-modal-backdrop {
    -webkit-backdrop-filter: none !important;
    backdrop-filter: none !important;
  }
}
html:root body.nmz-on #newsModalCard .nm-slide { overflow-y: hidden !important; }

/* 네이티브가 막힌 제스처를 직접 옮기는 동안만 스냅을 끈다 (손가락 1:1 추종) */
html:root body #newsFlipStage.sg5-pan {
  scroll-snap-type: none !important;
  scroll-behavior: auto !important;
}
html:root body #newsFlipStage.sg5-pan > .nm-slide {
  scroll-snap-stop: normal !important;
}

/* ── 3) 확대한 사진에는 그림자를 두지 않는다 ─────────────────────────────
   transform 으로 확대되는 레이어에 80px 흐림 그림자가 붙으면 이동할 때마다
   그 그림자를 다시 그린다. */
html:root body #nmImgZoom.nmz-zoom img {
  box-shadow: none !important;
  background: transparent !important;
}

@media (prefers-reduced-motion: reduce) {
  html:root body #nmImgZoom.nmz-zoom img { box-shadow: none !important; }
}
`;

  function injectCss() {
    var el = D.getElementById('sg5V261Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V261Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== V) { el.textContent = CSS; el.setAttribute('data-v', V); }
  }

  /* ══════════════════════════════════════════════════════════════════════════
     가로 넘김 — 네이티브 우선, 막힌 제스처만 직접
     ══════════════════════════════════════════════════════════════════════════ */
  function stage() { return D.getElementById('newsFlipStage'); }
  function modalOpen() { var m = D.getElementById('newsModal'); return !!(m && m.classList.contains('open')); }
  function zoomOpen() { return !!D.querySelector('#nmImgZoom.open'); }
  function pageW(st) { return Math.round(st.clientWidth) || 1; }
  function pages(st) { return st.children ? st.children.length : 1; }

  var G = {
    on: false, js: false, sawScroll: false, horiz: 0, pending: 0, frames: 0,
    x0: 0, y0: 0, dx: 0, dy: 0, left0: 0, page0: 0, t0: 0, raf: 0, watch: 0
  };

  var API = { version: V, mode: 'idle', steps: 0 };
  window.SG5V261 = API;

  function onStageScroll() { if (G.on) G.sawScroll = true; }

  function goPage(st, page) {
    var n = pages(st);
    if (page < 0) page = 0;
    if (page > n - 1) page = n - 1;
    var left = page * pageW(st);
    try { st.scrollTo({ left: left, top: 0, behavior: 'smooth' }); }
    catch (e) { st.scrollLeft = left; }
    /* 스냅이 애니메이션을 따라오지 못하는 브라우저에서도 반드시 도착시킨다 */
    setTimeout(function () {
      if (!st.isConnected) return;
      if (Math.abs(st.scrollLeft - left) >= 2) { try { st.scrollLeft = left; } catch (e) {} }
    }, 380);
  }

  function paint() {
    G.raf = 0;
    var st = stage();
    if (!st || !G.on || !G.js) return;
    var w = pageW(st);
    var max = Math.max(0, st.scrollWidth - st.clientWidth);
    var v = G.left0 - G.dx;
    if (v < 0) v = 0;
    if (v > max) v = max;
    st.scrollLeft = v;
    if (G.js) G.raf = requestAnimationFrame(paint);
    void w;
  }

  /* 막힘 판정 — 손가락이 가로로 움직이기 시작한 뒤 '프레임 3장' 동안
     스크롤 이벤트도 없고 scrollLeft 도 그대로면 그 브라우저는 이 제스처를
     스크롤로 쓰지 않은 것이다. (ms 가 아니라 프레임 수로 세어 60/120Hz 모두 같게) */
  function watchLoop() {
    G.watch = 0;
    var st = stage();
    if (!G.on || !st) return;
    if (!G.js && G.pending && !G.sawScroll && Math.abs(st.scrollLeft - G.left0) < 6) {
      G.frames++;
      if (G.frames >= 3) enterJs(st);
    }
    if (G.on && !G.js) G.watch = requestAnimationFrame(watchLoop);
  }

  function enterJs(st) {
    if (G.js || !G.on || !st) return;
    G.js = true;
    G.pending = 0;
    API.mode = 'js';
    try { st.classList.add('sg5-pan'); st.style.scrollSnapType = 'none'; } catch (e2) {}
    if (!G.raf) G.raf = requestAnimationFrame(paint);
  }

  function start(e) {
    if (!modalOpen() || zoomOpen()) { G.on = false; return; }
    if (!e.touches || e.touches.length !== 1) { G.on = false; return; }
    var t = e.target;
    if (!t || !t.closest || !t.closest('#newsFlipStage')) { G.on = false; return; }
    var st = stage();
    if (!st) { G.on = false; return; }
    G.on = true; G.js = false; G.sawScroll = false; G.horiz = 0;
    G.pending = 0; G.frames = 0;
    G.x0 = e.touches[0].clientX; G.y0 = e.touches[0].clientY;
    G.dx = 0; G.dy = 0;
    G.left0 = st.scrollLeft;
    G.page0 = Math.round(st.scrollLeft / pageW(st));
    G.t0 = performance.now();
    API.mode = 'native';
    if (!G.watch) G.watch = requestAnimationFrame(watchLoop);
  }

  function move(e) {
    if (!G.on || !e.touches || e.touches.length !== 1) return;
    var st = stage();
    if (!st) return;
    var p = e.touches[0];
    var dx = p.clientX - G.x0, dy = p.clientY - G.y0;
    var adx = Math.abs(dx), ady = Math.abs(dy);
    if (!G.horiz && adx > 10 && adx > ady * 1.15) G.horiz = 1;
    if (!G.horiz) { G.dy = dy; return; }
    G.dx = dx; G.dy = dy;

    if (!G.js && adx >= 16) {
      G.pending = 1;
      if (!G.watch) G.watch = requestAnimationFrame(watchLoop);
    }
    if (G.js) {
      if (e.cancelable) e.preventDefault();
      if (!G.raf) G.raf = requestAnimationFrame(paint);
    }
  }

  function end() {
    if (!G.on) return;
    var st = stage();
    var wasJs = G.js, dx = G.dx, dy = G.dy, saw = G.sawScroll;
    var page0 = G.page0, left0 = G.left0;
    G.on = false; G.js = false; G.horiz = 0; G.pending = 0; G.frames = 0;
    if (G.raf) { cancelAnimationFrame(G.raf); G.raf = 0; }
    if (G.watch) { cancelAnimationFrame(G.watch); G.watch = 0; }
    if (!st) return;
    var w = pageW(st);

    if (wasJs) {
      try { st.style.scrollSnapType = ''; st.classList.remove('sg5-pan'); } catch (e) {}
      var page = page0;
      if (Math.abs(dx) > Math.abs(dy) || Math.abs(dy) < 24) {
        if (dx < -w * 0.14) page = page0 + 1;
        else if (dx > w * 0.14) page = page0 - 1;
      }
      goPage(st, page);
      API.steps++;
      API.mode = 'js-done';
      return;
    }

    /* v274 — 브라우저가 제스처를 '일부만' 처리하고 제자리로 되돌린 경우(실측 10회 중 1~2회).
       손가락이 한 장의 18% 넘게 움직였는데 0.4초 뒤에도 같은 장에 머물러 있으면
       그 한 장만 정확히 넘긴다. 이미 넘어갔거나 스냅 중이면 손대지 않는다. */
    function rescue() {
      if (Math.abs(dx) < w * 0.18 || Math.abs(dx) < Math.abs(dy)) return;
      setTimeout(function () {
        if (!st.isConnected || !modalOpen() || zoomOpen() || G.on) return;
        var pageNow = Math.round(st.scrollLeft / w);
        if (pageNow !== page0) return;                      /* 넘어갔다 */
        if (Math.abs(st.scrollLeft - page0 * w) > 4) return; /* 아직 스냅 중 */
        goPage(st, page0 + (dx < 0 ? 1 : -1));
        API.steps++;
        API.mode = 'native-rescue';
      }, 400);
    }
    if (saw) { API.mode = 'native-done'; rescue(); return; }   /* 브라우저가 넘겼다 */

    /* 브라우저가 아무것도 하지 않은 제스처 — 한 장만 정확히 넘긴다.
       (판정은 한 박자 뒤에: 컴포지터 스크롤이 touchend 뒤에 시작되는 기기) */
    var dxEnd = dx, dyEnd = dy;
    setTimeout(function () {
      if (!st.isConnected || !modalOpen() || zoomOpen()) return;
      if (G.on) return;                                  /* 새 제스처가 시작됐다 */
      if (Math.abs(st.scrollLeft - left0) > 6) return;    /* 그새 브라우저가 넘겼다 */
      if (Math.abs(dxEnd) < 40 || Math.abs(dxEnd) < Math.abs(dyEnd)) return;
      goPage(st, page0 + (dxEnd < 0 ? 1 : -1));
      API.steps++;
      API.mode = 'step';
    }, 90);
    void w;
  }

  function bind() {
    var st = stage();
    if (!st || st.__sg5v261Bound) return;
    st.__sg5v261Bound = 1;
    st.addEventListener('scroll', onStageScroll, { passive: true });
  }

  function boot() {
    try { injectCss(); } catch (e) {}
    try { bind(); } catch (e) {}
    D.addEventListener('touchstart', start, { capture: true, passive: true });
    D.addEventListener('touchmove', function (e) {
      /* 네이티브가 막힌 제스처에서만 preventDefault 를 부른다 */
      move(e);
    }, { capture: true, passive: false });
    D.addEventListener('touchend', end, { capture: true, passive: true });
    D.addEventListener('touchcancel', function () {
      var st = stage();
      if (G.js && st) { try { st.style.scrollSnapType = ''; st.classList.remove('sg5-pan'); } catch (e) {} goPage(st, G.page0); }
      if (G.raf) { cancelAnimationFrame(G.raf); G.raf = 0; }
      if (G.watch) { cancelAnimationFrame(G.watch); G.watch = 0; }
      G.on = false; G.js = false; G.horiz = 0; G.pending = 0; G.frames = 0;
    }, { capture: true, passive: true });
    /* 모달이 다시 열리면 새 슬라이드가 만들어지므로 스크롤 감시를 다시 건다 */
    if (window.MutationObserver) {
      try {
        new MutationObserver(function () { bind(); })
          .observe(D.getElementById('newsModal') || D.body, { childList: true, subtree: true });
      } catch (e) {}
    }
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
