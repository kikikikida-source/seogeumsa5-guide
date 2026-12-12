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

  D.addEventListener('sg5:tabdone', function () { setTimeout(function () { heal('tabdone'); }, 0); });
  try {
    new MutationObserver(function () { heal('tab'); })
      .observe(D.body, { attributes: true, attributeFilter: ['data-rv-tab'] });
  } catch (e) {}
  /* 마지막 안전망 — 활성 화면이 투명하게 굳어 있으면 되살린다 */
  setInterval(function () {
    try { if (D.visibilityState === 'hidden') return; heal('tick'); } catch (e) {}
  }, 700);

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
