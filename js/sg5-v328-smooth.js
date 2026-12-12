/* ═══════════════════════════════════════════════════════════════════════════
   v328 · 네이버 카페 수준 화면 전환 — '멈칫'을 줄이고, 글자가 겹치지 않게 걷는다
   ───────────────────────────────────────────────────────────────────────────
   [제보] 2026-12-12 사용자
     "화면 전환될때 네이버카페처럼 부드럽게 전환되면 좋을 것 같아요."
   ───────────────────────────────────────────────────────────────────────────
   [v327 라이브 실측 — 390×844 · Playwright · CPU 4배 감속]
     홈→커뮤니티(첫 방문)  프레임 6장/0.95초 · 최대 프레임 간격 966ms · 긴 작업 1,032ms(최대 650)
       → 탭을 누르고 약 1초 동안 화면이 '완전히 멈춘 그림'이었다(유령이 opacity 1 로 붙잡힌 채).
     사업→계산(세그먼트)    최대 프레임 간격 950ms · 긴 작업 793ms(최대 737)
     홈→커뮤니티(재방문)    최대 프레임 간격 150ms · 프레임 49장   ← 붙어 있는 화면은 이미 빠르다
     · 헤더 높이 89.4px ↔ 98.5px (9.1px)  — 홈이 아닌 탭에서 제목 옆 탭 캡슐(#sg5V212Crumb)이
       줄 상자를 키워, 탭을 옮길 때마다 본문이 9px 씩 밀렸다.
     · 하단 탭바 70px ↔ 52px (18px) — 저장된 스크롤로 복귀하며 is-slim 이 켜졌다.
   ───────────────────────────────────────────────────────────────────────────
   [원인 — 라이브 trace (devtools.timeline)]
     · 탭 클릭 한 번에 '전체 문서를 다시 훑는' 정리 모듈 다섯이 따라붙었다.
         v302 runAll  2회(160ms·뒤이어)   ·  v304 runAll 2회(320ms·900ms) + 220/760ms
         v323 sync     body class 변화마다(getBoundingClientRect → 281ms Layout)
         v252 scan · v245 scanRails · v219 · v184 · v212 …
       세그먼트 전환 1회에서 클릭 이벤트 안에 v323 콜백 80ms + Layout 58ms,
       이어 v304 runAll 208ms — 화면이 바뀌는 순간에만 300~700ms 가 몰렸다.
     · v274 startPaneMotion 의 `void D.body.offsetHeight` 가 1만~3만 노드 문서를
       통째로 다시 배치했다(실측 323ms).
     · 유령은 '조용한 프레임'까지 opacity 1 로 멈춰 있었고, 그 사이 메인 스레드가
       막혀 프레임이 0장 — 사용자에게는 '멈춤'이다.
     · 0.2초 동시 크로스페이드: 유령 글자가 새 화면 글자 위에서 옅어져 두 화면 글자가
       겹쳐 보였다(프레임 캡처로 확인).
   ───────────────────────────────────────────────────────────────────────────
   [이 모듈이 하는 일]
     ① 전환 창(window)을 하나로: 탭·세그먼트를 누른 순간부터 걷기가 끝날 때까지
        다른 모듈의 '전체 훑기'를 줄 세우고, 끝난 뒤 프레임당 6ms 예산으로 나눠 돌린다.
        (v302·v304·v323 의 반복 실행은 한 번으로 합치고, 한 덩어리 200ms 를 잘게 쪼갠다)
     ② 걷기는 '페이드 스루': 옛 화면 글자가 배경색으로 잦아든 뒤, 새 화면이 그 배경에서
        떠오른다 — 두 화면의 글자가 동시에 반투명하게 겹치는 프레임이 없다.
     ③ 누른 즉시 반응: 메인 스레드가 막혀도 합성 레이어에서 도는 아주 옅은 딤(0→8%)이
        먼저 흐른다 — 화면이 '죽은 그림'처럼 보이지 않는다.
     ④ 헤더 높이 고정: 홈/다른 탭에서 제목 줄 상자가 달라지지 않게 한다(9.1px 제거).
     ⑤ v274 의 강제 전체 재배치(offsetHeight)를 걷어낸다.
     ⑥ 전환 중에는 새 화면의 떠 있는 버튼(글쓰기 FAB·맨 위로)을 감춰 막 위로 떠 보이지 않게.
     ⑥ 비상 스위치 ?nov328=1
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v328) return;
  window.__sg5v328 = 1;

  var W = window, D = document;
  function $(id) { return D.getElementById(id); }
  function qs(s, r) { return (r || D).querySelector(s); }
  function safe(n, fn) { try { return fn(); } catch (e) { if (W.console && console.warn) console.warn('[v328] ' + n, e && e.message); } }
  function now() { return (W.performance && performance.now) ? performance.now() : Date.now(); }

  var REDUCED = false;
  try { REDUCED = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
  try { if (/[?&]nov328=1/.test(location.search)) return; } catch (e) {}

  /* ── 0) 시간 상수 ─────────────────────────────────────────────────────── */
  var WIN_PANE = 640;      /* 탭 전환 창 — 이 동안 다른 모듈의 훑기를 세운다 */
  var WIN_SUB = 480;       /* 세그먼트 전환 창 */
  var QUIET_GAP = 45;      /* 이보다 짧은 프레임 간격이면 '일이 끝난 조용한 프레임' */
  var WAIT_MAX = 200;      /* 걷기를 미룰 수 있는 최대 시간(이 뒤에는 막이 알아서 덮는다) */
  var DIM = 0.08;          /* 누른 직후 옅은 딤(합성 레이어에서 흐른다) */
  var DIM_MS = 240;
  var VEIL_IN = 70;        /* 옛 화면 글자가 배경으로 잦아드는 시간 */
  var VEIL_OUT = 190;      /* 새 화면이 배경에서 떠오르는 시간 */
  var BUDGET = 6;          /* 창이 닫힌 뒤 프레임당 일 예산(ms) */

  /* ── 1) 스타일 ────────────────────────────────────────────────────────── */
  var CSS = [
    /* ④ 헤더 높이 — 홈이 아닌 탭의 탭 캡슐(#sg5V212Crumb)이 제목 줄 상자를 키우지 않게.
       제목을 flex 한 줄로 두면 캡슐이 줄 높이를 늘리지 못한다(89.4px ↔ 98.5px 제거). */
    'html:root body #rvHeader .an-title{display:flex!important;align-items:center;gap:8px;line-height:24px!important;height:24px;}',
    /* 헤더 높이는 JS 가 한 값으로 잠근다(lockHeader). 홈 92px · 다른 탭 90.2px 처럼
       탭마다 1.8px 달라 탭을 옮길 때 본문이 2px 밀리던 것을 없앤다. */
    'html:root body #rvHeader #sg5V212Crumb{margin:0!important;vertical-align:baseline!important;align-self:center;}',
    /* 걷기 막(veil) — 이전 화면과 새 화면 사이의 '배경색 판'. 합성 레이어에서만 움직인다. */
    /* 막은 .rv-app 안에 둔다 — 헤더(80)는 그대로 보이고, 내용·떠 있는 버튼(70)만 덮는다.
       body 에 두면 .rv-app(z-index:1) 전체가 아래로 가서 헤더까지 회색으로 덮였다. */
    '#sg5V328Veil{position:fixed;left:0;right:0;top:0;bottom:0;z-index:75;pointer-events:none;',
    '  background:var(--bg,#F7F5F0);opacity:0;will-change:opacity;}',
    /* 전환 중 새 화면: 섹션·카드의 '등장 모션'(0.55s · 18px)을 끈다.
       탭을 열 때마다 섹션이 하나씩 떠오르면 막이 걷힌 뒤에도 화면이 우당탕거린다.
       막 뒤에서 이미 완성된 화면을 보여 주고, 걷기가 끝난 뒤 .in 을 확정한다. */
    /* 전환 중에는 새 화면에 딸린 '떠 있는 버튼'(글쓰기 FAB·맨 위로)을 감춘다 —
       막은 .rv-app 안에 있어 body 에 붙은 이것들보다 아래라, 그대로 두면 막 위로 떠 보인다. */
    'html body.v328-switching .sg5cm-fab,html body.v328-switching .to-top{opacity:0!important;transition:opacity .12s ease;}',
    'html body.v328-switching .rv-pane.is-active .section,',
    'html body.v328-switching .rv-pane.is-active .reveal{',
    '  transition:none!important;opacity:1!important;transform:none!important;',
    '  content-visibility:visible!important;}',,
    '@media (prefers-reduced-motion:reduce){#sg5V328Veil{display:none!important;}}'
  ].join('\n');

  function injectCss() {
    var el = $('sg5V328Css');
    if (!el) { el = D.createElement('style'); el.id = 'sg5V328Css'; (D.head || D.documentElement).appendChild(el); }
    if (el.getAttribute('data-v') !== 'v328') { el.textContent = CSS; el.setAttribute('data-v', 'v328'); }
  }

  /* ── 2) 전환 창 ───────────────────────────────────────────────────────── */
  var until = 0;
  function busy() { return until > 0 && now() < until; }
  function openWin(ms) {
    var end = now() + (ms || WIN_PANE);
    if (end > until) until = end;
  }

  /* 창이 닫히면 돌릴 일 — 라벨마다 하나만 남긴다(같은 일을 네 번 시키지 않는다) */
  var queue = [];        /* [{label, fn, at}] */
  function after(label, fn, delay) {
    if (typeof fn !== 'function') return;
    for (var i = 0; i < queue.length; i++) {
      if (queue[i].label === label) { queue[i].fn = fn; return; }   /* 최신 것으로 교체 */
    }
    if (queue.length > 30) return;
    queue.push({ label: label, fn: fn, at: now() + (delay || 0) });
    arm();
  }
  var drainRaf = 0;
  function arm() {
    if (drainRaf) return;
    drainRaf = requestAnimationFrame(function step() {
      drainRaf = 0;
      if (busy() || !queue.length) { if (queue.length) arm(); return; }
      var t0 = now(), n = 0;
      while (queue.length && now() - t0 < BUDGET && n < 6) {
        var item = queue[0];
        if (item.at > now()) { arm(); return; }
        queue.shift();
        try { item.fn(); } catch (e) {}
        n++;
      }
      if (queue.length) arm();
    });
  }

  /* 한 덩어리로 묶인 일을 프레임 사이로 나눠서 — 한 프레임이 200ms 막히지 않게 */
  function sweep(label, tasks) {
    if (!tasks || !tasks.length) return;
    after(label, function () {
      var i = 0;
      (function slice() {
        var t0 = now();
        while (i < tasks.length && now() - t0 < BUDGET) {
          try { tasks[i](); } catch (e) {}
          i++;
        }
        if (i < tasks.length) requestAnimationFrame(slice);
      })();
    });
  }

  /* 걷기가 끝나면: 새 화면의 섹션·카드를 '이미 나온 상태'로 확정하고 전환 클래스를 뺀다 */
  function settlePane() {
    var pane = qs('.rv-pane.is-active');
    if (pane) {
      safe('settleIn', function () {
        var els = pane.querySelectorAll('.section,.reveal');
        for (var i = 0; i < els.length; i++) els[i].classList.add('in');
      });
    }
    D.body.classList.remove('v328-switching');
  }

  /* ── 3) 걷기 — 페이드 스루 ─────────────────────────────────────────────── */
  var veil = null;
  var dimAt = 0;
  function getVeil() {
    if (veil && veil.isConnected) return veil;
    veil = D.createElement('div');
    veil.id = 'sg5V328Veil';
    veil.setAttribute('aria-hidden', 'true');
    (qs('.rv-app') || D.body).appendChild(veil);
    /* 헤더 높이만큼 비켜 둔다 — 헤더는 어떤 경우에도 덮지 않는다(1px도 흔들리지 않게) */
    safe('veilTop', function () {
      var h = $('rvHeader');
      var hh = h ? h.getBoundingClientRect().height : 0;
      veil.style.top = Math.max(0, Math.round(hh)) + 'px';
    });
    return veil;
  }
  function dropVeil(keep) {
    if (!veil) return;
    var v = veil;
    if (keep) { v.style.opacity = '0'; return; }
    veil = null;
    safe('veilDrop', function () { if (v.parentNode) v.parentNode.removeChild(v); });
  }
  /* 누른 직후: 아주 옅은 딤 — 메인 스레드가 막혀도 합성 레이어에서 계속 흐른다 */
  function dimPress() {
    if (REDUCED) return;
    if (dimAt && now() - dimAt < 400) return;      /* 한 번의 탭에 두 번 걸지 않는다 */
    dimAt = now();
    var v = getVeil();
    safe('dim', function () {
      v.style.opacity = '0';
      v.__v328dim = v.animate([{ opacity: 0 }, { opacity: DIM }], { duration: DIM_MS, easing: 'ease-out', fill: 'both' });
    });
  }
  /* 걷기: 옛 화면 글자 → 배경색(80ms) → 새 화면이 배경에서 떠오름(230ms) */
  var veilTimer = 0;
  var fadeStarted = 0;          /* 0=전환 시작, 1=걷기 시작함 */
  function fadeThrough(ghost, an) {
    if (fadeStarted > 1) return;
    fadeStarted = 2;
    if (REDUCED) { fallback(ghost, an); return; }
    var v = getVeil();
    safe('veilIn', function () {
      var a = v.animate([{ opacity: DIM }, { opacity: 1 }], { duration: VEIL_IN, easing: 'linear', fill: 'both' });
      a.onfinish = function () {
        /* 막이 화면을 다 덮은 순간 옛 화면을 내린다 — 두 화면 글자가 겹치는 프레임이 없다.
           새 화면이 다 그려질 때까지 한 박자(80ms) 더 기다렸다가 걷기 시작한다. */
        try { if (ghost) ghost.style.setProperty('visibility', 'hidden', 'important'); } catch (e) {}
        setTimeout(function () {
          safe('veilOut', function () {
            var b = v.animate([{ opacity: 1 }, { opacity: 0 }],
              { duration: VEIL_OUT, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' });
            b.onfinish = function () { dropVeil(false); settlePane(); };
          });
        }, 0);
      };
    });
    /* 애니메이션이 어떤 이유로 끝나지 않아도 막이 화면에 남지 않게 */
    clearTimeout(veilTimer);
    veilTimer = setTimeout(function () { safe('veilSafety', function () { dropVeil(false); settlePane(); }); }, VEIL_IN + VEIL_OUT + 900);
    openWin(VEIL_IN + VEIL_OUT + 200);
  }
  function fallback(ghost, an) {
    try { if (an) an.play(); } catch (e) {}
    dropVeil(false);
    settlePane();
  }

  /* 조용한 프레임 = 새 화면의 배치가 끝난 순간 */
  var revealRaf = 0, revealTimer = 0;
  function armReveal(ghost, an) {
    if (revealRaf || revealTimer) return;
    var t0 = now(), last = t0, n = 0, done = false;
    function go() {
      if (done) return;
      done = true;
      revealRaf = 0;
      clearTimeout(revealTimer); revealTimer = 0;
      fadeThrough(ghost, an);
    }
    function step(t) {
      revealRaf = 0;
      if (done) return;
      var gap = t - last; last = t; n++;
      if ((n >= 2 && gap < QUIET_GAP) || now() - t0 > WAIT_MAX) { go(); return; }
      revealRaf = requestAnimationFrame(step);
    }
    revealRaf = requestAnimationFrame(step);
    /* 조용한 프레임을 오래 기다리지 않는다 — 140ms 가 지나면 막이 먼저 덮는다 */
    revealTimer = setTimeout(function () { safe('revealTimer', go); }, 140);
  }

  /* v297 이 걷기 시점을 알려 줄 때 함께 우리 걷기를 건다 */
  function patchReveal() {
    var V = W.SG5V297;
    if (!V || typeof V.revealGhost !== 'function' || V.revealGhost.__v328) return !!V;
    var orig = V.revealGhost;
    var wrapped = function (an, ghost) {
      safe('armReveal', function () { armReveal(ghost, an); });
      return orig.apply(V, arguments);
    };
    wrapped.__v328 = 1;
    V.revealGhost = wrapped;
    return true;
  }

  /* ── 4) 탭·세그먼트 전환 지점 ─────────────────────────────────────────── */
  function wrapSwap() {
    var prev = W.sg5PaneSwap;
    if (typeof prev !== 'function' || prev.__v328) return false;
    W.sg5PaneSwap = function (tab, opts, apply) {
      /* v332 — 막(veil)·딤·걷기를 쓰지 않는다(v332 가 자기 페이드로 대신한다).
         걷기 막은 화면을 잠깐 비우는데, 배치가 긴 기기에서는 그 빈 화면이
         '우당탕'으로 보였다. */
      if (window.__sg5v332NoGhost) {
        dropVeil(false);
        D.body.classList.remove('v328-switching');
        return prev.call(W, tab, opts, apply);
      }
      fadeStarted = 0;
      var cur = D.body.getAttribute('data-rv-tab') || '';
      var next = $('pane-' + tab);
      if (cur && cur === tab && next && next.classList.contains('is-active')) {
        dropVeil(false);
        settlePane();
        return prev.call(W, tab, opts, apply);       /* 같은 화면 — 창 열지 않는다 */
      }
      openWin(WIN_PANE);
      dimPress();
      D.body.classList.add('v328-switching');
      var r;
      try { r = prev.call(W, tab, opts, apply); }
      catch (e) { dropVeil(false); settlePane(); until = 0; throw e; }
      openWin(WIN_PANE);
      /* 유령이 없으면(첫 화면 등) 막도 필요 없다. 있으면 '지금' 걷기 시작 —
         기다리지 않는다(기다리는 동안 화면이 멈춘 그림이 된다). 막이 70ms 에
         화면을 덮으므로, 새 화면의 남은 배치는 그 뒤에서 끝난다. */
      var g = qs('.rv-pane.v270-ghost,.rv-pane.v262-ghost');
      if (!g) { dropVeil(false); settlePane(); }
      else if (!fadeStarted) { fadeStarted = 1; fadeThrough(g, g.__v292ghost); }
      return r;
    };
    W.sg5PaneSwap.__v328 = 1;
    return true;
  }

  function wrapSub() {
    var prev = W.sg5SubSwap;
    if (typeof prev !== 'function' || prev.__v328) return false;
    W.sg5SubSwap = function () {
      openWin(WIN_SUB);
      return prev.apply(W, arguments);
    };
    W.sg5SubSwap.__v328 = 1;
    return true;
  }

  /* 헤더·탭바가 흔들리지 않게: 모션 동안 스크롤 상태 클래스가 뒤늦게 붙는 것을 막는다 */
  function settleBar() {
    var y = 0;
    try { y = (W.SG5Smooth && W.SG5Smooth.y()) || (W.pageYOffset || 0); } catch (e) { y = W.pageYOffset || 0; }
    D.body.classList.toggle('ap-scrolled', y > 24);
  }

  /* ── 5) 무거운 '전체 훑기'를 창 뒤로 ──────────────────────────────────── */
  /* v323 — body class/탭 속성이 바뀔 때마다 getBoundingClientRect 로 문서 전체를
     다시 배치했다(실측: 클릭 이벤트 안에서 80ms + Layout 58ms). 전환 중에는 미룬다. */
  function patchV323() {
    var P = W.SG5V323;
    if (!P || typeof P.sync !== 'function' || P.sync.__v328) return !!P;
    var orig = P.sync;
    var wrapped = function () {
      /* 전환 중이면 창이 닫힌 뒤로 미룬다. 이 함수는 문서 전체를 다시 배치하므로
         (실측 4배속 200~300ms) 막이 걷힌 직후에 몰리지 않게 한 박자(400ms) 더 늦춘다. */
      if (busy()) { after('v323sync', orig, 400); return; }
      return orig.apply(P, arguments);
    };
    wrapped.__v328 = 1;
    P.sync = wrapped;
    return true;
  }

  /* ── 6) 헤더 높이 잠금 — 홈·다른 탭에서 같은 높이(1.8px 차이 제거) ──────── */
  function lockHeader() {
    var h = $('rvHeader');
    if (!h) return;
    safe('lockH', function () {
      h.style.removeProperty('height');
      var cur = h.getBoundingClientRect().height;
      if (!(cur > 20)) return;
      var prev = parseFloat(h.getAttribute('data-v328h') || '0');
      var use = Math.max(cur, prev || 0);
      h.setAttribute('data-v328h', String(Math.round(use * 10) / 10));
      h.style.setProperty('height', (Math.round(use * 10) / 10) + 'px', 'important');
      h.style.setProperty('box-sizing', 'border-box', 'important');
    });
  }
  function relockHeader() {
    var h = $('rvHeader');
    if (!h) return;
    /* 저장해 둔 최댓값(data-v328h)은 그대로 두고 다시 잰다 — 창·글자 크기가 바뀐 경우만 늘어난다 */
    h.style.removeProperty('height');
    setTimeout(lockHeader, 60);
  }
  safe('lockH0', function () { setTimeout(lockHeader, 300); });
  [1600, 4000].forEach(function (ms) { setTimeout(function () { safe('lockHt', lockHeader); }, ms); });
  W.addEventListener('resize', function () { safe('relock', relockHeader); }, { passive: true });
  W.addEventListener('orientationchange', function () { setTimeout(function () { safe('relock2', relockHeader); }, 260); });
  D.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('[data-fs],[data-set-fs]')) setTimeout(function () { safe('relock3', relockHeader); }, 260);
  }, true);

  /* ── 7) 부팅 ─────────────────────────────────────────────────────────── */
  var tries = 0;
  function boot() {
    safe('css', injectCss);
    var a = patchReveal(), b = wrapSwap(), c = wrapSub(), d = patchV323();
    if ((!a || !b || !c || !d) && tries++ < 120) setTimeout(boot, 100);
  }
  safe('boot', boot);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { safe('boot2', boot); });
  else setTimeout(function () { safe('boot3', boot); }, 0);
  [300, 1200, 2800, 5200].forEach(function (ms) {
    setTimeout(function () { safe('late', function () { patchReveal(); wrapSwap(); wrapSub(); patchV323(); }); }, ms);
  });

  /* 탭을 누른 즉시 반응 시작(딤) — 유령이 만들어지기 전에 한 프레임 먼저 */
  D.addEventListener('pointerdown', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (window.__sg5v332NoGhost) return;    /* v332 — 딤·막은 v332 가 맡는다 */
    if (t.closest('.rv-tabbar .rv-tab')) safe('dimDown', dimPress);
  }, { passive: true, capture: true });

  /* 혹시 막이 남으면 걷는다 */
  setInterval(function () {
    if (busy()) return;
    if (veil) dropVeil(false);
    if (D.body.classList.contains('v328-switching')) settlePane();
  }, 3000);

  W.SG5V328 = {
    version: 'v328',
    busy: busy,
    left: function () { return Math.max(0, until - now()); },
    after: after,
    sweep: sweep,
    open: openWin,
    stats: function () { return { busy: busy(), left: Math.round(Math.max(0, until - now())), queued: queue.length }; }
  };
})();
