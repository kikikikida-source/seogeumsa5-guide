/* ══════════════════════════════════════════════════════════════════════════
   v384 · 내 돈 계산 — 3겹 내비 → 2단(4탭 + 계산기 한 줄) (IA·내비게이션)
   ─ 문제(3차 감사 실측): `내 돈 계산` 안에 ① 4탭(52px) ② 계산기 고르기 칩
     레일 **21개 · 폭 2,489px(보이는 15%)** ③ 계산기 안 2분할(44px)이
     세 줄로 쌓였고, 세 번째 칩 이름이 `내 돈 계산 · 민…` 으로 잘렸다.
   ─ 이번: 칩 레일이 화면보다 길면(=고를 것이 5개를 넘으면) **한 줄짜리
     '지금 계산기' 줄 + 접히는 이름판(2열 그리드)** 로 바꾼다.
       · 기본: `계산기 [지금 고른 계산기] 바꾸기 ▾` 한 줄(48px)
       · `바꾸기` → 이름 전체가 보이는 2열 목록(가로 스와이프 없음)
     → 화면에 늘 보이는 내비는 4탭 + 한 줄. 잘림·2,489px 레일 없음.
   ─ v374 가 만든 칩 버튼이 그대로 '진짜 스위치'다 — 이 모듈은 그 버튼을
     눌러 주기만 한다(계산기 선택·저장·해시 이동 로직은 손대지 않는다).
     칩 이름은 중복 머리말(`내 돈 계산 · `)만 떼어 짧게 보여 준다.
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v384calc) return;
  window.__sg5v384calc = 1;

  var D = document, W = window;
  if (!D.getElementById('biz-calc')) return;
  var RM = false;
  try { RM = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  var CSS = [
    '#biz-calc .sg5c2-pick[data-sg5c3]{display:none !important;}',

    '#biz-calc .sg5c3{display:block;margin:0 0 12px;}',
    /* 지금 고른 계산기 — 한 줄 */
    '#biz-calc .sg5c3-cur{display:flex;align-items:center;gap:8px;width:100%;min-height:48px;box-sizing:border-box;',
    '  padding:0 12px;border:1px solid var(--sky-line,rgba(17,24,39,.09));border-radius:14px;',
    '  background:var(--sky-card,#fff);color:var(--sky-ink,#0f172a);font-family:inherit;text-align:left;',
    '  cursor:pointer;-webkit-tap-highlight-color:transparent;box-shadow:0 1px 2px rgba(17,24,39,.04);}',
    '#biz-calc .sg5c3-cur:active{transform:scale(.995);}',
    '#biz-calc .sg5c3-l{flex:0 0 auto;font-size:10.5px;font-weight:800;letter-spacing:-.01em;color:var(--sky-ink-3,#6b7a8d);}',
    '#biz-calc .sg5c3-n{flex:1 1 auto;min-width:0;font-size:13.5px;font-weight:900;letter-spacing:-.03em;',
    '  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '#biz-calc .sg5c3-b{flex:0 0 auto;display:inline-flex;align-items:center;gap:3px;height:30px;padding:0 10px;',
    '  border-radius:999px;background:rgba(49,130,246,.08);color:#3182f6;font-size:11.5px;font-weight:800;',
    '  letter-spacing:-.02em;line-height:1;}',
    '#biz-calc .sg5c3-b i{font-style:normal;font-size:9px;line-height:1;margin-top:1px;transition:transform .18s ease;}',
    '#biz-calc .sg5c3.is-open .sg5c3-b i{transform:rotate(180deg);}',

    /* 이름판 — 2열, 가로 스크롤 없음, 필요하면 세로 스크롤 */
    '#biz-calc .sg5c3-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;',
    '  margin:8px 0 0;padding:8px;border:1px solid var(--sky-line,rgba(17,24,39,.09));border-radius:14px;',
    '  background:var(--sky-card-3,#f2f4f6);max-height:44vh;overflow:auto;-webkit-overflow-scrolling:touch;}',
    '#biz-calc .sg5c3-list[hidden]{display:none !important;}',
    '#biz-calc .sg5c3-list button{display:flex;align-items:center;min-height:44px;box-sizing:border-box;',
    '  padding:7px 10px;border:1px solid var(--sky-line,rgba(17,24,39,.09));border-radius:11px;',
    '  background:var(--sky-card,#fff);color:var(--sky-ink-2,#33415c);font-family:inherit;font-size:12px;',
    '  font-weight:800;letter-spacing:-.02em;line-height:1.25;text-align:left;cursor:pointer;',
    '  -webkit-tap-highlight-color:transparent;overflow-wrap:anywhere;}',
    '#biz-calc .sg5c3-list button.is-on{background:#191F28;border-color:#191F28;color:#fff;}',
    '#biz-calc .sg5c3-list button:active{transform:scale(.98);}',
    ':root[data-theme="dark"] #biz-calc .sg5c3-cur{background:#161b22;border-color:rgba(255,255,255,.09);color:#e8eef6;box-shadow:none;}',
    ':root[data-theme="dark"] #biz-calc .sg5c3-l{color:#93a9c2;}',
    ':root[data-theme="dark"] #biz-calc .sg5c3-b{background:rgba(90,160,255,.14);color:#7fb4ff;}',
    ':root[data-theme="dark"] #biz-calc .sg5c3-list{background:#10151c;border-color:rgba(255,255,255,.09);}',
    ':root[data-theme="dark"] #biz-calc .sg5c3-list button{background:#1B2027;border-color:#2A323B;color:#C7D0DA;}',
    ':root[data-theme="dark"] #biz-calc .sg5c3-list button.is-on{background:#E9EDF2;border-color:#E9EDF2;color:#12161C;}',
    '@media (prefers-reduced-motion: reduce){#biz-calc .sg5c3-b i{transition:none;}}'
  ].join('\n');

  var st = D.getElementById('sg5V384CalcCss');
  if (!st) { st = D.createElement('style'); st.id = 'sg5V384CalcCss'; (D.head || D.documentElement).appendChild(st); }
  st.textContent = CSS;

  function short(t) {
    return String(t || '')
      .replace(/^내\s*돈\s*계산\s*[·:]\s*/, '')
      .replace(/^계산기\s*[·:]\s*/, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* v528 · 감사 v526 ④ — 2열 목록에서 잘리거나(… ) 모호하던 이름을 한눈에 읽히게.
     기존 계산기 이동 기능(data-k·칩 클릭)은 그대로 두고 이름표만 바꾼다. */
  var LABEL = {
    sg5Tornado: '분담금 민감도',
    infoGraphic: '분담금 그림 차트',
    sg5V230Info: '사업 구조 그림',
    sg5V234Info: '조합 수지',
    v252Jeonse: '전세 끼고 사면',
    wishSim: '희망평형 1·2·3순위',
    sg5TempHome: '이주 살 곳 비교',
    sg5IncomeMatrix: '내 소득 기준',
    sg5TenantComp: '세입자 몫'
  };
  function labelFor(key, chip) {
    if (key && LABEL[key]) return LABEL[key];
    return short(chip ? chip.textContent : '');
  }

  function chipsOf(bar) { return [].slice.call(bar.querySelectorAll('button')); }

  /* v528 · 칩 줄과 지금 탭의 실제 계산기 목록을 맞춘다.
     섹션이 늦게 다른 탭으로 옮겨진 뒤에도 옛 칩이 남아 있으면(예: 임대차 탭의 ‘세입자’
     — 분담금 탭으로 옮겨간 #sg5TenantComp) 같은 항목이 두 목록에 중복되거나 눌러도
     아무 일이 없는다. 실제 항목이 아닌 칩·같은 data-k 중복 칩을 칩 줄에서 걷어낸다. */
  function itemsOf(pane) {
    return [].slice.call(pane.children).filter(function (el) {
      if (!el || el.nodeType !== 1) return false;
      if (el.id === 'sg5MyCond') return false;
      if (el.classList.contains('sg5c2-pick')) return false;
      if (el.classList.contains('sg5c3')) return false;
      if (el.classList.contains('sg5calc-tabs')) return false;
      if (el.classList.contains('sg5calc-pane')) return false;
      if (el.classList.contains('sg5calc-link')) return false;
      if (el.tagName === 'SECTION') return true;
      return !!el.querySelector('section[id]');
    });
  }
  function pruneBar(pane, bar) {
    var list = itemsOf(pane);
    var valid = {};
    list.forEach(function (el, i) { valid[el.id || ('i' + i)] = 1; });
    var seen = {}, removed = 0;
    chipsOf(bar).forEach(function (b) {
      var k = b.getAttribute('data-k') || '';
      if (!valid[k] || seen[k]) { b.parentNode.removeChild(b); removed++; return; }
      seen[k] = 1;
    });
    return removed;
  }

  /* 칩 목록이 화면 폭을 넘는가 — 넘을 때만 이름판으로 바꾼다 */
  function overflows(bar) {
    var n = chipsOf(bar).length;
    if (n > 5) return true;
    if (bar.getClientRects().length && bar.clientWidth) return bar.scrollWidth - bar.clientWidth > 6;
    return false;
  }

  function sync(pane, box) {
    var bar = pane.querySelector(':scope > .sg5c2-pick');
    if (!bar || !box) return;
    var chips = chipsOf(bar);
    var on = chips.filter(function (b) { return b.classList.contains('is-on'); })[0] || chips[0];
    var name = on ? labelFor(on.getAttribute('data-k'), on) : '계산기';

    var nEl = box.querySelector('.sg5c3-n');
    if (nEl && nEl.textContent !== name) nEl.textContent = name;

    var list = box.querySelector('.sg5c3-list');
    if (!list) return;
    /* 칩 구성이 바뀌었으면 목록을 다시 그린다 — v528: 이름표(map)·data-k 중복 제외 */
    var seen = {}, uniq = [];
    chips.forEach(function (b) {
      var k = b.getAttribute('data-k') || '';
      if (seen[k]) return;   /* 같은 계산기가 두 번 들어오면 한 번만 */
      seen[k] = 1; uniq.push(b);
    });
    var sig = uniq.map(function (b) { return (b.getAttribute('data-k') || '') + '=' + labelFor(b.getAttribute('data-k'), b); }).join('|');
    if (list.getAttribute('data-sig') !== sig) {
      list.innerHTML = '';
      uniq.forEach(function (b) {
        var nb = D.createElement('button');
        nb.type = 'button';
        nb.setAttribute('data-k', b.getAttribute('data-k') || '');
        nb.textContent = labelFor(b.getAttribute('data-k'), b);
        nb.title = nb.textContent;
        nb.addEventListener('click', function (e) {
          e.preventDefault();
          b.click();                       /* v374 의 진짜 스위치 */
          box.classList.remove('is-open');
          list.hidden = true;
          box.querySelector('.sg5c3-cur').setAttribute('aria-expanded', 'false');
          sync(pane, box);
        });
        list.appendChild(nb);
      });
      list.setAttribute('data-sig', sig);
    }
    /* 지금 고른 것 표시 */
    [].slice.call(list.children).forEach(function (nb, i) {
      var isOn = uniq[i] && uniq[i] === on;
      nb.classList.toggle('is-on', !!isOn);
      nb.setAttribute('aria-pressed', isOn ? 'true' : 'false');
    });
  }

  /* v528 · 목록을 열 때 지금 고른 계산기가 보이도록 스크롤 위치를 맞춘다 */
  function revealCurrent(box) {
    var list = box.querySelector('.sg5c3-list');
    if (!list || list.hidden) return;
    var on = list.querySelector('.is-on');
    if (!on) return;
    try {
      var lt = list.scrollTop, lh = list.clientHeight;
      var ot = on.offsetTop, oh = on.offsetHeight;
      if (ot < lt + 4 || ot + oh > lt + lh - 4) {
        list.scrollTop = Math.max(0, ot - Math.round((lh - oh) / 2));
      }
    } catch (e) {}
  }

  function ensure(pane) {
    var bar = pane.querySelector(':scope > .sg5c2-pick');
    var box = pane.querySelector(':scope > .sg5c3');
    if (bar && pruneBar(pane, bar)) {
      /* 걷어낸 칩이 있으면 목록을 새 칩으로 다시 그린다 */
      if (box) sync(pane, box);
    }
    if (!bar || !overflows(bar)) {
      if (box) box.parentNode.removeChild(box);
      if (bar) { bar.removeAttribute('data-sg5c3'); bar.style.display = ''; }
      return;
    }
    bar.setAttribute('data-sg5c3', '1');
    if (!box) {
      box = D.createElement('div');
      box.className = 'sg5c3';
      box.innerHTML = '<button type="button" class="sg5c3-cur" aria-expanded="false">'
        + '<span class="sg5c3-l">계산기</span><span class="sg5c3-n"></span>'
        + '<span class="sg5c3-b">바꾸기<i aria-hidden="true">▾</i></span></button>'
        + '<div class="sg5c3-list" role="group" aria-label="계산기 고르기" hidden></div>';
      var cur = box.querySelector('.sg5c3-cur');
      var list = box.querySelector('.sg5c3-list');
      cur.addEventListener('click', function () {
        var open = list.hidden;
        list.hidden = !open;
        box.classList.toggle('is-open', open);
        cur.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) {
          try { if (navigator.vibrate) navigator.vibrate(4); } catch (e) {}
          sync(pane, box);
          revealCurrent(box);
        }
      });
      pane.insertBefore(box, bar);
      /* 칩 구성·선택이 바뀌면 따라간다 */
      if (W.MutationObserver && !box.__mo) {
        box.__mo = 1;
        try {
          var t = 0;
          new MutationObserver(function () {
            clearTimeout(t);
            t = setTimeout(function () { ensure(pane); sync(pane, pane.querySelector(':scope > .sg5c3')); }, 80);
          }).observe(bar, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
        } catch (e) {}
      }
    }
    sync(pane, box);
  }

  function pass() {
    var pane = D.getElementById('biz-calc');
    if (!pane) return;
    [].slice.call(pane.querySelectorAll(':scope > .sg5calc-pane')).forEach(function (p) {
      try { ensure(p); } catch (e) {}
    });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', pass);
  else pass();
  [500, 1200, 2400, 4200, 7000].forEach(function (ms) { setTimeout(pass, ms); });
  /* 4탭·칩 줄은 다른 모듈이 늦게 만든다 — 첫 15초는 촘촘히 보고, 그 뒤로는 탭 클릭 때만 */
  var ticks = 0;
  var iv = setInterval(function () { pass(); if (++ticks > 40) clearInterval(iv); }, 400);
  /* 탭·서브탭을 옮겨 계산기 화면이 보일 때 폭 계산이 가능해진다 */
  D.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('.rv-tab, .rv-subtab, .sg5calc-tabs button') : null;
    if (!t) return;
    setTimeout(pass, 700);
    setTimeout(pass, 1400);
  }, true);
  W.__sg5c3 = { pass: pass };
  if (RM) { /* 정적 표시 — 모션 없음 */ }
})();
