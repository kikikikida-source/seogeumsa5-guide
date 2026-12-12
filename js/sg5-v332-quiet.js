/* ═══════════════════════════════════════════════════════════════════════════
   v332 · 화면 전환 '우당탕' 근본 제거 — 조용한 창(quiet window) + 무난한 페이드 인
   ───────────────────────────────────────────────────────────────────────────
   [제보] 2026-12-12 사용자
     "화면 전환될때 우당탕 버벅거리는 현상 점 없앨 수 없을까? 무난하게 해당페이지로
      넘어가는 방식이 되었으면 좋겠어. 요즘 이 정도는 기본적으로 되는 것 같던데..."
   ───────────────────────────────────────────────────────────────────────────
   [v331.1 라이브·로컬 실측 — 390×844 · CPU 4배 감속 · PerformanceObserver]
     탭 하나 누르고 rvShowTab 이 '돌려주기까지' 동기 구간 227~757ms
       (사업 643 · 시세 638 · 자료 757 · 커뮤니티 334 · 홈 227)
     그 뒤 첫 페인트까지 112~454ms, 800ms 시점 누적 1.0~2.6초.
     프레임 1~9장/초 → 화면이 '죽은 그림'이 되었다가 한 번에 바뀐다.
   ───────────────────────────────────────────────────────────────────────────
   [원인 — CDP Profiler 호출 스택 집계 (탭 1회 = 1.4초 창)]
     ① 우리 전환 코드가 스스로 '전체 배치'를 두 번 강제했다
        · v292 의 유령 덮개: getComputedStyle + getBoundingClientRect (874ms)
        · v328 의 막(veil) 위치: 헤더 rect (95ms)
     ② v328 의 '전환 창'이 640ms 로 짧아, 탭 한 번에 640ms 넘게 걸리면
        그 뒤에 도착하는 계측들이 창이 닫힌 줄 알고 그대로 달렸다
        · v323 sync/capToggle(문서 전체 rect) 380~1,000ms
        · v304 runAll → hitFix(활성 팬 전체 rect) 727ms
        · v302 syncScrollEdge·segFix 250~460ms
        · v248 collect/cardOf 570ms · v245 scanRails 247ms
        · v330 patchContrast 200~424ms · v331 sweep 70~273ms
        합계가 곧 '우당탕' 이었다. 한 모듈씩은 작지만 같은 순간에 몰린다.
     ③ 새 화면에 v270PaneIn(0→1 · 10px 상승 300ms) 이 겹쳐, 배치가 늦으면
        '떠오르는 모션'이 배치와 어긋나 두 번 움직이는 것처럼 보였다.
   ───────────────────────────────────────────────────────────────────────────
   [이 모듈이 하는 일]
     ① 유령·막·덮개를 쓰지 않는다 — 누른 화면은 마지막으로 그려진 그대로 남아 있고
        (메인 스레드가 막혀도 이전 프레임이 화면에 남는다), 새 화면이 준비되는 순간
        150ms 페이드 인으로 한 번만 나타난다. 겹치는 유령 레이어·크로스페이드·
        상승 모션이 없으니 글자가 겹칠 프레임도, 튈 프레임도 없다.
     ② 조용한 창: 누른 순간부터 화면이 바뀐 뒤 480ms 까지 다른 모듈의 '전체 훑기'를
        세워 두고(hold), 창이 닫힌 뒤 프레임당 7ms 예산으로 나눠서 한 번씩만 돌린다.
        → 배치가 한 번만 계산되고, 화면은 전환 내내 60fps 를 유지한다.
     ③ v328 의 창도 함께 늘려(v328.open) v328 에 이미 붙어 있는 가드
        (v323 sync·heal·capToggle, v289 afterMount, v304 runAll)가 살아 있게 한다.
     ④ 새 화면의 섹션 등장 모션(.in / reveal)은 창이 닫힌 뒤 확정 — 배경에서 이미
        완성된 화면이 나타난다.
     ⑤ 비상 스위치 ?nov332=1 (이 모듈만 끄면 이전 동작 그대로)
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v332) return;
  window.__sg5v332 = 1;

  var W = window, D = document;
  function $(id) { return D.getElementById(id); }
  function qs(s, r) { return (r || D).querySelector(s); }
  function now() { return (W.performance && performance.now) ? performance.now() : Date.now(); }
  function safe(n, fn) { try { return fn(); } catch (e) { if (W.console && console.warn) console.warn('[v332] ' + n, e && e.message); } }

  var REDUCED = false;
  try { REDUCED = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
  try { if (/[?&]nov332=1/.test(location.search)) { window.__sg5v332off = 1; return; } } catch (e) {}

  /* ── 0) 시간 상수 ─────────────────────────────────────────────────────── */
  var WIN = 480;        /* 화면이 바뀐 뒤 이만큼은 다른 모듈의 계측을 세운다 */
  var WIN_SUB = 360;    /* 세그먼트(서브탭) 전환 창 */
  var TAP = 1400;       /* 누른 순간부터의 창 — 첫 방문 탭은 1초 넘게 걸린다 */
  var BUDGET = 7;       /* 창이 닫힌 뒤 프레임당 일 예산(ms) */
  var FADE = 110;       /* 새 화면 페이드 인 — 0.82 에서 시작해 '빈 화면'이 한 프레임도 없다 */
  var DIM = 0.055;      /* 누른 즉시의 옅은 딤(합성 레이어에서만 흐른다) */

  /* 유령을 만들지 않는다는 표시 — v270·v262 가 읽는다 */
  window.__sg5v332NoGhost = 1;

  /* ── 1) 스타일 ────────────────────────────────────────────────────────── */
  var CSS = [
    /* ③ 새 화면에 겹쳐 걸리던 '등장 모션' 셋을 모두 끈다 — 페이드는 이 모듈 하나가 맡는다.
       · v270 v270PaneIn(0→1 · 10px · 300ms)      … 배치가 늦으면 모션이 배치 뒤에 흘렀다
       · v292 v292PaneIn(10px · 260ms · .sg5-in)   … 같은 상승이 한 번 더
       · v262 v262SubIn(0→1 · 8px · 260ms)         … 서브팬이 0 에서 시작해 '하얀 판'이 보였다
       (실측: 탭을 누르면 새 화면이 0 → 0.27 → 0.96 → 1 로 260ms 동안 비쳐 보였다) */
    'html:root[data-theme] body:not(#x) .rv-pane.is-active,html:root body:not(#x) .rv-pane.is-active,',
    'html:root[data-theme] body:not(#x) .rv-pane.is-active.sg5-in,html:root body:not(#x) .rv-pane.is-active.sg5-in{animation:none!important;}',
    'html:root[data-theme] body:not(#x) .rv-pane .rv-subpane.is-active,',
    'html:root body:not(#x) .rv-pane .rv-subpane.is-active{animation:none!important;}',
    /* 전환 중 새 화면의 섹션 등장 모션(0.55s · 18px)도 끈다 */
    'html body.v332-switch .rv-pane.is-active .section,',
    'html body.v332-switch .rv-pane.is-active .reveal{',
    '  transition:none!important;opacity:1!important;transform:none!important;}',
    /* 전환 중 떠 있는 버튼(글쓰기 FAB·맨 위로)은 감춘다 — 새 화면 위에 겹쳐 보이지 않게 */
    'html body.v332-switch .sg5cm-fab,html body.v332-switch .to-top{opacity:0!important;transition:opacity .1s ease;}',
    /* 누른 즉시의 옅은 딤 — 합성 레이어 하나. 굳은 화면이 '죽은 그림'으로 보이지 않게 */
    '#sg5V332Dim{position:fixed;left:0;right:0;top:0;bottom:0;z-index:76;pointer-events:none;',
    '  background:#000;opacity:0;will-change:opacity;transform:translateZ(0);}',
    '@media (prefers-reduced-motion:reduce){#sg5V332Dim{display:none!important;}}'
  ].join('\n');

  function injectCss() {
    var el = $('sg5V332Css');
    if (!el) { el = D.createElement('style'); el.id = 'sg5V332Css'; (D.head || D.documentElement).appendChild(el); }
    if (el.getAttribute('data-v') !== 'v332') { el.textContent = CSS; el.setAttribute('data-v', 'v332'); }
  }

  /* ── 2) 조용한 창 ─────────────────────────────────────────────────────── */
  var until = 0;
  function busy() { return until > 0 && now() < until; }
  function open(ms) {
    var end = now() + (ms || WIN);
    if (end > until) until = end;
    /* v328 의 창도 같이 늘린다 — v328 에 붙어 있는 가드들이 그대로 살아난다 */
    safe('v328win', function () { if (W.SG5V328 && W.SG5V328.open) W.SG5V328.open(ms || WIN); });
    arm();
  }

  var q = [];            /* [{fn, ctx, args, at}] — 함수마다 하나만 남긴다 */
  function hold(fn, ctx, args, delay) {
    if (typeof fn !== 'function' || !busy()) return false;
    var at = now() + (delay || 0);
    for (var i = 0; i < q.length; i++) {
      if (q[i].fn === fn) { q[i].ctx = ctx; q[i].args = args; q[i].at = at; return true; }
    }
    if (q.length > 48) return false;
    q.push({ fn: fn, ctx: ctx, args: args, at: at });
    arm();
    return true;
  }
  function defer(fn, delay) { if (typeof fn !== 'function') return; q.push({ fn: fn, ctx: null, args: null, at: now() + (delay || 0) }); arm(); }

  var drainRaf = 0;
  function arm() {
    if (drainRaf) return;
    drainRaf = requestAnimationFrame(function step() {
      drainRaf = 0;
      if (!q.length) return;
      if (busy()) { arm(); return; }
      var t0 = now(), n = 0;
      while (q.length && now() - t0 < BUDGET && n < 8) {
        if (q[0].at > now()) { arm(); return; }
        var it = q.shift();
        try { it.fn.apply(it.ctx, it.args || []); } catch (e) {}
        n++;
      }
      if (q.length) arm();
    });
  }

  /* 창이 닫힌 뒤: 새 화면의 섹션·카드를 '이미 나온 상태'로 확정하고 클래스를 뺀다 */
  function settle() {
    safe('settle', function () {
      var pane = qs('.rv-pane.is-active');
      if (pane) {
        var els = pane.querySelectorAll('.section,.reveal');
        for (var i = 0; i < els.length; i++) els[i].classList.add('in');
      }
      D.body.classList.remove('v332-switch');
    });
  }

  /* ── 3) 누른 즉시의 딤 ────────────────────────────────────────────────── */
  var dimEl = null, dimAt = 0, dimAn = null, dimTimer = 0;
  function dimIn() {
    if (REDUCED) return;
    if (dimAt && now() - dimAt < 400) return;    /* 한 번의 탭에 두 번 걸지 않는다 */
    dimAt = now();
    /* 화면이 안 바뀌는 탭(이미 그 탭)을 눌러도 딤이 남지 않게 스스로 걷는다 */
    clearTimeout(dimTimer);
    dimTimer = setTimeout(function () { safe('dimSelf', dimOut); }, 520);
    safe('dim', function () {
      if (!dimEl || !dimEl.isConnected) {
        dimEl = D.getElementById('sg5V332Dim');
        if (!dimEl) { dimEl = D.createElement('div'); dimEl.id = 'sg5V332Dim'; dimEl.setAttribute('aria-hidden', 'true'); D.body.appendChild(dimEl); }
      }
      try { if (dimAn) dimAn.cancel(); } catch (e) {}
      dimAn = null;
      dimEl.style.opacity = '0';
      try { dimAn = dimEl.animate([{ opacity: 0 }, { opacity: DIM }], { duration: 120, easing: 'ease-out', fill: 'both' }); } catch (e) {}
    });
  }
  function dimOut() {
    if (!dimEl) return;
    var el = dimEl;
    safe('dimOut', function () {
      try {
        if (dimAn) dimAn.cancel();
        var a = el.animate([{ opacity: DIM }, { opacity: 0 }], { duration: 120, easing: 'linear', fill: 'both' });
        a.onfinish = function () { try { a.cancel(); } catch (e) {} try { if (el.parentNode) el.parentNode.removeChild(el); } catch (e2) {} };
      } catch (e) { try { if (el.parentNode) el.parentNode.removeChild(el); } catch (e2) {} }
    });
    dimEl = null; dimAn = null;
  }

  /* ── 4) 새 화면 페이드 인 ─────────────────────────────────────────────── */
  var fadePaneEl = null, fadeAt = 0;
  function fadeIn(pane) {
    if (!pane || REDUCED) return;
    /* 같은 전환에서 감싸는 층이 겹쳐 두 번 불릴 수 있다 — 한 번만 건다 */
    if (pane === fadePaneEl && now() - fadeAt < 160) return;
    fadePaneEl = pane; fadeAt = now();
    safe('fade', function () {
      var a;
      try {
        a = pane.animate([{ opacity: 0.82 }, { opacity: 1 }],
          { duration: FADE, easing: 'cubic-bezier(.22,.8,.26,1)', fill: 'both' });
      } catch (e) { return; }
      a.pause();
      var played = false;
      function play() { if (played) return; played = true; try { a.play(); } catch (e) {} }
      /* 새 화면이 실제로 그려지는 첫 프레임부터 흐른다 — 배치가 길면 그 뒤에.
         (배치가 도는 동안 애니메이션 시계가 먼저 흘러 '한 프레임에 툭' 바뀌던 것 방지) */
      requestAnimationFrame(function () { requestAnimationFrame(play); });
      setTimeout(function () { safe('fadePlay', play); }, 320);
      a.onfinish = function () { try { a.cancel(); } catch (e) {} };
    });
  }

  /* ── 5) 전환 지점 — 가장 바깥에서 감싼다 ───────────────────────────────── */
  function wrapSwap() {
    var prev = W.sg5PaneSwap;
    if (typeof prev !== 'function' || prev.__v332) return false;
    W.sg5PaneSwap = function (tab, opts, apply) {
      var cur = D.body.getAttribute('data-rv-tab') || '';
      var next = $('pane-' + tab);
      if (cur && cur === tab && next && next.classList.contains('is-active')) {
        /* 같은 화면 — 창을 열지 않는다(아래 모듈들이 그대로 처리) */
        return prev.call(W, tab, opts, apply);
      }
      open(TAP);
      D.body.classList.add('v332-switch');
      var r;
      try { r = prev.call(W, tab, opts, apply); }
      catch (e) { D.body.classList.remove('v332-switch'); until = 0; throw e; }
      /* 화면이 바뀐 '지금'부터 창을 다시 연다 — 배치·계측이 다 끝난 뒤에 닫힌다 */
      open(WIN);
      clearTimeout(dimTimer);
      dimOut();
      fadeIn(qs('.rv-pane.is-active'));
      clearTimeout(wrapSwap.__t);
      wrapSwap.__t = setTimeout(function () { safe('settleT', settle); }, WIN + 40);
      return r;
    };
    W.sg5PaneSwap.__v332 = 1;
    return true;
  }

  function wrapSub() {
    var prev = W.sg5SubSwap;
    if (typeof prev !== 'function' || prev.__v332) return false;
    W.sg5SubSwap = function (id, opts, apply) {
      open(WIN_SUB);
      D.body.classList.add('v332-switch');
      var r = prev.apply(W, arguments);
      open(WIN_SUB);
      dimOut();
      fadeIn(qs('.rv-subpane.is-active'));
      clearTimeout(wrapSub.__t);
      wrapSub.__t = setTimeout(function () { safe('settleT2', settle); }, WIN_SUB + 40);
      return r;
    };
    W.sg5SubSwap.__v332 = 1;
    return true;
  }

  /* ── 6) 부팅 ─────────────────────────────────────────────────────────── */
  var tries = 0;
  function boot() {
    safe('css', injectCss);
    var a = wrapSwap(), b = wrapSub();
    if ((!a || !b) && tries++ < 120) setTimeout(boot, 100);
  }
  safe('boot', boot);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { safe('boot2', boot); });
  else setTimeout(function () { safe('boot3', boot); }, 0);
  [300, 1200, 2800, 5200].forEach(function (ms) {
    setTimeout(function () { safe('late', function () { wrapSwap(); wrapSub(); }); }, ms);
  });

  /* 탭·세그먼트를 누른 즉시 옅은 딤 — 화면이 바뀌는 탭일 때만(이미 그 탭이면 딤도 없다).
     전환 창은 wrapSwap 이 sg5PaneSwap 안에서 연다 — 누르기만 하고 아무 일도 없는
     탭(이미 보고 있는 탭)에서 다른 모듈의 일을 1.4초 세워 두지 않게. */
  D.addEventListener('pointerdown', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var el = t.closest('.rv-tab,.rv-subtab,[data-subtab],[data-nav-action]');
    if (!el) return;
    var cur = D.body.getAttribute('data-rv-tab') || '';
    var want = el.getAttribute('data-tab') || el.getAttribute('data-subtab') || '';
    if (!el.hasAttribute('data-subtab') && !el.classList.contains('rv-subtab') && want && want === cur) return;
    if (el.getAttribute('data-nav-action') === 'mypage') return;   /* 시트만 열린다 */
    dimIn();
  }, { passive: true, capture: true });

  /* 혹시 남은 표시가 화면을 덮지 않게 */
  setInterval(function () {
    if (busy()) return;
    if (dimEl && !dimAn) dimOut();
    if (D.body.classList.contains('v332-switch')) settle();
  }, 3000);

  /* ── 7) 바깥 공개 — 다른 모듈이 한 줄로 붙인다 ────────────────────────── */
  W.SG5V332 = {
    version: 'v332',
    busy: busy,
    hold: hold,
    defer: defer,
    open: open,
    left: function () { return Math.round(Math.max(0, until - now())); },
    stats: function () { return { busy: busy(), left: Math.round(Math.max(0, until - now())), queued: q.length }; }
  };
  /* 모듈에서 짧게 부르는 별칭 (없으면 undefined — 가드가 자연히 꺼진다) */
  W.__sg5v332Hold = hold;
  W.__sg5v332Busy = busy;
})();
