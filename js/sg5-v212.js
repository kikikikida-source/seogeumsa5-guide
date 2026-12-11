/* ═══════════════════════════════════════════════════════════════════════════
   v212 · 고도화 1차 배치 (추천 5종)
   ───────────────────────────────────────────────────────────────────────────
   ① 관리처분 인가 예상 시점 — 부산 378곳의 실제 '단계 통과 기간' 분포로 범위를 보여 준다
   ⑨ iOS 대형 타이틀 — 탭 이름이 크게 서 있다가 스크롤하면 상단 헤더로 접힌다
   ⑫ 긴 설명 3줄 접기 — 3줄을 넘는 설명문은 '더보기'로 펼치고, 펼친 상태를 기억한다
   ⑪ 시트 3단 스냅 — 지도 레이어·구역 상세 시트가 peek·half·full에 붙고, 그랩바 탭으로 순환
   ⑦ 이어서 하기 — 최근에 연 섹션 3개를 홈 상단 칩으로 남긴다 (지우기 포함)

   · 새 api/*.js 파일은 만들지 않는다(Vercel Hobby 12개 제한).
   · 기존 기능(상단바 반투명 v192, 당겨서 새로고침 v201~206, 32개 메뉴, 큰손 모드,
     다크 리퀴드 글래스, 시트 끌어 닫기 v199)은 건드리지 않는다.
   · 이 모듈은 '없으면 만들고, 있으면 그대로 두는' 방식으로만 화면을 손본다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v212) return;
  window.__sg5v212 = 1;

  var V = 'v212';

  /* ── 작은 도구들 ──────────────────────────────────────────────────────── */
  function $(s, r) { try { return (r || document).querySelector(s); } catch (e) { return null; } }
  function $$(s, r) { try { return Array.prototype.slice.call((r || document).querySelectorAll(s)); } catch (e) { return []; } }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function clamp(n, a, b) { return n < a ? a : (n > b ? b : n); }
  function reduced() { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function mmdd(d) { return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()); }

  var toastEl = null, toastT = 0;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.id = 'sg5v212Toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2400);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     0. 스타일 — 이 파일 하나로 끝나도록 CSS도 여기서 넣는다
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* ── ⑦ 이어서 하기 ────────────────────────────────────────────────── */
    '.sg5-rc{margin:2px 0 14px;padding:11px 13px 12px;border-radius:20px;',
    '  background:var(--ap-tile-2,#F5F7FA);border:1px solid var(--ap-hair,rgba(17,24,39,.07));}',
    '.sg5-rc[hidden]{display:none!important;}',
    '.sg5-rc-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:9px;}',
    '.sg5-rc-h span{font-size:.6rem;font-weight:800;letter-spacing:.12em;color:var(--ap-dim-2,#A1A1A6);}',
    '.sg5-rc-x{border:0;background:transparent;color:var(--ap-dim,#86868B);font-family:inherit;',
    '  font-size:.64rem;font-weight:700;letter-spacing:-.01em;padding:5px 2px;cursor:pointer;}',
    '.sg5-rc-x:active{opacity:.55;}',
    '.sg5-rc-row{display:flex;gap:7px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;',
    '  -webkit-overflow-scrolling:touch;padding-bottom:1px;}',
    '.sg5-rc-row::-webkit-scrollbar{display:none;}',
    '.sg5-rc-chip{flex:0 0 auto;display:inline-flex;align-items:center;gap:6px;max-width:74vw;',
    '  padding:9px 12px;border-radius:999px;border:1px solid var(--ap-hair,rgba(17,24,39,.08));',
    '  background:var(--ap-tile,#fff);color:var(--ap-ink,#1D1D1F);font-family:inherit;font-size:.74rem;',
    '  font-weight:700;letter-spacing:-.02em;white-space:nowrap;cursor:pointer;',
    '  box-shadow:0 1px 2px rgba(17,24,39,.04);transition:transform 160ms var(--ap-ease,cubic-bezier(.22,1,.36,1));}',
    '.sg5-rc-chip b{font-weight:700;overflow:hidden;text-overflow:ellipsis;}',
    '.sg5-rc-chip em{font-style:normal;color:var(--ap-dim-2,#A1A1A6);font-size:.82rem;line-height:1;margin-top:-1px;}',
    '.sg5-rc-chip:active{transform:scale(.97);}',

    /* ── ⑨ iOS 대형 타이틀 ────────────────────────────────────────────── */
    '#sg5V212LargeTitle{display:block;margin:0;padding:5px 2px 9px;transform-origin:0 70%;',
    '  will-change:transform,opacity;}',
    '#sg5V212LargeTitle .t{display:block;font-size:clamp(25px,7.6vw,31px);font-weight:800;',
    '  letter-spacing:-.042em;line-height:1.12;color:var(--ap-ink,#1D1D1F);word-break:keep-all;}',
    'html[data-theme="dark"] #sg5V212LargeTitle .t{color:var(--ap-ink,#F5F5F7);}',
    '#sg5V212LargeTitle.is-swap .t{animation:sg5LtIn 260ms cubic-bezier(.22,1,.36,1) both;}',
    '@keyframes sg5LtIn{from{opacity:.25;transform:translate3d(6px,0,0);}to{opacity:1;transform:none;}}',
    'body.sg5-ptr-shift #sg5V212LargeTitle{transform:translate3d(0,var(--sg5-ptr-y,0px),0);}',
    'body.sg5-ptr-drag #sg5V212LargeTitle{transition:none!important;}',
    '#sg5V212Crumb{display:inline-block;margin-left:8px;vertical-align:3px;font-size:11px;',
    '  font-weight:700;letter-spacing:-.005em;color:rgba(255,255,255,.92);opacity:0;',
    '  transform:translate3d(0,4px,0);pointer-events:none;',
    '  transition:opacity 240ms cubic-bezier(.32,.72,0,1),transform 240ms cubic-bezier(.32,.72,0,1);}',
    'body.sg5-lt-collapsed #sg5V212Crumb{opacity:1;transform:none;}',
    '@media (prefers-reduced-motion:reduce){#sg5V212Crumb{transition:none;}}',

    /* ── ⑫ 3줄 접기 ───────────────────────────────────────────────────── */
    'html:root[data-theme] .ios-desc{-webkit-line-clamp:3!important;}',
    'html:root[data-theme] .sg5-clamp3{display:-webkit-box!important;-webkit-box-orient:vertical;',
    '  -webkit-line-clamp:3;overflow:hidden;}',
    'html:root[data-theme] .sg5-clamp3.is-open{display:block!important;-webkit-line-clamp:unset;overflow:visible;}',
    '.sg5-more{display:inline-flex;align-items:center;gap:2px;margin:-2px 0 10px;padding:7px 0;',
    '  border:0;background:transparent;color:var(--ap-blue,#0071E3);font-family:inherit;',
    '  font-size:.72rem;font-weight:700;letter-spacing:-.01em;cursor:pointer;}',
    '.sg5-more::after{content:"›";display:inline-block;font-size:.86rem;line-height:1;',
    '  transform:rotate(90deg);transition:transform 220ms cubic-bezier(.32,.72,0,1);}',
    '.sg5-more[aria-expanded="true"]::after{transform:rotate(-90deg);}',
    '.sg5-more:active{opacity:.55;}',

    /* ── ① 관리처분 인가 예상 시점 ────────────────────────────────────── */
    '.sg5-mw .ap-h2{font-size:1.18rem!important;}',
    '.sg5-mw-when{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin:12px 0 0;}',
    '.sg5-mw-big{font-size:clamp(23px,6.4vw,29px);font-weight:800;letter-spacing:-.045em;line-height:1.1;',
    '  color:var(--ap-ink,#1D1D1F);font-variant-numeric:tabular-nums;}',
    '.sg5-mw-range{font-size:.76rem;font-weight:700;color:var(--ap-dim,#86868B);letter-spacing:-.02em;}',
    '.sg5-mw-badge{display:inline-flex;align-items:center;gap:4px;margin:9px 0 0;padding:4px 9px;',
    '  border-radius:999px;background:rgba(255,159,10,.14);color:#8a5a00;font-size:.62rem;font-weight:800;',
    '  letter-spacing:-.01em;line-height:1.35;}',
    'html[data-theme="dark"] .sg5-mw-badge{background:rgba(252,211,77,.16);color:#FCD34D;}',
    '.sg5-mw-chart{margin:16px -2px 2px;}',
    '.sg5-mw-chart svg{display:block;width:100%;height:auto;overflow:visible;}',
    '.sg5-mw-chart text{font-family:inherit;}',
    '.sg5-mw-band{fill:rgba(10,132,255,.10);}',
    '.sg5-mw-dot{fill:#B7BCC4;}',
    '.sg5-mw-dot.tail{fill:#7FB4FF;}',
    '.sg5-mw-median{stroke:#B7BCC4;}',
    '.sg5-mw-axis{stroke:rgba(17,24,39,.10);}',
    '.sg5-mw-tick{stroke:rgba(17,24,39,.18);}',
    '.sg5-mw-txt{fill:#A1A1A6;}',
    '.sg5-mw-txt2{fill:#8A8F98;}',
    'html[data-theme="dark"] .sg5-mw-band{fill:rgba(10,132,255,.26);}',
    'html[data-theme="dark"] .sg5-mw-dot{fill:#5E6672;}',
    'html[data-theme="dark"] .sg5-mw-dot.tail{fill:#7FB4FF;}',
    'html[data-theme="dark"] .sg5-mw-median{stroke:#5E6672;}',
    'html[data-theme="dark"] .sg5-mw-axis{stroke:rgba(255,255,255,.12);}',
    'html[data-theme="dark"] .sg5-mw-tick{stroke:rgba(255,255,255,.20);}',
    'html[data-theme="dark"] .sg5-mw-txt{fill:#8A9099;}',
    'html[data-theme="dark"] .sg5-mw-txt2{fill:#9AA0A8;}',
    '.sg5-mw-legend{display:flex;flex-wrap:wrap;gap:9px 12px;margin:4px 2px 13px;',
    '  font-size:.62rem;font-weight:700;color:var(--ap-dim,#86868B);letter-spacing:-.01em;}',
    '.sg5-mw-legend span{display:inline-flex;align-items:center;gap:4px;}',
    '.sg5-mw-k{display:inline-block;width:8px;height:8px;border-radius:99px;background:#B7BCC4;}',
    '.sg5-mw-k.line{width:2px;height:11px;border-radius:1px;background:#007AFF;}',
    '.sg5-mw-k.dash{width:2px;height:11px;border-radius:1px;background:repeating-linear-gradient(#B7BCC4 0 3px,transparent 3px 5px);}',
    '.sg5-mw-k.band{width:12px;height:8px;border-radius:2px;background:rgba(10,132,255,.18);}',
    'html[data-theme="dark"] .sg5-mw-k.band{background:rgba(10,132,255,.42);}',
    '.sg5-mw-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;margin:0;',
    '  background:var(--ap-hair,rgba(17,24,39,.08));border:1px solid var(--ap-hair,rgba(17,24,39,.08));',
    '  border-radius:16px;overflow:hidden;}',
    '.sg5-mw-stat{background:var(--ap-tile,#fff);padding:10px 6px;text-align:center;}',
    '.sg5-mw-stat span{display:block;font-size:.57rem;font-weight:800;letter-spacing:-.01em;color:var(--ap-dim-2,#A1A1A6);}',
    '.sg5-mw-stat b{display:block;margin-top:3px;font-size:.84rem;font-weight:800;letter-spacing:-.03em;',
    '  color:var(--ap-ink,#1D1D1F);font-variant-numeric:tabular-nums;}',
    '.sg5-mw-stat em{display:block;margin-top:1px;font-style:normal;font-size:.57rem;font-weight:600;color:var(--ap-dim,#86868B);}',
    '.sg5-mw-note{margin:11px 2px 0;font-size:.68rem;line-height:1.55;color:var(--ap-dim,#86868B);',
    '  letter-spacing:-.01em;word-break:keep-all;}',
    '.sg5-mw-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px;}',
    '.sg5-mw-src{font-size:.58rem;line-height:1.5;color:var(--ap-dim-2,#A1A1A6);}',
    '.sg5-mw-share{flex:0 0 auto;display:inline-flex;align-items:center;gap:5px;padding:8px 12px;',
    '  border-radius:999px;border:1px solid var(--ap-hair,rgba(17,24,39,.1));background:var(--ap-tile-2,#F5F7FA);',
    '  color:var(--ap-ink,#1D1D1F);font-family:inherit;font-size:.68rem;font-weight:800;letter-spacing:-.01em;cursor:pointer;}',
    '.sg5-mw-share:active{transform:scale(.97);}',

    /* ── ⑪ 시트 3단 스냅 ─────────────────────────────────────────────── */
    '.jb-grab,.um-layer-grab{cursor:grab;touch-action:none;padding:2px 0;border-radius:999px;}',
    '.jb-grab:active,.um-layer-grab:active{cursor:grabbing;}',
    '.sg5-snap-anim{transition:height 320ms cubic-bezier(.32,.72,0,1)!important;}',
    '.sg5-drag{transition:none!important;}',
    'body.sg5-sheet-dragging{overscroll-behavior:none;}',

    /* ── 공용 토스트 ─────────────────────────────────────────────────── */
    '#sg5v212Toast{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:6000;',
    '  transform:translate(-50%,10px);opacity:0;pointer-events:none;background:rgba(20,26,36,.94);color:#fff;',
    '  font-size:.74rem;font-weight:700;letter-spacing:-.01em;padding:10px 15px;border-radius:14px;',
    '  box-shadow:0 12px 30px rgba(4,12,26,.3);transition:opacity 200ms ease,transform 240ms cubic-bezier(.22,1,.36,1);}',
    '#sg5v212Toast.is-on{opacity:1;transform:translate(-50%,0);}'
  ].join('\n');

  function injectCss() {
    if (document.getElementById('sg5v212Css')) return;
    var st = document.createElement('style');
    st.id = 'sg5v212Css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ① 관리처분 인가 예상 시점 — 숫자는 data/busan_zone_detail.json의 steps에서
        계산해 아래 상수로 넣었다(빌드 시 1회 계산, 새 API 없음).
        · 관리처분 인가일이 사업시행인가일보다 뒤인 22곳의 소요 개월
        · 중앙값 13.8개월(사분위 11.2~23.2), 22곳 중 18곳이 28.3개월 안에 통과
        · 현재 이 단계(사업시행인가 후 관리처분 전)에 머문 54곳, 우리보다 오래된 곳 20곳
        · 우리보다 오래 걸린 4곳의 남은 기간 5.2 / 7.8 / 13.8 / 22.9개월
     ═══════════════════════════════════════════════════════════════════════ */
  var MW = {
    passed: [0.4, 2.9, 6.4, 9.6, 11.0, 11.3, 11.6, 11.7, 12.5, 12.7, 12.7, 14.9, 15.6, 15.7, 15.9, 19.4, 23.0, 23.9, 33.5, 36.1, 42.1, 51.2],
    n: 22,
    median: 13.8,
    q1: 11.2,
    q3: 23.2,
    within: 18,
    ours: 28.3,
    ourDays: 861,
    cohort: 54,
    older: 20,
    tail: [33.5, 36.1, 42.1, 51.2],
    remain: [5.2, 7.8, 13.8, 22.9],
    centerRemain: 10.8,
    since: '2024-07-29',
    base: '2026-09-30',
    calc: '2026-12-07'
  };

  function addMonths(base, months) {
    var d = new Date(base.getTime());
    var whole = Math.floor(months);
    var frac = months - whole;
    d.setMonth(d.getMonth() + whole);
    d.setDate(d.getDate() + Math.round(frac * 30.4));
    return d;
  }

  /* 표시 숫자는 오늘 날짜로 다시 센다 — 경과 개월·일수와 예상 범위가 시간이 지나도 어긋나지 않게 */
  function mwNumbers() {
    var now = new Date();
    var since = new Date(2024, 6, 29);
    var days = Math.max(0, Math.floor((now - since) / 86400000));
    var ours = Math.round((days / 30.44) * 10) / 10;
    var tails = MW.tail.filter(function (t) { return t > ours + 0.05; });
    var remain = tails.length
      ? tails.map(function (t) { return Math.max(0.5, Math.round((t - ours) * 10) / 10); })
      : [1];
    var within = MW.passed.filter(function (m) { return m <= ours; }).length;
    var rs = remain.slice().sort(function (a, b) { return a - b; });
    var mid = Math.floor(rs.length / 2);
    var center = rs.length % 2 ? rs[mid] : (rs[mid - 1] + rs[mid]) / 2;   /* 남은 기간의 중앙값 */
    return { now: now, since: since, days: days, ours: ours, remain: remain, within: within,
      center: center, exhausted: !tails.length };
  }

  function mwHtml() {
    var N = mwNumbers();
    var today = N.now;
    var dMin = addMonths(today, N.remain[0]);
    var dMid = addMonths(today, N.center);
    var dMax = addMonths(today, N.remain[N.remain.length - 1]);
    var spanLo = dMin.getFullYear() + '년 ' + (dMin.getMonth() + 1) + '월';
    var spanHi = dMax.getFullYear() + '년 ' + (dMax.getMonth() + 1) + '월';
    var midLabel = dMid.getFullYear() + '년 ' + (dMid.getMonth() + 1) + '월경';
    var tailLo = N.ours + N.remain[0];
    var tailHi = N.ours + N.remain[N.remain.length - 1];

    /* ── 분포 그림: 점 하나 = 통과 구역 한 곳(3개월 칸에 쌓는다) ── */
    var W = 340, H = 128, L = 12, R = 328, TOP = 22, BASE = 92, MAXX = 54;
    function x(m) { return L + (m / MAXX) * (R - L); }
    var bins = {};
    MW.passed.forEach(function (m) {
      var b = Math.min(17, Math.floor(m / 3));
      (bins[b] = bins[b] || []).push(m);
    });
    var dots = '';
    Object.keys(bins).forEach(function (k) {
      var arr = bins[k];
      var cx = x(Number(k) * 3 + 1.5);
      arr.sort(function (a, b) { return a - b; });
      arr.forEach(function (m, i) {
        var cy = BASE - 4 - i * 6.4;
        var inBand = m >= tailLo - 0.4;
        dots += '<circle class="sg5-mw-dot' + (inBand ? ' tail' : '') + '" cx="' + cx.toFixed(1) + '" cy="' +
          cy.toFixed(1) + '" r="2.5"/>';
      });
    });
    /* 예상 구간 띠 */
    var bx1 = x(tailLo), bx2 = x(Math.min(MAXX, tailHi));
    var band = '<rect class="sg5-mw-band" x="' + bx1.toFixed(1) + '" y="' + TOP + '" width="' + (bx2 - bx1).toFixed(1) +
      '" height="' + (BASE - TOP) + '" rx="6"/>';
    /* 중앙값 선 */
    var mx = x(MW.median);
    var median = '<line class="sg5-mw-median" x1="' + mx.toFixed(1) + '" y1="' + TOP + '" x2="' + mx.toFixed(1) +
      '" y2="' + BASE + '" stroke-width="1.4" stroke-dasharray="3 3"/>' +
      '<text class="sg5-mw-txt2" x="' + (mx + 4).toFixed(1) + '" y="' + (TOP + 34) +
      '" font-size="8.5" font-weight="700">중앙값 ' + MW.median + '</text>';
    /* 우리 구역 선 + 라벨 */
    var ox = x(Math.min(MAXX, N.ours));
    var ours = '<line x1="' + ox.toFixed(1) + '" y1="' + (TOP - 8) + '" x2="' + ox.toFixed(1) + '" y2="' + BASE +
      '" stroke="#007AFF" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="' + ox.toFixed(1) + '" cy="' + BASE + '" r="3.4" fill="#007AFF"/>';
    var pillW = 78;
    var pill = '<g><rect x="' + (ox - pillW / 2).toFixed(1) + '" y="0" width="' + pillW + '" height="15" rx="7.5" fill="#007AFF"/>' +
      '<text x="' + ox.toFixed(1) + '" y="10.6" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">' +
      '우리 ' + N.ours + '개월</text></g>';
    /* 가로축 */
    var axis = '<line class="sg5-mw-axis" x1="' + L + '" y1="' + BASE + '" x2="' + R + '" y2="' + BASE + '" stroke-width="1"/>';
    [0, 12, 24, 36, 48].forEach(function (m) {
      var tx = x(m);
      axis += '<line class="sg5-mw-tick" x1="' + tx.toFixed(1) + '" y1="' + BASE + '" x2="' + tx.toFixed(1) +
        '" y2="' + (BASE + 3.5) + '" stroke-width="1"/>' +
        '<text class="sg5-mw-txt" x="' + tx.toFixed(1) + '" y="' + (BASE + 15) +
        '" text-anchor="middle" font-size="8.5" font-weight="600">' + m + '</text>';
    });
    axis += '<text x="' + R + '" y="' + (BASE + 15) + '" text-anchor="end" font-size="8" font-weight="600" fill="#A1A1A6" opacity="0">개월</text>';

    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' +
      '부산에서 관리처분 인가를 받은 22곳이 사업시행인가 뒤 몇 개월 만에 통과했는지 보여 주는 점 분포. 중앙값 13.8개월, 우리 구역은 ' + N.ours + '개월째이며 예상 인가 구간은 ' + tailLo.toFixed(1) + '~' + tailHi.toFixed(1) + '개월입니다.">' +
      band + dots + median + ours + pill + axis + '</svg>';

    return '' +
      '<section class="section sg5-mw" id="mgmtWhen" data-group="status" aria-labelledby="mgmtWhenT">' +
      '<span class="section-kicker">예상 시점 · 부산 22곳 실제 기간</span>' +
      '<h2 class="ap-h2" id="mgmtWhenT"><span class="ap-k">관리처분 인가, 우리는 언제?</span></h2>' +
      '<div class="sg5-mw-when">' +
      '<b class="sg5-mw-big">' + midLabel + '</b>' +
      '<span class="sg5-mw-range">' + spanLo + ' ~ ' + spanHi + '</span>' +
      '</div>' +
      '<span class="sg5-mw-badge">⚠ 확정 일정 아님 · 참고용 분포</span>' +
      '<div class="sg5-mw-chart">' + svg + '</div>' +
      '<div class="sg5-mw-legend" aria-hidden="true">' +
      '<span><i class="sg5-mw-k"></i>통과 22곳</span>' +
      '<span><i class="sg5-mw-k dash"></i>중앙값 13.8개월</span>' +
      '<span><i class="sg5-mw-k line"></i>우리 ' + N.ours + '개월</span>' +
      '<span><i class="sg5-mw-k band"></i>느린 ' + N.remain.length + '곳 ' + tailLo.toFixed(1) + '~' + tailHi.toFixed(1) + '개월</span>' +
      '</div>' +
      '<div class="sg5-mw-stats">' +
      '<div class="sg5-mw-stat"><span>통과 구역</span><b>22곳</b><em>중앙값 13.8개월</em></div>' +
      '<div class="sg5-mw-stat"><span>우리 구역</span><b>' + N.ours + '개월</b><em>' + N.days.toLocaleString() + '일째</em></div>' +
      '<div class="sg5-mw-stat"><span>현 단계</span><b>54곳</b><em>20곳이 더 오래</em></div>' +
      '</div>' +
      '<p class="sg5-mw-note">' +
      (N.exhausted
        ? '통과 구역 22곳 모두보다 오래 머물고 있습니다. 남은 기간을 분포로 가늠하기 어려워 조합 공고로 확인이 필요합니다.'
        : '통과 구역 22곳 중 ' + N.within + '곳은 우리가 지금 머문 ' + Math.floor(N.ours) + '개월 안에 인가를 받았습니다. ' +
          '우리처럼 더 오래 걸린 ' + N.remain.length + '곳의 <b>남은 기간 ' + Math.round(N.remain[0]) + '~' +
            Math.round(N.remain[N.remain.length - 1]) + '개월</b>을 적용해 범위를 잡았습니다.') + '</p>' +
      '<div class="sg5-mw-foot">' +
      '<span class="sg5-mw-src">부산시 정비사업 통합홈페이지 378곳 단계별 인가일(2026.09.30 기준) · 계산 ' + mmdd(today) + '</span>' +
      '<button type="button" class="sg5-mw-share" data-sg5-mw-share>카톡 공유</button>' +
      '</div>' +
      '</section>';
  }

  /* #mgmtWhen은 기존 SECTION_TAB(탭 이동 지도)에 없는 새 섹션이라,
     해시로 들어오면 사업·계산 탭의 '사업 현황'을 직접 열어 준다. */
  function deepLinkMgmt() {
    if ((location.hash || '').replace('#', '') !== 'mgmtWhen') return;
    if (!document.getElementById('mgmtWhen')) return;
    try { if (window.rvShowTab) window.rvShowTab('biz', { scroll: false }); } catch (e) {}
    var sub = document.querySelector('.rv-subtab[data-subtab="biz-status"]');
    if (sub) { try { sub.click(); } catch (e) {} }
    setTimeout(function () {
      try { if (window.sg5JumpTo) window.sg5JumpTo('mgmtWhen', { href: false }); } catch (e) {}
    }, 180);
  }

  function buildMgmtWhen() {
    if (document.getElementById('mgmtWhen')) return;
    var prog = document.getElementById('progress');
    if (!prog || !prog.parentNode) return;
    prog.insertAdjacentHTML('afterend', mwHtml());
    var btn = $('[data-sg5-mw-share]');
    if (btn) {
      btn.addEventListener('click', function () {
        var url = location.origin + '/#mgmtWhen';
        var N2 = mwNumbers();
        var lo = addMonths(N2.now, N2.remain[0]);
        var hi = addMonths(N2.now, N2.remain[N2.remain.length - 1]);
        var text = '서금사5구역 관리처분 인가 예상: ' + lo.getFullYear() + '년 ' + (lo.getMonth() + 1) + '월~' +
          hi.getFullYear() + '년 ' + (hi.getMonth() + 1) + '월 범위\n' +
          '부산 통과 22곳 중앙값 13.8개월 · 우리는 사업시행인가 후 ' + N2.ours + '개월째\n' +
          '(확정 일정 아님 · 참고용 분포)';
        if (typeof window.sg5ShareLinkVia === 'function') {
          window.sg5ShareLinkVia(url, text, '서금사5구역 · 관리처분 인가 예상 시점').then(function (r) {
            if (r === 'copy') toast('요약을 복사했습니다. 카톡에 붙여 넣으세요.');
          });
        } else if (navigator.share) {
          navigator.share({ title: '서금사5구역 · 관리처분 인가 예상 시점', text: text, url: url }).catch(function () {});
        } else {
          try { navigator.clipboard.writeText(text + '\n' + url); toast('요약을 복사했습니다. 카톡에 붙여 넣으세요.'); } catch (e) {}
        }
      });
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑨ iOS 대형 타이틀 + 헤더 작은 표제
     ═══════════════════════════════════════════════════════════════════════ */
  var TABS = { home: '홈', biz: '사업·계산', market: '시세·뉴스', docs: '자료·투표', lounge: '사랑방·쉼터' };
  var ltEl = null, ltT = null, crumbEl = null, ltCur = '';

  function buildLargeTitle() {
    var head = document.getElementById('rvHeader');
    if (!head || document.getElementById('sg5V212LargeTitle')) {
      ltEl = document.getElementById('sg5V212LargeTitle');
      ltT = ltEl ? ltEl.querySelector('.t') : null;
      return;
    }
    ltEl = document.createElement('div');
    ltEl.id = 'sg5V212LargeTitle';
    ltEl.setAttribute('aria-hidden', 'true');
    ltEl.innerHTML = '<span class="t"></span>';
    ltT = ltEl.firstChild;
    if (head.nextSibling) head.parentNode.insertBefore(ltEl, head.nextSibling);
    else head.parentNode.appendChild(ltEl);

    var title = document.getElementById('sg5HomeTitle');
    if (title && !document.getElementById('sg5V212Crumb')) {
      crumbEl = document.createElement('span');
      crumbEl.id = 'sg5V212Crumb';
      crumbEl.textContent = '';
      title.appendChild(crumbEl);
    }
    syncTabTitle(true);
    /* 헤더의 표제·대형 타이틀은 탭이 바뀔 때 함께 바뀐다 */
    if (window.MutationObserver) {
      new MutationObserver(function () { syncTabTitle(false); })
        .observe(document.body, { attributes: true, attributeFilter: ['data-rv-tab'] });
    }
  }

  function activeTab() {
    return document.body.getAttribute('data-rv-tab') || 'home';
  }

  function syncTabTitle(force) {
    /* v273 — 전환 중 측정·문자열 교체는 미룬다(끝나면 한 번) */
    if (!force && window.SG5Smooth && SG5Smooth.pause(syncTabTitle)) return;
    var tab = activeTab();
    var name = TABS[tab] || TABS.home;
    if (ltT && (force || ltCur !== tab)) {
      ltCur = tab;
      ltT.textContent = name;
      if (ltEl && !force && !reduced()) {
        ltEl.classList.remove('is-swap');
        void ltEl.offsetWidth;
        ltEl.classList.add('is-swap');
        setTimeout(function () { ltEl.classList.remove('is-swap'); }, 320);
      }
    }
    /* 홈은 헤더의 '서금사5구역'과 같은 뜻이라 표제를 붙이지 않는다 */
    if (crumbEl) crumbEl.textContent = (tab === 'home') ? '' : name;
    updateLargeTitle();
  }

  var ltTick = 0;
  function updateLargeTitle() {
    ltTick = 0;
    if (!ltEl) return;
    /* v273 — 전환 모션 중에는 재지 않는다. 끝나면 한 번 다시 돈다 */
    if (window.SG5Smooth && SG5Smooth.pause(updateLargeTitle)) return;
    var y = window.SG5Smooth ? SG5Smooth.y() : (window.pageYOffset || document.documentElement.scrollTop || 0);
    /* v302 — 헤더가 거의 불투명해져 큰 제목이 반쯤 잘려 보이던 구간을 없앤다.
       2~20px 사이에 빠르게 사라지고, 같은 시점에 헤더의 탭 라벨(크럼)이 나타난다. */
    var p = clamp((y - 2) / 20, 0, 1);
    if (!reduced()) {
      ltEl.style.opacity = String(1 - p * 1.08 > 0 ? 1 - p * 1.08 : 0);
      ltEl.style.transform = 'translate3d(0,' + (-10 * p).toFixed(2) + 'px,0) scale(' + (1 - 0.06 * p).toFixed(3) + ')';
    }
    document.body.classList.toggle('sg5-lt-collapsed', y > 8);
  }

  function wireLargeTitle() {
    window.addEventListener('scroll', function () {
      if (ltTick) return;
      ltTick = requestAnimationFrame(updateLargeTitle);
    }, { passive: true });
    window.addEventListener('resize', updateLargeTitle, { passive: true });
    updateLargeTitle();
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑫ 긴 설명 3줄 접기
        · 기존 v179의 '설명 1줄 + 자세히'는 CSS만 3줄로 바꿔 그대로 살린다
          (자세히 → 더보기 라벨, 펼친 상태 기억).
        · .dtl-cf 처럼 기존 장치가 없는 문단은 여기서 직접 접는다.
     ═══════════════════════════════════════════════════════════════════════ */
  var K_CLAMP = 'sg5_clamp3_v212';
  var clampOpen = lsGet(K_CLAMP, []) || [];
  var NO_CLAMP = '#v4meeting,#v4pollBoard,#pollRead,#infoDisclosure,#anNotice,#notice,.v185,#sg5QaBox,.legal,[data-noclamp]';

  function clampKey(el) {
    var sec = el.closest('section[id],div[id],article[id]');
    var base = (sec && sec.id) || 'x';
    var t = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 16);
    return base + '|' + t;
  }

  function remember(open) {
    lsSet(K_CLAMP, open.slice(-80));
  }

  /* 기존 1줄 접기 버튼의 문구를 '더보기'로 맞추고 상태를 기억한다 */
  function labelMore(btn, open) {
    btn.textContent = open ? '접기' : '더보기';
  }

  function syncLegacyDesc() {
    $$('.ios-desc-more').forEach(function (btn) {
      var d = btn.previousElementSibling;
      if (!d || !d.classList.contains('ios-desc') && !d.classList.contains('sg5-clamp3')) return;
      var key = clampKey(d);
      var isOpen = btn.getAttribute('aria-expanded') === 'true' || d.classList.contains('is-open');
      if (!isOpen && clampOpen.indexOf(key) > -1) {
        d.classList.add('is-open');
        isOpen = true;
      }
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      labelMore(btn, isOpen);
    });
  }

  function buildClamp() {
    /* v273 — 전환 중에는 문단 50여 개의 버튼 상태를 쓰지 않는다(끝나면 한 번에) */
    if (window.SG5Smooth && SG5Smooth.pause(buildClamp)) return;
    /* v276 — body 의 모든 변화(스크롤 중 카드 그리기 포함)마다 50여 문단을 다시 훑던 것.
       1.2초에 한 번만, 그 사이 요청은 모아서 한 번. */
    var tNow = Date.now();
    if (buildClamp.__at && tNow - buildClamp.__at < 1200) {
      clearTimeout(buildClamp.__t);
      buildClamp.__t = setTimeout(function () { try { buildClamp(); } catch (e) {} }, 1220);
      return;
    }
    buildClamp.__at = tNow;
    /* 1) 기존 '자세히' 버튼 문구·기억 정리 */
    syncLegacyDesc();

    /* 2) 아직 접히지 않은 긴 문단(.dtl-cf 등)에 3줄 접기 적용 */
    $$('.dtl-cf,.rg-tl-s,.v185-note').forEach(function (el) {
      if (el.dataset.sg5c) return;
      if (el.closest(NO_CLAMP)) { el.dataset.sg5c = 'skip'; return; }
      if (!el.getClientRects().length) return;          /* 숨은 탭은 다음에 */
      el.dataset.sg5c = '1';
      el.classList.add('sg5-clamp3');
      var over = el.scrollHeight > el.clientHeight + 2;
      if (!over) { el.classList.remove('sg5-clamp3'); el.dataset.sg5c = 'short'; return; }
      var key = clampKey(el);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sg5-more';
      btn.setAttribute('aria-expanded', 'false');
      labelMore(btn, false);
      el.parentNode.insertBefore(btn, el.nextSibling);
      var isOpen = clampOpen.indexOf(key) > -1;
      if (isOpen) {
        el.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
        labelMore(btn, true);
      }
      btn.addEventListener('click', function () {
        var open = !el.classList.contains('is-open');
        el.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        labelMore(btn, open);
        var k = clampKey(el);
        var idx = clampOpen.indexOf(k);
        if (open && idx < 0) clampOpen.push(k);
        if (!open && idx > -1) clampOpen.splice(idx, 1);
        remember(clampOpen);
      });
      el.__sg5more = btn;
    });
  }

  function wireClamp() {
    /* 기존 '자세히' 버튼은 inline 핸들러가 문구를 되돌리므로 한 박자 뒤에 '더보기'로 맞춘다 */
    document.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('.ios-desc-more') : null;
      if (!btn) return;
      setTimeout(function () {
        var d = btn.previousElementSibling;
        var open = btn.getAttribute('aria-expanded') === 'true';
        if (d && (d.classList.contains('ios-desc') || d.classList.contains('sg5-clamp3'))) {
          var key = clampKey(d);
          var idx = clampOpen.indexOf(key);
          if (open && idx < 0) clampOpen.push(key);
          if (!open && idx > -1) clampOpen.splice(idx, 1);
          remember(clampOpen);
        }
        labelMore(btn, open);
      }, 0);
    });
    /* 탭·세부탭을 옮기면 그때 보이는 문단도 접는다 (숨어 있던 문단은 그때 처음 보인다) */
    function later() {
      clearTimeout(wireClamp._t);
      wireClamp._t = setTimeout(buildClamp, 300);
    }
    document.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('.rv-tab,.rv-subtab,[data-go],a[href^="#"]')) later();
    }, true);
    window.addEventListener('hashchange', later);
    if (window.MutationObserver) {
      new MutationObserver(later)
        .observe(document.body, { attributes: true, attributeFilter: ['data-rv-tab', 'class'] });
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑪ 시트 3단 스냅 (peek · half · full) + 그랩바 탭 순환
        · 지도 레이어 시트, 구역 상세 시트
        · 설정 화면은 v206에서 스와이프 닫기를 뺀 이력이 있어 제외한다
        · 시트 안 스크롤이 0일 때만 시트가 따라 움직인다
     ═══════════════════════════════════════════════════════════════════════ */
  var SNAP_CFG = [
    {
      sel: '#jbSheet', card: '.jb-panel', scroll: '#jbBody', scrim: '.jb-bd',
      grab: '.jb-grab', init: 'full', peek: 0.36, half: 0.60, full: 0.93,
      close: function () { var b = document.getElementById('jbClose'); if (b) b.click(); }
    },
    {
      sel: '#umLayerSheet', card: '.um-layer-card', scroll: 'self', scrim: '.um-layer-scrim',
      grab: '.um-layer-grab', init: 'half', peek: 0.34, half: 0.56, full: 0.80,
      close: function () { if (typeof window.sg5MapLayerClose === 'function') window.sg5MapLayerClose(); }
    }
  ];

  function vh() { return window.innerHeight || document.documentElement.clientHeight || 780; }

  function snapInit(cfg) {
    var sheet = $(cfg.sel);
    if (!sheet) return;
    var card = $(cfg.card, sheet);
    if (!card) return;
    if (card.__sg5snap) { return; }
    card.__sg5snap = 1;
    card.setAttribute('data-sg5snap', '1');   /* v199의 끌어 닫기와 겹치지 않게 표시 */

    var grab = $(cfg.grab, card);
    var cur = { detent: cfg.init };

    function heights() {
      var h = vh();
      return { peek: Math.round(h * cfg.peek), half: Math.round(h * cfg.half), full: Math.round(h * cfg.full) };
    }
    function scroller() { return cfg.scroll === 'self' ? card : $(cfg.scroll, sheet); }
    function dimFor(h) {
      var hs = heights();
      var r = clamp((h - hs.peek) / Math.max(1, hs.full - hs.peek), 0, 1);
      return 0.40 + 0.60 * r;
    }
    function paintScrim(h) {
      var s = $(cfg.scrim, sheet);
      if (!s) return;
      if (h == null) { s.style.removeProperty('opacity'); return; }
      s.style.setProperty('opacity', dimFor(h).toFixed(3), 'important');
    }
    function setHeight(h, play) {
      card.classList.toggle('sg5-snap-anim', !!play);
      card.style.height = Math.round(h) + 'px';
      paintScrim(h);
      if (play) setTimeout(function () { card.classList.remove('sg5-snap-anim'); }, 340);
    }
    function reset() {
      card.style.removeProperty('height');
      card.classList.remove('sg5-snap-anim', 'sg5-drag');
      paintScrim(null);
    }
    function snapTo(name, play) {
      var hs = heights();
      cur.detent = name;
      card.setAttribute('data-sg5-detent', name);
      setHeight(hs[name], play !== false);
    }
    function cycle() {
      var order = { peek: 'half', half: 'full', full: 'peek' };
      snapTo(order[cur.detent] || 'half', true);
      try { if (window.sg5Haptic) window.sg5Haptic('light'); } catch (e) {}
    }

    /* 열림/닫힘을 지켜본다 (시트는 필요할 때 만들어지고 hidden·is-open으로 여닫힌다) */
    function isOpen() {
      if (sheet.hidden) return false;
      if (cfg.sel === '#umLayerSheet') return sheet.classList.contains('is-open');
      return true;
    }
    var wasOpen = false;
    function watch() {
      var open = isOpen();
      if (open && !wasOpen) {
        wasOpen = true;
        card.setAttribute('data-sg5-detent', cur.detent);
        var hs = heights();
        if (cur.detent === 'full' && Math.abs((parseInt(card.style.height, 10) || 0) - hs.full) < 2) return;
        snapTo(cur.detent, false);
      } else if (!open && wasOpen) {
        wasOpen = false;
        cur.detent = cfg.init;
        reset();
      }
    }
    if (window.MutationObserver) {
      new MutationObserver(watch).observe(sheet, { attributes: true, attributeFilter: ['hidden', 'class'] });
    }
    watch();

    /* 그랩바 탭 → 단계 순환 */
    if (grab) {
      grab.setAttribute('role', 'button');
      grab.setAttribute('tabindex', '0');
      grab.setAttribute('aria-label', '시트 높이 바꾸기 — 살짝 / 절반 / 전체');
      grab.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); cycle(); });
      grab.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cycle(); }
      });
    }

    /* 끌어서 높이 바꾸기 — touchmove에서만 (스크롤 0일 때) */
    var d = { on: false, y0: 0, x0: 0, base: 0, moving: false, t0: 0, samples: [] };

    card.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { d.on = false; return; }
      if (e.target.closest('button,input,select,textarea,a,label,.um-sw')) { d.on = false; return; }
      var sc = scroller();
      if (sc && sc.scrollTop > 0) { d.on = false; return; }
      d.on = true; d.moving = false;
      d.y0 = e.touches[0].clientY; d.x0 = e.touches[0].clientX;
      d.base = card.getBoundingClientRect().height;
      d.t0 = Date.now();
      d.samples = [{ t: d.t0, h: d.base }];
    }, { passive: true });

    card.addEventListener('touchmove', function (e) {
      if (!d.on || e.touches.length !== 1) return;
      var dy = e.touches[0].clientY - d.y0;
      var dx = e.touches[0].clientX - d.x0;
      if (!d.moving) {
        if (Math.abs(dy) < 7 && Math.abs(dx) < 7) return;
        if (Math.abs(dx) > Math.abs(dy) * 1.1) { d.on = false; return; }
        var hs0 = heights();
        var sc = scroller();
        /* 위로 미는 동작: 이미 전체 높이면 내용 스크롤에 양보한다 */
        if (dy < 0 && (d.base >= hs0.full - 4 || (sc && sc.scrollTop > 0))) { d.on = false; return; }
        d.moving = true;
        card.classList.add('sg5-drag');
        card.classList.remove('sg5-snap-anim');
        document.body.classList.add('sg5-sheet-dragging');
      }
      var hs = heights();
      var h = clamp(d.base - dy, Math.round(hs.peek * 0.62), hs.full);
      if (e.cancelable) e.preventDefault();
      card.style.height = Math.round(h) + 'px';
      paintScrim(h);
      d.samples.push({ t: Date.now(), h: h });
      if (d.samples.length > 12) d.samples.shift();
    }, { passive: false });

    function endDrag() {
      document.body.classList.remove('sg5-sheet-dragging');
      if (!d.moving) { d.on = false; return; }
      d.on = false; d.moving = false;
      card.classList.remove('sg5-drag');
      var hs = heights();
      var h = card.getBoundingClientRect().height;
      /* 속도는 '최근 100ms' 기준 — 손을 뗀 순간의 튐(수 ms)에 시트가 튀지 않게 한다 */
      var now = Date.now();
      var ref = null;
      for (var i = d.samples.length - 1; i >= 0; i--) {
        if (now - d.samples[i].t >= 90) { ref = d.samples[i]; break; }
      }
      var v = ref ? (h - ref.h) / Math.max(1, now - ref.t) : 0;   /* px/ms · 위로 키우면 +, 아래로 줄이면 - */
      if (h < hs.peek * 0.80 || v < -0.55) {   /* 충분히 내렸거나 빠르게 내리면 닫기 */
        card.classList.add('sg5-snap-anim');
        card.style.height = '0px';
        paintScrim(0);
        setTimeout(function () {
          card.classList.remove('sg5-snap-anim');
          cur.detent = cfg.init;
          try { cfg.close(); } catch (e) {}
          setTimeout(reset, 60);
        }, 200);
        return;
      }
      var best = 'half', gap = Infinity;
      ['peek', 'half', 'full'].forEach(function (k) {
        var g = Math.abs(hs[k] - h);
        if (g < gap) { gap = g; best = k; }
      });
      if (v < -0.25 && best === 'full') best = 'half';   /* 빠르게 내리면 한 단계 낮춘다 */
      if (v > 0.35 && best === 'half') best = 'full';    /* 빠르게 올리면 한 단계 높인다 */
      snapTo(best, true);
    }
    card.addEventListener('touchend', endDrag);
    card.addEventListener('touchcancel', endDrag);

    /* 화면 회전·주소창 변화로 vh가 달라지면 현재 단계를 다시 맞춘다 */
    window.addEventListener('resize', function () {
      if (!isOpen()) return;
      snapTo(cur.detent, false);
    }, { passive: true });

    snapTo(cfg.init, false);
  }

  function buildSnap() {
    SNAP_CFG.forEach(function (cfg) {
      try { snapInit(cfg); } catch (e) {}
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑦ 이어서 하기 — 최근에 연 섹션 3개
     ═══════════════════════════════════════════════════════════════════════ */
  var K_RECENT = 'sg5_recent_v212';
  var RECENT = lsGet(K_RECENT, []) || [];
  var LABELS = {};
  var SKIP = /(auth|login|logout|member|admin|mypage|account|privacy|setting|onboard|toast)/i;

  function autoLabel(el) {
    var h = el.querySelector('h2,h3,.ap-h2');
    if (h) {
      var t = (h.textContent || '').replace(/\s+/g, ' ').trim();
      t = t.split(/[.。,·]/)[0].trim();
      if (t) return t.slice(0, 22);
    }
    return '';
  }

  function buildLabels() {
    $$('a[href^="#"], [data-go]').forEach(function (a) {
      var id = a.getAttribute('data-go') || (a.getAttribute('href') || '').slice(1);
      if (!id || LABELS[id]) return;
      var t = (a.textContent || '').replace(/\s+/g, ' ').trim();
      if (t && t.length <= 18) LABELS[id] = t;
    });
    $$('.rv-pane section[id]').forEach(function (s) {
      if (LABELS[s.id]) return;
      var t = autoLabel(s);
      if (t) LABELS[s.id] = t;
    });
  }

  function recentHost() {
    var host = document.getElementById('sg5V212Recent');
    if (host) return host;
    var pane = document.getElementById('pane-home');
    if (!pane) return null;
    host = document.createElement('div');
    host.id = 'sg5V212Recent';
    host.className = 'sg5-rc';
    host.hidden = true;
    host.innerHTML = '<div class="sg5-rc-h"><span>이어서 하기</span>' +
      '<button type="button" class="sg5-rc-x" data-sg5-rc-clear>기록 지우기</button></div>' +
      '<div class="sg5-rc-row" role="list"></div>';
    pane.insertBefore(host, pane.firstChild);
    host.querySelector('[data-sg5-rc-clear]').addEventListener('click', function () {
      RECENT = [];
      lsSet(K_RECENT, RECENT);
      renderRecent();
      toast('최근 본 기록을 지웠어요');
    });
    return host;
  }

  function renderRecent() {
    var host = recentHost();
    if (!host) return;
    var row = host.querySelector('.sg5-rc-row');
    row.innerHTML = '';
    if (!RECENT.length) { host.hidden = true; return; }
    host.hidden = false;
    RECENT.slice(0, 3).forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sg5-rc-chip';
      b.setAttribute('role', 'listitem');
      b.setAttribute('aria-label', it.label + '로 이동');
      b.innerHTML = '<b>' + esc(it.label) + '</b><em aria-hidden="true">›</em>';
      b.addEventListener('click', function () { goRecent(it.id); });
      row.appendChild(b);
    });
  }

  function goRecent(id) {
    try {
      if (location.hash === '#' + id && typeof window.sg5JumpTo === 'function') {
        window.sg5JumpTo(id, {});
        return;
      }
      location.hash = id;
      if (location.hash !== '#' + id && typeof window.sg5JumpTo === 'function') window.sg5JumpTo(id, {});
    } catch (e) {}
  }

  function note(id) {
    if (!id || id === 'top' || id.charAt(0) === '?' ) return;
    if (SKIP.test(id)) return;
    var el = document.getElementById(id);
    if (!el || !el.closest('.rv-pane')) return;
    /* 다른 탭에 있는 섹션이어도 '다녀온 곳'이므로 기록한다 */
    var label = LABELS[id] || autoLabel(el) || id;
    RECENT = RECENT.filter(function (x) { return x.id !== id; });
    RECENT.unshift({ id: id, label: label, ts: Date.now() });
    RECENT = RECENT.slice(0, 3);
    lsSet(K_RECENT, RECENT);
    renderRecent();
  }

  function wireRecent() {
    buildLabels();
    renderRecent();
    /* 모든 공통 점프(sg5JumpTo·rvJumpTo)를 감싸 기록한다 — 호출부는 그대로 둔다 */
    ['sg5JumpTo', 'rvJumpTo'].forEach(function (k) {
      var f = window[k];
      if (typeof f !== 'function' || f.__sg5v212) return;
      var w = function (id) {
        try { note(id); } catch (e) {}
        return f.apply(this, arguments);
      };
      w.__sg5v212 = 1;
      window[k] = w;
    });
    /* 클릭한 링크의 이름을 라벨로 기억 (짧은 이름만) */
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('[data-go],a[href^="#"]') : null;
      if (!a) return;
      var id = a.getAttribute('data-go') || (a.getAttribute('href') || '').slice(1);
      var t = (a.textContent || '').replace(/\s+/g, ' ').trim();
      if (id && t && t.length <= 18 && !LABELS[id]) LABELS[id] = t;
    }, true);
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('[data-go],a[href^="#"]') : null;
      if (!a) return;
      var id = a.getAttribute('data-go') || (a.getAttribute('href') || '').slice(1);
      if (id) setTimeout(function () { try { note(id); } catch (err) {} }, 60);
    });
    window.addEventListener('hashchange', function () {
      setTimeout(function () {
        try { note((location.hash || '').slice(1)); } catch (e) {}
      }, 60);
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     부트스트랩 — 기존 스크립트가 다 만든 뒤에 조용히 얹는다
     ═══════════════════════════════════════════════════════════════════════ */
  function boot() {
    try { injectCss(); } catch (e) {}
    try { buildLargeTitle(); } catch (e) {}
    try { wireLargeTitle(); } catch (e) {}
    try { buildMgmtWhen(); } catch (e) {}
    try { buildSnap(); } catch (e) {}
    try { deepLinkMgmt(); } catch (e) {}
    try { wireClamp(); } catch (e) {}
    try { buildClamp(); } catch (e) {}
    try { wireRecent(); } catch (e) {}

    /* 늦게 만들어지는 화면(탭·시트·동적 카드)을 따라잡는다 */
    window.addEventListener('hashchange', function () { try { deepLinkMgmt(); } catch (e) {} });
    setTimeout(function () {
      try { buildMgmtWhen(); } catch (e) {}
      try { buildSnap(); } catch (e) {}
      try { buildClamp(); } catch (e) {}
      try { deepLinkMgmt(); } catch (e) {}
    }, 1200);
    setTimeout(function () {
      try { buildClamp(); } catch (e) {}
      try { renderRecent(); } catch (e) {}
    }, 2600);

    if (window.MutationObserver) {
      var t = 0;
      new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(function () {
          try { buildMgmtWhen(); } catch (e) {}
          try { buildSnap(); } catch (e) {}
          try { buildClamp(); } catch (e) {}
        }, 400);
      }).observe(document.body, { childList: true, subtree: true });
    }
    window.__sg5v212ready = V;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 60); });
  } else {
    setTimeout(boot, 60);
  }
})();
