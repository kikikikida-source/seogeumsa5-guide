/* ============================================================================
   v461 · 라이브 UI/UX 6대 고도화 (audit-v4564 후보 1~6 전체)

   1) 소통 서브탭 활성 칩 글자 — 라이트에서 비활성 인라인 색(#5A6572)이 흰색을
      덮어 1.07:1 이던 것 → 라이트·다크 모두 흰 글자(#FFFFFF, 대비 ≥ 4.5:1).
   2) `맨 위로`(#toTop.to-top) — sg5-v222-liquid.js 의 position:relative 덮어쓰기를
      걷어내고(그 파일에서 .to-top 제외) 원래 fixed 플로팅으로 복구. (여기선 보강만)
   3) 1차 서브탭 13개(사업 3 · 시세 4 · 소통 6) 실효 터치 높이 44px — 버튼 자체를
      44px 로. 시세 계산기 띠/서브탭 줄은 같은 높이로 정리.
   4) 소통 6칩 오른쪽 FAQ 잘림 — 목차 버튼 컴팩트(44px) + 줄 간격/여백으로
      390·360 모두 6칩 + 목차가 한 줄에 겹침·잘림 없이.
   5) 3D 일조량 전체화면(#sun3dOverlay .s3-ov-bar) 상단 버튼 3개(동·층 · ? · ✕)를
      실제 44×44px 로.
   6) 남은 AA 저대비 — 입주공급률 차트 눈금(부모 opacity 0.75×0.62 제거),
      날씨 출처 링크(.news-attr opacity .72 + 링크색), 내 돈 계산 차트 기준선
      (−10~+10 · 전용+주거공용 opacity .72), 사업 현황/계산기 파란 링크·출석 CTA.

   · 기존 기능·문구·데이터는 건드리지 않는다(색·크기·간격만).
   · 비상 스위치 ?nov461=1 — 이 모듈만 끈다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v461) return;
  window.__sg5v461 = 1;
  try { if (/[?&]nov461=1/.test(location.search)) { window.__sg5v461off = 1; return; } } catch (e) {}

  var D = document;

  var CSS = `
/* ══ 1. 소통 활성 칩 글자 — 라이트·다크 모두 흰색 (대비 ≥ 4.5:1) ═══════════ */
html:root[data-theme="light"] body .sg5-uni .sg5-uni-t.is-active,
html:root[data-theme="light"] body .sg5-uni-t.is-active,
html:root[data-theme="dark"] body .sg5-uni .sg5-uni-t.is-active,
html:root[data-theme="dark"] body .sg5-uni-t.is-active {
  color: #FFFFFF !important;
}
html:root[data-theme="light"] body .sg5-uni-t.is-active {
  background: var(--sky-pill-bg, #0066CC) !important;
  border-color: transparent !important;
}
html:root[data-theme="dark"] body .sg5-uni-t.is-active {
  background: #2563EB !important;
  border-color: transparent !important;
}

/* ══ 2. 맨 위로 — fixed 플로팅 보강 (v222 에서 position 덮어쓰기 제거) ═══════ */
html:root body #toTop.to-top {
  position: fixed !important;
}

/* ══ 3. 1차 서브탭 13개 — 버튼 자체 높이 44px ═════════════════════════════ */
html:root[data-theme] body #pane-biz .v250-nav > .rv-subtabs > .rv-subtab,
html:root[data-theme] body #pane-market .v250-nav > .rv-subtabs > .rv-subtab {
  height: 44px !important;
  min-height: 44px !important;
  box-sizing: border-box !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
}
/* 세그먼트 트랙 여백 — 알약(44)이 트랙 안에 자연스럽게 앉도록 */
html:root[data-theme] body #pane-biz .v250-nav > .rv-subtabs {
  padding: 2px !important;
  align-items: center !important;
}
html:root[data-theme] body #pane-market .v250-nav > .rv-subtabs {
  padding: 2px 0 2px 2px !important;
  align-items: center !important;
}
/* 시세 '전체' 칩도 최소 44px 폭 */
html:root[data-theme] body #pane-market .v250-nav > .rv-subtabs > .rv-subtab {
  min-width: 44px !important;
}

/* ══ 4. 소통 6칩 + 목차 — 390·360 한 줄에 잘림 없이 ═══════════════════════ */
html:root[data-theme] body #pane-lounge .v250-nav {
  padding-left: 6px !important;
  padding-right: 6px !important;
  gap: 2px !important;
}
html:root[data-theme] body #pane-lounge .v250-nav > .v256-toc {
  width: 44px !important;
  min-width: 44px !important;
  max-width: 44px !important;
  padding: 0 !important;
  gap: 1px !important;
  flex: 0 0 44px !important;
}
html:root[data-theme] body #pane-lounge .v250-nav > .v256-toc span {
  letter-spacing: -.04em !important;
}
html:root[data-theme] body #pane-lounge .v250-nav > .sg5-uni {
  padding: 0 !important;
  padding-bottom: 0 !important;
  align-items: center !important;
}
html:root[data-theme] body #pane-lounge .sg5-uni .sg5-uni-t {
  height: 44px !important;
  min-height: 44px !important;
  box-sizing: border-box !important;
}

/* ══ 5. 3D 일조량 전체화면 상단 버튼 44×44 ═══════════════════════════════ */
html:root body #sun3dOverlay .s3-ov-bar,
html:root body .s3-overlay .s3-ov-bar {
  height: 52px !important;
  padding: 4px 6px 4px 8px !important;
  gap: 6px !important;
  box-sizing: border-box !important;
}
html:root body #sun3dOverlay .s3-ov-bar .s3-ov-more,
html:root body .s3-overlay .s3-ov-bar .s3-ov-more {
  height: 44px !important;
  min-height: 44px !important;
  min-width: 44px !important;
  padding: 0 13px !important;
  border-radius: 999px !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  box-sizing: border-box !important;
}
html:root body #sun3dOverlay .s3-ov-bar .s3-ov-help,
html:root body #sun3dOverlay .s3-ov-bar .s3-ov-x,
html:root body .s3-overlay .s3-ov-bar .s3-ov-help,
html:root body .s3-overlay .s3-ov-bar .s3-ov-x {
  width: 44px !important;
  height: 44px !important;
  min-width: 44px !important;
  min-height: 44px !important;
  box-sizing: border-box !important;
}

/* ══ 6. 남은 AA 저대비 텍스트 ═════════════════════════════════════════════ */
/* 6-1) 입주공급률 차트 눈금 100%·50%·0 — 부모 opacity(0.75 × 0.62 ≈ 0.47) 제거 */
html:root body #bigdata .bd-grid i,
html:root body #bigdata .sg5-bd-grid i {
  opacity: 1 !important;
}
html:root body #bigdata .bd-grid i b,
html:root body #bigdata .sg5-bd-grid i b,
html:root body #bigdata .sg5-bd-grid b {
  opacity: 1 !important;
}
html:root[data-theme="light"] body #bigdata .sg5-bd-grid b {
  color: #4B5563 !important;
}
html:root[data-theme="dark"] body #bigdata .sg5-bd-grid b {
  color: #D5DEE9 !important;
}

/* 6-2) 날씨 출처 링크 (Apple Weather · AirKorea) — opacity .72 제거 + 링크색 */
html:root body .news-attr {
  opacity: 1 !important;
}
html:root[data-theme="light"] body .news-attr {
  color: #4B5563 !important;
}
html:root[data-theme="light"] body .news-attr a {
  color: #0B5CD6 !important;
}
html:root[data-theme="dark"] body .news-attr {
  color: #B4BFCE !important;
}
html:root[data-theme="dark"] body .news-attr a {
  color: #8CC4FF !important;
}

/* 6-3) 내 돈 계산 차트 기준선 −10/−5/+5/+10 · '전용+주거공용' — opacity .72 제거 */
html:root body #sensCard .sv-tbl thead th small,
html:root body .basis-row .basis-seg small {
  opacity: 1 !important;
}
html:root[data-theme="light"] body #sensCard .sv-tbl thead th small,
html:root[data-theme="light"] body .basis-row .basis-seg small {
  color: #4B5563 !important;
}
html:root[data-theme="dark"] body #sensCard .sv-tbl thead th small {
  color: #CBD5E1 !important;
}

/* 6-4) 라이트 저대비 블루 링크·CTA 계열 (예시 5종 + 같은 계열) */
html:root[data-theme="light"] body #biz-status .sg5row-b,
html:root[data-theme="light"] body #biz-calc .sg5c3-b {
  color: #0B5CD6 !important;
  background: rgba(11, 92, 214, .08) !important;
}
html:root[data-theme="light"] body #biz-status .sg5f-btn {
  color: #0B5CD6 !important;
  background: rgba(11, 92, 214, .08) !important;
}
html:root[data-theme="light"] body #biz-status .sg5f-all b {
  color: #0B5CD6 !important;
}
html:root[data-theme="light"] body .v256-link,
html:root[data-theme="light"] body .v260-link {
  /* #0A55C7 — 카드 나타남 전환(opacity 0.83) 중에도 4.51:1 이상 */
  color: #0A55C7 !important;
}
/* 다크 모드에서 밝은 알약 배경 위 링크는 JS(guardBizLinks)가 배경 밝기를 보고 #0A55C7 로 맞춘다 */
html:root[data-theme="light"] body .sky-att-cta {
  color: #B01F5C !important;
}
html:root[data-theme="light"] body .s3-bar .s3-badge {
  color: #0B5CD6 !important;
  background: rgba(11, 92, 214, .10) !important;
}
html:root[data-theme="light"] body .sg5c-eb {
  color: #0B5CD6 !important;
}
`;

  function injectCss() {
    var el = D.getElementById('sg5V461Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V461Css';
      (D.head || D.documentElement).appendChild(el);
    }
    el.textContent = CSS;
  }
  injectCss();

  /* 활성 칩 글자가 흰색으로 계산되지 않을 때만(다른 패스가 인라인 !important 색을
     박은 경우) 인라인 흰색으로 되돌린다. 비활성이 되면 우리가 넣은 색만 지운다. */
  function guardActiveChips() {
    var all = D.querySelectorAll('.sg5-uni-t');
    for (var i = 0; i < all.length; i++) {
      var c = all[i];
      var mine = c.getAttribute('data-sg5chipfg') === '1';
      if (c.classList.contains('is-active')) {
        var col = '';
        try { col = (window.getComputedStyle(c).color || '').replace(/\s+/g, ''); } catch (e) {}
        if (col !== 'rgb(255,255,255)') {
          c.style.setProperty('color', '#FFFFFF', 'important');
          c.setAttribute('data-sg5chipfg', '1');
        }
      } else if (mine) {
        c.style.removeProperty('color');
        c.removeAttribute('data-sg5chipfg');
      }
    }
  }
  /* 다크 모드에서 사업 탭의 파란 링크(.v256-link·.v260-link) 일부는 밝은 알약 배경
     (#F6F9FD) 위에 놓여 색이 옅으면 4.5:1 미만이 된다(#1688F0 3.42, #116BB9 3.81).
     요소 자신의 배경 밝기를 보고, 밝은 배경일 때만 #0A55C7(전환 중 0.83 opacity 에도
     4.51:1)로 맞춘다 — 어두운 카드 위 링크는 그대로 둔다. */
  function guardBizLinks() {
    var els = D.querySelectorAll('#pane-biz .v256-link, #pane-biz .v260-link');
    for (var i = 0; i < els.length; i++) {
      var c = els[i], col = '', bg = '';
      try {
        var cs = window.getComputedStyle(c);
        col = (cs.color || '').replace(/\s+/g, '');
        bg = cs.backgroundColor || '';
      } catch (e) { continue; }
      var m = bg.match(/rgba?\(([^)]+)\)/);
      if (!m) continue;
      var p = m[1].split(',').map(parseFloat);
      if (p.length > 3 && p[3] < 0.5) continue;
      var f = function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
      var lum = 0.2126 * f(p[0]) + 0.7152 * f(p[1]) + 0.0722 * f(p[2]);
      if (lum < 0.55) continue;              /* 어두운 배경 — 기존 색 유지 */
      if (col !== 'rgb(10,85,199)') {
        c.style.setProperty('color', '#0A55C7', 'important');
      }
    }
  }

  function guards() { guardActiveChips(); guardBizLinks(); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', guards);
  else guards();
  [200, 700, 1500, 3000, 6000, 10000].forEach(function (ms) { setTimeout(guards, ms); });
  try {
    D.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('.sg5-uni-t, .rv-subtab, .rv-tab')) {
        setTimeout(guards, 30);
        setTimeout(guards, 300);
        setTimeout(guards, 1000);
      }
    }, true);
  } catch (e) {}
})();
