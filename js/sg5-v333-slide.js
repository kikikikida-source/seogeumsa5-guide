/* ═══════════════════════════════════════════════════════════════════════════
   v333 · 네이버 뉴스식 부드러운 좌우 슬라이드 전환
   ───────────────────────────────────────────────────────────────────────────
   [제보·요구] 2026-12-12 사용자
     "네이버 뉴스기사를 예를 들어볼게. 뉴스기사를 클릭하면 우측에서 좌측으로
      밀려오듯 들어오고, 뒤로 누르면 좌측에서 우측으로 밀려가듯 나가버려.
      부드럽게 말야. 최소한 그 정도의 부드러운 동작은 유지되었으면 해."
   ───────────────────────────────────────────────────────────────────────────
   [네이버 모바일 실측 — 390×844 · Galaxy S26 UA 로 직접 열어 봄, 2026-12-12]
     m.news.naver.com → news.naver.com/section/100 (정치) 목록이 뜨고,
     기사를 누르면 n.news.naver.com/mnews/article/<언론사>/<번호> 로 '문서 이동'한다.
     이동 중 프레임을 CDP 스크린캐스트로 16장 받아 보면 슬라이드 프레임은 0장 —
     모바일 웹에서는 밀림 없이 새 문서가 뜬다(브라우저가 그린 첫 프레임은
     viewport meta 가 붙기 전 980px 레이아웃을 0.4배로 줄여 그린 한 장).
     사용자가 본 '우→좌 진입 / 좌→우 복귀'는 네이버 앱의 push/pop 이다.
     → 이 모듈은 iOS·네이버 앱이 쓰는 표준 push/pop 을 그대로 옮긴다.
       · 새 화면: 화면 오른쪽 밖 → 제자리, 320ms, 감속 cubic-bezier(.32,.72,0,1)
       · 닫기:    제자리 → 오른쪽 밖, 200ms, 가속 cubic-bezier(.42,0,.94,.34)
       · 뒤 화면: 왼쪽으로 24% 따라 밀리며 어두워진다(패럴랙스)
   ───────────────────────────────────────────────────────────────────────────
   [v332 위에 얹는 방식]
     · v332 의 조용한 창(quiet window)을 그대로 쓴다 — 밀기가 도는 동안 다른 모듈의
       전체 훑기가 서 있으므로, 움직이는 것은 GPU 합성 레이어의 transform 하나뿐이다.
     · 새 화면은 '보이기 전에' 화면 밖에서 시작해 첫 페인트를 거기서 찍고,
       다음 프레임에 움직인다 → 빈 흰 판이 미끄러지는 프레임이 없다.
     · 탭 전환에서 남의 등장 모션(v297 의 10px 상승 · v332 의 0.82 페이드)은
       이 순간에만 걷어낸다 — 두 겹으로 움직이면 '우당탕'이 되돌아온다.
   ───────────────────────────────────────────────────────────────────────────
   [적용 범위]
     ① 탭(홈·사업·시세·자료·사랑방): 앞으로 가면 오른쪽에서, 뒤로 가면 왼쪽에서.
        이전 화면은 그 자리에 붙박혀 -24% 로 따라 밀린다(진짜 push 처럼).
     ② 서브탭(세그먼트): 순서에 맞춰 좌/우에서 28px 밀려 들어오며 나타난다.
     ③ 안쪽 화면(오늘의 신문 기사·공지·구역 상세·설정·자료·회원관리 등):
        카드가 오른쪽에서 밀려 들어오고, 닫으면 오른쪽으로 밀려 나간다.
        (아래에서 떠오르던 v265 모션을 이 화면들만 밀기로 바꾼다)
     ④ 3D 일조량 크게 보기(.s3-overlay): 화면째 오른쪽에서 밀려 들어온다.
   [비상 스위치] ?nov333=1 — 이 모듈만 끄면 v332 동작 그대로.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v333) return;
  window.__sg5v333 = 1;

  var W = window, D = document;
  function $(id) { return D.getElementById(id); }
  function qs(s, r) { return (r || D).querySelector(s); }
  function safe(n, fn) { try { return fn(); } catch (e) { if (W.console && console.warn) console.warn('[v333] ' + n, e && e.message); } }

  var REDUCED = false;
  try { REDUCED = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
  try { if (/[?&]nov333=1/.test(location.search)) { window.__sg5v333off = 1; return; } } catch (e) {}

  /* ── 0) 시간·곡선 ──────────────────────────────────────────────────────── */
  var T_PANE = 320;   /* 탭 밀기 */
  var T_OVER = 310;   /* 안쪽 화면 진입 */
  var T_BACK = 200;   /* 닫기 — v265 의 finishOut(240ms) 안에서 끝난다 */
  var T_SUB = 240;    /* 서브탭 */
  var EASE = 'cubic-bezier(.32,.72,0,1)';      /* iOS push — 시작은 빠르고 끝이 아주 부드럽다 */
  var EASE_IN = 'cubic-bezier(.42,0,.94,.34)';  /* pop — 갈수록 빨라진다 */
  var OUT_X = 'calc(100% + 24px)';
  var BEHIND = 24;    /* 뒤 화면이 따라 밀리는 폭(화면 폭의 %) */

  /* ── 1) 스타일 ─────────────────────────────────────────────────────────── */
  var CARD_TARGETS = [
    '#newsModal .news-modal', '#dlModal .news-modal', '#sg5AptModal .news-modal',
    '#pdfModal .pdf-modal', '#sg5NoticeModal .sg5-rank-win', '#sg5RankModal .sg5-rank-win',
    '#sg5MyPageModal .sg5-auth-box', '#sg5MemberAdminModal .sg5-auth-box',
    '#sg5AuthModal .sg5-auth-box', '#ownApplyModal .sg5-auth-box', '#ownAdminModal .sg5-auth-box',
    '#sg5NotiModal .sg5-auth-box', '#arcUploadModal .arc-modal', '#arcAdminModal .arc-modal',
    '#attFormSheet .sky-sheet-card', '#sg5ApkSheet .sg5-aps-sheet',
    '#sg5DirZoomModal .sg5-dz-card', '.sg5v-modal .sg5v-win'
  ];
  var ROOT_TARGETS = ['#sg5SettingsBackdrop', '#sg5QuickEditModal'];
  /* 카드들의 바깥 상자 — 스크림이 여기 붙는다 */
  var ROOTS_OF_CARDS = ['#newsModal', '#dlModal', '#sg5AptModal', '#pdfModal', '#sg5NoticeModal',
    '#sg5RankModal', '#sg5MyPageModal', '#sg5MemberAdminModal', '#sg5AuthModal', '#ownApplyModal',
    '#ownAdminModal', '#sg5NotiModal', '#arcUploadModal', '#arcAdminModal', '#attFormSheet',
    '#sg5ApkSheet', '#sg5DirZoomModal', '.sg5v-modal'];

  function list(arr, suffix) {
    return arr.map(function (s) { return 'html:root[data-theme] body:not(#x) ' + s + suffix; }).join(',');
  }

  var CSS = [
    ':root{--v333-e:' + EASE + ';--v333-ei:' + EASE_IN + ';}',
    '@keyframes v333PushIn{from{transform:translate3d(' + OUT_X + ',0,0);}to{transform:translate3d(0,0,0);}}',
    '@keyframes v333PopOut{from{transform:translate3d(0,0,0);}to{transform:translate3d(' + OUT_X + ',0,0);}}',
    '@keyframes v333ScrimHold{0%{opacity:1;}62%{opacity:1;}100%{opacity:0;}}',

    /* ③ 안쪽 화면 — 카드가 오른쪽에서 밀려 들어오고, 닫으면 오른쪽으로 밀려 나간다 */
    list(CARD_TARGETS, '.v265-card-in-t') + '{',
    '  animation:v333PushIn ' + T_OVER + 'ms var(--v333-e) both!important;',
    '  will-change:transform;transform-origin:50% 50%;',
    '}',
    list(CARD_TARGETS, '.v265-card-out-t') + '{',
    '  animation:v333PopOut ' + T_BACK + 'ms var(--v333-ei) both!important;',
    '  will-change:transform;',
    '}',
    /* 스크림은 카드가 빠져나간 뒤에 걷힌다 — 뒤 화면이 먼저 밝아지지 않게 */
    list(ROOTS_OF_CARDS, '.v265-scrim-out') + '{',
    '  animation:v333ScrimHold 240ms linear both!important;',
    '}',

    /* ③-b 설정·퀵메뉴 편집처럼 화면째 덮는 페이지 — 화면 자체가 밀려 들어온다 */
    list(ROOT_TARGETS, '.v265-page-in') + '{animation:v333PushIn ' + T_OVER + 'ms var(--v333-e) both!important;will-change:transform;}',
    list(ROOT_TARGETS, '.v265-page-out') + '{animation:v333PopOut ' + T_BACK + 'ms var(--v333-ei) both!important;will-change:transform;}',

    /* 왼쪽 가장자리 그림자 — 밀려 들어오는 판이 뒤 화면 위에 '떠 있다'는 느낌(iOS push) */
    list(ROOT_TARGETS.concat(ROOTS_OF_CARDS), '') + '{',
    '  box-shadow:-18px 0 38px -10px rgba(2,10,26,.24);',
    '}',

    /* ④ 3D 일조량 크게 보기 — 화면이 오른쪽에서 살짝 밀려 들어오며 나타난다.
       (이 화면은 캔버스·호스트 이동이 따로 있어 transition 으로 묶으면 불안정해서,
        '나타날 때' 애니메이션 한 번만 건다 — 닫기는 원래대로) */
    '@keyframes v333S3In{from{opacity:.35;transform:translate3d(26%,0,0);}to{opacity:1;transform:none;}}',
    'html:root[data-theme] body:not(#x) .s3-overlay.is-on,html:root body:not(#x) .s3-overlay.is-on{',
    '  animation:v333S3In 260ms var(--v333-e) both!important;will-change:transform,opacity;',
    '}',

    /* ① 탭 — 이전 화면은 그 자리에 붙박혀, 새 화면은 화면 밖에서 */
    '.rv-pane.v333-out{',
    '  position:absolute!important;left:0!important;top:0!important;width:100%!important;',
    '  display:block!important;z-index:2!important;pointer-events:none!important;',
    '  will-change:transform;',
    '}',
    /* 새 화면은 '한 장의 종이' — 뒤 화면이 비쳐 보이지 않게 페이지 바탕을 깐다
       (팬은 좌우 16px 여백 안에 있어 종이가 그 폭으로만 보이므로 여백까지 같은 색으로 늘린다) */
    '.rv-pane.v333-in{position:relative;z-index:3;background:var(--bg,#F4F6F9);',
    '  box-shadow:0 0 0 16px var(--bg,#F4F6F9);}',

    /* ② 서브탭 — 순서에 맞춰 좌/우에서 28px */
    '@keyframes v333SubFwd{from{opacity:.8;transform:translate3d(28px,0,0);}to{opacity:1;transform:none;}}',
    '@keyframes v333SubBack{from{opacity:.8;transform:translate3d(-28px,0,0);}to{opacity:1;transform:none;}}',
    'html:root[data-theme] body:not(#x) .rv-subpane.is-active.v333-sub-f,html:root body:not(#x) .rv-subpane.is-active.v333-sub-f{',
    '  animation:v333SubFwd ' + T_SUB + 'ms var(--v333-e) both!important;will-change:transform,opacity;',
    '}',
    'html:root[data-theme] body:not(#x) .rv-subpane.is-active.v333-sub-b,html:root body:not(#x) .rv-subpane.is-active.v333-sub-b{',
    '  animation:v333SubBack ' + T_SUB + 'ms var(--v333-e) both!important;will-change:transform,opacity;',
    '}',

    '@media (prefers-reduced-motion:reduce){',
    '  .rv-pane.v333-out,.rv-pane.v333-in{position:static!important;z-index:auto!important;}',
    '  html:root body:not(#x) .s3-overlay.is-on{animation:none!important;}',
    '}'
  ].join('\n');

  function injectCss() {
    var el = $('sg5V333Css');
    if (!el) { el = D.createElement('style'); el.id = 'sg5V333Css'; (D.head || D.documentElement).appendChild(el); }
    if (el.getAttribute('data-v') !== 'v333') { el.textContent = CSS; el.setAttribute('data-v', 'v333'); }
  }

  /* ── 2) 탭 push — DOM 을 직접 본다(래퍼 순서와 무관) ─────────────────────── */
  var ORDER = ['home', 'biz', 'market', 'docs', 'lounge'];
  function rank(tab) { var i = ORDER.indexOf(tab); return i < 0 ? 0 : i; }

  var lastPane = null, lastTab = '', lastSY = 0, cur = null;

  /* v354 — 스크롤마다 pageYOffset 을 직접 읽으면 그 순간 배치를 다시 계산한다.
     v276 이 프레임당 한 번 읽어 둔 값(SG5Perf.y)을 그대로 쓴다. */
  D.addEventListener('scroll', function () {
    var P = W.SG5Perf;
    lastSY = (P && P.y) ? P.y() : (W.pageYOffset || 0);
  }, { passive: true, capture: true });

  /* 남의 등장 모션 걷기 — transform/opacity 를 만지는 애니메이션만 */
  function cancelForeign(el) {
    if (!el || !el.getAnimations) return;
    try {
      el.getAnimations().forEach(function (a) {
        if (a === curA || a === curB) return;
        if (!a.effect || !a.effect.getKeyframes) return;
        var k = a.effect.getKeyframes();
        if (k && k[0] && (Object.prototype.hasOwnProperty.call(k[0], 'transform') ||
                          Object.prototype.hasOwnProperty.call(k[0], 'opacity'))) {
          try { a.cancel(); } catch (e) {}
        }
      });
    } catch (e) {}
  }

  var curA = null, curB = null;

  /* 밀기가 도는 동안 계속 지킨다 — 남의 모듈(v297 의 10px 상승, v332 의 0.82 페이드)은
     조용한 창이 걷힌 뒤에야 애니메이션을 '만들기'도 한다. 한 번 걷어낸다고 끝이 아니라,
     프레임마다 그린 직전에 확인해 걷어낸다(그래야 한 프레임도 그려지지 않는다). */
  var watchRaf = 0, watchUntil = 0;
  function watchFrame() {
    watchRaf = 0;
    if (!cur || W.performance.now() > watchUntil) return;
    cancelForeign(cur.old);
    cancelForeign(cur.next);
    watchRaf = requestAnimationFrame(watchFrame);
  }
  function startWatch() {
    watchUntil = W.performance.now() + T_PANE + 90;
    if (!watchRaf) watchRaf = requestAnimationFrame(watchFrame);
  }

  function finishPane() {
    if (!cur) return;
    var c = cur; cur = null;
    clearTimeout(c.t);
    try { if (curA) curA.cancel(); } catch (e) {}
    try { if (curB) curB.cancel(); } catch (e) {}
    curA = curB = null;
    [c.old, c.next].forEach(function (el) {
      if (!el) return;
      el.classList.remove('v333-out', 'v333-in');
      try {
        el.style.removeProperty('transform');
        el.style.removeProperty('will-change');
        if (!el.getAttribute('style')) el.removeAttribute('style');
      } catch (e) {}
    });
  }

  function slidePane(old, next, prevTab, tab) {
    /* v352 — 탭 전환은 브라우저 스냅샷(View Transition)이 맡는다.
       여기서 팬(화면 전체, 수천 px)을 transform 으로 밀면 합성 레이어가 너무 커져
       프레임이 5~20fps 로 떨어졌다(실측). 안쪽 화면(기사·공지·설정 카드)의 push/pop 은
       그대로 v333 이 맡고, 탭 전환만 v352 에 넘긴다. */
    if (window.SG5V352 && window.SG5V352.on) return;
    if (cur) safe('panePrev', finishPane);
    var dir = rank(tab) >= rank(prevTab) ? 1 : -1;
    var syB = lastSY, syA = (W.pageYOffset || 0);
    var dy = Math.round(syA - syB);
    var vw = W.innerWidth || 390;
    var offX = Math.round(vw * BEHIND / 100);
    var outX = W.innerWidth + 24;

    /* 이전 화면: 흐름에서 빼서 지금 보이던 그 자리에 붙박이로 */
    old.classList.add('v333-out');
    try { old.style.setProperty('transform', 'translate3d(0,' + dy + 'px,0)'); } catch (e) {}
    /* 새 화면: 첫 페인트부터 화면 밖 — 빈 판이 미끄러지지 않는다 */
    next.classList.add('v333-in');
    try { next.style.setProperty('transform', 'translate3d(' + (dir * outX) + 'px,0,0)'); } catch (e) {}

    /* 남의 상승·페이드 모션이 함께 돌면 밀기가 두 번 겹친다 — 이 순간만 걷어낸다 */
    cancelForeign(old);
    cancelForeign(next);

    var fromX = dir * outX;
    var a = null, b = null;
    try {
      a = old.animate(
        [{ transform: 'translate3d(0,' + dy + 'px,0)' },
         { transform: 'translate3d(' + (-dir * offX) + 'px,' + dy + 'px,0)' }],
        { duration: T_PANE, easing: EASE, fill: 'both' });
      b = next.animate(
        [{ transform: 'translate3d(' + fromX + 'px,0,0)' },
         { transform: 'translate3d(0,0,0)' }],
        { duration: T_PANE, easing: EASE, fill: 'both' });
      b.pause();
    } catch (e) { /* WAAPI 가 없으면 즉시 상태 */ }
    curA = a; curB = b;
    cur = { old: old, next: next, t: 0 };
    startWatch();
    if (b) {
      /* 첫 페인트가 '화면 밖'에서 찍힌 다음 프레임에 출발 */
      requestAnimationFrame(function () { safe('panePlay', function () { if (cur && curB === b) b.play(); }); });
    }
    cur.t = setTimeout(function () { safe('paneEnd', finishPane); }, T_PANE + 70);
  }

  function watchTab() {
    lastPane = qs('.rv-pane.is-active');
    lastTab = D.body.getAttribute('data-rv-tab') || '';
    try {
      new MutationObserver(function () {
        var tab = D.body.getAttribute('data-rv-tab') || '';
        if (!tab || tab === lastTab) return;
        var old = lastPane;
        var next = $('pane-' + tab);
        var prevTab = lastTab;
        lastTab = tab; lastPane = next;
        if (REDUCED || D.hidden || !old || !next || old === next) return;
        safe('slide', function () { slidePane(old, next, prevTab, tab); });
      }).observe(D.body, { attributes: true, attributeFilter: ['data-rv-tab'] });
    } catch (e) {}
  }

  /* ── 2-2) 닫힘 시간 확보 ──────────────────────────────────────────────────
     v265 는 닫힘이 시작되고 240ms 뒤에 화면을 감춘다(finishOut). 그런데 닫기 직전
     본문 복원(모달 뒤 화면 되살리기)이 100ms 넘게 메인 스레드를 잡아, 우리 밀려나기
     애니메이션은 160ms 늦게 출발하고 25px 만 움직인 뒤 사라졌다(실측 — '툭' 사라짐).
     그래서 밀기로 닫는 화면만, v265 의 감추기 예약을 우리가 이어받아 애니메이션이
     끝난 뒤에 감춘다. */
  var outCls = ['v265-scrim-out', 'v265-card-out', 'v265-card-out-t', 'v265-page-out', 'v265-fade-out'];

  function restoreShown(el) {
    var prev = el.__v265prev || {};
    ['display', 'visibility', 'pointer-events'].forEach(function (p) {
      var s = prev[p];
      try { if (s && s.v) el.style.setProperty(p, s.v, s.p || ''); else el.style.removeProperty(p); } catch (e) {}
    });
    try {
      el.style.removeProperty('--v265-ty');
      el.style.removeProperty('--v265-tyo');
      if (!el.getAttribute('style')) el.removeAttribute('style');
    } catch (e) {}
    el.__v265prev = undefined;
    el.__v265held = 0;
  }

  function takeOverClose(root) {
    if (!root || root.__v333tk || !root.__v265out) return;
    var card = root.__v265card;
    /* 뚜껑(스크림)이 아니라 '판'이 밀려 나가는 화면만 */
    var slid = false;
    if (card && card.classList && (card.classList.contains('v265-card-out-t') || card.classList.contains('v265-card-out'))) {
      slid = true;
    } else if (root.classList.contains('v265-page-out')) {
      slid = true;
    }
    if (!slid) return;
    root.__v333tk = 1;
    clearTimeout(root.__v265T);
    root.__v333tkT = setTimeout(function () {
      root.__v333tk = 0;
      if (!root.__v265out) return;
      root.__v265out = 0;
      var els = [root];
      if (root.__v265card) els.push(root.__v265card);
      els.forEach(function (el) {
        if (!el || !el.classList) return;
        outCls.forEach(function (c) { el.classList.remove(c); });
      });
      restoreShown(root);
      if (root.__v265card && root.__v265card.style) root.__v265card.style.willChange = '';
    }, T_BACK + 300);
  }

  function watchClose(el) {
    if (!el || el.__v333wc) return;
    el.__v333wc = 1;
    try {
      new MutationObserver(function () { safe('tk', function () { takeOverClose(el); }); })
        .observe(el, { attributes: true, attributeFilter: ['class'], subtree: true });
    } catch (e) {}
  }
  function scanClose() {
    ROOT_TARGETS.concat(ROOTS_OF_CARDS).forEach(function (sel) {
      var arr = D.querySelectorAll(sel);
      for (var i = 0; i < arr.length; i++) watchClose(arr[i]);
    });
  }

  /* ── 3) 서브탭 방향 ───────────────────────────────────────────────────── */
  var subHits = 0, subInfo = {}, subBusy = 0;
  function wrapSubSwap() {
    var prev = W.sg5SubSwap;
    if (typeof prev !== 'function' || prev.__v333) return false;
    W.sg5SubSwap = function (id, opts, apply) {
      /* 늦게 다시 감싼 중복 래퍼 — 가장 바깥 하나만 방향을 맡는다 */
      if (subBusy) return prev.apply(W, arguments);
      var r;
      var pane, btn, prevBtn, prevId = '', newSub = null, dir = 1;
      try {
        btn = qs('[data-subtab="' + id + '"]');
        pane = btn && btn.closest ? btn.closest('.rv-pane') : null;
        if (pane) {
          prevBtn = qs('.rv-subtab.is-active', pane);
          prevId = prevBtn ? (prevBtn.getAttribute('data-subtab') || '') : '';
          newSub = D.getElementById(id);
          var list = Array.prototype.slice.call(pane.querySelectorAll('.rv-subtab'));
          var a = list.indexOf(prevBtn);
          var b = list.indexOf(btn);
          if (a >= 0 && b >= 0) dir = b >= a ? 1 : -1;
        }
      } catch (e) {}
      subBusy = 1;
      try { r = prev.apply(W, arguments); } finally { subBusy = 0; }
      subHits++;
      subInfo = { id: id, prevId: prevId, found: !!newSub, dir: dir, pane: pane ? pane.id : null,
                  cls: newSub ? newSub.className : '' };
      if (REDUCED || !newSub || !newSub.classList.contains('is-active')) return r;
      if (prevId === id) return r;
      var cls = dir > 0 ? 'v333-sub-f' : 'v333-sub-b';
      newSub.classList.remove('v333-sub-f', 'v333-sub-b');
      newSub.classList.add(cls);
      clearTimeout(newSub.__v333sub);
      newSub.__v333sub = setTimeout(function () { newSub.classList.remove(cls); }, T_SUB + 60);
      return r;
    };
    W.sg5SubSwap.__v333 = 1;
    return true;
  }

  /* ── 4) 부팅 ──────────────────────────────────────────────────────────── */
  var tries = 0;
  function boot() {
    safe('css', injectCss);
    if (!lastPane) safe('watch', watchTab);
    safe('scanClose', scanClose);
    var b = wrapSubSwap();
    if (!b && tries++ < 120) setTimeout(boot, 100);
  }
  safe('boot', boot);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { safe('boot2', boot); });
  else setTimeout(function () { safe('boot3', boot); }, 0);
  [300, 1200, 2800, 5200].forEach(function (ms) {
    setTimeout(function () { safe('late', function () { injectCss(); if (!lastPane) watchTab(); wrapSubSwap(); scanClose(); }); }, ms);
  });
  setInterval(function () { safe('scan2', scanClose); }, 9000);

  /* 화면 밖/붙박이 상태로 남은 판이 없게 (전환 중 예외·연타 대비) */
  setInterval(function () {
    if (cur) return;
    var arr = D.querySelectorAll('.rv-pane.v333-out, .rv-pane.v333-in');
    for (var i = 0; i < arr.length; i++) {
      var el = arr[i];
      if (!el.style.transform) el.classList.remove('v333-out', 'v333-in');
    }
  }, 3000);

  W.SG5V333 = {
    version: 'v333',
    pane: function () { return T_PANE; },
    over: function () { return T_OVER; },
    sliding: function () { return !!cur; },
    subHits: function () { return subHits; },
    subInfo: function () { return subInfo; }
  };
})();
