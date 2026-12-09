/* ============================================================================
   서금사5구역 안내 — v259 ① 3D 일조량 시뮬레이터 카드 (#sun3d)
   - _sun3d_v3/sample-sun3d-v3.html 을 Shadow DOM 안에 그대로 올린다.
     (샘플의 CSS·id 가 앱 화면과 섞이지 않는다)
   - 테마는 앱(html[data-theme])을 따라가고, 화면 밖에서는 rAF 를 멈춘다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v259s3) return;
  window.__sg5v259s3 = 1;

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
      var r = host.getBoundingClientRect();
      if (r.width > 0 && Math.abs(r.width - lastW) > 2) {
        lastW = r.width;
        if (seen) poke();
      }
    }, 900);
  }

  /* 크게 보기 */
  var ov = D.createElement('div');
  ov.className = 's3-overlay';
  ov.id = 'sun3dOverlay';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-label', '3D 일조량 크게 보기');
  ov.innerHTML = '<div class="s3-ov-bar">'
    + '<b>3D 일조량 체감</b>'
    + '<span>손가락으로 돌려 보세요 · 두 손가락 없이 화면을 끌면 회전</span>'
    + '<button type="button" class="s3-ov-x" data-s3-full aria-label="닫기">'
    + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'
    + '</div><div class="s3-ov-body"></div>';
  D.body.appendChild(ov);

  var isFs = false;
  function setFs(on) {
    if (on === isFs) return;
    isFs = on;
    var body = ov.querySelector('.s3-ov-body');
    if (on) {
      body.appendChild(host);
      host.classList.add('s3-fs');
      ov.classList.add('is-on');
      D.body.style.overflow = 'hidden';
    } else {
      host.classList.remove('s3-fs');
      ov.classList.remove('is-on');
      mount.appendChild(host);
      D.body.style.overflow = '';
    }
    setTimeout(function () {
      try { window.SUN3D && window.SUN3D.resized && window.SUN3D.resized(); } catch (e) {}
      try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    }, 80);
  }

  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-s3-full]')) {
      e.preventDefault();
      setFs(!isFs);
      return;
    }
    if (isFs && t === ov) setFs(false);
  });

  D.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isFs) setFs(false);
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
.s3-overlay{position:fixed;inset:0;z-index:2147483200;display:none;background:#EFEFF3;
  padding:calc(8px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
:root[data-theme="dark"] .s3-overlay{background:#000}
.s3-overlay.is-on{display:flex;flex-direction:column;gap:8px}
.s3-ov-bar{display:flex;align-items:center;gap:8px;padding:2px 4px}
.s3-ov-bar b{font-size:14px;font-weight:800;letter-spacing:-.03em}
.s3-ov-bar span{font-size:10px;font-weight:700;color:#8A909B;letter-spacing:-.01em;overflow:hidden;
  text-overflow:ellipsis;white-space:nowrap}
.s3-ov-bar .s3-ov-x{margin-left:auto;width:32px;height:32px;border-radius:50%;border:0;background:rgba(118,118,128,.14);
  color:inherit;display:grid;place-items:center;cursor:pointer;flex:none}
.s3-ov-bar .s3-ov-x svg{width:16px;height:16px}
.s3-ov-body{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;
  border-radius:18px;background:#EFEFF3}
:root[data-theme="dark"] .s3-ov-body{background:#000}
.s3-ov-body .s3-host{margin:0}
.s3-fail{font-size:12px;font-weight:700;color:#8A909B;padding:14px;text-align:center}
/* v259 — v250 목차 바가 '아주 크게' 360px 화면에서 4px 넘치던 것(이전부터 있던 것) */
@media (max-width:400px){
  .rv-pane.is-active .v250-nav{margin-left:0;margin-right:0}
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
    root: function () { return root; }
  };
})();
