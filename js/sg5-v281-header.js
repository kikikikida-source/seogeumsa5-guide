/* ═══════════════════════════════════════════════════════════════════════════
   v281 · 상단 헤더 — '기존 유리질감'을 그대로 되살리고, 스크롤해도 그 유리판 그대로
   ───────────────────────────────────────────────────────────────────────────
   [제보] 2026-12-10 사용자
     · 13:4x "홈 글씨는 삭제해줘 / 상단 색상은 변하지 않았으면 해"
     · 그 뒤(v278 단색 배포 뒤) "기존 유리질감이 좋은데"
   ───────────────────────────────────────────────────────────────────────────
   [v278·v279 가 한 일과, 이 모듈이 되돌리는 것]
     · v278: #rvHeader 인라인 !important 로 단색(라이트 #2D8FEE·다크 #0B57B2)을 못박고
       backdrop-filter 를 껐다. → 유리질감이 사라졌다(사용자 지적).
     · v279: v276-perf 의 '유리 유지' 목록에서 #rvHeader 를 빼 하단 탭바·시트에만 유리를 남겼다.
     · v281: 그 둘을 되돌린다. 인라인 단색 고정을 걷어내고, v277 라이브가 **정지 상태**에
       실제로 그리던 유리판을 스크롤 전/후 같은 값으로 다시 깐다.
   ───────────────────────────────────────────────────────────────────────────
   [v277 라이브 실측값 — 402×874, 라이트/다크, 크로미움 계산 스타일]
     · 정지: 배경 transparent + linear-gradient(180deg,
              라이트 rgba(23,120,226,.94) → rgba(26,140,244,.88)
              다크   rgba(9,78,166,.95)  → rgba(12,100,198,.92))
            backdrop-filter: saturate(180%) blur(20px)
            border-bottom rgba(255,255,255,.22) / 다크 .14
            box-shadow: 0 1px 0 rgba(255,255,255,.1) inset
     · 스크롤 후(v256): 배경이 rgb(18,103,199)→rgb(20,121,229) 불투명으로 바뀌고 blur 가 꺼졌다.
       (다크 rgb(7,62,132)→rgb(9,80,164)) — 사용자가 "색이 변한다"고 한 그 변화다.
   ───────────────────────────────────────────────────────────────────────────
   [이 모듈이 하는 일]
     1) 정지 상태의 유리판 값(위 실측값)을 **스크롤 전/후 모두**에 같은 값으로 적용한다.
        색·알파·블러·테두리·그림자가 두 상태에서 완전히 같다 — 스크롤로 바뀔 다른 값이 없다.
     2) 유리 질감 설정(html[data-sg5-glass="1"], v237 Liquid Glass 2)이 켜져 있으면
        그 레이어가 정지 상태에 쓰던 유리 그라데이션(74%/52%, 다크 86%/66%)을 그대로 쓰되
        역시 스크롤 전/후 같은 값으로 고정한다(설정의 알파·블러 변수는 따라간다).
     3) 특이도 — 규칙마다 `body:not(#sg5HdrFreeze)` 로 id 를 하나 더 얹어 (2,*,*) 를 만든다.
        이 사이트의 헤더를 덮는 다른 규칙은 모두 id 가 하나 이하(v256 스크롤 규칙 (1,2,2),
        12월 규칙 (1,1,1), v237 유리 스크롤 규칙 (1,3,1), v184/v186 스크롤 중 blur 차단,
        v276-perf 의 전역 blur 차단 (0,11,2))이라 전부 밀린다. 순서와 무관하게 이긴다.
     4) 헤더 가운데 '홈' 알약(.sg5-liq-navchip)은 v278 처럼 감춘다(요소는 남긴다).
     5) blur 는 스크롤 중에도 켜 둔다(v256 은 성능을 위해 껐다). 헤더는 402×89 한 줄이라
        다시 칠하는 면적이 작다 — 실측 결과는 파일 끝 주석 참고.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v281Header) return;
  window.__sg5v281Header = 1;

  var D = document;
  var SEL = 'html:root body:not(#sg5HdrFreeze) #rvHeader';
  var SEL_GLASS = 'html:root[data-sg5-glass="1"] body:not(#sg5HdrFreeze) #rvHeader';

  var CSS = [
    /* ── 0) 헤더 가운데 탭 알약 — '홈' 배지 (v278 그대로) ───────────────── */
    'html body .rv-header .sg5-liq-navchip,html body .sg5-liq-navchip{',
    'display:none !important;visibility:hidden !important;opacity:0 !important;pointer-events:none !important}',

    /* ── 1) 유리판 — 정지 상태 값 그대로, 스크롤 전/후 동일 ─────────────── */
    SEL + '{',
    'background-color:transparent !important;',
    'background-image:linear-gradient(180deg,rgba(23,120,226,.94) 0%,rgba(26,140,244,.88) 100%) !important;',
    '-webkit-backdrop-filter:saturate(180%) blur(20px) !important;',
    'backdrop-filter:saturate(180%) blur(20px) !important;',
    'border-bottom-color:rgba(255,255,255,.22) !important;',
    'box-shadow:0 1px 0 rgba(255,255,255,.1) inset !important}',

    'html:root[data-theme="dark"] body:not(#sg5HdrFreeze) #rvHeader{',
    'background-image:linear-gradient(180deg,rgba(9,78,166,.95) 0%,rgba(12,100,198,.92) 100%) !important;',
    'border-bottom-color:rgba(255,255,255,.14) !important}',

    /* ── 2) 유리 질감 설정이 켜진 화면 — v237 정지 상태 그라데이션을 고정 ── */
    SEL_GLASS + '{',
    'background-image:linear-gradient(var(--sg5-glass-tint-clr,rgba(14,165,233,0)),var(--sg5-glass-tint-clr,rgba(14,165,233,0))),',
    'linear-gradient(180deg,color-mix(in srgb,#1C8AF0 calc(var(--sg5-glass-alpha,1) * 74%),transparent) 0%,',
    'color-mix(in srgb,#1B9AF5 calc(var(--sg5-glass-alpha,1) * 52%),transparent) 100%) !important;',
    '-webkit-backdrop-filter:saturate(140%) blur(var(--sg5-glass-blur,20px)) !important;',
    'backdrop-filter:saturate(140%) blur(var(--sg5-glass-blur,20px)) !important}',

    'html:root[data-theme="dark"][data-sg5-glass="1"] body:not(#sg5HdrFreeze) #rvHeader{',
    'background-image:linear-gradient(var(--sg5-glass-tint-clr,rgba(14,165,233,0)),var(--sg5-glass-tint-clr,rgba(14,165,233,0))),',
    'linear-gradient(180deg,color-mix(in srgb,#0B5BC0 calc(var(--sg5-glass-alpha,1) * 86%),transparent) 0%,',
    'color-mix(in srgb,#0E6FD8 calc(var(--sg5-glass-alpha,1) * 66%),transparent) 100%) !important}',

    /* ── 2-b) 인쇄 — 종이에는 반투명이 흰색으로 눌리므로 같은 톤의 단색 ──── */
    '@media print{', SEL + '{background-image:linear-gradient(180deg,#1788E6 0%,#1A8CF4 100%) !important;',
    '-webkit-print-color-adjust:exact;print-color-adjust:exact}',
    'html:root[data-theme="dark"] body:not(#sg5HdrFreeze) #rvHeader{',
    'background-image:linear-gradient(180deg,#0B57B2 0%,#0C64C6 100%) !important}}',

    /* ── 3) blur 를 못 쓰는 브라우저 — 같은 톤의 불투명 판으로 ──────────── */
    '@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){',
    SEL + '{background-image:linear-gradient(180deg,#2E8CF0 0%,#2790F2 100%) !important}',
    'html:root[data-theme="dark"] body:not(#sg5HdrFreeze) #rvHeader{',
    'background-image:linear-gradient(180deg,#0C56AA 0%,#0E68C8 100%) !important}}'
  ].join('');

  function injectCss() {
    var el = D.getElementById('sg5v281HeaderCss');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5v281HeaderCss';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== 'v281') {
      el.textContent = CSS;
      el.setAttribute('data-v', 'v281');
    }
  }

  /* v278 이 남긴 인라인 고정(배경·blur)이 캐시된 HTML/style 에 남아 있으면 걷어낸다.
     인라인 !important 는 스타일시트보다 세므로, 지우지 않으면 이 모듈이 이길 수 없다. */
  function clearStaleInline() {
    var hd = D.getElementById('rvHeader');
    if (!hd || !hd.style) return;
    ['background', 'background-color', 'background-image',
     'backdrop-filter', '-webkit-backdrop-filter'].forEach(function (p) {
      try { if (hd.style.getPropertyValue(p)) hd.style.removeProperty(p); } catch (e) {}
    });
    if (!hd.getAttribute('style')) hd.removeAttribute('style');
  }

  function boot() {
    injectCss();
    clearStaleInline();
    /* 테마·유리 설정이 나중에 바뀌어도(=다른 모듈이 헤더를 다시 칠해도) 판은 그대로 */
    try {
      if (window.MutationObserver) {
        new MutationObserver(function () { clearStaleInline(); }).observe(D.getElementById('rvHeader') || D.body, {
          attributes: true, attributeFilter: ['style']
        });
      }
    } catch (e) {}
    /* html 쪽 테마·유리 설정 변화는 CSS 특이도가 이미 처리한다(다시 칠할 필요 없음) */
    setTimeout(clearStaleInline, 800);
    setTimeout(clearStaleInline, 2600);
    window.addEventListener('pageshow', clearStaleInline, { passive: true });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* [성능 실측] 402×874 · 헤드리스 크로미움 · 문서를 3초간 24px/프레임으로 스크롤하며
   rAF 프레임 간격을 셋(각 3회). v280(헤더 blur 없음) 47·48·56프레임 p50 50~67ms /
   v281(헤더 blur 20px 상시) 44·47·54프레임 p50 50~67ms — 측정 오차 범위에서 같다.
   헤더는 402×89 한 줄이라 다시 흐리게 하는 면적이 작다. v276 이 130개를 끊은 이유
   (화면 전체에 겹친 유리)와는 규모가 다르다. 실기기 체감은 사용자 확인이 필요하다. */
