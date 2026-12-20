/* ══════════════════════════════════════════════════════════════════════════
   v505 · UI/UX 7대 고도화 + 아이콘 정비 (2026-12-20)

   ① [회귀] 구역 상세 시트 스크롤 잠금 → sg5-v501-uiux.js SCROLL_INNER 에 .jb-body 추가
   ② 구역 시트 다크 모드 차트 카드 3개(#FBFCFE) 토큰화 + `.jb-lk.is-main`·날짜·거리·캡션 AA
   ③ 인근 구역 비교 표 4번째 열 잘림 해소(360/390) — 표 너비·패딩·줄바꿈
   ④ 진행현황 날짜 역전 구분 라벨(`변경 지정` 등) + 내부 경고문 → 조합원용 안내
   ⑤ 홈 첫 화면 재무 카드 2연속 중복 정리 — `내 돈` 카드는 접힌 '더 보기'로 옮겨
      기능(30초 설정·MY BOX) 그대로 보존, 첫 화면엔 `MY 서금사5` 한 장만
   ⑥ 사업 현황 접힌 행 제목 중복 제거 → sg5-v384-bizrow.js dedupeTitle
   ⑦ 44px 미달 <summary> 4곳(야자시·12띠·평형별 환산표·이번 달 메모) 터치 영역 확장
   ⑧ 자주 쓰는 메뉴·전체 78개 등 아이콘 선 굵기 얇게 + 정중앙 정렬
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v505) return;
  window.__sg5v505 = 1;

  var D = document, W = window;
  function $(id) { return D.getElementById(id); }

  var CSS = `
/* ══ ② 구역 상세 시트 — 차트 카드 토큰화(라이트 #FBFCFE · 다크 #141C2A) ══ */
html:root[data-theme] body #jbSheet .jb-card {
  background: #FBFCFE !important; border: 1px solid #E7EDF6 !important; border-radius: 12px !important;
}
html:root[data-theme="dark"] body #jbSheet .jb-card {
  background: #141C2A !important; border-color: rgba(255,255,255,.10) !important;
}
/* 라이트 — 캡션·보조 글자 AA (2.5~2.9:1 → 5.7:1+) */
html:root[data-theme="light"] body #jbSheet [style*="color:#8C9AAE"],
html:root[data-theme="light"] body #jbSheet [style*="color:#94A3B5"],
html:root[data-theme="light"] body #jbSheet [style*="color:#9AA7B8"],
html:root[data-theme="light"] body #jbSheet .jb-row dd.jb-none,
html:root[data-theme="light"] body #jbSheet .jb-row dd.jb-none::before {
  color: #5A6572 !important;
}
html:root[data-theme="light"] body #jbSheet [style*="color:#5C7090"] { color: #4A586B !important; }
html:root[data-theme="light"] body #jbSheet .jb-step:not(.is-done):not(.is-now) b,
html:root[data-theme="light"] body #jbSheet .jb-step:not(.is-done):not(.is-now) em { color: #5A6572 !important; }
html:root[data-theme="light"] body #jbSheet svg text[fill="#8C9AAE"],
html:root[data-theme="light"] body #jbSheet svg text[fill="#9AA7B8"] { fill: #5A6572; }
html:root[data-theme="light"] body #jbSheet svg text[fill="#5C7090"] { fill: #4A586B; }
/* 노선 배지 — 흰 글씨 AA 4.5:1+ (4호선 2.86 → 5.93 등) */
html:root[data-theme] body #jbSheet .jb-near li i { background: #C2410C !important; color: #FFFFFF !important; }
html:root[data-theme] body #jbSheet .jb-near li i.l2 { background: #15803D !important; }
html:root[data-theme] body #jbSheet .jb-near li i.l3 { background: #9A3412 !important; }
html:root[data-theme] body #jbSheet .jb-near li i.l4 { background: #0369A1 !important; }
html:root[data-theme] body #jbSheet .jb-near li i.ld { background: #1D4ED8 !important; }
html:root[data-theme] body #jbSheet .jb-near li i.lg { background: #6D28D9 !important; }

/* 다크 — 저대비 15종 AA 보정 */
html:root[data-theme="dark"] body #jbSheet [style*="color:#0F295C"] { color: #E4EDF9 !important; }
html:root[data-theme="dark"] body #jbSheet [style*="color:#33445C"] { color: #DCE7F6 !important; }
html:root[data-theme="dark"] body #jbSheet [style*="color:#5C7090"] { color: #A9B8CB !important; }
html:root[data-theme="dark"] body #jbSheet [style*="color:#0B5CD6"] { color: #7FB7FF !important; }
html:root[data-theme="dark"] body #jbSheet [style*="color:#B45309"] { color: #F0B15E !important; }
html:root[data-theme="dark"] body #jbSheet [style*="color:#8C9AAE"],
html:root[data-theme="dark"] body #jbSheet [style*="color:#94A3B5"],
html:root[data-theme="dark"] body #jbSheet [style*="color:#9AA7B8"] { color: #93A3B8 !important; }
html:root[data-theme="dark"] body #jbSheet [style*="background:#EEF2F7"],
html:root[data-theme="dark"] body #jbSheet [style*="background:#EDF1F7"],
html:root[data-theme="dark"] body #jbSheet [style*="background:#F1EDE3"] { background: #26364E !important; }
html:root[data-theme="dark"] body #jbSheet .jb-step.is-now em,
html:root[data-theme="dark"] body #jbSheet .jb-near li em { color: #6CB5FF !important; }
html:root[data-theme="dark"] body #jbSheet .jb-step.is-now b::after {
  background: rgba(95,176,255,.18) !important; color: #9CC8FF !important;
}
html:root[data-theme="dark"] body #jbSheet a.jb-lk.is-main,
html:root[data-theme="dark"] body #jbSheet a.jb-lk.is-main:visited {
  background: #0A63C4 !important; border-color: #0A63C4 !important; color: #FFFFFF !important;
}
html:root[data-theme="dark"] body #jbSheet .jb-step:not(.is-done):not(.is-now) b { color: #B3C2D6 !important; }
html:root[data-theme="dark"] body #jbSheet .jb-step:not(.is-done):not(.is-now) em { color: #93A3B8 !important; }
html:root[data-theme="dark"] body #jbSheet .jb-step i { color: #8C9CB2 !important; }
/* 다크 차트 SVG 글자·선 */
html:root[data-theme="dark"] body #jbSheet .jb-card svg text[fill="#8C9AAE"],
html:root[data-theme="dark"] body #jbSheet .jb-card svg text[fill="#9AA7B8"] { fill: #93A3B8; }
html:root[data-theme="dark"] body #jbSheet .jb-card svg text[fill="#5C7090"] { fill: #A9B8CB; }
html:root[data-theme="dark"] body #jbSheet .jb-card svg text[fill="#0F295C"] { fill: #E4EDF9; }
html:root[data-theme="dark"] body #jbSheet .jb-card svg text[fill="#B45309"] { fill: #F0B15E; }
html:root[data-theme="dark"] body #jbSheet .jb-card svg line[stroke="#CBD8E8"] { stroke: #33465F; }
html:root[data-theme="dark"] body #jbSheet .jb-card svg line[stroke="#E7EDF6"] { stroke: rgba(255,255,255,.12); }
html:root[data-theme="dark"] body #jbSheet .jb-card svg line[stroke="#8FA9C7"] { stroke: #4F6788; }
html:root[data-theme="dark"] body #jbSheet .jb-card svg rect[fill="#D7E3F4"] { fill: #2B3D57; }
html:root[data-theme="dark"] body #jbSheet .jb-card svg circle[stroke="#fff"] { stroke: #141C2A; }

/* ══ ③ 인근 구역 비교 표 — 4번째 열까지 360/390 안에 다 들어오게 ══ */
html:root[data-theme] body #jbSheet .jb-cmpwrap {
  margin-left: -12px !important; margin-right: -12px !important;
  border-left: 0 !important; border-right: 0 !important; border-radius: 0 !important;
}
html:root[data-theme] body #jbSheet table.jb-rvt.jb-rvt-cmp {
  table-layout: fixed !important; width: 100% !important;
  font-size: 10.5px !important;
}
html:root[data-theme] body #jbSheet .jb-rvt.jb-rvt-cmp th,
html:root[data-theme] body #jbSheet .jb-rvt.jb-rvt-cmp td {
  padding: 6px 3px !important;
  font-size: 10.5px !important; line-height: 1.28 !important;
  white-space: normal !important; word-break: keep-all; overflow-wrap: anywhere;
  text-align: center; vertical-align: middle;
}
html:root[data-theme] body #jbSheet .jb-rvt.jb-rvt-cmp thead th {
  font-size: 10px !important; padding: 6px 2px !important;
}
html:root[data-theme] body #jbSheet .jb-rvt.jb-rvt-cmp thead th:first-child,
html:root[data-theme] body #jbSheet .jb-rvt.jb-rvt-cmp tbody th {
  width: 22%; text-align: left; padding-left: 6px !important; padding-right: 3px !important;
  font-size: 10px !important; white-space: normal !important;
}
html:root[data-theme] body #jbSheet .jb-rvt.jb-rvt-cmp thead th:not(:first-child) { width: 19.5%; }
html:root[data-theme] body #jbSheet .jb-rvt.jb-rvt-cmp td { color: var(--text, #16233B); }
html:root[data-theme="light"] body #jbSheet .jb-rvt.jb-rvt-cmp thead th,
html:root[data-theme="light"] body #jbSheet .jb-rvt.jb-rvt-cmp tbody th { color: #4A586B !important; }
html:root[data-theme="dark"] body #jbSheet .jb-rvt.jb-rvt-cmp thead th,
html:root[data-theme="dark"] body #jbSheet .jb-rvt.jb-rvt-cmp tbody th { color: #B9CBE8 !important; }

/* ══ ④ 진행현황 — 날짜 역전 구분 라벨 + 조합원용 안내 ══ */
html:root[data-theme] body #jbSheet .jb-tag {
  display: inline-block; margin-left: 4px; padding: 1px 5px; border-radius: 5px;
  font-size: 9.5px !important; font-weight: 800; letter-spacing: -.01em; vertical-align: 1px;
  background: rgba(10,95,203,.10); color: #0A5BB8; white-space: nowrap;
}
html:root[data-theme="dark"] body #jbSheet .jb-tag {
  background: rgba(95,176,255,.18); color: #9CC8FF;
}
html:root[data-theme] body #jbSheet .jb-tlnote {
  margin: 6px 2px 0; font-size: 10.5px !important; font-weight: 600; line-height: 1.5;
  color: #5A6572; word-break: keep-all;
}
html:root[data-theme="dark"] body #jbSheet .jb-tlnote { color: #9FB0C6; }
html:root[data-theme="dark"] body #jbSheet .jb-warn { color: #F2CC90 !important; }

/* ══ ⑤ 홈 첫 화면 — 재무 카드 중복 정리(내 돈 카드는 더 보기로) ══ */
html:root[data-theme] body #sg5HomeMoreBody #sg5MasterCard { margin-bottom: 2px; }
html:root[data-theme] body #myReport.myr { padding-bottom: 11px !important; }
html:root[data-theme] body #myReport .myr-hero { margin-top: 10px !important; }
html:root[data-theme] body #myReport .myr-grid { margin-top: 6px !important; }
html:root[data-theme] body #myReport .myr-editrow { margin-top: 7px; }
html:root[data-theme] body #myReport .myr-foot { margin-top: 7px; }
html:root[data-theme] body #myReport .myr-share { margin-top: 7px; }

/* ══ ⑦ 44px 미달 <summary> 4곳 — 실제 클릭 영역 ≥ 44px ══ */
html:root[data-theme] body #fortune .ft1-more { padding-top: 0 !important; }
html:root[data-theme] body #fortune .ft1-more > summary {
  display: flex; align-items: center; min-height: 44px; padding: 0; margin: 0;
}
html:root[data-theme] body .mye-zdetails { padding: 0 !important; }
html:root[data-theme] body .mye-zdetails > summary {
  display: flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 12px;
  margin: 0 !important; box-sizing: border-box;
}
html:root[data-theme] body .mye-zdetails[open] > summary { margin-bottom: 4px !important; }
html:root[data-theme] body .mye-zdetails > .ft-zodiac { margin-left: 11px; margin-right: 11px; }
html:root[data-theme] body .mye-zdetails > .ft-detail { margin: 0 11px 11px; }
html:root[data-theme] body .sim-area-table > summary { min-height: 44px; box-sizing: border-box; }
html:root[data-theme] body .dl-ref-more summary {
  display: flex; align-items: center; min-height: 44px; box-sizing: border-box;
}

/* ══ ⑧ 아이콘 정중앙 — 전역 svg.ic margin-right(.34em)가 버튼 가운데를 밀지 않게 ══ */
html:root[data-theme] body #rvHeader .rv-util > svg.ic,
html:root[data-theme] body .rv-tabbar .rv-tab > svg.ic { margin-right: 0 !important; }
`;

  function injectCss() {
    var el = D.getElementById('sg5V505Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V505Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== 'v505') { el.textContent = CSS; el.setAttribute('data-v', 'v505'); }
  }

  /* ══ ⑤ 홈 — `내 돈` 마스터 카드를 접힌 '더 보기'로 옮겨 첫 화면 중복을 없앤다 ══ */
  function hasMyData() {
    try {
      var d = JSON.parse(W.localStorage.getItem('sg5_my_home_v1') || 'null');
      return !!(d && typeof d.right === 'number' && d.right >= 1000000 && d.price);
    } catch (e) { return false; }
  }
  function moveMasterCard() {
    var mc = $('sg5MasterCard');
    if (!mc) return;
    var moreBody = $('sg5HomeMoreBody');
    if (moreBody && mc.parentNode !== moreBody) {
      moreBody.insertBefore(mc, moreBody.firstChild);
    }
    if (!mc.__v505wire) {
      mc.__v505wire = 1;
      /* v358 의 클릭 위임은 #sg5HomeTop 에만 걸려 있어, 더 보기로 옮긴 카드의 CTA·금액 탭을 여기서 잇는다 */
      mc.addEventListener('click', function (e) {
        var t = e.target;
        if (!t || !t.closest) return;
        if (t.closest('#sg5mcCta') || t.closest('.sg5mc-main')) {
          if (typeof W.sg5OpenMySheet === 'function') W.sg5OpenMySheet(hasMyData());
        }
      });
    }
  }

  function pass() {
    try { moveMasterCard(); } catch (e) {}
  }

  function boot() {
    try { injectCss(); } catch (e) {}
    pass();
    [80, 300, 800, 1600, 3000, 5000, 8000].forEach(function (ms) { setTimeout(pass, ms); });
    if (W.MutationObserver) {
      var pane = $('pane-home');
      if (pane) {
        try {
          var tm = 0;
          new W.MutationObserver(function () {
            clearTimeout(tm);
            tm = setTimeout(pass, 120);
          }).observe(pane, { childList: true });
        } catch (e2) {}
      }
    }
    D.addEventListener('sg5:mounted', function () { setTimeout(pass, 100); });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  W.__sg5v505 = { pass: pass };
})();
