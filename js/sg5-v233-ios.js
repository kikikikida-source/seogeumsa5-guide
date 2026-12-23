/* ═══════════════════════════════════════════════════════════════════════════
   v233 · iOS 인포그래픽 전수 개편 (Apple Health / Fitness / Wallet / Stocks / Maps)
   ───────────────────────────────────────────────────────────────────────────
   ① 부산 정비구역 378곳 포지션   → Apple Health 범위 게이지 (13px 캡슐 트랙·글로우 링 도트·글래스 필)
   ② 내 분담금 워터폴            → Apple Fitness/Wallet 슬림 바 (8px·계단식 흐름·점선 커넥터·인셋 요약)
   ③ 공사비 민감도 게이지        → iOS 슬라이더 + 변화 커브·눈금 틱 + 따라오는 실시간 미터
   DSR 자가진단                → Apple Wallet/신용점수 반원 아크 + 40% 기준선 틱 + 한도 여력
   8단계 사업 진행             → Apple 주문/배송 추적형 펄스 타임라인 + 완료 체크
   실거래·시세 차트            → Apple Stocks 베지어 곡선 + 영역 그라데이션 + 드래그 크로스헤어/글래스 툴팁
   도보·경사 고도 그래프       → Apple Fitness 고도 차트 (등고선 영역 + 터치 지점 거리·고도 툴팁)
   MY BOX                     → Apple Fitness 8분할 링 게이지 (4/8)
   분양 캘린더                → iPhone 저장공간식 한 줄 컬러 스택 바
   총회·모의투표              → 스프링 비율 바 + 1위 블루 글로우
   카톡 공유                  → 인포그래픽 ①②③ 모두 같은 Apple 위젯 카드 톤(1080px)

   · 기존 기능·데이터는 지우지 않는다. 값은 화면의 원본 DOM/저장값에서 읽어 다시 그린다.
   · 숫자 카운트업은 쓰지 않는다(v204 끔). 그래픽 모션만 iOS 스프링으로.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v233) return;
  window.__sg5v233 = 1;

  var V = 'v234';
  var REDUCED = false;
  try { REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  /* ── 도구 ─────────────────────────────────────────────────────────── */
  function $(id) { return document.getElementById(id); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function num(v, d) { v = parseFloat(v); return isFinite(v) ? v : d; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function ico(id, px) {
    var sz = px || 16;
    return '<svg class="ic" aria-hidden="true" focusable="false" style="width:' + sz + 'px;height:' + sz + 'px"><use href="#' + id + '"></use></svg>';
  }
  function n0(n) { return Math.round(Number(n) || 0).toLocaleString(); }
  function eok(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    var e = Math.floor(n / 100000000), m = Math.round((n % 100000000) / 10000);
    if (e && m) return e + '억 ' + m.toLocaleString() + '만';
    if (e) return e + '억';
    return m.toLocaleString() + '만';
  }
  function won(n) { return eok(n) + '원'; }
  function haptic() { try { if (navigator.vibrate) navigator.vibrate(6); } catch (e) {} }

  /* ── 자료 ─────────────────────────────────────────────────────────── */
  var TYPES = [
    { k: '59', py: 25, price: '450000000' },
    { k: '84', py: 34, price: '627780000' },
    { k: '99', py: 40, price: '740000000' },
    { k: '116', py: 47, price: '860000000' },
    { k: '127', py: 51, price: '940000000' },
    { k: '95T', py: 38, price: '780000000' },
    { k: '103T', py: 42, price: '840000000' }
  ];
  function typeOf(price) {
    var p = String(price || '');
    for (var i = 0; i < TYPES.length; i++) if (TYPES[i].price === p) return TYPES[i];
    return TYPES[1];
  }
  function myBox() {
    try {
      var d = JSON.parse(localStorage.getItem('sg5_my_home_v1') || 'null');
      if (d && Number(d.right) > 0) return { right: Number(d.right), type: typeOf(d.price), real: true };
    } catch (e) {}
    try {
      var w = JSON.parse(localStorage.getItem('sg5_wish_v1') || 'null');
      if (w && Number(w.right) > 0) return { right: Number(w.right), type: TYPES[1], real: true };
    } catch (e) {}
    return { right: 200000000, type: TYPES[1], real: false };
  }
  function water() {
    var b = myBox();
    var price = Number(b.type.price);
    var add = Math.max(0, price - b.right);
    var loan = Math.round(add * 0.7);
    var interest = Math.round(loan * 0.045 * 2);
    return { right: b.right, price: price, add: add, loan: loan, interest: interest, total: add + interest, has: b.real, type: b.type };
  }
  var COST_PER_PY = 7500000;   /* 평당 750만 원 (2025.02 통지) */

  /* ═══════════════════════════════════════════════════════════════════
     1) 스타일
     ═══════════════════════════════════════════════════════════════════ */
  var CSS = `
/* ── 공통 토큰 ─────────────────────────────────────────────────────── */
html {
  --xios-ink: #1c1c1e; --xios-sub: #8a8a8e; --xios-ter: #c7c7cc;
  --xios-line: rgba(60,60,67,.08); --xios-track: rgba(120,120,128,.14);
  --xios-card: #ffffff; --xios-bg: #f2f2f7; --xios-accent: #0a84ff;
  --xios-soft: rgba(120,120,128,.09); --xios-glass: rgba(255,255,255,.78);
  --xios-glass-line: rgba(60,60,67,.10); --xios-glow: rgba(10,132,255,.45);
  --xios-teal: #30b0c7; --xios-orange: #ff9500; --xios-green: #34c759; --xios-pink: #ff375f;
}
html[data-theme="dark"] {
  --xios-ink: #f2f2f7; --xios-sub: #9a9aa1; --xios-ter: #63636a;
  --xios-line: rgba(255,255,255,.09); --xios-track: rgba(120,120,128,.26);
  --xios-card: #1c1c1e; --xios-bg: #000000; --xios-accent: #0a84ff;
  --xios-soft: rgba(120,120,128,.18); --xios-glass: rgba(58,58,62,.72);
  --xios-glass-line: rgba(255,255,255,.14); --xios-glow: rgba(10,132,255,.55);
}

/* ══════════════ ① ② ③ 카드 (Apple Health / Wallet) ══════════════ */
#infoGraphic .ig-card {
  --ig-ink: #1c1c1e; --ig-sub: #8a8a8e; --ig-ter: #c7c7cc;
  --ig-line: rgba(60,60,67,.08); --ig-track: rgba(120,120,128,.14);
  --ig-accent: #0a84ff; --ig-fill-a: rgba(100,210,255,.55); --ig-fill-b: rgba(10,132,255,.92);
  --ig-glass: rgba(255,255,255,.78); --ig-glass-line: rgba(60,60,67,.10);
  --ig-soft: rgba(120,120,128,.09);
  position: relative; margin: 0 0 14px; padding: 17px 16px 15px;
  border-radius: 24px; background: #fff; border: 1px solid var(--ig-line);
  box-shadow: 0 1px 1px rgba(15,42,74,.04), 0 10px 30px -22px rgba(15,42,74,.35);
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Pretendard Variable", Pretendard,
    "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
  color: var(--ig-ink); font-variant-numeric: tabular-nums;
  -webkit-font-feature-settings: "tnum" 1; font-feature-settings: "tnum" 1;
  overflow: hidden;
}
html[data-theme="dark"] #infoGraphic .ig-card {
  --ig-ink: #f2f2f7; --ig-sub: #9a9aa1; --ig-ter: #63636a;
  --ig-line: rgba(255,255,255,.09); --ig-track: rgba(120,120,128,.26);
  --ig-fill-a: rgba(100,210,255,.38); --ig-fill-b: rgba(10,132,255,.88);
  --ig-glass: rgba(58,58,62,.72); --ig-glass-line: rgba(255,255,255,.14);
  --ig-soft: rgba(120,120,128,.18);
  background: #1c1c1e; border-color: rgba(255,255,255,.13);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.045), 0 16px 38px -28px rgba(0,0,0,.9);
}
#infoGraphic .ig-head { display: flex; align-items: flex-start; gap: 11px; margin: 0 0 13px; }
#infoGraphic .ig-ic {
  flex: 0 0 auto; width: 34px; height: 34px; border-radius: 11px;
  display: inline-flex; align-items: center; justify-content: center;
  background: linear-gradient(160deg, rgba(10,132,255,.16), rgba(100,210,255,.10));
  color: var(--ig-accent); box-shadow: inset 0 0 0 1px rgba(10,132,255,.10);
}
#infoGraphic .ig-ic .ic { width: 17px; height: 17px; }
#infoGraphic .ig-headtx { min-width: 0; flex: 1 1 auto; padding-top: 1px; }
#infoGraphic .ig-eyebrow {
  margin: 0 0 2px; font-size: .66rem; font-weight: 700; letter-spacing: .02em;
  color: var(--ig-accent); line-height: 1.2;
}
#infoGraphic .ig-title {
  margin: 0; font-size: 1.02rem; font-weight: 700; letter-spacing: -.022em; line-height: 1.25; color: var(--ig-ink);
}
#infoGraphic .ig-dek {
  margin: 3px 0 0; font-size: .73rem; font-weight: 500; letter-spacing: -.01em; color: var(--ig-sub); line-height: 1.35;
}

/* ① 범위 게이지 */
#infoGraphic .ig-gauges { display: flex; flex-direction: column; gap: 17px; }
#infoGraphic .ig-g { position: relative; }
#infoGraphic .ig-g-top { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; margin: 0 0 1px; }
#infoGraphic .ig-k { font-size: .68rem; font-weight: 600; letter-spacing: .005em; color: var(--ig-sub); white-space: nowrap; }
#infoGraphic .ig-v { font-size: .79rem; font-weight: 700; letter-spacing: -.015em; color: var(--ig-ink); text-align: right; line-height: 1.25; }
#infoGraphic .ig-v em { font-style: normal; font-weight: 600; color: var(--ig-sub); }
#infoGraphic .ig-stage { position: relative; padding: 30px 0 0; }
#infoGraphic .ig-track {
  position: relative; height: 13px; border-radius: 999px; background: var(--ig-track);
  box-shadow: inset 0 1px 1px rgba(60,60,67,.05);
}
#infoGraphic .ig-fill {
  position: absolute; left: 0; top: 0; bottom: 0; border-radius: 999px;
  width: calc(var(--w, 0) * 1%);
  background: linear-gradient(90deg, var(--ig-fill-a), var(--ig-fill-b));
  transform-origin: left center; will-change: transform;
}
#infoGraphic .ig-dot {
  position: absolute; top: 50%; left: calc(var(--pp, 0) * 1%);
  width: 15px; height: 15px; margin: 0; border-radius: 999px; transform: translate(-50%, -50%);
  background: #fff;
  box-shadow: 0 0 0 3.5px rgba(10,132,255,.92), 0 0 0 4px rgba(255,255,255,.55), 0 2px 9px 1px rgba(10,132,255,.5);
}
html[data-theme="dark"] #infoGraphic .ig-dot {
  background: #fff;
  box-shadow: 0 0 0 3.5px rgba(10,132,255,.95), 0 0 0 4px rgba(28,28,30,.8), 0 2px 12px 2px rgba(10,132,255,.55);
}
#infoGraphic .ig-pill {
  position: absolute; top: 0; left: calc(var(--pl, 0) * 1%); transform: translateY(0);
  display: inline-flex; align-items: center; justify-content: center;
  height: 22px; padding: 0 9px; border-radius: 999px;
  font-size: .68rem; font-weight: 700; letter-spacing: -.01em; color: var(--ig-ink); white-space: nowrap;
  background: var(--ig-glass); border: 1px solid var(--ig-glass-line);
  -webkit-backdrop-filter: saturate(180%) blur(14px); backdrop-filter: saturate(180%) blur(14px);
  box-shadow: 0 1px 2px rgba(15,42,74,.06), 0 4px 14px -8px rgba(15,42,74,.35);
}
#infoGraphic .ig-pill b { color: var(--ig-accent); font-weight: 800; margin-left: 3px; }
#infoGraphic .ig-axis {
  display: flex; justify-content: space-between; gap: 8px; margin-top: 7px;
  font-size: .64rem; font-weight: 500; letter-spacing: .005em; color: var(--ig-sub);
}
#infoGraphic .ig-src { margin: 14px 0 0; font-size: .66rem; line-height: 1.55; color: var(--ig-sub); font-weight: 500; }
#infoGraphic .ig-src b { color: var(--ig-ink); font-weight: 700; }
#infoGraphic .ig-act { margin-top: 13px; }
#infoGraphic .ig-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  height: 38px; padding: 0 14px; border: 0; border-radius: 12px;
  background: rgba(10,132,255,.10); color: var(--ig-accent);
  font-family: inherit; font-size: .76rem; font-weight: 700; letter-spacing: -.01em;
  cursor: pointer; -webkit-tap-highlight-color: transparent;
  transition: transform .18s cubic-bezier(.2,.9,.3,1), background .18s ease;
}
#infoGraphic .ig-btn .ic { width: 13px; height: 13px; }
#infoGraphic .ig-btn:active { transform: scale(.97); background: rgba(10,132,255,.17); }
html[data-theme="dark"] #infoGraphic .ig-btn { background: rgba(10,132,255,.18); }

/* ② 워터폴 */
#infoGraphic .ig-wf { display: flex; flex-direction: column; gap: 12px; margin: 2px 0 0; }
#infoGraphic .ig-wr { position: relative; }
#infoGraphic .ig-wr-top { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; margin: 0 0 7px; }
#infoGraphic .ig-wr-top .ig-k { font-size: .71rem; color: var(--ig-sub); min-width: 0; }
#infoGraphic .ig-wr-top .ig-k i { font-style: normal; font-size: .62rem; color: var(--ig-sub); opacity: .78; margin-left: 5px; font-weight: 600; }
#infoGraphic .ig-wr-top .ig-v { font-size: .84rem; font-weight: 700; letter-spacing: -.02em; white-space: nowrap; }
#infoGraphic .ig-wbar {
  position: relative; height: 8px; border-radius: 999px; background: var(--ig-track);
  box-shadow: inset 0 1px 1px rgba(60,60,67,.05); overflow: hidden;
}
#infoGraphic .ig-wbar > i {
  position: absolute; top: 0; bottom: 0; border-radius: 999px;
  left: calc(var(--off, 0) * 1%); width: calc(var(--w, 0) * 1%); min-width: 15px;
  transform-origin: left center; will-change: transform;
  background: linear-gradient(90deg, rgba(10,132,255,.55), rgba(10,132,255,.95));
}
#infoGraphic .ig-wr.price .ig-wbar > i { background: linear-gradient(90deg, rgba(90,200,250,.75), rgba(10,132,255,.95)); }
#infoGraphic .ig-wr.right .ig-wbar > i { background: linear-gradient(90deg, rgba(48,176,199,.55), rgba(48,176,199,.95)); }
#infoGraphic .ig-wr.add .ig-wbar > i { background: linear-gradient(90deg, rgba(255,179,64,.65), rgba(255,149,0,.95)); }
#infoGraphic .ig-wr.interest .ig-wbar > i { background: linear-gradient(90deg, rgba(142,142,147,.6), rgba(142,142,147,.95)); }
#infoGraphic .ig-wr.flow .ig-wbar::before {
  content: ""; position: absolute; bottom: calc(100% + 2px); left: calc(var(--off, 0) * 1%);
  width: 1px; height: 13px;
  background: repeating-linear-gradient(to bottom, rgba(120,120,128,.55) 0 3px, transparent 3px 6px);
}
html[data-theme="dark"] #infoGraphic .ig-wr.flow .ig-wbar::before {
  background: repeating-linear-gradient(to bottom, rgba(180,180,190,.45) 0 2.5px, transparent 2.5px 5.5px);
}
#infoGraphic .ig-wr.total {
  margin-top: 2px; padding: 12px 12px 13px; border-radius: 15px;
  background: rgba(10,132,255,.07); border: 1px solid rgba(10,132,255,.10);
}
html[data-theme="dark"] #infoGraphic .ig-wr.total { background: rgba(10,132,255,.13); border-color: rgba(10,132,255,.18); }
#infoGraphic .ig-wr.total .ig-wr-top { margin-bottom: 9px; }
#infoGraphic .ig-wr.total .ig-v { font-size: 1.02rem; font-weight: 800; color: var(--ig-accent); letter-spacing: -.03em; }
#infoGraphic .ig-wr.total .ig-k { color: var(--ig-ink); font-weight: 700; font-size: .76rem; }
#infoGraphic .ig-wr.total .ig-wbar { background: rgba(10,132,255,.16); }
#infoGraphic .ig-wr.total .ig-wbar > i { background: linear-gradient(90deg, rgba(100,210,255,.8), rgba(10,132,255,.95)); }
#infoGraphic .ig-notes {
  margin: 13px 0 0; padding: 10px 12px; border-radius: 15px; background: var(--ig-soft);
  display: flex; flex-direction: column; gap: 5px;
}
#infoGraphic .ig-notes span { display: flex; gap: 6px; font-size: .65rem; line-height: 1.45; color: var(--ig-sub); font-weight: 500; }
#infoGraphic .ig-notes span::before {
  content: ""; flex: 0 0 auto; width: 4px; height: 4px; margin-top: 6px; border-radius: 999px; background: var(--ig-ter);
}
#infoGraphic .ig-notes b { color: var(--ig-ink); font-weight: 700; }

/* ③ 공사비 민감도 */
#infoGraphic .ig-gauge { display: flex; flex-direction: column; gap: 6px; }
#infoGraphic .ig-gv-lb { margin: 4px 0 0; font-size: .66rem; font-weight: 700; color: var(--ig-sub); letter-spacing: .01em; }
#infoGraphic .ig-gv { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
#infoGraphic .ig-gv b { font-size: 1.32rem; font-weight: 800; letter-spacing: -.035em; color: var(--ig-ink); }
#infoGraphic .ig-gv b.on { color: #9A5A10; }
html[data-theme="dark"] #infoGraphic .ig-gv b.on { color: var(--ios-orange, #ff9500); }
#infoGraphic .ig-gv span { font-size: .68rem; font-weight: 700; color: var(--ig-sub); }
#infoGraphic .ig-range-wrap { position: relative; padding: 4px 0 2px; }
#infoGraphic .ig-card .v185-range {
  -webkit-appearance: none; appearance: none; width: 100%; height: 30px; background: transparent; margin: 0; display: block;
}
#infoGraphic .ig-card .v185-range::-webkit-slider-runnable-track {
  height: 8px; border-radius: 999px;
  background: linear-gradient(90deg, #5ac8fa 0%, #0a84ff var(--p, 0%), rgba(120,120,128,.18) var(--p, 0%));
}
#infoGraphic .ig-card .v185-range::-webkit-slider-thumb {
  -webkit-appearance: none; width: 26px; height: 26px; margin-top: -9px; border-radius: 999px;
  background: #fff; border: 0;
  box-shadow: 0 0 0 1px rgba(0,0,0,.05), 0 2px 6px rgba(15,42,74,.28), 0 6px 16px -6px rgba(10,132,255,.5);
}
#infoGraphic .ig-card .v185-range::-moz-range-track { height: 8px; border-radius: 999px; background: rgba(120,120,128,.18); }
#infoGraphic .ig-card .v185-range::-moz-range-progress { height: 8px; border-radius: 999px; background: linear-gradient(90deg,#5ac8fa,#0a84ff); }
#infoGraphic .ig-card .v185-range::-moz-range-thumb {
  width: 24px; height: 24px; border: 0; border-radius: 999px; background: #fff; box-shadow: 0 2px 6px rgba(15,42,74,.28);
}
#infoGraphic .ig-scale {
  display: flex; justify-content: space-between; font-size: .62rem; font-weight: 600; color: var(--ig-sub);
  margin: -2px 0 2px;
}
#infoGraphic .ig-curve { position: relative; margin: 26px 0 0; }
#infoGraphic .ig-curve svg { display: block; width: 100%; height: auto; overflow: visible; }
#infoGraphic .ig-curve-tip {
  position: absolute; top: 0; transform: translate(-50%, -100%);
  padding: 5px 9px; border-radius: 10px; white-space: nowrap;
  font-size: .64rem; font-weight: 700; color: var(--ig-ink);
  /* v500 — 반투명도 강화: 0.38 유리 + blur 4px 로 뒤 그래프 선·점선이 또렷이 비친다 */
  background: rgba(255,255,255,.38); border: 1px solid rgba(60,60,67,.16);
  -webkit-backdrop-filter: blur(4px) saturate(130%); backdrop-filter: blur(4px) saturate(130%);
  box-shadow: 0 6px 18px -10px rgba(15,42,74,.5);
  text-shadow: 0 1px 1px rgba(255,255,255,.6);
  pointer-events: none; transition: left .12s linear;
}
html[data-theme="dark"] #infoGraphic .ig-curve-tip { background: rgba(17,24,39,.46); border-color: rgba(255,255,255,.20); text-shadow: 0 1px 2px rgba(0,0,0,.45); }
#infoGraphic .ig-curve-tip b { color: #9A5A10; font-weight: 800; }
html[data-theme="dark"] #infoGraphic .ig-curve-tip b { color: var(--ios-orange, #ff9500); }
#infoGraphic .ig-ticks { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 8px 0 0; }
#infoGraphic .ig-tick { text-align: center; padding: 7px 4px 8px; border-radius: 12px; background: var(--ig-soft); }
#infoGraphic .ig-tick span { display: block; font-size: .6rem; font-weight: 600; color: var(--ig-sub); }
#infoGraphic .ig-tick b { display: block; margin-top: 2px; font-size: .76rem; font-weight: 800; letter-spacing: -.02em; color: var(--ig-ink); }
#infoGraphic .ig-tick.on { background: rgba(255,149,0,.12); box-shadow: inset 0 0 0 1px rgba(255,149,0,.18); }
#infoGraphic .ig-tick.on b { color: #9A5A10; }
html[data-theme="dark"] #infoGraphic .ig-tick.on b { color: var(--ios-orange, #ff9500); }
#infoGraphic .ig-kvs { margin: 12px 0 0; display: flex; flex-direction: column; }
#infoGraphic .ig-kv {
  display: flex; align-items: baseline; justify-content: space-between; gap: 8px;
  padding: 7px 0; border-top: 1px solid var(--ig-line); font-size: .71rem;
}
#infoGraphic .ig-kv:first-child { border-top: 0; }
#infoGraphic .ig-kv span { color: var(--ig-sub); font-weight: 600; }
#infoGraphic .ig-kv b { font-weight: 800; letter-spacing: -.02em; color: var(--ig-ink); }
#infoGraphic .ig-kv b.acc { color: #0B5FBD; }
html[data-theme="dark"] #infoGraphic .ig-kv b.acc { color: #64d2ff; }
#infoGraphic .ig-kv b.warn { color: #ff9500; }

/* 진입 애니메이션 */
#infoGraphic .ig-anim .ig-fill,
#infoGraphic .ig-anim .ig-wbar > i { transform: scaleX(0); }
#infoGraphic .ig-anim .ig-dot { opacity: 0; transform: translate(-50%,-50%) scale(.35); }
#infoGraphic .ig-anim .ig-pill { opacity: 0; transform: translateY(4px); }
#infoGraphic .ig-anim .ig-wbar::before { opacity: 0; }
#infoGraphic .ig-in .ig-fill,
#infoGraphic .ig-in .ig-wbar > i {
  transform: scaleX(1);
  transition: transform .92s cubic-bezier(.2,1.12,.32,1);
  transition-delay: var(--d, 0s);
}
#infoGraphic .ig-in .ig-dot {
  opacity: 1; transform: translate(-50%,-50%) scale(1);
  transition: opacity .34s ease-out, transform .62s cubic-bezier(.18,1.55,.4,1);
  transition-delay: calc(var(--d, 0s) + .32s);
}
#infoGraphic .ig-in .ig-pill {
  opacity: 1; transform: translateY(0);
  transition: opacity .4s ease-out, transform .62s cubic-bezier(.18,1.5,.4,1);
  transition-delay: calc(var(--d, 0s) + .40s);
}
#infoGraphic .ig-in .ig-wbar::before { opacity: 1; transition: opacity .4s ease-out calc(var(--d, 0s) + .3s); }
@media (prefers-reduced-motion: reduce) {
  #infoGraphic .ig-anim .ig-fill,
  #infoGraphic .ig-anim .ig-wbar > i { transform: none; }
  #infoGraphic .ig-anim .ig-dot { opacity: 1; transform: translate(-50%,-50%); }
  #infoGraphic .ig-anim .ig-pill { opacity: 1; transform: translateY(0); }
  #infoGraphic .ig-anim .ig-wbar::before { opacity: 1; }
}
/* 큰 글씨·좁은 화면 */
html[data-bighand="1"] #infoGraphic .ig-card { --ig-sub: #5a6675; --ig-line: rgba(15,23,42,.18); }
html[data-bighand="1"][data-theme="dark"] #infoGraphic .ig-card { --ig-sub: #c8d6e6; }
html[data-bighand="1"] #infoGraphic .ig-k,
html[data-bighand="1"] #infoGraphic .ig-axis { font-size: .74rem; }
html[data-bighand="1"] #infoGraphic .ig-title { font-size: 1.1rem; }
html[data-bighand="1"] #infoGraphic .ig-btn { height: 44px; font-size: .82rem; }
@media (max-width: 374px) {
  #infoGraphic .ig-card { padding: 16px 14px 14px; border-radius: 22px; }
  #infoGraphic .ig-v { font-size: .75rem; }
  #infoGraphic .ig-k { font-size: .65rem; }
  #infoGraphic .ig-pill { height: 21px; padding: 0 8px; font-size: .64rem; }
  #infoGraphic .ig-wr-top .ig-k i { display: none; }
  #infoGraphic .ig-wr-top .ig-k i.keep { display: inline; font-size: .58rem; margin-left: 4px; }
  #infoGraphic .ig-tick b { font-size: .7rem; }
}

/* ══════════════ DSR 반원 아크 (Apple Wallet / 신용점수) ══════════════ */
#loanDsrCalc .dsr-track, #loanDsrCalc .dsr-ticks { display: none !important; }
#loanDsrCalc .ig-dsr { position: relative; margin: 6px 0 2px; }
#loanDsrCalc .ig-dsr svg { display: block; width: 100%; height: auto; overflow: visible; }
#loanDsrCalc .ig-dsr-track { fill: none; stroke: var(--xios-track); stroke-width: 13; stroke-linecap: round; }
#loanDsrCalc .ig-dsr-fill {
  fill: none; stroke: url(#igDsrGrad); stroke-width: 13; stroke-linecap: round;
  transition: stroke-dasharray .75s cubic-bezier(.2,.9,.25,1);
  filter: drop-shadow(0 2px 8px rgba(10,132,255,.35));
}
#loanDsrCalc .ig-dsr-tick { stroke: var(--xios-sub); stroke-width: 1.6; opacity: .55; }
#loanDsrCalc .ig-dsr-tick.b40 { stroke: #ff9500; opacity: .95; stroke-width: 2; }
#loanDsrCalc .ig-dsr-lb { font-size: 9px; font-weight: 700; fill: var(--xios-sub); font-family: inherit; }
#loanDsrCalc .ig-dsr-lb.b40 { fill: #ff9500; }
#loanDsrCalc .ig-dsr-dot {
  fill: #fff; stroke: #0a84ff; stroke-width: 3.5;
  filter: drop-shadow(0 0 7px rgba(10,132,255,.6));
  transition: cx .75s cubic-bezier(.2,.9,.25,1), cy .75s cubic-bezier(.2,.9,.25,1);
}
#loanDsrCalc .ig-dsr-mid {
  position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center;
  justify-content: flex-end; padding-bottom: 6px; pointer-events: none;
}
#loanDsrCalc .ig-dsr-mid .ig-dsr-lb { font-size: .62rem; font-weight: 700; color: var(--xios-sub); letter-spacing: .01em; }
#loanDsrCalc .ig-dsr-mid .ig-dsr-badge { margin-top: 5px; display: block; font-style: normal; }
#loanDsrCalc .ig-dsr-mid .ig-dsr-badge .dsr-badge { font-size: .6rem; }
#loanDsrCalc .ig-dsr-mid b { font-size: 1.62rem; font-weight: 800; letter-spacing: -.04em; color: var(--xios-ink); line-height: 1.05; font-variant-numeric: tabular-nums; }
#loanDsrCalc .ig-dsr-mid b.neg { color: #ff3b30; }
#loanDsrCalc .ig-dsr-mid span { margin-top: 2px; font-size: .64rem; font-weight: 700; color: var(--xios-sub); }
#loanDsrCalc .ig-dsr-foot {
  display: flex; align-items: center; justify-content: center; gap: 6px; margin-top: 2px;
  font-size: .68rem; font-weight: 700; color: var(--xios-sub);
}
#loanDsrCalc .ig-dsr-foot b { color: #0B5FBD; font-weight: 800; }
html[data-theme="dark"] #loanDsrCalc .ig-dsr-foot b { color: #64D2FF; }
#loanDsrCalc .ig-dsr-foot b.neg { color: #ff3b30; }

/* ══════════════ 8단계 — Apple 주문/배송 추적 타임라인 ══════════════ */
:root[data-theme] #progress .stepper { padding: 10px 4px 4px !important; }
:root[data-theme] #progress .stepper-track { display: none !important; }
:root[data-theme] #progress .stepper-list {
  display: flex !important; flex-direction: column !important; gap: 0 !important;
  grid-template-columns: none !important; position: relative; padding: 2px 0 0 !important;
}
:root[data-theme] #progress .stepper-list > .step {
  position: relative; display: grid; grid-template-columns: 34px minmax(0,1fr) auto;
  align-items: center; column-gap: 12px; row-gap: 1px;
  width: auto !important; min-width: 0; padding: 9px 8px 9px 2px !important;
  text-align: left !important; border-radius: 14px; background: transparent !important;
  box-shadow: none !important; border: 0 !important;
}
:root[data-theme] #progress .step::after { content: none !important; }
/* 연결 바 */
:root[data-theme] #progress .stepper .step:not(:last-child)::before {
  content: "" !important; display: block !important; position: absolute; left: 18px; top: 38px; bottom: -6px; width: 2px;
  border-radius: 2px; background: var(--xios-track);
}
:root[data-theme] #progress .step.done:not(:last-child)::before { background: linear-gradient(180deg, #0a84ff, rgba(10,132,255,.55)); }
:root[data-theme] #progress .step-dot {
  grid-column: 1; grid-row: 1 / span 2; margin: 0 !important;
  width: 30px; height: 30px; border-radius: 999px !important;
  display: flex; align-items: center; justify-content: center;
  font-size: .74rem !important; font-weight: 800 !important;
  background: var(--xios-soft) !important; color: var(--xios-sub) !important;
  border: 2px solid transparent !important; box-shadow: none !important; animation: none !important;
  position: relative; z-index: 2;
}
:root[data-theme] #progress .step.done .step-dot {
  background: linear-gradient(150deg, #5ac8fa, #0a84ff) !important; color: #fff !important;
  border-color: transparent !important; box-shadow: 0 4px 12px -6px rgba(10,132,255,.75) !important;
}
:root[data-theme] #progress .step.done .step-dot::after {
  content: ""; width: 11px; height: 6px; margin-top: -2px;
  border-left: 2.2px solid #fff; border-bottom: 2.2px solid #fff;
  transform: rotate(-45deg); border-radius: 1px;
}
:root[data-theme] #progress .step.done .step-dot.is-check { font-size: 0 !important; }
:root[data-theme] #progress .step.current .step-dot {
  background: linear-gradient(150deg, #5ac8fa, #0a84ff) !important; color: #fff !important;
  box-shadow: 0 0 0 0 rgba(10,132,255,.55), 0 6px 16px -6px rgba(10,132,255,.8) !important;
  animation: igStepPulse 2.4s cubic-bezier(.4,0,.2,1) infinite !important;
}
:root[data-theme] #progress .step.current .step-dot::before {
  content: ""; position: absolute; inset: -7px; border-radius: 999px;
  border: 2px solid rgba(10,132,255,.42); animation: ihStepRing 2.4s cubic-bezier(.4,0,.2,1) infinite;
}
@keyframes igStepPulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(10,132,255,.5), 0 6px 16px -6px rgba(10,132,255,.8); }
  55% { box-shadow: 0 0 0 9px rgba(10,132,255,0), 0 6px 16px -6px rgba(10,132,255,.8); }
}
@keyframes ihStepRing {
  0% { opacity: .85; transform: scale(.82); }
  70% { opacity: 0; transform: scale(1.35); }
  100% { opacity: 0; transform: scale(1.35); }
}
@media (prefers-reduced-motion: reduce) {
  :root[data-theme] #progress .step.current .step-dot { animation: none !important; }
  :root[data-theme] #progress .step.current .step-dot::before { animation: none !important; opacity: .5; }
}
:root[data-theme] #progress .step-name {
  grid-column: 2; grid-row: 1; display: block; text-align: left;
  font-size: .84rem !important; font-weight: 800 !important; line-height: 1.3;
  color: var(--xios-sub) !important; letter-spacing: -.02em;
}
:root[data-theme] #progress .step.done .step-name { color: var(--xios-ink) !important; }
:root[data-theme] #progress .step.current .step-name { color: var(--xios-ink) !important; font-weight: 800 !important; }
:root[data-theme] #progress .step-sub {
  grid-column: 2; grid-row: 2; margin: 1px 0 0 !important; text-align: left;
  font-size: .68rem !important; line-height: 1.35; color: var(--xios-sub) !important;
  font-weight: 600 !important;
}
:root[data-theme] #progress .step.current .step-sub { color: #ff9500 !important; font-weight: 700 !important; }
:root[data-theme] #progress .step .step-badge {
  grid-column: 3; grid-row: 1 / span 2; align-self: center; justify-self: end;
  font-size: .6rem; font-weight: 800; letter-spacing: -.01em; white-space: nowrap;
  padding: 4px 8px; border-radius: 999px; color: var(--xios-sub); background: var(--xios-soft);
}
:root[data-theme] #progress .step.current .step-badge { color: #fff; background: #ff9500; }
:root[data-theme] #progress .step.done .step-badge { color: #0a84ff; background: rgba(10,132,255,.12); }
html[data-bighand="1"] :root[data-theme] #progress .step-name { font-size: .92rem !important; }
html[data-bighand="1"] :root[data-theme] #progress .step-sub { font-size: .76rem !important; }

/* ══════════════ 실거래·시세 차트 (Apple Stocks) ══════════════ */
.dl-chart-wrap .ig-trend, #aptMdlChart.ig-trend { position: relative; }
.ig-trend svg { display: block; width: 100%; height: auto; overflow: visible; touch-action: pan-y; }
.ig-trend .ig-grid { stroke: var(--xios-line); stroke-width: 1; stroke-dasharray: 2 4; }
.ig-trend .ig-gv { font-size: 9.5px; font-weight: 600; fill: var(--xios-sub); font-family: inherit; }
.ig-trend .ig-xlb { font-size: 10px; font-weight: 700; fill: var(--xios-ink); opacity: .68; font-family: inherit; letter-spacing: -.01em; }
.ig-trend .ig-line { fill: none; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.ig-trend .ig-line.sale { stroke: #34c759; }
.ig-trend .ig-line.jeonse { stroke: #0a84ff; }
.ig-trend .ig-line.wolse { stroke: #ff9500; }
.ig-trend .ig-dotpt { fill: #fff; stroke-width: 2; opacity: 0; transition: opacity .3s ease; }
.ig-trend .ig-dotpt.sale { stroke: #34c759; }
.ig-trend .ig-dotpt.jeonse { stroke: #0a84ff; }
.ig-trend .ig-dotpt.wolse { stroke: #ff9500; }
.ig-trend.ig-drawn .ig-dotpt { opacity: 1; }
.ig-trend .ig-cross { stroke: var(--xios-sub); stroke-width: 1; stroke-dasharray: 2 3; opacity: 0; transition: opacity .18s ease; }
.ig-trend .ig-cross.on { opacity: .8; }
.ig-trend .ig-hdot { fill: #fff; stroke-width: 2.6; opacity: 0; transition: opacity .18s ease; }
.ig-trend .ig-hdot.sale { stroke: #34c759; }
.ig-trend .ig-hdot.jeonse { stroke: #0a84ff; }
.ig-trend .ig-hdot.wolse { stroke: #ff9500; }
.ig-trend .ig-hdot.on { opacity: 1; }
.ig-trend .ig-tt {
  position: absolute; top: 2px; left: 0; transform: translateX(-50%);
  min-width: 116px; padding: 8px 11px 9px; border-radius: 14px;
  /* v500 — 반투명도 강화: 0.38 유리 + blur 4px 로 뒤 그래프 선·점선이 또렷이 비친다 */
  background: rgba(255,255,255,.38); border: 1px solid rgba(60,60,67,.16);
  -webkit-backdrop-filter: blur(4px) saturate(130%); backdrop-filter: blur(4px) saturate(130%);
  box-shadow: 0 10px 26px -14px rgba(15,42,74,.6);
  font-size: .66rem; font-weight: 600; line-height: 1.5; color: var(--xios-ink);
  text-shadow: 0 1px 1px rgba(255,255,255,.55);
  pointer-events: none; opacity: 0; transition: opacity .16s ease, left .1s linear; white-space: nowrap;
}
html[data-theme="dark"] .ig-trend .ig-tt { background: rgba(17,24,39,.46); border-color: rgba(255,255,255,.20); text-shadow: 0 1px 2px rgba(0,0,0,.45); }
.ig-trend .ig-tt.on { opacity: 1; }
.ig-trend .ig-tt b { display: block; font-size: .68rem; font-weight: 800; margin-bottom: 2px; letter-spacing: -.01em; }
.ig-trend .ig-tt i { font-style: normal; font-weight: 800; }
.ig-trend .ig-tt i.sale { color: #1f9d45; }
.ig-trend .ig-tt i.jeonse { color: #0A5FD0; }
.ig-trend .ig-tt i.wolse { color: #9A5A10; }
html[data-theme="dark"] .ig-trend .ig-tt i.sale { color: #4ade80; }
html[data-theme="dark"] .ig-trend .ig-tt i.jeonse { color: #60a5fa; }
html[data-theme="dark"] .ig-trend .ig-tt i.wolse { color: #fbbf24; }
.ig-trend .ig-tt em { font-style: normal; color: var(--xios-sub); }

/* ══════════════ 도보·경사 고도 (Apple Fitness) ══════════════ */
#walkCommute .wk-chart { position: relative; }
#walkCommute .wk-prof .ig-wk-band { opacity: 0; animation: igWkIn .7s cubic-bezier(.2,.9,.25,1) forwards; }
#walkCommute .wk-prof.is-on .ig-wk-band { opacity: 1; }
#walkCommute .wk-prof.is-on { pointer-events: auto; touch-action: pan-y; }
#walkCommute .wk-prof { cursor: pointer; }
@keyframes igWkIn { from { opacity: 0; transform: translateY(3px); } to { opacity: 1; transform: none; } }
#walkCommute .ig-wk-guide { stroke: var(--xios-sub); stroke-width: 5; stroke-dasharray: 1 30; stroke-linecap: round; opacity: 0; }
#walkCommute .ig-wk-guide.on { opacity: .35; }
#walkCommute .ig-wk-dot {
  fill: #fff; stroke: #0a84ff; stroke-width: 3; opacity: 0;
  filter: drop-shadow(0 0 6px rgba(10,132,255,.65));
}
#walkCommute .ig-wk-dot.on { opacity: 1; }
#walkCommute .ig-wk-tip {
  position: absolute; transform: translate(-50%, -100%);
  padding: 7px 10px 8px; border-radius: 13px; white-space: nowrap;
  /* v500 — 반투명도 강화: 0.38 유리 + blur 4px 로 뒤 그래프 선·점선이 또렷이 비친다 */
  background: rgba(255,255,255,.38); border: 1px solid rgba(60,60,67,.16);
  -webkit-backdrop-filter: blur(4px) saturate(130%); backdrop-filter: blur(4px) saturate(130%);
  box-shadow: 0 10px 24px -14px rgba(15,42,74,.6);
  font-size: .64rem; font-weight: 700; color: var(--xios-ink); line-height: 1.45;
  text-shadow: 0 1px 1px rgba(255,255,255,.55);
  pointer-events: none; opacity: 0; transition: opacity .16s ease, left .1s linear; z-index: 3;
}
html[data-theme="dark"] #walkCommute .ig-wk-tip { background: rgba(17,24,39,.46); border-color: rgba(255,255,255,.20); text-shadow: 0 1px 2px rgba(0,0,0,.45); }
#walkCommute .ig-wk-tip.on { opacity: 1; }
#walkCommute .ig-wk-tip.below { transform: translate(-50%, 0); }
#walkCommute .ig-wk-tip b { display: block; font-size: .66rem; font-weight: 800; color: #0a84ff; }
#walkCommute .ig-wk-tip em { font-style: normal; color: var(--xios-sub); font-weight: 600; }

/* ══════════════ MY BOX 링 (Apple Fitness) ══════════════ */
#rvMy .ig-ring-cell { display: flex; align-items: center; gap: 10px; }
#rvMy .ig-ring { flex: 0 0 auto; width: 46px; height: 46px; display: block; }
#rvMy .ig-ring-seg { fill: none; stroke: var(--xios-track); stroke-width: 4.4; stroke-linecap: round; }
#rvMy .ig-ring-seg.on { stroke: url(#igRingGrad); }
#rvMy .ig-ring-num { font-size: 11px; font-weight: 800; fill: var(--xios-ink); font-family: inherit; letter-spacing: -.04em; }
#rvMy .ig-ring-tx { min-width: 0; }
#rvMy .ig-ring-tx span { display: block; font-size: .62rem; font-weight: 700; color: var(--xios-sub); }
#rvMy .ig-ring-tx b { display: block; margin-top: 1px; font-size: .8rem; font-weight: 800; color: var(--xios-ink); letter-spacing: -.02em; }
#rvMy .ig-ring-tx em { display: block; margin-top: 1px; font-style: normal; font-size: .66rem; font-weight: 800; color: #0a84ff; }

/* ══════════════ 분양 캘린더 스택 바 (iPhone 저장공간) ══════════════ */
.sg5ps-sum .ig-stack { flex: 1 1 100%; width: 100%; margin: 2px 0 9px; }
.sg5ps-sum .ig-stack-bar {
  display: flex; gap: 3px; height: 14px; border-radius: 999px; overflow: hidden;
  background: var(--xios-track);
  box-shadow: inset 0 1px 1px rgba(60,60,67,.06);
}
.sg5ps-sum .ig-stack-bar i {
  display: flex; align-items: center; justify-content: center;
  height: 100%; margin: 0; border-radius: 999px; overflow: hidden; min-width: 0;
  font-size: .5rem; font-weight: 800; color: #fff; letter-spacing: -.02em;
  white-space: nowrap; font-variant-numeric: tabular-nums;
  transition: flex-basis .9s cubic-bezier(.2,1.05,.32,1);
}
/* v326 — 어느 막대도 직각으로 잘리거나 옆 막대 뒤로 파고들지 않게: 모든 구간 양쪽 끝 캡슐(999px) 통일 */
.sg5ps-sum .ig-stack-bar i:first-child,
.sg5ps-sum .ig-stack-bar i:last-child,
.sg5ps-sum .ig-stack-bar i:only-child { border-radius: 999px; }
.sg5ps-sum .ig-stack-bar i.live { background: linear-gradient(90deg,#ff6b6b,#ff375f); }
.sg5ps-sum .ig-stack-bar i.plan { background: linear-gradient(90deg,#ffb340,#ff9500); }
.sg5ps-sum .ig-stack-bar i.done { background: linear-gradient(90deg,#a1a1a6,#8e8e93); }
.sg5ps-sum .ig-stack-legend { display: flex; justify-content: space-between; gap: 8px; margin-top: 5px; font-size: .6rem; font-weight: 700; color: var(--xios-sub); }
.sg5ps-sum .ig-stack-legend em { font-style: normal; font-weight: 800; color: var(--xios-ink); }

/* ══════════════ 총회·모의투표 스프링 비율 바 ══════════════ */
#v4poll .v4-po-bar { transition: width .72s cubic-bezier(.18,1.28,.36,1), background .3s ease; }
#v4poll .v4-poll-opt { transition: transform .2s cubic-bezier(.2,.9,.3,1), border-color .25s ease, background .25s ease; }
#v4poll .v4-poll-opt:active { transform: scale(.985); }
#v4poll .v4-poll-opt.is-lead {
  border-color: rgba(10,132,255,.45) !important;
  box-shadow: 0 0 0 1px rgba(10,132,255,.16), 0 8px 22px -16px rgba(10,132,255,.9);
}
#v4poll .v4-poll-opt.is-lead .v4-po-bar { background: linear-gradient(90deg, rgba(10,132,255,.26), rgba(10,132,255,.42)); }
html[data-theme="dark"] #v4poll .v4-poll-opt.is-lead { border-color: rgba(10,132,255,.55) !important; }
#v4poll .v4-poll-opt.mine.is-lead .v4-po-bar { background: linear-gradient(90deg, rgba(10,132,255,.34), rgba(10,132,255,.5)); }
#v4pollBoard .sg5pb-vote button { transition: transform .18s cubic-bezier(.2,1.2,.3,1), background .2s ease, border-color .2s ease; }
#v4pollBoard .sg5pb-vote button:active { transform: scale(.96); }
#v4pollBoard .sg5pb-vote button.on { box-shadow: 0 6px 16px -12px rgba(10,132,255,.9); }
`;

  function injectCss() {
    var el = document.getElementById('igIosCss');
    if (!el) {
      el = document.createElement('style');
      el.id = 'igIosCss';
      (document.head || document.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== V) {
      el.textContent = CSS;
      el.setAttribute('data-v', V);
    }
  }

  /* ═══════════════════════════════════════════════════════════════════
     2) 인포그래픽 카드 ① — 378곳 포지션
     ═══════════════════════════════════════════════════════════════════ */
  var CARD1 = '#infoGraphic .ig-card[data-igcard="1"]';

  function readGauges(sec) {
    var out = [];
    var blocks = $$('.v185-ig-row > div', sec);
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      var t = b.querySelector('.v185-pos-t');
      var labelEl = t && t.querySelector('b');
      var valueEl = t && t.querySelector('span');
      var track = b.querySelector('.v185-track i');
      var ax = b.querySelector('.v185-pos-ax');
      if (!labelEl || !valueEl || !track) continue;
      var pct = num(String(track.getAttribute('style') || '').replace(/^.*left:\s*/, ''), 0);
      var axKids = ax ? ax.children : [];
      var badgeEl = b.querySelector('.v185-pos-v');
      out.push({
        label: labelEl.textContent.trim(),
        value: valueEl.textContent.trim(),
        badge: badgeEl ? badgeEl.textContent.trim() : '상위 ' + pct + '%',
        pct: Math.min(97, Math.max(3, pct)),
        left: axKids[0] ? axKids[0].textContent.trim() : '',
        right: axKids[axKids.length - 1] ? axKids[axKids.length - 1].textContent.trim() : ''
      });
    }
    return out;
  }

  function gaugeHTML(g, i) {
    var v = g.value, main = v, tail = '';
    var cut = v.indexOf(' · ');
    if (cut > 0) { main = v.slice(0, cut); tail = v.slice(cut + 1); }
    var pl = Math.min(88, Math.max(12, g.pct));
    var badge = String(g.badge || ('상위 ' + g.pct + '%'));
    var bm = badge.match(/^(.*?)([\d.]+%)$/);
    var pillHTML = bm ? esc(bm[1]) + '<b>' + esc(bm[2]) + '</b>' : esc(badge);
    return ''
      + '<div class="ig-g" role="img" aria-label="' + esc(g.label + ' ' + v + ' · ' + g.badge) + '" style="--pp:' + g.pct + ';--pl:' + pl + ';--d:' + (0.05 + i * 0.09).toFixed(2) + 's">'
      + '<div class="ig-g-top"><span class="ig-k">' + esc(g.label) + '</span>'
      + '<span class="ig-v">' + esc(main) + (tail ? ' <em>' + esc(tail) + '</em>' : '') + '</span></div>'
      + '<div class="ig-stage" data-pct="' + g.pct + '">'
      + '<span class="ig-pill">' + pillHTML + '</span>'
      + '<div class="ig-track"><i class="ig-fill" style="--w:' + g.pct + '"></i><span class="ig-dot"></span></div>'
      + '</div>'
      + '<div class="ig-axis"><span>' + esc(g.left) + '</span><span>' + esc(g.right) + '</span></div>'
      + '</div>';
  }

  var pillRO = null;
  function placePills(card) {
    var stages = $$('.ig-stage', card);
    if ('ResizeObserver' in window) {
      if (!pillRO) {
        pillRO = new ResizeObserver(function () {
          var cs = $$(CARD1);
          for (var n = 0; n < cs.length; n++) placePills(cs[n]);
        });
      }
      for (var s2 = 0; s2 < stages.length; s2++) {
        var pp = stages[s2].querySelector('.ig-pill');
        if (pp && !pp._igObs) { pp._igObs = 1; pillRO.observe(pp); }
      }
    }
    for (var i = 0; i < stages.length; i++) {
      var st = stages[i];
      var tr = st.querySelector('.ig-track'), pl = st.querySelector('.ig-pill');
      if (!tr || !pl) continue;
      var tw = tr.offsetWidth, pw = pl.offsetWidth;
      var pct = num(st.getAttribute('data-pct'), 0);
      if (!tw || !pw) continue;
      var left = Math.max(0, Math.min(tw - pw, (tw * pct / 100) - (pw / 2)));
      pl.style.left = Math.round(left) + 'px';
    }
  }

  function buildCard1(sec, old) {
    var gauges = readGauges(sec);
    if (!gauges.length) return null;
    var sub = old.querySelector('.v185-sub');
    var srcHTML = sub ? sub.innerHTML : '';
    var card = document.createElement('div');
    card.className = 'ig-card';
    card.setAttribute('data-igcard', '1');
    card.setAttribute('data-sg5-numskip', '1');
    card._igGauges = gauges;
    card.innerHTML = ''
      + '<div class="ig-head">'
      + '<span class="ig-ic" aria-hidden="true">' + ico('i-target', 17) + '</span>'
      + '<div class="ig-headtx">'
      + '<p class="ig-eyebrow">내 위치</p>'
      + '<h3 class="ig-title">부산 정비구역 378곳 포지션</h3>'
      + '</div></div>'
      + '<div class="ig-gauges">' + gauges.map(gaugeHTML).join('') + '</div>'
      + (srcHTML ? '<p class="ig-src">' + srcHTML + '</p>' : '')
      + '<div class="ig-act"><button type="button" class="ig-btn" data-ig="1">'
      + ico('i-share', 13) + '이미지로 저장 · 카톡</button></div>';
    old.parentNode.replaceChild(card, old);
    return card;
  }

  /* ═══════════════════════════════════════════════════════════════════
     3) 인포그래픽 카드 ② — 내 분담금 워터폴
     ═══════════════════════════════════════════════════════════════════ */
  function buildCard2(old) {
    var w = water();
    var base = Math.max(w.price + w.interest, 1);
    var offRight = Math.min(100, (w.right / base) * 100);
    var offPrice = Math.min(100, (w.price / base) * 100);
    var rows = [
      { c: 'price', k: '분양가', note: w.type.k + '타입 기준', v: w.price, off: 0, w: (w.price / base) * 100, d: 0.05 },
      { c: 'right', k: '권리가액', note: '차감 · 내 몫', v: w.right, off: 0, w: (w.right / base) * 100, d: 0.14 },
      { c: 'add flow', k: '추가분담금', note: '분양가 − 권리가액', v: w.add, off: offRight, w: (w.add / base) * 100, d: 0.23 },
      { c: 'interest flow', k: '이자 (추정)', note: '가산 · ' + ((w.interest / base) * 100).toFixed(1) + '%', v: w.interest, off: offPrice, w: (w.interest / base) * 100, d: 0.32, keep: true }
    ];
    var totalOff = offRight, totalW = ((w.add + w.interest) / base) * 100;

    var html = ''
      + '<div class="ig-head">'
      + '<span class="ig-ic" aria-hidden="true">' + ico('i-chart', 17) + '</span>'
      + '<div class="ig-headtx">'
      + '<p class="ig-eyebrow">내 돈 계산</p>'
      + '<h3 class="ig-title">내 분담금 워터폴</h3>'
      + '<p class="ig-dek">한눈에 보는 자금 흐름</p>'
      + '</div></div>'
      + '<div class="ig-wf">'
      + rows.map(function (r) {
        return '<div class="ig-wr ' + r.c + '" style="--d:' + r.d + 's">'
          + '<div class="ig-wr-top"><span class="ig-k">' + esc(r.k) + '<i' + (r.keep ? ' class="keep"' : '') + '>' + esc(r.note) + '</i></span>'
          + '<span class="ig-v">' + esc(eok(r.v)) + '</span></div>'
          + '<div class="ig-wbar" style="--off:' + r.off.toFixed(2) + ';--w:' + r.w.toFixed(2) + '">'
          + '<i></i></div></div>';
      }).join('')
      + '<div class="ig-wr total" style="--d:.41s">'
      + '<div class="ig-wr-top"><span class="ig-k">총 필요자금<i>추가분담금 + 이자</i></span>'
      + '<span class="ig-v">' + esc(eok(w.total)) + '</span></div>'
      + '<div class="ig-wbar" style="--off:' + totalOff.toFixed(2) + ';--w:' + totalW.toFixed(2) + '"><i></i></div>'
      + '</div>'
      + '</div>'
      + '<div class="ig-notes">'
      + '<span><bdi>' + (w.has ? '권리가액은 <b>MY BOX</b> 값' : '권리가액은 <b>MY BOX</b> 값이 없어 2억 원으로 계산') + '</bdi></span>'
      + '<span>이자는 <b>이주비 70% · 연 4.5% · 24개월</b> 가정</span>'
      + '</div>'
      + '<div class="ig-act"><button type="button" class="ig-btn" data-ig="2">'
      + ico('i-share', 13) + '이미지로 저장 · 카톡</button></div>';

    var card = document.createElement('div');
    card.className = 'ig-card';
    card.setAttribute('data-igcard', '2');
    card.setAttribute('data-sg5-numskip', '1');
    card.innerHTML = html;
    old.parentNode.replaceChild(card, old);
    return card;
  }

  /* ═══════════════════════════════════════════════════════════════════
     4) 인포그래픽 카드 ③ — 공사비 민감도 (슬라이더 + 커브 + 실시간 미터)
     ═══════════════════════════════════════════════════════════════════ */
  var card3 = null;

  function curveSvg(py, cur) {
    var W = 300, H = 74, padL = 4, padR = 4, padT = 12, padB = 8;
    var maxAdd = 150 * 10000 * py;         /* +150만 원/평 일 때 추가분담금 */
    function xOf(v) { return padL + (W - padL - padR) * (v / 150); }
    function yOf(a) { return padT + (H - padT - padB) * (1 - (a / Math.max(maxAdd, 1))); }
    var pts = [0, 50, 100, 150].map(function (v) { return [xOf(v), yOf(v * 10000 * py)]; });
    var line = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    var area = line + ' L' + xOf(150).toFixed(1) + ',' + (H - padB + 3) + ' L' + xOf(0).toFixed(1) + ',' + (H - padB + 3) + ' Z';
    var cx = xOf(cur), cy = yOf(cur * 10000 * py);
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="평당 공사비 인상에 따른 추가 분담금 변화">'
      + '<defs><linearGradient id="igSensG" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0%" stop-color="#ff9500" stop-opacity=".30"/>'
      + '<stop offset="100%" stop-color="#ff9500" stop-opacity=".02"/>'
      + '</linearGradient>'
      + '<linearGradient id="igSensL" x1="0" y1="0" x2="1" y2="0">'
      + '<stop offset="0%" stop-color="#5ac8fa"/><stop offset="100%" stop-color="#ff9500"/>'
      + '</linearGradient></defs>'
      + '<path d="' + area + '" fill="url(#igSensG)"/>'
      + '<path d="' + line + '" fill="none" stroke="url(#igSensL)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
    [0, 50, 100, 150].forEach(function (v) {
      var p = [xOf(v), yOf(v * 10000 * py)];
      s += '<line x1="' + p[0].toFixed(1) + '" y1="' + (H - padB) + '" x2="' + p[0].toFixed(1) + '" y2="' + (H - padB + 3) + '" stroke="currentColor" stroke-width="1" opacity=".25"/>';
    });
    s += '<line x1="' + cx.toFixed(1) + '" y1="' + padT + '" x2="' + cx.toFixed(1) + '" y2="' + (H - padB) + '" stroke="#ff9500" stroke-width="1" stroke-dasharray="2 3" opacity=".55"/>';
    s += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="5.4" fill="#fff" stroke="#ff9500" stroke-width="2.6" style="filter:drop-shadow(0 0 6px rgba(255,149,0,.75))"/>';
    s += '</svg>';
    return s;
  }

  function buildCard3(sec, old) {
    var range = old.querySelector('#v185GvRange');
    if (!range) return null;
    var perSpan = old.querySelector('.v185-gv span');         /* "평당 공사비 +N만 원" */
    var addEl = old.querySelector('#v185GvAdd');
    var totEl = old.querySelector('#v185GvTot');
    var intEl = old.querySelector('#v185GvInt');
    var pyEl = old.querySelector('#v185GvPy');
    var sub = old.querySelector('.v185-sub');

    var b = myBox();
    var py = b.type.py;

    var card = document.createElement('div');
    card.className = 'ig-card';
    card.setAttribute('data-igcard', '3');
    card.setAttribute('data-sg5-numskip', '1');
    card.innerHTML = ''
      + '<div class="ig-head">'
      + '<span class="ig-ic" aria-hidden="true">' + ico('i-calc', 17) + '</span>'
      + '<div class="ig-headtx">'
      + '<p class="ig-eyebrow">공사비 가정</p>'
      + '<h3 class="ig-title">내 분담금 민감도</h3>'
      + '<p class="ig-dek">평당 공사비가 오르면 내 몫은 얼마나 늘까</p>'
      + '</div></div>'
      + '<div class="ig-gauge">'
      + '<p class="ig-gv-lb">늘어나는 분담금</p>'
      + '<div class="ig-gv"><b id="igGvBig">+0만 원</b><span id="igGvPer">평당 공사비 +0만 원</span></div>'
      + '<div class="ig-range-wrap" id="igRangeWrap"></div>'
      + '<div class="ig-scale"><span>0</span><span>+50만</span><span>+100만</span><span>+150만</span></div>'
      + '<div class="ig-curve" id="igCurve"><div class="ig-curve-tip" id="igCurveTip"></div></div>'
      + '<div class="ig-ticks">'
      + '<div class="ig-tick" data-tick="50"><span>평당 +50만</span><b>+0</b></div>'
      + '<div class="ig-tick" data-tick="100"><span>평당 +100만</span><b>+0</b></div>'
      + '<div class="ig-tick" data-tick="150"><span>평당 +150만</span><b>+0</b></div>'
      + '</div>'
      + '<div class="ig-kvs">'
      + '<div class="ig-kv"><span>기준</span><b>평당 750만 원 (2025.02 통지)</b></div>'
      + '<div class="ig-kv"><span>내 평형</span><b id="igGvPy">' + esc(b.type.k + '타입 · ' + py + '평') + '</b></div>'
      + '<div class="ig-kv"><span>인상 후 추가 분담금</span><b class="acc" id="igGvTot"></b></div>'
      + '<div class="ig-kv"><span>이자 (추정)</span><b id="igGvInt"></b></div>'
      + '</div>'
      + '</div>'
      + (sub ? '<p class="ig-src">' + sub.innerHTML + '</p>' : '')
      + '<div class="ig-act"><button type="button" class="ig-btn" data-ig="3">'
      + ico('i-share', 13) + '이미지로 저장 · 카톡</button></div>';

    /* 원본 노드 이동 — v185 의 input 리스너·출력 노드가 그대로 살아 있다 */
    var wrap = card.querySelector('#igRangeWrap');
    if (wrap) wrap.appendChild(range);
    if (perSpan) {
      perSpan.id = 'v185GvPerWrap';
      var perSlot = card.querySelector('#igGvPer');
      if (perSlot && perSlot.parentNode) perSlot.parentNode.replaceChild(perSpan, perSlot);
    }
    if (addEl) {
      var bigSlot = card.querySelector('#igGvBig');
      if (bigSlot && bigSlot.parentNode) {
        addEl.classList.add('on');
        bigSlot.parentNode.replaceChild(addEl, bigSlot);
      }
    }
    if (totEl) { var s2 = card.querySelector('#igGvTot'); if (s2 && s2.parentNode) { totEl.classList.add('acc'); s2.parentNode.replaceChild(totEl, s2); } }
    if (intEl) { var s3 = card.querySelector('#igGvInt'); if (s3 && s3.parentNode) s3.parentNode.replaceChild(intEl, s3); }
    if (pyEl) { var s4 = card.querySelector('#igGvPy'); if (s4 && s4.parentNode) s4.parentNode.replaceChild(pyEl, s4); }
    var oldScale = old.querySelector('.v185-scale');
    if (oldScale) oldScale.remove();   /* 원래 눈금은 카드 쪽으로 옮겼다 */

    old.parentNode.replaceChild(card, old);

    /* 틱 금액 — 값은 화면과 같은 식(평형 평수 × 평당 인상액)으로 계산 */
    $$('.ig-tick', card).forEach(function (t) {
      var v = Number(t.getAttribute('data-tick')) || 0;
      var amt = v * 10000 * py;
      var bEl = t.querySelector('b');
      if (bEl) bEl.textContent = '+' + eok(amt);
    });

    var curve = card.querySelector('#igCurve');
    var tip = card.querySelector('#igCurveTip');

    function paint() {
      var v = Number(range.value) || 0;
      if (curve) curve.innerHTML = curveSvg(py, v) + '<div class="ig-curve-tip" id="igCurveTip"></div>';
      tip = card.querySelector('#igCurveTip');
      var amt = v * 10000 * py;
      if (tip) {
        var W = 300, padL = 4, padR = 4;
        var leftPct = (padL + (W - padL - padR) * (v / 150)) / W * 100;
        tip.innerHTML = '평당 +<b>' + v + '만</b> · ' + (amt ? '+' + eok(amt) : '변동 없음');
        var box = curve.getBoundingClientRect().width || 300;
        var tw = tip.getBoundingClientRect().width;
        if (!tw) tw = String(tip.textContent || '').length * 7.2 + 22;
        var half = tw / 2;
        var px = leftPct / 100 * box;
        tip.style.left = Math.max(half + 2, Math.min(box - half - 2, px)).toFixed(1) + 'px';
      }
      $$('.ig-tick', card).forEach(function (t) {
        var tv = Number(t.getAttribute('data-tick')) || 0;
        t.classList.toggle('on', v >= tv && v > 0);
      });
    }
    range.addEventListener('input', paint, { passive: true });
    card._igRepaint = paint;
    paint();
    setTimeout(paint, 260);
    card3 = card;
    return card;
  }

  function animate(card) {
    if (!card) return;
    card.classList.add('ig-anim');
    var fire = function () {
      if (card._igFired) return;
      card._igFired = true;
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          card.classList.add('ig-in');
          placePills(card);
          if (card._igRepaint) { try { card._igRepaint(); } catch (e) {} }
          setTimeout(function () { placePills(card); if (card._igRepaint) { try { card._igRepaint(); } catch (e) {} } }, 140);
        });
      });
    };
    if (!('IntersectionObserver' in window) || REDUCED) { fire(); return; }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting && !card._igFired) { fire(); io.disconnect(); }
      });
    }, { threshold: 0.18 });
    io.observe(card);
  }

  /* ═══════════════════════════════════════════════════════════════════
     5) 공유 카드 캔버스 (1080px · Apple 위젯 톤)
     ═══════════════════════════════════════════════════════════════════ */
  var FONT = '"Pretendard Variable",Pretendard,"Noto Sans KR",-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo",sans-serif';
  var C = {
    ink: '#1C1C1E', sub: '#8A8A8E', ter: '#C7C7CC', bg: '#F2F2F7', card: '#FFFFFF',
    line: 'rgba(60,60,67,.10)', track: 'rgba(120,120,128,.16)', blue: '#0A84FF', teal: '#30B0C7',
    orange: '#FF9500', gray: '#8E8E93'
  };

  function mk(W, H) {
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var x = c.getContext('2d');
    function f(size, weight) { return String(weight || 400) + ' ' + size + 'px ' + FONT; }
    function rr(px, py, pw, ph, r) {
      r = Math.min(r, pw / 2, ph / 2);
      x.beginPath();
      x.moveTo(px + r, py);
      x.arcTo(px + pw, py, px + pw, py + ph, r);
      x.arcTo(px + pw, py + ph, px, py + ph, r);
      x.arcTo(px, py + ph, px, py, r);
      x.arcTo(px, py, px + pw, py, r);
      x.closePath();
    }
    function tx(t, px, py, size, weight, color, align) {
      x.font = f(size, weight);
      x.fillStyle = color;
      x.textAlign = align || 'left';
      x.textBaseline = 'alphabetic';
      x.fillText(t, px, py);
      x.textAlign = 'left';
    }
    function measure(t, size, weight) { x.font = f(size, weight); return x.measureText(t).width; }
    return { c: c, x: x, f: f, rr: rr, tx: tx, measure: measure };
  }

  function baseCard(W, H, eyebrow, title, dek, sub) {
    var k = mk(W, H);
    var x = k.x;
    x.fillStyle = C.bg; x.fillRect(0, 0, W, H);
    k.tx('서금사5구역', 56, 92, 34, 800, C.ink);
    k.tx(sub || '인포그래픽 · 참고용', 56, 128, 21, 600, C.sub);
    k.tx('2026.12. 기준', W - 56, 92, 21, 700, C.sub, 'right');
    var cy = 164, ch = H - cy - 48;
    x.save();
    x.shadowColor = 'rgba(15,42,74,.10)'; x.shadowBlur = 34; x.shadowOffsetY = 10;
    x.fillStyle = C.card; k.rr(44, cy, W - 88, ch, 44); x.fill();
    x.restore();
    var L = 92, R = W - 92;
    k.tx(eyebrow, L, cy + 78, 24, 700, C.blue);
    k.tx(title, L, cy + 130, 44, 800, C.ink);
    if (dek) k.tx(dek, L, cy + 172, 26, 500, C.sub);
    return { k: k, L: L, R: R, cy: cy, ch: ch, y0: cy + (dek ? 224 : 200) };
  }

  function footer(k, W, H) {
    k.tx('서금사5구역 조합원 정보소통공간 · 참고용, 조합 공고·정관 우선', 56, H - 22, 18, 600, '#A9A9B0');
  }

  function drawDot(x, px, py, r, accent) {
    x.save();
    x.shadowColor = 'rgba(10,132,255,.55)'; x.shadowBlur = 22;
    x.beginPath(); x.arc(px, py, r + 4, 0, Math.PI * 2); x.fillStyle = accent || '#0A84FF'; x.fill();
    x.shadowBlur = 0;
    x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fillStyle = '#FFFFFF'; x.fill();
    x.lineWidth = 4; x.strokeStyle = '#FFFFFF'; x.stroke();
    x.restore();
  }

  function pill(k, text, cx, top, opts) {
    var x = k.x, pad = 16, h = 40;
    var tw = k.measure(text, 24, 700);
    var w = tw + pad * 2;
    var left = Math.min(Math.max(12, cx - w / 2), (opts ? opts.maxX : 1080) - w - 12);
    x.save();
    x.shadowColor = 'rgba(15,42,74,.10)'; x.shadowBlur = 12; x.shadowOffsetY = 3;
    x.fillStyle = 'rgba(255,255,255,.94)';
    k.rr(left, top, w, h, h / 2); x.fill();
    x.restore();
    x.strokeStyle = C.line; x.lineWidth = 1.5;
    k.rr(left + .75, top + .75, w - 1.5, h - 1.5, h / 2); x.stroke();
    k.tx(text, left + w / 2, top + h / 2 + 9, 24, 700, C.ink, 'center');
    return { left: left, w: w };
  }

  function card1Canvas(gauges, srcText) {
    var W = 1080, H = 1218;
    var b = baseCard(W, H, '내 위치', '부산 정비구역 378곳 포지션', '', '조합원 안내 · 참고용');
    var k = b.k, x = k.x, L = b.L, R = b.R;
    var trackW = R - L;
    var y = b.y0 + 40;
    gauges.forEach(function (g) {
      var main = g.value, tail = '';
      var cut = main.indexOf(' · ');
      if (cut > 0) { tail = main.slice(cut); main = main.slice(0, cut); }
      k.tx(g.label, L, y, 28, 600, C.sub);
      var tw = tail ? k.measure(tail, 25, 500) : 0;
      if (tail) k.tx(tail, R, y, 25, 500, C.sub, 'right');
      k.tx(main, R - tw - (tail ? 10 : 0), y, 30, 700, C.ink, 'right');
      var dotX = L + trackW * (g.pct / 100);
      pill(k, g.badge || ('상위 ' + g.pct + '%'), dotX, y + 22, { maxX: R + 24 });
      var ty = y + 78;
      x.fillStyle = C.track;
      k.rr(L, ty, trackW, 20, 10); x.fill();
      var grad = x.createLinearGradient(L, 0, dotX || L + 2, 0);
      grad.addColorStop(0, 'rgba(100,210,255,.60)');
      grad.addColorStop(1, 'rgba(10,132,255,.95)');
      x.save();
      k.rr(L, ty, Math.max(20, trackW * (g.pct / 100)), 20, 10);
      x.clip(); x.fillStyle = grad; x.fillRect(L, ty, trackW, 20);
      x.restore();
      drawDot(x, dotX, ty + 10, 11);
      k.tx(g.left, L, ty + 58, 22, 500, C.sub);
      k.tx(g.right, R, ty + 58, 22, 500, C.sub, 'right');
      y += 224;
    });
    var words = srcText || '세대수·사업단계는 부산 정비구역 378곳 전체와 비교했습니다.';
    x.font = k.f(19, 500);
    var lines = [], line = '';
    words.split(/\s+/).forEach(function (wd) {
      var t = line ? line + ' ' + wd : wd;
      if (x.measureText(t).width > R - L && line) { lines.push(line); line = wd; }
      else line = t;
    });
    if (line) lines.push(line);
    lines.slice(0, 3).forEach(function (ln, i) { k.tx(ln, L, H - 132 + i * 28, 19, 500, C.sub); });
    footer(k, W, H);
    return k.c;
  }

  function hexA(hex, a) {
    var h = String(hex).replace('#', '');
    var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }

  function card2Canvas(w) {
    var W = 1080, H = 1310;
    var b = baseCard(W, H, '내 돈 계산', '내 분담금 워터폴', '한눈에 보는 자금 흐름', '조합원 안내 · 참고용');
    var k = b.k, x = k.x, L = b.L, R = b.R;
    var trackW = R - L;
    var base = Math.max(w.price + w.interest, 1);
    var offRight = (w.right / base) * 100, offPrice = (w.price / base) * 100;
    var rows = [
      { k: '분양가', note: w.type.k + '타입 기준', v: w.price, c: '#0A84FF', off: 0, pct: (w.price / base) * 100 },
      { k: '권리가액', note: '차감 · 내 몫', v: w.right, c: '#30B0C7', off: 0, pct: (w.right / base) * 100 },
      { k: '추가분담금', note: '분양가 − 권리가액', v: w.add, c: '#FF9500', off: offRight, pct: (w.add / base) * 100, flow: true },
      { k: '이자 (추정)', note: '가산 · ' + ((w.interest / base) * 100).toFixed(1) + '%', v: w.interest, c: '#8E8E93', off: offPrice, pct: (w.interest / base) * 100, flow: true }
    ];
    var y = b.y0 + 24;
    rows.forEach(function (r) {
      k.tx(r.k, L, y + 26, 28, 600, C.sub);
      k.tx(r.note, L + k.measure(r.k, 28, 600) + 12, y + 26, 21, 500, '#B0B0B8');
      k.tx(eok(r.v), R, y + 28, 32, 700, C.ink, 'right');
      var by = y + 52;
      x.fillStyle = C.track;
      k.rr(L, by, trackW, 22, 11); x.fill();
      if (r.flow) {
        x.save();
        x.strokeStyle = 'rgba(120,120,128,.55)'; x.lineWidth = 2; x.setLineDash([5, 6]);
        x.beginPath();
        var cx = L + trackW * (r.off / 100);
        x.moveTo(cx, by - 18); x.lineTo(cx, by - 2); x.stroke();
        x.restore();
      }
      var offP = Math.min(r.off, 100 - Math.min(100, r.pct));
      var sx = L + trackW * (offP / 100), sw = Math.max(12, trackW * (r.pct / 100));
      var gr = x.createLinearGradient(sx, 0, sx + sw, 0);
      gr.addColorStop(0, hexA(r.c, .55)); gr.addColorStop(1, hexA(r.c, .95));
      x.save();
      k.rr(sx, by, sw, 22, 11); x.clip();
      x.fillStyle = gr; x.fillRect(sx, by, sw, 22);
      x.restore();
      y += 146;
    });
    var bh = 106;
    x.fillStyle = 'rgba(10,132,255,.07)';
    k.rr(L - 22, y - 6, trackW + 44, bh, 24); x.fill();
    x.strokeStyle = 'rgba(10,132,255,.12)'; x.lineWidth = 1.5;
    k.rr(L - 22, y - 6, trackW + 44, bh, 24); x.stroke();
    k.tx('총 필요자금', L, y + 32, 30, 700, C.ink);
    k.tx('추가분담금 + 이자', L + k.measure('총 필요자금', 30, 700) + 12, y + 32, 21, 500, '#B0B0B8');
    k.tx(eok(w.total), R, y + 36, 40, 800, C.blue, 'right');
    var by2 = y + 58;
    x.fillStyle = 'rgba(10,132,255,.16)';
    k.rr(L, by2, trackW, 22, 11); x.fill();
    var totalPct = Math.min(100, ((w.add + w.interest) / base) * 100);
    var sx2 = L + trackW * (Math.min(offRight, 100 - totalPct) / 100);
    var sw2 = Math.max(12, trackW * (totalPct / 100));
    var gr2 = x.createLinearGradient(sx2, 0, sx2 + sw2, 0);
    gr2.addColorStop(0, 'rgba(100,210,255,.85)'); gr2.addColorStop(1, 'rgba(10,132,255,.95)');
    x.save(); k.rr(sx2, by2, sw2, 22, 11); x.clip(); x.fillStyle = gr2; x.fillRect(sx2, by2, sw2, 22); x.restore();
    var ny = y + bh + 16;
    x.fillStyle = 'rgba(120,120,128,.10)';
    k.rr(L - 22, ny, trackW + 44, 112, 22); x.fill();
    k.tx(w.has ? '권리가액은 MY BOX 값' : '권리가액은 MY BOX 값이 없어 2억 원으로 계산', L, ny + 40, 20, 500, C.sub);
    k.tx('이자는 이주비 70% · 연 4.5% · 24개월 가정', L, ny + 74, 20, 500, C.sub);
    x.fillStyle = '#B9B9C0';
    x.beginPath(); x.arc(L - 11, ny + 33, 3.2, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.arc(L - 11, ny + 67, 3.2, 0, Math.PI * 2); x.fill();
    footer(k, W, H);
    return k.c;
  }

  function card3Canvas() {
    var W = 1080, H = 1366;
    var b = myBox();
    var py = b.type.py;
    var w = water();
    var range = $('v185GvRange');
    var v = range ? (Number(range.value) || 0) : 0;
    var add = v * 10000 * py;

    var base = baseCard(W, H, '공사비 가정', '내 분담금 민감도', '평당 공사비가 오르면 내 몫은 얼마나 늘까', '조합원 안내 · 참고용');
    var k = base.k, x = k.x, L = base.L, R = base.R;
    var trackW = R - L;

    var y = base.y0 + 24;
    k.tx('평당 공사비 인상', L, y, 26, 600, C.sub);
    k.tx('+' + v + '만 원', L, y + 74, 62, 800, C.ink);
    k.tx('늘어나는 분담금', L, y + 140, 26, 600, C.sub);
    k.tx('+' + eok(add) + '원', L, y + 208, 56, 800, C.orange);
    k.tx(b.type.k + '타입 · ' + py + '평 기준', R, y + 208, 24, 700, C.sub, 'right');

    /* 커브 */
    var cw = trackW, chh = 208, cy0 = y + 262;
    var maxAdd = 150 * 10000 * py;
    function xOf(vv) { return L + cw * (vv / 150); }
    function yOf(a) { return cy0 + chh - chh * (a / Math.max(maxAdd, 1)) * 0.92; }
    x.fillStyle = C.track;
    k.rr(L, cy0 + chh - 6, cw, 3, 2); x.fill();
    var gArea = x.createLinearGradient(0, yOf(maxAdd), 0, cy0 + chh);
    gArea.addColorStop(0, 'rgba(255,149,0,.28)');
    gArea.addColorStop(1, 'rgba(255,149,0,0)');
    x.beginPath();
    x.moveTo(xOf(0), yOf(0));
    x.lineTo(xOf(150), yOf(maxAdd));
    x.lineTo(xOf(150), cy0 + chh);
    x.lineTo(xOf(0), cy0 + chh);
    x.closePath();
    x.fillStyle = gArea; x.fill();
    var grad = x.createLinearGradient(L, 0, R, 0);
    grad.addColorStop(0, '#5AC8FA'); grad.addColorStop(1, '#FF9500');
    x.beginPath(); x.moveTo(xOf(0), yOf(0)); x.lineTo(xOf(150), yOf(maxAdd));
    x.strokeStyle = grad; x.lineWidth = 6; x.lineCap = 'round'; x.stroke();

    [0, 50, 100, 150].forEach(function (vv) {
      var px = xOf(vv), pv = vv * 10000 * py;
      x.fillStyle = 'rgba(120,120,128,.5)';
      x.fillRect(px - 1, yOf(pv) - 6, 2, 12);
      k.tx('+' + vv + '만', px, cy0 + chh + 40, 21, 700, C.sub, vv === 0 ? 'left' : (vv === 150 ? 'right' : 'center'));
      if (vv) k.tx('+' + eok(pv), px, yOf(pv) - 26, 21, 700, '#B0B0B8', vv === 150 ? 'right' : 'center');
    });
    drawDot(x, xOf(v), yOf(add), 12, '#FF9500');

    var by = cy0 + chh + 82;
    x.fillStyle = 'rgba(120,120,128,.10)';
    k.rr(L - 22, by, trackW + 44, 234, 26); x.fill();
    var ry = by + 46;
    [['기준 공사비', '평당 750만 원 (2025.02 통지)', C.ink],
      ['추가분담금', '+0 → +' + eok(add) + '원', C.orange],
      ['인상 후 추가 분담금', eok(w.add + add) + '원', C.blue],
      ['이자 (추정)', eok(w.interest) + '원', C.ink]].forEach(function (r) {
      k.tx(r[0], L, ry, 22, 600, C.sub);
      k.tx(r[1], R, ry, 24, 800, r[2], 'right');
      ry += 54;
    });

    x.font = k.f(19, 500);
    var words = '내 평형 전용면적(평) × 평당 인상액으로 계산한 단순 가정입니다. 실제 분담금은 비례율·정산 방식에 따라 달라집니다.';
    var lines = [], line = '';
    words.split(/\s+/).forEach(function (wd) {
      var t = line ? line + ' ' + wd : wd;
      if (x.measureText(t).width > R - L && line) { lines.push(line); line = wd; }
      else line = t;
    });
    if (line) lines.push(line);
    lines.slice(0, 2).forEach(function (ln, i) { k.tx(ln, L, by + 262 + i * 26, 19, 500, C.sub); });
    footer(k, W, H);
    return k.c;
  }

  function stamp() {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return '' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate());
  }

  function shareCard(n) {
    var sec = $('infoGraphic');
    if (!sec) return;
    var canvas;
    try {
      if (n === 1) {
        var c1 = sec.querySelector('[data-igcard="1"]');
        var gauges = (c1 && c1._igGauges) || readGauges(sec);
        var sub = document.querySelector(CARD1 + ' .ig-src');
        var txt = sub ? sub.textContent.replace(/\s+/g, ' ').trim() : '';
        canvas = card1Canvas(gauges, txt);
      } else if (n === 2) {
        canvas = card2Canvas(water());
      } else {
        canvas = card3Canvas();
      }
    } catch (e) { return; }
    var dataUrl = '';
    try { dataUrl = canvas.toDataURL('image/png'); } catch (e) {}
    if (!dataUrl) return;
    var name = '서금사5구역-인포그래픽' + n + '-' + stamp() + '.png';
    var blob = null;
    var send = function () {
      if (window.SG5Share && window.SG5Share.preview) {
        window.SG5Share.preview({ dataUrl: dataUrl, blob: blob, name: name, shareTitle: '서금사5구역 인포그래픽' });
      } else {
        var a = document.createElement('a');
        a.href = dataUrl; a.download = name;
        document.body.appendChild(a); a.click();
        setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 800);
      }
    };
    try {
      canvas.toBlob(function (bl) { blob = bl; send(); }, 'image/png');
      setTimeout(function () { if (!blob) send(); }, 900);
    } catch (e) { send(); }
  }

  /* ═══════════════════════════════════════════════════════════════════
     6) 설치 · 클릭 연결
     ═══════════════════════════════════════════════════════════════════ */
  function install() {
    var sec = $('infoGraphic');
    if (!sec || !$('v185Wf')) return false;
    if (sec.getAttribute('data-igios') === '1') return true;

    var cards = [];
    for (var i = 0; i < sec.children.length; i++) {
      if (sec.children[i].classList && sec.children[i].classList.contains('v185-card')) cards.push(sec.children[i]);
    }
    if (cards.length < 3) return false;

    var c1 = null, c2 = null, c3 = null;
    try { c1 = buildCard1(sec, cards[0]); } catch (e) { c1 = null; }
    try { c2 = buildCard2(cards[1]); } catch (e) { c2 = null; }
    try { c3 = buildCard3(sec, cards[2]); } catch (e) { c3 = null; }
    animate(c1); animate(c2); animate(c3);
    sec.setAttribute('data-igios', '1');
    return true;
  }

  var clickBound = false;
  function bindClicks() {
    if (clickBound) return;
    clickBound = true;
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('#infoGraphic [data-ig]') : null;
      if (!b) return;
      var n = Number(b.getAttribute('data-ig'));
      if (n !== 1 && n !== 2 && n !== 3) return;
      e.preventDefault();
      e.stopPropagation();
      haptic();
      shareCard(n);
    }, true);
  }

  function watchDom() {
    if (!('MutationObserver' in window)) return;
    var mo = new MutationObserver(function () {
      if (install()) mo.disconnect();
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(function () { try { mo.disconnect(); } catch (e) {} }, 90000);
  }

  /* ═══════════════════════════════════════════════════════════════════
     7) DSR 반원 아크
     ═══════════════════════════════════════════════════════════════════ */
  var DSR_MAX = 60;   /* 0~60% 를 반원에 매핑 (기존 가로 게이지와 같은 눈금) */

  function arcPoint(pct, cx, cy, r) {
    var a = Math.PI * (1 - Math.min(1, Math.max(0, pct / DSR_MAX)));
    return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
  }

  function dsrHtml() {
    var cx = 150, cy = 108, r = 96;
    var p0 = arcPoint(0, cx, cy, r), p1 = arcPoint(DSR_MAX, cx, cy, r);
    var len = Math.PI * r;
    var s = '<div class="ig-dsr">'
      + '<svg viewBox="0 0 300 140" role="img" aria-label="예상 DSR 반원 게이지">'
      + '<defs>'
      + '<linearGradient id="igDsrGrad" x1="0" y1="0" x2="1" y2="0">'
      + '<stop offset="0%" stop-color="#5ac8fa"/><stop offset="62%" stop-color="#0a84ff"/><stop offset="100%" stop-color="#ff9500"/>'
      + '</linearGradient></defs>'
      + '<path class="ig-dsr-track" d="M' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + ' A ' + r + ' ' + r + ' 0 0 1 ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + '"/>'
      + '<path class="ig-dsr-fill" id="igDsrFill" d="M' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + ' A ' + r + ' ' + r + ' 0 0 1 ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + '" stroke-dasharray="0 ' + len.toFixed(1) + '"/>';
    [0, 30, 40, 60].forEach(function (t) {
      var pt = arcPoint(t, cx, cy, r);
      var out = arcPoint(t, cx, cy, r + 11), inn = arcPoint(t, cx, cy, r - 11);
      s += '<line class="ig-dsr-tick' + (t === 40 ? ' b40' : '') + '" x1="' + inn[0].toFixed(1) + '" y1="' + inn[1].toFixed(1) + '" x2="' + out[0].toFixed(1) + '" y2="' + out[1].toFixed(1) + '"/>';
      var lp = arcPoint(t, cx, cy, r + 24);
      s += '<text class="ig-dsr-lb' + (t === 40 ? ' b40' : '') + '" x="' + lp[0].toFixed(1) + '" y="' + (lp[1] + 3).toFixed(1) + '" text-anchor="middle">' + t + '%</text>';
    });
    var d0 = arcPoint(0, cx, cy, r);
    s += '<circle class="ig-dsr-dot" id="igDsrDot" cx="' + d0[0].toFixed(1) + '" cy="' + d0[1].toFixed(1) + '" r="6.4"/>';
    s += '</svg>'
      + '<div class="ig-dsr-mid"><span class="ig-dsr-lb">예상 DSR</span><b id="igDsrVal">—</b></div>'
      + '</div>'
      + '<div class="ig-dsr-foot" id="igDsrFoot"></div>';
    return s;
  }

  function dsrUpdate() {
    var sec = $('loanDsrCalc');
    if (!sec) return;
    var host = sec.querySelector('.ig-dsr');
    if (!host) return;
    var valEl = $('dsrDsrVal');
    var txt = valEl ? String(valEl.textContent || '').trim() : '';
    var v = parseFloat(txt.replace(/[^\d.]/g, ''));
    var has = isFinite(v) && /%/.test(txt);

    var fill = $('igDsrFill');
    var dot = $('igDsrDot');
    var mid = $('igDsrVal');
    var cx = 150, cy = 108, r = 96, len = Math.PI * r;

    if (fill) {
      var frac = has ? Math.min(1, Math.max(0, v / DSR_MAX)) : 0;
      fill.setAttribute('stroke-dasharray', (len * frac).toFixed(1) + ' ' + len.toFixed(1));
      fill.style.opacity = has ? '1' : '.28';
    }
    if (dot) {
      var pt = arcPoint(has ? v : 0, cx, cy, r);
      dot.setAttribute('cx', pt[0].toFixed(1));
      dot.setAttribute('cy', pt[1].toFixed(1));
      dot.style.opacity = has ? '1' : '.3';
    }
    if (mid) {
      mid.textContent = has ? v.toFixed(1) + '%' : '—';
      mid.classList.toggle('neg', has && v > 40);
    }
    var foot = $('igDsrFoot');
    if (foot) {
      if (!has) {
        foot.innerHTML = '연소득을 넣으면 40% 기준까지 얼마나 남는지 보여 드립니다';
      } else if (v <= 40) {
        foot.innerHTML = '40% 기준까지 <b>' + (40 - v).toFixed(1) + '%p</b> 여유';
      } else {
        foot.innerHTML = '40% 기준을 <b class="neg">' + (v - 40).toFixed(1) + '%p</b> 넘었습니다';
      }
    }
  }

  function installDsr() {
    var sec = $('loanDsrCalc');
    if (!sec) return false;
    var gauge = sec.querySelector('.dsr-gauge');
    if (!gauge) return false;
    if (!gauge.querySelector('.ig-dsr')) {
      var head = gauge.querySelector('.dsr-gauge-h');
      var box = document.createElement('div');
      box.innerHTML = dsrHtml();
      var frag = document.createDocumentFragment();
      while (box.firstChild) frag.appendChild(box.firstChild);
      if (head && head.nextSibling) gauge.insertBefore(frag, head.nextSibling);
      else gauge.insertBefore(frag, gauge.firstChild);
      /* 머리줄의 '예상 DSR 28.6% [여유]' 는 아크 가운데로 옮긴다 — 같은 숫자를 두 번 두지 않는다 */
      var mid = gauge.querySelector('.ig-dsr-mid');
      var badge = head ? head.querySelector('#dsrBadge') : null;
      if (mid && badge) {
        var hold = document.createElement('i');
        hold.className = 'ig-dsr-badge';
        hold.appendChild(badge);
        mid.appendChild(hold);
      }
      if (head) head.style.display = 'none';
    }
    dsrUpdate();
    if (!sec.__igDsrBound) {
      sec.__igDsrBound = 1;
      sec.addEventListener('input', function () { requestAnimationFrame(dsrUpdate); }, true);
      sec.addEventListener('change', function () { requestAnimationFrame(dsrUpdate); }, true);
      sec.addEventListener('click', function () { requestAnimationFrame(dsrUpdate); requestAnimationFrame(function () { setTimeout(dsrUpdate, 60); }); }, true);
      var val = $('dsrDsrVal');
      if (val && 'MutationObserver' in window) {
        new MutationObserver(function () { dsrUpdate(); }).observe(val, { childList: true, characterData: true, subtree: true });
      }
      var badge = $('dsrBadge');
      if (badge && 'MutationObserver' in window) {
        new MutationObserver(function () { dsrUpdate(); }).observe(badge, { attributes: true, childList: true, characterData: true, subtree: true });
      }
    }
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     8) 8단계 — 펄스 타임라인 (완료 체크·현재 배지)
     ═══════════════════════════════════════════════════════════════════ */
  function installStepper() {
    var list = document.querySelector('#progress .stepper-list');
    if (!list) return false;
    $$('li.step', list).forEach(function (li, i) {
      var dot = li.querySelector('.step-dot');
      var name = li.querySelector('.step-name');
      var sub = li.querySelector('.step-sub');
      if (dot && !li.classList.contains('current')) {
        if (li.classList.contains('done')) {
          dot.classList.add('is-check');
          if (!dot.getAttribute('data-n')) dot.setAttribute('data-n', String(i + 1));
          if (dot.textContent.trim()) dot.textContent = '';
          dot.setAttribute('aria-label', (i + 1) + '단계 완료');
        }
      }
      /* 오른쪽 배지 — 완료/현재/예정 */
      if (!li.querySelector('.step-badge') && name) {
        var b = document.createElement('span');
        b.className = 'step-badge';
        b.textContent = li.classList.contains('current') ? '진행 중' : (li.classList.contains('done') ? '완료' : '예정');
        li.appendChild(b);
      }
      if (sub && !sub.textContent.trim()) sub.textContent = ' ';
    });
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     9) 실거래·시세 차트 — Apple Stocks (베지어·영역·크로스헤어)
     ═══════════════════════════════════════════════════════════════════ */
  function fmtMan(v) {
    if (!v && v !== 0) return '-';
    var e = Math.floor(v / 10000), m = Math.round(v % 10000);
    if (e > 0 && m > 0) return e + '억 ' + m.toLocaleString();
    if (e > 0) return e + '억';
    return m.toLocaleString() + '만';
  }

  /* Catmull-Rom → 베지어 (부드러운 곡선) */
  function smoothPath(ps) {
    if (!ps.length) return '';
    if (ps.length < 3) return ps.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    var d = 'M' + ps[0][0].toFixed(1) + ',' + ps[0][1].toFixed(1);
    for (var i = 0; i < ps.length - 1; i++) {
      var p0 = ps[i - 1] || ps[i], p1 = ps[i], p2 = ps[i + 1], p3 = ps[i + 2] || ps[i + 1];
      var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ' C' + c1x.toFixed(1) + ',' + c1y.toFixed(1) + ' ' + c2x.toFixed(1) + ',' + c2y.toFixed(1) + ' ' + p2[0].toFixed(1) + ',' + p2[1].toFixed(1);
    }
    return d;
  }

  var TREND = {
    draw: function (wrapEl, legendEl, prof, state) {
      if (!wrapEl || !prof) return false;
      var pts = (prof.series && prof.series[state.period]) || prof.series['1y'];
      if (!pts || !pts.length) return false;
      var isWolse = state.metric === 'wolse';
      if (legendEl) {
        legendEl.innerHTML = isWolse
          ? '<span><i class="dl-dot" style="background:#f59e0b"></i>월세 (만원)</span><span><i class="dl-dot" style="background:#64748b"></i>보증금</span>'
          : '<span><i class="dl-dot" style="background:#16a34a"></i>매매</span><span><i class="dl-dot" style="background:#0ea5e9"></i>전세</span>';
      }
      var W = 340, H = 200, padL = 50, padR = 18, padT = 50, padB = 28;
      var vals = [];
      pts.forEach(function (p) {
        if (isWolse) vals.push(p.wolse);
        else { vals.push(p.sale); vals.push(p.jeonse); }
      });
      var minV = Math.min.apply(null, vals), maxV = Math.max.apply(null, vals);
      var span = Math.max(isWolse ? 20 : 4000, maxV - minV);
      minV = Math.max(0, minV - span * 0.18);
      maxV = maxV + span * 0.15;
      function xOf(i) { return padL + (pts.length === 1 ? (W - padL - padR) / 2 : i * (W - padL - padR) / (pts.length - 1)); }
      function yOf(v) { return padT + (1 - (v - minV) / (maxV - minV)) * (H - padT - padB); }

      var uid = 'ig' + Math.random().toString(36).slice(2, 7);
      var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc((prof.name || '단지') + ' 매매·전세 흐름') + '">';
      svg += '<defs>'
        + '<linearGradient id="' + uid + 'S" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#34c759" stop-opacity=".26"/><stop offset="100%" stop-color="#34c759" stop-opacity="0"/></linearGradient>'
        + '<linearGradient id="' + uid + 'J" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0a84ff" stop-opacity=".18"/><stop offset="100%" stop-color="#0a84ff" stop-opacity="0"/></linearGradient>'
        + '<linearGradient id="' + uid + 'W" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff9500" stop-opacity=".24"/><stop offset="100%" stop-color="#ff9500" stop-opacity=".02"/></linearGradient>'
        + '</defs>';
      for (var g = 0; g <= 3; g++) {
        var gv = minV + (maxV - minV) * (g / 3), gy = yOf(gv);
        svg += '<line class="ig-grid" x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + gy.toFixed(1) + '"/>';
        svg += '<text class="ig-gv" x="' + (padL - 6) + '" y="' + (gy + 3.5).toFixed(1) + '" text-anchor="end">' + (isWolse ? Math.round(gv) + '만' : fmtMan(Math.round(gv / 500) * 500)) + '</text>';
      }
      var baseY = (H - padB);
      function series(key, cls, gradKey) {
        var ps = pts.map(function (p, i) { return [xOf(i), yOf(p[key])]; });
        var d = smoothPath(ps);
        var area = d + ' L' + ps[ps.length - 1][0].toFixed(1) + ',' + baseY + ' L' + ps[0][0].toFixed(1) + ',' + baseY + ' Z';
        var out = '<path d="' + area + '" fill="url(#' + uid + gradKey + ')"/>';
        out += '<path class="ig-line ' + cls + '" d="' + d + '"/>';
        return out;
      }
      if (isWolse) {
        svg += series('wolse', 'wolse', 'W');
      } else {
        /* 매매 영역을 깔고 그 위에 전세 영역을 포개 두 선 사이가 옅은 띠로 남는다 */
        svg += series('sale', 'sale', 'S');
        svg += series('jeonse', 'jeonse', 'J');
      }
      /* x축 라벨 — v497: 겹치지 않는 간격이면 모든 시점의 월을, 좁으면 처음·끝을 포함해 솎아서 표시 */
      var plotW = W - padL - padR;
      var maxLb = Math.max(2, Math.floor(plotW / 48) + 1);
      var lbStep = Math.max(1, Math.ceil((pts.length - 1) / (maxLb - 1)));
      var lbIdx = [];
      for (var li = 0; li < pts.length; li += lbStep) lbIdx.push(li);
      if (lbIdx[lbIdx.length - 1] !== pts.length - 1) {
        if (pts.length - 1 - lbIdx[lbIdx.length - 1] < lbStep) lbIdx[lbIdx.length - 1] = pts.length - 1;
        else lbIdx.push(pts.length - 1);
      }
      lbIdx.forEach(function (i) {
        var lx = Math.min(Math.max(xOf(i), 16), W - 16);
        svg += '<text class="ig-xlb" x="' + lx.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(pts[i].ym) + '</text>';
      });
      /* 점 — 평소엔 흐리게, 크로스헤어가 오면 강조 */
      pts.forEach(function (p, i) {
        if (isWolse) svg += '<circle class="ig-dotpt wolse" cx="' + xOf(i).toFixed(1) + '" cy="' + yOf(p.wolse).toFixed(1) + '" r="2.6"/>';
        else {
          svg += '<circle class="ig-dotpt sale" cx="' + xOf(i).toFixed(1) + '" cy="' + yOf(p.sale).toFixed(1) + '" r="2.6"/>';
          svg += '<circle class="ig-dotpt jeonse" cx="' + xOf(i).toFixed(1) + '" cy="' + yOf(p.jeonse).toFixed(1) + '" r="2.6"/>';
        }
      });
      /* 크로스헤어 */
      var act = (state.activeIdx >= 0 && state.activeIdx < pts.length) ? state.activeIdx : pts.length - 1;
      svg += '<line class="ig-cross on" x1="' + xOf(act).toFixed(1) + '" y1="' + padT + '" x2="' + xOf(act).toFixed(1) + '" y2="' + baseY + '"/>';
      if (isWolse) svg += '<circle class="ig-hdot wolse on" cx="' + xOf(act).toFixed(1) + '" cy="' + yOf(pts[act].wolse).toFixed(1) + '" r="4.2"/>';
      else {
        svg += '<circle class="ig-hdot sale on" cx="' + xOf(act).toFixed(1) + '" cy="' + yOf(pts[act].sale).toFixed(1) + '" r="4.2"/>';
        svg += '<circle class="ig-hdot jeonse on" cx="' + xOf(act).toFixed(1) + '" cy="' + yOf(pts[act].jeonse).toFixed(1) + '" r="4.2"/>';
      }
      svg += '</svg>';

      wrapEl.innerHTML = '<div class="ig-trend ig-drawn">' + svg + '<div class="ig-tt"></div></div>';
      var root = wrapEl.firstChild;
      var tt = root.querySelector('.ig-tt');
      var cross = svg ? root.querySelector('.ig-cross') : null;
      var svgEl = root.querySelector('svg');

      function tipFor(i) {
        var p = pts[i];
        if (isWolse) {
          return '<b>' + esc(p.ym) + '</b>월세 <i class="wolse">' + p.wolse + '만</i> · 보증금 ' + fmtMan(p.wolseDep);
        }
        var gap = p.sale - p.jeonse;
        var ratio = p.sale ? Math.round((p.jeonse / p.sale) * 100) : 0;
        return '<b>' + esc(p.ym) + '</b>매매 <i class="sale">' + fmtMan(p.sale) + '</i> · 전세 <i class="jeonse">' + fmtMan(p.jeonse) + '</i><br><em>갭 ' + fmtMan(gap) + ' (' + ratio + '%)</em>';
      }
      var lastIdx = act;
      function moveTip(i) {
        lastIdx = i;
        tt.innerHTML = tipFor(i);
        tt.classList.add('on');
        var r = svgEl.getBoundingClientRect();
        if (!r.width) { tt.style.left = '50%'; return; }   /* 화면 밖에서 그려졌다 — 보일 때 다시 앉힌다 */
        var half = (tt.offsetWidth || 150) / 2;
        var px = (xOf(i) / W) * r.width;
        var left = Math.max(half + 2, Math.min(r.width - half - 2, px));
        tt.style.left = left.toFixed(1) + 'px';
        if (cross) {
          cross.setAttribute('x1', xOf(i).toFixed(1));
          cross.setAttribute('x2', xOf(i).toFixed(1));
        }
        root.querySelectorAll('.ig-hdot').forEach(function (h) {
          var cls = h.getAttribute('class');
          var y = cls.indexOf('wolse') > -1 ? yOf(pts[i].wolse) : (cls.indexOf('sale') > -1 ? yOf(pts[i].sale) : yOf(pts[i].jeonse));
          h.setAttribute('cx', xOf(i).toFixed(1));
          h.setAttribute('cy', y.toFixed(1));
          h.classList.add('on');
        });
      }
      /* 기본은 마지막 달 — Apple 주식처럼 최근 값을 먼저 보여 준다 */
      if (tt) moveTip(act);
      if (cross) cross.classList.add('on');

      /* 드래그·터치로 날짜를 따라가는 크로스헤어 */
      var drag = false;
      function idxFromEvent(e) {
        var r = svgEl.getBoundingClientRect();
        var rx = ((e.clientX - r.left) / r.width) * W;
        var best = 0, bd = Infinity;
        for (var i = 0; i < pts.length; i++) {
          var d = Math.abs(xOf(i) - rx);
          if (d < bd) { bd = d; best = i; }
        }
        return best;
      }
      function show(e) {
        var i = idxFromEvent(e);
        if (cross) cross.classList.add('on');
        moveTip(i);
        return i;
      }
      root.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse') { drag = true; show(e); return; }
        drag = true; show(e);
      });
      root.addEventListener('pointermove', function (e) {
        if (drag) { show(e); return; }
        if (e.pointerType === 'mouse') show(e);
      });
      root.addEventListener('pointerup', function (e) {
        if (!drag) return;
        drag = false;
        var i = idxFromEvent(e);
        state.activeIdx = i;
        haptic();
      });
      root.addEventListener('pointercancel', function () { drag = false; });
      if ('ResizeObserver' in window) {
        var ro = new ResizeObserver(function () {
          if (svgEl.getBoundingClientRect().width && tt) moveTip(lastIdx);
        });
        try { ro.observe(wrapEl); } catch (e) {}
      }
      root.addEventListener('pointerleave', function (e) {
        if (e.pointerType !== 'mouse') return;
        var back = (state.activeIdx >= 0 && state.activeIdx < pts.length) ? state.activeIdx : pts.length - 1;
        moveTip(back);
      });
      return true;
    }
  };

  /* ═══════════════════════════════════════════════════════════════════
     10) 도보·경사 고도 — Apple Fitness (등고선 영역 + 거리·고도 툴팁)
     ═══════════════════════════════════════════════════════════════════ */
  function enhanceWalk() {
    var sec = $('walkCommute');
    if (!sec) return false;
    var profs = $$('.wk-prof', sec);
    if (!profs.length) return false;
    profs.forEach(function (svg) {
      if (svg.getAttribute('data-igwk') === '1') return;
      var poly = svg.querySelector('polyline');
      if (!poly) return;
      var pts = String(poly.getAttribute('points') || '').trim().split(/\s+/).map(function (s) {
        var a = s.split(',');
        return [parseFloat(a[0]), parseFloat(a[1])];
      }).filter(function (p) { return isFinite(p[0]) && isFinite(p[1]); });
      if (pts.length < 3) return;
      svg.setAttribute('data-igwk', '1');

      var axis = svg.querySelector('line.wk-axis');
      var axisY = axis ? parseFloat(axis.getAttribute('y1')) : 84;
      var x0 = pts[0][0], x1 = pts[pts.length - 1][0];

      /* 두 끝점 라벨에서 표고 읽기 — 그래프에 적힌 값 그대로 쓴다 */
      var lbs = $$('text.wk-lb', svg).map(function (t) { return t.textContent.trim(); });
      var e0 = num((lbs[0] || '').replace(/[^\d.]/g, ''), 0);
      var e1 = num((lbs[1] || '').replace(/[^\d.]/g, ''), 0);
      var y0 = pts[0][1], y1 = pts[pts.length - 1][1];
      function elevAtY(y) {
        if (Math.abs(y1 - y0) < 0.6) return Math.round((e0 + e1) / 2);
        var t = (y - y0) / (y1 - y0);
        return e0 + t * (e1 - e0);
      }
      /* 도보 거리 — 오른쪽 아래 라벨(.wk-lb2) "도보 0.4km · 평지" */
      var dkm = 0;
      $$('text', svg).forEach(function (t) {
        var m = /도보\s*([\d.]+)\s*km/.exec(t.textContent || '');
        if (m) dkm = num(m[1], 0);
      });

      /* 등고선 느낌 — 원래 영역 채움 위에 일정 간격의 띠 선을 얹는다 */
      var base = axisY;
      var ns = 'http://www.w3.org/2000/svg';
      var uid = 'igwk' + Math.floor(Math.random() * 1e6);
      var areaD = 'M' + pts[0][0] + ',' + base;
      pts.forEach(function (p) { areaD += ' L' + p[0] + ',' + p[1].toFixed(1); });
      areaD += ' L' + pts[pts.length - 1][0] + ',' + base + ' Z';
      var topY = Math.min.apply(null, pts.map(function (p) { return p[1]; }));
      var defs = svg.querySelector('defs') || document.createElementNS(ns, 'defs');
      if (!defs.parentNode) svg.insertBefore(defs, svg.firstChild);
      var clip = document.createElementNS(ns, 'clipPath');
      clip.setAttribute('id', uid + 'c');
      var clipPath = document.createElementNS(ns, 'path');
      clipPath.setAttribute('d', areaD);
      clip.appendChild(clipPath);
      defs.appendChild(clip);

      var g = document.createElementNS(ns, 'g');
      g.setAttribute('class', 'ig-wk-bands');
      g.setAttribute('clip-path', 'url(#' + uid + 'c)');
      [0.24, 0.44, 0.64, 0.84].forEach(function (f, bi) {
        var y = topY + (base - topY) * f;
        var ln = document.createElementNS(ns, 'line');
        ln.setAttribute('x1', pts[0][0] - 4);
        ln.setAttribute('x2', pts[pts.length - 1][0] + 4);
        ln.setAttribute('y1', y.toFixed(1));
        ln.setAttribute('y2', y.toFixed(1));
        ln.setAttribute('stroke', '#1f7ae0');
        ln.setAttribute('stroke-opacity', bi % 2 ? '.20' : '.30');
        ln.setAttribute('stroke-width', '1.2');
        ln.setAttribute('class', 'ig-wk-band');
        ln.style.animationDelay = (bi * 0.07) + 's';
        g.appendChild(ln);
      });
      /* 영역 위쪽에 한 겹 더 옅은 띠 — 입체감 */
      var cap = document.createElementNS(ns, 'path');
      cap.setAttribute('d', areaD);
      cap.setAttribute('fill', '#0a84ff');
      cap.setAttribute('fill-opacity', '.14');
      cap.setAttribute('class', 'ig-wk-band');
      g.appendChild(cap);
      var areaNode = svg.querySelector('path[fill^="url("]');
      if (areaNode && areaNode.parentNode) areaNode.parentNode.insertBefore(g, areaNode.nextSibling);
      else svg.appendChild(g);

      /* 가이드·점 */
      var guide = document.createElementNS(ns, 'line');
      guide.setAttribute('class', 'ig-wk-guide');
      guide.setAttribute('x1', pts[0][0]); guide.setAttribute('x2', pts[0][0]);
      guide.setAttribute('y1', 6); guide.setAttribute('y2', base);
      svg.appendChild(guide);
      var hdot = document.createElementNS(ns, 'circle');
      hdot.setAttribute('class', 'ig-wk-dot');
      hdot.setAttribute('r', '4.6');
      hdot.setAttribute('cx', pts[0][0]);
      hdot.setAttribute('cy', pts[0][1]);
      svg.appendChild(hdot);

      /* 툴팁 */
      var chart = svg.closest('.wk-chart');
      if (!chart) return;
      var tip = chart.querySelector('.ig-wk-tip');
      if (!tip) {
        tip = document.createElement('div');
        tip.className = 'ig-wk-tip';
        chart.appendChild(tip);
      }

      function show(e) {
        var r = svg.getBoundingClientRect();
        var vx = ((e.clientX - r.left) / r.width) * 320;
        var best = 0, bd = Infinity;
        for (var i = 0; i < pts.length; i++) { var dd = Math.abs(pts[i][0] - vx); if (dd < bd) { bd = dd; best = i; } }
        var p = pts[best];
        var t = (p[0] - x0) / Math.max(1, (x1 - x0));
        var km = (dkm * t);
        var el = elevAtY(p[1]);
        guide.setAttribute('x1', p[0]); guide.setAttribute('x2', p[0]);
        guide.classList.add('on');
        hdot.setAttribute('cx', p[0]); hdot.setAttribute('cy', p[1]);
        hdot.classList.add('on');
        tip.innerHTML = '<b>' + (km < 0.03 ? '출발점' : km.toFixed(2) + 'km 지점') + '</b>표고 약 ' + Math.round(el) + 'm'
          + (dkm ? ' <em>· 도보 ' + dkm + 'km 중 ' + Math.round(km / dkm * 100) + '%</em>' : '');
        var leftPx = (p[0] / 320) * r.width;
        tip.style.left = Math.max(58, Math.min(r.width - 58, leftPx)) + 'px';
        var yPx = (p[1] / 106) * r.height;
        var below = yPx < r.height * 0.58;
        tip.classList.toggle('below', below);
        tip.style.top = (below ? yPx + 12 : yPx - 12) + 'px';
        tip.classList.add('on');
      }
      svg.style.touchAction = 'pan-y';
      svg.addEventListener('pointerdown', show);
      svg.addEventListener('pointermove', function (e) { if (e.buttons || e.pointerType !== 'mouse') show(e); });
      svg.addEventListener('pointerleave', function () { tip.classList.remove('on'); guide.classList.remove('on'); hdot.classList.remove('on'); });
    });
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     11) MY BOX 8분할 링
     ═══════════════════════════════════════════════════════════════════ */
  function ringSvg(done, total) {
    var cx = 23, cy = 23, r = 18.4, sw = 4.4;
    var gapDeg = 12, segDeg = (360 - gapDeg * total) / total;
    var s = '<svg class="ig-ring" viewBox="0 0 46 46" role="img" aria-label="사업 진행 ' + done + '/' + total + ' 단계">'
      + '<defs><linearGradient id="igRingGrad" x1="0" y1="0" x2="1" y2="1">'
      + '<stop offset="0%" stop-color="#5ac8fa"/><stop offset="100%" stop-color="#0a84ff"/></linearGradient></defs>';
    for (var i = 0; i < total; i++) {
      var a0 = -90 + i * (segDeg + gapDeg);
      var a1 = a0 + segDeg;
      var p0 = [cx + r * Math.cos(a0 * Math.PI / 180), cy + r * Math.sin(a0 * Math.PI / 180)];
      var p1 = [cx + r * Math.cos(a1 * Math.PI / 180), cy + r * Math.sin(a1 * Math.PI / 180)];
      s += '<path class="ig-ring-seg' + (i < done ? ' on' : '') + '" d="M' + p0[0].toFixed(2) + ' ' + p0[1].toFixed(2)
        + ' A ' + r + ' ' + r + ' 0 ' + (segDeg > 180 ? 1 : 0) + ' 1 ' + p1[0].toFixed(2) + ' ' + p1[1].toFixed(2) + '"/>';
    }
    s += '<text class="ig-ring-num" x="23" y="27" text-anchor="middle">' + done + '/' + total + '</text></svg>';
    return s;
  }

  function installRing() {
    var grid = document.querySelector('#rvMy .rv-my-grid');
    if (!grid) return false;
    var cells = $$('.rv-my-cell', grid);
    if (cells.length < 2) return false;
    var target = cells[1];
    if (target.getAttribute('data-igring') === '1') {
      var n = target.querySelector('.ig-ring-num');
      if (n && n.textContent !== '4/8') n.textContent = '4/8';
      return true;
    }
    var label = target.querySelector('span');
    var val = target.querySelector('b');
    var days = target.querySelector('#rvMyDays');
    var stageTxt = val ? String(val.textContent || '').trim() : '';
    var m = /(\d+)\s*\/\s*(\d+)/.exec(stageTxt);
    var done = m ? Number(m[1]) : 4, total = m ? Number(m[2]) : 8;
    var name = stageTxt.replace(/^\d+\s*\/\s*\d+\s*/, '').trim() || '사업시행인가';

    var wrap = document.createElement('div');
    wrap.className = 'ig-ring-cell';
    wrap.innerHTML = ringSvg(done, total)
      + '<div class="ig-ring-tx">'
      + '<span>' + esc(label ? label.textContent.trim() : '현재 사업 단계') + '</span>'
      + '<b>' + esc(name) + '</b>'
      + '</div>';
    var tx = wrap.querySelector('.ig-ring-tx');
    if (days && tx) tx.appendChild(days);

    target.innerHTML = '';
    target.appendChild(wrap);
    target.setAttribute('data-igring', '1');
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     12) 분양 캘린더 — 한 줄 컬러 스택 바
     ═══════════════════════════════════════════════════════════════════ */
  /* ── 분양 스택 바 폭 배분 (v324) ─────────────────────────────────────
     좁은 비율(9% 등)도 막대 밖 알약으로 삐져나오지 않고 막대 안에 흰 글씨로 들어간다.
       · 0% 구간은 숨긴다.
       · 보이는 구간은 최소 34px(글씨가 그보다 넓으면 글씨 폭+6px)을 확보한다.
       · 늘어난 만큼은 넓은 구간에서 비율대로 덜어 낸다 → 세 막대가 한 줄 안에 정확히 맞는다.
     ─────────────────────────────────────────────────────────────────── */
  var PS_BAR_MIN = 34;
  function psbarLayout(sum) {
    sum = sum || $('sg5PreSaleSum');
    if (!sum) return false;
    var stack = sum.querySelector('.ig-stack');
    if (!stack) return false;
    var bar = stack.querySelector('.ig-stack-bar');
    if (!bar) return false;
    var segs = $$(':scope > i', bar);
    var spans = $$(':scope > span', sum).slice(0, 3);
    if (segs.length < 3 || spans.length < 3) return false;
    var nums = spans.map(function (s) {
      var b = s.querySelector('b');
      return b ? num(String(b.textContent).replace(/[^\d]/g, ''), 0) : 0;
    });
    var total = nums[0] + nums[1] + nums[2];
    var W = bar.clientWidth;
    if (!total || !W) return false;
    var gap = parseFloat(getComputedStyle(bar).columnGap);
    if (!isFinite(gap) || gap < 0) gap = 2;

    var vis = [];
    segs.forEach(function (s, i) {
      var p = i < 3 ? (nums[i] / total) * 100 : 0;
      if (p > 0) {
        vis.push({ el: s, share: p });
        s.style.display = '';
      } else {
        s.style.display = 'none';
        if (s.textContent) s.textContent = '';
      }
    });
    if (!vis.length) return false;

    var avail = W - gap * (vis.length - 1);
    if (avail < 12 * vis.length) return false;

    var MIN = PS_BAR_MIN;
    for (var pass = 0; pass < 3; pass++) {
      var w = vis.map(function (v) { return (v.share / 100) * avail; });
      var pinned = w.map(function (x) { return x < MIN - 0.01; });
      var need = 0;
      w.forEach(function (x, i) { if (pinned[i]) { need += MIN - x; w[i] = MIN; } });
      var guard = 0;
      while (need > 0.05 && guard++ < 16) {
        var pool = 0;
        w.forEach(function (x, i) { if (!pinned[i] && x > MIN + 0.01) pool += x - MIN; });
        if (!pool) break;
        var take = Math.min(need, pool);
        w.forEach(function (x, i) {
          if (pinned[i] || x <= MIN + 0.01) return;
          w[i] = x - take * ((x - MIN) / pool);
        });
        need -= take;
      }
      vis.forEach(function (v, i) {
        v.el.style.flex = '0 0 ' + w[i].toFixed(2) + 'px';
        v.el.style.minWidth = '0';
        v.el.style.margin = '0';
        /* v326 — v302 radiusSweep 이 3px→8px 로 깎아도 캡슐이 유지되게 인라인으로 못 박는다 */
        v.el.style.setProperty('border-radius', '999px', 'important');
        var txt = Math.round(v.share) + '%';
        if (v.el.textContent !== txt) v.el.textContent = txt;
      });
      /* 글씨가 칸보다 넓으면 그만큼 최소 폭을 키워 한 번 더 */
      var wider = 0;
      vis.forEach(function (v) {
        if (v.el.scrollWidth > v.el.clientWidth + 0.5) wider = Math.max(wider, v.el.scrollWidth + 6);
      });
      if (!wider || wider <= MIN) break;
      MIN = wider;
    }
    var box = stack.querySelector('.sg5-ps-out');
    if (box) box.style.display = 'none';
    return true;
  }
  window.SG5_PSBAR = psbarLayout;
  /* 90초 뒤 v233 감시가 끊긴 다음 구 칩을 눌러도(sumHost.innerHTML 재생성) 막대가 사라지지 않게 */
  window.SG5_PSBAR_BUILD = function () { try { return installStack(); } catch (e) { return false; } };

  function installStack() {
    var sum = $('sg5PreSaleSum');
    if (!sum) return false;
    var spans = $$('span', sum);
    if (spans.length < 3) return false;
    var nums = spans.slice(0, 3).map(function (s) {
      var b = s.querySelector('b');
      return b ? num(String(b.textContent).replace(/[^\d]/g, ''), 0) : 0;
    });
    var total = nums[0] + nums[1] + nums[2];
    if (!total) return false;
    var bar = sum.querySelector('.ig-stack');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'ig-stack';
      bar.setAttribute('role', 'img');
      bar.innerHTML = '<div class="ig-stack-bar"><i class="live"></i><i class="plan"></i><i class="done"></i></div>';
      sum.insertBefore(bar, sum.firstChild);
    }
    /* 무한 반복을 막기 위해 목표값을 달아 두고, 실제로 바뀔 때만 손댄다 */
    var key = nums.join('/');
    if (bar.getAttribute('data-key') === key) return true;
    bar.setAttribute('data-key', key);
    var bars = $$('.ig-stack-bar i', bar);
    var pcts = nums.map(function (n) { return total ? (n / total) * 100 : 0; });
    /* v324 — 폭을 px 로 직접 나눠 좁은 9%도 막대 안에 글씨로 넣는다 */
    if (!psbarLayout(sum)) {
      pcts.forEach(function (p, i) {
        if (!bars[i]) return;
        bars[i].style.flex = '0 0 ' + Math.max(p, 1.5).toFixed(2) + '%';
        bars[i].textContent = p > 0 ? Math.round(p) + '%' : '';
      });
    }
    bar.setAttribute('aria-label', '청약 중·발표 대기 ' + Math.round(pcts[0]) + '%, 분양 예정 ' + Math.round(pcts[1]) + '%, 분양완료 ' + Math.round(pcts[2]) + '%');
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     13) 총회·모의투표 — 스프링 비율 바 + 1위 글로우
     ═══════════════════════════════════════════════════════════════════ */
  function springPoll() {
    var root = $('v4PollRoot');
    if (!root) return false;
    $$('.v4-poll', root).forEach(function (card) {
      var opts = $$('.v4-poll-opt', card);
      if (!opts.length) return;
      var best = -1, bestPct = -1;
      var pcts = opts.map(function (b) {
        var el = b.querySelector('.v4-po-pct');
        var v = el ? num(String(el.textContent).replace(/[^\d.]/g, ''), 0) : 0;
        if (v > bestPct) { bestPct = v; best = opts.indexOf(b); }
        return v;
      });
      opts.forEach(function (b, i) {
        var bar = b.querySelector('.v4-po-bar');
        if (bar) {
          var pct = pcts[i];
          if (!card.__igDrawn) {
            bar.style.width = '0%';
            (function (bar2, pct2) {
              requestAnimationFrame(function () {
                requestAnimationFrame(function () { bar2.style.width = pct2 + '%'; });
              });
            })(bar, pct);
          } else {
            bar.style.width = pct + '%';
          }
        }
        b.classList.toggle('is-lead', bestPct > 0 && i === best);
      });
      card.__igDrawn = 1;
    });
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     14) 부트
     ═══════════════════════════════════════════════════════════════════ */
  function safe(name, fn) {
    try { fn(); } catch (e) { if (window.console && console.warn) console.warn('[v233] ' + name, e && e.message); }
  }

  function boot() {
    safe('css', injectCss);
    safe('info', install);
    safe('bind', bindClicks);
    safe('dsr', installDsr);
    safe('stepper', installStepper);
    safe('ring', installRing);
    safe('stack', installStack);
    safe('poll', springPoll);
    safe('walk', enhanceWalk);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 140); watchDom(); });
  } else {
    setTimeout(boot, 140);
    watchDom();
  }
  window.addEventListener('load', function () { setTimeout(boot, 220); });

  /* 늦게 그려지는 섹션·다시 그려지는 섹션을 따라간다 */
  [500, 1100, 2000, 3200, 5000, 8000].forEach(function (ms) {
    setTimeout(function () {
      safe('boot', boot);
    }, ms);
  });

  /* 분양 캘린더·모의투표는 필터/투표 때마다 다시 그려진다 */
  (function watchDynamic() {
    if (!('MutationObserver' in window)) return;
    var mo = new MutationObserver(function () {
      safe('stack', installStack);
      safe('poll', springPoll);
      safe('ring', installRing);
      safe('stepper', installStepper);
    });
    var t1 = $('sg5PreSaleSum'), t2 = $('v4PollRoot'), t3 = $('rvMy');
    if (t1) mo.observe(t1, { childList: true, subtree: true });
    if (t2) mo.observe(t2, { childList: true, subtree: true });
    if (t3) mo.observe(t3, { childList: true, subtree: true });
    setTimeout(function () { try { mo.disconnect(); } catch (e) {} }, 90000);
  })();

  window.SG5V233 = {
    version: V,
    water: water,
    myBox: myBox,
    shareCard: shareCard,
    install: install,
    dsrUpdate: dsrUpdate,
    trend: TREND,
    canvas: function (n) {
      if (n === 1) {
        var sec = $('infoGraphic');
        var c1 = sec && sec.querySelector('[data-igcard="1"]');
        var sub = document.querySelector(CARD1 + ' .ig-src');
        return card1Canvas((c1 && c1._igGauges) || readGauges(sec || document), sub ? sub.textContent.replace(/\s+/g, ' ').trim() : '');
      }
      if (n === 2) return card2Canvas(water());
      return card3Canvas();
    }
  };
})();
