/* ═══════════════════════════════════════════════════════════════════════════
   v256 · R6 1차 ③ 인포그래픽 3종
   ───────────────────────────────────────────────────────────────────────────
   ⑦ #sg5WhoOwns      3,802세대의 주인 — 조합원 2,301 · 일반분양 1,115 · 임대 386
                        위치: #design 바로 뒤 (사업·계산 › 사업 현황)
   ⑥ #sg5Cohort       2022년에 함께 출발한 37곳 — 37칸 스트립 + 우리 칸 파란 테두리
                        위치: #sg5DelayMap 바로 뒤
   ⑤ #sg5IncomeMatrix 내 소득으로 어느 평형까지 — 7평형 × 5소득 격자
                        위치: #loanDsrCalc 바로 뒤 (내 돈 계산)
   ───────────────────────────────────────────────────────────────────────────
   · 새 API 없음 · 저장하는 입력 없음. 값은 모두 공개자료(고시·부산 정비구역
     378곳 JSON)와 그로부터의 단순 계산이며, 계산·가정은 카드마다 배지로 밝힌다.
   · 기존 섹션·id는 건드리지 않고 새 섹션만 덧붙인다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v256i) return;
  window.__sg5v256i = 1;

  var D = document;
  function $(id) { return D.getElementById(id); }
  function mk(tag, cls) { var el = D.createElement(tag); if (cls) el.className = cls; return el; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ico(id, px) {
    var sz = px || 15;
    return '<svg class="ic" aria-hidden="true" focusable="false" style="width:' + sz + 'px;height:' + sz + 'px"><use href="#' + id + '"></use></svg>';
  }
  function n0(n) { return (Math.round(Number(n) || 0)).toLocaleString(); }
  function haptic() { try { if (navigator.vibrate) navigator.vibrate(6); } catch (e) {} }
  function jump(id) {
    if (typeof window.sg5JumpTo === 'function') { try { window.sg5JumpTo(id); return; } catch (e) {} }
    var el = $(id);
    if (el) { try { el.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e2) { el.scrollIntoView(); } }
  }
  /* 만원 → "6억 2,778만" (1억 이상) / "9,400만" */
  function man(v) {
    v = Math.round(Number(v) || 0);
    var e = Math.floor(v / 10000), m = v % 10000;
    if (e && m) return e.toLocaleString() + '억 ' + m.toLocaleString() + '만';
    if (e) return e.toLocaleString() + '억';
    return m.toLocaleString() + '만';
  }
  function safe(tag, fn) {
    try { return fn(); } catch (e) { if (window.console && console.warn) console.warn('[v256i] ' + tag, e && e.message); }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     0. 스타일 — v253 6단 규격(.sg5c-*)을 그대로 쓰고 카드 고유분만 더한다
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = `
/* ── 공통 카드 ─────────────────────────────────────────────────────────── */
html:root body .v256-card{
  margin: 10px 0 0; padding: 14px 13px 12px; border-radius: 18px;
  border: 1px solid var(--v5-line, rgba(15,23,42,.1));
  background: var(--v5-bg, #fff); position: relative;
}
html[data-theme="dark"] body .v256-card{ background: var(--v5-bg, #12161C); border-color: rgba(255,255,255,.1); }
html:root body .v256-card h3{ margin: 0 0 2px; font-size: .92rem; font-weight: 800; letter-spacing: -.035em; display: flex; align-items: center; gap: 6px; color: var(--v5-ink, #0f172a); }
html:root body .v256-badge{
  display: inline-flex; align-items: center; height: 19px; padding: 0 7px; margin-left: 5px;
  border-radius: 999px; font-size: .53rem; font-weight: 900; letter-spacing: -.01em; vertical-align: 1px;
  background: rgba(192,90,33,.12); border: 1px solid rgba(192,90,33,.26); color: #A64C1A;
}
html[data-theme="dark"] body .v256-badge{ color: #FFB48A; background: rgba(255,180,138,.12); border-color: rgba(255,180,138,.24); }
html:root body .v256-badge.is-calc{ background: rgba(22,136,240,.1); border-color: rgba(22,136,240,.22); color: #1266c4; }
html[data-theme="dark"] body .v256-badge.is-calc{ color: #BFE0FF; background: rgba(95,176,255,.13); border-color: rgba(95,176,255,.26); }
html:root body .v256-link{
  display: inline-flex; align-items: center; gap: 4px; min-height: 34px; margin: 8px 0 0; padding: 0 11px;
  border-radius: 999px; border: 1px solid var(--v5-line, rgba(15,23,42,.1)); background: var(--v5-soft, #f6f9fd);
  color: var(--v5-brand, #1688F0); font-family: inherit; font-size: .62rem; font-weight: 900; letter-spacing: -.02em; cursor: pointer;
}
html:root body .v256-link:active{ transform: scale(.985); }

/* ── ⑦ 3,802세대의 주인 ─────────────────────────────────────────────── */
.v256w{ display: flex; flex-wrap: wrap; align-items: center; gap: 14px; margin-top: 10px; }
.v256w-donut{ position: relative; flex: 0 0 auto; width: 126px; height: 126px; }
.v256w-donut svg{ display: block; width: 126px; height: 126px; overflow: visible; }
.v256w-donut circle{ fill: none; stroke-width: 15; stroke-linecap: butt; }
.v256w-donut .arc{ transform: rotate(-90deg); transform-origin: 50% 50%; transition: stroke-dashoffset .9s cubic-bezier(.22,1,.36,1); }
.v256w-mid{ position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none; }
.v256w-mid b{ font-size: 1.16rem; font-weight: 800; letter-spacing: -.05em; line-height: 1; font-variant-numeric: tabular-nums; color: var(--v5-ink,#0f172a); }
.v256w-mid span{ margin-top: 2px; font-size: .5rem; font-weight: 700; color: var(--v5-sub,#54657c); }
.v256w-rows{ flex: 1 1 176px; min-width: 0; display: flex; flex-direction: column; }
.v256w-row{ display: grid; grid-template-columns: 9px minmax(0,1fr) auto; align-items: center; gap: 7px; padding: 8px 0; border-top: 1px solid var(--v5-line, rgba(15,23,42,.1)); }
.v256w-row:first-child{ border-top: 0; }
.v256w-row i{ width: 9px; height: 9px; border-radius: 50%; }
.v256w-row .k{ min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.v256w-row .k b{ font-size: .66rem; font-weight: 800; color: var(--v5-sub,#54657c); letter-spacing: -.02em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.v256w-row .k small{ font-size: .5rem; font-weight: 700; color: #9AA4B0; letter-spacing: -.01em; font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.v256w-row .k .v256-badge{ margin: 0 0 0 3px; height: 15px; padding: 0 5px; font-size: .46rem; vertical-align: 0; }
.v256w-row .v{ font-size: .82rem; font-weight: 800; letter-spacing: -.035em; font-variant-numeric: tabular-nums; color: var(--v5-ink,#0f172a); white-space: nowrap; }
.v256w-row .v em{ font-style: normal; font-size: .56rem; font-weight: 700; color: var(--v5-sub,#54657c); margin-left: 2px; }
.v256w-check{ display: flex; align-items: center; gap: 6px; margin-top: 10px; padding: 8px 10px; border-radius: 11px; background: var(--v5-soft,#f6f9fd); font-size: .6rem; font-weight: 700; line-height: 1.5; color: var(--v5-sub,#54657c); word-break: keep-all; }
.v256w-check b{ color: var(--v5-ink,#0f172a); font-weight: 900; font-variant-numeric: tabular-nums; }
.v256w-kpi{ display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-top: 10px; }
.v256w-kpi div{ border: 1px solid var(--v5-line, rgba(15,23,42,.1)); border-radius: 13px; padding: 8px 10px; background: var(--v5-soft,#f6f9fd); }
.v256w-kpi u{ display: block; text-decoration: none; font-size: .54rem; font-weight: 800; color: var(--v5-sub,#54657c); }
.v256w-kpi b{ display: block; margin-top: 2px; font-size: .92rem; font-weight: 900; letter-spacing: -.04em; color: var(--v5-ink,#0f172a); font-variant-numeric: tabular-nums; }
.v256w-kpi b small{ font-size: .56rem; font-weight: 800; color: var(--v5-sub,#54657c); margin-left: 1px; }

/* ── ⑥ 37곳 코호트 (v367) ─────────────────────────────────────────────
   예전: 조합설립 날짜 순으로 37칸을 8열에 흩뿌려 단계가 뒤섞여 보였고,
        같은 범례가 위·아래 두 번 나왔다.
   지금: ① 위에 비례 바 1개 ② 아래에 단계별 미니 그룹 4개(설립인가 → 착공)
        단계 안은 조합설립 날짜 순. 색은 iOS 시스템 톤의 얕은 그라데이션. */
.v367c-sub{ margin: 4px 0 0; font-size: .6rem; font-weight: 700; line-height: 1.55;
  color: var(--v5-sub,#54657c); letter-spacing: -.015em; word-break: keep-all; }
.v367c-sub b{ color: var(--v5-ink,#0f172a); font-weight: 900; }
.v367c-bar{ display: flex; gap: 3px; height: 8px; margin: 11px 0 0; }
.v367c-bar i{ display: block; min-width: 6px; height: 100%; border-radius: 4px;
  background-image: linear-gradient(180deg, var(--c1), var(--c2)); }
.v367c-g{ margin-top: 11px; }
.v367c-gh{ display: flex; align-items: center; gap: 6px; margin: 0 0 5px; min-height: 15px; }
.v367c-gh .dot{ width: 7px; height: 7px; border-radius: 50%; flex: 0 0 auto;
  background-image: linear-gradient(180deg, var(--c1), var(--c2)); }
.v367c-gh .nm{ font-size: .6rem; font-weight: 800; letter-spacing: -.02em; color: var(--v5-ink,#0f172a); white-space: nowrap; }
.v367c-gh .ct{ font-size: .52rem; font-weight: 800; letter-spacing: -.01em; color: var(--v5-sub,#54657c); font-variant-numeric: tabular-nums; white-space: nowrap; }
.v367c-gh .here{ display: inline-flex; align-items: center; height: 15px; padding: 0 6px; border-radius: 999px;
  font-size: .46rem; font-weight: 900; letter-spacing: -.01em; color: #0A6BCB;
  background: rgba(22,136,240,.1); border: 1px solid rgba(22,136,240,.22); white-space: nowrap; }
.v367c-grid{ display: grid; grid-template-columns: repeat(7, minmax(0,1fr)); gap: 4px; }
/* v399 · 22px는 손가락으로 누르기엔 너무 얇아 36px로 보강(3차 UI/UX 4번) */
.v367c-cell{ position: relative; height: 36px; border-radius: 9px; border: 0; padding: 0; cursor: pointer;
  font: inherit; font-size: .54rem; font-weight: 900; letter-spacing: -.02em; color: #fff;
  background-image: linear-gradient(180deg, var(--c1), var(--c2));
  box-shadow: inset 0 1px 0 rgba(255,255,255,.3), 0 1px 1.5px rgba(16,24,40,.1);
  -webkit-tap-highlight-color: transparent; overflow: visible;
  transition: transform .18s cubic-bezier(.22,1,.36,1), box-shadow .18s ease; }
.v367c-cell:active{ transform: scale(.93); }
.v367c-cell.is-ours{ box-shadow: 0 0 0 1.5px var(--v5-bg,#fff), 0 0 0 3.5px var(--v5-ink,#0f172a), inset 0 1px 0 rgba(255,255,255,.3); z-index: 2; }
.v367c-cell.is-on{ box-shadow: 0 0 0 1.5px var(--v5-bg,#fff), 0 0 0 3px var(--v5-brand,#1688F0), inset 0 1px 0 rgba(255,255,255,.3); z-index: 3; }
.v367c-cell.is-ours.is-on{ box-shadow: 0 0 0 1.5px var(--v5-bg,#fff), 0 0 0 3.5px var(--v5-ink,#0f172a), 0 0 0 6px rgba(22,136,240,.32); }
.v367c-key{ display: flex; align-items: center; gap: 12px; margin-top: 11px; font-size: .52rem; font-weight: 800;
  letter-spacing: -.01em; color: var(--v5-sub,#54657c); }
.v367c-key span{ display: inline-flex; align-items: center; gap: 6px; }
.v367c-key u{ display: inline-block; width: 11px; height: 9px; border-radius: 3px; background: var(--v5-soft,#eef3fa); text-decoration: none; }
.v367c-key u.k-ours{ box-shadow: 0 0 0 1.5px var(--v5-ink,#0f172a); }
.v367c-key u.k-on{ box-shadow: 0 0 0 1.5px var(--v5-brand,#1688F0); }
.v256c-pick .v367c-tag{ display: inline-flex; align-items: center; height: 15px; padding: 0 6px; margin-left: 5px;
  border-radius: 999px; font-size: .46rem; font-weight: 900; letter-spacing: -.01em; font-style: normal; }
.v256c-pick .v367c-tag.ahead{ color: #0A6BCB; background: rgba(22,136,240,.1); border: 1px solid rgba(22,136,240,.2); }
.v256c-pick .v367c-tag.behind{ color: #8A6612; background: rgba(240,180,41,.16); border: 1px solid rgba(240,180,41,.28); }
.v256c-pick .v367c-tag.same{ color: #1B7A48; background: rgba(56,199,118,.14); border: 1px solid rgba(56,199,118,.26); }
/* 단계 색 — iOS 시스템 톤(라이트: 조금 깊게 · 다크: 조금 밝게) */
.v367c-bar i.s0, .v367c-gh .dot.s0, .v367c-cell.s0{ --c1: #F0B02C; --c2: #DE9A18; }
.v367c-bar i.s1, .v367c-gh .dot.s1, .v367c-cell.s1{ --c1: #8280EC; --c2: #6A66DC; }
.v367c-bar i.s2, .v367c-gh .dot.s2, .v367c-cell.s2{ --c1: #4C9BF5; --c2: #2084E6; }
.v367c-bar i.s3, .v367c-gh .dot.s3, .v367c-cell.s3{ --c1: #45C983; --c2: #2AAE68; }
html[data-theme="dark"] .v367c-bar i.s0, html[data-theme="dark"] .v367c-gh .dot.s0, html[data-theme="dark"] .v367c-cell.s0{ --c1: #E0A63F; --c2: #C68A26; }
html[data-theme="dark"] .v367c-bar i.s1, html[data-theme="dark"] .v367c-gh .dot.s1, html[data-theme="dark"] .v367c-cell.s1{ --c1: #918DF0; --c2: #7A76E2; }
html[data-theme="dark"] .v367c-bar i.s2, html[data-theme="dark"] .v367c-gh .dot.s2, html[data-theme="dark"] .v367c-cell.s2{ --c1: #5AA6F7; --c2: #358FE8; }
html[data-theme="dark"] .v367c-bar i.s3, html[data-theme="dark"] .v367c-gh .dot.s3, html[data-theme="dark"] .v367c-cell.s3{ --c1: #4FD08D; --c2: #33B772; }
html[data-theme="dark"] .v367c-cell{ box-shadow: inset 0 1px 0 rgba(255,255,255,.14), 0 1px 1.5px rgba(0,0,0,.35); }
.v256c-pick{ margin-top: 10px; padding: 9px 10px; border-radius: 12px; background: var(--v5-soft,#f6f9fd); border: 1px solid var(--v5-line, rgba(15,23,42,.1));
  font-size: .62rem; font-weight: 700; line-height: 1.5; color: var(--v5-sub,#54657c); min-height: 40px; word-break: keep-all; }
.v256c-pick b{ color: var(--v5-ink,#0f172a); font-weight: 900; }
.v256c-pick em{ font-style: normal; color: var(--v5-brand,#1688F0); font-weight: 900; }
.v256c-cmp{ margin-top: 10px; display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
.v256c-cmp div{ border: 1px solid var(--v5-line, rgba(15,23,42,.1)); border-radius: 13px; padding: 8px 10px; background: var(--v5-soft,#f6f9fd); }
.v256c-cmp u{ display: block; text-decoration: none; font-size: .54rem; font-weight: 800; color: var(--v5-sub,#54657c); }
.v256c-cmp b{ display: block; margin-top: 2px; font-size: 1rem; font-weight: 900; letter-spacing: -.045em; color: var(--v5-ink,#0f172a); font-variant-numeric: tabular-nums; }
.v256c-cmp b small{ font-size: .56rem; font-weight: 800; color: var(--v5-sub,#54657c); margin-left: 1px; }
.v256c-cmp .wide{ grid-column: 1 / -1; }
.v256c-cmp .wide b{ font-size: .8rem; letter-spacing: -.03em; }

/* ── ⑤ 7×5 소득 격자 ────────────────────────────────────────────────── */
.v256m{ margin-top: 11px; }
.v256m-head, .v256m-row{ display: grid; grid-template-columns: 40px repeat(5, minmax(0,1fr)); gap: 4px; align-items: center; }
.v256m-head{ margin-bottom: 4px; }
.v256m-head span{ text-align: center; font-size: .5rem; font-weight: 900; color: var(--v5-sub,#54657c); font-variant-numeric: tabular-nums; letter-spacing: -.03em; }
.v256m-head span:first-child{ text-align: left; }
.v256m-row{ margin-top: 4px; }
.v256m-t{ font-size: .6rem; font-weight: 900; color: var(--v5-ink,#0f172a); letter-spacing: -.04em; font-variant-numeric: tabular-nums; white-space: nowrap; }
.v256m-cell{ height: 30px; border-radius: 8px; border: 1px solid transparent; padding: 0; cursor: pointer; font: inherit;
  font-size: .5rem; font-weight: 900; letter-spacing: -.02em; color: #fff; display: flex; align-items: center; justify-content: center;
  -webkit-tap-highlight-color: transparent; transition: transform .18s cubic-bezier(.22,1,.36,1); }
.v256m-cell:active{ transform: scale(.93); }
.v256m-cell.is-on{ border-color: var(--v5-ink,#0f172a); box-shadow: 0 0 0 2px rgba(15,23,42,.14); }
/* v539 · 상태 칸 35개 AA(4.5:1) — 흰 글씨 기준: 가능 5.41 · 빡빡 5.46 · 불가 5.73 (다크 5.43 · 6.37 · 5.39) */
.v256m-cell.ok{ background: #147A3C; }
.v256m-cell.tight{ background: #9A5A10; }
.v256m-cell.no{ background: #C9D6E4; color: #3F4E63; }
html[data-theme="dark"] .v256m-cell.ok{ background: #0E7A3B; }
html[data-theme="dark"] .v256m-cell.tight{ background: #8A5210; }
html[data-theme="dark"] .v256m-cell.no{ background: #3A4553; color: #B7C2CE; }
.v256m-legend{ display: flex; flex-wrap: wrap; gap: 4px 9px; margin-top: 9px; font-size: .55rem; font-weight: 800; color: var(--v5-sub,#54657c); }
.v256m-legend span{ display: inline-flex; align-items: center; gap: 4px; }
.v256m-legend i{ width: 9px; height: 9px; border-radius: 3px; display: inline-block; }
.v256m-panel{ margin-top: 10px; padding: 10px; border-radius: 13px; border: 1px solid rgba(22,136,240,.2); background: rgba(22,136,240,.06); }
html[data-theme="dark"] .v256m-panel{ background: rgba(95,176,255,.08); border-color: rgba(95,176,255,.22); }
.v256m-panel h4{ margin: 0 0 6px; font-size: .66rem; font-weight: 900; letter-spacing: -.03em; color: var(--v5-ink,#0f172a); display: flex; align-items: center; gap: 5px; }
.v256m-panel h4 em{ font-style: normal; font-size: .55rem; font-weight: 900; color: #147A3C; }
.v256m-panel h4 em.tight{ color: #9A5A10; }
.v256m-panel h4 em.no{ color: #4E5D70; }
.v256m-line{ display: flex; justify-content: space-between; gap: 8px; padding: 3px 0; font-size: .6rem; font-weight: 700; color: var(--v5-sub,#54657c); }
.v256m-line b{ font-weight: 900; color: var(--v5-ink,#0f172a); font-variant-numeric: tabular-nums; text-align: right; }
.v256m-note{ margin: 8px 0 0; font-size: .56rem; font-weight: 700; line-height: 1.5; color: var(--v5-sub,#54657c); word-break: keep-all; }
.v256m-note b{ color: var(--v5-ink,#0f172a); font-weight: 900; }

@media (max-width: 359px){
  /* 아주 좁은 화면(320)은 도넛을 위로 올려 세 줄 이름이 잘리지 않게 한다 */
  .v256w{ flex-direction: column; align-items: stretch; gap: 12px; }
  .v256w-donut{ align-self: center; width: 112px; height: 112px; }
  .v256w-donut svg{ width: 112px; height: 112px; }
  .v367c-grid{ grid-template-columns: repeat(6, minmax(0,1fr)); gap: 3px; }
  .v367c-cell{ height: 36px; }
  .v256m-head, .v256m-row{ grid-template-columns: 34px repeat(5, minmax(0,1fr)); gap: 3px; }
  .v256m-cell{ height: 27px; font-size: .46rem; }
}
@media (prefers-reduced-motion: reduce){
  .v256w-donut .arc, .v367c-cell, .v256m-cell{ transition: none !important; }
}
`;

  function injectCss() {
    var el = $('sg5V256InfoCss');
    if (!el) { el = mk('style'); el.id = 'sg5V256InfoCss'; (D.head || D.documentElement).appendChild(el); }
    if (el.getAttribute('data-v') !== 'v256') { el.textContent = CSS; el.setAttribute('data-v', 'v256'); }
  }

  function place(sec, anchor, before) {
    if (!sec) return;
    /* before: 같은 부모에 있으면 그 앞으로 (예: #design 바로 뒤 = #sg5LandMix 앞) */
    if (before && before.parentNode && anchor && anchor.parentNode === before.parentNode) {
      if (sec.nextElementSibling !== before || sec.parentNode !== before.parentNode) {
        before.parentNode.insertBefore(sec, before);
      }
      return;
    }
    if (anchor && anchor.parentNode) {
      if (sec.previousElementSibling !== anchor || sec.parentNode !== anchor.parentNode) {
        anchor.parentNode.insertBefore(sec, anchor.nextSibling);
      }
      return;
    }
    /* 앵커가 아직 없으면(늦게 그려지는 섹션) 하위 패널이 아니라 탭 패널 맨 끝에 */
    var pane = $('pane-biz') || $('pane-home');
    if (pane && sec.parentNode !== pane) pane.appendChild(sec);
  }

  function newSection(id, label, title, desc, kickerIco) {
    var sec = mk('section', 'section v256 v185');
    sec.id = id;
    sec.setAttribute('data-group', 'status');
    sec.setAttribute('data-sg5-numskip', '1');
    sec.setAttribute('aria-labelledby', id + 'T');
    sec.style.scrollMarginTop = '104px';
    sec.innerHTML = '<span class="section-kicker">' + ico(kickerIco || 'i-buildings', 14) + esc(label) + '</span>'
      + '<h2 id="' + id + 'T">' + title + '</h2>'
      + '<p class="section-desc">' + desc + '</p>';
    return sec;
  }

  function addLink(sectionId, text, icon) {
    var sec = $(sectionId);
    if (!sec || sec.querySelector('[data-v256-go]')) return;
    var btn = mk('button', 'v256-link');
    btn.type = 'button';
    btn.setAttribute('data-v256-go', '1');
    btn.innerHTML = ico(icon || 'i-chart', 12) + esc(text) + '<span aria-hidden="true">›</span>';
    (function () {
      var self = btn;
      self.addEventListener('click', function () {
        haptic();
        var target = self.getAttribute('data-v256-to');
        jump(target);
      });
    })();
    var foot = sec.querySelector('.sg5c-foot');
    if (foot && foot.parentNode) foot.parentNode.insertBefore(btn, foot.nextSibling);
    else sec.appendChild(btn);
    return btn;
  }
  function linkTo(sectionId, text, target, icon) {
    var b = addLink(sectionId, text, icon);
    if (b) b.setAttribute('data-v256-to', target);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑦ 3,802세대의 주인 — #sg5WhoOwns
     ─ 조합원분 2,301 = data/busan_zone_detail.json member (2026-09-30)
       임대 386      = 금정구 고시 제2024-113호(2024-07-29) · 사이트 표기
       일반분양 1,115 = 3,802 − 2,301 − 386 (계산값 · 가정)
     ═══════════════════════════════════════════════════════════════════════ */
  var OWN = {
    total: 3802,
    member: 2301,
    rent: 386,
    areaGosi: '194,548.10'
  };
  OWN.sale = OWN.total - OWN.member - OWN.rent;      /* 1,115 */
  var OWN_PARTS = [
    { k: '조합원분', v: OWN.member, c: '#1688F0', note: '내가 받는 집' },
    { k: '일반분양', v: OWN.sale, c: '#E8912B', note: '파는 집' },
    { k: '임대', v: OWN.rent, c: '#7B6BD6', note: '빌려주는 집' }
  ];

  function pctOf(v) { return v / OWN.total * 100; }

  function donutSvg() {
    var R = 52, C = 2 * Math.PI * R, acc = 0;
    var h = '<svg viewBox="0 0 126 126" role="img" aria-label="3,802세대 가운데 조합원분 2,301세대, 일반분양 1,115세대, 임대 386세대입니다.">';
    h += '<circle cx="63" cy="63" r="' + R + '" stroke="rgba(120,120,128,.14)"></circle>';
    OWN_PARTS.forEach(function (p, i) {
      var len = C * p.v / OWN.total;
      var gap = 2.2;
      h += '<circle class="arc" cx="63" cy="63" r="' + R + '" stroke="' + p.c + '"'
        + ' stroke-dasharray="' + Math.max(0.1, len - gap).toFixed(2) + ' ' + (C - Math.max(0.1, len - gap)).toFixed(2) + '"'
        + ' stroke-dashoffset="' + (-acc).toFixed(2) + '"'
        + ' data-i="' + i + '"></circle>';
      acc += len;
    });
    h += '</svg>';
    return h;
  }

  function buildOwns() {
    var sec = $('sg5WhoOwns');
    if (!sec) {
      sec = newSection('sg5WhoOwns', '사업 현황 · 소유',
        '3,802세대의 주인 — 조합원 <b>2,301</b> · 일반분양 <b>1,115</b> · 임대 <b>386</b>',
        '완성되는 3,802세대가 <b>누구 집</b>인지 한 장으로 봅니다. 조합원분은 공개자료, 임대는 고시, 일반분양은 둘을 뺀 <b>계산값</b>입니다.',
        'i-home');
      sec.innerHTML += '<div class="sg5c-card v256-card">'
        + '<div class="sg5c-eb">사업 · 소유 구분</div>'
        + '<h3>' + ico('i-home', 15) + '누구 집인가</h3>'
        + '<p class="sg5c-lead">조합원 몫이 <b>60.5%</b> — 나머지 1,501세대는 일반분양·임대입니다.</p>'
        + '<div class="v256w">'
        + '  <div class="v256w-donut">' + donutSvg()
        + '    <div class="v256w-mid"><b>3,802</b><span>세대</span></div>'
        + '  </div>'
        + '  <div class="v256w-rows">'
        + OWN_PARTS.map(function (p) {
          return '<div class="v256w-row"><i style="background:' + p.c + '"></i>'
            + '<span class="k"><b>' + esc(p.k) + (p.k === '일반분양' ? '<b class="v256-badge">가정</b>' : '') + '</b>'
            + '<small>' + esc(p.note) + ' · ' + pctOf(p.v).toFixed(1) + '%</small></span>'
            + '<span class="v">' + n0(p.v) + '<em>세대</em></span></div>';
        }).join('')
        + '  </div>'
        + '</div>'
        + '<div class="v256w-check">' + ico('i-check', 12)
        + '<span>고시 원문 대조 — <b>분양 3,416</b> + <b>임대 386</b> = <b>3,802</b>. 위 1,115는 3,416 가운데 조합원 2,301을 뺀 값입니다.</span></div>'
        + '<div class="v256w-kpi">'
        + '  <div><u>구역면적 (고시)</u><b>' + OWN.areaGosi + '<small>㎡</small></b></div>'
        + '  <div><u>세대당 땅 (계산)</u><b>' + (194548.10 / 3802).toFixed(1) + '<small>㎡</small></b></div>'
        + '</div>'
        + '<p class="sg5c-foot"><i class="sg5c-date">' + ico('i-calendar', 9) + '기준일 2026-09-30</i>'
        + '조합원 <b>2,301세대</b>는 <b>부산 정비구역 상세자료</b>, 임대 <b>386세대</b>와 구역면적 <b>194,548.10㎡</b>는 <b>금정구 고시 제2024-113호</b>(2024-07-29 사업시행계획인가)입니다. '
        + '일반분양 <b>1,115세대는 계산값(가정)</b>이며 <b>관리처분계획(안)</b>으로 확정됩니다. '
        + '같은 구역면적이 자료마다 달라(정비구역 상세자료 193,895㎡ · 재개발닷컴 190,390㎡) 이 카드는 <b>고시 값</b>을 씁니다.</p>'
        + '</div>';
    }
    place(sec, $('design'), $('sg5LandMix'));
    linkTo('sg5V230Info', '누구 집인지 보기', 'sg5WhoOwns', 'i-home');
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑥ 2022년에 함께 출발한 37곳 — #sg5Cohort
     ─ data/busan_zone_detail.json 378곳에서 '조합설립' 단계 날짜가 2022년인 곳
     ═══════════════════════════════════════════════════════════════════════ */
  /* v362 — 자료 표기 '조합설립' · '조합설립인가' 를 한 단계로 묶었다.
     v367 — 색은 CSS(.v367c-cell.s0~s3)로 옮기고, 그리는 순서를 단계 순으로 바꿨다. */
  var STAGE_ORDER = ['조합설립인가', '건축심의', '사업시행인가', '착공'];
  var STAGE_ALIAS = { '조합설립': '조합설립인가', '조합설립인가': '조합설립인가' };
  function stageOf(z) { return STAGE_ALIAS[z[2]] || z[2]; }
  var COHORT = [
    ['대연동', '2022-01-19', '사업시행인가'],
    ['수안동반도보라맨션', '2022-01-25', '사업시행인가'],
    ['괴정2', '2022-02-08', '조합설립'],
    ['태원아파트일원', '2022-02-14', '건축심의'],
    ['서금사재정비촉진A구역', '2022-02-25', '사업시행인가'],
    ['도시아파트', '2022-02-28', '조합설립인가'],
    ['주례동 54-9번지 일원', '2022-03-07', '건축심의'],
    ['온천동 공작아파트 일원', '2022-03-25', '사업시행인가'],
    ['신양아파트', '2022-03-28', '건축심의'],
    ['문화아파트', '2022-04-15', '조합설립인가'],
    ['명장삼보맨션', '2022-04-27', '조합설립인가'],
    ['동광세화맨션', '2022-05-10', '건축심의'],
    ['부곡동 841-40', '2022-05-13', '조합설립인가'],
    ['초량3', '2022-05-23', '착공'],
    ['당리1', '2022-05-24', '건축심의'],
    ['초량1구역', '2022-06-07', '건축심의'],
    ['서금사재정비촉진5구역', '2022-06-08', '사업시행인가'],
    ['덕천동 365-26번지 일원', '2022-06-09', '사업시행인가'],
    ['연산동 1291번지 일원', '2022-06-20', '건축심의'],
    ['대호세화아파트', '2022-06-24', '조합설립인가'],
    ['구서3', '2022-06-28', '사업시행인가'],
    ['대연역', '2022-07-07', '사업시행인가'],
    ['엄궁3', '2022-07-08', '착공'],
    ['문현대성', '2022-07-11', '건축심의'],
    ['감천2', '2022-07-15', '사업시행인가'],
    ['금보빌라타운', '2022-07-20', '조합설립인가'],
    ['괴정7', '2022-07-29', '조합설립'],
    ['일동대영아파트', '2022-08-12', '건축심의'],
    ['안락동 144', '2022-09-15', '건축심의'],
    ['여고북로123번길 46-3', '2022-10-05', '건축심의'],
    ['구서5', '2022-10-13', '사업시행인가'],
    ['부곡3', '2022-10-14', '건축심의'],
    ['청룡1', '2022-11-17', '사업시행인가'],
    ['연산2', '2022-12-05', '조합설립인가'],
    ['낙민1', '2022-12-14', '사업시행인가'],
    ['서금사재정비촉진6구역', '2022-12-28', '사업시행인가'],
    ['구서4', '2022-12-30', '사업시행인가']
  ];
  var OURS_NAME = '서금사재정비촉진5구역';
  var COH = { oursMonths: 25.7, medMonths: 30.1, n: 67, slowerPct: 62.7 };

  function cohortCount() {
    var c = {};
    STAGE_ORDER.forEach(function (k) { c[k] = 0; });
    COHORT.forEach(function (z) { var k = stageOf(z); c[k] = (c[k] || 0) + 1; });
    return c;
  }

  /* v367 — 표시 순서: 단계(설립인가 → 착공) 먼저, 같은 단계 안은 조합설립 날짜 순.
     데이터 배열(COHORT)은 그대로 두고 그릴 때만 정렬한다. */
  var OURS_STAGE = '사업시행인가';
  function cohortGroups() {
    var g = STAGE_ORDER.map(function (k) { return { k: k, items: [] }; });
    COHORT.map(function (z, i) { return { z: z, i: i }; })
      .sort(function (a, b) {
        var sa = STAGE_ORDER.indexOf(stageOf(a.z)), sb = STAGE_ORDER.indexOf(stageOf(b.z));
        if (sa !== sb) return sa - sb;
        return a.z[1] < b.z[1] ? -1 : (a.z[1] > b.z[1] ? 1 : 0);
      })
      .forEach(function (o) { g[STAGE_ORDER.indexOf(stageOf(o.z))].items.push(o); });
    return g;
  }
  var COH_PICK_IDLE = '단계 순서대로 놓았습니다. 칸을 누르면 구역 이름·설립일·지금 단계가 보이고, <b>우리 칸</b>은 진한 테두리입니다.';

  function buildCohort() {
    var sec = $('sg5Cohort');
    var cnt = cohortCount();
    var groups = cohortGroups();
    if (!sec) {
      sec = newSection('sg5Cohort', '사업 현황 · 동기',
        '2022년에 함께 출발한 37곳 — 우리는 지금 <b>14곳</b>과 같은 단계',
        '같은 해(2022) 조합설립인가를 받은 부산 <b>37곳</b>을 <b>지금 단계 순서</b>(조합설립인가 → 건축심의 → 사업시행인가 → 착공)로 묶어 놓았습니다. <b>우리 칸은 진한 테두리</b>, 누른 칸은 <b>파란 테두리</b>입니다.',
        'i-clock');
    } else if (!sec.querySelector('.v367c-grid')) {
      /* 예전 판(날짜 순 8열 · 범례 중복) 카드가 남아 있으면 지우고 다시 그린다 */
      var old = sec.querySelector('.v256-card');
      if (old && old.parentNode) old.parentNode.removeChild(old);
    }
    if (!sec.querySelector('.v367c-grid')) {
      sec.innerHTML += '<div class="sg5c-card v256-card">'
        + '<div class="sg5c-eb">사업 · 코호트</div>'
        + '<h3>' + ico('i-clock', 15) + '같은 해 출발한 37곳의 지금</h3>'
        + '<p class="v367c-sub">2022년 <b>조합설립(변경인가 포함)</b> 기준 동기 <b>37곳</b>입니다. 우리 구역은 변경인가 <b>2022-06-08</b>(최초 2018-06-25)로 이 동기에 들어갑니다.</p>'
        + '<div class="v367c-bar" aria-hidden="true">'
        + STAGE_ORDER.map(function (k, j) {
          return '<i class="s' + j + '" style="flex:' + cnt[k] + '"></i>';
        }).join('')
        + '</div>'
        + '<div id="v256cStrip" role="group" aria-label="2022년 조합설립인가 37곳의 지금 단계 — 단계 순서">'
        + groups.map(function (g, j) {
          var here = g.k === OURS_STAGE;
          return '<div class="v367c-g">'
            + '<div class="v367c-gh"><i class="dot s' + j + '"></i>'
            + '<b class="nm">' + esc(g.k) + '</b>'
            + '<span class="ct">' + g.items.length + '곳</span>'
            + (here ? '<span class="here">우리 여기</span>' : '') + '</div>'
            + '<div class="v367c-grid">'
            + g.items.map(function (o) {
              var z = o.z, ours = z[0] === OURS_NAME;
              return '<button type="button" class="v367c-cell s' + j + (ours ? ' is-ours' : '') + '"'
                + ' data-v256c="' + o.i + '" data-stage="' + esc(g.k) + '" aria-pressed="false"'
                + ' aria-label="' + esc(z[0] + ' · 조합설립 ' + z[1] + ' · 지금 ' + g.k + (ours ? ' · 우리 구역' : '')) + '">'
                + (ours ? '우리' : '') + '</button>';
            }).join('')
            + '</div>'
            + '</div>';
        }).join('')
        + '</div>'
        + '<div class="v367c-key"><span><u class="k-ours"></u>우리 구역</span><span><u class="k-on"></u>누른 칸</span></div>'
        + '<div class="v256c-pick" id="v256cPick" aria-live="polite">' + COH_PICK_IDLE + '</div>'
        + '<div class="v256c-cmp">'
        + '  <div><u>우리 구간</u><b>' + COH.oursMonths.toFixed(1) + '<small>개월</small></b></div>'
        + '  <div><u>기간 계산 ' + COH.n + '곳 중앙값</u><b>' + COH.medMonths.toFixed(1) + '<small>개월</small></b></div>'
        + '  <div class="wide"><u>우리보다 오래 걸린 곳</u><b>' + COH.slowerPct.toFixed(1) + '% · 빠른 곳 ' + (100 - COH.slowerPct).toFixed(1) + '%</b></div>'
        + '</div>'
        + '<p class="sg5c-foot"><i class="sg5c-date">' + ico('i-calendar', 9) + '부산 정비사업 공개자료 · 2026-09-30</i>'
        + '37곳은 <b>부산 정비구역 385곳 가운데 상세자료가 있는 378곳</b>에서 조합설립 단계 날짜가 2022년인 곳을 그대로 옮긴 것이고, 자료 표기 <b>조합설립·조합설립인가</b>는 4단계 가운데 한 칸으로 묶었습니다. '
        + '기간은 두 단계 날짜가 모두 있는 <b>' + COH.n + '곳</b>으로 계산했습니다.</p>'
        + '</div>';
    }
    place(sec, $('sg5DelayMap'));
    (function () {
      var strip = $('v256cStrip');
      if (strip && !strip.__v367b) {
        strip.__v367b = 1;
        strip.addEventListener('click', function (e) {
          var b = e.target.closest ? e.target.closest('[data-v256c]') : null;
          if (!b) return;
          haptic();
          var i = Number(b.getAttribute('data-v256c'));
          var z = COHORT[i];
          if (!z) return;
          var all = strip.querySelectorAll('.v367c-cell');
          var wasOn = b.classList.contains('is-on');
          for (var k = 0; k < all.length; k++) {
            var on = !wasOn && all[k] === b;
            all[k].classList.toggle('is-on', on);
            all[k].setAttribute('aria-pressed', on ? 'true' : 'false');
          }
          var box = $('v256cPick');
          if (!box) return;
          if (wasOn) { box.innerHTML = COH_PICK_IDLE; return; }
          var st = stageOf(z);
          var si = STAGE_ORDER.indexOf(st), oi = STAGE_ORDER.indexOf(OURS_STAGE);
          var tag = si === oi
            ? '<em class="v367c-tag same">우리와 같은 단계</em>'
            : (si > oi ? '<em class="v367c-tag ahead">우리보다 앞선 단계</em>'
                       : '<em class="v367c-tag behind">우리보다 뒤처진 단계</em>');
          box.innerHTML = '<b>' + esc(z[0]) + '</b>' + (z[0] === OURS_NAME ? ' <em>우리 구역</em>' : '') + tag
            + '<br>조합설립 <b>' + esc(z[1]) + '</b> · 지금 <em>' + esc(st) + '</em>';
        });
      }
    })();
    linkTo('delay', '같이 출발한 구역 보기', 'sg5Cohort', 'i-clock');
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑤ 내 소득으로 어느 평형까지 — #sg5IncomeMatrix
     ─ 84타입 6억 2,778만 원(사이트 계산기 기준) × 전용면적 비례
       LTV 70% · 금리 4.5% · 30년 · 기존 대출 0 · DSR 40% (전부 가정)
     ═══════════════════════════════════════════════════════════════════════ */
  var INC = {
    base: { area: 84, price: 627780000 },
    ltv: 0.7, rate: 0.045, years: 30, dsr: 0.4,
    types: [59, 84, 95, 99, 103, 116, 127],
    typeLab: { 59: '59', 84: '84', 95: '95T', 99: '99', 103: '103T', 116: '116', 127: '127' },
    incomes: [300, 400, 500, 600, 800],   /* 만원 */
    asof: '2026-12-09'
  };

  function priceOf(area) {
    return Math.round(INC.base.price * area / INC.base.area / 10000) * 10000; /* 10만 원 단위 */
  }
  function monthly(loan) {
    var r = INC.rate / 12, n = INC.years * 12;
    return loan * r / (1 - Math.pow(1 + r, -n));   /* 원 */
  }
  function cellOf(area, incomeMan) {
    var price = priceOf(area);
    var loan = price * INC.ltv;
    var pay = monthly(loan);
    var needMan = pay / INC.dsr / 10000;
    var ratio = incomeMan / needMan;
    var st = ratio >= 1.2 ? 'ok' : (ratio >= 1 ? 'tight' : 'no');
    return { price: price, loan: loan, pay: pay, need: needMan, ratio: ratio, st: st, income: incomeMan };
  }
  var ST_LAB = { ok: '가능', tight: '빡빡', no: '불가' };

  function buildMatrix() {
    var sec = $('sg5IncomeMatrix');
    if (!sec) {
      sec = newSection('sg5IncomeMatrix', '내 돈 계산 · 소득',
        '내 소득으로 어느 평형까지 — <b>7평형 × 5소득</b>',
        '월 소득과 평형을 한 장에 놓고 <b>가능 · 빡빡 · 불가</b>를 색으로 표시합니다. 칸을 누르면 그 계산 근거가 아래에 열립니다.',
        'i-scale');
      var head = '<div class="v256m-head"><span>평형</span>'
        + INC.incomes.map(function (v) { return '<span>' + v + '만</span>'; }).join('') + '</div>';
      var rows = INC.types.map(function (a) {
        return '<div class="v256m-row"><span class="v256m-t">' + INC.typeLab[a] + '</span>'
          + INC.incomes.map(function (inc) {
            var c = cellOf(a, inc);
            return '<button type="button" class="v256m-cell ' + c.st + '" data-v256m="' + a + ':' + inc + '"'
              + ' aria-label="' + INC.typeLab[a] + '타입 · 월 ' + inc + '만 원 → ' + ST_LAB[c.st] + '">'
              + ST_LAB[c.st] + '</button>';
          }).join('')
          + '</div>';
      }).join('');

      sec.innerHTML += '<div class="sg5c-card v256-card">'
        + '<div class="sg5c-eb">내 돈 · 소득 × 평형</div>'
        + '<h3>' + ico('i-scale', 15) + '어디까지 가능한가<b class="v256-badge is-calc">계산값</b></h3>'
        + '<p class="sg5c-lead">월 <b>500만 원</b>이면 59타입, <b>800만 원</b>이면 99타입까지 가능합니다.</p>'
        + '<div class="v256m">' + head + rows + '</div>'
        + '<div class="v256m-legend">'
        + '<span><i style="background:#147A3C"></i>가능 — 필요 소득의 1.2배 이상</span>'
        + '<span><i style="background:#9A5A10"></i>빡빡 — 1.0~1.2배</span>'
        + '<span><i style="background:#C9D6E4"></i>불가 — 1.0배 미만</span>'
        + '</div>'
        + '<div class="v256m-panel" id="v256mPanel" aria-live="polite">'
        + '  <h4>칸을 눌러 보세요 <em style="color:#8B95A1">예: 84 · 600만</em></h4>'
        + '</div>'
        + '<p class="v256m-note"><b>계산값 · ' + INC.asof + ' 가정</b> — 84타입 <b>6억 2,778만 원</b>(사이트 분담금 계산기 기준)을 전용면적으로 비례 추정하고, '
        + 'LTV 70% · 금리 연 4.5% · 30년 원리금균등 · 기존 대출 0 · DSR 40%로 월 상환액과 필요 소득을 계산했습니다. '
        + '<b>금리·LTV는 개인 조건에 따라 달라집니다.</b> 실제 한도는 은행 심사와 조합 통지서를 따릅니다.</p>'
        + '</div>';
    }
    place(sec, $('loanDsrCalc'));
    (function () {
      var grid = sec.querySelector('.v256m');
      if (grid && !grid.__v256b) {
        grid.__v256b = 1;
        grid.addEventListener('click', function (e) {
          var b = e.target.closest ? e.target.closest('[data-v256m]') : null;
          if (!b) return;
          haptic();
          var kv = b.getAttribute('data-v256m').split(':');
          var area = Number(kv[0]), inc = Number(kv[1]);
          var c = cellOf(area, inc);
          var all = sec.querySelectorAll('.v256m-cell');
          for (var i = 0; i < all.length; i++) all[i].classList.toggle('is-on', all[i] === b);
          var p = $('v256mPanel');
          if (!p) return;
          p.innerHTML = '<h4>' + INC.typeLab[area] + '타입 · 월 ' + inc + '만 원 <em class="' + c.st + '">' + ST_LAB[c.st] + '</em></h4>'
            + '<div class="v256m-line"><span>추정 분양가</span><b>' + man(c.price / 10000) + ' 원</b></div>'
            + '<div class="v256m-line"><span>대출 70% · 30년 4.5%</span><b>' + man(c.loan / 10000) + ' 원 · 월 ' + Math.round(c.pay / 10000) + '만</b></div>'
            + '<div class="v256m-line"><span>필요 월소득 (DSR 40%)</span><b>' + Math.round(c.need) + '만 원</b></div>'
            + '<div class="v256m-line"><span>내 소득 ÷ 필요 소득</span><b>' + c.ratio.toFixed(2) + '배</b></div>'
            + '<p class="v256m-note">전용면적 비례 추정 · ' + INC.asof + ' 가정. 금리·LTV는 개인 조건에 따라 달라집니다.</p>';
        });
      }
    })();
    linkTo('typeCompare', '내 소득으로 보기', 'sg5IncomeMatrix', 'i-scale');
  }

  /* ═══════════════════════════════════════════════════════════════════════
     시작 — 섹션은 늦게 만들어지는 앵커(#design·#sg5DelayMap·#loanDsrCalc)를
     기다리므로 몇 차례 다시 시도한다.
     ═══════════════════════════════════════════════════════════════════════ */
  function boot() {
    injectCss();
    safe('owns', buildOwns);
    safe('cohort', buildCohort);
    safe('matrix', buildMatrix);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  [700, 1600, 3000, 5200, 8000].forEach(function (ms) { setTimeout(function () { safe('late', boot); }, ms); });
})();
