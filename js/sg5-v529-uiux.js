/* ══════════════════════════════════════════════════════════════════════════════
   v529 · UI/UX 6대 관점 고도화 (2026-12-22) — 1~6번 전체 적용

   ① [정보 구조] PC 사이드바 빠른 목차(.f231-nav)에 `내 집 리포트`(#myReport)·
      `학군·생활상권`(#schoolLife) 바로가기 반영 (RAIL_NAV + 누락 시 보강)
   ② [레이아웃] #schoolLife 학군 탭 — 급별 대표 1곳 + `N곳 더 보기 / 접기`
      (구현은 v527 파일, 여기서는 hidden 보정·접기 상태 안전망)
   ③ [내비게이션] `MY BOX` ↔ `내 집 리포트` 명칭을 `내 집 리포트` 중심으로 통일
      (사용자 노출 텍스트만, 내부 ID·저장소 키 불변) · #walkCommute 안의
      `자세히 보기` 토글 2개를 각각 무엇이 열리는지 구분되는 문구로
   ④ [사용성] #walkCommute 고도 SVG 라벨(.wk-lb2 8.5px) → 10.5px · v526/v528
      숫자 자간(tnum) 교정 규칙을 #walkCommute·#schoolLife 에도 동일 적용
   ⑤ [어포던스] 44×44 터치 — 새 소식 배너 보기·✕ · 오늘의 신문 전체 › ·
      전체 메뉴 › · 연락·지도 미니 타일(.ct-act) · 퀵메뉴 화살표·점(.an-qdot)
      ※ 인접 버튼 히트 영역이 겹치지 않게 실제 상자를 넓히거나 한쪽으로 정렬
   ⑥ [동선] PC 사이드바(.f231) 작은 글자 11~12px · 상단 현재 위치 칩
      (#a120HeroTab 9.2px → 11px, #a120HeroSec 10.2px → 12px) · 대비 ≥4.5:1
   ── 같은 파일에 합친 4차 7대 고도화(감사 v528 후보 7가지) ──────────────────────
   ① 비교함 #sg5CmpSheet ID 분리(v459 → #sg5PriceCmpSheet), 지도 비교함 z 4300
   ② 숫자 자간: #jbSheet .jb-kpi·.jb-step em · #mkt-sale · #attendance · #sg5PriceCmpSheet
   ③ 4컷 만화 뷰어 AA 5곳 · ④ .wk-lb2 11px · ⑤ .ct-act 44×44 + 간격 6px
   ⑥ 맨 위로 미니바 44px·tabindex/Enter/Space(js/sg5-v245-apple120.js) ·
   ⑦ 두 단지 시세 시트 버튼 44px·지도 검색 입력 44px
   + 첫 진입 인라인 부팅 스플래시 #sg5BootSplash (index.html <body> 첫머리)
   ══════════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v529) return;
  window.__sg5v529 = 1;

  var D = document, W = window;

  var CSS = `
/* ══ ①·⑥ PC 사이드바 (.f231) — 글자 11~12px · 대비 AA ═════════════════════════ */
html:root[data-theme] body #sg5WideRail .f231-rc-h {
  font-size: 11.5px !important;
  letter-spacing: .01em !important;
}
html:root[data-theme] body #sg5WideRail .f231-rc-h .ic { width: 14px !important; height: 14px !important; }
html:root[data-theme] body #sg5WideRail .f231-nav-it {
  font-size: 11.5px !important;
  padding: 7px 6px !important;
  line-height: 1.35 !important;
}
html:root[data-theme] body #sg5WideRail .f231-nav-it .ic { width: 15px !important; height: 15px !important; }
html:root[data-theme] body #sg5WideRail .f231-rc-empty {
  font-size: 11.5px !important;
  line-height: 1.5 !important;
}
html:root[data-theme] body #sg5WideRail .f231-my-cta {
  font-size: 11.5px !important;
  min-height: 44px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}
html:root[data-theme] body #sg5WideRail .f231-my-sub,
html:root[data-theme] body #sg5WideRail .f231-my-row { font-size: 11px !important; line-height: 1.45 !important; }
html:root[data-theme] body #sg5WideRail .f231-my-row b { font-size: 11.5px !important; }
html:root[data-theme] body #sg5WideRail .f231-my-type span { font-size: 10.5px !important; }

html:root[data-theme="light"] body #sg5WideRail .f231-rc-h,
html:root[data-theme="light"] body #sg5WideRail .f231-nav-it:not(.is-on),
html:root[data-theme="light"] body #sg5WideRail .f231-rc-empty,
html:root[data-theme="light"] body #sg5WideRail .f231-my-sub,
html:root[data-theme="light"] body #sg5WideRail .f231-my-row { color: #4B5563 !important; }
html:root[data-theme="dark"] body #sg5WideRail .f231-rc-h,
html:root[data-theme="dark"] body #sg5WideRail .f231-nav-it:not(.is-on),
html:root[data-theme="dark"] body #sg5WideRail .f231-rc-empty,
html:root[data-theme="dark"] body #sg5WideRail .f231-my-sub,
html:root[data-theme="dark"] body #sg5WideRail .f231-my-row { color: #C3CCD8 !important; }

/* ══ ⑥ 상단 현재 위치 칩 — 11~12px · 대비 AA ═════════════════════════════════ */
html:root[data-theme] body #a120HeroTab {
  font-size: 11px !important;
  letter-spacing: 0 !important;
  line-height: 1.25 !important;
}
html:root[data-theme] body #a120HeroSec {
  font-size: 12px !important;
  letter-spacing: -.01em !important;
  line-height: 1.25 !important;
}
html:root[data-theme="light"] body #a120HeroTab { color: #005FCC !important; }
html:root[data-theme="dark"] body #a120HeroTab { color: #9ECBFF !important; }
html:root[data-theme="light"] body #a120HeroSec { color: #1D1D1F !important; }
html:root[data-theme="dark"] body #a120HeroSec { color: #F2F2F7 !important; }

/* ══ ② 학군 탭 접기 — 숨긴 줄은 확실히 숨김 (데이터는 DOM 에 그대로) ══════════ */
html:root[data-theme] body #schoolLife .sl-item[hidden] { display: none !important; }

/* ══ ③ 도보 카드 '자세히 보기' 토글 2종 문구 (JS 가 문구를 채움) ══════════════ */
html:root[data-theme] body #walkCommute details.sg5src > summary span { font-weight: 800; }

/* ══ ④ 고도 변화 SVG 라벨 8.5px → 10.5px (잘림·겹침 방지) ═══════════════════ */
html:root[data-theme] body #walkCommute svg.wk-prof text.wk-lb2 {
  font-size: 11px !important;
  font-weight: 800 !important;
}

/* ══ ④ 숫자 자간(tnum) 교정 — v526·v528 규칙을 #walkCommute·#schoolLife 에도 ═══ */
html:root[data-theme] body #walkCommute,
html:root[data-theme] body #walkCommute *,
html:root[data-theme] body #schoolLife,
html:root[data-theme] body #schoolLife * {
  letter-spacing: normal !important;
  font-variant-numeric: normal !important;
  text-rendering: auto !important;
  font-feature-settings: "kern" 1 !important;
}
/* 4차 — 400 굵기 본문만 450 보정한다. 600~900 굵은 요소(sl-meta·sl-tile-s·sl-asub·
   sl-sharemsg·sl-gmore·wk-errand-i small)는 450 이 덮으면 얇아지므로 넣지 않는다. */
html:root[data-theme] body #walkCommute .wk-sub,
html:root[data-theme] body #walkCommute .wk-src {
  font-variation-settings: "wght" 450 !important;
}

/* ══ ⑤ 44×44 터치 — 새 소식 배너 보기·✕ ═══════════════════════════════════════ */
html:root[data-theme] body #v200NewBanner {
  gap: 4px !important;
  padding: 6px 8px !important;
}
html:root[data-theme] body #v200NewBanner .v200-nb-ic { margin-left: 2px; }
html:root[data-theme] body #v200NbGo,
html:root[data-theme] body #v200NbX {
  flex: 0 0 auto !important;
  min-width: 44px !important;
  min-height: 44px !important;
  width: auto !important;
  height: 44px !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  padding: 0 6px !important;
  box-sizing: border-box !important;
}
html:root[data-theme] body #v200NbGo { font-size: .72rem !important; }
html:root[data-theme] body #v200NbX { font-size: .9rem !important; }

/* ══ ⑤ 44×44 터치 — 오늘의 신문 '전체 ›' (위쪽 여백으로, 아래 기사와 겹침 0) ═══ */
html:root[data-theme] body #sg5npAll {
  position: relative !important;
  /* v359 가 ::after 를 보고 상자 자체를 46px 로 키우는 것을 막는다 — 보이는 크기는 그대로 */
  min-width: 0 !important;
  min-height: 0 !important;
}
html:root[data-theme] body #sg5npAll::after {
  content: "" !important;
  position: absolute !important;
  left: 50% !important;
  top: -14px !important;
  bottom: auto !important;
  width: 44px !important;
  height: 44px !important;
  margin: 0 !important;
  transform: translateX(-50%) !important;
  border-radius: 0 !important;
  background: transparent !important;
}

/* ══ ⑤ 44×44 터치 — 자주 쓰는 메뉴 '전체 N개 ›' 점검 보강 ═══════════════════ */
html:root[data-theme] body #sg5QuickAllBtn { min-width: 44px !important; }

/* ══ ⑤ 44×44 터치 — 연락·지도 미니 타일 (.ct-act) : 실제 상자 44×44 · 겹침 0 ══ */
html:root[data-theme] body .ct-acts { gap: 6px !important; }  /* v529 4차 — 44px 타일 사이 6px 여유(오터치 방지) */
html:root[data-theme] body .ct-acts .ct-act {
  width: 44px !important;
  min-width: 44px !important;
  min-height: 44px !important;
  justify-content: center !important;
}
html:root[data-theme] body .ct-acts .ct-act::after { content: none !important; display: none !important; }

/* ══ ⑤ 44×44 터치 — 퀵메뉴 페이지 점 (.an-qdot) : 상자 44×44, 보이는 점은 6px ═══ */
html:root[data-theme] body #anQuickDots { gap: 0 !important; }
html:root[data-theme] body #anQuickDots .an-qdot {
  width: 44px !important;
  height: 44px !important;
  min-width: 44px !important;
  min-height: 44px !important;
  padding: 19px !important;
  box-sizing: border-box !important;
  border-radius: 999px !important;
  background-clip: content-box !important;
  -webkit-background-clip: content-box !important;
}
html:root[data-theme] body #anQuickDots .an-qdot.is-on {
  width: 44px !important;
  height: 44px !important;
  padding: 19px 13px !important;
}
html:root[data-theme] body #anQuickDots .an-qdot::after { content: none !important; display: none !important; }

/* 퀵메뉴 화살표 — 상자는 28px 그대로, ::after 44×44 (기존 규칙 확인·고정) */
html:root[data-theme] body #anQuickPrev::after,
html:root[data-theme] body #anQuickNext::after {
  content: "" !important;
  position: absolute !important;
  left: 50% !important;
  top: 50% !important;
  width: 44px !important;
  height: 44px !important;
  margin: -22px 0 0 -22px !important;
  transform: none !important;
  border-radius: 999px !important;
  background: transparent !important;
}

/* ══════════════════════════════════════════════════════════════════════════════
   ↓ v529 4차 7대 고도화(감사 v528 후보) — 숫자 자간 잔여 화면 통일 · 400 본문 가변축 보정
   ══════════════════════════════════════════════════════════════════════════════ */
/* ══ ② 숫자 자간 — 학군·생활권 (#schoolLife) ═════════════════════════════════ */
html:root[data-theme] body #schoolLife,
html:root[data-theme] body #schoolLife * {
  letter-spacing: normal !important;
  font-variant-numeric: normal !important;
  text-rendering: auto !important;
  font-feature-settings: "kern" 1 !important;
}

/* ══ ② 숫자 자간 — 지도 구역 시트 KPI·단계 날짜 (#jbSheet) ═══════════════════ */
html:root[data-theme] body #jbSheet .jb-kpi,
html:root[data-theme] body #jbSheet .jb-kpi *,
html:root[data-theme] body #jbSheet .jb-step em {
  letter-spacing: normal !important;
  font-variant-numeric: normal !important;
  text-rendering: auto !important;
  font-feature-settings: "kern" 1 !important;
}

/* ══ ② 숫자 자간 — 시세 › 분양·빅데이터 (#mkt-sale · 분양 캘린더 · 지역분석) ══ */
html:root[data-theme] body #pane-market #mkt-sale,
html:root[data-theme] body #pane-market #mkt-sale * {
  letter-spacing: normal !important;
  font-variant-numeric: normal !important;
  text-rendering: auto !important;
  font-feature-settings: "kern" 1 !important;
}

/* ══ ② 숫자 자간 — 소통 › 출석 (#attendance) ════════════════════════════════ */
html:root[data-theme] body #pane-lounge #attendance,
html:root[data-theme] body #pane-lounge #attendance * {
  letter-spacing: normal !important;
  font-variant-numeric: normal !important;
  text-rendering: auto !important;
  font-feature-settings: "kern" 1 !important;
}

/* ══ ② 숫자 자간 — 두 단지 시세 비교 시트 (#sg5PriceCmpSheet · v459) ═══════════ */
html:root[data-theme] body #sg5PriceCmpSheet,
html:root[data-theme] body #sg5PriceCmpSheet * {
  letter-spacing: normal !important;
  font-variant-numeric: normal !important;
  text-rendering: auto !important;
  font-feature-settings: "kern" 1 !important;
}

/* 400 굵기 leaf 본문 — 가변축 450 보정(v528 규칙, 자식 굵은 글씨는 건드리지 않음) */
html:root[data-theme] body .sg5v529-w450 {
  font-variation-settings: "wght" 450 !important;
}

`;

  function injectCss() {
    var el = D.getElementById('sg5V529Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V529Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== 'v529') {
      el.textContent = CSS;
      el.setAttribute('data-v', 'v529');
    }
  }

  /* ── ① 사이드바 빠른 목차 — myReport·schoolLife 누락 시 보강 ────────────── */
  function goJump(id) {
    try {
      if (typeof W.sg5JumpTo === 'function') { W.sg5JumpTo(id, { flash: true }); return; }
    } catch (e) {}
    var el = D.getElementById(id);
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function enhanceRailNav() {
    var nav = D.getElementById('f231RailNav');
    if (!nav) return;
    function addAfter(anchorGo, id, icon, label) {
      if (nav.querySelector('[data-go="' + id + '"]')) return;
      var b = D.createElement('button');
      b.type = 'button';
      b.className = 'f231-nav-it';
      b.setAttribute('data-go', id);
      b.innerHTML = '<svg class="ic" aria-hidden="true" focusable="false"><use href="#' + icon + '"></use></svg><span class="f231-nav-l">' + label + '</span>';
      var anchor = anchorGo ? nav.querySelector('[data-go="' + anchorGo + '"]') : null;
      if (anchor && anchor.parentNode === nav) nav.insertBefore(b, anchor.nextSibling);
      else nav.appendChild(b);
      b.addEventListener('click', function () { goJump(id); });
    }
    var first = nav.firstElementChild;
    if (first && !nav.querySelector('[data-go="myReport"]')) {
      var b = D.createElement('button');
      b.type = 'button';
      b.className = 'f231-nav-it';
      b.setAttribute('data-go', 'myReport');
      b.innerHTML = '<svg class="ic" aria-hidden="true" focusable="false"><use href="#i-v504-report"></use></svg><span class="f231-nav-l">내 집 리포트</span>';
      nav.insertBefore(b, first);
      b.addEventListener('click', function () { goJump('myReport'); });
    }
    addAfter('news', 'schoolLife', 'i-v527-school', '학군·생활상권');
  }

  /* ── ③ #walkCommute 안 '자세히 보기' 토글 2개 — 무엇이 열리는지 구분 ──────── */
  function labelWalkDetails() {
    var wk = D.getElementById('walkCommute');
    if (!wk) return;
    var list = wk.querySelectorAll('details.sg5src');
    for (var i = 0; i < list.length; i++) {
      var d = list[i];
      var sp = d.querySelector('summary span');
      if (!sp) continue;
      var inCard = false;
      try { inCard = !!d.closest('.ig2-walk-card'); } catch (e) {}
      var want = inCard ? '도보 시간 출발점·기준 보기' : '구역 고도·산정 기준 보기';
      if (sp.textContent !== want) sp.textContent = want;
    }
  }

  /* ── ③ MY BOX → 내 집 리포트 명칭 통일 (사용자 노출 텍스트만) ────────────── */
  var SKIP_PARENT = /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|TITLE|OPTION|CODE|PRE)$/;
  function normalizeNaming() {
    if (!D.body || !D.createTreeWalker) return;
    var w = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT, null, false);
    var n, changed = [];
    while ((n = w.nextNode())) {
      var v = n.nodeValue;
      if (!v || v.indexOf('MY BOX') === -1) continue;
      var p = n.parentElement;
      if (!p) continue;
      var tag = (p.tagName || '').toUpperCase();
      if (SKIP_PARENT.test(tag)) continue;
      try { if (p.closest && p.closest('script,style,noscript,textarea,title')) continue; } catch (e) {}
      var nv = v
        .replace(/내 분담금\s*\(MY BOX\)/g, '내 분담금 설정')
        .replace(/MY BOX/g, '내 집 리포트');
      if (nv !== v) { changed.push([n, nv]); }
    }
    for (var i = 0; i < changed.length; i++) changed[i][0].nodeValue = changed[i][1];
  }

  /* ── 4차 ② 숫자 자간 — 400 굵기 leaf 본문만 가변축 450 (자식 굵은 글씨 보호) ── */
  var ROOTS = '#schoolLife, #pane-market #mkt-sale, #jbSheet, #pane-lounge #attendance, #sg5PriceCmpSheet';
  function markThin() {
    var roots = D.querySelectorAll(ROOTS);
    for (var i = 0; i < roots.length; i++) {
      var root = roots[i];
      if (!root || !root.getClientRects || !root.getClientRects().length) continue;
      var all = root.querySelectorAll('*');
      for (var j = 0; j < all.length; j++) {
        var e = all[j];
        if (e.children.length || e.classList.contains('sg5v529-w450')) continue;
        var tx = e.textContent || '';
        if (!/\d/.test(tx)) continue;
        var w = 400;
        try { w = parseInt(getComputedStyle(e).fontWeight, 10) || 400; } catch (err) { continue; }
        if (w > 450) continue;
        e.classList.add('sg5v529-w450');
      }
    }
  }
  var THIN_T = 0;
  function scheduleThin() {
    clearTimeout(THIN_T);
    THIN_T = setTimeout(function () { try { markThin(); } catch (e) {} }, 180);
  }
  if (D.addEventListener) {
    D.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('.rv-tab,.rv-subtab,.sg5-uni-t,[data-nav-action],#sg5CmpOpen')) {
        scheduleThin(); setTimeout(scheduleThin, 800);
      }
    }, true);
  }
  if (W.MutationObserver) {
    try {
      var thinMo = new W.MutationObserver(function () { scheduleThin(); });
      var thinRoots = D.querySelectorAll(ROOTS);
      for (var ti = 0; ti < thinRoots.length; ti++) thinMo.observe(thinRoots[ti], { childList: true, subtree: true });
    } catch (eThin) {}
  }

  /* ── 보정 실행 ─────────────────────────────────────────────────────────────── */
  function runAll() {
    injectCss();
    try { scheduleThin(); } catch (eThin2) {}
    try { enhanceRailNav(); } catch (e) {}
    try { labelWalkDetails(); } catch (e2) {}
    try { normalizeNaming(); } catch (e3) {}
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', runAll);
  else runAll();
  [120, 350, 700, 1200, 2000, 3200, 4500].forEach(function (ms) { setTimeout(runAll, ms); });

  /* 다른 스크립트가 문구·토글을 다시 그리면 한 번 더 — 기록을 걸러 모아서 처리
     (본문 전체를 매번 훑지 않고, MY BOX 텍스트 변화·#walkCommute 변화만 반응) */
  if (W.MutationObserver) {
    var timer = 0, pendingLabel = false, pendingName = false;
    function hasMyBox(node) {
      if (!node) return false;
      if (node.nodeType === 3) return node.nodeValue.indexOf('MY BOX') > -1;
      if (node.nodeType !== 1) return false;
      try { return (node.textContent || '').indexOf('MY BOX') > -1; } catch (e) { return false; }
    }
    function flush() {
      timer = 0;
      try { enhanceRailNav(); } catch (e) {}
      if (pendingLabel) { pendingLabel = false; try { labelWalkDetails(); } catch (e2) {} }
      if (pendingName) { pendingName = false; try { normalizeNaming(); } catch (e3) {} }
    }
    function schedule(ms) {
      if (timer) return;
      timer = setTimeout(flush, ms || 140);
    }
    try {
      new W.MutationObserver(function (muts) {
        var labelHit = false, nameHit = false;
        for (var i = 0; i < muts.length; i++) {
          var mu = muts[i];
          if (mu.type === 'characterData') {
            if (mu.target && mu.target.nodeValue && mu.target.nodeValue.indexOf('MY BOX') > -1) nameHit = true;
            try { if (mu.target && mu.target.parentElement && mu.target.parentElement.closest('#walkCommute')) labelHit = true; } catch (e0) {}
          } else if (mu.type === 'childList') {
            if (mu.target && mu.target.id === 'walkCommute') labelHit = true;
            for (var j = 0; j < mu.addedNodes.length; j++) {
              var an = mu.addedNodes[j];
              if (hasMyBox(an)) nameHit = true;
              try {
                if (an.nodeType === 1 && (an.matches && an.matches('#walkCommute, #walkCommute *'))) labelHit = true;
                if (an.nodeType === 1 && an.querySelector && an.querySelector('details.sg5src')) {
                  if (an.closest && an.closest('#walkCommute')) labelHit = true;
                }
              } catch (e1) {}
            }
          }
        }
        if (nameHit) pendingName = true;
        if (labelHit) pendingLabel = true;
        if (nameHit || labelHit) schedule(nameHit ? 120 : 220);
      }).observe(D.body || D.documentElement, { childList: true, subtree: true, characterData: true });
    } catch (e4) {}
  }
  W.__sg5v529rescan = runAll;
})();
