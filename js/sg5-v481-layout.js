/* ═══════════════════════════════════════════════════════════════════════════
   v481 · 사이트 전반 좌우 여백 확대 + 스티키 서브탭 바 라운딩 (2026-12-19)

   사용자 캡처(시세·뉴스):
   "빨간색 부분 라운딩이 있어야 할 것 같애. 좌우여백이 남는데 확대시키면
    화면을 좀 더 크게 이용할 수 있을 것 같아... 사이트 전반적으로 적용해보면 어떨까?!"

   ① 좌우 바깥 여백 — .rv-app 좌우 16px → 10px (≤720px).
      · 헤더(.rv-header)의 음수 마진(-16px)·좌우 패딩도 10px 로 맞춘다.
      · 카드 안쪽 패딩은 그대로 두어 읽기 편함을 지킨다.
   ② 스티키 서브탭·목차 바(.v250-nav) — 사업·시세·소통 모든 탭:
      · 400px 이하에서 margin-left/right:0 이 되던 규칙(v251 등) 때문에
        양끝에 16px 여백이 남고 모서리가 각지던 것을, 화면 좌우 끝까지
        채우는 바로 바꾸고 아래 두 모서리를 22px 라운딩한다.
      · 안쪽 패딩 = 바깥 여백 + 2px → 서브탭 트랙이 카드 왼쪽 선과 나란히.
      · 글자 크기(zoom 1.13/1.26)만큼 여백을 나눠 계산(--v481-bleed-l·-r)해
        어떤 배율에서도 정확히 화면 끝에 닿게 한다.
      · .rv-subtabs(.sg5-uni) 은 flex:1 1 0 + min-width:0 으로 줄어들고
        ≡ 목차 버튼은 절대 밀려 잘리지 않는다 (v302 width:100% 덮기).
      · 스크롤 중 is-sub scale(.994) 로 양끝에 1px 틈이 생기던 것 제거.
   · 기존 기능·문구·구조는 건드리지 않는다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v481) return;
  window.__sg5v481 = 1;

  var D = document, W = window, root = D.documentElement;
  var GUTTER = 10;           /* ≤720px .rv-app 좌우 여백(px) */
  var BAR_INSET = 2;         /* 바 안쪽 패딩 = 바깥 여백 + 2px (트랙을 카드 선에 맞춤) */

  var CSS = [
    /* ① 좌우 바깥 여백 확대 */
    '@media (max-width: 720px) {',
    '  html:root[data-theme] body .rv-app { padding-left: ' + GUTTER + 'px !important; padding-right: ' + GUTTER + 'px !important; }',
    '  html:root[data-theme] body .rv-header { margin-left: -' + GUTTER + 'px !important; margin-right: -' + GUTTER + 'px !important;',
    '    padding-left: ' + GUTTER + 'px !important; padding-right: ' + GUTTER + 'px !important; }',
    '}',

    /* ② 스티키 서브탭·목차 바 — 화면 끝까지 + 아래 모서리 라운딩 */
    'html:root body .rv-pane .v250-nav {',
    '  margin-left: calc(-1 * var(--v481-bleed-l, 12px)) !important;',
    '  margin-right: calc(-1 * var(--v481-bleed-r, 12px)) !important;',
    '  padding-left: calc(var(--v481-bleed-l, 12px) + ' + BAR_INSET + 'px) !important;',
    '  padding-right: calc(var(--v481-bleed-r, 12px) + ' + BAR_INSET + 'px) !important;',
    '  border-radius: 0 0 22px 22px !important;',
    '  box-shadow: 0 12px 20px -18px rgba(15, 23, 42, .5), inset 0 -1px 0 rgba(15, 23, 42, .05) !important;',
    '}',
    'html:root[data-theme="dark"] body .rv-pane .v250-nav {',
    '  box-shadow: 0 14px 22px -18px rgba(0, 0, 0, .95), inset 0 -1px 0 rgba(255, 255, 255, .06) !important;',
    '}',
    /* 소통(사랑방)·자료실 바 — v379/v461 이 #pane-lounge .v250-nav 패딩을 !important 로 덮던 것 */
    'html:root body #pane-lounge .v250-nav, html:root[data-theme] body #pane-lounge .v250-nav,',
    'html:root body #pane-docs .v250-nav, html:root[data-theme] body #pane-docs .v250-nav {',
    '  padding-left: calc(var(--v481-bleed-l, 12px) + ' + BAR_INSET + 'px) !important;',
    '  padding-right: calc(var(--v481-bleed-r, 12px) + ' + BAR_INSET + 'px) !important;',
    '}',

    /* 넘침 방지 — 서브탭 줄은 자유롭게 줄어들고(가로 스크롤 유지), 목차 버튼은 밀려나지 않는다 */
    'html:root body .rv-pane .v250-nav > .rv-subtabs, html:root body .rv-pane .v250-nav > .sg5-uni {',
    '  flex: 1 1 0% !important; min-width: 0 !important; width: auto !important; max-width: none !important;',
    '}',
    'html:root body .rv-pane .v250-nav > .v256-toc, html:root[data-theme] body #pane-lounge .v250-nav > .v256-toc {',
    '  flex: 0 0 auto !important; margin-left: 0 !important;',
    '}',
    /* 스크롤 중 미세 축소(scale .994)가 풀블리드 바 양끝에 1px 틈을 만들지 않게 */
    'html:root body .rv-pane .v250-nav.is-sub { transform: none !important; }'
  ].join('\n');

  function injectCss() {
    var el = D.getElementById('sg5V481Css');
    if (!el) { el = D.createElement('style'); el.id = 'sg5V481Css'; (D.head || root).appendChild(el); }
    if (el.getAttribute('data-v') !== 'v481') { el.textContent = CSS; el.setAttribute('data-v', 'v481'); }
  }

  function zoomOf(el) {
    if (W.SG5V323 && typeof W.SG5V323.zoom === 'function') {
      try { var z0 = W.SG5V323.zoom(); if (z0 > 0 && isFinite(z0)) return z0; } catch (e) {}
    }
    var z = 1, n = el, guard = 0;
    while (n && n.nodeType === 1 && guard++ < 12) {
      var cz = 1;
      try { cz = parseFloat(getComputedStyle(n).zoom); } catch (e2) {}
      if (cz && isFinite(cz) && cz > 0 && cz !== 1) z *= cz;
      n = n.parentElement;
    }
    return (z > 0 && isFinite(z)) ? z : 1;
  }

  /* .rv-app 실제 좌우 패딩 ÷ 활성 화면의 zoom → 바가 화면 끝에 정확히 닿는 음수 마진 */
  var last = '';
  function sync() {
    var app = D.querySelector('.rv-app');
    var pane = D.querySelector('.rv-pane.is-active');
    if (!app) return;
    var cs = getComputedStyle(app);
    var pl = parseFloat(cs.paddingLeft) || 0;
    var pr = parseFloat(cs.paddingRight) || 0;
    var z = pane ? zoomOf(pane) : 1;
    /* 넓은 화면(>720px)은 좌우 여백을 줄이지 않으므로, 바의 음수 마진도 예전 값(16px)을
       그대로 쓴다 — 데스크톱 2단 레이아웃의 사이드바 틈을 침범하지 않게. */
    var mobile = true;
    try { mobile = W.matchMedia('(max-width: 720px)').matches; } catch (e0) {}
    var bleedL = mobile ? (pl > 0 ? (pl / z) : GUTTER) : 16;
    var bleedR = mobile ? (pr > 0 ? (pr / z) : GUTTER) : 16;
    var vL = (Math.round(bleedL * 100) / 100) + 'px';
    var vR = (Math.round(bleedR * 100) / 100) + 'px';
    var sig = vL + '|' + vR;
    if (sig === last) return;
    last = sig;
    root.style.setProperty('--v481-bleed-l', vL);
    root.style.setProperty('--v481-bleed-r', vR);
  }

  var raf = 0;
  function kick() {
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = 0; try { sync(); } catch (e) {} });
  }

  function boot() {
    injectCss();
    sync();
    W.addEventListener('resize', kick, { passive: true });
    W.addEventListener('orientationchange', function () { setTimeout(kick, 260); }, { passive: true });
    W.addEventListener('load', function () { setTimeout(kick, 200); }, { once: true });
    try {
      if (W.MutationObserver) {
        new MutationObserver(function () { last = ''; kick(); })
          .observe(root, { attributes: true, attributeFilter: ['data-sg5-fs', 'data-theme'] });
        new MutationObserver(function () { last = ''; kick(); })
          .observe(D.body, { attributes: true, attributeFilter: ['data-rv-tab'] });
      }
      if (W.ResizeObserver && D.querySelector('.rv-app')) {
        new ResizeObserver(function () { last = ''; kick(); }).observe(D.querySelector('.rv-app'));
      }
    } catch (e) {}
    [400, 1200, 2600, 5000].forEach(function (ms) { setTimeout(function () { last = ''; sync(); }, ms); });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.SG5V481 = { version: 'v481', sync: function () { last = ''; sync(); } };
})();
