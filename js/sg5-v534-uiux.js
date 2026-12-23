/* ══════════════════════════════════════════════════════════════════════════════
   v534 · UI/UX 6대 관점 — 설정 화면 정리 (2026-12-23) · 1~6번 전체 적용

   ① [정보 구조]  설정 안에서 같은 역할이 두 번 보이던 항목을 정리한다.
      · `1분 브리핑 · 처음 안내 다시 보기`(v200) 와 `처음 안내 다시 하기`(v185) 가
        둘 다 있던 중복 — v185 쪽 섹션(v185SetSec)을 통째로 숨긴다. 두 행의 ID·클릭
        핸들러는 그대로 두어 다른 모듈이 참조해도 깨지지 않는다.
      · `대비 강화`(유리 표면) 와 `고대비 화면`(화면 전체) 을 바로 붙여 놓고 제목·설명을
        `유리 대비 강화` / `고대비 화면 (전체)` 로 바꿔 역할이 겹쳐 보이지 않게 한다.
      · `매일 아침 뉴스·시세 알림 받기`(기본 스위치) 와 `알림 받을 소식` 4종을 새
        `알림` 섹션 하나로 모으고, 섹션 설명 한 줄로 기본 스위치와 개별 소식의 관계를 밝힌다.

   ② [레이아웃]  `화면 · 앱 설정` 22개 항목을 iOS 인셋 카드 3개로 나눈다.
      · `화면 · 글씨`  글자 크기 · 숫자 크게 보기 · 다크모드 · 유리 질감 · 유리 대비 강화 ·
                       고대비 화면 · 큰손 모드 · 계절 효과 · 모션 줄이기 · 색약 배려 ·
                       데이터 절약 모드 · 본문 용어 풀이
      · `알림`         매일 아침 뉴스·시세 알림 받기 · 알림 테스트 · 새 소식 감지 · 알림 받을 소식 4종
      · `앱 · 공유`    앱 잠금 · 총회 모드 · 한 손 모드 · 진동(햅틱) · 홈 카드 자동 넘김 ·
                       일정 구독 · 전용 앱(.apk) · 이웃에게 알리기 · 홈 화면에 앱 추가 · 최신 내용으로 새로고침
      · 기존 섹션 엘리먼트(화면 · 앱 설정 → v534SecScreen)를 재사용하고, 옮긴 행은
        원래 노드 그대로 appendChild 로 옮긴다 — 직접 붙은 리스너·위임 핸들러 모두 유지.
      · 나머지 `회원 · 내 단지`, `조합원 인증`, `서금사5구역 안내센터`, `내 데이터 · 접근성`
        (백업·복원 / 회원 탈퇴·삭제), `서비스 정보` 는 순서와 내용을 그대로 둔다.

   ③ [내비게이션]  설정 상단에 iOS 스타일 실시간 검색창 + 구역 점프 칩 줄을 넣는다.
      · 검색어를 치면 모든 설정 행의 제목·설명에서 바로 거르고, 빈 섹션 머리글·빈 묶음은
        숨기며, 결과가 없으면 안내 카드를 띄운다. `✕` 로 즉시 지운다.
      · 검색창 아래 가로 스크롤 칩: 회원·단지 / 화면·글씨 / 알림 / 앱·공유 / 안내센터 / 데이터.
        누르면 설정 스크롤 영역(#sg5SettingsBackdrop)을 그 섹션으로 부드럽게 내린다.
      · 검색창 줄은 sticky — 스크롤해도 위에 붙어 있고 내용을 가리지 않게 backdrop-blur.

   ④ [사용성]  · 홈에서 `+ 글쓰기`( #sg5cmFab ) 가 보이던 문제: 커뮤니티 모듈(v314)이
        지연 로드(v422)라서 그 전까지 FAB 기본 스타일(position:fixed / display:none)이
        없어 일반 버튼으로 문서 끝에 그대로 보였다. v534 가 처음부터 `소통 > 사랑방`
        에서만 보이게 잠근다(정적 호스팅 연결 끊김 · 하위 탭 제외 조건도 유지).
      · `회원 탈퇴 · 내 데이터 삭제` 행을 iOS 파괴적 행 톤(붉은 제목·아이콘·배경, 위쪽
        분리 띠)으로 분명히 구분한다.

   ⑤ [동선]   맨 위 `빠른 설정 열기` 카드 안에 현재 상태 한 줄 요약을 붙인다.
      `보통 · 라이트 · 유리 50%` + 큰손 / 고대비 / 대비 강화 가 켜져 있으면 덧붙는다.
      설정을 열 때, 그리고 글자·테마·유리·큰손·대비가 바뀔 때마다 다시 그린다.

   ⑥ [어포던스]  설정의 모든 스위치 행(20개)에 role="switch" + 실제 스위치 모양(is-on)과
      맞춘 aria-checked 를 붙이고, 클릭·속성 변화마다 MutationObserver 로 되맞춘다.
      행 높이는 44px 이상(iOS 규격 52px~) 유지, ON/OFF 색은 기존 iOS 초록/회색 그대로.

   원칙: 기능·ID·저장소 키·기존 클릭 핸들러는 그대로. 다른 모듈이 늦게 행을 끼워 넣어도
   MutationObserver 로 같은 자리로 되돌린다.
   ══════════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v534) return;
  window.__sg5v534 = 1;

  var D = document, W = window;
  var qRaw = '';
  var wasActive = false;
  var jumpUntil = 0;

  /* ── 0-1) 스타일 ─────────────────────────────────────────────────────── */
  var CSS = [
    /* ── ③ 설정 상단 검색창 + 구역 점프 칩 (sticky) ─────────────────────── */
    'html:root[data-theme] body #sg5SettingsBackdrop { overflow-anchor: none !important; }',
    'html:root[data-theme] body #sg5SettingsBackdrop #v534SearchWrap {',
    '  position: sticky !important; top: 0 !important; z-index: 40 !important;',
    '  margin: 0 0 12px !important; padding: 6px 14px 6px !important;',
    '  background: #F2F2F7 !important;',
    '  box-shadow: 0 .5px 0 rgba(60,60,67,.14);',
    '  box-sizing: border-box;',
    '}',
    /* v538 — 슬림 고정 머리줄: ‹ 뒤로가기 + 설정 제목 + 검색창 한 줄(44px), 점프 칩은 스크롤 시 접힘 */
    '#v534SearchWrap .v534-toprow { display: flex; align-items: center; gap: 6px; min-height: 44px; }',
    'html:root[data-theme] body #sg5SettingsBackdrop .sg5-set-top { display: none !important; }',
    'html:root[data-theme] body #sg5SettingsBackdrop #v534SearchWrap .v534-toprow .sg5-set-back {',
    '  flex: 0 0 44px; width: 44px; height: 44px; min-width: 44px; min-height: 44px; margin: 0; padding: 0;',
    '  display: grid; place-items: center; border: 0; border-radius: 999px; background: transparent;',
    '  color: #1C1C1E; font-size: 1.7rem; line-height: 1; cursor: pointer;',
    '}',
    'html:root[data-theme="dark"] body #sg5SettingsBackdrop #v534SearchWrap .v534-toprow .sg5-set-back { color: #F2F2F7; }',
    'html:root[data-theme] body #sg5SettingsBackdrop #v534SearchWrap .v534-toprow .sg5-set-title {',
    '  flex: 0 0 auto; margin: 0 !important; padding: 0 !important;',
    '  font-size: 17px !important; line-height: 1.2 !important; font-weight: 800 !important; letter-spacing: -.02em !important; white-space: nowrap;',
    '}',
    'html:root[data-theme] body #sg5SettingsBackdrop #v534SearchWrap .v534-search-box { flex: 1 1 auto; min-width: 0; }',
    'html:root[data-theme] body #sg5SettingsBackdrop #v534Jump {',
    '  max-height: 44px; opacity: 1; visibility: visible;',
    '  transition: opacity .14s ease;',
    '}',
    'html:root[data-theme] body #sg5SettingsBackdrop #v534SearchWrap.is-stuck:not(.is-focus) #v534Jump {',
    '  max-height: 0 !important; opacity: 0 !important; visibility: hidden !important; margin-top: 0 !important; padding: 0 !important; pointer-events: none !important;',
    '}',
    'html:root[data-theme="dark"] body #sg5SettingsBackdrop #v534SearchWrap { background: #0E1014 !important; box-shadow: 0 .5px 0 rgba(255,255,255,.10); }',
    'html:root[data-theme="light"] body #sg5SettingsBackdrop.is-open { background: #F2F2F7 !important; }',
    'html:root[data-theme="dark"] body #sg5SettingsBackdrop.is-open { background: #0E1014 !important; }',
    '#v534SearchWrap .v534-search-box {',
    '  display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 2px 0 12px;',
    '  border-radius: 12px; background: rgba(118,118,128,.12);',
    '}',
    'html:root[data-theme="dark"] #v534SearchWrap .v534-search-box { background: rgba(255,255,255,.08); }',
    '#v534SearchWrap .v534-search-ic { width: 18px; height: 18px; flex: 0 0 18px; color: #8E8E93; }',
    '#v534SearchInput {',
    '  flex: 1 1 auto; min-width: 0; height: 44px; padding: 0; margin: 0; border: 0 !important; outline: 0 !important;',
    '  background: transparent !important; box-shadow: none !important; -webkit-appearance: none; appearance: none;',
    '  color: #1C1C1E; font-family: inherit; font-size: 16px; font-weight: 500; letter-spacing: -.01em;',
    '}',
    '#v534SearchInput::placeholder { color: #8E8E93; opacity: 1; }',
    '#v534SearchInput::-webkit-search-cancel-button, #v534SearchInput::-webkit-search-decoration { -webkit-appearance: none; display: none; }',
    'html:root[data-theme="dark"] #v534SearchInput { color: #F2F2F7; }',
    '#v534SearchClear {',
    '  position: relative; flex: 0 0 44px; width: 44px; height: 44px; margin: 0; padding: 0; border: 0 !important;',
    '  background: transparent !important; color: #6B7280; font-size: 13px; font-weight: 800; line-height: 1;',
    '  display: grid; place-items: center; cursor: pointer; -webkit-tap-highlight-color: transparent;',
    '}',
    '#v534SearchClear::before {',
    '  content: ""; position: absolute; width: 24px; height: 24px; border-radius: 50%; background: rgba(120,120,128,.24);',
    '}',
    'html:root[data-theme="dark"] #v534SearchClear { color: #D1D1D6; }',
    'html:root[data-theme="dark"] #v534SearchClear::before { background: rgba(255,255,255,.18); }',
    '#v534SearchClear[hidden] { display: none !important; }',
    '#v534Jump {',
    '  display: flex; align-items: center; gap: 6px; margin-top: 8px; padding: 0 0 1px;',
    '  overflow-x: auto; overflow-y: hidden; -webkit-overflow-scrolling: touch; scrollbar-width: none;',
    '}',
    '#v534Jump::-webkit-scrollbar { display: none; }',
    '#v534Jump .v534-chip {',
    '  flex: 0 0 auto; min-height: 44px; padding: 0 14px; border: 0; border-radius: 999px;',
    '  background: rgba(120,120,128,.14); color: #1C1C1E;',
    '  font-family: inherit; font-size: 13px; font-weight: 700; letter-spacing: -.01em; white-space: nowrap;',
    '  cursor: pointer; -webkit-tap-highlight-color: transparent; touch-action: manipulation;',
    '}',
    'html:root[data-theme="dark"] #v534Jump .v534-chip { background: rgba(255,255,255,.10); color: #E5E5EA; }',
    '#v534Jump .v534-chip:active { transform: scale(.97); }',
    '#v534Jump .v534-chip:focus-visible { outline: 2px solid #0A84FF; outline-offset: 2px; }',

    /* ── ⑤ 빠른 설정 열기 카드 + 상태 요약 ──────────────────────────────── */
    'html:root[data-theme] body #sg5SettingsBackdrop #v243QcSetRow {',
    '  width: calc(100% - 28px) !important; margin: 0 14px 18px !important; padding: 12px 14px !important;',
    '  min-height: 0 !important; background: #FFFFFF !important; border-radius: 16px !important;',
    '  box-shadow: 0 0 0 .5px rgba(0,0,0,.04) !important; box-sizing: border-box;',
    '}',
    'html:root[data-theme="dark"] body #sg5SettingsBackdrop #v243QcSetRow { background: #1C1C1E !important; box-shadow: none !important; }',
    '#v243QcSetRow .v534-qc-sum {',
    '  display: inline-flex; align-items: center; margin-top: 6px; padding: 3px 10px; border-radius: 999px;',
    '  background: rgba(10,132,255,.10); color: #0A5FC4;',
    '  font-size: 12px; font-weight: 700; letter-spacing: -.01em; font-variant-numeric: tabular-nums; line-height: 1.5;',
    '}',
    'html:root[data-theme="dark"] #v243QcSetRow .v534-qc-sum { background: rgba(100,180,255,.15); color: #7FB8FF; }',

    /* ── ② 섹션 설명 · 묶음(wrapper) 구분선 ─────────────────────────────── */
    'html:root[data-theme] body #sg5SettingsBackdrop .v534-sec-desc {',
    '  margin: -2px 16px 8px; font-size: 12px; font-weight: 500; line-height: 1.5; color: #6B7280;',
    '  letter-spacing: -.01em; word-break: keep-all;',
    '}',
    'html:root[data-theme="dark"] body #sg5SettingsBackdrop .v534-sec-desc { color: #9AA3AF; }',
    'html:root[data-theme] body #sg5SettingsBackdrop #v237GlassBox,',
    'html:root[data-theme] body #sg5SettingsBackdrop #v234SetRows { border-top: .5px solid var(--ios2-hair, rgba(60,60,67,.10)); }',
    'html:root[data-theme] body #sg5SettingsBackdrop #v237GlassBox + .sg5-set-row::before,',
    'html:root[data-theme] body #sg5SettingsBackdrop #v234SetRows + .sg5-set-row::before {',
    '  content: ""; position: absolute; left: 56px; right: 0; top: 0; height: .5px;',
    '  background: var(--ios2-hair, rgba(60,60,67,.10)); pointer-events: none;',
    '}',
    /* v198 알림 받을 소식 4종 — 알림 섹션 안쪽 소그룹으로 다시 꾸밈 */
    'html:root[data-theme] body #sg5SettingsBackdrop #v198SetTopics.v534-subgroup {',
    '  margin: 0 !important; padding: 0 !important; background: transparent !important; border-radius: 0 !important;',
    '  box-shadow: none !important; overflow: visible !important;',
    '  border-top: .5px solid var(--ios2-hair, rgba(60,60,67,.10));',
    '}',
    'html:root[data-theme] body #sg5SettingsBackdrop #v198SetTopics.v534-subgroup > .sg5-set-label {',
    '  padding: 12px 16px 4px !important; font-size: 11.5px !important; font-weight: 700 !important;',
    '  color: var(--ios2-gray, #8E8E93) !important; letter-spacing: .01em !important;',
    '}',
    'html:root[data-theme] body #sg5SettingsBackdrop #v198SetTopics.v534-subgroup > #v198TopicHint {',
    '  padding: 6px 16px 12px !important;',
    '}',

    /* ── ① 중복 · 숨김 ─────────────────────────────────────────────────── */
    'html:root[data-theme] body #sg5SettingsBackdrop #v185SetSec { display: none !important; }',

    /* ── ③ 검색 필터 숨김 ───────────────────────────────────────────────── */
    'html:root[data-theme] body #sg5SettingsBackdrop .v534-fhide,',
    'html:root[data-theme] body #sg5SettingsBackdrop .v534-ghide,',
    'html:root[data-theme] body #sg5SettingsBackdrop .v534-shide { display: none !important; }',
    'html:root[data-theme] body #sg5SettingsBackdrop #v534NoRes {',
    '  margin: 4px 14px 18px; padding: 28px 16px 22px; border-radius: 16px; background: var(--ios2-card, #FFFFFF);',
    '  display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center;',
    '  box-shadow: 0 0 0 .5px rgba(0,0,0,.04);',
    '}',
    'html:root[data-theme="dark"] body #sg5SettingsBackdrop #v534NoRes { background: #1C1C1E; box-shadow: none; }',
    'html:root[data-theme] body #sg5SettingsBackdrop #v534NoRes[hidden] { display: none !important; }',
    '#v534NoRes b { font-size: 15px; font-weight: 700; color: #1C1C1E; letter-spacing: -.01em; }',
    '#v534NoRes span { font-size: 12.5px; font-weight: 500; color: #5A6572; line-height: 1.5; }',
    'html:root[data-theme="dark"] #v534NoRes span { color: #9AA3AF; }',
    'html:root[data-theme="dark"] #v534NoRes b { color: #F2F2F7; }',
    '#v534NoRes button {',
    '  margin-top: 8px; min-height: 44px; padding: 0 18px; border: 0; border-radius: 999px;',
    '  background: rgba(10,132,255,.12); color: #0A5FC4; font-family: inherit; font-size: 13px; font-weight: 700; cursor: pointer;',
    '}',
    'html:root[data-theme="dark"] #v534NoRes button { background: rgba(100,180,255,.16); color: #7FB8FF; }',

    /* ── ④ 회원 탈퇴 · 내 데이터 삭제 — 파괴적 행 ─────────────────────────── */
    'html:root[data-theme] body #sg5SettingsBackdrop #v184SetDeleteRow { color: #C81E1E !important; background: rgba(229,72,77,.06) !important; }',
    'html:root[data-theme] body #sg5SettingsBackdrop #v184SetDeleteRow .sg5-set-row-t { color: #C81E1E !important; font-weight: 700 !important; }',
    'html:root[data-theme] body #sg5SettingsBackdrop #v184SetDeleteRow .sg5-set-sub { color: #A63732 !important; }',
    'html:root[data-theme] body #sg5SettingsBackdrop #v184SetDeleteRow .sg5-set-chev { color: #C81E1E !important; }',
    'html:root[data-theme] body #sg5SettingsBackdrop #v184SetDeleteRow .sg5-set-ic { background: #E5484D !important; color: #FFFFFF !important; }',
    'html:root[data-theme="dark"] body #sg5SettingsBackdrop #v184SetDeleteRow { color: #FF6961 !important; background: rgba(255,69,58,.12) !important; }',
    'html:root[data-theme="dark"] body #sg5SettingsBackdrop #v184SetDeleteRow .sg5-set-row-t { color: #FF6961 !important; }',
    'html:root[data-theme="dark"] body #sg5SettingsBackdrop #v184SetDeleteRow .sg5-set-sub { color: #FF9F99 !important; }',
    'html:root[data-theme="dark"] body #sg5SettingsBackdrop #v184SetDeleteRow .sg5-set-chev { color: #FF6961 !important; }',
    'html:root[data-theme="dark"] body #sg5SettingsBackdrop #v184SetDeleteRow .sg5-set-ic { background: #FF453A !important; }',
    'html:root[data-theme] body #sg5SettingsBackdrop .v534-danger-sep {',
    '  height: 8px; border-top: .5px solid var(--ios2-hair, rgba(60,60,67,.10)); border-bottom: .5px solid var(--ios2-hair, rgba(60,60,67,.10));',
    '  background: rgba(120,120,128,.06); pointer-events: none;',
    '}',
    'html:root[data-theme="dark"] body #sg5SettingsBackdrop .v534-danger-sep { background: rgba(255,255,255,.04); }',

    /* ── ④ 홈에서 + 글쓰기 FAB 숨김 — 소통 > 사랑방에서만 (v314 로드 전에도) ── */
    'html:root[data-theme] body .sg5cm-fab { display: none !important; }',
    'html:root[data-theme] body[data-rv-tab="lounge"] .sg5cm-fab {',
    '  display: inline-flex !important; align-items: center; justify-content: center; gap: 5px;',
    '  position: fixed; right: 14px; bottom: calc(var(--rv-tabbar-h, 64px) + 16px); z-index: 70; border: 0;',
    '}',
    'html:root[data-theme] body[data-rv-tab="lounge"][data-sg5sub]:not([data-sg5sub="lng-sarang"]) .sg5cm-fab { display: none !important; }',
    'html:root[data-theme] body.sg5cm-offline .sg5cm-fab { display: none !important; }'
  ].join('\n');

  /* ── 0-2) 작은 도구 ─────────────────────────────────────────────────── */
  function $(id) { return D.getElementById(id); }
  function qsa(sel, root) {
    try { return [].slice.call((root || D).querySelectorAll(sel)); } catch (e) { return []; }
  }
  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function safe(fn) { try { return fn(); } catch (e) { try { console.warn('[v534]', e); } catch (e2) {} } }

  function injectCss() {
    var el = $('sg5V534Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V534Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== 'v534') {
      el.textContent = CSS;
      el.setAttribute('data-v', 'v534');
    }
  }

  /* ── ③ 검색창 + 점프 칩 ────────────────────────────────────────────── */
  function ensureSearchWrap(inner) {
    var wrap = $('v534SearchWrap');
    if (!wrap) {
      wrap = D.createElement('div');
      wrap.id = 'v534SearchWrap';
      wrap.className = 'v534-search-wrap';
      wrap.innerHTML =
        '<div class="v534-toprow">'
        + '<div class="v534-search-box">'
        + '<svg class="v534-search-ic" aria-hidden="true" focusable="false"><use href="#i-search"></use></svg>'
        + '<input id="v534SearchInput" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" placeholder="설정 검색 (예: 알림, 유리, 글자)" aria-label="설정 검색">'
        + '<button type="button" id="v534SearchClear" aria-label="검색어 지우기" hidden>✕</button>'
        + '</div>'
        + '</div>'
        + '<div class="v534-jump" id="v534Jump" role="group" aria-label="설정 구역 바로 가기">'
        + '<button type="button" class="v534-chip" data-v534-go="member">회원·단지</button>'
        + '<button type="button" class="v534-chip" data-v534-go="own">조합원 인증</button>'
        + '<button type="button" class="v534-chip" data-v534-go="screen">화면·글씨</button>'
        + '<button type="button" class="v534-chip" data-v534-go="alert">알림</button>'
        + '<button type="button" class="v534-chip" data-v534-go="app">앱·공유</button>'
        + '<button type="button" class="v534-chip" data-v534-go="center">안내센터</button>'
        + '<button type="button" class="v534-chip" data-v534-go="data">데이터</button>'
        + '<button type="button" class="v534-chip" data-v534-go="service">서비스 정보</button>'
        + '</div>';
      var title = inner.querySelector('.sg5-set-title');
      if (title && title.parentNode === inner) inner.insertBefore(wrap, title.nextSibling);
      else {
        var top = inner.querySelector(':scope > .sg5-set-top');
        if (top && top.parentNode === inner) inner.insertBefore(wrap, top.nextSibling);
        else inner.insertBefore(wrap, inner.firstChild);
      }
    }
    bindSearch();
    safe(ensureTopbar);
    keepJumpChips();
    return wrap;
  }

  /* v534 가 처음 박은 점프 칩 6개만 있을 때 새 2개(조합원 인증 · 서비스 정보)를 덧붙인다 */
  function keepJumpChips() {
    var jump = $('v534Jump');
    if (!jump) return;
    if (jump.querySelector('[data-v534-go="own"]')) return;
    var mk = function (key, label) {
      var b = D.createElement('button');
      b.type = 'button'; b.className = 'v534-chip';
      b.setAttribute('data-v534-go', key); b.textContent = label;
      return b;
    };
    var own = mk('own', '조합원 인증'), svc = mk('service', '서비스 정보');
    var after = jump.querySelector('[data-v534-go="member"]');
    if (after && after.nextSibling) jump.insertBefore(own, after.nextSibling); else jump.insertBefore(own, jump.firstChild);
    jump.appendChild(svc);
  }

  /* v538 — 고정 머리줄: 원래 상단에 따로 있던 ‹ 뒤로가기 버튼과 “설정” 제목을 검색줄 왼쪽으로 들인다 */
  function ensureTopbar() {
    var wrap = $('v534SearchWrap');
    if (!wrap) return;
    var row = wrap.querySelector('.v534-toprow');
    var sb = wrap.querySelector('.v534-search-box');
    if (!row) {
      row = D.createElement('div');
      row.className = 'v534-toprow';
      wrap.insertBefore(row, sb || wrap.firstChild);
      if (sb) row.appendChild(sb);
    }
    if (row.getAttribute('data-v538') === '1') return;
    row.setAttribute('data-v538', '1');
    var back = $('sg5SetCloseBtn');
    if (back && back.parentNode !== row) {
      row.insertBefore(back, row.firstChild);
    }
    var title = $('sg5SettingsBackdrop') ? $('sg5SettingsBackdrop').querySelector('.sg5-set-title') : null;
    if (title && title.parentNode !== row) {
      if (sb && sb.parentNode === row) row.insertBefore(title, sb); else row.appendChild(title);
    }
  }

  /* v538 — 스크롤이 내려가면 점프 칩 줄을 접어 고정 머리줄을 44px 한 줄(≈56px)로 유지.
     머리줄 높이가 바뀌면 보이던 내용이 튀지 않게 scrollTop 을 같은 만큼 보정한다.
     (90/30px 히스테리시스로 경계에서 접쨀다 펼쳤다 하지 않게) */
  function setWrapCls(w, cls, on, compensate) {
    if (!w || w.classList.contains(cls) === on) return;
    var bd = $('sg5SettingsBackdrop');
    var h0 = w.getBoundingClientRect().height;
    w.classList.toggle(cls, on);
    var h1 = w.getBoundingClientRect().height;
    var dh = h1 - h0;
    if (compensate && bd && Math.abs(dh) > 0.5 && bd.scrollTop > 0) {
      try { bd.scrollTop = Math.max(0, bd.scrollTop + dh); } catch (e) {}
    }
  }
  function syncStuck() {
    var bd = $('sg5SettingsBackdrop'), wrap = $('v534SearchWrap');
    if (!bd || !wrap) return;
    if (Date.now() < jumpUntil) return;   /* 점프 칩 이동 중에는 접힌 상태를 유지 */
    var s = bd.scrollTop;
    var stuck = wrap.classList.contains('is-stuck');
    if (!stuck && s > 90) setWrapCls(wrap, 'is-stuck', true, true);
    else if (stuck && s < 30) setWrapCls(wrap, 'is-stuck', false, true);
  }
  function wireScroll() {
    var bd = $('sg5SettingsBackdrop'), wrap = $('v534SearchWrap');
    if (!bd || !wrap) return;
    if (!bd.__v534scroll) {
      bd.__v534scroll = 1;
      bd.addEventListener('scroll', function () { syncStuck(); }, { passive: true });
    }
    syncStuck();
  }

  function bindSearch() {
    var inp = $('v534SearchInput');
    if (!inp || inp.__v534) return;
    inp.__v534 = 1;
    inp.addEventListener('input', function () { qRaw = inp.value || ''; applyFilter(); });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); try { inp.blur(); } catch (e2) {} }
      else if (e.key === 'Escape') { qRaw = ''; inp.value = ''; applyFilter(); }
    });
    inp.addEventListener('focus', function () {
      var w = $('v534SearchWrap'); if (w) w.classList.add('is-focus');
    });
    inp.addEventListener('blur', function () {
      /* 점프 칩을 누르는 사이 blur 가 먼저 와도 클릭이 끝날 때까지 잠시 펼침을 유지 */
      setTimeout(function () {
        var w = $('v534SearchWrap');
        if (w && D.activeElement !== inp) setWrapCls(w, 'is-focus', false, true);
      }, 260);
    });
    var clr = $('v534SearchClear');
    if (clr) clr.addEventListener('click', function () {
      qRaw = ''; inp.value = ''; applyFilter();
      try { inp.focus(); } catch (e) {}
    });
    var jump = $('v534Jump');
    if (jump) jump.addEventListener('click', function (e) {
      var c = e.target && e.target.closest ? e.target.closest('.v534-chip') : null;
      if (!c) return;
      var sec = secByKey(c.getAttribute('data-v534-go'));
      if (!sec) return;
      if (qRaw) { qRaw = ''; inp.value = ''; applyFilter(); }
      try { inp.blur(); } catch (e3) {}
      /* 스크롤 전에 칩 줄을 먼저 접어 두어 이동 중 레이아웃이 튀지 않게 */
      var w0 = $('v534SearchWrap');
      if (w0) {
        if (w0.classList.contains('is-focus')) setWrapCls(w0, 'is-focus', false, false);
        if (!w0.classList.contains('is-stuck')) setWrapCls(w0, 'is-stuck', true, false);
      }
      scrollToSec(sec);
      jumpUntil = Date.now() + 1000;
      setTimeout(function () { syncStuck(); }, 1050);
      try { if (W.SG5 && typeof W.SG5.haptic === 'function') W.SG5.haptic(); } catch (e2) {}
    });
  }

  function secByKey(key) {
    if (key === 'member') return findSecByLabel(/회원\s*·\s*내\s*단지/);
    if (key === 'own') return $('ownSetSec') || findSecByLabel(/조합원\s*인증/);
    if (key === 'screen') return $('v534SecScreen');
    if (key === 'alert') return $('v534SecAlert');
    if (key === 'app') return $('v534SecApp');
    if (key === 'center') return findSecByLabel(/안내센터/);
    if (key === 'data') return $('v184SetSec');
    if (key === 'service') return findSecByLabel(/서비스\s*정보/);
    return null;
  }

  function scrollToSec(sec) {
    var bd = $('sg5SettingsBackdrop');
    if (!bd || !sec) return;
    /* 스크롤 중에는 점프 칩 줄이 접혀 머리줄 한 줄(44px + 위아래 6px 여백)만 남는다 */
    var wrap = $('v534SearchWrap');
    var stickyH = 56;
    if (wrap) {
      var tr = wrap.querySelector('.v534-toprow');
      if (tr) stickyH = Math.round(tr.getBoundingClientRect().height) + 12;
      /* 아직 펼쳐져 있으면 접힌 뒤의 내용 위치(높이 차이만큼 올라간다)를 기준으로 잡는다 */
      var curH = wrap.getBoundingClientRect().height;
      if (curH > stickyH + 1) {
        var extra = curH - stickyH;
        var topE = sec.getBoundingClientRect().top - bd.getBoundingClientRect().top + bd.scrollTop - curH - 8;
        var topC = sec.getBoundingClientRect().top - bd.getBoundingClientRect().top + bd.scrollTop - stickyH - 8 - extra;
        var top = Math.max(0, Math.round(topE <= 90 ? topE : topC));
        return scrollBd(bd, top);
      }
    }
    var top2 = sec.getBoundingClientRect().top - bd.getBoundingClientRect().top + bd.scrollTop - stickyH - 8;
    top2 = Math.max(0, Math.round(top2));
    scrollBd(bd, top2);
  }
  function scrollBd(bd, top) {
    var reduce = false;
    try {
      var rm = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)');
      reduce = (rm && rm.matches) || D.documentElement.getAttribute('data-motion') === 'reduce';
    } catch (e) {}
    try { bd.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' }); }
    catch (e2) { bd.scrollTop = top; }
  }

  /* ── ① · ② 섹션 재구성 ──────────────────────────────────────────────── */
  function findSecByLabel(re) {
    var inner = $('sg5SettingsBackdrop') ? $('sg5SettingsBackdrop').querySelector('.sg5-set-in') : null;
    if (!inner) return null;
    var found = null;
    qsa('.sg5-set-sec', inner).forEach(function (s) {
      if (found) return;
      var l = s.querySelector(':scope > .sg5-set-label');
      if (l && re.test(l.textContent || '')) found = s;
    });
    return found;
  }

  function mkSec(inner, id, label) {
    var sec = $(id);
    if (!sec) {
      sec = D.createElement('div');
      sec.className = 'sg5-set-sec';
      sec.id = id;
      sec.innerHTML = '<div class="sg5-set-label"></div>';
      inner.appendChild(sec);
    }
    var lab = sec.querySelector(':scope > .sg5-set-label');
    if (!lab) {
      lab = D.createElement('div');
      lab.className = 'sg5-set-label';
      sec.insertBefore(lab, sec.firstChild);
    }
    if (lab.textContent !== label) lab.textContent = label;
    return sec;
  }

  function ensureDesc(sec, id, text) {
    if (!sec) return;
    var el = $(id);
    if (!el) {
      el = D.createElement('div');
      el.id = id;
      el.className = 'v534-sec-desc';
      var lab = sec.querySelector(':scope > .sg5-set-label');
      if (lab && lab.parentNode === sec) sec.insertBefore(el, lab.nextSibling);
      else sec.insertBefore(el, sec.firstChild);
    }
    if (el.textContent !== text) el.textContent = text;
  }

  /* sec 자식 중 label·desc 뒤에 units 를 주어진 순서로 — 이미 제자리면 건드리지 않는다 */
  function moveUnits(sec, units) {
    if (!sec) return;
    var lab = sec.querySelector(':scope > .sg5-set-label');
    var desc = sec.querySelector(':scope > .v534-sec-desc');
    var cursor = desc ? desc.nextSibling : (lab ? lab.nextSibling : sec.firstChild);
    for (var i = 0; i < units.length; i++) {
      var n = units[i];
      if (!n) continue;
      if (n === cursor) { cursor = n.nextSibling; continue; }
      sec.insertBefore(n, cursor || null);
    }
  }

  function ensureOrder(inner, ordered) {
    var cursor = inner.firstChild;
    for (var i = 0; i < ordered.length; i++) {
      var n = ordered[i];
      if (!n) continue;
      if (n === cursor) { cursor = cursor.nextSibling; continue; }
      inner.insertBefore(n, cursor || null);
    }
  }

  function setRowTitle(rowId, title, sub) {
    var row = $(rowId);
    if (!row) return;
    var t = row.querySelector('.sg5-set-row-t');
    if (!t) return;
    var first = null;
    for (var i = 0; i < t.childNodes.length; i++) {
      var nd = t.childNodes[i];
      if (nd.nodeType === 3 && norm(nd.nodeValue)) { first = nd; break; }
    }
    if (!first) { first = D.createTextNode(''); t.insertBefore(first, t.firstChild); }
    if (first.nodeValue !== title) first.nodeValue = title;
    var subEl = t.querySelector('.sg5-set-sub');
    if (subEl && typeof sub === 'string' && subEl.textContent !== sub) subEl.textContent = sub;
  }

  function organize() {
    var bd = $('sg5SettingsBackdrop');
    if (!bd) return;
    var inner = bd.querySelector('.sg5-set-in');
    if (!inner) return;
    if (!$('sg5SetThemeRow') || !$('sg5SetPushRow') || !$('sg5SetProfileRow')) return;

    /* ② 기존 `화면 · 앱 설정` 섹션을 `화면 · 글씨` 로 재사용 */
    var oldScreen = null;
    qsa('.sg5-set-sec', inner).forEach(function (s) {
      if (oldScreen) return;
      var l = s.querySelector(':scope > .sg5-set-label');
      if (l && /화면\s*·\s*앱\s*설정/.test(l.textContent || '')) oldScreen = s;
    });
    if (oldScreen) {
      if (oldScreen.id !== 'v534SecScreen') oldScreen.id = 'v534SecScreen';
      var ol = oldScreen.querySelector(':scope > .sg5-set-label');
      if (ol && ol.textContent !== '화면 · 글씨') ol.textContent = '화면 · 글씨';
    }

    var secScreen = $('v534SecScreen') || mkSec(inner, 'v534SecScreen', '화면 · 글씨');
    var secAlert = mkSec(inner, 'v534SecAlert', '알림');
    var secApp = mkSec(inner, 'v534SecApp', '앱 · 공유');

    var secMember = findSecByLabel(/회원\s*·\s*내\s*단지/);
    var secOwn = $('ownSetSec');
    var secCenter = findSecByLabel(/안내센터/);
    var secData = $('v184SetSec');
    var secService = findSecByLabel(/서비스\s*정보/);

    /* ② 화면 · 글씨 */
    ensureDesc(secScreen, 'v534ScreenDesc', '대비 강화는 유리 표면 글자에, 고대비 화면은 화면 전체에 적용됩니다.');
    setRowTitle('v237GlassContrastRow', '유리 대비 강화', '유리를 투명하게 해도 유리 위 글자가 또렷하게');
    setRowTitle('v184SetContrastRow', '고대비 화면 (전체)', '화면 전체의 글자·테두리 대비를 높입니다');
    var fsRow = $('sg5SetFsPills') ? $('sg5SetFsPills').closest('.sg5-set-row') : null;
    moveUnits(secScreen, [
      fsRow, $('sg5SetZTap'), $('sg5SetThemeRow'), $('v237GlassBox'), $('v184SetContrastRow'),
      $('v185SetBhRow'), $('sg5SetSeasonRow'), $('v184SetA11yRow'), $('v184SetCbRow'),
      $('v184SetSaverRow'), $('v185SetTermRow')
    ]);

    /* ② · ① 알림 — 기본 스위치 + 개별 소식 4종을 한 카드로 */
    ensureDesc(secAlert, 'v534AlertDesc', '맨 위 알림 받기를 켜면, 아래에서 켠 소식만 아침 7시에 보내 드립니다.');
    var topics = $('v198SetTopics');
    if (topics) {
      if (topics.className !== 'v534-subgroup') topics.className = 'v534-subgroup';
      var tl = topics.querySelector(':scope > .sg5-set-label');
      if (tl && tl.textContent !== '알림 받을 소식 4종') tl.textContent = '알림 받을 소식 4종';
    }
    moveUnits(secAlert, [$('sg5SetPushRow'), $('sg5SetPushTestRow'), $('v200SetNotiRow'), topics]);

    /* ② 앱 · 공유 */
    moveUnits(secApp, [
      $('sg5SetLockRow'), $('sg5SetAsmRow'), $('v242ReachRow'), $('v234SetRows'), $('sg5SetFeedRow'),
      $('sg5SetApkRow'), $('sg5SetShareRow'), $('sg5SetInstallRow'), $('sg5SetRefreshRow')
    ]);

    /* ① 중복 `처음 안내 다시 하기`(v185) — 섹션째 숨김(노드·ID·핸들러 보존) */
    var hideSec = $('v185SetSec');
    if (hideSec) {
      if (hideSec.parentNode !== inner) inner.appendChild(hideSec);
      if (hideSec.style.display !== 'none') hideSec.style.display = 'none';
    }

    /* ② · ③ 위에서 아래 순서 */
    ensureOrder(inner, [
      inner.querySelector(':scope > .sg5-set-top'),
      inner.querySelector(':scope > .sg5-set-title'),
      $('v534SearchWrap'),
      $('v243QcSetRow'),
      secMember, secOwn, secScreen, secAlert, secApp, secCenter, secData, secService,
      $('v534NoRes'), hideSec
    ]);
  }

  /* ── ⑤ 빠른 설정 상태 요약 ──────────────────────────────────────────── */
  function fsCur() {
    var v = D.documentElement.getAttribute('data-fs');
    if (v === 'large' || v === 'xlarge' || v === 'normal') return v;
    try { v = localStorage.getItem('sg5_fs'); } catch (e) {}
    return (v === 'large' || v === 'xlarge') ? v : 'normal';
  }
  function glassCur() {
    var r = $('v237GlassRange');
    if (r && r.value !== '' && r.value != null) {
      var n = Number(r.value);
      if (!isNaN(n)) return Math.round(n);
    }
    try {
      var d = JSON.parse(localStorage.getItem('sg5_glass_v1') || 'null');
      if (d && d.v != null) return Math.round(Number(d.v) || 0);
    } catch (e) {}
    return 50;
  }
  function updateSummary() {
    var sum = $('v534QcSum');
    if (!sum) return;
    var fs = fsCur();
    var fsTxt = fs === 'xlarge' ? '아주크게' : (fs === 'large' ? '크게' : '보통');
    var html = D.documentElement;
    var dark = html.getAttribute('data-theme') === 'dark';
    var parts = [fsTxt, dark ? '다크' : '라이트', '유리 ' + glassCur() + '%'];
    if (html.getAttribute('data-bighand') === '1') parts.push('큰손');
    if (html.getAttribute('data-contrast') === 'high') parts.push('고대비');
    if (html.getAttribute('data-sg5-contrast') === '1') parts.push('유리 대비 강화');
    var txt = parts.join(' · ');
    if (sum.textContent !== txt) sum.textContent = txt;
  }
  function ensureSummary() {
    var row = $('v243QcSetRow');
    if (!row) return;
    var t = row.querySelector('.sg5-set-row-t');
    if (!t) return;
    var sub = t.querySelector('.sg5-set-sub');
    if (sub && !sub.__v534) {
      sub.__v534 = 1;
      sub.textContent = '눌러서 제어 센터 열기 · 헤더 오른쪽 위에서 아래로 쓸어내려도 열립니다';
    }
    var sum = $('v534QcSum');
    if (!sum) {
      sum = D.createElement('span');
      sum.id = 'v534QcSum';
      sum.className = 'v534-qc-sum';
      sum.setAttribute('role', 'status');
      sum.setAttribute('aria-live', 'polite');
      t.appendChild(sum);
    }
    updateSummary();
  }

  /* ── ④ 회원 탈퇴 행 — 파괴적 톤 ──────────────────────────────────────── */
  function ensureDanger() {
    var row = $('v184SetDeleteRow');
    if (!row) return;
    if (!row.classList.contains('v534-danger')) row.classList.add('v534-danger');
    var sep = $('v534DangerSep');
    if (!sep) {
      sep = D.createElement('div');
      sep.id = 'v534DangerSep';
      sep.className = 'v534-danger-sep';
      sep.setAttribute('aria-hidden', 'true');
    }
    if (row.previousSibling !== sep && row.parentNode) row.parentNode.insertBefore(sep, row);
  }

  /* ── ⑥ 스위치 role="switch" + aria-checked ──────────────────────────── */
  function syncSwitches() {
    var bd = $('sg5SettingsBackdrop');
    if (!bd) return;
    qsa('.sg5-set-row', bd).forEach(function (row) {
      var sw = null;
      for (var i = 0; i < row.children.length; i++) {
        var c = row.children[i];
        if (c.classList && c.classList.contains('sg5-switch')) { sw = c; break; }
      }
      if (!sw) return;
      if (row.getAttribute('role') !== 'switch') row.setAttribute('role', 'switch');
      var want = sw.classList.contains('is-on') ? 'true' : 'false';
      if (row.getAttribute('aria-checked') !== want) row.setAttribute('aria-checked', want);
      if (row.getAttribute('data-v534-sw') !== '1') row.setAttribute('data-v534-sw', '1');
    });
  }

  /* ── ③ 검색 필터 ────────────────────────────────────────────────────── */
  /* v538 — 섹션 이름(.sg5-set-label)과 동의어도 함께 찾는다:
     글씨↔글자 · 조합원↔인증 · 서비스↔버전/정보 */
  var SYN = {
    '글씨': ['글자'], '글자': ['글씨'],
    '조합원': ['인증'], '인증': ['조합원'],
    '서비스': ['버전', '정보'], '버전': ['서비스', '정보'],
    '정보': ['서비스', '버전']
  };
  function rowMatches(r, q) {
    var hay = norm(r.textContent).toLowerCase();
    var sec = r.closest ? r.closest('.sg5-set-sec') : null;
    if (sec) {
      var lab = sec.querySelector(':scope > .sg5-set-label');
      if (lab) hay += ' ' + norm(lab.textContent).toLowerCase();
    }
    if (hay.indexOf(q) !== -1) return true;
    var alts = SYN[q];
    if (alts) {
      for (var i = 0; i < alts.length; i++) {
        if (hay.indexOf(alts[i]) !== -1) return true;
      }
    }
    return false;
  }
  function applyFilter() {
    var bd = $('sg5SettingsBackdrop');
    var inner = bd ? bd.querySelector('.sg5-set-in') : null;
    if (!inner) return;
    var q = norm(qRaw).toLowerCase();
    var active = !!q;
    var visible = 0;
    /* v538 — 검색을 시작하면 걸러진 결과를 맨 위부터 보여 준다 */
    if (active && !wasActive) { try { bd.scrollTop = 0; } catch (e) {} }
    wasActive = active;
    qsa('.sg5-set-row', inner).forEach(function (r) {
      if (r.closest('#v185SetSec')) return;
      var hide;
      if (!active) hide = false;
      else if (r.id === 'v243QcSetRow') hide = true;
      else hide = !rowMatches(r, q);
      if (r.classList.contains('v534-fhide') !== hide) r.classList.toggle('v534-fhide', hide);
      if (active && !hide) visible++;
    });
    qsa('#v237GlassBox, #v234SetRows, .v534-subgroup', inner).forEach(function (box) {
      if (box.closest('#v185SetSec')) return;
      var any = qsa('.sg5-set-row', box).some(function (r) { return !r.classList.contains('v534-fhide'); });
      var hide = active && !any;
      if (box.classList.contains('v534-ghide') !== hide) box.classList.toggle('v534-ghide', hide);
    });
    qsa('.sg5-set-sec', inner).forEach(function (sec) {
      if (sec.id === 'v185SetSec' || sec.classList.contains('v534-subgroup')) return;
      var any = qsa('.sg5-set-row', sec).some(function (r) { return !r.classList.contains('v534-fhide'); });
      var hide = active && !any;
      if (sec.classList.contains('v534-shide') !== hide) sec.classList.toggle('v534-shide', hide);
    });
    qsa('.v534-sec-desc, #v198TopicHint', inner).forEach(function (el) {
      var hide = active;
      if (el.classList.contains('v534-fhide') !== hide) el.classList.toggle('v534-fhide', hide);
    });
    var nores = $('v534NoRes');
    if (nores) {
      var showNo = active && visible === 0;
      if (nores.hidden !== !showNo) nores.hidden = !showNo;
    }
    var clear = $('v534SearchClear');
    if (clear && clear.hidden !== !active) clear.hidden = !active;
  }

  function ensureNoRes(inner) {
    var el = $('v534NoRes');
    if (!el) {
      el = D.createElement('div');
      el.id = 'v534NoRes';
      el.className = 'v534-nores';
      el.hidden = true;
      el.innerHTML = '<b>찾는 설정이 없어요</b><span>다른 낱말로 찾아보거나 검색어를 지워 주세요. (예: 글자, 알림, 조합원)</span>'
        + '<button type="button" id="v534NoResClear">검색어 지우기</button>';
      inner.appendChild(el);
    }
    var b = $('v534NoResClear');
    if (b && !b.__v534) {
      b.__v534 = 1;
      b.addEventListener('click', function () {
        var inp = $('v534SearchInput');
        qRaw = ''; if (inp) inp.value = '';
        applyFilter();
        try { if (inp) inp.focus(); } catch (e) {}
      });
    }
    return el;
  }

  /* ── 실행 ───────────────────────────────────────────────────────────── */
  var running = false;
  function run() {
    if (running) return;
    running = true;
    try {
      safe(injectCss);
      var bd = $('sg5SettingsBackdrop');
      var inner = bd ? bd.querySelector('.sg5-set-in') : null;
      if (inner) {
        safe(function () { ensureSearchWrap(inner); });
        safe(function () { ensureNoRes(inner); });
        safe(organize);
        safe(ensureSummary);
        safe(ensureDanger);
        safe(function () { wireScroll(); });
        safe(applyFilter);
        safe(syncSwitches);
      }
    } finally { running = false; }
  }

  var queued = 0;
  function kick(ms) {
    if (queued) return;
    queued = setTimeout(function () { queued = 0; run(); }, ms == null ? 100 : ms);
  }

  function boot() {
    run();
    var bd = $('sg5SettingsBackdrop');
    if (W.MutationObserver) {
      if (bd) {
        try {
          new MutationObserver(function () { if (!running) kick(120); })
            .observe(bd, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'aria-checked', 'hidden'] });
        } catch (e) {}
      }
      try {
        new MutationObserver(function () { kick(100); })
          .observe(D.documentElement, { attributes: true, attributeFilter: ['data-fs', 'data-theme', 'data-bighand', 'data-contrast', 'data-sg5-contrast'] });
      } catch (e) {}
    }

    /* 설정을 열 때 — 검색어 초기화 + 최신 상태로 다시 */
    var orig = W.sg5OpenSettings;
    if (typeof orig === 'function' && !orig.__v534w) {
      var wrapped = function () {
        var r;
        try { r = orig.apply(this, arguments); }
        finally {
          qRaw = '';
          var inp = $('v534SearchInput');
          if (inp) inp.value = '';
          setTimeout(function () { run(); }, 30);
          setTimeout(function () { run(); }, 360);
        }
        return r;
      };
      wrapped.__v534w = 1;
      try { W.sg5OpenSettings = wrapped; } catch (e) {}
    }

    /* 설정 안 클릭·슬라이더 변경 → 스위치 상태·요약 갱신 */
    D.addEventListener('click', function (e) {
      var b = $('sg5SettingsBackdrop');
      if (!b || !b.classList.contains('is-open')) return;
      if (e.target && e.target.closest && e.target.closest('#sg5SettingsBackdrop')) {
        setTimeout(function () { safe(syncSwitches); safe(updateSummary); }, 60);
      }
    }, true);
    D.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'v237GlassRange') { safe(updateSummary); }
    }, true);
    D.addEventListener('change', function (e) {
      if (e.target && e.target.id === 'v237GlassRange') { setTimeout(function () { safe(updateSummary); }, 30); }
    }, true);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  [150, 450, 1000, 2000, 3500, 5500].forEach(function (ms) { setTimeout(run, ms); });

  W.__sg5V534 = {
    run: run, organize: organize, applyFilter: applyFilter, syncSwitches: syncSwitches,
    updateSummary: updateSummary, scrollToSec: scrollToSec
  };
})();
