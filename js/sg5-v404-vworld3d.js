/* ============================================================================
   v405.2 · 통합 지도 `3D` 모드 — 국토교통부 브이월드 WebGL 3D 지도 API 3.0
   ────────────────────────────────────────────────────────────────────────────
   v405.2 에서 바꾼 것 — [NO_VW] 의 진짜 원인 수정 (혼합 콘텐츠)
     · domain 파라미터를 스킴 없이 호스트만 넘기면 브이월드 초기화 스크립트가
       `isUserDomain.indexOf('https:') < 0` 으로 판단해 하위 엔진 스크립트를 http:// 로
       document.write 한다. https 화면에서 그 요청은 혼합 콘텐츠로 차단되고,
       초기화 스크립트 자체는 200 으로 응답하므로 화면에는 [NO_VW] 만 떴다.
     · → domain 을 `https://호스트` 로 넘기고(vworld-3d.html 정적 <script> · 이 파일 API_SRC),
       실패 시 iframe 이 엔진 alert 원문·http/https 혼재 여부를 부모 카드로 넘긴다.
   ────────────────────────────────────────────────────────────────────────────
   무엇을 하나
     · 통합 지도(.um-card) 머리줄에 `3D` / `2D` 토글 버튼 하나를 붙인다.
     · 처음 `3D` 를 누른 순간에만 `#um3dWrap` 안에 정적 페이지
       <iframe id="um3dFrame" src="/vworld-3d.html?v=4052"> 를 만들어 3D 지도를 띄운다.
       첫 화면·기본 2D 상태에서는 iframe·브이월드 요청 0건.
     · 3D 위에 서금사5구역(강조)과 주변 정비구역 경계·이름표를 올린다.
       (자료: window.SG5_BUSAN_ZONES — 2D 지도와 같은 데이터. 그리기는 iframe 안에서 한다)
     · `2D` 를 누르면 곧바로 Leaflet 2D 로 돌아온다. iframe 과 3D 엔진은 그대로 두고
       렌더 루프만 멈춰 두었다가 다시 누르면 그 자리에서 재개한다(재다운로드 없음).

   v404.2 에서 바꾼 것 — 브이월드 스크립트 정적 동기 로드
     · 브이월드 webglMapInit.js.do 는 내부에서 document.write() 로 Cesium 및 하위
       스크립트를 동기 로드한다. 예전(v404)처럼 document.createElement('script') +
       sc.async=true 로 동적으로 넣으면 document.write() 가 무시되어 window.vw 가
       생기지 않았다("3D 지도를 열지 못했어요 — 스크립트를 받지 못했습니다").
     · 그래서 /vworld-3d.html 의 <head> 에 공식 가이드 그대로 정적 동기 <script> 로
       넣고, 이 파일은 그 iframe 을 지연 생성·메시지로 제어만 한다.
     · 실패 원인(스크립트 네트워크 차단 / window.vw 미정의 / vw.Map 초기화 오류 /
       ws3dInitCallBack 타임아웃 / viewer 없음 / 키·도메인 오류 메시지)을 구분해
       안내 카드에 그대로 보여 준다.

   지키는 것
     · 기존 2D 통합 지도(v400 레이어 버튼 · v403.1 이름표)·`사업` 탭 3D 일조량
       (js/sg5-v320-sun3d-mount.js)은 건드리지 않는다. 이 파일은 덧붙이기만 한다.
     · 3D 를 켠 동안 2D 전용 조작(지도 레이어 · 정비구역 필터 · 줌)은 잠시 숨긴다.
       (2D 로 돌아오면 그대로 되살아난다)
     · 브이월드 3D 는 국내 회선에서만 응답한다. 막히거나 늦으면 안내하고 2D 로 되돌린다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v404vw3d) return;
  window.__sg5v404vw3d = 1;

  var D = document, W = window;

  /* ── 설정 ─────────────────────────────────────────────────────────────── */
  var KEY = '089FECCC-BA37-4300-BC3A-70A56F2FB44F';
  var DOMAIN = 'seogeumsa5-guide.vercel.app';
  /* v405.2 — domain 은 스킴 포함(`https://호스트`)으로 넘긴다.
     호스트만 넘기면 브이월드 초기화 스크립트가 하위 엔진 스크립트를 http:// 로 내리고,
     https 화면에서 혼합 콘텐츠로 차단되어 window.vw 가 생기지 않는다([NO_VW] 의 원인). */
  var DOMAIN_PARAM = 'https://' + DOMAIN;
  /* 안내·디버그용 표기 (실제 요청은 /vworld-3d.html 의 정적 <script> 가 보낸다) */
  var API_SRC = 'https://map.vworld.kr/js/webglMapInit.js.do?version=3.0'
    + '&apiKey=' + encodeURIComponent(KEY) + '&domain=' + encodeURIComponent(DOMAIN_PARAM);
  var FRAME_SRC = '/vworld-3d.html?v=4350';

  /* 서금사5구역 중심(2D 지도 데이터 SG5_BUSAN_ZONES 의 me 구역과 같은 값) */
  var SITE = { lon: 129.097048, lat: 35.216347 };
  var NEAR_KM = 1.6;    /* 주변 정비구역을 그릴 반경 */
  var NEAR_MAX = 12;    /* 모바일 WebGL 부하 상한 */
  var SCRIPT_TIMEOUT = 21000;   /* iframe 안 브이월드 스크립트 응답 대기 */
  var READY_TIMEOUT = 40000;    /* 엔진 준비(ws3dInitCallBack) 대기 — iframe 쪽 30초 + 여유 */

  var S = {
    on: false,          /* 3D 화면이 떠 있는가 */
    loading: false,
    hello: false,       /* iframe 페이지가 살아서 인사했는가 */
    frameLoaded: false,
    apiLoaded: false,   /* iframe 안에서 window.vw 를 확인했는가 */
    started: false,     /* vw.Map().start() 를 불렀다고 iframe 이 알려 왔는가 */
    ready: false,       /* ws3dInitCallBack 까지 왔는가 */
    failed: false,
    frameDirty: false,  /* 2D 로 돌아간 사이 실패 — 다음 3D 에서 iframe 새로 연다 */
    frame: null,
    stats: null,
    lastError: null,
    engineMsgs: [],
    lastStatus: [],
    infoZone: null,
    infoIdx: -1,
    loadTimer: 0,
    scriptTimer: 0,
    slowTimer: 0
  };

  function $(id) { return D.getElementById(id); }
  function stage() { return D.querySelector('.um-stage'); }
  function bar() { return D.querySelector('.um-card .um-bar'); }
  function card() { return D.querySelector('.um-card'); }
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
    + '.um3d-canvas>iframe{position:absolute; inset:0; width:100% !important; height:100% !important; border:0; display:block; background:#0B1220;}'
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
    + 'html:root[data-theme="dark"] .um3d-info-b button.is-main{background:#2F7BF0; border-color:#2F7BF0; color:#fff;}';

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
      /* 실패한 iframe 을 버리고 새 iframe 으로 처음부터 다시 연다 */
      resetFrame();
      S.lastError = null;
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

  /* 반경 안 정비구역 수 — 외부 노출용(그리기는 iframe 안에서 같은 규칙으로) */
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

  /* ── 4) iframe ↔ 부모 메시지 ──────────────────────────────────────────── */
  function post(msg) {
    var f = S.frame;
    if (!f || !f.contentWindow) return;
    var o = (W.location.origin && W.location.origin !== 'null') ? W.location.origin : '*';
    try { f.contentWindow.postMessage(msg, o); } catch (e) {}
  }
  function flySite(duration) {
    /* `우리 구역` 버튼 → iframe 안 flySite() */
    post({ type: 'sg5vw:fly', duration: duration });
  }

  function ensureFrame() {
    if (S.frame && S.frame.parentNode) return S.frame;
    var host = $('um3dVmap');
    if (!host) return null;
    var f = D.createElement('iframe');
    f.id = 'um3dFrame';
    f.className = 'um3d-frame';
    f.title = '브이월드 3D 지도';
    f.setAttribute('allow', 'fullscreen');
    f.setAttribute('aria-label', '브이월드 3D 지도');
    f.addEventListener('load', function () {
      if (S.frame !== f) return;
      S.frameLoaded = true;
      /* iframe 페이지가 살아 있으면 <head> 인라인 스크립트가 즉시 hello 를 보낸다.
         load 뒤에도 hello 가 없으면 /vworld-3d.html 자체를 받지 못한 것이다. */
      setTimeout(function () {
        if (S.frame === f && !S.hello && S.loading && S.on) {
          fail3d('3D 지도 페이지(/vworld-3d.html)를 불러오지 못했습니다.', 'FRAME_LOAD');
        }
      }, 1500);
    });
    f.src = FRAME_SRC;
    host.appendChild(f);
    S.frame = f;
    S.hello = false;
    S.frameLoaded = false;
    S.engineMsgs = [];
    return f;
  }

  function resetFrame() {
    clearTimeout(S.loadTimer); clearTimeout(S.slowTimer); clearTimeout(S.scriptTimer);
    if (S.frame) {
      try { S.frame.remove(); } catch (e) {
        try { if (S.frame.parentNode) S.frame.parentNode.removeChild(S.frame); } catch (e2) {}
      }
    }
    S.frame = null;
    S.hello = false; S.frameLoaded = false;
    S.apiLoaded = false; S.started = false; S.ready = false;
    S.loading = false; S.failed = false; S.frameDirty = false;
    S.stats = null;
    S.engineMsgs = [];
    var host = $('um3dVmap'); if (host) host.innerHTML = '';
  }

  function fail3d(msg, code) {
    if (S.ready) return;
    clearTimeout(S.loadTimer); clearTimeout(S.slowTimer); clearTimeout(S.scriptTimer);
    S.failed = true;
    S.loading = false;
    var full = msg || '브이월드 3D 지도가 응답하지 않습니다. 잠시 뒤 다시 시도해 주세요.';
    /* 엔진이 console.error / window.onerror 로 남긴 키·도메인 오류 문구를 함께 보여 준다 */
    var em = S.engineMsgs.length ? S.engineMsgs[S.engineMsgs.length - 1] : '';
    if (em && full.indexOf(em) < 0) full += ' · 엔진: ' + em.slice(0, 110);
    if (code) full += ' [' + code + ']';
    S.lastError = { code: code || '', message: full };
    S.frameDirty = true;   /* 실패한 iframe 은 다음 3D 진입 때 새 iframe 으로 다시 연다 */
    if (!S.on) return;     /* 2D 로 돌아간 사이 실패 → 안내 카드는 띄우지 않는다 */
    setBtn(S.on ? 'on' : 'off');
    showLoad('3D 지도를 열지 못했어요', full, true);
  }

  function onChildMessage(e) {
    if (!S.frame || e.source !== S.frame.contentWindow) return;
    if (e.origin && e.origin !== 'null' && W.location.origin && W.location.origin !== 'null'
        && e.origin !== W.location.origin) return;
    var d = e.data;
    if (!d || typeof d !== 'object' || d.source !== 'sg5-vworld3d-iframe') return;
    var t = d.type;
    S.lastStatus.push({ t: Date.now(), type: t, code: d.code || '' });
    if (S.lastStatus.length > 40) S.lastStatus.shift();

    if (t === 'hello') { S.hello = true; return; }

    if (t === 'script-ok') {
      S.apiLoaded = true;
      clearTimeout(S.scriptTimer);
      if (S.loading && S.on) showLoad('3D 지도를 준비하는 중…', '브이월드 3D 엔진이 화면을 만들고 있습니다.', false);
      return;
    }
    if (t === 'init-start') { S.started = true; return; }
    if (t === 'init-callback') { return; }

    if (t === 'runtime-error' || t === 'console-error' || t === 'vw-alert') {
      var em = String(d.detail || '').slice(0, 160);
      if (em && S.engineMsgs.indexOf(em) < 0) {
        S.engineMsgs.push(em);
        if (S.engineMsgs.length > 6) S.engineMsgs.shift();
      }
      /* v405.2 — 브이월드 엔진 alert 원문은 안내 카드에 그대로 붙는다(엔진: …) */
      return;
    }

    if (t === 'script-error') {
      fail3d('브이월드 3D 지도 스크립트를 받지 못했습니다. 네트워크·국내 회선 여부를 확인해 주세요.', 'SCRIPT_NETWORK');
      return;
    }
    if (t === 'no-vw') {
      var engInfo = (d.info && d.info.engine) || null;
      if (d.code === 'SCRIPT_NETWORK') {
        fail3d('브이월드 3D 지도 스크립트를 받지 못했습니다. 네트워크·국내 회선 여부를 확인해 주세요.', 'SCRIPT_NETWORK');
      } else if (d.code === 'MIXED_CONTENT' || (engInfo && engInfo.mixed)) {
        fail3d('브이월드 3D 엔진 스크립트가 http:// 주소로 내려와 https 화면에서 차단됐습니다. (혼합 콘텐츠)', 'MIXED_CONTENT');
        if (d.detail && S.lastError) S.lastError.detail = String(d.detail).slice(0, 200);
      } else {
        var hostNote = '';
        if (d.info && d.info.domainOk === false) {
          hostNote = ' (현재 호스트 ' + d.info.host + ' ≠ domain ' + d.info.domainParam + ')';
        }
        fail3d('브이월드 스크립트는 받았지만 3D 모듈(window.vw)이 만들어지지 않았습니다. 인증키·도메인 권한을 확인해 주세요.' + hostNote, 'NO_VW');
        if (d.detail && S.lastError) S.lastError.detail = String(d.detail).slice(0, 200);
      }
      return;
    }
    if (t === 'error') {
      var code = d.code || 'ENGINE_ERROR';
      var msg;
      if (code === 'INIT_TIMEOUT') msg = '브이월드 3D 엔진이 30초 안에 준비되지 않았습니다. (ws3dInitCallBack 시간 초과)';
      else if (code === 'INIT_ERROR') msg = '3D 지도 초기화 중 오류가 났습니다. ' + String(d.detail || '').slice(0, 100);
      else if (code === 'NO_VIEWER') msg = '브이월드 3D 화면(viewer)을 받지 못했습니다.';
      else msg = String(d.detail || '브이월드 3D 엔진 오류');
      fail3d(msg, code);
      return;
    }
    if (t === 'ready') {
      clearTimeout(S.slowTimer); clearTimeout(S.loadTimer); clearTimeout(S.scriptTimer);
      if (S.ready) return;
      S.ready = true; S.loading = false; S.failed = false; S.apiLoaded = true;
      S.stats = d.stats || null;
      if (!S.on) { post({ type: 'sg5vw:pause' }); return; }
      hideLoad(); setBtn('on'); tip();
      return;
    }
    if (t === 'pick') {
      var idx = Number(d.idx);
      var list = W.SG5_BUSAN_ZONES || [];
      if (isFinite(idx) && idx >= 0 && list[idx]) showInfo(list[idx], idx);
      else hideInfo();
      return;
    }
    if (t === 'stats') { S.stats = d.stats || null; return; }
  }

  /* ── 5) 3D 켜기 / 끄기 ────────────────────────────────────────────────── */
  function enter3d() {
    if (!ensureUI()) { setTimeout(enter3d, 400); return; }
    S.on = true;
    document.documentElement.classList.add('sg5-um3d');
    var wrap = $('um3dWrap');
    wrap.classList.add('is-on');
    wrap.setAttribute('aria-hidden', 'false');

    if (S.ready) {                     /* 두 번째부터는 받은 그대로 재개 */
      S.failed = false;
      hideLoad();
      setBtn('on');
      post({ type: 'sg5vw:resume' });
      return;
    }
    if (S.frameDirty) { resetFrame(); }
    setBtn('load');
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
    post({ type: 'sg5vw:pause' });     /* iframe 은 그대로 두고 렌더 루프만 멈춘다 */
    /* 2D 지도는 크기를 다시 재어 준다(3D 동안 흔들린 경우 대비) */
    try {
      var m = W.SG5_RG && W.SG5_RG.map;
      if (m && m.invalidateSize) setTimeout(function () { try { m.invalidateSize(); } catch (e) {} }, 40);
    } catch (e) {}
  }

  function loadAndStart() {
    if (!S.on) return;
    if (S.loading) return;
    if (!ensureUI()) { setTimeout(loadAndStart, 300); return; }
    S.loading = true;
    S.failed = false;
    S.lastError = null;
    S.engineMsgs = [];
    setBtn('load');
    showLoad('브이월드 3D 지도를 불러오는 중…', '처음 한 번만 내려받습니다. 2D 지도는 그대로 남아 있습니다.', false);

    clearTimeout(S.slowTimer);
    S.slowTimer = setTimeout(function () {
      if (!S.ready && S.loading) {
        showLoad('3D 엔진을 내려받는 중…', '3D 건물·지형 자료가 커서 조금 걸립니다.', false);
      }
    }, 7000);

    var fresh = false;
    if (!S.frame || !S.frame.parentNode) {
      if (!ensureFrame()) { fail3d('3D 지도 화면을 만들지 못했습니다.', 'NO_HOST'); return; }
      fresh = true;
    }

    clearTimeout(S.scriptTimer);
    if (!S.apiLoaded) {
      S.scriptTimer = setTimeout(function () {
        if (!S.apiLoaded && S.loading && S.frame) {
          fail3d('브이월드 3D 지도 스크립트 응답이 21초 동안 없었습니다. 네트워크 차단·국내 회선 여부를 확인해 주세요.', 'SCRIPT_TIMEOUT');
        }
      }, SCRIPT_TIMEOUT);
    }
    clearTimeout(S.loadTimer);
    S.loadTimer = setTimeout(function () {
      if (!S.ready && S.loading) {
        fail3d('브이월드 3D 엔진이 40초 안에 준비되지 않았습니다. 잠시 뒤 다시 시도해 주세요.', 'READY_TIMEOUT');
      }
    }, READY_TIMEOUT);

    if (!fresh) post({ type: 'sg5vw:resume' });   /* 준비 중 2D 로 갔다가 돌아온 경우 */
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
  W.addEventListener('message', onChildMessage);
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
    frameSrc: FRAME_SRC,
    zoneCount: function () { return pickZones().length; },
    frame: function () { return S.frame; },
    stats: function () { return S.stats; },
    status: function () {
      return {
        on: !!S.on, loading: !!S.loading, ready: !!S.ready, apiLoaded: !!S.apiLoaded,
        hello: !!S.hello, failed: !!S.failed, frameLoaded: !!S.frameLoaded,
        lastError: S.lastError, engineMsgs: S.engineMsgs.slice(-4),
        lastStatus: S.lastStatus.slice(-10)
      };
    }
  };
})();
