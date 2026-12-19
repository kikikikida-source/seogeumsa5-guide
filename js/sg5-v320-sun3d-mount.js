/* ============================================================================
   v386 (2026-12-15) — 사용자 선택(3안)
     · 진입 카드 사진을 iOS 감성 통창 거실 겨울 햇살 컷
       (assets/sun3d-ios-hero-window.webp · 1440×648 · WebP 56KB)로 교체했다.
       PNG 원본 1.9MB → 56KB(-97%). 카드 아트 밴드(166px)에 맞춰 2.22:1 로 미리
       잘라 두어 object-fit:cover 로도 잘리는 느낌이 없고, 라이트/다크 모두 확인했다.
     · 새 사진은 밝은 실내 컷이라 다크 모드의 기존 감광(brightness .80·베일 .26/.44)에서
       회색으로 가라앉았다 → brightness .92 · 베일 .14/.04/.30 으로만 완만하게 낮췄다.
   ────────────────────────────────────────────────────────────────────────────
   v317 (2026-12-12) — 사용자 요청(캡처 지시)
     · 카드 일러스트를 직접 그린 SVG → iOS 감성 3D 단지 사진(assets/sun3d-ios-hero-window.webp).
     · 카드 위 '3D 단지투어' 배지와 아래 3칸 숫자(동지 남중고도·겨울 낮 길이·26개동)를 걷었다.
     · 노란 카톡 공유 버튼을 카드에서 섹션 머리(`일조 · 3D 체감`) 오른쪽 위로 옮기고,
       글자 없이 말풍선 아이콘만 남겼다(38~44px 터치 영역, aria-label="카카오톡 공유").
     · 시점·방 칩(.ctlbar)이 눌리지 않던 문제는 엔진 CSS(#cv z-index)에서 고쳤다(v317 엔진).
   ────────────────────────────────────────────────────────────────────────────
   v313 (2026-12-12) — 사용자 요청 #16366
     "디자인이 좀 더 세련되고 아이폰 ios 느낌이 가미된 푸근하면서도 세련되고 미려한
      느낌 … 그리고 작은 카톡공유 버튼 하나 있으면 좋겠어"
     · 진입 카드 아트를 다시 그렸다 — 골드빛 햇살 + 스카이블루 + 은은한 라벤더,
       입체 스카이라인·창문 반짝임·대각선 광선·유리 질감 배지.
     · 카드 우측 상단에 작은 카카오톡 공유 버튼(#FEE500) — 3D 일조량 바로가기
       (#sun3d)를 사이트 공유 경로(sg5ShareLinkVia → OS 공유 시트·카톡 인텐트)로 보낸다.
     · 카드를 눌러도 공유 버튼은 열리지 않는다(stopPropagation).
   ────────────────────────────────────────────────────────────────────────────
   v311 (2026-12-12) — 사용자 제보
     ① "3D는 전체화면 누르면 안 나타나는 경우가 많아 그냥 흰 바탕으로만 남아 있어.
         3D도 처음부터 전체화면으로 보이는 커다란 버튼이 있으면 좋겠어. 직방처럼"
     ② "가까이가 파랗게 선택됐는데 배율은 0.8×"     ③ "확대·축소 감도가 어색"
     ④ "사물의 디테일함이 떨어졌어"                 ⑤ 홈 복귀 시 #pane-home 빈 화면
   ────────────────────────────────────────────────────────────────────────────
   · 카드에는 WebGL 을 미리 띄우지 않는다. 카드는 직방 3D 단지투어처럼 '큰 진입
     카드' 하나이고, 누르면 처음부터 꽉 찬 전체화면 3D 가 한 번에 열린다.
   · 엔진은 처음 열 때 만든다(three.js 만 미리 받아 둔다). 닫으면 SUN3D.dispose() 로
     rAF·리스너·GPU 자원을 놓고 shadow host 를 DOM 에서 뗀다 — 카드에 남는 WebGL 0.
   · 그래서 '카드→전체화면 전환 중 캔버스 버퍼가 0 이 되어 흰 화면' 이라는 경로 자체가
     없어졌다(v293~v310 이 여러 겹의 재그리기로 막던 문제).
   · 엔진 페이로드: js/sg5-v313-sun3d.js (원본 _sun3d_v3/sample-sun3d-v3.html
     + gpu-v313.js, scripts/build_sun3d.py 로 생성)
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v313s3) return;
  window.__sg5v313s3 = 1;

  var D = document;
  var mount = D.getElementById('sun3dMount');
  if (!mount) return;

  /* ══ v356 — 페이로드(699KB)는 첫 화면에 필요 없다 ══════════════════════
     · 예전에는 <script src="js/sg5-v320-sun3d.js" defer> 로 처음부터 받아
       DCL·파싱 시간을 키웠다. 이제 카드/껍데기만 만들고,
       ⓐ 3D 를 누른 순간  ⓑ 첫 화면이 조용해진 뒤(유휴, 데이터 절약 모드 제외)
       두 경우에만 받는다. 받는 동안은 이미 있는 로딩 스피너가 그대로 보인다. */
  var PAYLOAD_SRC = 'js/sg5-v320-sun3d.js?v=405';
  var payloadReq = null;
  function loadPayload(cb) {
    if (window.__SG5_SUN3D) { try { cb(true); } catch (e) {} return; }
    if (payloadReq) { payloadReq.push(cb); return; }
    payloadReq = [cb];
    var done = false;
    function fire(ok) {
      if (done) return;
      done = true;
      var list = payloadReq || []; payloadReq = null;
      for (var i = 0; i < list.length; i++) { try { list[i](ok); } catch (e) {} }
    }
    try {
      var s = D.createElement('script');
      s.src = PAYLOAD_SRC;
      s.async = true;
      s.onload = function () { fire(!!window.__SG5_SUN3D); };
      s.onerror = function () { fire(false); };
      (D.head || D.documentElement).appendChild(s);
      setTimeout(function () { if (!window.__SG5_SUN3D) fire(false); }, 9000);
    } catch (e) { fire(false); }
  }

  var reduce = function () {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  };

  /* ══ 1) 진입 카드 (직방 3D 단지투어 스타일) ═════════════════════════════ */
  var card = D.createElement('div');
  card.className = 's3c';
  card.setAttribute('data-s3-open', '');
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');
  card.setAttribute('aria-label', '3D 일조량 단지투어 바로 보기 — 전체화면으로 열립니다');
  /* v317 — 카드: 생성해 둔 iOS 감성 3D 단지 사진 한 장 + '전체화면 3D로 바로 보기'.
     배지·3칸 숫자는 사용자 요청으로 걷었다(공유는 섹션 머리로 이동). */
  card.innerHTML =
    '<div class="s3c-art">'
    + '<img class="s3c-hero" src="assets/sun3d-ios-hero-window.webp" alt="" loading="lazy" decoding="async">'
    + '<span class="s3c-art-veil" aria-hidden="true"></span>'
    + '</div>'
    + '<div class="s3c-body">'
    +   '<span class="s3c-cta">'
    +     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    +       '<path d="M12 3l2.1 5.4 5.4 2.1-5.4 2.1L12 18l-2.1-5.4L4.5 10.5l5.4-2.1z"/></svg>'
    +     '전체화면 3D로 바로 보기<i aria-hidden="true">›</i>'
    +   '</span>'
    + '</div>'
    + '<span class="s3c-toast" role="status" aria-live="polite"></span>';
  mount.innerHTML = '';
  mount.appendChild(card);

  /* ══ 카톡 공유 (v313 · #16366) ══════════════════════════════════════
     3D 일조량 바로가기(#sun3d)를 사이트 공유 경로로 보낸다.
     · sg5ShareLinkVia: 안드로이드는 카톡 인텐트, 그 밖에는 OS 공유 시트
     · 공유를 못 하는 환경이면 주소를 복사하고 카드 안에 한 줄 알린다 */
  function s3cToast(msg) {
    var t = card.querySelector('.s3c-toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(s3cToast._t);
    s3cToast._t = setTimeout(function () { t.classList.remove('is-on'); }, 1700);
  }
  function shareSun3d() {
    var url = (typeof window.sg5LiveBase === 'function' ? window.sg5LiveBase() : 'https://kikikikida-source.github.io/seogeumsa5-guide/') + '#sun3d';
    var text = '서금사5구역 3D 일조량 체감 — 우리 동·층에 겨울 햇빛이 몇 시간 들어올까';
    var done = function (r) {
      if (r === 'shared') s3cToast('카카오톡으로 보냈어요');
      else if (r === 'intent') s3cToast('카카오톡 공유 창을 엽니다');
      else {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(function () { s3cToast('주소를 복사했어요'); },
              function () { s3cToast(url); });
          } else { s3cToast(url); }
        } catch (e) { s3cToast(url); }
      }
    };
    try {
      if (typeof window.sg5ShareLinkVia === 'function') {
        window.sg5ShareLinkVia(url, text, '3D 일조량 체감').then(done, function () { done('copy'); });
        return;
      }
      if (navigator.share) { navigator.share({ title: '3D 일조량 체감', text: text, url: url }).then(function () { done('shared'); }, function () {}); return; }
      done('copy');
    } catch (e) { done('copy'); }
  }

  /* ══ 2) 전체화면 껍데기 ═══════════════════════════════════════════════ */
  var ov = D.createElement('div');
  ov.className = 's3-overlay';
  ov.id = 'sun3dOverlay';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-label', '3D 일조량 단지투어');
  ov.innerHTML = '<div class="s3-ov-bar">'
    + '<b id="sun3dFsTitle">3D 일조량 체감</b>'
    + '<span class="s3-ov-hint">동 배지를 눌러 세대까지</span>'
    + '<button type="button" class="s3-ov-more" data-s3-sheet aria-label="동·층·일조 자세히 열기">동·층</button>'
    + '<button type="button" class="s3-ov-help" data-s3-guide aria-label="사용법 보기">?</button>'
    + '<button type="button" class="s3-ov-x" data-s3-close aria-label="닫기">'
    + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'
    + '</div><div class="s3-ov-body"></div>'
    + '<div class="s3-ov-load" id="sun3dLoad"><div class="s3-ld-spin"></div>'
    + '<b>3D 단지를 세우고 있어요</b><em>26개동 · 주변 4,200동</em></div>';
  D.body.appendChild(ov);
  var ovBody = ov.querySelector('.s3-ov-body');
  var loadEl = ov.querySelector('#sun3dLoad');

  /* ══ 3) 제스처 가이드 (첫 1회) ══════════════════════════════════════ */
  var GUIDE_KEY = 'sg5_sun3d_guide_v266';
  var guideOn = false, guideIdx = 0, guideSeen = false;
  try { guideSeen = localStorage.getItem(GUIDE_KEY) === '1'; } catch (e) {}
  var GS = [
    { t: '한 손가락으로 돌리기',
      s: '단지를 잡고 끌면 위에서 빌 돌려 볼 수 있어요. 위아래로 끌면 더 높이/낮게 볼 수 있습니다.',
      art: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M30 76c-8-8-13-19-13-31a43 43 0 0 1 11-28"/><path d="M20 44l3-14 14 3"/><path d="M90 70c7 9 11 20 11 31a43 43 0 0 1-11 26" opacity=".45"/><rect x="47" y="42" width="26" height="42" rx="3"/><path d="M47 54h26M47 66h26M47 78h26" opacity=".6"/><path d="M60 30v-8"/><circle cx="60" cy="20" r="3.4"/></svg>' },
    { t: '두 손가락으로 확대·이동',
      s: '벌리면 확대, 오므리면 축소. 두 손가락으로 밀면 화면이 움직여요.',
      art: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M44 44L24 24M24 40V24h16"/><path d="M76 76l20 20M100 80v20H80"/><circle cx="50" cy="50" r="4"/><circle cx="70" cy="70" r="4"/><path d="M76 44l20-20M96 40V24H80" opacity=".45"/><path d="M44 76L24 96M24 80v16h16" opacity=".45"/></svg>' },
    { t: '동 배지를 눌러 세대 진입',
      s: '동 배지를 한 번 누르면 그 동이 선택되고, 한 번 더 누르면 창가(세대)로 들어가요.',
      art: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><rect x="26" y="34" width="68" height="26" rx="13"/><text x="60" y="52" font-size="13" font-weight="800" text-anchor="middle" fill="currentColor" stroke="none" font-family="-apple-system,system-ui,sans-serif">104동</text><path d="M60 66v10"/><path d="M52 84c0-4.4 3.6-8 8-8s8 3.6 8 8-3.6 8-8 8-8-3.6-8-8Z"/><path d="M60 92v8"/><path d="M50 100h20" opacity=".55"/></svg>' }
  ];
  var guide = D.createElement('div');
  guide.className = 's3-guide';
  guide.setAttribute('aria-hidden', 'true');
  guide.innerHTML = '<div class="s3-g-wrap"><div class="s3-g-art" id="sun3dGArt"></div>'
    + '<b id="sun3dGTitle"></b><p id="sun3dGSub"></p><div class="s3-g-dots" id="sun3dGDots"></div>'
    + '<div class="s3-g-row"><button type="button" class="s3-g-skip" data-s3-gskip>건너뛰기</button>'
    + '<button type="button" class="s3-g-next" data-s3-gnext>다음</button></div></div>';
  ovBody.appendChild(guide);
  var gArt = guide.querySelector('#sun3dGArt'), gT = guide.querySelector('#sun3dGTitle'),
      gS = guide.querySelector('#sun3dGSub'), gDots = guide.querySelector('#sun3dGDots'),
      gNext = guide.querySelector('[data-s3-gnext]'), gSkip = guide.querySelector('[data-s3-gskip]');
  function gRender() {
    var it = GS[guideIdx];
    gArt.innerHTML = it.art; gT.textContent = it.t; gS.textContent = it.s;
    var h = '';
    for (var i = 0; i < GS.length; i++) h += '<i' + (i === guideIdx ? ' class="on"' : '') + '></i>';
    gDots.innerHTML = h;
    gNext.textContent = guideIdx === GS.length - 1 ? '시작하기' : '다음';
    gSkip.style.visibility = guideIdx === GS.length - 1 ? 'hidden' : 'visible';
  }
  function showGuide(force) {
    if (!force && guideSeen) return;
    guideIdx = 0; gRender(); guideOn = true;
    guide.classList.add('is-on'); guide.setAttribute('aria-hidden', 'false');
  }
  function hideGuide(remember) {
    guideOn = false; guide.classList.remove('is-on'); guide.setAttribute('aria-hidden', 'true');
    if (remember) { guideSeen = true; try { localStorage.setItem(GUIDE_KEY, '1'); } catch (e) {} }
  }
  guide.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    if (t.closest('[data-s3-gnext]')) {
      e.stopPropagation();
      if (guideIdx < GS.length - 1) { guideIdx++; gRender(); } else hideGuide(true);
      return;
    }
    if (t.closest('[data-s3-gskip]')) { e.stopPropagation(); hideGuide(true); return; }
    if (!t.closest('.s3-g-wrap')) hideGuide(true);
  });

  /* ══ 4) three.js 미리 받기 (장면은 만들지 않는다) ═════════════════════ */
  var threeReq = null;
  function loadThree(cb) {
    if (window.THREE) { cb(); return; }
    if (threeReq) { threeReq.push(cb); return; }
    threeReq = [cb];
    var done = false;
    function fire() {
      if (done) return;
      done = true;
      var list = threeReq || []; threeReq = null;
      for (var i = 0; i < list.length; i++) { try { list[i](); } catch (e) {} }
    }
    try {
      var s = D.createElement('script');
      s.src = 'assets/three.min.js';
      s.async = true;
      s.onload = fire; s.onerror = fire;
      D.head.appendChild(s);
      setTimeout(fire, 3000);
    } catch (e) { fire(); }
  }
  /* 첫 화면에서는 받지 않는다(v401). 3D 카드가 화면에 들어오거나 손이 닿는 순간에만
     three.js → 페이로드 순서로 미리 받아 두어, 누를 때 기다리는 시간을 줄인다. */
  var W = window;
  function prefetch() {
    try {
      var c = navigator.connection || {};
      if (c.saveData) return;
      if (c.effectiveType && /(^|-)2g$/.test(c.effectiveType)) return;
    } catch (e) {}
    loadThree(function () { loadPayload(function () {}); });
  }
  window.sg5Sun3dPrefetch = prefetch;

  /* ① 3D 카드가 보이면 ② 누르기 직전(pointerdown·touchstart·keydown) */
  (function () {
    var armed = 0;
    function once() { if (armed) return; armed = 1; try { prefetch(); } catch (e) {} }
    if ('IntersectionObserver' in W) {
      try {
        var io = new IntersectionObserver(function (ents) {
          for (var i = 0; i < ents.length; i++) { if (ents[i].isIntersecting) { try { io.disconnect(); } catch (e) {} once(); return; } }
        }, { rootMargin: '220px 0px' });
        io.observe(mount);
      } catch (e) {}
    }
    ['pointerdown', 'touchstart', 'keydown', 'mouseenter'].forEach(function (ev) {
      D.addEventListener(ev, function (e) {
        var t = e.target;
        if (t && t.closest && t.closest('[data-s3-open], #sun3dMount, #sun3d')) once();
      }, { passive: true, capture: true });
    });
    /* 3D 사용 기록이 있는 사람은 그 섹션이 보이면 바로 받는다(위 관측기가 처리) */
  })();

  /* ══ 5) 엔진 만들기 / 없애기 ═════════════════════════════════════════ */
  var host = null, root = null, booted = false, booting = false;
  var makeTries = 0;

  function ensureHost() {
    if (host && booted) return true;
    if (booting) return false;
    var P = window.__SG5_SUN3D;
    if (!P) return false;
    booting = true;
    host = D.createElement('div');
    host.id = 'sun3dHost';
    host.className = 's3-host s3-fs';
    host.setAttribute('data-theme', D.documentElement.getAttribute('data-theme') || 'light');
    root = null;
    try { root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : null; } catch (e) { root = null; }
    if (!root) { booting = false; fail('이 브라우저에서는 3D 일조량을 표시할 수 없습니다.'); return false; }
    var st = D.createElement('style');
    st.textContent = P.css;
    root.appendChild(st);
    var wrap = D.createElement('div');
    wrap.className = 'wrap';
    wrap.innerHTML = P.html;
    root.appendChild(wrap);
    ovBody.appendChild(host);
    syncTheme();
    var myGen = gen;                 /* 여는 사이 닫히면(three.js 대기 중) 결과를 버린다 */
    loadThree(function () {
      if (myGen !== gen) { booting = false; return; }
      var t0 = performance.now();
      try {
        P.run(root);
        booted = true;
      } catch (e) {
        booting = false;
        if (myGen !== gen) return;
        fail('3D 화면을 여는 중 문제가 생겼습니다. 다시 시도해 주세요.');
        try { console.warn('sun3d', e); } catch (e2) {}
        return;
      }
      booting = false;
      window.__sg5s3bootMs = Math.round(performance.now() - t0);
      if (myGen !== gen) {            /* 그 사이 닫혔다 — 만든 엔진을 그 자리에서 놓는다 */
        try { window.SUN3D && window.SUN3D.dispose && window.SUN3D.dispose(); } catch (e3) {}
        try { delete window.SUN3D; } catch (e4) {}
        try { if (host && host.parentNode) host.parentNode.removeChild(host); } catch (e5) {}
        host = null; root = null; booted = false;
        return;
      }
      afterBoot();
    });
    return false;
  }

  function fail(msg) {
    loadEl.innerHTML = '<b class="s3-ld-fail">' + msg + '</b>';
    loadEl.classList.add('is-fail');
  }

  function afterBoot() {
    syncTheme();
    /* 첫 프레임을 확실히: 크기 → 구도 → 그리기를 몇 번 보장한다 */
    [0, 60, 150, 300, 600].forEach(function (ms) {
      setTimeout(function () {
        if (!isFs || !host) return;
        try { window.SUN3D && window.SUN3D.repaint && window.SUN3D.repaint(); } catch (e) {}
        try { window.SUN3D && window.SUN3D.syncDock && window.SUN3D.syncDock(); } catch (e) {}
      }, ms);
    });
    setTimeout(function () {
      if (!isFs) return;
      loadEl.classList.add('is-off');
      if (!guideSeen) setTimeout(function () { if (isFs && !guideOn) showGuide(false); }, 380);
    }, reduce() ? 60 : 260);
  }

  function destroyHost() {
    try { if (window.SUN3D && window.SUN3D.dispose) window.SUN3D.dispose(); } catch (e) {}
    try { delete window.SUN3D; } catch (e) { window.SUN3D = undefined; }
    try { if (host && host.parentNode) host.parentNode.removeChild(host); } catch (e) {}
    host = null; root = null; booted = false; booting = false;
  }

  function syncTheme() {
    if (!host) return;
    var t = D.documentElement.getAttribute('data-theme') || 'light';
    host.setAttribute('data-theme', t);
    try { window.SUN3D && window.SUN3D.setTheme && window.SUN3D.setTheme(t); } catch (e) {}
  }
  try {
    new MutationObserver(syncTheme).observe(D.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  } catch (e) {}

  /* ══ 6) 열기 / 닫기 ═════════════════════════════════════════════════ */
  var isFs = false, scroll0 = 0, bodyOverflow0 = '', gen = 0;

  function open() {
    if (isFs) return;
    isFs = true;
    var my = ++gen;
    scroll0 = window.pageYOffset || D.documentElement.scrollTop || 0;
    bodyOverflow0 = D.body.style.overflow;
    D.body.style.overflow = 'hidden';
    D.body.classList.add('s3-fs-lock');
    loadEl.classList.remove('is-off', 'is-fail');
    loadEl.innerHTML = '<div class="s3-ld-spin"></div><b>3D 단지를 세우고 있어요</b><em>26개동 · 주변 4,200동</em>';
    ov.classList.add('is-on');
    if (!reduce()) {
      ov.style.transition = 'none'; ov.style.opacity = '0';
      requestAnimationFrame(function () {
        if (my !== gen) return;
        ov.style.transition = 'opacity .22s ease'; ov.style.opacity = '1';
      });
    }
    var made = ensureHost();
    if (made && booted) { loadEl.classList.add('is-off'); setTimeout(afterBoot, 30); }
    /* v356 — 페이로드가 아직 없으면 여기서 받는다(스피너가 보이는 동안) */
    if (!window.__SG5_SUN3D) {
      loadPayload(function (ok) {
        if (my !== gen || !isFs) return;
        if (!ok) { fail('3D 화면을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.'); return; }
        ensureHost();
      });
    }
    /* 엔진이 준비됐는데 로딩이 남아 있으면 풀어 준다(안전망) */
    setTimeout(function () { if (isFs && window.SUN3D) loadEl.classList.add('is-off'); }, 2600);
  }

  function close() {
    if (!isFs) return;
    isFs = false;
    var my = ++gen;
    hideGuide(false);
    try { window.SUN3D && window.SUN3D.setSheet && window.SUN3D.setSheet(false); } catch (e) {}
    var finish = function () {
      if (my !== gen) return;
      ov.classList.remove('is-on');
      ov.style.transition = ''; ov.style.opacity = '';
      destroyHost();
      D.body.style.overflow = bodyOverflow0;
      D.body.classList.remove('s3-fs-lock');
      try { window.scrollTo(0, scroll0); } catch (e) {}
    };
    if (reduce()) { finish(); return; }
    ov.style.transition = 'opacity .18s ease';
    ov.style.opacity = '0';
    setTimeout(finish, 180);
  }

  /* v317 — 섹션 머리(`일조 · 3D 체감` 줄) 오른쪽 위의 노란 카톡 버튼.
     카드가 아니라 섹션(라이트 DOM)에 있으므로 여기서 한 번 묶는다. */
  var kbtns = D.querySelectorAll('#sun3d [data-s3-share]');
  for (var ki = 0; ki < kbtns.length; ki++) {
    (function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation(); shareSun3d();
      });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault(); e.stopPropagation(); shareSun3d();
        }
      });
    })(kbtns[ki]);
  }

  /* 카드 — 누르거나 Enter/Space */
  card.addEventListener('click', function (e) { e.preventDefault(); open(); });
  card.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); open(); }
  });
  /* 다른 모듈(태그 카드 '일조' 등)에서도 열 수 있게 */
  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-s3-share]')) return;      /* v313 — 공유 버튼은 카드를 열지 않는다 */
    if (t.closest('[data-s3-open]')) { e.preventDefault(); open(); return; }
    if (t.closest('[data-s3-close]')) { e.preventDefault(); close(); return; }
    if (t.closest('[data-s3-guide]')) {
      e.preventDefault(); e.stopPropagation();
      if (guideOn) hideGuide(true); else showGuide(true);
      return;
    }
    if (t.closest('[data-s3-sheet]')) {
      e.preventDefault(); e.stopPropagation();
      try { window.SUN3D && window.SUN3D.setSheet && window.SUN3D.setSheet(true); } catch (err) {}
    }
  }, true);

  D.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (guideOn) { hideGuide(true); return; }
    if (isFs) close();
  });

  /* 화면 크기·회전 — 엔진이 있을 때만 */
  function repaint() {
    if (!isFs || !window.SUN3D) return;
    try { window.SUN3D.repaint && window.SUN3D.repaint(); } catch (e) {}
  }
  window.addEventListener('resize', function () { repaint(); setTimeout(repaint, 240); });
  window.addEventListener('orientationchange', function () { setTimeout(repaint, 260); setTimeout(repaint, 720); });
  ['pageshow', 'focus'].forEach(function (ev) {
    window.addEventListener(ev, function () { setTimeout(repaint, 80); });
  });
  D.addEventListener('visibilitychange', function () {
    if (D.visibilityState !== 'visible') return;
    setTimeout(repaint, 120);
    setTimeout(repaint, 600);
  });

  window.sg5Sun3d = {
    open: open,
    close: close,
    isOpen: function () { return isFs; },
    booted: function () { return booted; },
    dispose: destroyHost
  };

  /* ══ 7) 스타일 ═══════════════════════════════════════════════════════ */
  var CSS = `
.s3-bar{display:flex;align-items:center;gap:8px;margin:0 0 2px;flex-wrap:wrap}
.s3-bar .s3-badge{font-size:10.5px;font-weight:800;color:#0A84FF;background:rgba(10,132,255,.1);
  padding:4px 9px;border-radius:999px;letter-spacing:-.01em}
:root[data-theme="dark"] .s3-bar .s3-badge{background:rgba(10,132,255,.18);color:#8EC2FF}
.s3-loading{font-size:12px;font-weight:700;color:#8A909B;padding:14px;text-align:center}
.s3c{display:block;position:relative;margin-top:12px;border-radius:24px;overflow:hidden;
  background:#fff;isolation:isolate;
  box-shadow:0 0 0 .5px rgba(16,24,40,.07),0 1px 2px rgba(16,24,40,.05),0 16px 34px -20px rgba(16,24,40,.34);
  cursor:pointer;-webkit-tap-highlight-color:transparent;
  transition:transform .22s cubic-bezier(.32,.72,0,1),box-shadow .22s ease}
.s3c:active{transform:scale(.986);box-shadow:0 0 0 .5px rgba(16,24,40,.08),0 1px 2px rgba(16,24,40,.06),0 8px 20px -14px rgba(16,24,40,.4)}
:root[data-theme="dark"] .s3c{background:#1C1C1E;box-shadow:0 0 0 .5px rgba(255,255,255,.07),0 1px 2px rgba(0,0,0,.5),0 16px 34px -20px rgba(0,0,0,.85)}
.s3c-art{position:relative;height:166px;overflow:hidden;background:#dce9f6}
.s3c-hero{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 44%}
/* v387 — 사진 위 하얀 베일 두 겹(.s3c-art-veil · .s3c-art::after)을 걷었다.
   사용자: "화면이 왜이리 뿌옇게 보이지?" — 3안 실내 컷이 안개 낀 것처럼 보였다.
   라이트 모드에서는 사진 원본의 명암·색감을 그대로 보여 준다. */
.s3c-art-veil{position:absolute;inset:0;pointer-events:none;background:none}
:root[data-theme="dark"] .s3c-hero{filter:brightness(.92) saturate(.98) contrast(1.02)}
/* 다크 모드의 야간 감광은 어둡지 않게 은은한 수준만 남긴다 */
:root[data-theme="dark"] .s3c-art-veil{background:linear-gradient(180deg,rgba(6,10,18,.10) 0%,rgba(6,10,18,.02) 40%,rgba(6,10,18,.22) 100%)}
/* v317 — 섹션 머리 오른쪽 위 카톡 공유(아이콘만) */
.s3-head-row{display:flex;align-items:center;justify-content:space-between;gap:10px}
.s3-head-share{flex:none;width:42px;height:42px;margin:-6px -2px -6px 0;border:0;border-radius:50%;
  background:#FEE500;color:#191600;display:grid;place-items:center;cursor:pointer;
  -webkit-tap-highlight-color:transparent;
  box-shadow:0 1px 2px rgba(16,24,40,.16),0 8px 18px -10px rgba(16,24,40,.42);
  transition:transform .16s ease,box-shadow .16s ease}
.s3-head-share:active{transform:scale(.93)}
.s3-head-share svg{width:22px;height:22px;display:block}
:root[data-theme="dark"] .s3-head-share{box-shadow:0 1px 2px rgba(0,0,0,.5),0 8px 18px -10px rgba(0,0,0,.8)}
.s3c-art::after{content:"";position:absolute;inset:0;pointer-events:none;background:none}
.s3c-art svg{display:block;width:100%;height:100%}
.s3c-tag{position:absolute;left:12px;top:12px;display:inline-flex;align-items:center;gap:5px;
  font-size:10.5px;font-weight:900;letter-spacing:-.015em;color:#124B8C;
  background:rgba(255,255,255,.7);-webkit-backdrop-filter:blur(10px) saturate(1.3);backdrop-filter:blur(10px) saturate(1.3);
  padding:5px 10px 5px 9px;border-radius:999px;
  box-shadow:0 1px 1px rgba(16,24,40,.06),0 3px 10px -4px rgba(16,24,40,.28),inset 0 0 0 .5px rgba(255,255,255,.7)}
.s3c-tag::before{content:"";width:6px;height:6px;border-radius:50%;background:#0A84FF;
  box-shadow:0 0 0 3px rgba(10,132,255,.16)}
:root[data-theme="dark"] .s3c-tag{color:#DCE9F8;background:rgba(28,32,40,.62);
  box-shadow:0 2px 10px -4px rgba(0,0,0,.7),inset 0 0 0 .5px rgba(255,255,255,.14)}
/* 카톡 공유 — 작고 또렷한 알약 (카카오 노랑) */
.s3c-kakao{position:absolute;right:11px;top:11px;z-index:3;display:inline-flex;align-items:center;gap:4px;
  height:28px;padding:0 10px 0 8px;border:0;border-radius:999px;background:#FEE500;color:#3C1E1E;
  font:900 10.5px/1 -apple-system,system-ui,"Apple SD Gothic Neo",sans-serif;letter-spacing:-.02em;
  cursor:pointer;-webkit-tap-highlight-color:transparent;
  box-shadow:0 1px 1px rgba(60,40,0,.14),0 4px 12px -6px rgba(60,40,0,.45),inset 0 0 0 .5px rgba(0,0,0,.06);
  transition:transform .16s cubic-bezier(.32,.72,0,1),filter .16s}
.s3c-kakao svg{width:13px;height:13px;color:#3C1E1E}
.s3c-kakao:active{transform:scale(.93);filter:brightness(.96)}
.s3c-body{padding:13px 14px 14px}
.s3c-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:12px}
.s3c-stats span{display:flex;flex-direction:column;gap:3px;min-width:0;position:relative}
.s3c-stats span+span{padding-left:10px}
.s3c-stats span+span::before{content:"";position:absolute;left:0;top:1px;bottom:1px;width:.5px;
  background:linear-gradient(180deg,rgba(60,60,67,0),rgba(60,60,67,.16),rgba(60,60,67,0))}
:root[data-theme="dark"] .s3c-stats span+span::before{background:linear-gradient(180deg,rgba(255,255,255,0),rgba(255,255,255,.18),rgba(255,255,255,0))}
.s3c-stats b{font-size:15px;font-weight:900;letter-spacing:-.04em;color:#111318;
  font-variant-numeric:tabular-nums;line-height:1.08}
.s3c-stats em{font-style:normal;font-size:9.5px;font-weight:800;letter-spacing:-.01em;color:#8A909B;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
:root[data-theme="dark"] .s3c-stats b{color:#F2F4F7}
:root[data-theme="dark"] .s3c-stats em{color:#8C939E}
.s3c-cta{display:flex;align-items:center;justify-content:center;gap:7px;height:50px;border-radius:16px;
  background:linear-gradient(180deg,#3E8EFF 0%,#0A6FF0 62%,#0A63D8 100%);color:#fff;
  font-size:14.5px;font-weight:900;letter-spacing:-.03em;
  box-shadow:0 1px 1px rgba(10,80,180,.2),0 8px 18px -8px rgba(10,110,240,.62),inset 0 1px 0 rgba(255,255,255,.32),inset 0 -1px 0 rgba(0,0,0,.08)}
.s3c-cta svg{width:16px;height:16px;opacity:.95}
.s3c-cta i{font-style:normal;font-weight:900;font-size:16px;margin-left:-2px;opacity:.9}
.s3c:active .s3c-cta{background:linear-gradient(180deg,#3481f0,#0961cf)}
/* 공유 결과 한 줄 */
.s3c-toast{position:absolute;left:50%;bottom:74px;transform:translate(-50%,6px);z-index:4;
  max-width:calc(100% - 32px);padding:7px 12px;border-radius:999px;
  font-size:11px;font-weight:800;letter-spacing:-.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  color:#fff;background:rgba(22,26,33,.86);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);
  opacity:0;pointer-events:none;transition:opacity .18s ease,transform .22s cubic-bezier(.32,.72,0,1)}
.s3c-toast.is-on{opacity:1;transform:translate(-50%,0)}

/* 전체화면 */
.s3-overlay{position:fixed;inset:0;z-index:2147483200;display:none;background:#EFEFF3;
  padding:calc(4px + env(safe-area-inset-top)) 8px calc(6px + env(safe-area-inset-bottom))}
:root[data-theme="dark"] .s3-overlay{background:#000}
.s3-overlay.is-on{display:flex;flex-direction:column;gap:4px}
.s3-ov-bar{display:flex;align-items:center;gap:8px;height:40px;flex:none;padding:0 4px 0 6px}
.s3-ov-bar b{font-size:14px;font-weight:800;letter-spacing:-.03em;flex:none}
.s3-ov-bar .s3-ov-hint{flex:1 1 auto;min-width:0;font-size:10px;font-weight:700;color:#8A909B;
  letter-spacing:-.01em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.s3-ov-bar .s3-ov-x{margin-left:auto;width:34px;height:34px;border-radius:50%;border:0;
  background:rgba(118,118,128,.14);color:inherit;display:grid;place-items:center;cursor:pointer;flex:none}
.s3-ov-bar .s3-ov-x svg{width:16px;height:16px}
.s3-ov-body{flex:1 1 auto;min-height:0;position:relative;overflow:hidden;border-radius:20px;
  background:#EFEFF3;touch-action:pan-y;overscroll-behavior:contain}
:root[data-theme="dark"] .s3-ov-body{background:#000}
.s3-ov-body .s3-host{margin:0;height:100%;border-radius:20px;overflow:hidden}
.s3-ov-bar .s3-ov-help{width:30px;height:30px;border-radius:50%;border:0;
  background:rgba(118,118,128,.14);color:inherit;font:800 13px/1 -apple-system,system-ui,sans-serif;
  display:grid;place-items:center;cursor:pointer;flex:none}
.s3-ov-bar .s3-ov-help:active{transform:scale(.94)}
.s3-ov-bar .s3-ov-more{flex:none;height:26px;padding:0 9px;border:.5px solid rgba(60,60,67,.16);
  border-radius:999px;background:rgba(118,118,128,.12);color:inherit;font:800 10.5px/1 -apple-system,system-ui,sans-serif;
  letter-spacing:-.02em;cursor:pointer;white-space:nowrap}
:root[data-theme="dark"] .s3-ov-bar .s3-ov-more{border-color:rgba(255,255,255,.16);background:rgba(255,255,255,.12)}
.s3-ov-bar .s3-ov-more:active{transform:scale(.95)}

/* 로딩 — 3D 단지를 세우는 동안 */
.s3-ov-load{position:absolute;inset:0;z-index:8;display:none;flex-direction:column;align-items:center;
  justify-content:center;gap:12px;border-radius:20px;background:rgba(239,239,243,.96);
  transition:opacity .26s ease}
:root[data-theme="dark"] .s3-ov-load{background:rgba(0,0,0,.94)}
.s3-overlay.is-on .s3-ov-load{display:flex}
.s3-ov-load.is-off{opacity:0;pointer-events:none;display:none}
.s3-ov-load b{font-size:14px;font-weight:800;letter-spacing:-.03em;color:inherit}
.s3-ov-load em{font-style:normal;font-size:11px;font-weight:700;color:#8A909B;letter-spacing:-.01em}
.s3-ld-spin{width:30px;height:30px;border-radius:50%;
  border:2.6px solid rgba(120,128,140,.22);border-top-color:#0A84FF;animation:s3spin .8s linear infinite}
@keyframes s3spin{to{transform:rotate(360deg)}}
.s3-ld-fail{color:#B23B3B;text-align:center;padding:0 24px;line-height:1.5}

/* v266 — 전체화면 첫 진입 제스처 가이드 */
.s3-guide{position:absolute;inset:0;z-index:9;display:none;align-items:center;justify-content:center;
  padding:22px;background:rgba(10,12,18,.62);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);
  opacity:0;transition:opacity .26s ease;border-radius:20px}
.s3-guide.is-on{display:flex;opacity:1}
.s3-g-wrap{width:100%;max-width:300px;text-align:center;color:#fff;
  transform:translateY(8px);transition:transform .32s cubic-bezier(.32,.72,0,1)}
.s3-guide.is-on .s3-g-wrap{transform:none}
.s3-g-art{width:88px;height:88px;margin:0 auto 14px;color:#fff;opacity:.95}
.s3-g-art svg{width:100%;height:100%}
.s3-g-wrap b{display:block;font-size:17px;font-weight:800;letter-spacing:-.03em}
.s3-g-wrap p{margin:7px 0 0;font-size:12px;line-height:1.5;color:rgba(255,255,255,.72);
  letter-spacing:-.01em;word-break:keep-all}
.s3-g-dots{display:flex;gap:6px;justify-content:center;margin:16px 0 15px}
.s3-g-dots i{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.30);transition:background .2s}
.s3-g-dots i.on{background:#fff}
.s3-g-row{display:flex;gap:8px}
.s3-g-row button{flex:1 1 0;border:0;border-radius:13px;padding:11px 0;font:inherit;font-size:13px;
  font-weight:800;letter-spacing:-.02em;cursor:pointer}
.s3-g-row button:active{transform:scale(.98)}
.s3-g-skip{background:rgba(255,255,255,.14);color:#fff}
.s3-g-next{background:#fff;color:#0B0B0F}
@media (max-width:360px){ .s3-g-art{width:72px;height:72px;margin-bottom:10px} .s3-g-wrap p{font-size:11.5px}
  .s3c-art{height:128px} .s3c-cta{font-size:13px;height:46px}
  .s3c-stats b{font-size:13.6px} .s3c-stats em{font-size:9px} .s3c-toast{bottom:68px} }
@media (prefers-reduced-motion: reduce){ .s3-guide,.s3-g-wrap,.s3c,.s3-overlay,.s3-ov-load{transition:none!important}
  .s3-ld-spin{animation:none} }
.s3-fail{font-size:12px;font-weight:700;color:#8A909B;padding:14px;text-align:center}
body.s3-fs-lock{overscroll-behavior:none}
@media (max-width:400px){
  .rv-pane.is-active .v250-nav{margin-left:0;margin-right:0}
}
`;
  var s2 = D.createElement('style');
  s2.id = 'sg5Sun3dCss';
  s2.textContent = CSS;
  D.head.appendChild(s2);
})();
