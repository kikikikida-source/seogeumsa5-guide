/* ═══════════════════════════════════════════════════════════════════════════
   v431 · UI/UX 5대 고도화 — 마무리 다듬기 (스타일만, 동작 변경 없음)

   ─ 어디: ① 지도 › 위치 권한 안내 시트 닫기 ✕ (v426)
          ② 설정 › VERSION 값 (라이트 모드)

   ─ 이번 판에서 바꾼 것
     · 위치 권한 시트 ✕ — 보이는 원은 34px 그대로 두고 손가락 히트만 44×44로 넓힌다
       (같은 시트의 `다시 시도`·`주소 복사` 48px와 기준을 맞춘다).
     · 설정 VERSION — 라이트 #8A8A8E(3.44:1) → #5E6877(5.7:1, AA 통과). 다크는 그대로.

   ─ 앵커 칩 이동·히트맵 표·기간 탭 44px·블록 글자 맞춤·시세 요약은
     `js/sg5-v430-marketdata.js`(v431 판) 안에서 처리한다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v431uiux8) return;
  window.__sg5v431uiux8 = 1;

  var CSS = [
    /* ① 위치 권한 시트 ✕ — 44×44 히트 (보이는 크기는 34 유지) */
    'html body .v426-perm-x{position:relative;}',
    'html body .v426-perm-x::after{content:"";position:absolute;left:50%;top:50%;width:44px;height:44px;',
    '  transform:translate(-50%,-50%);border-radius:999px;}',
    /* ② 설정 VERSION — 라이트 대비 AA (다크 #8A8A8E 4.95:1 은 이미 통과라 건드리지 않는다) */
    'html:root:not([data-theme="dark"]) body .sg5-set-ver{color:#5E6877;}'
  ].join('\n');

  function inject() {
    if (document.getElementById('sg5v431Style')) return;
    var st = document.createElement('style');
    st.id = 'sg5v431Style';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject);
  else inject();
})();
