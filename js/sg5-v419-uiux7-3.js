/* ============================================================================
   v419 · UI/UX 7대 고도화 1차 배치 (후보 1·2·3 — PDF 리더 44px·탭바 가림 해소 ·
   시트·모달 잔여 44px · 자주 쓰는 메뉴 편집 배지 44px + 홈 힌트)

   ─ 후보 1 ★최우선) 자료실 PDF 리더(`#sg5PdfReader`, z 4800)가 열리면 하단 플로팅 탭바
     (`.rv-tabbar`, z 9000)가 그 위에 남아 하단 도구 6개(`#v215PrPrev/Page/Next/Out/In/Save`)를
     100% 덮었다. 리더는 열 때 `body.sg5v215-lock`을 붙이고 닫을 때 떼므로, 그 동안 탭바와
     맨 위로 버튼을 감춘다. 상단 `#v215PrClose`·`#v215PrExt`와 하단 6개 조작을 44px 이상으로.
   ─ 후보 2) 목차 시트 ✕ · 알림 시트 ✕·스위치 · 설정 뒤로·글자 크기 알약·유리 농도 ·
     로그인 탭·입력칸·SNS 버튼 · 소통 칩 가로/세로 · 실거래 구·군·검색 · 출석 달력 셀 ·
     `#fpManReset`·`직접 입력하기` · `#smPremSlider` 의 터치 영역을 44px 이상으로.
   ─ 후보 3) 자주 쓰는 메뉴 편집 모달의 −/+ 배지(20×20 ×55)를 28px + 44px 히트로,
     닫기 ✕·초기화 버튼도 44px. 홈 `#anQuick` 머리글에 `꾹 눌러 편집` 한 줄 힌트를 붙인다.

   · 기존 기능·버튼·문구·데이터는 지우지 않는다. 크기·자리·안내만 다듬는다.
   · 후보 6(뉴스 우선순위 정렬)은 index.html 의 renderNewspaperScrap 안에서 처리한다.
   · 비상 스위치 ?nov419=1 — 이 모듈만 끈다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v419) return;
  window.__sg5v419 = 1;
  try { if (/[?&]nov419=1/.test(location.search)) { window.__sg5v419off = 1; return; } } catch (e) {}

  var D = document, W = window;
  function $(id) { return D.getElementById(id); }
  function safe(tag, fn) {
    try { return fn(); } catch (e) { if (W.console && console.warn) console.warn('[v419] ' + tag, e && e.message); }
  }

  var CSS = `
/* ══ 후보 1. PDF 리더 — 탭바 가림 해소 + 도구 44px ═══════════════════════════ */
/* 리더·사진 보기가 열려 있는 동안(body.sg5v215-lock) 하단 탭바와 ↑ 버튼을 감춘다.
   z-index 9000 탭바가 리더(z 4800) 위를 덮던 문제를 없앤다. 닫으면 그대로 돌아온다. */
html:root body.sg5v215-lock .rv-tabbar,
html:root body.sg5v215-lock .to-top {
  display: none !important;
  opacity: 0 !important;
  visibility: hidden !important;
  pointer-events: none !important;
}
html:root body #v215PrClose {
  min-height: 44px !important; min-width: 44px; padding: 0 14px !important;
  display: inline-flex !important; align-items: center !important; justify-content: center !important;
  font-size: .72rem !important;
}
html:root body #v215PrExt {
  width: 44px !important; height: 44px !important;
  min-width: 44px !important; min-height: 44px !important;
}
/* 하단 도구줄 — 6개 조작 모두 44px, 360 폭에서도 한 줄(넘치면 안전하게 두 줄) */
html:root body .v215pr-bar {
  gap: 3px !important;
  padding: 4px 5px !important;
  max-width: calc(100vw - 8px) !important;
  flex-wrap: wrap; justify-content: center; row-gap: 4px;
}
html:root body .v215pr-bar button {
  min-width: 44px !important; height: 44px !important;
  min-height: 44px !important; padding: 0 9px !important;
}
html:root body .v215pr-pg { padding: 0 !important; gap: 2px !important; }
html:root body .v215pr-pg input {
  width: 44px !important; height: 44px !important;
  min-width: 44px !important; min-height: 44px !important;
}
html:root body .v215pr-bar #v215PrSave { min-height: 44px !important; height: 44px !important; }

/* ══ 후보 2. 시트·모달 잔여 44px ══════════════════════════════════════════════ */
/* 목차 시트 ✕ (.a246-sheet-x, 32px) — 보이는 원은 그대로, 히트만 44px */
html:root body .a246-sheet-x { position: relative !important; }
html:root body .a246-sheet-x::after {
  content: "" !important; position: absolute !important;
  left: 50% !important; top: 50% !important;
  width: 44px !important; height: 44px !important;
  margin: -22px 0 0 -22px !important;
  border-radius: 999px; background: transparent !important;
  pointer-events: auto;
}
/* 알림 시트 ✕ (30px) — 히트 44px */
html:root body .v200-noti-x { position: absolute !important; }
html:root body .v200-noti-x::after {
  content: "" !important; position: absolute !important;
  left: 50% !important; top: 50% !important;
  width: 44px !important; height: 44px !important;
  margin: -22px 0 0 -22px !important;
  border-radius: 12px; background: transparent !important;
  pointer-events: auto;
}
/* 알림 시트 브라우저 알림 스위치 (44×26) — 위아래로 9px씩 넓힌 44px 히트 */
html:root body #v200NotiSwitch { position: relative; }
html:root body #v200NotiSwitch::before {
  content: "" !important; position: absolute !important;
  left: 0 !important; top: 50% !important;
  width: 44px !important; height: 44px !important;
  margin-top: -22px !important;
  border-radius: 999px; background: transparent !important;
  pointer-events: auto;
}
/* 설정 뒤로 (32px) — 보이는 원부터 44px로 키우고 히트도 44px(왼쪽 끝에 붙어도 화면 밖으로 밀리지 않게) */
html:root body #sg5SettingsBackdrop #sg5SetCloseBtn.sg5-set-back {
  position: relative !important; overflow: visible !important;
  width: 44px !important; height: 44px !important;
  min-width: 44px !important; min-height: 44px !important;
}
html:root body #sg5SettingsBackdrop #sg5SetCloseBtn.sg5-set-back::after {
  content: "" !important; position: absolute !important;
  left: 50% !important; top: 50% !important;
  width: 44px !important; height: 44px !important;
  margin: -22px 0 0 -22px !important;
  border-radius: 999px !important; background: transparent !important;
  transform: none !important; pointer-events: auto;
}
/* 설정 글자 크기 알약 3개 (40×24 / 59×24) — 보이는 크기부터 44px */
html:root body #sg5SettingsBackdrop .sg5-set-fs-pills { padding: 2px !important; }
html:root body #sg5SettingsBackdrop .sg5-set-fs-pill {
  min-height: 44px !important; min-width: 44px !important;
  height: 44px !important; padding: 0 12px !important;
  box-sizing: border-box !important;
  display: inline-flex !important; align-items: center !important; justify-content: center !important;
}
/* 설정 유리 농도 슬라이더 (129×30) */
html:root body #v237GlassRange {
  height: 44px !important; min-height: 44px !important;
  box-sizing: border-box !important;
}
/* 로그인/회원가입 탭 (36) · 입력칸 (42) · 간편로그인 (42) */
html:root body .sg5-auth-backdrop .sg5-auth-tab {
  height: 44px !important; min-height: 44px !important;
  display: inline-flex !important; align-items: center !important; justify-content: center !important;
}
html:root body .sg5-auth-backdrop .sg5-auth-field input {
  height: 44px !important; min-height: 44px !important;
  box-sizing: border-box !important;
}
html:root body .sg5-auth-backdrop .sg5-sns-btn {
  height: 44px !important; min-height: 44px !important;
}
/* 소통 서브탭 칩 (높이 36, 일부 폭 30.7~35.5) — 폭도 44px 이상 보장 */
html:root body .sg5-uni .sg5-uni-t {
  min-width: 44px !important;
  box-sizing: border-box !important;
  display: inline-flex !important; align-items: center !important; justify-content: center !important;
}
html:root body .sg5-uni-t.sg5-h44::after {
  left: 50% !important; width: max(100%, 44px) !important;
  transform: translate(-50%, -50%) !important;
  height: max(100%, 44px) !important;
}
/* 실거래 구·군 select (36) · 단지명 검색 (38) */
html:root body #asilGugun {
  height: 44px !important; min-height: 44px !important;
  padding-top: 0 !important; padding-bottom: 0 !important;
  box-sizing: border-box !important;
}
html:root body #asilSearch {
  height: 44px !important; min-height: 44px !important;
  box-sizing: border-box !important;
}
/* 출석 달력 셀 (40×56) — 셀 크기는 유지, 누를 수 있는 면만 44px */
html:root body .att-grid .att-day.has { position: relative !important; overflow: visible !important; }
html:root body .att-grid .att-day.has::after {
  content: "" !important; position: absolute !important;
  left: 50% !important; top: 50% !important;
  width: 44px !important; height: max(100%, 44px) !important;
  transform: translate(-50%, -50%) !important;
  border: 0 !important; box-shadow: none !important;
  border-radius: 12px !important; background: transparent !important;
  pointer-events: auto;
}
/* 이주비 시뮬레이터 — 계산기 값으로 되돌리기(31) · 직접 입력하기(35) */
html:root body .fp-manual .fp-mini {
  min-height: 46px !important;
  display: inline-flex !important; align-items: center !important; justify-content: center !important;
  box-sizing: border-box !important;
}
html:root body .fp-manual > summary {
  min-height: 46px !important;
  display: flex !important; align-items: center !important; gap: 4px;
  padding-top: 0 !important; padding-bottom: 0 !important;
  box-sizing: border-box !important;
}
/* 계산기 안전마진 프리미엄 슬라이더 (290×30) */
html:root body #smPremSlider {
  height: 48px !important; min-height: 48px !important;
}

/* ══ 후보 3. 자주 쓰는 메뉴 편집 — 배지·닫기·초기화 44px + 홈 힌트 ═══════════ */
html:root body #sg5QuickEditModal .sg5-qe-badge {
  width: 28px !important; height: 28px !important;
  position: absolute !important;
}
html:root body #sg5QuickEditModal .sg5-qe-badge::after {
  content: "" !important; position: absolute !important;
  left: 50% !important; top: 50% !important;
  width: 44px !important; height: 44px !important;
  margin: -22px 0 0 -22px !important;
  border-radius: 999px; background: transparent !important;
  pointer-events: auto;
}
html:root body #sg5QeClose {
  width: 44px !important; height: 44px !important;
  min-width: 44px !important; min-height: 44px !important;
  display: grid !important; place-items: center !important;
  font-size: 1.7rem !important;
}
html:root body #sg5QeReset {
  min-height: 44px !important;
  display: inline-flex !important; align-items: center !important; justify-content: center !important;
  padding: 0 10px !important;
  box-sizing: border-box !important;
}
/* 홈 "자주 쓰는 메뉴" 머리글 — 아이콘을 꾹 누르면 편집된다는 한 줄 힌트 */
html:root body #anQuick .an-quick-head-l { flex-wrap: wrap; row-gap: 0; }
html:root body #anQuick .sg5-quick-hint {
  flex: 1 0 100%;
  margin-top: 1px;
  font-size: .66rem; font-weight: 600; letter-spacing: -.02em; line-height: 1.3;
  color: var(--an-muted, #8b95a1);
  white-space: nowrap;
}
:root[data-theme="dark"] body #anQuick .sg5-quick-hint { color: var(--an-muted, #9aa3b2); }
`;

  function injectCss() {
    if ($('sg5V419Css')) return;
    var s = D.createElement('style');
    s.id = 'sg5V419Css';
    s.textContent = CSS;
    (D.head || D.documentElement).appendChild(s);
  }
  injectCss();

  /* 홈 자주 쓰는 메뉴 머리글 힌트 한 조각 */
  function addHint() {
    var head = D.querySelector('#anQuick .an-quick-head-l');
    if (!head || $('sg5QuickHint')) return;
    var s = D.createElement('span');
    s.id = 'sg5QuickHint';
    s.className = 'sg5-quick-hint';
    s.textContent = '아이콘 꾹 눌러 편집';
    head.appendChild(s);
  }

  function pass() {
    injectCss();
    safe('hint', addHint);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', pass);
  else pass();
  [260, 900, 1800, 3200, 5200, 8000, 12000, 18000].forEach(function (ms) { setTimeout(pass, ms); });

  var tries = 0;
  var iv = setInterval(function () {
    pass();
    if (++tries > 26) clearInterval(iv);
  }, 800);

  /* 테스트·디버그용 */
  W.SG5V419 = { pass: pass, addHint: addHint };
})();
