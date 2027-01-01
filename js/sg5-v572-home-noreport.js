/* ============================================================================
   v572 · 홈 「내 리포트」 섹션 제거 (2027-01-01 사용자 요청 "이것도 빼도 되겠네")
   ────────────────────────────────────────────────────────────────────────────
   첨부 캡처: 4×2 퀵 메뉴(`전체 메뉴 80개 ›`) 바로 아래 「내 리포트」 섹션
   (타이틀 `내 리포트` · `전체 ›` · `이사회 예정 D-6` 카드 · `진행 중 4/8` 카드)에
   빨간 동그라미.
   → 홈에서는 이 섹션을 보이지 않게 하고, 바로 아래 「오늘의 신문」(#v545SecNews)이
     4×2 퀵 메뉴(`전체 메뉴 80개 ›`) 바로 아래로 다른 홈 카드와 같은 10px 간격으로
     이어지게 한다.

   ─ 원칙 ─────────────────────────────────────────────────────────────────────
     · DOM·데이터·기능은 지우지 않는다 — CSS 로 홈 표시만 숨긴다.
       #v545SecMy 안의 #sg5TopSchedule(두 카드) · #myReport(내 집 리포트) ·
       #v545MySlot(내 집 리포트 시트)은 그대로 두어 v559 시트(전체 메뉴 › 내 집
       리포트, sg5JumpTo('myReport')), v570 의 8칸 진행 바(reportPaint), v558 의
       fixMyReport() 가 하는 일이 그대로 동작한다.
     · v570 코랄 히어로·8단계 스텝퍼 · 4×2 퀵 메뉴 캐러셀(11페이지) · v571 오늘의
       신문 인라인 더보기 · 날씨 이모지 · 신고가 · 카토그램 · 4컷 만화는 손대지 않는다.
     · 여백 — #v545SecMy 의 margin(13px 0 10px)을 0 으로, 헤더(.v545-plain-h)와
       일정 슬롯(#v545SchedSlot)을 display:none 으로 해 높이 0 인 래퍼만 남긴다.
       #sg5HomeTop 의 아래 여백 10px 이 그대로 「오늘의 신문」 카드 윗길이가 되어
       다른 홈 카드 사이 간격(10px)과 같아진다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5V572) return;
  window.__sg5V572 = 1;

  var D = document, W = window;
  function $(id) { return D.getElementById(id); }

  var CSS = `
/* ① 내 리포트 래퍼 — 높이 0 · 여백 없음 (시트 #v545MySlot 은 fixed 라 그대로 뜬다) */
html:root[data-theme] body #pane-home #v545SecMy{margin:0 !important;padding:0 !important;border:0 !important;background:transparent !important;box-shadow:none !important;}
/* ② 헤더(타이틀 내 리포트 · 전체 ›) 숨김 */
html:root[data-theme] body #pane-home #v545SecMy > .v545-plain-h{display:none !important;}
/* ③ 2카드(이사회 예정 D-6 · 진행 중 4/8) 슬롯 숨김 — DOM·v570 진행 바는 그대로 */
html:root[data-theme] body #pane-home #v545SecMy > #v545SchedSlot{display:none !important;}
`;

  function injectCss() {
    if ($('sg5V572Css')) return;
    var st = D.createElement('style');
    st.id = 'sg5V572Css';
    st.textContent = CSS;
    (D.head || D.documentElement).appendChild(st);
  }

  function tick() {
    try { injectCss(); } catch (e) {}
  }

  function start() {
    tick();
    [0, 80, 220, 500, 1000, 1800, 2800, 4200, 6200, 8800].forEach(function (ms) { setTimeout(tick, ms); });
    D.addEventListener('visibilitychange', function () { if (!D.hidden) tick(); });
    W.sg5V572 = { version: 'v572', tick: tick };
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
})();
