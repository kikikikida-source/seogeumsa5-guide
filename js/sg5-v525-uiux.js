/* ══════════════════════════════════════════════════════════════════════════
   v525 · 정보소통공간 7대 UI·UX 고도화 (2026-12-22) — 감사 v522 후보 7가지 전체

   ① [레이아웃·버그] 분양·빅데이터 검색창 복제 영구 차단
      → js/sg5-v432-apts.js ensureSearchBar / js/sg5-v433-regions.js ensureTop /
        js/sg5-v430-marketdata.js renderPane (문서가 아닌 top 안 기준 + 중복 제거)
   ② [동선·버그] 구역 상세 시트 `분담금·자금계획 계산기 열기`(#jbCalc) → 전체화면 지도 닫고 이동
      → index.html #jbCalc 핸들러에서 SG5_MAPFS.exit() 후 rvGoSection('fundPlan')
   ③ [사용성·폴백] 사랑방·Q&A /api 404(백업 호스팅) 폴백 UX
      → js/sg5-v314-community.js 연결 끊김 배너 + 지난 사랑방 글 읽기 전용 + 글쓰기 잠금
      → index.html Q&A load() loadFailed 구분 안내
   ④ [레이아웃] 사업 › 내 돈 계산 상단 고정 4겹(248px) → 헤더·서브탭 + 4탭 1겹(~184px)
      → 이 파일 CSS: .sg5c3 제목 바 고정 해제, .sg5calc-sticky 여백 축소
   ⑤ [어포던스·터치 44px] 홈 ‘오늘의 신문’ TOP3 행(.sg5np-it) + 글쓰기 모달 칩·✕·사진 첨부
      → 이 파일 CSS
   ⑥ [레이아웃·시인성] 시세 › 실거래·전국매물 ‘이번 달 신고’ 표 단지명 2줄 허용
      → 이 파일 CSS + js/sg5-v379-uiux5.js title/aria-label
   ⑦ [시인성·AA] 다크 `최근 거래 이력 보기 ▾` 링크 + 지도 출처 문구 대비
      → 이 파일 CSS
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v525) return;
  window.__sg5v525 = 1;

  var D = document, W = window;

  var CSS = `
/* ══ ④ 내 돈 계산 — 상단 고정 4겹 → 헤더(66) + 사업 서브탭(62) + 계산기 4탭(~56) ══════════
   · 계산기 제목 바(.sg5c3: 계산기 · 지금 고른 계산기 · 다른 계산기 보기 ▾)는 고정을 풀어
     본문과 함께 흐르게 한다(기능 그대로 — 4탭을 누르면 그 그룹 맨 위로 스크롤돼 제목 바가 보인다).
   · 4탭 sticky 래퍼 여백을 줄여 고정 총 높이를 190px 아래로. 터치 44px 버튼은 그대로. */
html:root[data-theme] body #biz-calc .sg5c3 {
  position: static !important;
  top: auto !important;
  z-index: auto !important;
  margin: 0 0 8px !important;
  padding: 0 !important;
  background: transparent !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}
html:root[data-theme="dark"] body #biz-calc .sg5c3 {
  background: transparent !important;
  box-shadow: none !important;
}
html:root[data-theme] body #biz-calc .sg5c3-list { max-height: 48vh; }
html:root[data-theme] body #biz-calc .sg5calc-sticky {
  margin: 2px calc(-1 * var(--v481-bleed-l, 10px)) 2px !important;
  padding: 2px var(--v481-bleed-l, 10px) 2px !important;
  box-shadow: 0 10px 14px -14px rgba(15, 23, 42, .38) !important;
}

/* ══ ⑤ 홈 ‘오늘의 신문’ TOP3 — 행 터치 높이 44px (겹침 없이 padding 으로) ══════════════ */
html:root[data-theme] body .sg5np-it {
  padding: 12px 0 !important;
}

/* ══ ⑤ 글쓰기 모달(#sg5cmWrite) — ✕·익명/닉네임·자유/질문·사진 첨부 44px ══════════════ */
html:root[data-theme] body #sg5cmWrite .sg5cm-x {
  width: 44px !important; height: 44px !important; border-radius: 12px !important;
}
html:root[data-theme] body #sg5cmWrite .sg5cm-seg button {
  min-height: 44px !important; min-width: 44px !important; padding: 0 12px !important;
}
html:root[data-theme] body #sg5cmWrite .sg5cm-cats button {
  min-height: 44px !important; min-width: 44px !important; padding: 0 14px !important;
}
html:root[data-theme] body #sg5cmWrite .sg5cm-file {
  min-height: 44px !important; padding: 0 12px !important; box-sizing: border-box !important;
}
html:root[data-theme] body #sg5cmWrite .sg5cm-nickin { height: 44px !important; }

/* ══ ⑥ 시세 › 실거래·전국매물 ‘이번 달 신고’ 표 — 주요 단지명 2줄 허용 ═══════════════ */
html:root[data-theme] body .dl-ref-tbl td.c-n {
  white-space: normal !important;
  overflow: visible !important;
  text-overflow: clip !important;
  line-height: 1.25 !important;
  overflow-wrap: anywhere !important;
  word-break: normal !important;
}

/* ══ ⑦ 다크 ‘최근 거래 이력 보기 ▾’ 링크 — AA 4.5:1 이상(#6EACFF ≈ 5.1:1 on #32373E) ══ */
html:root[data-theme="dark"] body .apt-btn,
html:root[data-theme="dark"] body details.apt-details > summary {
  color: #6EACFF !important;
}
html:root[data-theme="dark"] body .apt-btn:active,
html:root[data-theme="dark"] body details.apt-details > summary:active {
  color: #9CC8FF !important;
}

/* ══ ⑦ 지도 출처 문구 — 최소 10px + AA 4.5:1 (#4A5563 계열 · 반투명 흰 배경/다크 대응) ══ */
html:root[data-theme] body .leaflet-container .leaflet-control-attribution {
  font-size: 10px !important;
  line-height: 1.25 !important;
  padding: 2px 6px !important;
  color: #4A5563 !important;
  background: rgba(255, 255, 255, .88) !important;
}
html:root[data-theme="dark"] body .leaflet-container .leaflet-control-attribution {
  color: #C7D2DE !important;
  background: rgba(14, 20, 30, .88) !important;
}
html:root[data-theme] body .leaflet-container .leaflet-control-attribution a { color: inherit !important; }
html:root[data-theme] body #rgMap .leaflet-bottom.leaflet-left .leaflet-control-attribution {
  height: auto !important;
  min-height: 22px !important;
  padding: 2px 9px !important;
  font-size: 10px !important;
  font-weight: 700 !important;
  line-height: 1.25 !important;
  color: #4A5563 !important;
  background: rgba(255, 255, 255, .88) !important;
  box-shadow: inset 0 0 0 .5px rgba(28, 34, 48, .16), 0 1px 2px rgba(16, 24, 40, .10) !important;
  -webkit-backdrop-filter: blur(14px) saturate(160%);
  backdrop-filter: blur(14px) saturate(160%);
}
html:root[data-theme="dark"] body #rgMap .leaflet-bottom.leaflet-left .leaflet-control-attribution {
  color: #C7D2DE !important;
  background: rgba(16, 20, 27, .88) !important;
  box-shadow: inset 0 0 0 .5px rgba(255, 255, 255, .14), 0 1px 2px rgba(0, 0, 0, .4) !important;
}

/* ══ ③ Q&A — ‘질문 없음’과 ‘목록을 못 불러옴’ 구분 문구 ═══════════════════════════════ */
.qa-empty-fail b { display: block; font-weight: 800; color: #1C2B45; margin-bottom: 3px; }
.qa-empty-fail span { display: block; font-size: .7rem; line-height: 1.5; }
:root[data-theme="dark"] .qa-empty-fail b { color: #E6EFFA; }
`;

  function injectCss() {
    var el = D.getElementById('sg5V525Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V525Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== 'v525') {
      el.textContent = CSS;
      el.setAttribute('data-v', 'v525');
    }
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', injectCss);
  else injectCss();
  setTimeout(injectCss, 300);
})();
