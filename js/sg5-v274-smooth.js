/* ═══════════════════════════════════════════════════════════════════════════
   v274 · 화면이 바뀌는 '그 순간'에 아무것도 재지 않는다
   ───────────────────────────────────────────────────────────────────────────
   [제보] 2026-12-10 사용자
     "화면 전환하는 과정이 부드러웠으면 좋겠어. 갑자기 확 바뀌는 게 아니라 …
      네이버 카페 앱처럼 매끄럽게. 오늘의 기사도 다시 부드럽게 안되네.
      기사확대도 그렇고. 모든 부분에서 쾌적함을 최우선으로."
   ───────────────────────────────────────────────────────────────────────────
   [원인 — Playwright(390×844, CPU 4배) 실측, 전환 1회에 강제 배치 8~11회]
     탭을 누르면 ① 팬 클래스가 바뀌고 ② 스크롤이 옮겨지고 ③ 유령이 붙는다.
     그 뒤 각 모듈이 '자기 몫의 측정'을 하려고 layout 을 읽는데, 그 사이 다른
     모듈이 또 class/style 을 써서 layout 이 다시 더러워진다 →
     30,000 노드 문서를 한 번에 30~80ms 씩, 전환마다 8~11번 다시 배치했다.
        · measure@v186(스크롤 진행바)          scrollHeight 읽기
        · window scroll 리스너(SG5Nav)          pageYOffset 읽기
        · capScroll(v231)                       pageYOffset + 캡슐 rect
        · updateLargeTitle(v212)                pageYOffset + 헤더 opacity 쓰기
        · syncUnderbar(v241)                    getComputedStyle(body)
        · measureNav / syncOverlay(v250)        rect + querySelectorAll
        · update/measureSections(v245)          섹션 100여 개 rect
        · chapterCandidates(v246)               섹션 rect
        · patchAll/declutter(v231-applemaps)    지도 핀 전부 rect (지도가 안 보여도 250ms 마다)
        · place(v222)                           offsetWidth 읽기 → 액체 탭 알약
        · SG5Nav collect()                      모달 30여 개 getComputedStyle + rect
     기사 모달을 열 때도 같은 일이 벌어져, 열리는 0.3초 동안 화면이 멈췄다.
   ───────────────────────────────────────────────────────────────────────────
   [해결 — '조용한 창(quiet window)' 하나로 모은다]
     · 전환·모달 열기/닫기·기사 넘김이 시작되면 이 모듈이 0.4~0.55초 동안
       조용한 창을 연다. 그동안 측정형 모듈은 '지금은 재지 않는다'를 알고
       스스로 한 박자 미룬다(각 모듈은 __sg5v270Busy / SG5Smooth.hold 만 본다).
     · 조용한 창에서는 스크롤 위치도 캐시에서 답한다(pageYOffset 은 layout 을
       강제한다). 전환이 끝나면 원래 값을 다시 읽어 스스로 보정한다.
     · 미뤄 둔 일은 창이 닫힌 뒤 '한 번씩만' 다시 돈다(중복 예약 없음).
     · 지도·3D처럼 화면 밖에 있는 무거운 것들은 조용한 창이 아니어도,
       자기 화면이 보이지 않으면 측정을 쉰다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v274) return;
  window.__sg5v274 = 1;

  var D = document, W = window;
  function safe(n, fn) { try { return fn(); } catch (e) { if (W.console && console.warn) console.warn('[v274] ' + n, e && e.message); } }

  /* ── 1. 조용한 창 ─────────────────────────────────────────────────────── */
  var quietUntil = 0;
  var yCache = 0, yValid = false;

  function now() { return Date.now(); }

  /* 지금 스크롤 위치 — 조용한 창에서는 '마지막으로 알던 값'을 그대로 답한다.
     (layout 이 더러운 순간 pageYOffset 을 읽으면 30,000 노드를 다시 배치한다) */
  function readY() {
    /* v276 — 스크롤 중에는 프레임당 한 번만 읽는다.
       pageYOffset 을 읽으면 그 순간 문서 전체를 다시 배치한다(실측: 스크롤 2.5초에
       629ms 를 이 한 줄이 먹었다). v276 모듈이 프레임마다 한 번 읽어 둔 값을 쓴다. */
    if (W.SG5Perf && W.SG5Perf.y) {
      var py = W.SG5Perf.y();
      if (typeof py === 'number' && isFinite(py)) return py > 0 ? Math.round(py) : 0;
    }
    var y = W.pageYOffset;
    if (typeof y !== 'number' || !isFinite(y)) {
      y = (D.documentElement && D.documentElement.scrollTop) || (D.body && D.body.scrollTop) || 0;
    }
    return y > 0 ? Math.round(y) : 0;
  }

  function rememberY(y) {
    if (typeof y === 'number' && isFinite(y)) { yCache = Math.max(0, Math.round(y)); yValid = true; }
  }

  function hold() {
    if (window.__sg5NMGliding) return true;      /* 기사 가로 넘김 — 이미 전용 깃발이 있다 */
    return quietUntil > 0 && now() < quietUntil;
  }

  /* 조용한 창 열기. targetY 를 주면 그 값을 스크롤 캐시로 쓴다.
     ms 를 주지 않으면 '탭 전환' 길이(520ms)로 잡는다. */
  function quiet(ms, targetY) {
    var end = now() + (ms || 520);
    if (end > quietUntil) quietUntil = end;
    if (typeof targetY === 'number') rememberY(targetY);
    else if (!yValid) yCache = 0;      /* 여기서 pageYOffset 을 읽지 않는다(layout 강제) */
    return quietUntil;
  }

  /* 미뤄 둔 일 — 같은 함수는 한 번만 예약하고, 창이 닫히면 '한 작업'에서 몰아서 돌린다.
     (각자 setTimeout 으로 따로 돌면 그때마다 style 재계산이 한 번씩 일어나
      전환 한 번에 20여 번 문서를 다시 칠했다. 한 번에 모으면 1~2번이면 된다.) */
  var pending = [];
  var drainT = 0;
  function drain() {
    drainT = 0;
    if (hold()) { armDrain(); return; }
    var list = pending.slice();
    pending.length = 0;
    for (var i = 0; i < list.length; i++) {
      try { list[i].fn(); } catch (e) { if (W.console && console.warn) console.warn('[v274] drain', e && e.message); }
    }
  }
  function armDrain() {
    if (drainT) return;
    var wait = Math.max(16, quietUntil - now() + 24);
    if (pending.length) {
      var hard = pending[0].hard - now();
      if (hard < wait) wait = Math.max(16, hard);
    }
    drainT = setTimeout(drain, wait);
  }
  function later(fn) {
    if (typeof fn !== 'function') return;
    for (var i = 0; i < pending.length; i++) if (pending[i].fn === fn) return;
    pending.push({ fn: fn, hard: now() + 900 });    /* 아무리 바빠도 0.9초 뒤에는 한 번 돈다 */
    armDrain();
  }

  /* 각 모듈에 넣는 한 줄:  if (__sg5Pause()) return;
     — 재개는 later(fn) 이 알아서 한다. */
  function pause(fn) {
    if (!hold()) return false;
    later(fn);
    return true;
  }

  /* ── 2. 화면 밖의 무거운 것 ───────────────────────────────────────────── */  /* 전체 화면을 덮는 겹침 화면이 떠 있는지 — class 만 보므로 layout 을 건드리지 않는다 */
  var OVERLAYS = ['newsModal', 'pdfModal', 'dlModal', 'sg5AptModal', 'nmImgZoom', 'lightbox',
    'cmtPhotoModal', 'sg5RankModal', 'sg5NoticeModal', 'sg5MyPageModal', 'sg5AiChatModal',
    'rvShareSheet', 'attModal', 'sg5AuthModal', 'sg5QuickEditModal', 'sg5SettingsBackdrop',
    'v200BriefModal', 'sun3dOverlay', 'umLayerSheet', 'sg5ApkSheet'];
  function overlayOpen() {
    for (var i = 0; i < OVERLAYS.length; i++) {
      var el = D.getElementById(OVERLAYS[i]);
      if (!el) continue;
      var c = el.classList;
      if (c && (c.contains('open') || c.contains('is-open'))) return true;
      if (el.getAttribute('aria-hidden') === 'false' && c && c.contains('is-fs')) return true;
    }
    return false;
  }

  /* 지금 보고 있는 탭의 팬이 화면에 실제로 있는지 (layout 없이 class 만) */
  function paneActive(id) {
    var p = D.getElementById('pane-' + id);
    if (!p) return false;
    if (!p.classList.contains('is-active')) return false;
    var b = D.body.getAttribute('data-rv-tab');
    return !b || b === id;
  }

  /* ── 3. 전환 지점에 창을 연다 ─────────────────────────────────────────── */
  /* 새 화면이 '보이게 되는 순간'에는 반드시 style·layout 재계산이 따라온다.
     (팬 하나를 새로 칠하는 데 390px 기준 30~70ms, 느린 기기에서 150ms+)
     그 재계산이 300ms 모션의 첫 프레임들과 겹치면, 모션이 아니라 '덜컥'으로 보인다.
     → 유령(이전 화면)이 화면을 덮고 있는 동안 재계산을 한 번에 끝내고,
       그 뒤에 모션을 건다. 사용자에게는 '잠깐 멈칫 → 부드럽게 넘어감'이 된다. */
  function startPaneMotion(tab) {
    var pane = D.getElementById('pane-' + tab) || D.querySelector('.rv-pane.is-active');
    /* 헤더 상태(스크롤로 줄어든 모양)를 새 위치에 맞춰 '지금' 정한다.
       이걸 scroll 이벤트에 맡기면 모션 도중에 헤더가 7px 자라며 화면이 튄다(실측 CLS 0.04). */
    var y = 0;
    try { y = (window.SG5Smooth && SG5Smooth.y()) || 0; } catch (e) { y = 0; }
    D.body.classList.toggle('ap-scrolled', y > 24);
    D.body.classList.toggle('sg5-lt-collapsed', y > 44);
    /* v328 — `void D.body.offsetHeight` 로 문서 전체를 한 번 더 배치하던 것을 걷었다.
       1만~3만 노드 문서에서 실측 323ms 가 탭 클릭 안에서 소모됐고, 그동안 화면이 멈췄다.
       헤더 높이는 v292 가 padding 을 고정해 더 이상 이 재계산에 기대지 않는다. */
    D.body.classList.remove('sg5-prep');                /* 유령 걷기 시작 */
    if (!pane) return;
    pane.classList.add('sg5-in');
    clearTimeout(startPaneMotion.__t);
    startPaneMotion.__t = setTimeout(function () { pane.classList.remove('sg5-in'); }, 420);
  }

  function wrapSwap() {
    var prev = W.sg5PaneSwap;
    if (typeof prev !== 'function' || prev.__v274) return false;
    W.sg5PaneSwap = function (tab, opts, apply) {
      quiet(620);
      D.body.classList.add('sg5-prep');
      var r = prev.call(W, tab, opts, apply);
      /* 적용(클래스·스크롤)까지 끝난 뒤부터가 실제 모션 구간 */
      quiet(620);
      safe('motion', function () { startPaneMotion(tab); });
      return r;
    };
    W.sg5PaneSwap.__v274 = 1;
    return true;
  }

  function wrapSub() {
    var prev = W.sg5SubSwap;
    if (typeof prev !== 'function' || prev.__v274) return false;
    W.sg5SubSwap = function (id, opts, apply) {
      quiet(460);
      return prev.call(W, id, opts, apply);
    };
    W.sg5SubSwap.__v274 = 1;
    return true;
  }

  /* 스크롤을 '즉시' 옮기는 지점 — 캐시를 목표값으로 맞춰 둔다 */
  function wrapScroll() {
    var prev = W.sg5ScrollInstant;
    if (typeof prev !== 'function' || prev.__v274) return false;
    W.sg5ScrollInstant = function (y) {
      rememberY(y);
      return prev.apply(this, arguments);
    };
    W.sg5ScrollInstant.__v274 = 1;
    return true;
  }

  /* 스크롤 위치 캐시는 스크롤이 끝난 뒤 한 번만 새로 읽는다 */
  W.addEventListener('scroll', function () {
    if (hold()) return;
    yValid = false;
  }, { passive: true });

  /* ── 4. 겹침 화면 열림/닫힘도 조용한 창 ───────────────────────────────── */
  /* v265 의 엔진이 class 를 실제로 바꾸는 순간을 지켜본다 (값싼 관측).
     모션 클래스가 붙었다 떨어지는 것은 '열림 상태' 변화가 아니므로 무시한다. */
  function isOpenClass(el) {
    var c = el.classList;
    return !!(c && (c.contains('open') || c.contains('is-open')));
  }
  var openState = {};
  function watchOverlays() {
    if (!W.MutationObserver) return;
    var mo = new MutationObserver(function (recs) {
      for (var i = 0; i < recs.length; i++) {
        var r = recs[i], el = r.target;
        if (!el || !el.id) continue;
        var was = openState[el.id];
        var is = isOpenClass(el);
        if (was === undefined) { openState[el.id] = is; continue; }
        if (was === is) continue;              /* 모션 클래스만 바뀐 경우 */
        openState[el.id] = is;
        quiet(560);
      }
    });
    function attachAll() {
      for (var i = 0; i < OVERLAYS.length; i++) {
        var el = D.getElementById(OVERLAYS[i]);
        if (!el) continue;
        openState[el.id] = isOpenClass(el);
        try { mo.observe(el, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
      }
    }
    attachAll();
    setTimeout(attachAll, 2500);
  }

  /* ── 5. 기존 깃발에 우리 창을 합친다 ─────────────────────────────────────
     v241(syncUnderbar)·index.html(decideDescs) 이 이미 __sg5v270Busy() 를 본다. */
  var prevBusy = W.__sg5v270Busy;
  W.__sg5v270Busy = function () {
    var b = false;
    if (typeof prevBusy === 'function') { try { b = !!prevBusy(); } catch (e) {} }
    return b || hold();
  };

  /* ── 6. 바깥에 내주는 문 ─────────────────────────────────────────────── */
  W.SG5Smooth = {
    version: "v274",
    quiet: quiet,
    hold: hold,
    later: later,
    pause: pause,
    y: function () { return hold() ? yCache : readY(); },
    cacheY: rememberY,
    overlayOpen: overlayOpen,
    paneActive: paneActive,
    /* 조용한 창의 남은 시간 — 디버그·검증용 */
    left: function () { return Math.max(0, quietUntil - now()); }
  };
  /* 모듈에서 짧게 쓰는 별칭 */
  W.__sg5Quiet = quiet;
  W.__sg5Hold = hold;

  /* ── 8. 스타일 ───────────────────────────────────────────────────────── */
  var CSS = `
/* 새 화면: 재계산이 끝난 뒤에만 걷는다 (v270·v262 의 즉시 모션을 대신한다) */
@keyframes v274PaneIn{
  from{ opacity: 0; transform: translate3d(0, 12px, 0); }
  to  { opacity: 1; transform: translate3d(0, 0, 0); }
}
html:root body .rv-pane.is-active,
html:root[data-theme] body .rv-pane.is-active{ animation: none !important; }
html:root body .rv-pane.is-active.sg5-in,
html:root[data-theme] body .rv-pane.is-active.sg5-in{
  animation: v274PaneIn 320ms cubic-bezier(.2,.9,.24,1) both !important;
}
/* 유령은 재계산이 끝날 때까지 그 자리에 멈춰 있는다(먼저 사라지면 배경이 번쩍인다) */
html:root body.sg5-prep .rv-pane.v270-ghost,
html:root body.sg5-prep .rv-pane.v262-ghost{
  animation-play-state: paused !important;
}
@media (prefers-reduced-motion: reduce){
  html:root body .rv-pane.is-active.sg5-in,
  html:root[data-theme] body .rv-pane.is-active.sg5-in{ animation: none !important; }
}
`;
  function injectCss() {
    var el = D.getElementById('sg5V274Css');
    if (!el) { el = D.createElement('style'); el.id = 'sg5V274Css'; (D.head || D.documentElement).appendChild(el); }
    if (el.getAttribute('data-v') !== 'v274') { el.textContent = CSS; el.setAttribute('data-v', 'v274'); }
  }

  /* ── 7. 부팅 ─────────────────────────────────────────────────────────── */
  var tries = 0;
  function boot() {
    safe('css', injectCss);
    var okA = wrapSwap(), okB = wrapSub(), okC = wrapScroll();
    if ((!okA || !okB || !okC) && tries++ < 60) setTimeout(boot, 120);
    /* sg5-prep 이 어떤 이유로든 남아 화면이 멈추지 않게 */
    setTimeout(function () { D.body.classList.remove('sg5-prep'); }, 1600);
  }
  safe('boot', boot);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { safe('boot2', boot); });
  else setTimeout(function () { safe('boot3', boot); }, 0);
  setTimeout(function () { safe('ovl', watchOverlays); }, 900);
  setTimeout(function () { safe('ovl2', watchOverlays); }, 3600);
})();
