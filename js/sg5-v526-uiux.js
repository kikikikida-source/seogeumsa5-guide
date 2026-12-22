/* ══════════════════════════════════════════════════════════════════════════════
   v526 · 정보소통공간 2차 7대 UI·UX 고도화 (2026-12-22) — 감사 v525 후보 7가지 전체

   ① [정보 구조·동선] 홈 첫 화면(390×844)에서 ‘오늘의 신문’ 기사 노출
      → MY 통합 재무 리포트(.myr) 카드의 상하 패딩·간격·줄간격을 슬림하게.
        모든 기능·버튼(내 조건 입력·카톡으로 공유·①~⑤ 지표 타일)은 그대로 둔다.
      → D-day / 진행 카드(.sg5sc)도 살짝 슬림하게.
   ② [어포던스·터치 44px] 홈 ‘내 통지서, 잘 받고 있나요?’ 3지선다 버튼 9개
      → #sg5MailCheck .v243-q-o button[data-mq] min-height 44px.
   ③ [레이아웃·버그] 자료실 팩트체크 카드 ‘더보기 ▾’ 캐럿 분리
      → .ios-desc-more.sg5-hit::after 가 .sg5-hit::after(44×44)의 height/width/
        position 을 물려받지 않게 원래 제자리(static·auto)로 되돌린다.
   ④ [시인성·가독성] 지도 구역 시트
      → 단계 축 SVG 라벨 6.2px → 9.5px + 연도 분리(index.html phaseStrip)
      → 대지 평당가·거래량 추이 축 라벨 6~7px → 8.6~9.5px, ‘0만’ 중복 라벨 제거(index.html rvTrend)
      → 표·차트 숫자의 소수 자간(-0.2475px)·tnum 자간 벌어짐 교정(이 파일 CSS)
   ⑤ [시인성·AA] 다크 홈 ‘4/8’의 /8(3.42:1) → 7.5:1, 라이트 자료실 ‘12.31 검토 예정’
      (4.25:1) → 6.6:1, ‘통지’ 배지 여유 보정.
   ⑥ [사용성·iOS] 입력창 글자 16px 통일 — iPhone Safari 포커스 자동 확대 방지.
   ⑦ [정보 구조] ‘자유 공간’ 안내 카드(.rv-free)는 사랑방 탭에서만 노출.
   ══════════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v526) return;
  window.__sg5v526 = 1;

  var D = document, W = window;

  var CSS = `
/* ══ ① 홈 첫 화면 — MY 재무 리포트 슬림화 (기능·버튼·수치 그대로) ═══════════════ */
html:root[data-theme] body #myReport.myr {
  padding: 9px 12px 8px !important;
  border-radius: 18px !important;
}
html:root[data-theme] body #myReport .myr-top { gap: 6px !important; }
html:root[data-theme] body #myReport .myr-top-l { line-height: 1.2 !important; }
html:root[data-theme] body #myReport .myr-k { display: flex !important; }
html:root[data-theme] body #myReport .myr-title {
  margin-top: 1px !important;
  font-size: 1rem !important;
  line-height: 1.2 !important;
}
html:root[data-theme] body #myReport .myr-sub {
  margin-top: 1px !important;
  line-height: 1.3 !important;
}
html:root[data-theme] body #myReport .myr-hero {
  margin-top: 6px !important;
  padding: 7px 32px 7px 12px !important;
  border-radius: 14px !important;
}
html:root[data-theme] body #myReport .myr-hero-v {
  font-size: 1.44rem !important;
  line-height: 1.12 !important;
}
html:root[data-theme] body #myReport .myr-hero-s {
  margin-top: 1px !important;
  line-height: 1.3 !important;
}
html:root[data-theme] body #myReport .myr-grid {
  gap: 6px !important;
  margin-top: 6px !important;
}
html:root[data-theme] body #myReport .myr-t {
  gap: 0 !important;
  padding: 6px 10px 5px !important;
  border-radius: 12px !important;
}
html:root[data-theme] body #myReport .myr-t-k { line-height: 1.2 !important; }
html:root[data-theme] body #myReport .myr-t-v {
  font-size: .9rem !important;
  line-height: 1.15 !important;
}
html:root[data-theme] body #myReport .myr-t-s { line-height: 1.22 !important; }
html:root[data-theme] body #myReport .myr-editrow { margin-top: 6px !important; }
html:root[data-theme] body #myReport .myr-editbtn { padding: 6px 12px !important; }
html:root[data-theme] body #myReport .myr-foot {
  margin-top: 5px !important;
  line-height: 1.28 !important;
}
html:root[data-theme] body #myReport .myr-share { margin-top: 5px !important; }
html:root[data-theme] body #myReport .myr-kbtn {
  min-height: 44px !important;
  padding: 9px 14px !important;
}

/* D-day · 진행 2칸 카드 — 살짝 슬림 (터치 높이 44px 이상 유지) */
html:root[data-theme] body .sg5sc { gap: 7px !important; }
html:root[data-theme] body .sg5sc-t {
  gap: 0 !important;
  padding: 6px 10px 6px !important;
  border-radius: 14px !important;
}
html:root[data-theme] body .sg5sc-pill { padding: 1px 7px !important; }
html:root[data-theme] body .sg5sc-d {
  font-size: 1.16rem !important;
  line-height: 1.05 !important;
}
html:root[data-theme] body .sg5sc-l { line-height: 1.25 !important; }

/* 오늘의 신문 섹션 — 위 여백만 살짝 */
html:root[data-theme] body .sg5np { padding-top: 6px !important; }

/* 좁은 화면(360~389px) — 같은 비율로 한 단계 더 슬림하게.
   360×800에서도 ‘오늘의 신문’ 첫 기사 제목 1줄이 하단 탭바 위로 보이게. */
@media (max-width: 389px) {
  html:root[data-theme] body #myReport.myr { padding: 8px 12px 7px !important; }
  html:root[data-theme] body #myReport .myr-sub { line-height: 1.15 !important; }
  html:root[data-theme] body #myReport .myr-t { padding: 5px 8px 4px !important; }
  html:root[data-theme] body #myReport .myr-hero { padding: 6px 32px 6px 12px !important; }
  html:root[data-theme] body #myReport .myr-foot { line-height: 1.2 !important; }
  html:root[data-theme] body #myReport .myr-title { line-height: 1.12 !important; }
  html:root[data-theme] body #myReport .myr-hero-v { font-size: 1.38rem !important; }
  html:root[data-theme] body .sg5np { padding-top: 5px !important; }
  html:root[data-theme] body .sg5sc-t { padding: 5px 10px !important; }
}

/* ══ ② 홈 ‘내 통지서, 잘 받고 있나요?’ 3지선다 버튼 9개 — 터치 44px ═════════════ */
html:root[data-theme] body #sg5MailCheck .v243-q-o { gap: 6px !important; }
html:root[data-theme] body #sg5MailCheck .v243-q-o button[data-mq] {
  min-height: 44px !important;
  height: auto !important;
  padding: 8px 6px !important;
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  line-height: 1.25 !important;
  box-sizing: border-box !important;
}

/* ══ ③ 자료실 ‘더보기 ▾’ 캐럿 — .sg5-hit::after(44×44)와 분리해 제자리에 ═══════ */
html:root[data-theme] body .ios-desc-more.sg5-hit::after {
  position: static !important;
  left: auto !important;
  top: auto !important;
  width: auto !important;
  height: auto !important;
  transform: none !important;
  border-radius: 0 !important;
  line-height: 1 !important;
  content: "▾" !important;
  font-size: 11px !important;
}
html:root[data-theme] body .ios-desc-more.sg5-hit[aria-expanded="true"]::after {
  content: "▴" !important;
  transform: none !important;
}

/* ══ ④ 구역 시트 — 표·차트 숫자 자간(-0.2475px)·tnum 벌어짐 교정 ═══════════════ */
html:root[data-theme] body #jbSheet .jb-rvt,
html:root[data-theme] body #jbSheet .jb-rvt th,
html:root[data-theme] body #jbSheet .jb-rvt td,
html:root[data-theme] body #jbSheet .jb-rvt b,
html:root[data-theme] body #jbSheet .jb-rvt em,
html:root[data-theme] body #jbSheet .jb-card b,
html:root[data-theme] body #jbSheet .jb-card p,
html:root[data-theme] body #jbSheet .jb-card svg text {
  letter-spacing: 0 !important;
  font-variant-numeric: normal !important;
  font-feature-settings: "kern" 1 !important;
}

/* 자료실 본문 숫자(‘20 26년’처럼 벌어짐) — 소수 자간·tnum 분리 결함 교정 */
html:root[data-theme] body #pane-docs b,
html:root[data-theme] body #pane-docs .arc-desc,
html:root[data-theme] body #pane-docs .arc-title,
html:root[data-theme] body #pane-docs .post-body,
html:root[data-theme] body #pane-docs .post-body *,
html:root[data-theme] body #pane-docs .dtl-t,
html:root[data-theme] body #pane-docs .dtl-date,
html:root[data-theme] body #pane-docs .dtl-cf,
html:root[data-theme] body #pane-docs .dtl-foot,
html:root[data-theme] body #pane-docs .dtl-kv b,
html:root[data-theme] body #pane-docs .dtl-ba-r b,
html:root[data-theme] body #pane-docs .v185-dt-n {
  letter-spacing: 0 !important;
  font-variant-numeric: normal !important;
  font-feature-settings: "kern" 1 !important;
}

/* ══ ⑤ AA 대비 상향 ═══════════════════════════════════════════════════════════ */
/* 다크 홈 ‘진행 중 4/8’의 /8 — 3.42:1 → 7.52:1 */
html:root[data-theme="dark"] body .sg5sc-d i { color: #A9B4C2 !important; }
/* 라이트 자료실 ‘12.31 검토 예정’ — 4.25:1 → 6.66:1 (opacity 0.9 제거) */
html:root[data-theme="light"] body .dtl-dday em,
html:root[data-theme="light"] body #dtlDday em.sg5-min11 {
  color: #4B5563 !important;
  opacity: 1 !important;
}
/* 라이트 고시 타임라인 ‘통지·고시 완료’ 배지 — 4.50 경계 → 7.19:1 */
html:root[data-theme="light"] body .dtl-badge.b-done {
  color: #0F5E2C !important;
  opacity: 1 !important;
}

/* ══ ⑥ 입력창 16px 통일 — iPhone Safari 포커스 자동 확대 방지 ═════════════════ */
html:root[data-theme] body input:not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="color"]),
html:root[data-theme] body textarea,
html:root[data-theme] body select {
  font-size: 16px !important;
}
/* 이미 16px 이상이던 입력은 그 크기 유지 */
html:root[data-theme] body #assetInput { font-size: 16.5px !important; }
html:root[data-theme] body #myeBirth { font-size: 22.44px !important; }
/* 사주(운세)의 태어난 시·분 선택 — v304 15px !important 규칙 상위 셀렉터로 덮어쓴다 */
html:root[data-theme] body #fortune .ft1-selwrap select { font-size: 16px !important; }

/* ══ ⑦ ‘자유 공간’ 안내 카드 — 사랑방 탭에서만 ══════════════════════════════════ */
html:root[data-theme] body #pane-lounge .rv-free {
  display: flex !important;
}
html:root[data-theme] body[data-rv-tab="lounge"][data-sg5sub]:not([data-sg5sub="lng-sarang"]) #pane-lounge .rv-free {
  display: none !important;
}
`;

  function injectCss() {
    var el = D.getElementById('sg5V526Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V526Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== 'v526') {
      el.textContent = CSS;
      el.setAttribute('data-v', 'v526');
    }
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', injectCss);
  else injectCss();
  setTimeout(injectCss, 300);
})();
