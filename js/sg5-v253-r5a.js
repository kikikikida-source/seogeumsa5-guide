/* ═══════════════════════════════════════════════════════════════════════════
   v253 · R5 1차 — iOS 카드 규격 · 그림 인덱스 · 땅 · 밀도 · 토네이도
   ───────────────────────────────────────────────────────────────────────────
   ① ⑧ 차트 카드 6단 규격  — ①분류 눈썹 ②질문 제목 ③결론 한 줄 ④큰 숫자·단위
                              ⑤기준일·출처 ⑥범례/축 을 12장에 같은 문법으로.
      · 새 숫자를 만들지 않고, 이미 카드에 있는 값에서 결론만 뽑습니다.
   ② ⑨ 그림 28장 인덱스    — #infoGraphic 맨 위 #sg5IgIndex, #a246Sheet 맨 위 연결,
                              떠 있던 목차 알약을 탭 상단 얇은 진행선으로 대체.
   ③ ⑤ 땅 1㎡에 지상 2.89㎡ — #rgSummary 뒤 #sg5Density (+ #progress 용적률 칩)
   ④ ④ 땅의 구성 트리맵    — #design 뒤 #sg5LandMix (+ #sg5DistrictShare 링크)
   ⑤ ⑦ 분담금 토네이도      — #calc 뒤 #sg5Tornado
   · 새 api/*.js 없음 · 저장하는 새 입력 없음 · 기존 기능은 지우지 않습니다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v253) return;
  window.__sg5v253 = 1;

  var V = 'v253';
  var D = document;

  /* ── 도구 ─────────────────────────────────────────────────────────────── */
  function $(id) { return D.getElementById(id); }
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
  function man(n) { return (Math.round((Number(n) || 0) / 10000)).toLocaleString(); }
  function eok(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    var e = Math.floor(n / 100000000), m = Math.round((n % 100000000) / 10000);
    if (e && m) return e + '억 ' + m.toLocaleString() + '만';
    if (e) return e + '억';
    return m.toLocaleString() + '만';
  }
  function pct(a, b) { return b ? (a / b * 100) : 0; }
  function haptic() { try { if (navigator.vibrate) navigator.vibrate(6); } catch (e) {} }
  function jump(id) {
    var el = $(id);
    if (!el) return;
    if (typeof window.sg5JumpTo === 'function') { window.sg5JumpTo(id); return; }
    try { el.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {}
  }
  function mk(tag, cls) { var el = D.createElement(tag); if (cls) el.className = cls; return el; }
  function today() {
    var n = new Date();
    return n.getFullYear() + '-' + (n.getMonth() < 9 ? '0' : '') + (n.getMonth() + 1) + '-' + (n.getDate() < 10 ? '0' : '') + n.getDate();
  }

  /* ═══════════════════════════════════════════════════════════════════════
     0. 스타일
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* ── 6단 규격 (⑧) ───────────────────────────────────────────────── */
    '.sg5c-card{position:relative}',
    '.sg5c-eb{display:flex;align-items:center;gap:5px;margin:0 0 5px;font-size:.68rem;font-weight:800;letter-spacing:.02em;line-height:1.2;color:var(--v5-brand,#1688F0);text-transform:none}',
    '.sg5c-eb::before{content:"";width:5px;height:5px;border-radius:50%;background: currentColor;opacity:.85;flex:0 0 auto}',
    '.sg5c-lead{margin:6px 0 0;font-size:.76rem;font-weight:700;line-height:1.5;letter-spacing:-.025em;color:var(--v5-ink,#0f172a);word-break:keep-all}',
    '.sg5c-lead b{font-weight:900;color:#0B5FBD}',
    'html[data-theme="dark"] .sg5c-lead b{color:#7FB9FF}',
    '.sg5c-big{display:flex;align-items:baseline;gap:5px;flex-wrap:wrap;margin:9px 0 1px}',
    '.sg5c-big b{font-size:1.72rem;font-weight:800;letter-spacing:-.055em;line-height:1;font-variant-numeric:tabular-nums;color:var(--v5-ink,#0f172a)}',
    '.sg5c-big u{text-decoration:none;font-size:.72rem;font-weight:800;color:var(--v5-sub,#54657c);letter-spacing:-.02em}',
    '.sg5c-big em{font-style:normal;font-size:.6rem;font-weight:700;color:var(--v5-sub,#54657c);letter-spacing:-.02em;padding-bottom:3px}',
    '.sg5c-date{display:inline-flex;align-items:center;gap:4px;font-style:normal;font-size:.68rem;font-weight:800;letter-spacing:-.01em;color:#0B5FBD;background:rgba(22,136,240,.09);border:1px solid rgba(22,136,240,.16);border-radius:999px;padding:2px 7px;margin-right:5px;vertical-align:1px;white-space:nowrap}',
    'html[data-theme="dark"] .sg5c-date{color:#9CCCFF;background:rgba(95,176,255,.13);border-color:rgba(95,176,255,.24)}',
    '.sg5c-foot{margin:10px 0 0;padding-top:8px;border-top:1px solid var(--v5-line,rgba(15,23,42,.1));font-size:.58rem;font-weight:700;line-height:1.55;color:var(--v5-sub,#54657c);word-break:keep-all}',
    '.sg5c-foot b{color:var(--v5-ink,#0f172a);font-weight:800}',
    /* ⑥ 범례·축 — 카드마다 다르던 크기를 한 값으로 */
    '.sg5c-card .v230-leg{min-height:31px}',
    '.sg5c-card .v230-leg b{font-size:.71rem}',
    '.sg5c-card .v230-leg .n,.sg5c-card .v230-leg .p{font-size:.66rem}',
    '.sg5c-card .v230-key span{font-size:.57rem}',
    '.sg5c-card .v185-pos-ax span,.sg5c-card .v230-scale{font-size:.56rem}',
    '.sg5c-card .v234-legend span,.sg5c-card .v234-be-x span{font-size:.56rem}',
    '.sg5c-card .v2-assume-ticks span{font-size:.55rem}',
    '.sg5c-card svg text{font-weight:700}',

    /* ── ⑨ 탭 상단 얇은 진행선(알약 대체) ────────────────────────────── */
    '#sg5cProg{position:fixed;left:0;top:0;height:2px;width:0;z-index:9350;background:linear-gradient(90deg,rgba(22,136,240,.25),var(--v5-brand,#1688F0));border-radius:0 2px 2px 0;transition:width .12s linear;pointer-events:none;opacity:0}',
    '#sg5cProg.on{opacity:.9}',
    'html[data-theme="dark"] #sg5cProg{background:linear-gradient(90deg,rgba(95,176,255,.25),#5FB0FF)}',

    /* ── ⑨ 그림 인덱스 ──────────────────────────────────────────────── */
    '.sg5ix{margin:12px 0 4px;border:1px solid var(--v5-line,rgba(15,23,42,.1));border-radius:18px;background:var(--v5-bg,#ffffff);padding:13px 12px 11px}',
    '.sg5ix-h{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap}',
    '.sg5ix-h b{font-size:.86rem;font-weight:900;letter-spacing:-.03em;color:var(--v5-ink,#0f172a)}',
    '.sg5ix-h span{font-size:.58rem;font-weight:800;color:var(--v5-sub,#54657c);letter-spacing:-.01em}',
    '.sg5ix-cats{display:flex;flex-wrap:wrap;gap:4px;margin-top:7px}',
    '.sg5ix-c{display:inline-flex;align-items:center;gap:4px;font-size:.56rem;font-weight:800;color:var(--v5-sub,#54657c);background:var(--v5-soft,#f6f9fd);border:1px solid var(--v5-line,rgba(15,23,42,.1));border-radius:999px;padding:3px 8px}',
    '.sg5ix-c i{width:6px;height:6px;border-radius:50%;display:inline-block}',
    '.sg5ix-list{list-style:none;margin:9px 0 0;padding:0;display:flex;flex-direction:column}',
    '.sg5ix-row{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;padding:7px 4px;border:0;border-top:1px solid var(--v5-line,rgba(15,23,42,.1));background:none;font-family:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent;border-radius:0}',
    '.sg5ix-list li:first-child .sg5ix-row{border-top:0}',
    '.sg5ix-row:active{background:var(--v5-soft,#f6f9fd)}',
    '.sg5ix-n{flex:0 0 auto;display:inline-grid;place-items:center;width:19px;height:19px;border-radius:6px;background:var(--v5-soft,#f6f9fd);color:var(--v5-sub,#54657c);font-size:.55rem;font-weight:900;font-variant-numeric:tabular-nums}',
    '.sg5ix-n i{width:8px;height:8px;border-radius:50%;display:block}',
    '.sg5ix-t{flex:0 0 auto;max-width:44%;font-size:.73rem;font-weight:800;letter-spacing:-.03em;color:var(--v5-ink,#0f172a);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.sg5ix-c2{flex:1 1 auto;min-width:0;font-size:.62rem;font-weight:700;color:var(--v5-sub,#54657c);letter-spacing:-.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:right}',
    '.sg5ix-row .chev{flex:0 0 auto;font-size:.8rem;color:var(--v5-sub,#54657c);opacity:.6}',
    '.sg5ix-grp{margin:10px 0 2px;font-size:.56rem;font-weight:900;letter-spacing:.02em;color:var(--v5-brand,#1688F0)}',
    '.sg5ix-more{display:flex;align-items:center;justify-content:center;gap:5px;width:100%;min-height:40px;margin-top:8px;border-radius:12px;border:1px solid var(--v5-line,rgba(15,23,42,.1));background:var(--v5-soft,#f6f9fd);color:#0B5FBD;font-family:inherit;font-size:.7rem;font-weight:900;letter-spacing:-.02em;cursor:pointer}',
    'html[data-theme="dark"] .sg5ix-more{color:#8CC7FF}',
    '.sg5ix-more:active{transform:scale(.99)}',
    '.sg5ix-sheetrow{display:flex;align-items:center;gap:7px;width:100%;min-height:44px;margin:2px 0 6px;padding:0 10px;border-radius:12px;border:1px solid rgba(22,136,240,.22);background:rgba(22,136,240,.08);color:#1266c4;font-family:inherit;font-size:.72rem;font-weight:900;letter-spacing:-.02em;cursor:pointer}',
    'html[data-theme="dark"] .sg5ix-sheetrow{color:#BFE0FF;background:rgba(95,176,255,.12);border-color:rgba(95,176,255,.24)}',
    '.sg5ix-sheetrow .n{margin-left:auto;font-size:.6rem;font-weight:800;opacity:.75}',

    /* ── ⑤ 밀도 ────────────────────────────────────────────────────── */
    '.sg5d{margin:10px 0 0;border:1px solid var(--v5-line,rgba(15,23,42,.1));border-radius:18px;background:var(--v5-bg,#ffffff);padding:14px 13px 12px}',
    '.sg5d-kpi{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:10px}',
    '.sg5d-k{border:1px solid var(--v5-line,rgba(15,23,42,.1));border-radius:13px;padding:8px 10px;background:var(--v5-soft,#f6f9fd)}',
    '.sg5d-k u{display:block;text-decoration:none;font-size:.55rem;font-weight:800;color:var(--v5-sub,#54657c);letter-spacing:-.01em}',
    '.sg5d-k b{display:block;font-size:1.02rem;font-weight:900;letter-spacing:-.045em;line-height:1.15;color:var(--v5-ink,#0f172a);font-variant-numeric:tabular-nums;margin-top:2px}',
    '.sg5d-k b small{font-size:.58rem;font-weight:800;letter-spacing:-.01em;color:var(--v5-sub,#54657c);margin-left:1px}',
    '.sg5d-fig{display:block;width:100%;max-width:360px;height:auto;margin:12px auto 2px;overflow:visible}',
    '.sg5d-fig .base{fill:rgba(22,136,240,.14);stroke:var(--v5-brand,#1688F0);stroke-width:1.4}',
    '.sg5d-fig .stack{fill:rgba(22,136,240,.30);stroke:var(--v5-brand,#1688F0);stroke-width:1.4}',
    '.sg5d-fig .fl{stroke:var(--v5-bg,#ffffff);stroke-width:1.6;opacity:.9}',
    '.sg5d-fig .tx{fill:var(--v5-ink,#0f172a);font-size:9.5px;font-weight:800;font-family:inherit;letter-spacing:-.02em}',
    '.sg5d-fig .ts{fill:var(--v5-sub,#54657c);font-size:8.4px;font-weight:700;font-family:inherit;letter-spacing:-.02em}',
    'html[data-theme="dark"] .sg5d-fig .base{fill:rgba(95,176,255,.16)}',
    'html[data-theme="dark"] .sg5d-fig .stack{fill:rgba(95,176,255,.34)}',
    '.sg5d-ax{margin-top:12px}',
    '.sg5d-ax-h{display:flex;align-items:baseline;justify-content:space-between;gap:6px;font-size:.6rem;font-weight:800;color:var(--v5-sub,#54657c)}',
    '.sg5d-ax-h b{font-size:.74rem;font-weight:900;color:var(--v5-ink,#0f172a);letter-spacing:-.03em;font-variant-numeric:tabular-nums}',
    '.sg5d-track{position:relative;height:10px;margin:7px 0 0;border-radius:6px;background:linear-gradient(90deg,#EDF2F8,#DCE7F4);overflow:visible}',
    'html[data-theme="dark"] .sg5d-track{background:linear-gradient(90deg,rgba(148,163,184,.14),rgba(148,163,184,.26))}',
    '.sg5d-band{position:absolute;top:0;bottom:0;border-radius:4px;background:rgba(31,163,74,.28);border:1px solid rgba(31,163,74,.5)}',
    '.sg5d-med{position:absolute;top:-4px;bottom:-4px;width:2px;background:var(--v5-sub,#54657c);opacity:.55;border-radius:2px}',
    '.sg5d-dot{position:absolute;top:50%;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:var(--v5-brand,#1688F0);border:2px solid var(--v5-bg,#ffffff);box-shadow:0 1px 4px rgba(0,0,0,.2)}',
    '/* v364 · 눈금은 트랙의 실제 비율 위치에 — space-between 이면 300% 글자 중심이 */',
    '/* 트랙 75%보다 왼쪽으로 밀려 288.9% 점이 300% 위에 놓인 것처럼 보였다 */',
    '.sg5d-scale{position:relative;height:13px;margin-top:5px;font-size:.53rem;font-weight:800;color:var(--v5-sub,#54657c);font-variant-numeric:tabular-nums}',
    '.sg5d-scale span{position:absolute;top:0;white-space:nowrap}',
    '.sg5d-tick{position:absolute;top:-3px;bottom:-3px;width:1px;border-radius:1px;background:rgba(84,101,124,.42);pointer-events:none}',
    'html[data-theme="dark"] .sg5d-tick{background:rgba(196,212,232,.4)}',
    '.sg5d-key{display:flex;flex-wrap:wrap;gap:4px 10px;margin-top:8px;font-size:.55rem;font-weight:800;color:var(--v5-sub,#54657c)}',
    '.sg5d-key span{display:inline-flex;align-items:center;gap:4px}',
    '.sg5d-key i{width:9px;height:9px;border-radius:3px;display:inline-block}',
    '.sg5d-facts{margin:10px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:0}',
    '.sg5d-facts li{display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-top:1px solid var(--v5-line,rgba(15,23,42,.1));font-size:.64rem;font-weight:700;color:var(--v5-sub,#54657c);letter-spacing:-.02em;word-break:keep-all}',
    '.sg5d-facts li b{font-weight:900;color:var(--v5-ink,#0f172a);font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}',
    '.sg5d-chip{display:inline-flex;align-items:center;gap:4px;height:26px;margin:6px 0 0 6px;padding:0 10px;border-radius:999px;border:1px solid rgba(22,136,240,.24);background:rgba(22,136,240,.09);color:#1266c4;font-family:inherit;font-size:.62rem;font-weight:900;letter-spacing:-.02em;cursor:pointer;vertical-align:middle}',
    'html[data-theme="dark"] .sg5d-chip{color:#BFE0FF;background:rgba(95,176,255,.13);border-color:rgba(95,176,255,.26)}',

    /* ── ④ 땅 ──────────────────────────────────────────────────────── */
    '.sg5lm{margin:10px 0 0;border:1px solid var(--v5-line,rgba(15,23,42,.1));border-radius:18px;background:var(--v5-bg,#ffffff);padding:14px 13px 12px}',
    '.sg5lm-chips{display:flex;gap:5px;margin-top:9px}',
    '.sg5lm-chip{flex:1 1 0;min-height:34px;border-radius:11px;border:1px solid var(--v5-line,rgba(15,23,42,.1));background:var(--v5-soft,#f6f9fd);color:var(--v5-sub,#54657c);font-family:inherit;font-size:.66rem;font-weight:900;letter-spacing:-.02em;cursor:pointer}',
    '.sg5lm-chip[aria-pressed="true"]{background:#0B5FBD;border-color:#0B5FBD;color:#fff !important}',
    'html[data-theme="dark"] .sg5lm-chip[aria-pressed="true"]{background:#5FB0FF;border-color:#5FB0FF;color:#04121f !important}',
    '.sg5lm-big{display:flex;align-items:baseline;gap:5px;margin-top:10px}',
    '.sg5lm-big b{font-size:1.5rem;font-weight:800;letter-spacing:-.05em;line-height:1;color:var(--v5-ink,#0f172a);font-variant-numeric:tabular-nums}',
    '.sg5lm-big span{font-size:.62rem;font-weight:800;color:var(--v5-sub,#54657c)}',
    '.sg5lm-bar{display:flex;width:100%;height:26px;margin-top:8px;border-radius:8px;overflow:hidden;background:var(--v5-soft,#f6f9fd)}',
    '.sg5lm-bar i{position:relative;height:100%;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:11px;font-weight:900;color:#fff;letter-spacing:-.02em;overflow:hidden}',
    '.sg5lm-map{display:block;width:100%;height:auto;margin-top:9px;border-radius:10px;overflow:hidden}',
    '.sg5lm-map rect{stroke:var(--v5-bg,#ffffff);stroke-width:1.6}',
    '.sg5lm-map .t{font-size:11px;font-weight:900;fill:#fff;font-family:inherit;letter-spacing:-.03em}',
    '.sg5lm-map .s{font-size:10.5px;font-weight:800;fill:#fff;font-family:inherit;letter-spacing:-.02em}',
    '.sg5lm-leg{display:flex;flex-wrap:wrap;gap:3px 9px;margin-top:9px;font-size:11px;font-weight:800;color:var(--v5-sub,#54657c)}',
    '.sg5lm-leg span{display:inline-flex;align-items:center;gap:4px}',
    '.sg5lm-leg i{width:9px;height:9px;border-radius:3px;display:inline-block}',
    '.sg5lm-leg b{color:var(--v5-ink,#0f172a);font-weight:900;font-variant-numeric:tabular-nums}',
    '.sg5lm-note{margin:9px 0 0;padding:8px 10px;border-radius:11px;background:var(--v5-soft,#f6f9fd);font-size:.6rem;font-weight:700;line-height:1.5;color:var(--v5-sub,#54657c);word-break:keep-all}',
    '.sg5lm-note b{color:var(--v5-ink,#0f172a);font-weight:900}',
    '.sg5lm-link{display:inline-flex;align-items:center;gap:4px;min-height:34px;margin-top:8px;padding:0 11px;border-radius:999px;border:1px solid var(--v5-line,rgba(15,23,42,.1));background:var(--v5-soft,#f6f9fd);color:var(--v5-brand,#1688F0);font-family:inherit;font-size:.62rem;font-weight:900;letter-spacing:-.02em;cursor:pointer}',

    /* ── ⑦ 토네이도 ────────────────────────────────────────────────── */
    '.sg5to{margin:10px 0 0;border:1px solid var(--v5-line,rgba(15,23,42,.1));border-radius:18px;background:var(--v5-bg,#ffffff);padding:14px 13px 12px}',
    '.sg5to-rows{display:flex;flex-direction:column;gap:9px;margin-top:12px}',
    '.sg5to-row{display:grid;grid-template-columns:78px 1fr;gap:6px;align-items:center}',
    '.sg5to-k{display:flex;flex-direction:column;gap:1px;font-size:.6rem;font-weight:900;color:var(--v5-ink,#0f172a);letter-spacing:-.03em;line-height:1.2;word-break:keep-all}',
    '.sg5to-k em{font-style:normal;font-size:.52rem;font-weight:800;color:var(--v5-sub,#54657c)}',
    /* v363 · 사용자 요청 — 좌우 막대를 0 기준선에서 완전 대칭으로(왼쪽은 왼끝만·오른쪽은 오른끝만 둥글게),
       가운데에 얇은 세로 기준선을 세워 토네이도 모양을 반듯하게. */
    '.sg5to-track{display:flex;height:20px;border-radius:999px;position:relative;background:var(--v5-soft,#f6f9fd)}',
    '.sg5to-track::after{content:"";position:absolute;left:calc(50% - .75px);top:-2px;bottom:-2px;width:1.5px;',
    '  border-radius:2px;background:var(--v5-sub,#54657c);opacity:.55;z-index:3;pointer-events:none}',
    'html[data-theme="dark"] .sg5to-track::after{background:#C9D8EC;opacity:.5}',
    '.sg5to-half{position:relative;width:50%;height:100%;display:flex;align-items:center}',
    '.sg5to-half.l{justify-content:flex-end}',
    '.sg5to-half.r{justify-content:flex-start}',
    '.sg5to-half i{display:block;height:100%;font-style:normal}',
    '.sg5to-half.l i{background:linear-gradient(90deg,rgba(22,136,240,.35),#1688F0);border-radius:999px 0 0 999px}',
    '.sg5to-half.r i{background:linear-gradient(90deg,#E8743B,rgba(232,116,59,.35));border-radius:0 999px 999px 0}',
    '.sg5to-v{grid-column:2;display:flex;justify-content:space-between;gap:6px;margin-top:-3px;font-size:.68rem;font-weight:800;color:var(--v5-sub,#54657c);font-variant-numeric:tabular-nums}',
    '.sg5to-v b{font-weight:900}',
    '.sg5to-v .n{color:#1266c4}',
    'html[data-theme="dark"] .sg5to-v .n{color:#8CC7FF}',
    '.sg5to-v .p{color:#A64C1A}',
    'html[data-theme="dark"] .sg5to-v .p{color:#FFB48A}',
    '.sg5to-ax{display:flex;align-items:center;gap:6px;margin-top:9px;font-size:.65rem;font-weight:800;color:var(--v5-sub,#54657c)}',
    '.sg5to-ax i{flex:1 1 auto;height:1px;background:var(--v5-line,rgba(15,23,42,.1))}',
    '.sg5to-base{margin:9px 0 0;padding:8px 10px;border-radius:11px;background:var(--v5-soft,#f6f9fd);font-size:.6rem;font-weight:700;line-height:1.5;color:var(--v5-sub,#54657c);word-break:keep-all}',
    '.sg5to-base b{color:var(--v5-ink,#0f172a);font-weight:900}',
    '.sg5to-badge{display:inline-flex;align-items:center;height:19px;padding:0 7px;border-radius:999px;background:rgba(192,90,33,.12);border:1px solid rgba(192,90,33,.26);color:#A64C1A;font-size:.53rem;font-weight:900;letter-spacing:-.01em;vertical-align:1px;margin-left:5px}',
    'html[data-theme="dark"] .sg5to-badge{color:#FFB48A;background:rgba(255,180,138,.12);border-color:rgba(255,180,138,.24)}',

    '@media (max-width:359px){',
    '  .sg5to-row{grid-template-columns:70px 1fr}',
    '  .sg5ix-t{max-width:34%}',
    '  .sg5c-big b{font-size:1.56rem}',
    '}'
  ].join('\n');

  function injectCss() {
    var el = $('sg5V253Css');
    if (!el) {
      el = mk('style');
      el.id = 'sg5V253Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== V) { el.textContent = CSS; el.setAttribute('data-v', V); }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     1. ⑧ 차트 카드 6단 규격
     ═══════════════════════════════════════════════════════════════════════ */
  /* v331 · 같은 카드 안에 같은 종류(키커·결론·큰 숫자·기준일)는 딱 한 벌만 남긴다.
     원인: v330의 저대비 교정이 카드의 `data-sg5c` 가드를 자기 표시로 쓰면서
     resetPatch 때 함께 지웠고, 그 뒤 부팅 타이머·옵저버가 규격을 다시 얹어
     키커 ×3 · 결론 ×3 · 큰 숫자 ×3 이 쌓였다(2026-12-12 사용자 캡처 6장).
     이제는 속성 가드에 기대지 않고 '실제 DOM 에 한 벌만' 을 지킨다. */
  function keepOne(el, sel, removeAll) {
    var list = el.querySelectorAll(sel);
    if (removeAll) {
      for (var k = list.length - 1; k >= 0; k--) {
        if (list[k].parentNode) list[k].parentNode.removeChild(list[k]);
      }
      return null;
    }
    for (var i = list.length - 1; i >= 1; i--) {
      if (list[i].parentNode) list[i].parentNode.removeChild(list[i]);
    }
    return list[0] || null;
  }

  function applySpec(el, cfg) {
    if (!el || !el.querySelector) return;
    var h3 = el.querySelector('h3');
    if (!h3) return;
    el.classList.add('sg5c-card');
    el.setAttribute('data-sg5spec', '1');

    /* ① 분류 눈썹 */
    if (cfg.eb) {
      var eb = keepOne(el, '.sg5c-eb');
      if (!eb) {
        eb = mk('div', 'sg5c-eb');
        h3.parentNode.insertBefore(eb, h3);
      }
      if (eb.textContent !== cfg.eb) eb.textContent = cfg.eb;
    }
    /* ③ 결론 한 줄 */
    if (cfg.lead) {
      var txt = typeof cfg.lead === 'function' ? cfg.lead() : cfg.lead;
      if (txt) {
        var p = keepOne(el, '.sg5c-lead');
        if (!p) {
          p = mk('p', 'sg5c-lead');
          h3.parentNode.insertBefore(p, h3.nextSibling);
          p.innerHTML = txt;
        } else if (p.innerHTML !== txt) {
          p.innerHTML = txt;
        }
      }
    }
    /* ④ 큰 숫자·단위 */
    if (cfg.big && cfg.big.v) {
      var bigHtml = '<b>' + esc(cfg.big.v) + '</b><u>' + esc(cfg.big.u || '') + '</u>'
        + (cfg.big.s ? '<em>' + esc(cfg.big.s) + '</em>' : '');
      var big = keepOne(el, '.sg5c-big');
      if (!big) {
        big = mk('div', 'sg5c-big');
        var leadEl = el.querySelector('.sg5c-lead');
        h3.parentNode.insertBefore(big, leadEl ? leadEl.nextSibling : h3.nextSibling);
        big.innerHTML = bigHtml;
      } else if (big.innerHTML !== bigHtml) {
        big.innerHTML = bigHtml;
      }
    }
    /* ⑤ 기준일·출처 */
    foot(el, cfg.date, cfg.src);
  }

  function foot(el, date, src) {
    if (!el) return;
    keepOne(el, '.sg5c-foot');
    if (el.querySelector('.sg5c-foot, .sg5c-date')) return;
    var chip = '<i class="sg5c-date">' + ico('i-calendar', 9) + '기준일 ' + esc(date || today()) + '</i>';
    var cap = el.querySelector('.v230-cap');
    if (cap) {
      cap.classList.add('sg5c-cap');
      cap.insertAdjacentHTML('afterbegin', chip);
      if (src && !cap.getAttribute('data-src')) { cap.setAttribute('data-src', '1'); }
      return;
    }
    var f = mk('p', 'sg5c-foot');
    f.innerHTML = chip + esc(src || '서금사5구역 공개 자료');
    el.appendChild(f);
  }

  function specTargets() {
    var list = [];
    var ig = $('infoGraphic');
    var igc = ig ? ig.querySelectorAll('.ig-card') : [];
    if (igc[0]) list.push([igc[0], {
      eb: '사업 · 위치', lead: '세대수는 부산 378곳 중 <b>5번째</b>로 많습니다.',
      big: { v: '5', u: '위', s: '/ 378곳 · 세대수 3,802세대' }, date: '2026-12-09', src: '부산 정비구역 378곳'
    }]);
    if (igc[1]) list.push([igc[1], {
      eb: '내 돈 · 분담금', lead: '추가 분담금이 총 필요자금의 <b>94%</b>입니다.',
      big: { v: '4억 2,778만', u: '원', s: '84㎡ 추가 분담금' }, date: '2026-12-09', src: 'MY BOX · 분양가 6.278억'
    }]);
    if (igc[2]) list.push([igc[2], {
      eb: '내 돈 · 민감도', lead: '평당 50만 원이 오르면 84㎡ 부담이 <b>1,700만 원</b> 늘어납니다.',
      big: { v: '1,700만', u: '원', s: '평당 +50만 원일 때' }, date: '2026-12-09', src: '평당 750만 원 기준'
    }]);

    var honey = $('sg5HoneycombBox');
    if (honey) list.push([honey, {
      eb: '사업 · 세대 구성', lead: '84㎡가 절반 이상(<b>57.4%</b>)입니다.',
      big: { v: '57.4', u: '%', s: '84㎡ 비중 · 2,183세대' }, date: '2024-07-29', src: '금정구 고시 제2024-113호 8. 주택규모'
    }]);
    var fan = $('sg5FanChartBox');
    if (fan) list.push([fan, {
      eb: '내 돈 · 지연', lead: function () {
        try {
          var d = window.SG5V230 && window.SG5V230.fan ? window.SG5V230.fan() : null;
          if (!d) return '1년 늦을 때마다 내 부담이 위로 벌어집니다.';
          var a = d.series[1][0].tot, b = d.series[1][d.series[1].length - 1].tot;
          return '5년 늦으면 +3% 기준 <b>' + eok(b - a) + ' 원</b>이 더 붙습니다.';
        } catch (e) { return '1년 늦을 때마다 내 부담이 위로 벌어집니다.'; }
      },
      big: null, date: '2026-12-09', src: '평당 공사비 750만 · 연 4.5% 가정'
    }]);
    var swim = $('sg5SwimlaneBox');
    if (swim) list.push([swim, {
      eb: '사업 · 자금 흐름', lead: '6단계 가운데 3단계에서 내가 조합·은행에 돈을 냅니다.',
      big: { v: '6', u: '단계', s: '돈·서류가 오가는 지점' }, date: '2026-12-09', src: '관리처분계획(안) 전 가정'
    }]);
    var heat = $('sg5ActivityHeatmap');
    if (heat) list.push([heat, {
      eb: '사업 · 활동 기록', lead: '2026년 6월이 가장 바빴습니다(<b>21건</b>).',
      big: { v: '21', u: '건', s: '2026년 6월 · 부산 전체' }, date: '2026-12', src: '부산 정비구역 378곳 단계 이정표'
    }]);
    var be = $('sg5BreakevenChart');
    if (be) list.push([be, {
      eb: '내 돈 · 손익분기', lead: '평당 <b>1,930만 원</b>에서 비례율이 100%가 됩니다.',
      big: { v: '1,930만', u: '원', s: '평당 손익분기(가정)' }, date: '2026-12-09', src: '일반분양 1,115세대 · 종전자산 8,974억 가정'
    }]);
    var bud = $('sg5Budget100');
    if (bud) list.push([bud, {
      eb: '내 돈 · 사업수지', lead: '지출의 <b>74%</b>가 공사비입니다.',
      big: { v: '74', u: '%', s: '지출 중 공사비' }, date: '2026-12-09', src: '평당 750만 · 3,802세대 가정'
    }]);
    /* #sg5Density · #sg5Tornado 는 처음부터 6단 규격으로 그렸으므로 여기서 손대지 않는다. */
    return list;
  }

  function applySpecAll() {
    var list = specTargets();
    for (var i = 0; i < list.length; i++) {
      try { applySpec(list[i][0], list[i][1]); } catch (e) {}
    }
    /* #delay — 섹션 자체에 결론 한 줄과 기준일을 붙인다(카드 h3 없음) */
    var dl = $('delay');
    if (dl && dl.getAttribute('data-sg5spec') !== '1') {
      var desc = dl.querySelector('.section-desc');
      if (desc && !dl.querySelector('.sg5c-lead')) {
        dl.setAttribute('data-sg5spec', '1');
        dl.classList.add('sg5c-card');
        var d = 0;
        try {
          /* v382 — 제목(#v2DelayDays)과 같은 함수를 쓴다. 예전엔 Date.now() 경과 밀리초를
             반올림해 하루가 더 붙었고(제목 869일 / 리드문 870일), 기기 시간대에 따라 값도 달라졌다. */
          d = window.SG5DaysSince
            ? window.SG5DaysSince(2024, 7, 29)
            : Math.round((Date.now() - new Date(2024, 6, 29).getTime()) / 86400000);
        } catch (e) {}
        if (typeof window.SG5_DELAY_DAYS === 'number') d = window.SG5_DELAY_DAYS;
        var per = $('v2CostPer');
        var p = mk('p', 'sg5c-lead');
        p.innerHTML = '인가 후 <b>' + n0(d) + '일</b>'
          + (per ? ' — 세대당 누적 금융비용 <b>' + esc(per.textContent.trim()) + '</b>' : '') + '.';
        desc.parentNode.insertBefore(p, desc.nextSibling);
        var f = mk('p', 'sg5c-foot');
        f.innerHTML = '<i class="sg5c-date">' + ico('i-calendar', 9) + '오늘 자동 계산</i>'
          + '근거 · 2024. 7. 29. 사업시행계획인가 고시 · 세대당 연 710만 원 가정';
        var grid = dl.querySelector('.v2-delay-grid');
        (grid ? grid : desc).parentNode.insertBefore(f, (grid ? grid : desc).nextSibling);
      }
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     2. ⑨ 그림 28장 인덱스 (+ 탭 상단 진행선)
     ═══════════════════════════════════════════════════════════════════════ */
  var FIGS = [
    { id: 'rgSummary', cat: '사업', t: '사업 요약', c: '사업시행계획 변경인가 · 무산 가능성 낮음', pick: 0 },
    { id: 'delay', cat: '사업', t: '지연 경과', c: function () {
        var d = typeof window.SG5_DELAY_DAYS === 'number' ? window.SG5_DELAY_DAYS : (window.SG5DaysSince ? window.SG5DaysSince(2024, 7, 29) : 0);
        var per = document.getElementById('v2CostPer');
        return '인가 후 ' + d.toLocaleString('ko-KR') + '일' + (per && per.textContent.trim() ? ' · 세대당 ' + per.textContent.trim() : '');
      } },
    { id: 'progress', cat: '사업', t: '8단계 현황', c: '4단계에서 사업시행계획 변경인가 진행', pick: 0 },
    { id: 'sg5DelayMap', cat: '사업', t: '단계별 지연 지도', c: '4구간을 부산 평균값과 비교' },
    { id: 'sg5MyYears', cat: '사업', t: '내 나이로 보는 일정', c: '2027년·2034년을 내 나이로' },
    { id: 'design', cat: '사업', t: '단지 비전·평형 구성', c: '3,802세대 · 84㎡ 57%' },
    { id: 'sun3d', cat: '사업', t: '3D 일조량', c: '동·층별 겨울 햇빛 시간' },
    { id: 'rightValueCalc', cat: '권리', t: '권리가액 역산기', c: '공시가격으로 감정가 범위' },
    { id: 'calc', cat: '내 돈', t: '분담금 계산기', c: '비례율 100%면 84㎡ 4.28억', pick: 1 },
    { id: 'sg5StoreOwnerCalc', cat: '내 돈', t: '상가 계산', c: '상가는 주거와 따로 평가' },
    { id: 'sg5NoticeVerify', cat: '권리', t: '통지서 검산', c: '받은 통지서 숫자 세 줄 확인' },
    { id: 'infoGraphic', cat: '내 돈', t: '내 위치·내 돈 3장', c: '378곳 중 세대수 5위', pick: 1 },
    { id: 'sg5V230Info', cat: '내 돈', t: '세대·내 돈·흐름·기록', c: '84㎡ 57.4% · 6단계 자금 흐름', pick: 1 },
    { id: 'sg5V234Info', cat: '내 돈', t: '조합 전체의 돈', c: '손익분기 평당 1,930만 원' },
    { id: 'sg5Density', cat: '사업', t: '땅 1㎡에 2.89㎡', c: '용적률 289% · 건폐율 13~21%', pick: 1 },
    { id: 'sg5Tornado', cat: '내 돈', t: '분담금을 흔드는 것', c: '공사비가 가장 크게 흔듦', pick: 1 },
    { id: 'taxDiagnosis', cat: '내 돈', t: '입주권·세금 진단', c: '취득세·양도세·지위승계' },
    { id: 'safetyMargin', cat: '시세', t: '안전마진', c: '인근 대장 단지 같은 평형', pick: 1 },
    { id: 'a246Strategy', cat: '내 돈', t: '3전략 비교', c: '3년 뒤 순이익·수익률' },
    { id: 'liquidationVsSale', cat: '내 돈', t: '분양 vs 현금청산', c: '어느 쪽이 얼마나 남나' },
    { id: 'typeAssetCompare', cat: '시세', t: '평형별 총투자금', c: '59·84·99 vs 인근 신축' },
    { id: 'fundPlan', cat: '내 돈', t: '이주비·자금 계획', c: '얼마까지 빌리고 언제 내나' },
    { id: 'sg5PaymentLedger', cat: '내 돈', t: '납부 영수증 대장', c: '낸 돈 → 납부율·남은 금액' },
    { id: 'moveLoanCalc', cat: '내 돈', t: '이주비 대출', c: '한도와 월 이자' },
    { id: 'sg5BusanSupport', cat: '내 돈', t: '부산시 지원금', c: '이주비 이자 1% 대신 냅니다' },
    { id: 'sg5MoveLoanBlockCheck', cat: '내 돈', t: '이주비 막힘 점검', c: '7문항 신호등' }
  ];
  var CAT_COLOR = { '내 돈': '#1688F0', '사업': '#1FA34A', '시세': '#C0871A', '권리': '#7B6BD6' };
  var ixOpen = false;

  function ixRows() {
    var out = [];
    for (var i = 0; i < FIGS.length; i++) {
      var f = FIGS[i];
      if ($(f.id)) out.push(f);
    }
    return out;
  }

  function ixRowHtml(f, n, dot) {
    return '<li><button type="button" class="sg5ix-row" data-go="' + f.id + '">'
      + '<span class="sg5ix-n">' + (dot ? '<i style="background:' + (CAT_COLOR[f.cat] || '#1688F0') + '"></i>' : n) + '</span>'
      + '<span class="sg5ix-t">' + esc(f.t) + '</span>'
      + '<span class="sg5ix-c2">' + esc(typeof f.c === 'function' ? f.c() : f.c) + '</span>'
      + '<span class="chev" aria-hidden="true">›</span></button></li>';
  }

  function ixHtml(all) {
    var rows = ixRows();
    var picked = rows.filter(function (f) { return f.pick; });
    var base = all ? rows : (picked.length >= 4 ? picked : rows.slice(0, 6));
    var body = '';
    if (all) {
      var cats = ['내 돈', '사업', '시세', '권리'];
      cats.forEach(function (c) {
        var g = rows.filter(function (f) { return f.cat === c; });
        if (!g.length) return;
        body += '<li class="sg5ix-grp" role="presentation">' + c + ' ' + g.length + '장</li>';
        g.forEach(function (f) { body += ixRowHtml(f, rows.indexOf(f) + 1, false); });
      });
    } else {
      base.forEach(function (f) { body += ixRowHtml(f, rows.indexOf(f) + 1, true); });
    }
    var counts = {};
    rows.forEach(function (f) { counts[f.cat] = (counts[f.cat] || 0) + 1; });
    var catChips = ['내 돈', '사업', '시세', '권리'].filter(function (c) { return counts[c]; }).map(function (c) {
      return '<span class="sg5ix-c"><i style="background:' + CAT_COLOR[c] + '"></i>' + c + ' ' + counts[c] + '</span>';
    }).join('');

    return '<div class="sg5ix-h"><b>그림 ' + rows.length + '장을 한 번에</b>'
      + '<span>탭하면 그 카드로 바로 갑니다</span></div>'
      + '<div class="sg5ix-cats">' + catChips + '</div>'
      + '<ol class="sg5ix-list">' + body + '</ol>'
      + '<button type="button" class="sg5ix-more" id="sg5ixMore">'
      + (all ? '대표 6장만 보기' : '전체 ' + rows.length + '장 펼치기')
      + '<span aria-hidden="true">' + (all ? '⌃' : '⌄') + '</span></button>';
  }

  function paintIndex() {
    var box = $('sg5IgIndex');
    if (!box) return;
    var host = box.querySelector('#sg5ixBody');
    if (!host) return;
    host.innerHTML = ixHtml(ixOpen);
    var more = $('sg5ixMore');
    if (more && !more.__b) {
      more.__b = 1;
      more.addEventListener('click', function () {
        ixOpen = !ixOpen; haptic(); paintIndex();
        if (!ixOpen) jump('sg5IgIndex');
      });
    }
  }

  function buildIndex() {
    var info = $('infoGraphic');
    if (!info) return;
    var box = $('sg5IgIndex');
    if (!box) {
      box = mk('div', 'sg5ix');
      box.id = 'sg5IgIndex';
      box.setAttribute('data-sg5-numskip', '1');
      box.style.scrollMarginTop = '340px';
      box.innerHTML = '<div id="sg5ixBody"></div>';
      var desc = info.querySelector(':scope > .section-desc') || info.querySelector('.section-desc');
      if (desc && desc.parentNode === info) info.insertBefore(box, desc.nextSibling);
      else info.insertBefore(box, info.firstChild);
      /* 목록 클릭 — 한 번만 */
      box.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('[data-go]') : null;
        if (!b) return;
        haptic();
        jump(b.getAttribute('data-go'));
      });
    }
    paintIndex();
  }

  /* #a246Sheet 맨 위 "그림 28장" 연결 */
  function buildSheetRow() {
    var sheet = $('a246Sheet');
    if (!sheet || $('sg5ixSheetRow')) return;
    var list = $('a246SheetList');
    if (!list || !list.parentNode) return;
    var btn = mk('button', 'sg5ix-sheetrow');
    btn.id = 'sg5ixSheetRow';
    btn.type = 'button';
    btn.innerHTML = '<svg class="ic" aria-hidden="true" focusable="false" style="width:15px;height:15px"><use href="#i-chart"></use></svg>'
      + '그림 ' + ixRows().length + '장 한 번에 보기'
      + '<span class="n">내 돈·사업·시세·권리 ›</span>';
    btn.addEventListener('click', function () {
      var bg = sheet.querySelector('.a246-sheet-bg');
      if (bg) { try { bg.click(); } catch (e) {} }
      setTimeout(function () { jump('sg5IgIndex'); }, 60);
    });
    list.parentNode.insertBefore(btn, list);
  }

  /* 탭 상단 얇은 진행선 — 떠 있던 목차 알약 자리를 대신한다(내용을 가리지 않음) */
  function buildProg() {
    var bar = $('sg5cProg');
    if (!bar) {
      bar = mk('div');
      bar.id = 'sg5cProg';
      bar.setAttribute('aria-hidden', 'true');
      D.body.appendChild(bar);
    }
    if (!bar.__b) {
      bar.__b = 1;
      var raf = 0;
      var upd = function () {
        raf = 0;
        var onBiz = (D.body.getAttribute('data-rv-tab') === 'biz');
        /* v276 — scrollHeight 읽기(문서 전체 재배치)는 1초에 한 번만. 스크롤 중에는
           캐시값을 쓰고, 위치는 프레임당 한 번 읽은 SG5Perf.y() 를 함께 쓴다. */
        var t = Date.now();
        if (!upd.__max || !upd.__at || t - upd.__at > 1000) {
          var doc0 = D.documentElement;
          upd.__max = (doc0.scrollHeight - window.innerHeight);
          upd.__at = t;
        }
        var max = upd.__max;
        var y = (window.SG5Perf && SG5Perf.y) ? SG5Perf.y() : (window.pageYOffset || D.documentElement.scrollTop || 0);
        var p = max > 40 ? Math.max(0, Math.min(1, y / max)) : 0;
        bar.style.width = (p * 100).toFixed(2) + '%';
        bar.classList.toggle('on', onBiz && p > 0.01 && p < 0.995);
      };
      var onScroll = function () { if (!raf) raf = setTimeout(upd, 60); };
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      upd();
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     3. ⑤ 땅 1㎡에 지상 2.89㎡ — #sg5Density
     ═══════════════════════════════════════════════════════════════════════ */
  var DENS = {
    area: 193895,            /* 부산 정비구역 상세자료 속성 — 구역면적 */
    areaGosi: 194548.10,     /* 금정구 고시 제2024-113호 — 정비구역 면적 */
    rr: 288.91,              /* 용적률(%) */
    bcLow: 13.39, bcHigh: 21.37,
    dong: 26, ug: 7, fl: 49,
    upper: '5-2BL 419.29 · 5-3BL 419.19',
    /* 부산 비교 — 같은 JSON에서 계산한 값
       · 용적률: 숫자로 있는 구역 중 50~600%만(범위 밖 이상치 제외) → 179곳
       · 건폐율: 숫자로 있는 구역 중 1~80%만 → 211곳 */
    rrN: 179, rrMed: 265.38, rrAbove: 39,
    bcN: 211, bcMed: 23.38,
    asof: '2026-09-30'
  };
  DENS.ground = Math.round(DENS.area * DENS.rr / 100);   /* 지상 연면적 ≈ 560,145㎡ */

  function densFigSvg() {
    /* 땅 1㎡(정사각형 한 칸) 위에 지상 2.89칸 — 비율을 실제로 지킨 그림
       v364 — 제목 두 줄과 파란 블록 사이를 16px 비우고, 그림 위 여백도 조금 더 준다 */
    var s = 62;                       /* 1㎡ = 62px */
    var top = 54, baseY = top + s * 2.89;
    var H = Math.ceil(baseY + s + 54);
    return '<svg class="sg5d-fig" viewBox="0 0 330 ' + H + '" role="img"'
      + ' aria-label="땅 1제곱미터 위에 지상 연면적 2.89제곱미터가 올라갑니다.">'
      + '<text class="tx" x="16" y="21">지상 연면적 ' + n0(DENS.ground) + '㎡</text>'
      + '<text class="ts" x="16" y="34">= 193,895㎡ × 288.91%</text>'
      + '<rect class="stack" x="16" y="' + top + '" width="' + s + '" height="' + (s * 2.89).toFixed(1) + '" rx="5"/>'
      + '<line class="fl" x1="16" y1="' + (top + s * 0.96).toFixed(1) + '" x2="' + (16 + s) + '" y2="' + (top + s * 0.96).toFixed(1) + '"/>'
      + '<line class="fl" x1="16" y1="' + (top + s * 1.93).toFixed(1) + '" x2="' + (16 + s) + '" y2="' + (top + s * 1.93).toFixed(1) + '"/>'
      + '<rect class="base" x="16" y="' + baseY.toFixed(1) + '" width="' + s + '" height="' + s + '" rx="5"/>'
      + '<text class="tx" x="' + (16 + s + 12) + '" y="' + (top + 18) + '">2.89㎡</text>'
      + '<text class="ts" x="' + (16 + s + 12) + '" y="' + (top + 30) + '">용적률 288.91%</text>'
      + '<text class="ts" x="' + (16 + s + 12) + '" y="' + (top + 44) + '">건폐율 13.4~21.4%</text>'
      + '<text class="tx" x="16" y="' + (baseY + s + 18).toFixed(1) + '">땅 1㎡</text>'
      + '<text class="ts" x="' + (16 + s + 12) + '" y="' + (baseY + s / 2 + 4).toFixed(1) + '">= 193,895㎡</text>'
      + '<path d="M' + (16 + s + 6) + ' ' + baseY.toFixed(1) + ' L' + (16 + s + 6) + ' ' + top + '" stroke="currentColor" stroke-width="1" stroke-dasharray="3 3" opacity=".3"/>'
      + '</svg>';
  }

  /* v364 · 눈금 라벨을 트랙의 실제 비율 위치에 놓는다 — 첫 칸은 왼쪽 정렬,
     마지막 칸은 오른쪽 정렬, 사이 칸은 가운데 정렬(translateX(-50%)). */
  function scaleRow(vals) {
    var n = vals.length - 1;
    return '<div class="sg5d-scale">' + vals.map(function (v, i) {
      var pct = n ? (i / n * 100) : 0;
      var shift = i === 0 ? 'translateX(0)' : (i === n ? 'translateX(-100%)' : 'translateX(-50%)');
      return '<span style="left:' + pct.toFixed(2) + '%;transform:' + shift + ';">' + v + '</span>';
    }).join('') + '</div>';
  }
  function tickMarks(n) {
    var h = '';
    for (var i = 1; i < n; i++) h += '<i class="sg5d-tick" style="left:' + (i / n * 100).toFixed(2) + '%"></i>';
    return h;
  }

  function densAxis(kind) {
    if (kind === 'rr') {
      var p = Math.max(0, Math.min(100, DENS.rr / 400 * 100));
      var m = Math.max(0, Math.min(100, DENS.rrMed / 400 * 100));
      return '<div class="sg5d-ax">'
        + '<div class="sg5d-ax-h"><span>용적률</span><b>' + DENS.rr.toFixed(2) + '%</b></div>'
        + '<div class="sg5d-track">' + tickMarks(4)
        + '<i class="sg5d-med" style="left:' + m.toFixed(1) + '%"></i>'
        + '<i class="sg5d-dot" style="left:' + p.toFixed(1) + '%"></i></div>'
        + scaleRow(['0%', '100%', '200%', '300%', '400%'])
        + '<div class="sg5d-key"><span><i style="background:var(--v5-brand);border-radius:50%"></i>우리 구역</span>'
        + '<span><i style="background:var(--v5-sub);width:2px;border-radius:1px"></i>부산 중앙값 ' + DENS.rrMed.toFixed(1) + '%</span></div>'
        + '</div>';
    }
    var lo = Math.max(0, Math.min(100, DENS.bcLow));
    var hi = Math.max(0, Math.min(100, DENS.bcHigh));
    var mm = Math.max(0, Math.min(100, DENS.bcMed));
    return '<div class="sg5d-ax">'
      + '<div class="sg5d-ax-h"><span>건폐율</span><b>' + DENS.bcLow.toFixed(2) + '~' + DENS.bcHigh.toFixed(2) + '%</b></div>'
      + '<div class="sg5d-track">' + tickMarks(4)
      + '<i class="sg5d-band" style="left:' + lo.toFixed(1) + '%;width:' + Math.max(1, hi - lo).toFixed(1) + '%"></i>'
      + '<i class="sg5d-med" style="left:' + mm.toFixed(1) + '%"></i></div>'
      + scaleRow(['0%', '25%', '50%', '75%', '100%'])
      + '<div class="sg5d-key"><span><i style="background:rgba(31,163,74,.5)"></i>우리 구역(BL별)</span>'
      + '<span><i style="background:var(--v5-sub);width:2px;border-radius:1px"></i>부산 중앙값 ' + DENS.bcMed.toFixed(2) + '%</span></div>'
      + '</div>';
  }

  function densHtml() {
    return '<span class="section-kicker">' + ico('i-buildings') + '사업 현황 · 밀도</span>'
      + '<h2 id="sg5DensityT">땅 1㎡에 지상 2.89㎡ — 건물은 땅의 13~21%에만</h2>'
      + '<p class="section-desc">용적률과 건폐율을 <b>땅 위에 쌓은 그림</b>으로 옮겼습니다. 축은 부산 전체를 같은 눈금(0~400% · 0~100%)에 놓고 비교합니다.</p>'
      + '<div class="sg5d">'
      + '<div class="sg5c-eb">사업 · 밀도</div>'
      + '<h3>' + ico('i-buildings', 15) + '우리 땅은 얼마나 높이 쓰나</h3>'
      + '<p class="sg5c-lead">땅 1㎡에 지상 <b>2.89㎡</b>가 올라갑니다.</p>'
      + '<div class="sg5c-big"><b>2.89</b><u>㎡</u><em>땅 1㎡당 지상 연면적</em></div>'
      + '<div class="sg5d-kpi">'
      + '<div class="sg5d-k"><u>구역면적(상세자료)</u><b>' + n0(DENS.area) + '<small>㎡</small></b></div>'
      + '<div class="sg5d-k"><u>지상 연면적(계산)</u><b>' + n0(DENS.ground) + '<small>㎡</small></b></div>'
      + '<div class="sg5d-k"><u>용적률</u><b>' + DENS.rr.toFixed(2) + '<small>%</small></b></div>'
      + '<div class="sg5d-k"><u>건폐율(BL별)</u><b>' + DENS.bcLow.toFixed(1) + '~' + DENS.bcHigh.toFixed(1) + '<small>%</small></b></div>'
      + '</div>'
      + densFigSvg()
      + densAxis('rr')
      + densAxis('bc')
      + '<ul class="sg5d-facts">'
      + '<li><span>규모</span><b>' + DENS.dong + '개동 · 지하 ' + DENS.ug + '층 · 지상 ' + DENS.fl + '층</b></li>'
      + '<li><span>상한용적률(자료 표기)</span><b>' + esc(DENS.upper) + '</b></li>'
      + '<li><span>부산 용적률 ' + DENS.rrN + '곳</span><b>중앙값 ' + DENS.rrMed.toFixed(2) + '% · 상위 ' + ((DENS.rrAbove + 1) / DENS.rrN * 100).toFixed(1) + '%</b></li>'
      + '<li><span>부산 건폐율 ' + DENS.bcN + '곳</span><b>중앙값 ' + DENS.bcMed.toFixed(2) + '%</b></li>'
      + '<li><span>고시 정비구역 면적</span><b>194,548.10㎡ · 금정구 고시 제2024-113호</b></li>'
      + '</ul>'
      + '<p class="sg5c-foot"><i class="sg5c-date">' + ico('i-calendar', 9) + '기준일 ' + DENS.asof + '</i>'
      + '구역면적·용적률·건폐율은 <b>부산 정비구역 상세자료(브이월드)</b> · 지상 연면적은 <b>계산값</b>(193,895 × 288.91%)입니다. '
      + '고시(2024-113호) 정비구역 면적은 <b>194,548.10㎡</b>로, 여기서 쓰는 상세자료 값(193,895㎡)과 0.3% 차이가 있고, '
      + '고시 용적률(288.91%)은 고시 면적 기준이라 이 카드의 연면적은 <b>약 2,000㎡ 작게</b> 나옵니다. '
      + '지하를 포함한 전체 연면적 781,588㎡는 쓰지 않았습니다. 상한용적률은 BL별 표기 그대로 옮겼습니다.</p>'
      + '</div>';
  }

  function buildDensity() {
    var sec = $('sg5Density');
    if (!sec) {
      sec = mk('section');
      sec.className = 'section v253 v185';
      sec.id = 'sg5Density';
      sec.setAttribute('data-group', 'status');
      sec.setAttribute('data-sg5-numskip', '1');
      sec.setAttribute('aria-labelledby', 'sg5DensityT');
      sec.style.scrollMarginTop = '84px';
      sec.innerHTML = densHtml();
    }
    place(sec, $('rgSummary'));
    /* #progress 상단 KPI 칩 */
    var pr = $('progress');
    if (pr && !$('sg5DensityChip')) {
      var h2 = pr.querySelector('h2');
      if (h2) {
        var chip = mk('button', 'sg5d-chip');
        chip.id = 'sg5DensityChip';
        chip.type = 'button';
        chip.innerHTML = ico('i-buildings', 12) + '용적률 289%';
        chip.addEventListener('click', function () { haptic(); jump('sg5Density'); });
        h2.appendChild(chip);
      }
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     4. ④ 땅의 구성 — #sg5LandMix
     ═══════════════════════════════════════════════════════════════════════ */
  var LAND = {
    total: 191050,
    mode: 'type',
    asof: '2026-12-09',
    sets: {
      type: {
        label: '유형별',
        lead: '단독주택이 <b>63.6%</b> — 도로가 21.3%입니다.',
        big: { v: '121,542', u: '㎡', s: '단독주택 · 63.6%' },
        items: [
          { k: '단독주택', v: 121542, c: '#0B5FBD', fg: '#fff' },
          { k: '도로', v: 40726, c: '#5FB0FF', fg: '#04121f' },
          { k: '기타', v: 16511, c: '#9CC9F5', fg: '#04121f' },
          { k: '근생', v: 7243, c: '#6E5CCE', fg: '#fff' },
          { k: '공동주택', v: 5028, c: '#A597F0', fg: '#04121f' }
        ]
      },
      use: {
        label: '용도별',
        lead: '제3종일반주거가 <b>60.9%</b>, 준주거가 35.7%입니다.',
        big: { v: '116,318', u: '㎡', s: '제3종일반주거 · 60.9%' },
        items: [
          { k: '제3종일반주거', v: 116318, c: '#1FA34A', fg: '#04121f' },
          { k: '준주거', v: 68222, c: '#48C97C', fg: '#04121f' },
          { k: '제2종일반주거', v: 6362, c: '#C0871A', fg: '#04121f' },
          { k: '자연녹지', v: 148, c: '#9FAEBF', fg: '#04121f' }
        ]
      },
      own: {
        label: '소유자별',
        lead: '개인 <b>73.4%</b>, 국공유지가 24.7%입니다.',
        big: { v: '47,203', u: '㎡', s: '국공유지 · 24.7%' },
        items: [
          { k: '개인', v: 140243, c: '#0B5FBD', fg: '#fff' },
          { k: '국공유지', v: 47203, c: '#B55320', fg: '#fff' },
          { k: '법인', v: 2570, c: '#9CC9F5', fg: '#04121f' },
          { k: '기타', v: 1034, c: '#C9D6E4', fg: '#04121f' }
        ]
      }
    }
  };

  /* 이분 분할 트리맵 — 정해진 결과(난수 없음) */
  function treemap(items, x, y, w, h, vert) {
    if (!items.length) return [];
    if (items.length === 1) return [{ it: items[0], x: x, y: y, w: w, h: h }];
    var total = items.reduce(function (s, i) { return s + i.v; }, 0);
    var acc = 0, idx = 1;
    for (var i = 0; i < items.length - 1; i++) {
      acc += items[i].v;
      if (acc >= total / 2) { idx = i + 1; break; }
      idx = i + 2;
    }
    idx = Math.max(1, Math.min(items.length - 1, idx));
    var g1 = items.slice(0, idx), g2 = items.slice(idx);
    var v1 = g1.reduce(function (s, i) { return s + i.v; }, 0);
    var r = total ? v1 / total : 0.5;
    if (vert) {
      return treemap(g1, x, y, w, h * r, false).concat(treemap(g2, x, y + h * r, w, h * (1 - r), false));
    }
    return treemap(g1, x, y, w * r, h, true).concat(treemap(g2, x + w * r, y, w * (1 - r), h, true));
  }

  function mapSvg(items) {
    var W = 320, H = 168, pad = 2;
    var cells = treemap(items.slice().sort(function (a, b) { return b.v - a.v; }), 0, 0, W, H, false);
    var out = cells.map(function (c) {
      var w = Math.max(0, c.w - pad * 2), h = Math.max(0, c.h - pad * 2);
      var p = pct(c.it.v, LAND.total);
      var fg = c.it.fg || '#fff';
      var pctTxt = p.toFixed(1) + '%';
      /* 11px / 10.5px 글자가 블록 안에 들어갈 때만 라벨을 그린다 — 좁은 칸은 범례에 맡김 */
      var showT = h > 20 && w > (c.it.k.length * 11 * 0.85) + 12;
      var showS = h > 33 && w > (pctTxt.length * 10.5 * 0.78) + 11;
      var tx = (c.x + pad + 6).toFixed(1);
      var tyT = showS ? (c.y + pad + 14) : (c.y + pad + h / 2 + 4);
      return '<rect x="' + (c.x + pad) + '" y="' + (c.y + pad) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="5" fill="' + c.it.c + '"/>'
        + (showT ? '<text class="t" x="' + tx + '" y="' + tyT.toFixed(1) + '" style="fill:' + fg + '">' + esc(c.it.k) + '</text>' : '')
        + (showS ? '<text class="s" x="' + tx + '" y="' + (c.y + pad + 25) + '" style="fill:' + fg + '">' + pctTxt + '</text>' : '');
    }).join('');
    return '<svg class="sg5lm-map" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="'
      + esc(items.map(function (i) { return i.k + ' ' + n0(i.v) + '제곱미터'; }).join(', ')) + '">' + out + '</svg>';
  }

  function landHtml() {
    var s = LAND.sets[LAND.mode];
    var chips = Object.keys(LAND.sets).map(function (k) {
      return '<button type="button" class="sg5lm-chip" data-mode="' + k + '" aria-pressed="' + (k === LAND.mode) + '">' + LAND.sets[k].label + '</button>';
    }).join('');
    var bar = s.items.map(function (i) {
      var p = pct(i.v, LAND.total);
      return '<i style="background:' + i.c + ';color:' + (i.fg || '#fff') + ';width:' + p.toFixed(2) + '%">' + (p >= 12 ? Math.round(p) + '%' : '') + '</i>';
    }).join('');
    var leg = s.items.map(function (i) {
      return '<span><i style="background:' + i.c + '"></i>' + esc(i.k) + ' <b>' + pct(i.v, LAND.total).toFixed(1) + '%</b></span>';
    }).join('');
    return '<span class="section-kicker">' + ico('i-chart') + '사업 현황 · 땅</span>'
      + '<h2 id="sg5LandMixT">19만㎡는 누구의, 무엇으로 — 국공유지 25%</h2>'
      + '<p class="section-desc">구역 토지를 유형·용도·소유자로 나눠 봅니다. 조합이 사야 하거나 협의해야 하는 땅이 어디에 있는지가 한 장에 보입니다.</p>'
      + '<div class="sg5lm">'
      + '<div class="sg5c-eb">사업 · 토지 구성</div>'
      + '<h3>' + ico('i-chart', 15) + '우리 구역 19만㎡는 무엇으로 채워져 있나</h3>'
      + '<p class="sg5c-lead" id="sg5LmLead">' + s.lead + '</p>'
      + '<div class="sg5c-big" id="sg5LmBig"><b>' + s.big.v + '</b><u>' + s.big.u + '</u><em>' + s.big.s + '</em></div>'
      + '<div class="sg5lm-chips" role="group" aria-label="보기 기준">' + chips + '</div>'
      + '<div class="sg5lm-bar" id="sg5LmBar" role="img" aria-label="토지 구성 비율 막대">' + bar + '</div>'
      + '<div id="sg5LmMap">' + mapSvg(s.items) + '</div>'
      + '<div class="sg5lm-leg" id="sg5LmLeg">' + leg + '</div>'
      + '<p class="sg5lm-note">' + ico('i-alert', 11) + ' <b>재개발닷컴 구역현황(2026-12-09, 2차 출처)</b> 값입니다. 합계 <b>191,050㎡</b>로 고시(194,548.10㎡)와 약 <b>3,500㎡</b> 차이가 있습니다.</p>'
      + '<p class="sg5c-foot"><i class="sg5c-date">' + ico('i-calendar', 9) + '기준일 2026-12-09</i>'
      + '2차 출처 · 재개발닷컴 구역현황. 비율은 합계 191,050㎡로 나눈 <b>계산값</b>이라 출처의 반올림 값(64% 등)과 0.1~0.4%p 다를 수 있습니다.</p>'
      + '</div>';
  }

  function paintLand() {
    var s = LAND.sets[LAND.mode];
    var lead = $('sg5LmLead'), big = $('sg5LmBig'), bar = $('sg5LmBar'), map = $('sg5LmMap'), leg = $('sg5LmLeg');
    if (lead) lead.innerHTML = s.lead;
    if (big) big.innerHTML = '<b>' + s.big.v + '</b><u>' + s.big.u + '</u><em>' + s.big.s + '</em>';
    if (bar) bar.innerHTML = s.items.map(function (i) {
      var p = pct(i.v, LAND.total);
      return '<i style="background:' + i.c + ';color:' + (i.fg || '#fff') + ';width:' + p.toFixed(2) + '%">' + (p >= 12 ? Math.round(p) + '%' : '') + '</i>';
    }).join('');
    if (map) map.innerHTML = mapSvg(s.items);
    if (leg) leg.innerHTML = s.items.map(function (i) {
      return '<span><i style="background:' + i.c + '"></i>' + esc(i.k) + ' <b>' + pct(i.v, LAND.total).toFixed(1) + '%</b></span>';
    }).join('');
    var chips = document.querySelectorAll('#sg5LandMix .sg5lm-chip');
    for (var i = 0; i < chips.length; i++) chips[i].setAttribute('aria-pressed', String(chips[i].getAttribute('data-mode') === LAND.mode));
  }

  function buildLand() {
    var sec = $('sg5LandMix');
    if (!sec) {
      sec = mk('section');
      sec.className = 'section v253 v185';
      sec.id = 'sg5LandMix';
      sec.setAttribute('data-group', 'status');
      sec.setAttribute('data-sg5-numskip', '1');
      sec.setAttribute('aria-labelledby', 'sg5LandMixT');
      sec.style.scrollMarginTop = '84px';
      sec.innerHTML = landHtml();
      sec.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('.sg5lm-chip') : null;
        if (!b) return;
        LAND.mode = b.getAttribute('data-mode');
        haptic(); paintLand();
      });
    }
    place(sec, $('design'));
    /* 시세·뉴스 #sg5DistrictShare 하단 "땅으로 보기" */
    var ds = $('sg5DistrictShare');
    if (ds && !ds.querySelector('.sg5lm-link')) {
      var link = mk('button', 'sg5lm-link');
      link.type = 'button';
      link.innerHTML = '땅으로 보기 · 19만㎡ 구성 ' + '<span aria-hidden="true">›</span>';
      link.addEventListener('click', function () { haptic(); jump('sg5LandMix'); });
      ds.appendChild(link);
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     5. ⑦ 분담금 토네이도 — #sg5Tornado
     ═══════════════════════════════════════════════════════════════════════ */
  var GFA_PY = {
    '450000000': 41, '627780000': 55, '740000000': 65, '860000000': 76,
    '940000000': 83, '780000000': 62, '840000000': 68
  };
  var BASE_COST = 750;   /* 평당 공사비 기준(만 원) */
  var LOAN_RATE = 0.045; /* 이주비 금리 가정 */
  var LTV = 0.7;

  function torInput() {
    var asset = 200000000, price = 627780000, basePrice = 627780000;
    /* #calc 계산기의 전역 let 값 — 창 객체 속성이 아니라 전역 어휘 스코프입니다. */
    try { if (typeof currentAsset === 'number') asset = currentAsset; } catch (e) {}
    try { if (typeof currentTypePrice === 'number') { basePrice = currentTypePrice; price = currentTypePrice; } } catch (e) {}
    /* v573 — 부가세 '별도 +5%' 토글이 켜지면 분담금도 그 분양가로 본다(연면적 평수는 기본 분양가로 찾는다) */
    try { if (typeof effPrice === 'function') price = effPrice(basePrice); } catch (e) {}
    if (!asset) {
      var ai = $('assetInput');
      if (ai) asset = Number(String(ai.value).replace(/[^0-9]/g, '')) || 0;
    }
    var gfa = GFA_PY[String(basePrice)] || 55;
    return { asset: asset, price: price, gfa: gfa };
  }

  function torData() {
    var i = torInput();
    var add = Math.max(0, i.price - i.asset);
    var loan = Math.round(add * LTV);
    var int24 = Math.round(loan * LOAN_RATE * 2);
    var base = add + int24;
    var costUnit = BASE_COST * 0.1;                 /* ±10% = ±75만 원/평 */
    var costSw = costUnit * i.gfa * 10000;
    var priceSw = i.price * 0.05;
    var ratioSw = i.asset * 0.05;
    var rateSw = loan * 0.01 * 2;                   /* ±1%p × 24개월 */
    var termSw = loan * LOAN_RATE * 2;              /* 24개월 → 48개월 */
    var rows = [
      { k: '공사비', s: '±10%', lo: -costSw, hi: costSw, note: '평당 ±' + Math.round(costUnit) + '만 × ' + i.gfa + '평' },
      { k: '분양가', s: '±5%', lo: -priceSw, hi: priceSw, note: '분양가의 5%' },
      { k: '이주기간', s: '24↔48개월', lo: 0, hi: termSw, note: '이자 24개월분 추가' },
      { k: '비례율', s: '±5%p', lo: -ratioSw, hi: ratioSw, note: '권리가액 5%p' },
      { k: '금리', s: '±1%p', lo: -rateSw, hi: rateSw, note: '이주비 이자' }
    ];
    rows.forEach(function (r) { r.mag = Math.max(Math.abs(r.lo), Math.abs(r.hi)); });
    rows.sort(function (a, b) { return b.mag - a.mag; });
    return { i: i, add: add, int24: int24, base: base, loan: loan, rows: rows, top: rows[0] };
  }

  function tornadoLead() {
    var d = torData();
    if (!d.add) return '분양가가 종전자산보다 낮아 <b>추가 분담금이 0원</b>입니다 — 흔들어도 변동이 없습니다.';
    return '<b>' + d.top.k + '</b>가 가장 크게 흔듭니다 — ' + (d.top.s.indexOf('↔') >= 0 ? '+' : '±') + man(d.top.mag) + '만 원.';
  }

  function torRowsHtml(d) {
    var max = d.rows[0].mag || 1;
    return d.rows.map(function (r, n) {
      var lw = r.lo ? Math.max(1.5, Math.abs(r.lo) / max * 100) : 0;
      var rw = r.hi ? Math.max(1.5, r.hi / max * 100) : 0;
      return '<div class="sg5to-row">'
        + '<span class="sg5to-k">' + esc(r.k) + '<em>' + esc(r.s) + '</em></span>'
        + '<span class="sg5to-track" role="img" aria-label="' + esc(r.k + ' ' + r.s + ' 흔들면 ' + (r.lo ? '최대 ' + man(Math.abs(r.lo)) + '만 원 줄고 ' : '') + (r.hi ? man(r.hi) + '만 원 늘어납니다' : '')) + '">'
        + '<span class="sg5to-half l"><i style="width:' + lw.toFixed(1) + '%;' + (r.lo ? '' : 'display:none') + '"></i></span>'
        + '<span class="sg5to-half r"><i style="width:' + rw.toFixed(1) + '%;' + (r.hi ? '' : 'display:none') + '"></i></span>'
        + '</span>'
        + '<span class="sg5to-v"><span class="n">' + (r.lo ? '−' + man(Math.abs(r.lo)) + '만' : '—') + '</span>'
        + '<span class="p">' + (r.hi ? '+' + man(r.hi) + '만' : '—') + '</span></span>'
        + '</div>';
    }).join('');
  }

  function torHtml() {
    var d = torData();
    return '<span class="section-kicker">' + ico('i-chart') + '내 돈 계산 · 민감도</span>'
      + '<h2 id="sg5TornadoT">내 분담금을 가장 크게 흔드는 것은?</h2>'
      + '<p class="section-desc">공사비·분양가·비례율·금리·이주기간을 하나씩 흔들어 <b>부담이 얼마나 움직이는지</b> 크기 순으로 세웠습니다. 모두 가정입니다.</p>'
      + '<div class="sg5to">'
      + '<div class="sg5c-eb">내 돈 · 민감도 <span class="sg5to-badge">가정</span></div>'
      + '<h3>' + ico('i-chart', 15) + '다섯 가지를 흔들면 무엇이 가장 큰가</h3>'
      + '<p class="sg5c-lead" id="sg5ToLead">' + tornadoLead() + '</p>'
      + '<div class="sg5c-big" id="sg5ToBig"></div>'
      + '<div class="sg5to-rows" id="sg5ToRows">' + torRowsHtml(d) + '</div>'
      + '<div class="sg5to-ax"><span>내 부담 감소</span><i></i><span>증가</span></div>'
      + '<p class="sg5to-base" id="sg5ToBase"></p>'
      + '<p class="sg5c-foot"><i class="sg5c-date">' + ico('i-calendar', 9) + '기준일 ' + today() + '</i>'
      + '내 부담 = 추가 분담금 + 이주비 이자(추가분담금의 70% · <b>연 4.5%</b>)입니다. '
      + '공사비는 평당 750만 원 기준 ±10%, 분양가 ±5%, 비례율 ±5%p, 금리 ±1%p, 이주기간 24↔48개월로 흔들었습니다. '
      + '실제 확정 금액은 관리처분계획(안)·개별 통지서를 따릅니다.</p>'
      + '</div>';
  }

  function paintTornado() {
    var d = torData();
    var lead = $('sg5ToLead'), big = $('sg5ToBig'), rows = $('sg5ToRows'), base = $('sg5ToBase');
    if (lead) lead.innerHTML = tornadoLead();
    if (big) {
      big.innerHTML = d.add
        ? '<b>' + man(d.top.mag) + '만</b><u>원</u><em>' + esc(d.top.k) + ' ' + esc(d.top.s) + ' · 가장 큰 변동</em>'
        : '<b>0</b><u>원</u><em>추가 분담금 없음</em>';
    }
    if (rows) rows.innerHTML = torRowsHtml(d);
    if (base) {
      base.innerHTML = '기준 · 분양가 <b>' + eok(d.i.price) + ' 원</b> − 종전자산 <b>' + eok(d.i.asset) + ' 원</b> = 추가 분담금 <b>'
        + eok(d.add) + ' 원</b>' + (d.int24 ? ' + 이주비 이자(24개월 가정) <b>' + eok(d.int24) + ' 원</b> = 내 부담 <b>' + eok(d.base) + ' 원</b>' : '')
        + '. 연면적 ' + d.i.gfa + '평 기준.';
    }
  }

  function buildTornado() {
    var sec = $('sg5Tornado');
    if (!sec) {
      sec = mk('section');
      sec.className = 'section v253 v185';
      sec.id = 'sg5Tornado';
      sec.setAttribute('data-group', 'status');
      sec.setAttribute('data-sg5-numskip', '1');
      sec.setAttribute('aria-labelledby', 'sg5TornadoT');
      sec.style.scrollMarginTop = '84px';
      sec.innerHTML = torHtml();
      paintTornado();
    }
    place(sec, $('calc'));
    paintTornado();
  }

  /* 계산기 입력이 바뀌면 토네이도도 따라 바뀐다 */
  function watchCalc() {
    if (window.__sg5v253Calc) return;
    window.__sg5v253Calc = 1;
    D.addEventListener('input', function (e) {
      var t = e.target;
      if (!t || !t.id) return;
      if (t.id === 'assetInput') { clearTimeout(window.__sg5v253T); window.__sg5v253T = setTimeout(paintTornado, 120); }
    }, true);
    D.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('.type-tab') || t.closest('.q-btn')) {
        clearTimeout(window.__sg5v253T2);
        window.__sg5v253T2 = setTimeout(paintTornado, 140);
      }
    }, true);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     6. 조립
     ═══════════════════════════════════════════════════════════════════════ */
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

  function safe(name, fn) {
    try { fn(); } catch (e) {
      if (window.console && console.warn) console.warn('[v253] ' + name, e && e.message);
    }
  }

  /* #infoGraphic 카드를 다른 모듈(v233)이 늦게 다시 그리면 규격을 한 번 더 입힌다 */
  function watchInfo() {
    var info = $('infoGraphic');
    if (!info || info.__obs253 || !('MutationObserver' in window)) return;
    info.__obs253 = 1;
    var t = 0;
    try {
      new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(function () {
          safe('idx2', buildIndex);
          safe('spec2', applySpecAll);
        }, 280);
      }).observe(info, { childList: true });
    } catch (e) {}
  }

  function boot() {
    safe('css', injectCss);
    safe('prog', buildProg);
    safe('density', buildDensity);
    safe('land', buildLand);
    safe('tornado', buildTornado);
    safe('index', buildIndex);
    safe('sheet', buildSheetRow);
    safe('spec', applySpecAll);
    safe('calc', watchCalc);
    safe('watch', watchInfo);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 240); });
  else setTimeout(boot, 240);

  [700, 1500, 2600, 4200, 7000].forEach(function (ms) {
    setTimeout(function () {
      safe('density', buildDensity);
      safe('land', buildLand);
      safe('tornado', buildTornado);
      safe('index', buildIndex);
      safe('sheet', buildSheetRow);
      safe('spec', applySpecAll);
    }, ms);
  });
  window.addEventListener('load', function () { setTimeout(boot, 260); });

  window.SG5V253 = {
    version: V,
    tornado: torData,
    density: DENS,
    land: LAND,
    index: FIGS,
    specCount: function () { return D.querySelectorAll('.sg5c-card').length; }
  };
})();
