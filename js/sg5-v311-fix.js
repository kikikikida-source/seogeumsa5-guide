/* ============================================================================
   v311 (2026-12-12) — 앱 전역 수정 2건

   ① 홈 복귀 시 #pane-home 이 비어 보임 (v309/v310 라이브 검증에서 발견)
      원인: 탭을 떠날 때 옛 화면(#pane-home)이 '유령'이 되어 Web Animations 로
      opacity 1 → 0 (fill:'both') 을 걸린다. 그 애니메이션이 끝난 뒤에도 요소에
      붙은 채 남아, 홈으로 돌아오면 is-active 인데 opacity 0 으로 굳는다
      (실측: getAnimations() → [{playState:'finished', fill:'both'}]).
      대응: 활성 화면에 남은 '페이드 아웃' 애니메이션을 취소하고, 그래도
      opacity 가 1 미만이면 .v311-show 로 한 번 더 보이게 한다.

   ② 태그 카드 '일조'(data-v252go="sun3d") 를 누르면 확인 화면으로 이동한 뒤
      곧바로 전체화면 3D 단지투어를 연다(사용자 요청 — 직방처럼 바로 3D).
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v311fix) return;
  window.__sg5v311fix = 1;
  var D = document;

  var css = D.getElementById('sg5V311Css');
  if (!css) { css = D.createElement('style'); css.id = 'sg5V311Css'; (D.head || D.documentElement).appendChild(css); }
  css.textContent = 'html body .rv-pane.is-active.v311-show{opacity:1!important;visibility:visible!important}';

  function isFadeOut(a) {
    try {
      var kf = a.effect && a.effect.getKeyframes ? a.effect.getKeyframes() : null;
      if (!kf || kf.length < 2) return false;
      var first = kf[0], last = kf[kf.length - 1];
      return first.opacity !== undefined && String(last.opacity) === '0';
    } catch (e) { return false; }
  }

  function heal(where) {
    var p = D.querySelector('.rv-pane.is-active');
    if (!p) return;
    /* v332 — 전환 창 안에서는 getAnimations() 로 팬 전체 애니메이션을 훑지 않는다
       (12,000노드 화면에서 184ms 실측). 창이 닫힌 뒤 한 번 돌면 충분하다. */
    if (window.__sg5v332Hold && window.__sg5v332Hold(heal, this, arguments)) return;
    var touched = false;
    /* v354 — 이 함수의 목적은 '투명하게 굳은 화면 되살리기'다. 투명하지 않으면
       팬 전체(9,000노드)의 getAnimations() 를 부를 이유가 없다(실측 688ms).
       먼저 opacity 한 값만 보고, 실제로 굳었을 때만 애니메이션을 훑는다. */
    var opNow = 1;
    try { opNow = parseFloat(getComputedStyle(p).opacity); } catch (e) { opNow = 1; }
    if (isFinite(opNow) && opNow >= 0.5) {
      /* 0.82→1 페이드 인(v332) 중에도 잠깐 0.98 아래로 내려간다 — '굳은 화면'은 0 에 가깝다 */
      if (p.classList.contains('v311-show')) p.classList.remove('v311-show');
      return false;
    }
    try {
      var list = p.getAnimations ? p.getAnimations() : [];
      for (var i = 0; i < list.length; i++) {
        var a = list[i];
        if (!isFadeOut(a)) continue;
        if (a.playState === 'finished' || a.playState === 'paused' || a.playbackRate === 0) {
          try { a.cancel(); } catch (e) {}
          touched = true;
        }
      }
    } catch (e) {}
    var op = 1;
    try { op = parseFloat(getComputedStyle(p).opacity); } catch (e) { op = 1; }
    if (isFinite(op) && op < 0.98) {
      try { p.style.removeProperty('opacity'); } catch (e) {}
      p.classList.add('v311-show');
      touched = true;
      window.__sg5v311Healed = (window.__sg5v311Healed || 0) + 1;
    } else if (p.classList.contains('v311-show')) {
      p.classList.remove('v311-show');
    }
    return touched;
  }

  /* v354 — heal 은 '투명하게 굳은 화면'을 되살리는 안전망이다. 급할 일이 아니므로
     전환이 끝나고 손이 멎은 뒤(유휴)에만 본다. 예전에는 탭 속성이 바뀔 때마다,
     그리고 700ms 마다 활성 팬(9,000노드)에 getComputedStyle 을 걸어
     스타일 재계산을 통째로 다시 했다(실측 688~860ms — 전환에서 가장 비싼 한 덩어리). */
  function healIdle(where) {
    var run = function () {
      try { if (D.visibilityState === 'hidden') return; if (window.SG5Sched && window.SG5Sched.busy()) return; heal(where); } catch (e) {}
    };
    if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 1500 });
    else setTimeout(run, 400);
  }
  D.addEventListener('sg5:tabdone', function () { setTimeout(function () { healIdle('tabdone'); }, 700); });
  try {
    new MutationObserver(function () { setTimeout(function () { healIdle('tab'); }, 800); })
      .observe(D.body, { attributes: true, attributeFilter: ['data-rv-tab'] });
  } catch (e) {}
  /* 마지막 안전망 */
  setInterval(function () { healIdle('tick'); }, 3000);

  /* ② 태그 카드 '일조' → 3D 단지투어 */
  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var c = t.closest('.v252-tagcard[data-v252go]');
    if (!c) return;
    if (c.getAttribute('data-v252go') !== 'sun3d') return;
    setTimeout(function () {
      try { if (window.sg5Sun3d && window.sg5Sun3d.open) window.sg5Sun3d.open(); } catch (err) {}
    }, 780);
  }, true);

  window.SG5V311 = { heal: heal, version: 'v311' };
})();
