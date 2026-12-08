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
  background: rgba(16,18,22,.52);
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
  -webkit-user-drag: none; user-select: none; -webkit-user-select: none;
  animation: nmzIn .22s cubic-bezier(.22,1,.36,1);
}
#nmImgZoom.nmz-zoom img { animation: none; box-shadow: 0 30px 80px -26px rgba(0,0,0,.95); }
#nmImgZoom.nmz-zoom .nmz-frame { cursor: grab; }
@keyframes nmzIn { from { opacity: .35; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { #nmImgZoom img { animation: none; } }
#nmImgZoom .nmz-x {
  position: absolute; top: calc(12px + env(safe-area-inset-top, 0px)); right: 14px;
  width: 38px; height: 38px; border: 0; border-radius: 999px;
  display: inline-flex; align-items: center; justify-content: center;
  background: rgba(255,255,255,.14); color: #fff; cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
#nmImgZoom .nmz-x svg { width: 16px; height: 16px; }
#nmImgZoom .nmz-x:active { background: rgba(255,255,255,.24); }
#nmImgZoom .nmz-cap {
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

  /* ══════════════ v250 · 사진 확대 뷰 제스처 ══════════════
     · 두 손가락 벌리기/오므리기 = 1.0x ~ 4.0x (브라우저 기본 확대 대신 직접 계산 →
       전용 앱·웹뷰의 user-scalable=no 와 무관하게 동작)
     · 확대 상태에서 한 손가락 = 이동(pan), 이미지 밖으로 나가지 않게 잡아 준다
     · 더블탭 = 1x ↔ 2.2x / 1x 에서 한 번 탭 = 닫기 / 확대 상태 탭 = 그대로 / ✕ = 닫기 */
  var NZ = {
    s: 1, x: 0, y: 0, mode: 0, muteUntil: 0,
    t0: 0, x0: 0, y0: 0, d0: 0, s0: 1, sx0: 0, sy0: 0,
    mx: 0, my: 0, mcx: 0, mcy: 0, moved: false,
    lastTap: 0, tapT: 0, lastDblAt: 0
  };
  var NZ_MIN = 1, NZ_MAX = 4, NZ_DBL = 2.2;

  function nzScale(v) { return Math.min(NZ_MAX, Math.max(NZ_MIN, v)); }

  function nzFrameCenter() {
    var f = zoomImg && zoomImg.parentElement;
    if (!f) return { x: 0, y: 0 };
    var r = f.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  /* 확대한 이미지가 프레임 밖으로 완전히 나가지 않도록 이동 범위를 제한 */
  function nzLimit() {
    var f = zoomImg && zoomImg.parentElement;
    if (!f) return;
    var cs = getComputedStyle(f);
    var aw = f.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    var ah = f.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0);
    var mx = Math.max(0, (zoomImg.offsetWidth * NZ.s - aw) / 2);
    var my = Math.max(0, (zoomImg.offsetHeight * NZ.s - ah) / 2);
    NZ.x = Math.min(mx, Math.max(-mx, NZ.x));
    NZ.y = Math.min(my, Math.max(-my, NZ.y));
  }

  function nzApply() {
    if (!zoomImg) return;
    nzLimit();
    zoomImg.style.transform = 'translate3d(' + NZ.x.toFixed(1) + 'px,' + NZ.y.toFixed(1) + 'px,0) scale(' + NZ.s.toFixed(3) + ')';
    if (zoomRoot) zoomRoot.classList.toggle('nmz-zoom', NZ.s > 1.005);
  }

  function nzReset() {
    NZ.s = 1; NZ.x = 0; NZ.y = 0;
    if (zoomImg) zoomImg.style.transform = '';
    if (zoomRoot) zoomRoot.classList.remove('nmz-zoom');
  }

  /* 한 점(px,py)을 기준으로 배율만 바꾼다 — 그 점 아래 그림이 제자리에 남는다 */
  function nzScaleAt(s2, px, py) {
    var c = nzFrameCenter();
    var k = s2 / NZ.s;
    NZ.x = (px - c.x) - ((px - c.x) - NZ.x) * k;
    NZ.y = (py - c.y) - ((py - c.y) - NZ.y) * k;
    NZ.s = s2;
    nzApply();
  }

  function nzTap() {
    if (!zOpen) return;
    if (NZ.s <= 1.05) closeZoom();
  }

  function nzDouble(px, py) {
    if (!zOpen) return;
    NZ.lastDblAt = performance.now();
    if (NZ.s > 1.05) { nzReset(); return; }
    nzScaleAt(NZ_DBL, px, py);
    try { if (navigator.vibrate) navigator.vibrate(6); } catch (e) {}
  }

  function bindGestures(root) {
    if (!root || root.__nzBound) return;
    root.__nzBound = 1;

    root.addEventListener('touchstart', function (e) {
      if (!zOpen) return;
      NZ.muteUntil = performance.now() + 340;
      var ts = e.touches;
      if (!ts || !ts.length) return;
      if (ts.length >= 2) {
        var a = ts[0], b = ts[1];
        NZ.mode = 2; NZ.moved = true;
        NZ.d0 = Math.sqrt(Math.pow(b.clientX - a.clientX, 2) + Math.pow(b.clientY - a.clientY, 2)) || 1;
        NZ.s0 = NZ.s; NZ.sx0 = NZ.x; NZ.sy0 = NZ.y;
        NZ.mx = (a.clientX + b.clientX) / 2; NZ.my = (a.clientY + b.clientY) / 2;
        var c = nzFrameCenter(); NZ.mcx = c.x; NZ.mcy = c.y;
        if (e.cancelable) e.preventDefault();
        return;
      }
      NZ.mode = 1; NZ.moved = false;
      NZ.x0 = ts[0].clientX; NZ.y0 = ts[0].clientY;
      NZ.sx0 = NZ.x; NZ.sy0 = NZ.y; NZ.s0 = NZ.s;
      NZ.t0 = performance.now();
      NZ.mx = ts[0].clientX; NZ.my = ts[0].clientY;
    }, { passive: false });

    root.addEventListener('touchmove', function (e) {
      if (!zOpen) return;
      var ts = e.touches;
      if (!ts || !ts.length) return;
      /* 확대 뷰 안에서는 페이지·기사 넘김이 같이 움직이지 않게 여기서 멈춘다 */
      if (e.cancelable) e.preventDefault();
      if (ts.length >= 2) {
        var a = ts[0], b = ts[1];
        var d = Math.sqrt(Math.pow(b.clientX - a.clientX, 2) + Math.pow(b.clientY - a.clientY, 2)) || 1;
        if (NZ.mode !== 2) {
          NZ.mode = 2;
          NZ.d0 = d; NZ.s0 = NZ.s; NZ.sx0 = NZ.x; NZ.sy0 = NZ.y;
          NZ.mx = (a.clientX + b.clientX) / 2; NZ.my = (a.clientY + b.clientY) / 2;
          var c0 = nzFrameCenter(); NZ.mcx = c0.x; NZ.mcy = c0.y;
        }
        var s2 = nzScale(NZ.s0 * (d / NZ.d0));
        var mx = (a.clientX + b.clientX) / 2, my = (a.clientY + b.clientY) / 2;
        var k = s2 / NZ.s0;
        NZ.x = (mx - NZ.mcx) - ((NZ.mx - NZ.mcx) - NZ.sx0) * k;
        NZ.y = (my - NZ.mcy) - ((NZ.my - NZ.mcy) - NZ.sy0) * k;
        NZ.s = s2;
        nzApply();
        return;
      }
      if (NZ.mode === 1) {
        var p = ts[0];
        var dx = p.clientX - NZ.x0, dy = p.clientY - NZ.y0;
        if (!NZ.moved && Math.sqrt(dx * dx + dy * dy) > 8) NZ.moved = true;
        if (NZ.s > 1.005 && NZ.moved) {
          NZ.x = NZ.sx0 + dx;
          NZ.y = NZ.sy0 + dy;
          nzApply();
        }
      }
    }, { passive: false });

    function nzEnd() {
      if (!zOpen) return;
      NZ.muteUntil = performance.now() + 340;
      var was = NZ.mode;
      var tap = (was === 1 && !NZ.moved && performance.now() - NZ.t0 < 320);
      NZ.mode = 0;
      if (was === 2) {
        if (NZ.s <= 1.02) { NZ.s = 1; NZ.x = 0; NZ.y = 0; }
        nzApply();
        return;
      }
      if (!tap) return;
      var now = performance.now();
      if (now - NZ.lastTap < 320) {
        NZ.lastTap = 0;
        clearTimeout(NZ.tapT);
        nzDouble(NZ.mx, NZ.my);
      } else {
        NZ.lastTap = now;
        clearTimeout(NZ.tapT);
        NZ.tapT = setTimeout(function () { nzTap(); }, 300);
      }
    }
    root.addEventListener('touchend', nzEnd, { passive: true });
    root.addEventListener('touchcancel', function () { NZ.mode = 0; }, { passive: true });

    /* 사파리·구형 웹뷰의 페이지 확대 제스처 차단 */
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (k) {
      root.addEventListener(k, function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false });
    });

    /* 데스크톱 브라우저용 — 더블클릭·휠도 같은 동작 */
    root.addEventListener('dblclick', function (e) {
      e.preventDefault();
      /* 두 번 탭이 이미 처리됐으면 브라우저가 따라 보내는 dblclick 은 건너뛴다 */
      if (performance.now() - (NZ.lastDblAt || 0) < 600) return;
      nzDouble(e.clientX, e.clientY);
    });
    root.addEventListener('wheel', function (e) {
      if (!zOpen) return;
      e.preventDefault();
      var s2 = nzScale(NZ.s * (e.deltaY < 0 ? 1.12 : 0.89));
      nzScaleAt(s2, e.clientX, e.clientY);
    }, { passive: false });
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
      + '<button type="button" class="nmz-x" aria-label="확대 닫기">'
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
    bindGestures(d);
    return d;
  }

  function openZoom(src, cap) {
    if (!src) return;
    buildZoom();
    zoomImg.src = src;
    zoomImg.alt = cap || '기사 사진 확대 보기';
    zoomCap.textContent = '두 손가락으로 확대 · 두 번 탭 2.2배 · 한 번 탭 닫기';
    if (cap) zoomCap.textContent = cap + ' · 두 손가락 확대 · 두 번 탭 2.2배';
    NZ.s = 1; NZ.x = 0; NZ.y = 0; NZ.muteUntil = 0;
    zoomRoot.classList.remove('nmz-zoom');
    zoomImg.style.transform = '';
    zoomRoot.classList.add('open');
    document.body.classList.add('nmz-on');
    zOpen = true;
    try { if (navigator.vibrate) navigator.vibrate(6); } catch (e) {}
  }

  function closeZoom() {
    if (!zOpen || !zoomRoot) return;
    zOpen = false;
    NZ.s = 1; NZ.x = 0; NZ.y = 0; NZ.mode = 0;
    zoomRoot.classList.remove('nmz-zoom');
    if (zoomImg) zoomImg.style.transform = '';
    zoomRoot.classList.remove('open');
    document.body.classList.remove('nmz-on');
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

    /* 확대 뷰 안에서 기사 슬라이더가 같이 움직이지 않게 — 터치를 여기서 끝낸다
       v250 · touchstart/touchmove 는 목록에서 뺐다. 캡처 단계에서 전파를 끊으면
       확대 뷰 자신의 핀치·이동 핸들러까지 이벤트가 닿지 않는다.
       (지금은 확대 뷰가 화면을 덮고, 그 핸들러가 preventDefault 로 스크롤을 막는다) */
    ['pointerdown', 'wheel'].forEach(function (ev) {
      document.addEventListener(ev, function (e) {
        if (!zOpen) return;
        var t = e.target;
        if (t && t.closest && t.closest('#nmImgZoom')) {
          if (e.cancelable && ev !== 'pointerdown') e.stopPropagation();
        }
      }, { capture: true, passive: true });
    });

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
