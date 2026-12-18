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
          | 'mdaSearchWrap' | 'mdaModeBar' ...
     period2: '1y' | '3y' | '5y' | 'all'  (실거래가 추이 기간 탭)            */
  function mda(tab, id, period2) {
    var want = tab === 'econ' ? 'econ' : 'region';
    var target = id || 'sg5MarketDataAnalysis';

    jump('sg5MarketDataAnalysis', true);

    function settle(flash) {
      var load = D.getElementById('mdaP2Load');
      if (!D.getElementById(target)) return false;
      jump(target, flash);
      return !!load;
    }

    setTimeout(function () {
      var md = W.sg5MarketData;
      if (md && typeof md.setTab === 'function') {
        try { if (!md.state || md.state.tab !== want) md.setTab(want); } catch (e) {}
      }
      setTimeout(function () {
        if (period2) {
          var b = D.querySelector('#sg5MarketDataAnalysis [data-mda-p2="' + period2 + '"]');
          if (b && !b.classList.contains('on')) { try { b.click(); } catch (e) {} }
        }
        /* 기간 탭을 누르면 과거 실거래(21년치)를 받는 동안 로딩 문구가 잠깐 보인다.
           자료가 도착해 카드가 다시 그려질 때까지 기다렸다가 그 자리로 맞춘다. */
        var tries = 0;
        function waitReady() {
          tries++;
          var loading = settle(tries === 1);
          if (loading && tries < 14) { setTimeout(waitReady, 220); return; }
          if (period2) setTimeout(function () { jump(target, false); }, 600);
        }
        setTimeout(waitReady, period2 ? 320 : 160);
      }, 220);
    }, 380);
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
