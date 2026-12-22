/* ═══════════════════════════════════════════════════════════════════════════
   v248 · 조합원 실용 기능 2종 (4차)
   ───────────────────────────────────────────────────────────────────────────
   ⑦ 내 자주 보는 메뉴 북마크 핀
      · 50여 개 섹션 중 자주 보는 3~4개를 별표로 꽂아 두면
        ① 홈 맨 위 핀 줄  ② 챕터 목차 시트(#a246Sheet) 맨 위 에 고정된다.
      · 핀은 이 기기(localStorage `sg5_pins_v248`)에만 저장한다. 최대 4개.
   ⑧ 내 계산 1장 리포트 저장·공유
      · 분담금(계산기)·안전마진·DSR·취득세·권리가액을 1080px 세로 한 장 이미지로
        그려 미리 보여 주고, 전용 앱이면 SG5Android.shareImages 브릿지로,
        아니면 공유 시트/파일 저장으로 넘긴다.
   ───────────────────────────────────────────────────────────────────────────
   · v246 챕터 알약·목차 시트와 v245~v247 기능은 그대로 두고 얹기만 한다.
   · 새 api/*.js 없음 · 서버 전송 없음(이미지는 기기에서만 만든다).
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v248u) return;
  window.__sg5v248u = 1;

  var PIN_KEY = 'sg5_pins_v248';
  var PIN_MAX = 4;
  var REDUCED = false;
  try { REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  function $(id) { return document.getElementById(id); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function safe(tag, fn) {
    try { return fn(); } catch (e) { if (window.console && console.warn) console.warn('[v248u] ' + tag, e && e.message); }
  }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function txt(id) { var e = $(id); return e ? String(e.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function toast(m) {
    if (typeof window.v200Toast === 'function') { try { window.v200Toast(m); return; } catch (e) {} }
    var t = $('a248Toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'a248Toast';
      t.style.cssText = 'position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);' +
        'z-index:9960;max-width:82vw;padding:10px 15px;border-radius:14px;background:rgba(20,28,42,.92);color:#fff;' +
        'font:800 .74rem/1.35 -apple-system,BlinkMacSystemFont,"Pretendard Variable",Pretendard,sans-serif;' +
        'letter-spacing:-.02em;box-shadow:0 12px 30px rgba(6,20,40,.35);opacity:0;transition:opacity .18s ease;text-align:center;word-break:keep-all;';
      document.body.appendChild(t);
    }
    t.textContent = m;
    t.style.opacity = '1';
    clearTimeout(t.__t);
    t.__t = setTimeout(function () { t.style.opacity = '0'; }, 1900);
  }
  function mk(tag, c, html) {
    var d = document.createElement(tag || 'div');
    if (c) d.className = c;
    if (html != null) d.innerHTML = html;
    return d;
  }
  function paneOfTab(tab) { return $('pane-' + tab); }
  function curTab() { return document.body.getAttribute('data-rv-tab') || 'home'; }
  var TABS = ['home', 'biz', 'market', 'docs', 'lounge'];
  var TABCAP = { home: '홈', biz: '사업·계산', market: '시세·뉴스', docs: '소통', lounge: '소통' };

  /* ── 섹션 제목 (v246 목차와 같은 결) ─────────────────────────────── */
  function cleanTitle(sec) {
    /* 짧은 이름표(kicker)를 먼저 쓴다 — 목차·핀은 '메뉴 이름'이 읽기 좋다 */
    var k = sec.querySelector('.section-kicker');
    var kick = k ? String(k.textContent || '').replace(/\s+/g, ' ').trim() : '';
    var h = sec.querySelector('h2');
    var raw = '';
    if (h) {
      var c = h.cloneNode(true);
      $$('.section-kicker,.v226-kick,.sc-eyebrow,.k,.v185-kicker,.ig2-eyebrow', c).forEach(function (x) {
        if (x.parentNode) x.parentNode.removeChild(x);
      });
      raw = String(c.textContent || '');
    }
    raw = raw.replace(/\s+/g, ' ').trim().replace(/\.$/, '');
    if (/^a248r|^a248i/.test(sec.className || '')) raw = raw || kick;
    if (kick && kick.length >= 2 && kick.length <= 18) raw = kick;
    if (!raw) raw = kick || sec.getAttribute('aria-label') || sec.id;
    if (raw.length > 26) raw = raw.slice(0, 25) + '…';
    return raw;
  }
  function candidates() {
    var out = [];
    var SKIP = { v185BigHand: 1, v185Onb: 1 };
    TABS.forEach(function (tab) {
      var pane = paneOfTab(tab);
      if (!pane) return;
      $$('section.section', pane).forEach(function (s) {
        if (!s.id) return;
        if (SKIP[s.id]) return;
        if (s.getAttribute('data-a246-nochap')) return;
        if (s.hasAttribute('hidden')) return;
        if (/^a248/.test(s.id)) return;
        var name = cleanTitle(s);
        if (!name) return;
        out.push({ id: s.id, t: name, tab: tab });
      });
    });
    return out;
  }

  /* ═══════════════════════════════════════════════════════════════════
     스타일
     ═══════════════════════════════════════════════════════════════════ */
  var CSS = `
:root { --a248p-ink:#1c1c1e; --a248p-sub:#8a8a8e; --a248p-line:rgba(60,60,67,.10); --a248p-soft:rgba(120,120,128,.10);
  --a248p-blue:#0a84ff; --a248p-bg:#fff; --a248p-glass:rgba(255,255,255,.9); }
html[data-theme="dark"] { --a248p-ink:#f2f2f7; --a248p-sub:#9a9aa1; --a248p-line:rgba(255,255,255,.12); --a248p-soft:rgba(120,120,128,.2);
  --a248p-blue:#64a8ff; --a248p-bg:#1c1c1e; --a248p-glass:rgba(24,30,44,.92); }

/* ── 홈 핀 줄 ─────────────────────────────────────────────────────── */
#a248Pins { display: flex; align-items: center; gap: 6px; margin: 2px 0 8px; padding: 7px 9px; border-radius: 16px;
  background: #fff; border: 1px solid rgba(60,60,67,.09); box-shadow: 0 1px 1px rgba(15,42,74,.04), 0 8px 22px -20px rgba(15,42,74,.4);
  overflow: hidden; box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; }
html[data-theme="dark"] #a248Pins { background: #1c1c1e; border-color: rgba(255,255,255,.13); }
#a248Pins[hidden] { display: none !important; }
#a248Pins .lbl { flex: 0 0 auto; font-size: .58rem; font-weight: 900; color: var(--a248p-sub); letter-spacing: .02em; padding-left: 2px; }
#a248Pins .rail { display: flex; gap: 5px; min-width: 0; flex: 1 1 0; overflow-x: auto; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
#a248Pins .rail::-webkit-scrollbar { display: none; }
#a248Pins .pin { flex: 0 0 auto; display: inline-flex; align-items: center; gap: 4px; height: 30px; padding: 0 11px; border-radius: 999px;
  border: 1px solid var(--a248p-line); background: var(--a248p-soft); color: var(--a248p-ink); font-family: inherit;
  font-size: .66rem; font-weight: 800; letter-spacing: -.03em; white-space: nowrap; cursor: pointer; -webkit-tap-highlight-color: transparent; }
#a248Pins .pin:active { transform: scale(.96); }
#a248Pins .pin i { font-style: normal; color: var(--a248p-blue); font-size: .6rem; }
#a248Pins .edit { flex: 0 0 auto; width: 30px; height: 30px; border-radius: 50%; border: 0; background: var(--a248p-soft);
  color: var(--a248p-sub); font-family: inherit; font-size: .82rem; font-weight: 900; cursor: pointer; }

/* ── 목차 시트 안 핀 블록 ─────────────────────────────────────────── */
#a248PinInSheet { margin: 0 0 8px; padding: 8px 6px 9px; border-bottom: 1px solid var(--a248p-line); }
#a248PinInSheet .h { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 0 4px 6px; }
#a248PinInSheet .h b { font-size: .68rem; font-weight: 900; letter-spacing: -.02em; color: var(--a248p-sub); }
#a248PinInSheet .h button { border: 0; background: none; color: var(--a248p-blue); font-family: inherit; font-size: .64rem; font-weight: 900; cursor: pointer; padding: 2px 4px; }
#a248PinInSheet .rail { display: flex; flex-wrap: wrap; gap: 5px; }
#a248PinInSheet .pin { display: inline-flex; align-items: center; gap: 4px; height: 32px; padding: 0 11px; border-radius: 999px;
  border: 1px solid var(--a248p-line); background: var(--a248p-soft); color: inherit; font-family: inherit; font-size: .7rem;
  font-weight: 800; letter-spacing: -.03em; cursor: pointer; -webkit-tap-highlight-color: transparent; max-width: 100%; }
#a248PinInSheet .pin span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#a248PinInSheet .pin i { font-style: normal; color: var(--a248p-blue); }
#a248PinInSheet .empty { font-size: .66rem; font-weight: 700; color: var(--a248p-sub); padding: 2px 4px; line-height: 1.5; word-break: keep-all; }

/* ── 핀 편집 시트 ─────────────────────────────────────────────────── */
.a248p-sheet { position: fixed; inset: 0; z-index: 9900; display: none; }
.a248p-sheet.is-open { display: block; }
.a248p-bg { position: absolute; inset: 0; background: rgba(6,12,24,.44); opacity: 0; transition: opacity .22s ease; }
.a248p-sheet.is-open .a248p-bg { opacity: 1; }
.a248p-card { position: absolute; left: 0; right: 0; bottom: 0; max-height: 78vh; display: flex; flex-direction: column;
  padding: 8px 14px calc(16px + env(safe-area-inset-bottom,0px)); border-radius: 24px 24px 0 0; background: var(--a248p-bg); color: var(--a248p-ink);
  box-shadow: 0 -18px 50px rgba(6,12,24,.3); transform: translate3d(0,100%,0); transition: transform .4s cubic-bezier(.22,1,.36,1);
  box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; }
.a248p-sheet.is-open .a248p-card { transform: translate3d(0,0,0); }
.a248p-grab { display: block; width: 36px; height: 4.5px; border-radius: 3px; background: rgba(120,120,128,.3); margin: 4px auto 10px; }
.a248p-h { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 0 0 8px; }
.a248p-h b { font-size: .96rem; font-weight: 900; letter-spacing: -.035em; }
.a248p-h button { width: 32px; height: 32px; border-radius: 50%; border: 0; background: var(--a248p-soft); color: var(--a248p-sub);
  font-family: inherit; font-size: .82rem; font-weight: 900; cursor: pointer; }
.a248p-count { margin: 0 0 8px; font-size: .64rem; font-weight: 700; color: var(--a248p-sub); }
.a248p-count b { color: var(--a248p-blue); font-weight: 900; }
.a248p-tabs { display: flex; gap: 5px; overflow-x: auto; padding-bottom: 8px; scrollbar-width: none; }
.a248p-tabs::-webkit-scrollbar { display: none; }
.a248p-tab { flex: 0 0 auto; height: 30px; padding: 0 11px; border-radius: 999px; border: 1px solid var(--a248p-line);
  background: var(--a248p-soft); color: var(--a248p-sub); font-family: inherit; font-size: .66rem; font-weight: 800; cursor: pointer; }
.a248p-tab[aria-selected="true"] { background: rgba(10,132,255,.14); border-color: var(--a248p-blue); color: #0a63c4; }
html[data-theme="dark"] .a248p-tab[aria-selected="true"] { color: #9ed3ff; }
.a248p-list { flex: 1 1 auto; overflow: auto; -webkit-overflow-scrolling: touch; margin: 0 -4px; padding: 0 4px 6px; }
.a248p-row { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 44px; padding: 7px 2px; border: 0;
  border-bottom: 1px solid var(--a248p-line); background: none; color: inherit; font-family: inherit; text-align: left;
  font-size: .76rem; font-weight: 700; letter-spacing: -.02em; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.a248p-row span { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.a248p-row .st { flex: 0 0 auto; width: 26px; text-align: center; font-size: .92rem; color: var(--a248p-sub); }
.a248p-row[aria-pressed="true"] .st { color: #ff9f0a; }
.a248p-row[aria-pressed="true"] span { color: var(--a248p-ink); font-weight: 900; }

/* ── 1장 리포트 ───────────────────────────────────────────────────── */
.a248r-card { position: relative; margin: 14px 0 6px; padding: 15px 14px 14px; border-radius: 22px; background: #fff;
  border: 1px solid rgba(60,60,67,.09); box-shadow: 0 1px 1px rgba(15,42,74,.04), 0 12px 30px -24px rgba(15,42,74,.42);
  overflow: hidden; box-sizing: border-box; color: var(--a248p-ink);
  font-family: -apple-system, BlinkMacSystemFont, "Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
  font-variant-numeric: tabular-nums; }
html[data-theme="dark"] .a248r-card { background: #1c1c1e; border-color: rgba(255,255,255,.13); }
.a248r-card * { box-sizing: border-box; }
.a248r-hd { display: flex; align-items: flex-start; gap: 10px; margin: 0 0 12px; }
.a248r-ic { flex: 0 0 auto; width: 31px; height: 31px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center;
  background: linear-gradient(160deg, rgba(10,132,255,.16), rgba(90,200,250,.09)); color: #0a84ff; }
.a248r-ic svg { width: 16px; height: 16px; }
.a248r-hd .tx { min-width: 0; flex: 1 1 auto; }
.a248r-eyebrow { margin: 0 0 2px; font-size: .62rem; font-weight: 800; letter-spacing: .03em; color: #0a84ff; }
.a248r-title { margin: 0; font-size: .95rem; font-weight: 800; letter-spacing: -.025em; line-height: 1.3; word-break: keep-all; }
.a248r-dek { margin: 3px 0 0; font-size: .68rem; font-weight: 600; color: var(--a248p-sub); line-height: 1.42; word-break: keep-all; }
.a248r-rows { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin: 4px 0 10px; }
.a248r-cell { padding: 8px 9px; border-radius: 12px; background: var(--a248p-soft); min-width: 0; }
.a248r-cell span { display: block; font-size: .58rem; font-weight: 800; color: var(--a248p-sub); letter-spacing: -.02em; }
.a248r-cell b { display: block; margin-top: 2px; font-size: .82rem; font-weight: 900; letter-spacing: -.04em;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.a248r-acts { display: flex; gap: 6px; }
.a248r-btn { flex: 1 1 auto; display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 42px;
  border-radius: 12px; border: 1px solid transparent; background: #0060df; color: #fff; font-family: inherit;
  font-size: .76rem; font-weight: 900; letter-spacing: -.03em; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.a248r-btn.ghost { background: var(--a248p-soft); color: var(--a248p-ink); border-color: var(--a248p-line); }
.a248r-prev { display: block; width: 100%; margin: 0 0 10px; border-radius: 14px; border: 1px solid var(--a248p-line); background: var(--a248p-soft); }
.a248r-note { margin: 10px 0 0; font-size: .62rem; line-height: 1.55; color: var(--a248p-sub); font-weight: 500; word-break: keep-all; }
.a248r-note b { color: var(--a248p-ink); font-weight: 800; }
.a248r-view { position: fixed; inset: 0; z-index: 9930; display: none; align-items: center; justify-content: center; padding: 16px;
  background: rgba(6,12,24,.62); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); }
.a248r-view.is-open { display: flex; }
.a248r-view .box { width: 100%; max-width: 420px; max-height: 92vh; display: flex; flex-direction: column; gap: 9px; }
.a248r-view img { width: 100%; height: auto; max-height: 68vh; object-fit: contain; border-radius: 16px; background: #fff;
  box-shadow: 0 24px 60px rgba(0,0,0,.45); }
.a248r-view .acts { display: flex; gap: 7px; }
.a248r-view .a248r-btn { min-height: 46px; }
/* v534 · 모달 고스트 버튼은 불투명 표면으로 — 10% 반투명이던 때는 뒤 페이지 글자가 비쳐 보였고 대비도 2.99:1 이었다 */
.a248r-view .a248r-btn.ghost { background: #F2F2F7; color: #1C1C1E; border-color: rgba(60,60,67,.16); }
html[data-theme="dark"] .a248r-view .a248r-btn.ghost { background: #2C2C2E; color: #F2F2F7; border-color: rgba(255,255,255,.16); }
`;

  function injectCss() {
    if ($('a248uCss')) return;
    var s = document.createElement('style');
    s.id = 'a248uCss';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑦ 북마크 핀
     ═══════════════════════════════════════════════════════════════════ */
  var PINS = { list: [], sheet: null, tab: 'home', cand: null };

  function readPins() {
    var a = lsGet(PIN_KEY, []);
    if (!Array.isArray(a)) return [];
    return a.filter(function (o) { return o && typeof o.id === 'string' && o.id; })
      .map(function (o) { return { id: o.id, t: String(o.t || o.id), tab: o.tab || '' }; })
      .slice(0, PIN_MAX);
  }
  function writePins(a) { PINS.list = a.slice(0, PIN_MAX); lsSet(PIN_KEY, PINS.list); }

  function isPinned(id) {
    return PINS.list.some(function (o) { return o.id === id; });
  }
  function togglePin(id) {
    var cand = PINS.cand || candidates();
    var item = cand.filter(function (c) { return c.id === id; })[0];
    if (!item) return;
    if (isPinned(id)) {
      writePins(PINS.list.filter(function (o) { return o.id !== id; }));
      toast('핀을 뺐습니다');
    } else {
      if (PINS.list.length >= PIN_MAX) { toast('핀은 ' + PIN_MAX + '개까지 꽂을 수 있습니다'); return; }
      var a = PINS.list.slice();
      a.push({ id: item.id, t: item.t, tab: item.tab });
      writePins(a);
      toast('핀에 꽂았습니다 · ' + PINS.list.length + '/' + PIN_MAX);
    }
    paintPins();
    paintSheetBlock();
    paintPinSheet();
  }

  function jumpTo(id) {
    if (typeof window.sg5JumpTo === 'function') {
      try { window.sg5JumpTo(id, { flash: true }); return; } catch (e) {}
    }
    if (typeof window.rvGoSection === 'function') { try { window.rvGoSection(id); return; } catch (e) {} }
    var el = $(id);
    if (el) { try { el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }); } catch (e2) { el.scrollIntoView(); } }
  }

  function paintPins() {
    PINS.list = readPins();
    var bar = $('a248Pins');
    var home = $('pane-home');
    if (!home) return;
    if (!bar) {
      bar = mk('div', '');
      bar.id = 'a248Pins';
      bar.setAttribute('role', 'group');
      bar.setAttribute('aria-label', '내가 꽂은 메뉴');
      home.insertBefore(bar, home.firstChild);
    }
    if (!PINS.list.length) {
      bar.hidden = true;
      bar.innerHTML = '';
      return;
    }
    bar.hidden = false;
    bar.innerHTML = '<span class="lbl">📌 내 핀</span><div class="rail">' +
      PINS.list.map(function (p) {
        var t = p.t.length > 13 ? p.t.slice(0, 12) + '…' : p.t;
        return '<button type="button" class="pin" data-a248p-go="' + esc(p.id) + '" title="' + esc(p.t) + '"><i>★</i>' + esc(t) + '</button>';
      }).join('') + '</div><button type="button" class="edit" id="a248PinEdit" aria-label="핀 편집">＋</button>';;
  }

  function paintSheetBlock() {
    var card = document.querySelector('#a246Sheet .a246-sheet-card');
    if (!card) return;
    var box = $('a248PinInSheet');
    if (!box) {
      box = mk('div', '');
      box.id = 'a248PinInSheet';
      var list = card.querySelector('#a246SheetList');
      if (list && list.parentNode) list.parentNode.insertBefore(box, list);
      else card.appendChild(box);
    }
    if (!PINS.list.length) {
      box.innerHTML = '<div class="h"><b>📌 내 핀</b><button type="button" id="a248PinOpen">고르기</button></div>' +
        '<p class="empty">자주 보는 메뉴를 별표로 꽂아 두면 여기와 홈 맨 위에 남습니다. (최대 4개)</p>';
      return;
    }
    box.innerHTML = '<div class="h"><b>📌 내 핀 · ' + PINS.list.length + '/' + PIN_MAX + '</b>' +
      '<button type="button" id="a248PinOpen">편집</button></div><div class="rail">' +
      PINS.list.map(function (p) {
        return '<button type="button" class="pin" data-a248p-go="' + esc(p.id) + '"><i>★</i><span>' + esc(p.t) + '</span></button>';
      }).join('') + '</div>';
  }

  function openPinSheet(tab) {
    var sh = PINS.sheet;
    if (!sh) {
      sh = mk('div', 'a248p-sheet');
      sh.id = 'a248PinSheet';
      sh.setAttribute('role', 'dialog');
      sh.setAttribute('aria-modal', 'true');
      sh.setAttribute('aria-labelledby', 'a248PinSheetT');
      sh.innerHTML = '<div class="a248p-bg" data-a248p-close="1"></div>' +
        '<div class="a248p-card"><span class="a248p-grab" aria-hidden="true"></span>' +
        '<div class="a248p-h"><b id="a248PinSheetT">자주 보는 메뉴 꽂기</b>' +
        '<button type="button" data-a248p-close="1" aria-label="닫기">✕</button></div>' +
        '<p class="a248p-count" id="a248PinCount"></p>' +
        '<div class="a248p-tabs" id="a248PinTabs" role="tablist"></div>' +
        '<div class="a248p-list" id="a248PinList"></div></div>';
      document.body.appendChild(sh);
      PINS.sheet = sh;
      sh.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('[data-a248p-close]')) { closePinSheet(); return; }
        var tabBtn = e.target.closest ? e.target.closest('[data-a248p-tab]') : null;
        if (tabBtn) { PINS.tab = tabBtn.getAttribute('data-a248p-tab'); paintPinSheet(); return; }
        var row = e.target.closest ? e.target.closest('[data-a248p-pin]') : null;
        if (row) { togglePin(row.getAttribute('data-a248p-pin')); return; }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && sh.classList.contains('is-open')) closePinSheet();
      });
    }
    if (!PINS.cand || !PINS.cand.length) PINS.cand = candidates();
    PINS.tab = tab || curTab() || 'home';
    paintPinSheet();
    sh.classList.add('is-open');
    document.body.classList.add('a248p-sheet-open');
  }
  function closePinSheet() {
    var sh = PINS.sheet;
    if (!sh) return;
    sh.classList.remove('is-open');
    document.body.classList.remove('a248p-sheet-open');
    paintPins();
    paintSheetBlock();
  }

  function paintPinSheet() {
    var sh = PINS.sheet;
    if (!sh) return;
    var tabsEl = $('a248PinTabs'), listEl = $('a248PinList'), countEl = $('a248PinCount');
    if (!PINS.cand) PINS.cand = candidates();
    if (countEl) {
      countEl.innerHTML = '핀 <b>' + PINS.list.length + ' / ' + PIN_MAX + '</b> · 별표를 누르면 꽂히고, 홈 맨 위와 목차 시트 맨 위에 남습니다';
    }
    if (tabsEl) {
      tabsEl.innerHTML = TABS.map(function (t) {
        return '<button type="button" class="a248p-tab" role="tab" data-a248p-tab="' + t + '" aria-selected="' + (t === PINS.tab) + '">' + TABCAP[t] + '</button>';
      }).join('');
    }
    if (listEl) {
      var rows = PINS.cand.filter(function (c) { return c.tab === PINS.tab; });
      listEl.innerHTML = rows.length ? rows.map(function (c) {
        var on = isPinned(c.id);
        return '<button type="button" class="a248p-row" data-a248p-pin="' + esc(c.id) + '" aria-pressed="' + on + '">' +
          '<span>' + esc(c.t) + '</span><em class="st">' + (on ? '★' : '☆') + '</em></button>';
      }).join('') : '<p class="a248p-count" style="padding:8px 2px">이 화면에는 꽂을 메뉴가 없습니다.</p>';
    }
  }

  function initPins() {
    PINS.list = readPins();
    paintPins();
    /* 홈 핀 줄 */
    document.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      if (e.target.closest('#a248PinEdit')) { openPinSheet('home'); return; }
      if (e.target.closest('#a248PinOpen')) { openPinSheet(curTab() === 'home' ? 'home' : curTab()); return; }
      var go = e.target.closest('[data-a248p-go]');
      if (go) {
        var id = go.getAttribute('data-a248p-go');
        var sheet = $('a246Sheet');
        if (sheet && sheet.classList.contains('is-open')) {
          sheet.classList.remove('is-open');
          setTimeout(function () { if (!sheet.classList.contains('is-open')) sheet.setAttribute('hidden', ''); }, 380);
        }
        setTimeout(function () { jumpTo(id); }, sheet && sheet.classList.contains('is-open') ? 180 : 0);
        return;
      }
    }, true);

    /* 목차 시트가 열릴 때마다 핀 블록을 다시 그린다 */
    var tries = 0, t = setInterval(function () {
      tries++;
      var sheet = $('a246Sheet');
      if (sheet) { paintSheetBlock(); if (tries > 3) { clearInterval(t); } }
      if (tries > 30) clearInterval(t);
    }, 800);
    if ('MutationObserver' in window) {
      setTimeout(function () {
        var sheet = $('a246Sheet');
        if (!sheet) return;
        new MutationObserver(function () {
          if (sheet.classList.contains('is-open')) paintSheetBlock();
        }).observe(sheet, { attributes: true, attributeFilter: ['class'] });
      }, 2200);
    }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { paintPins(); paintSheetBlock(); } });
    window.addEventListener('storage', function (e) { if (e && e.key === PIN_KEY) { paintPins(); paintSheetBlock(); } });
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑧ 내 계산 1장 리포트
     ═══════════════════════════════════════════════════════════════════ */
  var RPT = { img: null, view: null, last: '' };

  function reportData() {
    var typeEl = document.querySelector('.type-tab.active');
    var typeTxt = typeEl ? String(typeEl.textContent || '').replace(/\s+/g, ' ').trim().split('(')[0].trim() : '84타입';
    var taxRow = null;
    $$('#txdOut .txd-row').forEach(function (r) {
      var k = r.querySelector('.txd-k');
      if (k && /취득세/.test(String(k.textContent || ''))) taxRow = r;
    });
    var taxTxt = '';
    if (taxRow) {
      var v = taxRow.querySelector('.txd-v');
      taxTxt = v ? String(v.textContent || '').replace(/\s+/g, ' ').trim() : '';
      taxTxt = taxTxt.replace(/^[^\w가-힣]+/, '').slice(0, 46);
    }
    return {
      type: typeTxt || '84타입',
      total: txt('simTotal'),
      right: txt('rvxScnMid'),
      margin: txt('smResGain') || txt('smKpiMarginVal'),
      pay: txt('dsrPay'),
      dsr: txt('dsrDsrVal'),
      tot: txt('dsrTot'),
      tax: taxTxt,
      date: (function () {
        var d = new Date();
        return d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + '.';
      })()
    };
  }
  function hasValue(s) { return s && s !== '—' && s !== '-' && s !== '0원'; }

  function drawReport(d) {
    var W = 1080, H = 1350;
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var x = c.getContext('2d');
    if (!x) return null;
    var FONT = '"Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';

    /* 바탕 */
    x.fillStyle = '#F2F6FB';
    x.fillRect(0, 0, W, H);

    /* 상단 블루 밴드 */
    var g = x.createLinearGradient(0, 0, W * 0.9, 430);
    g.addColorStop(0, '#0A63C4');
    g.addColorStop(0.55, '#0A84FF');
    g.addColorStop(1, '#3EB8F5');
    x.fillStyle = g;
    x.fillRect(0, 0, W, 400);
    /* 밴드 아래 곡선 */
    x.beginPath();
    x.moveTo(0, 400);
    x.quadraticCurveTo(W / 2, 470, W, 400);
    x.lineTo(W, 380); x.lineTo(0, 380);
    x.closePath();
    x.fillStyle = g;
    x.fill();

    x.fillStyle = 'rgba(255,255,255,.82)';
    x.font = '800 30px ' + FONT;
    x.fillText('서금사5구역 조합원 안내', 72, 112);
    x.fillStyle = '#fff';
    x.font = '900 62px ' + FONT;
    x.fillText('내 계산 리포트', 72, 196);
    x.font = '700 32px ' + FONT;
    x.fillStyle = 'rgba(255,255,255,.92)';
    x.fillText(d.type + ' · ' + d.date + ' 기준', 72, 252);
    x.font = '700 26px ' + FONT;
    x.fillStyle = 'rgba(255,255,255,.78)';
    x.fillText('이 기기에서 계산한 값을 그대로 옮긴 참고용 요약입니다', 72, 300);

    /* 카드 */
    function roundRect(px, py, pw, ph, r) {
      x.beginPath();
      x.moveTo(px + r, py);
      x.arcTo(px + pw, py, px + pw, py + ph, r);
      x.arcTo(px + pw, py + ph, px, py + ph, r);
      x.arcTo(px, py + ph, px, py, r);
      x.arcTo(px, py, px + pw, py, r);
      x.closePath();
    }
    x.save();
    x.shadowColor = 'rgba(15,42,74,.16)';
    x.shadowBlur = 34;
    x.shadowOffsetY = 14;
    x.fillStyle = '#fff';
    roundRect(56, 356, W - 112, 760, 40);
    x.fill();
    x.restore();

    /* 큰 숫자 — 분담금 */
    x.fillStyle = '#6B7A90';
    x.font = '800 30px ' + FONT;
    x.fillText('예상 분담금', 104, 434);
    var totalTxt = hasValue(d.total) ? d.total : '계산 전';
    x.fillStyle = totalTxt === '계산 전' ? '#94A3B8' : '#0B1B33';
    x.font = '900 ' + (String(totalTxt).length > 13 ? 74 : 88) + 'px ' + FONT;
    x.fillText(totalTxt, 104, 528);
    x.fillStyle = '#8A94A6';
    x.font = '700 26px ' + FONT;
    x.fillText('종전자산평가액·희망 평형 기준 · 관리처분계획(안)으로 확정됩니다', 104, 574);

    /* 구분선 */
    x.strokeStyle = 'rgba(60,60,67,.10)';
    x.lineWidth = 2;
    x.beginPath(); x.moveTo(104, 612); x.lineTo(W - 104, 612); x.stroke();

    /* 2×2 지표 */
    var cells = [
      { k: '예상 안전마진 (시세차익)', v: hasValue(d.margin) ? d.margin : '—', c: '#0E9F51' },
      { k: '기준 감정가 · 권리가액', v: hasValue(d.right) ? d.right : '—', c: '#0B1B33' },
      { k: '매달 갚는 돈', v: hasValue(d.pay) ? d.pay : '—', c: '#0B1B33' },
      { k: 'DSR (소득 대비 원리금)', v: hasValue(d.dsr) ? d.dsr : '—', c: '#0B63C4' }
    ];
    cells.forEach(function (cell, i) {
      var cx = 104 + (i % 2) * 436;
      var cy = 650 + Math.floor(i / 2) * 148;
      x.fillStyle = '#F4F7FC';
      roundRect(cx, cy, 408, 126, 24);
      x.fill();
      x.fillStyle = '#71809A';
      x.font = '800 23px ' + FONT;
      x.fillText(cell.k.length > 20 ? cell.k.slice(0, 19) + '…' : cell.k, cx + 24, cy + 40);
      x.fillStyle = cell.c;
      x.font = '900 46px ' + FONT;
      x.fillText(cell.v, cx + 24, cy + 96);
    });

    /* 취득세 안내 줄 */
    x.fillStyle = '#6B7A90';
    x.font = '800 24px ' + FONT;
    x.fillText('취득세', 104, 1000);
    x.fillStyle = '#0B1B33';
    x.font = '800 27px ' + FONT;
    var taxTxt = d.tax || '세금 1분 진단에서 내 위치를 골라 확인하세요';
    if (taxTxt.length > 30) {
      taxTxt = taxTxt.slice(0, 30);
      var cut = taxTxt.lastIndexOf(' ');
      if (cut > 12) taxTxt = taxTxt.slice(0, cut);
      taxTxt += ' …';
    }
    x.fillText(taxTxt, 176, 1000);
    x.fillStyle = '#8A94A6';
    x.font = '600 22px ' + FONT;
    x.fillText('세율·비과세는 개정이 잦습니다. 계약 전 세무사 최종 확인이 필요합니다.', 104, 1046);

    /* 하단 안내 */
    x.fillStyle = '#5A6B82';
    x.font = '700 24px ' + FONT;
    x.fillText('추정치 안내', 104, 1172);
    x.fillStyle = '#7C8A9E';
    x.font = '600 23px ' + FONT;
    var lines = [
      '분담금·안전마진·DSR은 이 페이지 계산기의 가정(평당 공사비 · 비례율 · 금리 · 소득)으로 계산한 값입니다.',
      '실제 금액은 관리처분계획(안), 개별 통지서, 금융기관 심사로 정해집니다.',
      '이 이미지는 조합 공식 자료가 아닌 조합원 개인의 참고용 요약입니다.'
    ];
    lines.forEach(function (ln, i) { x.fillText(ln, 104, 1214 + i * 33); });

    /* 꼬리 */
    x.fillStyle = '#0A84FF';
    x.font = '900 26px ' + FONT;
    x.fillText((typeof window.sg5LiveHostLabel === 'function') ? window.sg5LiveHostLabel() : 'kikikikida-source.github.io/seogeumsa5-guide', 104, 1316);
    x.fillStyle = '#9AA7B8';
    x.font = '700 22px ' + FONT;
    x.textAlign = 'right';
    x.fillText((window.SG5_BUILD_VERSION || 'v248') + ' · 이 기기에서 만든 이미지', W - 104, 1316);
    x.textAlign = 'left';

    try { return c.toDataURL('image/png'); } catch (e) { return null; }
  }

  function fileName() {
    var d = new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return '서금사5-내계산-' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '.png';
  }

  function downloadDataUrl(url, name) {
    try {
      var a = document.createElement('a');
      a.href = url; a.download = name; a.style.display = 'none';
      document.body.appendChild(a); a.click();
      setTimeout(function () { try { document.body.removeChild(a); } catch (e) {} }, 1200);
      return true;
    } catch (e) { return false; }
  }

  function shareReport() {
    var url = RPT.last;
    if (!url) return;
    if (window.SG5Android && typeof window.SG5Android.shareImages === 'function') {
      try { window.SG5Android.shareImages(JSON.stringify([url])); return; } catch (e) {}
    }
    var f = null;
    try {
      var bin = atob(url.split(',')[1]);
      var arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      f = new File([arr], fileName(), { type: 'image/png' });
    } catch (e) { f = null; }
    if (f && navigator.canShare && navigator.canShare({ files: [f] }) && navigator.share) {
      navigator.share({ files: [f], title: '서금사5 내 계산 리포트', text: '서금사5구역 내 계산 요약입니다.' })['catch'](function () {});
      return;
    }
    if (downloadDataUrl(url, fileName())) toast('공유를 지원하지 않아 이미지로 저장했습니다.');
    else toast('이미지를 저장하지 못했습니다.');
  }

  function openReportView() {
    var v = RPT.view;
    if (!v) {
      v = mk('div', 'a248r-view');
      v.id = 'a248ReportView';
      v.setAttribute('role', 'dialog');
      v.setAttribute('aria-modal', 'true');
      v.innerHTML = '<div class="box"><img id="a248ReportImg" alt="내 계산 요약 이미지 미리보기" />' +
        '<div class="acts"><button type="button" class="a248r-btn" id="a248ReportShare">카톡으로 공유</button>' +
        '<button type="button" class="a248r-btn ghost" id="a248ReportSave">이미지 저장</button></div>' +
        '<div class="acts"><button type="button" class="a248r-btn ghost" id="a248ReportClose">닫기</button></div></div>';
      document.body.appendChild(v);
      RPT.view = v;
      v.addEventListener('click', function (e) {
        if (e.target === v) { v.classList.remove('is-open'); return; }
        if (e.target.closest('#a248ReportShare')) { shareReport(); return; }
        if (e.target.closest('#a248ReportSave')) {
          if (RPT.last && downloadDataUrl(RPT.last, fileName())) toast('이미지를 저장했습니다.');
          return;
        }
        if (e.target.closest('#a248ReportClose')) v.classList.remove('is-open');
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && v.classList.contains('is-open')) v.classList.remove('is-open');
      });
    }
    $('a248ReportImg').src = RPT.last;
    v.classList.add('is-open');
  }

  function buildReportCard() {
    var anchor = $('loanDsrCalc') || $('safetyMargin') || $('calc');
    if (!anchor) return false;
    var sec = $('a248Report');
    if (!sec) {
      sec = mk('section', 'section a248r-section');
      sec.id = 'a248Report';
      sec.setAttribute('data-group', 'status');
      sec.innerHTML = '<span class="section-kicker"><svg class="ic" aria-hidden="true" focusable="false"><use href="#i-doc"></use></svg>내 계산 1장 리포트</span>' +
        '<h2>계산한 값을 가족·단톡방에 한 장으로</h2>' +
        '<p class="section-desc">분담금·안전마진·DSR·취득세를 <b>1080px 세로 한 장</b>으로 그려 드립니다. 미리 본 뒤 저장하거나 카톡으로 보낼 수 있습니다.</p>';
      var card = mk('div', 'a248r-card');
      card.innerHTML =
        '<div class="a248r-hd"><span class="a248r-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none">' +
        '<path d="M7 3.5h7l4 4v13H7z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>' +
        '<path d="M14 3.5v4h4M9.5 12h5M9.5 15.5h5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></span>' +
        '<div class="tx"><p class="a248r-eyebrow">1장 요약 이미지</p><h3 class="a248r-title">내 계산, 한 장으로 보내기</h3>' +
        '<p class="a248r-dek">지금 계산기에 들어 있는 값 그대로 그립니다. 전용 앱에서는 <b>카톡으로 바로 공유</b>됩니다.</p></div></div>' +
        '<div class="a248r-rows" id="a248ReportRows"></div>' +
        '<div class="a248r-acts"><button type="button" class="a248r-btn" id="a248ReportMake">🖼 1장 리포트 만들기</button></div>' +
        '<p class="a248r-note">저장 위치는 <b>이 기기</b>입니다. 서버로 보내지 않고, 사진첩·카톡에는 내가 누를 때만 나갑니다.</p>';
      sec.appendChild(card);
      if (anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
      else {
        var pane = $('biz-calc') || $('pane-biz');
        if (pane) pane.appendChild(sec);
      }
      card.addEventListener('click', function (e) {
        if (!e.target.closest || !e.target.closest('#a248ReportMake')) return;
        var d = reportData();
        if (!hasValue(d.total) && !hasValue(d.right) && !hasValue(d.pay)) {
          toast('계산기를 한 번 계산한 뒤 만들어 주세요.');
          return;
        }
        var url = drawReport(d);
        if (!url) { toast('이미지를 만들지 못했습니다. 브라우저를 바꿔 보세요.'); return; }
        RPT.last = url;
        openReportView();
      });
    }
    function paint() {
      var d = reportData();
      var rowsEl = sec.querySelector('#a248ReportRows');
      if (!rowsEl) return;
      var rows = [
        ['예상 분담금', hasValue(d.total) ? d.total : '계산 전'],
        ['예상 안전마진', hasValue(d.margin) ? d.margin : '—'],
        ['매달 갚는 돈 · DSR', hasValue(d.pay) ? (d.pay + (hasValue(d.dsr) ? ' · ' + d.dsr : '')) : '—'],
        ['취득세', d.tax ? d.tax.slice(0, 18) : '세금 진단 전']
      ];
      var html = rows.map(function (r) {
        return '<div class="a248r-cell"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>';
      }).join('');
      if (rowsEl.innerHTML !== html) rowsEl.innerHTML = html;
    }
    paint();
    setInterval(function () {
      if (document.visibilityState === 'visible') safe('rpt', paint);
    }, 4000);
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
    once('pins', initPins);
    once('report', buildReportCard);
  }
  var tries = 0, timer = setInterval(function () {
    tries++;
    safe('boot', boot);
    if (tries > 34) clearInterval(timer);
  }, 900);
  window.addEventListener('load', function () { setTimeout(function () { safe('boot', boot); }, 500); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(function () { safe('boot', boot); }, 220); });
  else setTimeout(function () { safe('boot', boot); }, 220);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) safe('boot', boot); });

  window.SG5V248U = {
    version: 'v248',
    boot: boot,
    pins: function () { return readPins(); },
    openPins: openPinSheet,
    report: reportData,
    make: function () { var d = reportData(); RPT.last = drawReport(d); return RPT.last; },
    candidates: candidates
  };
})();
