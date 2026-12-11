/* ═══════════════════════════════════════════════════════════════════════════
   v235 · 고도화 R3 1차 — 5종
   ───────────────────────────────────────────────────────────────────────────
   설계: benchmarking/2026-12-08-upgrade-r3.md 의 ⑧①⑤④⑩
     ⑧ 스마트 스택 위젯      #sg5SmartStack        홈 맨 위 · 카드 3장 세로 넘김 · 8초 자동
     ① 통지서 검산 카드      #sg5NoticeVerifyCard  받은 통지서 숫자 3줄 검산 · 문구 복사
     ⑤ 손익분기 분양가       #sg5BreakevenChart    일반분양 평당가 → 비례율 커브 · 100% 기준선
     ④ 사업수지 구성 100원   #sg5Budget100         조합 전체 수입·지출 스택 2줄 · 비례율 공식
     ⑩ 값이 바뀌는 순간      .num-roll             자리수 롤링 · 눈금 햅틱 · 0.2초 하이라이트
   · 새 api/*.js 파일은 만들지 않는다(Vercel Hobby 함수 12개 제한).
   · 기존 기능은 하나도 지우지 않는다. 이 파일은 덧붙이기만 한다.
   · 개인 입력값(통지서 숫자)은 기기(localStorage)에만 저장하고 서버로 보내지 않는다.
   · 숫자는 기존 사이트 자료에서 다시 계산했고, 가정치는 화면에 그대로 적었다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v234) return;
  window.__sg5v234 = 1;

  var V = 'v235';

  /* ── 기본 도구 ─────────────────────────────────────────────────────── */
  function $(id) { return document.getElementById(id); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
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
  function n0(n) { return Math.round(Number(n) || 0).toLocaleString('ko-KR'); }
  function eok(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    if (!n) return '0';
    var e = Math.floor(n / 100000000), m = Math.round((n % 100000000) / 10000);
    if (e && m) return e + '억 ' + m.toLocaleString('ko-KR') + '만';
    if (e) return e + '억';
    return m.toLocaleString('ko-KR') + '만';
  }
  function manSign(n) {
    var v = Math.round(Number(n) || 0);
    var s = v > 0 ? '+' : (v < 0 ? '−' : '');
    return s + eok(Math.abs(v)) + ' 원';
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function today0() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function ddayOf(y, m, d) { return Math.round((new Date(y, m - 1, d) - today0()) / 86400000); }
  function dateLbl(dt) { return dt.getFullYear() + '.' + pad2(dt.getMonth() + 1) + '.' + pad2(dt.getDate()); }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function toast(msg) {
    var t = $('v234Toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'v234Toast';
      t.className = 'v234-toast';
      t.setAttribute('role', 'status');
      t.setAttribute('aria-live', 'polite');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(t.__tm);
    t.__tm = setTimeout(function () { t.classList.remove('is-on'); }, 2400);
  }
  function copyText(text) {
    return new Promise(function (res, rej) {
      function fallback() {
        try {
          var ta = document.createElement('textarea');
          ta.value = text; ta.setAttribute('readonly', '');
          ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
          document.body.appendChild(ta);
          ta.select(); ta.setSelectionRange(0, text.length);
          var ok = false;
          try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
          ta.remove();
          ok ? res(true) : rej(new Error('copy'));
        } catch (e) { rej(e); }
      }
      try {
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(text).then(function () { res(true); }, fallback);
          return;
        }
      } catch (e) {}
      fallback();
    });
  }

  /* ── 화면 설정(햅틱 · 자동 넘김) ────────────────────────────────────── */
  var HAP_KEY = 'sg5_haptic_v1', AUTO_KEY = 'sg5_stack_auto_v1';
  function hapOn() { return LSget(HAP_KEY, '1') !== '0'; }
  function autoOn() { return LSget(AUTO_KEY, '1') !== '0'; }
  /* 모션 줄이기: (1) 설정 › 모션 줄이기  (2) OS 의 prefers-reduced-motion */
  function motionReduce() {
    try { if (document.documentElement.getAttribute('data-motion') === 'reduce') return true; } catch (e) {}
    try { if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true; } catch (e) {}
    return false;
  }
  function buzz(ms) {
    if (!hapOn()) return;
    try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {}
  }

  /* ═══════════════════════════════════════════════════════════════════════
     CSS
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* ── 공통 ── */
    '.v234-card{position:relative;border:1px solid var(--v5-line,rgba(15,23,42,.1));border-radius:18px;background:var(--v5-bg,#fff);padding:14px 13px 13px;margin-top:10px}',
    '.v234-card:first-of-type{margin-top:0}',
    '.v234-card h3{display:flex;align-items:center;gap:6px;margin:0;font-size:.86rem;font-weight:900;letter-spacing:-.035em;color:var(--v5-ink,#0f172a);word-break:keep-all;line-height:1.3}',
    '.v234-card h3 .ic{width:15px;height:15px;color:var(--v5-brand,#1688F0);flex:0 0 auto}',
    '.v234-sub{margin:5px 0 0;font-size:.68rem;font-weight:700;color:var(--v5-sub,#54657c);line-height:1.5;word-break:keep-all}',
    '.v234-badge{display:inline-flex;align-items:center;gap:4px;height:19px;padding:0 7px;border-radius:999px;font-size:.58rem;font-weight:900;letter-spacing:-.02em;background:rgba(180,83,9,.1);color:var(--v5-amber,#b45309);border:1px solid rgba(180,83,9,.18)}',
    'html[data-theme="dark"] .v234-badge{background:rgba(252,211,77,.14);color:#fcd34d;border-color:rgba(252,211,77,.28)}',
    '.v234-note{margin:8px 0 0;font-size:.6rem;font-weight:700;color:var(--v5-sub,#54657c);line-height:1.55;word-break:keep-all}',

    /* ── ⑩ 자리수 롤링 ── */
    '.nr{display:inline-block;position:relative;overflow:hidden;vertical-align:bottom;height:1.16em;line-height:1.16em;font-variant-numeric:tabular-nums}',
    '.nr>span{position:absolute;left:0;top:0;width:100%;text-align:center;will-change:transform;transition:transform .3s cubic-bezier(.22,.9,.24,1)}',
    '.nr .nr-o{transform:translateY(0)}',
    '.nr .nr-n{transform:translateY(105%)}',
    '.nr.is-run .nr-o{transform:translateY(-105%)}',
    '.nr.is-run .nr-n{transform:translateY(0)}',
    '.nr.is-down .nr-o{transform:translateY(105%)}',
    '.nr.is-down .nr-n{transform:translateY(-105%)}',
    '.nr.is-down.is-run .nr-o{transform:translateY(105%)}',
    '.nr.is-down.is-run .nr-n{transform:translateY(0)}',
    '@keyframes v234flash{from{box-shadow:inset 0 0 0 999px rgba(0,122,255,.085)}to{box-shadow:inset 0 0 0 999px rgba(0,122,255,0)}}',
    '.nr-flash{animation:v234flash .22s ease-out;border-radius:5px}',
    'html[data-motion="reduce"] .nr>span{transition:none}',

    /* ── ⑧ 스마트 스택 ── */
    /* 홈 맨 위 위젯 — 바깥 카드 없이 카드만 떠 있게(:root[data-theme] .section 보다 세게) */
    '.section.v234-stack-sec,:root[data-theme] .section.v234-stack-sec{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0 0 8px!important;backdrop-filter:none!important;border-radius:0!important}',
    'html[data-theme="dark"] .v234-stack-sec{background:transparent;border:0;box-shadow:none}',
    '.v234-stk{position:relative;touch-action:pan-y;user-select:none;-webkit-user-select:none;overflow:hidden;outline:none;border-radius:20px}',
    '.v234-stk:focus-visible{outline:2px solid #1688F0;outline-offset:3px}',
    '.v234-track{position:absolute;left:0;right:0;top:0;display:flex;flex-direction:column;gap:8px;transition:transform .46s cubic-bezier(.32,.72,0,1);will-change:transform}',
    'html[data-motion="reduce"] .v234-track{transition:none}',
    '.v234-scard{position:relative;flex:0 0 auto;height:132px;border-radius:20px;padding:12px 14px;box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden;cursor:pointer;background:linear-gradient(168deg,rgba(255,255,255,.94),rgba(246,250,255,.86));border:1px solid rgba(255,255,255,.9);box-shadow:0 1px 0 rgba(255,255,255,.9) inset,0 10px 20px -16px rgba(15,23,42,.5),0 2px 6px -4px rgba(15,23,42,.18);backdrop-filter:saturate(1.6) blur(12px);-webkit-backdrop-filter:saturate(1.6) blur(12px);-webkit-tap-highlight-color:transparent;transition:transform .2s ease,opacity .3s ease}',
    '.v234-scard:active{transform:scale(.985)}',
    'html[data-theme="dark"] .v234-scard{background:linear-gradient(168deg,rgba(31,44,60,.92),rgba(22,33,48,.86));border-color:rgba(148,163,184,.18);box-shadow:0 1px 0 rgba(255,255,255,.06) inset,0 10px 22px -16px rgba(0,0,0,.8)}',
    'html[data-bighand="1"] .v234-scard{height:152px;padding:12px 14px}',
    '.v234-sh{display:flex;align-items:center;gap:5px;font-size:.66rem;font-weight:900;letter-spacing:-.03em;color:var(--v5-sub,#54657c);flex:0 0 auto}',
    '.v234-sh .ic{width:13px;height:13px;color:var(--v5-brand,#1688F0)}',
    '.v234-sh b{color:var(--v5-ink,#0f172a);font-size:.74rem}',
    '.v234-sh em{margin-left:auto;font-style:normal;font-weight:800;font-size:.58rem;opacity:.75;padding-right:24px}',
    '.v234-go{position:absolute;right:8px;top:8px;width:30px;height:30px;border:0;border-radius:50%;background:rgba(15,23,42,.05);color:#6b7684;font-size:1rem;font-weight:800;line-height:1;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;font-family:inherit;padding:0 0 2px}',
    '.v234-go:active{background:rgba(22,136,240,.14);color:#1688f0}',
    'html[data-theme="dark"] .v234-go{background:rgba(255,255,255,.08);color:#c7d3e0}',
    '.v234-sb{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:3px;margin-top:2px}',
    '.v234-srow{display:flex;align-items:baseline;gap:6px;min-width:0;font-size:.7rem;line-height:1.4}',
    '.v234-srow>i{flex:0 0 30px;font-style:normal;font-size:.56rem;font-weight:900;color:#8b95a1;letter-spacing:-.02em}',
    '.v234-srow>b{font-size:.72rem;font-weight:800;color:var(--v5-ink,#0f172a);flex:0 0 auto}',
    '.v234-srow>span{color:var(--v5-sub,#54657c);font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1 1 auto}',
    'html[data-bighand="1"] .v234-srow{font-size:.72rem}',
    '.v234-sbig{font-size:1.3rem;font-weight:900;letter-spacing:-.045em;color:var(--v5-ink,#0f172a);font-variant-numeric:tabular-nums;line-height:1.15}',
    'html[data-bighand="1"] .v234-sbig{font-size:1.24rem}',
    '.v234-ssub{font-size:.62rem;font-weight:800;color:var(--v5-sub,#54657c);line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.v234-sbar{margin-top:5px;height:5px;border-radius:3px;background:rgba(15,23,42,.08);overflow:hidden}',
    'html[data-theme="dark"] .v234-sbar{background:rgba(148,163,184,.2)}',
    '.v234-sbar>i{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,#4DA6FF,#1688F0);transition:width .5s cubic-bezier(.32,.72,0,1)}',
    '.v234-dots{display:flex;justify-content:center;align-items:center;gap:5px;margin-top:9px;height:8px}',
    '.v234-dot{width:6px;height:6px;border-radius:50%;border:0;padding:0;background:rgba(15,23,42,.18);cursor:pointer;transition:width .28s ease,background .28s ease}',
    'html[data-theme="dark"] .v234-dot{background:rgba(214,226,240,.32)}',
    '.v234-dot.is-on{width:15px;border-radius:3px;background:#1688F0}',

    /* ── ① 통지서 검산 ── */
    '.v234-nvgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}',
    '.v234-nvgrid.wide{grid-template-columns:1fr}',
    '.v234-f{display:flex;flex-direction:column;gap:3px;min-width:0}',
    '.v234-f>span{font-size:.6rem;font-weight:800;color:var(--v5-sub,#54657c);letter-spacing:-.02em}',
    '.v234-f>span em{font-style:normal;font-weight:700;opacity:.72;margin-left:2px}',
    '.v234-f input{width:100%;box-sizing:border-box;height:42px;padding:0 10px;border-radius:11px;border:1px solid var(--v5-line,rgba(15,23,42,.16));background:var(--v5-soft,#f6f9fd);color:var(--v5-ink,#0f172a);font-family:inherit;font-size:.92rem;font-weight:900;letter-spacing:-.02em;font-variant-numeric:tabular-nums}',
    '.v234-f input:focus{outline:none;border-color:#1688F0;background:#fff;box-shadow:0 0 0 3px rgba(22,136,240,.14)}',
    'html[data-theme="dark"] .v234-f input{background:#16233a;border-color:rgba(148,163,184,.24);color:#e8f1fb}',
    '.v234-seg{display:inline-flex;padding:3px;border-radius:11px;background:rgba(15,23,42,.06);gap:2px}',
    'html[data-theme="dark"] .v234-seg{background:rgba(148,163,184,.14)}',
    '.v234-seg button{flex:1 1 0;min-height:34px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:#6b7684;font-family:inherit;font-size:.72rem;font-weight:900;cursor:pointer;transition:background .2s,color .2s,box-shadow .2s}',
    '.v234-seg button.is-on{background:#fff;color:#0f172a;box-shadow:0 1px 3px rgba(15,23,42,.16)}',
    'html[data-theme="dark"] .v234-seg button.is-on{background:#2b3746;color:#e8f1fb}',
    '.v234-vrow{display:flex;align-items:flex-start;gap:9px;padding:10px 0;border-top:1px solid var(--v5-line,rgba(15,23,42,.1))}',
    '.v234-vrow:first-child{border-top:0}',
    '.v234-vic{flex:0 0 24px;width:24px;height:24px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:.8rem;font-weight:900;margin-top:1px}',
    '.v234-vic.ok{background:rgba(31,157,85,.12);color:#1f9d55}',
    '.v234-vic.warn{background:rgba(217,119,6,.14);color:#b45309}',
    '.v234-vic.hold{background:rgba(15,23,42,.07);color:#8b95a1}',
    'html[data-theme="dark"] .v234-vic.ok{background:rgba(87,214,138,.16);color:#57d68a}',
    'html[data-theme="dark"] .v234-vic.warn{background:rgba(252,211,77,.16);color:#fcd34d}',
    'html[data-theme="dark"] .v234-vic.hold{background:rgba(148,163,184,.16);color:#9db4cf}',
    '.v234-vb{flex:1 1 auto;min-width:0}',
    '.v234-vt{font-size:.72rem;font-weight:900;color:var(--v5-ink,#0f172a);letter-spacing:-.03em;line-height:1.35;word-break:keep-all}',
    '.v234-vf{margin-top:2px;font-size:.64rem;font-weight:700;color:var(--v5-sub,#54657c);font-variant-numeric:tabular-nums;line-height:1.45;word-break:break-word}',
    '.v234-vd{margin-top:3px;font-size:22px;font-weight:900;letter-spacing:-.05em;line-height:1.15;font-variant-numeric:tabular-nums}',
    '.v234-vd.ok{color:#1f9d55}',
    '.v234-vd.warn{color:#b45309}',
    'html[data-theme="dark"] .v234-vd.ok{color:#57d68a}',
    'html[data-theme="dark"] .v234-vd.warn{color:#fcd34d}',
    '.v234-vd small{font-size:.62rem;font-weight:800;letter-spacing:-.02em;margin-left:4px;opacity:.85}',
    '.v234-vn{margin-top:2px;font-size:.6rem;font-weight:700;color:#8b95a1;letter-spacing:-.02em}',
    'html[data-theme="dark"] .v234-vn{color:#8ea1b8}',
    '.v234-vacts{display:flex;flex-wrap:wrap;gap:6px;margin-top:11px}',
    '.v234-btn{flex:1 1 140px;min-height:44px;padding:0 12px;border-radius:12px;border:1px solid var(--v5-line,rgba(15,23,42,.16));background:var(--v5-soft,#f6f9fd);color:var(--v5-ink,#0f172a);font-family:inherit;font-size:.74rem;font-weight:900;letter-spacing:-.03em;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px;-webkit-tap-highlight-color:transparent}',
    '.v234-btn:active{transform:scale(.985)}',
    '.v234-btn.pri{background:#1688F0;border-color:#1688F0;color:#fff;box-shadow:0 6px 14px -8px rgba(22,136,240,.9)}',
    '.v234-btn.kakao{background:#FEE500;border-color:#f5d000;color:#191919}',
    '.v234-btn .ic{width:14px;height:14px}',
    '.v234-fixed{margin-top:11px;padding:9px 11px;border-radius:11px;background:rgba(15,23,42,.045);font-size:.62rem;font-weight:800;color:var(--v5-sub,#54657c);line-height:1.5;word-break:keep-all}',
    'html[data-theme="dark"] .v234-fixed{background:rgba(148,163,184,.12)}',
    '.v234-msg{margin:8px 0 0;font-size:.66rem;font-weight:800;min-height:1em;color:var(--v5-brand,#1688F0)}',
    '.v234-msg.err{color:#c0392b}',

    /* ── ⑤ 손익분기 ── */
    '.v234-be{margin-top:4px}',
    '.v234-be-sl{display:flex;align-items:baseline;gap:6px;margin-top:8px}',
    '.v234-be-sl b{font-size:.86rem;font-weight:900;letter-spacing:-.04em;color:var(--v5-ink,#0f172a);font-variant-numeric:tabular-nums}',
    '.v234-be-sl span{margin-left:auto;font-size:.6rem;font-weight:800;color:var(--v5-sub,#54657c)}',
    '.v234-range{width:100%;margin:9px 0 0;height:30px;background:transparent;-webkit-appearance:none;appearance:none;cursor:pointer}',
    '.v234-range::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(90deg,#ffd7d7 0%,#e6eefb 55%,#cfe6ff 100%)}',
    '.v234-range::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;margin-top:-10px;border-radius:50%;background:#fff;border:2px solid #1688F0;box-shadow:0 3px 8px rgba(15,23,42,.24)}',
    '.v234-range::-moz-range-track{height:6px;border-radius:3px;background:#e6eefb}',
    '.v234-range::-moz-range-thumb{width:24px;height:24px;border-radius:50%;background:#fff;border:2px solid #1688F0}',
    '.v234-be-plot{display:flex;gap:5px;margin-top:4px}',
    '.v234-be-y{flex:0 0 26px;position:relative;height:150px;font-size:.5rem;font-weight:800;color:#94a3b8;font-variant-numeric:tabular-nums}',
    '.v234-be-y i{position:absolute;right:0;font-style:normal;transform:translateY(-50%);line-height:1}',
    '.v234-be-y i.is-100{color:#ef4444;font-weight:900}',
    '.v234-be-plotbox{flex:1 1 auto;min-width:0;position:relative;height:150px}',
    '.v234-be-plotbox svg{display:block;width:100%;height:150px}',
    '.v234-be-x{position:relative;height:15px;margin:3px 0 0 31px;font-size:.5rem;font-weight:800;color:#94a3b8;font-variant-numeric:tabular-nums}',
    '.v234-be-x i{position:absolute;top:0;font-style:normal;transform:translateX(-50%);white-space:nowrap}',
    '.v234-be-x i:first-child{transform:none}',
    '.v234-be-x i:last-child{transform:translateX(-100%)}',
    '.v234-be-out{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}',
    '.v234-be-cell{border-radius:12px;padding:9px 10px;background:var(--v5-soft,#f6f9fd);border:1px solid var(--v5-line,rgba(15,23,42,.08))}',
    'html[data-theme="dark"] .v234-be-cell{background:#16233a;border-color:rgba(148,163,184,.16)}',
    '.v234-be-cell span{display:block;font-size:.58rem;font-weight:800;color:var(--v5-sub,#54657c);letter-spacing:-.02em}',
    '.v234-be-cell b{display:block;margin-top:2px;font-size:.94rem;font-weight:900;letter-spacing:-.05em;color:var(--v5-ink,#0f172a);font-variant-numeric:tabular-nums}',
    'html[data-bighand="1"] .v234-be-cell b{font-size:.86rem}',
    '.v234-be-cell b.up{color:#b45309}',
    '.v234-be-cell b.dn{color:#1f9d55}',
    'html[data-theme="dark"] .v234-be-cell b.up{color:#fcd34d}',
    'html[data-theme="dark"] .v234-be-cell b.dn{color:#57d68a}',
    '.v234-be-tbl{display:none;margin-top:9px}',
    'html[data-bighand="1"] .v234-be-tbl{display:block}',
    'html[data-bighand="1"] .v234-be-plot,html[data-bighand="1"] .v234-be-x{display:none}',
    '.v234-be-tbl table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}',
    '.v234-be-tbl th,.v234-be-tbl td{padding:7px 4px;font-size:.66rem;text-align:right;border-top:1px solid var(--v5-line,rgba(15,23,42,.1))}',
    '.v234-be-tbl th{font-size:.56rem;color:var(--v5-sub,#54657c);font-weight:800;border-top:0}',
    '.v234-be-tbl td:first-child,.v234-be-tbl th:first-child{text-align:left;font-weight:900;color:var(--v5-ink,#0f172a)}',
    '.v234-be-foot{margin-top:9px;padding:9px 11px;border-radius:11px;background:rgba(239,68,68,.06);border:1px solid rgba(239,68,68,.14);font-size:.68rem;font-weight:900;color:#b91c1c;letter-spacing:-.03em;line-height:1.45;word-break:keep-all}',
    'html[data-theme="dark"] .v234-be-foot{background:rgba(239,68,68,.12);color:#ffb4a8;border-color:rgba(239,68,68,.3)}',
    '.v234-assume{margin:8px 0 0;padding:0;list-style:none;font-size:11px;font-weight:700;color:#94a3b8;line-height:1.6}',
    '.v234-assume li{display:flex;gap:5px}',
    '.v234-assume b{font-weight:900;color:#7c8797;flex:0 0 auto}',
    'html[data-theme="dark"] .v234-assume,html[data-theme="dark"] .v234-assume b{color:#8ea1b8}',

    /* ── ④ 사업수지 100원 ── */
    '.v234-bud{margin-top:4px}',
    '.v234-bud-h{display:flex;align-items:baseline;gap:6px;margin:11px 0 5px}',
    '.v234-bud-h b{font-size:.72rem;font-weight:900;color:var(--v5-ink,#0f172a);letter-spacing:-.03em}',
    '.v234-bud-h span{margin-left:auto;font-size:.58rem;font-weight:800;color:var(--v5-sub,#54657c);font-variant-numeric:tabular-nums}',
    '.v234-stackbar{display:flex;height:28px;border-radius:8px;overflow:hidden;background:rgba(15,23,42,.06);font-variant-numeric:tabular-nums}',
    '.v234-stackbar>i{display:flex;align-items:center;justify-content:center;font-style:normal;font-size:.56rem;font-weight:900;color:#fff;letter-spacing:-.03em;white-space:nowrap;overflow:hidden}',
    '.v234-stackbar>i.pat{color:#5b6b80;background-image:repeating-linear-gradient(45deg,rgba(120,140,165,.5) 0 3px,rgba(200,212,226,.5) 3px 6px);background-color:#e7edf5}',
    'html[data-theme="dark"] .v234-stackbar>i.pat{color:#c3d0de;background-color:#2a3747;background-image:repeating-linear-gradient(45deg,rgba(148,163,184,.45) 0 3px,rgba(43,55,70,.6) 3px 6px)}',
    '.v234-legend{display:flex;flex-wrap:wrap;gap:4px 10px;margin-top:7px;font-size:.6rem;font-weight:800;color:var(--v5-sub,#54657c)}',
    '.v234-legend span{display:inline-flex;align-items:center;gap:4px;white-space:nowrap}',
    '.v234-legend i{width:8px;height:8px;border-radius:2px;flex:0 0 auto}',
    '.v234-legend i.pat{background:repeating-linear-gradient(45deg,rgba(120,140,165,.75) 0 2px,#e7edf5 2px 4px);border:1px solid rgba(120,140,165,.4)}',
    '.v234-bud-rate{display:flex;align-items:center;gap:6px;margin-top:9px;padding:7px 10px;border-radius:9px;background:var(--v5-soft,#f6f9fd);font-size:.6rem;font-weight:800;color:var(--v5-sub,#54657c)}',
    'html[data-theme="dark"] .v234-bud-rate{background:#16233a}',
    '.v234-bud-rate b{color:var(--v5-ink,#0f172a);font-weight:900}',
    '.v234-formula{margin-top:11px;border-radius:13px;border:1px dashed var(--v5-line,rgba(15,23,42,.2));padding:10px 11px}',
    '.v234-formula .fm-t{font-size:.58rem;font-weight:900;color:var(--v5-sub,#54657c);letter-spacing:-.02em}',
    '.v234-formula .fm-e{margin-top:5px;font-size:.66rem;font-weight:900;color:var(--v5-ink,#0f172a);letter-spacing:-.03em;line-height:1.5;font-variant-numeric:tabular-nums;word-break:keep-all}',
    '.v234-formula .fm-e em{font-style:normal;color:var(--v5-brand,#1688F0)}',
    '.v234-formula .fm-r{margin-top:6px;font-size:.86rem;font-weight:900;color:var(--v5-brand,#1688F0);letter-spacing:-.04em;font-variant-numeric:tabular-nums}',

    /* ── 설정 행 · 토스트 ── */
    '.v234-toast{position:fixed;left:50%;bottom:88px;transform:translate(-50%,14px);z-index:9999;max-width:86vw;padding:10px 16px;border-radius:12px;background:rgba(17,24,39,.94);color:#fff;font-size:.72rem;font-weight:800;letter-spacing:-.03em;line-height:1.4;text-align:center;opacity:0;pointer-events:none;transition:opacity .22s ease,transform .22s ease;box-shadow:0 10px 26px -12px rgba(0,0,0,.6)}',
    '.v234-toast.is-on{opacity:1;transform:translate(-50%,0)}',
    '.v234-vault-hint{animation:v234pulse 1.1s ease-in-out 3}',
    '@keyframes v234pulse{0%,100%{box-shadow:0 0 0 0 rgba(22,136,240,0)}50%{box-shadow:0 0 0 4px rgba(22,136,240,.4)}}'
  ];

  function injectCss() {
    if ($('sg5v234Css')) return;
    var st = document.createElement('style');
    st.id = 'sg5v234Css';
    st.textContent = CSS.join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑩ 값이 바뀌는 순간의 피드백 — 자리수 롤링 · 하이라이트
     ═══════════════════════════════════════════════════════════════════════ */
  var ROLL_MS = 300;
  /* 숫자 한 자리 폭 — el 안을 건드리면 MutationObserver 가 오작동하므로 옆에 붙여 잰다 */
  function digitWidth(el) {
    if (el.__nrw) return el.__nrw;
    var host = el.parentNode || el;
    var p = document.createElement('span');
    p.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre;font-variant-numeric:tabular-nums';
    var cs = null;
    try { cs = window.getComputedStyle(el); } catch (e) {}
    if (cs) { p.style.font = cs.font; p.style.fontSize = cs.fontSize; p.style.fontWeight = cs.fontWeight; p.style.fontFamily = cs.fontFamily; p.style.letterSpacing = cs.letterSpacing; }
    p.textContent = '0';
    host.appendChild(p);
    var w = p.getBoundingClientRect().width || 8;
    p.remove();
    el.__nrw = w;
    return w;
  }
  function flashEl(el) {
    if (!el) return;
    el.classList.remove('nr-flash');
    void el.offsetWidth;
    el.classList.add('nr-flash');
    clearTimeout(el.__nrtm2);
    el.__nrtm2 = setTimeout(function () { el.classList.remove('nr-flash'); }, 260);
  }
  /* 값을 새 값으로 바꾸되, 바뀐 숫자 자리만 위/아래로 굴린다.
     한 번에 3자리 이상 바뀌면 가장 큰 단위(왼쪽) 2자리만 굴린다(성능·어지럼 방지). */
  function rollTo(el, text, opts) {
    if (!el) return;
    text = String(text);
    var prev = el.__nrText;
    el.__nrText = text;
    if (prev == null || prev === text) { el.textContent = text; return; }
    if (motionReduce()) { el.textContent = text; flashEl(el); return; }
    var a = prev.split(''), b = text.split('');
    if (a.length !== b.length) { el.textContent = text; flashEl(el); return; }
    var changed = [];
    for (var i = 0; i < b.length; i++) {
      if (a[i] !== b[i] && /\d/.test(a[i]) && /\d/.test(b[i])) changed.push(i);
    }
    if (!changed.length) { el.textContent = text; flashEl(el); return; }
    var dirDown = false;
    var na = Number(String(prev).replace(/[^0-9]/g, '')), nb = Number(String(text).replace(/[^0-9]/g, ''));
    if (!isNaN(na) && !isNaN(nb) && String(prev).replace(/[^0-9]/g, '').length === String(text).replace(/[^0-9]/g, '').length) dirDown = nb < na;
    var rollIdx = changed.length >= 3 ? changed.slice(0, 2) : changed;
    var w = digitWidth(el);
    var out = '', contam = '';
    for (var j = 0; j < b.length; j++) {
      if (rollIdx.indexOf(j) >= 0) {
        out += '<span class="nr" style="width:' + w + 'px"><span class="nr-o">' + esc(a[j]) + '</span><span class="nr-n">' + esc(b[j]) + '</span></span>';
        contam += a[j] + b[j];
      } else {
        out += esc(b[j]);
        contam += b[j];
      }
    }
    el.__nrBusy = 1;
    el.__nrContam = contam;
    el.innerHTML = out;
    var rolls = $$('.nr', el);
    void el.offsetWidth;
    rolls.forEach(function (r) { if (dirDown) r.classList.add('is-down'); r.classList.add('is-run'); });
    clearTimeout(el.__nrtm);
    el.__nrtm = setTimeout(function () {
      el.__nrBusy = 0;
      el.__nrContam = '';
      el.textContent = text;
      flashEl(el);
    }, ROLL_MS);
  }
  window.sg5NumRoll = rollTo;

  /* #rvMyPay 는 화면에 들어올 때 사이트가 직접 카운트업하므로 여기서 굴리지 않는다(겹치면 0으로 보임) */
  var NR_IDS = ['basePay', 'optPay', 'diffValue', 'gaugePayText', 'gaugeRightText', 'gaugeTotalText'];
  function watchNumRoll() {
    NR_IDS.forEach(function (id) {
      var el = $(id);
      if (!el || el.__nrObs) return;
      el.__nrObs = 1;
      if (el.__nrText == null) el.__nrText = el.textContent;
      try {
        var mo = new MutationObserver(function () {
          var t = el.textContent;
          /* 굴리는 중에 우리가 그린 글자는 건너뛴다(옛 글자+새 글자가 붙어 보인다) */
          if (el.__nrBusy && t === el.__nrContam) return;
          if (el.__nrBusy) { clearTimeout(el.__nrtm); el.__nrBusy = 0; el.__nrContam = ''; }
          if (t !== el.__nrText) rollTo(el, t);
        });
        mo.observe(el, { childList: true, characterData: true, subtree: true });
      } catch (e) {}
    });
  }
  /* 슬라이더 10% 눈금 햅틱 — 화면 어디에 있는 슬라이더든 */
  var tickEl = null, tickPct = -1;
  function bindSliderHaptic() {
    if (document.__sg5v234Hap) return;
    document.__sg5v234Hap = 1;
    document.addEventListener('input', function (e) {
      var el = e.target;
      if (!el || el.type !== 'range') return;
      var mn = Number(el.min || 0), mx = Number(el.max || 100), v = Number(el.value);
      var p = (mx - mn) ? (v - mn) / (mx - mn) : 0;
      var atEnd = (v <= mn + 1e-9) || (v >= mx - 1e-9);
      if (tickEl !== el) { tickEl = el; tickPct = Math.round(p * 10); }
      if (atEnd) { buzz(12); tickPct = Math.round(p * 10); return; }
      var t = Math.round(p * 10);
      if (t !== tickPct) { tickPct = t; buzz(6); }
    }, true);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑧ 스마트 스택 위젯 — #sg5SmartStack
     ═══════════════════════════════════════════════════════════════════════ */
  var STK = { i: 0, timer: 0, resume: 0, bound: false, obs: null };
  var MY_KEY = 'sg5_my_home_v1';
  var PAY_KEY = 'sg5_pay_ledger_v1';
  var TYPES = [
    { k: '59', price: 450000000, py: 25 },
    { k: '84', price: 627780000, py: 34 },
    { k: '99', price: 740000000, py: 40 },
    { k: '116', price: 860000000, py: 47 },
    { k: '127', price: 940000000, py: 51 },
    { k: '95T', price: 780000000, py: 38 },
    { k: '103T', price: 840000000, py: 42 }
  ];
  function typeOf(price) {
    for (var i = 0; i < TYPES.length; i++) if (String(TYPES[i].price) === String(price)) return TYPES[i];
    return TYPES[1];
  }
  function myBox() {
    try {
      var d = JSON.parse(LSget(MY_KEY, 'null'));
      if (d && typeof d.right === 'number' && d.right > 0 && d.price) return { right: d.right, type: typeOf(d.price), real: true };
    } catch (e) {}
    return { right: 200000000, type: TYPES[1], real: false };
  }
  function paidSum() {
    try {
      var a = JSON.parse(LSget(PAY_KEY, '[]'));
      if (!Array.isArray(a)) return 0;
      var s = 0;
      a.forEach(function (x) { s += Number(x && x.amount) || 0; });
      return s;
    } catch (e) { return 0; }
  }
  function stkData() {
    var now = new Date();
    var d = { dateLbl: now.getMonth() + 1 + '월 ' + now.getDate() + '일', news: '', newsN: 0, gosi: '', deal: '', dealN: '', dealAvg: '', money: null, dday: 0 };

    /* 오늘의 신문 — #newsPaperRoot 에 그려진 첫 기사 */
    try {
      var items = $$('#newsPaperRoot .np-item');
      d.newsN = items.length;
      if (items.length) {
        var hl = items[0].querySelector('.np-hl');
        d.news = (hl ? hl.textContent : '').replace(/\s+/g, ' ').trim();
      }
      if (!d.newsN) {
        var note = $('newsRefreshNote');
        var mm = note ? (note.textContent || '').match(/(\d+)\s*건/) : null;
        if (mm) d.newsN = Number(mm[1]);
      }
    } catch (e) {}

    /* 공지 — 홈 공지 목록 첫 줄 (v310 — 보이는 공지 카드를 지우고 값은 #sg5NoticeData 에 남겼다) */
    try {
      var row = document.querySelector('#sg5NoticeData .an-row-b b') || document.querySelector('#anNotice .an-row-b b');
      if (row) d.gosi = (row.textContent || '').replace(/\s+/g, ' ').trim();
    } catch (e) {}

    /* 실거래 — 오늘의 실거래 요약 칩 */
    try {
      var c = $('dlMonthCount'), a = $('dlMonthAvg');
      if (c) d.dealN = (c.textContent || '').trim();
      if (a) d.dealAvg = (a.textContent || '').trim();
    } catch (e) {}

    /* 내 돈 — MY BOX + 납부 영수증 대장 */
    try {
      var mb = myBox();
      var pay = Math.max(0, mb.type.price - mb.right);
      var refund = Math.max(0, mb.right - mb.type.price);
      var paid = paidSum();
      var base = refund > 0 ? refund : pay;
      d.money = {
        pay: base, refund: refund > 0, right: mb.right, type: mb.type.k, real: mb.real,
        paid: paid, rate: base > 0 ? clamp(paid / base * 100, 0, 100) : 0
      };
    } catch (e) {}

    d.dday = ddayOf(2026, 12, 31);
    return d;
  }

  /* v312 — 사용자 요청(#16205)으로 스마트 스택의 `오늘 3줄`(신문·공고·실거래) 카드를
     지웠습니다. 남은 두 장(내 돈 · 일정)만 넘어가도록 STK_N 을 씁니다. */
  var STK_N = 2;
  function stkCardNews(s) {
    var nline = s.newsN ? '오늘의 신문 ' + s.newsN + '건' : '오늘의 신문';
    return ''
      + '<article class="v234-scard" data-go="news" data-i="0" role="group" aria-roledescription="카드" aria-label="1/3 오늘 3줄">'
      + '<div class="v234-sh">' + ico('i-news', 13) + '<b>오늘 3줄</b><em>' + esc(s.dateLbl) + '</em></div>'
      + '<button type="button" class="v234-go" data-go="news" aria-label="오늘의 신문으로 이동">›</button>'
      + '<div class="v234-sb">'
      + '  <div class="v234-srow"><i>신문</i><b>' + esc(nline) + '</b><span>' + esc(s.news || '아침 지면을 불러오는 중입니다') + '</span></div>'
      + '  <div class="v234-srow"><i>공고</i><span>' + esc(s.gosi || '새 공지가 없습니다') + '</span></div>'
      + '  <div class="v234-srow"><i>실거래</i><span>' + esc(s.dealN ? ('금정구 매매 ' + s.dealN + '건 · 평균 ' + s.dealAvg) : '실거래를 불러오는 중입니다') + '</span></div>'
      + '</div></article>';
  }
  function stkCardMoney(s) {
    var m = s.money;
    if (!m || !m.real) {
      return ''
        + '<article class="v234-scard" data-go="rvMy" data-i="0" role="group" aria-roledescription="카드" aria-label="1/2 내 돈">'
        + '<div class="v234-sh">' + ico('i-calc', 13) + '<b>내 돈</b><em>MY BOX</em></div>'
        + '<button type="button" class="v234-go" data-go="rvMy" aria-label="MY BOX 설정으로 이동">›</button>'
        + '<div class="v234-sb">'
        + '  <div class="v234-sbig" style="font-size:.94rem;line-height:1.35">권리가액·평형을 넣으면<br>내 예상 분담금이 여기 나옵니다</div>'
        + '  <div class="v234-ssub" style="margin-top:5px;white-space:normal">30초면 됩니다 · 이 기기에만 저장</div>'
        + '</div></article>';
    }
    var head = m.refund ? '내 예상 환급금' : '내 예상 분담금';
    return ''
      + '<article class="v234-scard" data-go="calc" data-i="0" role="group" aria-roledescription="카드" aria-label="1/2 내 돈">'
      + '<div class="v234-sh">' + ico('i-calc', 13) + '<b>내 돈</b><em>' + esc(m.type) + '타입</em></div>'
      + '<button type="button" class="v234-go" data-go="calc" aria-label="분담금 계산기로 이동">›</button>'
      + '<div class="v234-sb">'
      + '  <div class="v234-ssub">' + head + '</div>'
      + '  <div class="v234-sbig">약 ' + eok(m.pay) + ' 원</div>'
      + '  <div class="v234-ssub">권리가액 ' + eok(m.right) + ' · 낸 돈 ' + (m.paid ? eok(m.paid) + ' 원' : '기록 없음') + '</div>'
      + '  <div class="v234-sbar"><i style="width:' + (m.paid ? Math.max(3, m.rate) : 0) + '%"></i></div>'
      + '  <div class="v234-ssub" style="margin-top:3px">납부율 ' + (m.paid ? Math.round(m.rate) + '%' : '0%') + '</div>'
      + '</div></article>';
  }
  function stkCardSched(s) {
    var dd = s.dday;
    var dtxt = dd > 0 ? 'D-' + dd : (dd === 0 ? 'D-DAY' : 'D+' + Math.abs(dd));
    return ''
      + '<article class="v234-scard" data-go="scheduleCal" data-i="1" role="group" aria-roledescription="카드" aria-label="2/2 일정">'
      + '<div class="v234-sh">' + ico('i-calendar', 13) + '<b>일정</b><em>' + (dd >= 0 ? '남은 날' : '지난 날') + '</em></div>'
      + '<button type="button" class="v234-go" data-go="scheduleCal" aria-label="분양 캘린더로 이동">›</button>'
      + '<div class="v234-sb">'
      + '  <div class="v234-sbig">' + dtxt + '</div>'
      + '  <div class="v234-ssub">다음 확인일 2026.12.31 · 시공사 공사비 회신</div>'
      + '  <div class="v234-ssub" style="opacity:.8">관리처분인가 예상 2027년 10월경</div>'
      + '</div></article>';
  }
  function paintStack(keepIdx) {
    var tr = $('v234Track'), dots = $('v234Dots');
    if (!tr) return;
    var s = stkData();
    var idx = keepIdx == null ? STK.i : keepIdx;
    /* v312 · 오늘 3줄 카드 제거 — 내 돈 · 일정 두 장만 그립니다 */
    if (idx >= STK_N) idx = STK.i = 0;
    tr.innerHTML = stkCardMoney(s) + stkCardSched(s);
    if (dots) {
      dots.innerHTML = Array.apply(null, { length: STK_N }).map(function (_, i) {
        return '<button type="button" class="v234-dot' + (i === idx ? ' is-on' : '') + '" role="tab" data-dot="' + i + '" aria-selected="' + (i === idx) + '" aria-label="' + (i + 1) + '번째 카드' + (i === idx ? ' (보고 있음)' : '') + '"></button>';
      }).join('');
    }
    applyStack();
  }
  function applyStack() {
    var tr = $('v234Track'), stk = $('v234Stk');
    if (!tr || !stk) return;
    var card = tr.querySelector('.v234-scard');
    var h = (card && card.offsetHeight) ? card.offsetHeight : 132;
    var gap = 8;
    /* 카드 1장 + 8px 간격 + 다음 장 8px 만 보이게 */
    stk.style.height = (h + gap + 8) + 'px';
    tr.style.transform = 'translate3d(0,' + (-(STK.i * (h + gap))) + 'px,0)';
    var cards = $$('.v234-scard', tr);
    cards.forEach(function (c, i) {
      c.setAttribute('aria-hidden', i === STK.i ? 'false' : 'true');
      c.style.opacity = i === STK.i ? '1' : '1';
      c.tabIndex = i === STK.i ? 0 : -1;
    });
    $$('.v234-dot', $('v234Dots') || document).forEach(function (d, i) {
      d.classList.toggle('is-on', i === STK.i);
      d.setAttribute('aria-selected', i === STK.i ? 'true' : 'false');
    });
    var sec = $('sg5SmartStack');
    if (sec) sec.setAttribute('data-now', String(STK.i + 1));
  }
  function goStack(i, user) {
    STK.i = ((i % STK_N) + STK_N) % STK_N;
    applyStack();
    if (user) { buzz(6); pauseAuto(); scheduleResume(10000); }
  }
  function stopAuto() { if (STK.timer) { clearInterval(STK.timer); STK.timer = 0; } }
  function startAuto() {
    stopAuto();
    if (!autoOn() || motionReduce()) return;
    var sec = $('sg5SmartStack');
    if (sec && sec.getAttribute('data-off') === '1') return;
    STK.timer = setInterval(function () {
      if (document.hidden) return;
      var s = $('sg5SmartStack');
      if (s && s.getAttribute('data-off') === '1') return;
      goStack(STK.i + 1, false);
    }, 8000);
  }
  function pauseAuto() { stopAuto(); }
  function scheduleResume(ms) {
    clearTimeout(STK.resume);
    STK.resume = setTimeout(function () { startAuto(); }, ms);
  }
  function bindStack() {
    var sec = $('sg5SmartStack');
    if (!sec || STK.bound) return;
    STK.bound = true;

    sec.addEventListener('click', function (e) {
      var dot = e.target.closest('[data-dot]');
      if (dot) { goStack(Number(dot.getAttribute('data-dot')), true); return; }
      var go = e.target.closest('[data-go]');
      if (!go) return;
      var id = go.getAttribute('data-go');
      pauseAuto();
      if (typeof window.sg5JumpTo === 'function') window.sg5JumpTo(id);
      else { var el = $(id); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });

    /* 세로 스와이프 — 페이지 스크롤을 막지 않도록 '짧은 튕김'만 카드 넘김으로 받는다 */
    var t0 = null;
    sec.addEventListener('touchstart', function (e) {
      if (!e.touches || !e.touches.length) return;
      t0 = { y: e.touches[0].clientY, x: e.touches[0].clientX, t: Date.now() };
      pauseAuto();
    }, { passive: true });
    sec.addEventListener('touchend', function (e) {
      if (!t0 || !e.changedTouches || !e.changedTouches.length) { scheduleResume(10000); return; }
      var c = e.changedTouches[0];
      var dy = c.clientY - t0.y, dx = c.clientX - t0.x, dt = Date.now() - t0.t;
      t0 = null;
      if (dt < 700 && Math.abs(dy) > 34 && Math.abs(dx) < 34) {
        goStack(STK.i + (dy < 0 ? 1 : -1), true);
      }
      scheduleResume(10000);
    }, { passive: true });
    sec.addEventListener('touchcancel', function () { t0 = null; scheduleResume(10000); }, { passive: true });

    var stk = $('v234Stk');
    if (stk) {
      stk.tabIndex = 0;
      stk.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); goStack(STK.i + 1, true); }
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); goStack(STK.i - 1, true); }
      });
    }

    /* 화면에 보일 때만 자동 넘김 · 안 보이면 멈춘다 */
    if ('IntersectionObserver' in window) {
      try {
        STK.obs = new IntersectionObserver(function (es) {
          es.forEach(function (en) {
            sec.setAttribute('data-off', en.isIntersecting ? '0' : '1');
            if (en.isIntersecting) { startAuto(); } else { stopAuto(); }
          });
        }, { threshold: 0.25 });
        STK.obs.observe(sec);
      } catch (e) {}
    } else {
      startAuto();
    }

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) { paintStack(STK.i); startAuto(); }
    });

    /* MY BOX 를 바꾸면 2번째 카드가 따라온다 */
    var pay = $('rvMyPay');
    if (pay && 'MutationObserver' in window) {
      try {
        new MutationObserver(function () { paintStack(STK.i); }).observe(pay, { childList: true, characterData: true, subtree: true });
      } catch (e) {}
    }
    window.addEventListener('storage', function (e) {
      if (e && (e.key === MY_KEY || e.key === PAY_KEY)) paintStack(STK.i);
    });
  }
  function buildStack() {
    var pane = $('pane-home');
    if (!pane) return;
    var sec = $('sg5SmartStack');
    if (!sec) {
      sec = document.createElement('section');
      sec.className = 'section v234-stack-sec v185';
      sec.id = 'sg5SmartStack';
      sec.setAttribute('data-group', 'home');
      sec.setAttribute('data-sg5-numskip', '1');
      sec.setAttribute('aria-label', '스마트 스택 — 내 돈 · 일정. 세로로 넘겨 보세요.');
      sec.style.scrollMarginTop = '84px';
      sec.innerHTML = '<div class="v234-stk" id="v234Stk" aria-roledescription="넘기는 카드"><div class="v234-track" id="v234Track"></div></div>'
        + '<div class="v234-dots" id="v234Dots" role="tablist" aria-label="카드 선택"></div>';
      paintStack(0);
      placeStack(sec);
    } else {
      placeStack(sec);
      paintStack(STK.i);
    }
    bindStack();
    /* 첫 화면에 보이므로 자동 넘김 시작 */
    startAuto();
  }
  function placeStack(sec) {
    var pane = $('pane-home');
    if (!pane) return;
    var anchor = $('rvMy') || pane.firstChild;
    if (anchor && anchor.parentNode === pane) {
      if (sec.parentNode !== pane || sec.nextElementSibling !== anchor) pane.insertBefore(sec, anchor);
    } else if (sec.parentNode !== pane) {
      pane.insertBefore(sec, pane.firstChild);
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ① 통지서 검산 카드 — #sg5NoticeVerifyCard
     ═══════════════════════════════════════════════════════════════════════ */
  var NV_KEY = 'sg5_notice_verify_v1';
  var NV_DAY = '2026-12-31';
  function nvState() {
    var d = {};
    try { d = JSON.parse(LSget(NV_KEY, '{}')) || {}; } catch (e) { d = {}; }
    return {
      asset: d.asset || '', ratio: d.ratio || '', right: d.right || '', price: d.price || '',
      pay: d.pay || '', mode: d.mode === 'refund' ? 'refund' : 'pay', day: d.day || NV_DAY
    };
  }
  function nvSave(st) { LSset(NV_KEY, JSON.stringify(st)); }
  function numVal(s) { var n = Number(String(s == null ? '' : s).replace(/[^0-9]/g, '')); return isNaN(n) ? 0 : n; }
  function ratioVal(s) { var n = parseFloat(String(s == null ? '' : s).replace(/[^0-9.]/g, '')); return isNaN(n) ? 0 : n; }
  function fmtMoneyInput(raw) {
    var d = String(raw || '').replace(/[^0-9]/g, '');
    if (!d) return '';
    return Number(d).toLocaleString('ko-KR');
  }
  function nvNum(st, key) { return numVal(st[key]); }

  function nvCheck(st) {
    var asset = nvNum(st, 'asset'), ratio = ratioVal(st.ratio), right = nvNum(st, 'right');
    var price = nvNum(st, 'price'), pay = nvNum(st, 'pay');
    var tol = 10000;  /* 1만 원 — 통지서는 만 원 단위로 반올림된다 */
    var rows = [];

    /* 검산 1 — 권리가액 ≟ 종전자산 감정가 × 비례율 */
    if (asset > 0 && ratio > 0 && right > 0) {
      var exp1 = Math.round(asset * ratio / 100);
      rows.push({
        k: 1, ok: Math.abs(right - exp1) <= tol,
        t: '권리가액 = 종전자산 감정가 × 비례율',
        f: eok(asset) + ' × ' + (Math.round(ratio * 100) / 100) + '% = ' + eok(exp1) + ' 원',
        diff: right - exp1, done: true
      });
    } else rows.push({ k: 1, done: false, t: '권리가액 = 종전자산 감정가 × 비례율', f: '종전자산 감정가 · 비례율 · 통지서 권리가액을 넣어 주세요' });

    /* 검산 2 — 분담금(또는 환급금) ≟ 분양가 − 권리가액 */
    if (price > 0 && right > 0 && pay > 0) {
      var exp2 = st.mode === 'refund' ? (right - price) : (price - right);
      rows.push({
        k: 2, ok: Math.abs(pay - exp2) <= tol,
        t: (st.mode === 'refund' ? '환급금 = 권리가액 − 분양가' : '분담금 = 분양가 − 권리가액'),
        f: (st.mode === 'refund' ? eok(right) + ' − ' + eok(price) : eok(price) + ' − ' + eok(right)) + ' = ' + eok(Math.abs(exp2)) + ' 원',
        diff: pay - exp2, done: true
      });
    } else rows.push({ k: 2, done: false, t: (st.mode === 'refund' ? '환급금 = 권리가액 − 분양가' : '분담금 = 분양가 − 권리가액'), f: '내 평형 분양가 · ' + (st.mode === 'refund' ? '권리가액 · 환급금' : '권리가액 · 분담금') + '을 넣어 주세요' });

    /* 검산 3 — 합계(권리가액 ± 분담금) ≟ 분양가 + 기준일 */
    if (price > 0 && right > 0 && pay > 0) {
      var sum = st.mode === 'refund' ? (right - pay) : (right + pay);
      rows.push({
        k: 3, ok: Math.abs(sum - price) <= tol,
        t: '합계 = 권리가액 ' + (st.mode === 'refund' ? '−' : '+') + ' ' + (st.mode === 'refund' ? '환급금' : '분담금'),
        f: eok(right) + (st.mode === 'refund' ? ' − ' : ' + ') + eok(pay) + ' = ' + eok(sum) + ' 원 · 분양가 ' + eok(price) + ' 원 · 기준일 ' + (st.day || NV_DAY).replace(/-/g, '.'),
        diff: sum - price, done: true
      });
    } else rows.push({ k: 3, done: false, t: '합계 = 권리가액 ' + (st.mode === 'refund' ? '− 환급금' : '+ 분담금'), f: '숫자를 모두 넣으면 합계와 기준일을 함께 확인합니다' });

    var done = rows.filter(function (r) { return r.done; });
    var okN = done.filter(function (r) { return r.ok; }).length;
    return { rows: rows, done: done.length, ok: okN, allOk: done.length === 3 && okN === 3 };
  }
  function nvRowHtml(r) {
    if (!r.done) {
      return '<div class="v234-vrow" data-row="' + r.k + '">'
        + '<span class="v234-vic hold" aria-hidden="true">·</span>'
        + '<div class="v234-vb"><div class="v234-vt">' + esc(r.t) + '</div>'
        + '<div class="v234-vf">' + esc(r.f) + '</div>'
        + '<div class="v234-vd" style="font-size:.72rem;font-weight:800;color:#94a3b8">입력 대기</div></div></div>';
    }
    var d = Math.round(r.diff);
    var diffTxt = Math.abs(d) <= 10000 ? '일치' : manSign(d) + ' 차이';
    return '<div class="v234-vrow" data-row="' + r.k + '">'
      + '<span class="v234-vic ' + (r.ok ? 'ok' : 'warn') + '" aria-hidden="true">' + (r.ok ? '✓' : '!') + '</span>'
      + '<div class="v234-vb"><div class="v234-vt">' + esc(r.t) + '</div>'
      + '<div class="v234-vf">' + esc(r.f) + '</div>'
      + '<div class="v234-vd ' + (r.ok ? 'ok' : 'warn') + '">' + esc(diffTxt) + '</div>'
      + '<div class="v234-vn">' + (r.ok ? '통지서 숫자와 산식이 같습니다' : '통지서에 적힌 값이 산식과 다릅니다 · 조합에 확인하세요') + '</div></div></div>';
  }
  function nvQuestionText(st, res) {
    var asset = nvNum(st, 'asset'), ratio = ratioVal(st.ratio), right = nvNum(st, 'right'), price = nvNum(st, 'price'), pay = nvNum(st, 'pay');
    var lines = [];
    var bad = res.rows.filter(function (r) { return r.done && !r.ok; });
    if (!bad.length) {
      return '안녕하세요. 서금사5구역 관리처분 통지서 숫자를 검산해 보니 3건 모두 산식과 일치했습니다. 확인 감사합니다.\n\n'
        + '(종전자산 ' + eok(asset) + ' 원 · 비례율 ' + (Math.round(ratio * 100) / 100) + '% · 권리가액 ' + eok(right) + ' 원 · 분양가 ' + eok(price) + ' 원 · ' + (st.mode === 'refund' ? '환급금 ' : '분담금 ') + eok(pay) + ' 원)';
    }
    lines.push('안녕하세요. 서금사5구역 관리처분 통지서 숫자를 검산해 봤는데 아래 항목을 확인 부탁드립니다.');
    lines.push('');
    bad.forEach(function (r, i) {
      if (r.k === 1) {
        lines.push((i + 1) + ') 권리가액 — 종전자산 감정가 ' + eok(asset) + ' 원 × 비례율 ' + (Math.round(ratio * 100) / 100) + '% = ' + eok(asset * ratio / 100) + ' 원인데, 통지서에는 ' + eok(right) + ' 원으로 적혀 있습니다. 차이 ' + eok(Math.abs(right - asset * ratio / 100)) + ' 원.');
      } else if (r.k === 2) {
        var exp2 = st.mode === 'refund' ? (right - price) : (price - right);
        lines.push((i + 1) + ') ' + (st.mode === 'refund' ? '환급금' : '분담금') + ' — ' + eok(price) + ' 원 ' + (st.mode === 'refund' ? '− ' + eok(right) : '− ' + eok(right)) + ' 원 = ' + eok(Math.abs(exp2)) + ' 원인데, 통지서에는 ' + eok(pay) + ' 원입니다. 차이 ' + eok(Math.abs(pay - exp2)) + ' 원.');
      } else {
        var sum = st.mode === 'refund' ? (right - pay) : (right + pay);
        lines.push((i + 1) + ') 합계·기준일 — 권리가액 ' + (st.mode === 'refund' ? '− 환급금' : '+ 분담금') + ' = ' + eok(sum) + ' 원으로 분양가 ' + eok(price) + ' 원과 맞지 않습니다. 통지서 기준일(' + (st.day || NV_DAY).replace(/-/g, '.') + ')도 함께 확인 부탁드립니다.');
      }
    });
    lines.push('');
    lines.push('(서금사5구역 안내 페이지에서 검산한 값입니다. 검산은 산식 확인이며 확정 판단이 아닙니다. 감정평가·비례율은 관리처분계획(안)과 조합 통지가 기준입니다.)');
    return lines.join('\n');
  }
  function nvHtml() {
    var st = nvState();
    return ''
      + '<div class="v234-card" id="sg5NoticeVerifyCard">'
      + '<h3>' + ico('i-shield-check', 15) + '받은 통지서, 숫자가 맞나요?</h3>'
      + '<p class="v234-sub">관리처분 통지서(또는 분양신청 안내문)에 적힌 숫자를 그대로 넣으면 <b>산식이 맞는지 3줄로 검산</b>합니다. 입력값은 이 기기에만 저장되고 서버로 보내지 않습니다.</p>'

      + '<div class="v234-nvgrid">'
      + '  <label class="v234-f"><span>종전자산 감정가 <em>(원)</em></span><input id="nvAsset" type="text" inputmode="numeric" autocomplete="off" placeholder="200,000,000" value="' + esc(st.asset) + '" aria-label="종전자산 감정가"></label>'
      + '  <label class="v234-f"><span>비례율 <em>(%)</em></span><input id="nvRatio" type="text" inputmode="decimal" autocomplete="off" placeholder="100" value="' + esc(st.ratio) + '" aria-label="비례율 퍼센트"></label>'
      + '  <label class="v234-f"><span>통지서상 권리가액 <em>(원)</em></span><input id="nvRight" type="text" inputmode="numeric" autocomplete="off" placeholder="200,000,000" value="' + esc(st.right) + '" aria-label="통지서상 권리가액"></label>'
      + '  <label class="v234-f"><span>내 평형 분양가 <em>(원)</em></span><input id="nvPrice" type="text" inputmode="numeric" autocomplete="off" placeholder="627,780,000" value="' + esc(st.price) + '" aria-label="내 평형 분양가"></label>'
      + '</div>'
      + '<div class="v234-nvgrid" style="margin-top:8px">'
      + '  <label class="v234-f"><span id="nvPayLbl">통지서상 ' + (st.mode === 'refund' ? '환급금' : '분담금') + ' <em>(원)</em></span><input id="nvPay" type="text" inputmode="numeric" autocomplete="off" placeholder="427,780,000" value="' + esc(st.pay) + '" aria-label="통지서상 분담금 또는 환급금"></label>'
      + '  <label class="v234-f"><span>기준일</span><input id="nvDay" type="date" value="' + esc(st.day) + '" aria-label="통지서 기준일"></label>'
      + '</div>'
      + '<div style="display:flex;align-items:center;gap:8px;margin-top:9px">'
      + '  <span style="font-size:.6rem;font-weight:800;color:var(--v5-sub,#54657c)">통지서에 적힌 것</span>'
      + '  <div class="v234-seg" id="nvModeSeg" role="group" aria-label="분담금 또는 환급금">'
      + '    <button type="button" data-mode="pay" class="' + (st.mode === 'pay' ? 'is-on' : '') + '" aria-pressed="' + (st.mode === 'pay') + '">분담금</button>'
      + '    <button type="button" data-mode="refund" class="' + (st.mode === 'refund' ? 'is-on' : '') + '" aria-pressed="' + (st.mode === 'refund') + '">환급금</button>'
      + '  </div>'
      + '</div>'

      + '<div id="nvResult" style="margin-top:11px" aria-live="polite"></div>'

      + '<div class="v234-vacts">'
      + '  <button type="button" class="v234-btn pri" id="nvCopyBtn">' + ico('i-copy', 14) + '조합에 보낼 문구 복사</button>'
      + '  <button type="button" class="v234-btn kakao" id="nvShareBtn">' + ico('i-kakao', 14) + '3건 중 몇 건 일치 공유</button>'
      + '  <button type="button" class="v234-btn" id="nvVaultBtn">' + ico('i-camera', 14) + '통지서 사진 보관함에 붙이기</button>'
      + '</div>'
      + '<p class="v234-msg" id="nvMsg" role="status" aria-live="polite"></p>'
      + '<div class="v234-fixed">검산은 산식 확인이며 확정 판단이 아닙니다. 감정평가·비례율은 관리처분계획(안)과 조합 통지가 기준입니다.</div>'
      + '</div>';
  }
  function nvFromDom() {
    var g = function (id) { var el = $(id); return el ? el.value : ''; };
    var st = nvState();
    st.asset = fmtMoneyInput(g('nvAsset'));
    st.right = fmtMoneyInput(g('nvRight'));
    st.price = fmtMoneyInput(g('nvPrice'));
    st.pay = fmtMoneyInput(g('nvPay'));
    var r = String(g('nvRatio')).replace(/[^0-9.]/g, '');
    var dot = r.indexOf('.');
    if (dot >= 0) r = r.slice(0, dot + 1) + r.slice(dot + 1).replace(/\./g, '').slice(0, 2);
    st.ratio = r;
    st.day = g('nvDay') || NV_DAY;
    return st;
  }
  function nvPaint(st) {
    var box = $('nvResult');
    if (!box) return;
    st = st || nvFromDom();
    var res = nvCheck(st);
    box.innerHTML = res.rows.map(nvRowHtml).join('')
      + '<div class="v234-sub" style="margin-top:6px"><b>' + res.done + '건 중 ' + res.ok + '건 일치</b>'
      + (res.done < 3 ? ' · ' + (3 - res.done) + '건은 입력 대기' : (res.allOk ? ' · 세 줄 모두 산식과 같습니다' : ' · 차이가 있는 줄을 조합에 물어보세요')) + '</div>';
    return res;
  }
  function nvBind() {
    var card = $('sg5NoticeVerifyCard');
    if (!card || card.__bound) return;
    card.__bound = true;
    var saveTm = 0;
    function collect() {
      var st = nvState();
      st.asset = fmtMoneyInput($('nvAsset') ? $('nvAsset').value : '');
      st.right = fmtMoneyInput($('nvRight') ? $('nvRight').value : '');
      st.price = fmtMoneyInput($('nvPrice') ? $('nvPrice').value : '');
      st.pay = fmtMoneyInput($('nvPay') ? $('nvPay').value : '');
      var r = $('nvRatio') ? $('nvRatio').value : '';
      r = String(r).replace(/[^0-9.]/g, '');
      var dot = r.indexOf('.');
      if (dot >= 0) r = r.slice(0, dot + 1) + r.slice(dot + 1).replace(/\./g, '').slice(0, 2);
      st.ratio = r;
      st.day = $('nvDay') ? $('nvDay').value : NV_DAY;
      return st;
    }
    function applyFormatting() {
      ['nvAsset', 'nvRight', 'nvPrice', 'nvPay'].forEach(function (id) {
        var el = $(id);
        if (!el) return;
        var f = fmtMoneyInput(el.value);
        if (el.value !== f) el.value = f;
      });
      var rt = $('nvRatio');
      if (rt) { var r = String(rt.value).replace(/[^0-9.]/g, ''); if (rt.value !== r) rt.value = r; }
    }
    function onChange() {
      applyFormatting();
      var st = collect();
      nvPaint(st);
      clearTimeout(saveTm);
      saveTm = setTimeout(function () { nvSave(st); }, 400);
    }
    ['nvAsset', 'nvRatio', 'nvRight', 'nvPrice', 'nvPay'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', onChange);
      el.addEventListener('blur', function () { applyFormatting(); nvSave(collect()); });
    });
    var day = $('nvDay');
    if (day) day.addEventListener('change', function () { nvSave(nvFromDom()); nvPaint(); });

    var seg = $('nvModeSeg');
    if (seg) {
      seg.addEventListener('click', function (e) {
        var b = e.target.closest('[data-mode]');
        if (!b) return;
        var mode = b.getAttribute('data-mode');
        $$('[data-mode]', seg).forEach(function (x) {
          x.classList.toggle('is-on', x === b);
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        });
        var lbl = $('nvPayLbl');
        if (lbl) lbl.innerHTML = '통지서상 ' + (mode === 'refund' ? '환급금' : '분담금') + ' <em>(원)</em>';
        var st = nvState(); st.mode = mode;
        st.asset = $('nvAsset').value; st.right = $('nvRight').value; st.price = $('nvPrice').value; st.pay = $('nvPay').value; st.ratio = $('nvRatio').value;
        nvSave(st);
        nvPaint(nvFromDom());
        buzz(6);
      });
    }

    var copyBtn = $('nvCopyBtn');
    if (copyBtn) copyBtn.addEventListener('click', function () {
      var st = nvFromDom();
      var res = nvCheck(st);
      var txt = nvQuestionText(st, res);
      copyText(txt).then(function () {
        var m = $('nvMsg');
        if (m) { m.className = 'v234-msg'; m.textContent = '문구를 복사했습니다. 조합 카톡·문자에 붙여넣으세요.'; }
        toast('조합에 보낼 문구를 복사했습니다');
        buzz(12);
      }, function () {
        var m = $('nvMsg');
        if (m) { m.className = 'v234-msg err'; m.textContent = '복사가 안 됐습니다. 화면의 숫자를 길게 눌러 직접 복사해 주세요.'; }
      });
    });

    var shareBtn = $('nvShareBtn');
    if (shareBtn) shareBtn.addEventListener('click', function () {
      var res = nvCheck(nvFromDom());
      var txt = '서금사5구역 통지서 검산 — ' + res.done + '건 중 ' + res.ok + '건 일치' + (res.done < 3 ? ' (' + (3 - res.done) + '건 입력 대기)' : '') + '\n금액은 넣지 않았습니다.\nhttps://seogeumsa5-guide.vercel.app/#calc';
      if (navigator.share) {
        navigator.share({ title: '서금사5구역 통지서 검산', text: txt }).then(function () {
          var m = $('nvMsg'); if (m) { m.className = 'v234-msg'; m.textContent = '공유 창을 열었습니다. 금액은 담기지 않았습니다.'; }
        }, function () {});
        return;
      }
      copyText(txt).then(function () {
        toast('공유 문구를 복사했습니다 (금액 없음)');
        var m = $('nvMsg'); if (m) { m.className = 'v234-msg'; m.textContent = '공유 문구를 복사했습니다. 카톡에 붙여넣으세요. 금액은 담기지 않았습니다.'; }
      }, function () {
        var m = $('nvMsg'); if (m) { m.className = 'v234-msg err'; m.textContent = '공유가 안 됐습니다. 잠시 뒤 다시 눌러 주세요.'; }
      });
    });

    var vaultBtn = $('nvVaultBtn');
    if (vaultBtn) vaultBtn.addEventListener('click', function () {
      buzz(6);
      if (typeof window.sg5JumpTo === 'function') window.sg5JumpTo('vault');
      setTimeout(function () {
        var add = $('v215VAdd');
        if (add) {
          try { add.scrollIntoView({ block: 'center' }); } catch (e) {}
          add.classList.add('v234-vault-hint');
          setTimeout(function () { add.classList.remove('v234-vault-hint'); }, 3400);
          toast('‘사진 추가’를 누르고 분류에서 ‘분양’을 고르세요');
        } else {
          toast('서류 사진 보관함에서 ‘사진 추가’를 눌러 주세요');
        }
      }, 620);
    });

    nvPaint();
  }
  function buildNotice() {
    var sec = $('sg5NoticeVerify');
    if (!sec) {
      sec = document.createElement('section');
      sec.className = 'section v234 v185';
      sec.id = 'sg5NoticeVerify';
      sec.setAttribute('data-group', 'status');
      sec.setAttribute('data-sg5-numskip', '1');
      sec.setAttribute('aria-labelledby', 'v234NvT');
      sec.style.scrollMarginTop = '84px';
      sec.innerHTML = '<span class="section-kicker">' + ico('i-shield-check', 14) + '받은 서류 스스로 확인</span>'
        + '<h2 id="v234NvT">통지서 검산 — 숫자 세 줄만 보면 됩니다</h2>'
        + '<p class="section-desc">추정 계산기와 다릅니다. <b>이미 받은 통지서에 적힌 숫자끼리</b> 맞는지 확인합니다. 틀린 줄이 있으면 그대로 조합에 물어볼 문구를 만들어 드립니다.</p>'
        + nvHtml();
      var anchor = $('calc') || $('taxDiagnosis');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
      else { var pane = $('pane-biz') || $('pane-home'); if (pane) pane.appendChild(sec); }
    }
    nvBind();
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑤ 손익분기 분양가 · ④ 사업수지 100원 — 공통 가정
     ═══════════════════════════════════════════════════════════════════════ */
  var BZ = {
    HH: 3802,          /* 총 세대수 · 금정구 고시 제2024-113호 */
    MEMBER: 2301,      /* 조합원 */
    RENT: 386,         /* 임대 */
    SALE_HH: 1115,     /* 일반분양 = 3,802 − 2,301 − 386 (가정) */
    PY: 34,            /* 84타입 34평 기준 */
    MEMBER_PRICE: 627780000, /* 84타입 조합원 분양가 (2025.02 분양신청 통지) */
    SHOP: 30000000000, /* 상가·부대시설 수입 (가정) */
    OLD_TOTAL: 897390000000, /* 종전자산 총액 = 2,301 × 3.9억 (감정가 가정) */
    COST: 1310000000000      /* 총사업비 = 공사비 9,700 + 보상 1,700 + 설계감리 700 + 이주비 이자 490 + 일반관리 510 (억) */
  };
  BZ.MEMBER_REV = BZ.MEMBER * BZ.MEMBER_PRICE;          /* 1조 4,445억 */
  function bzSaleRev(P) { return BZ.SALE_HH * BZ.PY * P; }
  function bzTotalRev(P) { return BZ.MEMBER_REV + bzSaleRev(P) + BZ.SHOP; }
  function bzRatio(P) { return (bzTotalRev(P) - BZ.COST) / BZ.OLD_TOTAL * 100; }
  function bzBreakeven() {
    return (BZ.OLD_TOTAL + BZ.COST - BZ.MEMBER_REV - BZ.SHOP) / (BZ.SALE_HH * BZ.PY);
  }
  function won2man(n) { return Math.round(n / 10000); }
  function eokShort(n) { /* 억 단위 반올림 표기 */
    return Math.round(n / 100000000).toLocaleString('ko-KR') + '억';
  }

  var BE_MIN = 15000000, BE_MAX = 26000000, BE_STEP = 250000;
  var BE = { P: 19000000 };

  function beRange(fromP, toP, n) {
    var out = [];
    for (var i = 0; i <= n; i++) out.push(fromP + (toP - fromP) * i / n);
    return out;
  }
  function beAxis() {
    var pts = beRange(BE_MIN, BE_MAX, 44).map(bzRatio);
    var mn = Math.min.apply(null, pts), mx = Math.max.apply(null, pts);
    var yMin = Math.floor((mn - 1) / 10) * 10;
    var yMax = Math.ceil((mx + 1) / 10) * 10;
    return { min: yMin, max: yMax };
  }
  function beChartSvg(P) {
    var ax = beAxis();
    var W = 300, H = 150, pad = 2;
    var x = function (p) { return (p - BE_MIN) / (BE_MAX - BE_MIN) * W; };
    var y = function (r) { return H - (r - ax.min) / (ax.max - ax.min) * (H - pad); };
    var pts = beRange(BE_MIN, BE_MAX, 44);
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + x(p).toFixed(2) + ' ' + y(bzRatio(p)).toFixed(2); }).join(' ');
    var y100 = y(100);
    var grid = '';
    for (var r = ax.min; r <= ax.max; r += 10) {
      grid += '<line x1="0" y1="' + y(r).toFixed(2) + '" x2="' + W + '" y2="' + y(r).toFixed(2) + '" stroke="' + (r === 100 ? '#ef4444' : 'rgba(15,23,42,.09)') + '" stroke-width="1" ' + (r === 100 ? 'stroke-dasharray="4 4"' : '') + ' vector-effect="non-scaling-stroke"/>';
    }
    var cx = x(P), cy = y(bzRatio(P));
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="일반분양 평당가에 따른 비례율 곡선. 지금 가정 ' + Math.round(P / 10000) + '만 원이면 비례율 ' + bzRatio(P).toFixed(1) + '%">'
      + '<rect x="0" y="' + y100.toFixed(2) + '" width="' + W + '" height="' + Math.max(0, H - y100).toFixed(2) + '" fill="rgba(239,68,68,.05)"/>'
      + grid
      + '<path d="' + d + '" fill="none" stroke="#1688F0" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>'
      + '<line x1="' + cx.toFixed(2) + '" y1="0" x2="' + cx.toFixed(2) + '" y2="' + H + '" stroke="rgba(22,136,240,.45)" stroke-width="1" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>'
      + '<circle cx="' + cx.toFixed(2) + '" cy="' + cy.toFixed(2) + '" r="4.6" fill="#fff" stroke="#1688F0" stroke-width="2.4" vector-effect="non-scaling-stroke"/>'
      + '</svg>';
  }
  function beYLabels() {
    var ax = beAxis(), out = '';
    for (var r = ax.min; r <= ax.max; r += 10) {
      var top = (1 - (r - ax.min) / (ax.max - ax.min)) * 148 + 1;
      out += '<i class="' + (r === 100 ? 'is-100' : '') + '" style="top:' + top.toFixed(1) + 'px">' + r + '</i>';
    }
    return out;
  }
  function beXLabels() {
    var ticks = [15000000, 19000000, 23000000, 26000000];
    return ticks.map(function (p) {
      var left = (p - BE_MIN) / (BE_MAX - BE_MIN) * 100;
      return '<i style="left:' + left.toFixed(2) + '%">' + Math.round(p / 10000 / 100) / 1 + '00만</i>';
    }).join('');
  }
  function beMyPay(P) {
    var mb = myBox();
    var r = bzRatio(P) / 100;
    var right = Math.round(mb.right * r);
    var pay = Math.max(0, mb.type.price - right);
    var refund = Math.max(0, right - mb.type.price);
    return { pay: pay, refund: refund, right: right, base: mb, ratio: bzRatio(P) };
  }
  function beTable(P) {
    var rows = [
      { l: '−10%', p: Math.round(P * 0.9 / BE_STEP) * BE_STEP },
      { l: '가정', p: P },
      { l: '+10%', p: Math.round(P * 1.1 / BE_STEP) * BE_STEP }
    ];
    return '<table role="table" aria-label="평당가에 따른 비례율과 내 분담금"><thead><tr><th>평당가</th><th>비례율</th><th>내 분담금</th></tr></thead><tbody>'
      + rows.map(function (r) {
        var m = beMyPay(r.p);
        return '<tr><td>' + r.l + ' ' + n0(r.p / 10000) + '만</td><td>' + bzRatio(r.p).toFixed(1) + '%</td><td>' + eok(m.refund > 0 ? m.refund : m.pay) + '</td></tr>';
      }).join('') + '</tbody></table>';
  }
  function beHtml() {
    var be = Math.round(bzBreakeven() / 100000) * 100000;
    return ''
      + '<div class="v234-card" id="sg5BreakevenChart">'
      + '<h3>' + ico('i-chart', 15) + '손익분기 분양가'
      + '<span class="v234-badge" style="margin-left:auto">가정치 · 확정 아님</span></h3>'
      + '<p class="v234-sub">일반분양 <b>평당가</b>를 움직이면 비례율이 따라 움직입니다. 빨간 점선(<b>100%</b>) 아래로 내려가면 내 권리가액이 줄어 분담금이 늘어납니다.</p>'
      + '<div class="v234-be">'
      + '  <div class="v234-be-sl"><b id="bePriceLbl">평당 1,900만 원</b><span>일반분양 평당가</span></div>'
      + '  <input class="v234-range" id="beRange" type="range" min="' + (BE_MIN / 10000) + '" max="' + (BE_MAX / 10000) + '" step="' + (BE_STEP / 10000) + '" value="1900" aria-label="일반분양 평당가 (만 원)" aria-valuetext="평당 1,900만 원">'
      + '  <div class="v234-be-plot" id="bePlot">'
      + '    <div class="v234-be-y" id="beY">' + beYLabels() + '</div>'
      + '    <div class="v234-be-plotbox" id="beBox">' + beChartSvg(BE.P) + '</div>'
      + '  </div>'
      + '  <div class="v234-be-x" id="beX">' + beXLabels() + '</div>'
      + '  <div class="v234-be-tbl" id="beTbl">' + beTable(BE.P) + '</div>'
      + '  <div class="v234-be-out">'
      + '    <div class="v234-be-cell"><span>이 평당가의 비례율</span><b id="beRatio">—</b></div>'
      + '    <div class="v234-be-cell"><span>내 예상 분담금</span><b id="bePay">—</b></div>'
      + '  </div>'
      + '  <div class="v234-be-foot" id="beFoot">—</div>'
      + '  <ul class="v234-assume">'
      + '    <li><b>일반분양</b> 1,115세대 가정 (3,802 − 조합원 2,301 − 임대 386)</li>'
      + '    <li><b>종전자산</b> 8,974억 (조합원 2,301 × 3.9억 감정가 가정)</li>'
      + '    <li><b>총사업비</b> 1조 3,100억 (공사비 9,700억 + 그 밖 3,400억)</li>'
      + '    <li><b>손익분기</b> 평당 약 ' + n0(be / 10000) + '만 원 (비례율 100%)</li>'
      + '  </ul>'
      + '</div></div>';
  }
  function bePaint() {
    var P = BE.P;
    var lbl = $('bePriceLbl');
    if (lbl) rollTo(lbl, '평당 ' + n0(P / 10000) + '만 원');
    var box = $('beBox');
    if (box) box.innerHTML = beChartSvg(P);
    var yb = $('beY');
    if (yb) yb.innerHTML = beYLabels();
    var rEl = $('beRatio');
    var ratio = bzRatio(P);
    if (rEl) {
      rEl.className = '';
      rollTo(rEl, ratio.toFixed(1) + '%');
    }
    var m = beMyPay(P);
    var pEl = $('bePay');
    if (pEl) {
      pEl.className = '';
      rollTo(pEl, eok(m.refund > 0 ? m.refund : m.pay) + ' 원');
      pEl.className = (m.refund > 0 || ratio >= 100) ? 'dn' : 'up';
    }
    var my0 = beMyPay(19000000);
    var basePay = my0.refund > 0 ? my0.refund : my0.pay;
    var nowPay = m.refund > 0 ? m.refund : m.pay;
    var dPay = Math.round((nowPay - basePay) / 10000);
    var tbl = $('beTbl');
    if (tbl) tbl.innerHTML = beTable(P);
    var foot = $('beFoot');
    if (foot) {
      var p10 = Math.round(P * 0.9 / BE_STEP) * BE_STEP;
      var r10 = bzRatio(p10), dr = r10 - ratio;
      var m10 = beMyPay(p10);
      var pay10 = m10.refund > 0 ? m10.refund : m10.pay;
      var d10 = Math.round((pay10 - nowPay) / 10000);
      foot.innerHTML = '분양가 −10%(' + n0(p10 / 10000) + '만)면 비례율 <b>' + (dr >= 0 ? '+' : '−') + Math.abs(dr).toFixed(1) + '%p</b>, 내 분담금 <b>' + (d10 >= 0 ? '+' : '−') + n0(Math.abs(d10)) + '만</b>'
        + (Math.abs(dPay) >= 1 ? ' · 비례율 100% 기준 대비 ' + (dPay >= 0 ? '+' : '−') + n0(Math.abs(dPay)) + '만' : '');
    }
  }
  function beBind() {
    var card = $('sg5BreakevenChart');
    if (!card || card.__bound) return;
    card.__bound = true;
    var range = $('beRange');
    if (range) {
      range.addEventListener('input', function () {
        BE.P = clamp(Number(range.value) * 10000, BE_MIN, BE_MAX);
        range.setAttribute('aria-valuetext', '평당 ' + n0(BE.P / 10000) + '만 원');
        bePaint();
      });
      range.addEventListener('change', function () { buzz(12); });
    }
    bePaint();
  }

  function budgetHtml() {
    var P = 19000000;
    var rev = { member: BZ.MEMBER_REV, sale: bzSaleRev(P), shop: BZ.SHOP };
    var revT = rev.member + rev.sale + rev.shop;
    var cost = [
      { k: '공사비', v: 970000000000, kind: 'ok', note: '평당 750만 × 34평 × 3,802세대' },
      { k: '보상비', v: 170000000000, kind: 'unk', note: '공개 자료 없음' },
      { k: '설계·감리·용역', v: 70000000000, kind: 'guess', note: '가정' },
      { k: '이주비 이자', v: 49000000000, kind: 'ok', note: '세대당 연 710만 × 2,301 × 3년' },
      { k: '일반관리비', v: 51000000000, kind: 'unk', note: '공개 자료 없음' }
    ];
    var costT = cost.reduce(function (s, c) { return s + c.v; }, 0);
    var unk = cost.filter(function (c) { return c.kind === 'unk'; }).reduce(function (s, c) { return s + c.v; }, 0);
    var guess = cost.filter(function (c) { return c.kind === 'guess'; }).reduce(function (s, c) { return s + c.v; }, 0);
    var known = costT - unk - guess;
    var pct = function (v, t) { return v / t * 100; };

    var revColors = ['#1688F0', '#4DA6FF', '#9CC9F5'];
    var revSeg = [[rev.member, '조합원 분양'], [rev.sale, '일반분양'], [rev.shop, '상가·부대']].map(function (x, i) {
      var w = pct(x[0], revT);
      return '<i style="width:' + w.toFixed(2) + '%;background:' + revColors[i] + '" title="' + esc(x[1]) + ' ' + w.toFixed(1) + '%">' + (w >= 9 ? Math.round(w) + '%' : '') + '</i>';
    }).join('');

    /* 지출 — 확보·계산(진한 파랑) / 가정(회색) / 확인 중(사선) */
    var costColor = { '공사비': '#0F5FBF', '보상비': '#C3CFDD', '설계·감리·용역': '#AEBCCD', '이주비 이자': '#2A7AD6', '일반관리비': '#C3CFDD' };
    var costSeg = cost.map(function (c) {
      var w = pct(c.v, costT);
      var cls = c.kind === 'unk' ? 'pat' : '';
      var bg = c.kind === 'unk' ? '' : 'background:' + (costColor[c.k] || '#AEBCCD');
      return '<i class="' + cls + '" style="width:' + w.toFixed(2) + '%;' + bg + '" title="' + esc(c.k) + ' ' + w.toFixed(1) + '%">' + (w >= 9 ? Math.round(w) + '%' : '') + '</i>';
    }).join('');

    var legend = cost.map(function (c) {
      var cls = c.kind === 'unk' ? 'pat' : '';
      var style = c.kind === 'unk' ? '' : 'background:' + (costColor[c.k] || '#AEBCCD');
      return '<span><i class="' + cls + '" style="' + style + '"></i>' + esc(c.k) + ' '
        + Math.round(pct(c.v, costT)) + '%'
        + (c.kind === 'unk' ? ' · 확인 중' : (c.kind === 'guess' ? ' · 가정' : '')) + '</span>';
    }).join('');

    var ratio = bzRatio(19000000);
    return ''
      + '<div class="v234-card" id="sg5Budget100">'
      + '<h3>' + ico('i-buildings', 15) + '사업수지 구성 — 100원'
      + '<span class="v234-badge" style="margin-left:auto">가정치 · 확정 아님</span></h3>'
      + '<p class="v234-sub">조합 <b>전체</b>의 돈이 어디서 들어와 어디로 나가는지 비율로 봅니다. 비례율이 왜 100% 근처인지가 이 두 줄에서 나옵니다.</p>'
      + '<div class="v234-bud">'
      + '  <div class="v234-bud-h"><b>들어오는 100원</b><span>합계 ' + eokShort(revT) + '</span></div>'
      + '  <div class="v234-stackbar" role="img" aria-label="수입 구성: 조합원 분양 ' + Math.round(pct(rev.member, revT)) + '%, 일반분양 ' + Math.round(pct(rev.sale, revT)) + '%, 상가·부대 ' + Math.round(pct(rev.shop, revT)) + '%">' + revSeg + '</div>'
      + '  <div class="v234-legend"><span><i style="background:#1688F0"></i>조합원 분양 ' + Math.round(pct(rev.member, revT)) + '%</span>'
      + '    <span><i style="background:#4DA6FF"></i>일반분양 ' + Math.round(pct(rev.sale, revT)) + '%</span>'
      + '    <span><i style="background:#9CC9F5"></i>상가·부대 ' + Math.round(pct(rev.shop, revT)) + '%</span></div>'
      + '  <div class="v234-bud-rate">' + ico('i-bulb', 13) + '<span>수입 3종은 모두 <b>가정</b>(84타입 조합원가 · 평당 1,900만)입니다.</span></div>'

      + '  <div class="v234-bud-h"><b>나가는 100원</b><span>합계 ' + eokShort(costT) + '</span></div>'
      + '  <div class="v234-stackbar" role="img" aria-label="지출 구성: ' + cost.map(function (c) { return c.k + ' ' + Math.round(pct(c.v, costT)) + '%'; }).join(', ') + '">' + costSeg + '</div>'
      + '  <div class="v234-legend">' + legend + '</div>'
      + '  <div class="v234-bud-rate">' + ico('i-shield-check', 13) + '<span>확보·계산 <b>' + Math.round(pct(known, costT)) + '%</b> · 가정 ' + Math.round(pct(guess, costT)) + '% · 확인 중 <b>' + Math.round(pct(unk, costT)) + '%</b> (사선 무늬)</span></div>'

      + '  <div class="v234-formula">'
      + '    <div class="fm-t">비례율 = (종후자산 − 총사업비) ÷ 종전자산</div>'
      + '    <div class="fm-e">(' + eokShort(revT) + ' − ' + eokShort(costT) + ') ÷ ' + eokShort(BZ.OLD_TOTAL) + ' <em>× 100</em></div>'
      + '    <div class="fm-r">= ' + ratio.toFixed(1) + '%</div>'
      + '  </div>'
      + '  <ul class="v234-assume" style="margin-top:9px">'
      + '    <li><b>공사비</b> 평당 750만 원(2025.02 통지) × 34평 × 3,802세대 ≈ 9,700억</li>'
      + '    <li><b>보상비·일반관리비</b> 공개 자료에 없어 <b>확인 중</b>으로 두었습니다</li>'
      + '  </ul>'
      + '  <div class="v234-vacts" style="margin-top:9px">'
      + '    <button type="button" class="v234-btn" id="budToBe">평당가 바꿔서 다시 보기</button>'
      + '  </div>'
      + '</div></div>';
  }
  function budgetBind() {
    var btn = $('budToBe');
    if (btn && !btn.__b) {
      btn.__b = 1;
      btn.addEventListener('click', function () {
        if (typeof window.sg5JumpTo === 'function') window.sg5JumpTo('sg5BreakevenChart');
      });
    }
  }

  function buildInfo() {
    var sec = $('sg5V234Info');
    if (!sec) {
      sec = document.createElement('section');
      sec.className = 'section v234 v185';
      sec.id = 'sg5V234Info';
      sec.setAttribute('data-group', 'status');
      sec.setAttribute('data-sg5-numskip', '1');
      sec.setAttribute('aria-labelledby', 'v234InfoT');
      sec.style.scrollMarginTop = '84px';
      sec.innerHTML = '<span class="section-kicker">' + ico('i-chart', 14) + '조합 전체의 돈</span>'
        + '<h2 id="v234InfoT">분양가가 흔들리면 비례율이, 비례율이 흔들리면 내 분담금이</h2>'
        + '<p class="section-desc">내 분담금 그림이 아니라 <b>조합 전체의 수입·지출</b>에서 출발합니다. 숫자는 모두 가정이며 화면에 그렇게 적었습니다.</p>'
        + beHtml() + budgetHtml();
      var anchor = $('sg5V230Info') || $('calc') || $('sg5NoticeVerify');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
      else { var pane = $('pane-biz') || $('pane-home'); if (pane) pane.appendChild(sec); }
    }
    beBind();
    budgetBind();
  }

  /* ═══════════════════════════════════════════════════════════════════════
     설정 — 햅틱 · 자동 넘김 스위치 추가
     ═══════════════════════════════════════════════════════════════════════ */
  function syncFabSwitches() {
    var h = $('v234HapSwitch');
    if (h) { h.classList.toggle('is-on', hapOn()); h.setAttribute('aria-checked', hapOn() ? 'true' : 'false'); }
    var a = $('v234AutoSwitch');
    if (a) { a.classList.toggle('is-on', autoOn()); a.setAttribute('aria-checked', autoOn() ? 'true' : 'false'); }
  }
  function injectFabSettings() {
    var backdrop = $('sg5SettingsBackdrop');
    if (!backdrop || $('v234SetRows')) return;
    var target = null;
    $$('.sg5-set-sec', backdrop).forEach(function (s) {
      var l = s.querySelector('.sg5-set-label');
      if (!target && l && /화면/.test(l.textContent || '')) target = s;
    });
    if (!target) target = backdrop.querySelector('.sg5-set-in');
    if (!target) return;
    var box = document.createElement('div');
    box.id = 'v234SetRows';
    box.innerHTML = ''
      + '<button type="button" class="sg5-set-row" id="v234HapRow"><svg class="sg5-set-ic"><use href="#i-device"></use></svg><span class="sg5-set-row-t">진동(햅틱)<span class="sg5-set-sub">슬라이더 10% 눈금에서 짧게 울립니다</span></span><span class="sg5-switch" id="v234HapSwitch"></span></button>'
      + '<button type="button" class="sg5-set-row" id="v234AutoRow"><svg class="sg5-set-ic"><use href="#i-refresh"></use></svg><span class="sg5-set-row-t">홈 카드 자동 넘김<span class="sg5-set-sub">스마트 스택 3장을 8초마다 넘깁니다</span></span><span class="sg5-switch" id="v234AutoSwitch"></span></button>';
    /* 글자 크기 · 다크모드 행 뒤에 붙인다 */
    var anchorRow = target.querySelector('#sg5SetThemeRow') || null;
    if (anchorRow && anchorRow.parentNode === target) target.insertBefore(box, anchorRow.nextSibling);
    else target.appendChild(box);

    var hapRow = $('v234HapRow');
    if (hapRow) hapRow.addEventListener('click', function () {
      LSset(HAP_KEY, hapOn() ? '0' : '1');
      syncFabSwitches();
      if (hapOn()) buzz(12);
    });
    var autoRow = $('v234AutoRow');
    if (autoRow) autoRow.addEventListener('click', function () {
      LSset(AUTO_KEY, autoOn() ? '0' : '1');
      syncFabSwitches();
      if (autoOn()) startAuto(); else stopAuto();
    });
    syncFabSwitches();
  }
  function hookSettings() {
    if (window.__sg5v234SetHook) return;
    window.__sg5v234SetHook = 1;
    var orig = window.sg5OpenSettings;
    if (typeof orig === 'function') {
      window.sg5OpenSettings = function () {
        try { injectFabSettings(); } catch (e) {}
        return orig.apply(this, arguments);
      };
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     조립 · 부팅
     ═══════════════════════════════════════════════════════════════════════ */
  function safe(name, fn) {
    try { fn(); } catch (e) { if (window.console && console.warn) console.warn('[v234] ' + name, e && e.message); }
  }
  function hole() { injectCss(); }
  function boot() {
    safe('css', injectCss);
    safe('haptic', bindSliderHaptic);
    safe('stack', buildStack);
    safe('notice', buildNotice);
    safe('info', buildInfo);
    safe('numroll', watchNumRoll);
    safe('settings', injectFabSettings);
    safe('sethook', hookSettings);
  }

  /* 늦게 그려지는 요소(뉴스·실거래·다른 모듈의 섹션)에 맞춰 자리와 값을 다시 맞춘다 */
  function relax() {
    safe('stack', buildStack);
    safe('notice', buildNotice);
    safe('info', buildInfo);
    safe('numroll', watchNumRoll);
    safe('settings', injectFabSettings);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 260); });
  else setTimeout(boot, 260);
  [900, 1800, 3200, 5200].forEach(function (ms) { setTimeout(relax, ms); });

  window.addEventListener('resize', function () {
    clearTimeout(window.__sg5v234Rz);
    window.__sg5v234Rz = setTimeout(function () { safe('resize', applyStack); }, 180);
  });

  window.sg5v234 = { roll: rollTo, goStack: goStack, bePaint: bePaint, bz: BZ, budgetHtml: budgetHtml };
  window.SG5V234 = { version: V, roll: rollTo, goStack: goStack, bePaint: bePaint, bz: BZ, nvCheck: nvCheck };
})();
