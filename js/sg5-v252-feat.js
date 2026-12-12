/* ═══════════════════════════════════════════════════════════════════════════
   v252 · ④ 직방·호갱노노식 추가 기능 4종 + 깔끔한 애플 인포그래픽
   ───────────────────────────────────────────────────────────────────────────
    1) 🏫 배정 학군·통학로 & 생활편의 도보 인포그래픽  (#v252School · 홈)
    2) 📊 전세가율·실투자금·월세 수익률 계산기        (#v252Jeonse · 사업·계산)
    3) 💬 태그별 조합원 핵심 장단점 한줄평           (#v252Tags  · 홈)
    4) ⭐ 관심 평형·목표 분담금 고정 핀 + 달성 배지    (.v252-pinbar · 홈/사업 상단)

   · 수치는 모두 사이트 안에서 이미 검증된 값만 씁니다 —
     도보: 목적지와 가장 가까운 구역 경계 출발(v208) / 생활편의: 서동 557-16 에서
     카카오맵 도보 경로(2026.12.09) / 학군 규모: 어린이집포털·정비사업 통합홈(2026.10)
     시세·분양가: 국토부 실거래·2025.02 분양신청 통지 / 단계: 금정구 고시 제2024-113호
   · 전세가율·보증금·전환율은 '가정'임을 화면에 그대로 적고 조절할 수 있게 했습니다.
     확인되지 않은 학원 수 같은 수치는 넣지 않았습니다.
   · 저장하는 것은 관심 평형·목표 분담금뿐이며 localStorage 에만 남습니다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v252feat) return;
  window.__sg5v252feat = 1;

  var V = 'v252';
  var D = document;
  var PIN_KEY = 'sg5_pin_v1';
  function $(id) { return D.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function n0(n) { return Math.round(Number(n) || 0).toLocaleString(); }
  function eok(n) {
    n = Math.round(Number(n) || 0);
    var neg = n < 0; n = Math.abs(n);
    var e = Math.floor(n / 1e8), m = Math.round((n % 1e8) / 1e4);
    var s = e && m ? e + '억 ' + m.toLocaleString() + '만' : (e ? e + '억' : m.toLocaleString() + '만');
    return (neg ? '−' : '') + s;
  }
  /* "9억 4,900만" → 949000000 */
  function parseMoney(txt) {
    var t = String(txt || '').replace(/[,\s]/g, '');
    var eokM = t.match(/(\d+(?:\.\d+)?)억/);
    var manM = t.match(/억(\d+)만/) || t.match(/(\d+)만/);
    var n = 0;
    if (eokM) n += parseFloat(eokM[1]) * 1e8;
    if (manM) n += parseInt(manM[1], 10) * 1e4;
    return n;
  }

  /* 사이트의 실제 값 — 화면에 이미 찍힌 값이 있으면 그것을 우선 읽는다 */
  function baseValues() {
    var pay = 627780000, price = 949000000;
    try {
      var p1 = $('v250SpecPay'), p2 = $('v250SpecPrice');
      if (p1) { var v1 = parseMoney(p1.textContent); if (v1 > 1e8) pay = v1; }
      if (p2) { var v2 = parseMoney(p2.textContent); if (v2 > 1e8) price = v2; }
    } catch (e) {}
    return { pay: pay, price: price };
  }
  var TYPES = [
    ['59타입', 450000000, 25], ['84타입', 627780000, 34], ['99타입', 740000000, 40],
    ['116타입', 860000000, 47], ['127타입', 940000000, 51], ['95T타입', 780000000, 38], ['103T타입', 840000000, 42]
  ];
  function typeOf(price) {
    for (var i = 0; i < TYPES.length; i++) if (String(TYPES[i][1]) === String(price)) return TYPES[i];
    return TYPES[1];
  }
  function myRight() {
    try {
      var d = JSON.parse(localStorage.getItem('sg5_my_home_v1') || 'null');
      if (d && typeof d.right === 'number' && d.right > 0) return d.right;
    } catch (e) {}
    return 200000000; /* 분담금 계산기 기본 시나리오(권리가액 2억) */
  }

  var CSS = `
/* ── 공통 토큰 ───────────────────────────────────────────────────────────── */
.v252-sec {
  --v252-blue: #007AFF;
  --v252-blue-2: #5AC8FA;
  --v252-green: #34C759;
  --v252-green-ink: #1E9E4A;
  --v252-amber: #FF9F0A;
  --v252-red: #FF3B30;
  --v252-purple: #AF52DE;
  --v252-ink: var(--sky-ink, #191F28);
  --v252-ink2: var(--sky-ink-2, #4E5968);
  --v252-ink3: var(--sky-ink-3, #8B95A1);
  --v252-card: var(--sky-card, #FFFFFF);
  --v252-soft: var(--sky-card-2, #F7F8FA);
  --v252-line: var(--sky-line, #EEF1F4);
  --v252-line2: var(--sky-line-2, #F2F4F6);
  --v252-ease: cubic-bezier(.22, 1, .36, 1);
}
.v252-sec .v252-hd { margin: 0 0 14px; }
.v252-kicker {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 3px 9px; border-radius: 999px;
  background: rgba(0, 122, 255, .09); color: var(--v252-blue);
  font-size: .62rem; font-weight: 800; letter-spacing: -0.01em;
}
:root[data-theme="dark"] .v252-kicker { background: rgba(90, 200, 250, .14); color: #7FC8FF; }
html:root[data-theme] body .v252-sec > h2,
html:root[data-theme] body .v252-h2,
html:root body .v252-sec > h2 {
  margin: 9px 0 6px !important; font-size: 1.22rem !important; line-height: 1.36 !important;
  color: var(--v252-ink) !important;
  letter-spacing: -0.028em !important; font-weight: 700 !important; word-break: keep-all;
}
.v252-dek {
  margin: 0; font-size: .755rem; line-height: 1.62; color: var(--v252-ink3);
  word-break: keep-all; letter-spacing: -0.012em;
}
.v252-dek b { color: var(--v252-ink2); font-weight: 600; }
.v252-src { margin: 10px 0 0; font-size: .6rem; line-height: 1.55; color: var(--v252-ink3); word-break: keep-all; }

/* ── 1) 학군·생활편의 ─────────────────────────────────────────────────── */
.v252-legend { display: flex; flex-wrap: wrap; gap: 4px 10px; margin: 0 0 10px; }
.v252-legend span { display: inline-flex; align-items: center; gap: 4px; font-size: .62rem; font-weight: 700; color: var(--v252-ink3); }
.v252-dot { width: 7px; height: 7px; border-radius: 99px; display: inline-block; }
.v252-dot.e { background: var(--v252-blue); }
.v252-dot.m { background: var(--v252-green); }
.v252-dot.h { background: var(--v252-purple); }
.v252-dot.f { background: var(--v252-amber); }

.v252-bars { display: grid; gap: 7px; }
.v252-bar {
  display: grid; grid-template-columns: 66px 1fr 62px; align-items: center; gap: 9px;
  padding: 7px 10px; border-radius: 12px; background: var(--v252-soft); border: 1px solid transparent;
}
:root[data-theme="dark"] .v252-bar { background: var(--sky-card-3, #232B33); }
.v252-bar-k { display: inline-flex; align-items: center; gap: 5px; font-size: .72rem; font-weight: 700; color: var(--v252-ink); letter-spacing: -0.02em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.v252-track { position: relative; height: 8px; border-radius: 99px; background: rgba(120, 120, 128, .14); overflow: hidden; }
:root[data-theme="dark"] .v252-track { background: rgba(255, 255, 255, .12); }
.v252-track i {
  position: absolute; left: 0; top: 0; bottom: 0; width: var(--w, 0%);
  border-radius: 99px; background: linear-gradient(90deg, #0A84FF, #5AC8FA);
  transform-origin: left center; animation: v252grow .62s var(--v252-ease) both;
}
.v252-bar.m .v252-track i { background: linear-gradient(90deg, #2FB457, #7BE495); }
.v252-bar.h .v252-track i { background: linear-gradient(90deg, #9B51E0, #C89BFF); }
.v252-bar.f .v252-track i { background: linear-gradient(90deg, #FF9F0A, #FFD37A); }
.v252-bar b {
  justify-self: end; display: inline-flex; align-items: baseline; gap: 3px;
  font-size: .82rem; font-weight: 700; color: var(--v252-ink); letter-spacing: -0.02em;
}
.v252-bar b em { font-style: normal; font-size: .58rem; font-weight: 600; color: var(--v252-ink3); }
@keyframes v252grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@media (prefers-reduced-motion: reduce) { .v252-track i { animation: none; } }

.v252-caps { display: flex; flex-wrap: wrap; gap: 6px; margin: 12px 0 0; }
.v252-cap {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 5px 10px; border-radius: 999px;
  background: var(--v252-soft); border: 1px solid var(--v252-line);
  font-size: .66rem; font-weight: 700; color: var(--v252-ink2); letter-spacing: -0.015em;
}
:root[data-theme="dark"] .v252-cap { background: #1D242B; border-color: #2A323B; }
.v252-cap b { color: var(--v252-blue); font-weight: 700; }

.v252-tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; margin-top: 12px; }
.v252-tile {
  padding: 11px 10px 10px; border-radius: 14px; background: var(--v252-card);
  border: 1px solid var(--v252-line); box-shadow: 0 1px 2px rgba(17, 24, 39, .04);
  min-width: 0;
}
:root[data-theme="dark"] .v252-tile { background: #171C22; border-color: #262D35; box-shadow: none; }
.v252-tile-k { display: flex; align-items: center; gap: 4px; font-size: .6rem; font-weight: 700; color: var(--v252-ink3); letter-spacing: -0.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.v252-tile b { display: block; margin: 5px 0 1px; font-size: 1.02rem; font-weight: 700; color: var(--v252-ink); letter-spacing: -0.03em; }
.v252-tile b em { font-style: normal; font-size: .58rem; font-weight: 600; color: var(--v252-ink3); margin-left: 2px; }
.v252-tile-s { display: block; font-size: .58rem; font-weight: 600; color: var(--v252-ink3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.v252-counts { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--v252-line); }
.v252-count {
  flex: 1 1 60px; min-width: 56px; text-align: center; padding: 7px 4px; border-radius: 11px; background: var(--v252-soft);
}
:root[data-theme="dark"] .v252-count { background: #1D242B; }
.v252-count b { display: block; font-size: .92rem; font-weight: 700; color: var(--v252-ink); letter-spacing: -0.02em; }
.v252-count span { font-size: .56rem; font-weight: 600; color: var(--v252-ink3); }

/* ── 2) 전세가율·실투자금·월세 수익률 ─────────────────────────────────── */
.v252-kpis { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin: 0 0 12px; }
.v252-kpi {
  padding: 11px 12px; border-radius: 14px; background: var(--v252-soft); border: 1px solid transparent;
  min-width: 0;
}
:root[data-theme="dark"] .v252-kpi { background: #1D242B; }
.v252-kpi span { display: block; font-size: .6rem; font-weight: 700; color: var(--v252-ink3); letter-spacing: -0.01em; }
.v252-kpi b { display: block; margin-top: 3px; font-size: 1.02rem; font-weight: 700; color: var(--v252-ink); letter-spacing: -0.03em; }
.v252-kpi.is-key { background: rgba(0, 122, 255, .07); }
:root[data-theme="dark"] .v252-kpi.is-key { background: rgba(10, 132, 255, .14); }
.v252-kpi.is-key b { color: var(--v252-blue); }
:root[data-theme="dark"] .v252-kpi.is-key b { color: #6FB4FF; }

.v252-gauge { margin: 0 0 14px; }
.v252-gauge-h { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 7px; }
.v252-gauge-h b { font-size: .74rem; font-weight: 700; color: var(--v252-ink); letter-spacing: -0.02em; }
.v252-gauge-h i { font-style: normal; font-size: 1.06rem; font-weight: 700; color: var(--v252-blue); letter-spacing: -0.03em; }
.v252-gauge-track {
  position: relative; height: 12px; border-radius: 99px; overflow: hidden;
  background: rgba(120, 120, 128, .16);
}
:root[data-theme="dark"] .v252-gauge-track { background: rgba(255, 255, 255, .14); }
.v252-gauge-fill {
  position: absolute; left: 0; top: 0; bottom: 0; width: 0;
  border-radius: 99px; background: linear-gradient(90deg, #0A84FF, #64D2FF);
  transition: width .34s var(--v252-ease);
}
.v252-gauge-mk { position: absolute; top: -3px; bottom: -3px; width: 2px; background: #fff; box-shadow: 0 0 0 1px rgba(0,0,0,.14); opacity: .9; }
.v252-gauge-ft { display: flex; justify-content: space-between; margin-top: 5px; font-size: .58rem; font-weight: 600; color: var(--v252-ink3); }

.v252-slider { margin: 0 0 12px; }
.v252-slider-h { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 4px; }
.v252-slider-h span { font-size: .68rem; font-weight: 700; color: var(--v252-ink2); letter-spacing: -0.015em; }
.v252-slider-h b { font-size: .8rem; font-weight: 700; color: var(--v252-blue); letter-spacing: -0.02em; }
.v252-slider input[type="range"] {
  -webkit-appearance: none; appearance: none; width: 100%; height: 26px; background: transparent; margin: 0;
}
.v252-slider input[type="range"]::-webkit-slider-runnable-track {
  height: 6px; border-radius: 99px;
  background: linear-gradient(90deg, #0A84FF var(--p, 60%), rgba(120,120,128,.18) var(--p, 60%));
}
.v252-slider input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none; width: 22px; height: 22px; margin-top: -8px; border-radius: 50%;
  background: #fff; border: none; box-shadow: 0 1px 4px rgba(0,0,0,.22), 0 0 0 .5px rgba(0,0,0,.06);
  cursor: pointer;
}
.v252-slider input[type="range"]::-moz-range-track { height: 6px; border-radius: 99px; background: rgba(120,120,128,.18); }
.v252-slider input[type="range"]::-moz-range-progress { height: 6px; border-radius: 99px; background: #0A84FF; }
.v252-slider input[type="range"]::-moz-range-thumb { width: 22px; height: 22px; border: none; border-radius: 50%; background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,.22); }
.v252-slider-f { display: flex; justify-content: space-between; margin-top: -2px; font-size: .55rem; font-weight: 600; color: var(--v252-ink3); }

.v252-res { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-top: 12px; }
.v252-res-c { padding: 10px 11px; border-radius: 13px; background: var(--v252-soft); min-width: 0; }
:root[data-theme="dark"] .v252-res-c { background: #1D242B; }
.v252-res-c span { display: block; font-size: .59rem; font-weight: 700; color: var(--v252-ink3); }
.v252-res-c b { display: block; margin-top: 2px; font-size: .96rem; font-weight: 700; color: var(--v252-ink); letter-spacing: -0.03em; }
.v252-res-c.is-key { background: rgba(0, 122, 255, .07); }
:root[data-theme="dark"] .v252-res-c.is-key { background: rgba(10, 132, 255, .14); }
.v252-res-c.is-key b { color: var(--v252-blue); }
:root[data-theme="dark"] .v252-res-c.is-key b { color: #6FB4FF; }
.v252-res-c.is-ok b { color: var(--v252-green-ink); }
:root[data-theme="dark"] .v252-res-c.is-ok b { color: #4ADE80; }
.v252-res-c i { display: block; font-style: normal; margin-top: 1px; font-size: .55rem; font-weight: 600; color: var(--v252-ink3); }

/* ── 3) 태그별 장단점 ────────────────────────────────────────────────── */
.v252-tagchips { display: flex; gap: 5px; overflow-x: auto; margin: 0 -2px 12px; padding: 2px 2px 4px; scrollbar-width: none; }
.v252-tagchips::-webkit-scrollbar { display: none; }
.v252-tagchip {
  flex: 0 0 auto; padding: 6px 12px; border-radius: 999px; border: 1px solid var(--v252-line);
  background: var(--v252-card); color: var(--v252-ink2); font: inherit; font-size: .68rem; font-weight: 700;
  letter-spacing: -0.015em; cursor: pointer; -webkit-tap-highlight-color: transparent;
  transition: background .18s ease, color .18s ease, transform .18s ease;
}
.v252-tagchip:active { transform: scale(.96); }
.v252-tagchip.is-on { background: var(--v252-ink); color: #fff; border-color: transparent; }
:root[data-theme="dark"] .v252-tagchip { background: #1D242B; border-color: #2A323B; color: #C7D0DB; }
:root[data-theme="dark"] .v252-tagchip.is-on { background: #F2F5F9; color: #10151B; }
.v252-taglist { display: grid; gap: 7px; }
.v252-tagcard {
  padding: 11px 12px; border-radius: 14px; background: var(--v252-card);
  border: 1px solid var(--v252-line); box-shadow: 0 1px 2px rgba(17,24,39,.04);
  animation: v252fade .28s var(--v252-ease) both;
}
:root[data-theme="dark"] .v252-tagcard { background: #171C22; border-color: #262D35; box-shadow: none; }
@keyframes v252fade { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
.v252-tagcard-h { display: flex; align-items: center; gap: 6px; margin-bottom: 6px; }
.v252-tagcard-h .v252-dot { width: 8px; height: 8px; }
.v252-tagcard-h b { font-size: .76rem; font-weight: 700; color: var(--v252-ink); letter-spacing: -0.02em; }
.v252-tagcard-h em { font-style: normal; margin-left: auto; font-size: .57rem; font-weight: 700; color: var(--v252-ink3); }
.v252-tagline { display: flex; gap: 6px; margin: 3px 0 0; font-size: .68rem; line-height: 1.55; color: var(--v252-ink2); word-break: keep-all; letter-spacing: -0.012em; }
.v252-tagline b { flex: 0 0 auto; font-weight: 700; }
.v252-tagline.pro b { color: var(--v252-green-ink); }
.v252-tagline.con b { color: var(--v252-amber); }
:root[data-theme="dark"] .v252-tagline.pro b { color: #4ADE80; }

/* ── 4) 관심 평형 핀 ─────────────────────────────────────────────────── */
.v252-pinbar {
  display: block; width: 100%; text-align: left; margin: 0 0 12px; padding: 12px 13px;
  border-radius: 16px; border: 1px solid rgba(0, 122, 255, .18);
  background: linear-gradient(180deg, rgba(0,122,255,.07), rgba(0,122,255,.02));
  color: inherit; font: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent;
  transition: transform .2s var(--v252-ease);
}
.v252-pinbar:active { transform: scale(.988); }
:root[data-theme="dark"] .v252-pinbar { border-color: rgba(90,200,250,.24); background: linear-gradient(180deg, rgba(10,132,255,.16), rgba(10,132,255,.05)); }
.v252-pinbar-top { display: flex; align-items: center; gap: 6px; margin-bottom: 5px; }
.v252-pinbar-top .star { font-size: .86rem; line-height: 1; }
.v252-pinbar-top b { font-size: .72rem; font-weight: 700; color: var(--v252-ink); letter-spacing: -0.02em; }
.v252-pinbar-top .v252-pin-go { margin-left: auto; font-size: .6rem; font-weight: 700; color: var(--v252-blue); }
.v252-pinbar-line { display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap; }
.v252-pinbar-line strong { font-size: 1.02rem; font-weight: 700; color: var(--v252-ink); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.v252-pinbar-line span { font-size: .62rem; font-weight: 600; color: var(--v252-ink3); }
.v252-pinbar-gauge { position: relative; height: 6px; border-radius: 99px; background: rgba(120,120,128,.16); overflow: hidden; margin: 8px 0 5px; }
:root[data-theme="dark"] .v252-pinbar-gauge { background: rgba(255,255,255,.14); }
.v252-pinbar-gauge i { position: absolute; left: 0; top: 0; bottom: 0; width: 0; border-radius: 99px; background: linear-gradient(90deg,#0A84FF,#64D2FF); transition: width .4s var(--v252-ease); }
.v252-pinbar.is-ok { border-color: rgba(52,199,89,.3); background: linear-gradient(180deg, rgba(52,199,89,.1), rgba(52,199,89,.02)); }
.v252-pinbar.is-ok .v252-pinbar-gauge i { background: linear-gradient(90deg,#2FB457,#7BE495); }
.v252-pinbar.is-ok .v252-pinbar-top .v252-pin-go { color: var(--v252-green-ink); }
.v252-pin-foot { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: .58rem; font-weight: 600; color: var(--v252-ink3); }
.v252-pin-foot b { font-weight: 700; color: var(--v252-ink2); }
.v252-pinbar .v252-badge-ok {
  display: inline-flex; align-items: center; gap: 3px; padding: 2px 7px; border-radius: 99px;
  background: rgba(52,199,89,.14); color: var(--v252-green-ink); font-size: .56rem; font-weight: 800;
}

/* ── 핀 설정 시트 ────────────────────────────────────────────────────── */
.v252-sheet { position: fixed; inset: 0; z-index: 9610; display: flex; align-items: flex-end; justify-content: center; }
.v252-sheet[hidden] { display: none; }
.v252-sheet-bg { position: absolute; inset: 0; background: rgba(10, 15, 22, .42); -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px); opacity: 0; transition: opacity .24s ease; }
.v252-sheet.is-open .v252-sheet-bg { opacity: 1; }
.v252-sheet-card {
  position: relative; width: 100%; max-width: 520px; max-height: 88vh; overflow-y: auto;
  padding: 8px 18px calc(20px + env(safe-area-inset-bottom, 0px));
  border-radius: 24px 24px 0 0; background: var(--v252-card, #fff); color: var(--v252-ink, #191F28);
  box-shadow: 0 -8px 40px rgba(15, 23, 42, .22);
  transform: translateY(22px); opacity: 0; transition: transform .32s cubic-bezier(.22,1,.36,1), opacity .24s ease;
}
:root[data-theme="dark"] .v252-sheet-card { background: #171C22; color: #E9EDF2; }
.v252-sheet.is-open .v252-sheet-card { transform: none; opacity: 1; }
.v252-grab { display: block; width: 38px; height: 4px; margin: 2px auto 12px; border-radius: 99px; background: rgba(120,120,128,.4); }
.v252-sheet-h { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
.v252-sheet-h b { font-size: 1.02rem; font-weight: 700; letter-spacing: -0.028em; }
.v252-sheet-x { margin-left: auto; width: 30px; height: 30px; border: 0; border-radius: 50%; background: rgba(120,120,128,.14); color: inherit; font-size: .9rem; cursor: pointer; }
.v252-sheet-p { margin: 0 0 14px; font-size: .7rem; line-height: 1.6; color: #8B95A1; word-break: keep-all; }
.v252-pintypes { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; }
.v252-ptype {
  padding: 8px 13px; border-radius: 12px; border: 1px solid rgba(120,120,128,.24); background: transparent;
  color: inherit; font: inherit; font-size: .76rem; font-weight: 700; cursor: pointer;
}
.v252-ptype.is-on { background: #007AFF; border-color: #007AFF; color: #fff; }
.v252-pininput { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.v252-pininput label { flex: 0 0 auto; font-size: .72rem; font-weight: 700; color: #4E5968; }
:root[data-theme="dark"] .v252-pininput label { color: #B7C0CB; }
.v252-pininput input {
  flex: 1 1 auto; min-width: 0; height: 44px; padding: 0 12px; border-radius: 12px;
  border: 1px solid rgba(120,120,128,.28); background: rgba(120,120,128,.06); color: inherit;
  font: inherit; font-size: .92rem; font-weight: 700; text-align: right; font-variant-numeric: tabular-nums;
}
.v252-pininput span { flex: 0 0 auto; font-size: .72rem; font-weight: 700; color: #8B95A1; }
.v252-pin-hint { margin: 0 0 14px; font-size: .62rem; line-height: 1.5; color: #8B95A1; }
.v252-pin-acts { display: flex; gap: 8px; }
.v252-pin-acts button {
  flex: 1 1 0; height: 46px; border-radius: 14px; border: 0; font: inherit; font-size: .82rem; font-weight: 700; cursor: pointer;
}
.v252-pin-save { background: #007AFF; color: #fff; }
.v252-pin-del { flex: 0 0 34%; background: rgba(120,120,128,.14); color: inherit; }
.v252-pin-msg { min-height: 1.1em; margin: 8px 0 0; font-size: .66rem; font-weight: 700; color: #007AFF; }

/* 글자 크기 '크게/아주 크게'(zoom 1.13·1.26)에서도 금액이 한 줄에 서게 */
html[data-sg5-fs="large"] body .v252-kpi b,
html[data-sg5-fs="xlarge"] body .v252-kpi b {
  font-size: .84rem !important; letter-spacing: -0.045em; white-space: nowrap;
}
html[data-sg5-fs="large"] body .v252-res-c b,
html[data-sg5-fs="xlarge"] body .v252-res-c b {
  font-size: .82rem !important; letter-spacing: -0.045em; white-space: nowrap;
}
html[data-sg5-fs="large"] body .v252-tile b,
html[data-sg5-fs="xlarge"] body .v252-tile b { font-size: .88rem !important; }
html[data-sg5-fs="xlarge"] body .v252-bar { grid-template-columns: 54px 1fr 54px; gap: 6px; padding: 6px 8px; }
html[data-sg5-fs="xlarge"] body .v252-bar b { font-size: .74rem !important; }
html[data-sg5-fs="xlarge"] body .v252-pinbar-line strong { font-size: .9rem !important; }

@media (max-width: 360px) {
  .v252-tiles { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 5px; }
  .v252-tile { padding: 9px 7px; }
  .v252-tile b { font-size: .92rem; }
  .v252-bar { grid-template-columns: 58px 1fr 54px; gap: 7px; padding: 6px 8px; }
  .v252-bar b { font-size: .76rem; }
  .v252-kpis, .v252-res { grid-template-columns: 1fr 1fr; }
}
`;

  function injectCss() {
    var el = $('sg5V252FeatCss');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V252FeatCss';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== V) { el.textContent = CSS; el.setAttribute('data-v', V); }
  }

  /* ══════════════════════════════════════════════════════════════════════
     1) 학군 · 통학로 · 생활편의
     ══════════════════════════════════════════════════════════════════════ */
  var SCHOOL_ROWS = [
    ['서명초', 'e', 2, '100m · 평지'],
    ['동현중', 'm', 6, '400m · 내리막'],
    ['서동초', 'e', 7, '400m · 평지'],
    ['내성고', 'h', 12, '700m · 완만'],
    ['금정고', 'h', 14, '800m · 평지'],
    ['금사중', 'm', 16, '1.0km · 오르막']
  ];

  function buildSchool() {
    if ($('v252School')) return;
    var host = $('walkCommute');
    if (!host || !host.parentElement) return;

    var max = 18;
    var bars = SCHOOL_ROWS.map(function (r) {
      var w = Math.max(8, Math.round(r[2] / max * 100));
      return '<div class="v252-bar ' + r[1] + '">' +
        '<span class="v252-bar-k"><i class="v252-dot ' + r[1] + '"></i>' + r[0] + '</span>' +
        '<span class="v252-track" role="img" aria-label="' + r[0] + ' 도보 ' + r[2] + '분"><i style="--w:' + w + '%"></i></span>' +
        '<b>' + r[2] + '분<em>' + esc(r[3].split(' · ')[0]) + '</em></b></div>';
    }).join('');

    var sec = D.createElement('section');
    sec.className = 'section v252-sec';
    sec.id = 'v252School';
    sec.setAttribute('aria-labelledby', 'v252SchoolT');
    sec.innerHTML =
      '<div class="v252-hd">' +
        '<span class="v252-kicker">🏫 배정 학군 · 통학로 · 생활편의</span>' +
        '<h2 id="v252SchoolT">걸어서 몇 분 — 학교와 장보는 길</h2>' +
        '<p class="v252-dek">목적지와 <b>가장 가까운 구역 경계</b>에서 출발한 도보 시간입니다. ' +
        '생활편의 3곳은 구역 안 주소(<b>서동 557-16</b>)에서 카카오맵 도보 경로로 쟀습니다.</p>' +
      '</div>' +
      '<div class="v252-legend"><span><i class="v252-dot e"></i>초등</span><span><i class="v252-dot m"></i>중등</span><span><i class="v252-dot h"></i>고등</span></div>' +
      '<div class="v252-bars">' + bars + '</div>' +
      '<div class="v252-tiles">' +
        '<div class="v252-tile"><span class="v252-tile-k"><i class="v252-dot f"></i>약국</span><b>4<em>분</em></b><span class="v252-tile-s">성경약국 · 0.3km</span></div>' +
        '<div class="v252-tile"><span class="v252-tile-k"><i class="v252-dot f"></i>마트</span><b>7<em>분</em></b><span class="v252-tile-s">엘마트 · 0.5km</span></div>' +
        '<div class="v252-tile"><span class="v252-tile-k"><i class="v252-dot f"></i>병원</span><b>11<em>분</em></b><span class="v252-tile-s">세운병원 · 0.7km</span></div>' +
      '</div>' +
      '<div class="v252-counts" role="group" aria-label="주변 학군 규모">' +
        '<div class="v252-count"><b>3</b><span>초등학교</span></div>' +
        '<div class="v252-count"><b>2</b><span>중학교</span></div>' +
        '<div class="v252-count"><b>4</b><span>도서관</span></div>' +
        '<div class="v252-count"><b>7</b><span>어린이집</span></div>' +
        '<div class="v252-count"><b>6</b><span>유치원</span></div>' +
      '</div>' +
      '<p class="v252-src">도보: 카카오맵 도보 경로(2026.12.06) · 생활편의: 카카오맵 도보 경로(2026.12.09, 출발 서동 557-16) · ' +
      '학군 규모: 부산시 정비사업 통합홈페이지 · 어린이집포털(2026.10.31). 배정 학교는 통학구역에 따라 달라질 수 있습니다.</p>';

    host.insertAdjacentElement('afterend', sec);
  }

  /* ══════════════════════════════════════════════════════════════════════
     2) 전세가율 · 실투자금 · 월세 수익률
     ══════════════════════════════════════════════════════════════════════ */
  var J = { ratio: 62, dep: 45, conv: 5.0 };

  function buildJeonse() {
    if ($('v252Jeonse')) return;
    var anchor = $('fundPlan');
    if (!anchor || !anchor.parentElement) return;
    var b = baseValues();

    var sec = D.createElement('section');
    sec.className = 'section v252-sec';
    sec.id = 'v252Jeonse';
    sec.setAttribute('aria-labelledby', 'v252JeonseT');
    sec.innerHTML =
      '<div class="v252-hd">' +
        '<span class="v252-kicker">📊 전세가율 · 실투자금 · 월세 수익률</span>' +
        '<h2 id="v252JeonseT">전세 끼고 사면 내 돈은 얼마, 월세 수익률은?</h2>' +
        '<p class="v252-dek">84㎡ <b>조합원가 ' + eok(b.pay) + '</b> · <b>시세 ' + eok(b.price) + '</b> 기준. ' +
        '전세가율과 보증금은 <b>가정값</b>이며 슬라이더로 바꿔 볼 수 있습니다.</p>' +
      '</div>' +
      '<div class="v252-kpis">' +
        '<div class="v252-kpi"><span>내 취득가(조합원가)</span><b id="v252jPay">' + eok(b.pay) + '</b></div>' +
        '<div class="v252-kpi"><span>84㎡ 시세</span><b id="v252jPrice">' + eok(b.price) + '</b></div>' +
      '</div>' +
      '<div class="v252-gauge">' +
        '<div class="v252-gauge-h"><b>전세가율</b><i id="v252jRatio">62%</i></div>' +
        '<div class="v252-gauge-track"><span class="v252-gauge-fill" id="v252jGauge"></span></div>' +
        '<div class="v252-gauge-ft"><span>전세가 <b id="v252jJeonse">—</b></span><span>시세의 50~80%</span></div>' +
      '</div>' +
      '<div class="v252-slider">' +
        '<div class="v252-slider-h"><span>전세가율 조정</span><b id="v252jRatioV">62%</b></div>' +
        '<input type="range" id="v252jRatioR" min="50" max="80" step="1" value="62" aria-label="전세가율" />' +
        '<div class="v252-slider-f"><span>50%</span><span>80%</span></div>' +
      '</div>' +
      '<div class="v252-slider">' +
        '<div class="v252-slider-h"><span>월세 놓을 때 보증금</span><b id="v252jDepV">시세의 45%</b></div>' +
        '<input type="range" id="v252jDepR" min="20" max="62" step="1" value="45" aria-label="보증금 비율" />' +
        '<div class="v252-slider-f"><span>20%</span><span>전세가율까지</span></div>' +
      '</div>' +
      '<div class="v252-res">' +
        '<div class="v252-res-c"><span>전세보증금</span><b id="v252jDep">—</b><i>전세 놓고 살 때</i></div>' +
        '<div class="v252-res-c is-key"><span>실투자금</span><b id="v252jReal">—</b><i>취득가 − 보증금</i></div>' +
        '<div class="v252-res-c"><span>예상 월세</span><b id="v252jRent">—</b><i id="v252jRentSub">전환율 5% 가정</i></div>' +
        '<div class="v252-res-c is-ok"><span>월세 수익률</span><b id="v252jYield">—</b><i>연 월세 ÷ 실투자금</i></div>' +
      '</div>' +
      '<p class="v252-src">시세·분양가: 국토교통부 실거래가(2026.11) · 2025.02 분양신청 통지. ' +
      '전세가율·보증금·전환율은 <b>조합원이 조정하는 가정</b>이며 실제 전세·월세 시세는 국토부 전월세 실거래와 인근 중개소로 확인해 주세요. ' +
      '취득세·이주비 이자·공실·중개보수는 넣지 않았습니다.</p>';

    anchor.parentElement.insertBefore(sec, anchor);

    var rR = $('v252jRatioR'), dR = $('v252jDepR');
    function paint() {
      var vals = baseValues();
      var pay = vals.pay, price = vals.price;
      var jeonse = Math.round(price * J.ratio / 100);
      var dep = Math.round(price * J.dep / 100);
      if (dep > jeonse) { dep = jeonse; }
      var real = Math.max(0, pay - dep);
      var rentGap = Math.max(0, jeonse - dep);
      var rent = Math.round(rentGap * (J.conv / 100) / 12);
      var yieldPct = real > 0 ? (rent * 12 / real * 100) : 0;

      if ($('v252jRatio')) $('v252jRatio').textContent = J.ratio + '%';
      if ($('v252jRatioV')) $('v252jRatioV').textContent = J.ratio + '%';
      if ($('v252jJeonse')) $('v252jJeonse').textContent = eok(jeonse) + ' 원';
      if ($('v252jGauge')) $('v252jGauge').style.width = J.ratio + '%';
      if ($('v252jDepV')) $('v252jDepV').textContent = '시세의 ' + J.dep + '%';
      if ($('v252jDep')) $('v252jDep').textContent = eok(dep) + ' 원';
      if ($('v252jReal')) $('v252jReal').textContent = eok(real) + ' 원';
      if ($('v252jRent')) $('v252jRent').textContent = rent > 0 ? n0(Math.round(rent / 1e4)) + '만 원' : '0원';
      if ($('v252jYield')) $('v252jYield').textContent = real > 0 ? yieldPct.toFixed(1) + '%' : '—';
      if ($('v252jRentSub')) $('v252jRentSub').textContent = rent > 0 ? '전환율 ' + J.conv.toFixed(1) + '% 가정' : '전세와 같아 월세 없음';
      if (rR) { rR.style.setProperty('--p', ((J.ratio - 50) / 30 * 100) + '%'); }
      if (dR) {
        dR.max = String(J.ratio);
        dR.style.setProperty('--p', ((J.dep - 20) / Math.max(1, J.ratio - 20) * 100) + '%');
      }
    }
    if (rR) rR.addEventListener('input', function () {
      J.ratio = parseInt(rR.value, 10) || 62;
      if (J.dep > J.ratio) { J.dep = J.ratio; if (dR) dR.value = String(J.dep); }
      paint();
    });
    if (dR) dR.addEventListener('input', function () {
      J.dep = Math.min(parseInt(dR.value, 10) || 45, J.ratio);
      paint();
    });
    paint();
  }

  /* ══════════════════════════════════════════════════════════════════════
     3) 태그별 핵심 장단점
     ══════════════════════════════════════════════════════════════════════ */
  var TAGS = [
    { k: 'traffic', t: '교통', dot: 'e' },
    { k: 'school', t: '학군', dot: 'm' },
    { k: 'sun', t: '일조', dot: 'f' },
    { k: 'product', t: '상품', dot: 'h' },
    { k: 'biz', t: '사업성', dot: 'e' },
    { k: 'life', t: '생활', dot: 'f' }
  ];
  var CARDS = [
    { tag: 'traffic', title: '4호선 서동역 400m', pro: '동쪽 경계에서 도보 7분·평지. 서면 방면 189번 버스도 구역 북쪽 정류장에서 탑니다.', con: '서쪽·중앙 블록은 서동역까지 1.2km·18분이고, 돌아오는 길은 오르막입니다.', src: '카카오맵 도보 경로 · v208 실측', go: 'location', after: 'station', goLabel: '지도에서 보기' },
    { tag: 'school', title: '서명초 100m · 동현중 400m', pro: '서명초는 구역 서쪽 경계와 명서로 하나를 사이에 둔 바로 옆 학교(2분)입니다.', con: '배정 학교는 통학구역에 따라 달라질 수 있어 입주 전 교육지원청 확인이 필요합니다.', src: '카카오맵 도보 경로 · 통학구역 안내', go: 'location', after: 'edu', goLabel: '지도에서 보기' },
    { tag: 'sun', title: '동·층별 겨울 일조를 3D로', pro: '블록·동·층을 골라 지금 햇빛과 하루 일조 시간을 바로 확인할 수 있습니다.', con: '2026.08 설계변경안 배치도를 기준으로 계산한 값이라 확정 배치와 다를 수 있습니다.', src: '2026.08 설계변경안 배치도', go: 'sun3d', goLabel: '3D 일조 확인' },
    { tag: 'product', title: '28개동 3,802세대', pro: '지하 7층~지상 49층, 포스코이앤씨·GS건설 컨소시엄 시공입니다.', con: '준공·입주 시점은 관리처분과 착공 일정에 따라 달라집니다.', src: '사업시행계획인가 고시', go: 'progress', goLabel: '사업 현황 보기' },
    { tag: 'biz', title: '84 안전마진 +3억 2,122만', pro: '조합원가 6억 2,778만과 시세 9억 4,900만을 비교하면 취득가 대비 +51.2% 수준입니다.', con: '시세·공사비가 움직이면 달라지고, 취득세·이주비 이자·금융비용은 빼지 않은 값입니다.', src: '국토부 실거래 2026.11 · 안전마진 카드', go: 'safetyMargin', goLabel: '계산기에서 보기' },
    { tag: 'life', title: '약국 4분 · 마트 7분', pro: '성경약국 0.3km·4분, 엘마트 미로시장점 0.5km·7분, 세운병원 0.7km·11분입니다.', con: '서동로는 폭 10m 2차선 옛 고갯길이라 등하교·장보기 시간대 차량 통행에 주의가 필요합니다.', src: '카카오맵 도보 2026.12.09 (서동 557-16 출발)', go: 'location', goLabel: '지도에서 보기' }
  ];

  /* v310 · 카드를 누르면 그 내용을 실제로 확인하는 화면으로 간다 (#16070)
     교통·학군·생활 → 2D 지도(입지 지도), 일조 → 3D 일조, 상품 → 사업 현황, 사업성 → 안전마진 계산기.
     지도로 갈 때는 볼 항목(역·학군)을 그 자리에서 함께 켜 둔다. */
  function tagJump(id, after) {
    if (!id) return;
    try {
      if (typeof window.sg5JumpTo === 'function') window.sg5JumpTo(id, { flash: true, exitSearch: true });
      else {
        var el = D.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      if (typeof window.sg5V310Toast === 'function') window.sg5V310Toast('확인 화면으로 이동했습니다');
    } catch (e) {}
    if (id !== 'location') return;
    setTimeout(function () {
      try {
        var site = D.getElementById('umTabSite');
        if (site && site.getAttribute('aria-pressed') !== 'true') site.click();
        if (after === 'station') {
          var st = D.querySelector('[data-um-layer="station"]');
          if (st && st.getAttribute('aria-pressed') !== 'true') st.click();
        }
        if (after === 'edu') {
          var hk = D.getElementById('umHakgunBtn');
          if (hk && hk.getAttribute('aria-expanded') !== 'true') hk.click();
        }
      } catch (e) {}
    }, 640);
  }

  /* v323 (2026-12-12 사용자 요청) — '태그로 한눈에 · 조합원이 먼저 봐야 할 장점과 유의점' 카드는 뺐다.
     다시 살리려면 SHOW_TAGS 를 true 로. */
  var SHOW_TAGS = false;

  function buildTags() {
    var oldTags = $('v252Tags');
    if (oldTags && oldTags.parentNode) oldTags.parentNode.removeChild(oldTags);
    if (!SHOW_TAGS) return;
    if ($('v252Tags')) return;
    var host = D.querySelector('#pane-home .an-stats');
    var before = D.getElementById('sg5TickerBar');
    if (!host && !before) return;

    var chips = '<button class="v252-tagchip is-on" type="button" data-v252tag="all" aria-pressed="true">전체</button>' +
      TAGS.map(function (g) {
        return '<button class="v252-tagchip" type="button" data-v252tag="' + g.k + '" aria-pressed="false">' + g.t + '</button>';
      }).join('');

    var sec = D.createElement('section');
    sec.className = 'section v252-sec';
    sec.id = 'v252Tags';
    sec.setAttribute('aria-labelledby', 'v252TagsT');
    sec.innerHTML =
      '<div class="v252-hd">' +
        '<span class="v252-kicker">💬 태그로 한눈에</span>' +
        '<h2 id="v252TagsT">조합원이 먼저 봐야 할 장점과 유의점</h2>' +
        '<p class="v252-dek">사이트에 실린 <b>확인된 수치</b>만 골라 태그별로 묶었습니다. 태그를 누르면 그 항목만, <b>카드를 누르면 확인하는 화면으로 바로</b> 갑니다.</p>' +
      '</div>' +
      '<div class="v252-tagchips" role="group" aria-label="태그 선택">' + chips + '</div>' +
      '<div class="v252-taglist" id="v252TagList"></div>' +
      '<p class="v252-src">각 카드의 출처는 카드 안에 적었습니다. 확정 금액·일정은 관리처분계획(안)과 개별 통지서를 따릅니다.</p>';

    /* v310 — 원래 '단지 정보. 숫자로 보기.' 카드 뒤에 섰다. 그 카드를 지웠으니(v310)
       같은 자리인 속보 띠(#sg5TickerBar) 앞으로 옮기고, 남아 있으면 그 뒤에 붙인다. */
    if (host && host.parentElement) host.insertAdjacentElement('afterend', sec);
    else before.parentElement.insertBefore(sec, before);

    var list = $('v252TagList');
    list.style.setProperty('--x', '0');

    /* v245 가 [class*=chips] 를 갤러리로 보고 패들·도트를 붙이지 않게 표시 */
    function shieldChips() {
      var box = sec.querySelector('.v252-tagchips');
      if (!box) return;
      box.__a120rail = 1;
      box.classList.remove('a120-rail', 'a120-chip');
      box.classList.add('v252-no-rail');
      var nx = box.nextElementSibling;
      if (nx && nx.classList && nx.classList.contains('a120-nav')) {
        if (nx.parentNode) nx.parentNode.removeChild(nx);
      }
    }
    shieldChips();
    [300, 900, 1700, 3000, 5200].forEach(function (ms) { setTimeout(shieldChips, ms); });
    var tagMap = {};
    TAGS.forEach(function (g) { tagMap[g.k] = g; });

    function render(filter) {
      list.innerHTML = CARDS.filter(function (c) { return filter === 'all' || c.tag === filter; }).map(function (c, i) {
        var g = tagMap[c.tag] || { t: c.tag, dot: 'e' };
        var label = c.goLabel || '자세히 보기';
        return '<article class="v252-tagcard has-go" style="animation-delay:' + (i * 28) + 'ms"'
          + ' role="button" tabindex="0"'
          + ' data-v252go="' + esc(c.go || '') + '" data-v252after="' + esc(c.after || '') + '"'
          + ' aria-label="' + esc(c.title + ' — ' + label) + '">' +
          '<div class="v252-tagcard-h"><i class="v252-dot ' + g.dot + '"></i><b>' + esc(c.title) + '</b><em>' + esc(g.t) + '</em></div>' +
          '<p class="v252-tagline pro"><b>장점</b><span>' + esc(c.pro) + '</span></p>' +
          '<p class="v252-tagline con"><b>유의</b><span>' + esc(c.con) + '</span></p>' +
          '<span class="v252-taggo">' + esc(label) + ' <i aria-hidden="true">›</i></span>' +
          '</article>';
      }).join('');
    }
    render('all');

    sec.addEventListener('click', function (e) {
      var card = e.target.closest ? e.target.closest('.v252-tagcard[data-v252go]') : null;
      if (card) { tagJump(card.getAttribute('data-v252go'), card.getAttribute('data-v252after')); return; }
      var b = e.target.closest ? e.target.closest('[data-v252tag]') : null;
      if (!b) return;
      var k = b.getAttribute('data-v252tag');
      var all = sec.querySelectorAll('.v252-tagchip');
      for (var i = 0; i < all.length; i++) {
        var on = all[i] === b;
        all[i].classList.toggle('is-on', on);
        all[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      render(k);
    });
    /* 키보드·낭독 — 카드에서 Enter/Space */
    sec.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
      var card = e.target.closest ? e.target.closest('.v252-tagcard[data-v252go]') : null;
      if (!card) return;
      e.preventDefault();
      tagJump(card.getAttribute('data-v252go'), card.getAttribute('data-v252after'));
    });
  }

  /* ══════════════════════════════════════════════════════════════════════
     4) 관심 평형 · 목표 분담금 핀
     ══════════════════════════════════════════════════════════════════════ */
  function readPin() {
    try {
      var d = JSON.parse(localStorage.getItem(PIN_KEY) || 'null');
      if (d && d.price) return d;
    } catch (e) {}
    return null;
  }
  function writePin(d) {
    try {
      if (d) localStorage.setItem(PIN_KEY, JSON.stringify(d));
      else localStorage.removeItem(PIN_KEY);
    } catch (e) {}
  }

  function pinState() {
    var pin = readPin();
    if (!pin) return null;
    var t = typeOf(pin.price);
    var right = myRight();
    var pay = Math.max(0, t[1] - right);
    var target = Number(pin.target) || 0;
    var diff = pay - target;              /* +면 목표보다 큼 */
    var ok = target > 0 && pay <= target;
    var pct = target > 0 ? Math.min(100, Math.round(pay / target * 100)) : 0;
    return { pin: pin, t: t, right: right, pay: pay, target: target, diff: diff, ok: ok, pct: pct, basisMy: right !== 200000000 };
  }

  function pinHtml() {
    var s = pinState();
    if (!s) {
      return '<div class="v252-pinbar-top"><span class="star">⭐</span><b>관심 평형 · 목표 분담금 고정</b>' +
        '<span class="v252-pin-go">고정하기 ›</span></div>' +
        '<div class="v252-pinbar-line"><strong>내 목표를 정해 두세요</strong></div>' +
        '<div class="v252-pin-foot"><span>평형과 목표 금액을 고정하면 여기서 차이를 바로 보여 드립니다</span></div>';
    }
    var t = s.t;
    var diffTxt = s.target > 0
      ? (s.ok ? '목표 달성 — ' + eok(Math.abs(s.diff)) + ' 여유' : '목표까지 ' + eok(Math.abs(s.diff)) + ' 남음')
      : '목표 금액을 넣어 주세요';
    return '<div class="v252-pinbar-top"><span class="star">⭐</span><b>관심 ' + esc(t[0].replace('타입', '')) + '타입</b>' +
        (s.ok ? '<span class="v252-badge-ok">✓ 목표 달성</span>' : '') +
        '<span class="v252-pin-go">바꾸기 ›</span></div>' +
      '<div class="v252-pinbar-line"><strong>' + eok(s.pay) + ' 원</strong>' +
        '<span>현재 예상 분담금 · ' + (s.basisMy ? 'MY BOX 권리가액 ' + eok(s.right) : '기본 권리가액 2억') + ' 기준</span></div>' +
      '<div class="v252-pinbar-gauge"><i style="width:' + s.pct + '%"></i></div>' +
      '<div class="v252-pin-foot"><span>' + diffTxt + '</span>' +
        (s.target > 0 ? '<b>목표 ' + eok(s.target) + '</b>' : '') + '</div>';
  }

  function paintPins() {
    var bars = D.querySelectorAll('.v252-pinbar');
    var s = pinState();
    for (var i = 0; i < bars.length; i++) {
      bars[i].innerHTML = pinHtml();
      bars[i].classList.toggle('is-ok', !!(s && s.ok));
      bars[i].setAttribute('aria-label', s
        ? ('관심 ' + s.t[0] + ' 목표 분담금 ' + eok(s.target) + ', 현재 예상 ' + eok(s.pay) + ' — 눌러서 바꾸기')
        : '관심 평형과 목표 분담금 고정하기');
    }
  }

  function buildPinBars() {
    var targets = [
      { pane: 'pane-home', before: '#rvMy' },
      { pane: 'pane-biz', before: null }
    ];
    targets.forEach(function (tg) {
      var pane = $(tg.pane);
      if (!pane || pane.querySelector('.v252-pinbar')) return;
      var b = D.createElement('div');
      b.className = 'v252-pinbar';
      b.setAttribute('role', 'button');
      b.setAttribute('tabindex', '0');
      b.addEventListener('click', function () { openPinSheet(); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPinSheet(); }
      });
      if (tg.before) {
        var ref = pane.querySelector(tg.before);
        if (ref) pane.insertBefore(b, ref); else pane.appendChild(b);
      } else {
        pane.insertBefore(b, pane.firstChild);
      }
    });
    paintPins();
  }

  /* 핀 설정 시트 */
  var sheet = null, sheetType = '627780000';
  function ensureSheet() {
    if (sheet) return sheet;
    sheet = D.createElement('div');
    sheet.className = 'v252-sheet';
    sheet.id = 'v252PinSheet';
    sheet.hidden = true;
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-labelledby', 'v252PinSheetT');
    sheet.innerHTML =
      '<div class="v252-sheet-bg" data-v252close="1"></div>' +
      '<div class="v252-sheet-card">' +
        '<span class="v252-grab" aria-hidden="true"></span>' +
        '<div class="v252-sheet-h"><b id="v252PinSheetT">관심 평형 · 목표 분담금</b>' +
        '<button type="button" class="v252-sheet-x" data-v252close="1" aria-label="닫기">✕</button></div>' +
        '<p class="v252-sheet-p">이 기기에만 저장됩니다. 목표를 고정해 두면 홈·사업 탭 위쪽 배지에서 현재 예상치와 차이를 바로 볼 수 있습니다.</p>' +
        '<div class="v252-pintypes" id="v252PinTypes" role="group" aria-label="관심 평형">' +
          TYPES.map(function (t) {
            return '<button type="button" class="v252-ptype" data-v252ptype="' + t[1] + '">' + t[0].replace('타입', '') + '</button>';
          }).join('') +
        '</div>' +
        '<div class="v252-pininput"><label for="v252PinTarget">목표 분담금</label>' +
          '<input id="v252PinTarget" type="text" inputmode="numeric" autocomplete="off" placeholder="예) 60,000" /><span>만 원</span></div>' +
        '<p class="v252-pin-hint" id="v252PinBasis">—</p>' +
        '<div class="v252-pin-acts">' +
          '<button type="button" class="v252-pin-save" id="v252PinSave">고정하기</button>' +
          '<button type="button" class="v252-pin-del" id="v252PinDel">고정 해제</button>' +
        '</div>' +
        '<p class="v252-pin-msg" id="v252PinMsg" role="status" aria-live="polite"></p>' +
      '</div>';
    D.body.appendChild(sheet);
    sheet.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-v252close]')) { closePinSheet(); return; }
      var t = e.target.closest ? e.target.closest('[data-v252ptype]') : null;
      if (t) {
        sheetType = t.getAttribute('data-v252ptype');
        paintSheetTypes();
        return;
      }
      var sv = e.target.closest ? e.target.closest('#v252PinSave') : null;
      if (sv) { savePin(); return; }
      var dl = e.target.closest ? e.target.closest('#v252PinDel') : null;
      if (dl) { writePin(null); paintPins(); closePinSheet(); return; }
    });
    return sheet;
  }
  function paintSheetTypes() {
    var list = sheet.querySelectorAll('[data-v252ptype]');
    for (var i = 0; i < list.length; i++) {
      list[i].classList.toggle('is-on', list[i].getAttribute('data-v252ptype') === String(sheetType));
    }
    var t = typeOf(sheetType), right = myRight();
    var pay = Math.max(0, t[1] - right);
    var basis = $('v252PinBasis');
    if (basis) {
      basis.innerHTML = t[0] + ' 조합원가 <b>' + eok(t[1]) + '</b> · 권리가액 ' + eok(right) +
        ' 기준 현재 예상 분담금 <b>' + eok(pay) + ' 원</b>' +
        (right === 200000000 ? ' (MY BOX 에 권리가액을 넣으면 내 값으로 바뀝니다)' : '');
    }
  }
  function openPinSheet() {
    var s = ensureSheet();
    var pin = readPin();
    var st = pinState();
    sheetType = pin ? String(pin.price) : String((st && st.t[1]) || 627780000);
    var input = $('v252PinTarget');
    if (input) input.value = pin && pin.target ? n0(Math.round(pin.target / 1e4)) : '';
    paintSheetTypes();
    s.hidden = false;
    requestAnimationFrame(function () { s.classList.add('is-open'); });
    if (D.body) D.body.classList.add('v252-sheet-open');
    var msg = $('v252PinMsg'); if (msg) msg.textContent = '';
  }
  function closePinSheet() {
    if (!sheet) return;
    sheet.classList.remove('is-open');
    if (D.body) D.body.classList.remove('v252-sheet-open');
    setTimeout(function () { if (sheet && !sheet.classList.contains('is-open')) sheet.hidden = true; }, 300);
  }
  function savePin() {
    var input = $('v252PinTarget');
    var digits = String(input ? input.value : '').replace(/[^0-9]/g, '');
    var man = parseInt(digits, 10) || 0;
    var msg = $('v252PinMsg');
    if (man < 100) {
      if (msg) msg.textContent = '목표 분담금을 100만 원 이상으로 넣어 주세요.';
      try { if (input) input.focus(); } catch (e) {}
      return;
    }
    writePin({ price: String(sheetType), target: man * 10000, ts: Date.now() });
    paintPins();
    closePinSheet();
  }

  /* ══════════════════════════════════════════════════════════════════════ */
  function boot() {
    try { injectCss(); } catch (e) {}
    try { buildPinBars(); } catch (e) {}
    try { buildTags(); } catch (e) {}
    try { buildSchool(); } catch (e) {}
    try { buildJeonse(); } catch (e) {}
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () {
    setTimeout(boot, 300);
    setTimeout(function () { try { paintPins(); } catch (e) {} }, 1500);
  });
  D.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sheet && sheet.classList.contains('is-open')) closePinSheet();
  });

  window.SG5V252 = {
    version: V,
    openPin: openPinSheet,
    pinState: function () { try { return pinState(); } catch (e) { return null; } },
    jeonse: function (ratio, dep) {
      if (typeof ratio === 'number') J.ratio = ratio;
      if (typeof dep === 'number') J.dep = dep;
      var r = $('v252jRatioR'), d = $('v252jDepR');
      if (r) r.value = String(J.ratio);
      if (d) { d.max = String(J.ratio); d.value = String(Math.min(J.dep, J.ratio)); }
      if (r) r.dispatchEvent(new Event('input', { bubbles: true }));
      return {
        ratio: $('v252jRatio') && $('v252jRatio').textContent,
        jeonse: $('v252jJeonse') && $('v252jJeonse').textContent,
        dep: $('v252jDep') && $('v252jDep').textContent,
        real: $('v252jReal') && $('v252jReal').textContent,
        rent: $('v252jRent') && $('v252jRent').textContent,
        yield: $('v252jYield') && $('v252jYield').textContent
      };
    },
    readPin: readPin
  };
})();
