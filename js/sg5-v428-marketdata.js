/* ═══════════════════════════════════════════════════════════════════════════
   v428 · 부산 부동산 데이터 분석 — 지역분석 · 경제지표 (리치고 '데이터 분석' 참고)

   ─ 어디: 시세 › 분양·빅데이터, `주요 부동산 핵심 지표` 위 `#sg5MarketDataAnalysis`.
   ─ 데이터(2026-12-17 확인, 전부 공개 공식 자료):
     ① 국토교통부 실거래가 공개시스템 자료제공 CSV — 아파트 매매·전월세,
        계약일 2025-12-18~2026-12-17, 부산 16개 구·군, 계약해제 제외.
        · 월별 84㎡(전용 80~85㎡) 매매 중위가, 거래 건수, 평당가(거래금액÷전용면적×3.3058의 평균)
        · 전세가율 = 같은 달 전세 ㎡당 보증금 중위 ÷ 매매 ㎡당 거래금액 중위 (전월세 중 전세만)
        · 대표 단지 등락률 = 직전 6개월(2025.12.18~2026.05) 대비 최근 6개월(2026.06~11)
          평당가 중위값 변화. (국토부 시도별 자료제공 계약일자 범위가 최대 1년이라 6개월 대 6개월 비교)
     ② 한국은행 ECOS — M2 평잔(계절조정, 161Y005) 연평균, 명목 GDP(200Y101).
        · M2: 2014~2025 연평균 + 2026.09 4,283.9조원(한국은행 2026-12-15 '통화 및 유동성' 보도자료 계열)
        · GDP: 2014~2025 연간 + 2026년은 최근 4개 분기(2025.3Q~2026.2Q) 합 2,958.7조원
     ③ 전국 아파트 시가총액(추정): K-apt 등재 세대수·면적군 × 최근 12개월 실거래 ㎡당 중앙가
        (동네시세 공개 집계, 원천 국토교통부 실거래·K-apt). 2014~2025년 12월 값 + 2026.09 5,513.7조원
        · M2·GDP 대비 비율 = 전국 아파트 시가총액 ÷ M2(또는 GDP) × 100
     ④ 국토교통부 미분양주택현황(통계누리·KOSIS) — 부산 2025.11~2026.10 12개월.
     ⑤ 청약홈·한국부동산원 입주예정물량 등 공개자료 — 부산 연간 입주량 2025~2029
        (사이트 '수요·입주 물량' 코너와 같은 값), 금정구 2025~2029.
     ⑥ 한국주택금융공사 주택금융통계시스템 — 주택구입부담지수(K-HAI) 부산·전국 2025Q2~2026Q2 공표치.
   ─ 원칙: 확인되지 않은 값은 넣지 않는다. 구·군별로 공개 확인 범위가 다른 지표
     (입주량·미분양·K-HAI)는 카드 안에 '부산 전체 기준'이라고 밝힌다.
   ─ 색: v427 애플 iOS 시스템 팔레트 — 블루 #007AFF·인디고 #5856D6·민트 #00C7BE/#00A896·
     오렌지 #FF9500·코랄 #FF5E3A, 라이트 카드 #FFFFFF·서피스 #F5F5F7, 다크 #1C1C1E/#2C2C2E.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v428md) return;
  window.__sg5v428md = 1;

  var D = document, W = window;
  function $(id) { return D.getElementById(id); }
  function safe(tag, fn) { try { return fn(); } catch (e) { try { console.warn('[v428]', tag, e && e.message); } catch (e2) {} } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function nfmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function f1(n) { return (Math.round(n * 10) / 10).toFixed(1); }
  function sgn(n) { return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(1); }
  function isDark() { return (D.documentElement.getAttribute('data-theme') || '') === 'dark'; }
  function AC() { return isDark() ? '#A1A1A6' : '#6E6E73'; }
  function OKC() { return isDark() ? '#5CE0D2' : '#00796B'; }
  function WNC() { return isDark() ? '#FF8A75' : '#C93400'; }
  function DBC() { return isDark() ? '#64D2FF' : '#0066CC'; }
  function DDT() { return isDark() ? '#9B99FF' : '#4A48C4'; }
  function ORT() { return isDark() ? '#FF9F0A' : '#C93400'; }

  var DATA = null;
  var ST = {
    tab: 'region',        /* region | econ */
    region: '부산 전체',
    period: 'all',        /* econ: 5y | all */
    sheetOpen: false,
    sheetPick: '부산 전체'
  };

  var REGIONS16 = ['강서구', '금정구', '기장군', '남구', '동구', '동래구', '부산진구', '북구', '사상구', '사하구', '서구', '수영구', '연제구', '영도구', '중구', '해운대구'];
  var QUICK = ['금정구', '부산진구', '해운대구'];

  /* 경제지표 시계열 — 공개 공식 통계에서 확인한 값만 (2026-12-17 확인) */
  var ECON = {
    years: [2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
    cap:   [1763.9, 1940.9, 2123.0, 2333.6, 2642.9, 2987.8, 3600.8, 4606.9, 4766.6, 4478.1, 4749.4, 5098.2, 5513.7],
    m2:    [1869.6, 2031.9, 2186.7, 2336.4, 2470.5, 2623.8, 2914.7, 3246.8, 3565.4, 3701.8, 3822.9, 3993.7, 4283.9],
    gdp:   [1638.5, 1740.8, 1833.0, 1934.2, 2007.0, 2040.6, 2058.5, 2223.7, 2328.2, 2407.6, 2564.2, 2676.7, 2958.7],
    lastLabel: '2026.09',
    labels: ['2014', '2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026.09']
  };

  /* ④ 입주물량·미분양 — 공개 자료 확인치 (부산 전체) */
  var SUPPLY = {
    moveYears: [2025, 2026, 2027, 2028, 2029],
    moveBusan: [17827, 15134, 17835, 6781, 11752],
    moveGeumjeong: [0, 510, 994, 0, 743],
    unsold: [
      { m: '2025-11', v: 7727, pre: 5072, post: 2655 },
      { m: '2025-12', v: 7541, pre: 4948, post: 2593 },
      { m: '2026-01', v: 7584, pre: 4335, post: 3249 },
      { m: '2026-02', v: 7236, pre: 4100, post: 3136 },
      { m: '2026-03', v: 7224, pre: 4189, post: 3035 },
      { m: '2026-04', v: 8654, pre: 5731, post: 2923 },
      { m: '2026-05', v: 8292, pre: 5347, post: 2945 },
      { m: '2026-06', v: 8071, pre: 4779, post: 3292 },
      { m: '2026-07', v: 8379, pre: 5126, post: 3253 },
      { m: '2026-08', v: 7594, pre: 4625, post: 2969 },
      { m: '2026-09', v: 6928, pre: 4473, post: 2455 },
      { m: '2026-10', v: 6625, pre: 4073, post: 2552 }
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
    if ($('mdStyle')) return;
    var css = [
      '#sg5MarketDataAnalysis{--mdb:#007AFF;--mdbd:#0066CC;--mdbt:#0066CC;--mdi:#5856D6;--mdm:#00A896;--mdm2:#00C7BE;--mdo:#FF9500;--mdc:#FF5E3A;--mdk:#1D1D1F;--mdk2:#48484A;--mdk3:#6E6E73;--mdl:#E5E5EA;--mdcard:#FFFFFF;--mdsoft:#F2F2F7;--mdbg:#F5F5F7;--mdok:rgba(0,199,190,.12);--mdwarn:rgba(255,94,58,.11);}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis{--mdb:#0A84FF;--mdbd:#0A6FD6;--mdbt:#7DC0FF;--mdi:#5E5CE6;--mdm:#00C7BE;--mdm2:#00C7BE;--mdo:#FF9F0A;--mdc:#FF453A;--mdk:#F5F5F7;--mdk2:#C7C7CC;--mdk3:#A1A1A6;--mdl:#38383A;--mdcard:#1C1C1E;--mdsoft:#2C2C2E;--mdbg:#000;--mdok:rgba(0,199,190,.16);--mdwarn:rgba(255,69,58,.16);}',
      '#sg5MarketDataAnalysis .md-wrap{margin-top:10px;}',
      '#sg5MarketDataAnalysis .md-top{background:var(--mdcard);border:1px solid var(--mdl);border-radius:22px;padding:12px;box-shadow:0 2px 12px rgba(0,0,0,.04);}',
      '#sg5MarketDataAnalysis .md-seg{display:grid;grid-template-columns:1fr 1fr;background:var(--mdsoft);border-radius:14px;padding:3px;gap:2px;}',
      '#sg5MarketDataAnalysis .md-seg button{appearance:none;border:0;background:transparent;color:var(--mdk2);font-weight:700;font-size:14px;line-height:1.2;padding:11px 6px;border-radius:11px;min-height:44px;cursor:pointer;}',
      '#sg5MarketDataAnalysis .md-seg button.on{background:var(--mdbd);color:#fff;box-shadow:0 2px 8px rgba(0,122,255,.28);}',
      '#sg5MarketDataAnalysis .md-regrow{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px;align-items:center;}',
      '#sg5MarketDataAnalysis .md-regbtn{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border-radius:14px;border:1.5px solid var(--mdb);background:rgba(0,122,255,.08);color:var(--mdbt);font-weight:800;font-size:15px;line-height:1;cursor:pointer;}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .md-regbtn{background:rgba(10,132,255,.18);}',
      '#sg5MarketDataAnalysis .md-regbtn i{font-style:normal;font-size:12px;opacity:.85;}',
      '#sg5MarketDataAnalysis .md-quick{display:flex;gap:6px;flex-wrap:wrap;}',
      '#sg5MarketDataAnalysis .md-quick button{min-height:40px;padding:0 12px;border-radius:12px;border:1px solid var(--mdl);background:var(--mdcard);color:var(--mdk2);font-weight:700;font-size:13px;line-height:1;cursor:pointer;}',
      '#sg5MarketDataAnalysis .md-quick button.on{background:var(--mdbd);border-color:var(--mdbd);color:#fff;}',
      '#sg5MarketDataAnalysis .md-anchors{display:flex;gap:6px;overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:10px;padding-bottom:2px;scrollbar-width:none;}',
      '#sg5MarketDataAnalysis .md-anchors::-webkit-scrollbar{display:none;}',
      '#sg5MarketDataAnalysis .md-anchors button{flex:0 0 auto;min-height:40px;padding:0 12px;border-radius:999px;border:0;background:var(--mdsoft);color:var(--mdk2);font-weight:700;font-size:13px;line-height:1;cursor:pointer;white-space:nowrap;}',
      '#sg5MarketDataAnalysis .md-anchors button:active{background:rgba(0,122,255,.15);color:var(--mdb);}',
      '#sg5MarketDataAnalysis .md-card{background:var(--mdcard);border:1px solid var(--mdl);border-radius:22px;padding:15px 14px 14px;margin-top:12px;box-shadow:0 2px 12px rgba(0,0,0,.04);}',
      '#sg5MarketDataAnalysis .md-h{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;}',
      '#sg5MarketDataAnalysis .md-h h3{margin:0;font-size:17px;line-height:1.3;font-weight:800;color:var(--mdk);letter-spacing:-.02em;}',
      '#sg5MarketDataAnalysis .md-h p{margin:3px 0 0;font-size:12px;line-height:1.45;color:var(--mdk3);}',
      '#sg5MarketDataAnalysis .md-pill{flex:0 0 auto;display:inline-flex;align-items:center;gap:4px;border-radius:999px;padding:5px 10px;font-weight:800;font-size:12px;line-height:1.2;white-space:nowrap;}',
      '#sg5MarketDataAnalysis .md-pill.ok{background:var(--mdok);color:#00796B;}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .md-pill.ok{color:#5CE0D2;}',
      '#sg5MarketDataAnalysis .md-pill.warn{background:var(--mdwarn);color:#C93400;}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .md-pill.warn{color:#FF8A75;}',
      '#sg5MarketDataAnalysis .md-pill.blue{background:rgba(0,122,255,.11);color:#0051B3;}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .md-pill.blue{color:#7DC0FF;}',
      '#sg5MarketDataAnalysis .md-tabs{display:flex;gap:5px;margin:10px 0 4px;}',
      '#sg5MarketDataAnalysis .md-tabs button{flex:1;min-height:38px;border-radius:11px;border:1px solid var(--mdl);background:var(--mdcard);color:var(--mdk2);font-weight:700;font-size:12.5px;line-height:1;cursor:pointer;}',
      '#sg5MarketDataAnalysis .md-tabs button.on{background:var(--mdk);color:var(--mdcard);border-color:var(--mdk);}',
      '#sg5MarketDataAnalysis .md-kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px;}',
      '#sg5MarketDataAnalysis .md-kpi{background:var(--mdsoft);border-radius:14px;padding:9px 8px;text-align:center;}',
      '#sg5MarketDataAnalysis .md-kpi small{display:block;font-size:10.5px;color:var(--mdk3);font-weight:700;line-height:1.25;}',
      '#sg5MarketDataAnalysis .md-kpi b{display:block;margin-top:3px;font-size:16px;color:var(--mdk);font-weight:800;letter-spacing:-.02em;}',
      '#sg5MarketDataAnalysis .md-kpi em{font-style:normal;font-size:10.5px;color:var(--mdk3);}',
      '#sg5MarketDataAnalysis .md-svg{display:block;width:100%;height:auto;margin-top:8px;}',
      '#sg5MarketDataAnalysis .md-legend{display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:8px;font-size:11.5px;color:var(--mdk2);}',
      '#sg5MarketDataAnalysis .md-legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px;}',
      '#sg5MarketDataAnalysis .md-note{margin:9px 0 0;font-size:11.5px;line-height:1.55;color:var(--mdk3);}',
      '#sg5MarketDataAnalysis .md-note b{color:var(--mdk2);}',
      '#sg5MarketDataAnalysis .md-src{margin:8px 0 0;padding-top:8px;border-top:1px dashed var(--mdl);font-size:11px;line-height:1.5;color:var(--mdk3);}',
      /* treemap */
      '#sg5MarketDataAnalysis .md-tree{position:relative;width:100%;aspect-ratio:1.85/1;min-height:200px;margin-top:10px;border-radius:16px;overflow:hidden;background:var(--mdsoft);}',
      '#sg5MarketDataAnalysis .md-cell{position:absolute;box-sizing:border-box;border:1.5px solid var(--mdcard);border-radius:7px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;overflow:hidden;padding:2px;cursor:default;}',
      '#sg5MarketDataAnalysis .md-cell b{font-size:11.5px;line-height:1.15;font-weight:800;letter-spacing:-.03em;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '#sg5MarketDataAnalysis .md-cell span{font-size:12.5px;font-weight:800;line-height:1.2;margin-top:1px;}',
      '#sg5MarketDataAnalysis .md-cell small{font-size:9.5px;line-height:1.1;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '#sg5MarketDataAnalysis .md-cell.up{background:linear-gradient(135deg,#FFB340,#FF7A45);color:#2B0B00;}',
      '#sg5MarketDataAnalysis .md-cell.up2{background:linear-gradient(135deg,#FF8A3D,#FF5E3A);color:#2B0B00;}',
      '#sg5MarketDataAnalysis .md-cell.flat{background:#6E6E73;color:#fff;}',
      '#sg5MarketDataAnalysis .md-cell.down{background:linear-gradient(135deg,#0071E3,#0057B8);color:#fff;}',
      '#sg5MarketDataAnalysis .md-cell.down2{background:linear-gradient(135deg,#5856D6,#3F3DB5);color:#fff;}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .md-cell.up{background:linear-gradient(135deg,#FFB340,#FF8A3D);color:#2B0B00;}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .md-cell.up2{background:linear-gradient(135deg,#FF8A3D,#FF453A);color:#1F0600;}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .md-cell.flat{background:#636366;color:#fff;}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .md-cell.down{background:linear-gradient(135deg,#0068D6,#0A4FA8);color:#fff;}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .md-cell.down2{background:linear-gradient(135deg,#5856D6,#3A38A8);color:#fff;}',
      /* bottom sheet */
      '#mdSheet{position:fixed;inset:0;z-index:2140;display:none;}',
      '#mdSheet.open{display:block;}',
      '#mdSheet .md-sh-bd{position:absolute;inset:0;background:rgba(0,0,0,.42);}',
      '#mdSheet .md-sh{position:absolute;left:0;right:0;bottom:0;background:var(--mdcard,#fff);border-radius:22px 22px 0 0;padding:16px 14px calc(16px + env(safe-area-inset-bottom,0px));max-height:86vh;overflow:auto;box-shadow:0 -8px 30px rgba(0,0,0,.25);}',
      '#mdSheet .md-sh-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;}',
      '#mdSheet .md-sh-h b{font-size:17px;color:var(--mdk,#1D1D1F);letter-spacing:-.02em;}',
      '#mdSheet .md-sh-x{width:44px;height:44px;border:0;background:transparent;border-radius:50%;font-size:19px;color:#6E6E73;cursor:pointer;}',
      '#mdSheet .md-note{color:#6E6E73;}',
      ':root[data-theme="dark"] #mdSheet .md-note{color:#A1A1A6;}',
      '#mdSheet .md-sh-all{width:100%;min-height:46px;border-radius:14px;border:1.5px solid #007AFF;background:rgba(0,122,255,.08);color:#0066CC;font-weight:800;font-size:15px;line-height:1;cursor:pointer;margin-bottom:10px;}',
      '#mdSheet .md-sh-all.on{background:#007AFF;color:#fff;}',
      '#mdSheet .md-sh-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;}',
      '#mdSheet .md-sh-grid button{min-height:48px;border-radius:12px;border:1px solid #E5E5EA;background:#fff;color:#1D1D1F;font-weight:700;font-size:14.5px;line-height:1;cursor:pointer;}',
      '#mdSheet .md-sh-grid button.on{background:rgba(0,122,255,.10);border-color:#007AFF;color:#007AFF;}',
      ':root[data-theme="dark"] #mdSheet .md-sh{background:#1C1C1E;}',
      ':root[data-theme="dark"] #mdSheet .md-sh-h b{color:#F5F5F7;}',
      ':root[data-theme="dark"] #mdSheet .md-sh-grid button{background:#2C2C2E;border-color:#38383A;color:#F5F5F7;}',
      ':root[data-theme="dark"] #mdSheet .md-sh-grid button.on{background:rgba(10,132,255,.22);border-color:#0A84FF;color:#7DC0FF;}',
      ':root[data-theme="dark"] #mdSheet .md-sh-all{background:rgba(10,132,255,.18);border-color:#0A84FF;color:#7DC0FF;}',
      ':root[data-theme="dark"] #mdSheet .md-sh-all.on{background:#0A84FF;color:#04121F;}',
      /* share */
      '#sg5MarketDataAnalysis .md-share{display:grid;gap:8px;margin-top:14px;}',
      '#sg5MarketDataAnalysis .md-share .kk-btn{display:flex;align-items:center;justify-content:center;gap:7px;min-height:50px;border-radius:14px;border:0;background:#FEE500;color:#191919;font-weight:800;font-size:15px;line-height:1;cursor:pointer;}',
      '#sg5MarketDataAnalysis .md-share .kk-btn svg{width:20px;height:20px;}',
      '#sg5MarketDataAnalysis .md-share .ghost{display:flex;align-items:center;justify-content:center;min-height:46px;border-radius:14px;border:1.5px solid var(--mdl);background:var(--mdcard);color:var(--mdk);font-weight:700;font-size:14px;line-height:1;cursor:pointer;}',
      '#sg5MarketDataAnalysis .md-msg{min-height:16px;margin-top:6px;font-size:12px;color:var(--mdm);text-align:center;}',
      '#sg5MarketDataAnalysis .md-two{display:grid;grid-template-columns:1fr;gap:0;}',
      '#sg5MarketDataAnalysis .md-sub{font-size:12.5px;font-weight:800;color:var(--mdk);margin:12px 0 0;display:flex;align-items:center;gap:6px;}',
      '#sg5MarketDataAnalysis .md-sub i{width:8px;height:8px;border-radius:50%;background:var(--mdb);display:inline-block;}',
      '@media(min-width:700px){#sg5MarketDataAnalysis .md-kpis{grid-template-columns:repeat(3,1fr);} #mdSheet .md-sh{left:50%;right:auto;width:420px;transform:translateX(-50%);border-radius:22px;bottom:24px;}}'
    ].join('\n');
    var el = D.createElement('style');
    el.id = 'mdStyle';
    el.textContent = css;
    D.head.appendChild(el);
  }

  /* ── 공통 유틸 ──────────────────────────────────────────────────────── */
  function mean(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return a.length ? s / a.length : 0; }
  function std(a) { var m = mean(a), s = 0; for (var i = 0; i < a.length; i++) s += (a[i] - m) * (a[i] - m); return Math.sqrt(s / (a.length || 1)); }
  function shortName(n) {
    return String(n || '').replace(/\(.*?\)\s*$/g, '').replace(/\s*아파트\s*$/g, '').replace(/^부산\s*/, '').trim() || n;
  }
  function chgClass(c) { if (c >= 6) return 'up2'; if (c >= 1) return 'up'; if (c > -1) return 'flat'; if (c > -6) return 'down'; return 'down2'; }
  function chgInk(c) { return c >= 1 ? '#C93400' : c <= -1 ? '#0051B3' : '#6E6E73'; }
  function eok(v) { return (Math.round(v * 100) / 100).toFixed(2).replace(/\.?0+$/, '') + '억'; }
  function yi(v) { return (Math.round(v * 10) / 10).toFixed(1); }

  /* ── 트리맵 (squarified) ─────────────────────────────────────────────── */
  function squarify(items, X, Y, Wd, Ht) {
    var out = [];
    var total = 0, i;
    for (i = 0; i < items.length; i++) total += items[i].v;
    if (!total || !Wd || !Ht) return out;
    var arr = items.slice().sort(function (a, b) { return b.v - a.v; });
    for (i = 0; i < arr.length; i++) arr[i]._a = arr[i].v / total * Wd * Ht;
    function worst(row, side) {
      var s = 0, mx = 0, mn = Infinity;
      for (var j = 0; j < row.length; j++) { s += row[j]._a; if (row[j]._a > mx) mx = row[j]._a; if (row[j]._a < mn) mn = row[j]._a; }
      if (!s || !mn) return Infinity;
      return Math.max(side * side * mx / (s * s), s * s / (side * side * mn));
    }
    var x = X, y = Y, w = Wd, h = Ht, idx = 0;
    while (idx < arr.length && w > 0.001 && h > 0.001) {
      var row = [], side = Math.min(w, h), best = Infinity;
      while (idx < arr.length) {
        var cand = row.concat([arr[idx]]);
        var wr = worst(cand, side);
        if (row.length && wr > best) break;
        row = cand; best = wr; idx++;
      }
      var s = 0, j;
      for (j = 0; j < row.length; j++) s += row[j]._a;
      if (w >= h) {
        var cw = s / h, cy = y;
        for (j = 0; j < row.length; j++) { var ih = row[j]._a / cw; out.push({ it: row[j], x: x, y: cy, w: cw, h: ih }); cy += ih; }
        x += cw; w -= cw;
      } else {
        var rh = s / w, cx = x;
        for (j = 0; j < row.length; j++) { var iw = row[j]._a / rh; out.push({ it: row[j], x: cx, y: y, w: iw, h: rh }); cx += iw; }
        y += rh; h -= rh;
      }
    }
    return out;
  }

  function treemapHtml(list) {
    var items = (list || []).filter(function (d) { return d && d.n > 0; }).map(function (d) { return { v: d.n, d: d }; });
    if (!items.length) return '<div class="md-note">이 지역은 확인된 표본 단지가 부족해 시황 트리맵을 그리지 않습니다.</div>';
    var cells = squarify(items, 0, 0, 100, 55);
    var html = '<div class="md-tree" role="img" aria-label="대표 아파트 단지 최근 6개월 평당가 등락률 트리맵">';
    cells.forEach(function (c) {
      var d = c.it.d;
      var wpc = c.w, hpc = c.h / 55 * 100;
      var cls = chgClass(d.chg);
      var small = (wpc < 17 || hpc < 20);
      var tiny = (wpc < 11 || hpc < 12);
      var label = tiny ? '' : '<b>' + esc(shortName(d.name)) + '</b>';
      var sub = (small || tiny) ? '' : '<small>' + esc(d.dong) + ' · ' + d.n + '건</small>';
      html += '<div class="md-cell ' + cls + '" style="left:' + c.x.toFixed(2) + '%;top:' + (c.y / 55 * 100).toFixed(2) + '%;width:' + wpc.toFixed(2) + '%;height:' + hpc.toFixed(2) + '%;" title="' + esc(d.name) + ' · ' + esc(d.dong) + ' · ' + d.n + '건 · ' + sgn(d.chg) + '%">'
        + label + '<span>' + sgn(d.chg) + '%</span>' + sub + '</div>';
    });
    html += '</div>';
    return html;
  }

  /* ── 선 그래프 공통 ─────────────────────────────────────────────────── */
  function uid() { return 'mdg' + Math.floor(Math.random() * 1e6); }
  function pathFrom(pts) {
    return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
  }
  function lineChartSvg(vals, labels, opt) {
    opt = opt || {};
    var Wd = 640, Ht = opt.height || 220, L = 38, R = 12, T = 14, B = 24;
    var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
    if (opt.min != null) min = Math.min(min, opt.min);
    if (opt.max != null) max = Math.max(max, opt.max);
    var span = (max - min) || 1; min -= span * 0.12; max += span * 0.12;
    function X(i) { return L + (vals.length === 1 ? 0.5 : i / (vals.length - 1)) * (Wd - L - R); }
    function Y(v) { return T + (1 - (v - min) / (max - min)) * (Ht - T - B); }
    var pts = vals.map(function (v, i) { return [X(i), Y(v)]; });
    var gid = uid();
    var s = '<svg class="md-svg" viewBox="0 0 ' + Wd + ' ' + Ht + '" role="img">';
    s += '<defs><linearGradient id="' + gid + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="' + (opt.color || '#007AFF') + '" stop-opacity=".24"/><stop offset="1" stop-color="' + (opt.color || '#007AFF') + '" stop-opacity="0"/></linearGradient></defs>';
    if (opt.bands) opt.bands.forEach(function (b) { s += '<rect x="' + L + '" y="' + T + '" width="' + (Wd - L - R) + '" height="' + (Ht - T - B) + '" fill="' + b.fill + '"/>'; });
    var ticks = opt.ticks || 3;
    for (var t = 0; t <= ticks; t++) {
      var v = min + (max - min) * t / ticks;
      s += '<line x1="' + L + '" x2="' + (Wd - R) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="' + (opt.grid || '#E5E5EA') + '" stroke-width="1" stroke-dasharray="2 4"/>';
      s += '<text x="' + (L - 6) + '" y="' + (Y(v) + 3.5).toFixed(1) + '" text-anchor="end" font-size="10.5" fill="' + (opt.axis || AC()) + '">' + (opt.fmtY ? opt.fmtY(v) : yi(v)) + '</text>';
    }
    if (opt.mean != null) {
      var ym = Y(opt.mean);
      s += '<line x1="' + L + '" x2="' + (Wd - R) + '" y1="' + ym.toFixed(1) + '" y2="' + ym.toFixed(1) + '" stroke="' + (opt.meanColor || '#48484A') + '" stroke-width="1.4" stroke-dasharray="5 4"/>';
      var mw = 92, mx = L + 2, my = ym - 19;
      if (my < 2) my = ym + 5;
      s += '<rect x="' + mx + '" y="' + my.toFixed(1) + '" rx="7" ry="7" width="' + mw + '" height="17" fill="' + (opt.meanBg || '#48484A') + '"/>';
      s += '<text x="' + (mx + mw / 2) + '" y="' + (my + 12.2).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFFFFF">' + esc(opt.meanLabel || ('평균 ' + yi(opt.mean))) + '</text>';
    }
    s += '<path d="' + pathFrom(pts) + ' L' + pts[pts.length - 1][0].toFixed(1) + ' ' + (Ht - B) + ' L' + pts[0][0].toFixed(1) + ' ' + (Ht - B) + ' Z" fill="url(#' + gid + ')"/>';
    s += '<path d="' + pathFrom(pts) + '" fill="none" stroke="' + (opt.color || '#007AFF') + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>';
    pts.forEach(function (p, i) {
      s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (i === pts.length - 1 ? 4.5 : 2.8) + '" fill="' + (opt.dot || opt.color || '#007AFF') + '" stroke="#fff" stroke-width="1.4"><title>' + esc(labels[i]) + ' · ' + (opt.fmtTip ? opt.fmtTip(vals[i]) : yi(vals[i])) + '</title></circle>';
    });
    labels.forEach(function (lb, i) {
      if (opt.xevery && (i % opt.xevery !== 0) && i !== labels.length - 1) return;
      s += '<text x="' + X(i).toFixed(1) + '" y="' + (Ht - 6) + '" text-anchor="middle" font-size="10" fill="' + (opt.axis || AC()) + '">' + esc(lb) + '</text>';
    });
    s += '</svg>';
    return s;
  }

  /* 막대 그래프 (평균 기준 mint/coral) */
  function barChartSvg(values, labels, opt) {
    opt = opt || {};
    var Wd = 640, Ht = opt.height || 190, L = 44, R = 10, T = 16, B = 24;
    var mx = Math.max.apply(null, values) || 1; mx = mx * 1.12;
    var bw = (Wd - L - R) / values.length;
    var gid = uid();
    var s = '<svg class="md-svg" viewBox="0 0 ' + Wd + ' ' + Ht + '" role="img">';
    s += '<defs><linearGradient id="' + gid + 'o" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FF9500"/><stop offset="1" stop-color="#FF5E3A"/></linearGradient><linearGradient id="' + gid + 'm" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#00C7BE"/><stop offset="1" stop-color="#00A896"/></linearGradient></defs>';
    values.forEach(function (v, i) {
      var h = Math.max(2, (v / mx) * (Ht - T - B));
      var x = L + bw * i + bw * 0.16, w = bw * 0.68;
      var isOver = opt.mean != null && v > opt.mean;
      var fill = isOver ? 'url(#' + gid + 'o)' : 'url(#' + gid + 'm)';
      s += '<rect x="' + x.toFixed(1) + '" y="' + (Ht - B - h).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + Math.min(5, w / 2).toFixed(1) + '" fill="' + fill + '"><title>' + esc(labels[i]) + ' · ' + nfmt(v) + (opt.unit || '') + '</title></rect>';
      if (opt.showVal) s += '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (Ht - B - h - 4).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="700" fill="' + (opt.axis || AC()) + '">' + nfmt(v) + '</text>';
    });
    labels.forEach(function (lb, i) {
      if (opt.xskip && (i % opt.xskip) !== 0 && i !== labels.length - 1) return;
      s += '<text x="' + (L + bw * i + bw / 2).toFixed(1) + '" y="' + (Ht - 6) + '" text-anchor="middle" font-size="10" fill="' + (opt.axis || AC()) + '">' + esc(lb) + '</text>';
    });
    if (opt.mean != null) {
      var ym = T + (1 - opt.mean / mx) * (Ht - T - B);
      s += '<line x1="' + L + '" x2="' + (Wd - R) + '" y1="' + ym.toFixed(1) + '" y2="' + ym.toFixed(1) + '" stroke="#48484A" stroke-width="1.5" stroke-dasharray="5 4"/>';
      var lb = opt.meanLabel || ('평균 ' + nfmt(opt.mean));
      var mw = Math.max(84, Math.min(lb.length * 10.5 + 24, 180));
      var bx = Wd - R - mw, by = ym - 20; if (by < 1) by = ym + 4;
      s += '<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" rx="7" ry="7" width="' + mw + '" height="17" fill="#48484A"/>';
      s += '<text x="' + (bx + mw / 2).toFixed(1) + '" y="' + (by + 12.2).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">' + esc(lb) + '</text>';
    }
    s += '</svg>';
    return s;
  }

  /* ── 전세가율 차트 (좋음 ≤60% / 유의 ≥70% 음영 + 평균 점선) ─────────── */
  function jeonseChartSvg(rows) {
    if (!rows || !rows.length) return '<div class="md-note">이 지역은 전세 실거래 표본이 적어 전세가율을 그리지 않습니다.</div>';
    var vals = rows.map(function (d) { return d.rate; });
    var labels = rows.map(function (d) { return d.m; });
    var Wd = 640, Ht = 214, L = 38, R = 12, T = 14, B = 24;
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals);
    var lo = Math.min(50, Math.floor(mn - 4)), hi = Math.max(78, Math.ceil(mx + 3));
    if (hi - lo < 20) hi = lo + 20;
    var meanV = mean(vals);
    function X(i) { return L + (rows.length === 1 ? 0.5 : i / (rows.length - 1)) * (Wd - L - R); }
    function Y(v) { return T + (1 - (v - lo) / (hi - lo)) * (Ht - T - B); }
    var gid = uid();
    var s = '<svg class="md-svg" viewBox="0 0 ' + Wd + ' ' + Ht + '" role="img" aria-label="월별 전세가율 추이">';
    s += '<defs><linearGradient id="' + gid + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#007AFF" stop-opacity=".22"/><stop offset="1" stop-color="#007AFF" stop-opacity="0"/></linearGradient></defs>';
    /* 좋음 구간: 60% 이하 민트 */
    var y60 = Y(60), y70 = Y(70);
    s += '<rect x="' + L + '" y="' + y60.toFixed(1) + '" width="' + (Wd - L - R) + '" height="' + Math.max(0, (Ht - B) - y60).toFixed(1) + '" fill="rgba(0,199,190,.13)"/>';
    /* 유의 구간: 70% 이상 코랄 */
    s += '<rect x="' + L + '" y="' + T + '" width="' + (Wd - L - R) + '" height="' + Math.max(0, y70 - T).toFixed(1) + '" fill="rgba(255,94,58,.11)"/>';
    s += '<text x="' + (Wd - R - 3) + '" y="' + (Ht - B - 5).toFixed(1) + '" text-anchor="end" font-size="10.5" font-weight="800" fill="' + OKC() + '">좋음 구간 · 60% 이하</text>';
    s += '<text x="' + (L + 4) + '" y="' + (T + 13).toFixed(1) + '" text-anchor="start" font-size="10.5" font-weight="800" fill="' + WNC() + '">유의 구간 · 70% 이상</text>';
    [lo, 60, 70, hi].forEach(function (v, i) {
      if (i === 0 || i === 3) {
        s += '<line x1="' + L + '" x2="' + (Wd - R) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="#E5E5EA" stroke-width="1" stroke-dasharray="2 4"/>';
        s += '<text x="' + (L - 6) + '" y="' + (Y(v) + 3.5).toFixed(1) + '" text-anchor="end" font-size="10.5" fill="' + AC() + '">' + v + '%</text>';
      } else {
        s += '<text x="' + (L - 6) + '" y="' + (Y(v) + 3.5).toFixed(1) + '" text-anchor="end" font-size="10" font-weight="700" fill="' + AC() + '">' + v + '%</text>';
      }
    });
    var ym = Y(meanV);
    s += '<line x1="' + L + '" x2="' + (Wd - R) + '" y1="' + ym.toFixed(1) + '" y2="' + ym.toFixed(1) + '" stroke="#48484A" stroke-width="1.4" stroke-dasharray="5 4"/>';
    var mtxt = '평균 ' + yi(meanV) + '%', mw = 84, mby = ym - 19; if (mby < 2) mby = ym + 4;
    s += '<rect x="' + (L + 2) + '" y="' + mby.toFixed(1) + '" rx="7" ry="7" width="' + mw + '" height="17" fill="#48484A"/><text x="' + (L + 2 + mw / 2) + '" y="' + (mby + 12.2).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">' + mtxt + '</text>';
    var pts = rows.map(function (d, i) { return [X(i), Y(d.rate)]; });
    s += '<path d="' + pathFrom(pts) + ' L' + pts[pts.length - 1][0].toFixed(1) + ' ' + (Ht - B) + ' L' + pts[0][0].toFixed(1) + ' ' + (Ht - B) + ' Z" fill="url(#' + gid + ')"/>';
    s += '<path d="' + pathFrom(pts) + '" fill="none" stroke="#007AFF" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>';
    pts.forEach(function (p, i) {
      s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (i === pts.length - 1 ? 4.6 : 2.8) + '" fill="#007AFF" stroke="#fff" stroke-width="1.4"><title>' + esc(rows[i].m) + ' 전세가율 ' + rows[i].rate + '%</title></circle>';
    });
    rows.forEach(function (d, i) {
      if (i % 2 !== 0 && i !== rows.length - 1) return;
      var mm = d.m.slice(4);
      s += '<text x="' + X(i).toFixed(1) + '" y="' + (Ht - 6) + '" text-anchor="middle" font-size="10" fill="' + AC() + '">' + Number(mm) + '월</text>';
    });
    s += '</svg>';
    return s;
  }

  /* ── M2 / GDP 대비 시가총액 비율 차트 (평균±0.5σ 좋음/유의 음영) ─────── */
  function ratioChartSvg(labels, ratios, opt) {
    opt = opt || {};
    var Wd = 640, Ht = 250, L = 42, R = 44, T = 14, B = 24;
    var m = mean(ratios), sd = std(ratios);
    var lo = Math.min.apply(null, ratios), hi = Math.max.apply(null, ratios);
    var lom = Math.max(0, Math.floor((lo - sd) / 10) * 10), him = Math.ceil((hi + sd * 0.4) / 10) * 10;
    function X(i) { return L + (ratios.length === 1 ? 0.5 : i / (ratios.length - 1)) * (Wd - L - R); }
    function Y(v) { return T + (1 - (v - lom) / (him - lom)) * (Ht - T - B); }
    var gid = uid();
    var s = '<svg class="md-svg" viewBox="0 0 ' + Wd + ' ' + Ht + '" role="img">';
    s += '<defs><linearGradient id="' + gid + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#007AFF" stop-opacity=".24"/><stop offset="1" stop-color="#007AFF" stop-opacity="0"/></linearGradient></defs>';
    var yGood = Y(m - sd * 0.5), yWarn = Y(m + sd * 0.5);
    s += '<rect x="' + L + '" y="' + yGood.toFixed(1) + '" width="' + (Wd - L - R) + '" height="' + Math.max(0, (Ht - B) - yGood).toFixed(1) + '" fill="rgba(0,199,190,.13)"/>';
    s += '<rect x="' + L + '" y="' + T + '" width="' + (Wd - L - R) + '" height="' + Math.max(0, yWarn - T).toFixed(1) + '" fill="rgba(255,94,58,.11)"/>';
    s += '<text x="' + (Wd - R - 4) + '" y="' + (Ht - B - 5).toFixed(1) + '" text-anchor="end" font-size="10.5" font-weight="800" fill="' + OKC() + '">좋음 구간</text>';
    s += '<text x="' + (L + 4) + '" y="' + (T + 13).toFixed(1) + '" text-anchor="start" font-size="10.5" font-weight="800" fill="' + WNC() + '">유의 구간</text>';
    var step = (him - lom) <= 60 ? 10 : 20;
    for (var v = Math.ceil(lom / step) * step; v <= him; v += step) {
      s += '<line x1="' + L + '" x2="' + (Wd - R) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="#E5E5EA" stroke-width="1" stroke-dasharray="2 4"/>';
      s += '<text x="' + (L - 6) + '" y="' + (Y(v) + 3.5).toFixed(1) + '" text-anchor="end" font-size="10.5" fill="' + AC() + '">' + v + '%</text>';
    }
    var ym = Y(m);
    s += '<line x1="' + L + '" x2="' + (Wd - R) + '" y1="' + ym.toFixed(1) + '" y2="' + ym.toFixed(1) + '" stroke="#48484A" stroke-width="1.4" stroke-dasharray="5 4"/>';
    var mtxt = '평균 ' + yi(m) + '%', mw = 80, mby = ym - 19; if (mby < 2) mby = ym + 4;
    s += '<rect x="' + (L + 2) + '" y="' + mby.toFixed(1) + '" rx="7" ry="7" width="' + mw + '" height="17" fill="#48484A"/><text x="' + (L + 2 + mw / 2) + '" y="' + (mby + 12.2).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">' + mtxt + '</text>';
    var pts = ratios.map(function (r, i) { return [X(i), Y(r)]; });
    s += '<path d="' + pathFrom(pts) + ' L' + pts[pts.length - 1][0].toFixed(1) + ' ' + (Ht - B) + ' L' + pts[0][0].toFixed(1) + ' ' + (Ht - B) + ' Z" fill="url(#' + gid + ')"/>';
    s += '<path d="' + pathFrom(pts) + '" fill="none" stroke="' + (opt.color || '#007AFF') + '" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>';
    pts.forEach(function (p, i) {
      s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (i === pts.length - 1 ? 5 : 2.8) + '" fill="' + (opt.color || '#007AFF') + '" stroke="#fff" stroke-width="1.4"><title>' + esc(labels[i]) + ' · ' + yi(ratios[i]) + '%</title></circle>';
    });
    labels.forEach(function (lb, i) {
      if (i % 3 !== 0 && i !== labels.length - 1) return;
      s += '<text x="' + X(i).toFixed(1) + '" y="' + (Ht - 6) + '" text-anchor="middle" font-size="10" fill="' + AC() + '">' + esc(lb) + '</text>';
    });
    /* 최신 값 라벨 */
    var lx = pts[pts.length - 1][0], ly = pts[pts.length - 1][1];
    var lyy = ly - 10; if (lyy < T + 12) lyy = ly + 20;
    var lcol = opt.color === '#5856D6' ? DDT() : DBC();
    s += '<text x="' + (lx - 6).toFixed(1) + '" y="' + lyy.toFixed(1) + '" text-anchor="end" font-size="12" font-weight="800" fill="' + lcol + '">' + yi(ratios[ratios.length - 1]) + '%</text>';
    s += '</svg>';
    return s;
  }

  /* 두 계열 비교선 (시가총액 vs M2/GDP) */
  function dualLineSvg(labels, a, b, names, colors) {
    var Wd = 640, Ht = 180, L = 46, R = 74, T = 12, B = 22;
    var rawMax = Math.max(Math.max.apply(null, a), Math.max.apply(null, b));
    var step0 = rawMax > 4000 ? 1000 : rawMax > 1000 ? 500 : 100;
    var mx = Math.ceil(rawMax * 1.08 / step0) * step0;
    function X(i) { return L + (i / (a.length - 1)) * (Wd - L - R); }
    function Y(v) { return T + (1 - v / mx) * (Ht - T - B); }
    var s = '<svg class="md-svg" viewBox="0 0 ' + Wd + ' ' + Ht + '" role="img" aria-label="' + esc(names[0]) + ' 대 ' + esc(names[1]) + ' 비교">';
    for (var t = 0; t <= 2; t++) {
      var v = mx * t / 2;
      s += '<line x1="' + L + '" x2="' + (Wd - R) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="#E5E5EA" stroke-width="1" stroke-dasharray="2 4"/>';
      s += '<text x="' + (L - 6) + '" y="' + (Y(v) + 3.5).toFixed(1) + '" text-anchor="end" font-size="9.5" fill="' + AC() + '">' + nfmt(v) + '</text>';
    }
    var lcols = [ORT(), (colors[1] === '#007AFF' ? DBC() : DDT())];
    [a, b].forEach(function (arr, k) {
      var pts = arr.map(function (v, i) { return [X(i), Y(v)]; });
      s += '<path d="' + pathFrom(pts) + '" fill="none" stroke="' + colors[k] + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>';
      pts.forEach(function (p, i) {
        if (i % 3 !== 0 && i !== arr.length - 1) return;
        s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2.6" fill="' + colors[k] + '"><title>' + esc(labels[i]) + ' ' + esc(names[k]) + ' ' + nfmt(arr[i]) + '조원</title></circle>';
      });
      s += '<text x="' + (X(arr.length - 1) + 5).toFixed(1) + '" y="' + (Y(arr[arr.length - 1]) + 4).toFixed(1) + '" font-size="10.5" font-weight="800" fill="' + lcols[k] + '">' + esc(names[k]) + '</text>';
    });
    labels.forEach(function (lb, i) {
      if (i % 3 !== 0 && i !== labels.length - 1) return;
      s += '<text x="' + X(i).toFixed(1) + '" y="' + (Ht - 5) + '" text-anchor="middle" font-size="10" fill="' + AC() + '">' + esc(lb) + '</text>';
    });
    s += '</svg>';
    return s;
  }

  /* ── 지역 분석 데이터 헬퍼 ─────────────────────────────────────────── */
  function regionObj() {
    if (ST.region === '부산 전체' || !DATA || !DATA.regions[ST.region]) return DATA ? DATA.busan : null;
    return DATA.regions[ST.region];
  }
  function monthLabel(m) { return m ? String(Number(m.slice(4))) + '월' : ''; }
  function mmLabel(m) { return m ? m.slice(2, 4) + '.' + m.slice(4) : ''; }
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
  function gbPill(v) {
    if (v == null) return '';
    return v >= 70 ? '<span class="md-pill warn">유의 · ' + f1(v) + '%</span>' : v > 60 ? '<span class="md-pill blue">보통 · ' + f1(v) + '%</span>' : '<span class="md-pill ok">좋음 · ' + f1(v) + '%</span>';
  }
  function trendWord(c) { return c >= 1 ? '상승' : c <= -1 ? '하락' : '보합'; }

  function regionPane() {
    var r = regionObj();
    if (!r) return '';
    var mo = r.monthly || [];
    var je = r.jeonse || [];
    var lat = latestOfmonthly(mo);
    var prev3 = mo.slice(-4, -1);
    var avg3 = prev3.length ? mean(prev3.map(function (d) { return d.med84; }).filter(function (v) { return v != null; })) : null;
    var cumN = mo.reduce(function (a, d) { return a + (d.n || 0); }, 0);
    var jl = je.length ? je[je.length - 1] : null;
    var tl = r.treemap || [];
    var wchg = avgChg(tl);

    /* ① 부동산 시황 */
    var html = '';
    html += '<section class="md-card" id="md-s1" aria-label="부동산 시황">';
    html += '<div class="md-h"><div><h3>① 부동산 시황</h3><p>' + esc(ST.region) + ' 대표 아파트 단지 · 최근 6개월 평당가 등락률</p></div>'
      + '<span class="md-pill ' + (wchg >= 1 ? 'warn' : wchg <= -1 ? 'blue' : 'blue') + '">' + trendWord(wchg) + ' ' + sgn(wchg) + '%</span></div>';
    html += treemapHtml(tl);
    html += '<div class="md-legend"><span><i style="background:#FF5E3A"></i>상승 1%↑</span><span><i style="background:#FF9500"></i>상승</span><span><i style="background:#8E8E93"></i>보합</span><span><i style="background:#007AFF"></i>하락</span><span><i style="background:#5856D6"></i>하락 6%↓</span></div>';
    html += '<p class="md-note"><b>블록 크기 = 최근 12개월 거래 건수</b>, 색 = 직전 6개월(2025.12.18~2026.05) 대비 최근 6개월(2026.06~11) 평당가 중위값 등락률. '
      + '공급면적 환산 기준(전용률 73% 적용)의 전용면적 전체 거래 평당가 기준이며 계약해제 건은 뺐습니다.</p>';
    html += '<p class="md-src">출처 · 국토교통부 실거래가 공개시스템 자료제공 CSV(아파트 매매, 계약일 2025-12-18~2026-12-17, 2026-12-17 내려받음). '
      + '시도별 자료제공 계약일자 범위가 최대 1년이라 등락률은 6개월 대 6개월로 산출했습니다.</p>';
    html += '</section>';

    /* ② 실거래가 추이 */
    var medVals = [], medLabels = [], medOk = [];
    mo.forEach(function (d) { if (d.med84 != null) { medVals.push(d.med84); medLabels.push(monthLabel(d.m)); medOk.push(d); } });
    html += '<section class="md-card" id="md-s2" aria-label="실거래가 추이">';
    html += '<div class="md-h"><div><h3>② 실거래가 추이 &amp; 거래량</h3><p>' + esc(ST.region) + ' · 전용 80~85㎡ 매매 중위가(억 원)</p></div>'
      + '<span class="md-pill blue">' + (lat ? '2026.' + lat.m.slice(4) + ' · ' + eok(lat.med84) : '확인 중') + '</span></div>';
    html += '<div class="md-kpis">'
      + '<div class="md-kpi"><small>최근 84㎡ 중위가</small><b>' + (lat ? eok(lat.med84) : '—') + '</b><em>' + (lat ? '거래 ' + nfmt(lat.n) + '건' : '') + '</em></div>'
      + '<div class="md-kpi"><small>최근 3개월 평균</small><b>' + (avg3 ? eok(avg3) : '—') + '</b><em>2026.08~10</em></div>'
      + '<div class="md-kpi"><small>2026년 1~11월 거래</small><b>' + nfmt(cumN) + '건</b><em>계약해제 제외</em></div>'
      + '</div>';
    html += '<div class="md-tabs" role="tablist" aria-label="기간 선택"><button type="button" class="on" aria-selected="true">1년</button>'
      + '<button type="button" disabled aria-disabled="true" title="국토교통부 시도별 자료제공은 계약일 최대 1년">3년</button>'
      + '<button type="button" disabled aria-disabled="true">5년</button>'
      + '<button type="button" disabled aria-disabled="true">전체</button></div>';
    if (medVals.length >= 2) {
      html += lineChartSvg(medVals, medLabels, { color: '#007AFF', height: 220, mean: null, ticks: 3, xevery: 2, fmtY: function (v) { return v.toFixed(1); }, fmtTip: function (v) { return v.toFixed(2) + '억'; } });
    } else {
      html += '<div class="md-note">이 지역은 84㎡ 표본이 적어 추이를 그리지 않습니다.</div>';
    }
    html += '<div class="md-sub"><i style="background:#5856D6"></i>월별 매매 거래 건수</div>';
    html += barChartSvg(mo.map(function (d) { return d.n || 0; }), mo.map(function (d) { return monthLabel(d.m); }), { height: 150, xskip: 2 });
    html += '<p class="md-note">점을 누르거나 올려 두면 그 달의 중위가가 보입니다. 기간 탭은 국토교통부 시도별 자료제공 범위(최대 1년)에 맞춰 <b>1년</b>만 열어 두었습니다.</p>';
    html += '<p class="md-src">출처 · 국토교통부 실거래가 공개시스템 자료제공 CSV(아파트 매매, 계약일 2025-12-18~2026-12-17). 2026.12는 17일까지 계약분이라 차트에서 뺐습니다. 중위가는 그 달 전용 80~85㎡ 거래가 5건 이상일 때만 표시합니다.</p>';
    html += '</section>';

    /* ③ 전세가율 · 주택구매력지수 */
    html += '<section class="md-card" id="md-s3" aria-label="전세가율과 주택구매력지수">';
    html += '<div class="md-h"><div><h3>③ 전세가율 · 주택구매력지수</h3><p>' + esc(ST.region) + ' 전세가율 = 전용 80~85㎡ 전세 보증금 중위 ÷ 같은 달 매매 거래금액 중위</p></div>'
      + (jl ? gbPill(jl.rate) : '<span class="md-pill blue">확인 중</span>') + '</div>';
    html += jeonseChartSvg(je);
    html += '<p class="md-note"><b>좋음(민트) 60% 이하 · 유의(코랄) 70% 이상</b>은 화면 설명을 돕기 위한 참고 기준이며, 점선은 최근 11개월 평균입니다.'
      + ' 전세·매매는 같은 집을 짝지은 값이 아니라 같은 달의 서로 다른 거래 중위값이고, 중개·직거래를 모두 포함합니다.</p>';
    html += '<div class="md-sub"><i style="background:#FF9500"></i>주택구매력지수(K-HAI) · 부산 (분기)</div>';
    html += lineChartSvg(KHAI.busan, KHAI.q, { color: '#FF9500', height: 170, min: 52, max: 66, ticks: 2, mean: null, fmtY: function (v) { return Math.round(v); }, fmtTip: function (v) { return 'K-HAI ' + f1(v); } });
    html += '<div class="md-kpis" style="grid-template-columns:repeat(2,1fr);">'
      + '<div class="md-kpi"><small>부산 (2026 2Q)</small><b>' + f1(KHAI.busan[KHAI.busan.length - 1]) + '</b><em>전분기 ' + f1(KHAI.busan[KHAI.busan.length - 2]) + '</em></div>'
      + '<div class="md-kpi"><small>전국 (2026 2Q)</small><b>' + f1(KHAI.nation[KHAI.nation.length - 1]) + '</b><em>부산 ' + (KHAI.busan[KHAI.busan.length - 1] < KHAI.nation[KHAI.nation.length - 1] ? '낮음' : '높음') + '</em></div></div>';
    html += '<p class="md-note"><b>K-HAI</b>는 중위소득 가구가 중위가격 주택을 표준대출(20년·DTI 25.7%·LTV 47.9%)로 살 때 상환부담이 적정 수준(소득의 약 25%)의 몇 %인지 보여 줍니다. 100이면 적정 부담이며 낮을수록 부담이 적습니다.'
      + ' <b>저평가(전세/소득 대비) 지표는 공개 공식 통계에서 구·군·월별 시계열이 확인되지 않아 그리지 않고, 시·도 단위 공표치인 K-HAI로 대신했습니다.</b></p>';
    html += '<p class="md-src">출처 · 국토교통부 실거래가 공개시스템(아파트 전월세, 전세만, 계약일 2025-12-18~2026-12-17) · 한국주택금융공사 주택금융통계시스템 주택구입부담지수(K-HAI, 2026.11.04 공개분까지). K-HAI는 부산·전국 시도 단위만 공표됩니다.</p>';
    html += '</section>';

    /* ④ 입주물량 & 미분양 */
    var isGJ = ST.region === '금정구';
    var mv = isGJ ? SUPPLY.moveGeumjeong : SUPPLY.moveBusan;
    var mvMean = mean(mv);
    var un = SUPPLY.unsold.map(function (d) { return d.v; });
    var unMean = mean(un);
    html += '<section class="md-card" id="md-s4" aria-label="입주물량과 미분양">';
    html += '<div class="md-h"><div><h3>④ 입주물량 &amp; 미분양 추이</h3><p>' + (isGJ ? '금정구 입주량 · 부산 미분양' : '부산 전체 입주예정물량 · 미분양') + ' (구·군별 월별 미분양 공표 범위 밖)</p></div>'
      + '<span class="md-pill blue">2026.10</span></div>';
    html += '<div class="md-sub"><i style="background:#FF9500"></i>' + (isGJ ? '금정구' : '부산') + ' 연간 입주량 (세대) · 평균 ' + nfmt(mvMean) + '</div>';
    html += barChartSvg(mv, SUPPLY.moveYears.map(String), { height: 180, mean: mvMean, showVal: false, unit: '세대' });
    html += '<div class="md-sub"><i style="background:#00A896"></i>부산 미분양 주택 (호) · 월별 · 평균 ' + nfmt(unMean) + '</div>';
    html += barChartSvg(un, SUPPLY.unsold.map(function (d) { return mmLabel(d.m); }), { height: 190, mean: unMean, xskip: 2, unit: '호' });
    html += '<p class="md-note">막대가 <b>평균보다 높으면 코랄·오렌지, 낮으면 민트</b>입니다. 입주량·미분양은 부산 전체(금정구 선택 시 입주량만 금정구) 공개 자료 기준이며, 다른 구·군별 시계열은 공개 확인치가 없어 부산 전체 값을 보여 줍니다.'
      + ' 2026년 입주량은 예정, 2029년은 확인된 일정 기준입니다.</p>';
    html += '<p class="md-src">출처 · 청약홈·한국부동산원 입주예정물량 등 공개 자료(사이트 ‘수요·입주 물량’ 코너와 같은 값) · 국토교통부 미분양주택현황(통계누리·KOSIS, 2026.10 기준).</p>';
    html += '</section>';

    return html;
  }

  /* ── 경제지표 탭 ────────────────────────────────────────────────────── */
  function econArrays() {
    var idx = 0;
    if (ST.period === '5y') idx = ECON.years.length - 6;
    var years = ECON.years.slice(idx), cap = ECON.cap.slice(idx), m2 = ECON.m2.slice(idx), gdp = ECON.gdp.slice(idx), labels = ECON.labels.slice(idx);
    var rM2 = cap.map(function (c, i) { return c / m2[i] * 100; });
    var rGdp = cap.map(function (c, i) { return c / gdp[i] * 100; });
    return { years: years, cap: cap, m2: m2, gdp: gdp, labels: labels, rM2: rM2, rGdp: rGdp };
  }
  function econCard(kind, A) {
    var isM2 = kind === 'm2';
    var ratios = isM2 ? A.rM2 : A.rGdp;
    var other = isM2 ? A.m2 : A.gdp;
    var last = ratios.length - 1;
    var m = mean(ratios), sd = std(ratios);
    var title = isM2 ? '⑤ 통화량(M2) 대비 아파트 시가총액' : '⑥ GDP 대비 아파트 시가총액';
    var sub = isM2 ? '전국 아파트 시가총액(추정) ÷ M2 평잔 × 100' : '전국 아파트 시가총액(추정) ÷ 명목 GDP × 100';
    var otherName = isM2 ? '통화량' : 'GDP';
    var pillCls = ratios[last] >= m + sd * 0.5 ? 'warn' : ratios[last] <= m - sd * 0.5 ? 'ok' : 'blue';
    var pillTxt = (ratios[last] >= m + sd * 0.5 ? '유의 ' : ratios[last] <= m - sd * 0.5 ? '좋음 ' : '보통 ') + yi(ratios[last]) + '%';
    var h = '';
    h += '<section class="md-card" id="md-' + kind + '" aria-label="' + esc(title) + '">';
    h += '<div class="md-h"><div><h3>' + title + '</h3><p>' + sub + '</p></div><span class="md-pill ' + pillCls + '">' + pillTxt + '</span></div>';
    h += '<div class="md-kpis">'
      + '<div class="md-kpi"><small>아파트 시가총액</small><b>' + nfmt(A.cap[last]) + '조</b><em>' + ECON.labels[ECON.labels.length - 1] + ' 추정</em></div>'
      + '<div class="md-kpi"><small>' + otherName + '</small><b>' + nfmt(other[last]) + '조</b><em>' + (isM2 ? '평잔·계절조정' : '명목 GDP') + '</em></div>'
      + '<div class="md-kpi"><small>비율</small><b>' + yi(ratios[last]) + '%</b><em>평균 ' + yi(m) + '%</em></div>'
      + '</div>';
    h += ratioChartSvg(A.labels, ratios, { color: isM2 ? '#007AFF' : '#5856D6' });
    h += '<div class="md-sub"><i style="background:#FF9500"></i>시가총액 vs ' + (isM2 ? 'M2' : 'GDP') + ' (조원)</div>';
    h += dualLineSvg(A.labels, A.cap, other, ['시가총액', otherName], ['#FF9500', isM2 ? '#007AFF' : '#5856D6']);
    h += '<p class="md-note">위 차트는 <b>' + (isM2 ? 'M2' : 'GDP') + ' 대비 비율</b>이며, 2014년 이후 평균 ± 0.5표준편차를 경계로 아래를 <b>좋음(민트)</b>, 위를 <b>유의(코랄)</b>로 음영했습니다. '
      + '시가총액이 커지거나 ' + otherName + '이 줄면 비율이 오릅니다.</p>';
    h += '<p class="md-src">출처 · 전국 아파트 시가총액은 K-apt 등재 세대수·면적군 × 최근 12개월 실거래 ㎡당 중앙가로 낸 추정치(동네시세 공개 집계, 원천 국토교통부 실거래·K-apt) · '
      + (isM2 ? 'M2 평잔(계절조정) 연평균은 한국은행 ECOS 161Y005, 2026.09 값 4,283.9조는 한국은행 2026-12-15 보도자료 계열'
              : '명목 GDP는 한국은행 ECOS 200Y101 연간, 2026값은 최근 4개 분기(2025.3Q~2026.2Q) 합 2,958.7조')
      + '. 2026년 시가총액은 2026.09 확정월 값이며 2025년 12월 이후 월별 최신값은 5,513.7조입니다.</p>';
    h += '</section>';
    return h;
  }
  function econPane() {
    var A = econArrays();
    var h = '<div class="md-tabs" role="tablist" aria-label="경제지표 기간 선택" style="margin-top:2px;">'
      + '<button type="button" role="tab" data-md-period="5y" class="' + (ST.period === '5y' ? 'on' : '') + '" aria-selected="' + (ST.period === '5y') + '">최근 5년</button>'
      + '<button type="button" role="tab" data-md-period="all" class="' + (ST.period === 'all' ? 'on' : '') + '" aria-selected="' + (ST.period === 'all') + '">전체 (2014~2026)</button></div>';
    h += econCard('m2', A);
    h += econCard('gdp', A);
    return h;
  }

  /* ── 화면 그리기 ────────────────────────────────────────────────────── */
  function topHtml() {
    var isE = ST.tab === 'econ';
    var h = '<div class="md-top">';
    h += '<div class="md-seg" role="tablist" aria-label="데이터 분석 구분">'
      + '<button type="button" role="tab" data-md-tab="region" class="' + (isE ? '' : 'on') + '" aria-selected="' + (!isE) + '">지역분석</button>'
      + '<button type="button" role="tab" data-md-tab="econ" class="' + (isE ? 'on' : '') + '" aria-selected="' + isE + '">경제지표</button></div>';
    if (!isE) {
      h += '<div class="md-regrow">'
        + '<button type="button" class="md-regbtn" id="mdRegionBtn" aria-haspopup="dialog"><span>' + esc(ST.region) + '</span><i>▾</i></button>'
        + '<div class="md-quick" role="group" aria-label="자주 보는 지역">';
      QUICK.forEach(function (q) { h += '<button type="button" data-md-region="' + esc(q) + '" class="' + (ST.region === q ? 'on' : '') + '">' + esc(q) + '</button>'; });
      h += '</div></div>';
      h += '<div class="md-anchors" role="group" aria-label="빠른 이동">'
        + '<button type="button" data-md-anchor="md-s1">부동산 시황</button>'
        + '<button type="button" data-md-anchor="md-s2">실거래/가격</button>'
        + '<button type="button" data-md-anchor="md-s3">저평가/전세가율</button>'
        + '<button type="button" data-md-anchor="md-s4">입주/미분양</button></div>';
    } else {
      h += '<div class="md-anchors" role="group" aria-label="빠른 이동">'
        + '<button type="button" data-md-anchor="md-m2">통화량 대비</button>'
        + '<button type="button" data-md-anchor="md-gdp">GDP 대비</button></div>';
    }
    h += '</div>';
    return h;
  }
  function paneHtml() {
    if (ST.tab === 'econ') return econPane();
    var h = regionPane();
    return h;
  }
  function shareBarHtml() {
    return '<div class="md-share">'
      + '<button type="button" class="kk-btn" id="mdShareBtn">' + icon('i-kakao', 'kk-ic') + '카톡으로 공유</button>'
      + '<button type="button" class="ghost" id="mdSaveBtn">이미지 저장</button>'
      + '<div class="md-msg" id="mdMsg" role="status" aria-live="polite"></div>'
      + '</div>';
  }
  function icon(id, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true"><use href="#' + id + '"></use></svg>';
  }

  function paint() {
    var host = $('sg5MarketDataBody');
    if (!host || !DATA) return;
    var h = '<div class="md-wrap">' + topHtml() + '<div class="md-pane">' + paneHtml() + '</div>' + shareBarHtml() + '</div>';
    host.innerHTML = h;
  }

  /* ── 지역 선택 바텀시트 ─────────────────────────────────────────────── */
  function ensureSheet() {
    var el = $('mdSheet');
    if (el) return el;
    el = D.createElement('div');
    el.id = 'mdSheet';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', '지역 선택');
    var g = '';
    REGIONS16.forEach(function (x) { g += '<button type="button" data-md-region="' + esc(x) + '">' + esc(x) + '</button>'; });
    el.innerHTML = '<div class="md-sh-bd" data-md-sheet-close></div>'
      + '<div class="md-sh"><div class="md-sh-h"><b>지역 선택</b><button type="button" class="md-sh-x" data-md-sheet-close aria-label="닫기">✕</button></div>'
      + '<button type="button" class="md-sh-all" data-md-region="부산 전체">부산 전체 (16개 구·군)</button>'
      + '<div class="md-sh-grid">' + g + '</div>'
      + '<p class="md-note" style="margin-top:10px;color:#6E6E73;">선택하면 모든 차트가 그 지역 실거래로 바로 바뀝니다.</p></div>';
    D.body.appendChild(el);
    return el;
  }
  function openSheet() {
    var el = ensureSheet();
    el.classList.add('open');
    ST.sheetOpen = true;
    var cur = el.querySelectorAll('[data-md-region]');
    for (var i = 0; i < cur.length; i++) cur[i].classList.toggle('on', cur[i].getAttribute('data-md-region') === ST.region);
  }
  function closeSheet() {
    var el = $('mdSheet');
    if (el) el.classList.remove('open');
    ST.sheetOpen = false;
  }
  function setRegion(r) {
    if (r !== '부산 전체' && REGIONS16.indexOf(r) < 0) return;
    ST.region = r;
    closeSheet();
    if (ST.tab !== 'region') ST.tab = 'region';
    paint();
    var host = $('sg5MarketDataAnalysis');
    if (host) { try { host.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }
  }

  /* ── 카톡 공유 카드 (1080px PNG) ────────────────────────────────────── */
  var LAST = '';
  var FONT = '-apple-system, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif';
  function cardFileName() {
    var d = new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return '부산데이터분석_' + (ST.tab === 'econ' ? '경제지표' : ST.region) + '_' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '.png';
  }
  function rr(x, px, py, pw, ph, r) {
    x.beginPath();
    x.moveTo(px + r, py); x.arcTo(px + pw, py, px + pw, py + ph, r); x.arcTo(px + pw, py + ph, px, py + ph, r);
    x.arcTo(px, py + ph, px, py, r); x.arcTo(px, py, px + pw, py, r); x.closePath();
  }
  function drawCard() {
    try {
      if (!DATA) return '';
      var CW = 1080, isE = ST.tab === 'econ';
      var cv = D.createElement('canvas'); cv.width = CW; cv.height = 10;
      var x = cv.getContext('2d');
      function font(sz, wt) { x.font = String(wt || 700) + ' ' + sz + 'px ' + FONT; }
      var y = 0;
      /* 임시 높이: 레이아웃 계산 후 최종 canvas 를 다시 만든다 */
      function render(total) {
        cv.height = total; x = cv.getContext('2d');
        x.fillStyle = '#F5F5F7'; x.fillRect(0, 0, CW, total);
        /* 헤더 */
        var g = x.createLinearGradient(0, 0, CW, 230);
        g.addColorStop(0, '#007AFF'); g.addColorStop(1, '#5856D6');
        x.fillStyle = g; x.fillRect(0, 0, CW, 230);
        x.fillStyle = 'rgba(255,255,255,.85)'; font(30, 700); x.fillText('부산 부동산 데이터 분석', 56, 78);
        font(58, 800); x.fillStyle = '#fff';
        x.fillText(isE ? '경제지표' : ST.region + ' 지역분석', 56, 152);
        font(26, 600); x.fillStyle = 'rgba(255,255,255,.85)';
        x.fillText('2026.12.17 기준 · 국토교통부 실거래가 · 한국은행 · 한국부동산원 등 공개자료', 56, 198);
        /* 본문 시작 */
        var cy = 270;
        if (!isE) {
          var r = regionObj(), mo = r.monthly || [], je = r.jeonse || [], tl = r.treemap || [];
          var lat = latestOfmonthly(mo), jl = je.length ? je[je.length - 1] : null, wchg = avgChg(tl);
          var kp = [
            ['최근 84㎡ 매매 중위가', lat ? eok(lat.med84) : '—'],
            ['전세가율 (2026.' + (jl ? jl.m.slice(4) : '') + ')', jl ? f1(jl.rate) + '%' : '—'],
            ['최근 6개월 평당가 등락', sgn(wchg) + '%']
          ];
          var kw = (CW - 112 - 24) / 3;
          kp.forEach(function (k, i) {
            var kx = 56 + i * (kw + 12);
            x.fillStyle = '#fff'; rr(x, kx, cy, kw, 150, 26); x.fill();
            x.fillStyle = '#6E6E73'; font(24, 700); x.fillText(k[0], kx + 26, cy + 54);
            x.fillStyle = i === 2 ? (wchg >= 1 ? '#C93400' : wchg <= -1 ? '#0051B3' : '#1D1D1F') : '#1D1D1F';
            font(48, 800); x.fillText(k[1], kx + 26, cy + 118);
          });
          cy += 178;
          /* 트리맵 (상위 8) */
          x.fillStyle = '#1D1D1F'; font(34, 800); x.fillText('① 부동산 시황 · 대표 단지 등락률', 56, cy + 22);
          cy += 44;
          var top = tl.slice(0, 8).map(function (d) { return { v: d.n, d: d }; });
          var tw = CW - 112, th = 400;
          x.fillStyle = '#fff'; rr(x, 56, cy, tw, th, 24); x.fill();
          var cells = squarify(top, 0, 0, tw - 16, th - 16);
          cells.forEach(function (c) {
            var d = c.it.d, bx = 64 + c.x, by = cy + 8 + c.y, bw = c.w - 4, bh = c.h - 4;
            var cls = chgClass(d.chg);
            var grad;
            if (cls === 'up2') { grad = x.createLinearGradient(bx, by, bx + bw, by + bh); grad.addColorStop(0, '#FF8A3D'); grad.addColorStop(1, '#FF5E3A'); }
            else if (cls === 'up') { grad = x.createLinearGradient(bx, by, bx + bw, by + bh); grad.addColorStop(0, '#FFB340'); grad.addColorStop(1, '#FF7A45'); }
            else if (cls === 'flat') { grad = '#6E6E73'; }
            else if (cls === 'down2') { grad = x.createLinearGradient(bx, by, bx + bw, by + bh); grad.addColorStop(0, '#5856D6'); grad.addColorStop(1, '#3F3DB5'); }
            else { grad = x.createLinearGradient(bx, by, bx + bw, by + bh); grad.addColorStop(0, '#0071E3'); grad.addColorStop(1, '#0057B8'); }
            x.fillStyle = grad; rr(x, bx, by, bw, bh, 12); x.fill();
            var dark = (cls === 'up' || cls === 'up2');
            x.fillStyle = dark ? '#2B0B00' : '#fff';
            var fs = Math.max(20, Math.min(30, Math.min(bw / 7, bh / 3.2)));
            font(fs, 800);
            var nm = shortName(d.name);
            if (bw > 130) { try { x.fillText(nm.length > 9 ? nm.slice(0, 9) + '…' : nm, bx + 14, by + fs + 12, bw - 24); } catch (e) {} }
            font(Math.max(24, fs + 4), 800);
            x.fillText(sgn(d.chg) + '%', bx + 14, by + bh - 16, bw - 24);
          });
          cy += th + 26;
          /* 가격 추이 */
          x.fillStyle = '#1D1D1F'; font(34, 800); x.fillText('② 실거래가 추이 · 84㎡ 중위가 (억)', 56, cy + 22);
          cy += 44;
          x.fillStyle = '#fff'; rr(x, 56, cy, CW - 112, 330, 24); x.fill();
          var vals = [], lbs = [];
          mo.forEach(function (d) { if (d.med84 != null) { vals.push(d.med84); lbs.push(monthLabel(d.m)); } });
          if (vals.length >= 2) {
            var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals), sp = (mx - mn) || 1;
            var lx = 100, rx = CW - 100, ty = cy + 36, byy = cy + 270;
            function px(i) { return lx + i / (vals.length - 1) * (rx - lx); }
            function py(v) { return byy - (v - (mn - sp * .15)) / (sp * 1.3) * (byy - ty); }
            x.strokeStyle = '#5856D6'; x.lineWidth = 8; x.lineJoin = 'round'; x.beginPath();
            vals.forEach(function (v, i) { if (i === 0) x.moveTo(px(i), py(v)); else x.lineTo(px(i), py(v)); });
            x.stroke();
            vals.forEach(function (v, i) {
              x.fillStyle = '#5856D6'; x.beginPath(); x.arc(px(i), py(v), i === vals.length - 1 ? 12 : 6, 0, 6.3); x.fill();
              if (i === vals.length - 1) { x.fillStyle = '#fff'; x.beginPath(); x.arc(px(i), py(v), 6, 0, 6.3); x.fill(); }
            });
            x.fillStyle = '#1D1D1F'; font(26, 800); x.fillText(eok(vals[vals.length - 1]), px(vals.length - 1) - 100, py(vals[vals.length - 1]) - 34);
            x.fillStyle = '#6E6E73'; font(22, 600);
            x.fillText(lbs[0], lx, cy + 306); x.fillText(lbs[lbs.length - 1], rx - 46, cy + 306);
          }
          cy += 330 + 22;
          /* 전세가율 */
          x.fillStyle = '#1D1D1F'; font(34, 800); x.fillText('③ 전세가율 (좋음 60% 이하 · 유의 70% 이상)', 56, cy + 22);
          cy += 44;
          x.fillStyle = '#fff'; rr(x, 56, cy, CW - 112, 330, 24); x.fill();
          if (je.length >= 2) {
            var jn = Math.min.apply(null, je.map(function (d) { return d.rate; })), jx = Math.max.apply(null, je.map(function (d) { return d.rate; }));
            var jlo = Math.min(50, Math.floor(jn - 4)), jhi = Math.max(78, Math.ceil(jx + 3));
            var jl2 = 100, jr = CW - 100, jt = cy + 36, jb = cy + 270;
            function jY(v) { return jb - (v - jlo) / (jhi - jlo) * (jb - jt); }
            x.fillStyle = 'rgba(0,199,190,.13)'; x.fillRect(jl2, jY(60), jr - jl2, jb - jY(60));
            x.fillStyle = 'rgba(255,94,58,.11)'; x.fillRect(jl2, jt, jr - jl2, Math.max(0, jY(70) - jt));
            x.strokeStyle = '#007AFF'; x.lineWidth = 8; x.lineJoin = 'round'; x.beginPath();
            je.forEach(function (d, i) { var X2 = jl2 + i / (je.length - 1) * (jr - jl2); if (i === 0) x.moveTo(X2, jY(d.rate)); else x.lineTo(X2, jY(d.rate)); });
            x.stroke();
            x.fillStyle = '#1D1D1F'; font(26, 800); x.fillText('2026.' + je[je.length - 1].m.slice(4) + ' · ' + f1(je[je.length - 1].rate) + '%', jr - 240, jt + 30);
            x.fillStyle = '#6E6E73'; font(22, 600); x.fillText('2026.1', jl2, cy + 306); x.fillText('2026.11', jr - 90, cy + 306);
          }
          cy += 330 + 26;
        } else {
          var A = econArrays();
          var last = A.labels.length - 1;
          var ratios = A.rM2, m = mean(ratios), sd = std(ratios);
          var kp2 = [
            ['M2 대비 시가총액', yi(A.rM2[last]) + '%'],
            ['GDP 대비 시가총액', yi(A.rGdp[last]) + '%'],
            ['전국 아파트 시가총액', nfmt(A.cap[last]) + '조']
          ];
          var kw2 = (CW - 112 - 24) / 3;
          kp2.forEach(function (k, i) {
            var kx = 56 + i * (kw2 + 12);
            x.fillStyle = '#fff'; rr(x, kx, cy, kw2, 150, 26); x.fill();
            x.fillStyle = '#6E6E73'; font(24, 700); x.fillText(k[0], kx + 26, cy + 54);
            x.fillStyle = '#1D1D1F'; font(46, 800); x.fillText(k[1], kx + 26, cy + 118);
          });
          cy += 178;
          [['⑤ 통화량(M2) 대비 아파트 시가총액', A.rM2, '#007AFF'], ['⑥ GDP 대비 아파트 시가총액', A.rGdp, '#5856D6']].forEach(function (item) {
            x.fillStyle = '#1D1D1F'; font(34, 800); x.fillText(item[0], 56, cy + 22); cy += 44;
            x.fillStyle = '#fff'; rr(x, 56, cy, CW - 112, 360, 24); x.fill();
            var rr2 = item[1], mm = mean(rr2), sdd = std(rr2);
            var lo2 = Math.max(0, Math.floor((Math.min.apply(null, rr2) - sdd) / 10) * 10), hi2 = Math.ceil((Math.max.apply(null, rr2) + sdd * .4) / 10) * 10;
            var lx2 = 110, rx2 = CW - 110, ty2 = cy + 40, by2 = cy + 290;
            function Y2(v) { return by2 - (v - lo2) / (hi2 - lo2) * (by2 - ty2); }
            x.fillStyle = 'rgba(0,199,190,.13)'; x.fillRect(lx2, Y2(mm - sdd * .5), rx2 - lx2, by2 - Y2(mm - sdd * .5));
            x.fillStyle = 'rgba(255,94,58,.11)'; x.fillRect(lx2, ty2, rx2 - lx2, Math.max(0, Y2(mm + sdd * .5) - ty2));
            x.setLineDash([10, 8]); x.strokeStyle = '#48484A'; x.lineWidth = 3; x.beginPath(); x.moveTo(lx2, Y2(mm)); x.lineTo(rx2, Y2(mm)); x.stroke(); x.setLineDash([]);
            x.fillStyle = '#48484A'; font(22, 700); x.fillText('평균 ' + yi(mm) + '%', lx2 + 6, Y2(mm) - 10);
            x.strokeStyle = item[2]; x.lineWidth = 8; x.lineJoin = 'round'; x.beginPath();
            rr2.forEach(function (v, i) { var X2 = lx2 + i / (rr2.length - 1) * (rx2 - lx2); if (i === 0) x.moveTo(X2, Y2(v)); else x.lineTo(X2, Y2(v)); });
            x.stroke();
            x.fillStyle = '#1D1D1F'; font(30, 800); x.fillText(yi(rr2[rr2.length - 1]) + '%', rx2 - 120, Y2(rr2[rr2.length - 1]) - 16);
            x.fillStyle = '#6E6E73'; font(22, 600); x.fillText(A.labels[0], lx2, cy + 330); x.fillText(A.labels[A.labels.length - 1], rx2 - 100, cy + 330);
            cy += 360 + 22;
          });
        }
        /* 출처 */
        x.fillStyle = '#6E6E73'; font(22, 600);
        var src = isE ? '출처 · 국토교통부 실거래가 공개시스템 · K-apt(아파트 시가총액 추정) · 한국은행 ECOS(M2·명목 GDP). 2026년 시가총액은 2026.09 확정월.'
          : '출처 · 국토교통부 실거래가 공개시스템 자료제공 CSV(계약일 2025.12.18~2026.12.17, 계약해제 제외) · 청약홈·한국부동산원 · 통계누리 · 한국주택금융공사.';
        x.fillText(src, 56, total - 92, CW - 112);
        x.fillStyle = '#8E8E93'; font(20, 600);
        x.fillText('세금·투자 판단의 근거가 아닌 참고용 자료입니다. · ' + ((typeof window.sg5LiveHostLabel === 'function') ? window.sg5LiveHostLabel() : 'kikikikida-source.github.io/seogeumsa5-guide'), 56, total - 52);
      }
      /* 높이 계산 */
      var H = isE ? (270 + 178 + 2 * (44 + 360 + 22) + 120) : (270 + 178 + (44 + 400 + 26) + (44 + 330 + 22) + (44 + 330 + 26) + 120);
      render(H);
      LAST = cv.toDataURL('image/png');
      return LAST;
    } catch (e) {
      try { console.warn('[v428] card', e && e.message); } catch (e2) {}
      return '';
    }
  }

  function shareText() {
    if (!DATA) return '';
    var out = '[부산 부동산 데이터 분석 · 2026.12.17 기준]\n';
    if (ST.tab !== 'econ') {
      var r = regionObj(), mo = r.monthly || [], je = r.jeonse || [], tl = r.treemap || [];
      var lat = latestOfmonthly(mo), jl = je.length ? je[je.length - 1] : null, wchg = avgChg(tl);
      out += '· 지역: ' + ST.region + '\n'
        + '· 최근 84㎡ 매매 중위가: ' + (lat ? eok(lat.med84) : '—') + ' (' + (lat ? '2026.' + lat.m.slice(4) : '') + ')\n'
        + '· 전세가율: ' + (jl ? f1(jl.rate) + '%' : '—') + '\n'
        + '· 대표 단지 최근 6개월 평당가 등락: ' + sgn(wchg) + '%\n'
        + '· 부산 미분양(2026.10): ' + nfmt(SUPPLY.unsold[SUPPLY.unsold.length - 1].v) + '호\n';
    } else {
      var A = econArrays(), last = A.labels.length - 1;
      out += '· 전국 아파트 시가총액: ' + nfmt(A.cap[last]) + '조원 (' + ECON.lastLabel + ')\n'
        + '· M2 대비: ' + yi(A.rM2[last]) + '% · GDP 대비: ' + yi(A.rGdp[last]) + '%\n';
    }
    out += '출처: 국토교통부 실거래가 공개시스템·한국은행 ECOS·한국부동산원·통계누리·한국주택금융공사 등 공개자료';
    return out;
  }

  /* ── 공유 미리보기 모달 ─────────────────────────────────────────────── */
  function ensureModal() {
    var m = $('mdModal');
    if (m) return m;
    m = D.createElement('div');
    m.className = 'sens-modal-bd';
    m.id = 'mdModal';
    m.setAttribute('aria-hidden', 'true');
    m.innerHTML = '<div class="sens-modal" role="dialog" aria-modal="true" aria-labelledby="mdModalTitle">'
      + '<div class="sens-modal-h"><b id="mdModalTitle">카톡으로 보낼 카드</b><button class="sens-modal-x" type="button" aria-label="닫기" id="mdModalX">✕</button></div>'
      + '<img class="sens-modal-img" id="mdModalImg" alt="부산 부동산 데이터 분석 공유 카드 미리보기" />'
      + '<p class="sens-modal-sub">보내기 전에 카드를 한 번 확인하세요. 카카오톡이 열리면 이 이미지와 요약 문구를 그대로 보낼 수 있습니다.</p>'
      + '<div class="sens-modal-btns">'
      + '<button class="copy-btn btn-kakao kk-btn" type="button" id="mdSendBtn">' + icon('i-kakao', 'kk-ic') + '카톡으로 보내기</button>'
      + '<a class="copy-btn ghost" id="mdModalSave" download="card.png" href="#">이미지로 저장</a>'
      + '</div></div>';
    D.body.appendChild(m);
    return m;
  }
  function closeModal() {
    var m = $('mdModal');
    if (m) { m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); }
  }
  function toast(msg) {
    var el = $('mdMsg');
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
    var img = $('mdModalImg'), link = $('mdModalSave');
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
    var a, id;
    if ((a = t.closest('[data-md-tab]'))) {
      ST.tab = a.getAttribute('data-md-tab') === 'econ' ? 'econ' : 'region';
      paint();
      safe('scrollTab', function () { var h = $('sg5MarketDataAnalysis'); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      return;
    }
    if ((a = t.closest('[data-md-region]'))) { setRegion(a.getAttribute('data-md-region')); return; }
    if ((a = t.closest('[data-md-period]'))) { ST.period = a.getAttribute('data-md-period') === '5y' ? '5y' : 'all'; paint(); safe('pkeep', function () { var h = $('sg5MarketDataAnalysis'); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); return; }
    if ((a = t.closest('[data-md-anchor]'))) {
      var el = $(a.getAttribute('data-md-anchor'));
      if (el) { try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e2) {} }
      return;
    }
    if (t.closest('#mdRegionBtn')) { openSheet(); return; }
    if (t.closest('[data-md-sheet-close]')) { closeSheet(); return; }
    if (t.closest('#mdShareBtn')) { openPreview(false); return; }
    if (t.closest('#mdSaveBtn')) { openPreview(true); return; }
    if (t.closest('#mdModalX')) { closeModal(); return; }
    if (t.closest('#mdSendBtn')) { sendCard(); return; }
    if (t.closest('#mdModalSave')) { if (LAST && download(LAST)) toast('이미지를 저장했습니다.'); return; }
    if (t.id === 'mdModal') { closeModal(); return; }
  }
  function onKey(e) {
    if (e.key === 'Escape') {
      if ($('mdModal') && $('mdModal').classList.contains('open')) closeModal();
      else if (ST.sheetOpen) closeSheet();
    }
  }

  /* ── 데이터 로드 & 부팅 ─────────────────────────────────────────────── */
  function loadData(tryN) {
    return fetch('data/busan-marketdata.json?v=4280', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) { DATA = j; paint(); })
      .catch(function (err) {
        try { console.warn('[v428] data', err && err.message); } catch (e) {}
        if ((tryN || 0) < 2) setTimeout(function () { loadData((tryN || 0) + 1); }, 1800);
        else { var host = $('sg5MarketDataBody'); if (host) host.innerHTML = '<p class="md-note">데이터를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.</p>'; }
      });
  }

  function boot() {
    safe('style', style);
    D.addEventListener('click', onDocClick, true);
    D.addEventListener('keydown', onKey);
    loadData(0);
    [600, 1600, 3000, 5000, 8000].forEach(function (ms) {
      setTimeout(function () {
        safe('late', function () {
          var host = $('sg5MarketDataBody');
          if (!host) return;
          if (DATA && !host.firstElementChild) paint();
        });
      }, ms);
    });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);

  W.sg5MarketData = {
    setRegion: setRegion,
    setTab: function (t) { ST.tab = t === 'econ' ? 'econ' : 'region'; paint(); },
    paint: paint,
    state: ST,
    shareCard: function () { return drawCard(); }
  };
})();
