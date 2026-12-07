/* ═══════════════════════════════════════════════════════════════════════════
   v204 · 아이폰 스타일 숫자 카운트업
   ───────────────────────────────────────────────────────────────────────────
   사용자 요청 (홈 MY BOX 의 '약 5억 3,112만 원' 에 빨간 동그라미)
     "이곳 뿐만 아니라 이런 숫자들이 채워지는 애니메이션 효과가
      애플 아이폰처럼 앙증맞고 부드러우면서도 세련되게"

   1) 어디에 쓰나 (값이 살아 있는 숫자만)
      · 홈 MY BOX(내 예상 분담금·시세 차익), 핵심 수치 카드, 단지 정보 스탯
      · 계산기 결과(분담금·이주비·안전마진·민감도 표·감정가 역산 등), 실거래 통계
      · 판별: 글자 수 30자 이하 + 숫자 비중 34% 이상(문장 속 숫자 제외)
              + 쉼표 묶음/단위(억·만 원·원·%·세대·명·층·평·개월…)가 있는 숫자만
      · 제외: 날짜(2026.12.06 · 2026년 12월 6일), 전화번호, 순위·배지,
              <input>/<textarea>/<select>, 표 머리 라벨, 이미 애니메이션 중인 내가 쓴 값
   2) 애플식 모션
      · font-variant-numeric: tabular-nums (자릿수 폭 고정 → 흔들림 없음)
      · rAF + easeOutQuart 1-(1-t)^4, 640ms(첫 등장) / 580ms(값 변경)
      · 한국어 금액은 내부적으로 '만원' 단위로 보간하고 다시 'X억 Y,YYY만 원'으로
        포맷 → 억 단위가 자연스럽게 올라간다 (5억 3,112만 = 53112)
      · 마지막 프레임은 원본 문자열을 그대로 써서 최종값 100% 일치
   3) 두 가지 트리거
      · IntersectionObserver(threshold .25) — 화면에 들어오면 0 → 목표값 1회
      · MutationObserver — 계산기 입력·옵션 변경으로 값이 바뀌면
        '지금 보이는 값 → 새 값' 으로 끊김 없이 이어서 보간 (debounce 없음)
   4) prefers-reduced-motion: reduce → 애니메이션 없이 즉시 최종값
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5num204) return;
  window.__sg5num204 = 1;
  var V = 'v204';

  var REDUCED = false;
  try { REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  var DUR_REVEAL = 640;   /* 첫 등장 */
  var DUR_CHANGE = 580;   /* 값 변경 */
  var MAX_TEXT = 24;      /* 값 하나로 볼 글자 수 상한 */
  var MAX_NODES = 3000;   /* 안전 상한(탭 5개 전체 DOM 기준) */

  function comma(n) { try { return Math.round(n).toLocaleString('ko-KR'); } catch (e) { return String(Math.round(n)); } }
  function num(v) { var n = parseFloat(String(v).replace(/,/g, '')); return isFinite(n) ? n : 0; }

  /* ── 스타일 ───────────────────────────────────────────────────────────── */
  var CSS =
    '.sg5-num-host,.sg5-num-host b,.sg5-num-host strong,.sg5-num-host em,.sg5-num-host span,' +
    '.sg5-num-host td,.sg5-num-host th{font-variant-numeric:tabular-nums;' +
    '-webkit-font-feature-settings:"tnum" 1;font-feature-settings:"tnum" 1;}';
  var styleEl = document.getElementById('sg5NumCss');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'sg5NumCss';
    (document.head || document.documentElement).appendChild(styleEl);
  }
  styleEl.textContent = CSS;

  if (REDUCED) { window.SG5V204 = { version: V, reduced: true, recent: function () { return []; }, nodes: function () { return 0; } }; return; }

  /* ── v233 · 카운트업 끔 (사용자 요청: "숫자 올라가는 애니메이션은 없애도 될 것 같애") ──
     숫자는 처음부터 확정값으로 보인다. 아래 코드는 되살릴 때를 위해 그대로 둔다. */
  var COUNTUP_OFF = true;
  if (COUNTUP_OFF) {
    window.SG5V204 = { version: V, off: true, reduced: false, recent: function () { return []; }, nodes: function () { return 0; } };
    return;
  }

  /* ── 기존 카운터 정리 ──────────────────────────────────────────────────
     v146 인라인 카운터(9개 id)와 v199 카운터(.ap-num)가 같은 글자를
     다시 0부터 굴리면 중간값을 목표로 삼아 숫자가 깨진다 → v204 가 전담한다. */
  ['rvMyPay', 'fpTotal', 'fpSrcPay', 'smKpiSg5Price', 'smKpiCompPrice',
   'smKpiMarginVal', 'smResCost', 'smResCompPrice', 'smResGain'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) { try { el.__sg5cu = true; } catch (e) {} }
  });

  /* ── 제외 규칙 ──────────────────────────────────────────────────────── */
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, INPUT: 1, TEXTAREA: 1, SELECT: 1, OPTION: 1, SVG: 1, CANVAS: 1, PRE: 1, CODE: 1, TIME: 1 };
  var SKIP_SEL = '[data-sg5-numskip],#sg5Ptr,#sg5PtrBand,.sg5-num-skip,' +
    '[class*="pill"],[class*="badge"],[class*="chip"],.rv-type,.rv-types,' +
    '[role="tab"],[role="tablist"],.sg5tk-view,.sg5-set-ver,.v4-mode-tab,.ph-chip,.ap-tag,' +
    '.sim-hint,.rv-my-note,.rv-my-sub,.rv-my-label,.gauge-note,.ap-line,.sv-note,.sv-cap,' +
    '.sv-unit,.section-desc,.an-row-b,.ph-feed,.v200-hub-note,.an-my-cta-t,.an-card-h,' +
    '.input-sub,.input-hint,.input-label,.formula-pill,.rvx-note,.sg5x-note,.gauge-legend span';
  var BAD_WORD = /(date|time|tel|phone|rank|badge|ticker|clock|pincode|set-ver|dday|sr-only|an-stage)/i;

  function blockedEl(el) {
    if (!el || el.nodeType !== 1) return true;
    if (SKIP_TAGS[el.tagName]) return true;
    if (el.tagName === 'TH') return true;                 /* 표 머리·행 머리 라벨 */
    try { if (el.closest('thead')) return true; } catch (e) {}
    try { if (el.closest(SKIP_SEL)) return true; } catch (e) {}
    var p = el, i = 0;
    while (p && p.nodeType === 1 && i < 4) {
      var cls = (p.id || '') + ' ' + (typeof p.className === 'string' ? p.className : '');
      if (BAD_WORD.test(cls)) return true;
      p = p.parentElement; i++;
    }
    return false;
  }

  /* 날짜·전화번호는 같은 길이의 '·' 로 가려 토큰에서 뺀다 */
  var DATE_RE = /\d{4}\s*\.\s*\d{1,2}\s*\.\s*\d{1,2}|\d{4}-\d{1,2}-\d{1,2}|\d{4}\s*년\s*\d{1,2}\s*월\s*\d{1,2}\s*일?/g;
  var PHONE_RE = /\d{2,3}\s*-\s*\d{3,4}\s*-\s*\d{4}/g;
  var DATE_TEST = /\d{4}\s*\.\s*\d{1,2}\s*\.\s*\d{1,2}|\d{4}-\d{1,2}-\d{1,2}|\d{4}\s*년\s*\d{1,2}\s*월/;
  var PHONE_TEST = /\d{2,3}\s*-\s*\d{3,4}\s*-\s*\d{4}/;
  function maskDates(s) {
    return s.replace(DATE_RE, function (m) { return m.replace(/[^\s]/g, '·'); })
            .replace(PHONE_RE, function (m) { return m.replace(/[^\s]/g, '·'); });
  }

  /* 숫자 + 단위 토큰 */
  var TOK_RE = /([+\-−])?\s*(\d[\d,]*(?:\.\d+)?)\s*(억|만\s*원|만원|만|원|%|세대|가구|명|층|평|개소|곳|대|동|개월)?/g;

  function kindOf(tok) {
    var u = tok.unitText;
    if (u === '억') return 'eok';
    if (/^만/.test(u)) return 'man';
    if (u === '원') return 'won';
    if (u === '%') return 'percent';
    if (u) return 'unit';
    return 'plain';
  }
  function valueOf(tok) {
    if (tok.kind === 'man') return tok.n * 1e4;
    if (tok.kind === 'eok') return tok.n * 1e8;
    return tok.n;
  }

  function tokenize(raw) {
    var masked = maskDates(raw);
    var out = [], m;
    TOK_RE.lastIndex = 0;
    while ((m = TOK_RE.exec(masked))) {
      if (!m[2] || !/\d/.test(m[2])) { if (m.index === TOK_RE.lastIndex) TOK_RE.lastIndex++; continue; }
      var digits = m[2];
      var head = m[0].slice(0, m[0].indexOf(digits));
      var tok = {
        start: m.index + head.length,
        end: m.index + m[0].length,
        sign: m[1] || '',
        digits: digits,
        unitText: m[3] || '',
        comma: digits.indexOf(',') > -1,
        decimals: (digits.split('.')[1] || '').length,
        n: num(digits)
      };
      tok.kind = kindOf(tok);
      tok.value = valueOf(tok);
      out.push(tok);
    }
    /* '5억 3,112만 원' 처럼 억+만이 붙어 있으면 한 덩어리로 보간한다 */
    var merged = [];
    for (var i = 0; i < out.length; i++) {
      var a = out[i], b = out[i + 1];
      if (a.kind === 'eok' && b && !b.sign &&
          (b.kind === 'man' || (b.unitText === '' && b.end === masked.length))) {
        if (/^\s*$/.test(masked.slice(a.end, b.start))) {
          a.manUnit = b.unitText;
          a.splitUnit = (b.unitText === '');
          a.manN = b.n;
          a.end = b.end;
          a.value = a.value + b.value * (b.unitText === '' ? 1e4 : 1);
          a.merged = true;
          i++;
        }
      }
      merged.push(a);
    }
    return merged;
  }

  /* 값으로 볼 만한 숫자인가 */
  function keepTok(tok, ctx) {
    if (tok.kind === 'plain') {
      if (tok.comma) return tok.n >= 1000;
      if (tok.decimals > 0) return !!(ctx && ctx.table) && tok.n >= 0.1;   /* 민감도 표 '4.28' */
      if (tok.n >= 1900 && tok.n <= 2099) return false;                    /* 연도 */
      return tok.n >= 10000;
    }
    if (tok.kind === 'percent') return true;
    if (tok.kind === 'unit') return tok.n >= 2;
    if (tok.kind === 'won') return tok.n >= 10000;
    return tok.value >= 10000;
  }

  function dominant(text) {
    if (text.indexOf('\n') > -1) return false;           /* 여러 줄 라벨 */
    if (DATE_TEST.test(text) || PHONE_TEST.test(text)) return false;   /* 날짜·전화번호가 섞인 줄은 통째로 제외 */
    var t = text.replace(/\s+/g, ' ').trim();
    if (!t.length || t.length > MAX_TEXT) return false;
    var digits = (t.match(/\d/g) || []).length;
    if (!digits) return false;
    var solid = t.replace(/\s+/g, '').length;
    return digits / solid >= 0.34;
  }

  /* ── 포맷 ───────────────────────────────────────────────────────────── */
  function signStr(tok, v) {
    if (v < 0) return tok.sign === '+' ? '-' : (tok.sign || '-');
    return tok.sign;
  }
  function render(tok, v) {
    var s = signStr(tok, v);
    var a = Math.abs(v);
    if (tok.kind === 'eok') {
      var eok = Math.floor(a / 1e8);
      var man = Math.round((a - eok * 1e8) / 1e4);
      if (man >= 10000) { eok += 1; man = 0; }
      var mu = tok.merged ? (tok.manUnit || '') : '만';
      var out;
      if (eok > 0) {
        out = eok + '억';
        if (man > 0) out += ' ' + comma(man) + mu;
      } else {
        out = comma(man) + mu;
      }
      return s + out;
    }
    if (tok.kind === 'man') return s + comma(a / 1e4) + tok.unitText;
    if (tok.kind === 'won') return s + comma(a) + tok.unitText;
    if (tok.kind === 'percent') return s + a.toFixed(tok.decimals) + '%';
    if (tok.kind === 'unit') return s + (tok.decimals ? a.toFixed(tok.decimals) : comma(a)) + tok.unitText;
    return s + (tok.comma ? comma(a) : (tok.decimals ? a.toFixed(tok.decimals) : String(Math.round(a))));
  }

  /* ── 키(재렌더 사이 값 이어가기) ─────────────────────────────────────── */
  var mem = new Map();   /* key → {arr:[마지막 표시값]} */
  function keyOf(el) {
    if (!el || el.nodeType !== 1) return '';
    if (el.id) return '#' + el.id;
    var c = el.getAttribute && el.getAttribute('data-cost');
    if (c) return 'td|' + c + '|' + (el.getAttribute('data-ratio') || '');
    return '';
  }

  /* ── 상태 ───────────────────────────────────────────────────────────── */
  var states = new WeakMap();
  var byHost = new WeakMap();
  var revealed = new WeakSet();
  var count = 0;
  var recent = [];
  var D = { consider: 0, anim: 0, same: 0, blocked: 0, buildnull: 0 };

  function build(raw, ctx) {
    var toks = tokenize(raw).filter(function (t) { return keepTok(t, ctx); });
    if (!toks.length) return null;
    var parts = [], prev = 0;
    for (var j = 0; j < toks.length; j++) {
      parts.push({ pre: raw.slice(prev, toks[j].start), tok: toks[j] });
      prev = toks[j].end;
    }
    return { parts: parts, tail: raw.slice(prev) };
  }
  function values(parts) {
    return parts.map(function (p) { return p.tok.value; });
  }

  function write(st, text) {
    try {
      if (st.node.nodeValue !== text) st.node.nodeValue = text;
      st.lastWritten = text;
    } catch (e) {}
  }

  function draw(st, p) {
    var e = 1 - Math.pow(1 - p, 4);            /* easeOutQuart */
    var out = '';
    for (var i = 0; i < st.parts.length; i++) {
      var part = st.parts[i];
      var from = st.from[i] || 0;
      var to = st.to[i] || 0;
      var v = from + (to - from) * e;
      st.cur[i] = v;
      out += part.pre + render(part.tok, v);
    }
    out += st.tail;
    write(st, out);
  }

  function stop(st) {
    if (st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; }
  }

  function animate(st, from, to, dur) {
    stop(st);
    D.anim++;
    st.from = [];
    for (var i = 0; i < to.length; i++) st.from[i] = isFinite(from[i]) ? from[i] : 0;
    st.to = to.slice();
    st.finalText = st.raw;
    st.t0 = 0;
    st.dur = dur;
    var same = true;
    for (var j = 0; j < to.length; j++) if (Math.round(st.from[j]) !== Math.round(to[j])) { same = false; break; }
    if (same) { D.same++; write(st, st.finalText); remember(st); return; }
    /* 앱이 새 값을 먼저 써 둔 한 프레임이 깜빡이지 않도록, 지금 보이던 값으로 즉시 되돌려 놓는다 */
    draw(st, 0);
    st.raf = requestAnimationFrame(function step(ts) {
      if (!st.node.isConnected) { st.raf = 0; return; }
      if (!st.t0) st.t0 = ts;
      var p = Math.min(1, (ts - st.t0) / st.dur);
      draw(st, p);
      if (p < 1) { st.raf = requestAnimationFrame(step); }
      else {
        st.raf = 0;
        write(st, st.finalText);               /* 최종값은 원본 그대로 100% 일치 */
        remember(st);
      }
    });
  }

  function remember(st) {
    if (st.key) mem.set(st.key, { arr: st.to.slice() });
    if (recent.length > 60) recent.shift();
    recent.push({ key: st.key || '', text: st.finalText });
  }

  function current(st) {
    return st.cur && st.cur.length === st.to.length ? st.cur : null;
  }

  /* ── 노드 검사 ──────────────────────────────────────────────────────── */
  function inView(el) {
    try {
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) return false;
      var h = window.innerHeight || 800;
      return r.bottom > 0 && r.top < h;
    } catch (e) { return false; }
  }
  function inTable(el) {
    try { return !!el.closest('td,th,table'); } catch (e) { return false; }
  }

  function consider(node) {
    if (!node || node.nodeType !== 3) return;
    D.consider++;
    var st = states.get(node);
    var raw = node.nodeValue;
    if (!raw || raw.length > 64 || !/\d/.test(raw)) { if (st) stop(st); return; }
    var host = node.parentElement;
    if (!host || !host.isConnected) { if (st) stop(st); return; }
    if (blockedEl(host)) { D.blocked++; if (st) stop(st); return; }
    if (!dominant(raw)) { if (st) stop(st); return; }

    var b = build(raw, { table: inTable(host) });
    if (!b) { D.buildnull++; if (st) stop(st); return; }

    if (!st) {
      if (count > MAX_NODES) return;
      st = { node: node, host: host, parts: [], tail: '', raw: '', from: [], to: [], cur: [], raf: 0, t0: 0, dur: 0, key: '', lastWritten: '' };
      states.set(node, st);
      var list = byHost.get(host);
      if (!list) { list = []; byHost.set(host, list); }
      list.push(st);
      if (!host.classList.contains('sg5-num-host')) host.classList.add('sg5-num-host');
      count++;
    }

    if (st.raw === raw && st.parts.length) {           /* 같은 글자 — 새로 굴리지 않는다 */
      if (!st.raf && !revealed.has(host)) {
        if (inView(host)) { start(st, DUR_REVEAL); revealed.add(host); }
        else observe(host);
      }
      return;
    }

    var from = null;
    if (st.raf) { from = current(st); }                /* 굴리는 중 → 지금 보이는 값에서 이어서 */
    st.parts = b.parts;
    st.tail = b.tail;
    st.raw = raw;
    st.to = values(b.parts);
    st.key = st.key || keyOf(host);
    if (st.key && !mem.has(st.key)) { /* 첫 등장은 0부터 */ }

    if (st.raf) {                                      /* 새 목표로 즉시 재출발 */
      animate(st, from, st.to, DUR_CHANGE);
      revealed.add(host);
      return;
    }
    if (revealed.has(host) || inView(host)) {
      var prev = current(st);
      var base = prev || (st.key && mem.get(st.key) ? mem.get(st.key).arr : null);
      if (base) animate(st, base, st.to, DUR_CHANGE);
      else start(st, DUR_REVEAL);
      revealed.add(host);
    } else {
      observe(host);
    }
  }

  function start(st, dur) {
    var m = st.key ? mem.get(st.key) : null;
    var from = [];
    for (var i = 0; i < st.to.length; i++) from.push(m && m.arr && isFinite(m.arr[i]) ? m.arr[i] : 0);
    animate(st, from, st.to, dur);
  }

  /* ── IntersectionObserver ───────────────────────────────────────────── */
  var io = null;
  function observe(host) {
    if (!('IntersectionObserver' in window)) { revealed.add(host); return; }
    if (!io) {
      io = new IntersectionObserver(function (rows) {
        for (var i = 0; i < rows.length; i++) {
          if (!rows[i].isIntersecting) continue;
          var h = rows[i].target;
          try { io.unobserve(h); } catch (e) {}
          var list = byHost.get(h) || [];
          for (var j = 0; j < list.length; j++) {
            var st = list[j];
            if (st.node.isConnected && !st.raf) start(st, DUR_REVEAL);
          }
          revealed.add(h);
        }
      }, { threshold: 0.25 });
    }
    try { io.observe(host); } catch (e) {}
  }

  /* ── 스캔 ───────────────────────────────────────────────────────────── */
  var seen = new WeakSet();
  function scanRoot(root) {
    if (!root) return;
    if (root.nodeType === 3) { consider(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9) return;
    if (root.nodeType === 1 && blockedEl(root)) return;
    var walker;
    try { walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null); } catch (e) { return; }
    var n, budget = 5000;
    while ((n = walker.nextNode()) && budget-- > 0) {
      if (seen.has(n)) continue;
      seen.add(n);
      consider(n);
    }
  }

  /* ── MutationObserver ───────────────────────────────────────────────── */
  function onMutations(records) {
    for (var i = 0; i < records.length; i++) {
      var r = records[i];
      if (r.type === 'characterData') {
        var node = r.target;
        var st = states.get(node);
        if (st && node.nodeValue === st.lastWritten) continue;   /* 내가 쓴 값 */
        consider(node);
      } else if (r.type === 'childList') {
        for (var d = 0; d < r.removedNodes.length; d++) {
          var rn = r.removedNodes[d];
          if (rn.nodeType === 3) {
            var rs = states.get(rn);
            if (rs) { stop(rs); stateDead(rs); }
          }
        }
        for (var j = 0; j < r.addedNodes.length; j++) {
          var an = r.addedNodes[j];
          if (an.nodeType === 3) consider(an);
          else if (an.nodeType === 1) scanRoot(an);
        }
      }
    }
  }
  function stateDead(st) { st.raw = '\u0000'; }

  var mo = null;
  function startObserver() {
    if (mo) return;
    try {
      mo = new MutationObserver(onMutations);
      mo.observe(document.body, { childList: true, characterData: true, subtree: true });
    } catch (e) {}
  }

  function boot() {
    scanRoot(document.body);
    startObserver();
    [600, 1400, 2600, 4200].forEach(function (ms) {
      setTimeout(function () { scanRoot(document.body); }, ms);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 60); });
  } else {
    setTimeout(boot, 60);
  }

  /* ── 검증용 ─────────────────────────────────────────────────────────── */
  window.SG5V204 = {
    version: V,
    nodes: function () { return count; },
    recent: function () { return recent.slice(); },
    settings: function () { return { reveal: DUR_REVEAL, change: DUR_CHANGE, maxText: MAX_TEXT }; },
    tokens: function (el) {
      if (!el) return null;
      var raw = el.textContent || '';
      var b = build(raw, { table: inTable(el) });
      if (!b) return null;
      return b.parts.map(function (p) {
        return { pre: p.pre, kind: p.tok.kind, value: p.tok.value, unit: p.tok.unitText, text: render(p.tok, p.tok.value) };
      });
    },
    rescan: function () { seen = new WeakSet(); scanRoot(document.body); return count; },
    diag: function () { return JSON.parse(JSON.stringify(D)); },
    probe: function (sel) {
      var el = document.querySelector(sel);
      if (!el) return null;
      var node = el.firstChild;
      var st = node && node.nodeType === 3 ? states.get(node) : null;
      return {
        hostCls: el.className, childType: node ? node.nodeType : 0,
        st: !!st, raf: st ? !!st.raf : null, raw: st ? st.raw : null,
        to: st ? st.to : null, cur: st ? st.cur : null,
        revealed: revealed.has(el), inView: inView(el), key: el.id || '',
        mem: el.id && mem.get('#' + el.id) ? mem.get('#' + el.id).arr : null,
        built: !!build(el.textContent || '', { table: inTable(el) })
      };
    },
    _dbg: function (raw) {
      var t = tokenize(raw);
      return {
        toks: t.map(function (x) { return { kind: x.kind, unit: x.unitText, value: x.value, n: x.n, merged: !!x.merged, keep: keepTok(x, { table: false }) }; }),
        built: (function () { var b = build(raw, {}); return b ? b.parts.length : null; })()
      };
    }
  };
})();
