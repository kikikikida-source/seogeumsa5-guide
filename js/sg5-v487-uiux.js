/* ══════════════════════════════════════════════════════════════════════════
   v487 · UI/UX 7대 고도화 (v485.1 전수 점검에서 고른 7가지 중 표시·타깃 부분)

   ③ 다크 선택 평형 카드 `＋ 비교` 알약 — 흰 배경 + 진한 파랑(#0A63C4, 5.8:1).
     (v478 이 다크에서 연파랑 #9CC8FF 를 inline !important 로 넣어 1.73:1 이 됐다.
      색 결정은 v478 fixAA 도 함께 고쳤고, 여기서는 배경·테두리를 확정한다.)
   ④ 설정 뒤로 원형 버튼 좌측 여백 12px + 시트 닫기 ✕ 규격 통일
     (알림 .v200-noti-x · 목차 .a246-sheet-x · 지도 레이어 .um-layer-x —
      보이는 원 36px · 우측 여백 16px · 44px 히트).
   ⑥ 44px 미달 터치 타깃 —
     · FAQ '열람·복사 청구' 도구 `.v185-btn.sm`(복사·PDF·인쇄·카톡 카드·
       청구 문구 만들기·표시 초기화·전체 선택·선택 해제) → min-height 44
     · `.v260-act` → min-height 44
     · 본문 용어 칩 `.v185-term` → 인라인 패딩 + 밑줄은 text-decoration 으로
     · 시세 수요·입주 2분할 탭 `.bd-tab` → 44px
   ⑦ 수요·입주 막대차트 —
     · `.bd-chart-wrap` 아래 여백 12px → `0%` 눈금이 잘리지 않는다
     · 눈금 `0` → `0%`
     · 100% 기준선이 지나가는 `100%` 눈금·`69%` 막대 라벨에 바탕 pill → 글자 관통 제거

   ① 모션 재깜빡임은 js/sg5-v265-motion.js, ② 지도 레이어 고아 상태는 index.html,
   ⑤ 검색 직행은 js/sg5-v462-search-go.js 에서 각각 고쳤다.
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v487) return;
  window.__sg5v487 = 1;

  var D = document, W = window;

  var CSS = [
    /* ── ③ 다크 선택 카드 ＋ 비교 알약 ─────────────────────────────── */
    'html:root[data-theme="dark"] body .type-tab.active .sg5-cmp-add,',
    'html:root[data-theme="dark"] body .type-tab.is-on .sg5-cmp-add {',
    '  background: #FFFFFF !important; color: #0A63C4 !important; border-color: transparent !important;',
    '}',

    /* ── ④ 설정 뒤로 버튼 좌측 여백 ───────────────────────────────── */
    'html:root body #sg5SettingsBackdrop .sg5-set-top { padding-left: 12px !important; padding-right: 12px !important; }',
    'html:root body #sg5SettingsBackdrop #sg5SetCloseBtn.sg5-set-back { margin-left: 0 !important; }',

    /* ── ④ 시트 닫기 ✕ 규격 통일 (36px 원형 · 우측 16px · 44px 히트) ── */
    'html:root body .v200-modal .v200-noti-top { padding-right: 40px !important; }',
    'html:root body .v200-modal .v200-noti-x {',
    '  width: 36px !important; height: 36px !important; right: -14px !important; top: -2px !important;',
    '  border-radius: 50% !important; background: rgba(120,120,128,.14) !important;',
    '  color: var(--v5-sub, #6b7280) !important; font-size: 14px !important; line-height: 1 !important;',
    '  display: grid !important; place-items: center; padding: 0 !important;',
    '}',
    'html:root body .a246-sheet-x {',
    '  width: 36px !important; height: 36px !important; border-radius: 50% !important;',
    '  background: rgba(120,120,128,.14) !important; font-size: 14px !important; line-height: 1 !important;',
    '  display: grid !important; place-items: center; padding: 0 !important;',
    '}',
    'html:root body .um-layer-head { padding-right: 0 !important; }',
    'html:root body .um-layer-head .um-layer-x {',
    '  position: relative !important;',
    '  width: 36px !important; height: 36px !important; min-width: 36px !important; min-height: 36px !important;',
    '  border-radius: 50% !important; background: rgba(120,120,128,.14) !important;',
    '  font-size: 14px !important; line-height: 1 !important; padding: 0 !important;',
    '}',
    'html:root body .um-layer-head .um-layer-x::after {',
    '  content: "" !important; position: absolute !important; left: 50% !important; top: 50% !important;',
    '  width: 44px !important; height: 44px !important; margin: -22px 0 0 -22px !important;',
    '  border-radius: 999px !important; background: transparent !important;',
    '}',

    /* ── ⑥ 44px 터치 타깃 ─────────────────────────────────────────── */
    /* FAQ '열람·복사 청구' 도구 버튼 — 보이는 높이를 44px 로 */
    'html:root body #pane-docs .v185-btn.sm, html:root body #pane-lounge .v185-btn.sm {',
    '  min-height: 44px !important; box-sizing: border-box !important;',
    '}',
    /* 시세·소통의 v260-act (이의신청 양식·보낼 문구 복사 등 36px) */
    'html:root body .v260-act { min-height: 44px !important; box-sizing: border-box !important; }',
    /* 본문 용어 칩 — 인라인 패딩으로 44px 히트(줄 간격은 그대로), 밑줄은 글자에 붙여 text-decoration 으로 */
    'html:root body .v185-term {',
    '  padding: 16px 3px !important; margin: -16px -3px !important;',
    '  border-bottom: 0 !important;',
    '  -webkit-box-decoration-break: clone; box-decoration-break: clone;',
    '}',
    'html:root[data-theme="light"] body .v185-term {',
    '  text-decoration: underline dashed rgba(22,136,240,.65) !important; text-underline-offset: 2px !important; text-decoration-thickness: 1px !important;',
    '}',
    'html:root[data-theme="dark"] body .v185-term {',
    '  text-decoration: underline dashed rgba(95,176,255,.7) !important; text-underline-offset: 2px !important; text-decoration-thickness: 1px !important;',
    '}',
    /* 수요·입주 2분할 탭 (부산 전체 / 부산 금정구) — 36px → 44px */
    'html:root body #bigdata .bd-tab {',
    '  min-height: 44px !important; display: flex !important; align-items: center !important; justify-content: center !important;',
    '}',

    /* ── ⑦ 수요·입주 막대차트 ─────────────────────────────────────── */
    /* 0% 눈금이 차트 아래로 9px 나가 잘리던 것 — 아래 여백 12px */
    'html:root body #bigdata .bd-chart-wrap { padding-bottom: 12px !important; }',
    /* 100% 기준선(점선)이 눈금·막대 라벨 글자를 관통하지 않게 바탕 pill */
    'html:root body #bigdata .sg5-bd-grid b {',
    '  background: var(--ap-tile, #fff) !important; padding: 0 4px !important; border-radius: 4px !important; line-height: 1.25 !important;',
    '}',
    'html:root[data-theme="dark"] body #bigdata .sg5-bd-grid b { background: #1B2129 !important; }',
    'html:root body #bigdata .sg5-bd-val {',
    '  background: var(--ap-tile, #fff) !important; padding: 0 4px !important; border-radius: 4px !important; line-height: 1.25 !important;',
    '}',
    'html:root[data-theme="dark"] body #bigdata .sg5-bd-val { background: #1B2129 !important; }'
  ].join('\n');

  function injectCss() {
    var el = D.getElementById('sg5V487Css');
    if (!el) { el = D.createElement('style'); el.id = 'sg5V487Css'; (D.head || D.documentElement).appendChild(el); }
    if (el.getAttribute('data-v') !== 'v487') { el.textContent = CSS; el.setAttribute('data-v', 'v487'); }
  }

  /* ⑦ 눈금 0 → 0% (v302 bigdataFix 가 이미 만든 DOM 도 바로 고친다) */
  function fixTick() {
    var list = D.querySelectorAll('#bigdata .sg5-bd-grid i b');
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      if ((b.textContent || '').trim() === '0') b.textContent = '0%';
    }
  }

  function boot() {
    try { injectCss(); } catch (e) {}
    try { fixTick(); } catch (e2) {}
    [150, 500, 1200, 2600, 4500].forEach(function (ms) { setTimeout(function () { try { fixTick(); } catch (e) {} }, ms); });
    try {
      if (W.MutationObserver) {
        var bd = D.getElementById('bigdata');
        if (bd) new MutationObserver(function () { fixTick(); }).observe(bd, { childList: true, subtree: true });
      }
    } catch (e3) {}
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();

  W.__sg5v487 = { injectCss: injectCss, fixTick: fixTick };
})();
