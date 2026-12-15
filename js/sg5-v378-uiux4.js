/* ============================================================================
   v378 (2026-12-15) — UI/UX 7대 고도화 1차 배치 (패키지 1 · 2 · 5의 화면 쪽)

   ① 지도(내비게이션·시인성)
      · 좌상단 `통합 지도` 제목이 40px 상자에 끼어 잘려 보이던 것 → 유리 알약 + nowrap
      · 지도 가운데를 계속 가리던 `서금사5구역 3,802세대 · 관리처분 준비` 라벨에 × 를 달아
        작은 파란 핀(5)으로 접고, 핀을 누르면 다시 펴지게 (선택은 이 기기에 저장)
      · 하단 `© OpenStreetMap · 경계 © 브이월드` 가 탭바·유형 칩 줄 뒤로 반쯤 가리던 것 →
        두 줄 위로 올려 늘 읽히게
      · 지도가 전체화면인 동안 탭바는 `지도` 활성이 맞지만, 뒤 패널(홈)이 화면 읽기
        프로그램에는 '지금 화면'으로 남아 있었다 → 여는 동안 뒤 패널을 inert·aria-hidden,
        닫으면 그대로 복구. (보이는 탭 표시는 v373 그대로)
      · 가장자리에서 반쯤 잘린 구역 이름표는 40% 미만만 보이면 숨긴다(잘린 글자 대신).

   ② 홈 터치 영역 44px
      · 홈 안에서 44×44px 보다 작은 조작 요소에 투명 히트 영역(.sg5-h44)을 채운다 —
        `전체 ›` · `건너뛰기` · 연락 카드 `전화 · 카카오맵 · 약도` · 속보 항목 · 작은 칩.
      · v376.1 예외(페이지 점 `an-qdot` · 화살표 `an-qarrow` · `ap-dot`)는 절대 키우지 않는다.
      · 홈이 다시 그려져도(뉴스·카드 갱신) 한 번 더 훑어 채운다(디바운스).
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v378) return;
  window.__sg5v378 = 1;
  var D = document, W = window;

  /* ── 0) 스타일 ─────────────────────────────────────────────────────── */
  var css = D.getElementById('sg5V378Css');
  if (!css) { css = D.createElement('style'); css.id = 'sg5V378Css'; (D.head || D.documentElement).appendChild(css); }
  css.textContent = [
    /* ①-1 제목 알약 — 40px 상자에 글자가 끼던 문제 */
    '.um-card.is-fs .um-bar .um-bar-t{',
    '  flex:0 0 auto;min-width:max-content;white-space:nowrap;',
    '  padding:8px 13px;border-radius:999px;font-size:.72rem;letter-spacing:-.03em;',
    '  background:rgba(255,255,255,.78);border:1px solid rgba(255,255,255,.6);',
    '  box-shadow:0 6px 18px -8px rgba(15,23,42,.35),inset 0 1px 0 rgba(255,255,255,.7);',
    '  -webkit-backdrop-filter:blur(18px) saturate(1.7);backdrop-filter:blur(18px) saturate(1.7);',
    '  color:#0F295C;',
    '}',
    'html:root[data-theme="dark"] .um-card.is-fs .um-bar .um-bar-t{',
    '  background:rgba(24,33,48,.78);border-color:rgba(255,255,255,.16);color:#EAF1FB;',
    '}',

    /* ①-2 5구역 안내 라벨 — × 로 접고, 작은 핀으로 */
    '.rg-pin-site .rg-site{position:relative}',
    '.rg-site-x{',
    '  position:absolute;right:-8px;top:-8px;width:22px;height:22px;padding:0;',
    '  display:grid;place-items:center;border-radius:50%;cursor:pointer;',
    '  border:1.5px solid #fff;background:#0F295C;color:#fff;',
    '  font-family:inherit;font-size:10px;font-weight:900;line-height:1;',
    '  box-shadow:0 2px 7px -1px rgba(9,25,50,.55);',
    '  -webkit-tap-highlight-color:transparent;',
    '}',
    '.rg-site-x:active{transform:scale(.9)}',
    /* 손가락 영역은 보이는 원(22px)보다 넓게 — 라벨을 누르면 팝업이 열리므로 × 만 정확히 */
    '.rg-site-x::after{content:"";position:absolute;inset:-7px;border-radius:50%}',
    '.rg-site-min{',
    '  display:none;width:26px;height:26px;padding:0;align-items:center;justify-content:center;',
    '  border-radius:50%;cursor:pointer;border:2px solid #fff;background:#2F7BF0;color:#fff;',
    '  font-family:inherit;font-size:11px;font-weight:900;line-height:1;',
    '  box-shadow:0 3px 9px -2px rgba(9,25,50,.65);',
    '  -webkit-tap-highlight-color:transparent;',
    '}',
    'html.sg5-sitelbl-min .rg-pin-site .rg-site{display:none !important}',
    'html.sg5-sitelbl-min .rg-pin-site .rg-site-min{display:flex}',

    /* ①-3 저작권 문구 — 탭바·유형 칩 줄 위로 (정확한 높이는 스크립트가 잰다)
       아래 값은 스크립트가 못 돌았을 때의 안전값 */
    '.um-card.is-fs .leaflet-bottom{bottom:calc(var(--rv-tabbar-h,64px) + 18px + env(safe-area-inset-bottom,0px)) !important}',

    /* ①-4 여는 동안 뒤 패널은 화면 읽기 프로그램에서도 숨긴다 */
    'html.sg5-map-fs #rvPanes{visibility:hidden}',

    /* ①-5 가장자리에 걸린 구역 이름표는 잘라 보이지 않게 안쪽으로 당긴다 */
    '#rgMap .um-zlab{will-change:transform}'
  ].join('\n');

  /* ── ①-2 5구역 안내 라벨 접기/펴기 ─────────────────────────────────── */
  var K_LBL = 'sg5_map_site_label';   /* '0' = 접힘 */
  function lblOn() { try { return localStorage.getItem(K_LBL) !== '0'; } catch (e) { return true; } }
  function setLbl(on) {
    try { localStorage.setItem(K_LBL, on ? '1' : '0'); } catch (e) {}
    D.documentElement.classList.toggle('sg5-sitelbl-min', !on);
  }
  function syncLbl() { D.documentElement.classList.toggle('sg5-sitelbl-min', !lblOn()); }
  syncLbl();

  /* Leaflet 은 마커 요소 자체에 클릭(팝업)을 건다 — 캡처 단계에서 먼저 받아 끊는다 */
  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('.rg-site-x')) { e.preventDefault(); e.stopPropagation(); setLbl(false); return; }
    if (t.closest('.rg-site-min')) { e.preventDefault(); e.stopPropagation(); setLbl(true); return; }
  }, true);

  /* ── ①-4 지도가 열려 있는 동안의 뒤 배경 상태 ────────────────────── */
  function panesInert(on) {
    var p = D.getElementById('rvPanes');
    if (!p) return;
    /* 지도 카드가 아직 패널 안에 있으면(스테이징 실패) 건드리지 않는다 */
    if (on && p.contains(D.querySelector('.um-card'))) return;
    if (on) {
      p.setAttribute('aria-hidden', 'true');
      try { p.inert = true; } catch (e) {}
    } else {
      p.removeAttribute('aria-hidden');
      try { p.inert = false; } catch (e) {}
    }
  }
  function fsSync() {
    var on = !!D.querySelector('.um-card.is-fs');
    if (D.documentElement.classList.contains('sg5-map-fs') === on) return;
    D.documentElement.classList.toggle('sg5-map-fs', on);
    panesInert(on);
    if (on) {
      placeAttr();
      setTimeout(placeAttr, 420);
      setTimeout(placeAttr, 1400);
      setTimeout(edgeClip, 700);
      setTimeout(edgeClip, 1800);
    } else {
      edgeClipClear();
    }
  }
  function edgeClipClear() {
    var labs = D.querySelectorAll('#rgMap .um-zlab');
    for (var i = 0; i < labs.length; i++) labs[i].style.transform = '';
  }

  /* 저작권 문구를 '탭바 위' 또는 '유형 칩 줄 위'에 붙인다 — 칩이 떠 있을 때만 더 올린다 */
  function placeAttr() {
    var card = D.querySelector('.um-card.is-fs');
    if (!card) return;
    var lb = card.querySelector('.leaflet-bottom');
    if (!lb) return;
    var H = W.innerHeight || 844;
    var pad = 18;
    var tb = D.querySelector('.rv-tabbar');
    if (tb) {
      var tr = tb.getBoundingClientRect();
      if (tr.height) pad = Math.max(pad, Math.round(H - tr.top) + 8);
    }
    var chips = card.querySelector('.um-fs-chips');
    if (chips) {
      var cr = chips.getBoundingClientRect();
      if (cr.height > 0 && cr.top > H * 0.5) pad = Math.max(pad, Math.round(H - cr.top) + 6);
    }
    lb.style.setProperty('bottom', pad + 'px', 'important');
  }
  function watchFs() {
    var card = D.querySelector('.um-card');
    if (!card || card.__v378fs) return;
    card.__v378fs = 1;
    try {
      new MutationObserver(fsSync).observe(card, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
    fsSync();
  }

  /* ── ①-5 가장자리에 걸린 구역 이름표 ────────────────────────────
     지도 밖으로 넘어간 이름표는 글자가 잘려 '렌더링 오류'처럼 보인다.
     숨기는 대신 지도 안(여백 6px)으로 당겨 늘 온전히 읽히게 한다. */
  var clipT = 0;
  function unionRect(el) {
    var r = el.getBoundingClientRect();
    var l = r.left, t = r.top, rr = r.right, b = r.bottom;
    var kids = el.children;
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i].getBoundingClientRect();
      if (!k.width) continue;
      l = Math.min(l, k.left); t = Math.min(t, k.top);
      rr = Math.max(rr, k.right); b = Math.max(b, k.bottom);
    }
    return { left: l, right: rr, top: t, bottom: b, width: rr - l, height: b - t };
  }
  function edgeClip() {
    var card = D.querySelector('.um-card.is-fs');
    var map = D.getElementById('rgMap');
    if (!card || !map) return;
    var mb = map.getBoundingClientRect();
    var labs = map.querySelectorAll('.um-zlab');
    var i, n = labs.length;
    /* 먼저 지난번에 당겨 둔 값을 지우고(레이아웃 다시 계산) 제자리 상자를 잰다 */
    for (i = 0; i < n; i++) labs[i].style.transform = '';
    for (i = 0; i < n; i++) {
      var el = labs[i], r = unionRect(el);
      if (!r.width) continue;
      var dx = 0;
      if (r.left < mb.left + 6) dx = (mb.left + 6) - r.left;
      else if (r.right > mb.right - 6) dx = (mb.right - 6) - r.right;
      if (dx) el.style.transform = 'translateX(' + Math.round(dx) + 'px)';
    }
  }
  function bindEdge() {
    var m = W.SG5_RG && W.SG5_RG.map;
    if (!m || m.__v378edge) return false;
    m.__v378edge = 1;
    m.on('moveend zoomend', function () {
      clearTimeout(clipT);
      clipT = setTimeout(edgeClip, 140);
    });
    return true;
  }

  /* ── ② 홈 44px 터치 영역 ─────────────────────────────────────────── */
  /* v376.1 — 페이지 점·좌우 화살표는 ::after 로 이미 손가락 영역을 두고 있다.
     상자를 키우면 점이 거대한 원이 되므로 예외로 둔다. */
  var H44_SKIP = { 'an-qdot': 1, 'an-qarrow': 1, 'ap-dot': 1 };
  function ownAfter(e) {
    try { var c = getComputedStyle(e, '::after').content; return !!c && c !== 'none' && c !== 'normal'; }
    catch (er) { return false; }
  }
  function hitPass() {
    var root = D.getElementById('pane-home');
    if (!root) return 0;
    var els = root.querySelectorAll('button, a[href], [role="button"]');
    var n = 0;
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e.classList.contains('sg5-h44') || e.hasAttribute('data-sg5h44skip')) continue;
      var skip = false;
      for (var k in H44_SKIP) { if (e.classList.contains(k)) { skip = true; break; } }
      if (skip) continue;
      var r = e.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      if (r.width >= 44 && r.height >= 44) continue;
      /* 이미 자기 ::after 로 44px 를 깔아 둔 요소(속보 띠·뉴스 행·전체 55개)는 그대로 */
      if (ownAfter(e)) continue;
      e.classList.add('sg5-h44');
      n++;
    }
    return n;
  }
  var hitT = 0;
  function hitSoon(ms) {
    clearTimeout(hitT);
    hitT = setTimeout(function () { try { hitPass(); } catch (e) {} }, ms || 120);
  }
  function watchHome() {
    var home = D.getElementById('pane-home');
    if (!home || home.__v378h44) return;
    home.__v378h44 = 1;
    try {
      new MutationObserver(function () { hitSoon(600); })
        .observe(home, { childList: true, subtree: true });
    } catch (e) {}
  }

  /* ── 부팅 ──────────────────────────────────────────────────────────── */
  function boot() {
    watchFs();
    watchHome();
    hitSoon(200);
    /* 홈 카드·뉴스는 늦게 그려진다 — 몇 번 더 채운다 */
    setTimeout(function () { hitSoon(0); }, 900);
    setTimeout(function () { hitSoon(0); }, 2000);
    setTimeout(function () { hitSoon(0); }, 4200);
    setTimeout(function () { hitSoon(0); }, 7000);
    setTimeout(function () { hitSoon(0); }, 10000);
    /* 지도 모듈이 늦게 붙으면 moveend 를 그때 건다 */
    var tries = 0;
    (function bindLater() {
      if (bindEdge() || tries++ > 20) return;
      setTimeout(bindLater, 400);
    })();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(watchFs, 1200);
  setTimeout(watchFs, 2600);

  /* 탭을 옮겨 다녀도 다시 채운다(지도 → 홈 복귀 등) */
  D.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('.rv-tab')) hitSoon(320);
  }, true);

  W.sg5Uiux4 = { hit: hitPass, edge: edgeClip, syncLbl: syncLbl, attr: placeAttr };
  W.addEventListener('resize', function () { setTimeout(placeAttr, 120); }, { passive: true });
})();
