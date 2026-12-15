/* ══════════════════════════════════════════════════════════════════════════
   v382 · 시세 '전체' 탭 = 오늘 요약 한 장
   ─ 문제: '전체'를 누르면 mkt-news(10,501) + mkt-deal(8,104) + mkt-sale(2,114) 세 패널이
     동시에 is-active 로 이어 붙어 20,817~26,900px(카드 25~32장)가 됐다. 같은 카드가
     서브탭에도 그대로 있어 '전체'는 사실상 중복 뷰였고, 주제가 바뀌는 표지도 없었다.
   ─ 바꾼 것: '전체' = 요약 1장(금정구 시황 · 최근 신고 실거래 · 오늘의 머리기사 + 서브탭 이동).
     긴 본문은 각 서브탭을 눌렀을 때만 연다(index.html 의 sg5ApplySub 가 data-all-panel 을 먼저 본다).
   ─ 숫자·기사는 새로 만들지 않고, 이미 화면에 렌더된 실제 값(실거래 피드·신문 지면·옆 동네 속보)만
     그대로 옮겨 적는다. 값이 아직 없으면 그 줄은 넣지 않는다(0·'확인 중' 같은 빈 값을 지어내지 않는다).
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var D = document, W = window;
  var BODY = null, rendered = 0;

  var CSS = [
    '.mktA .section-desc{margin-bottom:14px}',
    '.mktA-wait{margin:8px 0 0;font-size:.72rem;font-weight:700;color:var(--muted,#6b7789)}',

    '.mktA-card{margin-top:10px;padding:13px 14px 12px;border-radius:16px;',
    '  background:var(--card,#fff);border:1px solid var(--border-soft,rgba(15,23,42,.08));',
    '  box-shadow:0 1px 2px rgba(16,24,40,.04),0 8px 20px -14px rgba(16,24,40,.28)}',
    '.mktA-card:first-child{margin-top:0}',
    '.mktA-h{display:flex;align-items:center;gap:8px;margin-bottom:9px}',
    '.mktA-h b{font-size:.86rem;font-weight:900;letter-spacing:-.03em;color:var(--ink,#0f172a)}',
    '.mktA-h .mktA-badge{font-size:.6rem;font-weight:800;letter-spacing:-.02em;padding:2px 7px;',
    '  border-radius:999px;background:var(--card-tint,#f3f6fb);color:var(--muted,#5c6b80)}',
    '.mktA-h a,.mktA-h button{margin-left:auto;font-size:.68rem;font-weight:800;letter-spacing:-.03em;',
    '  color:var(--blue,#1375ca);background:none;border:0;padding:6px 2px;cursor:pointer;white-space:nowrap}',

    '.mktA-chips{display:flex;flex-wrap:wrap;gap:6px}',
    '.mktA-chip{display:inline-flex;align-items:baseline;gap:4px;padding:6px 10px;border-radius:10px;',
    '  background:var(--card-tint,#f4f7fc);font-size:.64rem;font-weight:700;color:var(--muted,#5c6b80);',
    '  letter-spacing:-.02em;white-space:nowrap}',
    '.mktA-chip b{font-size:.74rem;font-weight:900;color:var(--ink,#0f172a);font-variant-numeric:tabular-nums}',
    '.mktA-chip.live b{color:#0b7b45}',

    '.mktA-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}',
    '.mktA-row{display:flex;align-items:flex-start;gap:9px;padding:9px 0;border-top:1px solid var(--border-soft,rgba(15,23,42,.07))}',
    '.mktA-row:first-child{border-top:0;padding-top:2px}',
    '.mktA-row .n{flex:none;width:18px;font-size:.66rem;font-weight:900;color:var(--muted,#94a3b8);',
    '  font-variant-numeric:tabular-nums;line-height:1.5}',
    '.mktA-row .tx{min-width:0;flex:1 1 auto}',
    '.mktA-row .tx b{display:block;font-size:.74rem;font-weight:800;letter-spacing:-.03em;color:var(--ink,#0f172a);',
    '  line-height:1.42;word-break:keep-all;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.mktA-row .tx span{display:block;margin-top:2px;font-size:.62rem;font-weight:700;color:var(--muted,#7a8798);',
    '  letter-spacing:-.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.mktA-row .v{flex:none;font-size:.72rem;font-weight:900;color:var(--ink,#0f172a);letter-spacing:-.02em;',
    '  font-variant-numeric:tabular-nums;white-space:nowrap;padding-top:1px}',
    '.mktA-row .v em{display:block;font-style:normal;font-size:.6rem;font-weight:800;color:var(--muted,#7a8798);text-align:right}',
    '.mktA-row .tag{display:inline-block;margin-right:4px;padding:1px 5px;border-radius:5px;',
    '  font-size:.58rem;font-weight:900;letter-spacing:-.02em;background:#eef4ff;color:#1553c0;vertical-align:1px}',
    '.mktA-row .tag.sale{background:#eaf7ef;color:#0b7b45}',

    '.mktA-go{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-top:14px}',
    '.mktA-go button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;',
    '  min-height:56px;padding:9px 4px;border-radius:14px;border:1px solid var(--border-soft,rgba(15,23,42,.1));',
    '  background:var(--card,#fff);cursor:pointer;box-shadow:0 1px 2px rgba(16,24,40,.04)}',
    '.mktA-go button:active{transform:scale(.975)}',
    '.mktA-go b{font-size:.7rem;font-weight:900;letter-spacing:-.03em;color:var(--ink,#0f172a);white-space:nowrap}',
    '.mktA-go span{font-size:.58rem;font-weight:700;color:var(--muted,#7a8798);letter-spacing:-.02em}',
    '.mktA-foot{margin:10px 0 0;font-size:.6rem;font-weight:600;color:var(--muted,#8a97a8);line-height:1.5}',
    ':root[data-theme="dark"] .mktA-card{background:#131c2c;border-color:rgba(255,255,255,.09)}',
    ':root[data-theme="dark"] .mktA-chip{background:#1a2438}',
    ':root[data-theme="dark"] .mktA-go button{background:#131c2c;border-color:rgba(255,255,255,.09)}',
    ':root[data-theme="dark"] .mktA-row .tag{background:#16233a;color:#8fc0ff}',
    ':root[data-theme="dark"] .mktA-row .tag.sale{background:#12291c;color:#6ee7a8}'
  ].join('\n');

  function injectCss() {
    if (D.getElementById('sg5V382MktCss')) return;
    var s = D.createElement('style');
    s.id = 'sg5V382MktCss';
    s.textContent = CSS;
    (D.head || D.documentElement).appendChild(s);
  }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function $(id) { return D.getElementById(id); }
  function txt(id) {
    var el = $(id);
    return el ? String(el.textContent || '').trim() : '';
  }
  function priceVal(s) {
    if (typeof W.sg5PriceToManwon === 'function') {
      try { return W.sg5PriceToManwon(s); } catch (e) {}
    }
    return 0;
  }

  /* ── ① 금정구 시황 (실거래 카드의 확인일·건수·평균·최고가 칩을 그대로 옮긴다) ── */
  function chipsHtml() {
    var out = '';
    var asof = txt('dlAsOf');
    var cnt = txt('dlMonthCount');
    var avg = txt('dlMonthAvg');
    var max = txt('dlMonthMax');
    if (asof) out += '<span class="mktA-chip live">확인일 <b>' + esc(asof) + '</b></span>';
    if (cnt) out += '<span class="mktA-chip">금정구 매매 <b>' + esc(cnt) + '건</b></span>';
    if (avg) out += '<span class="mktA-chip">평균 <b>' + esc(avg) + '</b></span>';
    if (max) out += '<span class="mktA-chip">최고가 <b>' + esc(max) + '</b></span>';
    return out ? '<div class="mktA-chips">' + out + '</div>' : '';
  }

  /* ── ② 최근 신고 실거래 3건 (분양권이 있으면 먼저, 그 안에서 금액 순) ── */
  function dealRows() {
    var items = (W.__sg5DailyItems && W.__sg5DailyItems.length) ? W.__sg5DailyItems.slice() : [];
    if (!items.length) {
      /* 데이터 변수보다 화면이 먼저일 때 — 렌더된 행에서 읽는다 */
      var nodes = D.querySelectorAll('#dlFeed .dl-tx');
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        var tg = n.querySelector('.dl-tags .dl-tag');
        items.push({
          name: (n.querySelector('.dl-tx-name') || {}).textContent || '',
          price: (n.querySelector('.dl-tx-price') || {}).textContent || '',
          type: tg ? tg.textContent : '',
          dong: ((n.querySelector('.dl-tx-meta') || {}).textContent || '').split('·')[0] || ''
        });
      }
    }
    if (!items.length) return { html: '', kwon: false };
    function isKwon(it) { return /분양권/.test(String((it && (it.type || it.tag)) || '')); }
    items.sort(function (a, b) {
      var ka = isKwon(a) ? 0 : 1, kb = isKwon(b) ? 0 : 1;
      if (ka !== kb) return ka - kb;
      return priceVal(b && b.price) - priceVal(a && a.price);
    });
    var top = items.slice(0, 3);
    var kwon = top.some(isKwon);
    var h = '';
    top.forEach(function (it, i) {
      if (!it || !it.name) return;
      var meta = [];
      if (it.dong) meta.push(String(it.dong).trim());
      if (it.area) {
        meta.push(String(it.area).trim()
          .replace(/^전용\s*/, '')
          .replace(/\([^)]*평\)/, '')
          .replace(/\s+/g, ''));
      }
      if (it.date) meta.push(String(it.date).trim().replace(/^\d{4}\./, ''));
      var type = String(it.type || it.tag || '').trim();
      var tagCls = /분양권/.test(type) ? 'tag' : 'tag sale';
      h += '<li class="mktA-row">'
        + '<span class="n">' + (i + 1) + '</span>'
        + '<span class="tx"><b>' + (type ? '<i class="' + tagCls + '">' + esc(type) + '</i>' : '') + esc(it.name) + '</b>'
        + (meta.length ? '<span>' + esc(meta.join(' · ')) + '</span>' : '') + '</span>'
        + '<span class="v">' + esc(it.price || '') + '</span>'
        + '</li>';
    });
    return { html: h ? '<ul class="mktA-list">' + h + '</ul>' : '', kwon: kwon };
  }

  /* ── ③ 오늘의 머리기사 3건 (+ 옆 동네 속보 1줄) ── */
  function newsHtml() {
    var heads = [];
    var nodes = D.querySelectorAll('#newsPaperRoot .np-item .np-hl');
    for (var i = 0; i < nodes.length && heads.length < 3; i++) {
      var t = String(nodes[i].textContent || '').trim();
      if (t) heads.push(t);
    }
    /* 신문이 아직 안 그려졌으면 데이터에서 */
    if (!heads.length && W.NEWS_ITEMS && W.NEWS_ITEMS.length) {
      for (var k = 0; k < W.NEWS_ITEMS.length && heads.length < 3; k++) {
        var tt = String(W.NEWS_ITEMS[k] && W.NEWS_ITEMS[k].title || '').trim();
        if (tt) heads.push(tt);
      }
    }
    if (!heads.length) return '';
    var h = '<ul class="mktA-list">';
    heads.forEach(function (t, i) {
      h += '<li class="mktA-row"><span class="n">' + (i + 1) + '</span>'
        + '<span class="tx"><b>' + esc(t) + '</b></span></li>';
    });
    h += '</ul>';
    var nb = D.querySelector('#dlTimeline .dl-tl-title');
    var nbTxt = nb ? String(nb.textContent || '').trim() : '';
    if (nbTxt) {
      h += '<ul class="mktA-list"><li class="mktA-row">'
        + '<span class="tx"><b><i class="tag">속보</i>' + esc(nbTxt) + '</b></span></li></ul>';
    }
    return h;
  }

  var GO = [
    ['mkt-deal', '실거래·전국매물', '시세·그래프'],
    ['mkt-news', '뉴스·속보', '지면·속보'],
    ['mkt-sale', '분양·빅데이터', '분양 캘린더']
  ];

  function render(force) {
    var body = $('mktAllBody');
    if (!body) return;
    BODY = body;
    var c = chipsHtml(), deal = dealRows(), n = newsHtml();
    var d = deal.html, dKwon = deal.kwon;
    if (!c && !d && !n) return;                     /* 아직 아무 값도 없으면 그대로 둔다 */
    var sig = c.length + '|' + d.length + '|' + n.length + '|' + (dKwon ? 'k' : 'm') + '|' + (d + n).slice(0, 200);
    if (!force && body.getAttribute('data-sig') === sig) return;
    body.setAttribute('data-sig', sig);

    var h = '';
    if (c) {
      h += '<div class="mktA-card"><div class="mktA-h"><b>금정구 시황</b>'
        + '<span class="mktA-badge">실거래 기준</span>'
        + '<a href="javascript:void(0)" data-mkt-go="mkt-deal">전체 ›</a></div>' + c + '</div>';
    }
    if (d) {
      h += '<div class="mktA-card"><div class="mktA-h"><b>' + (dKwon ? '최신 분양권·실거래' : '최근 신고 실거래') + '</b>'
        + '<span class="mktA-badge">' + (dKwon ? '분양권 먼저' : '최근 3건') + '</span>'
        + '<a href="javascript:void(0)" data-mkt-go="mkt-deal">전체 ›</a></div>' + d + '</div>';
    }
    if (n) {
      h += '<div class="mktA-card"><div class="mktA-h"><b>오늘의 핵심 뉴스</b>'
        + '<span class="mktA-badge">아침 지면</span>'
        + '<a href="javascript:void(0)" data-mkt-go="mkt-news">전체 ›</a></div>' + n + '</div>';
    }
    h += '<div class="mktA-go">';
    GO.forEach(function (g) {
      h += '<button type="button" data-mkt-go="' + g[0] + '"><b>' + g[1] + '</b><span>' + g[2] + '</span></button>';
    });
    h += '</div>';
    h += '<p class="mktA-foot">요약은 화면에 이미 받아 둔 실거래·지면 값에서 그대로 옮겨 적습니다. '
      + '그래프·상세 목록·분양 캘린더는 위 버튼으로 여는 서브탭에 있습니다.</p>';
    body.innerHTML = h;
    rendered++;
  }

  function go(id) {
    if (!id) return;
    try {
      if (typeof W.rvShowSub === 'function') { W.rvShowSub(id, { fromUser: true }); return; }
      var b = D.querySelector('.rv-subtab[data-subtab="' + id + '"]');
      if (b) b.click();
    } catch (e) {}
  }

  function activeAll() {
    var p = $('mkt-all');
    return !!(p && p.classList.contains('is-active'));
  }

  function boot() {
    injectCss();
    D.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var goBtn = t.closest('[data-mkt-go]');
      if (goBtn) { e.preventDefault(); go(goBtn.getAttribute('data-mkt-go')); return; }
      var tab = t.closest('.rv-subtab[data-subtab="mkt-all"]');
      if (tab) setTimeout(function () { render(true); }, 40);
    }, false);

    /* 데이터가 늦게 도착하면(실거래 피드·신문·속보) 요약도 따라 갱신한다 */
    if (W.MutationObserver) {
      var tmr = 0;
      var kick = function () {
        clearTimeout(tmr);
        tmr = setTimeout(function () { if (activeAll()) render(false); }, 700);
      };
      ['dlFeed', 'newsPaperRoot', 'dlTimeline'].forEach(function (id) {
        var el = $(id);
        if (!el) return;
        try { new MutationObserver(kick).observe(el, { childList: true, subtree: true }); } catch (e) {}
      });
    }

    /* 서브탭이 '전체'로 바뀌는 다른 경로(검색·해시·복원·뒤로가기·목차)도 잡는다.
       sg5ApplySub 은 여러 곳에서 직접 불리므로 버튼이 아니라 패널의 class 변화를 지켜본다. */
    var pane = $('mkt-all');
    if (pane && W.MutationObserver) {
      try {
        new MutationObserver(function () {
          if (pane.classList.contains('is-active')) setTimeout(function () { render(false); }, 60);
        }).observe(pane, { attributes: true, attributeFilter: ['class'] });
      } catch (e) {}
    }

    if (activeAll()) render(true);
    [600, 1600, 3200, 6000].forEach(function (ms) {
      setTimeout(function () { if (activeAll()) render(false); }, ms);
    });
    W.SG5MKTSUM = { render: render, stats: function () { return { rendered: rendered }; } };
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
