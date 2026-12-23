/* ═══════════════════════════════════════════════════════════════════════════
   v260 · R6 2차 — 승계 · 세입자 · 살 곳 · 창구
   ───────────────────────────────────────────────────────────────────────────
   ① 조합원 지위 승계      #sg5Succession   (#taxDiagnosis 바로 뒤 · 사업·계산 › 내 돈 계산)
   ② 세입자 몫             #sg5TenantComp   (#sg5LeaseLog 바로 뒤)
   ③ 이주 4년, 어디서 살까 #sg5TempHome     (#movePrep 바로 뒤)
   ④ 막혔을 때 창구 4단계  #sg5HelpPath     (#infoRequest 바로 뒤 · 자료·투표)
   ───────────────────────────────────────────────────────────────────────────
   · 새 api/*.js 없음. 서버로 보내는 입력 없음(계산은 화면에서만).
   · 숫자는 1차 배치의 window.SG5Num 규칙(억/만·%)을 그대로 쓴다.
   · 근거: 도시정비법 §39·§116·§117, 토지보상법 시행규칙 §54·§55·별표 4.
     금액·자격은 공고문이 정하는 값이라 **하드코딩하지 않고 입력칸**으로 둔다.
   · 기존 섹션·id는 건드리지 않고 새 섹션만 덧붙인다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v260) return;
  window.__sg5v260 = 1;

  var D = document;
  var ASOF = '2026-12-09';

  /* ── 도구 ─────────────────────────────────────────────────────────────── */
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
  function safe(tag, fn) {
    try { return fn(); } catch (e) { if (window.console && console.warn) console.warn('[v260] ' + tag, e && e.message); }
  }
  function haptic(ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 6); } catch (e) {} }
  function n0(v) { return (Math.round(Number(v) || 0)).toLocaleString(); }

  /* 금액 — 1차 배치 숫자 규칙과 같은 모양(억/만)으로, 원 단위 입력을 받는다 */
  function wonWon(v) {
    var n = Math.round(Number(v) || 0);
    var neg = n < 0; n = Math.abs(n);
    var out;
    if (n >= 100000000) {
      var e = Math.floor(n / 100000000), m = Math.round((n % 100000000) / 10000);
      out = e.toLocaleString() + '억' + (m ? ' ' + m.toLocaleString() + '만' : '');
    } else if (n >= 10000) {
      out = Math.round(n / 10000).toLocaleString() + '만';
    } else {
      out = n.toLocaleString();
    }
    return (neg ? '-' : '') + out + ' 원';
  }
  function wonMan(v) {                       /* "1,530만" — 카드 큰 숫자 */
    var n = Math.round(Number(v) || 0);
    var neg = n < 0; n = Math.abs(n);
    var m = Math.round(n / 10000);
    var e = Math.floor(m / 10000), r = m % 10000;
    var out;
    if (e && r) out = e.toLocaleString() + '억 ' + r.toLocaleString() + '만';
    else if (e) out = e.toLocaleString() + '억';
    else out = r.toLocaleString() + '만';
    return (neg ? '-' : '') + out;
  }
  function jump(id) {
    if (typeof window.sg5JumpTo === 'function') { try { window.sg5JumpTo(id); return; } catch (e) {} }
    var el = $(id);
    if (el) { try { el.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e2) { el.scrollIntoView(); } }
  }
  function numVal(el) {
    if (!el) return 0;
    var v = parseInt(String(el.value == null ? '' : el.value).replace(/[^0-9]/g, ''), 10);
    return isFinite(v) ? v : 0;
  }
  function fillNum(el, v) {
    if (!el) return;
    el.value = v ? Number(v).toLocaleString() : '';
  }
  function lsGet(k, d) { try { var s = localStorage.getItem(k); return s ? JSON.parse(s) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* 토스트 — v254 것과 같은 문법, 없으면 만든다 */
  function toast(msg) {
    var el = $('sg5V260Toast');
    if (!el) {
      el = mk('div', 'sg5a-toast');
      el.id = 'sg5V260Toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      D.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(window.__sg5v260Tt);
    window.__sg5v260Tt = setTimeout(function () { el.classList.remove('is-on'); }, 2600);
  }
  function copyText(text) {
    function legacy() {
      try {
        var ta = D.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed'; ta.style.opacity = '0';
        D.body.appendChild(ta); ta.select();
        var ok = D.execCommand('copy');
        D.body.removeChild(ta);
        return ok;
      } catch (e) { return false; }
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        var p = navigator.clipboard.writeText(text);
        if (p && p.then) p.then(null, legacy);
        return true;
      }
    } catch (e) {}
    return legacy();
  }

  /* ═══ 스타일 ═══════════════════════════════════════════════════════════ */
  var CSS = `
/* ── 공통 ───────────────────────────────────────────────────────────────── */
html:root body .v260-card{
  margin: 10px 0 0; padding: 14px 13px 12px; border-radius: 18px; position: relative;
  border: 1px solid var(--v5-line, rgba(15,23,42,.1)); background: var(--v5-bg, #fff);
}
html[data-theme="dark"] body .v260-card{ background: var(--v5-bg, #12161C); border-color: rgba(255,255,255,.1); }
html:root body .v260-badge{
  display: inline-flex; align-items: center; height: 19px; padding: 0 7px; margin-left: 6px;
  border-radius: 999px; font-size: .52rem; font-weight: 900; letter-spacing: -.01em; vertical-align: 2px;
  background: rgba(192,90,33,.12); border: 1px solid rgba(192,90,33,.26); color: #A64C1A;
}
html[data-theme="dark"] body .v260-badge{ color: #FFB48A; background: rgba(255,180,138,.12); border-color: rgba(255,180,138,.24); }
html:root body .v260-badge.is-law{ background: rgba(22,136,240,.1); border-color: rgba(22,136,240,.22); color: #1266c4; }
html[data-theme="dark"] body .v260-badge.is-law{ color: #BFE0FF; background: rgba(95,176,255,.13); border-color: rgba(95,176,255,.26); }
html:root body .v260-lbl{
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  margin: 12px 0 5px; font-size: .6rem; font-weight: 900; letter-spacing: -.02em; color: var(--v5-sub, #54657c);
}
html:root body .v260-lbl em{ font-style: normal; font-size: .54rem; font-weight: 800; color: #9AA4B0; }
html:root body .v260-seg{
  display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 3px; padding: 3px;
  border-radius: 11px; background: rgba(120,120,128,.14);
}
html[data-theme="dark"] body .v260-seg{ background: rgba(120,120,128,.26); }
html:root body .v260-seg button{
  min-height: 34px; padding: 0 4px; border: 0; border-radius: 9px; background: transparent;
  font: inherit; font-size: .62rem; font-weight: 800; letter-spacing: -.03em; color: var(--v5-sub, #4E5968);
  cursor: pointer; -webkit-tap-highlight-color: transparent; white-space: nowrap;
}
html:root body .v260-seg button.on{
  background: #fff; color: #0F172A; font-weight: 900; box-shadow: 0 1px 3px rgba(17,24,39,.16);
}
html[data-theme="dark"] body .v260-seg button.on{ background: #4A5461; color: #fff; }
html:root body .v260-seg button:disabled{ opacity: .45; }
html:root body .v260-fields{ display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-top: 4px; }
html:root body .v260-fields .full{ grid-column: 1 / -1; }
html:root body .v260-f{ display: flex; flex-direction: column; gap: 3px; min-width: 0; }
html:root body .v260-f label{ font-size: .56rem; font-weight: 800; color: var(--v5-sub, #54657c); letter-spacing: -.02em; }
html:root body .v260-f label em, html:root body .v260-f-l em{ font-style: normal; font-weight: 700; color: #9AA4B0; }
html:root body .v260-f-l{ display:block; font-size:.56rem; font-weight:800; color: var(--v5-sub,#54657c); letter-spacing:-.02em; margin-bottom:3px; }
html:root body .v260-f input, html:root body .v260-f select{
  width: 100%; min-width: 0; height: 38px; padding: 0 10px; border-radius: 10px;
  border: 1px solid var(--v5-line, rgba(15,23,42,.14)); background: var(--v5-soft, #F7F9FC);
  color: var(--v5-ink, #0f172a); font-family: inherit; font-size: .74rem; font-weight: 800;
  letter-spacing: -.02em; font-variant-numeric: tabular-nums; -webkit-appearance: none; appearance: none;
}
html:root body .v260-f select{ height: 44px; min-height: 44px; }
html[data-theme="dark"] body .v260-f input, html[data-theme="dark"] body .v260-f select{
  background: #1B2027; border-color: rgba(255,255,255,.12); color: #E8EEF6;
}
html:root body .v260-f input::placeholder{ font-weight: 700; color: #A8B2BE; }
html:root body .v260-mini{
  display: inline-flex; align-items: center; gap: 4px; margin-top: 6px; padding: 0 9px; min-height: 28px;
  border-radius: 999px; border: 1px dashed var(--v5-line, rgba(15,23,42,.18)); background: transparent;
  color: #0B5FBD; font: inherit; font-size: .68rem; font-weight: 900; cursor: pointer;
}
html[data-theme="dark"] body .v260-mini{ color: #7FB9FF; }
html:root body .v260-note{
  margin: 8px 0 0; font-size: .56rem; font-weight: 700; line-height: 1.55;
  color: var(--v5-sub, #54657c); word-break: keep-all;
}
html:root body .v260-note b{ color: var(--v5-ink, #0f172a); font-weight: 900; }
html:root body .v260-link{
  display: inline-flex; align-items: center; gap: 4px; min-height: 34px; margin: 8px 6px 0 0; padding: 0 11px;
  border-radius: 999px; border: 1px solid var(--v5-line, rgba(15,23,42,.1)); background: var(--v5-soft, #f6f9fd);
  color: var(--v5-brand, #1688F0); font: inherit; font-size: .6rem; font-weight: 900; letter-spacing: -.02em; cursor: pointer;
}
html:root body .v260-link:active{ transform: scale(.985); }

/* ── ① 승계 — iOS 설정식 3단 행 ─────────────────────────────────────────── */
html:root body .v260-ios{
  margin-top: 11px; border: 1px solid var(--v5-line, rgba(15,23,42,.1)); border-radius: 14px;
  overflow: hidden; background: var(--v5-soft, #F7F9FC);
}
html[data-theme="dark"] body .v260-ios{ background: #171C23; border-color: rgba(255,255,255,.1); }
html:root body .v260-step{
  display: flex; align-items: center; gap: 9px; width: 100%; min-height: 56px;
  padding: 10px 11px; border: 0; border-top: 1px solid var(--v5-line, rgba(15,23,42,.08));
  background: transparent; font: inherit; text-align: left; cursor: pointer; color: inherit;
  -webkit-tap-highlight-color: transparent;
}
html:root body .v260-step:first-child{ border-top: 0; }
html:root body .v260-step:active{ background: rgba(120,120,128,.1); }
html[data-theme="dark"] body .v260-step{ border-top-color: rgba(255,255,255,.08); }
html:root body .v260-step-n{
  flex: 0 0 23px; width: 23px; height: 23px; border-radius: 999px; display: flex;
  align-items: center; justify-content: center; font-size: .6rem; font-weight: 900;
  background: var(--v5-brand, #1688F0); color: #fff;
}
html:root body .v260-step-n.done{ background: #1FA34A; }
html:root body .v260-step-b{ flex: 1 1 auto; min-width: 0; }
html:root body .v260-step-b b{ display: block; font-size: .74rem; font-weight: 900; letter-spacing: -.03em; color: var(--v5-ink, #0f172a); }
html:root body .v260-step-b em{ display: block; margin-top: 1px; font-style: normal; font-size: .55rem; font-weight: 700; color: var(--v5-sub, #54657c); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
html:root body .v260-pill{
  flex: 0 0 auto; display: inline-flex; align-items: center; height: 21px; padding: 0 8px;
  border-radius: 999px; font-size: .52rem; font-weight: 900; letter-spacing: -.02em;
}
html:root body .v260-pill.ok{ background: rgba(31,163,74,.12); color: #157A37; border: 1px solid rgba(31,163,74,.28); }
html:root body .v260-pill.care{ background: rgba(232,145,43,.13); color: #A5610C; border: 1px solid rgba(232,145,43,.3); }
html:root body .v260-pill.no{ background: rgba(120,120,128,.14); color: #5A6B80; border: 1px solid rgba(120,120,128,.26); }
html[data-theme="dark"] body .v260-pill.ok{ color: #7BE0A2; background: rgba(42,174,92,.16); border-color: rgba(42,174,92,.32); }
html[data-theme="dark"] body .v260-pill.care{ color: #FFC988; background: rgba(201,124,30,.18); border-color: rgba(201,124,30,.34); }
html[data-theme="dark"] body .v260-pill.no{ color: #B7C2CE; background: rgba(120,120,128,.2); border-color: rgba(120,120,128,.3); }
html:root body .v260-chev{ flex: 0 0 auto; color: #9AA4B0; font-size: 1rem; font-weight: 700; transition: transform .22s cubic-bezier(.22,1,.36,1); }
html:root body .v260-step.is-open .v260-chev{ transform: rotate(90deg); }
html:root body .v260-detail{
  padding: 2px 11px 12px; border-top: 1px dashed var(--v5-line, rgba(15,23,42,.1));
  font-size: .6rem; font-weight: 700; line-height: 1.62; color: var(--v5-sub, #54657c);
  word-break: keep-all;
}
html:root body .v260-detail[hidden]{ display: none; }
html:root body .v260-detail b{ color: var(--v5-ink, #0f172a); font-weight: 900; }
html:root body .v260-detail ul{ margin: 4px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 4px; }
html:root body .v260-detail li{ display: flex; gap: 6px; align-items: flex-start; }
html:root body .v260-detail li svg{ flex: 0 0 11px; margin-top: 3px; color: #1FA34A; }
html:root body .v260-detail .v260-taxline{ display: flex; justify-content: space-between; gap: 8px; padding: 4px 0; border-top: 1px solid var(--v5-line, rgba(15,23,42,.08)); }
html:root body .v260-detail .v260-taxline:first-of-type{ border-top: 0; }
html:root body .v260-detail .v260-taxline span{ min-width: 0; }
html:root body .v260-detail .v260-taxline b{ white-space: nowrap; }

/* ── ② 세입자 — Wallet 카드 3장 ─────────────────────────────────────────── */
html:root body .v260-wallet{ display: flex; flex-direction: column; gap: 8px; margin-top: 11px; }
html:root body .v260-w{
  position: relative; overflow: hidden; border-radius: 16px; padding: 11px 12px 12px 14px;
  border: 1px solid var(--v5-line, rgba(15,23,42,.1)); background: var(--v5-soft, #F7F9FC);
}
html[data-theme="dark"] body .v260-w{ background: #171C23; border-color: rgba(255,255,255,.1); }
html:root body .v260-w::before{ content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: #1688F0; }
html:root body .v260-w.c2::before{ background: #1FA34A; }
html:root body .v260-w.c3::before{ background: #7B6BD6; }
html:root body .v260-w-h{ display: flex; align-items: center; justify-content: space-between; gap: 8px; }
html:root body .v260-w-h b{ font-size: .66rem; font-weight: 900; letter-spacing: -.02em; color: var(--v5-ink, #0f172a); display: flex; align-items: center; gap: 5px; }
html:root body .v260-w-h span{ font-size: .5rem; font-weight: 800; color: var(--v5-sub, #54657c); }
html:root body .v260-w-v{
  margin-top: 5px; font-size: 1.42rem; font-weight: 800; letter-spacing: -.05em; line-height: 1.05;
  font-variant-numeric: tabular-nums; color: var(--v5-ink, #0f172a);
}
html:root body .v260-w-v.is-zero{ color: #9AA4B0; font-size: 1.06rem; letter-spacing: -.04em; }
html:root body .v260-w-n{ margin-top: 3px; font-size: .53rem; font-weight: 700; color: var(--v5-sub, #54657c); word-break: keep-all; }
html:root body .v260-w-in{ display: flex; align-items: center; gap: 6px; margin-top: 7px; }
html:root body .v260-w-in input{
  flex: 1 1 auto; min-width: 0; height: 34px; padding: 0 9px; border-radius: 9px;
  border: 1px solid var(--v5-line, rgba(15,23,42,.14)); background: var(--v5-bg, #fff);
  font-family: inherit; font-size: .7rem; font-weight: 800; color: var(--v5-ink, #0f172a); font-variant-numeric: tabular-nums;
}
html[data-theme="dark"] body .v260-w-in input{ background: #1B2027; border-color: rgba(255,255,255,.12); color: #E8EEF6; }
html:root body .v260-total{
  margin-top: 10px; display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 12px 13px; border-radius: 16px; color: #fff;
  background: linear-gradient(135deg, #0B63C4, #084B96);
  box-shadow: 0 8px 18px rgba(10,61,120,.18);
}
html:root body .v260-total span{ font-size: .6rem; font-weight: 800; letter-spacing: -.02em; opacity: 1; }
html:root body .v260-total b{ font-size: 1.3rem; font-weight: 800; letter-spacing: -.05em; font-variant-numeric: tabular-nums; }
html:root body .v260-total b small{ font-size: .6rem; font-weight: 800; opacity: 1; margin-left: 2px; }
html:root body .v260-tbl{ width: 100%; margin-top: 9px; border-collapse: collapse; font-size: .54rem; font-weight: 700; }
html:root body .v260-tbl th, html:root body .v260-tbl td{ padding: 5px 3px; border-top: 1px solid var(--v5-line, rgba(15,23,42,.08)); text-align: right; color: var(--v5-sub, #54657c); font-variant-numeric: tabular-nums; }
html:root body .v260-tbl th{ font-weight: 900; color: var(--v5-ink, #0f172a); }
html:root body .v260-tbl th:first-child, html:root body .v260-tbl td:first-child{ text-align: left; }
html:root body .v260-tbl tr.is-on td{ background: rgba(22,136,240,.07); color: var(--v5-ink, #0f172a); }

/* ── ③ 살 곳 — 3장 비교 ─────────────────────────────────────────────────── */
html:root body .v260-cards{ display: flex; flex-direction: column; gap: 9px; margin-top: 11px; }
html:root body .v260-hm{
  border: 1px solid var(--v5-line, rgba(15,23,42,.1)); border-radius: 16px; padding: 11px 12px;
  background: var(--v5-bg, #fff); position: relative;
}
html[data-theme="dark"] body .v260-hm{ background: #171C23; border-color: rgba(255,255,255,.1); }
html:root body .v260-hm.is-best{ border-color: rgba(31,163,74,.5); box-shadow: 0 0 0 2px rgba(31,163,74,.12); }
html:root body .v260-hm-h{ display: flex; align-items: center; justify-content: space-between; gap: 8px; }
html:root body .v260-hm-h b{ display: flex; align-items: center; gap: 6px; font-size: .74rem; font-weight: 900; letter-spacing: -.03em; color: var(--v5-ink, #0f172a); }
html:root body .v260-hm-ico{ display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 8px; background: rgba(22,136,240,.12); color: var(--v5-brand, #1688F0); }
html:root body .v260-hm-n{ font-size: .5rem; font-weight: 900; color: #157A37; background: rgba(31,163,74,.12); border: 1px solid rgba(31,163,74,.26); border-radius: 999px; padding: 2px 7px; }
html:root body .v260-hm-v{ display: flex; align-items: baseline; gap: 6px; margin-top: 7px; }
html:root body .v260-hm-v b{ font-size: 1.28rem; font-weight: 800; letter-spacing: -.05em; font-variant-numeric: tabular-nums; color: var(--v5-ink, #0f172a); }
html:root body .v260-hm-v em{ font-style: normal; font-size: .56rem; font-weight: 800; color: var(--v5-sub, #54657c); }
html:root body .v260-hm-p{ margin: 4px 0 0; font-size: .54rem; font-weight: 700; line-height: 1.55; color: var(--v5-sub, #54657c); word-break: keep-all; }
html:root body .v260-hm-f{ display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 8px; }
html:root body .v260-hm-f .full{ grid-column: 1 / -1; }
html:root body .v260-hm-f label{ display: block; font-size: .52rem; font-weight: 800; color: var(--v5-sub, #54657c); margin-bottom: 2px; }
html:root body .v260-hm-f input{
  width: 100%; min-width: 0; height: 34px; padding: 0 8px; border-radius: 9px;
  border: 1px solid var(--v5-line, rgba(15,23,42,.14)); background: var(--v5-soft, #F7F9FC);
  font-family: inherit; font-size: .68rem; font-weight: 800; color: var(--v5-ink, #0f172a); font-variant-numeric: tabular-nums;
}
html[data-theme="dark"] body .v260-hm-f input{ background: #1B2027; border-color: rgba(255,255,255,.12); color: #E8EEF6; }
html:root body .v260-scn{ display: flex; gap: 5px; margin-top: 7px; flex-wrap: wrap; }
html:root body .v260-scn span{
  font-size: .52rem; font-weight: 800; padding: 3px 7px; border-radius: 7px;
  background: var(--v5-soft, #F7F9FC); border: 1px solid var(--v5-line, rgba(15,23,42,.1)); color: var(--v5-sub, #54657c);
  font-variant-numeric: tabular-nums;
}
html:root body .v260-scn span b{ color: var(--v5-ink, #0f172a); font-weight: 900; }
html:root body .v260-concl{
  margin-top: 11px; padding: 11px 12px; border-radius: 14px;
  border: 1px solid rgba(22,136,240,.22); background: rgba(22,136,240,.07);
  font-size: .66rem; font-weight: 700; line-height: 1.55; color: var(--v5-sub, #54657c); word-break: keep-all;
}
html[data-theme="dark"] body .v260-concl{ background: rgba(95,176,255,.08); border-color: rgba(95,176,255,.22); }
html:root body .v260-concl b{ color: var(--v5-ink, #0f172a); font-weight: 900; font-size: .8rem; }
html:root body .v260-concl em{ font-style: normal; color: var(--v5-brand, #1688F0); font-weight: 900; }

/* ── ④ 창구 4단계 ───────────────────────────────────────────────────────── */
html:root body .v260-tl{ position: relative; margin-top: 12px; padding-left: 26px; }
html:root body .v260-tl::before{
  content: ""; position: absolute; left: 9px; top: 8px; bottom: 18px; width: 2px;
  background: linear-gradient(180deg, #1688F0 0%, #1688F0 62%, rgba(120,120,128,.24) 100%);
  border-radius: 2px;
}
html:root body .v260-hp{ position: relative; padding: 0 0 14px; }
html:root body .v260-hp-n{
  position: absolute; left: -26px; top: 0; width: 20px; height: 20px; border-radius: 999px;
  display: flex; align-items: center; justify-content: center; font-size: .56rem; font-weight: 900;
  background: #fff; border: 2px solid #1688F0; color: #1688F0;
}
html[data-theme="dark"] body .v260-hp-n{ background: #12161C; color: #7FC4FF; border-color: #3B9BFF; }
html:root body .v260-hp.last .v260-hp-n{ border-color: rgba(120,120,128,.5); color: #7A8797; }
html:root body .v260-hp-h{ display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
html:root body .v260-hp-t{ min-width: 0; }
html:root body .v260-hp-t b{ display: flex; align-items: center; flex-wrap: wrap; gap: 5px; font-size: .76rem; font-weight: 900; letter-spacing: -.03em; color: var(--v5-ink, #0f172a); }
html:root body .v260-hp-t em{ display: block; margin-top: 2px; font-style: normal; font-size: .54rem; font-weight: 800; color: var(--v5-brand, #1688F0); }
html:root body .v260-hp-p{ margin: 4px 0 0; font-size: .58rem; font-weight: 700; line-height: 1.6; color: var(--v5-sub, #54657c); word-break: keep-all; }
html:root body .v260-hp-p b{ color: var(--v5-ink, #0f172a); font-weight: 900; }
html:root body .v260-hp-a{ display: flex; flex-wrap: wrap; gap: 6px; margin-top: 7px; }
html:root body .v260-act{
  display: inline-flex; align-items: center; justify-content: center; gap: 5px; min-height: 36px; padding: 0 11px;
  border-radius: 10px; border: 1px solid var(--v5-line, rgba(15,23,42,.12)); background: var(--v5-bg, #fff);
  font: inherit; font-size: .58rem; font-weight: 900; letter-spacing: -.02em; color: var(--v5-brand, #1688F0);
  cursor: pointer; -webkit-tap-highlight-color: transparent;
}
html[data-theme="dark"] body .v260-act{ background: #1B2027; border-color: rgba(255,255,255,.12); color: #8FCBFF; }
html:root body .v260-act.call{
  min-width: 44px; min-height: 44px; padding: 0 13px; border: 0; color: #fff;
  background: linear-gradient(135deg, #1FA34A, #14803A); box-shadow: 0 6px 14px rgba(20,128,58,.22);
  font-size: .62rem;
}
html:root body .v260-act:active{ transform: scale(.97); }
html:root body .v260-tel{ font-variant-numeric: tabular-nums; letter-spacing: .02em; }

@media (max-width: 359px){
  html:root body .v260-fields{ grid-template-columns: 1fr; }
  html:root body .v260-hm-f{ grid-template-columns: 1fr; }
  html:root body .v260-seg button{ font-size: .56rem; }
  html:root body .v260-w-v{ font-size: 1.24rem; }
}
@media (prefers-reduced-motion: reduce){
  html:root body .v260-chev, html:root body .v260-act{ transition: none !important; }
}
`;

  function injectCss() {
    var el = $('sg5V260Css');
    if (!el) { el = mk('style'); el.id = 'sg5V260Css'; (D.head || D.documentElement).appendChild(el); }
    if (el.getAttribute('data-v') !== 'v260') { el.textContent = CSS; el.setAttribute('data-v', 'v260'); }
  }

  /* ── 섹션 틀 ─────────────────────────────────────────────────────────── */
  function newSection(id, label, title, desc, kickerIco) {
    var sec = mk('section', 'section v260 v185');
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

  function place(sec, anchor, fallbackPane) {
    if (!sec) return;
    if (anchor && anchor.parentNode) {
      if (sec.previousElementSibling !== anchor || sec.parentNode !== anchor.parentNode) {
        anchor.parentNode.insertBefore(sec, anchor.nextSibling);
      }
      return;
    }
    var pane = fallbackPane || $('biz-calc') || $('pane-biz') || $('pane-docs');
    if (pane && sec.parentNode !== pane) pane.appendChild(sec);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ① 조합원 지위 승계 — #sg5Succession
     근거: 도시정비법 §39(조합원 지위 양도 제한·예외), 사이트 FAQ(상속 취득세 특례 2.8~3.16%)
     ═══════════════════════════════════════════════════════════════════════ */
  var SUCC = { how: 'gift', who: 'spouse' };

  var WHO_LABEL = { spouse: '배우자', child: '자녀(직계비속)', parent: '부모(직계존속)', other: '그 외(형제·지인 등)' };

  function succModel() {
    var how = SUCC.how, who = SUCC.who;
    var r = { how: how, who: who, ok: 'ok', pill: '가능', headline: '', why: '', docs: [], tax: [] };

    if (how === 'inherit') {
      r.ok = 'ok'; r.pill = '가능';
      r.headline = '상속은 누구에게나 가능합니다 — 사망 후 지위가 이어집니다.';
      r.why = '상속은 법정 예외 사유라 <b>투기과열지구라도 조합원 자격이 이어집니다</b>(사이트 FAQ). '
        + '다만 상속인 전원이 협의해 <b>한 사람 앞으로</b> 승계하는 것이 보통이고, 조합 정관의 신고 기한을 지켜야 합니다.';
      r.docs = [
        '사망진단서 또는 말소된 주민등록표',
        '가족관계증명서(상속인 전원)',
        '상속인 전원의 지위승계 신고서·동의서(조합 양식)',
        '인감증명서(상속인 각각)',
        '조합원 명부 정정 요청서'
      ];
      r.tax = [
        ['취득세', '상속 특례 약 2.8~3.16% <b>(사이트 FAQ 표기)</b>'],
        ['상속세', '<b>세무사 확인</b>'],
        ['신고 기한', '취득세 6개월 이내(상속인) · 조합 정관 확인']
      ];
    } else if (how === 'gift') {
      if (who === 'spouse' || who === 'child' || who === 'parent') {
        r.ok = 'ok'; r.pill = '가능';
        r.headline = '지금은 ' + WHO_LABEL[who] + '에게 증여하는 길이 열려 있습니다.';
        r.why = '배우자·직계존비속 증여는 법이 허용한 예외입니다(도시정비법 §39). '
          + '다만 <b>조합 정관과 이사회·총회 승인 절차</b>가 있고, 증여 뒤 조합에 신고해야 합니다.';
      } else {
        r.ok = 'no'; r.pill = '제한';
        r.headline = '그 외 사람에게는 증여로 넘길 수 없습니다.';
        r.why = '조합원 지위는 원칙적으로 양도가 제한되고(도시정비법 §39), 예외는 <b>상속·배우자·직계존비속 증여</b>뿐입니다. '
          + '형제·지인·법인에 넘기려면 조합 정관에 별도 규정이 있는지 먼저 확인하세요.';
      }
      r.docs = r.ok === 'ok' ? [
        '증여계약서(공정증서 권장)',
        '가족관계증명서·주민등록등본',
        '조합 지위승계 신고·승인 요청서',
        '인감증명서·신분증 사본',
        '증여세 신고서(세무사 작성)'
      ] : [
        '조합 정관(양도 제한 조항)',
        '조합에 서면 질의서',
        '법률 상담 기록'
      ];
      r.tax = r.ok === 'ok' ? [
        ['증여세', '<b>세무사 확인</b> — 계산하지 않습니다'],
        ['취득세', '증여 취득세 — <b>세무사 확인</b>'],
        ['절세 검토', '10년 공제·분할 증여는 <b>세무사 상담</b>']
      ] : [
        ['증여세', '<b>세무사 확인</b>'],
        ['취득세', '<b>세무사 확인</b>'],
        ['가능성', '조합 정관·법률 검토 필요']
      ];
    } else {
      r.ok = 'care'; r.pill = '원칙 제한';
      r.headline = '전매(매도)는 원칙적으로 막혀 있습니다 — 예외만 확인하세요.';
      r.why = '조합 설립인가 이후 조합원 지위 양도는 원칙적으로 제한됩니다(도시정비법 §39). '
        + '투기과열지구·조정대상지역 지정 여부와 시점에 따라 달라서 <b>여기서 단정하지 않습니다</b>. '
        + '<b>금정구청 · 청약홈</b>에서 우리 구역의 지정 상태를 확인하세요.';
      r.docs = [
        '매매계약서(초안)',
        '조합의 지위양도 확인서·동의 여부',
        '구청·청약홈의 규제지역 확인 결과',
        '금융기관 채무인수(이주비 대출) 동의',
        '등기·권리관계 확인서'
      ];
      r.tax = [
        ['양도소득세', '<b>세무사 확인</b> — 지위 양도 이익'],
        ['취득세', '매수자 몫 — <b>세무사 확인</b>'],
        ['규제지역', '<b>구청·청약홈에서 확인</b>']
      ];
    }
    return r;
  }

  function succDetailHtml(step) {
    var m = succModel();
    if (step === 1) {
      return '<b>' + esc(m.pill) + '</b> · ' + m.why
        + '<p class="v260-note" style="margin-top:6px">근거 · 도시정비법 §39(조합원 지위 양도 제한), 사이트 FAQ 상속·증여 문장. '
        + '조합 정관이 더 엄격할 수 있습니다.</p>';
    }
    if (step === 2) {
      return '<b>조합에 낼 준비물</b> — 서류 양식은 조합마다 다르니 조합에 요청하세요.'
        + '<ul>' + m.docs.map(function (x) {
          return '<li>' + ico('i-check-circle', 11) + '<span>' + esc(x) + '</span></li>';
        }).join('') + '</ul>';
    }
    return '<b>세금은 여기서 계산하지 않습니다.</b> 확인할 것만 정리했습니다.'
      + m.tax.map(function (row) {
        return '<div class="v260-taxline"><span>' + esc(row[0]) + '</span><b>' + row[1] + '</b></div>';
      }).join('');
  }

  function succPaint() {
    var m = succModel();
    var lead = $('v260SuccLead');
    if (lead) lead.innerHTML = m.headline;

    var q = function (id) { return $(id); };
    var p1 = q('v260SuccP1'), p2 = q('v260SuccP2'), p3 = q('v260SuccP3');
    if (p1) { p1.className = 'v260-pill ' + m.ok; p1.textContent = m.pill; }
    if (p2) { p2.className = 'v260-pill is-law'; p2.textContent = m.docs.length + '가지'; }
    if (p3) { p3.className = 'v260-pill is-law'; p3.textContent = '세무사 확인'; }
    var s1 = q('v260SuccS1'), s2 = q('v260SuccS2');
    if (s1) s1.textContent = m.how === 'inherit' ? '사망 후 상속' : (m.how === 'gift' ? '살아 계실 때 증여' : '전매(매도)');
    if (s2) s2.textContent = m.how === 'inherit' ? '법정상속인' : WHO_LABEL[m.who];

    var d1 = q('v260SuccD1'), d2 = q('v260SuccD2'), d3 = q('v260SuccD3');
    if (d1 && !d1.hidden) d1.innerHTML = succDetailHtml(1);
    if (d2 && !d2.hidden) d2.innerHTML = succDetailHtml(2);
    if (d3 && !d3.hidden) d3.innerHTML = succDetailHtml(3);

    /* 누구에게 — 증여일 때만 고른다(상속은 법정상속인, 전매는 상대 무관) */
    var whoBox = q('v260SuccWhoWrap');
    if (whoBox) whoBox.style.display = m.how === 'gift' ? '' : 'none';
    Array.prototype.forEach.call(D.querySelectorAll('#v260SuccWho [data-who]'), function (b) {
      var on = m.how !== 'inherit' && b.getAttribute('data-who') === m.who;
      b.classList.toggle('on', on);
    });
    Array.prototype.forEach.call(D.querySelectorAll('#v260SuccHow [data-how]'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-how') === m.how);
    });
  }

  function buildSuccession() {
    var sec = $('sg5Succession');
    if (!sec) {
      sec = newSection('sg5Succession', '권리·팩트 · 지위 승계',
        '내 권리를 누구에게 넘길 수 있나요?',
        '조합원 지위는 원칙적으로 양도가 제한되고, <b>상속·배우자·직계존비속 증여</b>만 법이 허용한 예외입니다. '
        + '관계와 시점을 고르면 <b>가능성 → 준비물 → 세금</b> 순서로 정리합니다.',
        'i-buildings');
      sec.innerHTML += '<div class="sg5c-card v260-card">'
        + '<div class="sg5c-eb">권리 · 지위 승계</div>'
        + '<h3>' + ico('i-user', 15) + '누구에게, 어떻게 넘기나요'
        + '<b class="v260-badge">정관·조합 확인</b></h3>'
        + '<p class="sg5c-lead" id="v260SuccLead">지금은 배우자에게 증여하는 길이 열려 있습니다.</p>'
        + '<p class="v260-lbl">어떻게 <em>셋 중 하나</em></p>'
        + '<div class="v260-seg" id="v260SuccHow" role="group" aria-label="넘기는 방법">'
        + '<button type="button" data-how="inherit">상속</button>'
        + '<button type="button" data-how="gift" class="on">증여</button>'
        + '<button type="button" data-how="resale">전매(매도)</button>'
        + '</div>'
        + '<div id="v260SuccWhoWrap">'
        + '<p class="v260-lbl">누구에게 <em id="v260SuccWhoHint">증여 상대</em></p>'
        + '<div class="v260-seg" id="v260SuccWho" role="group" aria-label="넘기는 상대" style="grid-auto-columns:1fr">'
        + '<button type="button" data-who="spouse" class="on">배우자</button>'
        + '<button type="button" data-who="child">자녀</button>'
        + '<button type="button" data-who="parent">부모</button>'
        + '<button type="button" data-who="other">그 외</button>'
        + '</div></div>'
        + '<div class="v260-ios" id="v260SuccSteps">'
        + '<button type="button" class="v260-step" data-sstep="1" aria-expanded="false" aria-controls="v260SuccD1">'
        + '<span class="v260-step-n">1</span>'
        + '<span class="v260-step-b"><b>가능한가</b><em id="v260SuccS1">살아 계실 때 증여</em></span>'
        + '<span class="v260-pill ok" id="v260SuccP1">가능</span><span class="v260-chev" aria-hidden="true">›</span></button>'
        + '<div class="v260-detail" id="v260SuccD1" hidden></div>'
        + '<button type="button" class="v260-step" data-sstep="2" aria-expanded="false" aria-controls="v260SuccD2">'
        + '<span class="v260-step-n">2</span>'
        + '<span class="v260-step-b"><b>무엇을 준비하나</b><em id="v260SuccS2">배우자</em></span>'
        + '<span class="v260-pill is-law" id="v260SuccP2">5가지</span><span class="v260-chev" aria-hidden="true">›</span></button>'
        + '<div class="v260-detail" id="v260SuccD2" hidden></div>'
        + '<button type="button" class="v260-step" data-sstep="3" aria-expanded="false" aria-controls="v260SuccD3">'
        + '<span class="v260-step-n">3</span>'
        + '<span class="v260-step-b"><b>세금은 얼마인가</b><em>계산하지 않고, 확인할 곳만</em></span>'
        + '<span class="v260-pill is-law" id="v260SuccP3">세무사 확인</span><span class="v260-chev" aria-hidden="true">›</span></button>'
        + '<div class="v260-detail" id="v260SuccD3" hidden></div>'
        + '</div>'
        + '<div style="display:flex;flex-wrap:wrap;gap:0 6px;margin-top:10px">'
        + '<button type="button" class="v260-link" data-v260go="taxDiagnosis">' + ico('i-calc', 12) + '세금 1분 진단</button>'
        + '<button type="button" class="v260-link" data-v260go="sg5JointOwnerCalc">' + ico('i-buildings', 12) + '공동명의 설계표</button>'
        + '<button type="button" class="v260-link" data-v260go="vault">' + ico('i-folder', 12) + '서류 보관함</button>'
        + '</div>'
        + '<p class="sg5c-foot"><i class="sg5c-date">' + ico('i-calendar', 9) + '기준 ' + ASOF + '</i>'
        + '근거 · <b>도시정비법 §39</b>(조합원 지위 양도 제한·상속·배우자/직계존비속 증여 예외), 사이트 FAQ(상속 취득세 특례 <b>약 2.8~3.16%</b>). '
        + '전매 가능 여부는 <b>투기과열지구·조정대상지역 지정</b>에 따라 달라 단정하지 않았고, 증여세·양도세는 <b>계산하지 않습니다</b>. '
        + '실제 판단은 조합 정관과 <b>세무사</b> 확인으로 확정하세요.</p>'
        + '</div>';

      sec.addEventListener('click', function (e) {
        var t = e.target;
        var how = t.closest ? t.closest('[data-how]') : null;
        if (how) {
          SUCC.how = how.getAttribute('data-how');
          haptic();
          succPaint();
          return;
        }
        var who = t.closest ? t.closest('[data-who]') : null;
        if (who && !who.disabled) {
          SUCC.who = who.getAttribute('data-who');
          haptic();
          succPaint();
          return;
        }
        var st = t.closest ? t.closest('[data-sstep]') : null;
        if (st) {
          var n = st.getAttribute('data-sstep');
          var d = $('v260SuccD' + n);
          var open = d && d.hidden;
          /* 한 번에 하나만 — iOS 설정식 */
          ['1', '2', '3'].forEach(function (k) {
            var dd = $('v260SuccD' + k), bb = sec.querySelector('[data-sstep="' + k + '"]');
            if (!dd || !bb) return;
            var on = (k === n) && open;
            dd.hidden = !on;
            bb.classList.toggle('is-open', on);
            bb.setAttribute('aria-expanded', String(on));
          });
          if (open) {
            d.innerHTML = succDetailHtml(Number(n));
            haptic();
          }
          return;
        }
        var go = t.closest ? t.closest('[data-v260go]') : null;
        if (go) { haptic(); jump(go.getAttribute('data-v260go')); }
      });
    }
    place(sec, $('taxDiagnosis'), $('biz-calc'));
    succPaint();

    /* #taxDiagnosis 결과 카드 아래 "승계로 보기" 링크 */
    var tax = $('taxDiagnosis');
    if (tax && !tax.querySelector('.v260-succ-link')) {
      var b = mk('button', 'v260-link v260-succ-link');
      b.type = 'button';
      b.innerHTML = ico('i-user', 12) + '내 권리를 누구에게 넘길까 — 지위 승계';
      b.addEventListener('click', function () { haptic(); jump('sg5Succession'); });
      var foot = tax.querySelector('.txd-foot');
      if (foot && foot.parentNode) foot.parentNode.insertBefore(b, foot);
      else tax.appendChild(b);
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ② 세입자 몫 — #sg5TenantComp
     근거: 토지보상법 시행규칙 §54①(소유자 실거주 2개월)·§54②(세입자 3개월↑ 4개월)·§55②·별표 4
     기준액은 매년 바뀌므로 **입력칸**. 예시 버튼만 둔다.
     ═══════════════════════════════════════════════════════════════════════ */
  var TCP_KEY = 'sg5.tenant.comp.v1';
  var TCP = {
    role: 'tenant', stay: 'ge3', people: 3, monthly: 0, band: '66-99', wage: 0, fare: 0, deposit: 0, example: false
  };

  /* 별표 4 — 주택 연면적 기준 (법령 원문 그대로) */
  var BANDS = [
    { k: 'lt33', label: '33㎡ 미만', persons: 3, cars: 1 },
    { k: '33-49', label: '33~49.5㎡', persons: 4, cars: 2 },
    { k: '49-66', label: '49.5~66㎡', persons: 5, cars: 2.5 },
    { k: '66-99', label: '66~99㎡', persons: 6, cars: 3 },
    { k: 'ge99', label: '99㎡ 이상', persons: 8, cars: 4 }
  ];
  function band(k) {
    for (var i = 0; i < BANDS.length; i++) if (BANDS[i].k === k) return BANDS[i];
    return BANDS[3];
  }

  function tcpLoad() {
    var s = lsGet(TCP_KEY, null);
    if (s && typeof s === 'object') {
      ['role', 'stay', 'band'].forEach(function (k) { if (typeof s[k] === 'string') TCP[k] = s[k]; });
      ['people', 'monthly', 'wage', 'fare', 'deposit'].forEach(function (k) {
        if (typeof s[k] === 'number' && isFinite(s[k])) TCP[k] = s[k];
      });
      if (typeof s.example === 'boolean') TCP.example = s.example;
    }
  }
  function tcpSave() { lsSet(TCP_KEY, TCP); }

  function tcpCalc() {
    var b = band(TCP.band);
    var months = TCP.role === 'tenant' ? (TCP.stay === 'ge3' ? 4 : 0) : 2;
    var monthly = Math.max(0, Number(TCP.monthly) || 0);
    var move = Math.max(0, Number(TCP.wage) || 0) * b.persons
      + Math.max(0, Number(TCP.fare) || 0) * b.cars;
    var pack = move * 0.15;
    return {
      months: months, monthly: monthly, residence: monthly * months,
      wage: Math.max(0, Number(TCP.wage) || 0) * b.persons,
      fare: Math.max(0, Number(TCP.fare) || 0) * b.cars,
      pack: pack, move: move + pack, band: b,
      deposit: Math.max(0, Number(TCP.deposit) || 0),
      total: monthly * months + move + pack + Math.max(0, Number(TCP.deposit) || 0)
    };
  }

  function tcpPaint() {
    var r = tcpCalc();
    var set = function (id, html, cls) {
      var el = $(id);
      if (!el) return;
      el.innerHTML = html;
      if (cls != null) el.className = cls;
    };
    set('v260TcpResV', wonWon(r.residence), 'v260-w-v' + (r.residence ? '' : ' is-zero'));
    set('v260TcpMonthsBadge', r.months ? r.months + '개월분' : '대상 아님');
    set('v260TcpResN', r.months
      ? r.months + '개월분 · 월 기준액 ' + wonWon(r.monthly)
      : (TCP.role === 'tenant' ? '3개월 이상 거주해야 받습니다' : '실거주 소유자 2개월분'));
    set('v260TcpMoveV', wonWon(r.move), 'v260-w-v' + (r.move ? '' : ' is-zero'));
    set('v260TcpMoveN', r.move
      ? r.band.label + ' · 임금 ' + r.band.persons + '명분 + 차량 ' + r.band.cars + '대 + 포장비 15%'
      : '노임·차량 운임을 넣으면 계산됩니다');
    set('v260TcpDepV', wonWon(r.deposit), 'v260-w-v' + (r.deposit ? '' : ' is-zero'));
    var tot = $('v260TcpTotal');
    if (tot) tot.innerHTML = '<span>받을 돈 합계<br><small style="opacity:1;font-weight:700">' + (TCP.example ? '예시 금액 포함' : '내가 넣은 금액 기준') + '</small></span>'
      + '<b>' + (r.total ? wonMan(r.total) + ' <small>원</small>' : '0 <small>원</small>') + '</b>';

    /* 합계에 들어간 항목을 한 줄로 */
    var br = $('v260TcpBreak');
    if (br) {
      br.innerHTML = '<b>주거이전비</b> ' + wonMan(r.residence) + ' + <b>이사비</b> ' + wonMan(r.move)
        + ' + <b>보증금</b> ' + wonMan(r.deposit);
    }

    /* 표에서 지금 구간 표시 */
    Array.prototype.forEach.call(D.querySelectorAll('#v260TcpTbl tr[data-band]'), function (tr) {
      tr.classList.toggle('is-on', tr.getAttribute('data-band') === TCP.band);
    });

    /* 세그 상태 */
    Array.prototype.forEach.call(D.querySelectorAll('#v260TcpRole [data-role]'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-role') === TCP.role);
    });
    Array.prototype.forEach.call(D.querySelectorAll('#v260TcpStay [data-stay]'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-stay') === TCP.stay);
      b.disabled = TCP.role !== 'tenant';
    });
    Array.prototype.forEach.call(D.querySelectorAll('#v260TcpPeople [data-ppl]'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-ppl') === String(TCP.people));
    });

    /* 입력칸 값 반영(포커스 중이면 건드리지 않는다) */
    [['v260TcpMonthly', TCP.monthly, true], ['v260TcpWage', TCP.wage, true], ['v260TcpFare', TCP.fare, true], ['v260TcpDeposit', TCP.deposit, true]].forEach(function (p) {
      var el = $(p[0]);
      if (el && D.activeElement !== el) fillNum(el, p[1]);
    });
    var sel = $('v260TcpBand');
    if (sel && sel.value !== TCP.band) sel.value = TCP.band;
  }

  function tcpHtml() {
    var rows = BANDS.map(function (b) {
      return '<tr data-band="' + b.k + '"><td>' + b.label + '</td><td>' + b.persons + '명</td><td>' + b.cars + '대</td></tr>';
    }).join('');

    return '<div class="sg5c-card v260-card">'
      + '<div class="sg5c-eb">내 돈 · 세입자</div>'
      + '<h3>' + ico('i-home', 15) + '받을 돈 3장'
      + '<b class="v260-badge is-law">법령 기준</b><b class="v260-badge">금액은 공고 확인</b></h3>'
      + '<p class="sg5c-lead">세입자도 <b>주거이전비 4개월분 + 이사비</b>를 받습니다. 금액은 조합 공고·보상 안내의 기준액으로 계산하세요.</p>'

      + '<p class="v260-lbl">나는 <em>한쪽만</em></p>'
      + '<div class="v260-seg" id="v260TcpRole" role="group" aria-label="내 입장">'
      + '<button type="button" data-role="tenant" class="on">세입자</button>'
      + '<button type="button" data-role="owner">집주인(실거주)</button>'
      + '</div>'

      + '<p class="v260-lbl">기준일 현재 거주 <em>세입자만</em></p>'
      + '<div class="v260-seg" id="v260TcpStay" role="group" aria-label="거주 기간">'
      + '<button type="button" data-stay="ge3" class="on">3개월 이상</button>'
      + '<button type="button" data-stay="lt3">3개월 미만</button>'
      + '</div>'

      + '<div class="v260-wallet">'
      /* ① 주거이전비 */
      + '<div class="v260-w">'
      + '<div class="v260-w-h"><b>' + ico('i-calendar', 12) + '주거이전비</b><span id="v260TcpMonthsBadge">4개월분</span></div>'
      + '<div class="v260-w-v" id="v260TcpResV">—</div>'
      + '<div class="v260-w-n" id="v260TcpResN"></div>'
      + '<div class="v260-w-in"><input id="v260TcpMonthly" type="text" inputmode="numeric" autocomplete="off" placeholder="월 기준액 (원)" aria-label="가구원수별 월평균 가계지출비"></div>'
      + '</div>'
      /* ② 이사비 */
      + '<div class="v260-w c2">'
      + '<div class="v260-w-h"><b>' + ico('i-shuffle', 12) + '이사비</b><span>별표 4</span></div>'
      + '<div class="v260-w-v" id="v260TcpMoveV">—</div>'
      + '<div class="v260-w-n" id="v260TcpMoveN"></div>'
      + '<div class="v260-w-in" style="display:grid;grid-template-columns:1fr 1fr;gap:6px">'
      + '<input id="v260TcpWage" type="text" inputmode="numeric" autocomplete="off" placeholder="보통인부 1명 노임 (원)" aria-label="보통인부 1명 노임">'
      + '<input id="v260TcpFare" type="text" inputmode="numeric" autocomplete="off" placeholder="5톤 차량 1대 운임 (원)" aria-label="5톤 차량 1대 운임">'
      + '</div>'
      + '</div>'
      /* ③ 보증금 */
      + '<div class="v260-w c3">'
      + '<div class="v260-w-h"><b>' + ico('i-lock', 12) + '보증금</b><span>집주인에게 돌려받음</span></div>'
      + '<div class="v260-w-v" id="v260TcpDepV">—</div>'
      + '<div class="v260-w-n">조합 보상이 아니라 <b>임대인에게 돌려받는 내 돈</b>입니다. 따로 적어 두세요.</div>'
      + '<div class="v260-w-in"><input id="v260TcpDeposit" type="text" inputmode="numeric" autocomplete="off" placeholder="보증금 (원)" aria-label="보증금"></div>'
      + '</div>'
      + '</div>'

      + '<div class="v260-total" id="v260TcpTotal"></div>'
      + '<p class="v260-note" id="v260TcpBreak"></p>'

      + '<p class="v260-lbl">기준액 넣기 <em>통계는 매년 바뀝니다</em></p>'
      + '<div class="v260-fields">'
      + '<div class="v260-f"><span class="v260-f-l">가구원 수 <em>표시용</em></span>'
      + '<div class="v260-seg" id="v260TcpPeople" role="group" aria-label="가구원 수">'
      + ['1', '2', '3', '4', '5'].map(function (n) {
          return '<button type="button" data-ppl="' + n + '"' + (n === '3' ? ' class="on"' : '') + '>' + n + '</button>';
        }).join('')
      + '</div></div>'
      + '<div class="v260-f"><label for="v260TcpBand">집 연면적 <em>별표 4</em></label>'
      + '<select id="v260TcpBand" aria-label="주택 연면적 구간">'
      + BANDS.map(function (b) { return '<option value="' + b.k + '">' + b.label + '</option>'; }).join('')
      + '</select></div>'
      + '</div>'
      + '<button type="button" class="v260-mini" id="v260TcpExample">' + ico('i-bulb', 11) + '예시 금액으로 채워 보기 (실제 금액 아님)</button>'
      + '<p class="v260-note">기준액은 <b>통계청 가계조사통계의 도시근로자가구 가구원수별 월평균 가계지출비</b>(§54④)이고 매년 바뀝니다. '
      + '조합 <b>보상계획 공고</b>나 보상 안내문의 금액을 그대로 넣으세요. 노임·차량 운임도 공고 기준을 쓰면 더 정확합니다.</p>'
      + '<details style="margin-top:8px"><summary style="cursor:pointer;font-size:.58rem;font-weight:900;color:var(--v5-brand,#1688F0)">별표 4 이사비 기준표 (연면적별)</summary>'
      + '<table class="v260-tbl" id="v260TcpTbl"><thead><tr><th>주택 연면적</th><th>임금</th><th>차량</th></tr></thead><tbody>' + rows + '</tbody></table>'
      + '<p class="v260-note">포장비 = (임금 + 차량운임) × 0.15. 한 집에 여러 세대가 살면 <b>세대별 점유면적</b>으로 각각 계산합니다.</p></details>'
      + '<div style="display:flex;flex-wrap:wrap;gap:0 6px;margin-top:10px">'
      + '<button type="button" class="v260-link" data-v260go="sg5HelpPath">' + ico('i-phone', 12) + '못 받으면 — 창구 4단계</button>'
      + '<button type="button" class="v260-link" data-v260go="v200Lease">' + ico('i-scale', 12) + '집주인 계산기</button>'
      + '<a class="v260-link" href="https://www.reb.or.kr/reb/hm/calcHouseMps.do?mi=9656" target="_blank" rel="noopener noreferrer" style="text-decoration:none">' + ico('i-doc', 12) + '한국부동산원 이사비 계산기</a>'
      + '</div>'
      + '<p class="sg5c-foot"><i class="sg5c-date">' + ico('i-calendar', 9) + '기준 ' + ASOF + '</i>'
      + '근거 · <b>토지보상법 시행규칙 §54①</b>(실거주 소유자 2개월분)·<b>§54②</b>(세입자 3개월 이상 4개월분, 무허가 1년 이상)·'
      + '<b>§55②·별표 4</b>(이사비). 지급 대상·금액은 사업시행자의 <b>보상계획 공고</b>로 확정되며, '
      + '이사비를 받은 뒤 같은 구역 안으로 이사하면 이사비는 보상되지 않습니다(§55③).</p>'
      + '</div>';
  }

  function buildTenant() {
    var sec = $('sg5TenantComp');
    if (!sec) {
      sec = newSection('sg5TenantComp', '내 돈 계산 · 세입자',
        '세입자도 받을 돈이 있습니다',
        '구역 안에 <b>3개월 이상</b> 살았다면 주거이전비 <b>4개월분</b>과 이사비를 받습니다. '
        + '기준액만 넣으면 세 장으로 나눠 보여 드립니다.',
        'i-home');
      sec.innerHTML += tcpHtml();
      tcpLoad();

      sec.addEventListener('click', function (e) {
        var t = e.target;
        var role = t.closest ? t.closest('[data-role]') : null;
        if (role) { TCP.role = role.getAttribute('data-role'); tcpSave(); haptic(); tcpPaint(); return; }
        var stay = t.closest ? t.closest('[data-stay]') : null;
        if (stay && !stay.disabled) { TCP.stay = stay.getAttribute('data-stay'); tcpSave(); haptic(); tcpPaint(); return; }
        var ppl = t.closest ? t.closest('[data-ppl]') : null;
        if (ppl) { TCP.people = Number(ppl.getAttribute('data-ppl')); tcpSave(); haptic(); tcpPaint(); return; }
        if (t.closest && t.closest('#v260TcpExample')) {
          var b = band(TCP.band);
          TCP.monthly = 4000000; TCP.wage = 160000; TCP.fare = 250000;
          if (!TCP.deposit) TCP.deposit = 50000000;
          TCP.example = true;
          tcpSave(); haptic(10); tcpPaint();
          toast('예시 금액입니다 — 조합 공고의 금액으로 바꿔 주세요.');
          return;
        }
        var go = t.closest ? t.closest('[data-v260go]') : null;
        if (go) { haptic(); jump(go.getAttribute('data-v260go')); }
      });
      sec.addEventListener('input', function (e) {
        var t = e.target;
        if (!t || !t.id) return;
        var map = {
          v260TcpMonthly: 'monthly', v260TcpWage: 'wage', v260TcpFare: 'fare', v260TcpDeposit: 'deposit'
        };
        if (map[t.id]) {
          TCP[map[t.id]] = numVal(t);
          TCP.example = false;
          tcpSave(); tcpPaint();
        }
      });
      sec.addEventListener('change', function (e) {
        if (e.target && e.target.id === 'v260TcpBand') {
          TCP.band = e.target.value; tcpSave(); tcpPaint();
        }
      });
    }
    place(sec, $('sg5LeaseLog'), $('biz-calc'));
    tcpPaint();
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ③ 이주 4년, 어디서 살까 — #sg5TempHome
     48개월 가정 · 이사 2회 포함 · 순환임대 수치는 공고문 확인(입력칸)
     ═══════════════════════════════════════════════════════════════════════ */
  var TH_KEY = 'sg5.temp.home.v1';
  var MONTHS = 48;
  var TH = {
    move: 1500000,
    rentDep: 30000000, rentMonth: 350000,
    jeonDep: 450000000, jeonRate: 3.5,
    buyPrice: 941460000, buyLoan: 540000000, buyRate: 4.5, buySale: 941460000, buyCost: 0
  };

  function thLoad() {
    var s = lsGet(TH_KEY, null);
    if (s && typeof s === 'object') {
      Object.keys(TH).forEach(function (k) { if (typeof s[k] === 'number' && isFinite(s[k])) TH[k] = s[k]; });
    }
  }
  function thSave() { lsSet(TH_KEY, TH); }

  function thCalc() {
    var move2 = Math.max(0, TH.move) * 2;
    var rent = Math.max(0, TH.rentMonth) * MONTHS + move2;
    var jeon = (Math.max(0, TH.jeonDep) * Math.max(0, TH.jeonRate) / 100 / 12) * MONTHS + move2;
    function buy(sale) {
      var interest = (Math.max(0, TH.buyLoan) * Math.max(0, TH.buyRate) / 100 / 12) * MONTHS;
      return interest + Math.max(0, TH.buyCost) + move2 - (sale - Math.max(0, TH.buyPrice));
    }
    var saleNow = TH.buySale || TH.buyPrice;
    return {
      rent: rent, jeon: jeon,
      buy: buy(saleNow),
      buyDown: buy(Math.round(TH.buyPrice * 0.9)),
      buyUp: buy(Math.round(TH.buyPrice * 1.1)),
      move2: move2,
      monthly: function (v) { return v / MONTHS; }
    };
  }

  function thPaint() {
    var r = thCalc();
    var set = function (id, html) { var el = $(id); if (el) el.innerHTML = html; };
    set('v260ThRentV', wonWon(r.rent));
    set('v260ThRentM', '월 ' + wonWon(r.monthly(r.rent)) + ' · 보증금은 돌려받는 돈');
    set('v260ThJeonV', wonWon(r.jeon));
    set('v260ThJeonM', '월 ' + wonWon(r.monthly(r.jeon)) + ' · 보증금 이자만 비용');
    set('v260ThBuyV', wonWon(r.buy));
    set('v260ThBuyM', '월 ' + wonWon(r.monthly(r.buy)) + ' · 4년 뒤 매도 ' + wonWon(TH.buySale || TH.buyPrice) + ' 가정');

    var scn = $('v260ThBuyScn');
    if (scn) {
      scn.innerHTML = '<span>−10% <b>' + wonMan(r.buyDown) + '</b></span>'
        + '<span>그대로 <b>' + wonMan(r.buy) + '</b></span>'
        + '<span>+10% <b>' + wonMan(r.buyUp) + '</b></span>';
    }

    /* 가장 싼 길 — 매도 '그대로' 시나리오로 비교 */
    var list = [{ k: 'rent', n: '순환임대', v: r.rent }, { k: 'jeon', n: '전세', v: r.jeon }, { k: 'buy', n: '매수', v: r.buy }];
    list.sort(function (a, b) { return a.v - b.v; });
    var best = list[0], second = list[1];
    var diff = second.v - best.v;

    Array.prototype.forEach.call(D.querySelectorAll('#v260ThCards .v260-hm'), function (card) {
      card.classList.toggle('is-best', card.getAttribute('data-th') === best.k);
    });

    var c = $('v260ThConcl');
    if (c) {
      c.innerHTML = '<span><b>' + best.n + '</b>가 4년에 <b>' + wonWon(best.v) + '</b></span><br>'
        + '<em>' + second.n + '</em>보다 <b>' + wonWon(diff) + '</b> 적습니다 — 월 <em>' + wonWon(diff / MONTHS) + '</em> 차이.';
    }

    /* 입력칸 반영 */
    var map = {
      v260ThMove: 'move', v260ThRentDep: 'rentDep', v260ThRentMonth: 'rentMonth',
      v260ThJeonDep: 'jeonDep', v260ThJeonRate: 'jeonRate',
      v260ThBuyPrice: 'buyPrice', v260ThBuyLoan: 'buyLoan', v260ThBuyRate: 'buyRate', v260ThBuySale: 'buySale', v260ThBuyCost: 'buyCost'
    };
    Object.keys(map).forEach(function (id) {
      var el = $(id);
      if (el && D.activeElement !== el) {
        if (id === 'v260ThJeonRate' || id === 'v260ThBuyRate') el.value = String(TH[map[id]]);
        else fillNum(el, TH[map[id]]);
      }
    });
  }

  function thCard(k, title, icon, accent, body, fields, extra) {
    return '<div class="v260-hm" data-th="' + k + '">'
      + '<div class="v260-hm-h"><b><span class="v260-hm-ico">' + ico(icon, 13) + '</span>' + title + '</b>'
      + (extra || '') + '</div>'
      + '<div class="v260-hm-v"><b id="v260Th' + accent + 'V">—</b><em>4년 합계</em></div>'
      + '<p class="v260-hm-p" id="v260Th' + accent + 'M"></p>'
      + body
      + '<div class="v260-hm-f">' + fields + '</div>'
      + '</div>';
  }

  function thHtml() {
    return '<div class="sg5c-card v260-card">'
      + '<div class="sg5c-eb">내 돈 · 살 곳</div>'
      + '<h3>' + ico('i-home', 15) + '4년 주거비 3안 비교<b class="v260-badge">가정</b></h3>'
      + '<p class="sg5c-lead">이주 기간을 <b>48개월</b>로 놓고, 이사 2회 비용까지 넣어 비교합니다. 모든 값은 <b>예시</b>이니 바꿔 보세요.</p>'
      + '<div class="v260-fields" style="margin-top:10px">'
      + '<div class="v260-f full"><label for="v260ThMove">이사비 1회 <em>예시</em></label><input id="v260ThMove" type="text" inputmode="numeric" autocomplete="off" placeholder="이사비 (원)"></div>'
      + '</div>'
      + '<div class="v260-cards" id="v260ThCards">'
      /* 순환임대 */
      + thCard('rent', '순환용 임대주택', 'i-buildings', 'Rent',
        '<p class="v260-hm-p" style="margin-top:2px"><b>자격·보증금·월세는 공고문 확인</b> — 부산시 <a href="https://dynamice.busan.go.kr/view.do?no=285&ntt_id=20903&pgMode=view" target="_blank" rel="noopener noreferrer" style="color:var(--v5-brand,#1688F0);font-weight:900">26년 하반기 순환임대 공고(2026.11.10)</a></p>',
        '<div><label for="v260ThRentDep">보증금</label><input id="v260ThRentDep" type="text" inputmode="numeric" autocomplete="off"></div>'
        + '<div><label for="v260ThRentMonth">월세</label><input id="v260ThRentMonth" type="text" inputmode="numeric" autocomplete="off"></div>',
        '<span class="v260-badge">공고문 확인</span>')
      /* 전세 */
      + thCard('jeon', '전세', 'i-lock', 'Jeon',
        '<p class="v260-hm-p" style="margin-top:2px">보증금은 돌려받으므로 <b>대출이자만</b> 비용으로 넣었습니다. 내 돈으로 내면 기회비용은 빠져 있습니다.</p>',
        '<div><label for="v260ThJeonDep">전세 보증금</label><input id="v260ThJeonDep" type="text" inputmode="numeric" autocomplete="off"></div>'
        + '<div><label for="v260ThJeonRate">전세대출 금리 %</label><input id="v260ThJeonRate" type="text" inputmode="decimal" autocomplete="off"></div>',
        '<span class="v260-badge">가정</span>')
      /* 매수 */
      + thCard('buy', '매수', 'i-trend', 'Buy',
        '<p class="v260-hm-p" style="margin-top:2px">4년 뒤 매도는 <b>가정</b>입니다. 취득세·법무비는 아래에 직접 넣으세요.</p>'
        + '<div class="v260-scn" id="v260ThBuyScn"></div>',
        '<div><label for="v260ThBuyPrice">매수가</label><input id="v260ThBuyPrice" type="text" inputmode="numeric" autocomplete="off"></div>'
        + '<div><label for="v260ThBuySale">4년 뒤 매도가</label><input id="v260ThBuySale" type="text" inputmode="numeric" autocomplete="off"></div>'
        + '<div><label for="v260ThBuyLoan">대출</label><input id="v260ThBuyLoan" type="text" inputmode="numeric" autocomplete="off"></div>'
        + '<div><label for="v260ThBuyRate">대출 금리 %</label><input id="v260ThBuyRate" type="text" inputmode="decimal" autocomplete="off"></div>'
        + '<div class="full"><label for="v260ThBuyCost">취득세·법무비</label><input id="v260ThBuyCost" type="text" inputmode="numeric" autocomplete="off" placeholder="세무사 확인 후 입력"></div>',
        '<span class="v260-badge">가정</span>')
      + '</div>'
      + '<div class="v260-concl" id="v260ThConcl"></div>'
      + '<div style="display:flex;flex-wrap:wrap;gap:0 6px;margin-top:8px">'
      + '<button type="button" class="v260-link" data-v260go="sg5BusanSupport">' + ico('i-trend', 12) + '부산시 지원금</button>'
      + '<button type="button" class="v260-link" data-v260go="moveLoanCalc">' + ico('i-scale', 12) + '이주비 한도·이자</button>'
      + '<button type="button" class="v260-link" data-v260go="sg5TenantComp">' + ico('i-home', 12) + '세입자 몫</button>'
      + '</div>'
      + '<p class="sg5c-foot"><i class="sg5c-date">' + ico('i-calendar', 9) + '기준 ' + ASOF + '</i>'
      + '계산은 <b>48개월 · 이사 2회</b> 가정입니다. 순환임대 자격·보증금·월세는 <b>공고문</b>, 매수는 <b>4년 뒤 매도</b>를 가정했고 '
      + '시세 ±10%를 함께 표시했습니다. 취득세·양도세·중개보수·관리비는 빠져 있어 실제와 다를 수 있습니다.</p>'
      + '</div>';
  }

  function buildTempHome() {
    var sec = $('sg5TempHome');
    if (!sec) {
      sec = newSection('sg5TempHome', '내 돈 계산 · 살 곳',
        '이주 4년, 어디서 사는 게 가장 쌀까요?',
        '순환용 임대주택 · 전세 · 매수 중 <b>48개월 총 주거비</b>를 이사 2회까지 넣어 비교합니다. '
        + '순환임대 수치는 공고문이 기준입니다.',
        'i-home');
      sec.innerHTML += thHtml();
      thLoad();

      sec.addEventListener('click', function (e) {
        var go = e.target.closest ? e.target.closest('[data-v260go]') : null;
        if (go) { haptic(); jump(go.getAttribute('data-v260go')); }
      });
      sec.addEventListener('input', function (e) {
        var t = e.target;
        if (!t || !t.id) return;
        var map = {
          v260ThMove: 'move', v260ThRentDep: 'rentDep', v260ThRentMonth: 'rentMonth',
          v260ThJeonDep: 'jeonDep', v260ThBuyPrice: 'buyPrice', v260ThBuyLoan: 'buyLoan', v260ThBuySale: 'buySale', v260ThBuyCost: 'buyCost'
        };
        if (map[t.id]) { TH[map[t.id]] = numVal(t); thSave(); thPaint(); return; }
        if (t.id === 'v260ThJeonRate' || t.id === 'v260ThBuyRate') {
          var v = parseFloat(String(t.value).replace(/[^0-9.]/g, ''));
          if (!isFinite(v)) v = 0;
          TH[t.id === 'v260ThJeonRate' ? 'jeonRate' : 'buyRate'] = v;
          thSave(); thPaint();
        }
      });
    }
    place(sec, $('movePrep'), $('biz-calc'));
    thPaint();

    /* #sg5MoveCountdown 하단 "살 집 정하기" */
    var mc = $('sg5MoveCountdown');
    if (mc && !mc.querySelector('.v260-home-link')) {
      var b = mk('button', 'v260-link v260-home-link');
      b.type = 'button';
      b.innerHTML = ico('i-home', 12) + '살 집 정하기 — 4년 주거비 비교';
      b.addEventListener('click', function () { haptic(); jump('sg5TempHome'); });
      var foot = mc.querySelector('.sg5c-foot');
      if (foot && foot.parentNode) foot.parentNode.insertBefore(b, foot);
      else mc.appendChild(b);
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ④ 막혔을 때 — 창구 4단계 — #sg5HelpPath
     근거: 도시정비법 §116·§117, 부산 정비사업 통합홈페이지 담당자 표(051-519-4611)
     ═══════════════════════════════════════════════════════════════════════ */
  var TEL_GU = '051-519-4611';

  var HP_TEXT = {
    union: '존경하는 조합장님,\n\n'
      + '서금사5구역 조합원으로서 아래 사항에 대한 서면 답변을 요청드립니다.\n'
      + '1. 요청 사항: (예: 관리처분계획(안)의 분양가 산정 근거 자료)\n'
      + '2. 공람·공고 기간과 의견 제출 방법\n'
      + '3. 담당자 성명과 회신 기한\n\n'
      + '조합 정관과 도시정비법에 따라 열람·복사 및 의견 제출을 요청드리며, '
      + '회신은 문서 또는 문자로 부탁드립니다.\n'
      + '동·호수: (    )  성명: (    )  연락처: (    )',
    gu: '금정구청 정비사업 담당자님께,\n\n'
      + '서금사5구역 조합원으로서 아래 내용을 문의드립니다.\n'
      + '1. 우리 구역의 투기과열지구·조정대상지역 지정 여부와 지정일\n'
      + '2. 조합원 지위 양도(전매) 제한의 적용 시점과 예외 사유\n'
      + '3. 담당 부서·담당자 연락처\n\n'
      + '답변은 서면 또는 문자로 부탁드립니다. 감사합니다.\n'
      + '성명: (    )  연락처: (    )',
    dispute: '부산광역시 도시분쟁조정위원회 담당자님께,\n\n'
      + '서금사5구역 정비사업과 관련하여 분쟁조정을 신청하고자 합니다.\n'
      + '1. 분쟁의 내용: (예: 관리처분계획(안) 분양가 산정 근거 미공개)\n'
      + '2. 당사자: 조합원 (성명) / 상대방 (조합)\n'
      + '3. 지금까지의 경과: (조합에 요청한 날짜와 답변 내용)\n'
      + '4. 원하는 조정 결과: (자료 공개 및 재산정)\n\n'
      + '관련 서류는 요청 시 제출하겠습니다. 감사합니다.\n'
      + '연락처: (    )'
  };

  function hpStep(n, title, sub, body, actions, cls, badge) {
    return '<div class="v260-hp ' + (cls || '') + '">'
      + '<span class="v260-hp-n">' + n + '</span>'
      + '<div class="v260-hp-h"><div class="v260-hp-t"><b>' + title + (badge || '') + '</b><em>' + sub + '</em></div></div>'
      + '<p class="v260-hp-p">' + body + '</p>'
      + '<div class="v260-hp-a">' + actions + '</div>'
      + '</div>';
  }

  function hpHtml() {
    return '<div class="sg5c-card v260-card">'
      + '<div class="sg5c-eb">자료·투표 · 도움</div>'
      + '<h3>' + ico('i-phone', 15) + '어디에, 언제까지, 무엇을 들고<b class="v260-badge">법률 자문 아님</b></h3>'
      + '<p class="sg5c-lead">조합 → 구청 → 시 분쟁조정 → 법원 순서입니다. 아래 단계로 갈수록 <b>기한이 짧고 준비물이 많아집니다</b>.</p>'
      + '<div class="v260-tl">'
      + hpStep(1, '조합', '공람 의견 · 이의신청 — 기한은 공고문',
        '공람 기간 안에 <b>의견서</b>를 내고, 자료는 <b>서면</b>으로 요청하세요. 구두 요청은 남지 않습니다. '
        + '이의신청서는 사이트 양식으로 바로 인쇄할 수 있습니다.',
        '<button type="button" class="v260-act" data-v260go="sg5PrintForms">' + ico('i-print', 12) + '이의신청 양식</button>'
        + '<button type="button" class="v260-act" data-copy="union">' + ico('i-copy', 12) + '보낼 문구 복사</button>')
      + hpStep(2, '금정구청 정비사업 담당', '규제지역·전매 제한 확인',
        '투기과열지구·조정대상지역 지정 여부와 <b>전매 제한 시점</b>은 구청이 확인해 줍니다. '
        + '전화하면 담당 부서로 연결됩니다.',
        '<a class="v260-act call" href="tel:' + TEL_GU.replace(/-/g, '') + '" aria-label="금정구청 정비사업 담당 ' + TEL_GU + ' 전화">' + ico('i-phone', 14) + '<span class="v260-tel">' + TEL_GU + '</span></a>'
        + '<button type="button" class="v260-act" data-copy="gu">' + ico('i-copy', 12) + '보낼 문구 복사</button>')
      + hpStep(3, '부산시 도시분쟁조정위원회', '신청 후 60일(+30일) · 조정안 15일 내 수락',
        '조합과 다투게 되면 <b>소송 전에</b> 조정을 신청할 수 있습니다(도시정비법 §116·§117). '
        + '위원회는 신청을 받은 날부터 <b>60일 이내</b>(연장 30일)에 조정안을 만들고, 양쪽은 <b>15일 안에</b> 받아들일지 정해야 합니다.',
        '<button type="button" class="v260-act" data-copy="dispute">' + ico('i-copy', 12) + '신청 문구 복사</button>'
        + '<a class="v260-act" href="https://dynamice.busan.go.kr/" target="_blank" rel="noopener noreferrer" style="text-decoration:none">' + ico('i-doc', 12) + '부산 정비사업 통합홈</a>')
      + hpStep(4, '법원', '행정소송 · 가처분',
        '조정이 결렬되면 <b>행정소송·가처분</b>입니다. 제소 기간(처분을 안 날부터 90일 등)이 짧아 '
        + '변호사 상담을 먼저 받으세요.',
        '<button type="button" class="v260-act" data-v260go="infoRequest">' + ico('i-doc', 12) + '정보공개청구 문구</button>',
        'last', '<b class="v260-badge">법률 자문 아님</b>')
      + '</div>'
      + '<p class="v260-note">정보공개청구는 별도로 <b>#infoRequest</b>에 문구가 준비되어 있습니다. '
      + '전화·문구는 담당자 확인용이고, 법적 효력은 문서 내용과 기한에 따라 달라집니다.</p>'
      + '<p class="sg5c-foot"><i class="sg5c-date">' + ico('i-calendar', 9) + '기준 ' + ASOF + '</i>'
      + '연락처 · <b>부산광역시 정비사업 통합홈페이지 담당자 표</b>(금정구 051-519-4611, 확인 2026-12-09). '
      + '기한 · <b>도시정비법 §116·§117</b>. 이 화면은 안내이며 <b>법률 자문이 아닙니다</b>.</p>'
      + '</div>';
  }

  function buildHelpPath() {
    var sec = $('sg5HelpPath');
    if (!sec) {
      sec = newSection('sg5HelpPath', '자료·투표 · 도움',
        '막혔을 때 — 창구 4단계',
        '조합 → 금정구청 → 부산시 분쟁조정 → 법원. <b>어디에, 언제까지, 무엇을 들고</b> 가는지 한 화면에 정리했습니다.',
        'i-phone');
      sec.innerHTML += hpHtml();

      sec.addEventListener('click', function (e) {
        var cp = e.target.closest ? e.target.closest('[data-copy]') : null;
        if (cp) {
          var k = cp.getAttribute('data-copy');
          copyText(HP_TEXT[k] || '');
          haptic();
          toast('보낼 문구를 복사했습니다.');
          return;
        }
        var go = e.target.closest ? e.target.closest('[data-v260go]') : null;
        if (go) { haptic(); jump(go.getAttribute('data-v260go')); }
      });
    }
    place(sec, $('infoRequest'), $('pane-docs'));
    if (sec.parentNode === $('pane-biz')) place(sec, $('infoRequest'), $('pane-docs'));

    /* #action 하단 "문제가 생겼을 때" */
    var act = $('action');
    if (act && !act.querySelector('.v260-help-link')) {
      var b = mk('button', 'v260-link v260-help-link sg5-h44');
      b.type = 'button';
      b.innerHTML = ico('i-phone', 12) + '문제가 생겼을 때 — 창구 4단계';
      b.addEventListener('click', function () { haptic(); jump('sg5HelpPath'); });
      var note = act.querySelector('.v2-note');
      if (note && note.parentNode) note.parentNode.insertBefore(b, note.nextSibling);
      else act.appendChild(b);
    }
  }

  /* ── #v200Lease 상단 "집주인 / 세입자" 2탭 ───────────────────────────── */
  function leaseTabs() {
    var sec = $('v200Lease');
    if (!sec || sec.querySelector('.v260-lease-tabs')) return;
    var host = mk('div', 'v260-seg v260-lease-tabs');
    host.setAttribute('role', 'tablist');
    host.setAttribute('aria-label', '임대차 — 집주인과 세입자');
    host.style.margin = '2px 0 10px';
    host.innerHTML = '<button type="button" data-ltab="owner" class="on">집주인(보증금·명도)</button>'
      + '<button type="button" data-ltab="tenant">세입자(받을 돈)</button>';
    host.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-ltab]') : null;
      if (!b) return;
      haptic();
      var k = b.getAttribute('data-ltab');
      Array.prototype.forEach.call(host.querySelectorAll('[data-ltab]'), function (x) {
        x.classList.toggle('on', x === b);
      });
      if (k === 'tenant') {
        jump('sg5TenantComp');
        /* 잠깐 세입자를 비춘 뒤 집주인으로 돌린다 — 이 화면의 계산기는 집주인 것이다 */
        setTimeout(function () {
          Array.prototype.forEach.call(host.querySelectorAll('[data-ltab]'), function (x) {
            x.classList.toggle('on', x.getAttribute('data-ltab') === 'owner');
          });
        }, 900);
      } else jump('v200Lease');
    });
    var desc = sec.querySelector('.section-desc');
    if (desc && desc.parentNode) desc.parentNode.insertBefore(host, desc.nextSibling);
    else sec.insertBefore(host, sec.firstChild);
  }

  /* ── 시작 ─────────────────────────────────────────────────────────────── */
  function boot() {
    injectCss();
    safe('succession', buildSuccession);
    safe('tenant', buildTenant);
    safe('temphome', buildTempHome);
    safe('helppath', buildHelpPath);
    safe('leasetabs', leaseTabs);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  [600, 1200, 2200, 3600, 5600, 8600].forEach(function (ms) {
    setTimeout(function () { safe('late', boot); }, ms);
  });
})();
