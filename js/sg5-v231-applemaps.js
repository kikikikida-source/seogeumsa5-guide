/* ============================================================================
   서금사5구역 안내 — v231 · Apple Maps(iOS 리퀴드 글래스) 스타일 지도
   ----------------------------------------------------------------------------
   `_map_ios/sample-apple-map.html` 에서 검증한 디자인 토큰을 라이브 통합 지도
   (`.um-card` · `#rgMap` — 서금사5 입지 + 부산정비사업현황)에 그대로 입힙니다.

   · 지도 프레임 22px + 헤어라인, 라이트/다크 타일 색감 보정
   · 상단 리퀴드 글래스 세그먼트(움직이는 흰 썸) · 전체화면 · 지도 레이어 캡슐
   · 우측 하단 `+ / −` 하나의 세로 유리 캡슐, 좌측 하단 저작권 미니 필
   · 파스텔 시설 핀 + 흰 링, 글래스 실거래가 핀, Apple Maps 메인 콜아웃
   · Apple 블루 반투명 경계 + 부드러운 헤일로
   · 부산정비사업현황 개수 버블 · 이름표를 유리질로

   원칙: 기존 기능(도보권·거리재기·지적도 WMS·우리 구역 상세 시트·학군/시세/역
   토글·전체화면·지도 레이어 시트)은 손대지 않고 **겉모습만** 바꿉니다.
   ========================================================================== */
(function () {
  'use strict';

  var CSS = String.raw`
/* ══════════════════════════════════════════════════════════════════════════
   v231 · Apple Maps iOS — 디자인 토큰
   ══════════════════════════════════════════════════════════════════════════ */
:root{
  --am-page:#EFEFF3;
  --am-ink:#0E1013;
  --am-ink-2:#5A5E66;
  --am-ink-3:#878C95;
  --am-glass:rgba(255,255,255,.68);
  --am-glass-solid:rgba(255,255,255,.88);
  --am-glass-edge:rgba(255,255,255,.72);
  --am-hair:rgba(28,34,48,.10);
  --am-chip:rgba(255,255,255,.90);
  --am-chip-ink:#15181D;
  --am-blue:#0A6FEA;
  --am-shadow-s:0 1px 2px rgba(16,24,40,.10),0 4px 14px -8px rgba(16,24,40,.34);
  --am-shadow-m:0 2px 5px rgba(16,24,40,.10),0 14px 34px -18px rgba(16,24,40,.50);
}
:root[data-theme="dark"]{
  --am-page:#000;
  --am-ink:#F3F3F6;
  --am-ink-2:#A7ABB4;
  --am-ink-3:#7C818B;
  --am-glass:rgba(30,32,38,.62);
  --am-glass-solid:rgba(28,30,36,.90);
  --am-glass-edge:rgba(255,255,255,.14);
  --am-hair:rgba(255,255,255,.14);
  --am-chip:rgba(36,39,46,.88);
  --am-chip-ink:#F2F3F7;
  --am-blue:#3D93FF;
  --am-shadow-s:0 1px 2px rgba(0,0,0,.55),0 6px 18px -10px rgba(0,0,0,.9);
  --am-shadow-m:0 2px 6px rgba(0,0,0,.6),0 18px 40px -20px rgba(0,0,0,1);
}

/* ── 1. 지도 카드 프레임 ─────────────────────────────────────────────── */
.um-card{
  border-radius:22px !important;
  border:0 !important;
  background:#EAE7DF !important;
  isolation:isolate;
  box-shadow:
    inset 0 0 0 .5px rgba(255,255,255,.75),
    0 0 0 .5px rgba(30,40,60,.14),
    0 12px 34px -16px rgba(16,24,40,.45),
    0 2px 6px rgba(16,24,40,.06) !important;
}
:root[data-theme="dark"] .um-card{
  background:#0B0E14 !important;
  box-shadow:
    inset 0 0 0 .5px rgba(255,255,255,.10),
    0 0 0 .5px rgba(0,0,0,.9),
    0 16px 40px -18px rgba(0,0,0,.9) !important;
}
.um-card.is-fs{ border-radius:0 !important; box-shadow:none !important; }
#rgMap.leaflet-container{ background:#EFEDE6 !important; }
:root[data-theme="dark"] #rgMap.leaflet-container{ background:#0A0D13 !important; }

/* 지도 타일 색감 — 라이트: 아이보리·세이지 / 다크: 차콜·네이비 */
#rgMap .leaflet-tile-pane{
  filter:saturate(.46) contrast(.94) brightness(1.045) sepia(.08);
  transition:filter .3s ease;
}
:root[data-theme="dark"] #rgMap .leaflet-tile-pane{
  filter:invert(1) grayscale(.52) sepia(.14) hue-rotate(188deg) saturate(.45) brightness(.90) contrast(.78);
}
#rgMap.jb-sat .leaflet-tile-pane{ filter:none; }

/* ── 2. 상단 리퀴드 글래스 컨트롤 (탭 · 전체화면 · 지도 레이어) ───────── */
.um-card:not(.is-fs) .um-bar{
  position:absolute !important; top:9px !important; left:9px !important; right:58px !important;
  height:38px !important; min-height:0 !important; padding:0 !important; margin:0 !important;
  display:flex !important; align-items:center !important; gap:6px !important;
  border:0 !important; background:none !important; overflow:visible !important;
  z-index:690 !important;
}
.um-card:not(.is-fs) .um-bar .um-bar-note{ display:none !important; }

/* 세그먼트 — 흰 썸이 미끄러지는 유리 캡슐 */
html:root[data-theme] .um-card .ap-seg{
  flex:0 1 auto !important; min-width:0 !important; height:38px !important;
  margin:0 !important; padding:3px !important; gap:2px !important;
  align-items:center !important;
  border:0 !important; border-radius:999px !important;
  background:linear-gradient(0deg,rgba(120,120,128,.14),rgba(120,120,128,.14)),var(--am-glass) !important;
  -webkit-backdrop-filter:blur(18px) saturate(180%) !important;
  backdrop-filter:blur(18px) saturate(180%) !important;
  box-shadow:
    inset 0 .5px 0 var(--am-glass-edge),
    inset 0 0 0 .5px var(--am-hair),
    var(--am-shadow-s) !important;
  position:relative !important; overflow:hidden !important;
}
html:root[data-theme="dark"] .um-card .ap-seg{
  background:linear-gradient(0deg,rgba(255,255,255,.06),rgba(255,255,255,.06)),var(--am-glass) !important;
}
html:root[data-theme] .um-card .ap-seg .um-tab{
  flex:0 0 auto !important; min-width:0 !important;
  height:32px !important; min-height:0 !important; padding:0 11px !important;
  border:0 !important; border-radius:999px !important;
  background:transparent !important; box-shadow:none !important;
  color:var(--am-ink-2) !important;
  font-size:12px !important; font-weight:700 !important; letter-spacing:-.03em !important;
  position:relative !important; z-index:1 !important;
  transition:color .2s ease !important;
}
html:root[data-theme] .um-card .ap-seg .um-tab.is-on{
  background:transparent !important; box-shadow:none !important;
  color:var(--am-ink) !important; font-weight:800 !important;
}
html:root[data-theme] .um-card .ap-seg .um-tab .um-ic{ width:13px; height:13px; flex:none; opacity:.85; }
html:root[data-theme] .um-card .ap-seg .um-tab.is-on .um-ic{ opacity:1; }
html:root[data-theme] .um-card .ap-seg .am-thumb{
  position:absolute; top:3px; bottom:3px; left:3px; width:0; border-radius:999px; z-index:0;
  background:var(--am-glass-solid);
  box-shadow:
    0 1px 2px rgba(16,24,40,.14),
    0 4px 12px -6px rgba(16,24,40,.32),
    inset 0 0 0 .5px rgba(255,255,255,.7);
  transition:transform .34s cubic-bezier(.32,.72,0,1),width .34s cubic-bezier(.32,.72,0,1);
  pointer-events:none;
}
:root[data-theme="dark"] .um-card .ap-seg .am-thumb{
  box-shadow:0 1px 2px rgba(0,0,0,.5),inset 0 0 0 .5px rgba(255,255,255,.10);
}

/* 전체화면 — 유리 원형 버튼 */
.um-card:not(.is-fs) .um-bar .jb-fs{
  margin-left:auto !important; flex:none !important;
  width:34px !important; height:34px !important; padding:0 !important;
  display:grid !important; place-items:center !important;
  border:0 !important; border-radius:50% !important;
  background:var(--am-glass) !important; color:var(--am-ink) !important;
  -webkit-backdrop-filter:blur(18px) saturate(180%);
  backdrop-filter:blur(18px) saturate(180%);
  box-shadow:
    inset 0 .5px 0 var(--am-glass-edge),
    inset 0 0 0 .5px var(--am-hair),
    var(--am-shadow-s) !important;
}
.um-card:not(.is-fs) .um-bar .jb-fs span{ display:none !important; }
.um-card:not(.is-fs) .um-bar .jb-fs i{ font-size:15px !important; line-height:1; display:grid; place-items:center; }
.um-card:not(.is-fs) .um-bar .jb-fs i svg{ width:15px; height:15px; display:block; }
.um-card:not(.is-fs) .um-bar .jb-fs[aria-pressed="true"]{ background:var(--am-blue) !important; color:#fff !important; }

/* 지도 레이어 — 유리 원형 버튼 + 개수 배지 */
.um-card:not(.is-fs) .um-layer-btn{
  top:9px !important; right:9px !important;
  width:36px !important; height:36px !important; padding:0 !important;
  display:inline-flex !important; align-items:center !important; justify-content:center !important; gap:0 !important;
  border:0 !important; border-radius:50% !important;
  background:var(--am-glass) !important; color:var(--am-ink) !important;
  -webkit-backdrop-filter:blur(18px) saturate(180%);
  backdrop-filter:blur(18px) saturate(180%);
  box-shadow:
    inset 0 .5px 0 var(--am-glass-edge),
    inset 0 0 0 .5px var(--am-hair),
    var(--am-shadow-s) !important;
  z-index:695 !important;
}
.um-card:not(.is-fs) .um-layer-btn > span{ display:none !important; }
.um-card:not(.is-fs) .um-layer-btn svg.ic{ width:17px; height:17px; color:var(--am-ink); }
.um-card:not(.is-fs) .um-layer-btn em{
  position:absolute !important; top:-3px; right:-3px;
  min-width:16px; height:16px; padding:0 4px;
  display:inline-flex; align-items:center; justify-content:center;
  border-radius:999px; background:var(--am-ink); color:#fff;
  font-size:9px; font-weight:800; line-height:1; letter-spacing:-.02em;
  box-shadow:0 0 0 1.5px rgba(255,255,255,.92);
}
:root[data-theme="dark"] .um-card:not(.is-fs) .um-layer-btn em{
  background:#EFF1F5; color:#0B0D11; box-shadow:0 0 0 1.5px rgba(0,0,0,.82);
}
.um-card:not(.is-fs) .um-layer-btn em[data-off="1"]{
  background:rgba(120,120,128,.55) !important; color:#fff !important;
  box-shadow:0 0 0 1.5px rgba(255,255,255,.88) !important;
}

/* ── 3. 지도 아래 정보 줄 · 부산 필터 패널 ───────────────────────────── */
html:root[data-theme] .um-footline{
  min-height:24px !important; padding:3px 10px !important;
  border-top:1px solid var(--am-hair) !important;
  background:transparent !important;
}
html:root[data-theme] .um-footline .rg-chip{
  background:rgba(120,120,128,.13) !important; color:#46586F !important;
  font-size:10px !important; font-weight:700 !important;
  padding:2px 8px !important; box-shadow:none !important;
  -webkit-backdrop-filter:none !important; backdrop-filter:none !important;
}
html:root[data-theme] .um-footline .rg-chip.is-live{
  background:rgba(10,111,234,.13) !important; color:#0A6FEA !important;
}
html:root[data-theme="dark"] .um-footline .rg-chip{
  background:rgba(255,255,255,.10) !important; color:#C6D6EA !important;
}
html:root[data-theme="dark"] .um-footline .rg-chip.is-live{
  background:rgba(61,147,255,.22) !important; color:#8FC0FF !important;
}
html:root[data-theme] .um-footline-note{ font-size:9.5px !important; }

html:root[data-theme] .um-panel{
  border-top:1px solid var(--am-hair) !important;
  background:transparent !important;
  padding:9px 10px 11px !important;
}
html:root[data-theme] .um-lgd{ border-radius:12px !important; }

/* ── 4. 줌 — + / − 하나의 세로 유리 캡슐 ─────────────────────────────── */
#rgMap .leaflet-bottom.leaflet-right .leaflet-control-zoom{
  margin:0 9px 10px 0 !important;
  border:0 !important; border-radius:13px !important; overflow:hidden !important;
  background:var(--am-glass) !important;
  -webkit-backdrop-filter:blur(18px) saturate(180%);
  backdrop-filter:blur(18px) saturate(180%);
  box-shadow:
    inset 0 .5px 0 var(--am-glass-edge),
    inset 0 0 0 .5px var(--am-hair),
    var(--am-shadow-s) !important;
}
#rgMap .leaflet-control-zoom a{
  width:38px !important; height:38px !important; line-height:37px !important;
  display:block !important;
  background:transparent !important; border:0 !important;
  color:var(--am-ink) !important;
  font-size:19px !important; font-weight:400 !important;
  text-indent:0 !important; text-align:center !important;
  box-shadow:none !important;
}
#rgMap .leaflet-control-zoom a:hover{ background:rgba(120,120,128,.12) !important; }
#rgMap .leaflet-control-zoom a + a{ border-top:.5px solid var(--am-hair) !important; }
#rgMap .leaflet-control-zoom a.leaflet-disabled{
  color:var(--am-ink-3) !important; opacity:.55 !important;
}

/* ── 5. 저작권 미니 필 (좌측 하단) ───────────────────────────────────── */
#rgMap .leaflet-bottom.leaflet-left .leaflet-control-attribution{
  margin:0 0 10px 9px !important;
  height:18px; display:inline-flex !important; align-items:center;
  padding:0 7px !important;
  border-radius:999px !important;
  background:var(--am-glass) !important; color:var(--am-ink-3) !important;
  font-size:8px !important; font-weight:600 !important; line-height:1 !important;
  box-shadow:inset 0 0 0 .5px var(--am-hair),0 1px 2px rgba(16,24,40,.08) !important;
  -webkit-backdrop-filter:blur(14px) saturate(160%);
  backdrop-filter:blur(14px) saturate(160%);
}
#rgMap .leaflet-control-attribution a{ color:inherit !important; text-decoration:none !important; }

/* ── 6. 시설 핀 — 파스텔 원 + 흰 링 ──────────────────────────────────── */
.rg-pin-sch b, .rg-pin-st b, .rg-pin-aca b{
  width:21px !important; height:21px !important;
  border:1.5px solid rgba(255,255,255,.98) !important;
  box-shadow:0 1px 3px rgba(12,22,38,.30),0 3px 8px -3px rgba(12,22,38,.35) !important;
  font-size:9px !important; font-weight:800 !important; letter-spacing:-.02em !important;
}
.rg-pin-sch.lv-elem b{ background:#539A64 !important; }
.rg-pin-sch.lv-mid b{ background:#C08A3E !important; }
.rg-pin-sch.lv-high b{ background:#7A6EC0 !important; }
.rg-pin-sch.lv-care b{ background:#C4738C !important; }
.rg-pin-sch.lv-kiga b{ background:#3E96A6 !important; }
.rg-pin-sch.lv-lib b{ background:#A57B50 !important; }
/* 지하철역 — 흰 원 + 노선색 링 */
.rg-pin-st b{
  background:#fff !important; color:#F97316 !important;
  box-shadow:0 0 0 2px #F97316,0 1px 3px rgba(12,22,38,.28),0 3px 8px -3px rgba(12,22,38,.30) !important;
}
:root[data-theme="dark"] .rg-pin-st b{ background:#12151B !important; }
:root[data-theme="dark"] .rg-pin-sch b, :root[data-theme="dark"] .rg-pin-st b, :root[data-theme="dark"] .rg-pin-aca b{
  box-shadow:0 0 0 1.5px rgba(18,20,26,.95),0 1px 3px rgba(0,0,0,.6),0 3px 9px -3px rgba(0,0,0,.7) !important;
}
:root[data-theme="dark"] .rg-pin-st b{ box-shadow:0 0 0 2px #F97316,0 1px 3px rgba(0,0,0,.7) !important; }

/* 이름표 — 상자 대신 흰 헤일로 글자 (Apple Maps POI) */
.rg-pin-sch span, .rg-pin-st span, .rg-pin-aca span{
  background:none !important; box-shadow:none !important; padding:0 !important;
  font-size:8.5px !important; font-weight:700 !important; letter-spacing:-.03em !important;
  color:#2B2F36 !important;
  text-shadow:0 0 2px #fff,0 0 3px #fff,0 1px 2px rgba(255,255,255,.9) !important;
}
.rg-pin-st span{ font-size:9px !important; font-weight:800 !important; color:#232830 !important; }
:root[data-theme="dark"] .rg-pin-sch span,
:root[data-theme="dark"] .rg-pin-st span{ color:#E9EBF0 !important; text-shadow:0 0 3px #05070B,0 0 4px #05070B !important; }

/* ── 7. 실거래가 — 글래스 캡슐 ───────────────────────────────────────── */
.rg-pin-apt .rg-pin-q{
  display:inline-flex !important; align-items:center !important;
  height:20px !important; padding:0 6.5px !important;
  border-radius:7.5px !important; border:0 !important;
  font-size:10px !important; font-weight:800 !important; line-height:1 !important;
  letter-spacing:-.03em !important;
  background:var(--am-chip) !important; color:var(--am-chip-ink) !important;
  -webkit-backdrop-filter:blur(10px) saturate(160%);
  backdrop-filter:blur(10px) saturate(160%);
  box-shadow:
    inset 0 0 0 .5px rgba(255,255,255,.6),
    0 0 0 .5px rgba(20,32,54,.10),
    0 1px 2px rgba(12,22,38,.16),
    0 4px 10px -5px rgba(12,22,38,.35) !important;
}
.rg-pin-apt .rg-pin-p{
  background:none !important; border:0 !important; box-shadow:none !important;
  padding:0 0 1px !important;
  font-size:9px !important; font-weight:700 !important;
  color:#2B2F36 !important;
  text-shadow:0 0 2px #fff,0 0 3px #fff,0 1px 2px rgba(255,255,255,.9) !important;
}
:root[data-theme="dark"] .rg-pin-apt .rg-pin-p{ color:#E9EBF0 !important; text-shadow:0 0 3px #05070B,0 0 4px #05070B !important; }
.rg-pin-apt .rg-pin-t{
  width:6px !important; height:6px !important; bottom:-3px !important;
  background:var(--am-chip) !important;
  border:0 !important;
  box-shadow:1px 1px 0 0 rgba(20,32,54,.10) !important;
}
:root[data-theme="dark"] .rg-pin-apt .rg-pin-q{
  box-shadow:
    inset 0 0 0 .5px rgba(255,255,255,.10),
    0 0 0 .5px rgba(0,0,0,.8),
    0 1px 2px rgba(0,0,0,.6),
    0 6px 14px -6px rgba(0,0,0,.9) !important;
}

/* ── 8. 우리 구역 메인 콜아웃 — Apple 랜드마크 카드 ──────────────────── */
.rg-ico > .rg-holder{ transform:translateX(calc(-50% + var(--amdx,0px))) translateY(var(--off,0px)) !important; }
/* v494 — 카드가 좌우로 밀린 만큼(--amdx) 꼬리는 지리적 기준점을 계속 가리킨다 */
.rg-pin-site .rg-pin-t{ left: calc(50% - var(--amdx, 0px)) !important; }
.rg-pin-site .rg-site{
  display:grid !important;
  grid-template-columns:24px auto !important;
  grid-template-rows:auto auto !important;
  align-items:center !important; justify-items:start !important;
  column-gap:7px !important; row-gap:1px !important;
  padding:6px 11px 6px 6px !important;
  border-radius:15px !important; border:0 !important;
  background:var(--am-glass-solid) !important;
  color:var(--am-ink) !important;
  -webkit-backdrop-filter:blur(20px) saturate(180%);
  backdrop-filter:blur(20px) saturate(180%);
  box-shadow:
    inset 0 .5px 0 rgba(255,255,255,.9),
    inset 0 0 0 .5px rgba(255,255,255,.55),
    0 0 0 .5px rgba(20,32,54,.10),
    0 2px 4px rgba(12,22,38,.12),
    0 12px 28px -14px rgba(12,22,38,.55) !important;
}
.rg-pin-site .rg-site::before{
  content:"" !important;
  grid-column:1 !important; grid-row:1 / span 2 !important;
  width:24px !important; height:24px !important; border-radius:8px !important;
  background:
    url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23ffffff' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 21h18'/%3E%3Cpath d='M5 21V8.5L12 3l7 5.5V21'/%3E%3Cpath d='M9.5 21v-5.5h5V21'/%3E%3C/svg%3E") center/13px 13px no-repeat,
    linear-gradient(160deg,#3F8DFB,#1A63DE) !important;
  box-shadow:inset 0 .5px 0 rgba(255,255,255,.4),0 1px 2px rgba(18,58,120,.35) !important;
}
.rg-pin-site .rg-site b{
  grid-column:2 !important; grid-row:1 !important;
  font-size:12.5px !important; font-weight:800 !important; letter-spacing:-.035em !important;
  line-height:1.15 !important; color:var(--am-ink) !important; white-space:nowrap !important;
}
.rg-pin-site .rg-site span{
  grid-column:2 !important; grid-row:2 !important;
  font-size:9.5px !important; font-weight:650 !important; letter-spacing:-.03em !important;
  line-height:1.15 !important; color:var(--am-ink-2) !important; white-space:nowrap !important;
}
.rg-pin-site .rg-pin-t{
  width:10px !important; height:10px !important; bottom:-5px !important;
  border:0 !important; border-radius:0 0 2.5px 0 !important;
  background:var(--am-glass-solid) !important;
  box-shadow:2px 2px 3px -1px rgba(12,22,38,.16) !important;
}
:root[data-theme="dark"] .rg-pin-site .rg-site{
  box-shadow:
    inset 0 .5px 0 rgba(255,255,255,.14),
    inset 0 0 0 .5px rgba(255,255,255,.08),
    0 0 0 .5px rgba(0,0,0,.9),
    0 2px 6px rgba(0,0,0,.6),
    0 14px 30px -14px rgba(0,0,0,1) !important;
}

/* ── 9. 학원가 배지 — 앰버 아이콘 + 유리 ─────────────────────────────── */
.rg-pin-clu .rg-cl{
  background:var(--am-glass) !important;
  color:var(--am-ink) !important;
  border:0 !important;
  font-size:10px !important; font-weight:800 !important; letter-spacing:-.03em !important;
  padding:4px 9px !important; border-radius:999px !important;
  -webkit-backdrop-filter:blur(16px) saturate(180%);
  backdrop-filter:blur(16px) saturate(180%);
  box-shadow:
    inset 0 0 0 .5px rgba(255,255,255,.7),
    0 0 0 .5px rgba(20,32,54,.10),
    0 2px 6px -2px rgba(12,22,38,.28) !important;
}
.rg-pin-clu .rg-pin-t{ background:var(--am-glass) !important; border:0 !important; }

/* ── 10. 팝업 · 요약 카드 ────────────────────────────────────────────── */
#rgMap .leaflet-popup-content-wrapper{
  background:var(--am-glass-solid) !important;
  color:var(--am-ink) !important;
  border-radius:14px !important;
  box-shadow:var(--am-shadow-m) !important;
  -webkit-backdrop-filter:blur(20px) saturate(180%);
  backdrop-filter:blur(20px) saturate(180%);
  padding:0 !important; overflow:hidden;
}
/* v382 — 구역 상세 팝업이 5구역 안내 라벨 위에 겹칠 때 라벨의 파란 글자가
   유리 배경으로 비쳐 마지막 줄이 읽히지 않았다. 팝업은 불투명하게,
   팝업 레이어는 마커(이름표)보다 위로 올린다. */
#rgMap .leaflet-popup-pane{ z-index:760 !important; }
#rgMap .leaflet-popup-content-wrapper{ background:rgba(255,255,255,.97) !important; }
:root[data-theme="dark"] #rgMap .leaflet-popup-content-wrapper{ background:rgba(23,35,58,.98) !important; }
#rgMap .leaflet-popup-content{ margin:0 !important; line-height:1.35; }
#rgMap .leaflet-popup-tip{ background:rgba(255,255,255,.97) !important; box-shadow:0 1px 2px rgba(16,24,40,.16) !important; }
:root[data-theme="dark"] #rgMap .leaflet-popup-tip{ background:rgba(23,35,58,.98) !important; }
#rgMap a.leaflet-popup-close-button{ color:var(--am-ink-3) !important; padding:6px 4px 0 0 !important; }
.rg-pop{ padding:9px 11px 10px; color:var(--am-ink) !important; }
.rg-pop b{ color:var(--am-ink) !important; }
.rg-pop dt{ color:var(--am-ink-2) !important; }
.rg-pop .rg-pop-n{ color:var(--am-ink-3) !important; }
:root[data-theme="dark"] .rg-pop b{ color:var(--am-ink) !important; }
html:root[data-theme] .um-mini{ border-radius:20px !important; }

/* ── 11. 부산정비사업현황 — 개수 버블 · 이름표 ──────────────────────── */
html:root[data-theme] .um-clu{
  background:rgba(255,255,255,.90) !important;
  color:#0F172A !important;
  border:0 !important;
  font-size:12.5px !important; font-weight:800 !important;
  box-shadow:
    inset 0 .5px 0 rgba(255,255,255,.85),
    0 0 0 .5px rgba(30,48,80,.12),
    0 2px 4px rgba(12,22,38,.14),
    0 8px 18px -8px rgba(12,22,38,.45) !important;
  -webkit-backdrop-filter:blur(16px) saturate(180%) !important;
  backdrop-filter:blur(16px) saturate(180%) !important;
}
html:root[data-theme] .um-clu.is-big{
  background:linear-gradient(160deg,#3F8DFB,#1A63DE) !important;
  color:#fff !important;
  box-shadow:
    inset 0 .5px 0 rgba(255,255,255,.45),
    0 0 0 .5px rgba(20,32,54,.16),
    0 6px 16px -5px rgba(9,30,70,.55) !important;
}
html:root[data-theme] .um-clu.is-mine{
  background:linear-gradient(160deg,#17325E,#0F295C) !important; color:#fff !important;
  box-shadow:
    inset 0 .5px 0 rgba(255,255,255,.3),
    0 0 0 2px rgba(244,183,64,.9),
    0 6px 16px -5px rgba(9,25,50,.6) !important;
}
html:root[data-theme="dark"] .um-clu{
  background:rgba(28,31,38,.92) !important; color:#EAF1FB !important;
  box-shadow:
    inset 0 .5px 0 rgba(255,255,255,.14),
    0 0 0 .5px rgba(0,0,0,.85),
    0 2px 6px rgba(0,0,0,.7),
    0 10px 22px -8px rgba(0,0,0,1) !important;
}
html:root[data-theme="dark"] .um-clu.is-big{
  background:linear-gradient(160deg,#4B98FF,#2A6FDC) !important; color:#fff !important;
}
html:root[data-theme="dark"] .um-clu.is-mine{
  background:linear-gradient(160deg,#2F7BF0,#1B58C8) !important; color:#fff !important;
  box-shadow:
    inset 0 .5px 0 rgba(255,255,255,.35),
    0 0 0 2px rgba(244,183,64,.85),
    0 8px 20px -6px rgba(0,0,0,.9) !important;
}
html:root[data-theme] .um-zlab{
  border-radius:999px !important;
  box-shadow:
    inset 0 .5px 0 rgba(255,255,255,.85),
    0 0 0 .5px rgba(20,32,54,.10),
    0 2px 5px -1px rgba(9,25,50,.35) !important;
  font-size:.5rem !important; font-weight:800 !important;
}
html:root[data-theme] .um-zpin{ box-shadow:0 0 0 1.5px rgba(255,255,255,.95),0 1.5px 4px rgba(15,23,42,.26) !important; }
html:root[data-theme] .um-zpin.is-mine{
  box-shadow:0 0 0 1.8px #fff,0 0 0 3.2px #F5B740,0 2px 6px rgba(15,23,42,.35) !important;
}

/* ── 12. 지도 레이어 시트 — iOS 그룹 목록 ────────────────────────────── */
html:root[data-theme] .um-layer-card{ border-radius:22px 22px 0 0 !important; }
html:root[data-theme] .um-layer-body .um-hk,
html:root[data-theme] .um-layer-body .um-tg{
  background:transparent !important;
  border:0 !important; border-top:.5px solid var(--am-hair) !important;
  border-radius:0 !important; box-shadow:none !important;
  color:inherit !important;
}
html:root[data-theme] .um-layer-body .um-rail > :first-child,
html:root[data-theme] .um-layer-body .um-rail > #umHakgunBtn{ border-top:0 !important; }
html:root[data-theme] .um-layer-body .um-hk[aria-expanded="true"]{
  background:rgba(10,111,234,.07) !important; color:inherit !important;
}
html:root[data-theme] .um-layer-body .um-tg.is-on{
  background:transparent !important; color:inherit !important;
}

/* 전체화면에서도 지도 레이어는 유리 원형 버튼 */
.um-card.is-fs .um-layer-btn{
  width:36px !important; height:36px !important; padding:0 !important;
  display:inline-flex !important; align-items:center !important; justify-content:center !important; gap:0 !important;
  border:0 !important; border-radius:50% !important;
  background:var(--am-glass) !important; color:var(--am-ink) !important;
  -webkit-backdrop-filter:blur(18px) saturate(180%);
  backdrop-filter:blur(18px) saturate(180%);
  box-shadow:
    inset 0 .5px 0 var(--am-glass-edge),
    inset 0 0 0 .5px var(--am-hair),
    var(--am-shadow-s) !important;
}
.um-card.is-fs .um-layer-btn > span{ display:none !important; }
.um-card.is-fs .um-layer-btn svg.ic{ width:17px; height:17px; color:var(--am-ink); }
.um-card.is-fs .um-layer-btn em{
  position:absolute !important; top:-3px; right:-3px;
  min-width:16px; height:16px; padding:0 4px;
  display:inline-flex; align-items:center; justify-content:center;
  border-radius:999px; background:var(--am-ink); color:#fff;
  font-size:9px; font-weight:800; line-height:1;
  box-shadow:0 0 0 1.5px rgba(255,255,255,.92);
}
:root[data-theme="dark"] .um-card.is-fs .um-layer-btn em{
  background:#EFF1F5; color:#0B0D11; box-shadow:0 0 0 1.5px rgba(0,0,0,.82);
}
.um-card.is-fs .um-layer-btn em[data-off="1"]{
  background:rgba(120,120,128,.55) !important; color:#fff !important;
  box-shadow:0 0 0 1.5px rgba(255,255,255,.88) !important;
}

/* 큰 글자 — 세그먼트가 탭 이름을 다 보여 주도록 오른쪽 버튼을 아래 줄로 */
#fs-large:checked ~ .rv-app .um-card:not(.is-fs) .um-bar,
#fs-xlarge:checked ~ .rv-app .um-card:not(.is-fs) .um-bar{ right:9px !important; }
#fs-large:checked ~ .rv-app .um-card:not(.is-fs) .um-bar .jb-fs,
#fs-xlarge:checked ~ .rv-app .um-card:not(.is-fs) .um-bar .jb-fs{
  position:absolute !important; right:0 !important; top:44px !important; margin:0 !important;
}

/* ── 13. 좁은 화면 · 큰 글자 ─────────────────────────────────────────── */
@media (max-width:400px){
  html:root[data-theme] .um-card .ap-seg .um-tab{ padding:0 9px !important; font-size:11px !important; }
  html:root[data-theme] .um-card .ap-seg .um-tab .um-ic{ display:none; }
}
#fs-large:checked ~ .rv-app .um-card .ap-seg .um-tab,
#fs-xlarge:checked ~ .rv-app .um-card .ap-seg .um-tab{ font-size:11px !important; padding:0 9px !important; }
#fs-large:checked ~ .rv-app .um-card .ap-seg .um-tab .um-ic,
#fs-xlarge:checked ~ .rv-app .um-card .ap-seg .um-tab .um-ic{ display:none; }

@media (prefers-reduced-motion:reduce){
  html:root[data-theme] .um-card .ap-seg .am-thumb{ transition:none !important; }
}
`;

  inject();
  function inject() {
    if (document.getElementById('sg5V231AppleCss')) return;
    var s = document.createElement('style');
    s.id = 'sg5V231AppleCss';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function $(id) { return document.getElementById(id); }
  function card() { return document.querySelector('.um-card'); }
  function mapObj() { return (window.SG5_RG && window.SG5_RG.map) || null; }

  /* ── 세그먼트 흰 썸 ────────────────────────────────────────────────── */
  var thumbT = 0;
  function syncThumb() {
    var seg = document.querySelector('.um-card .ap-seg');
    if (!seg) return;
    var on = seg.querySelector('.um-tab.is-on') || seg.querySelector('.um-tab[aria-pressed="true"]');
    var th = seg.querySelector('.am-thumb');
    if (!on || !th) return;
    var w = on.offsetWidth, x = on.offsetLeft;
    if (!w) return;
    th.style.width = w + 'px';
    th.style.transform = 'translateX(' + (x - 3) + 'px)';
  }
  function scheduleThumb() {
    clearTimeout(thumbT);
    thumbT = setTimeout(syncThumb, 30);
  }
  function bindThumb() {
    var seg = document.querySelector('.um-card .ap-seg');
    if (!seg) return false;
    if (!seg.querySelector('.am-thumb')) {
      var th = document.createElement('span');
      th.className = 'am-thumb';
      th.setAttribute('aria-hidden', 'true');
      seg.insertBefore(th, seg.firstChild);
    }
    if (!seg.__amBound) {
      seg.__amBound = 1;
      if (window.MutationObserver) {
        new MutationObserver(function () { scheduleThumb(); })
          .observe(seg, { attributes: true, subtree: true, attributeFilter: ['class', 'style'] });
      }
    }
    syncThumb();
    return true;
  }

  /* ── 경계 — Apple 블루 + 부드러운 헤일로 ──────────────────────────── */
  var haloAdded = false;
  function patchZone() {
    var m = mapObj();
    if (!m || !window.L || haloAdded) return;
    var zone = null;
    m.eachLayer(function (l) {
      if (!zone && l instanceof L.Polygon && l.options && l.options.dashArray === '5 4' && l.options.fillOpacity <= 0.2) zone = l;
    });
    if (!zone) return;
    try {
      zone.setStyle({
        color: '#2F79E8', weight: 2, opacity: .92, dashArray: null,
        lineJoin: 'round', lineCap: 'round',
        fillColor: '#4C93F5', fillOpacity: .13
      });
      L.polygon(zone.getLatLngs(), {
        color: '#3E86F0', weight: 8, opacity: .10, fill: false, interactive: false
      }).addTo(m);
      haloAdded = true;
    } catch (e) {}
  }

  /* ── 저작권 — 좌측 하단 미니 필 ───────────────────────────────────── */
  function moveAttribution() {
    var m = mapObj();
    if (!m || !m.attributionControl) return;
    try {
      if (m.attributionControl.setPosition) m.attributionControl.setPosition('bottomleft');
    } catch (e) {}
  }

  /* ── 메인 콜아웃이 유리 컨트롤에 가리거나 가장자리에서 잘리지 않게 ──── */
  function fitCallout() {
    if (mapPaused(fitCallout)) return;
    if (mapOffscreen()) return;
    var m = mapObj(), bar = document.querySelector('.um-bar');
    if (!m || !window.SG5_RG || !window.SG5_RG.siteMarker) return;
    /* v494 — v312 통합 지도는 항상 is-busan 이지만 전체화면에서도 우리 구역 콜아웃 카드가 보인다.
       전체화면에서는 레일과 겹치지 않게 자리를 잡아야 하므로 mini 지도에서만 건너뛴다. */
    var umFsCard = document.querySelector('.um-card.is-fs');
    if (document.querySelector('.um-card.is-busan') && !umFsCard) return;
    var mk = window.SG5_RG.siteMarker;
    if (!m.hasLayer(mk)) return;
    var cont = m.getContainer();
    if (!cont || !cont.getBoundingClientRect) return;
    var base = cont.getBoundingClientRect();
    var el = mk.getElement();
    var holder = el ? el.querySelector('.rg-holder') : null;

    var barBottom = bar ? (bar.getBoundingClientRect().bottom - base.top) : 0;
    var pt = m.latLngToContainerPoint(mk.getLatLng());
    var need = Math.round(barBottom + 6 - (pt.y - 46));   /* 콜아웃 카드 높이 + 꼬리 */
    if (need > 0 && need < base.height / 2) {
      m.panBy([0, -need], { animate: false });
      return;                                   /* 이동 뒤 다시 계산 */
    }
    if (!holder) return;
    var card = holder.querySelector('.rg-site');
    if (!card || !card.offsetWidth) return;
    /* 현재 변환과 무관하게 '지리적 기준점'에서 자리를 다시 계산한다 (반복 호출에도 안전) */
    var w = card.offsetWidth;
    var left = pt.x - w / 2;
    var dx = 0;
    /* v494 — 전체화면 지도에서는 왼쪽 도구 레일(12 + 44 + 여백 8 = 64)이 차지하는 띠를 비킨다.
       예전에는 카드 왼쪽이 레일의 '우리 구역 복귀' 버튼과 36×34px 겹쳐 카드 아이콘처럼 보였다. */
    var minL = 4, maxDx = 56;
    try {
      var umCard = document.querySelector('.um-card.is-fs');
      var railEl = umCard ? document.querySelector('.v420-rail') : null;
      if (railEl && railEl.offsetWidth > 0) {
        var rr = railEl.getBoundingClientRect();
        if (rr.width > 0) { minL = Math.max(minL, Math.round(rr.right) + 8); maxDx = 104; }
      }
    } catch (e) {}
    if (left < minL) dx = minL - left;
    else if (left + w > base.width - 4) dx = (base.width - 4) - (left + w);
    /* 너무 많이 밀면 꼬리가 구역에서 떨어져 보이므로 한도까지만 (꼬리는 CSS 로 제자리를 지킨다) */
    if (dx > maxDx) dx = maxDx; else if (dx < -maxDx) dx = -maxDx;
    holder.style.setProperty('--amdx', Math.round(dx) + 'px');
  }
  var liftCallout = fitCallout;

  /* 탭 전환·우리 구역 이동 뒤에도 콜아웃 자리를 다시 맞춘다 */
  var apiWrapped = false;
  function bindMapVisible() {
    var el = document.getElementById('rgMap') || document.querySelector('.um-stage');
    if (!el || el.__sg5v276vis) return;
    el.__sg5v276vis = 1;
    el.addEventListener('sg5:visible', onMapVisible, false);
  }
  function wrapApi() {
    var u = window.sg5Unified;
    if (!u || apiWrapped) return;
    apiWrapped = true;
    ['setMode', 'goMine', 'showZone', 'setFilters'].forEach(function (k) {
      if (typeof u[k] !== 'function' || u[k].__amWrap) return;
      var orig = u[k];
      var wrapped = function () {
        var r = orig.apply(this, arguments);
        setTimeout(liftCallout, 750);
        setTimeout(liftCallout, 1500);
        return r;
      };
      wrapped.__amWrap = 1;
      u[k] = wrapped;
    });
  }

  /* ── 핀 겹침 정리 — Apple Maps처럼 한 번에 읽히게 ──────────────────────
     우선순위: 우리 구역 콜아웃 > 역 > 학원가 > 실거래가 > 학교 > 돌·유·책.
     가격 핀은 rgDeclutter 가 위로 살짝 밀어 주므로 그 결과(화면 좌표)를 그대로 씁니다. */
  var dcT = 0;
  function pinPri(el) {
    if (el.classList.contains('rg-pin-site')) return 0;
    /* v480 — 부산 전역 아파트 시세 핀(rg-pin-bus)은 역·학원 배지보다 먼저 자리를 잡는다 */
    if (el.classList.contains('rg-pin-bus')) return 0.5;
    if (el.classList.contains('rg-pin-st')) return 1;
    if (el.classList.contains('rg-pin-clu')) return 2;
    if (el.classList.contains('rg-pin-apt')) return 3;
    if (el.classList.contains('rg-pin-sch')) {
      return (el.classList.contains('lv-elem') || el.classList.contains('lv-mid') || el.classList.contains('lv-high')) ? 4 : 6;
    }
    return 6;
  }
  function declutter() {
    if (mapPaused(declutter)) return;
    if (mapOffscreen()) return;
    var m = mapObj();
    if (!m) return;
    var base = m.getContainer().getBoundingClientRect();
    var bar = document.querySelector('.um-bar');
    var barBottom = bar ? (bar.getBoundingClientRect().bottom - base.top + 2) : 0;
    var list = [];
    Array.prototype.forEach.call(document.querySelectorAll('#rgMap .rg-pin'), function (el) {
      var holder = el.closest('.rg-holder') || el;
      var r = holder.getBoundingClientRect();
      if (!r.width || !r.height) return;
      list.push({ el: el, holder: holder, pri: pinPri(el), x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height });
    });
    list.sort(function (a, b) { return a.pri - b.pri || a.y - b.y || a.x - b.x; });
    var kept = [];
    list.forEach(function (o) {
      var hide = false;
      if (o.x + o.w < 2 || o.y + o.h < 2 || o.x > base.width - 2 || o.y > base.height - 2) hide = true;
      if (!hide && o.pri > 0 && (o.y + o.h / 2) < barBottom) hide = true;   /* 상단 유리 컨트롤에 가리는 핀 */
      if (!hide) {
        for (var i = 0; i < kept.length; i++) {
          var k = kept[i];
          if (o.x < k.x + k.w + 2 && o.x + o.w + 2 > k.x && o.y < k.y + k.h + 2 && o.y + o.h + 2 > k.y) { hide = true; break; }
        }
      }
      o.holder.style.visibility = hide ? 'hidden' : '';
      if (!hide) kept.push(o);
    });
  }
  function scheduleDeclutter() {
    clearTimeout(dcT);
    dcT = setTimeout(declutter, 90);
  }
  function bindDeclutter() {
    var m = mapObj();
    if (!m || m.__amDc) return;
    m.__amDc = 1;
    m.on('moveend zoomend', scheduleDeclutter);
    /* 사용자가 직접 끈 뒤에는 지도를 되돌리지 않는다 (확대·탭 전환만 맞춘다) */
    var dragging = false, lastDrag = 0;
    m.on('dragstart', function () { dragging = true; });
    m.on('dragend', function () { dragging = false; lastDrag = Date.now(); });
    m.on('zoomend', function () {
      if (dragging) return;
      setTimeout(function () { if (!dragging) fitCallout(); }, 180);
    });
    m.on('moveend', function () {
      if (dragging || Date.now() - lastDrag < 500) return;
      setTimeout(function () { if (!dragging) fitCallout(); }, 180);
    });
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('#umLayerSheet, .um-layer-sheet, #umTabSite, #umTabBusan')) {
        setTimeout(declutter, 320);
        setTimeout(declutter, 900);
      }
    }, true);
  }

  /* 전체화면 글리프(⛶) 대신 같은 선 굵기의 SVG 아이콘으로 */
  var FS_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3H4.6A1.6 1.6 0 0 0 3 4.6V9"/><path d="M15 3h4.4A1.6 1.6 0 0 1 21 4.6V9"/><path d="M21 15v4.4a1.6 1.6 0 0 1-1.6 1.6H15"/><path d="M3 15v4.4A1.6 1.6 0 0 0 4.6 21H9"/></svg>';
  function svgFs() {
    var b = document.getElementById('jbFs');
    if (!b || b.__amSvg) return;
    var i = b.querySelector('i');
    if (!i) return;
    b.__amSvg = 1;
    i.innerHTML = FS_SVG;
  }

  function bindTabs() {
    ['umTabSite', 'umMine', 'umAll'].forEach(function (id) {
      var b = $(id);
      if (!b || b.__amLift) return;
      b.__amLift = 1;
      b.addEventListener('click', function () {
        setTimeout(liftCallout, 800);
        setTimeout(liftCallout, 1700);
      });
    });
  }

  function patchAll() {
    if (mapPaused(patchAll)) return;
    if (mapOffscreen() && patchAll.__done) return;   /* v276 — 지도가 화면 밖이면 맞출 것도 없다 */
    var m = mapObj();
    if (m) {
      moveAttribution(); patchZone(); liftCallout();
      bindDeclutter(); scheduleDeclutter();
    }
    wrapApi();
    bindTabs();
    bindThumb();
    svgFs();
  }

  /* v273 — 다른 화면이 덮고 있거나 전환 모션 중이면 지도 콜아웃·핀 배치는 쉰다.
     (지도는 보이지 않는데 250ms 마다 핀 전부의 rect 를 재고 있었다) */
  function mapPaused(fn) {
    if (!window.SG5Smooth) return false;
    if (!SG5Smooth.hold() && !SG5Smooth.overlayOpen()) return false;
    SG5Smooth.later(fn);
    return true;
  }

  /* v276 — 지도 섹션이 화면에 없으면 핀 rect·콜아웃을 재지 않는다.
     (idle 3초에 핀 정리만 460번 getBoundingClientRect → 문서 전체 재배치)
     지도가 다시 보이면 sg5:visible 로 한 번씩 돌린다. */
  function mapOffscreen() {
    var el = document.getElementById('rgMap') || document.querySelector('.um-stage');
    if (!el) return false;
    if (el.__sg5OnScreen === false) return true;
    return false;
  }
  function onMapVisible() {
    patchAll.__done = 0;
    setTimeout(function () { try { patchAll(); } catch (e) {} }, 40);
    setTimeout(function () { try { declutter(); } catch (e) {} }, 60);
    setTimeout(function () { try { fitCallout(); } catch (e) {} }, 220);
  }

  /* v494 — 전체화면(지도 탭)에 들어가고 나올 때마다 콜아웃 자리를 다시 잡는다.
     부팅 뒤 늦게 지도 탭을 누르면 patchAll 루프(10초)가 이미 끝나 있어 카드가 레일 위에 그대로 남던 것. */
  var fsWatchOn = 0;
  function bindFsWatch() {
    if (fsWatchOn) return;
    var card = document.querySelector('.um-card');
    if (!card || !window.MutationObserver) return;
    fsWatchOn = 1;
    var lastFs = card.classList.contains('is-fs');
    try {
      new MutationObserver(function () {
        var on = card.classList.contains('is-fs');
        if (on === lastFs) return;
        lastFs = on;
        [60, 300, 800].forEach(function (ms) {
          setTimeout(function () { try { fitCallout(); } catch (e) {} }, ms);
        });
      }).observe(card, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
  }

  /* 지도·시트·세그먼트는 늦게 만들어지므로 몇 번 더 맞춘다 */
  var tries = 0;
  function boot() {
    /* v276 — 지도 표시/복귀에 맞춰 한 번씩만 다시 맞춘다 */
    try { bindMapVisible(); } catch (e) {}
    try { bindFsWatch(); } catch (e) {}
    patchAll();
    if (!patchAll.__done) patchAll.__done = 1;
    if (tries++ < 40) setTimeout(boot, 250);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 60); });
  else setTimeout(boot, 60);
  document.addEventListener('sg5:rg-ready', function () { setTimeout(patchAll, 120); });
  window.addEventListener('load', function () {
    setTimeout(patchAll, 400);
    setTimeout(patchAll, 1200);
    setTimeout(patchAll, 2600);
  });
  window.addEventListener('resize', scheduleThumb);
  window.addEventListener('orientationchange', scheduleThumb);
  window.SG5_APPLE_MAPS = { sync: patchAll, thumb: syncThumb, version: 'v231' };
})();
