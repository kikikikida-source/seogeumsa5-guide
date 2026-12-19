/* ============================================================================
   v480 (2026-12-19) — 통합 지도 아파트 시세 핀 부산 전역 확장

   · 기존에는 서금사5구역 주변 15개 단지(RG_APTS)만 가격 핀으로 표시됐다.
     이제 data/apts/pins.json (부산 987개 단지 실거래 중 최근 매매 928 +
     매매가 없고 전세만 있는 26 = 954곳)을 지도 화면 영역 기준으로 그린다.
   · 줌 < 15 : 화면을 96×84px 격자로 나눠 격자마다 "N곳 · 가격범위" 묶음 핀
               (1곳만 있는 격자는 개별 가격 핀). 어느 지역으로 옮겨도 빠짐없이 표시.
   · 줌 ≥ 15 : 화면(bounds) 안의 모든 단지를 개별 가격 핀으로.
               겹치면 위/옆으로 자리를 옮기고(--off · --amdx), 그래도 겹치면
               잠시 숨겼다가 확대하면 보인다(화면 내 겹침 방지).
   · 핀 클릭 → 기존 하단 요약 카드(SG5_CARD.openApt) → [상세 보기] →
     리치고형 단지 상세 시트(#mdaAptSheet, window.sg5AptDetail.open).
   · 기존 서금사5 주변 15곳(RG_APTS)은 그대로 두고, 그중 data/apts와 겹치는
     5곳은 개별 핀에서 빼고(로컬 핀 유지) 카드 값·상세 시트를 같은 자료로 맞춘다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v480mapapts) return;
  window.__sg5v480mapapts = 1;
  var D = document, W = window;

  var PINS_URL = 'data/apts/pins.json?v=4800';
  var IDX_URL = 'data/apts/index.json?v=4800';
  var Z_PIN = 15;             /* 이 줌부터 개별 가격 핀 */
  var CELL_W = 96, CELL_H = 84; /* 묶음 핀 격자(px) */

  var ALL = [];               /* 전체 954곳 (겹치는 로컬 5곳 포함) */
  var VIS = [];               /* 개별 핀 대상 (겹치는 로컬 5곳 제외) */
  var PIN_MAP = {};           /* id → pin */
  var LOCAL_RICH = {};        /* 로컬 a01..a15 id → data/apts pin (겹치는 5곳) */
  var IDX_BY_ID = {};
  var META = null;
  var loaded = false, loading = false;
  var map = null, busLayer = null, cluLayer = null;
  var renderT = 0, lastRendered = 0;

  function $(id) { return D.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function normName(s) {
    return String(s || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/\s+/g, '')
      .replace(/아파트$/, '').replace(/단지$/, '').replace(/(\d+)단지$/, '$1');
  }
  function rgPy(area) { return (Math.round(area / 3.3058 * 10) / 10).toFixed(1).replace(/\.0$/, ''); }
  function rgShort(m) {
    m = Number(m) || 0;
    if (m >= 10000) { var v = Math.round(m / 1000) / 10; return (v % 1 === 0 ? v.toFixed(0) : v.toFixed(1)) + '억'; }
    return Math.round(m).toLocaleString('ko-KR') + '만';
  }
  function priceTxt(p) {
    if (p.k === 'jeonse') return '전세 ' + rgShort(p.m);
    return rgShort(p.m);
  }

  /* ── 스타일 ─────────────────────────────────────────────────────────── */
  var css = $('sg5v480MapAptCss');
  if (!css) { css = D.createElement('style'); css.id = 'sg5v480MapAptCss'; (D.head || D.documentElement).appendChild(css); }
  css.textContent = [
    /* 가격 칩은 확대(≥16) 전에도 보이게 — 시세 핀의 본문이 가격이므로 */
    '#rgMap.sg5-busapt .rg-pin-apt .rg-pin-q{display:inline-flex!important;}',
    /* 줌 < 15(묶음 핀 모드)에서는 기존 주변 15곳(로컬 핀) 숨김 — 묶음 핀과 겹치지 않게 */
    '#rgMap.sg5-bus-low .rg-pin-apt:not(.rg-pin-bus){display:none!important;}',
    /* 묶음 핀 — 남색 글래스 캡슐 */
    '#rgMap .rg-bus-clu{',
    '  position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;',
    '  min-width:44px;padding:5px 9px 6px;border-radius:13px;cursor:pointer;white-space:nowrap;',
    '  background:rgba(15,41,92,.92);color:#fff;text-align:center;font-family:inherit;',
    '  box-shadow:0 7px 16px -7px rgba(2,12,32,.65), inset 0 0 0 .5px rgba(255,255,255,.22);',
    '  -webkit-backdrop-filter:blur(8px) saturate(150%);backdrop-filter:blur(8px) saturate(150%);',
    '  transform-origin:50% 50%;animation:rgBusCluIn .3s cubic-bezier(.34,1.4,.64,1) both;',
    '}',
    '#rgMap .rg-bus-clu b{display:block;font-size:11px;font-weight:900;letter-spacing:-.04em;line-height:1.12;font-variant-numeric:tabular-nums;}',
    '#rgMap .rg-bus-clu span{display:block;font-size:8.5px;font-weight:800;color:#CFE0FF;letter-spacing:-.02em;line-height:1.05;font-variant-numeric:tabular-nums;}',
    '#rgMap .rg-bus-clu::after{content:"";position:absolute;left:50%;bottom:-4px;width:7px;height:7px;margin-left:-3.5px;transform:rotate(45deg);border-radius:1.5px;background:rgba(15,41,92,.92);}',
    ':root[data-theme="dark"] #rgMap .rg-bus-clu,:root[data-theme="dark"] #rgMap .rg-bus-clu::after{background:rgba(30,58,112,.95);}',
    /* 리치고형 단지 상세 시트(#mdaAptSheet, z 2200)가 전체화면 지도(z 3500) 위에 오도록 */
    'html.apt-sheet-open .um-card.is-fs{z-index:2100!important;}',
    '@keyframes rgBusCluIn{0%{transform:scale(.6);opacity:0}100%{transform:scale(1);opacity:1}}',
    '@media (prefers-reduced-motion: reduce){#rgMap .rg-bus-clu{animation:none}}'
  ].join('\n');

  /* ── 데이터 ─────────────────────────────────────────────────────────── */
  function fetchJson(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  function loadData() {
    if (loaded) return Promise.resolve();
    if (loading) return loading;
    loading = Promise.all([fetchJson(PINS_URL), fetchJson(IDX_URL).catch(function () { return null; })]).then(function (res) {
      var pj = res[0] || {}, idx = res[1];
      META = pj.meta || {};
      if (idx && idx.apts) idx.apts.forEach(function (x) { IDX_BY_ID[x.i] = x; });
      ALL = (pj.pins || []).filter(function (p) { return p && p.i && p.la != null && p.ln != null; });
      ALL.forEach(function (p) { PIN_MAP[p.i] = p; p._key = normName(p.n) + '|' + p.d; });
      /* 기존 서금사5 주변 15곳(RG_APTS)과 겹치는 단지 찾기 → 로컬 핀은 유지하고 개별 핀에서 제외 */
      var locals = W.SG5_APTS || [];
      var dup = {};
      locals.forEach(function (a) {
        var key = normName(a.n) + '|' + a.dong;
        var hit = null;
        for (var i = 0; i < ALL.length; i++) { if (ALL[i]._key === key) { hit = ALL[i]; break; } }
        if (!hit) {
          /* 'e편한세상 동래명장1' ↔ 'e편한세상동래명장1단지' 같은 표기 차이 보정 */
          var k2 = normName(a.n.replace(/\s+/g, '').replace(/(\d)$/, '$1단지')) + '|' + a.dong;
          for (var j = 0; j < ALL.length; j++) { if (ALL[j]._key === k2) { hit = ALL[j]; break; } }
        }
        if (hit) { LOCAL_RICH[a.id] = hit; dup[hit.i] = 1; }
      });
      VIS = ALL.filter(function (p) { return !dup[p.i]; });
      loaded = true; loading = null;
    }).catch(function (e) {
      loading = null;
      try { console.warn('[v480] pins', e && e.message); } catch (e2) {}
    });
    return loading;
  }

  /* ── SG5_CARD 연동 (하단 요약 카드 · 상세 시트) ─────────────────────── */
  function cardForPin(p) {
    return { n: p.n, dong: p.d, area: p.a, man: p.m, mon: p.mt, y: Number(p.y) || 0,
      ll: [p.la, p.ln], kind: p.k, rich: true, id: p.i };
  }
  W.SG5_BUSAPT = {
    get: function (id) { var p = PIN_MAP[id]; return p ? cardForPin(p) : null; },
    localRich: function (id) { var p = LOCAL_RICH[id]; return p ? { m: p.m, mt: p.mt, k: p.k, i: p.i } : null; },
    openDetail: function (id, src) {
      var p = PIN_MAP[id] || LOCAL_RICH[id];
      if (!p) return false;
      var open = function (item) {
        if (window.sg5AptDetail && typeof window.sg5AptDetail.open === 'function') { window.sg5AptDetail.open(item); return true; }
        return false;
      };
      var d = window.sg5AptDetail;
      if (!d) return false;
      /* sg5AptDetail 내부 IDX(비교·순위용)가 먼저 로드돼 있어야 시트가 온전히 그려진다 */
      if (typeof d.loadIndex === 'function' && (!d.index || !d.index())) {
        d.loadIndex().then(function (list) {
          var it = null;
          if (list) for (var i = 0; i < list.length; i++) if (list[i].i === p.i) { it = list[i]; break; }
          open(it || IDX_BY_ID[p.i] || { i: p.i, n: p.n, g: p.g, c: p.c, d: p.d });
        });
        return true;
      }
      var it2 = IDX_BY_ID[p.i];
      if (!it2 && d.index) { var arr = d.index(); if (arr) for (var k = 0; k < arr.length; k++) if (arr[k].i === p.i) { it2 = arr[k]; break; } }
      if (!it2) return false;
      return open(it2);
    },
    meta: function () { return META; },
    count: function () { return ALL.length; }
  };

  /* ── 지도 층 ────────────────────────────────────────────────────────── */
  function icon(html) { return L.divIcon({ className: 'rg-ico', html: html, iconSize: [0, 0], iconAnchor: [0, 0] }); }
  function pinHtml(p, bus) {
    var cls = 'rg-pin rg-pin-apt' + (bus ? ' rg-pin-bus' : '');
    return '<div class="rg-holder"><div class="' + cls + '" data-apt="' + esc(p.i) + '">'
      + '<div class="rg-pin-p">' + rgPy(p.a) + '평</div>'
      + '<div class="rg-pin-q">' + esc(p.k === 'jeonse' ? '전세 ' + rgShort(p.m) : rgShort(p.m)) + '</div>'
      + '<i class="rg-pin-t"></i></div></div>';
  }

  function layerOn() {
    var b = D.querySelector('[data-um-layer="apt"], [data-rg-layer="apt"]');
    return b ? b.getAttribute('aria-pressed') === 'true' : true;
  }
  function setChip(txt) { var c = $('rgZoomChip'); if (c) c.textContent = txt; }

  function render() {
    if (!map) return;
    var el = $('rgMap');
    if (!el) return;
    if (!busLayer) { busLayer = L.layerGroup().addTo(map); }
    if (!cluLayer) { cluLayer = L.layerGroup().addTo(map); }
    busLayer.clearLayers(); cluLayer.clearLayers();
    if (!loaded) { return; }
    var on = layerOn();
    el.classList.toggle('sg5-busapt', on);
    if (!on) { el.classList.remove('sg5-bus-low'); setChip('시세 꺼짐'); return; }
    var z = map.getZoom();
    var low = z < Z_PIN;
    el.classList.toggle('sg5-bus-low', low);
    var b = map.getBounds().pad(0.06);
    var vis = ALL.filter(function (p) { return b.contains([p.la, p.ln]); });

    if (low) {
      renderClusters(vis, z);
      setChip('부산 아파트 시세 ' + (META && META.pins ? META.pins : ALL.length) + '곳 · 확대하면 단지별 가격');
    } else {
      renderPins(vis, z);
      setChip('아파트 시세 ' + vis.length + '곳' + (z >= 16 ? ' · 평수·가격' : ' · 확대하면 평수'));
    }
    lastRendered = Date.now();
  }

  /* 줌 < 15 — 화면 격자 묶음 핀 (1곳이면 개별 가격 핀) */
  function renderClusters(vis, z) {
    if (!vis.length) return;
    var groups = {}, order = [];
    vis.forEach(function (p) {
      var pt = map.latLngToContainerPoint([p.la, p.ln]);
      var gx = Math.floor(pt.x / CELL_W), gy = Math.floor(pt.y / CELL_H);
      var key = gx + ':' + gy;
      if (!groups[key]) { groups[key] = { cx: (gx + 0.5) * CELL_W, cy: (gy + 1) * CELL_H - 8, items: [], gx: gx, gy: gy }; order.push(key); }
      groups[key].items.push(p);
    });
    var self = this;
    order.forEach(function (key) {
      var g = groups[key];
      var items = g.items;
      if (items.length === 1) {
        var p = items[0];
        addPin(p, 0, 0);
        return;
      }
      var sale = items.filter(function (p) { return p.k === 'sale'; });
      var src = sale.length ? sale : items;
      var mn = Math.min.apply(null, src.map(function (p) { return p.m; }));
      var mx = Math.max.apply(null, src.map(function (p) { return p.m; }));
      var range = sale.length ? (mn === mx ? rgShort(mn) : rgShort(mn) + '~' + rgShort(mx)) : '전세';
      /* 격자 가운데(화면 좌표) → 위도·경도 */
      var latlng = map.containerPointToLatLng(L.point(g.cx, g.cy));
      var html = '<div class="rg-holder"><div class="rg-bus-clu" data-clu="' + order.indexOf(key) + '">'
        + '<b>' + items.length + '곳</b><span>' + esc(range) + '</span></div></div>';
      var mk = L.marker(latlng, { icon: icon(html), keyboard: false, title: '아파트 ' + items.length + '곳 — 눌러서 확대' });
      mk.on('click', function (e) {
        if (W.SG5_CARD && W.SG5_CARD.close) { try { W.SG5_CARD.close(); } catch (e0) {} }
        var bb = L.latLngBounds(items.map(function (q) { return [q.la, q.ln]; }));
        var tz = Math.max(15, Math.min(16, Math.ceil(map.getZoom()) + (items.length > 20 ? 1.5 : 2.5)));
        map.flyTo(bb.getCenter(), tz, { duration: .5 });
      });
      mk.addTo(cluLayer);
    });
  }

  function addPin(p, dx, dy) {
    var mk = L.marker([p.la, p.ln], { icon: icon(pinHtml(p, true)), keyboard: false, title: p.n, zIndexOffset: 100 + Math.min(300, (Number(p.q) || 0)) });
    mk.addTo(busLayer);
    p._mk = mk;
    if (dx || dy) {
      var el = mk.getElement(); var h = el ? el.querySelector('.rg-holder') : null;
      if (h) { if (dy) h.style.setProperty('--off', dy + 'px'); if (dx) h.style.setProperty('--amdx', dx + 'px'); }
    }
  }

  /* 줌 ≥ 15 — 화면 안 모든 단지 개별 가격 핀 + 겹침 자리 옮김 */
  function renderPins(vis, z) {
    var showArea = z >= 16;
    var items = vis;
    /* 화면 밖으로 나가는 단지는 제외 (pad(0.06) 안쪽은 그리되 화면 밖이면 어차피 안 보임) */
    var placed = [];
    var container = map.getContainer();
    var W0 = container.clientWidth, H0 = container.clientHeight;

    /* 기존 주변 15곳(로컬 핀)은 먼저 자리를 차지 — 겹치지 않게 */
    (W.SG5_APTS || []).forEach(function (a) {
      if (!a.ll) return;
      var pt = map.latLngToContainerPoint(a.ll);
      if (pt.x < -80 || pt.x > W0 + 80 || pt.y < -60 || pt.y > H0 + 80) return;
      var w = Math.max(38, 16 + rgShort(a.man).length * 6.4), h = showArea ? 38 : 21;
      placed.push({ x0: pt.x - w / 2, x1: pt.x + w / 2, y0: pt.y - h, y1: pt.y });
    });

    items.sort(function (a, b) { return (Number(b.q) || 0) - (Number(a.q) || 0) || b.m - a.m; });
    if (items.length > 90) { /* 극단적으로 많으면(넓은 화면) 묶음 핀으로 */
      renderClusters(vis, z); return;
    }

    var CANDS = [[0, 0], [0, -21], [0, -42], [-25, -21], [25, -21], [-25, -42], [25, -42], [0, -63], [-25, -63], [25, -63], [0, -84]];
    var step = showArea ? 39 : 21;
    var H = showArea ? 38 : 20;
    var hidden = 0;
    items.forEach(function (p) {
      var pt = map.latLngToContainerPoint([p.la, p.ln]);
      if (pt.x < -60 || pt.x > W0 + 60 || pt.y < -90 || pt.y > H0 + 60) return;
      var txt = p.k === 'jeonse' ? '전세 ' + rgShort(p.m) : rgShort(p.m);
      var w = Math.max(38, 16 + txt.length * 6.3);
      var chosen = null;
      for (var i = 0; i < CANDS.length; i++) {
        var dx = CANDS[i][0], dy = (CANDS[i][1] / 21) * step;
        var box = { x0: pt.x + dx - w / 2, x1: pt.x + dx + w / 2, y0: pt.y + dy - H, y1: pt.y + dy };
        var hit = false;
        for (var k = 0; k < placed.length; k++) {
          var q = placed[k];
          if (box.x0 < q.x1 + 2 && box.x1 + 2 > q.x0 && box.y0 < q.y1 + 2 && box.y1 + 2 > q.y0) { hit = true; break; }
        }
        if (!hit) { chosen = [dx, dy, box]; break; }
      }
      if (!chosen) { hidden++; return; }
      placed.push(chosen[2]);
      addPin(p, chosen[0], chosen[1]);
    });
    W.__sg5BusHidden = hidden;
  }

  function scheduleRender() {
    clearTimeout(renderT);
    renderT = setTimeout(render, 55);
  }

  function bind() {
    if (!W.SG5_RG || !W.SG5_RG.map) {
      document.addEventListener('sg5:rg-ready', function () { setTimeout(init, 60); });
      var tries = 0, t = setInterval(function () {
        if (W.SG5_RG && W.SG5_RG.map) { clearInterval(t); init(); }
        else if (++tries > 80) clearInterval(t);
      }, 150);
      return;
    }
    init();
  }
  function init() {
    if (map) return;
    map = W.SG5_RG && W.SG5_RG.map;
    if (!map) return;
    map.on('moveend zoomend', scheduleRender);
    map.on('resize', scheduleRender);
    /* 시세 레이어 버튼 토글 — 기존 rgBind 가 aria-pressed 를 바꾼 뒤에 다시 그린다 */
    D.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      if (e.target.closest('[data-um-layer="apt"], [data-rg-layer="apt"]')) setTimeout(scheduleRender, 30);
      if (e.target.closest('.um-fs-x')) { /* 전체화면 닫기 등은 지도 크기 변화로 처리 */ }
    }, false);
    /* 데이터 로드 후 첫 그리기 */
    loadData().then(function () { render(); });
    window.addEventListener('load', function () { setTimeout(function () { if (!loaded) loadData().then(render); else if (!lastRendered || Date.now() - lastRendered > 8000) scheduleRender(); }, 900); });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', bind);
  else bind();
})();
