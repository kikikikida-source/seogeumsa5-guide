/* ============================================================================
   v359 (2026-12-13) — UI/UX 2차 배치 (패키지 7·9·10)

   ① 자료·투표 화면 → 서브탭 3개 [공식 자료실] · [조합원 투표] · [재개발 FAQ]
      · 17,000px 한 줄 스크롤을 세 묶음으로 나눈다. 기존 목차·검색·용어사전
        (1,147개 지연 로드)는 그대로 — 기존 rv-subpane/점프 체계를 그대로 쓴다.
   ② 입지 지도 정리 — 기본은 핵심(우리 구역 + 인접 3구역 + 역·학교)만,
      가격 말풍선은 확대(16 이상)에서만, 레이어 시트에 `핵심만 보기` 스위치.
   ③ iOS 디자인 토큰 — 홈·주요 화면 글자 크기 6단·회색 2종·카드 모서리 16px.
   ④ 44px 터치 영역 · 커뮤니티 글쓰기 FAB 여백.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v359) return;
  window.__sg5v359 = 1;

  var D = document, W = window;
  var V = function (n) { return parseInt(n, 10) || 0; };

  /* ══════════════════════════════════════════════════════════════════════
     0) 스타일
     ══════════════════════════════════════════════════════════════════════ */
  var css = D.getElementById('sg5V359Css');
  if (!css) { css = D.createElement('style'); css.id = 'sg5V359Css'; (D.head || D.documentElement).appendChild(css); }
  css.textContent = [
    /* ── 토큰 ── */
    ':root{--sg5-t1:11px;--sg5-t2:12px;--sg5-t3:13px;--sg5-t4:15px;--sg5-t5:17px;--sg5-t6:22px;',
    '  --sg5-gray-1:#6B7684;--sg5-gray-2:#8E8E93;--sg5-card-r:16px;--sg5-card-pad:12px 14px;}',

    /* ── ① 자료·투표 서브탭 ── */
    '#pane-docs .sg5-docsubs{margin:0;padding:0;background:none;display:flex;gap:6px;overflow-x:auto;',
    '  scrollbar-width:none;flex:1 1 auto;min-width:0;align-items:center;}',
    '#pane-docs .sg5-docsubs::-webkit-scrollbar{display:none}',
    '#pane-docs .v250-nav{display:flex;align-items:center;gap:6px;background:#F6F8FB!important;}',
    ':root[data-theme="dark"] #pane-docs .v250-nav{background:#12161C!important;}',
    '#pane-docs .v250-nav .v256-seg{display:none!important;}',
    '#pane-docs .v250-nav .v250-chips{display:none!important;}',
    '#pane-docs .v250-nav .v256-toc{flex:0 0 auto;}',
    '#pane-docs .sg5-docsubs .rv-subtab{font-size:13px;font-weight:800;padding:9px 14px;min-height:38px;}',
    '#pane-docs .sg5-docsubs .rv-subtab .n{min-width:18px;height:18px;margin-left:6px;border-radius:9px;',
    '  background:rgba(0,122,255,.12);color:#007AFF;font-size:11px;font-weight:900;display:inline-flex;',
    '  align-items:center;justify-content:center;padding:0 5px;font-style:normal;}',
    ':root[data-theme="dark"] #pane-docs .sg5-docsubs .rv-subtab .n{background:rgba(10,132,255,.22);color:#64B5FF;}',
    '#pane-docs .rv-subpane{padding-top:2px;}',
    '#pane-docs .sg5-subhead{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:2px 0 10px;}',
    '#pane-docs .sg5-subhead b{font-size:15px;font-weight:900;letter-spacing:-.02em;color:var(--text,#111);}',
    '#pane-docs .sg5-subhead span{font-size:11px;font-weight:700;color:var(--sg5-gray-2);}',

    /* ── ② 지도 ── */
    /* 가격 말풍선(2.1억)은 확대에서만 — 기본은 점만 */
    '#rgMap .rg-pin-apt .rg-pin-q{display:none!important;}',
    '#rgMap.sg5-price .rg-pin-apt .rg-pin-q{display:inline-flex!important;}',
    /* 핵심만 보기 — 우리 구역·인접 3구역·역·학교만 남긴다 */
    '#rgMap.sg5-core .um-zlab-wrap:not(.sg5-keep){display:none!important;}',
    '#rgMap.sg5-core .um-zpin-wrap:not(.sg5-keep){display:none!important;}',
    /* 기본 접힘 — 어린이집·유치원·도서관·학원가는 레이어 스위치를 켜야 보인다 */
    '#rgMap.sg5-minor-off:not(.sg5-show-care) .rg-pin-sch.lv-care,',
    '#rgMap.sg5-minor-off:not(.sg5-show-kiga) .rg-pin-sch.lv-kiga,',
    '#rgMap.sg5-minor-off:not(.sg5-show-lib) .rg-pin-sch.lv-lib,',
    '#rgMap.sg5-minor-off:not(.sg5-show-aca) .rg-pin-clu{display:none!important;}',
    '.sg5-core-row{display:flex;align-items:center;gap:10px;padding:12px 6px 12px;margin:0 0 2px;',
    '  border-bottom:1px solid rgba(120,140,170,.14);cursor:pointer;font-family:inherit;text-align:left;width:100%;',
    '  background:none;border-left:0;border-right:0;border-top:0;color:inherit;}',
    '.sg5-core-row .um-row-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px;}',
    '.sg5-core-row .um-row-tx b{font-size:13px;font-weight:800;letter-spacing:-.02em;color:#0F295C;}',
    ':root[data-theme="dark"] .sg5-core-row .um-row-tx b{color:#DCE8F6;}',
    '.sg5-core-row .um-row-tx i{font-style:normal;font-size:11px;font-weight:600;color:#8A97A8;}',
    '.sg5-core-row .um-sw{width:46px;height:28px;border-radius:999px;background:#D6DCE4;position:relative;',
    '  flex:none;transition:background .18s ease;}',
    '.sg5-core-row .um-sw::after{content:"";position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;',
    '  background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.24);transition:transform .18s cubic-bezier(.34,1.4,.64,1);}',
    '.sg5-core-row.is-on .um-sw{background:#34C759;}',
    '.sg5-core-row.is-on .um-sw::after{transform:translateX(18px);}',
    '#umLayerBody .um-fs-chips{display:flex!important;position:static;left:auto;right:auto;bottom:auto;',
    '  flex-wrap:wrap;gap:6px;overflow:visible;padding:0;border:0;background:none;box-shadow:none;',
    '  margin:0 0 12px;white-space:normal;}',
    '#umLayerBody .um-fs-chips .um-chip{height:34px;}',
    '#umLayerBody .sg5-subhead{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:4px 0 8px;}',
    '#umLayerBody .sg5-subhead b{font-size:13px;font-weight:800;color:#0F295C;}',
    ':root[data-theme="dark"] #umLayerBody .sg5-subhead b{color:#DCE8F6;}',
    '#umLayerBody .sg5-subhead span{font-size:11px;font-weight:600;color:#8A97A8;}',

    /* ── ③ iOS 토큰 보정 ── */
    /* 남은 18/20/22px 카드 모서리를 16px로 (JS가 인라인으로 잡고, 여기서는 기본값) */
    '#pane-home .section-desc,#pane-home .rg-src,#pane-home .v2-note,#pane-home .wk-note{font-size:12px;line-height:1.6;}',
    '#pane-home .section-kicker{font-size:11px;letter-spacing:-.01em;}',
    '#pane-home .loc-row span{color:var(--sg5-gray-1);font-size:12px;}',
    '#pane-home .loc-row b{font-size:13px;}',
    '.rv-pane .section-desc{color:var(--sg5-gray-1);}',

    /* ── ④ 터치 영역 44px · FAB ── */
    '.sg5-h44{position:relative;}',
    '.sg5-h44::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);',
    '  width:max(100%,44px);height:max(100%,44px);}',
    '.sg5cm-fab{bottom:calc(var(--rv-tabbar-h,64px) + 16px)!important;width:50px!important;height:50px!important;',
    '  padding:0!important;border-radius:50%!important;justify-content:center!important;font-size:0!important;}',
    '.sg5cm-fab span{font-size:24px!important;margin:0!important;}',
    'body.sg5-fab-quiet .sg5cm-fab{opacity:0!important;transform:translateY(8px) scale(.94)!important;pointer-events:none!important;}',
    '#pane-lounge{padding-bottom:calc(var(--rv-tabbar-h,64px) + 84px);}',
    /* 약도 버튼 줄 — v471: 카드 안쪽 아래 94px 빈 공간을 만들던 margin-bottom 제거(하단 여백은 .rv-app 패딩이 맡는다) */
    '#location .loc-facts{padding-bottom:8px;}',
    '#location .loc-btns{margin-bottom:0;}',
    '#location .loc-btns .loc-btn[data-go="loungeDirections"]{scroll-margin-bottom:calc(var(--rv-tabbar-h,64px) + 24px);}',

    '@media (prefers-reduced-motion: reduce){.sg5-core-row .um-sw,.sg5-core-row .um-sw::after{transition:none;}}'
  ].join('\n');

  /* ══════════════════════════════════════════════════════════════════════
     ① 자료·투표 → 서브탭 3개
     ══════════════════════════════════════════════════════════════════════ */
  var DOC_GROUPS = {
    'docs-archive': {
      label: '공식 자료실',
      desc: '고시·공고·회의록·서류 보관함',
      ids: ['busanEdu', 'archive', 'vault', 'a246Docs', 'v200DDay', 'docTimeline', 'sg5DocTimeline']
    },
    'docs-vote': {
      label: '조합원 투표',
      desc: '모의투표·서면결의·의결 진행',
      ids: ['v4poll', 'v4pollBoard', 'v4meeting', 'resolution', 'pollRead', 'sg5VoteRoute', 'sg5AgendaImpact', 'sg5PrintForms', 'rights', 'action']
    },
    'docs-faq': {
      label: '재개발 FAQ',
      desc: '자주 묻는 질문·용어사전·정보공개',
      ids: ['faq', 'infoDisclose', 'infoRequest', 'sg5HelpPath']
    }
  };

  function whichGroup(id) {
    var have = null;
    Object.keys(DOC_GROUPS).forEach(function (g) {
      if (DOC_GROUPS[g].ids.indexOf(id) >= 0) have = g;
    });
    return have;
  }

  function initDocsTabs() {
    var pane = D.getElementById('pane-docs');
    if (!pane) return false;
    if (pane.getAttribute('data-sg5docs') === '2') return true;
    try { return buildDocsTabs(pane); }
    catch (err) {
      W.__sg5v359err = String(err && err.stack || err);
      try { console.warn('[v359] docs tabs', err); } catch (e) {}
      return false;
    }
  }

  function buildDocsTabs(pane) {
    /* 이전에 실패한 흔적이 있으면 되돌린다 */
    Array.prototype.slice.call(pane.querySelectorAll('.sg5-docsubs')).forEach(function (b) { b.remove(); });
    Array.prototype.slice.call(pane.querySelectorAll(':scope > .rv-subpane')).forEach(function (sp) {
      Array.prototype.slice.call(sp.children).forEach(function (c) {
        if (c.matches('section, .rv-free, rv-free, div.section')) pane.insertBefore(c, sp);
      });
      sp.remove();
    });

    /* nav 안쪽(있으면)에 넣어 sticky 한 줄에 서브탭이 서게 한다 */
    var nav = pane.querySelector('.v250-nav');
    var host = nav || pane;

    var bar = D.createElement('div');
    bar.className = 'rv-subtabs sg5-docsubs';
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', '자료·투표 세부 화면');

    var panes = {};
    Object.keys(DOC_GROUPS).forEach(function (g, i) {
      var b = D.createElement('button');
      b.type = 'button';
      b.className = 'rv-subtab' + (i === 0 ? ' is-active' : '');
      b.setAttribute('role', 'tab');
      b.setAttribute('data-subtab', g);
      b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      b.setAttribute('aria-controls', g);
      b.textContent = DOC_GROUPS[g].label;
      bar.appendChild(b);

      var sp = D.createElement('div');
      sp.className = 'rv-subpane' + (i === 0 ? ' is-active' : '');
      sp.id = g;
      sp.setAttribute('role', 'tabpanel');
      sp.setAttribute('aria-label', DOC_GROUPS[g].label);
      panes[g] = sp;
      pane.appendChild(sp);
    });
    bar.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.rv-subtab');
      if (!b) return;
      try { if (navigator.vibrate) navigator.vibrate(5); } catch (er) {}
    });

    if (nav) nav.insertBefore(bar, nav.firstChild);
    else pane.insertBefore(bar, pane.firstChild);
    if (nav) {
      Array.prototype.slice.call(nav.querySelectorAll('.v256-seg')).forEach(function (x) { x.remove(); });
      Array.prototype.slice.call(nav.querySelectorAll('.v250-chips')).forEach(function (x) { x.remove(); });
      /* 내비 높이가 바뀌면 점프 착지 여백도 다시 */
      var measure = function () {
        var h = Math.round(nav.getBoundingClientRect().height);
        if (h > 0) D.documentElement.style.setProperty('--v250-nav-h', h + 'px');
      };
      measure();
      if (W.ResizeObserver) new ResizeObserver(measure).observe(nav);
      else setTimeout(measure, 600);
    }

    /* 섹션 옮기기 — 직계 자식이 아닌 경우 감싼 직계 자식째로 옮긴다 */
    var kids = Array.prototype.slice.call(pane.children);
    kids.forEach(function (el) {
      if (el.classList.contains('sg5-docsubs') || el.classList.contains('rv-subpane') || el.classList.contains('v250-nav')) return;
      var id = el.id || '';
      var target = null;
      if (!id) return;
      if (whichGroup(id)) target = whichGroup(id);
      else if (el.matches('section, .section, .rv-free')) target = 'docs-archive';
      if (!target) return;
      panes[target].appendChild(el);
    });
    /* 한 번도 못 잡은 섹션은 자료실로 */
    Array.prototype.slice.call(pane.children).forEach(function (el) {
      if (el.matches('section, .rv-free') && el.id) panes['docs-archive'].appendChild(el);
    });

    /* 그룹 머리말 */
    Object.keys(DOC_GROUPS).forEach(function (g) {
      var head = D.createElement('div');
      head.className = 'sg5-subhead';
      head.innerHTML = '<b>' + DOC_GROUPS[g].label + '</b><span>' + DOC_GROUPS[g].desc + '</span>';
      panes[g].insertBefore(head, panes[g].firstChild);
    });

    pane.setAttribute('data-sg5docs', '2');
    if (W.rvShowSub) { try { W.rvShowSub('docs-archive', { scroll: false, force: true, restoring: true }); } catch (e) {} }
    return true;
  }

  /* ══════════════════════════════════════════════════════════════════════
     ② 지도 — 핵심만 · 가격은 확대에서만
     ══════════════════════════════════════════════════════════════════════ */
  var CORE = ['서금사재정비촉진5구역'];
  var mapWired = false;

  /* v380 · '핵심만 보기'가 켜진 채 저장된 기기(예전 버전에서 스위치를 눌렀던 폰)는
     빌드 버전마다 한 번 강제로 끈다. 지도에 우리 구역 말고 다른 구역명·진행상황이
     하나도 안 보이던 문제. 이 마이그레이션 뒤에 사용자가 직접 켜면 그대로 저장된다.
     UI가 만들어지기 전(모듈 로드 시점)에 실행해야 스위치가 저장값을 다시 켜지 않는다. */
  (function migrateCoreOnce() {
    try {
      var BUILD = W.SG5_BUILD_VERSION || 'v380';
      if (localStorage.getItem('sg5_map_core_mig') !== BUILD) {
        localStorage.setItem('sg5_map_core_v1', '0');
        localStorage.setItem('sg5_map_core_mig', BUILD);
      }
      W.__SG5CORE = { build: BUILD, v: localStorage.getItem('sg5_map_core_v1'), mig: localStorage.getItem('sg5_map_core_mig') };
    } catch (e) { W.__SG5CORE = { err: String(e) }; }
  })();

  /* v381 — 구역 상세 자료(window.SG5_ZD)가 index.html 인라인에서 빠져
     /data/busan_zone_detail.json 으로 늦게 온다. 도착하면 핵심 구역 목록을
     다시 계산해 지도 이름표 우선순위를 그대로 지킨다. */
  try {
    W.addEventListener('sg5:zd-ready', function () {
      try { buildCore(); tagCore(); } catch (e) {}
    });
  } catch (e) {}

  function dist2(a, b) {
    var dy = a[0] - b[0], dx = (a[1] - b[1]) * Math.cos(a[0] * Math.PI / 180);
    return dy * dy + dx * dx;
  }
  function buildCore() {
    try {
      var zones = (W.SG5_ZD && W.SG5_ZD.zones) || [];
      var site = [35.2108, 129.104];
      var mine = zones.filter(function (z) { return z && z.ll && /서금사재정비촉진5구역/.test(z.n || ''); })[0];
      var list = zones.filter(function (z) { return z && z.ll && z.n && !/서금사재정비촉진5구역/.test(z.n); });
      list.sort(function (a, b) { return dist2(a.ll, site) - dist2(b.ll, site); });
      var out = ['서금사재정비촉진5구역'];
      list.slice(0, 3).forEach(function (z) { out.push(z.n); });
      CORE = out.filter(Boolean);
      if (mine && mine.n) CORE[0] = mine.n;
    } catch (e) {}
  }

  function tagCore() {
    var el = D.getElementById('rgMap');
    if (!el) return;
    Array.prototype.forEach.call(el.querySelectorAll('.um-zlab'), function (lab) {
      var z = lab.getAttribute('data-z') || '';
      var keep = lab.classList.contains('is-mine') || CORE.indexOf(z) >= 0;
      var wrap = lab.parentElement;
      if (wrap) wrap.classList.toggle('sg5-keep', keep);
    });
    Array.prototype.forEach.call(el.querySelectorAll('.um-zpin-wrap'), function (pin) {
      pin.classList.toggle('sg5-keep', CORE.indexOf(pin.getAttribute('title') || '') >= 0);
    });
  }

  function mapZoomState() {
    var el = D.getElementById('rgMap');
    var m = (W.sg5Unified && W.sg5Unified.map) || W.__sg5RgMap;
    if (!el || !m) return;
    el.classList.toggle('sg5-price', m.getZoom() >= 16);
    if (el.classList.contains('sg5-core')) tagCore();
  }

  function layerOff(keys) {
    var left = 0;
    keys.forEach(function (k) {
      var b = D.querySelector('[data-um-layer="' + k + '"]');
      if (!b) { left++; return; }
      if (b.getAttribute('aria-pressed') === 'true') {
        try { b.click(); } catch (e) {}
        if (b.getAttribute('aria-pressed') === 'true') left++;
      }
    });
    return left;
  }
  function layerOffLoop(keys, tries) {
    tries = tries || 0;
    var left = layerOff(keys);
    if (left && tries < 20) setTimeout(function () { layerOffLoop(keys, tries + 1); }, 500);
  }

  function addCoreRow() {
    var body = D.getElementById('umLayerBody');
    if (!body || body.querySelector('.sg5-core-row')) return;
    var row = D.createElement('button');
    row.type = 'button';
    row.className = 'sg5-core-row';
    row.setAttribute('aria-pressed', 'false');
    row.innerHTML = '<span class="um-row-tx"><b>핵심만 보기</b><i>우리 구역 · 인접 3구역 · 역 · 학교</i></span><span class="um-sw" aria-hidden="true"></span>';
    row.addEventListener('click', function () {
      var on = !row.classList.contains('is-on');
      row.classList.toggle('is-on', on);
      row.setAttribute('aria-pressed', on ? 'true' : 'false');
      var el = D.getElementById('rgMap');
      if (el) el.classList.toggle('sg5-core', on);
      if (on) tagCore();
      try { localStorage.setItem('sg5_map_core_v1', on ? '1' : '0'); } catch (e) {}
    });
    var head = body.querySelector('.um-layer-head');
    if (head && head.nextSibling) body.insertBefore(row, head.nextSibling);
    else body.insertBefore(row, body.firstChild);

    /* 하단에 떠 있던 유형 칩(전체 385 …)은 시트 안으로 — 지도 시야를 가리지 않게 */
    var fsChips = D.getElementById('umFsChips');
    if (fsChips && fsChips.parentElement !== body) {
      var lab = D.createElement('div');
      lab.className = 'sg5-subhead';
      lab.innerHTML = '<b>정비구역 유형</b><span>눌러서 골라 보기</span>';
      body.insertBefore(lab, row.nextSibling);
      body.insertBefore(fsChips, lab.nextSibling);
    }
    try {
      if (localStorage.getItem('sg5_map_core_v1') === '1') row.click();
    } catch (e) {}
  }

  function wireMap() {
    W.__SG5CORE = W.__SG5CORE || { run: 0 };
    W.__SG5CORE.run++;
    if (mapWired) return true;
    var el = D.getElementById('rgMap');
    var m = (W.sg5Unified && W.sg5Unified.map) || W.__sg5RgMap;
    if (!el || !m) return false;
    mapWired = true;
    buildCore();

    /* v363 · 사용자 요청 — 기본은 '핵심만 보기' 꺼짐. 이 스위치가 켜져 있으면 우리 구역·인접
       3구역 말고는 이름표·점이 모두 숨겨져 문현3·가로주택·소규모·지주택 구역이 지도에 안 보였다.
       v380 · 이전 버전에서 스위치가 켜진 채 저장된 기기(localStorage '1')는 한 번만 강제로 끈다.
       (지도에 구역명·진행상황이 우리 구역만 보이던 문제) 이후에 사용자가 직접 켜면 그대로 저장된다. */
    var coreOn = false;
    try { coreOn = localStorage.getItem('sg5_map_core_v1') === '1'; } catch (e) {}
    el.classList.toggle('sg5-core', coreOn);
    var coreRow = D.querySelector('.sg5-core-row');
    if (coreRow) {
      coreRow.classList.toggle('is-on', coreOn);
      coreRow.setAttribute('aria-pressed', coreOn ? 'true' : 'false');
    }

    /* 학군 세부 레이어(어린이집·유치원·도서관·학원가)는 기본 접기 */
    var user = '0';
    try { user = localStorage.getItem('sg5_map_layers_user_v1') || '0'; } catch (e) {}
    if (user !== '1') {
      setTimeout(function () { layerOffLoop(['care', 'kiga', 'lib', 'aca']); }, 700);
      D.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('.um-fly-i')) {
          try { localStorage.setItem('sg5_map_layers_user_v1', '1'); } catch (er) {}
        }
      }, true);
    }

    el.classList.add('sg5-minor-off');
    var MINOR = ['care', 'kiga', 'lib', 'aca'];
    var pref = {};
    try { pref = JSON.parse(localStorage.getItem('sg5_map_minor_v1') || '{}') || {}; } catch (e) { pref = {}; }
    var syncMinor = function (save) {
      MINOR.forEach(function (k) {
        var b = D.querySelector('[data-um-layer="' + k + '"]');
        var on = b && b.getAttribute('aria-pressed') === 'true';
        el.classList.toggle('sg5-show-' + k, !!on);
        pref[k] = !!on;
      });
      if (save) { try { localStorage.setItem('sg5_map_minor_v1', JSON.stringify(pref)); } catch (e) {} }
    };
    /* 처음에는 스위치도 '꺼짐'으로 맞춰 화면과 상태를 일치시킨다 (한 번 고른 뒤에는 그 선택을 따른다) */
    MINOR.forEach(function (k) {
      var b = D.querySelector('[data-um-layer="' + k + '"]');
      if (!b) return;
      if (b.getAttribute('data-sg5minor') === '1') return;
      b.setAttribute('data-sg5minor', '1');
      if (pref[k] === true) return;
      b.setAttribute('aria-pressed', 'false');
      b.classList.remove('is-on');
    });
    syncMinor(false);
    D.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-um-layer]') : null;
      if (b && MINOR.indexOf(b.getAttribute('data-um-layer')) >= 0) setTimeout(function () { syncMinor(true); }, 40);
    }, true);
    tagCore();
    mapZoomState();
    if (m.on) {
      m.on('zoomend moveend', function () { setTimeout(mapZoomState, 40); });
      m.on('layeradd layerremove', function () { setTimeout(tagCore, 30); });
    }
    addCoreRow();

    if (W.MutationObserver) {
      var t = 0;
      new MutationObserver(function () {
        if (t) return;
        t = setTimeout(function () { t = 0; tagCore(); mapZoomState(); addCoreRow(); }, 120);
      }).observe(el, { childList: true, subtree: true });
    }
    return true;
  }

  /* ══════════════════════════════════════════════════════════════════════
     ③ iOS 토큰 — 글자 6단 · 회색 2종 · 카드 16px
     ══════════════════════════════════════════════════════════════════════ */
  var SIZES = [11, 12, 13, 15, 17, 22];
  var seen = null;
  var colored = [];
  function rootPx() {
    var px = parseFloat(getComputedStyle(D.documentElement).fontSize) || 16;
    return px > 0 ? px : 16;
  }
  function nearestSize(px) {
    var best = SIZES[0], d = Infinity;
    for (var i = 0; i < SIZES.length; i++) {
      var dd = Math.abs(SIZES[i] - px);
      if (dd < d) { d = dd; best = SIZES[i]; }
    }
    return d <= 2.6 && px <= 26.5 ? best : 0;
  }
  function snapText(root) {
    if (!root || !root.querySelectorAll) return 0;
    if (!seen) { try { seen = new WeakSet(); } catch (e) { seen = null; } }
    var n = 0;
    var els = root.querySelectorAll('*');
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e.childElementCount) continue;
      /* v430 · 부산 부동산 히트맵은 자체 타이포·팔레트를 쓴다 */
      if (e.closest && e.closest('#sg5MarketDataAnalysis .mda-tree')) continue;
      if (e.namespaceURI && e.namespaceURI.indexOf('svg') >= 0) continue;
      var tag = e.tagName;
      if (tag === 'SVG' || tag === 'PATH' || tag === 'TEXT' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') continue;
      if (seen) { if (seen.has(e)) continue; seen.add(e); }
      var t = (e.textContent || '').trim();
      if (!t) continue;
      var cs;
      try { cs = getComputedStyle(e); } catch (er) { continue; }
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;

      /* 글자 크기 — 6단 */
      var fs = parseFloat(cs.fontSize);
      var snap = nearestSize(fs);
      if (snap && Math.abs(snap - fs) > 0.02) {
        e.style.setProperty('font-size', (snap / rootPx()) + 'rem', 'important');
        n++;
      }
      /* 회색 글자 — 2종 */
      var col = cs.color || '';
      var mm = col.match(/(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)/);
      if (mm) {
        var r = +mm[1], g = +mm[2], b = +mm[3];
        var chroma = Math.max(r, g, b) - Math.min(r, g, b);
        var lum = 0.299 * r + 0.587 * g + 0.114 * b;
        /* 무채색 회색 + 살짝 푸른 회색(사이트의 muted 계열)만 두 단계로 */
        if ((chroma <= 14 || (chroma <= 46 && b >= r && b >= g)) && lum > 74 && lum < 205) {
          var _dk = D.documentElement.getAttribute('data-theme') === 'dark';
          e.style.color = _dk ? (lum < 134 ? 'var(--sg5-gray-1)' : 'var(--sg5-gray-2)') : '#5A6572';
          colored.push(e);
          n++;
        }
      }
      /* 카드 모서리 — 18/20/22 → 16 */
      var rad = parseFloat(cs.borderTopLeftRadius);
      if (rad >= 17 && rad <= 24) {
        var bg = cs.backgroundColor || '';
        var hasBg = bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent';
        var hasBd = parseFloat(cs.borderTopWidth) > 0;
        if (hasBg || hasBd) { e.style.setProperty('border-radius', '16px', 'important'); n++; }
      }
      /* 카드 안쪽 여백 — 9~17px 사이를 12px 14px로 */
      if (rad >= 13 && rad <= 24 && cs.display !== 'inline') {
        var bg2 = cs.backgroundColor || '';
        var cardish = bg2 && bg2 !== 'rgba(0, 0, 0, 0)' && bg2 !== 'transparent';
        if (cardish && t.length > 1) {
          var pt = parseFloat(cs.paddingTop), pr = parseFloat(cs.paddingRight),
              pb = parseFloat(cs.paddingBottom), pl = parseFloat(cs.paddingLeft);
          if (pt >= 9 && pt <= 17 && pb >= 9 && pb <= 17 && pl >= 9 && pl <= 18 && pr >= 9 && pr <= 18) {
            e.style.padding = '12px 14px';
            n++;
          }
        }
      }
    }
    return n;
  }

  function snapScreen() {
    var n = 0;
    var home = D.getElementById('pane-home');
    if (home) n += snapText(home);
    var bar = D.getElementById('rvHeader');
    if (bar) n += snapText(bar);
    var tb = D.querySelector('.rv-tabbar');
    if (tb) n += snapText(tb);
    var act = D.querySelector('.rv-pane.is-active');
    if (act && act !== home) n += snapText(act);
    return n;
  }

  /* ══════════════════════════════════════════════════════════════════════
     ④ 44px 터치 영역
     ══════════════════════════════════════════════════════════════════════ */
  function hasOwnAfter(e) {
    try { return getComputedStyle(e, '::after').content !== 'none'; } catch (er) { return true; }
  }
  function hitAreas() {
    var roots = [D.getElementById('rvHeader'), D.querySelector('.rv-tabbar'), D.querySelector('.rv-pane.is-active')];
    var n = 0;
    roots.forEach(function (root) {
      if (!root) return;
      root.querySelectorAll('button, a[href], [role="button"]').forEach(function (e) {
        if (e.classList.contains('sg5-h44')) return;
        if (e.hasAttribute('data-sg5h44skip')) return;
        /* v376 — 페이지 점·좌우 화살표는 ::after 로 이미 손가락 영역(점 22×34 · 화살표 44×44)을
           두고 있다. 상자 자체를 46px 로 키우면 점이 지름 46px 거대한 원이 되어 버려서
           (자주 쓰는 메뉴 5페이지에서 실제 발생) 여기서는 건너뛴다. */
        if (e.classList.contains('an-qdot') || e.classList.contains('an-qarrow') || e.classList.contains('ap-dot')) return;
        var r = e.getBoundingClientRect();
        if (!r.width || !r.height) return;
        if (r.top > innerHeight + 40 || r.bottom < -40) return;
        if (r.width >= 44 && r.height >= 44) return;
        if (hasOwnAfter(e)) {
          /* ::after 를 이미 쓰는 버튼은 상자 자체를 44px까지 (2~3px 차이) */
          if (r.height < 44) e.style.minHeight = '46px';
          if (r.width < 44) e.style.minWidth = '46px';
          return;
        }
        e.classList.add('sg5-h44');
        n++;
      });
    });
    return n;
  }

  /* ══════════════════════════════════════════════════════════════════════
     실행 · 재시도
     ══════════════════════════════════════════════════════════════════════ */
  var themeSeen = 0;
  function watchTheme() {
    if (themeSeen || !W.MutationObserver) return;
    themeSeen = 1;
    new MutationObserver(function () {
      /* 테마가 바뀌면 라이트 기준으로 넣어 둔 회색을 걷어 내고 그 테마 값으로 다시 맞춘다 */
      colored.forEach(function (el) { try { el.style.removeProperty('color'); } catch (e) {} });
      colored = [];
      seen = null;
      setTimeout(function () { try { snapScreen(); } catch (e) {} }, 40);
      setTimeout(function () { try { snapScreen(); } catch (e) {} }, 520);
    }).observe(D.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  var booted = false;
  function boot() {
    var okTabs = false;
    try { okTabs = initDocsTabs(); } catch (e) {}
    try { wireMap(); } catch (e) {}
    if (!okTabs) return false;
    if (!booted) {
      booted = true;
      watchTheme();
      /* 커뮤니티 — 스크롤 중에는 글쓰기 버튼을 잠시 숨겨 글자를 가리지 않게 */
      var qT = 0, lastY = scrollY;
      addEventListener('scroll', function () {
        if (D.body.getAttribute('data-rv-tab') !== 'lounge') return;
        var y = scrollY, dy = y - lastY;
        lastY = y;
        if (dy > 6) D.body.classList.add('sg5-fab-quiet');
        clearTimeout(qT);
        qT = setTimeout(function () { D.body.classList.remove('sg5-fab-quiet'); }, 380);
      }, { passive: true });
      setTimeout(function () { try { snapScreen(); } catch (e) {} try { hitAreas(); } catch (e) {} }, 600);
      D.addEventListener('sg5:rg-ready', function () { setTimeout(function () { wireMap(); }, 60); });
      D.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('[data-tab],[data-nav-action],[data-subtab]') : null;
        if (!b) return;
        setTimeout(function () { try { snapScreen(); } catch (er) {} try { hitAreas(); } catch (er) {} }, 700);
        setTimeout(function () { try { hitAreas(); } catch (er) {} }, 1500);
      }, true);
      if (W.MutationObserver) {
        var busy = 0;
        new MutationObserver(function () {
          if (busy) return;
          busy = setTimeout(function () {
            busy = 0;
            try { snapScreen(); } catch (e) {}
            try { hitAreas(); } catch (e) {}
            try { initDocsTabs(); } catch (e) {}
          }, 900);
        }).observe(D.body, { childList: true, subtree: true });
      }
    }
    return true;
  }

  var tries = 0;
  function retry() {
    if (boot()) return;
    if (tries++ < 60) setTimeout(retry, 300);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(retry, 400); });
  else setTimeout(retry, 400);
  W.sg5Uiux2 = { refresh: function () { snapScreen(); hitAreas(); initDocsTabs(); wireMap(); }, core: function () { return CORE; } };
})();
