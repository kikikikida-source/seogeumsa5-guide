/* ══════════════════════════════════════════════════════════════════════════
   v384 · 사업 > 사업 현황 — 접힌 카드를 '한 줄 행'으로 (레이아웃·IA)
   ─ 문제(3차 감사 실측): 카드 13개를 접어 두었는데도 접힌 모양이
     `제목 + 회색 설명 + 전폭 펼쳐보기 알약`인 같은 카드 상자(151~586px,
     7개는 정확히 234px)로 남아 3,461px(탭의 60%)를 다시 차지했다.
   ─ 이번: 접힌 카드는 **한 줄 행(높이 56~64px)** — 왼쪽에 작은 분류 라벨 +
     제목(핵심 수치가 들어 있다) 한 줄, 오른쪽에 `보기 ▾`. 누르면 예전과
     100% 똑같이 카드 전체가 펼쳐진다(접기 동작·해시 점프·전체 펼치기 그대로).
   ─ 카드·데이터·기능은 하나도 지우지 않는다. v381 의 접힘 규칙을 그대로
     쓰고, '접힌 상태의 모양'만 바꾼다(펼친 상태의 DOM·CSS 는 손대지 않음).
   ─ 간판 4개(3D 일조량·4구간·37곳 코호트·3,802세대 와플)는 v381 대로 항상
     펼침 — 이 모듈은 `.sg5f` 가 붙은 13개만 다룬다.
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v384row) return;
  window.__sg5v384row = 1;

  var D = document, W = window;
  if (!D.getElementById('biz-status')) return;

  /* 분류 라벨이 없는 카드만 쓰는 대체 라벨 */
  var KICK = { scheduleCal: '주요 일정' };

  var CSS = [
    /* 접힌 카드 = 행 하나. v381 의 자리표시 높이(210px)·여백을 행 높이로 */
    '#biz-status > .sg5f:not(.sg5f-open){contain-intrinsic-size:auto 60px !important;',
    '  padding:0 !important;margin-bottom:8px !important;}',
    /* 접힌 카드의 모든 자식은 숨긴다 — 나중에 다른 모듈이 붙이는 자식까지 포함 */
    '#biz-status > .sg5f:not(.sg5f-open) > *{display:none !important;}',
    '#biz-status > .sg5f > .sg5row{display:none;}',
    '#biz-status > .sg5f:not(.sg5f-open) > .sg5row{display:flex !important;}',

    /* ── 한 줄 행 ── */
    '#biz-status .sg5row{position:relative;box-sizing:border-box;width:100%;min-height:60px;',
    '  margin:0;padding:9px 12px 9px 14px;border:1px solid var(--sky-line,rgba(17,24,39,.09));',
    '  border-radius:14px;background:var(--sky-card,#fff);text-align:left;font-family:inherit;',
    '  color:var(--sky-ink,#0f172a);cursor:pointer;-webkit-tap-highlight-color:transparent;',
    '  box-shadow:0 1px 2px rgba(17,24,39,.04);align-items:center;gap:10px;',
    '  transition:transform .12s ease,background .12s ease;}',
    '#biz-status .sg5row:active{transform:scale(.994);background:var(--sky-card-2,#f7f8fa);}',
    '#biz-status .sg5row-t{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1 1 auto;}',
    '#biz-status .sg5row-k{font-size:10.5px;font-weight:800;letter-spacing:-.01em;line-height:1.3;',
    '  color:var(--sky-ink-3,#6b7a8d);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    /* v406 · 부제 한 줄 잘림 → 최대 2줄 클램프(문장이 온전히 읽히게) */
    '#biz-status .sg5row-h{font-size:13.5px;font-weight:800;letter-spacing:-.03em;line-height:1.35;',
    '  color:inherit;white-space:normal;overflow:hidden;text-overflow:clip;display:-webkit-box;',
    '  -webkit-box-orient:vertical;-webkit-line-clamp:2;max-height:2.7em;word-break:keep-all;}',
    '#biz-status .sg5row-b{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;',
    '  gap:3px;height:30px;padding:0 10px;border-radius:999px;background:rgba(49,130,246,.08);',
    '  color:#3182f6;font-size:11.5px;font-weight:800;letter-spacing:-.02em;line-height:1;}',
    '#biz-status .sg5row-b i{font-style:normal;font-size:9px;line-height:1;margin-top:1px;}',
    ':root[data-theme="dark"] #biz-status .sg5row{background:#161b22;border-color:rgba(255,255,255,.09);',
    '  color:#e8eef6;box-shadow:none;}',
    ':root[data-theme="dark"] #biz-status .sg5row-k{color:#93a9c2;}',
    ':root[data-theme="dark"] #biz-status .sg5row-b{background:rgba(90,160,255,.14);color:#7fb4ff;}',
    '@media (prefers-reduced-motion: reduce){#biz-status .sg5row{transition:none;}',
    '  #biz-status .sg5row:active{transform:none;}}'
  ].join('\n');

  var st = D.getElementById('sg5V384RowCss');
  if (!st) { st = D.createElement('style'); st.id = 'sg5V384RowCss'; (D.head || D.documentElement).appendChild(st); }
  st.textContent = CSS;

  function norm(s) {
    return String(s || '')
      .replace(/\d+일 전 확인/g, '')
      .replace(/\d{4}\.\s?\d{1,2}\.\s?\d{1,2}\.?\s*(기준)?/g, '')
      .replace(/\s+/g, ' ')
      .replace(/^[·•\-|,\s]+/, '')
      .trim();
  }
  function secKick(sec) {
    var k = sec.querySelector('.section-kicker');
    var t = k ? norm(k.textContent) : '';
    if (!t) t = KICK[sec.id] || '';
    /* 모든 카드가 '사업 현황' 탭 안이므로 같은 머리말은 뺀다 */
    t = t.replace(/^사업 현황\s*[·:]\s*/, '').trim();
    return t;
  }
  function secTitle(sec) {
    var h = sec.querySelector('h2');
    if (!h) return '';
    /* 제목 안에서 <br>·<span> 으로 끊긴 조각은 띄어 쓴다
       (예: `주요 일정.` + `주변 입주 물량까지 한눈에.` → `주요 일정. 주변 …`)
       v407 — 제목 안에 붙는 KPI 칩(.sg5d-chip '용적률 289%')은 문장이 아니므로 뺀다.
       (예전에는 `진행 중입니다용적률 289%`로 붙어 한 줄 제목이 됐다.
        v245 가 제목을 .ap-k/.ap-d 로 나누면서 칩이 .ap-d 안으로 들어가 있다) */
    function textOf(el) {
      if (!el) return '';
      if (!el.querySelector || !el.querySelector('.sg5d-chip')) return el.textContent || '';
      var c = el.cloneNode(true);
      [].slice.call(c.querySelectorAll('.sg5d-chip')).forEach(function (x) {
        if (x.parentNode) x.parentNode.removeChild(x);
      });
      return c.textContent || '';
    }
    var t = '';
    [].slice.call(h.childNodes).forEach(function (n) {
      if (n.nodeType === 3) t += n.nodeValue;
      else if (n.nodeType === 1) {
        if (n.classList && (n.classList.contains('sg5d-chip') || n.classList.contains('sg5row-b'))) return;
        t += ' ' + textOf(n) + ' ';
      }
    });
    return norm(t || textOf(h));
  }

  /* v505 — 제목 첫 문장이 분류 라벨(kicker)과 겹치면 되풀이를 뺀다.
     예: 라벨 `주요 일정` + 제목 `주요 일정. 주변 입주 물량까지 한눈에.` → `주변 입주 물량까지 한눈에.`
     라벨 `사업 지연 경과 (자동 계산)` + 제목 `지연 경과. 사업시행인가 이후 …` → `사업시행인가 이후 …` */
  function dedupeTitle(k, t) {
    if (!k || !t) return t;
    var kk = k.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
    var m = /^([^.·:—–]{2,22})\s*[.·:—–]\s*(.+)$/.exec(t);
    if (!m) return t;
    var lead = m[1].trim();
    if (kk.indexOf(lead) >= 0) return m[2].trim();
    /* 띄어쓰기 조각이 모두 라벨 안에 있으면 같은 말로 본다(예: `8단계 현황` ↔ `재개발 8단계 진행 현황`) */
    var toks = lead.split(/\s+/).filter(function (x) { return x.length >= 2; });
    if (toks.length && toks.every(function (x) { return kk.indexOf(x) >= 0; })) return m[2].trim();
    return t;
  }

  function sync(sec) {
    var row = sec.querySelector(':scope > .sg5row');
    if (!row) return;
    var open = sec.classList.contains('sg5f-open');
    row.setAttribute('aria-expanded', open ? 'true' : 'false');
    var kEl = row.querySelector('.sg5row-k');
    var hEl = row.querySelector('.sg5row-h');
    var k = secKick(sec), t = dedupeTitle(k, secTitle(sec));
    if (kEl) {
      if (kEl.textContent !== k) kEl.textContent = k;
      kEl.style.display = k ? '' : 'none';
    }
    if (hEl && hEl.textContent !== t) hEl.textContent = t;
    row.setAttribute('aria-label', (k ? k + ' — ' : '') + t + ' · 펼쳐 보기');
  }

  function build(sec) {
    if (!sec.classList || !sec.classList.contains('sg5f')) return 0;
    if (sec.querySelector(':scope > .sg5row')) { sync(sec); return 0; }
    if (!sec.querySelector('h2')) return 0;

    var row = D.createElement('button');
    row.type = 'button';
    row.className = 'sg5row';
    row.setAttribute('aria-expanded', sec.classList.contains('sg5f-open') ? 'true' : 'false');
    row.innerHTML = '<span class="sg5row-t"><span class="sg5row-k"></span><span class="sg5row-h"></span></span>'
      + '<span class="sg5row-b">보기<i aria-hidden="true">▾</i></span>';
    row.addEventListener('click', function () {
      var btn = sec.querySelector(':scope > .sg5f-btn');
      if (btn) btn.click();
      else sec.classList.toggle('sg5f-open');
      sync(sec);
    });
    sec.insertBefore(row, sec.firstChild);
    sync(sec);

    /* 제목·라벨이 나중에 다시 그려지면(자동 계산 일수 등) 행도 따라간다 */
    if (W.MutationObserver && !sec.__sg5rowMo) {
      sec.__sg5rowMo = 1;
      try {
        var t = 0;
        new MutationObserver(function () {
          clearTimeout(t);
          t = setTimeout(function () { sync(sec); }, 60);
        }).observe(sec, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
      } catch (e) {}
    }
    return 1;
  }

  function pass() {
    var pane = D.getElementById('biz-status');
    if (!pane) return 0;
    var n = 0;
    [].slice.call(pane.children).forEach(function (sec) {
      if (!sec.classList) return;
      if (!sec.classList.contains('sg5f')) {            /* v381 이 아직 표시하지 않았으면 나중에 */
        if (sec.id === 'scheduleCal' || sec.tagName === 'SECTION') sec.__sg5rowWait = 1;
        return;
      }
      try { n += build(sec); } catch (e) {}
    });
    return n;
  }

  function boot() { pass(); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  /* v381 이 접힘(.sg5f)을 붙이는 시점은 페이지가 무거우면 10초까지 늦어진다.
     그 사이에 사업 화면을 열면 옛 카드 상자(234px)가 보였다가 행으로 튀었다 —
     붙는 순간 바로 행을 만들도록 pane 을 지켜보고, 첫 15초는 촘촘히 한 번 더 훑는다. */
  var pane0 = D.getElementById('biz-status');
  if (pane0 && W.MutationObserver && !pane0.__sg5rowMo) {
    pane0.__sg5rowMo = 1;
    try {
      var mo = 0;
      new MutationObserver(function () {
        clearTimeout(mo);
        mo = setTimeout(pass, 90);
      }).observe(pane0, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
  }
  [400, 900, 1600, 2600, 4200, 7000].forEach(function (ms) { setTimeout(pass, ms); });
  var ticks = 0;
  var iv = setInterval(function () {
    pass();
    if (++ticks > 60 || (pane0 && pane0.querySelectorAll(':scope > .sg5f .sg5row').length >= 13)) clearInterval(iv);
  }, 250);
  W.addEventListener('sg5:fold-open', function () {
    var pane = D.getElementById('biz-status');
    if (!pane) return;
    [].slice.call(pane.children).forEach(function (s) { if (s.classList && s.classList.contains('sg5f')) sync(s); });
  });
  /* 다른 모듈이 카드 안쪽을 다시 그려도(=`sg5:calcpick` 등) 행 글자만 다시 맞춘다 */
  W.__sg5row = { pass: pass };
})();
