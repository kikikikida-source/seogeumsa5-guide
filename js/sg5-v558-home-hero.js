/* ============================================================================
   v558 · 홈 '1안 · 공지 히어로형' (사용자 선택 2026-12-31)
   ────────────────────────────────────────────────────────────────────────────
   위 → 아래 (첫 화면)
     ① 상단 핵심 공지 히어로 카드 — 애플 블루 그라데이션, 라운드 22px
          좌상단 `12.31 조합공지 · NEW` · 우상단 `다음 일정 D-7`
          `시공사 공사비 검토 결과` / `대안1 약 1조 8,319억 원`
          `연면적 8.93%↓ 대비 공사비 5.40%↓ · 확정 전`
          버튼 2개: `공문·요약 PDF 보기`(반투명 블루) · `1.7 이사회 일정 ›`(흰색)
     ② 4×2 정석 퀵메뉴 흰 카드 (라운드 20px, 애플 파스텔 스쿼클) — 가로 스냅 캐러셀
          1페이지(기본): 지도 · 내 돈 계산 · 사업 현황 · 오늘의 신문
                          실거래가 · 고시·공고 · 자료실 · 정관
          2~10페이지: 나머지 전체 메뉴 72개(수요·입주 포함, 운영진 전용 `회원관리` 제외)를 4×2씩 9페이지로.
          → 1~10페이지 · 80타일 (v573). `회원관리`는 전체 메뉴 시트에 그대로 있다.
          각 페이지는 v546 이 전체 메뉴 시트에서 만든 #v545HeroTrack 의 실제
          메뉴 노드(이름·아이콘·이동 속성 그대로)를 복제해 쓴다 — 새 이동 경로 없음.
          그리드 아래 iOS 페이지 점(현재 페이지 = 길쭉한 블루 pill, 탭하면 이동),
          맨 아래 `전체 메뉴 80개 ›` — 전체 메뉴 시트 sg5OpenAllMenu 로 연결.
     v576(2027-01-02) — 내비게이션·어포던스 고도화
          · 도트 오른쪽에 `‹ 1 / 10 ›` 페이지 인디케이터(이전/다음 40px 버튼 · 스와이프와 100% 동기화)
          · 맨 아래를 두 버튼으로: `빠른 검색`(전체 메뉴 시트를 열고 #sg5AmSearch 에 바로 포커스) +
            `전체 메뉴 80개 ›`
          · 캐러셀 양옆 가장자리 페이드(첫 페이지는 오른쪽만, 마지막 페이지는 왼쪽만, 중간은 양쪽)
     ③ 내 리포트 — 헤더 `내 리포트` + `전체 ›`, 그 아래 2열 카드가 먼저 온다
          (v546 의 v545SecMy 안에서 #v545SchedSlot 을 #v545MySlot 앞으로 옮긴다)
   ─ 기존 상단 블록(인기·속보 티커 / 지도 타일+10페이지 캐러셀 / 6아이콘 바)은
     DOM 에서 지우지 않고 CSS 로만 숨긴다 — 기능·딥링크 그대로.
   ─ 상세 표(증액 5 · 절감 9 · 추진 방안 3 · 일정)는 v558-costplan.js 가
     고시·공문 타임라인(#docTimeline) 맨 위에 두는 #v558CostCard 를 연다.
   ─ `공문·요약 PDF 보기` → 아래 시트(#v558PdfSheet)에서 원문 2건 중 선택 →
     openPdfModal('costcalc' | 'costsummary') (v215 앱 안 PDF 리더).
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5V558h) return;
  window.__sg5V558h = 1;

  var D = document, W = window;

  function $(id) { return D.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function ddayLeft() {
    try {
      var n = new Date();
      var t0 = new Date(n.getFullYear(), n.getMonth(), n.getDate());
      return Math.round((new Date(2027, 0, 7) - t0) / 86400000);
    } catch (e) { return 7; }
  }
  function ddayText() {
    var d = ddayLeft();
    return d > 0 ? ('D-' + d) : (d === 0 ? 'D-DAY' : ('D+' + Math.abs(d)));
  }

  /* ── 1페이지 4×2 정석 메뉴 (v546 전체 메뉴 시트와 같은 목적지의 data-v545-go) ── */
  var MENU = [
    { go: 'map', cat: 'project', icon: 'i-map', label: '지도', aria: '지도 — 통합 지도 전체화면 열기' },
    { go: 'calc', cat: 'money', icon: 'i-calc', label: '내 돈 계산', aria: '내 돈 계산 — 분담금·세금·이주비 계산기 열기' },
    { go: 'progress', cat: 'news', icon: 'i-v488-progress', label: '사업 현황', aria: '사업 현황 — 사업 단계와 일정 보기' },
    { go: 'news', cat: 'news', icon: 'i-news', label: '오늘의 신문', aria: '오늘의 신문 — 오늘 지면 보기' },
    { go: 'daily', cat: 'market', icon: 'i-v488-daily', label: '실거래가', aria: '실거래가 — 금정구·비교 단지 실거래 보기' },
    { go: 'docTimeline', cat: 'docs', icon: 'i-scroll', label: '고시·공고', aria: '고시·공고 — 고시·공문 수치 타임라인 보기' },
    { go: 'archive', cat: 'place', icon: 'i-folder', label: '자료실', aria: '자료실 — 설계·인허가 자료와 회의록 보기' },
    { go: 'law', cat: 'neutral', icon: 'i-book-open', label: '정관', aria: '정관 — 서금사5구역 정관·도정법·조례 새 창에서 열기' }
  ];

  /* ── 스타일 ─────────────────────────────────────────────────────────── */
  var CSS = `
/* ① 기존 상단 블록은 숨긴다 (DOM 유지) + #sg5HomeTop 껍데기를 투명하게 */
html:root[data-theme] body #pane-home > #sg5HomeTop.sg5top{display:flex !important;flex-direction:column;gap:10px;margin:-10px 0 10px !important;padding:0 !important;border:0 !important;border-radius:0 !important;background:transparent !important;box-shadow:none !important;}
html:root[data-theme] body #pane-home #sg5HomeTop > #sg5TopTickerSlot,
html:root[data-theme] body #pane-home #sg5HomeTop > #v545Hero,
html:root[data-theme] body #pane-home #sg5HomeTop > #v545Quick6{display:none !important;}

/* ② 공지 히어로 카드 — 애플 블루 그라데이션 · 라운드 22px */
#v558Hero{position:relative;overflow:hidden;padding:16px 16px 15px;border-radius:22px;color:#fff;
  background:linear-gradient(128deg,#3A86F8 0%,#1F6DF2 46%,#0C55DE 100%);
  box-shadow:0 12px 26px -14px rgba(18,86,224,.65),inset 0 1px 0 rgba(255,255,255,.22);}
#v558Hero .v558h-orb{position:absolute;right:-58px;top:-76px;width:230px;height:230px;border-radius:50%;background:radial-gradient(circle at 40% 60%,rgba(255,255,255,.26),rgba(255,255,255,.06) 62%,rgba(255,255,255,0) 72%);pointer-events:none;}
#v558Hero .v558h-top{position:relative;display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 12px;}
#v558Hero .v558h-badge{display:inline-flex;align-items:center;min-height:26px;padding:0 10px;border-radius:999px;background:rgba(255,255,255,.22);color:#fff;font-size:11.5px;font-weight:900;letter-spacing:-.02em;line-height:1;white-space:nowrap;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);}
#v558Hero .v558h-dday{font-size:12.5px;font-weight:800;letter-spacing:-.01em;color:rgba(255,255,255,.94);white-space:nowrap;font-variant-numeric:tabular-nums;}
#v558Hero .v558h-title{position:relative;margin:0;font-size:19.5px;font-weight:800;letter-spacing:-.04em;line-height:1.28;color:#fff;word-break:keep-all;}
#v558Hero .v558h-title b{display:block;margin-top:2px;font-size:27px;font-weight:900;letter-spacing:-.045em;line-height:1.2;color:#fff;}
#v558Hero .v558h-sub{position:relative;margin:7px 0 0;font-size:12.5px;font-weight:700;letter-spacing:-.02em;line-height:1.4;color:rgba(255,255,255,.86);word-break:keep-all;}
#v558Hero .v558h-btns{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0 0;}
#v558Hero .v558h-btns button{display:flex;align-items:center;justify-content:center;gap:3px;min-height:46px;padding:0 8px;border-radius:14px;font-family:inherit;font-size:14px;font-weight:900;letter-spacing:-.03em;line-height:1.2;cursor:pointer;-webkit-tap-highlight-color:transparent;word-break:keep-all;}
#v558Hero .v558h-btns button:active{transform:scale(.98);}
#v558Hero .v558h-b1{border:1px solid rgba(255,255,255,.26);background:rgba(255,255,255,.16);color:#fff;}
#v558Hero .v558h-b2{border:0;background:#fff;color:#1C5BDC;box-shadow:0 4px 12px rgba(8,52,150,.24);}
#v558Hero .v558h-b2 i{font-style:normal;font-weight:900;font-size:15px;line-height:1;transform:translateY(-1px);}

/* ③ 4×2 정석 퀵메뉴 카드 — 가로 스크롤 스냅 캐러셀(v559: 좌우 넘김 복구) */
#v558Menu{display:block;padding:10px 8px 6px;border-radius:20px;background:var(--v545-card,#fff);border:1px solid var(--v545-hair,rgba(60,60,67,.10));box-shadow:var(--v545-shadow,0 1px 2px rgba(0,0,0,.03),0 4px 14px rgba(0,0,0,.04));}
#v558Menu #v558mVp.v558m-vp{position:relative;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory !important;-webkit-overflow-scrolling:touch;scrollbar-width:none;-ms-overflow-style:none;overscroll-behavior-x:contain;touch-action:pan-x pan-y;-webkit-mask-image:none !important;mask-image:none !important;scroll-behavior:auto;}
#v558Menu .v558m-vp::-webkit-scrollbar{display:none;width:0;height:0;}
#v558Menu .v558m-track{display:flex;align-items:flex-start;width:100%;}
#v558Menu .v558m-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px 2px;align-items:start;}
#v558Menu .v558m-page{flex:0 0 100%;width:100%;min-width:0;box-sizing:border-box;scroll-snap-align:start;}
#v558Menu .v558m-i{min-height:78px;justify-content:center;gap:5px;}
#v558Menu .v558m-i .v545-ic{width:46px;height:46px;border-radius:14px;}
#v558Menu .v558m-i .v545-ic > svg.ic{width:23px;height:23px;}
#v558Menu .v558m-i .v545-hi-l{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;min-height:18px;max-height:32px;font-size:13px;font-weight:800;letter-spacing:-.045em;line-height:16px;white-space:normal;overflow:hidden;word-break:keep-all;overflow-wrap:anywhere;}
/* iOS 페이지 인디케이터 — 현재 페이지는 길쭉한 블루 pill, 나머지는 점 (탭하면 그 페이지로)
   v576 — 도트 오른쪽에 ‹ 1 / 10 › 페이저, 아래에 검색 + 전체 메뉴 두 버튼 */
#v558Menu .v558m-bar{display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:40px;margin:4px 0 0;}
#v558Menu .v558m-dots{flex:1 1 auto;min-width:0;display:flex;align-items:center;justify-content:center;gap:0;height:32px;margin:0;padding:0;}
#v558Menu .v558m-dot{position:relative;flex:0 1 19px;width:19px;min-width:11px;height:32px;padding:0;border:0;border-radius:999px;background:transparent;cursor:pointer;-webkit-tap-highlight-color:transparent;}
#v558Menu .v558m-dot::before{content:"";position:absolute;left:50%;top:50%;width:6px;height:6px;border-radius:999px;background:var(--v545-dot,rgba(60,60,67,.26));transform:translate(-50%,-50%);transition:width .28s cubic-bezier(.22,1,.36,1),background-color .2s ease;}
#v558Menu .v558m-dot.is-on::before{width:16px;background:var(--v545-dot-on,#3468D1);}
#v558Menu .v558m-pager{flex:0 0 auto;display:inline-flex;align-items:center;gap:0;}
#v558Menu .v558m-pg{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;padding:0;border:0;border-radius:999px;background:transparent;color:var(--v545-nav,rgba(60,60,67,.86));cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background-color .14s ease,opacity .14s ease,transform .12s ease;}
#v558Menu .v558m-pg svg{width:18px;height:18px;display:block;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;}
#v558Menu .v558m-pg:active{background:rgba(60,60,67,.08);transform:scale(.94);}
:root[data-theme="dark"] #v558Menu .v558m-pg:active{background:rgba(255,255,255,.10);}
#v558Menu .v558m-pg:disabled{opacity:.26;cursor:default;}
#v558Menu .v558m-pg:disabled:active{background:transparent;transform:none;}
#v558Menu .v558m-pgc{min-width:42px;text-align:center;font-size:12.5px;font-weight:800;letter-spacing:-.02em;line-height:1;color:var(--v545-dim,#636366);font-variant-numeric:tabular-nums;white-space:nowrap;}
#v558Menu .v558m-foot{display:flex;align-items:stretch;gap:8px;margin:4px 0 0;}
#v558Menu .v558m-search{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:44px;padding:0 16px;border:1px solid rgba(240,90,67,.26);border-radius:16px;background:var(--v545-card,#fff);color:#C43F29;font-family:inherit;font-size:12.5px;font-weight:800;letter-spacing:-.02em;line-height:1;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background-color .15s ease,transform .12s ease;}
#v558Menu .v558m-search svg{width:15px;height:15px;display:block;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;}
#v558Menu .v558m-search:active{transform:scale(.97);background:rgba(240,90,67,.10);}
:root[data-theme="dark"] #v558Menu .v558m-search{background:rgba(244,106,84,.14);border-color:rgba(244,106,84,.34);color:#FFB3A4;}
:root[data-theme="dark"] #v558Menu .v558m-search:active{background:rgba(244,106,84,.24);}
#v558Menu .v558m-all{display:flex;align-items:center;justify-content:center;gap:4px;width:100%;min-height:38px;margin:2px 0 0;padding:0;border:0;border-top:1px solid var(--v545-line,rgba(60,60,67,.10));background:transparent;font-family:inherit;font-size:12px;font-weight:800;letter-spacing:-.02em;color:var(--v545-dim,#636366);cursor:pointer;}
#v558Menu .v558m-all i{font-style:normal;font-weight:900;}
/* v576 — 캐러셀 가장자리 페이드(첫 페이지는 오른쪽만, 마지막 페이지는 왼쪽만, 중간은 양쪽) */
#v558Menu #v558mVp.v558m-vp.is-fade-r{-webkit-mask-image:linear-gradient(to right,#000 0,#000 calc(100% - 10px),rgba(0,0,0,0) 100%) !important;mask-image:linear-gradient(to right,#000 0,#000 calc(100% - 10px),rgba(0,0,0,0) 100%) !important;}
#v558Menu #v558mVp.v558m-vp.is-fade-l{-webkit-mask-image:linear-gradient(to right,rgba(0,0,0,0) 0,#000 10px,#000 100%) !important;mask-image:linear-gradient(to right,rgba(0,0,0,0) 0,#000 10px,#000 100%) !important;}
#v558Menu #v558mVp.v558m-vp.is-fade-l.is-fade-r{-webkit-mask-image:linear-gradient(to right,rgba(0,0,0,0) 0,#000 10px,#000 calc(100% - 10px),rgba(0,0,0,0) 100%) !important;mask-image:linear-gradient(to right,rgba(0,0,0,0) 0,#000 10px,#000 calc(100% - 10px),rgba(0,0,0,0) 100%) !important;}
@media (prefers-reduced-motion:reduce){#v558Menu .v558m-dot::before,#v558Menu .v558m-pg,#v558Menu .v558m-search{transition:none;}#v558Menu .v558m-pg:active,#v558Menu .v558m-search:active{transform:none;}}

/* ④ 내 리포트 — 2열 카드가 헤더 바로 아래, 전체 › 링크, 파란 '이사회 예정' 알약 */
#v545SecMy > .v545-plain-h .v558-myall{margin-left:auto;display:inline-flex;align-items:center;gap:2px;min-height:44px;padding:0 4px;border:0;background:transparent;font-family:inherit;font-size:13px;font-weight:800;letter-spacing:-.02em;color:var(--v545-dim,#636366);cursor:pointer;}
#v545SecMy > .v545-plain-h .v558-myall i{font-style:normal;font-weight:900;font-size:14px;transform:translateY(-1px);}
#pane-home #sg5TopSchedule .sg5sc-t{background:var(--v545-card,#fff);border:1px solid var(--v545-hair,rgba(60,60,67,.10));border-radius:16px;padding:11px 12px;box-shadow:var(--v545-shadow,0 1px 2px rgba(0,0,0,.03),0 4px 14px rgba(0,0,0,.04));min-height:86px;}
#pane-home #sg5TopSchedule .sg5sc-pill.is-warn{background:rgba(52,104,209,.10) !important;color:#2F5FC8 !important;}
:root[data-theme="dark"] #pane-home #sg5TopSchedule .sg5sc-pill.is-warn{background:rgba(127,184,255,.18) !important;color:#7FB8FF !important;}
#pane-home #sg5TopSchedule .sg5sc-d{font-size:26px;line-height:1.05;}
#pane-home #sg5TopSchedule .sg5sc-l{font-size:12.5px;font-weight:700;color:var(--v545-dim,#636366);}

/* ⑤ PDF 선택 시트 */
#v558PdfSheet.v558p-bd{position:fixed;inset:0;z-index:9500;display:flex;align-items:flex-end;justify-content:center;background:rgba(10,18,34,.46);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);}
#v558PdfSheet[hidden]{display:none !important;}
#v558PdfSheet .v558p-win{width:100%;max-width:520px;padding:10px 16px calc(var(--rv-tabbar-h,64px) + 22px + env(safe-area-inset-bottom,0px));border-radius:22px 22px 0 0;background:var(--v545-card,#fff);color:var(--v545-ink,#1C1C1E);box-shadow:0 -12px 34px rgba(0,0,0,.22);}
#v558PdfSheet .v558p-h{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;}
#v558PdfSheet .v558p-h b{font-size:17px;font-weight:900;letter-spacing:-.03em;}
#v558PdfSheet .v558p-x{width:44px;height:44px;border:0;border-radius:50%;background:var(--v545-tile,#F4F5F7);color:var(--v545-dim,#636366);font-size:16px;font-weight:900;cursor:pointer;}
#v558PdfSheet .v558p-s{margin:0 0 8px;font-size:12.5px;font-weight:700;color:var(--v545-dim,#636366);}
#v558PdfSheet .v558p-doc{display:flex;align-items:center;gap:8px;width:100%;min-height:60px;margin:0 0 8px;padding:10px 12px;border-radius:14px;border:1px solid var(--v545-line,rgba(60,60,67,.10));background:var(--v545-tile,#F4F5F7);color:var(--v545-ink,#1C1C1E);font-family:inherit;text-align:left;cursor:pointer;}
#v558PdfSheet .v558p-doc b{display:block;font-size:14.5px;font-weight:900;letter-spacing:-.03em;line-height:1.3;}
#v558PdfSheet .v558p-doc span{display:block;margin-top:2px;font-size:11.5px;font-weight:700;color:var(--v545-dim,#636366);}
#v558PdfSheet .v558p-doc i{margin-left:auto;font-style:normal;font-size:17px;font-weight:900;color:var(--v545-dim,#636366);}
`;

  function injectCss() {
    if ($('sg5V558hCss')) return;
    var st = D.createElement('style');
    st.id = 'sg5V558hCss';
    st.textContent = CSS;
    (D.head || D.documentElement).appendChild(st);
  }

  /* ── 마크업 ─────────────────────────────────────────────────────────── */
  function heroHtml() {
    return '<section class="v558h" id="v558Hero" aria-label="12.31 조합 공지 — 시공사 공사비 검토 결과 요약">' +
      '<span class="v558h-orb" aria-hidden="true"></span>' +
      '<div class="v558h-top"><span class="v558h-badge">12.31 조합공지 · NEW</span>' +
      '<span class="v558h-dday" id="v558hDday">다음 일정 ' + ddayText() + '</span></div>' +
      '<h2 class="v558h-title">시공사 공사비 검토 결과<b>대안1 약 1조 8,319억 원</b></h2>' +
      '<p class="v558h-sub">연면적 8.93%↓ 대비 공사비 5.40%↓ · 확정 전</p>' +
      '<div class="v558h-btns">' +
        '<button type="button" class="v558h-b1" id="v558hPdf">공문·요약 PDF 보기</button>' +
        '<button type="button" class="v558h-b2" id="v558hSched">1.7 이사회 일정 <i aria-hidden="true">›</i></button>' +
      '</div>' +
    '</section>';
  }

  /* ── v559 · 2페이지 이후 — v546 이 전체 메뉴 80개로 만든 #v545HeroTrack 노드를 복제 ──
     v546 1페이지(CORE8)에는 bigdata(수요·입주)가 있고 지도가 없다. v558 1페이지는
     지도 + 7개라 bigdata 를 같은 계열(분양·빅데이터) 자리인 sg5PresaleAnalysis 뒤에 끼워
     넣는다 → 73개.
     v573 — 마지막 11페이지에 1개만 남던 운영진 전용 `회원관리`(memberAdmin)를 홈 캐러셀
     에서만 뺀다. 72개를 8개씩 나눠 2~10페이지(9페이지) · 1페이지 8개 = 80타일 10페이지.
     전체 메뉴 시트(#v545HeroTrack)와 회원관리 기능·3502 인증은 그대로다. */
  function restPages() {
    var src = $('v545HeroTrack');
    if (!src) return null;
    var pages = [].slice.call(src.querySelectorAll('.v545-page'));
    if (pages.length < 2) return null;
    var seq = [];
    for (var i = 1; i < pages.length; i++) {
      [].push.apply(seq, [].slice.call(pages[i].querySelectorAll('.v545-hi')));
    }
    /* v573 — 홈 4×2 캐러셀에서는 회원관리(운영진 전용) 1개만 제외 → 80타일 10페이지 */
    seq = seq.filter(function (el) {
      return el.getAttribute('data-menu-id') !== 'memberAdmin';
    });
    var bd = src.querySelector('.v545-hi[data-menu-id="bigdata"]');
    if (bd) {
      var at = -1;
      for (var k = 0; k < seq.length; k++) {
        if (seq[k].getAttribute('data-menu-id') === 'sg5PresaleAnalysis') { at = k; break; }
      }
      if (at >= 0) seq.splice(at + 1, 0, bd); else seq.push(bd);
    }
    if (!seq.length) return null;
    var out = [];
    for (var j = 0; j < seq.length; j += 8) out.push(seq.slice(j, j + 8));
    return out;
  }

  function cloneItem(a) {
    var c = a.cloneNode(true);
    if (c.classList) c.classList.add('v558m-i');
    c.setAttribute('draggable', 'false');
    return c.outerHTML;
  }

  function menuInnerHtml() {
    var p1 = MENU.map(function (m) {
      return '<button type="button" class="v545-hi v558m-i" data-v545-go="' + esc(m.go) + '" aria-label="' + esc(m.aria) + '">' +
        '<span class="v545-ic cat-' + esc(m.cat) + '" aria-hidden="true"><svg class="ic" aria-hidden="true" focusable="false"><use href="#' + esc(m.icon) + '"></use></svg></span>' +
        '<b class="v545-hi-l">' + esc(m.label) + '</b></button>';
    }).join('');
    var rest = restPages();
    var pages = [p1];
    if (rest) rest.forEach(function (list) { pages.push(list.map(cloneItem).join('')); });
    var total = pages.length;
    var tiles = (rest ? rest.reduce(function (n, p) { return n + p.length; }, 0) : 0) + MENU.length;
    var track = pages.map(function (html, i) {
      return '<div class="v558m-grid v558m-page' + (i === 0 ? ' is-cur' : '') + '" data-page="' + i + '" role="group" aria-label="' + (i + 1) + '페이지 메뉴">' + html + '</div>';
    }).join('');
    var dots = '';
    for (var d = 0; d < total; d++) {
      dots += '<button type="button" class="v558m-dot' + (d === 0 ? ' is-on' : '') + '" data-page="' + d + '" data-sg5h44skip="1" aria-label="' + (d + 1) + '페이지로 이동"' + (d === 0 ? ' aria-current="true"' : '') + '></button>';
    }
    var chevL = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>';
    var chevR = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9.5 5.5L16 12l-6.5 6.5"/></svg>';
    var icoSearch = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/></svg>';
    return '<div class="v558m-vp" id="v558mVp" role="group" aria-roledescription="carousel" aria-label="전체 메뉴 ' + tiles + '개 — 좌우로 넘겨 보세요">' +
        '<div class="v558m-track" id="v558mTrack">' + track + '</div>' +
      '</div>' +
      '<div class="v558m-bar" id="v558mBar">' +
        '<div class="v558m-dots" id="v558mDots" role="group" aria-label="메뉴 페이지 선택">' + dots + '</div>' +
        '<div class="v558m-pager" id="v558mPager" role="group" aria-label="메뉴 페이지 이동">' +
          '<button type="button" class="v558m-pg v558m-pv" id="v558mPrev" data-v576-pg="-1" aria-label="이전 메뉴 페이지">' + chevL + '</button>' +
          '<span class="v558m-pgc" id="v558mCount" aria-live="polite" aria-atomic="true">1 / ' + total + '</span>' +
          '<button type="button" class="v558m-pg v558m-nx" id="v558mNext" data-v576-pg="1" aria-label="다음 메뉴 페이지">' + chevR + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="v558m-foot" id="v558mFoot">' +
        '<button type="button" class="v558m-search" id="v558mSearch" aria-label="빠른 검색 — 전체 메뉴 시트의 검색창 열기">' + icoSearch + '<span>빠른 검색</span></button>' +
        '<button type="button" class="v558m-all" data-v545-go="allmenu" aria-label="전체 메뉴 80개 열기">전체 메뉴 80개 <i aria-hidden="true">›</i></button>' +
      '</div>';
  }

  function menuHtml() {
    return '<section class="v558m" id="v558Menu" aria-label="주요 메뉴 — 좌우로 넘겨 보세요">' + menuInnerHtml() + '</section>';
  }

  /* ── v559 · 가로 스냅 캐러셀 — 페이지 점 동기화 · 점 탭 이동 · 리사이즈 정렬 ── */
  function initCarousel() {
    var vp = $('v558mVp');
    if (!vp || vp.__v558car) return;
    var sec = $('v558Menu');
    var dotsWrap = $('v558mDots');
    if (!sec || !dotsWrap) return;
    vp.__v558car = 1;
    var cur = 0, raf = 0, rt = 0;
    function w() { return vp.clientWidth || 1; }
    function nPages() { return vp.querySelectorAll('.v558m-page').length || 1; }
    function dots() { return [].slice.call(dotsWrap.querySelectorAll('.v558m-dot')); }
    function reduced() {
      try {
        if (D.documentElement.getAttribute('data-motion') === 'reduce') return true;
        return !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
      } catch (e) { return false; }
    }
    function setDot(i) {
      i = Math.max(0, Math.min(nPages() - 1, i));
      if (dotsWrap.getAttribute('data-cur') === String(i)) return;
      cur = i;
      dotsWrap.setAttribute('data-cur', String(i));
      dots().forEach(function (d, k) {
        d.classList.toggle('is-on', k === i);
        if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
      var pages = vp.querySelectorAll('.v558m-page');
      for (var p = 0; p < pages.length; p++) pages[p].classList.toggle('is-cur', p === i);
      /* v576 — `‹ 1 / 10 ›` 페이저·가장자리 페이드도 같은 상태를 따른다 */
      var totalN = nPages();
      var cnt = $('v558mCount');
      if (cnt) cnt.textContent = (i + 1) + ' / ' + totalN;
      var pv = $('v558mPrev'), nx = $('v558mNext');
      if (pv) { var pOff = i <= 0; pv.disabled = pOff; pv.setAttribute('aria-disabled', pOff ? 'true' : 'false'); }
      if (nx) { var nOff = i >= totalN - 1; nx.disabled = nOff; nx.setAttribute('aria-disabled', nOff ? 'true' : 'false'); }
      vp.classList.toggle('is-fade-l', i > 0);
      vp.classList.toggle('is-fade-r', i < totalN - 1);
    }
    function pageNow() {
      return Math.max(0, Math.min(nPages() - 1, Math.round(vp.scrollLeft / w())));
    }
    function goTo(i, instant) {
      i = Math.max(0, Math.min(nPages() - 1, i));
      var left = i * w();
      try { vp.scrollTo({ left: left, behavior: (instant || reduced()) ? 'auto' : 'smooth' }); }
      catch (e) { vp.scrollLeft = left; }
      setDot(i);
    }
    vp.addEventListener('scroll', function () {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; setDot(pageNow()); });
    }, { passive: true });
    if (typeof vp.addEventListener === 'function') {
      vp.addEventListener('scrollend', function () { setDot(pageNow()); });
    }
    if (!sec.__v558dot) {
      sec.__v558dot = 1;
      sec.addEventListener('click', function (e) {
        var t = e.target;
        if (!t || !t.closest) return;
        var d = t.closest('.v558m-dot');
        if (d) {
          e.preventDefault();
          var i = Number(d.getAttribute('data-page'));
          if (!isFinite(i)) return;
          goTo(i);
          try { W.sg5Haptic && W.sg5Haptic('light'); } catch (e0) {}
          return;
        }
        /* v576 — ‹ 이전 / 다음 › 페이지 버튼 */
        var pg = t.closest('[data-v576-pg]');
        if (pg) {
          e.preventDefault();
          var dir = Number(pg.getAttribute('data-v576-pg')) || 0;
          if (!dir) return;
          goTo(cur + dir);
          try { W.sg5Haptic && W.sg5Haptic('light'); } catch (e1) {}
          return;
        }
        /* v576 — 빠른 검색: 전체 메뉴 시트를 열고 검색창(#sg5AmSearch)에 포커스 */
        if (t.closest('#v558mSearch')) {
          e.preventDefault();
          openSearch();
          return;
        }
      });
    }
    W.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        var p = Math.max(0, Math.min(nPages() - 1, cur));
        try { vp.scrollTo({ left: p * w(), behavior: 'auto' }); } catch (e) { vp.scrollLeft = p * w(); }
        setDot(p);
      }, 120);
    });
    setDot(0);
    W.sg5v558Menu = {
      goTo: goTo, next: function () { goTo(cur + 1); }, prev: function () { goTo(cur - 1); },
      page: function () { return cur; },
      state: function () { return { page: cur, x: Math.round(vp.scrollLeft), w: w(), pages: nPages() }; }
    };
  }

  /* v576 — 빠른 검색: 전체 메뉴 시트(sg5OpenAllMenu)를 연 뒤 검색창 #sg5AmSearch 에 바로 포커스.
     시트는 처음 열 때 DOM 을 만들기 때문에 여러 번 시도해 확실히 잡는다. */
  function openSearch() {
    try { if (typeof W.sg5OpenAllMenu === 'function') W.sg5OpenAllMenu(); } catch (e) {}
    [0, 60, 180, 360, 700].forEach(function (ms) {
      setTimeout(function () {
        var i = $('sg5AmSearch');
        if (!i) return;
        try { i.focus({ preventScroll: true }); } catch (e) { try { i.focus(); } catch (e2) {} }
      }, ms);
    });
    try { W.sg5Haptic && W.sg5Haptic('light'); } catch (e0) {}
  }

  /* v546 히어로가 아직 없어 1페이지만 그렸다면, 소스가 생기면 캐러셀로 다시 그린다 */
  function syncCarousel() {
    var m = $('v558Menu');
    if (!m) return;
    var track = $('v558mTrack');
    var hasRest = track && track.querySelectorAll('.v558m-page').length > 1;
    if (!hasRest && !m.__v558carDone) {
      var rest = restPages();
      if (rest) {
        m.innerHTML = menuInnerHtml();
        m.__v558carDone = 1;
      }
    }
    initCarousel();
  }

  function sheetHtml() {
    return '<div class="v558p-bd" id="v558PdfSheet" hidden role="dialog" aria-modal="true" aria-label="공사비 공문·요약 PDF 보기">' +
      '<div class="v558p-win">' +
        '<div class="v558p-h"><b>공사비 공문 · 요약 PDF</b><button type="button" class="v558p-x" data-v558p-close aria-label="닫기">✕</button></div>' +
        '<p class="v558p-s">2026. 12. 17. 포스코이앤씨·GS건설 공문 원문입니다. 누르면 앱 안 PDF 리더로 열립니다.</p>' +
        '<button type="button" class="v558p-doc" data-v558p-doc="costcalc"><span><b>도급공사비 제출의 건</b><span>공문 원문 · 2쪽 · 2026. 12. 17. 양사 날인</span></span><i aria-hidden="true">›</i></button>' +
        '<button type="button" class="v558p-doc" data-v558p-doc="costsummary"><span><b>도급공사금액 요약 ver4</b><span>사업시행인가고시 기준 · 1쪽 · 2026. 12. 17.</span></span><i aria-hidden="true">›</i></button>' +
      '</div>' +
    '</div>';
  }

  function build() {
    var top = $('sg5HomeTop');
    if (!top) return;
    if (!$('v558Hero')) {
      var t1 = D.createElement('div');
      t1.innerHTML = heroHtml();
      top.appendChild(t1.firstChild);
    }
    if (!$('v558Menu')) {
      var t2 = D.createElement('div');
      t2.innerHTML = menuHtml();
      top.appendChild(t2.firstChild);
    }
    if (!$('v558PdfSheet')) {
      var t3 = D.createElement('div');
      t3.innerHTML = sheetHtml();
      (D.body || D.documentElement).appendChild(t3.firstChild);
    }
    fixMyReport();
  }

  /* 내 리포트 — 2열 카드(#v545SchedSlot)를 헤더 바로 아래(#v545MySlot 앞)로, 헤더에 `전체 ›` */
  function fixMyReport() {
    var sec = $('v545SecMy');
    if (!sec) return;
    var sch = $('v545SchedSlot'), slot = $('v545MySlot');
    /* v559 — 사이에 `오늘의 신문` 카드(#v559NewsCard)가 끼면 sched 바로 뒤가 slot 이 아니다.
       sched 가 slot 보다 뒤에 있을 때만 옮긴다(앞에 있으면 그대로 둔다). */
    if (sch && slot && sch.parentNode === sec && slot.parentNode === sec &&
        !(sch.compareDocumentPosition(slot) & 4 /* DOCUMENT_POSITION_FOLLOWING */)) {
      sec.insertBefore(sch, slot);
    }
    var ph = sec.querySelector('.v545-plain-h');
    if (ph && !ph.querySelector('.v558-myall')) {
      var b = D.createElement('button');
      b.type = 'button';
      b.className = 'v558-myall';
      b.setAttribute('data-v545-go', 'myReport');
      b.setAttribute('aria-label', '내 리포트 전체 보기');
      b.innerHTML = '전체 <i aria-hidden="true">›</i>';
      ph.appendChild(b);
    }
  }

  /* v546 이 히어로·6아이콘을 다시 맞춰도 이 카드 두 장은 끝에 남는다 */
  function place() {
    var top = $('sg5HomeTop');
    var h = $('v558Hero'), m = $('v558Menu');
    if (!top || !h || !m) return;
    if (top.lastElementChild !== m || m.previousElementSibling !== h) {
      top.appendChild(h);
      top.appendChild(m);
    }
    var dd = $('v558hDday');
    if (dd) {
      var t = '다음 일정 ' + ddayText();
      if (dd.textContent !== t) dd.textContent = t;
    }
    fixMyReport();
  }

  /* ── PDF 시트 열고 닫기 ─────────────────────────────────────────────── */
  function openSheet() {
    var s = $('v558PdfSheet');
    if (!s) return;
    s.hidden = false;
    try { W.sg5Haptic && W.sg5Haptic('light'); } catch (e) {}
    var first = s.querySelector('[data-v558p-doc]');
    if (first) { try { first.focus({ preventScroll: true }); } catch (e) {} }
  }
  function closeSheet() {
    var s = $('v558PdfSheet');
    if (s) s.hidden = true;
  }

  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('#v558hPdf')) { e.preventDefault(); openSheet(); return; }
    if (t.closest('#v558hSched')) {
      e.preventDefault();
      if (typeof W.sg5JumpTo === 'function') W.sg5JumpTo('v558CostCard');
      return;
    }
    var doc = t.closest('[data-v558p-doc]');
    if (doc) {
      var key = doc.getAttribute('data-v558p-doc');
      closeSheet();
      if (typeof W.openPdfModal === 'function') W.openPdfModal(key);
      return;
    }
    if (t.closest('[data-v558p-close]')) { closeSheet(); return; }
    var s = $('v558PdfSheet');
    if (s && !s.hidden && t === s) closeSheet();
  });

  D.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var s = $('v558PdfSheet');
    if (s && !s.hidden) closeSheet();
  });

  function tick() {
    injectCss();
    build();
    place();
    syncCarousel();
  }

  function start() {
    tick();
    [0, 80, 220, 500, 1000, 1800, 2800, 4200, 6200, 8800].forEach(function (ms) { setTimeout(tick, ms); });
    var top = $('sg5HomeTop');
    if (top && W.MutationObserver) {
      try { new W.MutationObserver(function () { place(); syncCarousel(); }).observe(top, { childList: true }); } catch (e) {}
    }
    D.addEventListener('visibilitychange', function () { if (!D.hidden) tick(); });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
})();
