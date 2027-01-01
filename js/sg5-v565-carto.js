/* ============================================================================
   v565 · 홈 '부산 구·군 매매·전세 변동률' — 고대비 네모 타일 카토그램(4×5)
           + 구·군 타일 탭 → 동별 미니 타일 드릴다운 + 대표 아파트 신고가 필터 연동
   ────────────────────────────────────────────────────────────────────────────
   사용자 요청(2027-01-01)
     앞서 보낸 네모 타일 카토그램 캡처를 인용하며
       "지도말고 저런식으로 보여져도 좋을 듯 하고 색상은 강렬하게 보여지는게 구분지고 좋을 것 같아."
   → v563/v564 의 법정동 SVG 폴리곤 지도(#v563DongMap · data/busan-dong-geo.json)를 홈에서 빼고,
     부산 16개 구·군을 실제 지리 방향에 맞춘 4×5 네모 타일 카토그램(#v565Carto)으로 바꾼다.
   ─ 데이터(전부 실제 스냅샷에서 계산 · 임의 수치 없음) ──────────────────────
     · data/busan-dong-rates.json — scripts/build_busan_dong.py 가 data/apts 실거래 스냅샷에서
       계산한 법정동 192곳의 매매·전세 변동률(직전 6개월 → 최근 6개월 평당가 중위값 등락률).
       같은 파일의 gu[] 가 구·군 대표 단지 변동률(매매·전세·거래 건수)이다.
       표본이 모자란 동은 null → 회색 타일(—). 매매 88곳·전세 83곳 산출.
     · 대표 아파트 신고가(#v562High)는 v562 파일 그대로 — window.sg5HighFilter 로 구·군 필터만 건다.
   ─ 고대비 7단계 팔레트(±0.5% 보합, ±3% 밖은 가장 진한 단계) ──────────────────
     라이트: #1E3A8A(흰) #3B82F6(흰) #93C5FD(네이비) #F1F5F9(슬레이트·보더) #FDBA74(네이비)
             #F97316(네이비) #DC2626(흰)   · 표본 없음 #E2E8F0
     다크  : #1D4ED8(흰) #3B82F6(흰) #7DD3FC(먹) #334155(흰·보더) #FDBA74(네이비)
             #F97316(네이비) #DC2626(흰)   · 표본 없음 #2A3240
   ─ 동작 ───────────────────────────────────────────────────────────────────
     · 상단 매매 | 전세 세그먼트(기본 매매) — 타일 배경색·글자 대비·범례·동별 미니 타일이
       즉시 그 지표로 바뀐다. 타일 안에는 구·군명 + 매매 % + 전세 % 를 모두 적는다.
     · 구·군 타일 탭 → 타일에 선택 링·스케일, 바로 아래 정보 영역에 그 구·군의 동별 변동률
       미니 타일(법정동 데이터 그대로 · 수치 있는 동 우선 · 표본 부족 동은 회색 — )이 펼쳐지고,
       동시에 아래 '대표 아파트 신고가'(#v562High)가 그 구·군만 보이도록 필터가 걸린다.
     · 다시 탭 / 정보 영역 '전체 보기 ✕' / 신고가 필터 칩의 ✕ → 모두 전체로 돌아온다.
     · 동 미니 타일 탭 → 선택 링 + 그 동의 매매·전세 값과 최근 1년 표본(건수·묶음 수) 표시.
     · 표본 부족 동이 12곳을 넘으면(중구·서구 등) 12곳만 회색으로 두고 '더 보기'로 펼친다.
   ─ 원칙 ───────────────────────────────────────────────────────────────────
     · 새 이동 경로를 만들지 않는다 — 아래 신고가 목록·단지 상세는 v562 그대로.
     · 폴리곤 지도·GeoJSON 은 이 화면에서 더 쓰지 않는다(데이터 파일은 그대로 둠).
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5V565c) return;
  window.__sg5V565c = 1;

  var D = document, W = window;

  function $(id) { return D.getElementById(id); }
  function qs(s, r) { try { return (r || D).querySelector(s); } catch (e) { return null; } }
  function qsa(s, r) { try { return [].slice.call((r || D).querySelectorAll(s)); } catch (e) { return []; } }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function isDark() { return (D.documentElement.getAttribute('data-theme') || '') === 'dark'; }

  /* 부산 16개 구·군 — 실제 지리 방향 4×5 (빈 칸은 투명) */
  var GRID = [
    ['강서구', '북구', '금정구', '기장군'],
    ['사상구', '부산진구', '동래구', '해운대구'],
    ['사하구', '서구', '연제구', '수영구'],
    ['', '중구', '동구', '남구'],
    ['', '영도구', '', '']
  ];

  /* 고대비 7단계 팔레트 — [0] 급락(−3%↓) … [3] 보합 ±0.5 … [6] 급상승(+3%↑) */
  var PAL_L = [
    { bg: '#1E3A8A', fg: '#FFFFFF' },
    { bg: '#3B82F6', fg: '#FFFFFF' },
    { bg: '#93C5FD', fg: '#0F172A' },
    { bg: '#F1F5F9', fg: '#1E293B', bd: '#CBD5E1' },
    { bg: '#FDBA74', fg: '#1E293B' },
    { bg: '#F97316', fg: '#1E293B' },
    { bg: '#DC2626', fg: '#FFFFFF' }
  ];
  var PAL_D = [
    { bg: '#1D4ED8', fg: '#FFFFFF' },
    { bg: '#3B82F6', fg: '#FFFFFF' },
    { bg: '#7DD3FC', fg: '#0B1220' },
    { bg: '#334155', fg: '#F1F5F9', bd: '#475569' },
    { bg: '#FDBA74', fg: '#1E293B' },
    { bg: '#F97316', fg: '#1E293B' },
    { bg: '#DC2626', fg: '#FFFFFF' }
  ];
  var NONE_L = { bg: '#E2E8F0', fg: '#64748B', bd: '#CBD5E1' };
  var NONE_D = { bg: '#2A3240', fg: '#94A3B8', bd: '#3B4657' };
  var LG_LAB = ['−3%↓', '−3~−1.5', '−1.5~−0.5', '±0.5', '+0.5~1.5', '+1.5~3', '+3%↑'];
  var DONG_NO_LIMIT = 12;

  var ST = {
    metric: 'sale',      /* 'sale' | 'jeonse' */
    gu: '',              /* 고른 구·군 ('' = 부산 전체) */
    cd: '',              /* 고른 법정동 코드 */
    showAllDong: false,  /* 표본 부족 동 전체 펼침 */
    rates: null,
    loading: false, err: false, retryAt: 0,
    sig: '', boundHigh: false
  };

  var guBy = {};       /* 구·군명 → rates.gu 요약 {g, sale, jeonse, saleN, jeonseN} */
  var dongByCd = {};   /* 법정동 코드 → rates.dongs 항목 */

  /* ── 스타일 ─────────────────────────────────────────────────────────── */
  var CSS = `
:root[data-theme] .rv-pane > section.section.v545-sec.v565-sec{margin:0 0 10px;padding:12px 14px 10px;scroll-margin-top:72px;--v565-info-bg:#F4F6F9;--v565-info-bd:rgba(60,60,67,.10);--v565-ring:#0F172A;--v565-ring-gap:var(--v545-card,#FFFFFF);--v565-chip-bg:var(--v545-card,#FFFFFF);}
:root[data-theme="dark"] .rv-pane > section.section.v545-sec.v565-sec{--v565-info-bg:#242428;--v565-info-bd:rgba(255,255,255,.10);--v565-ring:#FFFFFF;--v565-ring-gap:var(--v545-card,#1C1C1E);--v565-chip-bg:#2C2C2E;}
.v565-sh{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;}
.v565-sec .v545-sh-t{font-size:16.5px;}
.v565-seg{display:inline-flex;flex:0 0 auto;padding:2px;border-radius:999px;background:var(--v545-tile,#F4F5F7);border:1px solid var(--v545-hair,rgba(60,60,67,.10));}
.v565-seg-b{min-height:34px;padding:0 12px;border:0;border-radius:999px;background:transparent;font-family:inherit;font-size:12.5px;font-weight:800;letter-spacing:-.02em;color:var(--v545-dim,#636366);cursor:pointer;-webkit-tap-highlight-color:transparent;}
.v565-seg-b.is-on{background:var(--v545-card,#fff);color:var(--v545-ink,#1C1C1E);box-shadow:0 1px 3px rgba(0,0,0,.12);}
:root[data-theme="dark"] .v565-seg-b.is-on{background:#3A3A3C;color:#fff;box-shadow:none;}
.v565-sub{margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:-.02em;line-height:1.45;color:var(--v545-dim,#636366);word-break:keep-all;font-variant-numeric:tabular-nums;}

/* ── 카토그램 4×5 타일 ─────────────────────────────────────────────── */
.v565-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:2px 0 0;}
.v565-t{position:relative;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:1px;min-width:0;width:100%;min-height:62px;padding:6px 4px 6px 7px;border:1px solid transparent;border-radius:12px;font-family:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent;-webkit-appearance:none;appearance:none;box-sizing:border-box;transition:transform .14s ease,box-shadow .14s ease;}
.v565-t:active{transform:scale(.96);}
.v565-t.is-on{box-shadow:0 0 0 2px var(--v565-ring-gap),0 0 0 4px var(--v565-ring),0 6px 14px rgba(0,0,0,.20);transform:scale(1.03);z-index:2;}
/* 앱 전역 후처리와 맞춘 글자 크기 — v302 '11px 미만 올리기'·v379 '글자 5종(11/13/15/17/22) 스냅'이
   모두 11px·13px 로 유지되도록 타일 안 글자는 11px(라벨·값)와 13px(구·군명)만 쓴다. */
.v565-tn{display:block;width:100%;font-size:13px;font-weight:900;letter-spacing:-.055em;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.v565-tr{display:flex;align-items:baseline;gap:2.5px;width:100%;min-width:0;white-space:nowrap;font-variant-numeric:tabular-nums;line-height:1.25;}
.v565-tr i{font-style:normal;flex:0 0 auto;font-size:11px;font-weight:800;letter-spacing:-.045em;opacity:.78;}
.v565-tr b{font-size:11px;font-weight:700;letter-spacing:-.05em;}
.v565-tr.is-ac i{opacity:.92;}
.v565-tr.is-ac b{font-size:11px;font-weight:900;letter-spacing:-.05em;}
.v565-tr:not(.is-ac){opacity:.74;}
.v565-emp{display:block;min-height:62px;}

/* ── 정보 영역 + 동별 미니 타일 ────────────────────────────────────── */
.v565-info{margin:9px 0 0;padding:11px 11px 11px;border-radius:16px;background:var(--v565-info-bg,#F4F6F9);border:1px solid var(--v565-info-bd,rgba(60,60,67,.10));}
.v565-if-h{display:flex;align-items:center;flex-wrap:wrap;gap:5px 6px;min-width:0;}
.v565-if-h > b{font-size:15px;font-weight:900;letter-spacing:-.035em;line-height:1.25;color:var(--v545-ink,#1C1C1E);}
.v565-if-s{font-size:11.5px;font-weight:700;letter-spacing:-.01em;line-height:1.3;color:var(--v545-dim,#636366);}
.v565-pill{display:inline-flex;align-items:center;gap:4px;min-height:26px;padding:0 8px;border:1px solid transparent;border-radius:8px;font-size:11.5px;font-weight:900;letter-spacing:-.035em;line-height:1;white-space:nowrap;font-variant-numeric:tabular-nums;box-sizing:border-box;}
.v565-pill i{font-style:normal;font-size:11px;font-weight:800;letter-spacing:-.04em;opacity:.8;}
.v565-clr{margin-left:auto;display:inline-flex;align-items:center;gap:3px;min-height:34px;padding:0 11px;border:1px solid var(--v545-hair,rgba(60,60,67,.14));border-radius:999px;background:var(--v565-chip-bg,#fff);color:var(--v545-ink,#1C1C1E);font-family:inherit;font-size:11.5px;font-weight:800;letter-spacing:-.02em;line-height:1;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent;}
.v565-clr span{font-size:11px;font-weight:900;color:var(--v545-dim,#636366);}
.v565-sub2{margin:6px 0 0;font-size:11px;font-weight:700;letter-spacing:-.01em;line-height:1.45;color:var(--v545-dim,#636366);word-break:keep-all;font-variant-numeric:tabular-nums;}
.v565-sub2 b{font-weight:900;color:var(--v545-sub,#48484A);}
.v565-dh{display:flex;align-items:baseline;justify-content:space-between;gap:6px;margin:10px 0 0;padding-top:9px;border-top:1px solid var(--v565-info-bd,rgba(60,60,67,.10));}
.v565-dh b{flex:0 0 auto;font-size:12px;font-weight:900;letter-spacing:-.02em;line-height:1.3;color:var(--v545-ink,#1C1C1E);}
.v565-dh span{min-width:0;font-size:11px;font-weight:700;letter-spacing:-.02em;line-height:1.3;color:var(--v545-dim,#636366);text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;}
.v565-dgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:7px 0 0;}
.v565-t.v565-dg{min-height:58px;padding:5px 5px 5px 8px;border-radius:12px;gap:1px;}
.v565-t.v565-dg.is-on{box-shadow:0 0 0 2px var(--v565-ring-gap),0 0 0 3.5px var(--v565-ring),0 5px 12px rgba(0,0,0,.20);}
.v565-dg .v565-tn{font-size:13px;letter-spacing:-.06em;}
.v565-dg .v565-tr{gap:2px;}
.v565-dg .v565-tr i{font-size:11px;letter-spacing:-.045em;}
.v565-dg .v565-tr b{font-size:11px;letter-spacing:-.055em;}
.v565-dg .v565-tr.is-ac b{font-size:11px;letter-spacing:-.055em;}
.v565-dash{display:block;width:100%;margin-top:1px;font-size:12px;font-weight:900;line-height:1.2;opacity:.9;}
.v565-more{display:flex;justify-content:center;margin:8px 0 0;}
.v565-more button{min-height:34px;padding:0 14px;border:1px solid var(--v545-hair,rgba(60,60,67,.14));border-radius:999px;background:var(--v565-chip-bg,#fff);color:var(--v545-sub,#48484A);font-family:inherit;font-size:11.5px;font-weight:800;letter-spacing:-.02em;line-height:1;cursor:pointer;-webkit-tap-highlight-color:transparent;}
.v565-detail{margin:8px 0 0;padding:8px 10px 8px;border-radius:11px;background:var(--v565-chip-bg,#fff);border:1px solid var(--v565-info-bd,rgba(60,60,67,.10));}
.v565-dd-h{display:flex;align-items:baseline;gap:5px;margin:0 0 4px;}
.v565-dd-h b{font-size:12.5px;font-weight:900;letter-spacing:-.03em;line-height:1.3;color:var(--v545-ink,#1C1C1E);}
.v565-dd-h span{font-size:11px;font-weight:700;letter-spacing:-.01em;color:var(--v545-dim,#636366);}
.v565-dl{display:flex;align-items:baseline;gap:5px;width:100%;min-width:0;font-variant-numeric:tabular-nums;white-space:nowrap;}
.v565-dl i{font-style:normal;flex:0 0 auto;font-size:11px;font-weight:800;color:var(--v545-dim,#636366);}
.v565-dl b{flex:0 0 auto;font-size:12.5px;font-weight:900;letter-spacing:-.035em;color:var(--v545-ink,#1C1C1E);}
.v565-dl em{min-width:0;font-style:normal;font-size:11px;font-weight:700;letter-spacing:-.02em;color:var(--v545-dim,#636366);overflow:hidden;text-overflow:ellipsis;}

/* ── 범례 · 안내 ───────────────────────────────────────────────────── */
.v565-legend{margin:10px 0 0;}
.v565-lg-bar{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;height:9px;}
.v565-lg-bar i{display:block;height:9px;border-radius:999px;box-shadow:inset 0 0 0 .5px rgba(15,23,42,.16);}
.v565-lg-lab{display:grid;grid-template-columns:repeat(7,1fr);margin-top:3px;}
.v565-lg-lab span{font-size:11px;font-weight:800;letter-spacing:-.05em;line-height:11px;color:var(--v545-dim,#636366);text-align:center;white-space:nowrap;font-variant-numeric:tabular-nums;transform:scale(.78);transform-origin:center top;}
.v565-note{margin:7px 0 0;font-size:11.5px;font-weight:700;letter-spacing:-.01em;line-height:1.45;color:var(--v545-dim,#636366);word-break:keep-all;}
.v565-note b{font-weight:900;color:var(--v545-sub,#48484A);}
.v565-src{margin:6px 0 2px;padding-top:7px;border-top:1px solid var(--v545-line,rgba(60,60,67,.10));font-size:11px;font-weight:600;letter-spacing:-.01em;line-height:1.5;color:var(--v545-dim,#636366);word-break:keep-all;}
.v565-wait{padding:10px 0 8px;font-size:12.5px;font-weight:700;line-height:1.5;color:var(--v545-dim,#636366);}
.v565-grid .v565-wait{grid-column:1/-1;padding:22px 4px;text-align:center;}

@media (max-width:385px){
  .v565-sec .v545-sh-t{font-size:15.5px;letter-spacing:-.045em;}
  .v565-seg-b{padding:0 10px;font-size:12px;}
  .v565-grid{gap:4px;}
  .v565-t{min-height:60px;padding:5px 2px 5px 5px;border-radius:12px;}
  .v565-emp{min-height:60px;}
  .v565-tr{gap:1.5px;}
  .v565-dg .v565-tr{gap:1.5px;}
  .v565-lg-lab span{transform:scale(.72);}
  .v565-pill{padding:0 7px;}
}
@media (prefers-reduced-motion:reduce){.v565-t{transition:none;}}
`;

  function injectCss() {
    if ($('sg5V565Css')) return;
    var st = D.createElement('style');
    st.id = 'sg5V565Css';
    st.textContent = CSS;
    (D.head || D.documentElement).appendChild(st);
  }

  /* ── 값 표기 · 색 ───────────────────────────────────────────────────── */
  function fmtPct(v) {
    if (v == null || !isFinite(v)) return '—';
    var s = Math.abs(Number(v)).toFixed(2);
    return (v > 0 ? '+' : v < 0 ? '−' : '') + s + '%';
  }
  function dot(s) {
    if (!s) return '';
    var p = String(s).split('-');
    return p.length === 3 ? p[0] + '.' + p[1] + '.' + p[2] : s;
  }
  function bucketIdx(v) {
    if (v == null || !isFinite(v)) return -1;
    v = Number(v);
    if (v < -3) return 0;
    if (v < -1.5) return 1;
    if (v < -0.5) return 2;
    if (v < 0.5) return 3;
    if (v < 1.5) return 4;
    if (v < 3) return 5;
    return 6;
  }
  function palOf(v) {
    var i = bucketIdx(v), dark = isDark();
    if (i < 0) return dark ? NONE_D : NONE_L;
    return (dark ? PAL_D : PAL_L)[i];
  }
  function tileStyle(v) {
    var p = palOf(v);
    return 'background:' + p.bg + ';color:' + p.fg + (p.bd ? ';border-color:' + p.bd : '');
  }
  function activeName() { return ST.metric === 'jeonse' ? '전세' : '매매'; }

  /* ── 껍데기 ─────────────────────────────────────────────────────────── */
  function shellHtml() {
    return '' +
      '<div class="v565-sh"><span class="v545-sh-t v545-sh-static" id="v565CartoT" role="heading" aria-level="2">부산 구·군 매매·전세 변동률</span>' +
        '<div class="v565-seg" role="group" aria-label="타일 색 기준 지표">' +
          '<button type="button" class="v565-seg-b is-on" data-v565-metric="sale" aria-pressed="true">매매</button>' +
          '<button type="button" class="v565-seg-b" data-v565-metric="jeonse" aria-pressed="false">전세</button>' +
        '</div></div>' +
      '<p class="v565-sub" id="v565Sub">불러오는 중…</p>' +
      '<div class="v565-grid" id="v565Grid" role="group" aria-label="부산 16개 구·군 변동률 타일 카토그램"></div>' +
      '<div class="v565-info" id="v565Info" aria-live="polite"><div class="v565-wait">동별 변동률을 불러오는 중…</div></div>' +
      '<div class="v565-legend" aria-hidden="true">' +
        '<div class="v565-lg-bar" id="v565LgBar"></div>' +
        '<div class="v565-lg-lab">' + LG_LAB.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</div>' +
      '</div>' +
      '<p class="v565-note" id="v565Note"></p>' +
      '<p class="v565-src" id="v565Src"></p>';
  }

  function ensureSection() {
    if ($('v565Carto')) return;
    var pane = $('pane-home');
    if (!pane) return;
    var s = D.createElement('section');
    s.className = 'section v545-sec v565-sec';
    s.id = 'v565Carto';
    s.setAttribute('aria-labelledby', 'v565CartoT');
    s.innerHTML = shellHtml();
    pane.appendChild(s);
    ST.sig = '';   /* 새로 만든 섹션에는 다시 그려야 한다 */
  }

  /* ── 구·군 타일 ─────────────────────────────────────────────────────── */
  function guTile(g) {
    var d = guBy[g];
    var sale = d ? d.sale : null, je = d ? d.jeonse : null;
    var active = ST.metric === 'jeonse' ? je : sale;
    var on = ST.gu === g;
    var aria = g + ' — 매매 ' + fmtPct(sale) + ', 전세 ' + fmtPct(je) + (on ? '. 선택됨, 다시 누르면 해제' : '. 눌러서 동별 변동률 보기');
    return '<button type="button" class="v565-t v565-gu' + (on ? ' is-on' : '') + '" data-v565-gu="' + esc(g) + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + esc(aria) + '" style="' + tileStyle(active) + '">' +
      '<span class="v565-tn">' + esc(g) + '</span>' +
      '<span class="v565-tr v565-tr-s' + (ST.metric === 'sale' ? ' is-ac' : '') + '"><i>매매</i><b>' + esc(fmtPct(sale)) + '</b></span>' +
      '<span class="v565-tr v565-tr-j' + (ST.metric === 'jeonse' ? ' is-ac' : '') + '"><i>전세</i><b>' + esc(fmtPct(je)) + '</b></span>' +
      '</button>';
  }

  function buildGrid() {
    var host = $('v565Grid');
    if (!host) return;
    if (!ST.rates) {
      host.innerHTML = ST.err
        ? '<div class="v565-wait">변동률을 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.</div>'
        : '<div class="v565-wait">부산 구·군 변동률을 불러오는 중…</div>';
      return;
    }
    var h = '';
    GRID.forEach(function (row) {
      row.forEach(function (g) {
        if (!g) { h += '<span class="v565-emp" aria-hidden="true"></span>'; return; }
        h += guTile(g);
      });
    });
    host.innerHTML = h;
  }

  /* ── 동별 미니 타일 ─────────────────────────────────────────────────── */
  function dongsOf(gu) {
    var arr = (ST.rates.dongs || []).filter(function (d) { return d.g === gu; });
    var act = ST.metric, oth = act === 'jeonse' ? 'sale' : 'jeonse';
    function rank(d) {
      if (d[act] != null) return 0;
      if (d[oth] != null) return 1;
      return 2;
    }
    arr.sort(function (a, b) {
      var ra = rank(a), rb = rank(b);
      if (ra !== rb) return ra - rb;
      if (ra < 2) {
        var na = (a.sN || 0) + (a.jN || 0), nb = (b.sN || 0) + (b.jN || 0);
        if (na !== nb) return nb - na;
      }
      return String(a.n).localeCompare(String(b.n), 'ko');
    });
    return arr;
  }
  function dongTile(d) {
    var sale = d.sale, je = d.jeonse;
    var active = ST.metric === 'jeonse' ? je : sale;
    var on = ST.cd === d.cd;
    var hasAny = sale != null || je != null;
    var aria = d.n + ' — 매매 ' + fmtPct(sale) + ', 전세 ' + fmtPct(je) + (hasAny ? '' : ' (표본 부족)') +
      (on ? '. 선택됨, 다시 누르면 해제' : '. 눌러서 표본 보기');
    var inner;
    if (!hasAny) {
      inner = '<span class="v565-tn">' + esc(d.n) + '</span><span class="v565-dash">—</span>';
    } else {
      inner = '<span class="v565-tn">' + esc(d.n) + '</span>' +
        '<span class="v565-tr v565-tr-s' + (ST.metric === 'sale' ? ' is-ac' : '') + '"><i>매매</i><b>' + esc(fmtPct(sale)) + '</b></span>' +
        '<span class="v565-tr v565-tr-j' + (ST.metric === 'jeonse' ? ' is-ac' : '') + '"><i>전세</i><b>' + esc(fmtPct(je)) + '</b></span>';
    }
    return '<button type="button" class="v565-t v565-dg' + (hasAny ? '' : ' v565-dna') + (on ? ' is-on' : '') + '" data-v565-cd="' + esc(d.cd) + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + esc(aria) + '" style="' + tileStyle(active) + '">' + inner + '</button>';
  }
  function detailHtml(d) {
    function row(label, v, n, b) {
      var val = v == null ? (n ? '표본 부족 —' : '거래 없음 —') : fmtPct(v);
      var meta = n ? ('최근 1년 ' + n + '건' + (v != null && b ? ' · 묶음 ' + b + '개' : '')) : '최근 1년 거래 없음';
      return '<span class="v565-dl"><i>' + label + '</i><b>' + esc(val) + '</b><em>' + esc(meta) + '</em></span>';
    }
    return '<div class="v565-detail"><div class="v565-dd-h"><b>' + esc(d.n) + '</b><span>' + esc(d.g) + ' · 법정동</span></div>' +
      row('매매', d.sale, d.sN, d.sB) + row('전세', d.jeonse, d.jN, d.jB) + '</div>';
  }

  /* ── 정보 영역 ──────────────────────────────────────────────────────── */
  function pillHtml(label, v) {
    return '<span class="v565-pill" style="' + tileStyle(v) + '"><i>' + label + '</i>' + esc(fmtPct(v)) + '</span>';
  }
  function infoHtml() {
    var R = ST.rates;
    if (!R) return '<div class="v565-wait">동별 변동률을 불러오는 중…</div>';
    var c = R.counts || {};
    if (!ST.gu) {
      return '<div class="v565-if-h"><b>부산 전체</b><span class="v565-if-s">법정동 ' + esc(c.dongs || 192) + '곳</span></div>' +
        '<p class="v565-sub2">구·군 타일을 누르면 그 구·군의 <b>동별 변동률</b>이 여기에 펼쳐지고, 아래 ‘대표 아파트 신고가’도 그 구·군만 보여 줍니다. ' +
        '매매 변동률은 법정동 <b>' + esc(c.saleDongs || 0) + '곳</b>, 전세는 <b>' + esc(c.jeonseDongs || 0) + '곳</b>에서 산출됐고 나머지는 표본 부족(회색 —)입니다.</p>';
    }
    var g = ST.gu;
    var gs = guBy[g] || {};
    var arr = dongsOf(g);
    var dataArr = arr.filter(function (d) { return d.sale != null || d.jeonse != null; });
    var noArr = arr.filter(function (d) { return d.sale == null && d.jeonse == null; });
    var shownNo = ST.showAllDong ? noArr : noArr.slice(0, DONG_NO_LIMIT);
    var h = '<div class="v565-if-h">' +
      '<b>' + esc(g) + '</b>' + pillHtml('매매', gs.sale) + pillHtml('전세', gs.jeonse) +
      '<button type="button" class="v565-clr" data-v565-clear aria-label="' + esc(g) + ' 선택 해제 — 부산 전체 보기">전체 보기 <span aria-hidden="true">✕</span></button>' +
      '</div>' +
      '<p class="v565-sub2">구·군 대표 단지 거래 매매 ' + esc(gs.saleN || 0) + '건' + (gs.jeonseN ? ' · 전세 ' + esc(gs.jeonseN) + '건' : ' · 전세 거래 없음') + '</p>' +
      '<div class="v565-dh"><b>동별 변동률</b><span>법정동 ' + arr.length + '곳 · 수치 ' + dataArr.length + ' · 표본 부족 ' + noArr.length + '</span></div>' +
      '<div class="v565-dgrid" role="group" aria-label="' + esc(g) + ' 동별 변동률 미니 타일">' +
        dataArr.concat(shownNo).map(dongTile).join('') +
      '</div>';
    if (noArr.length > DONG_NO_LIMIT) {
      h += '<div class="v565-more"><button type="button" data-v565-more="1" aria-expanded="' + (ST.showAllDong ? 'true' : 'false') + '">' +
        (ST.showAllDong ? '표본 부족 동 접기' : '표본 부족 동 ' + (noArr.length - DONG_NO_LIMIT) + '곳 더 보기') + '</button></div>';
    }
    if (ST.cd && dongByCd[ST.cd]) h += detailHtml(dongByCd[ST.cd]);
    return h;
  }

  /* ── 그리기 총괄 ───────────────────────────────────────────────────── */
  function paintAll(force) {
    var R = ST.rates;
    var sig = [ST.metric, ST.gu, ST.cd, ST.showAllDong ? 1 : 0, isDark() ? 1 : 0, R ? (R.asOf || '') : 'none', ST.err ? 1 : 0].join('|');
    if (!force && sig === ST.sig) return;
    ST.sig = sig;

    var sub = $('v565Sub');
    if (sub) {
      if (R) {
        sub.textContent = '국토부 실거래 · 직전 6개월(' + dot(R.early.from) + '~' + dot(R.early.to) + ') → 최근 6개월(' +
          dot(R.late.from) + '~' + dot(R.late.to) + ') 평당가 등락률 · ' + dot(R.asOf) + ' 기준';
      } else if (ST.err) {
        sub.textContent = '불러오지 못했습니다 — 잠시 뒤 자동으로 다시 시도합니다.';
      }
    }

    buildGrid();

    var info = $('v565Info');
    if (info) {
      var ih = infoHtml();
      if (info.__v565sig !== ih) { info.__v565sig = ih; info.innerHTML = ih; }
    }

    var bar = $('v565LgBar');
    if (bar) {
      var cols = isDark() ? PAL_D : PAL_L;
      var bh = '';
      for (var i = 0; i < 7; i++) bh += '<i style="background:' + cols[i].bg + '"></i>';
      if (bar.__v565sig !== bh) { bar.__v565sig = bh; bar.innerHTML = bh; }
    }

    qsa('#v565Carto [data-v565-metric]').forEach(function (b) {
      var on = b.getAttribute('data-v565-metric') === ST.metric;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    var note = $('v565Note');
    if (note) {
      var nt = '타일 색 = <b>' + activeName() + '</b> 변동률(±0.5% 보합 기준 7단계). 구·군 타일을 누르면 동별 변동률이 바로 아래에 펼쳐지고 ‘대표 아파트 신고가’도 그 구·군만 보입니다 — 다시 누르거나 <b>전체 보기 ✕</b>로 해제.';
      if (note.__v565sig !== nt) { note.__v565sig = nt; note.innerHTML = nt; }
    }

    var src = $('v565Src');
    if (src) {
      if (R) {
        var c = R.counts || {};
        var st = '출처 · ' + (R.source || '국토교통부 실거래가 공개시스템') + '. 구·군 = 대표 단지(거래 상위 12~18곳) 평당가(전용면적 기준) 중위값 등락률의 거래 건수 가중평균 · 동 = 법정동별 단지×전용면적 묶음마다 직전·최근 기간 각 ' +
          ((R.rule && R.rule.minBlock) || 3) + '건 이상일 때 두 기간 평당가 중위값 등락률을 최근 거래 건수로 가중평균(기장군 리는 소속 읍·면으로 묶음). ' +
          '표본이 모자란 동은 회색(—): 매매 ' + (c.saleDongs || 0) + '개 동 산출·' + (c.saleNoData || 0) + '개 동 표본 부족, 전세 ' +
          (c.jeonseDongs || 0) + '개 동 산출·' + (c.jeonseNoData || 0) + '개 동 표본 부족.';
        if (src.__v565sig !== st) { src.__v565sig = st; src.textContent = st; }
      } else if (ST.err) {
        src.textContent = '';
      }
    }
  }

  /* ── v562 대표 아파트 신고가 필터 연동(양방향) ─────────────────────── */
  function syncHigh() {
    try {
      if (W.sg5HighFilter && typeof W.sg5HighFilter.set === 'function') W.sg5HighFilter.set(ST.gu || '');
    } catch (e) {}
  }
  function bindHigh() {
    if (ST.boundHigh) return;
    if (!W.sg5HighFilter) return;
    ST.boundHigh = true;
    W.sg5HighFilter.onChange = function (g) {
      g = g || '';
      if (ST.gu === g) return;
      ST.gu = g;
      ST.cd = '';
      ST.showAllDong = false;
      paintAll(true);
    };
    if (ST.gu) syncHigh();
  }

  /* ── 데이터 ─────────────────────────────────────────────────────────── */
  function loadData() {
    if (ST.loading || ST.rates) return;
    if (Date.now() < ST.retryAt) return;
    ST.loading = true;
    fetch('data/busan-dong-rates.json?v=5650', { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('http_' + r.status);
      return r.json();
    }).then(function (j) {
      ST.loading = false; ST.err = false; ST.rates = j;
      guBy = {}; dongByCd = {};
      (j.gu || []).forEach(function (x) { guBy[x.g] = x; });
      (j.dongs || []).forEach(function (x) { dongByCd[x.cd] = x; });
      ST.sig = '';
      paintAll(true);
    }).catch(function () {
      ST.loading = false; ST.err = true; ST.retryAt = Date.now() + 8000;
      ST.sig = '';
      paintAll(true);
    });
  }

  /* ── 동작 ───────────────────────────────────────────────────────────── */
  function clearSel() {
    if (!ST.gu && !ST.cd) return;
    ST.gu = ''; ST.cd = ''; ST.showAllDong = false;
    syncHigh();
    paintAll(true);
  }
  function toggleGu(g) {
    if (!g) return;
    if (ST.gu === g) { ST.gu = ''; ST.cd = ''; }
    else { ST.gu = g; ST.cd = ''; }
    ST.showAllDong = false;
    syncHigh();
    paintAll(true);
  }
  function toggleDong(cd) {
    if (!cd) return;
    ST.cd = (ST.cd === cd) ? '' : cd;
    paintAll(true);
  }

  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (!t.closest('#v565Carto')) return;
    var seg = t.closest('[data-v565-metric]');
    if (seg) {
      e.preventDefault();
      var m = seg.getAttribute('data-v565-metric');
      if (m && m !== ST.metric) { ST.metric = m; ST.showAllDong = false; paintAll(true); }
      return;
    }
    var tile = t.closest('.v565-gu[data-v565-gu]');
    if (tile) {
      e.preventDefault();
      toggleGu(tile.getAttribute('data-v565-gu') || '');
      return;
    }
    var dg = t.closest('.v565-dg[data-v565-cd]');
    if (dg) {
      e.preventDefault();
      toggleDong(dg.getAttribute('data-v565-cd') || '');
      return;
    }
    if (t.closest('[data-v565-clear]')) {
      e.preventDefault();
      clearSel();
      return;
    }
    if (t.closest('[data-v565-more]')) {
      e.preventDefault();
      ST.showAllDong = !ST.showAllDong;
      paintAll(true);
      return;
    }
  }, false);

  /* ── 시작 ───────────────────────────────────────────────────────────── */
  function tick() {
    injectCss();
    ensureSection();
    if (!ST.boundHigh) bindHigh();
    if (!ST.rates && !ST.gu) {
      try {
        var g0 = W.sg5HighFilter && typeof W.sg5HighFilter.get === 'function' ? W.sg5HighFilter.get() : '';
        if (g0) ST.gu = g0;
      } catch (e) {}
    }
    loadData();
    paintAll(false);
  }

  function start() {
    tick();
    [0, 120, 300, 700, 1200, 2000, 3200, 5000, 7500, 10500].forEach(function (ms) { setTimeout(tick, ms); });
    var pane = $('pane-home');
    if (pane && W.MutationObserver) {
      try { new W.MutationObserver(function () { tick(); }).observe(pane, { childList: true }); } catch (e) {}
    }
    if (W.MutationObserver) {
      try {
        new W.MutationObserver(function () { ST.sig = ''; tick(); }).observe(D.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      } catch (e) {}
    }
    D.addEventListener('visibilitychange', function () { if (!D.hidden) tick(); });
    W.addEventListener('online', function () { ST.retryAt = 0; tick(); });
    setInterval(function () { if (!D.hidden) tick(); }, 15000);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
})();
