/* ═══════════════════════════════════════════════════════════════════════════
   v248 · 애플 iPhone 전환·인터랙션 3종 (4차)
   ───────────────────────────────────────────────────────────────────────────
   ① 카드 자리에서 줌 모프 열기/닫기 (Shared Element Zoom)
      · 공고·자료·FAQ·신문 카드를 누르면 그 카드의 자리(rect·모서리 반경)에서
        상세 모달/시트가 화면 크기로 부드럽게 확대되고(scale + border-radius 모핑),
        닫으면 누른 자리로 다시 빨려 들어간다.
      · 새 팝업을 만들지 않고, 앱이 이미 여는 모달(#newsModal·#dlModal·pdf·
        sg5v-modal·시트)을 그대로 쓴다. 모달 내부의 네이티브 슬라이더·터치 감도
        (nm-flip-stage 의 가로 scroll-snap)는 건드리지 않는다 — transform 은
        바깥 카드(.news-modal)에만 잠깐 걸고 끝나면 지운다.
   ② 끝까지 내리면 다음 탭 당겨 넘기기 (Overscroll Pull-to-Next)
      · 활성 탭을 맨 아래까지 내린 뒤 살짝 더 당기면 "계속 당겨서 다음 탭(…)"
        알약이 차오르고, 임계치를 넘겨 놓으면 다음 탭으로 넘어간다.
      · 마지막 탭에서는 "홈으로 돌아가기"로 순환한다.
      · 세로 스크롤·가로 스와이프·당겨서 새로고침(v205)·5탭 스와이프(v246)와
        겹치지 않게, 맨 아래에서 위로 당기는 제스처만 받는다.
   ③ 계산기 만질 때 스포트라이트 집중
      · 분담금·이주비·DSR·안전마진 등 계산기 입력·슬라이더를 조작하는 동안
        주변 카드가 살짝 옅어지고 지금 만지는 카드만 또렷하게 남는다.
   ───────────────────────────────────────────────────────────────────────────
   · v245(진동 차단·검색창 z-index·네이티브 120Hz)·v246(탭 스와이프·챕터 알약)·
     v247(하단 검색 도킹·자동완성 밀어올리기)은 건드리지 않는다.
   · 새 api/*.js 없음 · 개인 입력은 localStorage 에도 저장하지 않는다(이 모듈은
     아무것도 저장하지 않는다).
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v248m) return;
  window.__sg5v248m = 1;

  var REDUCED = false;
  try { REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  /* ── 도구 ─────────────────────────────────────────────────────────── */
  function $(id) { return document.getElementById(id); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function clamp(v, lo, hi) { v = Number(v); if (!isFinite(v)) v = lo; return Math.max(lo, Math.min(hi, v)); }
  function raf(fn) { return (window.requestAnimationFrame || function (f) { return setTimeout(f, 16); })(fn); }
  function safe(tag, fn) {
    try { return fn(); } catch (e) { if (window.console && console.warn) console.warn('[v248m] ' + tag, e && e.message); }
  }
  function haptic(kind) {
    if (typeof window.sg5Haptic === 'function') { try { window.sg5Haptic(kind); return; } catch (e) {} }
    try { if (navigator.vibrate) navigator.vibrate(typeof kind === 'number' ? kind : 10); } catch (e) {}
  }
  function cls(el) { return (el && typeof el.className === 'string') ? el.className : ''; }

  /* ═══════════════════════════════════════════════════════════════════
     스타일
     ═══════════════════════════════════════════════════════════════════ */
  var CSS = `
/* ── ① 줌 모프 ───────────────────────────────────────────────────── */
.a248-zoom{ animation: none !important; transition: none !important; will-change: transform, border-radius, opacity; backface-visibility: hidden; }
.a248-zoom-out{ animation: none !important; transition: none !important; }

/* ── ② 당겨서 다음 탭 ────────────────────────────────────────────── */
#a248Pull{ position: fixed; left: 50%; z-index: 9350; display: flex; align-items: center; gap: 8px;
  height: 40px; padding: 0 15px 0 12px; border-radius: 999px; box-sizing: border-box;
  border: 1px solid rgba(255,255,255,.72); background: rgba(255,255,255,.9); color: #0b1b33;
  font-family: -apple-system, BlinkMacSystemFont, "Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
  font-size: .74rem; font-weight: 900; letter-spacing: -.03em; white-space: nowrap;
  box-shadow: 0 12px 30px rgba(6,20,40,.20), inset 0 1px 0 rgba(255,255,255,.8);
  -webkit-backdrop-filter: blur(18px) saturate(180%); backdrop-filter: blur(18px) saturate(180%);
  transform: translate3d(-50%,14px,0) scale(.94); opacity: 0; pointer-events: none;
  transition: opacity .18s ease, transform .3s cubic-bezier(.22,1,.36,1); overflow: hidden; }
html[data-theme="dark"] #a248Pull{ background: rgba(22,30,44,.9); color: #e8f1ff; border-color: rgba(120,170,255,.22);
  box-shadow: 0 14px 34px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.08); }
#a248Pull.on{ opacity: 1; transform: translate3d(-50%,0,0) scale(1); }
#a248Pull.armed{ transform: translate3d(-50%,0,0) scale(1.04); }
#a248Pull .ic-next{ font-style: normal; font-size: .92rem; opacity: .55; }
#a248Pull .t{ position: relative; z-index: 1; }
#a248Pull .bar{ position: absolute; left: 0; right: 0; bottom: 0; height: 3px; background: rgba(120,120,128,.18); }
#a248Pull .bar i{ display: block; height: 100%; width: 0; border-radius: 0 2px 2px 0;
  background: linear-gradient(90deg,#34c759,#0a84ff); transition: width .05s linear; }
body.a248-pulling .a246-pill, body.a248-pulling .to-top{ opacity: 0 !important; pointer-events: none !important; }

/* ── ③ 계산기 스포트라이트 ───────────────────────────────────────── */
body.a248-spot .rv-pane.is-active section.section.a248-dim{ opacity: .5; }
body.a248-spot .rv-pane.is-active section.section{ transition: opacity .3s cubic-bezier(.22,1,.36,1); }
body.a248-spot .rv-pane.is-active section.section.a248-spot-on{ opacity: 1; }
@media (prefers-reduced-motion: reduce){
  #a248Pull{ transition: none; }
  body.a248-spot .rv-pane.is-active section.section{ transition: none; }
}
`;

  function injectCss() {
    if ($('a248mCss')) return;
    var s = document.createElement('style');
    s.id = 'a248mCss';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ═══════════════════════════════════════════════════════════════════
     ① 카드 자리에서 줌 모프 열기 / 닫기
     ═══════════════════════════════════════════════════════════════════ */

  /* 모달·시트(앱이 이미 쓰는 겹침 화면) — 여는 순간과 닫는 순간만 감싼다 */
  var OVER_SEL = '#newsModal,#dlModal,#sg5AptModal,#pdfModal,#installGuideModal,' +
    '.pdf-modal-backdrop,.news-modal-backdrop,.sg5v-modal,.arc-modal-backdrop,' +
    '.sg5-auth-backdrop,.sens-modal-bd,.cmt-photo-modal,.att-modal,.rv-sheet,.sky-sheet,#lightbox';
  var SURF_SEL = '.news-modal,.pdf-modal,.sg5v-modal-box,.arc-modal,.sg5-auth-box,' +
    '.att-modal,.cmt-photo-dialog,.rv-sheet-card,.sky-sheet-card,#lightbox img,[role="document"]';

  var Z = { pending: null, active: null, closing: false, bypass: false, poll: 0, watch: 0 };

  function visible(el) {
    if (!el || !el.getClientRects || !el.getClientRects().length) return null;
    var cs; try { cs = getComputedStyle(el); } catch (e) { return null; }
    if (cs.display === 'none' || cs.visibility === 'hidden') return null;
    if (parseFloat(cs.opacity || '1') < 0.06) return null;
    return cs;
  }

  /* v249 — 오늘의 신문(#newsModal)은 이 줌 모프에서 완전히 제외한다.
     기사 모달은 바텀 시트 등장 애니메이션(apSheetUp)만으로 열려야 하고,
     카드 자리로 축소되는 모프가 겹치면 작게·반투명한 채로 멈춘다(제보). */
  function isNewsOverlay(el) {
    if (!el) return false;
    if (el.id === 'newsModal' || el.id === 'newsModalCard') return true;
    return !!(el.closest && el.closest('#newsModal'));
  }

  function isOpenOverlay(el) {
    if (isNewsOverlay(el)) return false;
    /* v273 — class 부터 본다. 겹침 30여 개의 rect·computed style 를 먼저 읽으면
       열리지도 않은 화면들을 매번 재게 되어 30ms 폴링이 1.4초 동안 문서를 훑었다. */
    var c = cls(el);
    var open = /(^|\s)(open|is-open|is-visible)(\s|$)/.test(c);
    if (!open && !(/rv-sheet|sky-sheet/.test(c) && !el.hasAttribute('hidden'))) return false;
    var cs = visible(el);
    if (!cs) return false;
    var r = el.getBoundingClientRect();
    if (r.width < window.innerWidth * 0.6 || r.height < window.innerHeight * 0.4) return false;
    return true;
  }

  function findOpenOverlay() {
    var list = $$(OVER_SEL);
    for (var i = 0; i < list.length; i++) if (isOpenOverlay(list[i])) return list[i];
    return null;
  }

  function surfaceOf(overlay) {
    var cands = $$(SURF_SEL, overlay).filter(function (el) { return !!visible(el); });
    if (cands.length) {
      /* 가장 넓은 카드가 상세 화면 본체다(안쪽 닫기 버튼·배지 제외) */
      var best = null, area = 0;
      cands.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var a = r.width * r.height;
        if (a > area) { area = a; best = el; }
      });
      if (best) return best;
    }
    var or = overlay.getBoundingClientRect();
    var oa = or.width * or.height;
    var kids = $$('*', overlay).slice(0, 40);
    var pick = null, pa = 0;
    kids.forEach(function (el) {
      if (!visible(el)) return;
      var r = el.getBoundingClientRect();
      var a = r.width * r.height;
      if (a < oa * 0.18 || a < 4000) return;
      if (a > pa) { pa = a; pick = el; }
    });
    return pick || overlay;
  }

  /* 누른 자리의 '카드' 찾기 — 안쪽에서 바깥으로, 모서리가 둥근 카드형 상자 */
  function cardOf(t) {
    var el = t && t.nodeType === 1 ? t : (t && t.parentElement);
    for (var i = 0; el && el !== document.body && i < 14; i++, el = el.parentElement) {
      if (el.nodeType !== 1) break;
      var r; try { r = el.getBoundingClientRect(); } catch (e) { break; }
      if (r.width < 130 || r.height < 46) continue;
      if (r.height > window.innerHeight * 0.9) continue;
      var cs; try { cs = getComputedStyle(el); } catch (e2) { break; }
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      var radius = parseFloat(cs.borderTopLeftRadius) || 0;
      var cardish = radius >= 8 || /card|item|tile|row|box|cell|bubble/i.test(cls(el));
      if (!cardish) continue;
      return { el: el, rect: { left: r.left, top: r.top, width: r.width, height: r.height }, r: radius };
    }
    return null;
  }

  function morphIn(surface, overlay) {
    var o = Z.pending;
    Z.pending = null;
    if (!o || !surface || Z.active) return;
    if (isNewsOverlay(overlay) || isNewsOverlay(surface)) { Z.pending = null; return; }
    /* v222(liquid)가 이미 이 겹침 화면을 모프했으면 두 번 그리지 않는다 */
    try { if (overlay && (overlay.__sg5ZoomSurf || overlay.__a248Zoomed)) return; } catch (e0) {}
    var b; try { b = surface.getBoundingClientRect(); } catch (e) { return; }
    if (b.width < 80 || b.height < 80) return;

    var baseRadius = parseFloat(getComputedStyle(surface).borderTopLeftRadius) || 0;
    var s = clamp(o.rect.width / b.width, 0.08, 1);
    var tx = (o.rect.left + o.rect.width / 2) - (b.left + b.width / 2);
    var ty = (o.rect.top + o.rect.height / 2) - (b.top + b.height / 2);
    var r0 = Math.min(o.r || 14, o.rect.width / 2) / s;

    Z.active = { surface: surface, overlay: overlay, el: o.el, rect: o.rect, r: o.r || 14, baseRadius: baseRadius };
    try { overlay.__a248Zoomed = 1; } catch (e1) {}

    surface.classList.add('a248-zoom');
    if (REDUCED || !surface.animate) return;
    try {
      var anim = surface.animate([
        { transform: 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0) scale(' + s.toFixed(3) + ')', borderRadius: r0.toFixed(1) + 'px', opacity: 0.62 },
        { transform: 'translate3d(0,0,0) scale(1)', borderRadius: baseRadius + 'px', opacity: 1 }
      ], { duration: 470, easing: 'cubic-bezier(.22,1,.36,1)' });
      var prevPe = surface.style.pointerEvents;
      surface.style.pointerEvents = 'none';
      var done = function () { surface.style.pointerEvents = prevPe || ''; };
      if (anim.finished && anim.finished.then) anim.finished.then(done, done); else setTimeout(done, 500);
    } catch (e) {}
  }

  function originNow(A) {
    var r = null;
    if (A.el && A.el.isConnected) { try { r = A.el.getBoundingClientRect(); } catch (e) {} }
    if (!r || !r.width) r = A.rect;
    return r;
  }

  function morphOut(cb) {
    var A = Z.active;
    if (!A || REDUCED || !A.surface || !A.surface.animate) { cleanupZoom(); if (cb) cb(); return; }
    var b; try { b = A.surface.getBoundingClientRect(); } catch (e) { cleanupZoom(); if (cb) cb(); return; }
    if (!b.width) { cleanupZoom(); if (cb) cb(); return; }
    var o = originNow(A);
    var s = clamp(o.width / b.width, 0.08, 1);
    var tx = (o.left + o.width / 2) - (b.left + b.width / 2);
    var ty = (o.top + o.height / 2) - (b.top + b.height / 2);
    var r0 = Math.min(A.r, o.width / 2) / s;
    var finished = false;
    var go = function () {
      if (finished) return;
      finished = true;
      cleanupZoom();
      if (cb) cb();
    };
    try {
      var anim = A.surface.animate([
        { transform: 'translate3d(0,0,0) scale(1)', borderRadius: A.baseRadius + 'px', opacity: 1 },
        { transform: 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0) scale(' + s.toFixed(3) + ')', borderRadius: r0.toFixed(1) + 'px', opacity: 0.35 }
      ], { duration: 260, easing: 'cubic-bezier(.4,0,.7,1)', fill: 'forwards' });
      if (anim.finished && anim.finished.then) anim.finished.then(go, go); else setTimeout(go, 280);
    } catch (e) { go(); }
  }

  function cleanupZoom() {
    var A = Z.active;
    if (!A) return;
    try { if (A.overlay) { A.overlay.__a248Zoomed = 0; A.overlay.__sg5ZoomSurf = null; } } catch (e0) {}
    try {
      if (A.surface) {
        A.surface.classList.remove('a248-zoom');
        if (A.surface.getAnimations) {
          A.surface.getAnimations().forEach(function (a) {
            try { if (a.effect && a.effect.getKeyframes && a.effect.getKeyframes().length) a.cancel(); } catch (e) {}
          });
        }
      }
    } catch (e) {}
    Z.active = null;
    Z.closing = false;
  }

  function pollForOverlay() {
    if (Z.poll) clearTimeout(Z.poll);
    var until = Date.now() + 1400;
    Z.poll = setTimeout(function step() {
      Z.poll = 0;
      if (!Z.pending || Z.active) return;
      /* v273 — 오늘의 신문은 이 모프에서 제외되는 화면이다. 그것이 열렸으면
         30ms 폴링으로 1.4초 동안 문서를 훑을 이유가 없다. */
      var nm = document.getElementById('newsModal');
      if (nm && nm.classList.contains('open')) { Z.pending = null; return; }
      var ov = findOpenOverlay();
      if (ov) { var s = surfaceOf(ov); if (s) { morphIn(s, ov); return; } }
      if (Date.now() > until) { Z.pending = null; return; }
      Z.poll = setTimeout(step, 30);
    }, 0);
  }

  /* 열림을 즉시 잡는 감시자 — 폴링보다 먼저 반응해 CSS 시트 애니메이션과 겹치지 않게 한다 */
  function watchOpenOnce(ms) {
    if (!('MutationObserver' in window) || !Z.pending) return;
    var stopAt = Date.now() + (ms || 1400);
    var mo = new MutationObserver(function () {
      if (!Z.pending || Z.active) { mo.disconnect(); return; }
      var nmEl = document.getElementById('newsModal');
      if (nmEl && nmEl.classList.contains('open')) { Z.pending = null; mo.disconnect(); return; }
      var ov = findOpenOverlay();
      if (ov) {
        var s2 = surfaceOf(ov);
        mo.disconnect();
        if (s2) morphIn(s2, ov);
        return;
      }
      if (Date.now() > stopAt) mo.disconnect();
    });
    try { mo.observe(document.body, { attributes: true, subtree: true, attributeFilter: ['class', 'style'] }); } catch (e) {}
    setTimeout(function () { try { mo.disconnect(); } catch (e) {} }, (ms || 1400) + 200);
  }

  function wrapCloser(name) {
    var f = window[name];
    if (typeof f !== 'function' || f.__a248) return;
    var w = function () {
      var args = arguments, self = this;
      if (Z.bypass || !Z.active || Z.closing) return f.apply(self, args);
      Z.closing = true;
      morphOut(function () {
        Z.bypass = true;
        try { return f.apply(self, args); } finally { Z.bypass = false; }
      });
    };
    w.__a248 = 1;
    try { window[name] = w; } catch (e) {}
  }

  function initZoomMorph() {
    /* 누른 자리 기억 — pointerdown 이 가장 정확하다 */
    document.addEventListener('pointerdown', function (e) {
      if (Z.active || Z.closing) return;
      /* v332 — 탭·세그먼트 버튼은 '카드 확대' 출발점이 아니다. 이걸 카드로 보면
         탭 한 번에 화면 전체 겹침 감시(findOpenOverlay → querySelectorAll)가
         1.4초 동안 따라붙어 전환을 먹었다(실측 377ms + 448ms). */
      if (e.target && e.target.closest && e.target.closest('.rv-tab,.rv-tabbar,.rv-subtab,[data-subtab],[data-nav-action]')) {
        Z.pending = null; return;
      }
      /* 이미 열린 겹침 화면 안을 누른 것은 출발 카드가 아니다 */
      if (e.target && e.target.closest && e.target.closest(OVER_SEL)) { Z.pending = null; return; }
      var c = cardOf(e.target);
      Z.pending = c ? { el: c.el, rect: c.rect, r: c.r, at: Date.now() } : null;
    }, { passive: true, capture: true });

    document.addEventListener('click', function (e) {
      if (Z.bypass || Z.active) return;
      var t = e.target;
      /* v332 — 탭·세그먼트 클릭은 카드 확대 출발점이 아니다(카드 찾기 → 겹침 감시로
         전환 순간에 문서를 다시 재는 일이 없게) */
      if (t && t.closest && t.closest('.rv-tab,.rv-tabbar,.rv-subtab,[data-subtab],[data-nav-action]')) {
        Z.pending = null; return;
      }
      var inOverlay = !!(t && t.closest && t.closest(OVER_SEL));
      /* 손을 뗀 그 틱에 카드 핸들러가 모달을 열면, 따라오는 호환 클릭은 이미 모달 위에 떨어진다.
         그때는 touchstart 에서 잡아 둔 출발 카드를 살려 둔다. */
      if (inOverlay) {
        var fresh = Z.pending && (Date.now() - Z.pending.at < 600);
        if (!fresh) { Z.pending = null; return; }
        watchOpenOnce(600);
        pollForOverlay();
        return;
      }
      if (!Z.pending || Date.now() - Z.pending.at > 260) {
        var c = cardOf(e.target);
        Z.pending = c ? { el: c.el, rect: c.rect, r: c.r, at: Date.now() } : null;
      }
      if (!Z.pending) return;
      /* 스크롤·드래그로 끝난 클릭은 카드 모프를 하지 않는다 */
      watchOpenOnce();
      pollForOverlay();
      setTimeout(function () { if (!Z.active) Z.pending = null; }, 1400);
    }, true);

    /* 닫기 — 닫기 버튼·바깥 스크림을 누르면 먼저 빨려 들어간 뒤 실제로 닫는다 */
    document.addEventListener('click', function (e) {
      if (Z.bypass) return;
      var A = Z.active;
      if (!A || Z.closing) return;
      var t = e.target;
      if (!t || !t.closest) return;
      if (!(A.overlay.contains(t) || A.surface.contains(t))) return;
      var closeBtn = t.closest('.news-modal-close,.pdf-modal-close,.sg5v-x,.modal-close,.rv-sheet-x,' +
        '.cmt-photo-close,.arc-modal-x,[data-close],[aria-label*="닫기"],[aria-label*="close"]');
      var onScrim = !A.surface.contains(t) && (t === A.overlay || A.overlay.contains(t));
      if (!closeBtn && !onScrim) return;
      e.preventDefault();
      e.stopPropagation();
      Z.closing = true;
      morphOut(function () {
        Z.bypass = true;
        try {
          if (closeBtn) closeBtn.click();
          else A.overlay.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
        } finally {
          setTimeout(function () { Z.bypass = false; }, 80);
        }
      });
    }, true);

    /* 앱이 직접 closeNewsModal() 을 부르는 길(뒤로가기 등)도 같은 모션으로 */
    ['closeNewsModal', 'closePdfModal', 'closeAptModal', 'closeInstallGuide', 'closeCmtPhoto', 'closeSensModal', 'dlCloseModal']
      .forEach(function (n) { try { wrapCloser(n); } catch (e) {} });

    /* 모달이 다른 경로로 사라졌으면 흔적만 정리한다 */
    Z.watch = setInterval(function () {
      if (!Z.active) return;
      if (!isOpenOverlay(Z.active.overlay)) {
        if (Z.active.surface) Z.active.surface.classList.remove('a248-zoom');
        Z.active = null;
        Z.closing = false;
      }
    }, 700);

    setTimeout(function () {
      ['closeNewsModal', 'closePdfModal', 'closeAptModal', 'dlCloseModal'].forEach(function (n) { try { wrapCloser(n); } catch (e) {} });
    }, 2200);

    window.dispatchEvent(new Event('sg5v248m-ready'));
  }

  /* ═══════════════════════════════════════════════════════════════════
     ② 끝까지 내리면 다음 탭 당겨 넘기기
     ═══════════════════════════════════════════════════════════════════ */
  var TABS = ['home', 'biz', 'market', 'docs', 'lounge'];
  var TABCAP = { home: '홈', biz: '사업·계산', market: '시세·뉴스', docs: '자료·투표', lounge: '사랑방·쉼터' };
  var PULL = { on: false, y0: 0, dy: 0, armed: false, busy: false, el: null, bar: null, lbl: null, ic: null };
  var PULL_TH = 82;

  function curTab() { return document.body.getAttribute('data-rv-tab') || 'home'; }

  function atBottom() {
    var d = document.scrollingElement || document.documentElement;
    var sh = Math.max(d.scrollHeight, document.body ? document.body.scrollHeight : 0);
    return (window.pageYOffset || d.scrollTop || 0) + window.innerHeight >= sh - 3;
  }

  function pullBlocked(t) {
    if (!t || !t.closest) return true;
    if (t.closest('input,textarea,select,option,[contenteditable="true"],[role="slider"],' +
      '.leaflet-container,.mapboxgl-map,canvas,video,.a120-rail,.ap-rail,.a246-noswipe,' +
      '.v2-dc-cols,.wk-tabs,.sc-seg,.seg-row,.v4-mode-tabs,.sm-types,.sg5x-seg,.type-tabs,' +
      '.rv-subtabs,.faq-cats,#a246Pill,#a246Sheet,.a248-sheet')) return true;
    if (document.body.classList.contains('ap-sheet-open') ||
      document.body.classList.contains('news-modal-open') ||
      document.body.classList.contains('a248-sheet-open')) return true;
    if (document.querySelector('.sg5v-modal.is-open,.sg5v-modal.open,.news-modal-backdrop.open,.pdf-modal-backdrop.open,.rv-sheet:not([hidden]),.a246-sheet.is-open,.a248-sheet.is-open')) return true;
    if (Z.active) return true;
    return false;
  }

  function pullEl() {
    if (PULL.el && PULL.el.isConnected) return PULL.el;
    var el = document.createElement('div');
    el.id = 'a248Pull';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<span class="t" id="a248PullT">계속 당겨서 다음 탭</span><i class="ic-next" id="a248PullIc" aria-hidden="true">›</i>' +
      '<span class="bar"><i id="a248PullBar"></i></span>';
    document.body.appendChild(el);
    PULL.el = el;
    PULL.bar = el.querySelector('#a248PullBar');
    PULL.lbl = el.querySelector('#a248PullT');
    PULL.ic = el.querySelector('#a248PullIc');
    return el;
  }

  function pullPaint() {
    var el = PULL.el;
    if (!el) return;
    var p = clamp(PULL.dy / PULL_TH, 0, 1);
    if (PULL.bar) PULL.bar.style.width = (p * 100).toFixed(1) + '%';
    el.classList.add('on');
    var armed = p >= 1;
    if (armed !== PULL.armed) {
      PULL.armed = armed;
      el.classList.toggle('armed', armed);
      if (armed) haptic('light');
    }
    var i = TABS.indexOf(curTab());
    var last = i >= TABS.length - 1;
    var nextCap = last ? '홈' : (TABCAP[TABS[i + 1]] || '다음');
    var label = armed
      ? (last ? '놓으면 홈으로' : '놓으면 ' + nextCap + '으로')
      : (last ? '계속 당겨서 홈으로' : '계속 당겨서 ' + nextCap);
    if (PULL.lbl && PULL.lbl.textContent !== label) PULL.lbl.textContent = label;
    if (PULL.ic) PULL.ic.textContent = last ? '⌂' : '›';
  }

  function pullHide(hard) {
    var el = PULL.el;
    if (!el) return;
    el.classList.remove('on', 'armed');
    if (PULL.bar) PULL.bar.style.width = '0%';
    PULL.dy = 0;
    PULL.armed = false;
    document.body.classList.remove('a248-pulling');
    if (hard) PULL.on = false;
  }

  function pullPosition() {
    var el = PULL.el;
    if (!el) return;
    var bar = document.querySelector('.rv-tabbar');
    var tbTop = bar ? bar.getBoundingClientRect().top : (window.innerHeight - 64);
    var bottom = Math.round(window.innerHeight - Math.min(tbTop, window.innerHeight) + 12);
    el.style.bottom = bottom + 'px';
  }

  function goNextTab() {
    var i = TABS.indexOf(curTab());
    if (i < 0) i = 0;
    var last = i >= TABS.length - 1;
    if (!last && typeof window.a246SwipeGo === 'function') {
      try { window.a246SwipeGo(1); return; } catch (e) {}
    }
    if (!last && typeof window.rvShowTab === 'function') {
      try { window.rvShowTab(TABS[i + 1], { scroll: true }); return; } catch (e) {}
    }
    if (last) {
      haptic('light');
      if (typeof window.rvShowTab === 'function') {
        try { window.rvShowTab('home', { scroll: false }); } catch (e) {}
      }
      try { window.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' }); } catch (e2) { window.scrollTo(0, 0); }
    }
  }

  function initPullNext() {
    /* v265 · 2026-12-09 사용자 요청 — 바닥에서 세로로 당겨 다음 탭으로 넘기는 제스처도
       '손끝 미끄러짐으로 화면이 바뀌는' 동작이라 함께 꺼 둔다. 탭은 하단 5탭 버튼으로만 바꾼다. */
    if (window.SG5_SLIDE_SWITCH !== true) return;
    document.addEventListener('touchstart', function (e) {
      if (PULL.busy || !e.touches || e.touches.length !== 1) { PULL.on = false; return; }
      if (pullBlocked(e.target) || !atBottom()) { PULL.on = false; return; }
      PULL.on = true;
      PULL.y0 = e.touches[0].clientY;
      PULL.dy = 0;
    }, { passive: true, capture: true });

    document.addEventListener('touchmove', function (e) {
      if (!PULL.on || PULL.busy) return;
      var t = e.touches && e.touches[0];
      if (!t) return;
      var dy = PULL.y0 - t.clientY;            /* 위로 당기면 + */
      if (dy <= 4) { if (PULL.dy > 0) { PULL.dy = Math.max(0, dy); pullPaint(); } return; }
      if (!atBottom()) { PULL.on = false; pullHide(false); return; }
      PULL.dy = dy;
      pullEl();
      pullPosition();
      document.body.classList.add('a248-pulling');
      pullPaint();
    }, { passive: true, capture: true });

    function end() {
      if (!PULL.on) { pullHide(false); return; }
      PULL.on = false;
      var go = PULL.dy >= PULL_TH;
      pullHide(true);
      if (!go) return;
      PULL.busy = true;
      setTimeout(function () { PULL.busy = false; }, 520);
      goNextTab();
    }
    document.addEventListener('touchend', end, { passive: true, capture: true });
    document.addEventListener('touchcancel', function () { pullHide(true); }, { passive: true, capture: true });
    window.addEventListener('resize', function () { if (PULL.el) pullPosition(); }, { passive: true });
  }

  /* ═══════════════════════════════════════════════════════════════════
     ③ 계산기 만질 때 스포트라이트 집중
     ═══════════════════════════════════════════════════════════════════ */
  var CALC_IDS = {
    calc: 1, rightValueCalc: 1, moveLoanCalc: 1, loanDsrCalc: 1, fundPlan: 1,
    safetyMargin: 1, taxDiagnosis: 1, a246Strategy: 1,
    delay: 1, rentCalc: 1, simCalc: 1
  };
  var SPOT = { on: false, sec: null, timer: 0, dimmed: [] };

  function calcSectionOf(t) {
    var sec = t && t.closest ? t.closest('section.section') : null;
    if (!sec) return null;
    if (CALC_IDS[sec.id]) return sec;
    /* id 가 따로 없는 계산 카드도 있다 — 슬라이더·금액 입력을 품고 있으면 계산기로 본다 */
    if (sec.querySelector('input[type="range"], .money-input, input[inputmode="numeric"], .sg5x-f input')) return sec;
    return null;
  }

  function spotClear() {
    document.body.classList.remove('a248-spot');
    SPOT.dimmed.forEach(function (el) { el.classList.remove('a248-dim', 'a248-spot-on'); });
    SPOT.dimmed = [];
    SPOT.sec = null;
    SPOT.on = false;
  }

  function spotApply(sec) {
    if (!sec || SPOT.sec === sec) return;
    spotClear();
    var pane = sec.closest('.rv-pane.is-active');
    if (!pane) return;
    var others = $$('section.section', pane).filter(function (s) {
      if (s === sec) return true;
      if (s.contains(sec) || sec.contains(s)) return true;      /* 부모·자식은 건드리지 않는다 */
      return false;
    });
    var targets = $$('section.section', pane).filter(function (s) {
      if (s === sec) return false;
      if (s.contains(sec)) return false;
      if (sec.contains(s)) return false;
      if (!s.getClientRects().length) return false;
      return true;
    });
    if (!targets.length) { spotClear(); return; }
    others.forEach(function (s) { s.classList.add('a248-spot-on'); SPOT.dimmed.push(s); });
    targets.forEach(function (s) { s.classList.add('a248-dim'); SPOT.dimmed.push(s); });
    document.body.classList.add('a248-spot');
    SPOT.sec = sec;
    SPOT.on = true;
  }

  function spotArm(sec) {
    if (!sec) return;
    if (SPOT.timer) clearTimeout(SPOT.timer);
    /* 손을 대고 있는 동안에만 — 탭 한 번으로 화면이 어두워지지 않게 120ms 뒤에 */
    SPOT.timer = setTimeout(function () { safe('spot', function () { spotApply(sec); }); }, 130);
  }
  function spotRelease(delay) {
    if (SPOT.timer) { clearTimeout(SPOT.timer); SPOT.timer = 0; }
    if (!SPOT.on) return;
    setTimeout(function () {
      var ae = document.activeElement;
      if (ae && /INPUT|TEXTAREA|SELECT/.test(ae.tagName) && ae.closest('section.section') === SPOT.sec) return;
      safe('spot', spotClear);
    }, delay || 900);
  }

  function initSpotlight() {
    document.addEventListener('pointerdown', function (e) {
      var sec = calcSectionOf(e.target);
      if (sec) spotArm(sec);
    }, { passive: true, capture: true });
    document.addEventListener('focusin', function (e) {
      if (!e.target || !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      var sec = calcSectionOf(e.target);
      if (sec) spotArm(sec);
    }, true);
    document.addEventListener('pointerup', function () { if (SPOT.on) spotRelease(900); }, { passive: true, capture: true });
    document.addEventListener('pointercancel', function () { spotRelease(400); }, { passive: true, capture: true });
    document.addEventListener('focusout', function () { if (SPOT.on) spotRelease(700); }, true);
    document.addEventListener('input', function (e) {
      if (e.target && e.target.closest && e.target.closest('section.section') === SPOT.sec) spotArm(SPOT.sec);
    }, true);
    document.addEventListener('touchmove', function () { if (SPOT.on) spotRelease(1200); }, { passive: true, capture: true });
    document.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      if (e.target.closest('.rv-tab,[data-tab],[data-nav-action],.rv-subtab')) spotClear();
    }, true);
    if ('MutationObserver' in window && document.body) {
      new MutationObserver(function () { if (SPOT.on && !curTab()) spotClear(); })
        .observe(document.body, { attributes: true, attributeFilter: ['data-rv-tab'] });
    }
  }

  /* ═══════════════════════════════════════════════════════════════════
     부트
     ═══════════════════════════════════════════════════════════════════ */
  var done = {};
  function once(k, fn) {
    if (done[k]) return;
    var ok = safe(k, fn);
    if (ok !== false) done[k] = 1;
  }
  function boot() {
    once('css', injectCss);
    once('zoom', initZoomMorph);
    once('pull', initPullNext);
    once('spot', initSpotlight);
  }
  var tries = 0, timer = setInterval(function () {
    tries++;
    safe('boot', boot);
    if (tries > 30) clearInterval(timer);
  }, 900);
  window.addEventListener('load', function () { setTimeout(function () { safe('boot', boot); }, 300); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(function () { safe('boot', boot); }, 160); });
  else setTimeout(function () { safe('boot', boot); }, 160);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) safe('boot', boot); });

  window.SG5V248M = {
    version: 'v248',
    boot: boot,
    pullNext: function () { goNextTab(); },
    spotlight: function (id) { var s = $(id); if (s) spotApply(s); return SPOT.on; },
    zoomState: function () { return { active: !!Z.active, pending: !!Z.pending }; }
  };
})();
