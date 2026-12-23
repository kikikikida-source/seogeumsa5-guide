/* ═══════════════════════════════════════════════════════════════════════════
   v430 · 부산 부동산 데이터 분석 — 지역분석 · 경제지표 (주식 섹터형 히트맵)

   ─ 어디: 시세 › 분양·빅데이터, `#sg5MarketDataAnalysis` (v428 자리 그대로)
   ─ 데이터: `data/busan-marketdata.json` (v429 값 그대로 + 트리맵 권역 그룹·단지 확대)
     ① 국토교통부 실거래가 공개시스템 자료제공 CSV — 아파트 매매·전월세,
        계약일 2025-12-18~2026-12-17, 부산 16개 구·군, 계약해제 제외.
        · 월별 84㎡(전용 80~86㎡) 매매 중위가, 거래 건수, 평당가(공급면적 환산 · 전용률 73%)
        · 전세가율 = 같은 달 전세 보증금 중위 ÷ 같은 달 매매 거래금액 중위 (전세만)
        · 단지 등락률 = 직전 6개월(2025.12.18~2026.05) 대비 최근 6개월(2026.06~11)
          평당가 중위값 변화 — v460: 평당가는 공급면적 환산 기준(전용률 73%: 공급평 = 전용㎡ ÷ 0.73 ÷ 3.3058)
          (시도별 자료제공 계약일자 최대 1년 제약)
     ② 한국은행 ECOS M2 평잔(161Y005)·명목 GDP(200Y101) + 전국 아파트 시가총액 추정
        (K-apt 등재 세대수·면적군 × 최근 12개월 실거래 ㎡당 중앙가)
     ③ 국토교통부 미분양주택현황(통계누리·KOSIS) 부산 2025.11~2026.10
     ④ 청약홈·한국부동산원 입주예정물량 부산·금정구 2025~2029
     ⑤ 한국주택금융공사 주택금융통계시스템 K-HAI 부산·전국 2025Q2~2026Q2
   ─ v438 (이번 판)
     · 히트맵 좌우 확장 — 이 섹션만 좌우 패딩이 두 번(#rvApp 16px + .section 16px)
       겹쳐 카드가 화면 안쪽 33px에 있었다. 섹션 패딩을 걷고, 트리맵은 카드 안쪽
       15px 여백까지 음수 마진으로 넘겨 카드 폭 전체(화면 − 17px×2)를 쓴다.
       390폭 기준 트리맵 292 → 354px, 360폭 264 → 324px.
     · 글자 잘림 0건 — 캔버스 측정 폰트를 화면과 같은 본문 폰트(Pretendard Variable)로
       맞추고, 웹폰트가 늦게 붙으면 폰트 준비 뒤 한 번 다시 그린다. 렌더 뒤에는 Range 로
       줄마다 실제 폭·높이를 재서 0.25px 씩 줄이는 fitTextPass 로 기기 폰트가 달라도
       이름·등락률이 좌우/아래로 잘리지 않는다. 블록 좌표는 실측 트리맵 폭(TW) 기준이라
       폭이 어긋나면 한 번 다시 그려 오른쪽 칸이 프레임 밖으로 나가지 않는다.
     · 하단 탭바 위 뽀연 스크림은 sg5-v406-uiux5.js 에서 제거(이 모듈 아님).
   ─ 이번 판(v430)에서 바뀐 것
     · ① 부산 부동산 히트맵 = 주식 섹터 히트맵형 treemap.
       어두운 프레임(#1B1E26) 안에 권역·법정동 그룹 헤더 바(#252932) + 직각 단색 블록,
       블록 사이 1.5px 구분선. 색은 등락률 7단계 단색 레드→슬레이트→블루, 글자는 흰색(AA 4.5:1↑).
       부산 전체 105개 단지(3개 권역, v456), 구·군 18개 단지(법정동 그룹)로 확대.
     · v450 — 부산 전체를 대표 100개 단지로 넓히고(권역 34·33·33), 히트맵 글자를
       굵기 800 → 이름 500 · 등락률 600 으로 낮췄다. 판이 커진 만큼 블록 높이도
       1,400px 대로 늘려 390/360폭에서 100개 모두 이름·등락률이 읽히게 했다.
       탭 → 흰 2px 내부 테두리 + 단지 상세 알약 카드, `전체 표 보기`.
     · v456 — 원도심 동구는 거래 건수가 적어 권역 상위 33개에 1곳 뿐이었다. 두 구간 각 10건 이상을
       갖춘 동구 대표 단지 5곳(범양레우스센트럴베이·오션브릿지·e편한세상부산항·
       부산항일동미라주더오션·두산위브범일뉴타운)을 더해 부산 전체 105개 단지(동구 6곳)로 넓혔다.
       트리맵·표·시세 요약·카톡 공유 PNG 모두 `busan.treemap` 목록을 그대로 읽어 함께 반영된다.
     · 상단: iOS 세그먼트 컨트롤(흰 알약 슬라이딩), 지역 바텀시트(그랩 핸들·블러·체크).
     · ②~⑥: 매끄러운 베지어 곡선 + 그라데이션 영역 + 마지막 점 더블 링 + 현재값 캡슐,
       차트를 짚거나 드래그하면 세로 헤어라인·활성 점·플로팅 툴팁이 실시간으로 따라옴.
     · ③ K-HAI는 Apple Health식 비교 바(부산 vs 전국) · ⑤⑥은 글래스 KPI 타일.
     · 카톡 공유 PNG(1080px)도 새 트리맵·iOS 감성으로 다시 그림.
   ─ v476 (④ 입주물량 & 미분양 · 사용자 선택 B안)
     · SUPPLY.unsold 에 준공 후(공사완료 후) 미분양 추가 — KOSIS DT_MLTM_5328, 준공 전 = 전체 − 준공 후.
     · ④ 카드: iOS 틸 민트(#32ADE6→#00C7BE) 준공 전 + 웜 앰버(#FFB340→#FF9500) 준공 후 스택 막대,
       입주량은 소프트 앰버/블루 그레이, 연한 점선 평균선 + 미니멀 캡슐, 하단 가로 비율 막대(61.5% : 38.5%).
     · 카톡 공유 PNG(drawCard)·공유 문구에도 같은 스택 막대 + 가로 비율 막대 반영. 라이트/다크 토큰.
   ─ 원칙: 확인되지 않은 값은 넣지 않는다. 구·군별 공개 범위가 다른 지표는 카드에 밝힌다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v430md) return;
  window.__sg5v430md = 1;

  var D = document, W = window;
  function $(id) { return D.getElementById(id); }
  function safe(tag, fn) { try { return fn(); } catch (e) { try { console.warn('[v430]', tag, e && e.message); } catch (e2) {} } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function nfmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function f1(n) { return (Math.round(n * 10) / 10).toFixed(1); }
  function sgn(n) { return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(1); }
  function eok(v) { return (Math.round(v * 100) / 100).toFixed(2).replace(/\.?0+$/, '') + '억'; }
  function yi(v) { return (Math.round(v * 10) / 10).toFixed(1); }
  function jo(v) {
    var t = (Math.round(v * 10) / 10).toFixed(1).split('.');
    return t[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (t[1] === '0' ? '' : '.' + t[1]);
  }
  function isDark() { return (D.documentElement.getAttribute('data-theme') || '') === 'dark'; }
  function mean(a) { var s = 0, i; for (i = 0; i < a.length; i++) s += a[i]; return a.length ? s / a.length : 0; }
  function std(a) { var m = mean(a), s = 0, i; for (i = 0; i < a.length; i++) s += (a[i] - m) * (a[i] - m); return Math.sqrt(s / (a.length || 1)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  var DATA = null;
  var CW = 316;                  /* 차트(SVG)를 그리는 실제 픽셀 폭 — 카드 안쪽 폭과 같아야 한다 */
  var TW = 316;                  /* 트리맵 폭 — v438 부터 카드 안쪽 15px 여백까지 쓰므로 더 넓다 */
  var SER = {};                  /* 스크러빙용 차트 레지스트리 */
  var ST = {
    tab: 'region',               /* region | econ */
    region: '부산 전체',
    period: 'all',               /* econ: 5y | all */
    period2: '1y',               /* ② 실거래가 추이: 1y | 3y | 5y | all */
    expanded: false,             /* 트리맵 상위 N개 더보기 */
    pick: null,                  /* 선택한 단지 이름 */
    sheetOpen: false
  };

  var REGIONS16 = ['강서구', '금정구', '기장군', '남구', '동구', '동래구', '부산진구', '북구', '사상구', '사하구', '서구', '수영구', '연제구', '영도구', '중구', '해운대구'];
  var QUICK = ['금정구', '부산진구', '해운대구'];

  /* 경제지표 시계열 — 공개 공식 통계에서 확인한 값만 (2026-12-17 확인) */
  var ECON = {
    years: [2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
    cap: [1763.9, 1940.9, 2123.0, 2333.6, 2642.9, 2987.8, 3600.8, 4606.9, 4766.6, 4478.1, 4749.4, 5098.2, 5513.7],
    m2: [1869.6, 2031.9, 2186.7, 2336.4, 2470.5, 2623.8, 2914.7, 3246.8, 3565.4, 3701.8, 3822.9, 3993.7, 4283.9],
    gdp: [1638.5, 1740.8, 1833.0, 1934.2, 2007.0, 2040.6, 2058.5, 2223.7, 2328.2, 2407.6, 2564.2, 2676.7, 2958.7],
    lastLabel: '2026.09',
    labels: ['2014', '2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026.09']
  };

  /* ④ 입주물량·미분양 — 공개 자료 확인치 (부산 전체)
     v476 — v: 전체 미분양(KOSIS DT_MLTM_2082), after: 준공 후(공사완료 후) 미분양(DT_MLTM_5328).
     준공 전 = v − after. 2026.10 기준, 2026-12-03 자료갱신. */
  var SUPPLY = {
    moveYears: [2025, 2026, 2027, 2028, 2029],
    moveBusan: [17827, 15134, 17835, 6781, 11752],
    moveGeumjeong: [0, 510, 994, 0, 743],
    unsold: [
      { m: '2025-11', v: 7727, after: 2655 }, { m: '2025-12', v: 7541, after: 2593 }, { m: '2026-01', v: 7584, after: 3249 },
      { m: '2026-02', v: 7236, after: 3136 }, { m: '2026-03', v: 7224, after: 3035 }, { m: '2026-04', v: 8654, after: 2923 },
      { m: '2026-05', v: 8292, after: 2945 }, { m: '2026-06', v: 8071, after: 3292 }, { m: '2026-07', v: 8379, after: 3253 },
      { m: '2026-08', v: 7594, after: 2969 }, { m: '2026-09', v: 6928, after: 2455 }, { m: '2026-10', v: 6625, after: 2552 }
    ]
  };
  /* K-HAI 주택구입부담지수 (한국주택금융공사, 2026.11.04 공개분까지) */
  var KHAI = {
    q: ['2025 2Q', '2025 4Q', '2026 1Q', '2026 2Q'],
    busan: [60.0, 60.2, 61.3, 60.7],
    nation: [60.4, 60.9, 61.5, 61.8]
  };

  /* ── 스타일 ─────────────────────────────────────────────────────────── */
  function style() {
    if ($('mdaStyle')) return;
    var css = [
      /* 토큰 — 라이트 */
      '#sg5MarketDataAnalysis{',
      '--mda-blue:#007AFF;--mda-blue2:#0A58CA;--mda-indigo:#5856D6;--mda-mint:#00C7BE;--mda-green:#34C759;',
      '--mda-orange:#FF9500;--mda-sunset:#FF6B35;--mda-red:#FF3B30;',
      '--mda-ink:#1D1D1F;--mda-ink2:#6E6E73;--mda-ink3:#6E6E73;',
      '--mda-card:#FFFFFF;--mda-soft:#F2F2F7;--mda-seg:#E9E9EE;--mda-segink:#56565B;--mda-line:rgba(60,60,67,.13);',
      '--mda-grid:rgba(60,60,67,.12);--mda-axis:#6E6E73;--mda-mean:#48484A;',
      '--mda-bandok:rgba(0,199,190,.14);--mda-bandwarn:rgba(255,59,48,.10);',
      '--mda-tipbg:rgba(28,28,30,.94);--mda-tipfg:#FFFFFF;--mda-rule:rgba(60,60,67,.42);',
      /* v500 — 반투명도 강화: 0.48 + blur 4px */
      '--mda-tipglass:rgba(17,24,39,.48);--mda-tipbd:rgba(255,255,255,.24);--mda-tipsh:0 8px 22px rgba(0,0,0,.20),inset 0 1px 0 rgba(255,255,255,.20);',
      '--mda-frame:#1C1C1E;--mda-cellink:#FFFFFF;--mda-warmink:#000000;',
      '--mda-glass1:rgba(255,255,255,.86);--mda-glass2:rgba(255,255,255,.52);--mda-glassbd:rgba(255,255,255,.9);',
      '--mda-shadow:0 2px 10px rgba(0,0,0,.05),0 10px 30px rgba(0,0,0,.045);',
      '--mda-shadow-sm:0 1px 3px rgba(0,0,0,.06);}',
      /* 토큰 — 다크 */
      ':root[data-theme="dark"] #sg5MarketDataAnalysis{',
      '--mda-blue:#0A84FF;--mda-blue2:#0A6FD6;--mda-indigo:#7D7AFF;--mda-mint:#63E6DA;--mda-green:#30D158;',
      '--mda-orange:#FF9F0A;--mda-sunset:#FF7A45;--mda-red:#FF453A;',
      '--mda-ink:#F5F5F7;--mda-ink2:#A1A1A6;--mda-ink3:#8E8E93;',
      '--mda-card:#1C1C1E;--mda-soft:#2C2C2E;--mda-seg:#2C2C2E;--mda-segink:#A1A1A6;--mda-line:rgba(255,255,255,.10);',
      '--mda-grid:rgba(255,255,255,.09);--mda-axis:#A1A1A6;--mda-mean:#C7C7CC;',
      '--mda-bandok:rgba(99,230,218,.12);--mda-bandwarn:rgba(255,69,58,.13);',
      '--mda-tipbg:rgba(58,58,60,.96);--mda-tipfg:#FFFFFF;--mda-rule:rgba(255,255,255,.38);',
      '--mda-tipglass:rgba(17,24,39,.46);--mda-tipbd:rgba(255,255,255,.22);--mda-tipsh:0 10px 26px rgba(0,0,0,.40),inset 0 1px 0 rgba(255,255,255,.16);',
      '--mda-frame:#000;--mda-cellink:#FFFFFF;--mda-warmink:#000000;',
      '--mda-glass1:rgba(255,255,255,.10);--mda-glass2:rgba(255,255,255,.04);--mda-glassbd:rgba(255,255,255,.14);',
      '--mda-shadow:0 2px 10px rgba(0,0,0,.5);',
      '--mda-shadow-sm:0 1px 3px rgba(0,0,0,.5);}',
      /* 공통 */
      /* ── v438 · 히트맵 좌우 확장 ─────────────────────────────────────
         이 섹션만 좌우 패딩이 두 번(#rvApp 16px + .section 16px) 겹쳐
         카드가 화면 안쪽 33px에 서 있었다. 섹션 패딩을 걷어 다른 탭 카드와
         같은 16px 기준선에 맞추고, 트리맵은 카드 안쪽 15px 여백까지 음수
         마진으로 넘겨 카드 폭 전체(화면 − 17px×2)를 쓴다. */
      '#sg5MarketDataAnalysis.section{padding-left:0!important;padding-right:0!important;}',
      '#sg5MarketDataAnalysis .mda-wrap{margin-top:10px;}',
      '#sg5MarketDataAnalysis [hidden]{display:none!important;}',
      '#sg5MarketDataAnalysis .mda-top{background:var(--mda-card);border:1px solid var(--mda-line);border-radius:24px;padding:12px;box-shadow:var(--mda-shadow-sm);}',
      /* iOS 세그먼트 */
      '#sg5MarketDataAnalysis .mda-seg{position:relative;display:grid;grid-template-columns:1fr 1fr;background:var(--mda-seg);border-radius:12px;padding:2px;isolation:isolate;}',
      '#sg5MarketDataAnalysis .mda-seg .ind{position:absolute;top:2px;left:2px;bottom:2px;width:calc((100% - 4px)/2);border-radius:10px;background:var(--mda-card);box-shadow:0 2px 8px rgba(0,0,0,.12),0 0 0 .5px rgba(0,0,0,.04);transition:transform .32s cubic-bezier(.32,.72,0,1);z-index:0;}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .mda-seg .ind{background:#636366;box-shadow:0 2px 8px rgba(0,0,0,.45);}',
      '#sg5MarketDataAnalysis .mda-seg[data-i="1"] .ind{transform:translateX(100%);}',
      '#sg5MarketDataAnalysis .mda-seg button{position:relative;z-index:1;appearance:none;-webkit-appearance:none;border:0;background:transparent;color:var(--mda-segink,#56565B);font-weight:600;font-size:14px;letter-spacing:-.01em;line-height:1.2;padding:10px 6px;border-radius:10px;min-height:44px;cursor:pointer;transition:color .2s ease;}',
      '#sg5MarketDataAnalysis .mda-seg button.on{color:var(--mda-ink);font-weight:800;}',
      '#sg5MarketDataAnalysis .mda-seg button:focus-visible{outline:2px solid var(--mda-blue);outline-offset:2px;}',
      /* 지역 줄 */
      '#sg5MarketDataAnalysis .mda-regrow{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center;}',
      '#sg5MarketDataAnalysis .mda-regbtn{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border-radius:14px;border:1.5px solid var(--mda-blue);background:rgba(0,122,255,.09);color:var(--mda-blue2);font-weight:800;font-size:15px;letter-spacing:-.02em;line-height:1;cursor:pointer;transition:transform .16s ease,background .2s;}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .mda-regbtn{background:rgba(10,132,255,.18);color:#7DC0FF;}',
      '#sg5MarketDataAnalysis .mda-regbtn:active{transform:scale(.97);}',
      '#sg5MarketDataAnalysis .mda-regbtn i{font-style:normal;font-size:11px;opacity:.85;transition:transform .2s;}',
      '#sg5MarketDataAnalysis .mda-quick{display:flex;gap:6px;flex-wrap:wrap;}',
      '#sg5MarketDataAnalysis .mda-quick button{min-height:40px;padding:0 12px;border-radius:11px;border:1px solid var(--mda-line);background:var(--mda-card);color:var(--mda-ink2);font-weight:700;font-size:13px;line-height:1;cursor:pointer;transition:background .18s,color .18s;}',
      '#sg5MarketDataAnalysis .mda-quick button.on{background:var(--mda-blue);border-color:var(--mda-blue);color:#fff;}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .mda-quick button.on{background:var(--mda-blue);color:#04121F;}',
      /* v471 — 빠른 이동 4칩: 390+ 한 줄에 4칩 다 보이게(페이드·가로스크롤 제거), ≤380은 2×2 그리드 44px */
      '#sg5MarketDataAnalysis .mda-anchors{display:flex;gap:4px;overflow:visible;-webkit-overflow-scrolling:touch;margin-top:10px;padding-bottom:2px;scrollbar-width:none;-webkit-mask-image:none !important;mask-image:none !important;}',
      '#sg5MarketDataAnalysis .mda-anchors::-webkit-scrollbar{display:none;}',
      '#sg5MarketDataAnalysis .mda-anchors button{flex:1 1 auto;min-width:0;min-height:44px;padding:0 6px;border-radius:999px;border:0;background:var(--mda-soft);color:var(--mda-ink2);font-weight:700;font-size:11.5px;letter-spacing:-.02em;line-height:1;cursor:pointer;white-space:nowrap;transition:background .18s,color .18s;}',
      '@media (max-width:380px){#sg5MarketDataAnalysis .mda-anchors{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;}#sg5MarketDataAnalysis .mda-anchors button{width:100%;min-height:44px;padding:0 8px;font-size:12.5px;}}',
      '#sg5MarketDataAnalysis .mda-anchors button:active{background:rgba(0,122,255,.14);color:var(--mda-blue);}',
      /* 카드 */
      /* v431 — 앵커 칩·칩 이동도 카드 번호·제목을 온전히 보이게(고정 헤더 66 + 서브탭 47~56 + 여유) */
      '#sg5MarketDataAnalysis .mda-card{position:relative;background:var(--mda-card);border:1px solid var(--mda-line);border-radius:24px;padding:16px 15px 15px;margin-top:12px;box-shadow:var(--mda-shadow);overflow:hidden;scroll-margin-top:132px;}',
      '#sg5MarketDataAnalysis .mda-h{display:flex;align-items:flex-start;gap:10px;}',
      '#sg5MarketDataAnalysis .mda-num{flex:0 0 auto;width:27px;height:27px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;color:#fff;letter-spacing:0;background:linear-gradient(150deg,#0A6BE0,#4A48C4);box-shadow:0 3px 8px rgba(0,80,190,.30);margin-top:1px;}',
      '#sg5MarketDataAnalysis .mda-num.mint{color:#00332F;background:linear-gradient(150deg,#00C7BE,#00A896);box-shadow:0 3px 8px rgba(0,168,150,.30);}',
      '#sg5MarketDataAnalysis .mda-num.orange{color:#3A1A00;background:linear-gradient(150deg,#FFB340,#FF9500);box-shadow:0 3px 8px rgba(255,149,0,.30);}',
      '#sg5MarketDataAnalysis .mda-num.indigo{background:linear-gradient(150deg,#4A48C4,#3F3DB5);box-shadow:0 3px 8px rgba(88,86,214,.30);}',
      '#sg5MarketDataAnalysis .mda-h-t{flex:1 1 auto;min-width:0;}',
      '#sg5MarketDataAnalysis .mda-h h3{margin:0;font-size:17px;line-height:1.28;font-weight:800;color:var(--mda-ink);letter-spacing:-.03em;}',
      '#sg5MarketDataAnalysis .mda-h p{margin:3px 0 0;font-size:12px;line-height:1.45;color:var(--mda-ink2);letter-spacing:-.01em;}',
      '#sg5MarketDataAnalysis .mda-pill{flex:0 0 auto;display:inline-flex;align-items:center;gap:4px;border-radius:999px;padding:6px 11px;font-weight:800;font-size:12px;line-height:1.2;white-space:nowrap;font-variant-numeric:tabular-nums;}',
      '#sg5MarketDataAnalysis .mda-pill.ok{background:rgba(0,199,190,.14);color:#00796B;}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .mda-pill.ok{color:#63E6DA;}',
      '#sg5MarketDataAnalysis .mda-pill.warn{background:rgba(255,59,48,.12);color:#B02A00;}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .mda-pill.warn{color:#FF8A75;}',
      '#sg5MarketDataAnalysis .mda-pill.blue{background:rgba(0,122,255,.11);color:#0051B3;}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .mda-pill.blue{color:#7DC0FF;}',
      '#sg5MarketDataAnalysis .mda-pill.gray{background:var(--mda-soft);color:var(--mda-ink2);}',
      /* KPI */
      '#sg5MarketDataAnalysis .mda-kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:11px;}',
      '#sg5MarketDataAnalysis .mda-kpis.k4{grid-template-columns:repeat(2,1fr);}',
      '#sg5MarketDataAnalysis .mda-kpi{background:var(--mda-soft);border-radius:16px;padding:10px 8px 9px;text-align:center;font-variant-numeric:tabular-nums;}',
      '#sg5MarketDataAnalysis .mda-kpi small{display:block;font-size:10.5px;color:var(--mda-ink2);font-weight:700;line-height:1.25;letter-spacing:-.01em;}',
      '#sg5MarketDataAnalysis .mda-kpi b{display:block;margin-top:4px;font-size:18px;color:var(--mda-ink);font-weight:800;letter-spacing:-.04em;white-space:nowrap;}',
      '#sg5MarketDataAnalysis .mda-u{font-size:12.5px;font-weight:700;margin-left:1px;letter-spacing:0;}',
      '#sg5MarketDataAnalysis .mda-kpi em{display:block;margin-top:2px;font-style:normal;font-size:10.5px;color:var(--mda-ink3);}',
      /* 글래스 KPI (⑤⑥) */
      '#sg5MarketDataAnalysis .mda-amb{position:absolute;left:0;right:0;top:0;height:150px;pointer-events:none;background:radial-gradient(90% 120% at 8% 0%,rgba(0,122,255,.20),transparent 62%),radial-gradient(90% 120% at 92% 4%,rgba(88,86,214,.20),transparent 62%);}',
      '#sg5MarketDataAnalysis .mda-glassrow{position:relative;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px;}',
      '#sg5MarketDataAnalysis .mda-glass{border-radius:18px;padding:11px 10px 10px;background:linear-gradient(160deg,var(--mda-glass1),var(--mda-glass2));border:1px solid var(--mda-glassbd);box-shadow:0 6px 18px rgba(0,0,0,.06),inset 0 1px 0 rgba(255,255,255,.7);-webkit-backdrop-filter:blur(18px) saturate(1.7);backdrop-filter:blur(18px) saturate(1.7);text-align:center;font-variant-numeric:tabular-nums;}',
      '#sg5MarketDataAnalysis .mda-glass small{display:block;font-size:10.5px;font-weight:700;color:var(--mda-ink2);line-height:1.25;}',
      '#sg5MarketDataAnalysis .mda-glass b{display:block;margin-top:4px;font-size:17px;font-weight:800;color:var(--mda-ink);letter-spacing:-.045em;}',
      '#sg5MarketDataAnalysis .mda-glass em{display:block;margin-top:2px;font-style:normal;font-size:10px;color:var(--mda-ink3);}',
      /* 차트 공통 */
      '#sg5MarketDataAnalysis .mda-chart{position:relative;margin-top:8px;touch-action:pan-y;outline:none;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;}',
      '#sg5MarketDataAnalysis .mda-chart svg{display:block;width:100%;overflow:visible;}',
      '#sg5MarketDataAnalysis .mda-chart:focus-visible{outline:2px solid var(--mda-blue);outline-offset:3px;border-radius:8px;}',
      '#sg5MarketDataAnalysis .mda-rule{position:absolute;top:0;bottom:0;width:1px;background:var(--mda-rule);opacity:0;transition:opacity .12s;pointer-events:none;}',
      '#sg5MarketDataAnalysis .mda-dot{position:absolute;width:11px;height:11px;border-radius:50%;background:var(--mda-card);border:2.5px solid var(--mda-accent,var(--mda-blue));box-shadow:0 0 0 4px color-mix(in srgb,var(--mda-accent,var(--mda-blue)) 18%,transparent);transform:translate(-50%,-50%);opacity:0;transition:opacity .12s;pointer-events:none;}',
      '#sg5MarketDataAnalysis .mda-tip{position:absolute;transform:translate(-50%,-100%);background:var(--mda-tipglass);color:var(--mda-tipfg);border:1px solid var(--mda-tipbd);border-radius:12px;padding:6px 10px 7px;box-shadow:var(--mda-tipsh);text-shadow:0 1px 2px rgba(0,0,0,.45),0 0 8px rgba(0,0,0,.20);opacity:0;transition:opacity .12s,left .05s linear,top .05s linear;pointer-events:none;white-space:nowrap;z-index:3;-webkit-backdrop-filter:blur(4px) saturate(130%);backdrop-filter:blur(4px) saturate(130%);}',
      '@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){#sg5MarketDataAnalysis .mda-tip{background:var(--mda-tipbg);}}',
      '#sg5MarketDataAnalysis .mda-tip.below{transform:translate(-50%,0);}',
      '#sg5MarketDataAnalysis .mda-tip b{display:block;font-size:13px;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums;}',
      '#sg5MarketDataAnalysis .mda-tip i{display:block;margin-top:1px;font-style:normal;font-size:10.5px;opacity:.92;letter-spacing:-.01em;}',
      /* Apple Health식 K-HAI 비교 바 */
      '#sg5MarketDataAnalysis .mda-hh{margin-top:11px;background:var(--mda-soft);border:1px solid var(--mda-line);border-radius:18px;padding:12px 13px 11px;}',
      '#sg5MarketDataAnalysis .mda-hh-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:4px;}',
      '#sg5MarketDataAnalysis .mda-hh-h b{font-size:13px;font-weight:800;color:var(--mda-ink);letter-spacing:-.02em;}',
      '#sg5MarketDataAnalysis .mda-hh-h span{font-size:10.5px;font-weight:700;color:var(--mda-ink3);}',
      '#sg5MarketDataAnalysis .mda-hh-row{margin-top:11px;}',
      '#sg5MarketDataAnalysis .mda-hh-top{display:flex;align-items:center;gap:8px;margin-bottom:6px;}',
      '#sg5MarketDataAnalysis .mda-hh-n{font-size:11.5px;font-weight:800;color:var(--mda-ink2);width:26px;letter-spacing:-.01em;}',
      '#sg5MarketDataAnalysis .mda-hh-spark{flex:0 0 auto;opacity:.9;}',
      '#sg5MarketDataAnalysis .mda-hh-v{margin-left:auto;font-size:15px;font-weight:800;color:var(--mda-ink);font-variant-numeric:tabular-nums;letter-spacing:-.03em;}',
      '#sg5MarketDataAnalysis .mda-hh-track{height:12px;border-radius:6px;background:var(--mda-card);border:1px solid var(--mda-line);overflow:hidden;}',
      '#sg5MarketDataAnalysis .mda-hh-fill{display:block;height:100%;border-radius:6px;transition:width .5s cubic-bezier(.32,.72,0,1);}',
      '#sg5MarketDataAnalysis .mda-hh-foot{display:flex;justify-content:space-between;gap:8px;margin-top:10px;font-size:10.5px;color:var(--mda-ink3);font-weight:700;letter-spacing:-.01em;}',
      '#sg5MarketDataAnalysis .mda-hh-diff{color:var(--mda-ink2);}',
      '#sg5MarketDataAnalysis .mda-sub{font-size:12.5px;font-weight:800;color:var(--mda-ink);margin:14px 0 0;display:flex;align-items:center;gap:7px;letter-spacing:-.02em;}',
      '#sg5MarketDataAnalysis .mda-sub i{width:8px;height:8px;border-radius:50%;display:inline-block;}',
      '#sg5MarketDataAnalysis .mda-legend{display:flex;flex-wrap:wrap;gap:7px 12px;margin-top:9px;font-size:11.5px;color:var(--mda-ink2);}',
      '#sg5MarketDataAnalysis .mda-legend i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:5px;vertical-align:-1px;}',
      '#sg5MarketDataAnalysis .mda-note{margin:10px 0 0;font-size:11.5px;line-height:1.58;color:var(--mda-ink2);letter-spacing:-.01em;}',
      '#sg5MarketDataAnalysis .mda-note b{color:var(--mda-ink);}',
      '#sg5MarketDataAnalysis .mda-src{margin:9px 0 0;padding-top:9px;border-top:1px dashed var(--mda-line);font-size:11px;line-height:1.55;color:var(--mda-ink3);}',
      '#sg5MarketDataAnalysis .mda-tabs{display:flex;gap:6px;margin:11px 0 2px;}',
      '#sg5MarketDataAnalysis .mda-tabs button{flex:1;min-height:44px;border-radius:11px;border:1px solid var(--mda-line);background:var(--mda-card);color:var(--mda-ink2);font-weight:700;font-size:12.5px;line-height:1;cursor:pointer;transition:background .18s,color .18s,border-color .18s;}',
      '#sg5MarketDataAnalysis .mda-tabs button.on{background:var(--mda-ink);color:var(--mda-card);border-color:var(--mda-ink);}',
      '#sg5MarketDataAnalysis .mda-tabs button[disabled]{opacity:.42;cursor:default;}',
      /* ── 히트맵 (주식 섹터형 · 단색 7단계) ───────────────── */
      '#sg5MarketDataAnalysis .mda-tree{position:relative;width:calc(100% + 30px);margin:11px -15px 0;border-radius:10px;overflow:hidden;background:#1B1E26;box-shadow:0 1px 2px rgba(0,0,0,.22);-webkit-text-size-adjust:100%;text-size-adjust:100%;}',
      '#sg5MarketDataAnalysis .mda-grp{position:absolute;box-sizing:border-box;display:flex;align-items:center;height:22px;padding:0 7px;background:#252932;color:#A1A6B3;font-size:11px;font-weight:700;letter-spacing:.01em;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '#sg5MarketDataAnalysis .mda-cell{position:absolute;box-sizing:border-box;border:0;border-radius:0;padding:2px 3px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;text-align:center;overflow:hidden;cursor:pointer;appearance:none;-webkit-appearance:none;font-family:inherit;color:#FFFFFF;background:#383C47;transform:translateZ(0);transition:filter .15s ease;}',
      '#sg5MarketDataAnalysis .mda-cell b{display:block;font-weight:500;letter-spacing:-.02em;line-height:1.14;overflow-wrap:anywhere;word-break:break-word;max-width:100%;}',
      '#sg5MarketDataAnalysis .mda-cell span{display:block;font-weight:600;line-height:1.04;letter-spacing:-.03em;font-variant-numeric:tabular-nums;max-width:100%;}',
      '#sg5MarketDataAnalysis .mda-cell.nw{padding:1px 2px;}',
      '#sg5MarketDataAnalysis .mda-cell:hover{filter:brightness(1.07);}',
      '#sg5MarketDataAnalysis .mda-cell:active{filter:brightness(.94);}',
      '#sg5MarketDataAnalysis .mda-cell.on{box-shadow:inset 0 0 0 2px #fff;z-index:3;}',
      '#sg5MarketDataAnalysis .mda-cell:focus-visible{outline:2px solid #fff;outline-offset:-4px;}',
      '#sg5MarketDataAnalysis .mda-cell.u3{background:#E60023;}',
      '#sg5MarketDataAnalysis .mda-cell.u2{background:#B81D33;}',
      '#sg5MarketDataAnalysis .mda-cell.u1{background:#78333E;}',
      '#sg5MarketDataAnalysis .mda-cell.f{background:#383C47;}',
      '#sg5MarketDataAnalysis .mda-cell.d1{background:#2B467C;}',
      '#sg5MarketDataAnalysis .mda-cell.d2{background:#225CD6;}',
      '#sg5MarketDataAnalysis .mda-cell.d3{background:#0F66E8;}',
      /* 단지 상세 알약 카드 */
      '#sg5MarketDataAnalysis .mda-detail{margin-top:10px;border-radius:18px;padding:12px 13px;background:var(--mda-soft);border:1px solid var(--mda-line);transition:opacity .22s ease,transform .26s cubic-bezier(.32,.72,0,1);}',
      '#sg5MarketDataAnalysis .mda-detail.pop{animation:mdaPop .34s cubic-bezier(.32,.72,0,1);}',
      '@keyframes mdaPop{0%{opacity:.35;transform:translateY(5px) scale(.985);}100%{opacity:1;transform:none;}}',
      '#sg5MarketDataAnalysis .mda-dt-h{display:flex;align-items:center;gap:7px;flex-wrap:wrap;}',
      '#sg5MarketDataAnalysis .mda-dt-h b{font-size:14.5px;font-weight:800;color:var(--mda-ink);letter-spacing:-.03em;line-height:1.25;}',
      '#sg5MarketDataAnalysis .mda-dt-dong{font-size:11.5px;font-weight:700;color:var(--mda-ink2);background:var(--mda-card);border:1px solid var(--mda-line);border-radius:999px;padding:3px 8px;line-height:1;}',
      '#sg5MarketDataAnalysis .mda-dt-chg{margin-left:auto;font-size:14px;font-weight:800;letter-spacing:-.03em;font-variant-numeric:tabular-nums;padding:3px 9px;border-radius:999px;line-height:1.2;}',
      '#sg5MarketDataAnalysis .mda-dt-chg.up{background:rgba(255,59,48,.12);color:#B02A00;}',
      '#sg5MarketDataAnalysis .mda-dt-chg.down{background:rgba(0,122,255,.12);color:#0051B3;}',
      '#sg5MarketDataAnalysis .mda-dt-chg.flat{background:rgba(142,142,147,.16);color:var(--mda-ink2);}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .mda-dt-chg.up{color:#FF8A75;}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .mda-dt-chg.down{color:#7DC0FF;}',
      '#sg5MarketDataAnalysis .mda-dt-g{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:10px;}',
      '#sg5MarketDataAnalysis .mda-dt-c{background:var(--mda-card);border:1px solid var(--mda-line);border-radius:12px;padding:8px 9px;font-variant-numeric:tabular-nums;}',
      '#sg5MarketDataAnalysis .mda-dt-c small{display:block;font-size:10px;font-weight:700;color:var(--mda-ink2);line-height:1.2;}',
      '#sg5MarketDataAnalysis .mda-dt-c b{display:block;margin-top:3px;font-size:14.5px;font-weight:800;color:var(--mda-ink);letter-spacing:-.04em;}',
      '#sg5MarketDataAnalysis .mda-dt-c em{font-style:normal;font-size:10.5px;color:var(--mda-ink3);font-weight:700;margin-left:2px;}',
      '#sg5MarketDataAnalysis .mda-more{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:44px;margin-top:10px;border-radius:13px;border:1px solid var(--mda-line);background:var(--mda-card);color:var(--mda-ink);font-weight:800;font-size:13px;line-height:1;cursor:pointer;letter-spacing:-.01em;}',
      '#sg5MarketDataAnalysis .mda-more span{color:var(--mda-ink2);font-weight:700;font-size:12px;}',
      /* v431 — 360폭에서도 등락·거래 열이 잘리지 않게: 법정동은 단지명 아래로, 숫자 칸은 폭 고정 + 머리글에 단위 */
      '#sg5MarketDataAnalysis .mda-tblwrap{margin-top:10px;overflow-x:auto;-webkit-overflow-scrolling:touch;}',
      '#sg5MarketDataAnalysis .mda-tbl{width:100%;table-layout:fixed;border-collapse:collapse;font-variant-numeric:tabular-nums;}',
      '#sg5MarketDataAnalysis .mda-tbl col{width:auto;}',
      '#sg5MarketDataAnalysis .mda-tbl th{font-size:10px;font-weight:700;color:var(--mda-ink2);text-align:right;padding:6px 2px;border-bottom:1px solid var(--mda-line);line-height:1.2;}',
      '#sg5MarketDataAnalysis .mda-tbl th:first-child{text-align:left;}',
      '#sg5MarketDataAnalysis .mda-tbl th i{display:block;font-style:normal;font-size:9px;font-weight:600;color:var(--mda-ink3);margin-top:1px;letter-spacing:0;}',
      '#sg5MarketDataAnalysis .mda-tbl th.c-num{width:45px;}',
      '#sg5MarketDataAnalysis .mda-tbl th.c-chg{width:45px;}',
      '#sg5MarketDataAnalysis .mda-tbl th.c-n{width:36px;}',
      '#sg5MarketDataAnalysis .mda-tbl td{font-size:11px;font-weight:700;color:var(--mda-ink);text-align:right;padding:7px 2px;border-bottom:1px solid var(--mda-line);}',
      '#sg5MarketDataAnalysis .mda-tbl td:first-child{text-align:left;white-space:normal;line-height:1.24;font-weight:800;}',
      '#sg5MarketDataAnalysis .mda-tbl td:first-child span{display:block;margin-top:2px;font-size:10px;font-weight:700;color:var(--mda-ink2);white-space:normal;}',
      '#sg5MarketDataAnalysis .mda-tbl tr.on td{background:rgba(0,122,255,.07);}',
      '#sg5MarketDataAnalysis .mda-tbl .up{color:#C93400;}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .mda-tbl .up{color:#FF8A75;}',
      '#sg5MarketDataAnalysis .mda-tbl .down{color:#0051B3;}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .mda-tbl .down{color:#7DC0FF;}',
      /* ── v431 시세 요약 + 바로가기 (분양·빅데이터 패널 맨 위) ─────────────── */
      '.mktq{--q-card:#FFFFFF;--q-soft:#F2F2F7;--q-ink:#1D1D1F;--q-ink2:#6E6E73;--q-line:rgba(60,60,67,.13);}',
      'html:root[data-theme="dark"] .mktq{--q-card:#1C1C1E;--q-soft:#2C2C2E;--q-ink:#F5F5F7;--q-ink2:#A1A1A6;--q-line:rgba(255,255,255,.10);}',
      '.mktq{background:var(--q-card);border:1px solid var(--q-line);border-radius:22px;padding:13px 13px 11px;margin:0 0 4px;box-shadow:0 2px 10px rgba(0,0,0,.05),0 10px 30px rgba(0,0,0,.045);}',
      '.mktq-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;}',
      '.mktq-h b{font-size:15px;font-weight:800;letter-spacing:-.03em;color:var(--q-ink);}',
      '.mktq-h span{font-size:11.5px;font-weight:700;color:var(--q-ink2);letter-spacing:-.01em;}',
      '.mktq-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px;}',
      '.mktq-grid button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:64px;padding:7px 3px;border-radius:14px;border:1px solid var(--q-line);background:var(--q-soft);color:var(--q-ink);font-family:inherit;cursor:pointer;transition:transform .16s ease,background .18s;}',
      '.mktq-grid button:active{transform:scale(.97);background:rgba(0,122,255,.10);}',
      '.mktq-grid small{font-size:10px;font-weight:700;color:var(--q-ink2);line-height:1.2;letter-spacing:-.02em;white-space:nowrap;}',
      '.mktq-grid b{font-size:14.5px;font-weight:800;letter-spacing:-.045em;line-height:1.1;font-variant-numeric:tabular-nums;white-space:nowrap;}',
      '.mktq-grid em{font-style:normal;font-size:9.5px;font-weight:700;color:var(--q-ink2);line-height:1.15;}',
      '.mktq-cap{margin:4px 0 0;font-size:11px;font-weight:600;color:var(--q-ink2);letter-spacing:-.01em;}',
      '@media(max-width:360px){.mktq-grid b{font-size:13.5px;} .mktq-grid small{font-size:9.5px;}}',
      /* ── 바텀시트 ─────────────────────────────────────── */
      '#mdaSheet{position:fixed;inset:0;z-index:2140;display:none;}',
      '#mdaSheet.open{display:block;}',
      '#mdaSheet .mda-sh-bd{position:absolute;inset:0;background:rgba(0,0,0,.32);-webkit-backdrop-filter:blur(10px) saturate(1.2);backdrop-filter:blur(10px) saturate(1.2);animation:mdaFade .24s ease;}',
      '@keyframes mdaFade{from{opacity:0}to{opacity:1}}',
      '#mdaSheet .mda-sh{position:absolute;left:0;right:0;bottom:0;background:var(--mda-card,#fff);border-radius:26px 26px 0 0;padding:8px 14px calc(84px + env(safe-area-inset-bottom,0px));max-height:88vh;overflow:auto;box-shadow:0 -10px 40px rgba(0,0,0,.28);animation:mdaUp .34s cubic-bezier(.32,.72,0,1);}',
      '@keyframes mdaUp{from{transform:translateY(22px);opacity:.6}to{transform:none;opacity:1}}',
      '#mdaSheet .mda-grab{width:36px;height:5px;border-radius:3px;background:var(--mda-grab,#C7C7CC);margin:2px auto 12px;}',
      '#mdaSheet .mda-sh-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;}',
      '#mdaSheet .mda-sh-h b{font-size:17px;color:var(--mda-ink,#1D1D1F);letter-spacing:-.02em;font-weight:800;}',
      '#mdaSheet .mda-sh-x{width:44px;height:44px;border:0;background:transparent;border-radius:50%;font-size:18px;color:#6E6E73;cursor:pointer;}',
      '#mdaSheet .mda-sh-all{width:100%;min-height:48px;border-radius:14px;border:1.5px solid #007AFF;background:rgba(0,122,255,.08);color:#0051B3;font-weight:800;font-size:15px;line-height:1;cursor:pointer;margin-bottom:10px;}',
      '#mdaSheet .mda-sh-all.on{background:#0066CC;color:#fff;}',
      '#mdaSheet .mda-sh-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;}',
      '#mdaSheet .mda-sh-grid button{position:relative;min-height:46px;border-radius:13px;border:1px solid rgba(60,60,67,.16);background:#fff;color:#1D1D1F;font-weight:700;font-size:14.5px;line-height:1;cursor:pointer;transition:transform .14s,border-color .16s;}',
      '#mdaSheet .mda-sh-grid button:active{transform:scale(.97);}',
      '#mdaSheet .mda-sh-grid button.on{background:rgba(0,122,255,.10);border-color:#007AFF;color:#0066CC;font-weight:800;}',
      '#mdaSheet .mda-sh-grid button.on::after{content:"✓";position:absolute;top:4px;right:6px;font-size:10px;font-weight:800;color:#007AFF;}',
      '#mdaSheet .mda-empty{color:#6E6E73;font-size:12px;margin:12px 2px 0;line-height:1.55;}',
      ':root[data-theme="dark"] #mdaSheet .mda-sh{background:#1C1C1E;}',
      ':root[data-theme="dark"] #mdaSheet .mda-grab{background:#48484A;}',
      ':root[data-theme="dark"] #mdaSheet .mda-sh-h b{color:#F5F5F7;}',
      ':root[data-theme="dark"] #mdaSheet .mda-sh-x{color:#A1A1A6;}',
      ':root[data-theme="dark"] #mdaSheet .mda-sh-grid button{background:#2C2C2E;border-color:rgba(255,255,255,.12);color:#F5F5F7;}',
      ':root[data-theme="dark"] #mdaSheet .mda-sh-grid button.on{background:rgba(10,132,255,.22);border-color:#0A84FF;color:#7DC0FF;}',
      ':root[data-theme="dark"] #mdaSheet .mda-sh-all{background:rgba(10,132,255,.18);border-color:#0A84FF;color:#7DC0FF;}',
      ':root[data-theme="dark"] #mdaSheet .mda-sh-all.on{background:#0A84FF;color:#04121F;}',
      ':root[data-theme="dark"] #mdaSheet .mda-empty{color:#A1A1A6;}',
      /* ── 공유 ───────────────────────────────────────── */
      '#sg5MarketDataAnalysis .mda-share{display:grid;gap:8px;margin-top:14px;}',
      '#sg5MarketDataAnalysis .mda-share .kk-btn{display:flex;align-items:center;justify-content:center;gap:7px;min-height:50px;border-radius:14px;border:0;background:#FEE500;color:#191919;font-weight:800;font-size:15px;line-height:1;cursor:pointer;}',
      '#sg5MarketDataAnalysis .mda-share .kk-btn svg{width:20px;height:20px;}',
      '#sg5MarketDataAnalysis .mda-share .ghost{display:flex;align-items:center;justify-content:center;min-height:46px;border-radius:14px;border:1.5px solid var(--mda-line);background:var(--mda-card);color:var(--mda-ink);font-weight:700;font-size:14px;line-height:1;cursor:pointer;}',
      '#sg5MarketDataAnalysis .mda-msg{min-height:16px;margin-top:6px;font-size:12px;color:#00796B;text-align:center;}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .mda-msg{color:#63E6DA;}',
      /* ── v476 · ④ 입주물량 & 미분양 — iOS 틸 민트 & 웜 앰버 (B안) + 가로 비율 막대 ── */
      '#sg5MarketDataAnalysis{--u4-b1:#32ADE6;--u4-b2:#00C7BE;--u4-a1:#FFB340;--u4-a2:#FF9500;--u4-btext:#0B7A73;--u4-atext:#A85A00;--u4-hl:rgba(0,199,190,.08);',
      '--u4-m1:#FFD08C;--u4-m2:#FFB84D;--u4-mb1:#E7ECF3;--u4-mb2:#D9E0EB;--u4-mean:#D1D1D6;--u4-pill-bg:#F2F2F7;--u4-pill-fg:#6E6E73;--u4-seam:#FFFFFF;',
      '--u4-sum1:#FAFBFD;--u4-sum2:#F2F4F9;--u4-sumbd:rgba(60,60,67,.06);--u4-bar-bg:#FFFFFF;--u4-div:rgba(60,60,67,.09);',
      '--u4-cnum-bg:#E3F8F4;--u4-cnum-fg:#0B7A73;--u4-pill-bg2:rgba(0,199,190,.12);--u4-pill-fg2:#0B7A73;}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis{--u4-b1:#5AC8FA;--u4-b2:#2AD4C8;--u4-a1:#FFB340;--u4-a2:#FF9F0A;--u4-btext:#63E6DA;--u4-atext:#FFB340;--u4-hl:rgba(99,230,218,.10);',
      '--u4-m1:#FFD08C;--u4-m2:#FFB84D;--u4-mb1:#8795A8;--u4-mb2:#66758A;--u4-mean:rgba(255,255,255,.26);--u4-pill-bg:#2C2C2E;--u4-pill-fg:#A1A1A6;--u4-seam:#1C1C1E;',
      '--u4-sum1:#2A2A2D;--u4-sum2:#232326;--u4-sumbd:rgba(255,255,255,.08);--u4-bar-bg:#2C2C2E;--u4-div:rgba(255,255,255,.08);',
      '--u4-cnum-bg:rgba(99,230,218,.16);--u4-cnum-fg:#63E6DA;--u4-pill-bg2:rgba(99,230,218,.14);--u4-pill-fg2:#63E6DA;}',
      '#sg5MarketDataAnalysis .mda-num.u4b{background:var(--u4-cnum-bg);color:var(--u4-cnum-fg);box-shadow:none;}',
      '#sg5MarketDataAnalysis .mda-pill.u4b{background:var(--u4-pill-bg2);color:var(--u4-pill-fg2);}',
      '#sg5MarketDataAnalysis .mda-u4 .mda-chart{margin-top:5px;}',
      '#sg5MarketDataAnalysis .mda-u4row{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-top:14px;}',
      '#sg5MarketDataAnalysis .mda-u4lab{display:flex;align-items:center;gap:6px;font-size:13.5px;font-weight:800;letter-spacing:-.012em;line-height:1.2;color:var(--mda-ink);}',
      '#sg5MarketDataAnalysis .mda-u4lab .unit{font-weight:600;font-size:11.5px;color:var(--mda-ink2);}',
      '#sg5MarketDataAnalysis .mda-u4dot{width:8px;height:8px;border-radius:50%;display:inline-block;flex:none;background:linear-gradient(180deg,var(--u4-m1),var(--u4-m2));}',
      '#sg5MarketDataAnalysis .mda-u4sdot{position:relative;width:12px;height:12px;display:inline-block;flex:none;}',
      '#sg5MarketDataAnalysis .mda-u4sdot i{position:absolute;width:8.5px;height:8.5px;border-radius:50%;display:block;}',
      '#sg5MarketDataAnalysis .mda-u4sdot .sb{left:0;bottom:0;background:var(--u4-b2);}',
      '#sg5MarketDataAnalysis .mda-u4sdot .sa{right:0;top:0;background:var(--u4-a2);}',
      '#sg5MarketDataAnalysis .mda-u4right{font-size:10.5px;font-weight:700;flex:none;color:var(--mda-ink2);}',
      '#sg5MarketDataAnalysis .mda-u4leg{display:flex;align-items:center;gap:16px;margin-top:7px;}',
      '#sg5MarketDataAnalysis .mda-u4leg span{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:700;line-height:1.2;color:var(--mda-ink);}',
      '#sg5MarketDataAnalysis .mda-u4sw{width:8px;height:8px;border-radius:3px;display:inline-block;flex:none;}',
      '#sg5MarketDataAnalysis .mda-u4sw.sw-b{background:linear-gradient(180deg,var(--u4-b1),var(--u4-b2));}',
      '#sg5MarketDataAnalysis .mda-u4sw.sw-a{background:linear-gradient(180deg,var(--u4-a1),var(--u4-a2));}',
      '#sg5MarketDataAnalysis .mda-u4hr{height:1px;margin:14px 0 0;background:var(--u4-div);}',
      '#sg5MarketDataAnalysis .mda-u4sum{margin-top:12px;padding:11px 12px 12px;border-radius:18px;background:linear-gradient(180deg,var(--u4-sum1) 0%,var(--u4-sum2) 100%);border:1px solid var(--u4-sumbd);box-shadow:inset 0 1px 0 rgba(255,255,255,.95);}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .mda-u4sum{box-shadow:inset 0 1px 0 rgba(255,255,255,.06);}',
      '#sg5MarketDataAnalysis .mda-u4sum-top{display:flex;align-items:baseline;justify-content:space-between;gap:8px;}',
      '#sg5MarketDataAnalysis .mda-u4sum-k{font-size:11.5px;font-weight:700;color:var(--mda-ink2);line-height:1.2;}',
      '#sg5MarketDataAnalysis .mda-u4sum-v{font-size:21px;font-weight:800;letter-spacing:-.025em;color:var(--mda-ink);line-height:1.05;white-space:nowrap;font-variant-numeric:tabular-nums;}',
      '#sg5MarketDataAnalysis .mda-u4sum-v small{font-size:11.5px;font-weight:700;color:var(--mda-ink2);margin-left:2px;letter-spacing:0;}',
      '#sg5MarketDataAnalysis .mda-u4bar{display:flex;gap:1.5px;height:12px;margin-top:9px;border-radius:999px;overflow:hidden;background:var(--u4-bar-bg);box-shadow:0 1px 2px rgba(60,60,67,.08);}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .mda-u4bar{box-shadow:0 1px 2px rgba(0,0,0,.4);}',
      '#sg5MarketDataAnalysis .mda-u4bar i{display:block;height:100%;min-width:2px;box-shadow:inset 0 1px 0 rgba(255,255,255,.30);}',
      '#sg5MarketDataAnalysis .mda-u4bar .rb-b{background:linear-gradient(90deg,var(--u4-b1),var(--u4-b2));}',
      '#sg5MarketDataAnalysis .mda-u4bar .rb-a{background:linear-gradient(90deg,var(--u4-a1),var(--u4-a2));}',
      '#sg5MarketDataAnalysis .mda-u4sum-lbl{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px 6px;margin-top:8px;font-size:10.5px;font-weight:700;color:var(--mda-ink2);line-height:1.2;white-space:nowrap;}',
      '#sg5MarketDataAnalysis .mda-u4sum-lbl span{display:inline-flex;align-items:center;gap:4px;}',
      '#sg5MarketDataAnalysis .mda-u4sum-lbl b{color:var(--mda-ink);font-weight:800;font-variant-numeric:tabular-nums;}',
      '#sg5MarketDataAnalysis .mda-u4sum-lbl em{font-style:normal;font-weight:800;font-variant-numeric:tabular-nums;}',
      '#sg5MarketDataAnalysis .mda-u4sum-lbl .p-b{color:var(--u4-btext);}',
      '#sg5MarketDataAnalysis .mda-u4sum-lbl .p-a{color:var(--u4-atext);}',
      '@media(max-width:380px){#sg5MarketDataAnalysis .mda-u4sum-lbl{font-size:9px;gap:3px 3px;}#sg5MarketDataAnalysis .mda-u4sum-lbl span{gap:3px;}#sg5MarketDataAnalysis .mda-u4sum{padding:10px 9px 11px;}}',
      '@media(min-width:700px){#mdaSheet .mda-sh{left:50%;right:auto;width:440px;transform:translateX(-50%);border-radius:26px;bottom:24px;}}',
      '@media(prefers-reduced-motion:reduce){#sg5MarketDataAnalysis .mda-seg .ind,#sg5MarketDataAnalysis .mda-detail,#mdaSheet .mda-sh,#mdaSheet .mda-sh-bd{animation:none;transition:none;}}'
    ].join('\n');
    var el = D.createElement('style');
    el.id = 'mdaStyle';
    el.textContent = css;
    D.head.appendChild(el);
  }

  /* ── 공통 헬퍼 ──────────────────────────────────────────────────────── */
  /* v450 — `(1051)` 같은 동·블록 번호는 떼고, `(1단지)`·`(2차)`는 남긴다.
     레이카운티(1·2·3단지)처럼 같은 이름의 단지가 한 판에 셋 있어도 서로 구분된다. */
  function shortName(n) {
    var s = String(n || '');
    s = s.replace(/\s*\(([^)]*)\)\s*$/g, function (m, g) { return /단지|차/.test(g) ? g.replace(/\s+/g, '') : ''; });
    return s.replace(/\s*아파트\s*$/g, '').replace(/^부산\s*/, '').trim() || n;
  }
  function chgClass(c) { if (c >= 3) return 'u3'; if (c >= 1) return 'u2'; if (c >= 0.2) return 'u1'; if (c > -0.2) return 'f'; if (c > -1) return 'd1'; if (c > -3) return 'd2'; return 'd3'; }
  function chgColor(c) { var k = chgClass(c); return k === 'u3' ? '#E60023' : k === 'u2' ? '#B81D33' : k === 'u1' ? '#78333E' : k === 'f' ? '#383C47' : k === 'd1' ? '#2B467C' : k === 'd2' ? '#225CD6' : '#0F66E8'; }
  function trendWord(c) { return c >= 0.5 ? '상승' : c <= -0.5 ? '하락' : '보합'; }
  function regionObj() {
    if (ST.region === '부산 전체' || !DATA || !DATA.regions[ST.region]) return DATA ? DATA.busan : null;
    return DATA.regions[ST.region];
  }
  function monthLabel(m) { return m ? String(Number(m.slice(4))) + '월' : ''; }
  /* '2026-10'·'202610' 모두 '26.10' — v476: 하이픈이 있는 형식에서 '25.-11'이 되던 것을 고쳤다 */
  function mmLabel(m) { return m ? m.slice(2, 4) + '.' + String(m).slice(-2) : ''; }
  function avgChg(list) {
    if (!list || !list.length) return 0;
    var s = 0, w = 0;
    list.forEach(function (d) { s += d.chg * d.n; w += d.n; });
    return w ? s / w : 0;
  }
  function latestOfmonthly(mo) {
    for (var i = mo.length - 1; i >= 0; i--) if (mo[i].med84 != null) return mo[i];
    return null;
  }
  function uid() { return 'mdaG' + Math.floor(Math.random() * 1e7); }
  function niceStep(raw) {
    raw = raw || 1;
    var mag = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / mag;
    var c = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10], best = 10, i;
    for (i = 0; i < c.length; i++) { if (c[i] >= n) { best = c[i]; break; } }
    return best * mag;
  }
  function hostW() { var h = $('sg5MarketDataBody'); return h ? h.clientWidth : 0; }

  /* ── 차트 기본 도형 ─────────────────────────────────────────────────── */
  /* Catmull-Rom → cubic bezier (부드러운 애플식 곡선). 제어점 y 를 영역 안으로 제한해 튐을 막는다. */
  function smoothPath(pts, top, bottom) {
    if (!pts.length) return '';
    if (pts.length === 1) return 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    var t = 0.17, d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      var c1x = p1[0] + (p2[0] - p0[0]) * t, c1y = p1[1] + (p2[1] - p0[1]) * t;
      var c2x = p2[0] - (p3[0] - p1[0]) * t, c2y = p2[1] - (p3[1] - p1[1]) * t;
      if (top != null) { c1y = clamp(c1y, top, bottom); c2y = clamp(c2y, top, bottom); }
      d += ' C' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ',' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ',' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d;
  }
  function chartBox(id, inner, h, label, accent) {
    return '<div class="mda-chart" data-mda-chart="' + id + '" style="height:' + h + 'px;--mda-accent:' + (accent || 'var(--mda-blue)') + ';" role="img" tabindex="0" aria-label="' + esc(label) + '">'
      + '<svg viewBox="0 0 ' + CW + ' ' + h + '" width="100%" height="' + h + '" preserveAspectRatio="none" aria-hidden="true" focusable="false">' + inner + '</svg>'
      + '<div class="mda-rule"></div><div class="mda-dot"></div><div class="mda-tip"><b></b><i></i></div></div>';
  }
  var DEFAULT_HIT_H = 34;

  /* ── 선 차트 ────────────────────────────────────────────────────────── */
  function lineChart(o) {
    var id = o.id, vals = o.vals, labels = o.labels, n =vals.length;
    var H = o.h || 190, Wd = CW;
    var L = o.L != null ? o.L : 30, R = o.R != null ? o.R : 12, T = o.T != null ? o.T : 24, B = o.B != null ? o.B : 22;
    if (!n) return '<p class="mda-note">표본이 적어 차트를 그리지 않습니다.</p>';
    var mn, mx;
    if (o.domain) { mn = o.domain[0]; mx = o.domain[1]; }
    else {
      mn = Math.min.apply(null, vals); mx = Math.max.apply(null, vals);
      if (o.min != null) mn = Math.min(mn, o.min);
      if (o.max != null) mx = Math.max(mx, o.max);
      var sp = (mx - mn) || 1; mn -= sp * (o.pad || 0.2); mx += sp * (o.pad || 0.2);
    }
    function X(i) { return L + (n === 1 ? 0.5 : i / (n - 1)) * (Wd - L - R); }
    function Y(v) { return T + (1 - (v - mn) / ((mx - mn) || 1)) * (H - T - B); }
    var pts = [], i;
    for (i = 0; i < n; i++) pts.push([X(i), Y(vals[i])]);
    var gid = uid(), col = o.color || 'var(--mda-blue)';
    var s = '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0" stop-color="' + col + '" stop-opacity="' + (o.fillA != null ? o.fillA : '.30') + '"/>'
      + '<stop offset="1" stop-color="' + col + '" stop-opacity="0"/></linearGradient></defs>';
    /* 구간 음영 */
    if (o.bands) {
      o.bands.forEach(function (b) {
        var y1 = Y(clamp(b.from, mn, mx)), y2 = Y(clamp(b.to, mn, mx));
        var top = Math.min(y1, y2), hh = Math.abs(y2 - y1);
        if (hh < 0.5) return;
        s += '<rect x="' + L + '" y="' + top.toFixed(1) + '" width="' + (Wd - L - R) + '" height="' + hh.toFixed(1) + '" rx="2" fill="' + b.fill + '"/>';
        if (b.label) {
          s += '<text x="' + (b.align === 'right' ? Wd - R - 4 : L + 4) + '" y="' + (b.labelAt === 'top' ? top + 11 : top + hh - 6).toFixed(1) + '" text-anchor="' + (b.align === 'right' ? 'end' : 'start') + '" font-size="10" font-weight="800" fill="' + b.ink + '">' + esc(b.label) + '</text>';
        }
      });
    }
    /* 가로 격자 + y축 (고정 구간이면 10·25 같은 읽기 좋은 눈금) */
    var ticks = o.ticks || 3, t, v, tickVals = [];
    if (o.domain) {
      var st = niceStep((mx - mn) / 3.2);
      for (v = Math.ceil((mn + 0.001) / st) * st; v <= mx + 0.001; v += st) tickVals.push(v);
    } else {
      for (t = 0; t <= ticks; t++) tickVals.push(mn + (mx - mn) * t / ticks);
    }
    for (t = 0; t < tickVals.length; t++) {
      v = tickVals[t];
      var yy = Y(v);
      s += '<line x1="' + L + '" x2="' + (Wd - R) + '" y1="' + yy.toFixed(1) + '" y2="' + yy.toFixed(1) + '" stroke="var(--mda-grid)" stroke-width="1" stroke-dasharray="2 4"/>';
      s += '<text x="' + (L - 6) + '" y="' + (yy + 3.5).toFixed(1) + '" text-anchor="end" font-size="10" font-weight="600" fill="var(--mda-axis)">' + esc(o.fmtY ? o.fmtY(v) : yi(v)) + '</text>';
    }
    /* 평균 점선 + 캡슐 */
    if (o.mean != null) {
      var ym = Y(o.mean);
      s += '<line x1="' + L + '" x2="' + (Wd - R) + '" y1="' + ym.toFixed(1) + '" y2="' + ym.toFixed(1) + '" stroke="var(--mda-mean)" stroke-width="1.4" stroke-dasharray="5 4" opacity=".85"/>';
      var mtext = o.meanLabel || ('평균 ' + yi(o.mean)), mw = mtext.length * 6.2 + 16;
      var mx2 = o.meanX === 'right' ? Wd - R - mw : L + 2;
      var my2 = ym - 19; if (my2 < 2) my2 = ym + 5;
      s += '<rect x="' + mx2.toFixed(1) + '" y="' + my2.toFixed(1) + '" rx="8" ry="8" width="' + mw.toFixed(1) + '" height="17" fill="var(--mda-tipbg)"/>';
      s += '<text x="' + (mx2 + mw / 2).toFixed(1) + '" y="' + (my2 + 12).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">' + esc(mtext) + '</text>';
    }
    /* 영역 + 곡선 */
    var dline = smoothPath(pts, T, H - B);
    s += '<path d="' + dline + ' L' + pts[n - 1][0].toFixed(1) + ' ' + (H - B) + ' L' + pts[0][0].toFixed(1) + ' ' + (H - B) + ' Z" fill="url(#' + gid + ')"/>';
    s += '<path d="' + dline + '" fill="none" stroke="' + col + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>';
    /* 점 (작은 값은 숨김) */
    if (n <= 14) {
      for (i = 0; i < n - (o.lastDot ? 0 : 1); i++) {
        s += '<circle cx="' + pts[i][0].toFixed(1) + '" cy="' + pts[i][1].toFixed(1) + '" r="2.6" fill="' + col + '" stroke="var(--mda-card)" stroke-width="1.3"/>';
      }
    }
    /* 마지막 점 더블 링 */
    if (o.lastDot !== false) {
      var lp = pts[n - 1];
      s += '<circle cx="' + lp[0].toFixed(1) + '" cy="' + lp[1].toFixed(1) + '" r="9.5" fill="' + col + '" opacity=".18"/>';
      s += '<circle cx="' + lp[0].toFixed(1) + '" cy="' + lp[1].toFixed(1) + '" r="4.6" fill="' + col + '" stroke="var(--mda-card)" stroke-width="2"/>';
    }
    /* 현재값 플로팅 캡슐 — v499 · 마지막 점 할로(r 9.5)에서 왼쪽·위로 띄우고 선·마커 위에 그린다 */
    if (o.capsule) {
      var txt = o.capsule, cw2 = txt.length * 7.4 + 18, lp2 = pts[n - 1];
      var haloR = 9.5, capGap = 5;
      /* 오른쪽 끝 = 점 중심 − 할로 반지름 − 간격 → 할로와 겹치지 않는다 */
      var cx2 = lp2[0] - cw2 - haloR - capGap;
      /* 위쪽으로 한 줄 올려 할로·추세선과 분리. 위가 모자라면 화면 위 끝에 붙인다(가로 간격은 유지) */
      var cy2 = lp2[1] - haloR - capGap - 22;
      if (cy2 < 2) cy2 = 2;
      if (cx2 < L + 2) cx2 = L + 2;
      if (cx2 + cw2 > Wd - 2) cx2 = Wd - 2 - cw2;
      s += '<rect x="' + cx2.toFixed(1) + '" y="' + cy2.toFixed(1) + '" rx="11" ry="11" width="' + cw2.toFixed(1) + '" height="22" fill="' + col + '"/>';
      s += '<text x="' + (cx2 + cw2 / 2).toFixed(1) + '" y="' + (cy2 + 15).toFixed(1) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff" style="font-variant-numeric:tabular-nums">' + esc(txt) + '</text>';
    }
    /* x축 라벨 — v499 · 두 라벨의 실제 폭 + 6px 이상 떨어질 때만 그린다(1년 끝 10월·11월 6px 붙음 해소) */
    function lblHalfW(t) {
      var q = String(t == null ? '' : t), w = 0;
      for (var ci = 0; ci < q.length; ci++) w += /[가-힣]/.test(q.charAt(ci)) ? 10 : 5.8;
      return w / 2;
    }
    var xe = o.xevery || 1, keep = [], lastX = 1e9, lastTxt = null, k;
    for (i = 0; i < n; i++) if (i % xe === 0 || i === n - 1) keep.push(i);
    for (k = keep.length - 1; k >= 0; k--) {
      var lx = X(keep[k]), lt = String(labels[keep[k]] == null ? '' : labels[keep[k]]);
      var lhalf = lblHalfW(lt);
      var need = lastTxt == null ? 0 : (lhalf + lblHalfW(lastTxt) + 6);
      if (lastTxt != null && lastX - lx < need) continue;
      var tx = lx;
      if (tx + lhalf > Wd - 2) tx = Math.max(L + lhalf, Wd - 2 - lhalf);
      if (tx - lhalf < 1) tx = 1 + lhalf;
      s += '<text x="' + tx.toFixed(1) + '" y="' + (H - 5) + '" text-anchor="middle" font-size="10" font-weight="600" fill="var(--mda-axis)">' + esc(lt) + '</text>';
      lastX = tx; lastTxt = lt;
    }
    /* 스크러빙 레지스트리 */
    var items = [];
    for (i = 0; i < n; i++) {
      items.push({ html: o.tipHTML ? o.tipHTML(i) : ('<b>' + esc(o.fmtTip ? o.fmtTip(vals[i]) : yi(vals[i])) + '</b><i>' + esc(labels[i]) + '</i>') });
    }
    SER[id] = { xs: pts.map(function (p) { return p[0]; }), ys: pts.map(function (p) { return p[1]; }), items: items, w: Wd, h: H, plot: { l: L, r: Wd - R, t: T, b: H - B } };
    var aria = o.aria || (labels[0] + '~' + labels[n - 1] + ' 값 ' + vals.map(function (x) { return (o.fmtTip ? o.fmtTip(x) : yi(x)); }).join(', '));
    return chartBox(id, s, H, aria, col);
  }

  /* ── 막대 차트 (위쪽만 둥근 캡슐 막대) ──────────────────────────────── */
  function barPath(x, y, w, h, r) {
    r = Math.min(r, w / 2, h);
    if (h <= 0.4) return 'M' + x + ' ' + (y + h) + 'h' + w;
    return 'M' + x.toFixed(1) + ' ' + (y + h).toFixed(1)
      + 'V' + (y + r).toFixed(1) + 'Q' + x.toFixed(1) + ' ' + y.toFixed(1) + ' ' + (x + r).toFixed(1) + ' ' + y.toFixed(1)
      + 'H' + (x + w - r).toFixed(1) + 'Q' + (x + w).toFixed(1) + ' ' + y.toFixed(1) + ' ' + (x + w).toFixed(1) + ' ' + (y + r).toFixed(1)
      + 'V' + (y + h).toFixed(1) + 'Z';
  }
  function barChart(o) {
    var id = o.id, vals = o.vals, labels = o.labels, n = vals.length;
    var H = o.h || 190, Wd = CW;
    var L = o.L != null ? o.L : 34, R = o.R != null ? o.R : 10, T = o.T != null ? o.T : 22, B = o.B != null ? o.B : 22;
    var mx = Math.max.apply(null, vals) || 1; mx = mx * (o.headroom || 1.14);
    var slot = (Wd - L - R) / n, bw = Math.max(6, slot * (o.barW || 0.56));
    var gid = uid();
    var colBelow = o.colBelow || 'var(--mda-mint)', colAbove = o.colAbove || 'var(--mda-orange)';
    var s = '<defs>'
      + '<linearGradient id="' + gid + 'a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + colAbove + '"/><stop offset="1" stop-color="var(--mda-red)"/></linearGradient>'
      + '<linearGradient id="' + gid + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--mda-green)"/><stop offset="1" stop-color="' + colBelow + '"/></linearGradient>'
      + '</defs>';
    var xs = [], i, v, h, x, y;
    for (i = 0; i < n; i++) {
      v = vals[i]; h = Math.max(2, v / mx * (H - T - B));
      x = L + slot * i + (slot - bw) / 2; y = H - B - h;
      var over = o.mean != null ? v > o.mean : false;
      var fill = 'url(#' + gid + (over ? 'a' : 'b') + ')';
      if (o.single) fill = 'url(#' + gid + (o.single === 'coral' ? 'a' : 'b') + ')';
      s += '<path d="' + barPath(x, y, bw, h, Math.min(7, bw / 2)) + '" fill="' + fill + '"/>';
      xs.push(x + bw / 2);
      if (o.showVal && slot > 34) {
        s += '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--mda-axis)" style="font-variant-numeric:tabular-nums">' + esc(o.fmtVal ? o.fmtVal(v) : nfmt(v)) + '</text>';
      }
    }
    /* 평균 점선 + 오른쪽 캡슐 */
    if (o.mean != null) {
      var ymm = T + (1 - o.mean / mx) * (H - T - B);
      s += '<line x1="' + L + '" x2="' + (Wd - R) + '" y1="' + ymm.toFixed(1) + '" y2="' + ymm.toFixed(1) + '" stroke="var(--mda-mean)" stroke-width="1.4" stroke-dasharray="5 4" opacity=".9"/>';
      var lt = o.meanLabel || ('평균 ' + nfmt(o.mean)), lw = lt.length * 6.2 + 16;
      var bx = Wd - R - lw, by = ymm - 19; if (by < 2) by = ymm + 5;
      s += '<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" rx="8" ry="8" width="' + lw.toFixed(1) + '" height="17" fill="var(--mda-tipbg)"/>';
      s += '<text x="' + (bx + lw / 2).toFixed(1) + '" y="' + (by + 12).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">' + esc(lt) + '</text>';
    }
    /* x축 (24px 안쪽으로 붙는 라벨은 건너뛴다) */
    var skip = o.xskip || 1, keepB = [], lastXB = 1e9, kb;
    for (i = 0; i < n; i++) if (i % skip === 0 || i === n - 1) keepB.push(i);
    for (kb = keepB.length - 1; kb >= 0; kb--) {
      var lxb = L + slot * keepB[kb] + slot / 2;
      if (kb === keepB.length - 1 || lastXB - lxb >= 26) { s += '<text x="' + lxb.toFixed(1) + '" y="' + (H - 5) + '" text-anchor="middle" font-size="10" font-weight="600" fill="var(--mda-axis)">' + esc(labels[keepB[kb]]) + '</text>'; lastXB = lxb; }
    }
    var items = [];
    for (i = 0; i < n; i++) {
      items.push({ html: '<b>' + esc(o.fmtTip ? o.fmtTip(vals[i]) : nfmt(vals[i]) + (o.unit || '')) + '</b><i>' + esc(o.fullLabels ? o.fullLabels[i] : labels[i]) + '</i>' });
    }
    SER[id] = { xs: xs, ys: vals.map(function (vv) { return H - B - Math.max(2, vv / mx * (H - T - B)); }), items: items, w: Wd, h: H, plot: { l: L, r: Wd - R, t: T, b: H - B } };
    return chartBox(id, s, H, o.aria || labels.join(', '), o.accent || colBelow);
  }

  /* ── 두 계열 비교선 (시가총액 vs M2/GDP) ─────────────────────────── */
  function dualChart(o) {
    var id = o.id, labels = o.labels, n = labels.length, H = o.h || 196, Wd = CW;
    var L = o.L != null ? o.L : 44, R = 14, T = 18, B = 22;
    var all = [];
    o.series.forEach(function (s) { all = all.concat(s.vals); });
    var rawMax = Math.max.apply(null, all) * (o.headroom || 1.08) || 1;
    var mx = Math.ceil(rawMax / niceStep(rawMax / 2)) * niceStep(rawMax / 2);
    function X(i) { return L + (n === 1 ? 0.5 : i / (n - 1)) * (Wd - L - R); }
    function Y(v) { return T + (1 - v / mx) * (H - T - B); }
    var s = '', t, v;
    for (t = 0; t <= 2; t++) {
      v = mx * t / 2;
      s += '<line x1="' + L + '" x2="' + (Wd - R) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="var(--mda-grid)" stroke-width="1" stroke-dasharray="2 4"/>';
      s += '<text x="' + (L - 6) + '" y="' + (Y(v) + 3.5).toFixed(1) + '" text-anchor="end" font-size="10" font-weight="600" fill="var(--mda-axis)">' + nfmt(v) + '</text>';
    }
    var xs = [], mainYs = [];
    o.series.forEach(function (ser, k) {
      var pts = ser.vals.map(function (vv, i) { return [X(i), Y(vv)]; });
      s += '<path d="' + smoothPath(pts, T, H - B) + '" fill="none" stroke="' + ser.color + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
      if (!k) { xs = pts.map(function (p) { return p[0]; }); mainYs = pts.map(function (p) { return p[1]; }); }
      pts.forEach(function (p, i) {
        if (i % 2 !== 0 && i !== n - 1) return;
        s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2.3" fill="' + ser.color + '"/>';
      });
      var lp = pts[pts.length - 1];
      s += '<circle cx="' + lp[0].toFixed(1) + '" cy="' + lp[1].toFixed(1) + '" r="9" fill="' + ser.color + '" opacity=".18"/>';
      s += '<circle cx="' + lp[0].toFixed(1) + '" cy="' + lp[1].toFixed(1) + '" r="4.2" fill="' + ser.color + '" stroke="var(--mda-card)" stroke-width="1.8"/>';
    });
    var xe = n > 8 ? 3 : 1, i;
    for (i = 0; i < n; i++) {
      if (i % xe !== 0 && i !== n - 1) continue;
      s += '<text x="' + X(i).toFixed(1) + '" y="' + (H - 5) + '" text-anchor="middle" font-size="10" font-weight="600" fill="var(--mda-axis)">' + esc(labels[i]) + '</text>';
    }
    var items = [];
    for (i = 0; i < n; i++) items.push({ html: o.tipHTML(i) });
    SER[id] = { xs: xs, ys: mainYs, items: items, w: Wd, h: H, plot: { l: L, r: Wd - R, t: T, b: H - B } };
    return chartBox(id, s, H, o.aria || '두 계열 비교', o.series[0].color);
  }

  /* ── 트리맵 (squarified, 픽셀 기준) ────────────────────────────────── */
  function squarify(items, Wd, Ht) {
    var out = [];
    var total = 0, i;
    for (i = 0; i < items.length; i++) total += items[i].v;
    if (!total || !Wd || !Ht) return out;
    var arr = items.slice().sort(function (a, b) { return b.v - a.v; });
    for (i = 0; i < arr.length; i++) arr[i]._a = arr[i].v / total * Wd * Ht;
    function worst(row, side) {
      var s = 0, mx = 0, mn = Infinity, j;
      for (j = 0; j < row.length; j++) { s += row[j]._a; if (row[j]._a > mx) mx = row[j]._a; if (row[j]._a < mn) mn = row[j]._a; }
      if (!s || !mn) return Infinity;
      return Math.max(side * side * mx / (s * s), s * s / (side * side * mn));
    }
    var x = 0, y = 0, w = Wd, h = Ht, idx = 0;
    while (idx < arr.length && w > 0.5 && h > 0.5) {
      var row = [], side = Math.min(w, h), best = Infinity;
      while (idx < arr.length) {
        var cand = row.concat([arr[idx]]);
        var wr = worst(cand, side);
        if (row.length && wr > best) break;
        row = cand; best = wr; idx++;
      }
      var s2 = 0, j2;
      for (j2 = 0; j2 < row.length; j2++) s2 += row[j2]._a;
      /* v538 — 좁은 화면(360px)에서 44px 미달로 떨어지던 칸(43·35px)을 터치 타깃 44px 이상으로
         보정한다. 칸 시각 폭 = c.w - HM_GAP 이므로 내부 폭 최소값은 44 + HM_GAP. */
      var MINC = 44 + HM_GAP;
      if (w >= h) {
        var cw = s2 / h;
        if (cw < MINC && w - MINC > 0.5) cw = MINC;
        var cy = y;
        for (j2 = 0; j2 < row.length; j2++) { var ih = row[j2]._a / s2 * h; out.push({ it: row[j2], x: x, y: cy, w: cw, h: ih }); cy += ih; }
        x += cw; w -= cw;
      } else {
        var rh = s2 / w;
        var iws = [], need = 0, head = 0;
        for (j2 = 0; j2 < row.length; j2++) { var iw0 = row[j2]._a / rh; iws.push(iw0); if (iw0 < MINC) need += MINC - iw0; }
        if (need > 0) {
          for (j2 = 0; j2 < row.length; j2++) if (iws[j2] > MINC) head += iws[j2] - MINC;
          if (head >= need) {
            for (j2 = 0; j2 < row.length; j2++) {
              if (iws[j2] < MINC) iws[j2] = MINC;
              else if (iws[j2] > MINC) iws[j2] -= need * (iws[j2] - MINC) / head;
            }
          }
        }
        var cx = x;
        for (j2 = 0; j2 < row.length; j2++) { out.push({ it: row[j2], x: cx, y: y, w: iws[j2], h: rh }); cx += iws[j2]; }
        y += rh; h -= rh;
      }
    }
    return out;
  }
  /* ── 히트맵 레이아웃 (권역·법정동 그룹 + squarified 블록) ────────────── */
  var HM_HEAD = 22;              /* 그룹 헤더 바 높이 */
  var HM_FRAME = 2;              /* 다크 프레임 안쪽 여백 */
  var HM_GAP = 1.5;              /* 블록 사이 구분선 */
  /* v450 — 100개짜리 판에서는 거래 건수 차이(20~225건)가 블록 넓이를 26배까지 벌려
     작은 단지가 글자를 담지 못할 만큼 줄었다. 판이 클 때만 지수를 1.1로 눌러
     순서(거래 많은 단지가 크다)는 그대로 두고 크기 차만 완만하게 만든다.
     v456 — 동구 5곳을 더해 105개가 되자 거래가 적은 동구 블록(23~44건)이 21px까지
     좁아져 이름을 못 담았다. 큰 판은 지수를 0.55로 낮춰(225건 대 23건 넓이 3.1배,
     크다=거래 많다 순서는 그대로) 105개 모두 이름·등락률이 들어가게 했다. */
  var HM_WEXP = 1.35;
  function cellWeight(d) { return Math.pow(Math.max(1, d.n), HM_WEXP); }
  function treeWeights(list) { HM_WEXP = (list && list.length > 40) ? 0.55 : 1.35; }
  function treeGroups(list) {
    var order = [], map = {};
    (list || []).forEach(function (d) {
      if (!d || !(d.n > 0)) return;
      var g = d.grp || '';
      if (!map[g]) { map[g] = { name: g, items: [] }; order.push(g); }
      map[g].items.push(d);
    });
    return order.map(function (g) { return map[g]; });
  }
  /* v450 — 블록이 100개까지 늘어난 만큼 판을 키운다(100개 · 3권역 → 1,500px).
     v456 — 105개(동구 5곳 더함) 판은 1,800px — 1,500px에서는 작은 블록이 1줄로 눌린다.
     구·군 보기(18개 · 4그룹)는 예전처럼 470px로 남는다. */
  function treeHeight(list) {
    var gs = treeGroups(list), n = 0;
    gs.forEach(function (g) { n += g.items.length; });
    if (n > 100) return 1800;
    return Math.round(clamp(14 * n + 24 * gs.length + 60, 470, 1500));
  }
  /* 그룹 밴드 높이 — 가중치 비례로 나누고, 헤더+최소 블록 높이는 보장 */
  function bandHeights(gs, total, minH) {
    var w = 0, i;
    for (i = 0; i < gs.length; i++) { gs[i].w = 0; gs[i].items.forEach(function (d) { gs[i].w += cellWeight(d); }); w += gs[i].w; }
    var hs = gs.map(function (g) { return total * g.w / (w || 1); });
    for (var k = 0; k < 12; k++) {
      var need = 0, slack = 0;
      for (i = 0; i < hs.length; i++) { if (hs[i] < minH) need += minH - hs[i]; else slack += hs[i] - minH; }
      if (need < 0.6 || slack < 0.6) break;
      var take = Math.min(1, need / slack);
      for (i = 0; i < hs.length; i++) if (hs[i] > minH) hs[i] -= (hs[i] - minH) * take;
      for (i = 0; i < hs.length; i++) if (hs[i] < minH) hs[i] = minH;
    }
    return hs;
  }
  /* 이름 폭 측정 — 실제 폰트로 재서 잘림 없이 줄을 나눈다 */
  var _mc = null;
  function mctx() { if (!_mc) { var c = D.createElement('canvas'); _mc = c.getContext('2d'); } return _mc; }
  /* v438 — 이름 폭은 화면에 실제로 그려지는 폰트로 재야 한다. 셀이 상속받는
     본문 폰트(Pretendard Variable)와 FONT 상수가 달라, 예전에는 잰 값보다
     실제 글자가 넓게 나와 오른쪽 글자가 잘렸다. */
  var _ff = null;
  function fontFamily() {
    if (_ff) return _ff;
    try {
      var el = D.querySelector('#sg5MarketDataAnalysis .mda-cell') || D.body;
      _ff = (el && getComputedStyle(el).fontFamily) || FONT;
    } catch (e) { _ff = FONT; }
    return _ff;
  }
  /* v450 — 캔버스 측정 굵기를 화면과 같은 500(이름)·600(등락률)으로 맞춘다. */
  function textW(t, fs, wt) { var x = mctx(); x.font = (wt || 500) + ' ' + fs + 'px ' + fontFamily(); return x.measureText(t).width; }
  function chClass(ch) {
    if (/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(ch)) return 'k';
    if (/[A-Za-z]/.test(ch)) return 'e';
    if (/[0-9]/.test(ch)) return 'n';
    return 'x';
  }
  function breakCands(name) {
    var out = [];
    for (var i = 1; i < name.length; i++) {
      var a = chClass(name[i - 1]), b = chClass(name[i]);
      if (a !== b && !(i === 1 && a === 'e')) out.push(i);   /* `e편한세상`의 e 한 글자를 줄로 떼지 않는다 */
      if (/[\s\-·・()]/.test(name[i - 1]) || /[\s\-·・()]/.test(name[i])) out.push(i);
    }
    return out;
  }
  function isLat(ch) { return !!ch && /[A-Za-z0-9]/.test(ch); }
  /* v450 — `수영SKVI/EW1단지`처럼 영문·숫자 덩어리 가운데서 끊기면 읽기 어렵다.
     끊는 자리가 덩어리 안이면 덩어리 시작으로 당기고(한 글자만 남으면 덩어리 끝까지 늘린다)
     양쪽 줄 모두 칸 폭 안에 들어올 때만 바꾼다. */
  function snapCut(name, start, cut, aw, fs) {
    if (!isLat(name[cut - 1]) || !isLat(name[cut])) return cut;
    var a = cut; while (a > start && isLat(name[a - 1])) a--;
    var b = cut; while (b < name.length && isLat(name[b])) b++;
    if (a > start && textW(name.slice(start, a), fs) <= aw) return a;
    if (b < name.length && textW(name.slice(start, b), fs) <= aw) return b;
    return cut;
  }
  /* v450 — 한 글자만 남은 줄(`e`·`1`)을 앞 줄에 붙일 수 있으면 붙인다. */
  function mergeOrphans(lines, fs, aw) {
    for (var i = 0; i < lines.length - 1; i++) {
      if (lines[i].length === 1) {
        var m = lines[i] + lines[i + 1];
        if (textW(m, fs) <= aw) { lines.splice(i, 2, m); i--; }
      }
    }
    return lines;
  }
  function wrapBalanced(name, fs, aw, maxLines) {
    if (textW(name, fs) <= aw) return [name];
    var cands = breakCands(name);
    for (var L = 2; L <= maxLines; L++) {
      var target = textW(name, fs) / L * 1.02;
      var lines = [], start = 0, guard = 0;
      while (start < name.length && lines.length < L && guard++ < 40) {
        var end = start + 1;
        while (end < name.length && textW(name.slice(start, end + 1), fs) <= aw) end++;
        if (end >= name.length) { lines.push(name.slice(start)); start = name.length; break; }
        var cut = end;
        if (textW(name.slice(start, end), fs) > target) {
          while (cut > start + 1 && textW(name.slice(start, cut), fs) > target) cut--;
          var best = -1;
          for (var k = 0; k < cands.length; k++) {
            var c = cands[k];
            if (c > start && c <= end && textW(name.slice(start, c), fs) <= aw && Math.abs(c - cut) <= 3) best = c;
          }
          if (best > 0) cut = best;
        }
        cut = snapCut(name, start, cut, aw, fs);
        lines.push(name.slice(start, cut)); start = cut;
      }
      if (start < name.length) lines.push(name.slice(start));
      mergeOrphans(lines, fs, aw);
      var ok = lines.length <= L;
      for (var j = 0; j < lines.length; j++) if (textW(lines[j], fs) > aw) ok = false;
      if (ok) return lines;
    }
    return null;
  }
  /* 블록 크기에 맞춘 글자 크기·줄 나눔 — 이름 → 등락률 순으로 줄인다
     o.minName/maxName/o.minChg/o.maxChg 로 화면(작은 px)·공유 카드(큰 px)를 함께 쓴다 */
  function fitCell(w, h, name, o) {
    o = o || {};
    /* v431 — 좁은 칸(30~44px)에서도 글자가 최소한 한 줄은 살아남도록 여백·최소 크기 완화 */
    var padX = Math.max(2, Math.min(o.maxPad || 8, Math.min(w, h) * 0.055));
    var padY = Math.max(2, Math.min((o.maxPad || 8) - 2, Math.min(w, h) * 0.045));
    var aw = w - padX * 2, ah = h - padY * 2;
    if (aw < 16 || ah < 13) return { fs: 0, lines: null, chgFs: 0 };
    var chgFs = clamp(Math.round(Math.min(w, h) * 0.26), o.minChg || 11, o.maxChg || 26);
    while (chgFs > 7 && textW(sgn(-10) + '%', chgFs, 600) > aw) chgFs--;    /* 가장 긴 −00.0% 기준 */
    /* v431 — 칸이 세로로 길어도 폭에 맞는 가장 큰 이름 크기부터 내려온다 */
    var start = clamp(Math.round(Math.min(w * 0.62, h * 0.32)), o.minName || 6, o.maxName || 18);
    for (var fs = start; fs >= (o.minName || 6); fs--) {
      /* v450 — 등락률 줄은 위아래 여백까지 먹는다(1.26 → 1.5). 작은 블록에서 마지막 줄이
         블록 밖으로 잘리던 것을 막는다. */
      var maxLines = Math.min(o.maxLines || 3, Math.floor((ah - chgFs * 1.5) / (fs * 1.16)));
      if (maxLines < 1) continue;
      if (/^[\x20-\x7E]+$/.test(name)) {          /* 영문·숫자만 — 한 줄로 유지 */
        if (textW(name, fs) <= aw) return { fs: fs, lines: [name], chgFs: chgFs };
        continue;
      }
      /* v450 — 석 자 이하 이름(`더블유`·`대우`)은 줄을 나누면 오히려 못 읽는다. 작게라도 한 줄. */
      if (name.length <= 3) { if (textW(name, fs) <= aw) return { fs: fs, lines: [name], chgFs: chgFs }; continue; }
      var lines = wrapBalanced(name, fs, aw, maxLines);
      if (lines && lines.length <= maxLines) return { fs: fs, lines: lines, chgFs: chgFs };
    }
    if (aw >= 20 && ah >= 15) return { fs: 0, lines: null, chgFs: clamp(Math.round(Math.min(w, h) * 0.3), o.minChg || 11, Math.round((o.maxChg || 26) * 0.66)) };
    return { fs: 0, lines: null, chgFs: 0 };
  }
  /* v431 — 아주 좁은 칸은 이름을 6px까지 줄이는 대신 짧은 앞부분(축약)으로 보여 준다.
     예: `일광자이푸르지오2단지` → `일광자이` (전체 이름은 누를 때 아래 카드에) */
  function fitAbbrev(name, w, h) {
    var padX = 2, padY = 2;
    var aw = w - padX * 2, ah = h - padY * 2;
    for (var n = Math.min(5, name.length - 1); n >= 2; n--) {
      var t = name.slice(0, n) + '…';
      if (textW(t, 9) <= aw && 9 * 1.14 + 11 * 1.26 <= ah) return t;
    }
    return null;
  }
  function treemapHtml(list, TW, TH, pick) {
    treeWeights(list);
    var gs = treeGroups(list);
    if (!gs.length) return '<div class="mda-note">이 지역은 확인된 표본 단지가 부족해 부산 부동산 히트맵을 그리지 않습니다.</div>';
    var innerW = TW - HM_FRAME * 2, innerH = TH - HM_FRAME * 2;
    var hs = bandHeights(gs, innerH, HM_HEAD + 26);
    var html = '', y = HM_FRAME;
    gs.forEach(function (g, gi) {
      var bh = hs[gi], ch = bh - HM_HEAD;
      html += '<div class="mda-grp" style="left:' + HM_FRAME + 'px;top:' + y.toFixed(1) + 'px;width:' + innerW + 'px;" aria-hidden="true">' + esc(g.name) + '</div>';
      var cells = squarify(g.items.map(function (d) { return { v: cellWeight(d), d: d }; }), innerW, Math.max(10, ch));
      /* v538 — 360px에서 44px 아래로 떨어진 칸(33~43px)은 가중치를 조금씩 올려 다시 배치한다.
         칸 크기 = 거래 건수 순서는 유지하면서 터치 타깃 폭만 44px 이상으로 끌어올린다. */
      var hmBoost = {};
      var buildItems = function () {
        return g.items.map(function (d) { return { v: cellWeight(d) * (hmBoost[d.name] || 1), d: d }; });
      };
      for (var hbi = 0; hbi < 14; hbi++) {
        var narrowC = cells.filter(function (c) { return c.w - HM_GAP < 44; });
        if (!narrowC.length) break;
        narrowC.forEach(function (c) { var nm2 = c.it.d.name; hmBoost[nm2] = (hmBoost[nm2] || 1) * 1.25; });
        cells = squarify(buildItems(), innerW, Math.max(10, ch));
      }
      cells.forEach(function (c) {
        var d = c.it.d, x = HM_FRAME + c.x, yy = y + HM_HEAD + c.y;
        var w = c.w - HM_GAP, h = c.h - HM_GAP;
        if (w < 6 || h < 6) return;
        var cls = chgClass(d.chg), nm = shortName(d.name), fit = fitCell(w, h, nm, { minName: 6, maxName: 18, minChg: 11, maxChg: 26, maxPad: 8 });
        var nmShow = null;
        if (!fit.fs || fit.fs < 6.5) {                    /* 이름이 6px까지 줄어들 칸만 축약 이름을 시도 */
          var ab = fitAbbrev(nm, w, h);
          if (ab) {
            var f2 = fitCell(w, h, ab, { minName: 8, maxName: 18, minChg: 11, maxChg: 26, maxPad: 8 });
            if (f2.fs && f2.fs >= 8) { nmShow = ab; fit = f2; }
          }
        }
        var on = (pick && pick === d.name) ? ' on' : '';
        var aria = (g.name ? g.name + ' ' : '') + nm + ' ' + placeOf(d) + ' 직전 6개월 대비 ' + sgn(d.chg) + '% · 거래 ' + nfmt(d.n) + '건';
        if (nmShow) aria = nmShow + '(축약) ' + aria;
        html += '<button type="button" class="mda-cell ' + cls + on + (w < 44 || h < 44 ? ' nw' : '') + '" data-sg5h44skip="1" data-mda-cell="' + esc(d.name) + '" data-mda-chg="' + d.chg + '" data-mda-nm="' + esc(nm) + '" style="left:' + (x + HM_GAP / 2).toFixed(1) + 'px;top:' + (yy + HM_GAP / 2).toFixed(1) + 'px;width:' + w.toFixed(1) + 'px;height:' + h.toFixed(1) + 'px;" aria-label="' + esc(aria) + '" aria-pressed="' + (on ? 'true' : 'false') + '">';
        if (fit.fs) {
          html += '<b style="font-size:' + fit.fs + 'px!important">' + fit.lines.map(esc).join('<br>') + '</b>';
          html += '<span style="font-size:' + fit.chgFs + 'px!important">' + sgn(d.chg) + '%</span>';
        } else if (fit.chgFs) {
          html += '<span style="font-size:' + fit.chgFs + 'px!important">' + sgn(d.chg) + '%</span>';
        } else {
          /* v431 — 글자를 하나도 못 넣는 칸이라도 등락률은 남긴다(아래 fitTextPass가 크기를 확정) */
          html += '<span style="font-size:9px!important">' + sgn(d.chg) + '%</span>';
        }
        html += '</button>';
      });
      y += bh;
    });
    return '<div class="mda-tree" data-mda-tree="1" style="height:' + TH + 'px" role="group" aria-label="대표 아파트 단지 평당가 등락률 히트맵 — 블록을 누르면 단지 상세가 보입니다">' + html + '</div>';
  }

  /* ── 단지 상세 알약 카드 ────────────────────────────────────────────── */
  function detailHtml(d) {
    if (!d) return '';
    var pre = d.pre != null ? d.pre : (d.pyeong / (1 + d.chg / 100));
    var late = d.late != null ? d.late : d.pyeong;
    var cls = d.chg >= 0.5 ? 'up' : d.chg <= -0.5 ? 'down' : 'flat';
    return '<div class="mda-dt-h"><b>' + esc(shortName(d.name)) + '</b><span class="mda-dt-dong">' + esc(placeOf(d)) + '</span>'
      + '<span class="mda-dt-chg ' + cls + '">' + sgn(d.chg) + '%</span></div>'
      + '<div class="mda-dt-g">'
      + '<div class="mda-dt-c"><small>최근 6개월 평당가</small><b>' + nfmt(late) + '<em>만원</em></b></div>'
      + '<div class="mda-dt-c"><small>직전 6개월 평당가</small><b>' + nfmt(pre) + '<em>만원</em></b></div>'
      + '<div class="mda-dt-c"><small>거래 건수</small><b>' + nfmt(d.n) + '<em>건</em></b></div>'
      + '<div class="mda-dt-c"><small>등락률</small><b>' + sgn(d.chg) + '<em>%</em></b></div>'
      + '</div>';
  }
  /* v450 — 부산 전체 100개 판은 같은 동 이름이 여러 구에 있어 `구·동`으로 보여 준다.
     구·군 보기(법정동 그룹)는 gu 가 없어 예전처럼 동만 나온다. */
  function placeOf(d) { return d ? (d.gu ? d.gu + ' ' + d.dong : d.dong) : ''; }
  function pickOf(list, name) {
    if (!list || !list.length) return null;
    if (name) for (var i = 0; i < list.length; i++) if (list[i].name === name) return list[i];
    return list[0];
  }

  /* ── 표 ─────────────────────────────────────────────────────────────── */
  /* v431 — 360폭에서도 다섯 칸이 다 보이도록: 법정동은 단지명 아래 작은 글씨,
     숫자 칸은 폭을 고정하고 머리글에 단위(만원)를 붙인다. */
  function tableHtml(list, pick) {
    var h = '<div class="mda-tblwrap"><table class="mda-tbl"><colgroup><col><col class="c-num"><col class="c-num"><col class="c-chg"><col class="c-n"></colgroup>'
      + '<thead><tr><th>단지</th><th class="c-num">최근<i>만원</i></th><th class="c-num">직전<i>만원</i></th><th class="c-chg">등락</th><th class="c-n">거래</th></tr></thead><tbody>';
    list.forEach(function (d) {
      var pre = d.pre != null ? d.pre : (d.pyeong / (1 + d.chg / 100));
      var late = d.late != null ? d.late : d.pyeong;
      var cls = d.chg >= 0.5 ? 'up' : d.chg <= -0.5 ? 'down' : '';
      h += '<tr' + (pick && pick === d.name ? ' class="on"' : '') + '><td>' + esc(shortName(d.name)) + '<span>' + esc(placeOf(d)) + '</span></td><td>' + nfmt(late) + '</td><td>' + nfmt(pre) + '</td><td class="' + cls + '">' + sgn(d.chg) + '%</td><td>' + nfmt(d.n) + '</td></tr>';
    });
    return h + '</tbody></table></div>';
  }

  /* ── ① 부산 부동산 히트맵 ──────────────────────────────────────────── */
  function s1Card() {
    var r = regionObj(); if (!r) return '';
    var tl = r.treemap || [], wchg = avgChg(tl);
    var pick = pickOf(tl, ST.pick);
    ST.pick = pick ? pick.name : null;
    var TH = treeHeight(tl), gs = treeGroups(tl);
    var ng = gs.length, nc = tl.length;
    var html = '<section class="mda-card" id="mda-s1" aria-label="부산 부동산 히트맵">';
    html += '<div class="mda-h"><span class="mda-num">1</span><div class="mda-h-t"><h3>부산 부동산 히트맵</h3><p>' + esc(ST.region) + ' 대표 ' + nc + '개 단지 · 최근 6개월 평당가 등락률</p></div>'
      + '<span class="mda-pill ' + (wchg >= 0.5 ? 'warn' : wchg <= -0.5 ? 'blue' : 'gray') + '">' + trendWord(wchg) + ' ' + sgn(wchg) + '%</span></div>';
    html += treemapHtml(tl, TW, TH, ST.pick);
    html += '<div class="mda-detail" id="mdaDetail" aria-live="polite">' + detailHtml(pick) + '</div>';
    html += '<button type="button" class="mda-more" id="mdaMore" aria-expanded="' + (ST.expanded ? 'true' : 'false') + '">'
      + (ST.expanded ? '표 접기' : '전체 표 보기') + ' <span>' + nc + '개 단지 · 그룹 ' + ng + '</span> ' + (ST.expanded ? '▴' : '▾') + '</button>';
    if (ST.expanded) html += tableHtml(tl, ST.pick);
    html += '<div class="mda-legend">'
      + '<span><i style="background:#E60023"></i>+3% 이상</span>'
      + '<span><i style="background:#B81D33"></i>+1~3%</span>'
      + '<span><i style="background:#78333E"></i>+0.2~1%</span>'
      + '<span><i style="background:#383C47"></i>보합</span>'
      + '<span><i style="background:#2B467C"></i>−1~−0.2%</span>'
      + '<span><i style="background:#225CD6"></i>−3~−1%</span>'
      + '<span><i style="background:#0F66E8"></i>−3% 이하</span></div>';
    html += '<p class="mda-note"><b>블록 크기 = 최근 12개월 거래 건수</b>(많을수록 크게), 색 = 직전 6개월(2025.12.18~2026.05) 대비 최근 6개월(2026.06~11) 평당가 중위값 등락률입니다. 위 그룹 헤더는 권역(부산 전체) 또는 법정동(구·군)이고, 블록을 누르면 아래 카드에 그 단지의 평당가·거래가 나옵니다.</p>';
    html += '<p class="mda-src">출처 · 국토교통부 실거래가 공개시스템 자료제공 CSV(아파트 매매, 계약일 2025-12-18~2026-12-17, 2026-12-17 내려받음). 평당가는 공급면적 환산 기준(전용률 73% 적용: 공급면적 = 전용면적 ÷ 0.73)의 3.3㎡당 가격(전용면적 전체 거래 중위), 계약해제 제외. 시도별 자료제공 계약일자 범위가 최대 1년이라 등락률은 6개월 대 6개월로 산출했습니다. 단지는 부산 16개 구·군에서 두 구간 모두 10건 이상 거래된 곳 가운데 거래 건수가 많은 순으로 권역별 34·33·33개(100곳)를 고르고, 거래 건수가 적어 그 상위에 들지 못한 동구의 대표 단지 5곳(두 구간 각 10건 이상)을 더해 모두 105곳입니다(중구처럼 표본이 얇은 구는 구·군 보기에서 확인). 그룹 헤더 `원도심`은 중구·동구·서구·영도구입니다.</p>';
    return html + '</section>';
  }

  /* ── ② 실거래가·거래량 ─────────────────────────────────────────────── */
  /* v447 — 2006~2026 자료로 `1년·3년·5년·전체` 탭을 실제로 연다.
     자료: data/busan-marketdata-history.json (국토부 자료제공 CSV 21개 연도분 집계,
     구·군·월별 전용 80~86㎡ 매매 중위가·전체 면적 거래 건수). 처음엔 화면을 그리지 않고
     `histLoad()` 로 뒤에서 한 번 받아 둔다(44KB). */
  var P2 = [
    { k: '1y', label: '1년', n: 12 },
    { k: '3y', label: '3년', n: 36 },
    { k: '5y', label: '5년', n: 60 },
    { k: 'all', label: '전체', n: 0 }
  ];
  var HIST = null, HIST_STATE = 'idle';
  function histSeries() {
    if (!HIST) return null;
    if (ST.region === '부산 전체') return HIST.busan || null;
    return (HIST.regions || {})[ST.region] || null;
  }
  function p2Pick() {
    var k = ST.period2 || '1y';
    for (var i = 0; i < P2.length; i++) if (P2[i].k === k) return P2[i];
    return P2[0];
  }
  function histWindow() {
    var ser = histSeries();
    if (!ser || !HIST || !HIST.months || !HIST.months.length) return null;
    var P = p2Pick(), M = HIST.months, total = M.length;
    var cnt = P.n ? Math.min(P.n, total) : total;
    var s = total - cnt;
    while (s < total - 1 && ser.p[s] == null) s++;         /* 값이 없는 앞쪽 달은 자른다 */
    return { months: M.slice(s), price: (ser.p || []).slice(s), vol: (ser.n || []).slice(s), from: M[s], to: M[total - 1] };
  }
  function histLoad() {
    if (HIST_STATE === 'loading' || HIST_STATE === 'ready') return;
    HIST_STATE = 'loading';
    fetch('data/busan-marketdata-history.json?v=4481', { cache: 'force-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) {
        HIST = j; HIST_STATE = 'ready';
        if ($('sg5MarketDataBody') && $('sg5MarketDataBody').querySelector('#mdaPane') && ST.tab === 'region') renderPane();
      })
      .catch(function (e) { HIST_STATE = 'error'; try { console.warn('[v447] history', e && e.message); } catch (e2) {} });
  }
  function p2Mon(m) { return m.slice(0, 4) + '.' + m.slice(4); }
  function p2Short(m) { return m.slice(2, 4) + '.' + m.slice(4); }
  /* 거래량 막대 — 기간이 길면 분기·연으로 묶는다(한 달 1~5px 막대는 읽히지 않는다) */
  function p2Agg(months, vol) {
    var span = months.length, i;
    if (span > 90) {
      var vals = [], labels = [], full = [], idx = {};
      for (i = 0; i < months.length; i++) {
        var y = months[i].slice(0, 4);
        if (idx[y] == null) { idx[y] = vals.length; vals.push(0); labels.push(y.slice(2) + '년'); full.push(y + '년 거래'); }
        vals[idx[y]] += vol[i] || 0;
      }
      return { vals: vals, labels: labels, full: full, unit: '연간', kind: '연간' };
    }
    if (span > 36) {
      var qv = [], ql = [], qf = [], qi = {};
      for (i = 0; i < months.length; i++) {
        var key = months[i].slice(0, 4) + 'Q' + Math.ceil(Number(months[i].slice(4)) / 3);
        if (qi[key] == null) { qi[key] = qv.length; qv.push(0); ql.push(months[i].slice(2, 4) + '.Q' + Math.ceil(Number(months[i].slice(4)) / 3)); qf.push(key.slice(0, 4) + '년 ' + Math.ceil(Number(months[i].slice(4)) / 3) + '분기 거래'); }
        qv[qi[key]] += vol[i] || 0;
      }
      return { vals: qv, labels: ql, full: qf, unit: '분기', kind: '분기' };
    }
    var mv = [], ml = [], mf = [];
    for (i = 0; i < months.length; i++) {
      mv.push(vol[i] || 0);
      ml.push(span <= 13 ? monthLabel(months[i]) : p2Short(months[i]));
      mf.push(p2Mon(months[i]) + ' 거래');
    }
    return { vals: mv, labels: ml, full: mf, unit: '월별', kind: '월별' };
  }
  function s2Card() {
    var P = p2Pick();
    var tabs = '<div class="mda-tabs" role="tablist" aria-label="기간 선택">';
    P2.forEach(function (p) {
      var on = p.k === P.k;
      tabs += '<button type="button" role="tab" data-mda-p2="' + p.k + '" class="' + (on ? 'on' : '') + '" aria-selected="' + on + '">' + p.label + '</button>';
    });
    tabs += '</div>';

    var w = histWindow();
    var head = function (pill) {
      return '<div class="mda-h"><span class="mda-num">2</span><div class="mda-h-t"><h3>실거래가 추이 &amp; 거래량</h3><p>'
        + esc(ST.region) + ' · 전용 80~86㎡ 매매 중위가</p></div>' + pill + '</div>';
    };
    if (!w) {
      /* 아직 과거 자료를 못 받았거나 실패 — 1년은 기존 DATA 로 그리고, 기간 탭은 눌리게 둔다 */
      if (P.k === '1y') return s2CardLegacy(tabs);
      var msg = HIST_STATE === 'error'
        ? '과거 실거래 자료를 불러오지 못했어요. 잠시 뒤 `1년` 탭을 눌렀다 다시 시도해 주세요.'
        : '2006년부터의 실거래 자료를 불러오는 중이에요. 잠시만 기다려 주세요.';
      var h0 = '<section class="mda-card" id="mda-s2" aria-label="실거래가 추이와 거래량">';
      h0 += head('<span class="mda-pill blue">' + P.label + '</span>') + tabs;
      h0 += '<p class="mda-note" id="mdaP2Load">' + msg + '</p>';
      return h0 + '</section>';
    }

    var vals = [], labels = [], full = [], i;
    var lbl = function (m) {                       /* 3년 넘으면 연도만 — '06.01' 11개는 서로 겹친다 */
      if (w.months.length <= 13) return monthLabel(m);
      if (w.months.length > 90) return m.slice(2, 4);
      return p2Short(m);
    };
    for (i = 0; i < w.months.length; i++) {
      vals.push(w.price[i] == null ? null : w.price[i] / 10000);
      labels.push(lbl(w.months[i]));
      full.push(p2Mon(w.months[i]) + (w.price[i] == null ? ' · 표본 부족' : ' · 거래 ' + nfmt(w.vol[i]) + '건'));
    }
    /* 값이 없는 달(null)은 빼고 그린다 — 중간 결측은 없지만 앞쪽은 잘랐다 */
    var pv = [], pl = [], pf = [], pmonths = [];
    for (i = 0; i < vals.length; i++) {
      if (vals[i] == null) continue;
      pv.push(vals[i]); pl.push(labels[i]); pf.push(full[i]); pmonths.push(w.months[i]);
    }
    var lastP = pv.length ? pv[pv.length - 1] : null;
    var lastM = pmonths.length ? pmonths[pmonths.length - 1] : null;
    var firstP = pv.length ? pv[0] : null;
    var pmean = pv.length ? mean(pv) : null;
    var voltotal = w.vol.reduce(function (a, b) { return a + (b || 0); }, 0);
    var chg = (firstP && lastP) ? (lastP - firstP) / firstP * 100 : null;

    var html = '<section class="mda-card" id="mda-s2" aria-label="실거래가 추이와 거래량">';
    html += head('<span class="mda-pill blue">' + (lastM ? p2Mon(lastM) + ' · ' + eok(lastP) : '확인 중') + '</span>');
    html += '<div class="mda-kpis k4">'
      + '<div class="mda-kpi"><small>최근 84㎡ 중위가</small><b>' + (lastP ? eok(lastP) : '—') + '</b><em>' + (lastM ? p2Mon(lastM) + ' · 거래 ' + nfmt(w.vol[pmonths.length ? w.months.indexOf(lastM) : 0]) + '건' : '') + '</em></div>'
      + '<div class="mda-kpi"><small>' + P.label + ' 평균</small><b>' + (pmean ? eok(pmean) : '—') + '</b><em>' + (pmonths.length ? p2Mon(pmonths[0]) + '~' + p2Mon(pmonths[pmonths.length - 1]) : '') + '</em></div>'
      + '<div class="mda-kpi"><small>기간 거래</small><b>' + nfmt(voltotal) + '<span style="font-size:13px;font-weight:700">건</span></b><em>전체 면적 · 계약해제 제외</em></div>'
      + '<div class="mda-kpi"><small>' + P.label + ' 등락</small><b style="color:' + (chg == null ? 'var(--mda-ink)' : chg >= 0 ? 'var(--mda-red)' : 'var(--mda-blue)') + '">' + (chg == null ? '—' : sgn(chg) + '%') + '</b><em>' + (chg == null ? '' : eok(firstP) + ' → ' + eok(lastP)) + '</em></div></div>';
    html += tabs;

    if (pv.length >= 2) {
      /* 라벨 하나가 들어갈 폭(글자수×6.2+22)만큼 벌어진 칸마다 표시 */
      var xe = Math.max(1, Math.ceil((String(pl[pl.length - 1] || '').length * 6.2 + 22) / Math.max(1, (CW - 42) / Math.max(1, pv.length - 1))));
      html += lineChart({
        id: 'p2price', vals: pv, labels: pl, h: 196, color: 'var(--mda-blue)', capsule: eok(lastP),
        fmtY: function (v) { return v.toFixed(1); }, fmtTip: function (v) { return (Math.round(v * 100) / 100) + '억'; },
        tipHTML: function (k) { return '<b>' + pv[k].toFixed(2) + '억</b><i>' + pf[k] + '</i>'; },
        xevery: xe, pad: 0.18, fillA: '.30',
        aria: p2Mon(pmonths[0]) + '~' + p2Mon(lastM) + ' 84㎡ 매매 중위가 추이, ' + pv[0].toFixed(2) + '억에서 ' + lastP.toFixed(2) + '억'
      });
    } else {
      html += '<p class="mda-note">이 지역은 84㎡ 매매 표본이 적어 추이를 그리지 않습니다.</p>';
    }
    var V = p2Agg(w.months, w.vol);
    var maxLbl = 0;
    for (i = 0; i < V.labels.length; i++) maxLbl = Math.max(maxLbl, String(V.labels[i]).length);
    var slotPx = Math.max(1, (CW - 44) / Math.max(1, V.vals.length));
    var vskip = Math.max(1, Math.ceil((maxLbl * 6.2 + 16) / slotPx));
    html += '<div class="mda-sub"><i style="background:var(--mda-indigo)"></i>' + V.kind + ' 매매 거래 건수</div>';
    html += barChart({
      id: 'p2vol', vals: V.vals, labels: V.labels, fullLabels: V.full, h: 150, mean: null, single: 'mint', xskip: vskip,
      unit: '건', fmtTip: function (v) { return nfmt(v) + '건'; },
      aria: ST.region + ' ' + V.kind + ' 매매 거래 건수 ' + p2Mon(w.from) + '~' + p2Mon(w.to)
    });
    html += '<p class="mda-note">차트를 <b>짚거나 옆으로 끌면</b> 그 달의 값이 위에 뜹니다. 기간 탭은 국토교통부 실거래 자료로 <b>1년·3년·5년·전체(2006~)</b>를 모두 열었습니다'
      + (V.kind === '월별' ? '' : '. 기간이 길어 거래량 막대는 ' + V.kind + '으로 묶었습니다') + '.</p>';
    html += '<p class="mda-src">출처 · 국토교통부 실거래가 공개시스템 자료제공 CSV(아파트 매매, 부산광역시, 계약일 2006-01-01~2026-12-17, 2026-12-17 내려받음). 2026.12는 17일까지 계약분이라 뺐습니다. 중위가는 그 달 전용 80~86㎡ 거래가 5건 이상일 때만 표시하고, 거래 건수는 전용면적 전체·계약해제 제외입니다.</p>';
    return html + '</section>';
  }

  /* 과거 자료를 받기 전의 1년 화면 — 기존 busan-marketdata.json 월별 값 그대로 */
  function s2CardLegacy(tabs) {
    var r = regionObj(); if (!r) return '';
    var mo = r.monthly || [];
    var lat = latestOfmonthly(mo);
    var vals = [], labels = [], full = [], vols = [], vollb = [], volfull = [];
    mo.forEach(function (d) {
      vollb.push(monthLabel(d.m)); vols.push(d.n || 0); volfull.push('2026.' + d.m.slice(4) + ' 거래');
      if (d.med84 != null) { vals.push(d.med84); labels.push(monthLabel(d.m)); full.push('2026.' + d.m.slice(4) + ' · 거래 ' + nfmt(d.n) + '건'); }
    });
    var html = '<section class="mda-card" id="mda-s2" aria-label="실거래가 추이와 거래량">';
    html += '<div class="mda-h"><span class="mda-num">2</span><div class="mda-h-t"><h3>실거래가 추이 &amp; 거래량</h3><p>' + esc(ST.region) + ' · 전용 80~86㎡ 매매 중위가</p></div>'
      + '<span class="mda-pill blue">' + (lat ? '2026.' + lat.m.slice(4) + ' · ' + eok(lat.med84) : '확인 중') + '</span></div>';
    html += tabs;
    if (vals.length >= 2) {
      html += lineChart({
        id: 'p2price', vals: vals, labels: labels, h: 196, color: 'var(--mda-blue)', capsule: eok(vals[vals.length - 1]),
        fmtY: function (v) { return v.toFixed(1); }, fmtTip: function (v) { return (Math.round(v * 100) / 100) + '억'; },
        tipHTML: function (i) { return '<b>' + vals[i].toFixed(2) + '억</b><i>' + full[i] + '</i>'; },
        xevery: 2, pad: 0.22, fillA: '.30',
        aria: '2026년 1~11월 84㎡ 매매 중위가 추이'
      });
    }
    html += barChart({
      id: 'p2vol', vals: vols, labels: vollb, fullLabels: volfull, h: 150, mean: null, single: 'mint', xskip: 2,
      unit: '건', fmtTip: function (v) { return nfmt(v) + '건'; }, aria: '2026년 1~11월 월별 매매 거래 건수'
    });
    return html + '</section>';
  }

  /* ── ③ 전세가율 · K-HAI (Apple Health식 비교 바) ───────────────────── */
  function khaiHtml() {
    var b = KHAI.busan, nt = KHAI.nation;
    var bl = b[b.length - 1], nl = nt[nt.length - 1], d = nl - bl;
    function row(name, arr, color) {
      var v = arr[arr.length - 1], w = clamp(v, 0, 100);
      var spark = '';
      var sw = 46, sh = 16, n = arr.length, dsp = '', i, cx, cy;
      var mnS = Math.min.apply(null, arr), mxS = Math.max.apply(null, arr), spS = (mxS - mnS) || 1;
      for (i = 0; i < n; i++) {
        cx = (n === 1 ? sw / 2 : i / (n - 1) * sw);
        cy = sh - 3 - (arr[i] - mnS) / spS * (sh - 6);
        dsp += (i ? 'L' : 'M') + cx.toFixed(1) + ' ' + cy.toFixed(1);
        spark += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + (i === n - 1 ? 2.6 : 1.6) + '" fill="' + color + '"/>';
      }
      spark = '<path d="' + dsp + '" fill="none" stroke="' + color + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>' + spark;
      return '<div class="mda-hh-row"><div class="mda-hh-top"><span class="mda-hh-n">' + name + '</span>'
        + '<svg class="mda-hh-spark" viewBox="0 0 ' + sw + ' ' + sh + '" width="' + sw + '" height="' + sh + '" aria-hidden="true">' + spark + '</svg>'
        + '<b class="mda-hh-v">' + f1(v) + '</b></div>'
        + '<div class="mda-hh-track"><span class="mda-hh-fill" style="width:' + w.toFixed(1) + '%;background:linear-gradient(90deg,' + color + ',var(--mda-blue))"></span></div></div>';
    }
    return '<div class="mda-hh"><div class="mda-hh-h"><b>부산 vs 전국</b><span>2026 2Q · 한국주택금융공사</span></div>'
      + row('부산', b, 'var(--mda-mint)') + row('전국', nt, 'var(--mda-indigo)')
      + '<div class="mda-hh-foot"><span>100 = 적정 부담(소득의 약 25%)</span><span class="mda-hh-diff">부산이 전국보다 ' + f1(Math.abs(d)) + (d >= 0 ? ' 낮음' : ' 높음') + '</span></div></div>';
  }
  function s3Card() {
    var r = regionObj(); if (!r) return '';
    var je = r.jeonse || [], jl = je.length ? je[je.length - 1] : null;
    var vals = je.map(function (d) { return d.rate; }), labs = je.map(function (d) { return monthLabel(d.m); });
    var full = je.map(function (d) { return '2026.' + d.m.slice(4) + ' · 전세 ' + d.jeonse + '억 / 매매 ' + d.sale + '억'; });
    var pill = jl == null ? '<span class="mda-pill blue">확인 중</span>'
      : jl.rate >= 70 ? '<span class="mda-pill warn">유의 · ' + f1(jl.rate) + '%</span>'
        : jl.rate > 60 ? '<span class="mda-pill blue">보통 · ' + f1(jl.rate) + '%</span>'
          : '<span class="mda-pill ok">좋음 · ' + f1(jl.rate) + '%</span>';
    var html = '<section class="mda-card" id="mda-s3" aria-label="전세가율과 주택구매력지수">';
    html += '<div class="mda-h"><span class="mda-num mint">3</span><div class="mda-h-t"><h3>전세가율 · 주택구매력지수</h3><p>' + esc(ST.region) + ' 전세 보증금 중위 ÷ 같은 달 매매가 중위</p></div>' + pill + '</div>';
    if (je.length >= 2) {
      var lo = Math.min(50, Math.floor(Math.min.apply(null, vals) - 4)), hi = Math.max(78, Math.ceil(Math.max.apply(null, vals) + 3));
      if (hi - lo < 20) hi = lo + 20;
      html += lineChart({
        id: 'p3jeonse', vals: vals, labels: labs, h: 210, color: 'var(--mda-indigo)', domain: [lo, hi], ticks: 3,
        bands: [
          { from: lo, to: 60, fill: 'var(--mda-bandok)', label: '좋음 · 60% 이하', ink: 'var(--mda-green)', labelAt: 'bottom', align: 'right' },
          { from: Math.min(70, hi), to: hi, fill: 'var(--mda-bandwarn)', label: '유의 · 70% 이상', ink: 'var(--mda-red)', labelAt: 'top', align: 'left' }
        ],
        mean: mean(vals), meanLabel: '평균 ' + yi(mean(vals)) + '%', meanX: 'left',
        fmtY: function (v) { return Math.round(v) + '%'; }, fmtTip: function (v) { return v.toFixed(1) + '%'; },
        tipHTML: function (i) { return '<b>' + vals[i].toFixed(1) + '%</b><i>' + full[i] + '</i>'; },
        xevery: 2, capsule: yi(vals.length ? vals[vals.length - 1] : 0) + '%', fillA: '.20',
        aria: '월별 전세가율 추이'
      });
    } else {
      html += '<p class="mda-note">이 지역은 전세 실거래 표본이 적어 전세가율을 그리지 않습니다.</p>';
    }
    html += '<p class="mda-note"><b>좋음(민트) 60% 이하 · 유의(코랄) 70% 이상</b>은 화면 설명을 돕기 위한 참고 기준이며, 점선은 최근 11개월 평균입니다. 전세·매매는 같은 집을 짝지은 값이 아니라 같은 달의 서로 다른 거래 중위값이고, 중개·직거래를 모두 포함합니다.</p>';
    html += '<div class="mda-sub"><i style="background:var(--mda-orange)"></i>주택구매력지수(K-HAI)</div>';
    html += khaiHtml();
    html += '<p class="mda-note"><b>K-HAI</b>는 중위소득 가구가 중위가격 주택을 표준대출(20년·DTI 25.7%·LTV 47.9%)로 살 때 상환부담이 적정 수준(소득의 약 25%)의 몇 %인지 보여 줍니다. 100이면 적정 부담이며 낮을수록 부담이 적습니다. <b>저평가(전세/소득 대비) 지표는 구·군·월별 공개 공식 통계가 확인되지 않아 그리지 않고, 시·도 단위 공표치인 K-HAI로 대신했습니다.</b></p>';
    html += '<p class="mda-src">출처 · 국토교통부 실거래가 공개시스템(아파트 전월세, 전세만, 계약일 2025-12-18~2026-12-17) · 한국주택금융공사 주택금융통계시스템 주택구입부담지수(2026.11.04 공개분까지). K-HAI는 부산·전국 시도 단위만 공표됩니다.</p>';
    return html + '</section>';
  }

  /* ── ④ 수요·입주물량 & 미분양 (v492 — v491.1 구역 「수요 · 입주 물량」 섹션을 이 카드로 통합) ── */
  /* v476 — 사용자가 고른 B안(iOS 틸 민트 & 웜 앰버 + 1안 라이트 카드 + 3안 가로 비율 막대).
     · 입주량: 5개년 평균 이상 소프트 앰버(#FFD08C→#FFB84D), 미만 블루 그레이(#E7ECF3→#D9E0EB)
     · 미분양: 준공 전(아래) 틸 민트 #32ADE6→#00C7BE · 준공 후(위) 웜 앰버 #FFB340→#FF9500 스택 막대
       조각 사이 1.5px 흰 구분선 · 최근 월 슬롯 옅은 민트 하이라이트 · 연한 점선 평균선 + 미니멀 캡슐
     · 하단 요약: 2026.10 전체 미분양 + 둥근 캡슐 가로 비율 막대(61.5% : 38.5%) + 좌우 수치
     색은 모두 CSS 변수라 라이트/다크 전환이 다시 그리기 없이 즉시 따라온다. ── */
  function u4TopRound(x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h));
    return 'M' + x.toFixed(1) + ',' + (y + h).toFixed(1) + ' V' + (y + r).toFixed(1)
      + ' Q' + x.toFixed(1) + ',' + y.toFixed(1) + ' ' + (x + r).toFixed(1) + ',' + y.toFixed(1)
      + ' H' + (x + w - r).toFixed(1) + ' Q' + (x + w).toFixed(1) + ',' + y.toFixed(1) + ' ' + (x + w).toFixed(1) + ',' + (y + r).toFixed(1)
      + ' V' + (y + h).toFixed(1) + ' Z';
  }
  function u4BotRound(x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h));
    return 'M' + x.toFixed(1) + ',' + y.toFixed(1) + ' H' + (x + w).toFixed(1)
      + ' V' + (y + h - r).toFixed(1) + ' Q' + (x + w).toFixed(1) + ',' + (y + h).toFixed(1) + ' ' + (x + w - r).toFixed(1) + ',' + (y + h).toFixed(1)
      + ' H' + (x + r).toFixed(1) + ' Q' + x.toFixed(1) + ',' + (y + h).toFixed(1) + ' ' + x.toFixed(1) + ',' + (y + h - r).toFixed(1) + ' Z';
  }
  /* 문자열 폭 어림 — SVG 캡슐 폭을 재기 전에 그린다(한글 0.98em · 숫자 0.6em · 공백 0.32em) */
  function u4TextW(str, fs) {
    var w = 0, s = String(str), i, c;
    for (i = 0; i < s.length; i++) {
      c = s.charCodeAt(i);
      if (c >= 0xAC00 && c <= 0xD7A3) w += fs * 0.98;
      else if (c >= 48 && c <= 57) w += fs * 0.6;
      else if (c === 32) w += fs * 0.32;
      else w += fs * 0.42;
    }
    return w;
  }
  function u4MeanPill(right, top, label) {
    var fs = 9.5, padX = 7, h = 16;
    var w = u4TextW(label, fs) + padX * 2;
    var x = Math.max(2, right - w);
    return '<rect x="' + x.toFixed(1) + '" y="' + top.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h + '" rx="' + (h / 2) + '" fill="var(--u4-pill-bg)"/>'
      + '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (top + 11.4).toFixed(1) + '" text-anchor="middle" font-size="' + fs + '" font-weight="700" fill="var(--u4-pill-fg)" style="font-variant-numeric:tabular-nums">' + esc(label) + '</text>';
  }
  function u4MoveChart(vals, years, meanVal, isGJ) {
    var id = 'p4move', W = CW, H = 190;
    var L = 4, R = 4, T = 18, B = 20, n = vals.length;
    var mx = (Math.max.apply(null, vals) || 1) * 1.10;
    var plotH = H - T - B, slot = (W - L - R) / n, bw = Math.max(12, Math.min(34, slot * 0.40));
    var yMean = T + (1 - meanVal / mx) * plotH, gid = uid(), i;
    var s = '<defs>'
      + '<linearGradient id="' + gid + 'hi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--u4-m1)"/><stop offset="1" stop-color="var(--u4-m2)"/></linearGradient>'
      + '<linearGradient id="' + gid + 'lo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--u4-mb1)"/><stop offset="1" stop-color="var(--u4-mb2)"/></linearGradient>'
      + '</defs>';
    s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + (H - B + 0.5) + '" y2="' + (H - B + 0.5) + '" stroke="var(--mda-line)" stroke-width="1"/>';
    s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + yMean.toFixed(1) + '" y2="' + yMean.toFixed(1) + '" stroke="var(--u4-mean)" stroke-width="1.2" stroke-dasharray="2 4"/>';
    var xs = [], ys = [], items = [];
    for (i = 0; i < n; i++) {
      var v = vals[i], cx = L + slot * (i + 0.5);
      var h = Math.max(3, v / mx * plotH), r = Math.min(8, h), y = H - B - h, x = cx - bw / 2;
      var above = v >= meanVal;
      s += '<path d="' + u4TopRound(x, y, bw, h, r) + '" fill="url(#' + gid + (above ? 'hi' : 'lo') + ')"/>';
      s += '<text x="' + cx.toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--mda-ink2)" style="font-variant-numeric:tabular-nums">' + nfmt(v) + '</text>';
      s += '<text x="' + cx.toFixed(1) + '" y="' + (H - 5) + '" text-anchor="middle" font-size="10" font-weight="600" fill="var(--mda-ink2)">' + years[i] + '</text>';
      xs.push(cx); ys.push(y);
      items.push({ html: '<b>' + nfmt(v) + '세대</b><i>' + years[i] + '년' + (isGJ ? ' · 금정구' : '') + ' · 5개년 평균 ' + (above ? '이상' : '미만') + '</i>' });
    }
    s += u4MeanPill(W - R, yMean - 23, '평균 ' + nfmt(meanVal));
    SER[id] = { xs: xs, ys: ys, items: items, w: W, h: H, plot: { l: L, r: W - R, t: T, b: H - B } };
    return chartBox(id, s, H, (isGJ ? '금정구' : '부산') + ' 연간 입주예정물량 ' + years.join(', ') + '년', 'var(--u4-m2)');
  }
  function u4UnsoldChart(arr, meanVal) {
    var id = 'p4unsold', W = CW, H = 268;
    /* v532 · 오른쪽 여백 R=44 — 마지막 x축 라벨(26.10)이 화면 오른쪽 고정 ‘맨 위로’ 버튼 밑에
       깔리지 않도록 차트 끝을 안쪽으로 들인다(390·360 실측 겹침 0px). */
    var L = 4, R = 44, T = 14, B = 20, n = arr.length;
    var mx = (Math.max.apply(null, arr.map(function (d) { return d.v; })) || 1) * 1.09;
    var plotH = H - T - B, slot = (W - L - R) / n, bw = Math.max(12, Math.min(20, slot * 0.62));
    var yMean = T + (1 - meanVal / mx) * plotH, gid = uid(), GAP = 1.5;
    var s = '<defs>'
      + '<linearGradient id="' + gid + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--u4-b1)"/><stop offset="1" stop-color="var(--u4-b2)"/></linearGradient>'
      + '<linearGradient id="' + gid + 'a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--u4-a1)"/><stop offset="1" stop-color="var(--u4-a2)"/></linearGradient>'
      + '</defs>';
    /* 최근 월 슬롯 하이라이트 밴드 */
    s += '<rect x="' + (L + slot * (n - 1) + 2).toFixed(1) + '" y="' + (T - 4) + '" width="' + (slot - 4).toFixed(1) + '" height="' + (plotH + 4) + '" rx="9" fill="var(--u4-hl)"/>';
    var xs = [], ys = [], items = [];
    arr.forEach(function (d, i) {
      var cx = L + slot * (i + 0.5);
      var totalH = d.v / mx * plotH, afterH = d.after / mx * plotH;
      var yTop = T + plotH - totalH, yBot = T + plotH, x = cx - bw / 2;
      var seam = yTop + afterH;
      var aH = Math.max(2, afterH - GAP / 2);
      var by = seam + GAP / 2, bH = Math.max(2, yBot - by);
      var before = d.v - d.after;
      s += '<path d="' + u4TopRound(x, yTop, bw, aH, 6) + '" fill="url(#' + gid + 'a)"/>';
      s += '<path d="' + u4BotRound(x, by, bw, bH, 6) + '" fill="url(#' + gid + 'b)"/>';
      s += '<rect x="' + x.toFixed(1) + '" y="' + (seam - GAP / 2).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + GAP + '" fill="var(--u4-seam)"/>';
      if (i === 0 || i === 2 || i === 4 || i === 6 || i === 8 || i === n - 1) {
        s += '<text x="' + cx.toFixed(1) + '" y="' + (H - 5) + '" text-anchor="middle" font-size="10.5" font-weight="' + (i === n - 1 ? '800' : '600') + '" fill="' + (i === n - 1 ? 'var(--mda-ink)' : 'var(--mda-ink2)') + '">' + mmLabel(d.m) + '</text>';
      }
      xs.push(cx); ys.push(yTop);
      items.push({ html: '<b>' + nfmt(d.v) + '호</b><i>' + d.m.replace('-', '.') + ' · 준공 전 ' + nfmt(before) + '호 · 준공 후 ' + nfmt(d.after) + '호 (' + (d.after / d.v * 100).toFixed(1) + '%)</i>' });
    });
    s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + yMean.toFixed(1) + '" y2="' + yMean.toFixed(1) + '" stroke="var(--u4-mean)" stroke-width="1.2" stroke-dasharray="2 4"/>';
    s += u4MeanPill(W - R, yMean - 23, '평균 ' + nfmt(meanVal));
    SER[id] = { xs: xs, ys: ys, items: items, w: W, h: H, plot: { l: L, r: W - R, t: T, b: H - B } };
    return chartBox(id, s, H, '부산 미분양 주택 월별 추이 2025.11~2026.10 준공 전·준공 후', 'var(--u4-b2)');
  }
  /* 하단 요약 · 3안 가로 비율 막대그래프 — 값은 SUPPLY.unsold 에서 직접 계산 */
  function u4Summary() {
    var arr = SUPPLY.unsold, last = arr[arr.length - 1];
    var before = last.v - last.after, bp = (before / last.v * 100).toFixed(1), ap = (last.after / last.v * 100).toFixed(1);
    var asOf = last.m.replace('-', '.');
    return '<div class="mda-u4sum">'
      + '<div class="mda-u4sum-top"><span class="mda-u4sum-k">' + asOf + ' 전체 미분양</span><span class="mda-u4sum-v">' + nfmt(last.v) + '<small>호</small></span></div>'
      + '<div class="mda-u4bar" role="img" aria-label="준공 전 ' + bp + '%, 준공 후 ' + ap + '%"><i class="rb-b" style="flex:' + bp + ' 1 0"></i><i class="rb-a" style="flex:' + ap + ' 1 0"></i></div>'
      + '<div class="mda-u4sum-lbl">'
      + '<span><i class="mda-u4sw sw-b"></i>준공 전 <b>' + nfmt(before) + '호</b> <em class="p-b">· ' + bp + '%</em></span>'
      + '<span><i class="mda-u4sw sw-a"></i>준공 후(악성) <b>' + nfmt(last.after) + '호</b> <em class="p-a">· ' + ap + '%</em></span>'
      + '</div></div>';
  }
  function s4Card() {
    var isGJ = ST.region === '금정구';
    var mv = isGJ ? SUPPLY.moveGeumjeong : SUPPLY.moveBusan;
    var mvMean = mean(mv), un = SUPPLY.unsold.map(function (d) { return d.v; }), unMean = mean(un);
    var last = SUPPLY.unsold[SUPPLY.unsold.length - 1];
    var asOf = last.m.replace('-', '.');
    var html = '<section class="mda-card mda-u4" id="mda-s4" aria-label="수요·입주물량과 미분양">';
    html += '<div class="mda-h"><span class="mda-num u4b">4</span><div class="mda-h-t"><h3>수요·입주물량 &amp; 미분양 추이</h3><p>' + (isGJ ? '금정구 입주량 · 부산 미분양' : '부산 전체 입주예정물량 · 미분양') + '</p></div><span class="mda-pill u4b">' + asOf + '</span></div>';
    /* ① 연간 입주량 — 소프트 앰버(평균 이상) / 블루 그레이(미만) */
    html += '<div class="mda-u4row"><div class="mda-u4lab"><i class="mda-u4dot"></i>' + (isGJ ? '금정구' : '부산') + ' 연간 입주량 <span class="unit">(세대)</span></div><span class="mda-u4right">' + SUPPLY.moveYears[0] + '–' + SUPPLY.moveYears[SUPPLY.moveYears.length - 1] + '</span></div>';
    html += u4MoveChart(mv, SUPPLY.moveYears.map(String), mvMean, isGJ);
    html += '<div class="mda-u4hr"></div>';
    /* ② 부산 미분양 주택 — 준공 전(틸 민트)·준공 후(웜 앰버) 스택 막대 */
    html += '<div class="mda-u4row"><div class="mda-u4lab"><span class="mda-u4sdot"><i class="sb"></i><i class="sa"></i></span>부산 미분양 주택 <span class="unit">(호)</span></div><span class="mda-u4right">월별 · 최근 12개월</span></div>';
    html += '<div class="mda-u4leg"><span><i class="mda-u4sw sw-b"></i>준공 전 미분양</span><span><i class="mda-u4sw sw-a"></i>준공 후(악성) 미분양</span></div>';
    html += u4UnsoldChart(SUPPLY.unsold, unMean);
    html += u4Summary();
    html += '<p class="mda-note">입주량 막대는 5개년 평균(' + nfmt(mvMean) + '세대) 이상이면 강조색, 미만이면 옅게 표시했습니다. <b>준공 전 미분양 = 전체 미분양 − 준공 후(공사완료 후) 미분양</b>이며, 미분양 막대의 점선은 최근 12개월 전체 미분양 평균(' + nfmt(unMean) + '호)입니다. 2026년 입주량은 예정, 2029년은 확인된 일정 기준입니다.' + (isGJ ? ' 미분양은 구·군별 공개 자료가 없어 부산 전체 값입니다.' : ' 입주량·미분양은 구·군별 공개 시계열이 없어 부산 전체 값입니다.') + '</p>';
    html += '<p class="mda-src">출처 · 국토교통부 미분양주택현황보고·공사완료후 미분양현황(통계누리·KOSIS, 2026.10 기준, 2026-12-03 갱신) · 청약홈·한국부동산원 입주예정물량 공개 자료.</p>';
    return html + '</section>';
  }

  /* ── 경제지표 ⑤⑥ ───────────────────────────────────────────────────── */
  function econArrays() {
    var idx = 0;
    if (ST.period === '5y') idx = ECON.years.length - 6;
    var cap = ECON.cap.slice(idx), m2 = ECON.m2.slice(idx), gdp = ECON.gdp.slice(idx), labels = ECON.labels.slice(idx);
    return {
      cap: cap, m2: m2, gdp: gdp, labels: labels,
      rM2: cap.map(function (c, i) { return c / m2[i] * 100; }),
      rGdp: cap.map(function (c, i) { return c / gdp[i] * 100; })
    };
  }
  function econCard(kind, A) {
    var isM2 = kind === 'm2', ratios = isM2 ? A.rM2 : A.rGdp, other = isM2 ? A.m2 : A.gdp;
    var last = ratios.length - 1, m = mean(ratios), sd = std(ratios);
    var title = isM2 ? '통화량(M2) 대비 아파트 시가총액' : 'GDP 대비 아파트 시가총액';
    var sub = isM2 ? '전국 아파트 시가총액(추정) ÷ M2 평잔 × 100' : '전국 아파트 시가총액(추정) ÷ 명목 GDP × 100';
    var otherName = isM2 ? 'M2' : 'GDP';
    var col = isM2 ? 'var(--mda-blue)' : 'var(--mda-indigo)';
    var pillCls = ratios[last] >= m + sd * 0.5 ? 'warn' : ratios[last] <= m - sd * 0.5 ? 'ok' : 'blue';
    var pillTxt = (ratios[last] >= m + sd * 0.5 ? '유의 ' : ratios[last] <= m - sd * 0.5 ? '좋음 ' : '보통 ') + yi(ratios[last]) + '%';
    var lo = Math.max(0, Math.floor((Math.min.apply(null, ratios) - sd) / 10) * 10);
    var hi = Math.ceil((Math.max.apply(null, ratios) + sd * 0.4) / 10) * 10;
    var html = '<section class="mda-card" id="mda-' + kind + '" aria-label="' + esc(title) + '">';
    html += '<div class="mda-amb" aria-hidden="true"></div>';
    html += '<div class="mda-h"><span class="mda-num ' + (isM2 ? '' : 'indigo') + '">' + (isM2 ? '5' : '6') + '</span><div class="mda-h-t"><h3>' + title + '</h3><p>' + sub + '</p></div><span class="mda-pill ' + pillCls + '">' + pillTxt + '</span></div>';
    html += '<div class="mda-glassrow">'
      + '<div class="mda-glass"><small>아파트 시가총액</small><b>' + jo(A.cap[last]) + '조</b><em>' + ECON.lastLabel + ' 추정</em></div>'
      + '<div class="mda-glass"><small>' + otherName + (isM2 ? ' 평잔' : ' (명목)') + '</small><b>' + jo(other[last]) + '조</b><em>' + (isM2 ? '계절조정' : '최근 4분기 합') + '</em></div>'
      + '<div class="mda-glass"><small>비율</small><b>' + yi(ratios[last]) + '%</b><em>평균 ' + yi(m) + '%</em></div></div>';
    html += lineChart({
      id: 'p' + kind + 'ratio', vals: ratios, labels: A.labels, h: 218, color: col, domain: [lo, hi], ticks: 3,
      bands: [
        { from: lo, to: m - sd * 0.5, fill: 'var(--mda-bandok)', label: '좋음 구간', ink: 'var(--mda-green)', labelAt: 'bottom', align: 'right' },
        { from: m + sd * 0.5, to: hi, fill: 'var(--mda-bandwarn)', label: '유의 구간', ink: 'var(--mda-red)', labelAt: 'top', align: 'left' }
      ],
      mean: m, meanLabel: '평균 ' + yi(m) + '%', meanX: 'left',
      fmtY: function (v) { return Math.round(v) + '%'; }, fmtTip: function (v) { return yi(v) + '%'; },
      tipHTML: function (i) {
        return '<b>' + yi(ratios[i]) + '%</b><i>' + esc(A.labels[i]) + ' · 시총 ' + jo(A.cap[i]) + '조 / ' + otherName + ' ' + jo(other[i]) + '조</i>';
      },
      xevery: ratios.length > 8 ? 3 : 1, capsule: yi(ratios[last]) + '%', fillA: '.26',
      aria: title + ' 2026년 ' + yi(ratios[last]) + '%'
    });
    html += '<div class="mda-sub"><i style="background:var(--mda-orange)"></i>시가총액 vs ' + otherName + ' (조원)</div>';
    html += dualChart({
      id: 'p' + kind + 'dual', labels: A.labels, h: 196,
      series: [{ vals: A.cap, color: 'var(--mda-orange)' }, { vals: other, color: col }],
      tipHTML: function (i) {
        return '<b>' + jo(A.cap[i]) + '조</b><i>' + esc(A.labels[i]) + ' · ' + otherName + ' ' + jo(other[i]) + '조</i>';
      },
      aria: '아파트 시가총액과 ' + otherName + ' 비교'
    });
    html += '<div class="mda-legend"><span><i style="background:var(--mda-orange)"></i>아파트 시가총액</span><span><i style="background:' + col + '"></i>' + otherName + '</span></div>';
    return html + '</section>';
  }

  /* ── 경제지표 탭 ────────────────────────────────────────────────────── */
  function econPane() {
    var A = econArrays();
    var h = '<div class="mda-tabs" role="tablist" aria-label="경제지표 기간 선택">'
      + '<button type="button" role="tab" data-mda-period="5y" class="' + (ST.period === '5y' ? 'on' : '') + '" aria-selected="' + (ST.period === '5y') + '">최근 5년</button>'
      + '<button type="button" role="tab" data-mda-period="all" class="' + (ST.period === 'all' ? 'on' : '') + '" aria-selected="' + (ST.period === 'all') + '">전체 (2014~2026)</button></div>';
    h += econCard('m2', A);
    h += econCard('gdp', A);
    return h;
  }

  /* ── 상단 컨트롤 ────────────────────────────────────────────────────── */
  function shellHtml() {
    var h = '<div class="mda-wrap">';
    h += '<div class="mda-top">'
      + '<div class="mda-seg" id="mdaSeg" data-i="0" role="tablist" aria-label="데이터 분석 구분"><span class="ind" aria-hidden="true"></span>'
      + '<button type="button" role="tab" data-mda-tab="region" class="on" aria-selected="true">지역분석</button>'
      + '<button type="button" role="tab" data-mda-tab="econ" aria-selected="false">경제지표</button></div>'
      + '<div class="mda-regrow" id="mdaRegRow">'
      + '<button type="button" class="mda-regbtn" id="mdaRegionBtn" aria-haspopup="dialog"><span id="mdaRegionTxt">부산 전체</span><i>▾</i></button>'
      + '<div class="mda-quick" role="group" aria-label="자주 보는 지역">'
      + QUICK.map(function (q) { return '<button type="button" data-mda-region="' + esc(q) + '">' + esc(q) + '</button>'; }).join('')
      + '</div></div>'
      + '<div class="mda-anchors" id="mdaAnchors1" role="group" aria-label="빠른 이동">'
      + '<button type="button" data-mda-anchor="mda-s1">부산 부동산 히트맵</button>'
      + '<button type="button" data-mda-anchor="mda-s2">실거래/가격</button>'
      + '<button type="button" data-mda-anchor="mda-s3">전세가율</button>'
      + '<button type="button" data-mda-anchor="mda-s4">수요·입주물량</button></div>'
      + '<div class="mda-anchors" id="mdaAnchors2" role="group" aria-label="빠른 이동" hidden>'
      + '<button type="button" data-mda-anchor="mda-m2">통화량 대비</button>'
      + '<button type="button" data-mda-anchor="mda-gdp">GDP 대비</button></div>'
      + '</div>';
    h += '<div class="mda-pane" id="mdaPane"></div>';
    h += '<div class="mda-share">'
      + '<button type="button" class="kk-btn" id="mdaShareBtn"><svg class="kk-ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-kakao"></use></svg>카톡으로 공유</button>'
      + '<button type="button" class="ghost" id="mdaSaveBtn">이미지 저장</button>'
      + '<div class="mda-msg" id="mdaMsg" role="status" aria-live="polite"></div></div>';
    h += '</div>';
    return h;
  }
  function syncTop() {
    var host = $('sg5MarketDataBody');
    var root = host || D;
    var seg = root.querySelector('#mdaSeg');
    if (seg) {
      seg.setAttribute('data-i', ST.tab === 'econ' ? '1' : '0');
      var bs = seg.querySelectorAll('button');
      for (var i = 0; i < bs.length; i++) {
        var on = bs[i].getAttribute('data-mda-tab') === ST.tab;
        bs[i].classList.toggle('on', on);
        bs[i].setAttribute('aria-selected', on ? 'true' : 'false');
      }
    }
    var rr = root.querySelector('#mdaRegRow'), a1 = root.querySelector('#mdaAnchors1'), a2 = root.querySelector('#mdaAnchors2');
    if (rr) rr.hidden = ST.tab === 'econ';
    if (a1) a1.hidden = ST.tab === 'econ';
    if (a2) a2.hidden = ST.tab !== 'econ';
    var t = root.querySelector('#mdaRegionTxt'); if (t) t.textContent = ST.region;
    var qs = root.querySelectorAll('#mdaRegRow .mda-quick button');
    for (var j = 0; j < qs.length; j++) qs[j].classList.toggle('on', qs[j].getAttribute('data-mda-region') === ST.region);
  }

  function renderPane() {
    var host = $('sg5MarketDataBody');
    if (!host || !DATA) return;
    var hw = host.clientWidth || 0;
    CW = chartWidth(hw);
    TW = treemapWidth(hw);
    SER = {};
    /* v525 — 떼어 둔 조각(fragment) 안에서도 지금 이 host 의 pane 을 찾는다.
       (document.getElementById 는 조각에 새로 만든 노드를 못 찾아 다른 pane 을 잡을 수 있다) */
    var pane = host.querySelector('#mdaPane');
    if (!pane) { host.innerHTML = shellHtml(); pane = host.querySelector('#mdaPane'); syncTop(); }
    if (!pane) return;
    pane.innerHTML = ST.tab === 'econ' ? econPane() : (s1Card() + s2Card() + s3Card() + s4Card());
    syncTop();
    safe('fit', function () { fitTextPass(pane); });
    safe('tw', function () { syncTreeWidth(pane, host); });
    safe('quick', function () { quickSync(); });
  }

  /* ── v438 폭 계산 — 블록은 px 로 절대 배치하므로 CSS 로 그린 상자의
     실제 폭과 정확히 같아야 한다. 어긋나면 오른쪽 칸이 프레임 밖으로 나가
     글자가 잘린다. 그래서 실측값으로 한 번 더 맞춘다(아래 syncTreeWidth).
     · CW = 카드 안쪽 폭(카드 패딩 15×2 + 테두리 2) — SVG 차트는 이 폭을 viewBox 로 쓴다
     · TW = 카드 폭 − 2 — 트리맵은 카드 여백까지 넘어가므로 그만큼 넓다 ── */
  var TW_DELTA = null;         /* CSS 실측 보정값 */
  function chartWidth(hw) {
    var base = hw > 200 ? hw : 344;
    return Math.max(258, Math.round(base - 32));
  }
  function treemapWidth(hw) {
    var base = hw > 200 ? hw : 344;
    return Math.max(258, Math.round(base + (TW_DELTA == null ? -2 : TW_DELTA)));
  }
  function syncTreeWidth(pane, host) {
    if (ST.tab === 'econ' || !pane || TW_DELTA != null) return;
    var t = pane.querySelector('.mda-tree');
    if (!t) return;
    var real = Math.round(t.clientWidth), hw = host ? host.clientWidth : 0;
    if (!(real > 120) || !(hw > 200) || Math.abs(real - TW) <= 1) return;
    TW_DELTA = real - hw;
    TW = real;
    renderPane();                          /* 보정된 폭으로 딱 한 번 다시 그린다 */
  }

  /* ── v438 블록 글자 맞춤 — 실제 렌더 픽셀로 줄마다 재서, 이름·등락률이
     좌우/아래로 잘리지 않을 때까지 0.25px 씩 줄인다(기기 폰트가 달라도 동일).
     줄 폭은 Range 로 재야 CSS 줄바꿈 뒤 실제 글자 폭이 나온다. ─────────── */
  var _rng = null;
  function lineRects(el) {
    var out = [];
    if (!el || !el.childNodes) return out;
    if (!_rng && D.createRange) _rng = D.createRange();
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType !== 3 || !n.nodeValue) continue;
      if (_rng) {
        _rng.selectNodeContents(n);
        var rs = _rng.getClientRects();
        for (var k = 0; k < rs.length; k++) if (rs[k].width > 0.4) out.push(rs[k]);
      }
    }
    return out;
  }
  function widestLine(el) {
    var rs = lineRects(el), m = 0;
    for (var i = 0; i < rs.length; i++) if (rs[i].width > m) m = rs[i].width;
    return m;
  }
  function fitTextPass(host) {
    if (!host) return;
    var cells = host.querySelectorAll('.mda-cell');
    for (var i = 0; i < cells.length; i++) {
      var c = cells[i], b = c.querySelector('b'), s = c.querySelector('span');
      if (!b && !s) continue;
      var cs = getComputedStyle(c);
      var aw = c.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
      var ah = c.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0);
      if (aw < 6 || ah < 6) continue;
      if (s) {
        var fs = parseFloat(s.style.fontSize) || 11;
        var raw = parseFloat(c.getAttribute('data-mda-chg'));
        var roundTxt = function () { if (raw === raw) s.textContent = (raw > 0 ? '+' : raw < 0 ? '−' : '') + Math.round(Math.abs(raw)) + '%'; };
        if (aw < 34) { roundTxt(); fs = Math.max(fs, 10); s.style.setProperty('font-size', fs + 'px', 'important'); }   /* 아주 좁은 칸은 소수점을 빼고 크게 */
        for (var k = 0; k < 30 && fs > 6 && (widestLine(s) > aw - 1 || s.getBoundingClientRect().height > ah + 0.5); k++) {
          fs -= 0.5; s.style.setProperty('font-size', fs + 'px', 'important');
        }
        if (widestLine(s) > aw - 1) {                        /* 그래도 넘치면 소수점을 빼고 한 번 더 */
          roundTxt(); fs = Math.max(fs, 10);
          s.style.setProperty('font-size', fs + 'px', 'important');
          for (var k2 = 0; k2 < 30 && fs > 6 && widestLine(s) > aw - 1; k2++) { fs -= 0.5; s.style.setProperty('font-size', fs + 'px', 'important'); }
        }
      }
      if (b) {
        var bf = parseFloat(b.style.fontSize) || 9;
        var sH = s ? s.getBoundingClientRect().height : 0;
        var ok = function () { return widestLine(b) <= aw - 1 && b.getBoundingClientRect().height + sH <= ah + 0.5; };
        for (var j = 0; j < 60 && bf > 5.5 && !ok(); j++) { bf -= 0.25; b.style.setProperty('font-size', bf + 'px', 'important'); }
        b.style.display = ok() ? '' : 'none';               /* 이름이 아예 안 들어가면 등락률만 */
      }
    }
  }

  /* ── v431 시세 요약 + 바로가기 — 시세 › 분양·빅데이터 맨 위 ───────────── */
  function qtxt(el) { return el ? String(el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function quickBuild() {
    var pane = $('mkt-sale');
    if (!pane || $('mktQuick')) return $('mktQuick');
    var el = D.createElement('section');
    el.className = 'mktq'; el.id = 'mktQuick';
    el.setAttribute('aria-label', '시세 요약과 바로가기');
    el.innerHTML = '<div class="mktq-h"><b>시세 요약</b><span id="mktqReg">부산 전체</span></div>'
      + '<p class="mktq-cap">숫자를 누르면 그 카드로 바로 갑니다</p>'
      + '<div class="mktq-grid">'
      + '<button type="button" data-mktq-go="mda-s1"><small>히트맵 등락</small><b id="mktqV1">—</b><em id="mktqE1">대표 ' + ((regionObj() && regionObj().treemap ? regionObj().treemap.length : 0)) + '단지</em></button>'
      + '<button type="button" data-mktq-go="mda-s2"><small>84㎡ 중위가</small><b id="mktqV2">—</b><em id="mktqE2">최근 달</em></button>'
      + '<button type="button" data-mktq-go="mda-s3"><small>전세가율</small><b id="mktqV3">—</b><em id="mktqE3">전세/매매</em></button>'
      + '<button type="button" data-mktq-go="mda-s4"><small>미분양</small><b id="mktqV4">—</b><em id="mktqE4">2026.10</em></button>'
      + '</div>';
    pane.insertBefore(el, pane.firstChild);
    return el;
  }
  function setQ(id, txt) { var e = $(id); if (e && txt) e.textContent = txt; }
  function quickSync() {
    var q = quickBuild();
    if (!q) return;
    var st = W.sg5MarketData && W.sg5MarketData.state;
    setQ('mktqReg', st && st.region ? st.region : '부산 전체');
    var s1 = $('mda-s1'), s2 = $('mda-s2'), s3 = $('mda-s3'), s4 = $('mda-s4');
    /* ① 대표 단지 등락 — 카드 오른쪽 알약(예: 상승 +1.2%) */
    var p1 = qtxt(s1 && s1.querySelector('.mda-h .mda-pill')), m1 = p1.match(/([+\-−]?\d+(?:\.\d+)?)\s*%/);
    if (m1) { setQ('mktqV1', m1[1] + '%'); setQ('mktqE1', p1.replace(m1[0], '').replace(/·/g, '').trim() || '등락'); }
    /* ② 최근 84㎡ 매매 중위가 */
    var k2 = s2 && s2.querySelector('.mda-kpi b');
    if (k2 && qtxt(k2)) setQ('mktqV2', qtxt(k2).replace(/\s+/g, ''));
    var p2 = qtxt(s2 && s2.querySelector('.mda-h .mda-pill')), m2 = p2.match(/^(\d{4}\.\d{2})/);
    if (m2) setQ('mktqE2', m2[1]);
    /* ③ 전세가율 */
    var p3 = qtxt(s3 && s3.querySelector('.mda-h .mda-pill')), m3 = p3.match(/([+\-−]?\d+(?:\.\d+)?)\s*%/);
    if (m3) { setQ('mktqV3', m3[1] + '%'); setQ('mktqE3', p3.split('·')[0].trim() || '전세/매매'); }
    /* ④ 부산 미분양(최근 월) */
    var m4 = qtxt(s4).match(/미분양[^0-9]{0,40}([\d,]+)\s*호/);
    if (m4) setQ('mktqV4', m4[1] + '호');
  }
  function quickJump(id) {
    var el = $(id);
    if (!el) return;
    var startedAt = Date.now();
    /* 카드의 scroll-margin-top(132px)을 그대로 쓰는 scrollIntoView — 이동 중 내용이 늘어나도
       목표를 계속 따라가므로 제목이 헤더 밑으로 들어가지 않는다. */
    try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { try { el.scrollIntoView(); } catch (e2) {} }
    el.classList.add('ph-flash');
    setTimeout(function () { el.classList.remove('ph-flash'); }, 1600);
    /* 스크롤이 끝난 뒤(위쪽 내용이 접히거나 글자가 맞춰지며 높이가 바뀔 수 있다) 한 번 더 맞춘다.
       사용자가 그사이 직접 화면을 움직였으면 붙잡지 않는다. */
    var fix = function () {
      if (!D.documentElement.contains(el)) return;
      if (W.__sg5UserScrollAt && W.__sg5UserScrollAt > startedAt + 120) return;
      var off = el.getBoundingClientRect().top - 132;
      if (Math.abs(off) > 6) {
        var y = Math.max(0, (W.pageYOffset || 0) + off);
        try { W.scrollTo({ top: y, left: 0, behavior: 'auto' }); } catch (e) { try { W.scrollTo(0, y); } catch (e2) {} }
      }
    };
    setTimeout(fix, 700); setTimeout(fix, 1500);
  }

  /* ── 스크러빙 ───────────────────────────────────────────────────────── */
  var activeChart = null, hideTimer = 0;
  function chartEl(id) { return document.querySelector('[data-mda-chart="' + id + '"]'); }
  function showTip(id, i) {
    var s = SER[id]; if (!s) return;
    var box = chartEl(id); if (!box) return;
    var rule = box.querySelector('.mda-rule'), dot = box.querySelector('.mda-dot'), tip = box.querySelector('.mda-tip');
    if (!rule || !dot || !tip) return;
    var scale = box.clientWidth / s.w;
    var left = s.xs[i] * scale, top = s.ys[i];
    rule.style.left = left + 'px'; rule.style.opacity = '1';
    dot.style.left = left + 'px'; dot.style.top = top + 'px'; dot.style.opacity = '1';
    tip.innerHTML = s.items[i].html;
    var tw = tip.offsetWidth || 120;
    var tl = clamp(left, tw / 2 + 1, Math.max(tw / 2 + 1, box.clientWidth - tw / 2 - 1));
    tip.style.left = tl + 'px';
    var below = top < 56;
    tip.classList.toggle('below', below);
    tip.style.top = (below ? top + 17 : top - 12) + 'px';
    tip.style.opacity = '1';
  }
  function hideTip() {
    var box = activeChart ? chartEl(activeChart) : null;
    [box].forEach(function (b) {
      if (!b) return;
      ['mda-rule', 'mda-dot', 'mda-tip'].forEach(function (c) { var e = b.querySelector('.' + c); if (e) e.style.opacity = '0'; });
    });
    activeChart = null;
  }
  function scrubAt(box, clientX) {
    var id = box.getAttribute('data-mda-chart'), s = SER[id];
    if (!s) return;
    var rect = box.getBoundingClientRect();
    var x = (clientX - rect.left) * (s.w / (rect.width || 1));
    var best = 1e9, bi = 0, k;
    for (k = 0; k < s.xs.length; k++) { var dd = Math.abs(s.xs[k] - x); if (dd < best) { best = dd; bi = k; } }
    activeChart = id;
    showTip(id, bi);
  }
  function onPointer(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var box = t.closest('.mda-chart');
    if (!box) return;
    if (e.type === 'pointerdown') {
      if (hideTimer) { clearTimeout(hideTimer); hideTimer = 0; }
      scrubAt(box, e.clientX);
    } else if (e.type === 'pointermove') {
      if (!activeChart) return;
      if (box.getAttribute('data-mda-chart') !== activeChart) return;
      scrubAt(box, e.clientX);
    } else {
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(hideTip, 2600);
    }
  }

  /* ── 바텀시트 ───────────────────────────────────────────────────────── */
  function ensureSheet() {
    var el = $('mdaSheet');
    if (el) return el;
    el = D.createElement('div');
    el.id = 'mdaSheet';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', '지역 선택');
    var g = REGIONS16.map(function (x) { return '<button type="button" data-mda-region="' + esc(x) + '">' + esc(x) + '</button>'; }).join('');
    el.innerHTML = '<div class="mda-sh-bd" data-mda-sheet-close></div>'
      + '<div class="mda-sh"><div class="mda-grab" aria-hidden="true"></div>'
      + '<div class="mda-sh-h"><b>지역 선택</b><button type="button" class="mda-sh-x" data-mda-sheet-close aria-label="닫기">✕</button></div>'
      + '<button type="button" class="mda-sh-all" data-mda-region="부산 전체">부산 전체 (16개 구·군)</button>'
      + '<div class="mda-sh-grid">' + g + '</div>'
      + '<p class="mda-empty">선택하면 모든 차트가 그 지역 실거래로 바로 바뀝니다. 구·군별 공개 범위가 다른 지표(입주량·미분양·K-HAI)는 카드에 기준을 적어 두었습니다.</p></div>';
    D.body.appendChild(el);
    return el;
  }
  function openSheet() {
    var el = ensureSheet();
    el.classList.add('open');
    ST.sheetOpen = true;
    var cur = el.querySelectorAll('[data-mda-region]');
    for (var i = 0; i < cur.length; i++) cur[i].classList.toggle('on', cur[i].getAttribute('data-mda-region') === ST.region);
    setRegionSoon(el);
  }
  function setRegionSoon(el) { /* 스크롤 위치: 현재 지역이 보이게 */ safe('sheetScroll', function () { var on = el.querySelector('.mda-sh-grid button.on, .mda-sh-all.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' }); }); }
  function closeSheet() {
    var el = $('mdaSheet');
    if (el) el.classList.remove('open');
    ST.sheetOpen = false;
  }
  function setRegion(r) {
    if (r !== '부산 전체' && REGIONS16.indexOf(r) < 0) return;
    ST.region = r; ST.pick = null; ST.expanded = false;
    closeSheet();
    if (ST.tab !== 'region') ST.tab = 'region';
    renderPane();
  }

  /* ── 카톡 공유 카드 (1080px PNG) ────────────────────────────────────── */
  var LAST = '';
  var FONT = '-apple-system,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';
  function cardFileName() {
    var d = new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return '부산데이터분석_' + (ST.tab === 'econ' ? '경제지표' : ST.region) + '_' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '.png';
  }
  function rr(x, px, py, pw, ph, r) {
    x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + pw, py, px + pw, py + ph, r); x.arcTo(px + pw, py + ph, px, py + ph, r);
    x.arcTo(px, py + ph, px, py, r); x.arcTo(px, py, px + pw, py, r); x.closePath();
  }
  function smoothCtx(x, pts) {
    x.beginPath();
    if (!pts.length) return;
    x.moveTo(pts[0][0], pts[0][1]);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2, t = 0.17;
      x.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t, p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t, p2[0], p2[1]);
    }
  }
  /* 공유 카드용 히트맵 — 화면과 같은 권역 그룹·직각 단색 블록 */
  function drawTreemapCard(x, list, X, Y, Wd, Ht) {
    x.fillStyle = '#1B1E26'; x.fillRect(X, Y, Wd, Ht);
    treeWeights(list);
    var gs = treeGroups(list);
    if (!gs.length) return;
    var HEAD = 40, FR = 4, GAP = 3;
    var innerW = Wd - FR * 2, innerH = Ht - FR * 2;
    var hs = bandHeights(gs, innerH, HEAD + 46);
    var y = Y + FR;
    gs.forEach(function (g, gi) {
      var bh = hs[gi];
      x.fillStyle = '#252932'; x.fillRect(X + FR, y, innerW, HEAD);
      x.fillStyle = '#A1A6B3'; x.font = '700 21px ' + FONT; x.textAlign = 'left';
      x.fillText(g.name, X + FR + 13, y + HEAD * .68);
      var cells = squarify(g.items.map(function (d) { return { v: cellWeight(d), d: d }; }), innerW, Math.max(10, bh - HEAD));
      cells.forEach(function (c) {
        var d = c.it.d, bx = X + FR + c.x + GAP / 2, by = y + HEAD + c.y + GAP / 2, bw = c.w - GAP, bh2 = c.h - GAP;
        if (bw < 14 || bh2 < 14) return;
        x.fillStyle = chgColor(d.chg); x.fillRect(bx, by, bw, bh2);
        var nm = shortName(d.name);
        var fit = fitCell(bw, bh2, nm, { minName: 10, maxName: 58, minChg: 12, maxChg: 54, maxPad: 18, maxLines: 2 });
        x.save();
        x.beginPath(); x.rect(bx, by, bw, bh2); x.clip();
        x.fillStyle = '#FFFFFF'; x.textAlign = 'center';
        var cx = bx + bw / 2;
        if (fit.fs) {
          var bfs = fit.fs, cfs = fit.chgFs, parts = fit.lines;
          var lh = bfs * 1.16;
          /* v456 — 실제 글자 높이(첫 줄 위 0.85·이름 + 등락률 아래 0.25)로 재서 세로 가운데
             맞춤. 예전에는 기준선을 0.92·이름만큼 내려 그려, 글자가 큰 칸(몰운대·동원로얄듀크
             등)에서 등락률 아랫자리가 칸 밖으로 잘렸다. 높이가 넘치면 두 글자를 함께 줄인다. */
          var blockH = bfs * 0.85 + parts.length * lh + cfs * 1.17;
          while (blockH > bh2 - 2 && bfs > 7) {
            bfs -= 0.5; cfs = Math.max(8, cfs - 0.5); lh = bfs * 1.16;
            blockH = bfs * 0.85 + parts.length * lh + cfs * 1.17;
          }
          var ty = by + (bh2 - blockH) / 2 + bfs * 0.85;
          x.font = '500 ' + bfs + 'px ' + fontFamily();
          parts.forEach(function (ln, k) { x.fillText(ln, cx, ty + k * lh); });
          x.font = '600 ' + cfs + 'px ' + fontFamily();
          x.fillText(sgn(d.chg) + '%', cx, ty + parts.length * lh + cfs * 0.92);
        } else if (fit.chgFs) {
          x.font = '600 ' + fit.chgFs + 'px ' + fontFamily();
          x.fillText(sgn(d.chg) + '%', cx, by + bh2 / 2 + fit.chgFs * 0.36);
        }
        x.restore();
      });
      y += bh;
    });
    x.textAlign = 'left';
  }
  function drawCard() {
    try {
      if (!DATA) return '';
      var CWD = 1080, isE = ST.tab === 'econ';
      var cv = D.createElement('canvas'); cv.width = CWD; cv.height = 10;
      var x = cv.getContext('2d');
      function font(sz, wt) { x.font = String(wt || 700) + ' ' + sz + 'px ' + FONT; }
      function render(total) {
        cv.height = total; x = cv.getContext('2d');
        x.fillStyle = '#F2F2F7'; x.fillRect(0, 0, CWD, total);
        var g = x.createLinearGradient(0, 0, CWD, 260);
        g.addColorStop(0, '#007AFF'); g.addColorStop(.55, '#5856D6'); g.addColorStop(1, '#00C7BE');
        x.fillStyle = g; x.fillRect(0, 0, CWD, 250);
        x.fillStyle = 'rgba(255,255,255,.9)'; font(29, 700); x.fillText('서금사5구역 · 부산 부동산 데이터 분석', 56, 76);
        font(62, 800); x.fillStyle = '#fff';
        x.fillText(isE ? '경제지표' : ST.region + ' 지역분석', 56, 158);
        font(25, 600); x.fillStyle = 'rgba(255,255,255,.9)';
        x.fillText('2026.12.17 기준 · 국토교통부 실거래가 · 한국은행 · 한국부동산원 · HF 공개자료', 56, 206);
        var cy = 292;
        if (!isE) {
          var r = regionObj(), mo = r.monthly || [], je = r.jeonse || [], tl = r.treemap || [];
          var lat = latestOfmonthly(mo), jl = je.length ? je[je.length - 1] : null, wchg = avgChg(tl);
          var kp = [
            ['최근 84㎡ 매매 중위가', lat ? eok(lat.med84) : '—'],
            ['전세가율', jl ? f1(jl.rate) + '%' : '—'],
            ['평당가 등락(6개월)', sgn(wchg) + '%']
          ];
          var kw = (CWD - 112 - 24) / 3;
          kp.forEach(function (k, i) {
            var kx = 56 + i * (kw + 12);
            x.fillStyle = '#fff'; rr(x, kx, cy, kw, 156, 30); x.fill();
            x.fillStyle = '#6E6E73'; font(24, 700); x.fillText(k[0], kx + 26, cy + 56);
            x.fillStyle = (i === 2) ? (wchg >= 0.5 ? '#C93400' : wchg <= -0.5 ? '#0051B3' : '#1D1D1F') : '#1D1D1F';
            font(50, 800); x.fillText(k[1], kx + 26, cy + 122);
          });
          cy += 186;
          x.fillStyle = '#1D1D1F'; font(36, 800); x.fillText('① 부산 부동산 히트맵 · 대표 단지 평당가 등락', 56, cy + 24);
          cy += 46;
          drawTreemapCard(x, tl, 56, cy, CWD - 112, treeHgt);
          cy += treeHgt + 30;
          /* ② 가격 추이 */
          x.fillStyle = '#1D1D1F'; font(36, 800); x.fillText('② 실거래가 추이 · 84㎡ 중위가 (억)', 56, cy + 24); cy += 46;
          x.fillStyle = '#fff'; rr(x, 56, cy, CWD - 112, 340, 30); x.fill();
          var vals = [], lbs = [];
          mo.forEach(function (d) { if (d.med84 != null) { vals.push(d.med84); lbs.push(monthLabel(d.m)); } });
          if (vals.length >= 2) curvePanel(x, vals, lbs, 56, cy, CWD - 112, 340, '#0A84FF', 'var(--x)', eok(vals[vals.length - 1]), null);
          cy += 340 + 26;
          /* ③ 전세가율 */
          x.fillStyle = '#1D1D1F'; font(36, 800); x.fillText('③ 전세가율 (좋음 60% 이하 · 유의 70% 이상)', 56, cy + 24); cy += 46;
          x.fillStyle = '#fff'; rr(x, 56, cy, CWD - 112, 340, 30); x.fill();
          if (je.length >= 2) {
            var jv = je.map(function (d) { return d.rate; });
            var jn = Math.min.apply(null, jv), jx = Math.max.apply(null, jv);
            var jlo = Math.min(50, Math.floor(jn - 4)), jhi = Math.max(78, Math.ceil(jx + 3));
            curvePanel(x, jv, [], 56, cy, CWD - 112, 340, '#5856D6', null, f1(jv[jv.length - 1]) + '%', { lo: jlo, hi: jhi, bandOk: 60, bandWarn: 70, pct: true });
          }
          cy += 340 + 26;
          /* ④ 미분양 — v476: 준공 전·후 스택 막대 + 하단 가로 비율 막대 (B안) */
          x.fillStyle = '#1D1D1F'; font(36, 800); x.fillText('④ 부산 미분양 주택 (호) · 준공 전 / 준공 후', 56, cy + 24); cy += 46;
          x.fillStyle = '#fff'; rr(x, 56, cy, CWD - 112, 520, 30); x.fill();
          unsoldPanel(x, SUPPLY.unsold, mean(SUPPLY.unsold.map(function (d) { return d.v; })), 56, cy, CWD - 112, 520);
          cy += 520 + 26;
        } else {
          var A = econArrays(), last = A.labels.length - 1;
          var kp2 = [
            ['M2 대비', yi(A.rM2[last]) + '%'],
            ['GDP 대비', yi(A.rGdp[last]) + '%'],
            ['아파트 시가총액', nfmt(A.cap[last]) + '조']
          ];
          var kw2 = (CWD - 112 - 24) / 3;
          kp2.forEach(function (k, i) {
            var kx = 56 + i * (kw2 + 12);
            x.fillStyle = '#fff'; rr(x, kx, cy, kw2, 156, 30); x.fill();
            x.fillStyle = '#6E6E73'; font(24, 700); x.fillText(k[0], kx + 26, cy + 56);
            x.fillStyle = '#1D1D1F'; font(48, 800); x.fillText(k[1], kx + 26, cy + 122);
          });
          cy += 186;
          [['⑤ 통화량(M2) 대비 아파트 시가총액', A.rM2, '#007AFF'], ['⑥ GDP 대비 아파트 시가총액', A.rGdp, '#5856D6']].forEach(function (item) {
            x.fillStyle = '#1D1D1F'; font(36, 800); x.fillText(item[0], 56, cy + 24); cy += 46;
            x.fillStyle = '#fff'; rr(x, 56, cy, CWD - 112, 360, 30); x.fill();
            var vv = item[1], mm = mean(vv), sd = std(vv);
            var lo2 = Math.max(0, Math.floor((Math.min.apply(null, vv) - sd) / 10) * 10), hi2 = Math.ceil((Math.max.apply(null, vv) + sd * .4) / 10) * 10;
            curvePanel(x, vv, [], 56, cy, CWD - 112, 360, item[2], null, yi(vv[vv.length - 1]) + '%', { lo: lo2, hi: hi2, mean: mm, sd: sd, pct: true });
            cy += 360 + 26;
          });
        }
        x.fillStyle = '#6E6E73'; font(22, 600);
        var src = isE ? '출처 · 국토교통부 실거래가 공개시스템 · K-apt(아파트 시가총액 추정) · 한국은행 ECOS(M2·명목 GDP). 2026년 값은 2026.09 확정월.'
          : '출처 · 국토교통부 실거래가 공개시스템 자료제공 CSV(계약일 2025.12.18~2026.12.17, 계약해제 제외) · 청약홈·한국부동산원 · 통계누리 · 한국주택금융공사. 평당가는 공급면적 환산 기준(전용률 73% 적용).';
        x.fillText(src, 56, total - 96, CWD - 112);
        x.fillStyle = '#8E8E93'; font(20, 600);
        x.fillText('세금·투자 판단의 근거가 아닌 참고용 자료입니다. · ' + ((typeof window.sg5LiveHostLabel === 'function') ? window.sg5LiveHostLabel() : 'kikikikida-source.github.io/seogeumsa5-guide'), 56, total - 54);
      }
      /* 패널 그리기 도우미 */
      function curvePanel(ctx, vals, lbs, X, Y, Wd, Ht, color, _, cap, opt) {
        opt = opt || {};
        var L = X + 74, R = X + Wd - 40, T = Y + 44, B = Y + Ht - 54;
        var mn = opt.lo != null ? opt.lo : Math.min.apply(null, vals), mx = opt.hi != null ? opt.hi : Math.max.apply(null, vals);
        if (opt.lo == null) { var sp = (mx - mn) || 1; mn -= sp * .18; mx += sp * .18; }
        function px(i) { return L + i / (vals.length - 1) * (R - L); }
        function py(v) { return B - (v - mn) / ((mx - mn) || 1) * (B - T); }
        var lab = opt.pct ? function (v) { return Math.round(v) + '%'; } : function (v) { return v.toFixed(1); };
        ctx.fillStyle = '#9A9AA0'; ctx.font = '600 19px ' + FONT; ctx.textAlign = 'right';
        ctx.fillText(lab(mx), L - 12, T + 6);
        ctx.fillText(lab(mn), L - 12, B - 2);
        ctx.textAlign = 'left';
        if (opt.bandOk != null || opt.mean != null) {
          if (opt.mean != null && opt.sd != null) {
            ctx.fillStyle = 'rgba(0,199,190,.13)'; ctx.fillRect(L, py(opt.mean - opt.sd * .5), R - L, B - py(opt.mean - opt.sd * .5));
            ctx.fillStyle = 'rgba(255,59,48,.10)'; ctx.fillRect(L, T, R - L, Math.max(0, py(opt.mean + opt.sd * .5) - T));
            ctx.setLineDash([10, 8]); ctx.strokeStyle = '#48484A'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(L, py(opt.mean)); ctx.lineTo(R, py(opt.mean)); ctx.stroke(); ctx.setLineDash([]);
            ctx.fillStyle = '#48484A'; ctx.font = '700 21px ' + FONT; ctx.fillText('평균 ' + yi(opt.mean) + '%', L + 8, py(opt.mean) - 10);
          }
          if (opt.bandOk != null) {
            ctx.fillStyle = 'rgba(0,199,190,.13)'; ctx.fillRect(L, py(opt.bandOk), R - L, B - py(opt.bandOk));
            ctx.fillStyle = 'rgba(255,59,48,.10)'; ctx.fillRect(L, T, R - L, Math.max(0, py(opt.bandWarn) - T));
          }
        }
        var pts = vals.map(function (v, i) { return [px(i), py(v)]; });
        var grd = ctx.createLinearGradient(0, T, 0, B);
        grd.addColorStop(0, color + '4D'); grd.addColorStop(1, color + '00');
        smoothCtx(ctx, pts);
        ctx.lineTo(R, B); ctx.lineTo(L, B); ctx.closePath(); ctx.fillStyle = grd; ctx.fill();
        smoothCtx(ctx, pts); ctx.strokeStyle = color; ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
        pts.forEach(function (p, i) {
          if (i === pts.length - 1) return;
          ctx.beginPath(); ctx.arc(p[0], p[1], 5, 0, 6.3); ctx.fillStyle = color; ctx.fill();
        });
        var lp = pts[pts.length - 1];
        ctx.beginPath(); ctx.arc(lp[0], lp[1], 20, 0, 6.3); ctx.fillStyle = color + '2E'; ctx.fill();
        ctx.beginPath(); ctx.arc(lp[0], lp[1], 10, 0, 6.3); ctx.fillStyle = color; ctx.fill();
        ctx.beginPath(); ctx.arc(lp[0], lp[1], 10, 0, 6.3); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
        if (cap) {
          ctx.font = '800 26px ' + FONT; var cwid = ctx.measureText(cap).width + 34;
          var cx2 = Math.min(Math.max(lp[0] - cwid - 14, L), R - cwid), cy2 = Math.max(T - 4, lp[1] - 52);
          ctx.fillStyle = color; rr(ctx, cx2, cy2, cwid, 42, 21); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.fillText(cap, cx2 + 17, cy2 + 30);
        }
        if (lbs.length) {
          ctx.fillStyle = '#8E8E93'; ctx.font = '600 20px ' + FONT;
          ctx.fillText(lbs[0], L, Y + Ht - 18); ctx.fillText(lbs[lbs.length - 1], R - 40, Y + Ht - 18);
        }
      }
      function rrTopPath(ctx, px, py, pw, ph, r) {
        r = Math.max(0, Math.min(r, pw / 2, ph));
        ctx.beginPath(); ctx.moveTo(px, py + ph); ctx.lineTo(px, py + r);
        ctx.arcTo(px, py, px + pw, py, r); ctx.lineTo(px + pw - r, py);
        ctx.arcTo(px + pw, py, px + pw, py + ph, r); ctx.lineTo(px + pw, py + ph); ctx.closePath();
      }
      function rrBotPath(ctx, px, py, pw, ph, r) {
        r = Math.max(0, Math.min(r, pw / 2, ph));
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + pw, py); ctx.lineTo(px + pw, py + ph - r);
        ctx.arcTo(px + pw, py + ph, px, py + ph, r); ctx.lineTo(px + r, py + ph);
        ctx.arcTo(px, py + ph, px, py, r); ctx.closePath();
      }
      /* v476 — 준공 전(틸 민트)·후(웜 앰버) 스택 막대 + 하단 가로 비율 막대 (화면 B안과 동일) */
      function unsoldPanel(ctx, arr, avg, X, Y, Wd, Ht) {
        var n = arr.length, GAP = 4;
        var L = X + 70, R = X + Wd - 70, T = Y + 104, B = Y + Ht - 210;
        var mx = Math.max.apply(null, arr.map(function (d) { return d.v; })) * 1.09;
        var slot = (R - L) / n, bw = Math.max(18, Math.min(60, slot * .58));
        /* 범례 */
        var lx = X + 44, ly = Y + 62;
        ctx.textAlign = 'left'; ctx.font = '700 24px ' + FONT;
        var gb0 = ctx.createLinearGradient(0, ly - 24, 0, ly); gb0.addColorStop(0, '#32ADE6'); gb0.addColorStop(1, '#00C7BE');
        rr(ctx, lx, ly - 24, 24, 24, 7); ctx.fillStyle = gb0; ctx.fill();
        ctx.fillStyle = '#1D1D1F'; ctx.fillText('준공 전 미분양', lx + 34, ly - 4);
        var tw1 = ctx.measureText('준공 전 미분양').width;
        var lx2 = lx + 34 + tw1 + 44;
        var ga0 = ctx.createLinearGradient(0, ly - 24, 0, ly); ga0.addColorStop(0, '#FFB340'); ga0.addColorStop(1, '#FF9500');
        rr(ctx, lx2, ly - 24, 24, 24, 7); ctx.fillStyle = ga0; ctx.fill();
        ctx.fillStyle = '#1D1D1F'; ctx.fillText('준공 후(악성) 미분양', lx2 + 34, ly - 4);
        /* 최근 월 슬롯 하이라이트 */
        rr(ctx, L + slot * (n - 1) + 3, T - 14, slot - 6, B - T + 16, 18); ctx.fillStyle = 'rgba(0,199,190,.08)'; ctx.fill();
        /* 스택 막대 */
        arr.forEach(function (d, i) {
          var cx = L + slot * (i + .5), x0 = cx - bw / 2;
          var totalH = d.v / mx * (B - T), afterH = d.after / mx * (B - T);
          var yTop = B - totalH, seam = yTop + afterH;
          var aH = Math.max(3, afterH - GAP / 2), by = seam + GAP / 2, bH = Math.max(3, B - by);
          var ga2 = ctx.createLinearGradient(0, yTop, 0, yTop + aH); ga2.addColorStop(0, '#FFB340'); ga2.addColorStop(1, '#FF9500');
          rrTopPath(ctx, x0, yTop, bw, aH, Math.min(18, aH / 2)); ctx.fillStyle = ga2; ctx.fill();
          var gb2 = ctx.createLinearGradient(0, by, 0, by + bH); gb2.addColorStop(0, '#32ADE6'); gb2.addColorStop(1, '#00C7BE');
          rrBotPath(ctx, x0, by, bw, bH, Math.min(18, bH / 2)); ctx.fillStyle = gb2; ctx.fill();
          ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x0, seam - GAP / 2, bw, GAP);
          if (i % 2 === 0 || i === n - 1) {
            ctx.textAlign = 'center';
            ctx.fillStyle = i === n - 1 ? '#1D1D1F' : '#8E8E93';
            ctx.font = (i === n - 1 ? '800 ' : '600 ') + '19px ' + FONT;
            ctx.fillText(mmLabel(d.m), cx, B + 34);
            ctx.textAlign = 'left';
          }
        });
        /* 평균 점선 + 미니멀 캡슐 */
        var ym = B - avg / mx * (B - T);
        ctx.setLineDash([5, 8]); ctx.strokeStyle = '#D1D1D6'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(L, ym); ctx.lineTo(R, ym); ctx.stroke(); ctx.setLineDash([]);
        var lt = '평균 ' + nfmt(avg) + '호'; ctx.font = '700 21px ' + FONT;
        var lw = ctx.measureText(lt).width + 30, lh = 34;
        rr(ctx, R - lw, ym - 48, lw, lh, lh / 2); ctx.fillStyle = '#F2F2F7'; ctx.fill();
        ctx.fillStyle = '#6E6E73'; ctx.fillText(lt, R - lw + 15, ym - 24);
        /* 하단 요약 · 가로 비율 막대 (3안) */
        var SX = X + 40, SY = Y + Ht - 164, SW = Wd - 80, SH = 138;
        rr(ctx, SX, SY, SW, SH, 26); ctx.fillStyle = '#F4F6FA'; ctx.fill();
        var last = arr[n - 1], before = last.v - last.after;
        var bp = (before / last.v * 100).toFixed(1), ap = (last.after / last.v * 100).toFixed(1);
        ctx.font = '700 22px ' + FONT; ctx.fillStyle = '#6E6E73';
        ctx.fillText(last.m.replace('-', '.') + ' 전체 미분양', SX + 28, SY + 44);
        ctx.textAlign = 'right'; ctx.font = '800 46px ' + FONT; ctx.fillStyle = '#1D1D1F';
        ctx.fillText(nfmt(last.v), SX + SW - 58, SY + 52);
        ctx.font = '700 22px ' + FONT; ctx.fillStyle = '#6E6E73';
        ctx.fillText('호', SX + SW - 28, SY + 52);
        ctx.textAlign = 'left';
        var BX = SX + 28, BY = SY + 66, BW = SW - 56, BH = 22, G = 3;
        var wB = BW * before / last.v;
        var gb3 = ctx.createLinearGradient(BX, 0, BX + wB, 0); gb3.addColorStop(0, '#32ADE6'); gb3.addColorStop(1, '#00C7BE');
        rr(ctx, BX, BY, wB - G / 2, BH, 11); ctx.fillStyle = gb3; ctx.fill();
        var gA3 = ctx.createLinearGradient(BX + wB, 0, BX + BW, 0); gA3.addColorStop(0, '#FFB340'); gA3.addColorStop(1, '#FF9500');
        rr(ctx, BX + wB + G / 2, BY, BW - wB - G / 2, BH, 11); ctx.fillStyle = gA3; ctx.fill();
        var yL = SY + SH - 22;
        var runs = function (x0, y0, parts) {
          ctx.textAlign = 'left';
          parts.forEach(function (p) {
            ctx.font = (p[2] || '700') + ' 20px ' + FONT; ctx.fillStyle = p[1];
            ctx.fillText(p[0], x0, y0); x0 += ctx.measureText(p[0]).width;
          });
          return x0;
        };
        var runsW = function (parts) {
          var w = 0; parts.forEach(function (p) { ctx.font = (p[2] || '700') + ' 20px ' + FONT; w += ctx.measureText(p[0]).width; });
          return w;
        };
        runs(BX, yL, [['준공 전 ', '#6E6E73'], [nfmt(before) + '호', '#1D1D1F', '800'], [' · ' + bp + '%', '#0B7A73', '800']]);
        var rightParts = [['준공 후(악성) ', '#6E6E73'], [nfmt(last.after) + '호', '#1D1D1F', '800'], [' · ' + ap + '%', '#A85A00', '800']];
        runs(BX + BW - runsW(rightParts), yL, rightParts);
      }
      var rt = isE ? null : regionObj();
      var treeHgt = !rt ? 0 : (rt.treemap || []).length > 60 ? 1440 : (rt.treemap || []).length > 22 ? 960 : (rt.treemap || []).length > 14 ? 860 : 760;
      var H = isE ? (292 + 186 + 2 * (46 + 360 + 26) + 120)
        : (292 + 186 + (46 + treeHgt + 30) + (46 + 340 + 26) + (46 + 340 + 26) + (46 + 520 + 26) + 120);
      render(H);
      LAST = cv.toDataURL('image/png');
      return LAST;
    } catch (e) {
      try { console.warn('[v430] card', e && e.message); } catch (e2) {}
      return '';
    }
  }

  function shareText() {
    if (!DATA) return '';
    var out = '[부산 부동산 데이터 분석 · 2026.12.17 기준]\n';
    if (ST.tab !== 'econ') {
      var r = regionObj(), mo = r.monthly || [], je = r.jeonse || [], tl = r.treemap || [];
      var lat = latestOfmonthly(mo), jl = je.length ? je[je.length - 1] : null, wchg = avgChg(tl);
      var uL = SUPPLY.unsold[SUPPLY.unsold.length - 1], uB = uL.v - uL.after;
      out += '· 지역: ' + ST.region + '\n'
        + '· 최근 84㎡ 매매 중위가: ' + (lat ? eok(lat.med84) : '—') + ' (' + (lat ? '2026.' + lat.m.slice(4) : '') + ')\n'
        + '· 전세가율: ' + (jl ? f1(jl.rate) + '%' : '—') + '\n'
        + '· 대표 단지 최근 6개월 평당가 등락: ' + sgn(wchg) + '%\n'
        + '· 부산 미분양(' + uL.m.replace('-', '.') + '): ' + nfmt(uL.v) + '호 (준공 전 ' + nfmt(uB) + '호 ' + (uB / uL.v * 100).toFixed(1) + '% · 준공 후(악성) ' + nfmt(uL.after) + '호 ' + (uL.after / uL.v * 100).toFixed(1) + '%)\n';
    } else {
      var A = econArrays(), last = A.labels.length - 1;
      out += '· 전국 아파트 시가총액: ' + jo(A.cap[last]) + '조원 (' + ECON.lastLabel + ')\n'
        + '· M2 대비: ' + yi(A.rM2[last]) + '% · GDP 대비: ' + yi(A.rGdp[last]) + '%\n';
    }
    out += '출처: 국토교통부 실거래가 공개시스템·한국은행 ECOS·한국부동산원·통계누리·한국주택금융공사 등 공개자료';
    if (ST.tab !== 'econ') out += ' · 평당가는 공급면적 환산 기준(전용률 73% 적용)';
    return out;
  }

  function ensureModal() {
    var m = $('mdaModal');
    if (m) return m;
    m = D.createElement('div');
    m.className = 'sens-modal-bd';
    m.id = 'mdaModal';
    m.setAttribute('aria-hidden', 'true');
    m.innerHTML = '<div class="sens-modal" role="dialog" aria-modal="true" aria-labelledby="mdaModalTitle">'
      + '<div class="sens-modal-h"><b id="mdaModalTitle">카톡으로 보낼 카드</b><button class="sens-modal-x" type="button" aria-label="닫기" id="mdaModalX">✕</button></div>'
      + '<img class="sens-modal-img" id="mdaModalImg" alt="부산 부동산 데이터 분석 공유 카드 미리보기" />'
      + '<p class="sens-modal-sub">보내기 전에 카드를 한 번 확인하세요. 카카오톡이 열리면 이 이미지와 요약 문구를 그대로 보낼 수 있습니다.</p>'
      + '<div class="sens-modal-btns">'
      + '<button class="copy-btn btn-kakao kk-btn" type="button" id="mdaSendBtn"><svg class="kk-ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-kakao"></use></svg>카톡으로 보내기</button>'
      + '<a class="copy-btn ghost" id="mdaModalSave" download="card.png" href="#">이미지로 저장</a>'
      + '</div></div>';
    D.body.appendChild(m);
    return m;
  }
  function closeModal() {
    var m = $('mdaModal');
    if (m) { m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); }
  }
  function toast(msg) {
    var el = $('mdaMsg');
    if (!el) return;
    el.textContent = msg;
    setTimeout(function () { if (el.textContent === msg) el.textContent = ''; }, 4200);
  }
  function download(url) {
    try {
      var a = D.createElement('a');
      a.href = url; a.download = cardFileName(); a.style.display = 'none';
      D.body.appendChild(a); a.click();
      setTimeout(function () { try { D.body.removeChild(a); } catch (e) {} }, 1200);
      return true;
    } catch (e) { return false; }
  }
  function openPreview(onlySave) {
    var url = drawCard();
    if (!url) { toast('카드를 만들지 못했어요. 잠시 뒤 다시 시도해 주세요.'); return; }
    LAST = url;
    var m = ensureModal();
    var img = $('mdaModalImg'), link = $('mdaModalSave');
    if (img) img.src = url;
    if (link) { link.href = url; link.setAttribute('download', cardFileName()); }
    if (onlySave) {
      if (download(url)) toast('이미지를 저장했습니다. 카톡에 붙여넣기 하세요.');
      else toast('저장에 실패했어요. 카드를 길게 눌러 저장해 주세요.');
      return;
    }
    m.classList.add('open');
    m.setAttribute('aria-hidden', 'false');
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text)['catch'](function () {}); return; }
    try { var ta = D.createElement('textarea'); ta.value = text; D.body.appendChild(ta); ta.select(); D.execCommand('copy'); D.body.removeChild(ta); } catch (e) {}
  }
  function sendCard() {
    var url = LAST || drawCard();
    if (!url) return;
    var text = shareText();
    if (window.SG5Android && typeof window.SG5Android.shareImages === 'function') {
      try { window.SG5Android.shareImages(JSON.stringify([url])); closeModal(); toast('카톡으로 카드 이미지를 보냈습니다.'); return; } catch (e) {}
    }
    try {
      if (navigator.canShare && navigator.share) {
        var bin = atob(url.split(',')[1]);
        var arr = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        var file = new File([arr], cardFileName(), { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) { navigator.share({ files: [file], text: text })['catch'](function () {}); closeModal(); return; }
      }
      if (navigator.share) { navigator.share({ title: '부산 부동산 데이터 분석 · ' + (ST.tab === 'econ' ? '경제지표' : ST.region), text: text })['catch'](function () {}); closeModal(); return; }
    } catch (e) {}
    copyText(text);
    toast('공유를 지원하지 않아 요약 문구를 복사했어요. 이미지는 [이미지 저장]으로 받으세요.');
  }

  /* ── 이벤트 ─────────────────────────────────────────────────────────── */
  function onDocClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var a;
    if ((a = t.closest('[data-mktq-go]'))) { quickJump(a.getAttribute('data-mktq-go')); return; }
    if ((a = t.closest('[data-mda-tab]'))) {
      var tab = a.getAttribute('data-mda-tab') === 'econ' ? 'econ' : 'region';
      if (tab === ST.tab) return;
      ST.tab = tab;
      syncTop();                        /* 인디케이터가 먼저 미끄러진다 */
      setTimeout(function () { safe('tabPane', renderPane); }, 150);
      return;
    }
    if ((a = t.closest('[data-mda-p2]'))) {
      var p2k = a.getAttribute('data-mda-p2');
      if (!p2k) return;
      ST.period2 = p2k;
      if (p2k !== '1y' && HIST_STATE !== 'ready') histLoad();
      renderPane();
      return;
    }
    if ((a = t.closest('[data-mda-period]'))) {
      ST.period = a.getAttribute('data-mda-period') === '5y' ? '5y' : 'all';
      renderPane();
      safe('pkeep', function () { var h = $('sg5MarketDataAnalysis'); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      return;
    }
    if ((a = t.closest('[data-mda-region]'))) { setRegion(a.getAttribute('data-mda-region')); return; }
    if (t.closest('#mdaRegionBtn')) { openSheet(); return; }
    if (t.closest('[data-mda-sheet-close]')) { closeSheet(); return; }
    if ((a = t.closest('[data-mda-anchor]'))) {
      var el = $(a.getAttribute('data-mda-anchor'));
      if (el) { try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e2) {} }
      return;
    }
    if ((a = t.closest('[data-mda-cell]'))) {
      var name = a.getAttribute('data-mda-cell');
      ST.pick = name;
      var cells = document.querySelectorAll('#sg5MarketDataAnalysis [data-mda-cell]');
      for (var i = 0; i < cells.length; i++) {
        var on = cells[i].getAttribute('data-mda-cell') === name;
        cells[i].classList.toggle('on', on);
        cells[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      var r = regionObj();
      var d = pickOf(r && r.treemap, name);
      var det = $('mdaDetail');
      if (det && d) {
        det.innerHTML = detailHtml(d);
        det.classList.remove('pop');
        void det.offsetWidth;
        det.classList.add('pop');
      }
      var rows = document.querySelectorAll('#sg5MarketDataAnalysis .mda-tbl tbody tr');
      for (var k = 0; k < rows.length; k++) {
        var first = rows[k].querySelector('td');
        rows[k].classList.toggle('on', !!(first && first.textContent === shortName(name)));
      }
      return;
    }
    if (t.closest('#mdaMore')) {
      ST.expanded = !ST.expanded;
      renderPane();
      safe('morekeep', function () { var b = $('mdaMore'); if (b) b.scrollIntoView({ block: 'center' }); });
      return;
    }
    if (t.closest('#mdaShareBtn')) { openPreview(false); return; }
    if (t.closest('#mdaSaveBtn')) { openPreview(true); return; }
    if (t.closest('#mdaModalX')) { closeModal(); return; }
    if (t.closest('#mdaSendBtn')) { sendCard(); return; }
    if (t.closest('#mdaModalSave')) { if (LAST && download(LAST)) toast('이미지를 저장했습니다.'); return; }
    if (t.id === 'mdaModal') { closeModal(); return; }
  }
  function onKey(e) {
    var t = e.target;
    if (t && t.closest && t.closest('.mda-chart')) {
      var id = t.getAttribute('data-mda-chart'), s = SER[id];
      if (s && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End')) {
        var idx = (t.__mdaI == null ? 0 : t.__mdaI);
        if (e.key === 'ArrowRight') idx = Math.min(s.items.length - 1, idx + 1);
        else if (e.key === 'ArrowLeft') idx = Math.max(0, idx - 1);
        else if (e.key === 'Home') idx = 0;
        else idx = s.items.length - 1;
        t.__mdaI = idx;
        activeChart = id;
        showTip(id, idx);
        e.preventDefault();
        return;
      }
    }
    if (e.key === 'Escape') {
      if ($('mdaModal') && $('mdaModal').classList.contains('open')) closeModal();
      else if (ST.sheetOpen) closeSheet();
    }
  }

  /* ── 데이터 로드 & 부팅 ─────────────────────────────────────────────── */
  function loadData(tryN) {
    /* 두 파일을 같이 받아 한 번에 그린다 — 과거 자료가 늦게 도착해 차트가 한 번 더
       그려지면 폭·눈금이 튀어 보인다. history 가 없어도 1년 화면은 그린다. */
    var pMain = fetch('data/busan-marketdata.json?v=4360', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
    var pHist = fetch('data/busan-marketdata-history.json?v=4481', { cache: 'force-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .catch(function () { HIST_STATE = 'error'; return null; });
    return Promise.all([pMain, pHist])
      .then(function (res) {
        DATA = res[0];
        if (res[1]) { HIST = res[1]; HIST_STATE = 'ready'; }
        renderPane();
      })
      .catch(function (err) {
        try { console.warn('[v430] data', err && err.message); } catch (e) {}
        if ((tryN || 0) < 2) setTimeout(function () { loadData((tryN || 0) + 1); }, 1800);
        else { var host = $('sg5MarketDataBody'); if (host) host.innerHTML = '<p class="mda-note">데이터를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.</p>'; }
      });
  }
  var lastW = 0;
  function watchWidth() {
    var host = $('sg5MarketDataBody');
    if (!host || !W.ResizeObserver) return;
    try {
      new ResizeObserver(function (es) {
        var w = es[0].contentRect.width;
        if (w > 120 && Math.abs(w - lastW) > 8) {
          lastW = w;
          safe('rewidth', function () { if (DATA) renderPane(); });
        }
      }).observe(host);
    } catch (e) {}
  }
  function boot() {
    safe('style', style);
    D.addEventListener('click', onDocClick, true);
    D.addEventListener('keydown', onKey);
    D.addEventListener('pointerdown', onPointer, true);
    D.addEventListener('pointermove', onPointer, true);
    D.addEventListener('pointerup', onPointer, true);
    D.addEventListener('pointercancel', onPointer, true);
    loadData(0);
    watchWidth();
    /* v438 — 웹폰트(Pretendard Variable)가 늦게 붙으면 잰 폭과 실제 폭이 달라진다.
       폰트가 준비되면 딱 한 번 다시 그려 글자 크기를 실제 폰트 기준으로 맞춘다. */
    safe('fontfit', function () {
      if (!D.fonts || !D.fonts.ready || !D.fonts.ready.then) return;
      D.fonts.ready.then(function () {
        var body0 = $('sg5MarketDataBody'); if (!DATA || !body0 || !body0.querySelector('#mdaPane')) return;
        try { renderPane(); } catch (e) {}
      });
    });
    safe('quickbuild', function () { quickBuild(); quickSync(); });
    safe('quickwatch', function () {
      var host = $('sg5MarketDataBody');
      if (!host || !W.MutationObserver) return;
      var tmr = 0;
      new MutationObserver(function () { clearTimeout(tmr); tmr = setTimeout(function () { safe('quicksync', quickSync); }, 120); })
        .observe(host, { childList: true, subtree: true });
    });
    [700, 1800, 3200].forEach(function (ms) {
      setTimeout(function () {
        safe('late', function () {
          var host = $('sg5MarketDataBody');
          if (!host) return;
          if (DATA) { if (!host.firstElementChild || !host.querySelector('#mdaPane')) renderPane(); }
          else loadData(2);
        });
      }, ms);
    });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);

  W.sg5MarketData = {
    setRegion: setRegion,
    setTab: function (t) { ST.tab = t === 'econ' ? 'econ' : 'region'; syncTop(); renderPane(); },
    paint: renderPane,
    state: ST,
    charts: function () { var o = {}; Object.keys(SER).forEach(function (k) { o[k] = SER[k].items.length; }); return { cw: CW, tw: TW, ids: o }; },
    shareCard: function () { return drawCard(); }
  };
})();
