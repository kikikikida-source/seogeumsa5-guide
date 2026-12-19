/* ═══════════════════════════════════════════════════════════════════════════
   v233 · 오늘의 신문 — 손끝 반응 · 기사 사진 확대
   ───────────────────────────────────────────────────────────────────────────
   사용자 요청
     "오늘의 뉴스 볼때 터치반응감도가 느린 것 같애. 타사 뉴스기사들처럼
      터치 즉시 반응하면 좋을 것 같애."
     "오늘의 뉴스 사진 이미지도 클릭하면 확대해서 볼 수 있도록 해줘"

   1) 터치 즉시 반응
      · .np-item 에 touch-action:manipulation · tap-highlight 제거 (탭 지연 제거)
      · pointerdown 즉시 눌림 피드백 (지연 0ms, 손가락을 떼면 바로 복귀)
      · 기사를 누르면 v222 의 줌 모프가 50ms 폴링을 기다리지 않고 같은 틱에서 시작
        (사이트 클릭 핸들러가 모달을 연 직후 document 버블 단계에서 바로 트리거)
   2) 기사 사진 확대
      · #newsModal 안 .nm-img 를 누르면 iOS 스타일 확대 뷰(#nmImgZoom)가 열린다
      · X · 배경 탭 · 폰 뒤로가기 · Esc 로 닫힌다
      · 확대 중에는 뒤쪽 기사 가로 슬라이더가 함께 밀리지 않는다 (오버레이가 터치를 가져간다)
   기존 기능(길게 누르기 미리보기 · 읽음 표시 · v229 가로 스냅)은 건드리지 않는다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v233news) return;
  window.__sg5v233news = 1;

  var V = 'v234';
  function $(id) { return document.getElementById(id); }

  var CSS = `
/* ── 1) 오늘의 신문 목록 — 탭 즉시 반응 ─────────────────────────── */
.np-item {
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: transform .16s cubic-bezier(.2,.9,.3,1), background .16s ease;
}
.np-item.is-press {
  transform: scale(.985);
  transition-duration: .06s;
}
.np-item.is-press .np-hl { text-decoration-thickness: 2px; }
@media (prefers-reduced-motion: reduce) {
  .np-item, .np-item.is-press { transition: none; transform: none; }
}

/* ── 2) 기사 사진 확대 뷰 (iOS 스타일) ─────────────────────────── */
#newsModalCard .nm-figure { position: relative; }
#newsModalCard .nm-img { cursor: zoom-in; }
#newsModalCard .nm-zoom-hint {
  position: absolute; right: 8px; bottom: 8px; display: inline-flex; align-items: center; gap: 4px;
  padding: 4px 9px 5px; border-radius: 999px;
  font-size: .62rem; font-weight: 700; letter-spacing: -.01em; color: #fff;
  background: rgba(16,18,22,.68);   /* v500 — 사진 위 흰 글씨 4.5:1 이상 */
  -webkit-backdrop-filter: saturate(180%) blur(10px); backdrop-filter: saturate(180%) blur(10px);
  pointer-events: none;
}
#nmImgZoom {
  position: fixed; inset: 0; z-index: 12050;
  display: none; align-items: center; justify-content: center;
  padding: env(safe-area-inset-top, 0) 0 env(safe-area-inset-bottom, 0);
  background: rgba(8, 10, 14, .92);
  -webkit-backdrop-filter: saturate(140%) blur(6px); backdrop-filter: saturate(140%) blur(6px);
  opacity: 0; transition: opacity .18s ease;
  overscroll-behavior: contain;
  /* v250 — 두 손가락 확대는 브라우저 기본 동작 대신 직접 계산한다
     (전용 앱·웹뷰의 user-scalable=no 영향을 받지 않는다) */
  touch-action: none;
  -webkit-user-select: none; user-select: none;
}
#nmImgZoom.open { display: flex; opacity: 1; }
#nmImgZoom .nmz-frame {
  position: relative; display: flex; align-items: center; justify-content: center;
  width: 100%; height: 100%; padding: 62px 12px 54px;
  touch-action: none;
  overflow: hidden;
}
#nmImgZoom img {
  max-width: 100%; max-height: 100%; object-fit: contain;
  border-radius: 12px; background: #0b0d11;
  box-shadow: 0 24px 60px -24px rgba(0,0,0,.9);
  touch-action: none;
  transform-origin: 50% 50%;
  will-change: transform;
  transition: none;   /* v256 — 이동·확대는 rAF 로만. CSS transition 이 붙으면 프레임이 끊긴다 */
  -webkit-user-drag: none; user-select: none; -webkit-user-select: none;
  animation: nmzIn .22s cubic-bezier(.22,1,.36,1);
}
#nmImgZoom.nmz-zoom img { animation: none; box-shadow: none; background: transparent; }
/* v256 — 확대해 끌고 다니는 동안에는 뒤 배경 흐림(backdrop-filter)을 끈다.
   매 프레임 다시 합성되는 비용이 커서 120Hz 에서 끊기는 원인이 된다. */
#nmImgZoom.nmz-zoom { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(8,10,14,.97); }
#nmImgZoom.nmz-zoom .nmz-frame { cursor: grab; }
@keyframes nmzIn { from { opacity: .35; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { #nmImgZoom img { animation: none; } }
#nmImgZoom .nmz-x {
  /* v261 — 확대한 사진(transform)은 나중에 그려져 위로 올라온다.
     ✕·안내줄이 사진에 가려 눌리지 않았으므로 층을 올린다. */
  z-index: 3;
  position: absolute; top: calc(12px + env(safe-area-inset-top, 0px)); right: 14px;
  width: 38px; height: 38px; border: 0; border-radius: 999px;
  display: inline-flex; align-items: center; justify-content: center;
  background: rgba(255,255,255,.14); color: #fff; cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
#nmImgZoom .nmz-x svg { width: 16px; height: 16px; }
#nmImgZoom .nmz-x:active { background: rgba(255,255,255,.24); }
#nmImgZoom .nmz-cap {
  z-index: 3;
  position: absolute; left: 0; right: 0; bottom: calc(12px + env(safe-area-inset-bottom, 0px));
  padding: 0 18px; text-align: center;
  font-size: .68rem; font-weight: 600; line-height: 1.45; color: rgba(255,255,255,.66);
}
body.nmz-on { overflow: hidden; }
body.nmz-on #newsFlipStage { overflow: hidden !important; }
body:has(#nmImgZoom.open) .rv-app { filter: none; }
`;

  function injectCss() {
    var el = $('igNewsCss');
    if (!el) {
      el = document.createElement('style');
      el.id = 'igNewsCss';
      (document.head || document.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== V) { el.textContent = CSS; el.setAttribute('data-v', V); }
  }

  /* ══════════════ 1) 목록 — 즉시 눌림 + 즉시 열림 ══════════════ */
  function initPress() {
    if (document.__sg5PressBound) return;
    document.__sg5PressBound = 1;

    var pressEl = null, pressTimer = 0;
    function clearPress() {
      clearTimeout(pressTimer);
      if (pressEl) { pressEl.classList.remove('is-press'); pressEl = null; }
    }
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      var t = e.target && e.target.closest ? e.target.closest('.np-item') : null;
      if (!t) { clearPress(); return; }
      clearPress();
      pressEl = t;
      t.classList.add('is-press');           /* 지연 없이 바로 */
      pressTimer = setTimeout(clearPress, 900);
    }, { capture: true, passive: true });

    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
      document.addEventListener(ev, function () { clearPress(); }, { capture: true, passive: true });
    });

    /* 기사를 누르면 모달은 사이트 핸들러가 같은 틱에 연다.
       그 직후(document 버블)에 줌 모프를 바로 시작해 50ms 폴링을 기다리지 않는다. */
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('.np-item') : null;
      if (!t) return;
      clearPress();
      if (window.__sg5ZoomCheck) {
        try { window.__sg5ZoomCheck(); } catch (err) {}   /* 0ms — 같은 프레임에서 모프 시작 */
      }
    }, false);
  }

  /* ══════════════ 2) 기사 사진 확대 ══════════════ */
  var zoomRoot = null, zoomImg = null, zoomCap = null, zOpen = false;
  /* v261 — 확대 뷰를 닫은 직후의 클릭을 잠깐 삼킨다.
     닫히는 순간 그 자리에 드러난 기사 모달의 ✕ 가 같은 탭을 받아 기사까지 닫혔다. */
  var nmzShieldUntil = 0;

  /* ══════════════ v256 · 사진 확대 뷰 제스처 (경계 클램프 · 120Hz · 관성) ══════════════
     · 두 손가락 벌리기/오므리기 = 1.0x ~ 4.0x (브라우저 기본 확대 대신 직접 계산 →
       전용 앱·웹뷰의 user-scalable=no 와 무관하게 동작)
     · 확대 상태에서 한 손가락 = 이동(pan). 사진 가장자리가 창 밖으로 나가지 않게 잡아 준다
       (확대한 사진의 왼쪽 끝·오른쪽 끝까지 볼 수 있고, 배경이 드러나지 않는다)
     · transform: translate3d + scale 만 사용 — 레이아웃 속성·transition 없음,
       pointermove 는 requestAnimationFrame 으로 프레임당 한 번만 반영 → 120Hz 에서도 끊기지 않는다
     · 손을 떼면 짧은 관성(0.94/프레임)으로 미끄러지다 경계에서 멈춘다
     · 더블탭 = 1x ↔ 2.5x / 1x 에서 한 번 탭 = 닫기 / 확대 상태 탭 = 그대로 / ✕ = 닫기 */
  var NZ = {
    s: 1, x: 0, y: 0,
    mode: 0,                 /* 0 없음 · 1 한 손가락 이동 · 2 두 손가락 확대 */
    muteUntil: 0, geo: null,
    ptrs: {}, nptr: 0,
    x0: 0, y0: 0, sx0: 0, sy0: 0, s0: 1,
    d0: 0, mx0: 0, my0: 0,
    moved: false, t0: 0,
    lastTap: 0, tapT: 0, lastDblAt: 0,
    vx: 0, vy: 0, lastT: 0, lastX: 0, lastY: 0,
    raf: 0, inertia: 0
  };
  var NZ_MIN = 1, NZ_MAX = 4, NZ_DBL = 2.5;

  function nzScale(v) { return Math.min(NZ_MAX, Math.max(NZ_MIN, v)); }

  /* 사진이 잘려 보이는 창(프레임)과, 변형 전 사진 상자의 크기·중심을 한 번 재어 둔다.
     중심 = 지금 화면 위치 - 지금 이동값 (transform 은 translate 다음 scale 이라 이동값이 그대로 화면 이동) */
  function nzCapture() {
    if (!zoomImg) return;
    var f = zoomImg.parentElement;
    if (!f) return;
    var fr = f.getBoundingClientRect();
    var r = zoomImg.getBoundingClientRect();
    var s = NZ.s || 1;
    var bw = (r.width / s) || zoomImg.offsetWidth || 0;
    var bh = (r.height / s) || zoomImg.offsetHeight || 0;
    NZ.geo = {
      left: fr.left, right: fr.right, top: fr.top, bottom: fr.bottom,
      bw: bw, bh: bh,
      bcx: (r.left + r.width / 2) - NZ.x,
      bcy: (r.top + r.height / 2) - NZ.y
    };
  }

  function nzGeo() { if (!NZ.geo) nzCapture(); return NZ.geo; }

  /* 이동 범위 — 확대한 사진의 가장자리가 창 가장자리보다 안쪽으로 들어오지 않는다.
     사진이 창보다 작은 축은 이동 0(가운데 고정). */
  function nzBounds(s) {
    var g = nzGeo();
    if (!g || !g.bw || s <= 1.005) return { xMin: 0, xMax: 0, yMin: 0, yMax: 0 };
    var hw = g.bw * s / 2, hh = g.bh * s / 2;
    var xMax = g.left - (g.bcx - hw);    /* 사진 왼쪽 끝을 창 왼쪽에 붙이는 최대 양수 이동 */
    var xMin = g.right - (g.bcx + hw);   /* 사진 오른쪽 끝을 창 오른쪽에 붙이는 최소 음수 이동 */
    var yMax = g.top - (g.bcy - hh);
    var yMin = g.bottom - (g.bcy + hh);
    if (!(xMin < xMax)) { xMin = 0; xMax = 0; }
    if (!(yMin < yMax)) { yMin = 0; yMax = 0; }
    return { xMin: xMin, xMax: xMax, yMin: yMin, yMax: yMax };
  }

  function nzClampX(v, b) { return v < b.xMin ? b.xMin : (v > b.xMax ? b.xMax : v); }
  function nzClampY(v, b) { return v < b.yMin ? b.yMin : (v > b.yMax ? b.yMax : v); }

  function nzLimit() {
    if (NZ.s <= 1.005) { NZ.x = 0; NZ.y = 0; return; }
    var b = nzBounds(NZ.s);
    NZ.x = nzClampX(NZ.x, b);
    NZ.y = nzClampY(NZ.y, b);
  }

  /* 화면 반영 — 프레임당 한 번, transform 만 (레이아웃·페인트 유발 없음)
     v260 — 값이 그대로인 프레임에는 style 을 쓰지 않는다(스타일 재계산 0회).
     확대 뷰가 닫히거나 초기화될 때 직접 쓴 transform 도 여기서 같이 기억한다. */
  var nzLastTr = '', nzLastZoom = false;
  function nzPaint() {
    if (!zoomImg) return;
    nzLimit();
    var tr = 'translate3d(' + NZ.x.toFixed(2) + 'px,' + NZ.y.toFixed(2) + 'px,0) scale(' + NZ.s.toFixed(4) + ')';
    if (tr !== nzLastTr) { nzLastTr = tr; zoomImg.style.transform = tr; }
    var z = NZ.s > 1.005;
    if (zoomRoot && z !== nzLastZoom) { nzLastZoom = z; zoomRoot.classList.toggle('nmz-zoom', z); }
  }

  function nzSchedule() {
    if (NZ.raf) return;
    NZ.raf = requestAnimationFrame(function () { NZ.raf = 0; nzPaint(); });
  }

  function nzApply() {
    if (NZ.raf) { cancelAnimationFrame(NZ.raf); NZ.raf = 0; }
    nzPaint();
  }

  function nzStopInertia() {
    if (NZ.inertia) { cancelAnimationFrame(NZ.inertia); NZ.inertia = 0; }
    NZ.vx = 0; NZ.vy = 0;
  }

  function nzReset() {
    nzStopInertia();
    NZ.s = 1; NZ.x = 0; NZ.y = 0;
    if (zoomImg) { zoomImg.style.transform = 'translate3d(0,0,0) scale(1)'; nzLastTr = 'translate3d(0.00px,0.00px,0) scale(1.0000)'; }
    if (zoomRoot) zoomRoot.classList.remove('nmz-zoom');
    nzLastZoom = false;
  }

  /* 한 점(px,py) 아래 그림이 제자리에 남도록 배율만 바꾼다 */
  function nzScaleAt(s2, px, py) {
    var g = nzGeo();
    s2 = nzScale(s2);
    if (!g) { NZ.s = s2; nzApply(); return; }
    var k = s2 / (NZ.s || 1);
    var cx = g.bcx + NZ.x, cy = g.bcy + NZ.y;      /* 지금 사진 중심(화면 좌표) */
    var ncx = px + (cx - px) * k, ncy = py + (cy - py) * k;
    NZ.s = s2;
    NZ.x = ncx - g.bcx;
    NZ.y = ncy - g.bcy;
    if (s2 <= 1.005) { NZ.x = 0; NZ.y = 0; }
    nzApply();
  }

  function nzTap() {
    if (!zOpen) return;
    if (NZ.s <= 1.05) closeZoom();
  }

  function nzDouble(px, py) {
    if (!zOpen) return;
    NZ.lastDblAt = performance.now();
    nzStopInertia();
    if (NZ.s > 1.05) { nzReset(); return; }
    nzCapture();
    nzScaleAt(NZ_DBL, px, py);
    try { if (navigator.vibrate) navigator.vibrate(6); } catch (e) {}
  }

  /* 손을 뗀 뒤 관성 — 0.94/프레임으로 감속, 경계에 닿으면 그 축은 멈춘다 */
  function nzInertia() {
    nzStopInertia();
    var vx = NZ.vx, vy = NZ.vy;
    if (NZ.s <= 1.005) return;
    if (Math.abs(vx) < 0.05 && Math.abs(vy) < 0.05) return;
    var b = nzBounds(NZ.s);
    var last = performance.now();
    function step(now) {
      var dt = Math.min(48, Math.max(1, now - last));
      last = now;
      var k = Math.pow(0.94, dt / 16.7);
      vx *= k; vy *= k;
      var wantX = NZ.x + vx * dt, wantY = NZ.y + vy * dt;
      var nx = nzClampX(wantX, b), ny = nzClampY(wantY, b);
      if (nx !== wantX) vx = 0;
      if (ny !== wantY) vy = 0;
      NZ.x = nx; NZ.y = ny;
      nzPaint();
      if (Math.abs(vx) > 0.01 || Math.abs(vy) > 0.01) {
        NZ.inertia = requestAnimationFrame(step);
      } else {
        NZ.inertia = 0;
      }
    }
    NZ.inertia = requestAnimationFrame(step);
  }

  function nzDown(e) {
    if (!zOpen) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    nzStopInertia();
    NZ.ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    NZ.nptr = Object.keys(NZ.ptrs).length;
    NZ.muteUntil = performance.now() + 420;
    if (NZ.nptr === 1) nzCapture();
    if (NZ.nptr >= 2) {
      var ids = Object.keys(NZ.ptrs);
      var a = NZ.ptrs[ids[0]], b = NZ.ptrs[ids[1]];
      NZ.mode = 2;
      NZ.moved = true;
      NZ.d0 = Math.sqrt(Math.pow(b.x - a.x, 2) + Math.pow(b.y - a.y, 2)) || 1;
      NZ.s0 = NZ.s;
      NZ.sx0 = NZ.x; NZ.sy0 = NZ.y;
      NZ.mx0 = (a.x + b.x) / 2; NZ.my0 = (a.y + b.y) / 2;
      return;
    }
    NZ.mode = 1; NZ.moved = false;
    NZ.t0 = performance.now();
    NZ.x0 = e.clientX; NZ.y0 = e.clientY;
    NZ.sx0 = NZ.x; NZ.sy0 = NZ.y; NZ.s0 = NZ.s;
    NZ.lastX = e.clientX; NZ.lastY = e.clientY; NZ.lastT = NZ.t0;
  }

  function nzMove(e) {
    if (!zOpen || !NZ.ptrs[e.pointerId]) return;
    NZ.ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    var now = performance.now();
    if (NZ.mode === 2) {
      var ids = Object.keys(NZ.ptrs);
      if (ids.length < 2) return;
      var a = NZ.ptrs[ids[0]], b = NZ.ptrs[ids[1]];
      var d = Math.sqrt(Math.pow(b.x - a.x, 2) + Math.pow(b.y - a.y, 2)) || 1;
      var s2 = nzScale(NZ.s0 * (d / NZ.d0));
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      var g = nzGeo();
      if (!g) return;
      var k = s2 / NZ.s0;
      NZ.s = s2;
      NZ.x = (mx + (g.bcx + NZ.sx0 - NZ.mx0) * k) - g.bcx;
      NZ.y = (my + (g.bcy + NZ.sy0 - NZ.my0) * k) - g.bcy;
      nzSchedule();                       /* 핀치 도중에도 같은 클램프가 걸린다 */
      return;
    }
    if (NZ.mode !== 1) return;
    var dx = e.clientX - NZ.x0, dy = e.clientY - NZ.y0;
    if (!NZ.moved && (Math.abs(dx) + Math.abs(dy)) > 6) NZ.moved = true;
    if (NZ.s <= 1.005) { NZ.vx = 0; NZ.vy = 0; return; }   /* 1배에서는 이동하지 않는다 */
    if (!NZ.moved) return;
    var dt = Math.max(1, now - NZ.lastT);
    NZ.vx = (e.clientX - NZ.lastX) / dt;
    NZ.vy = (e.clientY - NZ.lastY) / dt;
    NZ.lastT = now; NZ.lastX = e.clientX; NZ.lastY = e.clientY;
    var bd = nzBounds(NZ.s);
    NZ.x = nzClampX(NZ.sx0 + dx, bd);
    NZ.y = nzClampY(NZ.sy0 + dy, bd);
    nzSchedule();
  }

  function nzUp(e, canceled) {
    if (!zOpen) return;
    var was = NZ.mode;
    delete NZ.ptrs[e.pointerId];
    NZ.nptr = Object.keys(NZ.ptrs).length;
    NZ.muteUntil = performance.now() + 420;
    if (was === 2) {
      if (NZ.nptr >= 1) {
        /* 두 손가락 → 한 손가락: 그 지점부터 다시 이동으로 이어 간다 */
        var id = Object.keys(NZ.ptrs)[0];
        var a = NZ.ptrs[id];
        NZ.mode = 1; NZ.moved = true;
        NZ.x0 = a.x; NZ.y0 = a.y;
        NZ.sx0 = NZ.x; NZ.sy0 = NZ.y; NZ.s0 = NZ.s;
        NZ.t0 = performance.now(); NZ.lastT = NZ.t0;
        NZ.lastX = a.x; NZ.lastY = a.y;
        return;
      }
      NZ.mode = 0;
      nzStopInertia();
      if (NZ.s <= 1.02) { NZ.s = 1; NZ.x = 0; NZ.y = 0; }
      nzApply();
      return;
    }
    if (was !== 1) return;
    NZ.mode = 0;
    if (canceled) { nzStopInertia(); return; }
    if (!NZ.moved && performance.now() - NZ.t0 < 300) {
      var now = performance.now();
      if (now - NZ.lastTap < 320) {
        NZ.lastTap = 0;
        clearTimeout(NZ.tapT);
        nzDouble(e.clientX, e.clientY);
      } else {
        NZ.lastTap = now;
        clearTimeout(NZ.tapT);
        NZ.tapT = setTimeout(function () { nzTap(); }, 300);
      }
      return;
    }
    if (NZ.s > 1.005) nzInertia();
  }

  function bindGestures(root) {
    if (!root || root.__nzBound) return;
    root.__nzBound = 1;

    /* 포인터 이벤트 하나로 마우스·터치·펜을 함께 처리 (한 손가락 이동 · 두 손가락 확대) */
    root.addEventListener('pointerdown', function (e) {
      if (!zOpen) return;
      /* v261 — 확대된 상태에서는 탭으로 닫지 않는 설계라, ✕ 를 눌러도
         (pointerdown 의 preventDefault 로 click 이 죽어) 닫히지 않았다.
         ✕ 는 배율과 무관하게 바로 닫는다. */
      var tb = e.target;
      if (tb && tb.closest && tb.closest('.nmz-x')) {
        if (e.cancelable) e.preventDefault();
        try { e.stopPropagation(); } catch (err2) {}
        closeZoom();
        return;
      }
      if (e.cancelable) e.preventDefault();
      try { root.setPointerCapture(e.pointerId); } catch (err) {}
      nzDown(e);
    }, { passive: false });

    root.addEventListener('pointermove', function (e) {
      if (!zOpen || !NZ.ptrs[e.pointerId]) return;
      if (e.cancelable) e.preventDefault();
      nzMove(e);
    }, { passive: false });

    root.addEventListener('pointerup', function (e) {
      if (!zOpen || !NZ.ptrs[e.pointerId]) return;
      nzUp(e, false);
    });

    root.addEventListener('pointercancel', function (e) {
      if (!zOpen || !NZ.ptrs[e.pointerId]) return;
      nzUp(e, true);
    });

    /* 사파리·구형 웹뷰의 페이지 확대 제스처 차단 */
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (k) {
      root.addEventListener(k, function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false });
    });

    /* 데스크톱 브라우저용 — 더블클릭·휠도 같은 동작 */
    root.addEventListener('dblclick', function (e) {
      e.preventDefault();
      if (performance.now() - (NZ.lastDblAt || 0) < 600) return;
      nzDouble(e.clientX, e.clientY);
    });
    root.addEventListener('wheel', function (e) {
      if (!zOpen) return;
      e.preventDefault();
      var s2 = nzScale(NZ.s * (e.deltaY < 0 ? 1.12 : 0.89));
      nzScaleAt(s2, e.clientX, e.clientY);
    }, { passive: false });

    /* 화면 회전·크기 변화 — 창이 바뀌면 기준을 다시 잰다 */
    window.addEventListener('resize', function () { if (zOpen) { nzCapture(); nzApply(); } });
    window.addEventListener('orientationchange', function () { if (zOpen) setTimeout(function () { nzCapture(); nzApply(); }, 260); });
  }

  function buildZoom() {
    if (zoomRoot) return zoomRoot;
    var d = document.createElement('div');
    d.id = 'nmImgZoom';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-modal', 'true');
    d.setAttribute('aria-label', '기사 사진 확대');
    d.innerHTML = ''
      + '<div class="nmz-frame">'
      + '<button type="button" class="nmz-x" data-nmz-close="1" aria-label="확대 닫기">'
      + '<svg class="ic" aria-hidden="true" focusable="false"><use href="#i-x"></use></svg></button>'
      + '<img alt="기사 사진 확대 보기" />'
      + '</div>'
      + '<p class="nmz-cap"></p>';
    document.body.appendChild(d);
    zoomRoot = d;
    zoomImg = d.querySelector('img');
    zoomCap = d.querySelector('.nmz-cap');
    d.addEventListener('click', function (e) {
      if (e.target.closest('.nmz-x')) { closeZoom(); return; }
      /* v250 — 확대된 상태나 방금 조작한 직후의 클릭으로는 닫지 않는다 */
      if (NZ.s > 1.05 || performance.now() < NZ.muteUntil) return;
      if (e.target === d || e.target.closest('.nmz-frame') === d.querySelector('.nmz-frame') && !e.target.closest('img')) {
        closeZoom();
        return;
      }
    });
    zoomImg.addEventListener('load', function () { if (zOpen) { nzCapture(); nzApply(); } });
    bindGestures(d);
    /* v454 — 다른 경로(뒤로가기 처리의 hideDirect 등)가 open 클래스만 떼어도
       내부 상태(zOpen·body.nmz-on·변형)를 반드시 함께 푼다.
       예전에는 ✕ 를 찾지 못해 hideDirect 로 클래스만 떼어, zOpen=true 와 body.nmz-on
       (overflow:hidden) 이 남아 뒤로가기 뒤 기사·화면 스크롤과 터치가
       먹통이 됐다 (2026-12-18 사용자 제보). */
    if ('MutationObserver' in window) {
      try {
        new MutationObserver(function () {
          if (zOpen && zoomRoot && !zoomRoot.classList.contains('open')) closeZoom();
        }).observe(d, { attributes: true, attributeFilter: ['class'] });
      } catch (e) {}
    }
    return d;
  }

  function openZoom(src, cap) {
    if (!src) return;
    buildZoom();
    zoomImg.src = src;
    zoomImg.alt = cap || '기사 사진 확대 보기';
    zoomCap.textContent = '두 손가락으로 확대 · 두 번 탭 2.5배 · 한 번 탭 닫기';
    if (cap) zoomCap.textContent = cap + ' · 두 손가락 확대 · 두 번 탭 2.5배';
    nzStopInertia();
    NZ.s = 1; NZ.x = 0; NZ.y = 0; NZ.muteUntil = 0;
    NZ.ptrs = {}; NZ.nptr = 0; NZ.mode = 0; NZ.geo = null;
    zoomRoot.classList.remove('nmz-zoom');
    zoomImg.style.transform = '';
    nzLastTr = ''; nzLastZoom = false;
    zoomRoot.style.display = '';
    zoomRoot.removeAttribute('aria-hidden');
    zoomRoot.classList.add('open');
    document.body.classList.add('nmz-on');
    zOpen = true;
    /* 사진이 실제로 배치된 다음 기준을 잰다 (그 전에는 창 크기를 알 수 없다) */
    requestAnimationFrame(function () { if (zOpen) { nzCapture(); nzApply(); } });
    try { if (navigator.vibrate) navigator.vibrate(6); } catch (e) {}
  }

  function closeZoom() {
    if (!zOpen || !zoomRoot) return;
    zOpen = false;
    nzStopInertia();
    NZ.s = 1; NZ.x = 0; NZ.y = 0; NZ.mode = 0;
    NZ.ptrs = {}; NZ.nptr = 0; NZ.geo = null;
    zoomRoot.classList.remove('nmz-zoom');
    if (zoomImg) zoomImg.style.transform = '';
    nzLastTr = ''; nzLastZoom = false;
    zoomRoot.classList.remove('open');
    zoomRoot.style.display = '';
    zoomRoot.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('nmz-on');
    nmzShieldUntil = performance.now() + 380;
    setTimeout(function () { if (!zOpen && zoomImg) { zoomImg.removeAttribute('src'); } }, 220);
  }

  /* v249 — 기사를 탭해서 모달이 열린 직후 따라오는 호환 클릭이 사진 위에 떨어지면
     기사 사진 확대가 저절로 열린다. 모달이 열린 시각을 기억해 그 클릭은 흘려보낸다. */
  var nmOpenedAt = 0;
  function watchNewsOpen() {
    var m = document.getElementById('newsModal');
    if (!m) { setTimeout(watchNewsOpen, 400); return; }
    if ('MutationObserver' in window) {
      try {
        new MutationObserver(function () {
          if (m.classList.contains('open')) nmOpenedAt = performance.now();
        }).observe(m, { attributes: true, attributeFilter: ['class'] });
      } catch (e) {}
    }
    if (m.classList.contains('open')) nmOpenedAt = performance.now();
  }

  function initZoom() {
    if (document.__sg5ZoomBound) return;
    document.__sg5ZoomBound = 1;
    try { watchNewsOpen(); } catch (e) {}

    /* 사진을 누르면 확대 — 모달 안 기사 사진(.nm-img)만 */
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#nmImgZoom')) {
        if (t.closest('.nmz-x')) return;
        /* v250 — 확대 중이거나 방금 손가락을 뗀 직후에는 닫지 않는다 */
        if (NZ.s > 1.05 || performance.now() < NZ.muteUntil) { e.preventDefault(); return; }
        if (t.tagName === 'IMG') { e.preventDefault(); closeZoom(); }
        return;
      }
      var img = t.closest('#newsModal .nm-img');
      if (!img) return;
      /* 모달을 연 탭의 여파로 온 클릭은 사진 확대로 보지 않는다 */
      if (performance.now() - nmOpenedAt < 450) return;
      var fig = img.closest('.nm-figure');
      if (fig && fig.hidden) return;
      var src = img.currentSrc || img.src;
      if (!src || src.indexOf('data:') === 0 && src.length < 40) return;
      e.preventDefault();
      e.stopPropagation();
      var slide = img.closest('.nm-slide');
      var title = '';
      var tt = slide && slide.querySelector('.nm-title');
      if (tt) title = String(tt.textContent || '').trim();
      openZoom(src, title);
    }, true);

    /* v260 — v250 이 여기서 wheel 전파를 끊고 있었는데, 그 바람에 확대 뷰 자신의
       휠 확대 핸들러까지 막혀 데스크톱에서 휠 확대가 동작하지 않았다. 걷어냈다.
       (확대 뷰는 화면을 덮고 있고, 그 핸들러가 preventDefault 로 뒤 스크롤을 막는다) */

    /* 확대 뷰를 닫은 직후 380ms — 그 탭이 뒤 화면(기사 모달의 ✕ 등)에 닿지 않게 */
    document.addEventListener('click', function (e) {
      if (performance.now() < nmzShieldUntil) {
        try { e.stopPropagation(); e.preventDefault(); } catch (err) {}
      }
    }, true);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && zOpen) { e.stopPropagation(); closeZoom(); }
    }, true);

    /* 폰 뒤로가기 — 확대 뷰가 열려 있으면 그것부터 닫는다 */
    var prev = window.__sg5HandleBack;
    window.__sg5HandleBack = function () {
      if (zOpen) { closeZoom(); return true; }
      return prev ? prev.apply(this, arguments) : false;
    };

    /* 기사 사진에 확대 힌트 배지 */
    var mo = ('MutationObserver' in window) ? new MutationObserver(function () { markHints(); }) : null;
    var stage = $('newsFlipStage');
    if (mo && stage) mo.observe(stage, { childList: true, subtree: true });
    markHints();
  }

  function markHints() {
    var figs = document.querySelectorAll('#newsModal .nm-figure');
    for (var i = 0; i < figs.length; i++) {
      var f = figs[i];
      if (f.hidden) continue;
      if (f.querySelector('.nm-zoom-hint')) continue;
      var img = f.querySelector('.nm-img');
      if (!img || !img.getAttribute('src')) continue;
      var b = document.createElement('span');
      b.className = 'nm-zoom-hint';
      b.setAttribute('aria-hidden', 'true');
      b.textContent = '⌕ 크게 보기';
      f.appendChild(b);
    }
  }

  function boot() {
    try { injectCss(); } catch (e) {}
    try { initPress(); } catch (e) {}
    try { initZoom(); } catch (e) {}
    try { markHints(); } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 120); });
  } else {
    setTimeout(boot, 120);
  }
  window.addEventListener('load', function () { setTimeout(boot, 260); });

  window.SG5V233News = {
    version: V,
    open: openZoom,
    close: closeZoom,
    isOpen: function () { return zOpen; }
  };
})();
