/* ═══════════════════════════════════════════════════════════════════════════
   v323 · 상단 헤더 ↔ 서브탭 바 밀착 (동떨어짐·틈 0px)
   ───────────────────────────────────────────────────────────────────────────
   증상 (2026-12-12 카톡 인앱 캡처)
     사업·계산 등 내용 탭을 스크롤하면 파란 #rvHeader 바로 아래에 25~30px 틈이
     벌어지고 그 사이로 뒤 카드가 비쳐 보였다.
   원인 (라이브 실측)
     글자 크기 확대는 `.rv-panes{zoom:1.26}`(아주 크게) / `{zoom:1.13}`(크게)로 준다.
     서브탭 바는 그 zoom 안에 있는데, sticky `top` 은 `--sg5-hdr-h`(헤더 실제 높이,
     zoom 밖에서 잰 화면 픽셀)를 그대로 써서 zoom 배율만큼 곱해졌다.
       헤더 98px · 바 top:98px × 1.26 = 123.5px → 24.98px 틈   ← 사용자 캡처와 일치
       크게(1.13)도 98 × 1.13 = 110.7px → 12.25px 틈
   고침
     ① 헤더 높이를 활성 화면의 zoom 배율로 나눈 값을 `--sg5-hdr-h-z` 로 내려
        바의 sticky top 이 화면 픽셀에서 정확히 헤더 아래(0px)에 닿게 한다.
        배율·높이는 ResizeObserver · scroll · resize · 회전 · 글자 크기/테마 변경 ·
        탭 이동 때마다 다시 잰다(스크롤 중에는 프레임당 한 번).
     ② 그래도 1px라도 벌어지면 실제 좌표를 재서 그만큼 바로잡는다(self-heal).
     ③ 안전판 — 바 위쪽 44px 을 바와 같은 배경으로 덮어, 어떤 이유로 벌어져도
        뒤 카드가 비치지 않는다(브리프의 '배경 처리로 비침 원천 차단').
   · 기존 v188(--sg5-hdr-h)·v250(.v250-nav sticky)·v256(한 줄 내비)·v302(iOS)를
     건드리지 않고 그 위에 얹기만 한다. 새 api/*.js 없음.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v323) return;
  window.__sg5v323 = 1;

  var D = document;
  var root = D.documentElement;

  var CSS = [
    /* ① 바의 sticky 위치 — zoom 배율로 나눈 헤더 높이(화면 픽셀 0px 밀착) */
    'html:root body .rv-pane .v250-nav{ top: var(--sg5-hdr-h-z, var(--sg5-hdr-h, 89px)) !important; }',
    'html:root body .rv-pane > .rv-subtabs{ top: var(--sg5-hdr-h-z, var(--sg5-hdr-h, 89px)) !important; }',
    /* ③ 안전판 — 바가 헤더에 붙어 있을 때만, 바 위 44px 을 같은 배경으로.
       어떤 이유로 1px라도 벌어져도 뒤 카드가 비치지 않는다 */
    'html:root body .rv-pane .v250-nav.sg5-subbar-cap::before{',
    '  content:""; position:absolute; left:0; right:0; top:-44px; height:44px;',
    '  background: inherit; pointer-events:none; z-index:-1;',
    '}'
  ].join('\n');

  function injectCss() {
    var el = D.getElementById('sg5V323Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V323Css';
      (D.head || root).appendChild(el);
    }
    if (el.getAttribute('data-v') !== 'v323') {
      el.textContent = CSS;
      el.setAttribute('data-v', 'v323');
    }
  }

  function $(id) { return D.getElementById(id); }
  function activePane() { return D.querySelector('.rv-pane.is-active') || D.querySelector('.rv-panes'); }

  /* v354 — 배율(zoom)은 자주 바뀌지 않는다. 조상마다 getComputedStyle 을 부르면
     그때마다 스타일 재계산이 일어나 탭 전환 한 번에 수백 ms 가 새어 나갔다(실측 806ms).
     글자 크기·테마·탭이 바뀔 때만 다시 잰다. */
  var zoomCache = null, zoomSig = '';
  function zoomOf(el) {
    var pane = D.querySelector('.rv-pane.is-active');
    var sig = (root.getAttribute('data-sg5-fs') || '') + '|' + (root.getAttribute('data-theme') || '') +
              '|' + (pane ? pane.id : '') + '|' + D.body.getAttribute('data-rv-tab');
    if (zoomCache && sig === zoomSig) return zoomCache;
    var z = 1, n = el, guard = 0;
    while (n && n.nodeType === 1 && guard++ < 12) {
      var cz = 1;
      try { cz = parseFloat(getComputedStyle(n).zoom); } catch (e) {}
      if (cz && isFinite(cz) && cz > 0 && cz !== 1) z *= cz;
      n = n.parentElement;
    }
    zoomCache = (z > 0 && isFinite(z)) ? z : 1;
    zoomSig = sig;
    return zoomCache;
  }
  function dropZoom() { zoomCache = null; zoomSig = ''; }

  function px(v) { return (Math.round(v * 100) / 100) + 'px'; }

  /* 헤더 실제 높이 → 화면 픽셀 기준. zoom 안에서는 배율로 나눠 넣는다 */
  var syncAt = 0;
  function sync(force) {
    /* v354 — 전환·스크롤 중에는 재지 않는다. 창이 닫힌 뒤 한 번만. */
    if (!force && window.SG5Sched && window.SG5Sched.win()) {
      window.SG5Sched.after('v323sync', function () { sync(); });
      return;
    }
    /* 같은 프레임에 여러 번 부르지 않는다(관찰자·스크롤·클릭이 겹칠 때) */
    var t = (window.performance && performance.now) ? performance.now() : Date.now();
    if (!force && t - syncAt < 40) return;
    syncAt = t;
    var hd = $('rvHeader');
    if (!hd) return;
    var h = hd.getBoundingClientRect().height;
    if (!(h > 0)) h = hd.offsetHeight || 0;
    if (!(h > 0)) return;
    var z = zoomOf(activePane());
    var hz = h / z;

    var curH = parseFloat(root.style.getPropertyValue('--sg5-hdr-h')) || 0;
    if (!curH || Math.abs(curH - h) >= 0.5) root.style.setProperty('--sg5-hdr-h', px(h));
    var curZ = parseFloat(root.style.getPropertyValue('--sg5-hdr-h-z')) || 0;
    if (!curZ || Math.abs(curZ - hz) >= 0.2) root.style.setProperty('--sg5-hdr-h-z', px(hz));
    try { capToggle(); } catch (e) {}
  }

  /* 실제 좌표로 한 번 더 — 헤더 아래에 붙어 있어야 할 바가 벌어졌으면 그만큼 당긴다 */
  function heal() {
    if (window.SG5Sched && window.SG5Sched.win()) return;   /* v354 — 전환 중 좌표 재기 금지 */
    var hd = $('rvHeader'), pane = D.querySelector('.rv-pane.is-active');
    if (!hd || !pane) return;
    var nav = pane.querySelector('.v250-nav');
    if (!nav) return;
    var hr = hd.getBoundingClientRect(), nr = nav.getBoundingClientRect(), pr = pane.getBoundingClientRect();
    if (nr.height <= 0) return;
    /* 화면이 헤더 밑으로 들어갔는데(=붙어 있을 자리) 바가 헤더 아래로 떠 있을 때만 */
    if (pr.top > hr.bottom - 2) return;
    var gap = nr.top - hr.bottom;
    if (gap <= 1) return;
    var z = zoomOf(pane);
    var cur = parseFloat(root.style.getPropertyValue('--sg5-hdr-h-z')) || 0;
    if (!(cur > 0)) return;
    var next = Math.max(0, cur - gap / z);
    if (Math.abs(next - cur) < 0.1) return;
    root.style.setProperty('--sg5-hdr-h-z', px(next));
  }

  var raf = 0;            /* scroll 프레임 예약 */
  function kick() {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      /* v354 — 전환이나 스크롤 다발 중이면 한 번만 미루고 끝낸다 */
      if (window.SG5Sched && window.SG5Sched.win()) {
        window.SG5Sched.after('v323kick', function () { sync(); heal(); capToggle(); });
        return;
      }
      sync();
      try { capToggle(); } catch (e2) {}
      try { heal(); } catch (e) {}
    });
  }


  /* 바가 헤더에 붙어 있는 동안만 안전판(같은 배경 44px)을 켠다.
     붙기 전(맨 위)에는 큰 제목·카드를 덮지 않도록 끈다. */
  var capOn = null;
  function capToggle() {
    if (window.SG5Sched && window.SG5Sched.win()) return;   /* v354 — 전환 중 좌표 재기 금지 */
    var hd = $('rvHeader'), pane = D.querySelector('.rv-pane.is-active');
    if (!hd || !pane) return;
    var nav = pane.querySelector('.v250-nav');
    if (!nav) return;
    var hr = hd.getBoundingClientRect(), nr = nav.getBoundingClientRect();
    var on = nr.top <= hr.bottom + 8 && nr.top < hr.bottom + 120;
    if (on === capOn) return;
    capOn = on;
    nav.classList.toggle('sg5-subbar-cap', on);
  }

  /* 붙는 순간(스크롤 시작·헤더 축소)에 한 프레임도 놓치지 않도록 몇 프레임만 따라간다.
     v354 — 예전에는 500ms 동안 매 프레임 sync(문서 전체 재배치)를 불렀다(실측 806ms).
     이제 최대 6프레임, 전환 중이면 아예 하지 않는다. */
  var chaseUntil = 0, chaseRaf = 0;
  function chase(ms) {
    if (window.SG5Sched && window.SG5Sched.win()) { window.SG5Sched.after('v323chase', function () { sync(); }); return; }
    chaseUntil = Math.min(Date.now() + (ms || 500), Date.now() + 260);
    var n = 0;
    if (chaseRaf) return;
    (function loop() {
      chaseRaf = 0;
      if (Date.now() > chaseUntil || n++ > 6) return;
      sync();
      chaseRaf = requestAnimationFrame(loop);
    })();
  }

  function boot() {
    injectCss();
    sync();
    var hd = $('rvHeader');
    if (hd && window.ResizeObserver) {
      try {
        new ResizeObserver(function () { sync(); })
          .observe(hd, { box: 'border-box' });
      } catch (e) {
        try { new ResizeObserver(function () { sync(); }).observe(hd); } catch (e2) {}
      }
    }
    var panes = D.querySelector('.rv-panes');
    if (panes && window.ResizeObserver) {
      try { new ResizeObserver(function () { kick(); }).observe(panes); } catch (e3) {}
    }
    /* 글자 크기(data-sg5-fs)·테마·유리 상태가 바뀌면 배율과 높이가 함께 바뀐다 */
    if (window.MutationObserver) {
      try {
        new MutationObserver(function () { dropZoom(); injectCss(); sync(); })
          .observe(root, { attributes: true, attributeFilter: ['data-sg5-fs', 'data-theme', 'data-sg5-glass'] });
        /* v354 — body 의 class 변화(전환·스크롤 상태 클래스까지)마다 전체 재배치를 하던 것.
           탭이 바뀔 때만, 그리고 창이 닫힌 뒤 한 번만. */
        new MutationObserver(function () { dropZoom(); sync(); })
          .observe(D.body, { attributes: true, attributeFilter: ['data-rv-tab'] });
      } catch (e4) {}
    }
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', function () { sync(); chase(300); }, { passive: true });
    window.addEventListener('orientationchange', function () { setTimeout(function () { sync(); chase(400); }, 260); });
    D.addEventListener('visibilitychange', function () { if (!D.hidden) { sync(); kick(); } });
    if (D.fonts && D.fonts.ready && D.fonts.ready.then) {
      try { D.fonts.ready.then(function () { sync(); chase(300); }); } catch (e5) {}
    }
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { setTimeout(function () { sync(); chase(400); }, 260); });
  [500, 1200, 2400, 4200, 7000].forEach(function (ms) { setTimeout(function () { sync(); }, ms); });
  setInterval(function () { sync(); }, 4000);

  window.SG5V323 = {
    version: 'v323',
    sync: sync,
    zoom: function () { return zoomOf(activePane()); },
    vars: function () {
      return {
        hdrH: root.style.getPropertyValue('--sg5-hdr-h'),
        hdrHz: root.style.getPropertyValue('--sg5-hdr-h-z')
      };
    }
  };
})();
