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
  overscroll-behavior: contain; touch-action: pinch-zoom;
}
#nmImgZoom.open { display: flex; opacity: 1; }
#nmImgZoom .nmz-frame {
  position: relative; display: flex; align-items: center; justify-content: center;
  width: 100%; height: 100%; padding: 62px 12px 54px;
}
#nmImgZoom img {
  max-width: 100%; max-height: 100%; object-fit: contain;
  border-radius: 12px; background: #0b0d11;
  box-shadow: 0 24px 60px -24px rgba(0,0,0,.9);
  animation: nmzIn .22s cubic-bezier(.22,1,.36,1);
}
@keyframes nmzIn { from { transform: scale(.94); opacity: .4; } to { transform: none; opacity: 1; } }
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
      if (e.target === d || e.target.closest('.nmz-frame') === d.querySelector('.nmz-frame') && !e.target.closest('img')) {
        closeZoom();
        return;
      }
      if (e.target.closest('.nmz-x')) closeZoom();
    });
    return d;
  }

  function openZoom(src, cap) {
    if (!src) return;
    buildZoom();
    zoomImg.src = src;
    zoomImg.alt = cap || '기사 사진 확대 보기';
    zoomCap.textContent = '사진을 다시 눌러도 닫힙니다 · 두 손가락으로 확대';
    if (cap) zoomCap.textContent = cap + ' · 두 손가락으로 확대';
    zoomRoot.classList.add('open');
    document.body.classList.add('nmz-on');
    zOpen = true;
    try { if (navigator.vibrate) navigator.vibrate(6); } catch (e) {}
  }

  function closeZoom() {
    if (!zOpen || !zoomRoot) return;
    zOpen = false;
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

    /* 확대 뷰 안에서 기사 슬라이더가 같이 움직이지 않게 — 터치를 여기서 끝낸다 */
    ['pointerdown', 'touchstart', 'touchmove', 'wheel'].forEach(function (ev) {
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
