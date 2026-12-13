/* ═══════════════════════════════════════════════════════════════════════════
   v289 · 비활성 탭 지연 마운트 (lazy mount) — 화면 밖 3만 노드를 문서에서 덜어낸다
   ───────────────────────────────────────────────────────────────────────────
   [왜] v285 계측(390×844 · CPU 4배 감속)
     · 문서 노드 29,813개 · CSS 규칙 11,333개
     · 홈에서 스크롤 2.5초: 프레임 8~10장(프레임당 300~330ms), 그중 style 재계산 2.1초
     · 노드 25,000개가 '지금 보이지 않는 다른 탭' 안에 있었다
       (biz-calc 5,563 · mkt-news 6,526 · busanRdev 5,401 · lng-fun 2,742 · faq 1,612 …)
   [어떻게]
     · 부팅이 끝난 뒤(모듈들이 DOM 을 다 만든 뒤) 비활성 탭의 자식 노드를 문서에서
       떼어 메모리(fragment)에 그대로 보관한다. 노드를 복제하지 않고 '옮기기'만 하므로
       이미 붙어 있던 이벤트 리스너·입력값·캔버스 상태는 그대로 살아 있다.
     · 탭을 누르거나(#, data-go, 검색 결과, 스와이프 …) 코드가 그 탭의 요소(ID·선택자)를
       찾는 순간, 전환 '직전'에 동기적으로 다시 붙인다(mount). 붙인 뒤에는
       v276 성능 가드 재계측(rescan)·resize·sg5:mounted 이벤트로 후속 모듈을 깨운다.
     · 화면에 보이는 동안은 절대 건드리지 않고, 탭을 떠난 뒤 900ms 가 지나면
       다시 덜어낸다(유령 레이어·전환 중이면 건너뛴다).
   [안전장치]
     · getElementById / querySelector / querySelectorAll 이 비활성 탭의 것을 찾으면
       '떼어 둔 노드를 그대로' 돌려준다 — 리스너·입력값·내용이 살아 있고 쓰기도 먹는다.
       (레이아웃·페인트·스타일 재계산에서만 빠져 있다)
     · sg5JumpTo·rvGoSection·rvShowTab·sg5PaneSwap 을 감싸, 탭 안으로 '들어가는' 순간에는
       반드시 먼저 붙인다 — parentElement 를 타고 올라가는 기존 코드가 그대로 동작한다.
     · 안쪽 스크롤 위치(가로 레일·표)는 떼기 전에 기억해 붙일 때 되돌린다.
     · SG5Lazy.mountAll() 로 언제든 전부 붙일 수 있다(인쇄·전체 검색·관리자 화면).
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v289lz) return;
  window.__sg5v289lz = 1;

  var W = window, D = document;
  var DETACH_DELAY = 2600;     /* 부팅(모듈들이 DOM 을 만드는 구간) 뒤에 덜어낸다 */
  var REDETACH_MS = 900;       /* 탭을 떠난 뒤 이만큼 지나면 다시 덜어낸다 */
  /* v354 — '직전에 보던 탭' 하나는 떼지 않고 웜 상태로 둔다.
     예전에는 모든 비활성 탭을 떼어 두어, 홈↔사랑방을 오갈 때마다 9,000개 노드를
     한꺼번에 다시 붙였다(실측 4배속 300~500ms 단일 Long Task). 오가는 탭 하나만
     남겨 두면 그 왕복이 0ms 가 되고, 나머지 세 탭은 그대로 떼어 둔다.
     ?nowarm=1 로 끌 수 있다(A/B 측정용). */
  var WARM_PREV = true;
  try { if (/[?&]nowarm=1/.test(location.search)) WARM_PREV = false; } catch (e) {}
  var lastId = '';             /* 직전에 보고 있던 탭 */
  var seenId = '';             /* 지금 보고 있는 탭(관찰값) */
  /* 전환 경로가 여러 겹이라, 탭 속성 변화만 보고 '직전 탭'을 기억한다 */
  function noteActive() {
    var p = D.querySelector('.rv-pane.is-active');
    var cur = (p && p.id) || ('pane-' + (D.body.getAttribute('data-rv-tab') || ''));
    if (!cur || cur === 'pane-') return;
    if (seenId && cur !== seenId) lastId = seenId;
    seenId = cur;
  }
  function watchActive() {
    if (!window.MutationObserver) return;
    try {
      noteActive();
      /* 탭이 바뀌면 '떼어내기'도 이 자리에서 예약한다 — 전환 경로(sg5PaneSwap)를
         거치지 않는 이동(프로그램 호출·딥링크)에서도 비활성 탭이 그대로 남지 않게 */
      new MutationObserver(function () { noteActive(); try { scheduleDetach(); } catch (e) {} })
        .observe(D.body, { attributes: true, attributeFilter: ['data-rv-tab'] });
    } catch (e) {}
  }
  var st = {};                 /* paneId → { frag, saved } */
  var idMap = new Map();       /* id → element (지금 떼어 둔 것만) */
  var idPane = new Map();      /* id → paneId */
  var clsMap = new Map();      /* class token → paneId (지금 떼어 둔 것만) */
  var stat = { mounts: [], detaches: 0, heal: 0, bytes: 0 };
  var mounting = 0, patched = 0, hold = 0, nativeGet = null, nativeQS = null, nativeQSA = null;
  var selTok = new Map();

  function safe(fn) { try { return fn(); } catch (e) {} }
  function paneEl(id) { return nativeGet ? nativeGet.call(D, id) : D.getElementById(id); }
  function panes() { return [...D.querySelectorAll('.rv-pane')]; }
  function activePane() { return D.querySelector('.rv-pane.is-active'); }

  /* ── 1) 안쪽 스크롤 위치 기억/복원 ─────────────────────────────────────── */
  function saveScroll(pane) {
    var out = [];
    var list = pane.querySelectorAll('*');
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.scrollTop > 0 || el.scrollLeft > 0) out.push([el, el.scrollTop, el.scrollLeft]);
    }
    return out;
  }
  function restoreScroll(saved) {
    safe(function () {
      for (var i = 0; i < saved.length; i++) {
        var a = saved[i];
        a[0].scrollTop = a[1]; a[0].scrollLeft = a[2];
      }
    });
  }

  /* ── 2) 떼기 / 붙이기 ──────────────────────────────────────────────────── */
  function register(paneId, frag) {
    var ids = frag.querySelectorAll('[id]');
    for (var i = 0; i < ids.length; i++) { idMap.set(ids[i].id, ids[i]); idPane.set(ids[i].id, paneId); }
    var all = frag.querySelectorAll('[class]');
    for (var j = 0; j < all.length; j++) {
      var cl = all[j].classList;
      for (var k = 0; k < cl.length; k++) if (!clsMap.has(cl[k])) clsMap.set(cl[k], paneId);
    }
  }
  function unregister(paneId) {
    idPane.forEach(function (v, k) { if (v === paneId) { idPane.delete(k); idMap.delete(k); } });
    clsMap.forEach(function (v, k) { if (v === paneId) clsMap.delete(k); });
  }

  function detach(id, why) {
    if (hold) { stat.why = 'hold'; return false; }
    var pane = paneEl(id);
    if (!pane || !pane.classList.contains('rv-pane')) { stat.why = 'nopane'; return false; }
    if (pane.classList.contains('is-active')) { stat.why = 'active'; return false; }
    if (pane.classList.contains('v270-ghost') || pane.classList.contains('v262-ghost')) { stat.why = 'ghost'; return false; }
    if (pane.querySelector('.v270-ghost, .v262-ghost')) { stat.why = 'ghostin'; return false; }
    if (st[id] && st[id].frag) { stat.why = 'already'; return false; }             /* 이미 떼어 둠 */
    if (mounting) { stat.why = 'mounting'; return false; }
    var frag = D.createDocumentFragment();
    var saved = saveScroll(pane);
    var n = pane.childNodes.length;
    if (!n) { stat.why = 'empty'; return false; }
    /* v290 — 탭 안에 든 <style>·<link rel=stylesheet> 는 절대 떼지 않는다.
       떼면 그 스타일이 문서에서 사라져, 같은 탭 안의 <style> 이 책임지던
       body 레벨 요소(자료 제보·관리자 확인 모달 등)가 스타일 없이 드러난다.
       (v289 사고: 탭을 떠나면 .arc-modal-backdrop{display:none} 이 사라져
        모달 두 개가 맨 아래에 날것으로 붙고, 그걸 시트로 오인한 감시 코드가
        body.ap-sheet-open 을 켜 하단 탭바까지 숨겼다) */
    var kids = Array.prototype.slice.call(pane.childNodes);
    for (var ci = 0; ci < kids.length; ci++) {
      var k = kids[ci];
      if (k.nodeType === 1) {
        var tag = k.tagName;
        if (tag === 'STYLE' || tag === 'SCRIPT') continue;
        if (tag === 'LINK' && /(^|\s)stylesheet(\s|$)/i.test(k.getAttribute('rel') || '')) continue;
      }
      frag.appendChild(k);
    }
    if (!frag.childNodes.length) { stat.why = 'onlystyles'; return false; }
    st[id] = { frag: frag, saved: saved };
    fragGen++;
    register(id, frag);
    stat.detaches++;
    stat.lastDetach = why || '';
    return true;
  }

  function mount(id, why) {
    var s = st[id];
    if (!s || !s.frag) return false;
    var pane = paneEl(id);
    if (!pane) return false;
    mounting++;
    var mt0 = (W.performance && performance.now) ? performance.now() : Date.now();
    try {
      pane.appendChild(s.frag);              /* 노드를 그대로 되돌려 놓는다(리스너 유지) */
      unregister(id);
      st[id] = null;
      fragGen++;
      restoreScroll(s.saved);
      /* 섹션 등장 클래스 — showTab 이 하는 일을 붙일 때도 해 준다 */
      var secs = pane.querySelectorAll('.section');
      for (var i = 0; i < secs.length; i++) secs[i].classList.add('in');
    } catch (e) {} finally { mounting--; }
    var mt = ((W.performance && performance.now) ? performance.now() : Date.now()) - mt0;
    stat.mountMs = Math.round(mt);
    stat.mounts.push((why || '') + ':' + id + ':' + Math.round(mt) + 'ms');
    if (stat.mounts.length > 40) stat.mounts.shift();
    /* 후속 모듈 깨우기 */
    afterMount(pane);
    return true;
  }

  var afterT = 0;
  function afterMount(pane) {
    clearTimeout(afterT);
    afterT = setTimeout(function () {
      /* v297 — 전환 창이 열려 있으면 이 알림(rescan·resize·mounted)을 미룬다.
         탭을 누른 순간(pointerdown)에 팬을 미리 붙이면 이 알림이 곷바로 따라와
         클릭 직전에 문서 전체를 다시 쟀다(실측: 실제 탭 전환에서 긴 작업 33회/4.7초). */
      if (W.SG5V297 && W.SG5V297.busy()) {
        W.SG5V297.defer(function () { afterMount(pane); });
        return;
      }
      safe(function () { if (W.SG5Perf && W.SG5Perf.rescan) W.SG5Perf.rescan(); });
      safe(function () { W.dispatchEvent(new Event('resize')); });
      safe(function () {
        D.dispatchEvent(new CustomEvent('sg5:mounted', { detail: { pane: pane && pane.id } }));
      });
    }, 0);
  }

  function hasOpenInside(p) {
    /* 이 탭 안에서 지금 펼쳐진 창·시트·아코디언이 크게 떠 있으면 덜어내지 않는다.
       (화면 밖 본문용 클래스는 0×0 이라 걸러진다) */
    var list = p.querySelectorAll('.open,.is-open,[aria-modal="true"]');
    for (var i = 0; i < list.length; i++) {
      var r = list[i].getBoundingClientRect();
      if (r.width > 8 && r.height > 8) return true;
    }
    return false;
  }
  function detachIdle(except) {
    if (mounting) return;
    if (W.SG5Perf && W.SG5Perf.newsOpen && W.SG5Perf.newsOpen()) { stat.skip = 'news'; return; }
    stat.skip = '';
    var act = activePane() ? activePane().id : '';
    noteActive();
    var warm = (WARM_PREV && lastId && lastId !== act) ? lastId : '';
    stat.warm = warm || '';
    panes().forEach(function (p) {
      if (p === except || p.classList.contains('is-active')) return;
      if (warm && p.id === warm) return;                  /* 직전 탭 — 웜 상태 유지 */
      if (p.querySelector(':focus')) { stat.skip = 'focus'; return; }
      if (hasOpenInside(p)) { stat.skip = 'openin:' + p.id; return; }
      if (!detach(p.id, 'idle')) stat.skip = stat.skip || 'nodetach:' + p.id;
    });
  }

  /* ── 3) 자가 치유 — 비활성 탭의 요소를 찾으면 그 탭을 먼저 붙인다 ───────── */
  function tokens(sel) {
    var t = selTok.get(sel);
    if (t) return t;
    t = [];
    if (typeof sel === 'string' && sel.length < 240) {
      var m = sel.match(/[#.]([-\w]+)/g) || [];
      for (var i = 0; i < m.length && i < 8; i++) t.push(m[i]);
    }
    if (selTok.size > 700) selTok.clear();
    selTok.set(sel, t);
    return t;
  }
  /* 선택자가 지금 떼어 둔 탭의 것을 가리키는가 (토큰 조회만 — 싸다) */
  function heal(sel) {
    var t = tokens(sel);
    for (var i = 0; i < t.length; i++) {
      var tok = t[i], id = tok.slice(1);
      var p = tok[0] === '#' ? (idPane.get(id) || clsMap.get(id)) : (clsMap.get(tok) || idPane.get(tok));
      if (p) { stat.heal++; return p; }
    }
    return null;
  }
  /* v354 — 떼어 둔 조각이 없는 동안, 그리고 최근에 한 번도 못 찾은 선택자는
     조각을 뒤지지 않는다(전환 순간 이 래퍼가 문서 전체 querySelectorAll 비용의
     405ms 를 만들었다). 조각이 붙었다 떨어지면(fragGen) 캐시는 저절로 무효가 된다. */
  var fragGen = 1, missSel = new Map();
  function fragQuery(sel, all) {
    var out = [];
    var keys = Object.keys(st), any = false;
    for (var i = 0; i < keys.length; i++) if (st[keys[i]] && st[keys[i]].frag) { any = true; break; }
    if (!any) return out;
    if (missSel.get(sel) === fragGen) return out;
    for (var k = 0; k < keys.length; k++) {
      var s = st[keys[k]];
      if (!s || !s.frag) continue;
      try {
        if (all) out.push.apply(out, s.frag.querySelectorAll(sel));
        else { var one = s.frag.querySelector(sel); if (one) { out.push(one); break; } }
      } catch (e) {}
    }
    if (!out.length) {
      if (missSel.size > 500) missSel.clear();
      missSel.set(sel, fragGen);
    }
    return out;
  }
  function anyDetached() {
    var keys = Object.keys(st);
    for (var i = 0; i < keys.length; i++) if (st[keys[i]] && st[keys[i]].frag) return true;
    return false;
  }
  function patch() {
    if (patched) return;
    patched = 1;
    nativeGet = Document.prototype.getElementById;
    nativeQS = Document.prototype.querySelector;
    nativeQSA = Document.prototype.querySelectorAll;
    /* 떼어 둔 탭의 요소를 찾으면 '그 요소를 그대로' 돌려준다 —
       노드를 옮겨 둔 것뿐이라 리스너·값·캔버스는 살아 있고, 쓰기도 그대로 먹는다.
       (문서에 붙이지 않았으므로 레이아웃·페인트·스타일 재계산에서는 빠져 있다) */
    Document.prototype.getElementById = function (id) {
      var el = nativeGet.call(this, id);
      if (el || this !== D) return el;
      var d = idMap.get(id);
      if (d) { stat.heal++; return d; }
      return null;
    };
    Document.prototype.querySelector = function (sel) {
      var el = nativeQS.call(this, sel);
      if (el || this !== D) return el;
      if (!anyDetached()) return el;          /* v354 — 떼어 둔 탭이 없으면 바로 끝 */
      if (!heal(sel)) return el;
      var hits = fragQuery(sel, false);
      return hits.length ? hits[0] : el;
    };
    Document.prototype.querySelectorAll = function (sel) {
      var list = nativeQSA.call(this, sel);
      if ((list && list.length) || this !== D) return list;
      if (!anyDetached()) return list;        /* v354 — 떼어 둔 탭이 없으면 바로 끝 */
      if (!heal(sel)) return list;
      var hits = fragQuery(sel, true);
      return hits.length ? hits : list;
    };
  }

  /* ── 4) 탭 전환 훅 ─────────────────────────────────────────────────────── */
  var detachT = 0;
  function scheduleDetach() {
    clearTimeout(detachT);
    detachT = setTimeout(function () {
      safe(function () { detachIdle(null); });
    }, REDETACH_MS);
  }
  function wrapSwap() {
    var prev = W.sg5PaneSwap;
    if (typeof prev !== 'function' || prev.__v286lz) return false;
    W.sg5PaneSwap = function (tab, opts, apply) {
      var id = 'pane-' + tab;
      var before = D.body.getAttribute('data-rv-tab') || '';
      if (before && before !== tab) lastId = 'pane-' + before;    /* v354 — 웜으로 남길 탭 */
      if (st[id] && st[id].frag) mount(id, 'swap');
      var r = prev.call(W, tab, opts, apply);
      scheduleDetach();
      return r;
    };
    W.sg5PaneSwap.__v286lz = 1;
    return true;
  }

  /* 클릭·해시·딥링크로 다른 탭의 섹션을 여는 경우도 미리 붙인다 */
  function byId(id) { return nativeGet.call(D, id) || idMap.get(id) || null; }
  function paneOf(node) {
    if (!node) return null;
    var p = node.closest ? node.closest('.rv-pane') : null;
    if (p) return p.id;
    /* 떼어 둔 탭의 요소는 closest 로 탭을 못 찾는다 — 등록해 둔 표로 찾는다 */
    if (node.id && idPane.has(node.id)) return idPane.get(node.id);
    if (node.id && st[node.id] && st[node.id].frag) return node.id;
    return null;
  }
  /* 탭 안으로 들어가는 모든 공개 함수 — 떼어 둔 탭이면 먼저 붙이고 원래 함수를 부른다.
     (sg5ExpandAncestors 처럼 parentElement 를 타고 올라가는 코드가 있어서,
       '떼어 둔 채로도 찾아지는' 것만으로는 부족하다 — 들어가는 순간은 붙어 있어야 한다) */
  function ensurePaneOfId(id) {
    var p = paneOf(byId(id));
    if (p) { mount(p, 'nav:' + id); return p; }
    return null;
  }
  function wrapNav(name) {
    var prev = W[name];
    if (typeof prev !== 'function' || prev.__v286lz) return false;
    var wrapped = function (a) {
      try { if (typeof a === 'string') ensurePaneOfId(a); else if (a && a.nodeType === 1) { var p = paneOf(a); if (p) mount(p, 'nav'); } } catch (e) {}
      return prev.apply(W, arguments);
    };
    wrapped.__v286lz = 1;
    W[name] = wrapped;
    return true;
  }
  function wrapTabApi() {
    var prev = W.rvShowTab;
    if (typeof prev !== 'function' || prev.__v286lz) return false;
    var wrapped = function (tab) {
      try { mount('pane-' + tab, 'showTab'); } catch (e) {}
      return prev.apply(W, arguments);
    };
    wrapped.__v286lz = 1;
    W.rvShowTab = wrapped;
    return true;
  }
  function targetPane(node) {
    var el = node && node.closest ? node.closest('.rv-tab,[data-tab],[data-go],a[href^="#"]') : null;
    if (!el) return null;
    var tab = el.getAttribute && (el.getAttribute('data-tab') || el.getAttribute('data-pane'));
    if (!tab && el.getAttribute) {
      var go = el.getAttribute('data-go');
      if (go) { var t = byId(go); if (t) { var p = paneOf(t); if (p) return p; } }
    }
    if (!tab) {
      var href = el.getAttribute && el.getAttribute('href');
      if (href && href.length > 1 && href.charAt(0) === '#') {
        var sec = byId(href.slice(1));
        if (sec) { var pp = paneOf(sec); if (pp) return pp; }
      }
    }
    if (tab) return 'pane-' + tab;
    return null;
  }

  /* ── 5) 부팅 ───────────────────────────────────────────────────────────── */
  function start() {
    patch();
    watchActive();
    wrapSwap();
    wrapTabApi();
    ['sg5JumpTo', 'rvJumpTo', 'rvGoSection', 'sg5JumpNow'].forEach(wrapNav);
    detachIdle(null);
  }
  function boot() {
    /* 비상 스위치 — ?nolazy=1 또는 localStorage sg5_no_lazy='1' 이면 아무것도 하지 않는다 */
    try {
      if (/[?&]nolazy=1/.test(location.search) || localStorage.getItem('sg5_no_lazy') === '1') return;
    } catch (e) {}
    safe(start);
    /* 탭을 떠나 남은 탭도 조용할 때 한 번 더 덜어낸다 */
    setTimeout(function () { safe(function () { detachIdle(null); }); }, 9000);
  }
  if (D.readyState === 'complete') setTimeout(boot, DETACH_DELAY);
  else W.addEventListener('load', function () { setTimeout(boot, DETACH_DELAY); });

  D.addEventListener('click', function (e) {
    var id = safe(function () { return targetPane(e.target); });
    if (id) { mount(id, 'click'); scheduleDetach(); }
  }, true);
  D.addEventListener('pointerdown', function (e) {
    var id = safe(function () { return targetPane(e.target); });
    if (id) { mount(id, 'down'); scheduleDetach(); }
  }, { capture: true, passive: true });
  W.addEventListener('hashchange', function () {
    var h = location.hash;
    if (!h || h.length < 2) return;
    safe(function () {
      var sec = byId(h.slice(1));
      var p = paneOf(sec);
      if (p) mount(p, 'hash');
    });
  });
  D.addEventListener('visibilitychange', function () {
    if (!D.hidden) safe(function () { if (W.SG5Perf && W.SG5Perf.rescan) W.SG5Perf.rescan(); });
  });

  W.SG5Lazy = {
    version: 'v290',
    mount: mount,
    detach: detach,
    mountAll: function () { Object.keys(st).forEach(function (id) { if (st[id]) mount(id, 'all'); }); },
    hold: function (on) { hold = on ? 1 : 0; },
    detached: function () { return panes().filter(function (p) { return !!(st[p.id] && st[p.id].frag); }).map(function (p) { return p.id; }); },
    warm: function () { return WARM_PREV ? lastId : ''; },
    nodes: function () { return D.querySelectorAll('body *').length; },
    stats: function () { return { detaches: stat.detaches, heal: stat.heal, mounts: stat.mounts.slice(-12), lastDetach: stat.lastDetach, skip: stat.skip, why: stat.why }; }
  };
})();
