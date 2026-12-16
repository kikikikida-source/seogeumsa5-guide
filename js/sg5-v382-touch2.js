/* ══════════════════════════════════════════════════════════════════════════
   v382 · 남은 44px 터치 보강 (지도 전체화면 조작 · 몇몇 접기 행 · 가로 레일 패들)
   ─ v378(홈) · v381(사업·시세·소통)이 훑은 뒤에도 실제 조작이 44px 에 못 미친 곳만 손댄다.
   ─ 원칙은 그대로: 보이는 크기는 바꾸지 않고, 투명 ::after 로 손가락 영역만 넓힌다.
     (예외 — 지도 5구역 라벨의 ✕ 는 라벨 글자를 덮지 않도록 40px 까지만 넓힌다.
      안내 라벨 자체를 누르려는 손가락이 닫기로 새는 것을 막기 위해서다.)
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var D = document;

  var CSS = [
    /* ── 지도 전체화면 · 조작 버튼 ───────────────────────────────── */
    '#umFsClose{position:relative}',
    '#umFsClose::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);',
    '  width:44px;height:44px;border-radius:999px}',
    '#umFsZoom button{position:relative}',
    '#umFsZoom button::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);',
    '  width:44px;height:44px;border-radius:12px}',
    /* v400 · position:relative 를 넣으면 ID 선택자(1,0,0)가 .um-layer-btn 의 position:absolute 를
       덮어써 버튼이 화면 밖(x -12, y 902)으로 밀린다. absolute 버튼 자체가 ::after 의 기준이므로
       이 규칙은 필요 없다 — 지우면 ::after 44px 터치 영역은 그대로 유지된다. */
    '#umLayerBtn::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);',
    '  width:44px;height:44px;border-radius:999px}',
    /* 5구역 안내 라벨의 ✕ — 글자 쪽으로 번지지 않게 40px */
    '.rg-pin-site .rg-site-x::after{width:40px;height:40px;border-radius:999px}',

    /* ── 접기 행 3곳 (세로 +5px 정도, 모양은 그대로) ───────────────── */
    '#sg5MailCheck > summary{min-height:44px;box-sizing:border-box;display:flex;align-items:center}',
    '#scheduleCal .sc-hero .sc-detail > summary{min-height:44px;box-sizing:border-box;display:flex;align-items:center}',
    '#timeline details.rg-chr > summary{min-height:44px;box-sizing:border-box}',

    /* ── 가로 레일 패들(34px) · 정비사업 목록 행(39px) ─────────────── */
    '.a120-pad{position:relative}',
    '.a120-pad::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);',
    '  width:44px;height:44px;border-radius:999px}',
    '.bx-row-a{position:relative}',
    '.bx-row-a::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);',
    '  width:max(100%,44px);height:44px;border-radius:inherit}'
  ].join('\n');

  function injectCss() {
    if (D.getElementById('sg5V382TouchCss')) return;
    var s = D.createElement('style');
    s.id = 'sg5V382TouchCss';
    s.textContent = CSS;
    (D.head || D.documentElement).appendChild(s);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', injectCss);
  else injectCss();
})();
