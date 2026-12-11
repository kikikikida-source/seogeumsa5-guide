/* ═══════════════════════════════════════════════════════════════════════════
   v297 · 화면 전환을 '한 박자'로 — 무거운 일은 막 뒤에서 끝내고, 걷기는 그 뒤에
   ───────────────────────────────────────────────────────────────────────────
   [제보] 2026-12-11 09:14 사용자
     "화면 전환하는 과정이 부드러웠으면 좋겠어. 갑자기 확 바뀌는 게 아니라 …
      네이버 카페 어플을 보면 다른 화면으로 전환이 매끄럽거든. 우리 사이트처럼
      갑자기 화면 바뀌거나 화면을 재정비하는 과정에서 우당탕하는 그런 모습이 아니라
      그냥 매끄럽게 화면이 전환되거든."
   ───────────────────────────────────────────────────────────────────────────
   [v294.2 라이브 실측 — 390×844 · CPU 4배 감속 · 전환 1회당 0.95초 창]
     홈→사업    CLS 0.000  긴작업 7회/4,887ms(최대 2,594)  프레임 6장 / 최대 4,333ms
     사업→시세  CLS 0.919  긴작업 7회/2,003ms(최대   859)  프레임 5장 / 최대 1,717ms
     시세→자료  CLS 0.233  긴작업 8회/3,392ms(최대 1,761)  프레임 4장 / 최대 2,600ms
     자료→사랑방 CLS 0.919  긴작업 9회/2,063ms(최대   628)  프레임 4장 / 최대 1,150ms
     지도 열기  CLS 0.201  긴작업 5회/1,100ms                프레임 6장
     · 전환 0.95초 동안 화면이 4~6장밖에 안 나왔다 = 초당 4~6장. 모션이 아니라
       '멈춘 그림'이었다.
   ───────────────────────────────────────────────────────────────────────────
   [원인 — CPU 프로파일·CDP trace]
     ① **숨은 3D 캔버스가 매 프레임 resize 를 다시 걸고 있었다.**
        sg5-v294-sun3d.js resize() 는 캔버스가 0×0 이면 rAF 로 자기를 다시 부르는데,
        홈처럼 3D 가 숨은 화면에서는 영원히 0×0 이라 그 재시도가 끝나지 않는다.
        유휴 1.6초 창에서 rAF 안 콜백 567ms(35%)가 이 루프였다 — 스크롤이 초당 8장
        이던 것도 이 때문이다.
     ② **한 번의 탭에 레이아웃이 4~5번 다시 돌았다**(trace: Layout 276 → 551ms,
        UpdateLayoutTree 206 → 177 → 153ms). 클래스·스크롤·서브탭 복원·3D resize 가
        번갈아 문서를 더럽히고, 그때마다 30,000px 짜리 팬을 다시 쟀다.
     ③ **걷기(fade)가 일이 끝나기 전에 시작됐다.** v292 는 유령을 붙잡아 두었다가
        '다음 rAF'에 놓았다. 그 다음 프레임이 바로 500ms 짜리 배치였으므로,
        150ms 걷기가 6fps 로 끊겨 흐르고 나서야 새 화면이 보였다.
     ④ **유령 상자가 화면 위로 넘쳐 있었다.** top:0 + translateY(r.top) 이라 스크롤
        하지 않은 화면에서도 0~844 를 덮어, 보이던 자리(137~844)에서 137px 튀었다고
        계측됐다(CLS 0.919). 칠하는 층도 화면보다 1,500px 더 컸다.
     ⑤ 전환 뒤에도 **본 작업이 이어졌다**: v255 의 제목 계측(전 화면 제목을 매번
        다시 잼), v252 레일 스캔, v222 헤더 계측, SG5Nav 클릭 훑기가 모두
        모션 꼬리와 겹쳤다(전환 후 5초 동안 1,643ms).
   ───────────────────────────────────────────────────────────────────────────
   [이 모듈이 하는 일]
     ① 한 번의 전환을 **하나의 창(window)** 으로 묶는다. 창이 열려 있는 동안
        무거운 계측은 SG5V297.pause(fn) 로 줄을 세우고, 창이 닫히면 프레임당 8ms
        예산으로 나눠서 하나씩 돌린다(한꺼번에 몰아 돌지 않는다).
     ② **걷기는 일이 끝난 뒤에.** 유령을 붙잡아 둔 채 새 화면의 배치가 끝나고
        프레임 간격이 다시 짧아진 '조용한 프레임'에서 걷기를 놓는다. 그때부터는
        합성 레이어의 opacity/transform 만 움직이므로 60fps 로 흐른다.
     ③ 새 화면은 **아래에서 10px 떠오르며 330ms** 동안 감속해 앉는다
        (cubic-bezier(.22,1,.36,1) — iOS 의 감속 곡선). 헤더·탭바는 건드리지 않는다.
     ④ 팬이 바뀌는 중에는 서브탭 유령을 만들지 않는다(두 겹의 옛 화면 방지).
     ⑤ 비상 스위치: ?nov297=1
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v297) return;
  window.__sg5v297 = 1;

  var W = window, D = document;
  function $(id) { return D.getElementById(id); }
  function qs(s, r) { return (r || D).querySelector(s); }
  function safe(n, fn) { try { return fn(); } catch (e) { if (W.console && console.warn) console.warn('[v297] ' + n, e && e.message); } }

  var REDUCED = false;
  try { REDUCED = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  try { if (/[?&]nov297=1/.test(location.search)) return; } catch (e) {}

  /* ── 0) 시간 상수 ─────────────────────────────────────────────────────── */
  var WIN_PANE = 560;      /* 팬 전환 창 — 이 동안은 계측을 세운다 */
  var WIN_SUB = 420;       /* 세그먼트 전환 창 */
  var WAIT_MAX = 460;      /* 걷기를 미룰 수 있는 최대 시간 */
  var QUIET_GAP = 26;      /* 이보다 짧은 프레임 간격이면 '조용하다' */
  var FADE = 200;          /* 옛 화면이 걷히는 시간 */
  var RISE = 330;          /* 새 화면이 떠오르는 시간 */

  /* ── 1) 스타일 ────────────────────────────────────────────────────────── */
  var CSS = [
    /* 새 화면: 아래에서 10px 떠올라 앉는다. 투명도는 건드리지 않는다 —
       두 화면이 동시에 반투명하면 그 사이 글자가 겹쳐 보인다(v292 교훈). */
    '@keyframes v297PaneIn{from{transform:translate3d(0,10px,0)}to{transform:translate3d(0,0,0)}}',
    /* 유령은 v297 가 놓아 줄 때까지 제자리에 멈춰 있는다(WAAPI 가 없는 경로용).
       body 에 클래스를 붙이면 문서 전체 스타일이 다시 계산되므로(실측 358ms)
       유령 자신에만 붙인다 — 그 한 요소 안에서만 영향이 있다. */
    'html body .rv-pane.v297-hold{' +
      'animation-play-state:paused!important}',
    /* 유령을 놓는 동안에는 합성 레이어로 승격해 둔다 */
    'html body .rv-pane.v270-ghost{' +
      '-webkit-backface-visibility:hidden;backface-visibility:hidden}',
    /* 세그먼트: 새 패널은 6px 떠오르며, 옛 패널은 그 자리에서 걷힌다 */
    'html body .rv-subpane.v297-in{animation:v297PaneIn 300ms cubic-bezier(.22,1,.36,1) both!important}',
    '@media (prefers-reduced-motion:reduce){',
    'html body .rv-subpane.v297-in{animation:none!important}',
    '}'
  ].join('\n');

  function injectCss() {
    var el = $('sg5V297Css');
    if (!el) { el = D.createElement('style'); el.id = 'sg5V297Css'; (D.head || D.documentElement).appendChild(el); }
    if (el.getAttribute('data-v') !== 'v297') { el.textContent = CSS; el.setAttribute('data-v', 'v297'); }
  }

  /* ── 2) 전환 창 ───────────────────────────────────────────────────────── */
  var until = 0;
  var paneKind = false;              /* 지금 창이 '팬 전환' 인가 */
  function busy() { return until > 0 && Date.now() < until; }
  function left() { return Math.max(0, until - Date.now()); }

  /* 세워 둔 일 — 같은 함수는 한 번만, 창이 닫히면 프레임당 8ms 씩 나눠서 */
  var queue = [];
  function enqueue(fn) {
    if (typeof fn !== 'function') return;
    for (var i = 0; i < queue.length; i++) if (queue[i] === fn) return;
    if (queue.length > 40) return;
    queue.push(fn);
  }
  var draining = 0;
  function drain() {
    if (draining || !queue.length) return;
    draining = 1;
    requestAnimationFrame(function step() {
      var t0 = performance.now();
      while (queue.length && performance.now() - t0 < 8) {
        var fn = queue.shift();
        try { fn(); } catch (e) {}
      }
      if (queue.length) requestAnimationFrame(step);
      else draining = 0;
    });
  }

  function open(kind, ms) {
    paneKind = kind === 'pane';
    var end = Date.now() + (ms || (paneKind ? WIN_PANE : WIN_SUB));
    if (end > until) until = end;
    holdSun(true);
    clearTimeout(open.__t);
    open.__t = setTimeout(closeWindow, Math.max(0, until - Date.now()) + 20);
  }
  function closeWindow() {
    /* 걷기가 아직 남았으면 창을 더 잡아 둔다 */
    if (revealRaf || pendingReveal.length) {
      clearTimeout(open.__t);
      open.__t = setTimeout(closeWindow, 120);
      return;
    }
    until = 0;
    paneKind = false;
    holdSun(false);
    /* v301 — 걷기(reveal)가 없는 경로(세그먼트 전환)에서는 restoreSun 이 불리지 않아
       3D 가 '안 보임'으로 굳었다. 창을 닫을 때 한 번 더 되살린다.
       (3D 카드가 화면 안에 있고 실제로 꺼져 있을 때만 — 안 보이는 화면을 켜지 않는다) */
    restoreSun(sunHiddenOnScreen());
    drain();
  }
  /* 3D 카드가 화면 안에 있는데 엔진이 '안 보임'으로 굳어 있는가 */
  function sunHiddenOnScreen() {
    var S = W.SUN3D;
    if (!S || typeof S.visible !== 'function' || typeof S.setVisible !== 'function') return false;
    try { if (S.visible()) return false; } catch (e) { return false; }
    var el = null;
    try { el = qs('#sun3dMount') || qs('#sun3d'); } catch (e) {}
    if (!el) return false;
    var r;
    try { r = el.getBoundingClientRect(); } catch (e) { return false; }
    var vh = W.innerHeight || 800;
    return r.width > 8 && r.height > 8 && r.bottom > 4 && r.top < vh - 4;
  }
  /* 창이 열린 채로 걷기가 늦어지면 그만큼 늘려 준다 */
  function extend(ms) {
    var end = Date.now() + ms;
    if (end > until) until = end;
    clearTimeout(open.__t);
    open.__t = setTimeout(closeWindow, Math.max(0, until - Date.now()) + 20);
  }

  /* ── 3) 3D 캔버스는 창이 열린 동안 그리지 않는다 (v292 가 잡은 것을 이어받음) */
  function holdSun(on) {
    var S = W.SUN3D;
    if (!on || !S || typeof S.setVisible !== 'function' || !S.__v297Hold) return;
    safe('sun', function () { S.setVisible(false); });
  }
  function patchSun() {
    var S = W.SUN3D;
    if (!S || typeof S.setVisible !== 'function' || S.__v297) return !!S;
    var orig = S.setVisible;
    S.__v297Hold = 1;
    S.setVisible = function (v) {
      if (v && busy()) { S.__v297Want = true; return; }
      if (v) S.__v297Want = false;
      try { return orig.call(S, v); } catch (e) {}
    };
    S.__v297 = 1;
    return true;
  }
  function restoreSun(force) {
    var S = W.SUN3D;
    if (!S || typeof S.setVisible !== 'function') return;
    if (!S.__v297Want && !force) return;
    S.__v297Want = false;
    safe('sunOn', function () { try { S.setVisible(true); } catch (e) {} });
  }

  /* ── 4) 걷기 시점 — '일이 끝난 조용한 프레임' ──────────────────────────── */
  var pendingReveal = [];            /* [{an, ghost}] */
  var revealRaf = 0;
  function revealGhost(an, ghost) {
    if (ghost && !an) { try { ghost.classList.add('v297-hold'); } catch (e) {} }
    pendingReveal.push([an || null, ghost || null]);
    armReveal();
  }
  function armReveal() {
    if (revealRaf) return;
    var t0 = performance.now(), last = t0, n = 0;
    function step(t) {
      var gap = t - last; last = t;
      n++;
      var waited = performance.now() - t0;
      /* 두 프레임이 연달아 짧으면 그때가 '본 작업이 끝난' 순간이다.
         첫 프레임은 배치가 길어도 넘긴다. 오래 막혀 있으면 최대 시간에서 끊는다. */
      if ((n >= 2 && gap < QUIET_GAP) || waited > WAIT_MAX) {
        revealRaf = 0;
        runReveal();
        return;
      }
      revealRaf = requestAnimationFrame(step);
    }
    revealRaf = requestAnimationFrame(step);
  }

  function runReveal() {
    var list = pendingReveal.slice();
    pendingReveal.length = 0;
    var ghosts = [], anims = [];
    for (var i = 0; i < list.length; i++) {
      var an = list[i][0], g = list[i][1];
      if (an && an.play) anims.push(an);
      if (g) ghosts.push(g);
    }
    /* 옛 화면: 200ms 동안 한 방향으로 걷힌다(합성 레이어의 opacity 만) */
    for (var a = 0; a < anims.length; a++) {
      safe('fade', function (an) {
        return function () {
          try { an.effect.updateTiming({ duration: FADE, easing: 'linear', fill: 'both' }); } catch (e) {}
          try { an.play(); } catch (e) {}
        };
      }(anims[a]));
    }
    /* 새 화면: 아래에서 10px 떠올라 앉는다 */
    var pane = qs('.rv-pane.is-active');
    if (pane && !REDUCED && pane.animate) {
      safe('rise', function () {
        try {
          pane.animate([{ transform: 'translate3d(0,10px,0)' }, { transform: 'translate3d(0,0,0)' }],
            { duration: RISE, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'none' });
        } catch (e) {}
      });
    }
    /* 걷기가 끝난 뒤 창을 닫고, 세워 둔 일을 나눠 돌린다 */
    for (var h = 0; h < ghosts.length; h++) {
      if (!(list[h] && list[h][0])) { try { ghosts[h].classList.remove('v297-hold'); } catch (e) {} }
    }
    var tail = FADE + 40;
    extend(tail);
    clearTimeout(runReveal.__t);
    runReveal.__t = setTimeout(function () { safe('sunBack', restoreSun); }, tail);
  }

  /* ── 5) sg5PaneSwap / sg5SubSwap 을 가장 바깥에서 감싼다 ───────────────── */
  function wrapSwap() {
    var prev = W.sg5PaneSwap;
    if (typeof prev !== 'function' || prev.__v297) return false;
    W.sg5PaneSwap = function (tab, opts, apply) {
      var cur = D.body.getAttribute('data-rv-tab') || '';
      var next = $('pane-' + tab);
      /* 같은 화면을 다시 여는 호출은 v270/v292 가 적용만 한다 — 창을 열지 않는다 */
      if (cur && cur === tab && next && next.classList.contains('is-active')) {
        return prev.call(W, tab, opts, apply);
      }
      open('pane');
      var r;
      try { r = prev.call(W, tab, opts, apply); }
      catch (e) { closeWindow(); throw e; }
      /* v297 — 창을 '지금'부터 다시 연다.
         동기 작업(마운트·스타일·배치)이 1.5초 넘게 걸리면, 클릭 때 연 창은
         그 일이 끝나기 전에 이미 닫혀 있었다. 그러면 뒤따르는 계측(헤더·목차·
         레일 스캔)이 걷기와 정확히 겹쳐 프레임이 4~6장으로 끊겼다.
         일이 끝난 지금부터 다시 세야 걷기가 조용한 동안 돈다. */
      open('pane');
      /* 새 화면의 CSS 등장 모션은 걷는다 — 걷기는 v297 가 시점을 잡는다 */
      var pane = $('pane-' + tab) || qs('.rv-pane.is-active');
      if (pane) { pane.classList.remove('sg5-in'); }
      var g = qs('.rv-pane.v270-ghost') || qs('.rv-pane.v262-ghost');
      if (g && g.__v292ghost) revealGhost(g.__v292ghost, g);
      else if (g) revealGhost(null, g);
      else {
        /* 유령이 없는 경로(첫 화면 등) — 새 화면만 떠오르게 */
        revealGhost(null, null);
      }
      return r;
    };
    W.sg5PaneSwap.__v297 = 1;
    return true;
  }

  function wrapSub() {
    var prev = W.sg5SubSwap;
    if (typeof prev !== 'function' || prev.__v297) return false;
    W.sg5SubSwap = function (id, opts, apply) {
      open('sub');
      return prev.call(W, id, opts, apply);
    };
    W.sg5SubSwap.__v297 = 1;
    return true;
  }

  /* ── 6) 다른 모듈의 '조용한 창'에 우리 창을 겹친다 ──────────────────────
     SG5Smooth.pause(fn) 을 쓰는 모듈(v222·v255·index.html 스캔 등)은
     창이 열려 있으면 자동으로 줄을 서고, 창이 닫히면 하나씩 다시 돈다.
     각 모듈을 고치지 않아도 되도록 여기서 한 번만 갈아 끼운다. */
  function patchSmooth() {
    var S = W.SG5Smooth;
    if (!S || typeof S.pause !== 'function' || S.__v297) return false;
    var prevPause = S.pause;
    var prevHold = S.hold;
    S.pause = function (fn) {
      if (busy()) { enqueue(fn); return true; }
      return prevPause.apply(S, arguments);
    };
    S.hold = function () {
      if (busy()) return true;
      return typeof prevHold === 'function' ? !!prevHold.apply(S, arguments) : false;
    };
    S.__v297 = 1;
    return true;
  }

  /* v270 의 '전환 중' 표시에도 우리 창을 얹는다(SG5Nav 클릭 훑기·시트 감시) */
  function patchBusy() {
    var prev = W.__sg5v270Busy;
    if (typeof prev === 'function' && !prev.__v297) {
      var wrap = function () {
        var b = false;
        try { b = !!prev(); } catch (e) {}
        return b || busy();
      };
      wrap.__v297 = 1;
      W.__sg5v270Busy = wrap;
      return true;
    }
    W.__sg5v270Busy = function () { return busy(); };
    return true;
  }

  /* ── 7) 부팅 ─────────────────────────────────────────────────────────── */
  var tries = 0;
  function boot() {
    safe('css', injectCss);
    var a = wrapSwap(), b = wrapSub(), c = patchSmooth(), d = patchSun();
    safe('busy', patchBusy);
    if ((!a || !b || !c || !d) && tries++ < 120) setTimeout(boot, 100);
  }
  safe('boot', boot);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { safe('boot2', boot); });
  else setTimeout(function () { safe('boot3', boot); }, 0);
  [400, 1200, 2600, 5000].forEach(function (ms) {
    setTimeout(function () { safe('late', function () { patchSmooth(); patchSun(); wrapSwap(); wrapSub(); }); }, ms);
  });

  /* 손끝 반응 — 누르는 즉시 눌린 모양(0ms). 탭바는 v270 이 이미 하고,
     타일·카드에는 같은 감각을 준다. */
  function initPress() {
    var SEL = '.an-q,.an-stat,.v250-chip,.tile,.card,[data-go]';
    D.addEventListener('pointerdown', function (e) {
      var t = e.target && e.target.closest ? e.target.closest(SEL) : null;
      if (!t || t.classList.contains('sg5-pressing')) return;
      t.classList.add('sg5-pressing');
      t.__v297p = 1;
      clearTimeout(t.__v297t);
      t.__v297t = setTimeout(function () { t.classList.remove('sg5-pressing'); }, 420);
    }, { passive: true, capture: true });
    D.addEventListener('pointerup', function (e) {
      var t = e.target && e.target.closest ? e.target.closest(SEL) : null;
      if (t) t.classList.remove('sg5-pressing');
    }, { passive: true, capture: true });
    D.addEventListener('pointercancel', function (e) {
      var t = e.target && e.target.closest ? e.target.closest(SEL) : null;
      if (t) t.classList.remove('sg5-pressing');
    }, { passive: true, capture: true });
  }
  safe('press', initPress);

  W.SG5V297 = {
    version: 'v297',
    busy: busy,
    left: left,
    pause: function (fn) { if (busy()) { enqueue(fn); return true; } return false; },
    /** v292 가 유령 페이드 애니메이션을 넘겨 준다 */
    revealGhost: revealGhost,
    /** 팬이 바뀌는 중인가 — v262 의 서브탭 유령을 막는 데 쓴다 */
    paneSwitching: function () { return busy() && paneKind; },
    defer: enqueue,
    stats: function () { return { busy: busy(), kind: paneKind ? 'pane' : 'sub', left: left(), queued: queue.length }; }
  };
})();
