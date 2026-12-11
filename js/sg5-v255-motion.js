/* ═══════════════════════════════════════════════════════════════════════════
   v255 · ② 애플식 모션·효과 5종
   ───────────────────────────────────────────────────────────────────────────
   ① 사파리 하단 툴바 자동 축소 — 아래로 내리면 40px 로 줄고 라벨이 사라지고,
      위로 올리면 58px 로 돌아온다(v222 의 is-slim 을 40px·강한 페이드로 조정).
   ② 공유 요소 전환 — v248 이 이미 카드→모달(실거래·속보·속보띠·PDF)을 모프한다.
      v255 는 그 위에 '타일 → 섹션으로 건너뛸 때' 도착 표시(착지 하이라이트)를 더한다.
   ③ 텍스트 마스크 리빌 — 화면 밖에서 처음 들어오는 섹션 제목·부제만 1회 마스크로 열린다.
   ④ 스켈레톤 셔머 → 페이드인 — 실거래·속보·아실 목록이 비어 있는 동안 회색 셔머,
      데이터가 도착하면 opacity 페이드.
   ⑤ 섹션 패럴랙스 — 스티키 목차 바가 스크롤에 따라 미세하게 가라앉는다(정보 지연 없음).
   ───────────────────────────────────────────────────────────────────────────
   · transform / opacity / clip-path 만 만진다. 레이아웃 리플로우 없음.
   · 정보를 늦추는 연출 금지 — 리빌은 '화면 밖에서 처음 들어올 때'만, 시간 0.42초.
   · prefers-reduced-motion 이면 ①~⑤ 모두 즉시 상태로.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v255m) return;
  window.__sg5v255m = 1;

  var D = document, W = window;
  function $(id) { return D.getElementById(id); }
  function qs(s, r) { return (r || D).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function safe(tag, fn) {
    try { return fn(); } catch (e) { if (W.console && console.warn) console.warn('[v255m] ' + tag, e && e.message); }
  }
  var REDUCED = false;
  try { REDUCED = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  var CSS = `
/* ── ① 사파리 툴바 축소 (v222 is-slim 조정) ─────────────────────────── */
html body .rv-tabbar.sg5-liq-bar .rv-tabbar-in{
  height: 58px;
  transition: height .34s var(--sg5-liq-ease, cubic-bezier(.22,1,.36,1)),
              padding .34s var(--sg5-liq-ease, cubic-bezier(.22,1,.36,1)) !important;
}
html body .sg5-liq-bar.is-slim .rv-tabbar-in{ height: 40px !important; padding: 3px 7px !important; }
html body .sg5-liq-bar .rv-tab span{
  transition: opacity .2s ease, max-height .3s var(--sg5-liq-ease, cubic-bezier(.22,1,.36,1)),
              transform .3s var(--sg5-liq-ease, cubic-bezier(.22,1,.36,1)) !important;
}
html body .sg5-liq-bar.is-slim .rv-tab span{ opacity: 0 !important; max-height: 0 !important; transform: translateY(6px) !important; }
html body .sg5-liq-bar.is-slim .rv-tab svg.ic{ transform: scale(1.12) !important; }
html body .sg5-liq-bar.is-slim{ box-shadow: none !important; }

/* ── ② 착지 하이라이트 (타일 → 섹션) ─────────────────────────────────── */
@keyframes v255arrive{
  0%{ box-shadow: 0 0 0 0 rgba(10,132,255,.42), var(--v255-e1, 0 1px 2px rgba(15,23,42,.06)); }
  55%{ box-shadow: 0 0 0 6px rgba(10,132,255,.16), var(--v255-e1, 0 1px 2px rgba(15,23,42,.06)); }
  100%{ box-shadow: 0 0 0 0 rgba(10,132,255,0), var(--v255-e1, 0 1px 2px rgba(15,23,42,.06)); }
}
.v255-arrive{ animation: v255arrive 1.05s cubic-bezier(.22,1,.36,1) 1 both; }

/* ── ③ 텍스트 마스크 리빌 ────────────────────────────────────────────── */
.v255-rv{ clip-path: inset(-2px -2px 104% -2px); opacity: 0; transform: translate3d(0,8px,0);
  will-change: clip-path, transform, opacity; }
.v255-rv.is-in{
  clip-path: inset(-2px -2px -12% -2px); opacity: 1; transform: none;
  transition: clip-path .52s cubic-bezier(.22,1,.36,1), opacity .34s ease, transform .52s cubic-bezier(.22,1,.36,1);
  will-change: auto;
}

/* ── ④ 스켈레톤 셔머 → 페이드인 ───────────────────────────────────────── */
.v255-sk{ position: relative; }
.v255-sk-row{ height: 58px; margin: 0 0 8px; border-radius: 12px; overflow: hidden;
  background: rgba(120,120,128,.12); position: relative; }
:root[data-theme="dark"] .v255-sk-row{ background: rgba(255,255,255,.08); }
.v255-sk-row::after{ content: ""; position: absolute; inset: 0; transform: translateX(-100%);
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.55), transparent);
  animation: v255shimmer 1.15s infinite; }
:root[data-theme="dark"] .v255-sk-row::after{ background: linear-gradient(90deg, transparent, rgba(255,255,255,.09), transparent); }
@keyframes v255shimmer{ to{ transform: translateX(100%); } }
.v255-in > *{ animation: v255fade .36s cubic-bezier(.22,1,.36,1) both; }
@keyframes v255fade{ from{ opacity: 0; transform: translate3d(0,6px,0); } to{ opacity: 1; transform: none; } }

/* ── ⑤ 스티키 목차 바 미세 가라앉기 ──────────────────────────────────── */
.v250-nav{ transition: transform .3s cubic-bezier(.22,1,.36,1), box-shadow .3s ease; }
.v250-nav.is-sub{ transform: scale(.994); transform-origin: 50% 0; }

@media (prefers-reduced-motion: reduce){
  html body .rv-tabbar.sg5-liq-bar .rv-tabbar-in,
  html body .sg5-liq-bar .rv-tab span{ transition: none !important; }
  .v255-rv, .v255-rv.is-in{ clip-path: none !important; opacity: 1 !important; transform: none !important; transition: none !important; }
  .v255-sk-row::after, .v255-in > *, .v255-arrive{ animation: none !important; }
  .v250-nav{ transition: none !important; }
}
`;

  function injectCss() {
    var el = $('sg5V255MotionCss');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V255MotionCss';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== '1') { el.textContent = CSS; el.setAttribute('data-v', '1'); }
  }

  /* ══════════════════════════════════════════════════════════════════════
     ② 착지 하이라이트 — 타일을 누르면 도착한 섹션이 짧게 반짝인다
     ══════════════════════════════════════════════════════════════════════ */
  var JUMP_SEL = '.an-stat, .an-quick, .v250-chip[data-v250-jump], .an-more, .sg5-rank-bar';

  function flash(el) {
    if (!el || REDUCED) return;
    el.classList.remove('v255-arrive');
    void el.offsetWidth;
    el.classList.add('v255-arrive');
    setTimeout(function () { el.classList.remove('v255-arrive'); }, 1150);
  }

  function initArrival() {
    if (initArrival.done) return;
    initArrival.done = 1;
    D.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest(JUMP_SEL) : null;
      if (!t) return;
      var go = t.getAttribute('data-go') || t.getAttribute('data-v250-jump') || '';
      var href = t.getAttribute('href') || '';
      var id = go || (href.charAt(0) === '#' ? href.slice(1) : '');
      if (!id) return;
      var target = $(id);
      if (!target) return;
      setTimeout(function () {
        /* 탭이 바뀌었을 수도 있으니 그때 다시 찾는다 */
        var el = $(id);
        if (el) flash(el);
      }, 420);
    }, { passive: true });
  }

  /* ══════════════════════════════════════════════════════════════════════
     ③ 텍스트 마스크 리빌
     ══════════════════════════════════════════════════════════════════════ */
  function initReveal() {
    if (REDUCED || initReveal.done) return;
    initReveal.done = 1;
    var SEL = '.rv-pane .section > h2, .rv-pane .section > .section-kicker';
    var items = [];

    function collect() {
      qsa(SEL).forEach(function (el) {
        if (el.classList.contains('v255-rv') || el.classList.contains('v255-rev-done')) return;
        if (items.indexOf(el) < 0) items.push(el);
      });
    }

    /* 화면에 처음 들어오는 순간 한 번만 연다.
       IO 대신 직접 재는 이유: 숨은 탭에서 돌아왔을 때 IO 가 안 울려 제목이
       영영 가려지는 사고를 막기 위해서다. 매번 다시 재므로 스스로 낫는다. */
    function paint() {
      /* v273 — 전환 중에는 제목 위치를 재지 않는다(끝나면 한 번) */
      if (window.SG5Smooth && SG5Smooth.pause(paint)) return;
      /* v297 — 전환 창이 열려 있으면 미룬다(v297 가 시점을 잡는다) */
      if (window.SG5V297 && SG5V297.busy()) { SG5V297.defer(paint); return; }
      var vh = W.innerHeight || 800;
      /* v269 — 한 번에 재고 한 번에 쓴다. 예전엔 제목마다 rect 를 재고 그 자리에서
         클래스를 바꿔, 두 번째 제목부터는 매번 문서 전체를 다시 배치했다. */
      var pane = D.querySelector('.rv-pane.is-active');
      var meas = [], ready = 0, below = 0;
      /* v297 — 제목은 문서 순서대로(위→아래) 들어 있다. 화면 아래(vh*0.96)로
         넘어간 첫 제목에서 재기를 멈춘다 — 그 뒤는 모두 더 아래라 결과가 같다.
         30,000px 팬에서 매 스크롤(60~100회/초)마다 119개 rect 를 재던 것이
         전환 5초에 446ms 를 먹던 주범이었다(실측). */
      for (var m = 0; m < items.length; m++) {
        var el0 = items[m];
        if (!el0.isConnected) continue;
        ready++;
        if (el0.classList.contains('is-in') || el0.classList.contains('v255-rev-done')) continue;
        if (pane && !pane.contains(el0)) continue;     /* 숨은 탭은 손대지 않는다 */
        var rm = el0.getBoundingClientRect();
        if (rm.height && rm.top >= vh * 0.96) { below = 1; break; }
        meas.push({ el: el0, r: rm });
      }
      void below;
      /* v276 — 열 것이 남지 않았으면 여기서 끝(스크롤마다 문서를 훑지 않는다) */
      if (!meas.length && ready) { paint.__idle = (paint.__idle || 0) + 1; return; }
      paint.__idle = 0;
      for (var i = 0; i < meas.length; i++) {
        var el = meas[i].el;
        var r = meas[i].r;
        if (!r.height) continue;                       /* 숨은 탭 */
        if (r.bottom <= 40) {                          /* 이미 지나간 제목 — 그냥 보여 준다 */
          el.classList.add('v255-rv');
          el.classList.add('is-in');
          continue;
        }
        if (r.top >= vh * 0.96) {                      /* 아직 아래 — 가려 두고 기다린다 */
          el.classList.add('v255-rv');
          continue;
        }
        if (r.top > 8) {
          el.classList.add('v255-rv');
          (function (node) {
            requestAnimationFrame(function () {
              requestAnimationFrame(function () { node.classList.add('is-in'); });
            });
          })(el);
        } else {
          el.classList.add('v255-rev-done');           /* 화면 맨 위에 걸친 제목은 연출 없이 */
        }
      }
    }

    var raf = 0;
    function kick() {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; paint(); });
    }

    collect();
    paint();
    W.addEventListener('scroll', kick, { passive: true });
    /* 안쪽 스크롤(모달·목록)에서도 같이 — 캡처로 받으면 버블링 없이도 잡힌다 */
    D.addEventListener('scroll', kick, { capture: true, passive: true });
    D.addEventListener('click', function (e) {
      /* 탭·목차 이동 뒤 새 화면의 제목도 같은 규칙으로 */
      setTimeout(function () { collect(); paint(); }, 120);
      setTimeout(function () { collect(); paint(); }, 480);
    }, { passive: true });
    [700, 1800, 3600, 7000].forEach(function (ms) { setTimeout(function () { collect(); paint(); }, ms); });

    /* 마지막 안전장치 — 어떤 이유로든 25초가 지나면 글자는 무조건 보이게 */
    setTimeout(function () {
      qsa('.v255-rv:not(.is-in)').forEach(function (el) { el.classList.add('is-in'); });
    }, 25000);
  }

  /* ══════════════════════════════════════════════════════════════════════
     ④ 스켈레톤 셔머 → 페이드인
     ══════════════════════════════════════════════════════════════════════ */
  var SK = [
    { id: 'dlFeed', rows: 3, h: 66 },
    { id: 'dlTimeline', rows: 3, h: 62 },
    { id: 'asilList', rows: 4, h: 44 }
  ];

  function skeletonFor(cfg) {
    var host = $(cfg.id);
    if (!host || host.getAttribute('data-v255sk')) return;
    if (host.children.length) {
      /* 이미 '불러오는 중' 한 줄이 있으면 그대로 두고, 첫 데이터가 들어올 때 한 번만 페이드 */
      if (!host.getAttribute('data-v255fade') && ('MutationObserver' in W)) {
        host.setAttribute('data-v255fade', '1');
        var startN = host.children.length;
        var mo2 = new MutationObserver(function () {
          if (host.children.length <= startN) return;
          mo2.disconnect();
          host.classList.add('v255-in');
          setTimeout(function () { host.classList.remove('v255-in'); }, 700);
        });
        try { mo2.observe(host, { childList: true }); } catch (e) {}
        setTimeout(function () { try { mo2.disconnect(); } catch (e) {} }, 20000);
      }
      return;
    }
    host.setAttribute('data-v255sk', '1');
    host.classList.add('v255-sk');
    var h = '';
    for (var i = 0; i < cfg.rows; i++) h += '<div class="v255-sk-row" style="height:' + cfg.h + 'px" aria-hidden="true"></div>';
    host.innerHTML = h;

    if (!('MutationObserver' in W)) return;
    var mo = new MutationObserver(function () {
      if (!host.children.length) return;
      if (qs('.v255-sk-row', host)) return;
      mo.disconnect();
      host.removeAttribute('data-v255sk');
      host.classList.remove('v255-sk');
      host.classList.add('v255-in');
      setTimeout(function () { host.classList.remove('v255-in'); }, 600);
    });
    try { mo.observe(host, { childList: true }); } catch (e) {}
    /* 12초 안에 아무것도 안 오면 셔머를 지운다(빈 화면이 더 낫다) */
    setTimeout(function () {
      try { mo.disconnect(); } catch (e) {}
      if (host.getAttribute('data-v255sk')) {
        host.innerHTML = '';
        host.removeAttribute('data-v255sk');
        host.classList.remove('v255-sk');
      }
    }, 12000);
  }

  function initSkeleton() {
    /* 화면 상태를 먼저 찍고(첫 페인트 전), 그다음에 깔아 둔다 */
    SK.forEach(function (c) { safe('sk:' + c.id, function () { skeletonFor(c); }); });
  }

  /* ══════════════════════════════════════════════════════════════════════
     ⑤ 스티키 목차 바 미세 가라앉기
     ══════════════════════════════════════════════════════════════════════ */
  function initParallax() {
    if (initParallax.done) return;
    initParallax.done = 1;
    var raf = 0, last = -1;
    function tick() {
      raf = 0;
      /* v273 — 전환 중에는 내비 class 를 건드리지 않는다 */
      if (window.SG5Smooth && SG5Smooth.pause(tick)) return;
      var y = window.SG5Smooth ? SG5Smooth.y() : (W.pageYOffset || 0);
      if (y === last) return;
      last = y;
      var nav = qs('.rv-pane.is-active .v250-nav');
      if (!nav) return;
      var sub = y > 12;
      if (nav.classList.contains('is-sub') !== sub) nav.classList.toggle('is-sub', sub);
    }
    W.addEventListener('scroll', function () {
      if (REDUCED || raf) return;
      raf = requestAnimationFrame(tick);
    }, { passive: true });
    D.addEventListener('scroll', function () {
      if (REDUCED || raf) return;
      raf = requestAnimationFrame(tick);
    }, { capture: true, passive: true });
  }

  function start() {
    injectCss();
    safe('arrive', initArrival);
    safe('reveal', initReveal);
    safe('sk', initSkeleton);
    safe('par', initParallax);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
  [1200, 3000, 6000].forEach(function (ms) { setTimeout(function () { safe('late', start); }, ms); });
})();
