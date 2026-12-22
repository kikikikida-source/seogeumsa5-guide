/* ============================================================================
   v409 · UI/UX 7대 고도화 1차 배치 (후보 1·2·4·6 — 지도 44px · 분포 바 글자 대비 ·
   자료실 첫 화면 순서 · 라이트 모드 잔여 AA)

   ─ 후보 2 ★최우선) 분양 분포 바(`#sg5PreSaleSum .ig-stack-bar i`)의 11px 흰 글자가
     주황(#FFB340→#FF9500) 위 1.78:1, 빨강 2.78:1, 회색 2.57:1 로 거의 읽히지 않았다.
     글자색을 어두운 잉크(#1C1C1E)로 바꾸면 세 구간 모두 4.8:1 이상(AA) — 막대 색은 그대로라
     '청약 중 / 분양 예정 / 분양 완료' 색 구분은 유지된다. 라이트·다크 공통.
   ─ 후보 1) 지도 전체화면 조작이 36~40px, 필터 시트 칩이 32px 이었다.
     닫기·레이어·3D·필터·줌을 **보이는 크기 44px** 로 올리고(간격 8px 유지),
     시트 칩은 40px + `::after` 2px 확장(손가락 44px), 시트 하단 두 버튼은 44px.
     구역 카드의 ✕(22px, 카드 모서리에 반쯤 걸침)는 카드 **안쪽 우상단**으로 넣고
     카드 오른쪽 여백을 늘려 제목 첫 줄을 침범하지 않게 했다(손가락 44px).
   ─ 후보 4) 자료실 첫 화면(770px)을 민간 강의 판촉이 차지하고 고시·공문은 y1,155 에서 시작했다.
     `#busanEdu`(부동산 강의)를 자료실 패널 **맨 아래**로 내려 첫 화면이 원문으로 시작하게 하고,
     강의 위치를 알리는 한 줄 링크를 머리에 둔다. 강의 목록·필터·원문 링크는 그대로 살아 있다.
   ─ 후보 6) 라이트 모드 잔여 AA 8종(파랑 #0A84FF 3.65 · #1688F0 위 흰 글자 3.61 ·
     KPI 22px 3.55~3.85 · 11px 앰버 태그 4.03~4.43 …)을 색만 한 단계 진하게 바꿔 4.5:1 이상으로.
     다크는 v402·v407.1 에서 이미 끝났으므로 **라이트에만** 적용한다(:not([data-theme="dark"])).
   ─ 기능 삭제 없음: 버튼·필터·검색·강의·고시문 목록은 그대로, 자리와 색만 다듬는다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v409) return;
  window.__sg5v409 = 1;

  var D = document, W = window;

  var CSS = `
/* ══ 후보 2. 분양 분포 바 — 흰 글자 → 어두운 잉크(AA 4.8:1 이상) ═══════════ */
html:root body .sg5ps-sum .ig-stack-bar i { color: #1C1C1E; }
html:root[data-theme="dark"] body .sg5ps-sum .ig-stack-bar i { color: #14161A; }

/* ══ 후보 1. 지도 전체화면 조작 — 보이는 크기 44px ═════════════════════════ */
/* 닫기(✕) 36 → 44 · 오른쪽 12 */
html:root body .um-card.is-fs .um-bar .um-fs-x {
  width: 44px; height: 44px; min-width: 44px; min-height: 44px; font-size: 15px;
}
html:root body .um-card.is-fs .um-bar .um-fs-x::after { width: 44px; height: 44px; }
/* 3D 토글 38 → 44 · 닫기(44)와 8px 간격이 되도록 right 56 → 64 */
html:root body .um-card.is-fs .um-bar #um3dBtn {
  height: 44px; min-height: 44px; right: 64px; top: calc(6px + env(safe-area-inset-top, 0px));
}
/* 레이어 36 → 44 (배지 위치 유지) */
html:root body .um-card.is-fs .um-layer-btn {
  width: 44px !important; height: 44px !important; min-width: 44px; min-height: 44px;
}
/* 필터 버튼 38 → 44 */
html:root body .um-card.is-fs .um-fsf-btn {
  height: 44px; min-height: 44px; padding: 0 14px;
}
/* 줌 ± 40 → 44 · 레이어(102) 아래 8px (v529 — 검색창 46 · 필터 버튼 64+44 뒤로 112) */
html:root body .um-card.is-fs .um-fs-zoom { top: calc(112px + env(safe-area-inset-top, 0px)); }
html:root body .um-card.is-fs .um-fs-zoom button { width: 44px; height: 44px; }
html:root body .um-card.is-fs .um-fs-zoom button::after { width: 44px; height: 44px; }
/* 필터 시트 — 필터 버튼(102) 아래 8px, 칩 32 → 40(손가락 44), 하단 버튼 40 → 44 */
html:root body .um-card .um-fsp {
  top: calc(112px + env(safe-area-inset-top, 0px));
  max-height: calc(100vh - 250px);   /* 360 폭에서도 칩 22개 + 하단 버튼이 한 번에 */
}
html:root[data-theme] .um-card .um-fsp-row .um-chip {
  min-height: 40px !important; height: 40px !important; padding: 0 10px !important;
  display: inline-flex !important; align-items: center !important; justify-content: center !important;
  position: relative !important;
}
html:root body .um-card .um-fsp-row .um-chip::after {
  content: ""; position: absolute; left: 0; right: 0; top: -2px; bottom: -2px;
  border-radius: inherit;
}
html:root body .um-card .um-fsp-f button { min-height: 44px; }
/* 시트가 좁은 화면에서 스크롤돼도 우리 구역 / 전체 보기 버튼은 늘 보이게 */
html:root body .um-card .um-fsp-f {
  position: sticky; bottom: 0; z-index: 2;
  background: #FFFFFF; padding-bottom: 8px;
}
html:root[data-theme="dark"] body .um-card .um-fsp-f { background: #161B22; }
/* 시트 닫기(✕)는 보이는 크기 32 그대로, 손가락만 44 */
html:root body .um-card .um-fsp-x { position: relative; }
html:root body .um-card .um-fsp-x::after {
  content: ""; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  width: 44px; height: 44px; border-radius: 999px;
}

/* 구역 카드 ✕ — 카드 모서리에 반쯤 걸치던 22px 를 카드 안쪽 우상단으로 */
html:root body .rg-pin-site .rg-site { padding-right: 40px !important; }
html:root body .rg-pin-site .rg-site-x {
  right: 6px; top: 6px; width: 26px; height: 26px; font-size: 11px;
}
html:root body .rg-pin-site .rg-site-x::after {
  content: ""; position: absolute; left: 50%; top: 50%;
  transform: translate(-50%, -50%);
  width: 44px; height: 44px; border-radius: 999px;
}

/* ══ 후보 4. 자료실 — 강의 위치를 알리는 한 줄 ═════════════════════════════ */
html:root body .sg5-edu-jump {
  display: inline-flex; align-items: center; gap: 4px;
  margin: 0 0 10px; padding: 6px 0; border: 0; background: none;
  color: var(--muted, #6B7684); font-family: inherit;
  font-size: .7rem; font-weight: 700; letter-spacing: -.02em;
  cursor: pointer; -webkit-tap-highlight-color: transparent;
}
html:root body .sg5-edu-jump:active { opacity: .6; }
html:root body .sg5-edu-jump i { font-style: normal; font-size: .72rem; }

/* ══ 후보 6. 라이트 모드 잔여 AA — 색만 한 단계 진하게 ════════════════════ */
/* 파랑 : #0A84FF(3.65) → #0B5FBD(6.2) · #1688F0 위 흰 글자(3.61) → #0B6BCB(5.28) */
html:root:not([data-theme="dark"]) body .v329-seg button.is-on { color: #0B5FBD; }
html:root:not([data-theme="dark"]) body .ig2-eyebrow { color: #0B5FBD; }
html:root:not([data-theme="dark"]) body .v200-btn.pri,
html:root:not([data-theme="dark"]) body .wxm-seg.on,
html:root:not([data-theme="dark"]) body .pf-tabs button.on {
  background: #0B6BCB !important; border-color: #0B6BCB !important; color: #FFFFFF !important;
}
html:root:not([data-theme="dark"]) body .sm-chip.is-active { background: #0369A1 !important; }
html:root:not([data-theme="dark"]) body .copy-btn.ghost { color: #0369A1 !important; }
html:root:not([data-theme="dark"]) body .sm-kpi-val.text-blue { color: #0369A1; }
/* 초록 : 3.28~4.39 → 4.7 이상 */
html:root:not([data-theme="dark"]) body .sm-kpi-val.text-green,
html:root:not([data-theme="dark"]) body .sm-res-gain.text-green { color: #047857; }
html:root:not([data-theme="dark"]) body #market .sg5-mk-delta,
html:root:not([data-theme="dark"]) body .sg5-sm-delta { color: #166534; }
/* 앰버 : 4.03~4.43 → 6.0 이상 */
html:root:not([data-theme="dark"]) body .sg5ps-tag.is-plan,
html:root:not([data-theme="dark"]) body .v185-chip.need,
html:root:not([data-theme="dark"]) body .sg5sc-pill.is-warn,
html:root:not([data-theme="dark"]) body .v2-fact-status.need { color: #92400E; }
/* 빨강 : 4.03 → 4.77 */
html:root:not([data-theme="dark"]) body .sg5ps-tag.is-soon { color: #C81E1E; }
/* 청록 : 4.48 → 5.6 */
html:root:not([data-theme="dark"]) body .bx-badge.st-ji { color: #0C6478; }
`;

  function injectCss() {
    if (D.getElementById('sg5V409Css')) return;
    var s = D.createElement('style');
    s.id = 'sg5V409Css';
    s.textContent = CSS;
    (D.head || D.documentElement).appendChild(s);
  }
  injectCss();

  /* ══════════════════════════════════════════════════════════════════════════
     후보 4 — 자료실: 고시·공문(#archive)이 먼저, 부동산 강의(#busanEdu)는 맨 아래
     ══════════════════════════════════════════════════════════════════════════ */
  function docsPaneOf(edu) {
    var p = edu && edu.parentNode;
    return (p && /rv-subpane/.test(p.className || '')) ? p : null;
  }
  function orderDocs() {
    var edu = D.getElementById('busanEdu');
    var pane = docsPaneOf(edu);
    if (!pane) return;
    if (edu !== pane.lastElementChild) pane.appendChild(edu);
  }
  function scrollToEdu() {
    var edu = D.getElementById('busanEdu');
    if (!edu) return;
    try { edu.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
  }
  function buildJump() {
    var edu = D.getElementById('busanEdu');
    var pane = docsPaneOf(edu);
    if (!pane) return;
    if (D.getElementById('sg5EduJump')) return;
    var b = D.createElement('button');
    b.type = 'button';
    b.id = 'sg5EduJump';
    b.className = 'sg5-edu-jump';
    b.innerHTML = '부동산 강의 신청 안내는 맨 아래 <i aria-hidden="true">↓</i>';
    b.setAttribute('aria-label', '부동산 강의 신청 안내로 이동');
    b.addEventListener('click', scrollToEdu);
    var head = pane.querySelector(':scope > .sg5-subhead');
    var after = head ? head.nextSibling : pane.firstChild;
    pane.insertBefore(b, after);
  }

  function pass() {
    injectCss();
    try { orderDocs(); } catch (e) {}
    try { buildJump(); } catch (e) {}
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', pass);
  else pass();
  [260, 900, 1800, 3200, 5200, 8000, 12000, 18000].forEach(function (ms) { setTimeout(pass, ms); });

  /* 패널이 다시 그려질 때(탭 이동·자료 목록 갱신) 순서와 링크를 다시 맞춘다 */
  var tries = 0;
  var iv = setInterval(function () {
    pass();
    if (++tries > 26) clearInterval(iv);
  }, 800);

  /* 테스트·디버그용 */
  W.SG5V409 = { pass: pass, orderDocs: orderDocs, buildJump: buildJump };
})();
