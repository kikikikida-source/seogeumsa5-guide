/* ── v245 · 진동(햅틱) 전면 차단 ────────────────────────────────────────
   사이트에는 19개 스크립트에 navigator.vibrate() 호출이 24곳 있습니다.
   기능을 누를 때마다 울리는 진동을 끄기 위해, 어떤 스크립트가 언제 호출하든
   기기 진동이 가지 않도록 가장 앞에서 한 번에 막습니다. (2026-12-08 요청) */
(function () {
  'use strict';
  if (window.__a120KeepVibe) return;
  var noVib = function () { window.__a120VibBlocked = (window.__a120VibBlocked || 0) + 1; return false; };
  try { Object.defineProperty(Navigator.prototype, 'vibrate', { configurable: true, writable: true, value: noVib }); } catch (e) {}
  try { navigator.vibrate = noVib; } catch (e) {}
  try { if (typeof navigator.vibrate !== 'function' || navigator.vibrate !== noVib) navigator.vibrate = noVib; } catch (e) {}

  /* 안드로이드 앱 브리지가 햅틱을 따로 노출하는 경우도 막는다 */
  function wrapBridge(obj) {
    if (!obj || typeof obj !== 'object') return obj;
    try { if (obj.__a120NoHaptic) return obj; } catch (e) {}
    try { obj.haptic = noVib; } catch (e) {}
    try { obj.vibrate = noVib; } catch (e) {}
    try { obj.__a120NoHaptic = 1; } catch (e) {}
    return obj;
  }
  try {
    var cur = window.SG5Android;
    if (cur) wrapBridge(cur);
    Object.defineProperty(window, 'SG5Android', {
      configurable: true,
      get: function () { return cur; },
      set: function (v) { cur = wrapBridge(v); }
    });
  } catch (e) {}
  window.__a120NoVibrate = noVib;
})();
/* ═══════════════════════════════════════════════════════════════════════════
   v245 · Apple iPhone 페이지식 120Hz 전환·모션 + 인포그래픽 4종
   ───────────────────────────────────────────────────────────────────────────
    1) 위·아래(세로) 네이티브 120Hz 스크롤 — html scroll-behavior:auto,
       스크롤 중 근접 불투명 바로 blur 해제, contain 으로 화면 밖 페인트 절약,
       Apple 감속 커브(cubic-bezier(.16,1,.3,1))로 카드 순차 등장(1회).
    2) 좌·우(가로) 갤러리 — 모든 가로 레일 scroll-snap + 글래스 패들 버튼 + 도트.
    3) Apple '라인업 비교하기' 평형 스펙 매트릭스 (#rgSummary)
    4) Apple 'iPhone 그리고 Mac' 식 아코디언 — 조합원 권리 (#rights)
    5) 스티키 히어로(큰 제목 → 작은 제목으로 접힘) + 애플 블루 프로그레스 필
    6) Apple 컬러 스와치 — 평형 칩 · 대장 단지 마감 칩
    7) 검색창이 상단 헤더 위로 지나가던 z-index 수정 (헤더 아래로)

   · 기존 v234·v239·v240 인포그래픽 36종과 v240 터치 스크롤은 건드리지 않는다.
   · 화면의 원본 DOM 값만 읽어 시각 레이어를 더한다(계산·저장 로직 변경 없음).
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v245) return;
  window.__sg5v245 = 1;

  var V = 'v245';
  var REDUCED = false;
  try { REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  /* ── 도구 ─────────────────────────────────────────────────────────── */
  function $(id) { return document.getElementById(id); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function n0(n) { return Math.round(Number(n) || 0).toLocaleString(); }
  function eok(n) {
    n = Math.round(Number(n) || 0);
    var neg = n < 0; n = Math.abs(n);
    var e = Math.floor(n / 1e8), m = Math.round((n % 1e8) / 1e4);
    var s = e && m ? e + '억 ' + m.toLocaleString() + '만' : (e ? e + '억' : m.toLocaleString() + '만');
    return (neg ? '−' : '') + s;
  }
  function safe(fn, tag) {
    try { return fn(); } catch (e) {
      if (window.console && console.warn) console.warn('[v245' + (tag ? ' ' + tag : '') + ']', e && e.message);
    }
  }
  /* 진동은 쓰지 않습니다(2026-12-08 요청). 호출부는 그대로 두고 무음 처리. */
  function haptic() {}
  function whenVisible(el, fn) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { safe(fn); return; }
    var io = new IntersectionObserver(function (es) {
      for (var i = 0; i < es.length; i++) {
        if (es[i].isIntersecting) { io.disconnect(); safe(fn); return; }
      }
    }, { rootMargin: '200px 0px' });
    io.observe(el);
  }

  /* ═══════════════════════════════════════════════════════════════════
     스타일
     ═══════════════════════════════════════════════════════════════════ */
  var CSS = `
/* ── 토큰 ───────────────────────────────────────────────────────────── */
.a120-card, .a120-nav, .a120-hero, .a120-prog {
  --a120-ease: cubic-bezier(0.16, 1, 0.3, 1);
  --a120-blue: #0a84ff;
  --a120-blue-2: #64d2ff;
  --a120-ink: var(--ap-ink, #1D1D1F);
  --a120-dim: var(--ap-dim, #86868B);
  --a120-dim2: var(--ap-dim-2, #A1A1A6);
  --a120-tile: var(--ap-tile, #FFFFFF);
  --a120-tile-2: var(--ap-tile-2, #F5F7FA);
  --a120-hair: var(--ap-hair, rgba(17,24,39,.07));
  --a120-hair-2: var(--ap-hair-2, rgba(17,24,39,.14));
  --a120-glass: var(--ap-glass, rgba(252,253,255,.86));
  --a120-glass-line: var(--ap-glass-line, rgba(17,24,39,.08));
  --a120-sh: var(--ap-sh-sm, 0 1px 2px rgba(17,24,39,.04), 0 8px 24px rgba(17,24,39,.06));
  font-family: "Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, "SF Pro Text",
    "Apple SD Gothic Neo", "Noto Sans KR", system-ui, sans-serif;
}

/* ── ① 세로 스크롤: 손가락 1px = 화면 1px ──────────────────────────────
   html{scroll-behavior:smooth} 는 손가락 스크롤에는 영향이 없지만, 앵커 이동이
   브라우저 애니메이션을 타면서 스크롤 스레드를 붙잡는다. 이동은 sg5JumpTo 가
   즉시(instant) 처리하므로 auto 로 두는 편이 프레임이 고르다. */
html { scroll-behavior: auto !important; }

/* 스크롤 중에는 화면 안에서 계속 도는 장식용 애니메이션을 잠시 멈춘다.
   (스크롤 스레드의 합성·페인트를 줄이고, 손을 떼면 원래대로 돌아간다) */
html.a120-scrolling .sg5-rank-ticker,
html.a120-scrolling .sg5-npay-flame,
html.a120-scrolling [class*="-pulse"],
html.a120-scrolling [class*="-shine"],
html.a120-scrolling [class*="-marquee"],
html.a120-scrolling [class*="-ticker"],
html.a120-scrolling [class*="-spin"] {
  animation-play-state: paused !important;
}

/* 내가 만든 작은 유리 조각은 스크롤 중에 흐림을 잠시 끈다(면적이 작아 티가 안 난다) */
html.a120-scrolling .a120-pad,
html.a120-scrolling .a120-hero-in {
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}

/* ── ② 순차 등장 (Apple .staggered-start) ──────────────────────────── */
.a120-pre { opacity: 0 !important; transform: translate3d(0, 16px, 0) !important; }
.a120-in {
  opacity: 1 !important;
  transform: translate3d(0, 0, 0) !important;
  transition: opacity .62s var(--a120-ease), transform .62s var(--a120-ease) !important;
  transition-delay: var(--a120-d, 0ms) !important;
  will-change: opacity, transform;
}
.a120-done { will-change: auto !important; }
@media (prefers-reduced-motion: reduce) {
  .a120-pre, .a120-in { opacity: 1 !important; transform: none !important; transition: none !important; }
}

/* ── ③ 가로 레일 공통 ──────────────────────────────────────────────── */
.a120-rail {
  scroll-behavior: auto !important;
  scroll-snap-type: x mandatory !important;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior-x: contain !important;
  touch-action: pan-x pan-y;
  scrollbar-width: none;
}
.a120-rail::-webkit-scrollbar { display: none; }
.a120-rail > * { scroll-snap-align: start; }
.a120-rail.a120-chip { scroll-snap-type: x proximity !important; }
.a120-rail.a120-chip > * { scroll-snap-align: center; }

.a120-nav {
  display: flex; align-items: center; gap: 10px; margin: 12px 2px 0;
}
.a120-dots {
  display: flex; align-items: center; justify-content: center; gap: 6px; margin: 0 auto; min-height: 20px;
}
.a120-dot {
  width: 6px; height: 6px; padding: 0; border: 0; border-radius: 999px;
  background: var(--a120-hair-2); cursor: pointer;
  transition: width .34s var(--a120-ease), background .34s var(--a120-ease);
}
.a120-dot.is-on { width: 18px; background: var(--a120-blue); }
.a120-pad {
  width: 34px; height: 34px; flex: 0 0 34px; display: grid; place-items: center;
  border-radius: 999px; border: 1px solid var(--a120-glass-line);
  background: var(--a120-glass);
  -webkit-backdrop-filter: saturate(180%) blur(14px);
  backdrop-filter: saturate(180%) blur(14px);
  color: var(--a120-ink); cursor: pointer; box-shadow: var(--ap-sh-xs, 0 1px 2px rgba(17,24,39,.06));
  transition: transform .22s var(--a120-ease), opacity .22s ease, background .22s ease;
  -webkit-tap-highlight-color: transparent;
}
.a120-pad:active { transform: scale(.92); }
.a120-pad[disabled] { opacity: .3; cursor: default; }
.a120-pad svg { width: 15px; height: 15px; }

/* ── ④ 스티키 히어로 · 프로그레스 필 ────────────────────────────────── */
/* 사이트에 이미 있는 진행 바(#scrollProgress)를 Apple 블루로 다듬는다 */
#scrollProgress {
  background: linear-gradient(90deg, #0a6bff 0%, #0a84ff 38%, #64d2ff 100%) !important;
  height: 2.5px !important;
  border-radius: 0 2px 2px 0;
  box-shadow: 0 0 8px rgba(10,132,255,.5) !important;
}
.a120-hero {
  position: fixed; left: 50%; transform: translate3d(-50%, -6px, 0); top: var(--a120-hdr, 52px);
  z-index: 69; width: min(100%, 880px); padding: 0 12px;
  display: flex; align-items: center; gap: 8px; min-height: 24px;
  opacity: 0; pointer-events: none;
  transition: opacity .26s var(--a120-ease), transform .26s var(--a120-ease);
}
.a120-hero.on { opacity: 1; transform: translate3d(-50%, 0, 0); }
.a120-hero.on .a120-hero-in { pointer-events: auto; }
.a120-hero-in {
  display: flex; align-items: center; gap: 7px; min-width: 0; max-width: 100%;
  min-height: 44px; box-sizing: border-box; padding: 8px 14px 8px 12px; border-radius: 999px;
  background: var(--a120-glass); border: 1px solid var(--a120-glass-line);
  -webkit-backdrop-filter: saturate(180%) blur(16px);
  backdrop-filter: saturate(180%) blur(16px);
  box-shadow: var(--ap-sh-xs, 0 1px 2px rgba(17,24,39,.06));
  cursor: pointer; -webkit-tap-highlight-color: transparent;
  transition: transform .2s var(--a120-ease);
}
.a120-hero-in:active { transform: scale(.97); }
.a120-hero-in:focus-visible { outline: 2px solid var(--a120-blue); outline-offset: 2px; }
.a120-hero-tab {
  font-size: .67rem; font-weight: 900; letter-spacing: -.01em; color: var(--a120-blue);
  flex: 0 0 auto;
}
html[data-theme="dark"] .a120-hero-tab { color: var(--a120-blue-2); }
.a120-hero-sep { width: 1px; height: 12px; background: var(--a120-hair-2); flex: 0 0 auto; }
.a120-hero-sec {
  font-size: .67rem; font-weight: 800; letter-spacing: -.02em; color: var(--a120-ink);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0;
}

/* ── 공통 카드 ──────────────────────────────────────────────────────── */
.a120-card {
  position: relative; margin: 14px 0 6px; padding: 16px 14px 13px;
  border-radius: var(--ap-r-lg, 20px); background: var(--a120-tile);
  border: 1px solid var(--a120-hair);
  box-shadow: var(--a120-sh);
  color: var(--a120-ink); overflow: hidden; max-width: 100%; box-sizing: border-box;
  contain: layout style;
}
.a120-card * { box-sizing: border-box; }
html[data-theme="dark"] .a120-card {
  background: linear-gradient(180deg, #1B2129, #161B21);
  border-color: var(--a120-hair);
}
.a120-eyebrow {
  margin: 0 0 3px; font-size: .6rem; font-weight: 900; letter-spacing: .04em;
  text-transform: uppercase; color: var(--a120-blue);
}
html[data-theme="dark"] .a120-eyebrow { color: var(--a120-blue-2); }
.a120-title {
  margin: 0; font-size: 1.02rem; font-weight: 900; letter-spacing: -.035em;
  line-height: 1.26; color: var(--a120-ink); word-break: keep-all;
}
.a120-dek {
  margin: 4px 0 0; font-size: .68rem; font-weight: 600; letter-spacing: -.01em;
  color: var(--a120-dim); line-height: 1.5; word-break: keep-all;
}
.a120-src {
  margin: 10px 0 0; font-size: .575rem; line-height: 1.55; color: var(--a120-dim);
  font-weight: 500; word-break: keep-all;
}
.a120-src b { color: var(--a120-ink); font-weight: 800; }

/* ── ⑤ 라인업 매트릭스 ──────────────────────────────────────────────── */
.a120-sw-row {
  display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin: 12px 0 0;
}
.a120-sw {
  display: inline-flex; align-items: center; gap: 5px; padding: 5px 9px 5px 6px;
  border-radius: 999px; border: 1px solid var(--a120-hair);
  background: var(--a120-tile-2); color: var(--a120-dim);
  font-family: inherit; font-size: .63rem; font-weight: 800; letter-spacing: -.02em;
  cursor: pointer; white-space: nowrap; -webkit-tap-highlight-color: transparent;
  transition: transform .22s var(--a120-ease), background .22s var(--a120-ease),
              color .22s ease, border-color .22s ease, box-shadow .22s ease;
}
.a120-sw:active { transform: scale(.94); }
.a120-sw i {
  display: block; width: 11px; height: 11px; border-radius: 999px; flex: 0 0 11px;
  background: var(--sw, #8e8e93);
  box-shadow: inset 0 0 0 1px rgba(0,0,0,.08);
  transition: transform .26s var(--a120-ease);
}
.a120-sw.is-on {
  background: #fff; color: var(--a120-ink); border-color: var(--a120-hair-2);
  box-shadow: 0 1px 2px rgba(17,24,39,.06), 0 6px 16px -10px rgba(17,24,39,.4);
}
html[data-theme="dark"] .a120-sw.is-on { background: #2C3540; }
.a120-sw.is-on i { transform: scale(1.18); box-shadow: 0 0 0 3px rgba(10,132,255,.18); box-shadow: 0 0 0 3px color-mix(in srgb, var(--sw) 22%, transparent); }

.a120-lu-wrap { margin: 8px -14px 0; }
/* v364 · 이 표는 왼쪽 고정 열이 있어 가장자리 페이드(마스크)가 오히려 고정 열을
   반투명하게 만들어 뒤 열 글자가 비쳐 보인다 — 이 레일에서는 페이드를 끈다. */
#a120LuRail.sg5-fadex, #a120LuRail.sg5-fadex.sg5-fx-mid, #a120LuRail.sg5-fadex.sg5-fx-end {
  -webkit-mask-image: none !important; mask-image: none !important;
}
/* 고정 열이 92%쯤 반투명으로 남아(등장 모션 잔여) 뒤 열 글자가 비쳐 보이던 것 — 항상 불투명. */
.a120-lu-labels { opacity: 1 !important; }
.a120-lu-rail {
  display: flex; align-items: stretch; overflow-x: auto; overflow-y: hidden;
  padding: 0 14px 2px; gap: 0; scroll-padding-left: 106px;
}
.a120-lu-sum {
  margin: 9px 0 0; min-height: 18px; font-size: .66rem; font-weight: 800;
  letter-spacing: -.02em; color: var(--a120-blue); font-variant-numeric: tabular-nums;
  line-height: 1.4; word-break: keep-all;
}
html[data-theme="dark"] .a120-lu-sum { color: var(--a120-blue-2); }
.a120-lu-col {
  flex: 0 0 132px; min-width: 132px; display: flex; flex-direction: column;
  transition: background .3s var(--a120-ease);
  border-radius: 12px;
}
.a120-lu-col.is-sel { background: rgba(10,132,255,.06); background: color-mix(in srgb, var(--a120-blue) 6%, transparent); }
html[data-theme="dark"] .a120-lu-col.is-sel { background: rgba(10,132,255,.12); }
.a120-lu-labels {
  position: sticky; left: 0; z-index: 4; flex: 0 0 92px; min-width: 92px;
  background: var(--a120-tile);
  /* v364 · 사용자 제보 — 레일 왼쪽 여백(14px)까지 같은 색으로 덮어야
     스크롤된 앞 타입 글자가 왼쪽 틈으로 비쳐 보이지 않는다. */
  box-shadow: -34px 0 0 var(--a120-tile), 1px 0 0 var(--a120-hair),
    10px 0 16px -10px rgba(15, 23, 42, .22);
}
html[data-theme="dark"] .a120-lu-labels { background: #1B2129;
  box-shadow: -34px 0 0 #1B2129, 1px 0 0 var(--a120-hair),
    10px 0 16px -10px rgba(0, 0, 0, .55); }
.a120-lu-h {
  height: 46px; display: flex; flex-direction: column; justify-content: flex-end;
  padding: 0 6px 6px 0;
}
.a120-lu-h .n {
  font-size: .82rem; font-weight: 900; letter-spacing: -.04em; color: var(--a120-ink);
  display: flex; align-items: center; gap: 5px; white-space: nowrap;
}
.a120-lu-h .n i { width: 8px; height: 8px; border-radius: 999px; background: var(--sw, #8e8e93); flex: 0 0 8px; }
.a120-lu-h .s { font-size: .56rem; font-weight: 700; color: var(--a120-dim); margin-top: 2px; white-space: nowrap; }
.a120-lu-r {
  height: 48px; min-height: 48px; max-height: 48px; overflow: hidden;
  display: flex; flex-direction: column; justify-content: center;
  border-top: 1px solid var(--a120-hair); padding: 4px 6px 4px 0;
}
.a120-lu-r.k { font-size: .58rem; font-weight: 800; color: var(--a120-dim); letter-spacing: -.01em; line-height: 1.3; }
.a120-lu-r.v { padding-left: 8px; }
.a120-lu-r.v b {
  font-size: .76rem; font-weight: 900; letter-spacing: -.04em; color: var(--a120-ink);
  font-variant-numeric: tabular-nums; line-height: 1.25; white-space: nowrap;
}
.a120-lu-r.v em {
  font-style: normal; display: block; font-size: .54rem; font-weight: 700;
  color: var(--a120-dim); margin-top: 1px; white-space: nowrap;
}
.a120-lu-r.v.hi b { color: var(--a120-blue); }
html[data-theme="dark"] .a120-lu-r.v.hi b { color: var(--a120-blue-2); }
.a120-lu-bar {
  height: 4px; border-radius: 999px; margin-top: 5px; width: 100%;
  background: var(--a120-tile-2); overflow: hidden;
}
.a120-lu-bar i { display: block; height: 100%; width: 0; border-radius: 999px; transition: width .7s var(--a120-ease); }
.a120-lu-tag {
  display: inline-flex; align-self: flex-start; align-items: center; height: 15px; padding: 0 6px; margin-top: 3px;
  border-radius: 999px; font-size: .5rem; font-weight: 900; vertical-align: 1px;
  background: rgba(52,199,89,.14); color: #1f7a35;
}
html[data-theme="dark"] .a120-lu-tag { background: rgba(52,199,89,.2); color: #7ee89b; }

/* ── ⑥ 아코디언 ────────────────────────────────────────────────────── */
.a120-acc-top {
  display: flex; align-items: center; gap: 12px; margin: 12px 0 4px;
  padding: 11px 12px; border-radius: 16px; background: var(--a120-tile-2);
}
html[data-theme="dark"] .a120-acc-top { background: #232B34; }
.a120-acc-ring { position: relative; width: 56px; height: 56px; flex: 0 0 56px; }
.a120-acc-ring svg { width: 100%; height: 100%; display: block; overflow: visible; }
.a120-acc-ring .bg { stroke: var(--a120-hair-2); }
.a120-acc-ring .fg { stroke: var(--a120-blue); transition: stroke-dasharray .7s var(--a120-ease), stroke .4s ease; }
.a120-acc-ring .tx {
  position: absolute; inset: 0; display: grid; place-items: center;
  font-size: .7rem; font-weight: 900; letter-spacing: -.05em; color: var(--a120-ink);
  font-variant-numeric: tabular-nums;
  transition: opacity .24s ease, transform .3s var(--a120-ease);
}
.a120-acc-ring .tx.swap { opacity: 0; transform: translate3d(0, 5px, 0); }
.a120-acc-cap { min-width: 0; flex: 1 1 auto; }
.a120-acc-cap b {
  display: block; font-size: .78rem; font-weight: 900; letter-spacing: -.03em;
  color: var(--a120-ink); line-height: 1.25; word-break: keep-all;
  transition: opacity .24s ease, transform .3s var(--a120-ease);
}
.a120-acc-cap b.swap { opacity: 0; transform: translate3d(0, 5px, 0); }
.a120-acc-cap span {
  display: block; margin-top: 2px; font-size: .6rem; font-weight: 700; color: var(--a120-dim);
  line-height: 1.45; word-break: keep-all;
}
.a120-acc-list { margin: 8px 0 0; }
.a120-acc-item { border-top: 1px solid var(--a120-hair); }
.a120-acc-item:first-child { border-top: 0; }
.a120-acc-btn {
  width: 100%; display: flex; align-items: center; gap: 9px; padding: 12px 2px;
  border: 0; background: transparent; color: var(--a120-ink); font-family: inherit;
  text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent;
}
.a120-acc-btn .no {
  flex: 0 0 auto; font-size: .58rem; font-weight: 900; color: var(--a120-dim2);
  font-variant-numeric: tabular-nums;
}
.a120-acc-btn .tt {
  flex: 1 1 auto; min-width: 0; font-size: .74rem; font-weight: 800; letter-spacing: -.025em;
  line-height: 1.35; word-break: keep-all;
}
.a120-acc-btn .ch {
  flex: 0 0 auto; width: 16px; height: 16px; display: grid; place-items: center;
  color: var(--a120-dim2); transition: transform .4s var(--a120-ease), color .3s ease;
}
.a120-acc-item.open .a120-acc-btn .ch { transform: rotate(180deg); color: var(--a120-blue); }
.a120-acc-item.open .a120-acc-btn .tt { color: var(--a120-blue); }
html[data-theme="dark"] .a120-acc-item.open .a120-acc-btn .tt { color: var(--a120-blue-2); }
.a120-acc-panel {
  height: 0; overflow: hidden; opacity: 0;
  transition: height .44s var(--a120-ease), opacity .3s ease;
}
.a120-acc-item.open .a120-acc-panel { opacity: 1; }
.a120-acc-in { padding: 0 2px 13px 21px; }
.a120-acc-kv { display: flex; flex-wrap: wrap; gap: 5px; margin: 0 0 7px; }
.a120-acc-kv span {
  display: inline-flex; align-items: baseline; gap: 4px; padding: 4px 8px; border-radius: 9px;
  background: var(--a120-tile-2); font-size: .58rem; font-weight: 700; color: var(--a120-dim);
}
.a120-acc-kv span b { font-size: .68rem; font-weight: 900; color: var(--a120-ink); font-variant-numeric: tabular-nums; }
.a120-acc-in p {
  margin: 0; font-size: .65rem; line-height: 1.62; color: var(--a120-dim); font-weight: 600;
  word-break: keep-all;
}
.a120-acc-in p + p { margin-top: 5px; }
.a120-acc-in p b { color: var(--a120-ink); font-weight: 800; }
.a120-acc-law {
  display: inline-block; margin-top: 7px; font-size: .55rem; font-weight: 800;
  color: var(--a120-blue); letter-spacing: -.01em;
}
html[data-theme="dark"] .a120-acc-law { color: var(--a120-blue-2); }
.a120-acc-go {
  display: inline-flex; align-items: center; gap: 4px; margin-top: 9px; padding: 7px 11px;
  border-radius: 999px; border: 1px solid var(--a120-hair-2); background: transparent;
  color: var(--a120-ink); font-family: inherit; font-size: .6rem; font-weight: 800; cursor: pointer;
  transition: transform .2s var(--a120-ease), background .2s ease;
}
.a120-acc-go:active { transform: scale(.96); }

/* ── ⑦ 대장 단지 — 컬러 스와치 라디오 ──────────────────────────────── */
.sm-comp-card { transition: transform .22s var(--a120-ease), border-color .25s ease, background .25s ease; }
.sm-comp-card:active { transform: scale(.985); }
.sm-comp-card .sm-radio {
  font-size: 0 !important; width: 18px; height: 18px; flex: 0 0 18px; border-radius: 999px;
  display: inline-grid; place-items: center; position: relative;
  border: 1.5px solid var(--a120-hair-2); background: transparent;
  transition: box-shadow .28s var(--a120-ease), border-color .28s ease, transform .28s var(--a120-ease);
}
.sm-comp-card .sm-radio::before {
  content: ''; width: 11px; height: 11px; border-radius: 999px;
  background: var(--sw-1, #8e8e93);
  transition: transform .3s var(--a120-ease);
}
.sm-comp-card .sm-radio::after {
  content: ''; position: absolute; inset: -4px; border-radius: 999px;
  border: 2px solid transparent; transition: border-color .3s ease, transform .3s var(--a120-ease);
  transform: scale(.86);
}
.sm-comp-card[data-comp="fore"] .sm-radio::before { background: linear-gradient(140deg, #0a84ff, #64d2ff); }
.sm-comp-card[data-comp="jang"] .sm-radio::before { background: linear-gradient(140deg, #34c759, #a2e8b6); }
.sm-comp-card[data-comp="samhan"] .sm-radio::before { background: linear-gradient(140deg, #ff9f0a, #ffd479); }
.sm-comp-card.is-active .sm-radio { border-color: transparent; }
.sm-comp-card.is-active .sm-radio::after { border-color: var(--ap-blue, #0071E3); transform: scale(1); }
.sm-comp-card.is-active .sm-radio::before { transform: scale(1.05); }

/* ── ⑧ 검색창 — 상단 헤더 아래로 지나가게 ─────────────────────────────
   헤더(.rv-header) z-index 70, 인기바 62 근처. 검색창이 95 라서 헤더 위로
   덮고 지나갔다. 61 로 내려 본문 위·헤더 아래에 둔다(자동완성은 120 유지). */
.ph-search, .ph-search.an-search, .ph-search.rv-search { z-index: 61 !important; }
.ph-sug { z-index: 120 !important; }

/* ── 360px(아주 크게) 보정 ─────────────────────────────────────────── */
@media (max-width: 380px) {
  .a120-lu-col { flex-basis: 122px; min-width: 122px; }
  .a120-lu-labels { flex-basis: 84px; min-width: 84px; }
  .a120-title { font-size: .96rem; }
  .a120-lu-r.v b { font-size: .72rem; }
}
`;
  function injectCss() {
    if ($('a120css')) return;
    var s = document.createElement('style');
    s.id = 'a120css';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ═══════════════════════════════════════════════════════════════════
     1) 세로 스크롤 — 120Hz 컴포지터 스크롤 유지
     ═══════════════════════════════════════════════════════════════════ */
  var scrollT2 = 0, scrolling = false;
  function initScrollCore() {
    var doc = document.documentElement;
    function end() {
      scrolling = false;
      doc.classList.remove('a120-scrolling');
    }
    window.addEventListener('scroll', function () {
      if (!scrolling) { scrolling = true; doc.classList.add('a120-scrolling'); }
      clearTimeout(scrollT2);
      scrollT2 = setTimeout(end, 220);
    }, { passive: true });
    window.addEventListener('touchstart', function () {
      doc.classList.add('a120-touching');
    }, { passive: true });
    window.addEventListener('touchend', function () {
      setTimeout(function () { doc.classList.remove('a120-touching'); }, 120);
    }, { passive: true });
  }

  /* 화면 밖 섹션의 레이아웃·페인트 범위를 떼어 둔다.
     (모달·고정 레이어가 들어 있는 섹션은 건드리지 않는다 — 위치 기준이 바뀔 수 있음) */
  function initContain() {
    var secs = $$('section.section');
    for (var i = 0; i < secs.length; i++) {
      var s = secs[i];
      if (s.getAttribute('data-a120-cv')) continue;
      if (s.querySelector('[id*="Modal"], [class*="modal"], [class*="-fixed"], [class*="sticky"]')) {
        s.setAttribute('data-a120-cv', 'skip');
        continue;
      }
      s.setAttribute('data-a120-cv', '1');
      s.style.contain = 'layout style';
    }
  }

  /* ═══════════════════════════════════════════════════════════════════
     2) 순차 등장 — translate3d(0,16px,0) + opacity 두 속성만
     ═══════════════════════════════════════════════════════════════════ */
  var revealPending = [];
  function initReveal() {
    if (REDUCED || !('IntersectionObserver' in window)) return;
    var SEL = '.ig-card, .ig2-card, .ig3-card, .a120-card';
    var io = new IntersectionObserver(function (entries) {
      var i, k = 0;
      for (i = 0; i < entries.length; i++) {
        var en = entries[i];
        if (!en.isIntersecting) continue;
        var el = en.target;
        if (el.getAttribute('data-a120') === 'in') { io.unobserve(el); continue; }
        var d = Math.min(k, 4) * 48;
        k++;
        el.style.setProperty('--a120-d', d + 'ms');
        el.classList.remove('a120-pre');
        el.classList.add('a120-in');
        el.setAttribute('data-a120', 'in');
        io.unobserve(el);
        (function (node) {
          setTimeout(function () {
            node.classList.remove('a120-in');
            node.classList.add('a120-done');
            node.style.removeProperty('--a120-d');
          }, 700 + d);
        })(el);
      }
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });

    function scrollableAncestor(el) {
      var p = el.parentElement;
      while (p && p !== document.body) {
        var cs = getComputedStyle(p);
        if (/auto|scroll/.test(cs.overflowX) || /auto|scroll/.test(cs.overflowY)) return p;
        p = p.parentElement;
      }
      return null;
    }
    function collect() {
      var list = $$(SEL);
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        if (el.getAttribute('data-a120')) continue;
        if (el.closest('[data-a120-skip]')) continue;
        if (scrollableAncestor(el)) { el.setAttribute('data-a120', 'static'); continue; }
        var r = el.getBoundingClientRect();
        if (!r.height) continue;               /* 아직 그려지지 않은 카드 */
        el.setAttribute('data-a120', 'queued');
        if (r.top < window.innerHeight * 0.94) {
          /* 처음부터 보이는 카드는 깜빡이지 않게 그대로 둔다 */
          el.setAttribute('data-a120', 'in');
          continue;
        }
        el.setAttribute('data-a120-at', String(Date.now()));
        el.classList.add('a120-pre');
        revealPending.push(el);
        io.observe(el);
      }
    }
    collect();
    /* 앱이 늦게 그리는 카드·탭 전환 뒤에도 한 번 더 */
    [600, 1500, 3200, 6000].forEach(function (ms) { setTimeout(function () { safe(collect, 'reveal'); }, ms); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) safe(collect, 'reveal'); });

    /* 안전장치 — 어떤 이유로 관찰이 안 붙어도 화면 안에 있으면 반드시 보이게 */
    window.a120RevealInView = function (force) {
      var now = Date.now();
      /* v270 — 예전에는 카드마다 rect 를 재고 그 자리에서 클래스를 바꿔, 카드가 많을수록
         문서 전체를 다시 배치했다(탭 전환 때 0.3~0.4초). 전부 재고 → 전부 쓴다. */
      var hit = [], keep = [];
      for (var i = 0; i < revealPending.length; i++) {
        var el = revealPending[i];
        if (!document.documentElement.contains(el)) continue;
        var r = el.getBoundingClientRect();
        var near = r.height && r.top < window.innerHeight + 60 && r.bottom > -60;
        var stale = now - (Number(el.getAttribute('data-a120-at')) || now) > 4500;
        if (near || stale || force) hit.push(el);
        else keep.push(el);
      }
      revealPending = keep;
      for (var j = 0; j < hit.length; j++) {
        hit[j].classList.remove('a120-pre');
        hit[j].classList.add('a120-done');
        hit[j].setAttribute('data-a120', 'in');
      }
    };
    /* 어떤 이유로 관찰이 안 붙어도(글자 크기 배율 등) 스크롤할 때마다 한 번씩 확인 */
    var rvT = 0;
    window.addEventListener('scroll', function () {
      if (rvT || !revealPending.length) return;
      rvT = setTimeout(function () { rvT = 0; window.a120RevealInView(); }, 260);
    }, { passive: true });
    window.addEventListener('resize', function () { setTimeout(function () { window.a120RevealInView(); }, 300); }, { passive: true });
    var guard = setInterval(function () {
      if (window.a120RevealInView) window.a120RevealInView();
      if (!revealPending.length) clearInterval(guard);
    }, 900);
    setTimeout(function () { clearInterval(guard); revealPending.length = 0; }, 42000);
  }

  /* ═══════════════════════════════════════════════════════════════════
     3) 가로 레일 — 스냅 · 패들 · 도트
     ═══════════════════════════════════════════════════════════════════ */
  var RAILS = [];
  var PAD_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 5 8 12 15 19"></polyline></svg>';
  var PAD_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 5 16 12 9 19"></polyline></svg>';

  function makePad(dir, label) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'a120-pad';
    b.setAttribute('aria-label', label);
    b.innerHTML = dir < 0 ? PAD_L : PAD_R;
    return b;
  }

  function railStep(el, from) {
    var kids = el.children, first = null;
    for (var i = (from || 0); i < kids.length; i++) {
      if (kids[i].getBoundingClientRect().width > 3) { first = kids[i]; break; }
    }
    if (!first) return Math.max(120, el.clientWidth * 0.8);
    var gap = 12;
    try { gap = parseFloat(getComputedStyle(el).columnGap) || parseFloat(getComputedStyle(el).gap) || 12; } catch (e) {}
    return Math.max(60, first.getBoundingClientRect().width + gap);
  }

  function enhanceRail(el, opts) {
    if (!el || el.__a120rail) return null;
    opts = opts || {};
    el.__a120rail = 1;
    var cls = typeof el.className === 'string' ? el.className : '';
    var chip = !!opts.chip || /chip|pill|sw-row/.test(cls);
    el.classList.add('a120-rail');
    if (chip) el.classList.add('a120-chip');

    /* 이미 애플 레일(dots)이 붙은 곳은 패들만 더한다 */
    var nav = el.nextElementSibling && el.nextElementSibling.classList &&
      el.nextElementSibling.classList.contains('ap-rail-nav') ? el.nextElementSibling : null;
    if (!nav && el.parentNode) nav = el.parentNode.querySelector('.ap-rail-nav');
    /* 카드가 직접 만든 .a120-nav 가 뒤에 있으면 그것을 쓴다 */
    var ownSkeleton = el.nextElementSibling && el.nextElementSibling.classList &&
      el.nextElementSibling.classList.contains('a120-nav') ? el.nextElementSibling : null;
    var own = false;
    var prev = null, next = null, dots = null;

    if (nav) {
      var dotBox = nav.querySelector('.ap-dots') || nav;
      prev = makePad(-1, '이전 카드');
      next = makePad(1, '다음 카드');
      nav.insertBefore(prev, dotBox);
      nav.appendChild(next);
    } else if (ownSkeleton) {
      dots = ownSkeleton.querySelector('.a120-dots');
      if (!dots) {
        dots = document.createElement('div');
        dots.className = 'a120-dots';
        ownSkeleton.appendChild(dots);
      }
      prev = makePad(-1, '이전 카드');
      next = makePad(1, '다음 카드');
      ownSkeleton.insertBefore(prev, dots);
      ownSkeleton.appendChild(next);
      own = true;
      opts.dots = dots;
    } else {
      /* 부모가 가로 flex 면 nav 를 끼워 넣지 않는다(레이아웃 보존) */
      var pcs = el.parentNode ? getComputedStyle(el.parentNode) : null;
      var rowFlex = pcs && /flex/.test(pcs.display) && !/column/.test(pcs.flexDirection || '');
      if (rowFlex && !opts.forceNav) return el;
      var wrap = document.createElement('div');
      wrap.className = 'a120-nav';
      prev = makePad(-1, '이전 카드');
      next = makePad(1, '다음 카드');
      dots = document.createElement('div');
      dots.className = 'a120-dots';
      wrap.appendChild(prev); wrap.appendChild(dots); wrap.appendChild(next);
      var anchor = (el.nextElementSibling && el.nextElementSibling.classList.contains('a120-nav')) ? null : el;
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(wrap, anchor.nextSibling);
      own = true;
      opts.dots = dots;
    }

    var state = { step: 0, pages: 1, dotEls: [] };
    function measure() {
      state.step = railStep(el, opts.stepFrom || 0);
      var per = Math.max(1, Math.round((el.clientWidth + 12) / state.step));
      var n = 0;
      for (var i = (opts.stepFrom || 0); i < el.children.length; i++) if (el.children[i].getBoundingClientRect().width > 3) n++;
      state.pages = Math.max(1, n - per + 1);
    }
    function buildDots() {
      if (!dots) return;
      measure();
      if (dots.children.length === state.pages) { state.dotEls = $$('.a120-dot', dots); return; }
      dots.innerHTML = '';
      state.dotEls = [];
      for (var i = 0; i < state.pages; i++) {
        var d = document.createElement('button');
        d.type = 'button';
        d.className = 'a120-dot' + (i === 0 ? ' is-on' : '');
        d.setAttribute('data-i', String(i));
        d.setAttribute('aria-label', (i + 1) + ' / ' + state.pages + ' 위치로');
        d.addEventListener('click', function () {
          var idx = Number(this.getAttribute('data-i'));
          el.scrollTo({ left: idx * state.step, behavior: REDUCED ? 'auto' : 'smooth' });
        });
        dots.appendChild(d);
        state.dotEls.push(d);
      }
    }
    function paint() {
      var i = Math.round(el.scrollLeft / (state.step || 1));
      var max = state.pages - 1;
      if (i > max) i = max;
      if (i < 0) i = 0;
      if (prev) prev.disabled = el.scrollLeft <= 2;
      if (next) next.disabled = el.scrollLeft >= el.scrollWidth - el.clientWidth - 2;
      for (var k = 0; k < state.dotEls.length; k++) {
        var on = k === i;
        if (state.dotEls[k].classList.contains('is-on') !== on) state.dotEls[k].classList.toggle('is-on', on);
      }
    }
    var raf = 0;
    el.addEventListener('scroll', function () {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; paint(); });
    }, { passive: true });
    if (prev) prev.addEventListener('click', function () {
      el.scrollBy({ left: -state.step * Math.max(1, Math.floor(el.clientWidth / state.step)), behavior: REDUCED ? 'auto' : 'smooth' });
      haptic(5);
    });
    if (next) next.addEventListener('click', function () {
      el.scrollBy({ left: state.step * Math.max(1, Math.floor(el.clientWidth / state.step)), behavior: REDUCED ? 'auto' : 'smooth' });
      haptic(5);
    });
    buildDots();
    paint();
    setTimeout(function () { if (own) buildDots(); paint(); }, 700);
    var entry = { el: el, refresh: function () { if (own) buildDots(); paint(); } };
    RAILS.push(entry);
    return el;
  }

  var RAIL_SEL = 'ol.dtl, #phCards, #zcChips, .a120-lu-rail, .ap-rail, .ph-cards, .gloss-chips,'
    + ' .v185-pick, [class*="chips"], [class*="rail"], [class*="cards"], [class*="strip"], [class*="carousel"]';

  /* 무거운 전체 스캔 대신, 가로로 넘어갈 만한 후보만 좁혀서 본다.
     (스크롤 프레임을 붙잡지 않도록 탭을 옮겼을 때만 한 번) */
  function scanRails(root) {
    /* v332 — 전환 중에는 훑지 않는다(창이 닫힌 뒤 queueRails 가 한 번 더 부른다) */
    if (window.__sg5v332Hold && window.__sg5v332Hold(scanRails, this, arguments)) return;
    var scope = root || document.querySelector('.rv-pane.is-active') || document;
    var nodes = scope.querySelectorAll(RAIL_SEL);
    var n = 0;
    for (var i = 0; i < nodes.length && n < 14; i++) {
      var el = nodes[i];
      if (el.__a120rail) continue;
      if (el === $('anQuickVp')) continue;
      if (el.clientWidth < 90) continue;
      if (el.scrollWidth - el.clientWidth < 12) continue;
      if (el.children.length < 2) continue;
      var cs;
      try { cs = getComputedStyle(el); } catch (e) { continue; }
      if (!/auto|scroll/.test(cs.overflowX)) continue;
      var cls = typeof el.className === 'string' ? el.className : '';
      if (enhanceRail(el, {
        chip: /chip|pill|sw-row|tabs/i.test(cls),
        stepFrom: el.id === 'a120LuRail' ? 1 : 0,
        forceNav: el.id === 'a120LuRail'
      })) n++;
    }
    return n;
  }

  function refreshRails() {
    for (var i = 0; i < RAILS.length; i++) {
      try { if (document.documentElement.contains(RAILS[i].el) && RAILS[i].el.clientWidth) RAILS[i].refresh(); } catch (e) {}
    }
  }

  /* ═══════════════════════════════════════════════════════════════════
     4) 스티키 히어로 + 프로그레스 필
     ═══════════════════════════════════════════════════════════════════ */
  var TABCAP = { home: '홈', biz: '사업·계산', market: '시세·뉴스', docs: '소통', lounge: '소통' };
  function initHeroProgress() {
    if ($('a120Hero')) return;
    var hero = document.createElement('div');
    hero.className = 'a120-hero';
    hero.id = 'a120Hero';
    hero.innerHTML = '<div class="a120-hero-in" id="a120HeroIn" role="button" tabindex="0" aria-label="맨 위로">'
      + '<span class="a120-hero-tab" id="a120HeroTab">홈</span>'
      + '<span class="a120-hero-sep"></span>'
      + '<span class="a120-hero-sec" id="a120HeroSec">서금사5구역</span>'
      + '</div>';
    document.body.appendChild(hero);

    var tabEl = $('a120HeroTab'), secEl = $('a120HeroSec'), inEl = $('a120HeroIn');
    /* v529 — 숨김 상태에서는 키보드 포커스가 닿지 않게(보일 때만 tabindex=0) */
    if (inEl) inEl.tabIndex = -1;
    var secCache = [], cacheAt = 0, raf = 0, heroOn = false, lastY = 0, upAt = 0;

    function headerH() {
      /* v276 — 헤더는 스크롤에 따라 높이가 바뀌지만(라지타이틀 접힘) 매 프레임 재도
         의미가 없다. 200ms 에 한 번만 재고 그 사이는 캐시.
         querySelector('.rv-header') 도 매번 3만 노드를 훑으므로 참조를 기억한다. */
      var h = headerH.__el;
      if (!h || !h.isConnected) h = headerH.__el = document.querySelector('.rv-header');
      var t = Date.now();
      if (headerH.__at && t - headerH.__at < 200 && headerH.__h) return headerH.__h;
      headerH.__at = t;
      headerH.__h = h ? h.offsetHeight : 52;
      return headerH.__h;
    }
    function activePane() {
      return document.querySelector('.rv-pane.is-active');
    }
    /* '제목. 설명' 형태면 설명 쪽을, 한 덩어리면 그대로 쓴다 */
    function chipTitle(raw) {
      var s = String(raw || '').replace(/\s+/g, ' ').trim();
      if (!s) return '';
      var parts = s.split(/[.·|]/);
      var out = s;
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i].trim();
        if (p.length >= 3) { out = p; break; }
      }
      return out.replace(/\.$/, '');
    }
    function measureSections(pane) {
      if (window.SG5Smooth && SG5Smooth.pause(function () { measureSections(pane); })) return;
      var st = window.SG5Smooth ? SG5Smooth.y() : (window.pageYOffset || document.documentElement.scrollTop || 0);
      var list = [];
      var secs = pane.querySelectorAll('section.section');
      for (var i = 0; i < secs.length; i++) {
        var el = secs[i];
        if (!el.getClientRects().length) continue;
        var r = el.getBoundingClientRect();
        if (r.height < 40) continue;
        var kick = el.querySelector('.section-kicker');
        var t = chipTitle(kick ? kick.textContent : '');
        if (!t || t.length > 22) {
          var h2 = el.querySelector('h2');
          var h2t = chipTitle(h2 ? h2.textContent : '');
          if (h2t) t = h2t;
        }
        list.push({ el: el, top: r.top + st, t: t || '안내' });
      }
      secCache = list;
      cacheAt = Date.now();
    }
    function update() {
      if (window.__a120NoHero) return;
      /* v273 — 전환·모달 모션 중에는 섹션을 다시 재지 않는다(끝나면 한 번) */
      if (window.SG5Smooth && SG5Smooth.pause(update)) return;
      var pane = activePane();
      if (!pane) return;
      var st = window.SG5Smooth ? SG5Smooth.y() : (window.pageYOffset || document.documentElement.scrollTop || 0);
      var hh = headerH();
      if (update.__hdr !== hh) {
        /* v276 — 같은 값이면 쓰지 않는다. documentElement 의 사용자 속성은 모든 요소에
           상속되어, 한 번 바꿀 때마다 문서 전체 스타일이 다시 계산된다. */
        update.__hdr = hh;
        document.documentElement.style.setProperty('--a120-hdr', hh + 'px');
      }

      var tabKey = pane.getAttribute('data-pane') || 'home';
      if (tabEl && tabEl.textContent !== (TABCAP[tabKey] || '홈')) tabEl.textContent = TABCAP[tabKey] || '홈';

      if (!secCache.length || Date.now() - cacheAt > 900) measureSections(pane);
      var cur = null, i;
      for (i = 0; i < secCache.length; i++) {
        if (secCache[i].top <= st + hh + 46) cur = secCache[i];
        else break;
      }
      /* 큰 제목 축소는 사이트(v212 라지타이틀 · v222 리퀴드)가 이미 하고 있어
         같은 속성을 두 번 쓰지 않는다. */

      if (cur && secEl) {
        var label = cur.t.length > 26 ? cur.t.slice(0, 25) + '…' : cur.t;
        if (secEl.textContent !== label) secEl.textContent = label;
      }
      var sheet = document.body.classList.contains('ap-sheet-open') ||
        document.body.classList.contains('a120-modal-open');
      /* 검색 창을 열었거나 입력 중이면 히어로 칩은 비켜 준다 */
      var form = $('phSearchForm');
      /* v276 — getComputedStyle 은 문서 전체 재계산을 부릅니다. 표시 상태를 바꿀 수
         있는 것은 인라인 style·class·hidden 뿐이라, 그 '서명'이 바뀔 때만 다시 잽니다. */
      var searchOpen = false;
      if (form) {
        var fsig = (form.getAttribute('style') || '') + '|' + form.className + '|' + (form.hidden ? 1 : 0);
        if (update.__sSig !== fsig) {
          update.__sSig = fsig;
          try { update.__sOpen = getComputedStyle(form).display !== 'none'; } catch (e) { update.__sOpen = false; }
        }
        searchOpen = !!update.__sOpen;
      }
      var ae = document.activeElement;
      var typing = !!(ae && /INPUT|TEXTAREA/.test(ae.tagName));
      /* iOS 처럼 위로 올릴 때만 작은 제목을 내려 준다(내릴 때는 본문에 집중).
         다만 MY BOX 요약 캡슐이 같은 자리를 쓰고 있으면 비켜 준다. */
      var dirUp = st < (lastY - 2);
      if (dirUp) upAt = Date.now();
      var recentUp = Date.now() - upAt < 1400;
      lastY = st;
      var cap = $('sg5StickyKpiCapsule');
      var capOn = false;
      if (cap) {
        /* v276 — 캡슐 표시 상태도 '서명(style·class·hidden)'이 바뀔 때만 잽니다. */
        var csig = (cap.getAttribute('style') || '') + '|' + cap.className + '|' + (cap.hidden ? 1 : 0) +
          '|' + (cap.getAttribute('aria-hidden') || '') + '|' + (document.body.getAttribute('data-rv-tab') || '');
        if (update.__cSig !== csig) {
          update.__cSig = csig;
          try {
            var ccs = getComputedStyle(cap);
            update.__cOn = ccs.display !== 'none' && ccs.visibility !== 'hidden' && parseFloat(ccs.opacity) > 0.05;
          } catch (e) { update.__cOn = false; }
        }
        capOn = !!update.__cOn;
      }
      var should = st > 260 && recentUp && !sheet && !searchOpen && !typing && !capOn;
      if (should !== heroOn) {
        heroOn = should;
        hero.classList.toggle('on', should);
      }
      /* v529 — 보일 때만 키보드 포커스 허용 */
      if (inEl) { var wantTi = should ? 0 : -1; if (inEl.tabIndex !== wantTi) inEl.tabIndex = wantTi; }
      hero.setAttribute('aria-hidden', should ? 'false' : 'true');
    }
    function tick() { raf = 0; safe(update, 'hero'); }
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
    window.addEventListener('resize', function () { secCache = []; setTimeout(tick, 80); }, { passive: true });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { secCache = []; tick(); } });

    /* 탭이 바뀌면 제목·진행률을 그 탭 기준으로 다시 */
    if ('MutationObserver' in window) {
      var mo = new MutationObserver(function () {
        secCache = [];
        setTimeout(function () {
          tick();
          if (window.a120RevealInView) window.a120RevealInView();
        }, 90);
      });
      mo.observe(document.body, { attributes: true, attributeFilter: ['data-rv-tab'] });
    }
    /* 스크롤이 멈추면 정확히 한 번 더 */
    var settleT = 0;
    window.addEventListener('scroll', function () {
      clearTimeout(settleT);
      settleT = setTimeout(function () {
        secCache = [];
        tick();
        if (window.a120RevealInView) window.a120RevealInView();
      }, 160);
    }, { passive: true });

    function goTop() {
      var pane = activePane();
      var y = pane ? (pane.getBoundingClientRect().top + (window.pageYOffset || 0) - headerH() + 2) : 0;
      try { window.scrollTo({ top: Math.max(0, y), behavior: REDUCED ? 'auto' : 'smooth' }); }
      catch (e) { window.scrollTo(0, Math.max(0, y)); }
      haptic(6);
    }
    if (inEl) {
      inEl.addEventListener('click', goTop);
      /* v529 — 키보드 Enter/Space 로도 맨 위로 */
      inEl.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar' || e.code === 'Space') {
          e.preventDefault();
          goTop();
        }
      });
    }
    tick();
    setTimeout(tick, 400);
  }

  /* ═══════════════════════════════════════════════════════════════════
     5) Apple '라인업 비교하기' — 평형 스펙 매트릭스
     ═══════════════════════════════════════════════════════════════════ */
  var TYPES = [
    { key: '59', name: '59타입', pyeong: 25, gfa: 41, price: 450000000, hh: 596, jeon: '전용 59.62~59.95㎡', col: '#0a84ff' },
    { key: '84', name: '84타입', pyeong: 34, gfa: 55, price: 627780000, hh: 2183, jeon: '전용 84.18~84.88㎡', col: '#34c759' },
    { key: '95T', name: '95T타입', pyeong: 38, gfa: 62, price: 780000000, hh: 4, jeon: '전용 95.52㎡', col: '#ff9f0a' },
    { key: '99', name: '99타입', pyeong: 40, gfa: 65, price: 740000000, hh: 454, jeon: '전용 99.02~99.43㎡', col: '#5e5ce6' },
    { key: '103T', name: '103T타입', pyeong: 42, gfa: 68, price: 840000000, hh: 4, jeon: '전용 103.50㎡', col: '#bf5af2' },
    { key: '116', name: '116타입', pyeong: 47, gfa: 76, price: 860000000, hh: 55, jeon: '전용 116.96㎡', col: '#30b0c7' },
    { key: '127', name: '127타입', pyeong: 51, gfa: 83, price: 940000000, hh: 120, jeon: '전용 127.33~127.94㎡', col: '#ff375f' }
  ];
  var LAND_M2 = 149683;              /* 고시 대지면적 (사업 개요 스펙과 같은 값) */
  var HH_PLAN = 3802;                /* 고시 계획 세대수 (임대 386 포함) */
  var MARKET_PY = 941460000 / 34;    /* 래미안포레스티지 84㎡ 실거래 9억 4,146만 ÷ 34평 */

  function avgPyeong() {
    var s = 0, n = 0;
    TYPES.forEach(function (t) { s += t.pyeong * t.hh; n += t.hh; });
    return n ? s / n : 34;
  }
  function landShare(t) {
    return (LAND_M2 / HH_PLAN) * (t.pyeong / avgPyeong());
  }
  function marketOf(t) { return t.pyeong * MARKET_PY; }
  function marginOf(t) { return marketOf(t) - t.price; }

  function buildLineup() {
    var card = document.createElement('div');
    card.className = 'a120-card';
    card.id = 'a120Lineup';

    var maxMargin = 1;
    TYPES.forEach(function (t) { maxMargin = Math.max(maxMargin, Math.abs(marginOf(t))); });

    var h = '<p class="a120-eyebrow">라인업 비교하기</p>'
      + '<h3 class="a120-title">일곱 평형을 나란히 놓고 봅니다</h3>'
      + '<p class="a120-dek">고시 세대수와 조합원 분양가, 인근 대장 단지 실거래를 같은 기준으로 맞췄습니다. '
      + '색 칩을 누르면 그 평형으로 넘어갑니다.</p>'
      + '<div class="a120-sw-row" id="a120LuSw" role="tablist" aria-label="비교할 평형 선택">';
    TYPES.forEach(function (t, i) {
      h += '<button type="button" class="a120-sw' + (t.key === '84' ? ' is-on' : '') + '" role="tab"'
        + ' aria-selected="' + (t.key === '84' ? 'true' : 'false') + '" data-i="' + i + '"'
        + ' style="--sw:' + t.col + '"><i></i>' + esc(t.name) + '</button>';
    });
    h += '</div>';
    h += '<p class="a120-lu-sum" id="a120LuSum" aria-live="polite"></p>';

    h += '<div class="a120-lu-wrap"><div class="a120-lu-rail" id="a120LuRail">';
    /* 왼쪽 고정 라벨 열 */
    h += '<div class="a120-lu-col a120-lu-labels" aria-hidden="true"><div class="a120-lu-h"></div>';
    ['공급면적', '추정 연면적', '평당 조합원가', '대지지분(추정)', '인근 시세(추정)', '예상 차익(추정)', '세대수'].forEach(function (k) {
      h += '<div class="a120-lu-r k">' + k + '</div>';
    });
    h += '</div>';

    TYPES.forEach(function (t, i) {
      var land = landShare(t);
      var m = marginOf(t);
      var pct = (m / t.price) * 100;
      h += '<div class="a120-lu-col' + (t.key === '84' ? ' is-sel' : '') + '" data-i="' + i + '" data-price="' + t.price + '">'
        + '<div class="a120-lu-h"><span class="n"><i style="--sw:' + t.col + '"></i>' + esc(t.name) + '</span>'
        + '<span class="s">' + esc(t.jeon) + '</span></div>'
        + '<div class="a120-lu-r v"><b>' + t.pyeong + '평</b></div>'
        + '<div class="a120-lu-r v"><b>약 ' + t.gfa + '평</b><em>공급 × 1.62</em></div>'
        + '<div class="a120-lu-r v"><b>' + eok(t.price / t.pyeong) + '</b><em>총 ' + eok(t.price) + '</em></div>'
        + '<div class="a120-lu-r v"><b>' + land.toFixed(1) + '㎡</b><em>' + (land / 3.3058).toFixed(1) + '평</em></div>'
        + '<div class="a120-lu-r v"><b>' + eok(marketOf(t)) + '</b><em>평당 2,769만</em></div>'
        + '<div class="a120-lu-r v hi"><b>' + (m > 0 ? '+' : '') + eok(m) + '</b><em>+' + pct.toFixed(1) + '%</em></div>'
        + '<div class="a120-lu-r v"><b>' + n0(t.hh) + '</b><em>세대</em></div>'
        + '</div>';
    });
    h += '</div></div>';
    h += '<div class="a120-nav"><div class="a120-dots"></div></div>';
    h += '<p class="a120-src">조합원가는 조합이 통지한 <b>84타입 약 6억 2,778만 원</b>을 기준으로 평형별 추정치를 쓴 값입니다. '
      + '인근 시세는 <b>래미안포레스티지 84㎡ 실거래 9억 4,146만 원 ÷ 34평</b>을 평당으로 환산해 적용했고, '
      + '대지지분은 고시 대지면적 <b>149,683㎡ ÷ 3,802세대</b>를 공급면적 비례로 나눈 추정치입니다. '
      + '입주권 프리미엄·취득세·이주비 이자는 넣지 않았습니다. 실수익은 아래 <b>안전마진 계산기</b>에서 확인하세요.</p>';
    card.innerHTML = h;

    /* 요약 줄 */
    function sumText(t) {
      var m = marginOf(t);
      return t.name + ' · 차익 ' + (m > 0 ? '+' : '') + eok(m) + ' (' + ((m / t.price) * 100).toFixed(1) + '%)';
    }
    var sumEl = card.querySelector('#a120LuSum');
    var rail = card.querySelector('#a120LuRail');
    var cols = $$('.a120-lu-col[data-i]', rail);
    var chips = $$('.a120-sw', card);
    card.querySelector('.a120-lu-col[data-i="1"]');
    function select(i, scroll) {
      for (var k = 0; k < cols.length; k++) cols[k].classList.toggle('is-sel', k === i);
      for (var c = 0; c < chips.length; c++) {
        var on = c === i;
        chips[c].classList.toggle('is-on', on);
        chips[c].setAttribute('aria-selected', on ? 'true' : 'false');
      }
      if (sumEl) sumEl.textContent = sumText(TYPES[i]);
      if (scroll && rail && cols[i]) {
        /* v364 · 사용자 제보 — 고정 라벨 열(92px)이 레일 왼쪽 여백(14px)에 붙어 있어
           예전 보정(-92)으로는 고른 열의 앞글자가 라벨 밑으로 14px 파고들었다.
           라벨 폭 + 여백만큼 빼서 고른 열이 라벨 바로 오른쪽에 서게 한다. */
        var labEl = rail.querySelector('.a120-lu-labels');
        var padL = parseFloat(getComputedStyle(rail).paddingLeft) || 14;
        var stickyW = (labEl ? labEl.offsetWidth : 92) + padL;
        /* 글자 크기 '아주 크게'에서는 조상에 zoom(1.13·1.26)이 걸린다. 그때 rect는 화면 px,
           scrollLeft 는 레이아웃 px 라 그대로 빼면 배율만큼 어긋나 고른 열이 라벨 밑으로
           들어간다. rect 폭 ÷ offsetWidth 로 실제 배율을 재서 레이아웃 px 로 되돌린다. */
        var rc = rail.getBoundingClientRect();
        var zf = (rail.offsetWidth && rc.width) ? (rc.width / rail.offsetWidth) : 1;
        if (!(zf > 0.2 && zf < 5)) zf = 1;
        var left = (cols[i].getBoundingClientRect().left - rc.left) / zf + rail.scrollLeft - stickyW;
        try { rail.scrollTo({ left: Math.max(0, left), behavior: REDUCED ? 'auto' : 'smooth' }); } catch (e) {}
      }
    }
    chips.forEach(function (b) {
      b.addEventListener('click', function () {
        select(Number(b.getAttribute('data-i')), true);
        haptic(6);
      });
    });
    rail.addEventListener('scroll', function () {
      var mid = rail.getBoundingClientRect().left + 96 + 52;
      var best = 0, bestD = 1e9;
      for (var k = 0; k < cols.length; k++) {
        var r = cols[k].getBoundingClientRect();
        var d = Math.abs(r.left + r.width / 2 - mid);
        if (d < bestD) { bestD = d; best = k; }
      }
      if (!cols[best] || !cols[best].classList.contains('is-sel')) select(best, false);
    }, { passive: true });
    select(1, false);
    return card;
  }

  function mountLineup() {
    var sec = $('rgSummary');
    if (!sec) return false;
    if ($('a120Lineup')) return true;
    var c = buildLineup();
    var last = sec.querySelector('.rg-card');
    if (last && last.parentNode) last.parentNode.insertBefore(c, last.nextSibling);
    else sec.appendChild(c);
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     6) Apple 식 아코디언 — 조합원 권리 (한 번에 하나만)
     ═══════════════════════════════════════════════════════════════════ */
  var ACC = [
    {
      t: '총회 열기 — 과반수 출석', short: '과반수 출석', pct: 50, tx: '1,151',
      cap: '조합원 2,301명의 과반수가 모여야 회의가 열립니다',
      kv: [['과반수', '1,151명'], ['직접 출석', '10% · 231명'], ['관리처분·사업시행', '20% · 461명']],
      p: '총회는 조합원 <b>과반수 출석</b>으로 열립니다. 직접 출석만으로는 10% 이상, 관리처분계획·사업시행계획을 의결하는 총회는 20% 이상이 직접 와야 합니다. 서면결의서를 낸 조합원은 출석으로 계산되지만 직접 출석자로 보지는 않습니다.',
      law: '도시정비법 제45조'
    },
    {
      t: '관리처분계획 — 과반수, 10% 늘면 3분의 2', short: '3분의 2', pct: 66.7, tx: '1,534',
      cap: '정비사업비가 10% 이상 늘면 3분의 2 찬성이 필요합니다',
      kv: [['과반수 찬성', '1,151명'], ['비용 10%↑', '1,534명'], ['상한', '2,301명']],
      p: '관리처분계획은 조합원 과반수 찬성으로 의결합니다. 다만 <b>정비사업비가 10% 이상 늘어나는 변경</b>이라면 3분의 2 이상의 찬성이 필요합니다. 분담금이 크게 달라지는 안건일수록 문턱이 높아지는 구조입니다.',
      law: '도시정비법 제45조'
    },
    {
      t: '시공자 선정 — 직접 출석 과반수', short: '직접 출석', pct: 50, tx: '1,151',
      cap: '서면결의서만 낸 조합원은 직접 출석자로 보지 않습니다',
      kv: [['직접 출석 과반수', '1,151명'], ['서면결의', '출석 인정'], ['직접 출석 인정', '불인정']],
      p: '시공자 선정·변경 총회는 <b>조합원 과반수의 직접 출석</b>이 필요합니다. 서면결의서를 철회하고 직접 참석하지 않는 한 직접 출석자로 인정되지 않으므로, 위임이나 서면으로만 처리된 총회는 요건을 다시 확인해야 합니다.',
      law: '법 제29조 · 계약업무 처리기준 제35조'
    },
    {
      t: '자료 공개·열람 — 15일 이내', short: '15일', pct: 100, tx: '15일',
      cap: '회의록·계약서·자금 내역은 15일 안에 공개해야 합니다',
      kv: [['공개 기한', '15일'], ['열람 요구 응답', '15일'], ['위반', '1년 이하 징역']],
      p: '의사록·계약서·월별 자금 내역 등은 작성·변경 후 <b>15일 이내</b>에 공개해야 하고, 조합원이 열람·복사를 요구하면 <b>15일 이내</b>에 응해야 합니다. 이를 이행하지 않으면 1년 이하 징역 또는 1천만 원 이하 벌금 대상입니다.',
      law: '도시정비법 제124조 · 제138조'
    },
    {
      t: '서면결의 — 이 세 가지만 확인', short: '3가지', pct: 60, tx: '3',
      cap: '철회 가능 여부, 대리인 범위, 백지 위임을 확인하세요',
      kv: [['철회 가능', '시공자 선정'], ['대리인', '배우자·직계 등'], ['백지 위임', '요구할 수 없음']],
      p: '서면으로 의결권을 내면 ‘출석’으로 계산되지만, <b>시공자 선정 총회에서는 서면결의서를 철회하고 직접 출석</b>해야 직접 참석자로 인정됩니다. 대리인 행사는 배우자·직계존비속·형제자매 등 법이 정한 경우로 제한되고, 안건 설명 없는 백지 위임은 요구할 수 없습니다.',
      law: '도시정비법 제45조 · 판례'
    }
  ];

  var ACC_C = 2 * Math.PI * 24;
  function accRing(pct, tx) {
    var c = ACC_C, on = (c * Math.max(0, Math.min(100, pct))) / 100;
    return '<svg viewBox="0 0 56 56" aria-hidden="true">'
      + '<circle class="bg" cx="28" cy="28" r="24" fill="none" stroke-width="4.6"></circle>'
      + '<circle class="fg" id="a120AccFg" cx="28" cy="28" r="24" fill="none" stroke-width="4.6" stroke-linecap="round"'
      + ' stroke-dasharray="' + on.toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 28 28)"></circle>'
      + '</svg><span class="tx" id="a120AccTx">' + esc(tx) + '</span>';
  }

  function buildAccordion() {
    var card = document.createElement('div');
    card.className = 'a120-card';
    card.id = 'a120Rights';
    var h = '<p class="a120-eyebrow">한 번에 하나씩</p>'
      + '<h3 class="a120-title">한 표의 무게 — 의결 요건 다섯 가지</h3>'
      + '<p class="a120-dek">항목을 누르면 필요한 숫자와 근거가 함께 바뀝니다. 조합원 2,301명 기준입니다.</p>'
      + '<div class="a120-acc-top">'
      + '<div class="a120-acc-ring" id="a120AccRing">' + accRing(ACC[0].pct, ACC[0].tx) + '</div>'
      + '<div class="a120-acc-cap"><b id="a120AccCap">' + esc(ACC[0].cap) + '</b>'
      + '<span id="a120AccKv">' + ACC[0].kv.map(function (k) { return k[0] + ' ' + k[1]; }).join(' · ') + '</span></div>'
      + '</div><div class="a120-acc-list" role="list">';
    ACC.forEach(function (a, i) {
      h += '<div class="a120-acc-item' + (i === 0 ? ' open' : '') + '" data-i="' + i + '" role="listitem">'
        + '<button type="button" class="a120-acc-btn" aria-expanded="' + (i === 0 ? 'true' : 'false') + '">'
        + '<span class="no">0' + (i + 1) + '</span><span class="tt">' + esc(a.t) + '</span>'
        + '<span class="ch"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg></span>'
        + '</button>'
        + '<div class="a120-acc-panel"><div class="a120-acc-in">'
        + '<div class="a120-acc-kv">' + a.kv.map(function (k) {
          return '<span>' + esc(k[0]) + ' <b>' + esc(k[1]) + '</b></span>';
        }).join('') + '</div>'
        + '<p>' + a.p + '</p>'
        + '<span class="a120-acc-law">' + esc(a.law) + '</span>'
        + '</div></div></div>';
    });
    h += '</div><p class="a120-src">조합원 수 <b>2,301명</b>(2026.09.30 기준)으로 계산한 정족수입니다. '
      + '정관에 다른 규정이 있으면 정관이 우선하므로, 총회 전에는 조합이 배포한 안건 설명서와 함께 확인하세요.</p>';
    card.innerHTML = h;

    var items = $$('.a120-acc-item', card);
    var fg = card.querySelector('#a120AccFg');
    var tx = card.querySelector('#a120AccTx');
    var cap = card.querySelector('#a120AccCap');
    var kv = card.querySelector('#a120AccKv');

    function paintVisual(i) {
      var a = ACC[i];
      if (!a) return;
      if (tx) {
        tx.classList.add('swap');
        setTimeout(function () {
          tx.textContent = a.tx;
          tx.classList.remove('swap');
        }, 170);
      }
      if (cap) {
        cap.classList.add('swap');
        setTimeout(function () {
          cap.textContent = a.cap;
          cap.classList.remove('swap');
        }, 170);
      }
      if (kv) kv.textContent = a.kv.map(function (k) { return k[0] + ' ' + k[1]; }).join(' · ');
      if (fg) {
        var on = (ACC_C * Math.max(0, Math.min(100, a.pct))) / 100;
        fg.setAttribute('stroke-dasharray', on.toFixed(1) + ' ' + ACC_C.toFixed(1));
      }
    }
    function setOpen(i) {
      items.forEach(function (it, k) {
        var panel = it.querySelector('.a120-acc-panel');
        var btn = it.querySelector('.a120-acc-btn');
        var open = k === i;
        it.classList.toggle('open', open);
        if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) {
          panel.style.height = panel.scrollHeight + 'px';
          var onEnd = function () {
            if (it.classList.contains('open')) panel.style.height = 'auto';
            panel.removeEventListener('transitionend', onEnd);
          };
          panel.addEventListener('transitionend', onEnd);
        } else {
          if (panel.style.height === 'auto' || !panel.style.height) {
            panel.style.height = panel.scrollHeight + 'px';
            void panel.offsetHeight;
          }
          panel.style.height = '0px';
        }
      });
      paintVisual(i);
    }
    items.forEach(function (it, i) {
      var btn = it.querySelector('.a120-acc-btn');
      if (btn) btn.addEventListener('click', function () {
        var isOpen = it.classList.contains('open');
        setOpen(isOpen ? -1 : i);
        haptic(5);
      });
    });
    /* 처음 열린 항목 높이 확정 */
    setTimeout(function () {
      var first = items[0] && items[0].querySelector('.a120-acc-panel');
      if (first && items[0].classList.contains('open')) first.style.height = first.scrollHeight + 'px';
      setTimeout(function () { if (first) first.style.height = 'auto'; }, 480);
    }, 200);
    return card;
  }

  function mountAccordion() {
    var sec = $('rights');
    if (!sec) return false;
    if ($('a120Rights')) return true;
    var c = buildAccordion();
    var anchor = $('v4RightsFold');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(c, anchor);
    else sec.appendChild(c);
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     부트
     ═══════════════════════════════════════════════════════════════════ */
  var mounted = {};
  function once(key, fn) {
    if (mounted[key]) return;
    var ok = false;
    try { ok = fn(); } catch (e) { if (window.console && console.warn) console.warn('[v245] ' + key, e && e.message); }
    if (ok !== false) mounted[key] = 1;
  }

  var railTimer = 0, railQueued = false;
  function queueRails(delay) {
    if (railQueued) return;
    railQueued = true;
    clearTimeout(railTimer);
    railTimer = setTimeout(function () {
      railQueued = false;
      if (window.SG5Smooth && SG5Smooth.hold()) { SG5Smooth.later(function () { queueRails(120); }); return; }
      safe(function () { scanRails(); }, 'rails');
    }, delay || 260);
  }

  function off(k) { return Array.isArray(window.__a120Off) && window.__a120Off.indexOf(k) >= 0; }
  function boot() {
    if (!off('css')) injectCss();
    if (!off('scroll')) once('scroll', initScrollCore);
    if (!off('contain')) once('contain', function () { initContain(); return true; }); else mounted.contain = 1;
    if (!off('hero')) once('hero', initHeroProgress); else mounted.hero = 1;
    once('lineup', mountLineup);
    once('accordion', mountAccordion);
    if (!off('reveal')) once('reveal', initReveal); else mounted.reveal = 1;
    if (!boot.railsDone && !off('rails')) { safe(function () { scanRails(); }, 'rails'); boot.railsDone = 1; }
  }

  var tries = 0;
  var tick = setInterval(function () {
    tries++;
    safe(boot);
    if (tries > 40) clearInterval(tick);
  }, 900);

  document.addEventListener('visibilitychange', function () { if (!document.hidden) safe(boot); });
  window.addEventListener('load', function () { setTimeout(function () { safe(boot); }, 300); });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(function () { safe(boot); }, 120); });
  } else {
    setTimeout(function () { safe(boot); }, 120);
  }
  /* 늦게 그려지는 카드 뒤에 한 번씩만 */
  [1400, 3800].forEach(function (ms) { setTimeout(function () { safe(function () { scanRails(); }, 'rails'); }, ms); });

  /* 탭·서브탭을 옮기면 그 화면의 레일을 새로 찾는다 */
  if ('MutationObserver' in window) {
    var moTab = new MutationObserver(function () { queueRails(320); });
    moTab.observe(document.body, { attributes: true, attributeFilter: ['data-rv-tab'] });
  }
  document.addEventListener('click', function (e) {
    if (!e.target || !e.target.closest) return;
    if (e.target.closest('.rv-tab, .rv-subtab, .sim-tab, .v4-mode-tab, [data-tab], [data-go]')) queueRails(380);
  }, true);

  var API = {
    version: V,
    boot: boot,
    scanRails: scanRails,
    refreshRails: refreshRails,
    mount: { lineup: mountLineup, accordion: mountAccordion, hero: initHeroProgress, reveal: initReveal }
  };
  window.SG5V245 = API;
})();
