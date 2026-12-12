/* ═══════════════════════════════════════════════════════════════════════════
   v255 · ③ 새 인포그래픽 2종
   ───────────────────────────────────────────────────────────────────────────
   ① Health식 4링 대시보드 (홈 · v252 핀 배지 바로 아래)
      · 분담금 진행률 = v252 '관심 평형 · 목표 분담금' 핀의 달성률(핀 배지에서 읽음)
      · 일정 D-day    = 사업 일정 요약(#scStats)의 다음 일정 / #dtlDday
      · 권리가액      = 분담금 계산기의 '내 권리가액' 비율(#gaugeRightText, 없으면 계산)
      · 예상 수익률   = 핵심 수치의 안전마진 '취득가 대비 %'(#v250SpecMarginSub)
      → 값이 없는 링은 숫자를 만들지 않고 '미입력'으로 둔다. 누르면 그 화면으로 간다.
   ② 5개 탭 진행 도트 (한 줄 목차 바 바로 아래)
      · 홈·지도·검색·커뮤니티·내 정보 — 지금 탭이 길쭉한 알약, 탭하면 이동
      · 현재 화면의 스크롤 진행률을 얇은 선으로 함께 보여 준다
   ───────────────────────────────────────────────────────────────────────────
   · 계산은 하지 않는다. 화면에 이미 렌더된 값·저장된 핀 값만 읽는다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v255i) return;
  window.__sg5v255i = 1;

  var D = document, W = window;
  function $(id) { return D.getElementById(id); }
  function qs(sel, root) { return (root || D).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || D).querySelectorAll(sel)); }
  function txt(el) { return el ? String(el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function safe(tag, fn) {
    try { return fn(); } catch (e) { if (W.console && console.warn) console.warn('[v255i] ' + tag, e && e.message); }
  }
  function clamp(v, a, b) { v = Number(v); if (!isFinite(v)) v = a; return Math.max(a, Math.min(b, v)); }

  var CSS = `
/* ── 4링 카드 ─────────────────────────────────────────────────────────── */
.v255h{ margin: 0 0 16px; }
.v255h-card{
  position: relative; padding: 16px; border-radius: 20px;
  border: 1px solid rgba(120,120,128,.18);
  background: linear-gradient(180deg, rgba(255,255,255,.98), rgba(246,249,253,.96));
  box-shadow: 0 1px 2px rgba(15,23,42,.05);
  font-family: -apple-system, BlinkMacSystemFont, "Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
  color: #191F28;
}
:root[data-theme="dark"] .v255h-card{
  background: linear-gradient(180deg, rgba(28,32,38,.98), rgba(22,26,32,.96));
  border-color: rgba(255,255,255,.1); color: #E9EDF2;
}
.v255h-h{ display: flex; align-items: center; gap: 8px; margin: 0 0 12px; }
.v255h-h b{ font-size: .92rem; font-weight: 700; letter-spacing: -.03em; }
.v255h-h span{ margin-left: auto; font-size: .62rem; font-weight: 600; color: #8B95A1; }
.v255h-body{ display: flex; align-items: center; gap: 16px; }
.v255h-rings{ position: relative; flex: 0 0 auto; width: 118px; height: 118px; }
.v255h-rings svg{ display: block; width: 118px; height: 118px; overflow: visible; }
.v255h-rings .trk{ fill: none; stroke-width: 9; opacity: .16; stroke-linecap: round; }
.v255h-rings .trk.is-empty{ opacity: .09; }
.v255h-rings .arc{ fill: none; stroke-width: 9; stroke-linecap: round;
  transform: rotate(-90deg); transform-origin: 50% 50%;
  transition: stroke-dashoffset .9s cubic-bezier(.22,1,.36,1); }
.v255h-rings .mid{ position: absolute; inset: 0; display: flex; flex-direction: column;
  align-items: center; justify-content: center; pointer-events: none; }
.v255h-rings .mid b{ font-size: .86rem; font-weight: 700; letter-spacing: -.03em; line-height: 1.05; }
.v255h-rings .mid span{ font-size: .5rem; font-weight: 600; color: #8B95A1; letter-spacing: -.01em; }
.v255h-legend{ flex: 1 1 auto; min-width: 0; display: grid; gap: 8px; }
.v255h-row{ display: grid; grid-template-columns: 9px minmax(0,1fr) auto; align-items: center; gap: 8px;
  border: 0; background: transparent; padding: 0; text-align: left; font: inherit; cursor: pointer;
  color: inherit; -webkit-tap-highlight-color: transparent; }
.v255h-row:active{ opacity: .6; }
.v255h-row i{ width: 9px; height: 9px; border-radius: 50%; }
.v255h-row .k{ min-width: 0; font-size: .64rem; font-weight: 600; color: #6B7684; white-space: nowrap;
  overflow: hidden; text-overflow: ellipsis; }
:root[data-theme="dark"] .v255h-row .k{ color: #A9B4C0; }
.v255h-row .val{ font-size: .78rem; font-weight: 700; letter-spacing: -.03em; font-variant-numeric: tabular-nums; white-space: nowrap; }
.v255h-row .val em{ font-style: normal; font-size: .58rem; font-weight: 600; color: #8B95A1; margin-left: 2px; }
.v255h-row.is-empty .val{ color: #B0B8C1; font-weight: 600; }
.v255h-foot{ margin: 10px 0 0; font-size: .56rem; line-height: 1.5; color: #8B95A1; word-break: keep-all; }
.v255h-foot b{ font-weight: 600; color: #6B7684; }
@media (max-width: 380px){
  /* 좁은 화면(아주 크게)에서는 링 아래에 한 줄씩 — 두 칸으로 나누면 이름이 잘린다 */
  .v255h-body{ flex-direction: column; align-items: stretch; gap: 12px; }
  .v255h-rings{ align-self: center; }
  .v255h-legend{ grid-template-columns: 1fr; gap: 8px; }
  .v255h-row .k{ font-size: .62rem; }
  .v255h-row .val{ font-size: .76rem; }
}

/* ── 5탭 진행 도트 ────────────────────────────────────────────────────── */
.v255dots{ position: relative; display: flex; align-items: center; justify-content: center; gap: 6px;
  height: 24px; padding: 0 2px; margin: 2px 0 8px; }
.v255dots .d{ display: flex; align-items: center; justify-content: center; width: 5px; height: 5px;
  border-radius: 99px; background: rgba(120,120,128,.34); border: 0; padding: 0; cursor: pointer;
  font: inherit; color: #fff; overflow: hidden;
  transition: width .3s cubic-bezier(.22,1,.36,1), height .3s cubic-bezier(.22,1,.36,1), background-color .25s ease; }
.v255dots .d span{ display: none; }
:root[data-theme="dark"] .v255dots .d{ background: rgba(255,255,255,.28); }
.v255dots .d.is-on{ width: auto; height: 17px; padding: 0 8px; background: #0A84FF; }
.v255dots .d.is-on span{ display: block; font-size: .52rem; font-weight: 700; letter-spacing: -.02em; line-height: 1; }
.v255dots-bar{ position: absolute; left: 8px; right: 8px; bottom: 1px; height: 1.5px;
  border-radius: 99px; background: rgba(120,120,128,.16); overflow: hidden; }
.v255dots-bar i{ display: block; height: 100%; width: 0; border-radius: 99px;
  background: linear-gradient(90deg, rgba(10,132,255,.35), #0A84FF); transition: width .18s linear; }
:root[data-theme="dark"] .v255dots-bar{ background: rgba(255,255,255,.12); }
.v255dots-tip{ position: absolute; right: 0; top: 50%; transform: translateY(-50%);
  font-size: .52rem; font-weight: 600; color: #9AA4B0; letter-spacing: -.01em; pointer-events: none; }
@media (prefers-reduced-motion: reduce){
  .v255dots .d, .v255dots-bar i, .v255h-rings .arc{ transition: none !important; }
}
`;

  function injectCss() {
    var el = $('sg5V255InfoCss');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V255InfoCss';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== '1') { el.textContent = CSS; el.setAttribute('data-v', '1'); }
  }

  /* ══════════════════════════════════════════════════════════════════════
     ① 4링 — 값은 전부 화면에서 읽는다
     ══════════════════════════════════════════════════════════════════════ */
  var COLORS = ['#FA114F', '#FF9F0A', '#30D158', '#0A84FF'];

  function readPinPay() {
    var bar = qs('.v252-pinbar');
    if (!bar) return null;
    /* 핀을 아직 안 정했으면 게이지가 없고 '내 목표를 정해 두세요' 문구만 있다 */
    var gauge = qs('.v252-pinbar-gauge i', bar);
    var strong = qs('.v252-pinbar-line strong', bar);
    var label = txt(strong);
    if (!label || !gauge || label.indexOf('목표를 정해') >= 0) return myBoxPay();
    var pct = parseFloat(String(gauge.style.width || '').replace('%', ''));
    return { main: label, pct: isFinite(pct) ? clamp(pct, 0, 100) : null, label: '목표 대비' };
  }

  /* v329 · 목표 분담금(핀)을 아직 정하지 않았으면 MY BOX에 저장된 '내 예상 분담금'을 읽는다.
     링 카드가 '미입력'인데 바로 아래 MY BOX는 금액을 보여 주던 모순을 없앱니다. */
  function myBoxPay() {
    try {
      var d = JSON.parse(W.localStorage.getItem('sg5_my_home_v1') || 'null');
      if (!d || typeof d.right !== 'number' || d.right <= 0 || !d.price) return null;
      var price = Number(d.price);
      var pay = Math.max(0, price - d.right);
      if (!pay) return null;
      var eok = Math.floor(pay / 100000000);
      var man = Math.round((pay % 100000000) / 10000);
      var main = eok ? (eok + '억' + (man ? ' ' + man.toLocaleString() + '만' : '')) : (man.toLocaleString() + '만');
      return { main: main, pct: clamp(pay / price * 100, 1, 100), label: '총액 비중' };
    } catch (e) { return null; }
  }

  function readDday() {
    var b = qs('#scStats .sc-stat.is-ours b');
    var s = qs('#scStats .sc-stat.is-ours small');
    var t = '';
    if (b) t = txt(b);
    else {
      /* #dtlDday 는 "D-22<em>12.31 검토 예정</em>" 라 textContent 가 D-2212.31 로 붙는다.
         첫 글자 노드만 읽어 숫자가 붙지 않게 한다. */
      var d = $('dtlDday');
      if (d) t = (d.firstChild && d.firstChild.nodeType === 3) ? String(d.firstChild.textContent) : txt(d);
    }
    var m = t.match(/D\s*[-\u2010-\u2015+]?\s*(\d{1,3})/i);
    if (!m) return null;
    var n = parseInt(m[1], 10);
    var isPast = /D\s*\+/.test(t);
    /* 100일을 한 바퀴로 두는 눈금 — 값은 D-day 그대로 보여 준다 */
    var pct = clamp(isPast ? 0 : (100 - Math.min(n, 100)), 1, 100);
    var cap = txt(s).replace(/^다음 일정\s*·\s*/, '');
    /* #scStats 의 small에는 날짜가 없어 #dtlDday 의 <em>(12.31 검토 예정)에서 보충한다 */
    var dEm = $('dtlDday') ? $('dtlDday').querySelector('em') : null;
    if (!/(\d{1,2})\s*\.\s*(\d{1,2})/.test(cap) && dEm) cap = txt(dEm);
    /* 범례에는 날짜만 짧게 (예: 12.31) — 앞의 연도는 떼고 월.일만 */
    var cap2 = (cap || t).replace(/^\s*\d{4}\s*\.\s*/, '');
    var dm = cap2.match(/(\d{1,2})\s*\.\s*(\d{1,2})/);
    return { main: (isPast ? 'D+' : 'D-') + n, pct: pct, label: dm ? '· ' + dm[1] + '.' + dm[2] : '' };
  }

  function readRight() {
    var g = txt($('gaugeRightText'));
    var m = g.match(/([\d.]+)\s*%/);
    if (m) {
      var money = g.replace(/·.*$/, '').trim();
      return { main: money || '권리가액', pct: clamp(parseFloat(m[1]), 0, 100), label: m[1] + '%' };
    }
    var r = txt($('baseRight')), p = txt($('basePay'));
    var rv = W.sg5PriceToManwon ? W.sg5PriceToManwon(r) : 0;
    var pv = W.sg5PriceToManwon ? W.sg5PriceToManwon(p) : 0;
    if (rv > 0 && pv > 0) {
      return { main: (W.sg5ManwonLabel ? W.sg5ManwonLabel(rv) : '') + '원',
        pct: clamp(rv / (rv + pv) * 100, 0, 100), label: '총액 비중' };
    }
    return null;
  }

  function readMargin() {
    var el = $('v250SpecMarginSub') || $('v250SpecMargin');
    var t = txt(el);
    var m = t.match(/([+-]?[\d.]+)\s*%/);
    if (!m) return null;
    var pct = parseFloat(m[1]);
    var mm = t.match(/[+-]?[\d.]+\s*%/);
    return { main: mm ? mm[0].replace(/\s+/g, '') : m[1] + '%',
      pct: clamp(Math.abs(pct), 0, 100), label: '안전마진' };
  }

  function ringSvg(rings) {
    var R = [54, 42, 30, 18];
    var C = 2 * Math.PI;
    var h = '<svg viewBox="0 0 124 124" aria-hidden="true" focusable="false">';
    for (var i = 0; i < 4; i++) {
      var r = R[i], circ = (C * r).toFixed(2);
      var empty = !(rings[i] && rings[i].pct != null);
      h += '<circle class="trk' + (empty ? ' is-empty' : '') + '" cx="62" cy="62" r="' + r + '" stroke="' + COLORS[i] + '"></circle>';
      var v = rings[i] && rings[i].pct != null ? rings[i].pct : 0;
      h += '<circle class="arc" cx="62" cy="62" r="' + r + '" stroke="' + COLORS[i] + '"'
        + ' stroke-dasharray="' + circ + '" stroke-dashoffset="' + circ + '"'
        + ' data-off="' + (circ * (1 - v / 100)).toFixed(2) + '"></circle>';
    }
    h += '</svg>';
    return h;
  }

  /* 사업 일정·핀 값은 이 모듈보다 늦게 그려질 때가 있다 — 값만 다시 읽어 갱신한다 */
  function refreshCard() {
    var card = $('v255Health');
    if (!card) return false;
    var rings = [readPinPay(), readDday(), readRight(), readMargin()];
    var rows = qsa('.v255h-row', card);
    for (var i = 0; i < rows.length; i++) {
      var r = rings[i];
      var val = qs('.val', rows[i]);
      if (!val) continue;
      rows[i].classList.toggle('is-empty', !r);
      val.innerHTML = r
        ? esc(r.main) + (r.label ? '<em>' + esc(r.label) + '</em>' : '')
        : '미입력';
      var arc = qsa('.arc', card)[i];
      var trk = qsa('.trk', card)[i];
      var pct = r && r.pct != null ? r.pct : 0;
      if (arc) arc.style.strokeDashoffset = arc.getAttribute('data-off-by') === String(pct)
        ? arc.style.strokeDashoffset : calcOff(arc, pct);
      if (trk) trk.classList.toggle('is-empty', !(r && r.pct != null));
    }
    return true;
  }

  function calcOff(arc, pct) {
    var r = Number(arc.getAttribute('r')) || 0;
    var circ = 2 * Math.PI * r;
    var off = (circ * (1 - clamp(pct, 0, 100) / 100)).toFixed(2);
    arc.setAttribute('data-off-by', String(pct));
    return off;
  }

  function buildCard() {
    if ($('v255Health')) { refreshCard(); return; }
    var pane = $('pane-home');
    if (!pane) return;

    var rings = [readPinPay(), readDday(), readRight(), readMargin()];
    var KEY = ['분담금', '다음 일정', '권리가액', '예상 수익률'];

    var wrap = D.createElement('div');
    wrap.className = 'v255h';
    wrap.id = 'v255Health';
    var rows = '';
    for (var i = 0; i < 4; i++) {
      var r = rings[i];
      rows += '<button type="button" class="v255h-row' + (r ? '' : ' is-empty') + '" data-v255go="' + i + '"'
        + ' aria-label="' + KEY[i] + ' ' + (r ? r.main : '미입력') + ' — 눌러서 해당 화면으로 이동">'
        + '<i style="background:' + COLORS[i] + '"></i>'
        + '<span class="k">' + KEY[i] + '</span>'
        + '<span class="val">' + (r ? esc(r.main) + (r.label ? '<em>' + esc(r.label) + '</em>' : '') : '미입력') + '</span>'
        + '</button>';
    }
    wrap.innerHTML =
      '<div class="v255h-card">' +
        '<div class="v255h-h"><b>내 현황 한눈에</b><span>오늘 기준</span></div>' +
        '<div class="v255h-body">' +
          '<div class="v255h-rings">' + ringSvg(rings) + '</div>' +
          '<div class="v255h-legend">' + rows + '</div>' +
        '</div>' +
      '</div>';

    var pinbar = qs('#pane-home .v252-pinbar');
    var anchor = $('rvMy');
    if (pinbar && pinbar.parentElement) pinbar.insertAdjacentElement('afterend', wrap);
    else if (anchor && anchor.parentElement) anchor.parentElement.insertBefore(wrap, anchor);
    else pane.insertBefore(wrap, pane.firstChild);
    wrap.id = 'v255Health';

    /* 링 채우기 — 페인트 뒤 한 프레임 늦춰 transition 이 살아나게 */
    requestAnimationFrame(function () {
      qsa('.v255h-rings .arc', wrap).forEach(function (c) {
        c.style.strokeDashoffset = c.getAttribute('data-off');
      });
    });

    wrap.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-v255go]') : null;
      if (!b) return;
      var i = Number(b.getAttribute('data-v255go'));
      var target = ['pin', 'scheduleCal', 'calc', 'safetyMargin'][i];
      try { if (navigator.vibrate) navigator.vibrate(5); } catch (er) {}
      if (target === 'pin') {
        if (W.openPinSheet) { try { W.openPinSheet(); return; } catch (er) {} }
        var pb = qs('.v252-pinbar'); if (pb) { pb.click(); return; }
      }
      if (typeof W.sg5JumpTo === 'function') { try { W.sg5JumpTo(target); return; } catch (er) {} }
      var el = $(target);
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  /* ══════════════════════════════════════════════════════════════════════
     ② 5탭 진행 도트
     ══════════════════════════════════════════════════════════════════════ */
  var TABS = [
    { k: 'home', n: '홈' },
    { k: 'map', n: '지도' },
    { k: 'search', n: '검색' },
    { k: 'lounge', n: '커뮤니티' },
    { k: 'mypage', n: '내 정보' }
  ];

  function activeTabKey() {
    var tabs = qsa('.rv-tabbar .rv-tab');
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i].classList.contains('is-active')) {
        var t = tabs[i].getAttribute('data-tab');
        if (t) return t;
        var a = tabs[i].getAttribute('data-nav-action');
        if (a) return a;
      }
    }
    return 'home';
  }

  function dotsHtml() {
    return TABS.map(function (t, i) {
      return '<button type="button" class="d' + (i === 0 ? ' is-on' : '') + '" data-v255tab="' + t.k + '"'
        + ' aria-label="' + t.n + ' 탭으로 이동"><span>' + t.n + '</span></button>';
    }).join('') + '<span class="v255dots-bar" aria-hidden="true"><i></i></span>';
  }

  /* v323 (2026-12-12 사용자 요청) — 홈 위 '홈 ●●●●' 5탭 진행 도트 줄은 화면에서 뺐다.
     하단 탭바가 같은 이동을 이미 하고, 이 줄이 첫 카드 위 여백만 차지했다.
     다시 살리려면 SHOW_TAB_DOTS 를 true 로. */
  var SHOW_TAB_DOTS = false;

  function buildDots() {
    var oldDots = $('v255Dots');
    if (oldDots && oldDots.parentNode) oldDots.parentNode.removeChild(oldDots);
    if (!SHOW_TAB_DOTS) return;
    if ($('v255Dots')) return;
    var nav = qs('.rv-pane.is-active .v250-nav') || qs('#pane-home');
    if (!nav) return;
    var el = D.createElement('div');
    el.className = 'v255dots';
    el.id = 'v255Dots';
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', '탭 이동 · 스크롤 위치');
    el.innerHTML = dotsHtml();

    if (nav.classList.contains('v250-nav')) nav.appendChild(el);
    else nav.insertBefore(el, nav.firstChild);      /* 홈은 화면 맨 위 */

    el.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-v255tab]') : null;
      if (!b) return;
      var k = b.getAttribute('data-v255tab');
      try { if (navigator.vibrate) navigator.vibrate(5); } catch (er) {}
      var cur = activeTabKey();
      if (k === cur) {
        /* 이미 그 탭이면 맨 위로 */
        (qs('.rv-pane.is-active') || D.body).scrollIntoView({ behavior: 'smooth', block: 'start' });
        W.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      var tab = qs('.rv-tabbar .rv-tab[data-tab="' + k + '"]') || qs('.rv-tabbar .rv-tab[data-nav-action="' + k + '"]');
      if (tab) tab.click();
    });
    paintDots();
    bindScroll();
  }

  /* 다른 탭으로 옮기면 그 탭의 목차 바 아래로 도트를 다시 놓는다 */
  function relocateDots() {
    var el = $('v255Dots');
    if (el) el.parentNode.removeChild(el);
    if (!SHOW_TAB_DOTS) return;
    if (!el) { buildDots(); return; }
    var nav = qs('.rv-pane.is-active .v250-nav') || qs('#pane-home');
    if (!nav) return;
    if (nav.classList.contains('v250-nav')) {
      if (el.parentElement !== nav) nav.appendChild(el);
    } else if (el.parentElement !== nav) {
      nav.insertBefore(el, nav.firstChild);
    }
    paintDots();
  }

  function paintDots() {
    var el = $('v255Dots');
    if (!el) return;
    var cur = activeTabKey();
    var map = { map: 'map', search: 'search', home: 'home', lounge: 'lounge', mypage: 'mypage' };
    var want = map[cur] || cur;
    qsa('.d', el).forEach(function (b) {
      var on = b.getAttribute('data-v255tab') === want;
      b.classList.toggle('is-on', on);
      if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    el.classList.toggle('is-home', want === 'home');
  }

  function paneProgress() {
    /* v273 — 전환 중에는 팬 전체 rect·scrollHeight 를 읽지 않는다 */
    if (window.SG5Smooth && SG5Smooth.pause(paneProgress)) return;
    var pane = qs('.rv-pane.is-active');
    var bar = qs('.v255dots-bar i');
    if (!pane || !bar) return;
    /* v276 — 팬 rect·scrollHeight·pageYOffset 을 프레임마다 세 번 읽던 것.
       팬이 그대로면 600ms 캐시, 위치는 프레임당 한 번 읽은 값을 쓴다. */
    var nowT = Date.now();
    var tabNow = W.document.body.getAttribute('data-rv-tab') || 'home';
    if (paneProgress.__pane !== pane || paneProgress.__tab !== tabNow || !paneProgress.__at || nowT - paneProgress.__at > 600) {
      paneProgress.__pane = pane; paneProgress.__tab = tabNow; paneProgress.__at = nowT;
      var rr = pane.getBoundingClientRect();
      paneProgress.__top = rr.top + (SG5Perf.y());
      paneProgress.__total = pane.scrollHeight - W.innerHeight + 120;
    }
    var yNow = (window.SG5Perf && SG5Perf.y) ? SG5Perf.y() : (W.pageYOffset || 0);
    var top = paneProgress.__top || 0;
    var total = paneProgress.__total || 0;
    var done = yNow - top + W.innerHeight * 0.35;
    var pct = total > 200 ? clamp(done / total * 100, 0, 100) : 0;
    bar.style.width = pct.toFixed(1) + '%';
  }

  var raf = 0;
  function bindScroll() {
    if (bindScroll.done) return;
    bindScroll.done = 1;
    W.addEventListener('scroll', function () {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; paneProgress(); });
    }, { passive: true });
    D.addEventListener('scroll', function () {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; paneProgress(); });
    }, { capture: true, passive: true });
  }

  /* 탭이 바뀌면(rv-tab 클릭) 도트 위치·상태를 따라간다 */
  function watchTabs() {
    var bar = qs('.rv-tabbar');
    if (!bar || bar.__v255w) return;
    bar.__v255w = 1;
    bar.addEventListener('click', function (e) {
      if (!e.target.closest || !e.target.closest('.rv-tab')) return;
      setTimeout(function () { safe('relocate', relocateDots); }, 60);
      setTimeout(function () { safe('relocate2', relocateDots); }, 420);
    }, { passive: true });
    /* 탭이 어떻게 바뀌든(탭바·검색·sg5JumpTo) 도트가 따라간다 */
    setInterval(function () { safe('tick', function () { relocateDots(); paneProgress(); }); }, 1400);
  }

  function start() {
    injectCss();
    safe('card', buildCard);
    safe('dots', buildDots);
    safe('watch', watchTabs);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
  [900, 2200, 4200, 7000].forEach(function (ms) {
    setTimeout(function () { safe('late', function () { buildCard(); buildDots(); watchTabs(); }); }, ms);
  });
  /* 핀·계산기 값이 나중에 바뀌면 카드도 다시 그린다 */
  W.addEventListener('storage', function () { safe('recard', function () { var c = $('v255Health'); if (c) c.parentElement.removeChild(c); buildCard(); }); });
})();
