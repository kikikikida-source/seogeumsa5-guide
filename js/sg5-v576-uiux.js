/* ============================================================================
   v576 · UI/UX 6대 관점 고도화 — 어포던스(눌림 피드백 · 상태 대비) 공통 스타일
   ────────────────────────────────────────────────────────────────────────────
   이 파일은 '겉모양 보강'만 맡는다(동작·이동 경로 없음).
     · 홈 주요 버튼·타일·칩·뉴스 행·신고가 행에 부드러운 눌림 피드백을 통일
         transition + :active { transform: scale(.97~.985) } 또는 배경 명도 변화
         (과한 바운스·카운트업·진동 없음, prefers-reduced-motion 이면 해제)
     · 「오늘의 신문」 접기 ⌃ / 더보기 › 버튼의 상태별 대비를 라이트·다크 모두 선명하게 통일
         - 더보기·단독 접기 = 링크 블루(--v545-link)
         - 일부만 펼친 상태의 접기 = 본문 잉크(--v545-ink)
   ─ 나머지 v576 변경은 각 모듈에 있다
     · 버전 v576 동기화(index.html SG5_BUILD_VERSION · sw.js VERSION) — index.html / sw.js
     · 4×2 퀵 메뉴 `‹ 1 / 10 ›` 페이저 · 빠른 검색 · 가장자리 페이드 — js/sg5-v558-home-hero.js
     · 히어로·스텝퍼 12px · 코랄 대비 토큰 — js/sg5-v570-home-coral.js
     · 카토그램 12px · 범례 scale 제거 — js/sg5-v565-carto.js
     · 「오늘의 신문」 분야 필터 · sticky 접기 · 「시세·실거래」 기준일 배지·구 필터 — js/sg5-v546-home.js
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5V576ui) return;
  window.__sg5V576ui = 1;

  var D = document, W = window;

  var CSS = `
/* ── 1) 홈 타일·버튼·칩·행 — 부드러운 눌림 피드백 통일 ───────────────── */
html:root[data-theme] body #pane-home #v558Menu .v558m-i.v558m-i{transition:transform .12s ease,background-color .12s ease,box-shadow .12s ease;}
html:root[data-theme] body #pane-home #v558Menu .v558m-i.v558m-i:active{transform:scale(.97);}
#v558Hero .v570-btn{transition:transform .12s ease,background-color .12s ease,box-shadow .12s ease;}
#v558Hero .v570-btn:active{transform:scale(.985);}
html:root[data-theme] body #pane-home #v558Menu .v558m-all,
html:root[data-theme] body #pane-home #v558Menu .v558m-search{transition:transform .12s ease,background-color .15s ease;}
html:root[data-theme] body #pane-home #v558Menu .v558m-all:active{transform:scale(.985);background:var(--v570-chip) !important;}
html:root[data-theme] body #pane-home .v545-chip{transition:transform .12s ease,background-color .15s ease,opacity .12s ease;}
html:root[data-theme] body #pane-home .v545-chip:active{transform:scale(.97);}
html:root[data-theme] body #pane-home .v545-li{transition:background-color .15s ease;}
html:root[data-theme] body #pane-home .v545-li:active{background:rgba(60,60,67,.055);}
html:root[data-theme="dark"] body #pane-home .v545-li:active{background:rgba(255,255,255,.07);}
html:root[data-theme] body #pane-home .v566-nh{transition:background-color .15s ease;}
html:root[data-theme] body #pane-home .v566-nh:active{background:rgba(60,60,67,.055);}
html:root[data-theme="dark"] body #pane-home .v566-nh:active{background:rgba(255,255,255,.07);}
html:root[data-theme] body #pane-home .v545-more{transition:background-color .15s ease,opacity .12s ease;}
html:root[data-theme] body #pane-home .v545-more:active{background:rgba(60,60,67,.055);}
html:root[data-theme="dark"] body #pane-home .v545-more:active{background:rgba(255,255,255,.07);}
html:root[data-theme] body #pane-home .v545-sh-t{transition:opacity .12s ease;}
html:root[data-theme] body #pane-home .v545-sh-t:active{opacity:.62;}
html:root[data-theme] body #pane-home #v565Carto .v565-seg-b{transition:transform .12s ease,background-color .15s ease,color .15s ease;}
html:root[data-theme] body #pane-home #v565Carto .v565-seg-b:active{transform:scale(.96);}
html:root[data-theme] body #pane-home #v565Carto .v565-clr,
html:root[data-theme] body #pane-home #v565Carto .v565-more button{transition:transform .12s ease,background-color .15s ease;}
html:root[data-theme] body #pane-home #v565Carto .v565-clr:active,
html:root[data-theme] body #pane-home #v565Carto .v565-more button:active{transform:scale(.96);}

/* ── 2) 「오늘의 신문」 접기 ⌃ / 더보기 › — 상태별 대비 통일 (라이트·다크) ── */
.v571-news-more{color:var(--v545-link) !important;}
.v571-news-fold{color:var(--v545-ink) !important;}
.v571-news-fold.is-solo{color:var(--v545-link) !important;}
.v571-news-acts > button{transition:background-color .15s ease,opacity .12s ease;}
.v571-news-acts > button:active{opacity:.72;}

@media (prefers-reduced-motion:reduce){
  html:root[data-theme] body #pane-home #v558Menu .v558m-i.v558m-i,
  html:root[data-theme] body #pane-home #v558Menu .v558m-all,
  html:root[data-theme] body #pane-home #v558Menu .v558m-search,
  html:root[data-theme] body #pane-home .v545-chip,
  html:root[data-theme] body #pane-home .v545-li,
  html:root[data-theme] body #pane-home .v566-nh,
  html:root[data-theme] body #pane-home .v545-more,
  #v558Hero .v570-btn,
  .v571-news-acts > button{transition:none;}
  html:root[data-theme] body #pane-home #v558Menu .v558m-i.v558m-i:active,
  html:root[data-theme] body #pane-home .v545-chip:active,
  html:root[data-theme] body #pane-home #v558Menu .v558m-all:active,
  #v558Hero .v570-btn:active{transform:none;}
}
`;

  function injectCss() {
    if (D.getElementById('sg5V576Css')) return;
    var st = D.createElement('style');
    st.id = 'sg5V576Css';
    st.textContent = CSS;
    (D.head || D.documentElement).appendChild(st);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', injectCss);
  else injectCss();
  setTimeout(injectCss, 400);
  setTimeout(injectCss, 1500);

  /* 검증용 */
  W.sg5V576 = { version: 'v576', css: injectCss };
})();
