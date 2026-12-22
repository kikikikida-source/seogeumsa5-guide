/* ══════════════════════════════════════════════════════════════════════════
   v527 · 학군 · 학원가 · 생활상권 리포트 (2026-12-22)

   사용자 요청(2026-12-22 20:00 고도화 제안 → [바로 만들어줘]):
   "학군·학원가·생활상권 리포트 바로 라이브에 만들어줘"
   — 호갱노노(학원가 규모·상권 레이어) · 리치고(학교별 상세) · 아실(진학률 비교) 착안.

   · 위치: 홈 `#walkCommute`(도보·경사·출퇴근 실측) 바로 아래 `#schoolLife`
   · 세그먼트 탭 3개: 학군 / 학원가 / 생활상권
   · GitHub Pages 정적 호스팅에서 100% 동작 — /api 없음, 데이터는 이 파일에 고정
   · 모든 수치에 출처·기준일 표기. 확인할 수 없는 값은 만들지 않고 표시하지 않는다.
       - 학교: 학교알리미 2026년 공시(2026.4.1 기준) — 학생수·학급수·학급당·교원 1인당,
               졸업생 진로 현황(2026년 11월 공시 4차 · 중학교 특목·자사고 진학률)
       - 학원: 교육부 나이스 학원교습소정보 2026.11.29 기준(부산광역시교육청 등록)
       - 생활: 국립중앙의료원 응급의료기관(2026.12.22), 카카오·구글 지도 장소/경로(2026.12.22)
       - 거리: 사이트의 구역 경계 도형(RG_ZONE)에서 가장 가까운 경계까지 직선거리.
               도보 실측 6개교·역은 기존 `#walkCommute` 카드 값을 그대로 쓴다.
   · 카톡 공유: window.SG5Share(1080px PNG · 미리보기 모달) — 기존 노란 버튼 규칙 그대로
   · 진동·카운트업 없음. 라이트/다크 · 360px · 큰 글자 대응.
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v527school) return;
  window.__sg5v527school = 1;

  var D = document, W = window;
  var TAB = 'school';

  /* ── 데이터 ──────────────────────────────────────────────────────────── */

  /* 초·중·고 부산 평균 학급당 학생 수 — 학교알리미 2026년 공시 */
  var AVG = { elem: 19.7, mid: 24.6, high: 21.2 };
  var BAR_MAX = 30;

  /* 학교 — 학교알리미 2026년 공시(2026.4.1 기준).
     b = 가장 가까운 구역 경계에서 직선거리(m). w = 기존 도보 카드 실측(경계 출발).
     adv = 졸업생 진로 현황 2026년 11월 공시(4차) 특목·자사고 진학률 */
  var SCHOOLS = [
    { id: 'seomyeong', lv: 'elem', name: '서명초등학교', short: '서명초', kind: '공립 · 남녀공학', est: '1993년',
      addr: '부산 금정구 명서로 48', stu: 27, sp: '특수 5 포함', cls: '7학급(특수 1 포함)', per: 3.9, tper: 3.4,
      hist: '2024년 41명 → 2025년 37명 → 2026년 27명', b: 94,
      w: '경계 출발 도보 2분 (100m · 평지)', wShort: '도보 2분' },
    { id: 'seodong', lv: 'elem', name: '서동초등학교', short: '서동초', kind: '공립 · 남녀공학', est: '1980년',
      addr: '부산 금정구 동현로 147', stu: 62, sp: '특수 1 포함', cls: '7학급(특수 1 포함)', per: 8.9, tper: 6.9,
      hist: '2024년 71명 → 2025년 63명 → 2026년 62명', b: 230,
      w: '경계 출발 도보 7분 (400m · 평지)', wShort: '도보 7분' },
    { id: 'myeongseo', lv: 'elem', name: '명서초등학교', short: '명서초', kind: '공립 · 남녀공학', est: '1985년',
      addr: '부산 동래구 명서로 121', stu: 84, sp: '특수 6 포함', cls: '7학급(특수 1 포함)', per: 12.0, tper: 9.3,
      hist: '2024년 108명 → 2025년 95명 → 2026년 84명', b: 76, wShort: '직선 76m' },
    { id: 'gyodong', lv: 'elem', name: '교동초등학교', short: '교동초', kind: '공립 · 남녀공학', est: '1986년',
      addr: '부산 동래구 시실로 73-13', stu: 786, cls: '35학급', per: 22.5, tper: 18.7,
      hist: '2024년 894명 → 2025년 858명 → 2026년 786명', b: 299, wShort: '직선 299m' },

    { id: 'donghyeon', lv: 'mid', name: '동현중학교', short: '동현중', kind: '공립 · 남학교', est: '1981년',
      addr: '부산 금정구 서동로 50', stu: 194, sp: '특수 3 포함', cls: '12학급(특수 1 포함)', per: 16.2, tper: 9.7,
      hist: '2024년 209명 → 2025년 214명 → 2026년 194명', b: 414,
      w: '경계 출발 도보 6분 (400m · 내리막)', wShort: '도보 6분',
      adv: { rate: 2.5, grads: 81, n: 2, split: '과학고 1 · 외고·국제고 1 · 자사고 0' } },
    { id: 'geumsa', lv: 'mid', name: '금사중학교', short: '금사중', kind: '공립 · 남녀공학', est: '1979년',
      addr: '부산 금정구 서금로 53-7', stu: 159, sp: '특수 4 포함', cls: '11학급(특수 1 포함)', per: 14.5, tper: 8.4,
      hist: '2024년 165명 → 2025년 161명 → 2026년 159명', b: 759,
      w: '경계 출발 도보 16분 (1.0km · 오르막)', wShort: '도보 16분',
      adv: { rate: 0.0, grads: 55, n: 0, split: '과학고 0 · 외고·국제고 0 · 자사고 0' } },
    { id: 'dongsin', lv: 'mid', name: '동신중학교', short: '동신중', kind: '공립 · 남학교', est: '1974년',
      addr: '부산 동래구 충렬사로51번길 38', stu: 148, sp: '특수 4 포함', cls: '9학급(특수 1 포함)', per: 16.4, tper: 8.2,
      hist: '2024년 187명 → 2025년 176명 → 2026년 148명', b: 778, wShort: '직선 778m',
      adv: { rate: 1.3, grads: 76, n: 1, split: '과학고 1 · 외고·국제고 0 · 자사고 0' } },

    { id: 'naeseong', lv: 'high', name: '내성고등학교', short: '내성고', kind: '공립 일반고 · 남학교', est: '1981년',
      addr: '부산 금정구 서동로31번길 11', stu: 581, sp: '특수 9 포함', cls: '25학급(특수 1 포함)', per: 23.2, tper: 11.2,
      hist: '2024년 573명 → 2025년 580명 → 2026년 581명', b: 499,
      w: '경계 출발 도보 12분 (700m · 완만)', wShort: '도보 12분' },
    { id: 'yongin', lv: 'high', name: '용인고등학교', short: '용인고', kind: '사립 일반고 · 남학교', est: '1982년',
      addr: '부산 동래구 시실로107번길 37', stu: 601, cls: '27학급', per: 22.3, tper: 10.9,
      hist: '2024년 643명 → 2025년 634명 → 2026년 601명', b: 120, wShort: '직선 120m' },
    { id: 'daemyeong', lv: 'high', name: '대명여자고등학교', short: '대명여고', kind: '사립 일반고 · 여학교', est: '1985년',
      addr: '부산 동래구 시실로 135', stu: 617, cls: '27학급', per: 22.9, tper: 11.6,
      hist: '2024년 612명 → 2025년 625명 → 2026년 617명', b: 317, wShort: '직선 317m' },
    { id: 'geumjeong', lv: 'high', name: '금정고등학교', short: '금정고', kind: '공립 일반고 · 남학교', est: '1986년',
      addr: '부산 동래구 명장로63번길 60-14', stu: 589, sp: '특수 6 포함', cls: '25학급(특수 1 포함)', per: 23.6, tper: 12.0,
      hist: '2024년 605명 → 2025년 593명 → 2026년 589명', b: 549,
      w: '경계 출발 도보 14분 (800m · 평지)', wShort: '도보 14분' },
    { id: 'dongnae', lv: 'high', name: '동래고등학교', short: '동래고', kind: '공립 일반고 · 남학교', est: '1898년',
      addr: '부산 동래구 충렬대로285번길 22', stu: 676, sp: '특수 15 포함', cls: '26학급(특수 2 포함)', per: 26.0, tper: 11.3,
      hist: '2024년 732명 → 2025년 693명 → 2026년 676명', b: 1474, wShort: '직선 1.5km' },
    { id: 'hyehwa', lv: 'high', name: '혜화여자고등학교', short: '혜화여고', kind: '사립 일반고 · 여학교', est: '1955년',
      addr: '부산 동래구 명장로 99', stu: 536, cls: '24학급', per: 22.3, tper: 10.7,
      hist: '2024년 561명 → 2025년 563명 → 2026년 536명', b: 1231, wShort: '직선 1.2km' }
  ];

  /* 특목고 — 반경 3.6km(연제구 연산동), 기존 도보 카드는 대중교통 46분 */
  var EXTRA_SCHOOL = {
    name: '부산외국어고등학교', kind: '사립 특목고(외국어) · 남녀공학 · 1985년', addr: '부산 연제구 고분로 144',
    stu: 750, cls: '30학급', per: 25.0, tper: 13.4, b: 3600, w: '179번 → 연산역 54번 환승 (46분)'
  };

  /* 학원가 — 교육부 나이스 학원교습소정보 2026.11.29 기준(부산광역시교육청 등록) */
  var ACA_DISTRICT = { dongnae: 1161, geumjeong: 594, busan: 9069 };   /* 동래구 학원 756·교습소 405 / 금정구 382·212 */
  var ACA = [
    { id: 'sajik', name: '사직동', sub: '사직역 · 동래구 1위', n: 377, cls: 'c5',
      access: '189번 12정거장 32분 · 차 19분', accessSub: '평일 08:30 기준',
      detail: '동래구 법정동 중 가장 많아요. 보통 교습비 20만원 · 사직1·2·3동이 모두 사직동에 들어 있어요.' },
    { id: 'oncheon', name: '온천동 · 온천장역', sub: '동래구 2위', n: 265, cls: 'c3',
      access: '도보 17분(1.1km) · 189번 4정거장 17분 · 차 7분', accessSub: '',
      detail: '온천장역 700m 안에 학원·교습소 113곳. 신고 교습비 월 평균 22.4만원(학원비연구소, 2026.11.15 기준). 보통 교습비 18만원.' },
    { id: 'myeongnyun', name: '명륜동 · 명륜역', sub: '동래구 3위', n: 232, cls: 'c4',
      access: '도보 37분(고갯길) · 189번 7정거장 20분 · 차 8분', accessSub: '',
      detail: '보통 교습비 20만원. 1호선 명륜역·동래역 사이 학원가예요.' },
    { id: 'bugok', name: '부곡동', sub: '금정구 3위', n: 109, cls: 'c2',
      access: '도보 23분 · 189번 5정거장 17분 · 차 6분', accessSub: '',
      detail: '입시·보습 65곳 · 예능 26곳. 보통 교습비 22만원으로 금정구에서 가장 높아요.' },
    { id: 'seodong', name: '서동 · 금사동', sub: '우리 동네', n: 11, cls: 'c1',
      access: '도보권 · 서동 9곳 · 금사동 2곳', accessSub: '',
      detail: '소규모 보습·미술·외국어 중심. 지도 학군 레이어에는 대표 학원 4곳(청솔학원 · 공터영어 신강남 · 모란미술학원 · 김영환국어)이 표시돼요.' }
  ];

  /* 동래구 학원 분야 비중 — 나이스 학원교습소정보 2026.11.29 (1,161곳) */
  var ACA_FOCUS = [
    { k: '입시·보습', n: 673, p: 58.0, c: 'c2' },
    { k: '예능', n: 245, p: 21.1, c: 'c4' },
    { k: '국제화', n: 105, p: 9.0, c: 'c1' },
    { k: '그 밖에', n: 138, p: 11.9, c: 'cg' }
  ];

  /* 생활상권 — 경계에서 가장 가까운 지점까지 직선거리(m)
     t = 구역 중앙(서동 557-16) 출발 도보/차량/버스 시간 (2026.12.22 지도 경로 기준) */
  var LIFE = [
    { id: 'shop', icon: '🛒', title: '장보기', color: 'c1', sum: '대형마트 6곳 · 전통시장 2곳',
      items: [
        { n: '엘마트 미로시장점', s: '대형마트 · 서동로103번길 14', d: 70, t: '도보 7분(구역 중앙)' },
        { n: '서동미로시장', s: '전통시장 · 서동 241', d: 104, t: '도보 8분' },
        { n: '탑마트 금사점', s: '대형마트 · 공단서로 22', d: 742, t: '차 8분' },
        { n: '홈플러스 동래점', s: '대형마트 · 중앙대로 1523', d: 979, t: '차 11분 · 버스 19분' },
        { n: '부곡시장', s: '전통시장 · 부곡로 107', d: 998, t: '차 6분 · 도보 23분' },
        { n: '롯데마트 동래점', s: '대형마트 · 중앙대로 1393', d: 1698, t: '차 12분' },
        { n: '롯데백화점 동래점', s: '백화점 · 롯데시네마 동래', d: 1689, t: '차 11분' },
        { n: '메가마트 동래점', s: '대형마트 · 충렬대로 197', d: 1781, t: '' },
        { n: '킴스클럽 부산대점', s: '대형마트 · 부산대학로63번길 2', d: 1919, t: '' }
      ] },
    { id: 'med', icon: '🏥', title: '병원 · 응급', color: 'c5', sum: '동래구 응급실 4곳 모두 3km 안',
      items: [
        { n: '성경약국 · 세운병원', s: '구역 안(서동 557-16) 출발 — 성경약국 4분(0.3km) · 세운병원 11분(0.7km)', d: null, dt: '도보 4분', t: '' },
        { n: '동래봉생병원', s: '지역응급의료기관 · 24시간 응급실 · 안연로109번길 27', d: 1770, t: '차 13분 · 버스 25분' },
        { n: '빌리브세웅병원', s: '지역응급의료기관 · 충렬대로 455', d: 1805, t: '' },
        { n: '대동병원', s: '지역응급의료센터 · 24시간 응급실 · 충렬대로 187', d: 1850, t: '차 10분 · 버스 25분' },
        { n: '광혜병원', s: '지역응급의료기관 · 충렬대로 96', d: 2415, t: '' }
      ] },
    { id: 'park', icon: '🌳', title: '공원 · 산책', color: 'c6', sum: '체육센터·사적공원·온천천',
      items: [
        { n: '금정국민체육센터', s: '체육시설 · 서부로 109', d: 228, t: '도보 11분' },
        { n: '명장공원', s: '근린공원 · 명장동', d: 530, t: '차 10분' },
        { n: '동래사적공원', s: '동래읍성 사적지 · 명륜동', d: 748, t: '차 5분 · 도보 29분' },
        { n: '온천천 (온천교)', s: '하천 산책로 · 온천동', d: 941, t: '도보 28분' },
        { n: '금강공원', s: '근린공원 · 온천동', d: 1866, t: '' },
        { n: '회동수원지', s: '수원지 · 금정구 선동', d: 3566, t: '' }
      ] },
    { id: 'lib', icon: '📚', title: '도서관 · 문화', color: 'c3', sum: '공공도서관 4곳 · 영화관 2곳',
      items: [
        { n: '부산광역시립 서동도서관', s: '공공도서관 · 서부로76번길 5', d: 382, t: '도보 10분 · 차 3분' },
        { n: '동래읍성도서관', s: '공공도서관 · 동래로159번길 153', d: 789, t: '차 12분 · 도보 25분' },
        { n: 'CGV 동래', s: '영화관 · 홈플러스 동래점 안', d: 1028, t: '차 11분' },
        { n: '부산광역시립 명장도서관', s: '공공도서관 · 명안로46번길 35', d: 1232, t: '' },
        { n: '롯데시네마 동래', s: '영화관 · 롯데백화점 동래점 안', d: 1689, t: '' },
        { n: '금샘도서관', s: '공공도서관 · 기찰로 94', d: 2392, t: '' },
        { n: '작은도서관 4곳', s: '금사회동동 · 섯골북카페 · 책마을보드랑 · 로뎀나무 (지도 학군 레이어)', d: null, dt: '구역 주변', t: '' }
      ] }
  ];

  /* ── 유틸 ─────────────────────────────────────────────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  function distTxt(m) {
    if (m == null) return '';
    if (m < 1000) return m + 'm';
    var km = Math.round(m / 100) / 10;
    return (km % 1 === 0 ? km.toFixed(0) : km.toFixed(1)) + 'km';
  }
  function fmt1(v) { return (Math.round(v * 10) / 10).toFixed(1); }
  function num(v) { return Number(v).toLocaleString('ko-KR'); }

  /* ── CSS ──────────────────────────────────────────────────────────────── */
  var CSS = [
    'html:root[data-theme] body #schoolLife.sl-sec{',
    '  --sl-ink:#191F28; --sl-ink2:#3E4854; --sl-dim:#687380; --sl-dim2:#8A94A0;',
    '  --sl-line:rgba(15,42,74,.085); --sl-soft:#F5F8FB; --sl-soft2:#EDF3F9;',
    '  --sl-track:rgba(120,120,128,.16); --sl-thumb:#FFFFFF;',
    '  --sl-e:#34C759; --sl-m:#FF9500; --sl-h:#5856D6; --sl-e-t:#0B7A45; --sl-m-t:#A8570A; --sl-h-t:#4B45C6;',
    '  --sl-blue:#007AFF; --sl-blue-t:#0A5FCB; --sl-red:#FF3B30;',
    '  --sl-c1:#34C759; --sl-c2:#007AFF; --sl-c3:#5856D6; --sl-c4:#FF9500; --sl-c5:#FF2D55; --sl-c6:#30B0C7; --sl-cg:#8E8E93;',
    '  color:var(--sl-ink); letter-spacing:-.02em;',
    '}',
    'html:root[data-theme="dark"] body #schoolLife.sl-sec{',
    '  --sl-ink:#EEF3F9; --sl-ink2:#C3CCD8; --sl-dim:#A3AEBB; --sl-dim2:#7E8A99;',
    '  --sl-line:rgba(255,255,255,.10); --sl-soft:rgba(255,255,255,.055); --sl-soft2:rgba(255,255,255,.09);',
    '  --sl-track:rgba(255,255,255,.16); --sl-thumb:#3B4557;',
    '  --sl-e:#30D158; --sl-m:#FF9F0A; --sl-h:#7D7AFF; --sl-e-t:#5FD3A4; --sl-m-t:#F0B15E; --sl-h-t:#B3B0FF;',
    '  --sl-blue:#64A8FF; --sl-blue-t:#9ECBFF; --sl-red:#FF8A80;',
    '  --sl-c1:#30D158; --sl-c2:#0A84FF; --sl-c3:#7D7AFF; --sl-c4:#FF9F0A; --sl-c5:#FF375F; --sl-c6:#40C8E0; --sl-cg:#98989D;',
    '}',
    'html:root[data-theme] body #schoolLife.sl-sec, html:root[data-theme] body #schoolLife.sl-sec *{box-sizing:border-box;}',
    '#schoolLife .sl-chev{flex:0 0 auto;width:12px;height:12px;border-right:1.8px solid var(--sl-dim2);border-bottom:1.8px solid var(--sl-dim2);transform:rotate(-45deg);transition:transform .2s ease;margin-top:2px;}',
    '#schoolLife .sl-srow[aria-expanded="true"] .sl-chev{transform:rotate(45deg);}',

    /* 요약 타일 */
    '#schoolLife .sl-sum{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:2px 0 12px;}',
    '#schoolLife .sl-tile{display:block;width:100%;text-align:left;padding:10px 12px 9px;border-radius:14px;background:var(--sl-soft);border:1px solid var(--sl-line);font-family:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .12s ease, border-color .12s ease;}',
    '#schoolLife .sl-tile:active{transform:scale(.985);}',
    '#schoolLife .sl-tile.is-on{border-color:var(--sl-blue);background:var(--sl-soft2);}',
    '#schoolLife .sl-tile-k{display:flex;align-items:center;gap:4px;font-size:.63rem;font-weight:800;color:var(--sl-dim);line-height:1.3;}',
    '#schoolLife .sl-tile b{display:block;margin:2px 0 1px;font-size:1.08rem;font-weight:900;letter-spacing:-.04em;color:var(--sl-ink);line-height:1.2;font-variant-numeric:tabular-nums;word-break:keep-all;}',
    '#schoolLife .sl-tile-s{display:block;font-size:.6rem;font-weight:700;color:var(--sl-dim);line-height:1.34;word-break:keep-all;}',

    /* 세그먼트 탭 */
    '#schoolLife .sl-tabs{display:flex;gap:2px;margin:0 0 12px;padding:3px;border-radius:12px;background:var(--sl-track);}',
    '#schoolLife .sl-tab{flex:1 1 0;min-width:0;min-height:38px;padding:8px 4px;border:0;border-radius:9px;background:transparent;font-family:inherit;font-size:.75rem;font-weight:800;letter-spacing:-.02em;color:var(--sl-dim);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .16s ease,color .16s ease,box-shadow .16s ease;}',
    '#schoolLife .sl-tab.is-on{background:var(--sl-thumb);color:var(--sl-ink);box-shadow:0 1px 4px rgba(15,42,74,.18);}',
    'html:root[data-theme="dark"] body #schoolLife .sl-tab.is-on{box-shadow:0 1px 4px rgba(0,0,0,.35);}',
    '#schoolLife .sl-panel{display:none;}',
    '#schoolLife .sl-panel.is-on{display:block;animation:slFade .18s ease both;}',
    '@keyframes slFade{from{opacity:0;transform:translateY(3px);}to{opacity:1;transform:none;}}',
    '@media (prefers-reduced-motion: reduce){#schoolLife .sl-panel.is-on{animation:none;}}',
    '#schoolLife .sl-lead{margin:0 0 10px;font-size:.66rem;font-weight:600;line-height:1.5;color:var(--sl-dim);word-break:keep-all;}',
    '#schoolLife .sl-lead b{font-weight:800;color:var(--sl-ink2);}',

    /* 그룹 머리 */
    '#schoolLife .sl-gh{display:flex;align-items:center;gap:6px;margin:14px 0 0;padding:0 0 6px;border-bottom:1px solid var(--sl-line);}',
    '#schoolLife .sl-gh:first-child{margin-top:4px;}',
    '#schoolLife .sl-gh i{flex:0 0 auto;width:8px;height:8px;border-radius:999px;background:var(--c);}',
    '#schoolLife .sl-gh b{font-size:.78rem;font-weight:900;letter-spacing:-.03em;color:var(--sl-ink);}',
    '#schoolLife .sl-gh span{margin-left:auto;font-size:.6rem;font-weight:700;color:var(--sl-dim);text-align:right;line-height:1.3;}',
    '#schoolLife .sl-dot-e{--c:var(--sl-e);} #schoolLife .sl-dot-m{--c:var(--sl-m);} #schoolLife .sl-dot-h{--c:var(--sl-h);}',

    /* 학교 행 */
    '#schoolLife .sl-item{border-bottom:1px solid var(--sl-line);}',
    '#schoolLife .sl-item:last-child{border-bottom:0;}',
    '#schoolLife .sl-srow{display:block;width:100%;margin:0;padding:10px 18px 9px 0;border:0;background:transparent;text-align:left;font-family:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;}',
    '#schoolLife .sl-srow-h{display:flex;align-items:flex-start;gap:8px;}',
    '#schoolLife .sl-srow-l{flex:1 1 auto;min-width:0;}',
    '#schoolLife .sl-nm{display:flex;align-items:center;flex-wrap:wrap;gap:4px 5px;font-size:.84rem;font-weight:900;letter-spacing:-.03em;color:var(--sl-ink);line-height:1.3;}',
    '#schoolLife .sl-bdg{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:17px;padding:0 5px;border-radius:6px;font-style:normal;font-size:.56rem;font-weight:900;line-height:1;color:#fff;background:var(--c);}',
    '#schoolLife .sl-bdg-e{--c:var(--sl-e);} #schoolLife .sl-bdg-m{--c:var(--sl-m);} #schoolLife .sl-bdg-h{--c:var(--sl-h);}',
    '#schoolLife .sl-meta{display:block;margin-top:2px;font-size:.62rem;font-weight:600;line-height:1.42;color:var(--sl-dim);word-break:keep-all;}',
    '#schoolLife .sl-num{flex:0 0 auto;text-align:right;line-height:1.12;min-width:56px;}',
    '#schoolLife .sl-num b{display:block;font-size:1rem;font-weight:900;letter-spacing:-.04em;color:var(--sl-ink);font-variant-numeric:tabular-nums;}',
    '#schoolLife .sl-num b small{font-size:.58rem;font-weight:800;color:var(--sl-dim);margin-left:1px;letter-spacing:0;}',
    '#schoolLife .sl-num em{display:block;margin-top:2px;font-style:normal;font-size:.58rem;font-weight:800;line-height:1.25;}',
    '#schoolLife .sl-dlow{color:var(--sl-e-t);} #schoolLife .sl-dhigh{color:var(--sl-m-t);} #schoolLife .sl-deq{color:var(--sl-dim);}',
    '#schoolLife .sl-bar{position:relative;display:block;height:7px;margin:7px 0 0;border-radius:999px;background:var(--sl-track);}',
    '#schoolLife .sl-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:999px;background:var(--c,var(--sl-blue));min-width:7px;}',
    '#schoolLife .sl-bar em{position:absolute;top:-3px;bottom:-3px;width:0;margin-left:-1px;border-left:2px dotted var(--sl-dim2);}',
    '#schoolLife .sl-item[data-lv="elem"]{--c:var(--sl-e);} #schoolLife .sl-item[data-lv="mid"]{--c:var(--sl-m);} #schoolLife .sl-item[data-lv="high"]{--c:var(--sl-h);}',
    '#schoolLife .sl-srow .sl-chev{position:absolute;right:2px;top:24px;}',
    '#schoolLife .sl-item{position:relative;}',

    /* 상세 */
    '#schoolLife .sl-detail{margin:0 0 10px;padding:10px 12px;border-radius:12px;background:var(--sl-soft);}',
    '#schoolLife .sl-detail[hidden]{display:none;}',
    '#schoolLife .sl-dl{margin:0;display:grid;gap:4px;}',
    '#schoolLife .sl-dl div{display:flex;gap:8px;}',
    '#schoolLife .sl-dl dt{flex:0 0 40px;font-size:.64rem;font-weight:800;color:var(--sl-dim);line-height:1.5;}',
    '#schoolLife .sl-dl dd{margin:0;flex:1 1 auto;min-width:0;font-size:.67rem;font-weight:600;line-height:1.5;color:var(--sl-ink2);word-break:keep-all;}',
    '#schoolLife .sl-dl dd b{font-weight:900;color:var(--sl-ink);}',

    /* 특목고 줄 */
    '#schoolLife .sl-extra{margin:8px 0 0;padding:9px 11px;border-radius:12px;background:var(--sl-soft);border:1px dashed var(--sl-line);font-size:.63rem;font-weight:600;line-height:1.5;color:var(--sl-dim);word-break:keep-all;}',
    '#schoolLife .sl-extra b{font-weight:900;color:var(--sl-ink);}',

    /* 학원가 */
    '#schoolLife .sl-aca-sum{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0 0 10px;}',
    '#schoolLife .sl-as{display:block;padding:9px 11px;border-radius:13px;background:var(--sl-soft);border:1px solid var(--sl-line);min-width:0;}',
    '#schoolLife .sl-as span{display:block;font-size:.6rem;font-weight:800;color:var(--sl-dim);line-height:1.3;}',
    '#schoolLife .sl-as b{display:block;margin:1px 0;font-size:.98rem;font-weight:900;letter-spacing:-.04em;color:var(--sl-ink);line-height:1.2;font-variant-numeric:tabular-nums;word-break:keep-all;}',
    '#schoolLife .sl-as small{display:block;font-size:.58rem;font-weight:700;color:var(--sl-dim);line-height:1.34;word-break:keep-all;}',
    '#schoolLife .sl-arow{display:block;width:100%;margin:0;padding:10px 18px 9px 0;border:0;border-bottom:1px solid var(--sl-line);background:transparent;text-align:left;font-family:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;}',
    '#schoolLife .sl-arow:last-of-type{border-bottom:0;}',
    '#schoolLife .sl-arow-h{display:flex;align-items:flex-start;gap:8px;}',
    '#schoolLife .sl-arow-l{flex:1 1 auto;min-width:0;}',
    '#schoolLife .sl-anm{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:.82rem;font-weight:900;letter-spacing:-.03em;color:var(--sl-ink);line-height:1.3;}',
    '#schoolLife .sl-anm i{flex:0 0 auto;width:8px;height:8px;border-radius:999px;background:var(--c);}',
    '#schoolLife .sl-asub{display:block;margin-top:2px;font-size:.62rem;font-weight:600;line-height:1.42;color:var(--sl-dim);word-break:keep-all;}',
    '#schoolLife .sl-arow .sl-num b{font-size:.95rem;}',
    '#schoolLife .sl-arow[data-c="c1"]{--c:var(--sl-c1);} #schoolLife .sl-arow[data-c="c2"]{--c:var(--sl-c2);}',
    '#schoolLife .sl-arow[data-c="c3"]{--c:var(--sl-c3);} #schoolLife .sl-arow[data-c="c4"]{--c:var(--sl-c4);} #schoolLife .sl-arow[data-c="c5"]{--c:var(--sl-c5);}',
    '#schoolLife .sl-arow{position:relative;}',
    '#schoolLife .sl-arow .sl-chev{position:absolute;right:2px;top:24px;}',
    '#schoolLife .sl-abar{position:relative;display:block;height:8px;margin:7px 0 0;border-radius:999px;background:var(--sl-track);}',
    '#schoolLife .sl-abar i{position:absolute;left:0;top:0;bottom:0;border-radius:999px;background:var(--c);min-width:6px;}',
    '#schoolLife .sl-adet{margin:0 0 10px;padding:9px 12px;border-radius:12px;background:var(--sl-soft);font-size:.67rem;font-weight:600;line-height:1.55;color:var(--sl-ink2);word-break:keep-all;}',
    '#schoolLife .sl-adet[hidden]{display:none;}',

    /* 분야 비중 막대 */
    '#schoolLife .sl-focus{margin-top:12px;padding:11px 12px 10px;border-radius:14px;background:var(--sl-soft);border:1px solid var(--sl-line);}',
    '#schoolLife .sl-focus-h{display:flex;align-items:center;gap:6px;margin-bottom:7px;}',
    '#schoolLife .sl-focus-h b{font-size:.74rem;font-weight:900;color:var(--sl-ink);}',
    '#schoolLife .sl-focus-h span{margin-left:auto;font-size:.58rem;font-weight:700;color:var(--sl-dim);}',
    '#schoolLife .sl-fbar{display:flex;height:12px;border-radius:999px;overflow:hidden;background:var(--sl-track);}',
    '#schoolLife .sl-fbar i{display:block;height:100%;background:var(--c);}',
    '#schoolLife .sl-fleg{display:flex;flex-wrap:wrap;gap:4px 10px;margin-top:7px;}',
    '#schoolLife .sl-fleg span{display:inline-flex;align-items:center;gap:4px;font-size:.61rem;font-weight:700;color:var(--sl-ink2);}',
    '#schoolLife .sl-fleg i{width:7px;height:7px;border-radius:999px;background:var(--c);}',
    '#schoolLife .sl-fleg b{font-weight:900;color:var(--sl-ink);}',
    '#schoolLife .sl-f-c1{--c:var(--sl-c1);} #schoolLife .sl-f-c2{--c:var(--sl-c2);} #schoolLife .sl-f-c3{--c:var(--sl-c3);} #schoolLife .sl-f-c4{--c:var(--sl-c4);} #schoolLife .sl-f-cg{--c:var(--sl-cg);}',

    /* 생활상권 */
    '#schoolLife .sl-lgrp{margin-top:10px;padding:10px 12px 4px;border-radius:14px;background:var(--sl-soft);border:1px solid var(--sl-line);}',
    '#schoolLife .sl-lgrp-h{display:flex;align-items:center;gap:6px;padding-bottom:5px;}',
    '#schoolLife .sl-lgrp-h b{font-size:.78rem;font-weight:900;letter-spacing:-.03em;color:var(--sl-ink);}',
    '#schoolLife .sl-lgrp-h span{margin-left:auto;font-size:.58rem;font-weight:700;color:var(--sl-dim);text-align:right;line-height:1.3;}',
    '#schoolLife .sl-lrow{display:flex;align-items:baseline;gap:8px;padding:7px 0 6px;border-top:1px solid var(--sl-line);}',
    '#schoolLife .sl-lrow[hidden]{display:none;}',
    '#schoolLife .sl-lrow .nm{flex:1 1 auto;min-width:0;font-size:.74rem;font-weight:800;letter-spacing:-.02em;color:var(--sl-ink);line-height:1.34;word-break:keep-all;}',
    '#schoolLife .sl-lrow .nm small{display:block;margin-top:1px;font-size:.6rem;font-weight:600;color:var(--sl-dim);line-height:1.38;word-break:keep-all;}',
    '#schoolLife .sl-lrow .ds{flex:0 0 auto;text-align:right;font-size:.72rem;font-weight:900;letter-spacing:-.02em;color:var(--sl-ink);font-variant-numeric:tabular-nums;line-height:1.3;}',
    '#schoolLife .sl-lrow .ds small{display:block;margin-top:1px;font-size:.57rem;font-weight:700;color:var(--sl-dim);line-height:1.3;}',
    /* v532 · 생활상권 ‘외 N곳 더 보기’를 44px 터치 타깃으로 — 390·360 모두 높이 31 → 44px */
    '#schoolLife .sl-more{display:flex;align-items:center;width:100%;min-height:44px;margin:0;padding:8px 0;border:0;border-top:1px solid var(--sl-line);background:transparent;font-family:inherit;font-size:.65rem;font-weight:800;color:var(--sl-blue-t);text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent;}',
    '#schoolLife .sl-more[aria-expanded="true"]{color:var(--sl-dim);}',
    /* v529 · 학군 급별 대표 1곳 + 더 보기/접기 — 처음 화면 높이 절감(데이터·상세는 그대로) */
    '#schoolLife .sl-item[hidden]{display:none !important;}',
    '#schoolLife .sl-gmore{display:flex !important;align-items:center;justify-content:space-between;gap:8px;min-height:44px;padding:8px 2px !important;font-size:.71rem !important;letter-spacing:-.01em;}',
    '#schoolLife .sl-gmore::after{content:"▾";font-size:10px;line-height:1;opacity:.85;}',
    '#schoolLife .sl-gmore[aria-expanded="true"]::after{content:"▴";}',

    /* 각주 · 공유 */
    '#schoolLife .sl-foot{margin:12px 0 0;font-size:.6rem;font-weight:500;line-height:1.55;color:var(--sl-dim);word-break:keep-all;}',
    '#schoolLife .sl-foot b{font-weight:800;color:var(--sl-ink2);}',
    '#schoolLife .sl-share{margin-top:10px;}',
    '#schoolLife .sl-kbtn{display:flex !important;align-items:center;justify-content:center;gap:7px;width:100%;min-height:48px;padding:12px 14px !important;border-radius:14px !important;font-family:inherit;font-size:.9rem !important;letter-spacing:-.02em;cursor:pointer;}',
    '#schoolLife .sl-kbtn svg.ic.kk-ic{width:18px !important;height:18px !important;}',
    '#schoolLife .sl-sharemsg{display:block;margin:6px 0 0;min-height:0;text-align:center;font-size:.67rem;font-weight:700;line-height:1.4;}',
    'html:root[data-theme="light"] body #schoolLife .sl-sharemsg{color:#0B7A45;}',
    'html:root[data-theme="dark"] body #schoolLife .sl-sharemsg{color:#5FD3A4;}',
    '@media (max-width:380px){',
    '  #schoolLife .sl-tile b{font-size:1rem;}',
    '  #schoolLife .sl-num b{font-size:.94rem;}',
    '  #schoolLife .sl-gh span{font-size:.56rem;}',
    '}'
  ].join('\n');

  function injectCss() {
    var el = D.getElementById('sg5V527Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V527Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== 'v527') {
      el.textContent = CSS;
      el.setAttribute('data-v', 'v527');
    }
  }

  /* ── HTML 조각 ────────────────────────────────────────────────────────── */
  var LV_LABEL = { elem: '초', mid: '중', high: '고' };
  var LV_NAME = { elem: '초등학교', mid: '중학교', high: '고등학교' };

  function schoolMeta(s) {
    var pos = s.wShort ? ('경계 ' + s.wShort) : ('경계 직선 ' + distTxt(s.b));
    return esc(s.kind) + ' · 학생 ' + num(s.stu) + '명 · ' + esc(pos);
  }

  function schoolRow(s) {
    var avg = AVG[s.lv];
    var d = s.per - avg;
    var dcl = d > 0.05 ? 'sl-dhigh' : (d < -0.05 ? 'sl-dlow' : 'sl-deq');
    var dtxt = (d > 0 ? '+' : (d < 0 ? '−' : '')) + fmt1(Math.abs(d)) + ' vs 평균';
    var w = Math.max(2, Math.min(100, s.per / BAR_MAX * 100));
    var m = avg / BAR_MAX * 100;
    var det = [];
    det.push(['학생', num(s.stu) + '명' + (s.sp ? ' (' + esc(s.sp) + ')' : '') + ' · ' + esc(s.cls)]);
    det.push(['교원', '1인당 ' + fmt1(s.tper) + '명']);
    det.push(['추이', esc(s.hist)]);
    det.push(['위치', esc(s.addr) + ' · ' + esc(s.w || ('경계에서 직선 ' + distTxt(s.b)))]);
    if (s.adv) {
      det.push(['진학', '<b>특목·자사고 ' + fmt1(s.adv.rate) + '%</b> — 졸업 ' + s.adv.grads + '명 중 ' + s.adv.n + '명 (' + esc(s.adv.split) + ') · 2026년 11월 공시']);
    }
    var dl = det.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('');
    return '' +
      '<div class="sl-item" data-lv="' + s.lv + '" data-sid="' + s.id + '">' +
        '<button type="button" class="sl-srow" data-sl-row="' + s.id + '" aria-expanded="false" aria-controls="slD_' + s.id + '">' +
          '<span class="sl-srow-h">' +
            '<span class="sl-srow-l">' +
              '<span class="sl-nm"><i class="sl-bdg sl-bdg-' + s.lv[0] + '">' + LV_LABEL[s.lv] + '</i>' + esc(s.name) + '</span>' +
              '<span class="sl-meta">' + schoolMeta(s) + '</span>' +
            '</span>' +
            '<span class="sl-num"><b>' + fmt1(s.per) + '<small>명</small></b><em class="' + dcl + '">' + dtxt + '</em></span>' +
          '</span>' +
          '<span class="sl-bar" aria-hidden="true"><i style="width:' + w.toFixed(1) + '%"></i><em style="left:' + m.toFixed(1) + '%"></em></span>' +
          '<span class="sl-chev" aria-hidden="true"></span>' +
        '</button>' +
        '<div class="sl-detail" id="slD_' + s.id + '" hidden><dl class="sl-dl">' + dl + '</dl></div>' +
      '</div>';
  }

  function schoolPanelHtml() {
    var out = '';
    out += '<p class="sl-lead"><b>2026년 4월 1일 기준 학교알리미 공시</b> · 막대는 학급당 학생 수(0~30명), 점선은 부산 평균이에요. 줄을 누르면 상세가 열립니다.</p>';
    ['elem', 'mid', 'high'].forEach(function (lv) {
      var list = SCHOOLS.filter(function (s) { return s.lv === lv; });
      if (!list.length) return;
      var avg = AVG[lv];
      /* v529 — 급별로 가까운 대표 1곳만 펼치고 나머지는 '더 보기'로. 전체 13줄(≈880px) → 3줄(≈200px) */
      var rowsHtml = list.map(function (s, i) {
        var h = schoolRow(s);
        return i === 0 ? h : h.replace('<div class="sl-item"', '<div class="sl-item" hidden');
      }).join('');
      out += '<div class="sl-group" data-sl-lv="' + lv + '">' +
        '<div class="sl-gh"><i class="sl-dot-' + lv[0] + '"></i><b>' + LV_NAME[lv] + '</b><span>' + list.length + '곳 · 부산 평균 학급당 ' + fmt1(avg) + '명</span></div>' +
        rowsHtml +
        (list.length > 1 ? '<button type="button" class="sl-more sl-gmore" data-sl-gmore="' + lv + '" aria-expanded="false">' + LV_NAME[lv] + ' ' + (list.length - 1) + '곳 더 보기</button>' : '') +
        '</div>';
      if (lv === 'high') {
        out += '<div class="sl-extra"><b>특목고</b> · 부산외국어고등학교(사립 · 외국어) — ' + distTxt(EXTRA_SCHOOL.b) + ' · ' + esc(EXTRA_SCHOOL.w) +
          '<br>학생 ' + num(EXTRA_SCHOOL.stu) + '명 · ' + EXTRA_SCHOOL.cls + ' · 학급당 ' + fmt1(EXTRA_SCHOOL.per) + '명 · 교원 1인당 ' + fmt1(EXTRA_SCHOOL.tper) + '명 · ' + esc(EXTRA_SCHOOL.addr) + '</div>';
      }
    });
    out += '<p class="sl-foot" style="margin-top:10px;">' +
      '<b>배정 안내</b> · 초등은 구역 서쪽 경계와 명서로 하나를 사이에 둔 <b>서명초</b>(경계 도보 2분), 북쪽 경계 가까운 <b>서동초</b>(경계 도보 7분)가 가까워요. 배정 학교는 입주 후 주소지 통학구역과 동래교육지원청 기준으로 정해집니다. ' +
      '서명초는 2024년 41명 → 2026년 27명으로 줄었어요. ' +
      '진학률은 학교알리미가 중학교만 공시하는 특목·자사고(과학고·외고·국제고·자사고) 진학 비율입니다. ' +
      '위치는 도보 실측 6개교는 기존 「도보·경사·출퇴근」 카드 기준(가장 가까운 경계 출발), 나머지는 가장 가까운 구역 경계에서 직선거리예요.' +
      '</p>';
    return out;
  }

  function acaRow(a) {
    var w = Math.max(1.5, Math.min(100, a.n / 377 * 100));
    return '' +
      '<div class="sl-item" data-aid="' + a.id + '">' +
        '<button type="button" class="sl-arow" data-sl-aca="' + a.id + '" data-c="' + a.cls + '" aria-expanded="false" aria-controls="slA_' + a.id + '">' +
          '<span class="sl-arow-h">' +
            '<span class="sl-arow-l">' +
              '<span class="sl-anm"><i></i>' + esc(a.name) + '</span>' +
              '<span class="sl-asub">' + esc(a.sub) + ' · ' + esc(a.access) + '</span>' +
            '</span>' +
            '<span class="sl-num"><b>' + num(a.n) + '<small>곳</small></b></span>' +
          '</span>' +
          '<span class="sl-abar" aria-hidden="true"><i style="width:' + w.toFixed(1) + '%"></i></span>' +
          '<span class="sl-chev" aria-hidden="true"></span>' +
        '</button>' +
        '<div class="sl-adet" id="slA_' + a.id + '" hidden>' + esc(a.detail) + '</div>' +
      '</div>';
  }

  function acaPanelHtml() {
    var out = '';
    out += '<p class="sl-lead"><b>교육부 나이스 학원교습소정보 2026.11.29 기준</b> · 부산광역시교육청에 등록된 학원·교습소 수예요. 막대는 사직동(377곳)을 100%로 본 비율입니다.</p>';
    out += '<div class="sl-aca-sum">' +
      '<div class="sl-as"><span>동래구 학원·교습소</span><b>' + num(ACA_DISTRICT.dongnae) + '곳</b><small>부산 16개 구·군 중 2위</small></div>' +
      '<div class="sl-as"><span>금정구 학원·교습소</span><b>' + num(ACA_DISTRICT.geumjeong) + '곳</b><small>부산 8위 · 구서 231 · 장전 196 · 부곡 109곳</small></div>' +
      '<div class="sl-as"><span>온천장역 700m 안</span><b>113곳</b><small>월 평균 교습비 22.4만원 (2026.11.15)</small></div>' +
      '<div class="sl-as"><span>우리 동네 서동·금사동</span><b>11곳</b><small>서동 9 · 금사동 2 (도보권)</small></div>' +
      '</div>';
    out += ACA.map(acaRow).join('');
    out += '<div class="sl-focus">' +
      '<div class="sl-focus-h"><b>동래구 학원 분야 비중</b><span>1,161곳 · 2026.11.29</span></div>' +
      '<div class="sl-fbar" role="img" aria-label="동래구 학원 분야 비중: 입시·보습 58%, 예능 21.1%, 국제화 9%, 그 밖에 11.9%">' +
        ACA_FOCUS.map(function (f) { return '<i class="sl-f-' + f.c + '" style="width:' + f.p + '%"></i>'; }).join('') +
      '</div>' +
      '<div class="sl-fleg">' + ACA_FOCUS.map(function (f) {
        return '<span class="sl-f-' + f.c + '"><i></i>' + esc(f.k) + ' <b>' + f.p.toFixed(1).replace(/\.0$/, '') + '%</b> (' + num(f.n) + ')</span>';
      }).join('') + '</div>' +
      '<p class="sl-foot" style="margin-top:6px;">과목별로는 수학 301 · 영어 195 · 국어 167곳(중복 포함). 보통 교습비(나이스 2026.11.29)는 사직·명륜 20만원 · 온천 18만원 · 부곡 22만원 · 서동 10만원이에요.</p>' +
      '</div>';
    out += '<p class="sl-foot">※ 등록 학원 수는 교육청 등록 자료 기준으로 실제 개원·수강 현황과 다를 수 있어요. 접근 시간은 구역 중앙(서동 557-16) 출발, 평일 오전 8:30 기준(구글 지도) · 도보 시간은 기존 도보 카드 실측(경계 출발)이에요.</p>';
    return out;
  }

  function lifeRow(it) {
    var ds = it.d == null ? (it.dt || '도보권') : distTxt(it.d);
    return '<div class="sl-lrow">' +
      '<span class="nm">' + esc(it.n) + '<small>' + esc(it.s) + '</small></span>' +
      '<span class="ds">' + esc(ds) + (it.t ? '<small>' + esc(it.t) + '</small>' : '') + '</span>' +
      '</div>';
  }

  function lifePanelHtml() {
    var out = '';
    out += '<p class="sl-lead"><b>가장 가까운 구역 경계에서 직선거리</b> · 3km 안 생활시설이에요. 구역 안(서동 557-16)에서 걸어서는 약국 4분(0.3km) · 엘마트 7분(0.5km) · 세운병원 11분(0.7km)이에요.</p>';
    LIFE.forEach(function (g) {
      var show = 3;
      var hiddenCount = Math.max(0, g.items.length - show);
      out += '<div class="sl-lgrp" data-lg="' + g.id + '">' +
        '<div class="sl-lgrp-h"><b>' + g.icon + ' ' + esc(g.title) + '</b><span>' + esc(g.sum) + '</span></div>' +
        g.items.map(function (it, i) {
          var html = lifeRow(it);
          if (i >= show) html = html.replace('class="sl-lrow"', 'class="sl-lrow" hidden');
          return html;
        }).join('') +
        (hiddenCount ? '<button type="button" class="sl-more" data-sl-more="' + g.id + '" aria-expanded="false">외 ' + hiddenCount + '곳 더 보기 ▾</button>' : '') +
        '</div>';
    });
    out += '<p class="sl-foot">※ 거리는 가장 가까운 구역 경계까지의 직선거리이고, 도보·버스·차량 시간은 구역 중앙(서동 557-16) 출발 기준(구글 지도 평일 오전 8:30 기준 · 2026.12.22 조회)이에요. ' +
      '병원 응급실은 국립중앙의료원 응급의료기관 정보(2026.12.22) 기준 — 대동병원은 지역응급의료센터, 동래봉생·빌리브세웅·광혜병원은 지역응급의료기관이며 4곳 모두 24시간 응급실을 운영해요. ' +
      '응급 상황이면 119에 먼저 연락하고 내원 전 응급실 직통 전화로 수용 여부를 확인하세요.</p>';
    return out;
  }

  function cardHtml() {
    return '' +
      '<span class="section-kicker"><svg class="ic" aria-hidden="true" focusable="false"><use href="#i-v527-school"></use></svg>학군 · 학원가 · 생활상권</span>' +
      '<h2 id="slTitle">학군·학원가·생활상권 리포트</h2>' +
      '<div class="sl-sum" role="group" aria-label="학군·학원가·생활상권 요약 — 누르면 해당 탭으로 이동">' +
        '<button type="button" class="sl-tile" data-sl-tab="school"><span class="sl-tile-k">🎓 초·중·고</span><b>13곳</b><span class="sl-tile-s">경계 1.5km 안 · 학교알리미 2026</span></button>' +
        '<button type="button" class="sl-tile" data-sl-tab="aca"><span class="sl-tile-k">✏️ 동래구 학원·교습소</span><b>' + num(ACA_DISTRICT.dongnae) + '곳</b><span class="sl-tile-s">부산 2위 · 나이스 2026.11.29</span></button>' +
        '<button type="button" class="sl-tile" data-sl-tab="life"><span class="sl-tile-k">📚 서동도서관</span><b>382m</b><span class="sl-tile-s">경계 직선 · 도보 10분</span></button>' +
        '<button type="button" class="sl-tile" data-sl-tab="life"><span class="sl-tile-k">🏥 응급실</span><b>4곳</b><span class="sl-tile-s">3km 안 · 24시간</span></button>' +
      '</div>' +
      '<div class="sl-tabs" role="tablist" aria-label="학군·학원가·생활상권 항목">' +
        '<button class="sl-tab is-on" type="button" role="tab" id="slTabSchool" aria-selected="true" aria-controls="slSchool" data-sl-tab="school">학군</button>' +
        '<button class="sl-tab" type="button" role="tab" id="slTabAca" aria-selected="false" aria-controls="slAca" data-sl-tab="aca">학원가</button>' +
        '<button class="sl-tab" type="button" role="tab" id="slTabLife" aria-selected="false" aria-controls="slLife" data-sl-tab="life">생활상권</button>' +
      '</div>' +
      '<div class="sl-panel is-on" id="slSchool" role="tabpanel" aria-labelledby="slTabSchool">' + schoolPanelHtml() + '</div>' +
      '<div class="sl-panel" id="slAca" role="tabpanel" aria-labelledby="slTabAca" hidden>' + acaPanelHtml() + '</div>' +
      '<div class="sl-panel" id="slLife" role="tabpanel" aria-labelledby="slTabLife" hidden>' + lifePanelHtml() + '</div>' +
      '<div class="sl-share">' +
        '<button type="button" class="copy-btn kk-btn sl-kbtn" id="slShareBtn">' +
          '<svg class="ic kk-ic" aria-hidden="true" focusable="false"><use href="#i-kakao"></use></svg>카톡으로 공유' +
        '</button>' +
        '<span class="copy-msg sl-sharemsg" id="slShareMsg" role="status" aria-live="polite"></span>' +
      '</div>';
  }

  /* ── 마운트 ──────────────────────────────────────────────────────────── */
  function buildCard() {
    var sec = D.getElementById('schoolLife');
    if (sec) return sec;
    sec = D.createElement('section');
    sec.className = 'section sl-sec';
    sec.id = 'schoolLife';
    sec.setAttribute('aria-labelledby', 'slTitle');
    sec.innerHTML = cardHtml();
    return sec;
  }

  function ensureMounted() {
    var sec = buildCard();
    if (!sec || sec.__w527) return;
    var wk = D.getElementById('walkCommute');
    var host = wk && wk.parentNode ? wk.parentNode : D.getElementById('pane-home');
    if (!host) return;
    if (wk && wk.parentNode === host) {
      if (sec.previousElementSibling !== wk || sec.parentNode !== host) host.insertBefore(sec, wk.nextSibling);
    } else if (sec.parentNode !== host) {
      host.appendChild(sec);
    }
    try { wire(sec); sec.__w527 = 1; } catch (e) {}
  }

  /* ── 탭 · 펼치기 ─────────────────────────────────────────────────────── */
  function setTab(tab) {
    if (tab !== 'school' && tab !== 'aca' && tab !== 'life') tab = 'school';
    TAB = tab;
    var sec = D.getElementById('schoolLife');
    if (!sec) return;
    var tabs = sec.querySelectorAll('.sl-tab');
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute('data-sl-tab') === tab;
      tabs[i].classList.toggle('is-on', on);
      tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    var map = { school: 'slSchool', aca: 'slAca', life: 'slLife' };
    Object.keys(map).forEach(function (k) {
      var p = D.getElementById(map[k]);
      if (!p) return;
      var on = k === tab;
      p.classList.toggle('is-on', on);
      if (on) p.removeAttribute('hidden'); else p.setAttribute('hidden', '');
    });
    var tiles = sec.querySelectorAll('.sl-tile');
    for (var j = 0; j < tiles.length; j++) {
      tiles[j].classList.toggle('is-on', tiles[j].getAttribute('data-sl-tab') === tab);
    }
  }
  W.slTab = setTab;

  function toggleDetail(btn) {
    var id = btn.getAttribute('aria-controls');
    var el = id ? D.getElementById(id) : null;
    if (!el) return;
    var open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', open ? 'false' : 'true');
    if (open) el.setAttribute('hidden', ''); else el.removeAttribute('hidden');
  }

  function wire(sec) {
    if (sec.__wired) return;
    sec.__wired = 1;
    sec.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;

      var tabBtn = t.closest('[data-sl-tab]');
      if (tabBtn) { e.preventDefault(); setTab(tabBtn.getAttribute('data-sl-tab')); return; }

      var row = t.closest('[data-sl-row]') || t.closest('[data-sl-aca]');
      if (row) { e.preventDefault(); toggleDetail(row); return; }

      var gmore = t.closest('[data-sl-gmore]');
      if (gmore) {
        e.preventDefault();
        var glv = gmore.getAttribute('data-sl-gmore');
        var ggrp = sec.querySelector('.sl-group[data-sl-lv="' + glv + '"]');
        if (!ggrp) return;
        var gopen = gmore.getAttribute('aria-expanded') === 'true';
        var grows = ggrp.querySelectorAll('.sl-item');
        for (var gi = 1; gi < grows.length; gi++) {
          if (gopen) grows[gi].setAttribute('hidden', ''); else grows[gi].removeAttribute('hidden');
        }
        gmore.setAttribute('aria-expanded', gopen ? 'false' : 'true');
        gmore.textContent = gopen ? (LV_NAME[glv] + ' ' + (grows.length - 1) + '곳 더 보기') : '접기';
        return;
      }

      var more = t.closest('[data-sl-more]');
      if (more) {
        e.preventDefault();
        var g = more.getAttribute('data-sl-more');
        var grp = sec.querySelector('.sl-lgrp[data-lg="' + g + '"]');
        if (!grp) return;
        var open = more.getAttribute('aria-expanded') === 'true';
        var rows = grp.querySelectorAll('.sl-lrow');
        /* 처음 3개는 항상, 나머지 숨김 행을 토글 */
        var extra = 0;
        for (var k = 0; k < rows.length; k++) {
          if (k < 3) continue;
          if (open) rows[k].setAttribute('hidden', ''); else rows[k].removeAttribute('hidden');
          extra++;
        }
        more.setAttribute('aria-expanded', open ? 'false' : 'true');
        more.textContent = open ? ('외 ' + extra + '곳 더 보기 ▾') : '접기 ▴';
        return;
      }

      if (t.closest('#slShareBtn')) { e.preventDefault(); shareCard(t.closest('#slShareBtn')); return; }
    });
  }

  /* ── 카톡 공유 — 1080px PNG (SG5Share 기존 규칙) ─────────────────────── */
  function shareCard(btn) {
    if (!W.SG5Share || typeof W.SG5Share.share !== 'function') return;
    var msg = D.getElementById('slShareMsg');
    var rows = [
      { k: '초등학교 (학급당)', v: '서명초 27명 · 3.9명 / 서동초 62명 · 8.9명 / 명서초 84명 · 12.0명 / 교동초 786명 · 22.5명' },
      { k: '중학교 (학급당)', v: '동현중 194명 · 16.2명 / 금사중 159명 · 14.5명 / 동신중 148명 · 16.4명' },
      { k: '고등학교 (학급당)', v: '내성고 23.2명 · 용인고 22.3명 · 대명여고 22.9명 · 금정고 23.6명 · 동래고 26.0명 · 혜화여고 22.3명' },
      { k: '학원·교습소 (등록)', v: '동래구 1,161곳(부산 2위) · 금정구 594곳 / 사직 377 · 온천 265 · 명륜 232 · 부곡 109 · 서동·금사 11곳' },
      { k: '학원가 접근', v: '온천장역 17분(189번) · 명륜역 20분 · 사직역 32분 · 부곡동 17분 · 차량 6~19분' },
      { k: '생활상권 (경계 직선)', v: '엘마트 70m · 서동미로시장 104m · 서동도서관 382m · 홈플러스 1.0km · 응급실 4곳(3km 안) · 동래사적공원 748m' }
    ];
    var spec = {
      chip: '서금사5 학군 · 학원가 · 생활상권 리포트',
      title: '학군·학원가·생활상권 한눈에',
      lead: '초·중·고 13곳(경계 1.5km 안) · 동래구 학원·교습소 1,161곳(부산 2위) · 응급실 4곳(3km 안)',
      rows: rows,
      src: '기준 · 학교: 학교알리미 2026년 공시(2026.4.1 기준, 학급당 학생 수·학생 수), 중학교 진학률은 2026년 11월 공시(특목·자사고). 학원: 교육부 나이스 학원교습소정보 2026.11.29(부산광역시교육청 등록). 생활시설: 국립중앙의료원 응급의료기관 정보(2026.12.22) · 카카오·구글 지도(2026.12.22). 거리는 가장 가까운 구역 경계에서 직선거리, 접근 시간은 구역 중앙(서동 557-16) 출발 평일 오전 8:30 기준입니다.',
      note: '※ 배정 학교는 입주 후 주소지 통학구역과 교육지원청 기준으로 정해집니다. 등록 학원 수는 실제 개원·수강 현황과 다를 수 있습니다.',
      shareTitle: '서금사5구역 학군·학원가·생활상권 리포트',
      name: '서금사5구역-학군학원가생활상권-' + W.SG5Share.stamp() + '.png'
    };
    if (btn) btn.disabled = true;
    W.SG5Share.share(spec).then(function (res) {
      if (btn) btn.disabled = false;
      if (!msg) return;
      if (res === 'preview') {
        msg.textContent = '카드 이미지를 만들었어요. 미리보기에서 [카톡으로 공유]를 눌러 보내 주세요.';
        msg.classList.add('show');
        setTimeout(function () { msg.classList.remove('show'); }, 3600);
      } else if (res === 'shared') {
        msg.textContent = '카톡으로 이미지 카드를 보냈습니다.';
        msg.classList.add('show');
        setTimeout(function () { msg.classList.remove('show'); }, 3200);
      }
    }, function () {
      if (btn) btn.disabled = false;
      if (msg) { msg.textContent = '이미지를 만들지 못했어요. 잠시 뒤 다시 눌러 주세요.'; msg.classList.add('show'); }
    });
  }
  W.shareSchoolLifeCard = shareCard;

  /* ── 공개 API ────────────────────────────────────────────────────────── */
  W.sg5OpenSchoolLife = function (tab) {
    ensureMounted();
    if (tab) setTab(tab);
    try {
      if (typeof W.sg5JumpTo === 'function') W.sg5JumpTo('schoolLife', {});
      else {
        var el = D.getElementById('schoolLife');
        if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } catch (e) {}
  };
  W.sg5SchoolLife = { tab: setTab, data: { schools: SCHOOLS, aca: ACA, life: LIFE } };

  /* ── 부팅 ────────────────────────────────────────────────────────────── */
  var booted = false;
  function boot() {
    if (booted) return;
    if (!D.getElementById('pane-home')) return;
    booted = true;
    injectCss();
    ensureMounted();
    setTab(TAB);
    [80, 250, 600, 1200, 2400, 4000].forEach(function (ms) {
      setTimeout(function () { try { ensureMounted(); } catch (e) {} }, ms);
    });
    if (W.MutationObserver) {
      try {
        new W.MutationObserver(function () {
          clearTimeout(boot.__t);
          boot.__t = setTimeout(function () { try { ensureMounted(); } catch (e) {} }, 150);
        }).observe(D.getElementById('pane-home'), { childList: true });
      } catch (e2) {}
    }
    D.addEventListener('visibilitychange', function () { if (!D.hidden) { try { ensureMounted(); } catch (e) {} } });
  }
  function start() {
    try { injectCss(); } catch (e) {}
    if (D.getElementById('pane-home')) { boot(); return; }
    var tries = 0;
    (function wait() {
      if (D.getElementById('pane-home')) { boot(); return; }
      if (tries++ < 60) setTimeout(wait, 100);
    })();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
})();
