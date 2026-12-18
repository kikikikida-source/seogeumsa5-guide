/* ═══════════════════════════════════════════════════════════════════════════
   v330 · 쾌적한 사용환경 2차 — 속도 · 터치 · 연동 · 가독성
   ───────────────────────────────────────────────────────────────────────────
   브리프 6~10번을 한 파일에 담는다. (1차 v329 는 js/sg5-v329-tidy.js)

   6) 페이지 경량화 보조 · 첫 방문 탭 반쪽 프리워밍
      · 유휴 시간에 무거운 탭(사업·자료·사랑방)을 잠깐 '화면 밖에 세워' 배치·스타일을
        미리 계산해 두고 다시 걷어 낸다. 처음 탭을 눌렀을 때의 멈칫(실측 200~300ms)을
        줄이는 것이 목적. 지도(leaflet)·캔버스가 든 화면은 두 번 초기화될 수 있어 건너뛴다.
   7) 최소 터치 영역 44px · 가로 스크롤 목록 우측 페이드
      · 글자만 있는 작은 버튼(더보기·접기·닫기)은 실제 높이를 44px 로,
        밀집 칩은 40px 로 올리고(시각 크기는 그대로, 터치만 넓게) 히트 영역을 덧댄다.
      · 가로로 넘기는 칩 목록 오른쪽 끝에 자연스러운 페이드 마스크 — 끝까지 밀면 사라진다.
   8) 데이터 로딩 스켈레톤
      · 오늘의 신문 · Q&A · 커뮤니티 · 랭킹이 도착하기 전 빈 칸/`—` 대신 은은한 shimmer.
   9) 내 조건(권리가액·희망 평형) 1회 입력 → 전 계산기 자동 연동
      · 단일 소스는 기존 sg5_my_home_v1. MY BOX·분담금·이주비·세금·1+1·안전마진이
        한 값을 함께 쓰고, 사업 탭 맨 위에 '내 조건' 1줄 칩을 보여 준다.
  10) 다크 · 큰 글씨 가독성 — 저대비 회색 글씨 자동 교정
      · 화면에 실제로 그려진 색과 배경을 재서, 기준(4.5:1, 큰 글씨 3:1)에 못 미치는
        '회색 글씨'만 조금 진하게(다크에서는 밝게) 바꾼다. 색이 있는 글씨·브랜드색은
        건드리지 않는다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v330) return;
  window.__sg5v330 = 1;

  var W = window, D = document;
  var RM = false;
  try { RM = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
  try { if (/[?&]nov330=1/.test(location.search)) return; } catch (e) {}

  function $(id) { return D.getElementById(id); }
  function qsa(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function safe(name, fn) { try { return fn(); } catch (e) { if (W.console && console.warn) console.warn('[v330] ' + name, e && e.message); } }
  function later(fn, ms) { return setTimeout(function () { safe('later', fn); }, ms); }
  function idle(fn, timeout) {
    if (W.requestIdleCallback) { try { return W.requestIdleCallback(function (dl) { safe('idle', function () { fn(dl); }); }, { timeout: timeout || 1800 }); } catch (e) {} }
    return later(fn, timeout || 900);
  }
  function activePane() { return D.querySelector('.rv-pane.is-active'); }
  function paneOf(tab) { return $('pane-' + tab); }

  /* ═════════════════════════════════════════════════════════════════════════
     0) 스타일
     ═════════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* ── 7-a) 최소 터치 영역 ────────────────────────────────────────────── */
    /* 글자만 있는 단독 버튼 — 실제 높이 44px (시각 크기는 글자 그대로) */
    'html:root body .ios-desc-more,html:root body .sg5fold-btn,html:root body .sg5-more-btn,html:root body .ap-link{',
    '  min-height:44px !important; padding-top:11px !important; padding-bottom:11px !important;',
    '  box-sizing:border-box !important; align-items:center; }',
    /* 밀집 칩 — 40px (44px 히트는 v304 sg5-hit 가 덧댄다) */
    'html:root body .dsr-chips button,html:root body .sg5x-seg button,html:root body .sm-period-btn,',
    'html:root body .seg-row .seg,html:root body .m-tabs .m-tab,html:root body .f-btn,',
    'html:root body .type-tab,html:root body .rv-type,html:root body .txc-chips button,',
    'html:root body #txcRegChips button,html:root body #txcHouseChips button,html:root body #txcAreaChips button,',
    'html:root body #txcHoldChips button{ min-height:40px !important; box-sizing:border-box; }',
    /* 닫기 × — 44px 정사각 히트(보이는 원은 그대로) */
    'html:root body .rv-sheet-x,html:root body .att-close,html:root body .att-zoom-x,html:root body .sg5-auth-x,',
    'html:root body .v220-x,html:root body .lb-close,html:root body .news-modal-close{ min-width:44px; min-height:44px; }',
    /* 서브탭 칩은 줄어들지 않게 — 글자가 칩 안에서 잘리는 대신 목록이 가로로 흐르고
       오른쪽 끝은 페이드로 자연스럽게 사라진다(.rv-subtabs 는 스크롤 컨테이너) */
    'html:root body .rv-subtabs .rv-subtab,html:root body .v256-seg .v256-s{ flex:0 0 auto !important; min-width:max-content; }',
    'html:root body .rv-subtabs{ scroll-behavior:smooth; }',
    /* iOS 히트 확장을 더 많은 단독 컨트롤에 */
    'html:root body .sg5-fold-x::after,html:root body .sg5-cond-go::after{content:"";position:absolute;inset:-8px;}',
    'html:root body .sg5-cond{position:relative;}',

    /* ── 7-b) 가로 스크롤 우측 페이드 ───────────────────────────────────── */
    'html:root body .sg5-fadex{ --sg5-fx:30px;',
    '  -webkit-mask-image:linear-gradient(to right,#000 calc(100% - var(--sg5-fx)),rgba(0,0,0,0) 100%);',
    '  mask-image:linear-gradient(to right,#000 calc(100% - var(--sg5-fx)),rgba(0,0,0,0) 100%);',
    '  transition:none; }',
    'html:root body .sg5-fadex.sg5-fx-mid{',
    '  -webkit-mask-image:linear-gradient(to right,rgba(0,0,0,0) 0,#000 var(--sg5-fx),#000 calc(100% - var(--sg5-fx)),rgba(0,0,0,0) 100%);',
    '  mask-image:linear-gradient(to right,rgba(0,0,0,0) 0,#000 var(--sg5-fx),#000 calc(100% - var(--sg5-fx)),rgba(0,0,0,0) 100%); }',
    'html:root body .sg5-fadex.sg5-fx-end{',
    '  -webkit-mask-image:linear-gradient(to right,rgba(0,0,0,0) 0,#000 var(--sg5-fx));',
    '  mask-image:linear-gradient(to right,rgba(0,0,0,0) 0,#000 var(--sg5-fx)); }',
    'html:root body .sg5-fadex.sg5-fx-none{ -webkit-mask-image:none; mask-image:none; }',

    /* ── 8) 스켈레톤 ────────────────────────────────────────────────────── */
    'html:root body .sg5sk{ display:flex; flex-direction:column; gap:11px; padding:4px 2px 6px; }',
    'html:root body .sg5sk-row{ display:flex; gap:11px; align-items:flex-start; }',
    'html:root body .sg5sk-b{ border-radius:12px; background:linear-gradient(100deg,rgba(120,132,150,.10) 20%,rgba(120,132,150,.20) 38%,rgba(120,132,150,.10) 56%);',
    '  background-size:280% 100%; animation:sg5skShim 1.5s linear infinite; }',
    'html:root body .sg5sk-th{ width:56px; height:44px; flex:0 0 56px; border-radius:10px; }',
    'html:root body .sg5sk-col{ flex:1 1 auto; display:flex; flex-direction:column; gap:7px; }',
    'html:root body .sg5sk-l1{ height:13px; width:86%; }',
    'html:root body .sg5sk-l2{ height:11px; width:62%; }',
    'html:root body .sg5sk-l3{ height:11px; width:38%; }',
    'html:root[data-theme="dark"] body .sg5sk-b{ background:linear-gradient(100deg,rgba(255,255,255,.06) 20%,rgba(255,255,255,.14) 38%,rgba(255,255,255,.06) 56%); background-size:280% 100%; }',
    '@keyframes sg5skShim{ 0%{background-position:140% 0;} 100%{background-position:-40% 0;} }',
    '@media (prefers-reduced-motion: reduce){ html:root body .sg5sk-b{ animation:none; } }',

    /* ── 9) 내 조건 칩 ──────────────────────────────────────────────────── */
    'html:root body .sg5-cond{ display:flex; align-items:center; gap:6px; width:100%; margin:0 0 9px; padding:7px 10px;',
    '  border:1px solid rgba(0,113,227,.13); border-radius:11px; background:rgba(240,246,255,.72);',
    '  font:inherit; text-align:left; cursor:pointer; -webkit-tap-highlight-color:transparent; min-height:38px; box-sizing:border-box; }',
    'html:root body .sg5-cond:active{ opacity:.72; }',
    'html:root body .sg5-cond-k{ flex:0 0 auto; font-size:10.5px; font-weight:800; letter-spacing:.02em; color:#0A63C8;',
    '  background:#fff; border:1px solid rgba(0,113,227,.16); border-radius:999px; padding:1px 6px; }',
    'html:root body .sg5-cond-v{ flex:1 1 auto; min-width:0; font-size:12px; font-weight:800; color:#12324F;',
    '  white-space:nowrap; overflow:hidden; text-overflow:ellipsis; letter-spacing:-.01em; }',
    'html:root body .sg5-cond-go{ flex:0 0 auto; font-size:11.5px; font-weight:800; color:#0A63C8; white-space:nowrap; }',
    'html:root[data-theme="dark"] body .sg5-cond{ border-color:rgba(90,160,255,.26); background:rgba(32,66,112,.42); }',
    'html:root[data-theme="dark"] body .sg5-cond-k{ background:rgba(10,26,46,.75); color:#9ED3FF; border-color:rgba(120,180,255,.32); }',
    'html:root[data-theme="dark"] body .sg5-cond-v{ color:#EAF2FF; }',
    'html:root[data-theme="dark"] body .sg5-cond-go{ color:#9ED3FF; }',
    'html:root body .sg5-cond.is-empty .sg5-cond-v{ font-weight:700; color:#5B6675; }',
    /* 아직 아무 값도 없으면 칩을 숨긴다 — 빈 안내 상자를 하나 더 얹지 않는다 */
    'html:root body .sg5-cond.is-empty{ display:none !important; }',
    'html:root[data-theme="dark"] body .sg5-cond.is-empty .sg5-cond-v{ color:#B9C6D8; }',
    /* 큰 글씨에서 칩이 두 줄로 깨지지 않게 */
    'p.sg5-cond-v{ margin:0; }'
  ].join('\n');

  function injectCss() {
    var el = $('sg5V330Css');
    if (!el) { el = D.createElement('style'); el.id = 'sg5V330Css'; (D.head || D.documentElement).appendChild(el); }
    if (el.getAttribute('data-v') !== 'v330') { el.textContent = CSS; el.setAttribute('data-v', 'v330'); }
  }

  /* ═════════════════════════════════════════════════════════════════════════
     1) 내 조건 — 단일 소스(sg5_my_home_v1) 연동
     ═════════════════════════════════════════════════════════════════════════ */
  var MY_KEY = 'sg5_my_home_v1';
  var CALC_KEY = 'sg5_calc_v1';
  var TYPES = [
    { name: '59타입', price: 450000000, sm: '59' },
    { name: '84타입', price: 627780000, sm: '84' },
    { name: '99타입', price: 740000000, sm: '99' },
    { name: '116타입', price: 860000000, sm: '' },
    { name: '127타입', price: 940000000, sm: '' },
    { name: '95T타입', price: 780000000, sm: '' },
    { name: '103T타입', price: 840000000, sm: '' }
  ];
  var busy = 0;

  function LS(k) { try { return W.localStorage.getItem(k); } catch (e) { return null; } }
  function LSset(k, v) { try { W.localStorage.setItem(k, v); } catch (e) {} }
  function num(v) { return parseInt(String(v == null ? '' : v).replace(/[^0-9]/g, ''), 10) || 0; }
  function comma(n) { return n ? Math.round(n).toLocaleString('ko-KR') : '0'; }
  function eok(n) {
    n = Math.max(0, Math.round(n || 0));
    var e = Math.floor(n / 100000000), m = Math.round((n % 100000000) / 10000);
    if (e && m) return e + '억 ' + m.toLocaleString('ko-KR') + '만';
    if (e) return e + '억';
    return m.toLocaleString('ko-KR') + '만';
  }
  function typeByPrice(p) {
    p = num(p);
    for (var i = 0; i < TYPES.length; i++) if (TYPES[i].price === p) return TYPES[i];
    return null;
  }
  function readMy() {
    try {
      var d = JSON.parse(LS(MY_KEY) || 'null');
      /* v466 — 100만 원 미만은 입력 중 부분값(1원 등)으로 보고 내 조건으로 읽지 않는다 */
      if (d && +d.right >= 1000000) return { right: +d.right, price: String(d.price || '627780000') };
    } catch (e) {}
    return null;
  }
  function writeMy(right, price) {
    right = Math.max(0, Math.round(right || 0));
    /* v466 — 저장 버튼(rvSaveMy)과 같은 100만 원 기준. 입력 중 부분값으로 저장값을 덮어쓰지 않는다 */
    if (right < 1000000) return;
    price = String(+price || 627780000);
    LSset(MY_KEY, JSON.stringify({ right: right, price: price, ts: Date.now() }));
    /* 다른 모듈(내보내기·백업·마이페이지)이 읽는 계산기 저장값도 같은 값으로 */
    try {
      var c = JSON.parse(LS(CALC_KEY) || '{}') || {};
      c.asset = right; c.price = +price;
      LSset(CALC_KEY, JSON.stringify(c));
    } catch (e) {}
  }

  /* 계산기별 입력 → 내 조건 반영 */
  function fromInput(el) {
    if (busy) return;
    var id = el && el.id;
    if (!id) return;
    var price = null;
    var my = readMy();
    if (my) price = my.price;

    if (id === 'rvRight') {
      /* v466 — 입력 중 한 글자('1' 등)를 저장·반영하면 MY BOX 설정 폼이 카드 보기로 바뀌며
         포커스와 키보드가 튕겼다. 100만 원 이상이 될 때까지는 아무것도 하지 않는다. */
      var rvVal = num(el.value);
      if (rvVal < 1000000) return;
      var t = D.querySelector('#rvMy .rv-type.is-sel');
      writeMy(rvVal, t ? t.getAttribute('data-price') : (price || '627780000'));
    } else if (id === 'assetInput') {
      var act = D.querySelector('.type-tab.active');
      var asVal = num(el.value);
      if (asVal < 1000000) return;
      writeMy(asVal, act ? act.getAttribute('data-price') : (price || '627780000'));
    } else if (id === 'mlcAsset') {
      var mlcVal = num(el.value);
      if (mlcVal < 1000000) return;
      writeMy(mlcVal, price || '627780000');
    } else if (id === 'txcRight') {
      var txcVal = num(el.value) * 10000;
      if (txcVal < 1000000) return;
      writeMy(txcVal, price || '627780000');
    } else if (id === 'v4bRight') {
      var v4Val = num(el.value);
      if (v4Val < 1000000) return;
      writeMy(v4Val, price || '627780000');
    } else {
      return;
    }
    applyAll(el.id);
    paintChip();
  }

  function fromChip(el) {
    if (busy) return;
    var my = readMy();
    var cl = el.classList;
    if (cl.contains('rv-type')) {
      /* MY BOX 평형 칩 — 권리가액이 아직 없으면 저장하지 않는다(카드가 반쯤 만들어지지 않게) */
      if (my && my.right > 0) { writeMy(my.right, el.getAttribute('data-price')); applyAll('rv-type'); paintChip(); }
      return;
    }
    if (cl.contains('type-tab')) {
      var cur = num((($('assetInput') || {}).value));
      writeMy(cur > 0 ? cur : (my ? my.right : 0), el.getAttribute('data-price'));
      applyAll('type-tab'); paintChip(); return;
    }
    if (cl.contains('sm-type-btn')) {
      var t = el.getAttribute('data-type');
      var hit = null;
      for (var i = 0; i < TYPES.length; i++) if (TYPES[i].sm === t) hit = TYPES[i];
      if (hit && my && my.right > 0) { writeMy(my.right, hit.price); applyAll('sm-type-btn'); paintChip(); }
      return;
    }
  }

  /* 내 조건 → 모든 계산기 */
  function applyAll(src) {
    var my = readMy();
    if (!my) return;
    busy++;
    try {
      var t = typeByPrice(my.price) || TYPES[1];
      var right = my.right, price = t.price;

      /* MY BOX — rvRight 입력 중에는 설정 폼을 그대로 두고 다른 계산기만 맞춘다(v466) */
      if (src !== 'rv' && src !== 'rv-type' && src !== 'rvRight') {
        var rv = $('rvRight');
        if (rv && D.activeElement !== rv) rv.value = comma(right);
        var chips = qsa('#rvMy .rv-type');
        for (var i = 0; i < chips.length; i++) chips[i].classList.toggle('is-sel', +chips[i].getAttribute('data-price') === price);
        safe('rvPaint', function () { if (typeof W.rvPaintMy === 'function') W.rvPaintMy(); });
      }

      /* 분담금 계산기 */
      if (src !== 'calc' && src !== 'type-tab') {
        safe('setAsset', function () { if (typeof W.setAsset === 'function') W.setAsset(right); });
        var tab = D.querySelector('.type-tab[data-price="' + price + '"]');
        if (tab) safe('selectType', function () { if (typeof W.selectType === 'function') W.selectType(tab); });
      }

      /* 이주비 한도 */
      if (src !== 'mlcAsset') {
        var mlc = $('mlcAsset');
        if (mlc && D.activeElement !== mlc) {
          mlc.value = comma(right);
          safe('mlcFire', function () { mlc.dispatchEvent(new Event('input', { bubbles: true })); });
        }
      }

      /* 세금(취득·양도) — 만 원 단위 */
      if (src !== 'txcRight') {
        var txc = $('txcRight');
        if (txc && D.activeElement !== txc) {
          txc.value = comma(Math.round(right / 10000));
          safe('txcFire', function () { txc.dispatchEvent(new Event('input', { bubbles: true })); });
        }
      }

      /* 1+1 분양 */
      if (src !== 'v4bRight') {
        var v4 = $('v4bRight');
        if (v4 && D.activeElement !== v4) {
          v4.value = comma(right);
          safe('v4bFire', function () { v4.dispatchEvent(new Event('input', { bubbles: true })); });
        }
      }

      /* 안전마진 평형 칩 (59·84·99 만) */
      if (src !== 'sm-type-btn' && t.sm) {
        var smb = D.querySelector('.sm-type-btn[data-type="' + t.sm + '"]');
        if (smb && !smb.classList.contains('is-active')) safe('smClick', function () { smb.click(); });
      }
    } finally { busy--; }
  }

  /* ═════════════════════════════════════════════════════════════════════════
     1-b) '내 조건' 1줄 칩 (사업 탭 맨 위)
     ═════════════════════════════════════════════════════════════════════════ */
  function chipEl() {
    var c = $('sg5CondChip');
    if (c) return c;
    var pane = paneOf('biz');
    if (!pane) return null;
    c = D.createElement('button');
    c.type = 'button';
    c.id = 'sg5CondChip';
    c.className = 'sg5-cond is-empty';
    c.setAttribute('aria-label', '내 조건 바꾸기 — 권리가액과 희망 평형');
    c.innerHTML = '<span class="sg5-cond-k">내 조건</span>'
      + '<span class="sg5-cond-v">한 번 넣으면 모든 계산기에 함께 적용됩니다</span>'
      + '<span class="sg5-cond-go">설정하기 ›</span>';
    c.addEventListener('click', function () {
      safe('chipJump', function () {
        if (typeof W.sg5JumpTo === 'function') W.sg5JumpTo('rvMy', { flash: true });
        else if (typeof W.rvShowTab === 'function') W.rvShowTab('home');
      });
      later(function () { safe('chipEdit', function () { if (typeof W.rvEditMy === 'function') W.rvEditMy(); }); }, 260);
    });
    /* '내 돈 계산'(계산기 모음) 맨 위 — 계산기를 쓰는 자리에서 바로 보이게.
       (사업 현황 맨 위에는 이미 '관심 평형·목표 분담금' 카드가 있어 두 줄이 겹쳐 보인다) */
    var host = $('biz-calc') || pane;
    host.insertBefore(c, host.firstChild);
    return c;
  }

  function paintChip() {
    var c = chipEl();
    if (!c) return;
    var my = readMy();
    var v = c.querySelector('.sg5-cond-v'), go = c.querySelector('.sg5-cond-go');
    if (my) {
      var t = typeByPrice(my.price) || TYPES[1];
      c.classList.remove('is-empty');
      if (v) v.textContent = '권리가액 ' + eok(my.right) + ' · ' + t.name;
      if (go) go.textContent = '바꾸기 ›';
    } else {
      c.classList.add('is-empty');
      if (v) v.textContent = '한 번 넣으면 모든 계산기에 함께 적용됩니다';
      if (go) go.textContent = '설정하기 ›';
    }
  }

  /* ═════════════════════════════════════════════════════════════════════════
     2) 가로 스크롤 페이드
     ═════════════════════════════════════════════════════════════════════════ */
  var RAIL_SEL = [
    '.ice-rail', '.a120-rail', '.sg5-rail', '.bx-chips', '.zc-chips', '.dtl', '.v256-seg',
    '.sg5cm-tabs', '.dsr-chips', '.txc-chips', '.sm-types', '.sg5-rank-list',
    '.news-rail', '.ap-chipbar', '.sg5x-seg', '.seg-row', '.m-tabs', '.type-tabs',
    '.rv-subtabs', '.v250-nav', '.rv-tabbar-in', '.sg5cm-tabs', '.ice-center', '.sg5c2-pick'
  ].join(',');

  function paintRail(el) {
    var max = el.scrollWidth - el.clientWidth;
    if (max <= 4) { el.classList.remove('sg5-fadex', 'sg5-fx-mid', 'sg5-fx-end', 'sg5-fx-none'); return; }
    var x = el.scrollLeft || 0;
    el.classList.add('sg5-fadex');
    var atStart = x <= 2, atEnd = x >= max - 2;
    el.classList.toggle('sg5-fx-mid', !atStart && !atEnd);
    el.classList.toggle('sg5-fx-end', atEnd);
    el.classList.remove('sg5-fx-none');
  }
  function paintRails(root) {
    qsa(RAIL_SEL, root || activePane() || D).forEach(function (el) { if (el && el.nodeType === 1) paintRail(el); });
  }
  var railTimer = 0;
  D.addEventListener('scroll', function (e) {
    var el = e.target;
    if (!el || el.nodeType !== 1 || !el.classList || !el.classList.contains('sg5-fadex')) return;
    if (railTimer) return;
    railTimer = requestAnimationFrame(function () { railTimer = 0; paintRail(el); });
  }, { passive: true, capture: true });

  /* ═════════════════════════════════════════════════════════════════════════
     3) 스켈레톤
     ═════════════════════════════════════════════════════════════════════════ */
  function skelHTML(rows, thumb) {
    var out = '<div class="sg5sk" aria-hidden="true">';
    for (var i = 0; i < rows; i++) {
      out += '<div class="sg5sk-row">'
        + (thumb === false ? '' : '<div class="sg5sk-b sg5sk-th"></div>')
        + '<div class="sg5sk-col"><div class="sg5sk-b sg5sk-l1"></div>'
        + '<div class="sg5sk-b sg5sk-l2"></div>'
        + (i % 2 ? '<div class="sg5sk-b sg5sk-l3"></div>' : '')
        + '</div></div>';
    }
    return out + '</div>';
  }

  function skelInto(host, rows, thumb) {
    if (!host) return null;
    var box = host.querySelector(':scope > .sg5sk');
    if (box) return box;
    if (host.getAttribute('data-sg5sk') === 'done') return null;
    host.setAttribute('data-sg5sk', 'on');
    host.insertAdjacentHTML('afterbegin', skelHTML(rows || 3, thumb));
    var real = function () {
      return Array.prototype.some.call(host.children, function (c) { return !c.classList.contains('sg5sk'); });
    };
    var kill = function () {
      var b = host.querySelector(':scope > .sg5sk');
      if (b) b.remove();
      host.setAttribute('data-sg5sk', 'done');
      try { mo.disconnect(); } catch (e) {}
      clearTimeout(to);
    };
    var mo = new MutationObserver(function () { if (real()) kill(); });
    mo.observe(host, { childList: true });
    var to = setTimeout(kill, 15000);
    return host.querySelector(':scope > .sg5sk');
  }

  function skel(sel, rows, thumb) {
    var host = typeof sel === 'string' ? D.querySelector(sel) : sel;
    if (!host) return null;
    if (host.getAttribute('data-sg5sk') === 'done') return null;
    /* 이미 그려진 내용이 있으면 건드리지 않는다 */
    var hasReal = Array.prototype.some.call(host.children, function (c) { return !c.classList.contains('sg5sk'); });
    if (hasReal) { host.setAttribute('data-sg5sk', 'done'); return null; }
    return skelInto(host, rows, thumb);
  }

  function paintSkeletons() {
    /* 오늘의 신문 — 첫 지면이 즉시 그려지므로 보통은 '이미 내용 있음'으로 끝난다.
       지면 응답이 늦어 빈 채로 남는 경우에만 뼈대가 보인다. */
    skel('#newsPaperRoot', 4, true);
    /* Q&A — '질문을 불러오는 중입니다…' 글자 대신 은은한 뼈대(높이를 미리 잡아 밀림도 없앤다) */
    var qa = D.querySelector('#qaList');
    if (qa && /불러오는 중/.test(qa.textContent || '')) {
      qa.textContent = '';
      skelInto(qa, 3, false);
    }
    /* 인기 단지·정비구역 랭킹(모달) — 열었을 때 빈 칸 대신 */
    skel('#sg5RankList', 4, false);
  }

  /* Q&A 목록은 부팅 뒤에 만들어지므로 몇 초간 지켜본다(가볍게 8회) */
  function watchSkeletons() {
    var n = 0;
    var iv = setInterval(function () {
      n++;
      paintSkeletons();
      if (n >= 10) clearInterval(iv);
    }, 600);
  }

  /* ═════════════════════════════════════════════════════════════════════════
     4) 저대비 회색 글씨 교정 (다크·큰 글씨 포함)
     ═════════════════════════════════════════════════════════════════════════ */
  var TEXT_SEL = 'p,span,em,b,strong,i,small,div,li,a,button,td,th,dt,dd,label,summary,figcaption,time,h1,h2,h3,h4,h5,h6';
  var patchedCount = 0;
  var patchSeen = typeof WeakSet === 'function' ? new WeakSet() : null;

  function parseRGB(s) {
    var m = /rgba?\(([^)]+)\)/.exec(s || '');
    if (!m) return null;
    var p = m[1].split(',').map(function (v) { return parseFloat(v); });
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }
  function relLum(c) {
    function f(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  }
  function ratioOf(a, b) {
    var l1 = relLum(a), l2 = relLum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  function blends(fg, bg) {
    return { r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 };
  }
  function bgOf(el) {
    var n = el, acc = null, guard = 0;
    while (n && n.nodeType === 1 && guard++ < 24) {
      var cs;
      try { cs = getComputedStyle(n); } catch (e) { return null; }
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return null;   /* 그라데이션·사진 위는 판정 보류 */
      var c = parseRGB(cs.backgroundColor);
      if (c && c.a > 0) {
        if (!acc) acc = c;
        else acc = { r: acc.r * acc.a + c.r * (1 - acc.a), g: acc.g * acc.a + c.g * (1 - acc.a), b: acc.b * acc.a + c.b * (1 - acc.a), a: acc.a + c.a * (1 - acc.a) };
        if (acc.a >= 0.99) break;
      }
      n = n.parentElement;
    }
    if (!acc || acc.a < 0.99) return null;
    return { r: acc.r, g: acc.g, b: acc.b, a: 1 };
  }
  function isGrayish(c) {
    var mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b);
    if ((mx - mn) <= 46) return true;                       /* 회색·슬레이트 계열 */
    /* 파랑 계열(링크·강조 숫자)만 함께 본다 — 주황·초록 같은 색은 칩 배경 위라 건드리지 않는다 */
    return !!(c.b > 150 && c.b >= c.g + 18 && c.g >= c.r - 12);
  }
  function adjust(c, bg, need) {
    var dark = relLum(bg) > 0.45;
    var best = c;
    for (var k = 1; k <= 14; k++) {
      var t = k / 14;
      var cand = dark
        ? { r: c.r * (1 - t), g: c.g * (1 - t), b: c.b * (1 - t) * 0.98, a: 1 }
        : { r: c.r + (255 - c.r) * t, g: c.g + (255 - c.g) * t, b: c.b + (255 - c.b) * t, a: 1 };
      best = cand;
      if (ratioOf(cand, bg) >= need + 0.15) break;
    }
    return best;
  }

  function resetPatch() {
    if (patchEls) patchEls = new WeakMap();
    if (patchSeen) patchSeen = new WeakSet();
    patchPos = (typeof WeakMap === 'function') ? new WeakMap() : null;
    patchDone = (typeof WeakSet === 'function') ? new WeakSet() : null;
    /* v331 · 표시 이름을 data-sg5ct 로 옮겼다 — 예전 data-sg5c 는 v253 카드 규격의
       '이미 규격을 입혔다' 가드와 이름이 겹쳐, 색을 되돌릴 때마다 그 가드까지 지워
       카드 상단 키커·큰 숫자가 3중으로 쌓였다(2026-12-12). */
    qsa('[data-sg5ct="1"]').forEach(function (el) { el.style.removeProperty('color'); el.removeAttribute('data-sg5ct'); });
  }

  /* 새로 그려진 글씨를 다시 훑는다 — 이미 본 요소는 patchSeen 이 싸게 건너뛴다 */
  function topUpPatch(root, passes, budget) {
    if (!root) return;
    if (patchPos) patchPos.set(root, 0);
    if (patchDone && patchDone.delete) patchDone.delete(root);
    finishPatch(root, passes || 6, budget || 30);
  }

  function finishPatch(root, passes, budget) {
    if (!root) return;
    passes = passes || 20;
    var k = 0;
    (function again() {
      idle(function () {
        var did = patchContrast(root, budget || 40);
        k++;
        if (did > 0 && k < passes && !(patchDone && patchDone.has(root))) later(again, 120);
      }, 700);
    })();
  }

  var patchPos = (typeof WeakMap === 'function') ? new WeakMap() : null;
  var patchDone = (typeof WeakSet === 'function') ? new WeakSet() : null;

  function hasDirectText(el) {
    var k = el.firstChild;
    while (k) {
      if (k.nodeType === 3 && (k.nodeValue || '').trim()) return true;
      k = k.nextSibling;
    }
    return false;
  }

  /* 화면에 그려진 회색 글씨만, 기준(4.5:1 · 큰 글씨 3:1)에 닿을 때까지 조금씩 진하게.
     한 번에 다 훑으면 프레임이 끊기므로 budgetMs 만큼만 하고, 다음 유휴에 이어서 한다. */
  /* v354 — 패스마다 root.querySelectorAll(수천 개)을 다시 만들던 것(한 번에 282ms).
     같은 DOM(노드 수가 같으면)이면 목록을 그대로 다시 쓴다. */
  var patchEls = (typeof WeakMap === 'function') ? new WeakMap() : null;
  function textElsOf(root) {
    if (!patchEls) return root.querySelectorAll(TEXT_SEL);
    var n = root.getElementsByTagName('*').length;
    var c = patchEls.get(root);
    if (c && c.n === n && (Date.now() - c.at) < 8000) return c.list;
    var list = root.querySelectorAll(TEXT_SEL);
    patchEls.set(root, { n: n, list: list, at: Date.now() });
    return list;
  }
  function patchContrast(root, budgetMs) {
    /* v332 — 전환 창 안에서는 전체 훑기를 미룬다(창이 닫힌 뒤 프레임 예산으로 한 번) */
    if (window.__sg5v332Hold && window.__sg5v332Hold(patchContrast, this, arguments)) return 0;
    /* v354 — 스크롤·전환·숨김 중이면 멎은 뒤로 */
    if (window.SG5Sched && window.SG5Sched.busy()) { window.SG5Sched.after('v330patch', function () { patchContrast(root, budgetMs); }); return 0; }
    if (!root) return 0;
    if (patchDone && patchDone.has(root)) return 0;
    var t0 = (W.performance && performance.now) ? performance.now() : Date.now();
    var els = textElsOf(root);
    var startIdx = patchPos ? (patchPos.get(root) || 0) : 0;
    var n = 0, i = startIdx;
    for (; i < els.length; i++) {
      if (budgetMs && ((i - startIdx) & 127) === 127) {
        var t = (W.performance && performance.now) ? performance.now() : Date.now();
        if (t - t0 > budgetMs) break;
      }
      var el = els[i];
      if (patchSeen) { if (patchSeen.has(el)) continue; }
      if (!hasDirectText(el)) continue;
      /* v430 · 부산 부동산 히트맵은 자체 팔레트·대비(AA 4.5:1)를 쓰므로 손대지 않는다 */
      if (el.closest && el.closest('#sg5MarketDataAnalysis .mda-tree')) continue;
      var cs;
      try { cs = getComputedStyle(el); } catch (e) { continue; }
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.2) continue;
      var fg = parseRGB(cs.color);
      if (!fg) continue;
      /* 색이 있는 글씨(브랜드 파랑·주황 등)는 손대지 않는다 — 배경을 재기 전에 빠르게 거른다 */
      if (fg.a >= 1 && !isGrayish(fg)) { if (patchSeen) patchSeen.add(el); continue; }
      if (patchSeen) patchSeen.add(el);
      var bg = bgOf(el);
      if (!bg) continue;
      var eff = fg.a < 1 ? blends(fg, bg) : fg;
      if (!isGrayish(eff)) continue;
      var fs = parseFloat(cs.fontSize) || 14;
      var bold = (parseInt(cs.fontWeight, 10) || 400) >= 600;
      var need = (fs >= 24 || (fs >= 18.66 && bold)) ? 3 : 4.5;
      if (ratioOf(eff, bg) >= need) continue;
      var fix = adjust(eff, bg, need);
      if (ratioOf(fix, bg) < need - 0.05) continue;
      el.style.setProperty('color', 'rgb(' + Math.round(fix.r) + ',' + Math.round(fix.g) + ',' + Math.round(fix.b) + ')', 'important');
      el.setAttribute('data-sg5ct', '1');
      n++;
    }
    if (patchPos) patchPos.set(root, i);
    if (i >= els.length && patchDone) patchDone.add(root);
    patchedCount += n;
    return n;
  }

  /* ═════════════════════════════════════════════════════════════════════════
     5) 첫 방문 탭 반쪽 프리워밍
     ═════════════════════════════════════════════════════════════════════════ */
  var HEAVY = ['pane-biz', 'pane-docs', 'pane-lounge'];   /* 지도(leaflet)·캔버스가 든 market 은 제외 */
  var warmed = {};

  function canWarm() {
    if (RM) return false;
    if (D.visibilityState !== 'visible') return false;
    try {
      var c = navigator.connection || {};
      if (c.saveData) return false;
      if (c.effectiveType && /(^|-)2g$/.test(c.effectiveType)) return false;
    } catch (e) {}
    return true;
  }

  function warmOne(id) {
    var pane = $(id);
    if (!pane || pane.classList.contains('is-active')) return false;
    if (warmed[id]) return false;
    warmed[id] = 1;
    /* 떼어 둔 화면이면 붙인다(붙이는 값은 1~8ms — 배치가 비싸다) */
    safe('warmMount', function () {
      if (W.SG5Lazy && W.SG5Lazy.detached && W.SG5Lazy.detached().indexOf(id) >= 0) W.SG5Lazy.mount(id, 'warm');
    });
    var nodes = pane.getElementsByTagName('*').length;
    if (nodes < 1200) return false;
    /* 캔버스·지도·PDF 뷰어·영상이 든 화면은 '잠깐 보이기'가 초기화를 두 번 부를 수 있어 건너뛴다 */
    if (pane.querySelector('canvas,iframe,video,.leaflet-container,.pdf-viewer,lottie-player')) return false;
    var prev = pane.getAttribute('style') || '';
    var t0 = (W.performance && performance.now) ? performance.now() : Date.now();
    try {
      pane.style.cssText += ';display:block;position:absolute;left:0;top:0;width:100%;'
        + 'visibility:hidden;pointer-events:none;z-index:-1;contain:layout style paint;';
      pane.setAttribute('aria-hidden', 'true');
      void pane.scrollHeight;                      /* 배치를 여기서 미리 계산한다 */
      patchContrast(pane, 90);                     /* 색 교정도 미리 */
    } catch (e) {} finally {
      if (prev) pane.setAttribute('style', prev); else pane.removeAttribute('style');
      pane.removeAttribute('aria-hidden');
    }
    finishPatch(pane, 20, 48);                     /* 남은 글씨는 유휴에 끝까지 이어서 */
    later(function () { topUpPatch(pane, 4, 26); }, 2500);   /* 그 뒤 새로 그려진 글씨 */
    var ms = ((W.performance && performance.now) ? performance.now() : Date.now()) - t0;
    W.__sg5v330warm = W.__sg5v330warm || {};
    W.__sg5v330warm[id] = +ms.toFixed(1);
    /* 스크롤 판·관성 계산에 끼어들지 않게, 잠시 뒤 다시 떼어 둔다 */
    later(function () {
      if (!pane.classList.contains('is-active')) safe('warmDetach', function () { if (W.SG5Lazy && W.SG5Lazy.detach) W.SG5Lazy.detach(id, 'warm'); });
    }, 2600);
    return true;
  }

  function prewarm() {
    if (!canWarm()) return;
    /* 첫 화면(홈)의 첫 스크롤·첫 탭이 끊기지 않게 충분히 뒤에
       (v422 · 첫 로드 3초 창에서 프리워밍이 롱태스크를 만들지 않도록 1.8s → 2.8s) */
    later(function () {
      var i = 0;
      (function step() {
        if (i >= HEAVY.length) return;
        var id = HEAVY[i++];
        idle(function () { if (canWarm()) warmOne(id); }, 1200);
        later(step, 900);
      })();
    }, 2800);
  }

  /* ═════════════════════════════════════════════════════════════════════════
     6) 부팅 · 이벤트
     ═════════════════════════════════════════════════════════════════════════ */
  function onReady() {
    injectCss();
    /* 내 조건이 이미 있으면 모든 계산기에 같은 값을 채운다 */
    if (readMy()) applyAll('boot');
    paintChip();
    paintSkeletons();
    watchSkeletons();
    paintRails();
    later(function () { paintRails(); }, 1200);
    safe('patchHome', function () { const p = activePane(); if (p) patchContrast(p, 90); });

    /* 입력 — 캡처 단계에서 먼저 받아 저장소를 갱신한다 */
    D.addEventListener('input', function (e) {
      var t = e.target;
      if (!t || !t.id) return;
      if (['rvRight', 'assetInput', 'mlcAsset', 'txcRight', 'v4bRight'].indexOf(t.id) < 0) return;
      fromInput(t);
    }, true);

    /* 칩·버튼 */
    D.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target : null;
      if (!t) return;
      var chip = t.closest('.rv-type, .type-tab, .sm-type-btn');
      if (chip) { later(function () { fromChip(chip); }, 0); }
      if (t.closest('.rv-my-save')) later(function () { if (readMy()) { applyAll('rv-save'); paintChip(); } }, 0);
      if (t.closest('.rv-type') && !readMy()) paintChip();
    }, true);

    /* 탭이 바뀌면: 그 화면의 페이드·저대비를 그 자리에서 한 번 */
    var lastTab = '';
    function onTab() {
      /* v332 — 전환 중에는 화면 훑기를 하지 않는다(창이 닫힌 뒤 한 번) */
      if (window.__sg5v332Hold && window.__sg5v332Hold(onTab, this, arguments)) return;
      var pane = activePane();
      if (!pane) return;
      var id = pane.id;
      if (id === lastTab) return;
      lastTab = id;
      paintRails(pane);
      later(function () { paintRails(pane); }, 320);
      /* 프리워밍을 못 한 화면은 들어온 김에 교정(프레임 예산 24ms) */
      topUpPatch(pane, 6, 26);
      if (id === 'pane-biz') paintChip();
    }
    var mo = new MutationObserver(function () { onTab(); });
    try { mo.observe(D.querySelector('.rv-panes') || D.body, { attributes: true, attributeFilter: ['class'], subtree: true }); } catch (e) {}
    D.addEventListener('click', function () { later(onTab, 40); }, { passive: true, capture: true });

    /* 테마·글자 크기가 바뀌면 색을 다시 잰다 */
    var reTheme = 0;
    function onTheme() {
      if (reTheme) clearTimeout(reTheme);
      reTheme = setTimeout(function () {
        safe('rePatch', function () { resetPatch(); patchContrast(activePane(), 120); paintRails(); });
      }, 220);
    }
    try {
      new MutationObserver(onTheme).observe(D.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-sg5-fs', 'class'] });
    } catch (e) {}

    /* 신문이 도착하면 스켈레톤 정리(모듈이 innerHTML 을 갈아끼우므로 옵저버가 이미 잡는다) */
    prewarm();
  }

  /* 바깥에서 확인할 수 있게 */
  W.SG5V330 = {
    version: 'v330',
    my: readMy,
    set: function (right, price) { writeMy(right, price); applyAll('api'); paintChip(); },
    apply: applyAll,
    patch: function (root) { return patchContrast(root || activePane(), 0); },
    reset: function () { resetPatch(); },
    patched: function () { return patchedCount; },
    rails: function () { return qsa('.sg5-fadex').length; },
    warm: function () { return W.__sg5v330warm || {}; },
    skel: skel
  };

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { safe('ready', onReady); });
  else later(function () { safe('ready', onReady); }, 300);
})();
