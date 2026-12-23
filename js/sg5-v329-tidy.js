/* ═══════════════════════════════════════════════════════════════════════════
   v329 · 쾌적한 사용환경 1차 — 군더더기·중복 정리
   ───────────────────────────────────────────────────────────────────────────
   ① 홈 상단 3중 중복 정리
      · MY BOX 머리의 '현재 4/8 · 사업시행인가' 배지는 화면에서만 감춥니다.
        (핵심 수치 카드가 이 값을 읽어 가므로 DOM에는 그대로 둡니다)
      · MY BOX 숫자 칸이 하나가 되어 시세차익 한 칸만 남습니다.
   ② 흩어진 계산기·비교 카드를 한 카드 + 탭으로 통합
      · 세금   : #taxDiagnosis(1분 진단)  + #taxCalc(취득·양도세 계산)
      · 이주비 : #fundPlan(자금 흐름)      + #moveLoanCalc(한도·월 이자)
      · 비교   : #safetyMargin(안전마진)   + #typeAssetCompare(평형별 비교)
      → 두 섹션을 .v329-merge 한 카드에 담고 위쪽 탭으로 번갈아 봅니다.
        숨은 쪽은 display:none 이라 스크롤 길이만 줄고, 값·버튼·계산은 그대로입니다.
   ③ 카드 서론은 1줄 + '자세히'(index.html decideDescs 수정) ,
      '더 보기' 버튼은 어디서든 한 줄로 고정합니다.
   ④ 긴 규정·쟁점 카드(#facts · #rights)는 핵심 1줄 + 접힘으로 둡니다.
   ─────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  if (window.__sg5v329) return;
  window.__sg5v329 = 1;

  var D = document, W = window;
  function $(id) { return D.getElementById(id); }
  function ce(t, c) { var e = D.createElement(t); if (c) e.className = c; return e; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  var CSS = `
/* ── ① 홈 상단 ────────────────────────────────────────────────────────── */
#rvMyStage{ display:none !important; }
#rvMy .rv-my-grid{ grid-template-columns: minmax(0,1fr) !important; }

/* ── ② 통합 카드 ─────────────────────────────────────────────────────── */
.v329-merge{
  background: var(--card); border: 1px solid var(--border); border-radius: var(--radius);
  padding: 18px 16px 6px; margin-bottom: 18px; box-shadow: var(--shadow);
  scroll-margin-top: 84px;
}
.v329-merge > .section,
:root[data-theme] .v329-merge > .section{
  background: none !important; border: 0 !important; border-radius: 0 !important;
  box-shadow: none !important; backdrop-filter: none !important;
  padding: 0 !important; margin: 0 !important; min-height: 0 !important;
}
.v329-merge > .section.is-v329-off{ display: none !important; }
.v329-seg{
  display: flex; gap: 4px; padding: 3px; margin: 0 0 16px;
  border-radius: 12px; background: rgba(120,120,128,.13);
  position: relative; z-index: 1;
}
.v329-seg button{
  flex: 1 1 0; min-width: 0; border: 0; border-radius: 9px; padding: 9px 8px;
  font: inherit; font-size: .78rem; font-weight: 800; letter-spacing: -.02em;
  color: #5A6572; background: transparent; cursor: pointer;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  -webkit-tap-highlight-color: transparent; transition: background .16s ease, color .16s ease;
}
.v329-seg button.is-on{
  background: var(--card, #fff); color: #0A84FF;
  box-shadow: 0 1px 3px rgba(15,23,42,.16);
}
:root[data-theme="dark"] .v329-seg{ background: rgba(255,255,255,.10); }
:root[data-theme="dark"] .v329-seg button{ color: #A9B4C0; }
:root[data-theme="dark"] .v329-seg button.is-on{ background: #2C2F36; color: #6FB6FF; box-shadow: 0 1px 3px rgba(0,0,0,.4); }
.v329-merge-hint{
  margin: -6px 0 12px; font-size: .68rem; font-weight: 600; line-height: 1.5;
  color: var(--muted); word-break: keep-all;
}

/* ── ③ '더 보기' 버튼은 언제나 한 줄 ────────────────────────────────── */
.ios-desc-more, .sg5fold-btn, .v329-fold-hint{ white-space: nowrap !important; }
.ios-desc-more{ flex: 0 0 auto; width: max-content !important; max-width: 100%; }
/* v329 · 카드 서론은 한 줄 — v304가 2줄로 늘렸던 것을 다시 한 줄로 (요청: 1줄 핵심) */
html:root body .ios-desc:not(.is-open){
  -webkit-line-clamp: 1 !important; max-height: 1.62em !important;
  -webkit-mask-image: none !important; mask-image: none !important;
}
/* 한글은 낱말 안에서 끊지 않는다 — '·'가 줄 첫머리에 홀로 떨어지던 현상도 사라집니다 */
.section-desc, .ios-desc{ word-break: keep-all; }

/* ── ⑤ 분양·빅데이터 범례 — 한 줄에 들어가게 ────────────── */
#sg5PreSaleSum > span{ font-size: 11px !important; letter-spacing: -.03em !important; word-break: keep-all; }
#sg5PreSaleSum > span b{ letter-spacing: 0; }
/* v304는 세 칸 flex 로 숫자와 이름을 따로 놓아, 이름이 좁으면 두 줄로 접혔습니다.
   한 덩어리(inline-block)로 바꾸면 white-space:nowrap 이 그대로 듣습니다. */
html:root body #sg5PreSaleSum > span{
  display: inline-block !important; padding: 6px 4px !important;
  font-size: 11px !important; letter-spacing: -.03em !important;
  white-space: nowrap !important; word-break: keep-all; text-align: center;
}
html:root body #sg5PreSaleSum > span b{ display: inline !important; margin-right: 3px; letter-spacing: 0; }

/* ── ④ 긴 규정·쟁점 카드 기본 접힘 ──────────────────────────────────── */
.v329-fold{
  margin: 4px 0 6px; border: 1px solid var(--border); border-radius: 14px;
  background: rgba(120,120,128,.06); overflow: hidden;
}
.v329-fold > summary{
  display: flex; align-items: center; gap: 8px; min-height: 46px;
  padding: 12px 14px; font-size: .82rem; font-weight: 800; letter-spacing: -.02em;
  color: var(--text, #191F28); cursor: pointer; list-style: none;
  -webkit-tap-highlight-color: transparent;
}
.v329-fold > summary::-webkit-details-marker{ display: none; }
.v329-fold > summary::after{
  content: "▾"; margin-left: auto; font-size: .8rem; color: var(--muted);
  transition: transform .2s ease;
}
.v329-fold[open] > summary::after{ transform: rotate(180deg); }
.v329-fold-hint{ margin-left: auto; font-size: .68rem; font-weight: 700; color: var(--muted); }
.v329-fold[open] > summary .v329-fold-hint{ display: none; }
.v329-fold > .v329-fold-body{ padding: 2px 14px 14px; }
:root[data-theme="dark"] .v329-fold{ background: rgba(255,255,255,.05); }
`;

  function injectCss() {
    if ($('sg5V329Css')) return;
    var st = D.createElement('style');
    st.id = 'sg5V329Css';
    st.textContent = CSS;
    (D.head || D.documentElement).appendChild(st);
  }

  /* ── ② 통합 카드 ─────────────────────────────────────────────────────── */
  var PAIRS = [
    { key: 'tax', a: 'taxDiagnosis', b: 'taxCalc', tabs: ['세금 1분 진단', '취득·양도세 계산'] },
    { key: 'move', a: 'fundPlan', b: 'moveLoanCalc', tabs: ['자금 흐름', '한도·월 이자'] },
    { key: 'cmp', a: 'safetyMargin', b: 'typeAssetCompare', tabs: ['안전마진 계산', '평형별 비교'] }
  ];
  var MERGES = {};

  function mergePair(p) {
    if (MERGES[p.key]) return true;
    var a = $(p.a), b = $(p.b);
    if (!a || !b) return false;
    if (a.closest('.v329-merge') || b.closest('.v329-merge')) { MERGES[p.key] = true; return true; }
    if (!a.parentNode || !b.parentNode) return false;

    var wrap = ce('div', 'v329-merge');
    wrap.setAttribute('data-v329-merge', p.key);
    a.parentNode.insertBefore(wrap, a);
    wrap.appendChild(a);
    wrap.appendChild(b);

    var seg = ce('div', 'v329-seg');
    seg.setAttribute('role', 'tablist');
    seg.setAttribute('aria-label', p.tabs.join(' · '));
    var btns = p.tabs.map(function (t, i) {
      var bt = ce('button', i === 0 ? 'is-on' : '');
      bt.type = 'button';
      bt.id = 'v329Tab-' + p.key + '-' + (i === 0 ? 'a' : 'b');
      bt.setAttribute('role', 'tab');
      bt.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      bt.setAttribute('aria-controls', (i === 0 ? p.a : p.b));
      bt.setAttribute('data-v329-tab', i === 0 ? 'a' : 'b');
      bt.textContent = t;
      return bt;
    });
    btns.forEach(function (bt) { seg.appendChild(bt); });
    wrap.insertBefore(seg, a);
    a.setAttribute('role', 'tabpanel');
    b.setAttribute('role', 'tabpanel');
    a.setAttribute('aria-labelledby', btns[0].id);
    b.setAttribute('aria-labelledby', btns[1].id);

    var cur = 'a';
    function activate(side) {
      if (side !== 'a' && side !== 'b') side = 'a';
      if (side === cur) return;
      cur = side;
      a.classList.toggle('is-v329-off', side !== 'a');
      b.classList.toggle('is-v329-off', side !== 'b');
      btns.forEach(function (bt) {
        var on = bt.getAttribute('data-v329-tab') === side;
        /* v538 — v359 글자 정규화가 한때 박아 둔 인라인 색이 남아 있으면 활성 파랑(#0B5FBD)이
           회색으로 덮이므로, 상태를 뒤집기 전에 인라인 색을 걷어 CSS 가 정하게 한다 */
        try { bt.style.removeProperty('color'); } catch (e) {}
        bt.classList.toggle('is-on', on);
        bt.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      /* 숨었다 보이는 사이 폭을 재 둔 차트·표가 있으면 한 번 다시 재게 합니다 */
      try { W.dispatchEvent(new Event('resize')); } catch (e) {}
      try { if (W.SG5Perf && typeof W.SG5Perf.bust === 'function') W.SG5Perf.bust(); } catch (e) {}
    }
    seg.addEventListener('click', function (e) {
      var bt = e.target.closest ? e.target.closest('[data-v329-tab]') : null;
      if (!bt) return;
      var side = bt.getAttribute('data-v329-tab');
      activate(side);
      /* 카드가 화면 밖으로 벗어나 있을 때만 카드 머리로 데려온다 (제자리에서 내용만 바뀌는 게 기본) */
      try {
        var rr = wrap.getBoundingClientRect();
        if (rr.top < 60 || rr.top > W.innerHeight * 0.55) {
          var y = rr.top + (W.pageYOffset || 0) - 76;
          W.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
        }
      } catch (err) {}
    });

    b.classList.add('is-v329-off');

    /* 중요: 다른 모듈들이 'insertSection(sec, $(id))' 로 섹션을 a·b 뒤에 끼워 넣습니다.
       그대로 두면 그 섹션들이 통합 카드 안으로 빨려 들어갑니다(실측: 이주비 카드에 14개).
       카드에 들어온 다른 섹션은 카드 밖으로 순서대로 도로 내보냅니다. */
    try {
      var ejecting = false;
      var obs = new MutationObserver(function () {
        if (ejecting) return;
        var foreign = Array.prototype.slice.call(wrap.children).filter(function (c) {
          return c !== seg && c !== a && c !== b;
        });
        if (!foreign.length) return;
        ejecting = true;
        var cursor = wrap;
        foreign.forEach(function (c) {
          if (cursor.parentNode) cursor.parentNode.insertBefore(c, cursor.nextSibling);
          cursor = c;
        });
        ejecting = false;
      });
      obs.observe(wrap, { childList: true });
      setTimeout(function () { try { obs.disconnect(); } catch (e) {} }, 15000);
    } catch (e) {}

    MERGES[p.key] = { a: a, b: b, activate: activate, wrap: wrap };
    return true;
  }

  /* 어느 탭이 열려 있어야 하는지 — 주소·바로가기·딥링크에서 부른 섹션 */
  function activateFor(id) {
    if (!id) return;
    Object.keys(MERGES).forEach(function (k) {
      var m = MERGES[k];
      if (!m || !m.activate) return;
      if (id === m.a.id) m.activate('a');
      else if (id === m.b.id) m.activate('b');
      else {
        var node = $(id);
        if (node && m.a.contains(node)) m.activate('a');
        else if (node && m.b.contains(node)) m.activate('b');
      }
    });
  }

  function wireJumps() {
    if (W.__sg5v329Jump) return;
    W.__sg5v329Jump = 1;
    var prev = W.sg5JumpTo;
    if (typeof prev === 'function') {
      W.sg5JumpTo = function (id, opts) {
        try { activateFor(id); } catch (e) {}
        return prev.apply(this, arguments);
      };
    }
    W.addEventListener('hashchange', function () {
      try { activateFor((location.hash || '').replace('#', '')); } catch (e) {}
    });
  }

  /* ── ④ 긴 규정·쟁점 카드 접기 ───────────────────────────────────────── */
  function foldSection(id, summaryText) {
    var sec = $(id);
    if (!sec || sec.querySelector(':scope > .v329-fold')) return false;
    var kids = Array.prototype.slice.call(sec.children);
    var keep = 0;
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (k.matches('.section-kicker, h2, .section-desc, .ios-desc-more, style, script')) keep = i + 1;
      else break;
    }
    var rest = kids.slice(keep);
    if (!rest.length) return false;
    var det = ce('details', 'v329-fold');
    var sum = ce('summary', 'v329-fold-sum');
    sum.innerHTML = '<span>' + esc(summaryText) + '</span><span class="v329-fold-hint">펼치기</span>';
    var body = ce('div', 'v329-fold-body');
    rest.forEach(function (n) { body.appendChild(n); });
    det.appendChild(sum);
    det.appendChild(body);
    sec.appendChild(det);
    return true;
  }

  function foldLongCards() {
    var facts = $('facts');
    if (facts) {
      var n = facts.querySelectorAll('.v2-fact, .ig3-fact, .v2-fact-list > *').length;
      foldSection('facts', '쟁점별 설명·확인된 사실' + (n ? ' ' + n + '가지' : ''));
    }
    var rights = $('rights');
    if (rights) {
      var rows = rights.querySelectorAll('table tbody tr').length;
      foldSection('rights', '총회 의결 요건·권리 기준표' + (rows ? ' ' + rows + '개 항목' : ''));
    }
  }

  /* ── 부팅 ───────────────────────────────────────────────────────────── */
  /* ── ⑤ 자투리 구분점 '·' 정리 ────────────────────────────────
     '12.7 · 1순위' 처럼 가운데점이 줄 끝에 혼자 남거나 줄 첫머리에 떨어지던 것을 막습니다.
     점 뒤의 공백을 줄바꿈되지 않는 공백(NBSP)으로 바꾸면 '· 다음 낱말'이 한 덩어리로 움직입니다.
     보이는 팬만, 글자를 읽는 곳(script·style·입력칸)은 건드리지 않습니다. */
  function glueDots(root) {
    if (!root || !root.querySelectorAll || !D.createTreeWalker) return 0;
    var walker = D.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!n.nodeValue || n.nodeValue.indexOf('\u00B7') < 0) return NodeFilter.FILTER_REJECT;
        var p = n.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        var tag = p.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'OPTION') return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var list = [], n, changed = 0;
    while ((n = walker.nextNode())) list.push(n);
    for (var i = 0; i < list.length; i++) {
      var v = list[i].nodeValue;
      var nv = v.replace(/\u00B7 /g, '\u00B7\u00A0');
      if (nv !== v) { list[i].nodeValue = nv; changed++; }
    }
    return changed;
  }

  var glueTimer = 0;
  function glueActivePane() {
    clearTimeout(glueTimer);
    glueTimer = setTimeout(function () {
      try {
        var pane = document.querySelector('.rv-pane.is-active');
        if (pane) glueDots(pane);
        var tb = document.querySelector('.rv-tabbar');
        if (tb) glueDots(tb);
      } catch (e) {}
    }, 260);
  }

  function allMerged() {
    return PAIRS.every(function (p) { return !!MERGES[p.key]; });
  }

  function run() {
    PAIRS.forEach(function (p) {
      try { mergePair(p); } catch (e) {}
    });
    try { foldLongCards(); } catch (e) {}
    if (allMerged()) return true;
    return false;
  }

  function boot() {
    injectCss();
    wireJumps();
    run();
    try { glueActivePane(); } catch (e) {}
    if (typeof W.rvShowTab === 'function' && !W.__sg5v329Tab) {
      W.__sg5v329Tab = 1;
      var prevTab = W.rvShowTab;
      W.rvShowTab = function () {
        var r = prevTab.apply(this, arguments);
        try { glueActivePane(); } catch (e) {}
        return r;
      };
    }
    var hash = (location.hash || '').replace('#', '');
    if (hash) { try { activateFor(hash); } catch (e) {} }

    /* #typeAssetCompare 같은 섹션은 다른 모듈이 나중에 만든다 — 생길 때까지 지켜본다 */
    if (!allMerged()) {
      var tries = 0;
      var timer = setInterval(function () {
        tries++;
        var done = run();
        if (done || tries > 40) clearInterval(timer);
      }, 400);
      try {
        var obs = new MutationObserver(function () {
          if (run()) { obs.disconnect(); }
        });
        obs.observe(D.body, { childList: true, subtree: true });
        setTimeout(function () { try { obs.disconnect(); } catch (e) {} }, 20000);
      } catch (e) {}
    }
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
