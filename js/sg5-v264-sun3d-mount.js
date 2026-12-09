/* ============================================================================
   서금사5구역 안내 — 3D 일조량 시뮬레이터 카드 (#sun3d)
   - _sun3d_v3/sample-sun3d-v3.html 을 Shadow DOM 안에 그대로 올린다.
     (샘플의 CSS·id 가 앱 화면과 섞이지 않는다)
   - 테마는 앱(html[data-theme])을 따라가고, 화면 밖에서는 rAF 를 멈춘다.

   v264
   · 창가가 예시 4베이(작은방1·거실·작은방2·큰방) 구조가 되고, 방/4베이 전환·
     가까이/중간/멀리 거리 전환·상하좌우 이동·확대축소·하단 독 접기가 붙었다.
   · '크게 보기'는 카드 더미를 스크롤하는 확장이 아니라 **진짜 전체화면**이다.
     상단 닫기 바 + 화면을 꽉 채우는 3D 뷰. 계절·시간은 하단 유리 독,
     동·층·지형·표는 아래에서 올라오는 시트로만 둔다.
   · 열고 닫을 때 카드 자리를 같은 높이의 빈 슬롯으로 잡아 두어
     페이지가 접히거나 스크롤이 튀지 않는다(닫으면 정확히 원래 자리).
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v264s3) return;
  window.__sg5v264s3 = 1;

  var D = document;
  var mount = D.getElementById('sun3dMount');
  if (!mount) return;

  var P = window.__SG5_SUN3D;
  if (!P) {
    mount.innerHTML = '<p class="s3-fail">3D 일조량 화면을 불러오지 못했습니다. 페이지를 새로고침해 주세요.</p>';
    return;
  }

  var host = D.createElement('div');
  host.id = 'sun3dHost';
  host.className = 's3-host';
  host.setAttribute('data-theme', D.documentElement.getAttribute('data-theme') || 'light');

  var root;
  try {
    root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : null;
  } catch (e) { root = null; }

  if (!root) {
    mount.innerHTML = '<p class="s3-fail">이 브라우저에서는 3D 일조량을 표시할 수 없습니다.</p>';
    return;
  }

  var st = D.createElement('style');
  st.textContent = P.css;
  root.appendChild(st);

  var wrap = D.createElement('div');
  wrap.className = 'wrap';
  wrap.innerHTML = P.html;
  root.appendChild(wrap);

  mount.innerHTML = '';
  mount.appendChild(host);

  function boot() {
    try {
      P.run(root);
    } catch (e) {
      host.setAttribute('data-fail', '1');
      console.warn('sun3d', e);
    }
    syncTheme();
    watch();
  }

  function syncTheme() {
    var t = D.documentElement.getAttribute('data-theme') || 'light';
    host.setAttribute('data-theme', t);
    if (window.SUN3D && window.SUN3D.setTheme) {
      try { window.SUN3D.setTheme(t); } catch (e) {}
    }
  }

  /* 앱 테마가 바뀌면 3D 장면도 다시 그린다 */
  try {
    new MutationObserver(syncTheme).observe(D.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  } catch (e) {}

  /* 화면(탭)까지 왔을 때 크기를 다시 잡는다 */
  var seen = false;
  function watch() {
    function poke() {
      try { window.SUN3D.setVisible && window.SUN3D.setVisible(true); } catch (e) {}
      try { window.SUN3D.resized && window.SUN3D.resized(); } catch (e) {}
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (ents) {
        for (var i = 0; i < ents.length; i++) {
          var on = ents[i].isIntersecting && ents[i].intersectionRatio > 0;
          try { window.SUN3D && window.SUN3D.setVisible && window.SUN3D.setVisible(on); } catch (e) {}
          if (on && !seen) { seen = true; setTimeout(poke, 60); }
        }
      }, { rootMargin: '120px' });
      io.observe(host);
    } else {
      setTimeout(poke, 300);
    }
    /* 탭 이동으로 display 가 바뀔 때 */
    var lastW = 0;
    setInterval(function () {
      if (isFs) return;
      var r = host.getBoundingClientRect();
      if (r.width > 0 && Math.abs(r.width - lastW) > 2) {
        lastW = r.width;
        if (seen) poke();
      }
    }, 900);
  }

  /* ── 전체화면 ─────────────────────────────────────────────── */
  var ov = D.createElement('div');
  ov.className = 's3-overlay';
  ov.id = 'sun3dOverlay';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-label', '3D 일조량 크게 보기');
  ov.innerHTML = '<div class="s3-ov-bar">'
    + '<b id="sun3dFsTitle">3D 일조량 체감</b>'
    + '<span class="s3-ov-hint">손가락으로 돌려 보세요</span>'
    + '<button type="button" class="s3-ov-x" data-s3-full aria-label="닫기">'
    + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'
    + '</div><div class="s3-ov-body"></div>';
  D.body.appendChild(ov);
  var ovBody = ov.querySelector('.s3-ov-body');

  /* 전체화면 동안 카드 자리를 지켜 주는 빈 슬롯 */
  var slot = D.createElement('div');
  slot.className = 's3-slot';
  slot.setAttribute('aria-hidden', 'true');

  var isFs = false, scroll0 = 0, bodyOverflow0 = '', gen = 0;

  function reduce() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  function setFs(on, opts) {
    if (on === isFs) return;
    opts = opts || {};
    isFs = on;
    var my = ++gen;

    if (on) {
      closeSheet();
      scroll0 = window.pageYOffset || D.documentElement.scrollTop || 0;
      var r0 = host.getBoundingClientRect();
      slot.style.height = Math.round(Math.max(120, r0.height)) + 'px';
      if (!slot.parentNode) mount.appendChild(slot);

      ovBody.appendChild(host);
      host.classList.add('s3-fs');
      ov.classList.add('is-on');
      bodyOverflow0 = D.body.style.overflow;
      D.body.style.overflow = 'hidden';
      D.body.classList.add('s3-fs-lock');

      /* 카드 자리에서 화면으로 떠오르는 느낌 (FLIP) */
      var r1 = host.getBoundingClientRect();
      if (!reduce() && r1.width) {
        var ox = ((r0.left + r0.width / 2) - r1.left) / r1.width * 100;
        var oy = ((r0.top + r0.height / 2) - r1.top) / r1.height * 100;
        host.style.transformOrigin = ox + '% ' + oy + '%';
        host.style.transition = 'none';
        host.style.transform = 'scale(.94)';
        ov.style.transition = 'none';
        ov.style.opacity = '0';
        // 다음 프레임에 애니메이션
        void host.offsetHeight;
        requestAnimationFrame(function () {
          host.style.transition = 'transform .34s cubic-bezier(.32,.72,0,1)';
          host.style.transform = 'none';
          ov.style.transition = 'opacity .22s ease';
          ov.style.opacity = '1';
        });
      }
    } else {
      closeSheet();
      if (!opts.instant && !reduce()) {
        ov.style.transition = 'opacity .2s ease';
        ov.style.opacity = '0';
        host.style.transition = 'transform .24s cubic-bezier(.4,0,.6,1)';
        host.style.transform = 'scale(.96)';
      }
      var finish = function () {
        if (my !== gen) return;
        host.classList.remove('s3-fs');
        host.style.transition = '';
        host.style.transform = '';
        host.style.transformOrigin = '';
        ov.classList.remove('is-on');
        ov.style.transition = '';
        ov.style.opacity = '';
        mount.appendChild(host);
        if (slot.parentNode) slot.parentNode.removeChild(slot);
        D.body.style.overflow = bodyOverflow0;
        D.body.classList.remove('s3-fs-lock');
        try { window.scrollTo(0, scroll0); } catch (e) {}
        try { window.SUN3D && window.SUN3D.resized && window.SUN3D.resized(); } catch (e) {}
        /* 늦게 줄어든/늘어난 레이아웃(이미지·폰트)에 밀리지 않게 한 번 더 */
        setTimeout(function () { try { window.scrollTo(0, scroll0); } catch (e) {} }, 70);
      };
      if (opts.instant || reduce()) finish();
      else setTimeout(finish, 210);
    }

    setTimeout(function () {
      try { window.SUN3D && window.SUN3D.resized && window.SUN3D.resized(); } catch (e) {}
      try { window.SUN3D && window.SUN3D.syncDock && window.SUN3D.syncDock(); } catch (e) {}
    }, on ? 30 : 90);
  }

  function closeSheet() {
    try { if (window.SUN3D && window.SUN3D.setSheet) window.SUN3D.setSheet(false); } catch (e) {}
    if (root) { try { root.host.classList.remove('unit-open'); } catch (e) {} }
  }

  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-s3-full]')) {
      e.preventDefault();
      e.stopPropagation();
      setFs(!isFs);
    }
  }, true);

  D.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isFs) setFs(false);
  });

  /* 방향 전환·창 크기 */
  window.addEventListener('resize', function () {
    if (!isFs) return;
    try { window.SUN3D && window.SUN3D.resized && window.SUN3D.resized(); } catch (e) {}
  });
  window.addEventListener('orientationchange', function () {
    setTimeout(function () { try { window.SUN3D && window.SUN3D.resized && window.SUN3D.resized(); } catch (e) {} }, 260);
  });

  var CSS = `
.s3-host{display:block;margin-top:10px}
.s3-host[data-fail]{opacity:.6}
.s3-bar{display:flex;align-items:center;gap:8px;margin:0 0 2px;flex-wrap:wrap}
.s3-bar .s3-badge{font-size:10.5px;font-weight:800;color:#0A84FF;background:rgba(10,132,255,.1);
  padding:4px 9px;border-radius:999px;letter-spacing:-.01em}
.s3-bar .s3-full-btn{margin-left:auto;border:.5px solid rgba(60,60,67,.16);background:#fff;color:#3C4149;
  font:inherit;font-size:11px;font-weight:800;letter-spacing:-.02em;padding:6px 11px;border-radius:999px;
  display:inline-flex;align-items:center;gap:4px;cursor:pointer;white-space:nowrap;flex:0 0 auto}
:root[data-theme="dark"] .s3-bar .s3-full-btn{background:#1C1C1E;color:#E6E8EC;border-color:rgba(255,255,255,.16)}
.s3-bar .s3-full-btn svg{width:12px;height:12px}
.s3-bar .s3-full-btn:active{transform:scale(.96)}
.s3-slot{display:block}

/* 전체화면 */
.s3-overlay{position:fixed;inset:0;z-index:2147483200;display:none;background:#EFEFF3;
  padding:calc(4px + env(safe-area-inset-top)) 8px calc(6px + env(safe-area-inset-bottom))}
:root[data-theme="dark"] .s3-overlay{background:#000}
.s3-overlay.is-on{display:flex;flex-direction:column;gap:4px}
.s3-ov-bar{display:flex;align-items:center;gap:8px;height:40px;flex:none;padding:0 4px 0 6px}
.s3-ov-bar b{font-size:14px;font-weight:800;letter-spacing:-.03em;flex:none}
.s3-ov-bar .s3-ov-hint{flex:1 1 auto;min-width:0;font-size:10px;font-weight:700;color:#8A909B;
  letter-spacing:-.01em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.s3-ov-bar .s3-ov-x{margin-left:auto;width:34px;height:34px;border-radius:50%;border:0;
  background:rgba(118,118,128,.14);color:inherit;display:grid;place-items:center;cursor:pointer;flex:none}
.s3-ov-bar .s3-ov-x svg{width:16px;height:16px}
.s3-ov-body{flex:1 1 auto;min-height:0;position:relative;overflow:hidden;border-radius:20px;
  background:#EFEFF3;touch-action:pan-y;overscroll-behavior:contain}
:root[data-theme="dark"] .s3-ov-body{background:#000}
.s3-ov-body .s3-host{margin:0;height:100%;border-radius:20px;overflow:hidden;will-change:transform}
.s3-fail{font-size:12px;font-weight:700;color:#8A909B;padding:14px;text-align:center}
/* 뒤 화면이 흔들리지 않게 — touch-action 은 시트 스크롤까지 막으므로 걸지 않는다 */
body.s3-fs-lock{overscroll-behavior:none}
/* v259 — v250 목차 바가 '아주 크게' 360px 화면에서 4px 넘치던 것(이전부터 있던 것) */
@media (max-width:400px){
  .rv-pane.is-active .v250-nav{margin-left:0;margin-right:0}
}
@media (prefers-reduced-motion: reduce){
  .s3-overlay,.s3-ov-body .s3-host{transition:none!important}
}
`;
  var s2 = D.createElement('style');
  s2.id = 'sg5Sun3dCss';
  s2.textContent = CSS;
  D.head.appendChild(s2);

  /* 폰트·문맥이 준비된 뒤에 부팅 */
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);

  window.sg5Sun3d = {
    open: function () { setFs(true); },
    close: function () { setFs(false); },
    isOpen: function () { return isFs; },
    root: function () { return root; }
  };
})();
