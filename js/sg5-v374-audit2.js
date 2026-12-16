/* ═══════════════════════════════════════════════════════════════════════════
   v374 (2026-12-14) — UI/UX 2차 배치 (5~8번)
   ───────────────────────────────────────────────────────────────────────────
   ⑤ 계산기 4탭 실제 분리 — `내 돈 계산` 의 4탭(분담금·세금·이주비·안전마진·기타)
      안에 계산기가 세로로 21장 쌓여 있던 것을, 탭 안에서 '계산기 고르기' 칩으로
      한 장씩만 보이게 한다. 4탭 전환·해시·메뉴 이동(sg5JumpTo)은 그대로 살린다.
   ⑥ 중복·장문 각주 정리 — 홈 도보 카드의 3중 요약(타일)을 걷고, 흩어진 회색
      각주를 `출처·산정 기준 ▾` 접힘 하나로 모은다.
   ⑦ 어포던스 — 가로 칩 줄 페이드는 v330 `.sg5-fadex` 하나만 쓴다(중복 없음 ·
      새 칩 줄만 그 목록에 넣고 폭을 40px 로 키움), 검색 패널 뒤 딤,
      주요 버튼 44px 터치 영역(스타일은 index.html 의 #sg5V374Css).
   ⑧ 성능 — 기사 뷰어 지면은 '지금 보는 기사 ±2장'만 실제로 그린다
      (index.html 의 nmBuildSlides/nmSetIndex 가 맡는다).
   ───────────────────────────────────────────────────────────────────────────
   원칙: 섹션을 지우지 않는다(옮기고 접을 뿐). 1차 배치 규칙(탭 진입 y=0, 지도 탭
   활성 정합, 1/0 페이저 없음, 기사 × 겹침 없음)은 건드리지 않는다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v374) return;
  window.__sg5v374 = 1;

  var D = document, W = window;
  function $(id) { return D.getElementById(id); }
  function all(sel, root) { return Array.prototype.slice.call((root || D).querySelectorAll(sel)); }
  function safe(label, fn) { try { return fn(); } catch (e) { try { console.warn('[v374]', label, e); } catch (e2) {} } }
  function txt(el) { return el ? (el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  var RM = false;
  try { RM = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  /* ══════════════════════════════════════════════════════════════════════════
     ⑤ 계산기 4탭 — 선택한 계산기 한 장만
     ══════════════════════════════════════════════════════════════════════════ */
  var GROUPS = ['pay', 'tax', 'loan', 'misc'];
  var K_PICK = 'sg5_calc_one_v374';
  var PREF = { pay: 'calc' };            /* 탭을 처음 열었을 때 보여 줄 계산기 */
  var pickState = {};                    /* group → 선택한 계산기 key */
  var buildQueue = 0;

  try {
    var saved = JSON.parse(sessionStorage.getItem(K_PICK) || '{}');
    if (saved && typeof saved === 'object') pickState = saved;
  } catch (e) { pickState = {}; }

  function savePicks() {
    try { sessionStorage.setItem(K_PICK, JSON.stringify(pickState)); } catch (e) {}
  }

  /* 계산기 한 장 = 팬의 직계 section, 또는 section 을 품은 묶음 div(.v329-merge) */
  function itemsOf(pane) {
    if (!pane) return [];
    return all(':scope > section, :scope > div', pane).filter(function (el) {
      if (!el || el.nodeType !== 1) return false;
      if (el.id === 'sg5MyCond') return false;
      if (el.classList.contains('sg5c2-pick')) return false;
      if (el.classList.contains('sg5calc-tabs')) return false;
      if (el.classList.contains('sg5calc-pane')) return false;
      if (el.classList.contains('sg5calc-link')) return false;
      if (el.tagName === 'SECTION') return true;
      return !!el.querySelector('section[id]');
    });
  }

  function keyOf(el, i) { return el.id || ('i' + i); }

  function labelOf(el) {
    var k = el.querySelector('.section-kicker');
    var t = '';
    if (k) {
      var inner = k.querySelector('span, b, em');
      t = txt(inner || k);
    }
    if (!t) {
      var h = el.querySelector('h2');
      t = txt(h).split(/[.?!。]/)[0];
    }
    /* 배지·기준일 문구는 칩에서 뺀다 */
    t = t.replace(/\d+일 전 확인/g, '')
         .replace(/\d{4}\.\s?\d{1,2}\.\s?\d{1,2}\.?\s*(기준)?/g, '')
         .replace(/^[·•\-\s]+/, '')
         .replace(/\s+/g, ' ')
         .trim();
    if (t.length > 15) t = t.slice(0, 15).replace(/\s+\S*$/, '') + '…';
    return t || '계산기';
  }

  function paneOf(g) { return $('sg5calc-' + g); }

  /* 칩 줄이 화면에 보이는 순간에만 넘칠 수 있다(탭을 열기 전에는 폭이 0).
     페인드는 v330 이 그리는 `.sg5-fadex` 자체를 그대로 쓰고, 여기서는
     "아직 칠해지지 않았으면 칠해 달라"는 상태만 맞춰 둔다. */
  function paintPick() {
    all('.sg5c2-pick').forEach(function (bar) {
      var max = bar.scrollWidth - bar.clientWidth;
      if (max <= 4) {
        bar.classList.remove('sg5-fadex', 'sg5-fx-mid', 'sg5-fx-end');
        return;
      }
      bar.classList.add('sg5-fadex');
      bar.classList.toggle('sg5-fx-end', bar.scrollLeft >= max - 2);
      bar.classList.remove('sg5-fx-none');
    });
  }

  function buildPick(g, keep) {
    var pane = paneOf(g);
    if (!pane) return;
    var list = itemsOf(pane);
    if (!list.length) return;

    var keys = list.map(keyOf);
    var cur = keep || pickState[g];
    if (!cur || keys.indexOf(cur) < 0) {
      cur = keys.indexOf(PREF[g]) >= 0 ? PREF[g] : keys[0];
    }
    pickState[g] = cur;

    var bar = pane.querySelector('.sg5c2-pick');
    if (list.length > 1) {
      if (!bar) {
        bar = D.createElement('div');
        bar.className = 'sg5c2-pick';
        bar.setAttribute('role', 'tablist');
        bar.setAttribute('aria-label', '계산기 고르기');
        pane.insertBefore(bar, pane.firstChild);
      } else if (bar.parentNode.firstChild !== bar) {
        pane.insertBefore(bar, pane.firstChild);
      }
      /* v245 가 가로 레일을 카드 캐러셀로 보고 '1 / 20' 식의 페이지 페더를 또 붙이면
         같은 일을 하는 칩 위에 페더가 하나 더 생긴다 — 이미 장식을 받은 것으로 표시해 건너뛰게 한다. */
      bar.__a120rail = 1;
      /* 칩 구성이 바뀐 경우에만 다시 그린다 */
      var sig = keys.join('|');
      if (bar.getAttribute('data-sig') !== sig) {
        bar.innerHTML = '';
        list.forEach(function (el, i) {
          var b = D.createElement('button');
          b.type = 'button';
          b.setAttribute('role', 'tab');
          b.setAttribute('data-k', keys[i]);
          b.textContent = labelOf(el);
          b.addEventListener('click', function (e) {
            e.preventDefault();
            select(g, keys[i], { scroll: true, byUser: true });
          });
          bar.appendChild(b);
        });
        bar.setAttribute('data-sig', sig);
      }
    } else if (bar) {
      bar.parentNode.removeChild(bar);
      bar = null;
    }

    select(g, cur, { scroll: false });
    paintPick();

    /* 같은 팬 안의 '사업 지연 비용' 링크는 계산기가 아니라 바로가기라 늘 보이게 */
    var link = pane.querySelector('.sg5calc-link');
    if (link) link.hidden = false;
  }

  function select(g, key, opts) {
    opts = opts || {};
    var pane = paneOf(g);
    if (!pane) return;
    var list = itemsOf(pane);
    var keys = list.map(keyOf);
    var at = keys.indexOf(key);
    if (at < 0) at = 0;
    key = keys[at];
    pickState[g] = key;

    list.forEach(function (el, i) {
      var on = i === at;
      el.classList.toggle('sg5c2-off', !on);
      if (on) el.removeAttribute('hidden'); else el.setAttribute('hidden', '');
    });

    var bar = pane.querySelector('.sg5c2-pick');
    if (bar) {
      all('button', bar).forEach(function (b) {
        var on = b.getAttribute('data-k') === key;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        if (on && bar.scrollWidth > bar.clientWidth + 4) {
          var bx = b.offsetLeft, bw = b.offsetWidth;
          if (bx < bar.scrollLeft + 8 || bx + bw > bar.scrollLeft + bar.clientWidth - 8) {
            /* 왼쪽 페이드(sg5-fx-mid)가 고른 칩을 가리지 않도록 가운데로 데려온다 */
            var want = Math.max(0, bx - Math.max(20, (bar.clientWidth - bw) / 2));
            try { bar.scrollTo({ left: want, behavior: RM ? 'auto' : 'smooth' }); } catch (e) { bar.scrollLeft = want; }
          }
        }
      });
    }

    savePicks();

    if (opts.scroll) {
      var target = ($('sg5MyCond') || bar || pane);
      var hd = $('rvHeader');
      var hh = hd ? hd.getBoundingClientRect().height : 66;
      var r = target.getBoundingClientRect();
      var y = Math.max(0, (W.pageYOffset || 0) + r.top - (hh + 54));
      try { W.scrollTo({ top: y, left: 0, behavior: 'instant' }); }
      catch (e) { try { W.scrollTo(0, y); } catch (e2) {} }
      if (opts.byUser) {
        try { if (navigator.vibrate) navigator.vibrate(5); } catch (e3) {}
      }
    }
    if (opts.byUser) {
      try { D.dispatchEvent(new CustomEvent('sg5:calcpick', { detail: { group: g, id: key } })); } catch (e4) {}
      /* 숨겨 둔 동안 폭 0으로 그려 둔 그래프가 있을 수 있다 — 한 박자 뒤 다시 재게 한다 */
      clearTimeout(select.__rz);
      select.__rz = setTimeout(function () {
        try { W.dispatchEvent(new Event('resize')); } catch (e5) {}
      }, 120);
    }
  }

  function buildAll(keep) {
    GROUPS.forEach(function (g) { safe('pick-' + g, function () { buildPick(g, keep && keep[g]); }); });
  }

  /* 섹션이 늦게 붙거나(v360 placeAll) 그룹이 바뀌면 칩을 다시 맞춘다 */
  function watchPanes() {
    if (!W.MutationObserver) return;
    GROUPS.forEach(function (g) {
      var pane = paneOf(g);
      if (!pane || pane.__v374mo) return;
      pane.__v374mo = 1;
      try {
        new MutationObserver(function () {
          if (pane.dataset.v374Self) return;
          clearTimeout(buildQueue);
          buildQueue = setTimeout(function () {
            safe('rebuild', function () {
              pane.dataset.v374Self = '1';
              buildPick(g, pickState[g]);
              delete pane.dataset.v374Self;
            });
          }, 220);
        }).observe(pane, { childList: true });
      } catch (e) {}
    });
  }

  /* 메뉴·검색·해시로 숨은 계산기를 찾아갔을 때: 그 탭·그 계산기를 연다 */
  function reveal(id) {
    if (!id) return false;
    var el = $(id);
    if (!el || !el.closest) return false;
    var pane = el.closest('.sg5calc-pane');
    if (!pane || !pane.id) return false;
    var g = pane.id.replace('sg5calc-', '');
    if (GROUPS.indexOf(g) < 0) return false;
    var list = itemsOf(pane);
    /* 숨은 계산기의 '안쪽' 섹션을 가리켰다면 그 묶음이 열려야 한다 */
    var host = el;
    while (host && host.parentNode !== pane) host = host.parentNode;
    var key = keyOf(host || el, list.indexOf(host));
    if (typeof W.sg5CalcShow === 'function') safe('calcshow', function () { W.sg5CalcShow(g); });
    select(g, key, { scroll: false });
    return true;
  }
  W.sg5CalcReveal = reveal;

  function initCalc() {
    if (!$('biz-calc')) return false;
    /* v422 · 계산기 21장 조립(buildAll)은 화면에 보이지 않는 '사업 › 내 돈 계산' 안쪽이라
       첫 화면이 그려진 뒤 유휴 시간에 한다(첫 로드 롱태스크 감소). 핸들러(sg5JumpTo·해시·클릭)는
       지금 그대로 붙이고, 아래 900ms·2.2s·4.2s·7s 재실행 패스와 탭 진입(afterTab)이 이어서 마무리한다. */
    var build = function () { safe('calcBuild', function () { buildAll(); watchPanes(); }); };
    if (W.requestIdleCallback) { try { W.requestIdleCallback(build, { timeout: 1200 }); } catch (e) { setTimeout(build, 400); } }
    else setTimeout(build, 400);
    /* sg5JumpTo 는 메뉴·검색·자주 쓰는 메뉴가 모두 지나가는 길목 */
    if (typeof W.sg5JumpTo === 'function' && !W.sg5JumpTo.__v374) {
      var orig = W.sg5JumpTo;
      var wrapped = function (id, opts) {
        safe('reveal', function () { reveal(id); });
        return orig.apply(this, arguments);
      };
      wrapped.__v374 = 1;
      W.sg5JumpTo = wrapped;
      W.rvJumpTo = wrapped;
    }
    D.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href^="#"], [data-go]') : null;
      if (!a) return;
      var id = (a.getAttribute('href') || '').replace(/^#/, '') || a.getAttribute('data-go');
      if (!id) return;
      setTimeout(function () { safe('revealClick', function () { reveal(id); }); }, 30);
      setTimeout(function () { safe('revealClick2', function () { reveal(id); }); }, 320);
    }, true);
    W.addEventListener('hashchange', function () {
      safe('revealHash', function () { reveal((location.hash || '').replace(/^#/, '')); });
    });
    safe('revealHash0', function () { reveal((location.hash || '').replace(/^#/, '')); });
    return true;
  }

  /* ══════════════════════════════════════════════════════════════════════════
     ⑥ 중복 정리 — 홈 도보 카드의 3중 요약
     ══════════════════════════════════════════════════════════════════════════ */
  function dedupe() {
    /* 도보 카드: ①요약 타일 4장 ②탭 ③역별 목록 5줄 ④고도 그래프가 같은 역을 세 번 말한다.
       목록·그래프가 같은 값을 이미 갖고 있으므로 요약 타일만 걷는다. */
    var sum = D.querySelector('#walkCommute .wk-sum');
    if (sum && !sum.__v374) {
      sum.__v374 = 1;
      sum.parentNode.removeChild(sum);
    }
  }

  /* ══════════════════════════════════════════════════════════════════════════
     ⑥ 장문 각주 → `출처·산정 기준 ▾` 접힘 하나로
     ══════════════════════════════════════════════════════════════════════════ */
  /* 회색 장문 각주로 쓰이는 클래스만 골라 접는다(본문·안내·힌트는 그대로 둔다) */
  var FOOT = [
    '.sg5c-foot', '.v2-note', '.a246-note', '.wk-src', '.wk-note', '.sc-foot',
    '.rg-src', '.v223-src', '.a120-src', '.sg5x-note', '.sat-src', '.v4-b-note',
    '.sg5to-base', '.rg-apt-f', '.v260-note', '.v367c-sub', '.sg5lm-note',
    '.sg5-mw-note', '.v242-cap', '.sg5to-src', '.ica-hint', '.sg5lm-src',
    /* v374 — 화면에서 실제로 회색 장문 각주로 쓰이는 클래스(데이터로 확인).
       타임라인 항목 설명(.v223-it-s·.rg-tl-s)과 수치 줄 설명(.sg5sc-n)은
       내용 자체라서 접지 않는다. */
    '.ig2-note', '.ig3-src', '.v237-live-note', '.v250-rem-note',
    '.v242-hint', '.v242-fixed', '.v256w-check', '.sg5-mw-src', '.a248-note',
    '.v2-delay-sub'
  ].join(', ');
  var K_FOOT = 'sg5_foot_v374';

  function footLabel(text) {
    if (/출처|근거|산식|산정|자료|통계|공시|표본|기준일/.test(text)) return '출처·산정 기준';
    return '자세히 보기';
  }

  function foldFootnotes() {
    all('section').forEach(function (sec) {
      /* 접힘을 만든 뒤 다른 모듈이 섹션을 다시 그렸으면 한 번 더 접는다 */
      if (sec.__v374foot) {
        if (sec.querySelector('details.sg5src')) return;
        sec.__v374foot = 0;
      }
      var nodes = all(FOOT, sec).filter(function (el) {
        if (el.closest('details.sg5src')) return false;
        if (el.closest('.sg5src-b')) return false;
        if (el.querySelector('details, input, button, select, textarea')) return false;
        if (el.hasAttribute('data-keep')) return false;
        if (el.getClientRects().length === 0 && el.offsetHeight === 0) return false;
        return txt(el).length >= 24;
      });
      if (!nodes.length) return;
      sec.__v374foot = 1;

      /* 같은 부모 안에서 이어지는 각주끼리 한 묶음으로 */
      var groups = [];
      nodes.forEach(function (el) {
        var last = groups[groups.length - 1];
        if (last && last.parent === el.parentNode) last.items.push(el);
        else groups.push({ parent: el.parentNode, items: [el] });
      });

      groups.forEach(function (grp) {
        if (!grp.items.length || !grp.parent) return;
        var first = grp.items[0];
        if (first.tagName === 'P' || first.tagName === 'DIV' || first.tagName === 'SPAN') {
          var det = D.createElement('details');
          det.className = 'sg5src';
          var label = footLabel(grp.items.map(txt).join(' '));
          det.innerHTML = '<summary><span>' + label + '</span><i aria-hidden="true">▾</i></summary><div class="sg5src-b"></div>';
          var body = det.querySelector('.sg5src-b');
          grp.parent.insertBefore(det, first);
          grp.items.forEach(function (el) { body.appendChild(el); });
          /* 펼친 상태는 기억한다(한 번 펼친 카드는 그대로) */
          try {
            var open = JSON.parse(localStorage.getItem(K_FOOT) || '[]');
            if (open.indexOf(sec.id) > -1) det.open = true;
          } catch (e) {}
          det.addEventListener('toggle', function () {
            try {
              var id = sec.id || '';
              var open = JSON.parse(localStorage.getItem(K_FOOT) || '[]');
              var i = open.indexOf(id);
              if (det.open && i < 0) open.push(id);
              if (!det.open && i > -1) open.splice(i, 1);
              localStorage.setItem(K_FOOT, JSON.stringify(open.slice(-60)));
            } catch (e) {}
          });
        }
      });
    });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     ⑦ 검색 패널 뒤 딤
     ══════════════════════════════════════════════════════════════════════════ */
  function initSearchDim() {
    var form = $('phSearchForm');
    if (!form || $('sg5SearchDim')) return;
    var dim = D.createElement('div');
    dim.id = 'sg5SearchDim';
    dim.setAttribute('aria-hidden', 'true');
    /* v3741 — 딤은 검색 폼과 '같은 스태킹 컨텍스트'에 둔다.
       body 직계에 두면 #rvApp{z-index:1} 안의 검색창(61)·헤더(80)보다 위로 올라와
       검색창·결과 카드를 덮고 터치를 가로챘다. 폼의 부모에 넣고 z-index 60(폼 61)으로 둔다. */
    (form.parentNode || D.body).appendChild(dim);
    function sync() {
      var vis = false;
      try {
        vis = form.offsetHeight > 0 && getComputedStyle(form).visibility !== 'hidden';
      } catch (e) {}
      dim.classList.toggle('is-on', !!vis);
    }
    if (W.MutationObserver) {
      try { new MutationObserver(sync).observe(form, { attributes: true, attributeFilter: ['style', 'class', 'hidden'] }); } catch (e) {}
      var sug = $('phSug');
      if (sug) { try { new MutationObserver(sync).observe(sug, { attributes: true, attributeFilter: ['style', 'class'] }); } catch (e) {} }
    }
    dim.addEventListener('click', function () {
      var x = $('sg5BackToRankBtn');
      if (x && x.offsetHeight > 0) { x.click(); return; }
      var inp = $('phSearch');
      if (inp) inp.blur();
    });
    sync();
  }

  /* ══════════════════════════════════════════════════════════════════════════
     부팅
     ══════════════════════════════════════════════════════════════════════════ */
  function boot() {
    safe('calc', initCalc);
    safe('dedupe', dedupe);
    safe('dim', initSearchDim);
    watchTabs();
    /* v422 · 장문 각주 전수 접기(foldFootnotes)는 문서 전체를 훑는 무거운 작업이라
       첫 화면이 그려진 뒤 유휴 시간으로 미룬다. 아래 900ms·2.2s·4.2s·7s 재실행
       패스가 같은 일을 그대로 이어서 하므로 결과는 같고, 첫 로드 롱태스크만 줄어든다. */
    var fold = function () { safe('fold', foldFootnotes); };
    if (W.requestIdleCallback) { try { W.requestIdleCallback(fold, { timeout: 1200 }); return; } catch (e) {} }
    setTimeout(fold, 600);
  }

  /* 탭·서브탭을 옮기면 그제야 보이는 섹션의 각주·칩 줄을 마저 정리한다.
     (처음 부팅 때 숨어 있던 섹션은 높이가 0이라 접을 수 없다) */
  var tabTimer = 0, lastTab = 0;
  function afterTab() {
    var now = Date.now();
    if (now - lastTab < 900) return;
    lastTab = now;
    clearTimeout(tabTimer);
    tabTimer = setTimeout(function () {
      safe('tab-fold', foldFootnotes);
      safe('tab-calc', buildAll);
      safe('tab-pick', paintPick);
      setTimeout(function () { safe('tab-pick2', paintPick); }, 700);
    }, 620);
  }
  function watchTabs() {
    D.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('.rv-tab, .rv-subtab, [data-sg5talk], .sg5-talkseg button, .v256-tab, .sg5calc-tabs button') : null;
      if (t) afterTab();
    }, true);
    W.addEventListener('hashchange', afterTab);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);
  [900, 2200, 4200, 7000].forEach(function (ms) {
    setTimeout(function () {
      safe('late-calc', function () { buildAll(); watchPanes(); paintPick(); });
      safe('late', function () { dedupe(); foldFootnotes(); });
    }, ms);
  });
})();
