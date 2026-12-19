/* ═══════════════════════════════════════════════════════════════════════════
   v462 · 검색·자주 쓰는 메뉴 → 세부 기능 직행 이동

   ─ 목적
     · 검색 결과나 `자주 쓰는 메뉴`에서 `분양·빅데이터`의 세부 항목을 누르면
       섹션 맨 위가 아니라 **그 카드·탭 자리로 정확히** 이동한다.
       (지역분석 | 경제지표 탭, 실거래 기간 탭, 히트맵·전세가율·입주/미분양 카드)
     · `두 단지 시세 겹쳐보기`는 시트를 바로 연다.
     · `3D 지도 모드`는 통합 지도를 연 뒤 브이월드 3D 로 전환한다.
     · 오늘의 날씨(모달)·전국 날씨 지도(펼치기)·4컷 만화로도 바로 간다.
   ─ 원칙
     · 기존 이동 함수(window.sg5JumpTo · window.phGo)만 그대로 호출한다 —
       탭·서브탭·접힘 펼치기(v289 lazy mount·v381 fold·v414 fold)는 그 길로 모두 처리된다.
     · 새 경로는 모두 상대 경로(data·js)를 쓰고 루트 절대 경로를 만들지 않는다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.sg5SearchGo) return;

  var D = document, W = window;

  function jump(id, flash) {
    if (!id) return false;
    var el = D.getElementById(id);
    if (!el) return false;
    if (typeof W.sg5JumpTo === 'function') {
      try { W.sg5JumpTo(id, { exitSearch: true, flash: flash !== false }); return true; } catch (e) {}
    }
    if (typeof W.phGo === 'function') { try { W.phGo(id); return true; } catch (e2) {} }
    return false;
  }

  /* ── 부산 부동산 데이터 분석(#sg5MarketDataAnalysis) 세부 직행 ──────────
     tab: 'region'(지역분석) | 'econ'(경제지표)
     id : 'mda-s1' | 'mda-s2' | 'mda-s3' | 'mda-s4' | 'mda-m2' | 'mda-gdp'
          | 'mdaSearchWrap' | 'mdaModeBar' ...  (없으면 섹션 전체)
     period2: '1y' | '3y' | '5y' | 'all'  (실거래가 추이 기간 탭)

     v487 — '한 번에 정확히 도착':
       예전에는 ① 섹션(#sg5MarketDataAnalysis, 중간 지점)으로 먼저 점프한 뒤
       ② 기간 탭을 누르고 ③ 카드가 그려질 때까지 220ms 마다 다시 점프했고,
       sg5SettleScroll 의 150ms 폴링이 겹쳐 목적지에서 ±60px 흔들렸다.
       이제는 탭·서브탭을 '스크롤 없이' 열고 → 목적지 카드가 마운트되고
       로딩 문구가 사라진 뒤 → rAF 두 프레임으로 자리를 굳힌 다음 → 한 번만 이동한다. */
  var mdaTok = 0;
  var jumpRestore = null;

  function navOffset(el) {
    var want = 0;
    try { want = parseFloat(getComputedStyle(el).scrollMarginTop) || 0; } catch (e) {}
    try {
      var hd = D.querySelector('.rv-header');
      if (hd) {
        var hcs = getComputedStyle(hd);
        if (hcs.position === 'sticky' || hcs.position === 'fixed') want = Math.max(want, hd.offsetHeight + 12);
      }
      var nav = D.querySelector('.rv-pane.is-active .v250-nav');
      if (nav) {
        var ncs = getComputedStyle(nav);
        if ((ncs.position === 'sticky' || ncs.position === 'fixed') && nav.getBoundingClientRect().height > 0) {
          want = Math.max(want, nav.getBoundingClientRect().height + (want || 12));
        }
      }
    } catch (e2) {}
    return want;
  }

  function landOnce(targetId, tok) {
    var el = D.getElementById(targetId);
    if (!el || !el.isConnected || !el.getClientRects().length) return false;
    var de = D.documentElement;
    var startedAt = Date.now();
    var wantPx = navOffset(el);
    var prevAnchor = de.style.overflowAnchor;
    if (jumpRestore) { try { jumpRestore(); } catch (eJ) {} jumpRestore = null; }
    de.classList.add('sg5-jumping');
    de.style.overflowAnchor = 'none';
    function go() {
      var off = el.getBoundingClientRect().top - wantPx;
      if (Math.abs(off) > 2) {
        var y = Math.max(0, Math.round((W.pageYOffset || 0) + off));
        try { W.scrollTo({ top: y, left: 0, behavior: 'instant' }); }
        catch (e) { W.scrollTo(0, y); }
      }
    }
    function end() {
      if (jumpRestore === end) jumpRestore = null;
      de.classList.remove('sg5-jumping');
      de.style.overflowAnchor = prevAnchor || '';
    }
    jumpRestore = end;
    /* ① 목적지 자리로 한 번에 이동 — 이후 프레임마다 다시 붙잡지 않는다 */
    go();
    /* ② 480ms 뒤 한 번만 확인 — 그 사이 위쪽 카드가 늦게 커졌으면 한 번 더 맞추고 끝낸다.
       (예전처럼 매 프레임·150ms 마다 붙잡으면 그 보정이 ±60px 흔들림으로 보였다) */
    setTimeout(function () {
      if (tok !== mdaTok) { if (jumpRestore === end) end(); return; }
      if (!el.isConnected) { end(); return; }
      if (!(W.__sg5UserScrollAt && W.__sg5UserScrollAt > startedAt) && Math.abs(el.getBoundingClientRect().top - wantPx) > 10) go();
      end();
    }, 480);
    try { history.replaceState(null, '', '#' + targetId); } catch (e3) {}
    try { sessionStorage.setItem('sg5_rv_tab', (D.body.getAttribute('data-rv-tab') || 'market')); } catch (e4) {}
    el.classList.add('ph-flash');
    setTimeout(function () { el.classList.remove('ph-flash'); }, 1800);
    return true;
  }

  function mda(tab, id, period2) {
    var want = tab === 'econ' ? 'econ' : 'region';
    var targetId = id || 'sg5MarketDataAnalysis';
    var tok = ++mdaTok;
    if (jumpRestore) { try { jumpRestore(); } catch (eJ0) {} jumpRestore = null; }
    var t0 = Date.now();
    var tabSet = false, clickedP2 = false;
    var lastTop = null, stable = 0;

    /* ① 화면부터 스크롤 없이 연다(중간 지점에서 멈추지 않는다) */
    try { if (typeof W.rvShowTab === 'function') W.rvShowTab('market', { scroll: false }); } catch (e1) {}
    try { if (typeof W.rvShowSub === 'function') W.rvShowSub('mkt-sale', { scroll: false, force: true }); } catch (e2) {}

    function finish() {
      if (tok !== mdaTok) return;
      W.requestAnimationFrame(function () {
        if (tok !== mdaTok) return;
        W.requestAnimationFrame(function () {
          if (tok !== mdaTok) return;
          landOnce(targetId, tok);
        });
      });
    }

    function step() {
      if (tok !== mdaTok) return;
      var md = W.sg5MarketData;
      if (md && md.state) {
        if (!tabSet) {
          tabSet = true;
          try { if (md.state.tab !== want) md.setTab(want); } catch (e) {}
        }
        if (period2 && !clickedP2) {
          var b = D.querySelector('#sg5MarketDataAnalysis [data-mda-p2="' + period2 + '"]');
          if (b) {
            clickedP2 = true;
            if (!b.classList.contains('on')) { try { b.click(); } catch (e2) {} }
          }
        }
      }
      var tgt = D.getElementById(targetId);
      var load = D.getElementById('mdaP2Load');
      var mounted = !!(tgt && tgt.isConnected && tgt.getClientRects().length);
      var p2ok = !period2 || clickedP2;
      var settled = (Date.now() - t0) >= 640;   /* 탭 전환 모션(≈340ms)·폰트 준비가 끝난 뒤 */
      /* v487 — 목적지의 문서상 위치가 두 번 연속 그대로일 때만 착지한다.
         (폰트·트리맵 폭 보정으로 위쪽 카드 높이가 한 번 바뀌며 100px 밀리던 것을 미리 흡수) */
      if (mounted) {
        var docTop = Math.round(tgt.getBoundingClientRect().top + (W.pageYOffset || 0));
        if (docTop === lastTop) stable++; else { lastTop = docTop; stable = 0; }
      }
      var fontsOk = !D.fonts || D.fonts.status !== 'loading';
      if (mounted && p2ok && !load && settled && stable >= 3 && fontsOk) { finish(); return; }
      if (Date.now() - t0 > 6000) { if (mounted) finish(); return; }
      setTimeout(step, 90);
    }
    setTimeout(step, 200);
    return false;
  }

  /* ── 두 단지 시세 겹쳐보기 시트 ─────────────────────────────────────── */
  function compare() {
    if (W.sg5Compare && typeof W.sg5Compare.open === 'function') {
      try { W.sg5Compare.open({}); return false; } catch (e) {}
    }
    /* 대체 경로 — 분양·빅데이터 맨 위 진입 카드를 누른다 */
    mda('region', 'sg5CmpEntry');
    setTimeout(function () {
      var b = D.getElementById('sg5CmpOpen');
      if (b) { try { b.click(); } catch (e) {} }
    }, 900);
    return false;
  }

  /* ── 통합 지도 2D / 3D 지도 모드 ─────────────────────────────────────── */
  function map(mode) {
    if (typeof W.sg5OpenMap === 'function') { try { W.sg5OpenMap(); } catch (e) {} }
    else jump('location');
    if (mode === '3d') {
      var n = 0;
      var timer = setInterval(function () {
        n++;
        var b = D.getElementById('um3dBtn');
        if (b) {
          clearInterval(timer);
          if (b.getAttribute('aria-pressed') !== 'true' && !b.classList.contains('is-on')) {
            try { b.click(); } catch (e) {}
          }
        } else if (n > 30) clearInterval(timer);
      }, 200);
    }
    return false;
  }

  /* ── 날씨 — 오늘의 날씨 모달 / 전국 날씨 지도 펼치기 ─────────────────── */
  function weather(what) {
    if (what === 'map') {
      jump('sg5WxMapCard', true);
      setTimeout(function () {
        var c = D.getElementById('sg5WxMapCard');
        var t = c && c.querySelector('[data-wxm-toggle]');
        if (t && t.getAttribute('aria-expanded') !== 'true') { try { t.click(); } catch (e) {} }
        else if (c) { try { c.scrollIntoView({ block: 'start' }); } catch (e2) {} }
      }, 600);
      return false;
    }
    if (W.sg5Weather && typeof W.sg5Weather.open === 'function') {
      try { W.sg5Weather.open('busan'); return false; } catch (e) {}
    }
    jump('news');
    setTimeout(function () {
      var w = D.querySelector('.np-wcard');
      if (w) { try { w.click(); } catch (e) {} }
    }, 600);
    return false;
  }

  /* ── 오늘의 재개발 4컷 만화 ─────────────────────────────────────────── */
  function comic() {
    if (!jump('sg5ComicCard', true)) {
      jump('news');
      setTimeout(function () { jump('sg5ComicCard', true); }, 500);
    }
    return false;
  }

  W.sg5SearchGo = { jump: jump, mda: mda, compare: compare, map: map, weather: weather, comic: comic };
})();
