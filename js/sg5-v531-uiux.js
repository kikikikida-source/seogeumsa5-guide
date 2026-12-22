/* ══════════════════════════════════════════════════════════════════════════════
   v531 · UI/UX 6대 관점 정리 (2026-12-23) — 사업·계산 탭 1~6번 전체 적용

   ① [정보 구조]  `사업·계산` 세부 탭 바(내 돈 계산 / 사업 현황 / 권리·팩트,
      .rv-subtabs)를 #pane-biz 의 첫 자식으로 올린다. 그 위에 떠 있던
      `관심 평형 · 목표 분담금 고정` 배지(.v252-pinbar)는 성격에 맞게
      `내 돈 계산`(#biz-calc) 맨 위 대표 위치 1곳으로 옮긴다.
      → 세부 탭이 사업·계산 첫 화면·첫 요소가 된다(기능·ID·저장소 키 불변).
   ② [레이아웃]   중복 노출 정리 안전망 —
      · `.v252-pinbar` 는 #pane-biz 안에서 딱 1개만 남긴다(나머지 제거).
      · 핵심 섹션(#sg5Density·#sg5LandMix·#sg5SiteConditions·#sg5Feasibility·
        #sg5V230Info)은 한 곳에만 존재하도록 중복 ID 사본을 걷어 낸다.
   ③ [내비게이션] 세부 탭 바 sticky 를 유지·보강한다 — 헤더 바로 아래 고정,
      라이트/다크 배경·blur 는 기존 .v250-nav 설정을 그대로 쓰고 z-index 만
      헤더(70+)보다 낮은 60 으로 고정해 하단 내비·모달과 겹치지 않게 한다.
   ④ [사용성]    `② 1년 늦으면 얼마 더` 기본 비교 연도는 js/sg5-v230-infographic.js
      에서 2031년(5년 뒤)으로 바꿨고, 여기서는 막대 탭 안내를 넣는다.
   ⑤ [동선]      긴 도구 카드 5종(민감도·납부 영수증 대장·이주비 사전 점검·
      이사일 역산 플래너·명도 협의 기록)에
        · 계산기 4탭 sticky 래퍼 안 `도구` 가로 스크롤 칩 바(v531-tools) — 1탭 점프
        · 카드마다 한 줄 요약 + `자세히 펼치기 ▾ / 접기 ▴` 아코디언(v531-acc)
   ⑥ [어포던스]  `밀도 그림 펼쳐보기`·`토지 구성 그림 펼쳐보기`·`5개 조건 자세히 보기`
      등 #biz-status 접기 토글의 화살표를 실제 상태에 맞춰 ▾(접힘)/▴(펼침)로
      바꾸고 aria-expanded 를 동기화한다.
      `2018~2026 월별 사업 이벤트 히트맵(108칸)` 은 칸 높이 24px·터치 피드백
      (:active 축소·테두리, 선택 칸 강조)와 연도별 합계 줄을 보강한다.
   + 홈 `#anQuick` 에 남는 구 `≡ 목차`(.v256-toc-home / .v256-toc) 잔존물 제거 안전망.

   원칙: 섹션·기능·ID·계산 로직·저장소 키는 하나도 바꾸지 않는다. 옮기고 접고
   보이기만 한다. 다른 모듈이 늦게 DOM 을 다시 그려도 MutationObserver 로 되맞춘다.
   ══════════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v531) return;
  window.__sg5v531 = 1;

  var D = document, W = window;

  var TOOLS = [
    { id: 'sg5Tornado', label: '민감도',
      sum: '공사비·분양가·비례율·금리·이주기간을 하나씩 흔들어 내 부담이 얼마나 움직이는지 큰 순서로 보여 드립니다.' },
    { id: 'sg5PaymentLedger', label: '납부 영수증 대장',
      sum: '실제로 낸 분담금을 기록하면 누적 납부율과 남은 금액을 계산해 드립니다. 기록·사진은 이 기기에만 저장됩니다.' },
    { id: 'sg5MoveLoanBlockCheck', label: '이주비 사전 점검',
      sum: '등기·근저당·압류·세입자·상속까지 7문항만 답하면 신호등으로 알려 드립니다. 1분이면 끝납니다.' },
    { id: 'sg5MoveCountdown', label: '이사일 역산 플래너',
      sum: '이사 예정일을 넣으면 명도 통지·전입신고·확정일자·전학 상담·이주비 실행 날짜를 거꾸로 세어 드립니다.' },
    { id: 'sg5LeaseLog', label: '명도 협의 기록',
      sum: '통화·문자·대면으로 정한 내용과 합의금, 다음 약속을 날짜별로 남깁니다. 이 기기에만 저장됩니다.' }
  ];

  var CSS = [
    /* ── ①·③ 세부 탭 바: 사업·계산 첫 자식 + 헤더 바로 아래 sticky ───────────── */
    'html:root[data-theme] body #pane-biz > .v250-nav {',
    '  position: sticky !important;',
    '  top: var(--sg5-hdr-h-z, var(--sg5-hdr-h, 66px)) !important;',
    '  z-index: 60 !important;',
    '}',
    /* ── ①·② 관심 평형·목표 분담금 배지: 내 돈 계산 맨 위 대표 위치 1곳 ───────── */
    'html:root[data-theme] body #biz-calc > .v252-pinbar { margin: 4px 0 10px !important; }',

    /* ── ⑤ 도구 바로가기 칩 바 (계산기 4탭 sticky 래퍼 안) ───────────────────── */
    'html:root[data-theme] body #biz-calc .sg5calc-sticky > .v531-tools {',
    '  display: flex; align-items: center; gap: 6px; margin: 2px 0 0; padding: 4px 0 1px;',
    '  border-top: 1px solid var(--sky-line, rgba(17,24,39,.08)); min-width: 0;',
    '}',
    'html:root[data-theme] body #biz-calc .v531-tools-l {',
    '  flex: 0 0 auto; font-size: 10.5px; font-weight: 800; letter-spacing: -.01em;',
    '  color: var(--sky-ink-3, #6b7a8d); padding-left: 2px;',
    '}',
    'html:root[data-theme] body #biz-calc .v531-tools-scroll {',
    '  flex: 1 1 auto; min-width: 0; display: flex; align-items: center; gap: 6px;',
    '  overflow-x: auto; overflow-y: hidden; -webkit-overflow-scrolling: touch;',
    '  scrollbar-width: none; padding: 1px 2px 2px; scroll-snap-type: x proximity;',
    '}',
    'html:root[data-theme] body #biz-calc .v531-tools-scroll::-webkit-scrollbar { display: none; }',
    'html:root[data-theme] body #biz-calc .v531-tool {',
    '  flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center;',
    '  min-height: 44px; padding: 0 13px; border-radius: 999px;',
    '  border: 1px solid var(--sky-line, rgba(17,24,39,.1)); background: var(--sky-card, #fff);',
    '  color: var(--sky-ink-2, #33415c); font-family: inherit; font-size: 12.5px; font-weight: 800;',
    '  letter-spacing: -.02em; line-height: 1; white-space: nowrap; cursor: pointer;',
    '  scroll-snap-align: start; -webkit-tap-highlight-color: transparent;',
    '  transition: transform .14s ease, background .14s ease;',
    '}',
    'html:root[data-theme] body #biz-calc .v531-tool:active { transform: scale(.96); }',
    'html:root[data-theme] body #biz-calc .v531-tool.is-on {',
    '  background: #191F28; border-color: #191F28; color: #fff;',
    '}',
    'html:root[data-theme="dark"] body #biz-calc .v531-tool {',
    '  background: #1B2027; border-color: #2A323B; color: #C7D0DA;',
    '}',
    'html:root[data-theme="dark"] body #biz-calc .v531-tool.is-on {',
    '  background: #E9EDF2; border-color: #E9EDF2; color: #12161C;',
    '}',
    'html:root[data-theme="dark"] body #biz-calc .v531-tools-l { color: #93a9c2; }',
    'html:root[data-theme="dark"] body #biz-calc .sg5calc-sticky > .v531-tools {',
    '  border-top-color: rgba(255,255,255,.09);',
    '}',

    /* ── ⑤ 도구 카드 요약 아코디언 ──────────────────────────────────────────── */
    'html:root[data-theme] body #biz-calc section.v531-acc { padding-bottom: 8px !important; }',
    'html:root[data-theme] body #biz-calc section.v531-acc > .v531-acc-sum {',
    '  display: block; margin: 2px 0 6px; padding: 9px 11px; border-radius: 12px;',
    '  background: var(--sky-card-3, #f2f4f6); color: var(--sky-ink-2, #33415c);',
    '  font-size: 12.5px; line-height: 1.55; font-weight: 700; letter-spacing: -.02em;',
    '  word-break: keep-all;',
    '}',
    'html:root[data-theme] body #biz-calc section.v531-acc > .v531-acc-sum b {',
    '  display: inline-block; margin-right: 5px; color: #0066D6; font-weight: 800;',
    '}',
    'html:root[data-theme] body #biz-calc section.v531-acc > .v531-acc-btn {',
    '  display: flex; align-items: center; justify-content: center; gap: 6px;',
    '  width: 100%; min-height: 44px; margin: 2px 0 2px; padding: 0 12px; border: 0;',
    '  border-radius: 12px; background: rgba(49,130,246,.07); color: #1F6FD0;',
    '  font-family: inherit; font-size: 13px; font-weight: 800; letter-spacing: -.01em;',
    '  cursor: pointer; -webkit-tap-highlight-color: transparent; touch-action: manipulation;',
    '}',
    'html:root[data-theme] body #biz-calc section.v531-acc > .v531-acc-btn:active { transform: scale(.99); }',
    'html:root[data-theme] body #biz-calc section.v531-acc > .v531-acc-btn i {',
    '  font-style: normal; font-size: 11px; line-height: 1;',
    '}',
    'html:root[data-theme="dark"] body #biz-calc section.v531-acc > .v531-acc-sum {',
    '  background: rgba(255,255,255,.05); color: #C7D0DA;',
    '}',
    'html:root[data-theme="dark"] body #biz-calc section.v531-acc > .v531-acc-sum b { color: #7FB4FF; }',
    'html:root[data-theme="dark"] body #biz-calc section.v531-acc > .v531-acc-btn {',
    '  background: rgba(90,160,255,.13); color: #7FB4FF;',
    '}',
    /* 접힘 상태 — 머리말(킥커·제목) + 한 줄 요약 + 펼치기 버튼만 남기고 몸통은 display:none.
       펼치면 요약은 숨기고 원래 설명(.section-desc)이 보인다. */
    'html:root[data-theme] body #biz-calc section.v531-acc:not(.v531-open) > *:not(.section-kicker):not(h2):not(.v531-acc-sum):not(.v531-acc-btn):not(style):not(script) {',
    '  display: none !important;',
    '}',
    'html:root[data-theme] body #biz-calc section.v531-acc.v531-open > .v531-acc-sum {',
    '  display: none !important;',
    '}',

    /* ── ⑥ 접기 토글 화살표 — 상태에 맞춰 ▾ / ▴ (회전 대신 글자 교체) ─────────── */
    'html:root[data-theme] body #biz-status .sg5f.sg5f-open > .sg5f-btn i { transform: none !important; }',

    /* ── ⑥ 히트맵 터치 피드백 · 연도별 합계 ─────────────────────────────────── */
    'html:root[data-theme] body #sg5ActivityHeatmap .v230-cell {',
    '  height: 24px !important; min-height: 24px !important; border-radius: 5px !important;',
    '  touch-action: manipulation; transition: transform .12s ease, box-shadow .12s ease;',
    '}',
    'html:root[data-theme] body #sg5ActivityHeatmap .v230-cell:active,',
    'html:root[data-theme] body #sg5ActivityHeatmap .v230-cell.is-tap {',
    '  transform: scale(.86); box-shadow: 0 0 0 2px rgba(22,136,240,.5); z-index: 3;',
    '}',
    'html:root[data-theme] body #sg5ActivityHeatmap .v230-cell.is-on {',
    '  box-shadow: 0 0 0 2px var(--v5-brand, #1688F0); z-index: 2;',
    '}',
    'html:root[data-theme] body #sg5ActivityHeatmap .v230-hmonth { font-size: .58rem !important; }',
    'html:root[data-theme] body #sg5ActivityHeatmap .v531-heat-hint {',
    '  margin: 6px 0 0; font-size: .62rem; font-weight: 700; line-height: 1.5;',
    '  color: var(--v5-sub, #54657c); letter-spacing: -.02em; word-break: keep-all;',
    '}',
    'html:root[data-theme] body #sg5ActivityHeatmap .v531-heat-years {',
    '  display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin-top: 8px;',
    '}',
    'html:root[data-theme] body #sg5ActivityHeatmap .v531-heat-years-l {',
    '  font-size: .58rem; font-weight: 800; color: var(--v5-sub, #54657c); margin-right: 2px;',
    '}',
    'html:root[data-theme] body #sg5ActivityHeatmap .v531-hy {',
    '  display: inline-flex; align-items: center; gap: 3px; padding: 2px 6px;',
    '  border-radius: 999px; background: var(--v5-soft, #f6f9fd);',
    '  border: 1px solid var(--v5-line, rgba(15,23,42,.1));',
    '  font-size: .58rem; font-weight: 800; color: var(--v5-sub, #54657c);',
    '  font-variant-numeric: tabular-nums; white-space: nowrap;',
    '}',
    'html:root[data-theme] body #sg5ActivityHeatmap .v531-hy b { color: var(--v5-ink, #0f172a); font-weight: 900; }'
  ].join('\n');

  function $(id) { return D.getElementById(id); }
  function qsa(sel, root) {
    try { return [].slice.call((root || D).querySelectorAll(sel)); } catch (e) { return []; }
  }
  function safe(fn) { try { return fn(); } catch (e) { try { console.warn('[v531]', e); } catch (e2) {} } }

  function injectCss() {
    var el = $('sg5V531Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V531Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== 'v531') {
      el.textContent = CSS;
      el.setAttribute('data-v', 'v531');
    }
  }

  /* ══ ①·② 정보 구조 + 레이아웃: 세부 탭 첫 자리 · 핀바 1곳(내 돈 계산) ══════ */
  function reorderBiz() {
    var pane = $('pane-biz');
    if (!pane) return;
    var nav = pane.querySelector(':scope > .v250-nav');
    if (nav && pane.firstElementChild !== nav) {
      pane.insertBefore(nav, pane.firstElementChild);
    }
    var calc = $('biz-calc');
    var pins = qsa('#pane-biz .v252-pinbar');
    for (var i = 1; i < pins.length; i++) {
      if (pins[i].parentNode) pins[i].parentNode.removeChild(pins[i]);
    }
    var pin = pins[0] || null;
    /* v360 buildCalcTabs 가 #sg5MyCond·sticky 래퍼를 나중에 끼워 넣어도, 핀바는
       #biz-calc 의 첫 자리(대표 위치 1곳)에 다시 앉힌다. */
    if (calc && pin && calc.firstElementChild !== pin) {
      calc.insertBefore(pin, calc.firstElementChild);
    }
    /* ② 중복 사본 안전망 — 같은 ID 섹션이 #pane-biz 안에 두 번 있으면 첫 것만 남긴다 */
    ['sg5Density', 'sg5LandMix', 'sg5SiteConditions', 'sg5Feasibility', 'sg5V230Info',
     'calc', 'sg5Tornado', 'sg5PaymentLedger', 'sg5MoveLoanBlockCheck', 'sg5MoveCountdown',
     'sg5LeaseLog', 'sun3d', 'scheduleCal'].forEach(function (id) {
      var dup = qsa('#pane-biz [id="' + id + '"]');
      for (var k = 1; k < dup.length; k++) {
        if (dup[k].parentNode) dup[k].parentNode.removeChild(dup[k]);
      }
    });
  }

  /* ══ ⑤ 도구 바로가기 칩 바 ══════════════════════════════════════════════════ */
  function ensureTools() {
    var wrap = D.querySelector('#biz-calc .sg5calc-sticky');
    if (!wrap) return;
    var bar = wrap.querySelector(':scope > .v531-tools');
    if (!bar) {
      bar = D.createElement('div');
      bar.className = 'v531-tools';
      bar.setAttribute('role', 'group');
      bar.setAttribute('aria-label', '자주 쓰는 도구 바로가기');
      bar.innerHTML = '<span class="v531-tools-l">도구</span><div class="v531-tools-scroll"></div>';
      var sc = bar.querySelector('.v531-tools-scroll');
      TOOLS.forEach(function (t) {
        var b = D.createElement('button');
        b.type = 'button';
        b.className = 'v531-tool';
        b.setAttribute('data-tool', t.id);
        b.setAttribute('aria-label', t.label + ' 바로가기');
        b.textContent = t.label;
        b.addEventListener('click', function (e) {
          e.preventDefault();
          jumpTool(t.id);
          try { if (W.SG5 && typeof W.SG5.haptic === 'function') W.SG5.haptic(); } catch (er) {}
        });
        sc.appendChild(b);
      });
      wrap.appendChild(bar);
    }
    markTool();
  }

  function currentPick() {
    /* 보이는(= hidden 아닌) 계산기 그룹의 칩 줄에서 지금 고른 계산기를 읽는다.
       각 그룹(sg5calc-pay/tax/loan/misc)에 칩 줄이 따로 있어, 문서 전체에서
       첫 .is-on 을 찾으면 숨은 그룹(항상 pay)의 선택이 먼저 잡힌다. */
    var panes = qsa('#biz-calc .sg5calc-pane');
    for (var i = 0; i < panes.length; i++) {
      if (panes[i].hidden) continue;
      var on = panes[i].querySelector('.sg5c2-pick button.is-on, .sg5c3-list button.is-on');
      if (on) return on.getAttribute('data-k') || '';
    }
    for (var j = 0; j < TOOLS.length; j++) {
      var sec = $(TOOLS[j].id);
      if (sec && !sec.hidden && !sec.classList.contains('sg5c2-off') && sec.getClientRects().length) return TOOLS[j].id;
    }
    return '';
  }

  function markTool() {
    var cur = currentPick();
    qsa('.v531-tool').forEach(function (b) {
      b.classList.toggle('is-on', !!cur && b.getAttribute('data-tool') === cur);
    });
  }

  function jumpTool(id) {
    var sub = D.querySelector('#pane-biz .rv-subtab[data-subtab="biz-calc"]');
    if (sub && !sub.classList.contains('is-active')) {
      try { sub.click(); } catch (e) {}
    }
    try { if (typeof W.sg5CalcReveal === 'function') W.sg5CalcReveal(id); } catch (e) {}
    setAcc(id, true);
    setTimeout(markTool, 60);
    setTimeout(function () { jumpToEl(id); }, 160);
    setTimeout(function () { jumpToEl(id); }, 650);
  }

  function jumpToEl(id) {
    var el = $(id);
    if (!el || el.getClientRects().length === 0) return;
    var hdr = D.querySelector('.rv-header');
    var nav = D.querySelector('#pane-biz > .v250-nav');
    var wrap = D.querySelector('#biz-calc .sg5calc-sticky');
    var off = (hdr ? hdr.getBoundingClientRect().height : 66)
      + (nav ? nav.getBoundingClientRect().height : 62)
      + (wrap ? wrap.getBoundingClientRect().height : 0) + 12;
    var y = Math.max(0, (W.pageYOffset || W.scrollY || 0) + el.getBoundingClientRect().top - off);
    try { W.scrollTo({ top: y, left: 0, behavior: 'instant' }); }
    catch (e) { try { W.scrollTo(0, y); } catch (e2) {} }
  }

  /* ══ ⑤ 요약 아코디언 ═══════════════════════════════════════════════════════ */
  function ensureAccordions() {
    TOOLS.forEach(function (t) {
      var sec = $(t.id);
      if (!sec || sec.__v531acc) return;
      sec.__v531acc = 1;
      sec.classList.add('v531-acc');
      var desc = sec.querySelector(':scope > .section-desc');
      var more = sec.querySelector(':scope > .ios-desc-more');
      var anchor = more || desc || sec.querySelector(':scope > h2') || sec.querySelector(':scope > .section-kicker');
      if (!anchor) return;
      var sum = D.createElement('div');
      sum.className = 'v531-acc-sum';
      sum.innerHTML = '<b>한 줄 요약</b>' + t.sum;
      var btn = D.createElement('button');
      btn.type = 'button';
      btn.className = 'v531-acc-btn';
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-controls', t.id + 'Body');
      btn.innerHTML = '<span>자세히 펼치기</span><i aria-hidden="true">▾</i>';
      btn.addEventListener('click', function () {
        setAcc(t.id, !sec.classList.contains('v531-open'));
        try { if (W.SG5 && typeof W.SG5.haptic === 'function') W.SG5.haptic(); } catch (er) {}
      });
      anchor.insertAdjacentElement('afterend', btn);
      anchor.insertAdjacentElement('afterend', sum);
      setAcc(t.id, false);
    });
  }

  function setAcc(id, open) {
    var sec = $(id);
    if (!sec || !sec.classList.contains('v531-acc')) return;
    sec.classList.toggle('v531-open', !!open);
    var btn = sec.querySelector(':scope > .v531-acc-btn');
    if (btn) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      var sp = btn.querySelector('span'), i = btn.querySelector('i');
      if (sp) sp.textContent = open ? '접기' : '자세히 펼치기';
      if (i) i.textContent = open ? '▴' : '▾';
    }
    if (open) {
      try { W.dispatchEvent(new Event('resize')); } catch (e) {}
    }
  }

  /* ══ ⑥ 접기 토글 화살표 동기화 ═════════════════════════════════════════════ */
  function syncFoldAffordance() {
    qsa('#biz-status > .sg5f').forEach(function (sec) {
      var btn = sec.querySelector(':scope > .sg5f-btn');
      if (!btn) return;
      var open = sec.classList.contains('sg5f-open');
      var i = btn.querySelector('i');
      if (i) {
        var ch = open ? '▴' : '▾';
        if (i.textContent !== ch) i.textContent = ch;
      }
      var want = open ? 'true' : 'false';
      if (btn.getAttribute('aria-expanded') !== want) btn.setAttribute('aria-expanded', want);
    });
  }

  /* ══ ⑥ 히트맵: 터치 피드백 + 연도별 합계 ═══════════════════════════════════ */
  function enhanceHeat() {
    var hm = $('sg5ActivityHeatmap');
    if (!hm || hm.__v531heat) return;
    var grid = hm.querySelector('.v230-heat');
    if (!grid) return;
    hm.__v531heat = 1;
    hm.classList.add('v531-heat');
    var cells = qsa('.v230-cell', grid);
    if (!cells.length) return;
    var sums = {}, order = [];
    cells.forEach(function (c) {
      var k = c.getAttribute('data-key') || '';
      var y = k.split('-')[0];
      if (!y) return;
      if (!(y in sums)) { sums[y] = 0; order.push(y); }
      sums[y] += Number(c.getAttribute('data-v')) || 0;
    });
    order.sort();
    var box = D.createElement('div');
    box.className = 'v531-heat-years';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', '연도별 사업 이벤트 합계');
    box.innerHTML = '<span class="v531-heat-years-l">연도별 합계</span>' + order.map(function (y) {
      return '<span class="v531-hy"><b>' + y + '</b> ' + sums[y] + '건</span>';
    }).join('');
    grid.insertAdjacentElement('afterend', box);
    var hint = D.createElement('p');
    hint.className = 'v531-heat-hint';
    hint.textContent = '칸을 누르면 그 달 기록이 아래에 나옵니다 · 붉은 점은 우리 구역 기록이 있는 달입니다.';
    box.insertAdjacentElement('afterend', hint);
    grid.addEventListener('pointerdown', function (e) {
      var c = e.target && e.target.closest ? e.target.closest('.v230-cell') : null;
      if (!c) return;
      c.classList.add('is-tap');
      setTimeout(function () { c.classList.remove('is-tap'); }, 380);
    });
  }

  /* ══ 여분: 홈 `≡ 목차` 잔존물 제거 안전망 ══════════════════════════════════ */
  function guardHomeToc() {
    qsa('#anQuick .v256-toc-home, #anQuick .v256-toc').forEach(function (el) {
      if (el.parentNode) el.parentNode.removeChild(el);
    });
  }

  var queued = 0;
  function runAll() {
    queued = 0;
    safe(injectCss);
    safe(reorderBiz);
    safe(ensureTools);
    safe(ensureAccordions);
    safe(syncFoldAffordance);
    safe(enhanceHeat);
    safe(guardHomeToc);
    safe(markTool);
  }
  function kick() {
    if (queued) return;
    queued = setTimeout(runAll, 60);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', runAll);
  runAll();
  [180, 500, 1100, 2200, 4200, 7500].forEach(function (ms) { setTimeout(runAll, ms); });

  /* 다른 모듈이 늦게 그려도 되맞춘다 */
  D.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('.rv-tab, .rv-subtab, .sg5f-btn, .sg5c2-pick button, .sg5c3-list button, .sg5calc-tabs button') : null;
    if (!t) return;
    setTimeout(kick, 30);
    setTimeout(kick, 500);
    setTimeout(kick, 1200);
  }, true);
  D.addEventListener('sg5:calcpick', function () { setTimeout(markTool, 30); setTimeout(markTool, 300); });

  try {
    if (W.MutationObserver) {
      var pane = $('pane-biz');
      if (pane) {
        new MutationObserver(function (muts) {
          for (var i = 0; i < muts.length; i++) {
            var t = muts[i].target;
            if (t === pane) { setTimeout(kick, 40); break; }
          }
        }).observe(pane, { childList: true });
      }
      var st = $('biz-status');
      if (st) {
        new MutationObserver(function () { setTimeout(function () { safe(syncFoldAffordance); }, 20); })
          .observe(st, { attributes: true, attributeFilter: ['class'], subtree: true, childList: true });
      }
      var hmHost = $('biz-calc');
      if (hmHost) {
        new MutationObserver(function () { setTimeout(function () { safe(enhanceHeat); safe(reorderBiz); }, 60); })
          .observe(hmHost, { childList: true, subtree: true });
      }
      var aq = $('anQuick');
      if (aq) {
        new MutationObserver(function () { setTimeout(function () { safe(guardHomeToc); }, 20); })
          .observe(aq, { childList: true, subtree: true });
      }
    }
  } catch (e) {}

  W.__sg5V531 = { runAll: runAll, jumpTool: jumpTool, setAcc: setAcc, TOOLS: TOOLS };
})();
