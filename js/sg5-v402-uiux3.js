/* ============================================================================
   v402 · UI/UX 7대 고도화 3차 (다크 AA 대비 · 신문 첫 화면 · 소개문 2줄 · 서브탭 알약)
   ─ 1) 다크 모드 AA(4.5:1) 복구 — [data-theme="dark"] 스코프에서만.
        하드코딩된 라이트용 배지·태그·버튼 글자/배경과 회색 토큰을 다크 값으로 보정.
        라이트 모드 규칙은 한 줄도 건드리지 않는다.
   ─ 2) 시세 › 뉴스·속보 첫 화면 — 카테고리 비중 카드를 기본 한 줄 필터 칩으로,
        마스트헤드 여백을 정돈해 첫 화면(844px) 안에 첫 기사 헤드라인이 보이게.
        `비중 보기 ▾` 를 누르면 원래 비중 막대·개수·상세 안내가 펼쳐진다(필터 동작 유지).
   ─ 3) 카드 소개문(.ios-desc) 1줄 클램프 → 2줄. 전체 문장이 2줄에 들어가면
        기존 decideDescs 판정이 클램프와 '더보기' 버튼을 자동으로 치운다.
   ─ 4) 활성 서브탭 알약 여백 — 소통 6칩·시세 4탭의 글자 폭을 실제로 재서
        활성 알약에 더 많은 좌우 여백을 주고 한 줄에 맞춘다(390·360).
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v402) return;
  window.__sg5v402 = 1;

  var D = document, W = window;

  var CSS = `
/* ══ 1. 다크 모드 AA 대비 (4.5:1) — [data-theme="dark"] 전용 ═══════════════ */
html:root[data-theme="dark"] body {
  --sg5-gray-1: #C4CEDB;
  --sg5-gray-2: #AAB6C4;
  --ios2-gray: #AEB9C6;
  --v324-gray: #AEB9C6;
  --ap-dim: #AEB9C6;
  --ap-dim-2: #A6B1BF;
  --sky-ink-3: #9FACBC;
  --danger: #FF8A8A;
  --success: #57D68A;
  --warn: #F5B33C;
  --sky-pill-bg: #2563EB;
  --sky-pill-fg: #FFFFFF;
}
html:root[data-theme="dark"] {
  --sky-ink-3: #9FACBC;
  --danger: #FF8A8A;
  --success: #57D68A;
  --warn: #F5B33C;
  --ap-dim: #AEB9C6;
  --ap-dim-2: #A6B1BF;
  --sky-pill-bg: #2563EB;
  --sky-pill-fg: #FFFFFF;
}

/* 배지·태그 — 라이트용 하드코딩 색 */
html:root[data-theme="dark"] .sg5sc-pill.is-warn { color: #F5B33C; }
html:root[data-theme="dark"] .sg5sc-pill.is-ok { color: #5CD98A; }
html:root[data-theme="dark"] .sg5ps-tag.is-plan { color: #F5B33C; }
html:root[data-theme="dark"] .sg5ps-tag.is-soon { color: #FF8A8A; }
html:root[data-theme="dark"] .v2-fact-status.need { color: #F5B33C; }
html:root[data-theme="dark"] .v2-fact-status.done { color: #57D68A; }

/* 주버튼 — 흰 글씨가 읽히도록 깊은 파랑 */
html:root[data-theme="dark"] .sg5cond-go { background: #2563EB !important; color: #FFFFFF !important; }
html:root[data-theme="dark"] .v184-tab.is-on { background: #2563EB !important; border-color: #2563EB !important; color: #FFFFFF !important; }
html:root[data-theme="dark"] .v200-btn.pri { background: #2563EB !important; border-color: #2563EB !important; color: #FFFFFF !important; }
html:root[data-theme="dark"] .pf-tabs button.on { background: #2563EB !important; border-color: #2563EB !important; color: #FFFFFF !important; }
html:root[data-theme="dark"] .wxm-seg.on { background: #2563EB !important; color: #FFFFFF !important; }
html:root[data-theme="dark"] #walkCommute .wk-chip.is-on { background: #2563EB !important; color: #FFFFFF !important; }
html:root[data-theme="dark"] .type-tab.active { background: #2563EB !important; color: #FFFFFF !important; }
html:root[data-theme="dark"] .type-tab.active small { color: #E4EDFF !important; opacity: 1 !important; }
html:root[data-theme="dark"] .basis-seg.active { background: #2563EB !important; color: #FFFFFF !important; }
html:root[data-theme="dark"] .basis-seg.active small { opacity: 1 !important; color: #FFFFFF !important; }
html:root[data-theme="dark"] .m-tab.active { background: #2563EB !important; color: #FFFFFF !important; border-color: #2563EB !important; }
html:root[data-theme="dark"] .arc-btn.primary,
html:root[data-theme="dark"] .arc-chip.on,
html:root[data-theme="dark"] .arc-submit,
html:root[data-theme="dark"] .arc-adm-btn.go { background: #2563EB !important; color: #FFFFFF !important; }
html:root[data-theme="dark"] .dl-apt-pill.active,
html:root[data-theme="dark"] body .dl-apt-pill.active { background: #2563EB !important; border-color: #2563EB !important; color: #FFFFFF !important; }
/* 선택된 평형 버튼의 작은 설명(34평·추정가)이 다크에서 #3C3C43 로 남아 거의 안 보이던 것 */
html:root[data-theme="dark"] body .sm-types.sg5-seg .sm-type-btn.is-active small { color: #D1D1D6 !important; }
html:root[data-theme="dark"] .sm-chip.is-active,
html:root[data-theme="dark"] .sm-period-btn.is-active { background: #1D66CE !important; border-color: #1D66CE !important; color: #FFFFFF !important; }
html:root[data-theme="dark"] .sg5cm-tab.is-on { background: #2563EB !important; color: #FFFFFF !important; }
html:root[data-theme="dark"] .sg5-uni-t.is-active { background: #2563EB !important; border-color: transparent !important; color: #FFFFFF !important; }
html:root[data-theme="dark"] .sg5mc-cta { background: #2563EB !important; color: #FFFFFF !important; }
html:root[data-theme="dark"] .section#rvMy .rv-type.is-sel,
html:root[data-theme="dark"] .section#rvMy .rv-my-save,
html:root[data-theme="dark"] .loc-btn.solid,
html:root[data-theme="dark"] .step.current .step-dot,
html:root[data-theme="dark"] .pdf-choice-btn.view,
html:root[data-theme="dark"] .an-badge.is-blue { background: #2563EB !important; color: #FFFFFF !important; }
html:root[data-theme="dark"] .sg5x-btn.is-main { background: #2563EB !important; color: #FFFFFF !important; }

/* 파란 글자 — 어두운 바탕 위에서 읽히게 */
html:root[data-theme="dark"] .v185-term { color: #8CC4FF !important; }
html:root[data-theme="dark"] .bx-row-map { color: #6FB1FF !important; }
html:root[data-theme="dark"] .v2-fact-col.fact h4 { color: #8CC4FF !important; }
html:root[data-theme="dark"] .mktA-chip.live b { color: #57D68A !important; }
html:root[data-theme="dark"] .v185-term b,
html:root[data-theme="dark"] .section-desc b,
html:root[data-theme="dark"] .ios-desc b { color: #8CC4FF !important; }
html:root[data-theme="dark"] .ig2-scn-it b { color: #8CC4FF !important; }
html:root[data-theme="dark"] .v184-mark,
html:root[data-theme="dark"] .v184-link { color: #8CC4FF !important; }
html:root[data-theme="dark"] .v200-modal .v200-btn.pri { background: #2563EB !important; }

/* ══ 2. 신문·속보 첫 화면 — 카테고리 카드 접힘 + 마스트헤드 정돈 ══════════ */
html:root[data-theme] #news .ig3-newscat:not(.v402-nc-open) {
  padding: 8px 12px 8px !important;
  margin: 10px 0 4px !important;
  border-radius: 16px !important;
}
html:root[data-theme] #news .ig3-newscat:not(.v402-nc-open) .ig3-head {
  align-items: center !important; gap: 6px !important; margin: 0 !important;
}
html:root[data-theme] #news .ig3-newscat:not(.v402-nc-open) .ig3-ic {
  width: 22px !important; height: 22px !important; border-radius: 8px !important;
}
html:root[data-theme] #news .ig3-newscat:not(.v402-nc-open) .ig3-ic .ic { width: 13px !important; height: 13px !important; }
html:root[data-theme] #news .ig3-newscat:not(.v402-nc-open) .ig3-htx {
  display: flex !important; align-items: baseline !important; gap: 6px !important;
  min-width: 0; flex: 1 1 auto; overflow: hidden; white-space: nowrap;
}
html:root[data-theme] #news .ig3-newscat:not(.v402-nc-open) .ig3-eyebrow {
  margin: 0 !important; flex: 0 0 auto; font-size: 11px !important; line-height: 1.2 !important;
}
html:root[data-theme] #news .ig3-newscat:not(.v402-nc-open) .ig3-title {
  margin: 0 !important; flex: 0 1 auto; min-width: 0;
  font-size: 13px !important; line-height: 1.25 !important;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
html:root[data-theme] #news .ig3-newscat:not(.v402-nc-open) .ig3-dek { display: none !important; }
html:root[data-theme] #news .ig3-newscat:not(.v402-nc-open) .ig3-cat { display: none !important; }
html:root[data-theme] #news .ig3-newscat:not(.v402-nc-open) .ig3-src { display: none !important; }
html:root[data-theme] #news .ig3-newscat:not(.v402-nc-open) .sg5src { display: none !important; }
/* v479 — 카테고리가 6개(부동산·사회·경제·산업·정치·세계·IT)로 늘어 402px 한 줄에 다 안 들어간다.
   가로 레일로 숨기지 않고 두 줄로 자연스럽게 줄바꿈해 6개 칩이 한 화면에 모두 보이게 한다. */
html:root[data-theme] #news .ig3-newscat:not(.v402-nc-open) .ig3-chips {
  flex-wrap: wrap !important; gap: 4px !important; margin: 6px 0 0 !important;
  overflow: visible !important; scrollbar-width: none;
}
html:root[data-theme] #news .ig3-newscat:not(.v402-nc-open) .ig3-chips::-webkit-scrollbar { display: none; }
html:root[data-theme] #news .ig3-newscat:not(.v402-nc-open) .ig3-chip {
  flex: 0 0 auto !important; height: 44px !important; min-height: 44px !important;
  padding: 0 10px !important; gap: 4px !important; font-size: 11.5px !important;
}
html:root[data-theme] #news .ig3-newscat:not(.v402-nc-open) .ig3-chip em { display: none !important; }
html:root[data-theme] #news .ig3-newscat.v402-nc-open .ig3-head { margin: 0 0 11px !important; }

html:root[data-theme] #news .v402-nc-more {
  flex: 0 0 auto; align-self: center; position: relative;
  display: inline-flex; align-items: center; gap: 3px;
  height: 30px !important; min-height: 30px !important; padding: 0 8px !important; border-radius: 10px !important;
  border: 1px solid rgba(60, 60, 67, .16); background: rgba(120, 120, 128, .10);
  color: #44505F; font: inherit; font-size: 11px; font-weight: 800; letter-spacing: -.02em;
  cursor: pointer; white-space: nowrap; -webkit-tap-highlight-color: transparent;
}
html:root[data-theme="dark"] #news .v402-nc-more {
  color: #C7D0DA; background: rgba(255, 255, 255, .08); border-color: rgba(255, 255, 255, .14);
}
html:root[data-theme] #news .v402-nc-more i {
  font-style: normal; font-size: 10px; line-height: 1; transition: transform .18s ease;
}
html:root[data-theme] #news .ig3-newscat.v402-nc-open .v402-nc-more i { transform: rotate(180deg); }
html:root[data-theme] #news .v402-nc-more::after {
  content: ''; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  width: max(100%, 44px); height: 44px; border-radius: inherit;
}
@media (max-width: 374px) {
  html:root[data-theme] #news .ig3-newscat:not(.v402-nc-open) .ig3-eyebrow { display: none !important; }
}
@media (max-width: 384px) {
  html:root[data-theme] #news .ig3-newscat:not(.v402-nc-open) .ig3-chips { gap: 3px !important; }
  html:root[data-theme] #news .ig3-newscat:not(.v402-nc-open) .ig3-chip { padding: 0 6px !important; }
}

/* 마스트헤드 — 여백만 정돈(기능·글자 크기는 그대로) */
html:root[data-theme] #news .news-paper { padding: 9px 12px 10px !important; }
html:root[data-theme] #news .np-masthead { gap: 3px 8px !important; padding-bottom: 4px !important; }
html:root[data-theme] #news .np-right { gap: 2px !important; }
html:root[data-theme] #news .np-wcard { padding: 3px 8px 4px !important; gap: 3px 6px !important; }
html:root[data-theme] #news .np-wicon { width: 24px !important; height: 24px !important; }
html:root[data-theme] #news .np-wbody { line-height: 1.08 !important; }
html:root[data-theme] #news .np-badges { gap: 2px !important; }
html:root[data-theme] #news .np-badge { padding: 1px 5px !important; line-height: 1.2 !important; }
html:root[data-theme] #news .np-date { padding-bottom: 0 !important; }
html:root[data-theme] #news .np-date > button { height: 44px !important; width: 44px !important; border-radius: 12px !important; }
html:root[data-theme] #news .np-subhead { margin-top: 5px !important; padding-bottom: 4px !important; line-height: 1.35 !important; }
html:root[data-theme] #news .wxm-hd { padding: 3px 7px !important; }
html:root[data-theme] #news .sg5cc-card-b { padding: 8px 10px !important; }
html:root[data-theme] #news .wxm { margin-top: 6px !important; margin-bottom: 0 !important; }
html:root[data-theme] #news .sg5cc-card { margin-top: 6px !important; margin-bottom: 4px !important; }
html:root[data-theme] #news .np-cat { margin-top: 6px !important; line-height: 1.25 !important; }
html:root[data-theme] #news .np-item { padding-top: 6px !important; }

/* ══ 3. 소개문 1줄 클램프 → 2줄 ═════════════════════════════════════════ */
html:root[data-theme] body .ios-desc:not(.is-open) {
  -webkit-line-clamp: 2 !important;
  max-height: 3.24em !important;
  -webkit-mask-image: none !important; mask-image: none !important;
}

/* ══ 4. 활성 서브탭 알약 — 여유(스크립트가 실제 글자 폭으로 패딩을 정한다) ══ */
html:root[data-theme] .sg5-uni-t.sg5-h44 { height: 44px; }
/* 44px 터치는 세로만 늘린다(가로로 삐져나온 ::after 가 scrollWidth 를 키워
   다른 모듈이 '넘침'으로 오판하고 여백을 다시 줄이던 것) */
html:root body .sg5-uni-t.sg5-h44::after,
html:root body #pane-market .v250-nav > .rv-subtabs .rv-subtab.sg5-h44::after {
  left: 0 !important; width: 100% !important; transform: translateY(-50%) !important;
  height: max(100%, 44px) !important;
}
`;

  function injectCss() {
    if (D.getElementById('sg5V402Css')) return;
    var s = D.createElement('style');
    s.id = 'sg5V402Css';
    s.textContent = CSS;
    (D.head || D.documentElement).appendChild(s);
  }
  injectCss();

  /* ══════════════════════════════════════════════════════════════════════
     ② 뉴스 카테고리 카드 — `비중 보기 ▾` 토글 버튼
     ══════════════════════════════════════════════════════════════════════ */
  function ensureNcToggle() {
    var card = D.querySelector('#news .ig3-newscat');
    if (!card) return;
    var head = card.querySelector('.ig3-head');
    if (!head) return;
    var btn = head.querySelector('.v402-nc-more');
    if (!btn) {
      btn = D.createElement('button');
      btn.type = 'button';
      btn.className = 'v402-nc-more';
      btn.setAttribute('aria-expanded', card.classList.contains('v402-nc-open') ? 'true' : 'false');
      btn.innerHTML = '<span class="v402-nc-more-t">비중 보기</span><i aria-hidden="true">▾</i>';
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = card.classList.toggle('v402-nc-open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        var t = btn.querySelector('.v402-nc-more-t');
        if (t) t.textContent = open ? '접기' : '비중 보기';
      });
      head.appendChild(btn);
    }
  }

  /* ══════════════════════════════════════════════════════════════════════
     ④ 서브탭 알약 — 실제 글자 폭을 재서 활성 알약에 좌우 여백을 더 준다
     ══════════════════════════════════════════════════════════════════════ */
  function textWidth(el) {
    try {
      var r = D.createRange();
      r.selectNodeContents(el);
      var w = r.getBoundingClientRect().width;
      if (w > 0) return w;
    } catch (e) {}
    return el.scrollWidth;
  }

  /* 같은 값을 다시 쓰면 MutationObserver 가 헛돌므로 바뀔 때만 쓴다 */
  function setImp(el, prop, val) {
    if (el.style.getPropertyValue(prop) === val && el.style.getPropertyPriority(prop) === 'important') return;
    el.style.setProperty(prop, val, 'important');
  }

  /* v460 · 소통 6칩 — 44px 터치(높이·폭)를 지키면서 360px 에서도 6칩+목차가 한 줄에 다 들어오게.
     실제 글자 폭(11px · 자간 -.035em)으로 간격·좌우 여백을 푼다. 높이는 항상 44px. */
  function fitUniRow(row) {
    if (!row) return;
    var chips = [].slice.call(row.querySelectorAll('.sg5-uni-t'));
    if (!chips.length || !row.clientWidth) return;
    var n = chips.length;
    var avail = row.clientWidth;
    var MINW = 44;            /* 손가락 터치 최소 폭 */
    var i;
    var base = [];
    for (i = 0; i < n; i++) {
      var c0 = chips[i];
      setImp(c0, 'font-size', '11px');
      setImp(c0, 'letter-spacing', '-.035em');
      setImp(c0, 'padding-left', '0px');
      setImp(c0, 'padding-right', '0px');
      setImp(c0, 'height', '44px');
      var cs = W.getComputedStyle(c0);
      var bw = (parseFloat(cs.borderLeftWidth) || 0) + (parseFloat(cs.borderRightWidth) || 0);
      base.push(Math.ceil(textWidth(c0) + bw));
    }
    /* 좌우 여백 8→0 · 간격 5→1 — 한 줄에 들어오는 첫 조합을 고른다 */
    var best = { g: 1, p: 0 };
    outer:
    for (var p = 8; p >= 0; p--) {
      for (var gi = 0; gi < 5; gi++) {
        var g = 5 - gi;
        var total = g * (n - 1);
        for (i = 0; i < n; i++) total += Math.max(MINW, base[i] + p * 2);
        if (total <= avail) { best = { g: g, p: p }; break outer; }
      }
    }
    setImp(row, 'gap', best.g + 'px');
    var pad = best.p + 'px';
    for (i = 0; i < n; i++) {
      var c = chips[i];
      setImp(c, 'padding-left', pad);
      setImp(c, 'padding-right', pad);
      setImp(c, 'height', '44px');
    }
  }

  /* v460 · 시세 서브탭 4개 — 44px 터치 높이·폭(최소 폭 44)을 지키면서
     360·390 에서 한 줄에 들어오게 간격·좌우 여백을 실제 글자 폭으로 푼다. */
  function fitMarketBar() {
    var pane = D.getElementById('pane-market');
    if (!pane) return;
    var bars = pane.querySelectorAll('.v250-nav > .rv-subtabs');
    for (var b = 0; b < bars.length; b++) {
      var bar = bars[b];
      if (!bar.clientWidth) continue;
      var tabs = [].slice.call(bar.querySelectorAll('.rv-subtab'));
      if (!tabs.length) continue;
      var n = tabs.length;
      var i;
      var bcs = W.getComputedStyle(bar);
      var padL = parseFloat(bcs.paddingLeft) || 0, padR = parseFloat(bcs.paddingRight) || 0;
      var avail = bar.clientWidth - padL - padR;
      var MINW = 44;
      var base = [];
      for (i = 0; i < n; i++) {
        var c0 = tabs[i];
        setImp(c0, 'padding-left', '0px');
        setImp(c0, 'padding-right', '0px');
        setImp(c0, 'height', '44px');
        setImp(c0, 'min-height', '44px');
        var cs = W.getComputedStyle(c0);
        var bw = (parseFloat(cs.borderLeftWidth) || 0) + (parseFloat(cs.borderRightWidth) || 0);
        base.push(Math.ceil(textWidth(c0) + bw));
      }
      /* 좌우 여백 8→0 · 간격 4→1 */
      var best = { g: 1, p: 0 };
      outer:
      for (var p = 8; p >= 0; p--) {
        for (var gi = 0; gi < 4; gi++) {
          var g = 4 - gi;
          var total = g * (n - 1);
          for (i = 0; i < n; i++) total += Math.max(MINW, base[i] + p * 2);
          if (total <= avail) { best = { g: g, p: p }; break outer; }
        }
      }
      setImp(bar, 'gap', best.g + 'px');
      var pad = best.p + 'px';
      for (i = 0; i < n; i++) {
        setImp(tabs[i], 'padding-left', pad);
        setImp(tabs[i], 'padding-right', pad);
      }
    }
  }

  var fitting = false;
  function refit() {
    if (fitting) return;
    fitting = true;
    try {
      ensureNcToggle();
      var rows = D.querySelectorAll('.sg5-uni');
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].clientWidth) fitUniRow(rows[i]);
      }
      fitMarketBar();
      tidyDescs();
    } catch (e) {}
    fitting = false;
  }

  /* 3 — 2줄 안에 다 들어가는 소개문은 클램프와 '더보기' 버튼을 치운다
     (decideDescs 와 같은 판정을, 탭을 옮긴 뒤에도 확실히 적용) */
  function tidyDescs() {
    var list = D.querySelectorAll('.ios-desc:not(.is-open)');
    for (var i = 0; i < list.length; i++) {
      var d = list[i];
      if (!d.getClientRects().length) continue;
      if (d.scrollHeight > d.clientHeight + 2) continue;
      d.classList.remove('ios-desc');
      var m = d.nextElementSibling;
      if (m && m.classList && m.classList.contains('ios-desc-more')) {
        if (m.parentNode) m.parentNode.removeChild(m);
      }
    }
  }

  /* 다른 모듈(v379 fitUni·v381 fitTalk)이 칩 style 을 다시 쓰면 곧바로 되돌린다 */
  function watchStyles() {
    if (!W.MutationObserver) return;
    try {
      var mo = new MutationObserver(function () {
        if (fitting) return;
        refitSoon(40);
      });
      var rows = D.querySelectorAll('.sg5-uni');
      for (var i = 0; i < rows.length; i++) {
        mo.observe(rows[i], { attributes: true, subtree: true, attributeFilter: ['style', 'class'] });
      }
      var bars = D.querySelectorAll('#pane-market .v250-nav > .rv-subtabs');
      for (i = 0; i < bars.length; i++) {
        mo.observe(bars[i], { attributes: true, subtree: true, attributeFilter: ['style', 'class'] });
      }
    } catch (e) {}
  }

  var RT = 0;
  function refitSoon(ms) {
    clearTimeout(RT);
    RT = setTimeout(function () { refit(); }, ms == null ? 60 : ms);
  }

  /* 카테고리 카드·서브탭이 늦게 그려져도 따라간다 */
  function observeCards() {
    if (!W.MutationObserver) return;
    try {
      var news = D.getElementById('news');
      if (news) new MutationObserver(function () { refitSoon(80); }).observe(news, { childList: true, subtree: true });
      var lounge = D.getElementById('pane-lounge');
      if (lounge) new MutationObserver(function () { refitSoon(120); }).observe(lounge, { childList: true });
      var market = D.getElementById('pane-market');
      if (market) new MutationObserver(function () { refitSoon(150); }).observe(market, { childList: true });
    } catch (e) {}
  }

  function boot() {
    refit();
    watchStyles();
    observeCards();
    [200, 600, 1200, 2200, 3600, 6500, 13000].forEach(function (ms) { setTimeout(refit, ms); });
    D.addEventListener('click', function () { setTimeout(refit, 80); setTimeout(refit, 480); }, true);
    W.addEventListener('resize', function () { refitSoon(120); });
    W.addEventListener('load', function () { refitSoon(300); });
    var ST = 0;
    W.addEventListener('scroll', function () {
      clearTimeout(ST);
      ST = setTimeout(tidyDescs, 260);
    }, { passive: true });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
