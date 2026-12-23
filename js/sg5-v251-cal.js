/* ============================================================================
   서금사5구역 안내 — v251 ③ 애플 iOS 캘린더 (월간) + 내 일정 + 휴대폰 달력 연동
   v338 — 명절·공휴일·절기·음력 표시 · 라벨형/바형 칸 · 관심구역 일정
   v364 — 평일 24절기·잡절 라벨은 달력에서 뺀다(공휴일·명절 전야만 남김).
          오늘·고른 날 표시를 삼성 캘린더처럼 숫자 배지 + 얇은 테두리로 간소화.
   - #scheduleCal 안에서 기존 타임라인(scTl)은 '목록'으로 그대로 쓰고,
     기본 화면을 애플 캘린더식 월간 그리드로 바꾼다.
   - 카테고리: 전체 · 총회/간담회 · 인가/공고 · 주변 입주 · 내 일정
   - 내 일정은 localStorage(sg5.schedule.mine.v1)에만 저장한다.
   - 단방향 연동: .ics 파일(공유/다운로드) + 구글 캘린더 템플릿 링크
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v251cal) return;
  window.__sg5v251cal = 1;

  var D = document;
  var HOST = D.getElementById('scheduleCal');
  if (!HOST) return;

  var KEY = 'sg5.schedule.mine.v1';
  var WEEK = ['일', '월', '화', '수', '목', '금', '토'];
  /* v484 — 공유 주소는 지금 접속한 살아 있는 주소 */
  var PAGE = (typeof window.sg5LiveBase === 'function' ? window.sg5LiveBase() : 'https://kikikikida-source.github.io/seogeumsa5-guide/') + '#scheduleCal';
  var CAT = {
    notice: { name: '인가·공고', color: '#0A84FF' },
    meeting: { name: '총회·간담회', color: '#FF9500' },
    supply: { name: '주변 입주', color: '#30B0C7' },
    mine: { name: '내 일정', color: '#34C759' },
    interest: { name: '관심구역', color: '#AF52DE' }
  };
  var BASE_CHIPS = [
    ['all', '전체'], ['meeting', '총회·간담회'], ['notice', '인가·공고'],
    ['supply', '주변 입주'], ['mine', '내 일정']
  ];

  var today = new Date();
  var T = { y: today.getFullYear(), m: today.getMonth() + 1, d: today.getDate() };

  var VIEW_KEY = 'sg5.cal.view.v1';
  var VIEW_SAVED = false;
  var S = {
    filter: 'all',
    y: T.y, m: T.m,
    sel: fmt(T.y, T.m, T.d),
    mode: 'month',
    view: 'label'            /* 라벨형 / 바형 */
  };
  try {
    var _v = localStorage.getItem(VIEW_KEY);
    if (_v === 'label' || _v === 'bar') { S.view = _v; VIEW_SAVED = true; }
  } catch (e) {}

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(y, m, d) { return y + '-' + pad(m) + '-' + pad(d); }
  function daysIn(y, m) { return new Date(y, m, 0).getDate(); }
  function dow(y, m, d) { return new Date(y, m - 1, d).getDay(); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function $(sel, root) { return (root || HOST).querySelector(sel); }

  /* ── 공휴일·명절·절기·음력 (2025~2027) ────────────────────────────
     공휴일 : 한국천문연구원 월력요항 기준. 2026. 4. 30. 개정(대통령령 제36290호)으로
              노동절(5.1)·제헌절(7.17)이 공휴일이 되어 2026·2027년에 넣었다.
     절기·잡절 : 같은 월력요항의 24절기·삼복·명절 날짜를 그대로 옮겼다.
     음력 : LUNA 는 음력 1일의 양력 날짜(월, 윤달 여부) 목록이다 — 날짜 차이로 음력 일을 센다. */
  var HOL = {
    '2025-01-01':'새해첫날', '2025-01-27':'임시공휴일', '2025-01-28':'설날 연휴', '2025-01-29':'설날', '2025-01-30':'설날 연휴', '2025-03-01':'삼일절',
    '2025-03-03':'대체공휴일', '2025-05-05':'어린이날·부처님오신날', '2025-05-06':'대체공휴일', '2025-06-03':'대통령선거', '2025-06-06':'현충일', '2025-08-15':'광복절',
    '2025-10-03':'개천절', '2025-10-05':'추석 연휴', '2025-10-06':'추석', '2025-10-07':'추석 연휴', '2025-10-08':'대체공휴일', '2025-10-09':'한글날',
    '2025-12-25':'크리스마스', '2026-01-01':'새해첫날', '2026-02-16':'설날 연휴', '2026-02-17':'설날', '2026-02-18':'설날 연휴', '2026-03-01':'삼일절',
    '2026-03-02':'대체공휴일', '2026-05-01':'노동절', '2026-05-05':'어린이날', '2026-05-24':'부처님오신날', '2026-05-25':'대체공휴일', '2026-06-03':'전국동시지방선거',
    '2026-06-06':'현충일', '2026-07-17':'제헌절', '2026-08-15':'광복절', '2026-08-17':'대체공휴일', '2026-09-24':'추석 연휴', '2026-09-25':'추석',
    '2026-09-26':'추석 연휴', '2026-10-03':'개천절', '2026-10-05':'대체공휴일', '2026-10-09':'한글날', '2026-12-25':'크리스마스', '2027-01-01':'새해첫날',
    '2027-02-06':'설날 연휴', '2027-02-07':'설날', '2027-02-08':'설날 연휴', '2027-02-09':'대체공휴일', '2027-03-01':'삼일절', '2027-05-01':'노동절',
    '2027-05-03':'대체공휴일', '2027-05-05':'어린이날', '2027-05-13':'부처님오신날', '2027-06-06':'현충일', '2027-07-17':'제헌절', '2027-07-19':'대체공휴일',
    '2027-08-15':'광복절', '2027-08-16':'대체공휴일', '2027-09-14':'추석 연휴', '2027-09-15':'추석', '2027-09-16':'추석 연휴', '2027-10-03':'개천절',
    '2027-10-04':'대체공휴일', '2027-10-09':'한글날', '2027-10-11':'대체공휴일', '2027-12-25':'크리스마스', '2027-12-27':'대체공휴일'
  };
  var HOLF = {
    '2025-03-03':'삼일절 대체공휴일', '2025-05-06':'부처님오신날 대체공휴일', '2025-10-08':'추석 대체공휴일', '2026-03-02':'삼일절 대체공휴일', '2026-05-25':'부처님오신날 대체공휴일', '2026-08-17':'광복절 대체공휴일',
    '2026-10-05':'개천절 대체공휴일', '2027-02-09':'설날 대체공휴일', '2027-05-03':'노동절 대체공휴일', '2027-07-19':'제헌절 대체공휴일', '2027-08-16':'광복절 대체공휴일', '2027-10-04':'개천절 대체공휴일',
    '2027-10-11':'한글날 대체공휴일', '2027-12-27':'크리스마스 대체공휴일'
  };
  var ANN = {
    '2025-01-05':'소한', '2025-01-20':'대한', '2025-02-03':'입춘', '2025-02-12':'정월대보름', '2025-02-18':'우수', '2025-03-05':'경칩',
    '2025-03-20':'춘분', '2025-04-04':'청명', '2025-04-05':'한식', '2025-04-20':'곡우', '2025-05-21':'소만', '2025-05-31':'단오',
    '2025-06-05':'망종', '2025-06-21':'하지', '2025-07-07':'소서', '2025-07-20':'초복', '2025-07-22':'대서', '2025-07-30':'중복',
    '2025-08-07':'입추', '2025-08-09':'말복', '2025-08-23':'처서', '2025-08-29':'칠석', '2025-09-07':'백로', '2025-09-23':'추분',
    '2025-10-23':'상강', '2025-11-07':'입동', '2025-11-22':'소설', '2025-12-07':'대설', '2025-12-22':'동지', '2025-12-24':'크리스마스 이브',
    '2025-12-31':'섣달 그믐날', '2026-01-05':'소한', '2026-01-20':'대한', '2026-02-04':'입춘', '2026-02-19':'우수', '2026-03-03':'정월대보름',
    '2026-03-05':'경칩', '2026-03-20':'춘분', '2026-04-05':'청명', '2026-04-06':'한식', '2026-04-20':'곡우', '2026-05-21':'소만',
    '2026-06-19':'단오', '2026-06-21':'하지', '2026-07-07':'소서', '2026-07-15':'초복', '2026-07-23':'대서', '2026-07-25':'중복',
    '2026-08-07':'입추', '2026-08-14':'말복', '2026-08-19':'칠석', '2026-08-23':'처서', '2026-09-07':'백로', '2026-09-23':'추분',
    '2026-10-08':'한로', '2026-10-23':'상강', '2026-11-07':'입동', '2026-11-22':'소설', '2026-12-07':'대설', '2026-12-22':'동지',
    '2026-12-24':'크리스마스 이브', '2026-12-31':'섣달 그믐날', '2027-01-05':'소한', '2027-01-20':'대한', '2027-02-04':'입춘', '2027-02-19':'우수',
    '2027-02-21':'정월대보름', '2027-03-06':'경칩', '2027-03-21':'춘분', '2027-04-05':'청명', '2027-04-06':'한식', '2027-04-20':'곡우',
    '2027-05-06':'입하', '2027-05-21':'소만', '2027-06-09':'단오', '2027-06-21':'하지', '2027-07-07':'소서', '2027-07-20':'초복',
    '2027-07-23':'대서', '2027-07-30':'중복', '2027-08-08':'칠석', '2027-08-09':'말복', '2027-08-23':'처서', '2027-09-08':'백로',
    '2027-09-23':'추분', '2027-10-08':'한로', '2027-10-24':'상강', '2027-11-08':'입동', '2027-11-22':'소설', '2027-12-07':'대설',
    '2027-12-22':'동지', '2027-12-24':'크리스마스 이브', '2027-12-31':'섣달 그믐날'
  };
  var LUNA = [
    ['2023-12-13',11,0], ['2024-01-11',12,0], ['2024-02-10',1,0], ['2024-03-10',2,0], ['2024-04-09',3,0], ['2024-05-08',4,0],
    ['2024-06-06',5,0], ['2024-07-06',6,0], ['2024-08-04',7,0], ['2024-09-03',8,0], ['2024-10-03',9,0], ['2024-11-01',10,0],
    ['2024-12-01',11,0], ['2024-12-31',12,0], ['2025-01-29',1,0], ['2025-02-28',2,0], ['2025-03-29',3,0], ['2025-04-28',4,0],
    ['2025-05-27',5,0], ['2025-06-25',6,0], ['2025-07-25',6,1], ['2025-08-23',7,0], ['2025-09-22',8,0], ['2025-10-21',9,0],
    ['2025-11-20',10,0], ['2025-12-20',11,0], ['2026-01-19',12,0], ['2026-02-17',1,0], ['2026-03-19',2,0], ['2026-04-17',3,0],
    ['2026-05-17',4,0], ['2026-06-15',5,0], ['2026-07-14',6,0], ['2026-08-13',7,0], ['2026-09-11',8,0], ['2026-10-11',9,0],
    ['2026-11-09',10,0], ['2026-12-09',11,0], ['2027-01-08',12,0], ['2027-02-07',1,0], ['2027-03-08',2,0], ['2027-04-07',3,0],
    ['2027-05-06',4,0], ['2027-06-05',5,0], ['2027-07-04',6,0], ['2027-08-02',7,0], ['2027-09-01',8,0], ['2027-09-30',9,0],
    ['2027-10-29',10,0], ['2027-11-28',11,0], ['2027-12-28',12,0], ['2028-01-27',1,0], ['2028-02-25',2,0], ['2028-03-26',3,0],
    ['2028-04-25',4,0], ['2028-05-24',5,0], ['2028-06-23',5,1], ['2028-07-22',6,0], ['2028-08-20',7,0], ['2028-09-19',8,0],
    ['2028-10-18',9,0], ['2028-11-16',10,0], ['2028-12-16',11,0], ['2029-01-15',12,0], ['2029-02-13',1,0], ['2029-03-15',2,0],
    ['2029-04-14',3,0], ['2029-05-13',4,0], ['2029-06-12',5,0], ['2029-07-12',6,0], ['2029-08-10',7,0], ['2029-09-08',8,0],
    ['2029-10-08',9,0], ['2029-11-06',10,0], ['2029-12-05',11,0]
  ];

  /* ── 공휴일·음력·관심구역 ────────────────────────────────────── */
  function lunarLabel(y, m, d) {
    var t = new Date(y, m - 1, d).getTime();
    var best = null;
    for (var i = 0; i < LUNA.length; i++) {
      var s = LUNA[i], st = new Date(+s[0].slice(0, 4), +s[0].slice(5, 7) - 1, +s[0].slice(8, 10)).getTime();
      if (st <= t) best = { s: s, st: st }; else break;
    }
    if (!best) return '';
    var day = Math.round((t - best.st) / 86400000) + 1;
    if (day < 1 || day > 30) return '';
    return (best.s[2] ? '윤' : '') + best.s[1] + '.' + day;
  }
  function lunarLong(y, m, d) {
    var t = lunarLabel(y, m, d);
    if (!t) return '';
    var mk = t.replace('윤', '');
    var p = mk.split('.');
    return (t.indexOf('윤') === 0 ? '윤' : '') + p[0] + '월 ' + p[1] + '일';
  }
  /* v364 · 사용자 요청 — 삼성 캘린더처럼 공휴일·명절만 보이게 한다.
     평일 24절기(대설·동지…)와 잡절(초복·칠석·정월대보름…)은 달력에 적지 않고,
     명절 전야만 초록 라벨로 남긴다(자료 자체는 지우지 않고 여기서 걸러 쓴다). */
  var ANN_KEEP = { '크리스마스 이브': 1, '섣달 그믐날': 1 };
  /* v528 · 달력 칸 라벨은 11px(최소 글씨)로 키우면서 45px 칸 안에 단어가 중간에서
     끊기지 않도록(크리스마/스) 칸에서만 짧은 이름을 쓴다. 날짜를 눌렀을 때 아래
     상세 라벨(.ica-dlbls)에는 원래 이름을 그대로 보여 준다. */
  var SHORT_LB = {
    '크리스마스 이브': '성탄전날', '크리스마스': '성탄절', '섣달 그믐날': '섣달그믐',
    '대체공휴일': '대체휴일', '임시공휴일': '임시휴일',
    '설날 연휴': '설 연휴', '추석 연휴': '추석 연휴', '새해첫날': '새해',
    '어린이날·부처님오신날': '어린이날', '부처님오신날': '부처님날',
    '전국동시지방선거': '지방선거', '대통령선거': '대선'
  };
  function shortLb(t) { return SHORT_LB[t] || t; }
  function annOn(key) {
    var a = ANN[key];
    if (!a) return [];
    return String(a).split('·').filter(function (t) { return ANN_KEEP[t]; });
  }
  function cellTitleOf(e) {
    if (e.cat === 'interest') return (e.zone ? e.zone + ' ' : '') + (e.stage || e.title);
    if (e.cat === 'mine' && e.start) return e.start + ' ' + e.title;
    return e.title;
  }

  /* ── 관심구역 저장소 ───────────────────────────────────────── */
  var ZKEY = 'sg5.interest.zones.v1';
  var ZONE_SEL = loadZones();
  var ZONE_DATA = null, ZONE_MAP = {}, ZONE_ST = 0, ZONE_WAIT = [];
  var PSTAGE = {
    '예정구역지정': '예정구역', '정비계획 수립 및 정비구역 지정': '구역지정',
    '추진위원회 구성': '추진위', '조합설립인가': '조합설립', '사업시행계획인가': '사업시행',
    '관리처분계획': '관리처분', '착공': '착공', '준공': '준공', '해제': '해제'
  };
  /* 사이트의 <b>부산 전체 분양 캘린더</b>에 '예정'으로 올라 있는 달 단위 일정만 옮겼다(날짜 지어내지 않음) */
  var ZPLAN = {
    '반여4|해운대구': { y: 2026, m: 12, t: '분양 예정 · e편한세상 센텀 리버루체 536세대' },
    '서대신4|서구': { y: 2026, m: 12, t: '분양 예정 · 대신 해모로 클래시움 542세대' },
    '금곡2-1|북구': { y: 2026, m: 12, t: '분양 예정 · 금곡2-1구역 313세대' },
    '시민공원주변재정비촉진3구역|부산진구': { y: 2027, m: 1, t: '분양 예정 · 시민공원 3구역 3,545세대' },
    '시민공원주변재정비촉진4구역|부산진구': { y: 2027, m: 1, t: '분양 예정 · 시민공원 4구역 840세대' },
    '가야1|부산진구': { y: 2027, m: 1, t: '분양 예정 · 더 다이너스티 가야 1,943세대' },
    '시민공원주변재정비촉진1구역|부산진구': { y: 2028, m: 1, t: '분양 예정 · 시민공원 1구역 1,874세대' }
  };
  /* 처음 여는 사람이 바로 쓸 수 있게 — 부산에서 이름이 자주 오가는 구역 */
  var ZPICK = [
    '서금사재정비촉진5구역|금정구', '서금사재정비촉진6구역|금정구', '서금사재정비촉진A구역|금정구',
    '부곡2|금정구', '시민공원주변재정비촉진1구역|부산진구', '시민공원주변재정비촉진3구역|부산진구',
    '시민공원주변재정비촉진4구역|부산진구', '반여4|해운대구', '서대신4|서구', '연산12|연제구',
    '부전1|부산진구', '문현3|남구', '가야1|부산진구', '금곡2-1|북구'
  ];

  function loadZones() {
    try {
      var a = JSON.parse(localStorage.getItem(ZKEY) || '[]');
      return Array.isArray(a) ? a.filter(function (x) { return x && x.k; }).slice(0, 6) : [];
    } catch (e) { return []; }
  }
  function saveZones() { try { localStorage.setItem(ZKEY, JSON.stringify(ZONE_SEL)); } catch (e) {} }
  function zoneShort(n) {
    return String(n || '')
      .replace(/^시민공원주변재정비촉진/, '촉진').replace(/^서금사재정비촉진/, '서금사')
      .replace(/재정비촉진/, '촉진').replace(/구역$/, '');
  }
  function zoneHas(k) {
    for (var i = 0; i < ZONE_SEL.length; i++) if (ZONE_SEL[i].k === k) return true;
    return false;
  }
  function ensureZoneData(cb) {
    if (typeof cb === 'function') ZONE_WAIT.push(cb);
    if (ZONE_DATA || ZONE_ST === 1 || ZONE_ST === -1) { flushZoneWait(); return; }
    ZONE_ST = 1;
    try {
      fetch('data/busan_zone_detail.json', { cache: 'force-cache' }).then(function (r) { return r.json(); })
        .then(function (d) {
          ZONE_DATA = (d && d.zones) || [];
          ZONE_DATA.forEach(function (z) { ZONE_MAP[z.n + '|' + (z.g || '')] = z; });
          ZONE_ST = 0;
          flushZoneWait();
          render();
          repaintZoneList();
        })
        .catch(function () { ZONE_ST = -1; flushZoneWait(); });
    } catch (e) { ZONE_ST = -1; flushZoneWait(); }
  }
  function flushZoneWait() {
    var w = ZONE_WAIT; ZONE_WAIT = [];
    w.forEach(function (f) { try { f(); } catch (e) {} });
  }

  function zoneEvents() {
    if (!ZONE_SEL.length || !ZONE_DATA) return [];
    var out = [];
    ZONE_SEL.forEach(function (z) {
      var zz = ZONE_MAP[z.k];
      if (!zz) return;
      (zz.steps || []).forEach(function (s) {
        var raw = String(s[1] || '').trim();
        if (!raw) return;
        var p = raw.split(/[.\-\/]/).map(function (x) { return parseInt(x, 10); });
        if (p.length < 3 || !p[0] || !p[1] || !p[2]) return;
        var stage = PSTAGE[s[0]] || s[0];
        out.push({
          id: 'z-' + z.k + '-' + s[0] + '-' + raw, cat: 'interest', kind: 'zone', p: 'day',
          y: p[0], m: p[1], d: p[2], title: stage, stage: stage, zone: zoneShort(zz.n), zoneKey: z.k,
          when: p[0] + '. ' + p[1] + '. ' + p[2] + '.',
          desc: zz.n + ' · ' + s[0] + '. 부산시 정비사업 통합홈페이지·브이월드 구역 자료에 적힌 날짜입니다.',
          place: zz.g,
          src: { t: '부산 정비구역 자료(브이월드) · ' + (zz.d || ''), u: '' }
        });
      });
      var zp = ZPLAN[z.k];
      if (zp) {
        out.push({
          id: 'zp-' + z.k + '-' + zp.y + '-' + zp.m, cat: 'interest', kind: 'zone', p: 'month',
          y: zp.y, m: zp.m, d: 1, title: zp.t, stage: '분양 예정', zone: zoneShort(zz.n), zoneKey: z.k,
          when: zp.y + '. ' + zp.m + '. (예정)', desc: zz.n + ' · ' + zp.t + '. 사이트 분양 캘린더에 예정으로 올라 있는 달 단위 일정이라 날짜는 아직 정해지지 않았습니다.',
          place: zz.g
        });
      }
    });
    return out;
  }

  function chipList() {
    var c = BASE_CHIPS.slice();
    if (ZONE_SEL.length) c.push(['interest', '관심구역']);
    return c;
  }

  function zonesRowHtml() {
    var h = '<div class="ica-zrow">';
    ZONE_SEL.forEach(function (z) {
      h += '<button type="button" class="ica-zchip" data-ica-zrm="' + esc(z.k) + '" aria-label="' + esc(z.n) + ' 관심구역 해제">'
        + '<b>★</b>' + esc(zoneShort(z.n)) + '<em>×</em></button>';
    });
    h += '<button type="button" class="ica-zadd" data-ica-zadd>＋ 관심구역</button></div>';
    return h;
  }

  function monthHtml() {
    var y = S.y, m = S.m;
    var first = dow(y, m, 1), last = daysIn(y, m);
    var rows = Math.ceil((first + last) / 7);
    var py = m === 1 ? y - 1 : y, pm = m === 1 ? 12 : m - 1;
    var prevLast = daysIn(py, pm);
    var ny = m === 12 ? y + 1 : y, nm = m === 12 ? 1 : m + 1;
    var evs = allEvents();
    var labelMode = S.view !== 'bar';
    var cells = '';

    for (var i = 0; i < rows * 7; i++) {
      var dayNum = i - first + 1;
      if (dayNum < 1) {
        var od = prevLast + dayNum, odw = dow(py, pm, od);
        cells += '<div class="ica-cell is-out' + (odw === 0 ? ' is-sun' : '') + '" aria-hidden="true">'
          + '<span class="n">' + od + '</span>'
          + (odw === 0 ? '<span class="lu">' + lunarLabel(py, pm, od) + '</span>' : '') + '</div>';
        continue;
      }
      if (dayNum > last) {
        var nd = dayNum - last, ndw = dow(ny, nm, nd);
        cells += '<div class="ica-cell is-out' + (ndw === 0 ? ' is-sun' : '') + '" aria-hidden="true">'
          + '<span class="n">' + nd + '</span>'
          + (ndw === 0 ? '<span class="lu">' + lunarLabel(ny, nm, nd) + '</span>' : '') + '</div>';
        continue;
      }
      var key = fmt(y, m, dayNum), dw = dow(y, m, dayNum);
      var hol = HOL[key] || '', anns = annOn(key);
      var list = evs.filter(function (e) {
        return inCat(e) && e.p === 'day' && e.y === y && e.m === m && e.d === dayNum;
      }).sort(function (a, b) { return (a.start || '99:99').localeCompare(b.start || '99:99'); });
      var cls = 'ica-cell' + (dw === 0 ? ' is-sun' : '') + (dw === 6 ? ' is-sat' : '')
        + (hol ? ' is-hol' : '')
        + (key === fmt(T.y, T.m, T.d) ? ' is-today' : '') + (key === S.sel ? ' is-sel' : '');

      var body = '<span class="n">' + dayNum + '</span>';
      if (dw === 0) body += '<span class="lu">' + lunarLabel(y, m, dayNum) + '</span>';
      if (hol) body += '<span class="ica-lb hol">' + esc(shortLb(hol)) + '</span>';
      if (anns.length) body += '<span class="ica-lb ann">' + esc(anns.slice(0, hol ? 1 : 2).map(shortLb).join(' · ')) + '</span>';

      if (list.length) {
        if (labelMode) {
          var MAXI = 2;
          body += list.slice(0, MAXI).map(function (e) {
            return '<span class="ica-it"><i style="background:' + (CAT[e.cat] ? CAT[e.cat].color : '#8A909B') + '"></i><b title="'
              + esc(cellTitleOf(e)) + '">' + esc(cellTitleOf(e)) + '</b></span>';
          }).join('');
          if (list.length > MAXI) body += '<span class="ica-it more"><b>+' + (list.length - MAXI) + '</b></span>';
        } else {
          body += '<span class="ica-bs">' + list.slice(0, 4).map(function (e) {
            return '<i style="background:' + (CAT[e.cat] ? CAT[e.cat].color : '#8A909B') + '"></i>';
          }).join('') + '</span>';
        }
      }
      cells += '<button type="button" class="' + cls + '" data-ica-day="' + key + '" aria-label="'
        + m + '월 ' + dayNum + '일' + (hol ? ', ' + esc(hol) : '') + (list.length ? ', 일정 ' + list.length + '건' : '')
        + '">' + body + '</button>';
    }

    var out = '<div class="ica-h">'
      + '<div class="ica-title">' + y + '년 ' + m + '월<small>' + (m === T.m && y === T.y ? '이번 달' : '') + '</small></div>'
      + '<div class="ica-nav">'
      + '<button type="button" data-ica-prev aria-label="이전 달"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>'
      + '<button type="button" class="ica-today" data-ica-today>오늘</button>'
      + '<button type="button" data-ica-next aria-label="다음 달"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>'
      + '</div></div>';

    out += '<div class="ica-catbar" role="group" aria-label="일정 분류">';
    chipList().forEach(function (c) {
      out += '<button type="button" class="ica-cat" data-ica-filter="' + c[0] + '" aria-pressed="' + (S.filter === c[0]) + '">'
        + (c[0] === 'all' ? '' : '<i style="background:' + CAT[c[0]].color + '"></i>') + c[1] + '</button>';
    });
    out += '</div>';

    out += zonesRowHtml();

    out += '<div class="ica-wk" aria-hidden="true">' + WEEK.map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div>';
    out += '<div class="ica-grid" role="grid" aria-label="' + y + '년 ' + m + '월 달력">' + cells + '</div>';

    /* 선택한 날 */
    var p = S.sel.split('-');
    var sy = +p[0], sm = +p[1], sd = +p[2];
    var skey = fmt(sy, sm, sd);
    var dayList = eventsOn(sy, sm, sd);
    var shol = HOLF[skey] || HOL[skey] || '';
    var sanns = annOn(skey);
    var slu = lunarLabel(sy, sm, sd);
    out += '<div class="ica-day">'
      + '<p class="ica-daytitle">' + sm + '월 ' + sd + '일 (' + WEEK[dow(sy, sm, sd)] + ')'
      + (slu ? ' <small class="ica-slunar">음력 ' + lunarLong(sy, sm, sd) + '</small>' : '')
      + ' <small>' + (dayList.length ? dayList.length + '건' : '일정 없음') + '</small>'
      + '<button type="button" class="ica-dayadd" data-ica-add="' + skey + '">+ 추가</button></p>';
    if (shol || sanns.length) {
      out += '<p class="ica-dlbls">' + (shol ? '<span class="ica-lb hol">' + esc(shol) + '</span>' : '')
        + sanns.map(function (a) { return '<span class="ica-lb ann">' + esc(a) + '</span>'; }).join('') + '</p>';
    }
    if (dayList.length) {
      out += dayList.map(function (e) { return evRow(e); }).join('');
    } else {
      out += '<p class="ica-empty">이 날은 등록된 일정이 없습니다.<br>‘일정 추가’로 내 일정을 적어 두면 휴대폰 달력에도 넣을 수 있어요.</p>';
    }
    out += '</div>';

    var ml = monthLong(y, m);
    if (ml.length) {
      out += '<div class="ica-day"><p class="ica-daytitle">이 달의 일정 <small>날짜 미정 · 월 단위</small></p>'
        + ml.sort(function (a, b) { return (a.kind === 'supply' ? 1 : 0) - (b.kind === 'supply' ? 1 : 0); })
          .map(function (e) { return evRow(e, true); }).join('') + '</div>';
    }

    out += '<div class="ica-legend">'
      + ['notice', 'meeting', 'supply', 'mine', 'interest'].filter(function (c) {
        return c !== 'interest' || ZONE_SEL.length;
      }).map(function (c) {
        return '<span><i style="background:' + CAT[c].color + '"></i>' + CAT[c].name + '</span>';
      }).join('')
      + '<span><i class="ica-sw-hol"></i>공휴일</span><span><i class="ica-sw-ann"></i>명절 전야</span>'
      + '</div>';
    out += '<p class="ica-hint">공휴일·명절은 날짜 숫자를 빨간색으로, 이름은 붉은 라벨로 표시합니다(2025~2027년, 한국천문연구원 월력요항 기준). '
      + '명절 전야(크리스마스 이브·섣달 그믐날)는 초록 라벨, 일요일 칸에는 음력 날짜를 적었습니다. 날짜를 누르면 아래에 하루 일정이 나옵니다.</p>';
    return out;
  }

  /* ── 관심구역 시트 ─────────────────────────────────────────── */
  var zoneQuery = '';

  function zoneListHtml() {
    if (!ZONE_DATA) {
      return '<p class="ica-zempty">' + (ZONE_ST === -1 ? '구역 자료를 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.' : '구역 자료를 불러오는 중…') + '</p>';
    }
    var q = zoneQuery.replace(/\s+/g, '');
    var rows = ZONE_DATA.filter(function (z) {
      if (!q) return true;
      return (String(z.n) + String(z.g || '')).replace(/\s+/g, '').indexOf(q) >= 0;
    });
    if (!q) {
      var order = {};
      ZPICK.forEach(function (k, i) { order[k] = i; });
      ZONE_SEL.forEach(function (z, i) { order[z.k] = -10 + i; });
      rows = rows.filter(function (z) { return order[z.n + '|' + (z.g || '')] !== undefined; })
        .sort(function (a, b) { return order[a.n + '|' + (a.g || '')] - order[b.n + '|' + (b.g || '')]; });
    } else {
      rows = rows.slice(0, 40);
    }
    if (!rows.length) return '<p class="ica-zempty">‘' + esc(zoneQuery) + '’에 맞는 구역이 없습니다.</p>';
    return rows.map(function (z) {
      var k = z.n + '|' + (z.g || '');
      var cnt = (z.steps || []).filter(function (s) { return s && s[1]; }).length;
      var on = zoneHas(k);
      return '<button type="button" class="ica-zrow2' + (on ? ' on' : '') + '" data-ica-ztoggle="' + esc(k) + '" aria-pressed="' + on + '">'
        + '<span class="zt"><b>' + esc(z.n) + '</b><span>' + esc(z.g || '부산') + ' · ' + esc(z.st || '단계 미상')
        + (cnt ? ' · 일정 ' + cnt + '건' : ' · 날짜 확인된 일정 없음') + '</span></span>'
        + '<em>' + (on ? '★' : '☆') + '</em></button>';
    }).join('');
  }

  function openZoneSheet() {
    zoneQuery = '';
    openSheet('<h3>관심구역</h3>'
      + '<p class="sub">등록한 구역의 사업 단계 날짜가 캘린더에 보라색으로 표시됩니다.</p>'
      + '<input id="icaZq" type="search" placeholder="구역 이름 (예: 반여4, 촉진3, 서금사6)" value="">'
      + '<div class="ica-zlist" id="icaZlist">' + zoneListHtml() + '</div>'
      + '<p class="ica-znote">공고·고시로 <b>날짜가 확인된 사업 단계</b>만 넣습니다. 날짜가 비어 있는 단계는 넣지 않습니다. '
      + '구역 자료는 부산시 정비사업 통합홈페이지·브이월드(2026. 12. 5. 기준)입니다.</p>'
      + '<div class="acts"><button type="button" class="cancel" data-ica-close>닫기</button></div>');
    ensureZoneData(function () { repaintZoneList(); });
    var q = D.getElementById('icaZq');
    if (q) {
      q.addEventListener('input', function () {
        zoneQuery = q.value || '';
        repaintZoneList();
      });
    }
  }
  function repaintZoneList() {
    var box = D.getElementById('icaZlist');
    if (!box) return;
    box.innerHTML = zoneListHtml();
  }
  function toggleZone(k) {
    if (zoneHas(k)) {
      ZONE_SEL = ZONE_SEL.filter(function (x) { return x.k !== k; });
      saveZones();
      if (!ZONE_SEL.length && S.filter === 'interest') S.filter = 'all';
      render(); repaintZoneList();
      toast('관심구역에서 뺐습니다.');
      return;
    }
    if (ZONE_SEL.length >= 6) { toast('관심구역은 6곳까지 등록할 수 있습니다.'); return; }
    var i = k.lastIndexOf('|');
    ZONE_SEL.push({ k: k, n: k.slice(0, i), g: k.slice(i + 1) });
    saveZones();
    ensureZoneData();
    render(); repaintZoneList();
    toast(zoneShort(k.slice(0, i)) + ' 관심구역 등록 · 보라색 일정으로 표시합니다.');
  }

  /* ── 내 일정 저장소 ─────────────────────────────────────────── */
  function loadMine() {
    try {
      var a = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(a) ? a.filter(function (x) { return x && x.date; }) : [];
    } catch (e) { return []; }
  }
  function saveMine(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  }
  function mineAsEvents() {
    return loadMine().map(function (x) {
      return {
        id: 'mine-' + x.id, mine: true, kind: 'mine', cat: 'mine',
        p: 'day', y: +x.date.slice(0, 4), m: +x.date.slice(5, 7), d: +x.date.slice(8, 10),
        when: x.date.replace(/-/g, '. ') + (x.start ? ' ' + x.start : ''),
        title: x.title, desc: x.memo || '', start: x.start || '', end: x.end || '',
        place: x.place || '', raw: x
      };
    });
  }

  /* ── 사이트 일정 ───────────────────────────────────────────── */
  function siteEvents() {
    var ev = (window.sg5Calendar && window.sg5Calendar.events) || [];
    return ev.map(function (e) {
      var cat = e.kind === 'supply' ? 'supply'
        : (/총회|선거|간담회|회의/.test(String(e.title || '')) ? 'meeting' : 'notice');
      return {
        id: e.id, kind: e.kind, cat: cat, p: e.p, y: e.y, m: e.m, d: e.d,
        when: e.when, title: e.title, desc: e.desc, kv: e.kv, src: e.src, state: e.state
      };
    });
  }

  function allEvents() { return siteEvents().concat(mineAsEvents()).concat(zoneEvents()); }
  function inCat(ev) { return S.filter === 'all' || ev.cat === S.filter; }

  function eventsOn(y, m, d) {
    return allEvents().filter(function (e) {
      return inCat(e) && e.p === 'day' && e.y === y && e.m === m && e.d === d;
    }).sort(function (a, b) { return (a.start || '99:99').localeCompare(b.start || '99:99'); });
  }
  function monthLong(y, m) {
    return allEvents().filter(function (e) {
      return inCat(e) && e.p !== 'day' && e.y === y && e.m === m;
    });
  }

  /* ── .ics ──────────────────────────────────────────────────── */
  function icsEsc(s) {
    return String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/;/g, '\\;')
      .replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  }
  function fold(line) {
    var chars = Array.from(String(line)), out = [], cur = '', bytes = 0, limit = 72;
    chars.forEach(function (ch) {
      var b = new TextEncoder().encode(ch).length;
      if (bytes + b > limit) { out.push(cur); cur = ' ' + ch; bytes = 1 + b; limit = 73; }
      else { cur += ch; bytes += b; }
    });
    out.push(cur);
    return out.join('\r\n');
  }
  function stamp() {
    var d = new Date();
    return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + 'T' +
      pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) + 'Z';
  }
  function ymd(y, m, d) { return '' + y + pad(m) + pad(d); }
  function nextDay(y, m, d) {
    var t = new Date(y, m - 1, d + 1);
    return ymd(t.getFullYear(), t.getMonth() + 1, t.getDate());
  }

  function icsOf(ev) {
    var st = stamp(), lines = ['BEGIN:VCALENDAR', 'VERSION:2.0',
      'PRODID:-//seogeumsa5-guide//schedule-calendar//KO', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'X-WR-CALNAME:' + icsEsc(ev.title || '일정'), 'X-WR-TIMEZONE:Asia/Seoul'];
    lines.push('BEGIN:VEVENT');
    lines.push('UID:sg5-' + (ev.id || Math.random().toString(36).slice(2)) + '@seogeumsa5-guide');
    lines.push('DTSTAMP:' + st);
    if (ev.p === 'day') {
      if (ev.start) {
        var s1 = ev.start.replace(':', ''), e1 = (ev.end || ev.start).replace(':', '');
        lines.push('DTSTART;TZID=Asia/Seoul:' + ymd(ev.y, ev.m, ev.d) + 'T' + s1 + '00');
        lines.push('DTEND;TZID=Asia/Seoul:' + ymd(ev.y, ev.m, ev.d) + 'T' + e1 + '00');
      } else {
        lines.push('DTSTART;VALUE=DATE:' + ymd(ev.y, ev.m, ev.d));
        lines.push('DTEND;VALUE=DATE:' + nextDay(ev.y, ev.m, ev.d));
      }
    } else {
      lines.push('DTSTART;VALUE=DATE:' + ymd(ev.y, ev.m, 1));
      var nm = ev.m === 12 ? { y: ev.y + 1, m: 1 } : { y: ev.y, m: ev.m + 1 };
      lines.push('DTEND;VALUE=DATE:' + ymd(nm.y, nm.m, 1));
    }
    var desc = String(ev.desc || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    var extra = [];
    if (ev.place) extra.push('장소: ' + ev.place);
    if (ev.kv) ev.kv.forEach(function (p) { extra.push(p[0] + ': ' + p[1]); });
    if (ev.src && ev.src.t) extra.push('근거: ' + ev.src.t);
    extra.push('', '서금사5구역 안내 페이지 · ' + PAGE);
    lines.push('SUMMARY:' + icsEsc((ev.cat === 'supply' ? '[입주] ' : ev.cat === 'mine' ? '' : '[서금사5] ') + ev.title));
    lines.push('DESCRIPTION:' + icsEsc([desc].concat(extra).join('\n')));
    if (ev.place) lines.push('LOCATION:' + icsEsc(ev.place));
    lines.push('CATEGORIES:' + icsEsc(CAT[ev.cat] ? CAT[ev.cat].name : '일정'));
    lines.push('TRANSP:' + (ev.p === 'day' ? 'OPAQUE' : 'TRANSPARENT'));
    lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(ev.title),
      'TRIGGER:-PT9H', 'END:VALARM');
    lines.push('END:VEVENT', 'END:VCALENDAR');
    return lines.map(fold).join('\r\n') + '\r\n';
  }

  function gcalUrl(ev) {
    var dates;
    if (ev.p === 'day') {
      if (ev.start) {
        dates = ymd(ev.y, ev.m, ev.d) + 'T' + ev.start.replace(':', '') + '00/'
          + ymd(ev.y, ev.m, ev.d) + 'T' + (ev.end || ev.start).replace(':', '') + '00';
      } else {
        dates = ymd(ev.y, ev.m, ev.d) + '/' + nextDay(ev.y, ev.m, ev.d);
      }
    } else {
      var nm = ev.m === 12 ? { y: ev.y + 1, m: 1 } : { y: ev.y, m: ev.m + 1 };
      dates = ymd(ev.y, ev.m, 1) + '/' + ymd(nm.y, nm.m, 1);
    }
    var desc = String(ev.desc || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    var q = [
      'action=TEMPLATE',
      'text=' + encodeURIComponent(ev.title || '일정'),
      'dates=' + dates,
      'ctz=Asia/Seoul',
      'details=' + encodeURIComponent(desc + '\n\n서금사5구역 안내 페이지 · ' + PAGE)
    ];
    if (ev.place) q.push('location=' + encodeURIComponent(ev.place));
    return 'https://calendar.google.com/calendar/render?' + q.join('&');
  }

  function fileName(ev) {
    return 'seogeumsa5-' + String(ev.title || '일정').replace(/[\\/:*?"<>|\s]+/g, '').slice(0, 22) + '.ics';
  }

  function downloadIcs(ev) {
    var blob = new Blob([icsOf(ev)], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = D.createElement('a');
    a.href = url; a.download = fileName(ev); a.style.display = 'none';
    D.body.appendChild(a); a.click();
    setTimeout(function () {
      try { D.body.removeChild(a); } catch (e) {}
      URL.revokeObjectURL(url);
    }, 1500);
  }

  function addToPhone(ev) {
    /* v361 — 전용 앱(APK)은 blob: 내려받기를 막고 네이티브 토스트만 띄운다.
       그래서 앱 안에서는 .ics 를 부르지 않고 달력 앱·구글 캘린더·문구 복사 시트로 잇는다.
       (거짓 '저장했습니다' 토스트를 띄우지 않는다) */
    if (window.SG5CalApp && window.SG5CalApp.isApp() && window.SG5CalApp.open({ events: [ev] })) return;
    var text = icsOf(ev), name = fileName(ev);
    try {
      var file = new File([text], name, { type: 'text/calendar' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: ev.title }).catch(function () { downloadIcs(ev); toast('캘린더 파일을 저장했습니다. 열어서 일정을 추가하세요.'); });
        return;
      }
    } catch (e) {}
    downloadIcs(ev);
    toast('캘린더 파일을 저장했습니다. 알림에서 열면 휴대폰 달력에 들어갑니다.');
  }

  /* ── 토스트 ────────────────────────────────────────────────── */
  var toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) {
      toastEl = D.createElement('div');
      toastEl.className = 'ica-toast';
      toastEl.setAttribute('role', 'status');
      D.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2800);
  }

  /* ── CSS ───────────────────────────────────────────────────── */
  var CSS = `
#scheduleCal{
  --ica-ink:#0B0E13;--ica-ink2:#5B6270;--ica-ink3:#8A909B;--ica-hair:rgba(60,60,67,.13);
  --ica-bg:#fff;--ica-soft:#F2F2F7;--ica-blue:#007AFF;--ica-red:#FF3B30;
}
:root[data-theme="dark"] #scheduleCal{
  --ica-ink:#F2F2F7;--ica-ink2:#A6ACB8;--ica-ink3:#7C828E;--ica-hair:rgba(255,255,255,.14);
  --ica-bg:#1C1C1E;--ica-soft:#2C2C2E;--ica-blue:#0A84FF;--ica-red:#FF453A;
}
#scheduleCal #scIosBar{display:flex;align-items:center;gap:8px;margin:2px 0 10px}
#scheduleCal .ica-seg{display:inline-flex;background:var(--ica-soft);border-radius:10px;padding:2px;gap:2px}
#scheduleCal .ica-seg button{border:0;background:transparent;font:inherit;font-size:12.5px;font-weight:800;
  letter-spacing:-.02em;color:var(--ica-ink2);padding:6px 13px;border-radius:8px;cursor:pointer;transition:.18s}
#scheduleCal .ica-seg button[aria-selected="true"]{background:var(--ica-bg);color:var(--ica-ink);
  box-shadow:0 1px 3px rgba(16,24,40,.16)}
#scheduleCal .ica-add{margin-left:auto;border:0;background:var(--ica-blue);color:#fff;font:inherit;font-size:12.5px;
  font-weight:800;letter-spacing:-.02em;padding:8px 13px;border-radius:999px;cursor:pointer;
  display:inline-flex;align-items:center;gap:4px;box-shadow:0 4px 12px rgba(0,122,255,.28);transition:transform .15s}
#scheduleCal .ica-add:active{transform:scale(.95)}
#scheduleCal .ica-add svg{width:13px;height:13px}
#scheduleCal.ica-list .sc-tools .sc-view{display:none!important}
#scheduleCal.ica-month .sc-tools{display:none!important}
#scheduleCal.ica-month #scTl{display:none!important}
#scheduleCal #scCal{display:none!important}
#scheduleCal.ica-list #scIosCal{display:none!important}

#scheduleCal #scIosCal{background:var(--ica-bg);border:.5px solid var(--ica-hair);border-radius:18px;
  padding:12px 10px 10px;box-shadow:0 1px 2px rgba(16,24,40,.05)}
:root[data-theme="dark"] #scheduleCal #scIosCal{box-shadow:none}
#scheduleCal .ica-h{display:flex;align-items:center;gap:6px;padding:0 4px 8px}
#scheduleCal .ica-title{font-size:16.5px;font-weight:800;letter-spacing:-.035em;color:var(--ica-ink);
  white-space:nowrap;display:flex;align-items:baseline;gap:5px;min-width:0}
#scheduleCal .ica-title small{font-size:11px;font-weight:700;color:var(--ica-ink3);letter-spacing:0;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#scheduleCal .ica-nav{margin-left:auto;display:flex;align-items:center;gap:3px}
#scheduleCal .ica-nav button{border:0;background:var(--ica-soft);color:var(--ica-ink2);width:28px;height:28px;
  border-radius:9px;display:grid;place-items:center;cursor:pointer;font:inherit}
#scheduleCal .ica-nav button:active{transform:scale(.92)}
#scheduleCal .ica-nav button svg{width:13px;height:13px}
#scheduleCal .ica-nav .ica-today{width:auto;padding:0 10px;font-size:11.5px;font-weight:800;letter-spacing:-.02em;
  color:var(--ica-blue)}
#scheduleCal .ica-catbar{display:flex;flex-wrap:wrap;gap:5px;padding:0 2px 10px}
#scheduleCal .ica-catbar::-webkit-scrollbar{display:none}
#scheduleCal .ica-cat{flex:0 0 auto;border:.5px solid var(--ica-hair);background:transparent;color:var(--ica-ink2);
  font:inherit;font-size:11px;font-weight:800;letter-spacing:-.02em;padding:5px 9px;border-radius:999px;cursor:pointer;
  display:inline-flex;align-items:center;gap:4px;transition:.16s}
#scheduleCal .ica-cat i{width:6px;height:6px;border-radius:50%;display:block}
#scheduleCal .ica-cat[aria-pressed="true"]{background:var(--ica-ink);border-color:var(--ica-ink);color:var(--ica-bg)}
#scheduleCal .ica-wk{display:grid;grid-template-columns:repeat(7,1fr);padding:2px 0 2px;border-bottom:.5px solid var(--ica-hair)}
#scheduleCal .ica-wk span{text-align:center;font-size:10.5px;font-weight:800;color:var(--ica-ink3);letter-spacing:.02em}
#scheduleCal .ica-wk span:first-child{color:#FF3B30}
#scheduleCal .ica-wk span:last-child{color:#0A84FF}
#scheduleCal .ica-grid{display:grid;grid-template-columns:repeat(7,1fr);padding-top:4px}
#scheduleCal .ica-cell{position:relative;border:0;background:transparent;font:inherit;color:var(--ica-ink);
  display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px;
  padding:4px 0 5px;cursor:pointer;border-radius:10px;min-height:44px}
#scheduleCal .ica-cell .n{width:27px;height:27px;border-radius:50%;display:grid;place-items:center;
  font-size:13px;font-weight:600;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
#scheduleCal .ica-cell.is-out{color:var(--ica-ink3);opacity:.5}
#scheduleCal .ica-cell.is-today .n{background:var(--ica-red);color:#fff;font-weight:800}
#scheduleCal .ica-cell.is-today.is-sel .n{background:var(--ica-red);color:#fff;box-shadow:0 0 0 2px rgba(0,122,255,.5)}
#scheduleCal .ica-cell.is-sel:not(.is-today) .n{background:rgba(0,122,255,.14);color:var(--ica-blue);font-weight:800}
:root[data-theme="dark"] #scheduleCal .ica-cell.is-sel .n{background:rgba(10,132,255,.24);color:#8CC4FF}
#scheduleCal .ica-cell.is-sel{background:rgba(0,122,255,.05)}
#scheduleCal .ica-dots{display:flex;gap:2.5px;height:5px;align-items:center}
#scheduleCal .ica-dots i{width:4.5px;height:4.5px;border-radius:50%;display:block}
#scheduleCal .ica-day{margin-top:10px;border-top:.5px solid var(--ica-hair);padding-top:9px}
#scheduleCal .ica-daytitle{display:flex;align-items:center;gap:6px;margin:0 2px 7px;font-size:12.5px;font-weight:800;
  letter-spacing:-.02em;color:var(--ica-ink)}
#scheduleCal .ica-daytitle small{font-weight:700;color:var(--ica-ink3);font-size:11px}
#scheduleCal .ica-daytitle .ica-dayadd{margin-left:auto;border:0;background:transparent;color:var(--ica-blue);
  font:inherit;font-size:11.5px;font-weight:800;cursor:pointer;padding:2px 2px}
#scheduleCal .ica-ev{display:flex;align-items:flex-start;gap:8px;padding:8px 9px;border-radius:12px;
  background:var(--ica-soft);margin-bottom:6px}
#scheduleCal .ica-ev .bar{width:3px;border-radius:99px;align-self:stretch;flex:none}
#scheduleCal .ica-ev .bd{flex:1;min-width:0}
#scheduleCal .ica-ev b{display:block;font-size:12.5px;font-weight:800;letter-spacing:-.02em;line-height:1.35;
  word-break:keep-all;color:var(--ica-ink)}
#scheduleCal .ica-ev span{display:block;font-size:11px;font-weight:600;color:var(--ica-ink2);margin-top:1px;
  letter-spacing:-.01em}
#scheduleCal .ica-ev .go{border:.5px solid var(--ica-hair);background:var(--ica-bg);color:var(--ica-ink2);
  font:inherit;font-size:10.5px;font-weight:800;padding:5px 8px;border-radius:8px;cursor:pointer;flex:none;
  white-space:nowrap;letter-spacing:-.02em}
#scheduleCal .ica-ev .go:active{transform:scale(.95)}
#scheduleCal .ica-empty{padding:10px 12px;text-align:center;font-size:11.5px;font-weight:600;color:var(--ica-ink3);
  background:var(--ica-soft);border-radius:12px;line-height:1.5}
#scheduleCal .ica-legend{display:flex;flex-wrap:wrap;gap:8px 10px;padding:9px 3px 0;font-size:10.5px;
  font-weight:700;color:var(--ica-ink3);letter-spacing:-.01em}
#scheduleCal .ica-legend span{display:inline-flex;align-items:center;gap:4px}
#scheduleCal .ica-legend i{width:6px;height:6px;border-radius:50%;display:block}
#scheduleCal .ica-hint{font-size:10.5px;line-height:1.5;color:var(--ica-ink3);padding:8px 3px 0;letter-spacing:-.01em}

/* 시트 */
.ica-sheet{position:fixed;inset:0;z-index:2147483100;display:none}
.ica-sheet.is-open{display:block}
.ica-sheet .bd{position:absolute;inset:0;background:rgba(8,12,20,.42);backdrop-filter:blur(2px);
  -webkit-backdrop-filter:blur(2px);opacity:0;transition:opacity .24s}
.ica-sheet.is-open .bd{opacity:1}
.ica-sheet .pn{position:absolute;left:0;right:0;bottom:0;background:#fff;border-radius:22px 22px 0 0;
  padding:8px 16px calc(16px + env(safe-area-inset-bottom));max-height:88vh;overflow-y:auto;
  transform:translateY(12px);opacity:0;transition:transform .3s cubic-bezier(.22,1,.36,1),opacity .22s;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Apple SD Gothic Neo","Pretendard","Noto Sans KR",system-ui,sans-serif;
  color:#0B0E13;max-width:560px;margin:0 auto}
.ica-sheet.is-open .pn{transform:translateY(0);opacity:1}
:root[data-theme="dark"] .ica-sheet .pn{background:#1C1C1E;color:#F2F2F7}
.ica-sheet .grab{width:38px;height:4px;border-radius:99px;background:#C7C7CC;margin:0 auto 10px}
:root[data-theme="dark"] .ica-sheet .grab{background:#3A3A3C}
.ica-sheet h3{margin:0 0 2px;font-size:17px;font-weight:800;letter-spacing:-.03em}
.ica-sheet .sub{margin:0 0 12px;font-size:11.5px;font-weight:600;color:#8A909B;letter-spacing:-.01em}
.ica-sheet label{display:block;font-size:11px;font-weight:800;color:#8A909B;letter-spacing:.01em;margin:10px 0 5px}
.ica-sheet input,.ica-sheet textarea{width:100%;box-sizing:border-box;border:.5px solid rgba(60,60,67,.18);
  background:#F7F7FA;border-radius:11px;padding:11px 12px;font:inherit;font-size:14px;color:inherit;
  -webkit-appearance:none;appearance:none}
:root[data-theme="dark"] .ica-sheet input,:root[data-theme="dark"] .ica-sheet textarea{background:#2C2C2E;
  border-color:rgba(255,255,255,.16)}
.ica-sheet textarea{min-height:64px;resize:vertical;line-height:1.45}
.ica-sheet .row{display:flex;gap:8px}
.ica-sheet .row>div{flex:1;min-width:0}
.ica-sheet .acts{display:flex;gap:8px;margin-top:16px}
.ica-sheet .acts button{flex:1;border:0;font:inherit;font-size:14px;font-weight:800;letter-spacing:-.02em;
  padding:13px 10px;border-radius:13px;cursor:pointer;transition:transform .14s}
.ica-sheet .acts button:active{transform:scale(.97)}
.ica-sheet .acts .save{background:#007AFF;color:#fff}
.ica-sheet .acts .del{background:rgba(255,59,48,.12);color:#FF3B30;flex:0 0 84px}
.ica-sheet .acts .cancel{background:rgba(118,118,128,.12);color:#5B6270;flex:0 0 84px}
:root[data-theme="dark"] .ica-sheet .acts .cancel{background:rgba(255,255,255,.1);color:#C9CDD5}
.ica-sheet .link{display:flex;gap:8px;margin-top:12px}
.ica-sheet .link a,.ica-sheet .link button{flex:1;text-align:center;text-decoration:none;border:.5px solid rgba(60,60,67,.16);
  background:#fff;color:#0B0E13;font:inherit;font-size:12px;font-weight:800;letter-spacing:-.02em;padding:11px 8px;
  border-radius:12px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:5px}
:root[data-theme="dark"] .ica-sheet .link a,:root[data-theme="dark"] .ica-sheet .link button{background:#2C2C2E;
  color:#F2F2F7;border-color:rgba(255,255,255,.16)}
.ica-sheet .link svg{width:14px;height:14px}
.ica-sheet .kv{margin:10px 0 0;font-size:12px;line-height:1.65;color:#5B6270;word-break:keep-all}
:root[data-theme="dark"] .ica-sheet .kv{color:#A6ACB8}
.ica-sheet .kv b{color:inherit;font-weight:800}
.ica-toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translate(-50%,16px);
  background:rgba(28,28,30,.94);color:#fff;font:inherit;font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Pretendard",system-ui,sans-serif;
  font-size:12.5px;font-weight:700;letter-spacing:-.01em;padding:11px 16px;border-radius:14px;max-width:86vw;
  text-align:center;line-height:1.4;opacity:0;pointer-events:none;transition:.26s;z-index:2147483200;
  box-shadow:0 12px 30px rgba(0,0,0,.3)}
.ica-toast.is-on{opacity:1;transform:translate(-50%,0)}

/* ── v338 · 명절·공휴일 칸 · 라벨형/바형 · 관심구역 ────────────────────── */
#scheduleCal .ica-cell{align-items:stretch;justify-content:flex-start;text-align:center;
  padding:3px 1px 4px;gap:1.5px;min-height:58px;border-radius:9px;overflow:hidden;min-width:0}
#scheduleCal .ica-cell .n{display:block;margin:0 auto;width:23px;height:22px;line-height:22px;
  font-size:12.5px;font-weight:700;border-radius:999px;letter-spacing:-.02em}
#scheduleCal .ica-cell .n{width:23px;height:22px;border-radius:999px}
#scheduleCal .ica-cell .lu{display:block;margin-top:-1px;font-size:7.5px;font-weight:700;
  color:var(--ica-ink3);letter-spacing:-.01em;line-height:1.15}
#scheduleCal .ica-cell.is-sun .n{color:#FF3B30}
#scheduleCal .ica-cell.is-sat .n{color:#0A84FF}
#scheduleCal .ica-cell.is-hol .n{color:#FF3B30}
#scheduleCal .ica-cell.is-today .n{background:var(--ica-red);color:#fff;font-weight:800}
#scheduleCal .ica-cell.is-sel:not(.is-today) .n{background:rgba(0,122,255,.13);color:var(--ica-blue);font-weight:800}
#scheduleCal .ica-lb{display:block;box-sizing:border-box;width:100%;margin:0;padding:1px 1px;border-radius:4px;
  font-size:7.5px;font-weight:800;letter-spacing:-.03em;line-height:1.2;
  white-space:normal;word-break:keep-all;overflow-wrap:break-word;overflow-wrap:anywhere;overflow:visible}
#scheduleCal .ica-lb.hol{background:rgba(255,59,48,.16);color:#B3000F}
#scheduleCal .ica-lb.ann{background:rgba(52,199,89,.18);color:#146B33}
:root[data-theme="dark"] #scheduleCal .ica-lb.hol{background:rgba(255,69,58,.24);color:#FF9E98}
:root[data-theme="dark"] #scheduleCal .ica-lb.ann{background:rgba(48,209,88,.24);color:#8FE9A7}
#scheduleCal .ica-it{display:flex;align-items:stretch;gap:2.5px;min-width:0;width:100%;text-align:left}
#scheduleCal .ica-it i{flex:none;width:2.5px;min-height:8px;border-radius:2px;display:block}
#scheduleCal .ica-it b{flex:1 1 auto;min-width:0;font-size:8px;font-weight:700;line-height:1.2;
  letter-spacing:-.03em;color:var(--ica-ink);word-break:keep-all;display:-webkit-box;
  -webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#scheduleCal .ica-it.more{gap:0}
#scheduleCal .ica-it.more b{color:var(--ica-ink3);font-weight:800;-webkit-line-clamp:1;text-align:left}
#scheduleCal .ica-bs{display:flex;flex-direction:column;gap:2px;width:100%;padding:0 1.5px;margin-top:3px}
#scheduleCal .ica-bs i{display:block;height:2.5px;border-radius:2px}
#scheduleCal .ica-cell.is-sel{background:rgba(0,122,255,.055)}
#scheduleCal.ica-narrow .ica-cell{min-height:52px;padding:2px .5px 3px}
#scheduleCal.ica-narrow .ica-cell .n{font-size:11.5px;width:21px;height:20px;line-height:20px}
#scheduleCal.ica-narrow .ica-cell .lu{font-size:7px}
#scheduleCal.ica-narrow .ica-lb{font-size:6.5px;padding:1px 0}
#scheduleCal.ica-narrow .ica-it b{font-size:7.5px;line-height:1.18}
#scheduleCal.ica-narrow .ica-it i{width:2px}
#scheduleCal .ica-zrow{display:flex;flex-wrap:wrap;gap:5px;padding:0 2px 9px}
#scheduleCal .ica-zchip,#scheduleCal .ica-zadd{flex:0 0 auto;border:.5px solid var(--ica-hair);
  background:transparent;font:inherit;font-size:11px;font-weight:800;letter-spacing:-.02em;
  padding:5px 9px;border-radius:999px;cursor:pointer;display:inline-flex;align-items:center;gap:4px;
  color:var(--ica-ink2)}
#scheduleCal .ica-zchip{border-color:rgba(175,82,222,.45);background:rgba(175,82,222,.10);color:#8E44AD}
:root[data-theme="dark"] #scheduleCal .ica-zchip{background:rgba(191,90,242,.18);color:#D8A6F2}
#scheduleCal .ica-zchip b{font-weight:900;color:inherit}
#scheduleCal .ica-zchip em{font-style:normal;font-weight:800;opacity:.6;margin-left:1px}
#scheduleCal .ica-zadd{border-style:dashed}
#scheduleCal .ica-zadd:active,#scheduleCal .ica-zchip:active{transform:scale(.96)}
#scheduleCal .ica-zrow+.ica-wk{padding-top:0}

/* ══ v364 · 오늘·고른 날 표시 간소화 (삼성 캘린더 참고) ══════════════════════
   사용자 요청 — "당일날 표시도 저렇게 간소화해서 표시해줘"
   예전: 숫자를 감싸는 큰 빨간 원 + 파란 링 + 칸 전체 파란 배경(자리차지).
   지금: 오늘 숫자만 진한 둥근 사각 배지(흰 글씨), 칸은 얇은 1.5px 테두리.
        고른 날도 배경 채우기 없이 테두리만 — 아래 일정 글자를 가리지 않는다. */
#scheduleCal .ica-cell.is-today .n,
#scheduleCal .ica-cell.is-today.is-sel .n{background:#111318;color:#fff;font-weight:800;
  border-radius:7px;box-shadow:none}
:root[data-theme="dark"] #scheduleCal .ica-cell.is-today .n,
:root[data-theme="dark"] #scheduleCal .ica-cell.is-today.is-sel .n{background:#F2F3F7;color:#0B0E13}
#scheduleCal .ica-cell.is-sel:not(.is-today) .n{background:transparent;font-weight:800}
#scheduleCal .ica-cell.is-sel{background:transparent}
#scheduleCal .ica-cell.is-today,
#scheduleCal .ica-cell.is-sel{box-shadow:inset 0 0 0 1.5px rgba(60,60,67,.5)}
:root[data-theme="dark"] #scheduleCal .ica-cell.is-today,
:root[data-theme="dark"] #scheduleCal .ica-cell.is-sel{box-shadow:inset 0 0 0 1.5px rgba(235,235,245,.42)}
#scheduleCal .ica-cell.is-sel:not(.is-today){box-shadow:inset 0 0 0 1.5px rgba(0,122,255,.5)}
:root[data-theme="dark"] #scheduleCal .ica-cell.is-sel:not(.is-today){box-shadow:inset 0 0 0 1.5px rgba(90,170,255,.55)}

/* 관심구역 시트 */
.ica-zlist{margin-top:10px;border-top:.5px solid rgba(60,60,67,.12);max-height:46vh;overflow-y:auto;
  -webkit-overflow-scrolling:touch;overscroll-behavior:contain}
:root[data-theme="dark"] .ica-zlist{border-top-color:rgba(255,255,255,.14)}
.ica-zrow2{display:flex;align-items:center;gap:9px;width:100%;border:0;border-bottom:.5px solid rgba(60,60,67,.10);
  background:transparent;padding:10px 3px;font:inherit;text-align:left;cursor:pointer;color:inherit;
  -webkit-tap-highlight-color:transparent}
:root[data-theme="dark"] .ica-zrow2{border-bottom-color:rgba(255,255,255,.10)}
.ica-zrow2:active{background:rgba(120,120,128,.10)}
.ica-zrow2 .zt{flex:1 1 auto;min-width:0}
.ica-zrow2 .zt b{display:block;font-size:13px;font-weight:800;letter-spacing:-.03em;line-height:1.25;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ica-zrow2 .zt span{display:block;margin-top:1px;font-size:10.5px;font-weight:600;color:#8A909B;letter-spacing:-.01em}
.ica-zrow2 em{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;
  font-style:normal;font-size:14px;font-weight:900;color:#C7C7CC;background:rgba(118,118,128,.10)}
.ica-zrow2.on .zt b{color:#8E44AD}
:root[data-theme="dark"] .ica-zrow2.on .zt b{color:#D8A6F2}
.ica-zrow2.on em{background:#AF52DE;color:#fff}
.ica-znote{margin:9px 1px 0;font-size:10.5px;line-height:1.55;color:#8A909B;letter-spacing:-.01em;word-break:keep-all}
.ica-zempty{padding:16px 4px;text-align:center;font-size:11.5px;font-weight:600;color:#8A909B}
#scheduleCal .ica-dlbls{display:flex;flex-wrap:wrap;gap:4px;margin:-3px 2px 9px}
#scheduleCal .ica-dlbls .ica-lb{font-size:10px;padding:2px 6px;margin:0;max-width:none}
#scheduleCal .ica-daytitle .ica-slunar{color:var(--ica-ink3);font-weight:700;font-size:10.5px}
#scheduleCal .ica-legend .ica-sw-hol{background:rgba(255,59,48,.5)}
#scheduleCal .ica-legend .ica-sw-ann{background:rgba(52,199,89,.55)}
#scheduleCal.ica-bars .ica-cell{min-height:50px}
#scheduleCal #scIosBar .ica-seg button{padding:6px 10px}
`;

  function style() {
    if (D.getElementById('sg5IcaCss')) return;
    var st = D.createElement('style');
    st.id = 'sg5IcaCss';
    st.textContent = CSS;
    D.head.appendChild(st);
  }

  /* ── 화면 ──────────────────────────────────────────────────── */
  function barHtml() {
    return '<div id="scIosBar">'
      + '<div class="ica-seg" role="tablist" aria-label="일정 보기 방식">'
      + '<button type="button" role="tab" data-ica-mode="label" aria-selected="' + (S.mode === 'month' && S.view !== 'bar') + '">라벨</button>'
      + '<button type="button" role="tab" data-ica-mode="bar" aria-selected="' + (S.mode === 'month' && S.view === 'bar') + '">바</button>'
      + '<button type="button" role="tab" data-ica-mode="list" aria-selected="' + (S.mode === 'list') + '">목록</button>'
      + '</div>'
      + '<button type="button" class="ica-add" data-ica-add>'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
      + '일정 추가</button>'
      + '</div>';
  }

  function evRow(e, monthLong) {
    var color = CAT[e.cat] ? CAT[e.cat].color : '#8A909B';
    var sub = [];
    if (e.cat === 'interest') sub.push(e.zone || '관심구역');
    if (e.start) sub.push(e.start + (e.end ? '~' + e.end : ''));
    if (e.place) sub.push(e.place);
    if (monthLong || (e.cat === 'interest' && e.when)) sub.push(e.when);
    else if (!sub.length && e.cat === 'supply') sub.push('입주 예정');
    return '<div class="ica-ev" data-ica-ev="' + esc(e.id) + '">'
      + '<i class="bar" style="background:' + color + '"></i>'
      + '<div class="bd"><b>' + esc(e.title) + '</b>'
      + (sub.length ? '<span>' + esc(sub.join(' · ')) + '</span>' : '') + '</div>'
      + '<button type="button" class="go" data-ica-phone="' + esc(e.id) + '">휴대폰</button>'
      + '</div>';
  }

  function render() {
    var box = $('#scIosCal');
    if (!box) return;
    HOST.classList.toggle('ica-narrow', (HOST.clientWidth || 400) < 318);
    var tl = $('#scTl');
    if (tl) tl.hidden = false;
    if (S.mode === 'list') {
      box.innerHTML = '';
      HOST.classList.add('ica-list');
      HOST.classList.remove('ica-month');
      HOST.classList.remove('ica-bars');
      return;
    }
    box.innerHTML = monthHtml();
    HOST.classList.add('ica-month');
    HOST.classList.remove('ica-list');
    HOST.classList.toggle('ica-bars', S.view === 'bar');
  }

  /* ── 시트 ──────────────────────────────────────────────────── */
  var sheet, sheetKind = '', editingId = '';

  function ensureSheets() {
    if (sheet) return;
    sheet = D.createElement('div');
    sheet.className = 'ica-sheet';
    sheet.id = 'scCalendarSheet';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-label', '일정');
    sheet.innerHTML = '<div class="bd" data-ica-close></div><div class="pn"><div class="grab"></div><div class="bd-in"></div></div>';
    D.body.appendChild(sheet);
    sheet.addEventListener('click', function (e) {
      if (e.target.closest('[data-ica-close]')) { closeSheet(); return; }
      if (e.target.closest('[data-ica-save]')) { doSave(); return; }
      if (e.target.closest('[data-ica-del]')) { doDelete(); return; }
      if (e.target.closest('[data-ica-phone2]')) {
        var ev = findEvent(e.target.getAttribute('data-ica-phone2'));
        if (ev) addToPhone(ev);
        return;
      }
      var zt = e.target.closest('[data-ica-ztoggle]');
      if (zt) { toggleZone(zt.getAttribute('data-ica-ztoggle')); return; }
      if (e.target.closest('[data-ica-edit]')) {
        var id = e.target.getAttribute('data-ica-edit');
        openAdd(null, id);
      }
    });
  }

  function openSheet(html) {
    ensureSheets();
    sheet.querySelector('.bd-in').innerHTML = html;
    sheet.classList.add('is-open');
    D.body.style.overflow = 'hidden';
  }
  function closeSheet() {
    if (!sheet) return;
    sheet.classList.remove('is-open');
    D.body.style.overflow = '';
  }

  function findEvent(id) {
    var all = allEvents();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  function openAdd(dateStr, id) {
    editingId = id || '';
    var mine = loadMine();
    var raw = null;
    if (id) {
      for (var i = 0; i < mine.length; i++) if ('mine-' + mine[i].id === id || mine[i].id === id) { raw = mine[i]; break; }
    }
    var dt = (raw && raw.date) || dateStr || S.sel || fmt(T.y, T.m, T.d);
    var html = '<h3>' + (raw ? '일정 수정' : '일정 추가') + '</h3>'
      + '<p class="sub">내 일정은 이 기기에만 저장됩니다 (localStorage).</p>'
      + '<label for="icaTitle">제목</label>'
      + '<input id="icaTitle" type="text" placeholder="예) 조합 총회 참석" value="' + esc(raw ? raw.title : '') + '">'
      + '<label for="icaDate">날짜</label>'
      + '<input id="icaDate" type="date" value="' + esc(dt) + '">'
      + '<div class="row"><div><label for="icaStart">시작</label><input id="icaStart" type="time" value="' + esc(raw && raw.start ? raw.start : '') + '"></div>'
      + '<div><label for="icaEnd">종료</label><input id="icaEnd" type="time" value="' + esc(raw && raw.end ? raw.end : '') + '"></div></div>'
      + '<label for="icaPlace">장소</label>'
      + '<input id="icaPlace" type="text" placeholder="예) 서면아이파크 커뮤니티센터" value="' + esc(raw ? raw.place : '') + '">'
      + '<label for="icaMemo">메모</label>'
      + '<textarea id="icaMemo" placeholder="준비물, 연락처 등">' + esc(raw ? raw.memo : '') + '</textarea>'
      + '<div class="acts"><button type="button" class="cancel" data-ica-close>취소</button>'
      + (raw ? '<button type="button" class="del" data-ica-del>삭제</button>' : '')
      + '<button type="button" class="save" data-ica-save>저장</button></div>'
      ;
    openSheet(html);
    var t = D.getElementById('icaTitle');
    if (t) setTimeout(function () { try { t.focus(); } catch (e) {} }, 160);
  }

  function icoCal() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>';
  }

  function doSave() {
    var title = (D.getElementById('icaTitle') || {}).value || '';
    var date = (D.getElementById('icaDate') || {}).value || '';
    var st = (D.getElementById('icaStart') || {}).value || '';
    var en = (D.getElementById('icaEnd') || {}).value || '';
    var place = (D.getElementById('icaPlace') || {}).value || '';
    var memo = (D.getElementById('icaMemo') || {}).value || '';
    title = title.trim();
    if (!title) { toast('제목을 적어 주세요.'); return; }
    if (!date) { toast('날짜를 골라 주세요.'); return; }
    if (st && en && en < st) { var tmp = st; st = en; en = tmp; }
    var mine = loadMine();
    var id = editingId ? editingId.replace(/^mine-/, '') : ('m' + Date.now().toString(36));
    var rec = { id: id, title: title, date: date, start: st, end: en, place: place.trim(), memo: memo.trim() };
    var found = false;
    for (var i = 0; i < mine.length; i++) if (mine[i].id === id) { mine[i] = rec; found = true; break; }
    if (!found) mine.push(rec);
    saveMine(mine);
    editingId = '';
    S.sel = date;
    S.y = +date.slice(0, 4); S.m = +date.slice(5, 7);
    S.filter = (S.filter === 'mine' || S.filter === 'all') ? S.filter : 'mine';
    render();
    closeSheet();
    toast('저장했습니다. 아래에서 휴대폰 달력에 넣을 수 있어요.');
    var ev = findEvent('mine-' + id);
    if (ev) setTimeout(function () { openDetail(ev, true); }, 120);
  }

  function doDelete() {
    if (!editingId) { closeSheet(); return; }
    var id = editingId.replace(/^mine-/, '');
    var mine = loadMine().filter(function (x) { return x.id !== id; });
    saveMine(mine);
    editingId = '';
    render();
    closeSheet();
    toast('일정을 삭제했습니다.');
  }

  function openDetail(ev, justSaved) {
    var color = CAT[ev.cat] ? CAT[ev.cat].color : '#8A909B';
    var kv = '';
    if (ev.kv && ev.kv.length) {
      kv = '<p class="kv">' + ev.kv.map(function (p) { return '<b>' + esc(p[0]) + '</b> ' + esc(p[1]); }).join('<br>') + '</p>';
    }
    var when = ev.start ? (ev.y + '. ' + pad(ev.m) + '. ' + pad(ev.d) + ' ' + ev.start + (ev.end ? '~' + ev.end : ''))
      : (ev.y + '. ' + pad(ev.m) + '. ' + pad(ev.d) + (ev.p === 'day' ? '' : ' (월 단위)'));
    var html = '<h3>' + esc(ev.title) + '</h3>'
      + '<p class="sub"><span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:' + color + ';margin-right:5px"></span>'
      + (CAT[ev.cat] ? CAT[ev.cat].name : '일정') + ' · ' + esc(when) + (ev.place ? ' · ' + esc(ev.place) : '') + '</p>'
      + (ev.desc ? '<p class="kv">' + String(ev.desc).replace(/<[^>]+>/g, ' ') + '</p>' : '')
      + kv;
    if (ev.src && ev.src.t) {
      html += '<p class="kv">근거 · ' + (ev.src.u ? '<a href="' + esc(ev.src.u) + '" target="_blank" rel="noopener">' + esc(ev.src.t) + '</a>' : esc(ev.src.t)) + '</p>';
    }
    if (justSaved) html += '<p class="kv" style="color:#34C759;font-weight:800">저장했습니다. 아래 버튼으로 휴대폰 달력에 넣어 보세요.</p>';
    html += '<div class="link">'
      + '<button type="button" data-ica-phone2="' + esc(ev.id) + '">' + icoCal() + '휴대폰 달력에 넣기</button>'
      + '<a href="' + esc(gcalUrl(ev)) + '" target="_blank" rel="noopener">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 4h6v6M20 4l-8.5 8.5M18 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/></svg>'
      + '구글 캘린더</a></div>';
    if (ev.mine) {
      html += '<div class="acts"><button type="button" class="cancel" data-ica-close>닫기</button>'
        + '<button type="button" class="save" data-ica-edit="' + esc(ev.id) + '">수정</button></div>';
    } else {
      html += '<div class="acts"><button type="button" class="cancel" data-ica-close>닫기</button></div>';
    }
    openSheet(html);
  }

  /* ── 이벤트 ───────────────────────────────────────────────── */
  function bind() {
    HOST.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;

      var mode = t.closest('[data-ica-mode]');
      if (mode) {
        var mv = mode.getAttribute('data-ica-mode');
        if (mv === 'list') S.mode = 'list';
        else { S.mode = 'month'; S.view = (mv === 'bar') ? 'bar' : 'label'; }
        try { localStorage.setItem(VIEW_KEY, S.view); } catch (e) {}
        var btns = HOST.querySelectorAll('[data-ica-mode]');
        for (var i = 0; i < btns.length; i++) {
          var bv = btns[i].getAttribute('data-ica-mode');
          var on = (bv === 'list') ? (S.mode === 'list') : (S.mode === 'month' && bv === S.view);
          btns[i].setAttribute('aria-selected', String(on));
        }
        render();
        return;
      }
      var zadd = t.closest('[data-ica-zadd]');
      if (zadd) { openZoneSheet(); return; }
      var zrm = t.closest('[data-ica-zrm]');
      if (zrm) { toggleZone(zrm.getAttribute('data-ica-zrm')); return; }
      var f = t.closest('[data-ica-filter]');
      if (f) {
        S.filter = f.getAttribute('data-ica-filter');
        var cs = HOST.querySelectorAll('[data-ica-filter]');
        for (var j = 0; j < cs.length; j++) cs[j].setAttribute('aria-pressed', String(cs[j] === f));
        render();
        return;
      }
      var prev = t.closest('[data-ica-prev]');
      if (prev) { shift(-1); return; }
      var next = t.closest('[data-ica-next]');
      if (next) { shift(1); return; }
      if (t.closest('[data-ica-today]')) {
        S.y = T.y; S.m = T.m; S.sel = fmt(T.y, T.m, T.d); render(); return;
      }
      var day = t.closest('[data-ica-day]');
      if (day) {
        S.sel = day.getAttribute('data-ica-day');
        render();
        return;
      }
      var add = t.closest('[data-ica-add]');
      if (add) { openAdd(add.getAttribute('data-ica-add') || S.sel); return; }
      var phone = t.closest('[data-ica-phone]');
      if (phone) {
        var ev = findEvent(phone.getAttribute('data-ica-phone'));
        if (ev) addToPhone(ev);
        return;
      }
      var row = t.closest('[data-ica-ev]');
      if (row) {
        var ev2 = findEvent(row.getAttribute('data-ica-ev'));
        if (ev2) openDetail(ev2);
      }
    });
  }

  function shift(delta) {
    var idx = S.y * 12 + (S.m - 1) + delta;
    S.y = Math.floor(idx / 12);
    S.m = (idx % 12) + 1;
    S.sel = fmt(S.y, S.m, 1);
    render();
  }

  /* ── 시작 ─────────────────────────────────────────────────── */
  function init() {
    style();
    var hero = HOST.querySelector('.sc-hero');
    var bar = D.createElement('div');
    bar.innerHTML = barHtml();
    var barEl = bar.firstChild;
    if (hero && hero.nextSibling) HOST.insertBefore(barEl, hero.nextSibling);
    else HOST.insertBefore(barEl, HOST.firstChild);

    var box = D.createElement('div');
    box.id = 'scIosCal';
    if (barEl.nextSibling) HOST.insertBefore(box, barEl.nextSibling);
    else HOST.appendChild(box);

    bind();
    if (!VIEW_SAVED && HOST.clientWidth && HOST.clientWidth < 318) S.view = 'bar';
    render();
    if (ZONE_SEL.length) ensureZoneData();
    /* 좁은 폭으로 바뀔 때만 다시 그린다 — 폰 주소창이 접힐 때 오는 resize 에서
       달력이 통째로 다시 그려지면 스크롤이 튀기 때문(v341) */
    window.addEventListener('resize', function () {
      var narrow = (HOST.clientWidth || 400) < 318;
      if (narrow !== HOST.classList.contains('ica-narrow')) render();
    });

    /* 사이트 일정이 늦게 붙으면 다시 그린다 */
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      if (window.sg5Calendar || tries > 12) {
        clearInterval(iv);
        render();
      }
    }, 400);

    window.addEventListener('storage', function (e) {
      if (e && e.key === KEY) render();
    });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init);
  else init();

  window.sg5IosCalendar = {
    render: render,
    add: function (d) { openAdd(d); },
    mine: loadMine
  };
})();
