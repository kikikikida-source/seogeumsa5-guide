/* ============================================================================
   v407 · UI/UX 7대 고도화 2차 배치 (후보 4·6·7 — 용어사전 상자 · 신문 액션 줄 · 44px)
   ─ 4) 용어사전 주제 칩(1,147개)
        · 168px 상자에서 3줄 + 스크롤에 따라 위 행이 반토막 나던 것을
          206px(44px 칩 4줄)로 키우고, `scroll-padding` + 행 스냅으로 반토막을 없앤다.
        · 상자 아래 `전체 1,147개 크게 보기` 토글 — 누르면 62vh(최대 560px)까지 넓혀
          스크롤하며 훑을 수 있다(검색·분류 칩 동선은 그대로).
   ─ 6) 신문 기사 카드(`#newsPaperRoot .np-item`)
        · `자세히 보기 ›` 아래 24px 줄에 ☆만 따로 떨어져 카드가 약 32px씩 길었다.
          ☆ · 🔊 · `자세히 보기 ›` 를 한 줄(오른쪽 정렬)로 모은다 — 카드당 약 26px.
        · ☆(.v199-star)는 v199 이 카드의 직접 자식으로 붙이므로 **DOM 을 옮기지 않고**
          CSS grid 로 같은 행(3·4열)에 앉힌다(옮기면 v199 이 다시 붙여 중복이 생긴다).
          `자세히 보기`(.np-more)만 본문(.np-body) 밖으로 꺼내 오른쪽 끝 열에 둔다.
   ─ 7) 남은 44px 미달 5종 — `.sg5-more` · 투표 찬성/반대/유보(43) ·
        `.a120-acc-btn`(42) · `#faqSearch`/`#glossSearch`(36) · 지도 레이어 시트 ✕(30)
   ─ 기능 삭제 없음: 버튼·링크·검색·필터·즐겨찾기는 그대로 두고 자리와 크기만 다듬는다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v407) return;
  window.__sg5v407 = 1;

  var D = document, W = window;

  var CSS = `
/* ══ 4. 용어사전 주제 칩 — 4줄 상자 + 크게 보기 ═════════════════════════════ */
html:root body .gloss-chips {
  max-height: 206px !important;          /* 44px 칩 4줄 + 간격 6×3 + 여백 10 */
  overflow-y: auto !important;
  scroll-padding-block: 6px;
  scroll-snap-type: y proximity;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}
html:root body .gloss-chips .gloss-chip { scroll-snap-align: start; scroll-margin-block: 2px; }
html:root body .gloss-chips.is-open { max-height: min(62vh, 560px) !important; }
/* v538 — 검색 중에는 분류 칩을 접고 결과 칩을 3줄(154px)로 낮춰 정의 카드를 첫 화면에 */
html:root body .gloss-cats.gloss-cats-hide { display: none !important; }
html:root body .gloss-chips.is-search:not(.is-open) { max-height: 154px !important; }
html:root body .gloss-chips::-webkit-scrollbar { width: 4px; }
html:root body .gloss-chips::-webkit-scrollbar-thumb { background: rgba(120,120,128,.32); border-radius: 99px; }
html:root body .gloss-toggle {
  display: flex; align-items: center; justify-content: center; gap: 6px;
  width: 100%; min-height: 44px; margin: -4px 0 12px; padding: 0 12px;
  border: 1px dashed var(--border, rgba(17,24,39,.16)); border-radius: 12px;
  background: transparent; color: #1B72E8; font-family: inherit;
  font-size: .74rem; font-weight: 800; letter-spacing: -.02em;
  cursor: pointer; -webkit-tap-highlight-color: transparent;
}
html:root body .gloss-toggle:active { opacity: .6; }
html:root body .gloss-toggle i { font-style: normal; font-size: .68rem; transition: transform .2s ease; }
html:root body .gloss-toggle[aria-expanded="true"] i { transform: rotate(180deg); }
html:root[data-theme="dark"] body .gloss-toggle { color: #7FB4FF; border-color: rgba(255,255,255,.2); }

/* ══ 6. 신문 기사 카드 — ☆ · 🔊 · 자세히 보기 한 줄 ═════════════════════════ */
html:root body #newsPaperRoot .np-item.v407-acts {
  grid-template-columns: 22px minmax(0, 1fr) 30px 30px auto !important;
  row-gap: 2px;
  /* v471 — 카드 아래 7px 여유까지 44px 히트 박스가 잘리지 않도록 */
  overflow: visible !important;
}
html:root body #newsPaperRoot .np-item.v407-acts > .np-no { grid-column: 1; grid-row: 1; }
html:root body #newsPaperRoot .np-item.v407-acts > .np-body { grid-column: 2 / -1; grid-row: 1; }
html:root body #newsPaperRoot .np-item.v407-acts > .v199-star {
  grid-column: 3; grid-row: 2; align-self: center; margin: 0;
  position: relative; /* v471 — .sg5-h44::after 44×44 히트 박스가 별표 정중앙에 놓이도록 */
  width: 30px; height: 30px; background: transparent; box-shadow: none;
}
/* v471 — 별표·듣기 44px 히트가 6px 겹치지 않도록 각각 3px씩 바깥으로(중심 간격 44px) */
html:root body #newsPaperRoot .np-item.v407-acts > .v199-star::after { left: 40%; }
html:root body #newsPaperRoot .np-item.v407-acts > .np-listen::after { left: 60%; }
html:root body #newsPaperRoot .np-item.v407-acts > .v199-star.is-on { background: transparent; }
html:root body #newsPaperRoot .np-item.v407-acts > .np-listen {
  grid-column: 4; grid-row: 2; align-self: center; margin: 0;
  width: 30px; height: 30px; position: relative;
}
html:root body #newsPaperRoot .np-item.v407-acts > .np-actions {
  grid-column: 5; grid-row: 2; align-self: center;
  display: flex; align-items: center; justify-content: flex-end; margin: 0;
}
html:root body #newsPaperRoot .np-item.v407-acts > .np-actions .np-more {
  margin: 0; padding: 0 2px; height: 30px; display: inline-flex; align-items: center;
  text-align: right; white-space: nowrap;
}

/* ══ 5. 분양 예정 — 월 머리글 아래 출처 한 줄 ═══════════════════════════════ */
html:root body .sg5ps-srcnote {
  margin: 10px 2px 0; font-size: .64rem; line-height: 1.55;
  color: var(--sky-ink-3, var(--muted));
}
html:root body .sg5ps-sec[data-sec="plan"] .sg5ps-group:first-of-type > .sg5ps-month { margin-top: 8px; }

/* ══ 7. 남은 44px 미달 — 손가락이 닿는 크기로 ═══════════════════════════════ */
html:root body .sg5-more { min-height: 44px; align-items: center; padding-top: 12px; padding-bottom: 12px; }
/* v407.1 — 다크에서 '더보기'가 iOS 파랑(#0A84FF) 3.92:1 로 AA 미달이었다 */
html:root[data-theme="dark"] body .sg5-more { color: #6FB3FF !important; }
html:root body .sg5pb-vote button { min-height: 44px; }
html:root body .a120-acc-btn { min-height: 44px; }
html:root body #faqSearch,
html:root body #glossSearch { min-height: 44px; padding: 11px 14px; }
html:root body .um-layer-x {
  width: 44px; height: 44px; min-width: 44px; min-height: 44px;
  font-size: 15px; background: rgba(120,120,128,.13);
}
html:root body .um-layer-x:active { background: rgba(120,120,128,.24); }
`;

  function injectCss() {
    if (D.getElementById('sg5V407Css')) return;
    var s = D.createElement('style');
    s.id = 'sg5V407Css';
    s.textContent = CSS;
    (D.head || D.documentElement).appendChild(s);
  }
  injectCss();

  /* ══════════════════════════════════════════════════════════════════════════
     후보 4 — 용어사전: 상자 크게 보기 토글 (칩·검색·분류는 그대로)
     ══════════════════════════════════════════════════════════════════════════ */
  function glossN() {
    /* 화면에 그려진 칩 수 — 분류·검색으로 좁혀지면 그 수 */
    return D.querySelectorAll('.gloss-chip').length;
  }
  function glossTotal() {
    var all = W.__sg5GlossAll;
    try { if (typeof W.sg5GlossAll === 'function') all = W.sg5GlossAll(); } catch (e) {}
    return (all && typeof all === 'object') ? Object.keys(all).length : 0;
  }
  function paintToggleLabel(btn, open) {
    var n = glossN(), total = glossTotal() || n || 1147;
    var txt;
    if (open) txt = '접기';
    else if (n && n < total) txt = '결과 ' + n.toLocaleString('ko-KR') + '개 더 보기';   /* v538 — 분류·검색으로 좁힌 상태 */
    else txt = '전체 ' + total.toLocaleString('ko-KR') + '개 크게 보기';
    if (btn.getAttribute('data-t') === (txt + (open ? '1' : '0'))) return;
    btn.setAttribute('data-t', txt + (open ? '1' : '0'));
    btn.innerHTML = txt + ' <i aria-hidden="true">' + (open ? '▴' : '▾') + '</i>';
  }
  /* 분류·검색으로 칩이 다시 그려지면 버튼 글자도 따라간다 */
  function watchGloss(box) {
    if (!box || box.__v407mo || !W.MutationObserver) return;
    box.__v407mo = 1;
    try {
      new W.MutationObserver(function () {
        var b = D.getElementById('sg5GlossToggle');
        if (b) paintToggleLabel(b, box.classList.contains('is-open'));
      }).observe(box, { childList: true });
    } catch (e) {}
  }
  function buildGlossToggle() {
    var box = D.getElementById('glossChips');
    if (!box || !box.parentNode) return;
    var btn = D.getElementById('sg5GlossToggle');
    if (!btn) {
      btn = D.createElement('button');
      btn.type = 'button';
      btn.id = 'sg5GlossToggle';
      btn.className = 'gloss-toggle';
      btn.setAttribute('aria-controls', 'glossChips');
      btn.setAttribute('aria-expanded', 'false');
      btn.addEventListener('click', function () {
        var open = box.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        paintToggleLabel(btn, open);
      });
      box.parentNode.insertBefore(btn, box.nextSibling);
    }
    watchGloss(box);
    paintToggleLabel(btn, box.classList.contains('is-open'));
  }

  /* ══════════════════════════════════════════════════════════════════════════
     후보 6 — 신문 기사 카드: `자세히 보기 ›`만 본문 밖 액션 줄로 (☆·🔊는 CSS 로 같은 행)
     ══════════════════════════════════════════════════════════════════════════ */
  function placeNewsActions(root) {
    var items = (root || D).querySelectorAll('#newsPaperRoot .np-item');
    for (var i = 0; i < items.length; i++) {
      var li = items[i];
      var body = li.querySelector('.np-body');
      if (!body) continue;
      var more = li.querySelector('.np-body .np-more');
      if (more) {
        var act = li.querySelector(':scope > .np-actions');
        if (!act) {
          act = D.createElement('div');
          act.className = 'np-actions';
          li.appendChild(act);
        }
        act.appendChild(more);
      }
      li.classList.add('v407-acts');
    }
  }

  var newsT = 0;
  function scheduleNews(delay) {
    clearTimeout(newsT);
    newsT = setTimeout(function () {
      try { placeNewsActions(); } catch (e) {}
    }, delay == null ? 160 : delay);
  }
  function watchNews() {
    var root = D.getElementById('newsPaperRoot');
    if (!root || root.__v407mo) return;
    root.__v407mo = 1;
    if (!W.MutationObserver) return;
    try {
      new W.MutationObserver(function () { scheduleNews(140); })
        .observe(root, { childList: true, subtree: true });
    } catch (e) {}
  }

  /* ══════════════════════════════════════════════════════════════════════════
     실행 — 새 요소(용어사전·신문)가 늦게 그려져도 따라간다
     ══════════════════════════════════════════════════════════════════════════ */
  function pass() {
    injectCss();
    try { buildGlossToggle(); } catch (e) {}
    try { placeNewsActions(); } catch (e) {}
    watchNews();
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', pass);
  else pass();
  [300, 900, 1800, 3200, 5200, 8000, 12000].forEach(function (ms) { setTimeout(pass, ms); });
  D.addEventListener('sg5:news', function () { scheduleNews(120); });

  /* 탭을 오갈 때(신문·용어사전이 다시 그려질 때) 한 번 더 */
  var tries = 0;
  var iv = setInterval(function () {
    pass();
    if (++tries > 30) clearInterval(iv);
  }, 700);

  /* 테스트·디버그용 */
  W.SG5V407 = { pass: pass, placeNewsActions: placeNewsActions, glossN: glossN };
})();
