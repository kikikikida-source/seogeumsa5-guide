/* ══════════════════════════════════════════════════════════════════════════
   v381 · 전 탭 44px 터치 타깃 통일 (사업 · 시세 · 소통)
   ─ 1차(v378)는 홈 탭만 했다. 같은 기준을 나머지 탭의 작은 버튼·칩·링크로 넓힌다.
   ─ 방식은 홈과 같다: 보이는 크기는 그대로 두고 투명 ::after 로 손가락 영역만 키운다.
   ─ 두 가지를 더 지킨다.
     ① 예외 — 페이지 점(dots)·좌우 화살표·ap-dot 처럼 보이는 크기가 곧 의미인 요소,
        이미 자기 ::after 로 영역을 가진 요소는 건드리지 않는다(v376.1/v378.1 규칙).
     ② 겹침 — 44px 로 넓혔을 때 옆 요소의 한가운데를 덮으면, 덮지 않는 만큼만
        넓힌다(가로만/세로만). 그래도 안 되면 그 요소는 그대로 둔다.
        촘촘한 목록에서 손가락이 옆 버튼으로 새는 것을 막기 위해서다.
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var D = document, W = window;
  var PANES = ['pane-biz', 'pane-market', 'pane-lounge', 'pane-docs'];
  var SEL = 'button, a[href], [role="button"], summary';
  /* 보이는 크기를 지켜야 하는 요소 — v376.1 이 점·화살표를 46px 원으로 만들었던 실수를 되풀이하지 않는다 */
  var SKIP_CLS = { 'an-qdot': 1, 'an-qarrow': 1, 'ap-dot': 1 };

  var CSS = [
    '.sg5-h44{position:relative;}',
    /* 이미 absolute/fixed 로 자리 잡은 요소(시세 별표·비교 담기 등)의 position 을 뺏지 않는다 */
    '.sg5-h44[data-sg5h44pos="absolute"]{position:absolute !important;}',
    '.sg5-h44[data-sg5h44pos="fixed"]{position:fixed !important;}',
    '.sg5-h44::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);',
    '  width:var(--sg5h44w,max(100%,44px));height:var(--sg5h44h,max(100%,44px));',
    '  border-radius:inherit;pointer-events:auto;}'
  ].join('\n');

  function injectCss() {
    if (D.getElementById('sg5V381HitCss')) return;
    var s = D.createElement('style');
    s.id = 'sg5V381HitCss';
    s.textContent = CSS;
    (D.head || D.documentElement).appendChild(s);
  }

  function ownAfter(e) {
    try { var c = getComputedStyle(e, '::after').content; return !!c && c !== 'none' && c !== 'normal'; }
    catch (er) { return false; }
  }
  function skipEl(e) {
    if (e.classList.contains('sg5-h44') || e.hasAttribute('data-sg5h44')) return true;
    if (e.hasAttribute('data-sg5h44skip')) return true;
    for (var k in SKIP_CLS) if (e.classList.contains(k)) return true;
    if (e.closest && e.closest('.sg5am,.sg5-pw,[hidden]')) return true;
    return false;
  }
  function vis(r) { return r.width > 0 && r.height > 0; }

  /* j 가 i 의 조상이면 같은 조작(행 안의 핀 등)이므로 겹침으로 보지 않는다.
     반대로 i 안에 든 자식(행 안의 별표)의 한가운데를 덮으면 진짜 문제다. */
  function related(a, b) { return a === b || b.contains(a); }

  function collect(pane) {
    var out = [];
    try { out = [].slice.call(pane.querySelectorAll(SEL)); } catch (e) { out = []; }
    return out;
  }

  /* 넓힌 상자가 다른 조작 요소의 한가운데를 덮는가 */
  function coversOther(cx, cy, w, h, i, els, rects) {
    var l = cx - w / 2, r = cx + w / 2, t = cy - h / 2, bo = cy + h / 2;
    for (var j = 0; j < els.length; j++) {
      if (j === i) continue;
      var o = rects[j];
      if (!o || !vis(o)) continue;
      if (related(els[i], els[j])) continue;
      var ox = o.left + o.width / 2, oy = o.top + o.height / 2;
      if (ox > l + 1 && ox < r - 1 && oy > t + 1 && oy < bo - 1) {
        /* 이미 44px 이상인 요소의 한가운데를 덮는 것도 문제다 */
        return true;
      }
    }
    return false;
  }

  var STAT = { pane: {}, total: 0 };
  function pass(paneId) {
    var pane = D.getElementById(paneId);
    if (!pane) return 0;
    var els = collect(pane);
    var rects = new Array(els.length);
    for (var i = 0; i < els.length; i++) { try { rects[i] = els[i].getBoundingClientRect(); } catch (e) { rects[i] = null; } }
    var n = 0;
    for (var k = 0; k < els.length; k++) {
      var e = els[k], r = rects[k];
      if (!r || !vis(r)) continue;
      if (skipEl(e)) continue;
      if (r.width >= 44 && r.height >= 44) continue;
      if (ownAfter(e)) continue;
      if (e.disabled || e.getAttribute('aria-disabled') === 'true') continue;
      var pos = 'static';
      try { pos = getComputedStyle(e).position; } catch (er) {}
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var tw = Math.max(r.width, 44), th = Math.max(r.height, 44);
      var got = null;
      var tries = [[tw, th], [tw, r.height], [r.width, th]];
      for (var t = 0; t < tries.length; t++) {
        if (tries[t][0] < r.width + .5 && tries[t][1] < r.height + .5) continue;
        if (!coversOther(cx, cy, tries[t][0], tries[t][1], k, els, rects)) { got = tries[t]; break; }
      }
      if (!got) continue;
      e.style.setProperty('--sg5h44w', Math.round(got[0]) + 'px');
      e.style.setProperty('--sg5h44h', Math.round(got[1]) + 'px');
      if (pos === 'absolute' || pos === 'fixed') e.setAttribute('data-sg5h44pos', pos);
      e.classList.add('sg5-h44');
      e.setAttribute('data-sg5h44', '1');
      n++;
    }
    STAT.pane[paneId] = (STAT.pane[paneId] || 0) + n;
    STAT.total += n;
    return n;
  }
  W.__sg5h44stat = STAT;

  W.__sg5h44pass = pass;
  /* ── 소통 한 줄 6칩 — 360px 에서 5px 모자라 가로로 흔들리던 것 ──────────
     v379 fitUni 는 글자·여백을 [12,9]→[11,3] 까지 줄이는데, 360px 실측 5px 이 남았다.
     여기서는 칩 사이 간격(5→4)과 좌우 여백(5→4→3)을 한 단계씩 더 줄여 딱 맞춘다.
     (넘칠 때만 건드린다 — 넉넉한 화면에서는 지금 모양 그대로) */
  function fitTalk(paneId) {
    var pane = D.getElementById(paneId);
    if (!pane) return 0;
    var n = 0;
    var rows = pane.querySelectorAll('.sg5-uni');
    for (var r = 0; r < rows.length; r++) {
      var row = rows[r];
      if (!row.clientWidth) continue;
      if (row.scrollWidth <= row.clientWidth + 1) continue;
      var chips = row.querySelectorAll('.sg5-uni-t');
      var steps = [[4, 4], [4, 3], [3, 3], [3, 2], [2, 2]];
      for (var i = 0; i < steps.length; i++) {
        row.style.setProperty('gap', steps[i][0] + 'px');
        for (var c = 0; c < chips.length; c++) {
          chips[c].style.setProperty('padding', '0 ' + steps[i][1] + 'px', 'important');
        }
        if (row.scrollWidth <= row.clientWidth + 1) break;
      }
      n++;
    }
    return n;
  }

  function all() {
    var s = 0;
    for (var i = 0; i < PANES.length; i++) s += pass(PANES[i]);
    try { fitTalk('pane-lounge'); fitTalk('pane-docs'); } catch (e) {}
    return s;
  }

  /* 예약은 하나만 — 여러 번 불려도 '가장 이른 약속'을 지킨다.
     (사이트는 시계·카운터가 1초마다 바뀌어 MutationObserver 가 계속 울린다.
      예약을 매번 지우고 다시 걸면 영영 실행되지 않는다 — 실측으로 겪은 함정) */
  var T = 0, TDUE = 0;
  function soon(ms) {
    var due = Date.now() + (ms || 200);
    if (T && TDUE <= due) return;
    clearTimeout(T);
    TDUE = due;
    T = setTimeout(function () { T = 0; TDUE = 0; try { all(); } catch (e) {} }, due - Date.now());
  }

  function boot() {
    injectCss();
    soon(300);
    [900, 1800, 3200, 5200, 8000, 12000].forEach(function (ms) { setTimeout(function () { soon(0); }, ms); });
    /* 탭이 바뀌면 그 탭도 훑는다 */
    try {
      new MutationObserver(function () {
        var pane = D.querySelector('.rv-pane.is-active');
        if (pane) soon(400);
      }).observe(D.body, { attributes: true, attributeFilter: ['data-rv-tab', 'class'] });
    } catch (e) {}
    /* 늦게 그려지는 목록(시세 385줄·지도)은 조용히 다시 훑는다 */
    PANES.forEach(function (id) {
      var p = D.getElementById(id);
      if (!p) return;
      try {
        new MutationObserver(function () { soon(700); })
          .observe(p, { childList: true, subtree: true });
      } catch (e) {}
    });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
