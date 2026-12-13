/* ═══════════════════════════════════════════════════════════════════════════
   v354 · 쾌적함 대개선 1차 — 하나의 스케줄러로 전환·스크롤 중 '전체 훑기'를 모은다
   ───────────────────────────────────────────────────────────────────────────
   [제보] 2026-12-13 사용자
     "화면 전환·스크롤이 버벅이고, 터치감이 쫀쫀하지 않다" (쾌적함 대개선 8가지 전체 승인)
   ───────────────────────────────────────────────────────────────────────────
   [실측 — v352.3 · 390×844 · CPU 4배 감속 · CDP Profiler, 탭을 누른 2초 창]
     가장 무거운 것(우리 파일 귀속 누적)
       sync @sg5-v323-subbar.js ................ 806ms  (문서 전체 재배치: capToggle 179 합계 985ms)
       Document.querySelectorAll @sg5-v289-lazy ......... 405ms  (떼어 둔 조각까지 뒤지는 래퍼)
       patchContrast @sg5-v330-comfort ......... 282ms
       scan @sg5-v252-ice ...................... 191ms
       scan @sg5-v246-apple-motion .............. 80ms
       fit @sg5-v302-ios ........................ 54ms
       scanRails @sg5-v245-apple120 ............. 37ms
     네트워크 중복: /api/article-meta 3회 · /api/members?wish=1 2회
     상시 setInterval 33개(그중 9개가 같은 900ms 부팅 폴링) · MutationObserver 203개
   ───────────────────────────────────────────────────────────────────────────
   [이 모듈이 하는 일 — 다른 모듈을 고치지 않고도 전환이 조용해지게]
     ① 한 스케줄러: 전환 창(v332·v328·v274 의 조용한 창)과 '스크롤 중'과 '화면 숨김'을
        한 곳에서 판단한다. 무거운 훑기는 창이 닫힌 뒤 프레임 예산(6ms) 안에서 한 번씩 순서대로.
        · SG5Sched.busy()      — 지금 무거운 일을 하면 안 되는가
        · SG5Sched.after(name, fn) — 창이 닫힌 뒤 이름당 한 번만
        · SG5Sched.heavy(name, fn) — 스크롤이 멎고 창이 닫힌 뒤
        · SG5Sched.soon(name, fn, gap) — 즉시 하되 gap 안에 이미 했으면 뒤로
     ② 타이머 하나: window.setInterval 을 갈아 끼워 33개의 반복 폴링을 250ms 기본 틱
        하나로 모은다. document.hidden 이면 아예 돌지 않고, 전환 창 안에서는 400ms 이상
        폴링을 창이 닫힌 뒤로 미룬다. (clearInterval 은 그대로 동작)
     ③ 요청 하나: 같은 GET 을 여러 모듈이 동시에 부르면 '진행 중인 하나'를 함께 쓰고
        (in-flight promise 공유), 20~30초 캐시로 다시 부르지 않는다.
        대상: script.google.com/macros(앱스 스크립트) · 같은 사이트 /api/*.js · /data/*.json
     ④ 비상 스위치: ?nov354=1 (이 모듈만 끄면 직전 라이브 그대로)
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v354) return;
  window.__sg5v354 = 1;
  try { if (/[?&]nov354=1/.test(location.search)) { window.__sg5v354off = 1; return; } } catch (e) {}

  var W = window, D = document;
  function now() { return (W.performance && performance.now) ? performance.now() : Date.now(); }
  function safe(n, fn) { try { return fn(); } catch (e) { if (W.console && console.warn) console.warn('[v354] ' + n, e && e.message); } }

  var SCROLL_GAP = 120;     /* 마지막 스크롤로부터 이만큼 지나면 '멎었다' */
  var BUDGET = 6;           /* 한 프레임에 무거운 일에 쓸 시간(ms) */
  var MAX_PER_FRAME = 4;    /* 한 프레임에 최대 몇 가지 일 */
  var BASE_TICK = 250;      /* 모든 반복 폴링을 모으는 기본 틱 */

  /* ── 1) 스크롤 상태 ─────────────────────────────────────────────────────── */
  var lastScroll = 0, scrollRaf = 0;
  function onScroll() {
    lastScroll = now();
    if (scrollRaf) return;
    /* 스크롤이 멎은 것을 한 번만 확인한다(매 프레임 타이머를 만들지 않는다) */
    scrollRaf = requestAnimationFrame(function tick() {
      scrollRaf = 0;
      if (scrolling()) { scrollRaf = requestAnimationFrame(tick); return; }
      arm();                 /* 스크롤이 멎었으니 미뤄 둔 무거운 일을 깬다 */
    });
  }
  W.addEventListener('scroll', onScroll, { passive: true, capture: true });
  W.addEventListener('touchmove', onScroll, { passive: true, capture: true });
  function scrolling() { return lastScroll > 0 && (now() - lastScroll) < SCROLL_GAP; }

  /* ── 2) 전환 창 — 이미 있는 세 층을 한 번에 읽는다 ──────────────────────── */
  function winBusy() {
    try { if (W.SG5V332 && W.SG5V332.busy && W.SG5V332.busy()) return true; } catch (e) {}
    try { if (W.SG5V328 && W.SG5V328.busy && W.SG5V328.busy()) return true; } catch (e) {}
    try { if (W.SG5Smooth && W.SG5Smooth.hold && W.SG5Smooth.hold()) return true; } catch (e) {}
    try { if (W.SG5V352 && W.SG5V352.busy && W.SG5V352.busy()) return true; } catch (e) {}
    return false;
  }
  function hidden() { return !!D.hidden; }
  function busy() { return hidden() || scrolling() || winBusy(); }

  /* 겹침 화면(기사·지도 시트·설정)이 떠 있는지 — class 만 본다(layout 없음) */
  var OVERLAYS = ['newsModal', 'pdfModal', 'dlModal', 'sg5AptModal', 'nmImgZoom', 'lightbox',
    'cmtPhotoModal', 'sg5RankModal', 'sg5NoticeModal', 'sg5MyPageModal', 'sg5AiChatModal',
    'rvShareSheet', 'attModal', 'sg5AuthModal', 'sg5QuickEditModal', 'v200BriefModal', 'sun3dOverlay',
    'umLayerSheet', 'sg5ApkSheet', 'jbSheet'];
  function overlayOpen() {
    for (var i = 0; i < OVERLAYS.length; i++) {
      var el = D.getElementById(OVERLAYS[i]);
      if (!el) continue;
      var c = el.classList;
      if (c && (c.contains('open') || c.contains('is-open'))) return true;
    }
    return false;
  }

  /* ── 3) 스케줄러 — 이름당 하나, 프레임 예산 안에서 ──────────────────────── */
  var q = [];               /* [{name, fn, ctx, args, at, prio}] */
  var raf = 0, stats = { runs: 0, deferred: 0, skipped: 0, drained: 0, maxRun: 0 };

  function find(name) {
    for (var i = 0; i < q.length; i++) if (q[i].name === name) return i;
    return -1;
  }
  function push(name, fn, ctx, args, at, prio) {
    var i = find(name);
    if (i >= 0) { q[i].fn = fn; q[i].ctx = ctx; q[i].args = args; q[i].at = at; q[i].prio = prio; return true; }
    if (q.length > 64) return false;
    q.push({ name: name, fn: fn, ctx: ctx, args: args, at: at || 0, prio: prio || 0 });
    return true;
  }
  function sortQ() { q.sort(function (a, b) { return (a.prio - b.prio) || (a.at - b.at); }); }

  /* 창이 닫힌 뒤로 미룬다 — 같은 이름은 최신 것 하나만 */
  function after(name, fn, delay) {
    if (typeof fn !== 'function') return false;
    if (!busy() && !q.length) return false;      /* 지금 해도 되면 부르는 쪽이 그냥 한다 */
    stats.deferred++;
    if (!push(name, fn, null, null, now() + (delay || 0), 2)) return false;
    arm();
    return true;
  }
  function defer(fn, name) { if (typeof fn !== 'function') return; push('fn:' + (name || q.length), fn, null, null, now(), 3); arm(); }

  /* 무거운 훑기 — 스크롤이 멎고 창이 닫힌 뒤에만 */
  function heavy(name, fn, prio) {
    if (typeof fn !== 'function') return false;
    if (!busy()) return false;
    stats.deferred++;
    if (!push(name, fn, null, null, now(), prio == null ? 1 : prio)) return false;
    arm();
    return true;
  }

  /* 즉시 하되, gap(ms) 안에 같은 이름으로 이미 했으면 미룬다 */
  var lastRun = {};
  function soon(name, fn, gap) {
    if (typeof fn !== 'function') return false;
    var t = now(), last = lastRun[name] || 0;
    if (t - last < (gap || 0) || busy()) {
      if (find(name) >= 0) return true;
      push(name, fn, null, null, t + 16, 4);
      arm();
      return true;
    }
    lastRun[name] = t;
    try { fn(); } catch (e) { safe('soon', function () { throw e; }); }
    return true;
  }

  /* 한 덩어리의 일을 프레임 사이로 나눠서 */
  function sweep(name, tasks, budget) {
    if (!tasks || !tasks.length) return false;
    var run = function () {
      var i = 0;
      (function slice() {
        var t0 = now();
        while (i < tasks.length && now() - t0 < (budget || BUDGET)) {
          try { tasks[i](); } catch (e) {}
          i++;
        }
        if (i < tasks.length) requestAnimationFrame(slice);
      })();
    };
    if (busy()) {
      var i0 = find(name);
      if (i0 >= 0) { q[i0].fn = run; return true; }
      push(name, run, null, null, now(), 1); arm(); return true;
    }
    run();
    return true;
  }

  function arm() {
    if (raf) return;
    raf = requestAnimationFrame(function step() {
      raf = 0;
      if (!q.length) return;
      if (busy()) { arm(); return; }
      sortQ();
      var t0 = now(), n = 0;
      while (q.length && now() - t0 < BUDGET && n < MAX_PER_FRAME) {
        if (q[0].at > now()) { arm(); return; }
        var it = q.shift();
        stats.drained++;
        try { it.fn.apply(it.ctx, it.args || []); } catch (e) {}
        n++;
      }
      var took = now() - t0;
      if (took > stats.maxRun) stats.maxRun = Math.round(took);
      if (q.length) arm();
    });
  }

  /* ── 4) 타이머 하나 — 33개의 반복 폴링을 기본 틱 하나로 ─────────────────── */
  var NAT_IV = W.setInterval, NAT_CIV = W.clearInterval;
  var timers = {}, ivSeq = 1000000, base = 0;
  var tstat = { created: 0, native: Navigator === undefined ? 0 : 0, runs: 0, skippedHidden: 0, skippedBusy: 0, maxRun: 0 };

  function ensureBase() {
    if (base) return;
    base = NAT_IV.call(W, function () {
      if (D.hidden) return;
      var t = now();
      var keys = Object.keys(timers);
      var b0 = now();
      for (var i = 0; i < keys.length; i++) {
        var id = keys[i], it = timers[id];
        if (!it) continue;
        if (it.next > t) continue;
        /* 다음 차례는 지금부터 — 폴링이 몰려도 한 번에 하나씩만 늦어진다 */
        it.next = t + it.ms;
        if (busy() && it.ms >= 400) { tstat.skippedBusy++; continue; }
        var r0 = now();
        try { it.fn(); } catch (e) {}
        var took = now() - r0;
        tstat.runs++;
        if (took > tstat.maxRun) tstat.maxRun = Math.round(took);
        if (now() - b0 > 8) break;      /* 한 틱이 길어지면 나머지는 다음 틱으로 */
      }
      /* 미뤄 둔 일이 남아 있으면 여기서 한 번 더 깨운다(스크롤·전환이 끝난 뒤) */
      if (q.length && !raf && !busy()) arm();
    }, BASE_TICK);
  }

  /* 반복 폴링은 모두 여기로 — 200ms 미만(진짜 애니메이션 틱)은 그대로 둔다 */
  try {
    W.setInterval = function (fn, ms) {
      if (typeof fn !== 'function') return NAT_IV.apply(W, arguments);
      ms = +ms || 0;
      if (!ms || ms < 200) return NAT_IV.apply(W, arguments);
      var id = ++ivSeq;
      timers[id] = { fn: fn, ms: ms, next: now() + ms };
      tstat.created++;
      ensureBase();
      return id;
    };
    W.clearInterval = function (id) {
      if (timers[id]) { delete timers[id]; return; }
      return NAT_CIV.call(W, id);
    };
  } catch (e) {}

  /* ── 5) 요청 하나 — 진행 중 공유 + 짧은 캐시 ────────────────────────────── */
  var NAT_FETCH = W.fetch;
  var fcache = {}, fstat = { calls: 0, shared: 0, cached: 0, net: 0 };
  function fttl(u) {
    if (/script\.google\.com\/macros/.test(u)) return 30000;   /* 앱스 스크립트 — 느리다, 30초 */
    if (/\/data\/[^]*\.json/.test(u)) return 60000;            /* 매일 갱신 목록 */
    if (/img-proxy/.test(u)) return 300000;                    /* 프록시 이미지 — 5분 */
    return 20000;
  }
  /* '같은 답이 오는' 읽기 요청만 모은다. 내 상태가 바뀌는 것(members·qa·chat·tts·push·auth)은
     절대 캐시하지 않는다 — 좋아요·출석·댓글이 20초 늦게 보이면 안 된다. */
  var FBLOCK = /\/api\/(members|qa|chat|tts|push-subscribe|push-send|auth-naver|auth-kakao)(\?|$|\/)/;
  function feligible(u) {
    if (!u || typeof u !== 'string') return false;
    if (FBLOCK.test(u)) return false;
    if (/script\.google\.com\/macros\/s\/[^/]+\/exec/.test(u)) return true;
    if (/\/api\/(article-meta|busan-ranking|extra-news|img-proxy)(\?|$|\/)/.test(u)) return true;
    if (/\/data\/[A-Za-z0-9._-]+\.json(\?|$)/.test(u)) return true;
    return false;
  }
  if (typeof NAT_FETCH === 'function') {
    try {
      W.fetch = function (input, init) {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        var method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
        if (method !== 'GET' || !feligible(url)) return NAT_FETCH.apply(W, arguments);
        fstat.calls++;
        var t = Date.now();
        /* 이 사이트 안의 상대 경로는 절대 주소로 맞춰 한 키로 모은다 */
        var key = url;
        try { key = new URL(url, location.href).href; } catch (e) {}
        var c = fcache[key];
        if (c && t - c.at < c.ttl) {
          if (!c.settled) fstat.shared++; else fstat.cached++;
          return c.p.then(function (r) { return r.clone(); });
        }
        fstat.net++;
        var rec = { at: t, ttl: fttl(url), settled: 0 };
        var p = NAT_FETCH.apply(W, arguments).then(function (r) {
          rec.settled = 1;
          return r;
        });
        rec.p = p;
        fcache[key] = rec;
        p.catch(function () { if (fcache[key] === rec) delete fcache[key]; });
        return p.then(function (r) { return r.clone(); });
      };
    } catch (e) {}
  }
  /* 캐시가 무한정 쌓이지 않게 */
  setInterval(function () {
    var t = Date.now();
    Object.keys(fcache).forEach(function (k) {
      if (t - fcache[k].at > 120000) delete fcache[k];
    });
  }, 60000);

  /* ── 6) 비활성 탭·닫힌 모달 안의 감시 멈춤 ──────────────────────────────── */
  function inPane(el) {
    if (!el || !el.closest) return false;
    var p = el.closest('.rv-pane');
    if (!p) return true;
    return p.classList.contains('is-active');
  }
  /* 지금 훑어도 되는 순간인가 — 스크롤/전환/숨김/겹침 화면 */
  function stall() { return busy() || overlayOpen(); }

  /* ── 7) 바깥 공개 ───────────────────────────────────────────────────────── */
  W.SG5Sched = {
    version: 'v354',
    busy: busy,
    win: winBusy,
    scrolling: scrolling,
    hidden: hidden,
    overlay: overlayOpen,
    stall: stall,
    after: after,
    defer: defer,
    heavy: heavy,
    soon: soon,
    sweep: sweep,
    inPane: inPane,
    pending: function () { return q.length; },
    stats: function () {
      return {
        queued: q.length, deferred: stats.deferred, drained: stats.drained, maxRun: stats.maxRun,
        timers: Object.keys(timers).length, timerCreated: tstat.created, timerRuns: tstat.runs,
        timerSkippedBusy: tstat.skippedBusy, timerMax: tstat.maxRun,
        fetch: { calls: fstat.calls, shared: fstat.shared, cached: fstat.cached, net: fstat.net }
      };
    },
    timers: function () {
      var out = [];
      Object.keys(timers).forEach(function (k) { out.push(timers[k].ms); });
      return out.sort(function (a, b) { return a - b; });
    }
  };
  /* 짧은 별칭 — 모듈에서 한 줄로 붙인다 */
  W.__sg5sched = W.SG5Sched;

  /* 화면이 돌아오면 미뤄 둔 일을 다시 깨운다 */
  D.addEventListener('visibilitychange', function () { if (!D.hidden) setTimeout(function () { safe('kick', arm); }, 60); });

  /* 첫 화면이 그려진 뒤 */
  W.addEventListener('load', function () {
    setTimeout(function () { safe('kick', arm); }, 300);
  });
})();
