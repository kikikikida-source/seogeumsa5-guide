/* ═══════════════════════════════════════════════════════════════════════════
   v270 · 화면 전환 — '우당탕' 없이 한 화면에서 다음 화면으로
   ───────────────────────────────────────────────────────────────────────────
   [v268 라이브 실측, 390×844 · PerformanceObserver(layout-shift/longtask) + rAF]
     home→biz      CLS 0.322  긴 작업 1,603ms(최대 812ms)  프레임 최대 917ms
     biz→market    CLS 0.001  긴 작업   588ms(최대 240ms)  프레임 최대 283ms
     market→docs   CLS 0.000  긴 작업 1,561ms(최대 842ms)  프레임 최대 867ms
     lounge→home   CLS 0.310  긴 작업   523ms(최대 301ms)  프레임 최대 450ms
     biz→docs@600  CLS 0.011  긴 작업 1,002ms(최대 466ms)  프레임 최대 600ms
     세그먼트 biz→계산  긴 작업 1,677ms(최대 1,371ms)      프레임 최대 1,517ms
   ───────────────────────────────────────────────────────────────────────────
   [원인]
     ① 홈에만 있는 '위쪽 띠'(자주 쓰는 메뉴 260px + 인기 순위 44px = 340px)가
        rvPanes **바깥**에 있어서, 홈을 벗어나거나 돌아올 때 본문 전체가 340px 튀었다.
        (index.html: 그 두 블록을 #pane-home 안으로 옮겼다 → 이제 모든 탭의 본문 시작이 같다)
     ② 이전 화면 유령을 apply 뒤 rAF 에서 다시 정렬했다(실측 179ms 뒤 +340px 이동).
        화면이 한 번 보인 다음에 340px 미끄러지므로 그 자체가 CLS 0.32 였다.
        → 이제 유령을 '처음 놓는 그 프레임'에 화면 좌표에 그대로 고정한다(움직이지 않는다).
     ③ 문단 '자세히' 판단(decideDescs)이 문단마다 읽기/쓰기를 번갈아 하며
        2~3만 노드 문서를 수백 번 다시 배치했다(최대 1.37초).
        → index.html 에서 두 단계(전부 읽고 → 전부 쓰기)로 바꿨다.
     ④ 시트 감시·눈 입자 탐색이 body 의 모든 변경마다 문서 전체 배치를 강제했다(60~90ms).
        → index.html·sg5-v252-ice.js 에서 시트/넘치는 레일만 보게 줄였다.
   ───────────────────────────────────────────────────────────────────────────
   [이 화면이 하는 일]
     · 탭: 이전 화면을 지금 보이던 그 좌표에 고정해 두고 230ms 동안 부드럽게 걷는다
           (position:fixed + opacity — 레이아웃을 건드리지 않는다).
           새 화면은 아래에서 10px 떠오르며 300ms 동안 자리를 잡는다(iOS 감속 곡선).
     · 연타(홈→사업→시세): 진행 중이던 유령은 그 자리에서 즉시 걷고 새로 시작한다.
       유령은 260ms 안에 반드시 사라지고, 탭을 벗어나거나 화면이 숨겨지면 바로 걷는다.
     · 타일(data-go)로 다른 탭 섹션에 건너뛸 때는 도착 자리로 먼저 옮긴 뒤 화면을 연다.
     · 전환 중에는 무거운 계측(decideDescs·시트 감시)을 미룬다(__sg5v270Busy).
     · 움직임 줄이기(prefers-reduced-motion): 유령·모션 없이 즉시.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v270) return;
  window.__sg5v270 = 1;

  var D = document, W = window;
  function $(id) { return D.getElementById(id); }
  function qs(s, r) { return (r || D).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function safe(n, fn) { try { return fn(); } catch (e) { if (W.console && console.warn) console.warn('[v270] ' + n, e && e.message); } }

  var REDUCED = false;
  try { REDUCED = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  var DUR = 300;        /* 새 화면이 자리 잡는 시간 */
  var OUT = 230;        /* 이전 화면이 걷히는 시간 */

  /* 전환 중 표시 — 다른 모듈의 무거운 계측을 미루는 데 쓴다 */
  var busyUntil = 0;
  window.__sg5v270Busy = function () { return busyUntil > 0 && Date.now() < busyUntil; };

  var CSS = `
/* ── 새 화면: 아래에서 10px 떠오르며 자리 잡는다 ───────────────────────── */
@keyframes v270PaneIn{
  from{ opacity: 0; transform: translate3d(0, 10px, 0); }
  to  { opacity: 1; transform: translate3d(0, 0, 0); }
}
/* v262 의 v262PaneIn(16px·320ms)을 같은 이름 자리를 빌려 대체한다 */
html:root[data-theme] body .rv-pane.is-active,
html:root body .rv-pane.is-active{
  animation: v270PaneIn 300ms cubic-bezier(.2,.9,.24,1) both !important;
}
body.v270-switching .rv-pane.is-active{ will-change: opacity, transform; z-index: 3; position: relative; }

/* ── 이전 화면: 보이던 그 좌표에 못 박아 두고 투명하게 걷는다 ───────────
   position:absolute(레이아웃은 그대로) + transform(합성만) — 안쪽 내용은 다시
   배치되지 않는다. fixed 로 띄우면 sticky 내비가 흐트러져 내용이 66px 밀렸다(실측). */
@keyframes v270GhostOut{
  from{ opacity: 1; }
  to  { opacity: 0; }
}
.rv-pane.v270-ghost{
  display: block !important;
  position: fixed !important;
  top: 0 !important;
  margin: 0 !important;
  z-index: 2 !important;
  pointer-events: none !important;
  overflow: hidden !important;
  animation: v270GhostOut 230ms linear both !important;
  will-change: opacity;
  transform-origin: 50% 20%;
}
body.v270-switching{ overflow-x: clip; }

/* ── 홈의 '자주 쓰는 메뉴' 위 여백을 팬 안에 가둔다 ──────────────────────
   margin-top 이 팬 밖으로 빠져나가면(rvPanes 137→151) 홈으로 올 때 본문이 14px 튄다. */
html:root body #pane-home{ padding-top: 14px !important; }
html:root body #pane-home #anQuick{ margin-top: 0 !important; }

/* ── 손끝 반응: 탭바는 누르는 즉시 살짝 들어간다 ─────────────────────── */
.rv-tabbar .rv-tab{
  transition: transform .2s cubic-bezier(.2,.9,.24,1), opacity .2s ease, color .2s ease;
  -webkit-tap-highlight-color: transparent;
}
.rv-tabbar .rv-tab:active{ transform: scale(.9); transition-duration: .09s; }

@media (prefers-reduced-motion: reduce){
  html:root[data-theme] body .rv-pane.is-active,
  html:root body .rv-pane.is-active{ animation: none !important; }
  .rv-pane.v270-ghost{ animation: none !important; }
  .rv-tabbar .rv-tab:active{ transform: none !important; }
}
`;
  function injectCss() {
    var el = $('sg5V270Css');
    if (!el) { el = D.createElement('style'); el.id = 'sg5V270Css'; (D.head || D.documentElement).appendChild(el); }
    if (el.getAttribute('data-v') !== 'v270') { el.textContent = CSS; el.setAttribute('data-v', 'v270'); }
  }

  /* ── 인라인 스타일 원복 ─────────────────────────────────────────────────── */
  function keep(el) { if (el.__v270style === undefined) el.__v270style = el.getAttribute('style'); }
  function restore(el) {
    if (el.__v270style === undefined) return;
    if (el.__v270style === null) el.removeAttribute('style');
    else el.setAttribute('style', el.__v270style);
    el.__v270style = undefined;
  }

  var ghost = null, ghostTimer = 0, ghostT = 0, ghostScroll = 0;

  function clearGhost() {
    clearTimeout(ghostTimer); ghostTimer = 0;
    if (ghost) {
      var el = ghost; ghost = null;
      /* v297 — 유령을 지울 때 사라지는 상자가 '레이아웃 시프트'로 계측되지 않게
         한 프레임 먼저 감춘다(이미 투명도 0 이라 눈에 보이는 변화는 없다).
         감추는 프레임과 지우는 프레임을 나누면, 지우는 순간의 비교 대상은
         '이미 보이지 않던' 유령이라 시프트 원천에서 빠진다. */
      try { el.style.setProperty('visibility', 'hidden', 'important'); } catch (e0) {}
      requestAnimationFrame(function () {
        /* 그사이 연타로 같은 팬이 다시 유령이 됐으면 손대지 않는다 */
        if (el.classList.contains('v270-ghost')) return;
        el.classList.remove('v270-ghost', 'v270-ghost-abs');
        restore(el);
      });
    }
    D.body.classList.remove('v270-switching');
  }

  /* 이전 화면을 '지금 보이던 그 자리'에 고정한다.
     position:fixed + transform — 화면 좌표에 그대로 못 박히므로 apply 뒤에
     다시 잴 필요가 없다(다시 재면 그 강제 배치가 100ms 를 먹고, 늦게 옮기면 화면이 튄다). */
  function makeGhost(pane) {
    /* v332 — 전환을 '유령 없이' 한다(이전 화면은 마지막 프레임 그대로 남아 있다) */
    if (window.__sg5v332NoGhost) return false;
    var r;
    try { r = pane.getBoundingClientRect(); } catch (e) { return false; }
    if (!r || !r.height || !r.width) return false;
    /* v297 — 이미 유령이면 다시 만들지 않는다.
       한 번의 탭에서 sg5PaneSwap 이 두 번 불리면(타일 점프 뒤 서브탭 복원 등)
       두 번째 호출이 스크롤이 0 으로 돌아간 뒤의 좌표로 유령을 다시 못 박아,
       걷히던 옛 화면이 137px 위로 튀었다. */
    if (pane.classList.contains('v270-ghost')) return true;
    keep(pane);
    /* 화면에 보이는 만큼만 그린다 — 9,000px 짜리 층은 래스터화 비용이 크고,
       승격된 층이 칠해지지 않아 유령이 안 보이는 일이 있었다(실측).
       v292 — 스크롤한 화면에서 r.top 이 음수일 때(예: -1,474px) 높이를 innerHeight 로
       잡으면 층이 화면 위(-1,474~-630)에 통째로 서서 **이전 화면이 아예 보이지 않았다**.
       그 상태로 새 화면이 나타나니 사용자에게는 '갑자기 확 바뀌는' 전환이었다(실측).
       높이는 'r.top 에서 화면 아래 끝까지' — min(층 높이, innerHeight - r.top). */
    /* v297 — 상자를 '화면에 보이던 그 사각형'에 맞춘다.
       예전에는 top:0 + translateY(r.top) 고정이라, 스크롤하지 않은 화면에서
       상자가 0~844(머리글 137px 까지)를 덮었다. 보이던 자리는 137~844 였으므로
       브라우저의 LayoutShift 는 '137px 위로 튀었다'고 보고했고(CLS 0.92),
       칠하는 층도 화면보다 위로 넘쳐 있었다.
       이제 위쪽도 잘라 top = max(0, r.top), 높이 = 화면 아래까지 — 상자가
       보이던 사각형과 정확히 같아 계측에 잡히지 않는다. */
    var top0 = Math.round(r.top);
    var boxTop = Math.max(0, top0);
    var vh = Math.max(120, (W.innerHeight || 800) - boxTop);
    try {
      pane.style.setProperty('width', Math.round(r.width) + 'px', 'important');
      pane.style.setProperty('height', Math.min(Math.round(r.height), vh) + 'px', 'important');
      pane.style.setProperty('left', Math.round(r.left) + 'px', 'important');
      pane.style.setProperty('top', boxTop + 'px', 'important');
      pane.style.setProperty('transform', 'translate3d(0,' + (top0 - boxTop) + 'px,0)', 'important');
    } catch (e) {}
    pane.classList.add('v270-ghost');
    D.body.classList.add('v270-switching');
    ghost = pane;
    return true;
  }

  function armGhost() {
    clearTimeout(ghostTimer);
    /* v292 — 유령은 투명해질 뿐 화면을 막지 않는다(pointer-events:none).
       그런데 260ms 뒤에 곧바로 지우면, 새 화면의 첫 배치가 길게 걸린 프레임
       (실측 500ms)에서는 유령이 한 번도 그려지지 못하고 사라졌다. 여유를 두고
       걷는다 — 걷히는 것은 230ms 애니메이션이 이미 맡는다. */
    ghostTimer = setTimeout(function () { safe('ghostEnd', clearGhost); }, OUT + 760);
  }

  /* ── 홈 전용 상단 밴드(자주 쓰는 메뉴·인기 순위)를 팬의 맨 앞으로 ──────────
     다른 모듈이 화면을 만들며 섹션을 #pane-home 맨 앞에 끼워 넣기 때문에,
     자리만 옮겨 두면 순서가 뒤집힌다. 부팅 직후 몇 번 확인해 제자리에 둔다. */
  function orderHomeBand() {
    var pane = $('pane-home'), q = $('anQuick'), r = $('sg5RankBar');
    if (!pane || !q || !r || q.parentNode !== pane) return;
    if (pane.firstElementChild === q) return;
    try { pane.insertBefore(r, pane.firstElementChild); pane.insertBefore(q, r); } catch (e) {}
  }

  /* ── 타일(data-go)로 다른 탭 섹션에 건너뛸 때의 도착 자리 ─────────────── */
  var pendingGo = null;
  function initGo() {
    function mark(e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-go]') : null;
      if (!t) return;
      var id = t.getAttribute('data-go');
      if (id) pendingGo = { id: id, at: Date.now() };
    }
    D.addEventListener('pointerdown', mark, { passive: true, capture: true });
    D.addEventListener('click', mark, { passive: true, capture: true });
  }

  /* ── showTab 이 부르는 자리 — v262·v265 의 겹을 대신한다 ───────────────── */
  function start() {
    if (!D.body || !D.getElementById('rvPanes')) return false;
    injectCss();

    W.sg5PaneSwap = function (tab, opts, apply) {
      injectCss();
      var did = false;
      try {
        var oldPane = qs('.rv-pane.is-active');
        var prev = D.body.getAttribute('data-rv-tab') || '';
        var nextPane = $('pane-' + tab);
        var away = !!(oldPane && nextPane && prev && prev !== tab && nextPane !== oldPane);
        if (!REDUCED && away) {
          if (ghost) clearGhost();                 /* 연타 — 이전 유령은 즉시 걷는다 */
          did = makeGhost(oldPane);
        }
        busyUntil = Date.now() + DUR + 80;

        apply(tab, opts);

        /* 타일로 건너뛴 경우: 화면이 그려지기 전에 도착 자리로 옮긴다 */
        if (pendingGo && (Date.now() - pendingGo.at) < 900 && opts && opts.scroll === false) {
          var target = null;
          try { target = $(pendingGo.id); } catch (e) {}
          if (target && target.getClientRects().length > 0 && typeof W.sg5JumpNow === 'function') {
            safe('preJump', function () { W.sg5JumpNow(target); });
          }
          pendingGo = null;
        }

        var act = qs('.rv-pane.is-active');
        if (did && act !== ghost) armGhost();
        else if (did) clearGhost();                /* 같은 화면으로 돌아왔다 */
        else if (ghost) clearGhost();

        /* 전환이 끝난 뒤 무거운 계측을 한 번만 다시 돌린다 */
        clearTimeout(start.__after);
        start.__after = setTimeout(function () {
          busyUntil = 0;
          safe('after', function () {
            D.dispatchEvent(new CustomEvent('sg5:tabdone', { detail: { tab: tab } }));
          });
        }, DUR + 40);
      } catch (e) {
        safe('paneSwap', function () { apply(tab, opts); });
        if (ghost) armGhost();
      }
      return true;    /* 적용까지 마쳤다 — 호출부는 다시 apply 하지 않는다 */
    };

    /* 안전장치: 유령이 어떤 이유로든 남아 화면을 덮지 않게 */
    function sweep() {
      if (ghost && !ghost.classList.contains('v270-ghost')) { ghost = null; }
      if (ghost && !ghost.isConnected) { ghost = null; D.body.classList.remove('v270-switching'); }
      qsa('.rv-pane.v270-ghost').forEach(function (el) {
        if (el === ghost) return;
        el.classList.remove('v270-ghost', 'v270-ghost-abs');
        restore(el);
      });
      if (!ghost && D.body.classList.contains('v270-switching')) D.body.classList.remove('v270-switching');
      if (busyUntil && Date.now() > busyUntil + 2000) busyUntil = 0;
    }
    setInterval(function () { safe('sweep', sweep); }, 900);

    D.addEventListener('visibilitychange', function () { if (D.hidden) clearGhost(); });
    W.addEventListener('pagehide', clearGhost);
    initGo();
    safe('homeBand', orderHomeBand);
    [80, 400, 1200, 3000].forEach(function (ms) { setTimeout(function () { safe('homeBand', orderHomeBand); }, ms); });
    return true;
  }

  if (!start()) {
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
    else setTimeout(start, 0);
  }

  W.sg5V269 = { version: 'v270', busy: function () { return window.__sg5v270Busy(); } };
})();
