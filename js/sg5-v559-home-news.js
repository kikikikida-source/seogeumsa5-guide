/* ============================================================================
   v559 · 홈 '내 리포트' 자리 개편 — 큰 내 집 리포트 → 오늘의 신문 카드
   ────────────────────────────────────────────────────────────────────────────
   사용자 요청(2026-12-31): 홈 2열 D-7/4/8 카드 바로 아래에 있던 큰
   `MY 서금사5 · 내 집 리포트`(#myReport)를 그 자리에서 빼고, 그 자리에
   `오늘의 신문` 카드(#v559NewsCard)를 둔다.
     · 오늘의 신문 카드 — 당일 날짜 · 부산 날씨·대기질 요약 · 주요 분야
       헤드라인 3줄(눌러서 기사 열기 — openNewsModal) · `오늘의 신문 전체 보기 ›`
       (sg5JumpTo('news') — 기존 오늘의 신문 지면).
       값은 이미 렌더된 지면(#newsPaperRoot 의 .np-wcard · .np-date)과
       window._SG5_NEWS_ALL_SECTIONS 에서 읽는다 — 새 요청·새 데이터 없음.
     · 내 집 리포트(#myReport)는 지우지 않는다 — 홈에서는 CSS 로 숨기고,
       `내 리포트 전체 ›`(data-v545-go="myReport") → sg5JumpTo('myReport') 를
       가로채 시트(#v545MySlot.v559-open)로 띄운다. DOM 은 옮기지 않는다
       (v504·v546 이 #myReport 를 수시로 제자리에 다시 끼워 넣기 때문).
       계산·내 조건 수정·카톡 공유·표 펼치기 전부 그대로 동작.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5V559n) return;
  window.__sg5V559n = 1;

  var D = document, W = window;

  function $(id) { return D.getElementById(id); }
  function txt(n) { return n ? String(n.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  var WG = ['일', '월', '화', '수', '목', '금', '토'];
  function todayLabel() {
    var d = new Date();
    return d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + ' (' + WG[d.getDay()] + ')';
  }

  /* ── 스타일 ─────────────────────────────────────────────────────────── */
  var CSS = `
/* ① 홈에서 큰 내 집 리포트는 숨긴다 — 아래 시트(.v559-open) 안에서만 보인다 */
html:root[data-theme] body #pane-home #myReport{display:none !important;}
html:root[data-theme] body #pane-home #v545MySlot:not(.v559-open){display:none !important;}

/* ② 오늘의 신문 카드 — 1안과 같은 흰 카드(라운드 20px) · iOS 파스텔 */
#v559NewsCard{display:block;margin:10px 0 0;padding:12px 14px 4px;border-radius:20px;background:var(--v545-card,#fff);border:1px solid var(--v545-hair,rgba(60,60,67,.10));box-shadow:var(--v545-shadow,0 1px 2px rgba(0,0,0,.03),0 4px 14px rgba(0,0,0,.04));}
#v559NewsCard .v559n-top{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:28px;}
#v559NewsCard .v559n-h{display:inline-flex;align-items:center;gap:6px;min-width:0;}
#v559NewsCard .v559n-ic{width:19px;height:19px;flex:0 0 auto;margin:0;color:var(--v545-blue,#3468D1);}
#v559NewsCard .v559n-h h3{margin:0;font-size:17px;font-weight:900;letter-spacing:-.04em;line-height:1.2;color:var(--v545-ink,#1C1C1E);white-space:nowrap;}
#v559NewsCard .v559n-date{flex:0 0 auto;font-size:12px;font-weight:800;letter-spacing:-.01em;color:var(--v545-dim,#636366);white-space:nowrap;font-variant-numeric:tabular-nums;}
#v559NewsCard .v559n-wx{display:flex;align-items:center;flex-wrap:wrap;gap:5px 6px;margin:8px 0 0;padding:8px 10px;border-radius:14px;background:var(--v545-tile,#F4F5F7);}
#v559NewsCard .v559n-wx-t{font-size:15px;font-weight:900;letter-spacing:-.03em;line-height:1.2;color:var(--v545-ink,#1C1C1E);font-variant-numeric:tabular-nums;white-space:nowrap;}
#v559NewsCard .v559n-wx-c{font-size:12.5px;font-weight:800;letter-spacing:-.02em;line-height:1.2;color:var(--v545-sub,#48484A);white-space:nowrap;}
#v559NewsCard .v559n-wx-b{display:inline-flex;align-items:center;min-height:22px;padding:0 8px;border-radius:999px;background:rgba(59,74,99,.10);color:var(--v545-sub,#48484A);font-size:11px;font-weight:800;letter-spacing:-.02em;line-height:1;white-space:nowrap;}
#v559NewsCard .v559n-wx-b.g-good{background:#E8F7F0;color:#1B7A50;}
#v559NewsCard .v559n-wx-b.g-mid{background:#EBF3FF;color:#2A61C4;}
#v559NewsCard .v559n-wx-b.g-bad,#v559NewsCard .v559n-wx-b.g-worst{background:#FDEEF2;color:#BA3458;}
:root[data-theme="dark"] #v559NewsCard .v559n-wx-b.g-good{background:rgba(110,231,183,.18);color:#6EE7B7;}
:root[data-theme="dark"] #v559NewsCard .v559n-wx-b.g-mid{background:rgba(147,197,253,.18);color:#93C5FD;}
:root[data-theme="dark"] #v559NewsCard .v559n-wx-b.g-bad,:root[data-theme="dark"] #v559NewsCard .v559n-wx-b.g-worst{background:rgba(253,164,175,.18);color:#FDA4AF;}
#v559NewsCard .v559n-list{display:flex;flex-direction:column;margin:4px 0 0;}
#v559NewsCard .v559n-li{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;min-height:44px;padding:9px 0;border:0;border-top:1px solid var(--v545-line,rgba(60,60,67,.10));background:transparent;font-family:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent;}
#v559NewsCard .v559n-li:first-child{border-top:0;}
#v559NewsCard .v559n-k{font-size:11px;font-weight:800;letter-spacing:-.01em;line-height:1.3;color:var(--v545-blue,#3468D1);}
#v559NewsCard .v559n-t{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:14.5px;font-weight:800;letter-spacing:-.035em;line-height:1.36;color:var(--v545-ink,#1C1C1E);word-break:keep-all;}
#v559NewsCard .v559n-li:active .v559n-t{opacity:.72;}
#v559NewsCard .v559n-all{display:flex;align-items:center;justify-content:center;gap:4px;width:100%;min-height:42px;margin:2px 0 0;padding:0;border:0;border-top:1px solid var(--v545-line,rgba(60,60,67,.10));background:transparent;font-family:inherit;font-size:13px;font-weight:800;letter-spacing:-.02em;color:var(--v545-link,#3468D1);cursor:pointer;}
#v559NewsCard .v559n-all i{font-style:normal;font-weight:900;}
#v559NewsCard .v559n-wait{padding:12px 0 14px;font-size:12.5px;font-weight:700;color:var(--v545-dim,#636366);}

/* ③ 내 집 리포트 시트 — #v545MySlot 이 그대로 화면 아래 시트가 된다 */
html:root[data-theme] body #v545MySlot.v559-open{position:fixed !important;left:0;right:0;top:0;bottom:0;z-index:9600;display:flex !important;flex-direction:column;justify-content:flex-end;align-items:center;background:rgba(10,18,34,.46);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);}
#v545MySlot .v559ms-top{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;max-width:520px;min-height:52px;padding:4px 6px 0 18px;box-sizing:border-box;border-radius:22px 22px 0 0;background:var(--v545-card,#fff);}
#v545MySlot .v559ms-top b{font-size:17px;font-weight:900;letter-spacing:-.03em;color:var(--v545-ink,#1C1C1E);}
#v545MySlot .v559ms-x{width:44px;height:44px;padding:0;border:0;border-radius:50%;background:var(--v545-tile,#F4F5F7);color:var(--v545-dim,#636366);font-family:inherit;font-size:16px;font-weight:900;line-height:1;cursor:pointer;}
html:root[data-theme] body #v545MySlot.v559-open #myReport{display:block !important;width:100%;max-width:520px;max-height:calc(100vh - 96px);max-height:calc(100dvh - 96px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;margin:0 !important;border-radius:0 !important;border-left:0 !important;border-right:0 !important;border-bottom:0 !important;box-shadow:none !important;padding-bottom:calc(18px + env(safe-area-inset-bottom,0px)) !important;}
html.v559-noscroll,html.v559-noscroll body{overflow:hidden !important;}
/* #v545MySlot 은 #rvApp(z:1) 안이라, 시트를 연 동안에는 #rvApp 을 올려 하단 탭바(z:9000)·머리글 위에 시트가 온다 */
html.v559-noscroll #rvApp{z-index:9999 !important;}
`;

  function injectCss() {
    if ($('sg5V559nCss')) return;
    var st = D.createElement('style');
    st.id = 'sg5V559nCss';
    st.textContent = CSS;
    (D.head || D.documentElement).appendChild(st);
  }

  /* ── 데이터 — 이미 렌더된 오늘의 지면에서 읽는다 ───────────────────── */
  function readDate() {
    var el = D.querySelector('#newsPaperRoot .np-date');
    if (el) {
      var sp = el.querySelectorAll('span');
      for (var i = sp.length - 1; i >= 0; i--) {
        var t = txt(sp[i]);
        if (/\d{4}\.\s*\d{1,2}\.\s*\d{1,2}/.test(t)) return t;
      }
    }
    return todayLabel();
  }

  function readWeather() {
    var card = D.querySelector('#newsPaperRoot .np-wcard');
    if (!card) return null;
    var temp = txt(card.querySelector('.np-wtemp'));
    var cond = txt(card.querySelector('.np-wcond'));
    var badges = [].slice.call(card.querySelectorAll('.np-badge')).map(function (b) {
      var t = txt(b);
      if (!t) return null;
      var m = String(b.className || '').match(/g-(good|mid|bad|worst)/);
      return { t: t, g: m ? m[1] : '' };
    }).filter(function (b) { return b && /좋음|보통|나쁨|%/.test(b.t); });
    if (!temp && !cond) return null;
    return { temp: temp, cond: cond, badges: badges };
  }

  /* 주요 분야 헤드라인 3줄 — 지면 순서(부동산·사회 → 경제 → 산업 …)의 각 분야 첫 기사.
     idx 는 NEWS_ITEMS 평탄 인덱스(=_SG5_NEWS_ALL_SECTIONS 를 그대로 편 순서)라 openNewsModal(idx) 와 맞는다. */
  function pickNews() {
    var secs = W._SG5_NEWS_ALL_SECTIONS;
    var live = !!(secs && secs.length);
    if (!live) secs = (W.SG5_NEWS_TODAY && W.SG5_NEWS_TODAY.sections) || [];
    var out = [], idx = 0;
    (secs || []).forEach(function (s) {
      var nm = (s && s.name) || '';
      var items = (s && s.items) || [];
      var first = null;
      items.forEach(function (it) {
        if (it && it.title) {
          if (!first) first = { title: it.title, cat: it.categoryName || nm, idx: idx };
          idx++;
        }
      });
      if (first && out.length < 3) out.push(first);
    });
    return { list: out, live: live };
  }

  var lastSig = '';
  function paint(force) {
    var card = $('v559NewsCard');
    if (!card) return;
    var data = { date: readDate(), wx: readWeather(), pk: pickNews() };
    var sig = JSON.stringify(data);
    if (!force && sig === lastSig) return;
    lastSig = sig;
    var h = '';
    h += '<div class="v559n-top"><div class="v559n-h">' +
      '<svg class="v559n-ic" aria-hidden="true" focusable="false"><use href="#i-news"></use></svg>' +
      '<h3 id="v559nT">오늘의 신문</h3></div>' +
      '<span class="v559n-date">' + esc(data.date) + '</span></div>';
    if (data.wx) {
      h += '<div class="v559n-wx" role="group" aria-label="부산 날씨·대기질 요약">';
      if (data.wx.temp) h += '<span class="v559n-wx-t">' + esc(data.wx.temp) + '</span>';
      if (data.wx.cond) h += '<span class="v559n-wx-c">' + esc(data.wx.cond) + '</span>';
      data.wx.badges.forEach(function (b) {
        h += '<span class="v559n-wx-b' + (b.g ? ' g-' + b.g : '') + '">' + esc(b.t) + '</span>';
      });
      h += '</div>';
    }
    if (data.pk.list.length) {
      h += '<div class="v559n-list">' + data.pk.list.map(function (it) {
        var act = data.pk.live ? ' data-v559-ni="' + it.idx + '"' : ' data-v559-all="1"';
        return '<button type="button" class="v559n-li"' + act + ' aria-label="' + esc(it.title) + ' — 기사 열기">' +
          '<span class="v559n-k">' + esc(it.cat) + '</span>' +
          '<b class="v559n-t">' + esc(it.title) + '</b></button>';
      }).join('') + '</div>';
    } else {
      h += '<div class="v559n-wait">오늘 지면을 불러오는 중입니다…</div>';
    }
    h += '<button type="button" class="v559n-all" data-v559-all="1">오늘의 신문 전체 보기 <i aria-hidden="true">›</i></button>';
    card.innerHTML = h;
  }

  /* ── 자리 — #v545SecMy 안, #v545SchedSlot(D-7/4/8) 바로 아래 ─────────── */
  function ensureCard() {
    var sec = $('v545SecMy');
    if (!sec) return;
    var card = $('v559NewsCard');
    if (!card) {
      card = D.createElement('section');
      card.id = 'v559NewsCard';
      card.className = 'v559n';
      card.setAttribute('aria-labelledby', 'v559nT');
      card.innerHTML = '<div class="v559n-wait">오늘 지면을 불러오는 중입니다…</div>';
    }
    var sched = $('v545SchedSlot');
    if (sched && sched.parentNode === sec) {
      if (card.previousElementSibling !== sched) sec.insertBefore(card, sched.nextSibling);
    } else if (card.parentNode !== sec) {
      sec.appendChild(card);
    }
  }

  /* ── 내 집 리포트 시트 ─────────────────────────────────────────────── */
  function ensureBar() {
    var slot = $('v545MySlot');
    if (!slot) return null;
    var bar = slot.querySelector('.v559ms-top');
    if (!bar) {
      bar = D.createElement('div');
      bar.className = 'v559ms-top';
      bar.innerHTML = '<b>내 집 리포트</b><button type="button" class="v559ms-x" data-v559-myclose aria-label="내 집 리포트 닫기">✕</button>';
      slot.insertBefore(bar, slot.firstChild);
    } else if (slot.firstElementChild !== bar) {
      slot.insertBefore(bar, slot.firstChild);
    }
    return bar;
  }
  function isOpen() {
    var s = $('v545MySlot');
    return !!(s && s.classList.contains('v559-open'));
  }
  function openMy() {
    var slot = $('v545MySlot'), mr = $('myReport');
    if (!slot || !mr) return;
    var bar = ensureBar();
    if (mr.parentNode !== slot) slot.insertBefore(mr, bar ? bar.nextSibling : slot.firstChild);
    else if (bar && mr.previousElementSibling !== bar) slot.insertBefore(mr, bar.nextSibling);
    slot.classList.add('v559-open');
    D.documentElement.classList.add('v559-noscroll');
    slot.setAttribute('role', 'dialog');
    slot.setAttribute('aria-modal', 'true');
    slot.setAttribute('aria-label', '내 집 리포트');
    try { W.sg5Haptic && W.sg5Haptic('light'); } catch (e) {}
    var x = slot.querySelector('[data-v559-myclose]');
    if (x) { try { x.focus({ preventScroll: true }); } catch (e) {} }
  }
  function closeMy() {
    var slot = $('v545MySlot');
    if (!slot || !slot.classList.contains('v559-open')) return;
    slot.classList.remove('v559-open');
    slot.removeAttribute('role');
    slot.removeAttribute('aria-modal');
    slot.removeAttribute('aria-label');
    D.documentElement.classList.remove('v559-noscroll');
  }

  /* `내 리포트 전체 ›`(data-v545-go="myReport") → v546 goTarget → sg5JumpTo('myReport') 를
     가로채 시트를 연다. 내 집 리포트로 가는 모든 길(전체 메뉴 시트 포함)이 같은 문을 쓴다. */
  function hookJump() {
    if (typeof W.sg5JumpTo !== 'function') return;
    if (W.sg5JumpTo.__v559) return;
    var orig = W.sg5JumpTo;
    var wrapper = function (id, opts) {
      if (id === 'myReport' && $('myReport')) { openMy(); return false; }
      return orig.apply(this, arguments);
    };
    wrapper.__v559 = 1;
    W.sg5JumpTo = wrapper;
    try { if (W.rvJumpTo === orig) W.rvJumpTo = wrapper; } catch (e) {}
  }

  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-v559-myclose]')) { e.preventDefault(); closeMy(); return; }
    var slot = $('v545MySlot');
    if (slot && slot.classList.contains('v559-open') && t === slot) { closeMy(); return; }
    var ni = t.closest('[data-v559-ni]');
    if (ni) {
      e.preventDefault();
      var i = Number(ni.getAttribute('data-v559-ni'));
      if (isFinite(i) && typeof W.openNewsModal === 'function') {
        try { W.openNewsModal(i); return; } catch (er) {}
      }
      if (typeof W.sg5JumpTo === 'function') W.sg5JumpTo('news');
      return;
    }
    if (t.closest('[data-v559-all]')) {
      e.preventDefault();
      if (typeof W.sg5JumpTo === 'function') W.sg5JumpTo('news');
      return;
    }
    /* 시트 안에서 다른 계산기·섹션으로 가는 버튼을 누르면 시트를 먼저 닫는다 */
    if (slot && slot.classList.contains('v559-open') && t.closest('#myReport')) {
      var nav = t.closest('.myr-d-go,[data-go],[data-v545-go],a[href^="#"]');
      if (nav) closeMy();
    }
  }, false);

  D.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen()) closeMy();
  });
  W.addEventListener('popstate', function () { closeMy(); });
  W.addEventListener('hashchange', function () { closeMy(); });

  function tick() {
    injectCss();
    hookJump();
    ensureCard();
    paint();
    if (isOpen()) ensureBar();
  }

  function start() {
    tick();
    [0, 80, 220, 500, 1000, 1800, 2800, 4200, 6200, 8800].forEach(function (ms) { setTimeout(tick, ms); });
    var nr = $('newsPaperRoot');
    if (nr && W.MutationObserver) {
      try { new W.MutationObserver(function () { paint(); }).observe(nr, { childList: true }); } catch (e) {}
    }
    var sec = $('v545SecMy');
    if (sec && W.MutationObserver) {
      try { new W.MutationObserver(function () { ensureCard(); }).observe(sec, { childList: true }); } catch (e) {}
    }
    D.addEventListener('visibilitychange', function () { if (!D.hidden) tick(); });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
})();
