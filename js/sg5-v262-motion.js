/* ═══════════════════════════════════════════════════════════════════════════
   v262 · 화면 전환 — 탭 · 세그먼트 · 시트를 아이폰 iOS처럼 잇는다
   ───────────────────────────────────────────────────────────────────────────
   [원인] 무엇이 '갑자기 확' 바뀌게 만들었나 (v262 진단 결과)
     ① 팬(탭) 하나에 애니메이션이 **두 겹**으로 물려 있었다.
        · showTab 이 .sg5-tab-next 를 붙이면  sg5TabInNext 260ms
        · 340ms 뒤 그 클래스를 떼는 순간  테마 기본 apPaneIn 560ms 가 **다시 시작**
        → 화면이 한 번 들어왔다가, 불투명도 0 에서 다시 시작해 900ms 동안 두 번 움직였다.
     ② .rv-pane.is-active > .section 의 스태거(apCardIn, 최대 160ms 지연)도
        같은 이유로 클래스를 떼는 순간 **다시** 돌았다(섹션 20여 개가 한꺼번에 재애니메이션).
     ③ 이전 화면은 display:none 으로 그 프레임에 사라졌다 → 새 화면만 페이드 → '뚝' 끊김.
     ④ .a246-sheet(전체 목차 시트)는 display:none → block 과 동시에 .is-open 을 붙여
        transition 이 시작될 기준값이 없었다 → 시트가 애니메이션 없이 '툭' 나타났다.
   ───────────────────────────────────────────────────────────────────────────
   [해결]
     ① 탭: 애니메이션 '이름'을 하나로 고정 → 클래스가 붙었다 떨어져도 재시작하지 않는다.
        섹션 스태거는 영구히 끈다(팬 모션 하나로 통일 — 레이어 수도 줄어 더 가볍다).
     ② 진짜 크로스페이드: 이전 화면을 그 자리에 '유령(ghost)'으로 남겨 두고
        (absolute + 스크롤만큼 translate, 레이아웃은 그대로라 다시 그리지 않는다)
        새 화면이 그 위에서 320ms 동안 16px 미끄러지며 페이드인 → 겹쳐 넘어간다.
     ③ 세그먼트(서브탭): 이전 서브패널을 화면 그 자리에 fixed 유령으로 남기고
        새 서브패널이 8px 떠오르며 페이드인.
     ④ 시트: display 는 늘 block, 열림은 visibility + transition → 실제로 올라온다.
     ⑤ transform / opacity 만 만진다. 연타하면 진행 중 유령을 즉시 걷고 새로 시작한다.
     ⑥ prefers-reduced-motion 이면 유령·모션 없이 즉시 전환.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v262) return;
  window.__sg5v262 = 1;

  var D = document, W = window;
  function $(id) { return D.getElementById(id); }
  function qs(s, r) { return (r || D).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function safe(n, fn) { try { return fn(); } catch (e) { if (W.console && console.warn) console.warn('[v262] ' + n, e && e.message); } }

  var REDUCED = false;
  try { REDUCED = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  var TAB_ORDER = ['home', 'biz', 'market', 'docs', 'lounge'];
  var DUR = 320;          /* 탭 전환 길이 */
  var SUB_DUR = 260;      /* 세그먼트 전환 길이 */

  var CSS = `
/* ═══ ① 탭(팬) — 애니메이션 하나로 고정, 재시작 없음 ═══════════════════════ */
@keyframes v262PaneIn{
  from{ opacity: 0;   transform: translate3d(var(--v262-dx, 16px), 0, 0); }
  62% { opacity: .88; }
  to  { opacity: 1;   transform: translate3d(0, 0, 0); }
}
/* 이름이 항상 같으므로 .sg5-tab-next 가 붙었다 떨어져도 다시 시작하지 않는다 */
html:root[data-theme] body .rv-pane.is-active,
html:root body .rv-pane.is-active{
  animation: v262PaneIn 320ms cubic-bezier(.22,1,.36,1) both !important;
}
/* 섹션 스태거(apCardIn)는 끈다 — 팬 모션과 겹치고, 클래스가 떨어질 때 다시 돌던 원인 */
html:root[data-theme] body .rv-pane > .section,
html:root[data-theme] body .rv-pane > .rv-free,
html:root body .rv-pane > .section,
html:root body .rv-pane > .rv-free{
  animation: none !important;
}
body.v262-switching .rv-pane.is-active{ will-change: opacity, transform; position: relative; z-index: 3; }

/* ═══ ② 이전 화면 유령 — 그 자리에 남겨 크로스페이드 ═══════════════════════ */
.rv-pane.v262-ghost{
  display: block !important;
  position: absolute !important;
  left: 0 !important; right: 0 !important; top: 0 !important;
  z-index: 2 !important;
  pointer-events: none !important;
  animation: none !important;
  will-change: opacity;
}
/* 전환 중에만 가로 넘침을 막는다(16px 미끄러짐) */
body.v262-switching{ overflow-x: clip; }

/* ═══ ③ 세그먼트(서브탭) ═══════════════════════════════════════════════════ */
@keyframes v262SubIn{
  from{ opacity: 0; transform: translate3d(var(--v262-subdx, 0px), 8px, 0); }
  to  { opacity: 1; transform: translate3d(0, 0, 0); }
}
html:root[data-theme] body .rv-subpane.is-active,
html:root body .rv-subpane.is-active{
  animation: v262SubIn 260ms cubic-bezier(.22,1,.36,1) both !important;
}
body.v262-subsw .rv-subpane.is-active{ will-change: opacity, transform; position: relative; z-index: 3; }
.rv-subpane.v262-ghost-sub{
  display: block !important;
  pointer-events: none !important;
  animation: none !important;
  z-index: 2;
  margin: 0 !important;
}

/* ═══ ④ 시트 — display 는 늘 block, 열림은 visibility + transition ══════════ */
html:root body .a246-sheet{ display: block !important; visibility: hidden; pointer-events: none; }
html:root body .a246-sheet[hidden]{ display: block !important; }
html:root body .a246-sheet.is-open{ visibility: visible; pointer-events: auto; }

/* ═══ ⑤ 아직 모션이 없던 모달 — iOS 시트처럼 ═══════════════════════════════ */
@keyframes v262ScrimIn{ from{ opacity: 0; } to{ opacity: 1; } }
@keyframes v262SheetUp{ from{ opacity: 0; transform: translate3d(0, 26px, 0) scale(.982); } to{ opacity: 1; transform: none; } }
.pdf-modal-backdrop.open{ animation: v262ScrimIn 220ms ease both; }
.pdf-modal-backdrop.open > .pdf-modal{ animation: v262SheetUp 360ms cubic-bezier(.22,1,.36,1) both; }
.news-modal-backdrop.open{ animation: v262ScrimIn 240ms ease both; }
.news-modal-backdrop.open > .news-modal{ animation: v262SheetUp 380ms cubic-bezier(.22,1,.36,1) both; }

/* ═══ ⑥ 움직임 줄이기 ══════════════════════════════════════════════════════ */
@media (prefers-reduced-motion: reduce){
  html:root[data-theme] body .rv-pane.is-active,
  html:root body .rv-pane.is-active,
  html:root[data-theme] body .rv-subpane.is-active,
  html:root body .rv-subpane.is-active,
  .pdf-modal-backdrop.open,
  .pdf-modal-backdrop.open > .pdf-modal,
  .news-modal-backdrop.open,
  .news-modal-backdrop.open > .news-modal{ animation: none !important; }
  html:root body .a246-sheet-card,
  html:root body .a246-sheet-bg{ transition: none !important; }
}
`;

  function injectCss() {
    var el = $('sg5V262Css');
    if (!el) { el = D.createElement('style'); el.id = 'sg5V262Css'; (D.head || D.documentElement).appendChild(el); }
    if (el.getAttribute('data-v') !== 'v262') { el.textContent = CSS; el.setAttribute('data-v', 'v262'); }
  }

  /* ── 방향(탭 순서) → 미세 슬라이드 방향 ───────────────────────────────── */
  function setDir(prev, next) {
    var a = TAB_ORDER.indexOf(prev), b = TAB_ORDER.indexOf(next);
    if (a < 0 || b < 0 || a === b) return 0;
    var dir = b > a ? 1 : -1;
    try { D.documentElement.style.setProperty('--v262-dx', (dir * 16) + 'px'); } catch (e) {}
    return dir;
  }

  /* ── 인라인 스타일 원복 도구 ──────────────────────────────────────────── */
  function keepStyle(el) { if (el.__v262css === undefined) el.__v262css = el.getAttribute('style'); }
  function restoreStyle(el) {
    if (el.__v262css === undefined) return;
    if (el.__v262css === null) el.removeAttribute('style');
    else el.setAttribute('style', el.__v262css);
    el.__v262css = undefined;
  }

  /* ══════════════════════════════════════════════════════════════════════
     ② 탭 전환 — 이전 화면 유령 + 새 화면 크로스페이드
     ══════════════════════════════════════════════════════════════════════ */
  var tabGhost = null, tabTimer = 0;

  function clearTabGhost() {
    clearTimeout(tabTimer); tabTimer = 0;
    if (tabGhost) {
      var el = tabGhost;
      tabGhost = null;
      el.classList.remove('v262-ghost');
      restoreStyle(el);
    }
    D.body.classList.remove('v262-switching');
  }

  /* 유령은 apply() **전에** 만든다 — display:none 이 되면 레이아웃이 버려져
     다시 block 이 될 때 1만 px 를 새로 계산해야 하기 때문. 순서를 지키면
     이미 계산된 레이아웃을 그대로 옮겨 그린다(다시 그리지 않는다). */
  function makeTabGhost(pane, scrollY) {
    if (window.__sg5v332NoGhost) return null;   /* v332 — 유령 없이 전환 */
    keepStyle(pane);
    pane.classList.add('v262-ghost');
    try { pane.style.setProperty('transform', 'translate3d(0,' + (-scrollY) + 'px,0)', 'important'); } catch (e) {}
    D.body.classList.add('v262-switching');
    tabGhost = pane;
    return pane;
  }

  function armTabGhost() {
    clearTimeout(tabTimer);
    tabTimer = setTimeout(function () { safe('ghostEnd', clearTabGhost); }, DUR + 60);
  }

  /* showTab 본문을 감싼다 (index.html 의 showTab 이 이 훅을 먼저 부른다) */
  window.sg5PaneSwap = function (tab, opts, apply) {
    var ghosted = false;
    try {
      var oldPane = qs('.rv-pane.is-active');
      var prev = D.body.getAttribute('data-rv-tab') || '';
      var nextPane = $('pane-' + tab);
      safe('dir', function () { setDir(prev, tab); });
      if (!REDUCED && oldPane && nextPane && prev && prev !== tab && nextPane !== oldPane) {
        if (tabGhost) clearTabGhost();                 /* 연타 — 진행 중이던 유령은 즉시 걷는다 */
        makeTabGhost(oldPane, W.pageYOffset || 0);
        ghosted = true;
      }
      apply(tab, opts);
      if (ghosted) {
        var act = qs('.rv-pane.is-active');
        if (act === tabGhost) { clearTabGhost(); }     /* 같은 화면으로 귀결 — 유령 불필요 */
        else armTabGhost();
      } else {
        D.body.classList.remove('v262-switching');
        if (tabGhost) clearTabGhost();
      }
    } catch (e) {
      safe('paneSwap', function () { apply(tab, opts); });
      if (ghosted) armTabGhost();
    }
    return true;   /* 적용까지 마쳤다 — 호출부는 다시 apply 하지 않는다 */
  };

  /* ══════════════════════════════════════════════════════════════════════
     ③ 세그먼트(서브탭) — 이전 서브패널 유령 + 새 패널 페이드인
     ══════════════════════════════════════════════════════════════════════ */
  var subGhost = null, subTimer = 0;

  function clearSubGhost() {
    clearTimeout(subTimer); subTimer = 0;
    if (subGhost) {
      var el = subGhost;
      subGhost = null;
      el.classList.remove('v262-ghost-sub');
      restoreStyle(el);
    }
    D.body.classList.remove('v262-subsw');
  }

  /* 화면에 보이던 그 자리에 고정(fixed) — 스크롤이 0 으로 돌아가도 그 자리에 남는다 */
  function makeSubGhost(sub) {
    if (window.__sg5v332NoGhost) return false;   /* v332 — 유령 없이 전환 */
    var r = sub.getBoundingClientRect();
    if (!r || !r.height || !r.width) return false;
    keepStyle(sub);
    sub.classList.add('v262-ghost-sub');
    /* 화면 위로 걸쳐 있던 패널은 위로 삐져나간 그대로 두고 화면이 자르게 한다 */
    try {
      sub.style.setProperty('position', 'fixed', 'important');
      sub.style.setProperty('left', r.left + 'px', 'important');
      sub.style.setProperty('top', r.top + 'px', 'important');
      sub.style.setProperty('width', r.width + 'px', 'important');
      sub.style.setProperty('height', Math.max(0, Math.min(r.height, 6000)) + 'px', 'important');
      sub.style.setProperty('overflow', 'hidden', 'important');
    } catch (e) {}
    D.body.classList.add('v262-subsw');
    subGhost = sub;
    return true;
  }

  function armSubGhost() {
    clearTimeout(subTimer);
    subTimer = setTimeout(function () { safe('subEnd', clearSubGhost); }, SUB_DUR + 60);
  }

  window.sg5SubSwap = function (id, opts, apply) {
    var ghosted = false;
    try {
      var btn = qs('[data-subtab="' + id + '"]');
      var pane = btn && btn.closest ? btn.closest('.rv-pane') : null;
      var oldSub = pane ? qs('.rv-subpane.is-active', pane) : null;
      var newSub = pane ? $ (id) : null;
      /* 이미 같은 패널이면 유령 없이 */
      var same = !!(oldSub && (oldSub.id === id || oldSub === newSub));
      safe('subdir', function () {
        if (!pane || !oldSub || !newSub || same) return;
        var list = qsa('.rv-subtab', pane);
        var a = list.indexOf(qs('.rv-subtab.is-active', pane));
        var b = list.indexOf(qs('[data-subtab="' + id + '"]', pane));
        if (a >= 0 && b >= 0 && a !== b) {
          D.documentElement.style.setProperty('--v262-subdx', (b > a ? 8 : -8) + 'px');
        } else {
          D.documentElement.style.setProperty('--v262-subdx', '0px');
        }
      });
      if (!REDUCED && !same && oldSub && newSub) {
        /* v297 — 화면(팬) 자체가 바뀌는 중이면 서브탭 유령을 만들지 않는다.
           타일을 누르면 sg5ExpandAncestors 가 서브탭을 되돌리며 sg5SubSwap 을
           함께 부르는데, 팬 전체를 덮는 유령 위에 서브패널 유령이 또 얹혀
           두 겹의 옛 화면이 겹쳤고(실측 65~80ms 의 rect 계산 포함), 새 화면이
           걷힌 뒤에 낡은 서브패널 그림자만 남는 경우도 있었다. */
        if (W.SG5V297 && W.SG5V297.paneSwitching && W.SG5V297.paneSwitching()) {
          if (subGhost) clearSubGhost();
          ghosted = false;
        } else {
          if (subGhost) clearSubGhost();
          ghosted = makeSubGhost(oldSub);
        }
      }
      apply(id, opts);
      if (ghosted) {
        var actSub = pane ? qs('.rv-subpane.is-active', pane) : null;
        if (actSub === subGhost) clearSubGhost();
        else armSubGhost();
      } else if (subGhost) {
        /* v297 가 팬 전환 중이라고 해서 건너뛴 경우 — 남아 있던 유령만 걷는다 */
        clearSubGhost();
      }
    } catch (e) {
      safe('subSwap', function () { apply(id, opts); });
      if (ghosted) armSubGhost();
    }
    return true;
  };

  /* ══════════════════════════════════════════════════════════════════════
     ④ 안전장치 — 어떤 이유로든 유령이 남아 화면을 덮지 않게
     ══════════════════════════════════════════════════════════════════════ */
  function sweep() {
    if (tabGhost && !D.body.classList.contains('v262-switching')) clearTabGhost();
    if (subGhost && !D.body.classList.contains('v262-subsw')) clearSubGhost();
    /* 유령이 없는데 진행 클래스만 남아 있으면(어떤 예외로든) 걷는다 */
    if (!tabGhost && D.body.classList.contains('v262-switching')) D.body.classList.remove('v262-switching');
    if (!subGhost && D.body.classList.contains('v262-subsw')) D.body.classList.remove('v262-subsw');
    qsa('.rv-pane.v262-ghost').forEach(function (el) { if (el !== tabGhost) { el.classList.remove('v262-ghost'); restoreStyle(el); } });
    qsa('.rv-subpane.v262-ghost-sub').forEach(function (el) { if (el !== subGhost) { el.classList.remove('v262-ghost-sub'); restoreStyle(el); } });
  }

  /* 탭이 바뀐 뒤 오래 남은 유령은 700ms 안에 반드시 걷는다 */
  D.addEventListener('visibilitychange', function () { if (D.hidden) { clearTabGhost(); clearSubGhost(); } });
  W.addEventListener('pagehide', function () { clearTabGhost(); clearSubGhost(); });
  setInterval(function () { safe('sweep', sweep); }, 2500);

  function start() {
    injectCss();
    /* 이전 세대의 탭 모션(방향 클래스 + 10px 패럴랙스)은 v262 가 대신한다.
       방향 계산·포커스 해제·진행 클래스만 남기고 애니메이션은 CSS 한 겹으로. */
    safe('motion', function () {
      window.sg5TabMotion = function (prev, next) {
        try {
          if (!prev || prev === next || REDUCED) return;
          setDir(prev, next);
          var act = D.activeElement;
          if (act && act !== D.body && act.blur) {
            var oldPane = $('pane-' + prev);
            if (oldPane && oldPane.contains(act)) { try { act.blur(); } catch (e) {} }
          }
          D.body.classList.add('sg5-tab-moving');
          clearTimeout(start.__t);
          start.__t = setTimeout(function () { D.body.classList.remove('sg5-tab-moving'); }, DUR + 20);
        } catch (e) {}
      };
    });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
  [600, 1600, 3200].forEach(function (ms) { setTimeout(function () { safe('late', start); }, ms); });
})();
