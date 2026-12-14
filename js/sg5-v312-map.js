/* ============================================================================
   v312 (2026-12-12) — 통합 전체화면 지도 (사용자 요청 #15894 · #16205 · #16210)

   ① `서금사5 입지` + `부산정비사업현황` 두 지도를 하나로
      → index.html 의 umScript `setMode()` 가 모드를 구분하지 않고 늘 함께 그립니다.
        (구역 경계·단계 말풍선 + 우리 구역 핀 + 실거래 + 역 + 학군)
   ② 작은 미리보기 박스 + `전체화면` 버튼 대신, 지도로 들어가는 모든 길은
      **처음부터 꽉 찬 전체화면 지도**로 엽니다.
      · 하단 탭 `지도`
      · 홈 빠른 메뉴 `입지 지도` · `부산정비사업현황`
      · `부산정비사업현황 지도 보기`(목록 상단)
      · 검색·자주 쓰는 메뉴·태그 카드 등 `#location` 으로 가는 모든 이동(sg5JumpTo)
      · 섹션에 남긴 가벼운 진입 카드
   ③ 섹션(#location)에 남는 것은 진입 카드 하나 — 지도 카드(.um-card)는 화면 밖에
      전체 크기로 두어 Leaflet 이 크기를 잃지 않게 하고(투명·클릭 차단), 열 때만
      body 로 옮겨 전체화면(.is-fs)으로 보여 줍니다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v312map) return;
  window.__sg5v312map = 1;
  var D = document, W = window;

  /* ── 0) 스타일 ─────────────────────────────────────────────────────── */
  var css = D.getElementById('sg5V312Css');
  if (!css) { css = D.createElement('style'); css.id = 'sg5V312Css'; (D.head || D.documentElement).appendChild(css); }
  css.textContent = [
    /* 섹션에는 진입 카드만 — 지도 카드는 body 로 옮겨 화면 밖(전체 크기 · 투명)에 둔다 */
    'html.sg5-map-staged #location .rg-mapwrap{display:none}',
    'html.sg5-map-staged body > .um-card:not(.is-fs){',
    '  position:fixed; left:0; top:0; width:100vw; height:100vh; max-width:none; max-height:none; margin:0;',
    '  opacity:0; pointer-events:none; z-index:-10; border:0; border-radius:0; box-shadow:none;',
    '}',
    /* 지도 머리줄 — 탭 대신 한 줄 제목 */
    '.um-bar-t{flex:0 0 auto;display:inline-flex;align-items:center;gap:4px;font-size:.68rem;font-weight:900;letter-spacing:-.03em;color:#0F295C}',
    ':root[data-theme="dark"] .um-bar-t{color:#DCE8F6}',

    /* 진입 카드 — iOS 카드 + 지도 일러스트 */
    '#sg5MapEntry{margin:0 0 12px}',
    '#sg5MapEntryCard{',
    '  position:relative;width:100%;display:block;text-align:left;padding:0;overflow:hidden;',
    '  border:1px solid var(--border-soft,#E4EBF5);border-radius:18px;background:var(--card-solid,#fff);',
    '  box-shadow:0 14px 30px -24px rgba(2,12,32,.9);cursor:pointer;font-family:inherit;',
    '  -webkit-tap-highlight-color:transparent;transition:transform .18s cubic-bezier(0.34,1.56,0.64,1);',
    '}',
    '#sg5MapEntryCard:active{transform:scale(.986)}',
    '#sg5MapEntryCard .mec-art{position:relative;display:block;height:112px;overflow:hidden;background:#EAF1FA}',
    '#sg5MapEntryCard .mec-art svg{display:block;width:100%;height:100%}',
    '#sg5MapEntryCard .mec-tag{',
    '  position:absolute;left:10px;top:10px;padding:3px 8px;border-radius:999px;',
    '  background:rgba(15,41,92,.82);color:#fff;font-size:.56rem;font-weight:900;letter-spacing:-.02em;',
    '  backdrop-filter:saturate(1.4) blur(6px);',
    '}',
    '#sg5MapEntryCard .mec-body{display:block;padding:11px 12px 12px}',
    '#sg5MapEntryCard .mec-stats{display:flex;gap:14px;margin:0 0 9px}',
    '#sg5MapEntryCard .mec-stats span{display:block;min-width:0}',
    '#sg5MapEntryCard .mec-stats b{display:block;font-size:.94rem;font-weight:900;letter-spacing:-.04em;color:var(--text,#0F295C);line-height:1.15}',
    '#sg5MapEntryCard .mec-stats em{display:block;font-style:normal;font-size:.52rem;font-weight:800;color:var(--muted,#7A8899);letter-spacing:-.02em;margin-top:1px}',
    '#sg5MapEntryCard .mec-cta{',
    '  display:flex;align-items:center;justify-content:center;gap:5px;width:100%;',
    '  padding:10px 12px;border-radius:12px;background:linear-gradient(135deg,#2F7BF0,#1F6FE5);',
    '  color:#fff;font-size:.76rem;font-weight:900;letter-spacing:-.03em;',
    '}',
    '#sg5MapEntryCard .mec-cta i{font-style:normal;font-size:.9rem;line-height:1;opacity:.9}',
    ':root[data-theme="dark"] #sg5MapEntryCard{background:#101A2C;border-color:rgba(255,255,255,.1)}',
    ':root[data-theme="dark"] #sg5MapEntryCard .mec-art{background:#0B1424}',

    /* 상세 시트 — 재개발닷컴 스타일 표 */
    '.jb-kpis.jb-kpis-3{grid-template-columns:repeat(3,minmax(0,1fr))}',
    '.jb-tblwrap{margin-top:6px;border:1px solid var(--border-soft);border-radius:11px;overflow:auto;-webkit-overflow-scrolling:touch}',
    '.jb-rvt{width:100%;border-collapse:collapse;font-size:.58rem;font-variant-numeric:tabular-nums}',
    '.jb-rvt th,.jb-rvt td{padding:5px 7px;text-align:left;white-space:nowrap;font-weight:800}',
    '.jb-rvt thead th{background:var(--card-tint,#F5F8FD);color:var(--muted);font-size:.52rem}',
    '.jb-rvt tbody tr+tr th,.jb-rvt tbody tr+tr td{border-top:1px solid var(--border-soft)}',
    '.jb-rvt tbody tr:nth-child(even){background:var(--card-tint,#F7F9FD)}',
    '.jb-rvt td em{display:block;font-style:normal;font-size:.48rem;font-weight:700;color:var(--muted)}',
    '.jb-rvt-cmp tbody th{color:var(--muted);font-weight:800;font-size:.52rem}',
    ':root[data-theme="dark"] .jb-rvt thead th{background:#16233B;color:#9FB2CC}',
    ':root[data-theme="dark"] .jb-rvt tbody tr:nth-child(even){background:rgba(255,255,255,.03)}',

    /* 전체화면 — ✕ 하나로 닫고, 하단 필터 줄은 탭바 위로 올린다 */
    '.um-card.is-fs .jb-fs{display:none !important}',
    '.um-card.is-fs .um-fs-chips{bottom:calc(var(--rv-tabbar-h,64px) + 12px + env(safe-area-inset-bottom,0px))}',
    '.um-card.is-fs .um-bar .um-fs-x{margin-left:auto}',
    '.um-card.is-fs .leaflet-bottom.leaflet-right{bottom:calc(var(--rv-tabbar-h,64px) + 2px)}'
  ].join('\n');
  D.documentElement.classList.add('sg5-map-staged');

  /* 지도 카드를 body 로 — 섹션 안에서는 진입 카드만 보이고, 지도는 늘 전체 화면
     크기를 유지해 처음 열 때 크기를 다시 재지 않아도 바로 꽉 찬다. */
  function stageCard() {
    var card = D.querySelector('.um-card');
    if (!card || card.__v312staged) return;
    card.__v312staged = 1;
    var mark = D.createComment('v312-map-stage');
    if (card.parentNode) card.parentNode.insertBefore(mark, card);
    (D.body || D.documentElement).appendChild(card);
  }
  stageCard();

  /* ── 1) 진입 카드 ──────────────────────────────────────────────────── */
  var ART = '<svg viewBox="0 0 340 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
    + '<defs>'
    + '<linearGradient id="mecSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DDEAF9"/><stop offset="1" stop-color="#F2F7FD"/></linearGradient>'
    + '<linearGradient id="mecSea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#CFE4F7"/><stop offset="1" stop-color="#E8F2FC"/></linearGradient>'
    + '</defs>'
    + '<rect width="340" height="112" fill="url(#mecSky)"/>'
    + '<path d="M0 84c46-16 78-4 116 6 40 10 78-10 118-14 36-4 68 6 106 14v22H0z" fill="url(#mecSea)"/>'
    + '<g stroke="#C6D9EE" stroke-width="1.2" fill="none">'
    + '<path d="M-4 66c52 14 96 6 142-2s96-6 144 4 62 6 92 0"/>'
    + '<path d="M-4 96c60-12 104 4 152 6s92-12 148-14 46 6 62 8"/>'
    + '<path d="M58 -6c14 26 10 48 4 70"/><path d="M212 -6c-12 24-8 46-2 68"/>'
    + '</g>'
    + '<g>'
    + '<rect x="86" y="46" width="30" height="34" rx="3" fill="#FFFFFF" stroke="#BBD3EC"/>'
    + '<rect x="122" y="34" width="34" height="46" rx="3" fill="#F7FBFF" stroke="#B7D0EB"/>'
    + '<rect x="160" y="50" width="26" height="30" rx="3" fill="#FFFFFF" stroke="#BBD3EC"/>'
    + '<rect x="190" y="40" width="30" height="40" rx="3" fill="#F2F8FF" stroke="#B7D0EB"/>'
    + '<rect x="224" y="54" width="24" height="26" rx="3" fill="#FFFFFF" stroke="#BBD3EC"/>'
    + '</g>'
    + '<g fill="#8FB6DD" opacity=".7">'
    + '<rect x="92" y="54" width="5" height="6" rx="1"/><rect x="102" y="54" width="5" height="6" rx="1"/>'
    + '<rect x="92" y="65" width="5" height="6" rx="1"/><rect x="102" y="65" width="5" height="6" rx="1"/>'
    + '<rect x="129" y="42" width="6" height="7" rx="1"/><rect x="141" y="42" width="6" height="7" rx="1"/>'
    + '<rect x="129" y="55" width="6" height="7" rx="1"/><rect x="141" y="55" width="6" height="7" rx="1"/>'
    + '<rect x="197" y="48" width="6" height="7" rx="1"/><rect x="208" y="48" width="6" height="7" rx="1"/>'
    + '<rect x="197" y="60" width="6" height="7" rx="1"/><rect x="208" y="60" width="6" height="7" rx="1"/>'
    + '</g>'
    + '<g fill="none" stroke="#2F7BF0" stroke-width="2.2" stroke-linejoin="round">'
    + '<path d="M143 22c0-5.2 4.2-9.4 9.4-9.4S162 16.8 162 22c0 6.6-9.6 14-9.6 14S143 28.6 143 22z"/>'
    + '<circle cx="152.4" cy="21.4" r="3" fill="#2F7BF0"/>'
    + '</g>'
    + '<g fill="#2F7BF0" opacity=".85"><circle cx="70" cy="74" r="3"/><circle cx="242" cy="70" r="3"/><circle cx="278" cy="84" r="3"/><circle cx="52" cy="96" r="2.4"/></g>'
    + '<g fill="#F97316" opacity=".9"><circle cx="108" cy="88" r="2.6"/><circle cx="196" cy="92" r="2.6"/><circle cx="262" cy="60" r="2.4"/></g>'
    + '</svg>';

  function buildEntry() {
    if (D.getElementById('sg5MapEntryCard')) return;
    var sec = D.getElementById('location');
    if (!sec) return;
    var wrap = D.querySelector('#location .loc-wrap');
    var anchor = D.getElementById('busanUpdateBanner');
    var box = D.createElement('div');
    box.id = 'sg5MapEntry';
    box.innerHTML =
      '<button type="button" id="sg5MapEntryCard" aria-label="통합 지도 전체화면으로 열기 — 부산 정비구역 385곳과 주변 실거래·학군·역을 한 지도에서 봅니다">'
      + '<span class="mec-art">' + ART + '<span class="mec-tag">통합 지도</span></span>'
      + '<span class="mec-body">'
      +   '<span class="mec-stats">'
      +     '<span><b>385곳</b><em>부산 정비구역</em></span>'
      +     '<span><b>실거래</b><em>주변 시세</em></span>'
      +     '<span><b>학군·역</b><em>초·중·고 · 지하철</em></span>'
      +   '</span>'
      +   '<span class="mec-cta">전체화면 지도 열기<i aria-hidden="true">›</i></span>'
      + '</span>'
      + '</button>';
    if (anchor && anchor.parentNode === sec) anchor.insertAdjacentElement('afterend', box);
    else if (wrap && wrap.parentNode === sec) sec.insertBefore(box, wrap);
    else sec.insertBefore(box, sec.firstChild);
    D.getElementById('sg5MapEntryCard').addEventListener('click', function (e) {
      e.preventDefault();
      /* v373 · 이 카드에서 들어온 길은 그 카드로 돌아온다(홈 위) */
      openMap({ keep: 1 });
    });
  }

  /* ── 2) 열기/닫기 ──────────────────────────────────────────────────── */
  function api() { return W.sg5Unified || null; }
  function ensureUnified() {
    var a = api();
    if (a && a.setMode) { try { a.setMode('busan'); } catch (e) {} }
    // 지도 모듈이 늦게 뜨면 몇 번 더 시도
    if (!D.querySelector('.um-card')) setTimeout(ensureUnified, 260);
  }

  /* ── v373 · 하단 탭 활성 표시를 '실제 화면'과 맞춘다 ─────────────────────
     지도는 탭 패널이 아니라 화면 전체를 덮는 별도 화면이다. 예전에는 지도가 열려 있는데
     활성 패널은 pane-home 이고, 지도를 닫아도 탭은 `지도` 활성 그대로 남아
     '지금 내가 어디에 있는지' 표시가 거짓이 됐다.
     → 지도가 열린 동안에만 `지도` 를 켜고, 닫히면 돌아온 탭(보통 홈)을 다시 켠다. */
  function setTabActive(key) {
    var tabs = D.querySelectorAll('.rv-tab');
    for (var i = 0; i < tabs.length; i++) {
      var isMapBtn = tabs[i].getAttribute('data-nav-action') === 'map';
      var on = key === 'map' ? isMapBtn : (!isMapBtn && tabs[i].getAttribute('data-tab') === key);
      tabs[i].classList.toggle('is-active', on);
      if (on) tabs[i].setAttribute('aria-current', 'page');
      else tabs[i].removeAttribute('aria-current');
    }
  }
  W.sg5MapTabActive = setTabActive;

  /* 지도(.um-card)가 전체화면이 되고 풀리는 순간을 그대로 지켜본다 —
     ✕ · ESC · 뒤로가기 어느 길로 닫아도 탭 표시가 함께 돌아온다. */
  function watchFs() {
    var card = D.querySelector('.um-card');
    if (!card || card.__v373fs) return;
    card.__v373fs = 1;
    var last = card.classList.contains('is-fs');
    try {
      new MutationObserver(function () {
        var now = card.classList.contains('is-fs');
        if (now === last) return;
        last = now;
        if (now) setTabActive('map');
        else setTabActive(D.body.getAttribute('data-rv-tab') || 'home');
      }).observe(card, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
  }

  function openMap(opts) {
    opts = opts || {};
    try { if (typeof W.rvShowTab === 'function') W.rvShowTab('home', { scroll: false }); } catch (e) {}
    /* 뒤 화면은 늘 홈 맨 위 — 지도를 닫았을 때 홈 중간에서 시작하지 않는다.
       (#location 진입 카드처럼 '그 자리'로 가는 길은 opts.keep 로 위치를 살린다) */
    if (!opts.keep) { try { if (typeof W.sg5ScrollInstant === 'function') W.sg5ScrollInstant(0); } catch (e) {} }
    setTabActive('map');
    ensureUnified();
    watchFs();
    setTimeout(function () {
      if (W.SG5_MAPFS && W.SG5_MAPFS.enter) { try { W.SG5_MAPFS.enter(); } catch (e) {} }
      setTabActive('map');
    }, 40);
  }
  W.sg5OpenMap = openMap;

  /* ── 3) 하단 탭 ───────────────────────────────────────────────────────
     `지도` 를 누르면 전체화면 지도, 다른 탭을 누르면 지도를 닫고 그 화면으로 간다. */
  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var tab = t.closest('.rv-tab');
    if (!tab) return;
    if (tab.getAttribute('data-nav-action') === 'map') {
      e.preventDefault();
      e.stopPropagation();
      openMap();
      return;
    }
    if (W.SG5_MAPFS && W.SG5_MAPFS.isOn && W.SG5_MAPFS.isOn()) {
      try { W.SG5_MAPFS.exit(); } catch (err) {}
      /* 지도를 닫은 뒤에도 탭 표시는 방금 누른 탭 하나만 */
      try { setTabActive(tab.getAttribute('data-tab') || 'home'); } catch (e2) {}
    }
  }, true);

  /* ── 4) `#location` 으로 가는 모든 이동 ────────────────────────────────
     sg5JumpTo / rvGoSection 를 감싸, 이동은 그대로 두고 전체화면 지도를 함께 연다.
     (빠른 메뉴 · 자주 쓰는 메뉴 · 검색 결과 · 태그 카드 · 목록 행이 모두 여기를 쓴다) */
  function wrapJump(name) {
    var orig = W[name];
    if (typeof orig !== 'function' || orig.__v312) return;
    var f = function (id, opts) {
      var r = orig.apply(this, arguments);
      if (id === 'location') setTimeout(function () { openMap({ keep: 1 }); }, 30);
      return r;
    };
    f.__v312 = 1;
    W[name] = f;
  }
  function wrapAll() { wrapJump('sg5JumpTo'); wrapJump('rvGoSection'); }
  wrapAll();
  setTimeout(wrapAll, 900);
  setTimeout(wrapAll, 2600);

  /* ── 5) 부팅 ───────────────────────────────────────────────────────── */
  function boot() {
    buildEntry();
    watchFs();
    /* 첫 화면에서 지도 카드가 크기를 잃지 않게 한 번 재어 둔다(숨김 상태) */
    setTimeout(function () {
      var m = W.SG5_RG && W.SG5_RG.map;
      if (m && m.invalidateSize) { try { m.invalidateSize(); } catch (e) {} }
    }, 1200);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(buildEntry, 1500);
  setTimeout(watchFs, 1800);
  setTimeout(watchFs, 3600);
})();
