/* ============================================================================
   v570 · 홈 상단 '7안 · 타임라인 코랄' (사용자 선택 2027-01-01)
   ────────────────────────────────────────────────────────────────────────────
   원본 시안: home_samples_v569_b/sample_7_stepper.png · tpl/s7.html
   위 → 아래 (첫 화면, 라이트 기준 · 다크는 딥 슬레이트 + 부드러운 코랄)
     · 헤더 — 서금사5구역(20px 800) · 흰 알약 인증 배지(코랄 체크 원) · 아이콘 4개
     · 히어로 — 흰 카드 라운드 22 · `12.31 조합공지 · NEW` 코랄 알약 + `다음 일정 D-6`
          `시공사 공사비 검토 결과` / `대안1 약` / `1조 8,319억 원`(38px, 억 원 코랄)
          `연면적 8.93%↓ 대비 공사비 5.40%↓ · 확정 전`
          사업 진행 단계 박스 — 8단계 스텝퍼(완료 1~3 · 현재 4 강조 링)
          v577(2027-01-02) — `현재 4단계` 대신 아래 폭 넓은 배지 `현재: 사업시행계획 변경인가 진행 중`
          (실제 #progress 스텝 DOM 의 step-name · step-sub 에서 읽음) + `다음: 관리처분인가` + 은은한 펄스/깜빡임
          + 1~8 번호 탭 → 그 단계 이름 한 줄 툴팁
          버튼 — `공문·요약 PDF 보기`(코랄 솔리드) · `1.7 이사회 일정 ›`(슬레이트 아웃라인)
     · 4×2 퀵 메뉴 — 7안 소프트 파스텔 타일(코랄·블루·그린·앰버 순환), 페이지 도트 코랄,
          `전체 메뉴 80개 ›` 흰 막대
     · 내 리포트 — 코랄 사각 점 + `전체 ›` · 2카드(코랄 `이사회 예정` / 블루 `진행 중`)
          D-6·4/8 큰 숫자 + `4/8` 하단 8칸 세그먼트 진행 바
     · 하단 탭바 — 활성 탭 코랄 포인트 + 연한 코랄 알약 배경
   ─ 원칙 ─────────────────────────────────────────────────────────────────────
     · 기존 기능은 손대지 않는다 — v558 히어로/메뉴 DOM 의 클릭 핸들러(#v558hPdf·
       #v558hSched·data-v545-go)와 id 를 그대로 두고 '내용·스타일'만 7안으로 바꾼다.
       4×2 메뉴 캐러셀(v559, 11페이지 스와이프·도트)은 v558 이 만든 노드를 그대로 쓴다.
     · 스텝퍼 수치는 화면의 실제 사업단계(#progress .stepper-list li.step 의 done ·
       current · step-name)를 읽어 그린다 — 데이터가 바뀌면 스텝퍼도 따라 바뀐다.
     · 사이트의 글자·모서리 토큰 스크립트(v302/v359/v379)가 인라인 !important 로
       글자 크기·모서리를 다시 맞추므로, 7안 값은 그 눈금(11/12/13/15/17 · 8/12/16/22)과
       맞닿은 값으로 두고 꼭 필요한 곳(D-6·4/8 28px, 카드 16px)만 JS 로 다시 못박는다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5V570) return;
  window.__sg5V570 = 1;

  var D = document, W = window;
  function $(id) { return D.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function norm(s) { return String(s == null ? '' : s).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim(); }
  function txt(n) { return n ? norm(n.textContent) : ''; }

  /* ── 스타일 ─────────────────────────────────────────────────────────── */
  var CSS = `
/* ── 0) 7안 색 토큰 ─────────────────────────────────────────────────── */
html[data-theme="light"]{
  --v570-coral:#F05A43; --v570-coral-deep:#C93D27; --v570-coral-fill:#D6412C; --v570-coral-soft:#FFF1ED; --v570-coral-track:#F9B4A7;
  --v570-blue:#3B6CF6; --v570-blue-deep:#2F5FE0; --v570-blue-soft:#EAF1FF;
  --v570-green:#0FA37F; --v570-green-soft:#E7F8F1;
  --v570-amber:#E08A00; --v570-amber-soft:#FFF5E2;
  --v570-ink:#1E293B; --v570-ink2:#334155; --v570-sub:#526075; --v570-mute:#64748B;
  --v570-card:#FFFFFF; --v570-hair:#E7EBF1; --v570-hair2:#E9EDF3; --v570-chip:#F1F5F9;
  --v570-tile:#F8FAFC; --v570-tileline:#EDF1F6; --v570-line:#D5DDE8; --v570-step:#C9D2DE; --v570-track:#E7EBF1; --v570-conn:#DDE4EC;
  --v570-shadow:0 18px 36px -26px rgba(30,41,59,.35),0 2px 4px rgba(30,41,59,.03);
  --v570-shadow-s:0 8px 16px -14px rgba(30,41,59,.34);
  --v570-head:rgba(248,249,251,.93);
  --v570-bgtint:rgba(240,90,67,.07);
  --v570-ic:rgba(240,90,67,.16);
  --v570-inactive:#8795A8;
  --v545-bg:#F5F6F9;
}
html[data-theme="dark"]{
  --v570-coral:#F46A54; --v570-coral-deep:#FF9C8B; --v570-coral-fill:#D6412C; --v570-coral-soft:rgba(244,106,84,.16); --v570-coral-track:rgba(244,106,84,.36);
  --v570-blue:#7AA2FF; --v570-blue-deep:#A9C3FF; --v570-blue-soft:rgba(96,140,255,.18);
  --v570-green:#34D399; --v570-green-soft:rgba(52,211,153,.14);
  --v570-amber:#F5B544; --v570-amber-soft:rgba(245,181,68,.15);
  --v570-ink:#F1F5F9; --v570-ink2:#CBD5E1; --v570-sub:#94A3B8; --v570-mute:#8394A8;
  --v570-card:#1E293B; --v570-hair:rgba(148,163,184,.18); --v570-hair2:rgba(148,163,184,.13); --v570-chip:rgba(148,163,184,.14);
  --v570-tile:#0F172A; --v570-tileline:rgba(148,163,184,.12); --v570-line:rgba(148,163,184,.32); --v570-step:#475569; --v570-track:#334155; --v570-conn:#334155;
  --v570-shadow:0 18px 36px -24px rgba(0,0,0,.75),0 2px 4px rgba(0,0,0,.3);
  --v570-shadow-s:0 10px 18px -14px rgba(0,0,0,.7);
  --v570-head:rgba(15,23,42,.92);
  --v570-bgtint:rgba(244,106,84,.10);
  --v570-ic:rgba(244,106,84,.16);
  --v570-inactive:#8A98AC;
  --v545-bg:#0B1220;
}

/* v546 의 --v545-bg(#F5F5F7 / #000)를 같은 선택자로 뒤에서 덮는다 */
html:root[data-theme="light"]{--v545-bg:#F5F6F9;}
html:root[data-theme="dark"]{--v545-bg:#0B1220;}

/* ── 1) 페이지 바탕 · 헤더 ──────────────────────────────────────────── */
/* v546 이 홈 배경(--v545-bg)·헤더 배경을 !important 로 고정하므로 같은 선택자로 뒤에서 덮는다 */
html:root[data-theme="light"] body[data-rv-tab="home"]:not(#sg5HdrFreeze) #rvHeader.rv-header,
html:root[data-theme="light"] body[data-rv-tab="home"].ap-scrolled:not(#sg5HdrFreeze) #rvHeader.rv-header,
html:root[data-theme="dark"] body[data-rv-tab="home"]:not(#sg5HdrFreeze) #rvHeader.rv-header,
html:root[data-theme="dark"] body[data-rv-tab="home"].ap-scrolled:not(#sg5HdrFreeze) #rvHeader.rv-header{background:var(--v570-head) !important;background-image:none !important;}
html:root[data-theme] body #rvHeader .rv-head.an-head{gap:4px !important;}
html:root[data-theme] body #rvHeader .an-hd-l{gap:4px !important;}
html:root[data-theme] body #rvHeader .an-title{
  height:24px !important;line-height:24px !important;font-size:19.5px !important;font-weight:800 !important;
  letter-spacing:-.5px !important;color:var(--v570-ink) !important;flex:0 0 auto;
}
html:root[data-theme] body #rvHeader .an-head .rv-utils{gap:0 !important;}
html:root[data-theme] body #rvHeader .an-head .rv-utils .rv-util,
html:root[data-theme] body #rvHeader .rv-util{color:var(--v570-ink2) !important;}
html:root[data-theme] body #rvHeader .sg5-auth-top-btn{
  display:inline-flex !important;align-items:center !important;gap:4px !important;
  height:32px !important;min-height:32px !important;max-width:118px;overflow:hidden;
  padding:0 10px 0 5px !important;border-radius:999px !important;
  background:var(--v570-card) !important;border:1px solid var(--v570-hair) !important;color:var(--v570-ink2) !important;
  font-size:12px !important;font-weight:800 !important;letter-spacing:-.1px !important;
  box-shadow:0 1px 2px rgba(30,41,59,.05) !important;white-space:nowrap;
}
html:root[data-theme] body #rvHeader .sg5-auth-top-btn::before{
  content:"";flex:0 0 auto;width:16px;height:16px;border-radius:50%;
  background:var(--v570-coral) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M6.2 12.5l3.9 3.9L17.9 8.6' fill='none' stroke='%23fff' stroke-width='2.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/11px 11px no-repeat;
}
html:root[data-theme] body #rvHeader .sg5-auth-top-btn .nick{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;}
html:root[data-theme] body #rvHeader .sg5-auth-top-btn.has-seal::before{display:none !important;}
html:root[data-theme] body #rvHeader .sg5-auth-top-btn .sg5-own-seal{
  width:16px !important;height:16px !important;flex:0 0 16px !important;
  filter:hue-rotate(158deg) saturate(1.25) brightness(1.02) !important;
}
html:root[data-theme] body #rvHeader .sg5-auth-top-btn.is-in{background:var(--v570-card) !important;color:var(--v570-ink2) !important;}
/* 좁은 화면 홈에서는 7안 브랜드(19.5px) 폭을 위해 절기 배지를 숨긴다 */
@media (max-width:480px){
  html[data-theme] body[data-rv-tab="home"] #rvHeader .sg5-holi-badge{display:none !important;}
}

/* ── 2) 히어로 — 7안 타임라인 코랄 ──────────────────────────────────── */
html:root[data-theme] body #pane-home #sg5HomeTop{position:relative;isolation:isolate;}
html:root[data-theme] body #pane-home #sg5HomeTop::before{
  content:"";position:absolute;right:0;top:0;width:220px;height:220px;border-radius:50%;z-index:-1;pointer-events:none;
  background:radial-gradient(circle at 100% 0%,var(--v570-bgtint) 0%,rgba(240,90,67,0) 70%);
}
html:root[data-theme] body #pane-home #sg5HomeTop #v558Hero.v558h{
  position:relative;overflow:hidden;display:block !important;
  padding:14px 17px 15px !important;border-radius:22px !important;
  background:var(--v570-card) !important;border:1px solid var(--v570-hair) !important;
  box-shadow:var(--v570-shadow) !important;color:var(--v570-ink) !important;
}
html:root[data-theme] body #pane-home #sg5HomeTop #v558Hero .v558h-orb{display:none !important;}
#v558Hero .v570h-top{display:flex;align-items:center;justify-content:space-between;gap:8px;}
#v558Hero .v570-tag{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px 0 8px;border-radius:999px;
  background:var(--v570-coral-soft);color:var(--v570-coral-deep);font-size:12px !important;font-weight:800;letter-spacing:-.1px;white-space:nowrap;}
#v558Hero .v570-tag i{width:6px;height:6px;border-radius:50%;background:var(--v570-coral);flex:0 0 auto;}
#v558Hero .v570-tag b{font-weight:800;letter-spacing:.4px;}
#v558Hero .v570-next{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 10px;border-radius:999px;
  background:var(--v570-chip);color:var(--v570-sub);font-size:12px !important;font-weight:700;letter-spacing:-.1px;white-space:nowrap;}
#v558Hero .v570-next b{color:var(--v570-ink);font-weight:800;letter-spacing:.2px;font-variant-numeric:tabular-nums;}
#v558Hero .v570-htitle{margin:11px 0 0;font-size:15px !important;font-weight:700 !important;color:var(--v570-ink2) !important;letter-spacing:-.3px;line-height:1.35;word-break:keep-all;}
#v558Hero .v570-hsmall{margin-top:8px;font-size:12px !important;font-weight:700;color:var(--v570-mute) !important;letter-spacing:.1px;line-height:1.3;}
#v558Hero .v570-hamt{margin-top:1px;font-size:38px !important;font-weight:800 !important;letter-spacing:-1.5px;line-height:1.14;color:var(--v570-ink) !important;white-space:nowrap;}
#v558Hero .v570-hamt .v570-u{font-size:23px !important;font-weight:800;letter-spacing:-.5px;color:var(--v570-coral) !important;margin-left:2px;}
#v558Hero .v570-hsub{margin-top:4px;font-size:12.5px !important;font-weight:500;color:var(--v570-sub) !important;letter-spacing:-.15px;line-height:1.4;word-break:keep-all;}
#v558Hero .v570-hsub b{font-weight:800;color:var(--v570-ink2) !important;}

/* 8단계 스텝퍼 */
#v558Hero .v570-stepbox{margin-top:12px;background:var(--v570-tile);border:1px solid var(--v570-tileline);border-radius:16px;padding:9px 13px 8px;}
#v558Hero .v570-sthead{display:flex;align-items:center;justify-content:space-between;font-size:12px !important;font-weight:700;color:var(--v570-mute) !important;letter-spacing:.1px;line-height:1.2;}
#v558Hero .v570-sthead b{color:var(--v570-coral-deep) !important;font-size:12px !important;font-weight:800;letter-spacing:.4px;font-variant-numeric:tabular-nums;}
#v558Hero .v570-strow{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));margin-top:1px;}
#v558Hero .v570-st{position:relative;display:flex;justify-content:center;padding:8px 0;cursor:pointer;-webkit-tap-highlight-color:transparent;border-radius:14px;}
#v558Hero .v570-sdot{width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;position:relative;z-index:2;
  font-size:12px !important;font-weight:800;background:var(--v570-card);border:1.5px solid var(--v570-step);color:var(--v570-mute) !important;box-sizing:border-box;line-height:1;transition:transform .12s ease;}
#v558Hero .v570-st:not(:last-child)::after{content:"";position:absolute;top:19px;left:calc(50% + 12px);width:calc(100% - 24px);height:2px;background:var(--v570-conn);}
#v558Hero .v570-st.done .v570-sdot{background:var(--v570-coral-fill);border-color:var(--v570-coral-fill);color:#fff !important;}
#v558Hero .v570-st.done::after{background:var(--v570-coral-track);}
#v558Hero .v570-st.cur .v570-sdot{background:var(--v570-coral-fill);border-color:var(--v570-coral-fill);color:#fff !important;box-shadow:0 0 0 4px var(--v570-ic);}
#v558Hero .v570-st:active .v570-sdot{transform:scale(.94);}
#v558Hero .v570-st:focus-visible{outline:none;}
#v558Hero .v570-st:focus-visible .v570-sdot{outline:2px solid var(--v570-coral);outline-offset:2px;}
#v558Hero .v570-st.is-sel .v570-sdot{box-shadow:0 0 0 3px var(--v570-ic) !important;}
#v558Hero .v570-stmarks{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));margin-top:2px;min-height:0;}
#v558Hero .v570-stmarks > div{display:flex;flex-direction:column;align-items:center;}
#v558Hero .v570-stmarks .cur b{width:30px;height:3px;border-radius:2px;background:var(--v570-coral);display:block;}

/* ── v577 · 현재 단계명 배지 · 다음 단계 힌트 · 은은한 깜빡임 (2027-01-02) ── */
#v558Hero .v570-st.cur .v570-sdot::after{content:"";position:absolute;left:50%;top:50%;width:24px;height:24px;box-sizing:border-box;border-radius:50%;
  border:2px solid var(--v570-coral);transform:translate(-50%,-50%) scale(1);transform-origin:center center;pointer-events:none;opacity:0;animation:v577-ring 2.4s cubic-bezier(.22,.61,.36,1) infinite;}
#v558Hero .v577-now{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:5px 8px;margin-top:7px;padding-top:8px;border-top:1px solid var(--v570-hair2);}
#v558Hero .v577-cur{display:inline-flex;align-items:center;gap:5px;min-width:0;padding:4px 9px 4px 8px;border-radius:10px;background:var(--v570-coral-soft);
  color:var(--v570-coral-deep) !important;font-size:12px !important;font-weight:800;letter-spacing:-.2px;line-height:1.25;word-break:keep-all;}
#v558Hero .v577-cur b{font-weight:800;color:var(--v570-coral-deep) !important;letter-spacing:-.1px;}
#v558Hero .v577-dot{width:6px;height:6px;border-radius:50%;background:var(--v570-coral);flex:0 0 auto;animation:v577-blink 2.4s ease-in-out infinite;}
#v558Hero .v577-blink{font-style:normal;font-weight:800;animation:v577-blink 2.4s ease-in-out infinite;}
#v558Hero .v577-next{display:inline-flex;align-items:center;gap:3px;padding:0 2px;font-size:12px !important;font-weight:700;color:var(--v570-mute) !important;
  letter-spacing:-.15px;line-height:1.25;white-space:nowrap;}
#v558Hero .v577-next b{font-weight:800;color:var(--v570-sub) !important;letter-spacing:-.1px;}
#v558Hero .v577-next.is-tip{white-space:normal;color:var(--v570-ink2) !important;word-break:keep-all;}
#v558Hero .v577-next.is-tip b{color:var(--v570-coral-deep) !important;}
@keyframes v577-ring{0%{transform:translate(-50%,-50%) scale(1);opacity:.55;}70%{transform:translate(-50%,-50%) scale(1.6);opacity:0;}100%{transform:translate(-50%,-50%) scale(1.6);opacity:0;}}
@keyframes v577-blink{0%,100%{opacity:1;}50%{opacity:.38;}}

/* 버튼 */
#v558Hero .v570-hbtns{display:grid;grid-template-columns:1.1fr 1fr;gap:9px;margin-top:11px;}
#v558Hero .v570-btn{display:flex !important;align-items:center;justify-content:center;gap:4px;height:44px !important;min-height:44px !important;padding:0 8px !important;
  border-radius:16px !important;font-family:inherit;font-size:13px !important;font-weight:800 !important;letter-spacing:-.3px;line-height:1.2;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent;}
#v558Hero .v570-btn.solid{background:var(--v570-coral-fill) !important;color:#fff !important;border:0 !important;box-shadow:0 12px 22px -14px rgba(190,60,40,.95) !important;}
#v558Hero .v570-btn.line{background:var(--v570-card) !important;border:1.5px solid var(--v570-line) !important;color:var(--v570-ink) !important;}
#v558Hero .v570-btn.line span{font-weight:800;font-size:15px;line-height:1;transform:translateY(-1px);}
#v558Hero .v570-btn:active{transform:scale(.98);}

/* ── 3) 4×2 퀵 메뉴 — 7안 소프트 파스텔 타일 ────────────────────────── */
html:root[data-theme] body #pane-home #sg5HomeTop #v558Menu.v558m{
  display:block !important;padding:0 !important;margin:0 !important;border:0 !important;border-radius:0 !important;
  background:transparent !important;box-shadow:none !important;
}
html:root[data-theme] body #pane-home #v558Menu #v558mVp.v558m-vp{background:transparent !important;border:0 !important;border-radius:0 !important;box-shadow:none !important;}
html:root[data-theme] body #pane-home #v558Menu .v558m-grid{gap:7px !important;padding:2px 2px 4px !important;box-sizing:border-box;}
html:root[data-theme] body #pane-home #v558Menu .v558m-i.v558m-i{
  justify-content:center !important;gap:5px !important;min-height:72px !important;padding:9px 2px 8px !important;box-sizing:border-box;
  background:var(--v570-card) !important;border:1px solid var(--v570-hair2) !important;border-radius:16px !important;box-shadow:var(--v570-shadow-s) !important;
}
html:root[data-theme] body #pane-home #v558Menu .v558m-i .v545-ic{width:38px !important;height:38px !important;background:var(--v570-coral-soft) !important;border-color:transparent !important;color:var(--v570-coral) !important;}
html:root[data-theme] body #pane-home #v558Menu .v558m-i .v545-ic > svg.ic{width:20px !important;height:20px !important;}
html:root[data-theme] body #pane-home #v558Menu .v558m-grid > .v558m-i:nth-child(4n+2) .v545-ic{background:var(--v570-blue-soft) !important;color:var(--v570-blue) !important;}
html:root[data-theme] body #pane-home #v558Menu .v558m-grid > .v558m-i:nth-child(4n+3) .v545-ic{background:var(--v570-green-soft) !important;color:var(--v570-green) !important;}
html:root[data-theme] body #pane-home #v558Menu .v558m-grid > .v558m-i:nth-child(4n) .v545-ic{background:var(--v570-amber-soft) !important;color:var(--v570-amber) !important;}
html:root[data-theme] body #pane-home #v558Menu .v558m-i .v545-hi-l{
  font-size:12px !important;font-weight:700 !important;line-height:15px !important;min-height:15px !important;max-height:30px !important;
  letter-spacing:-.04em !important;color:var(--v570-ink2) !important;
}
html:root[data-theme] body #pane-home #v558Menu .v558m-dots{height:32px !important;margin:0 !important;}
html:root[data-theme] body #pane-home #v558Menu .v558m-dot::before{background:var(--v570-step) !important;}
html:root[data-theme] body #pane-home #v558Menu .v558m-dot.is-on::before{background:var(--v570-coral) !important;}
html:root[data-theme] body #pane-home #v558Menu .v558m-all{
  width:auto !important;flex:1 1 auto !important;margin:0 !important;min-height:44px !important;border:1px solid var(--v570-hair2) !important;border-radius:16px !important;
  background:var(--v570-card) !important;box-shadow:var(--v570-shadow-s) !important;color:var(--v570-sub) !important;
  font-size:12px !important;font-weight:700 !important;letter-spacing:-.1px;
}
html:root[data-theme] body #pane-home #v558Menu .v558m-all i{color:var(--v570-mute) !important;font-size:13px;}

/* ── 4) 내 리포트 — 코랄 점 · 2카드 · 8칸 진행 바 ──────────────────── */
html:root[data-theme] body #pane-home #v545SecMy{margin:13px 0 10px !important;}
html:root[data-theme] body #pane-home #v545SecMy > .v545-plain-h{padding:0 2px !important;gap:8px !important;justify-content:flex-start !important;}
html:root[data-theme] body #pane-home #v545SecMy > .v545-plain-h::before{content:"";flex:0 0 auto;width:7px;height:7px;border-radius:2px;background:var(--v570-coral);display:block;}
html:root[data-theme] body #pane-home #v545SecMy > .v545-plain-h .v545-sh-t{font-size:15px !important;font-weight:800 !important;letter-spacing:-.45px !important;color:var(--v570-ink) !important;min-height:44px;}
html:root[data-theme] body #pane-home #v545SecMy > .v545-plain-h .v558-myall{font-size:12px !important;font-weight:700 !important;color:var(--v570-sub) !important;gap:1px !important;}
html:root[data-theme] body #pane-home #v545SecMy > .v545-plain-h .v558-myall i{color:var(--v570-mute) !important;font-size:13px !important;margin-left:3px !important;}
html:root[data-theme] body #pane-home #sg5TopSchedule.sg5sc{gap:10px !important;}
html:root[data-theme] body #pane-home #sg5TopSchedule .sg5sc-t{
  display:flex !important;flex-direction:column !important;align-items:flex-start !important;justify-content:flex-start !important;gap:0 !important;text-align:left;
  min-height:108px;padding:12px 14px 13px !important;border-radius:16px !important;
  background:var(--v570-card) !important;border:1px solid var(--v570-hair) !important;box-shadow:var(--v570-shadow-s) !important;
}
html:root[data-theme] body #pane-home #sg5TopSchedule .sg5sc-pill{
  display:inline-flex !important;align-items:center;height:21px !important;padding:0 8px !important;margin:0 0 7px !important;
  border-radius:8px !important;font-size:12px !important;font-weight:800 !important;letter-spacing:-.1px;line-height:1 !important;
}
html:root[data-theme] body #pane-home #sg5TopSchedule .sg5sc-pill.is-warn{background:var(--v570-coral-soft) !important;color:var(--v570-coral-deep) !important;}
html:root[data-theme] body #pane-home #sg5TopSchedule .sg5sc-pill.is-ok{background:var(--v570-blue-soft) !important;color:var(--v570-blue-deep) !important;}
html:root[data-theme] body #pane-home #sg5TopSchedule .sg5sc-d{
  margin:0 0 5px !important;font-size:28px !important;font-weight:800 !important;letter-spacing:-1px !important;line-height:1 !important;
  color:var(--v570-ink) !important;font-variant-numeric:tabular-nums;
}
html:root[data-theme] body #pane-home #sg5TopSchedule .sg5sc-d i{font-size:17px !important;font-weight:800 !important;color:var(--v570-mute) !important;letter-spacing:-.3px !important;margin-left:0 !important;}
html:root[data-theme] body #pane-home #sg5TopSchedule .sg5sc-l{font-size:12px !important;font-weight:700 !important;color:var(--v570-sub) !important;line-height:1.35 !important;letter-spacing:-.3px;word-break:keep-all;}
html:root[data-theme] body #pane-home #sg5TopSchedule .v570-rbar{display:grid !important;grid-template-columns:repeat(8,minmax(0,1fr));gap:3px;width:100%;margin-top:8px;}
html:root[data-theme] body #pane-home #sg5TopSchedule .v570-rbar i{display:block;height:4px;border-radius:2px;background:var(--v570-track);}
html:root[data-theme] body #pane-home #sg5TopSchedule .v570-rbar i.f{background:var(--v570-blue);}

/* ── 5) 하단 탭바 — 활성 탭 코랄 포인트 ─────────────────────────────── */
html:root[data-theme] body .rv-tabbar .rv-tab{position:relative;}
html:root[data-theme] body .rv-tabbar .rv-tab.is-active{color:var(--v570-coral-deep) !important;background:transparent !important;box-shadow:none !important;}
html:root[data-theme] body .rv-tabbar .rv-tab svg.ic{color:var(--v570-inactive) !important;}
html:root[data-theme] body .rv-tabbar .rv-tab.is-active svg.ic{color:var(--v570-coral-deep) !important;}
html:root[data-theme] body .rv-tabbar .rv-tab.is-active span{color:var(--v570-coral-deep) !important;font-weight:800 !important;position:relative;z-index:1;}
html:root[data-theme] body .rv-tabbar .rv-tab.is-active svg.ic{position:relative;z-index:1;}
html:root[data-theme] body .rv-tabbar .rv-tab.is-active::before{
  content:"";display:block !important;position:absolute;left:50%;top:50%;width:46px;height:48px;border-radius:16px;
  background:var(--v570-coral-soft);transform:translate(-50%,-50%);z-index:0;pointer-events:none;
}
@media (prefers-reduced-motion:reduce){
  #v558Hero .v570-btn:active{transform:none;}
  #v558Hero .v570-st.cur .v570-sdot::after{animation:none !important;opacity:0 !important;}
  #v558Hero .v577-dot,#v558Hero .v577-blink{animation:none !important;opacity:1 !important;}
  #v558Hero .v570-sdot{transition:none;}
  #v558Hero .v570-st:active .v570-sdot{transform:none;}
}
`;

  function injectCss() {
    if ($('sg5V570Css')) return;
    var st = D.createElement('style');
    st.id = 'sg5V570Css';
    st.textContent = CSS;
    (D.head || D.documentElement).appendChild(st);
  }

  /* ── ② 8단계 스텝퍼 — 실제 사업단계 읽기 ───────────────────────────── */
  function readSteps() {
    var list = D.querySelectorAll('#progress .stepper-list > li.step');
    if (!list.length) return null;
    var items = [], cur = 0, curName = '';
    for (var i = 0; i < list.length; i++) {
      var li = list[i];
      var num = parseInt(txt(li.querySelector('.step-dot')), 10) || (i + 1);
      var name = txt(li.querySelector('.step-name'));
      var sub = txt(li.querySelector('.step-sub'));
      var done = li.classList.contains('done');
      var now = li.classList.contains('current');
      if (now) { cur = num; curName = name; }
      items.push({ num: num, name: name, sub: sub, done: done, cur: now });
    }
    if (!cur) {
      for (var k = items.length - 1; k >= 0; k--) { if (items[k].done) { cur = Math.min(items.length, items[k].num + 1); break; } }
      if (!cur) cur = 1;
      curName = (items[cur - 1] && items[cur - 1].name) || '';
    }
    return { items: items, cur: cur, total: items.length, curName: curName };
  }

  /* 현재 단계 문구 — step-sub 의 `… 진행 중`(예: 사업시행계획 변경인가 진행 중)을 먼저 쓰고,
     없으면 step-name 으로 대신한다. `진행 중` 꼬리는 깜빡임용으로 따로 떼어 둔다. */
  function curLabel(st) {
    var it = st.items[st.cur - 1] || null;
    var sub = it ? it.sub : '';
    var head = '', tail = '';
    var m = sub ? sub.match(/^(.*?)\s*(진행\s*중)$/) : null;
    if (m && norm(m[1])) { head = norm(m[1]); tail = norm(m[2]); }
    else if (sub && sub !== '예정' && sub !== '다음 단계') { head = sub; }
    if (!head) head = st.curName || (st.cur + '단계');
    return { head: head, tail: tail };
  }

  function stepperPaint() {
    var box = $('v570Step');
    if (!box) return;
    var st = readSteps();
    if (!st) return;
    var sig = st.total + '|' + st.cur + '|' + st.curName + '|' + st.items.map(function (x) { return (x.done ? 'd' : '') + (x.cur ? 'c' : '') + x.name + '~' + x.sub; }).join(',');
    if (box.__sig === sig) return;
    box.__sig = sig;
    var label = curLabel(st);
    box.setAttribute('aria-label', '사업 진행 단계 — ' + st.total + '단계 중 현재 ' + st.cur + '단계' + (label.head ? ', ' + label.head + (label.tail ? ' ' + label.tail : '') : ''));
    var cnt = box.querySelector('.v570-sthead b');
    if (cnt) cnt.textContent = st.cur + ' / ' + st.total;
    var row = box.querySelector('.v570-strow');
    var marks = box.querySelector('.v570-stmarks');
    var cols = 'repeat(' + st.total + ',minmax(0,1fr))';
    var rh = '', mh = '';
    st.items.forEach(function (it, i) {
      var cls = it.cur ? ' cur' : (it.done ? ' done' : '');
      var aria = it.num + '단계 ' + it.name + (it.sub ? ', ' + it.sub : '') + (it.cur ? ' (현재 단계)' : '');
      rh += '<div class="v570-st' + cls + '" role="button" tabindex="0" data-sg5h44skip="1" data-i="' + i + '" aria-label="' + esc(aria) + '"><span class="v570-sdot">' + esc(it.num) + '</span></div>';
      mh += it.cur ? '<div class="cur"><b></b></div>' : '<div></div>';
    });
    if (row) { row.style.gridTemplateColumns = cols; row.innerHTML = rh; }
    if (marks) { marks.style.gridTemplateColumns = cols; marks.innerHTML = mh; }
    /* v577 — 스텝퍼 아래 폭 넓은 현재 단계 배지 + 다음 단계 힌트 */
    var nextItem = st.items[st.cur] || null;
    var nextHtml = nextItem ? ('다음: <b>' + esc(nextItem.name) + '</b>') : '마지막 단계';
    var nowEl = box.querySelector('.v577-now');
    if (nowEl) {
      nowEl.innerHTML =
        '<span class="v577-cur"><i class="v577-dot" aria-hidden="true"></i><b>현재:</b> ' + esc(label.head) +
          (label.tail ? ' <em class="v577-blink">' + esc(label.tail) + '</em>' : '') + '</span>' +
        '<span class="v577-next" id="v577Next" aria-live="polite">' + nextHtml + '</span>';
    }
    box.__v577 = { items: st.items, cur: st.cur, nextHtml: nextHtml };
  }

  /* v577 — 1~8 번호 탭/키보드 → 그 단계 이름을 아래 한 줄 툴팁로 잠깐 보여 준다 */
  var tipTimer = 0;
  function stepTip(t) {
    var box = $('v570Step');
    if (!box || !box.__v577 || !t) return;
    var info = box.__v577;
    var it = info.items[parseInt(t.getAttribute('data-i'), 10)];
    if (!it) return;
    var nextEl = box.querySelector('.v577-next');
    if (!nextEl) return;
    var prev = box.querySelectorAll('.v570-st.is-sel');
    for (var k = 0; k < prev.length; k++) prev[k].classList.remove('is-sel');
    t.classList.add('is-sel');
    nextEl.innerHTML = '<b>' + esc(it.num) + '단계</b> · ' + esc(it.name) + (it.cur ? ' · 현재 단계' : (it.sub ? ' · ' + esc(it.sub) : ''));
    nextEl.classList.add('is-tip');
    if (tipTimer) clearTimeout(tipTimer);
    tipTimer = setTimeout(function () {
      tipTimer = 0;
      var b = $('v570Step');
      if (!b || !b.__v577) return;
      var el = b.querySelector('.v577-next');
      if (el) { el.innerHTML = b.__v577.nextHtml; el.classList.remove('is-tip'); }
      var sel = b.querySelectorAll('.v570-st.is-sel');
      for (var j = 0; j < sel.length; j++) sel[j].classList.remove('is-sel');
    }, 4500);
  }

  function bindStepper() {
    var box = $('v570Step');
    if (!box || box.__v577bound) return;
    box.__v577bound = 1;
    box.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== box && !(t.classList && t.classList.contains('v570-st'))) t = t.parentNode;
      if (t && t !== box && t.classList && t.classList.contains('v570-st')) stepTip(t);
    });
    box.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
      var t = e.target;
      while (t && t !== box && !(t.classList && t.classList.contains('v570-st'))) t = t.parentNode;
      if (t && t !== box && t.classList && t.classList.contains('v570-st')) { e.preventDefault(); stepTip(t); }
    });
  }

  /* ── ① 히어로 — v558 마크업을 7안 구조로 다시 그린다 ──────────────── */
  function heroRebuild() {
    var hero = $('v558Hero');
    if (!hero || hero.getAttribute('data-v570') === '1') return;
    var badge = hero.querySelector('.v558h-badge');
    var dd = hero.querySelector('#v558hDday');
    var h2 = hero.querySelector('.v558h-title');
    var subEl = hero.querySelector('.v558h-sub');
    var pdfBtn = $('v558hPdf'), schedBtn = $('v558hSched');
    if (!h2 || !pdfBtn || !schedBtn) return;

    /* 공지 배지 — `12.31 조합공지 · NEW` */
    var bText = txt(badge) || '12.31 조합공지 · NEW';
    var bm = bText.match(/^(.*?)\s*([A-Z]{2,})$/);
    var tagHtml = bm
      ? '<i aria-hidden="true"></i>' + esc(bm[1]) + ' <b>' + esc(bm[2]) + '</b>'
      : '<i aria-hidden="true"></i>' + esc(bText);

    /* 다음 일정 — `다음 일정 D-6` */
    var dText = txt(dd) || '다음 일정';
    var dm = dText.match(/^(.*?)\s*(D\s*[-+]\s*\d+|D\s*-\s*DAY)$/i);
    var nextHtml = dm ? (esc(dm[1]) + ' <b>' + esc(dm[2].replace(/\s+/g, '')) + '</b>') : esc(dText);

    /* 제목 + 금액 — `시공사 공사비 검토 결과` / `대안1 약` / `1조 8,319` + `억 원` */
    var titleText = '';
    for (var n = h2.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3 && norm(n.nodeValue)) { titleText = norm(n.nodeValue); break; }
    }
    if (!titleText) titleText = txt(h2).split('대안1')[0] || '시공사 공사비 검토 결과';
    var bEl = h2.querySelector('b');
    var amtText = txt(bEl) || '대안1 약 1조 8,319억 원';
    var smallText = '', numText = amtText, unitText = '';
    var am = amtText.match(/^(.*?)\s*((?:[\d,]+\s*조\s*)?[\d,]+\s*억\s*원?)$/);
    if (am) {
      smallText = am[1];
      var um = am[2].match(/^(.*?)(\s*억\s*원?)$/);
      if (um) { numText = um[1]; unitText = um[2].replace(/^\s+/, ''); }
      else { numText = am[2]; }
    }
    /* 부제 — 숫자·%·↓ 강조 */
    var subText = txt(subEl);
    var subHtml = esc(subText).replace(/(\d+(?:\.\d+)?\s*%\s*↓)/g, '<b>$1</b>');

    var st = readSteps();
    var total = st ? st.total : 8;
    var cur = st ? st.cur : 4;

    hero.innerHTML =
      '<div class="v570h-top">' +
        '<span class="v570-tag">' + tagHtml + '</span>' +
        '<span class="v570-next" id="v558hDday">' + nextHtml + '</span>' +
      '</div>' +
      '<h2 class="v570-htitle">' + esc(titleText) + '</h2>' +
      (smallText ? '<div class="v570-hsmall">' + esc(smallText) + '</div>' : '') +
      '<div class="v570-hamt">' + esc(numText) + (unitText ? '<span class="v570-u">' + esc(unitText) + '</span>' : '') + '</div>' +
      '<p class="v570-hsub">' + subHtml + '</p>' +
      '<div class="v570-stepbox" id="v570Step" role="group" aria-label="사업 진행 단계 — ' + total + '단계 중 현재 ' + cur + '단계">' +
        '<div class="v570-sthead"><span>사업 진행 단계</span><b>' + cur + ' / ' + total + '</b></div>' +
        '<div class="v570-strow" style="grid-template-columns:repeat(' + total + ',minmax(0,1fr))"></div>' +
        '<div class="v570-stmarks" style="grid-template-columns:repeat(' + total + ',minmax(0,1fr))"></div>' +
        '<div class="v577-now" id="v577Now"></div>' +
      '</div>' +
      '<div class="v570-hbtns">' +
        '<button type="button" class="v570-btn solid" id="v558hPdf">공문·요약 PDF 보기</button>' +
        '<button type="button" class="v570-btn line" id="v558hSched">1.7 이사회 일정 <span aria-hidden="true">›</span></button>' +
      '</div>';

    hero.setAttribute('data-v570', '1');
    stepperPaint();
  }

  /* 다음 일정 굵은 D-day — v558 place() 가 textContent 로 덮어쓰면 다시 감싼다 */
  function ddayAssert() {
    var dd = $('v558hDday');
    if (!dd) return;
    var t = txt(dd);
    if (dd.querySelector('b')) return;
    var dm = t.match(/^(.*?)\s*(D\s*[-+]\s*\d+|D\s*-\s*DAY)$/i);
    if (dm) dd.innerHTML = esc(dm[1]) + ' <b>' + esc(dm[2].replace(/\s+/g, '')) + '</b>';
  }

  /* ── ③ 내 리포트 — 진행 바 · 큰 숫자 · 카드 모서리 ─────────────────── */
  function reportPaint() {
    var box = $('sg5TopSchedule');
    if (!box) return;
    var cards = box.querySelectorAll('.sg5sc-t');
    for (var i = 0; i < cards.length; i++) {
      var cs = cards[i].style;
      if (cs.getPropertyValue('border-radius') !== '16px' || cs.getPropertyPriority('border-radius') !== 'important') {
        cs.setProperty('border-radius', '16px', 'important');
      }
    }
    var dEl = $('sg5scDday'), stEl = $('sg5scStage');
    [dEl, stEl].forEach(function (el) {
      if (!el) return;
      if (el.style.getPropertyValue('font-size') !== '28px' || el.style.getPropertyPriority('font-size') !== 'important') {
        el.style.setProperty('font-size', '28px', 'important');
      }
    });
    /* 4/8 세그먼트 진행 바 — 현재/전체는 카드 숫자(4/8)를 그대로 읽는다 */
    var prog = box.querySelector('.sg5sc-t[data-go="progress"]');
    if (!prog || !stEl) return;
    var m = txt(stEl).match(/(\d+)\s*\/\s*(\d+)/);
    var cur = m ? parseInt(m[1], 10) : 0, all = m ? parseInt(m[2], 10) : 0;
    var bar = prog.querySelector('.v570-rbar');
    if (!cur || !all) return;
    var sig = cur + '/' + all;
    if (bar && bar.getAttribute('data-sig') === sig) return;
    if (!bar) {
      bar = D.createElement('span');
      bar.className = 'v570-rbar';
      bar.setAttribute('aria-hidden', 'true');
      prog.appendChild(bar);
    }
    var h = '';
    for (var k = 1; k <= all; k++) h += '<i' + (k <= cur ? ' class="f"' : '') + '></i>';
    bar.innerHTML = h;
    bar.style.gridTemplateColumns = 'repeat(' + all + ',minmax(0,1fr))';
    bar.setAttribute('data-sig', sig);
  }

  /* ── ④ 기타 — 헤더 표식 ────────────────────────────────────────────── */
  function miscAssert() {
    var top = $('sg5HomeTop');
    if (top && top.getAttribute('data-v570') !== '1') top.setAttribute('data-v570', '1');
  }

  function tick() {
    try { injectCss(); } catch (e) {}
    try { heroRebuild(); } catch (e1) {}
    try { stepperPaint(); } catch (e2) {}
    try { bindStepper(); } catch (e6) {}
    try { ddayAssert(); } catch (e3) {}
    try { reportPaint(); } catch (e4) {}
    try { miscAssert(); } catch (e5) {}
  }

  function start() {
    tick();
    [0, 60, 150, 300, 600, 1000, 1800, 2800, 4200, 6200, 8800].forEach(function (ms) { setTimeout(tick, ms); });
    var top = $('sg5HomeTop');
    if (top && W.MutationObserver) {
      try {
        new W.MutationObserver(function () { tick(); }).observe(top, { childList: true });
      } catch (e) {}
    }
    var sched = $('sg5TopSchedule');
    if (sched && W.MutationObserver) {
      try { new W.MutationObserver(function () { reportPaint(); }).observe(sched, { childList: true, subtree: true, characterData: true }); } catch (e) {}
    }
    D.addEventListener('visibilitychange', function () { if (!D.hidden) tick(); });
    /* 검증용 */
    W.sg5V570 = { tick: tick, readSteps: readSteps, version: 'v577' };
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
})();
