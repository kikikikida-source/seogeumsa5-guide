/* ═══════════════════════════════════════════════════════════════════════════
   v242 · 고도화 R4 1차 — 5종
   ───────────────────────────────────────────────────────────────────────────
   설계: benchmarking/2026-12-08-upgrade-r4.md 의 ① ② ⑤ ⑦ ⑧
     ① 부산시 정비사업 지원금 찾기   #sg5BusanSupport   이주비 이자 1% · 기반시설 50%(최대 10억)
     ② 총회 정족수 계산기            #sg5QuorumCalc     2,301명 기준 출석·직접출석·찬성 · 통과 시뮬레이션
     ⑤ 서.금사 지구 3개 구역 비중     #sg5DistrictShare  8,800세대 중 우리 43.2% (100% 막대)
     ⑦ 내 8년, 내 나이로             #sg5MyYears        출생연도 1칸 → 일정마다 내 나이
     ⑧ 한 손 모드                    셸 전역             탭바 위 20px 띠에서 쓸어내리면 화면이 45% 내려온다

   원칙
   · 새 api/*.js 파일은 만들지 않는다(Vercel Hobby 함수 12개 제한).
   · 기존 기능은 하나도 지우지 않는다. 이 파일은 덧붙이기만 한다.
   · 개인 입력값(출생연도)은 기기(localStorage)에만 저장하고 서버로 보내지 않는다.
   · 금액·날짜는 benchmarking 문서의 출처(부산시 공고 2026-11-06 · 2026.10 추진현황 ·
     재개발닷컴 FAQ Beta)를 화면에 그대로 적고, 확인 못 한 것은 "확인 필요"로 표시한다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v242) return;
  window.__sg5v242 = 1;

  var V = 'v242';
  var D = document;

  /* ── 기본 도구 ─────────────────────────────────────────────────────── */
  function $(id) { return D.getElementById(id); }
  function $$(sel, root) { return Array.prototype.slice.call((root || D).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ico(id, px) {
    var sz = px || 16;
    return '<svg class="ic" aria-hidden="true" focusable="false" style="width:' + sz + 'px;height:' + sz + 'px"><use href="#' + id + '"></use></svg>';
  }
  function LSget(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function LSset(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function n0(n) { return (Math.round(Number(n) || 0)).toLocaleString('ko-KR'); }
  function won(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    if (!n) return '0원';
    var e = Math.floor(n / 100000000), m = Math.round((n % 100000000) / 10000);
    if (e && m) return e + '억 ' + m.toLocaleString('ko-KR') + '만 원';
    if (e) return e + '억 원';
    return m.toLocaleString('ko-KR') + '만 원';
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function digits(v) { var d = String(v == null ? '' : v).replace(/[^0-9]/g, ''); return d ? Number(d) : 0; }
  function fmtInput(el) {
    if (!el) return 0;
    var d = String(el.value || '').replace(/[^0-9]/g, '');
    if (d.length > 15) d = d.slice(0, 15);
    el.value = d ? Number(d).toLocaleString('ko-KR') : '';
    return d ? Number(d) : 0;
  }
  function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }
  function reduceMotion() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  }
  function jump(id) {
    if (typeof window.sg5JumpTo === 'function') { window.sg5JumpTo(id, { flash: true, exitSearch: true }); return; }
    var el = $(id);
    if (el && el.scrollIntoView) { try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { el.scrollIntoView(); } }
  }

  /* 공통 상수 — 화면에 적는 값은 모두 여기서만 나온다 -------------------- */
  var MEMBER = 2301;          /* 조합원 (2026-09-30 기준) */
  var HH = 3802;              /* 5구역 계획 세대 */
  var HH6 = 2543, HHA = 2363; /* 6구역 · A구역 */
  var HH_DIST = 8800;         /* 부산시 2026.10 자료 지구 세대 */
  var LOAN_CAP = 40000000;    /* 세대당 이주비 한도 4천만 */
  var RATE = 0.010;           /* 이자차액 보전 1.0% */
  var MAX_MONTHS = 48;        /* 최대 4년 */
  var INFRA_MAX = 1000000000; /* 기반시설 조합 지원 최대 10억 */
  var BANKS = ['부산', '국민', '우리', '신한', '하나', 'NH농협', '부산축산농협', '새마을금고'];

  /* ═══════════════════════════════════════════════════════════════════════
     0. 스타일
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = `
/* ── 공통 카드 ────────────────────────────────────────────────────────── */
.v242-card{position:relative;border:1px solid var(--sky-line);border-radius:18px;background:var(--sky-card);padding:14px 13px 13px;margin-top:10px;box-shadow:var(--sky-shadow-xs)}
.v242-card h3{display:flex;align-items:center;gap:6px;margin:0;font-size:.84rem;font-weight:900;letter-spacing:-.035em;color:var(--sky-ink);word-break:keep-all;line-height:1.3}
.v242-card h3 .ic{width:15px;height:15px;color:var(--sky-cyan);flex:0 0 auto}
.v242-cap{margin:8px 0 0;font-size:.62rem;line-height:1.6;color:var(--sky-ink-3);font-weight:600;word-break:keep-all}
.v242-cap b{color:var(--sky-ink-2);font-weight:800}
.v242-tag{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:999px;background:var(--sky-cyan-soft);color:var(--sky-cyan-ink);font-size:.58rem;font-weight:800;letter-spacing:-.01em}
.v242-tag.is-ghost{background:transparent;border:1px solid var(--sky-line);color:var(--sky-ink-3)}
.v242-fixed{margin:9px 0 0;padding:8px 10px;border-radius:11px;background:var(--sky-card-2);border:1px dashed var(--sky-line);font-size:.6rem;font-weight:700;color:var(--sky-ink-2);line-height:1.55;word-break:keep-all}
.v242-fixed b{color:var(--sky-cyan-ink)}
.v242-hint{margin:6px 0 0;font-size:.6rem;line-height:1.55;color:var(--sky-ink-3);font-weight:600;word-break:keep-all}
.v242-hint b{color:var(--sky-ink-2);font-weight:800}
.v242-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:40px;padding:0 13px;border:1px solid var(--sky-line);border-radius:12px;background:var(--sky-card-2);color:var(--sky-ink);font-family:inherit;font-size:.72rem;font-weight:800;letter-spacing:-.02em;cursor:pointer}
.v242-btn .ic{width:14px;height:14px}
.v242-btn.is-main{background:linear-gradient(135deg,#0EA5E9 0%,#0284C7 100%);border-color:transparent;color:#FFFFFF}
html[data-theme="dark"] .v242-btn.is-main{color:#05121F}

/* ── ① 지원금 ─────────────────────────────────────────────────────────── */
.v242-hero{background:linear-gradient(160deg,var(--sky-cyan-soft) 0%,var(--sky-card) 62%)}
.v242-hero-h{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.v242-eq{display:flex;align-items:flex-end;gap:6px;margin:12px 0 0;flex-wrap:nowrap}
.v242-eq>div{flex:1 1 0;min-width:0;text-align:center;padding:8px 4px 7px;border-radius:12px;background:var(--sky-card);border:1px solid var(--sky-line)}
.v242-eq>div b{display:block;font-size:.9rem;font-weight:900;letter-spacing:-.05em;color:var(--sky-ink);line-height:1.2;font-variant-numeric:tabular-nums;white-space:nowrap;word-break:keep-all}
.v242-eq>div span{display:block;margin-top:2px;font-size:.54rem;font-weight:800;color:var(--sky-ink-3);letter-spacing:-.01em;word-break:keep-all}
.v242-eq>div.is-sum{background:var(--sky-pill-bg);border-color:transparent}
.v242-eq>div.is-sum b{color:var(--sky-pill-fg)}
.v242-eq>div.is-sum span{color:var(--sky-pill-fg);opacity:1}
.v242-eq>i{flex:0 0 auto;font-style:normal;font-size:.66rem;font-weight:900;color:var(--sky-ink-3);padding-bottom:12px}
.v242-field{margin-top:12px}
.v242-field:first-of-type{margin-top:10px}
.v242-field>label,.v242-flabel{display:block;font-size:.63rem;font-weight:800;color:var(--sky-ink-2);letter-spacing:-.01em;margin-bottom:5px}
.v242-input{display:flex;align-items:center;gap:6px;padding:0 10px;height:44px;border:1px solid var(--sky-line);border-radius:12px;background:var(--sky-card-2);min-width:0;max-width:100%}
.v242-input input{flex:1 1 auto;min-width:0;width:100%;border:0;background:transparent;color:var(--sky-ink);font-family:inherit;font-size:.9rem;font-weight:900;font-variant-numeric:tabular-nums;text-align:right;outline:none}
.v242-input span{flex:0 0 auto;font-size:.66rem;font-weight:800;color:var(--sky-ink-3)}
.v242-lrow{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:5px}
.v242-lrow span{font-size:.63rem;font-weight:800;color:var(--sky-ink-2)}
.v242-lrow b{font-size:.82rem;font-weight:900;color:var(--sky-cyan-ink);font-variant-numeric:tabular-nums}
.v242-range{width:100%;height:28px;margin:0;accent-color:var(--sky-cyan)}
.v242-ex{display:flex;gap:6px;flex-wrap:wrap}
.v242-ex button{flex:1 1 auto;min-height:34px;padding:6px 9px;border:1px solid var(--sky-line);border-radius:10px;background:var(--sky-card-2);color:var(--sky-ink-2);font-family:inherit;font-size:.59rem;font-weight:800;line-height:1.3;letter-spacing:-.02em;cursor:pointer;word-break:keep-all}
.v242-ex button.is-on{background:rgba(214,71,47,.10);border-color:rgba(214,71,47,.42);color:#B42318}
html[data-theme="dark"] .v242-ex button.is-on{background:rgba(248,113,113,.14);border-color:rgba(248,113,113,.4);color:#FCA5A5}
.v242-out{display:flex;gap:8px;margin-top:12px}
.v242-out>div{flex:1 1 0;min-width:0;padding:10px 10px 9px;border-radius:14px;background:var(--sky-card-2);border:1px solid var(--sky-line)}
.v242-out>div.is-main{background:linear-gradient(150deg,#0B5FBD 0%,#08438A 100%);border-color:transparent}
.v242-out span{display:block;font-size:.56rem;font-weight:800;color:var(--sky-ink-3);letter-spacing:-.01em}
.v242-out b{display:block;margin-top:3px;font-size:1rem;font-weight:900;letter-spacing:-.05em;color:var(--sky-ink);line-height:1.2;font-variant-numeric:tabular-nums;word-break:keep-all}
.v242-out em{display:block;margin-top:2px;font-style:normal;font-size:.54rem;font-weight:700;color:var(--sky-ink-3);word-break:keep-all}
.v242-out>div.is-main span,.v242-out>div.is-main em{color:#FFFFFF}
.v242-out>div.is-main b{color:#FFFFFF}
.v242-state{margin-top:9px;padding:9px 11px;border-radius:12px;font-size:.61rem;font-weight:800;line-height:1.55;background:var(--sky-cyan-soft);color:var(--sky-cyan-ink);word-break:keep-all}
.v242-state.is-no{background:rgba(214,71,47,.09);color:#B42318}
html[data-theme="dark"] .v242-state.is-no{background:rgba(248,113,113,.13);color:#FCA5A5}
.v242-banks{display:flex;flex-wrap:wrap;gap:4px;margin-top:7px}
.v242-banks span{padding:3px 7px;border-radius:999px;border:1px solid var(--sky-line);background:var(--sky-card-2);font-size:.55rem;font-weight:800;color:var(--sky-ink-2)}
.v242-steps{margin:9px 0 0;padding:0;list-style:none;display:grid;gap:6px;counter-reset:v242s}
.v242-steps li{position:relative;padding:0 0 0 26px;font-size:.62rem;font-weight:700;color:var(--sky-ink-2);line-height:1.55;word-break:keep-all;counter-increment:v242s}
.v242-steps li::before{content:counter(v242s);position:absolute;left:0;top:0;width:19px;height:19px;border-radius:6px;display:grid;place-items:center;background:var(--sky-cyan-soft);color:var(--sky-cyan-ink);font-size:.58rem;font-weight:900}
.v242-steps li b{color:var(--sky-ink);font-weight:900}
.v242-none{display:flex;align-items:flex-start;gap:8px;padding:9px 10px;border-radius:12px;background:var(--sky-card-2);border:1px solid var(--sky-line)}
.v242-none+.v242-none{margin-top:6px}
.v242-none i{flex:0 0 auto;margin-top:1px;display:grid;place-items:center;width:18px;height:18px;border-radius:6px;background:rgba(120,120,128,.14);color:var(--sky-ink-3);font-style:normal;font-size:.6rem;font-weight:900}
.v242-none b{display:block;font-size:.66rem;font-weight:900;color:var(--sky-ink);letter-spacing:-.02em}
.v242-none em{display:block;margin-top:2px;font-style:normal;font-size:.58rem;font-weight:700;color:var(--sky-ink-3);line-height:1.5;word-break:keep-all}
.v242-none span{flex:0 0 auto;margin-left:auto;padding:2px 7px;border-radius:999px;background:rgba(120,120,128,.13);color:var(--sky-ink-3);font-size:.53rem;font-weight:900;white-space:nowrap}

/* ── ② 정족수 ─────────────────────────────────────────────────────────── */
.v242-ag{display:flex;gap:6px;flex-wrap:wrap;margin-top:2px}
.v242-ag button{flex:1 1 46%;min-height:38px;padding:7px 9px;border:1px solid var(--sky-line);border-radius:11px;background:var(--sky-card-2);color:var(--sky-ink-2);font-family:inherit;font-size:.62rem;font-weight:800;letter-spacing:-.02em;line-height:1.25;cursor:pointer;word-break:keep-all}
.v242-ag button.is-on{background:var(--sky-pill-bg);border-color:transparent;color:var(--sky-pill-fg)}
.v242-q{margin-top:11px;padding:12px 11px;border-radius:16px;background:var(--sky-card-2);border:1px solid var(--sky-line)}
.v242-q-h{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:.66rem;font-weight:900;color:var(--sky-ink);letter-spacing:-.02em}
.v242-q-h em{font-style:normal;margin-left:auto;font-size:.55rem;font-weight:800;color:var(--sky-ink-3)}
.v242-q-grid{display:flex;gap:7px;margin-top:10px}
.v242-q-grid>div{flex:1 1 0;min-width:0;text-align:center;padding:9px 4px 8px;border-radius:12px;background:var(--sky-card);border:1px solid var(--sky-line)}
.v242-q-grid span{display:block;font-size:.53rem;font-weight:800;color:var(--sky-ink-3);letter-spacing:-.02em;word-break:keep-all}
.v242-q-grid b{display:block;margin-top:2px;font-size:.92rem;font-weight:900;color:var(--sky-ink);letter-spacing:-.05em;font-variant-numeric:tabular-nums;line-height:1.15}
.v242-q-grid em{display:block;margin-top:2px;font-style:normal;font-size:.52rem;font-weight:700;color:var(--sky-ink-3)}
.v242-q-note{margin:9px 0 0;font-size:.6rem;font-weight:700;color:var(--sky-ink-2);line-height:1.55;word-break:keep-all}
.v242-sim{display:flex;gap:8px;margin-top:12px}
.v242-sim>div{flex:1 1 0;min-width:0}
.v242-sim label{display:block;font-size:.58rem;font-weight:800;color:var(--sky-ink-3);margin-bottom:4px}
.v242-sim .v242-input{height:42px}
.v242-verdict{margin-top:10px;padding:11px 12px;border-radius:14px;background:rgba(14,143,98,.08);border:1px solid rgba(14,143,98,.28);color:#0E7A54;font-size:.68rem;font-weight:900;line-height:1.5;letter-spacing:-.02em;word-break:keep-all}
.v242-verdict.is-no{background:rgba(214,71,47,.08);border-color:rgba(214,71,47,.26);color:#B42318}
html[data-theme="dark"] .v242-verdict{background:rgba(52,211,153,.12);border-color:rgba(52,211,153,.3);color:#6EE7B7}
html[data-theme="dark"] .v242-verdict.is-no{background:rgba(248,113,113,.12);border-color:rgba(248,113,113,.3);color:#FCA5A5}
.v242-verdict em{display:block;margin-top:3px;font-style:normal;font-size:.58rem;font-weight:700;opacity:.85}

/* ── ⑤ 지구 비중 ──────────────────────────────────────────────────────── */
.v242-sbar{display:flex;height:30px;border-radius:10px;overflow:hidden;margin-top:4px;box-shadow:inset 0 0 0 1px var(--sky-line)}
.v242-sbar span{flex:0 0 var(--w);min-width:0;display:grid;place-items:center;color:#FFFFFF;font-size:.55rem;font-weight:900;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.v242-sbar .s1{background:linear-gradient(180deg,#0EA5E9,#0284C7)}
.v242-sbar .s2{background:#5EC2F0}
.v242-sbar .s3{background:#A8DCF5;color:#075985}
.v242-zones{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-top:10px}
.v242-zones>div{padding:10px 9px;border-radius:13px;background:var(--sky-card-2);border:1px solid var(--sky-line);min-width:0}
.v242-zones>div.is-me{background:var(--sky-cyan-soft);border-color:rgba(14,165,233,.3)}
.v242-zones b{display:block;font-size:.6rem;font-weight:900;color:var(--sky-ink-2);letter-spacing:-.02em;word-break:keep-all}
.v242-zones strong{display:block;margin-top:3px;font-size:.92rem;font-weight:900;color:var(--sky-ink);letter-spacing:-.05em;font-variant-numeric:tabular-nums;line-height:1.15}
.v242-zones strong em{font-style:normal;font-size:.55rem;font-weight:800;color:var(--sky-ink-3);margin-left:2px}
.v242-zones i{display:inline-block;margin-top:5px;padding:2px 6px;border-radius:999px;background:var(--sky-card);border:1px solid var(--sky-line);font-style:normal;font-size:.5rem;font-weight:900;color:var(--sky-ink-3);line-height:1.3;text-align:center;white-space:normal;word-break:keep-all}
.v242-inf{margin-top:12px;display:grid;gap:8px}
.v242-inf>div{display:grid;grid-template-columns:74px 1fr auto;align-items:center;gap:8px}
.v242-inf span{font-size:.58rem;font-weight:800;color:var(--sky-ink-3);letter-spacing:-.02em}
.v242-inf .t{height:9px;border-radius:999px;background:var(--sky-card-3);overflow:hidden}
.v242-inf .t i{display:block;height:100%;width:var(--w);border-radius:999px;background:linear-gradient(90deg,#7DD3FC,#0284C7)}
.v242-inf b{font-size:.6rem;font-weight:900;color:var(--sky-ink-2);font-variant-numeric:tabular-nums;white-space:nowrap}

/* 좁은 화면·큰 글씨에서는 식을 한 줄씩 — 숫자가 잘리지 않게 */
@media (max-width:360px){
  .v242-zones{grid-template-columns:1fr;gap:6px}
  .v242-zones>div{display:flex;align-items:center;gap:8px;padding:8px 10px}
  .v242-zones b{flex:0 0 auto;width:72px}
  .v242-zones strong{margin-top:0;flex:1 1 auto;font-size:.88rem;white-space:nowrap}
  .v242-zones i{margin-top:0;flex:0 0 auto;font-size:.47rem;padding:2px 6px}
  .v242-out b{font-size:.92rem}
  .v242-q-grid b{font-size:.8rem}
  .v242-q-grid span{font-size:.5rem}
  .v242-q-grid em{font-size:.47rem}
}
@media (max-width:360px){
  .v242-eq{flex-direction:column;align-items:stretch;gap:5px}
  .v242-eq>div{display:flex;align-items:baseline;gap:8px;text-align:left;padding:7px 10px}
  .v242-eq>div b{font-size:.84rem;white-space:nowrap}
  .v242-eq>div span{margin-top:0;font-size:.56rem;white-space:nowrap}
  .v242-eq>i{display:none}
}
html[data-bighand="1"] .v242-eq{flex-direction:column;align-items:stretch;gap:5px}
html[data-bighand="1"] .v242-eq>div{display:flex;align-items:baseline;gap:9px;text-align:left;padding:7px 11px}
html[data-bighand="1"] .v242-eq>div b{font-size:.95rem;white-space:nowrap}
html[data-bighand="1"] .v242-eq>div span{margin-top:0;font-size:.6rem;white-space:nowrap}
html[data-bighand="1"] .v242-eq>i{display:none}
html[data-bighand="1"] .v242-zones{grid-template-columns:1fr;gap:6px}
html[data-bighand="1"] .v242-zones>div{display:flex;align-items:center;gap:9px;padding:9px 11px}
html[data-bighand="1"] .v242-zones b{flex:0 0 auto;width:72px;font-size:.56rem}
html[data-bighand="1"] .v242-zones strong{margin-top:0;flex:1 1 auto;white-space:nowrap}
html[data-bighand="1"] .v242-zones i{margin-top:0;flex:0 0 auto;font-size:.47rem;padding:2px 6px}
html[data-bighand="1"] .v242-q-grid>div,.v242-out>div{padding:9px 6px}

/* ── ⑦ 내 나이 ────────────────────────────────────────────────────────── */
.v242-age-hero{display:flex;align-items:center;gap:10px;margin-top:4px;padding:13px 14px;border-radius:16px;background:linear-gradient(150deg,#0EA5E9 0%,#0284C7 100%);color:#FFFFFF}
.v242-age-hero>div{flex:1 1 0;min-width:0}
.v242-age-hero span{display:block;font-size:.56rem;font-weight:800;opacity:.8;letter-spacing:-.01em}
.v242-age-hero b{display:block;margin-top:2px;font-size:1.28rem;font-weight:900;letter-spacing:-.055em;line-height:1.1;font-variant-numeric:tabular-nums}
.v242-age-hero i{flex:0 0 auto;font-style:normal;font-size:1rem;font-weight:900;opacity:.7}
.v242-age-in{display:flex;align-items:center;gap:7px;margin-top:11px;min-width:0}
.v242-age-in .v242-input{flex:1 1 auto;min-width:0;height:44px}
.v242-age-in .v242-btn{flex:0 0 auto}
.v242-tl{margin:12px 0 0;padding:0;list-style:none;position:relative}
.v242-tl::before{content:"";position:absolute;left:7px;top:6px;bottom:8px;width:2px;background:var(--sky-line);border-radius:2px}
.v242-tl li{position:relative;padding:0 0 0 24px;margin-bottom:11px}
.v242-tl li:last-child{margin-bottom:0}
.v242-tl li::before{content:"";position:absolute;left:2px;top:5px;width:12px;height:12px;border-radius:50%;background:var(--sky-card);border:2px solid var(--sky-cyan)}
.v242-tl li.is-past::before{background:var(--sky-cyan);border-color:var(--sky-cyan)}
.v242-tl li.is-guess::before{border-style:dashed;border-color:var(--sky-ink-3)}
.v242-tl li.is-guess .v242-tl-v{color:var(--sky-ink-2)}
.v242-tl-d{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:.58rem;font-weight:800;color:var(--sky-ink-3);letter-spacing:-.01em;font-variant-numeric:tabular-nums}
.v242-tl-d i{font-style:normal;padding:1px 6px;border-radius:999px;background:var(--sky-cyan-soft);color:var(--sky-cyan-ink);font-size:.5rem;font-weight:900}
.v242-tl-d i.is-guess{background:transparent;border:1px dashed var(--sky-line);color:var(--sky-ink-3)}
.v242-tl-v{display:block;margin-top:2px;font-size:.74rem;font-weight:900;color:var(--sky-ink);letter-spacing:-.03em;line-height:1.4;word-break:keep-all}
.v242-tl-a{display:inline-flex;align-items:baseline;gap:3px;margin-top:4px;padding:3px 8px;border-radius:999px;background:var(--sky-card-2);border:1px solid var(--sky-line);font-size:.6rem;font-weight:900;color:var(--sky-cyan-ink);font-variant-numeric:tabular-nums}
.v242-tl-a em{font-style:normal;font-size:.52rem;font-weight:800;color:var(--sky-ink-3)}

/* ── 링크(다른 화면에서) ───────────────────────────────────────────────── */
.v242-mlink{display:flex;align-items:center;gap:6px;width:100%;margin:9px 0 0;padding:9px 11px;border:1px dashed var(--sky-line);border-radius:12px;background:var(--sky-card-2);color:var(--sky-cyan-ink);font-family:inherit;font-size:.62rem;font-weight:800;letter-spacing:-.02em;line-height:1.45;text-align:left;cursor:pointer;word-break:keep-all}
.v242-mlink .ic{flex:0 0 auto;width:14px;height:14px}
.v242-mlink .v242-mlink-a{margin-left:auto;flex:0 0 auto;color:var(--sky-ink-3);font-weight:900}
.v242-agelink{margin-left:0;border:0;background:transparent;padding:0 2px;color:var(--sky-cyan-deep);font-family:inherit;font-size:11px;font-weight:900;text-decoration:underline;text-underline-offset:2px;cursor:pointer;white-space:nowrap}
/* v494 — 첫 칩도 다른 상황 칩과 같은 탭(role=tab · aria-selected)으로. 상시 하늘색 테두리·청록 글씨는 걷어
   다른 칩을 고르면 활성 표시가 그 칩 하나에만 나온다 */
.v242-hubchip{min-width:0}
/* 칩이 5개가 되었으니 3+2 로 — 4+1 은 마지막 한 칸이 비어 보인다 */
#sg5QuickSituationHub .v226-chips{grid-template-columns:repeat(3,minmax(0,1fr))!important}
html[data-bighand="1"] #sg5QuickSituationHub .v226-chips{grid-template-columns:repeat(2,minmax(0,1fr))!important}
.v242-quorum-link{display:inline-flex;align-items:center;gap:5px;margin:9px 0 0;padding:7px 11px;border:1px dashed var(--sky-line);border-radius:999px;background:var(--sky-card-2);color:var(--sky-cyan-ink);font-family:inherit;font-size:.6rem;font-weight:800;cursor:pointer}
.v242-quorum-link .ic{width:13px;height:13px}

/* ── ⑧ 한 손 모드 ─────────────────────────────────────────────────────── */
#rvApp > :not(.rv-tabbar):not(script):not(style){ transition: transform 420ms cubic-bezier(.22,1,.36,1) }
html.sg5-reach #rvApp > :not(.rv-tabbar):not(script):not(style){
  transform: translate3d(0, var(--sg5-reach-y, 0px), 0);
  will-change: transform;
}
html.sg5-reach #rvApp > #sg5V212LargeTitle{
  transform: translate3d(0, var(--sg5-reach-y, 0px), 0) !important;
}
#sg5ReachShade{position:fixed;left:0;right:0;top:0;z-index:66;display:none;background:var(--bg,#F1F8FD);
  box-shadow:0 10px 22px rgba(10,31,68,.07)}
#sg5ReachShade.is-on{display:flex;align-items:flex-end;justify-content:center;padding-bottom:14px}
#sg5ReachShade .v242-shade-tip{display:inline-flex;align-items:center;gap:5px;padding:6px 12px;border-radius:999px;background:var(--sky-card);border:1px solid var(--sky-line);box-shadow:var(--sky-shadow-sm);font-size:.58rem;font-weight:800;color:var(--sky-ink-3);letter-spacing:-.02em}
#sg5ReachShade .v242-shade-tip .ic{width:12px;height:12px}
@media (prefers-reduced-motion: reduce){
  #rvApp > :not(.rv-tabbar):not(script):not(style){ transition: none }
}
`;

  function injectCss() {
    var el = $('sg5V242Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V242Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== V) { el.textContent = CSS; el.setAttribute('data-v', V); }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     1. ① 부산시 정비사업 지원금 찾기 — #sg5BusanSupport
     ═══════════════════════════════════════════════════════════════════════ */
  var SUP = { loan: 0, months: 30, ex: {}, rate: 4.5, manual: false };

  function mlcDefaults() {
    /* 이주비 계산기(#moveLoanCalc)에서 값이 있으면 그대로 가져온다 */
    var asset = digits(($('mlcAsset') || {}).value);
    var ltv = Number(($('mlcLtvRange') || {}).value) || 50;
    var months = Number(($('mlcMonthsRange') || {}).value) || 30;
    var rate = Number(($('mlcRate') || {}).value) || 4.5;
    if (!asset) {
      try {
        var my = JSON.parse(LSget('sg5_my_home_v1', 'null'));
        if (my && typeof my.right === 'number' && my.right > 0) asset = my.right;
      } catch (e) {}
    }
    if (!asset) asset = 200000000;
    return { loan: Math.round(asset * ltv / 100), months: months, rate: rate, asset: asset, ltv: ltv };
  }

  function supCalc() {
    var loan = Math.min(Math.max(0, SUP.loan), LOAN_CAP);
    var months = Math.min(Math.max(1, SUP.months), MAX_MONTHS);
    var years = months / 12;
    var support = Math.round(loan * RATE * years);
    var interest = Math.round(loan * (SUP.rate / 100) * years);
    var maxed = Math.round(LOAN_CAP * RATE * 4);
    return { loan: loan, months: months, support: support, interest: interest, max: maxed, pct: maxed ? Math.round(support / maxed * 100) : 0 };
  }

  function supExcluded() {
    var k = Object.keys(SUP.ex).filter(function (x) { return SUP.ex[x]; });
    return k.length ? k[0] : '';
  }

  function supPaint() {
    var out = supCalc();
    var loanEl = $('v242Loan'), mEl = $('v242MonthsV'), rEl = $('v242Months');
    if (loanEl && !SUP.manual) loanEl.value = SUP.loan ? Number(SUP.loan).toLocaleString('ko-KR') : '';
    if (mEl) mEl.textContent = out.months + '개월';
    if (rEl && Number(rEl.value) !== SUP.months) rEl.value = String(SUP.months);

    var ex = supExcluded();
    var sEl = $('v242Sup'), subEl = $('v242SupSub'), iEl = $('v242Int'), iSub = $('v242IntSub'), stEl = $('v242SupState');
    if (sEl) sEl.textContent = ex ? '대상 아님' : won(out.support);
    if (subEl) subEl.textContent = ex
      ? '제외 조건에 해당합니다'
      : (out.months < MAX_MONTHS ? out.months + '개월 기준' : '4년(48개월) 기준') + ' · 4년 최대의 ' + out.pct + '%';
    if (iEl) iEl.textContent = won(out.interest);
    if (iSub) iSub.textContent = '연 ' + SUP.rate.toFixed(1) + '% · ' + out.loan.toLocaleString('ko-KR') + '원 기준';
    if (stEl) {
      if (ex) {
        stEl.className = 'v242-state is-no';
        stEl.innerHTML = '제외 조건(' + esc({ rent: '순환용 임대주택 입주', own: '이주 후 소유권 변경', liq: '청산대상' }[ex]) + ')에 해당하면 이차보전 대상이 아닙니다. 조합에 확인해 주세요.';
      } else if (!out.loan) {
        stEl.className = 'v242-state is-no';
        stEl.textContent = '이주비 대출액을 넣어 주세요. 대출이 없으면 받을 이자차액도 없습니다.';
      } else {
        stEl.className = 'v242-state';
        stEl.innerHTML = '부산시가 대신 내는 금액은 <b>' + won(out.support) + '</b>, 같은 기간 내 이자의 약 <b>'
          + (out.interest ? Math.round(out.support / out.interest * 100) : 0) + '%</b>입니다. 금리 전액이 아니라 <b>1%p</b>만 보전합니다.';
      }
    }
  }

  function supSection() {
    var sec = $('sg5BusanSupport');
    if (sec) return sec;
    sec = D.createElement('section');
    sec.className = 'section v242';
    sec.id = 'sg5BusanSupport';
    sec.setAttribute('data-group', 'status');
    sec.setAttribute('data-sg5-numskip', '1');
    sec.setAttribute('aria-labelledby', 'v242SupT');
    sec.style.scrollMarginTop = '84px';

    sec.innerHTML =
      '<span class="section-kicker">' + ico('i-sparkle', 14) + '부산시 · 정비사업 지원금</span>'
      + '<h2 id="v242SupT">이주비 이자 1%, 부산시가 대신 냅니다</h2>'
      + '<p class="section-desc">부산시가 <b>2026년 11월 6일</b> 공고한 정비사업 지원사업 4종 중, 우리 조합원이 실제로 받을 수 있는 <b>두 가지</b>를 내 조건으로 계산했습니다. <b>총회 의결</b>이 먼저라, 안건이 올라오기 전에 미리 알아 두면 좋습니다.</p>'

      /* ①-1 이차보전 */
      + '<div class="v242-card v242-hero">'
      + '  <div class="v242-hero-h"><span class="v242-tag">이주비 이자차액 보전</span><span class="v242-tag is-ghost">최대 4년 · 연장 불가</span></div>'
      + '  <div class="v242-eq">'
      + '    <div><b>4천만</b><span>세대당 한도</span></div><i>×</i>'
      + '    <div><b>1.0%</b><span>이자 차액</span></div><i>×</i>'
      + '    <div><b>4년</b><span>최대 기간</span></div><i>=</i>'
      + '    <div class="is-sum"><b>160만</b><span>4년 최대</span></div>'
      + '  </div>'
      + '  <p class="v242-cap">은행에 내는 이자 가운데 <b>연 1%p</b>를 부산시가 대신 냅니다. 이자 <b>전액</b>이 아니라 금리의 1%p입니다. 보전은 <b>준공 후 2개월까지</b>, 최대 4년입니다.</p>'
      + '</div>'

      /* ①-2 내 조건 계산 */
      + '<div class="v242-card">'
      + '  <h3>' + ico('i-calc', 15) + '내 조건으로 계산</h3>'
      + '  <div class="v242-field">'
      + '    <label for="v242Loan">이주비 대출액</label>'
      + '    <div class="v242-input"><input id="v242Loan" type="text" inputmode="numeric" autocomplete="off" aria-label="이주비 대출액 (원)" /><span>원</span></div>'
      + '    <p class="v242-hint" id="v242LoanSrc">위 <b>이주비 계산기</b>의 감정평가액 × LTV 값을 그대로 불러옵니다. 직접 고쳐도 됩니다.</p>'
      + '  </div>'
      + '  <div class="v242-field">'
      + '    <div class="v242-lrow"><span>이주 기간</span><b id="v242MonthsV">30개월</b></div>'
      + '    <input class="v242-range" id="v242Months" type="range" min="12" max="72" step="1" value="30" aria-label="이주 기간(개월)" aria-valuetext="30개월" />'
      + '    <p class="v242-hint">보전은 <b>최대 48개월</b>까지입니다. 48개월을 넘는 기간은 계산에서 빼고 셉니다.</p>'
      + '  </div>'
      + '  <div class="v242-field">'
      + '    <span class="v242-flabel">받을 수 없는 경우 (해당하면 눌러 주세요)</span>'
      + '    <div class="v242-ex" role="group" aria-label="지원 제외 조건">'
      + '      <button type="button" data-ex="rent" aria-pressed="false">순환용 임대주택 입주</button>'
      + '      <button type="button" data-ex="own" aria-pressed="false">이주 후 소유권 변경</button>'
      + '      <button type="button" data-ex="liq" aria-pressed="false">청산대상(현금청산)</button>'
      + '    </div>'
      + '  </div>'
      + '  <div class="v242-out">'
      + '    <div class="is-main"><span>예상 지원액</span><b id="v242Sup">—</b><em id="v242SupSub">—</em></div>'
      + '    <div><span>같은 기간 내가 내는 이자</span><b id="v242Int">—</b><em id="v242IntSub">—</em></div>'
      + '  </div>'
      + '  <div class="v242-state" id="v242SupState" role="status" aria-live="polite">계산 중입니다.</div>'
      + '  <p class="v242-fixed">※ <b>구청 심사 · 예산 소진 · 총회 의결</b>에 따라 달라집니다.</p>'
      + '  <p class="v242-fixed">※ 우리 사업은 <b>1.0%</b>로 표시합니다. <b>1.5%</b>는 2026.1 이후 입안요청 사업 대상 — 구청 확인이 필요합니다.</p>'
      + '</div>'

      /* ①-3 대상·은행·절차 */
      + '<div class="v242-card">'
      + '  <h3>' + ico('i-scroll', 15) + '누가 받고, 어디로 들어오나</h3>'
      + '  <p class="v242-cap"><b>대상</b> — 관리처분계획인가 후 실제로 이주하는 조합원. 대출은 조합이 <b>일괄 신청</b>합니다(개별 명의, 세대당 4천만 원 이내).</p>'
      + '  <p class="v242-cap"><b>협약은행 8곳</b></p>'
      + '  <div class="v242-banks">' + BANKS.map(function (b) { return '<span>' + esc(b) + '</span>'; }).join('') + '</div>'
      + '  <p class="v242-cap"><b>지급</b> — 철거 공정에 맞춰 <b>3개월 단위로 나눠</b>, <b>조합원 각자 계좌</b>로 들어옵니다.</p>'
      + '  <ol class="v242-steps">'
      + '    <li><b>총회 의결</b> — 대출은행과 이차보전 신청을 먼저 의결합니다.</li>'
      + '    <li><b>조합 일괄 신청</b> — 개별 명의, 세대당 4천만 원 이내.</li>'
      + '    <li><b>구청 서류심사</b> — 4개 항목을 확인합니다.</li>'
      + '    <li><b>시 대상자 결정</b> — 예산 범위 안에서 정해집니다.</li>'
      + '    <li><b>은행 심사</b> — 부결될 수 있습니다. 최종 실행은 은행이 정합니다.</li>'
      + '  </ol>'
      + '</div>'

      /* ①-4 기반시설 */
      + '<div class="v242-card">'
      + '  <h3>' + ico('i-buildings', 15) + '정비기반시설 설치비용 — 조합 몫</h3>'
      + '  <div class="v242-eq">'
      + '    <div><b>50% 이내</b><span>공사비 지원</span></div><i>·</i>'
      + '    <div class="is-sum"><b>최대 10억</b><span>조합 시행 기준</span></div>'
      + '  </div>'
      + '  <p class="v242-cap">도로·공원·녹지·공공공지 설치비의 절반을 부산시가 냅니다. <b>조합에 들어오는 돈</b>이라 개인 통장으로 오지 않습니다. 세대당으로 나누면 참고로 <b>약 26만 원</b>(10억 ÷ 3,802세대), 조합원 기준 <b>약 43만 원</b>입니다.</p>'
      + '  <p class="v242-hint">사업시행자가 조합이면 50% 이내·최대 10억, 구청장이면 40억, 공기업이면 20억입니다.</p>'
      + '</div>'

      /* ①-5 해당 없음 */
      + '<div class="v242-card">'
      + '  <h3>' + ico('i-help', 15) + '우리 구역에 해당하지 않는 지원</h3>'
      + '  <div class="v242-none" style="margin-top:8px"><i>–</i><div><b>재건축 안전진단 비용 50%</b><em>재건축 대상입니다. 우리는 재개발이라 해당 없음.</em></div><span>해당 없음</span></div>'
      + '  <div class="v242-none"><i>–</i><div><b>직권해제 · 사용비용 보조</b><em>추진위가 해제·정리되는 사업 대상입니다. 우리는 사업시행인가를 받고 진행 중.</em></div><span>해당 없음</span></div>'
      + '  <p class="v242-hint">출처 · 부산광역시 정비사업 통합홈페이지 지원사업 안내, 공고 제2026-11-06(이차보전), 2026.10말 추진현황.</p>'
      + '</div>';
    return sec;
  }

  function supMount() {
    var sec = supSection();
    var anchor = $('moveLoanCalc');
    if (anchor && anchor.parentNode) {
      if (sec.parentNode !== anchor.parentNode || sec.previousElementSibling !== anchor) {
        anchor.parentNode.insertBefore(sec, anchor.nextSibling);
      }
    } else {
      var pane = $('pane-biz') || $('pane-home');
      if (pane && sec.parentNode !== pane) pane.appendChild(sec);
    }
    supWire(sec);
    supPaint();
  }

  function supWire(sec) {
    if (sec.__wired) return;
    sec.__wired = 1;

    var loan = $('v242Loan');
    if (loan) {
      loan.addEventListener('input', function () {
        SUP.manual = true;
        SUP.loan = fmtInput(loan);
        supPaint();
      });
      loan.addEventListener('blur', function () { SUP.loan = fmtInput(loan); supPaint(); });
    }
    var range = $('v242Months');
    if (range) {
      range.addEventListener('input', function () {
        SUP.months = Number(range.value) || 30;
        supPaint();
      });
    }
    $$('.v242-ex button', sec).forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-ex');
        SUP.ex[k] = !SUP.ex[k];
        b.classList.toggle('is-on', !!SUP.ex[k]);
        b.setAttribute('aria-pressed', SUP.ex[k] ? 'true' : 'false');
        buzz(10);
        supPaint();
      });
    });

    /* 이주비 계산기를 움직이면 내 계산도 따라온다(직접 고친 뒤에는 그대로 둔다) */
    ['mlcAsset', 'mlcLtvRange', 'mlcMonthsRange', 'mlcRate'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', function () { supSync(false); });
      el.addEventListener('change', function () { supSync(false); });
    });
  }

  function supSync(force) {
    var d = mlcDefaults();
    if (force) SUP.manual = false;
    if (!SUP.manual) SUP.loan = d.loan;
    SUP.months = d.months > 72 ? 72 : d.months;
    SUP.rate = d.rate;
    supPaint();
  }

  /* ═══════════════════════════════════════════════════════════════════════
     2. ② 총회 정족수 계산기 — #sg5QuorumCalc
     ═══════════════════════════════════════════════════════════════════════ */
  function half(n) { return Math.floor(n / 2) + 1; }   /* 과반 */
  function pctOf(n, p) { return Math.ceil(n * p / 100 - 1e-9); }
  function twoThirds(n) { return Math.ceil(n * 2 / 3 - 1e-9); }   /* 3분의 2 — 2,301 → 1,534 */

  var AGENDAS = [
    {
      k: 'general', t: '일반 안건', d: '임원 선임·예산·기타',
      attend: half(MEMBER), direct: pctOf(MEMBER, 10), directLbl: '10% 이상',
      yes: half(MEMBER), yesLbl: '과반',
      note: '개의(총회 성립)는 조합원 과반수 출석이면 됩니다. 직접 출석은 10% 이상이어야 합니다.'
    },
    {
      k: 'biz', t: '사업시행·관리처분', d: '사업시행계획·관리처분계획',
      attend: half(MEMBER), direct: pctOf(MEMBER, 20), directLbl: '20% 이상',
      yes: half(MEMBER), yesLbl: '과반',
      note: '사업시행계획·관리처분계획을 의결하는 총회는 과반수 출석 + 직접 출석 20% 이상이 필요합니다.'
    },
    {
      k: 'up10', t: '10% 이상 증액', d: '정비사업비가 10% 넘게 늘 때',
      attend: half(MEMBER), direct: pctOf(MEMBER, 20), directLbl: '20% 이상',
      yes: twoThirds(MEMBER), yesLbl: '3분의 2',
      note: '정비사업비가 10% 이상 늘어나는 관리처분 변경은 조합원 3분의 2 이상 찬성이 필요합니다.'
    },
    {
      k: 'build', t: '시공자 선정', d: '서면결의서 불인정',
      attend: half(MEMBER), direct: half(MEMBER), directLbl: '과반 직접',
      yes: half(MEMBER), yesLbl: '과반',
      note: '시공자 선정·변경 총회는 과반수 직접 출석이 필요하고, 서면결의서만 낸 조합원은 직접 출석으로 보지 않습니다.'
    },
    {
      k: 'rule', t: '정관 변경', d: '정족수는 정관 확인',
      attend: half(MEMBER), direct: pctOf(MEMBER, 20), directLbl: '20% 이상',
      yes: 0, yesLbl: '정관',
      note: '정관 변경의 찬성 정족수는 조합 정관이 정합니다. 아래 출석 수치는 참고값입니다.'
    }
  ];

  var Q = { k: 'biz', attend: 1200, yes: 1100 };

  function qAgenda() {
    for (var i = 0; i < AGENDAS.length; i++) if (AGENDAS[i].k === Q.k) return AGENDAS[i];
    return AGENDAS[1];
  }

  function qPaint() {
    var a = qAgenda();
    var host = $('v242QGrid');
    if (host) {
      host.innerHTML =
        '<div><span>필요 출석</span><b>' + n0(a.attend) + '명</b><em>조합 과반</em></div>'
        + '<div><span>그중 직접 출석</span><b>' + n0(a.direct) + '명</b><em>' + esc(a.directLbl) + '</em></div>'
        + '<div><span>필요 찬성</span><b>' + (a.yes ? n0(a.yes) + '명' : '정관') + '</b><em>' + esc(a.yesLbl) + '</em></div>';
    }
    var nm = $('v242QName'), nt = $('v242QNote');
    if (nm) nm.textContent = a.t;
    if (nt) nt.textContent = a.note;
    var lbl = $('v242SimAttendLbl');
    if (lbl) lbl.textContent = a.k === 'build' ? '내 예상 직접 참석' : '내 예상 참석';

    var at = $('v242Attend'), ys = $('v242Yes');
    if (at && digits(at.value) !== Q.attend) at.value = n0(Q.attend);
    if (ys && digits(ys.value) !== Q.yes) ys.value = n0(Q.yes);

    var v = $('v242Verdict');
    if (v) {
      var aShort = Math.max(0, a.attend - Q.attend);      /* 출석이 모자란 수 */
      var yShort = a.yes ? Math.max(0, a.yes - Q.yes) : 0; /* 찬성이 모자란 수 */
      var base = '<em>내 예상 출석 ' + n0(Q.attend) + '명 / 필요 ' + n0(a.attend) + '명 · 찬성 '
        + n0(Q.yes) + '명 / ' + (a.yes ? '필요 ' + n0(a.yes) + '명' : '정관') + '</em>';
      if (aShort > 0) {
        v.className = 'v242-verdict is-no';
        v.innerHTML = '아직 부족합니다 — 출석이 <b>' + n0(aShort) + '명</b> 모자랍니다.' + base;
      } else if (yShort > 0) {
        v.className = 'v242-verdict is-no';
        v.innerHTML = '출석은 넘었지만 찬성이 <b>' + n0(yShort) + '명</b> 모자랍니다.' + base;
      } else {
        v.className = 'v242-verdict';
        v.innerHTML = (a.yes ? '가결됩니다' : '출석 요건은 채웠습니다') + ' — 출석 ' + n0(Q.attend) + '명 · 찬성 ' + n0(Q.yes) + '명.' + base
          + '<em style="margin-top:5px">' + (a.k === 'build' ? '단, 서면결의서는 직접 출석으로 인정되지 않습니다.' : '정관·실제 안건 설명서와 다시 확인해 주세요.') + '</em>';
      }
    }
  }

  function quorumSection() {
    var sec = $('sg5QuorumCalc');
    if (sec) return sec;
    sec = D.createElement('section');
    sec.className = 'section v242';
    sec.id = 'sg5QuorumCalc';
    sec.setAttribute('data-group', 'comm');
    sec.setAttribute('data-sg5-numskip', '1');
    sec.setAttribute('aria-labelledby', 'v242QT');
    sec.style.scrollMarginTop = '84px';

    sec.innerHTML =
      '<span class="section-kicker">' + ico('i-vote', 14) + '총회 · 정족수 계산</span>'
      + '<h2 id="v242QT">2,301명 중 몇 명이 나와야, 몇 명이 찬성해야 통과일까요</h2>'
      + '<p class="section-desc">안건 종류를 고르면 필요한 <b>출석·직접 출석·찬성</b> 인원을 바로 계산합니다. 조합원 <b>2,301명</b>(2026. 09. 30. 기준)으로 셉니다.</p>'

      + '<div class="v242-card">'
      + '  <h3>' + ico('i-scroll', 15) + '안건 고르기</h3>'
      + '  <div class="v242-ag" role="group" aria-label="안건 종류">'
      + AGENDAS.map(function (a) {
        return '<button type="button" data-ag="' + a.k + '"' + (a.k === Q.k ? ' class="is-on" aria-pressed="true"' : ' aria-pressed="false"') + '><b>' + esc(a.t) + '</b><br /><span style="font-size:.53rem;font-weight:700;opacity:.75">' + esc(a.d) + '</span></button>';
      }).join('')
      + '  </div>'
      + '  <div class="v242-q">'
      + '    <div class="v242-q-h"><span id="v242QName">사업시행·관리처분</span><em>2,301명 기준</em></div>'
      + '    <div class="v242-q-grid" id="v242QGrid"></div>'
      + '    <p class="v242-q-note" id="v242QNote"></p>'
      + '  </div>'
      + '</div>'

      + '<div class="v242-card">'
      + '  <h3>' + ico('i-check-circle', 15) + '내 예상으로 통과 여부 보기</h3>'
      + '  <div class="v242-sim">'
      + '    <div><label for="v242Attend" id="v242SimAttendLbl">내 예상 참석</label>'
      + '      <div class="v242-input"><input id="v242Attend" type="text" inputmode="numeric" autocomplete="off" aria-label="내 예상 참석 인원" /><span>명</span></div></div>'
      + '    <div><label for="v242Yes">내 예상 찬성</label>'
      + '      <div class="v242-input"><input id="v242Yes" type="text" inputmode="numeric" autocomplete="off" aria-label="내 예상 찬성 인원" /><span>명</span></div></div>'
      + '  </div>'
      + '  <div class="v242-verdict" id="v242Verdict" role="status" aria-live="polite">—</div>'
      + '  <p class="v242-fixed">※ <b>정관이 우선</b>입니다. 이 계산은 참고용이고, 실제 정족수는 조합 정관과 안건 설명서로 확인해 주세요.</p>'
      + '  <p class="v242-fixed">※ <b>시공자 선정 총회는 서면결의서가 직접 출석으로 인정되지 않습니다.</b> 서면으로 낸 분은 철회하고 직접 나와야 합니다.</p>'
      + '</div>';
    return sec;
  }

  function quorumMount() {
    var sec = quorumSection();
    var anchor = $('rights');
    if (anchor && anchor.parentNode) {
      if (sec.parentNode !== anchor.parentNode || sec.previousElementSibling !== anchor) {
        anchor.parentNode.insertBefore(sec, anchor.nextSibling);
      }
    } else {
      var pane = $('pane-docs') || $('pane-biz');
      if (pane && sec.parentNode !== pane) pane.appendChild(sec);
    }
    quorumWire(sec);
    qPaint();
  }

  function quorumWire(sec) {
    if (sec.__wired) return;
    sec.__wired = 1;
    sec.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-ag]') : null;
      if (!b) return;
      Q.k = b.getAttribute('data-ag');
      $$('[data-ag]', sec).forEach(function (x) {
        var on = x === b;
        x.classList.toggle('is-on', on);
        x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      buzz(10);
      qPaint();
    });
    var at = $('v242Attend'), ys = $('v242Yes');
    if (at) at.addEventListener('input', function () { Q.attend = fmtInput(at); qPaint(); });
    if (ys) ys.addEventListener('input', function () { Q.yes = fmtInput(ys); qPaint(); });
    if (at) at.addEventListener('blur', function () { Q.attend = fmtInput(at); qPaint(); });
    if (ys) ys.addEventListener('blur', function () { Q.yes = fmtInput(ys); qPaint(); });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     3. ⑤ 서.금사 지구 3개 구역 비중 — #sg5DistrictShare
     ═══════════════════════════════════════════════════════════════════════ */
  var SH = [
    { n: '5구역', hh: HH, cls: 's1' },
    { n: '6구역', hh: HH6, cls: 's2' },
    { n: 'A구역', hh: HHA, cls: 's3' }
  ];
  var SH_SUM = HH + HH6 + HHA;

  function shareSection() {
    var sec = $('sg5DistrictShare');
    if (sec) return sec;
    sec = D.createElement('section');
    sec.className = 'section v242';
    sec.id = 'sg5DistrictShare';
    sec.setAttribute('data-group', 'news');
    sec.setAttribute('data-sg5-numskip', '1');
    sec.setAttribute('aria-labelledby', 'v242DistT');
    sec.style.scrollMarginTop = '84px';

    var bar = SH.map(function (z) {
      var p = z.hh / HH_DIST * 100;
      return '<span class="' + z.cls + '" style="--w:' + p.toFixed(1) + '%">' + p.toFixed(1) + '%</span>';
    }).join('');
    var cards = SH.map(function (z) {
      var p = z.hh / HH_DIST * 100;
      return '<div' + (z.n === '5구역' ? ' class="is-me"' : '') + '>'
        + '<b>' + z.n + (z.n === '5구역' ? ' · 우리' : '') + '</b>'
        + '<strong>' + n0(z.hh) + '<em>세대</em></strong>'
        + '<i>' + p.toFixed(1) + '% · 시행인가</i>'
        + '</div>';
    }).join('');

    sec.innerHTML =
      '<span class="section-kicker">' + ico('i-buildings', 14) + '서.금사 지구 · 3개 구역</span>'
      + '<h2 id="v242DistT">서.금사 지구 3개 구역 8,800세대 중 우리가 43%</h2>'
      + '<p class="section-desc">같은 지구에서 가장 크고, 세 구역이 <b>같은 시기에 사업시행인가</b>를 받았습니다. 이주·교통·학교가 지구 전체에 걸쳐 함께 움직입니다.</p>'

      + '<div class="v242-card">'
      + '  <h3>' + ico('i-chart', 15) + '세대 비중 100%</h3>'
      + '  <div class="v242-sbar" role="img" aria-label="서.금사 지구 3개 구역 세대 비중 — 5구역 43.2퍼센트, 6구역 28.9퍼센트, A구역 26.9퍼센트">' + bar + '</div>'
      + '  <div class="v242-zones">' + cards + '</div>'
      + '  <p class="v242-cap">세 구역 모두 <b>시행인가</b> 단계입니다. 관리처분·이주 시점이 겹치면 임대 수요와 공사 차량이 한꺼번에 몰립니다.</p>'
      + '  <div class="v242-inf">'
      + '    <div><span>지구 면적</span><div class="t"><i style="--w:100%"></i></div><b>711천㎡</b></div>'
      + '    <div><span>도로</span><div class="t"><i style="--w:15.6%"></i></div><b>111,123㎡ · 15.6%</b></div>'
      + '    <div><span>공원·녹지</span><div class="t"><i style="--w:4.4%"></i></div><b>31,261㎡ · 4.4%</b></div>'
      + '  </div>'
      + '  <p class="v242-fixed">※ <b>부산시 2026.10 자료 8,800세대 · 3개 구역 합 8,708세대(92세대 차이)</b> — 임대·부대시설 포함 여부 차이로 보입니다.</p>'
      + '  <p class="v242-hint">출처 · 부산광역시 재정비촉진사업 현황(2026년 11월 말 기준) · 부산시 통합홈페이지 구역 상세.</p>'
      + '</div>';
    return sec;
  }

  function shareMount() {
    /* v309 · 사용자 요청(2026-12-12) — '서.금사 지구 3개 구역 8,800세대 중 우리가 43%'
       카드를 없앴다. 섹션을 만들지 않으므로 그 안의 '땅으로 보기' 링크도 함께 빠진다. */
    return;
  }

  function shareMountUnused() {
    var sec = shareSection();
    var anchor = $('zoneCompare');
    if (anchor && anchor.parentNode) {
      if (sec.parentNode !== anchor.parentNode || sec.previousElementSibling !== anchor) {
        anchor.parentNode.insertBefore(sec, anchor.nextSibling);
      }
    } else {
      var pane = $('pane-market') || $('pane-biz');
      if (pane && sec.parentNode !== pane) pane.appendChild(sec);
    }
    /* #rgSummary 의 "3,802세대" 옆 칩 */
    var h = $('rgSummary') && $('rgSummary').querySelector('.rg-card-h span');
    if (h && !$('v242RgChip')) {
      var chip = D.createElement('button');
      chip.type = 'button';
      chip.id = 'v242RgChip';
      chip.className = 'v242-tag';
      chip.style.cssText = 'margin-left:6px;border:1px solid rgba(14,165,233,.35);cursor:pointer';
      chip.innerHTML = '지구의 43%';
      chip.setAttribute('aria-label', '서.금사 지구 8,800세대 중 43퍼센트 — 지구 비중 보기');
      chip.addEventListener('click', function () { jump('sg5DistrictShare'); });
      h.appendChild(chip);
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     4. ⑦ 내 8년, 내 나이로 — #sg5MyYears
     ═══════════════════════════════════════════════════════════════════════ */
  var AGE_KEY = 'sg5_birth_year_v1';
  var NOW_Y = 2026;

  function birthYear() {
    var v = Number(LSget(AGE_KEY, 0)) || 0;
    if (v >= 1900 && v <= 2020) return v;
    return 0;
  }
  function ageAt(y) {
    var b = birthYear();
    if (!b) return null;
    return y - b;
  }
  function ageTxt(y) {
    var a = ageAt(y);
    if (a == null) return '—';
    return (a < 0 ? '' : '만 ') + a + '세';
  }

  function yearsPaint() {
    var b = birthYear();
    var hero = $('v242AgeHero');
    if (hero) {
      if (b) {
        hero.innerHTML =
          '<div><span>지금 · ' + NOW_Y + '년</span><b>' + ageTxt(NOW_Y) + '</b></div>'
          + '<i>→</i>'
          + '<div><span>입주 예상 · 2034년</span><b>' + ageTxt(2034) + '</b></div>';
      } else {
        hero.innerHTML =
          '<div><span>지금 · ' + NOW_Y + '년</span><b>—</b></div><i>→</i><div><span>입주 예상 · 2034년</span><b>—</b></div>';
      }
    }
    $$('#v242AgeList [data-age-y]').forEach(function (el) {
      var y = Number(el.getAttribute('data-age-y')) || 0;
      el.textContent = ageTxt(y);
    });
    var note = $('v242AgeNote');
    if (note) {
      note.innerHTML = b
        ? '출생연도 <b>' + b + '년</b> 기준 <b>만 나이</b>입니다. 생일이 지나지 않으면 한 살 적습니다. 이 값은 <b>이 기기에만</b> 저장됩니다.'
        : '출생연도 한 칸이면 됩니다. 입력한 해는 <b>이 기기에만</b> 저장되고 서버로 보내지 않습니다.';
    }
    var input = $('v242Birth');
    if (input && b && !input.value) input.value = String(b);
  }

  function yearsSection() {
    var sec = $('sg5MyYears');
    if (sec) return sec;
    sec = D.createElement('section');
    sec.className = 'section v242';
    sec.id = 'sg5MyYears';
    sec.setAttribute('data-group', 'status');
    sec.setAttribute('data-sg5-numskip', '1');
    sec.setAttribute('aria-labelledby', 'v242AgeT');
    sec.style.scrollMarginTop = '84px';

    function item(o) {
      return '<li' + (o.cls ? ' class="' + o.cls + '"' : '') + '>'
        + '<div class="v242-tl-d">' + esc(o.date)
        + (o.badge ? '<i' + (o.guess ? ' class="is-guess"' : '') + '>' + esc(o.badge) + '</i>' : '')
        + '</div>'
        + '<span class="v242-tl-v">' + o.title + '</span>'
        + '<span class="v242-tl-a"><em>그때</em> <b data-age-y="' + o.y + '">—</b></span>'
        + '</li>';
    }

    sec.innerHTML =
      '<span class="section-kicker">' + ico('i-calendar', 14) + '내 나이로 보기</span>'
      + '<h2 id="v242AgeT">2027년, 2034년 — 그때 내가 몇 살일까요</h2>'
      + '<p class="section-desc">확정 일정과 <b>관리처분 예상</b>, <b>입주 예상</b>을 내 나이로 바꿔 봅니다. 출생연도 한 칸이면 충분합니다.</p>'

      + '<div class="v242-card">'
      + '  <div class="v242-age-hero" id="v242AgeHero"></div>'
      + '  <div class="v242-age-in">'
      + '    <div class="v242-input"><input id="v242Birth" type="text" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="예) 1968" aria-label="출생연도 4자리" /><span>년생</span></div>'
      + '    <button type="button" class="v242-btn is-main" id="v242BirthSave">저장</button>'
      + '  </div>'
      + '  <p class="v242-hint" id="v242AgeNote"></p>'
      + '</div>'

      + '<div class="v242-card">'
      + '  <h3>' + ico('i-clock', 15) + '관문마다 내 나이</h3>'
      + '  <ul class="v242-tl" id="v242AgeList">'
      + item({ date: '2024. 07. 29.', badge: '확정', cls: 'is-past', y: 2024, title: '사업시행인가' })
      + item({ date: '2025. 02.', badge: '확정', cls: 'is-past', y: 2025, title: '분양신청' })
      + item({ date: '2026. 12. 31.', badge: '확정', cls: 'is-past', y: 2026, title: '조합 공지 — 공사비 산출 결과·추진 방향' })
      + item({ date: '2027. 01. 07.', badge: '확정', y: 2027, title: '이사회 — 통합심의 추진의 건 상정' })
      + item({ date: '2027. 05. ~ 2028. 11.', badge: '예상', y: 2027, title: '관리처분계획 인가 (예상 분포)' })
      + item({ date: '2034년', badge: '예상(재개발닷컴 추정, 공식 일정 아님)', guess: true, cls: 'is-guess', y: 2034, title: '준공 · 입주' })
      + '  </ul>'
      + '  <p class="v242-cap">관리처분은 사이트 <b>#mgmtWhen</b>의 예상 분포(2027. 05. ~ 2028. 11.)를, 입주는 <b>재개발닷컴 FAQ Beta</b>의 “2034년 예상(약 8년 후)”을 그대로 옮겼습니다. <b>공식 일정이 아닙니다.</b></p>'
      + '  <p class="v242-fixed">※ 2034년은 점선으로 표시했습니다 — <b>재개발닷컴 추정</b>이고 조합의 공식 일정이 아닙니다.</p>'
      + '</div>';
    return sec;
  }

  function yearsMount() {
    var sec = yearsSection();
    var anchor = $('timeline');
    if (anchor && anchor.parentNode) {
      if (sec.parentNode !== anchor.parentNode || sec.previousElementSibling !== anchor) {
        anchor.parentNode.insertBefore(sec, anchor.nextSibling);
      }
    } else {
      var pane = $('pane-biz') || $('pane-home');
      if (pane && sec.parentNode !== pane) pane.appendChild(sec);
    }
    if (!sec.__wired) {
      sec.__wired = 1;
      var input = $('v242Birth'), save = $('v242BirthSave');
      function doSave() {
        var y = Number(String(input.value || '').replace(/[^0-9]/g, ''));
        if (!(y >= 1900 && y <= NOW_Y)) {
          input.style.borderColor = 'rgba(214,71,47,.6)';
          setTimeout(function () { input.style.borderColor = ''; }, 1400);
          return;
        }
        LSset(AGE_KEY, String(y));
        buzz(12);
        yearsPaint();
      }
      if (save) save.addEventListener('click', doSave);
      if (input) input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); doSave(); } });
      if (input) input.addEventListener('change', doSave);
    }
    yearsPaint();
  }

  /* MY BOX "4/8" 옆 링크 */
  function yearsLink() {
    var stage = $('rvMyStage');
    if (!stage || $('v242AgeLink')) return;
    var b = D.createElement('button');
    b.type = 'button';
    b.id = 'v242AgeLink';
    b.className = 'v242-agelink';
    b.innerHTML = '내 나이로 보기 ›';
    b.addEventListener('click', function () { jump('sg5MyYears'); });
    if (stage.parentNode) stage.parentNode.insertBefore(b, stage.nextSibling);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     5. 연결 링크 — #fundPlan · 홈 상황 허브 · #v4pollBoard · 큰 글씨 모드
     ═══════════════════════════════════════════════════════════════════════ */
  function linkFundPlan() {
    if ($('v242FundLink')) return;
    var sec = $('fundPlan');
    if (!sec) return;
    var tl = sec.querySelector('.fp-tl');
    if (!tl) return;
    var p = D.createElement('button');
    p.type = 'button';
    p.id = 'v242FundLink';
    p.className = 'v242-mlink';
    p.innerHTML = ico('i-sparkle', 14) + '<span>부산시 지원 1% 차감 — 이주비 이자 최대 <b>160만 원</b>은 부산시가 냅니다</span><span class="v242-mlink-a">›</span>';
    p.addEventListener('click', function () { jump('sg5BusanSupport'); });
    tl.parentNode.insertBefore(p, tl.nextSibling);
  }

  function linkQuickHub() {
    var hub = $('sg5QuickSituationHub');
    if (!hub || $('v242HubChip')) return;
    var row = hub.querySelector('.v226-chips');
    if (!row) return;
    var b = D.createElement('button');
    b.type = 'button';
    b.id = 'v242HubChip';
    b.className = 'v226-chip v242-hubchip';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', 'false');
    b.setAttribute('tabindex', '-1');
    b.setAttribute('aria-label', '부산시 이주비 지원 열기');
    b.innerHTML = '<span class="v226-cic">' + ico('i-sparkle', 15) + '</span><b>이주비 지원</b>';
    b.addEventListener('click', function () { jump('sg5BusanSupport'); });
    row.insertBefore(b, row.firstChild);
  }

  function linkPollBoard() {
    if ($('v242QuorumLink')) return;
    var sec = $('v4pollBoard');
    if (!sec) return;
    var anchor = $('sg5pbAgenda') || sec.querySelector('h2');
    if (!anchor || !anchor.parentNode) return;
    var b = D.createElement('button');
    b.type = 'button';
    b.id = 'v242QuorumLink';
    b.className = 'v242-quorum-link';
    b.innerHTML = ico('i-vote', 13) + '몇 명이 나와야 통과되는지 — 정족수 계산 ›';
    b.addEventListener('click', function () { jump('sg5QuorumCalc'); });
    anchor.parentNode.insertBefore(b, anchor.nextSibling);
  }

  function linkBigHand() {
    var sec = $('v185BigHand');
    if (!sec || sec.hidden || $('v242QuorumBh')) return;
    var grid = sec.querySelector('.v185-bh-grid');
    if (!grid) return;
    var b = D.createElement('button');
    b.type = 'button';
    b.id = 'v242QuorumBh';
    b.className = 'v185-bh-btn';
    b.setAttribute('data-lg', '');
    b.innerHTML = ico('i-vote', 26) + '<span><b>정족수 계산</b><span>몇 명 나와야 통과</span></span>';
    b.addEventListener('click', function () { jump('sg5QuorumCalc'); });
    grid.appendChild(b);
  }

  var bhWatch = 0;
  function watchBigHand() {
    if (bhWatch) return;
    var sec = $('v185BigHand');
    if (!sec || !window.MutationObserver) return;
    bhWatch = 1;
    try {
      var mo = new MutationObserver(function () { linkBigHand(); });
      mo.observe(sec, { childList: true, subtree: false, attributes: true, attributeFilter: ['hidden'] });
    } catch (e) {}
  }

  /* ═══════════════════════════════════════════════════════════════════════
     6. ⑧ 한 손 모드 — 탭바 위 20px 띠에서 쓸어내리면 화면이 45% 내려온다
     ═══════════════════════════════════════════════════════════════════════ */
  var REACH_KEY = 'sg5_reach_v1';
  var R = { on: false, y: 0, armed: false, dy: 0, y0: 0, x0: 0, t0: 0, ptrId: null };

  function reachPref() { return LSget(REACH_KEY, '1') !== '0'; }
  function reachBlocked() {
    var b = D.body || D.documentElement;
    if (!b) return false;
    if (b.classList.contains('sg5-asm-home')) return true;          /* 총회 모드 */
    if (b.classList.contains('sg5-modal-open')) return true;
    if (b.classList.contains('ap-sheet-open')) return true;
    if (D.getElementById('sg5SettingsBackdrop') && getComputedStyle(D.getElementById('sg5SettingsBackdrop')).display !== 'none') {
      var bd = D.getElementById('sg5SettingsBackdrop');
      if (bd.classList.contains('is-open') || bd.classList.contains('open')) return true;
    }
    return false;
  }
  function reachDist() {
    var vh = window.innerHeight || 800;
    return Math.round(clamp(vh * 0.45, 220, vh - 220));
  }
  function shadeEl() {
    var s = $('sg5ReachShade');
    if (!s) {
      s = D.createElement('div');
      s.id = 'sg5ReachShade';
      s.setAttribute('aria-hidden', 'true');
      s.innerHTML = '<span class="v242-shade-tip">' + ico('i-arrow-up', 12) + '눌러서 돌아가기</span>';
      D.body.appendChild(s);
      s.addEventListener('click', function () { reachExit(); });
      s.addEventListener('touchstart', function (e) {
        R.ptrId = 'shade'; R.y0 = e.touches[0].clientY; R.x0 = e.touches[0].clientX;
      }, { passive: true });
      s.addEventListener('touchend', function (e) {
        if (R.ptrId !== 'shade') return;
        R.ptrId = null;
        var t = e.changedTouches && e.changedTouches[0];
        if (!t) return;
        var dy = t.clientY - R.y0, dx = Math.abs(t.clientX - R.x0);
        if (dy < -14 && Math.abs(dy) > dx) reachExit();
      }, { passive: true });
    }
    return s;
  }

  function reachEnter() {
    if (R.on || !reachPref() || reachBlocked()) return;
    var app = $('rvApp');
    if (!app) return;
    R.on = true;
    R.y = reachDist();
    app.style.setProperty('--sg5-reach-y', '0px');
    D.documentElement.classList.add('sg5-reach');
    /* 같은 프레임에 transform 과 transition 이 함께 걸리면 애니메이션이 생기지 않는다
       → 클래스로 transition 을 먼저 켜 두고, 두 프레임 뒤에 값을 올린다. */
    var kick = function () { if (R.on) app.style.setProperty('--sg5-reach-y', R.y + 'px'); };
    if (reduceMotion()) kick();
    else requestAnimationFrame(function () { requestAnimationFrame(kick); });
    var s = shadeEl();
    s.style.height = R.y + 'px';
    s.classList.add('is-on');
    buzz(12);
  }

  function reachExit() {
    if (!R.on) return;
    R.on = false;
    var app = $('rvApp');
    var s = $('sg5ReachShade');
    if (s) s.classList.remove('is-on');
    if (!app) { D.documentElement.classList.remove('sg5-reach'); return; }
    app.style.setProperty('--sg5-reach-y', '0px');
    var done = function () {
      if (R.on) return;
      D.documentElement.classList.remove('sg5-reach');
      app.style.removeProperty('--sg5-reach-y');
    };
    if (reduceMotion()) done();
    else setTimeout(done, 440);
  }

  function reachBand(topLimit) {
    /* 탭바 바로 위 20px 띠 */
    var tb = D.querySelector('.rv-tabbar');
    if (!tb) return null;
    var r = tb.getBoundingClientRect();
    if (!r.height) return null;
    var hi = r.top, lo = r.top - 20;
    if (topLimit < lo || topLimit > hi) return null;
    return { lo: lo, hi: hi };
  }

  function reachWire() {
    /* 진입 — 탭바 위 띠에서 아래로 */
    D.addEventListener('touchstart', function (e) {
      R.armed = false;
      if (R.on || e.touches.length !== 1) return;
      if (!reachPref() || reachBlocked()) return;
      var t = e.touches[0];
      var band = reachBand(t.clientY);
      if (!band) return;
      R.armed = true; R.y0 = t.clientY; R.x0 = t.clientX; R.t0 = Date.now(); R.dy = 0;
    }, { passive: true, capture: true });

    D.addEventListener('touchmove', function (e) {
      if (!R.armed || R.on || e.touches.length !== 1) return;
      var t = e.touches[0];
      var dy = t.clientY - R.y0, dx = t.clientX - R.x0;
      R.dy = dy;
      if (dy > 4 && Math.abs(dy) > Math.abs(dx)) {
        if (e.cancelable) e.preventDefault();
      }
      if (dy >= 18 && Math.abs(dy) > Math.abs(dx) * 1.1) {
        R.armed = false;
        reachEnter();
      }
    }, { passive: false, capture: true });

    D.addEventListener('touchend', function () { R.armed = false; }, { passive: true, capture: true });
    D.addEventListener('touchcancel', function () { R.armed = false; }, { passive: true, capture: true });

    /* 복귀 — 내려온 상태에서 위로 쓸거나, 탭을 바꾸거나, 화면을 크게 바꾸면 */
    D.addEventListener('touchstart', function (e) {
      if (!R.on || e.touches.length !== 1) return;
      R.ptrId = 'page'; R.y0 = e.touches[0].clientY; R.x0 = e.touches[0].clientX;
    }, { passive: true, capture: true });
    D.addEventListener('touchend', function (e) {
      if (R.ptrId !== 'page') return;
      R.ptrId = null;
      var t = e.changedTouches && e.changedTouches[0];
      if (!t) return;
      var dy = t.clientY - R.y0, dx = Math.abs(t.clientX - R.x0);
      if (dy < -26 && Math.abs(dy) > dx * 1.2) reachExit();
    }, { passive: true, capture: true });

    D.addEventListener('click', function (e) {
      if (!R.on) return;
      var t = e.target;
      if (t && t.closest && t.closest('.rv-tab,.rv-subtab,[data-nav-action],#rvApp .rv-tabbar')) {
        reachExit();
        return;
      }
      if (t && t.closest && t.closest('#sg5ReachShade')) { reachExit(); }
    }, true);

    window.addEventListener('resize', function () {
      if (!R.on) return;
      R.y = reachDist();
      var app = $('rvApp');
      if (app) app.style.setProperty('--sg5-reach-y', R.y + 'px');
      var s = $('sg5ReachShade');
      if (s) s.style.height = R.y + 'px';
    });
    window.addEventListener('orientationchange', function () { reachExit(); });
  }

  /* 설정 — 한 손 모드 스위치 1행 */
  function reachSettings() {
    var rows = $('v234SetRows');
    if (!rows || $('v242ReachRow')) return;
    var row = D.createElement('button');
    row.type = 'button';
    row.className = 'sg5-set-row';
    row.id = 'v242ReachRow';
    row.setAttribute('role', 'switch');
    row.innerHTML = '<svg class="sg5-set-ic"><use href="#i-device"></use></svg>'
      + '<span class="sg5-set-row-t">한 손 모드<span class="sg5-set-sub">탭바 바로 위에서 아래로 쓸면 화면이 내려옵니다</span></span>'
      + '<span class="sg5-switch" id="v242ReachSwitch"></span>';
    rows.parentNode.insertBefore(row, rows.nextSibling);
    var sw = $('v242ReachSwitch');
    function paint() {
      var on = reachPref();
      if (sw) { sw.classList.toggle('is-on', on); }
      row.setAttribute('aria-checked', on ? 'true' : 'false');
    }
    row.addEventListener('click', function () {
      var next = !reachPref();
      LSset(REACH_KEY, next ? '1' : '0');
      if (!next) reachExit();
      paint();
      buzz(10);
    });
    paint();
  }

  function hookSettingsOpen() {
    if (window.__sg5v242SetHook) return;
    window.__sg5v242SetHook = 1;
    var orig = window.sg5OpenSettings;
    if (typeof orig === 'function') {
      window.sg5OpenSettings = function () {
        try { reachSettings(); } catch (e) {}
        return orig.apply(this, arguments);
      };
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     7. 조립 · 부팅
     ═══════════════════════════════════════════════════════════════════════ */
  function safe(name, fn) {
    try { fn(); } catch (e) { if (window.console && console.warn) console.warn('[v242] ' + name, e && e.message); }
  }

  function buildAll() {
    safe('sup', supMount);
    safe('quorum', quorumMount);
    safe('share', shareMount);
    safe('years', yearsMount);
    safe('fundlink', linkFundPlan);
    safe('hublink', linkQuickHub);
    safe('polllink', linkPollBoard);
    safe('agelink', yearsLink);
    safe('bighand', linkBigHand);
    safe('bigwatch', watchBigHand);
    safe('reachset', reachSettings);
  }

  function boot() {
    safe('css', injectCss);
    buildAll();
    safe('sethook', hookSettingsOpen);
    safe('bigwatch', watchBigHand);
    safe('reach', reachWire);
    safe('supSync', function () { supSync(false); });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 300); });
  else setTimeout(boot, 300);
  [900, 1800, 3200, 5200, 8000].forEach(function (ms) { setTimeout(function () { safe('relax', buildAll); }, ms); });

  window.SG5V242 = {
    version: V,
    supPaint: supPaint, supSync: supSync,
    qPaint: qPaint,
    yearsPaint: yearsPaint,
    reach: { enter: reachEnter, exit: reachExit, on: function () { return R.on; }, pref: reachPref }
  };
})();
