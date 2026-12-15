/* ══════════════════════════════════════════════════════════════════════════
   v383 · UI/UX 6대 관점 전수 개선 (정보 구조 · 내비게이션 · 레이아웃 ·
          사용성 · 동선 · 어포던스)
   ──────────────────────────────────────────────────────────────────────────
   ① 정보 구조 — 소통 탭 첫 진입 = 사랑방. 사랑방(커뮤니티·동행 사랑방) /
      Q&A(질문·관리자 답변함) / 출석·퀴즈 / 자료실 / 투표 / FAQ 로 역할을 가른다.
      (패널 분리는 index.html 마크업에서 했고, 여기서는 첫 진입 상태와
       글쓰기 버튼이 사랑방에서만 뜨도록 맞춘다. 딥링크·해시·검색은 그대로.)
   ② 내비게이션 — 상단 고정 배너(#v226Banner)가 서브탭 바를 덮지 않게
      (실제 계산은 js/sg5-v226.js 안에서 바 아래로 내려가도록 고쳤다).
   ③ 동선 — 홈 진입로의 위계·간격을 다듬고(상황 칩에 이름표, 중복 설명 축약),
      홈 '오늘의 신문 26건 › 전체'로 넘어온 화면 위에 '홈 › 시세·뉴스 › 뉴스·속보'
      맥락 줄을 둔다.
   ④ 어포던스 — 화면 이동은 ›, 같은 자리 펼침은 ▾/▴ 로 통일.
   ⑤ 사용성 — 44×44px 아래로 남은 터치 영역(처음 안내 다시 하기 · 더보기).
   ⑥ 레이아웃/사용성 — 사업 현황 '전체 펼치기/접기' 라벨을 카드 상태와 연동
      (js/sg5-v381-bizfold.js 안에서 카드 토글마다 다시 맞춘다).
   ─ 기존 기능·딥링크·스크롤 복원·디자인 톤은 건드리지 않는다.
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var D = document, W = window;

  function $(id) { return D.getElementById(id); }
  function qs(s, r) { try { return (r || D).querySelector(s); } catch (e) { return null; } }
  function qsa(s, r) { try { return [].slice.call((r || D).querySelectorAll(s)); } catch (e) { return []; } }

  /* ══════════════════════════════════════════════════════════════════════
     스타일
     ══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* ── ③ 홈 위계: 블록 사이 숨통 ─────────────────────────────── */
    '#pane-home #sg5HomeTop{margin-bottom:14px;}',
    '#pane-home .an-quick{margin-top:2px;margin-bottom:6px;}',
    '#pane-home #sg5RankBar{margin:16px 2px 8px;}',
    '#pane-home #sg5AsmEntry{margin:0 2px 16px;}',
    '#pane-home #sg5HomeMore{margin-top:2px;}',
    /* 상황 칩 줄에 이름표 — 뉴스 카드에 딸린 줄처럼 보이지 않게.
       (v358 이 숨겨 둔 상황 바로가기 제목(.v226-h2)을 작은 이름표로 되살린다) */
    '#pane-home #sg5TopHubSlot #sg5QuickSituationHub > .v226-h2,',
    '#pane-home .sg5-cap-h{display:flex !important;align-items:center;gap:5px;',
    '  margin:12px 2px 2px !important;padding:0 !important;',
    '  font-family:inherit !important;font-size:11px !important;font-weight:700 !important;line-height:1.3 !important;',
    '  letter-spacing:.02em !important;color:#8B95A1 !important;background:none !important;border:0 !important;}',
    'html[data-theme="dark"] #pane-home #sg5TopHubSlot #sg5QuickSituationHub > .v226-h2,',
    'html[data-theme="dark"] #pane-home .sg5-cap-h{color:#8C99AB !important;}',
    '#pane-home #sg5TopHubSlot #sg5QuickSituationHub > .v226-h2::before,',
    '#pane-home .sg5-cap-h::before{content:"";width:3px;height:11px;border-radius:2px;background:#3182F6;opacity:.55;flex:0 0 3px;}',

    /* ── ④ 펼침(▾)과 이동(›) 구분 ──────────────────────────────── */
    '.sg5hm-t .chev{display:inline-block;font-size:11px;opacity:.7;transition:transform .2s ease;}',
    '.sg5hm-t[aria-expanded="true"] .chev{transform:rotate(180deg);}',
    '.v220-admin b{display:inline-block;transition:transform .2s ease;}',
    '.v220-admin[aria-expanded="true"] b{transform:rotate(180deg);}',

    /* ── ③ 뉴스 맥락 줄 (홈 › 시세·뉴스 › 뉴스·속보) ─────────────── */
    '#news > .sg5-crumb{display:flex;align-items:center;flex-wrap:wrap;margin:0 0 8px !important;',
    '  padding:0 !important;height:34px;font-family:inherit !important;letter-spacing:-.01em !important;}',
    '#news > .sg5-crumb > *{font-size:11.5px !important;line-height:1 !important;font-weight:700 !important;}',
    '#news > .sg5-crumb i{font-style:normal !important;font-weight:400 !important;opacity:.42;margin:0 3px;',
    '  color:#8B95A1 !important;transform:translateY(-.5px);}',
    '#news > .sg5-crumb span{color:#6B7684 !important;}',
    'html[data-theme="dark"] #news > .sg5-crumb span{color:#B9C4D4 !important;}',
    '#news > .sg5-crumb b{color:#1B64DA !important;font-weight:800 !important;}',
    'html[data-theme="dark"] #news > .sg5-crumb b{color:#7FB4FF !important;}',
    '#news > .sg5-crumb .sg5-crumb-h{position:relative;display:inline-flex;align-items:center;gap:3px;',
    '  min-height:32px;margin:0;padding:0 1px;border:0;background:none !important;',
    '  font-family:inherit !important;font-size:11.5px !important;font-weight:700 !important;',
    '  line-height:1 !important;color:#6B7684 !important;cursor:pointer;-webkit-tap-highlight-color:transparent;}',
    '#news > .sg5-crumb .sg5-crumb-h::before{content:"⌂";font-size:12px !important;line-height:1;opacity:.75;}',
    '#news > .sg5-crumb .sg5-crumb-h::after{content:"";position:absolute;left:50%;top:50%;',
    '  width:44px;height:44px;transform:translate(-50%,-50%);border-radius:12px;}',
    '#news > .sg5-crumb .sg5-crumb-h:active{opacity:.55;}',
    'html[data-theme="dark"] #news > .sg5-crumb .sg5-crumb-h{color:#B9C4D4 !important;}',
    'html[data-theme="dark"] #news > .sg5-crumb i{color:#8C99AB !important;}',

    /* ── ⑤ 남은 작은 터치 영역 ─────────────────────────────────── */
    '.v185-linkbtn.sg5-min11{position:relative;min-height:30px;padding:0 4px;}',
    '.v185-linkbtn.sg5-min11::after{content:"";position:absolute;left:0;right:0;top:50%;height:44px;',
    '  transform:translateY(-50%);}',
    '.ios-desc-more.sg5-hit{min-width:44px;min-height:44px;display:inline-flex;align-items:center;}',

    /* ── ① 소통 서브탭 — 다크에서도 '지금 이 칸'이 보이게 (v379 다크 규칙이
       선택 칩의 바탕까지 덮어 글자가 배경에 묻히던 것) ───────────────── */
    ':root[data-theme="dark"] .sg5-uni-t.is-active{background:linear-gradient(135deg,#0EA5E9,#0284C7) !important;',
    '  border-color:transparent !important;color:#fff !important;box-shadow:0 6px 14px rgba(0,0,0,.4);}',

    /* ── ① 글쓰기 버튼은 사랑방에서만 (Q&A·출석에서는 커뮤니티 글쓰기가 아니다) ── */
    'body[data-rv-tab="lounge"][data-sg5sub]:not([data-sg5sub="lng-sarang"]) .sg5cm-fab{display:none !important;}',

    '@media (prefers-reduced-motion: reduce){.sg5hm-t .chev,.v220-admin b{transition:none;}}'
  ];

  function injectCss() {
    if (D.getElementById('sg5V383Css')) return;
    var st = D.createElement('style');
    st.id = 'sg5V383Css';
    st.textContent = CSS.join('\n');
    (D.head || D.documentElement).appendChild(st);
  }

  /* ══════════════════════════════════════════════════════════════════════
     ① 소통 — 첫 진입은 사랑방, 지금 서브패널을 body 에 남긴다
     ══════════════════════════════════════════════════════════════════════ */
  var FIRST_SUB = 'lng-sarang';

  function activeSubId() {
    var pane = qs('.rv-pane.is-active');
    if (!pane) return '';
    var act = qsa('.rv-subpane.is-active', pane);
    return act.length ? act[0].id : '';
  }

  function trackSub() {
    var id = activeSubId();
    var b = D.body;
    if (!b) return;
    if (id && b.getAttribute('data-sg5sub') !== id) b.setAttribute('data-sg5sub', id);
    else if (!id && b.hasAttribute('data-sg5sub')) b.removeAttribute('data-sg5sub');
  }

  /* 이번 판 한 번만 — 예전에 Q&A 로 저장된 기기도 첫 진입을 사랑방으로 맞춘다.
     (해시로 특정 글·질문에 들어온 경우는 그 자리를 그대로 둔다) */
  var MIG_KEY = 'sg5_v383_sarang_v1';
  function firstSarang() {
    try { if (localStorage.getItem(MIG_KEY) === '1') return; } catch (e) {}
    if (location.hash && location.hash.length > 1) {
      try { localStorage.setItem(MIG_KEY, '1'); } catch (e) {}
      return;
    }
    if (typeof W.rvShowSub === 'function') {
      try { W.rvShowSub(FIRST_SUB, { scroll: false, restoring: true }); } catch (e) {}
    }
    try { localStorage.setItem(MIG_KEY, '1'); } catch (e) {}
  }

  /* ══════════════════════════════════════════════════════════════════════
     ③ 홈 — 상황 칩 이름표 · 중복 설명 축약
     ══════════════════════════════════════════════════════════════════════ */
  function homeCaption() {
    var hub = $('sg5QuickSituationHub');
    if (!hub) return;
    /* 사이트가 이미 가진 제목을 이름표로 되살린다(같은 글자를 두 번 만들지 않는다).
       다른 모듈이 글자 크기를 인라인으로 덮어쓰므로 여기서 한 번 더 못 박는다. */
    var h2 = qs(':scope > .v226-h2', hub);
    if (h2) {
      try {
        h2.style.setProperty('font-size', '11px', 'important');
        h2.style.setProperty('font-weight', '700', 'important');
        h2.style.setProperty('line-height', '1.3', 'important');
        h2.style.setProperty('letter-spacing', '.02em', 'important');
        h2.style.setProperty('margin', '12px 2px 2px', 'important');
        h2.style.setProperty('padding', '0', 'important');
      } catch (e) {}
    }
    if (h2) return;
    var chips = qs('.v226-chips', hub);
    if (!chips || !chips.parentNode) return;
    if (hub.querySelector('.sg5-cap-h')) return;
    var cap = D.createElement('div');
    cap.className = 'sg5-cap-h';
    cap.setAttribute('aria-hidden', 'true');
    cap.textContent = '상황 바로가기';
    hub.insertBefore(cap, chips);
  }

  function trimCopy() {
    var em = qs('#sg5HomeMoreBtn .b em');
    if (em && /7장|7카드/.test(em.textContent || '')) em.textContent = '핵심 수치 · 상황별 해결 · 현황';
  }

  /* ══════════════════════════════════════════════════════════════════════
     ④ 화면 이동 › / 같은 자리 펼침 ▾
     ══════════════════════════════════════════════════════════════════════ */
  function fixChevrons() {
    /* 홈 '내 돈·내 상황 더 보기' — 같은 자리에서 펼쳐지는 아코디언 */
    var hm = $('sg5HomeMoreBtn');
    if (hm) {
      var c = qs('.chev', hm);
      if (c && (c.textContent || '').trim() !== '▾') c.textContent = '▾';
      if (!hm.hasAttribute('aria-expanded')) hm.setAttribute('aria-expanded', 'false');
    }
    /* MY BOX '관리' — 같은 자리에서 펼친다 */
    var adm = $('v220Manage');
    if (adm) {
      var b = qs('b', adm);
      if (b && (b.textContent || '').trim() !== '▾') b.textContent = '▾';
    }
  }

  /* ══════════════════════════════════════════════════════════════════════
     ③ 뉴스 — 지금 어디에 있는지 (홈 › 시세·뉴스 › 뉴스·속보)
     ══════════════════════════════════════════════════════════════════════ */
  function newsCrumb() {
    var news = $('news');
    if (!news) return;
    if (qs('.sg5-crumb', news)) return;
    var nav = D.createElement('nav');
    nav.className = 'sg5-crumb';
    nav.setAttribute('aria-label', '지금 보는 곳');
    nav.innerHTML = '<button type="button" class="sg5-crumb-h" data-sg5crumb="home">홈</button>'
      + '<i aria-hidden="true">›</i><span>시세·뉴스</span>'
      + '<i aria-hidden="true">›</i><b aria-current="location">뉴스·속보</b>';
    nav.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-sg5crumb="home"]') : null;
      if (!t) return;
      try { if (navigator.vibrate) navigator.vibrate(4); } catch (err) {}
      if (typeof W.rvShowTab === 'function') W.rvShowTab('home', {});
    });
    news.insertBefore(nav, news.firstChild);
  }

  /* ══════════════════════════════════════════════════════════════════════
     실행 · 재시도
     ══════════════════════════════════════════════════════════════════════ */
  function pass() {
    try { homeCaption(); } catch (e) {}
    try { trimCopy(); } catch (e) {}
    try { fixChevrons(); } catch (e) {}
    try { newsCrumb(); } catch (e) {}
    try { trackSub(); } catch (e) {}
  }

  function wrapNav() {
    ['rvShowTab', 'rvShowSub'].forEach(function (name) {
      var f = W[name];
      if (typeof f !== 'function' || f.__v383uiux6) return;
      var wrapped = function () {
        var out = f.apply(this, arguments);
        setTimeout(pass, 40);
        setTimeout(pass, 260);
        return out;
      };
      wrapped.__v383uiux6 = 1;
      try { W[name] = wrapped; } catch (e) {}
    });
  }

  function boot() {
    injectCss();
    wrapNav();
    try { firstSarang(); } catch (e) {}
    pass();
    [300, 900, 1800, 3200, 6000].forEach(function (ms) { setTimeout(pass, ms); });
    /* 다른 모듈이 홈·뉴스 블록을 다시 그려도 한 번 더 맞춘다(가볍게) */
    var mo = 0;
    try {
      var obs = new MutationObserver(function () {
        if (mo) return;
        mo = setTimeout(function () { mo = 0; pass(); }, 220);
      });
      var home = $('pane-home'), news = $('news');
      if (home) obs.observe(home, { childList: true, subtree: false });
      if (news) obs.observe(news, { childList: true, subtree: false });
    } catch (e) {}
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
