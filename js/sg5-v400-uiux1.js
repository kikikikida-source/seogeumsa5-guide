/* ============================================================================
   v400 · UI/UX 7대 고도화 1차 (지도 레이어 · 분양 페이저 · 라이트 대비 · FAQ 막대)
   ─ 1) 지도 `지도 레이어` 버튼(#umLayerBtn) 복구 — v382 의 position:relative 덮어쓰기 제거
        (sg5-v382-touch2.js) + position:absolute !important 안전망.
   ─ 2) 분양 캘린더(#busanPreSaleCal)의 오작동 `‹ 1 / 10 ›` 페이저(.a120-nav) 숨김,
        구·군 칩 레일(#sg5PreSaleChips)에 좌우 스크롤 페이드(마스크) 적용.
   ─ 3) 라이트 모드 보조 글자 WCAG AA 4.5:1 — 토큰·강조색을 한 단계 진하게.
        다크 모드는 그대로 둔다(모든 규칙이 html:root[data-theme="light"] 로 한정).
   ─ 4) FAQ `질문 주제 비중` 막대(#a248FqBar) — 첫 조각만 8px 로 깎이던 것을
        바 양 끝만 둥글게(첫 조각 왼쪽 7px, 마지막 조각 오른쪽 7px) 되돌린다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v400) return;
  window.__sg5v400 = 1;
  var D = document;
  var W = window;

  var CSS = `
/* ── 1. 지도 레이어 버튼 — 절대 위치 유지 ───────────────────────────── */
html:root body .um-card #umLayerBtn { position: absolute !important; }

/* ── 2. 분양 캘린더 — 페이저 숨김 + 칩 레일 좌우 페이드 ─────────────── */
html:root body #busanPreSaleCal .a120-nav { display: none !important; }
html:root body #sg5PreSaleChips.sg5-rail:not(.v400-fl):not(.v400-fr) {
  -webkit-mask-image: none !important; mask-image: none !important;
}
html:root body #sg5PreSaleChips.sg5-rail.v400-fr:not(.v400-fl) {
  -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 26px), rgba(0,0,0,0) 100%) !important;
  mask-image: linear-gradient(90deg, #000 calc(100% - 26px), rgba(0,0,0,0) 100%) !important;
}
html:root body #sg5PreSaleChips.sg5-rail.v400-fl:not(.v400-fr) {
  -webkit-mask-image: linear-gradient(90deg, rgba(0,0,0,0) 0, #000 26px, #000 100%) !important;
  mask-image: linear-gradient(90deg, rgba(0,0,0,0) 0, #000 26px, #000 100%) !important;
}
html:root body #sg5PreSaleChips.sg5-rail.v400-fl.v400-fr {
  -webkit-mask-image: linear-gradient(90deg, rgba(0,0,0,0) 0, #000 26px, #000 calc(100% - 26px), rgba(0,0,0,0) 100%) !important;
  mask-image: linear-gradient(90deg, rgba(0,0,0,0) 0, #000 26px, #000 calc(100% - 26px), rgba(0,0,0,0) 100%) !important;
}

/* ── 3. 라이트 모드 보조 글자 대비 (AA 4.5:1) ─────────────────────────── */
html:root[data-theme="light"] {
  --ap-dim: #5A6572; --ap-dim-2: #5A6572; --ap-accent: #0066CC;
  --an-ink-3: #5A6572; --sky-ink-3: #5A6572; --muted: #5A6572;
  --sg5-gray-1: #5A6572; --sg5-gray-2: #5A6572;
  --cal-dim: #5A6572; --cal-dim2: #5A6572;
  --ios-blue: #0066CC;
  --gold: #0B5FCC; --danger: #B42318; --success: #0B7A45; --warn: #9A5200;
  --sky-cyan-ink: #075985;
  --sky-pill-bg: #0066CC; --an-brand: #0066CC; --ap-blue: #0066CC; --ap-fill: #0066CC;
}
html:root[data-theme="light"] body {
  --ios2-gray: #5A6572; --v324-gray: #5A6572; --v324-ink3: #5A6572;
}
html:root[data-theme="light"] .a248 { --a248-sub: #5A6572; }
html:root[data-theme="light"] .ig3-card { --i3-blue: #0066CC; --i3-sub: #5A6572; }
html:root[data-theme="light"] .a120-card,
html:root[data-theme="light"] .a120-nav,
html:root[data-theme="light"] .a120-hero,
html:root[data-theme="light"] .a120-prog { --a120-blue: #0066CC; --a120-dim: #5A6572; --a120-dim2: #5A6572; }
html:root[data-theme="light"] .v184,
html:root[data-theme="light"] .v184m { --v-brand: #0B5FBD; --v-sub: #5A6572; }

/* 토큰으로 닿지 않는 리터럴 색 — 라이트에서만 */
html:root[data-theme="light"] .v2-fact-status.done { color: #0B7A45; }
html:root[data-theme="light"] .sg5sc-pill.is-ok { color: #0B7A45; }
html:root[data-theme="light"] .ig-trend .ig-tt i.sale { color: #0B7A45; }
html:root[data-theme="light"] .np-more { color: #75623F !important; }
html:root[data-theme="light"] .sky-att .att-day .att-hol,
html:root[data-theme="light"] .sky-att .att-week .is-sun,
html:root[data-theme="light"] .sky-att .att-grid > .att-day:nth-child(7n + 1):not(.has) .att-dn,
html:root[data-theme="light"] .sky-att .att-day.is-holiday:not(.has) .att-dn { color: #C9184A !important; }
html:root[data-theme="light"] #market .v2-bar-row.ours .v2-bar-label,
html:root[data-theme="light"] #market .v2-bar-row.ours .v2-bar-val { color: #0066CC !important; }
html:root[data-theme="light"] .lg-ico,
html:root[data-theme="light"] .v184-link { color: #0B5FBD; }
html:root[data-theme="light"] .v255h-row .k,
html:root[data-theme="light"] .v255h-foot b,
html:root[data-theme="light"] .v255t-slot b,
html:root[data-theme="light"] .v255t-lb em,
html:root[data-theme="light"] .v255t-lb .cnt.is-none,
html:root[data-theme="light"] .v255t-hint { color: #5A6572; }
html:root[data-theme="light"] .ios-desc-more,
html:root[data-theme="light"] .ios-desc-more::after { color: #5A6572 !important; }
html:root[data-theme="light"] .bx-fl { color: #5A6572 !important; }
html:root[data-theme="light"] .react-lbl { color: #5A6572; }
html:root[data-theme="light"] .tc-name .chip { color: #fff !important; }
html:root[data-theme="light"] .sg5cond-go { background: #0B5FCC !important; }
html:root[data-theme="light"] .basis-seg.active { background: #0066CC !important; }
html:root[data-theme="light"] .basis-seg.active small { opacity: 1 !important; color: #fff !important; }

/* ── 4. FAQ 질문 주제 비중 막대 — 양 끝만 둥글게 ────────────────────── */
html:root[data-theme] .a248-fq-bar { border-radius: 7px !important; }
html:root[data-theme] .a248-fq-bar button { border-radius: 0 !important; }
html:root[data-theme] .a248-fq-bar button:first-child { border-radius: 7px 0 0 7px !important; }
html:root[data-theme] .a248-fq-bar button:last-child { border-radius: 0 7px 7px 0 !important; }
html:root[data-theme] .a248-fq-bar button:first-child:last-child { border-radius: 7px !important; }
`;

  function injectCss() {
    if (D.getElementById('sg5V400Css')) return;
    var s = D.createElement('style');
    s.id = 'sg5V400Css';
    s.textContent = CSS;
    (D.head || D.documentElement).appendChild(s);
  }
  injectCss();

  /* ── ② 분양 캘린더 구·군 칩 레일 좌우 페이드 상태 ─────────────────── */
  function initChips() {
    var el = D.getElementById('sg5PreSaleChips');
    if (!el) return;
    if (el.__v400fade) { if (el.__v400upd) { try { el.__v400upd(); } catch (e) {} } return; }
    el.__v400fade = 1;
    function upd() {
      var max = el.scrollWidth - el.clientWidth;
      var l = el.scrollLeft > 2;
      var r = (max - el.scrollLeft) > 2;
      el.classList.toggle('v400-fl', l);
      el.classList.toggle('v400-fr', r);
    }
    el.addEventListener('scroll', upd, { passive: true });
    W.addEventListener('resize', upd);
    if (W.MutationObserver) { try { new MutationObserver(upd).observe(el, { childList: true }); } catch (e) {} }
    el.__v400upd = upd;
    upd();
    [120, 400, 1200, 2600].forEach(function (ms) { setTimeout(upd, ms); });
  }

  /* ── ④ FAQ 막대에 남은 인라인 border-radius(옛 v302 반경 스냅) 청소 ── */
  function fixFaqBar() {
    var bar = D.getElementById('a248FqBar');
    if (!bar) return;
    if (bar.style && bar.style.borderRadius) bar.style.removeProperty('border-radius');
    var kids = bar.children;
    for (var i = 0; i < kids.length; i++) {
      var st = kids[i].style;
      if (st && st.borderRadius) st.removeProperty('border-radius');
    }
  }

  function tick() {
    try { initChips(); } catch (e) {}
    try { fixFaqBar(); } catch (e) {}
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', tick);
  else tick();
  [200, 600, 1500, 3000, 6000].forEach(function (ms) { setTimeout(tick, ms); });
  D.addEventListener('click', function () { setTimeout(tick, 250); }, true);
  if (W.MutationObserver) {
    try {
      var faq = D.getElementById('faq');
      if (faq) new MutationObserver(fixFaqBar).observe(faq, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
    } catch (e) {}
  }
})();
