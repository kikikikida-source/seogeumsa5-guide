/* ══════════════════════════════════════════════════════════════════════════
   v381 · 사업 > 사업 현황 슬림화 (IA·레이아웃)
   ─ 지금까지: 사업 현황 서브탭이 12,000px(15화면) 넘게 이어져, 조합원이
     "지금 어디쯤인지"를 놓쳤다. 카드마다 제목·결론은 좋지만 그 아래
     보조 설명·하위 비교표·상세 목록이 전부 펼쳐져 있었다.
   ─ 이번: 카드의 제목·한 줄 요약(핵심 수치는 이미 제목에 있다)만 남기고
     무거운 표·그림·목록은 '펼쳐보기 ▾' 한 번으로 접는다.
     ※ 카드·데이터·기능은 하나도 지우지 않는다. DOM 은 그대로 두고
       display 만 접었다 편다(누르면 100% 그대로 열린다).
   ─ 예외(항상 펼친 채로 둔다): 3D 일조량 · 4구간 평균값 · 37곳 코호트 ·
     3,802세대 와플 — 사이트의 간판 인포그래픽.
   ─ 접는 대상은 클래스가 아니라 '이 섹션의 이 자식' 을 CSS 규칙으로 잡는다.
     (다른 모듈이 안쪽을 다시 그려도 접힘이 풀리지 않는다)
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var D = document, W = window;

  var RULES = [
    /* 간판 인포그래픽 — 항상 펼친 채로 둔다 */
    { id: 'sun3d', none: 1 },          /* 3D 일조량 */
    { id: 'sg5DelayMap', none: 1 },    /* 4구간 평균값 */
    { id: 'sg5Cohort', none: 1 },      /* 37곳 코호트 */
    { id: 'sg5WhoOwns', none: 1 },     /* 3,802세대 와플 */

    /* 카드의 제목(핵심 수치가 들어 있다)만 남기고 몸통은 '펼쳐보기'로 */
    { id: 'scheduleCal', fold: ['#scIosCal', '.a246-cal', '#scTl', '#scCal', '.sc-tools', '.ig2-dd-card'],
      label: '주요 일정 · 12월 달력 펼쳐보기' },
    { id: 'sg5DdayCalendar', fold: ['.v223-card'],
      label: '전체 구역 일정 · 내 일정 담기 펼쳐보기' },
    { id: 'rgSummary', fold: ['.ig3-spec-card', '#a120Lineup', '.rg-change', '.rg-card'],
      label: '사업 개요 · 공급 세대 · 라인업 비교표 펼쳐보기' },
    { id: 'sg5Density', fold: ['.sg5d'], label: '밀도 그림 펼쳐보기' },
    { id: 'delay', fold: ['.ig2-card', '.v2-assume', '.a246-delay', '.v2-delay-grid'],
      label: '지연 손실 · 인플레이션 계산 펼쳐보기' },
    { id: 'progress', fold: ['.ig3-prog', '.stepper-callout', '.stepper'],
      label: '8단계 진행 링 · 현재 위치 펼쳐보기' },
    { id: 'sg5SiteConditions', fold: ['.sg5n-card'], label: '5개 조건 자세히 보기' },
    { id: 'timeline', fold: ['.rg-tl'], label: '연혁 전체 보기' },
    { id: 'sg5MyYears', fold: ['.v242-card'], label: '관문마다 내 나이 펼쳐보기' },
    { id: 'design', fold: ['.gallery-grid', '#v2Design', '.a248-dc', '.ig2-mix-card'],
      label: '조감도 · 설계변경 비교표 펼쳐보기' },
    { id: 'mgmtWhen', fold: ['.sg5-mw-chart', '.sg5-mw-legend', '.sg5-mw-stats'],
      label: '22곳 분포 · 통과 구역 통계 펼쳐보기' },
    { id: 'remainFlow', fold: ['.v250-rem-list'], label: '남은 네 단계 할 일 펼쳐보기' },
    { id: 'sg5LandMix', fold: ['.sg5lm'], label: '토지 구성 그림 펼쳐보기' }
  ];

  var cssParts = [
    '/* 접힌 섹션의 자리표시 높이 — content-visibility 가 620px 로 잡아 두어 페이지가',
    '   여전히 길게 보이던 것을 접힌 실제 높이에 맞춘다 */',
    '#biz-status > .sg5f{contain-intrinsic-size:auto 210px;}',
    /* 접힌 카드 사이 여백을 조금 줄여 한 화면에 더 담는다(18/18/14 → 12/10/8) */
    '#biz-status > .sg5f{padding-top:12px !important;padding-bottom:10px !important;margin-bottom:8px !important;}',
    '#biz-status > .sg5f > .section-kicker{margin-bottom:4px;}',
    '#biz-status > .sg5f.sg5f-open{contain-intrinsic-size:auto 900px;}',
    /* 펼쳐보기 버튼 — 44px 터치, 카드 사이 여백을 만들지 않는다 */
    '#biz-status .sg5f-btn{display:flex;align-items:center;justify-content:center;gap:6px;',
    '  width:100%;min-height:44px;margin:6px 0 2px;padding:0 12px;border:0;',
    '  border-radius:12px;background:rgba(49,130,246,.07);color:#3182f6;',
    '  font:600 13px/1.2 inherit;letter-spacing:-.01em;cursor:pointer;',
    '  -webkit-tap-highlight-color:transparent;touch-action:manipulation;}',
    '#biz-status .sg5f-btn:active{transform:scale(.99);}',
    '#biz-status .sg5f-btn i{font-style:normal;font-size:11px;transition:transform .18s ease;}',
    '#biz-status .sg5f-open > .sg5f-btn i{transform:rotate(180deg);}',
    /* 접힌 카드에서는 긴 보조 설명(2~3줄)과 그 '더보기'도 함께 접는다 — 펼치면 원래대로 */
    '#biz-status > .sg5f:not(.sg5f-open) > .section-desc,',
    '#biz-status > .sg5f:not(.sg5f-open) > .ios-desc-more{display:none !important;}',
    ':root[data-theme="dark"] #biz-status .sg5f-btn{background:rgba(90,160,255,.13);color:#7fb4ff;}',
    '@media (prefers-reduced-motion: reduce){#biz-status .sg5f-btn i{transition:none;}#biz-status .sg5f-btn:active{transform:none;}}',
    /* 맨 위 '전체 펼치기' — 카드가 어디로 갔나 싶을 때 한 번에 되돌린다 */
    '#biz-status .sg5f-all{display:flex;align-items:center;justify-content:flex-end;gap:5px;width:100%;',
    '  min-height:44px;margin:0 0 2px;padding:0 4px;border:0;background:none;color:#5B7A9E;',
    '  font:600 12px/1.2 inherit;letter-spacing:-.01em;cursor:pointer;-webkit-tap-highlight-color:transparent;}',
    '#biz-status .sg5f-all b{font-weight:700;color:#3182f6;}',
    '#biz-status .sg5f-all i{font-style:normal;font-size:10px;}',
    ':root[data-theme="dark"] #biz-status .sg5f-all{color:#93A9C2;}',
    ':root[data-theme="dark"] #biz-status .sg5f-all b{color:#7fb4ff;}'
  ];

  function guard(s) { return s.replace(/([^\s>+~,()]+)/g, '$1'); }

  function buildCss() {
    var out = cssParts.slice();
    RULES.forEach(function (r) {
      if (r.none || !r.fold) return;
      r.fold.forEach(function (sel, i) {
        var s = sel;
        if (r.floor && i === 0) s = sel + ':not(:first-of-type)';
        /* 접힘 */
        out.push('#biz-status #' + r.id + '.sg5f:not(.sg5f-open) ' + s + '{display:none !important;}');
      });
    });
    return out.join('\n');
  }

  function injectCss() {
    var old = D.getElementById('sg5V381FoldCss');
    if (old) old.parentNode.removeChild(old);
    var s = D.createElement('style');
    s.id = 'sg5V381FoldCss';
    s.textContent = buildCss();
    (D.head || D.documentElement).appendChild(s);
  }

  function toggle(sec, btn, rule, open) {
    sec.classList.toggle('sg5f-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.querySelector('span').textContent = open ? '접기' : (rule.label || '상세 보기');
    /* v383 · 카드 하나를 접었다 펴도 맨 위 '전체 펼치기/접기' 라벨이 실제 상태를 따라간다 */
    try { if (sec.parentNode && sec.parentNode.id === 'biz-status') syncAll(sec.parentNode); } catch (e) {}
    if (open) {
      try { W.dispatchEvent(new CustomEvent('sg5:fold-open', { detail: { section: rule.id } })); } catch (e) {}
    }
  }

  function applyRule(rule) {
    var sec = D.getElementById(rule.id);
    if (!sec) return 0;
    if (sec.__sg5f) return 0;
    var firstEl = null, found = 0;
    (rule.fold || []).forEach(function (sel, i) {
      var el = null;
      try {
        if (rule.floor && i === 0) el = sec.querySelectorAll(sel)[rule.floor] || null;  /* 첫 장은 남긴다 */
        else el = sec.querySelector(sel);
      } catch (e) { el = null; }
      if (!el) return;
      found++;
      if (!firstEl) firstEl = el;
    });
    if (!found) return 0;
    sec.classList.add('sg5f');
    sec.__sg5f = 1;
    var btn = sec.querySelector(':scope > .sg5f-btn');
    if (!btn) {
      btn = D.createElement('button');
      btn.type = 'button';
      btn.className = 'sg5f-btn';
      btn.setAttribute('aria-expanded', 'false');
      btn.innerHTML = '<span>' + (rule.label || '상세 보기') + '</span><i aria-hidden="true">▾</i>';
      btn.addEventListener('click', function () {
        toggle(sec, btn, rule, !sec.classList.contains('sg5f-open'));
        if (W.SG5 && typeof W.SG5.haptic === 'function') { try { W.SG5.haptic(); } catch (e) {} }
      });
      firstEl.parentNode.insertBefore(btn, firstEl);
    }
    return found;
  }

  /* 접힌 곳 안의 요소로 이동할 때는 먼저 펼친다 — 검색·딥링크·속보 점프가
     '보이지 않는 곳'으로 스크롤해 멈추던 문제를 막는다. */
  function revealFor(el) {
    if (!el || !el.closest) return false;
    var sec = el.closest('#biz-status > .sg5f');
    if (!sec || sec.classList.contains('sg5f-open')) return false;
    var btn = sec.querySelector(':scope > .sg5f-btn');
    if (btn) btn.click(); else sec.classList.add('sg5f-open');
    return true;
  }
  W.sg5FoldReveal = revealFor;

  /* v381.2 — 사이트의 표준 이동 함수(속보·검색·'왜 늦었나 보기' 등)는 scrollIntoView 가 아니라
     window.sg5JumpTo 로 스크롤한다. 그 문으로 들어와도 접힌 섹션이 먼저 펼쳐지도록 감싼다. */
  function wrapJump() {
    ['sg5JumpTo', 'rvJumpTo'].forEach(function (name) {
      var f = W[name];
      if (typeof f !== 'function' || f.__sg5foldwrap) return;
      var wrapped = function (id) {
        try {
          var el = (typeof id === 'string') ? D.getElementById(id) : id;
          if (el) revealFor(el);
        } catch (e) {}
        return f.apply(this, arguments);
      };
      wrapped.__sg5foldwrap = 1;
      try { W[name] = wrapped; } catch (e) {}
    });
  }

  var siv = Element.prototype.scrollIntoView;
  if (siv && !Element.prototype.__sg5fSiv) {
    Element.prototype.scrollIntoView = function () {
      try { revealFor(this); } catch (e) {}
      return siv.apply(this, arguments);
    };
    Element.prototype.__sg5fSiv = 1;
  }
  D.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = (a.getAttribute('href') || '').slice(1);
    if (!id) return;
    var t = D.getElementById(id);
    if (t) setTimeout(function () { revealFor(t); }, 30);
  }, true);
  W.addEventListener('hashchange', function () {
    var id = (location.hash || '').slice(1);
    if (!id) return;
    var t = D.getElementById(id);
    if (t) setTimeout(function () { revealFor(t); }, 30);
  });

  function allBtn(pane) {
    var btn = pane.querySelector(':scope > .sg5f-all');
    if (btn) return btn;
    btn = D.createElement('button');
    btn.type = 'button';
    btn.className = 'sg5f-all';
    btn.setAttribute('aria-pressed', 'false');
    btn.innerHTML = '<b>사업 현황 전체 펼치기</b><i aria-hidden="true">▾</i>';
    btn.addEventListener('click', function () {
      var secs = [].slice.call(pane.querySelectorAll(':scope > .sg5f'));
      var openAll = !secs.every(function (s) { return s.classList.contains('sg5f-open'); });
      secs.forEach(function (s) {
        if (s.classList.contains('sg5f-open') === openAll) return;
        var b = s.querySelector(':scope > .sg5f-btn');
        if (b) b.click(); else s.classList.toggle('sg5f-open', openAll);
      });
      syncAll(pane);
      if (W.SG5 && typeof W.SG5.haptic === 'function') { try { W.SG5.haptic(); } catch (e) {} }
    });
    pane.insertBefore(btn, pane.firstChild);
    return btn;
  }
  function syncAll(pane) {
    var btn = pane.querySelector(':scope > .sg5f-all');
    if (!btn) return;
    var secs = [].slice.call(pane.querySelectorAll(':scope > .sg5f'));
    var allOpen = secs.length > 0 && secs.every(function (s) { return s.classList.contains('sg5f-open'); });
    btn.setAttribute('aria-pressed', allOpen ? 'true' : 'false');
    btn.innerHTML = allOpen ? '<b>사업 현황 전체 접기</b><i aria-hidden="true">▴</i>'
                            : '<b>사업 현황 전체 펼치기</b><i aria-hidden="true">▾</i>';
  }

  function pass() {
    var n = 0;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i];
      if (r.none) { var s0 = D.getElementById(r.id); if (s0) s0.__sg5f = 1; continue; }
      try { n += applyRule(r); } catch (e) {}
    }
    var pane = D.getElementById('biz-status');
    if (pane) { try { allBtn(pane); syncAll(pane); } catch (e) {} }
    return n;
  }

  function boot() {
    injectCss();
    wrapJump();
    var n = pass();
    if (W.__sg5fold) W.__sg5fold.runs = n;
    [500, 1500, 3000, 6000, 10000].forEach(function (ms) {
      setTimeout(function () { wrapJump(); pass(); }, ms);
    });
  }
  W.__sg5fold = { rules: RULES.length, runs: 0 };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
