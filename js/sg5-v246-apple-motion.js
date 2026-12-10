/* ═══════════════════════════════════════════════════════════════════════════
   v246 · Apple iPhone 전환·모션 4종 + 새 인포그래픽 3종 + 실용 기능 3종
   ───────────────────────────────────────────────────────────────────────────
   A. 화면 전환·모션 4종
     ① 스크롤 연동 히어로 스케일·크로스페이드   각 탭 첫 카드 scale(1→.96)
     ② 5개 탭 좌우 스와이프 + 헤더 타이틀 크로스페이드
        (가로 레일·지도·슬라이더·모달·입력창 위 터치는 절대 가로채지 않는다)
     ③ 가로 갤러리 카드 깊이감   중앙 scale(1) · 양옆 scale(.96)
     ④ 플로팅 챕터 목차 알약      하단 탭바 바로 위, 누르면 목차 시트
   B. 새 인포그래픽 3종
     ⑤ 공사비·사업 지연 인플레이션 시계        #delay 안
     ⑥ 보유 vs 전세 vs 신축 수익률 3단 스펙 바  #safetyMargin 뒤
     ⑦ 학군·생활권 도보 노선도 타임라인         #walkCommute 안
   C. 실용 기능 3종
     ⑧ 내 분담금 시나리오 3슬롯 저장·비교       #calc 뒤
     ⑨ 주요 일정 .ics 원클릭 저장·공유          #scheduleCal 안
     ⑩ 조합원 필수 서류 체크리스트 링           #vault 뒤
   ───────────────────────────────────────────────────────────────────────────
   · v245(진동 차단·검색창 z-index·네이티브 120Hz·기존 인포그래픽 40종)는 건드리지 않는다.
   · 새 api/*.js 없음 — 개인 입력은 localStorage 에만 저장한다.
   · 화면의 원본 DOM 값만 읽어 시각 레이어를 더한다(계산·저장 로직 변경 없음).
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v246) return;
  window.__sg5v246 = 1;

  var V = 'v246';
  var REDUCED = false;
  try { REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  /* ── 도구 ─────────────────────────────────────────────────────────── */
  function $(id) { return document.getElementById(id); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clamp(v, lo, hi) { v = Number(v); if (!isFinite(v)) v = lo; return Math.max(lo, Math.min(hi, v)); }
  function safe(tag, fn) {
    try { return fn(); } catch (e) { if (window.console && console.warn) console.warn('[v246] ' + tag, e && e.message); }
  }
  function toast(m) { if (typeof window.v200Toast === 'function') { try { window.v200Toast(m); return; } catch (e) {} } }
  function n0(n) { return Math.round(Number(n) || 0).toLocaleString('ko-KR'); }
  function eok(n) {
    n = Math.round(Number(n) || 0);
    var neg = n < 0; n = Math.abs(n);
    var e = Math.floor(n / 100000000), m = Math.round((n % 100000000) / 10000);
    var s = e && m ? e + '억 ' + m.toLocaleString('ko-KR') + '만' : (e ? e + '억' : m.toLocaleString('ko-KR') + '만');
    return (neg ? '−' : '') + s;
  }
  function won(n) { return eok(n) + ' 원'; }
  /* 스펙 표용 짧은 표기 — 4.28억 / 1,806만 */
  function eokShort(n) {
    n = Math.round(Number(n) || 0);
    var neg = n < 0, a = Math.abs(n);
    var out;
    if (a >= 100000000) out = (a / 100000000).toFixed(2).replace(/\.?0+$/, '') + '억';
    else if (a >= 10000) out = Math.round(a / 10000).toLocaleString('ko-KR') + '만';
    else out = a.toLocaleString('ko-KR');
    return (neg ? '−' : '') + out;
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function txt(id) { var e = $(id); return e ? String(e.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function num(v, d) { var n = Number(String(v == null ? '' : v).replace(/[^0-9.\-]/g, '')); return isFinite(n) ? n : (d || 0); }
  /* "9억 4,900만 원" · "4억 2,000만" · "1,647만 원" 처럼 섞인 금액을 숫자로 */
  function money(s) {
    s = String(s == null ? '' : s).replace(/\s/g, '').replace(/^약/, '');
    if (!s || s === '—' || s === '-') return 0;
    var e = 0, m = 0, w = 0, mm;
    if ((mm = s.match(/([\d,.]+(?:\d)?)억/))) e = parseFloat(mm[1].replace(/,/g, ''));
    if ((mm = s.match(/([\d,.]+)만/))) m = parseFloat(mm[1].replace(/,/g, ''));
    if (!e && !m && (mm = s.match(/([\d,.]+)원/))) w = parseFloat(mm[1].replace(/,/g, ''));
    if (!e && !m && !w) return num(s, 0);
    return e * 1e8 + m * 1e4 + w;
  }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function mk(tag, cls, html) {
    var d = document.createElement(tag || 'div');
    if (cls) d.className = cls;
    if (html != null) d.innerHTML = html;
    return d;
  }
  function insertAfter(ref, node) {
    if (!ref || !ref.parentNode) return false;
    ref.parentNode.insertBefore(node, ref.nextSibling);
    return true;
  }
  function whenSeen(el, fn) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { setTimeout(fn, 400); return; }
    var io = new IntersectionObserver(function (es) {
      for (var i = 0; i < es.length; i++) if (es[i].isIntersecting) { io.disconnect(); safe('seen', fn); return; }
    }, { rootMargin: '300px 0px' });
    io.observe(el);
  }
  function h2raw(el) {
    var h = el.querySelector('h2');
    if (!h) return '';
    var fixed = h.getAttribute('data-a246-t');
    if (fixed) return String(fixed).replace(/\s+/g, ' ').trim();
    var c = h.cloneNode(true);
    $$('.v226-kick, .section-kicker, .sc-eyebrow, .k, .v185-kicker, .ig2-eyebrow', c).forEach(function (x) {
      if (x.parentNode) x.parentNode.removeChild(x);
    });
    return String(c.textContent || '').replace(/\s+/g, ' ').trim();
  }
  /* '제목. 설명.' 형태 → 뒤쪽 짧은 구절 */
  function shortTitle(raw) {
    var s = String(raw || '').replace(/\s+/g, ' ').trim().replace(/\.$/, '');
    if (!s) return '';
    var parts = s.split(/(?<=[.。])\s*/).filter(function (x) { return x && x.replace(/[.\s]/g, '').length > 1; });
    if (parts.length > 1) return parts[parts.length - 1].replace(/\.$/, '');
    return s;
  }

  /* ═══════════════════════════════════════════════════════════════════
     스타일
     ═══════════════════════════════════════════════════════════════════ */
  var CSS = `
/* ── 공통 토큰 (라이트/다크) ─────────────────────────────────────── */
:root, .a246 { --a246-ink:#1c1c1e; --a246-sub:#8a8a8e; --a246-line:rgba(60,60,67,.10);
  --a246-soft:rgba(120,120,128,.10); --a246-track:rgba(120,120,128,.16);
  --a246-blue:#0a84ff; --a246-green:#34c759; --a246-amber:#ff9f0a; --a246-red:#ff3b30;
  --a246-bg:#fff; --a246-glass:rgba(255,255,255,.86); --a246-glass-line:rgba(255,255,255,.72); }
html[data-theme="dark"], html[data-theme="dark"] .a246 { --a246-ink:#f2f2f7; --a246-sub:#9a9aa1; --a246-line:rgba(255,255,255,.12);
  --a246-soft:rgba(120,120,128,.20); --a246-track:rgba(120,120,128,.30);
  --a246-blue:#64a8ff; --a246-green:#4ade80; --a246-amber:#ffcf7a; --a246-red:#ff6961;
  --a246-bg:#1c1c1e; --a246-glass:rgba(24,30,44,.86); --a246-glass-line:rgba(255,255,255,.14); }

/* ── 히어로 스케일 (①) ────────────────────────────────────────────── */
.a246-hero-on { transform-origin: 50% 0%; will-change: transform, opacity; }

/* ── 탭 스와이프 (②) ──────────────────────────────────────────────── */
.a246-swipe-in { animation: none !important; }
.a246-hint { position: fixed; z-index: 9400; pointer-events: none; opacity: 0;
  display: flex; align-items: center; gap: 6px; height: 30px; padding: 0 12px;
  border-radius: 999px; font-size: .68rem; font-weight: 800; letter-spacing: -.02em;
  background: rgba(255,255,255,.82); color: #0b1b33; border: 1px solid rgba(255,255,255,.7);
  box-shadow: 0 8px 22px rgba(8,20,40,.18);
  -webkit-backdrop-filter: blur(16px) saturate(180%); backdrop-filter: blur(16px) saturate(180%);
  transition: opacity .16s ease, transform .26s cubic-bezier(.22,1,.36,1); }
html[data-theme="dark"] .a246-hint { background: rgba(20,28,42,.86); color: #e8f1ff; border-color: rgba(120,170,255,.24); }
.a246-hint.on { opacity: 1; }
.a246-hint i { font-style: normal; font-size: .82rem; opacity: .7; }

/* ── 레일 깊이감 (③) ──────────────────────────────────────────────── */
.a246-depth > * { transform-origin: 50% 50%; will-change: transform; }

/* ── 챕터 알약 (④) ────────────────────────────────────────────────── */
.a246-pill { position: fixed; left: 50%; z-index: 9340; display: inline-flex; align-items: center; gap: 7px;
  max-width: 70vw; height: 38px; padding: 0 13px 0 11px; border-radius: 999px; border: 1px solid var(--a246-glass-line);
  background: var(--a246-glass); color: #0b1b33; font-family: inherit; font-size: .74rem; font-weight: 900;
  letter-spacing: -.03em; cursor: pointer; -webkit-tap-highlight-color: transparent;
  -webkit-backdrop-filter: blur(20px) saturate(180%); backdrop-filter: blur(20px) saturate(180%);
  box-shadow: 0 10px 26px rgba(8,20,40,.18), inset 0 1px 0 rgba(255,255,255,.7);
  transform: translate3d(-50%,10px,0) scale(.96); opacity: 0; pointer-events: none;
  transition: opacity .22s ease, transform .38s cubic-bezier(.22,1,.36,1); }
html[data-theme="dark"] .a246-pill { color: #e8f1ff; box-shadow: 0 12px 30px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.08); }
.a246-pill.on { opacity: 1; transform: translate3d(-50%,0,0) scale(1); pointer-events: auto; }
.a246-pill:active { transform: translate3d(-50%,0,0) scale(.95); }
.a246-pill svg { width: 14px; height: 14px; flex: 0 0 auto; opacity: .62; }
.a246-pill-t { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.a246-pill-n { flex: 0 0 auto; font-size: .6rem; font-weight: 800; opacity: .5; font-variant-numeric: tabular-nums; }
.a246-pill-bar { position: absolute; left: 12px; right: 12px; bottom: 4px; height: 2px; border-radius: 2px; background: var(--a246-track); overflow: hidden; }
.a246-pill-bar i { display: block; height: 100%; width: 0; border-radius: 2px; background: var(--a246-blue); transition: width .12s linear; }

/* ── 목차 시트 ────────────────────────────────────────────────────── */
.a246-sheet { position: fixed; inset: 0; z-index: 9800; display: none; }
.a246-sheet.is-open { display: block; }
.a246-sheet-bg { position: absolute; inset: 0; background: rgba(6,12,24,.42); opacity: 0; transition: opacity .22s ease; }
.a246-sheet.is-open .a246-sheet-bg { opacity: 1; }
.a246-sheet-card { position: absolute; left: 0; right: 0; bottom: 0; max-height: 72vh; padding: 8px 16px calc(20px + env(safe-area-inset-bottom, 0px));
  border-radius: 24px 24px 0 0; background: var(--a246-bg, #fff); color: var(--a246-ink, #1c1c1e);
  box-shadow: 0 -18px 50px rgba(6,12,24,.28); transform: translate3d(0,100%,0);
  transition: transform .42s cubic-bezier(.22,1,.36,1); overflow: auto; box-sizing: border-box;
  font-family: -apple-system, BlinkMacSystemFont, "Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; }
.a246-sheet.is-open .a246-sheet-card { transform: translate3d(0,0,0); }
.a246-grab { display: block; width: 36px; height: 4.5px; border-radius: 3px; background: var(--a246-track); margin: 4px auto 10px; }
.a246-sheet-h { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 0 0 10px; }
.a246-sheet-h b { font-size: .96rem; font-weight: 900; letter-spacing: -.035em; }
.a246-sheet-x { width: 32px; height: 32px; border-radius: 50%; border: 0; background: var(--a246-soft); color: var(--a246-sub);
  font-size: .82rem; font-weight: 900; font-family: inherit; cursor: pointer; }
.a246-sheet-list { display: grid; grid-template-columns: 1fr; gap: 3px; }
.a246-ch { display: flex; align-items: center; gap: 9px; width: 100%; min-height: 44px; padding: 8px 10px; border: 0; border-radius: 12px;
  background: none; color: inherit; font-family: inherit; font-size: .8rem; font-weight: 800; letter-spacing: -.03em;
  text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.a246-ch:active, .a246-ch.is-now { background: var(--a246-soft); }
.a246-ch i { flex: 0 0 auto; display: inline-grid; place-items: center; width: 20px; height: 20px; border-radius: 7px;
  background: var(--a246-soft); color: var(--a246-sub); font-style: normal; font-size: .58rem; font-weight: 900; font-variant-numeric: tabular-nums; }
.a246-ch.is-now i { background: var(--a246-blue); color: #fff; }
.a246-ch span { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.a246-ch em { font-style: normal; font-size: .58rem; font-weight: 700; color: var(--a246-sub); opacity: .8; }

/* ── 새 카드 공통 ─────────────────────────────────────────────────── */
.a246-card { position: relative; margin: 14px 0 6px; padding: 15px 14px 14px; border-radius: 22px; background: #fff;
  border: 1px solid rgba(60,60,67,.09); box-shadow: 0 1px 1px rgba(15,42,74,.04), 0 12px 30px -24px rgba(15,42,74,.42);
  overflow: hidden; box-sizing: border-box; color: var(--a246-ink);
  font-family: -apple-system, BlinkMacSystemFont, "Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
  font-variant-numeric: tabular-nums; }
html[data-theme="dark"] .a246-card { background: #1c1c1e; border-color: rgba(255,255,255,.13);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.05), 0 16px 38px -28px rgba(0,0,0,.9); }
.a246-card * { box-sizing: border-box; }
.a246-hd { display: flex; align-items: flex-start; gap: 10px; margin: 0 0 12px; }
.a246-hd-ic { flex: 0 0 auto; width: 31px; height: 31px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center;
  background: linear-gradient(160deg, rgba(10,132,255,.16), rgba(90,200,250,.09)); color: var(--a246-blue);
  box-shadow: inset 0 0 0 1px rgba(10,132,255,.10); }
.a246-hd-ic svg { width: 16px; height: 16px; }
.a246-hd-tx { min-width: 0; flex: 1 1 auto; }
.a246-eyebrow { margin: 0 0 2px; font-size: .62rem; font-weight: 800; letter-spacing: .03em; color: var(--a246-blue); line-height: 1.2; }
.a246-title { margin: 0; font-size: .95rem; font-weight: 800; letter-spacing: -.025em; line-height: 1.3; word-break: keep-all; }
.a246-dek { margin: 3px 0 0; font-size: .68rem; font-weight: 600; color: var(--a246-sub); line-height: 1.42; word-break: keep-all; }
.a246-note { margin: 11px 0 0; font-size: .63rem; line-height: 1.55; color: var(--a246-sub); font-weight: 500; word-break: keep-all; }
.a246-note b { color: var(--a246-ink); font-weight: 800; }
.a246-chips { display: flex; flex-wrap: wrap; gap: 5px; margin: 9px 0 2px; }
.a246-chip { display: inline-flex; align-items: center; justify-content: center; min-height: 32px; padding: 0 11px; border-radius: 999px;
  border: 1px solid var(--a246-line); background: var(--a246-soft); color: var(--a246-sub); font-family: inherit;
  font-size: .66rem; font-weight: 800; letter-spacing: -.02em; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.a246-chip[aria-pressed="true"] { background: rgba(10,132,255,.13); border-color: var(--a246-blue); color: #0a63c4; }
html[data-theme="dark"] .a246-chip[aria-pressed="true"] { background: rgba(10,132,255,.24); color: #9ed3ff; }

/* ── ⑤ 지연 인플레이션 시계 ───────────────────────────────────────── */
.a246-clock { display: block; width: 100%; max-width: 286px; margin: 2px auto 0; overflow: visible; }
.a246-clock .band { fill: none; stroke: var(--a246-track); stroke-width: 10; stroke-linecap: round; }
.a246-clock .fill { fill: none; stroke: #34c759; stroke-width: 10; stroke-linecap: round;
  transition: stroke-dashoffset .5s cubic-bezier(.22,1,.36,1), stroke .3s ease; }
.a246-clock .fill.y2 { stroke: var(--a246-amber); }
.a246-clock .fill.y3 { stroke: var(--a246-red); }
.a246-clock .fill.y0 { stroke: var(--a246-track); }
.a246-clock .tk { stroke: var(--a246-line); stroke-width: 1.6; }
.a246-clock .lb { fill: var(--a246-sub); font-size: 9.5px; font-weight: 800; font-family: inherit; }
.a246-clock .needle { stroke: var(--a246-ink); stroke-width: 2.4; stroke-linecap: round;
  transform-box: fill-box; transform-origin: 0% 100%; transition: transform .52s cubic-bezier(.22,1,.36,1); }
.a246-clock .hub { fill: var(--a246-ink); }
.a246-clock .top { fill: var(--a246-ink); font-size: 13px; font-weight: 900; font-family: inherit; letter-spacing: -.03em; }
.a246-big { display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap; margin: 6px 0 0; }
.a246-big b { font-size: 1.34rem; font-weight: 900; letter-spacing: -.045em; line-height: 1.1; color: var(--a246-ink); }
.a246-big b.up { color: #c0201a; }
html[data-theme="dark"] .a246-big b.up { color: #ff9c94; }
.a246-big span { font-size: .64rem; font-weight: 800; color: var(--a246-sub); }
.a246-kv { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 7px 0; border-top: 1px solid var(--a246-line); font-size: .7rem; }
.a246-kv:first-of-type { border-top: 0; }
.a246-kv span { color: var(--a246-sub); font-weight: 600; min-width: 0; }
.a246-kv b { font-weight: 800; letter-spacing: -.02em; white-space: nowrap; }
.a246-kv b.acc { color: var(--a246-blue); }
.a246-kv b.up { color: #c0201a; }
html[data-theme="dark"] .a246-kv b.up { color: #ff9c94; }

/* ── ⑥ 3전략 스펙 바 ─────────────────────────────────────────────── */
.a246-spec { display: grid; grid-template-columns: 64px repeat(3, 1fr); gap: 0; margin-top: 6px; }
.a246-spec > div { padding: 8px 3px; border-top: 1px solid var(--a246-line); font-size: .64rem; line-height: 1.3; min-width: 0; }
.a246-spec .r { color: var(--a246-sub); font-weight: 800; letter-spacing: -.03em; display: flex; align-items: center; word-break: keep-all; }
.a246-spec .v { text-align: center; font-weight: 800; letter-spacing: -.03em; font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; }
.a246-spec .h { border-top: 0; padding-bottom: 4px; font-size: .62rem; font-weight: 900; letter-spacing: -.03em;
  display: flex; flex-direction: column; align-items: center; gap: 3px; color: var(--a246-sub); }
.a246-spec .h.is-on { color: var(--a246-ink); }
.a246-spec .h em { font-style: normal; display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px;
  border-radius: 8px; background: var(--a246-soft); font-size: .56rem; font-weight: 900; color: var(--a246-sub); }
.a246-spec .h.is-on em { background: var(--a246-blue); color: #fff; }
.a246-spec .v.em { color: var(--a246-ink); font-weight: 900; }
.a246-spec .v.win { color: #1f7a35; }
html[data-theme="dark"] .a246-spec .v.win { color: #7ee89b; }
.a246-spec .v.lose { color: #b3500a; }
html[data-theme="dark"] .a246-spec .v.lose { color: #ffcf7a; }
.a246-spec-bar { display: block; height: 5px; border-radius: 3px; background: var(--a246-track); margin-top: 5px; overflow: hidden; }
.a246-spec-bar i { display: block; height: 100%; border-radius: 3px; background: var(--a246-blue); transition: width .5s cubic-bezier(.22,1,.36,1); }
.a246-spec-bar i.g { background: var(--a246-green); }
.a246-spec-bar i.a { background: var(--a246-amber); }

/* ── ⑦ 도보 노선도 ───────────────────────────────────────────────── */
.a246-line { list-style: none; margin: 10px 0 0; padding: 0 0 0 4px; position: relative; }
.a246-line::before { content: ""; position: absolute; left: 15px; top: 12px; bottom: 14px; width: 3px; border-radius: 3px;
  background: linear-gradient(180deg, #34c759 0%, #0a84ff 46%, #ff9f0a 100%); opacity: .55; }
.a246-stop { position: relative; display: flex; align-items: center; gap: 10px; padding: 8px 0 8px 30px; }
.a246-stop::before { content: ""; position: absolute; left: 9px; top: 50%; width: 15px; height: 15px; margin-top: -7.5px;
  border-radius: 50%; background: #fff; border: 3px solid var(--a246-blue); box-shadow: 0 0 0 3px rgba(10,132,255,.10); }
html[data-theme="dark"] .a246-stop::before { background: #1c1c1e; }
.a246-stop.g-flat::before { border-color: var(--a246-green); box-shadow: 0 0 0 3px rgba(52,199,89,.12); }
.a246-stop.g-up::before { border-color: var(--a246-amber); box-shadow: 0 0 0 3px rgba(255,159,10,.12); }
.a246-stop.g-down::before { border-color: var(--a246-blue); box-shadow: 0 0 0 3px rgba(10,132,255,.12); }
.a246-stop-b { min-width: 0; flex: 1 1 auto; }
.a246-stop-b b { display: block; font-size: .8rem; font-weight: 900; letter-spacing: -.03em; }
.a246-stop-b small { display: block; margin-top: 1px; font-size: .62rem; font-weight: 600; color: var(--a246-sub); word-break: keep-all; }
.a246-stop-t { flex: 0 0 auto; text-align: right; }
.a246-stop-t b { display: block; font-size: .92rem; font-weight: 900; letter-spacing: -.04em; }
.a246-stop-t small { display: block; font-size: .58rem; font-weight: 800; color: var(--a246-sub); }
.a246-pill-tag { display: inline-flex; align-items: center; gap: 3px; height: 19px; padding: 0 7px; border-radius: 999px;
  font-size: .57rem; font-weight: 900; background: var(--a246-soft); color: var(--a246-sub); }

/* ── ⑧ 시나리오 슬롯 ─────────────────────────────────────────────── */
.a246-slots { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; margin-top: 9px; }
.a246-slot { display: flex; flex-direction: column; gap: 4px; min-width: 0; padding: 9px 8px 8px; border-radius: 14px;
  border: 1px dashed var(--a246-line); background: var(--a246-soft); text-align: left; font-family: inherit; }
.a246-slot.has { border-style: solid; background: var(--a246-bg); box-shadow: 0 1px 1px rgba(15,42,74,.04); }
.a246-slot-k { font-size: .56rem; font-weight: 900; letter-spacing: .02em; color: var(--a246-sub); }
.a246-slot-v { font-size: .74rem; font-weight: 900; letter-spacing: -.04em; color: var(--a246-ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.a246-slot-d { font-size: .55rem; font-weight: 700; color: var(--a246-sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.a246-slot-x { align-self: flex-start; border: 0; background: none; color: var(--a246-sub); font-family: inherit; font-size: .58rem;
  font-weight: 800; padding: 2px 0; cursor: pointer; }
.a246-bars { margin-top: 11px; }
.a246-bar-row { display: grid; grid-template-columns: 62px 1fr 58px; align-items: center; gap: 7px; padding: 4px 0; font-size: .64rem; }
.a246-bar-row b { font-weight: 900; letter-spacing: -.03em; color: var(--a246-ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.a246-bar-row i { display: block; height: 9px; border-radius: 5px; background: var(--a246-track); overflow: hidden; }
.a246-bar-row i em { display: block; height: 100%; border-radius: 5px; background: var(--a246-blue); transition: width .5s cubic-bezier(.22,1,.36,1); }
.a246-bar-row span { text-align: right; font-weight: 900; letter-spacing: -.02em; color: var(--a246-sub); font-variant-numeric: tabular-nums; }
.a246-cur { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; margin-top: 10px; }
.a246-cur-chip { display: inline-flex; align-items: center; gap: 4px; height: 26px; padding: 0 9px; border-radius: 999px;
  background: var(--a246-soft); font-size: .62rem; font-weight: 800; color: var(--a246-sub); }
.a246-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 40px; padding: 0 14px;
  border-radius: 12px; border: 1px solid transparent; background: var(--a246-blue); color: #fff; font-family: inherit;
  font-size: .74rem; font-weight: 900; letter-spacing: -.03em; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.a246-btn.ghost { background: var(--a246-soft); color: var(--a246-ink); border-color: var(--a246-line); }
.a246-btn:disabled { opacity: .45; }

/* ── ⑨ 캘린더 원클릭 ─────────────────────────────────────────────── */
.a246-cal { display: flex; flex-wrap: wrap; gap: 7px; align-items: center; margin-top: 10px; }
.a246-cal .a246-btn { flex: 1 1 auto; }
.a246-cal-next { display: flex; align-items: baseline; gap: 7px; flex-wrap: wrap; margin: 2px 0 0; }
.a246-cal-next b { font-size: 1.02rem; font-weight: 900; letter-spacing: -.04em; }
.a246-cal-next em { font-style: normal; font-size: .62rem; font-weight: 800; color: var(--a246-sub); }

/* ── ⑩ 서류 체크리스트 ───────────────────────────────────────────── */
.a246-ringwrap { display: flex; align-items: center; gap: 14px; margin: 2px 0 4px; }
.a246-ring { position: relative; flex: 0 0 auto; width: 92px; height: 92px; }
.a246-ring svg { width: 100%; height: 100%; transform: rotate(-90deg); }
.a246-ring .trk { fill: none; stroke: var(--a246-track); stroke-width: 9; }
.a246-ring .fil { fill: none; stroke: var(--a246-blue); stroke-width: 9; stroke-linecap: round;
  transition: stroke-dashoffset .6s cubic-bezier(.22,1,.36,1); }
.a246-ring em { position: absolute; inset: 0; display: grid; place-items: center; font-style: normal;
  font-size: 1.16rem; font-weight: 900; letter-spacing: -.05em; color: var(--a246-ink); }
.a246-ring em small { display: block; font-size: .52rem; font-weight: 800; color: var(--a246-sub); letter-spacing: 0; margin-top: -2px; }
.a246-ringside { min-width: 0; }
.a246-ringside b { display: block; font-size: .82rem; font-weight: 900; letter-spacing: -.03em; }
.a246-ringside span { display: block; margin-top: 3px; font-size: .64rem; font-weight: 700; color: var(--a246-sub); word-break: keep-all; }
.a246-stage { margin-top: 12px; border-top: 1px solid var(--a246-line); padding-top: 9px; }
.a246-stage-h { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 0 0 5px; }
.a246-stage-h b { font-size: .74rem; font-weight: 900; letter-spacing: -.03em; }
.a246-stage-h span { font-size: .6rem; font-weight: 800; color: var(--a246-sub); font-variant-numeric: tabular-nums; }
.a246-doc { display: flex; align-items: center; gap: 9px; width: 100%; min-height: 38px; padding: 6px 2px; border: 0;
  border-bottom: 1px solid var(--a246-line); background: none; color: inherit; font-family: inherit; text-align: left;
  font-size: .74rem; font-weight: 700; letter-spacing: -.02em; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.a246-doc:last-child { border-bottom: 0; }
.a246-doc .bx { flex: 0 0 auto; width: 21px; height: 21px; border-radius: 7px; border: 1.6px solid var(--a246-line);
  display: inline-grid; place-items: center; color: transparent; font-size: .62rem; font-weight: 900; transition: background .16s ease, border-color .16s ease, color .16s ease; }
.a246-doc[aria-checked="true"] .bx { background: var(--a246-blue); border-color: var(--a246-blue); color: #fff; }
.a246-doc[aria-checked="true"] span { color: var(--a246-sub); text-decoration: line-through; }
.a246-doc span { min-width: 0; }
`;

  function injectCss() {
    if ($('a246css')) return;
    var s = document.createElement('style');
    s.id = 'a246css';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ═══════════════════════════════════════════════════════════════════
     ① 스크롤 연동 히어로 스케일 & 크로스페이드
        · 지금 보고 있는 탭의 첫 카드만 scale(1 → .96) · opacity(1 → .6)
        · transform/opacity 두 속성만 rAF 로 쓴다(레이아웃 계산 없음)
        · 모달·고정 레이어가 든 섹션은 제외(위치 기준이 바뀔 수 있음)
     ═══════════════════════════════════════════════════════════════════ */
  function initHeroScale() {
    var cur = null, curP = -1, raf = 0, lastTab = '';

    function pick() {
      /* v276 — 스크롤 프레임마다 섹션을 훑어 rect·computed style 을 읽던 것.
         탭이 그대로면 1초에 한 번만 다시 고른다. */
      var tNow = Date.now();
      var tabNow = document.body.getAttribute('data-rv-tab') || 'home';
      if (pick.__at && pick.__tab === tabNow && tNow - pick.__at < 1000) return pick.__el;
      pick.__at = tNow; pick.__tab = tabNow;
      var pane = document.querySelector('.rv-pane.is-active');
      if (!pane) { pick.__el = null; return null; }
      var secs = pane.querySelectorAll('section.section, section.rv-free');
      for (var i = 0; i < secs.length; i++) {
        var s = secs[i];
        if (s.id === 'v185BigHand' || s.id === 'v185Onb') continue;
        if (s.getAttribute('data-a246-nohero')) continue;
        var r = s.getBoundingClientRect();
        if (r.height < 70) continue;
        var cs;
        try { cs = getComputedStyle(s); } catch (e) { continue; }
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        if (s.querySelector('[id*="Modal"],[class*="modal"],[class*="-fixed"],[class*="sticky"],[class*="sheet"]')) continue;
        pick.__el = s;
        return s;
      }
      pick.__el = null;
      return null;
    }
    function reset(el) {
      if (!el) return;
      el.style.transform = '';
      el.style.opacity = '';
      el.style.willChange = '';
      el.style.transformOrigin = '';
      el.style.animation = '';
      el.classList.remove('a246-hero-on');
    }
    function paint() {
      raf = 0;
      if (REDUCED) return;
      var tab = document.body.getAttribute('data-rv-tab') || 'home';
      if (tab !== lastTab) { lastTab = tab; if (cur) reset(cur); cur = null; curP = -1; }
      var hero = pick();
      if (hero !== cur) {
        if (cur) reset(cur);
        cur = hero;
        curP = -1;
        if (cur) {
          cur.style.transformOrigin = '50% 0%';
          cur.style.willChange = 'transform, opacity';
          /* 탭 전환 스태거 애니메이션이 인라인 transform 을 덮어쓰지 않게 이 카드만 끈다 */
          cur.style.animation = 'none';
          cur.classList.add('a246-hero-on');
        }
      }
      if (!cur) return;
      /* v276 — 위치는 프레임당 한 번 읽은 값을, 카드 높이는 500ms 캐시를 쓴다
         (offsetHeight 는 읽을 때마다 문서를 다시 배치한다) */
      var st = (window.SG5Perf && SG5Perf.y) ? SG5Perf.y() : (window.pageYOffset || 0);
      var tNow = Date.now();
      if (paint.__hero !== cur || !paint.__at || tNow - paint.__at > 500) {
        paint.__hero = cur; paint.__at = tNow; paint.__h = cur.offsetHeight || 420;
      }
      var h = paint.__h || 420;
      var p = clamp(st / Math.max(220, h * 0.82), 0, 1);
      if (Math.abs(p - curP) < 0.004) return;
      curP = p;
      cur.style.transform = 'translate3d(0,' + (p * 7).toFixed(2) + 'px,0) scale(' + (1 - 0.04 * p).toFixed(4) + ')';
      cur.style.opacity = (1 - 0.4 * p).toFixed(3);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(paint); }
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', function () { if (cur) reset(cur); cur = null; setTimeout(kick, 90); }, { passive: true });
    if ('MutationObserver' in window) {
      new MutationObserver(function () { if (cur) reset(cur); cur = null; curP = -1; setTimeout(kick, 80); })
        .observe(document.body, { attributes: true, attributeFilter: ['data-rv-tab'] });
    }
    document.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      if (e.target.closest('.rv-tab, .rv-subtab, [data-tab], [data-go], [data-nav-action]')) {
        if (cur) reset(cur);
        cur = null;
        curP = -1;
        setTimeout(kick, 220);
      }
    }, true);
    setTimeout(kick, 400);
    setTimeout(kick, 1600);
  }

  /* ═══════════════════════════════════════════════════════════════════
     ② 5개 탭 좌우 스와이프 + 헤더 타이틀 크로스페이드
        · 본문 빈 영역의 '가로' 제스처만 받는다
        · 가로 레일·지도·슬라이더·모달·시트·입력창·버튼은 절대 가로채지 않는다
        · 세로 스크롤은 그대로 브라우저(120Hz)에 맡긴다
     ═══════════════════════════════════════════════════════════════════ */
  var TABS = ['home', 'biz', 'market', 'docs', 'lounge'];
  var TABCAP = { home: '홈', biz: '사업·계산', market: '시세·뉴스', docs: '자료·투표', lounge: '사랑방·쉼터' };

  function paneOf(tab) { return $('pane-' + tab); }
  function curTab() { return document.body.getAttribute('data-rv-tab') || 'home'; }

  function swipeBlocked(t) {
    if (!t || !t.closest) return true;
    if (t.closest('input,textarea,select,option,[contenteditable="true"],[role="slider"],#a246Pill,#a246Sheet,' +
      '.leaflet-container,.mapboxgl-map,canvas,video,.a120-rail,.ap-rail,.sg5v-modal,.rv-sheet,.a246-noswipe,' +
      '.wk-profs,.wk-tabs,.sc-seg,.seg-row,.v4-mode-tabs,.sm-types,.v230-card')) return true;
    /* 부모 중에 가로로 넘어가는 상자가 있으면 그 상자의 제스처다 */
    var n = t, g = 0;
    while (n && n !== document.body && g++ < 8) {
      if (n.nodeType === 1) {
        try {
          if (n.scrollWidth - n.clientWidth > 8 && /auto|scroll/.test(getComputedStyle(n).overflowX)) return true;
        } catch (e) {}
      }
      n = n.parentElement;
    }
    /* 열린 겹침 화면 위에서는 넘기지 않는다 */
    if (document.body.classList.contains('ap-sheet-open') || document.body.classList.contains('news-modal-open')) return true;
    if (document.querySelector('.sg5v-modal.is-open, .sg5v-modal.open, .rv-sheet:not([hidden])')) return true;
    if (document.querySelector('.a246-sheet.is-open')) return true;
    return false;
  }

  function headerTitleCrossfade(oldText, newText) {
    var lt = $('sg5V212LargeTitle');
    if (!lt) return;
    var t = lt.querySelector('.t');
    if (!t || !oldText || !newText || oldText === newText) return;
    var lr = lt.getBoundingClientRect(), tr = t.getBoundingClientRect();
    var prevPos = lt.style.position;
    lt.style.position = 'relative';
    var ghost = mk('span', 't');
    ghost.textContent = oldText;
    ghost.setAttribute('aria-hidden', 'true');
    ghost.style.cssText = 'position:absolute;left:' + (tr.left - lr.left) + 'px;top:' + (tr.top - lr.top) + 'px;' +
      'margin:0;pointer-events:none;white-space:nowrap;';
    lt.appendChild(ghost);
    if (ghost.animate) {
      ghost.animate([{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: 'translateX(-12px)' }],
        { duration: 240, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
      t.animate([{ opacity: 0, transform: 'translateX(12px)' }, { opacity: 1, transform: 'none' }],
        { duration: 260, easing: 'cubic-bezier(.22,1,.36,1)' });
    } else {
      ghost.style.opacity = '0';
    }
    setTimeout(function () {
      if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
      lt.style.position = prevPos || '';
    }, 320);
  }

  var eatingClick = 0;
  function initTabSwipe() {
    var D = document;
    var sx = 0, sy = 0, st = 0, lock = '', target = null, tracking = false, moved = 0;

    function showHint(dir, label) {
      var el = $('a246Hint');
      if (!el) {
        el = mk('div', 'a246-hint');
        el.id = 'a246Hint';
        el.innerHTML = '<i></i><b></b>';
        D.body.appendChild(el);
      }
      el.querySelector('i').textContent = dir < 0 ? '‹' : '›';
      el.querySelector('b').textContent = label;
      el.style.top = '96px';
      el.style.left = dir < 0 ? '14px' : 'auto';
      el.style.right = dir < 0 ? 'auto' : '14px';
      el.classList.add('on');
      clearTimeout(showHint.t);
      showHint.t = setTimeout(function () { el.classList.remove('on'); }, 900);
    }

    function go(dir) {
      var list = TABS;
      var i = list.indexOf(curTab());
      if (i < 0) i = 0;
      var j = i + dir;
      if (j < 0 || j >= list.length) {
        showHint(dir, dir < 0 ? '첫 화면입니다' : '마지막 화면입니다');
        return;
      }
      var next = list[j];
      var oldPane = paneOf(list[i]), newPane = paneOf(next);
      if (!newPane || !window.rvShowTab) return;
      showHint(dir, TABCAP[next] || next);
      eatingClick = Date.now();

      var lt = $('sg5V212LargeTitle');
      var oldTitle = lt && lt.querySelector('.t') ? lt.querySelector('.t').textContent : (TABCAP[list[i]] || '');
      var motion = window.sg5TabMotion;
      var dxOut = dir < 0 ? -26 : 26;
      var done = false, animOut = null;

      /* 새 화면은 기본 탭 등장 애니메이션을 끄고, 넘어오는 모션만 보여 준다 */
      if (newPane) newPane.classList.add('a246-swipe-in');

      function swap() {
        if (done) return;
        done = true;
        /* 탭을 옮기는 순간에는 기본 탭 애니메이션을 잠시 끄고, 우리가 넘김을 그린다 */
        window.sg5TabMotion = function () {};
        try { window.rvShowTab(next, { scroll: false }); } catch (e) {}
        window.sg5TabMotion = motion;
        if (animOut) { try { animOut.cancel(); } catch (e) {} }
        if (oldPane) { oldPane.style.transform = ''; oldPane.style.opacity = ''; oldPane.classList.remove('a246-swipe-in'); }
        if (newPane) {
          if (!REDUCED && newPane.animate) {
            newPane.animate([
              { transform: 'translate3d(' + (-dxOut) + 'px,0,0)', opacity: 0.35 },
              { transform: 'translate3d(0,0,0)', opacity: 1 }
            ], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' });
          }
          setTimeout(function () { newPane.classList.remove('a246-swipe-in'); }, 420);
        }
        try { window.scrollTo(0, 0); } catch (e) {}
        headerTitleCrossfade(oldTitle, TABCAP[next] || next);
        setTimeout(function () { if (oldPane) { oldPane.style.transform = ''; oldPane.style.opacity = ''; } }, 60);
      }

      if (!REDUCED && oldPane && oldPane.animate) {
        animOut = oldPane.animate([
          { transform: 'translate3d(0,0,0)', opacity: 1 },
          { transform: 'translate3d(' + dxOut + 'px,0,0)', opacity: 0.4 }
        ], { duration: 130, easing: 'cubic-bezier(.4,0,1,1)' });
        animOut.onfinish = swap;
        setTimeout(swap, 220);
      } else {
        swap();
      }
    }

    function onStart(e) {
      var t = e.touches && e.touches[0];
      if (!t || (e.touches.length > 1)) { tracking = false; return; }
      target = e.target;
      if (swipeBlocked(target)) { tracking = false; return; }
      tracking = true;
      sx = t.clientX; sy = t.clientY; st = Date.now(); lock = ''; moved = 0;
    }
    function onMove(e) {
      if (!tracking) return;
      var t = e.touches && e.touches[0];
      if (!t) return;
      var dx = t.clientX - sx, dy = t.clientY - sy;
      moved = Math.max(moved, Math.abs(dx));
      if (!lock) {
        if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.5) lock = 'x';
        else if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx) * 1.2) lock = 'y';
      }
    }
    function onEnd(e) {
      if (!tracking) return;
      tracking = false;
      if (lock !== 'x') return;
      var t = (e.changedTouches && e.changedTouches[0]) || null;
      var dx = t ? t.clientX - sx : 0;
      var v = dx / Math.max(1, Date.now() - st);
      var need = window.innerWidth * 0.18;
      if (Math.abs(dx) > need || Math.abs(v) > 0.55) {
        go(dx < 0 ? 1 : -1);
      }
    }
    /* v265 · 2026-12-09 사용자 요청 — '옆으로 밀어 탭 바꾸기'를 끈다.
       홈·3D 일조량 전체화면·모든 화면에서 손가락이 옆으로 미끄러져도 화면은 그대로다.
       (오늘의 신문 기사 좌우 넘김 #newsFlipStage, 표·차트 가로 스크롤은 이 코드와 무관)
       다시 쓰려면 이 스크립트보다 먼저 window.SG5_SLIDE_SWITCH = true 만 두면 된다. */
    if (window.SG5_SLIDE_SWITCH !== true) { window.a246SwipeGo = go; return; }

    D.addEventListener('touchstart', onStart, { passive: true, capture: true });
    D.addEventListener('touchmove', onMove, { passive: true, capture: true });
    D.addEventListener('touchend', onEnd, { passive: true, capture: true });
    D.addEventListener('touchcancel', function () { tracking = false; }, { passive: true, capture: true });

    /* 스와이프로 넘긴 직후의 유령 클릭(카드 열림)을 막는다 */
    D.addEventListener('click', function (e) {
      if (Date.now() - eatingClick < 380) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    window.a246SwipeGo = go;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ③ 가로 갤러리 카드 깊이감 — 중앙 scale(1) · 양옆 scale(.96)
        · v245 가 붙인 .a120-rail 만 대상 (알약·탭 줄은 제외)
     ═══════════════════════════════════════════════════════════════════ */
  function initRailDepth() {
    if (REDUCED) return;
    var seen = [];
    function bind(rail) {
      if (!rail || rail.__a246d) return;
      var kids = Array.prototype.slice.call(rail.children).filter(function (k) {
        return k.getBoundingClientRect().width > 54;
      });
      if (kids.length < 2) return;
      rail.__a246d = 1;
      rail.classList.add('a246-depth');
      var raf = 0;
      function paint() {
        raf = 0;
        var box = rail.getBoundingClientRect();
        var mid = box.left + box.width / 2;
        var half = box.width / 2;
        for (var i = 0; i < kids.length; i++) {
          var k = kids[i];
          if (!k.isConnected) continue;
          var r = k.getBoundingClientRect();
          if (r.right < box.left - 80 || r.left > box.right + 80) continue;
          var c = r.left + r.width / 2;
          var d = Math.min(1, Math.abs(c - mid) / Math.max(1, half));
          var sc = 1 - 0.04 * d;
          k.style.transform = 'scale(' + sc.toFixed(4) + ')';
          k.style.opacity = (1 - 0.12 * d).toFixed(3);
        }
      }
      function kick() { if (!raf) raf = requestAnimationFrame(paint); }
      rail.addEventListener('scroll', kick, { passive: true });
      rail.addEventListener('pointerdown', function () { rail.classList.add('is-dragging'); }, { passive: true });
      rail.addEventListener('pointerup', function () { rail.classList.remove('is-dragging'); }, { passive: true });
      rail.addEventListener('pointercancel', function () { rail.classList.remove('is-dragging'); }, { passive: true });
      seen.push(kick);
      setTimeout(kick, 120);
      setTimeout(kick, 800);
    }
    /* v245 가 붙인 레일(.a120-rail) + 앱의 다른 가로 레일까지 */
    var RAIL_SEL = '.a120-rail, .ap-rail, ol.dtl, #phCards, .v185-pick, #zcChips,' +
      ' [class*="rail"], [class*="cards"], [class*="strip"], [class*="carousel"]';
    function scan() {
      var scope = document.querySelector('.rv-pane.is-active') || document;
      var nodes = scope.querySelectorAll(RAIL_SEL);
      for (var i = 0; i < nodes.length && i < 40; i++) {
        var el = nodes[i];
        if (el.__a246d) continue;
        var cls = typeof el.className === 'string' ? el.className : '';
        if (/a120-chip|chip|pill|tabs|dots|nav/.test(cls)) continue;
        if (el.clientWidth < 90 || el.children.length < 2) continue;
        if (el.scrollWidth - el.clientWidth < 12) continue;
        var cs;
        try { cs = getComputedStyle(el); } catch (e) { continue; }
        if (!/auto|scroll/.test(cs.overflowX)) continue;
        bind(el);
      }
    }
    scan();
    [700, 1800, 3600, 7000].forEach(function (ms) { setTimeout(function () { safe('depth', scan); }, ms); });
    if ('MutationObserver' in window) {
      new MutationObserver(function () { setTimeout(function () { safe('depth', scan); }, 420); })
        .observe(document.body, { attributes: true, attributeFilter: ['data-rv-tab'] });
    }
    document.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      if (e.target.closest('.rv-tab, .rv-subtab, [data-tab], [data-go], [data-nav-action]')) setTimeout(function () { safe('depth', scan); }, 420);
    }, true);
    window.addEventListener('resize', function () { seen.forEach(function (k) { try { k(); } catch (e) {} }); }, { passive: true });
  }

  /* ═══════════════════════════════════════════════════════════════════
     ④ 플로팅 챕터 목차 알약
     ═══════════════════════════════════════════════════════════════════ */
  var CHAPTER = { list: [], pane: '', now: -1, el: null, raf: 0, cacheAt: 0 };

  function chapterCandidates() {
    var pane = document.querySelector('.rv-pane.is-active');
    if (!pane) return [];
    var st = window.pageYOffset || document.documentElement.scrollTop || 0;
    var out = [];
    var secs = pane.querySelectorAll('section.section');
    for (var i = 0; i < secs.length; i++) {
      var s = secs[i];
      if (!s.id) continue;
      if (s.getAttribute('data-a246-nochap')) continue;
      if (!s.getClientRects().length) continue;
      var r = s.getBoundingClientRect();
      if (r.height < 60) continue;
      var kick = s.querySelector('.section-kicker');
      var name = kick ? shortTitle(kick.textContent) : '';
      if (!name || name.length > 20) name = shortTitle(h2raw(s));
      if (!name) continue;
      out.push({ id: s.id, t: name.length > 18 ? name.slice(0, 17) + '…' : name, top: r.top + st });
    }
    return out;
  }

  function chapterMeasure() {
    CHAPTER.pane = curTab();
    CHAPTER.list = chapterCandidates();
    CHAPTER.cacheAt = Date.now();
  }

  function chapterPaint() {
    CHAPTER.raf = 0;
    var el = CHAPTER.el;
    if (!el) return;
    /* v273 — 전환 중에는 섹션 100여 개를 다시 재지 않는다 */
    if (window.SG5Smooth && SG5Smooth.pause(chapterPaint)) return;
    var tab = curTab();
    if (tab !== CHAPTER.pane || !CHAPTER.list.length || Date.now() - CHAPTER.cacheAt > 1200) chapterMeasure();
    var st = window.SG5Smooth ? SG5Smooth.y() : (window.pageYOffset || document.documentElement.scrollTop || 0);
    /* v276 — 헤더 높이·탭바 위치는 매 프레임 재지 않는다(120ms 캐시). */
    var nowT = Date.now();
    if (!chapterPaint.__hAt || nowT - chapterPaint.__hAt > 120) {
      chapterPaint.__hAt = nowT;
      var hEl = document.querySelector('.rv-header');
      chapterPaint.__hh = hEl ? hEl.offsetHeight : 52;
    }
    var hh = chapterPaint.__hh || 52;
    var cur = -1;
    for (var i = 0; i < CHAPTER.list.length; i++) {
      if (CHAPTER.list[i].top <= st + hh + 60) cur = i; else break;
    }
    var searchOpen = (function () {
      var f = $('phSearchForm');
      if (!f) return false;
      var sig = (f.getAttribute('style') || '') + '|' + f.className + '|' + (f.hidden ? 1 : 0);
      if (chapterPaint.__sSig !== sig) {
        chapterPaint.__sSig = sig;
        chapterPaint.__sOpen = getComputedStyle(f).display !== 'none';
      }
      return !!chapterPaint.__sOpen;
    })();
    var ae = document.activeElement;
    var typing = !!(ae && /INPUT|TEXTAREA|SELECT/.test(ae.tagName));
    var overlap = document.body.classList.contains('ap-sheet-open') || document.body.classList.contains('news-modal-open') ||
      !!document.querySelector('.sg5v-modal.is-open, .sg5v-modal.open, .rv-sheet:not([hidden]), .a246-sheet.is-open');
    var show = st > 300 && CHAPTER.list.length >= 3 && !searchOpen && !typing && !overlap;
    el.classList.toggle('on', show);
    if (!show) return;

    var tEl = $('a246PillT'), nEl = $('a246PillN'), barEl = $('a246PillBar');
    if (tEl) {
      var nm = cur >= 0 ? CHAPTER.list[cur].t : (CHAPTER.list[0] ? CHAPTER.list[0].t : (TABCAP[tab] || ''));
      if (tEl.textContent !== nm) tEl.textContent = nm;
    }
    if (nEl) {
      var count = String(Math.max(1, cur + 1)) + '/' + CHAPTER.list.length;
      if (nEl.textContent !== count) nEl.textContent = count;
    }
    if (barEl && CHAPTER.list.length > 1) {
      var first = CHAPTER.list[0].top, last = CHAPTER.list[CHAPTER.list.length - 1].top;
      var p = clamp((st + hh - first + 120) / Math.max(1, last - first + 240), 0, 1);
      barEl.style.width = (p * 100).toFixed(1) + '%';
    }
    /* 하단 탭바(유리 알약) 바로 위에 앉힌다 */
    var bar = document.querySelector('.rv-tabbar');
    var bh = bar ? Math.max(0, window.innerHeight - bar.getBoundingClientRect().top) : 64;
    var sys = $('v200Sys');
    var sysH = 0;
    if (sys) {
      /* v276 — 매 프레임 computed style 을 읽지 않고 서명이 바뀔 때만 */
      var ssig = (sys.getAttribute('style') || '') + '|' + sys.className + '|' + (sys.hidden ? 1 : 0);
      if (chapterPaint.__ySig !== ssig) {
        chapterPaint.__ySig = ssig;
        var scs = getComputedStyle(sys);
        chapterPaint.__sysH = (scs.display !== 'none' && parseFloat(scs.opacity || '1') > 0.05) ? sys.offsetHeight + 6 : 0;
      }
      sysH = chapterPaint.__sysH || 0;
    }
    var bottom = Math.round(bh + 10 + sysH);
    if (el.getAttribute('data-b') !== String(bottom)) {
      el.style.bottom = bottom + 'px';
      el.setAttribute('data-b', String(bottom));
    }
  }
  function chapterKick() { if (!CHAPTER.raf) CHAPTER.raf = requestAnimationFrame(function () { safe('chap', chapterPaint); }); }

  function openChapterSheet() {
    var sheet = $('a246Sheet');
    if (!sheet) return;
    var list = $('a246SheetList');
    if (!CHAPTER.list.length || CHAPTER.pane !== curTab()) chapterMeasure();
    var st = window.pageYOffset || 0;
    var cur = -1;
    for (var i = 0; i < CHAPTER.list.length; i++) if (CHAPTER.list[i].top <= st + 120) cur = i;
    var html = '';
    for (var k = 0; k < CHAPTER.list.length; k++) {
      html += '<button type="button" class="a246-ch' + (k === cur ? ' is-now' : '') + '" data-a246-go="' + esc(CHAPTER.list[k].id) + '">' +
        '<i>' + (k + 1) + '</i><span>' + esc(CHAPTER.list[k].t) + '</span>' +
        (k === cur ? '<em>지금</em>' : '') + '</button>';
    }
    if (list) list.innerHTML = html || '<p class="a246-note">이 화면에는 목차로 쓸 섹션이 없습니다.</p>';
    var ttl = $('a246SheetT');
    if (ttl) ttl.textContent = (TABCAP[curTab()] || '이 화면') + ' 목차 · ' + CHAPTER.list.length + '개';
    sheet.classList.add('is-open');
    sheet.removeAttribute('hidden');
    var pill = $('a246Pill');
    if (pill) pill.classList.remove('on');
  }
  function closeChapterSheet() {
    var sheet = $('a246Sheet');
    if (!sheet) return;
    sheet.classList.remove('is-open');
    setTimeout(function () { if (!sheet.classList.contains('is-open')) sheet.setAttribute('hidden', ''); }, 420);
    chapterKick();
  }

  function buildChapterPill() {
    if ($('a246Pill')) return;
    var pill = mk('button', 'a246-pill');
    pill.id = 'a246Pill';
    pill.type = 'button';
    pill.setAttribute('aria-label', '이 화면 목차 열기');
    pill.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M4 7h16M4 12h11M4 17h7"/></svg>' +
      '<span class="a246-pill-t" id="a246PillT">분담금</span>' +
      '<span class="a246-pill-n" id="a246PillN">1/1</span>' +
      '<span class="a246-pill-bar"><i id="a246PillBar"></i></span>';
    document.body.appendChild(pill);
    CHAPTER.el = pill;

    var sheet = mk('div', 'a246-sheet');
    sheet.id = 'a246Sheet';
    sheet.setAttribute('hidden', '');
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-labelledby', 'a246SheetT');
    sheet.innerHTML = '<div class="a246-sheet-bg" data-a246-close="1"></div>' +
      '<div class="a246-sheet-card"><span class="a246-grab" aria-hidden="true"></span>' +
      '<div class="a246-sheet-h"><b id="a246SheetT">이 화면 목차</b>' +
      '<button type="button" class="a246-sheet-x" data-a246-close="1" aria-label="닫기">✕</button></div>' +
      '<div class="a246-sheet-list" id="a246SheetList"></div></div>';
    document.body.appendChild(sheet);

    pill.addEventListener('click', function () { openChapterSheet(); });
    sheet.addEventListener('click', function (e) {
      var c = e.target.closest ? e.target.closest('[data-a246-close]') : null;
      if (c) { closeChapterSheet(); return; }
      var go = e.target.closest ? e.target.closest('[data-a246-go]') : null;
      if (go) {
        var id = go.getAttribute('data-a246-go');
        closeChapterSheet();
        setTimeout(function () {
          if (typeof window.sg5JumpTo === 'function') { try { window.sg5JumpTo(id, { flash: false }); return; } catch (err) {} }
          var el = $(id);
          if (el) { try { el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }); } catch (err2) { el.scrollIntoView(); } }
        }, 150);
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sheet.classList.contains('is-open')) closeChapterSheet();
    });
    window.addEventListener('scroll', chapterKick, { passive: true });
    window.addEventListener('resize', function () { chapterMeasure(); chapterKick(); }, { passive: true });
    if ('MutationObserver' in window) {
      new MutationObserver(function () { chapterMeasure(); chapterKick(); })
        .observe(document.body, { attributes: true, attributeFilter: ['data-rv-tab'] });
      new MutationObserver(function () { CHAPTER.cacheAt = 0; chapterKick(); })
        .observe(document.querySelector('.rv-panes') || document.body, { childList: true, subtree: true });
    }
    document.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('.rv-subtab, [data-tab], [data-go], [data-nav-action]')) {
        setTimeout(function () { chapterMeasure(); chapterKick(); }, 260);
      }
    }, true);
    setTimeout(function () { chapterMeasure(); chapterPaint(); }, 900);
    setTimeout(function () { chapterMeasure(); chapterPaint(); }, 2400);
  }

  /* ═══════════════════════════════════════════════════════════════════
     카드 머리 — 기존 ig2 카드와 같은 결
     ═══════════════════════════════════════════════════════════════════ */
  var ICO = {
    clock: '<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    scale: '<path d="M12 4v16M6 20h12M4 9h16M7 9l-3 6h6L7 9zm10 0l-3 6h6l-3-6z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    pin: '<path d="M12 21s6.5-5.6 6.5-10.5A6.5 6.5 0 005.5 10.5C5.5 15.4 12 21 12 21z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="10.3" r="2.4" stroke="currentColor" stroke-width="1.8"/>',
    layers: '<path d="M12 4l8 4.5-8 4.5-8-4.5L12 4z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M4 12.5L12 17l8-4.5M4 16.6L12 21l8-4.4" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
    cal: '<rect x="3.5" y="5.5" width="17" height="15" rx="3" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 10h17M8 3.5v4M16 3.5v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    doc: '<path d="M7 3.5h7l4 4v13H7z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M14 3.5v4h4M9.5 12h5M9.5 15.5h5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'
  };
  function headHtml(icon, eyebrow, title, dek) {
    return '<div class="a246-hd">' +
      '<span class="a246-hd-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none">' + (ICO[icon] || ICO.clock) + '</svg></span>' +
      '<div class="a246-hd-tx"><p class="a246-eyebrow">' + esc(eyebrow) + '</p>' +
      '<h3 class="a246-title">' + esc(title) + '</h3>' +
      (dek ? '<p class="a246-dek">' + dek + '</p>' : '') + '</div></div>';
  }
  function mkCard(cls) {
    var d = mk('div', 'a246 a246-card' + (cls ? ' ' + cls : ''));
    d.setAttribute('data-sg5-numskip', '1');
    return d;
  }
  function mkSection(id, group, kls) {
    var s = mk('section', 'section a246 ' + (kls || ''));
    s.id = id;
    s.setAttribute('data-group', group || 'status');
    s.id = id;
    return s;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑤ 공사비·사업 지연 인플레이션 시계 (#delay)
     ═══════════════════════════════════════════════════════════════════ */
  var DELAY = { years: 2, buildRate: 0.03 };

  function delayNumbers() {
    var annual = money(txt('v2AssumeVal'));
    if (!annual) annual = 7100000;
    var py = 34;                                   /* 84타입 공급 34평 */
    var baseCost = py * 7500000;                   /* 평당 750만 원 기준 */
    var n = DELAY.years;
    var grow = Math.pow(1 + DELAY.buildRate, n) - 1;
    var build = baseCost * grow;
    var finance = annual * n;
    return { annual: annual, baseCost: baseCost, n: n, grow: grow, build: build, finance: finance, total: build + finance };
  }

  function clockSvg() {
    var n = DELAY.years, maxY = 3;
    var cx = 80, cy = 70, R = 55;
    function pt(deg, r) {
      var rad = deg * Math.PI / 180;
      return [cx + Math.cos(rad) * r, cy - Math.sin(rad) * r];
    }
    var p0 = pt(180, R), p1 = pt(0, R);
    var arc = 'M' + p0[0].toFixed(1) + ',' + p0[1].toFixed(1) +
      ' A' + R + ',' + R + ' 0 0 1 ' + p1[0].toFixed(1) + ',' + p1[1].toFixed(1);
    var C = Math.PI * R;
    var fill = (n / maxY) * C;
    var ticks = '';
    for (var y = 0; y <= maxY; y++) {
      var a = 180 - (y / maxY) * 180;
      var i0 = pt(a, R - 9), i1 = pt(a, R + 1), lb = pt(a, R + 12);
      ticks += '<line class="tk" x1="' + i0[0].toFixed(1) + '" y1="' + i0[1].toFixed(1) + '" x2="' + i1[0].toFixed(1) + '" y2="' + i1[1].toFixed(1) + '"/>';
      var lx = lb[0], ly = lb[1] + 3;
      /* 양 끝 눈금은 호와 겹치지 않게 아래로 내려 둔다 */
      if (y === 0) { lx = cx - R; ly = cy + 16; }
      if (y === maxY) { lx = cx + R; ly = cy + 16; }
      ticks += '<text class="lb" x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="middle">' + y + '년</text>';
    }
    var nd = pt(180 - (n / maxY) * 180, R - 20);
    return '<svg class="a246-clock" viewBox="0 0 160 96" role="img" aria-label="사업 지연 ' + n + '년 눈금">' +
      '<path class="band" d="' + arc + '"/>' +
      '<path class="fill y' + n + '" d="' + arc + '" stroke-dasharray="' + fill.toFixed(1) + ' ' + (C + 60).toFixed(1) + '" stroke-dashoffset="0"/>' +
      ticks +
      '<line class="needle" x1="' + cx + '" y1="' + cy + '" x2="' + nd[0].toFixed(1) + '" y2="' + nd[1].toFixed(1) + '"/>' +
      '<circle class="hub" cx="' + cx + '" cy="' + cy + '" r="3.6"/>' +
      '<text class="top" x="' + cx + '" y="' + (cy + 27) + '" text-anchor="middle">' + (n === 0 ? '지연 없음' : '+' + n + '년') + '</text>' +
      '</svg>';
  }

  function buildDelayClock() {
    var sec = $('delay');
    if (!sec) return false;
    var host = sec.querySelector('.a246-card.a246-delay');
    if (!host) {
      host = mkCard('a246-delay');
      host.setAttribute('data-a246-nohero', '1');
      sec.appendChild(host);
    }
    host.innerHTML =
      headHtml('clock', '지연 인플레이션', '착공이 1년 늦어지면 얼마가 더 붙을까',
        '사업이 늦어지는 동안 <b>금융비용</b>과 <b>공사비</b>가 함께 오릅니다. 두 값을 연 단위로 쌓아 세대 부담을 계산합니다.') +
      '<div class="a246-chips" role="group" aria-label="지연 연수">' +
      [0, 1, 2, 3].map(function (y) {
        return '<button type="button" class="a246-chip" data-a246-delay="' + y + '" aria-pressed="' + (y === DELAY.years) + '">' +
          (y === 0 ? '지연 없음' : y + '년') + '</button>';
      }).join('') +
      '</div>' +
      '<div class="a246-clockbox"></div>' +
      '<div class="a246-big"><b id="a246DelayBig" class="up">—</b><span>세대당 추가 부담(추정)</span></div>' +
      '<div style="margin-top:8px">' +
      '<div class="a246-kv"><span>금융비용 (연 710만 원 × 연수)</span><b class="up numbers" id="a246DelayFin">—</b></div>' +
      '<div class="a246-kv"><span>공사비 상승 (총공사비 × 연 ' + (DELAY.buildRate * 100).toFixed(0) + '% 누적)</span><b class="up numbers" id="a246DelayBuild">—</b></div>' +
      '<div class="a246-kv"><span>조합 전체 (3,802세대)</span><b class="up numbers" id="a246DelayAll">—</b></div>' +
      '</div>' +
      '<div class="a246-chips" role="group" aria-label="공사비 상승률 가정">' +
      [0, 3, 6].map(function (r) {
        return '<button type="button" class="a246-chip" data-a246-rate="' + r + '" aria-pressed="' + (Math.round(DELAY.buildRate * 100) === r) + '">공사비 +' + r + '%/년</button>';
      }).join('') +
      '</div>' +
      '<p class="a246-note">산식 — <b>금융비용</b>은 이 페이지 지연 계산과 같은 <b>세대당 연 710만 원</b> 가정, ' +
      '<b>공사비 상승</b>은 84타입 총공사비(34평 × 평당 750만 원 ≈ 25억 5,000만 원)에 연 상승률을 복리로 적용했습니다. ' +
      '지연 연수·상승률은 <b>가정치</b>이며 확정 분담금은 관리처분계획(안)과 개별 통지서로 정해집니다.</p>';

    var box = host.querySelector('.a246-clockbox');
    function paintClock() {
      if (box) box.innerHTML = clockSvg();
      var d = delayNumbers();
      var big = $('a246DelayBig');
      if (big) {
        big.textContent = d.n === 0 ? '0원' : '+' + won(d.total);
        big.classList.toggle('up', d.n > 0);
      }
      var fe = $('a246DelayFin'); if (fe) fe.textContent = d.n === 0 ? '0원' : '+' + won(d.finance);
      var be = $('a246DelayBuild'); if (be) be.textContent = d.grow === 0 ? '0원' : '+' + won(d.build);
      var ae = $('a246DelayAll'); if (ae) ae.textContent = d.n === 0 ? '0원' : '약 ' + won(d.total * 3802);
      $$('[data-a246-delay]', host).forEach(function (b) {
        b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-a246-delay')) === DELAY.years));
      });
      $$('[data-a246-rate]', host).forEach(function (b) {
        b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-a246-rate')) === Math.round(DELAY.buildRate * 100)));
      });
    }
    host.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target : null;
      if (!t) return;
      var dy = t.closest('[data-a246-delay]');
      if (dy) { DELAY.years = Number(dy.getAttribute('data-a246-delay')); paintClock(); return; }
      var rt = t.closest('[data-a246-rate]');
      if (rt) { DELAY.buildRate = Number(rt.getAttribute('data-a246-rate')) / 100; paintClock(); }
    });
    paintClock();
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑥ 보유 vs 전세 vs 신축 수익률 — 3단 스펙 바
     ═══════════════════════════════════════════════════════════════════ */
  var STRAT = { growth: 0.04, years: 3 };
  var STRAT_DEF = { sgp: 627780000, comp: 949000000, right: 200000000 };

  function stratData() {
    var sgp = money(txt('smKpiSg5Price')) || STRAT_DEF.sgp;
    var comp = money(txt('smKpiCompPrice')) || STRAT_DEF.comp;
    var right = 0;
    try {
      var my = JSON.parse(localStorage.getItem('sg5_my_home_v1') || 'null');
      if (my && typeof my.right === 'number' && my.right > 0) right = my.right;
    } catch (e) {}
    if (!right) right = STRAT_DEF.right;
    right = Math.min(right, sgp - 10000000);

    var g = STRAT.growth, Y = STRAT.years;
    var mul = Math.pow(1 + g, Y);
    var value = comp * mul;
    var TAX = 0.011;                       /* 취득·등기 부대비용 가정 1.1% */
    var LOAN = 0.045;                      /* 주담대 금리 가정 4.5% */

    /* A 조합원 보유 */
    var aEq = Math.max(1, sgp - right);
    var aProfit = value - sgp;

    /* B 전세 레버리지 (갭) */
    var bJeon = comp * 0.55;               /* 전세가율 55% 가정 */
    var bCost = comp * TAX;
    var bEq = Math.max(1, comp - bJeon + bCost);
    var bProfit = value - bJeon - bEq;

    /* C 인근 신축 매수 (자기자본 30%) */
    var cOwn = comp * 0.30;
    var cCost = comp * TAX;
    var cLoan = comp - cOwn;
    var cInt = cLoan * LOAN * Y;
    var cEq = cOwn + cCost;
    var cProfit = value - cLoan - cEq - cInt;

    function rate(p, e) { return Math.pow(1 + p / e, 1 / Y) - 1; }

    return [
      { key: 'A', name: '조합원 보유', sub: '입주권 유지', eq: aEq, lev: sgp / aEq, profit: aProfit, rate: rate(aProfit, aEq), note: '분양가 ' + eok(sgp) },
      { key: 'B', name: '전세 레버리지', sub: '갭 투자', eq: bEq, lev: comp / bEq, profit: bProfit, rate: rate(bProfit, bEq), note: '전세 ' + eok(bJeon) },
      { key: 'C', name: '인근 신축 매수', sub: '자기자본 30%', eq: cEq, lev: comp / cEq, profit: cProfit, rate: rate(cProfit, cEq), note: '대출 ' + eok(cLoan) }
    ];
  }

  function buildStrategy() {
    var anchor = $('safetyMargin');
    if (!anchor) return false;
    var sec = $('a246Strategy');
    if (!sec) {
      sec = mkSection('a246Strategy', 'status');
      sec.innerHTML = '<span class="section-kicker"><svg class="ic" aria-hidden="true" focusable="false"><use href="#i-trend"></use></svg>보유 · 전세 · 신축</span>' +
        '<h2>같은 돈이라면, 어디에 두는 게 유리할까요?</h2>' +
        '<p class="section-desc">내가 넣는 <b>자기자본</b>을 같게 맞추고 세 가지 길을 나란히 놓았습니다. 3년 뒤 순이익과 연 수익률을 추정치로 비교합니다.</p>';
      var card = mkCard('a246-strat');
      card.innerHTML =
        headHtml('scale', '3가지 길 비교', '투입 자금 · 레버리지 · 예상 수익률',
          '84타입 기준입니다. 분양가는 앞의 안전마진 계산과 같은 값, 인근 시세는 래미안포레스티지 84㎡ 1년 평균을 씁니다.') +
        '<div class="a246-chips" role="group" aria-label="시세 상승률 가정">' +
        [[0.03, '보수 3%'], [0.04, '기본 4%'], [0.06, '낙관 6%']].map(function (p) {
          return '<button type="button" class="a246-chip" data-a246-grow="' + p[0] + '" aria-pressed="' + (p[0] === STRAT.growth) + '">' + p[1] + '/년</button>';
        }).join('') + '</div>' +
        '<div class="a246-spec" id="a246Spec"></div>' +
        '<p class="a246-note">가정 — <b>3년</b> 보유 · 시세 상승률 <b><span id="a246GrowTxt">4</span>%/년</b> · 인근 전세가율 55% · 주담대 4.5% · 취득 부대비용 1.1%. ' +
        'A는 권리가액 <b><span id="a246RightTxt">2억</span></b>을 이미 가진 것으로 봅니다(내 카드에 저장한 권리가액이 있으면 그 값). ' +
        '세금·중도금 이자·보유 비용은 빼고 계산한 <b>비교용 추정</b>입니다.</p>';
      sec.appendChild(card);
      insertAfter(anchor, sec);
    }
    var spec = sec.querySelector('#a246Spec');

    function paint() {
      var rows = stratData();
      var maxRate = Math.max.apply(null, rows.map(function (r) { return Math.abs(r.rate); }).concat([0.01]));
      var maxProfit = Math.max.apply(null, rows.map(function (r) { return Math.abs(r.profit); }).concat([1]));
      var best = rows.slice().sort(function (x, y) { return y.rate - x.rate; })[0];
      var html = '<div class="r"> </div>' + rows.map(function (r) {
        return '<div class="h' + (r === best ? ' is-on' : '') + '"><em>' + r.key + '</em>' + esc(r.name) + '</div>';
      }).join('');
      html += '<div class="r">투입 자금</div>' + rows.map(function (r) {
        return '<div class="v em">' + eokShort(r.eq) + '</div>';
      }).join('');
      html += '<div class="r">레버리지</div>' + rows.map(function (r) {
        return '<div class="v">' + r.lev.toFixed(2) + '배</div>';
      }).join('');
      html += '<div class="r">3년 순이익</div>' + rows.map(function (r) {
        var w = Math.round(Math.abs(r.profit) / maxProfit * 100);
        return '<div class="v ' + (r.profit > 0 ? 'win' : 'lose') + '">' + eokShort(r.profit) +
          '<span class="a246-spec-bar"><i class="' + (r.profit > 0 ? 'g' : 'a') + '" style="width:' + w + '%"></i></span></div>';
      }).join('');
      html += '<div class="r">연 수익률</div>' + rows.map(function (r) {
        var w = Math.round(Math.abs(r.rate) / maxRate * 100);
        return '<div class="v ' + (r.rate > 0 ? 'win' : 'lose') + '" style="font-size:.74rem">' +
          (r.rate > 0 ? '+' : '') + (r.rate * 100).toFixed(1) + '%' +
          '<span class="a246-spec-bar"><i class="' + (r.rate > 0 ? 'g' : 'a') + '" style="width:' + w + '%"></i></span></div>';
      }).join('');
      spec.innerHTML = html;
      var gt = sec.querySelector('#a246GrowTxt');
      if (gt) gt.textContent = String(Math.round(STRAT.growth * 100));
      var rt = sec.querySelector('#a246RightTxt');
      if (rt) {
        var sgp = money(txt('smKpiSg5Price')) || STRAT_DEF.sgp;
        var rightVal = STRAT_DEF.right;
        try {
          var my = JSON.parse(localStorage.getItem('sg5_my_home_v1') || 'null');
          if (my && my.right > 0) rightVal = my.right;
        } catch (e) {}
        rt.textContent = eok(Math.min(rightVal, sgp - 10000000));
      }
      $$('[data-a246-grow]', sec).forEach(function (b) {
        b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-a246-grow')) === STRAT.growth));
      });
    }
    sec.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-a246-grow]') : null;
      if (!b) return;
      STRAT.growth = Number(b.getAttribute('data-a246-grow'));
      paint();
    });
    paint();
    whenSeen(sec, paint);
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑦ 학군·생활권 도보 노선도 타임라인 (#walkCommute)
     ═══════════════════════════════════════════════════════════════════ */
  var WALK_FALLBACK = [
    { n: '서명초등학교', m: '100m', t: '2분', s: '경계 바로 옆 · 평지', g: 'flat' },
    { n: '4호선 서동역', m: '400m', t: '7분', s: '평지', g: 'flat' },
    { n: '4호선 금사역', m: '1.2km', t: '18분', s: '완만', g: 'down' },
    { n: '1호선 온천장역', m: '1.1km', t: '17분', s: '내리막', g: 'down' },
    { n: '1호선 부산대역', m: '1.9km', t: '29분', s: '내리막', g: 'down' }
  ];

  var WALK_ORDER = ['서명초', '동현중', '서동역', '금사역', '온천장역', '부산대역', '명륜역'];

  function cleanName(el) {
    var out = '';
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === 3) out += n.nodeValue;
    }
    out = out.replace(/\s+/g, ' ').trim();
    return out || String(el.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function walkTiles() {
    var out = [];
    var tiles = $$('#walkCommute .wk-tile');
    for (var i = 0; i < tiles.length; i++) {
      var kEl = tiles[i].querySelector('.wk-tile-k');
      var bEl = tiles[i].querySelector('b');
      var sEl = tiles[i].querySelector('.wk-tile-s');
      if (!kEl) continue;
      var k = String(kEl.textContent || '').replace(/\s+/g, ' ').trim();
      var dist = (sEl ? String(sEl.textContent || '') : '').replace(/\s+/g, ' ').trim();
      var dm = dist.match(/^([\d.]+\s*k?m)/i);
      out.push({ k: k, t: bEl ? String(bEl.textContent || '').trim() : '', d: dm ? dm[1].replace(/\s+/g, '') : '' });
    }
    return out;
  }

  function walkRows() {
    var sec = $('walkCommute');
    if (!sec) return WALK_FALLBACK;
    var tiles = walkTiles();
    var rows = $$('.wk-row', sec);
    var out = [];
    for (var i = 0; i < rows.length; i++) {
      var nmEl = rows[i].querySelector('.wk-nm');
      var tmEl = rows[i].querySelector('.wk-time');
      var subEl = rows[i].querySelector('.wk-sub');
      if (!nmEl || !tmEl) continue;
      var nm = cleanName(nmEl);
      var timeText = String(tmEl.textContent || '').replace(/\s+/g, ' ').trim();
      var mm = timeText.match(/(\d+)\s*분/);
      if (!nm || !mm) continue;
      var smallEl = tmEl.querySelector('small');
      var gradeTxt = smallEl ? String(smallEl.textContent || '').trim() : '';
      var sub = subEl ? String(subEl.textContent || '').replace(/\s+/g, ' ').trim() : '';
      var full = timeText + ' ' + sub;
      var grade = 'flat';
      if (/내리막|완만/.test(full)) grade = 'down';
      else if (/오르막|고갯길/.test(full)) grade = 'up';
      /* 거리 — 요약 타일이 있으면 그 값을, 없으면 '1.2km' 처럼 문장 끝에 붙은 값만 */
      var dist = '';
      for (var t = 0; t < tiles.length; t++) {
        if (tiles[t].k && (nm.indexOf(tiles[t].k.replace(/^[0-9]호선\s*/, '')) >= 0 || tiles[t].k.indexOf(nm) >= 0)) { dist = tiles[t].d; break; }
      }
      if (!dist) {
        var dm = sub.match(/([\d.]+\s*k?m)(?=\s*[,·)~]|\s*$)/i);
        if (dm) dist = dm[1].replace(/\s+/g, '');
      }
      var dup = false;
      for (var k2 = 0; k2 < out.length; k2++) if (out[k2].n === nm) { dup = true; break; }
      if (dup) continue;
      out.push({
        n: nm,
        m: dist,
        t: mm[1] + '분',
        s: (dist ? dist + ' · ' : '') + (gradeTxt || '평지'),
        g: grade,
        gt: gradeTxt || (grade === 'down' ? '내리막' : grade === 'up' ? '오르막' : '평지'),
        idx: (function () { for (var j = 0; j < WALK_ORDER.length; j++) if (nm.indexOf(WALK_ORDER[j]) >= 0) return j; return 99; })(),
        min: Number(mm[1]) || 99
      });
    }
    if (!out.length) return WALK_FALLBACK;
    out.sort(function (a, b) {
      if (a.min !== b.min) return a.min - b.min;
      return a.idx - b.idx;
    });
    /* 대표 지점만 — 학교·역이 뒤섞여 늘어놓지 않는다 */
    var picked = out.filter(function (r) { return r.idx < 99; });
    if (picked.length < 3) picked = out;
    return picked.slice(0, 7);
  }

  function buildWalkLine() {
    var sec = $('walkCommute');
    if (!sec) return false;
    var card = sec.querySelector('.a246-card.a246-walkline');
    if (!card) {
      card = mkCard('a246-walkline');
      card.setAttribute('data-a246-nohero', '1');
      sec.appendChild(card);
    }
    function paint() {
      var rows = walkRows();
      card.innerHTML = headHtml('pin', '도보 노선도', '서명초에서 부산대까지, 한 줄로',
        '구역 경계에서 출발한 최단 도보 시간입니다. 위에서 내려갈수록 멀어지고, 색은 경사를 뜻합니다.') +
        '<ol class="a246-line">' + rows.map(function (r) {
          return '<li class="a246-stop g-' + r.g + '">' +
            '<span class="a246-stop-b"><b>' + esc(r.n) + '</b><small>' + esc(r.s) + '</small></span>' +
            '<span class="a246-stop-t"><b>' + esc(r.t) + '</b><small>' + esc(r.gt || '') + '</small></span>' +
            '</li>';
        }).join('') + '</ol>' +
        '<p class="a246-note">가장 가까운 <b>구역 경계</b> 기준입니다. 구역 중앙(557-16 부근)에서 출발하면 서동역 1.2km·18분, 서명초 0.3km·8분입니다. ' +
        '오는 길은 대부분 오르막입니다.</p>';
    }
    paint();
    whenSeen(sec, paint);
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑧ 내 분담금 시나리오 3슬롯 저장·비교 (#calc 뒤)
     ═══════════════════════════════════════════════════════════════════ */
  var SCEN_KEY = 'sg5_scen_v246';

  function scenRead() {
    var a = lsGet(SCEN_KEY, []);
    if (!Array.isArray(a)) return [];
    return a.filter(function (o) { return o && typeof o.total === 'number'; }).slice(0, 3);
  }
  function scenSave(list) { lsSet(SCEN_KEY, list.slice(0, 3)); }

  function currentScenario() {
    var total = money(txt('simTotal'));
    if (!total) return null;
    return {
      total: total,
      base: money(txt('simBase')),
      cost: money(txt('simCost')),
      delay: money(txt('simDelay')),
      costLabel: txt('costLabel') || '',
      delayLabel: txt('delayLabel') || '',
      basis: txt('basisLabel') || '',
      name: '',
      at: Date.now()
    };
  }

  function buildScenarios() {
    var anchor = $('calc');
    if (!anchor) return false;
    var sec = $('a246Scenarios');
    if (!sec) {
      sec = mkSection('a246Scenarios', 'calc');
      sec.innerHTML = '<span class="section-kicker"><svg class="ic" aria-hidden="true" focusable="false"><use href="#i-calc"></use></svg>시나리오 3칸</span>' +
        '<h2>조건 세 가지를 담아 두고 나란히 보세요</h2>' +
        '<p class="section-desc">위 계산기에서 조건을 바꾼 뒤 <b>이 칸에 담기</b>를 누르면 최대 3개까지 저장됩니다. 저장한 값은 이 기기에만 남습니다.</p>';
      var card = mkCard('a246-scen');
      card.innerHTML =
        headHtml('layers', '내 분담금 비교', '지금 계산한 값을 한 칸에 담기',
          '평당 공사비 · 지연 연수 · 면적 기준을 바꿔 가며 세 번까지 담아 비교할 수 있습니다.') +
        '<div class="a246-cur" id="a246Cur"></div>' +
        '<div style="margin-top:10px"><button type="button" class="a246-btn" id="a246ScenAdd">현재 값을 칸에 담기</button>' +
        '<button type="button" class="a246-btn ghost" id="a246ScenClear" style="margin-left:6px">전체 지우기</button></div>' +
        '<div class="a246-slots" id="a246Slots"></div>' +
        '<div class="a246-bars" id="a246Bars"></div>' +
        '<p class="a246-note">기본 분담금 · 공사비 증감 · 지연 이자 부담을 그대로 담습니다. 확정 금액은 관리처분계획(안)과 개별 통지서를 따릅니다.</p>';
      sec.appendChild(card);
      insertAfter(anchor, sec);
    }
    var slotsEl = sec.querySelector('#a246Slots');
    var barsEl = sec.querySelector('#a246Bars');
    var curEl = sec.querySelector('#a246Cur');

    var lastSig = '';
    function paint() {
      var list = scenRead();
      var cur = currentScenario();
      var sig = JSON.stringify([list, cur && cur.total, cur && cur.costLabel, cur && cur.delayLabel, cur && cur.basis]);
      if (sig === lastSig) return;
      lastSig = sig;
      curEl.innerHTML = cur
        ? '<span class="a246-cur-chip">지금 계산 <b style="margin-left:2px;color:var(--a246-ink)">' + eok(cur.total) + '</b></span>' +
          '<span class="a246-cur-chip">' + esc(cur.costLabel || '공사비') + '</span>' +
          '<span class="a246-cur-chip">' + esc(cur.delayLabel || '지연 없음') + '</span>' +
          '<span class="a246-cur-chip">' + esc(cur.basis || '') + '</span>'
        : '<span class="a246-cur-chip">계산기를 먼저 한 번 열어 주세요</span>';
      var add = sec.querySelector('#a246ScenAdd');
      if (add) add.disabled = !cur || list.length >= 3;
      var clr = sec.querySelector('#a246ScenClear');
      if (clr) clr.disabled = list.length === 0;

      var html = '';
      for (var i = 0; i < 3; i++) {
        var s = list[i];
        html += '<div class="a246-slot' + (s ? ' has' : '') + '" data-i="' + i + '">' +
          '<span class="a246-slot-k">' + (i + 1) + '번 칸</span>' +
          (s ? '<span class="a246-slot-v">' + eok(s.total) + '</span>' +
            '<span class="a246-slot-d">' + esc((s.costLabel || '').replace(/\s*\/\s*평/, '') + ' · ' + (s.delayLabel || '')) + '</span>' +
            '<button type="button" class="a246-slot-x" data-a246-del="' + i + '">빼기</button>'
            : '<span class="a246-slot-v" style="color:var(--a246-sub);font-weight:800">비어 있음</span><span class="a246-slot-d">담기 버튼으로 저장</span>') +
          '</div>';
      }
      slotsEl.innerHTML = html;

      var max = Math.max.apply(null, list.map(function (s) { return s.total; }).concat([1]));
      var min = Math.min.apply(null, list.map(function (s) { return s.total; }).concat([max]));
      barsEl.innerHTML = list.length ? list.map(function (s, i2) {
        var w = Math.round(s.total / max * 100);
        var diff = s.total - min;
        return '<div class="a246-bar-row"><b>' + (i2 + 1) + '번 칸</b><i><em style="width:' + w + '%"></em></i>' +
          '<span>' + (diff === 0 ? '최소' : '+' + eok(diff)) + '</span></div>';
      }).join('') + (list.length > 1 ? '<p class="a246-note">가운데 색이 길수록 분담금이 큽니다. 가장 낮은 칸과의 차이를 오른쪽에 적었습니다.</p>' : '')
        : '';
    }

    sec.addEventListener('click', function (e) {
      var t = e.target;
      if (!t.closest) return;
      if (t.closest('#a246ScenAdd')) {
        var cur = currentScenario();
        if (!cur) { toast('계산기 결과를 먼저 확인해 주세요.'); return; }
        var list = scenRead();
        if (list.length >= 3) { toast('3칸이 모두 찼습니다. 하나를 빼고 담아 주세요.'); return; }
        cur.name = (list.length + 1) + '안';
        list.push(cur);
        scenSave(list);
        paint();
        toast('시나리오를 담았습니다.');
        return;
      }
      if (t.closest('#a246ScenClear')) {
        scenSave([]);
        paint();
        toast('저장한 칸을 비웠습니다.');
        return;
      }
      var del = t.closest('[data-a246-del]');
      if (del) {
        var idx = Number(del.getAttribute('data-a246-del'));
        var l2 = scenRead();
        l2.splice(idx, 1);
        scenSave(l2);
        paint();
      }
    });
    paint();
    whenSeen(sec, paint);
    setInterval(function () { if (sec.getClientRects().length && document.visibilityState === 'visible') paint(); }, 4000);
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑨ 주요 일정 .ics 원클릭 저장·공유 (#scheduleCal)
     ═══════════════════════════════════════════════════════════════════ */
  function icsEsc(s) {
    return String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  }
  function icsFold(line) {
    var out = '', l = String(line);
    while (l.length > 72) { out += l.slice(0, 72) + '\r\n '; l = l.slice(72); }
    return out + l;
  }
  function icsStamp() {
    var d = new Date();
    return d.getUTCFullYear() + pad2(d.getUTCMonth() + 1) + pad2(d.getUTCDate()) + 'T' +
      pad2(d.getUTCHours()) + pad2(d.getUTCMinutes()) + pad2(d.getUTCSeconds()) + 'Z';
  }
  function nextYmd(s) {
    var y = +s.slice(0, 4), m = +s.slice(5, 7), dd = +s.slice(8, 10);
    var nx = new Date(Date.UTC(y, m - 1, dd + 1));
    return '' + nx.getUTCFullYear() + pad2(nx.getUTCMonth() + 1) + pad2(nx.getUTCDate());
  }
  function myDdayIcs() {
    var arr = lsGet('sg5_dday_v1', []);
    if (!Array.isArray(arr)) return '';
    var stamp = icsStamp(), out = [];
    arr.forEach(function (o, i) {
      if (!o || !/^\d{4}-\d{2}-\d{2}$/.test(String(o.date))) return;
      var st = String(o.date).replace(/-/g, '');
      out.push(['BEGIN:VEVENT',
        'UID:sg5dday246-' + st + '-' + i + '@seogeumsa5-guide',
        'DTSTAMP:' + stamp,
        'DTSTART;VALUE=DATE:' + st,
        'DTEND;VALUE=DATE:' + nextYmd(String(o.date)),
        'SUMMARY:' + icsEsc('[내 서류] ' + (o.label || '제출 마감')),
        'DESCRIPTION:' + icsEsc('서금사5구역 조합원 서류 준비 마감입니다. 날짜는 조합 공고·통지서로 다시 확인하세요.'),
        'CATEGORIES:' + icsEsc('서금사5구역 내 서류'),
        'TRANSP:OPAQUE',
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc((o.label || '서류') + ' 하루 전'), 'TRIGGER:-P1D', 'END:VALARM',
        'END:VEVENT'].map(icsFold).join('\r\n'));
    });
    return out.join('\r\n');
  }
  function combinedIcs() {
    var events = '';
    try {
      if (window.sg5Calendar && typeof window.sg5Calendar.allIcs === 'function') {
        var all = window.sg5Calendar.allIcs() || '';
        var i = all.indexOf('BEGIN:VEVENT'), j = all.lastIndexOf('END:VEVENT');
        if (i >= 0 && j > i) events = all.slice(i, j + 'END:VEVENT'.length);
      }
    } catch (e) {}
    var mine = myDdayIcs();
    var head = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//seogeumsa5-guide//v246 주요 일정//KO',
      'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'X-WR-CALNAME:' + icsEsc('서금사5 주요 일정'),
      'X-WR-TIMEZONE:Asia/Seoul'].map(icsFold).join('\r\n');
    var body = [events, mine].filter(Boolean).join('\r\n');
    return head + '\r\n' + body + '\r\nEND:VCALENDAR\r\n';
  }
  function downloadIcs(name, text) {
    try {
      var blob = new Blob(['\ufeff' + text], { type: 'text/calendar;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = name; a.style.display = 'none';
      document.body.appendChild(a); a.click();
      setTimeout(function () {
        try { document.body.removeChild(a); } catch (e) {}
        URL.revokeObjectURL(url);
      }, 1500);
      return true;
    } catch (e) { return false; }
  }
  function buildIcsOneTap() {
    var sec = $('scheduleCal');
    if (!sec) return false;
    var card = sec.querySelector('.a246-card.a246-cal');
    if (!card) {
      card = mkCard('a246-cal');
      card.setAttribute('data-a246-nohero', '1');
      card.innerHTML =
        headHtml('cal', '캘린더로 한 번에', '다가오는 일정, 폰 캘린더에 담으세요',
          '공문·공고로 확인된 일정과 <b>내 서류 D-Day</b>를 한 파일로 묶습니다. 삼성·애플·구글 캘린더 모두 열립니다.') +
        '<div class="a246-cal-next"><b id="a246CalNext">—</b><em id="a246CalSub"></em></div>' +
        '<div class="a246-cal">' +
        '<button type="button" class="a246-btn" id="a246CalSave">📅 캘린더에 담기</button>' +
        '<button type="button" class="a246-btn ghost" id="a246CalShare">공유</button>' +
        '</div>' +
        '<p class="a246-note" id="a246CalNote">일정이 바뀌면 다시 담아 주세요. 이미 담은 일정은 중복으로 들어가지 않습니다(같은 UID).</p>';
      var tools = sec.querySelector('.sc-tools');
      if (tools) insertAfter(tools, card);
      else sec.appendChild(card);
    }
    var name = '서금사5-주요일정-' + (function () { var d = new Date(); return d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()); })() + '.ics';

    function refresh() {
      var next = null;
      try {
        var ev = (window.sg5Calendar && window.sg5Calendar.events) || [];
        var today = new Date(); today.setHours(0, 0, 0, 0);
        ev.forEach(function (x) {
          if (!x || !x.y || !x.p || x.p === 'half') return;
          var d = new Date(x.y, x.m - 1, x.d || 1);
          if (d < today) return;
          if (!next || d < next.d) next = { d: d, t: x.title, m: x.m, dd: x.d };
        });
      } catch (e) {}
      var dd = next ? Math.round((next.d - new Date(new Date().setHours(0, 0, 0, 0))) / 86400000) : null;
      var b = card.querySelector('#a246CalNext'), s = card.querySelector('#a246CalSub');
      if (b) b.textContent = next ? (dd === 0 ? 'D-DAY' : 'D-' + dd) : '—';
      if (s) s.textContent = next ? (next.d.getFullYear() + '. ' + pad2(next.m) + (next.dd ? '. ' + pad2(next.dd) : '') + ' · ' + next.t) : '예정된 일정을 불러오지 못했습니다';
      var mine = lsGet('sg5_dday_v1', []);
      var note = card.querySelector('#a246CalNote');
      if (note) note.innerHTML = '내 서류 D-Day <b>' + (Array.isArray(mine) ? mine.length : 0) + '건</b>도 함께 담깁니다. ' +
        '일정이 바뀌면 다시 담아 주세요. 이미 담은 일정은 같은 UID라 중복으로 들어가지 않습니다.';
    }
    card.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target : null;
      if (!t) return;
      if (t.closest('#a246CalSave')) {
        var text = combinedIcs();
        if (!/BEGIN:VEVENT/.test(text)) { toast('담을 일정이 없습니다.'); return; }
        if (downloadIcs(name, text)) toast('캘린더 파일을 저장했습니다. 열어서 추가하세요.');
        else toast('파일을 저장하지 못했습니다. 브라우저를 바꿔 보세요.');
        return;
      }
      if (t.closest('#a246CalShare')) {
        var txt2 = combinedIcs();
        var f = null;
        try { f = new File([txt2], name, { type: 'text/calendar' }); } catch (err) { f = null; }
        if (f && navigator.canShare && navigator.canShare({ files: [f] }) && navigator.share) {
          navigator.share({ files: [f], title: '서금사5 주요 일정', text: '서금사5구역 주요 일정 캘린더입니다.' })['catch'](function () {});
        } else if (downloadIcs(name, txt2)) {
          toast('공유를 지원하지 않아 파일로 저장했습니다.');
        }
      }
    });
    refresh();
    whenSeen(card, refresh);
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑩ 조합원 필수 서류 체크리스트 링 (#vault 뒤)
     ═══════════════════════════════════════════════════════════════════ */
  var DOC_KEY = 'sg5_docs_v246';
  var DOC_STAGES = [
    { k: '분양신청', d: '분양신청 · 권리신고', items: ['분양신청서', '신분증', '인감도장', '인감증명서', '주민등록등본', '등기사항전부증명서'] },
    { k: '이주', d: '이주비 · 명도', items: ['이주비 대출 신청서', '신분증', '등기사항전부증명서', '임대차계약서(세입자)', '전입세대확인서', '통장 사본'] },
    { k: '잔금·대출', d: '잔금 · 입주', items: ['분양계약서', '중도금 납입확인서', '소득 증빙(원천징수영수증)', '잔금 납입확인서', '등기필증', '주민등록등본'] }
  ];
  function docState() {
    var a = lsGet(DOC_KEY, []);
    if (!Array.isArray(a)) return [];
    return a;
  }
  function buildDocRing() {
    var anchor = $('vault');
    var sec = $('a246Docs');
    if (!sec) {
      sec = mkSection('a246Docs', 'info');
      sec.innerHTML = '<span class="section-kicker"><svg class="ic" aria-hidden="true" focusable="false"><use href="#i-doc"></use></svg>필수 서류 체크</span>' +
        '<h2>분양신청부터 잔금까지, 서류 준비율</h2>' +
        '<p class="section-desc">단계별로 챙길 서류를 체크하면 준비율이 링으로 채워집니다. 체크 상태는 이 기기에만 저장됩니다.</p>';
      var card = mkCard('a246-docs');
      card.innerHTML =
        headHtml('doc', '서류 준비율', '무엇이 남았는지 한눈에',
          '체크한 서류는 접힌 채로 남습니다. 실제 요구 서류는 조합 공고·통지서로 다시 확인하세요.') +
        '<div class="a246-ringwrap"><div class="a246-ring" id="a246Ring">' +
        '<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="trk" cx="50" cy="50" r="42"/>' +
        '<circle class="fil" id="a246RingFil" cx="50" cy="50" r="42" stroke-dasharray="0 264"/></svg>' +
        '<em id="a246RingPct">0<small>준비율</small></em></div>' +
        '<div class="a246-ringside"><b id="a246RingMsg">아직 비어 있습니다</b>' +
        '<span id="a246RingSub">아래에서 서류를 하나씩 체크해 보세요.</span></div></div>' +
        '<div id="a246DocList"></div>' +
        '<p class="a246-note">일반적인 재개발 절차를 기준으로 정리한 목록입니다. 조합·시공사·은행마다 요구 서류가 다를 수 있어 <b>공고문과 개별 안내</b>를 우선하세요.</p>';
      sec.appendChild(card);
      if (anchor) insertAfter(anchor, sec);
      else {
        var pane = $('pane-docs');
        if (pane) pane.appendChild(sec);
      }
    }
    var listEl = sec.querySelector('#a246DocList');

    var built = false;
    function renderList() {
      var st = docState();
      var html = '';
      DOC_STAGES.forEach(function (stage, si) {
        html += '<div class="a246-stage"><div class="a246-stage-h"><b>' + esc(stage.k) + '</b>' +
          '<span id="a246StageN' + si + '">0/' + stage.items.length + '</span></div>';
        stage.items.forEach(function (it, ii) {
          var key = si + ':' + ii;
          var on = st.indexOf(key) >= 0;
          html += '<button type="button" class="a246-doc" role="checkbox" aria-checked="' + on + '" data-a246-doc="' + key + '">' +
            '<span class="bx" aria-hidden="true">✓</span><span>' + esc(it) + '</span></button>';
        });
        html += '</div>';
      });
      listEl.innerHTML = html;
      built = true;
    }

    function paintStats() {
      var st = docState();
      var done = 0, total = 0;
      DOC_STAGES.forEach(function (stage, si) {
        var n = 0;
        stage.items.forEach(function (it, ii) {
          total++;
          if (st.indexOf(si + ':' + ii) >= 0) { done++; n++; }
        });
        var e = $('a246StageN' + si);
        if (e) e.textContent = n + '/' + stage.items.length;
      });
      var pct = total ? Math.round(done / total * 100) : 0;
      var fil = sec.querySelector('#a246RingFil');
      var C = 2 * Math.PI * 42;
      if (fil) {
        fil.setAttribute('stroke-dasharray', (C * pct / 100).toFixed(1) + ' ' + C.toFixed(1));
        fil.style.opacity = pct === 0 ? '0' : '1';
      }
      var pe = sec.querySelector('#a246RingPct');
      if (pe) pe.innerHTML = pct + '<small>준비율</small>';
      var msg = sec.querySelector('#a246RingMsg'), sub = sec.querySelector('#a246RingSub');
      if (msg) msg.textContent = pct === 0 ? '아직 비어 있습니다' : pct === 100 ? '모두 준비했습니다' : (total - done) + '개 남았습니다';
      if (sub) {
        sub.textContent = pct === 0 ? '아래에서 서류를 하나씩 체크해 보세요.' :
          pct === 100 ? '공고문으로 최종 확인만 남았습니다.' :
            done + ' / ' + total + ' 완료 · 남은 단계를 이어서 챙기세요.';
      }
    }

    sec.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-a246-doc]') : null;
      if (!b) return;
      var key = b.getAttribute('data-a246-doc');
      var st = docState();
      var i = st.indexOf(key);
      if (i >= 0) st.splice(i, 1); else st.push(key);
      lsSet(DOC_KEY, st);
      b.setAttribute('aria-checked', String(i < 0));
      paintStats();
    });
    renderList();
    paintStats();
    whenSeen(sec, function () { paintStats(); });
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
    once('hero', initHeroScale);
    once('swipe', initTabSwipe);
    once('pill', buildChapterPill);
    once('depth', initRailDepth);
    once('delay', buildDelayClock);
    once('strat', buildStrategy);
    once('walk', buildWalkLine);
    once('scen', buildScenarios);
    once('cal', buildIcsOneTap);
    once('docs', buildDocRing);
  }
  var tries = 0, timer = setInterval(function () {
    tries++;
    safe('boot', boot);
    if (tries > 40) clearInterval(timer);
  }, 900);
  window.addEventListener('load', function () { setTimeout(function () { safe('boot', boot); }, 300); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(function () { safe('boot', boot); }, 160); });
  else setTimeout(function () { safe('boot', boot); }, 160);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) safe('boot', boot); });

  window.SG5V246 = {
    version: V,
    boot: boot,
    swipe: function (dir) { if (window.a246SwipeGo) window.a246SwipeGo(dir); },
    chapters: function () { return CHAPTER.list; },
    ics: combinedIcs,
    delay: delayNumbers,
    strategies: stratData,
    docs: docState
  };
})();
