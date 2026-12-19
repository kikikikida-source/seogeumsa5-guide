/* ═══════════════════════════════════════════════════════════════════════════
   v360 (2026-12-13) — UI/UX 3차 배치 (패키지 1 · 5 · 6)

   ① 패키지 1 — 하단 5탭 = 실제 화면 5개 1:1
      홈 · 지도 · 사업 · 시세 · 소통.  지도는 전체화면 지도, 나머지는 pane.
      자료·투표(docs)는 `소통` 의 두 번째 화면(사랑방 ↔ 자료·투표 전환 줄).
      어느 화면으로 들어가든(메뉴·검색·해시 딥링크 포함) 하단 활성 탭은 1개.
      기존 하단 `검색` → 상단 헤더 돋보기, `내 정보` → 상단 로그인/프로필 버튼.

   ② 패키지 5 — 계산기 8종 → 내 조건 1회 입력 + [분담금][세금][이주비][안전마진·기타]
      · 내 조건(권리가액·평형)은 홈 MY BOX 와 같은 저장소(sg5_my_home_v1)를 쓴다.
      · 기존 개별 계산 섹션을 옮기기만 하고(복제 없음) 계산 로직은 건드리지 않는다.
      · 새로 붙는 계산 섹션은 MutationObserver 가 제 그룹으로 옮긴다.

   ③ 패키지 6 — 사업·계산 목차 51개 → 3그룹 12항목, 3D 일조량 1번
      · 목차 시트는 v256 이 만든 것을 가로채 biz 화면에서만 12항목 시트를 연다.
        (전체 51개는 시트 안 `전체 항목 보기` 로 그대로 남긴다)
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v360) return;
  window.__sg5v360 = 1;

  var D = document, W = window;
  var $ = function (id) { return D.getElementById(id); };
  var qsa = function (sel, root) { return Array.prototype.slice.call((root || D).querySelectorAll(sel)); };
  function safe(fn) { try { return fn(); } catch (e) { try { console.warn('[v360]', e); } catch (e2) {} } }

  /* ══════════════════════════════════════════════════════════════════════
     0) 스타일
     ══════════════════════════════════════════════════════════════════════ */
  var css = $('sg5V360Css');
  if (!css) { css = D.createElement('style'); css.id = 'sg5V360Css'; ( D.head || D.documentElement).appendChild(css); }
  css.textContent = [
    /* ── 하단 탭: 5칸 균등 · 두 줄 금지 ── */
    '.rv-tabbar-in .rv-tab{min-width:0;flex:1 1 0;}',
    '.rv-tabbar-in .rv-tab span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;}',

    /* ── 헤더 돋보기 ── */
    '#sg5TopSearch{position:relative;z-index:2;}',
    '#sg5TopSearch svg{width:18px;height:18px;}',
    /* 헤더 아이콘이 3개 → 4개가 되었다. 360px 에서 제목·탭 캡슐과 겹치지 않게 좁힌다 */
    '@media (max-width:384px){',
    '  #rvHeader .rv-utils{gap:2px;}',
    '  #rvHeader .rv-util{width:33px;height:32px;}',
    '  #sg5TopSearch svg{width:17px;height:17px;}',
    '  #rvHeader .an-hd-l{min-width:0;}',
    '  /* 좁은 화면에서는 제목 옆 탭 캡슐을 접는다 — 바로 아래 큰 제목과 하단 탭이 같은 이름을 보여 준다 */',
    '  html:root body #sg5V212Crumb{display:none !important;}',
    '}',
    '#sg5TopSearch svg{display:block;}',

    /* ── 소통: 사랑방 ↔ 자료·투표 ── */
    '.sg5-talkseg{display:flex;gap:2px;padding:3px;margin:8px 0 6px;border-radius:13px;',
    '  border:1px solid var(--sky-line);background:var(--sky-card-3);}',
    '.sg5-talkseg button{flex:1 1 0;min-width:0;min-height:38px;border:0;border-radius:10px;background:transparent;',
    '  color:var(--sky-ink-3);font-family:inherit;font-size:12.5px;font-weight:800;letter-spacing:-.02em;',
    '  display:inline-flex;align-items:center;justify-content:center;gap:5px;cursor:pointer;padding:6px 4px;}',
    '.sg5-talkseg button.is-on{background:var(--sky-card);color:var(--sky-ink);box-shadow:0 1px 2px rgba(17,24,39,.1);}',
    '.sg5-talkseg button svg{width:14px;height:14px;}',

    /* v330 이 만든 1줄 '내 조건' 칩은 이 카드로 대신한다(같은 자리·같은 값) */
    '#sg5CondChip{display:none!important;}',

    /* ── 내 조건 ── */
    '.sg5cond{margin:8px 0 2px;padding:12px 13px 11px;border-radius:16px;',
    '  border:1px solid var(--sky-line);background:var(--sky-card);',
    '  box-shadow:0 1px 2px rgba(17,24,39,.04),0 10px 24px -22px rgba(15,42,74,.5);}',
    '.sg5cond-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:0 0 9px;}',
    '.sg5cond-h b{font-size:14px;font-weight:900;letter-spacing:-.03em;color:var(--sky-ink);}',
    '.sg5cond-h span{font-size:11px;font-weight:700;color:var(--sky-ink-3);}',
    '.sg5cond-row{display:flex;align-items:flex-end;gap:7px;flex-wrap:wrap;}',
    '.sg5cond-f{flex:1 1 118px;min-width:0;display:flex;flex-direction:column;gap:4px;}',
    '.sg5cond-f.t{flex:0 1 108px;}',
    '.sg5cond-f>span{font-size:10.5px;font-weight:800;color:var(--sky-ink-3);letter-spacing:-.01em;}',
    '.sg5cond-f input,.sg5cond-f select{width:100%;box-sizing:border-box;height:40px;padding:0 10px;',
    '  border:1px solid var(--sky-line);border-radius:11px;background:var(--sky-card-2);color:var(--sky-ink);',
    '  font-family:inherit;font-size:13.5px;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums;}',
    '.sg5cond-f input:focus,.sg5cond-f select:focus{outline:none;border-color:var(--sky-cyan);background:var(--sky-card);}',
    '.sg5cond-go{flex:0 0 auto;height:40px;padding:0 14px;border:0;border-radius:11px;background:var(--sky-cyan);',
    '  color:#fff;font-family:inherit;font-size:13px;font-weight:900;letter-spacing:-.02em;cursor:pointer;}',
    '.sg5cond-go:active{transform:scale(.97);}',
    '.sg5cond-msg{margin:7px 0 0;font-size:11px;font-weight:700;color:var(--sky-cyan-ink);line-height:1.45;}',
    '.sg5cond-msg.err{color:#D14343;}',

    /* ── 계산 결과 4탭 ── */
    '.sg5calc-tabs{display:flex;gap:2px;padding:3px;margin:10px 0 12px;border-radius:14px;',
    '  border:1px solid var(--sky-line);background:var(--sky-card-3);}',
    '.sg5calc-tabs button{flex:1 1 0;min-width:0;min-height:40px;padding:7px 2px;border:0;border-radius:11px;',
    '  background:transparent;color:var(--sky-ink-3);font-family:inherit;font-size:11.5px;font-weight:800;',
    '  letter-spacing:-.03em;white-space:nowrap;cursor:pointer;}',
    '.sg5calc-tabs button.is-active{background:var(--sky-card);color:var(--sky-ink);',
    '  box-shadow:0 1px 2px rgba(17,24,39,.1);}',
    '.sg5calc-pane[hidden]{display:none!important;}',
    '.sg5calc-link{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;',
    '  margin:2px 0 14px;padding:13px 14px;border-radius:16px;border:1px solid var(--sky-line);',
    '  background:var(--sky-card-2);color:var(--sky-ink);font-family:inherit;font-size:13px;font-weight:800;',
    '  letter-spacing:-.02em;text-align:left;cursor:pointer;}',
    '.sg5calc-link i{font-style:normal;color:var(--sky-ink-3);font-size:15px;font-weight:900;}',
    '.sg5calc-link s{display:block;margin-top:2px;font-size:11px;font-weight:700;color:var(--sky-ink-3);text-decoration:none;}',

    /* ── 사업 목차 시트 ── */
    '#sg5BizToc .a246-sheet-card{max-height:78vh;}',
    '#sg5BizToc .sg5bt-grp{display:flex;align-items:center;gap:7px;margin:12px 0 4px;padding:0 4px;}',
    '#sg5BizToc .sg5bt-grp b{font-size:11.5px;font-weight:900;letter-spacing:-.02em;color:var(--sky-cyan-ink);}',
    '#sg5BizToc .sg5bt-grp span{font-size:10.5px;font-weight:700;color:var(--a246-sub,#8B95A1);}',
    '#sg5BizToc .sg5bt-grp:first-child{margin-top:2px;}',
    '#sg5BizToc .a246-ch i{background:rgba(49,130,246,.1);color:var(--sky-cyan-ink);}',
    '#sg5BizToc .a246-ch.is-first i{background:var(--sky-cyan);color:#fff;}',
    '#sg5BizToc .sg5bt-more{margin:12px 0 2px;width:100%;min-height:44px;border:0;border-radius:12px;',
    '  background:var(--sky-card-3);color:var(--sky-ink-2);font-family:inherit;font-size:12px;font-weight:800;',
    '  letter-spacing:-.02em;cursor:pointer;}',
    '#sg5BizToc .sg5bt-note{margin:10px 2px 0;font-size:10.5px;font-weight:600;line-height:1.5;color:var(--a246-sub,#8B95A1);}',

    '@media (prefers-reduced-motion: reduce){.sg5-talkseg button,.sg5calc-tabs button{transition:none;}}'
  ].join('\n');

  /* ══════════════════════════════════════════════════════════════════════
     ① 패키지 1 — 하단 5탭 활성 표시 1:1
     ══════════════════════════════════════════════════════════════════════ */
  function mapOn() {
    try {
      if (W.SG5_MAPFS && typeof W.SG5_MAPFS.isOn === 'function') return !!W.SG5_MAPFS.isOn();
    } catch (e) {}
    return !!D.querySelector('.um-card.is-fs');
  }

  /* 화면 → 하단 탭 키.  자료·투표는 소통의 두 번째 화면이다. */
  function wantedKey() {
    if (mapOn()) return 'map';
    var t = D.body.getAttribute('data-rv-tab') || 'home';
    if (t === 'docs') return 'lounge';
    if (t === 'biz' || t === 'market' || t === 'lounge' || t === 'home') return t;
    return 'home';
  }
  function tabKey(btn) {
    if (btn.getAttribute('data-nav-action') === 'map') return 'map';
    return btn.getAttribute('data-tab') || '';
  }

  function syncTabbar() {
    var tabbar = D.querySelector('.rv-tabbar');
    if (!tabbar) return;
    var want = wantedKey();
    var list = qsa('.rv-tab', tabbar);
    if (!list.length) return;
    var actives = list.filter(function (b) { return b.classList.contains('is-active'); });
    if (actives.length === 1 && tabKey(actives[0]) === want) return;
    list.forEach(function (b) {
      var on = tabKey(b) === want;
      b.classList.toggle('is-active', on);
      if (on) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
    D.body.setAttribute('data-tab-key', want);
    /* v222 물방울 인디케이터는 클릭·관찰로 따라오지만, 전환 창이 열려 있으면
       자리 잡기를 미룬 채 굳는다 → 우리가 옮긴 뒤 한 번 다시 앉힌다 */
    [30, 340, 760].forEach(function (ms) {
      setTimeout(function () { safe(function () { if (W.SG5V222 && W.SG5V222.resyncTabs) W.SG5V222.resyncTabs(); }); }, ms);
    });
  }
  W.sg5SyncTabbar = syncTabbar;

  function wireTabSync() {
    if (!W.MutationObserver) return;
    try {
      new MutationObserver(function () { syncTabbar(); })
        .observe(D.body, { attributes: true, attributeFilter: ['data-rv-tab'] });
    } catch (e) {}
    D.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      if (!e.target.closest('.rv-tabbar')) return;
      setTimeout(syncTabbar, 0);
      setTimeout(syncTabbar, 90);
      setTimeout(syncTabbar, 420);
    }, true);
    /* 지도 전체화면 열기/닫기 · 늦게 도는 다른 모듈까지 한 번에 맞춘다 */
    setInterval(function () { if (D.visibilityState !== 'hidden') syncTabbar(); }, 600);
  }

  /* ── 헤더 돋보기: 통합 검색 도크 ─────────────────────────────────────── */
  function wireHeaderSearch() {
    var b = $('sg5TopSearch');
    if (!b || b.__v360) return;
    b.__v360 = 1;
    b.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      try { if (navigator.vibrate) navigator.vibrate(5); } catch (er) {}
      if (typeof W.sg5OpenSearchFromRank === 'function') { safe(function () { W.sg5OpenSearchFromRank(); }); return; }
      var form = $('phSearchForm'), inp = $('phSearch');
      if (form) form.style.display = '';
      if (inp) { try { inp.focus(); } catch (er) {} }
    });

    /* 지도 전체화면이 열려 있으면 하단 `지도` 가 활성이 되고, 그 상태로 검색을 쓰면
       지도 위에 검색 도크가 뜬다 — 지도는 그대로 두고 검색만 연다. */
    var header = $('rvHeader');
    if (header) header.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('.sg5-auth-top-btn')) setTimeout(syncTabbar, 60);
    }, true);
  }

  /* ── 소통: 사랑방 ↔ 자료·투표 ────────────────────────────────────────── */
  function talkSeg(active) {
    var wrap = D.createElement('div');
    wrap.className = 'sg5-talkseg';
    wrap.setAttribute('role', 'tablist');
    wrap.setAttribute('aria-label', '소통 화면');
    [['lounge', '사랑방', '#i-chat'], ['docs', '자료·투표', '#i-folder']].forEach(function (r) {
      var b = D.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('data-sg5talk', r[0]);
      b.className = r[0] === active ? 'is-on' : '';
      b.setAttribute('aria-selected', r[0] === active ? 'true' : 'false');
      b.innerHTML = '<svg class="ic" aria-hidden="true" focusable="false"><use href="' + r[2] + '"></use></svg><span>' + r[1] + '</span>';
      b.addEventListener('click', function (e) {
        e.preventDefault();
        if (D.body.getAttribute('data-rv-tab') === r[0]) return;
        try { if (navigator.vibrate) navigator.vibrate(5); } catch (er) {}
        if (typeof W.rvShowTab === 'function') W.rvShowTab(r[0], {});
      });
      wrap.appendChild(b);
    });
    return wrap;
  }

  function syncTalkSeg() {
    var cur = D.body.getAttribute('data-rv-tab') || '';
    qsa('.sg5-talkseg').forEach(function (seg) {
      var want = (seg.closest('#pane-docs')) ? 'docs' : 'lounge';
      qsa('button', seg).forEach(function (b) {
        var on = b.getAttribute('data-sg5talk') === want;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    });
    /* 소통 탭이면 지금 화면(사랑방/자료·투표)을 탭 뱃지에 알려 둔다 */
    if (cur === 'lounge' || cur === 'docs') D.body.setAttribute('data-talk-view', cur);
  }

  function buildTalkSegs() {
    [['pane-lounge', 'lounge'], ['pane-docs', 'docs']].forEach(function (pair) {
      var pane = $(pair[0]);
      if (!pane || !pane.childNodes.length) return;
      var segs = qsa('.sg5-talkseg', pane);
      /* 같은 화면에 두 개 이상 생겼으면 하나만 남긴다 */
      for (var i = 1; i < segs.length; i++) segs[i].remove();
      var seg = segs[0];
      if (!seg) {
        seg = talkSeg(pair[1]);
        pane.insertBefore(seg, pane.firstChild);
      } else if (seg.parentNode !== pane || pane.firstElementChild !== seg) {
        pane.insertBefore(seg, pane.firstChild);
      }
    });
    /* 어느 화면에도 속하지 않은 조각이 남아 있으면 정리 */
    qsa('.sg5-talkseg').forEach(function (seg) {
      if (!seg.closest('#pane-lounge') && !seg.closest('#pane-docs')) seg.remove();
    });
    syncTalkSeg();
  }

  /* ══════════════════════════════════════════════════════════════════════
     ② 패키지 5 — 계산기 8종 → 내 조건 + 4개 결과 탭
     ══════════════════════════════════════════════════════════════════════ */
  var GROUPS = [
    { id: 'pay', label: '분담금', desc: '내 분담금 · 권리가액' },
    { id: 'tax', label: '세금', desc: '취득세 · 양도세' },
    { id: 'loan', label: '이주비', desc: '이주비 · 자금계획 · 대출' },
    { id: 'misc', label: '안전마진·기타', desc: '인근 단지 비교 · 지연 비용' }
  ];
  /* 섹션 → 결과 탭 (id 우선, 모르면 제목 낱말로) */
  var BY_ID = {
    calc: 'pay', rightValueCalc: 'pay', liquidationVsSale: 'pay', typeAssetCompare: 'pay',
    v4BuyerCalc: 'pay', sg5JointOwnerCalc: 'pay', v200Joint: 'pay', sg5Succession: 'pay',
    sg5TenantComp: 'pay', sg5TempHome: 'pay', movePrep: 'pay', v4bAutoLine: 'pay',
    sg5PaymentLedger: 'pay', maintFee: 'pay', wishSim: 'pay',
    sg5BusanSupport: 'misc', sg5Succession: 'tax',
    taxDiagnosis: 'tax', taxCalc: 'tax',
    fundPlan: 'loan', moveLoanCalc: 'loan', loanDsrCalc: 'loan', v200Lease: 'loan',
    sg5LeaseTimeline: 'loan', sg5MoveCountdown: 'loan', sg5LeaseLog: 'loan', sg5DdayCalendar: 'loan',
    safetyMargin: 'misc', delay: 'misc'
  };
  var KW = [
    [/세금|양도|취득세|증여|종부/, 'tax'],
    [/이주비|대출|DSR|자금|보증금|임대|이사|명도/, 'loan'],
    [/안전마진|시세|비교|지연|비용|프리미엄/, 'misc'],
    [/분담금|권리가액|감정|청산|비례율|조합원/, 'pay']
  ];

  var calcState = { current: '', built: 0, userTapAt: 0, placing: 0 };

  function groupOf(sec) {
    var id = sec.id || '';
    if (BY_ID[id]) return BY_ID[id];
    var txt = '';
    var k = sec.querySelector('.section-kicker, .section-kicker span, h2');
    if (k) txt = k.textContent || '';
    txt = (txt + ' ' + (sec.getAttribute('aria-label') || '')).replace(/\s+/g, ' ');
    for (var i = 0; i < KW.length; i++) if (KW[i][0].test(txt)) return KW[i][1];
    return 'pay';
  }

  function buildCond() {
    var box = D.createElement('div');
    box.className = 'sg5cond';
    box.id = 'sg5MyCond';

    /* 평형 목록은 분담금 계산기의 유형 탭에서 그대로 가져온다(가격·이름이 한 곳) */
    var opts = [];
    qsa('#calc .type-tab[data-price]').forEach(function (b) {
      var t = (b.getAttribute('data-type') || '') + '타입';
      opts.push({ price: b.getAttribute('data-price'), label: t });
    });
    if (!opts.length) {
      opts = [
        { price: '450000000', label: '59타입' }, { price: '627780000', label: '84타입' },
        { price: '740000000', label: '99타입' }, { price: '860000000', label: '116타입' },
        { price: '940000000', label: '127타입' }, { price: '780000000', label: '95T타입' },
        { price: '840000000', label: '103T타입' }
      ];
    }
    var sel = '<select id="sg5CondType" aria-label="희망 평형">';
    opts.forEach(function (o) {
      sel += '<option value="' + o.price + '">' + o.label + '</option>';
    });
    sel += '</select>';

    box.innerHTML =
      '<div class="sg5cond-h"><b>내 조건</b><span>한 번 넣으면 4개 계산기가 같이 씁니다</span></div>' +
      '<div class="sg5cond-row">' +
        '<label class="sg5cond-f"><span>권리가액 (원)</span>' +
          '<input id="sg5CondRight" type="text" inputmode="numeric" autocomplete="off" placeholder="예: 200,000,000" />' +
        '</label>' +
        '<label class="sg5cond-f t"><span>희망 평형</span>' + sel + '</label>' +
        '<button type="button" class="sg5cond-go" id="sg5CondSave">저장·적용</button>' +
      '</div>' +
      '<p class="sg5cond-msg" id="sg5CondMsg" role="status" aria-live="polite"></p>';

    box.querySelector('#sg5CondSave').addEventListener('click', function () { applyCond(true); });
    var inp = box.querySelector('#sg5CondRight');
    inp.addEventListener('focus', function () { inp.select && inp.select(); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); applyCond(true); } });
    return box;
  }

  function readMy() {
    try {
      var d = JSON.parse(localStorage.getItem('sg5_my_home_v1') || 'null');
      if (d && typeof d.right === 'number' && d.right > 0 && d.price) return d;
    } catch (e) {}
    return null;
  }
  function comma(n) { return Number(n || 0).toLocaleString('ko-KR'); }
  function eok(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    var a = Math.floor(n / 100000000), b = Math.round((n % 100000000) / 10000);
    if (a && b) return a + '억 ' + b.toLocaleString('ko-KR') + '만';
    if (a) return a + '억';
    return b.toLocaleString('ko-KR') + '만';
  }

  function fillCond() {
    var inp = $('sg5CondRight'), sel = $('sg5CondType'), msg = $('sg5CondMsg');
    var d = readMy();
    if (!inp || !sel) return;
    if (d) {
      inp.value = comma(d.right);
      var has = qsa('option', sel).some(function (o) { return o.value === String(d.price); });
      if (has) sel.value = String(d.price);
      if (msg && !msg.textContent) msg.textContent = '홈 MY BOX와 같은 값 · 지금 ' + eok(d.right) + ' 원';
    }
  }

  function fire(el) {
    if (!el) return;
    ['input', 'change', 'keyup'].forEach(function (t) {
      try { el.dispatchEvent(new Event(t, { bubbles: true })); } catch (e) {}
    });
  }

  /* 내 조건 → 4개 계산기로 밀어 넣기 */
  function pushCond(right, price) {
    /* 1) 분담금 계산기 — 기존 적용 함수(rvApplyToCalc)를 그대로 쓴다 */
    safe(function () {
      if (typeof W.setAsset === 'function') W.setAsset(right);
      var tab = D.querySelector('#calc .type-tab[data-price="' + price + '"]');
      if (tab && typeof W.selectType === 'function') W.selectType(tab);
    });
    var asset = $('assetInput');
    if (asset && String(asset.value || '').replace(/[^0-9]/g, '') !== String(right)) {
      asset.value = comma(right); fire(asset);
    }
    /* 2) 세금 — 입주권 양도세의 권리가액(만 원 단위) */
    safe(function () {
      var t = $('txcRight');
      if (t) { t.value = comma(Math.round(right / 10000)); fire(t); }
    });
    /* 3) 이주비 — 종전자산 감정평가액(원) */
    safe(function () {
      var m = $('mlcAsset');
      if (m) { m.value = comma(right); fire(m); }
    });
    /* 4) 안전마진 — 59·84·99 세 평형만 있다 */
    safe(function () {
      var key = '84';
      if (price === '450000000') key = '59';
      else if (price === '740000000') key = '99';
      var b = D.querySelector('#smTypes .sm-type-btn[data-type="' + key + '"]');
      if (b && !b.classList.contains('is-active')) b.click();
    });
  }

  function applyCond(byUser) {
    var inp = $('sg5CondRight'), sel = $('sg5CondType'), msg = $('sg5CondMsg');
    if (!inp || !sel) return;
    var right = parseInt(String(inp.value || '').replace(/[^0-9]/g, ''), 10) || 0;
    var price = sel.value || '627780000';
    if (right < 1000000) {
      if (msg) { msg.className = 'sg5cond-msg err'; msg.textContent = '권리가액을 100만 원 이상 숫자로 넣어 주세요. (예: 200,000,000)'; }
      try { inp.focus(); } catch (e) {}
      return;
    }
    /* 값 저장 + 모든 계산기 반영은 v330 의 '내 조건' 파이프라인을 그대로 쓴다
       (분담금·이주비·세금·1+1·안전마진 칩까지 한 번에 맞춘다) */
    var viaV330 = false;
    try {
      if (W.SG5V330 && typeof W.SG5V330.set === 'function') { W.SG5V330.set(right, String(price)); viaV330 = true; }
    } catch (e) {}
    if (!viaV330) {
      try { localStorage.setItem('sg5_my_home_v1', JSON.stringify({ right: right, price: String(price), ts: Date.now() })); } catch (e) {}
      pushCond(right, String(price));
      safe(function () { if (typeof W.rvPaintMy === 'function') W.rvPaintMy(); });
      safe(function () { if (typeof W.rvApplyToCalc === 'function') W.rvApplyToCalc(); });
    }
    inp.value = comma(right);
    if (msg) {
      msg.className = 'sg5cond-msg';
      msg.textContent = '저장했어요 · ' + eok(right) + ' 원 · ' + (sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : '') + ' → 4개 계산기에 반영';
    }
    try { D.dispatchEvent(new CustomEvent('sg5:mycond', { detail: { right: right, price: String(price) } })); } catch (e) {}
    if (byUser) { try { if (navigator.vibrate) navigator.vibrate(6); } catch (e2) {} }
  }

  function buildCalcTabs() {
    var pane = $('biz-calc');
    if (!pane) return false;
    if (pane.getAttribute('data-sg5calc') === '1') return true;

    /* 내 조건 */
    if (!$('sg5MyCond')) pane.insertBefore(buildCond(), pane.firstChild);

    /* 4개 결과 탭 bar */
    var bar = D.createElement('div');
    bar.className = 'sg5calc-tabs';
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', '계산 결과');
    GROUPS.forEach(function (g) {
      var b = D.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('data-sg5calc', g.id);
      b.setAttribute('aria-controls', 'sg5calc-' + g.id);
      b.className = '';
      b.textContent = g.label;
      b.addEventListener('click', function (e) {
        e.preventDefault();
        calcState.userTapAt = Date.now();
        if (location.hash) { try { history.replaceState(null, '', location.pathname + location.search); } catch (er) {} }
        showGroup(g.id, { scroll: true });
      });
      bar.appendChild(b);
    });
    /* v494 — 계산기 4탭을 감싸는 sticky 래퍼. 상단 헤더 + 사업 서브탭(.v250-nav) 바로 아래에
       고정되어 6,000px 아래에서도 다른 계산기로 한 번에 넘어간다. */
    var wrap = D.createElement('div');
    wrap.className = 'sg5calc-sticky';
    wrap.appendChild(bar);
    var cond = $('sg5MyCond');
    if (cond && cond.nextSibling) pane.insertBefore(wrap, cond.nextSibling);
    else pane.insertBefore(wrap, pane.firstChild);

    /* 4개 패널 */
    GROUPS.forEach(function (g) {
      var p = D.createElement('div');
      p.className = 'sg5calc-pane';
      p.id = 'sg5calc-' + g.id;
      p.setAttribute('role', 'tabpanel');
      p.setAttribute('aria-label', g.label);
      p.setAttribute('data-g', g.id);
      p.hidden = true;
      pane.appendChild(p);
    });

    /* 기존 섹션 옮기기 */
    placeAll(pane);
    pane.setAttribute('data-sg5calc', '1');

    /* 새로 붙는 계산 섹션은 제자리로 */
    if (W.MutationObserver) {
      try {
        new MutationObserver(function () {
          if (calcState.placing) return;
          clearTimeout(calcState.__t);
          calcState.__t = setTimeout(function () { placeAll($('biz-calc')); }, 120);
        }).observe(pane, { childList: true });
      } catch (e) {}
    }

    var saved = '';
    try { saved = sessionStorage.getItem('sg5_calcgrp_v1') || ''; } catch (e) {}
    /* 해시로 열린 화면(#taxCalc 등)은 그 섹션이 있는 그룹부터 보여 준다 */
    var hs = hashId();
    var byHash = hs ? (BY_ID[hs] || '') : '';
    if (!byHash && hs) {
      var hsec = $(hs);
      var hhost = hsec;
      while (hsec && hhost && !(hhost.classList && hhost.classList.contains('sg5calc-pane'))) hhost = hhost.parentElement;
      if (hhost && hhost.getAttribute && hhost.getAttribute('data-g')) byHash = hhost.getAttribute('data-g');
    }
    if (byHash && groupExists(byHash)) showGroup(byHash, { scroll: false, restoring: true });
    else showGroup((saved && groupExists(saved)) ? saved : 'pay', { scroll: false, restoring: true });
    fillCond();
    return true;
  }

  function groupExists(id) {
    return GROUPS.some(function (g) { return g.id === id; });
  }

  function groupForWrap(el, secs) {
    var mk = el.getAttribute ? el.getAttribute('data-v329-merge') : '';
    if (mk === 'tax') return 'tax';
    if (mk === 'move') return 'loan';
    if (mk === 'cmp') return 'misc';
    return groupOf(secs[0]);
  }

  function placeAll(pane) {
    if (!pane) return;
    calcState.placing = 1;
    try {
      var kids = Array.prototype.slice.call(pane.children);
      kids.forEach(function (el) {
        if (!el || el.nodeType !== 1) return;
        if (el.classList.contains('sg5calc-pane')) return;
        if (el.classList.contains('sg5calc-tabs')) return;
        if (el.id === 'sg5MyCond') return;
        if (el.tagName === 'STYLE' || el.tagName === 'SCRIPT' || el.tagName === 'LINK') return;
        var secs = el.tagName === 'SECTION' ? [el] : Array.prototype.slice.call(el.querySelectorAll('section[id]'));
        if (!secs.length) return;
        var host = $('sg5calc-' + groupForWrap(el, secs));
        if (host && el.parentNode !== host) host.appendChild(el);
      });
    } catch (e) {}
    calcState.placing = 0;
    addMiscLink();
  }

  /* 다른 모듈이 특정 섹션 '옆'에 카드를 끼워 넣으면 그 그룹으로 따라갔을 뿐이라
     (예: 이주비 카드 옆에 붙은 분담금 장부) 제 그룹으로 다시 옮긴다.
     묶음 카드(.v329-merge) 안쪽은 건드리지 않고, 그룹의 직계 섹션만 본다. */
  function regroup() {
    var pane = $('biz-calc');
    if (!pane) return;
    GROUPS.forEach(function (g) {
      var host = $('sg5calc-' + g.id);
      if (!host) return;
      Array.prototype.slice.call(host.children).forEach(function (el) {
        if (el.tagName !== 'SECTION' || !el.id) return;
        var want = groupOf(el);
        if (want === g.id) return;
        var to = $('sg5calc-' + want);
        if (to && el.parentNode === host) to.appendChild(el);
      });
    });
  }

  /* 안전마진·기타 탭 끝 — 사업 현황의 지연 비용 계산기로 가는 한 줄 */
  function addMiscLink() {
    var host = $('sg5calc-misc');
    if (!host || host.querySelector('.sg5calc-link')) return;
    var b = D.createElement('button');
    b.type = 'button';
    b.className = 'sg5calc-link';
    /* v492 — 부제는 CSS 의 `.sg5calc-link s{display:block;…}` 규칙과 짝이 맞는 <s> 로 넣는다.
       (<i> 로 넣던 동안에는 display:inline 이라 제목과 한 문장으로 붙어 보였다) */
    b.innerHTML = '<span>사업 지연 비용 계산<s>사업시행인가 뒤 하루 지연 = 조합원 1인당 얼마인지</s></span><i aria-hidden="true">›</i>';
    b.addEventListener('click', function (e) {
      e.preventDefault();
      if (typeof W.sg5JumpTo === 'function') W.sg5JumpTo('delay');
      else if (typeof W.rvShowTab === 'function') { W.rvShowTab('biz', {}); }
    });
    host.appendChild(b);
  }

  function showGroup(id, opts) {
    opts = opts || {};
    if (!groupExists(id)) id = 'pay';
    calcState.current = id;
    GROUPS.forEach(function (g) {
      var p = $('sg5calc-' + g.id);
      if (p) p.hidden = (g.id !== id);
      var b = D.querySelector('.sg5calc-tabs [data-sg5calc="' + g.id + '"]');
      if (b) {
        b.classList.toggle('is-active', g.id === id);
        b.setAttribute('aria-selected', g.id === id ? 'true' : 'false');
      }
    });
    if (!opts.restoring) {
      try { sessionStorage.setItem('sg5_calcgrp_v1', id); } catch (e) {}
    }
    if (opts.scroll) {
      var top = $('sg5MyCond');
      var y = 0;
      if (top) {
        var r = top.getBoundingClientRect();
        y = Math.max(0, (W.pageYOffset || 0) + r.top - 70);
      }
      try { W.scrollTo({ top: y, left: 0, behavior: 'instant' }); } catch (e) { try { W.scrollTo(0, y); } catch (e2) {} }
    }
  }
  W.sg5CalcShow = function (id) { showGroup(id, { scroll: true }); };

  function hashId() {
    var h = (location.hash || '').replace('#', '');
    if (!h) h = String(W.__sg5InitialHash || '').replace('#', '');
    return h;
  }

  /* 처음 주소에 붙어 온 #해시(딥링크)는 다른 모듈이 탭을 되돌리며 지워 버릴 수 있다.
     그래서 한 번 더 확인해, 그 화면과 그 그룹이 제대로 열려 있지 않으면 다시 데려간다.
     사용자가 먼저 손대면(탭·탭바 터치) 포기한다. */
  function honorHash() {
    if (!W.__sg5InitialHash && !location.hash) return;
    if (W.__sg5HashDrop) return;
    var h = hashId();
    if (!h) return;
    var el = $(h);
    if (!el) return;
    var pane = el.closest ? el.closest('.rv-pane') : null;
    if (!pane) return;
    var tab = (pane.id || '').replace('pane-', '');
    syncGroupFromTarget(h);
    var shown = el.getClientRects().length > 0;
    var curTab = D.body.getAttribute('data-rv-tab');
    if (shown && curTab === tab) { W.__sg5InitialHash = ''; return; }
    if (typeof W.sg5JumpTo === 'function') {
      try { W.sg5JumpTo(h, { href: false, flash: false }); } catch (e) {}
      W.__sg5InitialHash = '';
    }
  }
  W.sg5HonorHash = honorHash;

  /* 해시·점프로 들어온 섹션이 가려진 그룹에 있으면 그 탭을 연다 */
  function syncGroupFromTarget(id) {
    if (!id) return false;
    var sec = $(id);
    if (!sec) return false;
    var pane = $('biz-calc');
    if (!pane || !pane.contains(sec)) return false;
    var host = sec;
    while (host && host !== pane && !(host.classList && host.classList.contains('sg5calc-pane'))) host = host.parentElement;
    if (!host || !host.getAttribute('data-g')) return false;
    var g = host.getAttribute('data-g');
    if (g !== calcState.current) showGroup(g, { restoring: true });
    return true;
  }

  function wrapJumpForCalc() {
    ['sg5JumpTo', 'rvGoSection'].forEach(function (name) {
      var orig = W[name];
      if (typeof orig !== 'function' || orig.__v360calc) return;
      var f = function (id) {
        safe(function () { syncGroupFromTarget(String(id || '')); });
        return orig.apply(this, arguments);
      };
      f.__v360calc = 1;
      W[name] = f;
    });
  }

  /* ══════════════════════════════════════════════════════════════════════
     ③ 패키지 6 — 사업·계산 목차 3그룹 12항목 (3D 일조량 1번)
     ══════════════════════════════════════════════════════════════════════ */
  var SLIM = [
    {
      group: '일정 · 진행', note: '언제 무엇을 하나',
      items: [
        ['sun3d', '3D 일조량 · 단지투어'],
        ['scheduleCal', '주요 일정 · 입주물량'],
        ['progress', '재개발 8단계 진행'],
        ['remainFlow', '앞으로 남은 절차']
      ]
    },
    {
      group: '사업 내용', note: '지금 이 사업은',
      items: [
        ['rgSummary', '사업 요약 · 핵심 판단'],
        ['design', '단지 비전 · 설계'],
        ['timeline', '지금까지 경과'],
        ['facts', '핵심 쟁점 팩트체크']
      ]
    },
    {
      group: '내 몫', note: '내 돈 · 내 권리',
      items: [
        ['calc', '내 분담금 계산'],
        ['taxCalc', '취득세 · 양도세'],
        ['fundPlan', '이주비 · 자금계획'],
        ['safetyMargin', '인근 단지 · 안전마진']
      ]
    }
  ];

  function cleanName(raw) {
    var s = String(raw || '').replace(/\s+/g, ' ').trim();
    s = s
      .replace(/\d{4}\.\s*\d{1,2}\.\s*\d{1,2}\.?/g, ' ')
      .replace(/\d{1,2}\.\s*\d{1,2}\.(\s*\d{1,2}\.?)?/g, ' ')
      .replace(/\([^)]*\)/g, ' ')
      .replace(/\d{1,2}일\s*전\s*확인/g, ' ')
      .replace(/확인|기준|업데이트/g, ' ')
      .replace(/^[0-9]{1,2}[.)]?\s*/, '')
      .replace(/\s{2,}/g, ' ')
      .replace(/^[·\s]+|[·\s]+$/g, '');
    var first = s.split(/\.\s*/)[0] || s;
    return first.replace(/[.·\s]+$/, '').trim().slice(0, 30);
  }
  function sectionTitle(sec) {
    var name = '';
    var k = sec.querySelector('.section-kicker');
    if (k) name = cleanName(k.textContent);
    if (!name || name.length < 2) {
      var h2 = sec.querySelector('h2');
      if (h2) name = cleanName(h2.textContent);
    }
    if (!name || name.length < 2) name = cleanName(sec.getAttribute('aria-label'));
    return name;
  }

  function allBizSections() {
    var out = [];
    qsa('#pane-biz section[id]').forEach(function (sec) {
      var t = sectionTitle(sec);
      if (t) out.push({ id: sec.id, t: t });
    });
    return out;
  }

  function bizTocSheet() {
    var sheet = $('sg5BizToc');
    if (sheet) return sheet;
    sheet = D.createElement('div');
    sheet.className = 'a246-sheet';
    sheet.id = 'sg5BizToc';
    sheet.setAttribute('hidden', '');
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-labelledby', 'sg5BizTocT');
    sheet.innerHTML = '<div class="a246-sheet-bg" data-sg5bt-close="1"></div>'
      + '<div class="a246-sheet-card"><span class="a246-grab" aria-hidden="true"></span>'
      + '<div class="a246-sheet-h"><b id="sg5BizTocT">사업 · 계산</b>'
      + '<button type="button" class="a246-sheet-x" data-sg5bt-close="1" aria-label="닫기">✕</button></div>'
      + '<div class="a246-sheet-list" id="sg5BizTocList"></div></div>';
    D.body.appendChild(sheet);

    sheet.addEventListener('click', function (e) {
      if (!e.target.closest) return;
      if (e.target.closest('[data-sg5bt-close]')) { closeBizToc(); return; }
      var more = e.target.closest('[data-sg5bt-more]');
      if (more) { renderBizTocList(true); return; }
      var go = e.target.closest('[data-sg5bt-go]');
      if (go) {
        var id = go.getAttribute('data-sg5bt-go');
        closeBizToc();
        setTimeout(function () {
          safe(function () { syncGroupFromTarget(id); });
          if (typeof W.sg5JumpTo === 'function') W.sg5JumpTo(id);
        }, 170);
      }
    });
    D.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sheet.classList.contains('is-open')) closeBizToc();
    });
    return sheet;
  }

  function renderBizTocList(withAll) {
    var list = $('sg5BizTocList');
    if (!list) return;
    var n = 0, html = '';
    var shown = {};
    SLIM.forEach(function (g) {
      html += '<div class="sg5bt-grp"><b>' + g.group + '</b><span>' + g.note + '</span></div>';
      g.items.forEach(function (it) {
        var sec = $(it[0]);
        if (!sec) return;
        n++;
        shown[it[0]] = 1;
        html += '<button type="button" class="a246-ch' + (n === 1 ? ' is-first' : '') + '" data-sg5bt-go="' + it[0] + '">'
          + '<i>' + n + '</i><span>' + it[1] + '</span></button>';
      });
    });
    if (withAll) {
      var rest = allBizSections().filter(function (r) { return !shown[r.id]; });
      if (rest.length) {
        html += '<div class="sg5bt-grp"><b>그 밖의 항목</b><span>' + rest.length + '개</span></div>';
        rest.forEach(function (r) {
          html += '<button type="button" class="a246-ch" data-sg5bt-go="' + r.id + '">'
            + '<i>·</i><span>' + r.t + '</span></button>';
        });
      }
    } else {
      var total = allBizSections().length;
      html += '<button type="button" class="sg5bt-more" data-sg5bt-more="1">전체 항목 보기 · ' + total + '개</button>';
    }
    html += '<p class="sg5bt-note">3D 일조량 · 단지투어는 이제 사업 탭 첫 화면에 있습니다. '
      + '계산기는 `내 돈 계산` 안에서 분담금 · 세금 · 이주비 · 안전마진 4탭으로 이어집니다.</p>';
    list.innerHTML = html;
    var t = $('sg5BizTocT');
    if (t) t.textContent = '사업 · 계산 목차 · ' + n + '개 핵심';
  }

  function openBizToc() {
    var sheet = bizTocSheet();
    renderBizTocList(false);
    sheet.removeAttribute('hidden');
    sheet.classList.remove('is-open');
    void sheet.offsetWidth;
    requestAnimationFrame(function () { sheet.classList.add('is-open'); });
    return true;
  }
  function closeBizToc() {
    var sheet = $('sg5BizToc');
    if (!sheet) return;
    sheet.classList.remove('is-open');
    setTimeout(function () { if (!sheet.classList.contains('is-open')) sheet.setAttribute('hidden', ''); }, 420);
  }

  function hookToc() {
    D.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var btn = t.closest('.v256-toc');
      if (!btn) return;
      var pane = D.querySelector('.rv-pane.is-active');
      if (!pane || pane.id !== 'pane-biz') return;
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      try { if (navigator.vibrate) navigator.vibrate(5); } catch (er) {}
      openBizToc();
    }, true);
  }

  /* ══════════════════════════════════════════════════════════════════════
     부팅
     ══════════════════════════════════════════════════════════════════════ */
  function boot() {
    wireTabSync();
    wireHeaderSearch();
    hookToc();
    syncTabbar();
  }

  function late() {
    safe(buildCalcTabs);
    safe(regroup);
    safe(honorHash);
    safe(buildTalkSegs);
    safe(fillCond);
    safe(buildCalcTabs);   /* 늦게 붙는 계산 섹션까지 한 번 더 */
    safe(syncTabbar);
    wrapJumpForCalc();
  }

  function periodic() {
    /* 해시로 들어온 섹션이 가려진 계산 그룹에 있으면 열어 준다
       (사용자가 방금 탭을 눌렀다면 그 선택을 존중한다) */
    if (Date.now() - calcState.userTapAt > 900) {
      var h = (location.hash || '').replace('#', '');
      if (h) safe(function () { syncGroupFromTarget(h); });
    }
    safe(syncTalkSeg);
  }

  /* 주소만 바뀐 이동(같은 문서에서 #해시만 바뀜)은 앱의 syncFromHash 가 방금 누른
     세부 탭을 지키려고 잠깐 쉽니다. 그때 화면이 따라오지 못하면 한 번만 데려간다. */
  var hashAtChange = '';
  W.addEventListener('hashchange', function () {
    hashAtChange = location.hash || '';
    var want = hashAtChange;
    setTimeout(function () {
      if (!want || want !== hashAtChange) return;
      var h = want.replace('#', '');
      var el = $(h);
      if (!el) return;
      var pane = el.closest ? el.closest('.rv-pane') : null;
      if (!pane) return;
      var tab = (pane.id || '').replace('pane-', '');
      safe(function () { syncGroupFromTarget(h); });
      if (D.body.getAttribute('data-rv-tab') === tab && el.getClientRects().length > 0) return;
      if (typeof W.sg5JumpTo === 'function') safe(function () { W.sg5JumpTo(h, { href: false, flash: false }); });
    }, 620);
  });

  /* 사용자가 먼저 만지면 딥링크 복원은 접는다 */
  ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function (k) {
    D.addEventListener(k, function (e) {
      if (!e.target || !e.target.closest) return;
      if (e.target.closest('.rv-tabbar, .rv-tab, .rv-subtab, [data-tab], [data-nav-action]')) W.__sg5HashDrop = 1;
    }, { passive: true, capture: true });
  });

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { safe(boot); });
  else safe(boot);

  [0, 120, 400, 900, 1600, 2600, 4200].forEach(function (ms) { setTimeout(function () { safe(late); }, ms); });
  [3000, 6000, 12000].forEach(function (ms) { setTimeout(function () { safe(buildCalcTabs); safe(fillCond); }, ms); });
  setInterval(function () { if (D.visibilityState !== 'hidden') safe(periodic); }, 900);

  /* 다른 모듈이 늦게 판을 다시 깔면(탭 재마운트) 한 번 더 */
  D.addEventListener('sg5:mounted', function () { setTimeout(function () { safe(late); }, 60); });
  D.addEventListener('visibilitychange', function () { if (D.visibilityState === 'visible') safe(late); });

  W.SG5V360 = { version: 'v360', sync: syncTabbar, calc: function (g) { showGroup(g, { scroll: true }); }, toc: openBizToc };
})();
