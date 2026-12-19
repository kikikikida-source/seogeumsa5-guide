/* ════════════════════════════════════════════════════════════════════════════
   v494 · UI/UX 7대 고도화 (v492~493 라이브 점검에서 고른 7가지 중 표시·타깃·고정)

   ② 지도 이름표 8.25px → 10.5px · 높이 21px, 구역 상세 시트 KPI 라벨·캡션·정보행
      라벨/값 위계 (KPI 라벨 10.5 · 캡션 10.5 · 섹션 13 · 라벨 11/700 · 값 12/700)
   ③ 44px 미달 터치 — 지도 핀(10×10)·묶음 핀, 구역 시트 ✕·‹›·＋비교·외부 링크·CTA,
      1분 브리핑 ✕·버튼, 만화 ✕·‹›·버튼, 범례 ✕
   ⑤ 계산기 4탭 sticky 래퍼(.sg5calc-sticky — 래퍼 DOM 은 sg5-v360-uiux3.js 가 만든다)

   나머지: ① 유형 칩 자리 고정 index.html·sg5-v359-uiux2.js · ④ 레일-카드 겹침
   sg5-v231-applemaps.js · ⑥ 상황 바로가기 첫 칩 sg5-v242-r4a.js · ⑦ 범례 레일 아이콘
   sg5-v420-maptools.js
   ════════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v494) return;
  window.__sg5v494 = 1;

  var D = document, W = window;

  var CSS = `
/* ══ ② 지도 이름표 — 10.5px · 높이 21px ═════════════════════════════════ */
html:root[data-theme] body #rgMap .um-zlab {
  display: inline-flex !important; align-items: center; justify-content: center;
  font-size: 10.5px !important; font-weight: 800 !important; line-height: 1.3 !important;
  letter-spacing: -.02em !important; padding: 2.5px 6px !important; min-height: 21px;
  box-sizing: border-box;
}
html:root[data-theme] body #rgMap .um-zlab .um-zlab-t {
  font-size: 10.5px !important; font-weight: 800 !important; line-height: 1.3 !important;
}
html:root[data-theme] body #rgMap .um-zlab .um-zlab-st {
  top: calc(100% + 2px) !important; font-size: 9px !important; line-height: 1.3 !important;
  padding: 1px 5px !important; font-weight: 800 !important;
}
html:root[data-theme] body #rgMap .um-zlab.is-pt {
  font-size: 10px !important; min-height: 20px; padding: 2px 5px !important;
}
html:root[data-theme] body #rgMap .um-zlab.is-pt .um-zlab-t { font-size: 10px !important; }
html:root[data-theme] body #rgMap .um-zlab.is-pt .um-zlab-st {
  font-size: 9px !important; padding: 0 4px !important;
}

/* ══ ② 구역 상세 시트 — 라벨·값 위계 ═════════════════════════════════════ */
html:root[data-theme] body #jbSheet .jb-kicker { font-size: 10.5px !important; line-height: 1.3 !important; }
html:root[data-theme] body #jbSheet .jb-head h2 { font-size: 17.5px !important; }
html:root[data-theme] body #jbSheet .jb-bd-t,
html:root[data-theme] body #jbSheet .jb-bd-s { font-size: 10.5px !important; padding: 3px 7px !important; }
html:root[data-theme] body #jbSheet .jb-kpi { padding: 8px 9px !important; }
html:root[data-theme] body #jbSheet .jb-kpi span {
  font-size: 10.5px !important; font-weight: 700 !important; line-height: 1.35 !important;
  letter-spacing: -.01em !important;
}
html:root[data-theme] body #jbSheet .jb-kpi b {
  font-size: 15.5px !important; font-weight: 800 !important; letter-spacing: -.03em !important;
  line-height: 1.25 !important;
}
html:root[data-theme] body #jbSheet .jb-kpi b small {
  font-size: 10.5px !important; font-weight: 700 !important;
}
html:root[data-theme] body #jbSheet .jb-sec-h h3 {
  font-size: 13px !important; font-weight: 800 !important; letter-spacing: -.02em !important;
}
html:root[data-theme] body #jbSheet .jb-sec-h span {
  font-size: 10.5px !important; font-weight: 700 !important;
}
html:root[data-theme] body #jbSheet .jb-row {
  grid-template-columns: 94px minmax(0, 1fr) !important; gap: 8px !important;
  padding: 7px 10px !important; font-size: 12px !important; line-height: 1.45 !important;
}
html:root[data-theme] body #jbSheet .jb-row dt {
  font-size: 11px !important; font-weight: 700 !important; color: var(--muted, #6B7789) !important;
  letter-spacing: -.01em !important;
}
html:root[data-theme] body #jbSheet .jb-row dd {
  font-size: 12px !important; font-weight: 700 !important; color: var(--text, #16233B) !important;
  letter-spacing: -.02em !important;
}
html:root[data-theme] body #jbSheet .jb-row dd em {
  font-size: 10.5px !important; font-weight: 600 !important;
}
html:root[data-theme] body #jbSheet .jb-row dd.jb-none { font-weight: 600 !important; }
html:root[data-theme] body #jbSheet .jb-step b { font-size: 12px !important; }
html:root[data-theme] body #jbSheet .jb-step em { font-size: 11px !important; }
html:root[data-theme] body #jbSheet .jb-step i { font-size: 10px !important; width: 19px !important; height: 19px !important; }
html:root[data-theme] body #jbSheet .jb-deckbar .jb-deck-cmp { font-size: 11px !important; }
html:root[data-theme] body #jbSheet .jb-deckbar .jb-deck-mid b { font-size: 12px !important; }
html:root[data-theme] body #jbSheet .jb-deckbar .jb-deck-mid span { font-size: 10.5px !important; }
html:root[data-theme] body #jbSheet .jb-step.is-now b::after {
  font-size: 9px !important; padding: 1px 5px !important;
}
html:root[data-theme] body #jbSheet .jb-warn { font-size: 10.5px !important; line-height: 1.5 !important; }
html:root[data-theme] body #jbSheet .jb-near li { font-size: 12px !important; font-weight: 700 !important; }
html:root[data-theme] body #jbSheet .jb-near li i { font-size: 9px !important; width: 18px !important; height: 18px !important; }
html:root[data-theme] body #jbSheet .jb-near li em { font-size: 11px !important; }
html:root[data-theme] body #jbSheet .jb-near li span small { font-size: 10px !important; }
html:root[data-theme] body #jbSheet .jb-near li em small { font-size: 10px !important; }
/* 외부 링크 6개 — 44px 알약(11.5px/800) */
html:root[data-theme] body #jbSheet .jb-links { gap: 6px !important; margin-top: 8px !important; }
html:root[data-theme] body #jbSheet .jb-lk {
  font-size: 11.5px !important; font-weight: 800 !important; letter-spacing: -.02em !important;
  min-height: 44px !important; padding: 0 13px !important; box-sizing: border-box;
  gap: 4px !important;
}
/* 하단 CTA */
html:root[data-theme] body #jbSheet .jb-cta b { font-size: 13px !important; }
html:root[data-theme] body #jbSheet .jb-cta p { font-size: 10.5px !important; line-height: 1.5 !important; }
html:root[data-theme] body #jbSheet .jb-cta button {
  min-height: 46px !important; padding: 0 12px !important; font-size: 13px !important;
  display: flex !important; align-items: center !important; justify-content: center !important;
}
html:root[data-theme] body #jbSheet .jb-src p { font-size: 10.5px !important; line-height: 1.55 !important; }
html:root[data-theme] body #jbSheet .jb-body .jb-none { font-size: 11.5px !important; line-height: 1.55 !important; }
/* 구역 현황 표 */
html:root[data-theme] body #jbSheet .jb-rvt { font-size: 11.5px !important; }
html:root[data-theme] body #jbSheet .jb-rvt th,
html:root[data-theme] body #jbSheet .jb-rvt td { padding: 6px 8px !important; }
html:root[data-theme] body #jbSheet .jb-rvt thead th { font-size: 10.5px !important; }
html:root[data-theme] body #jbSheet .jb-rvt td em { font-size: 10px !important; }
html:root[data-theme] body #jbSheet .jb-rvt-cmp tbody th { font-size: 10.5px !important; }
/* 인근 구역 비교 막대 — 인라인 .5rem/.48rem/.6rem 글자 */
html:root[data-theme] body #jbSheet [style*="font-size:.5rem"] { font-size: 10.5px !important; }
html:root[data-theme] body #jbSheet [style*="font-size:.48rem"] { font-size: 10px !important; }
html:root[data-theme] body #jbSheet [style*="font-size:.56rem"] { font-size: 10.5px !important; }
html:root[data-theme] body #jbSheet [style*="font-size:.6rem"] { font-size: 11.5px !important; }

/* ══ ③ 44px 터치 — 지도 핀·묶음 핀 ═══════════════════════════════════════ */
html:root[data-theme] body #rgMap .um-zpin-wrap::after {
  content: ""; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  width: 44px; height: 44px; border-radius: 50%;
}
html:root[data-theme] body #rgMap .um-clu::after {
  content: ""; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  width: max(100%, 44px); height: max(100%, 44px); border-radius: 999px;
}

/* ══ ③ 44px 터치 — 구역 시트 ✕·‹›·＋비교 ═════════════════════════════════ */
html:root[data-theme] body #jbSheet .jb-x { position: relative !important; }
html:root[data-theme] body #jbSheet .jb-x::after {
  content: ""; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  width: 44px; height: 44px; border-radius: 50%;
}
html:root[data-theme] body #jbSheet .jb-deck-nav { position: relative !important; }
html:root[data-theme] body #jbSheet .jb-deck-nav::after {
  content: ""; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  width: 44px; height: 44px; border-radius: 12px;
}
html:root[data-theme] body #jbSheet .jb-deck-cmp { position: relative !important; }
html:root[data-theme] body #jbSheet .jb-deck-cmp::after {
  content: ""; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  width: max(100%, 44px); height: 44px; border-radius: 999px;
}

/* ══ ③ 44px 터치 — 1분 브리핑 ✕·버튼 ═════════════════════════════════════ */
html:root[data-theme] body #v200BriefModal .v200-bf-hero .x::after {
  content: ""; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  width: 44px; height: 44px; border-radius: 999px;
}
html:root[data-theme] body #v200BriefModal .v200-bf-acts .v200-btn {
  min-height: 44px !important; height: 44px !important;
}

/* ══ ③ 44px 터치 — 만화 뷰어 ✕·‹›·버튼 ═══════════════════════════════════ */
html:root[data-theme] body #sg5ComicModal .sg5cc-x { position: relative !important; }
html:root[data-theme] body #sg5ComicModal .sg5cc-x::after {
  content: ""; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  width: 44px; height: 44px; border-radius: 50%;
}
html:root[data-theme] body #sg5ComicModal .sg5cc-nav-b {
  height: 44px !important; min-height: 44px !important; padding: 0 14px !important;
}
html:root[data-theme] body #sg5ComicModal .sg5cc-btn {
  height: 44px !important; min-height: 44px !important;
}
html:root[data-theme] body #sg5ComicModal .sg5cc-rel { min-height: 44px !important; }
html:root[data-theme] body #sg5ComicShare .sg5cc-sheet-x { position: relative !important; }
html:root[data-theme] body #sg5ComicShare .sg5cc-sheet-x::after {
  content: ""; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  width: 44px; height: 44px; border-radius: 50%;
}

/* ══ ③ 44px 터치 — 지도 범례 ✕ ═══════════════════════════════════════════ */
html:root[data-theme] body .v420-legend-x { position: relative !important; }
html:root[data-theme] body .v420-legend-x::after {
  content: ""; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  width: 44px; height: 44px; border-radius: 999px;
}

/* ══ ⑤ 내 돈 계산 — 계산기 4탭 상단 고정 ═════════════════════════════════ */
html:root[data-theme] body #biz-calc .sg5calc-sticky {
  position: sticky;
  top: calc(var(--sg5-hdr-h, 66px) + var(--v250-nav-h, 62px));
  z-index: 58;
  margin: 4px calc(-1 * var(--v481-bleed-l, 10px)) 4px;
  padding: 4px var(--v481-bleed-l, 10px) 6px;
  background: var(--bg, #F4F6F9);
  border-radius: 0 0 18px 18px;
  box-shadow: 0 12px 16px -14px rgba(15, 23, 42, .42);
}
html:root[data-theme="dark"] body #biz-calc .sg5calc-sticky {
  background: #070C15;
  box-shadow: 0 12px 16px -14px rgba(0, 0, 0, .9);
}
html:root[data-theme] body #biz-calc .sg5calc-sticky > .sg5calc-tabs {
  margin: 0 !important;
}
`;

  function injectCss() {
    var el = D.getElementById('sg5V494Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V494Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== 'v494') {
      el.textContent = CSS;
      el.setAttribute('data-v', 'v494');
    }
  }

  function boot() {
    try { injectCss(); } catch (e) {}
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 800);
  setTimeout(boot, 2400);
  W.__sg5v494 = { injectCss: injectCss };
})();
