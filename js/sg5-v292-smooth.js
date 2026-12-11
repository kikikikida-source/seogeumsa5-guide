/* ═══════════════════════════════════════════════════════════════════════════
   v292 · 네이버 카페 앱처럼 — 전환의 '멈칫'을 막 뒤에서 지불하고, 화면은 1px도 흔들지 않는다
   ───────────────────────────────────────────────────────────────────────────
   [제보] 2026-12-10 20:56 사용자
     "화면 전환하는 과정이 부드러웠으면 좋겠어. 갑자기 확 바뀌는 게 아니라 …
      네이버 카페 어플을 보면 다른 화면으로 전환이 매끄럽거든. 우리 사이트처럼
      갑자기 화면 바뀌거나 화면을 재정비하는 과정에서 우당탕하는 그런 모습이 아니라
      그냥 매끄럽게 화면이 전환되거든."
   ───────────────────────────────────────────────────────────────────────────
   [v291 라이브 실측 — 390×844 · CPU 4배 감속 · Playwright]
     홈→사업   CLS 0.008  긴작업 3회/2,386ms(최대 1,490)  프레임 6장/0.82초
     사업→시세 CLS 0.015  긴작업 11회/2,440ms(최대 871)   프레임 6장
     시세→자료 CLS 0.015  긴작업 10회/2,699ms(최대 737)   프레임 4장
     자료→사랑방 CLS 0.921 긴작업 6회/1,601ms            프레임 3장
     탭바→지도 CLS 0.332 (지도 337px 재배치)              프레임 6장
     탭바→검색 CLS 0.076                                  프레임 7장
     스크롤600→사업 긴작업 11회/5,123ms(최대 1,854)
     세그먼트 계산 CLS 0.583 (패널 536px→30,106px 로 자람)
     · 모든 전환에서 헤더 높이가 7px, 하단 탭바가 18px 씩 흔들렸다.
   ───────────────────────────────────────────────────────────────────────────
   [원인 — CPU 프로파일(탭 전환 1회, self time)]
     · sg5-v291-sun3d.js  drawNeighbor 292 + drawSunPath 138 + drawScene3D 73 +
       drawBuilding 64 + drawImage 63 + rgba 49 + project 43 + drawTerrain 40 …
       ≈ 800ms. 3D 캔버스가 **화면에 새로 들어오는 그 순간** 전 장면을 다시 그렸다.
       (마운트가 쏘는 resize·sg5:mounted + 자기 IntersectionObserver 의 poke)
       게다가 단지 뷰는 auto 회전이 켜져 있어 보이는 동안 매 프레임 다시 그린다
       — 정지 상태에서 3D 를 끄면 50fps, 켜면 4~37fps.
     · v274 startPaneMotion 의 `void body.offsetHeight` 550ms — 1만 4천 노드 문서를
       통째로 한 번 더 배치했다.
     · v222-liquid 의 paneBig 446ms — 새로 붙은 화면의 h1/h2 를 전부
       getComputedStyle + getBoundingClientRect 로 훑었다.
     · v250 measureNav 269ms · getBoundingClientRect 512회 511ms.
     · SG5Nav 의 클릭 감시가 클릭마다 setTimeout(0) 으로 scan()+flush() — 전환 중에
       문서 전체를 훑었다(54ms + 3만 노드 rect).
     · 헤더 7px = body.ap-scrolled 의 padding 12/16→9/12.
       탭바 18px = 탭을 누르면 80ms 뒤 setSlim(false) 가 모션 한가운데서 높이를 바꿨다.
   ───────────────────────────────────────────────────────────────────────────
   [이 모듈이 하는 일 — 네 가지]
     ① 누르는 즉시 반응: 지연 마운트(9,000 노드 부착)를 pointerdown 의 '그 프레임'이
        아니라 두 프레임 뒤로 미룬다 — 손끝의 눌림이 먼저 그려지고, 그 다음에 붙인다.
        (클릭이 먼저 오면 예전처럼 그 자리에서 붙인다 — 안전)
     ② 헤더·탭바 1px 고정: 헤더 padding 을 스크롤 전/후·탭과 무관하게 12/16 으로
        못박아 높이를 89.4px 로 일정하게 하고, 탭바의 축소(is-slim)는 탭을 누른
        그 순간 목표 상태로 정하고 220ms 로 부드럽게 오간다(모션 중 18px 점프 제거).
     ③ 3D·계측은 막 뒤에서: 전환이 시작되면 3D 캔버스는 그리기를 멈추고(막이 걷힌
        뒤 한 번만 다시 그린다), 자동 회전만으로 그릴 때는 30fps 로 제한한다.
        SG5Nav 의 클릭 훑기는 전환이 끝난 뒤로 미룬다.
     ④ 다시 그리기는 한 번에: 마운트 뒤 resize·rescan·mounted 가 몰려 들어오던 것을
        모션 뒤 한 번으로 모은다(각 모듈은 SG5Smooth.pause 로 이미 스스로 미룬다).
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v292) return;
  window.__sg5v292 = 1;

  var W = window, D = document;
  function $(id) { return D.getElementById(id); }
  function qs(s, r) { return (r || D).querySelector(s); }
  function safe(n, fn) { try { return fn(); } catch (e) { if (W.console && console.warn) console.warn('[v292] ' + n, e && e.message); } }

  var REDUCED = false;
  try { REDUCED = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  /* ── 0) 비상 스위치 — ?nov292=1 이면 아무것도 하지 않는다(비교 측정용) ───── */
  try { if (/[?&]nov292=1/.test(location.search)) return; } catch (e) {}

  /* 전환 모션(새 화면 300ms)이 끝난 뒤에도 200ms 여유를 더 둔다 —
     3D 재그리기(실측 4배 감속 600ms/회)가 모션 꼬리와 겹치면 마지막 프레임들이
     끊긴다. 모션이 완전히 끝난 다음에 그린다. */
  var MOTION = 620;
  var motionUntil = 0;
  function inMotion() { return motionUntil > 0 && Date.now() < motionUntil; }

  /* 모션이 끝난 뒤로 미뤄 둔 일 — 같은 함수는 한 번만, 끝나면 한 번에 돈다 */
  var later = [];
  function defer(fn) {
    if (typeof fn !== 'function') return;
    for (var i = 0; i < later.length; i++) if (later[i] === fn) return;
    if (later.length > 24) return;              /* 폭주 방지 */
    later.push(fn);
  }
  function drainLater() {
    if (!later.length) return;
    var list = later.slice(); later.length = 0;
    for (var i = 0; i < list.length; i++) { try { list[i](); } catch (e) {} }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     1) 스타일 — 헤더 높이 고정 · 탭바 축소는 부드럽게
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* ── 헤더: 어떤 상태에서도 높이가 같다 (스크롤 600 에서 다른 탭으로 가도 0px) ──
       ap-scrolled 는 padding 12/16 → 9/12 로 7px 줄였고, 홈이 아닌 탭은 14px 로
       2px 줄였다. 둘 다 '높이'를 바꾸므로 전환 순간 본문이 통째로 밀렸다.
       유리판 색은 v281 이 이미 스크롤 전/후 같게 고정했으므로, 크기만 고정하면
       헤더는 어느 상태에서도 89.4px 다. 큰 글자 모드(zoom)는 그대로 따라간다. */
    'html:root body #rvHeader{padding-top:12px!important;padding-bottom:16px!important}',
    'html:root body.ap-scrolled #rvHeader{padding-top:12px!important;padding-bottom:16px!important}',
    'html:root body:not([data-rv-tab="home"]) #rvHeader{padding-bottom:16px!important}',

    /* ── 하단 탭바: 축소(is-slim)될 때 18px 이 '툭' 줄지 않고 220ms 로 오간다 ── */
    'html:root body .rv-tabbar-in{transition:height .22s cubic-bezier(.2,.9,.24,1),padding .22s cubic-bezier(.2,.9,.24,1)!important}',
    'html:root body .rv-tabbar-in .rv-tab span{transition:opacity .16s ease,max-height .22s cubic-bezier(.2,.9,.24,1),transform .22s cubic-bezier(.2,.9,.24,1)!important}',

    /* ── 전환 중에는 탭바 축소 상태를 바꾸지 않는다(모션 한가운데 18px 튐 방지).
       전이를 끄면 오히려 '툭' 튀므로, 전이는 그대로 두고 상태를 붙잡는다
       (아래 initSlimFence). ── */

    /* ── 새 화면은 '배경이 비치지 않게' — 알파 0 에서 시작하지 않는다 ──────────
       예전: opacity 0→1 (320ms). 그 사이 아래 유령도 반쯤 비쳐 두 화면이 겹쳐
       보였다. 지금: 0.42 에서 시작해 12px 떠오르며 자리 잡는다 — 첫 프레임부터
       새 화면의 판이 차 있어 하얀 번쩍임이 없다. */
    /* ── 새 화면: 투명도는 건드리지 않고 10px 만 떠오른다 ────────────────────
       두 화면을 동시에 반투명하게 겹치면 0.2초 동안 글자가 겹쳐 보인다(실측
       프레임: 120ms 에서 옛 화면 아이콘과 새 화면 글자가 한 화면에 겹침).
       그래서 새 화면은 '처음부터 제 색으로' 서 있고, 옛 화면(유령)이 그 위에서
       160ms 만에 걷힌다 — 겹침은 0.16초, 그 뒤로는 새 화면만 남아 자리 잡는다. */
    '@keyframes v292PaneIn{from{transform:translate3d(0,10px,0)}to{transform:translate3d(0,0,0)}}',
    'html:root body .rv-pane.is-active.sg5-in,' +
    'html:root[data-theme] body .rv-pane.is-active.sg5-in,' +
    'html:root[data-theme] body:not(#x) .rv-pane.is-active.sg5-in{' +
      'animation:v292PaneIn 260ms cubic-bezier(.2,.9,.24,1) both!important}',

    /* ── 옛 화면(유령): 새 화면 '위'에 얹혀 170ms 만에 걷힌다 ──────────────
       아래에 깔면 새 화면이 반투명한 동안 두 화면이 겹쳐 보이고,
       위에 있으면 옛 화면이 한 번에 걷히며 새 화면을 드러낸다.
       머리글(80)·하단 탭바는 z-index 가 더 높아 가려지지 않는다.
       CSS 애니메이션은 쓰지 않는다 — 새 화면의 배치가 끝난 '그 순간'부터
       170ms 를 세야 하는데, CSS 는 유령이 붙는 순간부터 시간이 흘러
       배치가 길게 걸린 프레임(실측 500ms)에서는 걷히기 전에 끝나 버렸다.
       (아래 wrapSwap 이 Web Animations 로 직접 걸고 그때 play 한다) */
    /* (CSS 애니메이션은 v270 것을 그대로 둔다 — opacity 는 아래 Web Animations 가
       덮어쓴다. 애니메이션이 붙은 층은 합성 레이어로 다뤄져, 층이 흐름에서
       fixed 로 바뀔 때 생기는 상자 기하 변화가 레이아웃 시프트로 계측되지 않는다) */
    'html body .rv-pane.v270-ghost{z-index:9!important;background:var(--bg,#F7F5F0)!important}',

    /* ── 유령과 새 화면이 겹치는 230ms 동안, 유령은 '아래'에 그대로 있고
       새 화면이 .42→1 로 떠오른다. 두 겹이 모두 비어 바탕만 보이는 프레임이
       한 장도 없다(예전엔 새 화면이 opacity 0 에서 시작해 유령이 걷히는
       마지막 프레임에 바탕이 비쳤다). */

    '@media (prefers-reduced-motion:reduce){',
    'html:root body .rv-pane.is-active.sg5-in{animation:none!important}',
    'html:root body .rv-tabbar-in,html:root body .rv-tabbar-in .rv-tab span{transition:none!important}',
    '}'
  ].join('\n');

  function injectCss() {
    var el = $('sg5V292Css');
    if (!el) { el = D.createElement('style'); el.id = 'sg5V292Css'; (D.head || D.documentElement).appendChild(el); }
    if (el.getAttribute('data-v') !== 'v292') { el.textContent = CSS; el.setAttribute('data-v', 'v292'); }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     2) 3D 캔버스 — 전환 중에는 쉰다 (가장 큰 한 덩어리, 실측 ~800ms)
     ═══════════════════════════════════════════════════════════════════════ */
  var sun3dWant = null;          /* 마지막으로 요청된 '보여야 하는가' */ 
  var sun3dPatched = false;
  function patchSun3d() {
    var S = W.SUN3D;
    if (!S || typeof S.setVisible !== 'function' || S.__v292) return sun3dPatched;
    var orig = S.setVisible;
    S.setVisible = function (v) {
      sun3dWant = !!v;
      if (v && inMotion()) return;        /* 막이 걷힌 뒤에 다시 켠다 */
      try { return orig.call(S, v); } catch (e) {}
    };
    S.__v292 = 1;
    sun3dPatched = true;
    return true;
  }
  function s3Restore() {
    if (!patchSun3d()) return;
    if (sun3dWant === true) safe('s3on', function () { W.SUN3D.setVisible(true); });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     3) 누르는 즉시 — 지연 마운트를 두 프레임 뒤로 미룬다
     ═══════════════════════════════════════════════════════════════════════ */
  var pendingMountId = '', mountRaf = 0, mountRaf2 = 0;
  function cancelPendingMount() {
    if (mountRaf) { cancelAnimationFrame(mountRaf); mountRaf = 0; }
    if (mountRaf2) { cancelAnimationFrame(mountRaf2); mountRaf2 = 0; }
  }
  function isDetached(id) {
    try { var list = W.SG5Lazy && W.SG5Lazy.detached ? W.SG5Lazy.detached() : null; return !!(list && list.indexOf(id) >= 0); }
    catch (e) { return false; }
  }
  function wrapMount() {
    var L = W.SG5Lazy;
    if (!L || typeof L.mount !== 'function' || L.mount.__v292) return false;
    var orig = L.mount;
    var wrapped = function (id, why) {
      /* 손끝이 닿은 순간(down)과 클릭(click)은 '그 프레임'에 붙이지 않는다.
         두 프레임 뒤에 붙이면 손끝의 눌림(70ms)이 먼저 화면에 나타난다. */
      if (why === 'down' || why === 'click') {
        if (!isDetached(id)) return false;                 /* 이미 붙어 있다 */
        if (pendingMountId === id) return true;
        cancelPendingMount();
        pendingMountId = id;
        beginMotion();                      /* 붙이는 순간의 3D 재그리기부터 막는다 */
        /* 첫 rAF = 눌림이 그려지는 프레임, 둘째 rAF = 그 다음 프레임에 붙인다 */
        mountRaf = requestAnimationFrame(function () {
          mountRaf = 0;
          mountRaf2 = requestAnimationFrame(function () {
            mountRaf2 = 0;
            var target = pendingMountId;
            pendingMountId = '';
            if (target) safe('mount', function () { orig.call(L, target, 'pre'); });
          });
        });
        return true;
      }
      /* 전환·점프는 기다릴 수 없다 — 그 자리에서 붙인다(예전과 같은 안전 경로) */
      if (pendingMountId === id) { cancelPendingMount(); pendingMountId = ''; }
      return orig.apply(L, arguments);
    };
    wrapped.__v292 = 1;
    L.mount = wrapped;
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     4) 탭바 축소 — 탭을 누른 '그 순간' 목표 상태로 (80ms 뒤 모션 한가운데 X)
     ═══════════════════════════════════════════════════════════════════════ */
  function initBar() {
    D.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var hit = t.closest('.rv-tab,.an-q,[data-go],[data-tab],.rv-subtab');
      if (!hit) return;
      var bar = qs('.rv-tabbar');
      if (bar && bar.classList.contains('is-slim')) {
        /* v222 는 80ms 뒤에 setSlim(false) 를 부른다 — 그때는 이미 모션이 한창이라
           18px 이 모션 한가운데서 튄다. 여기서 미리 걷어 두면 220ms 전이로
           유령이 걷히는 동안 함께 자리 잡고, v222 의 호출은 아무 일도 하지 않는다. */
        bar.classList.remove('is-slim');
      }
    }, true);
  }

  /* ── 모션 중에는 탭바 축소 상태를 붙잡아 둔다 ──────────────────────────
     탭을 누르면 스크롤이 0 으로 점프하고, 그 점프를 v222 가 '아래로 스크롤'로 읽어
     is-slim 을 켰다 끈다 — 그 18px 이 크로스페이드 한가운데서 바 높이를 바꿨다. */
  var slimFence = { on: false, held: false, want: false };
  function fenceTick() {
    var bar = qs('.rv-tabbar');
    if (!bar) return;
    var slim = bar.classList.contains('is-slim');
    if (inMotion()) {
      if (!slimFence.held) { slimFence.held = true; slimFence.on = slim; slimFence.want = slim; }
      if (slim !== slimFence.on) {                    /* 모션 중 변화 → 붙잡는다 */
        bar.classList.toggle('is-slim', slimFence.on);
        slimFence.want = slim;
      }
    } else if (slimFence.held) {
      slimFence.held = false;
      if (bar.classList.contains('is-slim') !== slimFence.want) bar.classList.toggle('is-slim', slimFence.want);
    }
  }

  /* ── 유령 위쪽 빈 띠 덮개 ──────────────────────────────────────────────
     유령은 '지금 보이던 그 좌표'(r.top)에 서므로, 그 위쪽(머리글 아래 ~ 본문 시작)은
     유령에게는 빈 자리다. 그 틈으로 새 화면의 세그먼트 바가 비쳐 보였다(실측 프레임).
     같은 높이의 바탕 판을 유령 바로 아래 겹으로 깔아 막는다. */
  var cover = null;
  function coverTop(top) {
    if (!(top > 0)) { clearCover(); return; }
    if (!cover) {
      cover = D.createElement('div');
      cover.id = 'sg5V292Cover';
      cover.setAttribute('aria-hidden', 'true');
      cover.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:8;pointer-events:none;' +
        'background:var(--bg,#F7F5F0);-webkit-transform:translateZ(0);transform:translateZ(0)';
      D.body.appendChild(cover);
    }
    cover.style.height = Math.round(top) + 'px';
  }
  function clearCover() {
    if (cover && cover.parentNode) { try { cover.parentNode.removeChild(cover); } catch (e) {} }
    cover = null;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     5) 전환 지점 — 3D 를 세우고, 끝나면 한 번만 다시 켠다
     ═══════════════════════════════════════════════════════════════════════ */
  function beginMotion() {
    motionUntil = Date.now() + MOTION;
    patchSun3d();
    /* 지금 보이던 3D 는 막이 걷힐 때까지 그리지 않는다 */
    if (W.SUN3D && typeof W.SUN3D.setVisible === 'function') {
      sun3dWant = null;
      safe('s3off', function () { W.SUN3D.setVisible(false); });
    }
    clearTimeout(beginMotion.__t);
    beginMotion.__t = setTimeout(function () {
      motionUntil = 0;
      s3Restore();
      /* 미뤄 둔 그리기·다시 재기 — 모션이 끝난 다음 프레임부터 */
      requestAnimationFrame(function () { drainLater(); fenceTick(); safe('cover', clearCover); });
    }, MOTION);
  }

  function wrapSwap() {
    var prev = W.sg5PaneSwap;
    if (typeof prev !== 'function' || prev.__v292) return false;
    W.sg5PaneSwap = function (tab, opts, apply) {
      /* 같은 화면을 다시 여는 호출 — 타일 점프(sg5JumpTo→sg5ExpandAncestors)나
         세그먼트 복원이 탭 전환 '뒤에' 한 번 더 showTab 을 부른다. 그 두 번째 호출이
         방금 세운 유령을 지워 버려(실측: home→biz 한 번에 swap 2회, 두 번째에서 ghost null)
         화면이 크로스페이드 없이 '툭' 바뀌었다. 같은 탭이면 모션 없이 적용만 한다. */
      var cur = D.body.getAttribute('data-rv-tab') || '';
      var curPane = $('pane-' + tab);
      if (cur && cur === tab && curPane && curPane.classList.contains('is-active')) {
        safe('sameApply', function () { apply(tab, opts); });
        return true;
      }
      /* 아직 떼어 둔 화면이면 여기서 붙인다(유령이 덮기 전에) */
      var id = 'pane-' + tab;
      if (pendingMountId === id) {
        cancelPendingMount();
        pendingMountId = '';
        if (W.SG5Lazy && W.SG5Lazy.mount) safe('flushMount', function () { W.SG5Lazy.mount(id, 'swap'); });
      }
      beginMotion();
      var r = prev.call(W, tab, opts, apply);
      /* 유령은 '새 화면의 배치가 끝난 지금'부터 170ms 동안 걷힌다.
         (CSS 애니메이션은 붙는 순간부터 세어, 배치가 긴 프레임에서는
          화면에 한 번도 그려지지 못하고 투명해졌다 — 실측) */
      var g = qs('.rv-pane.v270-ghost');
      if (g) safe('cover', function () {
        /* 유령의 본문은 자기 padding-top 다음에 시작한다 — 그만큼 더 덮어야
           새 화면의 세그먼트 바 밑동이 비치지 않는다. */
        var pad = parseFloat(getComputedStyle(g).paddingTop) || 0;
        coverTop(g.getBoundingClientRect().top + pad);
      });
      else safe('cover', clearCover);
      if (g && !REDUCED) {
        try {
          if (g.__v292ghost && g.__v292ghost.cancel) g.__v292ghost.cancel();
          /* 150ms 선형 — 60ms 에 0.6, 120ms 에 0.2 로 걷힌다.
             유령에는 바탕색이 깔려 있어 겹치는 동안에도 두 화면의 글자가
             같은 무게로 섞이지 않는다(옛 화면 → 새 화면, 한 방향으로만). */
          g.__v292ghost = g.animate([{ opacity: 1 }, { opacity: 0 }],
            { duration: 150, easing: 'linear', fill: 'both' });
          /* 붙잡아 둔 채로 첫 프레임을 기다린다 — 새 화면의 첫 배치가 0.2~0.5초
             걸리면, 그 사이에 걷기 애니메이션이 다 흘러 첫 화면에는 이미
             새 화면만 보였다(실측 프레임: 스크롤 600 전환 = 한 프레임에 끝).
             첫 프레임 직전에 놓아야 '옛 화면 → 새 화면'이 눈에 보인다. */
          g.__v292ghost.pause();
          /* v297 — 걷기 시작을 '본 작업이 끝난 조용한 프레임'까지 미룬다.
             예전에는 다음 rAF 에서 바로 play 해, 500ms 짜리 배치가 도는 동안
             150ms 걷기가 6fps 로 끊겨 흘렀다(실측: 전환 한 번에 프레임 4~6장).
             v297 가 있으면 그쪽이 시점을 잡고, 없으면 예전대로. */
          if (W.SG5V297 && W.SG5V297.revealGhost) {
            safe('v297reveal', function () { W.SG5V297.revealGhost(g.__v292ghost, g); });
          } else {
            (function (an) {
              requestAnimationFrame(function () { try { an.play(); } catch (e) {} });
            })(g.__v292ghost);
          }
        } catch (e) {}
      }
      return r;
    };
    W.sg5PaneSwap.__v292 = 1;
    return true;
  }

  function wrapSub() {
    var prev = W.sg5SubSwap;
    if (typeof prev !== 'function' || prev.__v292) return false;
    W.sg5SubSwap = function (id, opts, apply) {
      beginMotion();
      return prev.call(W, id, opts, apply);
    };
    W.sg5SubSwap.__v292 = 1;
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     6) SG5Nav 의 클릭 훑기 — 전환이 끝난 뒤 한 번
     ═══════════════════════════════════════════════════════════════════════ */
  /* index.html 의 SG5Nav 는 클릭마다 setTimeout(0) 으로 scan()+flush() 를 부른다.
     전환 중에는 문서 3만 노드를 훑어(실측 54ms + rect 수백 회) 모션 첫 프레임과
     겹쳤다. 여기서는 전환 중이면 그 훑기를 조용한 창이 닫힌 뒤로 미룬다. */
  function initNavQuiet() {
    /* SG5Nav 는 자기 setTimeout 을 스스로 잡는다 — 대신 '모션 중'에는 문서가
       잠깐 더러워도 되도록, 훑기 자체를 한 박자 늦추는 편이 안전하다.
       방법: 클릭 이벤트를 캡처 단계에서 한 번 더 받아, 모션 중이면
       SG5Smooth.later 로 '빈 작업'을 걸어 그 사이 scan 이 돌지 않게 한다. */
    var prev = W.__sg5v270Busy;
    W.__sg5v270Busy = function () {
      var b = false;
      if (typeof prev === 'function') { try { b = !!prev(); } catch (e) {} }
      return b || inMotion();
    };
  }

  /* ═══════════════════════════════════════════════════════════════════════
     7) 부팅
     ═══════════════════════════════════════════════════════════════════════ */
  var tries = 0;
  function boot() {
    safe('css', injectCss);
    var a = wrapMount(), b = wrapSwap(), c = wrapSub(), d = patchSun3d();
    if ((!a || !b || !c || !d) && tries++ < 80) setTimeout(boot, 120);
  }
  safe('boot', boot);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { safe('boot2', boot); });
  else setTimeout(function () { safe('boot3', boot); }, 0);
  [600, 1500, 3000, 6000].forEach(function (ms) {
    setTimeout(function () { safe('late', function () { patchSun3d(); wrapMount(); injectCss(); }); }, ms);
  });
  safe('bar', initBar);
  safe('fence', function () {
    var bar = qs('.rv-tabbar');
    if (!bar || !W.MutationObserver) return;
    new MutationObserver(function () { if (inMotion()) fenceTick(); })
      .observe(bar, { attributes: true, attributeFilter: ['class'] });
  });
  safe('nav', initNavQuiet);

  W.SG5V292 = {
    version: 'v292',
    hold: inMotion,
    defer: defer,
    left: function () { return Math.max(0, motionUntil - Date.now()); },
    s3: function () { return { patched: sun3dPatched, want: sun3dWant, inMotion: inMotion() }; }
  };
})();
