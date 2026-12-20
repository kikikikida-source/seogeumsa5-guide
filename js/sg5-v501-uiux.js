/* ══════════════════════════════════════════════════════════════════════════
   v501 · UI/UX 7대 고도화 (v500 라이브 전수 점검에서 고른 7가지 전체)

   ① 지도 이름표 겹침 해소 — v494 의 `display:inline-flex !important` 가
      v403 의 `.v403-hide` 숨김 규칙을 덮어 가려진 이름표가 되살아나던 문제
      (첫 화면 복산1↔명장동29-27 51×20px, 금정구 필터 후 30쌍) 을 고친다.
      + v403 안전 구역에 이번에 새로 붙는 '적용 필터 칩'(#umFsActive) 포함.
   ② 다크·라이트 잔여 AA 저대비 보정 — .v185-btn.pri · .dtl-more · .pd-r ·
      .section-kicker · .dl-src · 다크 .hq-eyebrow · .arc-btn.ghost · .sg5cm-fab
   ③ 잔여 44px 미달 터치 타깃 — 단지 모달(기간·구분 세그먼트, 매물 분포 열 8개) ·
      기사 모달(이전/다음) · 30초 설정 시트(평형 칩·가늠하기·내 나이로 보기·
      처음이신가요) · 지도 필터 시트 칩 22개
   ④ 홈 → 지도 열었다 닫으면 홈 scrollY 가 0으로 초기화되던 문제
   ⑤ 목차 시트(#sg5BizToc · #v256Toc · #a246Sheet) 현재 섹션 active ·
      aria-current="true" + 해당 항목이 보이도록 목록 스크롤
   ⑥ 지도 활성 필터 조건 칩(예: `금정구 ×`) 상단 표시 + 탭 한 번에 해제 ·
      필터 버튼 aria-label 에 조건·곳 수 반영
   ⑦ 시트·모달이 열린 동안 배경 페이지 스크롤 잠금(scroll bleed) · 닫을 때
      스크롤 위치 그대로 복원
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v501) return;
  window.__sg5v501 = 1;

  var D = document, W = window;
  function $(s, r) { try { return (r || D).querySelector(s); } catch (e) { return null; } }
  function $$(s, r) { try { return Array.prototype.slice.call((r || D).querySelectorAll(s)); } catch (e) { return []; } }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ════════════════════════════════════════════════════════════════════════
     CSS
     ════════════════════════════════════════════════════════════════════════ */
  var CSS = `
/* ══ ① 지도 이름표 — v494 display 규칙보다 우선하는 숨김 ═══════════════════ */
html:root[data-theme] body #rgMap .um-zlab.v403-hide { display: none !important; }

/* ══ ② AA 4.5:1+ — 주 버튼 · 링크 · 캡션 · 배지 · 다크 잔여 ═══════════════ */
html:root[data-theme] body .v185-btn.pri {
  background: #0A63C4 !important; border-color: #0A63C4 !important; color: #FFFFFF !important;
}
html:root[data-theme="light"] body .dtl-more { color: #0A4E9E !important; }
html:root[data-theme="dark"] body .dtl-more { color: #7FC0FF !important; }
html:root[data-theme="light"] body .dl-src { color: #364152 !important; opacity: 1 !important; }
html:root[data-theme="dark"] body .dl-src { opacity: 1 !important; }
html:root[data-theme="light"] body #asilNationalBox .pd-card:not(.pd-a) .pd-r { color: #1558B0 !important; }
html:root[data-theme="light"] body .section:not(.sky-att):not(.ai-lounge-sec) .section-kicker {
  color: #2F3D54 !important;
}
html:root[data-theme="dark"] body #loungeHealthQuiz .hq-eyebrow { color: #7FB8FF !important; }
html:root[data-theme="dark"] body .arc-btn.ghost { color: #7CBFFF !important; }
html:root[data-theme] body .sg5cm-fab {
  background: #2A58D6 !important; color: #FFFFFF !important;
}

/* ══ ③ 44px 터치 타깃 ═══════════════════════════════════════════════════ */
/* 기사 모달 이전/다음 기사 */
html:root[data-theme] body .nm-flip-btn {
  min-height: 44px !important; height: 44px !important; box-sizing: border-box;
}
/* 단지 상세 모달 — 기간(1년/3년/5년) · 매매·전세/월세 · 매매/전세/월세 */
html:root[data-theme] body #sg5AptModal .dl-seg button,
html:root[data-theme] body #sg5AptModal .dl-period-tabs button {
  position: relative !important; min-width: 44px !important;
}
html:root[data-theme] body #sg5AptModal .dl-seg button::after,
html:root[data-theme] body #sg5AptModal .dl-period-tabs button::after {
  content: ""; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  width: 100%; min-width: 44px; height: 44px;
}
/* 단지 상세 모달 — 매물 분포 기둥 8개 (보이는 폭은 그대로, 손가락 44px) */
html:root[data-theme] body #sg5AptModal .apt-dist-bars {
  gap: 2px !important; padding-left: 0 !important; padding-right: 0 !important;
  margin-left: -4px !important; margin-right: -4px !important;
}
html:root[data-theme] body #sg5AptModal .apt-dist-col { position: relative !important; }
html:root[data-theme] body #sg5AptModal .apt-dist-col::after {
  content: ""; position: absolute; left: 50%; top: 0; bottom: 0;
  width: 44px; transform: translateX(-50%);
}
/* 30초 설정 시트 — 평형 칩 · 지분으로 가늠하기 · 내 나이로 보기 · 처음이신가요 */
html:root[data-theme] body #sg5MySheet .rv-type { position: relative !important; }
html:root[data-theme] body #sg5MySheet .rv-type::after {
  content: ""; position: absolute; left: 0; right: 0; top: -3px; bottom: -3px;
}
html:root[data-theme] body #anMyForm button[onclick*="sg5OpenRightCalc"] {
  min-height: 44px !important; padding: 10px 12px !important; box-sizing: border-box;
  display: flex !important; align-items: center !important; justify-content: center !important;
  line-height: 1.35;
}
html:root[data-theme] body #sg5MySheetBody .v242-agelink {
  min-height: 44px !important; padding: 0 12px !important; box-sizing: border-box;
  display: flex !important; align-items: center !important; justify-content: center !important;
  width: fit-content !important; margin: 10px auto 0 !important;
}
html:root[data-theme] body #sg5MySheet .sg5ms-more {
  min-height: 44px !important; padding: 8px 12px !important; box-sizing: border-box;
  display: flex !important; align-items: center !important; justify-content: center !important;
  line-height: 1.35;
}
/* 지도 필터 시트 칩 22개 */
html:root[data-theme] body .um-card .um-fsp-row .um-chip {
  min-height: 44px !important; height: 44px !important;
}
html:root[data-theme] body .um-card .um-fsp-row .um-chip { box-sizing: border-box; }

/* ══ ⑥ 지도 활성 필터 조건 칩 ════════════════════════════════════════════ */
html:root[data-theme] body .um-card.is-fs #umFsActive {
  position: absolute; top: calc(62px + env(safe-area-inset-top, 0px));
  left: 72px; right: 60px; height: 44px; z-index: 647; display: none;
  align-items: center; gap: 6px; overflow-x: auto; overflow-y: hidden;
  -webkit-overflow-scrolling: touch; scrollbar-width: none; box-sizing: border-box;
}
html:root[data-theme] body .um-card.is-fs #umFsActive.has { display: flex; }
html:root[data-theme] body #umFsActive::-webkit-scrollbar { display: none; }
html:root[data-theme] body #umFsActive .um-fsac {
  flex: 0 0 auto; display: inline-flex; align-items: center; gap: 5px;
  height: 44px; padding: 0 12px; border-radius: 999px; box-sizing: border-box;
  border: 1px solid #B7D2F4; background: #FFFFFF; color: #0A4A96;
  font-family: inherit; font-size: 12.5px; font-weight: 800; letter-spacing: -.02em; line-height: 1;
  box-shadow: 0 2px 10px rgba(15, 23, 42, .18); cursor: pointer;
  -webkit-tap-highlight-color: transparent; white-space: nowrap;
}
html:root[data-theme] body #umFsActive .um-fsac b {
  font-size: 15px; font-weight: 900; line-height: 1; color: #54749E; margin-top: -1px;
}
html:root[data-theme] body #umFsActive .um-fsac:active { transform: scale(.96); }
html:root[data-theme="dark"] body #umFsActive .um-fsac {
  background: #1B2027; color: #DCE9FF; border-color: rgba(120, 180, 255, .42);
  box-shadow: 0 2px 10px rgba(0, 0, 0, .5);
}
html:root[data-theme="dark"] body #umFsActive .um-fsac b { color: #9BB9E0; }

/* ══ ⑤ 목차 시트 — 현재 섹션 강조 ════════════════════════════════════════ */
html:root[data-theme] body #sg5BizToc .a246-ch.is-active,
html:root[data-theme] body #v256Toc .a246-ch.is-active,
html:root[data-theme] body #a246Sheet .a246-ch.is-active {
  background: rgba(49, 130, 246, .12) !important; font-weight: 900 !important;
  box-shadow: inset 3px 0 0 #1F6FE5 !important;
}
html:root[data-theme] body #sg5BizToc .a246-ch.is-active i,
html:root[data-theme] body #v256Toc .a246-ch.is-active i,
html:root[data-theme] body #a246Sheet .a246-ch.is-active i {
  background: #1F6FE5 !important; color: #FFFFFF !important;
}
html:root[data-theme="dark"] body #sg5BizToc .a246-ch.is-active,
html:root[data-theme="dark"] body #v256Toc .a246-ch.is-active,
html:root[data-theme="dark"] body #a246Sheet .a246-ch.is-active {
  background: rgba(90, 160, 255, .18) !important;
  box-shadow: inset 3px 0 0 #6FB1FF !important;
}

/* ══ ⑦ 시트·모달 배경 스크롤 잠금 ════════════════════════════════════════ */
html.sg5-v501-scroll-lock, html.sg5-v501-scroll-lock body {
  overflow: hidden !important; overscroll-behavior: none !important;
}
.rv-sheet-bg, .a246-sheet-bg, .a248-sheet-bg, .sg5cm-bd, .att-mbg, .sky-sheet-bg,
.arc-modal-bd, .arc-modal-backdrop .arc-bd {
  touch-action: none; overscroll-behavior: contain;
}
.rv-sheet-card, .a246-sheet-card, .news-modal, .sg5cm-panel, .att-modal, .sky-sheet-card,
.jb-body, .jb-panel {
  overscroll-behavior: contain;
}
/* v505 — 구역 상세 시트(#jbSheet) 내부 스크롤 허용: v501 허용 목록에 .jb-body 가 빠져
   터치 스와이프·휠이 전부 막히던 회귀 수정. 배경 잠금은 .jb-sheet 가 계속 담당한다. */
.jb-body { touch-action: pan-y; -webkit-overflow-scrolling: touch; }
.jb-tblwrap { touch-action: pan-x pan-y; overscroll-behavior-x: contain; }
`;

  function injectCss() {
    var el = D.getElementById('sg5V501Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V501Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== 'v501') { el.textContent = CSS; el.setAttribute('data-v', 'v501'); }
  }

  /* ════════════════════════════════════════════════════════════════════════
     ⑥ 지도 활성 필터 조건 칩
     ════════════════════════════════════════════════════════════════════════ */
  function chipLabel(el) {
    if (!el) return '';
    return String(el.textContent || '').replace(/\s*\d+\s*$/, '').replace(/\s+/g, ' ').trim();
  }
  function filterState() {
    var k = $('#umChipsK .um-chip.is-on'), g = $('#umChipsG .um-chip.is-on'), s = $('#umChipsS .um-chip.is-on');
    return {
      k: k ? (k.getAttribute('data-fsk') || '전체') : '전체',
      g: g ? (g.getAttribute('data-fsg') || '전체') : '전체',
      s: s ? (s.getAttribute('data-fss') || '전체') : '전체',
      kl: chipLabel(k), gl: chipLabel(g), sl: chipLabel(s)
    };
  }
  function ensureActiveBox() {
    var stage = $('.um-card .um-stage') || $('.um-stage');
    if (!stage) return null;
    var box = $('#umFsActive');
    if (!box) {
      box = D.createElement('div');
      box.id = 'umFsActive';
      box.className = 'um-fs-active';
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', '적용 중인 필터 조건');
      stage.appendChild(box);
      box.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('.um-fsac') : null;
        if (!b) return;
        e.preventDefault();
        clearFilter(b.getAttribute('data-grp'));
      });
    }
    return box;
  }
  function clearFilter(grp) {
    var id = grp === 'K' ? 'umChipsK' : (grp === 'G' ? 'umChipsG' : 'umChipsS');
    var wrap = $('#' + id);
    if (!wrap) return;
    var attr = grp === 'K' ? 'data-fsk' : (grp === 'G' ? 'data-fsg' : 'data-fss');
    var all = $$('.um-chip', wrap).filter(function (c) { return c.getAttribute(attr) === '전체'; })[0];
    if (all) { try { all.click(); } catch (e) {} }
    setTimeout(paintActive, 80);
    setTimeout(paintActive, 360);
  }
  function paintActive() {
    try {
      var card = $('.um-card');
      if (!card) return;
      var fs = card.classList.contains('is-fs');
      var box = ensureActiveBox();
      if (!box) return;
      var st = filterState();
      var items = [];
      if (st.k !== '전체') items.push(['K', st.k, st.kl || st.k]);
      if (st.g !== '전체') items.push(['G', st.g, st.gl || st.g]);
      if (st.s !== '전체') items.push(['S', st.s, st.sl || st.s]);
      var sig = items.map(function (x) { return x[0] + ':' + x[1]; }).join('|');
      if (box.__sig !== sig) {
        box.__sig = sig;
        box.innerHTML = items.map(function (it) {
          return '<button type="button" class="um-fsac" data-grp="' + it[0] + '" data-val="' + esc(it[1]) +
            '" aria-label="' + esc(it[2]) + ' 필터 해제"><span>' + esc(it[2]) + '</span><b aria-hidden="true">×</b></button>';
        }).join('');
      }
      var show = fs && items.length > 0;
      if (box.classList.contains('has') !== show) box.classList.toggle('has', show);

      var btn = $('#umFsFilterBtn');
      if (btn && fs) {
        var br = btn.getBoundingClientRect();
        var layer = $('#umLayerBtn');
        var lr = layer ? layer.getBoundingClientRect() : null;
        var left = Math.max(12, Math.round(br.right + 8));
        var right = Math.max(12, Math.round(W.innerWidth - ((lr ? lr.left : W.innerWidth - 56) - 8)));
        if (box.style.left !== left + 'px') box.style.left = left + 'px';
        if (box.style.right !== right + 'px') box.style.right = right + 'px';
      }
      if (btn) {
        var badge = btn.querySelector('.um-fsf-n');
        if (badge) {
          if (items.length > 0) { badge.textContent = String(items.length); badge.hidden = false; }
          else badge.hidden = true;
        }
        var names = [st.k !== '전체' ? st.kl : '', st.g !== '전체' ? st.gl : '', st.s !== '전체' ? st.sl : '']
          .filter(Boolean).join(' · ');
        var shown = null;
        try {
          var a = W.sg5Unified;
          if (a && a.counts) shown = a.counts(st.k, st.g, st.s);
        } catch (e) {}
        var lab = names
          ? '정비구역 필터 — ' + names + ' 적용 중' + (shown != null ? ', ' + shown + '곳' : '')
          : '정비구역 필터 — 유형·구·군·단계';
        if (btn.getAttribute('aria-label') !== lab) btn.setAttribute('aria-label', lab);
      }
      if (fs && W.SG5V403 && typeof W.SG5V403.schedule === 'function') W.SG5V403.schedule(160);
    } catch (e) { try { W.__v501err = String(e && e.stack || e); } catch (e2) {} }
  }

  /* ════════════════════════════════════════════════════════════════════════
     ④ 홈 → 지도 열었다 닫으면 홈 scrollY 복원
     ════════════════════════════════════════════════════════════════════════ */
  var mapSaved = { tab: '', y: 0, at: 0 };
  function wrapMapOpen() {
    if (typeof W.sg5OpenMap === 'function' && !W.sg5OpenMap.__v501) {
      var orig = W.sg5OpenMap;
      var f = function () {
        try {
          mapSaved.tab = D.body.getAttribute('data-rv-tab') || 'home';
          mapSaved.y = W.pageYOffset || D.documentElement.scrollTop || 0;
          mapSaved.at = Date.now();
        } catch (e) {}
        return orig.apply(this, arguments);
      };
      f.__v501 = 1;
      try { W.sg5OpenMap = f; } catch (e) {}
    }
  }
  function restoreAfterMap() {
    if (mapSaved.tab !== 'home' || !mapSaved.y) { mapSaved.tab = ''; mapSaved.y = 0; return; }
    var y = mapSaved.y;
    mapSaved.tab = ''; mapSaved.y = 0;
    if ((D.body.getAttribute('data-rv-tab') || 'home') !== 'home') return;
    var moved = false;
    function cancel() { moved = true; }
    ['touchstart', 'wheel', 'keydown', 'pointerdown'].forEach(function (k) {
      W.addEventListener(k, cancel, { capture: true, passive: true, once: true });
    });
    function go() {
      if (moved) return;
      if ((D.body.getAttribute('data-rv-tab') || 'home') !== 'home') return;
      var card = $('.um-card');
      if (card && card.classList.contains('is-fs')) return;
      try { W.scrollTo({ top: y, left: 0, behavior: 'instant' }); }
      catch (e) { try { W.scrollTo(0, y); } catch (e2) {} }
    }
    requestAnimationFrame(function () { requestAnimationFrame(go); });
    setTimeout(go, 90);
    setTimeout(go, 330);
  }
  var wasFs = null;
  function onFsMutation() {
    var card = $('.um-card');
    if (!card) return;
    var now = card.classList.contains('is-fs');
    if (wasFs === null) { wasFs = now; return; }
    if (now === wasFs) return;
    wasFs = now;
    if (!now) {
      try { restoreAfterMap(); } catch (e) {}
      setTimeout(paintActive, 80);
    } else {
      setTimeout(paintActive, 120);
    }
  }
  function watchCardFs() {
    var card = $('.um-card');
    if (!card || card.__v501fs) return;
    card.__v501fs = 1;
    wasFs = card.classList.contains('is-fs');
    try {
      new W.MutationObserver(onFsMutation).observe(card, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
  }

  /* ════════════════════════════════════════════════════════════════════════
     ⑤ 목차 시트 — 현재 보고 있는 섹션 강조 + 보이도록 스크롤
     ════════════════════════════════════════════════════════════════════════ */
  function goAttr(btn) {
    return btn.getAttribute('data-sg5bt-go') || btn.getAttribute('data-v256toc-go') || btn.getAttribute('data-a246-go') || '';
  }
  function spyLine() {
    var hdr = D.getElementById('rvHeader');
    var hr = hdr ? hdr.getBoundingClientRect() : null;
    var nav = $('.rv-pane.is-active .v250-nav');
    var nr = nav ? nav.getBoundingClientRect() : null;
    var hb = (hr && hr.height && hr.bottom > 20 && hr.bottom < 200) ? hr.bottom : 66;
    var nh = (nr && nr.height && nr.top > -20 && nr.top < 260) ? nr.height : 62;
    return hb + nh + 12;
  }
  function visibleRect(id) {
    if (!id) return null;
    var el = D.getElementById(id);
    if (!el) return null;
    try {
      var cs = W.getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') return null;
    } catch (e) {}
    var r = el.getBoundingClientRect();
    if (r.height < 10 || r.width < 10) return null;
    return { id: id, top: r.top, bottom: r.bottom };
  }
  /* 보이는 모든 섹션 중 지금 화면 위쪽에 걸친 섹션 */
  function currentSectionId() {
    var line = spyLine();
    var pane = $('.rv-pane.is-active') || D;
    var vis = [];
    $$('section[id]', pane).forEach(function (el) {
      var v = visibleRect(el.id);
      if (v) vis.push(v);
    });
    if (!vis.length) return '';
    vis.sort(function (a, b) { return a.top - b.top; });
    var i;
    for (i = 0; i < vis.length; i++) {
      if (vis[i].top <= line && vis[i].bottom > line + 10) return vis[i].id;
    }
    for (i = 0; i < vis.length; i++) {
      if (vis[i].top > line) return vis[i].id;
    }
    return vis[vis.length - 1].id;
  }
  /* 목차 항목(ids) 중 현재 위치에 가장 가까운 항목 */
  function nearestId(ids) {
    var line = spyLine();
    var vis = [];
    ids.forEach(function (id) {
      var v = visibleRect(id);
      if (v) vis.push(v);
    });
    if (!vis.length) return '';
    vis.sort(function (a, b) { return a.top - b.top; });
    var best = '';
    for (var i = 0; i < vis.length; i++) {
      if (vis[i].top <= line) best = vis[i].id;
    }
    if (best && visibleRect(best) && visibleRect(best).bottom > line + 10) return best;
    for (i = 0; i < vis.length; i++) {
      if (vis[i].top > line) return vis[i].id;
    }
    return best || vis[vis.length - 1].id;
  }
  function enhanceTocSheet(sheet) {
    if (!sheet) return;
    var btns = $$('.a246-ch', sheet).filter(function (b) {
      return goAttr(b);
    });
    if (!btns.length) return;
    var ids = btns.map(goAttr);
    var curAll = currentSectionId();
    /* 사업 목차 — 지금 섹션이 '핵심 12개' 밖이면 전체 항목을 펼쳐 보여 준다 */
    if (sheet.id === 'sg5BizToc' && curAll && ids.indexOf(curAll) < 0) {
      var more = $('[data-sg5bt-more]', sheet);
      if (more) {
        more.click();
        setTimeout(function () { enhanceTocSheet(sheet); }, 50);
        return;
      }
    }
    var curId = (curAll && ids.indexOf(curAll) >= 0) ? curAll : nearestId(ids);
    if (!curId) {
      var nowEl = sheet.querySelector('.a246-ch.is-now');
      if (nowEl) curId = goAttr(nowEl);
    }
    var active = null;
    btns.forEach(function (b) {
      var on = goAttr(b) === curId;
      b.classList.toggle('is-active', on);
      b.classList.toggle('is-now', on);
      if (on) { b.setAttribute('aria-current', 'true'); active = b; }
      else b.removeAttribute('aria-current');
    });
    if (!active) return;
    function scrollToActive() {
      var card = sheet.querySelector('.a246-sheet-card');
      if (!card) return;
      var h = active.offsetHeight || 44;
      var top = active.offsetTop - Math.max(0, (card.clientHeight - h) / 2);
      try { card.scrollTop = Math.max(0, top); } catch (e) {}
    }
    scrollToActive();
    setTimeout(scrollToActive, 120);
  }
  var tocOpen = {};
  function checkTocOpen() {
    try {
      ['sg5BizToc', 'v256Toc', 'a246Sheet'].forEach(function (id) {
        var sheet = D.getElementById(id);
        if (!sheet) return;
        var open = sheet.classList.contains('is-open');
        if (open && !tocOpen[id]) {
          tocOpen[id] = 1;
          setTimeout(function () { if (sheet.classList.contains('is-open')) enhanceTocSheet(sheet); }, 30);
          setTimeout(function () { if (sheet.classList.contains('is-open')) scrollActiveOnly(sheet); }, 430);
        } else if (!open) {
          tocOpen[id] = 0;
        }
      });
    } catch (e) {}
  }
  function scrollActiveOnly(sheet) {
    var active = sheet.querySelector('.a246-ch.is-active');
    if (!active) return;
    var card = sheet.querySelector('.a246-sheet-card');
    if (!card) return;
    var h = active.offsetHeight || 44;
    var top = active.offsetTop - Math.max(0, (card.clientHeight - h) / 2);
    try { card.scrollTop = Math.max(0, top); } catch (e) {}
  }

  /* ════════════════════════════════════════════════════════════════════════
     ⑦ 시트·모달 배경 스크롤 잠금
     ════════════════════════════════════════════════════════════════════════ */
  var LOCK_SEL = [
    '.rv-sheet:not([hidden])',
    '.a246-sheet.is-open',
    '.a248-sheet.is-open',
    '.news-modal-backdrop.open',
    '.sg5cm-sheet.open',
    '.sg5v-modal.is-open',
    '.sg5v-modal.open',
    '.arc-modal-backdrop.open',
    '.arc-modal.open',
    '.sky-sheet:not([hidden])',
    '.att-modal.open',
    '.jb-sheet:not([hidden])'
  ].join(',');
  var lockState = { on: false, y: 0 };
  function anyOverlay() {
    var els = D.querySelectorAll(LOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.classList.contains('um-card')) continue;
      var cs;
      try { cs = W.getComputedStyle(el); } catch (e) { continue; }
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      if (parseFloat(cs.opacity || '1') < 0.05) continue;
      var r = el.getBoundingClientRect();
      if (r.width < 20 || r.height < 20) continue;
      return el;
    }
    return null;
  }
  var SCROLL_INNER = '.rv-sheet-card, .a246-sheet-card, .news-modal, .sg5cm-panel, .att-modal, .sky-sheet-card, .arc-modal, .sg5v-modal-box, .jb-body, .jb-panel';
  function blockBg(e) {
    if (!lockState.on) return;
    var t = e.target;
    if (t && t.closest && t.closest(SCROLL_INNER)) return;
    if (e.cancelable) e.preventDefault();
  }
  function lockScroll() {
    if (lockState.on) return;
    var y = W.pageYOffset || D.documentElement.scrollTop || D.body.scrollTop || 0;
    lockState.on = true;
    lockState.y = y;
    D.documentElement.classList.add('sg5-v501-scroll-lock');
    if (D.body) D.body.classList.add('sg5-v501-scroll-lock');
    W.addEventListener('wheel', blockBg, { passive: false, capture: true });
    W.addEventListener('touchmove', blockBg, { passive: false, capture: true });
  }
  function unlockScroll() {
    if (!lockState.on) return;
    var y = lockState.y;
    lockState.on = false;
    D.documentElement.classList.remove('sg5-v501-scroll-lock');
    if (D.body) D.body.classList.remove('sg5-v501-scroll-lock');
    W.removeEventListener('wheel', blockBg, { capture: true });
    W.removeEventListener('touchmove', blockBg, { capture: true });
    function back() {
      try { W.scrollTo({ top: y, left: 0, behavior: 'instant' }); }
      catch (e) { try { W.scrollTo(0, y); } catch (e2) {} }
    }
    /* 스크롤을 0으로 만들지 않는 잠금이지만, 다른 코드가 위치를 옮겼다면 되돌린다 */
    if (Math.abs((W.pageYOffset || 0) - y) > 1) {
      back();
      requestAnimationFrame(function () { requestAnimationFrame(back); });
      setTimeout(back, 60);
    }
  }
  function checkLock() {
    try {
      var op = anyOverlay();
      if (op && !lockState.on) lockScroll();
      else if (!op && lockState.on) unlockScroll();
    } catch (e) {}
  }

  /* ════════════════════════════════════════════════════════════════════════
     실행 · 감시
     ════════════════════════════════════════════════════════════════════════ */
  function pass() {
    try { wrapMapOpen(); } catch (e) {}
    try { watchCardFs(); } catch (e) {}
    try { paintActive(); } catch (e) {}
    try { checkTocOpen(); } catch (e) {}
    try { checkLock(); } catch (e) {}
  }

  function boot() {
    try { injectCss(); } catch (e) {}
    pass();
    [60, 250, 700, 1400, 2600, 4200, 7000].forEach(function (ms) { setTimeout(pass, ms); });
    W.addEventListener('resize', function () { setTimeout(paintActive, 80); });
    D.addEventListener('themechange', function () { setTimeout(paintActive, 80); });
    D.addEventListener('sg5:chips', function () {
      paintActive();
      if (W.SG5V403 && typeof W.SG5V403.schedule === 'function') W.SG5V403.schedule(200);
    });
    D.addEventListener('sg5:rg-ready', function () { setTimeout(paintActive, 300); });
    D.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var chipX = t.closest('.um-fsac');
      if (chipX) {
        e.preventDefault();
        e.stopPropagation();
        clearFilter(chipX.getAttribute('data-grp'));
        return;
      }
      if (t.closest('[data-sg5bt-more]')) {
        setTimeout(function () {
          var s = D.getElementById('sg5BizToc');
          if (s && s.classList.contains('is-open')) enhanceTocSheet(s);
        }, 40);
      }
      if (t.closest('.um-fsf-btn') || t.closest('.um-fsp-x') || t.closest('.um-fsp-f')) {
        setTimeout(paintActive, 120);
        setTimeout(paintActive, 380);
      }
      setTimeout(checkLock, 0);
      setTimeout(checkLock, 70);
    }, true);
    /* 시트·목차·필터 상태는 짧게 폴링해도 가볍다(요소 몇 개만 본다) */
    setInterval(function () {
      paintActive();
      checkTocOpen();
      checkLock();
    }, 110);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); });
  else boot();

  W.__sg5v501 = {
    paintActive: paintActive,
    enhanceToc: enhanceTocSheet,
    checkLock: checkLock,
    lockState: lockState
  };
})();
