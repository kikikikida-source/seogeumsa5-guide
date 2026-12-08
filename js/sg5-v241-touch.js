/* ═══════════════════════════════════════════════════════════════════════════
   v241 · 손끝에 붙는 화면 — 기사 넘김(좌우) · 읽은 기사 카드 · 탭바 아래 글씨
   ───────────────────────────────────────────────────────────────────────────
   사용자 제보 (2026-12-08)
     "빨간색부분 작동이 부드럽게 안되네. 아이폰처럼 부드러운 움직임을 재현."
     "지도부분은 이동도 안돼."                    → index.html 의 sg5JumpNow (탭 착지)
     "아래 글씨는 삭제."                          → 이 파일 3)
     "오늘의 뉴스 옆으로 슬라이딩이 안되네. 120hz 부드럽게" → 이 파일 1)

   1) 기사 모달 좌우 넘김
      · 손가락 이동은 브라우저(컴포지터)가 그대로 처리한다 — JS 로 scrollLeft 를
        대신 쓰지 않는다. (120Hz 유지)
      · 다만 scroll-snap-type:x mandatory 는 '절반을 넘겨야' 다음 장으로 넘어가서
        아이폰의 페이지 넘김(15%만 밀어도 넘어감)보다 둔하다.
        → 가로로 민다고 판정된 순간부터 손을 뗄 때까지만 snap 을 끄고,
          손을 떼면 '15% 이상 또는 빠른 플릭'이면 한 장, 아니면 제자리로
          부드럽게(scrollTo smooth) 보낸 뒤 snap 을 되돌린다.
        → 한 번의 제스처에 정확히 한 장 (두 장씩 건너뛰지 않는다).
      · 세로로 밀면 축을 'y' 로 고정해 본문 세로 스크롤만 한다 (축 판정 후 안 흔들림).
      · 첫/마지막 기사에서는 제자리로 튕겨 돌아오고 안내 문구만 띄운다.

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
/* ── 1) 기사 모달 — 가로 넘김 중에만 스냅을 잠시 끈다(손끝 1:1 · 15% 커밋) ── */
#newsModalCard .nm-flip-stage.sg5-pager-drag,
#newsFlipStage.sg5-pager-drag {
  scroll-snap-type: none !important;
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
     1) 기사 모달 좌우 넘김 — 축 판정 · 15% 커밋 · 한 제스처 한 장
     ══════════════════════════════════════════════════════════════════════════ */
  var drag = null;
  var restoreTimer = 0;

  function stageW(st) { return Math.round(st.clientWidth) || 1; }
  function pageOf(st) { var w = stageW(st); return Math.round(st.scrollLeft / w); }
  function slideCount(st) { return st ? st.children.length : 0; }

  function snapOff(st) {
    clearTimeout(restoreTimer);
    st.classList.add('sg5-pager-drag');
    try { st.style.scrollSnapType = 'none'; } catch (e) {}
  }
  function snapOn(st, settleLeft) {
    if (!st) return;
    if (typeof settleLeft === 'number' && Math.abs(st.scrollLeft - settleLeft) > 2) {
      try { st.scrollTo({ left: settleLeft, behavior: 'auto' }); } catch (e) { st.scrollLeft = settleLeft; }
    }
    st.classList.remove('sg5-pager-drag');
    st.style.scrollSnapType = '';
  }

  function onTouchStart(e) {
    if (!modalOpen()) { drag = null; return; }
    var st = e.target && e.target.closest ? e.target.closest('#newsFlipStage') : null;
    if (!st || e.touches.length !== 1) { drag = null; return; }
    var p = e.touches[0], now = performance.now();
    drag = {
      st: st, x: p.clientX, y: p.clientY, t: now, axis: null,
      w: stageW(st), i0: pageOf(st),
      lastX: p.clientX, lastT: now, vx: 0, snapOff: false
    };
  }

  function onTouchMove(e) {
    if (!drag || !e.touches.length) return;
    var p = e.touches[0];
    var dx = p.clientX - drag.x, dy = p.clientY - drag.y;
    if (!drag.axis) {
      if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return;
      /* 한 번 정한 축은 끝까지 유지 — 세로로 읽다가 기사가 넘어가지 않게 */
      drag.axis = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'x' : 'y';
      if (drag.axis === 'x') { drag.snapOff = true; snapOff(drag.st); }
    }
    if (drag.axis !== 'x') return;
    var now = performance.now();
    var dt = now - drag.lastT;
    if (dt > 0) {
      drag.vx = (p.clientX - drag.lastX) / dt;   /* px/ms */
      drag.lastX = p.clientX;
      drag.lastT = now;
    }
  }

  function onTouchEnd(e) {
    var d = drag; drag = null;
    if (!d) return;
    if (d.axis !== 'x') {
      if (d.snapOff) snapOn(d.st);
      return;
    }
    var st = d.st;
    if (!st || !st.isConnected) return;
    var w = d.w || stageW(st);
    var p = e.changedTouches && e.changedTouches[0];
    var dx = p ? (p.clientX - d.x) : 0;
    var n = slideCount(st);
    var last = Math.max(0, n - 1);
    var i0 = Math.min(Math.max(0, d.i0), last);
    var threshold = Math.max(24, Math.round(w * 0.10));   /* 화면 폭의 10% — 조금만 밀어도 한 장 */
    var dir = 0;
    if (Math.abs(dx) >= threshold) dir = dx < 0 ? 1 : -1;
    else if (Math.abs(d.vx) > 0.35 && Math.abs(dx) >= 12) dir = d.vx < 0 ? 1 : -1;  /* 빠른 플릭 */
    var want = Math.min(Math.max(0, i0 + dir), last);
    var left = want * w;

    /* 스냅은 착지 직전까지 끈 채로, 한 장만 부드럽게 이동 (합성 스크롤) */
    try { st.scrollTo({ left: left, behavior: dir === 0 ? 'smooth' : 'smooth' }); }
    catch (err) { st.scrollLeft = left; }

    clearTimeout(restoreTimer);
    restoreTimer = setTimeout(function () { snapOn(st, left); }, dir === 0 ? 260 : 460);
  }

  function onTouchCancel() {
    var d = drag; drag = null;
    if (d && d.snapOff && d.axis === 'x' && d.st) {
      var st = d.st;
      snapOn(st, Math.min(Math.max(0, d.i0), Math.max(0, slideCount(st) - 1)) * (d.w || stageW(st)));
    }
  }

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
    var de = D.documentElement, body = D.body, col = '';
    try {
      col = getComputedStyle(body).backgroundColor;
      if (transparent(col)) col = getComputedStyle(de).backgroundColor;
    } catch (e) {}
    if (transparent(col)) {
      col = (de.getAttribute('data-theme') === 'dark') ? '#101418' : '#F4F6F9';
    }
    if (de.style.getPropertyValue('--sg5-underbar') !== col) de.style.setProperty('--sg5-underbar', col);
  }

  /* ══════════════════════════════════════════════════════════════════════════
     부트
     ══════════════════════════════════════════════════════════════════════════ */
  function boot() {
    try { injectCss(); } catch (e) {}
    try { syncUnderbar(); } catch (e) {}

    D.addEventListener('touchstart', onTouchStart, { capture: true, passive: true });
    D.addEventListener('touchmove', onTouchMove, { capture: true, passive: true });
    D.addEventListener('touchend', onTouchEnd, { capture: true, passive: true });
    D.addEventListener('touchcancel', onTouchCancel, { capture: true, passive: true });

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
