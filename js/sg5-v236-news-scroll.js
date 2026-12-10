/* ═══════════════════════════════════════════════════════════════════════════
   v236 · 오늘의 신문 — 손가락이 움직이는 즉시 따라오게 (스크롤 시작 지연 제거)
   ───────────────────────────────────────────────────────────────────────────
   사용자 제보
     "뉴스기사는 터치 후 손가락으로 5mm정도 내리면 그때서야 움직이더라고."

   계측 (Playwright · CDP Input.dispatchTouchEvent 로 손가락 1px 씩 이동)
     · 목록·기사 모달 모두 '화면이 움직이기 시작하는 손가락 거리'는 브라우저
       기본 터치 슬롭(8 × 화면 배율 CSS px)과 같았다 — 페이지가 만든 추가
       데드존은 없었다. (같은 조건의 빈 페이지와 같은 값)
     · 다만 기사 모달의 스크롤 프레임이 목록의 두 배로 무거웠다.
         목록 17ms/프레임(60fps) · 모달 31~35ms/프레임(≈30fps)
         CPU 4배 쓰로틀(중급 안드로이드 근사) 모달 57ms/프레임
       → 손가락을 내려도 화면이 한 박자 늦게 따라오며 '5mm 멈칫'으로 느껴진다.

   원인
     모달이 열리면 `.rv-app` 전체(세로 8,000px · 5MB DOM)에 `filter: blur(5px)`
     를 걸고, 그 위 스크림이 다시 `backdrop-filter` 로 흐리게 만든다.
     같은 배경을 **두 번** 흐리게 만드는 이중 블러가 매 프레임 GPU/래스터를
     붙잡아 스크롤 첫 프레임이 늦게 뜬다.

   수정
     1) 모달이 열린 동안 `.rv-app` 의 `filter: blur(5px)` 를 끈다.
        뒤 배경은 스크림의 blur 가 이미 흐리게 만들고 있어 **화면은 그대로**다.
        (transform: scale(.975) 는 남겨 '물러난' 느낌 유지 — 래스터만 가볍게)
        → 모달 스크롤 프레임 31~35ms → 24~25ms (4배 쓰로틀 57ms → 38ms)
     2) `#newsPaperRoot`(오늘의 신문 목록)에 `touch-action: pan-y pinch-zoom`.
        세로 읽기만 하는 영역임을 미리 알려 제스처마다 축을 저울질하지 않게 한다.
     3) 기사 모달의 세로(슬라이드)·가로(무대) 축 분리는 v229 그대로 둔다 —
        가로 넘김(10/26 → 11/26)과 스냅은 손대지 않는다.
     4) 지금 읽는 기사(aria-hidden="false")는 미리 그려 둔다 — 스크롤 첫
        프레임이 레이아웃을 기다리지 않게.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v236) return;
  window.__sg5v236 = 1;

  var V = 'v236';

  var CSS = `
/* ── 1) 기사 모달 — 뒤 배경 이중 블러 제거 (스크림 blur 만 남긴다) ──────── */
/* v290 — :has() 는 body 전체 스타일 재계산을 매번 다시 걷게 해서 뺐다.
   뉴스 모달이 직접 켜는 body.news-modal-open 으로 같은 일을 한다. */
body.news-modal-open .rv-app {
  filter: none !important;
}

/* ── 2) 오늘의 신문 목록 — 세로 읽기 영역임을 미리 알린다 ─────────────── */
#newsPaperRoot,
#newsPaperRoot .np-item {
  touch-action: pan-y pinch-zoom;
}

/* ── 3) 지금 읽는 기사는 미리 그려 둔다 ────────────────────────────────── */
#newsModalCard .nm-slide[aria-hidden="false"] {
  content-visibility: visible;
}
`;

  function injectCss() {
    var el = document.getElementById('sg5V236Css');
    if (!el) {
      el = document.createElement('style');
      el.id = 'sg5V236Css';
      (document.head || document.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== V) { el.textContent = CSS; el.setAttribute('data-v', V); }
  }

  function boot() { try { injectCss(); } catch (e) {} }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
  window.addEventListener('load', boot);

  window.SG5V236 = { version: V };
})();
