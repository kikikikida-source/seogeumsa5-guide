/* ═══════════════════════════════════════════════════════════════════════════
   v256 · R6 1차 ⑩ 네비게이션 네 겹을 한 겹으로 + §6-2 상단 헤더 겹침
   ───────────────────────────────────────────────────────────────────────────
   ① 하단 탭바 5개는 그대로. 화면 안 내비는 **한 줄**만 남긴다.
      · 지금은 [서브탭 세그먼트 4] + [칩 5~6] 두 줄이 같은 목적지를 두 번 고르게 했다.
      · 칩 줄은 화면에서 감추고(DOM은 유지 — 스크롤 스파이·점프 함수가 그대로 돈다),
        세그먼트 줄 끝에 '전체 목차' 버튼 하나를 붙여 #a246Sheet(기존 목차 시트)를 연다.
      · 세그먼트가 없는 '자료·투표'는 칩 5개를 같은 모양의 한 줄로 옮겨 붙인다.
   ② 상단 유리 헤더 — 배경 알파가 낮고 backdrop-filter 가 꺼져 있어(12월 테마 CSS +
      스크롤 중 v184 규칙) 본문 글자가 브랜드명·탭 제목과 겹쳐 읽혔다.
      정지: 반투명 유리(blur 20px + saturate). 스크롤 중: 거의 불투명한 같은 색
      (blur 는 성능을 위해 끈 상태 그대로 두고, 대신 배경으로 가린다).
   ───────────────────────────────────────────────────────────────────────────
   · 섹션 id·앵커·딥링크·5탭 전환은 건드리지 않는다(껍데기만 정리).
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v256n) return;
  window.__sg5v256n = 1;

  var D = document;
  function $(id) { return D.getElementById(id); }
  function qs(s, r) { return (r || D).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function mk(t, c) { var el = D.createElement(t); if (c) el.className = c; return el; }
  function safe(n, fn) {
    try { return fn(); } catch (e) { if (window.console && console.warn) console.warn('[v256n] ' + n, e && e.message); }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ico(id, px) {
    var sz = px || 14;
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true" style="width:' + sz + 'px;height:' + sz + 'px;display:block"><path d="M4 7h16M4 12h11M4 17h7"/></svg>';
  }

  var CSS = `
/* ═══ ① 화면 안 내비 — 한 줄 ═══════════════════════════════════════════════ */
html:root body .rv-pane .v250-nav{
  display: flex; align-items: center; gap: 6px;
  padding-top: 6px; padding-bottom: 6px;
}
/* 두 번째 줄(칩)은 감춘다 — 같은 목적지를 두 번 고르게 하던 줄 */
html:root body .rv-pane .v250-nav > .v250-chips{ display: none !important; }
html:root body .rv-pane .v250-nav > .rv-subtabs{
  flex: 1 1 auto; min-width: 0; margin: 0; padding: 0 0 2px;
  -webkit-overflow-scrolling: touch;
}
html:root body .rv-pane .v250-nav > .rv-subtabs .rv-subtab{ height: 30px; padding: 0 12px; font-size: .72rem; }
/* 세그먼트가 없는 화면(자료·투표)의 한 줄 — 같은 모양으로 */
.v256-seg{ display: flex; align-items: center; gap: 6px; flex: 1 1 auto; min-width: 0; overflow-x: auto; scrollbar-width: none; padding: 0 0 2px; }
.v256-seg::-webkit-scrollbar{ display: none; }
.v256-seg .v256-s{
  flex: 0 0 auto; height: 30px; padding: 0 12px; border-radius: 999px; cursor: pointer;
  border: 1px solid var(--sky-line, rgba(15,23,42,.12)); background: var(--sky-card, #fff);
  color: var(--sky-ink-3, #54657c); font-family: inherit; font-size: .72rem; font-weight: 800;
  letter-spacing: -.02em; white-space: nowrap; transition: background .16s ease, color .16s ease, border-color .16s ease;
}
.v256-seg .v256-s.is-active{
  background: var(--sky-pill-bg, linear-gradient(135deg,#0EA5E9,#0284C7)); border-color: transparent;
  color: var(--sky-pill-fg, #fff); box-shadow: 0 6px 14px rgba(10,31,68,.18);
}
html[data-theme="dark"] .v256-seg .v256-s{ background: #1B2027; border-color: rgba(255,255,255,.1); color: #AEB8C4; }
html[data-theme="dark"] .v256-seg .v256-s.is-active{ color: #04121f; }

/* v255 의 '5탭 도트'는 하단 탭바와 같은 것을 한 번 더 보여 주던 줄 —
   내용 탭에서는 감춰 한 줄 내비를 지킨다(홈에는 그대로 둔다) */
html:root body .rv-pane .v250-nav .v255dots{ display: none !important; }

/* 목차 버튼 — 세그먼트 줄 오른쪽 끝 (a246 시트를 연다) */
.v256-toc{
  flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; gap: 3px;
  height: 30px; min-width: 30px; padding: 0 8px; border-radius: 999px; cursor: pointer;
  border: 1px solid var(--sky-line, rgba(15,23,42,.12)); background: var(--sky-card, #fff);
  color: var(--sky-ink-3, #54657c); font-family: inherit; font-size: .62rem; font-weight: 900; letter-spacing: -.02em;
  -webkit-tap-highlight-color: transparent;
}
.v256-toc:active{ transform: scale(.96); }
html[data-theme="dark"] .v256-toc{ background: #1B2027; border-color: rgba(255,255,255,.1); color: #AEB8C4; }
/* v399 · 홈의 '자주 쓰는 메뉴' 머리말 오른쪽 — 전체 메뉴 버튼과 같은 줄에 서는 작은 목차 버튼 */
.v256-toc-home{ height: 26px; min-width: 26px; padding: 0 8px; font-size: .6rem; margin-right: 6px; }
@media (max-width: 359px){ .v256-toc-home{ padding: 0 6px; margin-right: 4px; } }

/* ═══ ② 상단 헤더 — 정지: 유리 / 스크롤: 거의 불투명 ═══════════════════════ */
html:root body #rvHeader,
html:root[data-theme] body #rvHeader{
  -webkit-backdrop-filter: saturate(180%) blur(20px) !important;
  backdrop-filter: saturate(180%) blur(20px) !important;
  background: linear-gradient(180deg, rgba(23,120,226,.94) 0%, rgba(26,140,244,.88) 100%) !important;
  border-bottom: 1px solid rgba(255,255,255,.22) !important;
}
html:root[data-theme="dark"] body #rvHeader{
  background: linear-gradient(180deg, rgba(9,78,166,.95) 0%, rgba(12,100,198,.92) 100%) !important;
  border-bottom-color: rgba(255,255,255,.14) !important;
}
/* 스크롤 중 — v184 가 성능을 위해 blur 를 끄는 그 순간, 배경이 거의 불투명해진다 */
html:root body.sg5-scrolling #rvHeader,
html:root[data-theme] body.sg5-scrolling #rvHeader,
html:root body.ap-scrolled #rvHeader,
html:root[data-theme] body.ap-scrolled #rvHeader{
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  background: linear-gradient(180deg, rgb(18,103,199) 0%, rgb(20,121,229) 100%) !important;
  box-shadow: 0 8px 22px rgba(9,40,80,.18) !important;
}
html:root[data-theme="dark"] body.sg5-scrolling #rvHeader,
html:root[data-theme="dark"] body.ap-scrolled #rvHeader{
  background: linear-gradient(180deg, rgb(7,62,132) 0%, rgb(9,80,164) 100%) !important;
}
@media (prefers-reduced-motion: reduce){
  .v256-toc:active, .v256-seg .v256-s{ transition: none !important; }
}
`;

  function injectCss() {
    var el = $('sg5V256NavCss');
    if (!el) { el = mk('style'); el.id = 'sg5V256NavCss'; (D.head || D.documentElement).appendChild(el); }
    if (el.getAttribute('data-v') !== 'v256') { el.textContent = CSS; el.setAttribute('data-v', 'v256'); }
  }

  /* ── 전체 목차 시트 ─────────────────────────────────────────────────────
     v246 의 '이 화면 목차'(#a246Sheet)는 지금 보이는 하위 화면의 제목 3~5개만
     담아, 칩 줄을 없앤 뒤에는 갈 곳이 사라진다. 그래서 같은 시트 문법
     (.a246-sheet · .a246-ch)으로 **이 탭의 모든 하위 화면과 섹션**을 담은
     시트를 따로 둔다. 항목을 누르면 하위 화면을 켜고 그 섹션으로 간다.
     ─────────────────────────────────────────────────────────────────────── */
  var TAB_NAME = { biz: '사업·계산', market: '시세·뉴스', docs: '소통', lounge: '소통', home: '홈 화면' };

  /* v246 목차 시트와 같은 문법으로 이름을 뽑는다 —
     눈썹(.section-kicker)이 있으면 그것, 없으면 제목에서 '앞 번호 · 마침표 앞부분'을 덜어낸다 */
  function cleanName(raw) {
    var s = String(raw || '').replace(/\s+/g, ' ').trim();
    s = s
      .replace(/\d{4}\.\s*\d{1,2}\.\s*\d{1,2}\.?/g, ' ')
      .replace(/\d{1,2}\.\s*\d{1,2}\.(\s*\d{1,2}\.?)?/g, ' ')
      .replace(/\([^)]*\)/g, ' ')
      .replace(/\d{1,2}일\s*전\s*확인/g, ' ')
      .replace(/확인|기준|업데이트/g, ' ')
      .replace(/^[0-9]{1,2}[.)]?\s*/, '')
      .replace(/\s*·\s*/g, ' · ')
      .replace(/\s{2,}/g, ' ')
      .replace(/^[·\s]+|[·\s]+$/g, '');
    var first = s.split(/\.\s*/)[0] || s;
    return first.replace(/[.·\s]+$/, '').trim();
  }

  function sectionTitle(sec) {
    var name = '';
    var kick = sec.querySelector('.section-kicker');
    if (kick) name = cleanName(kick.textContent);
    if (!name || name.length < 2) {
      var h2 = sec.querySelector('h2');
      if (h2) {
        var c = h2.cloneNode(true);
        ['.v226-kick', '.section-kicker', '.sc-eyebrow', '.v185-kicker', '.ig2-eyebrow'].forEach(function (sel) {
          var x = c.querySelector(sel);
          if (x) x.parentNode.removeChild(x);
        });
        name = cleanName(c.textContent);
      }
    }
    if (!name || name.length < 2) name = cleanName(sec.getAttribute('aria-label'));
    if (!name || /^[\d\s.,:()·~-]+$/.test(name)) return '';
    return name.slice(0, 34);
  }

  function tocModel() {
    var pane = qs('.rv-pane.is-active');
    if (!pane) return { tab: '', rows: [] };
    var tab = (pane.id || '').replace('pane-', '');
    var out = [];
    var subs = qsa(':scope > .rv-subpane', pane);
    if (subs.length) {
      subs.forEach(function (sp) {
        var secs = qsa(':scope > section[id], :scope > .rv-free[id], :scope > div[id^="sg5"]', sp);
        var items = secs.filter(function (x) { return x.tagName === 'SECTION' && x.id; });
        if (!items.length) return;
        out.push({ group: sp.getAttribute('aria-label') || sp.id });
        items.forEach(function (x) {
          var t = sectionTitle(x);
          if (t) out.push({ id: x.id, t: t });
        });
      });
    } else {
      /* v399 · 세그먼트가 없는 화면(홈)은 섹션만이 아니라 바로 아래 붙는 카드도 목차에 넣는다.
         (홈은 MY·오늘의 신문·입지·도보 카드가 모두 목차감이다 — 3차 UI/UX 5번) */
      qsa(':scope > section[id], :scope > .rv-free[id], :scope > div[id^="sg5"]', pane).forEach(function (x) {
        if (x.hasAttribute('hidden')) return;                    /* 숨어 있는 자리 */
        try { if (getComputedStyle(x).display === 'none') return; } catch (e) {}
        var t = sectionTitle(x);
        if (t) out.push({ id: x.id, t: t });
      });
    }
    return { tab: tab, rows: out };
  }

  function buildSheet() {
    if ($('v256Toc')) return $('v256Toc');
    var sheet = mk('div', 'a246-sheet');
    sheet.id = 'v256Toc';
    sheet.setAttribute('hidden', '');
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-labelledby', 'v256TocT');
    sheet.innerHTML = '<div class="a246-sheet-bg" data-v256toc-close="1"></div>'
      + '<div class="a246-sheet-card"><span class="a246-grab" aria-hidden="true"></span>'
      + '<div class="a246-sheet-h"><b id="v256TocT">이 화면 전체 목차</b>'
      + '<button type="button" class="a246-sheet-x" data-v256toc-close="1" aria-label="닫기">✕</button></div>'
      + '<div class="a246-sheet-list" id="v256TocList"></div></div>';
    D.body.appendChild(sheet);
    sheet.addEventListener('click', function (e) {
      if (!e.target.closest) return;
      if (e.target.closest('[data-v256toc-close]')) { closeSheet(); return; }
      var go = e.target.closest('[data-v256toc-go]');
      if (go) {
        var id = go.getAttribute('data-v256toc-go');
        closeSheet();
        setTimeout(function () {
          try { if (window.sg5JumpTo) { window.sg5JumpTo(id); return; } } catch (er) {}
          var el = $(id);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 180);
      }
    });
    D.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sheet.classList.contains('is-open')) closeSheet();
    });
    return sheet;
  }

  function openToc() {
    var sheet = buildSheet();
    var m = tocModel();
    var list = $('v256TocList');
    var title = $('v256TocT');
    var n = 0, html = '';
    m.rows.forEach(function (r) {
      if (r.group) { html += '<div class="sg5ix-grp">' + esc(r.group) + '</div>'; return; }
      n++;
      html += '<button type="button" class="a246-ch" data-v256toc-go="' + esc(r.id) + '">'
        + '<i>' + n + '</i><span>' + esc(r.t || r.id) + '</span></button>';
    });
    if (list) list.innerHTML = html || '<p class="a246-note">이 화면에는 목차로 쓸 섹션이 없습니다.</p>';
    if (title) title.textContent = (TAB_NAME[m.tab] || '이 화면') + ' 전체 목차 · ' + n + '개';
    /* v262 · 처음 만든 시트는 display:none → block 과 동시에 .is-open 이 붙어
       transition 이 시작될 '아래로 내려간 기준값'이 없었다 → 애니메이션 없이 툭 나타났다.
       닫힌 상태를 한 번 확정(offsetWidth)한 뒤 다음 프레임에 연다. */
    sheet.removeAttribute('hidden');
    sheet.classList.remove('is-open');
    void sheet.offsetWidth;
    var tok = (sheet.__v262tok = (sheet.__v262tok || 0) + 1);
    requestAnimationFrame(function () { if (sheet.__v262tok === tok) sheet.classList.add('is-open'); });
    return true;
  }

  function closeSheet() {
    var sheet = $('v256Toc');
    if (!sheet) return;
    sheet.__v262tok = (sheet.__v262tok || 0) + 1;
    sheet.classList.remove('is-open');
    setTimeout(function () { if (!sheet.classList.contains('is-open')) sheet.setAttribute('hidden', ''); }, 420);
  }

  function tocBtn() {
    var b = mk('button', 'v256-toc');
    b.type = 'button';
    b.setAttribute('aria-label', '이 화면 전체 목차 열기');
    b.innerHTML = ico('doc', 13) + '<span>목차</span>';
    b.addEventListener('click', function (e) {
      e.preventDefault();
      try { if (navigator.vibrate) navigator.vibrate(5); } catch (er) {}
      if (!safe('toc', openToc)) setTimeout(function () { safe('toc2', openToc); }, 300);
    });
    return b;
  }

  /* ── 세그먼트가 없는 화면: 칩 5개를 한 줄 세그먼트로 옮긴다 ───────────── */
  var DOC_CHIPS = [['busanEdu', '강의'], ['archive', '자료실'], ['v4meeting', '회의록'], ['v4poll', '투표'], ['faq', 'FAQ']];

  function buildSegRow(nav, tab) {
    if (nav.querySelector(':scope > .rv-subtabs')) return null;   /* 이미 세그먼트가 있으면 안 만든다 */
    if (nav.querySelector('.v256-seg')) return nav.querySelector('.v256-seg');
    var row = mk('div', 'v256-seg');
    row.setAttribute('role', 'tablist');
    row.setAttribute('aria-label', '이 화면 바로가기');
    var list = tab === 'docs' ? DOC_CHIPS : [];
    if (!list.length) {
      qsa('.v250-chip[data-v250-jump]', nav).forEach(function (c) {
        list.push([c.getAttribute('data-v250-jump'), (c.textContent || '').trim()]);
      });
    }
    list.forEach(function (pair) {
      var b = mk('button', 'v256-s');
      b.type = 'button';
      b.setAttribute('data-v256-jump', pair[0]);
      b.textContent = pair[1];
      b.addEventListener('click', function (e) {
        e.preventDefault();
        try { if (navigator.vibrate) navigator.vibrate(5); } catch (er) {}
        var chip = nav.querySelector('.v250-chip[data-v250-jump="' + pair[0] + '"]');
        if (chip) { chip.click(); return; }        /* 기존 점프 로직 그대로 재사용 */
        if (window.sg5JumpTo) { try { window.sg5JumpTo(pair[0]); return; } catch (er2) {} }
        var el = $(pair[0]);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      row.appendChild(b);
    });
    nav.insertBefore(row, nav.firstChild);
    return row;
  }

  /* 칩 스파이가 고른 칩(is-on)을 한 줄 세그먼트에 그대로 비춘다 */
  function syncSeg(nav) {
    var row = nav.querySelector('.v256-seg');
    if (!row) return;
    var on = nav.querySelector('.v250-chip.is-on');
    var id = on ? on.getAttribute('data-v250-jump') : '';
    if (!id) {
      var first = row.querySelector('.v256-s');
      id = first ? first.getAttribute('data-v256-jump') : '';
    }
    qsa('.v256-s', row).forEach(function (b) {
      var active = b.getAttribute('data-v256-jump') === id;
      b.classList.toggle('is-active', active);
      if (active) b.setAttribute('aria-selected', 'true');
      else b.removeAttribute('aria-selected');
    });
    /* 활성 칩이 화면 밖이면 따라간다 */
    var cur = row.querySelector('.v256-s.is-active');
    if (cur) {
      var cr = cur.getBoundingClientRect(), rr = row.getBoundingClientRect();
      if (cr.left < rr.left + 2) row.scrollLeft -= (rr.left + 2 - cr.left);
      else if (cr.right > rr.right - 2) row.scrollLeft += (cr.right - rr.right + 2);
    }
  }

  function dressPane(tab) {
    var pane = $('pane-' + tab);
    if (!pane) return;
    var nav = pane.querySelector('.v250-nav');
    if (!nav) {
      /* v399 · 홈은 서브탭 바가 없다 — '자주 쓰는 메뉴' 머리말 오른쪽에 같은 목차 버튼을 둔다.
         (지금까지 홈에서만 목차를 열 수 없어, 탭을 옳겨도 늘 '홈 기준'처럼 보였다) */
      if (tab === 'home' && !pane.querySelector('.v256-toc')) {
        var headR = pane.querySelector('#anQuick .an-quick-head-r');
        if (headR) {
          var hb = tocBtn();
          hb.className += ' v256-toc-home';
          headR.insertBefore(hb, headR.firstChild);
        }
      }
      return;
    }
    var subs = nav.querySelector(':scope > .rv-subtabs');
    if (subs && !nav.querySelector('.v256-toc')) {
      /* 세그먼트 줄 안에 목차 버튼을 붙이면 가로 스크롤에 묻히므로,
         같은 줄 오른쪽 끝(형제)에 둔다 — .v250-nav 가 flex 다 */
      nav.appendChild(tocBtn());
    } else if (!subs) {
      buildSegRow(nav, tab);
      if (!nav.querySelector('.v256-toc')) nav.appendChild(tocBtn());
    }
    syncSeg(nav);
  }

  function dressAll() {
    /* v273 — 전환 중에는 세그먼트 줄을 다시 만들지 않는다(끝나면 한 번) */
    if (window.SG5Smooth && SG5Smooth.pause(dressAll)) return;
    ['home', 'biz', 'market', 'docs', 'lounge'].forEach(function (t) { safe('pane:' + t, function () { dressPane(t); }); });
    measure();
  }

  /* 한 줄이 되면서 내비 높이가 줄었다 — 점프 착지 여백 변수도 다시 잰다 */
  function measure() {
    var active = qs('.rv-pane.is-active .v250-nav');
    var h = active ? Math.round(active.getBoundingClientRect().height) : 0;
    if (h > 0 && D.documentElement.style.getPropertyValue('--v250-nav-h') !== h + 'px') {
      D.documentElement.style.setProperty('--v250-nav-h', h + 'px');
    }
  }

  var raf = 0;
  function kick() {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      var active = qs('.rv-pane.is-active');
      if (!active) return;
      var tab = (active.id || '').replace('pane-', '');
      var nav = active.querySelector('.v250-nav');
      if (nav) safe('sync', function () { syncSeg(nav); });
      measure();
    });
  }

  function boot() {
    injectCss();
    dressAll();
    if (boot.w) return;
    boot.w = 1;
    window.addEventListener('scroll', kick, { passive: true });
    D.addEventListener('scroll', kick, { capture: true, passive: true });
    /* 탭·서브탭이 바뀌면 그 화면의 내비를 다시 정리 */
    D.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      if (!e.target.closest('.rv-tab, .rv-subtab, [data-tab], [data-go], [data-nav-action]')) return;
      setTimeout(function () { safe('redress', dressAll); }, 80);
      setTimeout(function () { safe('redress2', dressAll); }, 420);
    }, true);
    setInterval(function () { safe('tick', dressAll); }, 2000);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  [400, 1100, 2200, 4200, 7000].forEach(function (ms) { setTimeout(function () { safe('late', boot); }, ms); });
})();
