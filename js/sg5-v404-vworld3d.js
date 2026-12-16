/* ============================================================================
   v404 · 통합 지도 `3D` 모드 — 국토교통부 브이월드 WebGL 3D 지도 API 3.0
   ────────────────────────────────────────────────────────────────────────────
   무엇을 하나
     · 통합 지도(.um-card) 머리줄에 `3D` / `2D` 토글 버튼 하나를 붙인다.
     · 처음 `3D` 를 누른 순간에만 map.vworld.kr 의 webglMapInit.js.do(3.0) 를
       내려받아 3D 지도를 띄운다. 첫 화면·기본 2D 상태에서는 요청 0건.
     · 3D 위에 서금사5구역(강조)과 주변 정비구역 경계·이름표를 올린다.
       (자료: window.SG5_BUSAN_ZONES — 2D 지도와 같은 데이터)
     · `2D` 를 누르면 곧바로 Leaflet 2D 로 돌아온다. 3D 는 렌더 루프만 멈춰
       두었다가 다시 누르면 그 자리에서 재개한다(재다운로드 없음).

   지키는 것
     · 기존 2D 통합 지도(v400 레이어 버튼 · v403.1 이름표)·`사업` 탭 3D 일조량
       (js/sg5-v320-sun3d-mount.js)은 건드리지 않는다. 이 파일은 덧붙이기만 한다.
     · 3D 를 켠 동안 2D 전용 조작(지도 레이어 · 정비구역 필터 · 줌)은 잠시 숨긴다.
       (2D 로 돌아오면 그대로 되살아난다)
     · 브이월드 3D 는 국내 회선에서만 응답한다. 막히거나 늦으면 30초 뒤 안내하고
       2D 로 되돌린다 — 지도가 빈 화면으로 남지 않는다.

   API 3.0 사용법(브이월드 공식 가이드)
     <script src="https://map.vworld.kr/js/webglMapInit.js.do?version=3.0&apiKey=..&domain=..">
     var options = { mapId:'vmap', initPosition:new vw.CameraPosition(
        new vw.CoordZ(lon,lat,고도), new vw.Direction(방위, 기울기, 0)),
        logo:true, navigation:false };
     var map = new vw.Map(); map.setOption(options); map.start();
     vw.ws3dInitCallBack = function(){ var viewer = ws3d.viewer; ... }  // Cesium
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v404vw3d) return;
  window.__sg5v404vw3d = 1;

  var D = document, W = window;

  /* ── 설정 ─────────────────────────────────────────────────────────────── */
  var KEY = '9CA5E8EA-6CC5-4E76-A926-EAD16E33C32D';
  var DOMAIN = 'seogeumsa5-guide.vercel.app';
  var API_SRC = 'https://map.vworld.kr/js/webglMapInit.js.do?version=3.0'
    + '&apiKey=' + encodeURIComponent(KEY) + '&domain=' + encodeURIComponent(DOMAIN);

  /* 서금사5구역 중심(2D 지도 데이터 SG5_BUSAN_ZONES 의 me 구역과 같은 값) */
  var SITE = { lon: 129.097048, lat: 35.216347, alt: 900 };
  var PITCH = -40;      /* 기울기(도). -90 이 정수직, -40 이 비스듬히 내려다보기 */
  var HEADING = 0;      /* 정북 방향 */
  var NEAR_KM = 1.6;    /* 주변 정비구역을 그릴 반경 */
  var NEAR_MAX = 12;    /* 모바일 WebGL 부하 상한 */
  var LABEL_MAX = 8;    /* 주변 구역 이름표 상한 */
  var SCRIPT_TIMEOUT = 30000;
  var READY_TIMEOUT = 30000;

  var S = {
    on: false,          /* 3D 화면이 떠 있는가 */
    loading: false,
    apiLoaded: false,   /* webglMapInit.js 를 받았는가 */
    started: false,     /* vw.Map().start() 를 불렀는가 */
    ready: false,       /* ws3dInitCallBack 까지 왔는가 */
    failed: false,
    map3d: null,
    viewer: null,
    entities: [],
    ents: [],           /* 클릭 → 구역 연결 */
    clickHandler: null,
    loadTimer: 0,
    slowTimer: 0
  };

  function $(id) { return D.getElementById(id); }
  function stage() { return D.querySelector('.um-stage'); }
  function bar() { return D.querySelector('.um-card .um-bar'); }
  function card() { return D.querySelector('.um-card'); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function num(v) { return (v == null || v === '') ? '' : Number(v).toLocaleString('ko-KR'); }
  function areaTxt(a) {
    if (!a) return '';
    return a >= 10000 ? (Math.round(a / 1000) / 10) + '만㎡' : num(Math.round(a)) + '㎡';
  }
  function km(a, b) {
    var dy = (a.la - b.la) * 111.32;
    var dx = (a.ln - b.ln) * 111.32 * Math.cos(a.la * Math.PI / 180);
    return Math.sqrt(dx * dx + dy * dy);
  }

  /* ── 1) 스타일 ─────────────────────────────────────────────────────────── */
  var CSS = ''
    /* 머리줄 3D / 2D 토글 — 전체화면에서는 닫기(✕) 바로 왼쪽에 고정 */
    + 'html:root body .um-card.is-fs .um-bar #um3dBtn{position:absolute; right:56px; margin:0;'
    + '  top:calc(10px + env(safe-area-inset-top,0px));}'
    + 'html:root body .um-card .um-bar #um3dBtn{'
    + '  position:relative; flex:0 0 auto; margin-left:auto; margin-right:6px; pointer-events:auto;'
    + '  display:inline-flex; align-items:center; justify-content:center; gap:4px;'
    + '  height:38px; min-width:54px; padding:0 12px;'
    + '  border:1px solid rgba(255,255,255,.58); border-radius:999px;'
    + '  background:rgba(255,255,255,.74); color:#0F172A;'
    + '  -webkit-backdrop-filter:blur(22px) saturate(1.85); backdrop-filter:blur(22px) saturate(1.85);'
    + '  box-shadow:0 8px 24px -6px rgba(15,23,42,.18), inset 0 1px 0 rgba(255,255,255,.65);'
    + '  font-family:inherit; font-size:12.5px; font-weight:800; letter-spacing:-.02em;'
    + '  cursor:pointer; -webkit-tap-highlight-color:transparent;'
    + '  transition:transform 180ms cubic-bezier(0.34,1.56,0.64,1), background-color 200ms ease, color 200ms ease;'
    + '}'
    /* 손가락 닿는 넓이는 44px — 보이는 알약은 38px */
    + 'html:root body .um-card .um-bar #um3dBtn::after{content:""; position:absolute; inset:-3px -2px;}'
    + 'html:root body .um-card .um-bar #um3dBtn:active{transform:scale(.95);}'
    + 'html:root body .um-card .um-bar #um3dBtn svg{width:15px; height:15px; flex:0 0 auto;}'
    + 'html:root body .um-card .um-bar #um3dBtn.is-on{background:#1F6FE5; border-color:#1F6FE5; color:#fff;}'
    + 'html:root body .um-card .um-bar #um3dBtn.is-on svg{color:#fff;}'
    + 'html:root body .um-card .um-bar #um3dBtn.is-load{opacity:.72; pointer-events:none;}'
    + 'html:root[data-theme="dark"] body .um-card .um-bar #um3dBtn{'
    + '  background:rgba(24,33,48,.76); color:#EAF1FB; border-color:rgba(255,255,255,.16);'
    + '  box-shadow:0 8px 24px -6px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.12);}'
    + 'html:root[data-theme="dark"] body .um-card .um-bar #um3dBtn.is-on{background:#2F7BF0; color:#fff; border-color:#2F7BF0;}'

    /* 3D 판 — .um-stage 를 꽉 채운다 */
    + '.um3d-wrap{position:absolute; inset:0; z-index:641; display:none; overflow:hidden; background:#0B1220;}'
    + '.um3d-wrap.is-on{display:block;}'
    + '.um3d-canvas{position:absolute; inset:0;}'
    + '.um3d-canvas>div{width:100% !important; height:100% !important;}'
    + '.um3d-canvas canvas{outline:none;}'
    /* 3D 중에는 2D 전용 조작을 잠시 숨긴다 */
    + 'html.sg5-um3d .um-stage #umLayerBtn,html.sg5-um3d .um-stage #umFsFilterBtn,'
    + 'html.sg5-um3d .um-stage #umFsZoom,html.sg5-um3d .um-stage .rg-map-hint,'
    + 'html.sg5-um3d .um-stage .um-rail,html.sg5-um3d .um-stage .um-fsp{display:none !important;}'

    /* 안내·범례 */
    + '.um3d-hud{position:absolute; left:12px; top:calc(62px + env(safe-area-inset-top,0px)); right:12px; z-index:3;'
    + '  display:flex; flex-direction:row; flex-wrap:wrap; align-items:center; gap:6px; pointer-events:none;}'
    + '.um3d-lg{display:inline-flex; align-items:center; gap:6px; padding:5px 10px; border-radius:999px;'
    + '  background:rgba(255,255,255,.86); color:#0F172A; font-size:11px; font-weight:800; letter-spacing:-.02em;'
    + '  box-shadow:0 6px 18px -8px rgba(15,23,42,.45); -webkit-backdrop-filter:blur(14px); backdrop-filter:blur(14px);}'
    + '.um3d-lg i{width:9px; height:9px; border-radius:3px; display:inline-block;}'
    + '.um3d-lg b{font-weight:900;}'
    + 'html:root[data-theme="dark"] .um3d-lg{background:rgba(24,33,48,.86); color:#EAF1FB;}'
    + '#um3dMine{pointer-events:auto; display:inline-flex; align-items:center; gap:5px; height:36px; padding:0 12px;'
    + '  border:1px solid rgba(255,255,255,.6); border-radius:999px; background:rgba(255,255,255,.9);'
    + '  color:#1D6CE0; font-family:inherit; font-size:11.5px; font-weight:900; letter-spacing:-.02em; cursor:pointer;'
    + '  box-shadow:0 6px 18px -8px rgba(15,23,42,.45);}'
    + '#um3dMine svg{width:14px; height:14px;}'
    + '#um3dMine:active{transform:scale(.96);}'
    + 'html:root[data-theme="dark"] #um3dMine{background:rgba(24,33,48,.9); color:#8FBFFF; border-color:rgba(255,255,255,.18);}'

    /* 첫 터치 안내 */
    + '.um3d-tip{position:absolute; left:50%; transform:translateX(-50%); bottom:calc(84px + env(safe-area-inset-bottom,0px));'
    + '  z-index:3; padding:8px 14px; border-radius:999px; background:rgba(15,23,42,.78); color:#fff;'
    + '  font-size:11.5px; font-weight:700; letter-spacing:-.02em; opacity:0; transition:opacity .35s ease; pointer-events:none;}'
    + '.um3d-tip.is-on{opacity:1;}'

    /* 로딩·오류 */
    + '.um3d-load{position:absolute; inset:0; z-index:4; display:flex; align-items:center; justify-content:center;'
    + '  background:linear-gradient(180deg,#0B1424,#0E1B2F); padding:24px;}'
    + '.um3d-load[hidden]{display:none;}'
    + '.um3d-load-card{width:100%; max-width:286px; text-align:center; color:#DCE8F6;}'
    + '.um3d-spin{width:34px; height:34px; margin:0 auto 14px; border-radius:50%;'
    + '  border:3px solid rgba(255,255,255,.16); border-top-color:#4EA0FF; animation:um3dspin .9s linear infinite;}'
    + '@keyframes um3dspin{to{transform:rotate(360deg)}}'
    + '@media (prefers-reduced-motion: reduce){.um3d-spin{animation-duration:2.4s;}}'
    + '.um3d-load-t{font-size:14px; font-weight:900; letter-spacing:-.03em;}'
    + '.um3d-load-s{margin-top:6px; font-size:11.5px; font-weight:600; line-height:1.55; color:#9FB2CC; letter-spacing:-.02em;}'
    + '.um3d-acts{display:flex; gap:8px; margin-top:16px; justify-content:center;}'
    + '.um3d-acts button{flex:1 1 0; min-height:44px; border-radius:12px; border:1px solid rgba(255,255,255,.18);'
    + '  background:rgba(255,255,255,.08); color:#EAF1FB; font-family:inherit; font-size:12.5px; font-weight:900;'
    + '  letter-spacing:-.02em; cursor:pointer;}'
    + '.um3d-acts button.is-main{background:#2F7BF0; border-color:#2F7BF0; color:#fff;}'
    + '.um3d-acts button:active{transform:scale(.97);}'

    /* 구역 정보 카드 */
    + '.um3d-info{position:absolute; left:12px; right:12px; bottom:calc(78px + env(safe-area-inset-bottom,0px)); z-index:5;'
    + '  display:none; padding:12px 14px; border-radius:16px; background:rgba(255,255,255,.96); color:#0F172A;'
    + '  box-shadow:0 18px 40px -22px rgba(2,12,32,.9); -webkit-backdrop-filter:blur(16px); backdrop-filter:blur(16px);}'
    + '.um3d-info.is-on{display:block;}'
    + 'html:root[data-theme="dark"] .um3d-info{background:rgba(16,26,44,.97); color:#EAF1FB;}'
    + '.um3d-info-h{display:flex; align-items:flex-start; gap:8px;}'
    + '.um3d-info-h b{flex:1 1 auto; font-size:13.5px; font-weight:900; letter-spacing:-.03em; line-height:1.35;}'
    + '.um3d-info-x{flex:0 0 auto; width:32px; height:32px; margin:-4px -6px 0 0; border:0; border-radius:999px;'
    + '  background:transparent; color:inherit; font-size:15px; font-weight:800; cursor:pointer; opacity:.6;}'
    + '.um3d-info-m{margin-top:4px; font-size:11.5px; font-weight:700; color:#5A6572; letter-spacing:-.02em;}'
    + 'html:root[data-theme="dark"] .um3d-info-m{color:#9FB2CC;}'
    + '.um3d-info-b{margin-top:10px; display:flex; gap:8px;}'
    + '.um3d-info-b button{flex:1 1 0; min-height:42px; border-radius:11px; border:1px solid rgba(15,23,42,.12);'
    + '  background:#F2F6FC; color:#0F295C; font-family:inherit; font-size:12px; font-weight:900; letter-spacing:-.02em; cursor:pointer;}'
    + '.um3d-info-b button.is-main{background:#1F6FE5; border-color:#1F6FE5; color:#fff;}'
    + 'html:root[data-theme="dark"] .um3d-info-b button{background:rgba(255,255,255,.08); border-color:rgba(255,255,255,.14); color:#DCE8F6;}'
    + 'html:root[data-theme="dark"] .um3d-info-b button.is-main{background:#2F7BF0; border-color:#2F7BF0; color:#fff;}'

    /* 브이월드 저작권 표시가 탭바에 가리지 않게 */
    + 'html.sg5-um3d .um3d-canvas .cesium-viewer-bottom{left:10px; bottom:calc(66px + env(safe-area-inset-bottom,0px));}';

  var cssEl = null;
  function injectCss() {
    if (cssEl && cssEl.parentNode) return;
    cssEl = D.getElementById('sg5V404Css');
    if (!cssEl) {
      cssEl = D.createElement('style');
      cssEl.id = 'sg5V404Css';
      (D.head || D.documentElement).appendChild(cssEl);
    }
    cssEl.textContent = CSS;
  }

  /* ── 2) 버튼과 3D 판 만들기 ──────────────────────────────────────────── */
  var ICON_CUBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
    + 'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    + '<path d="M12 2.6 20.5 7v10L12 21.4 3.5 17V7z"/><path d="M3.5 7 12 11.6 20.5 7"/><path d="M12 11.6v9.8"/></svg>';
  var ICON_FLAT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
    + 'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    + '<path d="M9 4 3 6.6v13.2L9 17l6 2.6 6-2.6V3.8L15 6.4z"/><path d="M9 4v13"/><path d="M15 6.4v13"/></svg>';

  function buildBtn() {
    if ($('um3dBtn')) return true;
    var b = bar();
    if (!b) return false;
    var btn = D.createElement('button');
    btn.type = 'button';
    btn.id = 'um3dBtn';
    btn.className = 'um3d-btn';
    btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-label', '3D 지도로 보기 — 브이월드 3D 건물·지형 위에 정비구역 경계를 겹쳐 봅니다');
    btn.innerHTML = ICON_CUBE + '<span class="um3d-bt">3D</span>';
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (S.loading) return;
      if (S.on) exit3d(); else enter3d();
    });
    var x = b.querySelector('.um-fs-x');
    if (x) b.insertBefore(btn, x); else b.appendChild(btn);
    return true;
  }

  function buildWrap() {
    if ($('um3dWrap')) return true;
    var st = stage();
    if (!st) return false;
    var wrap = D.createElement('div');
    wrap.className = 'um3d-wrap';
    wrap.id = 'um3dWrap';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML =
        '<div class="um3d-canvas" id="um3dVmap"></div>'
      + '<div class="um3d-hud" aria-hidden="false">'
      + '  <span class="um3d-lg"><i style="background:#0F295C"></i><b>서금사5구역</b></span>'
      + '  <span class="um3d-lg"><i style="background:#4EA0FF"></i>주변 정비구역</span>'
      + '  <button type="button" id="um3dMine">'
      + '    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      + '      <circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>'
      + '    </svg>우리 구역</button>'
      + '</div>'
      + '<div class="um3d-tip" id="um3dTip">두 손가락으로 기울이기 · 돌리기</div>'
      + '<div class="um3d-load" id="um3dLoad" hidden><div class="um3d-load-card">'
      + '  <div class="um3d-spin" id="um3dSpin"></div>'
      + '  <div class="um3d-load-t" id="um3dLoadT">브이월드 3D 지도를 불러오는 중…</div>'
      + '  <div class="um3d-load-s" id="um3dLoadS">처음 한 번만 내려받습니다. 2D 지도는 그대로 남아 있습니다.</div>'
      + '  <div class="um3d-acts" id="um3dActs" hidden>'
      + '    <button type="button" id="um3dRetry">다시 시도</button>'
      + '    <button type="button" id="um3dBack" class="is-main">2D로 보기</button>'
      + '  </div>'
      + '</div></div>'
      + '<div class="um3d-info" id="um3dInfo" role="dialog" aria-label="구역 정보">'
      + '  <div class="um3d-info-h"><b id="um3dInfoT"></b>'
      + '    <button type="button" class="um3d-info-x" id="um3dInfoX" aria-label="닫기">✕</button></div>'
      + '  <div class="um3d-info-m" id="um3dInfoM"></div>'
      + '  <div class="um3d-info-b">'
      + '    <button type="button" id="um3dInfo2D" class="is-main">2D에서 자세히</button>'
      + '    <button type="button" id="um3dInfoClose">닫기</button>'
      + '  </div>'
      + '</div>';
    st.appendChild(wrap);

    $('um3dMine').addEventListener('click', function () { flySite(1.1); });
    $('um3dRetry').addEventListener('click', function () {
      S.failed = false;
      /* 첫 시도에서 화면이 만들어지지 않았으면 컨테이너를 비우고 처음부터 다시 */
      if (!S.ready) {
        S.started = false;
        S.map3d = null;
        S.viewer = null;
        var host = $('um3dVmap');
        if (host) host.innerHTML = '';
      }
      loadAndStart();
    });
    $('um3dBack').addEventListener('click', function () { exit3d(); });
    $('um3dInfoX').addEventListener('click', hideInfo);
    $('um3dInfoClose').addEventListener('click', hideInfo);
    $('um3dInfo2D').addEventListener('click', function () {
      var z = S.infoZone;
      var idx = S.infoIdx;
      hideInfo();
      exit3d();
      if (z && idx >= 0 && W.sg5Unified && W.sg5Unified.showZone) {
        setTimeout(function () { try { W.sg5Unified.showZone(idx); } catch (e) {} }, 220);
      }
    });
    return true;
  }

  function ensureUI() {
    injectCss();
    var okB = buildBtn();
    var okW = buildWrap();
    return okB && okW;
  }

  /* ── 3) 화면 상태 ─────────────────────────────────────────────────────── */
  function setBtn(state) {
    var btn = $('um3dBtn');
    if (!btn) return;
    var t = btn.querySelector('.um3d-bt');
    if (state === 'load') {
      btn.classList.add('is-load');
      btn.classList.remove('is-on');
      if (t) t.textContent = '3D';
      btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('aria-busy', 'true');
      return;
    }
    btn.classList.remove('is-load');
    btn.removeAttribute('aria-busy');
    if (state === 'on') {
      btn.classList.add('is-on');
      if (t) t.textContent = '2D';
      btn.setAttribute('aria-pressed', 'true');
      btn.setAttribute('aria-label', '2D 지도로 돌아가기');
      btn.querySelector('svg') && (btn.querySelector('svg').outerHTML = ICON_FLAT);
    } else {
      btn.classList.remove('is-on');
      if (t) t.textContent = '3D';
      btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('aria-label', '3D 지도로 보기 — 브이월드 3D 건물·지형 위에 정비구역 경계를 겹쳐 봅니다');
      btn.querySelector('svg') && (btn.querySelector('svg').outerHTML = ICON_CUBE);
    }
  }

  function showLoad(title, sub, failed) {
    var box = $('um3dLoad');
    if (!box) return;
    box.hidden = false;
    var sp = $('um3dSpin');
    if (sp) sp.style.display = failed ? 'none' : '';
    var t = $('um3dLoadT'), s = $('um3dLoadS'), a = $('um3dActs');
    if (t) t.textContent = title;
    if (s) s.textContent = sub || '';
    if (a) a.hidden = !failed;
  }
  function hideLoad() {
    var box = $('um3dLoad');
    if (box) box.hidden = true;
  }

  function tip(msg) {
    var el = $('um3dTip');
    if (!el) return;
    if (msg) el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(tip._t);
    tip._t = setTimeout(function () { el.classList.remove('is-on'); }, 4200);
  }

  function hideInfo() {
    var el = $('um3dInfo');
    if (el) el.classList.remove('is-on');
    S.infoZone = null;
    S.infoIdx = -1;
  }

  /* ── 4) 3D 켜기 / 끄기 ────────────────────────────────────────────────── */
  function enter3d() {
    if (!ensureUI()) { setTimeout(enter3d, 400); return; }
    S.on = true;
    S.failed = false;
    document.documentElement.classList.add('sg5-um3d');
    var wrap = $('um3dWrap');
    wrap.classList.add('is-on');
    wrap.setAttribute('aria-hidden', 'false');
    setBtn(S.ready ? 'on' : 'load');

    if (S.ready) {                     /* 두 번째부터는 받은 그대로 재개 */
      hideLoad();
      resumeViewer();
      return;
    }
    loadAndStart();
  }

  function exit3d() {
    S.on = false;
    S.loading = false;
    hideInfo();
    document.documentElement.classList.remove('sg5-um3d');
    var wrap = $('um3dWrap');
    if (wrap) {
      wrap.classList.remove('is-on');
      wrap.setAttribute('aria-hidden', 'true');
    }
    hideLoad();
    setBtn('off');
    pauseViewer();
    /* 2D 지도는 크기를 다시 재어 준다(3D 동안 흔들린 경우 대비) */
    try {
      var m = W.SG5_RG && W.SG5_RG.map;
      if (m && m.invalidateSize) setTimeout(function () { try { m.invalidateSize(); } catch (e) {} }, 40);
    } catch (e) {}
  }

  function pauseViewer() {
    try { if (S.viewer) S.viewer.useDefaultRenderLoop = false; } catch (e) {}
  }
  function resumeViewer() {
    try {
      if (!S.viewer) return;
      S.viewer.useDefaultRenderLoop = true;
      if (S.viewer.resize) S.viewer.resize();
      if (S.viewer.scene && S.viewer.scene.requestRender) S.viewer.scene.requestRender();
    } catch (e) {}
  }

  /* 브이월드 3D 스크립트 — 누른 순간에만 */
  function loadApi(cb) {
    if (W.vw && W.ws3d) { S.apiLoaded = true; cb(true); return; }
    if (S._apiReq) { S._apiReq.push(cb); return; }
    S._apiReq = [cb];
    var done = false;
    function fire(ok) {
      if (done) return;
      done = true;
      clearTimeout(S._apiTimer);
      var list = S._apiReq || []; S._apiReq = null;
      S.apiLoaded = !!ok;
      for (var i = 0; i < list.length; i++) { try { list[i](ok); } catch (e) {} }
    }
    var sc = D.createElement('script');
    sc.type = 'text/javascript';
    sc.async = true;
    sc.src = API_SRC;
    sc.onload = function () { fire(!!(W.vw)); };
    sc.onerror = function () { fire(false); };
    (D.head || D.documentElement).appendChild(sc);
    S._apiTimer = setTimeout(function () { fire(!!(W.vw)); }, 18000);
  }

  function fail3d(msg) {
    S.failed = true;
    S.loading = false;
    setBtn(S.on ? 'on' : 'off');
    showLoad('3D 지도를 열지 못했어요', msg || '브이월드 3D 지도가 응답하지 않습니다. 잠시 뒤 다시 시도해 주세요.', true);
  }

  function loadAndStart() {
    if (!S.on) return;
    if (S.loading) return;
    S.loading = true;
    S.failed = false;
    setBtn('load');
    showLoad('브이월드 3D 지도를 불러오는 중…', '처음 한 번만 내려받습니다. 2D 지도는 그대로 남아 있습니다.', false);
    clearTimeout(S.slowTimer);
    S.slowTimer = setTimeout(function () {
      if (!S.ready && S.loading) {
        showLoad('3D 엔진을 내려받는 중…', '3D 건물·지형 자료가 커서 조금 걸립니다.', false);
      }
    }, 7000);

    loadApi(function (ok) {
      if (!S.on) { S.loading = false; return; }
      if (!ok) { clearTimeout(S.slowTimer); fail3d('브이월드 3D 지도 스크립트를 받지 못했습니다. 네트워크나 국내 회선 상태를 확인해 주세요.'); return; }
      start3d();
    });
  }

  function start3d() {
    if (S.started) {
      if (S.ready) onReady();
      else showLoad('3D 지도를 준비하는 중…', '브이월드 3D 엔진이 화면을 만들고 있습니다.', false);
      return;
    }
    try {
      if (!W.vw || !W.vw.Map) { fail3d('브이월드 3D 모듈을 찾지 못했습니다.'); return; }

      /* 콜백은 start() 전에 세워 둔다(엔진이 준비되면 이 함수가 불린다) */
      W.vw.ws3dInitCallBack = function () {
        try { onReady(); } catch (e) { fail3d('3D 지도를 그리는 중 문제가 생겼습니다.'); }
      };

      var options = {
        mapId: 'um3dVmap',
        initPosition: new W.vw.CameraPosition(
          new W.vw.CoordZ(SITE.lon, SITE.lat, SITE.alt),
          new W.vw.Direction(HEADING, PITCH, 0)
        ),
        logo: true,          /* 브이월드 저작권 표시는 남긴다 */
        navigation: false
      };
      var m = new W.vw.Map();
      m.setOption(options);
      if (typeof m.setMapId === 'function') m.setMapId('um3dVmap');
      m.start();
      S.map3d = m;
      S.started = true;

      clearTimeout(S.loadTimer);
      S.loadTimer = setTimeout(function () {
        if (!S.ready && S.loading) {
          fail3d('브이월드 3D 지도가 30초 안에 준비되지 않았습니다. 잠시 뒤 다시 시도해 주세요.');
        }
      }, READY_TIMEOUT);
    } catch (e) {
      fail3d('3D 지도를 시작하지 못했습니다. (' + String(e && e.message || e).slice(0, 60) + ')');
    }
  }

  /* ── 5) 3D 준비 완료 — 건물·경계·이름표 ──────────────────────────────── */
  function onReady() {
    if (S.ready) { if (S.on) { hideLoad(); resumeViewer(); } return; }
    var viewer = (W.ws3d && W.ws3d.viewer) || (S.map3d && S.map3d.getViewer && S.map3d.getViewer());
    if (!viewer) { fail3d('3D 화면을 받지 못했습니다.'); return; }
    S.viewer = viewer;
    S.ready = true;
    S.loading = false;
    clearTimeout(S.loadTimer);
    clearTimeout(S.slowTimer);

    showBuilding();
    drawZones();
    bindPick();

    if (!S.on) { pauseViewer(); return; }   /* 준비되는 사이 2D 로 돌아간 경우 */
    flySite(0);
    hideLoad();
    setBtn('on');
    tip();
  }

  /* 건물(3차원 입체모형) 레이어 켜기 — 3.0 은 getElementById, 2.0 은 getLayerElement */
  function layerToggle(name, on) {
    var m = S.map3d;
    if (!m) return false;
    var el = null;
    try { if (typeof m.getElementById === 'function') el = m.getElementById(name); } catch (e) {}
    if (!el) { try { if (typeof m.getLayerElement === 'function') el = m.getLayerElement(name); } catch (e) {} }
    if (!el) return false;
    try { on ? el.show() : el.hide(); return true; } catch (e) { return false; }
  }
  function showBuilding() {
    /* facility_build = 브이월드 3차원 입체모형 건물 */
    layerToggle('facility_build', true);
  }

  /* 반경 안 정비구역 — 서금사5구역(강조) + 주변 */
  function pickZones() {
    var all = (W.SG5_BUSAN_ZONES || []);
    var me = null, meIdx = -1, i;
    for (i = 0; i < all.length; i++) { if (all[i] && all[i].me) { me = all[i]; meIdx = i; break; } }
    var anchor = me || { la: SITE.lat, ln: SITE.lon };
    var out = [];
    if (me && me.poly) out.push({ z: me, idx: meIdx, mine: 1 });
    var near = [];
    for (i = 0; i < all.length; i++) {
      var z = all[i];
      if (!z || i === meIdx || !z.poly) continue;
      if (z.la == null || z.ln == null) continue;
      var d = km(z, anchor);
      if (d > NEAR_KM) continue;
      near.push({ z: z, idx: i, d: d });
    }
    near.sort(function (a, b) { return a.d - b.d; });
    return out.concat(near.slice(0, NEAR_MAX));
  }

  /* 링 점 줄이기 — 모바일 WebGL 부하 상한 */
  function thin(ring, maxPts) {
    if (!ring || ring.length <= maxPts) return ring;
    var step = Math.ceil(ring.length / maxPts), out = [];
    for (var i = 0; i < ring.length; i += step) out.push(ring[i]);
    if (out.length < 3) return ring;
    out.push(out[0]);
    return out;
  }

  function ringList(poly) {
    if (!poly || !poly.coordinates) return [];
    if (poly.type === 'Polygon') return [poly.coordinates[0] || []];
    if (poly.type === 'MultiPolygon') {
      var out = [];
      for (var i = 0; i < poly.coordinates.length; i++) {
        var p = poly.coordinates[i];
        if (p && p[0] && p[0].length >= 3) out.push(p[0]);
      }
      return out;
    }
    return [];
  }

  function shortName(n) {
    if (!n) return '';
    if (n === '서금사재정비촉진5구역') return '서금사5구역';
    if (n.indexOf('서금사재정비촉진') === 0) return n.replace('서금사재정비촉진', '서금사');
    if (n.indexOf('시민공원주변재정비촉진') === 0) return '시민공원' + n.replace('시민공원주변재정비촉진', '');
    return n.length > 10 ? n.slice(0, 10) + '…' : n;
  }

  function drawZones() {
    var C = W.Cesium, v = S.viewer;
    if (!C || !v) return;
    var list = pickZones(), labels = 0;

    for (var i = 0; i < list.length; i++) {
      var item = list[i], z = item.z, mine = !!item.mine;
      var rings = ringList(z.poly);
      for (var r = 0; r < rings.length; r++) {
        var pts = thin(rings[r], mine ? 64 : 36);
        if (!pts || pts.length < 4) continue;
        var flat = [];
        for (var k = 0; k < pts.length; k++) { flat.push(pts[k][0], pts[k][1]); }
        var pos = C.Cartesian3.fromDegreesArray(flat);

        /* 면 — 높이를 주지 않으면 지형에 붙는다(clamp to ground) */
        var poly = v.entities.add({
          polygon: {
            hierarchy: pos,
            material: mine
              ? C.Color.fromCssColorString('#0F295C').withAlpha(0.42)
              : C.Color.fromCssColorString('#3B82F6').withAlpha(0.15)
          }
        });
        S.entities.push(poly);
        S.ents.push({ e: poly, z: z, idx: item.idx });

        /* 테두리 — 지면에 붙는 폴리라인(모바일에서도 또렷하게) */
        var line = v.entities.add({
          polyline: {
            positions: pos,
            clampToGround: true,
            width: mine ? 4 : 2,
            material: mine
              ? C.Color.fromCssColorString('#4EA0FF')
              : C.Color.fromCssColorString('#6BA6E8').withAlpha(0.85)
          }
        });
        S.entities.push(line);
        S.ents.push({ e: line, z: z, idx: item.idx });
      }

      /* 이름표 — 우리 구역은 늘, 주변은 가까운 몇 곳만 */
      if (mine || labels < LABEL_MAX) {
        var lab = z.lab && z.lab[0] != null ? z.lab : [z.la, z.ln];
        if (lab[0] != null && lab[1] != null) {
          if (!mine) labels++;
          var lb = v.entities.add({
            position: C.Cartesian3.fromDegrees(lab[1], lab[0]),
            label: {
              text: mine ? '서금사5구역' : shortName(z.n),
              font: mine ? '700 15px "Apple SD Gothic Neo","Malgun Gothic",sans-serif'
                : '600 12px "Apple SD Gothic Neo","Malgun Gothic",sans-serif',
              fillColor: mine ? C.Color.WHITE : C.Color.fromCssColorString('#0F295C'),
              showBackground: true,
              backgroundColor: mine
                ? C.Color.fromCssColorString('#0F295C').withAlpha(0.9)
                : C.Color.WHITE.withAlpha(0.82),
              backgroundPadding: new C.Cartesian2(mine ? 9 : 6, mine ? 6 : 4),
              verticalOrigin: C.VerticalOrigin.CENTER,
              horizontalOrigin: C.HorizontalOrigin.CENTER,
              heightReference: C.HeightReference.CLAMP_TO_GROUND,
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              scaleByDistance: new C.NearFarScalar(400, mine ? 1.15 : 1, 5000, mine ? 0.85 : 0.6),
              distanceDisplayCondition: new C.DistanceDisplayCondition(0, mine ? 12000 : 3600)
            }
          });
          S.entities.push(lb);
          S.ents.push({ e: lb, z: z, idx: item.idx });
        }
      }
    }
  }

  /* 우리 구역으로 시점 맞추기 */
  function flySite(duration) {
    var C = W.Cesium, v = S.viewer;
    if (!C || !v) return;
    try {
      v.camera.flyTo({
        destination: C.Cartesian3.fromDegrees(SITE.lon, SITE.lat, SITE.alt),
        orientation: {
          heading: C.Math.toRadians(HEADING),
          pitch: C.Math.toRadians(PITCH),
          roll: 0
        },
        duration: duration == null ? 1 : duration
      });
    } catch (e) {}
  }

  /* 구역 누르기 — 간단한 정보 카드 */
  function bindPick() {
    var C = W.Cesium, v = S.viewer;
    if (!C || !v || S.clickHandler) return;
    try {
      S.clickHandler = new C.ScreenSpaceEventHandler(v.scene.canvas);
      S.clickHandler.setInputAction(function (movement) {
        var picked = null;
        try { picked = v.scene.pick(movement.position); } catch (e) {}
        if (!picked || !picked.id) { hideInfo(); return; }
        var hit = null;
        for (var i = 0; i < S.ents.length; i++) { if (S.ents[i].e === picked.id) { hit = S.ents[i]; break; } }
        if (!hit) return;
        showInfo(hit.z, hit.idx);
      }, C.ScreenSpaceEventType.LEFT_CLICK);
    } catch (e) {}
  }

  function showInfo(z, idx) {
    if (!z) return;
    S.infoZone = z;
    S.infoIdx = idx;
    var t = $('um3dInfoT'), m = $('um3dInfoM'), el = $('um3dInfo');
    if (!t || !m || !el) return;
    t.textContent = z.n || '';
    var bits = [];
    if (z.g) bits.push(z.g);
    if (z.stl || z.st) bits.push(z.stl || z.st);
    if (z.hh) bits.push(num(String(z.hh).replace(/,/g, '')) + '세대');
    if (z.area) bits.push(areaTxt(z.area));
    m.textContent = bits.join(' · ');
    el.classList.add('is-on');
  }

  /* ── 6) 지도 화면을 닫으면 3D 도 함께 내린다 ──────────────────────────── */
  function watchCard() {
    var c = card();
    if (!c || c.__v404fs) return;
    c.__v404fs = 1;
    try {
      new MutationObserver(function () {
        if (S.on && !c.classList.contains('is-fs')) exit3d();
      }).observe(c, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
  }

  /* ── 7) 부팅 ─────────────────────────────────────────────────────────── */
  function boot() {
    if (!ensureUI()) { setTimeout(boot, 500); return; }
    watchCard();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 1200);
  setTimeout(boot, 3000);
  setTimeout(boot, 6000);
  setTimeout(boot, 11000);

  /* 바깥에서 상태를 볼 수 있게(검증·다른 모듈용) */
  W.SG5_VWORLD3D = {
    isOn: function () { return !!S.on; },
    isReady: function () { return !!S.ready; },
    apiLoaded: function () { return !!S.apiLoaded; },
    enter: enter3d,
    exit: exit3d,
    mine: function () { flySite(1.1); },
    src: API_SRC.replace(KEY, 'KEY'),
    zoneCount: function () { return pickZones().length; }
  };
})();
