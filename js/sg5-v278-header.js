/* ═══════════════════════════════════════════════════════════════════════════
   v278 · 상단 헤더 — 색은 한 번 정해지면 그대로 / 가운데 '홈' 알약 배지는 없앤다
   ───────────────────────────────────────────────────────────────────────────
   [제보] 2026-12-10 사용자 (캡처 attachments/2026-12-10/55879-4795ea74e5924e5299187bd0d3e26375.jpg)
     · "홈 글씨는 삭제해줘"            — 헤더 가운데에 떠 있던 탭 이름 알약(.sg5-liq-navchip)
     · "상단 색상은 변하지 않았으면 해" — 스크롤하면 헤더 색이 바뀌던 것
   ───────────────────────────────────────────────────────────────────────────
   [원인 — 라이브 v276 실측]
     · 알약: sg5-v222-liquid.js 가 스크롤 70px 을 넘으면 홈 탭에서만 '홈'을 채워 띄웠다
       (다른 탭은 쓰지 않는다 — 이 요소를 감춰도 홈 헤더만 달라진다).
     · 색: 스크롤 전 → 후
         라이트  rgba(23,120,226,.94)→rgba(26,140,244,.88) + blur(20px)
                 → rgb(18,103,199)→rgb(20,121,229)   (v256 이 sg5-scrolling/ap-scrolled 에서 교체)
         다크    rgba(9,78,166,.95)→rgba(12,100,198,.92) + blur(20px)
                 → rgb(7,62,132)→rgb(9,80,164)
       12월에는 html.sg5-december-xmas 규칙이 한 겹 더 얹혀 알파가 74→52%까지 내려가
       뒤 카드·퀵메뉴 아이콘이 그대로 비쳤다(캡처의 옅은 파랑). 유리 질감 설정
       (data-sg5-glass)도 같은 자리를 반투명으로 바꾼다.
   ───────────────────────────────────────────────────────────────────────────
   [이 모듈이 하는 일]
     · #rvHeader 배경을 '한 색'(라이트 #2D8FEE / 다크 #0B57B2)으로 인라인 !important 로 못박는다.
       인라인 !important 는 어떤 스타일시트 !important 도 이기므로 스크롤·테마·12월 가랜드·
       유리 설정 어느 쪽도 헤더 색을 다시 건드리지 못한다. blur 도 같이 끈다.
       색 값은 v276 라이브의 스크롤 전 실측(라이트 40,134,232 → 51,152,245 /
       다크 10,80,168 → 12,93,186)의 중간값 — 지금 보던 파랑과 같은 톤의 단색이다.
     · 배경은 인라인 값 하나뿐이라 스크롤 상태(sg5-scrolling/ap-scrolled)가 바뀌어도
       전이될 다른 색이 없다 — 색이 흐르거나 연해지지 않는다. transition 은 건드리지 않아
       탭 전환 때 헤더가 미끄러지는 기존 모션(v240)은 그대로다.
     · .sg5-liq-navchip 은 display:none !important 로 감춘다. 요소는 그대로 두어 다른
       스크립트가 참조해도 오류가 나지 않는다. 본문 중간의 5탭 도트와 하단 탭바 '홈'은
       건드리지 않는다(사용자가 짚은 것은 상단 헤더 가운데 배지 하나).
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v278Header) return;
  window.__sg5v278Header = 1;

  var LIGHT = '#2D8FEE';
  var DARK = '#0B57B2';

  var CSS = [
    /* 헤더 가운데 탭 알약 — '홈' 배지 (모바일·데스크톱, 라이트·다크 모두) */
    'html body .rv-header .sg5-liq-navchip,html body .sg5-liq-navchip{',
    'display:none !important;visibility:hidden !important;opacity:0 !important;pointer-events:none !important;}'
  ].join('');

  function injectCss() {
    var el = document.getElementById('sg5v278HeaderCss');
    if (!el) {
      el = document.createElement('style');
      el.id = 'sg5v278HeaderCss';
      (document.head || document.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== 'v278') {
      el.textContent = CSS;
      el.setAttribute('data-v', 'v278');
    }
  }

  function color() {
    var t = '';
    try { t = document.documentElement.getAttribute('data-theme') || ''; } catch (e) {}
    return t === 'dark' ? DARK : LIGHT;
  }

  /* 인라인 !important — 스타일시트의 !important 도 이 값은 못 덮는다 */
  function lock() {
    var hd = document.getElementById('rvHeader');
    if (!hd || !hd.style) return;
    hd.style.setProperty('background', color(), 'important');
    hd.style.setProperty('background-image', 'none', 'important');
    hd.style.setProperty('-webkit-backdrop-filter', 'none', 'important');
    hd.style.setProperty('backdrop-filter', 'none', 'important');
  }

  function boot() {
    injectCss();
    lock();
    /* 테마·12월 클래스가 나중에 바뀌어도 다시 잠근다 */
    try {
      if (window.MutationObserver) {
        new MutationObserver(lock).observe(document.documentElement, {
          attributes: true, attributeFilter: ['data-theme', 'class', 'data-sg5-glass']
        });
      }
    } catch (e) {}
    /* 서비스워커가 새 화면을 띄우거나 앱으로 돌아올 때 한 번 더 */
    window.addEventListener('pageshow', lock, { passive: true });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) lock(); });
    /* 다른 모듈이 헤더를 다시 만드는 경우까지 (드물지만 싸다) */
    setTimeout(lock, 800);
    setTimeout(lock, 2600);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
