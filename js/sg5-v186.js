/* ═══════════════════════════════════════════════════════════════════════════
   v186 · 120Hz 애니메이션 패스
   ───────────────────────────────────────────────────────────────────────────
   1) 합성 불가 애니메이션 제거 — box-shadow·filter 를 움직이던 keyframes 를
      transform·opacity 로 교체 (그림자 대신 정적 레이어 + 확대/페이드)
   2) 스크롤 프레임 보호 — 스크롤 중에는 모든 애니메이션 정지 + 유리(blur) 해제
      범위를 섹션 → 사이트 전체로 확장
   3) 스크롤 진행바 — width(레이아웃) → transform:scaleX (합성 전용)
      값이 바뀌는 진행바도 scaleX 로 옮겨 레이아웃 재계산을 없앰
   4) 화면 밖 무한 애니메이션 정지 (IntersectionObserver)
   5) will-change 남용 정리 — 상시 걸린 레이어 승격 제거
   6) prefers-reduced-motion · 고대비 · 데이터 절약 모드 존중
   ※ 실기기 120Hz 체감은 사용자가 확인해야 하며, 이 패스가 보장하는 것은
      "프레임 비용 제거 + 강제 동기 레이아웃 0" 입니다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v186) return;
  window.__sg5v186 = 1;

  function $(id) { return document.getElementById(id); }
  function qsa(s, r) { try { return Array.prototype.slice.call((r || document).querySelectorAll(s)); } catch (e) { return []; } }

  var CSS = [
    /* 1) 합성 전용 keyframes — 같은 이름을 다시 정의해 기존 규칙을 덮어쓴다 */
    '@keyframes stepPulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.07);opacity:.82}}',
    '@keyframes attPulse{0%{transform:scale(1);opacity:.85}70%{transform:scale(2.1);opacity:0}100%{transform:scale(2.1);opacity:0}}',
    '@keyframes sg5HoliGlow{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}',
    '@keyframes bdBadgeBreath{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}',
    '@keyframes sg5FlameFlicker{0%{transform:scale(1,1) rotate(0deg)}20%{transform:scale(1.14,1.22) rotate(-3deg)}45%{transform:scale(.94,1.06) rotate(2deg)}70%{transform:scale(1.08,1.12) rotate(-1.5deg)}100%{transform:scale(1,1) rotate(0deg)}}',
    /* 불꽃: 필터는 한 번만 칠하고(래스터 캐시) 움직임은 transform 으로 */
    '.sg5-flame-anim{filter:drop-shadow(0 0 2px rgba(249,115,22,.45))!important;will-change:transform!important;contain:paint}',

    /* 2) 스크롤 진행바 — 레이아웃이 아니라 합성으로 */
    '#scrollProgress{width:100%!important;transform-origin:0 50%!important;transform:scaleX(var(--sp,0));transition:none!important;will-change:auto!important;contain:layout paint}',

    /* 3) 값이 바뀌는 진행바 — width → scaleX (안쪽 글자가 없는 막대만) */
    '.v186-sx{width:100%!important;transform-origin:0 50%!important;transform:scaleX(var(--sx,0));transition:transform .42s cubic-bezier(.22,.9,.3,1),background-color .2s linear!important;will-change:auto!important}',
    '.v186-sx.sg5pb-sx{transition:transform .28s ease!important}',

    /* 4) will-change 남용 정리 — 애니메이션 중인 것만 승격 유지 */
    '.sg5-npay-core,.sg5-npay-spark,.sg5-npay-glow{will-change:transform!important}',
    '.att-mbg,.um-layer-scrim,.rv-sheet-bg{will-change:auto!important}',
    '.v2-dot,.v2-panel,.v2-card,.sg5-ticker-bar,.sg5tk-view{will-change:auto!important}',
    '.sg5-qe-item:not(.sg5-qe-ghost){will-change:auto!important}',
    '.sg5-qe-modal.is-dragging .sg5-qe-ghost{will-change:transform!important}',
    '.an-q,.an-quick-edit-btn,.an-my-cta,.rv-type,.ap-card,.ap-link,.an-stat,.an-row,.ph-card,.dtl-more,.hq-rig,.hq-rig-arm-l,.hq-rig-arm-r,.sg5-xmas-flake,.sg5-xmas-dot,.nm-flip-page,.nm-flip-under,.nm-flip-sheet{will-change:auto!important}',
    '.nm-flip-page.is-flipping,.nm-flip-under.is-flipping,.nm-flip-sheet.is-flipping{will-change:transform,opacity!important}',

    /* 5) 스크롤 중 — 사이트 전체에서 장식·유리·애니메이션을 쉬게 한다 */
    /* (v184이 .section * 를 이미 멈춘다. 전체 * 선택자는 스타일 재계산이 커서 쓰지 않는다) */
    /* 스크롤 중 무거운 유리를 끈다 — body 클래스가 아니라 해당 요소에만 클래스를 붙여
       스타일 재계산 범위를 좁힌다 (선택자 반복으로 특이성 확보) */
    'html:root body .v186-scroll-off.v186-scroll-off:not(.rv-header):not(.rv-tabbar):not(.an-hd){backdrop-filter:none!important;-webkit-backdrop-filter:none!important}',
    'html:root body .v186-scroll-off.v186-scroll-off.v186-scroll-off{box-shadow:none!important}',
    'body.sg5-scrolling #sg5Stars,body.sg5-scrolling .sg5s-layer,body.sg5-scrolling .sg5s-aurora,body.sg5-scrolling .sg5-xmas-snow,body.sg5-scrolling .sg5-xmas-lights{display:none!important}',
    'body.sg5-scrolling .section > .section-kicker .ic,body.sg5-scrolling .v185-mc-ic,body.sg5-scrolling .v184-hub-btn .ic{filter:none!important}',

    /* 6) 사용자 설정 존중 */
    '@media (prefers-reduced-motion: reduce){html:not([data-motion="full"]) *,html:not([data-motion="full"]) *::before,html:not([data-motion="full"]) *::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important;scroll-behavior:auto!important}}',
    'html[data-motion="reduce"] #scrollProgress{transition:none!important}',
    'html[data-saver="1"] .sg5-flame-anim,html[data-saver="1"] .sg5-npay-wrap,html[data-saver="1"] .att-live i,html[data-saver="1"] .sg5-holi-badge{animation:none!important}',
    'html[data-saver="1"] body.sg5-scrolling *{backdrop-filter:none!important}',

    /* 7) 무한 애니메이션은 화면 밖에서 멈춘다 */
    '.v186-off{animation-play-state:paused!important}'
  ].join('\n');

  /* 사이트가 body 안에 <style> 을 계속 넣으므로, 우리 스타일은 항상 맨 끝에 둔다
     (같은 이름의 @keyframes 는 문서 순서상 나중 것이 이긴다) */
  function keepLast() {
    var s = $('sg5v186Css');
    if (s && s.parentNode && s.parentNode.lastElementChild !== s) {
      try { s.parentNode.appendChild(s); } catch (e) {}
    }
  }
  function injectCss() {
    if ($('sg5v186Css')) return;
    var s = document.createElement('style');
    s.id = 'sg5v186Css';
    s.textContent = CSS;
    (document.body || document.head).appendChild(s);
  }

  /* ── 스크롤 진행바: rAF 1회 예약 + 값 캐시 ───────────────────────────── */
  function perfScrollProgress() {
    var bar = $('scrollProgress');
    if (!bar) return;
    var max = 0, last = -1, pending = 0;
    function measure() {
      /* v273 — 전환·모달 모션 중에는 scrollHeight 를 읽지 않는다(문서 전체 재배치) */
      if (window.SG5Smooth && SG5Smooth.pause(measure)) return;
      /* v276 — 스크롤 중에는 재지 않는다. content-visibility 로 섹션이 그려지며
         문서 높이가 바뀌면 ResizeObserver 가 스크롤 중에 울려, 프레임 한가운데서
         scrollHeight(문서 전체 배치)를 읽었다. 손을 뗀 뒤 한 번이면 충분하다. */
      if (window.__sg5Scrolling && window.__sg5Scrolling()) {
        if (!measure.__armed) {
          measure.__armed = 1;
          window.addEventListener('sg5:scroll-end', function () {
            measure.__armed = 0; measure.__at = 0; measure(); onScroll();
          }, { once: true });
        }
        return;
      }
      var t = Date.now();
      /* v276 — ResizeObserver 가 스크롤 중에도 울려서, 매번 scrollHeight 를 읽었다.
         300ms 에 한 번만 (그 사이 값이면 캐시). 끝에서 몇 px 어긋나는 것은
         진행바에서 보이지 않는다. */
      if (measure.__at && t - measure.__at < 1000) return;
      measure.__at = t;
      var doc = document.documentElement;
      max = Math.max(0, doc.scrollHeight - window.innerHeight);
    }
    function paint() {
      pending = 0;
      var yNow = (window.SG5Perf && SG5Perf.y) ? SG5Perf.y() : (window.pageYOffset || 0);
      var p = max > 0 ? Math.min(1, Math.max(0, yNow / max)) : 0;
      if (Math.abs(p - last) < 0.0012) return;
      last = p;
      bar.style.setProperty('--sp', p.toFixed(4));
    }
    function onScroll() {
      if (!pending) pending = requestAnimationFrame(paint);
    }
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { measure(); last = -1; onScroll(); }, { passive: true });
    if (window.ResizeObserver) {
      try { new ResizeObserver(function () { measure(); }).observe(document.body); } catch (e) {}
    }
    setTimeout(function () { measure(); onScroll(); }, 1200);
    setTimeout(function () { measure(); onScroll(); }, 4000);
    window.addEventListener('load', function () { measure(); onScroll(); });
  }

  /* ── 값이 바뀌는 진행바 → scaleX ─────────────────────────────────────── */
  var SX_SEL = '.sm-bar-fill,.fp-bar > span,.sg5pb-progress > i,.v184-bar > i,.v2-progress-fill,.stepper-fill,.v185-track > i';
  function syncBar(el) {
    var w = el.style.width;
    if (!w) return;
    var pct = -1;
    if (/%$/.test(w)) pct = parseFloat(w);
    else if (/px$/.test(w)) {
      var pw = el.parentNode ? el.parentNode.clientWidth : 0;
      if (pw) pct = (parseFloat(w) / pw) * 100;
    }
    if (!(pct >= 0)) return;
    el.style.setProperty('--sx', (Math.min(100, pct) / 100).toFixed(4));
    if (!el.classList.contains('v186-sx')) {
      el.classList.add('v186-sx');
      if (el.parentNode && el.parentNode.classList && el.parentNode.classList.contains('sg5pb-progress')) el.classList.add('sg5pb-sx');
    }
  }
  var barMO = null, seenBars = [];
  function initBars() {
    var list = qsa(SX_SEL);
    list.forEach(function (el) {
      syncBar(el);
      if (seenBars.indexOf(el) >= 0) return;
      seenBars.push(el);
      /* 중요: body 전체를 감시하면 사이트의 모든 인라인 스타일 쓰기마다 콜백이 돈다.
         막대 요소만 개별로 감시한다. */
      if (!barMO && window.MutationObserver) {
        barMO = new MutationObserver(function (muts) {
          for (var i = 0; i < muts.length; i++) {
            var t = muts[i].target;
            if (t && t.style) syncBar(t);
          }
        });
      }
      if (barMO) { try { barMO.observe(el, { attributes: true, attributeFilter: ['style'] }); } catch (e) {} }
    });
    if (seenBars.length > 400) seenBars = seenBars.slice(-200);
  }
  /* ── 화면 밖 무한 애니메이션 정지 ────────────────────────────────────── */
  function pauseOffscreen() {
    if (!window.IntersectionObserver) return;
    var sel = '.sg5-flame-anim,.att-live i,.sg5-holi-badge,#sg5Stars,.sg5s-layer,.sg5s-aurora,.sg5-xmas-snow,.sg5-npay-wrap';
    var els = qsa(sel);
    if (!els.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        en.target.classList.toggle('v186-off', !en.isIntersecting);
      });
    }, { rootMargin: '160px 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ── 디버그·검증용 계측 (화면에는 영향 없음) ─────────────────────────── */
  function audit() {
    var all = qsa('body *');
    var blur = 0, wc = 0, filt = 0, anim = 0;
    var t0 = performance.now();
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      var cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      var bf = cs.backdropFilter || cs.webkitBackdropFilter || '';
      if (bf && bf !== 'none') blur++;
      if ((cs.filter || 'none') !== 'none') filt++;
      if ((cs.willChange || 'auto') !== 'auto') wc++;
    }
    try { anim = document.getAnimations ? document.getAnimations().length : 0; } catch (e) {}
    return { backdropFilter: blur, filter: filt, willChange: wc, animations: anim, ms: Math.round(performance.now() - t0) };
  }
  window.SG5Perf = { audit: audit, version: 'v186' };

  var SCROLL_OFF_SEL = '.rv-header,.rv-tabbar,.an-hd,.sg5-ticker-bar,.um-card,.an-quick,.sg5-rank-bar,.ph-bar,.sticky-bar,#sg5RankBar,.rv-sheet-bg,.att-mbg,.sky-sheet-bg,.mye-cap-bg,.um-layer-scrim,.react-bar,.ai-card-tag,.sg5-auth-top-btn,.um-layer-btn';
  function setScrollOff(on) {
    var els = qsa(SCROLL_OFF_SEL);
    for (var i = 0; i < els.length; i++) els[i].classList.toggle('v186-scroll-off', !!on);
  }
  function watchScrollState() {
    var state = false;
    function apply() {
      var want = document.body.classList.contains('sg5-scrolling');
      if (want === state) return;
      state = want;
      setScrollOff(want);
    }
    if (window.MutationObserver) {
      try {
        new MutationObserver(apply).observe(document.body, { attributes: true, attributeFilter: ['class'] });
      } catch (e) {}
    }
    /* 사이트 스크립트가 늦게 붙는 경우를 대비해 우리도 같은 신호를 만든다 */
    var t = 0;
    function mine() {
      /* v456.4 — 자주 쓰는 메뉴 조작(가로 드래그·스프링 안착)은 스크롤이 아니다.
         touchmove 마다 body.sg5-scrolling + 요소 클래스 토글(레이아웃·페인트)을 피한다. */
      if (window.__qsBusy || window.__qsDragTouch) return;
      if (!state) setScrollOff(true), state = true;
      clearTimeout(t);
      t = setTimeout(function () { state = false; setScrollOff(false); }, 180);
    }
    window.addEventListener('scroll', mine, { passive: true });
    document.addEventListener('touchmove', mine, { passive: true, capture: true });
    document.addEventListener('wheel', mine, { passive: true, capture: true });
  }

  function boot() {
    try { injectCss(); } catch (e) {}
    try { watchScrollState(); } catch (e) {}
    try { perfScrollProgress(); } catch (e) {}
    try { initBars(); } catch (e) {}
    try { pauseOffscreen(); } catch (e) {}
    [600, 1600, 3200, 5200].forEach(function (ms) {
      setTimeout(function () {
        try { keepLast(); } catch (e) {}
        try { initBars(); } catch (e) {}
        try { pauseOffscreen(); } catch (e) {}
      }, ms);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 100); });
  else setTimeout(boot, 100);
})();
