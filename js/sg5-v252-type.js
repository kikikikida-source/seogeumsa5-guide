/* ═══════════════════════════════════════════════════════════════════════════
   v252 · ① 글자체·타이포 위계를 Apple KR 과 같게 통일
       ② 홈 화면 플로팅 목차 알약·홈 목차 요소 없애기
   ───────────────────────────────────────────────────────────────────────────
   · 폰트 스택: "SF Pro KR" → "SF Pro Text/Display" → "Apple SD Gothic Neo"
     → Pretendard(웹폰트, 이미 index.html 이 불러옴) → Noto Sans KR.
     아이폰에서는 Apple SD Gothic Neo, 안드로이드에서는 Pretendard 로 떨어져
     두 기기 모두 애플 코리아 화면과 같은 결이 됩니다.
   · 제목(h1/h2) = SF Pro Display 우선 · 자간 -0.028em · 굵기 700
     본문 = SF Pro Text 우선 · 자간 -0.015em · 굵기 400 / 강조 600
     숫자는 tabular-nums 로 폭을 고정해 금액·비율이 흔들리지 않게.
   · 신문 지면 카드에만 남아 있던 명조체(Noto Serif KR/Nanum Myeongjo)는
     본문·카드에서는 걷어내고 깔끔한 산세리프로 정리합니다.
     (지면의 종이 질감·색은 그대로 두고 글자체만 바꿉니다)
   · 목차 알약(a246)은 DOM 에서 지우지 않고 display:none 으로 끕니다 —
     내용 탭 상단 목차 바 끝 '목차' 칩이 같은 '전체 목차' 시트를 열기 때문에
     (v250) 숨은 요소의 click() 으로 그 시트를 계속 쓸 수 있어야 합니다.
   · 새 api/*.js 없음 · 저장하는 개인 입력 없음
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v252type) return;
  window.__sg5v252type = 1;

  var V = 'v252';
  var D = document;
  function $(id) { return D.getElementById(id); }

  var STACK_TEXT = '"SF Pro KR", "SF Pro Text", "SF Pro Display", "Apple SD Gothic Neo", "Pretendard Variable", "Pretendard", "Noto Sans KR", -apple-system, BlinkMacSystemFont, system-ui, sans-serif';
  var STACK_DISP = '"SF Pro KR", "SF Pro Display", "SF Pro Text", "Apple SD Gothic Neo", "Pretendard Variable", "Pretendard", "Noto Sans KR", -apple-system, BlinkMacSystemFont, system-ui, sans-serif';

  var CSS = `
/* ── ① 폰트 스택 ─────────────────────────────────────────────────────────── */
html:root {
  --sans: ${STACK_TEXT};
  --serif: ${STACK_TEXT};
  --ap-font: ${STACK_TEXT};
  --ap-font-disp: ${STACK_DISP};
}
html:root body,
html:root body button,
html:root body input,
html:root body select,
html:root body textarea {
  font-family: ${STACK_TEXT} !important;
  letter-spacing: -0.015em;
  font-feature-settings: "kern" 1;
  text-rendering: optimizeLegibility;
}
/* 카드·섹션 안의 구성 요소도 같은 결로 (Pretendard 우선으로 박혀 있던 것 포함) */
html:root body .rv-app :not(svg):not(svg *):not(use):not(h1):not(h2):not(h3):not(h4) {
  font-family: inherit;
}
html:root body .rv-app .a120-card,
html:root body .rv-app .a120-nav,
html:root body .rv-app .a120-hero,
html:root body .rv-app .a120-prog,
html:root body .rv-app .f231-cap,
html:root body .rv-app .v252-card {
  font-family: ${STACK_TEXT};
}

/* ── 제목 = SF Pro Display · 자간 -0.028em · 700 ────────────────────────── */
html:root body h1,
html:root body h2,
html:root body h3,
html:root body h4,
html:root body .an-title,
html:root body .section > h2,
html:root body .section h2.ap-h2,
html:root body .an-card-t,
html:root body .ap-h2,
html:root body .v250-t2 > h2,
html:root[data-theme] body .section h2,
html:root[data-theme] body .section h3,
html:root[data-theme] body .att-ph h3,
html:root[data-theme] body .rv-sec-head b,
html:root body .news-modal h3,
html:root body .news-paper {
  font-family: ${STACK_DISP};
  letter-spacing: -0.028em !important;
}
html:root body h1, html:root body .an-title { font-weight: 700; }
html:root body h2,
html:root body .section > h2,
html:root body .section h2.ap-h2,
html:root[data-theme] body .section h2 { font-weight: 700 !important; }
html:root body h3,
html:root body .an-card-t,
html:root[data-theme] body .section h3,
html:root body .news-modal h3 { font-weight: 600 !important; }
html:root body h4 { font-weight: 600; }
html:root body .section-desc,
html:root body p,
html:root body li { letter-spacing: -0.015em; }

/* ── 굵기 위계 700 / 600 / 400 ──────────────────────────────────────────── */
html:root body { font-weight: 400; }
html:root body b,
html:root body strong,
html:root body .section-desc b,
html:root body .an-stat b,
html:root body .rv-my-pay { font-weight: 600; }
/* 아주 굵게(800·900) 박혀 있던 카드 제목만 700 으로 낮춰 계층을 고른다 */
html:root body .an-card-t,
html:root body .ph-feed-t,
html:root body .rv-sec-head b,
html:root[data-theme] body .rv-sec-head b {
  font-weight: 700 !important;
}
/* 작은 배지·칩·캡션은 원래 굵기를 지킨다(눈에 덜 띄면 오히려 읽기 나빠짐) */
html:root body [class*="badge"],
html:root body [class*="chip"],
html:root body [class*="pill"],
html:root body [class*="kicker"],
html:root body [class*="eyebrow"] { font-weight: 800; }

/* ── 숫자 정렬 (금액·비율·시간이 흔들리지 않게) ─────────────────────────── */
html:root body b,
html:root body strong,
html:root body td,
html:root body th,
html:root body .an-stat,
html:root body .an-stat b,
html:root body .v250-spec-grid .an-stat b,
html:root body .rv-my-pay,
html:root body .rv-my-cell b,
html:root body .gauge-total,
html:root body .gauge-seg,
html:root body .gauge-legend b,
html:root body [class*="num"],
html:root body [class*="price"],
html:root body [class*="amount"],
html:root body [class*="time"],
html:root body .v252-num {
  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum" 1;
}

/* ── 명조체 혼용 정리 — 신문 지면 카드도 산세리프로 ─────────────────────── */
html:root body .news-paper,
html:root body .news-paper * ,
html:root body .news-modal h3,
html:root body .nm-source,
html:root body .nm-lead,
html:root body .nm-body,
html:root body .np-paper,
html:root body .np-card {
  font-family: ${STACK_TEXT} !important;
}
html:root body .news-paper .np-head,
html:root body .news-modal h3 {
  font-family: ${STACK_DISP} !important;
  letter-spacing: -0.028em !important;
}
html:root body .news-paper .np-head { font-weight: 700 !important; }

/* ── ② 홈 목차(플로팅 챕터 알약) 완전 비활성 ─────────────────────────────── */
html:root body .a246-pill,
html:root body #a246Pill {
  display: none !important;
  visibility: hidden !important;
  opacity: 0 !important;
  pointer-events: none !important;
}
html:root body .a246-pill * { pointer-events: none !important; }
/* 홈에는 목차 바 자체를 만들지 않는다(v250 은 내용 4탭에만 붙임) */
/* v269 — 탭이 아니라 팬 기준: 홈 팬에는 세그먼트 줄이 없다 (탭을 옮겨도 나가던 화면이 흐트러지지 않게) */
html:root body #pane-home .v250-nav { display: none !important; }
`;

  function inject() {
    var el = $('sg5V252TypeCss');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V252TypeCss';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== V) {
      el.textContent = CSS;
      el.setAttribute('data-v', V);
    }
  }

  /* 알약이 늦게 만들어지면(v246 이 900ms 뒤 buildChapterPill) 한 번 더 확인해 끈다 */
  function killPill() {
    var pill = $('a246Pill');
    if (!pill) return;
    pill.classList.remove('on');
    pill.setAttribute('aria-hidden', 'true');
    pill.setAttribute('tabindex', '-1');
    if (pill.style.display !== 'none') pill.style.display = 'none';
  }

  function boot() {
    try { inject(); } catch (e) {}
    killPill();
    [300, 1100, 2400, 4200].forEach(function (ms) { setTimeout(killPill, ms); });
    if ('MutationObserver' in window) {
      try {
        new MutationObserver(function () { killPill(); })
          .observe(D.body, { childList: true, subtree: false });
      } catch (e) {}
    }
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { setTimeout(boot, 260); });

  window.SG5V252type = {
    version: V,
    stack: STACK_TEXT,
    display: STACK_DISP,
    pillHidden: function () {
      var p = $('a246Pill');
      if (!p) return true;
      var cs = getComputedStyle(p);
      return cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0;
    }
  };
})();
