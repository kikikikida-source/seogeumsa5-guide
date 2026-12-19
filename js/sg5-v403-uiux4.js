/* ============================================================================
   v403 · UI/UX 7대 고도화 2차 배치 (후보 4·5·6 — 지도 이름표 · 칩 44px · FAQ 정리)
   ─ 1) 통합 지도(전체화면) 이름표 정리
        · 상단 컨트롤(통합 지도 바·필터·지도 레이어·✕·확대/축소), 하단 탭바,
          OpenStreetMap 출처 표기, (지도 위에 떠 있을 때의) 유형 칩 바를
          '안전 구역'(Safe Zone)으로 보고 그 안에 들어가는 이름표를 정리한다.
        · 우선순위: 우리 구역(서금사5) > 구역 이름표(내 구역 → 폴리곤 → 점) > 역 > 학교.
          우선순위가 높은 폴리곤 이름표는 48px 이내 오프셋으로 비켜 놓고,
          그 밖의 이름표는 화면 밖·안전 구역·다른 이름표와 겹치면 숨긴다.
        · 지도 이동·확대(moveend/zoomend)·레이어 토글 때마다 다시 배치한다.
   ─ 2) 44px 터치 — 분양 구·군 칩(#sg5PreSaleChips) 37→44px 알약,
        용어사전 분류 칩(.gloss-cat)·용어 칩(.gloss-chip) 29→44px 알약.
        (분양 칩 좌우 페이드 마스크 v400 은 그대로 둔다)
   ─ 3) FAQ `질문 주제 비중` 카드(#a248Fq) 숨김 — 5개 주제가 모두 20%로
        변별력이 없고 바로 위 2열 카테고리 버튼이 같은 일을 한다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v403) return;
  window.__sg5v403 = 1;

  var D = document, W = window;

  var CSS = `
/* ══ 1. 지도 이름표 — 안전 구역 비켜 놓기 / 겹침 숨김 ═════════════════════ */
html:root body .um-zlab { translate: var(--v403tx, 0px) var(--v403ty, 0px); }
html:root body .rg-ico > .rg-holder { translate: var(--v403tx, 0px) var(--v403ty, 0px); }
html:root body .um-zlab.v403-hide,
html:root body .rg-pin.v403-hide { display: none !important; }

/* ══ 2. 분양 구·군 칩 — 44px 알약 (좌우 페이드 마스크는 v400 그대로) ══════ */
html:root body #sg5PreSaleChips {
  align-items: center; gap: 7px; padding-bottom: 4px;
}
/* v403.1 — v304 레일 표시(.sg5-rail)가 늦게 붙는 경우에도 좌우 페이드가 빠지지 않게 */
html:root body #sg5PreSaleChips.sg5ps-chips:not(.v400-fl):not(.v400-fr) {
  -webkit-mask-image: none !important; mask-image: none !important;
}
html:root body #sg5PreSaleChips.sg5ps-chips.v400-fr:not(.v400-fl) {
  -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 26px), rgba(0,0,0,0) 100%) !important;
  mask-image: linear-gradient(90deg, #000 calc(100% - 26px), rgba(0,0,0,0) 100%) !important;
}
html:root body #sg5PreSaleChips.sg5ps-chips.v400-fl:not(.v400-fr) {
  -webkit-mask-image: linear-gradient(90deg, rgba(0,0,0,0) 0, #000 26px, #000 100%) !important;
  mask-image: linear-gradient(90deg, rgba(0,0,0,0) 0, #000 26px, #000 100%) !important;
}
html:root body #sg5PreSaleChips.sg5ps-chips.v400-fl.v400-fr {
  -webkit-mask-image: linear-gradient(90deg, rgba(0,0,0,0) 0, #000 26px, #000 calc(100% - 26px), rgba(0,0,0,0) 100%) !important;
  mask-image: linear-gradient(90deg, rgba(0,0,0,0) 0, #000 26px, #000 calc(100% - 26px), rgba(0,0,0,0) 100%) !important;
}
html:root body #sg5PreSaleChips button {
  display: inline-flex !important; align-items: center; justify-content: center;
  height: 44px !important; min-height: 44px !important;
  padding: 0 16px !important; border-radius: 999px !important;
  font-size: 13px !important; line-height: 1 !important; letter-spacing: -0.02em !important;
  box-sizing: border-box;
}
html:root body #sg5PreSaleChips button:active { transform: scale(0.96); }

/* ══ 2-2. 용어사전 칩(분류·용어) — 44px 알약 ═══════════════════════════════ */
html:root[data-theme] body .gloss-cats { gap: 6px !important; padding: 5px !important; }
html:root[data-theme] body .gloss-chips { gap: 6px !important; padding: 5px !important; }
html:root[data-theme] body .gloss-chip,
html:root[data-theme] body .gloss-cat {
  display: inline-flex !important; align-items: center; justify-content: center;
  height: 44px !important; min-height: 44px !important;
  padding: 0 14px !important; border-radius: 999px !important;
  font-size: 13px !important; line-height: 1 !important; letter-spacing: -0.02em !important;
  box-sizing: border-box;
}
html:root[data-theme] body .gloss-chip:active,
html:root[data-theme] body .gloss-cat:active { transform: scale(0.96); }

/* ══ 3. FAQ 질문 주제 비중 카드 — 중복이라 숨김 ═══════════════════════════ */
html:root[data-theme] body #a248Fq { display: none !important; }
`;

  function injectCss() {
    if (D.getElementById('sg5V403Css')) return;
    var s = D.createElement('style');
    s.id = 'sg5V403Css';
    s.textContent = CSS;
    (D.head || D.documentElement).appendChild(s);
  }
  injectCss();

  /* ══════════════════════════════════════════════════════════════════════
     지도 이름표 정리
     ══════════════════════════════════════════════════════════════════════ */
  var GAP = 2;          /* 이름표·안전 구역 사이 최소 여백(px) */
  var EDGE = 4;         /* 화면 가장자리 여백(px) */
  var MAX_SHIFT = 48;   /* 폴리곤 이름표를 비켜 놓는 최대 거리(px) */

  function isShown(el) {
    if (!el || !el.getClientRects || !el.getClientRects().length) return false;
    var cs = W.getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    return el.getBoundingClientRect().width > 0.5;
  }
  function boxOf(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom };
  }
  function unionBox(a, b) {
    var x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
    var r = Math.max(a.r, b.r), bo = Math.max(a.b, b.b);
    return { x: x, y: y, w: r - x, h: bo - y, r: r, b: bo };
  }
  /* 구역 이름표(.um-zlab) 상자는 등장 애니메이션(scale .7→1) 중에도 흔들리지 않게
     중심(불변)과 레이아웃 크기(offsetWidth/Height)로 계산한다. */
  function zoneBox(zl) {
    var r = zl.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var pw = zl.offsetWidth || r.width, ph = zl.offsetHeight || r.height;
    var st = zl.querySelector('.um-zlab-st');
    var sw = 0, sh = 0;
    if (st && isShown(st)) {
      sw = st.offsetWidth || st.getBoundingClientRect().width;
      sh = st.offsetHeight || st.getBoundingClientRect().height;
    }
    var w = Math.max(pw, sw), h = ph + (sh ? 3 + sh : 0);
    var x = cx - w / 2, y = cy - ph / 2;
    return { x: x, y: y, w: w, h: h, r: x + w, b: y + h };
  }
  function shifted(box, dx, dy) {
    return { x: box.x + dx, y: box.y + dy, w: box.w, h: box.h, r: box.r + dx, b: box.b + dy };
  }
  function hits(box, other) {
    return box.x < other.r + GAP && box.r > other.x - GAP &&
           box.y < other.b + GAP && box.b > other.y - GAP;
  }
  function inBounds(box, bd) {
    return box.x >= bd.x && box.y >= bd.y && box.r <= bd.r && box.b <= bd.b;
  }

  /* 가장 조금 움직여서(<= maxShift) 안전 구역·다른 이름표·화면 밖을 모두 피하는 오프셋 */
  function bestShift(box, blockers, bd, maxShift) {
    function ok(b) {
      if (!inBounds(b, bd)) return false;
      for (var i = 0; i < blockers.length; i++) if (hits(b, blockers[i])) return false;
      return true;
    }
    if (ok(box)) return { dx: 0, dy: 0 };
    if (!maxShift) return null;
    var xs = [0], ys = [0], i;
    xs.push(bd.x - box.x, bd.r - box.r);
    ys.push(bd.y - box.y, bd.b - box.b);
    for (i = 0; i < blockers.length; i++) {
      var k = blockers[i];
      xs.push(k.x - GAP - box.r, k.r + GAP - box.x);
      ys.push(k.y - GAP - box.b, k.b + GAP - box.y);
    }
    var best = null, bestCost = 1e9;
    for (var a = 0; a < xs.length; a++) {
      var dx = xs[a];
      if (Math.abs(dx) > maxShift) continue;
      for (var c = 0; c < ys.length; c++) {
        var dy = ys[c];
        if (Math.abs(dy) > maxShift) continue;
        var cost = Math.abs(dx) + Math.abs(dy);
        if (cost >= bestCost) continue;
        if (ok(shifted(box, dx, dy))) { best = { dx: dx, dy: dy }; bestCost = cost; }
      }
    }
    return best;
  }

  function resetLabels() {
    var h = D.querySelectorAll('.um-zlab.v403-hide, .rg-pin.v403-hide');
    for (var i = 0; i < h.length; i++) h[i].classList.remove('v403-hide');
    var t = D.querySelectorAll('.um-zlab, .rg-ico > .rg-holder');
    for (i = 0; i < t.length; i++) {
      if (t[i].style) { t[i].style.removeProperty('--v403tx'); t[i].style.removeProperty('--v403ty'); }
    }
  }

  function collectItems(card) {
    var items = [], order = 0;
    var fixed = [];

    /* 구역 이름표(.um-zlab) — 폴리곤/점, 내 구역 여부, 흐림 여부로 우선순위 */
    var zls = card.querySelectorAll('.um-zlab');
    for (var i = 0; i < zls.length; i++) {
      var zl = zls[i];
      if (!isShown(zl)) continue;
      var zbox = zoneBox(zl);
      var mine = zl.classList.contains('is-mine');
      var pt = zl.classList.contains('is-pt');
      var dim = zl.classList.contains('is-dim');
      var zprio = mine ? 96 : (pt ? 60 : (dim ? 68 : 82));
      items.push({
        el: zl, kind: 'zone', box: zbox, order: order++,
        prio: zprio, canNudge: zprio >= 80, neverHide: false
      });
    }

    /* 핀(.rg-ico > .rg-holder > .rg-pin) — 우리 구역/역/학교/학원/주변 아파트 */
    var holders = card.querySelectorAll('.rg-ico > .rg-holder');
    for (i = 0; i < holders.length; i++) {
      var holder = holders[i];
      var pin = holder.querySelector('.rg-pin');
      if (!pin || !isShown(pin)) continue;
      var hbox = boxOf(holder);
      var cls = pin.className || '';
      if (cls.indexOf('rg-pin-apt') >= 0) {
        /* 실거래 가격 핀은 그대로 두고, 다른 이름표가 피하도록 자리만 차지 */
        fixed.push(hbox);
        continue;
      }
      var kind = 'other', prio = 35, canNudge = false, neverHide = false;
      if (cls.indexOf('rg-pin-site') >= 0) { kind = 'site'; prio = 100; canNudge = true; neverHide = true; }
      else if (cls.indexOf('rg-pin-st') >= 0) { kind = 'station'; prio = 50; }
      else if (cls.indexOf('rg-pin-sch') >= 0) { kind = 'school'; prio = 40; }
      else if (cls.indexOf('rg-pin-clu') >= 0) { kind = 'aca'; prio = 45; }
      items.push({
        el: holder, target: pin, kind: kind, box: hbox, order: order++,
        prio: prio, canNudge: canNudge, neverHide: neverHide
      });
    }
    return { items: items, fixed: fixed };
  }

  function safeZones(card) {
    var out = [], vw = W.innerWidth, vh = W.innerHeight;
    function addEl(el, pad) {
      if (!el || !isShown(el)) return;
      var r = boxOf(el);
      if (r.w < 2 || r.h < 2) return;
      out.push({ x: r.x - pad, y: r.y - pad, r: r.r + pad, b: r.b + pad });
    }
    /* 상단: 통합 지도 바(제목·닫기) + 필터·지도 레이어·확대/축소 버튼 */
    addEl(card.querySelector('.um-bar'), 0);
    addEl(card.querySelector('.um-fsf-btn'), 3);
    addEl(D.getElementById('umFsActive'), 3);   /* v501 — 적용 중인 필터 조건 칩 */
    addEl(card.querySelector('.v420-rail'), 3);  /* v501 — 좌측 지도 도구 레일 */
    addEl(D.getElementById('umLayerBtn'), 3);
    addEl(card.querySelector('.um-fs-x'), 3);
    addEl(card.querySelector('.um-fs-zoom'), 3);
    addEl(card.querySelector('.rg-map-hint'), 3);
    addEl(card.querySelector('.um-mini'), 3);

    /* 하단: 탭바가 덮는 전체 띠 */
    var tb = D.querySelector('.rv-tabbar');
    if (tb && isShown(tb)) {
      var tr = boxOf(tb);
      out.push({ x: 0, y: tr.y - 3, r: vw, b: vh });
    }
    /* 지도 저작권 표기 */
    addEl(card.querySelector('.leaflet-control-attribution'), 2);

    /* 유형 칩 바 — 지도 위에 실제로 떠 있을 때만(레이어 시트 안으로 옮겨진 경우는 제외) */
    var fc = D.getElementById('umFsChips');
    if (fc && isShown(fc) && !fc.closest('#umLayerSheet, #umLayerBody, .um-layer-card')) {
      var fr = boxOf(fc);
      if (fr.w > 10 && fr.h > 10 && fr.y > 0 && fr.y < vh) {
        out.push({ x: fr.x - 3, y: fr.y - 3, r: fr.r + 3, b: fr.b + 3 });
      }
    }
    return out;
  }

  var layoutBusy = false;
  function layoutLabels() {
    if (layoutBusy) return;
    var card = D.querySelector('.um-card');
    if (!card || !card.classList.contains('is-fs')) return;
    layoutBusy = true;
    try {
      resetLabels();
      var got = collectItems(card);
      var items = got.items;
      if (!items.length) { layoutBusy = false; return; }
      var vw = W.innerWidth, vh = W.innerHeight;
      var bd = { x: EDGE, y: EDGE, r: vw - EDGE, b: vh - EDGE };
      var blockers = safeZones(card).concat(got.fixed);

      items.sort(function (a, b) {
        if (b.prio !== a.prio) return b.prio - a.prio;
        return a.order - b.order;
      });

      var dbg = [];
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var sh = bestShift(it.box, blockers, bd, it.canNudge ? MAX_SHIFT : 0);
        if (!sh) {
          if (it.neverHide) continue;           /* 우리 구역 핀은 절대 숨기지 않는다 */
          if (it.target) it.target.classList.add('v403-hide');
          else it.el.classList.add('v403-hide');
          continue;
        }
        if (sh.dx || sh.dy) {
          if (it.el && it.el.style) {
            it.el.style.setProperty('--v403tx', sh.dx.toFixed(1) + 'px');
            it.el.style.setProperty('--v403ty', sh.dy.toFixed(1) + 'px');
          }
        }
        blockers.push(shifted(it.box, sh.dx || 0, sh.dy || 0));
      }
    } catch (e) {}
    layoutBusy = false;
  }

  var LT = [];
  function schedule(ms) {
    var id = setTimeout(function () {
      var idx = LT.indexOf(id); if (idx >= 0) LT.splice(idx, 1);
      var card = D.querySelector('.um-card');
      if (card && card.classList.contains('is-fs')) layoutLabels();
    }, ms == null ? 60 : ms);
    LT.push(id);
    if (LT.length > 40) { clearTimeout(LT.shift()); }
  }

  /* ── Leaflet 지도에 연결 ── */
  function mapObj() {
    var m = (W.SG5_RG && W.SG5_RG.map) || (W.sg5Unified && W.sg5Unified.map) || null;
    return (m && typeof m.on === 'function') ? m : null;
  }
  var hookedMap = null, hookedPane = null;
  function hookMap() {
    var m = mapObj();
    if (m && m !== hookedMap) {
      hookedMap = m;
      try {
        /* index.html 의 moveend 배치가 120ms 뒤에, v378 가장자리 보정이 140ms 뒤에 돈다.
           등장 애니메이션(0.3초)이 끝난 뒤까지 몇 번 더 맞춘다 */
        m.on('zoomend', function () { schedule(230); schedule(480); schedule(820); });
        m.on('moveend', function () { schedule(230); schedule(480); schedule(820); });
        m.on('resize', function () { schedule(120); });
      } catch (e) {}
    }
    if (!hookedPane) {
      var pane = D.querySelector('#rgMap .leaflet-marker-pane');
      if (pane && W.MutationObserver) {
        hookedPane = pane;
        try {
          new W.MutationObserver(function () { schedule(70); }).observe(pane, { childList: true });
        } catch (e) {}
      }
    }
    return !!(m && hookedPane);
  }

  /* 전체화면 지도가 열리고 닫히는 순간 + 초기 그리기 지연을 넓게 따라간다 */
  var cardObserved = null;
  function watchCard() {
    var card = D.querySelector('.um-card');
    if (!card || card === cardObserved || !W.MutationObserver) return;
    cardObserved = card;
    try {
      new W.MutationObserver(function () {
        if (card.classList.contains('is-fs')) { [40, 180, 520, 1100, 2200].forEach(function (ms) { schedule(ms); }); }
        else resetLabels();
      }).observe(card, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
  }

  D.addEventListener('click', function () {
    schedule(140); schedule(420);
  }, true);
  W.addEventListener('resize', function () { schedule(120); });
  D.addEventListener('sg5:rg-ready', function () { hookMap(); watchCard(); schedule(220); });

  var tries = 0;
  var timer = setInterval(function () {
    tries++;
    injectCss();
    watchCard();
    hookMap();
    if (tries > 60) clearInterval(timer);
  }, 500);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { watchCard(); hookMap(); schedule(300); });
  else { watchCard(); hookMap(); schedule(300); }
  W.addEventListener('load', function () { schedule(500); schedule(1500); schedule(3000); });

  /* 테스트·디버그용 */
  W.SG5V403 = { layout: layoutLabels, schedule: schedule };
})();
