/* ═══════════════════════════════════════════════════════════════════════════
   v256 · R6 1차 ⑨ 숫자 하나를 읽는 규칙
   ───────────────────────────────────────────────────────────────────────────
   같은 사실이 화면마다 다르게 적히던 것을 한 규칙으로 모은다.
     · 금액   1억 이상 → "X억 Y,YYY만" / 1억 미만 → "Y,YYY만 원"
     · 비율   소수 1자리 ("288.91%" → "288.9%")
     · 기간   "N개월" (1년 이상은 "N년 M개월" — 긴 기간에만)
     · 단위   숫자 오른쪽 아래에 작게 고정 (u.sg5u)
     · 자릿수 tabular-nums — 숫자가 흔들리지 않게
     · "약"   추정·가정일 때만, 그 옆에 '추정' 배지
   ───────────────────────────────────────────────────────────────────────────
   · 원 단위로 계산된 값은 건드리지 않는다. **표시만** 바꾼다(툴팁·계산 결과 오차 방지).
   · 적용 범위는 우선 10곳(#calc·#fundPlan·#sg5MoveCountdown·#sg5Tornado·#sg5Density·
     #delay·#progress·#sg5PaymentLedger·#moveLoanCalc·#daily) + v256 새 카드.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v256u) return;
  window.__sg5v256u = 1;

  var D = document;
  function $(id) { return D.getElementById(id); }
  function safe(n, fn) {
    try { return fn(); } catch (e) { if (window.console && console.warn) console.warn('[v256u] ' + n, e && e.message); }
  }

  /* ═══ 포맷터 (다른 모듈도 쓸 수 있게 노출) ═════════════════════════════ */
  var NUM = {
    /* 만원 단위 → "6억 2,778만" */
    won: function (man) {
      var v = Math.round(Number(man) || 0);
      var neg = v < 0; v = Math.abs(v);
      var e = Math.floor(v / 10000), m = v % 10000, out;
      if (e && m) out = e.toLocaleString() + '억 ' + m.toLocaleString() + '만';
      else if (e) out = e.toLocaleString() + '억';
      else out = m.toLocaleString() + '만';
      return (neg ? '-' : '') + out;
    },
    /* 원 단위 → "6억 2,978만 원" / "940만 원" */
    wonFull: function (won) {
      var v = Math.round(Number(won) || 0);
      var neg = v < 0; v = Math.abs(v);
      var out = v >= 100000000
        ? NUM.won(Math.round(v / 10000))
        : Math.round(v).toLocaleString() + '만';
      return (neg ? '-' : '') + out + ' 원';
    },
    /* 비율 → 소수 1자리 */
    pct: function (x, digits) {
      var d = digits == null ? 1 : digits;
      return (Math.round((Number(x) || 0) * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d) + '%';
    },
    /* 기간(개월) → "N개월" / 12개월 이상 "N년 M개월" */
    months: function (m, forceMonths) {
      var v = Number(m) || 0;
      if (forceMonths || v < 12) return (Math.round(v * 10) / 10) + '개월';
      var y = Math.floor(v / 12), r = Math.round(v % 12);
      if (r === 12) { y += 1; r = 0; }
      return y + '년' + (r ? ' ' + r + '개월' : '');
    }
  };
  window.SG5Num = NUM;

  var CSS = `
/* 숫자 자릿수 고정 — 같은 값이 카드마다 같은 폭으로 읽힌다 */
html:root body #rvApp,
html:root body .rv-pane, html:root body .v250-nav{ font-variant-numeric: tabular-nums; }
/* 단위는 숫자 오른쪽 아래에 작게 */
html:root body u.sg5u{
  text-decoration: none; font-size: max(10.5px, .74em); font-weight: 700; letter-spacing: -.01em;
  color: var(--v5-sub, #54657c); margin-left: 1px; vertical-align: -.06em; white-space: nowrap;
}
html:root body .sg5-est{
  display: inline-flex; align-items: center; height: 16px; padding: 0 5px; margin-left: 4px;
  border-radius: 999px; font-size: .5rem; font-weight: 900; letter-spacing: -.01em; vertical-align: 1px;
  background: rgba(192,90,33,.11); border: 1px solid rgba(192,90,33,.24); color: #A64C1A;
}
html[data-theme="dark"] body .sg5-est{ color: #FFB48A; background: rgba(255,180,138,.12); border-color: rgba(255,180,138,.24); }
`;

  function injectCss() {
    var el = $('sg5V256NumCss');
    if (!el) { el = D.createElement('style'); el.id = 'sg5V256NumCss'; (D.head || D.documentElement).appendChild(el); }
    if (el.getAttribute('data-v') !== 'v256') { el.textContent = CSS; el.setAttribute('data-v', 'v256'); }
  }

  /* v256 새 카드는 처음부터 이 규칙대로 썼으므로 대상에서 뺀다(이중 변형 방지) */
  var SCOPE = ['calc', 'fundPlan', 'sg5MoveCountdown', 'sg5Tornado', 'sg5Density',
    'delay', 'progress', 'sg5PaymentLedger', 'moveLoanCalc', 'daily'];

  var SKIP_TAG = { SCRIPT: 1, STYLE: 1, SVG: 1, INPUT: 1, TEXTAREA: 1, SELECT: 1, OPTION: 1, CODE: 1, PRE: 1, U: 1 };

  /* ── ① 비율 소수 1자리 ───────────────────────────────────────────────── */
  function fixPct(s) {
    return s.replace(/(\d+)\.(\d{2,})\s*%/g, function (all, a, b) {
      var v = Number(a + '.' + b);
      return (Math.round(v * 10) / 10).toFixed(1) + '%';
    });
  }

  /* ── ② 원 금액 → 억/만 ──────────────────────────────────────────────── */
  function fixWon(s) {
    return s.replace(/(\d{1,3}(?:,\d{3})+|\d{5,})\s*원/g, function (all, num) {
      var v = Number(String(num).replace(/,/g, ''));
      if (!isFinite(v) || v < 100000) return all;         /* 10만 원 미만은 그대로 */
      if (v >= 100000000) {
        var e = Math.floor(v / 100000000), rest = Math.round((v % 100000000) / 10000);
        return e.toLocaleString() + '억' + (rest ? ' ' + rest.toLocaleString() + '만' : '');
      }
      return Math.round(v / 10000).toLocaleString() + '만 원';
    });
  }

  /* ── ③ 끝에 붙은 단위를 숫자 오른쪽 아래로 ───────────────────────────── */
  /* '%' 는 숫자에 붙여 쓴다(60.5%) — 단위 아래첨자는 원·㎡·개월 같은 것만 */
  var UNIT_RE = /^(.*?[\d)])(\s*)(만\s*원|억\s*원|만|억|㎡|개월|일|세대|명|평)\s*$/;

  function wrapUnit(node) {
    var v = node.nodeValue;
    if (!v || v.length > 90) return;
    if (node.nextSibling && node.nextSibling.nodeType === 1 &&
      node.nextSibling.tagName === 'U' && node.nextSibling.className === 'sg5u') return;  /* 이미 감쌌다 */
    var m = UNIT_RE.exec(v);
    if (!m) return;
    var head = m[1], unit = m[3];
    var parent = node.parentNode;
    if (!parent || SKIP_TAG[parent.tagName]) return;
    if (parent.closest && parent.closest('.sg5-num-plain, [data-sg5-numplain]')) return;
    var frag = D.createDocumentFragment();
    frag.appendChild(D.createTextNode(head));
    var u = D.createElement('u');
    u.className = 'sg5u';
    u.textContent = unit.replace(/\s+/g, ' ');
    frag.appendChild(u);
    parent.replaceChild(frag, node);
  }

  /* ── ④ "약" + 숫자 → 추정 배지 ───────────────────────────────────────── */
  function markApprox(el) {
    if (!el || el.nodeType !== 1) return;
    if (el.getAttribute('data-sg5-est') === '1') return;
    var t = (el.textContent || '');
    if (!/약\s*[\d]/.test(t)) return;
    if (/추정|가정|참고/.test(t)) { el.setAttribute('data-sg5-est', '1'); return; }  /* 이미 밝힌 값 */
    el.setAttribute('data-sg5-est', '1');
    var b = D.createElement('span');
    b.className = 'sg5-est';
    b.textContent = '추정';
    el.appendChild(b);
  }

  function walk(root) {
    if (!root) return;
    var walker = D.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p || SKIP_TAG[p.tagName]) return NodeFilter.FILTER_REJECT;
        if (p.closest && p.closest('svg, script, style, input, textarea, select, .sg5-num-skip, #a246Sheet')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var v = node.nodeValue;
      if (!v || v.length > 160) return;
      if (!/[\d]/.test(v)) return;
      var out = fixPct(v);
      out = fixWon(out);
      if (out !== v) node.nodeValue = out;
      safe('unit', function () { wrapUnit(node); });
    });
  }

  function runAll() {
    SCOPE.forEach(function (id) {
      var el = $(id);
      if (!el) return;
      safe('walk:' + id, function () { walk(el); });
    });
    /* '약' 배지 — 좁게: 지연 비용·분담금 카드의 큰 숫자만 */
    ['v2CostTotal', 'v2CostPer'].forEach(function (id) {
      var el = $(id);
      if (el && el.parentNode) safe('est:' + id, function () { markApprox(el.parentNode); });
    });
  }

  /* 다시 그려지는 계산기 결과를 따라가며 규칙을 유지한다(내용이 그대로면 아무것도 안 함) */
  var obs = null, timer = 0;
  function watch() {
    if (obs || !('MutationObserver' in window)) return;
    var roots = SCOPE.map(function (id) { return $(id); }).filter(Boolean);
    if (!roots.length) return;
    obs = new MutationObserver(function (muts) {
      var useful = false;
      for (var i = 0; i < muts.length; i++) {
        if (muts[i].type === 'childList' || muts[i].type === 'characterData') { useful = true; break; }
      }
      if (!useful) return;
      clearTimeout(timer);
      timer = setTimeout(function () { safe('rerun', runAll); }, 320);
    });
    roots.forEach(function (r) { obs.observe(r, { childList: true, subtree: true, characterData: true }); });
  }

  function boot() {
    injectCss();
    safe('run', runAll);
    safe('watch', watch);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  [600, 1400, 2600, 4600, 7600].forEach(function (ms) {
    setTimeout(function () {
      safe('late', function () { runAll(); watch(); });
    }, ms);
  });
})();
