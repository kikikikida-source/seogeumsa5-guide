/* ============================================================================
   v544 — 홈 전면 재배치 (재개발닷컴형)
   ────────────────────────────────────────────────────────────────────────────
   위 → 아래
     ① 상단 헤더·검색 (그대로)
     ② 1줄 속보 티커 (#sg5TickerBar → 44px 컴팩트 필)
     ③ 히어로 분할 그리드 — 왼쪽 세로 큰 '지도' 카드 + 오른쪽 4×2 핵심 아이콘 8개
     ④ 보조 6아이콘 1줄 — 사랑방 · Q&A · 일정 · 4컷 만화 · 연락 · 전체 메뉴
     ⑤ 내 리포트 (#myReport · 기능 그대로) + 다음 일정 D-day 2칸 (#sg5TopSchedule)
     ⑥ 미리보기 피드 — 소통·사랑방 / 고시·공고·자료실 / 오늘의 신문 /
        시세·실거래 / 재개발 스터디 / 상황 바로가기 / 인기 순위
     ⑦ 입지·도보·경사 (#location · #walkCommute) · 학군 (#schoolLife)
     ⑧ 연락 (#sg5ContactCard) · 총회 모드 · 더 보기 · 반응 바
   ─ 원칙
     · 기존 블록은 지우지 않는다 — 자리만 옮긴다. 모든 이동은 기존
       sg5JumpTo / sg5OpenMap / sg5OpenAllMenu / openNewsModal / openAptModal 를
       그대로 호출한다(새 이동 경로를 만들지 않는다).
     · 데이터는 화면의 실제 값에서 읽는다(사랑방 sg5CommunityTop, 고시·공문
       타임라인·자료실 카드, _SG5_NEWS_ALL_SECTIONS, #dlFeed 실거래,
       data/market-trades.json). 없으면 깨끗한 안내로 대신한다.
     · 다른 모듈(v358·v504 등)이 블록을 제자리로 되돌려도 한 프레임 안에
       다시 이 배치로 맞춘다(MutationObserver + 짧은 재시도).
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5HomeV544) return;
  window.__sg5HomeV544 = 1;

  var D = document, W = window;
  var LAW_URL = 'https://kikikikida-source.github.io/seogeumsa5-law/';
  var applying = false, moTimer = 0, paintTimer = 0;
  var state = { comm: 'latest', docs: 'gosi', market: 'deal' };
  var marketCache = null, marketLoading = false, marketFailed = false;

  function $(id) { return D.getElementById(id); }
  function qs(s, r) { try { return (r || D).querySelector(s); } catch (e) { return null; } }
  function qsa(s, r) { try { return [].slice.call((r || D).querySelectorAll(s)); } catch (e) { return []; } }
  function txt(n) { return n ? String(n.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function clampStr(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n) + '…' : s; }
  function ico(name) { return '<svg class="ic" aria-hidden="true" focusable="false"><use href="#' + name + '"></use></svg>'; }

  /* ── 스타일 ─────────────────────────────────────────────────────────── */
  var CSS = `
/* v544 · 재개발닷컴형 홈 */
:root{--v544-line:#EEF1F4;--v544-chip-bg:#F2F4F6;--v544-chip-fg:#374151;--v544-chip-on-bg:#1F2937;--v544-chip-on-fg:#FFFFFF;--v544-link:#0B5FBD;--v544-dim:#5B6675;--v544-sub:#4E5968;}
:root[data-theme="dark"]{--v544-line:#262D35;--v544-chip-bg:#232B33;--v544-chip-fg:#D5DEE9;--v544-chip-on-bg:#9CC8FF;--v544-chip-on-fg:#0B1220;--v544-link:#9CC8FF;--v544-dim:#A7B2BF;--v544-sub:#B7C0CB;}

/* ② 홈 상단 카드 */
:root[data-theme] #pane-home > #sg5HomeTop.sg5top{margin:-10px 0 10px !important;padding:10px 12px 12px !important;border-radius:16px !important;box-shadow:var(--sky-shadow-sm);background:var(--sky-card);}
#sg5HomeTop > #sg5TopTickerSlot{margin:0 0 8px;}
:root[data-theme] #sg5HomeTop #sg5TickerBar{min-height:44px;margin:0;padding:0 12px;border-radius:999px;border:1px solid var(--sky-line);box-shadow:none;background:var(--sky-card);}
:root[data-theme] #sg5HomeTop #sg5TickerBar .sg5tk-live{min-height:22px;}

/* ③ 히어로 분할 그리드 */
#v544Hero{display:grid;grid-template-columns:clamp(96px,27vw,112px) minmax(0,1fr);gap:10px;align-items:stretch;margin:0 0 8px;}
.v544-map{position:relative;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;min-height:150px;height:100%;width:100%;padding:12px 11px 11px;border:0;border-radius:18px;cursor:pointer;text-align:left;font-family:inherit;color:#FFFFFF;background:linear-gradient(160deg,#1D4ED8 0%,#1549B8 48%,#0B5FBD 100%);box-shadow:0 8px 20px rgba(29,78,216,.28);-webkit-tap-highlight-color:transparent;}
.v544-map:active{transform:scale(.985);}
.v544-map-k{position:relative;z-index:1;font-size:15px;font-weight:900;letter-spacing:-.03em;line-height:1.1;color:#FFFFFF;}
.v544-map-pin{position:absolute;left:50%;top:41%;transform:translate(-50%,-50%);display:inline-flex;align-items:center;justify-content:center;width:46px;height:46px;border-radius:50%;background:rgba(255,255,255,.18);}
.v544-map-pin svg{width:26px;height:26px;color:#FFFFFF;display:block;}
.v544-map-ft{position:relative;z-index:1;display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0;}
.v544-map-cnt{font-size:11px;font-weight:800;letter-spacing:-.02em;line-height:1.25;color:#EAF2FF;white-space:nowrap;}
.v544-map-go{font-size:11px;font-weight:800;letter-spacing:-.01em;line-height:1.1;color:#EAF2FF;white-space:nowrap;}
.v544-map-go i{font-style:normal;font-weight:900;margin-left:1px;}
.v544-his{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:1fr;gap:4px 2px;align-items:stretch;}
.v544-hi{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:4px;min-width:44px;min-height:44px;padding:0;border:0;background:transparent;font-family:inherit;cursor:pointer;text-decoration:none;-webkit-tap-highlight-color:transparent;}
.v544-hi:active .v544-ic,.v544-q6i:active .v544-ic{transform:scale(.94);}
.v544-hi-l{display:flex;align-items:flex-start;justify-content:center;min-height:26px;width:100%;font-size:11px;font-weight:800;letter-spacing:-.04em;line-height:1.18;color:var(--sky-ink);text-align:center;word-break:keep-all;}
.v544-ic{width:44px;height:44px;border-radius:14px;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;transition:transform .12s ease;}
.v544-ic > svg{width:22px;height:22px;display:block;}

/* ④ 보조 6아이콘 */
#v544Quick6{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:2px;margin:0;padding:8px 0 0;border-top:1px solid var(--sky-line-2);}
.v544-q6i{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:4px;min-width:44px;min-height:44px;padding:0;border:0;background:transparent;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;}
.v544-q6i b{font-size:11px;font-weight:800;letter-spacing:-.04em;line-height:1.2;color:var(--sky-ink);white-space:nowrap;}

/* ⑤ 미리보기 피드 섹션 (흰 카드) */
:root[data-theme] .rv-pane > section.section.v544-sec{margin:0 0 10px;padding:12px 14px 4px;border-radius:16px;background:var(--sky-card);border:1px solid var(--sky-line);box-shadow:var(--sky-shadow-sm);}
.v544-sh{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;}
.v544-sh-t{display:inline-flex;align-items:center;gap:4px;min-height:44px;padding:0;border:0;background:transparent;font-family:inherit;font-size:17px;font-weight:900;letter-spacing:-.04em;line-height:1.2;color:var(--sky-ink);cursor:pointer;text-align:left;}
.v544-sh-t i{font-style:normal;font-weight:800;font-size:15px;color:var(--v544-dim);transform:translateY(-1px);}
.v544-sh-static{cursor:default;}
.v544-sh-c{font-size:11px;font-weight:800;letter-spacing:-.01em;color:var(--v544-dim);white-space:nowrap;}
.v544-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 4px;}
.v544-chip{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 14px;border:0;border-radius:999px;background:var(--v544-chip-bg);color:var(--v544-chip-fg);font-family:inherit;font-size:13px;font-weight:800;letter-spacing:-.03em;line-height:1.1;cursor:pointer;-webkit-tap-highlight-color:transparent;}
.v544-chip.is-on{background:var(--v544-chip-on-bg);color:var(--v544-chip-on-fg);}
.v544-list{display:flex;flex-direction:column;}
.v544-li{display:flex;align-items:flex-start;gap:10px;width:100%;min-height:44px;padding:10px 0;border:0;border-top:1px solid var(--v544-line);background:transparent;text-align:left;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;}
.v544-li:first-child{border-top:0;}
.v544-li-b{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px;}
.v544-li-k{font-size:11px;font-weight:800;letter-spacing:-.01em;line-height:1.35;color:var(--v544-dim);word-break:keep-all;}
.v544-li-k.v544-k1{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.v544-li-t{font-size:15px;font-weight:800;letter-spacing:-.03em;line-height:1.36;color:var(--sky-ink);word-break:keep-all;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}
.v544-li-d{font-size:13px;font-weight:500;letter-spacing:-.02em;line-height:1.45;color:var(--v544-sub);word-break:keep-all;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}
.v544-li-r{flex:0 0 auto;font-size:15px;font-weight:900;letter-spacing:-.03em;line-height:1.36;color:var(--sky-ink);white-space:nowrap;font-variant-numeric:tabular-nums;}
.v544-thumb{flex:0 0 auto;width:72px;height:72px;border-radius:12px;object-fit:cover;background:var(--sky-card-2);display:block;margin-top:2px;}
.v544-note{display:flex;flex-direction:column;gap:6px;padding:10px 0 8px;border-top:1px solid var(--v544-line);font-size:13px;font-weight:600;line-height:1.5;color:var(--v544-sub);word-break:keep-all;}
.v544-note:first-child{border-top:0;}
.v544-note b{font-size:13px;font-weight:900;color:var(--sky-ink);}
.v544-note-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:2px;}
.v544-more{display:flex;align-items:center;justify-content:center;gap:4px;width:100%;min-height:44px;margin-top:2px;padding:0;border:0;border-top:1px solid var(--v544-line);background:transparent;font-family:inherit;font-size:13px;font-weight:800;letter-spacing:-.02em;color:var(--v544-link);cursor:pointer;}
.v544-more i{font-style:normal;font-weight:900;}

/* ⑥ 재개발 스터디 칩 묶음 */
.v544-study-g{padding:2px 0 4px;}
.v544-study-g + .v544-study-g{border-top:1px solid var(--v544-line);}
.v544-study-h{margin:8px 0 2px;font-size:11px;font-weight:800;letter-spacing:-.01em;line-height:1.3;color:var(--v544-dim);}
.v544-study-cs{display:flex;flex-wrap:wrap;gap:6px;padding:2px 0 6px;}

/* ⑤ 내 리포트 래퍼 · 나머지 기존 블록 여백 */
#v544SecMy{margin:0 0 10px;}
#v544SecMy > .v544-plain-h{display:flex;align-items:center;justify-content:space-between;padding:0 4px;min-height:44px;}
#v544SecMy > .v544-plain-h .v544-sh-t{font-size:17px;}
#v544MySlot #myReport{margin:0 0 8px;}
#v544SchedSlot #sg5TopSchedule{margin:0;}
#pane-home #sg5TopHubSlot{margin:0 0 10px;}
#pane-home #sg5RankBar{margin:2px 2px 10px;}
#pane-home #sg5AsmEntry{margin:0 2px 10px;}
.sg5-hide-v544{display:none !important;}

@media (max-width:380px){
  #v544Hero{grid-template-columns:100px minmax(0,1fr);gap:8px;}
  .v544-map{padding:11px 10px 10px;}
  .v544-map-cnt{letter-spacing:-.03em;}
  .v544-hi-l{letter-spacing:-.05em;}
}
@media (prefers-reduced-motion:reduce){.v544-ic{transition:none;}}
`;
  function injectCss() {
    if ($('sg5V544HomeCss')) return;
    var st = D.createElement('style');
    st.id = 'sg5V544HomeCss';
    st.textContent = CSS;
    (D.head || D.documentElement).appendChild(st);
  }

  /* ── 히어로 8아이콘 · 보조 6아이콘 정의 ─────────────────────────────── */
  var HERO8 = [
    { go: 'calc', label: '내 돈 계산', icon: 'i-calc', c: 'q-b', aria: '내 돈 계산 — 분담금·세금·이주비 계산기 열기' },
    { go: 'progress', label: '사업 현황', icon: 'i-v488-progress', c: 'q-s', aria: '사업 현황 — 사업 단계와 일정 보기' },
    { go: 'news', label: '오늘의 신문', icon: 'i-news', c: 'q-b', aria: '오늘의 신문 — 오늘 지면 보기' },
    { go: 'docTimeline', label: '고시·공고', icon: 'i-scroll', c: 'q-o', aria: '고시·공고 — 고시·공문 수치 타임라인 보기' },
    { go: 'daily', label: '실거래가', icon: 'i-v488-daily', c: 'q-p', aria: '실거래가 — 금정구·비교 단지 실거래 보기' },
    { go: 'bigdata', label: '분양·<wbr>빅데이터', plain: '분양·빅데이터', icon: 'i-v488-bigdata', c: 'q-g', aria: '분양·빅데이터 — 부산 수요·입주 분석 보기' },
    { go: 'archive', label: '자료실', icon: 'i-folder', c: 'q-v', aria: '자료실 — 설계·인허가 자료와 회의록 보기' },
    { go: 'law', label: '법전', icon: 'i-book-open', c: 'q-s', aria: '서금사5구역 법전 — 정관·도정법·조례 새 창에서 열기', href: LAW_URL }
  ];
  var QUICK6 = [
    { go: 'comments', label: '사랑방', icon: 'i-chat', c: 'q-v', aria: '사랑방 — 조합원 커뮤니티 열기' },
    { go: 'sg5QaBox', label: 'Q&A', icon: 'i-help', c: 'q-o', aria: 'Q&A — 질문·관리자 답변함 열기' },
    { go: 'scheduleCal', label: '일정', icon: 'i-calendar', c: 'q-b', aria: '일정 — 주요 일정 캘린더 열기' },
    { go: 'comic', label: '4컷 만화', icon: 'i-sparkle', c: 'q-p', aria: '오늘의 재개발 4컷 만화 크게 보기' },
    { go: 'sg5ContactCard', label: '연락', icon: 'i-phone', c: 'q-g', aria: '연락 — 사랑방·조합사무실 전화·지도 보기' },
    { go: 'allmenu', label: '전체 메뉴', icon: 'i-summary', c: 'q-s', aria: '전체 메뉴 열기' }
  ];

  var STUDY = [
    { g: '계산', items: [
      ['분담금 계산', 'calc'], ['소득×평형', 'sg5IncomeMatrix'], ['권리가액 가늠', 'rightValueCalc'],
      ['세금 1분 진단', 'taxDiagnosis'], ['취득·양도세 계산', 'taxCalc'], ['이주비 한도', 'moveLoanCalc'],
      ['DSR 계산기', 'loanDsrCalc'], ['공동명의 설계', 'sg5JointOwnerCalc'], ['안전마진 비교', 'safetyMargin'],
      ['상가 계산', 'sg5StoreOwnerCalc'], ['세입자 몫', 'sg5TenantComp']
    ] },
    { g: '사업', items: [
      ['사업 단계', 'progress'], ['사업 지연 비용', 'delay'], ['추진 연대기', 'timeline'],
      ['단지·설계변경', 'design'], ['쟁점 팩트체크', 'facts'], ['조합원 권리', 'rights'],
      ['공문 수치 타임라인', 'docTimeline'], ['주요 일정 캘린더', 'scheduleCal']
    ] },
    { g: '자료', items: [
      ['용어사전', 'glossary'], ['1분 재개발상식', 'lesson'], ['자료실·PDF', 'archive'],
      ['부산 강의', 'busanEdu'], ['총회·서면결의', 'v4meeting'], ['조합원 투표', 'v4poll']
    ] },
    { g: '소통', items: [
      ['자주 묻는 질문', 'faq'], ['Q&A 답변함', 'sg5QaBox'], ['조합원 의견', 'comments'],
      ['출석체크표', 'attendance'], ['건강 OX 퀴즈', 'loungeHealthQuiz'], ['만세력·운세', 'fortune']
    ] }
  ];

  function hiHtml(it) {
    var inner = '<span class="v544-ic ' + it.c + '" aria-hidden="true">' + ico(it.icon) + '</span>' +
      '<b class="v544-hi-l">' + (it.label || esc(it.plain || '')) + '</b>';
    if (it.href) {
      return '<a class="v544-hi" href="' + esc(it.href) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(it.aria) + '">' + inner + '</a>';
    }
    return '<button type="button" class="v544-hi" data-v544-go="' + esc(it.go) + '" aria-label="' + esc(it.aria) + '">' + inner + '</button>';
  }

  function buildHero() {
    var el = D.createElement('div');
    el.id = 'v544Hero';
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', '핵심 바로가기 — 통합 지도와 8개 메뉴');
    var cnt = txt($('umCount')) || '385곳 · 경계 240';
    el.innerHTML =
      '<button type="button" class="v544-map" id="v544MapCard" data-v544-go="map" aria-label="통합 지도 전체화면으로 열기 — ' + esc(cnt) + '">' +
        '<span class="v544-map-k">지도</span>' +
        '<span class="v544-map-pin" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 21.4s6.8-6.1 6.8-11.3a6.8 6.8 0 1 0-13.6 0C5.2 15.3 12 21.4 12 21.4Z"/><circle cx="12" cy="10" r="2.5"/></svg></span>' +
        '<span class="v544-map-ft"><span class="v544-map-cnt" id="v544MapCnt">' + esc(cnt) + '</span>' +
        '<span class="v544-map-go">전체화면 열기<i aria-hidden="true">›</i></span></span>' +
      '</button>' +
      '<div class="v544-his" role="group" aria-label="주요 메뉴 8개">' + HERO8.map(hiHtml).join('') + '</div>';
    return el;
  }

  function buildQuick6() {
    var el = D.createElement('div');
    el.id = 'v544Quick6';
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', '빠른 메뉴 6개');
    el.innerHTML = QUICK6.map(function (it) {
      return '<button type="button" class="v544-q6i" data-v544-go="' + esc(it.go) + '" aria-label="' + esc(it.aria) + '">' +
        '<span class="v544-ic ' + it.c + '" aria-hidden="true">' + ico(it.icon) + '</span><b>' + esc(it.label) + '</b></button>';
    }).join('');
    return el;
  }

  /* ── 섹션 껍데기 ─────────────────────────────────────────────────────── */
  function chipHtml(ns, val, label, on) {
    return '<button type="button" class="v544-chip' + (on ? ' is-on' : '') + '" aria-pressed="' + (on ? 'true' : 'false') +
      '" data-v544-tab="' + ns + ':' + val + '">' + label + '</button>';
  }
  function moreHtml(go, label) {
    return '<button type="button" class="v544-more" data-v544-go="' + esc(go) + '">' + label + ' <i aria-hidden="true">›</i></button>';
  }

  function buildSections() {
    var pane = $('pane-home');
    if (!pane) return;

    if (!$('v544SecMy')) {
      var my = D.createElement('div');
      my.id = 'v544SecMy';
      my.innerHTML =
        '<div class="v544-plain-h"><span class="v544-sh-t v544-sh-static" role="heading" aria-level="2">내 리포트</span>' +
          '<span class="v544-sh-c" id="v544MyCnt"></span></div>' +
        '<div id="v544MySlot"></div><div id="v544SchedSlot"></div>';
      pane.appendChild(my);
    }

    if (!$('v544SecComm')) {
      var comm = D.createElement('section');
      comm.className = 'section v544-sec';
      comm.id = 'v544SecComm';
      comm.setAttribute('aria-labelledby', 'v544CommT');
      comm.innerHTML =
        '<div class="v544-sh"><button type="button" class="v544-sh-t" id="v544CommT" data-v544-go="comments">소통 · 사랑방 <i aria-hidden="true">›</i></button>' +
          '<span class="v544-sh-c" id="v544CommCnt"></span></div>' +
        '<div class="v544-chips" role="group" aria-label="소통 글 종류">' +
          chipHtml('comm', 'latest', '최신글', true) + chipHtml('comm', 'qa', 'Q&amp;A', false) + '</div>' +
        '<div class="v544-list" id="v544CommList" aria-live="polite"></div>' +
        moreHtml('comments', '전체보기');
      pane.appendChild(comm);
    }

    if (!$('v544SecDocs')) {
      var docs = D.createElement('section');
      docs.className = 'section v544-sec';
      docs.id = 'v544SecDocs';
      docs.setAttribute('aria-labelledby', 'v544DocsT');
      docs.innerHTML =
        '<div class="v544-sh"><button type="button" class="v544-sh-t" id="v544DocsT" data-v544-go="archive">고시·공고 · 자료실 <i aria-hidden="true">›</i></button>' +
          '<span class="v544-sh-c" id="v544DocsCnt"></span></div>' +
        '<div class="v544-chips" role="group" aria-label="고시·공고·자료 종류">' +
          chipHtml('docs', 'gosi', '고시', true) + chipHtml('docs', 'notice', '공고', false) + chipHtml('docs', 'docs', '자료', false) + '</div>' +
        '<div class="v544-list" id="v544DocsList" aria-live="polite"></div>' +
        moreHtml('archive', '전체보기');
      pane.appendChild(docs);
    }

    if (!$('v544SecNews')) {
      var news = D.createElement('section');
      news.className = 'section v544-sec';
      news.id = 'v544SecNews';
      news.setAttribute('aria-labelledby', 'v544NewsT');
      news.innerHTML =
        '<div class="v544-sh"><button type="button" class="v544-sh-t" id="v544NewsT" data-v544-go="news">오늘의 신문 <i aria-hidden="true">›</i></button>' +
          '<span class="v544-sh-c" id="v544NewsCnt"></span></div>' +
        '<div class="v544-list" id="v544NewsList" aria-live="polite"></div>' +
        moreHtml('news', '더보기') +
        '<div id="v544NewsHidden" hidden></div>';
      pane.appendChild(news);
    }

    if (!$('v544SecMarket')) {
      var mkt = D.createElement('section');
      mkt.className = 'section v544-sec';
      mkt.id = 'v544SecMarket';
      mkt.setAttribute('aria-labelledby', 'v544MarketT');
      mkt.innerHTML =
        '<div class="v544-sh"><button type="button" class="v544-sh-t" id="v544MarketT" data-v544-go="daily">시세 · 실거래 <i aria-hidden="true">›</i></button>' +
          '<span class="v544-sh-c" id="v544MarketCnt"></span></div>' +
        '<div class="v544-chips" role="group" aria-label="시세 종류">' +
          chipHtml('market', 'deal', '금정구 실거래', true) + chipHtml('market', 'presale', '분양권 시세', false) + '</div>' +
        '<div class="v544-list" id="v544MarketList" aria-live="polite"></div>' +
        moreHtml('daily', '전체보기');
      pane.appendChild(mkt);
    }

    if (!$('v544SecStudy')) {
      var study = D.createElement('section');
      study.className = 'section v544-sec';
      study.id = 'v544SecStudy';
      study.setAttribute('aria-labelledby', 'v544StudyT');
      study.innerHTML =
        '<div class="v544-sh"><span class="v544-sh-t v544-sh-static" id="v544StudyT" role="heading" aria-level="2">재개발 스터디</span>' +
          '<span class="v544-sh-c">주제별 바로가기</span></div>' +
        STUDY.map(function (gr) {
          return '<div class="v544-study-g"><div class="v544-study-h">' + esc(gr.g) + '</div><div class="v544-study-cs">' +
            gr.items.map(function (it) {
              return '<button type="button" class="v544-chip" data-v544-go="' + esc(it[1]) + '">' + esc(it[0]) + '</button>';
            }).join('') + '</div></div>';
        }).join('');
      pane.appendChild(study);
    }
  }

  /* ── 배치 ─────────────────────────────────────────────────────────────── */
  var ORDER = ['sg5HomeTop', 'v544SecMy', 'v544SecComm', 'v544SecDocs', 'v544SecNews', 'v544SecMarket',
    'location', 'walkCommute', 'schoolLife', 'v544SecStudy', 'sg5TopHubSlot', 'sg5RankBar',
    'sg5AsmEntry', 'sg5ContactCard', 'sg5HomeMore', 'reactBar'];

  function ensureLayout() {
    if (applying) return;
    var pane = $('pane-home');
    if (!pane) return;
    var top = $('sg5HomeTop');
    if (!top) return;
    applying = true;
    try {
      /* ① 상단 카드 안: 속보 슬롯 → 히어로 → 6아이콘 */
      var slot = $('sg5TopTickerSlot');
      if (slot && slot.parentNode !== top) top.insertBefore(slot, top.firstChild);
      var hero = $('v544Hero');
      if (!hero) { hero = buildHero(); top.appendChild(hero); }
      var q6 = $('v544Quick6');
      if (!q6) { q6 = buildQuick6(); top.appendChild(q6); }
      if (hero.parentNode !== top) top.appendChild(hero);
      if (q6.parentNode !== top) top.appendChild(q6);
      var seq = [slot, hero, q6].filter(function (n) { return !!n; });
      for (var i = 1; i < seq.length; i++) {
        if (seq[i].previousElementSibling !== seq[i - 1]) top.insertBefore(seq[i], seq[i - 1].nextSibling);
      }
      if (slot && top.firstElementChild !== slot) top.insertBefore(slot, top.firstChild);

      /* ② 흩어진 블록을 제자리로 — 지우지 않고 옮긴다 */
      var mr = $('myReport'), mySlot = $('v544MySlot');
      if (mr && mySlot && mr.parentNode !== mySlot) mySlot.appendChild(mr);
      var sch = $('sg5TopSchedule'), sSlot = $('v544SchedSlot');
      if (sch && sSlot && sch.parentNode !== sSlot) sSlot.appendChild(sch);
      var tn = $('sg5TopNews'), nHid = $('v544NewsHidden');
      if (tn) {
        tn.hidden = true;
        tn.classList.add('sg5-hide-v544');
        if (nHid && tn.parentNode !== nHid) nHid.appendChild(tn);
      }
      var aq = $('anQuick');
      if (aq) {
        aq.classList.add('sg5-hide-v544');
        aq.setAttribute('aria-hidden', 'true');
      }
      var mapCnt = $('v544MapCnt');
      if (mapCnt) {
        var c = txt($('umCount')) || '385곳 · 경계 240';
        if (mapCnt.textContent !== c) mapCnt.textContent = c;
      }

      /* ③ 피드 섹션·기존 섹션 순서 */
      buildSections();
      var prev = null;
      ORDER.forEach(function (id) {
        var el = $(id);
        if (!el) return;
        if (el.parentNode !== pane) pane.appendChild(el);
        if (prev) { if (el.previousElementSibling !== prev) pane.insertBefore(el, prev.nextSibling); }
        else if (pane.firstElementChild !== el) pane.insertBefore(el, pane.firstElementChild);
        prev = el;
      });
    } catch (e) {
    } finally {
      applying = false;
    }
  }

  /* ── 데이터 읽기 ─────────────────────────────────────────────────────── */
  function communityList() {
    try { if (typeof W.sg5CommunityTop === 'function') return W.sg5CommunityTop() || []; } catch (e) {}
    return [];
  }
  function newsFlat() {
    var secs = W._SG5_NEWS_ALL_SECTIONS || (W.SG5_NEWS_TODAY && W.SG5_NEWS_TODAY.sections) || [];
    var out = [];
    (secs || []).forEach(function (s) {
      (s && s.items ? s.items : []).forEach(function (it) { if (it && it.title) out.push(it); });
    });
    return out;
  }
  var archiveCache = null;
  function archiveData() {
    var arch = $('archive');
    if (!arch) return archiveCache || { gosi: [], notice: [], docs: [] };
    var out = { gosi: [], notice: [], docs: [] };
    qsa('#docTimeline .dtl-item', arch).forEach(function (li) {
      var d = txt(li.querySelector('.dtl-date')), t = txt(li.querySelector('.dtl-t')), b = txt(li.querySelector('.dtl-badge'));
      if (t) out.gosi.push({ k: '고시' + (b ? ' · ' + b : ''), d: d, t: t });
    });
    var arcNotice = [];
    qsa('.arc-card', arch).forEach(function (c) {
      var cat = txt(c.querySelector('.arc-cat'));
      var t = txt(c.querySelector('.arc-title')).replace(/\s*·\s*\d{4}\.\s*\d{1,2}\.\s*\d{1,2}\.?$/, '');
      if (t && cat.indexOf('공지') > -1) arcNotice.push({ k: cat, d: '', t: t });
    });
    qsa('.arc-slot .pdf-doc-card', arch).forEach(function (c) {
      var cat = txt(c.querySelector('.post-cat')), t = txt(c.querySelector('.post-title'));
      var meta = txt(c.querySelector('.post-meta span:last-child'));
      var slot = c.closest ? c.closest('.arc-slot') : null;
      var scat = slot ? (slot.getAttribute('data-cat') || '') : '';
      var it = { k: cat || (scat === 'doc' ? '공문 · 회의록' : '설계 · 인허가'), d: meta, t: t };
      if (t) out.docs.push(it);
      if (t && scat === 'doc') out.notice.push({ k: '공문 · 회의록', d: meta, t: t });
    });
    out.notice = arcNotice.concat(out.notice);
    archiveCache = out;
    return out;
  }

  /* ── 그리기 ──────────────────────────────────────────────────────────── */
  function setHTML(host, h) {
    if (!host) return;
    if (host.__v544sig === h) return;
    host.__v544sig = h;
    host.innerHTML = h;
  }

  function paintComm() {
    var host = $('v544CommList');
    if (!host) return;
    var cnt = $('v544CommCnt');
    var h = '';
    if (state.comm === 'latest') {
      var list = communityList().filter(function (p) { return p && (p.title || p.body); });
      if (cnt) cnt.textContent = list.length ? ('최근 ' + Math.min(list.length, 3) + '건') : '';
      if (!list.length) {
        h += '<div class="v544-note"><b>사랑방 글을 불러오는 중입니다</b><span>전체보기에서 사랑방을 열면 최신 글과 지난 사랑방 글을 볼 수 있어요.</span></div>';
      } else {
        h += list.slice(0, 3).map(function (p) {
          var title = String(p.title || p.body || '').replace(/\s+/g, ' ').trim();
          var body = p.title ? String(p.body || '').replace(/\s+/g, ' ').trim() : '';
          var who = p.nick || '조합원';
          var ago = '';
          try { if (typeof W.sg5CommunityAgo === 'function') ago = W.sg5CommunityAgo(p.created_at) || ''; } catch (e) {}
          var kind = p.legacy ? '지난 사랑방' : (p.cat === '질문' ? '질문' : '자유');
          var meta = [kind, who, ago].filter(Boolean).join(' · ');
          return '<button type="button" class="v544-li" data-v544-cid="' + esc(p.id) + '">' +
            '<span class="v544-li-b"><span class="v544-li-k">' + esc(meta) + '</span>' +
            '<span class="v544-li-t">' + esc(title) + '</span>' +
            (body ? '<span class="v544-li-d">' + esc(clampStr(body, 84)) + '</span>' : '') +
            '</span></button>';
        }).join('');
      }
    } else {
      var qa = qsa('#qaList .qa-item');
      if (qa.length) {
        if (cnt) cnt.textContent = '질문 ' + qa.length + '건';
        h += qa.slice(0, 3).map(function (it) {
          var badge = txt(it.querySelector('.qa-badge')), nick = txt(it.querySelector('.qa-nick')), date = txt(it.querySelector('.qa-date'));
          var q = txt(it.querySelector('.qa-q')), a = txt(it.querySelector('.qa-a'));
          return '<button type="button" class="v544-li" data-v544-go="sg5QaBox">' +
            '<span class="v544-li-b"><span class="v544-li-k">' + esc([badge, nick, date].filter(Boolean).join(' · ')) + '</span>' +
            '<span class="v544-li-t">' + esc(q) + '</span>' +
            (a ? '<span class="v544-li-d">' + esc(clampStr(a, 90)) + '</span>' : '') + '</span></button>';
        }).join('');
      } else if (qs('#qaList .qa-empty-fail')) {
        if (cnt) cnt.textContent = '';
        h += '<div class="v544-note"><b>질문·답변함은 지금 백업(정적) 화면이라 불러오지 못했어요</b>' +
          '<span>온라인 저장소에 연결되면 질문과 관리자 답변이 이 자리에 표시됩니다. 급한 궁금증은 자주 묻는 질문(FAQ)을 먼저 확인해 보세요.</span>' +
          '<div class="v544-note-acts"><button type="button" class="v544-chip" data-v544-go="faq">자주 묻는 질문</button>' +
          '<button type="button" class="v544-chip" data-v544-go="sg5QaBox">질문·답변함 열기</button></div></div>';
      } else {
        if (cnt) cnt.textContent = '';
        h += '<div class="v544-note"><b>질문을 불러오는 중입니다…</b></div>';
      }
    }
    setHTML(host, h);
  }

  function paintDocs() {
    var host = $('v544DocsList');
    if (!host) return;
    var data = archiveData();
    var key = state.docs;
    var list = (data[key] || []).slice();
    if (key === 'gosi') list.reverse();  /* 최신 고시가 위로 */
    var cnt = $('v544DocsCnt');
    if (cnt) cnt.textContent = list.length ? list.length + '건' : '';
    if (!list.length) {
      setHTML(host, '<div class="v544-note"><b>자료를 불러오는 중입니다…</b></div>');
      return;
    }
    setHTML(host, list.slice(0, 3).map(function (it) {
      return '<button type="button" class="v544-li" data-v544-doc="' + esc(key) + '">' +
        '<span class="v544-li-b"><span class="v544-li-k">' + esc(it.k + (it.d ? ' · ' + it.d : '')) + '</span>' +
        '<span class="v544-li-t">' + esc(it.t) + '</span></span></button>';
    }).join(''));
  }

  function paintNews() {
    var host = $('v544NewsList');
    if (!host) return;
    var items = newsFlat();
    var cnt = $('v544NewsCnt');
    if (cnt) cnt.textContent = items.length ? items.length + '건' : '';
    if (!items.length) {
      setHTML(host, '<div class="v544-note"><b>지면을 불러오는 중입니다…</b></div>');
      return;
    }
    setHTML(host, items.slice(0, 3).map(function (it, idx) {
      var meta = [it.categoryName, it.source].filter(Boolean).join(' · ');
      var sum = String(it.summary || '').replace(/\s+/g, ' ').trim();
      var img = it.image
        ? '<img class="v544-thumb" src="' + esc(it.image) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">'
        : '';
      return '<button type="button" class="v544-li" data-v544-ni="' + idx + '" aria-label="' + esc(it.title) + ' — 기사 열기">' +
        '<span class="v544-li-b"><span class="v544-li-k">' + esc(meta) + '</span>' +
        '<span class="v544-li-t">' + esc(it.title) + '</span>' +
        (sum ? '<span class="v544-li-d">' + esc(clampStr(sum, 96)) + '</span>' : '') +
        '</span>' + img + '</button>';
    }).join(''));
  }

  function loadMarket() {
    if (marketCache || marketLoading) return;
    marketLoading = true;
    marketFailed = false;
    fetch('data/market-trades.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('http_' + r.status); return r.json(); })
      .then(function (j) {
        marketCache = j && Array.isArray(j.items) ? j : { items: [] };
        marketLoading = false;
        if (state.market === 'presale') paintMarket();
      })
      .catch(function () {
        marketLoading = false;
        marketFailed = true;
        if (state.market === 'presale') paintMarket();
      });
  }

  function paintMarket() {
    var host = $('v544MarketList');
    if (!host) return;
    var cnt = $('v544MarketCnt');
    if (state.market === 'deal') {
      var rows = qsa('#dlFeed .dl-tx');
      if (cnt) cnt.textContent = rows.length ? rows.length + '건' : '';
      if (!rows.length) {
        setHTML(host, '<div class="v544-note"><b>오늘 실거래를 확인 중입니다…</b></div>');
        return;
      }
      setHTML(host, rows.slice(0, 3).map(function (n) {
        var idx = n.getAttribute('data-apt-idx') || '';
        var nm = txt(n.querySelector('.dl-tx-name')), pr = txt(n.querySelector('.dl-tx-price'));
        var mtEl = n.querySelector('.dl-tx-meta');
        var parts = [];
        if (mtEl) {
          Array.prototype.forEach.call(mtEl.childNodes, function (nd) {
            if (nd.nodeType === 3) { var s = String(nd.nodeValue || '').trim(); if (s) parts.push(s); }
          });
        }
        var mt = parts.length >= 4
          ? (parts[0] + ' · ' + parts[1].replace(/^전용\s*/, '').replace(/\([^)]*\)/, '') + ' · ' + parts[2] + ' · ' + parts[3])
          : txt(mtEl);
        return '<button type="button" class="v544-li" data-v544-apt="' + esc(idx) + '">' +
          '<span class="v544-li-b"><span class="v544-li-k v544-k1">' + esc(mt) + '</span>' +
          '<span class="v544-li-t">' + esc(nm) + '</span></span>' +
          '<span class="v544-li-r">' + esc(pr) + '</span></button>';
      }).join(''));
      return;
    }
    if (!marketCache) {
      loadMarket();
      if (cnt) cnt.textContent = '';
      setHTML(host, marketFailed
        ? '<div class="v544-note"><b>분양권 시세를 불러오지 못했어요</b><span>전체보기에서 주변 시세를 확인해 주세요.</span></div>'
        : '<div class="v544-note"><b>분양권 시세를 불러오는 중입니다…</b></div>');
      return;
    }
    var items = marketCache.items || [];
    if (cnt) cnt.textContent = items.length ? items.length + '건' : '';
    if (!items.length) {
      setHTML(host, '<div class="v544-note"><b>표시할 분양권 시세가 없습니다</b><span>전체보기에서 주변 시세를 확인해 주세요.</span></div>');
      return;
    }
    setHTML(host, items.slice(0, 3).map(function (it) {
      var lt = it.latestTrade || {};
      var k = [it.type, lt.date].filter(Boolean).join(' · ');
      var d = [it.meta, lt.pyeongPrice].filter(Boolean).join(' · ');
      return '<button type="button" class="v544-li" data-v544-go="market">' +
        '<span class="v544-li-b"><span class="v544-li-k">' + esc(k) + '</span>' +
        '<span class="v544-li-t">' + esc(it.name || '') + '</span>' +
        (d ? '<span class="v544-li-d">' + esc(clampStr(d, 70)) + '</span>' : '') + '</span>' +
        '<span class="v544-li-r">' + esc(lt.priceText || '—') + '</span></button>';
    }).join(''));
  }

  function paintAll() {
    try { paintComm(); } catch (e) {}
    try { paintDocs(); } catch (e) {}
    try { paintNews(); } catch (e) {}
    try { paintMarket(); } catch (e) {}
  }
  function paintSoon() {
    clearTimeout(paintTimer);
    paintTimer = setTimeout(function () { paintAll(); }, 120);
  }

  /* ── 이동 ─────────────────────────────────────────────────────────────── */
  function goTarget(go) {
    if (!go) return;
    try {
      if (go === 'map') {
        if (typeof W.sg5OpenMap === 'function') { W.sg5OpenMap(); return; }
        var mc = $('sg5MapEntryCard'); if (mc) { mc.click(); return; }
        return;
      }
      if (go === 'comic') {
        if (W.sg5Comic && typeof W.sg5Comic.open === 'function') { W.sg5Comic.open(0); return; }
        var cb = qs('#sg5ComicCard [data-sg5cc-open]');
        if (cb && cb.isConnected) { cb.click(); return; }
        if (typeof W.sg5JumpTo === 'function') W.sg5JumpTo('news');
        return;
      }
      if (go === 'allmenu') {
        if (typeof W.sg5OpenAllMenu === 'function') W.sg5OpenAllMenu();
        return;
      }
      if (go === 'bigdata') {
        if (W.sg5SearchGo && typeof W.sg5SearchGo.mda === 'function') { W.sg5SearchGo.mda('region', 'mda-s4'); return; }
        if (typeof W.sg5JumpTo === 'function') W.sg5JumpTo('sg5PresaleAnalysis');
        return;
      }
      if (go === 'law') { W.open(LAW_URL, '_blank', 'noopener'); return; }
      if (go === 'mySheet') {
        if (typeof W.sg5OpenMySheet === 'function') { W.sg5OpenMySheet(true); return; }
      }
      if (typeof W.sg5JumpTo === 'function') { W.sg5JumpTo(go); return; }
      if (typeof W.phGo === 'function') { W.phGo(go); return; }
    } catch (e) {}
  }

  function setTab(ns, val) {
    if (ns === 'comm' || ns === 'docs' || ns === 'market') state[ns] = val;
    qsa('#pane-home [data-v544-tab]').forEach(function (b) {
      var parts = String(b.getAttribute('data-v544-tab') || '').split(':');
      var on = parts[0] === ns && parts[1] === val;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    paintAll();
  }

  /* ── 클릭 ─────────────────────────────────────────────────────────────── */
  function onClick(e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t || !t.closest('#pane-home')) return;
    var tabBtn = t.closest('[data-v544-tab]');
    if (tabBtn) {
      var pair = String(tabBtn.getAttribute('data-v544-tab') || '').split(':');
      e.preventDefault();
      setTab(pair[0], pair[1]);
      return;
    }
    var cid = t.closest('[data-v544-cid]');
    if (cid) {
      e.preventDefault();
      var id = cid.getAttribute('data-v544-cid');
      /* 지난 사랑방(읽기 전용) 글은 S.loaded 가 false 라 sg5CommunityOpen 이 열지 못한다.
         커뮤니티 피드의 실제 카드를 눌러 상세 시트를 연다(리스너는 그 섹션에 붙어 있어
         탭이 잠들어 떼어 둔 상태여도 그대로 동작한다). */
      var card = null;
      try { card = qs('#sg5cmFeed [data-cm-post="' + String(id).replace(/"/g, '\\"') + '"]'); } catch (er0) { card = null; }
      if (card) { card.click(); return; }
      if (typeof W.sg5CommunityOpen === 'function') { try { W.sg5CommunityOpen(id); return; } catch (er) {} }
      goTarget('comments');
      return;
    }
    var doc = t.closest('[data-v544-doc]');
    if (doc) {
      e.preventDefault();
      goTarget(doc.getAttribute('data-v544-doc') === 'gosi' ? 'docTimeline' : 'archive');
      return;
    }
    var ni = t.closest('[data-v544-ni]');
    if (ni) {
      e.preventDefault();
      var nidx = Number(ni.getAttribute('data-v544-ni'));
      if (isFinite(nidx) && typeof W.openNewsModal === 'function') { try { W.openNewsModal(nidx); return; } catch (er) {} }
      goTarget('news');
      return;
    }
    var apt = t.closest('[data-v544-apt]');
    if (apt) {
      e.preventDefault();
      var aidx = apt.getAttribute('data-v544-apt');
      var src = qs('#dlFeed .dl-tx[data-apt-idx="' + aidx + '"]');
      if (src) { src.click(); return; }
      goTarget('daily');
      return;
    }
    var go = t.closest('[data-v544-go]');
    if (go) {
      e.preventDefault();
      goTarget(go.getAttribute('data-v544-go'));
      return;
    }
  }

  /* ── 감시 ─────────────────────────────────────────────────────────────── */
  function observe(id, fn, opts) {
    var el = $(id);
    if (!el || el.__v544obs) return;
    el.__v544obs = 1;
    try { new MutationObserver(fn).observe(el, opts || { childList: true }); } catch (e) {}
  }
  function onLayoutMut() {
    clearTimeout(moTimer);
    moTimer = setTimeout(function () { ensureLayout(); paintSoon(); }, 100);
  }

  function start() {
    if (!$('pane-home')) { setTimeout(start, 80); return; }
    injectCss();
    ensureLayout();
    paintAll();

    [60, 180, 420, 900, 1600, 2600, 4000, 6000, 8500].forEach(function (ms) {
      setTimeout(function () { ensureLayout(); paintAll(); }, ms);
    });

    observe('pane-home', onLayoutMut);
    observe('sg5HomeTop', onLayoutMut);
    observe('sg5cmFeed', paintSoon);
    observe('qaList', paintSoon);
    observe('dlFeed', paintSoon);
    observe('newsPaperRoot', function () { clearTimeout(paintTimer); paintTimer = setTimeout(function () { ensureLayout(); paintAll(); }, 180); });

    D.addEventListener('click', onClick, false);

    /* 사랑방 로드 완료 → 홈 미리보기 갱신 */
    try {
      var origFeed = W.phFeedRender;
      if (typeof origFeed === 'function' && !origFeed.__v544) {
        W.phFeedRender = function () {
          var r = origFeed.apply(this, arguments);
          try { paintComm(); } catch (e) {}
          return r;
        };
        W.phFeedRender.__v544 = 1;
      }
    } catch (e) {}

    D.addEventListener('visibilitychange', function () {
      if (!D.hidden) { ensureLayout(); paintAll(); }
    });
    W.addEventListener('hashchange', function () { setTimeout(function () { ensureLayout(); paintAll(); }, 200); });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
})();
