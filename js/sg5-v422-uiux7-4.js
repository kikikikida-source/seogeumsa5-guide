/* ============================================================================
   v422 · UI/UX 7대 고도화 2차 배치 — 후보 4·5 (라이트·다크 AA 대비 상향)
   ───────────────────────────────────────────────────────────────────────────
   진단: verify-uiux-audit-v8/report.md §3 후보 4·5 (v418 라이브 실측)
   · 후보 4 — 라이트 잔여 AA 6종(계산기 안전마진 2 · 분양 분석 4) + 다크 1종
   · 후보 5 — 설정 모달 보조문구(라이트 31곳 2.30~2.56) · 다크 글자 크기 알약 2.07
              · 네이버 버튼 2.25 · 다크 '아이디로 로그인' 3.65
   원칙: 글자색만 진하게/밝게 조정한다. 배치·크기·문구·데이터·기능은 그대로.
        색은 WCAG AA(작은 글씨 4.5:1)를 넘도록 계산해 고른 값(여유 5% 이상).
   비상 스위치 ?nov422=1 — 이 모듈만 끈다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v422) return;
  window.__sg5v422 = 1;
  try { if (/[?&]nov422=1/.test(location.search)) { window.__sg5v422off = 1; return; } } catch (e) {}

  var D = document;
  function $(id) { return D.getElementById(id); }

  var CSS = `
/* ══ 후보 4. 라이트 잔여 AA — 계산기 안전마진 · 분양 분석 인포그래픽 ══════════ */
/* "+3억 2,122만원" #248A3D/흰 4.40 → #1E7A36 5.40 */
:root[data-theme="light"] .ig2-safe-top b { color: #1E7A36 !important; }
:root[data-theme="light"] .ig2-safe-top b.neg { color: #C0271E !important; }
/* 시나리오 카드 '중립 현재' 값 #0A84FF/#E7F3FF 3.24 → #0B5FBD 5.51 */
:root[data-theme="light"] .ig2-scn-it.on b { color: #0B5FBD !important; }
:root[data-theme="light"] .ig2-gauge-axis span.b2 { color: #0B5FBD !important; }
/* 같은 카드의 보조 회색(#8A8A8E 3.06~3.44) → #5E6877 5.0 안팎 */
:root[data-theme="light"] .ig2-scn .ig2-scn-it span,
:root[data-theme="light"] .ig2-scn .ig2-scn-it em { color: #5E6877 !important; }
:root[data-theme="light"] .ig2-note { color: #5E6877 !important; }
:root[data-theme="light"] .ig2-gauge-axis span:not(.b2) { color: #5E6877 !important; }

/* 분양 분석 — 잔금/중도금/분양가 강조 주황 #E1631A 3.15~3.17 → #B5480F 4.85~4.89 */
:root[data-theme="light"] #sg5PresaleAnalysis .pv-pay.bal .pv-pay-v,
:root[data-theme="light"] #sg5PresaleAnalysis .pv-pr.is-key .pv-pr-v { color: #B5480F !important; }
/* "30 분양 예정" 숫자 #B45309/#F0F0F1 4.41 → #8A5A00 5.20 */
:root[data-theme="light"] #sg5PreSaleSum > span.is-plan b { color: #8A5A00 !important; }
/* "9 진행 중" #D93025/#F0F0F1 4.19 → #C0271E 5.19 */
:root[data-theme="light"] #sg5PreSaleSum > span.is-live b { color: #C0271E !important; }
/* 구역 칩 켜짐 "서금사6" #1D6CE0/#E6EFFD 4.24 → #1859BE 5.65 */
:root[data-theme="light"] .zc-chips button.on { color: #1859BE !important; }

/* ── 다크 1종 — '#bigdata 연도별 수치 표로 보기' #0A84FF/#1B2129 4.44 → #6FB3FF 7.38 */
:root[data-theme="dark"] #bigdata .sg5-bd-details > summary { color: #6FB3FF !important; }
:root[data-theme="dark"] #sg5PreSaleSum > span.is-plan b { color: #FBBF24 !important; }
:root[data-theme="dark"] #sg5PreSaleSum > span.is-live b { color: #FF8A80 !important; }

/* ══ 후보 5. 설정 · 로그인 모달 대비 ═════════════════════════════════════════ */
/* 라이트 설정 보조문구 31곳 #94A3B8 2.30~2.56 → #5E6877 5.06~5.64 */
:root[data-theme="light"] .sg5-set-sub,
:root[data-theme="light"] .sg5-set-row-sub,
:root[data-theme="light"] .v260-lock-sub { color: #5E6877 !important; }
/* 꺾쇠(›)는 장식이지만 17px 글자로도 3:1 미만(2.30)이라 아이콘 회색으로 맞춘다 */
:root[data-theme="light"] .sg5-set-chev { color: #64748B !important; }

/* 다크 글자 크기 알약 — 비활성 '크게/아주크게' #4E5968/#28282B 2.07 → #9AA3B2 5.78 */
:root[data-theme="dark"] .sg5-set-fs-pills .sg5-set-fs-pill { color: #9AA3B2 !important; }
:root[data-theme="dark"] .sg5-set-fs-pills .sg5-set-fs-pill.is-on { color: #FFFFFF !important; }
:root[data-theme="light"] .sg5-set-fs-pills .sg5-set-fs-pill { color: #4E5968 !important; }
:root[data-theme="light"] .sg5-set-fs-pills .sg5-set-fs-pill.is-on { color: #0B1B33 !important; }

/* 네이버 버튼 — 흰 글자/#03C75A 2.25 → 진한 초록 글자 6.07 (브랜드 초록 배경 유지) */
.sg5-auth-backdrop .sg5-sns-naver,
.sg5-sns-btn.sg5-sns-naver { color: #06351F !important; font-weight: 900 !important; }

/* 다크 '아이디로 로그인' — 흰 글자/#0A84FF 3.65 → #0B6BCB 5.28 (라이트는 #0066CC 그대로) */
:root[data-theme="dark"] .sg5-auth-backdrop .sg5-auth-submit { background: #0B6BCB !important; }
`;

  function injectCss() {
    if ($('sg5V422Css')) return;
    var s = D.createElement('style');
    s.id = 'sg5V422Css';
    s.textContent = CSS;
    (D.head || D.documentElement).appendChild(s);
  }

  function pass() { injectCss(); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', pass);
  else pass();
  [300, 1200, 3000].forEach(function (ms) { setTimeout(pass, ms); });

  window.SG5V422 = { pass: pass };
})();
