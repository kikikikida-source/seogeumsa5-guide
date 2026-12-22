/* ═══════════════════════════════════════════════════════════════════════════
   v352 · 화면 전환 안정화 — 브라우저 스냅샷(View Transition)으로 미는 전환
   ───────────────────────────────────────────────────────────────────────────
   [제보] 2026-12-13 사용자
     "사이트가 원활하게 쾌적한 환경을 갖추기 위해 필요한 것들을 전체적으로 점검해줘."
     "그리고 여전히 화면 전환이 우당탕탕하는 모습이 보여. 좀 안정적인 모습이 필요해"
   ───────────────────────────────────────────────────────────────────────────
   [원인 — 390×844 · CPU 4배 감속 · CDP 스크린캐스트/Profiler 실측(v351)]
     탭을 누른 뒤 data-rv-tab 이 바뀌기까지 470~830ms 가 걸리고, 그 사이 화면은
     '죽은 그림'이 된다. 원인은 두 가지다.
       ① v289 지연 마운트 — 떼어 둔 탭을 다시 붙일 때 9,000개 노드가 한 번에
          들어와 스타일·배치를 다시 계산한다. (?nolazy=1 실측: 탭 전환 52~143ms)
       ② 첫 방문 탭의 무거운 위젯 초기화(지도·차트·3D) — 0.7~1.4초
     v333 은 이 '멈춘 화면' 위에서 팬(pane) 전체를 transform 으로 밀었다. 그런데
     팬은 화면보다 몇 배 길어(수천 px) 합성 레이어 한 장이 수 MB — 폰 GPU 가
     프레임마다 다시 그리지 못해 밀기가 5~20fps 로 끊겼다. 그게 '우당탕'이다.
   ───────────────────────────────────────────────────────────────────────────
   [이 모듈이 하는 일]
     ① 전환을 '브라우저 스냅샷'으로 넘긴다 (View Transition API, Chrome 111+).
        브라우저가 이전 화면을 화면 크기(390×844) 그림 한 장으로 떠서, 새 화면을
        만드는 동안 그 그림을 그대로 보여 준다 → 만들기가 길어도 화면이 깨지거나
        반쯤 바뀐 채로 흔들리지 않는다.
     ② 그 그림 두 장(이전·새 화면)을 GPU 가 밀고 당긴다(320ms / 200ms). 넘기는
        동안 메인 스레드는 아무 일도 하지 않으므로 프레임이 떨어지지 않는다.
        · 앞으로: 새 화면이 오른쪽에서, 이전 화면은 왼쪽으로 24% 물러나며 어두워진다
        · 뒤로:   새 화면이 왼쪽에서, 이전 화면은 오른쪽으로 나간다
     ③ 헤더(#rvHeader)와 하단 탭바(.rv-tabbar)는 앱 크롬이라 제자리에 고정한다.
        (내용만 미끄러지고 탭바는 그대로 — 앱에서 탭을 옮길 때와 같은 모양)
     ④ 탭을 누르는 순간(pointerdown) 목적 화면을 미리 붙여 둔다 — 떼어 둔 탭을
        다시 붙이는 시간을 한 박자 앞당긴다(v289 SG5Lazy.mount).
     ⑤ 이 모듈이 켜지면 v333 의 '팬 밀기'는 이 전환에서만 쉰다(안쪽 화면의 push/pop
        은 그대로 — 기사·공지·설정 카드의 밀기는 v333 이 계속 맡는다).
     ⑥ View Transition 이 없는 브라우저에서는 아무것도 하지 않는다 — 지금 동작 그대로.
   [비상 스위치] ?nov352=1 — 이 모듈만 끄면 v351 그대로.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v352) return;
  window.__sg5v352 = 1;

  var W = window, D = document;
  function $(id) { return D.getElementById(id); }
  function now() { return (W.performance && performance.now) ? performance.now() : Date.now(); }
  function safe(n, fn) { try { return fn(); } catch (e) { if (W.console && console.warn) console.warn('[v352] ' + n, e && e.message); } }

  var REDUCED = false;
  try { REDUCED = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
  var OFF = false;
  try { OFF = /[?&]nov352=1/.test(location.search); } catch (e) {}
  var HAS_VT = typeof D.startViewTransition === 'function';
  if (OFF || REDUCED || !HAS_VT) { W.SG5V352 = { version: 'v352', on: false, why: OFF ? 'off' : (REDUCED ? 'reduced' : 'no-vt') }; return; }

  /* ── 0) 시간·곡선 ─────────────────────────────────────────────────────── */
  var T_FWD = 320, T_BACK = 260;
  var EASE = 'cubic-bezier(.32,.72,0,1)';        /* iOS push */
  var EASE_IN = 'cubic-bezier(.42,0,.94,.34)';   /* pop */
  var BEHIND = 24;                                /* 이전 화면이 물러나는 폭(%) */

  /* ── 1) 스타일 ────────────────────────────────────────────────────────── */
  var CSS = [
    /* 화면 전체(루트) 한 장만 민다 — 헤더·탭바를 따로 떠서 고정하면, 그 요소들에
       걸린 transform·백드롭 애니메이션 때문에 스냅샷 위치가 어긋나 바닥 탭바가
       두 겹으로 보이는 프레임이 생겼다(실측 캡처). 한 장을 통째로 미는 편이 깨끗하다. */
    '::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal;}',
    '@keyframes v352OutFwd{from{transform:translate3d(0,0,0);opacity:1;}to{transform:translate3d(-' + BEHIND + '%,0,0);opacity:.86;}}',
    '@keyframes v352InFwd{from{transform:translate3d(100%,0,0);}to{transform:translate3d(0,0,0);}}',
    '@keyframes v352OutBack{from{transform:translate3d(0,0,0);}to{transform:translate3d(100%,0,0);}}',
    '@keyframes v352InBack{from{transform:translate3d(-' + BEHIND + '%,0,0);opacity:.86;}to{transform:translate3d(0,0,0);opacity:1;}}',
    'html.v352-fwd::view-transition-old(root){animation:v352OutFwd ' + T_FWD + 'ms ' + EASE + ' both;}',
    'html.v352-fwd::view-transition-new(root){animation:v352InFwd ' + T_FWD + 'ms ' + EASE + ' both;}',
    'html.v352-back::view-transition-old(root){animation:v352OutBack ' + T_BACK + 'ms ' + EASE_IN + ' both;}',
    'html.v352-back::view-transition-new(root){animation:v352InBack ' + T_BACK + 'ms ' + EASE_IN + ' both;}',
    /* 전환 중에는 페이지 자신의 등장 모션(rvFade·v270PaneIn 등)을 끈다 —
       스냅샷 뒤에서 따로 움직이면 끝난 뒤 한 번 더 튄다 */
    'html.v352-vt .rv-pane.is-active{animation:none!important;}',
    'html.v352-vt .rv-subpane.is-active{animation:none!important;}'
  ].join('\n');

  function injectCss() {
    var el = $('sg5V352Css');
    if (!el) { el = D.createElement('style'); el.id = 'sg5V352Css'; (D.head || D.documentElement).appendChild(el); }
    if (el.getAttribute('data-v') !== 'v352') { el.textContent = CSS; el.setAttribute('data-v', 'v352'); }
  }
  safe('css', injectCss);

  /* ── 2) 방향 ──────────────────────────────────────────────────────────── */
  var ORDER = ['home', 'biz', 'market', 'docs', 'lounge'];
  function rank(t) { var i = ORDER.indexOf(t); return i < 0 ? 0 : i; }

  /* ── 3) 탭을 누르는 순간 목적 화면을 미리 붙인다 ────────────────────────
     v289 가 떼어 둔 탭은 다시 붙일 때 스타일·배치를 새로 계산한다(실측 300~500ms).
     누르는 순간(pointerdown) 붙여 두면 그 시간이 '누르고 있는 동안'으로 앞당겨진다. */
  var preMounted = '';
  D.addEventListener('pointerdown', function (e) {
    /* 누르는 순간 우리 래퍼가 가장 바깥인지 먼저 확인한다 — 다른 모듈이 늦게 우리 위에
       감싸 두면, 그 모듈의 후속 작업(유령·커버 계량 등)이 '이전 화면 스냅샷'보다 먼저
       돌아 스냅샷이 수백 ms 늦어진다(실측: ready 653ms vs 빈 전환 69ms). */
    if (!W.sg5PaneSwap || !W.sg5PaneSwap.__v352) safe('reguardTap', wrapSwap);
    var t = e.target;
    if (!t || !t.closest) return;
    var tab = '';
    var el = t.closest('.rv-tab[data-tab]');
    if (el) tab = el.getAttribute('data-tab');
    else {
      var go = t.closest('[data-go],[data-tab],[data-v200go]');
      if (go) {
        var sec = go.getAttribute('data-go') || go.getAttribute('data-v200go') || '';
        tab = SECTION_TAB_MAP[sec] || '';
      }
    }
    if (!tab || tab === (D.body.getAttribute('data-rv-tab') || '')) return;
    if (!D.getElementById('pane-' + tab)) return;
    if (!W.SG5Lazy || typeof W.SG5Lazy.mount !== 'function') return;
    var id = 'pane-' + tab;
    preMounted = id;
    safe('premount', function () { W.SG5Lazy.mount(id, 'v352-pre'); });
  }, { passive: true, capture: true });

  /* 섹션 → 탭 (index.html 의 SECTION_TAB 과 같은 표 — 미리 붙이기에만 쓴다) */
  var SECTION_TAB_MAP = {
    news: 'market', neighbor: 'market', daily: 'market', market: 'market', bigdata: 'market',
    busanRdev: 'market', asilNationalBox: 'market', busanPreSaleCal: 'market', zoneCompare: 'market',
    calc: 'biz', safetyMargin: 'biz', fundPlan: 'biz', facts: 'biz', progress: 'biz',
    delay: 'biz', design: 'biz', sun3d: 'biz', timeline: 'biz', scheduleCal: 'biz', remainFlow: 'biz',
    rightValueCalc: 'biz', taxDiagnosis: 'biz', moveLoanCalc: 'biz', loanDsrCalc: 'biz', taxCalc: 'biz',
    liquidationVsSale: 'biz', typeAssetCompare: 'biz', v200Lease: 'biz', v200Joint: 'biz',
    sg5LeaseTimeline: 'biz', sg5JointOwnerCalc: 'biz', sg5DdayCalendar: 'biz', sg5MoveCountdown: 'biz',
    sg5LeaseLog: 'biz', sg5SiteConditions: 'biz', sg5Succession: 'biz', sg5TenantComp: 'biz', sg5TempHome: 'biz',
    faq: 'docs', glossary: 'docs', archive: 'docs', v4poll: 'docs', v4meeting: 'docs',
    sg5PrintForms: 'docs', docTimeline: 'docs', v4pollBoard: 'docs', busanEdu: 'docs',
    v200DDay: 'docs', sg5HelpPath: 'docs',
    comments: 'lounge', lounge: 'lounge', aiLounge: 'lounge', loungeDirections: 'lounge',
    attendance: 'lounge', loungeHealthQuiz: 'lounge', lesson: 'lounge', fortune: 'lounge',
    share: 'lounge', sg5QaBox: 'lounge',
    location: 'home', v200Hub: 'home', v200HubBuy: 'home', v200HubMovein: 'home', v200HubExit: 'home',
    v200HubTax: 'home', v200HubLease: 'home'
  };

  /* ── 4) 전환 ──────────────────────────────────────────────────────────── */
  var live = 0;          /* 지금 돌고 있는 View Transition */
  var pending = 0;       /* 전환 중 */
  var pendingTab = '';   /* 전환 중인 목적 탭 — 같은 탭을 두 번 부르는 중복 호출 판별 */
  var seq = 0;           /* 호출 순서 — 늦게 도착한 콜백이 최신 화면을 덮지 않게 */
  var log = [];          /* 진단용 — 최근 탭 전환 경로 20건 */
  function note(o) { if (log.length > 20) log.shift(); log.push(o); }

  function clearPaneAnims(pane) {
    if (!pane || !pane.getAnimations) return;
    try {
      pane.getAnimations().forEach(function (a) {
        try {
          var k = a.effect && a.effect.getKeyframes ? a.effect.getKeyframes() : null;
          if (!k || !k.length) return;
          if (Object.prototype.hasOwnProperty.call(k[0], 'transform') || Object.prototype.hasOwnProperty.call(k[0], 'opacity')) a.cancel();
        } catch (e) {}
      });
    } catch (e) {}
  }

  function doSwap(prev, tab, opts, apply) {
    var cur = D.body.getAttribute('data-rv-tab') || '';
    var nextEl = $('pane-' + tab);
    var r = null;
    var my = ++seq;
    var dir = rank(tab) >= rank(cur) ? 'fwd' : 'back';

    if (pending) {
      note({ t: Math.round(now()), tab: tab, path: 'pending-dup', same: tab === pendingTab });
      /* 탭 한 번에 rvShowTab 이 두 번 오는 경우가 있다(v270·v292 가 같은 탭을 한 번 더
         부른다). 그 중복 호출을 '새 요청'으로 보면 방금 시작한 스냅샷 전환이 통째로
         취소된다(실측: 라이브에서 update 5ms → 전환이 사라지고 즉시 교체).
         같은 탭이면 그냥 무시하고, 다른 탭이면 지금 전환을 접고 새로 적용한다. */
      if (tab === pendingTab) return true;
      /* v532 · 진행 중인 전환을 접을 때 브라우저가 던지는 AbortError(ready/finished/updateCallbackDone
         rejection)는 아래 catch 에서 흡수한다. 새 전환을 시작하기 전에 이전 전환을 명시적으로 skip. */
      try { if (live && typeof live.skipTransition === 'function') live.skipTransition(); } catch (e) {}
      reset();
      return prev.call(W, tab, opts, apply);
    }
    if (!cur || cur === tab || !nextEl || D.hidden) {
      note({ t: Math.round(now()), tab: tab, path: 'direct', cur: cur });
      return prev.call(W, tab, opts, apply);
    }
    note({ t: Math.round(now()), tab: tab, path: 'vt', cur: cur });

    pending = 1;
    pendingTab = tab;
    D.documentElement.classList.add('v352-vt', 'v352-' + dir);
    W.__sg5v352VT = dir;                     /* v333 이 팬 밀기를 쉬게 */

    var vt = null;
    var rec = { tab: tab, dir: dir, start: Math.round(now()), update: 0, ready: 0, done: 0, stale: 0 };
    W.SG5V352.last = rec;
    try {
      vt = D.startViewTransition(function () {
        /* 이전 화면 스냅샷은 이미 떠 있다 — 지금부터 사용자는 '정지한 내 화면'을 본다 */
        if (my !== seq) { rec.stale = 1; return; }   /* 더 새로운 요청이 이미 화면을 바꿨다 */
        var u0 = now();
        try { r = prev.call(W, tab, opts, apply); } catch (e) { r = null; rec.err = String(e && e.message || e); }
        rec.update = Math.round(now() - u0);
        /* 전환 애니메이션이 도는 320ms 동안에는 다른 모듈의 '전체 훑기'가 깨어나면 안 된다.
           v332 의 조용한 창은 '화면이 바뀐 뒤 480ms'라, 우리 스냅샷 전환이 끝나기 전에
           닫혀 버리고 무거운 훑기(실측: 배치 484ms·내비 측정 208ms)가 애니메이션 위에서
           몰려와 프레임을 끊었다. 창을 애니메이션 너머까지 늘려 잡는다. */
        try { if (W.SG5V332 && W.SG5V332.open) W.SG5V332.open(T_FWD + 520); } catch (e) {}
        try { if (W.SG5V328 && W.SG5V328.open) W.SG5V328.open(T_FWD + 520); } catch (e) {}
        /* 여기서 requestAnimationFrame 을 기다리면 안 된다 — 전환이 도는 동안
           브라우저는 새 화면의 렌더링을 멈춰 두므로 rAF 가 오지 않고, 4초 뒤
           'DOM update 시간 초과'로 전환이 통째로 취소된다(실측: raf2 대기 → 4,054ms 타임아웃).
           콜백이 끝나면 브라우저가 스타일·배치를 확정한 뒤 새 스냅샷을 찍는다. */
      });
    } catch (e) {
      pending = 0;
      D.documentElement.classList.remove('v352-vt', 'v352-' + dir);
      W.__sg5v352VT = '';
      return prev.call(W, tab, opts, apply);
    }

    live = vt;
    try {
      vt.ready.then(function () { rec.ready = Math.round(now()) - rec.start; }, function () {});
    } catch (e) {}
    try {
      if (vt.updateCallbackDone && vt.updateCallbackDone.catch) vt.updateCallbackDone.catch(function () {});
    } catch (e) {}
    var fin = function () {
      if (live !== vt) return;               /* 이미 다음 전환이 주인이다 */
      rec.done = Math.round(now()) - rec.start;
      reset();
      safe('clean', function () {
        clearPaneAnims($('pane-' + tab));
        var a = $('pane-' + tab);
        if (a) { a.style.removeProperty('will-change'); }
      });
    };
    /* v532 · 빠른 연속 탭 전환(30~120ms)에서 새 전환이 시작되면 이전 전환의 finished 가
       AbortError 로 reject 된다 — 미처리 rejection 으로 올리지 않고 상태만 정리한다. */
    try {
      vt.finished.then(fin, function () {
        if (live !== vt) return;
        rec.aborted = 1;
        reset();
      });
    } catch (e) { fin(); }
    /* 안전망 — finished 가 오지 않는 경우(탭 전환 중 창 닫힘 등) */
    setTimeout(function () { if (live === vt) safe('fin', fin); }, T_FWD + 2400);
    return r;
  }

  /* pending·클래스·공개 플래그를 한 번에 되돌린다 */
  function reset() {
    pending = 0;
    pendingTab = '';
    live = 0;
    W.__sg5v352VT = '';
    D.documentElement.classList.remove('v352-vt', 'v352-fwd', 'v352-back');
    preMounted = '';
  }

  /* sg5PaneSwap 가장 바깥에서 감싼다 */
  function wrapSwap() {
    var prev = W.sg5PaneSwap;
    if (typeof prev !== 'function' || prev.__v352) return false;
    W.sg5PaneSwap = function (tab, opts, apply) {
      return doSwap(prev, tab, opts, apply);
    };
    W.sg5PaneSwap.__v352 = 1;
    return true;
  }

  var tries = 0;
  function boot() {
    safe('css2', injectCss);
    if (!wrapSwap() && tries++ < 120) setTimeout(boot, 100);
  }
  safe('boot', boot);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { safe('boot2', boot); });
  /* 다른 모듈이 늦게 다시 감싸면 우리가 다시 가장 바깥이 된다 */
  [300, 900, 1600, 2800, 4200, 6000, 9000, 14000].forEach(function (ms) {
    setTimeout(function () { safe('late', function () { injectCss(); wrapSwap(); }); }, ms);
  });
  /* 늦게 끼어든 래퍼 감시 — 60초까지 촘촘히 */
  var guardT = setInterval(function () {
    if (performance.now() > 60000) { clearInterval(guardT); return; }
    if (!W.sg5PaneSwap || !W.sg5PaneSwap.__v352) safe('reguard', wrapSwap);
  }, 300);

  /* ── 5) 바깥 공개 ─────────────────────────────────────────────────────── */
  W.SG5V352 = {
    version: 'v352',
    on: true,
    t: { fwd: T_FWD, back: T_BACK },
    busy: function () { return !!pending; },
    premounted: function () { return preMounted; },
    log: function () { return log.slice(-12); },
    last: null
  };
})();
