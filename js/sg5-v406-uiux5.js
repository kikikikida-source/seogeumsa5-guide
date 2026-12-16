/* ============================================================================
   v406 · UI/UX 7대 고도화 1차 배치 (후보 1·2·3번 — 탭바 비침 · 지도 유형 칩 · 사업 부제)
   ─ 1) 하단 유리 탭바 본문 비침 해소
        · 알약 배경 알파는 v309 paintTabbar 에서 올렸다(라이트 .86/.80, 다크 .92/.88,
          backdrop blur 20→24px). 여기서는 탭바 뒤 아래→위 24px 페이드 스크림을 한 겹 둔다.
        · 스크림은 탭바(nav, z 9000) 안 자식으로 넣고 z-index:-1 — 페이지 본문 위,
          알약(.rv-tabbar-in) 아래에만 놓인다. pointer-events:none.
   ─ 2) 지도 유형 칩
        · 지도 위에 떠 있을 때의 `.um-fs-chips` 가로 스크롤 레일에 좌우 페이드 마스크
          (스크롤 위치에 따라 왼쪽/오른쪽/양쪽). 시트 안으로 옮겨진 경우(wrap 2줄)는
          넘침이 없어 클래스가 붙지 않는다.
        · 레이어 시트 안 유형 칩(#umLayerBody .um-chip) — 34px·무테두리 글자 → 44px
          알약 + 테두리 + 카드 바탕(선택 시 파란 알약)으로 버튼 어포던스 부여.
   ─ 3) 사업 현황 부제(.sg5row-h) 2줄 클램프는 js/sg5-v384-bizrow.js 에서 직접 수정.
   · 기존 기능·버튼·데이터는 하나도 지우지 않는다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v406) return;
  window.__sg5v406 = 1;

  var D = document, W = window;
  function $(id) { return D.getElementById(id); }
  function safe(tag, fn) {
    try { return fn(); } catch (e) { if (W.console && console.warn) console.warn('[v406] ' + tag, e && e.message); }
  }

  var CSS = `
/* ══ 1. 탭바 뒤·위 페이드 스크림 (알약 뒤·본문 위) ══════════════════════════
   화면 맨 아래부터 알약 뒤를 단색(page bg)으로 받치고, 알약 위 30px 은 투명으로 빠진다.
   → 알약 알파 .86/.80 너머로 본문 글자가 비치지 않는다. */
html:root body .rv-tabbar .sg5-v406-scrim {
  position: absolute; left: -12px; right: -12px; z-index: -1;
  bottom: calc(-9px - env(safe-area-inset-bottom, 0px));
  height: calc(100% + 39px + env(safe-area-inset-bottom, 0px));
  pointer-events: none; border-radius: 0;
  background: linear-gradient(to top,
    var(--sg5-underbar, #F4F6F9) 0,
    var(--sg5-underbar, #F4F6F9) calc(100% - 34px),
    color-mix(in srgb, var(--sg5-underbar, #F4F6F9) 0%, transparent) 100%);
}
/* color-mix 미지원 폴백 — 같은 색 그대로 투명까지 */
@supports not (background: color-mix(in srgb, red 50%, transparent)) {
  html:root body .rv-tabbar .sg5-v406-scrim {
    background: linear-gradient(to top, var(--sg5-underbar, #F4F6F9) 0, var(--sg5-underbar, #F4F6F9) calc(100% - 34px), transparent 100%);
  }
}

/* ══ 2-a. 지도 위 유형 칩 레일 — 좌우 스크롤 페이드 ═════════════════════ */
html:root body .um-fs-chips.v406-fr:not(.v406-fl) {
  -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 28px), rgba(0,0,0,0) 100%) !important;
  mask-image: linear-gradient(90deg, #000 calc(100% - 28px), rgba(0,0,0,0) 100%) !important;
}
html:root body .um-fs-chips.v406-fl:not(.v406-fr) {
  -webkit-mask-image: linear-gradient(90deg, rgba(0,0,0,0) 0, #000 28px, #000 100%) !important;
  mask-image: linear-gradient(90deg, rgba(0,0,0,0) 0, #000 28px, #000 100%) !important;
}
html:root body .um-fs-chips.v406-fl.v406-fr {
  -webkit-mask-image: linear-gradient(90deg, rgba(0,0,0,0) 0, #000 28px, #000 calc(100% - 28px), rgba(0,0,0,0) 100%) !important;
  mask-image: linear-gradient(90deg, rgba(0,0,0,0) 0, #000 28px, #000 calc(100% - 28px), rgba(0,0,0,0) 100%) !important;
}
/* 지도 위 레일 칩도 같은 44px 테두리 알약 — 같은 일(유형 고르기)에 같은 모양 */
html:root body .um-card .um-fs-chips .um-chip {
  display: inline-flex !important; align-items: center; justify-content: center;
  height: 44px !important; min-height: 44px !important; padding: 0 14px !important;
  border-radius: 999px !important;
  border: 1px solid rgba(15, 23, 42, .12) !important;
  background: #FFFFFF !important; color: #2B3A50 !important;
  font-size: 13px !important; font-weight: 700 !important; letter-spacing: -.02em !important;
  box-shadow: 0 1px 2px rgba(17, 24, 39, .06) !important;
}
html:root body .um-card .um-fs-chips .um-chip.is-on,
html:root body .um-card .um-fs-chips .um-chip[aria-pressed="true"] {
  background: #007AFF !important; border-color: #007AFF !important; color: #FFFFFF !important;
  font-weight: 800 !important;
  box-shadow: 0 4px 12px -3px rgba(0, 122, 255, .45) !important;
}
html:root[data-theme="dark"] body .um-card .um-fs-chips .um-chip {
  background: rgba(255, 255, 255, .10) !important; color: #E6EEFA !important;
  border-color: rgba(255, 255, 255, .24) !important; box-shadow: none !important;
}
html:root[data-theme="dark"] body .um-card .um-fs-chips .um-chip.is-on,
html:root[data-theme="dark"] body .um-card .um-fs-chips .um-chip[aria-pressed="true"] {
  background: #0A84FF !important; border-color: #0A84FF !important; color: #FFFFFF !important;
}

/* ══ 2-b. 레이어 시트 안 유형 칩 — 44px 테두리 알약 버튼 ═════════════════ */
html:root body #umLayerBody .um-chip {
  display: inline-flex !important; align-items: center; justify-content: center;
  height: 44px !important; min-height: 44px !important; padding: 0 14px !important;
  border-radius: 999px !important;
  border: 1px solid rgba(15, 23, 42, .15) !important;
  background: #FFFFFF !important; color: #2B3A50 !important;
  font-size: 13px !important; font-weight: 700 !important; letter-spacing: -.02em !important;
  box-shadow: 0 1px 2px rgba(17, 24, 39, .07) !important;
  transition: background .15s ease, border-color .15s ease, transform .12s ease;
}
html:root body #umLayerBody .um-chip:active { transform: scale(.97); background: #EEF3FA !important; }
html:root body #umLayerBody .um-chip.is-on,
html:root body #umLayerBody .um-chip[aria-pressed="true"] {
  background: #1F6FE5 !important; border-color: #1F6FE5 !important; color: #FFFFFF !important;
  font-weight: 800 !important;
  box-shadow: 0 4px 12px -4px rgba(31, 111, 229, .5) !important;
}
html:root[data-theme="dark"] body #umLayerBody .um-chip {
  background: rgba(255, 255, 255, .08) !important; color: #E6EEFA !important;
  border-color: rgba(255, 255, 255, .26) !important; box-shadow: none !important;
}
html:root[data-theme="dark"] body #umLayerBody .um-chip:active { background: rgba(255, 255, 255, .14) !important; }
html:root[data-theme="dark"] body #umLayerBody .um-chip.is-on,
html:root[data-theme="dark"] body #umLayerBody .um-chip[aria-pressed="true"] {
  background: #2F7BF0 !important; border-color: #2F7BF0 !important; color: #FFFFFF !important;
  box-shadow: 0 4px 12px -4px rgba(47, 123, 240, .55) !important;
}
@media (prefers-reduced-motion: reduce) {
  html:root body #umLayerBody .um-chip { transition: none !important; }
  html:root body #umLayerBody .um-chip:active { transform: none !important; }
}
`;

  function injectCss() {
    if ($('sg5V406Css')) return;
    var s = D.createElement('style');
    s.id = 'sg5V406Css';
    s.textContent = CSS;
    (D.head || D.documentElement).appendChild(s);
  }

  /* ── 1) 탭바 스크림 한 겹 ─────────────────────────────────────────── */
  function ensureScrim() {
    var bar = D.querySelector('nav.rv-tabbar, .rv-tabbar');
    if (!bar) return;
    if (bar.querySelector('.sg5-v406-scrim')) return;
    var sc = D.createElement('div');
    sc.className = 'sg5-v406-scrim';
    sc.setAttribute('aria-hidden', 'true');
    bar.insertBefore(sc, bar.firstChild);
  }

  /* ── 2-a) 지도 유형 칩 레일 좌우 페이드 ──────────────────────────── */
  function syncChips() {
    var el = $('umFsChips');
    if (!el) return;
    var max = el.scrollWidth - el.clientWidth;
    if (max <= 4) { el.classList.remove('v406-fl', 'v406-fr'); return; }
    var x = el.scrollLeft || 0;
    var atStart = x <= 2, atEnd = x >= max - 2;
    el.classList.toggle('v406-fl', !atStart);
    el.classList.toggle('v406-fr', !atEnd);
  }

  var chipBound = null;
  function bindChips() {
    var el = $('umFsChips');
    if (!el) return;
    if (chipBound !== el) {
      chipBound = el;
      try { el.addEventListener('scroll', syncChips, { passive: true }); } catch (e) {}
      if (W.MutationObserver) {
        try {
          new MutationObserver(function () { setTimeout(syncChips, 30); })
            .observe(el, { childList: true });
        } catch (e) {}
      }
    }
    syncChips();
  }

  function run() {
    safe('css', injectCss);
    safe('scrim', ensureScrim);
    safe('chips', bindChips);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', run);
  else run();

  /* 다른 모듈이 탭바·시트·칩을 늦게 만들거나 다시 그리는 경우를 따라간다 */
  D.addEventListener('scroll', function (e) {
    if (e.target && e.target.id === 'umFsChips') syncChips();
  }, true);
  D.addEventListener('sg5:chips', function () { setTimeout(syncChips, 40); });
  D.addEventListener('click', function () { setTimeout(syncChips, 120); setTimeout(syncChips, 520); }, true);
  W.addEventListener('resize', function () { setTimeout(syncChips, 120); });
  W.addEventListener('load', function () { safe('scrim', ensureScrim); safe('chips', bindChips); });
  var ticks = 0;
  var iv = setInterval(function () {
    safe('scrim', ensureScrim);
    safe('chips', bindChips);
    if (++ticks > 50) clearInterval(iv);
  }, 500);
  [300, 900, 1800, 3200, 6000, 9000].forEach(function (ms) {
    setTimeout(function () { safe('scrim', ensureScrim); safe('chips', bindChips); }, ms);
  });

  W.SG5V406 = { syncChips: syncChips, ensureScrim: ensureScrim };
})();
