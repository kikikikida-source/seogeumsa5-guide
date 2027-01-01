/* ============================================================================
   v563 · 홈 '부산 동별 매매·전세 변동률' — 실제 부산광역시 모양 + 법정동 경계
           SVG 코로플레스 지도 (구·군 확대 · 동 탭 정보 카드 · 신고가 필터 연동)
   ────────────────────────────────────────────────────────────────────────────
   사용자 요청(2027-01-01)
     "시세 실거래는 부산광역시 전체로 해서 해주고
      밑에 매매 전세변동률은 부산광역시 지도모양을 바탕으로 해서 동까지 나뉘어서 표시해주면 좋을 듯"
   → v562 의 4×5 네모 타일 카토그램(#v562Carto)을 실제 부산광역시 법정동 경계 지도로 바꾼다.
     · 지도: 국토교통부(V-World) 행정구역 경계(법정동 192개) — data/busan-dong-geo.json
       (scripts/build_busan_dong_geo.py 가 생성 · 1ha 미만 섬 조각 제외 · SVG path)
     · 색 값: data/busan-dong-rates.json — scripts/build_busan_dong.py 가 data/apts 실거래
       스냅샷에서 법정동별로 계산(단지×평형대 중위값 등락률의 거래 건수 가중평균, 각 기간 3건 이상).
       표본이 모자란 동은 회색(—). 임의 수치 없음.
   ─ 동작 ───────────────────────────────────────────────────────────────────
     · 상단 매매 | 전세 토글 — 지도 색·동 라벨 %·범례가 그 지표로 바뀐다.
     · 기본은 부산 전체 지도(구·군 라벨 16개, 겹치면 작은 구·군 라벨은 생략).
     · 구·군 칩 또는 지도의 동을 누르면 그 구·군으로 확대(viewBox), 동 이름·변동률% 라벨을
       겹치지 않게 다시 놓는다. 확대 상태에서 동을 누르면 선택 표시 + 정보 카드
       (동명·구명·매매%·전세%·표본 거래 건수·묶음 수).
     · 구·군을 고르면 아래 '대표 아파트 신고가'(#v562High)도 그 구·군만 보도록 필터를 건다
       (window.sg5HighFilter — v562 가 노출). 신고가 필터의 ✕ 를 눌러도 지도가 전체로 돌아온다.
     · '‹ 부산 전체 보기' 버튼과 '부산 전체' 칩으로 복귀.
     · 다크 모드: 색 7단계·바다·경계선·라벨 테두리를 따로 지정.
     · v564(2027-01-01): 색감만 Apple/iOS 톤으로 폴리시 — 뮤트드 슬레이트 블루↔코랄 7단계,
       미스트 그레이-블루 바다, 헤어라인 동 경계, 절제된 구·군 경계, 선택 동 링, 프로스티드 범례·카드.
   ─ 원칙 ───────────────────────────────────────────────────────────────────
     · 새 이동 경로를 만들지 않는다 — 아래 신고가 목록·단지 상세는 v562 그대로.
     · 좌표는 data/busan-dong-geo.json 의 viewBox 좌표(1 unit ≈ 위도 0.001°)를 그대로 쓴다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5V563m) return;
  window.__sg5V563m = 1;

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

  /* 7단계 색 — v564 iOS/Apple 톤 팔레트(저채도 슬레이트 블루 ↔ 뮤트드 코랄, 보합은 미스트 뉴트럴).
     경계는 v562 타일과 같다(±0.5 보합, ±3% 이상 가장 진하게). 라이트/다크 각각. */
  var COL_L = ['#4A6FA5', '#89A8D0', '#C2D4E8', '#E4E7EC', '#F2CFC4', '#E59F8B', '#C96A5B'];
  var COL_D = ['#36557E', '#2E4563', '#26354A', '#2C3038', '#4D322E', '#6E3E37', '#9C4F43'];
  var NEU_L = '#F1F2F5';
  var NEU_D = '#1E2128';
  var LG_LAB = ['−3%↓', '−3~−1.5', '−1.5~−0.5', '±0.5', '+0.5~1.5', '+1.5~3', '+3%↑'];

  var ST = {
    metric: 'sale',      /* 'sale' | 'jeonse' */
    gu: '',              /* 확대한 구·군 ('' = 부산 전체) */
    cd: '',              /* 선택한 법정동 코드 */
    geo: null, rates: null,
    geoErr: false, ratesErr: false, loading: false,
    built: false, sig: '', retryAt: 0, boundHigh: false
  };

  var VB = { full: [0, 0, 100, 100], cur: [0, 0, 100, 100] };
  var byCd = {};         /* 법정동 코드 → geo dong */
  var rateByCd = {};     /* 법정동 코드 → rates dong */
  var guBy = {};         /* 구·군명 → geo gu */
  var guRate = {};       /* 구·군명 → rates.gu 요약 */

  /* ── 스타일 ─────────────────────────────────────────────────────────── */
  var CSS = `
:root[data-theme] .rv-pane > section.section.v545-sec.v563-sec{margin:0 0 10px;padding:12px 14px 10px;scroll-margin-top:72px;--v563-water-1:#EDF1F6;--v563-water-2:#E3E9F1;--v563-sep:rgba(255,255,255,.85);--v563-gu:rgba(28,32,38,.26);--v563-ring:#1C1C1E;--v563-info-bg:rgba(244,245,247,.72);--v563-info-bd:rgba(60,60,67,.08);--v563-tile:#FFFFFF;--v563-tile-bd:rgba(60,60,67,.06);}
:root[data-theme="dark"] .rv-pane > section.section.v545-sec.v563-sec{--v563-water-1:#12161C;--v563-water-2:#0B0E12;--v563-sep:rgba(255,255,255,.13);--v563-gu:rgba(255,255,255,.24);--v563-ring:#FFFFFF;--v563-info-bg:rgba(44,44,46,.56);--v563-info-bd:rgba(255,255,255,.08);--v563-tile:#26262A;--v563-tile-bd:rgba(255,255,255,.06);}
.v563-sh{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;}
.v563-sec .v545-sh-t{font-size:16.5px;}
.v563-seg{display:inline-flex;flex:0 0 auto;padding:2px;border-radius:999px;background:var(--v545-tile,#F4F5F7);border:1px solid var(--v545-hair,rgba(60,60,67,.10));}
.v563-seg-b{min-height:34px;padding:0 12px;border:0;border-radius:999px;background:transparent;font-family:inherit;font-size:12.5px;font-weight:800;letter-spacing:-.02em;color:var(--v545-dim,#636366);cursor:pointer;-webkit-tap-highlight-color:transparent;}
.v563-seg-b.is-on{background:var(--v545-card,#fff);color:var(--v545-ink,#1C1C1E);box-shadow:0 1px 3px rgba(0,0,0,.12);}
:root[data-theme="dark"] .v563-seg-b.is-on{background:#3A3A3C;color:#fff;box-shadow:none;}
.v563-sub{margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:-.02em;line-height:1.45;color:var(--v545-dim,#636366);word-break:keep-all;}
.v563-gutabs{display:flex;gap:6px;overflow-x:auto;margin:0 -2px 8px;padding:0 2px 2px;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;}
.v563-gutabs::-webkit-scrollbar{display:none;}
.v563-gutab{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;min-height:36px;padding:0 12px;border:0;border-radius:999px;background:var(--v545-chip-bg,#F2F2F7);color:var(--v545-chip-fg,#3A3A3C);font-family:inherit;font-size:12.5px;font-weight:800;letter-spacing:-.02em;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent;}
.v563-gutab.is-on{background:var(--v545-chip-on-bg,#3468D1);color:var(--v545-chip-on-fg,#fff);}
.v563-mapwrap{position:relative;margin:0 0 8px;border-radius:14px;overflow:hidden;background:linear-gradient(180deg,var(--v563-water-1,#F1F4F8) 0%,var(--v563-water-2,#E7ECF3) 100%);box-shadow:inset 0 0 0 .5px rgba(28,32,38,.06);}
.v563-svg{display:block;width:100%;height:auto;touch-action:manipulation;-webkit-user-select:none;user-select:none;}
.v563-d{cursor:pointer;stroke:var(--v563-sep,#fff);stroke-width:.5px;stroke-linejoin:round;vector-effect:non-scaling-stroke;transition:fill .18s ease;-webkit-tap-highlight-color:transparent;}
.v563-d.is-sel{stroke:var(--v563-ring,#1C1C1E);stroke-width:1.8px;filter:drop-shadow(0 1px 2.5px rgba(0,0,0,.26));}
:root[data-theme="dark"] .v563-d.is-sel{filter:drop-shadow(0 2px 6px rgba(0,0,0,.55));}
.v563-gu{fill:none;stroke:var(--v563-gu,rgba(28,32,38,.26));stroke-width:1.2px;stroke-linejoin:round;vector-effect:non-scaling-stroke;pointer-events:none;}
.v563-lb{pointer-events:none;font-family:inherit;letter-spacing:-.03em;text-anchor:middle;}
.v563-zoombar{position:absolute;left:8px;top:8px;z-index:2;display:inline-flex;align-items:center;min-height:34px;padding:0 12px;border:.5px solid rgba(60,60,67,.14);border-radius:999px;background:rgba(255,255,255,.72);color:#1C1C1E;font-family:inherit;font-size:12px;font-weight:700;letter-spacing:-.02em;box-shadow:0 1px 2px rgba(0,0,0,.06),0 6px 18px rgba(0,0,0,.08);cursor:pointer;-webkit-tap-highlight-color:transparent;backdrop-filter:saturate(180%) blur(18px);-webkit-backdrop-filter:saturate(180%) blur(18px);}
.v563-zoombar[hidden]{display:none;}
:root[data-theme="dark"] .v563-zoombar{background:rgba(28,28,30,.66);color:#F5F5F7;border-color:rgba(255,255,255,.12);box-shadow:0 1px 2px rgba(0,0,0,.4),0 8px 22px rgba(0,0,0,.35);}
.v563-info{margin:0 0 8px;padding:10px 11px 11px;border-radius:14px;background:var(--v563-info-bg,rgba(244,245,247,.72));border:.5px solid var(--v563-info-bd,rgba(60,60,67,.08));box-shadow:0 1px 1px rgba(0,0,0,.02);backdrop-filter:saturate(180%) blur(16px);-webkit-backdrop-filter:saturate(180%) blur(16px);}
.v563-if-h{display:flex;align-items:baseline;gap:6px;min-width:0;}
.v563-if-h b{font-size:15px;font-weight:900;letter-spacing:-.03em;line-height:1.25;color:var(--v545-ink,#1C1C1E);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.v563-if-h span{font-size:11.5px;font-weight:700;letter-spacing:-.01em;line-height:1.3;color:var(--v545-dim,#636366);white-space:nowrap;}
.v563-if-row{display:flex;gap:6px;margin:7px 0 0;}
.v563-if-c{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:1px;padding:7px 9px 7px;border-radius:11px;background:var(--v563-tile,#fff);border:.5px solid var(--v563-tile-bd,rgba(60,60,67,.06));box-shadow:0 1px 2px rgba(0,0,0,.03);}
.v563-if-c i{font-style:normal;font-size:11px;font-weight:800;letter-spacing:-.01em;line-height:1.25;color:var(--v545-dim,#636366);}
.v563-if-c b{font-size:16px;font-weight:900;letter-spacing:-.035em;line-height:1.25;color:var(--v545-ink,#1C1C1E);font-variant-numeric:tabular-nums;white-space:nowrap;}
.v563-if-c b.is-up{color:#B4554A;}
.v563-if-c b.is-dn{color:#3F6399;}
.v563-if-c b.is-na{font-size:12.5px;font-weight:800;color:var(--v545-dim,#636366);}
:root[data-theme="dark"] .v563-if-c b.is-up{color:#E8A091;}
:root[data-theme="dark"] .v563-if-c b.is-dn{color:#8FB3DF;}
.v563-if-c em{font-style:normal;font-size:10.5px;font-weight:700;letter-spacing:-.01em;line-height:1.3;color:var(--v545-dim,#636366);white-space:nowrap;font-variant-numeric:tabular-nums;}
.v563-if-n{margin:7px 0 0;font-size:11px;font-weight:700;letter-spacing:-.01em;line-height:1.45;color:var(--v545-dim,#636366);word-break:keep-all;}
.v563-if-n b{font-weight:900;color:var(--v545-sub,#48484A);}
.v563-legend{margin:2px 0 0;}
.v563-lg-bar{display:grid;grid-template-columns:repeat(7,1fr);height:7px;border-radius:999px;gap:3px;}
.v563-lg-bar i{display:block;height:7px;border-radius:999px;}
.v563-lg-lab{display:grid;grid-template-columns:repeat(7,1fr);margin-top:5px;}
.v563-lg-lab span{font-size:11px;font-weight:600;letter-spacing:-.045em;line-height:1.15;color:#7C7C82;text-align:center;white-space:nowrap;font-variant-numeric:tabular-nums;transform:scale(.85);transform-origin:center top;}
:root[data-theme="dark"] .v563-lg-lab span{color:#98989F;}
.v563-note{margin:7px 0 0;font-size:11.5px;font-weight:700;letter-spacing:-.01em;line-height:1.45;color:var(--v545-dim,#636366);word-break:keep-all;}
.v563-note b{font-weight:900;color:var(--v545-sub,#48484A);}
.v563-src{margin:6px 0 2px;padding-top:7px;border-top:1px solid var(--v545-line,rgba(60,60,67,.10));font-size:11px;font-weight:600;letter-spacing:-.01em;line-height:1.5;color:var(--v545-dim,#636366);word-break:keep-all;}
.v563-wait{padding:10px 0 8px;font-size:12.5px;font-weight:700;line-height:1.5;color:var(--v545-dim,#636366);}
@media (max-width:385px){
  .v563-sec .v545-sh-t{font-size:15.5px;letter-spacing:-.045em;}
  .v563-seg-b{padding:0 10px;font-size:12px;}
  .v563-if-c b{font-size:15px;}
}
@media (prefers-reduced-motion:reduce){.v563-d{transition:none;}}
`;

  function injectCss() {
    if ($('sg5V563Css')) return;
    var st = D.createElement('style');
    st.id = 'sg5V563Css';
    st.textContent = CSS;
    (D.head || D.documentElement).appendChild(st);
  }

  /* ── 값 표기 ─────────────────────────────────────────────────────────── */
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
  function fillOf(v) {
    var i = bucketIdx(v);
    var dark = isDark();
    if (i < 0) return dark ? NEU_D : NEU_L;
    return (dark ? COL_D : COL_L)[i];
  }
  function clsOf(v) {
    if (v == null || !isFinite(v)) return 'is-na';
    if (v > 0) return 'is-up';
    if (v < 0) return 'is-dn';
    return '';
  }
  function dongBy(cd) { return rateByCd[cd] || null; }

  /* ── 껍데기 ─────────────────────────────────────────────────────────── */
  function shellHtml() {
    return '' +
      '<div class="v563-sh"><span class="v545-sh-t v545-sh-static" id="v563MapT" role="heading" aria-level="2">부산 동별 매매·전세 변동률</span>' +
        '<div class="v563-seg" role="group" aria-label="지도 색 기준 지표">' +
          '<button type="button" class="v563-seg-b is-on" data-v563-metric="sale" aria-pressed="true">매매</button>' +
          '<button type="button" class="v563-seg-b" data-v563-metric="jeonse" aria-pressed="false">전세</button>' +
        '</div></div>' +
      '<p class="v563-sub" id="v563MapSub">불러오는 중…</p>' +
      '<div class="v563-gutabs" id="v563GuChips" role="group" aria-label="구·군 선택"></div>' +
      '<div class="v563-mapwrap" id="v563MapWrap">' +
        '<button type="button" class="v563-zoombar" id="v563ZoomOut" hidden aria-label="부산 전체 지도로 돌아가기">‹ 부산 전체 보기</button>' +
        '<div id="v563SvgHost"><div class="v563-wait" style="padding:26px 14px;">부산 지도를 불러오는 중…</div></div>' +
      '</div>' +
      '<div class="v563-info" id="v563Info" aria-live="polite"></div>' +
      '<div class="v563-legend" aria-hidden="true">' +
        '<div class="v563-lg-bar" id="v563LgBar"></div>' +
        '<div class="v563-lg-lab">' + LG_LAB.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</div>' +
      '</div>' +
      '<p class="v563-note" id="v563Note"></p>' +
      '<p class="v563-src" id="v563MapSrc"></p>';
  }

  function ensureSection() {
    if ($('v563DongMap')) return;
    var pane = $('pane-home');
    if (!pane) return;
    var s = D.createElement('section');
    s.className = 'section v545-sec v563-sec';
    s.id = 'v563DongMap';
    s.setAttribute('aria-labelledby', 'v563MapT');
    s.innerHTML = shellHtml();
    pane.appendChild(s);
  }

  function buildChips() {
    var host = $('v563GuChips');
    if (!host || !ST.geo || host.__v563built) return;
    host.__v563built = 1;
    var h = '<button type="button" class="v563-gutab' + (ST.gu ? '' : ' is-on') + '" data-v563-gu-chip="" aria-pressed="' + (ST.gu ? 'false' : 'true') + '">부산 전체</button>';
    (ST.geo.gus || []).forEach(function (g) {
      h += '<button type="button" class="v563-gutab" data-v563-gu-chip="' + esc(g.g) + '" aria-pressed="false">' + esc(g.g) + '</button>';
    });
    host.innerHTML = h;
  }

  function buildMap() {
    var host = $('v563SvgHost');
    if (!host || !ST.geo) return;
    var v = VB.full;
    var paths = (ST.geo.dongs || []).map(function (d) {
      return '<path class="v563-d" data-cd="' + esc(d.cd) + '" data-g="' + esc(d.g) + '" d="' + d.path + '"/>';
    }).join('');
    var gus = (ST.geo.gus || []).map(function (g) {
      return '<path class="v563-gu" d="' + g.path + '"/>';
    }).join('');
    host.innerHTML = '<svg id="v563MapSvg" class="v563-svg" viewBox="' + v.join(' ') + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="부산광역시 법정동별 매매·전세 변동률 지도 — 구·군을 눌러 확대">' +
      '<g id="v563Dongs">' + paths + '</g>' +
      '<g id="v563GuLines">' + gus + '</g>' +
      '<g id="v563Labels"></g>' +
      '</svg>';
    ST.built = true;
  }

  /* ── viewBox: 구·군 확대는 전체 지도와 같은 가로세로 비율로 맞춰 높이가 안 흔들리게 ── */
  function padView(bb, aspect, pad) {
    var x0 = bb[0], y0 = bb[1], x1 = bb[2], y1 = bb[3];
    var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    var w = (x1 - x0) * (1 + pad), h = (y1 - y0) * (1 + pad);
    if (w / h < aspect) w = h * aspect; else h = w / aspect;
    return [cx - w / 2, cy - h / 2, w, h];
  }

  function viewFor() {
    if (!ST.gu || !guBy[ST.gu]) return VB.full;
    var aspect = VB.full[2] / VB.full[3];
    return padView(guBy[ST.gu].bb, aspect, 0.10);
  }

  function applyView() {
    var svg = $('v563MapSvg');
    if (!svg) return;
    VB.cur = viewFor();
    svg.setAttribute('viewBox', VB.cur.map(function (n) { return Math.round(n * 100) / 100; }).join(' '));
  }

  /* ── 라벨 (겹침 방지) ─────────────────────────────────────────────── */
  function textW(s, fs) {
    var w = 0;
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (/[가-힣]/.test(ch)) w += fs * 0.97;
      else if (/[0-9]/.test(ch)) w += fs * 0.58;
      else if (ch === '%' || ch === '.' || ch === '+' || ch === '−' || ch === '-' || ch === '~') w += fs * 0.56;
      else if (ch === ' ') w += fs * 0.3;
      else w += fs * 0.55;
    }
    return w;
  }
  function overlaps(list, x0, y0, x1, y1) {
    for (var i = 0; i < list.length; i += 4) {
      if (x0 < list[i + 2] && x1 > list[i] && y0 < list[i + 3] && y1 > list[i + 1]) return true;
    }
    return false;
  }
  function haloAttrs(dark, fs) {
    return ' fill="' + (dark ? '#F5F5F7' : '#1C1C1E') + '" stroke="' + (dark ? '#0B0E12' : '#FFFFFF') +
      '" stroke-opacity="' + (dark ? '.90' : '.92') + '" stroke-width="' + (fs * 0.24).toFixed(2) +
      '" stroke-linejoin="round" paint-order="stroke"';
  }

  function paintLabels() {
    var g = $('v563Labels'), svg = $('v563MapSvg');
    if (!g || !svg || !ST.geo) return;
    var rw = svg.getBoundingClientRect().width || 320;
    var vb = VB.cur;
    var u = vb[2] / rw;                 /* 1px 에 해당하는 사용자 좌표 */
    var dark = isDark();
    var placed = [];
    var out = '';
    var padEdge = 2 * u;

    if (!ST.gu) {
      /* 부산 전체 — 구·군 이름만(큰 구부터 놓고 겹치는 라벨은 생략) */
      var fs = Math.max(9.5, Math.min(11.5, 10.6)) * u;
      var items = (ST.geo.gus || []).slice().sort(function (a, b) { return b.a - a.a; });
      items.forEach(function (it) {
        var t = it.g;
        var w = textW(t, fs) + 5 * u, h = fs + 3 * u;
        var x0 = it.cx - w / 2, y0 = it.cy - h / 2, x1 = it.cx + w / 2, y1 = it.cy + h / 2;
        if (x0 < vb[0] + padEdge || x1 > vb[0] + vb[2] - padEdge || y0 < vb[1] + padEdge || y1 > vb[1] + vb[3] - padEdge) return;
        if (overlaps(placed, x0, y0, x1, y1)) return;
        placed.push(x0, y0, x1, y1);
        out += '<text class="v563-lb" x="' + it.cx.toFixed(1) + '" y="' + (it.cy + fs * 0.02).toFixed(1) +
          '" font-size="' + fs.toFixed(2) + '" font-weight="700" dominant-baseline="central"' + haloAttrs(dark, fs) + '>' + esc(t) + '</text>';
      });
      g.innerHTML = out;
      return;
    }

    /* 구·군 확대 — 동 이름 + 변동률% (큰 동부터, 겹치면 생략) */
    var mine = (ST.geo.dongs || []).filter(function (d) { return d.g === ST.gu; });
    mine.sort(function (a, b) { return b.a - a.a; });
    var fsN = 10 * u, fsP = 8.6 * u;
    var mEdge = 1.5 * u;
    mine.forEach(function (d) {
      var r = rateByCd[d.cd] || {};
      var val = ST.metric === 'jeonse' ? r.jeonse : r.sale;
      var pct = fmtPct(val);
      var wn = textW(d.n, fsN), wp = textW(pct, fsP);
      var w = Math.max(wn, wp) + 4 * u;
      var h = fsN * 1.12 + fsP * 1.06 + 3 * u;
      var cx = d.cx, cy = d.cy;
      var x0 = cx - w / 2, y0 = cy - h / 2, x1 = cx + w / 2, y1 = cy + h / 2;
      if (x0 < vb[0] + mEdge || x1 > vb[0] + vb[2] - mEdge || y0 < vb[1] + mEdge || y1 > vb[1] + vb[3] - mEdge) return;
      if (overlaps(placed, x0, y0, x1, y1)) return;
      placed.push(x0, y0, x1, y1);
      var yN = cy - fsP * 0.52;
      var yP = yN + fsN * 0.5 + fsP * 0.55 + 1.5 * u;
      out += '<text class="v563-lb" x="' + cx.toFixed(1) + '" y="' + yN.toFixed(1) + '" font-size="' + fsN.toFixed(2) +
        '" font-weight="700" dominant-baseline="central"' + haloAttrs(dark, fsN) + '>' + esc(d.n) + '</text>';
      out += '<text class="v563-lb" x="' + cx.toFixed(1) + '" y="' + yP.toFixed(1) + '" font-size="' + fsP.toFixed(2) +
        '" font-weight="600" dominant-baseline="central"' + haloAttrs(dark, fsP) + '>' + esc(pct) + '</text>';
    });
    g.innerHTML = out;
  }

  /* ── 지도 칠하기 ───────────────────────────────────────────────────── */
  function paintMap() {
    var svg = $('v563MapSvg');
    if (!svg || !ST.geo) return;
    var dark = isDark();
    var sel = null;
    qsa('.v563-d', svg).forEach(function (p) {
      var cd = p.getAttribute('data-cd');
      var r = rateByCd[cd];
      var v = r ? (ST.metric === 'jeonse' ? r.jeonse : r.sale) : null;
      var f = fillOf(v);
      if (p.getAttribute('fill') !== f) p.setAttribute('fill', f);
      var on = cd === ST.cd;
      p.classList.toggle('is-sel', on);
      if (on) sel = p;
    });
    /* 선택 동을 맨 위로 */
    if (sel && sel.parentNode && sel.parentNode.lastElementChild !== sel) sel.parentNode.appendChild(sel);
    applyView();
    paintLabels();
    /* 범례 막대 색 */
    var bar = $('v563LgBar');
    if (bar) {
      var cols = dark ? COL_D : COL_L;
      var h = '';
      for (var i = 0; i < 7; i++) h += '<i style="background:' + cols[i] + '"></i>';
      if (bar.__v563sig !== h) { bar.__v563sig = h; bar.innerHTML = h; }
    }
    /* 구·군 칩 상태 */
    qsa('#v563GuChips .v563-gutab').forEach(function (b) {
      var on = (b.getAttribute('data-v563-gu-chip') || '') === ST.gu;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    /* 토글 상태 */
    qsa('#v563DongMap [data-v563-metric]').forEach(function (b) {
      var on = b.getAttribute('data-v563-metric') === ST.metric;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    /* 확대 복귀 버튼 */
    var zb = $('v563ZoomOut');
    if (zb) zb.hidden = !ST.gu;
    /* 머리말 */
    var sub = $('v563MapSub');
    if (sub && ST.rates) {
      var R = ST.rates;
      sub.textContent = '국토부 실거래 · 직전 6개월(' + dot(R.early.from) + '~' + dot(R.early.to) + ') → 최근 6개월(' +
        dot(R.late.from) + '~' + dot(R.late.to) + ') 평당가 등락률 · ' + dot(R.asOf) + ' 기준';
    }
    var note = $('v563Note');
    if (note) {
      note.innerHTML = '지도 색 = <b>' + (ST.metric === 'jeonse' ? '전세' : '매매') + '</b> 변동률(단지·평형대별 평당가 중위값 등락률을 거래 건수로 가중평균). ' +
        '구·군을 누르면 확대되고, 동을 누르면 값과 표본이 아래 카드에 뜨며 아래 ‘대표 아파트 신고가’도 그 구·군만 보입니다. ' +
        '<b>부산 전체 보기</b>로 전체 지도로 돌아갑니다.';
    }
    var src = $('v563MapSrc');
    if (src && ST.rates && !src.__v563done) {
      src.__v563done = 1;
      var c = ST.rates.counts || {};
      src.textContent = '출처 · ' + (ST.rates.source || '국토교통부 실거래가 공개시스템') + '. ' +
        '동 경계 · 국가공간정보포털(V-World) 행정구역 경계(2023-07-29) 법정동 가공본(KnellBalm/kr-admin-geojson) — 부산 법정동 ' +
        (c.dongs || 192) + '개, 1ha 미만 섬 조각 제외. ' +
        '동 값 = 법정동 이름 1:1 매칭(기장군 리는 소속 읍·면으로 묶음), 단지×전용면적 구간 묶음마다 직전·최근 기간 각 ' +
        ((ST.rates.rule && ST.rates.rule.minBlock) || 3) + '건 이상일 때 두 기간 평당가(전용면적 기준) 중위값 등락률을 최근 거래 건수로 가중평균. ' +
        '표본이 모자란 동은 회색(—) — 매매 ' + (c.saleDongs || 0) + '개 동 산출 · ' + (c.saleNoData || 0) + '개 동 표본 부족, 전세 ' +
        (c.jeonseDongs || 0) + '개 동 산출 · ' + (c.jeonseNoData || 0) + '개 동 표본 부족.';
    }
  }

  /* ── 정보 카드 ─────────────────────────────────────────────────────── */
  function infoHtml() {
    var r = ST.rates;
    if (!r) return '<div class="v563-wait">동별 변동률을 불러오는 중…</div>';
    var d = ST.cd ? dongBy(ST.cd) : null;
    if (d) {
      var sale = d.sale, je = d.jeonse;
      var sTxt = fmtPct(sale), jTxt = fmtPct(je);
      var sSamp = d.sN ? ('최근 1년 ' + d.sN + '건' + (sale != null && d.sB ? ' · 묶음 ' + d.sB + '개' : '')) : '거래 없음';
      var jSamp = d.jN ? ('최근 1년 ' + d.jN + '건' + (je != null && d.jB ? ' · 묶음 ' + d.jB + '개' : '')) : '거래 없음';
      return '' +
        '<div class="v563-if-h"><b>' + esc(d.n) + '</b><span>' + esc(d.g) + ' · 법정동' + (ST.metric === 'jeonse' ? ' · 전세 색 기준' : ' · 매매 색 기준') + '</span></div>' +
        '<div class="v563-if-row">' +
          '<div class="v563-if-c"><i>매매</i><b class="' + clsOf(sale) + '">' + (sale == null ? (d.sN ? '표본 부족' : '거래 없음') : esc(sTxt)) + '</b><em>' + esc(sSamp) + '</em></div>' +
          '<div class="v563-if-c"><i>전세</i><b class="' + clsOf(je) + '">' + (je == null ? (d.jN ? '표본 부족' : '거래 없음') : esc(jTxt)) + '</b><em>' + esc(jSamp) + '</em></div>' +
        '</div>' +
        '<p class="v563-if-n">' + esc(d.n) + ' 실거래 ' + esc(d.sN + '건') + '(매매)·' + esc(d.jN + '건') + '(전세) 중 직전 6개월·최근 6개월 모두 <b>' +
        ((r.rule && r.rule.minBlock) || 3) + '건 이상</b>인 단지·평형대 묶음만 등락률을 계산해 최근 거래 건수로 가중평균했습니다.' +
        (sale == null || je == null ? ' 조건을 채운 묶음이 없는 쪽은 수치를 만들지 않고 회색(—)으로 둡니다.' : '') + '</p>';
    }
    if (ST.gu) {
      var gs = guRate[ST.gu] || {};
      var sale2 = gs.sale, je2 = gs.jeonse;
      return '' +
        '<div class="v563-if-h"><b>' + esc(ST.gu) + '</b><span>구·군 전체 요약 · 동을 눌러 상세 보기</span></div>' +
        '<div class="v563-if-row">' +
          '<div class="v563-if-c"><i>매매</i><b class="' + clsOf(sale2) + '">' + (sale2 == null ? '표본 부족' : esc(fmtPct(sale2))) + '</b><em>' + (gs.saleN ? esc('대표 단지 거래 ' + gs.saleN + '건') : '&nbsp;') + '</em></div>' +
          '<div class="v563-if-c"><i>전세</i><b class="' + clsOf(je2) + '">' + (je2 == null ? '표본 부족' : esc(fmtPct(je2))) + '</b><em>' + (gs.jeonseN ? esc('전세 거래 ' + gs.jeonseN + '건') : '&nbsp;') + '</em></div>' +
        '</div>' +
        '<p class="v563-if-n">' + esc(ST.gu) + ' 구·군 값은 대표 단지(거래 상위 12~18곳) 기준 구·군 변동률입니다. 지도에서 동을 누르면 그 법정동의 동별 값과 표본을 보여 줍니다.</p>';
    }
    var c = r.counts || {};
    return '' +
      '<div class="v563-if-h"><b>부산 전체</b><span>법정동 ' + esc(c.dongs || (ST.geo ? ST.geo.count.dongs : 192)) + '개</span></div>' +
      '<p class="v563-if-n" style="margin-top:4px;">지도에서 구·군이나 동을 누르면 그 구·군으로 확대됩니다. 동을 누르면 동명·매매%·전세%·표본 거래 건수가 여기에 뜹니다. ' +
      '매매 변동률은 법정동 <b>' + esc(c.saleDongs || 0) + '개</b>, 전세는 <b>' + esc(c.jeonseDongs || 0) + '개</b> 동에서 산출됐고 나머지는 표본 부족(회색)입니다.</p>';
  }
  function paintInfo() {
    var host = $('v563Info');
    if (!host) return;
    var h = infoHtml();
    if (host.__v563sig === h) return;
    host.__v563sig = h;
    host.innerHTML = h;
  }

  /* ── v562 대표 아파트 신고가 필터 연동 ───────────────────────────── */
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
      if (ST.cd && (!dongBy(ST.cd) || dongBy(ST.cd).g !== ST.gu)) ST.cd = '';
      VB.cur = viewFor();
      var svg = $('v563MapSvg');
      if (svg) svg.setAttribute('viewBox', VB.cur.map(function (n) { return Math.round(n * 100) / 100; }).join(' '));
      paintMap(); paintInfo();
    };
    if (ST.gu) syncHigh();
  }

  /* ── 데이터 ─────────────────────────────────────────────────────────── */
  function loadJson(url) {
    return fetch(url, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('http_' + r.status);
      return r.json();
    });
  }
  function loadData() {
    if (ST.loading || (ST.geo && ST.rates)) return;
    if (Date.now() < ST.retryAt) return;
    ST.loading = true;
    var left = (ST.geo ? 0 : 1) + (ST.rates ? 0 : 1);
    function done() { left--; if (left <= 0) ST.loading = false; }
    if (!ST.geo) {
      loadJson('data/busan-dong-geo.json?v=5630').then(function (j) {
        ST.geo = j; ST.geoErr = false; done();
        byCd = {}; guBy = {};
        (j.dongs || []).forEach(function (d) { byCd[d.cd] = d; });
        (j.gus || []).forEach(function (g) { guBy[g.g] = g; if (g.bb && g.bb.length === 4 && g.bb[2] > 0) { /* noop */ } });
        VB.full = (j.view && j.view.length === 4 && j.view[2] > 0) ? j.view.slice() : [0, 0, 100, 100];
        VB.cur = VB.full.slice();
        buildChips();
      }).catch(function () { ST.geoErr = true; done(); ST.retryAt = Date.now() + 8000; });
    }
    if (!ST.rates) {
      loadJson('data/busan-dong-rates.json?v=5630').then(function (j) {
        ST.rates = j; ST.ratesErr = false; done();
        rateByCd = {}; guRate = {};
        (j.dongs || []).forEach(function (d) { rateByCd[d.cd] = d; });
        (j.gu || []).forEach(function (g) { guRate[g.g] = g; });
      }).catch(function () { ST.ratesErr = true; done(); ST.retryAt = Date.now() + 8000; });
    }
  }

  /* ── 그리기 총괄 ───────────────────────────────────────────────────── */
  function ready() {
    var sec = $('v563DongMap');
    if (!sec) return;
    if (!ST.geo || !ST.rates) {
      var host = $('v563SvgHost');
      if (host && (ST.geoErr || ST.ratesErr) && !ST.built) {
        host.innerHTML = '<div class="v563-wait" style="padding:26px 14px;">지도 또는 동별 변동률을 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.</div>';
      }
      var sub0 = $('v563MapSub');
      if (sub0 && (ST.geoErr || ST.ratesErr)) sub0.textContent = '불러오지 못했습니다 — 잠시 뒤 자동으로 다시 시도합니다.';
      return;
    }
    if (!ST.built) buildMap();
    if (!byCd[ST.cd]) ST.cd = '';
    if (ST.gu && !guBy[ST.gu]) ST.gu = '';
    if (!ST.boundHigh) bindHigh();
    var svg = $('v563MapSvg');
    var rw = svg ? Math.round(svg.getBoundingClientRect().width) : 0;
    var sig = [ST.metric, ST.gu, ST.cd, isDark() ? 1 : 0, rw].join('|');
    if (sig !== ST.sig) {
      ST.sig = sig;
      /* 선택 동을 바꿀 때는 지도 전체를 다시 칠하기 전에 viewBox를 먼저 맞춘다 */
      applyView();
      paintMap();
    }
    paintInfo();
  }

  function tick() {
    injectCss();
    ensureSection();
    loadData();
    ready();
  }

  /* ── 동작 ───────────────────────────────────────────────────────────── */
  function selectGu(gu) {
    ST.gu = gu || '';
    if (!ST.gu) ST.cd = '';
    else if (ST.cd && (!rateByCd[ST.cd] || rateByCd[ST.cd].g !== ST.gu)) ST.cd = '';
    VB.cur = viewFor();
    var svg = $('v563MapSvg');
    if (svg) svg.setAttribute('viewBox', VB.cur.map(function (n) { return Math.round(n * 100) / 100; }).join(' '));
    syncHigh();
    ST.sig = '';
    paintMap();
    paintInfo();
  }

  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (!t.closest('#v563DongMap')) return;
    var seg = t.closest('[data-v563-metric]');
    if (seg) {
      e.preventDefault();
      var m = seg.getAttribute('data-v563-metric');
      if (m && m !== ST.metric) {
        ST.metric = m; ST.sig = '';
        paintMap(); paintInfo();
      }
      return;
    }
    var chip = t.closest('[data-v563-gu-chip]');
    if (chip) {
      e.preventDefault();
      selectGu(chip.getAttribute('data-v563-gu-chip') || '');
      return;
    }
    if (t.closest('#v563ZoomOut')) {
      e.preventDefault();
      selectGu('');
      return;
    }
    var dpath = t.closest('.v563-d');
    if (dpath) {
      e.preventDefault();
      var cd = dpath.getAttribute('data-cd') || '';
      var gu = dpath.getAttribute('data-g') || '';
      if (!cd) return;
      if (!ST.gu) {
        /* 전체 지도에서 동을 누르면 그 구·군으로 확대 + 그 동 선택 */
        ST.gu = gu; ST.cd = cd;
        VB.cur = viewFor();
        var svg = $('v563MapSvg');
        if (svg) svg.setAttribute('viewBox', VB.cur.map(function (n) { return Math.round(n * 100) / 100; }).join(' '));
        syncHigh();
        ST.sig = '';
        paintMap(); paintInfo();
      } else {
        ST.cd = (ST.cd === cd) ? '' : cd;
        ST.sig = '';
        paintMap(); paintInfo();
      }
      return;
    }
    if (t.closest('#v563MapSvg')) {
      /* 빈 바다를 누르면 선택 해제(확대는 유지) */
      if (ST.cd) { ST.cd = ''; ST.sig = ''; paintMap(); paintInfo(); }
      return;
    }
  }, false);

  /* ── 시작 ───────────────────────────────────────────────────────────── */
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
    if (W.ResizeObserver) {
      try {
        var host = $('v563SvgHost');
        if (host) new W.ResizeObserver(function () { tick(); }).observe(host);
      } catch (e) {}
    }
    D.addEventListener('visibilitychange', function () { if (!D.hidden) tick(); });
    W.addEventListener('online', function () { ST.retryAt = 0; tick(); });
    W.addEventListener('resize', function () { ST.sig = ''; tick(); });
    setInterval(function () { if (!D.hidden) tick(); }, 15000);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
})();
