/* ═══════════════════════════════════════════════════════════════════════════
   v237 · 고도화 R3 2차 — 나머지 5종
   ───────────────────────────────────────────────────────────────────────────
   설계: benchmarking/2026-12-08-upgrade-r3.md 의 ②⑦⑥⑨③
     ② 안건 영향 시뮬레이터   #sg5AgendaImpact    설계변경안 5항목 → 내 세대 환산 · 가결/부결
     ⑦ 향·층 일조 가이드      #sg5SunlightGuide   부산 위도(35.23°) 해의 길 · 향별 겨울 일조 · 층별 손익
     ⑥ 단계별 지연 지도       #sg5DelayMap        4구간 우리 vs 부산 378곳 평균값 · 배수
     ⑨ 유리 농도 슬라이더     설정 › 유리 질감    --sg5-glass-alpha / --sg5-glass-tint (Liquid Glass 2)
     ③ 상가 조합원 계산·판정  #sg5StoreOwnerCalc  상가(근생) 4단계 계산 + 아파트 전환 3문항 판정
   · 새 api/*.js 파일은 만들지 않는다(Vercel Hobby 함수 12개 제한).
   · 기존 기능은 하나도 지우지 않는다. 이 파일은 덧붙이기만 한다.
   · 개인 입력값(상가 감정가 등)은 기기(localStorage)에만 저장하고 서버로 보내지 않는다.
   · 숫자는 기존 자료에서 다시 계산했고, 가정치·출처·표본 수를 화면에 그대로 적었다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v237) return;
  window.__sg5v237 = 1;

  var V = 'v237';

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
  function n0(n) { return (Math.round(Number(n) || 0)).toLocaleString('ko-KR'); }
  function eok(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    if (!n) return '0';
    var e = Math.floor(n / 100000000), m = Math.round((n % 100000000) / 10000);
    if (e && m) return e + '억 ' + m.toLocaleString('ko-KR') + '만';
    if (e) return e + '억';
    return m.toLocaleString('ko-KR') + '만';
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }
  function reduceMotion() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  }
  function toast(msg) {
    var t = $('v237Toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'v237Toast';
      t.className = 'v200-toast';
      t.style.zIndex = '9400';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(t.__tm);
    t.__tm = setTimeout(function () { t.classList.remove('is-on'); }, 2200);
  }
  function copyText(text) {
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.body.appendChild(ta);
        ta.select(); ta.setSelectionRange(0, text.length);
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        document.body.removeChild(ta);
        return ok;
      } catch (e) { return false; }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; })['catch'](function () { return fallback(); });
    }
    return Promise.resolve(fallback());
  }
  /* 원 단위 숫자 입력 — '2,000,000' 처럼 쉼표를 붙여 준다 */
  function fmtWonInput(el) {
    if (!el) return 0;
    var digits = String(el.value || '').replace(/[^0-9]/g, '');
    if (digits.length > 15) digits = digits.slice(0, 15);
    var n = digits ? Number(digits) : 0;
    el.value = digits ? Number(digits).toLocaleString('ko-KR') : '';
    return n;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     0. 스타일
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* 공통 카드 */
    '.v237-card{position:relative;border:1px solid var(--sky-line);border-radius:18px;background:var(--sky-card);padding:14px 13px 13px;margin-top:10px;box-shadow:var(--sky-shadow-xs)}',
    '.v237-card:first-of-type{margin-top:0}',
    '.v237-card h3{display:flex;align-items:center;gap:6px;margin:0;font-size:.86rem;font-weight:900;letter-spacing:-.035em;color:var(--sky-ink);word-break:keep-all;line-height:1.3}',
    '.v237-card h3 .ic{width:15px;height:15px;color:var(--sky-cyan);flex:0 0 auto}',
    '.v237-sub{margin:5px 0 0;font-size:.66rem;font-weight:700;color:var(--sky-ink-3);line-height:1.55;word-break:keep-all}',
    '.v237-cap{margin:9px 0 0;font-size:.6rem;line-height:1.6;color:var(--sky-ink-3);font-weight:600;word-break:keep-all}',
    '.v237-cap b{color:var(--sky-ink-2);font-weight:800}',
    '.v237-num{font-variant-numeric:tabular-nums}',
    '.v237-note{display:block;margin-top:9px;padding:9px 10px;border-radius:12px;background:var(--sky-cyan-soft);color:var(--sky-cyan-ink);font-size:.62rem;font-weight:700;line-height:1.6;word-break:keep-all}',
    '.v237-note .ic{width:13px;height:13px;margin-right:4px;vertical-align:-2px}',
    '.v237-fixed{margin:10px 0 0;padding:8px 10px;border-radius:10px;background:var(--sky-card-2);border:1px dashed var(--sky-line);font-size:.6rem;font-weight:700;color:var(--sky-ink-2);line-height:1.55;word-break:keep-all}',
    '.v237-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:40px;padding:0 13px;border:1px solid var(--sky-line);border-radius:12px;background:var(--sky-card-2);color:var(--sky-ink);font-family:inherit;font-size:.72rem;font-weight:800;letter-spacing:-.02em;cursor:pointer}',
    '.v237-btn .ic{width:14px;height:14px}',
    '.v237-btn.is-main{background:linear-gradient(135deg,#0EA5E9 0%,#0284C7 100%);border-color:transparent;color:#FFFFFF}',
    'html[data-theme="dark"] .v237-btn.is-main{color:#05121F}',
    '.v237-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
    '.v237-badge{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:999px;background:var(--sky-cyan-soft);color:var(--sky-cyan-ink);font-size:.58rem;font-weight:800;letter-spacing:-.01em}',

    /* ② 안건 영향 */
    '.v237-agseg{margin-top:12px}',
    '.v237-agseg .seg{font-size:.7rem;line-height:1.2;word-break:keep-all}',
    '.v237-agmychip{display:inline-flex;align-items:center;gap:5px;margin-top:10px;padding:5px 10px;border-radius:999px;border:1px solid var(--sky-line);background:var(--sky-card-2);font-size:.6rem;font-weight:800;color:var(--sky-ink-2)}',
    '.v237-aglist{margin-top:9px;display:grid;gap:9px}',
    '.v237-imp{border:1px solid var(--sky-line);border-radius:15px;background:var(--sky-card);padding:11px 12px 10px}',
    '.v237-imp-h{display:flex;align-items:center;gap:6px;flex-wrap:wrap}',
    '.v237-imp-n{display:inline-flex;align-items:center;justify-content:center;width:19px;height:19px;border-radius:6px;background:var(--sky-cyan-soft);color:var(--sky-cyan-ink);font-size:.62rem;font-weight:900;flex:0 0 auto}',
    '.v237-imp-h b{font-size:.76rem;font-weight:900;color:var(--sky-ink);letter-spacing:-.03em}',
    '.v237-imp-d{margin-left:auto;font-size:.6rem;font-weight:800;color:var(--sky-ink-3);font-variant-numeric:tabular-nums;white-space:nowrap}',
    '.v237-imp-me{display:flex;align-items:baseline;gap:7px;margin-top:8px;flex-wrap:wrap}',
    '.v237-imp-me i{font-style:normal;font-size:.58rem;font-weight:800;color:var(--sky-cyan-deep);flex:0 0 auto}',
    '.v237-imp-me b{font-size:.9rem;font-weight:900;color:var(--sky-ink);letter-spacing:-.04em;line-height:1.25;word-break:keep-all;font-variant-numeric:tabular-nums}',
    '.v237-imp-me b.is-up{color:#0369A1}',
    '.v237-imp-me b.is-down{color:#B42318}',
    'html[data-theme="dark"] .v237-imp-me b.is-up{color:#7DD3FC}',
    'html[data-theme="dark"] .v237-imp-me b.is-down{color:#FCA5A5}',
    '.v237-imp-sub{margin:5px 0 0;font-size:.63rem;font-weight:600;color:var(--sky-ink-2);line-height:1.55;word-break:keep-all}',
    '.v237-imp-foot{display:flex;align-items:center;gap:6px;margin-top:7px;padding-top:7px;border-top:1px dashed var(--sky-line);font-size:.6rem;font-weight:700;color:var(--sky-ink-3);flex-wrap:wrap}',
    '.v237-imp-foot .v237-money{color:var(--sky-ink-2);font-weight:800}',
    '.v237-ask{margin-top:12px;padding:12px;border-radius:15px;background:var(--sky-card-2);border:1px solid var(--sky-line)}',
    '.v237-ask>b{display:block;font-size:.74rem;font-weight:900;color:var(--sky-ink);letter-spacing:-.03em}',
    '.v237-ask>b .ic{width:13px;height:13px;margin-right:4px;vertical-align:-2px}',
    '.v237-ask ol{margin:8px 0 0;padding-left:18px;display:grid;gap:6px}',
    '.v237-ask li{font-size:.66rem;font-weight:600;color:var(--sky-ink-2);line-height:1.55;word-break:keep-all}',
    '.v237-ask .v237-btn{margin-top:10px;width:100%}',

    /* ⑦ 일조 */
    '.v237-sun{display:block;width:100%;max-width:420px;margin:6px auto 0;overflow:visible}',
    '.v237-sun .sky{fill:url(#v237SkyGrad)}',
    '.v237-sun .grd{stroke:var(--sky-ink-3);stroke-width:1;opacity:.5}',
    '.v237-sun .arc{fill:none;stroke-width:2.4;stroke-linecap:round}',
    '.v237-sun .arc-w{stroke:#F59E0B}',
    '.v237-sun .arc-e{stroke:#38BDF8;stroke-dasharray:5 4}',
    '.v237-sun .arc-s{stroke:#0EA5E9}',
    '.v237-sun .lbl{font-size:9px;font-weight:800;fill:var(--sky-ink-2);paint-order:stroke;stroke:var(--sky-card);stroke-width:3px;stroke-linejoin:round}',
    '.v237-sun .lbl-sm{font-size:7.6px;font-weight:700;fill:var(--sky-ink-3);paint-order:stroke;stroke:var(--sky-card);stroke-width:2.6px;stroke-linejoin:round}',
    '.v237-sun .house{fill:var(--sky-card);stroke:var(--sky-ink-2);stroke-width:1.2}',
    '.v237-sunrow{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}',
    '.v237-sunrow div{border:1px solid var(--sky-line);border-radius:11px;background:var(--sky-card-2);padding:7px 6px;text-align:center}',
    '.v237-sunrow dt{font-size:.56rem;font-weight:800;color:var(--sky-ink-3);letter-spacing:-.01em}',
    '.v237-sunrow dd{margin:3px 0 0;font-size:.76rem;font-weight:900;color:var(--sky-ink);font-variant-numeric:tabular-nums;letter-spacing:-.03em}',
    '.v237-sunrow dd small{display:block;font-size:.53rem;font-weight:700;color:var(--sky-ink-3);margin-top:1px;letter-spacing:0;line-height:1.4}',
    '.v237-face{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:9px}',
    '.v237-face>div{border:1px solid var(--sky-line);border-radius:13px;background:var(--sky-card);padding:9px 9px 8px}',
    '.v237-face-h{display:flex;align-items:center;gap:5px}',
    '.v237-face-h b{font-size:.72rem;font-weight:900;color:var(--sky-ink);letter-spacing:-.03em}',
    '.v237-face-h em{margin-left:auto;font-style:normal;font-size:.56rem;font-weight:800;color:var(--sky-ink-3)}',
    '.v237-face-bar{position:relative;height:7px;border-radius:99px;background:rgba(118,118,128,.18);margin-top:7px;overflow:hidden}',
    '.v237-face-bar i{position:absolute;top:0;bottom:0;left:0;border-radius:99px;background:linear-gradient(90deg,#FBBF24,#F59E0B);display:block}',
    '.v237-face-bar i.is-none{background:linear-gradient(90deg,#94A3B8,#64748B)}',
    '.v237-face-n{margin:5px 0 0;font-size:.59rem;font-weight:600;color:var(--sky-ink-2);line-height:1.5;word-break:keep-all}',
    '.v237-floor{margin-top:9px;display:grid;gap:7px}',
    '.v237-fl{display:grid;grid-template-columns:34px 1fr auto;align-items:center;gap:7px}',
    '.v237-fl>b{font-size:.6rem;font-weight:900;color:var(--sky-ink)}',
    '.v237-fl .bar{position:relative;height:8px;border-radius:99px;background:rgba(118,118,128,.18);overflow:hidden}',
    '.v237-fl .bar i{position:absolute;top:0;bottom:0;left:0;border-radius:99px;background:linear-gradient(90deg,#38BDF8,#0284C7)}',
    '.v237-fl .bar i.is-bad{background:linear-gradient(90deg,#FCA5A5,#EF4444)}',
    '.v237-fl em{font-style:normal;font-size:.56rem;font-weight:800;color:var(--sky-ink-3);white-space:nowrap}',
    '.v237-royal{margin-top:9px;display:block;padding:8px 10px;border-radius:12px;background:var(--sky-cyan-soft);font-size:.6rem;font-weight:800;color:var(--sky-cyan-ink);line-height:1.55;word-break:keep-all}',
    '.v237-royal .ic{width:13px;height:13px;margin-right:4px;vertical-align:-2px}',
    '.v237-link{display:flex;align-items:center;gap:7px;margin-top:9px;padding:10px 11px;border:1px solid var(--sky-line);border-radius:13px;background:var(--sky-card);color:var(--sky-ink);text-decoration:none;font-size:.68rem;font-weight:800}',
    '.v237-link .ic{width:15px;height:15px;color:var(--sky-cyan);flex:0 0 auto}',
    '.v237-link span{margin-left:auto;color:var(--sky-ink-3);font-weight:700;font-size:.58rem;white-space:nowrap}',

    /* ⑥ 지연 지도 */
    '.v237-dm-top{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-top:4px}',
    '.v237-dm-top b{font-size:1.02rem;font-weight:900;color:var(--sky-ink);letter-spacing:-.05em;font-variant-numeric:tabular-nums}',
    '.v237-dm-top span{font-size:.62rem;font-weight:700;color:var(--sky-ink-3)}',
    '.v237-dm{margin-top:11px;display:grid;gap:11px}',
    '.v237-dmr{display:block}',
    '.v237-dmr + .v237-dmr{margin-top:11px}',
    '.v237-dmr-h{display:flex;align-items:center;gap:6px}',
    '.v237-dmr-h b{font-size:.68rem;font-weight:900;color:var(--sky-ink);letter-spacing:-.02em;min-width:0}',
    '.v237-dmr-h em{margin-left:auto;font-style:normal;font-size:.62rem;font-weight:900;color:var(--sky-ink);font-variant-numeric:tabular-nums;white-space:nowrap}',
    '.v237-dmr-h .v237-chip{flex:0 0 auto;font-size:.5rem;font-weight:900;letter-spacing:-.01em;padding:2px 6px;border-radius:999px;background:var(--sky-cyan-soft);color:var(--sky-cyan-ink);white-space:nowrap}',
    '.v237-chip{display:inline-flex;align-items:center;gap:4px;font-size:.54rem;font-weight:900;letter-spacing:-.01em;padding:3px 8px;border-radius:999px;background:var(--sky-cyan-soft);color:var(--sky-cyan-ink);white-space:nowrap}',
    '.v237-dmr-chiprow{display:flex;margin:5px 0 0}',
    '.v237-dmr-bar{position:relative;height:10px;border-radius:99px;background:rgba(118,118,128,.16);margin-top:6px;overflow:visible}',
    '.v237-dmr-bar i{position:absolute;top:0;bottom:0;left:0;border-radius:99px;background:linear-gradient(90deg,#38BDF8,#0369A1);display:block}',
    '.v237-dmr-bar u{position:absolute;top:-4px;bottom:-4px;width:2px;border-radius:2px;background:#8C9AAC;display:block;box-shadow:0 0 0 2px rgba(255,255,255,.55)}',
    'html[data-theme="dark"] .v237-dmr-bar u{background:#C3CEDB;box-shadow:0 0 0 2px rgba(10,20,34,.5)}',
    '.v237-dmr.is-late .v237-dmr-bar i{background:linear-gradient(90deg,#FB923C,#DC2626)}',
    '.v237-dmr.is-live .v237-dmr-bar i{background-image:linear-gradient(90deg,#0EA5E9,#0369A1),repeating-linear-gradient(115deg,rgba(255,255,255,.34) 0 3px,transparent 3px 7px);background-blend-mode:overlay}',
    '.v237-dmr-f{display:flex;align-items:center;gap:6px;margin-top:6px;font-size:.55rem;font-weight:700;color:var(--sky-ink-3);flex-wrap:wrap}',
    '.v237-dmr-f b{color:var(--sky-ink-2);font-weight:800;font-variant-numeric:tabular-nums}',
    '.v237-dmr-f .v237-avg{min-width:72px}',
    '.v237-dmr-f .v237-x{padding:1px 6px;border-radius:99px;background:var(--sky-cyan-soft);color:var(--sky-cyan-ink);font-weight:900;font-variant-numeric:tabular-nums}',
    '.v237-dmr.is-late .v237-x{background:var(--danger-soft);color:var(--danger)}',
    '.v237-dmr-f .v237-n{margin-left:auto;white-space:nowrap}',
    '.v237-legend{display:flex;align-items:center;gap:10px;margin-top:11px;flex-wrap:wrap;font-size:.56rem;font-weight:700;color:var(--sky-ink-3)}',
    '.v237-legend i{display:inline-block;width:14px;height:6px;border-radius:99px;margin-right:4px;vertical-align:middle}',
    '.v237-legend .k-our{background:linear-gradient(90deg,#38BDF8,#0369A1)}',
    '.v237-legend .k-avg{background:#8C9AAC;width:2px;height:10px;border-radius:2px}',
    '.v237-live-note{margin:9px 0 0;font-size:.56rem;font-weight:700;line-height:1.5;color:var(--sky-ink-3);word-break:keep-all}',
    '.v237-live-note b{color:var(--sky-ink-2);font-weight:900}',
    '.v237-src{margin-top:9px;border-radius:12px;background:var(--sky-card-2);border:1px solid var(--sky-line);overflow:hidden}',
    '.v237-src > summary{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;padding:0 12px;margin:0;cursor:pointer;list-style:none;font-size:.6rem;font-weight:900;letter-spacing:-.01em;color:var(--sky-ink-2);-webkit-tap-highlight-color:transparent}',
    '.v237-src > summary::-webkit-details-marker{display:none}',
    '.v237-src > summary:active{background:rgba(118,118,128,.08)}',
    '.v237-src > summary::after{content:"▾";flex:0 0 auto;font-size:.62rem;line-height:1;color:var(--sky-ink-3);transition:transform .2s ease}',
    '.v237-src[open] > summary::after{transform:rotate(180deg)}',
    '.v237-src-body{padding:0 12px 11px;font-size:.58rem;font-weight:600;color:var(--sky-ink-3);line-height:1.6;word-break:keep-all}',
    '.v237-src-body b{color:var(--sky-ink-2);font-weight:800}',
    '.v237-src-body ul{margin:5px 0 0;padding-left:15px}',
    '.v237-src-body li{margin-top:3px}',

    /* ③ 상가 계산 */
    '.v237-store-banner{display:block;margin-top:4px;padding:9px 11px;border-radius:12px;background:var(--sky-cyan-soft);color:var(--sky-cyan-ink);font-size:.64rem;font-weight:800;line-height:1.45;word-break:keep-all}',
    '.v237-store-banner .ic{width:14px;height:14px;margin-right:5px;vertical-align:-2px}',
    '.v237-steps{display:flex;align-items:center;gap:4px;margin-top:11px}',
    '.v237-steps button{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 2px;border:1px solid var(--sky-line);border-radius:11px;background:var(--sky-card-2);color:var(--sky-ink-3);font-family:inherit;font-size:.54rem;font-weight:800;cursor:pointer;line-height:1.25;word-break:keep-all}',
    '.v237-steps button b{display:inline-flex;align-items:center;justify-content:center;width:17px;height:17px;border-radius:50%;background:var(--sky-card-3);color:var(--sky-ink-2);font-size:.55rem;font-weight:900}',
    '.v237-steps button.is-on{border-color:var(--sky-cyan);background:var(--sky-cyan-soft);color:var(--sky-cyan-ink)}',
    '.v237-steps button.is-on b{background:var(--sky-cyan);color:#fff}',
    '.v237-step{display:none;margin-top:11px}',
    '.v237-step.is-on{display:block}',
    '.v237-field{margin-top:9px}',
    '.v237-field:first-child{margin-top:0}',
    '.v237-field label{display:block;font-size:.62rem;font-weight:800;color:var(--sky-ink-2);margin-bottom:5px}',
    '.v237-field label small{font-weight:600;color:var(--sky-ink-3)}',
    '.v237-in{display:flex;align-items:center;gap:6px;min-height:44px;padding:0 11px;border:1px solid var(--sky-line);border-radius:12px;background:var(--sky-card)}',
    '.v237-in input{flex:1 1 auto;min-width:0;border:0;outline:none;background:transparent;color:var(--sky-ink);font-family:inherit;font-size:.86rem;font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:-.02em;min-height:46px;height:46px}',
    '.v237-in input[type="range"]{padding:0}',
    '.v237-in span{font-size:.62rem;font-weight:800;color:var(--sky-ink-3);flex:0 0 auto}',
    '.v237-in select{flex:1 1 auto;min-width:0;height:46px;border:0;outline:none;background:transparent;color:var(--sky-ink);font-family:inherit;font-size:.8rem;font-weight:800}',
    '.v237-out{margin-top:10px;padding:11px 12px;border-radius:14px;background:var(--sky-card-2);border:1px solid var(--sky-line)}',
    '.v237-out-h{display:flex;align-items:center;gap:6px;font-size:.6rem;font-weight:800;color:var(--sky-ink-3)}',
    '.v237-out-v{margin:5px 0 0;font-size:1.16rem;font-weight:900;color:var(--sky-ink);letter-spacing:-.05em;font-variant-numeric:tabular-nums}',
    '.v237-out-v.is-up{color:#B42318}',
    '.v237-out-v.is-down{color:#0369A1}',
    'html[data-theme="dark"] .v237-out-v.is-up{color:#FCA5A5}',
    'html[data-theme="dark"] .v237-out-v.is-down{color:#7DD3FC}',
    '.v237-out-s{margin:5px 0 0;font-size:.6rem;font-weight:600;color:var(--sky-ink-3);line-height:1.55;word-break:keep-all}',
    '.v237-q{margin-top:9px;padding:10px 11px;border:1px solid var(--sky-line);border-radius:13px;background:var(--sky-card)}',
    '.v237-q-t{font-size:.66rem;font-weight:800;color:var(--sky-ink);line-height:1.5;word-break:keep-all}',
    '.v237-q-t i{font-style:normal;color:var(--sky-cyan-deep);font-weight:900;margin-right:4px}',
    '.v237-q-row{display:flex;gap:5px;margin-top:7px}',
    '.v237-q-row button{flex:1 1 0;min-height:38px;border:1px solid var(--sky-line);border-radius:10px;background:var(--sky-card-2);color:var(--sky-ink-2);font-family:inherit;font-size:.66rem;font-weight:800;cursor:pointer}',
    '.v237-q-row button.is-on{border-color:var(--sky-cyan);background:var(--sky-cyan-soft);color:var(--sky-cyan-ink)}',
    '.v237-verdict{margin-top:10px;padding:12px;border-radius:14px;border:1px solid var(--sky-line);background:var(--sky-card-2);text-align:center}',
    '.v237-verdict .k{font-size:.58rem;font-weight:800;color:var(--sky-ink-3)}',
    '.v237-verdict .v{margin-top:3px;font-size:1rem;font-weight:900;letter-spacing:-.04em}',
    '.v237-verdict.is-ok .v{color:#0E8F62}',
    '.v237-verdict.is-warn .v{color:#B45309}',
    '.v237-verdict.is-no .v{color:#B42318}',
    'html[data-theme="dark"] .v237-verdict.is-ok .v{color:#6EE7B7}',
    'html[data-theme="dark"] .v237-verdict.is-warn .v{color:#FCD34D}',
    'html[data-theme="dark"] .v237-verdict.is-no .v{color:#FCA5A5}',
    '.v237-verdict .d{margin-top:5px;font-size:.6rem;font-weight:600;color:var(--sky-ink-2);line-height:1.55;word-break:keep-all}',
    '.v237-le3{margin:9px 0 0;padding:0;list-style:none;display:grid;gap:6px}',
    '.v237-le3 li{display:flex;gap:6px;font-size:.62rem;font-weight:600;color:var(--sky-ink-2);line-height:1.55;word-break:keep-all}',
    '.v237-le3 li b{color:var(--sky-cyan-deep);font-weight:900;flex:0 0 auto}',
    '.v237-sw{margin-top:8px;display:flex;align-items:center;gap:9px;padding:10px 11px;border:1px solid var(--sky-line);border-radius:13px;background:var(--sky-card);cursor:pointer;width:100%;text-align:left;font-family:inherit}',
    '.v237-sw-t{flex:1 1 auto;min-width:0}',
    '.v237-sw-t b{display:block;font-size:.68rem;font-weight:900;color:var(--sky-ink);letter-spacing:-.02em}',
    '.v237-sw-t small{display:block;margin-top:2px;font-size:.57rem;font-weight:600;color:var(--sky-ink-3);line-height:1.45;word-break:keep-all}',
    '.v237-sw .knob{position:relative;flex:0 0 auto;width:44px;height:26px;border-radius:99px;background:rgba(118,118,128,.28);transition:background .26s ease}',
    '.v237-sw .knob::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(9,20,38,.3);transition:transform .3s cubic-bezier(.22,1,.36,1)}',
    '.v237-sw.is-on .knob{background:#22C3F5}',
    '.v237-sw.is-on .knob::after{transform:translateX(18px)}',

    /* ⑨ 유리 질감 */
    '.v237-glass-box{margin-top:2px}',
    '.v237-glass-row{display:block;padding:11px 12px 13px}',
    '.v237-glass-row-t{display:flex;align-items:center;gap:7px;font-size:.7rem;font-weight:800;color:var(--sky-ink);letter-spacing:-.02em}',
    '.v237-glass-row-t .sg5-set-ic{color:var(--sky-cyan)}',
    '.v237-glass-val{margin-left:auto;font-size:.62rem;font-weight:800;color:var(--sky-cyan-deep);font-variant-numeric:tabular-nums;white-space:nowrap}',
    '.v237-glass-sub{margin:4px 0 0;font-size:.58rem;font-weight:600;color:var(--sky-ink-3);line-height:1.5;word-break:keep-all}',
    '.v237-glass-scale{display:flex;align-items:center;justify-content:space-between;margin-top:9px;font-size:.55rem;font-weight:800;color:var(--sky-ink-3)}',
    '.v237-glass-prev{position:relative;margin-top:10px;height:78px;border-radius:14px;overflow:hidden;border:1px solid var(--sky-line);background-image:linear-gradient(120deg,#0EA5E9 0%,#0284C7 40%,#7C3AED 100%);display:flex;align-items:center;justify-content:center}',
    '.v237-glass-prev i{position:absolute;inset:8px;border-radius:10px;border:1px solid rgba(255,255,255,.5);-webkit-backdrop-filter:blur(14px) saturate(160%);backdrop-filter:blur(14px) saturate(160%);display:flex;align-items:center;justify-content:center;font-style:normal;font-size:.66rem;font-weight:900;color:#0B1B33;transition:background .2s ease}',
    '.v237-glass-note{margin:8px 0 0;font-size:.56rem;font-weight:600;color:var(--sky-ink-3);line-height:1.5;word-break:keep-all}',

    /* 유리 질감 — 실제 표면 연결 (값은 JS가 --sg5-glass-alpha / --sg5-glass-tint 로 넣는다) */
    'html:root{--sg5-glass-alpha:1;--sg5-glass-tint:0;--sg5-glass-tint-clr:rgba(14,165,233,0);--sg5-glass-solid:#FFFFFF;--sg5-glass-blur:0px}',
    'html:root[data-theme="dark"]{--sg5-glass-solid:#061428}',
    /* 상단바 — 사이트 헤더는 파란 그라디언트라, 같은 색을 알파만 스케일해 다시 그린다 */
    'html:root[data-sg5-glass="1"] #rvHeader{background-image:linear-gradient(var(--sg5-glass-tint-clr),var(--sg5-glass-tint-clr)),linear-gradient(180deg,color-mix(in srgb, #1C8AF0 calc(var(--sg5-glass-alpha) * 74%), transparent) 0%,color-mix(in srgb, #1B9AF5 calc(var(--sg5-glass-alpha) * 52%), transparent) 100%) !important}',
    'html:root[data-sg5-glass="1"][data-theme="dark"] #rvHeader{background-image:linear-gradient(var(--sg5-glass-tint-clr),var(--sg5-glass-tint-clr)),linear-gradient(180deg,color-mix(in srgb, #0B5BC0 calc(var(--sg5-glass-alpha) * 86%), transparent) 0%,color-mix(in srgb, #0E6FD8 calc(var(--sg5-glass-alpha) * 66%), transparent) 100%) !important}',
    'html:root[data-sg5-glass="1"] body.ap-scrolled #rvHeader{background-image:linear-gradient(var(--sg5-glass-tint-clr),var(--sg5-glass-tint-clr)),linear-gradient(180deg,color-mix(in srgb, #1C8AF0 calc(var(--sg5-glass-alpha) * 86%), transparent) 0%,color-mix(in srgb, #1B9AF5 calc(var(--sg5-glass-alpha) * 68%), transparent) 100%) !important}',
    'html:root[data-sg5-glass="1"][data-theme="dark"] body.ap-scrolled #rvHeader{background-image:linear-gradient(var(--sg5-glass-tint-clr),var(--sg5-glass-tint-clr)),linear-gradient(180deg,color-mix(in srgb, #0B5BC0 calc(var(--sg5-glass-alpha) * 94%), transparent) 0%,color-mix(in srgb, #0E6FD8 calc(var(--sg5-glass-alpha) * 88%), transparent) 100%) !important}',
    /* 12월 시즌(가랜드·트리) 헤더 — 원래 방사형 하이라이트를 살리고 알파만 스케일 */
    'html.sg5-december-xmas[data-sg5-glass="1"] #rvHeader{background-image:radial-gradient(circle at 82% 20%, rgba(165,243,252,.30), transparent 42%),radial-gradient(circle at 18% 15%, rgba(196,181,253,.22), transparent 38%),linear-gradient(var(--sg5-glass-tint-clr),var(--sg5-glass-tint-clr)),linear-gradient(135deg,color-mix(in srgb, #0C4A6E calc(var(--sg5-glass-alpha) * 74%), transparent) 0%,color-mix(in srgb, #0284C7 calc(var(--sg5-glass-alpha) * 60%), transparent) 48%,color-mix(in srgb, #38BDF8 calc(var(--sg5-glass-alpha) * 52%), transparent) 100%) !important}',
    'html.sg5-december-xmas[data-sg5-glass="1"][data-theme="dark"] #rvHeader{background-image:radial-gradient(circle at 82% 20%, rgba(56,189,248,.24), transparent 42%),radial-gradient(circle at 18% 15%, rgba(139,92,246,.18), transparent 38%),linear-gradient(var(--sg5-glass-tint-clr),var(--sg5-glass-tint-clr)),linear-gradient(135deg,color-mix(in srgb, #082F49 calc(var(--sg5-glass-alpha) * 82%), transparent) 0%,color-mix(in srgb, #0C4A6E calc(var(--sg5-glass-alpha) * 72%), transparent) 52%,color-mix(in srgb, #0369A1 calc(var(--sg5-glass-alpha) * 64%), transparent) 100%) !important}',
    /* 탭바 — 바깥 판과 안쪽 리퀴드 유리 두 겹 */
    'html:root[data-sg5-glass="1"] .rv-tabbar{background-color:color-mix(in srgb, var(--sg5-glass-solid) calc(var(--sg5-glass-alpha) * 94%), transparent) !important;background-image:linear-gradient(var(--sg5-glass-tint-clr),var(--sg5-glass-tint-clr)) !important}',
    'html[data-sg5-glass="1"] body .rv-tabbar.sg5-liq-bar{background-color:color-mix(in srgb, var(--sg5-glass-solid) calc(var(--sg5-glass-alpha) * 94%), transparent) !important;background-image:linear-gradient(var(--sg5-glass-tint-clr),var(--sg5-glass-tint-clr)) !important}',
    'html[data-sg5-glass="1"] body .rv-tabbar .rv-tabbar-in{background-image:linear-gradient(var(--sg5-glass-tint-clr),var(--sg5-glass-tint-clr)),linear-gradient(180deg,color-mix(in srgb, #FFFFFF calc(var(--sg5-glass-alpha) * 72%), transparent) 0%,color-mix(in srgb, #EEF6FF calc(var(--sg5-glass-alpha) * 62%), transparent) 100%) !important}',
    'html[data-sg5-glass="1"][data-theme="dark"] body .rv-tabbar .rv-tabbar-in{background-image:linear-gradient(var(--sg5-glass-tint-clr),var(--sg5-glass-tint-clr)),linear-gradient(180deg,color-mix(in srgb, #2C3E58 calc(var(--sg5-glass-alpha) * 58%), transparent) 0%,color-mix(in srgb, #0C1622 calc(var(--sg5-glass-alpha) * 50%), transparent) 100%) !important}',
    /* 요약 캡슐 · 검색창 · 토스트 */
    'html:root[data-sg5-glass="1"] .f231-cap{background-color:color-mix(in srgb, var(--sg5-glass-solid) calc(var(--sg5-glass-alpha) * 82%), transparent) !important;background-image:linear-gradient(var(--sg5-glass-tint-clr),var(--sg5-glass-tint-clr)) !important}',
    'html:root[data-sg5-glass="1"] .ph-search.rv-search{background:linear-gradient(var(--sg5-glass-tint-clr),var(--sg5-glass-tint-clr)),linear-gradient(180deg,color-mix(in srgb, var(--sg5-glass-solid) calc(var(--sg5-glass-alpha) * 80%), transparent) 0%,color-mix(in srgb, var(--sg5-glass-solid) calc(var(--sg5-glass-alpha) * 62%), transparent) 100%) !important}',
    'html:root[data-sg5-glass="1"] .v200-toast,html:root[data-sg5-glass="1"] .dsr-toast,html:root[data-sg5-glass="1"] .jb-toast{background-image:linear-gradient(var(--sg5-glass-tint-clr),var(--sg5-glass-tint-clr)) !important}',
    /* 투명하게 할수록 뒤를 흐리게 — 글자가 묻히지 않게 하는 최소 대비 보정 */
    'html[data-sg5-glass="1"] #rvHeader{-webkit-backdrop-filter:blur(var(--sg5-glass-blur)) saturate(140%) !important;backdrop-filter:blur(var(--sg5-glass-blur)) saturate(140%) !important}',
    'html[data-sg5-glass="1"] .rv-tabbar{-webkit-backdrop-filter:blur(var(--sg5-glass-blur)) saturate(140%);backdrop-filter:blur(var(--sg5-glass-blur)) saturate(140%)}',
    /* 대비 강화 — 글자 그림자·굵기·블러를 함께 올린다 */
    'html[data-sg5-contrast="1"] #rvHeader,html[data-sg5-contrast="1"] .rv-tabbar{-webkit-backdrop-filter:blur(26px) saturate(150%) contrast(1.06) !important;backdrop-filter:blur(26px) saturate(150%) contrast(1.06) !important}',
    'html[data-sg5-contrast="1"] .rv-header .rv-brand-t b,html[data-sg5-contrast="1"] .rv-tab,html[data-sg5-contrast="1"] .f231-cap{text-shadow:0 1px 2px rgba(255,255,255,.55)}',
    'html[data-sg5-contrast="1"][data-theme="dark"] .rv-header .rv-brand-t b,html[data-sg5-contrast="1"][data-theme="dark"] .rv-tab,html[data-sg5-contrast="1"][data-theme="dark"] .f231-cap{text-shadow:0 1px 2px rgba(0,0,0,.6)}',

    /* 큰손 모드 */
    'html[data-bighand="1"] .v237-imp-me b{font-size:1rem}',
    'html[data-bighand="1"] .v237-out-v{font-size:1.3rem}',
    'html[data-bighand="1"] .v237-dmr-h b{font-size:.74rem}',
    'html[data-bighand="1"] .v237-steps button{font-size:.6rem}',
    'html[data-bighand="1"] .v237-ask li,html[data-bighand="1"] .v237-face-n{font-size:.7rem}',
    'html[data-bighand="1"] .v237-sunrow dd{font-size:.86rem}'
  ];

  function injectCss() {
    if ($('sg5V237Css')) return;
    var st = document.createElement('style');
    st.id = 'sg5V237Css';
    st.textContent = CSS.join('\n');
    document.head.appendChild(st);
  }

  function place(sec, anchor) {
    if (!sec) return;
    if (anchor && anchor.parentNode) {
      if (sec.previousElementSibling !== anchor || sec.parentNode !== anchor.parentNode) {
        anchor.parentNode.insertBefore(sec, anchor.nextSibling);
      }
      return;
    }
    var pane = $('pane-biz') || $('pane-home');
    if (pane && sec.parentNode !== pane) pane.appendChild(sec);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ② 안건 영향 시뮬레이터 — #sg5AgendaImpact
     ─ 설계변경안(2026.08, 28쪽) 5항목을 내 세대 기준으로 환산.
       금액이 공개되지 않은 항목은 추정하지 않고 '금액 확인 안 됨'으로 둔다.
     ═══════════════════════════════════════════════════════════════════════ */
  var MY_KEY = 'sg5_my_home_v1';
  var AG_TYPES = {
    '450000000': '59', '627780000': '84', '740000000': '99', '860000000': '116',
    '940000000': '127', '780000000': '95T', '840000000': '103T'
  };
  function myTypeLabel() {
    try {
      var d = JSON.parse(LSget(MY_KEY, 'null'));
      if (d && d.price && AG_TYPES[String(d.price)]) return AG_TYPES[String(d.price)] + '타입';
    } catch (e) {}
    return '84타입(기본)';
  }

  /* 항목별 문구 — 가결(ok=true) / 부결(ok=false) */
  var AG_ITEMS = [
    {
      no: '①', t: '세대수', delta: '3,802 → 3,824세대 (+22)',
      meOk: '분양 세대 +22', meOkCls: 'is-up',
      subOk: '전체 3,824세대 중 0.6%가 늘어납니다. 내 배정 평형이 아니라 <b>일반분양 물량</b>이 는다고 보는 것이 맞습니다.',
      meNo: '변화 없음', meNoCls: '',
      subNo: '부결이면 2024.7.29 고시의 <b>3,802세대</b> 그대로입니다.',
      all: '전체 3,802 → 3,824 (+22 · +0.58%)',
      money: '금액 확인 안 됨', moneySub: '세대수만으로 분양 수입은 계산하지 않았습니다'
    },
    {
      no: '②', t: '기준층 층고', delta: '3.0m → 2.9m',
      meOk: '거실 천장 −10cm', meOkCls: 'is-down',
      subOk: '층마다 10cm 낮아집니다. 30층이면 건물 높이가 약 3m 줄어드는 크기입니다(층수 변경 여부는 확인 안 됨).',
      meNo: '천장 3.0m 유지', meNoCls: '',
      subNo: '부결이면 2024년 고시의 <b>기준층 3.0m</b>가 유지됩니다.',
      all: '기준층 3.0m → 2.9m (−0.1m)',
      money: '금액 확인 안 됨', moneySub: '공사비 절감액이 변경안에 적혀 있지 않습니다'
    },
    {
      no: '③', t: '지하 주차', delta: '6,060 → 5,389대',
      meOk: '세대당 1.59 → 1.41대', meOkCls: 'is-down',
      subOk: '주차 1대를 <b>0.63세대 → 0.71세대</b>가 나눠 씁니다. −0.18대/세대, 전체 −671대(−11.1%).',
      meNo: '세대당 1.59대 유지', meNoCls: '',
      subNo: '부결이면 2024년 고시의 <b>6,060대</b>가 유지됩니다.',
      all: '6,060 → 5,389대 (−671 · −11.1%)',
      money: '금액 확인 안 됨', moneySub: '주차장 축소분의 공사비 차액 미공개'
    },
    {
      no: '④', t: '2·3BL 상가 비율', delta: '10% → 3%',
      meOk: '상가 면적 −7%p', meOkCls: 'is-down',
      subOk: '상가(근생) 조합원이면 <b>분양받을 수 있는 상가가 줄어듭니다.</b> 주택 조합원은 직접 영향이 없습니다.',
      meNo: '상가 10% 유지', meNoCls: '',
      subNo: '부결이면 2024년 고시의 <b>2·3BL 상가 10%</b>가 유지됩니다.',
      all: '2·3BL 상가 비율 10% → 3%',
      money: '금액 확인 안 됨', moneySub: '상가 정산 방식(독립정산제) 확인 필요'
    },
    {
      no: '⑤', t: '스카이브릿지', delta: '설치 → 삭제',
      meOk: '공용 동선 1개 삭제', meOkCls: 'is-down',
      subOk: '동과 동을 잇던 스카이브릿지와 스카이라운지가 없어집니다. 공용부 축소라 <b>관리·유지비</b>에는 유리합니다.',
      meNo: '스카이브릿지 유지', meNoCls: '',
      subNo: '부결이면 2024년 고시의 <b>스카이브릿지 설치</b>가 유지됩니다.',
      all: '스카이브릿지·스카이라운지 설치 → 삭제',
      money: '금액 확인 안 됨', moneySub: '공용부 축소분의 공사비 차액 미공개'
    }
  ];

  var AG_ASK = [
    '주차 671대(세대당 0.18대) 감소의 세대당 영향과 대체 주차 계획은 무엇인가요?',
    '2·3BL 상가 비율을 10%에서 3%로 줄인 근거와, 상가 조합원 정산 방식은 무엇인가요?',
    '층고를 3.0m에서 2.9m로 낮춘 대신 확보한 공사비 절감액은 얼마인가요?'
  ];

  var AG = { ok: 1 };

  function agCardsHtml() {
    var ok = !!AG.ok;
    return AG_ITEMS.map(function (it) {
      var me = ok ? it.meOk : it.meNo;
      var cls = ok ? it.meOkCls : it.meNoCls;
      var sub = ok ? it.subOk : it.subNo;
      return ''
        + '<div class="v237-imp">'
        + '  <div class="v237-imp-h"><span class="v237-imp-n">' + it.no + '</span><b>' + esc(it.t) + '</b><span class="v237-imp-d">' + esc(it.delta) + '</span></div>'
        + '  <div class="v237-imp-me"><i>나에게</i><b class="' + cls + '">' + esc(me) + '</b></div>'
        + '  <p class="v237-imp-sub">' + sub + '</p>'
        + '  <div class="v237-imp-foot"><span>' + esc(it.all) + '</span><span class="v237-money">' + esc(it.money) + '</span></div>'
        + '</div>';
    }).join('');
  }

  function agPaint() {
    var box = $('v237AgCards');
    if (box) box.innerHTML = agCardsHtml();
    $$('#sg5AgendaImpact .seg').forEach(function (b) {
      var on = (b.getAttribute('data-ag') === '1') === !!AG.ok;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    var sum = $('v237AgSum');
    if (sum) {
      sum.innerHTML = AG.ok
        ? '<b>가결</b> = 변경안 5개 항목이 그대로 반영됩니다. 금액이 공개된 항목이 없어 <b>분담금 숫자는 만들지 않았습니다.</b>'
        : '<b>부결</b> = 변경안 미승인이라 <b>2024.7.29 고시 기준</b>으로 남습니다. “현상 유지”가 아니라 <b>이전 확정값 그대로</b>라는 뜻입니다.';
    }
  }

  function agBind() {
    var sec = $('sg5AgendaImpact');
    if (!sec || sec.__ags) return;
    sec.__ags = 1;
    sec.addEventListener('click', function (e) {
      var seg = e.target.closest('[data-ag]');
      if (seg) {
        AG.ok = seg.getAttribute('data-ag') === '1';
        buzz(6);
        agPaint();
        return;
      }
      if (e.target.closest('#v237AgCopy')) {
        var txt = '서금사5구역 총회 안건 질의\n\n' + AG_ASK.map(function (q, i) { return (i + 1) + '. ' + q; }).join('\n');
        copyText(txt).then(function (ok) {
          toast(ok ? '문구 3개를 복사했습니다' : '복사가 막혔습니다 — 길게 눌러 복사해 주세요');
          if (ok) buzz(12);
        });
      }
    });
    agPaint();
    var my = $('v237AgMy');
    if (my) my.innerHTML = ico('i-user', 12) + ' 내 기준 · ' + esc(myTypeLabel()) + ' · 기기 저장값';
  }

  function buildAgenda() {
    if ($('sg5AgendaImpact')) { agBind(); return; }
    var sec = document.createElement('section');
    sec.className = 'section v237 v185';
    sec.id = 'sg5AgendaImpact';
    sec.setAttribute('data-sg5-numskip', '1');
    sec.setAttribute('aria-labelledby', 'v237AgT');
    sec.style.scrollMarginTop = '104px';
    sec.innerHTML = ''
      + '<span class="section-kicker">' + ico('i-vote', 14) + '총회 안건 · 내 세대 환산</span>'
      + '<h2 id="v237AgT">이 안건, 가결되면 나는 어떻게 되나</h2>'
      + '<p class="section-desc">2026.08 설계변경안(28쪽)의 5개 항목을 <b>내 세대 기준</b>으로 바꿔 보여 드립니다. 금액이 공개되지 않은 항목은 숫자를 만들지 않고 <b>금액 확인 안 됨</b>으로 두었습니다.</p>'
      + '<div class="seg-row v237-agseg" role="tablist" aria-label="가결·부결 선택">'
      + '  <button class="seg active" type="button" role="tab" aria-selected="true" data-ag="1">가결</button>'
      + '  <button class="seg" type="button" role="tab" aria-selected="false" data-ag="0">부결 · 2024 고시 기준</button>'
      + '</div>'
      + '<div class="v237-agmychip" id="v237AgMy"></div>'
      + '<div class="v237-note" id="v237AgSum"></div>'
      + '<div class="v237-aglist" id="v237AgCards"></div>'
      + '<div class="v237-ask">'
      + '  <b>' + ico('i-help', 13) + '총회에서 물어볼 3개</b>'
      + '  <ol>' + AG_ASK.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ol>'
      + '  <button type="button" class="v237-btn" id="v237AgCopy">' + ico('i-copy', 14) + '문구 3개 복사</button>'
      + '</div>'
      + '<p class="v237-cap">근거 · 설계변경안 28쪽(2026.08)의 변경 전·후 표. ③ 세대당 주차 = 6,060÷3,802 = <b>1.59대</b>, 5,389÷3,824 = <b>1.41대</b>로 계산했습니다. 가결·부결과 무관하게 <b>분담금 확정은 관리처분계획(안)</b>에서 이뤄집니다.</p>';
    place(sec, $('archive') || $('vault'));
    agBind();
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑦ 향·층 일조 가이드 — #sg5SunlightGuide
     ─ 부산 위도 35.23°로 계산한 해의 길(동지·춘추분·하지) + 향별 겨울 일조 + 층별 손익.
       계산식: 정오 고도 = 90° − 위도 ± 적위(23.44°), 일조시간 = 2·arccos(−tan위도·tan적위)/15°.
     ═══════════════════════════════════════════════════════════════════════ */
  var SUN = {
    lat: 35.23,
    winter: { alt: 31.3, len: '9시간 37분', rise: '119°', set: '241°' },
    eq: { alt: 54.8, len: '12시간 0분', rise: '90°', set: '270°' },
    summer: { alt: 78.2, len: '14시간 23분', rise: '61°', set: '299°' }
  };
  var FACES = [
    { k: '남향', h: 4.0, max: 4, note: '겨울에도 4시간 이상. 가장 안정적인 해.' },
    { k: '동향', h: 2.0, max: 4, note: '아침 2시간, 오후는 해가 없습니다.' },
    { k: '서향', h: 2.0, max: 4, note: '오후 2시간. 여름엔 서광이 강합니다.' },
    { k: '북향', h: 0.7, max: 4, none: 1, note: '0~1시간. 간접광 위주입니다.' }
  ];

  function sunSvg() {
    /* 세 곡선 — 지평선 y=126, 좌우 끝 20/300 */
    function arc(peakY, cls) {
      var cy = 2 * peakY - 126;
      return '<path class="arc ' + cls + '" d="M20,126 Q160,' + cy + ' 300,126"></path>';
    }
    return ''
      + '<svg class="v237-sun" viewBox="0 0 320 158" role="img" aria-label="부산 위도 35.23도 기준 동지·춘추분·하지의 해의 길. 동지 정오 고도 31.3도, 하지 78.2도.">'
      + '<defs><linearGradient id="v237SkyGrad" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0%" stop-color="#0EA5E9" stop-opacity=".16"/><stop offset="100%" stop-color="#0EA5E9" stop-opacity="0"/>'
      + '</linearGradient></defs>'
      + '<rect class="sky" x="0" y="10" width="320" height="116" rx="12"></rect>'
      + arc(96, 'arc-w')
      + arc(60, 'arc-e')
      + arc(28, 'arc-s')
      + '<line class="grd" x1="14" y1="126" x2="306" y2="126"></line>'
      + '<text class="lbl" x="160" y="24" text-anchor="middle">하지 78.2°</text>'
      + '<text class="lbl" x="160" y="56" text-anchor="middle">춘추분 54.8°</text>'
      + '<text class="lbl" x="160" y="92" text-anchor="middle">동지 31.3°</text>'
      + '<text class="lbl-sm" x="22" y="138">일출 119°</text>'
      + '<text class="lbl-sm" x="242" y="138">일몰 241°</text>'
      + '<path class="house" d="M146,126 L146,112 L160,101 L174,112 L174,126 Z"></path>'
      + '<text class="lbl-sm" x="160" y="152" text-anchor="middle">지평선 · 정오 기준 방위(남 = 180°)</text>'
      + '</svg>';
  }

  function sunFacesHtml() {
    return FACES.map(function (f) {
      var w = clamp(f.h / f.max * 100, 0, 100);
      return ''
        + '<div>'
        + '  <div class="v237-face-h"><b>' + esc(f.k) + '</b><em>' + (f.none ? '0~1시간' : f.h + '시간') + '</em></div>'
        + '  <div class="v237-face-bar"><i class="' + (f.none ? 'is-none' : '') + '" style="width:' + Math.max(6, w) + '%"></i></div>'
        + '  <p class="v237-face-n">' + esc(f.note) + '</p>'
        + '</div>';
    }).join('');
  }

  /* v323 (2026-12-12 사용자 요청) — 옛 일반 원리 일조량 카드(#sg5SunlightGuide)는 화면에서 뺐다.
     3D 일조량(#sun3d)과 같은 이야기를 두 번 하던 중복이다. 다시 살리려면 SHOW_SUN_GUIDE 를 true 로. */
  var SHOW_SUN_GUIDE = false;

  function buildSun() {
    var oldSun = document.getElementById('sg5SunlightGuide');
    if (oldSun && oldSun.parentNode) oldSun.parentNode.removeChild(oldSun);
    if (!SHOW_SUN_GUIDE) return;
    var sec = $('sg5SunlightGuide');
    if (!sec) {
      sec = document.createElement('section');
      sec.className = 'section v237 v185';
      sec.id = 'sg5SunlightGuide';
      sec.setAttribute('data-sg5-numskip', '1');
      sec.setAttribute('aria-labelledby', 'v237SunT');
      sec.style.scrollMarginTop = '104px';
      sec.innerHTML = ''
        + '<span class="section-kicker">' + ico('i-sun', 14) + '해·향·층</span>'
        + '<h2 id="v237SunT">우리 집은 겨울에 해가 몇 시간 들까</h2>'
        + '<p class="section-desc">부산 위도(35.23°)로 계산한 <b>해의 길</b>과 향별·층별 원리입니다. 동별 배치는 확정된 자료가 아니므로 <b>일반 원리</b>로만 적었습니다.</p>'
        + '<div class="v237-card">'
        + '  <h3>' + ico('i-sun', 15) + '해의 길 — 동지·춘추분·하지</h3>'
        + '  <p class="v237-sub">정오에 해가 뜨는 높이(고도)입니다. 부산은 하지와 동지의 고도 차가 <b>46.9°</b>라 겨울 햇빛이 낮게 비스듬히 듭니다.</p>'
        + sunSvg()
        + '  <div class="v237-sunrow">'
        + '    <div><dt>동지</dt><dd>' + SUN.winter.alt + '°<small>일조 ' + SUN.winter.len + '</small><small>일출 ' + SUN.winter.rise + ' · 일몰 ' + SUN.winter.set + '</small></dd></div>'
        + '    <div><dt>춘추분</dt><dd>' + SUN.eq.alt + '°<small>일조 ' + SUN.eq.len + '</small><small>정동·정서</small></dd></div>'
        + '    <div><dt>하지</dt><dd>' + SUN.summer.alt + '°<small>일조 ' + SUN.summer.len + '</small><small>일출 ' + SUN.summer.rise + ' · 일몰 ' + SUN.summer.set + '</small></dd></div>'
        + '  </div>'
        + '  <p class="v237-cap">계산 · 정오 고도 = 90° − 위도 ± 23.44°. 일조시간 = 2 × arccos(−tan위도 × tan적위) ÷ 15°. 대기 굴절·지형(산·건물)은 넣지 않았습니다.</p>'
        + '</div>'
        + '<div class="v237-card">'
        + '  <h3>' + ico('i-compass', 15) + '향별 겨울 일조 — 4칸</h3>'
        + '  <p class="v237-sub">같은 층이라도 <b>향</b>이 겨울 햇빛을 거의 결정합니다. 막대는 겨울 하루 기준입니다.</p>'
        + '  <div class="v237-face">' + sunFacesHtml() + '</div>'
        + '  <p class="v237-cap">향별 시간은 실측이 아니라 <b>일반 원리</b>의 어림값입니다. 같은 남향도 동·서로 조금 기울면 오전·오후 햇빛이 갈립니다.</p>'
        + '</div>'
        + '<div class="v237-card">'
        + '  <h3>' + ico('i-buildings', 15) + '층별 손익 — 3줄</h3>'
        + '  <p class="v237-sub">층은 <b>일조·조망</b>에는 유리하고 <b>소음</b>에는 불리한 쪽이 따로 있습니다. 대로변 동은 저층 소음이 커집니다.</p>'
        + '  <div class="v237-floor">'
        + '    <div class="v237-fl"><b>일조</b><span class="bar"><i style="width:88%"></i></span><em>고층 ▲</em></div>'
        + '    <div class="v237-fl"><b>소음</b><span class="bar"><i class="is-bad" style="width:70%"></i></span><em>저층 ▼ (대로변)</em></div>'
        + '    <div class="v237-fl"><b>조망</b><span class="bar"><i style="width:82%"></i></span><em>고층 ▲</em></div>'
        + '  </div>'
        + '  <div class="v237-royal">' + ico('i-check-circle', 13) + '로얄층 기준 — 통상 <b>5층 이상</b>을 100%로 보고, 1~4층은 분양가에서 차등을 둡니다(조합 확정 기준 아님)</div>'
        + '  <p class="v237-cap">층별 분양가 차등은 단지마다 규칙이 다릅니다. 우리 조합의 확정 기준은 <b>분양공고·입주자모집공고</b>에서 확인해야 합니다.</p>'
        + '</div>'
        + '<a class="v237-link" href="https://jaegebal.com/develops/4680" target="_blank" rel="noopener noreferrer">' + ico('i-map', 15) + '재개발닷컴 공개 배치도·조감도 열기<span>새 창 ↗</span></a>'
        + '<p class="v237-fixed">일반 원리 · 동별 배치는 조합 확정 배치도가 기준입니다. 우리 동이 어느 향인지는 배치도에서 확인하세요.</p>';
      place(sec, $('sg5V234Info') || $('sg5V230Info') || $('calc'));
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑥ 단계별 지연 지도 — #sg5DelayMap
     ─ 날짜 확정(2026-12-08 교차 확인):
       부산광역시 정비사업 통합홈페이지 추진경과(BARA_0000000000294), 재개발닷컴
       (jaegebal.com/develops/4680), 카더라가 모두 같은 값을 적고 있습니다.
         정비구역 지정   2007-05-27
         추진위원회 승인 2011-11-03   (2018-05-04 는 '추진위원회 변경승인')
         조합설립인가    2018-06-25   (2022-06-08 은 '조합설립 변경인가')
         사업시행인가    2024-07-29   (금정구 고시 제2024-113호)
       data/busan_zone_detail.json 의 2018-05-04·2022-06-08 은 변경 인가일을 잡은 것이라
       최초 인가일과 6~7년 어긋납니다 → 지도에는 최초 인가일을 쓰고 화면에 그 이유를 적었습니다.
     ═══════════════════════════════════════════════════════════════════════ */
  var DM_MS = 2629800000; /* 평균 한 달(30.4375일) */
  /* v375 (2026-12-14 사용자 요청 "중앙값이라는 표현보다는 평균값이 더 좋네") —
     비교 기준을 중앙값에서 **산술 평균값**으로 바꿨다. 글자만 바꾸면 화면 숫자가 자료와
     어긋나므로 data/busan_zone_detail.json 378곳에서 구간별 평균을 다시 계산했다.
     (scripts/recompute-delay-mean.py 로 재현·재계산한다)
       표본 규칙 = 두 단계 날짜가 모두 있고 뒤 단계가 더 늦은 구역만.
       avg = 그 표본의 산술 평균 개월 수 · n = 표본 수. */
  var DM_STAGES = [
    { k: '정비구역 지정 → 추진위 승인', a: '2007-05-27', b: '2011-11-03', avg: 45.0, n: 130 },
    { k: '추진위 승인 → 조합설립인가', a: '2011-11-03', b: '2018-06-25', avg: 86.0, n: 125 },
    { k: '조합설립인가 → 사업시행인가', a: '2018-06-25', b: '2024-07-29', avg: 38.0, n: 67 },
    { k: '사업시행인가 → 관리처분인가', a: '2024-07-29', b: '', avg: 17.9, n: 22, live: 1 }
  ];
  function dmDate(s) {
    var p = String(s).split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function dmMonths(a, b) { return (b - a) / DM_MS; }
  function dmYr(m) {
    var y = Math.floor(m / 12), mo = Math.round(m % 12);
    if (y && mo) return y + '년 ' + mo + '개월';
    if (y) return y + '년';
    return Math.round(m) + '개월';
  }
  function dmPaint() {
    var box = $('v237DmRows');
    if (!box) return;
    var now = new Date();
    var max = 0;
    var rows = DM_STAGES.map(function (s) {
      var b = s.live ? now : dmDate(s.b);
      var m = dmMonths(dmDate(s.a), b);
      if (m > max) max = m;
      return { s: s, m: m };
    });
    /* v3751 — 평균값이 우리 구간보다 긴 구간(추진위 승인→조합설립)은 눈금이 막대 끝에
       붙어 "막대 끝"처럼 보였다. 기준선까지 눈금 범위에 넣고 5% 여유를 두어
       회색 눈금이 늘 막대 안쪽에 서게 한다. */
    rows.forEach(function (r) { if (r.s.avg > max) max = r.s.avg; });
    max = max * 1.05;
    var lateIdx = 0;
    rows.forEach(function (r, i) { if (r.m - r.s.avg > rows[lateIdx].m - rows[lateIdx].s.avg) lateIdx = i; });
    box.innerHTML = rows.map(function (r, i) {
      var s = r.s;
      var w = clamp(r.m / max * 100, 4, 100);
      var mw = clamp(s.avg / max * 100, 1, 100);
      var x = (r.m / s.avg);
      return ''
        + '<div class="v237-dmr' + (i === lateIdx ? ' is-late' : '') + (s.live ? ' is-live' : '') + '">'
        + '  <div class="v237-dmr-h"><b>' + esc(s.k) + '</b>'
        + '<em>' + dmYr(r.m) + (s.live ? '째' : '') + '</em></div>'
        + (s.live ? '  <div class="v237-dmr-chiprow"><span class="v237-chip">사업시행계획 변경인가 진행 중</span></div>' : '')
        + '  <div class="v237-dmr-bar"><i style="width:' + w + '%"></i><u style="left:' + mw + '%"></u></div>'
        + '  <div class="v237-dmr-f">'
        + '    <span class="v237-avg">평균값 <b>' + s.avg.toFixed(1) + '개월</b></span>'
        + '    <span class="v237-x">×' + x.toFixed(1) + '</span>'
        + '    <span class="v237-n">' + (s.live ? '진행 중 · 아직 늘어납니다' : (i === lateIdx ? '여기서 가장 늦었습니다' : '표본 ' + s.n + '곳')) + '</span>'
        + '  </div>'
        + '</div>';
    }).join('');
    var top = $('v237DmTop');
    if (top) {
      var toIn = dmMonths(dmDate('2007-05-27'), dmDate('2024-07-29'));
      var toNow = dmMonths(dmDate('2007-05-27'), now);
      top.innerHTML = '<b>' + dmYr(toIn) + '</b><span>2007.05 → 사업시행인가까지 · 지금은 <b>' + dmYr(toNow) + '째</b></span>';
    }
  }

  function buildDelay() {
    var sec = $('sg5DelayMap');
    if (!sec) {
      sec = document.createElement('section');
      sec.className = 'section v237 v185';
      sec.id = 'sg5DelayMap';
      sec.setAttribute('data-sg5-numskip', '1');
      sec.setAttribute('aria-labelledby', 'v237DmT');
      sec.style.scrollMarginTop = '104px';
      sec.innerHTML = ''
        + '<span class="section-kicker">' + ico('i-clock', 14) + '구간별로 보는 지연</span>'
        + '<h2 id="v237DmT">19년 중 어디서 늦었나</h2>'
        + '<p class="section-desc">우리 구역 4구간을 <b>부산 정비구역 385곳 가운데 단계 날짜가 확인된 378곳의 같은 구간 평균값</b>과 나란히 놓았습니다. 회색 눈금이 부산 평균값이고, 4번째 구간은 지금 <b>사업시행계획 변경인가</b>를 진행하는 중입니다.</p>'
        + '<div class="v237-card">'
        + '  <h3>' + ico('i-chart', 15) + '4구간 · 우리 vs 부산 평균값</h3>'
        + '  <div class="v237-dm-top" id="v237DmTop"></div>'
        + '  <div class="v237-dm" id="v237DmRows"></div>'
        + '  <p class="v237-live-note">4번째 구간은 <b>사업시행인가(2024-07-29) 뒤 사업시행계획 변경인가</b>를 거쳐 관리처분인가까지 가는 기간입니다. 인가 전까지 매일 늘어납니다.</p>'
        + '  <div class="v237-legend"><span><i class="k-our"></i>우리 구역</span><span><i class="k-avg"></i>부산 평균값</span><span>×N = 평균값의 몇 배</span></div>'
        + '</div>'
        + '<details class="v237-src" id="v237SrcFold">'
        + '  <summary>출처·산정 기준 보기</summary>'
        + '  <div class="v237-src-body">'
        + '  <b>날짜 출처</b> · 부산광역시 정비사업 통합홈페이지 추진경과, 재개발닷컴(2026-12-08 확인), 금정구 고시 제2024-113호. '
        + '  세 곳이 <b>정비구역 2007-05-27 · 추진위 2011-11-03 · 조합설립 2018-06-25 · 사업시행 2024-07-29</b>로 같습니다.'
        + '  <ul>'
        + '    <li><b>2018-05-04 · 2022-06-08</b>은 각각 <b>추진위원회 변경승인</b>·<b>조합설립 변경인가</b>로, 최초 인가일과 다른 행입니다. 일부 자료가 이 변경 인가일을 “추진위·조합설립”으로 적어 6~7년 어긋나 보였습니다.</li>'
        + '    <li>평균값은 <b>부산 정비구역 385곳 가운데 두 단계 날짜가 모두 있는 378곳</b>을 모아 <b>산술 평균</b>으로 계산했습니다(표본 수 표시). 2026-12-14 재계산값이며, 4번째 구간은 아직 진행 중이라 매일 늘어납니다. 평균은 오래 걸린 구역(20년 넘게 걸린 곳)의 영향으로 위로 치우칩니다.</li>'
        + '  </ul>'
        + '  </div>'
        + '</details>';
      place(sec, $('progress') || $('timeline') || $('delay'));
    }
    dmPaint();
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ③ 상가·근생 조합원 계산·판정 — #sg5StoreOwnerCalc
     ─ 상가는 주택과 계산이 다릅니다(FAQ 50의 문장을 그대로 인용).
       1) 종전 상가 감정가 → 권리가액  2) 새 상가 분양가 → 잔액/분담금
       3) 아파트 전환 3문항 판정        4) 임대차 승계 · 상가 독립정산제
     ═══════════════════════════════════════════════════════════════════════ */
  var ST_KEY = 'sg5_store_calc_v1';
  var ST = {
    step: 1,
    asset: 0, ratio: 100,
    floor: '1층', front: 0, area: 0, price: 0,
    q1: '', q2: '', q3: '',
    lease: 0, indep: 0
  };
  function stLoad() {
    try {
      var d = JSON.parse(LSget(ST_KEY, 'null'));
      if (d && typeof d === 'object') {
        ['step', 'asset', 'ratio', 'floor', 'front', 'area', 'price', 'q1', 'q2', 'q3', 'lease', 'indep'].forEach(function (k) {
          if (d[k] != null) ST[k] = d[k];
        });
      }
    } catch (e) {}
    if (!ST.ratio) ST.ratio = 100;
    if (!ST.floor) ST.floor = '1층';
    ST.step = clamp(Number(ST.step) || 1, 1, 4);
  }
  function stSave() {
    LSset(ST_KEY, JSON.stringify({
      step: ST.step, asset: ST.asset, ratio: ST.ratio, floor: ST.floor, front: ST.front,
      area: ST.area, price: ST.price, q1: ST.q1, q2: ST.q2, q3: ST.q3, lease: ST.lease, indep: ST.indep
    }));
  }
  function stRight() { return Math.round((Number(ST.asset) || 0) * (Number(ST.ratio) || 0) / 100); }
  function stGap() { return Math.round((Number(ST.price) || 0) - stRight()); }

  function stStepHtml(n, label) {
    return '<button type="button" data-st="' + n + '"><b>' + n + '</b>' + esc(label) + '</button>';
  }

  function stVerdict() {
    var ans = [ST.q1, ST.q2, ST.q3];
    var no = ans.filter(function (a) { return a === 'n'; }).length;
    var unknown = ans.filter(function (a) { return a !== 'y' && a !== 'n'; }).length;
    if (no > 0) {
      return {
        cls: 'is-no', k: '판정', v: '어려움',
        d: '“아니오”가 ' + no + '개 있습니다. 상가를 유지하시거나 조합에 예외 기준이 있는지 먼저 확인하세요.'
      };
    }
    if (unknown > 0) {
      return {
        cls: 'is-warn', k: '판정', v: '조합 확인 필요',
        d: '아직 답하지 않은 문항이 ' + unknown + '개입니다. 세 문항이 모두 “예”여야 “가능”으로 볼 수 있습니다.'
      };
    }
    return {
      cls: 'is-ok', k: '판정', v: '가능 (조건부)',
      d: '세 문항이 모두 “예”입니다. 그래도 실제 전환은 <b>정관과 관리처분계획(안)</b>이 기준입니다.'
    };
  }

  function stResultHtml() {
    var right = stRight(), gap = stGap();
    return ''
      + '<div class="v237-out">'
      + '  <div class="v237-out-h">' + ico('i-calc', 13) + '새 상가 권리가액 (감정가 × 비례율)</div>'
      + '  <p class="v237-out-v" id="v237StRight">' + eok(right) + ' 원</p>'
      + '  <p class="v237-out-s">종전 상가 감정가 ' + eok(ST.asset) + ' 원 × 비례율 ' + (Number(ST.ratio) || 0) + '%</p>'
      + '</div>'
      + '<div class="v237-out">'
      + '  <div class="v237-out-h">' + ico('i-tag', 13) + (gap >= 0 ? '내가 낼 분담금' : '내가 받을 환급금') + '</div>'
      + '  <p class="v237-out-v ' + (gap >= 0 ? 'is-up' : 'is-down') + '" id="v237StGap">' + eok(Math.abs(gap)) + ' 원</p>'
      + '  <p class="v237-out-s">' + (ST.price
        ? '새 상가 분양가 ' + eok(ST.price) + ' 원 − 권리가액 ' + eok(right) + ' 원'
        : '2단계에서 희망 호실 분양가를 넣으면 계산됩니다') + '</p>'
      + '</div>';
  }

  function stPaint() {
    var root = $('sg5StoreOwnerCalc');
    if (!root) return;
    $$('.v237-steps button', root).forEach(function (b) {
      b.classList.toggle('is-on', Number(b.getAttribute('data-st')) === ST.step);
    });
    $$('.v237-step', root).forEach(function (s) {
      s.classList.toggle('is-on', Number(s.getAttribute('data-step')) === ST.step);
    });
    var a1 = $('v237StAssetVal');
    if (a1) a1.textContent = eok(stRight()) + ' 원';
    var a2 = $('v237StRatioVal');
    if (a2) a2.textContent = (Number(ST.ratio) || 0) + '%';
    var r = $('v237StRight');
    if (r) r.textContent = eok(stRight()) + ' 원';
    var g = $('v237StGap');
    if (g) {
      var gap = stGap();
      g.textContent = eok(Math.abs(gap)) + ' 원';
      g.className = 'v237-out-v ' + (gap >= 0 ? 'is-up' : 'is-down');
      var head = g.parentNode.querySelector('.v237-out-h');
      if (head) head.innerHTML = ico('i-tag', 13) + (gap >= 0 ? '내가 낼 분담금' : '내가 받을 환급금');
      var sub = g.parentNode.querySelector('.v237-out-s');
      if (sub) sub.textContent = ST.price ? ('새 상가 분양가 ' + eok(ST.price) + ' 원 − 권리가액 ' + eok(stRight()) + ' 원') : '2단계에서 희망 호실 분양가를 넣으면 계산됩니다';
    }
    ['q1', 'q2', 'q3'].forEach(function (k) {
      $$('[data-stq="' + k + '"]', root).forEach(function (b) {
        b.classList.toggle('is-on', b.getAttribute('data-v') === ST[k]);
      });
    });
    var v = $('v237StVerdict');
    if (v) {
      var vd = stVerdict();
      v.className = 'v237-verdict ' + vd.cls;
      v.innerHTML = '<div class="k">' + esc(vd.k) + '</div><div class="v">' + esc(vd.v) + '</div><div class="d">' + vd.d + '</div>';
    }
    var lease = $('v237StLease'), indep = $('v237StIndep');
    if (lease) { lease.classList.toggle('is-on', !!ST.lease); lease.setAttribute('aria-checked', ST.lease ? 'true' : 'false'); }
    if (indep) { indep.classList.toggle('is-on', !!ST.indep); indep.setAttribute('aria-checked', ST.indep ? 'true' : 'false'); }
    var indepNote = $('v237StIndepNote');
    if (indepNote) {
      indepNote.innerHTML = ST.indep
        ? '<b>채택</b>으로 두셨습니다. 상가 분양 손익은 <b>상가 조합원끼리</b>, 아파트는 아파트 조합원끼리 정산합니다.'
        : '<b>미채택</b> 상태입니다. 상가 손익이 전체 사업비에 섞여 정산될 수 있습니다.';
    }
    var leaseNote = $('v237StLeaseNote');
    if (leaseNote) {
      leaseNote.textContent = ST.lease ? '임대차 승계 3줄을 확인하셨습니다. 보증금·권리금 정산은 별도 협의입니다.' : '아직 확인 전입니다. 4단계의 3줄을 읽고 체크해 주세요.';
    }
  }

  function stBind() {
    var root = $('sg5StoreOwnerCalc');
    if (!root || root.__stb) return;
    root.__stb = 1;

    root.addEventListener('click', function (e) {
      var step = e.target.closest('[data-st]');
      if (step) { ST.step = clamp(Number(step.getAttribute('data-st')), 1, 4); stSave(); stPaint(); buzz(6); return; }
      var q = e.target.closest('[data-stq]');
      if (q) {
        var k = q.getAttribute('data-stq'), v = q.getAttribute('data-v');
        ST[k] = (ST[k] === v) ? '' : v;
        stSave(); stPaint(); buzz(6);
        return;
      }
      if (e.target.closest('#v237StLease')) { ST.lease = ST.lease ? 0 : 1; stSave(); stPaint(); buzz(8); return; }
      if (e.target.closest('#v237StIndep')) { ST.indep = ST.indep ? 0 : 1; stSave(); stPaint(); buzz(8); return; }
      if (e.target.closest('#v237StReset')) {
        ST.step = 1; ST.asset = 0; ST.ratio = 100; ST.price = 0; ST.area = 0; ST.front = 0;
        ST.q1 = ''; ST.q2 = ''; ST.q3 = ''; ST.lease = 0; ST.indep = 0;
        stSave();
        var a = $('v237StAsset'); if (a) a.value = '';
        var p = $('v237StPrice'); if (p) p.value = '';
        var ar = $('v237StArea'); if (ar) ar.value = '';
        var fr = $('v237StFront'); if (fr) fr.value = '';
        stPaint(); toast('입력값을 지웠습니다');
      }
    });

    root.addEventListener('input', function (e) {
      var t = e.target;
      if (t.id === 'v237StAsset') { ST.asset = fmtWonInput(t); stSave(); stPaint(); return; }
      if (t.id === 'v237StPrice') { ST.price = fmtWonInput(t); stSave(); stPaint(); return; }
      if (t.id === 'v237StArea') { ST.area = Number(String(t.value).replace(/[^0-9.]/g, '')) || 0; stSave(); return; }
      if (t.id === 'v237StFront') { ST.front = Number(String(t.value).replace(/[^0-9.]/g, '')) || 0; stSave(); return; }
      if (t.id === 'v237StRatio') { ST.ratio = clamp(Number(t.value) || 0, 50, 150); stSave(); stPaint(); }
    });
    root.addEventListener('change', function (e) {
      if (e.target.id === 'v237StFloor') { ST.floor = e.target.value || '1층'; stSave(); }
    });
    stPaint();
  }

  function buildStore() {
    var sec = $('sg5StoreOwnerCalc');
    if (sec) { stBind(); return; }
    sec = document.createElement('section');
    sec.className = 'section v237 v185';
    sec.id = 'sg5StoreOwnerCalc';
    sec.setAttribute('data-sg5-numskip', '1');
    sec.setAttribute('aria-labelledby', 'v237StT');
    sec.style.scrollMarginTop = '104px';
    sec.innerHTML = ''
      + '<span class="section-kicker">' + ico('i-tag', 14) + '상가·근생 계산</span>'
      + '<h2 id="v237StT">상가는 주택과 계산이 다릅니다</h2>'
      + '<p class="section-desc">FAQ 50의 문장 그대로 — “상가는 주택과 별도로 평가·분양합니다.” 종전 상가 감정가를 권리가액으로 바꾸고, 새 상가 분양가와의 차액을 확인합니다.</p>'
      + '<div class="v237-store-banner">' + ico('i-tag', 14) + '상가(근생) 소유자 전용 · 주택 계산기와 숫자를 섞지 않습니다</div>'
      + '<div class="v237-steps" role="tablist" aria-label="상가 계산 4단계">'
      + stStepHtml(1, '권리가액') + stStepHtml(2, '분양·잔액') + stStepHtml(3, '아파트 전환') + stStepHtml(4, '임대차·정산')
      + '</div>'

      /* 1단계 */
      + '<div class="v237-card v237-step is-on" data-step="1">'
      + '  <h3>' + ico('i-ruler', 15) + '1) 종전 상가 감정가 → 새 상가 권리가액</h3>'
      + '  <p class="v237-sub">감정평가서에 적힌 <b>종전 상가 감정가</b>를 그대로 넣으세요. 권리가액 = 감정가 × 비례율입니다.</p>'
      + '  <div class="v237-field"><label for="v237StAsset">종전 상가 감정가 <small>원</small></label>'
      + '    <div class="v237-in"><input id="v237StAsset" type="text" inputmode="numeric" autocomplete="off" placeholder="예: 320,000,000"><span>원</span></div>'
      + '    <p class="v237-cap">감정평가서의 총액(토지+건물) 기준입니다.</p></div>'
      + '  <div class="v237-field"><label for="v237StRatio">비례율 <small>%</small></label>'
      + '    <div class="v237-in"><input id="v237StRatio" type="range" min="50" max="150" step="0.5" value="100"><span id="v237StRatioVal">100%</span></div>'
      + '    <p class="v237-cap">관리처분계획(안)의 비례율을 넣으세요. 모르면 100%로 두고 보세요 — 여기서는 <b>가정값</b>입니다.</p></div>'
      + '  <div class="v237-out"><div class="v237-out-h">' + ico('i-calc', 13) + '새 상가 권리가액</div><p class="v237-out-v" id="v237StAssetVal">0 원</p>'
      + '    <p class="v237-out-s">주택 권리가액과 <b>합산하지 않습니다.</b> 상가는 상가끼리 계산합니다.</p></div>'
      + '  <div class="v237-row" style="margin-top:10px"><button type="button" class="v237-btn is-main" data-st="2">2단계로 →</button></div>'
      + '</div>'

      /* 2단계 */
      + '<div class="v237-card v237-step" data-step="2">'
      + '  <h3>' + ico('i-buildings', 15) + '2) 새 상가 희망 호실 → 잔액·분담금</h3>'
      + '  <p class="v237-sub">상가 분양가는 <b>층·전면 폭·면적</b>으로 달라집니다. 조합이 공개한 분양가를 넣으세요.</p>'
      + '  <div class="v237-field"><label for="v237StFloor">희망 호실 층</label>'
      + '    <div class="v237-in"><select id="v237StFloor">'
      + '      <option>1층</option><option>2층</option><option>3층 이상</option><option>지하</option>'
      + '    </select></div></div>'
      + '  <div class="v237-field"><label for="v237StFront">전면 폭 <small>m · 모르면 비워 두세요</small></label>'
      + '    <div class="v237-in"><input id="v237StFront" type="text" inputmode="decimal" autocomplete="off" placeholder="예: 6.5"><span>m</span></div></div>'
      + '  <div class="v237-field"><label for="v237StArea">전용 면적 <small>㎡ · 모르면 비워 두세요</small></label>'
      + '    <div class="v237-in"><input id="v237StArea" type="text" inputmode="decimal" autocomplete="off" placeholder="예: 42.5"><span>㎡</span></div></div>'
      + '  <div class="v237-field"><label for="v237StPrice">새 상가 분양가 <small>원</small></label>'
      + '    <div class="v237-in"><input id="v237StPrice" type="text" inputmode="numeric" autocomplete="off" placeholder="예: 480,000,000"><span>원</span></div></div>'
      + stResultHtml()
      + '  <div class="v237-row" style="margin-top:10px"><button type="button" class="v237-btn" data-st="1">← 1단계</button><button type="button" class="v237-btn is-main" data-st="3">3단계 →</button></div>'
      + '</div>'

      /* 3단계 */
      + '<div class="v237-card v237-step" data-step="3">'
      + '  <h3>' + ico('i-shuffle', 15) + '3) 아파트 전환 가능?</h3>'
      + '  <p class="v237-sub">세 문항에 답하면 <b>가능 · 조합 확인 필요 · 어려움</b>으로 나눠 보여 드립니다. 판정은 참고용입니다.</p>'
      + '  <div class="v237-q"><div class="v237-q-t"><i>1</i>종전 상가 가액이 <b>최소 아파트 분양가(59타입 4억 5,000만 원)</b> 이상인가요?</div>'
      + '    <div class="v237-q-row">'
      + '      <button type="button" data-stq="q1" data-v="y">예</button><button type="button" data-stq="q1" data-v="n">아니오</button><button type="button" data-stq="q1" data-v="?">모름</button>'
      + '    </div></div>'
      + '  <div class="v237-q"><div class="v237-q-t"><i>2</i>새 단지 상가에 <b>남는 호실(미분양)</b>이 있나요?</div>'
      + '    <div class="v237-q-row">'
      + '      <button type="button" data-stq="q2" data-v="y">예</button><button type="button" data-stq="q2" data-v="n">아니오</button><button type="button" data-stq="q2" data-v="?">모름</button>'
      + '    </div></div>'
      + '  <div class="v237-q"><div class="v237-q-t"><i>3</i>정관에 <b>상가 조합원의 주택 전환</b> 조항이 있나요?</div>'
      + '    <div class="v237-q-row">'
      + '      <button type="button" data-stq="q3" data-v="y">예</button><button type="button" data-stq="q3" data-v="n">아니오</button><button type="button" data-stq="q3" data-v="?">모름</button>'
      + '    </div></div>'
      + '  <div class="v237-verdict" id="v237StVerdict"></div>'
      + '  <p class="v237-fixed">정관 확인 — 전환 가능 여부·정산 기준은 <b>조합 정관</b>과 총회 결의가 최종 기준입니다. 이 화면은 판단을 돕는 참고값입니다.</p>'
      + '  <div class="v237-row" style="margin-top:10px"><button type="button" class="v237-btn" data-st="2">← 2단계</button><button type="button" class="v237-btn is-main" data-st="4">4단계 →</button></div>'
      + '</div>'

      /* 4단계 */
      + '<div class="v237-card v237-step" data-step="4">'
      + '  <h3>' + ico('i-doc', 15) + '4) 임대차 승계 · 상가 독립정산제</h3>'
      + '  <p class="v237-sub">상가는 <b>임차인</b>이 있는 채로 넘어가는 경우가 많아, 승계 조건이 곧 내 손익입니다.</p>'
      + '  <ul class="v237-le3">'
      + '    <li><b>①</b><span>기존 임차인의 계약은 새 상가로 <b>승계 협의</b>합니다. 임대차계약서·확정일자를 챙기세요.</span></li>'
      + '    <li><b>②</b><span>보증금·권리금은 승계와 별도로 <b>정산</b>합니다. 금액과 시점을 문서로 남기세요.</span></li>'
      + '    <li><b>③</b><span>명도 시점은 <b>준공·입주 일정</b>과 맞물립니다. 이주·철거 일정과 함께 확인하세요.</span></li>'
      + '  </ul>'
      + '  <button type="button" class="v237-sw" id="v237StLease" role="checkbox" aria-checked="false">'
      + '    <span class="v237-sw-t"><b>임대차 승계 3줄 확인</b><small id="v237StLeaseNote">아직 확인 전입니다.</small></span><span class="knob" aria-hidden="true"></span>'
      + '  </button>'
      + '  <button type="button" class="v237-sw" id="v237StIndep" role="checkbox" aria-checked="false">'
      + '    <span class="v237-sw-t"><b>상가 독립정산제 채택</b><small>상가 손익을 상가끼리 정산하는 방식</small></span><span class="knob" aria-hidden="true"></span>'
      + '  </button>'
      + '  <div class="v237-note" id="v237StIndepNote"></div>'
      + '  <p class="v237-fixed">세무 판단 금지 — 양도세·부가세·취득세는 이 화면에서 계산하지 않습니다. <b>세무사 확인</b>이 필요합니다.</p>'
      + '  <div class="v237-row" style="margin-top:10px"><button type="button" class="v237-btn" data-st="3">← 3단계</button><button type="button" class="v237-btn" id="v237StReset">입력 지우기</button></div>'
      + '</div>'
      + '<p class="v237-cap">근거 · FAQ 50 “상가 조합원은 어떻게 분양받나요”(상가는 주택과 별도로 평가·분양, 차액은 분담금·환급금으로 정산), 상가 독립정산제 설명, 설계변경안의 “2·3BL 상가 비율 10%→3%”. 입력값은 <b>이 기기에만</b> 저장되고 서버로 보내지 않습니다.</p>';
    place(sec, $('calc') || $('rightValueCalc'));
    stLoad();
    var a = $('v237StAsset'); if (a && ST.asset) a.value = Number(ST.asset).toLocaleString('ko-KR');
    var p = $('v237StPrice'); if (p && ST.price) p.value = Number(ST.price).toLocaleString('ko-KR');
    var ar = $('v237StArea'); if (ar && ST.area) ar.value = String(ST.area);
    var fr = $('v237StFront'); if (fr && ST.front) fr.value = String(ST.front);
    var ra = $('v237StRatio'); if (ra) ra.value = String(ST.ratio || 100);
    var fl = $('v237StFloor'); if (fl && ST.floor) fl.value = ST.floor;
    stBind();
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑨ 유리 농도 슬라이더 — 설정 › 유리 질감 (Liquid Glass 2)
     ─ 값 하나로 상단바·탭바·캡슐·검색창·토스트의 유리 표면이 함께 움직입니다.
       기본값(50)은 지금 화면과 같습니다. 큰손 모드에서는 최소값을 제한합니다.
     ═══════════════════════════════════════════════════════════════════════ */
  var GL_KEY = 'sg5_glass_v1';
  var GL = { v: 50, contrast: 0 };

  function glLoad() {
    try {
      var d = JSON.parse(LSget(GL_KEY, 'null'));
      if (d && typeof d === 'object') {
        GL.v = (d.v == null) ? 50 : clamp(Number(d.v) || 0, 0, 100);
        GL.contrast = d.c ? 1 : 0;
      }
    } catch (e) {}
  }
  function glMin() {
    return document.documentElement.getAttribute('data-bighand') === '1' ? 30 : 0;
  }
  function glApply() {
    var html = document.documentElement;
    var v = clamp(GL.v, glMin(), 100);
    if (v !== GL.v) GL.v = v;
    /* 0~50 → 투명도(알파 0.42~1.0), 50~100 → 틴트(0~0.5) */
    var alpha = v <= 50 ? (0.42 + (v / 50) * 0.58) : 1;
    var tint = v <= 50 ? 0 : ((v - 50) / 50) * 0.5;
    if (GL.contrast) alpha = Math.max(alpha, 0.72);
    var dark = html.getAttribute('data-theme') === 'dark';
    var tr = dark ? '56,189,248' : '14,165,233';
    var blurPx = v <= 50 ? Math.round((50 - v) / 50 * 18) : 0;
    if (GL.contrast) blurPx = Math.max(blurPx, 18);
    html.style.setProperty('--sg5-glass-alpha', alpha.toFixed(3));
    html.style.setProperty('--sg5-glass-tint', tint.toFixed(3));
    html.style.setProperty('--sg5-glass-tint-clr', 'rgba(' + tr + ',' + tint.toFixed(3) + ')');
    html.style.setProperty('--sg5-glass-blur', blurPx + 'px');
    if (v !== 50 || GL.contrast) html.setAttribute('data-sg5-glass', '1');
    else html.removeAttribute('data-sg5-glass');
    if (GL.contrast) html.setAttribute('data-sg5-contrast', '1');
    else html.removeAttribute('data-sg5-contrast');
    /* 미리보기 카드 */
    var prev = $('v237GlassPrevFill');
    if (prev) {
      var base = dark ? '6,20,40' : '255,255,255';
      var tintLayer = 'rgba(' + tr + ',' + tint.toFixed(3) + ')';
      prev.style.background = 'linear-gradient(' + tintLayer + ',' + tintLayer + '),rgba(' + base + ',' + alpha.toFixed(3) + ')';
    }
    var val = $('v237GlassVal');
    if (val) {
      val.textContent = v === 50 ? '기본' : (v < 50 ? '투명 ' + Math.round((50 - v) / 50 * 100) + '%' : '틴트 ' + Math.round((v - 50) / 50 * 100) + '%');
    }
    var rng = $('v237GlassRange');
    if (rng && String(rng.value) !== String(v)) rng.value = String(v);
    var cs = $('v237GlassContrast');
    if (cs) { cs.classList.toggle('is-on', !!GL.contrast); cs.setAttribute('aria-checked', GL.contrast ? 'true' : 'false'); }
  }
  function glSave() { LSset(GL_KEY, JSON.stringify({ v: GL.v, c: GL.contrast })); }

  function injectGlassSettings() {
    var backdrop = $('sg5SettingsBackdrop');
    if (!backdrop || $('v237GlassBox')) { glApply(); return; }
    var target = null;
    $$('.sg5-set-sec', backdrop).forEach(function (s) {
      var l = s.querySelector('.sg5-set-label');
      if (!target && l && /화면/.test(l.textContent || '')) target = s;
    });
    if (!target) target = backdrop.querySelector('.sg5-set-in');
    if (!target) return;

    var box = document.createElement('div');
    box.id = 'v237GlassBox';
    box.className = 'v237-glass-box';
    box.innerHTML = ''
      + '<div class="sg5-set-row v237-glass-row">'
      + '  <div class="v237-glass-row-t"><svg class="sg5-set-ic"><use href="#i-crystal"></use></svg>유리 질감<span class="v237-glass-val" id="v237GlassVal">기본</span></div>'
      + '  <p class="v237-glass-sub">상단바·탭바·요약 캡슐의 유리를 <b>아주 투명</b>하게 하거나 <b>색 틴트</b>로 바꿉니다.</p>'
      + '  <input type="range" id="v237GlassRange" min="0" max="100" step="1" value="' + GL.v + '" aria-label="유리 질감 — 투명에서 틴트까지">'
      + '  <div class="v237-glass-scale"><span>아주 투명</span><span>기본</span><span>색 틴트</span></div>'
      + '  <div class="v237-glass-prev" aria-hidden="true"><i id="v237GlassPrevFill">미리보기</i></div>'
      + '  <p class="v237-glass-note">투명하게 할수록 뒤를 흐리게 해 글자가 묻히지 않게 합니다. 큰손 모드에서는 너무 투명하게 내려가지 않습니다.</p>'
      + '</div>'
      + '<button type="button" class="sg5-set-row" id="v237GlassContrastRow">'
      + '  <svg class="sg5-set-ic"><use href="#i-eye"></use></svg>'
      + '  <span class="sg5-set-row-t">대비 강화<span class="sg5-set-sub">유리를 투명하게 해도 글자가 또렷하게</span></span>'
      + '  <span class="sg5-switch" id="v237GlassContrast"></span>'
      + '</button>';

    var anchor = $('v234SetRows') || $('sg5SetThemeRow');
    if (anchor && anchor.parentNode === target) {
      if (anchor.id === 'v234SetRows') target.insertBefore(box, anchor);
      else target.insertBefore(box, anchor.nextSibling);
    } else target.appendChild(box);

    var rng = $('v237GlassRange');
    if (rng) {
      rng.addEventListener('input', function () {
        var raw = Number(rng.value);
        var mn = glMin();
        if (raw < mn) { raw = mn; rng.value = String(mn); }
        GL.v = raw;
        glApply();
      });
      rng.addEventListener('change', function () { glSave(); buzz(8); });
    }
    var row = $('v237GlassContrastRow');
    if (row) row.addEventListener('click', function () {
      GL.contrast = GL.contrast ? 0 : 1;
      glSave(); glApply(); buzz(8);
    });
    glApply();
  }

  function hookSettings() {
    if (window.__sg5v237SetHook) return;
    window.__sg5v237SetHook = 1;
    var orig = window.sg5OpenSettings;
    if (typeof orig === 'function') {
      window.sg5OpenSettings = function () {
        try { injectGlassSettings(); } catch (e) {}
        return orig.apply(this, arguments);
      };
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     조립 · 부팅
     ═══════════════════════════════════════════════════════════════════════ */
  function safe(name, fn) {
    try { fn(); } catch (e) { if (window.console && console.warn) console.warn('[v237] ' + name, e && e.message); }
  }
  function boot() {
    safe('css', injectCss);
    safe('glass-load', glLoad);
    safe('glass', glApply);
    safe('agenda', buildAgenda);
    safe('sun', buildSun);
    safe('delay', buildDelay);
    safe('store', buildStore);
    safe('glass-settings', injectGlassSettings);
    safe('sethook', hookSettings);
  }
  function relax() {
    safe('agenda', buildAgenda);
    safe('sun', buildSun);
    safe('delay', buildDelay);
    safe('store', buildStore);
    safe('glass', glApply);
    safe('glass-settings', injectGlassSettings);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 300); });
  else setTimeout(boot, 300);
  [900, 1800, 3200, 5200].forEach(function (ms) { setTimeout(relax, ms); });

  /* 테마·큰손 모드가 바뀌면 유리 색도 함께 바뀐다 */
  if (window.MutationObserver) {
    try {
      new MutationObserver(function () { glApply(); })
        .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-bighand'] });
    } catch (e) {}
  }

  window.addEventListener('resize', function () {
    clearTimeout(window.__sg5v237Rz);
    window.__sg5v237Rz = setTimeout(function () { safe('resize', glApply); }, 200);
  });

  window.SG5V237 = {
    version: V,
    agenda: function () { return { ok: AG.ok, items: AG_ITEMS.length }; },
    sun: SUN,
    delay: function () { return DM_STAGES.map(function (s) { return { k: s.k, a: s.a, b: s.b, avg: s.avg, n: s.n }; }); },
    store: function () { return { right: stRight(), gap: stGap(), verdict: stVerdict().v }; },
    glass: function () { return { v: GL.v, contrast: GL.contrast, attr: document.documentElement.getAttribute('data-sg5-glass') }; }
  };
})();
