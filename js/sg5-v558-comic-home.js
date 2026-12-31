/* ============================================================================
   v558 · 홈 중간 '오늘의 4컷 만화' 카드 (#v558ComicHome)
   ────────────────────────────────────────────────────────────────────────────
   사용자 요청(2026-12-31): 홈 중간의 중복 '지도 / 통합 지도' 큰 프리뷰 카드를
   삭제하고, 그 자리에 최신 4컷 만화(이미지 + 제목 + 전체 보기 ›)를 넣는다.
     · 지도 기능 자체는 그대로 — 상단 4×2 메뉴의 `지도` 타일 · 하단 탭 `지도` ·
       #location 점프(→ 전체화면 지도) 모두 살아 있다. v312 는 진입 카드만 안 만든다.
     · 카드는 #location 섹션(흰 카드 · 라운드 20px) 안, '주변 아파트 시세' 위.
       #locSiteHeader('지도' 머리글)는 이 카드와 안 맞으므로 숨긴다.
     · 데이터: data/comics.json (맨 앞 = 최신 화, ep·date 내림차순으로 다시 정렬)
       → 없거나 로드 전이어도 깨지지 않는 안내 한 줄.
     · 누르면 window.sg5Comic.open(0) (v338 뷰어: 이전/다음 화 · 1분 상식) →
       아직 없으면 #news 로 이동.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5V558c) return;
  window.__sg5V558c = 1;

  var D = document, W = window;

  function $(id) { return D.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function dateLabel(iso) {
    var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return '';
    return m[1] + '. ' + Number(m[2]) + '. ' + Number(m[3]) + '.';
  }

  var CSS = `
/* 지도 진입 카드·머리글은 이 카드로 대체 (지도 기능은 그대로) */
html:root[data-theme] body #pane-home #location #locSiteHeader,
html:root[data-theme] body #pane-home #location #sg5MapEntry{display:none !important;}
html:root[data-theme] body #pane-home #location{border-radius:20px !important;}
#v558ComicHome{display:block;margin:0 0 12px;}
#v558ComicHome .v558c-h{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:36px;margin:0 0 8px;}
#v558ComicHome .v558c-k{display:inline-flex;align-items:center;gap:6px;font-size:17px;font-weight:900;letter-spacing:-.04em;line-height:1.2;color:var(--v545-ink,#1C1C1E);}
#v558ComicHome .v558c-k .ic{width:19px;height:19px;margin:0;color:var(--v545-blue,#3468D1);}
#v558ComicHome .v558c-all{display:inline-flex;align-items:center;gap:2px;min-height:36px;padding:0 2px;border:0;background:transparent;font-family:inherit;font-size:12.5px;font-weight:800;letter-spacing:-.02em;color:var(--v545-dim,#636366);cursor:pointer;white-space:nowrap;}
#v558ComicHome .v558c-all i{font-style:normal;font-weight:900;font-size:14px;transform:translateY(-1px);}
#v558ComicHome .v558c-body{display:block;width:100%;padding:0;border:0;background:transparent;font-family:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent;}
#v558ComicHome .v558c-img{position:relative;display:block;width:100%;height:clamp(190px,52vw,250px);overflow:hidden;border-radius:16px;background:#EAF1FA;border:1px solid var(--v545-hair,rgba(60,60,67,.10));}
#v558ComicHome .v558c-img img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 0%;user-select:none;-webkit-user-drag:none;}
#v558ComicHome .v558c-img::after{content:"";position:absolute;left:0;right:0;bottom:0;height:44px;background:linear-gradient(180deg,rgba(255,255,255,0),var(--v545-card,#fff));pointer-events:none;}
:root[data-theme="dark"] #v558ComicHome .v558c-img{background:#16233B;}
:root[data-theme="dark"] #v558ComicHome .v558c-img img{filter:brightness(.86) saturate(.94);}
:root[data-theme="dark"] #v558ComicHome .v558c-img::after{background:linear-gradient(180deg,rgba(28,28,30,0),var(--v545-card,#1C1C1E));}
#v558ComicHome .v558c-tx{display:block;padding:9px 2px 0;}
#v558ComicHome .v558c-meta{display:block;font-size:11.5px;font-weight:800;letter-spacing:-.01em;line-height:1.35;color:var(--v545-dim,#636366);}
#v558ComicHome .v558c-t{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:3px;font-size:16px;font-weight:900;letter-spacing:-.035em;line-height:1.34;color:var(--v545-ink,#1C1C1E);word-break:keep-all;}
#v558ComicHome .v558c-body:active .v558c-img{transform:scale(.99);}
#v558ComicHome .v558c-wait{display:flex;align-items:center;justify-content:center;min-height:120px;border-radius:16px;border:1px dashed var(--v545-line,rgba(60,60,67,.14));font-size:12.5px;font-weight:700;color:var(--v545-dim,#636366);}
`;

  function injectCss() {
    if ($('sg5V558cCss')) return;
    var st = D.createElement('style');
    st.id = 'sg5V558cCss';
    st.textContent = CSS;
    (D.head || D.documentElement).appendChild(st);
  }

  var S = { items: null, loading: false };

  function normalize(j) {
    if (!Array.isArray(j)) return [];
    var arr = j.filter(function (x) { return x && (x.image || x.title); });
    arr.sort(function (a, b) {
      var ea = Number(a.ep) || 0, eb = Number(b.ep) || 0;
      if (ea !== eb) return eb - ea;
      return String(b.date || '').localeCompare(String(a.date || ''));
    });
    return arr;
  }

  function load(cb) {
    if (S.items) { cb(S.items); return; }
    if (S.loading) return;
    S.loading = true;
    try {
      var api = W.sg5Comic;
      if (api && typeof api.episodes === 'function') {
        var e = api.episodes();
        if (e && e.length) { S.items = normalize(e); S.loading = false; cb(S.items); return; }
      }
    } catch (e0) {}
    fetch('data/comics.json', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; })
      .then(function (j) {
        S.loading = false;
        var list = normalize(j);
        if (list.length) S.items = list;
        cb(list);
      });
  }

  function headHtml() {
    return '<div class="v558c-h"><span class="v558c-k">' +
      '<svg class="ic" aria-hidden="true" focusable="false"><use href="#i-sparkle"></use></svg>오늘의 4컷 만화</span>' +
      '<button type="button" class="v558c-all" data-v558c-open="1" aria-label="오늘의 만화 전체 보기">전체 보기 <i aria-hidden="true">›</i></button></div>';
  }

  function cardHtml(item) {
    var parts = [];
    if (item.ep) parts.push('제' + item.ep + '화');
    if (item.panels > 0) parts.push(item.panels + '컷');
    if (dateLabel(item.date)) parts.push(dateLabel(item.date));
    if (item.topic) parts.push(item.topic);
    var meta = parts.join(' · ');
    return '<section id="v558ComicHome" aria-label="오늘의 4컷 만화">' + headHtml() +
      '<button type="button" class="v558c-body" data-v558c-open="1" aria-label="' + esc('오늘의 4컷 만화 — ' + (item.title || '') + ' 크게 보기') + '">' +
        '<span class="v558c-img"><img src="' + esc(item.image || '') + '" alt="" loading="lazy" decoding="async" onerror="this.style.display=\'none\'"></span>' +
        '<span class="v558c-tx"><span class="v558c-meta">' + esc(meta) + '</span>' +
        '<b class="v558c-t">' + esc(item.title || '오늘의 만화') + '</b></span>' +
      '</button></section>';
  }

  function waitingHtml() {
    return '<section id="v558ComicHome" aria-label="오늘의 4컷 만화">' + headHtml() +
      '<div class="v558c-wait">오늘의 만화를 불러오는 중입니다…</div></section>';
  }

  function slot() {
    var sec = $('location');
    if (!sec) return null;
    return { sec: sec, ref: sec.querySelector('.rg-apt') };
  }

  function paint() {
    var s = slot();
    if (!s) return;
    var cur = $('v558ComicHome');
    if (cur && cur.__v558cState === 'done') { if (s.sec.contains(cur)) return; }
    load(function (list) {
      var st = slot();
      if (!st) return;
      var old = $('v558ComicHome');
      if (!list || !list.length) {
        if (old && old.__v558cState === 'wait') return;
        var tw = D.createElement('div');
        tw.innerHTML = waitingHtml();
        var nw = tw.firstChild; nw.__v558cState = 'wait';
        if (old && old.parentNode) old.parentNode.replaceChild(nw, old);
        else st.sec.insertBefore(nw, st.ref || null);
        return;
      }
      var tmp = D.createElement('div');
      tmp.innerHTML = cardHtml(list[0]);
      var node = tmp.firstChild;
      node.__v558cState = 'done';
      if (old && old.parentNode) old.parentNode.replaceChild(node, old);
      else st.sec.insertBefore(node, st.ref || null);
    });
  }

  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var b = t.closest('[data-v558c-open]');
    if (!b) return;
    e.preventDefault();
    try {
      if (W.sg5Comic && typeof W.sg5Comic.open === 'function') { W.sg5Comic.open(0); return; }
    } catch (e0) {}
    if (typeof W.sg5JumpTo === 'function') W.sg5JumpTo('news');
  });

  function tick() {
    injectCss();
    paint();
  }
  function start() {
    tick();
    [0, 150, 500, 1200, 2400, 4200, 7000, 10000].forEach(function (ms) { setTimeout(tick, ms); });
    var loc = $('location');
    if (loc && W.MutationObserver) {
      try {
        new W.MutationObserver(function () {
          var c = $('v558ComicHome');
          if (!c || !loc.contains(c)) tick();
        }).observe(loc, { childList: true });
      } catch (e) {}
    }
    D.addEventListener('visibilitychange', function () { if (!D.hidden) tick(); });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
})();
