/* ═══════════════════════════════════════════════════════════════════════════
   v252 · ③ 옆으로 이동할 때 120Hz + 얼음판 미끄러짐 물리
   ───────────────────────────────────────────────────────────────────────────
   손가락은 브라우저 컴포지터가 그대로 1:1 로 따라갑니다(여기서 가로채지 않음).
   손을 뗀 뒤의 관성도 **컴포지터(120Hz) 네이티브 플링**에 맡깁니다 — v249 에서
   "JS 로 scrollLeft 를 rAF 트윈하면 메인스레드가 밀릴 때 손가락보다 늦게 따라온다"를
   겪고 네이티브로 돌려놓은 그 결정을 그대로 지킵니다. 이 파일이 더하는 것은
     · 드래그 중 스냅 저항 제거(x proximity) + 카드 scale 변형 정지 → 얼음판처럼 1:1
     · 네이티브 플링이 멈춘 뒤, 가장 가까운 카드에 cubic-bezier(0.22,1,0.36,1) 로
       수십 px 만 부드럽게 마저 붙이는 '정확한 착지'(rAF 는 이 짧은 구간에만)
     · 끝단 고무줄(러버밴드)
     · 마우스(데스크톱)처럼 네이티브 플링이 없는 입력만 0.996/ms 감속으로 직접 주행
   · CSS 스냅은 x proximity 로 낮춰 드래그 중 브라우저가 손가락을 붙잡지 않게 하고,
     착지는 이 엔진이 맡습니다(주행·착지 중에는 인라인으로 snap=none).
   · 세로로 스크롤하려는 손짓(axis=y)에는 아무 것도 하지 않습니다.
   · v249 신문 모달의 네이티브 한 장 넘김은 건드리지 않고, '멈춘 뒤 1px 어긋남'만
     부드럽게 제자리로 맞춥니다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v252ice) return;
  window.__sg5v252ice = 1;

  var V = 'v252';
  var D = document;
  var REDUCED = false;
  try { REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
  function $(id) { return D.getElementById(id); }

  var CSS = `
/* ── 가로 레일: 손가락을 붙잡지 않는 스냅 ─────────────────────────────── */
html:root body .ice-rail,
html:root body .a120-rail,
html:root body .v250-chips,
html:root body .wk-tabs,
html:root body .ph-chips,
html:root body .um-rail,
html:root body .jb-rail,
html:root body .rg-rail,
html:root body .cmps-scroll {
  scroll-behavior: auto !important;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior-x: contain !important;
  touch-action: pan-x pan-y;
  scrollbar-width: none;
  will-change: scroll-position;
}
html:root body .ice-rail::-webkit-scrollbar,
html:root body .v250-chips::-webkit-scrollbar { display: none; }
/* 브라우저 스냅은 '가까울 때만' — 드래그 중 저항이 사라져 얼음판처럼 미끄러진다 */
html:root body .ice-rail { scroll-snap-type: x proximity !important; }
html:root body .ice-rail > * { scroll-snap-align: start; scroll-snap-stop: normal; }
html:root body .ice-rail.ice-center { scroll-snap-type: none !important; }
html:root body .ice-rail.ice-center > * { scroll-snap-align: center; }
/* 주행·착지 중에는 스냅을 잠시 끈다(엔진이 위치를 직접 그린다) */
html:root body .ice-rail.ice-gliding { scroll-snap-type: none !important; }
/* 드래그 중 카드 깊이(scale) 변형은 끈다 — 손가락보다 늦게 따라오는 원인 */
html:root body .ice-rail.ice-dragging > * {
  transition: none !important;
}
html:root body .a246-depth.ice-dragging > * {
  transform: none !important;
  opacity: 1 !important;
}
/* 끝단 고무줄 */
html:root body .ice-rail.ice-band {
  transition: transform .34s cubic-bezier(.22,1,.36,1) !important;
}
/* 레일 좌우 가장자리를 살짝 흐리게 — 넘길 것이 있다는 신호 */
html:root body .ice-rail { --ice-fade: 14px; }

/* ── 탭 스와이프: 손가락을 따라오는 미세 이동(rubber) ─────────────────── */
html:root body .rv-pane.ice-follow {
  will-change: transform;
  transition: none !important;
}
html:root body .rv-pane.ice-springback {
  transition: transform .3s cubic-bezier(.22,1,.36,1) !important;
}

/* ── 신문 모달: 네이티브 스냅 유지 + 착지 보정만 ──────────────────────── */
html:root body #newsFlipStage { scroll-behavior: auto !important; }
`;

  function inject() {
    var el = $('sg5V252IceCss');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V252IceCss';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== V) { el.textContent = CSS; el.setAttribute('data-v', V); }
  }

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function maxScroll(el) { return Math.max(0, Math.round(el.scrollWidth - el.clientWidth)); }
  function padLeft(el) { var p = parseFloat(getComputedStyle(el).paddingLeft); return isNaN(p) ? 0 : p; }

  /* 카드(자식)의 내용 좌표 — scroll-snap-align:start 기준 */
  function anchors(el, center) {
    var base = el.getBoundingClientRect().left;
    var sl = el.scrollLeft;
    var pad = padLeft(el);
    var out = [];
    for (var i = 0; i < el.children.length; i++) {
      var c = el.children[i];
      if (!c || !c.getBoundingClientRect) continue;
      var r = c.getBoundingClientRect();
      if (!r || r.width < 8) continue;
      var left = r.left - base + sl;
      var target = center ? (left + r.width / 2 - el.clientWidth / 2) : (left - pad);
      out.push(clamp(Math.round(target), 0, maxScroll(el)));
    }
    out.sort(function (a, b) { return a - b; });
    return out;
  }
  function nearest(list, x) {
    if (!list.length) return x;
    var best = list[0], bd = Math.abs(list[0] - x);
    for (var i = 1; i < list.length; i++) {
      var d = Math.abs(list[i] - x);
      if (d < bd) { bd = d; best = list[i]; }
    }
    return best;
  }

  /* iOS 감속: v(t) = v0 * 0.996^t  (t = ms) */
  var DECAY = 0.996;

  function setSnap(el, off) {
    if (off) {
      if (!el.classList.contains('ice-gliding')) el.classList.add('ice-gliding');
    } else {
      el.classList.remove('ice-gliding');
    }
  }

  /* ── 레일 하나 ────────────────────────────────────────────────────────── */
  function bindRail(el) {
    if (!el || el.__ice) return;
    el.__ice = 1;
    el.classList.add('ice-rail');
    var center = /chip|tab|dots|nav/i.test(String(el.className));
    if (center) el.classList.add('ice-center');

    var S = { id: 0, raf: 0, glide: null, x0: 0, y0: 0, left0: 0, axis: '', down: false, samples: [], moved: 0 };

    function stop() {
      if (S.raf) { cancelAnimationFrame(S.raf); S.raf = 0; }
      if (S.timer) { clearTimeout(S.timer); S.timer = 0; }
      S.glide = null;
    }

    function startGlide(v0) {
      var max = maxScroll(el);
      var pos = el.scrollLeft;
      var v = v0;                  /* px/ms, 부호 있음 */
      var last = performance.now();
      var elapsed = 0;
      setSnap(el, true);
      el.classList.add('ice-dragging');
      el.classList.remove('ice-band');
      el.style.transform = '';

      function frame(now) {
        var dt = Math.min(34, now - last);
        last = now;
        elapsed += dt;
        pos += v * dt;
        if (pos < 0) { pos = 0; v = 0; }
        else if (pos > max) { pos = max; v = 0; }
        el.scrollLeft = pos;
        v *= Math.pow(DECAY, dt);
        if (Math.abs(v) < 0.012 || elapsed > 900) { settle(); return; }
        S.raf = requestAnimationFrame(frame);
      }

      function settle() {
        S.raf = 0;
        var list = anchors(el, center);
        var from = el.scrollLeft;
        var to = nearest(list, Math.round(from));
        el.classList.remove('ice-dragging');
        if (Math.abs(to - from) < 0.8) { finish(); return; }
        var t0 = performance.now();
        var dur = clamp(180 + Math.abs(to - from) * 0.55, 200, 460);
        function ease(t) { return 1 - Math.pow(1 - t, 4.2); }
        function step(now2) {
          var k = clamp((now2 - t0) / dur, 0, 1);
          el.scrollLeft = from + (to - from) * ease(k);
          if (k < 1) { S.raf = requestAnimationFrame(step); }
          else { el.scrollLeft = to; finish(); }
        }
        S.raf = requestAnimationFrame(step);
      }

      function finish() {
        S.raf = 0;
        el.scrollLeft = Math.round(el.scrollLeft);
        setSnap(el, false);
        el.classList.remove('ice-dragging');
      }

      S.raf = requestAnimationFrame(frame);
    }

    /* 멈춘 자리에서 가장 가까운 카드까지, 수십 px 만 부드럽게 붙인다 */
    function settleTo() {
      var list = anchors(el, center);
      var from = el.scrollLeft;
      var to = nearest(list, Math.round(from));
      if (Math.abs(to - from) < 1) { setSnap(el, false); return; }
      stop();
      setSnap(el, true);
      var t0 = performance.now();
      var dur = clamp(160 + Math.abs(to - from) * 0.5, 180, 380);
      function ease(t) { return 1 - Math.pow(1 - t, 4.2); }
      function step(n) {
        var k = clamp((n - t0) / dur, 0, 1);
        el.scrollLeft = from + (to - from) * ease(k);
        if (k < 1) { S.raf = requestAnimationFrame(step); }
        else { el.scrollLeft = to; S.raf = 0; setSnap(el, false); el.classList.remove('ice-dragging'); }
      }
      S.raf = requestAnimationFrame(step);
    }

    /* 네이티브 플링이 멈춘 뒤 한 번만 — 스크롤이 조용해지면 가장 가까운 카드로 */
    function scheduleSettle() {
      var last = -1, quiet = 0, stopAt = Date.now() + 2600;
      function tick() {
        S.timer = 0;
        if (!el.isConnected) return;
        var cur = Math.round(el.scrollLeft);
        quiet = (cur === last) ? quiet + 1 : 0;
        last = cur;
        if (quiet >= 2 || Date.now() > stopAt) { settleTo(); return; }
        S.timer = setTimeout(tick, 90);
      }
      if (S.timer) clearTimeout(S.timer);
      S.timer = setTimeout(tick, 90);
    }

    function onDown(e) {
      var t = (e.touches && e.touches[0]) || e;
      if (!t) return;
      if (e.touches && e.touches.length > 1) return;
      S.kind = (e.pointerType === 'mouse') ? 'mouse' : 'touch';
      stop();
      S.down = true; S.axis = ''; S.moved = 0;
      S.x0 = t.clientX; S.y0 = t.clientY;
      S.left0 = el.scrollLeft;
      S.samples = [{ t: performance.now(), x: t.clientX, l: el.scrollLeft }];
      el.classList.remove('ice-band');
      el.style.transform = '';
    }

    function onMove(e) {
      if (!S.down) return;
      var t = (e.touches && e.touches[0]) || e;
      if (!t) return;
      var dx = t.clientX - S.x0, dy = t.clientY - S.y0;
      S.moved = Math.max(S.moved, Math.abs(dx));
      if (!S.axis) {
        if (Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy) * 1.15) S.axis = 'x';
        else if (Math.abs(dy) > 7 && Math.abs(dy) > Math.abs(dx)) { S.axis = 'y'; S.down = false; return; }
      }
      if (S.axis !== 'x') return;
      el.classList.add('ice-dragging');
      var now = performance.now();
      S.samples.push({ t: now, x: t.clientX, l: el.scrollLeft });
      if (S.samples.length > 12) S.samples.shift();

      /* 끝단 러버밴드 — 더 넘길 것이 없을 때만 */
      var max = maxScroll(el);
      var over = 0;
      if (S.left0 <= 1 && dx > 0) over = dx;
      else if (S.left0 >= max - 1 && dx < 0) over = -dx;
      if (over > 0) {
        var pull = Math.min(16, over * 0.32);
        el.style.transition = 'none';
        el.style.transform = 'translate3d(' + (dx > 0 ? pull : -pull).toFixed(1) + 'px,0,0)';
      }
    }

    function onUp(e) {
      if (!S.down && S.axis !== 'x') { S.down = false; return; }
      var axis = S.axis;
      S.down = false;
      if (axis !== 'x') { el.classList.remove('ice-dragging'); return; }
      var now = performance.now();
      var last = S.samples[S.samples.length - 1] || { t: now, x: S.x0, l: el.scrollLeft };
      /* 최근 110ms 의 스크롤 이동으로 속도(px/ms)를 잰다 */
      var ref = S.samples[0];
      for (var i = S.samples.length - 1; i >= 0; i--) {
        if (now - S.samples[i].t >= 100) { ref = S.samples[i]; break; }
      }
      var dt = Math.max(8, now - ref.t);
      var v = (el.scrollLeft - ref.l) / dt;   /* 스크롤 속도(px/ms) */

      /* 끝단에서 고무줄로 당겨 둔 변형은 스프링처럼 돌려 놓는다 */
      if (el.style.transform) {
        el.classList.add('ice-band');
        el.style.transform = '';
        setTimeout(function () { el.classList.remove('ice-band'); }, 380);
      }
      el.classList.remove('ice-dragging');

      if (REDUCED) return;
      if (S.moved < 4) { settleTo(); return; }
      /* 손가락 입력: 관성은 컴포지터에 맡기고, 멈춘 뒤 착지만 맞춘다 */
      if (S.kind === 'mouse') {
        if (Math.abs(v) > 0.03) startGlide(clamp(v, -3.4, 3.4));
        else settleTo();
      } else {
        scheduleSettle();
      }

    }

    el.addEventListener('touchstart', onDown, { passive: true });
    el.addEventListener('touchmove', onMove, { passive: true });
    el.addEventListener('touchend', onUp, { passive: true });
    el.addEventListener('touchcancel', function () { S.down = false; S.axis = ''; el.classList.remove('ice-dragging'); el.style.transform = ''; }, { passive: true });
    /* 마우스로도 같은 결(데스크톱 확인용) */
    el.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') onDown(e); }, { passive: true });
    el.addEventListener('pointerup', function (e) { if (e.pointerType === 'mouse') onUp(e); }, { passive: true });

    /* 테스트·외부 호출용 */
    el.__iceFlick = function (v0, ms) { stop(); startGlide(v0); return true; };
    el.__iceStop = stop;
  }

  /* ── 레일 찾기 ────────────────────────────────────────────────────────── */
  var CAND = [
    '.a120-rail', '.v250-chips', '.v250-chips-in', '.wk-tabs', '.ph-chips',
    '.um-rail', '.jb-rail', '.rg-rail', '.cmps-scroll', '.np-rail',
    '#anQuickDots', '.a246-chips', '.nw-rail', '.xh-rail'
  ].join(',');

  var lastSig = '';
  function scanSig() {
    var p = D.querySelector('.rv-pane.is-active');
    return p ? (p.id + ':' + p.getElementsByTagName('*').length) : '';
  }
  function scan() {
    /* v297 — 전환 창이 열려 있으면 미룬다(레이아웃 훑기가 모션과 겹치지 않게) */
    if (window.SG5V297 && SG5V297.busy()) { SG5V297.defer(scan); return; }
    /* v354 — 전환·스크롤 중이면 멎은 뒤 한 번. 같은 화면·같은 DOM 이면 다시 훑지 않는다. */
    if (window.SG5Sched && window.SG5Sched.busy()) { window.SG5Sched.after('iceScan', scan); return; }
    var sg = scanSig();
    if (sg && sg === lastSig) return;
    lastSig = sg;
    var scope = D.querySelector('.rv-pane.is-active') || D;
    var nodes = [];
    try { nodes = Array.prototype.slice.call(scope.querySelectorAll(CAND)); } catch (e) { return; }
    /* 목록에 없는 가로 스크롤러도 한 번 훑는다(최대 30개).
       v269 — 예전에는 div 수천 개에 getComputedStyle 을 걸어 탭을 옮길 때마다 80ms 를 썼다.
       먼저 넘치는지(기하)만 보고, 넘치는 몇 개만 스타일을 계산한다. */
    var all = scope.querySelectorAll('div,ol,ul');
    var t0 = (window.performance && performance.now) ? performance.now() : Date.now();
    for (var i = 0, n = 0; i < all.length && n < 30; i++) {
      /* v332 — 예산 검사가 '넘치는 것을 찾았을 때(n++)'에만 있어서, 넘치지 않는 수천 개를
         scrollWidth 로 다 재고 나서야 끝났다(실측 518ms). 매 64개마다 끊는다. */
      if ((i & 63) === 0 && (((window.performance && performance.now) ? performance.now() : Date.now()) - t0) > 12) break;
      var el = all[i];
      if (el.__ice) continue;
      if (el.scrollWidth - el.clientWidth < 16) continue;
      var cs;
      try { cs = getComputedStyle(el); } catch (e2) { continue; }
      if (!/auto|scroll/.test(cs.overflowX)) continue;
      if (el.clientHeight > 900) continue;
      nodes.push(el); n++;
      if (((window.performance && performance.now) ? performance.now() : Date.now()) - t0 > 12) break;
    }
    for (var k = 0; k < nodes.length && k < 60; k++) {
      var r = nodes[k];
      if (r.__ice || !r.isConnected) continue;
      if (r.id === 'anQuickVp') continue;   /* v454.2 — 자주 쓰는 메뉴는 translate3d 물리 캐러셀이 직접 다룬다 */
      if (r.id === 'v558mVp') continue;     /* v559 — 홈 4×2 메뉴 페이지 캐러셀은 scroll-snap x mandatory 가 페이지 단위로 직접 맞춘다 */
      if (r.id === 'v563GuChips') continue; /* v563 — 지도 구·군 칩 줄은 가로 스크롤만 CSS 로 하고 자동 레일(a120-nav 페이저)을 붙이지 않는다 */
      if (r.id === 'v576NewsChips' || r.id === 'v576NhChips') continue; /* v576 — 오늘의 신문 분야·신고가 구 필터 칩 줄은 가로 스크롤만 하고 자동 레일을 붙이지 않는다 */
      if (r.id === 'newsFlipStage' || (r.closest && r.closest('#newsModal'))) continue;
      if (r.scrollWidth - r.clientWidth < 12) continue;
      if (r.clientHeight > 900) continue;
      bindRail(r);
    }
  }

  /* ── 탭 스와이프: 손가락 따라 미세하게 밀려 있다가 튕겨 돌아옴 ─────────── */
  function initPaneFollow() {
    var S = { on: false, x0: 0, y0: 0, axis: '', pane: null, dx: 0 };
    D.addEventListener('touchstart', function (e) {
      if (!e.touches || e.touches.length !== 1) { S.on = false; return; }
      var t = e.target;
      if (!t || !t.closest) { S.on = false; return; }
      if (t.closest('.a120-rail,.ice-rail,.v250-chips,.rv-rail,#v576NewsChips,#v576NhChips,scrollbar,button,a,input,select,textarea,details,#newsModal,.rv-sheet,.an-quick,#rgMap,.rv-tabbar,#v558mVp')) { S.on = false; return; }
      var pane = t.closest('.rv-pane.is-active');
      if (!pane) { S.on = false; return; }
      S.on = true; S.axis = ''; S.pane = pane; S.dx = 0;
      S.x0 = e.touches[0].clientX; S.y0 = e.touches[0].clientY;
    }, { capture: true, passive: true });

    D.addEventListener('touchmove', function (e) {
      if (!S.on || !S.pane) return;
      var t = e.touches && e.touches[0];
      if (!t) return;
      var dx = t.clientX - S.x0, dy = t.clientY - S.y0;
      if (!S.axis) {
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) S.axis = 'x';
        else if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { S.on = false; return; }
      }
      if (S.axis !== 'x') return;
      S.dx = dx;
      var pull = clamp(dx * 0.26, -28, 28);
      S.pane.classList.add('ice-follow');
      S.pane.style.transform = 'translate3d(' + pull.toFixed(1) + 'px,0,0)';
    }, { capture: true, passive: true });

    function end() {
      if (!S.pane) { S.on = false; return; }
      var pane = S.pane;
      S.on = false; S.pane = null;
      if (S.axis !== 'x') { pane.style.transform = ''; pane.classList.remove('ice-follow'); return; }
      pane.classList.remove('ice-follow');
      pane.classList.add('ice-springback');
      pane.style.transform = '';
      setTimeout(function () { pane.classList.remove('ice-springback'); }, 340);
    }
    D.addEventListener('touchend', end, { capture: true, passive: true });
    D.addEventListener('touchcancel', end, { capture: true, passive: true });
  }

  /* ── 신문 모달: 네이티브 넘김이 멈춘 뒤 1px 어긋남만 부드럽게 ─────────── */
  function initNewsLanding() {
    var stage = null;
    function align() {
      var st = stage || (stage = $('newsFlipStage'));
      if (!st) return;
      var w = Math.round(st.clientWidth);
      if (!w) return;
      var page = Math.round(st.scrollLeft / w);
      var want = page * w;
      if (Math.abs(st.scrollLeft - want) > 1.5) {
        try { st.scrollTo({ left: want, behavior: 'smooth' }); } catch (e) { st.scrollLeft = want; }
      }
    }
    var timer = 0;
    D.addEventListener('scroll', function (e) {
      var t = e.target;
      if (!t || t.id !== 'newsFlipStage') return;
      clearTimeout(timer);
      timer = setTimeout(align, 130);
    }, true);
    if ('onscrollend' in window) {
      D.addEventListener('scrollend', function (e) {
        if (e.target && e.target.id === 'newsFlipStage') { clearTimeout(timer); align(); }
      }, true);
    }
  }

  function boot() {
    try { inject(); } catch (e) {}
    if (!REDUCED) { try { initPaneFollow(); } catch (e) {} }
    try { initNewsLanding(); } catch (e) {}
    try { scan(); } catch (e) {}
    [500, 1200, 2200, 4000, 7000].forEach(function (ms) { setTimeout(function () { try { scan(); } catch (e) {} }, ms); });
    if ('MutationObserver' in window) {
      try {
        new MutationObserver(function () { lastSig = ''; setTimeout(function () { try { scan(); } catch (e) {} }, 420); })
          .observe(D.body, { attributes: true, attributeFilter: ['data-rv-tab'] });
      } catch (e) {}
    }
    D.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      if (e.target.closest('.rv-tab,.rv-subtab,[data-tab],[data-go],[data-nav-action],[data-wk]')) {
        setTimeout(function () { try { scan(); } catch (er) {} }, 460);
      }
    }, true);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { setTimeout(boot, 240); });

  window.SG5V252ice = {
    version: V,
    scan: function () { try { scan(); } catch (e) {} },
    rails: function () {
      return Array.prototype.slice.call(D.querySelectorAll('.ice-rail, .a120-rail, .v250-chips')).map(function (el) {
        return { cls: String(el.className).slice(0, 60), left: Math.round(el.scrollLeft), max: maxScroll(el), bound: !!el.__ice };
      });
    },
    flick: function (sel, v) {
      var el = D.querySelector(sel);
      if (!el || !el.__iceFlick) return false;
      return el.__iceFlick(v || 1.4);
    },
    measure: function (sel) {
      var el = D.querySelector(sel);
      if (!el) return null;
      return { left: Math.round(el.scrollLeft), max: maxScroll(el), w: Math.round(el.clientWidth), n: anchors(el, /chip|tab|dots|nav/i.test(String(el.className))).length };
    }
  };
})();
