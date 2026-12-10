/* ═══════════════════════════════════════════════════════════════════════════
   v241 · 손끝에 붙는 화면 — 기사 넘김(좌우) · 읽은 기사 카드 · 탭바 아래 글씨
   ───────────────────────────────────────────────────────────────────────────
   사용자 제보 (2026-12-08)
     "빨간색부분 작동이 부드럽게 안되네. 아이폰처럼 부드러운 움직임을 재현."
     "지도부분은 이동도 안돼."                    → index.html 의 sg5JumpNow (탭 착지)
     "아래 글씨는 삭제."                          → 이 파일 3)
     "오늘의 뉴스 옆으로 슬라이딩이 안되네. 120hz 부드럽게" → 이 파일 1)

   1) 기사 모달 좌우 넘김 — v249 에서 네이티브로 복귀
      · v248 은 손끝 반응을 위해 이 파일이 scrollLeft 를 rAF 로 직접 그렸는데,
        "넘기는 감도가 다시 뻑뻑하다"는 제보를 받았다 (메인스레드 트윈).
      · v249 는 가로 이동을 브라우저 컴포지터(120Hz)에 돌려주고, 이 파일은
        기사 넘김에 전혀 개입하지 않는다.
        한 제스처 한 장은 CSS 로 보장한다 —
        #newsFlipStage { scroll-snap-type: x mandatory } +
        .nm-slide { scroll-snap-stop: always } (빠른 플릭도 한 칸에서 멈춘다).

   2) 읽은 기사 카드(.np-item.is-read)
      · 그라데이션 배경 + inset 그림자 + 밑줄 두께 변화는 누를 때마다 다시 그리는
        비용이 컸다. → 단색 반투명 배경 + 1px 테두리로 바꾸고, 전환은
        background-color·border-color 만. 붉은 기운과 ✓ 표시는 그대로 남긴다.
      · 카드 탭은 click(≈90ms 지연)을 기다리지 않고 touchend 에서 바로 연다.

   3) 하단 탭바 아래로 비치는 본문 글씨
      · 플로팅 알약 탭바(.sg5-liq-bar)는 화면 맨 아래에서 9px(+안전영역) 떠 있어
        그 틈으로 본문이 지나간다. → 탭바 뒤 아래쪽을 페이지 배경색으로 덮는
        마스크를 깔아, 유리(리퀴드) 느낌은 그대로 두고 글자만 가린다.
      · 배경색은 테마(라이트/다크·유리 농도)에 맞춰 실제 계산값을 따라간다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v241) return;
  window.__sg5v241 = 1;

  var V = 'v241';
  var D = document;
  function $(s, r) { return (r || D).querySelector(s); }
  function stage() { return D.getElementById('newsFlipStage'); }
  function modalOpen() { var m = D.getElementById('newsModal'); return !!(m && m.classList.contains('open')); }

  var CSS = `
/* ── 1) 기사 모달 — 브라우저 네이티브 가로 스냅 (v249 에서 되돌림) ─────────── */
/* v248 은 손끝 반응을 위해 JS 가 scrollLeft 를 대신 그렸는데, 그 방식이
   "넘기는 감도가 다시 뻑뻑하다"는 제보의 원인이었다(메인스레드 rAF 트윈).
   v249 는 손가락 이동을 다시 브라우저 컴포지터(120Hz)에 맡기고,
   스냅 한 칸을 절대 건너뛰지 못하게 scroll-snap-stop: always 로 고정한다. */
html:root #newsModalCard .nm-flip-stage,
html:root #newsFlipStage {
  scroll-snap-type: x mandatory !important;
  touch-action: pan-x pan-y !important;
  overscroll-behavior-x: contain !important;
  scroll-behavior: auto !important;
}
html:root #newsModalCard .nm-flip-stage > .nm-slide,
html:root #newsFlipStage > .nm-slide {
  scroll-snap-align: start !important;
  scroll-snap-stop: always !important;
}
/* 넘기는 동안 인접 기사가 레이아웃을 다시 잡지 않게 (스냅 계산은 그대로) */
#newsModalCard .nm-flip-stage > .nm-slide { contain: layout style; }
#newsModalCard .nm-flip-stage > .nm-slide > .nm-figure,
#newsModalCard .nm-flip-stage > .nm-slide > .nm-figure > img { pointer-events: none; }

/* ── 2) 읽은 기사 카드 — 싸고 또렷하게 ──────────────────────────────────── */
html:root[data-theme] body #newsPaperRoot .np-item {
  contain: layout paint style;
  transition: transform 120ms cubic-bezier(.22,1,.36,1),
              background-color 120ms ease, border-color 120ms ease;
}
html:root[data-theme] body #newsPaperRoot .np-item.is-read {
  background-color: rgba(165, 50, 42, .085);
  border: 1px solid rgba(165, 50, 42, .30);
  box-shadow: none;
}
html:root[data-theme="dark"] body #newsPaperRoot .np-item.is-read {
  background-color: rgba(248, 113, 113, .13);
  border-color: rgba(248, 113, 113, .32);
}
html:root[data-theme] body #newsPaperRoot .np-item.is-read .np-no { color: #9a2a20; }
html:root[data-theme] body #newsPaperRoot .np-item.is-read .np-src { color: #8a5f55; }
html:root[data-theme="dark"] body #newsPaperRoot .np-item.is-read .np-no { color: #ff9a8e; }
html:root[data-theme="dark"] body #newsPaperRoot .np-item.is-read .np-src { color: #e0b3aa; }
html:root[data-theme] body #newsPaperRoot .np-item.is-read .np-more { color: #0284C7; }
/* 누를 때 — 배경·테두리·밑줄 두께를 건드리지 않고 transform 만 (재페인트 없음) */
html:root[data-theme] body #newsPaperRoot .np-item.is-press .np-hl,
html:root[data-theme] body #newsPaperRoot .np-item:active .np-hl { text-decoration-thickness: inherit; }
html:root[data-theme] body #newsPaperRoot .np-item.is-press {
  transform: scale(.993);
  transition-duration: 0s !important;
}

/* ── 3) 하단 탭바 아래 — 본문 글씨가 비치지 않게 ─────────────────────────── */
html body .rv-tabbar.sg5-liq-bar::after {
  content: "";
  position: absolute;
  left: -12px; right: -12px;
  top: 100%;
  height: calc(9px + env(safe-area-inset-bottom, 0px) + 2px);
  background: var(--sg5-underbar, #F4F6F9);
  pointer-events: none;
  z-index: 0;
}
/* 알약 아래 모서리 바깥으로 새는 글자도 막는다 (알약 좌우 끝 12px 은 그대로 비침) */
html body .rv-tabbar.sg5-liq-bar::before {
  content: "";
  position: absolute;
  left: 0; right: 0;
  top: calc(100% - 1px);
  height: 2px;
  background: linear-gradient(to bottom, transparent, var(--sg5-underbar, #F4F6F9));
  pointer-events: none;
  z-index: 0;
}

/* 커뮤니티 패널 서브탭이 좌우로 4px 씩 넘쳐 가로 스크롤을 만들던 것 (v240 이전부터) */
html:root[data-theme] #pane-lounge > .rv-subtabs { margin-left: 0; margin-right: 0; }
`;

  function injectCss() {
    var el = D.getElementById('sg5V241Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V241Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== V) { el.textContent = CSS; el.setAttribute('data-v', V); }
  }

  /* ══════════════════════════════════════════════════════════════════════════
     1) 기사 모달 좌우 넘김 — v249: JS 가 그리지 않는다 (네이티브 120Hz 스냅)
        · v248 은 scrollLeft 를 rAF 트윈으로 직접 써서 손끝 반응이 뻑뻑했다.
        · v249 는 가로 이동을 브라우저 컴포지터에 그대로 넘기고,
          CSS(scroll-snap-type: x mandatory + .nm-slide 의 scroll-snap-stop: always)
          만으로 '한 제스처 한 장'을 보장한다. 여기서는 아무것도 가로채지 않는다.
     ══════════════════════════════════════════════════════════════════════════ */
  function stageW(st) { return Math.round(st.clientWidth) || 1; }
  function pageOf(st) { var w = stageW(st); return Math.round(st.scrollLeft / w); }

  /* ══════════════════════════════════════════════════════════════════════════
     2) 기사 카드 — click 을 기다리지 않고 touchend 에서 바로 연다
     ══════════════════════════════════════════════════════════════════════════ */
  var tapItem = null;
  var fastOpenAt = 0;

  function onCardDown(e) {
    var it = e.target && e.target.closest ? e.target.closest('#newsPaperRoot .np-item') : null;
    if (!it) { tapItem = null; return; }
    if (e.touches && e.touches.length > 1) { tapItem = null; return; }
    if (modalOpen()) { tapItem = null; return; }
    var p = e.touches && e.touches[0];
    tapItem = { el: it, x: p ? p.clientX : 0, y: p ? p.clientY : 0, t: performance.now(), moved: false };
  }
  function onCardMove(e) {
    if (!tapItem || !e.touches || !e.touches.length) return;
    var p = e.touches[0];
    if (Math.abs(p.clientX - tapItem.x) > 12 || Math.abs(p.clientY - tapItem.y) > 12) tapItem.moved = true;
  }
  function onCardUp() {
    var t = tapItem; tapItem = null;
    if (!t || t.moved) return;
    if (performance.now() - t.t > 900) return;           /* 길게 누르기(편집 등)는 그대로 */
    var idx = Number(t.el.getAttribute('data-news-idx'));
    if (!isFinite(idx)) return;
    fastOpenAt = performance.now();
    try { if (typeof window.openNewsModal === 'function') window.openNewsModal(idx); } catch (e) {}
  }

  /* ══════════════════════════════════════════════════════════════════════════
     3) 탭바 아래 마스크 색 — 실제 페이지 배경색을 따라간다
     ══════════════════════════════════════════════════════════════════════════ */
  function transparent(c) {
    return !c || c === 'transparent' || /rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)/.test(c);
  }
  function syncUnderbar() {
    /* v269 — 전환 중이거나 방금 쟀으면 미룬다(짧은 시간에 여러 번 불리면 매번 스타일을 다시 계산했다) */
    if (window.__sg5v270Busy && window.__sg5v270Busy()) {
      clearTimeout(syncUnderbar.__t); syncUnderbar.__t = setTimeout(syncUnderbar, 420); return;
    }
    var now = Date.now();
    if (now - (syncUnderbar.__at || 0) < 180) {
      clearTimeout(syncUnderbar.__t); syncUnderbar.__t = setTimeout(syncUnderbar, 200); return;
    }
    syncUnderbar.__at = now;
    var de = D.documentElement, body = D.body, col = '';
    /* v276 — 배경색은 테마가 바뀔 때만 달라진다. 매번 getComputedStyle(body) 을 읽으면
       그 한 줄이 문서 전체 스타일을 다시 계산한다(실측: 스크롤 2.5초에 358ms).
       테마 속성 + 캐시로 답하고, 값이 실제로 바뀔 때만 다시 잰다. */
    var themeKey = (de.getAttribute('data-theme') || 'light');
    if (syncUnderbar.__theme === themeKey && syncUnderbar.__col) {
      col = syncUnderbar.__col;
    } else {
      try {
        col = getComputedStyle(body).backgroundColor;
        if (transparent(col)) col = getComputedStyle(de).backgroundColor;
      } catch (e) {}
      if (transparent(col)) {
        col = (themeKey === 'dark') ? '#101418' : '#F4F6F9';
      }
      syncUnderbar.__theme = themeKey;
      syncUnderbar.__col = col;
    }
    if (de.style.getPropertyValue('--sg5-underbar') !== col) de.style.setProperty('--sg5-underbar', col);
  }

  /* ══════════════════════════════════════════════════════════════════════════
     부트
     ══════════════════════════════════════════════════════════════════════════ */
  function boot() {
    try { injectCss(); } catch (e) {}
    try { syncUnderbar(); } catch (e) {}

    /* v249 — 기사 가로 넘김은 네이티브 스크롤이 맡는다 (여기서 손대지 않는다) */

    D.addEventListener('touchstart', onCardDown, { capture: true, passive: true });
    D.addEventListener('touchmove', onCardMove, { capture: true, passive: true });
    D.addEventListener('touchend', onCardUp, { capture: true, passive: true });
    D.addEventListener('click', function (e) {
      /* 방금 touchend 로 연 카드의 click 은 삼킨다 (한 번만 열리게) */
      if (performance.now() - fastOpenAt < 800) {
        var it = e.target && e.target.closest ? e.target.closest('#newsPaperRoot .np-item') : null;
        if (it) { fastOpenAt = 0; e.stopPropagation(); e.preventDefault(); }
      }
    }, true);

    var mo = new MutationObserver(function () { try { syncUnderbar(); } catch (e) {} });
    mo.observe(D.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style', 'data-sg5-glass'] });
    if (D.body) mo.observe(D.body, { attributes: true, attributeFilter: ['class', 'style'] });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { try { syncUnderbar(); } catch (e) {} });

  window.SG5V241 = {
    version: V,
    pageOf: function () { var st = stage(); return st ? pageOf(st) : 0; },
    syncUnderbar: syncUnderbar
  };
})();
