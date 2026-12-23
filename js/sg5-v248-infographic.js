/* ═══════════════════════════════════════════════════════════════════════════
   v248 · 새 인포그래픽 3종 (4차)
   ───────────────────────────────────────────────────────────────────────────
   ④ 설계변경(안) 전·후 비교 바  (#design)
      · 사이트에 이미 있는 '원안 vs 2026.08 설계변경안' 표(#v2Design)에서 숫자를
        읽어, 세대당 주차·주차 대수·상가 비율·기준층 층고·5-1BL 세대수를
        좌우 대조 막대와 증감 배지로 다시 그린다.
      · 삭제·축소 항목(스카이브릿지·세대창고·음식물 이송설비·커튼월룩·층단차)은
        배지로 한 줄에 모은다. 표에 없는 값은 만들지 않는다.
   ⑤ 권리가액·비례율 구간 게이지  (#rightValueCalc)
      · 감정가 역산기의 '기준' 시나리오 금액을 기준으로 비례율 95/100/105/110%
        권리가액을 다중 컬러 게이지로 보여 준다(추정치·산식 명시).
   ⑥ FAQ·질문 주제 비중 바  (#faq)
      · 5개 주제(분담금·설계공사비·조합운영·세금대출·분양이주)의 비중을 가로
        캡슐 비율 바로 보여 주고, 칩/막대를 누르면 그 주제로 FAQ 를 걸러 준다.
        비중 = FAQ 문항 수 + 조합원 의견(#cmtList)에서 주제어로 분류한 건수.
   ───────────────────────────────────────────────────────────────────────────
   · 기존 46종 인포그래픽과 v245~v247 기능은 건드리지 않는다(원본 DOM 은 읽기만).
   · 새 api/*.js 없음 · 개인 입력 저장 없음.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v248i) return;
  window.__sg5v248i = 1;

  var REDUCED = false;
  try { REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  function $(id) { return document.getElementById(id); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clamp(v, lo, hi) { v = Number(v); if (!isFinite(v)) v = lo; return Math.max(lo, Math.min(hi, v)); }
  function safe(tag, fn) {
    try { return fn(); } catch (e) { if (window.console && console.warn) console.warn('[v248i] ' + tag, e && e.message); }
  }
  function num(v, d) { var n = Number(String(v == null ? '' : v).replace(/[^0-9.\-]/g, '')); return isFinite(n) ? n : (d || 0); }
  function txt(id) { var e = $(id); return e ? String(e.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function money(s) {
    s = String(s == null ? '' : s).replace(/\s/g, '').replace(/^약/, '');
    if (!s || s === '—' || s === '-') return 0;
    var e = 0, m = 0, w = 0, mm;
    if ((mm = s.match(/([\d,.]+(?:\.\d)?)억/))) e = parseFloat(mm[1].replace(/,/g, ''));
    if ((mm = s.match(/([\d,.]+)만/))) m = parseFloat(mm[1].replace(/,/g, ''));
    if (!e && !m && (mm = s.match(/([\d,.]+)원/))) w = parseFloat(mm[1].replace(/,/g, ''));
    if (!e && !m && !w) return num(s, 0);
    return e * 1e8 + m * 1e4 + w;
  }
  function eok(n) {
    n = Math.round(Number(n) || 0);
    var neg = n < 0; n = Math.abs(n);
    var e = Math.floor(n / 100000000), m = Math.round((n % 100000000) / 10000);
    var s = e && m ? e + '억 ' + m.toLocaleString('ko-KR') + '만' : (e ? e + '억' : m.toLocaleString('ko-KR') + '만');
    return (neg ? '−' : '') + s;
  }
  function mk(tag, c, html) {
    var d = document.createElement(tag || 'div');
    if (c) d.className = c;
    if (html != null) d.innerHTML = html;
    return d;
  }
  function whenSeen(el, fn) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { setTimeout(fn, 500); return; }
    var io = new IntersectionObserver(function (es) {
      for (var i = 0; i < es.length; i++) if (es[i].isIntersecting) { io.disconnect(); safe('seen', fn); return; }
    }, { rootMargin: '260px 0px' });
    io.observe(el);
  }

  /* ═══════════════════════════════════════════════════════════════════
     스타일
     ═══════════════════════════════════════════════════════════════════ */
  var CSS = `
:root, .a248 { --a248-ink:#1c1c1e; --a248-sub:#8a8a8e; --a248-line:rgba(60,60,67,.10);
  --a248-soft:rgba(120,120,128,.10); --a248-track:rgba(120,120,128,.16);
  --a248-blue:#0a84ff; --a248-green:#34c759; --a248-amber:#ff9f0a; --a248-red:#ff3b30;
  --a248-purple:#af52de; --a248-teal:#30b0c7; --a248-bg:#fff; }
html[data-theme="dark"], html[data-theme="dark"] .a248 { --a248-ink:#f2f2f7; --a248-sub:#9a9aa1; --a248-line:rgba(255,255,255,.12);
  --a248-soft:rgba(120,120,128,.20); --a248-track:rgba(120,120,128,.30);
  --a248-blue:#64a8ff; --a248-green:#4ade80; --a248-amber:#ffcf7a; --a248-red:#ff6961;
  --a248-purple:#c98cf0; --a248-teal:#5ed3e5; --a248-bg:#1c1c1e; }

.a248-card { position: relative; margin: 14px 0 6px; padding: 15px 14px 14px; border-radius: 22px;
  background: #fff; border: 1px solid rgba(60,60,67,.09);
  box-shadow: 0 1px 1px rgba(15,42,74,.04), 0 12px 30px -24px rgba(15,42,74,.42);
  overflow: hidden; box-sizing: border-box; color: var(--a248-ink);
  font-family: -apple-system, BlinkMacSystemFont, "Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
  font-variant-numeric: tabular-nums; }
html[data-theme="dark"] .a248-card { background: #1c1c1e; border-color: rgba(255,255,255,.13);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.05), 0 16px 38px -28px rgba(0,0,0,.9); }
.a248-card * { box-sizing: border-box; }
.a248-hd { display: flex; align-items: flex-start; gap: 10px; margin: 0 0 12px; }
.a248-hd-ic { flex: 0 0 auto; width: 31px; height: 31px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center;
  background: linear-gradient(160deg, rgba(10,132,255,.16), rgba(90,200,250,.09)); color: var(--a248-blue);
  box-shadow: inset 0 0 0 1px rgba(10,132,255,.10); }
.a248-hd-ic svg { width: 16px; height: 16px; }
.a248-hd-tx { min-width: 0; flex: 1 1 auto; }
.a248-eyebrow { margin: 0 0 2px; font-size: .62rem; font-weight: 800; letter-spacing: .03em; color: var(--a248-blue); line-height: 1.2; }
.a248-title { margin: 0; font-size: .95rem; font-weight: 800; letter-spacing: -.025em; line-height: 1.3; word-break: keep-all; }
.a248-dek { margin: 3px 0 0; font-size: .68rem; font-weight: 600; color: var(--a248-sub); line-height: 1.42; word-break: keep-all; }
.a248-dek b { color: var(--a248-ink); font-weight: 800; }
.a248-note { margin: 11px 0 0; font-size: .63rem; line-height: 1.55; color: var(--a248-sub); font-weight: 500; word-break: keep-all; }
.a248-note b { color: var(--a248-ink); font-weight: 800; }

/* ── ④ 설계변경 전·후 비교 ─────────────────────────────────────── */
.a248-dc-key { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin: 0 0 9px;
  font-size: .6rem; font-weight: 800; color: var(--a248-sub); letter-spacing: -.02em; }
.a248-dc-key i { display: inline-block; width: 14px; height: 8px; border-radius: 4px; margin-right: 4px; vertical-align: -1px; }
.a248-dc-key i.b { background: rgba(120,120,128,.38); }
.a248-dc-key i.a { background: var(--a248-blue); }
.a248-dc-row { padding: 9px 0 8px; border-top: 1px solid var(--a248-line); cursor: pointer; -webkit-tap-highlight-color: transparent; }
.a248-dc-row:first-of-type { border-top: 0; }
.a248-dc-top { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin: 0 0 5px; }
.a248-dc-top b { font-size: .76rem; font-weight: 800; letter-spacing: -.03em; word-break: keep-all; }
.a248-dc-top em { font-style: normal; flex: 0 0 auto; font-size: .6rem; font-weight: 900; letter-spacing: -.02em;
  padding: 2px 7px; border-radius: 999px; background: var(--a248-soft); color: var(--a248-sub); white-space: nowrap; }
.a248-dc-top em.down { background: rgba(52,199,89,.13); color: #1f7a35; }
.a248-dc-top em.up { background: rgba(255,159,10,.16); color: #92400e; }
html[data-theme="dark"] .a248-dc-top em.down { background: rgba(52,199,89,.2); color: #7ee89b; }
html[data-theme="dark"] .a248-dc-top em.up { background: rgba(255,159,10,.2); color: #ffcf7a; }
.a248-dc-b { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 8px; margin-top: 4px; }
.a248-dc-b .trk { display: block; height: 9px; border-radius: 5px; background: var(--a248-track); overflow: hidden; }
.a248-dc-b .trk i { display: block; height: 100%; border-radius: 5px; width: 0; transition: width .55s cubic-bezier(.22,1,.36,1); }
.a248-dc-b.before .trk i { background: rgba(120,120,128,.45); }
.a248-dc-b.after .trk i { background: linear-gradient(90deg, #0a84ff, #5ac8fa); }
.a248-dc-b span { min-width: 62px; text-align: right; font-size: .64rem; font-weight: 900; letter-spacing: -.03em; white-space: nowrap; }
.a248-dc-b.before span { color: var(--a248-sub); }
.a248-dc-tags { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 11px; }
.a248-dc-tag { display: inline-flex; align-items: center; gap: 4px; height: 26px; padding: 0 9px; border-radius: 999px;
  background: var(--a248-soft); font-size: .62rem; font-weight: 800; color: var(--a248-sub); letter-spacing: -.02em; }
.a248-dc-tag.gone { background: rgba(255,59,48,.1); color: #b8261d; }
html[data-theme="dark"] .a248-dc-tag.gone { background: rgba(255,105,97,.18); color: #ff9c94; }
.a248-dc-tag.min { background: rgba(255,159,10,.14); color: #92400e; }
html[data-theme="dark"] .a248-dc-tag.min { background: rgba(255,207,122,.18); color: #ffcf7a; }

/* ── ⑤ 권리가액·비례율 게이지 ─────────────────────────────────── */
.a248-rvg { margin-top: 13px; padding-top: 12px; border-top: 1px solid var(--a248-line); }
.a248-rvg-h { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin: 0 0 12px; }
.a248-rvg-h b { font-size: .76rem; font-weight: 900; letter-spacing: -.03em; }
.a248-rvg-h em { font-style: normal; font-size: .58rem; font-weight: 800; color: var(--a248-sub); letter-spacing: -.02em; }
.a248-rvg-track { position: relative; height: 12px; border-radius: 6px; margin: 0 10px 20px;
  background: linear-gradient(90deg, rgba(255,59,48,.55) 0%, rgba(255,159,10,.55) 34%, rgba(52,199,89,.55) 62%, rgba(10,132,255,.62) 100%); }
.a248-rvg-track .mk { position: absolute; top: -3px; width: 1px; height: 18px; background: rgba(60,60,67,.28); }
.a248-rvg-track .mk i { position: absolute; top: 3px; left: -4px; width: 9px; height: 9px; border-radius: 50%;
  background: #fff; border: 2px solid rgba(60,60,67,.35); box-sizing: border-box; }
html[data-theme="dark"] .a248-rvg-track .mk { background: rgba(255,255,255,.28); }
html[data-theme="dark"] .a248-rvg-track .mk i { background: #1c1c1e; border-color: rgba(255,255,255,.5); }
.a248-rvg-track .mk.on i { border-color: var(--a248-blue); box-shadow: 0 0 0 3px rgba(10,132,255,.16); }
.a248-rvg-track .mk em { position: absolute; top: 19px; left: 50%; transform: translateX(-50%); font-style: normal;
  font-size: .58rem; font-weight: 900; color: var(--a248-sub); white-space: nowrap; }
.a248-rvg-track .mk.on em { color: var(--a248-blue); }
html[data-theme="light"] .a248-rvg-track .mk.on em { color: #0B5FBD; }
.a248-rvg-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 4px; }
.a248-rvg-cell { display: flex; flex-direction: column; gap: 2px; min-width: 0; padding: 8px 10px; border-radius: 12px;
  background: var(--a248-soft); }
.a248-rvg-cell .k { display: flex; align-items: center; gap: 5px; font-size: .58rem; font-weight: 800; color: var(--a248-sub); letter-spacing: -.02em; white-space: nowrap; }
.a248-rvg-cell .k i { flex: 0 0 auto; width: 7px; height: 7px; border-radius: 50%; }
.a248-rvg-cell .v { font-size: .8rem; font-weight: 900; letter-spacing: -.045em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.a248-rvg-cell.r95 .k i { background: var(--a248-red); }
.a248-rvg-cell.r100 .k i { background: var(--a248-amber); }
.a248-rvg-cell.r105 .k i { background: var(--a248-green); }
.a248-rvg-cell.r110 .k i { background: var(--a248-blue); }

/* ── ⑥ FAQ 주제 비중 ───────────────────────────────────────────── */
.a248-fq { margin: 12px 0 4px; padding: 13px 13px 11px; border-radius: 18px; background: #fff;
  border: 1px solid rgba(60,60,67,.09); box-shadow: 0 1px 1px rgba(15,42,74,.04), 0 10px 26px -22px rgba(15,42,74,.4);
  box-sizing: border-box; color: var(--a248-ink);
  font-family: -apple-system, BlinkMacSystemFont, "Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; }
html[data-theme="dark"] .a248-fq { background: #1c1c1e; border-color: rgba(255,255,255,.13); }
.a248-fq * { box-sizing: border-box; }
.a248-fq-h { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin: 0 0 9px; }
.a248-fq-h b { font-size: .78rem; font-weight: 900; letter-spacing: -.03em; }
.a248-fq-h em { font-style: normal; font-size: .58rem; font-weight: 800; color: var(--a248-sub); }
.a248-fq-bar { display: flex; gap: 2px; height: 14px; border-radius: 7px; overflow: hidden; }
.a248-fq-bar button { flex: 0 0 auto; min-width: 8px; height: 100%; padding: 0; border: 0; border-radius: 0;
  cursor: pointer; -webkit-tap-highlight-color: transparent; transition: opacity .18s ease, transform .2s ease; }
.a248-fq-bar button:first-child { border-radius: 7px 0 0 7px; }
.a248-fq-bar button:last-child { border-radius: 0 7px 7px 0; }
.a248-fq-bar button.off { opacity: .32; }
.a248-fq-chips { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 9px; }
.a248-fq-chip { display: inline-flex; align-items: center; gap: 5px; min-height: 30px; padding: 0 10px; border-radius: 999px;
  border: 1px solid var(--a248-line); background: var(--a248-soft); color: var(--a248-sub); font-family: inherit;
  font-size: .63rem; font-weight: 800; letter-spacing: -.02em; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.a248-fq-chip i { width: 7px; height: 7px; border-radius: 2px; flex: 0 0 auto; }
.a248-fq-chip b { color: var(--a248-ink); font-weight: 900; }
.a248-fq-chip[aria-pressed="true"] { background: rgba(10,132,255,.12); border-color: var(--a248-blue); color: #0a63c4; }
html[data-theme="dark"] .a248-fq-chip[aria-pressed="true"] { background: rgba(10,132,255,.24); color: #9ed3ff; }
.a248-fq-note { margin: 8px 0 0; font-size: .6rem; font-weight: 600; line-height: 1.5; color: var(--a248-sub); word-break: keep-all; }
.a248-fq-note b { color: var(--a248-ink); font-weight: 800; }
`;

  function injectCss() {
    if ($('a248iCss')) return;
    var s = document.createElement('style');
    s.id = 'a248iCss';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  var ICO = {
    scale: '<path d="M12 4v16M6 20h12M4 9h16M7 9l-3 6h6L7 9zm10 0l-3 6h6l-3-6z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    gauge: '<path d="M4 16a8 8 0 1116 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M12 16l4-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="16" r="1.6" fill="currentColor"/>',
    chat: '<path d="M4.5 6.5h15v9h-8l-4.5 4v-4h-2.5z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>'
  };
  function headHtml(icon, eyebrow, title, dek) {
    return '<div class="a248-hd">' +
      '<span class="a248-hd-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none">' + (ICO[icon] || ICO.scale) + '</svg></span>' +
      '<div class="a248-hd-tx"><p class="a248-eyebrow">' + esc(eyebrow) + '</p>' +
      '<h3 class="a248-title">' + esc(title) + '</h3>' +
      (dek ? '<p class="a248-dek">' + dek + '</p>' : '') + '</div></div>';
  }

  /* ═══════════════════════════════════════════════════════════════════
     ④ 설계변경(안) 전·후 비교 바 — #design
     ═══════════════════════════════════════════════════════════════════ */
  var DC_FALLBACK = {
    parking: { label: '세대당 주차', b: 1.61, a: 1.40, unit: '대', d: 2 },
    cars: { label: '지하주차 대수 (5-1BL)', b: 3213, a: 2812, unit: '대', d: 0 },
    shop: { label: '상가 비율 (2·3BL)', b: 10, a: 3, unit: '%', d: 0 },
    floor: { label: '기준층 층고', b: 300, a: 290, unit: 'cm', d: 0 },
    units: { label: '5-1BL 세대수', b: 1976, a: 1983, unit: '세대', d: 0 }
  };

  function dcRowBy(keyword) {
    var rows = $$('#v2Design .v2-dc-row').filter(function (r) { return !!r.querySelector('.v2-dc-label'); });
    for (var i = 0; i < rows.length; i++) {
      var lab = String((rows[i].querySelector('.v2-dc-label') || {}).textContent || '');
      if (lab.indexOf(keyword) >= 0) return rows[i];
    }
    return null;
  }
  function dcCells(row) {
    if (!row) return null;
    var b = row.querySelector('.v2-dc-cell.before');
    var a = row.querySelector('.v2-dc-cell.after');
    if (!b || !a) return null;
    return { b: String(b.textContent || '').replace(/\s+/g, ' ').trim(), a: String(a.textContent || '').replace(/\s+/g, ' ').trim() };
  }
  function allNum(s, re, d) {
    var mm = String(s).match(re);
    return mm ? num(mm[1], d) : null;
  }

  function dcData() {
    var out = {};
    Object.keys(DC_FALLBACK).forEach(function (k) { out[k] = Object.assign({}, DC_FALLBACK[k]); });

    var r1 = dcCells(dcRowBy('지하주차장'));
    if (r1) {
      var p1 = allNum(r1.b, /세대당\s*([\d.]+)\s*대/), p2 = allNum(r1.a, /세대당\s*([\d.]+)\s*대/);
      var c1 = allNum(r1.b, /([\d,]+)\s*대/), c2 = allNum(r1.a, /([\d,]+)\s*대/);
      if (p1 != null && p2 != null) { out.parking.b = p1; out.parking.a = p2; }
      if (c1 != null && c2 != null) { out.cars.b = c1; out.cars.a = c2; }
    }
    var r2 = dcCells(dcRowBy('상가 규모'));
    if (r2) {
      var s1 = allNum(r2.b, /([\d.]+)\s*%/), s2 = allNum(r2.a, /([\d.]+)\s*%/);
      if (s1 != null && s2 != null) { out.shop.b = s1; out.shop.a = s2; }
    }
    var r3 = dcCells(dcRowBy('층고'));
    if (r3) {
      var f1 = allNum(r3.b, /([\d.]+)\s*m/), f2 = allNum(r3.a, /([\d.]+)\s*m/);
      if (f1 != null && f2 != null) { out.floor.b = Math.round(f1 * 100); out.floor.a = Math.round(f2 * 100); }
    }
    var r4 = dcCells(dcRowBy('세대수'));
    if (r4) {
      var u1 = allNum(r4.b, /([\d,]+)\s*세대/), u2 = allNum(r4.a, /([\d,]+)\s*세대/);
      if (u1 != null && u2 != null) { out.units.b = u1; out.units.a = u2; }
    }
    return out;
  }

  function fmtNum(v, d) {
    return d > 0 ? Number(v).toFixed(d) : Math.round(v).toLocaleString('ko-KR');
  }

  function buildDesignCompare() {
    var sec = $('design');
    if (!sec) return false;
    var card = sec.querySelector('.a248-card.a248-dc');
    if (!card) {
      card = mk('div', 'a248 a248-card a248-dc');
      card.setAttribute('data-a246-nohero', '1');
      card.innerHTML =
        headHtml('scale', '설계변경(안) 전 · 후', '원안에서 무엇이 줄고 무엇이 남았나',
          '2026년 8월 설계변경안(28쪽) 표와 같은 값을 <b>막대 두 줄</b>로 맞대어 놓았습니다. 위 표를 그대로 읽어 그립니다.') +
        '<div class="a248-dc-key"><span><i class="b"></i>원안</span><span><i class="a"></i>2026.08 변경안</span><span style="margin-left:auto">막대 길이는 두 값 중 큰 쪽 기준</span></div>' +
        '<div id="a248DcRows"></div>' +
        '<div class="a248-dc-tags" id="a248DcTags"></div>' +
        '<p class="a248-note">변경안에는 항목별 내용만 있고 <b>공사비 증감액</b>은 표시되어 있지 않습니다. 막대를 누르면 위 표의 해당 줄로 이동합니다.</p>';
      var anchor = sec.querySelector('#v2Design');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(card, anchor.nextSibling);
      else sec.appendChild(card);
    }
    var rowsEl = card.querySelector('#a248DcRows');
    var tagsEl = card.querySelector('#a248DcTags');
    var data = dcData();
    var order = ['parking', 'cars', 'shop', 'floor', 'units'];

    var rowsHtml = order.map(function (k) {
      var d = data[k];
      var mx = Math.max(Math.abs(d.b), Math.abs(d.a), 1);
      var wb = Math.round(Math.abs(d.b) / mx * 100);
      var wa = Math.round(Math.abs(d.a) / mx * 100);
      var diff = d.a - d.b;
      var pct = d.b ? (diff / d.b * 100) : 0;
      var cls2 = diff < 0 ? 'down' : (diff > 0 ? 'up' : '');
      var arrow = diff < 0 ? '▼' : (diff > 0 ? '▲' : '=');
      var deltaTxt = diff === 0 ? '변동 없음' :
        arrow + ' ' + fmtNum(Math.abs(diff), d.d) + d.unit + (d.b ? ' (' + (pct > 0 ? '+' : '−') + Math.abs(pct).toFixed(pct === Math.round(pct) ? 0 : 1) + '%)' : '');
      return '<div class="a248-dc-row" data-a248-dc="' + k + '" role="button" tabindex="0" aria-label="' + esc(d.label) + ' 원안 ' + fmtNum(d.b, d.d) + d.unit + ', 변경안 ' + fmtNum(d.a, d.d) + d.unit + '">' +
        '<div class="a248-dc-top"><b>' + esc(d.label) + '</b><em class="' + cls2 + '">' + esc(deltaTxt) + '</em></div>' +
        '<div class="a248-dc-b before"><span class="trk"><i data-w="' + wb + '"></i></span><span>원안 ' + fmtNum(d.b, d.d) + d.unit + '</span></div>' +
        '<div class="a248-dc-b after"><span class="trk"><i data-w="' + wa + '"></i></span><span>변경 ' + fmtNum(d.a, d.d) + d.unit + '</span></div>' +
        '</div>';
    }).join('');
    if (rowsEl) rowsEl.innerHTML = rowsHtml;

    /* 삭제·축소 항목 — 표에 있는 문구만 */
    var tags = [];
    [['스카이브릿지', 'gone'], ['세대창고', 'gone'], ['음식물 이송설비', 'gone'], ['커튼월룩', 'min'], ['층단차', 'min']].forEach(function (pair) {
      var cells = dcCells(dcRowBy(pair[0]));
      if (!cells) return;
      var word = pair[1] === 'gone'
        ? (/삭제/.test(cells.a) ? '삭제' : '변경')
        : (/최소화|조정|제거|하향/.test(cells.a) ? cells.a.replace(/\(.*?\)/g, '').trim().slice(0, 16) : '변경');
      tags.push('<span class="a248-dc-tag ' + pair[1] + '">' + esc(pair[0].replace('스카이브릿지', '스카이브릿지·라운지')) + ' ' + esc(word) + '</span>');
    });
    if (tagsEl) tagsEl.innerHTML = tags.join('');

    /* 막대는 화면에 들어올 때 채운다 */
    function fill() {
      $$('#a248DcRows .a248-dc-b .trk i', card).forEach(function (i) {
        i.style.width = (i.getAttribute('data-w') || 0) + '%';
      });
    }
    whenSeen(card, fill);
    setTimeout(fill, 260);

    card.addEventListener('click', function (e) {
      var row = e.target.closest ? e.target.closest('[data-a248-dc]') : null;
      if (!row) return;
      var key = row.getAttribute('data-a248-dc');
      var map = { parking: '지하주차장', cars: '지하주차장', shop: '상가 규모', floor: '층고', units: '세대수' };
      var target = dcRowBy(map[key] || '');
      if (!target) return;
      try { target.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' }); } catch (err) { target.scrollIntoView(); }
      target.style.transition = 'background-color .4s ease';
      target.style.backgroundColor = 'rgba(10,132,255,.10)';
      setTimeout(function () { target.style.backgroundColor = ''; }, 1300);
    });
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑤ 권리가액·비례율 구간 게이지 — #rightValueCalc
     ═══════════════════════════════════════════════════════════════════ */
  var RVG_RATES = [95, 100, 105, 110];

  function buildRightValueGauge() {
    var sec = $('rightValueCalc');
    if (!sec) return false;
    var host = sec.querySelector('.sg5x-out') || sec;
    var g = sec.querySelector('#a248Rvg');
    if (!g) {
      g = mk('div', 'a248 a248-rvg');
      g.id = 'a248Rvg';
      g.innerHTML =
        '<div class="a248-rvg-h"><b>비례율 구간별 예상 권리가액</b><em>기준 감정가로 계산 · 추정</em></div>' +
        '<div class="a248-rvg-track" role="img" aria-label="비례율 90~115퍼센트 구간 게이지">' +
        RVG_RATES.map(function (r) {
          var pos = clamp((r - 90) / (115 - 90) * 100, 2, 98);
          return '<span class="mk' + (r === 105 ? ' on' : '') + '" data-r="' + r + '" style="left:' + pos.toFixed(1) + '%"><i></i><em>' + r + '%</em></span>';
        }).join('') +
        '</div>' +
        '<div class="a248-rvg-grid">' +
        RVG_RATES.map(function (r) {
          return '<div class="a248-rvg-cell r' + r + '"><span class="k"><i></i>비례율 ' + r + '%</span><span class="v" id="a248RvgV' + r + '">—</span></div>';
        }).join('') +
        '</div>' +
        '<p class="a248-note">산식 — <b>권리가액 ≈ 감정평가액 × 비례율</b>. 위 역산기의 <b>기준(×1.3)</b> 금액을 감정가로 놓고 95·100·105·110%를 곱한 <b>추정치</b>입니다. ' +
        '비례율은 총사업비·분양수입이 확정되는 관리처분 단계에서 정해지므로, 실제 금액은 관리처분계획(안)을 따릅니다.</p>';
      var mini = host.querySelector('.rvx-mini');
      var acts = sec.querySelector('.sg5x-acts');
      if (mini && mini.parentNode) mini.parentNode.insertBefore(g, mini.nextSibling);
      else if (acts && acts.parentNode) acts.parentNode.insertBefore(g, acts);
      else host.appendChild(g);
    }

    function paint() {
      var base = money(txt('rvxScnMid'));
      if (!base) base = money(txt('rvxBasisV'));
      RVG_RATES.forEach(function (r) {
        var el = g.querySelector('#a248RvgV' + r);
        if (!el) return;
        var v = base * r / 100;
        var s = base ? eok(v) : '—';
        if (el.textContent !== s) el.textContent = s;
      });
    }
    paint();
    whenSeen(g, paint);
    var mid = $('rvxScnMid');
    if (mid && 'MutationObserver' in window) {
      new MutationObserver(function () { safe('rvg', paint); }).observe(mid, { childList: true, characterData: true, subtree: true });
    }
    if (sec && 'MutationObserver' in window) {
      new MutationObserver(function () { safe('rvg', paint); }).observe(sec, { childList: true, subtree: true });
    }
    var t = 0;
    t = setInterval(function () {
      if (!g.isConnected) { clearInterval(t); return; }
      if (!g.getClientRects().length && !sec.classList.contains('is-active')) return;
      safe('rvg', paint);
    }, 2500);
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑥ FAQ·질문 주제 비중 바 — #faq
     ═══════════════════════════════════════════════════════════════════ */
  var FQ = [
    { k: '0', short: '분담금', color: '#0a84ff', keys: ['분담금', '비례율', '감정', '권리', '무상지분'] },
    { k: '1', short: '설계·공사비', color: '#34c759', keys: ['설계', '공사비', '일정', '착공', '층고', '스카이'] },
    { k: '2', short: '조합운영', color: '#ff9f0a', keys: ['총회', '조합장', '이사회', '감사', '선거', '회의록', '운영'] },
    { k: '3', short: '세금·대출', color: '#af52de', keys: ['세금', '대출', '양도', '취득세', '입주권', '매매', '증여'] },
    { k: '4', short: '분양·이주', color: '#30b0c7', keys: ['분양신청', '이주', '현금청산', '명도', '보상', '철거'] }
  ];

  function faqCounts() {
    var out = { '0': 0, '1': 0, '2': 0, '3': 0, '4': 0 };
    $$('#faqList details[data-faq-cat]').forEach(function (d) {
      var k = d.getAttribute('data-faq-cat');
      if (out[k] != null) out[k]++;
    });
    return out;
  }

  function cmtCounts() {
    var out = { '0': 0, '1': 0, '2': 0, '3': 0, '4': 0 }, total = 0;
    $$('#cmtList .cmt-item').forEach(function (item) {
      var t = String(item.textContent || '');
      if (!t.trim()) return;
      total++;
      var best = null, bestN = 0;
      FQ.forEach(function (f) {
        var n = 0;
        f.keys.forEach(function (kw) { if (t.indexOf(kw) >= 0) n++; });
        if (n > bestN) { bestN = n; best = f.k; }
      });
      if (best) out[best]++;
    });
    return { counts: out, total: total };
  }

  function buildFaqBar() {
    var sec = $('faq');
    if (!sec) return false;
    var box = sec.querySelector('#a248Fq');
    if (!box) {
      box = mk('div', 'a248 a248-fq');
      box.id = 'a248Fq';
      box.innerHTML =
        '<div class="a248-fq-h"><b>질문 주제 비중</b><em id="a248FqSub">FAQ 50문항</em></div>' +
        '<div class="a248-fq-bar" id="a248FqBar" role="group" aria-label="질문 주제 비중 — 누르면 그 주제로 걸러 봅니다"></div>' +
        '<div class="a248-fq-chips" id="a248FqChips"></div>' +
        '<p class="a248-fq-note" id="a248FqNote">막대나 칩을 누르면 그 주제의 질문만 남습니다. <b>다시 누르면 전체</b>로 돌아옵니다.</p>';
      var tools = sec.querySelector('.faq-tools');
      if (tools && tools.parentNode) tools.parentNode.insertBefore(box, tools.nextSibling);
      else {
        var kick = sec.querySelector('.section-desc');
        if (kick && kick.parentNode) kick.parentNode.insertBefore(box, kick.nextSibling);
        else sec.appendChild(box);
      }
    }
    var barEl = box.querySelector('#a248FqBar');
    var chipEl = box.querySelector('#a248FqChips');
    var subEl = box.querySelector('#a248FqSub');

    function data() {
      var f = faqCounts();
      var c = cmtCounts();
      var rows = FQ.map(function (o) {
        return { k: o.k, short: o.short, color: o.color, faq: f[o.k] || 0, cmt: c.counts[o.k] || 0, w: (f[o.k] || 0) + (c.counts[o.k] || 0) };
      });
      var sum = rows.reduce(function (a, r) { return a + r.w; }, 0);
      rows.forEach(function (r) { r.pct = sum ? r.w / sum * 100 : 20; });
      return { rows: rows, sum: sum, cmt: c.total };
    }

    function paint() {
      var d = data();
      barEl.innerHTML = d.rows.map(function (r) {
        return '<button type="button" data-a248-fq="' + r.k + '" style="flex-grow:' + r.w.toFixed(2) +
          ';flex-basis:0;background:' + r.color + '" aria-label="' + esc(r.short) + ' ' + r.pct.toFixed(0) + '퍼센트" title="' + esc(r.short) + '"></button>';
      }).join('');
      chipEl.innerHTML = d.rows.map(function (r) {
        return '<button type="button" class="a248-fq-chip" data-a248-fq="' + r.k + '" aria-pressed="false">' +
          '<i style="background:' + r.color + '"></i>' + esc(r.short) + ' <b>' + Math.round(r.pct) + '%</b></button>';
      }).join('');
      if (subEl) {
        subEl.textContent = d.cmt
          ? 'FAQ 50문항 + 조합원 의견 ' + d.cmt + '건'
          : 'FAQ 50문항 기준';
      }
      syncPressed();
    }

    function activeCat() {
      var on = $('faqCats') ? $('faqCats').querySelector('.faq-cat.active') : null;
      return on ? on.getAttribute('data-faqcat') : 'all';
    }
    function syncPressed() {
      var cur = activeCat();
      $$('[data-a248-fq]', box).forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-a248-fq') === cur));
      });
      $$('#a248FqBar button', box).forEach(function (b) {
        b.classList.toggle('off', cur !== 'all' && b.getAttribute('data-a248-fq') !== cur);
      });
    }

    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-a248-fq]') : null;
      if (!b) return;
      var k = b.getAttribute('data-a248-fq');
      var cur = activeCat();
      var target = k === cur ? 'all' : k;
      var cat = $('faqCats') ? $('faqCats').querySelector('.faq-cat[data-faqcat="' + target + '"]') : null;
      if (cat) { cat.click(); }
      syncPressed();
      setTimeout(function () {
        var list = $('faqList');
        if (!list) return;
        try { list.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }); } catch (err) { list.scrollIntoView(); }
      }, 90);
    });

    paint();
    whenSeen(box, paint);
    var cats = $('faqCats');
    if (cats && 'MutationObserver' in window) {
      new MutationObserver(function () { safe('fq', syncPressed); })
        .observe(cats, { attributes: true, subtree: true, attributeFilter: ['class'] });
    }
    var list = $('cmtList');
    if (list && 'MutationObserver' in window) {
      var t = 0;
      new MutationObserver(function () {
        if (t) clearTimeout(t);
        t = setTimeout(function () { safe('fq', paint); }, 700);
      }).observe(list, { childList: true, subtree: true });
      setTimeout(function () { safe('fq', paint); }, 3200);
    }
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     부트
     ═══════════════════════════════════════════════════════════════════ */
  var done = {};
  function once(k, fn) {
    if (done[k]) return;
    var ok = safe(k, fn);
    if (ok !== false) done[k] = 1;
  }
  function boot() {
    once('css', injectCss);
    once('design', buildDesignCompare);
    once('rvg', buildRightValueGauge);
    once('fq', buildFaqBar);
  }
  var tries = 0, timer = setInterval(function () {
    tries++;
    safe('boot', boot);
    if (tries > 34) clearInterval(timer);
  }, 900);
  window.addEventListener('load', function () { setTimeout(function () { safe('boot', boot); }, 400); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(function () { safe('boot', boot); }, 200); });
  else setTimeout(function () { safe('boot', boot); }, 200);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) safe('boot', boot); });

  window.SG5V248I = {
    version: 'v248',
    boot: boot,
    designRows: dcData,
    faqWeights: function () {
      var f = faqCounts(), c = cmtCounts();
      return { faq: f, comments: c.counts, commentTotal: c.total };
    }
  };
})();
