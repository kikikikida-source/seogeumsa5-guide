/* ============================================================================
   v401 · UI/UX 7대 고도화 2차 (분양 캘린더 압축 · 내 조건 입력칸 · FAQ 카테고리 버튼)
   ─ 1) 분양 캘린더(#busanPreSaleCal) 접힘 토글 — '그 뒤 분양 예정' · '지난 분양 N개월'
        한 줄 행(min-height 44px) 스타일과 기간 캡션. 카드 자체는 index.html 이 그린다.
   ─ 2) 내 돈 계산 › 내 조건(#sg5MyCond) — 라벨 위 / 입력 아래 2열, 높이 46px,
        '저장·적용'은 전폭 46px. placeholder('예: 200,000,000')가 끝까지 보이게.
   ─ 3) 소통 › FAQ 카테고리(#faqCats) — 6개를 2열 카드 버튼(최소 46px)으로.
        각 주제는 '질문 주제 비중' 막대(#a248FqBar)와 같은 색 점을 쓰고,
        선택되면 그 점이 체크로 바뀐다(막대·칩은 그대로 둔다 — 1차의 직각 이음새 유지).
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v401) return;
  window.__sg5v401 = 1;

  var D = document;
  var CSS = `
/* ── 1. 분양 캘린더 — 접힌 한 줄 토글 ─────────────────────────────── */
html:root body #busanPreSaleCal .sg5ps-fold > summary {
  min-height: 46px; padding: 12px 14px; gap: 8px;
}
html:root body #busanPreSaleCal .sg5ps-fold > summary b {
  min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
html:root body #busanPreSaleCal .sg5ps-fold-sub {
  flex: 0 0 auto; margin-left: auto; font-size: 0.6rem; font-weight: 800;
  color: var(--sky-ink-3, #8B95A1); white-space: nowrap;
}
html:root body #busanPreSaleCal .sg5ps-fold > summary::after { margin-left: 4px; }
html:root body #busanPreSaleCal details[hidden] { display: none !important; }

/* ── 2. 내 조건 — 라벨 위 / 입력 아래 2열 · 46px ───────────────────── */
html:root body .sg5cond-row {
  display: grid !important;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  align-items: end; gap: 8px; flex-wrap: nowrap;
}
html:root body .sg5cond-f,
html:root body .sg5cond-f.t { flex: none; min-width: 0; width: auto; }
html:root body .sg5cond-f > span { font-size: 11px; }
html:root body .sg5cond-f input,
html:root body .sg5cond-f select {
  height: 46px; padding: 0 11px; font-size: 14px; border-radius: 12px;
}
html:root body .sg5cond-go {
  grid-column: 1 / -1; width: 100%; height: 46px; border-radius: 12px; font-size: 13.5px;
}
html:root body .sg5cond-go:active { transform: scale(0.985); }

/* ── 3. FAQ 카테고리 — 2열 카드 버튼 ──────────────────────────────── */
html:root[data-theme] .faq-tools .faq-cats,
html:root body #faqCats {
  display: grid !important;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px !important; padding: 0 !important;
  border: 0 !important; border-radius: 0 !important; background: transparent !important;
  margin: 9px 0 2px;
}
html:root[data-theme] .faq-tools .faq-cats .faq-cat,
html:root body #faqCats .faq-cat {
  display: flex !important; align-items: center; gap: 7px;
  min-height: 46px; width: 100%;
  padding: 8px 10px !important;
  border: 1px solid var(--sky-line, #E5E8EB) !important;
  border-radius: 13px !important;
  background: var(--sky-card-2, #F7F8FA) !important;
  color: var(--sky-ink-2, #4E5968) !important;
  font-size: 12px !important; font-weight: 700 !important; letter-spacing: -0.02em !important;
  line-height: 1.3 !important; text-align: left; white-space: normal !important;
  box-shadow: none !important; cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
html:root[data-theme] .faq-tools .faq-cats .faq-cat::before,
html:root body #faqCats .faq-cat::before {
  content: ''; flex: 0 0 9px; width: 9px; height: 9px; border-radius: 50%;
  background: var(--fc, #8B95A1); box-shadow: none;
  display: grid; place-items: center;
  font-size: 8px; font-weight: 900; line-height: 1; color: #FFFFFF;
}
html:root body #faqCats .faq-cat em {
  flex: 0 0 auto; margin-left: auto; font-style: normal; font-size: 10.5px;
  font-weight: 800; letter-spacing: 0;
  color: var(--sky-ink-3, #6B7684); opacity: 1;
}
html:root body #faqCats .faq-cat[data-faqcat="0"] { --fc: #0A84FF; }
html:root body #faqCats .faq-cat[data-faqcat="1"] { --fc: #34C759; }
html:root body #faqCats .faq-cat[data-faqcat="2"] { --fc: #FF9F0A; }
html:root body #faqCats .faq-cat[data-faqcat="3"] { --fc: #AF52DE; }
html:root body #faqCats .faq-cat[data-faqcat="4"] { --fc: #30B0C7; }
html:root body #faqCats .faq-cat[data-faqcat="all"] { --fc: #1B72E8; }
html:root[data-theme] .faq-tools .faq-cats .faq-cat.active,
html:root body #faqCats .faq-cat.active {
  border-color: var(--fc, #1B72E8) !important;
  background: color-mix(in srgb, var(--fc, #1B72E8) 11%, var(--sky-card, #FFFFFF)) !important;
  color: var(--sky-ink, #191F28) !important;
  font-weight: 800 !important;
  box-shadow: 0 1px 2px rgba(17, 24, 39, 0.06) !important;
}
html:root body #faqCats .faq-cat.active::before {
  content: '\\2713'; flex-basis: 15px; width: 15px; height: 15px;
  background: var(--fc, #1B72E8);
}
html:root body #faqCats .faq-cat.active em { opacity: 1; }
html:root body #faqCats .faq-cat:active { transform: scale(0.985); }
@media (max-width: 344px) {
  html:root[data-theme] .faq-tools .faq-cats,
  html:root body #faqCats { grid-template-columns: 1fr; }
}
`;
  /* color-mix 이 없는 브라우저에서는 배경만 카드색으로 남는다(테두리·체크는 그대로) */

  function inject() {
    if (D.getElementById('sg5V401Css')) return;
    var s = D.createElement('style');
    s.id = 'sg5V401Css';
    s.textContent = CSS;
    (D.head || D.documentElement).appendChild(s);
  }
  inject();

  /* 내 조건 카드가 나중에 만들어져도(계산기 화면 첫 진입) 그리드가 그대로 먹는다.
     혹시 !important 경합으로 인라인 폭이 남아 있으면 한 번 지운다. */
  function tidy() {
    var box = D.getElementById('sg5MyCond');
    if (!box) return;
    ['sg5CondRight', 'sg5CondType'].forEach(function (id) {
      var el = D.getElementById(id);
      if (el && el.style && el.style.width) el.style.removeProperty('width');
    });
  }
  function boot() {
    try { tidy(); } catch (e) {}
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  [300, 900, 1800, 3200].forEach(function (ms) { setTimeout(boot, ms); });
  D.addEventListener('click', function () { setTimeout(boot, 200); }, true);
})();
