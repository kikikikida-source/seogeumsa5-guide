/* ══════════════════════════════════════════════════════════════════════════
   v499 · UI/UX 7대 고도화 (v498.1 전수 점검에서 고른 7가지 전체)

   ① 실거래가 추이 — 배지 분리·x축 끝 라벨 간격        (sg5-v430-marketdata.js)
   ② 지도 이름표 유형색 AA 대비 + 단계 캡션 크기        (index.html · 이 파일 CSS)
   ③ 잔여 44px 미달 터치 5종 보완                      (이 파일 CSS · index.html 칩)
   ④ 홈 '내 조건 설정' 시트 중복 제목·안내 정리        (이 파일 CSS/JS · sg5-v358-home.js)
   ⑤ '내 돈 계산' 같은 그룹 계산기 전환 줄 상단 고정   (이 파일 CSS/JS)
   ⑥ '공동명의 설계표' 내 권리가액 기준 통일           (sg5-v223.js)
   ⑦ 오늘의 신문 부산 기온 표기 통일                   (이 파일 JS · sg5-v351-wxmap.js)
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v499) return;
  window.__sg5v499 = 1;

  var D = document, W = window;
  function $(s, r) { try { return (r || D).querySelector(s); } catch (e) { return null; } }
  function $$(s, r) { try { return Array.prototype.slice.call((r || D).querySelectorAll(s)); } catch (e) { return []; } }

  /* ════════════════════════════════════════════════════════════════════════
     CSS
     ════════════════════════════════════════════════════════════════════════ */
  var CSS = `
/* ══ ② 지도 이름표 — 라이트/다크 AA 4.5:1+ · 유형은 색 점으로 · 단계 10.5px ══ */
html:root[data-theme] body #rgMap:not(.jb-sat) .um-zlab:not(.is-mine) {
  color: var(--zlf, #1D4ED8) !important;
  border-color: var(--zc, #2563EB) !important;
}
html:root[data-theme] body #rgMap .um-zlab:not(.is-mine)::before {
  content: ""; flex: 0 0 auto; width: 6px; height: 6px; margin-right: 4px;
  border-radius: 50%; background: var(--zc, #2563EB);
}
html:root[data-theme] body #rgMap .um-zlab.is-mine {
  color: #FFFFFF !important; background: #0F295C !important; border-color: #0F295C !important;
}
html:root[data-theme="dark"] body #rgMap:not(.jb-sat) .um-zlab:not(.is-mine) {
  color: #F4F8FF !important;
  background: #17243B !important;
  border-color: rgba(255, 255, 255, .28) !important;
}
html:root[data-theme="dark"] body #rgMap .um-zlab:not(.is-mine)::before {
  background: var(--zcd, #60A5FA) !important;
}
html:root[data-theme="dark"] body #rgMap .um-zlab.is-mine {
  background: #1D4ED8 !important; border-color: #1D4ED8 !important; color: #FFFFFF !important;
}
html:root[data-theme] body #rgMap .um-zlab .um-zlab-st {
  font-size: 10.5px !important; line-height: 1.25 !important; padding: 1px 5px !important;
}
html:root[data-theme] body #rgMap .um-zlab.is-pt .um-zlab-st {
  font-size: 10.5px !important; padding: 1px 4px !important;
}

/* ══ ③-① 지도 검색 지우기 ✕ — 44×44 터치, 보이는 원은 28px ════════════════ */
html:root[data-theme] body .v420-search .v420-clr {
  width: 44px !important; height: 44px !important; margin: 0 -10px 0 0 !important;
  background: transparent !important; border-radius: 12px !important;
  display: none; place-items: center; font-size: 0 !important;
}
html:root[data-theme] body .v420-search.has-text .v420-clr { display: grid !important; }
html:root[data-theme] body .v420-search .v420-clr::before {
  content: "✕"; width: 28px; height: 28px; border-radius: 999px;
  display: grid; place-items: center; background: rgba(120, 120, 128, .18);
  color: #334155; font-size: 13px; font-weight: 900; line-height: 1;
}
html:root[data-theme="dark"] body .v420-search .v420-clr::before {
  background: rgba(255, 255, 255, .14); color: #DCE7F6;
}

/* ══ ③-② 자료실 고시·공문 캐러셀 점 — 점은 6px 그대로, 버튼은 44×44 ════════ */
html:root[data-theme] body .ap-dots { gap: 0 !important; }
html:root[data-theme] body .ap-dot {
  width: 44px !important; height: 44px !important; min-width: 44px !important; min-height: 44px !important;
  background: transparent !important; border-radius: 0 !important;
  display: grid !important; place-items: center; padding: 0 !important;
}
html:root[data-theme] body .ap-dot::before {
  content: ""; display: block; width: 6px; height: 6px; border-radius: 999px;
  background: var(--ap-hair-2, #C7CED8);
  transition: width .2s var(--ap-ease, ease), background .2s ease;
}
html:root[data-theme] body .ap-dot.is-on::before { width: 18px; background: var(--ap-ink, #0F172A); }

/* ══ ③-③ 옆 구역 1:1 비교 칩·버튼 44px ════════════════════════════════════ */
html:root[data-theme] body #zcChips button {
  min-height: 44px !important; box-sizing: border-box;
}
html:root[data-theme] body #zoneCompare .zc-acts .kk-btn,
html:root[data-theme] body #zoneCompare .zc-acts .zc-go {
  min-height: 44px !important; height: 44px !important; box-sizing: border-box;
  display: inline-flex !important; align-items: center; justify-content: center;
}

/* ══ ③-④ 동행방 약도 '크게 보기' 모달 닫기 ═════════════════════════════════ */
html:root[data-theme] body #sg5DirZoomModal .sg5-dz-btn {
  min-height: 44px !important; min-width: 44px !important; box-sizing: border-box;
  display: inline-flex !important; align-items: center; justify-content: center;
  padding: 0 14px !important;
}

/* ══ ③-⑤ 첫 방문 온보딩 ✕ ════════════════════════════════════════════════ */
html:root[data-theme] body #v185Onb .v185-onb-x {
  width: 44px !important; height: 44px !important; min-width: 44px; min-height: 44px;
  margin: -10px -10px -10px 0 !important; box-sizing: border-box;
}

/* ══ ④ 홈 '내 조건 설정' 시트 — 제목 1개 · 짧은 부제 · 바로 입력 ═════════════ */
html:root[data-theme] body #sg5MySheet #sg5MySheetT { margin-bottom: 3px; }
html:root[data-theme] body #sg5MySheet .sg5ms-s {
  font-size: .71rem !important; line-height: 1.45 !important; margin-bottom: 8px !important;
  letter-spacing: -.02em;
}
html:root[data-theme] body #sg5MySheetBody #rvMy > .an-card-h { display: none !important; }
html:root[data-theme] body #sg5MySheetBody #rvMy .rv-my-title,
html:root[data-theme] body #sg5MySheetBody #rvMy .rv-my-sub { display: none !important; }
html:root[data-theme] body #sg5MySheetBody #rvMy .rv-my-form { margin-top: 0 !important; }
html:root[data-theme] body #sg5MySheetBody #rvMy .rv-my-types { margin-top: 2px !important; }
/* 권리가액 입력 포커스 — 1겹 테두리 */
html:root[data-theme] body #sg5MySheetBody #rvMy .rv-my-input input:focus,
html:root[data-theme] body #sg5MySheetBody #rvMy .rv-my-input input:focus-visible {
  outline: none !important;
  border: 1.5px solid var(--an-brand, #3182F6) !important;
  box-shadow: none !important;
}
/* '내 나이로 보기' — 입력을 방해하지 않는 보조 링크로 맨 아래 */
html:root[data-theme] body #sg5MySheetBody .v242-agelink {
  display: block !important; width: fit-content; margin: 10px auto 0 !important;
  padding: 6px 4px !important; font-size: 11.5px !important; font-weight: 800 !important;
  color: var(--muted, #6B7789) !important; text-decoration: underline !important;
  text-underline-offset: 2px; background: transparent !important; border: 0 !important;
}

/* ══ ⑤ 내 돈 계산 — 현재 계산기 전환 줄을 4탭 sticky 에 붙여 함께 고정 ═══════ */
html:root[data-theme] body #biz-calc .sg5c3 {
  position: sticky;
  top: calc(var(--sg5-hdr-h, 66px) + var(--v250-nav-h, 62px) + var(--sg5c3-off, 62px));
  z-index: 57;
  margin: -2px calc(-1 * var(--v481-bleed-l, 10px)) 8px;
  padding: 0 var(--v481-bleed-l, 10px) 6px;
  background: var(--bg, #F4F6F9);
  border-radius: 0 0 16px 16px;
  box-shadow: 0 12px 16px -14px rgba(15, 23, 42, .42);
}
html:root[data-theme="dark"] body #biz-calc .sg5c3 {
  background: #070C15;
  box-shadow: 0 12px 16px -14px rgba(0, 0, 0, .9);
}
html:root[data-theme] body #biz-calc .sg5c3-list { max-height: 52vh; }

/* ══ ⑥ 공동명의 설계표 — 예상 분양가·내 권리가액 라벨 줄 높이를 맞춘다 ═══════ */
html:root[data-theme] body .v223-grid2 .v223-field > label,
html:root[data-theme] body .v223-grid2 .v223-jn-lb { min-height: 22px; display: flex; align-items: center; }
html:root[data-theme] body .v223-jn-lb { justify-content: space-between; }
`;

  function injectCss() {
    var el = D.getElementById('sg5V499Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V499Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== 'v499') { el.textContent = CSS; el.setAttribute('data-v', 'v499'); }
  }

  /* ════════════════════════════════════════════════════════════════════════
     ④ 홈 '내 조건 설정' — '내 나이로 보기' 링크를 입력 맨 아래 보조 링크로
     ════════════════════════════════════════════════════════════════════════ */
  function tidyMySheet() {
    var link = D.getElementById('v242AgeLink');
    var form = $('#sg5MySheetBody #rvMy .rv-my-form');
    if (!link || !form) return;
    if (link.parentNode === form && form.lastElementChild === link) return;
    form.appendChild(link);
  }

  /* ════════════════════════════════════════════════════════════════════════
     ⑤ 계산기 전환 줄 sticky 위치 — 4탭 래퍼 높이를 재어 CSS 변수로 넘긴다
     ════════════════════════════════════════════════════════════════════════ */
  function syncCalcSticky() {
    var pane = D.getElementById('biz-calc');
    if (!pane) return;
    var wrap = pane.querySelector('.sg5calc-sticky');
    if (!wrap) return;
    var h = Math.round(wrap.getBoundingClientRect().height);
    if (!h) return;
    /* 래퍼 아래 마진 4px + 여유 2px */
    pane.style.setProperty('--sg5c3-off', (h + 4) + 'px');
  }

  /* ════════════════════════════════════════════════════════════════════════
     ⑦ 오늘의 신문 머리 기온 = 전국날씨 스트립과 같은 원천(부산 오늘 최저/최고)
     ════════════════════════════════════════════════════════════════════════ */
  function wxBusanToday() {
    try {
      if (W.sg5WxMap && typeof W.sg5WxMap.busanToday === 'function') {
        var r = W.sg5WxMap.busanToday();
        if (r) return r;
      }
    } catch (e) {}
    try {
      var o = JSON.parse(localStorage.getItem('sg5.wxmap.v1') || 'null');
      var b = o && o.data && o.data.busan;
      var day = b && b.days && b.days[0];
      if (day && (day.tmin != null || day.tmax != null)) {
        return { tmin: day.tmin, tmax: day.tmax };
      }
    } catch (e2) {}
    return null;
  }
  function fmtRange(r) {
    if (!r) return '';
    var lo = r.tmin == null ? '—' : Math.round(r.tmin) + '°';
    var hi = r.tmax == null ? '—' : Math.round(r.tmax) + '°';
    if (r.tmin == null && r.tmax == null) return '';
    return lo + '/' + hi;   /* 스트립 표기(부산 2°/8°)와 같은 모양 */
  }
  function syncNewsTemp() {
    var root = D.getElementById('newsPaperRoot');
    if (!root) return;
    var r = wxBusanToday();
    var txt = fmtRange(r);
    if (!txt) return;
    var el = root.querySelector('.np-wtemp');
    if (el && el.textContent !== txt) el.textContent = txt;
    var card = root.querySelector('.np-wcard');
    if (card) {
      var cond = card.querySelector('.np-wcond');
      var lab = '부산 날씨 ' + txt + ' ' + (cond ? cond.textContent.replace(/^부산\s*·\s*/, '') : '');
      if (card.getAttribute('aria-label') !== lab) card.setAttribute('aria-label', lab);
    }
  }

  /* ════════════════════════════════════════════════════════════════════════
     실행 · 감시
     ════════════════════════════════════════════════════════════════════════ */
  function pass() {
    try { tidyMySheet(); } catch (e) {}
    try { syncCalcSticky(); } catch (e) {}
    try { syncNewsTemp(); } catch (e) {}
  }

  function boot() {
    try { injectCss(); } catch (e) {}
    pass();
    [80, 250, 600, 1200, 2400, 4000, 7000].forEach(function (ms) { setTimeout(pass, ms); });
    W.addEventListener('resize', function () { setTimeout(pass, 60); });
    D.addEventListener('themechange', function () { setTimeout(pass, 60); });
    /* 시트·뉴스·계산기는 늦게 다시 그려진다 — 바뀔 때마다 한 번씩 맞춘다 */
    if (W.MutationObserver) {
      try {
        var mo = new MutationObserver(function () { clearTimeout(mo.__t); mo.__t = setTimeout(pass, 120); });
        [D.body, D.getElementById('newsPaperRoot'), D.getElementById('pane-home'), D.getElementById('biz-calc')].forEach(function (n) {
          if (n) { try { mo.observe(n, { childList: true, subtree: true }); } catch (e) {} }
        });
      } catch (e) {}
    }
    /* 날씨 원천이 늦게 갱신되는 동안(첫 1분)은 가볍게 다시 맞춘다 */
    var tries = 0;
    var iv = setInterval(function () {
      syncNewsTemp();
      if (++tries > 30) clearInterval(iv);
    }, 2000);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  W.__sg5v499 = { pass: pass, syncNewsTemp: syncNewsTemp };
})();
