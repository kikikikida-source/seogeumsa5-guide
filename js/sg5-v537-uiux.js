/* ══════════════════════════════════════════════════════════════════════════════
   v537 · UI/UX 6대 관점 — 전체 메뉴 80개 정리 (2026-12-23) · 1~6번 전체 적용

   ① [정보 구조 IA]  `내 돈 · 사업` 한 덩어리에 몰려 있던 39개를 3소그룹으로 나눈다.
      · 분담금·세금·대출 (20)   내 집 리포트 · 분담금 계산 · 권리가액 가늠 · 세금 진단/계산 ·
                                  이주비·대출 · 안전마진 · 분담금 검증 · 통지서 검산 · 손익분기 ·
                                  사업수지 · 공동명의 · 청산 비교 · 자산가치 · 납부 영수증 ·
                                  이주비 사전 점검 · 상가 조합원 · 세입자 몫
      · 사업 현황·일정 (13)     사업 단계 · 단지·설계변경 · 추진 연대기 · 사업 지연 비용 ·
                                  쟁점 팩트체크 · 공문 수치 타임라인 · 구역 1:1 비교 ·
                                  의결 이행 추적 · 내 D-Day · 3D 일조량 · 단계별 지연 지도 ·
                                  안건 영향 시뮬레이터 · 1분 재개발상식
      · 이주·명도·권리 (6)      조합원 권리 · 정상화 체크 · 명도 타임라인 ·
                                  이사일 역산 플래너 · 이주 4년 살 곳 비교 · 조합원 지위 승계
      기존 항목 노드(a.sg5am-it)는 그대로 옮겨 담는다 — 검색 data-k·딥링크·롱프레스 편집 유지.

   ② [레이아웃 Layout]  같은 `#location` 을 가리키는 `입지 지도` 와 `부산정비현황` 에
      구분 캡션(우리 구역 입지·주변 / 부산 전체 구역 현황)을 붙이고, 소그룹마다
      캡슐 제목 + 개수 + 옅은 구분선·간격으로 39개 긴 세로 나열의 균형을 맞춘다.

   ③ [내비게이션 Navigation]  검색창 바로 아래에 카테고리 점프 칩 5개
      (소식 · 돈·사업 · 자료·총회 · 소통·지도 · 내 정보)를 둔다. 한 번 누르면
      `.sg5am-body` 가 해당 그룹으로 부드럽게 스크롤한다. iOS 불투명 유리질감·
      다크모드 대응, 칩 높이 44px(터치 영역). 스크롤 위치에 따라 활성 칩이 바뀐다.

   ④ [사용성 Usability]  `자료실·PDF` 가 `#sg5LegalCheckboard`(법정 정보공개 체크보드)로
      잘못 연결돼 있던 것을 실제 자료실 앵커 `#archive` 로 바로잡는다.
      · 원본 CATALOG(`go`)·홈 정적 마크업과 함께, 이 모듈에서도 전체 메뉴 시트의
        `archive` 항목과 홈 `자주 쓰는 메뉴` 의 `자료실·PDF` 링크를 `#archive` 로 맞춘다.

   ⑤ [동선 User Flow]  검색창 안내문구를 현재 목록에 없는 `만화` 대신
      `메뉴 찾기 (예: 분담금, 학군, 서류)` 로 바꾼다.
      최근에 연 메뉴를 localStorage(`sg5_recent_menu_v1`, 최대 5개)에 기억해
      시트 맨 위에 가로 칩 한 줄로만 보여 준다(과밀 없게, 검색 중에는 숨김).

   ⑥ [어포던스 Affordance]  일반 메뉴와 똑같이 보이던 `회원관리`(#memberAdmin)에
      `운영진` 배지(파란 캡슐)를 붙여 운영진 전용임을 분명히 한다.

   원칙: 기능·ID·저장소 키·기존 클릭 핸들러·80개 항목 수는 그대로.
   ══════════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v537) return;
  window.__sg5v537 = 1;

  var D = document, W = window;

  /* ── ① 내 돈 · 사업 39개 → 3소그룹 ───────────────────────────────────── */
  var SUBGROUPS = [
    { key: 'money', label: '분담금·세금·대출', ids: [
      'myReport', 'calc', 'rightValueCalc', 'taxDiagnosis', 'taxCalc',
      'moveLoanCalc', 'fundPlan', 'safetyMargin', 'loanDsrCalc', 'sg5Feasibility',
      'sg5NoticeVerify', 'sg5BreakevenChart', 'sg5Budget100', 'sg5JointOwnerCalc', 'liquidationVsSale',
      'typeAssetCompare', 'sg5PaymentLedger', 'sg5MoveLoanBlockCheck', 'sg5StoreOwnerCalc', 'sg5TenantComp'
    ] },
    { key: 'project', label: '사업 현황·일정', ids: [
      'progress', 'design', 'timeline', 'delay', 'facts',
      'docTimeline', 'zoneCompare', 'resolution', 'sg5DdayCalendar', 'sun3d',
      'sg5DelayMap', 'sg5AgendaImpact', 'lesson'
    ] },
    { key: 'move', label: '이주·명도·권리', ids: [
      'rights', 'action', 'sg5LeaseTimeline', 'sg5MoveCountdown', 'sg5TempHome', 'sg5Succession'
    ] }
  ];

  /* ── ② 같은 #location 으로 가는 두 메뉴 구분 캡션 ───────────────────── */
  var CAPTIONS = {
    locationSite: '우리 구역 입지·주변',
    locationBusan: '부산 전체 구역 현황'
  };

  /* ── ③ 카테고리 점프 칩 5개 ─────────────────────────────────────────── */
  var JUMPS = [
    { key: 'news', label: '소식', re: /소식/ },
    { key: 'money', label: '돈·사업', re: /내\s*돈|돈\s*·\s*사업/ },
    { key: 'docs', label: '자료·총회', re: /자료\s*·\s*총회/ },
    { key: 'comm', label: '소통·지도', re: /소통/ },
    { key: 'me', label: '내 정보', re: /내\s*정보/ }
  ];

  /* ── ⑤ 최근 연 메뉴 ─────────────────────────────────────────────────── */
  var RECENT_KEY = 'sg5_recent_menu_v1';
  var RECENT_MAX = 5;
  var PLACEHOLDER = '메뉴 찾기 (예: 분담금, 학군, 서류)';
  var ARCHIVE_HASH = '#archive';

  /* ── 0-1) 스타일 ─────────────────────────────────────────────────────── */
  var CSS = [
    /* 카드 안에서 머리(고정) + 본문(스크롤) — 점프 칩이 생겨도 본문이 카드 밖으로 넘치지 않게 */
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-card {',
    '  display: flex !important; flex-direction: column !important;',
    '  overflow: hidden !important; max-height: 88vh !important;',
    '}',
    '@media (min-width: 900px) {',
    '  html:root[data-theme] #sg5AllMenuSheet .sg5am-card { max-height: 84vh !important; }',
    '}',
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-h { flex: 0 0 auto; }',
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-body { flex: 1 1 auto !important; min-height: 0 !important; max-height: none !important; }',

    /* ③ 점프 칩 — iOS 유리질감 캡슐, 44px 터치 */
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-jump {',
    '  display: flex; align-items: center; gap: 5px; margin: 8px -2px 0; padding: 1px 2px 2px;',
    '  overflow-x: auto; -webkit-overflow-scrolling: touch; scrollbar-width: none; -ms-overflow-style: none;',
    '}',
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-jump::-webkit-scrollbar { display: none; }',
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-jchip {',
    '  flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center;',
    '  min-height: 44px; padding: 0 11px; border-radius: 999px;',
    '  border: 1px solid rgba(255, 255, 255, 0.86);',
    '  background: rgba(255, 255, 255, 0.56);',
    '  -webkit-backdrop-filter: blur(16px) saturate(170%); backdrop-filter: blur(16px) saturate(170%);',
    '  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 5px 14px -9px rgba(15, 23, 42, 0.28);',
    '  color: #33475F; font-family: inherit; font-size: 0.74rem; font-weight: 800; letter-spacing: -0.02em;',
    '  white-space: nowrap; cursor: pointer; -webkit-tap-highlight-color: transparent;',
    '  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease, transform 0.12s ease;',
    '}',
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-jchip:active { transform: scale(0.96); }',
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-jchip.is-on {',
    '  background: rgba(10, 132, 255, 0.14); border-color: rgba(10, 132, 255, 0.42); color: #0A5CC4;',
    '}',
    'html:root[data-theme="dark"] #sg5AllMenuSheet .sg5am-jchip {',
    '  background: rgba(30, 40, 56, 0.62); border-color: rgba(255, 255, 255, 0.14); color: #DCE7F6;',
    '  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 5px 14px -9px rgba(0, 0, 0, 0.6);',
    '}',
    'html:root[data-theme="dark"] #sg5AllMenuSheet .sg5am-jchip.is-on {',
    '  background: rgba(95, 176, 255, 0.22); border-color: rgba(95, 176, 255, 0.5); color: #EAF1FB;',
    '}',

    /* ①·② 소그룹 캡슐 제목·구분선·간격 */
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-sub { padding: 9px 0 3px; }',
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-sub + .sg5am-sub { border-top: 1px solid rgba(148, 163, 184, 0.16); }',
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-sub[hidden] { display: none !important; }',
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-subh {',
    '  display: inline-flex; align-items: center; gap: 5px; margin: 0 0 6px 2px; padding: 4px 10px;',
    '  border-radius: 999px; background: rgba(49, 130, 246, 0.09); color: #1B56B8;',
    '  font-size: 0.7rem; font-weight: 800; letter-spacing: -0.01em; line-height: 1.2;',
    '}',
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-subh em { font-style: normal; font-weight: 700; font-size: 0.64rem; color: #4F6B8F; }',
    'html:root[data-theme="dark"] #sg5AllMenuSheet .sg5am-subh { background: rgba(95, 176, 255, 0.16); color: #B9DCFF; }',
    'html:root[data-theme="dark"] #sg5AllMenuSheet .sg5am-subh em { color: #93B8DA; }',
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-sub .sg5am-grid { gap: 8px 4px; }',

    /* ② 구분 캡션 */
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-cap {',
    '  display: block; margin-top: -2px; font-size: 0.6rem; font-weight: 700; line-height: 1.18;',
    '  color: #64748B; text-align: center; word-break: keep-all; overflow-wrap: anywhere;',
    '}',
    'html:root[data-theme="dark"] #sg5AllMenuSheet .sg5am-cap { color: #9FB0C6; }',

    /* ⑥ 운영진 배지 */
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-staff {',
    '  display: inline-flex; align-items: center; justify-content: center; margin-top: -2px; padding: 2px 7px;',
    '  border-radius: 999px; background: rgba(10, 132, 255, 0.13); color: #0A5CC4;',
    '  font-size: 0.58rem; font-weight: 800; line-height: 1.2; letter-spacing: -0.01em; white-space: nowrap;',
    '}',
    'html:root[data-theme="dark"] #sg5AllMenuSheet .sg5am-staff { background: rgba(95, 176, 255, 0.2); color: #B9DCFF; }',

    /* ⑤ 최근 연 메뉴 — 컴팩트 한 줄 */
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-recent {',
    '  padding: 4px 2px 8px; margin-bottom: 2px; border-bottom: 1px solid rgba(148, 163, 184, 0.18);',
    '}',
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-recent[hidden] { display: none !important; }',
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-recent-t {',
    '  display: block; margin: 0 0 3px 4px; font-size: 0.66rem; font-weight: 800; color: var(--muted, #6b7684);',
    '}',
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-recent-row {',
    '  display: flex; gap: 6px; overflow-x: auto; padding: 1px 2px 2px;',
    '  -webkit-overflow-scrolling: touch; scrollbar-width: none; -ms-overflow-style: none;',
    '}',
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-recent-row::-webkit-scrollbar { display: none; }',
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-rchip {',
    '  flex: 0 0 auto; min-height: 44px; padding: 0 13px; border-radius: 999px;',
    '  border: 1px solid rgba(148, 163, 184, 0.3); background: rgba(148, 163, 184, 0.1); color: #2B3B52;',
    '  font-family: inherit; font-size: 0.74rem; font-weight: 700; letter-spacing: -0.01em; white-space: nowrap;',
    '  cursor: pointer; -webkit-tap-highlight-color: transparent;',
    '}',
    'html:root[data-theme] #sg5AllMenuSheet .sg5am-rchip:active { transform: scale(0.96); }',
    'html:root[data-theme="dark"] #sg5AllMenuSheet .sg5am-rchip { background: rgba(148, 163, 184, 0.14); border-color: rgba(255, 255, 255, 0.12); color: #DCE7F6; }'
  ].join('\n');

  /* ── 0-2) 작은 도구 ─────────────────────────────────────────────────── */
  function $(id) { return D.getElementById(id); }
  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function safe(fn) { try { return fn(); } catch (e) { try { console.warn('[v537]', e); } catch (e2) {} } }
  function isReduce() {
    try { return !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  }

  function injectCss() {
    var el = $('sg5V537Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V537Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== 'v537') {
      el.textContent = CSS;
      el.setAttribute('data-v', 'v537');
    }
  }

  /* ── ⑤ 최근 연 메뉴 저장·그리기 ─────────────────────────────────────── */
  function readRecent() {
    try {
      var arr = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (x) { return typeof x === 'string' && /^[A-Za-z0-9_-]+$/.test(x); }).slice(0, RECENT_MAX);
    } catch (e) { return []; }
  }
  function writeRecent(arr) {
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(arr.slice(0, RECENT_MAX))); } catch (e) {}
  }
  function recordRecent(id) {
    if (!id) return;
    var arr = readRecent().filter(function (x) { return x !== id; });
    arr.unshift(id);
    writeRecent(arr);
    renderRecent();
  }
  function itemById(sheet, id) {
    if (!sheet) return null;
    return sheet.querySelector('.sg5am-it[data-id="' + String(id).replace(/"/g, '') + '"]');
  }
  function renderRecent() {
    var sheet = $('sg5AllMenuSheet');
    if (!sheet) return;
    var box = sheet.querySelector('#sg5AmRecent');
    var row = sheet.querySelector('#sg5AmRecentRow');
    if (!box || !row) return;
    var ids = readRecent().filter(function (id) { return !!itemById(sheet, id); });
    var sb = sheet.querySelector('#sg5AmSearch');
    var filtering = !!(sb && norm(sb.value));
    if (!ids.length || filtering) { box.hidden = true; if (!ids.length) row.innerHTML = ''; return; }
    row.innerHTML = '';
    ids.forEach(function (id) {
      var it = itemById(sheet, id);
      if (!it) return;
      var b = it.querySelector('b');
      var btn = D.createElement('button');
      btn.type = 'button';
      btn.className = 'sg5am-rchip';
      btn.setAttribute('data-recent', id);
      btn.textContent = norm(b ? b.textContent : id);
      row.appendChild(btn);
    });
    box.hidden = !row.children.length;
  }

  /* ── ①·②·④·⑥ 시트 한 번 정리 ───────────────────────────────────────── */
  function splitMoneyGroup(sheet, group) {
    var grid = group.querySelector(':scope > .sg5am-grid');
    if (!grid) return false;
    var used = {};
    var frag = D.createDocumentFragment();
    SUBGROUPS.forEach(function (sg) {
      var sub = D.createElement('div');
      sub.className = 'sg5am-sub';
      sub.setAttribute('data-sub', sg.key);
      sub.setAttribute('role', 'group');
      var head = D.createElement('h4');
      head.className = 'sg5am-subh';
      var t = D.createElement('span'); t.textContent = sg.label;
      var em = D.createElement('em'); em.textContent = sg.ids.length + '개';
      head.appendChild(t); head.appendChild(em);
      var g = D.createElement('div');
      g.className = 'sg5am-grid';
      sg.ids.forEach(function (id) {
        var a = grid.querySelector(':scope > a.sg5am-it[data-id="' + id + '"]');
        if (!a || used[id]) return;
        used[id] = 1;
        g.appendChild(a);
      });
      sub.setAttribute('aria-label', sg.label + ' ' + g.children.length + '개');
      sub.appendChild(head);
      sub.appendChild(g);
      frag.appendChild(sub);
    });
    /* 분류에 없던 항목이 생기면 잃지 않도록 그대로 뒤에 남긴다 */
    var rest = [].slice.call(grid.querySelectorAll(':scope > a.sg5am-it')).filter(function (a) { return !used[a.getAttribute('data-id')]; });
    if (rest.length) {
      var subR = D.createElement('div');
      subR.className = 'sg5am-sub';
      var gR = D.createElement('div');
      gR.className = 'sg5am-grid';
      rest.forEach(function (a) { gR.appendChild(a); });
      subR.appendChild(gR);
      frag.appendChild(subR);
    }
    group.insertBefore(frag, grid);
    grid.parentNode.removeChild(grid);
    return true;
  }

  function addCaption(sheet, id, text) {
    var it = itemById(sheet, id);
    if (!it) return;
    var cap = it.querySelector('.sg5am-cap');
    if (!cap) {
      cap = D.createElement('span');
      cap.className = 'sg5am-cap';
      it.appendChild(cap);
    }
    if (cap.textContent !== text) cap.textContent = text;
  }

  function addStaffBadge(sheet) {
    var it = itemById(sheet, 'memberAdmin');
    if (!it) return;
    if (!it.querySelector('.sg5am-staff')) {
      var sp = D.createElement('span');
      sp.className = 'sg5am-staff';
      sp.textContent = '운영진';
      it.appendChild(sp);
    }
    it.setAttribute('aria-label', '회원관리 (운영진 전용)');
  }

  function fixArchiveLink(sheet) {
    var it = itemById(sheet, 'archive');
    if (!it) return;
    if (it.getAttribute('href') !== ARCHIVE_HASH) it.setAttribute('href', ARCHIVE_HASH);
    if (it.getAttribute('data-go') !== 'archive') it.setAttribute('data-go', 'archive');
    var k = it.getAttribute('data-k') || '';
    if (k.indexOf('자료실') === -1) {
      it.setAttribute('data-k', (k + ' 자료실 PDF 자료아카이브 도서 자료실pdf archive').trim());
    }
  }

  function enhanceSheet(sheet) {
    if (!sheet || sheet.__v537) return;
    sheet.__v537 = 1;

    /* ⑤ 검색 안내문구 */
    var sBox = sheet.querySelector('#sg5AmSearch');
    if (sBox) sBox.setAttribute('placeholder', PLACEHOLDER);

    /* ① 내 돈 · 사업 → 3소그룹 */
    var groups = [].slice.call(sheet.querySelectorAll('.sg5am-g'));
    groups.forEach(function (g) {
      var h = g.querySelector(':scope > h3');
      if (h && /내\s*돈/.test(norm(h.textContent))) safe(function () { splitMoneyGroup(sheet, g); });
    });

    /* ② 중복 목적지 구분 캡션 */
    Object.keys(CAPTIONS).forEach(function (id) { addCaption(sheet, id, CAPTIONS[id]); });

    /* ④ 자료실·PDF → #archive */
    fixArchiveLink(sheet);

    /* ⑥ 회원관리 운영진 배지 */
    addStaffBadge(sheet);

    /* ③ 카테고리 점프 칩 */
    var head = sheet.querySelector('.sg5am-h');
    var search = sheet.querySelector('.sg5am-search');
    if (head && search && !sheet.querySelector('#sg5AmJump')) {
      var jump = D.createElement('div');
      jump.id = 'sg5AmJump';
      jump.className = 'sg5am-jump';
      jump.setAttribute('role', 'group');
      jump.setAttribute('aria-label', '메뉴 카테고리 바로 가기');
      JUMPS.forEach(function (j, idx) {
        var b = D.createElement('button');
        b.type = 'button';
        b.className = 'sg5am-jchip';
        b.setAttribute('data-jump', String(idx));
        b.textContent = j.label;
        jump.appendChild(b);
      });
      head.insertBefore(jump, search.nextSibling);
    }

    /* ⑤ 최근 연 메뉴 줄 — 본문 맨 위 */
    var body = sheet.querySelector('.sg5am-body');
    if (body && !sheet.querySelector('#sg5AmRecent')) {
      var rec = D.createElement('div');
      rec.id = 'sg5AmRecent';
      rec.className = 'sg5am-recent';
      rec.hidden = true;
      var rt = D.createElement('span');
      rt.className = 'sg5am-recent-t';
      rt.textContent = '최근 연 메뉴';
      var rr = D.createElement('div');
      rr.id = 'sg5AmRecentRow';
      rr.className = 'sg5am-recent-row';
      rec.appendChild(rt); rec.appendChild(rr);
      body.insertBefore(rec, body.firstChild);
    }

    /* 그룹 목록(점프 대상) — 화면에 보이는 순서 */
    var jumpGroups = [];
    groups.forEach(function (g) {
      var h = g.querySelector(':scope > h3');
      var txt = norm(h ? h.textContent : '');
      for (var i = 0; i < JUMPS.length; i++) {
        if (JUMPS[i].re.test(txt)) { jumpGroups[i] = g; break; }
      }
    });
    sheet.__v537Groups = jumpGroups;

    /* ── 검색 필터 뒤처리: 빈 소그룹 숨김 · 최근 줄 숨김 ── */
    function syncAfterFilter() {
      var q = norm(sBox ? sBox.value : '');
      [].slice.call(sheet.querySelectorAll('.sg5am-sub')).forEach(function (sub) {
        var any = [].slice.call(sub.querySelectorAll('.sg5am-it')).some(function (a) { return !a.hasAttribute('hidden'); });
        if (any) sub.removeAttribute('hidden'); else sub.setAttribute('hidden', '');
      });
      var box = sheet.querySelector('#sg5AmRecent');
      if (box) {
        if (q) box.hidden = true; else renderRecent();
      }
      /* 검색 중에는 점프 칩이 숨은 그룹을 가리키게 되므로 활성 표시만 걷는다 */
      if (q && sheet.__v537Active !== -1) { sheet.__v537Active = -1; setActive(-1); }
    }
    sheet.__v537Sync = syncAfterFilter;

    /* 원본 필터(__amFilter) 호출도 덮어 후처리 */
    if (typeof sheet.__amFilter === 'function' && !sheet.__amFilter.__v537w) {
      var of = sheet.__amFilter;
      var wf = function () { var r = of.apply(this, arguments); syncAfterFilter(); return r; };
      wf.__v537w = 1;
      sheet.__amFilter = wf;
    }
    /* 타이핑·지우기 — 원본 input 리스너 다음에 실행되도록 한 박자 뒤 */
    if (sBox && !sBox.__v537i) {
      sBox.__v537i = 1;
      sBox.addEventListener('input', function () { setTimeout(syncAfterFilter, 0); });
    }
    var sClr = sheet.querySelector('#sg5AmClear');
    if (sClr && !sClr.__v537c) {
      sClr.__v537c = 1;
      sClr.addEventListener('click', function () { setTimeout(syncAfterFilter, 30); });
    }

    /* ── ③ 점프 칩 클릭 · 활성 칩 ── */
    function setActive(idx) {
      [].slice.call(sheet.querySelectorAll('.sg5am-jchip')).forEach(function (c) {
        var on = Number(c.getAttribute('data-jump')) === idx;
        c.classList.toggle('is-on', on);
        if (on) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current');
      });
    }
    function scrollToGroup(grp) {
      if (!body || !grp) return;
      var top = body.scrollTop + grp.getBoundingClientRect().top - body.getBoundingClientRect().top - 6;
      try { body.scrollTo({ top: Math.max(0, top), behavior: isReduce() ? 'auto' : 'smooth' }); }
      catch (e) { body.scrollTop = Math.max(0, top); }
    }
    function activeFromScroll() {
      if (!body) return;
      var br = body.getBoundingClientRect();
      var atBottom = body.scrollTop + body.clientHeight >= body.scrollHeight - 4;
      var idx = -1;
      if (atBottom) {
        for (var k = jumpGroups.length - 1; k >= 0; k--) {
          if (jumpGroups[k] && !jumpGroups[k].hidden) { idx = k; break; }
        }
      } else {
        for (var i = 0; i < jumpGroups.length; i++) {
          var g = jumpGroups[i];
          if (!g || g.hidden) continue;
          if (g.getBoundingClientRect().top - br.top <= 30) idx = i;
        }
      }
      if (idx !== sheet.__v537Active) { sheet.__v537Active = idx; setActive(idx); }
    }
    if (body && !body.__v537s) {
      body.__v537s = 1;
      var raf = 0;
      body.addEventListener('scroll', function () {
        if (raf) return;
        raf = requestAnimationFrame(function () { raf = 0; safe(activeFromScroll); });
      }, { passive: true });
    }

    if (!sheet.__v537c) {
      sheet.__v537c = 1;
      sheet.addEventListener('click', function (e) {
        var chip = e.target && e.target.closest ? e.target.closest('.sg5am-jchip') : null;
        if (chip) {
          var idx = Number(chip.getAttribute('data-jump'));
          var grp = jumpGroups[idx];
          if (!grp) return;
          /* 검색 중이면 먼저 비워서 숨은 그룹으로도 갈 수 있게 */
          if (sBox && norm(sBox.value)) {
            sBox.value = '';
            try { if (typeof sheet.__amFilter === 'function') sheet.__amFilter(); } catch (e1) {}
          }
          setActive(idx);
          scrollToGroup(grp);
          return;
        }
        var rchip = e.target && e.target.closest ? e.target.closest('.sg5am-rchip') : null;
        if (rchip) {
          var id = rchip.getAttribute('data-recent');
          if (sBox && norm(sBox.value)) {
            sBox.value = '';
            try { if (typeof sheet.__amFilter === 'function') sheet.__amFilter(); } catch (e2) {}
          }
          var a = itemById(sheet, id);
          if (a) { try { a.click(); } catch (e3) {} }
        }
      });
    }

    renderRecent();
    setActive(-1);
  }

  /* ── 홈 자동 렌더가 다시 그려도 자료실 링크를 바로잡는다 ───────────── */
  function fixQuickLinks() {
    var vp = $('anQuickVp');
    if (!vp) return;
    [].slice.call(vp.querySelectorAll('a.an-q')).forEach(function (a) {
      var href = a.getAttribute('href') || '';
      var b = a.querySelector('b');
      var label = norm(b ? b.textContent : '');
      if (href === '#sg5LegalCheckboard' || (label === '자료실·PDF' && a.getAttribute('data-go') === 'archive')) {
        if (href !== ARCHIVE_HASH) a.setAttribute('href', ARCHIVE_HASH);
        if (a.getAttribute('data-go') !== 'archive') a.setAttribute('data-go', 'archive');
      }
    });
  }

  /* ── 최근 연 메뉴 기록 — 전체 메뉴·홈 자주 쓰는 메뉴 클릭 ───────────── */
  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var it = t.closest('.sg5am-it[data-id]');
    if (it) { recordRecent(it.getAttribute('data-id')); return; }
    var q = t.closest('#anQuickVp a.an-q');
    if (q) {
      var b = q.querySelector('b');
      var label = norm(b ? b.textContent : '');
      var sheet = $('sg5AllMenuSheet');
      if (sheet && label) {
        var hit = null;
        [].slice.call(sheet.querySelectorAll('.sg5am-it')).forEach(function (a) {
          if (hit) return;
          var bb = a.querySelector('b');
          if (norm(bb ? bb.textContent : '') === label) hit = a;
        });
        if (hit) recordRecent(hit.getAttribute('data-id'));
      }
    }
  }, true);

  /* ── 시트가 만들어지면(처음 열 때) 한 번 정리 ───────────────────────── */
  function run() {
    safe(injectCss);
    safe(fixQuickLinks);
    var sheet = $('sg5AllMenuSheet');
    if (sheet) safe(function () { enhanceSheet(sheet); });
  }

  function boot() {
    run();
    /* 시트는 처음 열 때 body 에 새로 붙는다 */
    try {
      new MutationObserver(function () {
        var sheet = $('sg5AllMenuSheet');
        if (sheet && !sheet.__v537) enhanceSheet(sheet);
      }).observe(D.body, { childList: true });
    } catch (e) {}
    /* 홈 자주 쓰는 메뉴는 편집 후 다시 그려질 수 있다 */
    try {
      var qvp = $('anQuickVp');
      if (qvp) new MutationObserver(function () { safe(fixQuickLinks); }).observe(qvp, { childList: true });
    } catch (e2) {}
    /* 시트를 다시 열 때 활성 칩 초기화 + 최근 줄 갱신 */
    try {
      var sheet = $('sg5AllMenuSheet');
      if (sheet) {
        new MutationObserver(function () {
          if (!sheet.hidden) {
            sheet.__v537Active = -1;
            [].slice.call(sheet.querySelectorAll('.sg5am-jchip')).forEach(function (c) { c.classList.remove('is-on'); c.removeAttribute('aria-current'); });
            safe(renderRecent);
          }
        }).observe(sheet, { attributes: true, attributeFilter: ['hidden'] });
      }
    } catch (e3) {}
    /* 시트가 늦게 생기면 hidden 관찰자를 붙인다 */
    try {
      var hooked = false;
      new MutationObserver(function () {
        var s = $('sg5AllMenuSheet');
        if (s && !hooked) {
          hooked = true;
          new MutationObserver(function () {
            if (!s.hidden) {
              s.__v537Active = -1;
              [].slice.call(s.querySelectorAll('.sg5am-jchip')).forEach(function (c) { c.classList.remove('is-on'); c.removeAttribute('aria-current'); });
              safe(renderRecent);
            }
          }).observe(s, { attributes: true, attributeFilter: ['hidden'] });
        }
      }).observe(D.body, { childList: true });
    } catch (e4) {}
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  [150, 450, 1000, 2000, 3500, 5500].forEach(function (ms) { setTimeout(run, ms); });

  W.__sg5V537 = { run: run, enhanceSheet: enhanceSheet, renderRecent: renderRecent, readRecent: readRecent, fixQuickLinks: fixQuickLinks };
})();
