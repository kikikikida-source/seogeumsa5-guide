/* ═══════════════════════════════════════════════════════════════════════════
   v331 · 전체 카드 3중 중복 복제 제거 + 전수 정리  (#17135 · 2026-12-12)
   ───────────────────────────────────────────────────────────────────────────
   증상 (사용자 카톡 캡처 6장)
     사업·계산 › 내 돈 계산 카드마다 카드 상단 키커와 큰 숫자 블록이 3벌씩 쌓였다.
       · 내 분담금 워터폴      • 내 돈 · 분담금   ×3 / 4억 2,778만 원 ×3
       · 손익분기 분양가       • 내 돈 · 손익분기 ×3 / 1,930만 원 ×3
       · 사업수지 구성 — 100원 • 내 돈 · 사업수지 ×3 / 74% ×3
       · 조용했던 달은 언제    • 사업 · 활동 기록 ×3 / 21건 ×3
       · 3,802세대는 어떻게…   • 사업 · 위치      ×3 / 5위 ×3
       · 내 분담금 민감도      • 내 돈 · 민감도   ×3 / 1,700만 원 ×3

   원인 (라이브 실측 · 2026-12-12)
     ① v253 카드 규격(applySpec)은 카드에 `data-sg5c="1"` 을 붙여 '이미 입혔다' 를 기억했다.
     ② v330 저대비 회색 교정(comfort.js)은 자기가 색을 고친 요소에 **같은 이름**
        `data-sg5c="1"` 을 붙이고, 테마·글자 크기·탭 이동 때 resetPatch() 로
        `[data-sg5c="1"]` 의 속성을 전부 지웠다 — 카드의 가드까지 같이 지워졌다.
     ③ 가드가 사라진 카드에 v253 의 부팅 타이머(700·1500·2600·4200·7000ms)·옵저버가
        규격을 다시 얹어 키커·결론·큰 숫자가 2벌, 3벌로 쌓였다.
        (실측 재현: 카드로 점프 → resetPatch → applySpecAll 재실행 → sg5Budget100 ×2)

   고침
     ① 이름 분리 — v330 의 표시는 `data-sg5ct`, v253 의 카드 가드는 `data-sg5spec`.
     ② 멱등 — v253 applySpec 은 속성 가드 대신 '실제 DOM 에 한 벌만' 을 지킨다
        (있으면 문구만 갱신, 없으면 삽입, 2벌 이상이면 나머지 삭제).
     ③ 이 모듈 — 라이브 전체 DOM(5개 탭 + 모든 서브탭)을 돌며
        · 카드 규격 블록(키커·결론·큰 숫자·기준일)이 2벌 이상이면 1벌만 남기고,
        · 같은 카드·섹션 안에서 **바로 붙어 있는 똑같은 형제 블록**(배지·안내 줄·버튼)도
          1개만 남긴다.
        부팅·탭 이동·서브탭 이동·DOM 변화(디바운스)마다 다시 훑는다. 되돌릴 수 있게
        지운 개수만 세고, 데이터 표(tr·td·li)와 id 가진 블록은 건드리지 않는다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v331) return;
  window.__sg5v331 = 1;

  var V = 'v331.1';
  var D = document;
  var W = window;

  function qsa(sel, root) { return (root || D).querySelectorAll(sel); }

  /* ───────────────────────────────────────────────────────────────────────
     ① 카드 규격 블록은 카드마다 한 벌만
     ─────────────────────────────────────────────────────────────────────── */
  var SPEC = ['.sg5c-eb', '.sg5c-lead', '.sg5c-big', '.sg5c-foot', '.sg5c-date'];

  function keepSpec(card) {
    var n = 0;
    for (var s = 0; s < SPEC.length; s++) {
      var list = card.querySelectorAll(SPEC[s]);
      for (var i = list.length - 1; i >= 1; i--) {
        if (list[i].parentNode) { list[i].parentNode.removeChild(list[i]); n++; }
      }
    }
    return n;
  }

  /* ───────────────────────────────────────────────────────────────────────
     ② 바로 붙어 있는 똑같은 형제 블록은 1개만
        · 표의 행(tr·td·th·li)·선택지(option)는 데이터라 건드리지 않는다.
        · id 가 붙은 블록(값을 비추는 자리)은 건드리지 않는다.
        · 글자가 12자 이상이거나, 자식 요소가 있거나, 버튼일 때만 '중복 블록' 으로 본다.
     ─────────────────────────────────────────────────────────────────────── */
  /* v362 · 그림(SVG) 속 도형은 데이터다 — 같은 태그·같은 글자라도 지우면 안 된다.
     (2026-12-14 라이브 제보: 평형 벌집 100칸 중 93칸이 여기서 지워져 흰 카드가 됐다)
     svg 안쪽은 통째로 건드리지 않고, 도형 태그도 중복 후보에서 뺀다. */
  var SKIP_TAG = /^(LI|TR|TD|TH|OPTION|OPTGROUP|SCRIPT|STYLE|BR|HR|INPUT|SELECT|TEXTAREA|IFRAME|CANVAS|VIDEO|SOURCE|svg|use|path|polygon|polyline|rect|circle|ellipse|line|g|text|tspan|defs|clippath|image|lineargradient|radialgradient|stop|marker|pattern|mask|filter|title|desc)$/i;

  function textOf(el) { return (el.textContent || '').replace(/\s+/g, ' ').trim(); }

  function sameBlock(a, b) {
    if (!a || !b) return false;
    if (a.tagName !== b.tagName) return false;
    if (SKIP_TAG.test(a.tagName)) return false;
    /* svg 안쪽(도형·라벨·축)은 그림이라 중복 판정에서 뺀다 */
    if (a.namespaceURI === 'http://www.w3.org/2000/svg') return false;
    if (a.closest && a.closest('svg')) return false;
    if ((a.className || '').toString() !== (b.className || '').toString()) return false;
    if (a.hasAttribute('id') || b.hasAttribute('id')) return false;
    if (a.closest('table, select, dl')) return false;
    /* 데이터 격자·칩 줄의 칸(불가/가능·구역명)은 똑같이 생겨도 데이터 — 건드리지 않는다 */
    var pc = a.parentElement ? (a.parentElement.className || '').toString() : '';
    if (/(row|grid|cell|matrix|chips|tabs|legend|labels|strip|list|cols)/i.test(pc)) return false;
    var ta = textOf(a);
    if (!ta || ta !== textOf(b)) return false;
    /* 버튼은 '더보기' 계열만 중복으로 본다 */
    if (a.tagName === 'BUTTON' && !/(more|fold|desc|toggle|expand|unfold)/i.test((a.className || '').toString())) return false;
    if (a.children.length === 0 && ta.length < 12 && a.tagName !== 'BUTTON') return false;
    /* 숨은 채로 남은 그림자·측정용 노드는 대상 아님 */
    if (a.getAttribute('aria-hidden') === 'true' && b.getAttribute('aria-hidden') === 'true') return false;
    return true;
  }

  function sweepSiblings(root, depth) {
    var n = 0;
    var nodes = root.children;
    var prev = null;
    var list = [];
    for (var i = 0; i < nodes.length; i++) list.push(nodes[i]);
    for (var k = 0; k < list.length; k++) {
      var el = list[k];
      if (!el.parentNode) continue;
      if (prev && prev.parentNode === el.parentNode && sameBlock(prev, el)) {
        el.parentNode.removeChild(el);
        n++;
        continue;
      }
      prev = el;
      if (depth > 0) n += sweepSiblings(el, depth - 1);
    }
    return n;
  }

  /* 훑는 범위 — 카드·섹션 단위(화면에 그려지는 덩어리)만. 데이터 표 안쪽은 위에서 제외. */
  var HOSTS = '.section, .ig-card, .v234-card, .v230-card, .v256-card, .rv-subpane, .rv-free, .ap-rail, .v2-fact-list';

  function sweep() {
    /* v332 — 전환 창 안에서는 전체 DOM 훑기를 미룬다 */
    if (window.__sg5v332Hold && window.__sg5v332Hold(sweep, this, arguments)) return 0;
    var dupSpec = 0, dupSib = 0;
    var cards = qsa('.sg5c-card');
    for (var i = 0; i < cards.length; i++) dupSpec += keepSpec(cards[i]);
    var hosts = qsa(HOSTS);
    for (var j = 0; j < hosts.length; j++) dupSib += sweepSiblings(hosts[j], 1);
    if (dupSpec || dupSib) {
      try {
        if (W.console && console.info) console.info('[v331] 중복 정리 — 규격 ' + dupSpec + ' · 형제 ' + dupSib);
      } catch (e) {}
    }
    return dupSpec + dupSib;
  }

  /* ───────────────────────────────────────────────────────────────────────
     ③ 다시 훑는 시점 — 부팅 · 탭/서브탭 이동 · DOM 변화(디바운스)
     ─────────────────────────────────────────────────────────────────────── */
  var t = 0;
  function later() {
    if (t) clearTimeout(t);
    t = setTimeout(function () { try { sweep(); } catch (e) {} }, 260);
  }

  function boot() {
    sweep();
    [400, 1200, 2600, 5200].forEach(function (ms) { setTimeout(function () { try { sweep(); } catch (e) {} }, ms); });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 320); });
  else setTimeout(boot, 320);
  W.addEventListener('load', function () { later(); });

  D.addEventListener('click', function (e) {
    var el = e.target;
    if (!el || !el.closest) return;
    if (el.closest('.rv-tab, .rv-subtab, .v250-nav, [data-go], [data-subtab], .ap-card, .sg5ix-item')) later();
  }, { passive: true, capture: true });

  try {
    new MutationObserver(later).observe(D.querySelector('.rv-panes') || D.body, { childList: true, subtree: true });
  } catch (e) {}

  W.SG5V331 = {
    version: V,
    sweep: sweep,
    spec: function () {
      var bad = 0;
      var cards = qsa('.sg5c-card');
      for (var i = 0; i < cards.length; i++) {
        for (var s = 0; s < SPEC.length; s++) bad += Math.max(0, cards[i].querySelectorAll(SPEC[s]).length - 1);
      }
      return bad;
    }
  };
})();
