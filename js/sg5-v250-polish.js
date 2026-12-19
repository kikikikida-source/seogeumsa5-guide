/* ═══════════════════════════════════════════════════════════════════════════
   v250 · 체계적 깔끔함 정리 + 애플식 내비·핵심요약
   ───────────────────────────────────────────────────────────────────────────
   ① 여백·모서리·타이포 위계 통일 — 섹션/카드 모서리를 2단(섹션 20 · 카드 14)로,
      제목을 2단(본문 섹션 1.44rem · 유틸 카드 1.08rem)으로 모으고,
      눈에 띄게 어긋난 섹션 4곳의 여백을 기준값(18px 16px · 14px)으로 맞춘다.
   ② 겹치는 캡슐·알약 덜어내기 — 신문 모달에만 걸려 있던 '떠 있는 알약 숨김'을
      모든 모달·PDF 뷰어로 넓히고, 내용 탭에서는 목차 알약(a246)을 감춘다
      (같은 목차를 탭 상단 칩 바가 대신하고, 칩 바 끝 '목차'가 그 시트를 연다).
      MY BOX 캡슐은 탭 상단 내비 아래로 내려 겹치지 않게 한다.
   ③ 탭 상단 한 줄 목차 바 — 내용 탭 4곳 상단에 핵심 4~5개 영역으로 바로 가는
      칩 바를 붙이고, 서브탭 세그먼트와 함께 한 덩어리로 sticky 처리한다.
   ④ 핵심 수치 2열 요약 타일 — 홈 '단지 정보'를 애플 스펙 그리드(2열·6칸)로.
      금액 3칸은 분담금 계산기·안전마진의 실제 값을 그대로 비춘다.
   ⑤ 남은 절차 4단계 타임라인은 index.html(#remainFlow)에 정적으로 넣었다.

   · 새 api/*.js 없음 · 저장하는 개인 입력 없음
   · v245~v249(검색 도킹·진동 차단·신문 모달)는 건드리지 않는다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v250) return;
  window.__sg5v250 = 1;

  var V = 'v250';
  var D = document;
  function $(id) { return D.getElementById(id); }
  function each(list, fn) { for (var i = 0; i < list.length; i++) fn(list[i], i); }

  /* 탭별 목차 칩 — [이동할 섹션 id, 칩 이름] (해당 탭의 실제 섹션만) */
  var CHIPS = {
    biz: [['scheduleCal', '일정'], ['sun3d', '일조'], ['progress', '단계'], ['calc', '분담금'], ['fundPlan', '자금'], ['compare', '비교']],
    /* v492 — 구 #bigdata(수요·입주 물량) 섹션 삭제 → 큰 데이터 섹션(#sg5MarketDataAnalysis)으로 연결 */
    market: [['daily', '실거래'], ['news', '뉴스'], ['neighbor', '속보'], ['busanPreSaleCal', '분양'], ['sg5MarketDataAnalysis', '빅데이터']],
    docs: [['busanEdu', '강의'], ['archive', '자료실'], ['v4meeting', '회의록'], ['v4poll', '투표'], ['faq', 'FAQ']],
    lounge: [['sg5QaBox', 'Q&A'], ['attendance', '출석'], ['loungeHealthQuiz', '퀴즈'], ['fortune', '사주'], ['aiLounge', 'AI 사랑방']]
  };
  var TAB_LABEL = { biz: '사업·계산', market: '시세·뉴스', docs: '소통', lounge: '소통' };

  var CSS = `
/* ── ① 여백·모서리·타이포 위계 ───────────────────────────────────────────── */
html:root body .rv-pane .section {
  border-radius: 20px;
}
/* 눈에 띄게 어긋나 있던 섹션들만 기준값으로 */
html:root body .rv-pane #taxDiagnosis.section { padding: 18px 16px; margin-bottom: 14px; }
html:root body .rv-pane #sg5SunlightGuide.section { margin-bottom: 14px; }
html:root body .rv-pane #safetyMargin.section { padding: 18px 16px; margin-bottom: 14px; }
/* 카드 모서리 2단 — 섹션 20 · 안쪽 카드 14 */
html:root body .an-stat,
html:root body .ap-card,
html:root body .rg-card,
html:root body .dtl-card,
html:root body .v2-fact,
html:root body .sm-kpi-card,
html:root body .sm-table-card,
html:root body .sm-chart-card,
html:root body .sc-card,
html:root body .ph-card,
html:root body .faq-item,
html:root body .gallery-card,
html:root body .np-item,
html:root body .loc-facts,
html:root body .v4-poll-card,
html:root body .v4-poll-opt,
html:root body .bz-card {
  border-radius: 14px;
}
/* 제목 위계 2단 — 본문 섹션 / 유틸 카드 */
html:root body .rv-pane .section.v250-t2 > h2,
html:root body .rv-pane .section.v250-t2 > h2.ap-h2 {
  font-size: 1.08rem !important;
  line-height: 1.42 !important;
  letter-spacing: -0.035em !important;
  margin: 0 0 10px !important;
}
html:root body .rv-pane .section.v250-t2 > .section-kicker { margin-bottom: 6px; }
/* 킥커 → 제목 → 설명 → 내용 사이 리듬을 한 값으로 */
html:root body .rv-pane .section > .section-kicker { margin-bottom: 8px; }
html:root body .rv-pane .section > h2 { margin-bottom: 10px; }
html:root body .rv-pane .section > .section-desc { margin-bottom: 18px; }
html:root body .rv-pane .section.v250-t2 > .section-desc { margin-bottom: 12px; }

/* ── ③ 탭 상단 한 줄 목차 바 ─────────────────────────────────────────────── */
.v250-nav {
  position: sticky;
  top: var(--sg5-hdr-h, 89px);
  z-index: 60;
  margin: 0 calc(-1 * var(--v250-bleed, 16px)) 10px;
  padding: 8px var(--v250-bleed, 16px) 2px;
  background: rgba(246, 248, 251, .97);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  backdrop-filter: blur(18px) saturate(160%);
  box-shadow: inset 0 -1px 0 rgba(15, 23, 42, .06), 0 10px 16px -18px rgba(15, 23, 42, .45);
}
:root[data-theme="dark"] .v250-nav { background: rgba(18, 22, 28, .97); box-shadow: inset 0 -1px 0 rgba(255, 255, 255, .07); }
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .v250-nav { background: #F6F8FB; }
  :root[data-theme="dark"] .v250-nav { background: #12161C; }
}
/* 서브탭 세그먼트는 이 덩어리 안에서 한 줄만 차지한다 */
.v250-nav > .rv-subtabs { margin: 0 0 6px; }
.v250-chips {
  display: flex;
  align-items: center;
  gap: 2px;
  margin: 0;
  padding: 0 0 4px;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior-x: contain;
}
.v250-chips::-webkit-scrollbar { display: none; }
.v250-chip {
  position: relative;
  flex: 0 0 auto;
  height: 32px;
  padding: 0 10px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--ap-dim, #6B7280);
  font-family: inherit;
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  white-space: nowrap;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: color 200ms var(--ap-ease-soft, ease), background-color 200ms var(--ap-ease-soft, ease);
}
.v250-chip:active { background: rgba(120, 120, 128, .12); }
.v250-chip.is-on { color: var(--ap-blue, #007AFF); font-weight: 700; }
.v250-chip.is-on::after {
  content: "";
  position: absolute;
  left: 10px; right: 10px; bottom: 2px;
  height: 2px; border-radius: 2px;
  background: currentColor;
}
.v250-chip.is-toc { margin-left: auto; padding: 0 8px; color: var(--ap-dim-2, #9CA3AF); }
.v250-chip.is-toc svg { width: 15px; height: 15px; display: block; }
:root[data-theme="dark"] .v250-chip { color: #AEB8C4; }
:root[data-theme="dark"] .v250-chip.is-on { color: #6FB4FF; }
/* MY BOX 캡슐 — 내용 탭에서는 감춘다(같은 세 수치를 홈 핵심 수치 타일과 MY BOX 카드가
   이미 보여 주고, 떠 있는 캡슐이 섹션 제목을 덮었다). 홈에서는 그대로 쓴다. */
body:not([data-rv-tab="home"]) #sg5StickyKpiCapsule {
  opacity: 0 !important;
  pointer-events: none !important;
}
/* sticky 내비가 차지하는 만큼 점프 착지 여백도 늘린다 */
html:root body .rv-pane:not(#pane-home) .section,
html:root body .rv-pane:not(#pane-home) .rv-free {
  scroll-margin-top: calc(var(--sg5-hdr-h, 89px) + var(--v250-nav-h, 86px) + 14px) !important;
}
/* 내용 탭에서는 머리 위 미니 칩(a120Hero)을 감춘다 —
   새 칩 바와 같은 자리에 겹쳐 서브탭 글자를 덮었다. 홈에서는 그대로 둔다. */
body:not([data-rv-tab="home"]) #a120Hero {
  opacity: 0 !important;
  pointer-events: none !important;
}

/* ── ② 떠 있는 알약·캡슐은 모든 모달·PDF 뷰어 위에서 숨긴다 ─────────────── */
body.sg5-v250-overlay .a246-pill,
body.sg5-v250-overlay #sg5StickyKpiCapsule,
body.sg5-v250-overlay .f231-cap,
body.sg5-v250-overlay .to-top,
body.sg5-v250-overlay .f231-bar {
  opacity: 0 !important;
  pointer-events: none !important;
  transition: opacity .16s ease;
}

/* ── ④ 핵심 수치 2열 요약 타일 ──────────────────────────────────────────── */
.section.v250-spec { padding: 20px 16px 16px; }
.v250-spec-grid { gap: 8px; margin-top: 12px; }
.v250-spec-grid .an-stat {
  display: block;
  position: relative;
  min-width: 0;
  overflow: hidden;
  padding: 15px 14px 13px;
  border-radius: 14px;
  background: var(--an-soft, #F4F7FA);
  text-decoration: none;
  color: inherit;
  -webkit-tap-highlight-color: transparent;
  transition: transform 180ms var(--ap-ease, ease), background-color 200ms var(--ap-ease-soft, ease);
}
.v250-spec-grid .an-stat:active { transform: scale(.985); }
.v250-spec-grid .an-stat span {
  display: block;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--ap-dim, #6B7280);
}
.v250-spec-grid .an-stat b {
  display: block;
  margin-top: 5px;
  font-size: clamp(0.96rem, 4.3vw, 1.16rem);
  font-weight: 800;
  letter-spacing: -0.045em;
  line-height: 1.2;
  color: var(--ap-ink, #101828);
  font-variant-numeric: tabular-nums;
  /* 아주 크게·좁은 폭에서는 숫자를 자르지 않고 두 줄로 내린다 */
  white-space: normal;
  word-break: keep-all;
  overflow-wrap: break-word;
}
.v250-spec-grid .an-stat b em {
  font-style: normal;
  margin-left: 2px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--ap-dim, #6B7280);
}
.v250-spec-grid .an-stat small {
  display: block;
  margin-top: 4px;
  font-size: 0.65rem;
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: -0.01em;
  color: var(--ap-dim-2, #98A2B3);
  white-space: normal;
  word-break: keep-all;
}
.v250-spec-grid .an-stat.is-up b { color: #0B7A45; }
:root[data-theme="dark"] .v250-spec-grid .an-stat { background: rgba(255, 255, 255, .06); }
:root[data-theme="dark"] .v250-spec-grid .an-stat b { color: #F2F5F9; }
:root[data-theme="dark"] .v250-spec-grid .an-stat.is-up b { color: #4ADE9B; }
.v250-spec-src {
  margin: 10px 2px 0;
  font-size: 0.65rem;
  font-weight: 500;
  line-height: 1.5;
  letter-spacing: -0.01em;
  color: var(--ap-dim-2, #98A2B3);
  word-break: keep-all;
}

/* ── ⑤ 남은 절차 4단계 타임라인 ─────────────────────────────────────────── */
.v250-rem-list {
  list-style: none;
  margin: 4px 0 0;
  padding: 0;
  position: relative;
}
.v250-rem {
  position: relative;
  display: flex;
  gap: 12px;
  padding: 0 0 16px;
}
.v250-rem:last-child { padding-bottom: 2px; }
/* 세로 연결선 — 마지막 단계 뒤로는 그리지 않는다 */
.v250-rem:not(:last-child)::before {
  content: "";
  position: absolute;
  left: 13px;
  top: 28px;
  bottom: 2px;
  width: 2px;
  border-radius: 2px;
  background: var(--ap-hair, rgba(17, 24, 39, .1));
}
.v250-rem-n {
  flex: 0 0 auto;
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border-radius: 999px;
  border: 2px solid var(--ap-hair, rgba(17, 24, 39, .12));
  background: var(--ap-tile, #fff);
  color: var(--ap-dim, #6B7280);
  font-size: 0.78rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  z-index: 1;
}
.v250-rem.is-next .v250-rem-n {
  border-color: #1688F0;
  color: #1688F0;
  box-shadow: 0 0 0 4px rgba(22, 136, 240, .12);
}
.v250-rem-b { min-width: 0; padding-top: 2px; }
.v250-rem-h {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}
.v250-rem-h b {
  font-size: 0.92rem;
  font-weight: 700;
  letter-spacing: -0.035em;
  color: var(--ap-ink, #101828);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.v250-rem-bd {
  flex: 0 0 auto;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(120, 120, 128, .14);
  color: #5B6470;
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  line-height: 1.6;
}
.v250-rem-bd.is-next { background: rgba(22, 136, 240, .12); color: #0B63C5; }
.v250-rem-b p {
  margin: 5px 0 0;
  font-size: 0.77rem;
  font-weight: 500;
  line-height: 1.6;
  letter-spacing: -0.012em;
  color: var(--ap-dim, #6B7280);
  word-break: keep-all;
}
.v250-rem-note {
  margin: 12px 0 0;
  padding-top: 12px;
  border-top: 1px solid var(--ap-hair, rgba(17, 24, 39, .08));
  font-size: 0.68rem;
  font-weight: 500;
  line-height: 1.55;
  letter-spacing: -0.01em;
  color: var(--ap-dim-2, #98A2B3);
  word-break: keep-all;
}
.v250-rem-note a { color: #1688F0; font-weight: 700; text-decoration: none; }
:root[data-theme="dark"] .v250-rem-n { background: #1B2027; }
:root[data-theme="dark"] .v250-rem-h b { color: #F2F5F9; }
:root[data-theme="dark"] .v250-rem-bd { background: rgba(255, 255, 255, .1); color: #C7CDD6; }
:root[data-theme="dark"] .v250-rem-bd.is-next { background: rgba(10, 132, 255, .22); color: #8CC4FF; }
:root[data-theme="dark"] .v250-rem-b p { color: #AEB8C4; }

/* ── 다크모드 · 신문 모달 페이지 번호 ───────────────────────────────────── */
html[data-theme="dark"] #newsModalCard .nm-flip-count { color: rgba(235, 240, 248, .66) !important; }
html[data-theme="dark"] #newsModalCard .nm-flip-count b { color: #F4F7FB !important; }
html[data-theme="dark"] #newsModalCard .nm-flip-hint { color: rgba(235, 240, 248, .55) !important; }

@media (prefers-reduced-motion: reduce) {
  .v250-chip, .v250-spec-grid .an-stat { transition: none !important; }
}
`;

  function injectCss() {
    var el = $('sg5V250Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V250Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== V) { el.textContent = CSS; el.setAttribute('data-v', V); }
  }

  /* ══════════════════════════════════════════════════════════════════════════
     ① 제목 위계 태깅 — 본문 섹션(t1) / 유틸 카드(t2)
     ══════════════════════════════════════════════════════════════════════════ */
  function tagTiers() {
    var secs = D.querySelectorAll('.rv-pane .section');
    each(secs, function (s) {
      if (s.classList.contains('v250-spec') || s.classList.contains('v250-remain')) return;
      var own = null;
      for (var i = 0; i < s.children.length; i++) {
        var c = s.children[i];
        if (c.tagName === 'H2') { own = c; break; }
        if (c.classList && (c.classList.contains('ap-head') || c.classList.contains('sc-hero'))) { own = null; break; }
      }
      var big = false;
      if (own) {
        var cls = own.className || '';
        /* 큰 활자를 쓰는 자체 히어로(일정 캘린더 등)는 그대로 둔다 */
        big = /sc-h2|ap-hero|hero-h/.test(cls);
      }
      s.classList.toggle('v250-t2', !!own && !big && !s.classList.contains('sc-hero'));
      s.classList.toggle('v250-t1', !own || big);
    });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     구조 정돈 — '자료·투표'와 '사랑방·쉼터' 패널만 <main id=rvPanes> 밖(body)에
     있어, 두 탭에서만 제목 아래에 아무것도 없는 90px 띠가 남고 글자 크기 확대
     (zoom)도 적용되지 않았다. 다른 탭과 같은 부모로 옮겨 여백을 맞춘다.
     ══════════════════════════════════════════════════════════════════════════ */
  function fixPaneNesting() {
    var main = $('rvPanes');
    if (!main) return;
    ['docs', 'lounge'].forEach(function (t) {
      var pane = $('pane-' + t);
      if (pane && pane.parentElement !== main) main.appendChild(pane);
    });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     ③ 탭 상단 한 줄 목차 바 (서브탭 세그먼트와 함께 sticky)
     ══════════════════════════════════════════════════════════════════════════ */
  var NAVS = {};

  function buildNav(tab) {
    var pane = $('pane-' + tab);
    if (!pane) return null;
    var old = pane.querySelector('.v250-nav');
    if (old && old.getAttribute('data-tab') === tab) return old;

    var subs = pane.querySelector(':scope > .rv-subtabs');
    var nav = old || D.createElement('div');
    nav.className = 'v250-nav';
    nav.setAttribute('data-tab', tab);

    if (subs && subs.parentElement !== nav) {
      pane.insertBefore(nav, subs);
      nav.appendChild(subs);
    } else if (nav.parentElement !== pane) {
      pane.insertBefore(nav, pane.firstChild);
    }

    var chips = nav.querySelector('.v250-chips-in');
    if (!chips) {
      chips = D.createElement('nav');
      chips.className = 'v250-chips';
      chips.setAttribute('aria-label', TAB_LABEL[tab] + ' 바로가기');
      var inner = D.createElement('div');
      inner.className = 'v250-chips-in';
      inner.style.cssText = 'display:flex;align-items:center;gap:2px;min-width:100%';
      var list = CHIPS[tab] || [];
      list.forEach(function (pair) {
        var b = D.createElement('button');
        b.type = 'button';
        b.className = 'v250-chip';
        b.setAttribute('data-v250-jump', pair[0]);
        b.textContent = pair[1];
        b.addEventListener('click', function (e) {
          e.preventDefault();
          try { if (navigator.vibrate) navigator.vibrate(5); } catch (er) {}
          jumpFromChip(pair[0]);
        });
        inner.appendChild(b);
      });
      /* 목차 알약 대신 — 같은 '전체 목차' 시트를 연다 */
      var toc = D.createElement('button');
      toc.type = 'button';
      toc.className = 'v250-chip is-toc';
      toc.setAttribute('aria-label', TAB_LABEL[tab] + ' 전체 목차 열기');
      toc.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h11M4 17h7"/></svg>';
      toc.addEventListener('click', function (e) {
        e.preventDefault();
        var pill = $('a246Pill');
        if (pill) { pill.style.pointerEvents = 'auto'; pill.click(); pill.style.pointerEvents = ''; }
      });
      inner.appendChild(toc);
      chips.appendChild(inner);
      nav.appendChild(chips);
    }
    NAVS[tab] = nav;
    return nav;
  }

  function buildAllNavs() {
    Object.keys(CHIPS).forEach(function (t) { try { buildNav(t); } catch (e) {} });
    measureNav();
  }

  /* 칩에서 이동 — 제목이 sticky 내비에 가리지 않도록 착지 여백을 그때그때 맞춘다 */
  function jumpFromChip(id) {
    var el = $(id);
    if (!el) return;
    var nav = D.querySelector('.rv-pane.is-active .v250-nav');
    var hd = $('rvHeader');
    var hdr = hd ? hd.getBoundingClientRect().height : 72;
    /* 스크롤이 시작되면 헤더는 조금 줄어든다 (ap-scrolled) */
    var hdrMin = Math.max(48, Math.round(hdr) - 16);
    var nh = nav ? nav.offsetHeight : 0;
    var prev = el.style.scrollMarginTop;
    el.style.scrollMarginTop = (hdrMin + nh + 12) + 'px';
    if (window.sg5JumpTo) window.sg5JumpTo(id, { flash: false });
    else { try { el.scrollIntoView({ block: 'start' }); } catch (e) {} }
    /* 글자 크기 확대(zoom)에서는 CSS 여백과 화면 픽셀이 어긋나 몇 px 가릴 수 있다.
       착지가 끝난 뒤 실제 위치를 한 번 재서 내비 아래로 정확히 내려 준다. */
    var jumpAt = Date.now();
    [1500, 2600, 3600].forEach(function (ms) {
      setTimeout(function () {
        try {
          if (window.__sg5UserScrollAt && window.__sg5UserScrollAt > jumpAt) return;
          var n2 = D.querySelector('.rv-pane.is-active .v250-nav');
          if (!n2) return;
          var nb = n2.getBoundingClientRect().bottom;
          var tp = el.getBoundingClientRect().top;
          if (tp < nb + 4) window.scrollBy(0, Math.round(tp - (nb + 4)));
        } catch (e) {}
      }, ms);
    });
    setTimeout(function () { el.style.scrollMarginTop = prev || ''; }, 2600);
  }

  /* 내비 실제 높이를 CSS 변수로 — 점프 착지 여백·캡슐 자리 계산에 쓴다 */
  var navH = 0;
  function measureNav() {
    /* v273 — 전환 중에는 내비 높이를 다시 재지 않는다(PDF 여백 계산은 끝나고 한 번) */
    if (window.SG5Smooth && SG5Smooth.pause(measureNav)) return;
    var active = D.querySelector('.rv-pane.is-active .v250-nav');
    var h = active ? Math.round(active.getBoundingClientRect().height) : 0;
    if (h > 0 && h !== navH) {
      navH = h;
      D.documentElement.style.setProperty('--v250-nav-h', h + 'px');
    }
    /* 페이지 좌우 여백(풀블리드 계산)도 실제 값에서 */
    var pane = D.querySelector('.rv-pane.is-active') || $('pane-biz');
    if (pane) {
      var pl = parseFloat(getComputedStyle(pane).paddingLeft) || 0;
      var cur = D.documentElement.style.getPropertyValue('--v250-bleed');
      if (pl > 0 && cur !== Math.round(pl) + 'px') D.documentElement.style.setProperty('--v250-bleed', Math.round(pl) + 'px');
    }
  }

  /* 스크롤 위치로 지금 보고 있는 칩 표시 */
  var spy = { raf: 0, last: '' };
  function spyKick() {
    if (spy.raf) return;
    spy.raf = requestAnimationFrame(function () {
      spy.raf = 0;
      spyPaint();
    });
  }
  function spyPaint() {
    /* v273 — 전환 중에는 칩 위치를 재지 않는다 */
    if (window.SG5Smooth && SG5Smooth.pause(spyPaint)) return;
    var pane = D.querySelector('.rv-pane.is-active');
    if (!pane || !pane.id || pane.id === 'pane-home') return;
    var nav = pane.querySelector('.v250-nav');
    if (!nav) return;
    var chips = nav.querySelectorAll('.v250-chip[data-v250-jump]');
    if (!chips.length) return;
    var line = (nav.getBoundingClientRect().bottom || 0) + 24;
    var best = '', bestTop = -1e9;
    each(chips, function (c) {
      var id = c.getAttribute('data-v250-jump');
      var el = $(id);
      if (!el) return;
      var r = el.getBoundingClientRect();
      if (r.height === 0) return;
      if (r.top <= line && r.top > bestTop) { bestTop = r.top; best = id; }
    });
    if (!best) {
      /* 아직 첫 섹션 전이면 첫 칩 */
      best = chips[0].getAttribute('data-v250-jump');
    }
    if (best === spy.last) return;
    spy.last = best;
    each(chips, function (c) {
      var on = c.getAttribute('data-v250-jump') === best;
      c.classList.toggle('is-on', on);
      if (on) c.setAttribute('aria-current', 'true');
      else c.removeAttribute('aria-current');
    });
    /* 활성 칩이 화면 밖이면 가로로 살짝 따라간다 */
    var on = nav.querySelector('.v250-chip.is-on');
    var box = nav.querySelector('.v250-chips');
    if (on && box) {
      var cr = on.getBoundingClientRect(), br = box.getBoundingClientRect();
      if (cr.left < br.left + 4) box.scrollLeft -= (br.left + 4 - cr.left);
      else if (cr.right > br.right - 4) box.scrollLeft += (cr.right - br.right + 4);
    }
  }

  /* ══════════════════════════════════════════════════════════════════════════
     ② 떠 있는 요소 — 모달·PDF 뷰어가 열려 있는 동안 모두 숨긴다
     ══════════════════════════════════════════════════════════════════════════ */
  var EXACT = '#newsModal, #pdfModal, #lightbox, #cmtPhotoModal, #nmImgZoom, #dlModal, #sg5AptModal, #sg5DirZoomModal, #sg5AiChatModal, #sg5MyPageModal, #sg5MemberAdminModal, #sg5AuthModal, #sg5NoticeModal, #sg5QuickEditModal, #sg5ApkSheet, #rvShareSheet, #arcUploadModal, #arcAdminModal, #ownApplyModal, #ownAdminModal, #attModal, #a246Sheet, #v200BriefModal';

  function isOverlayOpen() {
    /* v273 — 우리가 아는 겹침 화면이 열려 있으면 class 만 보고 바로 답한다(rect 읽기 생략) */
    if (window.SG5Smooth && SG5Smooth.overlayOpen()) return true;
    /* v276 — 문서 전체 `.open` 훑기는 요소마다 computed style 을 읽는다.
       200ms 안에 다시 물으면 직전 답을 그대로 준다(그 사이 화면은 바뀌지 않는다). */
    var tNow = Date.now();
    if (isOverlayOpen.__at && tNow - isOverlayOpen.__at < 200) return isOverlayOpen.__v;
    isOverlayOpen.__at = tNow;
    var els = D.querySelectorAll(EXACT);
    var i, e, cs, r;
    for (i = 0; i < els.length; i++) {
      e = els[i];
      if (!e.classList.contains('open') && !e.classList.contains('is-open')) continue;
      if (!e.getClientRects().length) continue;
      cs = getComputedStyle(e);
      if (cs.visibility === 'hidden' || parseFloat(cs.opacity || '1') < 0.05) continue;
      isOverlayOpen.__v = true;
      return true;
    }
    /* 그 밖에 스스로 .open/.is-open 을 다는 전체 화면 오버레이도 잡는다 */
    els = D.querySelectorAll('.open, .is-open');
    for (i = 0; i < els.length; i++) {
      e = els[i];
      cs = getComputedStyle(e);
      if (cs.position !== 'fixed' && cs.position !== 'absolute') continue;
      if (cs.visibility === 'hidden' || parseFloat(cs.opacity || '1') < 0.05) continue;
      r = e.getBoundingClientRect();
      if (r.width >= innerWidth * 0.8 && r.height >= innerHeight * 0.45) { isOverlayOpen.__v = true; return true; }
    }
    isOverlayOpen.__v = false;
    return false;
  }

  var ovTimer = 0;
  function syncOverlay() {
    /* v273 — 전환 모션 중에는 문서 전체 .open 을 훑지 않는다 */
    if (window.SG5Smooth && SG5Smooth.pause(syncOverlay)) return;
    var on = isOverlayOpen();
    if (on !== D.body.classList.contains('sg5-v250-overlay')) {
      D.body.classList.toggle('sg5-v250-overlay', on);
    }
  }
  function overlayKick() {
    if (ovTimer) return;
    ovTimer = setTimeout(function () { ovTimer = 0; try { syncOverlay(); } catch (e) {} }, 60);
  }

  /* ══════════════════════════════════════════════════════════════════════════
     ④ 핵심 수치 타일 — 계산기·안전마진의 실제 값을 그대로 비춘다
     ══════════════════════════════════════════════════════════════════════════ */
  var MIRROR = [
    ['v250SpecPay', 'smKpiSg5Price'],
    ['v250SpecPaySub', 'smKpiSg5Sub'],
    ['v250SpecPrice', 'smKpiCompPrice'],
    ['v250SpecPriceSub', 'smKpiCompSub'],
    ['v250SpecMargin', 'smKpiMarginVal'],
    ['v250SpecMarginSub', 'smKpiMarginSub']
  ];
  function specSync() {
    each(MIRROR, function (pair) {
      var dst = $(pair[0]), src = $(pair[1]);
      if (!dst || !src) return;
      var t = (src.textContent || '').replace(/\s+/g, ' ').trim();
      if (!t) return;
      if (dst.textContent !== t) dst.textContent = t;
    });
  }
  function specWatch() {
    specSync();
    if (!('MutationObserver' in window)) return;
    var mo = new MutationObserver(function () { specSync(); });
    each(MIRROR, function (pair) {
      var src = $(pair[1]);
      if (src) mo.observe(src, { childList: true, characterData: true, subtree: true });
    });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     부팅 · 탭 전환 감시
     ══════════════════════════════════════════════════════════════════════════ */
  var booted = 0;
  function boot() {
    booted = 1;
    try { injectCss(); } catch (e) {}
    try { fixPaneNesting(); } catch (e) {}
    try { tagTiers(); } catch (e) {}
    try { buildAllNavs(); } catch (e) {}
    try { specWatch(); } catch (e) {}
    try { syncOverlay(); } catch (e) {}
  }

  /* 탭이 바뀌면 그 탭 내비 높이를 다시 재고 칩 표시를 새로 단다 */
  function onTabChange() {
    setTimeout(function () {
      try { measureNav(); } catch (e) {}
      try { spy.last = ''; spyPaint(); } catch (e) {}
      }, 60);
    setTimeout(function () { try { measureNav(); } catch (e) {} }, 420);
  }

  function bind() {
    window.addEventListener('scroll', function () {
      spyKick();
      if (D.body.classList.contains('sg5-v250-overlay')) syncOverlay();
    }, { passive: true });
    window.addEventListener('resize', function () {
      try { measureNav(); } catch (e) {}
      }, { passive: true });
    D.addEventListener('click', function (e) {
      /* 모달 열림/닫힘은 대개 클릭 직후 클래스가 바뀐다 */
      setTimeout(overlayKick, 0);
      setTimeout(overlayKick, 220);
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('.rv-tab, [data-subtab], [data-go], [data-v250-jump]')) {
        setTimeout(function () { try { measureNav(); } catch (er) {} }, 280);
      }
    }, true);
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape') setTimeout(overlayKick, 60); }, true);

    if ('MutationObserver' in window) {
      try {
        new MutationObserver(function () {
          try { tagTiers(); } catch (e) {}
          overlayKick();
          spyKick();
        }).observe(D.body, { attributes: true, attributeFilter: ['data-rv-tab', 'class'], childList: true, subtree: false });
      } catch (e) {}
      /* 늦게 주입되는 섹션(모듈이 만드는 카드)도 위계 태깅 대상 */
      var panes = $('rvPanes');
      if (panes) {
        var mo2 = null;
        try {
          mo2 = new MutationObserver(function () {
            if (mo2.__t) return;
            mo2.__t = setTimeout(function () {
              mo2.__t = 0;
              try { tagTiers(); } catch (e) {}
              try { measureNav(); } catch (e) {}
            }, 240);
          });
          mo2.observe(panes, { childList: true, subtree: true });
        } catch (e) {}
      }
    }
  }

  if (D.readyState === 'loading') {
    D.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 80); });
  } else {
    setTimeout(boot, 80);
  }
  window.addEventListener('load', function () {
    setTimeout(function () { if (!booted) boot(); else { try { measureNav(); tagTiers(); specSync(); } catch (e) {} } }, 320);
    setTimeout(function () { try { measureNav(); } catch (e) {} }, 1200);
  });
  bind();

  window.SG5V250 = {
    version: V,
    chips: function () { return CHIPS; },
    state: function () {
      return {
        navH: navH,
        overlay: D.body.classList.contains('sg5-v250-overlay'),
        navs: Object.keys(NAVS),
        chipsOn: D.querySelectorAll('.v250-chip.is-on').length
      };
    }
  };
})();
