/* ══════════════════════════════════════════════════════════════════════════════
   v528 · 정보소통공간 3차 7대 UI·UX 고도화 (2026-12-22) — 감사 v526 후보 7가지 전체
            (+ 사용자 실기기 제보: 자주 쓰는 메뉴 좌우 스와이프 복원은 index.html)

   ① [시인성·AA] 지도 레이어·필터 시트 저대비 텍스트 ≥4.5:1 (라이트·다크)
   ② [가독성] 사업 현황 펼침 — 일정 캘린더 7.5~8px 라벨 → 9.5px, 일정 제목 잘림 해소
   ③ [시인성·AA] 사업 현황 — 주황 ‘진행 중’ 배지·문구, 일요일·토요일 숫자,
      파란 버튼(내 일정 담기·구독·캘린더에 담기·일정 추가), 지연 칩, 출처, 9곳,
      완료 배지, .rg-tag → ≥4.5:1 (라이트·다크)
   ⑤ [숫자 자간] 사업 현황 달력·사업 단계의 `20 26. 12.`·`20 25~20 27년`·
      `200 7 구역 지정` — v526 자간 교정 규칙을 #scheduleCal·#progress 에도
   ⑥ [시인성·AA·크기] 지도 구역 시트 — 경계 도형·＋ 비교 ≥4.5:1, 변경 지정 10px
   ⑦ [시인성·AA] 내 돈 계산 ‘안전마진·기타’ — 활성 기간 버튼, 시나리오 게이지 눈금
   + 설정 글라스 라벨(9.1~9.6px)·전체 메뉴 긴 이름(9px) → 10px
   ══════════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v528) return;
  window.__sg5v528 = 1;

  var D = document, W = window;

  var CSS = `
/* ══ ① 지도 레이어·필터 시트 — 시인성 AA ═════════════════════════════════════ */
html:root[data-theme="light"] body .um-layer-sec { color: #5F6670 !important; }
html:root[data-theme="light"] body .um-layer-body .um-row-tx i,
html:root[data-theme="light"] body .sg5-core-row .um-row-tx i,
html:root[data-theme="light"] body #umLayerBody .sg5-subhead span,
html:root[data-theme="light"] body .um-layer-src { color: #566170 !important; }
html:root[data-theme="light"] body .um-layer-done { background: #0060DF !important; color: #fff !important; }
html:root[data-theme="light"] body .um-layer-done em { opacity: 1 !important; color: #fff !important; }
html:root[data-theme="light"] body .um-card .um-fsp-h em { color: #0B5FD0 !important; }
html:root[data-theme="light"] body .um-card .um-fsp-row > .um-fsp-l { color: #5C6878 !important; }

html:root[data-theme="dark"] body .um-layer-sec { color: #B4BECB !important; }
html:root[data-theme="dark"] body .um-layer-body .um-row-tx i,
html:root[data-theme="dark"] body .sg5-core-row .um-row-tx i,
html:root[data-theme="dark"] body #umLayerBody .sg5-subhead span,
html:root[data-theme="dark"] body .um-layer-src { color: #A9B4C2 !important; }
html:root[data-theme="dark"] body .um-layer-done { background: #1A66D6 !important; color: #fff !important; }
html:root[data-theme="dark"] body .um-layer-done em { opacity: 1 !important; color: #fff !important; }
html:root[data-theme="dark"] body .um-card .um-fsp-row .um-chip.is-on { background: #1D66CE !important; color: #fff !important; }

/* ══ ② 사업 현황 달력 — 10px 미만 라벨을 9.5px 로, 일정 제목은 2줄 말줄임 (v541) ═══ */
html:root[data-theme] body #scheduleCal .ica-cell {
  padding: 3px 0 4px !important;
  gap: 1.5px !important;
}
html:root[data-theme] body #scheduleCal .ica-cell .lu {
  font-size: 9.5px !important;
  line-height: 1.1 !important;
  margin-top: 0 !important;
  letter-spacing: -.01em !important;
}
html:root[data-theme] body #scheduleCal .ica-lb {
  font-size: 9.5px !important;
  line-height: 1.14 !important;
  padding: 1px 0 !important;
  letter-spacing: -.04em !important;
}
html:root[data-theme] body #scheduleCal .ica-it {
  gap: 2px !important;
}
html:root[data-theme] body #scheduleCal .ica-it b {
  font-size: 9.5px !important;
  line-height: 1.2 !important;
  letter-spacing: -.02em !important;
  -webkit-line-clamp: 2 !important;
}
html:root[data-theme] body #scheduleCal.ica-narrow .ica-cell { padding: 2px 0 3px !important; }
html:root[data-theme] body #scheduleCal.ica-narrow .ica-cell .lu,
html:root[data-theme] body #scheduleCal.ica-narrow .ica-lb { font-size: 9px !important; }
html:root[data-theme] body #scheduleCal.ica-narrow .ica-it b { font-size: 9px !important; -webkit-line-clamp: 2 !important; }

/* 설정 글라스 슬라이더 라벨·전체 메뉴 긴 이름 — 10px 미만 정리 */
html:root[data-theme] body .v237-glass-scale,
html:root[data-theme] body .v237-glass-note,
html:root[data-theme] body .v237-glass-sub { font-size: 10px !important; line-height: 1.45 !important; }
html:root[data-theme] body .an-q-l { font-size: 10px !important; }

/* ══ ③ 사업 현황 — 주황 배지·일요일·파란 버튼 AA ════════════════════════════ */
html:root[data-theme="light"] body #progress .step.current .step-sub { color: #B45309 !important; }
html:root[data-theme] body #progress .step.current .step-badge { background: #B45309 !important; color: #fff !important; }
html:root[data-theme="light"] body #progress .step.done .step-badge { color: #075EB3 !important; }
html:root[data-theme="dark"] body #progress .step.done .step-badge { color: #9CC8FF !important; }

html:root[data-theme="light"] body #scheduleCal .ica-cell:not(.is-out).is-sun .n,
html:root[data-theme="light"] body #scheduleCal .ica-cell:not(.is-out).is-hol .n { color: #D70015 !important; }
html:root[data-theme="light"] body #scheduleCal .ica-cell:not(.is-out).is-sat .n { color: #0A5FD0 !important; }

html:root[data-theme="light"] body #pane-biz .v2-delay-chip { color: #B3261E !important; background: #FBE9EA !important; }

html:root[data-theme] body #pane-biz .v223-btn.pri,
html:root[data-theme] body #pane-biz #sg5FeedBtn { background: #0066E0 !important; color: #fff !important; }
html:root[data-theme="dark"] body #pane-biz .v223-btn.pri,
html:root[data-theme="dark"] body #pane-biz #sg5FeedBtn { background: #1D66CE !important; color: #fff !important; }
html:root[data-theme] body #pane-biz .a246-btn:not(.ghost) { background: #0066E0 !important; color: #fff !important; }
html:root[data-theme="dark"] body #pane-biz .a246-btn:not(.ghost) { background: #1D66CE !important; color: #fff !important; }
html:root[data-theme] body #pane-biz .ica-add { background: #0060DF !important; color: #fff !important; }
html:root[data-theme="dark"] body #pane-biz .ica-add { background: #1D66CE !important; color: #fff !important; }

html:root[data-theme="light"] body #pane-biz .v223-src { color: #4B5563 !important; opacity: 1 !important; }
html:root[data-theme="dark"] body #pane-biz .v223-src { opacity: 1 !important; }
html:root[data-theme="light"] body #scheduleCal .sc-stat.is-supply b { color: #17703F !important; }
html:root[data-theme="light"] body #pane-biz .rg-tag { color: #0A6B4A !important; }
html:root[data-theme="dark"] body #pane-biz .rg-tag { color: #8FE7C0 !important; }

/* ══ ⑤ 사업 현황 숫자 자간 — v526 규칙을 달력·단계·지연 카드에도 ═════════════ */
html:root[data-theme] body #pane-biz #scheduleCal,
html:root[data-theme] body #pane-biz #scheduleCal *,
html:root[data-theme] body #pane-biz #progress,
html:root[data-theme] body #pane-biz #progress *,
html:root[data-theme] body #pane-biz .v2-delay-main,
html:root[data-theme] body #pane-biz .v2-delay-main * {
  letter-spacing: normal !important;
  font-variant-numeric: normal !important;
  /* 이 환경의 가변 글꼴은 weight 400 + text-rendering:optimizeLegibility 에서
     숫자 사이가 벌어진다(20 26. 12.). text-rendering 을 auto 로 되돌리고,
     얇은 본문(400)은 가변 축을 450 으로 살짝 올려 숫자 자간을 정상화한다
     (눈에 띌 정도의 굵기 차이 없음) */
  text-rendering: auto !important;
  font-feature-settings: "kern" 1 !important;
}
html:root[data-theme] body #pane-biz #scheduleCal .ica-hint,
html:root[data-theme] body #pane-biz #scheduleCal .sc-sub,
html:root[data-theme] body #pane-biz #scheduleCal .sc-stat small,
html:root[data-theme] body #pane-biz .v2-delay-sub,
html:root[data-theme] body #pane-biz #progress .ig2-dek,
html:root[data-theme] body #pane-biz #progress .ig3-title {
  font-variation-settings: "wght" 450 !important;
}

/* ══ ⑥ 지도 구역 시트 — 경계 도형·＋ 비교·변경 지정 ═════════════════════════ */
html:root[data-theme="light"] body #jbSheet .jb-bd-t:not(.is-mine) { color: #0B6B62 !important; background: #E2F2F1 !important; }
html:root[data-theme="dark"] body #jbSheet .jb-bd-t:not(.is-mine) { color: #6EE7D8 !important; background: rgba(13,148,136,.24) !important; }
html:root[data-theme="light"] body #jbSheet .jb-deckbar .jb-deck-cmp { color: #175BC6 !important; background: #EDF3FD !important; }
html:root[data-theme] body #jbSheet .jb-tag { font-size: 10px !important; }

/* ══ ⑦ 내 돈 계산 ‘안전마진·기타’ — 활성 기간 버튼·게이지 눈금 ═══════════════ */
html:root[data-theme="light"] body #pane-biz .sm-period-btn.is-active {
  background: #0369A1 !important; border-color: #0369A1 !important; color: #fff !important;
}
html:root[data-theme] body #pane-biz .ig2-safe .ig2-scn-it em { opacity: 1 !important; }
html:root[data-theme="light"] body #pane-biz .ig2-safe .ig2-scn-it em { color: #4B5563 !important; }
html:root[data-theme="dark"] body #pane-biz .ig2-safe .ig2-scn-it em { color: #B4BECB !important; }

/* ══ + v527 학군 리포트 세그먼트 탭 — 비활성 라벨 AA (3.99 → 6.4:1) ═══════════ */
html:root[data-theme="light"] body #schoolLife .sl-tab:not(.is-on) { color: #4B5563 !important; }
`;

  function injectCss() {
    var el = D.getElementById('sg5V528Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V528Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== 'v528') {
      el.textContent = CSS;
      el.setAttribute('data-v', 'v528');
    }
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', injectCss);
  else injectCss();
  setTimeout(injectCss, 300);
})();
