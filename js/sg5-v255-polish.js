/* ═══════════════════════════════════════════════════════════════════════════
   v255 · ① 체계적 깔끔함 — 전수 정돈
   ───────────────────────────────────────────────────────────────────────────
   · 8px 간격 스케일(4·8·12·16·24·32·48)로 섹션 리듬·카드 안쪽·행 간격을 맞춘다
   · 타이포 위계를 700 / 600 / 400 3단으로 고정 (신문 지면은 예외)
   · 모서리·그림자·테두리를 토큰 3단으로 통일하고 겹친 테두리를 지운다
   · 화면에 박혀 있던 낡은 문구·수치는 index.html 쪽에서 데이터 연동으로 바꿨고,
     이 모듈은 남은 표기(참고 배지·기준일 등)를 정돈한다
   · 360px '아주 크게'에서 가로로 6px 넘치던 칩 줄을 잡는다
   ───────────────────────────────────────────────────────────────────────────
   · 기존 v250(정돈)·v252(핀·태그)·v254 기능은 건드리지 않고 위에 얹기만 한다.
   · 값을 읽지 않고 CSS·클래스만 만진다. 저장하는 것도 없다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v255p) return;
  window.__sg5v255p = 1;

  var D = document;
  function $(id) { return D.getElementById(id); }
  function safe(tag, fn) {
    try { return fn(); } catch (e) { if (window.console && console.warn) console.warn('[v255p] ' + tag, e && e.message); }
  }

  var CSS = `
/* ── 토큰: 간격·모서리·그림자 3단 ─────────────────────────────────────── */
:root{
  --v255-s1:4px; --v255-s2:8px; --v255-s3:12px; --v255-s4:16px;
  --v255-s5:24px; --v255-s6:32px; --v255-s7:48px;
  --v255-r1:12px; --v255-r2:16px; --v255-r3:20px; --v255-r4:28px;
  --v255-e1:0 1px 2px rgba(15,23,42,.06), 0 1px 1px rgba(15,23,42,.04);
  --v255-e2:0 4px 14px -6px rgba(15,23,42,.16), 0 1px 2px rgba(15,23,42,.05);
  --v255-e3:0 16px 36px -18px rgba(15,23,42,.34), 0 2px 6px rgba(15,23,42,.06);
}
:root[data-theme="dark"]{
  --v255-e1:0 1px 2px rgba(0,0,0,.4);
  --v255-e2:0 6px 18px -8px rgba(0,0,0,.55), 0 1px 2px rgba(0,0,0,.4);
  --v255-e3:0 18px 40px -20px rgba(0,0,0,.7), 0 2px 8px rgba(0,0,0,.45);
}

/* ── ① 섹션 리듬 — 위아래 여백·안쪽 여백을 8px 스케일로 ──────────────── */
html:root body .rv-pane > .section,
html:root body .rv-pane .section{
  padding: var(--v255-s5) var(--v255-s4);
  margin-bottom: var(--v255-s4);
  border-radius: var(--v255-r3);
}
html:root body .rv-pane .section > h2{ margin: 0 0 var(--v255-s3); }
html:root body .rv-pane .section > .section-kicker{ margin-bottom: var(--v255-s2); }
html:root body .rv-pane .section > .section-desc{ margin: 0 0 var(--v255-s4); }
/* 섹션 안쪽 카드·행 — 12/16 두 값만 쓴다 */
html:root body .rv-pane .section :is(.an-stat,.bz-card,.sc-card,.dtl-card,.faq-item,.np-item,.gallery-card,.rg-card,.v4-poll-card,.v2-fact,.sm-kpi-card,.dl-chart-card,.dl-apt-card){
  border-radius: var(--v255-r1);
}
/* v364 · .bx-row 는 카드가 아니라 카드를 감싸는 li다 — 여기에 padding을 주면
   카드가 12px씩 안으로 들어가고 그 아래·위에 빈 띠가 생겨, 절대 배치한
   원문(↗)·담기(☆/＋비교) 버튼이 카드 밖 허공에 떠 버린다(사용자 제보). */
html:root body .rv-pane .section :is(.dl-tx,.sc-card,.faq-item){ padding: var(--v255-s3); }
/* 목록 행 사이 — 6·10·14 대신 8·12 */
html:root body .rv-pane :is(.dl-feed,.bx-rows,.sc-list,.faq-list,.asl-list){ gap: var(--v255-s2); }
html:root body .rv-pane :is(.dl-meta,.bx-kpis,.an-stat-grid,.v252-tiles){ gap: var(--v255-s2); }

/* ── ② 타이포 위계 700·600·400 (신문 지면 예외) ───────────────────────── */
html:root body .rv-pane .section > h2,
html:root body .rv-pane .section h3,
html:root body .rv-pane .an-card-t,
html:root body .rv-pane .ap-h2{
  font-weight: 700 !important;
}
html:root body .rv-pane .section h2,
html:root body .rv-pane .section h3{ letter-spacing: -.035em; }
html:root body .rv-pane .section > .section-kicker,
html:root body .rv-pane .an-more,
html:root body .rv-pane :is(.dl-chip,.bx-chip,.asl-chip,.v250-chip){ font-weight: 600; }
html:root body .rv-pane .section p,
html:root body .rv-pane .section li,
html:root body .rv-pane .section dd{ font-weight: 400; }
/* 본문 속 강조와 숫자는 600까지만 (제목·수치는 아래에서 700) */
html:root body .rv-pane .section :is(p,li,dd,small) b,
html:root body .rv-pane .section :is(p,li,dd,small) strong{ font-weight: 600; }
html:root body .rv-pane :is(.an-stat,.dl-tx-price,.dl-tx-name,.sm-kpi-card,.v252-tile,.bx-kpi,.sc-card-h b,.asl-row b){ }
html:root body .rv-pane :is(.an-stat b, .bx-kpi b, .dl-tx-price, .sc-t){ font-weight: 700; }
/* 800·900 이 남은 제목만 걷어낸다 (모달 제목은 700) */
html:root body .rv-pane :is(h2,h3,h4):not(.news-modal h3){ font-weight: 700 !important; }
html:root body .v255-h1{ font-weight: 700 !important; }

/* ── ③ 그림자·테두리 — 3단으로, 겹친 테두리 제거 ─────────────────────── */
html:root body .rv-pane > .section{ box-shadow: var(--v255-e1); border: 1px solid var(--an-line, var(--border)); }
html:root body .rv-pane .section :is(.an-stat,.dtl-card,.sc-card,.faq-item,.np-item,.rg-card,.bz-card,.v2-fact){
  box-shadow: none; border: 1px solid var(--an-line-2, var(--border-soft));
}
html:root body .rv-pane .section :is(.dl-chart-card,.sm-chart-card,.sm-table-card){
  box-shadow: none; border: 1px solid var(--an-line-2, var(--border-soft));
}
/* 카드 안의 카드가 또 테두리를 그려 이중으로 보이던 곳 */
html:root body .rv-pane .section .section{ border: 0; box-shadow: none; background: transparent; padding-left: 0; padding-right: 0; }

/* ── ④ 360px · 아주 크게에서 가로 6px 넘침 ──────────────────────────── */
html:root body #asilSidoChips,
html:root body .asl-chips{ margin-left: 0; margin-right: 0; max-width: 100%; }
html:root body .rv-panes{ overflow-x: clip; }
html:root body .rv-pane{ overflow-x: clip; }
/* 넘치면 말줄임 — 실거래 메타 칩 줄 */
html:root body .dl-meta .dl-chip{ min-width: 0; }
html:root body #dlMonthMax{ white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 12em; display: inline-block; vertical-align: bottom; }
html:root body .rv-subtabs{ margin-left: 0; margin-right: 0; }

/* ── ⑤ 잔손질 ─────────────────────────────────────────────────────────── */
html:root body .section-kicker{ border-bottom-width: 1px; }
html:root body .to-top{ border-radius: 999px; }
html:root body .rv-pane .section > .section-desc + *{ margin-top: 0; }
@media (prefers-reduced-motion: reduce){
  html:root body .rv-pane .section{ transition: none !important; }
}
`;

  function injectCss() {
    var el = $('sg5V255PolishCss');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V255PolishCss';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== '1') { el.textContent = CSS; el.setAttribute('data-v', '1'); }
  }

  /* 섹션 제목이 900·800 으로 남은 곳을 클래스로 한 번 더 표시(레거시 브라우저 대비) */
  function tagHeads() {
    var heads = D.querySelectorAll('.rv-pane .section > h2, .rv-pane .section > h3');
    for (var i = 0; i < heads.length; i++) heads[i].classList.add('v255-h1');
  }

  function start() {
    injectCss();
    safe('heads', tagHeads);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
  setTimeout(function () { safe('re', function () { injectCss(); tagHeads(); }); }, 1600);
})();
