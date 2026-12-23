/* ============================================================================
   v420 · 통합 지도(전체화면) 상단 구역 검색 + 왼쪽 세로 도구 레일
   ─ 사용자 요청(2026-12-16, 캡처 2장)
     ① 상단의 `통합 지도`·`서금사5구역`·`주변 정비구역`·`우리 구역` 알약/배지 4개를
        모두 없애고, 그 자리에 **구역 검색창**(높이 44px)을 넣는다.
        · 부산 정비구역 385곳(SG5_BUSAN_ZONES)을 초성·부분 문자열로 찾고,
          고르거나 Enter 를 치면 그 구역으로 지도가 부드럽게 이동하며 선택·강조한다.
        · 2D(Leaflet)와 3D(브이월드 iframe) 모두에서 같은 검색이 동작한다.
     ② 왼쪽에 세로 도구 5종(iOS 유리 질감 · 라이트/다크) —
        나침반(정북 맞추기) · 현재 위치 · `+`/`-` 줌 · 홈(서금사5 복귀) · 더보기(⋮).
        · 더보기 안에 기존 `범례`, `3D 기울기 초기화` 를 둔다.
          (v492 — 전용 `필터` 버튼이 레일 위에 이미 있어 더보기의 중복 `필터` 행은 걷었다.)
   ─ 지우는 것은 알약 4개뿐이고, 필터·레이어·학군·거리재기·요약 카드 등 기존 기능은
     그대로 살린다. 오른쪽 `+`/`-`(v409 44px)는 왼쪽 레일과 겹쳐 보이지 않게 전체화면에서만
     감춘다(같은 기능이 레일에 있다).
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v420) return;
  window.__sg5v420 = 1;

  var D = document, W = window;
  var SITE_FALLBACK = { lat: 35.216347, lon: 129.097048 };

  /* ── 0) 스타일 ───────────────────────────────────────────────────────── */
  var CSS = `
/* ══ 상단 알약 4개 제거 — 통합 지도 제목 · 3D 범례 · 우리 구역 칩 ═════════ */
.um-card.is-fs .um-bar .um-bar-t { display: none !important; }
.um-card.is-fs .um3d-hud { display: none !important; }
/* 오른쪽 +/− (레일로 옮김) */
.um-card.is-fs #umFsZoom { display: none !important; }
/* 필터 알약은 검색창(46px, 입력 44px) 아래 8px 로 내린다 */
.um-card.is-fs .um-fsf-btn { top: calc(64px + env(safe-area-inset-top, 0px)); }

/* ══ 1. 구역 검색창 ═════════════════════════════════════════════════════ */
.v420-search {
  position: absolute; left: 12px; right: 128px;
  top: calc(10px + env(safe-area-inset-top, 0px));
  /* v529 — 1px 테두리 안쪽 입력까지 44px 이상이 되도록 컨테이너 46px */
  height: 46px; z-index: 940; display: none; align-items: center; gap: 7px;
  padding: 0 10px 0 12px; box-sizing: border-box; border-radius: 16px;
  background: rgba(255, 255, 255, .88); border: 1px solid rgba(255, 255, 255, .66);
  -webkit-backdrop-filter: blur(24px) saturate(1.9); backdrop-filter: blur(24px) saturate(1.9);
  box-shadow: 0 8px 24px -6px rgba(15, 23, 42, .20), inset 0 1px 0 rgba(255, 255, 255, .72);
  pointer-events: auto;
}
html:root[data-theme="dark"] .v420-search {
  background: rgba(24, 33, 48, .88); border-color: rgba(255, 255, 255, .16);
  box-shadow: 0 8px 24px -6px rgba(0, 0, 0, .5), inset 0 1px 0 rgba(255, 255, 255, .12);
}
.um-card.is-fs .v420-search { display: flex; }
.v420-search > svg { flex: 0 0 auto; width: 17px; height: 17px; color: #64748B; }
html:root[data-theme="dark"] .v420-search > svg { color: #9DB0C7; }
.v420-search input {
  flex: 1 1 auto; min-width: 0; width: 100%; height: 100%;
  border: 0; outline: 0; background: none; padding: 0;
  font-family: inherit; font-size: 16px; font-weight: 700; letter-spacing: -.03em;
  color: #0F295C; -webkit-appearance: none; appearance: none;
}
html:root[data-theme="dark"] .v420-search input { color: #EAF1FB; }
.v420-search input:focus, .v420-search input:focus-visible {
  outline: 0 !important; outline-offset: 0 !important; box-shadow: none !important;
  border: 0 !important; background: none !important;
}
.v420-search:focus-within {
  border-color: rgba(47, 123, 240, .52);
  box-shadow: 0 0 0 3px rgba(47, 123, 240, .16), 0 8px 24px -6px rgba(15, 23, 42, .22), inset 0 1px 0 rgba(255, 255, 255, .68);
}
html:root[data-theme="dark"] .v420-search:focus-within {
  border-color: rgba(96, 165, 250, .55);
  box-shadow: 0 0 0 3px rgba(96, 165, 250, .18), 0 8px 24px -6px rgba(0, 0, 0, .5), inset 0 1px 0 rgba(255, 255, 255, .12);
}
.v420-search input::placeholder { color: #8A97A8; font-weight: 600; letter-spacing: -.02em; }
html:root[data-theme="dark"] .v420-search input::placeholder { color: #7E8DA1; }
.v420-clr {
  flex: 0 0 auto; width: 28px; height: 28px; display: none; place-items: center;
  border: 0; border-radius: 999px; padding: 0; cursor: pointer;
  background: rgba(120, 120, 128, .18); color: #334155;
  font-family: inherit; font-size: 13px; font-weight: 900; line-height: 1;
}
html:root[data-theme="dark"] .v420-clr { background: rgba(255, 255, 255, .14); color: #DCE7F6; }
.v420-search.has-text .v420-clr { display: grid; }
.v420-clr:active { transform: scale(.92); }

/* ══ 1-2. 자동완성 목록 ═════════════════════════════════════════════════ */
.v420-sug {
  position: absolute; left: 12px; right: 128px;
  top: calc(62px + env(safe-area-inset-top, 0px));
  z-index: 941; display: none; box-sizing: border-box;
  max-height: min(46vh, 372px); overflow-y: auto; -webkit-overflow-scrolling: touch;
  padding: 6px; border-radius: 18px;
  background: rgba(255, 255, 255, .94); border: 1px solid rgba(255, 255, 255, .66);
  -webkit-backdrop-filter: blur(26px) saturate(1.9); backdrop-filter: blur(26px) saturate(1.9);
  box-shadow: 0 18px 44px -18px rgba(15, 23, 42, .45), inset 0 1px 0 rgba(255, 255, 255, .7);
}
html:root[data-theme="dark"] .v420-sug {
  background: rgba(22, 29, 41, .95); border-color: rgba(255, 255, 255, .14);
  box-shadow: 0 18px 44px -18px rgba(0, 0, 0, .7), inset 0 1px 0 rgba(255, 255, 255, .10);
}
.v420-sug.is-open { display: block; }
.v420-sg-it {
  display: flex; align-items: center; gap: 9px; width: 100%; box-sizing: border-box;
  min-height: 52px; padding: 8px 10px; border: 0; border-radius: 13px;
  background: none; font-family: inherit; text-align: left; cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.v420-sg-it + .v420-sg-it { margin-top: 1px; }
.v420-sg-it.is-on, .v420-sg-it:active { background: rgba(47, 123, 240, .12); }
html:root[data-theme="dark"] .v420-sg-it.is-on,
html:root[data-theme="dark"] .v420-sg-it:active { background: rgba(96, 165, 250, .18); }
.v420-sg-dot {
  flex: 0 0 auto; width: 9px; height: 9px; border-radius: 999px;
  background: var(--c, #3B82F6); box-shadow: 0 0 0 3px rgba(59, 130, 246, .14);
}
.v420-sg-tx { flex: 1 1 auto; min-width: 0; }
.v420-sg-tx b {
  display: block; font-size: 14px; font-weight: 800; letter-spacing: -.035em;
  color: #0F295C; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
html:root[data-theme="dark"] .v420-sg-tx b { color: #EAF1FB; }
.v420-sg-tx b mark { background: rgba(255, 196, 0, .34); color: inherit; border-radius: 3px; padding: 0 1px; }
.v420-sg-tx em {
  display: block; margin-top: 2px; font-style: normal; font-size: 11px; font-weight: 700;
  letter-spacing: -.02em; color: #64748B; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
html:root[data-theme="dark"] .v420-sg-tx em { color: #94A6BC; }
.v420-sg-go {
  flex: 0 0 auto; font-size: 11px; font-weight: 900; letter-spacing: -.02em; color: #1A5FC2;
}
html:root[data-theme="dark"] .v420-sg-go { color: #7FB4FF; }
.v420-sg-none, .v420-sg-hint {
  padding: 12px 12px 13px; font-size: 12px; font-weight: 700; letter-spacing: -.02em;
  color: #6B7789; line-height: 1.5; word-break: keep-all;
}
html:root[data-theme="dark"] .v420-sg-none,
html:root[data-theme="dark"] .v420-sg-hint { color: #93A6BC; }
.v420-sg-none b { color: #0F295C; }
html:root[data-theme="dark"] .v420-sg-none b { color: #EAF1FB; }

/* ══ 2. 왼쪽 세로 도구 레일 ═════════════════════════════════════════════ */
.v420-rail {
  position: absolute; left: 12px; top: calc(114px + env(safe-area-inset-top, 0px));
  z-index: 930; display: none; flex-direction: column; gap: 8px;
}
.um-card.is-fs .v420-rail { display: flex; }
.v420-rail button {
  width: 44px; height: 44px; box-sizing: border-box; padding: 0;
  display: grid; place-items: center; border-radius: 15px; cursor: pointer;
  border: 1px solid rgba(255, 255, 255, .66);
  background: rgba(255, 255, 255, .88); color: #1E293B;
  -webkit-backdrop-filter: blur(24px) saturate(1.9); backdrop-filter: blur(24px) saturate(1.9);
  box-shadow: 0 8px 22px -8px rgba(15, 23, 42, .30), inset 0 1px 0 rgba(255, 255, 255, .72);
  font-family: inherit; -webkit-tap-highlight-color: transparent;
}
html:root[data-theme="dark"] .v420-rail button {
  background: rgba(24, 33, 48, .88); border-color: rgba(255, 255, 255, .16); color: #DCE7F6;
  box-shadow: 0 8px 22px -8px rgba(0, 0, 0, .6), inset 0 1px 0 rgba(255, 255, 255, .12);
}
.v420-rail button:active { transform: scale(.94); }
.v420-rail button.is-on { background: rgba(47, 123, 240, .92); border-color: rgba(47, 123, 240, .92); color: #fff; }
.v420-rail svg { width: 22px; height: 22px; display: block; }
.v420-rail .v420-big { font-size: 22px; font-weight: 600; line-height: 1; }
/* +/− 는 한 덩어리로 붙인다 */
.v420-zoom {
  display: flex; flex-direction: column; border-radius: 15px; overflow: hidden;
  border: 1px solid rgba(255, 255, 255, .66); background: rgba(255, 255, 255, .88);
  -webkit-backdrop-filter: blur(24px) saturate(1.9); backdrop-filter: blur(24px) saturate(1.9);
  box-shadow: 0 8px 22px -8px rgba(15, 23, 42, .30), inset 0 1px 0 rgba(255, 255, 255, .72);
}
html:root[data-theme="dark"] .v420-zoom {
  background: rgba(24, 33, 48, .88); border-color: rgba(255, 255, 255, .16);
  box-shadow: 0 8px 22px -8px rgba(0, 0, 0, .6), inset 0 1px 0 rgba(255, 255, 255, .12);
}
.v420-zoom button {
  border: 0 !important; border-radius: 0 !important; background: none !important;
  box-shadow: none !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important;
  color: #007AFF; font-size: 21px; font-weight: 500;
}
html:root[data-theme="dark"] .v420-zoom button { color: #8FC0FF; }
.v420-zoom button + button { border-top: 1px solid rgba(17, 24, 39, .08) !important; }
html:root[data-theme="dark"] .v420-zoom button + button { border-top-color: rgba(255, 255, 255, .12) !important; }
.v420-zoom button:active { background: rgba(120, 120, 128, .14) !important; }

/* 나침반 바늘 */
.v420-cmp { width: 26px; height: 26px; }
.v420-needle { transform-box: view-box; transform-origin: 12px 12px; transition: transform .22s cubic-bezier(.32, .72, 0, 1); }

/* ══ 3. 더보기 · 범례 패널 ══════════════════════════════════════════════ */
.v420-more, .v420-legend {
  position: fixed; z-index: 950; display: none; box-sizing: border-box;
  min-width: 208px; max-width: calc(100vw - 84px); padding: 6px; border-radius: 18px;
  background: rgba(255, 255, 255, .95); border: 1px solid rgba(255, 255, 255, .68);
  -webkit-backdrop-filter: blur(26px) saturate(1.9); backdrop-filter: blur(26px) saturate(1.9);
  box-shadow: 0 18px 44px -18px rgba(15, 23, 42, .45), inset 0 1px 0 rgba(255, 255, 255, .7);
}
html:root[data-theme="dark"] .v420-more, html:root[data-theme="dark"] .v420-legend {
  background: rgba(22, 29, 41, .96); border-color: rgba(255, 255, 255, .14);
  box-shadow: 0 18px 44px -18px rgba(0, 0, 0, .72), inset 0 1px 0 rgba(255, 255, 255, .10);
}
.v420-more.is-open, .v420-legend.is-open { display: block; }
.v420-more-h {
  padding: 7px 10px 6px; font-size: 11px; font-weight: 900; letter-spacing: -.02em;
  color: #64748B;
}
html:root[data-theme="dark"] .v420-more-h { color: #93A6BC; }
.v420-more-row {
  display: flex; align-items: center; gap: 9px; width: 100%; box-sizing: border-box;
  min-height: 48px; padding: 7px 10px; border: 0; border-radius: 13px; background: none;
  font-family: inherit; text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent;
}
.v420-more-row:active { background: rgba(47, 123, 240, .12); }
.v420-more-row[data-need3d] { display: none; }
html.sg5-um3d .v420-more-row[data-need3d] { display: flex; }
/* v494 — 2D 에서는 ⋮ 를 숨긴다(범례는 레일 아이콘으로 바로). 3D 에서만 기울기 초기화를 위해 ⋮ 노출 */
html:root:not(.sg5-um3d) .v420-rail [data-act="more"] { display: none !important; }
.v420-more-row i {
  flex: 0 0 auto; width: 26px; height: 26px; border-radius: 9px; display: grid; place-items: center;
  background: rgba(47, 123, 240, .12); color: #2F7BF0; font-style: normal; font-size: 13px;
}
html:root[data-theme="dark"] .v420-more-row i { background: rgba(96, 165, 250, .18); color: #8FC0FF; }
.v420-more-row span { flex: 1 1 auto; min-width: 0; }
.v420-more-row b {
  display: block; font-size: 13.5px; font-weight: 800; letter-spacing: -.03em; color: #0F295C;
}
html:root[data-theme="dark"] .v420-more-row b { color: #EAF1FB; }
.v420-more-row em {
  display: block; margin-top: 1px; font-style: normal; font-size: 10.5px; font-weight: 700;
  letter-spacing: -.02em; color: #6B7789; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
html:root[data-theme="dark"] .v420-more-row em { color: #93A6BC; }
/* 범례 */
.v420-legend-h {
  display: flex; align-items: center; gap: 8px; padding: 8px 8px 6px 10px;
}
.v420-legend-h b { flex: 1 1 auto; font-size: 12.5px; font-weight: 900; letter-spacing: -.03em; color: #0F295C; }
html:root[data-theme="dark"] .v420-legend-h b { color: #EAF1FB; }
.v420-legend-x {
  flex: 0 0 auto; width: 30px; height: 30px; display: grid; place-items: center;
  border: 0; border-radius: 999px; background: rgba(120, 120, 128, .16); color: #334155;
  font-family: inherit; font-size: 12px; font-weight: 900; cursor: pointer;
}
html:root[data-theme="dark"] .v420-legend-x { background: rgba(255, 255, 255, .12); color: #DCE7F6; }
.v420-legend-row {
  display: flex; align-items: center; gap: 8px; padding: 6px 10px 7px;
  font-size: 11.5px; font-weight: 700; letter-spacing: -.02em; color: #334155;
}
html:root[data-theme="dark"] .v420-legend-row { color: #C7D5E6; }
.v420-legend-row i {
  flex: 0 0 auto; width: 14px; height: 9px; border-radius: 3px;
  background: var(--c, #3B82F6); opacity: .85;
}
.v420-legend-s {
  padding: 7px 10px 4px; font-size: 10.5px; font-weight: 800; letter-spacing: -.01em; color: #8A97A8;
}
html:root[data-theme="dark"] .v420-legend-s { color: #7E8DA1; }

/* ══ 4. 토스트 ═══════════════════════════════════════════════════════════ */
.v420-toast {
  position: absolute; left: 50%; bottom: calc(96px + env(safe-area-inset-bottom, 0px));
  transform: translate(-50%, 12px); z-index: 960; display: none;
  max-width: min(320px, calc(100vw - 96px)); box-sizing: border-box;
  padding: 11px 15px; border-radius: 14px;
  font-size: 12.5px; font-weight: 800; letter-spacing: -.025em; line-height: 1.45;
  text-align: center; color: #fff; background: rgba(15, 23, 42, .90);
  box-shadow: 0 14px 34px -14px rgba(0, 0, 0, .6); word-break: keep-all;
  opacity: 0; transition: opacity .22s ease, transform .22s cubic-bezier(.32, .72, 0, 1);
  pointer-events: none;
}
.v420-toast.is-on { display: block; opacity: 1; transform: translate(-50%, 0); }
html:root[data-theme="dark"] .v420-toast { background: rgba(236, 244, 255, .94); color: #0F172A; }

/* ══ 5. 선택한 구역 강조 ═════════════════════════════════════════════════ */
.v420-hl { animation: v420pulse 1.7s ease-in-out infinite; }
@keyframes v420pulse {
  0%, 100% { stroke-opacity: .95; fill-opacity: .20; }
  50% { stroke-opacity: .38; fill-opacity: .07; }
}
/* 내 위치 점 */
.v420-me { background: none !important; border: 0 !important; }
.v420-me i {
  display: block; width: 16px; height: 16px; margin: 4px; border-radius: 50%;
  background: #2F7BF0; border: 3px solid #fff;
  box-shadow: 0 0 0 1px rgba(15, 23, 42, .18), 0 2px 8px rgba(15, 23, 42, .35);
  position: relative;
}
.v420-me i::after {
  content: ""; position: absolute; left: 50%; top: 50%; width: 44px; height: 44px;
  margin: -22px 0 0 -22px; border-radius: 50%;
  background: rgba(47, 123, 240, .22); animation: v420me 2s ease-out infinite;
}
@keyframes v420me {
  0% { transform: scale(.35); opacity: .85; }
  70% { transform: scale(1); opacity: 0; }
  100% { transform: scale(1); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .v420-hl, .v420-me i::after { animation: none; }
  .v420-needle { transition: none; }
}

/* ══ 6. 위치 권한 안내 시트 (v426) ══════════════════════════════════════
   현재 위치(◎)를 눌렀는데 권한이 거부돼 있을 때 — 어디를 눌러야 켜지는지
   한 줄 경로로 알려 주고, 앱에서는 설정 화면으로 바로 보낸다. */
.v426-perm { position: fixed; inset: 0; z-index: 9300; display: none; }
.v426-perm.is-open { display: block; }
.v426-perm-bd {
  position: absolute; inset: 0; background: rgba(8, 14, 26, .40);
  -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px);
  animation: v426fade .2s ease both;
}
.v426-perm-sheet {
  position: absolute; left: 50%; bottom: 0; width: min(520px, 100%); box-sizing: border-box;
  padding: 8px 16px calc(18px + env(safe-area-inset-bottom, 0px));
  border-radius: 26px 26px 0 0; color: #0F295C; text-align: left;
  background: rgba(252, 253, 255, .99);
  border-top: 1px solid rgba(255, 255, 255, .9);
  -webkit-backdrop-filter: blur(30px) saturate(1.9); backdrop-filter: blur(30px) saturate(1.9);
  box-shadow: 0 -18px 44px -18px rgba(15, 23, 42, .45), inset 0 1px 0 rgba(255, 255, 255, .9);
  max-height: 86vh; overflow-y: auto; -webkit-overflow-scrolling: touch;
  transform: translateX(-50%); animation: v426up .3s cubic-bezier(.32, .72, 0, 1) both;
}
html:root[data-theme="dark"] .v426-perm-sheet {
  background: rgba(20, 26, 36, .99); border-top-color: rgba(255, 255, 255, .14); color: #EAF1FB;
  box-shadow: 0 -18px 44px -18px rgba(0, 0, 0, .72), inset 0 1px 0 rgba(255, 255, 255, .12);
}
.v426-perm-grab {
  display: block; width: 38px; height: 5px; margin: 2px auto 11px; border-radius: 999px;
  background: rgba(120, 120, 128, .32);
}
html:root[data-theme="dark"] .v426-perm-grab { background: rgba(255, 255, 255, .30); }
.v426-perm-h { display: flex; align-items: flex-start; gap: 10px; }
.v426-perm-ic {
  flex: 0 0 auto; width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center;
  background: rgba(47, 123, 240, .13); color: #2F7BF0;
}
html:root[data-theme="dark"] .v426-perm-ic { background: rgba(96, 165, 250, .18); color: #8FC0FF; }
.v426-perm-ic svg { width: 21px; height: 21px; display: block; }
.v426-perm-h b { display: block; font-size: 16.5px; font-weight: 900; letter-spacing: -.035em; line-height: 1.3; }
.v426-perm-h em {
  display: block; margin-top: 3px; font-size: 12.5px; font-style: normal; font-weight: 600;
  line-height: 1.5; letter-spacing: -.02em; color: #5B6B80; word-break: keep-all;
}
html:root[data-theme="dark"] .v426-perm-h em { color: #9DB0C7; }
.v426-perm-x {
  flex: 0 0 auto; margin-left: auto; width: 34px; height: 34px; border: 0; border-radius: 999px;
  background: rgba(120, 120, 128, .16); color: #3A4759;
  font-family: inherit; font-size: 14px; font-weight: 900; line-height: 1; cursor: pointer;
}
html:root[data-theme="dark"] .v426-perm-x { background: rgba(255, 255, 255, .14); color: #DCE7F6; }
.v426-perm-path {
  margin: 14px 0 0; padding: 12px 13px; border-radius: 14px;
  background: rgba(255, 255, 255, .72); border: 1px solid rgba(15, 23, 42, .07);
}
html:root[data-theme="dark"] .v426-perm-path {
  background: rgba(255, 255, 255, .07); border-color: rgba(255, 255, 255, .11);
}
.v426-perm-tag {
  display: inline-block; margin-bottom: 6px; padding: 3px 8px; border-radius: 999px;
  background: rgba(15, 41, 92, .08); color: #23406F;
  font-size: 10.5px; font-weight: 800; letter-spacing: .01em;
}
html:root[data-theme="dark"] .v426-perm-tag { background: rgba(96, 165, 250, .20); color: #BFD8FF; }
.v426-perm-path b {
  display: block; font-size: 14.5px; font-weight: 800; letter-spacing: -.03em;
  line-height: 1.5; word-break: keep-all;
}
.v426-perm-note {
  margin: 10px 2px 0; font-size: 11.5px; font-weight: 600; line-height: 1.55;
  letter-spacing: -.02em; color: #6B7A8F; word-break: keep-all;
}
html:root[data-theme="dark"] .v426-perm-note { color: #93A6BC; }
.v426-perm-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 14px; }
.v426-perm-btns.is-one { grid-template-columns: 1fr; }
.v426-perm-btn {
  min-height: 48px; padding: 0 12px; border: 0; border-radius: 14px; cursor: pointer;
  font-family: inherit; font-size: 14px; font-weight: 900; letter-spacing: -.03em;
  -webkit-tap-highlight-color: transparent;
}
.v426-perm-btn.primary { background: #2F7BF0; color: #fff; box-shadow: 0 8px 18px -8px rgba(47, 123, 240, .7); }
.v426-perm-btn.ghost { background: rgba(120, 120, 128, .15); color: #22334A; }
html:root[data-theme="dark"] .v426-perm-btn.ghost { background: rgba(255, 255, 255, .13); color: #DCE7F6; }
.v426-perm-btn:active { transform: scale(.975); }
@keyframes v426up {
  from { transform: translate(-50%, 26px); opacity: .55; }
  to { transform: translate(-50%, 0); opacity: 1; }
}
@keyframes v426fade { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  .v426-perm-sheet, .v426-perm-bd { animation: none; }
}
`;
  var styleEl = D.getElementById('sg5V420Css');
  if (!styleEl) {
    styleEl = D.createElement('style');
    styleEl.id = 'sg5V420Css';
    (D.head || D.documentElement).appendChild(styleEl);
  }
  styleEl.textContent = CSS;

  /* ── 1) 작은 도구 ────────────────────────────────────────────────────── */
  function $(id) { return D.getElementById(id); }
  function cardEl() { return D.querySelector('.um-card'); }
  function stageEl() { return D.querySelector('.um-card .um-stage'); }
  function isFs() { var c = cardEl(); return !!c && c.classList.contains('is-fs'); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function map2d() {
    var m = (W.SG5_RG && W.SG5_RG.map) || (W.sg5Unified && W.sg5Unified.map) || null;
    return (m && typeof m.flyTo === 'function') ? m : null;
  }
  function zones() { return W.SG5_BUSAN_ZONES || []; }
  function siteZone() {
    var zs = zones();
    for (var i = 0; i < zs.length; i++) if (zs[i] && zs[i].me) return zs[i];
    return null;
  }
  function siteLL() {
    var z = siteZone();
    if (z) {
      if (z.lab && z.lab[0] != null) return [z.lab[0], z.lab[1]];
      if (z.la != null) return [z.la, z.ln];
    }
    return [SITE_FALLBACK.lat, SITE_FALLBACK.lon];
  }
  function is3d() {
    return !!(W.SG5_VWORLD3D && W.SG5_VWORLD3D.isOn && W.SG5_VWORLD3D.isOn());
  }
  function ready3d() {
    return !!(W.SG5_VWORLD3D && W.SG5_VWORLD3D.isReady && W.SG5_VWORLD3D.isReady());
  }
  /* 3D 는 켜졌지만 아직 안 그려졌을 때 — 되는 척하지 않고 준비 중이라고 알린다 */
  function wait3d() {
    toast('3D 지도가 아직 준비되지 않았어요. 잠시 뒤 다시 눌러 주세요.', 2800);
  }
  function post3d(msg) {
    try {
      var api = W.SG5_VWORLD3D;
      var f = api && api.frame && api.frame();
      if (!f || !f.contentWindow) return false;
      var origin = (W.location.origin && W.location.origin !== 'null') ? W.location.origin : '*';
      f.contentWindow.postMessage(msg, origin);
      return true;
    } catch (e) { return false; }
  }
  /* 받침 유무에 맞춰 '으로 / 로' — '6구역으로', '명장2로' */
  function withRo(str) {
    var t = String(str || '');
    var c = t ? t.charCodeAt(t.length - 1) : 0;
    var jong = (c >= 0xAC00 && c <= 0xD7A3) ? (c - 0xAC00) % 28 !== 0
      : (c >= 0x3131 && c <= 0x314E ? 'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'.indexOf(String.fromCharCode(c)) >= 0 : false);
    return t + (jong ? '으로' : '로');
  }
  function haptic(ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 6); } catch (e) {} }

  var TYPE_COLOR = {
    '재개발': '#3B82F6', '재건축': '#3B82F6', '재정비촉진': '#3B82F6',
    '가로주택': '#0EA5E9', '소규모정비': '#10B981', '지역주택조합': '#8B5CF6', '관리지역': '#EC4899'
  };
  function colorOf(z) { return z && z.me ? '#0F295C' : (TYPE_COLOR[z && z.tg] || '#3B82F6'); }
  function stageOf(z) { return (z && (z.stl || z.st)) || ''; }
  function metaOf(z) {
    var bits = [];
    if (z.g) bits.push(z.g);
    if (stageOf(z)) bits.push(stageOf(z));
    if (z.hh) bits.push(String(z.hh) + '세대');
    return bits.join(' · ');
  }

  /* ── 2) 초성·부분 문자열 검색 ────────────────────────────────────────── */
  var CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  var SEP_RE = /[\s·,.\-_/()\[\]{}'"“”‘’~!?…:;+*=<>|@#$%^&\\]/;

  function isSyll(c) { var n = c.charCodeAt(0); return n >= 0xAC00 && n <= 0xD7A3; }
  function choOf(c) {
    if (!c) return '';
    return isSyll(c) ? CHO.charAt(Math.floor((c.charCodeAt(0) - 0xAC00) / 588)) : c.toLowerCase();
  }
  /* 검색어 → 단위 목록. 자음 하나는 초성과, 글자는 그 글자와 맞춘다. */
  function queryUnits(q) {
    var s = String(q || '').toLowerCase(), out = [];
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      if (SEP_RE.test(c)) continue;
      if (CHO.indexOf(c) >= 0) out.push({ c: true, v: c });
      else out.push({ c: false, v: c });
    }
    return out;
  }
  function charsOf(str) {
    var out = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charAt(i);
      if (SEP_RE.test(c)) continue;
      out.push({ c: c.toLowerCase(), cho: choOf(c), i: i });
    }
    return out;
  }
  /* 앞에서부터 순서대로 나오는 글자를 찾는다.
     `서금사6` → 서금사재정비촉진6구역 처럼 띄엄띄엄 있어도 찾고,
     붙어 있을수록(간격이 좁을수록) 점수를 높인다. */
  function unitHit(ch, u) { return u.c ? (ch.cho === u.v) : (ch.c === u.v); }
  function hitIn(title, units) {
    if (!units.length || !title) return null;
    var chars = charsOf(title), best = null;
    for (var p = 0; p < chars.length; p++) {
      if (!unitHit(chars[p], units[0])) continue;
      var j = 1, k = p + 1, last = p;
      while (j < units.length && k < chars.length) {
        if (unitHit(chars[k], units[j])) { j++; last = k; }
        k++;
      }
      if (j < units.length) continue;
      var from = chars[p].i, to = chars[last].i + 1;
      var prev = from > 0 ? title.charAt(from - 1) : '';
      var wordStart = (from === 0) || SEP_RE.test(prev);
      var span = last - p + 1;                    /* 차지한 글자 수 (작을수록 붙어 있음) */
      var gaps = span - units.length;
      var score = (from === 0 ? 620 : 0) + (wordStart ? 250 : 0) - Math.min(140, from * 2) - gaps * 26;
      if (!best || score > best.score) best = { from: from, to: to, score: score };
      if (from === 0 && gaps === 0) break;
    }
    return best;
  }
  function searchZones(q) {
    var units = queryUnits(q);
    if (!units.length) return [];
    var zs = zones(), out = [];
    for (var i = 0; i < zs.length; i++) {
      var z = zs[i];
      if (!z) continue;
      var h = hitIn(z.n, units);
      var onName = !!h;
      if (!h) {
        var alt = (z.nm ? z.nm + ' ' : '') + (z.d || '') + ' ' + (z.g || '');
        h = hitIn(alt, units);
      }
      if (!h) continue;
      var score = h.score + (onName ? 300 : 0) + (z.me ? 220 : 0) + (z.poly ? 16 : 0);
      out.push({ z: z, i: i, score: score, from: onName ? h.from : -1, to: onName ? h.to : -1 });
    }
    out.sort(function (a, b) { return b.score - a.score || a.i - b.i; });
    return out;
  }

  /* ── 3) 화면 만들기 ──────────────────────────────────────────────────── */
  var IC_SEARCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.4"/><path d="M16 16l4.6 4.6"/></svg>';
  var IC_TARGET = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.1"/><circle cx="12" cy="12" r="7.4"/><path d="M12 1.8v3.2M12 19v3.2M1.8 12h3.2M19 12h3.2"/></svg>';
  var IC_HOME = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10.4 12 4l8 6.4V20a1 1 0 0 1-1 1h-4.3v-6.1H9.3V21H5a1 1 0 0 1-1-1z"/></svg>';
  var IC_MORE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5.2" r="1.85"/><circle cx="12" cy="12" r="1.85"/><circle cx="12" cy="18.8" r="1.85"/></svg>';
  /* v494 — 2D 에서는 ⋮ 한 항목짜리 팝업 대신 범례를 레일에서 바로 연다 */
  var IC_LEGEND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 7h.01M4.5 12h.01M4.5 17h.01" stroke-width="3.2"/><path d="M9 7h10M9 12h10M9 17h10"/></svg>';
  var IC_COMPASS = '<svg class="v420-cmp" viewBox="0 0 24 24" aria-hidden="true">'
    + '<circle cx="12" cy="12" r="9.6" fill="none" stroke="#A9B6C6" stroke-width="1.1" opacity=".75"/>'
    + '<g class="v420-needle">'
    + '<path d="M12 2.4 16.2 12 12 12Z" fill="#E5484D"/>'
    + '<path d="M12 21.6 7.8 12 12 12Z" fill="#2F7BF0"/>'
    + '</g><circle cx="12" cy="12" r="1.7" fill="#334155"/></svg>';

  var UI = { search: null, input: null, clr: null, sug: null, rail: null, more: null, legend: null, toast: null };
  var needle = null, sugItems = [], sugAt = -1, moreOpen = false, legendOpen = false;

  function build() {
    var st = stageEl();
    if (!st || UI.search) return !!UI.search;

    /* 검색창 */
    var box = D.createElement('div');
    box.className = 'v420-search';
    box.setAttribute('role', 'search');
    box.innerHTML = IC_SEARCH
      + '<input id="v420Search" type="text" inputmode="search" enterkeyhint="search" autocomplete="off"'
      + ' spellcheck="false" placeholder="구역 검색 · 초성 가능"'
      + ' role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="v420Sug"'
      + ' aria-label="부산 정비구역 검색 — 이름·초성으로 찾아 지도에서 바로 이동">'
      + '<button type="button" class="v420-clr" aria-label="검색어 지우기">✕</button>';
    st.appendChild(box);

    /* 자동완성 */
    var sug = D.createElement('div');
    sug.id = 'v420Sug';
    sug.className = 'v420-sug';
    sug.setAttribute('role', 'listbox');
    sug.setAttribute('aria-label', '구역 검색 결과');
    st.appendChild(sug);

    /* 왼쪽 레일 */
    var rail = D.createElement('div');
    rail.className = 'v420-rail';
    rail.setAttribute('role', 'group');
    rail.setAttribute('aria-label', '지도 도구');
    rail.innerHTML =
        '<button type="button" data-act="compass" class="v420-cmp-btn" aria-label="나침반 — 정북(0도)으로 맞추기" title="나침반 · 정북">' + IC_COMPASS + '</button>'
      + '<button type="button" data-act="locate" aria-label="현재 위치로 이동" title="현재 위치">' + IC_TARGET + '</button>'
      + '<div class="v420-zoom" role="group" aria-label="지도 확대·축소">'
      +   '<button type="button" data-act="zoom-in" aria-label="확대">+</button>'
      +   '<button type="button" data-act="zoom-out" aria-label="축소">−</button>'
      + '</div>'
      + '<button type="button" data-act="home" aria-label="서금사5구역으로 돌아가기" title="서금사5구역">' + IC_HOME + '</button>'
      + '<button type="button" data-act="legend" aria-label="범례 — 색 구분 보기" aria-expanded="false" title="범례">' + IC_LEGEND + '</button>'
      + '<button type="button" data-act="more" class="v420-more-btn" aria-label="더보기 — 범례·3D 기울기" aria-expanded="false" title="더보기">' + IC_MORE + '</button>';
    st.appendChild(rail);

    /* 더보기 패널 */
    var more = D.createElement('div');
    more.className = 'v420-more';
    more.setAttribute('role', 'menu');
    more.setAttribute('aria-label', '지도 더보기 — 범례·3D 기울기');
    /* v492 — 레일 맨 위의 전용 `필터` 버튼과 겹치던 필터 행을 걷었다. */
    more.innerHTML =
        '<div class="v420-more-h">지도 더보기</div>'
      + '<button type="button" class="v420-more-row" data-mact="legend" role="menuitem">'
      +   '<i aria-hidden="true">◼</i><span><b>범례</b><em>서금사5 · 주변 정비구역 색 구분</em></span></button>'
      + '<button type="button" class="v420-more-row" data-mact="tilt" data-need3d role="menuitem">'
      +   '<i aria-hidden="true">⤢</i><span><b>3D 기울기 초기화</b><em>시선을 기본 각도로</em></span></button>';
    st.appendChild(more);

    /* 범례 패널 */
    var lg = D.createElement('div');
    lg.className = 'v420-legend';
    lg.setAttribute('role', 'dialog');
    lg.setAttribute('aria-label', '지도 범례');
    lg.innerHTML =
        '<div class="v420-legend-h"><b>지도 범례</b>'
      + '<button type="button" class="v420-legend-x" aria-label="범례 닫기">✕</button></div>'
      + '<div class="v420-legend-row"><i style="--c:#0F295C"></i>서금사5구역(우리 구역)</div>'
      + '<div class="v420-legend-row"><i style="--c:#4EA0FF"></i>주변 정비구역 경계</div>'
      + '<div class="v420-legend-s">유형별 점·경계</div>'
      + '<div class="v420-legend-row"><i style="--c:#3B82F6"></i>재개발 · 재건축 · 재정비촉진</div>'
      + '<div class="v420-legend-row"><i style="--c:#0EA5E9"></i>가로주택정비</div>'
      + '<div class="v420-legend-row"><i style="--c:#10B981"></i>소규모정비</div>'
      + '<div class="v420-legend-row"><i style="--c:#8B5CF6"></i>지역주택조합</div>'
      + '<div class="v420-legend-row"><i style="--c:#EC4899"></i>관리지역</div>';
    st.appendChild(lg);

    /* 토스트 */
    var toast = D.createElement('div');
    toast.className = 'v420-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    st.appendChild(toast);

    stripHud();

    UI.search = box;
    UI.input = $('v420Search');
    UI.clr = box.querySelector('.v420-clr');
    UI.sug = sug;
    UI.rail = rail;
    UI.more = more;
    UI.legend = lg;
    UI.toast = toast;
    needle = rail.querySelector('.v420-needle');

    bind();
    return true;
  }

  /* 3D HUD 의 알약(서금사5구역·주변 정비구역·우리 구역)은 DOM 에서 없엔다.
     `우리 구역` 이 하던 서금사5 복귀는 왼쪽 레일 `홈` 이 이어받았다.
     v404 가 3D 판을 늦게 만들기 때문에 boot 마다 한 번 더 확인한다. */
  function stripHud() {
    var st = stageEl();
    if (!st) return;
    try {
      var hud = st.querySelector('.um3d-hud');
      if (!hud) return;
      var lgs = hud.querySelectorAll('.um3d-lg');
      for (var li = 0; li < lgs.length; li++) if (lgs[li].parentNode) lgs[li].parentNode.removeChild(lgs[li]);
      var mb0 = hud.querySelector('#um3dMine');
      if (mb0 && mb0.parentNode) mb0.parentNode.removeChild(mb0);
      hud.setAttribute('aria-hidden', 'true');
    } catch (e) {}
  }

  /* ── 4) 토스트 ───────────────────────────────────────────────────────── */
  var toastTimer = 0;
  function toast(msg, ms) {
    if (!UI.toast) return;
    UI.toast.textContent = msg;
    UI.toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { UI.toast.classList.remove('is-on'); }, ms || 2600);
  }

  /* ── 5) 검색 목록 ────────────────────────────────────────────────────── */
  function closeSug() {
    if (!UI.sug) return;
    UI.sug.classList.remove('is-open');
    UI.sug.innerHTML = '';
    sugItems = []; sugAt = -1;
    if (UI.search) UI.search.classList.remove('has-text');
    if (UI.input) {
      UI.input.setAttribute('aria-expanded', 'false');
      if (D.activeElement === UI.input) UI.input.blur();
    }
  }
  function markName(name, from, to) {
    if (from == null || from < 0 || to <= from) return esc(name);
    return esc(name.slice(0, from)) + '<mark>' + esc(name.slice(from, to)) + '</mark>' + esc(name.slice(to));
  }
  function renderSug(q, list) {
    if (!UI.sug) return;
    if (!list.length) {
      UI.sug.innerHTML = '<div class="v420-sg-none"><b>' + esc(q) + '</b> 로 찾은 구역이 없어요.<br>초성(ㅅㄱㅅ)이나 이름 일부로 다시 찾아보세요.</div>';
      UI.sug.classList.add('is-open');
      if (UI.input) UI.input.setAttribute('aria-expanded', 'true');
      return;
    }
    var html = '';
    for (var i = 0; i < list.length; i++) {
      var it = list[i], z = it.z;
      html += '<button type="button" class="v420-sg-it" role="option" aria-selected="false" data-sg="' + i + '">'
        + '<span class="v420-sg-dot" style="--c:' + colorOf(z) + '"></span>'
        + '<span class="v420-sg-tx"><b>' + markName(z.n || '', it.from, it.to) + '</b>'
        + '<em>' + esc(metaOf(z) || z.d || '') + (z.me ? ' · 우리 구역' : '') + '</em></span>'
        + '<span class="v420-sg-go">이동 ›</span></button>';
    }
    UI.sug.innerHTML = html;
    UI.sug.classList.add('is-open');
    sugItems = list;
    sugAt = -1;
    if (UI.input) UI.input.setAttribute('aria-expanded', 'true');
  }
  function setSugActive(n) {
    if (!UI.sug) return;
    var btns = UI.sug.querySelectorAll('[data-sg]');
    if (!btns.length) return;
    if (n < 0) n = btns.length - 1;
    if (n >= btns.length) n = 0;
    sugAt = n;
    for (var i = 0; i < btns.length; i++) {
      var on = i === n;
      btns[i].classList.toggle('is-on', on);
      btns[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    try { btns[n].scrollIntoView({ block: 'nearest' }); } catch (e) {}
  }

  /* ── 6) 구역으로 이동 ────────────────────────────────────────────────── */
  var hl2d = null, me2d = null;

  function clearHl() {
    var m = map2d();
    if (hl2d && m) { try { m.removeLayer(hl2d); } catch (e) {} }
    hl2d = null;
  }
  function latlngsOf(poly) {
    if (!poly || !poly.coordinates) return null;
    var rings = poly.type === 'Polygon' ? [poly.coordinates[0]] : (poly.type === 'MultiPolygon' ? poly.coordinates.map(function (p) { return p[0]; }) : []);
    var out = [];
    for (var r = 0; r < rings.length; r++) {
      var ring = rings[r] || [], conv = [];
      for (var k = 0; k < ring.length; k++) {
        if (!ring[k] || ring[k].length < 2) continue;
        conv.push([ring[k][1], ring[k][0]]);
      }
      if (conv.length >= 3) out.push(conv);
    }
    return out.length ? out : null;
  }
  function highlight2d(z, ll) {
    var m = map2d(), L = W.L;
    if (!m || !L) return;
    clearHl();
    var g = L.layerGroup();
    var rings = latlngsOf(z && z.poly);
    if (rings) {
      for (var i = 0; i < rings.length; i++) {
        g.addLayer(L.polygon(rings[i], {
          color: '#F59E0B', weight: 3, opacity: .95, fillColor: '#F59E0B', fillOpacity: .18,
          dashArray: '7 5', lineJoin: 'round', className: 'v420-hl', interactive: false
        }));
      }
    }
    if (ll) {
      g.addLayer(L.circleMarker(ll, {
        radius: 24, color: '#F59E0B', weight: 2.5, opacity: .9, fillColor: '#F59E0B',
        fillOpacity: .14, className: 'v420-hl', interactive: false
      }));
    }
    g.addTo(m);
    hl2d = g;
  }

  function zoomFor(z) { return z && z.poly ? 15 : 16; }

  function goZone(idx) {
    var zs = zones();
    var z = zs[idx];
    if (!z) return;
    var ll = (z.lab && z.lab[0] != null) ? [z.lab[0], z.lab[1]] : ((z.la != null) ? [z.la, z.ln] : null);
    if (UI.input) UI.input.value = z.n || '';
    if (UI.search) UI.search.classList.add('has-text');
    closeSug();
    haptic(9);

    if (is3d()) {
      if (!ready3d()) { wait3d(); return; }
      post3d({
        type: 'sg5vw:focus',
        idx: idx,
        name: z.n || '',
        lat: ll ? ll[0] : null,
        lon: ll ? ll[1] : null,
        alt: z.poly ? 760 : 520
      });
      toast('3D 지도에서 ' + withRo(z.n || '구역') + ' 이동했어요', 2200);
      return;
    }
    var m = map2d();
    if (!m || !ll) {
      toast('지도가 아직 준비되지 않았어요. 잠시 뒤 다시 시도해 주세요.', 3000);
      return;
    }
    try { m.flyTo(ll, zoomFor(z), { duration: .7 }); } catch (e) { try { m.setView(ll, zoomFor(z)); } catch (e2) {} }
    highlight2d(z, ll);
    /* 이동한 구역을 놓치지 않게 한 줄로 알린다. 자세한 정보는 그 구역을 누르면 열린다. */
    toast(withRo((z.n || '구역') + (stageOf(z) ? ' · ' + stageOf(z) : '')) + ' 이동했어요', 2400);
  }

  /* ── 7) 도구 동작 ────────────────────────────────────────────────────── */
  function setNeedle(deg) {
    if (!needle) return;
    var d = Number(deg);
    if (!isFinite(d)) d = 0;
    needle.style.transform = 'rotate(' + d + 'deg)';
    needle.style.transformOrigin = '12px 12px';
  }
  function zoomIn() {
    if (is3d()) { if (!ready3d()) { wait3d(); return; } post3d({ type: 'sg5vw:zoom', dir: 1 }); return; }
    var m = map2d();
    if (!m) return;
    try { m.setZoom(m.getZoom() + 1, { animate: true }); } catch (e) {}
  }
  function zoomOut() {
    if (is3d()) { if (!ready3d()) { wait3d(); return; } post3d({ type: 'sg5vw:zoom', dir: -1 }); return; }
    var m = map2d();
    if (!m) return;
    try { m.setZoom(m.getZoom() - 1, { animate: true }); } catch (e) {}
  }
  function goHome() {
    haptic(8);
    closePanels();
    if (is3d()) { if (!ready3d()) { wait3d(); return; } post3d({ type: 'sg5vw:fly', duration: 1.0 }); toast('서금사5구역으로 돌아왔어요', 1800); return; }
    var m = map2d();
    if (!m) return;
    clearHl();
    if (W.SG5_CARD && W.SG5_CARD.close) { try { W.SG5_CARD.close(); } catch (e) {} }
    try { m.flyTo(siteLL(), 15, { duration: .7 }); } catch (e) { try { m.setView(siteLL(), 15); } catch (e2) {} }
    toast('서금사5구역으로 돌아왔어요', 1800);
  }
  function alignNorth() {
    haptic(7);
    if (is3d()) { if (!ready3d()) { wait3d(); return; } post3d({ type: 'sg5vw:north' }); toast('정북(0°)으로 맞췄어요', 1800); return; }
    setNeedle(0);
    toast('지도가 정북을 향하고 있어요', 1800);
  }
  function showMe(ll) {
    var m = map2d(), L = W.L;
    if (!m || !L) return;
    if (me2d) { try { m.removeLayer(me2d); } catch (e) {} }
    me2d = L.marker(ll, {
      icon: L.divIcon({ className: 'v420-me', html: '<i></i>', iconSize: [24, 24], iconAnchor: [12, 12] }),
      interactive: false, keyboard: false, zIndexOffset: 1200
    }).addTo(m);
  }
  /* ── 6-2) 위치 권한 — 브라우저 판별 · 안내 시트 · 앱 설정 바로가기 (v426) ───
     사용자 기기에서는 위치 권한이 꺼진 채로 쓰는 경우가 많다. 거부됐을 때
     “허용해 주세요” 토스트만 띄우면 어디를 눌러야 하는지 알 수 없으므로,
     ⓐ 전용 앱이면 네이티브 브릿지로 이 앱의 설정 화면을 바로 열고,
     ⓑ 웹 브라우저면 접속 환경(Chrome·삼성·네이버·카카오톡·Safari)을 판별해
        한 줄 경로 안내 바텀시트를 띄운다. 설정에서 돌아오면 자동으로 다시 찾는다. */
  var PERM = { el: null, open: false, mode: '', away: 0, off: null, timer: 0 };

  function hasApp() { return !!W.SG5Android; }
  function appHas(name) {
    var b = W.SG5Android;
    try { return !!(b && typeof b[name] === 'function'); } catch (e) { return false; }
  }
  function envInfo() {
    var u = navigator.userAgent || '';
    var ios = /iPhone|iPad|iPod/i.test(u) || (/Macintosh/i.test(u) && navigator.maxTouchPoints > 1);
    var app = '';
    if (/KAKAOTALK/i.test(u)) app = 'kakao';
    else if (/NAVER\(inapp|NAVER\(/i.test(u)) app = 'naver';
    else if (/Instagram|FBAN|FBAV|FBIOS|Line\/|Twitter|WhatsApp/i.test(u)) app = 'inapp';
    var br = 'other';
    if (/SamsungBrowser/i.test(u)) br = 'samsung';
    else if (/Whale/i.test(u)) br = 'whale';
    else if (/Firefox|FxiOS/i.test(u)) br = 'firefox';
    else if (/CriOS/i.test(u)) br = 'chrome';
    else if (ios) br = 'safari';
    else if (/EdgA|EdgiOS/i.test(u)) br = 'edge';
    else if (/Chrome\//i.test(u)) br = 'chrome';
    return { ios: ios, app: app, br: br };
  }
  /* 접속 환경별 한 줄 경로 — tag 는 무엇으로 판별했는지, primary 는 기본 버튼 */
  function permGuide() {
    if (hasApp()) {
      var can = appHas('openLocationSettings');
      return {
        tag: '서금사5 전용 앱',
        path: '휴대폰 설정 → 애플리케이션 → 서금사5 안내 → 권한 → 위치 → 허용',
        note: can
          ? '아래 버튼을 누르면 이 앱의 설정 화면이 바로 열립니다. 위치를 ‘허용’으로 바꾸고 돌아오면 자동으로 다시 찾아요.'
          : '위치를 ‘허용’으로 바꾼 뒤 돌아와 다시 시도해 주세요.',
        primary: can ? 'settings' : 'retry'
      };
    }
    var e = envInfo();
    if (e.app === 'kakao') return {
      tag: '카카오톡 안에서 열림',
      path: '오른쪽 위 ⋯ → 다른 브라우저로 열기 → Chrome에서 위치 허용',
      note: '카카오톡 안 브라우저는 위치를 막아요. 주소를 복사해 Chrome에 붙여넣으면 바로 됩니다.',
      primary: 'copy'
    };
    if (e.app === 'naver') return {
      tag: '네이버 앱 안에서 열림',
      path: '오른쪽 위 ⋯ → 다른 브라우저로 열기 → Chrome에서 위치 허용',
      note: '네이버 앱 안 브라우저에서는 위치가 열리지 않을 수 있어요. Chrome에서 열면 바로 됩니다.',
      primary: 'copy'
    };
    if (e.app === 'inapp') return {
      tag: '앱 안 브라우저',
      path: '오른쪽 위 ⋯ → 브라우저로 열기 → 위치 허용',
      note: '앱 안 브라우저는 위치를 막는 경우가 많아요. 주소를 복사해 Chrome에 붙여넣어 열어 주세요.',
      primary: 'copy'
    };
    if (e.br === 'safari') return {
      tag: 'Safari (아이폰)',
      path: '설정 앱 → Safari → 위치 → 확인',
      note: '아이폰은 설정 앱에서 Safari 위치를 켠 뒤 다시 시도해 주세요.',
      primary: 'retry'
    };
    if (e.ios) return {
      tag: '아이폰 브라우저',
      path: '설정 앱 → 개인정보 보호 및 보안 → 위치 서비스 → 이 브라우저',
      note: '아이폰은 위치 서비스에서 브라우저별로 허용해야 해요.',
      primary: 'retry'
    };
    if (e.br === 'samsung') return {
      tag: '삼성 인터넷',
      path: '주소창 왼쪽 🔒 또는 ≡ → 권한 → 위치 → 허용',
      note: '삼성 인터넷은 사이트별 권한을 주소창 왼쪽에서 바꿔요.',
      primary: 'retry'
    };
    if (e.br === 'whale') return {
      tag: '웨일',
      path: '주소창 왼쪽 🔒 → 사이트 설정 → 위치 → 허용',
      note: '허용으로 바꾼 뒤 돌아와 다시 시도해 주세요.',
      primary: 'retry'
    };
    if (e.br === 'firefox') return {
      tag: 'Firefox',
      path: '주소창 왼쪽 ⓘ → 권한 → 위치 접근 허용',
      note: '허용으로 바꾼 뒤 돌아와 다시 시도해 주세요.',
      primary: 'retry'
    };
    if (e.br === 'edge') return {
      tag: 'Edge',
      path: '주소창 왼쪽 🔒 → 권한 → 위치 → 허용',
      note: '허용으로 바꾼 뒤 돌아와 다시 시도해 주세요.',
      primary: 'retry'
    };
    if (e.br === 'chrome') return {
      tag: 'Chrome',
      path: '주소창 왼쪽 🔒 → 권한 → 위치 → 허용',
      note: '허용으로 바꾼 뒤 돌아와 다시 시도해 주세요.',
      primary: 'retry'
    };
    return {
      tag: '브라우저',
      path: '주소창 왼쪽 자물쇠 · ⓘ → 위치 권한을 허용',
      note: '그래도 안 되면 휴대폰 설정 → 애플리케이션 → 쓰는 브라우저 → 권한 → 위치 → 허용으로 켜 주세요.',
      primary: 'retry'
    };
  }

  function buildPerm() {
    if (PERM.el) return;
    var el = D.createElement('div');
    el.className = 'v426-perm';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'v426PermTitle');
    el.innerHTML =
        '<div class="v426-perm-bd" data-perm-close></div>'
      + '<div class="v426-perm-sheet" role="document">'
      +   '<span class="v426-perm-grab" aria-hidden="true"></span>'
      +   '<div class="v426-perm-h">'
      +     '<span class="v426-perm-ic" aria-hidden="true">' + IC_TARGET + '</span>'
      +     '<div><b id="v426PermTitle">위치 권한을 켜 주세요</b>'
      +       '<em id="v426PermSub">현재 위치로 가려면 위치 접근을 허용해야 해요</em></div>'
      +     '<button type="button" class="v426-perm-x" aria-label="닫기" data-perm-close>✕</button>'
      +   '</div>'
      +   '<div class="v426-perm-path"><span class="v426-perm-tag" id="v426PermTag">브라우저</span>'
      +     '<b id="v426PermPath"></b></div>'
      +   '<p class="v426-perm-note" id="v426PermNote"></p>'
      +   '<div class="v426-perm-btns" id="v426PermBtns"></div>'
      + '</div>';
    (D.body || D.documentElement).appendChild(el);
    PERM.el = el;
    el.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('[data-perm-close]')) { closePerm(); return; }
      var b = t.closest('[data-pact]');
      if (!b) return;
      var act = b.getAttribute('data-pact');
      if (act === 'retry') { haptic(7); locate({ noJump: false, retried: true }); }
      else if (act === 'copy') { haptic(7); copyUrl(); }
      else if (act === 'settings') { haptic(7); toSettings(); }
    });
  }

  function openPerm() {
    buildPerm();
    var g = permGuide();
    var tag = D.getElementById('v426PermTag');
    var path = D.getElementById('v426PermPath');
    var note = D.getElementById('v426PermNote');
    var btns = D.getElementById('v426PermBtns');
    if (tag) tag.textContent = g.tag;
    if (path) path.textContent = g.path;
    if (note) note.textContent = g.note;
    if (btns) {
      var retryCls = g.primary === 'retry' ? 'primary' : 'ghost';
      var copyCls = g.primary === 'copy' ? 'primary' : 'ghost';
      btns.className = 'v426-perm-btns';
      if (hasApp()) {
        btns.innerHTML = (appHas('openLocationSettings')
            ? '<button type="button" class="v426-perm-btn primary" data-pact="settings">앱 설정으로 바로 이동</button>'
            : '')
          + '<button type="button" class="v426-perm-btn ' + (appHas('openLocationSettings') ? 'ghost' : 'primary') + '" data-pact="retry">다시 시도</button>';
        if (!appHas('openLocationSettings')) btns.classList.add('is-one');
      } else {
        btns.innerHTML =
            '<button type="button" class="v426-perm-btn ' + retryCls + '" data-pact="retry">다시 시도</button>'
          + '<button type="button" class="v426-perm-btn ' + copyCls + '" data-pact="copy">주소 복사</button>';
      }
    }
    PERM.el.classList.add('is-open');
    PERM.open = true;
    PERM.mode = hasApp() ? 'app' : 'web';
    /* ‘확인하는 중…’ 토스트가 시트와 겹쳐 보이지 않게 지운다 */
    if (UI.toast) UI.toast.classList.remove('is-on');
  }

  function closePerm() {
    if (!PERM.el) return;
    PERM.el.classList.remove('is-open');
    PERM.open = false;
    stopResume();
  }

  /* 설정 화면에서 돌아오면 한 번 자동으로 다시 찾는다 (사용자가 다시 누를 필요 없이) */
  function armResume() {
    if (PERM.off) return;
    var onVis = function () {
      if (D.hidden) { PERM.away = Date.now(); return; }
      var away = PERM.away ? Date.now() - PERM.away : 0;
      PERM.away = 0;
      if (away < 600) return;
      stopResume();
      setTimeout(function () {
        if (PERM.open) locate({ quiet: true, noJump: true, retried: true });
      }, 420);
    };
    D.addEventListener('visibilitychange', onVis);
    W.addEventListener('focus', onVis);
    PERM.off = function () {
      D.removeEventListener('visibilitychange', onVis);
      W.removeEventListener('focus', onVis);
      PERM.off = null;
      clearTimeout(PERM.timer);
    };
    clearTimeout(PERM.timer);
    PERM.timer = setTimeout(function () { if (PERM.off) PERM.off(); }, 180000);
  }
  function stopResume() { if (PERM.off) PERM.off(); }

  /* 주소 복사 — 카톡·인앱 브라우저에서 Chrome으로 옮겨 열 때 */
  function copyUrl() {
    var url = W.location.href;
    var say = function (ok) {
      toast(ok
        ? '주소를 복사했어요 — Chrome 주소창에 붙여넣어 열어 주세요'
        : '주소를 복사하지 못했어요. 위쪽 주소창을 길게 눌러 복사해 주세요.', 3600);
    };
    var fallback = function () {
      try {
        var ta = D.createElement('textarea');
        ta.value = url;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        (D.body || D.documentElement).appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, url.length);
        var ok = D.execCommand ? D.execCommand('copy') : false;
        if (ta.parentNode) ta.parentNode.removeChild(ta);
        return !!ok;
      } catch (e) { return false; }
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { say(true); }, function () { say(fallback()); });
        return;
      }
    } catch (e) {}
    say(fallback());
  }

  /* 전용 앱 — 이 앱의 설정 화면(권한)으로 바로 보낸다 */
  function toSettings() {
    if (!appHas('openLocationSettings')) {
      toast('설정 → 애플리케이션 → 서금사5 안내 → 권한 → 위치에서 허용으로 바꿔 주세요.', 3800);
      return;
    }
    toast('앱 설정에서 위치를 ‘허용’으로 바꿔 주세요', 3000);
    armResume();
    try { W.SG5Android.openLocationSettings(); } catch (e) {}
  }

  /* 권한이 거부됐을 때 — 앱이면 설정으로 바로, 웹이면 경로 안내 시트 */
  function onDenied(o) {
    openPerm();
    armResume();
    if (hasApp()) {
      if (appHas('openLocationSettings') && !(o && o.noJump)) toSettings();
      return;
    }
    if (o && o.retried) toast('아직 위치 권한이 꺼져 있어요. 위 경로에서 허용으로 바꿔 주세요.', 3600);
  }

  function locate(o) {
    o = o || {};
    haptic(7);
    if (!navigator.geolocation) {
      toast('이 브라우저에서는 위치 기능을 쓸 수 없어요.', 3000);
      return;
    }
    var ask = function () {
      if (!o.quiet) toast('현재 위치를 확인하는 중…', 1600);
      var done = false;
      var timer = setTimeout(function () {
        if (done) return;
        done = true;
        toast('위치를 확인하지 못했어요. 실외에서 다시 시도해 주세요.', 3200);
      }, 12000);
      navigator.geolocation.getCurrentPosition(function (pos) {
        if (done) return;
        done = true; clearTimeout(timer);
        var la = pos.coords.latitude, ln = pos.coords.longitude, ll = [la, ln];
        if (is3d()) {
          if (!ready3d()) { wait3d(); return; }
          post3d({ type: 'sg5vw:focus', idx: -1, lat: la, lon: ln, alt: 520 });
        } else {
          var m = map2d();
          showMe(ll);
          if (m) { try { m.flyTo(ll, 16, { duration: .8 }); } catch (e) {} }
        }
        if (PERM.open) closePerm();
        var acc = Math.round(pos.coords.accuracy || 0);
        toast('현재 위치로 이동했어요' + (acc ? ' (±' + acc + 'm)' : ''), 2200);
      }, function (err) {
        if (done) return;
        done = true; clearTimeout(timer);
        var code = err && err.code;
        if (code === 1) { onDenied(o); return; }
        var msg = code === 3
          ? '위치를 찾는 데 시간이 오래 걸려요. 잠시 뒤 다시 시도해 주세요.'
          : '현재 위치를 확인할 수 없어요. 잠시 뒤 다시 시도해 주세요.';
        toast(msg, 3600);
      }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 });
    };
    /* 이미 거부로 확정돼 있으면 실패할 호출을 기다리지 않고 바로 안내한다 */
    try {
      if (navigator.permissions && navigator.permissions.query) {
        navigator.permissions.query({ name: 'geolocation' }).then(function (st) {
          if (st && st.state === 'denied') { onDenied(o); return; }
          ask();
        }, function () { ask(); });
        return;
      }
    } catch (e) {}
    ask();
  }

  function closePanels() {
    moreOpen = false; legendOpen = false;
    if (UI.more) UI.more.classList.remove('is-open');
    if (UI.legend) UI.legend.classList.remove('is-open');
    var mb = UI.rail && UI.rail.querySelector('[data-act="more"]');
    if (mb) { mb.classList.remove('is-on'); mb.setAttribute('aria-expanded', 'false'); }
    var lb = UI.rail && UI.rail.querySelector('[data-act="legend"]');
    if (lb) { lb.classList.remove('is-on'); lb.setAttribute('aria-expanded', 'false'); }
  }
  function openMore() {
    if (!UI.more) return;
    closeSug();
    var on = !moreOpen;
    closePanels();
    if (!on) return;
    moreOpen = true;
    UI.more.classList.add('is-open');
    var mb = UI.rail.querySelector('[data-act="more"]');
    var mr = mb.getBoundingClientRect();
    var top = Math.max(8, Math.min(mr.top, W.innerHeight - 240));
    UI.more.style.left = '64px';
    UI.more.style.top = Math.round(top) + 'px';
    if (mb) { mb.classList.add('is-on'); mb.setAttribute('aria-expanded', 'true'); }
  }
  function openLegend() {
    if (!UI.legend) return;
    closePanels();
    legendOpen = true;
    UI.legend.classList.add('is-open');
    var mb = UI.rail.querySelector('[data-act="legend"]') || UI.rail.querySelector('[data-act="more"]');
    var mr = mb.getBoundingClientRect();
    var top = Math.max(8, Math.min(mr.top, W.innerHeight - 330));
    UI.legend.style.left = '64px';
    UI.legend.style.top = Math.round(top) + 'px';
    if (mb) { mb.classList.add('is-on'); mb.setAttribute('aria-expanded', 'true'); }
  }

  /* ── 8) 이벤트 ───────────────────────────────────────────────────────── */
  function bind() {
    /* 검색 */
    if (UI.input) {
      var run = function () {
        var q = UI.input.value.trim();
        if (UI.search) UI.search.classList.toggle('has-text', !!q);
        if (!q) { closeSug(); return; }
        renderSug(q, searchZones(q).slice(0, 8));
      };
      UI.input.addEventListener('input', run);
      UI.input.addEventListener('focus', function () { if (UI.input.value.trim()) run(); });
      UI.input.addEventListener('keydown', function (e) {
        var k = e.key;
        if (k === 'ArrowDown') { e.preventDefault(); if (!sugItems.length) run(); setSugActive(sugAt + 1); return; }
        if (k === 'ArrowUp') { e.preventDefault(); setSugActive(sugAt - 1); return; }
        if (k === 'Escape') { e.preventDefault(); closeSug(); UI.input.blur(); return; }
        if (k === 'Enter') {
          e.preventDefault();
          if (sugAt >= 0 && sugItems[sugAt]) { goZone(sugItems[sugAt].i); return; }
          var q = UI.input.value.trim();
          if (!q) return;
          var list = searchZones(q);
          if (list.length) goZone(list[0].i);
          else renderSug(q, []);
        }
      });
    }
    if (UI.clr) UI.clr.addEventListener('click', function () {
      if (UI.input) { UI.input.value = ''; UI.input.focus(); }
      if (UI.search) UI.search.classList.remove('has-text');
      closeSug();
    });
    if (UI.sug) UI.sug.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-sg]') : null;
      if (!b) return;
      var it = sugItems[Number(b.getAttribute('data-sg'))];
      if (it) goZone(it.i);
    });

    /* 왼쪽 레일 */
    if (UI.rail) UI.rail.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-act]') : null;
      if (!b) return;
      var act = b.getAttribute('data-act');
      if (act === 'compass') alignNorth();
      else if (act === 'locate') locate();
      else if (act === 'zoom-in') zoomIn();
      else if (act === 'zoom-out') zoomOut();
      else if (act === 'home') goHome();
      else if (act === 'legend') { haptic(6); if (legendOpen) closePanels(); else openLegend(); }
      else if (act === 'more') openMore();
    });

    /* 더보기 */
    if (UI.more) UI.more.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-mact]') : null;
      if (!b) return;
      var act = b.getAttribute('data-mact');
      if (act === 'legend') {
        openLegend();
      } else if (act === 'tilt') {
        closePanels();
        if (is3d()) { if (!ready3d()) { wait3d(); return; } post3d({ type: 'sg5vw:reset' }); toast('3D 시선을 기본 각도로 되돌렸어요', 2000); }
        else toast('3D 지도에서만 쓸 수 있어요', 2000);
      }
    });
    if (UI.legend) {
      var lx = UI.legend.querySelector('.v420-legend-x');
      if (lx) lx.addEventListener('click', closePanels);
    }

    /* 바깥을 누르면 목록·패널 닫기 (지도는 그대로) */
    D.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('.v420-search') || t.closest('.v420-sug')) return;
      if (UI.sug && UI.sug.classList.contains('is-open')) {
        UI.sug.classList.remove('is-open');
        if (UI.input) UI.input.blur();
      }
      if (moreOpen || legendOpen) {
        if (t.closest('.v420-more') || t.closest('.v420-legend') || t.closest('.v420-rail')) return;
        closePanels();
      }
    }, true);
    /* ESC — 목록·패널이 열려 있으면 그것만 닫는다(전체화면은 그대로).
       사이트의 ESC 는 지도 전체화면을 닫으므로 캡처 단계에서 먼저 가져온다. */
    D.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var sugOn = UI.sug && UI.sug.classList.contains('is-open');
      if (!sugOn && !moreOpen && !legendOpen) return;
      e.preventDefault();
      e.stopPropagation();
      if (moreOpen || legendOpen) { closePanels(); return; }
      closeSug();
    }, true);
    D.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (moreOpen || legendOpen) { closePanels(); return; }
      if (UI.sug && UI.sug.classList.contains('is-open')) closeSug();
    });
  }

  /* ── 9) 3D 방위(나침반) ──────────────────────────────────────────────── */
  W.addEventListener('message', function (e) {
    var d = e.data;
    if (!d || typeof d !== 'object' || d.source !== 'sg5-vworld3d-iframe') return;
    if (d.type !== 'bearing') return;
    if (!is3d()) { setNeedle(0); return; }
    setNeedle(Number(d.deg) || 0);
  });

  /* 3D 를 끄면 바늘을 정북으로 되돌린다 */
  var watched3d = false;
  function watch3d() {
    var root = D.documentElement;
    if (watched3d || !W.MutationObserver) return;
    watched3d = true;
    try {
      new MutationObserver(function () {
        if (!root.classList.contains('sg5-um3d')) setNeedle(0);
      }).observe(root, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
  }

  /* 3D 를 불러오는 동안·실패 카드가 떠 있을 때는 레일을 잠시 감춘다
     (가운데 안내 카드 위로 도구가 겹쳐 보이지 않게) */
  var watchedLoad = false;
  function watchLoad() {
    var box = $('um3dLoad');
    if (watchedLoad || !box || !W.MutationObserver) return;
    watchedLoad = true;
    var sync = function () {
      if (!UI.rail) return;
      var on = !box.hasAttribute('hidden');
      UI.rail.style.opacity = on ? '0' : '';
      UI.rail.style.pointerEvents = on ? 'none' : '';
    };
    try {
      new MutationObserver(sync).observe(box, { attributes: true, attributeFilter: ['hidden'] });
      sync();
    } catch (e) {}
  }

  /* ── 10) 전체화면 열고 닫을 때 정리 ──────────────────────────────────── */
  var watchedCard = false;
  function watchCard() {
    var c = cardEl();
    if (!c || watchedCard || W.MutationObserver == null) return;
    watchedCard = true;
    try {
      new MutationObserver(function () {
        if (!c.classList.contains('is-fs')) {
          closeSug(); closePanels(); clearHl(); setNeedle(0);
        }
      }).observe(c, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
  }

  /* ── 11) 부팅 ────────────────────────────────────────────────────────── */
  var tries = 0;
  function boot() {
    tries++;
    stripHud();
    if (!build()) { if (tries < 40) setTimeout(boot, 400); return; }
    watchCard();
    watch3d();
    watchLoad();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 150); });
  else setTimeout(boot, 150);
  W.addEventListener('load', function () { setTimeout(boot, 400); setTimeout(boot, 1500); });
  D.addEventListener('sg5:rg-ready', function () { setTimeout(boot, 200); });
  var late = setInterval(function () { boot(); }, 600);
  setTimeout(function () { clearInterval(late); }, 18000);

  /* 검증·다른 모듈용 */
  W.SG5_MAPTOOLS = {
    search: searchZones,
    go: function (idx) { goZone(idx); },
    open: function () { return isFs(); },
    setNeedle: setNeedle,
    /* 선택 강조는 지도 렌더러(preferCanvas) 위에 그려져 DOM 클래스로는 잴 수 없다 */
    hlActive: function () { return !!hl2d; },
    meActive: function () { return !!me2d; },
    version: 'v420'
  };
})();
