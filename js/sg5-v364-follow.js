/* ============================================================================
   v364 · 서브탭 바가 지금 보는 구역을 따라간다
   ────────────────────────────────────────────────────────────────────────────
   사용자 요청 (2026-12-14)
     "해당내용으로 스크롤할때 맞춰서 목록표도 따라 움직이면 좋겠어"
     (`시세·뉴스` 전체 목차에서 아래로 내려가면 상단 서브탭 바가 그 구역을 가리키게)

   하는 일
     ① 세로 스크롤·목차 이동으로 화면 위쪽 경계를 지난 섹션을 찾아, 그 섹션이 속한
        서브탭(뉴스·속보 / 분양·빅데이터 / 사업 현황 …)을 알아낸다.
     ② 그 서브탭이 바 안쪽 가운데로 부드럽게 들어오게 가로 스크롤한다
        (scrollTo · inline:center 와 같은 계산).
     ③ 그 서브탭에 `is-here`(은은한 파란 표시)를 준다 — 지금 어느 구간을 지나는지 표시.

   지키는 것
     · `전체`를 보는 중에는 절대 다른 섹션을 숨기지 않는다. is-active(선택)는 건드리지
       않고, is-here(지나가는 구간)만 옮긴다. 서브패널 표시는 기존 showSub 그대로.
     · 손으로 탭을 고르면(v364 의 표시는) 그 탭 기준으로 다시 잡는다.
     · 스크롤 리스너는 프레임당 한 번만 계산한다(스크롤 성능 보호).
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v364follow) return;
  window.__sg5v364follow = 1;

  var D = document;

  var CSS = [
    /* 지나가는 구간 표시 — 크기는 그대로, 색만 은은하게 (레이아웃 흔들림 없음) */
    'html:root body .rv-pane > .rv-subtabs .rv-subtab.is-here{',
    '  background:rgba(10,132,255,.16); border-color:rgba(10,132,255,.55); color:#0A5FBF;',
    '  box-shadow:inset 0 -2px 0 rgba(10,132,255,.85); }',
    'html[data-theme="dark"] body .rv-pane > .rv-subtabs .rv-subtab.is-here{',
    '  background:rgba(76,155,255,.22); border-color:rgba(76,155,255,.55); color:#A8D2FF;',
    '  box-shadow:inset 0 -2px 0 rgba(76,155,255,.9); }',
    /* 지금 고른 탭(전체)은 파란 알약 그대로 — is-here 가 덮지 않게 */
    'html:root body .rv-pane > .rv-subtabs .rv-subtab.is-active{',
    '  background:linear-gradient(135deg,#0EA5E9 0%,#0284C7 100%);',
    '  border-color:transparent; color:#0A1F44; }',
    'html[data-theme="dark"] body .rv-pane > .rv-subtabs .rv-subtab.is-active{',
    '  background:linear-gradient(135deg,#0EA5E9 0%,#0284C7 100%);',
    '  border-color:transparent; color:#0A1F44; }'
  ].join('\n');

  function injectCss() {
    var el = D.getElementById('sg5V364FollowCss');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V364FollowCss';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== 'v364') {
      el.textContent = CSS;
      el.setAttribute('data-v', 'v364');
    }
  }

  function activePane() { return D.querySelector('.rv-pane.is-active'); }

  function subBar() {
    var pane = activePane();
    if (!pane) return null;
    var kids = pane.children, i;
    for (i = 0; i < kids.length; i++) {
      if (kids[i].classList && kids[i].classList.contains('rv-subtabs')) return kids[i];
    }
    return pane.querySelector('.rv-subtabs');
  }

  function tabsOf(bar) { return bar ? [].slice.call(bar.querySelectorAll('[data-subtab]')) : []; }

  /* 지금 화면 위쪽 경계를 지난 마지막 섹션이 속한 서브패널 id */
  function sectionIdAt(line) {
    var pane = activePane();
    if (!pane) return null;
    var secs = pane.querySelectorAll('.section'), cur = null, i;
    for (i = 0; i < secs.length; i++) {
      var el = secs[i];
      if (!el.getClientRects().length) continue;          /* 숨은 섹션은 건너뛴다 */
      var r = el.getBoundingClientRect();
      if (r.height < 2) continue;
      if (r.top <= line) cur = el; else break;            /* DOM 순서 = 화면 순서 */
    }
    if (!cur) {
      /* 아직 첫 섹션 위(화면 맨 위)라면 가장 위에 보이는 섹션을 기준으로 -- 그래야
         처음 열었을 때도 바가 '지금 구간'을 하나는 가리킨다. */
      for (i = 0; i < secs.length; i++) {
        if (!secs[i].getClientRects().length) continue;
        if (secs[i].getBoundingClientRect().height < 2) continue;
        cur = secs[i];
        break;
      }
    }
    if (!cur) return null;
    var sp = cur.closest ? cur.closest('.rv-subpane') : null;
    return sp ? sp.id : null;
  }

  function centerTab(bar, tab) {
    var br = bar.getBoundingClientRect(), tr = tab.getBoundingClientRect();
    if (!br.width) return;
    var target = bar.scrollLeft + (tr.left - br.left) - (br.width - tr.width) / 2;
    var max = Math.max(0, bar.scrollWidth - bar.clientWidth);
    target = Math.max(0, Math.min(max, target));
    if (Math.abs(target - bar.scrollLeft) < 2) return;
    try {
      bar.scrollTo({ left: target, behavior: (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'auto' : 'smooth' });
    } catch (e) { bar.scrollLeft = target; }
  }

  var lastTab = null, lastPane = null;

  function update(force) {
    var bar = subBar();
    if (!bar) return;
    var pane = activePane();
    var paneId = pane ? pane.id : '';
    if (paneId !== lastPane) { lastPane = paneId; lastTab = null; }

    var tabs = tabsOf(bar);
    if (!tabs.length) return;
    var activeTab = bar.querySelector('.rv-subtab.is-active');
    var allMode = !!(activeTab && activeTab.hasAttribute('data-all'));

    var br = bar.getBoundingClientRect();
    /* 바가 sticky 로 붙어 있으면 그 아래, 아직 위에 있으면 화면 위쪽을 기준선으로.
       기준선을 바 아래 56px 로 두면, 바에 살짝 가려진 섹션도 '지금 구간'으로 잡힌다
       (scroll-margin-top 때문에 섹션 윗선이 바 아래 30~40px 에 걸치는 경우가 있다). */
    var line = Math.max(br.bottom, 0) + 56;

    var id = allMode ? sectionIdAt(line) : null;
    var on = null, i;
    for (i = 0; i < tabs.length; i++) {
      var t = tabs[i];
      var hit = !!id && t.getAttribute('data-subtab') === id && !t.hasAttribute('data-all');
      if (t.classList.contains('is-here') !== hit) t.classList.toggle('is-here', hit);
      if (hit) on = t;
    }
    /* 전체 모드가 아니면(개별 탭) 고른 탭을 가운데로 한 번만 */
    if (!on && !allMode && activeTab) on = activeTab;

    if (on && (on !== lastTab || force)) {
      lastTab = on;
      centerTab(bar, on);
    }
  }

  var raf = 0;
  function schedule() {
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = 0; update(false); });
  }

  function reset() { lastTab = null; update(true); }

  /* 탭·서브탭 전환 뒤 다시 잡는다 (기존 함수를 감싸기만 한다) */
  ['rvShowSub', 'rvShowTab'].forEach(function (name) {
    var fn = window[name];
    if (typeof fn !== 'function' || fn.__v364follow) return;
    var wrapped = function () {
      var out = fn.apply(this, arguments);
      setTimeout(reset, 70);
      setTimeout(reset, 380);
      return out;
    };
    wrapped.__v364follow = 1;
    try { window[name] = wrapped; } catch (e) {}
  });

  function boot() {
    injectCss();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('orientationchange', schedule, { passive: true });
    D.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('.rv-subtab') : null;
      if (!t) return;
      setTimeout(reset, 90);
      setTimeout(reset, 420);
    }, true);
    update(true);
    setTimeout(function () { update(true); }, 400);
    setTimeout(function () { update(true); }, 1200);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
