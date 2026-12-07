/* ============================================================================
   v219 · iOS 디자인 구성 · 부드러운 움직임 전수 적용
   ─ 1) 세그먼트 슬라이딩 알약 (부산 전체|금정구, 원리금균등|원금균등, seg-row)
   ─ 2) iOS 스프링 터치 눌림 (scale + 탄성 복원)
   ─ 3) <details> 아코디언 부드러운 펼침/접힘 + 쉐브론 회전
   ─ 4) #bigdata iOS 차트 — 가이드라인 · 플로팅 필 툴팁 · 연도 하이라이트
   ─ 5) 넓은 표 가로 스크롤 감싸기 (360 아주 크게 넘침 정리)
   ─ 6) 세부 탭 자동 센터링 · 가로 레일 스냅 부드럽게
   ========================================================================== */
(function () {
  'use strict';

  var D = document;
  var W = window;
  var reduce = false;
  try { reduce = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  function raf(fn) { return (W.requestAnimationFrame || function (f) { return setTimeout(f, 16); })(fn); }
  function guard(name, fn) { try { fn(); } catch (e) { if (W.console && console.warn) console.warn('[sg5-v219] ' + name, e); } }
  function $$(sel, root) { return Array.prototype.slice.call((root || D).querySelectorAll(sel)); }

  /* ══════════════════════════════════════════════════════════════════════════
     1) 세그먼트 컨트롤 — 흰 알약이 미끄러져 이동
     ══════════════════════════════════════════════════════════════════════════ */
  var SEG_SEL = '#bigdata .bd-tab-row, .seg-row, #dsrMethod, .sg5-set-fs-pills';

  function segActive(group) {
    if (group.classList.contains('bd-tab-row')) {
      var host = group.parentNode || group;
      var radios = host.querySelectorAll('input.bd-radio');
      for (var r = 0; r < radios.length; r++) {
        if (radios[r].checked) {
          var lab = group.querySelector('label[for="' + radios[r].id + '"]');
          if (lab) return lab;
        }
      }
      return null;
    }
    var kids = group.children;
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (!k.classList) continue;
      if (k.classList.contains('sg5-seg-pill')) continue;
      if (k.classList.contains('active') || k.classList.contains('is-on') || k.classList.contains('on')) return k;
    }
    return null;
  }

  /* 글자 크기(zoom 1.26) 모드에서도 어긋나지 않게, 화면 좌표를 레이아웃 좌표로 되돌려 잰다 */
  function rectWithin(el, stop) {
    var er = el.getBoundingClientRect(), sr = stop.getBoundingClientRect();
    var z = stop.offsetWidth ? (sr.width / stop.offsetWidth) : 1;
    if (!z || !isFinite(z)) z = 1;
    return { x: (er.left - sr.left) / z, y: (er.top - sr.top) / z, w: er.width / z, h: er.height / z };
  }

  function segPlace(group, instant) {
    var pill = group.__sg5Pill;
    if (!pill) return;
    var item = segActive(group);
    if (!item) { pill.style.opacity = '0'; return; }
    if (!group.offsetWidth || !group.offsetHeight) { pill.style.opacity = '0'; return; }
    var pos = rectWithin(item, group);
    var x = pos.x - (group.clientLeft || 0);
    var y = pos.y - (group.clientTop || 0);
    var iw = pos.w, ih = pos.h;
    if (instant) {
      pill.style.transition = 'none';
      pill.style.width = iw + 'px';
      pill.style.height = ih + 'px';
      pill.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      pill.style.opacity = '1';
      void pill.offsetWidth;
      pill.style.transition = '';
    } else {
      pill.style.width = iw + 'px';
      pill.style.height = ih + 'px';
      pill.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      pill.style.opacity = '1';
    }
  }

  function segInit(group) {
    if (!group || group.__sg5Seg) return;
    group.__sg5Seg = 1;
    var pill = null;
    if (group.classList.contains('bd-tab-row')) {
      pill = group.querySelector('.bd-tab-pill');
    } else {
      group.classList.add('sg5-track');
      pill = D.createElement('span');
      pill.className = 'sg5-seg-pill';
      pill.setAttribute('aria-hidden', 'true');
      group.insertBefore(pill, group.firstChild);
    }
    if (!pill) return;
    group.__sg5Pill = pill;

    var queued = false;
    function schedule() {
      if (queued) return;
      queued = true;
      raf(function () { queued = false; segPlace(group); });
    }
    group.__sg5Place = function (instant) { segPlace(group, instant); };
    group.__sg5Schedule = schedule;

    segPlace(group, true);

    // 탭하면 알약이 따라 미끄러진다
    group.addEventListener('pointerdown', function () { setTimeout(function () { segPlace(group); }, 0); }, { passive: true });
    group.addEventListener('click', function () { segPlace(group); setTimeout(function () { segPlace(group); }, 60); }, { passive: true });
    group.addEventListener('change', function () { segPlace(group); }, { passive: true });

    // 상태 클래스가 바뀌면 다시 놓는다
    if (W.MutationObserver) {
      var mo = new MutationObserver(schedule);
      mo.observe(group, { attributes: true, attributeFilter: ['class'], subtree: true });
    }
    if (W.ResizeObserver) {
      try { new ResizeObserver(schedule).observe(group); } catch (e) {}
    }
    group.__sg5Resync = function () { segPlace(group, true); };
  }

  function initSegments() {
    $$(SEG_SEL).forEach(segInit);
    // bd 라디오가 프로그램적으로 바뀌어도
    $$('#bigdata .bd-radio').forEach(function (r) {
      r.addEventListener('change', function () {
        $$('#bigdata .bd-tab-row').forEach(function (g) { segPlace(g); });
      });
    });
    if (D.fonts && D.fonts.ready && D.fonts.ready.then) D.fonts.ready.then(function () { resyncSegments(); });
    setTimeout(resyncSegments, 700);
    setTimeout(resyncSegments, 2200);
  }

  function resyncSegments() {
    $$(SEG_SEL).forEach(function (g) {
      if (!g.__sg5Pill) segInit(g);
      if (g.__sg5Resync) g.__sg5Resync();
    });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     2) iOS 터치 눌림 — scale + 탄성 복원
     ══════════════════════════════════════════════════════════════════════════ */
  var PRESS_SEL = [
    'button', '[role="button"]', 'summary',
    '.rv-tab', '.bd-col', '.bd-tab', '.seg', '.sg5-set-row',
    '.sg5-set-fs-pill', '.dsr-chips button', '.ap-card', '.ph-ico',
    '.q-btn', '.arc-btn', '.sg5ps-chip', '.an-row', '.np-item',
    '.v184-card', '.v200-card', '.dsr-card', '.sg5pb-card', '.bd-kpi',
    '.rv-subtab', '.gloss-chip', '.ph-chip', '.faq-cat', '.arc-chip',
    '.type-tab', '.v4-mode-tab', '.f-btn', '.m-tab', '.arc-tab',
    '.sim-tab', '.qn-link', '.rv-quick .ph-ico', '.rv-util', '.um-layer-btn',
    '.sg5-set-fs-pill', '.mlc-seg', '.cch-chip'
  ].join(',');
  var SOFT_SEL = '.v184-card,.v200-card,.dsr-card,.sg5pb-card,.bd-kpi,.ap-card';
  var pressed = null;

  function pressTarget(el) {
    if (!el || !el.closest) return null;
    var t = el.closest(PRESS_SEL);
    if (!t) return null;
    if (t.disabled || t.getAttribute('aria-disabled') === 'true') return null;
    if (t.closest('input, textarea, select')) return null;
    return t;
  }

  function doPress(t) {
    if (!t || reduce) return;
    if (pressed && pressed !== t) doRelease(pressed);
    pressed = t;
    t.classList.remove('sg5-press-out');
    if (t.matches(SOFT_SEL)) t.classList.add('sg5-press-soft');
    t.classList.add('sg5-press');
  }

  function doRelease(t) {
    if (!t) return;
    t.classList.remove('sg5-press');
    t.classList.add('sg5-press-out');
    var soft = t.classList.contains('sg5-press-soft');
    setTimeout(function () {
      t.classList.remove('sg5-press-out');
      if (soft) t.classList.remove('sg5-press-soft');
    }, 460);
  }

  function initPress() {
    if (reduce) return;
    D.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      var t = pressTarget(e.target);
      if (t) doPress(t);
    }, { capture: true, passive: true });

    ['pointerup', 'pointercancel'].forEach(function (ev) {
      D.addEventListener(ev, function () {
        if (pressed) { var t = pressed; pressed = null; doRelease(t); }
      }, { capture: true, passive: true });
    });
    W.addEventListener('blur', function () { if (pressed) { var t = pressed; pressed = null; doRelease(t); } });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     3) <details> 부드러운 펼침 · 접힘
     ══════════════════════════════════════════════════════════════════════════ */
  var DD_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

  function ddSummary(d) {
    for (var i = 0; i < d.children.length; i++) {
      if (d.children[i].tagName === 'SUMMARY') return d.children[i];
    }
    return null;
  }

  function ddBorder(d) {
    var cs = W.getComputedStyle(d);
    return (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
  }

  function ddOpen(d) {
    if (d.__sg5Anim) return;
    var sum = ddSummary(d);
    if (!sum) { d.open = true; return; }
    d.__sg5Anim = 1;
    var h0 = d.getBoundingClientRect().height;
    d.style.overflow = 'hidden';
    d.style.height = h0 + 'px';
    d.open = true;
    /* 자연 높이를 한 번 재 두고(자동) 그 값으로 애니메이션 — 끝에서 툭 튀지 않게 */
    d.style.height = 'auto';
    var h1 = d.getBoundingClientRect().height;
    d.style.height = h0 + 'px';
    void d.offsetHeight;
    if (h1 < h0) h1 = h0;
    d.__sg5Clean = function () {
      d.style.overflow = '';
      d.style.height = '';
      d.style.transition = '';
      d.__sg5Anim = 0;
    };
    raf(function () {
      d.style.transition = 'height 0.42s ' + DD_EASE;
      d.style.height = h1 + 'px';
    });
    var done = function (ev) {
      if (ev && ev.target !== d) return;
      d.removeEventListener('transitionend', done);
      d.__sg5Clean();
    };
    d.addEventListener('transitionend', done);
    setTimeout(function () { if (d.__sg5Anim) { d.removeEventListener('transitionend', done); d.__sg5Clean(); } }, 640);
  }

  function ddClose(d) {
    if (d.__sg5Anim) return;
    var sum = ddSummary(d);
    if (!sum) { d.open = false; return; }
    d.__sg5Anim = 1;
    var h0 = d.getBoundingClientRect().height;
    var h1 = sum.getBoundingClientRect().height + ddBorder(d);
    if (h1 < 0) h1 = 0;
    d.style.overflow = 'hidden';
    d.style.height = h0 + 'px';
    d.__sg5Clean = function () {
      d.style.overflow = '';
      d.style.height = '';
      d.style.transition = '';
      d.open = false;
      d.__sg5Anim = 0;
    };
    raf(function () {
      d.style.transition = 'height 0.34s cubic-bezier(0.4, 0, 0.2, 1)';
      d.style.height = h1 + 'px';
    });
    var done = function (ev) {
      if (ev && ev.target !== d) return;
      d.removeEventListener('transitionend', done);
      d.__sg5Clean();
    };
    d.addEventListener('transitionend', done);
    setTimeout(function () { if (d.__sg5Anim) { d.removeEventListener('transitionend', done); d.__sg5Clean(); } }, 560);
  }

  function initDetails() {
    $$('details').forEach(function (d) {
      if (d.__sg5Dd) return;
      d.__sg5Dd = 1;
      d.classList.add('sg5-dd');
      var sum = ddSummary(d);
      if (!sum) return;
      sum.addEventListener('click', function (e) {
        if (reduce) return;
        if (e.target.closest('a, input, select, textarea')) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        if (d.open) ddClose(d); else ddOpen(d);
      });
      // 스크립트가 open 을 직접 바꾸면 애니메이션 상태만 정리
      sum.addEventListener('keydown', function (e) {
        if (e.key === ' ' || e.key === 'Enter') {
          if (reduce) return;
          e.preventDefault();
          if (d.open) ddClose(d); else ddOpen(d);
        }
      });
    });
  }

  /* ── 버튼형 아코디언(강의 마감 목록·강의 상세)도 부드럽게 펼쳐지게 ── */
  function softenOpen(el) {
    if (!el || reduce) return;
    var h = el.offsetHeight;
    if (h < 8) { el.classList.add('sg5-fade-in'); setTimeout(function () { el.classList.remove('sg5-fade-in'); }, 380); return; }
    el.style.overflow = 'hidden';
    el.style.height = '0px';
    el.style.opacity = '0.35';
    void el.offsetHeight;
    raf(function () {
      el.style.transition = 'height 0.36s ' + DD_EASE + ', opacity 0.3s ease';
      el.style.height = h + 'px';
      el.style.opacity = '1';
    });
    setTimeout(function () {
      el.style.height = '';
      el.style.overflow = '';
      el.style.opacity = '';
      el.style.transition = '';
    }, 480);
  }

  function initButtonFolds() {
    D.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var more = t.closest('#beMoreBtn');
      var row = t.closest('.be-row');
      if (!more && !row) return;
      setTimeout(function () {
        var el = null;
        if (more) el = D.getElementById('bePastList');
        else {
          var item = row.closest('.be-item');
          el = item ? item.querySelector('.be-detail') : null;
        }
        if (el && !el.hidden) softenOpen(el);
      }, 0);
    }, false);
  }

  /* ══════════════════════════════════════════════════════════════════════════
     4) #bigdata iOS 차트
     ══════════════════════════════════════════════════════════════════════════ */
  function fmtNum(n) {
    var v = String(n == null ? '' : n).replace(/[^0-9-]/g, '');
    if (!v) return '0';
    return Number(v).toLocaleString('ko-KR');
  }

  function chartShow(col) {
    var chart = col.parentNode && col.parentNode.closest ? col.parentNode.closest('.bd-chart') : col.closest('.bd-chart');
    if (!chart) return;
    var wrap = chart.parentNode;
    var tip = wrap ? wrap.querySelector('.bd-tip') : null;
    if (!tip) return;

    tip.querySelector('.bd-tip-yr').textContent = col.getAttribute('data-yr') || '';
    var b = tip.querySelectorAll('.bd-tip-row b');
    if (b[0]) b[0].textContent = fmtNum(col.getAttribute('data-demand'));
    if (b[1]) b[1].textContent = fmtNum(col.getAttribute('data-supply'));
    if (b[2]) b[2].textContent = (col.getAttribute('data-rate') || '0') + '%';
    var judge = col.getAttribute('data-judge') || '적정';
    var badge = tip.querySelector('.bd-tip-badge');
    if (badge) {
      badge.textContent = judge;
      badge.className = 'bd-tip-badge ' + (judge === '부족' ? 'short' : 'ok');
    }

    // 좁은 화면에서는 글자 라벨을 접어 알약이 화면을 넘지 않게
    tip.classList.remove('is-tight');
    if (tip.scrollWidth > tip.clientWidth + 1) tip.classList.add('is-tight');

    // 알약을 그 연도 위로 — 화면 밖으로 나가지 않게 양끝은 붙여 둔다
    var pos = rectWithin(col, wrap);
    var tw = tip.offsetWidth || 190;
    var cx = pos.x + pos.w / 2;
    var min = tw / 2 + 2, max = wrap.clientWidth - tw / 2 - 2;
    if (max < min) cx = wrap.clientWidth / 2;
    else cx = Math.max(min, Math.min(max, cx));
    tip.style.setProperty('--tip-x', cx + 'px');

    tip.classList.add('is-on');
    tip.setAttribute('aria-hidden', 'false');
    chart.classList.add('is-focus');

    $$('.bd-col', chart).forEach(function (c) { c.classList.toggle('is-on', c === col); });
    var yr = col.getAttribute('data-yr');
    $$('.bd-table tbody tr', wrap.parentNode || wrap).forEach(function (tr) {
      tr.classList.toggle('is-on', tr.getAttribute('data-yr') === yr);
    });
  }

  function chartHide(chart) {
    if (!chart) return;
    var wrap = chart.parentNode;
    var tip = wrap ? wrap.querySelector('.bd-tip') : null;
    if (tip) { tip.classList.remove('is-on'); tip.setAttribute('aria-hidden', 'true'); }
    chart.classList.remove('is-focus');
    $$('.bd-col', chart).forEach(function (c) { c.classList.remove('is-on'); });
    var panel = wrap && wrap.parentNode;
    if (panel) $$('.bd-table tbody tr', panel).forEach(function (tr) { tr.classList.remove('is-on'); });
  }

  function initBigdataChart() {
    var panels = $$('#bigdata .bd-panel');
    if (!panels.length) return;

    panels.forEach(function (panel) {
      panel.classList.add('bd-anim');
      $$('.bd-col', panel).forEach(function (col, i) {
        col.style.setProperty('--bd-i', String(i));
        $$('.bd-bar', col).forEach(function (bar, j) { bar.style.setProperty('--bd-j', String(j)); });
      });
    });

    // 스크롤 진입 시 한 번 차오르게
    if (reduce || !('IntersectionObserver' in W)) {
      panels.forEach(function (p) { p.classList.add('is-seen'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('is-seen');
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.15 });
      panels.forEach(function (p) { io.observe(p); });
    }

    // 지역 탭을 바꾸면 그 패널을 처음부터 다시 차오르게
    $$('#bigdata .bd-radio').forEach(function (r) {
      r.addEventListener('change', function () {
        var key = this.id === 'bd-tab-geumjeong' ? 'geumjeong' : 'busan';
        var panel = D.querySelector('#bigdata .bd-panel-' + key);
        if (!panel) return;
        var chart = panel.querySelector('.bd-chart');
        if (chart) chartHide(chart);
        panel.classList.remove('is-seen');
        void panel.offsetWidth;
        panel.classList.add('is-seen');
        setTimeout(function () { var g = D.querySelector('#bigdata .bd-tab-row'); if (g && g.__sg5Resync) g.__sg5Resync(); }, 30);
      });
    });

    $$('#bigdata .bd-chart').forEach(function (chart) {
      var wrap = chart.parentNode;
      var pinned = null;

      chart.addEventListener('pointerover', function (e) {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        var col = e.target.closest ? e.target.closest('.bd-col') : null;
        if (col) chartShow(col);
      });
      chart.addEventListener('pointerleave', function (e) {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        if (!pinned) chartHide(chart);
      });
      chart.addEventListener('click', function (e) {
        var col = e.target.closest ? e.target.closest('.bd-col') : null;
        if (!col) return;
        if (pinned === col) { pinned = null; chartHide(chart); return; }
        pinned = col;
        chartShow(col);
      });
      chart.addEventListener('keydown', function (e) {
        var col = e.target.closest ? e.target.closest('.bd-col') : null;
        if (!col) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pinned = col; chartShow(col); }
      });
      chart.addEventListener('focusin', function (e) {
        var col = e.target.closest ? e.target.closest('.bd-col') : null;
        if (col) chartShow(col);
      });

      // 표 행을 눌러도 같은 연도를 짚어 준다
      var panel = wrap && wrap.parentNode;
      if (panel) {
        $$('.bd-table tbody tr', panel).forEach(function (tr) {
          tr.addEventListener('pointerenter', function () {
            var col = panel.querySelector('.bd-col[data-yr="' + tr.getAttribute('data-yr') + '"]');
            if (col) chartShow(col);
          });
          tr.addEventListener('click', function () {
            var col = panel.querySelector('.bd-col[data-yr="' + tr.getAttribute('data-yr') + '"]');
            if (col) { pinned = col; chartShow(col); }
          });
        });
      }
    });

    D.addEventListener('pointerdown', function (e) {
      if (e.target.closest && e.target.closest('#bigdata .bd-chart-wrap')) return;
      if (!D.querySelector('#bigdata .bd-tip.is-on')) return;
      $$('#bigdata .bd-chart').forEach(chartHide);
    }, { capture: true, passive: true });

    // 처음 한 번은 그 패널이 보일 때 알약 위치를 다시 잡는다
    setTimeout(function () { $$('#bigdata .bd-tab-row').forEach(function (g) { if (g.__sg5Resync) g.__sg5Resync(); }); }, 900);
  }

  /* ══════════════════════════════════════════════════════════════════════════
     5) 넓은 표 — 카드 안에서 가로 스크롤 (360 아주 크게 넘침 정리)
     ══════════════════════════════════════════════════════════════════════════ */
  function initScrollTables() {
    $$('#maintFee table, #bigdata table, .v184-tbl').forEach(function (tbl) {
      if (!tbl || !tbl.parentNode) return;
      if (tbl.parentNode.classList && tbl.parentNode.classList.contains('sg5-tbl-scroll')) return;
      var wrap = D.createElement('div');
      wrap.className = 'sg5-tbl-scroll';
      wrap.setAttribute('role', 'group');
      tbl.parentNode.insertBefore(wrap, tbl);
      wrap.appendChild(tbl);
    });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     6) 슬라이더 — iOS 썸 · 채움
     ══════════════════════════════════════════════════════════════════════════ */
  function rangeFill(r) {
    var min = parseFloat(r.min || '0'), max = parseFloat(r.max || '100');
    var v = parseFloat(r.value || '0');
    var pct = max > min ? ((v - min) / (max - min)) * 100 : 0;
    r.style.setProperty('--fill', Math.max(0, Math.min(100, pct)).toFixed(2) + '%');
  }

  function initRanges() {
    $$('input[type="range"]').forEach(function (r) {
      if (/(^|\s)(sim-range|v2-range)(\s|$)/.test(r.className || '')) return;
      r.classList.add('sg5-range');
      rangeFill(r);
      if (!r.__sg5Fill) {
        r.__sg5Fill = 1;
        ['input', 'change'].forEach(function (ev) {
          r.addEventListener(ev, function () { rangeFill(r); }, { passive: true });
        });
      }
    });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     7) 세부 탭 — 활성 칩을 가운데로 부드럽게
     ══════════════════════════════════════════════════════════════════════════ */
  function centerSubtab(el) {
    var row = el.closest('.rv-subtabs');
    if (!row || reduce) return;
    var rr = row.getBoundingClientRect();
    var er = el.getBoundingClientRect();
    var delta = (er.left + er.width / 2) - (rr.left + rr.width / 2);
    if (Math.abs(delta) < 12) return;
    try { row.scrollTo({ left: row.scrollLeft + delta, behavior: 'smooth' }); } catch (e) { row.scrollLeft += delta; }
  }

  function initSubtabCenter() {
    D.addEventListener('click', function (e) {
      var tab = e.target.closest && e.target.closest('.rv-subtab');
      if (!tab) return;
      setTimeout(function () { centerSubtab(tab); }, 40);
    }, { passive: true });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     boot
     ══════════════════════════════════════════════════════════════════════════ */
  function boot() {
    guard('segments', initSegments);
    guard('press', initPress);
    guard('details', initDetails);
    guard('buttonFolds', initButtonFolds);
    guard('bigdata', initBigdataChart);
    guard('tables', initScrollTables);
    guard('ranges', initRanges);
    guard('subtab', initSubtabCenter);

    W.addEventListener('resize', function () { resyncSegments(); }, { passive: true });
    W.addEventListener('orientationchange', function () { setTimeout(resyncSegments, 240); }, { passive: true });
    D.addEventListener('visibilitychange', function () { if (!D.hidden) resyncSegments(); });
    if (W.MutationObserver) {
      var mo = new MutationObserver(function (muts) {
        var structural = false;
        for (var i = 0; i < muts.length; i++) {
          if (muts[i].addedNodes && muts[i].addedNodes.length) { structural = true; break; }
        }
        if (!structural) return;
        clearTimeout(W.__sg5v218T);
        W.__sg5v218T = setTimeout(function () { initScrollTables(); initRanges(); initDetails(); resyncSegments(); }, 160);
      });
      mo.observe(D.body, { childList: true, subtree: true });
    }
  }

  window.SG5V219 = { resyncSegments: resyncSegments };

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  W.addEventListener('load', function () { setTimeout(resyncSegments, 120); });
})();
