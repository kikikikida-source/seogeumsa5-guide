/* ═══════════════════════════════════════════════════════════════════════════
   v356 · 쾌적함 2차 ③ — 첫 화면에 필요 없는 무거운 모듈은 '그 화면에 들어갈 때' 받는다
   ───────────────────────────────────────────────────────────────────────────
   [실측 v355.2 · 390×844 · CPU 4배 · 콜드(서비스워커 차단)·4배속]
     처음 받는 양 7.56MB 중 스크립트 1.69MB · 그중 첫 화면에 쓰지 않는 것
       js/sg5-glossary-extra.js   556KB (63KB 전송) — 용어사전 화면(#glossary)에서만 쓴다
       js/sg5-v320-sun3d.js       699KB (241KB 전송) — 3D 일조량을 열 때만 쓴다(→ 마운트 모듈이 처리)
   [어떻게]
     · 용어사전 확장 데이터: 문서 파싱을 막던 <script>(본문 26,035행)를 걷어내고,
         ⓐ 자료 탭(#pane-docs)으로 들어가거나  ⓑ '#glossary' 로 이동하거나
         ⓒ 첫 화면이 조용해진 뒤(유휴, 데이터 절약 모드 제외)  받는다.
       받은 뒤에는 용어 칩·개수·본문 용어 목록을 다시 그린다(117개 → 1,147개).
     · 3D 페이로드는 js/sg5-v320-sun3d-mount.js 가 직접 처리한다(카드/스피너는 그대로).
     · 이미지: 화면 밖 큰 그림(퀴즈 캐릭터 3장 · 신문 사진)은 loading="lazy".
   [안전장치]
     · 실패해도 페이지는 그대로 돈다(기존 117개 사전으로 동작). 다시 부르면 재시도한다.
     · ?nov356=1 로 이 모듈만 끌 수 있다(그때는 예전처럼 처음부터 받는다).
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v356lite) return;
  window.__sg5v356lite = 1;
  try { if (/[?&]nov356=1/.test(location.search)) return; } catch (e) {}

  var W = window, D = document;
  var GLOSS = '/js/sg5-glossary-extra.js?v=191';
  var state = {};          /* src → 'done' | [callbacks] */

  function load(src, cb) {
    var s = state[src];
    if (s === 'done') { if (cb) { try { cb(true); } catch (e) {} } return; }
    if (s) { if (cb) s.push(cb); return; }
    state[src] = cb ? [cb] : [];
    var done = false;
    function fire(ok) {
      if (done) return;
      done = true;
      var list = state[src] || [];
      state[src] = ok ? 'done' : null;
      for (var i = 0; i < list.length; i++) { try { list[i](ok); } catch (e) {} }
    }
    try {
      var el = D.createElement('script');
      el.src = src;
      el.async = true;
      el.onload = function () { fire(true); };
      el.onerror = function () { fire(false); };
      (D.head || D.documentElement).appendChild(el);
      setTimeout(function () { if (!done) fire(true); }, 12000);   /* 조용한 실패 방지 */
    } catch (e) { fire(false); }
  }

  /* ── 1) 용어사전 확장 데이터 ───────────────────────────────────────────── */
  var glLoading = 0, glQueue = [];
  function redraw() {
    try { if (typeof W.renderGlossChips === 'function') W.renderGlossChips(); } catch (e) {}
    try { if (typeof W.sg5TermListRefresh === 'function') W.sg5TermListRefresh(); } catch (e) {}
  }
  function glossary(cb) {
    if (W.SG5_GLOSSARY_EXTRA) { redraw(); if (cb) { try { cb(true); } catch (e) {} } return; }
    if (glLoading) { if (cb) glQueue.push(cb); return; }
    glLoading = 1;
    if (cb) glQueue.push(cb);
    load(GLOSS, function (ok) {
      glLoading = 0;
      var list = glQueue; glQueue = [];
      if (ok && W.SG5_GLOSSARY_EXTRA) redraw();
      for (var i = 0; i < list.length; i++) { try { list[i](ok && !!W.SG5_GLOSSARY_EXTRA); } catch (e) {} }
    });
  }
  W.sg5LoadGlossary = glossary;

  /* 자료 탭으로 들어갈 때 */
  function onTab() {
    if ((D.body.getAttribute('data-rv-tab') || '') === 'docs') glossary();
  }

  /* '#glossary' 로 들어가는 모든 길(링크·목차·검색)을 잡는다 */
  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var a = t.closest('a[href="#glossary"],[data-go="glossary"],a[href$="#glossary"]');
    if (a) { glossary(); return; }
  }, true);

  /* ── 2) 첫 화면이 조용해진 뒤 미리 받아 둔다(검색·본문 용어가 바로 쓰도록) ──
     v401 — 'load 직후 유휴'에 자동으로 받던 것을 "사용자가 처음 화면을 만지거나 굴릴 때"로
     미뤘다. 첫 로드 때 받는 양을 줄이면서도, 화면을 읽기 시작한 사람에게는
     곧 확장 사전이 준비된다(본문 용어 밑줄·검색이 그대로 1,147개). */
  function idleGlossary() {
    try {
      var c = navigator.connection || {};
      if (c.saveData) return;
      if (c.effectiveType && /(^|-)2g$/.test(c.effectiveType)) return;
    } catch (e) {}
    glossary();
  }

  function armIdle() {
    var fired = 0;
    function once() {
      if (fired) return;
      fired = 1;
      setTimeout(idleGlossary, 700);
    }
    ['pointerdown', 'touchstart', 'keydown', 'wheel'].forEach(function (ev) {
      W.addEventListener(ev, once, { passive: true, once: true });
    });
  }

  function boot() {
    if (D.body && W.MutationObserver) {
      try {
        new MutationObserver(onTab).observe(D.body, { attributes: true, attributeFilter: ['data-rv-tab'] });
      } catch (e) {}
      onTab();
    }
    if (D.readyState === 'complete') armIdle();
    else W.addEventListener('load', armIdle, { once: true });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
