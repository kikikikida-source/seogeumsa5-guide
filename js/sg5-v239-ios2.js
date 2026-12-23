/* ═══════════════════════════════════════════════════════════════════════════
   v239 · iOS 인포그래픽 2차 — 추가 12종 (Apple Wallet / Health / Screen Time / Fitness)
   ───────────────────────────────────────────────────────────────────────────
    1) 안전마진 시나리오 게이지      #safetyMargin   보수·중립·낙관 3구간 띠 + 매수가 마커 + 안전마진 폭
    2) 비례율·권리가액 보너스 바     #rightValueCalc 100% 기준선 대비 증감 세그먼트
    3) 이주비·자금계획 타임라인      #moveLoanCalc · #fundPlan  Apple Wallet 자금 흐름 스택
    4) 단독 vs 공동명의 절세 듀얼 바  #v200Joint     스크린타임식 비교 + 초록 절세 필
    5) 임대차·명도 정산 비율 바      #v200Lease     보증금/명도 타임라인 칩 + 정산 비율
    6) 2D 버블 차트                   #v3Scatter · #asilNationalBox 스포트라이트 링·사분면·펄스 핀
    7) 구역 대결 바                   #zoneCompare   항목별 우위 블루 필
    8) 3,802세대 평형 구성 비율 바    #design        저장공간식 컬러 스택 + 평형 칩
    9) 도보·경사 운동 링 카드         #walkCommute   피트니스 링 + 경사 배지
   10) 사업 지연 누적 손실 막대       #delay         배터리 사용량식 적색 누적
   11) D-Day 카운트다운 링            #scheduleCal   원형 진행 링
   12) 전 차트 공통 햅틱·스프링 툴팁                  유리 질감 팝 + 다크 네온 글로우

   · 기존 UI·계산은 건드리지 않고, 화면의 원본 DOM 값만 읽어 시각 레이어를 더한다.
   · 숫자 카운트업은 쓰지 않는다(v204 끔). 모션은 그래픽에만.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v239) return;
  window.__sg5v239 = 1;

  var V = 'v239';
  var REDUCED = false;
  try { REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  /* ── 도구 ─────────────────────────────────────────────────────────── */
  function $(id) { return document.getElementById(id); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function num(v, d) { v = parseFloat(String(v == null ? '' : v).replace(/,/g, '')); return isFinite(v) ? v : d; }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function n0(n) { return Math.round(Number(n) || 0).toLocaleString(); }
  function eok(n) {
    n = Math.round(Number(n) || 0);
    var neg = n < 0; n = Math.abs(n);
    var e = Math.floor(n / 100000000), m = Math.round((n % 100000000) / 10000);
    var s = e && m ? e + '억 ' + m.toLocaleString() + '만' : (e ? e + '억' : m.toLocaleString() + '만');
    return (neg ? '−' : '') + s;
  }
  function txt(id) { var e = $(id); return e ? String(e.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function haptic() { try { if (navigator.vibrate) navigator.vibrate(4); } catch (e) {} }
  function parseMoney(s) {
    s = String(s || '').replace(/\s/g, '').replace(/^약/, '');
    if (!s || s === '—' || s === '-' || s === '–' || /대상아님|없음|비과세/.test(s)) return 0;
    var e = 0, m = 0, w = 0, mm;
    if ((mm = s.match(/([\d,]+(?:\.\d+)?)억/))) e = parseFloat(mm[1].replace(/,/g, ''));
    if ((mm = s.match(/([\d,]+(?:\.\d+)?)만/))) m = parseFloat(mm[1].replace(/,/g, ''));
    if (!e && !m && (mm = s.match(/([\d,]+(?:\.\d+)?)원/))) w = parseFloat(mm[1].replace(/,/g, ''));
    if (!e && !m && !w) return num(s, 0);
    return e * 1e8 + m * 1e4 + w;
  }
  function clamp2(v) { return clamp(v, 0, 100); }

  /* ═══════════════════════════════════════════════════════════════════
     스타일
     ═══════════════════════════════════════════════════════════════════ */
  var CSS = `
/* ── 공통 토큰 ─────────────────────────────────────────────────────── */
.ig2-card {
  --i2-ink: #1c1c1e; --i2-sub: #5e6673; --i2-ter: #c7c7cc;
  --i2-line: rgba(60,60,67,.09); --i2-track: rgba(120,120,128,.15);
  --i2-soft: rgba(120,120,128,.10); --i2-glass: rgba(255,255,255,.80);
  --i2-glass-line: rgba(60,60,67,.10);
  --i2-blue: #0a84ff; --i2-sky: #5ac8fa; --i2-green: #34c759; --i2-amber: #ff9f0a;
  --i2-red: #ff3b30; --i2-indigo: #5e5ce6; --i2-teal: #30b0c7; --i2-purple: #bf5af2;
  position: relative; margin: 14px 0 6px; padding: 15px 14px 14px;
  border-radius: 22px; background: #fff; border: 1px solid var(--i2-line);
  box-shadow: 0 1px 1px rgba(15,42,74,.04), 0 12px 30px -24px rgba(15,42,74,.42);
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Pretendard Variable", Pretendard,
    "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
  color: var(--i2-ink); font-variant-numeric: tabular-nums;
  -webkit-font-feature-settings: "tnum" 1; font-feature-settings: "tnum" 1;
  overflow: hidden; box-sizing: border-box;
}
.ig2-card * { box-sizing: border-box; }
html[data-theme="dark"] .ig2-card {
  --i2-ink: #f2f2f7; --i2-sub: #9a9aa1; --i2-ter: #63636a;
  --i2-line: rgba(255,255,255,.10); --i2-track: rgba(120,120,128,.28);
  --i2-soft: rgba(120,120,128,.18); --i2-glass: rgba(58,58,62,.78);
  --i2-glass-line: rgba(255,255,255,.14);
  background: #1c1c1e; border-color: rgba(255,255,255,.13);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.05), 0 16px 38px -28px rgba(0,0,0,.9);
}
.ig2-head { display: flex; align-items: flex-start; gap: 10px; margin: 0 0 12px; }
.ig2-ic {
  flex: 0 0 auto; width: 31px; height: 31px; border-radius: 10px;
  display: inline-flex; align-items: center; justify-content: center;
  background: linear-gradient(160deg, rgba(10,132,255,.16), rgba(90,200,250,.09));
  color: var(--i2-blue); box-shadow: inset 0 0 0 1px rgba(10,132,255,.10);
}
.ig2-ic .ic { width: 16px; height: 16px; }
html[data-theme="dark"] .ig2-ic { background: linear-gradient(160deg, rgba(10,132,255,.24), rgba(90,200,250,.10)); color: #64d2ff; }
.ig2-htx { min-width: 0; flex: 1 1 auto; }
.ig2-eyebrow { margin: 0 0 2px; font-size: .63rem; font-weight: 800; letter-spacing: .03em; color: var(--i2-blue); line-height: 1.2; }
html[data-theme="dark"] .ig2-eyebrow { color: #64d2ff; }
.ig2-title { margin: 0; font-size: .96rem; font-weight: 800; letter-spacing: -.025em; line-height: 1.28; color: var(--i2-ink); word-break: keep-all; }
.ig2-dek { margin: 3px 0 0; font-size: .69rem; font-weight: 600; letter-spacing: -.01em; color: var(--i2-sub); line-height: 1.4; word-break: keep-all; }
.ig2-note { margin: 11px 0 0; font-size: .64rem; line-height: 1.55; color: var(--i2-sub); font-weight: 500; word-break: keep-all; }
.ig2-note b { color: var(--i2-ink); font-weight: 800; }
/* v373 · 도보 카드의 시간 기준을 한눈에 — 7분(경계)과 18분(중앙)이 같은 줄에서 설명된다 */
.ig2-note.ig2-note-basis { display: flex; align-items: flex-start; gap: 6px; padding: 8px 10px; border-radius: 10px; background: rgba(14, 165, 233, .08); color: var(--i2-ink); font-size: .66rem; font-weight: 700; }
.ig2-note.ig2-note-basis em { flex: 0 0 auto; font-style: normal; font-size: .58rem; font-weight: 900; letter-spacing: -.02em; padding: 1px 6px; border-radius: 999px; background: rgba(14, 165, 233, .16); color: #0369a1; }
.ig2-kv { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 6px 0; border-top: 1px solid var(--i2-line); font-size: .7rem; }
.ig2-kv:first-child { border-top: 0; }
.ig2-kv span { color: var(--i2-sub); font-weight: 600; min-width: 0; }
.ig2-kv b { color: var(--i2-ink); font-weight: 800; letter-spacing: -.02em; white-space: nowrap; }
.ig2-kv b.acc { color: #0B5FBD; }
html[data-theme="dark"] .ig2-kv b.acc { color: var(--i2-blue); }
.ig2-kv b.pos { color: #248a3d; }
html[data-theme="dark"] .ig2-kv b.pos { color: #4ade80; }
.ig2-kv b.neg { color: #d70015; }
html[data-theme="dark"] .ig2-kv b.neg { color: #ff6961; }
.ig2-pill {
  display: inline-flex; align-items: center; gap: 4px; height: 21px; padding: 0 8px;
  border-radius: 999px; font-size: .62rem; font-weight: 800; letter-spacing: -.01em; white-space: nowrap;
  background: var(--i2-soft); color: var(--i2-ink);
}
.ig2-pill.blue { background: rgba(10,132,255,.13); color: #0a63c4; }
html[data-theme="dark"] .ig2-pill.blue { background: rgba(10,132,255,.24); color: #8fd0ff; }
.ig2-pill.green { background: rgba(52,199,89,.16); color: #1f7a35; }
html[data-theme="dark"] .ig2-pill.green { background: rgba(52,199,89,.20); color: #7ee89b; }
.ig2-pill.amber { background: rgba(255,159,10,.16); color: #a35a00; }
html[data-theme="dark"] .ig2-pill.amber { background: rgba(255,159,10,.22); color: #ffcf7a; }
.ig2-pill.red { background: rgba(255,59,48,.14); color: #c0201a; }
html[data-theme="dark"] .ig2-pill.red { background: rgba(255,59,48,.22); color: #ff9c94; }

/* ── ① 안전마진 시나리오 게이지 ───────────────────────────────────── */
.ig2-safe-top { display: block; margin: 0 0 2px; }
.ig2-safe-top b { display: block; font-size: 1.16rem; font-weight: 800; letter-spacing: -.035em; color: #248a3d; white-space: nowrap; }
html[data-theme="dark"] .ig2-safe-top b { color: #4ade80; }
.ig2-safe-top b.neg { color: #d70015; }
html[data-theme="dark"] .ig2-safe-top b.neg { color: #ff6961; }
.ig2-safe-top span { display: block; margin-top: 2px; font-size: .63rem; font-weight: 700; color: var(--i2-sub); }
.ig2-gauge { position: relative; height: 48px; margin: 2px 0 0; }
.ig2-gauge-track {
  position: absolute; left: 0; right: 0; top: 22px; height: 15px; border-radius: 999px;
  background: var(--i2-track); box-shadow: inset 0 1px 1px rgba(60,60,67,.06); overflow: hidden;
}
.ig2-band { position: absolute; top: 0; bottom: 0; }
.ig2-band.b1 { background: linear-gradient(90deg, rgba(255,159,10,.42), rgba(255,159,10,.62)); }
.ig2-band.b2 { background: linear-gradient(90deg, rgba(10,132,255,.34), rgba(10,132,255,.52)); }
.ig2-band.b3 { background: linear-gradient(90deg, rgba(52,199,89,.34), rgba(52,199,89,.58)); }
.ig2-gap {
  position: absolute; top: 0; bottom: 0;
  background: repeating-linear-gradient(135deg, rgba(52,199,89,.42) 0 3px, rgba(52,199,89,.10) 3px 7px);
  border-radius: 999px;
}
.ig2-gap b {
  position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  font-size: .55rem; font-weight: 800; color: #1f7a35; letter-spacing: -.01em; white-space: nowrap;
}
html[data-theme="dark"] .ig2-gap b { color: #e8ffef; text-shadow: 0 0 6px rgba(52,199,89,.7); }
.ig2-mark { position: absolute; top: 15px; height: 27px; width: 2px; background: var(--i2-ink); border-radius: 2px; }
html[data-theme="dark"] .ig2-mark { background: #fff; }
.ig2-mark i {
  position: absolute; left: 50%; top: -5px; width: 13px; height: 13px; margin-left: -6.5px;
  border-radius: 999px; background: #fff; box-shadow: 0 0 0 3px rgba(10,132,255,.9), 0 2px 8px rgba(10,132,255,.45);
}
.ig2-mark-pill {
  position: absolute; bottom: 28px; left: 50%; transform: translateX(-50%);
  height: 21px; padding: 0 8px; border-radius: 999px; display: inline-flex; align-items: center;
  font-size: .62rem; font-weight: 800; white-space: nowrap; color: var(--i2-ink);
  background: var(--i2-glass); border: 1px solid var(--i2-glass-line);
  -webkit-backdrop-filter: saturate(180%) blur(12px); backdrop-filter: saturate(180%) blur(12px);
  box-shadow: 0 4px 14px -8px rgba(15,42,74,.5);
}
.ig2-gauge-axis { display: grid; grid-template-columns: repeat(3, 1fr); margin: 5px 0 0; font-size: .59rem; font-weight: 700; color: var(--i2-sub); }
.ig2-gauge-axis span { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; }
.ig2-gauge-axis span:nth-child(2) { justify-content: center; }
.ig2-gauge-axis span:nth-child(3) { justify-content: flex-end; }
.ig2-gauge-axis i { width: 6px; height: 6px; border-radius: 2px; display: inline-block; }
.ig2-gauge-axis span.b2 { color: var(--i2-blue); font-weight: 800; }
.ig2-scn { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 10px 0 0; }
.ig2-scn-it {
  padding: 8px 6px 9px; border-radius: 12px; background: var(--i2-soft); text-align: center;
  border: 1px solid transparent; transition: transform .18s cubic-bezier(.2,1.2,.35,1), background .16s;
}
.ig2-scn-it:active { transform: scale(.97); }
.ig2-scn-it span { display: block; font-size: .59rem; font-weight: 700; color: var(--i2-sub); }
.ig2-scn-it b { display: block; margin-top: 2px; font-size: .74rem; font-weight: 800; letter-spacing: -.02em; color: var(--i2-ink); }
.ig2-scn-it em { display: block; font-style: normal; margin-top: 1px; font-size: .57rem; font-weight: 700; color: var(--i2-sub); }
.ig2-scn-it.on { background: rgba(10,132,255,.10); border-color: rgba(10,132,255,.22); }
.ig2-scn-it.on b { color: var(--i2-blue); }
.ig2-scn-it.b1 b { color: #a35a00; }
.ig2-scn-it.b3 b { color: #1f7a35; }
html[data-theme="dark"] .ig2-scn-it.b1 b { color: #ffcf7a; }
html[data-theme="dark"] .ig2-scn-it.b3 b { color: #7ee89b; }

/* ── ② 비례율·권리가액 보너스 바 ─────────────────────────────────── */
.ig2-rv-row { display: grid; grid-template-columns: 46px 1fr 74px; align-items: center; gap: 8px; margin: 0 0 7px; }
.ig2-rv-row:last-of-type { margin-bottom: 0; }
.ig2-rv-k { font-size: .64rem; font-weight: 800; color: var(--i2-sub); white-space: nowrap; }
.ig2-rv-track { position: relative; height: 13px; border-radius: 999px; background: var(--i2-track); overflow: hidden; }
.ig2-rv-zero { position: absolute; left: 50%; top: 0; bottom: 0; width: 1.5px; background: rgba(120,120,128,.55); z-index: 2; }
.ig2-rv-seg {
  position: absolute; top: 2px; bottom: 2px; border-radius: 5px; transform-origin: left center;
  transition: width .5s cubic-bezier(.2,.95,.3,1), left .5s cubic-bezier(.2,.95,.3,1);
}
.ig2-rv-seg.up { background: linear-gradient(90deg, rgba(52,199,89,.75), rgba(52,199,89,.95)); }
.ig2-rv-seg.down { background: linear-gradient(90deg, rgba(255,159,10,.55), rgba(255,159,10,.9)); }
.ig2-rv-seg.base { background: linear-gradient(90deg, rgba(10,132,255,.55), rgba(10,132,255,.95)); }
.ig2-rv-v { text-align: right; font-size: .68rem; font-weight: 800; letter-spacing: -.02em; color: var(--i2-ink); white-space: nowrap; }
.ig2-rv-v em { font-style: normal; font-weight: 700; color: var(--i2-sub); font-size: .6rem; display: block; }
.ig2-rv-v.up { color: #1f7a35; }
html[data-theme="dark"] .ig2-rv-v.up { color: #7ee89b; }
.ig2-rv-v.down { color: #a35a00; }
html[data-theme="dark"] .ig2-rv-v.down { color: #ffcf7a; }

/* ── ③ 자금 흐름 스택 ─────────────────────────────────────────────── */
.ig2-flow { display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px; align-items: end; margin: 6px 0 0; }
.ig2-flow-col { display: flex; flex-direction: column; justify-content: flex-end; min-width: 0; }
.ig2-flow-bar { display: flex; flex-direction: column; justify-content: flex-end; gap: 1.5px; width: 100%; }
.ig2-flow-seg { border-radius: 4px; min-height: 2px; transition: height .55s cubic-bezier(.2,.95,.3,1); }
.ig2-flow-seg.s1 { background: linear-gradient(180deg, #3d9bff, #0a84ff); }
.ig2-flow-seg.s2 { background: linear-gradient(180deg, #7fdbff, #32ade6); }
.ig2-flow-seg.s3 { background: linear-gradient(180deg, #7d7bff, #5e5ce6); }
.ig2-flow-seg.s4 { background: linear-gradient(180deg, #ffc555, #ff9f0a); }
.ig2-flow-seg.s5 { background: linear-gradient(180deg, #6be08a, #30b350); }
.ig2-flow-seg.s6 { background: linear-gradient(180deg, #d78bff, #bf5af2); }
.ig2-flow-v { text-align: center; font-size: .62rem; font-weight: 800; color: var(--i2-ink); letter-spacing: -.02em; margin: 0 0 3px; white-space: nowrap; }
.ig2-flow-k { text-align: center; font-size: .58rem; font-weight: 700; color: var(--i2-sub); margin: 5px 0 0; line-height: 1.25; }
.ig2-legend { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px 8px; margin: 9px 0 0; }
.ig2-legend span { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 700; color: var(--i2-sub); white-space: nowrap; min-width: 0; overflow: hidden; }
.ig2-legend i { width: 7px; height: 7px; border-radius: 3px; display: inline-block; }
.ig2-legend i.s1 { background: #0a84ff; } .ig2-legend i.s2 { background: #32ade6; } .ig2-legend i.s3 { background: #5e5ce6; }
.ig2-legend i.s4 { background: #ff9f0a; } .ig2-legend i.s5 { background: #30b350; } .ig2-legend i.s6 { background: #bf5af2; }
.ig2-flow-io { display: flex; align-items: center; gap: 6px; margin: 10px 0 0; padding: 8px 10px; border-radius: 12px; background: var(--i2-soft); }
.ig2-flow-io .ic { width: 13px; height: 13px; color: var(--i2-blue); flex: 0 0 auto; }
.ig2-flow-io span { font-size: 11px; font-weight: 700; color: var(--i2-sub); line-height: 1.35; word-break: keep-all; }
.ig2-flow-io b { color: var(--i2-ink); font-weight: 800; }
.ig2-rail { position: relative; height: 30px; margin: 10px 0 0; }
.ig2-rail-track { position: absolute; left: 0; right: 0; top: 12px; height: 8px; border-radius: 999px; background: var(--i2-track); overflow: hidden; }
.ig2-rail-fill { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 999px; background: linear-gradient(90deg, rgba(10,132,255,.45), rgba(10,132,255,.9)); }
.ig2-rail-mark { position: absolute; top: 5px; width: 2px; height: 22px; background: var(--i2-ink); border-radius: 2px; }
html[data-theme="dark"] .ig2-rail-mark { background: #fff; }
.ig2-rail-mark i {
  position: absolute; left: 50%; top: -5px; width: 11px; height: 11px; margin-left: -5.5px; border-radius: 999px;
  background: #fff; box-shadow: 0 0 0 3px rgba(10,132,255,.9);
}
.ig2-rail-ax { display: flex; justify-content: space-between; font-size: .58rem; font-weight: 700; color: var(--i2-sub); margin: 1px 0 0; }

/* ── ④ 단독 vs 공동명의 듀얼 바 ──────────────────────────────────── */
.ig2-dual { display: flex; flex-direction: column; gap: 9px; margin: 2px 0 0; }
.ig2-dual-top { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.ig2-dual-top span { font-size: .66rem; font-weight: 800; color: var(--i2-ink); }
.ig2-dual-top span em { font-style: normal; font-weight: 700; color: var(--i2-sub); font-size: .6rem; margin-left: 4px; }
.ig2-dual-top b { font-size: .76rem; font-weight: 800; letter-spacing: -.02em; color: var(--i2-ink); }
.ig2-dual-bar { display: flex; height: 17px; border-radius: 999px; overflow: hidden; background: var(--i2-track); }
.ig2-dual-bar i { height: 100%; transition: width .55s cubic-bezier(.2,.95,.3,1); }
.ig2-dual-bar i.c1 { background: linear-gradient(90deg, #4aa8ff, #0a84ff); }
.ig2-dual-bar i.c2 { background: linear-gradient(90deg, #7fdbff, #32ade6); }
.ig2-dual-bar i.c3 { background: linear-gradient(90deg, #7d7bff, #5e5ce6); }
.ig2-dual-bar i.c4 { background: linear-gradient(90deg, #d78bff, #bf5af2); }
.ig2-dual-bar i.c5 { background: linear-gradient(90deg, #ffc555, #ff9f0a); }
.ig2-save {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 11px 0 0;
  padding: 10px 12px; border-radius: 14px;
  background: linear-gradient(180deg, rgba(52,199,89,.16), rgba(52,199,89,.08));
  border: 1px solid rgba(52,199,89,.26);
}
html[data-theme="dark"] .ig2-save { background: linear-gradient(180deg, rgba(52,199,89,.20), rgba(52,199,89,.08)); border-color: rgba(52,199,89,.32); }
.ig2-save span { font-size: .65rem; font-weight: 800; color: #1f7a35; }
html[data-theme="dark"] .ig2-save span { color: #7ee89b; }
.ig2-save b { font-size: .92rem; font-weight: 800; letter-spacing: -.03em; color: #1f7a35; white-space: nowrap; }
.ig2-save.flat { background: var(--i2-soft); border-color: var(--i2-line); }
.ig2-save.flat span, .ig2-save.flat b { color: var(--i2-sub); }
html[data-theme="dark"] .ig2-save b { color: #9af0b4; }

/* ── ⑤ 정산 비율 바 ───────────────────────────────────────────────── */
.ig2-settle-bar { display: flex; height: 16px; border-radius: 999px; overflow: hidden; background: var(--i2-track); margin: 3px 0 0; }
.ig2-settle-bar i { height: 100%; transition: width .5s cubic-bezier(.2,.95,.3,1); }
.ig2-settle-bar i.dep { background: linear-gradient(90deg, #4aa8ff, #0a84ff); }
.ig2-settle-bar i.etc { background: linear-gradient(90deg, #ffc555, #ff9f0a); }
.ig2-settle-line { position: relative; height: 16px; margin: -11px 0 0; pointer-events: none; }
.ig2-settle-line i { position: absolute; top: -3px; width: 2px; height: 22px; background: #fff; box-shadow: 0 0 0 1px rgba(28,28,30,.35); border-radius: 2px; }
html[data-theme="dark"] .ig2-settle-line i { box-shadow: 0 0 0 1px rgba(255,255,255,.5); }
.ig2-chips { display: flex; gap: 6px; margin: 10px 0 0; flex-wrap: wrap; }
.ig2-chip {
  flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 1px;
  padding: 8px 9px; border-radius: 12px; background: var(--i2-soft); border: 1px solid transparent;
}
.ig2-chip.on { background: rgba(10,132,255,.10); border-color: rgba(10,132,255,.22); }
.ig2-chip span { font-size: .58rem; font-weight: 700; color: var(--i2-sub); }
.ig2-chip b { font-size: .7rem; font-weight: 800; color: var(--i2-ink); letter-spacing: -.02em; }
.ig2-chip.on b { color: var(--i2-blue); }

/* ── ⑥ 버블·스포트라이트 ──────────────────────────────────────────── */
.v3-scatter-svg .ig2-quad { stroke: rgba(120,120,128,.38); stroke-width: 1; stroke-dasharray: 2,4; }
html[data-theme="dark"] .v3-scatter-svg .ig2-quad { stroke: rgba(255,255,255,.20); }
.v3-scatter-svg .ig2-quad-lb { font-size: 6.4px; font-weight: 700; fill: rgba(120,120,128,.85); font-family: inherit; }
html[data-theme="dark"] .v3-scatter-svg .ig2-quad-lb { fill: rgba(255,255,255,.42); }
.v3-scatter-svg .v3-dot-main { transition: transform .28s cubic-bezier(.2,1.35,.4,1), filter .2s; transform-box: fill-box; transform-origin: center; }
.v3-scatter-svg .v3-dot-btn:active .v3-dot-main { transform: scale(.92); }
.v3-scatter-svg .ig2-spot {
  fill: none; stroke: #0a84ff; stroke-width: 2; opacity: 0; pointer-events: none;
  transition: opacity .18s ease, r .28s cubic-bezier(.2,1.4,.4,1);
  filter: drop-shadow(0 0 6px rgba(10,132,255,.65));
}
.v3-scatter-svg .ig2-spot.on { opacity: 1; }
html[data-theme="dark"] .v3-scatter-svg .ig2-spot { stroke: #64d2ff; filter: drop-shadow(0 0 8px rgba(100,210,255,.8)); }
.v3-scatter-svg .ig2-pulse { fill: none; stroke: #0EA5E9; stroke-width: 1.6; opacity: .0; transform-box: fill-box; transform-origin: center; }
html[data-theme="dark"] .v3-scatter-svg .ig2-pulse { stroke: #64d2ff; }
@media (prefers-reduced-motion: no-preference) {
  .v3-scatter-svg .ig2-pulse { animation: ig2Pulse 2.6s ease-out infinite; }
}
@keyframes ig2Pulse {
  0% { opacity: .55; transform: scale(.72); }
  70% { opacity: 0; transform: scale(1.55); }
  100% { opacity: 0; transform: scale(1.55); }
}
/* ── 상위 5곳 — 2-C Podium (1위 대장 입체 강조) ─────────────────────── */
.ig2-bub-cap { margin: 10px 0 0; font-size: .62rem; font-weight: 800; color: var(--muted, var(--i2-sub, #8a8a8e)); letter-spacing: -.01em; }
#asilNationalBox .pd-podium {
  display: grid; grid-template-columns: 1fr 1.14fr 1fr; grid-template-areas: "b a c";
  align-items: end; gap: 6px; margin: 7px 0 0; width: 100%; max-width: 100%;
}
#asilNationalBox .pd-card {
  position: relative; display: flex; flex-direction: column; align-items: stretch; min-width: 0; overflow: hidden;
  padding: 9px 9px 10px; border-radius: 15px; font-family: inherit; text-align: left; cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  border: 1px solid var(--border-soft, rgba(60,60,67,.10));
  background: var(--card-tint, #f7fbfe); color: var(--text, #1c1c1e);
  transition: transform .18s cubic-bezier(.2,1.35,.4,1);
}
#asilNationalBox .pd-card:active { transform: scale(.975); }
#asilNationalBox .pd-a {
  grid-area: a; min-height: 7rem; padding: 20px 10px 13px; border: 0; color: #fff;
  background: linear-gradient(135deg, #0EA5E9 0%, #0284C7 62%, #0369A1 100%);
  box-shadow: 0 12px 24px -13px rgba(2,132,199,.78), inset 0 1px 0 rgba(255,255,255,.28);
}
#asilNationalBox .pd-b { grid-area: b; min-height: 5.4rem; }
#asilNationalBox .pd-c { grid-area: c; min-height: 5.4rem; }
#asilNationalBox .pd-podium.pd-n2 { grid-template-columns: 1.14fr 1fr; grid-template-areas: "a c"; }
#asilNationalBox .pd-podium.pd-n2 .pd-b { grid-area: c; }
#asilNationalBox .pd-r {
  align-self: flex-start; display: inline-flex; align-items: center; gap: 2px; height: 1.02rem; padding: 0 .34rem;
  border-radius: 999px; font-size: .56rem; font-weight: 900; letter-spacing: -.01em; line-height: 1;
  background: rgba(14,165,233,.14); color: var(--gold-deep, #0284c7); white-space: nowrap;
}
#asilNationalBox .pd-a .pd-r { background: rgba(255,255,255,.24); color: #fff; }
#asilNationalBox .pd-n {
  display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden;
  margin: 5px 0 0; min-height: 2.56em; font-size: clamp(10px, .66rem, 14px); font-weight: 800;
  line-height: 1.28; letter-spacing: -.02em; word-break: keep-all; overflow-wrap: anywhere;
}
#asilNationalBox .pd-a .pd-n { font-size: clamp(11px, .72rem, 15px); }
#asilNationalBox .pd-v {
  margin: auto 0 0; padding-top: 6px; min-height: 1.18rem; display: flex; align-items: flex-end; font-size: clamp(12px, .95rem, 15.5px); font-weight: 900;
  letter-spacing: -.04em; line-height: 1.1; white-space: nowrap; font-variant-numeric: tabular-nums;
}
#asilNationalBox .pd-a .pd-v { font-size: clamp(15px, 1.08rem, 17px); }
#asilNationalBox .pd-d {
  margin: 2px 0 0; font-size: clamp(9px, .56rem, 12px); font-weight: 800; line-height: 1.2;
  color: var(--muted, #8a8a8e); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
#asilNationalBox .pd-a .pd-d { color: rgba(255,255,255,.86); }
#asilNationalBox .pd-ad {
  margin: 1px 0 0; font-size: clamp(9px, .54rem, 11.5px); font-weight: 700; line-height: 1.2;
  color: rgba(255,255,255,.72); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
#asilNationalBox .pd-rest { display: flex; flex-direction: column; gap: 5px; margin: 6px 0 0; }
#asilNationalBox .pd-row {
  display: grid; grid-template-columns: 1.15rem minmax(0, 1fr) auto; align-items: center; gap: 7px; width: 100%;
  padding: 7px 9px; border-radius: 11px; border: 1px solid var(--border-soft, rgba(60,60,67,.10));
  background: var(--card-tint, #f7fbfe); color: var(--text, #1c1c1e); font-family: inherit; text-align: left;
  cursor: pointer; -webkit-tap-highlight-color: transparent; transition: transform .18s cubic-bezier(.2,1.35,.4,1);
}
#asilNationalBox .pd-row:active { transform: scale(.985); }
#asilNationalBox .pd-row i {
  display: inline-flex; align-items: center; justify-content: center; width: 1.15rem; height: 1.15rem; border-radius: 7px;
  background: rgba(14,165,233,.14); color: var(--gold-deep, #0284c7);
  font-style: normal; font-size: .6rem; font-weight: 900;
}
#asilNationalBox .pd-row b {
  min-width: 0; font-size: clamp(10px, .68rem, 14px); font-weight: 800; letter-spacing: -.02em;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
#asilNationalBox .pd-row em {
  font-style: normal; font-size: clamp(11px, .7rem, 15px); font-weight: 900; letter-spacing: -.03em;
  white-space: nowrap; font-variant-numeric: tabular-nums;
}
html[data-bighand="1"] #asilNationalBox .pd-n, .fs-xlarge #asilNationalBox .pd-n { -webkit-line-clamp: 3; min-height: 3.84em; }
html[data-bighand="1"] #asilNationalBox .pd-a .pd-n, .fs-xlarge #asilNationalBox .pd-a .pd-n { min-height: 2.56em; }

/* ── ⑦ 구역 대결 ──────────────────────────────────────────────────── */
.zc-row .ig2-win {
  display: inline-flex; align-items: center; height: 17px; margin-left: 5px; padding: 0 6px;
  border-radius: 999px; font-size: .54rem; font-weight: 800; font-style: normal; vertical-align: middle;
  background: rgba(10,132,255,.14); color: #0a63c4; letter-spacing: -.01em;
}
html[data-theme="dark"] .zc-row .ig2-win { background: rgba(10,132,255,.26); color: #9ad4ff; }
.zc-row.ig2-better .zc-v { position: relative; }
.ig2-zbars { display: flex; flex-direction: column; gap: 3px; grid-column: 1 / -1; margin: 5px 0 0; }
.ig2-zbars { display: flex; flex-direction: column; gap: 4px; grid-column: 1 / -1; margin: 6px 0 2px; padding: 0 2px; }
.ig2-zbars div { display: grid; grid-template-columns: 54px minmax(0, 1fr); align-items: center; gap: 6px; }
.ig2-zbars em { font-style: normal; font-size: .55rem; font-weight: 700; color: var(--i2-sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ig2-zbars span.tr { display: block; position: relative; height: 5px; border-radius: 999px; background: rgba(120,120,128,.16); overflow: hidden; }
.ig2-zbars i { position: absolute; left: 0; top: 0; bottom: 0; display: block; height: 5px; border-radius: 999px; min-width: 3px; transition: width .5s cubic-bezier(.2,.95,.3,1); }
.ig2-zbars i.a { background: linear-gradient(90deg, rgba(10,132,255,.30), rgba(10,132,255,.55)); }
.ig2-zbars i.b { background: linear-gradient(90deg, rgba(94,92,230,.28), rgba(94,92,230,.50)); }
.ig2-zbars i.a.win { background: linear-gradient(90deg, rgba(10,132,255,.65), rgba(10,132,255,.98)); }
.ig2-zbars i.b.win { background: linear-gradient(90deg, rgba(94,92,230,.62), rgba(94,92,230,.95)); }

/* ── ⑧ 평형 구성 비율 바 ──────────────────────────────────────────── */
.ig2-mix-bar { display: flex; height: 26px; border-radius: 9px; overflow: hidden; background: var(--i2-track); }
.ig2-mix-bar i {
  display: flex; align-items: center; justify-content: center; height: 100%;
  font-style: normal; font-size: .58rem; font-weight: 800; color: #fff; letter-spacing: -.02em;
  transition: flex-basis .55s cubic-bezier(.2,.95,.3,1);
}
.ig2-mix-bar i.m1 { background: linear-gradient(180deg, #7fdbff, #32ade6); }
.ig2-mix-bar i.m2 { background: linear-gradient(180deg, #4aa8ff, #0a84ff); }
.ig2-mix-bar i.m3 { background: linear-gradient(180deg, #7d7bff, #5e5ce6); }
.ig2-mix-bar i.m4 { background: linear-gradient(180deg, #b9b9c2, #8e8e93); }
.ig2-mix-legend { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2px 8px; margin: 10px 0 0; }
.ig2-mix-it {
  display: flex; align-items: center; gap: 5px; min-width: 0; min-height: 44px; background: none; border: 0; padding: 4px 0;
  font-family: inherit; text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent;
}
.ig2-mix-it i { flex: 0 0 auto; width: 8px; height: 8px; border-radius: 3px; }
.ig2-mix-it i.m1 { background: #32ade6; } .ig2-mix-it i.m2 { background: #0a84ff; }
.ig2-mix-it i.m3 { background: #5e5ce6; } .ig2-mix-it i.m4 { background: #8e8e93; }
.ig2-mix-it span { font-size: .61rem; font-weight: 700; color: var(--i2-sub); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ig2-mix-it b { margin-left: auto; font-size: .61rem; font-weight: 800; color: var(--i2-ink); white-space: nowrap; }

/* ── ⑨ 피트니스 링 ───────────────────────────────────────────────── */
.ig2-rings { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 2px 0 0; }
.ig2-ring { display: flex; flex-direction: column; align-items: center; gap: 2px; min-width: 0; }
.ig2-ring svg { width: 74px; height: 74px; display: block; overflow: visible; }
.ig2-ring .trk { fill: none; stroke: rgba(120,120,128,.20); stroke-width: 8; }
.ig2-ring .fil { fill: none; stroke-width: 8; stroke-linecap: round; transform: rotate(-90deg); transform-origin: 50% 50%; transition: stroke-dasharray .8s cubic-bezier(.2,.9,.25,1); }
.ig2-ring .fil.g1 { stroke: #34c759; } .ig2-ring .fil.g2 { stroke: #0a84ff; } .ig2-ring .fil.g3 { stroke: #ff9f0a; }
html[data-theme="dark"] .ig2-ring .fil.g1 { stroke: #4ade80; filter: drop-shadow(0 0 5px rgba(74,222,128,.55)); }
html[data-theme="dark"] .ig2-ring .fil.g2 { stroke: #64d2ff; filter: drop-shadow(0 0 5px rgba(100,210,255,.55)); }
html[data-theme="dark"] .ig2-ring .fil.g3 { stroke: #ffb340; filter: drop-shadow(0 0 5px rgba(255,179,64,.5)); }
.ig2-ring-c { position: relative; width: 74px; height: 74px; }
.ig2-ring-c em {
  position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
  font-style: normal; font-size: .82rem; font-weight: 800; letter-spacing: -.03em; color: var(--i2-ink); line-height: 1.05;
}
.ig2-ring-c em small { font-size: .52rem; font-weight: 700; color: var(--i2-sub); letter-spacing: 0; }
.ig2-ring-k { font-size: .58rem; font-weight: 700; color: var(--i2-sub); text-align: center; line-height: 1.25; word-break: keep-all; }
.ig2-grade { display: inline-flex; align-items: center; gap: 2px; }

/* ── ⑩ 배터리 누적 손실 ──────────────────────────────────────────── */
.ig2-bats { display: flex; flex-direction: column; gap: 9px; margin: 3px 0 0; }
.ig2-bat-row { display: grid; grid-template-columns: 44px 1fr 74px; align-items: center; gap: 8px; }
.ig2-bat-k { font-size: .62rem; font-weight: 800; color: var(--i2-sub); white-space: nowrap; }
.ig2-bat {
  position: relative; height: 15px; border-radius: 5px; background: var(--i2-track); overflow: hidden;
  box-shadow: inset 0 1px 1px rgba(60,60,67,.06);
}
.ig2-bat::after {
  content: ""; position: absolute; inset: 0; border-radius: 5px; pointer-events: none;
  background: repeating-linear-gradient(90deg, transparent 0 calc(10% - 1.5px), rgba(255,255,255,.55) calc(10% - 1.5px) 10%);
  opacity: .5;
}
html[data-theme="dark"] .ig2-bat::after { background: repeating-linear-gradient(90deg, transparent 0 calc(10% - 1.5px), rgba(0,0,0,.45) calc(10% - 1.5px) 10%); }
.ig2-bat i {
  position: absolute; left: 0; top: 0; bottom: 0; border-radius: 5px;
  background: linear-gradient(90deg, rgba(255,159,10,.85), rgba(255,69,58,.95));
  transition: width .6s cubic-bezier(.2,.95,.3,1);
}
html[data-theme="dark"] .ig2-bat i { box-shadow: 0 0 10px rgba(255,69,58,.55); }
.ig2-bat-v { text-align: right; font-size: .66rem; font-weight: 800; color: var(--i2-ink); white-space: nowrap; letter-spacing: -.02em; }
.ig2-bat-v em { display: block; font-style: normal; font-size: .57rem; font-weight: 700; color: var(--i2-sub); }

/* ── ⑪ D-Day 링 ──────────────────────────────────────────────────── */
.ig2-dd { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; margin: 2px 0 0; }
.ig2-dd-it { display: flex; flex-direction: column; align-items: center; gap: 2px; min-width: 0; }
.ig2-dd-it .rig { position: relative; width: 66px; height: 66px; }
.ig2-dd-it svg { width: 66px; height: 66px; display: block; overflow: visible; }
.ig2-dd-it .trk { fill: none; stroke: rgba(120,120,128,.20); stroke-width: 7; }
.ig2-dd-it .fil { fill: none; stroke: #0a84ff; stroke-width: 7; stroke-linecap: round; transform: rotate(-90deg); transform-origin: 50% 50%; transition: stroke-dasharray .8s cubic-bezier(.2,.9,.25,1); }
html[data-theme="dark"] .ig2-dd-it .fil { stroke: #64d2ff; filter: drop-shadow(0 0 5px rgba(100,210,255,.6)); }
.ig2-dd-it .rig em {
  position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
  font-style: normal; font-size: .8rem; font-weight: 800; color: var(--i2-ink); letter-spacing: -.03em;
}
.ig2-dd-it .rig em small { font-size: .48rem; font-weight: 700; color: var(--i2-sub); letter-spacing: 0; }
.ig2-dd-it span.nm { font-size: .57rem; font-weight: 700; color: var(--i2-sub); text-align: center; line-height: 1.25; max-width: 100%; word-break: keep-all; }
.ig2-dd-it span.dt { font-size: .55rem; font-weight: 700; color: var(--i2-ter); }
.ig2-dd-it.wide { flex-direction: row; align-items: center; gap: 11px; text-align: left; }
.ig2-dd-it.wide .rig { flex: 0 0 auto; }
.ig2-dd-it.wide span.nm, .ig2-dd-it.wide span.dt { text-align: left; }
.ig2-dd-it.wide .txt { display: flex; flex-direction: column; gap: 2px; min-width: 0; }

/* ── ⑫ 공통 툴팁 ──────────────────────────────────────────────────── */
#ig2Tip {
  position: fixed; z-index: 2147482000; left: 0; top: 0; max-width: 78vw; pointer-events: none;
  padding: 7px 10px; border-radius: 13px; font-size: .66rem; font-weight: 700; line-height: 1.45;
  color: #1c1c1e; background: rgba(255,255,255,.86); border: 1px solid rgba(60,60,67,.12);
  -webkit-backdrop-filter: saturate(180%) blur(16px); backdrop-filter: saturate(180%) blur(16px);
  box-shadow: 0 10px 30px -12px rgba(15,42,74,.55);
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Pretendard Variable", Pretendard, "Apple SD Gothic Neo", sans-serif;
  opacity: 0; transform: translate(-50%, -8px) scale(.9); transform-origin: 50% 100%;
  transition: opacity .16s ease, transform .24s cubic-bezier(.2,1.4,.35,1);
  word-break: keep-all;
}
#ig2Tip b { color: #0a63c4; font-weight: 800; }
#ig2Tip.on { opacity: 1; transform: translate(-50%, -14px) scale(1); }
html[data-theme="dark"] #ig2Tip {
  color: #f2f2f7; background: rgba(58,58,62,.88); border-color: rgba(255,255,255,.16);
  box-shadow: 0 12px 34px -12px rgba(0,0,0,.9), 0 0 0 1px rgba(100,210,255,.10);
}
html[data-theme="dark"] #ig2Tip b { color: #9ad4ff; }

/* ── 좁은 화면·큰 글씨 ────────────────────────────────────────────── */
@media (max-width: 374px) {
  .ig2-card { padding: 14px 12px 13px; border-radius: 20px; }
  .ig2-title { font-size: .92rem; }
  .ig2-rv-row { grid-template-columns: 40px 1fr 66px; gap: 6px; }
  .ig2-bat-row { grid-template-columns: 38px 1fr 66px; gap: 6px; }
  .ig2-flow { gap: 6px; }
  .ig2-ring svg, .ig2-ring-c { width: 66px; height: 66px; }
  .ig2-dd-it .rig, .ig2-dd-it svg { width: 60px; height: 60px; }
  .ig2-mix-legend { grid-template-columns: 1fr; }
  .ig2-bubbles { gap: 5px; }
  .ig2-bub i { max-width: 36px; }
}
html[data-bighand="1"] .ig2-card, .fs-xlarge .ig2-card { --i2-sub: #5a6675; }
html[data-bighand="1"][data-theme="dark"] .ig2-card, .fs-xlarge[data-theme="dark"] .ig2-card { --i2-sub: #c8d6e6; }
@media (prefers-reduced-motion: reduce) {
  .ig2-card *, #ig2Tip { transition: none !important; animation: none !important; }
}
`;

  function injectCss() {
    var el = document.getElementById('ig2Css');
    if (!el) {
      el = document.createElement('style');
      el.id = 'ig2Css';
      (document.head || document.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== V) {
      el.textContent = CSS;
      el.setAttribute('data-v', V);
    }
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑫ 공통 툴팁 · 햅틱
     ═══════════════════════════════════════════════════════════════════ */
  var tip = null, tipTimer = 0, tipHide = 0;
  function tipNode() {
    if (!tip) {
      tip = document.getElementById('ig2Tip');
      if (!tip) {
        tip = document.createElement('div');
        tip.id = 'ig2Tip';
        tip.setAttribute('role', 'status');
        tip.setAttribute('aria-live', 'polite');
        (document.body || document.documentElement).appendChild(tip);
      }
    }
    return tip;
  }
  function showTip(html, x, y) {
    var t = tipNode();
    if (!html) return;
    t.innerHTML = html;
    var w = t.offsetWidth || 180, h = t.offsetHeight || 40;
    var vw = window.innerWidth || 360;
    var cx = clamp(x, w / 2 + 8, vw - w / 2 - 8);
    var cy = y - 8;
    if (cy - h - 18 < 8) cy = y + h + 34;
    t.style.left = Math.round(cx) + 'px';
    t.style.top = Math.round(cy) + 'px';
    t.classList.remove('on');
    void t.offsetWidth;
    t.classList.add('on');
    clearTimeout(tipTimer); clearTimeout(tipHide);
    tipTimer = setTimeout(function () { t.classList.remove('on'); }, 2400);
  }
  function hideTip() { clearTimeout(tipTimer); if (tip) tip.classList.remove('on'); }

  var tipBound = false;
  function bindTips() {
    if (tipBound) return;
    tipBound = true;
    document.addEventListener('pointerdown', function (e) {
      var el = e.target && e.target.closest ? e.target.closest('[data-ig2tip]') : null;
      if (!el) {
        /* 차트 자체 툴팁(산점도 점)이 방금 띄운 것은 지우지 않는다 */
        if (e.target && e.target.closest && e.target.closest('#v3Scatter .v3-dot-btn')) return;
        hideTip();
        return;
      }
      haptic();
      showTip(el.getAttribute('data-ig2tip'), e.clientX, e.clientY);
      clearTimeout(tipHide);
      tipHide = setTimeout(function () { if (tip) tip.classList.remove('on'); }, 2600);
    }, { passive: true });
    document.addEventListener('scroll', function () { if (tip) tip.classList.remove('on'); }, { passive: true });
  }

  /* ═══════════════════════════════════════════════════════════════════
     공통 카드 틀
     ═══════════════════════════════════════════════════════════════════ */
  function ic(id, px) {
    var s = px || 16;
    return '<svg class="ic" aria-hidden="true" focusable="false" style="width:' + s + 'px;height:' + s + 'px"><use href="#' + id + '"></use></svg>';
  }
  function headHtml(icon, eyebrow, title, dek) {
    return '<div class="ig2-head">'
      + '<span class="ig2-ic" aria-hidden="true">' + ic(icon, 16) + '</span>'
      + '<div class="ig2-htx"><p class="ig2-eyebrow">' + esc(eyebrow) + '</p>'
      + '<h3 class="ig2-title">' + esc(title) + '</h3>'
      + (dek ? '<p class="ig2-dek">' + dek + '</p>' : '')
      + '</div></div>';
  }
  function mkCard(cls) {
    var d = document.createElement('div');
    d.className = 'ig2-card' + (cls ? ' ' + cls : '');
    d.setAttribute('data-sg5-numskip', '1');
    return d;
  }
  function whenVisible(el, fn) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var io = new IntersectionObserver(function (es) {
      for (var i = 0; i < es.length; i++) {
        if (es[i].isIntersecting) { try { fn(); } catch (e) {} }
      }
    }, { rootMargin: '260px 0px' });
    io.observe(el);
    el.__ig2io = io;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ① 안전마진 시나리오 게이지 (#safetyMargin)
     ═══════════════════════════════════════════════════════════════════ */
  function mountSafety() {
    var sec = $('safetyMargin');
    if (!sec) return false;
    var host = sec.querySelector('.ig2-card.ig2-safe');
    if (!host) {
      var kpi = sec.querySelector('.sm-kpi-grid');
      if (!kpi) return false;
      host = mkCard('ig2-safe');
      host.innerHTML = headHtml('i-trend', '시나리오 게이지', '매수 가격은 지금 어디쯤일까요',
        '시세가 보수·중립·낙관으로 움직일 때 내 매수가가 어느 구간에 서는지, 안전마진 폭까지 한 줄로 봅니다.')
        + '<div class="ig2-safe-body"></div>';
      if (kpi.parentNode) kpi.parentNode.insertBefore(host, kpi.nextSibling);
      else sec.appendChild(host);
    }
    var body = host.querySelector('.ig2-safe-body');
    if (!body) return false;

    function paint() {
      var sg5 = parseMoney(txt('smKpiSg5Price'));
      var comp = parseMoney(txt('smKpiCompPrice'));
      var cost = parseMoney(txt('smResCost')) || sg5;
      if (!comp || !cost) { body.innerHTML = '<p class="ig2-note">평형과 대장 단지를 고르면 시나리오가 그려집니다.</p>'; return; }
      var bear = comp * 0.95, mid = comp, bull = comp * 1.05;
      var max = bull;
      var pBear = clamp2(bear / max * 100), pMid = clamp2(mid / max * 100), pBull = clamp2(bull / max * 100);
      var pCost = clamp2(cost / max * 100);
      var gain = mid - cost;
      var gainPct = mid ? (gain / mid * 100) : 0;
      var status = cost <= comp * 0.8 ? { c: 'green', t: '안전 구간' } : (cost <= comp * 0.95 ? { c: 'amber', t: '주의 구간' } : { c: 'red', t: '위험 구간' });
      var rows = [
        { k: '보수', v: bear, cls: 'b1', d: '−5%' },
        { k: '중립', v: mid, cls: 'b2', d: '현재' },
        { k: '낙관', v: bull, cls: 'b3', d: '+5%' }
      ];
      body.innerHTML = ''
        + '<div class="ig2-safe-top"><b class="' + (gain >= 0 ? '' : 'neg') + '">' + (gain >= 0 ? '+' : '') + eok(gain) + '원</b>'
        + '<span>매수 가격 · 중립 시세(' + eok(comp) + ')의 ' + Math.round(cost / comp * 100) + '%</span></div>'
        + '<div class="ig2-gauge" role="img" aria-label="보수·중립·낙관 시세 구간 위의 내 매수가 위치">'
        + '<div class="ig2-gauge-track">'
        + '<span class="ig2-band b1" style="left:0;width:' + pBear.toFixed(2) + '%"></span>'
        + '<span class="ig2-band b2" style="left:' + pBear.toFixed(2) + '%;width:' + (pMid - pBear).toFixed(2) + '%"></span>'
        + '<span class="ig2-band b3" style="left:' + pMid.toFixed(2) + '%;width:' + (pBull - pMid).toFixed(2) + '%"></span>'
        + '<span class="ig2-gap" style="left:' + pCost.toFixed(2) + '%;width:' + Math.max(0, pMid - pCost).toFixed(2) + '%">'
        + (pMid - pCost > 22 ? '<b>마진 ' + (gainPct >= 0 ? '+' : '') + gainPct.toFixed(0) + '%</b>' : '') + '</span>'
        + '</div>'
        + '<span class="ig2-mark" style="left:' + pCost.toFixed(2) + '%"><i></i>'
        + '<b class="ig2-mark-pill">매수가 ' + eok(cost) + '</b></span>'
        + '</div>'
        + '<div class="ig2-gauge-axis">'
        + '<span><i style="background:#ff9f0a"></i>보수 −5%</span>'
        + '<span class="b2"><i style="background:#0a84ff"></i>중립 현재</span>'
        + '<span><i style="background:#34c759"></i>낙관 +5%</span>'
        + '</div>'
        + '<div class="ig2-scn">'
        + rows.map(function (r) {
          var m = r.v - cost;
          var pct = cost ? (m / cost * 100) : 0;
          var tipHtml = '<b>' + r.k + ' 시세 ' + eok(r.v) + '원</b><br/>매수가 ' + eok(cost) + '원 대비 마진 ' + (m >= 0 ? '+' : '−') + eok(Math.abs(m)) + '원 (' + (pct >= 0 ? '+' : '−') + Math.abs(pct).toFixed(1) + '%)';
          return '<div class="ig2-scn-it ' + r.cls + (r.k === '중립' ? ' on' : '') + '" data-ig2tip="' + esc(tipHtml) + '">'
            + '<span>' + r.k + ' <em style="font-style:normal;font-size:.55rem;opacity:.8">' + r.d + '</em></span>'
            + '<b>' + (m >= 0 ? '+' : '−') + eok(Math.abs(m)) + '</b>'
            + '<em>' + (pct >= 0 ? '+' : '−') + Math.abs(pct).toFixed(1) + '%</em></div>';
        }).join('')
        + '</div>'
        + '<div class="ig2-kv" style="margin-top:10px"><span>지금 위치</span><b><span class="ig2-pill ' + status.c + '">' + status.t + '</span></b></div>'
        + '<p class="ig2-note">매수가 = 분양가 + 입주권 프리미엄(위 계산 결과). 보수·낙관은 현재 시세의 ±5% 가정입니다. '
        + '시세가 <b>' + eok(bear) + '원</b>까지 내려도 마진이 ' + (bear - cost >= 0 ? '남습니다' : '사라집니다') + '.</p>';
    }
    paint();
    if (!sec.__ig2safe) {
      sec.__ig2safe = 1;
      whenVisible(sec, paint);
    }
    host.__paint = paint;
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ② 비례율·권리가액 보너스 바 (#rightValueCalc)
     ═══════════════════════════════════════════════════════════════════ */
  function mountRightValue() {
    var sec = $('rightValueCalc');
    if (!sec) return false;
    var host = sec.querySelector('.ig2-card.ig2-rvcard');
    if (!host) {
      var out = sec.querySelector('.sg5x-out');
      if (!out) return false;
      host = mkCard('ig2-rvcard');
      host.innerHTML = headHtml('i-calc', '권리가액 보너스', '비례율이 오르면 권리가액은 얼마나 늘까요',
        '100% 기준선에서 비례율이 95%·105%로 움직일 때 권리가액이 얼마나 줄고 느는지 막대로 견줍니다.')
        + '<div class="ig2-rv-body"></div>';
      if (out.parentNode) out.parentNode.insertBefore(host, out.nextSibling);
      else sec.appendChild(host);
    }
    var body = host.querySelector('.ig2-rv-body');
    if (!body) return false;

    function paint() {
      var a = parseMoney(txt('rvxRv95')), b = parseMoney(txt('rvxRv100')), c = parseMoney(txt('rvxRv105'));
      if (!b) { body.innerHTML = '<p class="ig2-note">공시가격이나 대지지분을 넣으면 비례율별 권리가액이 그려집니다.</p>'; return; }
      var rows = [
        { k: '95%', v: a, cls: 'down', tag: '비례율 95%' },
        { k: '100%', v: b, cls: 'base', tag: '기준 비례율 100%' },
        { k: '105%', v: c, cls: 'up', tag: '비례율 105%' }
      ];
      var maxD = Math.max(Math.abs(a - b), Math.abs(c - b), 1);
      body.innerHTML = rows.map(function (r) {
        var d = r.v - b;
        var pct = Math.abs(d) / maxD * 50;
        var style = r.cls === 'base'
          ? 'left:50%;width:0.5%'
          : (d >= 0 ? 'left:50%;width:' + pct.toFixed(2) + '%' : 'left:' + (50 - pct).toFixed(2) + '%;width:' + pct.toFixed(2) + '%');
        var tipHtml = '<b>' + r.tag + '</b><br/>권리가액 ' + eok(r.v) + '원' + (r.cls === 'base' ? ' (기준)' : '<br/>100% 대비 ' + (d >= 0 ? '+' : '−') + eok(Math.abs(d)) + '원');
        return '<div class="ig2-rv-row" data-ig2tip="' + esc(tipHtml) + '">'
          + '<span class="ig2-rv-k">' + r.k + '</span>'
          + '<span class="ig2-rv-track"><span class="ig2-rv-zero"></span><i class="ig2-rv-seg ' + r.cls + '" style="' + style + '"></i></span>'
          + '<span class="ig2-rv-v ' + (r.cls === 'base' ? '' : r.cls) + '">' + eok(r.v)
          + (r.cls === 'base' ? '<em>기준</em>' : '<em>' + (d >= 0 ? '+' : '−') + eok(Math.abs(d)) + '</em>') + '</span>'
          + '</div>';
      }).join('')
        + '<div class="ig2-kv" style="margin-top:9px"><span>기준 금액(감정가)</span><b class="acc">' + eok(parseMoney(txt('rvxBasisV')) || b) + '원</b></div>'
        + '<p class="ig2-note">비례율 1%p 변화는 권리가액 <b>' + eok(b * 0.01) + '원</b> 차이입니다. 확정 권리가액은 감정평가·관리처분계획으로 정해집니다.</p>';
    }
    paint();
    whenVisible(sec, paint);
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ③ 자금 흐름 스택 (#fundPlan) · 이주비 레일 (#moveLoanCalc)
     ═══════════════════════════════════════════════════════════════════ */
  function mountFund() {
    var sec = $('fundPlan');
    if (!sec) return false;
    var host = sec.querySelector('.ig2-card.ig2-flow-card');
    if (!host) {
      var res = sec.querySelector('.fp-result');
      if (!res) return false;
      host = mkCard('ig2-flow-card');
      host.innerHTML = headHtml('i-trend', '자금 흐름', '돈은 언제, 얼마씩 나가나요',
        '계약·중도금·잔금 세 시점의 현금 유출을 Apple Wallet처럼 쌓아 봅니다. 이주비 대출은 유입, 입주 때 상계됩니다.')
        + '<div class="ig2-flow-body"></div>';
      if (res.parentNode) res.parentNode.insertBefore(host, res.nextSibling);
      else sec.appendChild(host);
    }
    var body = host.querySelector('.ig2-flow-body');
    if (!body) return false;

    function paint() {
      var lg = ['fpLg1', 'fpLg2', 'fpLg3', 'fpLg4', 'fpLg5', 'fpLg6'].map(function (id) { return parseMoney(txt(id)); });
      var total = parseMoney(txt('fpTotal')) || lg.reduce(function (a, b) { return a + b; }, 0);
      if (!total) { body.innerHTML = '<p class="ig2-note">계산기에서 종전자산·평형을 고르면 자금 흐름이 그려집니다.</p>'; return; }
      var cols = [
        { k: '계약할 때', segs: [{ c: 's1', v: lg[0], n: '계약금' }] },
        { k: '중도금 낼 때', segs: [{ c: 's2', v: lg[1], n: '중도금' }, { c: 's4', v: lg[3], n: '이주비 이자' }] },
        { k: '입주·잔금', segs: [{ c: 's3', v: lg[2], n: '잔금' }, { c: 's5', v: lg[4], n: '취득세' }, { c: 's6', v: lg[5], n: '후불제 이자' }] }
      ];
      var lim = parseMoney(txt('fpLimit'));
      var maxStage = Math.max.apply(null, cols.map(function (c) {
        return c.segs.reduce(function (a, s) { return a + s.v; }, 0);
      }).concat([1]));
      var BAR_H = 112;
      body.innerHTML = '<div class="ig2-flow">'
        + cols.map(function (c) {
          var sum = c.segs.reduce(function (a, s) { return a + s.v; }, 0);
          var tipHtml = '<b>' + c.k + ' · ' + eok(sum) + '원</b><br/>' + c.segs.filter(function (s) { return s.v > 0; })
            .map(function (s) { return s.n + ' ' + eok(s.v) + '원'; }).join('<br/>');
          var stageH = Math.max(10, sum / maxStage * BAR_H);
          return '<div class="ig2-flow-col" data-ig2tip="' + esc(tipHtml) + '">'
            + '<p class="ig2-flow-v">' + eok(sum) + '</p>'
            + '<div class="ig2-flow-bar" style="height:' + stageH.toFixed(1) + 'px">'
            + c.segs.map(function (s) {
              if (s.v <= 0) return '';
              return '<i class="ig2-flow-seg ' + s.c + '" style="height:' + (s.v / sum * 100).toFixed(2) + '%"></i>';
            }).join('')
            + '</div><p class="ig2-flow-k">' + c.k + '</p></div>';
        }).join('')
        + '</div>'
        + '<div class="ig2-legend">'
        + '<span><i class="s1"></i>계약금</span><span><i class="s2"></i>중도금</span><span><i class="s3"></i>잔금</span>'
        + '<span><i class="s4"></i>이주비 이자</span><span><i class="s5"></i>취득세</span><span><i class="s6"></i>후불제 이자</span>'
        + '</div>'
        + (lim ? '<div class="ig2-flow-io">' + ic('i-trend', 13)
          + '<span>이주 시점 <b>이주비 대출 ' + eok(lim) + '원</b> 유입 → 입주·잔금 때 분담금과 <b>상계</b>되어 실제 자기부담은 위 금액입니다.</span></div>' : '')
        + '<p class="ig2-note">단계 비율은 이해를 돕는 가정치입니다. 실제 납부 일정은 관리처분계획과 조합 통지로 확정됩니다.</p>';
    }
    paint();
    whenVisible(sec, paint);
    return true;
  }

  function mountMoveLoan() {
    var sec = $('moveLoanCalc');
    if (!sec) return false;
    var host = sec.querySelector('.ig2-card.ig2-loan-card');
    if (!host) {
      var out = sec.querySelector('.sg5x-out');
      if (!out) return false;
      host = mkCard('ig2-loan-card');
      host.innerHTML = headHtml('i-trend', '이주비 흐름', '빌리는 돈과 이자는 시간이 갈수록 이렇게 쌓입니다',
        '한도까지 빌렸을 때 월 이자와 기간 총 이자를 시간 축 위에서 봅니다.')
        + '<div class="ig2-loan-body"></div>';
      if (out.parentNode) out.parentNode.insertBefore(host, out.nextSibling);
      else sec.appendChild(host);
    }
    var body = host.querySelector('.ig2-loan-body');
    if (!body) return false;

    function paint() {
      var lim = parseMoney(txt('mlcLimit'));
      var month = parseMoney(txt('mlcMonthly'));
      var totalInt = parseMoney(txt('mlcTotalInt'));
      var mLabel = txt('mlcMonthsLabel');
      var months = num(String(mLabel).replace(/[^\d.]/g, ''), 30);
      var ltv = txt('mlcLtvLabel') || txt('mlcLtv');
      if (!lim && !totalInt) { body.innerHTML = '<p class="ig2-note">감정평가액과 주택 수를 고르면 이주비 흐름이 그려집니다.</p>'; return; }
      var pct = clamp2(months / 72 * 100);
      body.innerHTML = ''
        + '<div class="ig2-kv"><span>유입 · 이주비 한도</span><b class="acc">' + eok(lim) + '원</b></div>'
        + '<div class="ig2-kv"><span>유출 · 월 이자</span><b>월 ' + eok(month) + '원</b></div>'
        + '<div class="ig2-kv"><span>유출 · 기간 총 이자</span><b class="neg">' + eok(totalInt) + '원</b></div>'
        + '<div class="ig2-rail">'
        + '<div class="ig2-rail-track"><span class="ig2-rail-fill" style="width:' + pct.toFixed(2) + '%"></span></div>'
        + '<span class="ig2-rail-mark" style="left:' + pct.toFixed(2) + '%"><i></i></span>'
        + '</div>'
        + '<div class="ig2-rail-ax"><span>0개월</span><span>36</span><span>72개월</span></div>'
        + '<p class="ig2-note">이주 기간 <b>' + (mLabel || months + '개월') + '</b>' + (ltv ? ' · ' + (/LTV/i.test(ltv) ? ltv : 'LTV ' + ltv) : '') +
        '. 원금은 입주 때 한꺼번에 갚는 만기일시상환·단리 가정입니다. 실제 한도·금리는 조합·금융기관 협약에 따릅니다.</p>';
    }
    paint();
    whenVisible(sec, paint);
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ④ 단독 vs 공동명의 듀얼 바 (#v200Joint)
     ═══════════════════════════════════════════════════════════════════ */
  function mountJoint() {
    var sec = $('v200Joint');
    if (!sec) return false;
    var host = sec.querySelector('.ig2-card.ig2-joint-card');
    if (!host) {
      var bars = sec.querySelector('.v200-bars');
      if (!bars) return false;
      host = mkCard('ig2-joint-card');
      host.innerHTML = headHtml('i-buildings', '세금 비교', '단독과 공동명의, 세금은 어디서 갈리나요',
        'Apple 스크린타임처럼 두 경우의 세금을 같은 자에 놓고, 차이만 초록으로 표시합니다.')
        + '<div class="ig2-joint-body"></div>';
      if (bars.parentNode) bars.parentNode.insertBefore(host, bars.nextSibling);
      else sec.appendChild(host);
    }
    var body = host.querySelector('.ig2-joint-body');
    if (!body) return false;

    function paint() {
      var solo = parseMoney(txt('jnSoloTotal'));
      var joint = parseMoney(txt('jnJointTotal'));
      var soloLoan = parseMoney(txt('jnSoloLoan'));
      var jointLoan = parseMoney(txt('jnJointLoan'));
      if (!solo && !joint) { body.innerHTML = '<p class="ig2-note">분양가와 지분을 넣으면 두 경우의 세금이 그려집니다.</p>'; return; }
      function segs(prefix) {
        return [
          { c: 'c1', v: parseMoney(txt(prefix + 'Acq')), n: '취득세·부대비용' },
          { c: 'c2', v: parseMoney(txt(prefix + 'Prop')), n: '종부세' },
          { c: 'c3', v: parseMoney(txt(prefix + 'Tr')), n: '양도세' },
          { c: 'c4', v: parseMoney(txt(prefix + 'He')), n: '건보료' }
        ];
      }
      var S = segs('jnSolo'), J = segs('jnJoint');
      var max = Math.max(solo, joint, 1);
      function row(label, note, total, seg) {
        var sum = seg.reduce(function (a, s) { return a + Math.max(0, s.v); }, 0) || total;
        var filled = seg.filter(function (s) { return s.v > 0; });
        var order = filled.length ? filled : [{ c: 'c1', v: total, n: '세금' }];
        var used = order.reduce(function (a, s) { return a + s.v; }, 0) || 1;
        var w = clamp2(total / max * 100);
        return '<div class="ig2-dual-row">'
          + '<div class="ig2-dual-top"><span>' + esc(label) + '<em>' + esc(note) + '</em></span><b>' + eok(total) + '원</b></div>'
          + '<div class="ig2-dual-bar" style="width:' + w.toFixed(2) + '%">'
          + order.map(function (s) {
            var tipHtml = '<b>' + esc(label) + ' · ' + eok(total) + '원</b><br/>' + s.n + ' ' + eok(s.v) + '원';
            return '<i class="' + s.c + '" style="width:' + (s.v / used * 100).toFixed(2) + '%" data-ig2tip="' + esc(tipHtml) + '"></i>';
          }).join('')
          + '</div></div>';
      }
      var diff = solo - joint;
      var best = diff > 0 ? { t: '공동명의', v: diff } : (diff < 0 ? { t: '단독명의', v: -diff } : null);
      body.innerHTML = '<div class="ig2-dual">'
        + row('단독명의', '내 명의 100%', solo, S)
        + row('공동명의', txt('jnShareLbl') || '50:50', joint, J)
        + '</div>'
        + (best
          ? '<div class="ig2-save"><span>' + best.t + '가 유리 · 세금 차이</span><b>−' + eok(best.v) + '원</b></div>'
          : '<div class="ig2-save flat"><span>세금 차이</span><b>거의 없음</b></div>')
        + (soloLoan && jointLoan ? '<div class="ig2-dual" style="margin-top:12px">'
          + (function () {
            var mx = Math.max(soloLoan, jointLoan, 1);
            var rows2 = [
              { k: '단독 대출 한도', v: soloLoan, c: 'c2', note: '내 소득 기준' },
              { k: '공동 대출 한도', v: jointLoan, c: 'c1', note: '부부 소득 합산' }
            ];
            return rows2.map(function (r) {
              var tipHtml = '<b>' + r.k + '</b><br/>' + eok(r.v) + '원 (DSR 40% · 30년 · 4.5% 가정)';
              return '<div class="ig2-dual-row"><div class="ig2-dual-top"><span>' + r.k + '<em>' + r.note + '</em></span><b>' + eok(r.v) + '원</b></div>'
                + '<div class="ig2-dual-bar" style="width:' + (r.v / mx * 100).toFixed(2) + '%" data-ig2tip="' + esc(tipHtml) + '"><i class="' + r.c + '" style="width:100%"></i></div></div>';
            }).join('');
          })()
          + '</div>' : '')
        + '<p class="ig2-note">취득세·종부세·양도세·건보료를 일반 가정으로 계산한 참고값입니다. 실제 세액은 세무 상담으로 확정하세요.</p>';
    }
    paint();
    whenVisible(sec, paint);
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑤ 임대차·명도 정산 비율 (#v200Lease)
     ═══════════════════════════════════════════════════════════════════ */
  function mountLease() {
    var sec = $('v200Lease');
    if (!sec) return false;
    /* v473: 임대차·명도는 자체 iOS 인포그래픽(.ls473)으로 다시 그렸다 */
    if (sec.querySelector('.ls473')) return false;
    var host = sec.querySelector('.ig2-card.ig2-lease-card');
    if (!host) {
      var bars = sec.querySelector('.v200-bars');
      if (!bars) return false;
      host = mkCard('ig2-lease-card');
      host.innerHTML = headHtml('i-scale', '정산 비율', '보증금과 명도 비용, 얼마나 준비됐나요',
        '필요액에서 보증금이 차지하는 비중과, 준비된 돈으로 채워지는 비율을 한 줄로 봅니다.')
        + '<div class="ig2-lease-body"></div>';
      if (bars.parentNode) bars.parentNode.insertBefore(host, bars.nextSibling);
      else sec.appendChild(host);
    }
    var body = host.querySelector('.ig2-lease-body');
    if (!body) return false;

    function paint() {
      var dep = parseMoney(txt('lsDep'));
      var avail = parseMoney(txt('lsAvail'));
      var need = parseMoney(txt('lsNeedUse'));
      var short = parseMoney(txt('lsShortUse'));
      if (!need) { body.innerHTML = '<p class="ig2-note">보증금과 비용을 입력하면 정산 비율이 그려집니다.</p>'; return; }
      var depPct = clamp2(dep / need * 100);
      var cover = clamp2(avail / need * 100);
      var renew = sec.querySelector('#lsRenewal .on');
      var isRenew = !renew || renew.getAttribute('data-renewal') === 'use';
      body.innerHTML = ''
        + '<div class="ig2-settle-bar" role="img" aria-label="필요액 중 보증금 ' + Math.round(depPct) + '%">'
        + '<i class="dep" style="width:' + depPct.toFixed(2) + '%"></i>'
        + '<i class="etc" style="width:' + (100 - depPct).toFixed(2) + '%"></i>'
        + '</div>'
        + '<div class="ig2-settle-line"><i style="left:' + cover.toFixed(2) + '%"></i></div>'
        + '<div class="ig2-kv" style="margin-top:12px"><span>필요액</span><b>' + eok(need) + '원</b></div>'
        + '<div class="ig2-kv"><span>보증금 비중</span><b>' + Math.round(depPct) + '% · ' + eok(dep) + '원</b></div>'
        + '<div class="ig2-kv"><span>준비율 (현금+한도)</span><b class="' + (short > 0 ? 'neg' : 'pos') + '">' + Math.round(cover) + '%' + (short > 0 ? ' · 부족 ' + eok(short) + '원' : ' · 충분') + '</b></div>'
        + '<div class="ig2-chips">'
        + '<div class="ig2-chip' + (isRenew ? ' on' : '') + '" data-ig2tip="<b>계약갱신청구권 사용</b><br/>2년 더 세입자가 거주 · 월세 인상 5% 이내 · 명도비 없음"><span>갱신 사용</span><b>2년 더</b></div>'
        + '<div class="ig2-chip' + (!isRenew ? ' on' : '') + '" data-ig2tip="<b>갱신 없이 명도</b><br/>보증금 반환 + 명도비·이사비·대체 주거비"><span>명도</span><b>보증금 반환</b></div>'
        + '</div>'
        + '<p class="ig2-note">흰 선은 <b>준비된 돈</b>이 필요액의 몇 %까지 닿는지를 나타냅니다. 명도비는 협의 사항이라 실제 금액과 다를 수 있습니다.</p>';
    }
    paint();
    whenVisible(sec, paint);
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑥ 산점도 버블 · 스포트라이트 · 사분면 (#v3Scatter)
     ═══════════════════════════════════════════════════════════════════ */
  function enhanceScatter() {
    var box = $('v3Scatter');
    if (!box) return false;
    var svg = box.querySelector('svg.v3-scatter-svg');
    if (!svg) return false;
    if (!box.__ig2q) {
      box.__ig2q = 1;
      var NS = 'http://www.w3.org/2000/svg';
      var g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'ig2-quad-g');
      function ln(x1, y1, x2, y2) {
        var l = document.createElementNS(NS, 'line');
        l.setAttribute('class', 'ig2-quad');
        l.setAttribute('x1', x1); l.setAttribute('y1', y1);
        l.setAttribute('x2', x2); l.setAttribute('y2', y2);
        return l;
      }
      function lb(x, y, t, anchor) {
        var e = document.createElementNS(NS, 'text');
        e.setAttribute('class', 'ig2-quad-lb');
        e.setAttribute('x', x); e.setAttribute('y', y);
        e.setAttribute('text-anchor', anchor || 'start');
        e.textContent = t;
        return e;
      }
      /* 사분면 기준: x=시기 중앙, y=평당가 중앙 */
      g.appendChild(ln(167, 26, 167, 224));
      g.appendChild(ln(48, 118, 292, 118));
      g.appendChild(lb(52, 20, '평당가 높음 · 선도'));
      g.appendChild(lb(290, 20, '평당가 높음 · 후발', 'end'));
      var spot = document.createElementNS(NS, 'circle');
      spot.setAttribute('class', 'ig2-spot');
      spot.setAttribute('cx', 268); spot.setAttribute('cy', 182); spot.setAttribute('r', 15);
      var pulse = document.createElementNS(NS, 'circle');
      pulse.setAttribute('class', 'ig2-pulse');
      pulse.setAttribute('cx', 268); pulse.setAttribute('cy', 182); pulse.setAttribute('r', 13);
      var first = svg.querySelector('g.v3-dot-btn');
      if (first && first.parentNode) {
        first.parentNode.insertBefore(g, first);
        first.parentNode.appendChild(spot);
        first.parentNode.appendChild(pulse);
      } else {
        svg.appendChild(g); svg.appendChild(spot); svg.appendChild(pulse);
      }
    }
    /* 점 터치 → 스포트라이트 + 햅틱 */
    if (!box.__ig2bound) {
      box.__ig2bound = 1;
      box.addEventListener('pointerdown', function (e) {
        var g = e.target && e.target.closest ? e.target.closest('.v3-dot-btn') : null;
        if (!g) return;
        haptic();
        var c = g.querySelector('circle.v3-dot-main');
        if (!c) return;
        var spot = box.querySelector('.ig2-spot');
        if (spot) {
          spot.setAttribute('cx', c.getAttribute('cx'));
          spot.setAttribute('cy', c.getAttribute('cy'));
          spot.setAttribute('r', 15);
          spot.classList.add('on');
          clearTimeout(box.__ig2spot);
          box.__ig2spot = setTimeout(function () {
            requestAnimationFrame(function () { spot.setAttribute('r', 19); });
          }, 16);
          clearTimeout(box.__ig2spotOff);
          box.__ig2spotOff = setTimeout(function () { spot.classList.remove('on'); }, 2200);
        }
        var raw = g.getAttribute('data-sc-tip') || '';
        if (raw) {
          var tmp = document.createElement('div');
          tmp.innerHTML = raw;
          var plain = (tmp.textContent || '').replace(/\s+/g, ' ').trim();
          showTip(esc(plain).replace(/&lt;br\/&gt;/g, ' ') || esc(plain), e.clientX, e.clientY);
        }
      }, { passive: true });
    }
    return true;
  }

  /* 아실 전국 순위 — 상위 5곳 (2-C Podium) */
  function mountAsilBubbles() {
    var sec = $('asilNationalBox');
    if (!sec) return false;
    var list = sec.querySelector('#asilList');
    if (!list) return false;
    var host = sec.querySelector('.pd-wrap');
    if (!host) {
      host = document.createElement('div');
      host.className = 'pd-wrap';
      host.setAttribute('data-sg5-numskip', '1');
      list.parentNode.insertBefore(host, list);
      var cap = document.createElement('p');
      cap.className = 'ig2-bub-cap';
      list.parentNode.insertBefore(cap, host);
      cap.textContent = '상위 5곳 한눈에 · 카드를 누르면 단지 정보';
      host.__cap = cap;
    }
    function parts(it) {
      var name = String((it.querySelector('.asl-name') || {}).textContent || '').trim();
      var val = String((it.querySelector('.asl-val') || {}).textContent || '').trim();
      var addr = String((it.querySelector('.asl-addr') || {}).textContent || '').trim();
      var addrShort = addr.split(/\s+/).filter(Boolean).slice(-2).join(' ');
      var sub = String((it.querySelector('.asl-sub') || {}).textContent || '').trim();
      var dl = it.querySelector('.asl-delta');
      var dlt = dl ? String(dl.textContent || '').trim() : '';
      var short = '';
      if (dlt) short = dlt + '건';
      else {
        var ps = sub.split('·').map(function (s) { return s.trim(); }).filter(Boolean);
        short = ps.length > 2 ? ps.slice(1).join(' · ') : ps.join(' · ');
      }
      var tip = '<b>' + esc(name) + '</b><br/>' + esc(val) + (addr ? '<br/>' + esc(addr) : '') + (sub ? '<br/>' + esc(sub) : '');
      return { name: name, val: val, addr: addr, addrShort: addrShort, short: short, tip: tip };
    }
    function paint() {
      var items = $$('.asl-item', list).slice(0, 5);
      if (!items.length) { host.innerHTML = ''; return; }
      var ds = items.map(parts);
      var html = '<div class="pd-podium' + (ds.length === 2 ? ' pd-n2' : '') + '">' + ds.slice(0, 3).map(function (d, i) {
        var cls = i === 0 ? 'pd-a' : (i === 1 ? 'pd-b' : 'pd-c');
        var rank = i === 0 ? '👑 1위' : (i + 1) + '위';
        return '<button type="button" class="pd-card ' + cls + '" data-ig2tip="' + esc(d.tip) + '"'
          + ' aria-label="' + esc(rank + ' ' + d.name + ' ' + d.val + (d.addr ? ' ' + d.addr : '')) + '">'
          + '<span class="pd-r">' + rank + '</span>'
          + '<span class="pd-n">' + esc(d.name) + '</span>'
          + '<span class="pd-v">' + esc(d.val) + '</span>'
          + (d.short ? '<span class="pd-d">' + esc(d.short) + '</span>' : '')
          + (i === 0 && d.addrShort ? '<span class="pd-ad">' + esc(d.addrShort) + '</span>' : '')
          + '</button>';
      }).join('') + '</div>';
      if (ds.length > 3) {
        html += '<div class="pd-rest">' + ds.slice(3).map(function (d, i) {
          var rank = i + 4;
          return '<button type="button" class="pd-row" data-ig2tip="' + esc(d.tip) + '"'
            + ' aria-label="' + esc(rank + '위 ' + d.name + ' ' + d.val + (d.addr ? ' ' + d.addr : '')) + '">'
            + '<i>' + rank + '</i><b>' + esc(d.name) + '</b><em>' + esc(d.val) + '</em></button>';
        }).join('') + '</div>';
      }
      host.innerHTML = html;
      fitVals();
    }
    function fitVals() {
      $$('.pd-v, .pd-row em', host).forEach(function (v) {
        v.style.fontSize = '';
        var guard = 0;
        while (v.scrollWidth > v.clientWidth && guard < 26) {
          var fs = parseFloat(getComputedStyle(v).fontSize) || 14;
          if (fs <= 9) break;
          v.style.fontSize = (fs - 0.5).toFixed(1) + 'px';
          guard++;
        }
      });
    }
    paint();
    /* v356.3 — fitVals 는 값마다 scrollWidth 를 재며 글자 크기를 0.5px 씩 줄이는 루프(최대 26회×값 개수)라
       문서 배치를 다시 잰다. 그런데 아래 옵저버가 <html class> 변화마다 이를 불러, 화면 전환(v352 가
       v352-vt 클래스를 붙였다 뗀다)마다 700~1,090ms 를 썼다(실측 CDP Profiler, market 첫 방문).
       → 프레임 하나로 모아 한 번만, 전환 창이 열려 있으면 닫힌 뒤로 미룬다(보이는 결과는 같다). */
    var fitRaf = 0;
    function fitSoon() {
      if (fitRaf) return;
      fitRaf = requestAnimationFrame(function () {
        fitRaf = 0;
        if (window.SG5Sched && SG5Sched.busy()) { SG5Sched.after('v239fit', fitVals, 60); return; }
        try { fitVals(); } catch (e) {}
      });
    }
    var paintRaf = 0;
    function paintSoon() {
      if (paintRaf) return;
      paintRaf = requestAnimationFrame(function () {
        paintRaf = 0;
        if (window.SG5Sched && SG5Sched.busy()) { SG5Sched.after('v239paint', paint, 120); return; }
        try { paint(); } catch (e) {}
      });
    }
    whenVisible(sec, paint);
    window.addEventListener('resize', function () { fitSoon(); }, { passive: true });
    if ('MutationObserver' in window && !window.__pdFsMo) {
      window.__pdFsMo = 1;
      new MutationObserver(fitSoon)
        .observe(document.documentElement, { attributes: true, attributeFilter: ['data-bighand', 'data-theme', 'class'] });
    }
    if ('MutationObserver' in window && !list.__ig2mo) {
      list.__ig2mo = 1;
      new MutationObserver(paintSoon).observe(list, { childList: true });
    }
    host.__paint = paint;
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑦ 구역 대결 바 (#zoneCompare)
     ═══════════════════════════════════════════════════════════════════ */
  function compareZones() {
    var sec = $('zoneCompare');
    if (!sec) return false;
    var rows = sec.querySelector('#zcRows');
    if (!rows) return false;
    var list = $$('.zc-row', rows);
    if (!list.length) return false;

    list.forEach(function (row) {
      if (row.getAttribute('data-ig2done') === '1') return;
      var k = String((row.querySelector('.zc-k') || {}).textContent || '').trim();
      var cs = $$('.zc-v', row);
      if (cs.length < 2) return;
      var a = cs[0], b = cs[1];
      var aTxt = a.textContent || '', bTxt = b.textContent || '';
      var win = -1, note = '', va = 0, vb = 0, unit = '';

      if (k.indexOf('세대수') >= 0) {
        va = num((aTxt.match(/([\d,]+)\s*세대/) || [])[1], 0);
        vb = num((bTxt.match(/([\d,]+)\s*세대/) || [])[1], 0);
        if (va && vb && va !== vb) { win = va > vb ? 0 : 1; note = '세대수 우위'; }
      } else if (k.indexOf('역세권') >= 0) {
        va = num((aTxt.match(/도보\s*(\d+)\s*분/) || [])[1], 0);
        vb = num((bTxt.match(/도보\s*(\d+)\s*분/) || [])[1], 0);
        if (va && vb && va !== vb) { win = va < vb ? 0 : 1; note = '도보 우위'; unit = '분'; va = 100 - va; vb = 100 - vb; }
      } else if (k.indexOf('학군') >= 0) {
        va = num((aTxt.match(/([\d,.]+)\s*m\b/) || [])[1], 0);
        vb = num((bTxt.match(/([\d,.]+)\s*m\b/) || [])[1], 0);
        if (va && vb && va !== vb) { win = va < vb ? 0 : 1; note = '거리 우위'; unit = 'm'; va = 1000 / va; vb = 1000 / vb; }
      } else if (k.indexOf('사업 단계') >= 0) {
        var ad = (aTxt.match(/(\d{4})\.(\d{2})\.(\d{2})/) || []);
        var bd = (bTxt.match(/(\d{4})\.(\d{2})\.(\d{2})/) || []);
        if (ad.length && bd.length) {
          var an = ad[1] * 10000 + ad[2] * 100 + ad[3];
          var bn = bd[1] * 10000 + bd[2] * 100 + bd[3];
          if (an !== bn) { win = an < bn ? 0 : 1; note = '먼저 진입'; va = 0; vb = 0; }
        }
      } else if (k.indexOf('사업 규모') >= 0) {
        va = num((aTxt.match(/([\d,]+)\s*㎡/) || [])[1], 0);
        vb = num((bTxt.match(/([\d,]+)\s*㎡/) || [])[1], 0);
        if (va && vb && va !== vb) { win = va > vb ? 0 : 1; note = '규모 우위'; unit = '㎡'; }
      }
      if (win < 0) return;
      row.setAttribute('data-ig2done', '1');
      var wc = cs[win], lc = cs[1 - win];
      var tag = document.createElement('i');
      tag.className = 'ig2-win';
      tag.textContent = note;
      wc.appendChild(tag);
      row.classList.add('ig2-better');

      if (!va || !vb) return;
      var mx = Math.max(va, vb) || 1;
      var z = document.createElement('div');
      z.className = 'ig2-zbars';
      var nmA = '서금사5';
      var nmB = txt('zcSelName') || '비교 구역';
      z.innerHTML = '<div><em>' + esc(nmA) + '</em><span class="tr"><i class="a' + (win === 0 ? ' win' : '') + '" style="width:' + (va / mx * 100).toFixed(1) + '%"></i></span></div>'
        + '<div><em>' + esc(nmB) + '</em><span class="tr"><i class="b' + (win === 1 ? ' win' : '') + '" style="width:' + (vb / mx * 100).toFixed(1) + '%"></i></span></div>';
      row.appendChild(z);
    });
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑧ 평형 구성 비율 바 (#design)
     ═══════════════════════════════════════════════════════════════════ */
  var UNIT_MIX = [
    { c: 'm1', k: '소형 59', n: 596, t: '59타입', note: '전용 59.62~59.95㎡' },
    { c: 'm2', k: '중소형 84', n: 2183, t: '84타입', note: '전용 84.18~84.88㎡' },
    { c: 'm3', k: '중대형 95~127', n: 637, t: '95T·99·103T·116·127', note: '99 454 · 127 120 · 116 55 · 95T·103T 각 4' },
    { c: 'm4', k: '임대 39', n: 386, t: '39타입', note: '임대주택' }
  ];
  function mountUnitMix() {
    var sec = $('design');
    if (!sec) return false;
    var host = sec.querySelector('.ig2-card.ig2-mix-card');
    if (!host) {
      var desc = sec.querySelector('.section-desc');
      if (!desc) return false;
      host = mkCard('ig2-mix-card');
      var total = UNIT_MIX.reduce(function (a, b) { return a + b.n; }, 0);
      host.innerHTML = headHtml('i-buildings', '평형 구성', '3,802세대는 어떤 평형으로 채워지나요',
        'iPhone 저장공간처럼 한 줄에 담았습니다. 84타입이 절반을 넘고, 임대 386세대가 따로 있습니다.')
        + '<div class="ig2-mix-bar" role="img" aria-label="59타입 15.7%, 84타입 57.4%, 중대형 16.8%, 임대 10.2%">'
        + UNIT_MIX.map(function (u) {
          var p = u.n / total * 100;
          return '<i class="' + u.c + '" style="flex:0 0 ' + p.toFixed(2) + '%">' + (p >= 10 ? Math.round(p) + '%' : '') + '</i>';
        }).join('')
        + '</div>'
        + '<div class="ig2-mix-legend">'
        + UNIT_MIX.map(function (u) {
          var p = u.n / total * 100;
          var tipHtml = '<b>' + u.t + '</b><br/>' + u.n.toLocaleString() + '세대 · ' + p.toFixed(1) + '%' + (u.note ? '<br/>' + u.note : '');
          return '<button type="button" class="ig2-mix-it" data-ig2tip="' + esc(tipHtml) + '">'
            + '<i class="' + u.c + '"></i><span>' + u.k + '</span><b>' + u.n.toLocaleString() + '</b></button>';
        }).join('')
        + '</div>'
        + '<p class="ig2-note">출처 · 부산광역시 금정구 고시 제2024-113호(2024.08.07 사업시행계획인가) 주택규모별 세대수. 합계 <b>' + total.toLocaleString() + '세대</b>.</p>';
      if (desc.parentNode) desc.parentNode.insertBefore(host, desc.nextSibling);
      else sec.appendChild(host);
    }
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑨ 도보·경사 운동 링 (#walkCommute)
     ═══════════════════════════════════════════════════════════════════ */
  function ringSvg(pct, cls, center, sub) {
    var r = 26, c = 2 * Math.PI * r;
    var fill = clamp(pct, 0, 1) * c;
    return '<div class="ig2-ring-c"><svg viewBox="0 0 60 60" aria-hidden="true">'
      + '<circle class="trk" cx="30" cy="30" r="' + r + '"></circle>'
      + '<circle class="fil ' + cls + '" cx="30" cy="30" r="' + r + '" stroke-dasharray="' + fill.toFixed(1) + ' ' + c.toFixed(1) + '"></circle>'
      + '</svg><em>' + center + (sub ? '<small>' + sub + '</small>' : '') + '</em></div>';
  }
  function mountWalkRings() {
    var sec = $('walkCommute');
    if (!sec) return false;
    var sum = sec.querySelector('.wk-sum');
    if (!sum) return false;
    var host = sec.querySelector('.ig2-card.ig2-walk-card');
    var tiles = $$('.wk-tile', sum);
    if (!tiles.length) return false;
    function parseTile(el) {
      var k = String((el.querySelector('.wk-tile-k') || {}).textContent || '').trim();
      var v = String((el.querySelector('b') || {}).textContent || '').trim();
      var s = String((el.querySelector('.wk-tile-s') || {}).textContent || '').trim();
      return { k: k, v: v, min: num(v, 0), s: s };
    }
    if (!host) {
      host = mkCard('ig2-walk-card');
      host.innerHTML = headHtml('i-pin', '도보 운동', '역까지 걷는 시간은 운동이 됩니다',
        '서동역·온천장역·서명초까지의 도보 시간을 링으로, 경사는 화살표 배지로 표시합니다.')
        + '<div class="ig2-walk-body"></div>';
      if (sum.parentNode) sum.parentNode.insertBefore(host, sum.nextSibling);
      else sec.appendChild(host);
    }
    var body = host.querySelector('.ig2-walk-body');
    if (!body) return false;

    function gradeOf(s) {
      if (/경계/.test(s)) return { t: '바로 옆', a: '→', c: 'green' };
      if (/평지/.test(s)) return { t: '평지', a: '→', c: 'green' };
      if (/오르막|고갯길/.test(s)) return { t: '오르막', a: '↗', c: 'red' };
      if (/내리막/.test(s)) return { t: '내리막', a: '↘', c: 'blue' };
      return { t: '완만', a: '→', c: 'amber' };
    }
    function paint() {
      var ts = $$('.wk-tile', sum).map(parseTile).slice(0, 3);
      if (!ts.length) return;
      var maxMin = Math.max.apply(null, ts.map(function (t) { return t.min; }).concat([40]));
      body.innerHTML = '<div class="ig2-rings">'
        + ts.map(function (t, i) {
          var g = gradeOf(t.s);
          var tipHtml = '<b>' + esc(t.k) + '</b><br/>도보 ' + esc(t.v) + ' · ' + esc(t.s);
          return '<div class="ig2-ring" data-ig2tip="' + esc(tipHtml) + '">'
            + ringSvg(t.min / maxMin, 'g' + (i + 1), esc(t.v), '도보')
            + '<span class="ig2-ring-k">' + esc(t.k.replace(/^[0-9]호선\s*/, '')) + '</span>'
            + '<span class="ig2-pill ' + g.c + ' ig2-grade">' + g.a + ' ' + g.t + '</span>'
            + '</div>';
        }).join('')
        + '</div>'
        + '<p class="ig2-note ig2-note-basis"><em>기준</em><span>가장 가까운 <b>구역 경계</b>에서 출발한 최단 시간입니다. 구역 안 위치에 따라 달라져, 중앙(557-16)에서 출발하면 <b>서동역 18분</b>·서명초 8분입니다.</span></p>';
    }
    paint();
    whenVisible(sec, paint);
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑩ 사업 지연 누적 손실 배터리 (#delay)
     ═══════════════════════════════════════════════════════════════════ */
  function mountDelay() {
    var sec = $('delay');
    if (!sec) return false;
    var grid = sec.querySelector('.v2-delay-grid');
    if (!grid) return false;
    var host = sec.querySelector('.ig2-card.ig2-delay-card');
    if (!host) {
      host = mkCard('ig2-delay-card');
      host.innerHTML = headHtml('i-trend', '지연 손실', '한 달·반년·1년이면 얼마가 쌓이나요',
        '세대당 연 금융비용 가정치로 계산한 누적 부담입니다. 배터리가 닳듯 오른쪽으로 쌓입니다.')
        + '<div class="ig2-delay-body"></div>';
      if (grid.parentNode) grid.parentNode.insertBefore(host, grid.nextSibling);
      else sec.appendChild(host);
    }
    var body = host.querySelector('.ig2-delay-body');
    if (!body) return false;

    function paint() {
      var annual = parseMoney(txt('v2AssumeVal'));
      if (!annual) annual = 7100000;
      var days = num((txt('v2DelayDays') || '').replace(/[^\d]/g, ''), 0);
      var perHouse = parseMoney(txt('v2CostPer'));
      var totalAll = parseMoney(txt('v2CostTotal'));
      var months = [1, 6, 12];
      var base = annual;
      var rows = months.map(function (m) {
        var v = Math.round(annual * m / 12);
        return { k: m + '개월', v: v, pct: clamp2(v / base * 100) };
      });
      body.innerHTML = '<div class="ig2-bats">'
        + rows.map(function (r) {
          var tipHtml = '<b>' + r.k + ' 지연</b><br/>세대당 약 ' + eok(r.v) + '원<br/>조합 전체 약 ' + eok(r.v * 3802) + '원';
          return '<div class="ig2-bat-row" data-ig2tip="' + esc(tipHtml) + '">'
            + '<span class="ig2-bat-k">' + r.k + '</span>'
            + '<span class="ig2-bat"><i style="width:' + r.pct.toFixed(1) + '%"></i></span>'
            + '<span class="ig2-bat-v">' + eok(r.v) + '<em>세대당</em></span></div>';
        }).join('')
        + '</div>'
        + '<div class="ig2-kv" style="margin-top:10px"><span>지금까지(' + (days ? n0(days) + '일' : '') + ')</span><b class="neg">' + eok(perHouse) + '원 / 세대</b></div>'
        + (totalAll ? '<div class="ig2-kv"><span>조합 전체 누적</span><b class="neg">' + eok(totalAll) + '원</b></div>' : '')
        + '<p class="ig2-note">세대당 연 금융비용 <b>' + eok(annual) + '원</b> 가정(이주비·공사비 금융비용을 3,802세대에 균등 배분). 실제 부담은 조합 차입 조건에 따라 달라집니다.</p>';
    }
    paint();
    whenVisible(sec, paint);
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑪ D-Day 카운트다운 링 (#scheduleCal)
     ═══════════════════════════════════════════════════════════════════ */
  function mountDDay() {
    var sec = $('scheduleCal');
    if (!sec) return false;
    var stats = sec.querySelector('.sc-stats');
    if (!stats) return false;
    var host = sec.querySelector('.ig2-card.ig2-dd-card');
    if (!host) {
      host = mkCard('ig2-dd-card');
      host.innerHTML = headHtml('i-clock', 'D-Day', '다음 일정까지 남은 날',
        '확정된 서금사5 일정만 링으로 표시합니다. 링이 가득 찰수록 날짜가 가깝습니다.')
        + '<div class="ig2-dd-body"></div>';
      if (stats.parentNode) stats.parentNode.insertBefore(host, stats.nextSibling);
      else sec.appendChild(host);
    }
    var body = host.querySelector('.ig2-dd-body');
    if (!body) return false;

    function ring(days, idx) {
      var r = 24, c = 2 * Math.PI * r;
      var fill = clamp(1 - Math.min(days, 180) / 180, 0.06, 1) * c;
      return '<div class="rig"><svg viewBox="0 0 56 56" aria-hidden="true">'
        + '<circle class="trk" cx="28" cy="28" r="' + r + '"></circle>'
        + '<circle class="fil" cx="28" cy="28" r="' + r + '" stroke-dasharray="' + fill.toFixed(1) + ' ' + c.toFixed(1) + '"></circle>'
        + '</svg><em>D-' + days + '<small>일 남음</small></em></div>';
    }
    function paint() {
      var cards = $$('#scTl .sc-card', sec).filter(function (c) {
        return c.getAttribute('data-kind') !== 'supply';
      });
      var picks = [];
      cards.forEach(function (c) {
        var w = c.querySelector('.sc-when em');
        var m = w ? String(w.textContent || '').match(/D-(\d+)/) : null;
        if (!m) return;
        picks.push({
          d: parseInt(m[1], 10),
          t: String((c.querySelector('.sc-t') || {}).textContent || '').trim(),
          when: String(((c.querySelector('.sc-when') || {}).textContent || '')).replace(/D-\d+/, '').trim()
        });
      });
      picks.sort(function (a, b) { return a.d - b.d; });
      picks = picks.slice(0, 3);
      if (!picks.length) {
        var hero = String((stats.textContent || '')).match(/D-(\d+)/);
        if (!hero) { body.innerHTML = '<p class="ig2-note">확정된 일정이 생기면 D-Day 링이 표시됩니다.</p>'; return; }
        picks = [{ d: parseInt(hero[1], 10), t: '다음 일정', when: '' }];
      }
      var one = picks.length === 1;
      body.innerHTML = '<div class="ig2-dd' + (one ? ' one' : '') + '" style="grid-template-columns:repeat(' + Math.min(3, picks.length) + ',minmax(0,1fr))">'
        + picks.map(function (p) {
          var tipHtml = '<b>' + esc(p.t) + '</b><br/>' + esc(p.when) + ' · D-' + p.d;
          return '<div class="ig2-dd-it' + (one ? ' wide' : '') + '" data-ig2tip="' + esc(tipHtml) + '">'
            + ring(p.d, 0)
            + '<span class="nm">' + esc(p.t.length > 26 ? p.t.slice(0, 26) + '…' : p.t) + '</span>'
            + '<span class="dt">' + esc(p.when) + '</span></div>';
        }).join('')
        + '</div>'
        + '<p class="ig2-note">일정 카드의 <b>.ics 저장</b>으로 휴대폰 캘린더에 바로 넣을 수 있습니다. 날짜 미정 절차는 링에 넣지 않았습니다.</p>';
    }
    paint();
    whenVisible(sec, paint);
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     부트 · 갱신
     ═══════════════════════════════════════════════════════════════════ */
  function safe(name, fn) {
    try { fn(); } catch (e) { if (window.console && console.warn) console.warn('[v239] ' + name, e && e.message); }
  }

  var mounted = {};
  function boot() {
    safe('css', injectCss);
    safe('tips', bindTips);
    if (!mounted.safety) mounted.safety = !!safe2(mountSafety);
    if (!mounted.rv) mounted.rv = !!safe2(mountRightValue);
    if (!mounted.fund) mounted.fund = !!safe2(mountFund);
    if (!mounted.loan) mounted.loan = !!safe2(mountMoveLoan);
    if (!mounted.joint) mounted.joint = !!safe2(mountJoint);
    if (!mounted.lease) mounted.lease = !!safe2(mountLease);
    if (!mounted.scatter) mounted.scatter = !!safe2(enhanceScatter);
    if (!mounted.asil) mounted.asil = !!safe2(mountAsilBubbles);
    if (!mounted.zone) mounted.zone = !!safe2(compareZones);
    if (!mounted.mix) mounted.mix = !!safe2(mountUnitMix);
    if (!mounted.walk) mounted.walk = !!safe2(mountWalkRings);
    if (!mounted.delay) mounted.delay = !!safe2(mountDelay);
    if (!mounted.dday) mounted.dday = !!safe2(mountDDay);
    if (!mounted.zone) mounted.zone = !!safe2(function () { return compareZones(); });
  }
  function safe2(fn) {
    try { return fn(); } catch (e) { if (window.console && console.warn) console.warn('[v239] mount', e && e.message); return false; }
  }

  /* 입력·클릭이 있으면 그 카드만 다시 그린다 */
  var repaintTimer = 0;
  function scheduleRepaint(target) {
    var sec = target && target.closest ? target.closest('.section, section, #v3Scatter, #asilNationalBox') : null;
    if (!sec) return;
    clearTimeout(repaintTimer);
    repaintTimer = setTimeout(function () {
      var card = sec.querySelector('.ig2-card');
      if (card && card.__paint) { safe('repaint', card.__paint); }
      if (sec.id === 'zoneCompare') safe('zone', compareZones);
      if (sec.id === 'market' || (sec.closest && sec.closest('#safetyMargin'))) safe('safety', mountSafety);
    }, 140);
    setTimeout(function () {
      var card = sec.querySelector('.ig2-card');
      if (card && card.__paint) { safe('repaint2', card.__paint); }
    }, 420);
  }

  document.addEventListener('input', function (e) { scheduleRepaint(e.target); }, true);
  document.addEventListener('change', function (e) { scheduleRepaint(e.target); }, true);
  document.addEventListener('click', function (e) { scheduleRepaint(e.target); }, true);

  /* 탭 전환·늦게 그려지는 섹션 따라가기 */
  var tries = 0;
  var tick = setInterval(function () {
    tries++;
    safe('boot', boot);
    if (tries > 140) clearInterval(tick);
  }, 900);

  document.addEventListener('visibilitychange', function () { if (!document.hidden) safe('boot', boot); });
  window.addEventListener('load', function () { setTimeout(function () { safe('boot', boot); }, 260); });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(function () { safe('boot', boot); }, 120); });
  } else {
    setTimeout(function () { safe('boot', boot); }, 120);
  }

  if ('MutationObserver' in window) {
    var mo = new MutationObserver(function () {
      safe('zone', compareZones);
      safe('asil', mountAsilBubbles);
      safe('dday', mountDDay);
    });
    var zr = $('zcRows'), al = $('asilList'), tl = $('scTl');
    if (zr) mo.observe(zr, { childList: true });
    if (al) mo.observe(al, { childList: true });
    if (tl) mo.observe(tl, { childList: true });
    setTimeout(function () { try { mo.disconnect(); } catch (e) {} }, 120000);
  }

  window.SG5V239 = {
    version: V,
    boot: boot,
    parseMoney: parseMoney,
    mount: { safety: mountSafety, rv: mountRightValue, fund: mountFund, loan: mountMoveLoan, joint: mountJoint, lease: mountLease, mix: mountUnitMix, walk: mountWalkRings, delay: mountDelay, dday: mountDDay, zone: compareZones, asil: mountAsilBubbles, scatter: enhanceScatter }
  };
})();
