/* ============================================================================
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
   · 엔진 페이로드: js/sg5-v311-sun3d.js (원본 _sun3d_v3/sample-sun3d-v3.html
     + gpu-v311.js, scripts/build_sun3d.py 로 생성)
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v311s3) return;
  window.__sg5v311s3 = 1;

  var D = document;
  var mount = D.getElementById('sun3dMount');
  if (!mount) return;

  var P = window.__SG5_SUN3D;
  if (!P) {
    mount.innerHTML = '<p class="s3-fail">3D 일조량 화면을 불러오지 못했습니다. 페이지를 새로고침해 주세요.</p>';
    return;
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
  card.innerHTML =
    '<div class="s3c-art" aria-hidden="true">'
    + '<svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMax slice">'
    +   '<defs>'
    +     '<linearGradient id="s3cSky" x1="0" y1="0" x2="0" y2="1">'
    +       '<stop offset="0" stop-color="#8fc0f2"/><stop offset="0.62" stop-color="#cfe4f8"/>'
    +       '<stop offset="1" stop-color="#eef4fb"/></linearGradient>'
    +     '<linearGradient id="s3cL" x1="0" y1="0" x2="1" y2="1">'
    +       '<stop offset="0" stop-color="#fbf7ee"/><stop offset="1" stop-color="#e6dfd0"/></linearGradient>'
    +     '<linearGradient id="s3cR" x1="0" y1="0" x2="1" y2="1">'
    +       '<stop offset="0" stop-color="#d8d1c2"/><stop offset="1" stop-color="#bdb6a8"/></linearGradient>'
    +   '</defs>'
    +   '<rect width="320" height="140" fill="url(#s3cSky)"/>'
    +   '<circle cx="264" cy="30" r="13" fill="#ffdf9c" opacity="0.95"/>'
    +   '<circle cx="264" cy="30" r="24" fill="#ffe9b8" opacity="0.32"/>'
    +   '<g opacity="0.55" fill="#ffffff">'
    +     '<rect x="24" y="86" width="26" height="40" rx="1"/>'
    +     '<rect x="58" y="70" width="22" height="56" rx="1"/>'
    +     '<rect x="250" y="78" width="24" height="48" rx="1"/>'
    +     '<rect x="282" y="92" width="20" height="34" rx="1"/>'
    +   '</g>'
    +   '<g>'
    +     '<ellipse cx="134" cy="118" rx="46" ry="6" fill="#8fa48a" opacity="0.22"/>'
    +     '<path d="M104 54l30-17 30 17v54l-30 17-30-17z" fill="url(#s3cL)"/>'
    +     '<path d="M134 37l30 17v54l-30 17z" fill="url(#s3cR)"/>'
    +     '<path d="M104 54l30 17 30-17" fill="none" stroke="#cfc7b6" stroke-width="1"/>'
    +     '<g fill="#9db7cc" opacity="0.85">'
    +       '<rect x="112" y="62" width="5" height="6" rx="1"/><rect x="122" y="62" width="5" height="6" rx="1"/>'
    +       '<rect x="112" y="74" width="5" height="6" rx="1"/><rect x="122" y="74" width="5" height="6" rx="1"/>'
    +       '<rect x="112" y="86" width="5" height="6" rx="1"/><rect x="122" y="86" width="5" height="6" rx="1"/>'
    +       '<rect x="146" y="66" width="5" height="6" rx="1"/><rect x="156" y="72" width="5" height="6" rx="1"/>'
    +       '<rect x="146" y="80" width="5" height="6" rx="1"/><rect x="156" y="86" width="5" height="6" rx="1"/>'
    +     '</g>'
    +     '<g>'
    +       '<path d="M40 74l22-13 22 13v34l-22 13-22-13z" fill="#f4efe4"/>'
    +       '<path d="M62 61l22 13v34l-22 13z" fill="#cdc6b8"/>'
    +       '<path d="M40 74l22 13 22-13" fill="none" stroke="#d6cfc0" stroke-width="1"/>'
    +     '</g>'
    +     '<path d="M96 112l56-32" stroke="#c9b98f" stroke-width="1.4" stroke-dasharray="3 4" opacity="0.9"/>'
    +   '</g>'
    +   '<rect y="120" width="320" height="20" fill="#dfe7d9"/>'
    +   '<g fill="#b9d3b0" opacity="0.85">'
    +     '<circle cx="88" cy="126" r="5"/><circle cx="196" cy="128" r="4"/><circle cx="230" cy="124" r="5"/>'
    +     '<circle cx="30" cy="126" r="4"/><circle cx="286" cy="127" r="4"/>'
    +   '</g>'
    + '</svg>'
    + '<span class="s3c-tag">3D 단지투어</span>'
    + '</div>'
    + '<div class="s3c-body">'
    +   '<div class="s3c-stats">'
    +     '<span><b>31.3°</b><em>동지 남중고도</em></span>'
    +     '<span><b>9시간 47분</b><em>겨울 낮 길이</em></span>'
    +     '<span><b>26개동</b><em>5구역 전체</em></span>'
    +   '</div>'
    +   '<span class="s3c-cta">'
    +     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    +       '<path d="M12 3l2.1 5.4 5.4 2.1-5.4 2.1L12 18l-2.1-5.4L4.5 10.5l5.4-2.1z"/></svg>'
    +     '전체화면 3D로 바로 보기<i aria-hidden="true">›</i>'
    +   '</span>'
    + '</div>';
  mount.innerHTML = '';
  mount.appendChild(card);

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
      s.src = '/assets/three.min.js';
      s.async = true;
      s.onload = fire; s.onerror = fire;
      D.head.appendChild(s);
      setTimeout(fire, 3000);
    } catch (e) { fire(); }
  }
  /* 첫 화면이 준비된 뒤 조용할 때 받아 둔다 — 열 때 기다리지 않게 */
  function preload() { loadThree(function () {}); }
  if ('requestIdleCallback' in window) {
    var idle = function () { try { requestIdleCallback(preload, { timeout: 4000 }); } catch (e) { setTimeout(preload, 1800); } };
    if (D.readyState === 'complete') idle(); else window.addEventListener('load', idle, { once: true });
  } else {
    setTimeout(preload, 2200);
  }

  /* ══ 5) 엔진 만들기 / 없애기 ═════════════════════════════════════════ */
  var host = null, root = null, booted = false, booting = false;
  var makeTries = 0;

  function ensureHost() {
    if (host && booted) return true;
    if (booting) return false;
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

  /* 카드 — 누르거나 Enter/Space */
  card.addEventListener('click', function (e) { e.preventDefault(); open(); });
  card.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); open(); }
  });
  /* 다른 모듈(태그 카드 '일조' 등)에서도 열 수 있게 */
  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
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
.s3c{display:block;position:relative;margin-top:12px;border-radius:22px;overflow:hidden;
  background:#fff;box-shadow:0 1px 2px rgba(16,24,40,.06),0 14px 34px -18px rgba(16,24,40,.35);
  cursor:pointer;-webkit-tap-highlight-color:transparent;
  transition:transform .18s cubic-bezier(.32,.72,0,1),box-shadow .18s ease}
.s3c:active{transform:scale(.985);box-shadow:0 1px 2px rgba(16,24,40,.08),0 8px 20px -14px rgba(16,24,40,.4)}
:root[data-theme="dark"] .s3c{background:#1C1C1E;box-shadow:0 1px 2px rgba(0,0,0,.5),0 14px 34px -18px rgba(0,0,0,.8)}
.s3c-art{position:relative;height:132px;overflow:hidden}
.s3c-art svg{display:block;width:100%;height:100%}
.s3c-tag{position:absolute;left:12px;top:12px;display:inline-flex;align-items:center;gap:5px;
  font-size:10.5px;font-weight:900;letter-spacing:-.01em;color:#0B63C8;
  background:rgba(255,255,255,.86);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);
  padding:5px 10px;border-radius:999px;box-shadow:0 2px 8px rgba(16,24,40,.10)}
.s3c-tag::before{content:"";width:6px;height:6px;border-radius:50%;background:#0A84FF;
  box-shadow:0 0 0 3px rgba(10,132,255,.16)}
.s3c-body{padding:12px 14px 14px}
.s3c-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:11px}
.s3c-stats span{display:flex;flex-direction:column;gap:2px;min-width:0}
.s3c-stats b{font-size:14.5px;font-weight:900;letter-spacing:-.035em;color:#111318;
  font-variant-numeric:tabular-nums;line-height:1.1}
.s3c-stats em{font-style:normal;font-size:9.5px;font-weight:800;letter-spacing:-.01em;color:#8A909B;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
:root[data-theme="dark"] .s3c-stats b{color:#F2F4F7}
:root[data-theme="dark"] .s3c-stats em{color:#8C939E}
.s3c-cta{display:flex;align-items:center;justify-content:center;gap:7px;height:48px;border-radius:15px;
  background:linear-gradient(180deg,#2f8bff,#0a6ff0);color:#fff;font-size:14px;font-weight:900;
  letter-spacing:-.03em;box-shadow:0 6px 16px -6px rgba(10,132,255,.65),inset 0 1px 0 rgba(255,255,255,.28)}
.s3c-cta svg{width:16px;height:16px;opacity:.95}
.s3c-cta i{font-style:normal;font-weight:900;font-size:16px;margin-left:-2px;opacity:.9}
.s3c:active .s3c-cta{background:linear-gradient(180deg,#2a80ef,#0964d8)}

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
  .s3c-art{height:118px} .s3c-cta{font-size:13px} }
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
