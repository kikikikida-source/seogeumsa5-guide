/* ═══════════════════════════════════════════════════════════════════════════
   v276 · 사이트 경량화 · 쫀쫀한 터치 · 뉴스 초경량 격리
   ───────────────────────────────────────────────────────────────────────────
   [제보] 2026-12-10 사용자
     "왜 이렇게 무겁고 묵직하고 버벅거리는지 모르겠어. 아이폰 ios수준까지는
      못하더라도 네이버 수준만 되어도 될 것 같은데… 뉴스기사도 너무 버벅대는
      것 같고 터치감도가 쫀쫀함이 없어."
   ───────────────────────────────────────────────────────────────────────────
   [프로파일링 — v275 라이브, 390×844, CPU 4배 감속(Playwright/Chromium)]
     · 스크롤 2.5초에 프레임 4~5장(≈2fps). 한 프레임의 절반이 'style 재계산',
       나머지 절반이 layout 을 강제하는 JS 읽기.
     · 문서 크기: 노드 30,253 · CSS 규칙 11,312 · backdrop-filter 130개(화면 안 102)
       · will-change 107개 · 살아 있는 애니메이션 117개.
     · getBoundingClientRect 1,467회 + getComputedStyle 1,309회 / 2.2초.
       (한 번 읽을 때마다 문서 전체를 다시 칠한다: 재계산 310회)
     · 가만히 있어도(idle) 3초에 1.8초를 CPU 가 일한다 — 3D 일조량 캔버스가
       화면 밖에서도 매 프레임 그리고, 지도 핀 정리·겹침 화면 감시가 250ms 마다
       문서를 훑는다. 메인 스레드가 늘 바빠서 손끝이 '물러' 있다.
   ───────────────────────────────────────────────────────────────────────────
   [이 모듈이 하는 일]
     1) 화면 밖 페인트·레이아웃 격리 — 긴 섹션 content-visibility, 무거운 장식은
        IntersectionObserver 로 보일 때만 그린다(모듈 쪽 게이트는 각 파일에서).
     2) backdrop-filter 130 → 유리 3곳(상단바·하단 탭바·시트 막)만 남긴다.
        상단바는 '정지 시 반투명 너머로 비치는' 느낌을 그대로 유지.
     3) 쫀쫀한 터치 — 전역 touch-action:manipulation, pointerdown 즉시 눌림,
        스크롤이 시작되면 즉시 취소(GPU transform/opacity 70ms).
     4) 뉴스 모달 초경량 격리 — 뒤 앱(3만 노드)을 visibility:hidden + inert 로
        페인트에서 빼고, 앱에 걸려 있던 filter:blur(5px)(전체 화면 재래스터)를
        없앤다. 모달은 독립된 가벼운 페이지처럼 돈다.
     5) 프레임당 스크롤 위치 1회 읽기 — SG5Perf.y() 로 모듈들이 캐시를 함께 쓴다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v276) return;
  window.__sg5v276 = 1;

  var W = window, D = document;
  function safe(n, fn) { try { return fn(); } catch (e) { if (W.console && console.warn) console.warn('[v276] ' + n, e && e.message); } }

  /* ── 0) 프레임당 스크롤 위치 한 번만 읽기 ───────────────────────────────
     pageYOffset 을 읽으면 그 순간 문서 전체를 다시 배치한다. 스크롤 중에는
     프레임마다 한 번만 읽고, 모듈들은 이 값을 함께 쓴다. */
  var cy = 0, cat = 0, active = 0, rafId = 0, stopT = 0;
  function tickFrame() {
    rafId = 0;
    cy = W.pageYOffset || (D.documentElement && D.documentElement.scrollTop) || 0;
    cat = performance.now();
    if (active) rafId = W.requestAnimationFrame(tickFrame);
  }
  function onScroll() {
    active = 1;
    if (!rafId) rafId = W.requestAnimationFrame(tickFrame);
    clearTimeout(stopT);
    stopT = setTimeout(function () { active = 0; }, 260);
  }
  W.addEventListener('scroll', onScroll, { passive: true, capture: true });
  W.addEventListener('touchstart', function () {
    /* 스크롤이 곧 시작될 수 있다 — 첫 프레임부터 캐시가 준비돼 있게 */
    active = 1;
    if (!rafId) rafId = W.requestAnimationFrame(tickFrame);
  }, { passive: true, capture: true });

  function y() {
    /* 스크롤이 진행 중이면 '이번 프레임에 읽어 둔 값'을 그대로 준다.
       (한 프레임 안에서 여러 모듈이 각자 pageYOffset 을 읽으면, 그때마다 문서 전체를
        다시 배치한다 — 실측 스크롤 2.5초에 1.3초가 이 읽기였다) */
    if (active) return cy;
    return W.pageYOffset || (D.documentElement && D.documentElement.scrollTop) || 0;
  }

  /* ── 1) 스타일 — 유리 3곳만 남긴다 · 터치 · 눌림 ───────────────────────── */
  var KEEP = '#rvHeader,.rv-tabbar,.rv-tabbar-in,.rv-sheet-bg,.news-modal-backdrop,.att-mbg,' +
             '.cmt-photo-modal,.sky-sheet-bg,.um-layer-scrim,#nmImgZoom,.jb-sheet-bg,.sg5v-backdrop';
  var CSS = [
    /* 1-a. 전부 끄고, 유리 3곳만 되살린다(백드롭 필터는 GPU 합성 레이어를 하나씩 만든다) */
    'html body *:not(' + KEEP.split(',').join('):not(') + '){' +
      '-webkit-backdrop-filter:none!important;backdrop-filter:none!important}',

    /* 상단바 — 정지해 있을 때 반투명 너머로 내용이 비치는 느낌은 그대로 */
    'html body #rvHeader{-webkit-backdrop-filter:saturate(180%) blur(20px)!important;' +
      'backdrop-filter:saturate(180%) blur(20px)!important;background-image:linear-gradient(180deg,rgba(255,255,255,.62),rgba(255,255,255,.34))!important}',
    'html body[data-theme="dark"] #rvHeader,html[data-theme="dark"] body #rvHeader{-webkit-backdrop-filter:saturate(180%) blur(20px)!important;backdrop-filter:saturate(180%) blur(20px)!important;background-image:linear-gradient(180deg,rgba(12,21,34,.66),rgba(12,21,34,.36))!important}',
    /* 하단 탭바 */
    'html body .rv-tabbar,html body .rv-tabbar-in{-webkit-backdrop-filter:saturate(180%) blur(18px)!important;backdrop-filter:saturate(180%) blur(18px)!important}',
    /* 시트를 덮는 막 — 한 번에 하나만 뜬다 */
    'html body .rv-sheet-bg,html body .news-modal-backdrop,html body .att-mbg,html body .cmt-photo-modal,' +
      'html body .sky-sheet-bg,html body .um-layer-scrim,html body #nmImgZoom{-webkit-backdrop-filter:blur(10px)!important;backdrop-filter:blur(10px)!important}',

    /* 1-b. 블러를 걷어낸 자리의 배경색은 손대지 않는다 — 원래 반투명 판 색이
       그대로 남아 글자 대비가 유지된다(흰 판으로 덮으면 사진 위 캡션이 묻힌다). */

    /* 1-c. 쫀쫀한 터치 — 300ms 더블탭 지연 제거, 회색 번쩍임 제거 */
    'html,body,button,a,input,select,textarea,label,summary,[role="button"],.rv-tab,.rv-util,' +
      '.card,.section-kicker{touch-action:manipulation;-webkit-tap-highlight-color:transparent}',

    /* 1-d. 누름 피드백 — pointerdown 즉시, GPU transform/opacity 만 70ms */
    'html body .sg5-pressing{transform:scale(.972)!important;opacity:.74!important;' +
      'transition:transform 70ms cubic-bezier(.2,.7,.3,1),opacity 70ms linear!important;' +
      'will-change:transform,opacity}',
    'html body .sg5-pressing-off{transform:none!important;opacity:1!important;' +
      'transition:transform 110ms cubic-bezier(.2,.7,.3,1),opacity 110ms linear!important}',

    /* 1-e. 화면 밖 긴 섹션은 레이아웃·페인트에서 뺀다(보이는 10~15%만 그린다)
       지도·3D·기사·고정 요소가 있는 섹션은 v184/이 모듈에서 제외한다. */
    '@media (prefers-reduced-motion:no-preference){' +
      'html body .rv-pane>.section.sg5-cv{content-visibility:auto;contain-intrinsic-size:auto 620px}' +
      'html body .rv-pane>.section.sg5-cv.sg5-cv-tall{contain-intrinsic-size:auto 1200px}' +
    '}',

    /* 1-e2. 한 번 열리고 마는 제목 연출(clip-path)에 will-change 를 계속 두지 않는다
       (107개 레이어가 GPU 메모리를 잡고 있었다). 연출이 끝난 제목은 auto. */
    'html body .v255-rv.is-in,html body .v255-rev-done,html body .v255-rv.v255-done{will-change:auto!important}',

    /* 1-f. 스크롤 중에는 유리도 쉰다(정지하면 다시 유리) */
    'html body.sg5-scrolling #rvHeader,html body.sg5-scrolling .rv-tabbar,' +
      'html body.sg5-scrolling .rv-tabbar-in{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}',

    /* 1-g. 뉴스 모달이 열리면 뒤 앱은 한 겹의 판이 된다(앱 전체 filter:blur 는 화면을 매 프레임 다시 래스터한다) */
    'html.sg5-nm-open .rv-app{visibility:hidden!important;pointer-events:none!important}',
    'html.sg5-nm-open body:has(#newsModal.open) .rv-app,html.sg5-nm-open .rv-app{filter:none!important;-webkit-filter:none!important;transition:none!important}',
    'html.sg5-nm-open #newsModal .news-modal-backdrop,html.sg5-nm-open .news-modal-backdrop.open{' +
      '-webkit-backdrop-filter:none!important;backdrop-filter:none!important;background:rgba(9,14,22,.86)!important}',
    'html.sg5-nm-open #newsModalCard{contain:layout style paint}',
    'html.sg5-nm-open .rv-app *,html.sg5-nm-open .rv-app *::before,html.sg5-nm-open .rv-app *::after{' +
      'animation-play-state:paused!important;transition:none!important}'
  ].join('\n');

  function injectCss() {
    var el = D.getElementById('sg5V276Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V276Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== 'v277') { el.textContent = CSS; el.setAttribute('data-v', 'v277'); }
  }

  /* ── 2) 화면 밖 섹션 격리 ────────────────────────────────────────────────
     지도·3D·기사·진행률처럼 '고정 요소·캔버스·스크롤러'가 든 섹션은 뺀다. */
  var CV_SKIP = {
    location: 1, calc: 1, rightValueCalc: 1, safetyMargin: 1, news: 1, busanRdev: 1, market: 1,
    daily: 1, asilNationalBox: 1, bigdata: 1, zoneCompare: 1, sg5QaBox: 1, comments: 1, attendance: 1,
    rvMy: 1, scheduleCal: 1, progress: 1, delay: 1, dataTrust: 1, wishSim: 1, movePrep: 1, maintFee: 1,
    rightsPack: 1, v184Hub: 1, glossary: 1, faq: 1, phFeed: 1, phCards: 1,
    /* 3D 일조량·지도·큰 스크롤러 */
    v251Sun: 1, v263Sun: 1, v264Sun: 1, v265Sun: 1, v266Sun: 1, v267Sun: 1, v268Sun: 1, v269Sun: 1,
    v271Sun: 1, v272Sun: 1, v275Sun: 1, sun3d: 1, sun3dCard: 1, v199Sun: 1, umMap: 1, rgMap: 1
  };
  function perfContentVisibility() {
    if (!W.CSS || !W.CSS.supports || !W.CSS.supports('content-visibility', 'auto')) return;
    var list = D.querySelectorAll('.rv-pane>.section');
    for (var i = 0; i < list.length; i++) {
      var sec = list[i];
      if (!sec.id || CV_SKIP[sec.id]) continue;
      if (sec.querySelector('.rg-map,.um-stage,canvas,.leaflet-container,iframe,[style*="position:fixed"]')) continue;
      var h = sec.offsetHeight;
      if (h && h < 380) continue;
      sec.classList.add('sg5-cv');
      if (h > 1400) sec.classList.add('sg5-cv-tall');
    }
  }

  /* ── 3) 눈에 닿을 때만 그리는 무거운 것들 ──────────────────────────────── */
  var io = ('IntersectionObserver' in W) ? new IntersectionObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      var el = e.target;
      el.__sg5OnScreen = e.isIntersecting;
      if (e.isIntersecting) {
        el.dispatchEvent(new CustomEvent('sg5:visible', { bubbles: false }));
      } else {
        el.dispatchEvent(new CustomEvent('sg5:hidden', { bubbles: false }));
      }
    }
  }, { rootMargin: '220px 0px' }) : null;

  function watch(el) { if (io && el && !el.__sg5Watched) { el.__sg5Watched = 1; try { io.observe(el); } catch (e) {} } }
  function watchHeavy() {
    /* 3D 일조량 캔버스 */
    ['s3Canvas', 'v199ScCanvas', 'sun3dCanvas', 'v275SunCanvas', 'v263SunCanvas'].forEach(function (id) {
      var el = D.getElementById(id); if (el) watch(el);
    });
    D.querySelectorAll('#pane-biz canvas,#pane-home canvas,.s3-stage canvas,.v251-sun canvas,' +
      '.v263-sun canvas,.v275-sun canvas,.sun3d-stage canvas').forEach(watch);
    /* 지도 */
    ['rgMap', 'umStage', 'jbMap'].forEach(function (id) { var el = D.getElementById(id); if (el) watch(el); });
    var map = D.querySelector('#rgMap,.um-stage');
    if (map) watch(map);
  }

  /* ── 4) 뉴스 모달 초경량 격리 ────────────────────────────────────────────
     뒤 앱(30,253 노드)을 visibility:hidden + inert 로 페인트에서 빼고, 앱에
     걸린 filter:blur(5px)(전체 화면 재래스터)를 걷는다. 닫으면 원래대로. */
  var nmOpen = false;
  function setNewsOpen(on) {
    if (on === nmOpen) return;
    nmOpen = on;
    var de = D.documentElement, app = D.querySelector('.rv-app');
    if (on) {
      de.classList.add('sg5-nm-open');
      if (app && app.setAttribute) { try { app.setAttribute('inert', ''); } catch (e) {} }
      if (app && app.style) app.style.willChange = 'auto';
    } else {
      de.classList.remove('sg5-nm-open');
      if (app && app.removeAttribute) { try { app.removeAttribute('inert'); } catch (e) {} }
    }
    try { W.dispatchEvent(new CustomEvent('sg5:news-' + (on ? 'open' : 'close'))); } catch (e) {}
  }
  function watchNews() {
    var m = D.getElementById('newsModal');
    if (!m) return;
    setNewsOpen(m.classList.contains('open'));
    if (W.MutationObserver) {
      try {
        new MutationObserver(function () { setNewsOpen(m.classList.contains('open')); })
          .observe(m, { attributes: true, attributeFilter: ['class'] });
      } catch (e) {}
    }
    D.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#newsModal') && (t.closest('.news-modal-close') || t.id === 'newsModal')) {
        setTimeout(function () { setNewsOpen(false); }, 0);
      }
    }, true);
  }

  /* ── 5) 쫀쫀한 눌림 피드백 ───────────────────────────────────────────────
     pointerdown 즉시 scale(.972)/opacity .74 — 70ms. 스크롤·취소 시 바로 푼다. */
  var pressed = null, pressT = 0, pressedAt = 0;
  var PRESS_SEL = 'button,a[href],summary,[role="button"],.rv-tab,.rv-util,.v199-star,.nm-flip-btn,' +
    '.v234-scard,.news-card,.ph-card,.r4-card,.ig-pill,.jumun-row,.faq-q';
  function clearPress() {
    if (!pressed) return;
    var el = pressed; pressed = null;
    if (!el.classList) return;
    el.classList.remove('sg5-pressing');
    el.classList.add('sg5-pressing-off');
    clearTimeout(pressT);
    pressT = setTimeout(function () { el.classList.remove('sg5-pressing-off'); }, 140);
  }
  function onDown(e) {
    if (e.pointerType === 'mouse' || (e.button !== undefined && e.button !== 0)) return;
    var t = e.target;
    if (!t || !t.closest) return;
    var el = t.closest(PRESS_SEL);
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    if (D.body.classList.contains('sg5-qe-modal-open') && el.closest('.sg5-qe-modal')) return;
    clearPress();
    pressed = el; pressedAt = performance.now();
    el.classList.remove('sg5-pressing-off');
    el.classList.add('sg5-pressing');
    /* 길게 누르기(600ms)는 편집·미리보기라 눌림을 오래 두지 않는다 */
    clearTimeout(pressT);
    pressT = setTimeout(clearPress, 620);
  }
  D.addEventListener('pointerdown', onDown, { passive: true, capture: true });
  D.addEventListener('pointerup', function () { clearPress(); }, { passive: true, capture: true });
  D.addEventListener('pointercancel', clearPress, { passive: true, capture: true });
  W.addEventListener('scroll', function () {
    /* 손끝이 먼저 움직였으면 눌림은 즉시 취소 — '붙어 있다가 미끄러지는' 느낌 제거 */
    if (pressed && performance.now() - pressedAt > 30) clearPress();
  }, { passive: true, capture: true });
  D.addEventListener('touchmove', function () { if (pressed) clearPress(); }, { passive: true, capture: true });

  /* ── 4-b) 뉴스 모달이 열려 있는 동안, 뒤 앱의 스크롤 일꾼들은 잠든다 ─────
     기사 안을 스크롤하면 document 로 올라온 scroll 이 앱의 스크롤 일꾼(진행바·챕터
     알약·히어로·커튼…)을 전부 깨워, 숨은 3만 노드의 rect 를 다시 쟀다. 기사가
     버벅이던 큰 이유다. window 캡처 단계에서 '모달 밖 스크롤'만 끊는다. */
  W.addEventListener('scroll', function (e) {
    if (!D.documentElement.classList.contains('sg5-nm-open')) return;
    var t = e.target;
    if (t && t.nodeType === 1 && t.closest && t.closest('#newsModal')) return;   /* 기사 안쪽은 그대로 */
    if (t && t.nodeType === 1 && t !== D.documentElement && t !== D.body) return; /* 다른 내부 스크롤도 그대로 */
    e.stopImmediatePropagation();
  }, { capture: true, passive: true });

  /* ── 5-b) 스크롤 중에는 3D 일조량이 그리지 않는다 ────────────────────────
     캔버스 한 장을 매 프레임 다시 그리는 비용(실측 4배 감속에서 프레임당 22ms)을
     손가락이 움직이는 동안만 멈춘다. 손을 떼면 곧바로 다시 그린다. */
  var s3Resume = 0;
  function s3Sleep() {
    var h = D.getElementById('sun3dHost');
    if (!h) return;
    clearTimeout(s3Resume);
    try { if (W.SUN3D && W.SUN3D.setVisible) W.SUN3D.setVisible(false); } catch (e) {}
  }
  function s3Wake() {
    var h = D.getElementById('sun3dHost');
    if (!h) return;
    clearTimeout(s3Resume);
    s3Resume = setTimeout(function () {
      try { if (W.SUN3D && W.SUN3D.setVisible) W.SUN3D.setVisible(h.__s3OnScreen !== false); } catch (e) {}
    }, 220);
  }
  W.addEventListener('scroll', function () { s3Sleep(); s3Wake(); }, { passive: true, capture: true });

  /* ── 6) 바깥에 내주는 문 ───────────────────────────────────────────────── */
  W.SG5Perf = {
    version: 'v276',
    y: y,
    newsOpen: function () { return nmOpen; },
    onScreen: function (el) { return !!(el && el.__sg5OnScreen); },
    watch: watch,
    rescan: function () { safe('cv2', perfContentVisibility); safe('heavy2', watchHeavy); }
  };

  /* ── 7) 부팅 ───────────────────────────────────────────────────────────── */
  function boot() {
    safe('css', injectCss);
    safe('cv', perfContentVisibility);
    safe('heavy', watchHeavy);
    safe('news', watchNews);
  }
  safe('boot', boot);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { safe('boot2', boot); });
  else setTimeout(function () { safe('boot3', boot); }, 0);
  /* 늦게 그려지는 카드·섹션도 몇 번 더 */
  [900, 2200, 4200, 7000].forEach(function (ms) { setTimeout(boot, ms); });
  D.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('.rv-tab,.rv-subtab,[data-go],[data-tab]')) setTimeout(boot, 420);
  }, true);
})();
