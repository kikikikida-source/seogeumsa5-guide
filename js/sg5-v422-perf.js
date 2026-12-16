/* ============================================================================
   v422 · 첫 로드 경량화 — 첫 화면에 필요 없는 무거운 모듈을 '뒤로 미룬다'
   ───────────────────────────────────────────────────────────────────────────
   진단: verify-uiux-audit-v8/report.md §3 후보 7
     · HTML 1,539KB · 요청 183~184개 2,630~2,679KB · script 128개 1,597KB
     · 롱태스크 9~11건 합 837~895ms(최대 278ms) · DCL 1,398~1,798ms

   하는 일
     · 화면 첫 화면(홈)과 상단 크롬에 관여하지 않는, 다른 탭 전용 모듈 12개를
       index.html 의 <script defer> 에서 떼어 내 이 큐로 옮겼다.
       (전국 날씨 지도 · 만화 뷰어 · 커뮤니티 · 뉴스 음성/도구 · 캘린더 ·
        분양 분석 · 공공 타당성 게이지 · 통합 지도 도구 · 3D 지도 · 지하철 노선)
     · 큐는 window load 뒤 유휴(idle)에 하나씩, 원래 index.html 순서 그대로 내려받아
       실행한다. 한 파일이 끝난 뒤 다음 파일을 유휴 시간에 넣으므로 긴 작업이
       한 덩어리로 몰리지 않는다.
     · 사용자가 탭·서브탭을 누르거나 구역 이동·검색을 시작하면(pointerdown)
       대기 없이 남은 파일을 연달아 내려받는다 — 눌렀을 때 비어 보이지 않게.

   안전
     · 각 모듈의 파일·쿼리 버전은 index.html 에 있던 그대로다(내용 무수정).
     · 로드 순서는 index.html 에서의 순서와 같다(서로를 참조하는 모듈이 뒤바뀌지 않게).
     · 로드 실패 시 그 파일만 건너뛰고 다음으로 간다(무한 대기 없음).
     · 비상 스위치 ?nov422perf=1 — 이 모듈을 끄고 즉시 순서대로 다 내려받는다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v422perf) return;
  window.__sg5v422perf = 1;

  var Q = [
    'js/sg5-subway-geo.js?v=335',            /* 지하철 노선 좌표(지도) */
    'js/sg5-v251-cal.js?v=364',              /* 애플 iOS 월간 캘린더 */
    'js/sg5-v314-community.js?v=314',        /* 사랑방·Q&A 커뮤니티 */
    'js/sg5-v314-news-audio.js?v=365.2',     /* 신문 아나운서 음성 */
    'js/sg5-v365-news-tools.js?v=365.2',     /* 기사 메타 도구(🔊·가가·↗) */
    'js/sg5-v351-wxmap-geo.js?v=355',        /* 전국 날씨 지도 좌표 */
    'js/sg5-v351-wxmap.js?v=365.1',          /* 전국 날씨 지도 카드 */
    'js/sg5-v338-comic.js?v=367.2',          /* 오늘의 재개발 만화 뷰어 */
    'js/sg5-v408-feasibility.js?v=4220',     /* 공공 타당성 검증 게이지 */
    'js/sg5-v410-presale.js?v=4220',         /* 부산 신규 분양 분석 */
    'js/sg5-v420-maptools.js?v=4220',        /* 통합 지도 검색·도구 레일 */
    'js/sg5-v404-vworld3d.js?v=4220'         /* 브이월드 3D 지도 */
  ];

  var W = window, D = document;
  var i = 0, flushed = false, running = false, killed = false;
  try { if (/[?&]nov422perf=1/.test(location.search)) killed = true; } catch (e) {}

  function idle(fn, ms) {
    if (W.requestIdleCallback) { try { return W.requestIdleCallback(fn, { timeout: ms || 1600 }); } catch (e) {} }
    return setTimeout(fn, 16);
  }

  function next() {
    if (running || i >= Q.length) return;
    running = true;
    var src = Q[i++];
    var s = D.createElement('script');
    s.src = src;
    s.async = false;
    s.setAttribute('data-sg5v422', '');
    s.onload = s.onerror = function () {
      running = false;
      if (i >= Q.length) return;
      if (flushed) next();                       /* 누른 뒤에는 쉬지 않고 이어서 */
      else idle(next, 1400);                     /* 그 밖에는 다음 유휴에 하나씩 */
    };
    (D.body || D.documentElement).appendChild(s);
  }

  function start() {
    if (killed) { flushed = true; next(); return; }
    /* 첫 화면과 첫 스크롤이 완전히 끝난 뒤부터(약 2초). 그 전에 사용자가 탭을 누르면
       flush 가 바로 내려받는다. */
    setTimeout(function () { idle(next, 2600); }, 1800);
  }

  if (D.readyState === 'complete') start();
  else W.addEventListener('load', start, { once: true });

  /* 사용자가 움직이면 대기 없이 남은 것을 이어서 (탭·서브탭·메뉴·지도 버튼) */
  function flush() {
    if (flushed) return;
    flushed = true;
    if (!running) next();
  }
  D.addEventListener('pointerdown', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('.rv-tabbar, .rv-subtab, .rv-subtabs, [data-tab], [data-subtab], #sg5SearchBtn, .v256-toc, .ph-panel')) flush();
  }, { passive: true, capture: true });
  W.addEventListener('sg5:tab', flush);
  D.addEventListener('visibilitychange', function () { if (D.visibilityState === 'visible') idle(next, 1200); });

  W.SG5V422PERF = {
    list: Q.slice(),
    pending: function () { return Q.length - i; },
    loaded: function () { return i; },
    flush: flush
  };
})();
