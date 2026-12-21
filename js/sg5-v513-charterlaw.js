/* ══════════════════════════════════════════════════════════════════════════
   v513 · 정관·도정법 검색 + AI 상담 — 정관·도정법 전체 맥락(정관 71조 전문 +
   도정법 167조·시행령 122조 전체 색인/요지 + 연관 조문 다수 원문) + 멀티턴 대화 +
   AI 사랑방형 채팅 화면 (2026-12-21)

   ─ v513 핵심
       · 데이터: data/charter-law.json
           - 서금사5구역 정관 제1조~제71조 전문 + 부칙 (PDF 24쪽 대조 완료)
           - 도시 및 주거환경정비법(2026. 7. 1. 시행 · 법률 제21447호) 전 167조 원문
           - 같은 법 시행령(2026. 7. 1. 시행 · 대통령령 제36424호) 전 122조 원문
           - 실무 핵심 쟁점 38항목
       · 실시간 Gemini 컨텍스트: 정관 전문 전체 + 도정법·시행령 전체 색인/요지 +
         질문과 연관된 도정법 최대 6조·시행령 최대 4조 원문 + 실무 쟁점 + 이전 대화
         (contents 멀티턴)을 한 번에 전송. BUSY 응답 시 2회 자동 재시도.
       · 화면: AI 상담 탭을 AI 사랑방형 채팅으로 개편
           - 상단 한 줄 인사 + 원터치 추천 질문 칩
           - 말풍선 대화(내 질문·첨부 사진 ↔ AI 답변 4단 법리·근거 조문 칩)
           - 하단 고정 입력바(📷 사진 첨부 + 입력창 + 전송) · 이어서 추가 질문(멀티턴)
           - 큰 설명 박스·중복 부제 제거, 기존 [조합 정관] [도정법] [정관↔도정법]
             [적법 체크] 탭과 라이트·다크·AA 대비·44px 터치 유지
       · 실패·시간 초과·한도 초과 시 확장된 전체 조문 데이터에서 찾는 로컬 폴백
       · `AI 사랑방` 도 /api/chat 실패 시 이 중계기로 폴백(window.sg5AiChatFetch)
   ─ 이전 이력
       · v511 · 4단 소제목 파싱 정밀화, v510 · GAS 중계기 v2 URL, v509 · 실시간 Gemini·
         이미지 판독, v508 · 로컬 매칭 엔진·37개 쟁점, v507 · 쟁점 분석, v506 · 정관 71조·
         도정법 33조 대조
   ─ 여는 곳: 전체 메뉴(`정관·도정법 검색`) · 통합 검색 · `window.sg5OpenCharterLaw()`
   ─ 이 파일은 자체 시트만 만든다. 기존 기능·레이아웃은 건드리지 않는다.
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v513cl) return;
  window.__sg5v513cl = 1;

  /* 무료 Google Apps Script Gemini 중계기 (사용자 배포 · 버전 2 새 웹 앱 URL, v510에서 교체) */
  var GAS_URL = 'https://script.google.com/macros/s/AKfycbyjYyrp_kLsLLlS9h8WTxMBH3R1gAe0XSOZg0vdgcMvBgF7DDMaaEc5BQzfORHf1Lq4_A/exec';

  var D = document, W = window;
  var DATA = null, LOADING = null, FAILED = false;
  var CH_BY_NO = {}, LAW_BY_NO = {}, ALL_BY_KEY = {}, REL = {};
  var state = { scope: 'ai', tag: '전체', q: '', cat: '전체', detail: null,
    chat: [], aiBusy: false, aiStep: 0, aiElapsed: 0, aiRunId: 0, aiErr: '', aiCopyIdx: -1,
    aiImg: null, aiImgBusy: false, aiRetry: 0, aiDraft: '' };
  var aiIv = null, aiTos = [];
  function clearAiTimers() {
    if (aiIv) { clearInterval(aiIv); aiIv = null; }
    aiTos.forEach(function (t) { clearTimeout(t); }); aiTos = [];
  }
  var sheet = null, card = null, bodyEl = null, qEl = null, cntEl = null, tagEl = null, scopeEl = null, catEl = null;
  var lastFocus = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  var CSS = `
#sg5ClSheet{--cl-card:var(--sky-card,#FFFFFF);--cl-soft:var(--sky-card-3,#EFF7FC);--cl-mid:var(--sky-card-2,#F7FBFE);--cl-ink:var(--sky-ink,#0F172A);--cl-ink2:var(--sky-ink-2,#475569);--cl-pill:var(--sky-pill-bg,#0A1F44);--cl-pillfg:var(--sky-pill-fg,#FFFFFF);--cl-blue:var(--sky-cyan,#0EA5E9);
  --cl-ok-bg:#E3F3E8;--cl-ok-fg:#11602C;--cl-warn-bg:#FFF1D2;--cl-warn-fg:#754700;--cl-gap-bg:#FCE6E6;--cl-gap-fg:#9C1C1C;--cl-law-bg:#E3F0FB;--cl-law-fg:#15507A;
  position:fixed;inset:0;z-index:9600;display:flex;align-items:flex-end;justify-content:center;}
html[data-theme="dark"] #sg5ClSheet{--cl-ok-bg:rgba(52,199,89,.17);--cl-ok-fg:#7CE49A;--cl-warn-bg:rgba(255,204,0,.17);--cl-warn-fg:#FFD672;--cl-gap-bg:rgba(255,69,58,.2);--cl-gap-fg:#FFA39D;--cl-law-bg:rgba(10,132,255,.2);--cl-law-fg:#8CC8FF;}
#sg5ClSheet[hidden]{display:none}
#sg5ClSheet .cl-bg{position:absolute;inset:0;background:rgba(3,7,15,.62);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);}
#sg5ClSheet .cl-card{position:relative;width:100%;max-width:720px;height:92vh;max-height:92vh;display:flex;flex-direction:column;min-width:0;
  background:var(--cl-card);color:var(--cl-ink);border-radius:22px 22px 0 0;box-shadow:0 -18px 50px rgba(0,0,0,.5);
  padding:16px 16px calc(12px + env(safe-area-inset-bottom));animation:clUp 200ms ease-out;}
@keyframes clUp{from{transform:translateY(22px);opacity:.6}to{transform:none;opacity:1}}
@media (prefers-reduced-motion: reduce){#sg5ClSheet .cl-card{animation:none}}
#sg5ClSheet .cl-x{position:absolute;top:12px;right:12px;width:44px;height:44px;border:0;border-radius:999px;background:var(--cl-soft);color:var(--cl-ink);display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:2;}
#sg5ClSheet .cl-x svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;}
#sg5ClSheet .cl-x:active{transform:scale(.97)}
#sg5ClSheet .cl-head{padding:2px 52px 10px 4px;}
#sg5ClSheet .cl-head h2{margin:0;font-family:var(--sans,sans-serif);font-size:1.22rem;font-weight:800;letter-spacing:-.02em;line-height:1.3;color:var(--cl-ink);text-wrap:balance;}
#sg5ClSheet .cl-sub{margin:5px 0 0;font-size:.76rem;font-weight:600;color:var(--cl-ink2);line-height:1.45;}
#sg5ClSheet .cl-scope{display:grid;grid-template-columns:1.06fr .96fr .8fr 1.34fr .96fr;gap:3px;padding:3px;border-radius:999px;background:var(--cl-soft);margin-bottom:10px;flex:0 0 auto;}
#sg5ClSheet .cl-scope button{min-height:44px;border:0;border-radius:999px;background:transparent;color:var(--cl-ink2);font-family:var(--sans,sans-serif);font-size:.71rem;font-weight:700;letter-spacing:-.02em;padding:0 1px;cursor:pointer;white-space:nowrap;word-break:keep-all;transition:transform 120ms ease-out,background-color 160ms ease-out;}
#sg5ClSheet .cl-scope button[aria-selected="true"]{background:var(--cl-pill);color:var(--cl-pillfg);}
#sg5ClSheet .cl-scope button:active{transform:scale(.97)}
#sg5ClSheet .cl-search{display:flex;align-items:center;gap:8px;background:var(--cl-soft);border-radius:12px;padding:0 12px;flex:0 0 auto;}
#sg5ClSheet .cl-search svg{width:18px;height:18px;flex:0 0 18px;stroke:var(--cl-ink2);fill:none;stroke-width:1.6;stroke-linecap:round;}
#sg5ClSheet .cl-search input{flex:1 1 auto;min-width:0;min-height:46px;border:0;outline:0;background:transparent;color:var(--cl-ink);font-family:var(--sans,sans-serif);font-size:.92rem;font-weight:600;-webkit-appearance:none;appearance:none;}
#sg5ClSheet .cl-search input::placeholder{color:var(--cl-ink2);opacity:.85;}
/* v508 — 포커스 링은 바깥 캡슐(.cl-search:focus-within)에만 한 겹. 전역 html:root input:focus-visible · :root[data-theme] :focus-visible 링이 입력칸 안에 겹치지 않게 차단 */
#sg5ClSheet .cl-search input:focus,
#sg5ClSheet .cl-search input:focus-visible,
#sg5ClSheet .cl-search input:active{border:0 !important;outline:0 !important;outline-offset:0 !important;box-shadow:none !important;background:transparent !important;}
#sg5ClSheet .cl-search:focus-within{outline:2px solid var(--cl-pill);outline-offset:1px;}
#sg5ClSheet .cl-chips{display:flex;gap:7px;overflow-x:auto;padding:9px 2px 3px;flex:0 0 auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;}
#sg5ClSheet .cl-chips::-webkit-scrollbar{display:none}
#sg5ClSheet .cl-chips[hidden]{display:none}
#sg5ClSheet .cl-chip{flex:0 0 auto;min-height:44px;border:0;border-radius:999px;padding:0 14px;background:var(--cl-soft);color:var(--cl-ink);font-family:var(--sans,sans-serif);font-size:.78rem;font-weight:700;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;transition:transform 120ms ease-out,background-color 160ms ease-out;}
#sg5ClSheet .cl-chip[aria-pressed="true"]{background:var(--cl-pill);color:var(--cl-pillfg);}
#sg5ClSheet .cl-chip:active{transform:scale(.97)}
#sg5ClSheet .cl-count{margin:8px 4px 8px;font-size:.76rem;font-weight:700;color:var(--cl-ink2);flex:0 0 auto;}
#sg5ClSheet .cl-body{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:0 2px 8px;display:flex;flex-direction:column;gap:8px;}
#sg5ClSheet .cl-item{display:block;width:100%;text-align:left;border:0;border-radius:16px;background:var(--cl-mid);color:var(--cl-ink);padding:13px 15px;cursor:pointer;font-family:var(--sans,sans-serif);transition:transform 120ms ease-out;}
#sg5ClSheet .cl-item:active{transform:scale(.985)}
#sg5ClSheet .cl-item .no{display:block;font-size:.72rem;font-weight:700;color:var(--cl-ink2);letter-spacing:-.01em;}
#sg5ClSheet .cl-item .t{display:block;margin-top:2px;font-size:.95rem;font-weight:800;letter-spacing:-.02em;line-height:1.4;}
#sg5ClSheet .cl-item .s{display:-webkit-box;margin-top:5px;font-size:.8rem;font-weight:500;color:var(--cl-ink2);line-height:1.55;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}
#sg5ClSheet .cl-item .more{display:inline-block;margin-top:6px;font-size:.72rem;font-weight:800;color:var(--cl-ink2);}
#sg5ClSheet .cl-empty{border-radius:16px;background:var(--cl-mid);padding:24px 16px;text-align:center;font-size:.85rem;font-weight:600;color:var(--cl-ink2);}
#sg5ClSheet .cl-cmp{border-radius:16px;background:var(--cl-mid);padding:14px 15px;min-width:0;}
#sg5ClSheet .cl-cmp h3{margin:0;font-size:.95rem;font-weight:800;letter-spacing:-.02em;line-height:1.4;color:var(--cl-ink);}
#sg5ClSheet .cl-pair{display:flex;flex-direction:column;gap:7px;margin-top:9px;}
#sg5ClSheet .cl-side{border-radius:12px;background:var(--cl-soft);padding:11px 13px;min-width:0;}
#sg5ClSheet .cl-side b{display:block;font-size:.78rem;font-weight:800;color:var(--cl-ink);margin-bottom:3px;}
#sg5ClSheet .cl-side p{margin:0;font-size:.8rem;font-weight:500;line-height:1.6;color:var(--cl-ink);display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;white-space:pre-line;}
#sg5ClSheet .cl-open{min-height:44px;margin-top:8px;border:0;border-radius:12px;padding:0 14px;background:var(--cl-mid);color:var(--cl-ink);font-family:var(--sans,sans-serif);font-size:.78rem;font-weight:800;cursor:pointer;}
#sg5ClSheet .cl-open:active{transform:scale(.97)}
#sg5ClSheet .cl-chk{border-radius:16px;background:var(--cl-mid);padding:14px 15px;min-width:0;}
#sg5ClSheet .cl-chk .row1{display:flex;align-items:flex-start;justify-content:space-between;gap:9px;}
#sg5ClSheet .cl-chk h3{margin:0;font-size:.95rem;font-weight:800;letter-spacing:-.02em;line-height:1.4;color:var(--cl-ink);}
#sg5ClSheet .cl-state{flex:0 0 auto;display:inline-flex;align-items:center;min-height:25px;padding:0 10px;border-radius:999px;font-size:.68rem;font-weight:800;letter-spacing:-.02em;}
#sg5ClSheet .cl-state.ok{background:var(--cl-ok-bg);color:var(--cl-ok-fg);}
#sg5ClSheet .cl-state.warn{background:var(--cl-warn-bg);color:var(--cl-warn-fg);}
#sg5ClSheet .cl-state.gap{background:var(--cl-gap-bg);color:var(--cl-gap-fg);}
#sg5ClSheet .cl-state.law{background:var(--cl-law-bg);color:var(--cl-law-fg);}
#sg5ClSheet .cl-chk .q{margin:4px 0 0;font-size:.78rem;font-weight:600;color:var(--cl-ink2);line-height:1.5;}
#sg5ClSheet .cl-chk .sum{margin:9px 0 0;font-size:.85rem;font-weight:500;line-height:1.62;color:var(--cl-ink);}
#sg5ClSheet .cl-blk{margin-top:10px;border-radius:12px;padding:10px 12px;min-width:0;}
#sg5ClSheet .cl-blk h4{margin:0 0 5px;font-size:.77rem;font-weight:800;letter-spacing:-.01em;line-height:1.4;}
#sg5ClSheet .cl-blk ul{margin:0;padding:0 0 0 15px;}
#sg5ClSheet .cl-blk li{font-size:.79rem;font-weight:500;line-height:1.6;color:var(--cl-ink);margin:2px 0;}
#sg5ClSheet .cl-blk.issues{background:var(--cl-soft);}
#sg5ClSheet .cl-blk.issues h4{color:var(--cl-ink);}
#sg5ClSheet .cl-blk.probs{background:var(--cl-gap-bg);}
#sg5ClSheet .cl-blk.probs h4{color:var(--cl-gap-fg);}
#sg5ClSheet .cl-blk.acts{background:var(--cl-ok-bg);}
#sg5ClSheet .cl-blk.acts h4{color:var(--cl-ok-fg);}
#sg5ClSheet .cl-sec-h{margin:4px 4px -2px;font-size:.78rem;font-weight:800;color:var(--cl-ink2);letter-spacing:-.01em;}
#sg5ClSheet .cl-toggle{margin-top:10px;width:100%;min-height:44px;border:0;border-radius:12px;background:var(--cl-soft);color:var(--cl-ink);font-family:var(--sans,sans-serif);font-size:.78rem;font-weight:800;cursor:pointer;}
#sg5ClSheet .cl-toggle:active{transform:scale(.97)}
#sg5ClSheet .cl-chk .body{margin-top:9px;border-radius:12px;background:var(--cl-soft);padding:11px 13px;}
#sg5ClSheet .cl-chk ul{margin:0;padding:0 0 0 16px;}
#sg5ClSheet .cl-chk li{font-size:.8rem;font-weight:500;line-height:1.6;color:var(--cl-ink);margin:2px 0;}
#sg5ClSheet .cl-refs{display:flex;flex-wrap:wrap;gap:7px;margin-top:11px;}
#sg5ClSheet .cl-ref{min-height:44px;border:0;border-radius:999px;padding:0 14px;background:var(--cl-soft);color:var(--cl-ink);font-family:var(--sans,sans-serif);font-size:.78rem;font-weight:700;cursor:pointer;}
#sg5ClSheet .cl-ref:active{transform:scale(.97)}
#sg5ClSheet .cl-detail{border-radius:16px;background:var(--cl-mid);padding:15px 16px 18px;min-width:0;}
#sg5ClSheet .cl-back{min-height:44px;border:0;border-radius:999px;padding:0 16px;background:var(--cl-soft);color:var(--cl-ink);font-family:var(--sans,sans-serif);font-size:.8rem;font-weight:800;cursor:pointer;margin-bottom:10px;}
#sg5ClSheet .cl-back:active{transform:scale(.97)}
#sg5ClSheet .cl-dk{font-size:.74rem;font-weight:700;color:var(--cl-ink2);}
#sg5ClSheet .cl-detail h3{margin:3px 0 0;font-size:1.16rem;font-weight:800;letter-spacing:-.02em;line-height:1.32;color:var(--cl-ink);text-wrap:balance;}
#sg5ClSheet .cl-summary{margin-top:11px;border-radius:12px;background:var(--cl-soft);padding:11px 13px;font-size:.85rem;font-weight:600;line-height:1.62;color:var(--cl-ink);}
#sg5ClSheet .cl-text{margin-top:11px;font-size:.9rem;font-weight:500;line-height:1.72;color:var(--cl-ink);white-space:pre-line;}
#sg5ClSheet .cl-subh{margin:16px 2px 4px;font-size:.78rem;font-weight:800;color:var(--cl-ink2);}
#sg5ClSheet .cl-rel{display:flex;flex-direction:column;gap:7px;}
#sg5ClSheet .cl-relbtn{min-height:44px;border:0;border-radius:12px;padding:8px 13px;background:var(--cl-soft);color:var(--cl-ink);font-family:var(--sans,sans-serif);font-size:.8rem;font-weight:700;text-align:left;line-height:1.4;cursor:pointer;}
#sg5ClSheet .cl-relbtn:active{transform:scale(.97)}
#sg5ClSheet .cl-note{margin:2px 4px 0;font-size:.72rem;font-weight:600;color:var(--cl-ink2);line-height:1.5;}
/* ══ v513 · AI 사랑방형 채팅 화면 ══ */
#sg5ClSheet{--cl-ub:#0B57D0;--cl-ubfg:#FFFFFF;}
html[data-theme="dark"] #sg5ClSheet{--cl-ub:#2563EB;--cl-ubfg:#FFFFFF;}
#sg5ClSheet[data-ai="1"] .cl-head{padding-bottom:8px;}
#sg5ClSheet[data-ai="1"] .cl-sub{display:block;margin-top:2px;font-weight:700;color:var(--cl-ink2);}
#sg5ClSheet[data-ai="1"] .cl-scope{margin-bottom:8px;}
#sg5ClSheet[data-ai="1"] .cl-search,
#sg5ClSheet[data-ai="1"] .cl-chips,
#sg5ClSheet[data-ai="1"] .cl-count{display:none!important;}
#sg5ClSheet .cl-body--ai{overflow:hidden;padding:0;gap:0;display:flex;flex-direction:column;}
#sg5ClSheet .clch{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;min-width:0;}
#sg5ClSheet .clch-msgs{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:2px 1px 10px;display:flex;flex-direction:column;gap:11px;}
#sg5ClSheet .clch-hello{display:flex;align-items:flex-start;gap:8px;padding:1px 1px 0;}
#sg5ClSheet .clch-ava{flex:0 0 30px;width:30px;height:30px;border-radius:50%;background:var(--cl-law-bg);color:var(--cl-law-fg);display:inline-flex;align-items:center;justify-content:center;font-size:15px;line-height:1;overflow:hidden;padding:0;box-shadow:0 0 0 1.5px var(--cl-law-bg);}
#sg5ClSheet .clch-ava img{width:100%;height:100%;object-fit:cover;object-position:center 20%;border-radius:50%;display:block;}
#sg5ClSheet[data-ai="1"] .cl-head h2{display:flex;align-items:center;gap:8px;}
#sg5ClSheet[data-ai="1"] .cl-head h2::before{content:"";flex:0 0 28px;width:28px;height:28px;border-radius:50%;background:url("assets/ai-lawman.jpg?v=515") center 20%/cover no-repeat;box-shadow:0 0 0 2px var(--cl-law-bg);}
#sg5ClSheet .clch-hello-t{flex:1 1 auto;min-width:0;padding-top:4px;font-size:.86rem;font-weight:800;letter-spacing:-.01em;line-height:1.5;color:var(--cl-ink);word-break:keep-all;}
#sg5ClSheet .clch-hello-t small{display:inline-block;margin-left:5px;font-size:.71rem;font-weight:600;color:var(--cl-ink2);letter-spacing:0;}
#sg5ClSheet .clch-chips{display:flex;flex-wrap:wrap;gap:7px;}
#sg5ClSheet .clch-chip{min-height:44px;border:0;border-radius:999px;padding:0 13px;background:var(--cl-mid);color:var(--cl-ink);box-shadow:inset 0 0 0 1.5px var(--cl-law-bg);font-family:var(--sans,sans-serif);font-size:.78rem;font-weight:700;letter-spacing:-.01em;cursor:pointer;white-space:nowrap;transition:transform 120ms ease-out;}
#sg5ClSheet .clch-chip:active{transform:scale(.97);}
#sg5ClSheet .clch-recent{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:2px;}
#sg5ClSheet .clch-recent > span{font-size:.7rem;font-weight:700;color:var(--cl-ink2);margin-right:2px;}
#sg5ClSheet .clch-rq{min-height:44px;border:0;border-radius:12px;padding:0 11px;background:transparent;color:var(--cl-ink2);font-family:var(--sans,sans-serif);font-size:.74rem;font-weight:700;cursor:pointer;box-shadow:inset 0 0 0 1px var(--cl-soft);}
#sg5ClSheet .clch-bar{display:flex;justify-content:flex-end;margin:-2px 0 -4px;}
#sg5ClSheet .clch-reset{min-height:44px;border:0;border-radius:999px;padding:0 13px;background:var(--cl-soft);color:var(--cl-ink2);font-family:var(--sans,sans-serif);font-size:.74rem;font-weight:700;cursor:pointer;}
#sg5ClSheet .clch-msg{display:flex;align-items:flex-start;gap:8px;min-width:0;}
#sg5ClSheet .clch-msg.user{justify-content:flex-end;}
#sg5ClSheet .clch-bub{max-width:calc(100% - 38px);min-width:0;border-radius:16px;padding:10px 13px;background:var(--cl-mid);color:var(--cl-ink);font-family:var(--sans,sans-serif);font-size:.87rem;font-weight:500;line-height:1.66;border-bottom-left-radius:5px;word-break:keep-all;overflow-wrap:anywhere;}
#sg5ClSheet .clch-msg.user .clch-bub{max-width:86%;background:var(--cl-ub);color:var(--cl-ubfg);font-weight:600;border-radius:16px 16px 5px 16px;}
#sg5ClSheet .clch-p{margin:0;white-space:pre-line;}
#sg5ClSheet .clch-lead{font-weight:700;}
#sg5ClSheet .clch-sec{margin-top:9px;padding-top:8px;border-top:1px solid var(--cl-soft);}
#sg5ClSheet .clch-sec h4{margin:0 0 4px;font-size:.82rem;font-weight:800;letter-spacing:-.01em;line-height:1.42;color:var(--cl-law-fg);}
#sg5ClSheet .clch-blk{margin-top:8px;border-radius:11px;padding:9px 11px;background:var(--cl-soft);}
#sg5ClSheet .clch-blk h4{margin:0 0 4px;font-size:.79rem;font-weight:800;line-height:1.4;color:var(--cl-ink);}
#sg5ClSheet .clch-blk ul,#sg5ClSheet .clch-blk ol{margin:0;padding:0 0 0 17px;}
#sg5ClSheet .clch-blk li{font-size:.82rem;font-weight:500;line-height:1.62;margin:2px 0;color:var(--cl-ink);}
#sg5ClSheet .clch-blk.risk{background:var(--cl-gap-bg);}
#sg5ClSheet .clch-blk.risk h4{color:var(--cl-gap-fg);}
#sg5ClSheet .clch-blk.act{background:var(--cl-ok-bg);}
#sg5ClSheet .clch-blk.act h4{color:var(--cl-ok-fg);}
#sg5ClSheet .clch-badge{display:inline-flex;align-items:center;min-height:24px;padding:0 9px;margin-bottom:6px;border-radius:999px;background:var(--cl-law-bg);color:var(--cl-law-fg);font-size:.68rem;font-weight:800;letter-spacing:-.01em;max-width:100%;}
#sg5ClSheet .clch-vd{display:inline-flex;align-items:center;min-height:26px;padding:0 11px;margin-bottom:6px;border-radius:999px;font-size:.72rem;font-weight:800;}
#sg5ClSheet .clch-vd.gap{background:var(--cl-gap-bg);color:var(--cl-gap-fg);}
#sg5ClSheet .clch-vd.warn{background:var(--cl-warn-bg);color:var(--cl-warn-fg);}
#sg5ClSheet .clch-vd.law{background:var(--cl-law-bg);color:var(--cl-law-fg);}
#sg5ClSheet .clch-vd.ok{background:var(--cl-ok-bg);color:var(--cl-ok-fg);}
#sg5ClSheet .clch-ttl{margin:0 0 4px;font-size:.98rem;font-weight:800;letter-spacing:-.02em;line-height:1.38;color:var(--cl-ink);}
#sg5ClSheet .clch-fb{margin:0 0 8px;border-radius:10px;background:var(--cl-warn-bg);color:var(--cl-warn-fg);padding:8px 10px;font-size:.75rem;font-weight:700;line-height:1.5;}
#sg5ClSheet .clch-refs{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px;}
#sg5ClSheet .clch-ref{min-height:44px;border:0;border-radius:999px;padding:0 12px;background:var(--cl-card);color:var(--cl-law-fg);box-shadow:inset 0 0 0 1.5px var(--cl-law-bg);font-family:var(--sans,sans-serif);font-size:.75rem;font-weight:700;cursor:pointer;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
#sg5ClSheet .clch-ref:active{transform:scale(.97);}
#sg5ClSheet .clch-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;flex-wrap:wrap;}
#sg5ClSheet .clch-meta{flex:1 1 auto;min-width:0;font-size:.68rem;font-weight:600;color:var(--cl-ink2);line-height:1.45;}
#sg5ClSheet .clch-copy{flex:0 0 auto;min-height:44px;border:0;border-radius:10px;padding:0 12px;background:var(--cl-soft);color:var(--cl-ink);font-family:var(--sans,sans-serif);font-size:.73rem;font-weight:700;cursor:pointer;}
#sg5ClSheet .clch-copy:active{transform:scale(.97);}
#sg5ClSheet .clch-qimg{display:block;max-width:168px;max-height:126px;border-radius:10px;margin-top:7px;object-fit:cover;background:var(--cl-card);}
#sg5ClSheet .clch-think{min-width:150px;}
#sg5ClSheet .clch-spinrow{display:flex;align-items:center;gap:8px;font-size:.84rem;font-weight:800;letter-spacing:-.01em;color:var(--cl-ink);}
#sg5ClSheet .clch-spin{width:16px;height:16px;flex:0 0 16px;border-radius:50%;border:2.5px solid var(--cl-soft);border-top-color:var(--cl-blue);animation:claiSpin .8s linear infinite;}
@keyframes claiSpin{to{transform:rotate(360deg);}}
@media (prefers-reduced-motion: reduce){#sg5ClSheet .clch-spin{animation:none;}}
#sg5ClSheet .clch-steps{margin-top:7px;display:flex;flex-direction:column;gap:4px;}
#sg5ClSheet .clch-step{display:flex;align-items:flex-start;gap:6px;font-size:.75rem;font-weight:600;line-height:1.45;color:var(--cl-ink2);}
#sg5ClSheet .clch-step.on{color:var(--cl-ink);font-weight:800;}
#sg5ClSheet .clch-elapsed{margin-top:6px;font-size:.71rem;font-weight:700;color:var(--cl-ink2);}
#sg5ClSheet .clch-cmp{flex:0 0 auto;padding-top:8px;border-top:1px solid var(--cl-soft);}
#sg5ClSheet .clch-prev{display:flex;align-items:center;gap:8px;margin:0 1px 7px;padding:5px 6px;border-radius:12px;background:var(--cl-mid);min-width:0;}
#sg5ClSheet .clch-prev[hidden]{display:none;}
#sg5ClSheet .clch-prev img{width:46px;height:46px;flex:0 0 46px;border-radius:9px;object-fit:cover;background:var(--cl-soft);display:block;}
#sg5ClSheet .clch-prev span{flex:1 1 auto;min-width:0;font-size:.74rem;font-weight:700;color:var(--cl-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
#sg5ClSheet .clch-prev-x{flex:0 0 44px;width:44px;height:44px;border:0;border-radius:10px;background:var(--cl-soft);color:var(--cl-ink);font-size:1rem;font-weight:800;line-height:1;cursor:pointer;}
#sg5ClSheet .clch-err{margin:0 3px 6px;font-size:.75rem;font-weight:700;line-height:1.45;color:var(--cl-gap-fg);}
#sg5ClSheet .clch-err[hidden]{display:none;}
#sg5ClSheet .clch-row{display:flex;align-items:flex-end;gap:7px;}
#sg5ClSheet .clch-cam,#sg5ClSheet .clch-send{flex:0 0 44px;width:44px;height:44px;border:0;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;transition:transform 120ms ease-out;}
#sg5ClSheet .clch-cam{background:var(--cl-soft);color:var(--cl-ink);}
#sg5ClSheet .clch-send{background:var(--cl-ub);color:var(--cl-ubfg);}
#sg5ClSheet .clch-cam:active,#sg5ClSheet .clch-send:active{transform:scale(.95);}
#sg5ClSheet .clch-cam svg,#sg5ClSheet .clch-send svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;display:block;}
#sg5ClSheet .clch-send:disabled{opacity:.45;cursor:default;}
#sg5ClSheet .clch-inbox{flex:1 1 auto;min-width:0;border-radius:22px;background:var(--cl-soft);padding:0 4px;display:flex;align-items:center;}
#sg5ClSheet .clch-inbox:focus-within{outline:2px solid var(--cl-pill);outline-offset:1px;}
#sg5ClSheet .clch-ta{display:block;width:100%;box-sizing:border-box;min-height:44px;max-height:110px;resize:none;border:0;border-radius:22px;background:transparent;color:var(--cl-ink);font-family:var(--sans,sans-serif);font-size:.9rem;font-weight:600;line-height:1.5;padding:11px 9px;}
#sg5ClSheet .clch-ta::placeholder{color:var(--cl-ink2);opacity:.9;}
#sg5ClSheet .clch-ta:focus,
#sg5ClSheet .clch-ta:focus-visible,
#sg5ClSheet .clch-ta:active{border:0!important;outline:0!important;outline-offset:0!important;box-shadow:none!important;background:transparent!important;}
#sg5ClSheet .clai-file{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;opacity:0;}
#sg5ClSheet .clch-related{margin-top:8px;border-radius:11px;padding:9px 11px;background:var(--cl-soft);font-size:.79rem;font-weight:600;line-height:1.55;color:var(--cl-ink);}
#sg5ClSheet .clch-related b{display:block;font-weight:800;margin-bottom:2px;}

@media (min-width: 760px){ #sg5ClSheet .cl-card{height:88vh;max-height:88vh;margin-bottom:24px;border-radius:22px;} #sg5ClSheet{align-items:center;} }
`;
  function injectCss() {
    if (D.getElementById('sg5ClCss')) return;
    var st = D.createElement('style');
    st.id = 'sg5ClCss';
    st.textContent = CSS;
    D.head.appendChild(st);
  }

  /* ── 데이터 ─────────────────────────────────────────────── */
  function indexData(d) {
    DATA = d;
    CH_BY_NO = {}; LAW_BY_NO = {}; ALL_BY_KEY = {}; REL = {};
    (d.charter || []).forEach(function (a) { CH_BY_NO[a.no] = a; ALL_BY_KEY['c' + a.no] = a; });
    (d.law || []).forEach(function (a) { LAW_BY_NO[a.no] = a; ALL_BY_KEY['l' + a.no] = a; });
    (d.decrees || []).forEach(function (a) { ALL_BY_KEY['d' + a.no] = a; });
    (d.law || []).concat(d.decrees || []).forEach(function (l) {
      (l.relates || []).forEach(function (no) { (REL[no] = REL[no] || []).push(l); });
    });
  }
  function load() {
    if (DATA) return Promise.resolve(DATA);
    if (LOADING) return LOADING;
    LOADING = fetch('data/charter-law.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) { indexData(d); return d; })
      .catch(function (e) { FAILED = true; LOADING = null; throw e; });
    return LOADING;
  }

  /* ── 시트 DOM ───────────────────────────────────────────── */
  function autoGrowTa(ta) {
    if (!ta) return;
    try {
      ta.style.height = 'auto';
      var h = Math.min(110, Math.max(44, ta.scrollHeight || 44));
      ta.style.height = h + 'px';
    } catch (e) {}
  }
  function build() {
    if (sheet) return;
    injectCss();
    sheet = D.createElement('div');
    sheet.id = 'sg5ClSheet';
    sheet.hidden = true;
    sheet.innerHTML =
      '<div class="cl-bg" data-cl-close></div>' +
      '<div class="cl-card" role="dialog" aria-modal="true" aria-labelledby="sg5ClT">' +
        '<button type="button" class="cl-x" data-cl-close aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '<div class="cl-head"><h2 id="sg5ClT">정관·도정법 AI 상담</h2><p class="cl-sub" id="sg5ClSub"></p></div>' +
        '<div class="cl-scope" id="sg5ClScope" role="tablist" aria-label="정관·도정법 보기 범위">' +
          '<button type="button" role="tab" data-cl-scope="ai" aria-selected="true">AI 상담</button>' +
          '<button type="button" role="tab" data-cl-scope="charter" aria-selected="false">조합 정관</button>' +
          '<button type="button" role="tab" data-cl-scope="law" aria-selected="false">도정법</button>' +
          '<button type="button" role="tab" data-cl-scope="compare" aria-selected="false">정관↔도정법</button>' +
          '<button type="button" role="tab" data-cl-scope="check" aria-selected="false">적법 체크</button>' +
        '</div>' +
        '<div class="cl-search" id="sg5ClSearch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>' +
          '<input id="sg5ClQ" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="키워드·조 번호로 찾기 (예: 해임, 시공자, 제45조)" aria-label="정관·도정법 검색어">' +
        '</div>' +
        '<div class="cl-chips" id="sg5ClTags" aria-label="주제별 거르기"></div>' +
        '<div class="cl-chips" id="sg5ClCats" aria-label="체크 주제" hidden></div>' +
        '<div class="cl-count" id="sg5ClCount"></div>' +
        '<div class="cl-body" id="sg5ClBody"></div>' +
      '</div>';
    D.body.appendChild(sheet);
    card = sheet.querySelector('.cl-card');
    bodyEl = sheet.querySelector('#sg5ClBody');
    qEl = sheet.querySelector('#sg5ClQ');
    cntEl = sheet.querySelector('#sg5ClCount');
    tagEl = sheet.querySelector('#sg5ClTags');
    catEl = sheet.querySelector('#sg5ClCats');
    scopeEl = sheet.querySelector('#sg5ClScope');

    sheet.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('[data-cl-close]')) { close(); return; }
      var sb = t.closest('[data-cl-scope]');
      if (sb) { state.scope = sb.getAttribute('data-cl-scope'); state.detail = null; state.aiErr = ''; render(); try { bodyEl.scrollTop = 0; } catch (e0) {} return; }
      /* v513 · AI 사랑방형 채팅 */
      var aic = t.closest('[data-cl-ai-chip]');
      if (aic) { state.aiImg = null; state.aiErr = ''; startConsult(aic.getAttribute('data-cl-ai-chip') || aic.textContent); return; }
      if (t.closest('[data-cl-ai-reset]')) { resetChat(); return; }
      if (t.closest('[data-cl-ai-retry]')) { retryLast(); return; }
      if (t.closest('#sg5ClAiCam')) { var fp = sheet.querySelector('#sg5ClAiFile'); if (fp) { try { fp.click(); } catch (e00) {} } return; }
      if (t.closest('#sg5ClAiImgX')) { state.aiImg = null; state.aiErr = ''; render(); focusAiInput(); return; }
      if (t.closest('#sg5ClAiSend')) { submitConsult(); return; }
      var cpy = t.closest('[data-cl-ai-copy]');
      if (cpy) { copyChatMsg(parseInt(cpy.getAttribute('data-cl-ai-copy'), 10)); return; }
      var tg = t.closest('[data-cl-tag]');
      if (tg) { state.tag = tg.getAttribute('data-cl-tag'); render(); try { bodyEl.scrollTop = 0; } catch (e0) {} return; }
      var ct = t.closest('[data-cl-cat]');
      if (ct) { state.cat = ct.getAttribute('data-cl-cat'); render(); try { bodyEl.scrollTop = 0; } catch (e0) {} return; }
      var op = t.closest('[data-cl-open]');
      if (op) { state.detail = op.getAttribute('data-cl-open'); render(); try { bodyEl.scrollTop = 0; } catch (e1) {} return; }
      if (t.closest('.cl-back')) { state.detail = null; render(); return; }
      var tl = t.closest('.cl-toggle');
      if (tl) {
        var c = tl.closest('.cl-chk'), b = c.querySelector('.body');
        var open = tl.getAttribute('aria-expanded') === 'true';
        tl.setAttribute('aria-expanded', open ? 'false' : 'true');
        b.hidden = open;
        tl.textContent = open ? '근거 조문·세부 기준 보기' : '근거 조문·세부 기준 접기';
      }
    });
    qEl.addEventListener('input', function () { state.q = qEl.value.trim(); state.detail = null; render(); try { bodyEl.scrollTop = 0; } catch (e0) {} });
    bodyEl.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'sg5ClAiQ') {
        state.aiDraft = e.target.value;
        if (state.aiErr) { state.aiErr = ''; var er = sheet.querySelector('#sg5ClAiErr'); if (er) { er.hidden = true; er.textContent = ''; } }
        autoGrowTa(e.target);
      }
    });
    bodyEl.addEventListener('change', function (e) {
      if (e.target && e.target.id === 'sg5ClAiFile') {
        var f = e.target.files && e.target.files[0];
        try { e.target.value = ''; } catch (e0) {}
        if (f) pickImage(f);
      }
    });
    bodyEl.addEventListener('keydown', function (e) {
      if (e.target && e.target.id === 'sg5ClAiQ' && e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
        e.preventDefault(); submitConsult();
      }
    });
    D.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sheet && !sheet.hidden) { if (state.detail) { state.detail = null; render(); } else close(); }
    });
  }

  function open(opts) {
    build();
    opts = opts || {};
    state.scope = opts.scope || 'ai';
    if (opts.q != null) state.q = opts.q;
    if (opts.tag) state.tag = opts.tag;
    state.detail = null;
    state.aiErr = '';
    lastFocus = D.activeElement;
    sheet.hidden = false;
    D.documentElement.style.overflow = 'hidden';
    D.body.style.overflow = 'hidden';
    qEl.value = state.q || '';
    var sub = sheet.querySelector('#sg5ClSub');
    if (DATA) {
      sub.textContent = aiSubText();
      render();
      if (opts.ask) { state.scope = 'ai'; startConsult(String(opts.ask)); }
    } else if (FAILED) {
      sub.textContent = '자료를 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.';
      cntEl.textContent = '';
      bodyEl.innerHTML = '<div class="cl-empty">정관·도정법 자료를 불러오지 못했어요. 네트워크를 확인한 뒤 다시 열어 주세요.</div>';
      FAILED = false;
    } else {
      sub.textContent = '정관·도정법 자료를 불러오는 중…';
      cntEl.textContent = '';
      bodyEl.innerHTML = '<div class="cl-empty">불러오는 중…</div>';
      load().then(function (d) {
        sub.textContent = aiSubText();
        render();
        if (opts.ask) { state.scope = 'ai'; startConsult(String(opts.ask)); }
      }).catch(function () {
        sub.textContent = '자료를 불러오지 못했습니다.';
        bodyEl.innerHTML = '<div class="cl-empty">정관·도정법 자료를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.</div>';
      });
    }
  }
  function close() {
    if (!sheet) return;
    sheet.hidden = true;
    state.detail = null;
    state.aiRunId++;
    state.aiBusy = false;
    state.aiImg = null;
    state.aiImgBusy = false;
    clearAiTimers();
    D.documentElement.style.overflow = '';
    D.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }

  /* ── 렌더 ───────────────────────────────────────────────── */
  function render() {
    if (!DATA) return;
    var scopes = scopeEl.querySelectorAll('button');
    Array.prototype.forEach.call(scopes, function (b) {
      b.setAttribute('aria-selected', b.getAttribute('data-cl-scope') === state.scope ? 'true' : 'false');
    });
    var isCheck = state.scope === 'check';
    var isAI = state.scope === 'ai';
    var h2 = sheet.querySelector('#sg5ClT');
    if (h2) h2.textContent = isAI ? '정관·도정법 AI 상담' : '정관·도정법 검색';
    if (isAI) sheet.setAttribute('data-ai', '1'); else sheet.removeAttribute('data-ai');
    var sub = sheet.querySelector('#sg5ClSub');
    if (sub) sub.textContent = isAI ? 'AI 실시간 1:1 상담실 · 한결' : aiSubText();
    qEl.parentNode.style.display = (isCheck || isAI) ? 'none' : '';
    tagEl.hidden = isCheck || isAI || state.scope === 'compare';
    catEl.hidden = !isCheck;
    bodyEl.classList.toggle('cl-body--ai', isAI && !state.detail);
    if (state.detail) { renderDetail(state.detail); return; }
    if (isAI) { renderAI(); return; }
    if (DATA) { var sub0 = sheet.querySelector('#sg5ClSub'); if (sub0) sub0.textContent = aiSubText(); }
    if (isCheck) { renderChecks(); return; }
    renderTags();
    var relH = relatedChecksHtml();
    if (state.scope === 'charter') {
      var arr = DATA.charter.filter(function (a) { return matchTag(a) && matchQ(hayCharter(a), state.q); });
      if (state.q) arr = arr.slice().sort(function (x, y) { return sScore(y, state.q) - sScore(x, state.q) || x.no - y.no; });
      cntEl.textContent = '조합 정관 ' + arr.length + '조 / 전체 ' + DATA.charter.length + '조' + (relatedCheckCount ? ' · 관련 쟁점 ' + relatedCheckCount + '건' : '');
      bodyEl.innerHTML = relH + (arr.length ? arr.map(charterItem).join('') : '<div class="cl-empty">찾는 조문이 없어요. 다른 낱말로 찾아보세요.</div>') +
        (!state.q ? '<div class="cl-note">부칙: ' + esc(DATA.meta.bu) + '</div>' : '');
    } else if (state.scope === 'law') {
      var all = DATA.law.concat(DATA.decrees || []);
      var arr2 = all.filter(function (a) { return matchTag(a) && matchQ(a.no + ' ' + a.title + ' ' + a.kw + ' ' + a.summary + ' ' + a.text, state.q); });
      if (state.q) arr2 = arr2.slice().sort(function (x, y) { return sScore(y, state.q) - sScore(x, state.q) || x.no.localeCompare(y.no, 'ko', { numeric: true }); });
      var nLaw = arr2.filter(function (a) { return a.kind !== '시행령'; }).length, nDec = arr2.filter(function (a) { return a.kind === '시행령'; }).length;
      cntEl.textContent = '도정법 ' + nLaw + '조 · 시행령 ' + nDec + '조' + (relatedCheckCount ? ' · 관련 쟁점 ' + relatedCheckCount + '건' : '');
      bodyEl.innerHTML = relH + (arr2.length ? arr2.map(lawItem).join('') : '<div class="cl-empty">찾는 조문이 없어요. 다른 낱말로 찾아보세요.</div>');
    } else {
      var rows = [];
      DATA.charter.forEach(function (c) {
        if (!matchTag(c)) return;
        var rels = REL[c.no] || [];
        if (!rels.length) return;
        var hay = hayCharter(c) + ' ' + rels.map(function (l) { return l.no + ' ' + l.title + ' ' + l.summary; }).join(' ');
        if (!matchQ(hay, state.q)) return;
        rows.push({ c: c, rels: rels });
      });
      cntEl.textContent = '정관↔도정법 대조 ' + rows.length + '쌍';
      bodyEl.innerHTML = relH + (rows.length ? rows.map(function (r) {
        var sides = r.rels.map(function (l) {
          var key = (l.kind === '시행령' ? 'd' : 'l') + l.no;
          return '<div class="cl-side"><b>' + (l.kind === '시행령' ? '시행령 ' + esc(prettyNo(l.no)) : '도정법 ' + esc(l.no)) + ' ' + esc(l.title) + '</b>' +
            '<p>' + esc(l.summary) + '</p><button type="button" class="cl-open" data-cl-open="' + esc(key) + '">도정법 전문 보기</button></div>';
        }).join('');
        return '<div class="cl-cmp"><h3>정관 제' + r.c.no + '조 ' + esc(r.c.title) + '</h3><div class="cl-pair">' +
          '<div class="cl-side"><b>조합 정관 제' + r.c.no + '조</b><p>' + esc((r.c.text || '').replace(/\n/g, ' ')) + '</p>' +
          '<button type="button" class="cl-open" data-cl-open="c' + r.c.no + '">정관 전문 보기</button></div>' + sides + '</div></div>';
      }).join('') : '<div class="cl-empty">연결된 대조 조문이 없어요. 검색어를 바꿔 보세요.</div>');
    }
  }
  function matchTag(a) { return state.tag === '전체' || (a.tags && a.tags.indexOf(state.tag) !== -1); }
  function matchQ(hay, q) {
    if (!q) return true;
    var low = hay.toLowerCase(), parts = q.toLowerCase().split(/\s+/).filter(Boolean);
    for (var i = 0; i < parts.length; i++) if (low.indexOf(parts[i]) === -1) return false;
    return true;
  }
  function hayCharter(a) { return '제' + a.no + '조 ' + a.title + ' ' + a.kw + ' ' + a.chapter + ' ' + a.text; }
  function sScore(o, q) {
    if (!q) return 0;
    var ql = q.toLowerCase(), s = 0;
    if (('제' + o.no + '조').indexOf(ql) !== -1 || String(o.no).indexOf(ql) !== -1) s += 40;
    if ((o.title || '').toLowerCase().indexOf(ql) !== -1) s += 50;
    if ((o.kw || '').toLowerCase().indexOf(ql) !== -1) s += 20;
    var low = ((o.summary || '') + ' ' + (o.text || '')).toLowerCase(), idx = 0, c = 0;
    while ((idx = low.indexOf(ql, idx)) !== -1 && c < 6) { c++; idx += ql.length; }
    return s + c * 3;
  }
  function renderTags() {
    if (tagEl.__built) return;
    tagEl.__built = 1;
    var fl = DATA.meta.filters || ['전체'];
    tagEl.innerHTML = fl.map(function (t) {
      return '<button type="button" class="cl-chip" data-cl-tag="' + esc(t) + '" aria-pressed="' + (t === state.tag ? 'true' : 'false') + '">' + esc(t) + '</button>';
    }).join('');
  }
  function charterItem(c) {
    var snip = (c.text || '').replace(/\n/g, ' ').slice(0, 120);
    return '<button type="button" class="cl-item" data-cl-open="c' + c.no + '">' +
      '<span class="no">' + esc(c.chapter) + ' · 제' + c.no + '조</span>' +
      '<span class="t">' + esc(c.title) + (c.deleted ? ' (삭제)' : '') + '</span>' +
      '<span class="s">' + esc(snip) + '</span><span class="more">전문 보기</span></button>';
  }
  function lawItem(l) {
    return '<button type="button" class="cl-item" data-cl-open="' + (l.kind === '시행령' ? 'd' : 'l') + esc(l.no) + '">' +
      '<span class="no">' + (l.kind === '시행령' ? '도시정비법 시행령 ' + esc(prettyNo(l.no)) : '도시 및 주거환경정비법 ' + esc(l.no)) + '</span>' +
      '<span class="t">' + esc(l.title) + '</span>' +
      '<span class="s">' + esc(l.summary) + '</span><span class="more">전문 보기</span></button>';
  }
  function renderDetail(key) {
    var a = ALL_BY_KEY[key];
    if (!a) { state.detail = null; render(); return; }
    bodyEl.classList.remove('cl-body--ai');
    var isC = key.charAt(0) === 'c', isD = key.charAt(0) === 'd';
    var kicker = isC ? (a.chapter + ' · 제' + a.no + '조') : (isD ? '도시정비법 시행령 · ' + prettyNo(a.noLabel) : '도시 및 주거환경정비법 · ' + a.noLabel);
    var rels = [];
    if (isC) {
      (REL[a.no] || []).forEach(function (l) { rels.push({ key: (l.kind === '시행령' ? 'd' : 'l') + l.no, label: (l.kind === '시행령' ? '도시정비법 시행령 ' + prettyNo(l.no) : '도시 및 주거환경정비법 ' + l.no) + ' ' + l.title }); });
    } else {
      (a.relates || []).forEach(function (no) { if (CH_BY_NO[no]) rels.push({ key: 'c' + no, label: '조합 정관 제' + no + '조 ' + CH_BY_NO[no].title }); });
    }
    var html = '<div class="cl-detail"><button type="button" class="cl-back">' + (state.scope === 'ai' ? '‹ 상담으로' : '‹ 목록으로') + '</button>' +
      '<div class="cl-dk">' + esc(kicker) + '</div><h3>' + esc(a.title) + '</h3>' +
      (isC ? '' : '<div class="cl-summary">' + esc(a.summary || '') + '</div>') +
      '<div class="cl-text">' + esc(a.text || '') + '</div>';
    if (rels.length) {
      html += '<div class="cl-subh">' + (isC ? '연결된 도정법 조문' : '연결된 정관 조문') + '</div><div class="cl-rel">' +
        rels.map(function (r) { return '<button type="button" class="cl-relbtn" data-cl-open="' + esc(r.key) + '">' + esc(r.label) + '</button>'; }).join('') + '</div>';
    }
    html += '</div>';
    cntEl.textContent = isC ? '조합 정관 제' + a.no + '조' : (isD ? '시행령 ' : '도정법 ') + prettyNo(a.noLabel);
    bodyEl.innerHTML = html;
  }
  var VERDICT_CLASS = { '위배 위험': 'gap', '절차·보완 필요': 'warn', '법 우선 적용': 'law', '조건부 적법': 'ok' };
  var STATE_LABEL = { ok: '정관·법 일치', warn: '보완·주의', gap: '법 우선' };
  function vcls(c) { return VERDICT_CLASS[c.verdict] || c.state || 'warn'; }
  function chkBlk(cls, label, items) {
    var arr = Array.isArray(items) ? items : (items ? [items] : []);
    if (!arr.length) return '';
    return '<div class="cl-blk ' + cls + '"><h4>' + label + '</h4><ul>' + arr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
  }
  function chkCard(c) {
    return '<div class="cl-chk" data-chk="' + esc(c.id) + '">' +
      '<div class="row1"><h3>' + esc(c.title) + '</h3><span class="cl-state ' + esc(vcls(c)) + '">' + esc(c.verdict || STATE_LABEL[c.state] || c.state) + '</span></div>' +
      '<p class="q">' + esc(c.q) + '</p><p class="sum">' + esc(c.summary) + '</p>' +
      chkBlk('issues', '🔍 핵심 쟁점', c.issues) +
      chkBlk('probs', '⚠️ 예상 문제점·리스크', c.problems) +
      chkBlk('acts', '✅ 대응 방향', c.action) +
      '<button type="button" class="cl-toggle" aria-expanded="false">근거 조문·세부 기준 보기</button>' +
      '<div class="body" hidden><ul>' + (c.points || []).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' +
      '<div class="cl-refs">' + refBtns(c) + '</div></div></div>';
  }
  var relatedCheckCount = 0;
  function relatedChecksHtml() {
    relatedCheckCount = 0;
    if (!state.q || !DATA.checks) return '';
    var parts = state.q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!parts.length) return '';
    var hits = DATA.checks.filter(function (c) {
      var hay = (c.title + ' ' + c.q + ' ' + c.summary + ' ' + c.cat + ' ' + c.verdict + ' ' + (c.issues || []).join(' ') + ' ' + (c.problems || []).join(' ') + ' ' + (c.action || []).join(' ')).toLowerCase();
      for (var i = 0; i < parts.length; i++) if (hay.indexOf(parts[i]) === -1) return false;
      return true;
    }).slice(0, 3);
    relatedCheckCount = hits.length;
    if (!hits.length) return '';
    return '<div class="cl-sec-h">관련 핵심 쟁점 ' + hits.length + '건</div>' + hits.map(chkCard).join('');
  }
  function renderChecks() {
    if (!catEl.__built) {
      catEl.__built = 1;
      var cats = ['전체'];
      DATA.checks.forEach(function (c) { if (cats.indexOf(c.cat) === -1) cats.push(c.cat); });
      catEl.innerHTML = cats.map(function (c) {
        return '<button type="button" class="cl-chip" data-cl-cat="' + esc(c) + '" aria-pressed="' + (c === state.cat ? 'true' : 'false') + '">' + esc(c) + '</button>';
      }).join('');
    }
    Array.prototype.forEach.call(catEl.querySelectorAll('.cl-chip'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-cl-cat') === state.cat ? 'true' : 'false');
    });
    var arr = DATA.checks.filter(function (c) { return state.cat === '전체' || c.cat === state.cat; });
    cntEl.textContent = '실무 핵심 쟁점 ' + arr.length + '항목';
    bodyEl.innerHTML = arr.map(chkCard).join('');
  }
  function refBtns(c) {
    var h = '';
    (c.charter || []).forEach(function (no) { if (CH_BY_NO[no]) h += '<button type="button" class="cl-ref" data-cl-open="c' + no + '">정관 제' + no + '조</button>'; });
    (c.law || []).forEach(function (no) { if (LAW_BY_NO[no]) h += '<button type="button" class="cl-ref" data-cl-open="l' + esc(no) + '">도정법 ' + esc(no) + '</button>'; });
    return h;
  }

  /* ══════════════════════════════════════════════════════════════════════
     v508 · AI 상담 엔진 — 외부 API 없이 브라우저 안에서만 동작
     · 자료: 38개 쟁점 시나리오 + 정관 71조 + 도정법 33조 + 시행령 3조
     · 한국어 토큰(어미 제거) · 유사어 사전 · 주제 가중치 · 글자 2-gram 부분 매칭
     ══════════════════════════════════════════════════════════════════════ */
  var STOP = { '어떻게': 1, '되나요': 1, '되나': 1, '할까요': 1, '될까요': 1, '있나요': 1, '없나요': 1, '무엇': 1, '뭐': 1, '뭔가요': 1, '관련': 1, '대해': 1, '관한': 1, '하면': 1, '할때': 1, '때': 1, '경우': 1, '수': 1, '것': 1, '등': 1, '그리고': 1, '또': 1, '좀': 1, '알려줘': 1, '알려주세요': 1, '질문': 1, '궁금': 1, '궁금해요': 1, '궁금합니다': 1, '사항': 1, '가능': 1, '가능한가요': 1, '어떤': 1, '어디': 1, '언제': 1, '누가': 1, '얼마': 1, '얼마나': 1, '인가요': 1, '하나요': 1, '한가요': 1, '되요': 1, '돼요': 1, '합니까': 1, '습니까': 1, '입니까': 1, '입니다': 1, '이야': 1, '예요': 1, '이에요': 1, '해요': 1, '아요': 1, '어요': 1, '네요': 1, '군요': 1, '는데요': 1, '거든요': 1, '싶어요': 1, '싶습니다': 1, '있습니다': 1, '있나': 1, '한다': 1, '하다': 1, '하는': 1, '한': 1, '되는': 1, '된': 1, '할': 1, '될': 1, '때문': 1, '대한': 1, '대하여': 1, '및': 1, '또는': 1, '혹은': 1, '그': 1, '이': 1, '저': 1, '나': 1, '우리': 1, '제가': 1, '내가': 1, '저는': 1, '나는': 1, '이거': 1, '그거': 1, '저거': 1, '도': 1, '를': 1, '을': 1, '은': 1, '는': 1, '가': 1, '에': 1, '와': 1, '과': 1, '의': 1, '로': 1, '만': 1, '으로': 1, '에서': 1, '에게': 1, '까지': 1, '부터': 1, '보다': 1, '도정법': 1, '도시정비법': 1, '도시및주거환경정비법': 1, '법': 1, '조문': 1, '법령': 1, '조항': 1, '규정': 1, '내용': 1, '설명': 1, '해줘': 1, '주세요': 1, '해주세요': 1, '알고': 1, '뭐야': 1, '뭐예요': 1, '뭔지': 1, '알려': 1, '궁금한': 1, '가능한지': 1, '어디까지': 1, '어디까지인가요': 1, '있는데': 1, '있는': 1, '있어요': 1, '있고': 1, '해야': 1, '해야하나요': 1, '해야하나': 1, '필요해': 1, '필요한': 1, '필요한가요': 1, '절차': 1, '절차가': 1, '절차를': 1, '절차는': 1, '전에': 1, '후에': 1, '이후': 1, '이전에': 1, '대신': 1, '미리': 1, '하고': 1, '거지': 1, '할까': 1, '인지': 1, '알고싶어요': 1, '알고싶다': 1, '만약': 1, '현재': 1, '지금': 1, '당시': 1, '무슨': 1, '어느': 1, '몇': 1 };
  var SUF_RAW = '에서는,에서도,으로는,으로도,에게는,에게도,이라고,하다가,한다면,하시면,하셨다,합니까,됩니까,하나요,한가요,인가요,되나요,할까요,될까요,입니까,습니까,입니다,거든요,는데요,은요,는요,이요,가요,에서,에게,으로,까지,부터,보다,처럼,같이,하고,하면,해서,하여,했다,한다,되는,되었,해도,돼도,으나,거나,인데,는데,지만,어도,아도,로서,로써,세요,해요,아요,어요,돼요,되요,이나,라도,이라도,합니다,됩니다,하도록,되도록,있어요,있나요,없어요,싶어요,한테,께서,보다는,이라서,라서,이면,이란,이라는,하고는,해주세요,주세요,해줘,나요,가요,인가,할지,될지,한지,인지,하는지,되는지,했는지,인데요,되시나요,하시나요,되나,하나,한가,할까,될까,일까,라고,이라고,냐고,자고,더니,더라,던데,거야,거예요,건가요,건가,건,걸,거,게,지,죠,고,며,면,다,까,서,데,밖에,조차,마저,대로,하는,하며,된다,되어,되고,한,할,된,될,이,가,은,는,을,를,에,와,과,의,로,만,도';
  var SUF = SUF_RAW.split(',').filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(function (a, b) { return b.length - a.length; });
  var SYN = [
    ['거주', ['거주', '전출', '전입', '이사', '주민등록', '구역밖', '거주기간', '실거주'], ['거주', '전출', '주민등록', '정비구역']],
    ['해임', ['해임', '면직', '해고', '탄핵', '물러날', '물러나', '사퇴', '사임'], ['해임', '면직', '발의', '의결']],
    ['선출·보궐', ['선출', '선임', '선거', '보궐', '보궐선임', '공석', '궐위', '빈자리', '당선', '뽑다'], ['선출', '선임', '보궐선임', '대의원회', '후임', '임원']],
    ['자격·결격', ['자격', '피선', '결격', '결격사유', '공무원', '지방의회', '지방의회의원', '구의원', '시의원', '가족', '후보'], ['자격', '결격', '피선', '임원']],
    ['임원', ['임원', '조합장', '부조합장', '이사', '감사', '회장'], ['임원', '조합장', '감사']],
    ['이사회', ['이사회'], ['이사회', '의결', '의결방법', '사무']],
    ['연임', ['연임', '임기', '임기만료', '재임', '연장'], ['연임', '임기', '만료', '총회']],
    ['직무정지', ['직무정지', '직무', '기소', '형사', '구속', '발의'], ['직무정지', '기소', '의결', '고지', '이사회']],
    ['총회', ['총회', '정기총회', '임시총회', '소집', '개최', '모임', '주민총회'], ['총회', '소집', '통지']],
    ['대의원', ['대의원', '대의원회', '대표자', '대표'], ['대의원', '대의원회', '대행']],
    ['서면결의', ['서면', '서면결의', '서면결의서', '위임', '위임장', '대리', '대리행사', '직접출석', '출석', '철회', '직접투표'], ['서면결의', '서면', '직접출석', '철회', '직접투표']],
    ['정족수', ['정족수', '과반', '과반수', '찬성', '반대', '의결정족수', '의결기준', '비율', '몇명', '몇프로', '삼분의이', '삼분의일', '오분의사', '오분의일'], ['정족수', '과반', '찬성', '직접출석']],
    ['정관', ['정관', '조합정관', '규약', '정관개정', '정관변경'], ['정관', '개정', '변경', '인가']],
    ['관리처분', ['관리처분', '관리처분계획', '관리처분인가', '처분계획', '변경인가'], ['관리처분', '관리처분계획', '인가', '총회', '변경', '통지']],
    ['사업시행', ['사업시행', '사업시행계획', '사업시행인가', '시행계획', '시행인가', '사업계획'], ['사업시행', '사업시행계획', '인가', '총회', '의결']],
    ['시공자', ['시공자', '시공사', '건설사', '도급', '입찰', '설명회', '홍보', '홍보요원', '서명', '계약변경', '공사비', '증액', '공사금액', '합동설명회'], ['시공자', '입찰', '합동설명회', '계약', '증액', '총회']],
    ['분양', ['분양', '분양신청', '분양공고', '분양통지', '청약', '분양가', '분양기간', '분양권', '일반분양'], ['분양', '분양신청', '공고', '통지', '기간', '연장', '재분양']],
    ['현금청산', ['현금청산', '청산', '청산금', '보상', '손실보상', '수용재결', '재결', '지연이자', '이자', '미신청', '압류'], ['현금청산', '청산금', '손실보상', '수용재결', '지연이자', '소멸시효']],
    ['해산', ['해산', '청산인', '이전고시', '종료'], ['해산', '청산', '청산인', '이전고시', '고시']],
    ['정보공개', ['정보공개', '열람', '복사', '서류', '자료', '공개', '요청', '장부', '문서', '공개요청'], ['정보공개', '열람', '복사', '15일', '통지', '공개', '서류']],
    ['회계감사', ['회계감사', '감사', '회계', '결산', '감사인', '면제', '회계장부'], ['회계감사', '감사', '면제', '감사인', '구청장', '보고']],
    ['차입', ['차입', '자금차입', '대출', '차용', '빌리다', '빌려'], ['자금차입', '차입', '신고', '공개', '이자']],
    ['자금·재원', ['경비', '자금', '재원', '자금난', '부족'], ['재원', '예산', '자금차입', '정비사업비', '회계']],
    ['예산', ['예산', '예산외', '지출', '부담', '부담금', '계약'], ['예산', '예산외', '계약', '총회', '대의원회']],
    ['이주·철거', ['이주', '철거', '행정대집행', '명도', '퇴거', '이주비', '이주대책', '지장물'], ['이주', '철거', '행정대집행', '통지', '관리처분', '이주대책']],
    ['조합원', ['조합원', '소유자', '집주인', '의결권', '지위', '승계', '양수', '양수인', '매수', '매매', '샀다', '투기과열지구'], ['조합원', '지위']],
    ['제명', ['제명', '탈퇴', '쫓아내다', '소명', '청문', '청문회'], ['제명', '총회', '청문', '소명', '의결']],
    ['온라인총회', ['온라인', '온라인총회', '전자', '전자의결', '전자적', '비대면', '화상', '전자투표'], ['온라인총회', '전자적', '전자의결', '의결', '투표']],
    ['긴급안건', ['긴급안건', '긴급', '당일', '추가안건', '통지안건'], ['긴급안건', '안건', '통지', '총회', '의결']],
    ['경미한변경', ['경미한', '경미', '소소', '사소', '간단', '시행령', '경미한변경'], ['경미한', '경미한변경', '시행령', '정관', '대의원회']],
    ['통지·공고', ['통지', '공고', '알림', '공람', '게시', '게시판'], ['통지', '공고', '공람', '15일', '기한']],
    ['변경', ['변경', '바꾸', '수정', '개정'], ['변경', '개정']],
    ['안건·의결', ['안건', '의결', '표결', '투표', '가결', '부결'], ['안건', '의결', '의결사항']],
    ['계약', ['계약', '도급계약', '업무위탁', '설계자', '정비사업전문관리업자'], ['계약', '설계자', '정비사업전문관리업자', '선정']],
    ['보수·급여', ['보수', '급여', '월급', '수당', '임금', '상여'], ['보수', '임직원', '총회', '예산']],
    ['의사록', ['의사록', '회의록', '속기록', '서명날인'], ['의사록', '작성', '보관', '열람']],
    ['회계·재무', ['재무', '재원', '사업비', '결산서', '감사보고서'], ['회계', '재원', '정비사업비', '예산', '결산']],
    ['소송·분쟁', ['소송', '소송관할', '관할', '분쟁', '무효', '취소', '판결', '고소'], ['소송', '관할', '무효', '취소', '법원']],
    ['권리·의무', ['권리', '의무', '고지', '권리의무'], ['권리', '의무', '고지', '공고']],
    ['분담금', ['분담금', '부담금', '정비사업비', '부과', '징수'], ['정비사업비', '부과', '징수', '예산', '분담금']],
    ['토지·수용', ['수용', '토지수용', '협의', '협의취득', '보상계획'], ['수용', '사용', '협의', '보상', '손실보상']],
    ['임대주택', ['임대주택', '임대', '보류지'], ['임대주택', '보류지', '일반분양', '분양']],
    ['입주·준공', ['준공', '준공인가', '입주', '입주통지', '이전고시', '등기'], ['준공인가', '입주통지', '이전고시', '등기']]
  ];

  function flatNorm(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/[^0-9a-z가-힣]+/g, '');
  }
  function bigrams(s) {
    var set = {};
    for (var i = 0; i < s.length - 1; i++) { var g = s.slice(i, i + 2); if (!set[g]) set[g] = 1; }
    return set;
  }
  function countOcc(hay, t) {
    var i = hay.indexOf(t), c = 0;
    while (i !== -1 && c < 3) { c++; i = hay.indexOf(t, i + t.length); }
    return c;
  }
  function stemOnce(w) {
    for (var i = 0; i < SUF.length; i++) {
      var sfx = SUF[i];
      if (w.length > sfx.length + 1 && w.slice(-sfx.length) === sfx) return w.slice(0, -sfx.length);
    }
    return w;
  }
  var termAlt = {};
  function buildTerms(raw) {
    termAlt = {};
    var rawS = String(raw || '').toLowerCase().replace(/[^0-9a-z가-힣]+/g, ' ').replace(/\s+/g, ' ').trim();
    var words = rawS ? rawS.split(' ') : [];
    var stems = [];
    var map = {};
    function add(t, w) {
      if (!t || t.length < 2) return;
      if (/^[0-9]+$/.test(t)) return;
      if (STOP[t]) return;
      if (map[t] == null || map[t] < w) map[t] = w;
    }
    words.forEach(function (w) {
      if (STOP[w]) return;
      add(w, 1.35);
      var st = w, first = '';
      for (var k = 0; k < 2; k++) {
        var nx = stemOnce(st);
        if (nx === st) break;
        st = nx;
        if (st.length >= 2) {
          if (stems.indexOf(st) === -1) stems.push(st);
          if (!STOP[st]) add(st, 1.2 - k * 0.15);
          if (!first) first = st;
        }
      }
      if (first && first !== w) termAlt[w] = first;
    });
    var qFlat = words.join('');
    SYN.forEach(function (g) {
      var hit = false;
      for (var i = 0; i < g[1].length; i++) {
        var tr = g[1][i];
        if (tr.length < 2) continue;
        if (qFlat.indexOf(tr) === -1) continue;
        if (tr === '감사' && qFlat.replace(/감사합니다|감사해요|감사드립니다|감사합니/g, '').indexOf('감사') === -1) continue;
        if (tr === '이사' && !/이사(?!회|장|일|비|지원|준비)/.test(qFlat)) continue;
        hit = true; break;
      }
      if (hit) g[2].forEach(function (t) { add(t, 0.55); });
    });
    return map;
  }
  var ENG = null;
  function mkField(txt, w) { var t = flatNorm(txt); return { t: t, w: w, bg: bigrams(t) }; }
  function buildEngine() {
    if (ENG) return ENG;
    var checks = (DATA.checks || []).map(function (c) {
      return { id: c.id, ref: c, f: [
        mkField((c.title || '') + ' ' + (c.q || ''), 3.2),
        mkField(c.summary || '', 2.4),
        mkField((c.cat || '') + ' ' + (c.verdict || ''), 1.1),
        mkField([].concat(c.issues || [], c.problems || [], c.action || [], c.points || []).join(' '), 1.5)
      ]};
    });
    var arts = [];
    (DATA.charter || []).forEach(function (a) {
      arts.push({ key: 'c' + a.no, kind: 'c', no: a.no, title: a.title, f: [
        mkField('제' + a.no + '조 ' + (a.title || '') + ' ' + (a.kw || '') + ' ' + (a.chapter || ''), 3.4),
        mkField((a.tags || []).join(' '), 1.4),
        mkField(a.text || '', 0.55)
      ]});
    });
    (DATA.law || []).forEach(function (a) {
      arts.push({ key: 'l' + a.no, kind: 'l', no: a.no, title: a.title, f: [
        mkField((a.noLabel || a.no) + ' ' + (a.title || '') + ' ' + (a.kw || ''), 3.4),
        mkField((a.summary || '') + ' ' + (a.tags || []).join(' '), 1.5),
        mkField(a.text || '', 0.55)
      ]});
    });
    (DATA.decrees || []).forEach(function (a) {
      arts.push({ key: 'd' + a.no, kind: 'd', no: a.no, title: a.title, f: [
        mkField((a.noLabel || a.no) + ' ' + (a.title || '') + ' ' + (a.kw || '') + ' ' + (a.kind || '시행령'), 3.4),
        mkField((a.summary || '') + ' ' + (a.tags || []).join(' '), 1.5),
        mkField(a.text || '', 0.55)
      ]});
    });
    ENG = { checks: checks, arts: arts };
    ENG.checks.concat(ENG.arts).forEach(function (d) { d.all = d.f.map(function (x) { return x.t; }).join('|'); });
    return ENG;
  }
  function dfFactor(n) {
    if (n <= 0) return 1;
    if (n <= 3) return 1;
    if (n <= 8) return 0.7;
    if (n <= 20) return 0.45;
    if (n <= 45) return 0.28;
    return 0.18;
  }
  function scoreDoc(doc, terms, idf) {
    var total = 0, keys = Object.keys(terms);
    for (var j = 0; j < keys.length; j++) {
      var term = keys[j], tw = terms[term] * ((idf && idf[term] != null) ? idf[term] : 1), tb = null, best = 0;
      for (var i = 0; i < doc.f.length; i++) {
        var f = doc.f[i], n = countOcc(f.t, term);
        if (n > 0) {
          var sc = f.w * tw * (1 + Math.min(n - 1, 2) * 0.2);
          if (sc > best) best = sc;
        } else if (term.length >= 3 && f.w >= 0.5) {
          if (!tb) tb = bigrams(term);
          var bgk = Object.keys(tb), hit = 0;
          for (var k = 0; k < bgk.length; k++) if (f.bg[bgk[k]]) hit++;
          var cov = bgk.length ? hit / bgk.length : 0;
          if (cov >= 0.66) { var sc2 = f.w * tw * cov * 0.5; if (sc2 > best) best = sc2; }
        }
      }
      total += best;
    }
    return total;
  }
  function findBest(raw) {
    var eng = buildEngine();
    var terms = buildTerms(raw);
    var all = eng.checks.concat(eng.arts);
    var keys0 = Object.keys(terms), idf = {};
    for (var t0 = 0; t0 < keys0.length; t0++) {
      var term = keys0[t0], n0 = 0, alt0 = termAlt[term];
      for (var d0 = 0; d0 < all.length; d0++) {
        var al0 = all[d0].all;
        if (al0.indexOf(term) !== -1 || (alt0 && al0.indexOf(alt0) !== -1)) n0++;
      }
      idf[term] = dfFactor(n0);
    }
    var cs = eng.checks.map(function (d) { return { id: d.id, ref: d.ref, s: scoreDoc(d, terms, idf) }; })
      .sort(function (a, b) { return b.s - a.s; });
    var as = eng.arts.map(function (d) { return { key: d.key, kind: d.kind, no: d.no, title: d.title, s: scoreDoc(d, terms, idf) }; })
      .sort(function (a, b) { return b.s - a.s; });
    return { terms: terms, checks: cs, arts: as };
  }
  function refLabel(key) {
    var a = ALL_BY_KEY[key]; if (!a) return '';
    var c0 = key.charAt(0);
    if (c0 === 'c') return '정관 제' + a.no + '조 · ' + a.title;
    if (c0 === 'd') return '시행령 ' + String(a.no || '').replace(/^영\s*/, '') + ' · ' + a.title;
    return '도정법 ' + a.no + ' · ' + a.title;
  }
  function artTitle(key) {
    var a = ALL_BY_KEY[key]; if (!a) return '';
    var c0 = key.charAt(0);
    if (c0 === 'c') return '정관 제' + a.no + '조 ' + a.title;
    if (c0 === 'd') return '시행령 ' + String(a.no || '').replace(/^영\s*/, '') + ' ' + a.title;
    return '도정법 ' + a.no + ' ' + a.title;
  }
  function shortRef(key) {
    var a = ALL_BY_KEY[key]; if (!a) return '';
    var c0 = key.charAt(0);
    if (c0 === 'c') return '정관 제' + a.no + '조';
    if (c0 === 'd') return '시행령 ' + String(a.no || '').replace(/^영\s*/, '');
    return '도정법 ' + a.no;
  }
  function firstClause(t) {
    var s = String(t || '').replace(/\s+/g, ' ').trim();
    if (!s) return '';
    var cut = s.search(/(다\.|\u3002)\s/);
    if (cut > 15 && cut < 130) return s.slice(0, cut + 1);
    return s.length > 118 ? s.slice(0, 116).replace(/\s+\S*$/, '') + '…' : s;
  }
  /* 조문 번호를 직접 물은 경우(예: “정관 제18조”, “도정법 제41조”) — 엔진 추천보다 그 조문을 우선 */
  function findDirectRefs(raw) {
    var s = String(raw || '');
    var out = [];
    var hasDec = /(시행령|영\s*제)/.test(s);
    var hasLaw = /(도정법|도시정비법|도시\s*및\s*주거환경정비법)/.test(s);
    var hasCh = /(정관)/.test(s);
    var re = /(?:영\s*)?제?\s*(\d+)\s*조(?:\s*의\s*(\d+))?/g, m;
    while ((m = re.exec(s))) {
      var n = parseInt(m[1], 10), subNo = m[2] || '';
      var no = '제' + n + '조' + (subNo ? '의' + subNo : '');
      var whole = m[0];
      var isDec = /영|시행령/.test(whole) || (hasDec && !hasLaw && !hasCh);
      if (isDec) { var dk = 'd영 ' + no; if (ALL_BY_KEY[dk]) out.push(dk); }
      if (hasLaw || (!hasCh && !hasDec)) { if (ALL_BY_KEY['l' + no]) out.push('l' + no); }
      if (hasCh || (!hasLaw && !hasDec)) { if (CH_BY_NO[n] && !subNo) out.push('c' + n); }
    }
    return out;
  }
  var CHK_MIN = 5.0;
  var ART_MIN = 3.0;
  function buildReport(raw) {
    var q = String(raw || '').replace(/\s+/g, ' ').trim();
    var res = findBest(q);
    var direct = findDirectRefs(q);
    var top = res.checks[0], topArt = res.arts[0];
    var useCheck = !direct.length && !!top && (top.s >= CHK_MIN || (top.s >= 3.0 && top.s >= (topArt ? topArt.s : 0) * 0.95));
    var rep = { q: q, source: useCheck ? 'check' : 'article', refs: [], issues: [], problems: [], actions: [], related: null, verdict: '', vclass: 'warn', title: '', summary: '' };
    if (useCheck) {
      var c = top.ref;
      rep.verdict = c.verdict || STATE_LABEL[c.state] || '확인 필요';
      rep.vclass = VERDICT_CLASS[rep.verdict] || c.state || 'warn';
      rep.title = c.title || '';
      rep.summary = c.summary || '';
      rep.issues = (c.issues || []).slice();
      rep.problems = (c.problems || []).slice();
      rep.actions = (c.action || []).slice();
      var seen = {};
      var addRef = function (k) {
        if (!k || seen[k]) return;
        if (!ALL_BY_KEY[k]) return;
        seen[k] = 1;
        rep.refs.push({ key: k, label: refLabel(k) });
      };
      (c.charter || []).forEach(function (no) { addRef('c' + no); });
      (c.law || []).forEach(function (no) { addRef('l' + no); });
      if (rep.refs.length < 6 && topArt) {
        res.arts.forEach(function (a) {
          if (rep.refs.length >= 6) return;
          if (a.s >= Math.max(3.4, topArt.s * 0.5) && !seen[a.key]) addRef(a.key);
        });
      }
      var sec = res.checks[1];
      if (sec && sec.s >= Math.max(5.0, top.s * 0.86)) {
        var s2 = sec.ref;
        rep.related = { id: s2.id, title: s2.title, verdict: s2.verdict || STATE_LABEL[s2.state] || '', summary: s2.summary || '' };
      }
      return rep;
    }
    /* ── 조문 중심 상담 ── */
    var aTop = topArt ? topArt.s : 0;
    if (!direct.length && (!topArt || aTop < ART_MIN)) {
      rep.notfound = true;
      rep.verdict = '추가 확인 필요';
      rep.vclass = 'warn';
      rep.title = '질문에서 관련 조문을 찾지 못했어요';
      rep.summary = '정관·도정법 자료에서 질문하신 내용과 직접 맞닿은 조문을 찾지 못했어요. 조금 더 구체적으로 적어 주시면(예: “임원 해임 총회 정족수”, “관리처분계획 변경 통지”) 관련 조문과 쟁점을 바로 찾아 드릴게요.';
      return rep;
    }
    var minArt = Math.max(ART_MIN, aTop * 0.36);
    var ch = res.arts.filter(function (a) { return a.kind === 'c' && a.s >= minArt; }).slice(0, 3);
    var lw = res.arts.filter(function (a) { return a.kind !== 'c' && a.s >= minArt; }).slice(0, 3);
    var picked = [];
    var seen2 = {};
    var addP = function (a) { if (!a || seen2[a.key]) return; seen2[a.key] = 1; picked.push(a); };
    if (direct.length) {
      direct.forEach(function (k) {
        var ar = ALL_BY_KEY[k], k0 = k.charAt(0);
        addP({ key: k, kind: k0 === 'c' ? 'c' : (k0 === 'd' ? 'd' : 'l'), no: (ar && ar.no) || '', title: (ar && ar.title) || '', s: 999 });
      });
      res.arts.forEach(function (a) { if (picked.length < 5 && a.s >= Math.max(ART_MIN, aTop * 0.5)) addP(a); });
    } else {
      addP(topArt);
      ch.slice(0, 3).forEach(addP);
      lw.slice(0, 3).forEach(addP);
    }
    rep.refs = picked.slice(0, 6).map(function (a) { return { key: a.key, label: refLabel(a.key) }; });
    rep.verdict = '조문 기준 확인';
    rep.vclass = 'law';
    rep.title = artTitle(picked[0].key);
    var topA = ALL_BY_KEY[picked[0].key];
    var leadTxt = (picked[0].kind !== 'c' && topA.summary) ? firstClause(topA.summary) : firstClause(topA.text);
    var others = picked.slice(1, 3).map(function (a) { return artTitle(a.key); });
    rep.summary = '질문하신 사안은 ' + refLabel(picked[0].key) + ' 조문이 핵심입니다. ' + leadTxt + (others.length ? ' 함께 확인할 조문은 ' + others.join(', ') + '입니다.' : '');
    rep.issues = picked.slice(0, 4).map(function (a) {
      var ar = ALL_BY_KEY[a.key];
      var body = (a.kind !== 'c' && ar.summary) ? firstClause(ar.summary) : firstClause(ar.text);
      return artTitle(a.key) + ' — ' + body;
    });
    var hasLaw = picked.some(function (a) { return a.kind !== 'c'; });
    if (hasLaw) {
      rep.problems = [
        '도정법 조문은 정관이나 총회 의결보다 우선하는 강행 기준입니다. 이 기준과 어긋난 정관 규정·의결은 효력이 인정되지 않을 수 있습니다.',
        '조문에서 정한 절차·기한·정족수를 건너뛰면 그 의결이나 처분이 무효·취소 소송의 대상이 되거나 구청 인가가 보류·반려될 수 있습니다.',
        '통지문·공고문·의사록 같은 절차 증빙이 없으면 나중에 절차 위반을 다툴 때 불리해집니다.'
      ];
    } else {
      rep.problems = [
        '정관 조문만 보고 처리했다가 도정법에 같은 사항을 정한 강행 규정이 있으면 법 기준이 우선 적용될 수 있습니다. 도정법의 관련 조문을 함께 확인하세요.',
        '정관에서 정한 절차·정족수·기한을 건너뛰면 총회 의결이 무효·취소되거나 구청 인가가 보류·반려될 수 있습니다.',
        '통지문·공고문·의사록 같은 절차 증빙이 없으면 나중에 절차 위반을 다툴 때 불리해집니다.'
      ];
    }
    rep.actions = [
      '근거 조문(' + picked.slice(0, 3).map(function (a) { return shortRef(a.key); }).join(' · ') + ')의 전문을 열어 주체·기한·정족수를 확인하세요.',
      '총회·대의원회 안건이나 계약이라면 통지문·공고문·의사록을 서면으로 남겨 절차를 증빙하세요.',
      '적용이 애매하면 조합 사무국이나 금정구청 정비사업 부서에 문서로 질의해 답변을 받아 두세요.'
    ];
    return rep;
  }

  /* ── 히스토리 ─────────────────────────────────────────────── */
  var HIST_KEY = 'sg5_cl_ai_hist_v1';
  var memHist = [];
  function cleanHist(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.filter(function (x) { return x && typeof x.q === 'string' && x.q.length > 1; }).slice(0, 8);
  }
  function readHistory() {
    try {
      var raw = W.localStorage.getItem(HIST_KEY);
      if (raw) { var arr = JSON.parse(raw); if (Array.isArray(arr)) return cleanHist(arr); }
    } catch (e) {}
    return cleanHist(memHist);
  }
  function writeHistory(arr) {
    memHist = cleanHist(arr).slice(0, 8);
    try { W.localStorage.setItem(HIST_KEY, JSON.stringify(memHist)); } catch (e) {}
  }
  function pushHistory(q, rep) {
    try {
      var arr = readHistory().filter(function (x) { return x.q !== q; });
      arr.unshift({ q: q, ts: Date.now(), title: rep.title || '', verdict: rep.verdict || '' });
      writeHistory(arr);
    } catch (e) {}
  }
  function clearHistory() { memHist = []; try { W.localStorage.removeItem(HIST_KEY); } catch (e) {} }
  function fmtWhen(ts) {
    try {
      var d = new Date(ts), now = new Date();
      var p = function (n) { return n < 10 ? '0' + n : '' + n; };
      if (d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()) return '오늘 ' + p(d.getHours()) + ':' + p(d.getMinutes());
      return (d.getMonth() + 1) + '.' + d.getDate() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
    } catch (e) { return ''; }
  }

  /* ── AI 사랑방형 상담 화면 (v513 · 정관 전문 + 도정법·시행령 전체 맥락) ── */
  var AI_STEPS = [
    '정관 71조 전문과 도정법·시행령 전체 맥락을 펼쳐요',
    '질문과 연관된 도정법·시행령 원문을 함께 고르고 있어요',
    '실시간 Gemini AI가 4단 법리로 검토하고 있어요'
  ];
  var AI_SUGS = [
    ['조합장이 구역 밖으로 이사하면?', 0],
    ['임원 해임 총회는 어떻게?', 1],
    ['서면결의로 시공자 선정?', 2],
    ['대의원회가 관리처분 의결?', 3],
    ['정관 변경 찬성 비율은?', 4],
    ['분양신청 안 하면 현금청산?', 7]
  ];
  function aiSubText() {
    if (!DATA) return '정관·도정법 자료를 불러오는 중…';
    return '조합정관 ' + DATA.charter.length + '조 전문 · 도정법 ' + DATA.law.length + '조 · 시행령 ' + (DATA.decrees || []).length + '조 전체';
  }
  function prettyNo(no) { return String(no == null ? '' : no).replace(/^영\s*/, ''); }
  function scrollChatBottom() {
    setTimeout(function () {
      try { var m = sheet && sheet.querySelector('#sg5ClChatMsgs'); if (m) m.scrollTop = m.scrollHeight; } catch (e) {}
    }, 30);
  }
  function scrollToLastAnswer() {
    setTimeout(function () {
      try {
        var m = sheet && sheet.querySelector('#sg5ClChatMsgs'); if (!m) return;
        var us = m.querySelectorAll('.clch-msg.user');
        var el = us[us.length - 1]; if (!el) return;
        var top = el.getBoundingClientRect().top - m.getBoundingClientRect().top + m.scrollTop;
        m.scrollTop = Math.max(0, top - 6);
      } catch (e) {}
    }, 40);
  }
  function clipText(t, max) {
    var s = String(t || '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    if (s.length <= max) return s;
    return s.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
  }
  function oneLine(s, max) {
    var t = String(s || '').replace(/\s+/g, ' ').trim();
    if (t.length <= max) return t;
    return t.slice(0, max).replace(/\s+\S*$/, '') + '…';
  }

  /* ── 이번 질문 맥락 뽑기 — 정관은 전문을 다 보내므로 도정법·시행령만 고른다 ── */
  function retrieveContext(raw, prevQ) {
    var out = { charter: [], law: [], checks: [], refs: [], related: null };
    var q = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!q || !DATA) return out;
    var pq = String(prevQ || '').replace(/\s+/g, ' ').trim().slice(-180);
    var res = null, direct = [];
    try { res = findBest(pq ? (pq + ' ' + q) : q); direct = findDirectRefs(q); } catch (e) { return out; }
    var seen = {}, chK = [], lwK = [];
    function addC(k) { if (!k || seen[k] || !ALL_BY_KEY[k] || k.charAt(0) !== 'c' || chK.length >= 6) return; seen[k] = 1; chK.push(k); }
    function addL(k) {
      if (!k || seen[k] || !ALL_BY_KEY[k] || k.charAt(0) === 'c') return;
      var isD = k.charAt(0) === 'd';
      var nL = 0, nD = 0;
      lwK.forEach(function (x) { if (x.charAt(0) === 'd') nD++; else nL++; });
      if (isD ? nD >= 4 : nL >= 6) return;
      seen[k] = 1; lwK.push(k);
    }
    direct.forEach(function (k) { if (k.charAt(0) === 'c') addC(k); else addL(k); });
    var topArt = res.arts[0] ? res.arts[0].s : 0;
    var minS = Math.max(2.0, Math.min(3.4, topArt * 0.45));
    res.arts.forEach(function (a) {
      if (a.s >= minS) { if (a.kind === 'c') addC(a.key); else addL(a.key); }
    });
    out.charter = chK; out.law = lwK;
    var topChk = res.checks[0];
    if (topChk && topChk.s >= 3.2) {
      out.checks.push(topChk.id);
      var sec = res.checks[1];
      if (sec && sec.s >= Math.max(4.0, topChk.s * 0.82)) out.checks.push(sec.id);
    }
    chK.concat(lwK).forEach(function (k) { out.refs.push({ key: k, label: refLabel(k) }); });
    if (out.checks.length) {
      var c0 = null;
      (DATA.checks || []).forEach(function (c) { if (c.id === out.checks[0]) c0 = c; });
      if (c0) out.related = { id: c0.id, title: c0.title, summary: c0.summary };
    }
    return out;
  }

  /* ── 전체 조문 색인/요지 (정관은 전문, 도정법·시행령은 전 조문 색인) ── */
  function articleIndexText() {
    if (!DATA) return '';
    var L = [];
    L.push('[도시 및 주거환경정비법 전 조문 색인 — ' + DATA.law.length + '조, 2026. 7. 1. 시행]');
    DATA.law.forEach(function (a) {
      L.push(prettyNo(a.no) + ' ' + (a.title || '') + (a.summary && !a.deleted ? ' — ' + oneLine(a.summary, 24) : ''));
    });
    L.push('');
    L.push('[같은 법 시행령 전 조문 색인 — ' + (DATA.decrees || []).length + '조, 2026. 7. 1. 시행]');
    (DATA.decrees || []).forEach(function (a) {
      L.push('영 ' + prettyNo(a.no) + ' ' + (a.title || '') + (a.summary && !a.deleted ? ' — ' + oneLine(a.summary, 18) : ''));
    });
    return L.join('\n');
  }
  function charterFullText() {
    var L = [];
    DATA.charter.forEach(function (a) {
      if (a.deleted) return;
      L.push('■ 정관 제' + a.no + '조 ' + a.title + ' (' + (a.chapter || '') + ')');
      L.push(clipText(a.text, 5000));
    });
    if (DATA.meta && DATA.meta.bu) { L.push('■ 부칙'); L.push(DATA.meta.bu); }
    return L.join('\n');
  }
  function systemPromptText(ctx) {
    var L = [];
    L.push('당신은 \'한결\'입니다. 서금사5구역 주택재개발 정비사업 조합(부산 금정구 서·금사 재정비촉진5구역, 조합원 약 2,301명)의 조합정관과 도시 및 주거환경정비법에 정통한 법률 검토 AI 자문역입니다. 차분하고 믿음직한 존댓말로 답하세요.');
    L.push('기준 자료: 서금사5구역 조합정관(2026년 정기총회 의결본, 제1조~제71조 전문 + 부칙)과 현행 도시 및 주거환경정비법(2026. 7. 1. 시행, 법률 제21447호) 전 167조·같은 법 시행령(2026. 7. 1. 시행, 대통령령 제36424호) 전 122조입니다.');
    L.push('아래 [정관 전문]·[도정법·시행령 전체 조문 색인]·[질문 연관 조문 원문]을 모두 펼쳐 둡니다. 어떤 주제의 질문이든 이 전체 맥락에서 정관과 도정법·시행령을 대조해 답하세요.');
    L.push('');
    L.push('[답변 형식 — 반드시 아래 4가지 관점을 번호와 소제목으로 나누어 논리적이고 상세하게 설명]');
    L.push('0. 질문에 대한 결론을 1~2문장으로 먼저 제시(맞음/틀림/조건부 등 명확하게).');
    L.push('1. 상위법 위반 여부와 정관의 구속력 — 정관 규정이 도정법·시행령의 강행규정에 위배되는지, 위배될 때 정관 규정과 그에 따른 이사회·총회 의결이 법에 우선되는지, 정관이 조합과 조합원을 구속하는 범위를 설명.');
    L.push('2. 형사처벌·행정제재(과태료·시정명령) 가능성 — 형사처벌은 열거주의 원칙에 따라 법에 처벌 조항이 명시된 경우에만 가능하다는 점을 기준으로, 도정법상 처벌 조항이 있는지, 시정명령·과태료 등 행정제재는 별도 위반 행위와 결합될 때 가능한지 구분해 설명.');
    L.push('3. 민사·행정상 효력 다툼(실질적 리스크) — 총회 결의 무효·취소 소송, 집행정지, 직무집행정지 가처분, 구청 인가 취소·보류 등 실제로 벌어질 수 있는 분쟁과 승패 가능성을 설명.');
    L.push('4. 서금사5구역 정관·도정법 기준 실무 확인 포인트 및 대응 방향 — 조합 실무에서 확인해야 할 조문·서류·절차와 단계별 대응 방향을 구체적으로 제시.');
    L.push('');
    L.push('[작성 규칙]');
    L.push('- 마크다운 기호(**, ##, ###, ---, *, 백틱)를 절대 쓰지 마세요. 일반 텍스트와 숫자·줄바꿈만 사용합니다.');
    L.push('- 각 관점은 "1. 상위법 위반 여부와 정관의 구속력"처럼 번호와 제목으로 시작하고, 그 아래에 설명을 이어 갑니다.');
    L.push('- 근거 조문은 "정관 제○조", "도정법 제○조", "시행령 제○조"처럼 정확히 표기합니다. 아래 자료에 없는 조문 번호는 추측하지 말고, 확인이 필요하다고 적으세요.');
    L.push('- 질문이 특정 조문·규정의 해석(예: "~만으로 처벌·제재 불가가 맞나요?")이라면 그 명제가 맞는지 틀리는지를 분명히 판단하세요.');
    L.push('- 첨부 이미지가 있으면 먼저 사진 속 공문·안내문·캡처의 제목·발신처·날짜·핵심 문구·요구사항을 판독해 요약하고, 그 문서 내용의 쟁점·문제점을 같은 4가지 관점으로 분석하세요.');
    L.push('- 이전 대화(contents)가 있으면 앞선 질문과 답변의 맥락을 이어서, 달라진 점이나 추가로 확인할 점을 중심으로 답하세요.');
    L.push('- 전체 분량은 2,500자 내외로 충실하게 쓰고, 마지막에 이 검토는 참고용이며 개별 사안은 법률 전문가·금정구청 확인이 필요하다는 문장을 한 줄 덧붙이세요.');
    L.push('');
    L.push('[서금사5구역 조합 정관 전문 — 제1조~제71조 + 부칙]');
    L.push(charterFullText());
    L.push('');
    L.push('[도정법·시행령 전체 조문 색인 — 번호·제목·요지]');
    L.push(articleIndexText());
    if (ctx && ctx.law && ctx.law.length) {
      L.push('');
      L.push('[이번 질문과 연관된 도정법·시행령 원문]');
      var nLaw = 0, nDec = 0;
      ctx.law.forEach(function (k) {
        var a = ALL_BY_KEY[k]; if (!a) return;
        var isD = k.charAt(0) === 'd';
        if (isD) { if (nDec >= 3) return; nDec++; } else { if (nLaw >= 5) return; nLaw++; }
        L.push('■ ' + (isD ? '도시정비법 시행령 ' + prettyNo(a.no) + ' ' : '도시 및 주거환경정비법 ' + a.no + ' ') + a.title);
        if (a.summary) L.push('요지: ' + clipText(a.summary, 360));
        L.push(clipText(a.text, isD ? 1500 : 1900));
        L.push('');
      });
    }
    if (ctx && ctx.checks && ctx.checks.length) {
      L.push('[참고 — 이 사안과 관련된 실무 쟁점 시나리오]');
      ctx.checks.forEach(function (id) {
        var c = null;
        (DATA.checks || []).forEach(function (x) { if (x.id === id) c = x; });
        if (!c) return;
        L.push('■ ' + c.title + ' (' + (c.verdict || '') + ')');
        L.push('질문: ' + c.q);
        L.push('요약: ' + c.summary);
        if (c.issues && c.issues.length) L.push('쟁점: ' + c.issues.join(' / '));
        if (c.problems && c.problems.length) L.push('문제점: ' + c.problems.join(' / '));
        if (c.action && c.action.length) L.push('대응: ' + c.action.join(' / '));
        L.push('');
      });
    }
    return L.join('\n');
  }
  function buildGeminiBody(q, img, ctx, hist) {
    var sys = systemPromptText(ctx);
    var contents = [];
    (hist || []).slice(-6).forEach(function (m) {
      if (!m || !m.text || (m.role !== 'user' && m.role !== 'model')) return;
      contents.push({ role: m.role, parts: [{ text: clipText(m.text, 1400) }] });
    });
    var txt;
    if (q) {
      txt = '질문: ' + q + (img ? '\n\n첨부된 이미지(공문·안내문·캡처)도 판독하여 그 내용을 함께 분석해 주세요.' : '');
    } else if (img) {
      txt = '첨부한 이미지 속 공문·안내문(또는 캡처)을 판독해 어떤 문서이고 핵심 내용이 무엇인지 먼저 요약한 뒤, 서금사5구역 조합정관과 도정법 기준으로 쟁점과 문제점을 위 4단 법리 프레임으로 분석해 주세요.';
    } else {
      return null;
    }
    var parts = [{ text: txt }];
    if (img && img.data) parts.push({ inlineData: { mimeType: img.mimeType || 'image/jpeg', data: img.data } });
    contents.push({ role: 'user', parts: parts });
    return { systemInstruction: sys, contents: contents };
  }
  function gasCallOnce(body, timeoutMs) {
    return new Promise(function (resolve, reject) {
      var ctrl = null, to = null, done = false;
      function fin(fn, val) { if (done) return; done = true; if (to) clearTimeout(to); fn(val); }
      try { ctrl = new AbortController(); } catch (e) {}
      var opts = { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), redirect: 'follow' };
      if (ctrl) {
        opts.signal = ctrl.signal;
        to = setTimeout(function () { try { ctrl.abort(); } catch (e0) {} var er = new Error('timeout'); er.code = 'timeout'; fin(reject, er); }, timeoutMs || 120000);
      }
      fetch(GAS_URL, opts).then(function (r) {
        if (!r.ok) { var e = new Error('HTTP ' + r.status); e.code = 'http'; fin(reject, e); return null; }
        return r.text().then(function (txt) {
          var data = null;
          try { data = JSON.parse(txt); } catch (e2) { var ep = new Error('relay_parse'); ep.code = 'parse'; fin(reject, ep); return; }
          if (!data || data.ok !== true || !data.reply) { var er2 = new Error(String((data && data.error) || 'empty')); er2.code = 'relay'; fin(reject, er2); return; }
          fin(resolve, { ok: true, model: String(data.model || 'Gemini'), reply: String(data.reply) });
        });
      }).catch(function (err) {
        var isAbort = err && (err.name === 'AbortError' || /abort/i.test(String(err.message || '')));
        var e3 = new Error(isAbort ? 'timeout' : String((err && err.message) || 'network'));
        e3.code = isAbort ? 'timeout' : 'network';
        fin(reject, e3);
      });
    });
  }
  /* BUSY(무료 모델 혼잡)는 응답이 빨리 오므로 1.2초 뒤 최대 2번 더 시도한다 */
  function gasCall(body, timeoutMs, onRetry) {
    var tries = 0;
    function once() {
      return gasCallOnce(body, timeoutMs).catch(function (err) {
        var msg = String((err && err.message) || '');
        var busy = err && err.code === 'relay' && /MODEL_BUSY|busy/i.test(msg);
        if (busy && tries < 2) {
          tries++;
          if (typeof onRetry === 'function') { try { onRetry(tries, err); } catch (e0) {} }
          return new Promise(function (res) { setTimeout(function () { res(once()); }, 1200); });
        }
        throw err;
      });
    }
    return once();
  }
  function fbReason(err) {
    var code = (err && err.code) || 'network', msg = String((err && err.message) || '');
    if (code === 'timeout') return 'Gemini 응답 시간이 초과됐어요';
    if (code === 'relay' && /MODEL_BUSY|busy/i.test(msg)) return '무료 Gemini 모델이 잠시 바빠요';
    if (code === 'parse' || code === 'relay' || code === 'http') return 'Gemini 중계기가 지금 응답하지 않아요';
    return '실시간 Gemini 중계기 연결이 어려워요';
  }
  function cleanReply(t) {
    var s = String(t || '').replace(/\r\n/g, '\n');
    s = s.replace(/```[\s\S]*?```/g, function (m) { return m.replace(/```[a-zA-Z]*\n?/g, '').replace(/```/g, ''); });
    s = s.replace(/\*\*([^*\n]+)\*\*/g, '$1').replace(/__([^_\n]+)__/g, '$1');
    s = s.replace(/`([^`\n]+)`/g, '$1');
    s = s.replace(/\*\*/g, '').replace(/`/g, '');
    var lines = s.split('\n').map(function (ln) {
      if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(ln)) return '';
      return ln.replace(/^\s{0,3}#{1,6}\s*/, '').replace(/\s+#+\s*$/, '').replace(/^\s*[*•]\s+/, function (m0) { return m0.replace(/[*•]/, '-'); });
    });
    return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  function parseSections(txt) {
    var lines = String(txt || '').split('\n');
    var sections = [], cur = null;
    var KEYS = ['상위법 위반', '형사처벌', '민사·행정', '민사ㆍ행정', '실무 확인 포인트', '대응 방향'];
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i].trim();
      var isHead = false;
      if (ln && ln.length <= 70) {
        var startsNum = /^([0-4][.)]|[①-④]|[□■◆▶]|[0-4]\s*[-:])/.test(ln);
        var hasKey = KEYS.some(function (k) { return ln.indexOf(k) !== -1; });
        if (hasKey && startsNum) isHead = true;
      }
      if (isHead) {
        cur = { title: ln.replace(/^[□■◆▶]\s*/, ''), body: [] };
        sections.push(cur);
      } else {
        if (!cur) { cur = { title: '', body: [] }; sections.push(cur); }
        cur.body.push(lines[i]);
      }
    }
    var out = [];
    sections.forEach(function (s) { var b = s.body.join('\n').replace(/^\n+|\n+$/g, ''); if (s.title || b) out.push({ title: s.title, body: b }); });
    return out;
  }
  function extractRefsFromReply(txt) {
    var out = [], seen = {};
    function push(key, label) {
      if (!key || seen[key] || !ALL_BY_KEY[key] || out.length >= 6) return;
      seen[key] = 1; out.push({ key: key, label: label || refLabel(key) });
    }
    var sents = String(txt || '').split(/[\n.!?。]+/);
    sents.forEach(function (s) {
      if (!s) return;
      var isDec = /시행령/.test(s);
      var isCh = /정관/.test(s);
      var isLaw = /(도정법|도시정비법|도시\s*및\s*주거환경정비법|주거환경정비법)/.test(s);
      var re = /(?:영\s*)?제?\s*(\d+)\s*조(?:\s*의\s*(\d+))?/g, m;
      while ((m = re.exec(s))) {
        var n = parseInt(m[1], 10), sub = m[2] || '';
        if (!n) continue;
        var no = '제' + n + '조' + (sub ? '의' + sub : '');
        var pre = s.slice(Math.max(0, m.index - 30), m.index);
        var pCh = pre.lastIndexOf('정관');
        var pDec = pre.lastIndexOf('시행령');
        var pLaw = Math.max(pre.lastIndexOf('도정법'), pre.lastIndexOf('도시정비법'), pre.lastIndexOf('주거환경정비법'));
        var pmax = Math.max(pCh, pDec, pLaw);
        if (pmax >= 0) {
          if (pmax === pCh) { if (!sub && CH_BY_NO[n]) push('c' + n); }
          else if (pmax === pDec) { if (ALL_BY_KEY['d영 ' + no]) push('d영 ' + no); }
          else { if (ALL_BY_KEY['l' + no]) push('l' + no); }
        } else {
          var before = s.slice(Math.max(0, m.index - 10), m.index);
          var localDec = /영\s*$/.test(before) || (isDec && /시행령/.test(before));
          if ((localDec || (isDec && !isCh && !isLaw)) && ALL_BY_KEY['d영 ' + no]) push('d영 ' + no);
          if ((isLaw || (!isCh && !isDec)) && ALL_BY_KEY['l' + no]) push('l' + no);
          if ((isCh || (!isLaw && !isDec)) && !sub && CH_BY_NO[n]) push('c' + n);
        }
      }
    });
    return out;
  }
  function mergeRefs(a, b) {
    var out = [], seen = {};
    (a || []).concat(b || []).forEach(function (r) {
      if (!r || !r.key || seen[r.key] || out.length >= 6) return;
      seen[r.key] = 1; out.push(r);
    });
    return out;
  }
  function shortRefLabel(key) {
    var a = ALL_BY_KEY[key]; if (!a) return key;
    var c0 = key.charAt(0);
    if (c0 === 'c') return '정관 제' + a.no + '조';
    if (c0 === 'd') return '시행령 ' + prettyNo(a.no);
    return '도정법 ' + a.no;
  }

  /* ── 채팅 말풍선 렌더 ─────────────────────────────────────── */
  var AI_AVA_IMG = 'assets/ai-lawman.jpg?v=515';
  function avaHtml() {
    return '<span class="clch-ava" aria-hidden="true"><img src="' + AI_AVA_IMG + '" alt=""></span>';
  }
  function refsChipsHtml(refs) {
    if (!refs || !refs.length) return '';
    return '<div class="clch-refs">' + refs.map(function (r) {
      return '<button type="button" class="clch-ref" data-cl-open="' + esc(r.key) + '" title="' + esc(r.label || '') + '">' + esc(shortRefLabel(r.key)) + '</button>';
    }).join('') + '</div>';
  }
  function geminiMsgHtml(m, idx) {
    var h = '<div class="clch-msg bot">' + avaHtml() + '<div class="clch-bub bot">';
    h += '<div class="clch-badge">🤖 Gemini 실시간 · ' + esc(m.model || 'Gemini') + '</div>';
    var secs = m.sections && m.sections.length ? m.sections : null;
    var intro = secs && !secs[0].title ? secs[0] : null;
    var bodySecs = secs ? (intro ? secs.slice(1) : secs) : [];
    if (!secs || !bodySecs.length) {
      h += '<p class="clch-p">' + esc(m.text || '') + '</p>';
    } else {
      if (intro && intro.body) h += '<p class="clch-p clch-lead">' + esc(intro.body) + '</p>';
      bodySecs.forEach(function (s) {
        h += '<div class="clch-sec">' + (s.title ? '<h4>' + esc(s.title) + '</h4>' : '') + (s.body ? '<p class="clch-p">' + esc(s.body) + '</p>' : '') + '</div>';
      });
    }
    h += refsChipsHtml(m.refs);
    h += '<div class="clch-foot"><span class="clch-meta">참고용 · 응답 ' + (m.elapsed || 0) + '초</span>' +
      '<button type="button" class="clch-copy" data-cl-ai-copy="' + idx + '">복사</button></div>';
    h += '</div></div>';
    return h;
  }
  function localMsgHtml(m, idx) {
    var rep = m.rep || {};
    var h = '<div class="clch-msg bot">' + avaHtml() + '<div class="clch-bub bot">';
    if (m.fallback) h += '<div class="clch-fb" role="status">⚠️ ' + esc(m.fallback) + ' — 실시간 Gemini 연결이 어려워 기기 안 로컬 조문 검색 결과로 답해 드려요.</div>';
    h += '<span class="clch-vd ' + esc(rep.vclass || 'warn') + '">' + esc(rep.verdict || '안내') + '</span>';
    h += '<h4 class="clch-ttl">' + esc(rep.title || '') + '</h4>';
    if (rep.summary) h += '<p class="clch-p">' + esc(rep.summary) + '</p>';
    if (rep.issues && rep.issues.length) h += '<div class="clch-blk"><h4>🔍 핵심 쟁점 풀이</h4><ul>' + rep.issues.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    if (rep.problems && rep.problems.length) h += '<div class="clch-blk risk"><h4>⚠️ 놓치면 생기는 문제점·리스크</h4><ul>' + rep.problems.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    if (rep.actions && rep.actions.length) h += '<div class="clch-blk act"><h4>✅ 지금 이렇게 대응하세요</h4><ol>' + rep.actions.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>';
    h += refsChipsHtml(rep.refs);
    if (rep.related) {
      h += '<div class="clch-related"><b>함께 보면 좋은 쟁점 · ' + esc(rep.related.title) + '</b>' + esc(rep.related.summary) + '</div>';
    }
    h += '<div class="clch-foot"><span class="clch-meta">기기 안 로컬 조문 검색 결과 · 참고용</span><button type="button" class="clch-copy" data-cl-ai-retry="1">다시 시도</button><button type="button" class="clch-copy" data-cl-ai-copy="' + idx + '">복사</button></div>';
    h += '</div></div>';
    return h;
  }
  function msgHtml(m, idx) {
    if (!m) return '';
    if (m.role === 'user') {
      return '<div class="clch-msg user"><div class="clch-bub user">' + esc(m.text || '') +
        (m.img ? '<img class="clch-qimg" src="' + esc(m.img.dataUrl) + '" alt="첨부한 사진">' : '') + '</div></div>';
    }
    if (m.kind === 'gemini') return geminiMsgHtml(m, idx);
    return localMsgHtml(m, idx);
  }
  function thinkingInner() {
    var h = '<div class="clch-spinrow"><span class="clch-spin" aria-hidden="true"></span><span>정관·도정법 전체를 대조하고 있어요</span></div>';
    h += '<div class="clch-steps">';
    for (var i = 0; i < AI_STEPS.length; i++) {
      var cls = i < state.aiStep ? ' on' : (i === state.aiStep ? ' on' : '');
      h += '<div class="clch-step' + (i <= state.aiStep ? ' on' : '') + '"><span aria-hidden="true">' + (i < state.aiStep ? '✓' : '·') + '</span><span>' + esc(AI_STEPS[i]) + '</span></div>';
    }
    h += '</div>';
    h += '<div class="clch-elapsed" id="sg5ClElapsed">' + (state.aiRetry ? '무료 Gemini가 잠시 바빠 다시 시도하고 있어요 (' + state.aiRetry + '/2) · ' : '응답을 기다리는 중 · ') + (state.aiElapsed || 0) + '초</div>';
    return h;
  }
  function thinkingHtml() {
    return '<div class="clch-msg bot" id="sg5ClThinking">' + avaHtml() + '<div class="clch-bub bot clch-think"><div class="clch-think-in" role="status" aria-live="polite">' + thinkingInner() + '</div></div></div>';
  }
  function refreshThinking() {
    var el = sheet && sheet.querySelector('#sg5ClThinking .clch-think-in');
    if (el) { el.innerHTML = thinkingInner(); scrollChatBottom(); }
  }
  function welcomeHtml() {
    var qc = DATA.quickCases || [];
    var h = '<div class="clch-hello">' + avaHtml() + '<div class="clch-hello-t">한결입니다. 정관·도정법 전체를 보고 답해 드려요 <small>정관 71조 · 도정법 ' + DATA.law.length + '조 · 시행령 ' + (DATA.decrees || []).length + '조</small></div></div>';
    h += '<div class="clch-chips" role="group" aria-label="추천 질문">';
    AI_SUGS.forEach(function (s) {
      var q = qc[s[1]] || ''; if (!q) return;
      h += '<button type="button" class="clch-chip" data-cl-ai-chip="' + esc(q) + '">' + esc(s[0]) + '</button>';
    });
    h += '</div>';
    var hist = readHistory();
    if (hist.length) {
      h += '<div class="clch-recent"><span>최근 질문</span>' + hist.slice(0, 3).map(function (it) {
        return '<button type="button" class="clch-rq" data-cl-ai-chip="' + esc(it.q) + '">' + esc(it.q.length > 30 ? it.q.slice(0, 29) + '…' : it.q) + '</button>';
      }).join('') + '</div>';
    }
    return h;
  }
  function composeHtml() {
    var h = '<div class="clch-cmp">';
    h += '<div class="clch-prev" id="sg5ClPrev"' + (state.aiImg ? '' : ' hidden') + '>' +
      (state.aiImg ? '<img src="' + esc(state.aiImg.dataUrl) + '" alt="첨부 사진 미리보기"><span>' + esc(state.aiImg.name) + ' · ' + state.aiImg.w + '×' + state.aiImg.h + '</span><button type="button" class="clch-prev-x" id="sg5ClAiImgX" aria-label="첨부 사진 삭제">✕</button>' : '') + '</div>';
    h += '<p class="clch-err" id="sg5ClAiErr" role="alert"' + (state.aiErr ? '>' + esc(state.aiErr) : ' hidden>') + '</p>';
    h += '<input type="file" id="sg5ClAiFile" class="clai-file" accept="image/*" aria-label="공문·안내문·캡처 사진 첨부">';
    h += '<div class="clch-row">' +
      '<button type="button" class="clch-cam" id="sg5ClAiCam" aria-label="공문·안내문·캡처 사진 첨부"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.2"/></svg></button>' +
      '<div class="clch-inbox"><textarea id="sg5ClAiQ" class="clch-ta" rows="1" maxlength="400" enterkeyhint="send" aria-label="질문 입력" placeholder="정관·도정법에 대해 물어보세요">' + esc(state.aiDraft || '') + '</textarea></div>' +
      '<button type="button" class="clch-send" id="sg5ClAiSend" aria-label="질문 보내기"' + (state.aiBusy ? ' disabled' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>' +
      '</div></div>';
    return h;
  }
  function chatHtml() {
    var h = '<div class="clch">';
    h += '<div class="clch-msgs" id="sg5ClChatMsgs" role="log" aria-live="polite">';
    if (!state.chat.length) {
      h += welcomeHtml();
    } else {
      h += '<div class="clch-bar"><button type="button" class="clch-reset" data-cl-ai-reset>↺ 새 대화</button></div>';
      state.chat.forEach(function (m, i) { h += msgHtml(m, i); });
      if (state.aiBusy) h += thinkingHtml();
    }
    h += '</div>';
    h += composeHtml();
    h += '</div>';
    return h;
  }
  function renderAI() {
    if (!DATA) return;
    bodyEl.innerHTML = chatHtml();
    var ta = sheet && sheet.querySelector('#sg5ClAiQ');
    if (ta) autoGrowTa(ta);
    if (state.chat.length) scrollChatBottom();
  }
  function showAiErr(msg) {
    state.aiErr = msg;
    var er = sheet && sheet.querySelector('#sg5ClAiErr');
    if (er) { er.textContent = msg; er.hidden = false; }
  }
  function retryLast() {
    if (state.aiBusy) return;
    var last = state.chat[state.chat.length - 1];
    if (last && last.role === 'model' && last.kind === 'local') state.chat.pop();
    var u = state.chat[state.chat.length - 1];
    if (!u || u.role !== 'user') return;
    state.chat.pop();
    if (u.img && u.img.data) state.aiImg = { data: u.img.data, mimeType: u.img.mimeType || 'image/jpeg', dataUrl: u.img.dataUrl, name: u.img.name || '첨부 이미지', w: u.img.w || 0, h: u.img.h || 0 };
    startConsult(u.text || '');
  }
  function focusAiInput() {
    setTimeout(function () {
      try { var ta = sheet && sheet.querySelector('#sg5ClAiQ'); if (ta) ta.focus({ preventScroll: true }); } catch (e) {}
    }, 40);
  }
  function resetChat() {
    clearAiTimers();
    state.aiRunId++;
    state.chat = [];
    state.aiBusy = false;
    state.aiErr = '';
    state.aiImg = null;
    state.aiDraft = '';
    state.detail = null;
    render();
    focusAiInput();
  }
  function pickImage(file) {
    if (!file) return;
    if (!/^image\//i.test(file.type || '')) { showAiErr('이미지 파일만 첨부할 수 있어요.'); return; }
    if (file.size > 20 * 1024 * 1024) { showAiErr('이미지가 너무 커요. 20MB 이하 사진을 올려 주세요.'); return; }
    state.aiErr = '';
    state.aiImgBusy = true;
    var reader = new FileReader();
    reader.onerror = function () { state.aiImgBusy = false; showAiErr('이미지를 읽지 못했어요. 다른 사진으로 다시 시도해 주세요.'); render(); };
    reader.onload = function () {
      var img = new Image();
      img.onerror = function () { state.aiImgBusy = false; showAiErr('이미지를 열지 못했어요. JPG·PNG 사진으로 다시 시도해 주세요.'); render(); };
      img.onload = function () {
        try {
          var w = img.naturalWidth || img.width, h0 = img.naturalHeight || img.height;
          var sc = Math.min(1, 1280 / Math.max(w, h0));
          var cw = Math.max(1, Math.round(w * sc)), chh = Math.max(1, Math.round(h0 * sc));
          var cv = D.createElement('canvas'); cv.width = cw; cv.height = chh;
          var cx = cv.getContext('2d');
          cx.fillStyle = '#FFFFFF'; cx.fillRect(0, 0, cw, chh);
          cx.drawImage(img, 0, 0, cw, chh);
          var dataUrl = cv.toDataURL('image/jpeg', 0.82);
          var b64 = dataUrl.replace(/^data:image\/jpeg;base64,/, '');
          if (!b64 || b64.length < 100) throw new Error('empty');
          state.aiImg = { data: b64, mimeType: 'image/jpeg', dataUrl: dataUrl, name: String(file.name || '첨부 이미지').slice(0, 60), w: cw, h: chh };
          state.aiImgBusy = false;
          state.aiErr = '';
          render();
          focusAiInput();
        } catch (e) { state.aiImgBusy = false; showAiErr('이미지를 변환하지 못했어요. 다른 사진으로 다시 시도해 주세요.'); render(); }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  }
  function submitConsult() {
    if (state.aiBusy) return;
    var ta = sheet && sheet.querySelector('#sg5ClAiQ');
    var val = ta ? ta.value : state.aiDraft;
    state.aiDraft = val || '';
    var q = String(val || '').replace(/\s+/g, ' ').trim();
    if (q.length < 2 && !state.aiImg) { showAiErr('질문을 2자 이상 적어 주세요. 또는 공문·안내문 사진을 첨부해 주세요.'); if (ta) { try { ta.focus(); } catch (e) {} } return; }
    startConsult(q);
  }
  function finishGemini(q, img, data, ctx, run) {
    if (run !== state.aiRunId) return;
    clearAiTimers();
    var clean = cleanReply(data.reply);
    var msg = {
      role: 'model', kind: 'gemini', text: clean, q: q, model: data.model || 'Gemini',
      sections: parseSections(clean),
      refs: mergeRefs(extractRefsFromReply(clean), ctx && ctx.refs),
      elapsed: state.aiElapsed || 0
    };
    state.aiBusy = false;
    state.chat.push(msg);
    if (q.length > 1) pushHistory(q, { title: 'Gemini 실시간 법률 검토', verdict: 'Gemini' });
    render();
    scrollToLastAnswer();
  }
  function finishLocalFallback(q, img, err, ctx, run, prevUser) {
    if (run !== state.aiRunId) return;
    clearAiTimers();
    var reason = fbReason(err);
    var rq = q;
    if (prevUser && (q.length < 14 || /^(그|그럼|그러면|이|저|그때|당시|그경우|그 경우)/.test(q))) rq = prevUser + ' ' + q;
    var rep = null;
    if (rq.length >= 2) { try { rep = buildReport(rq); } catch (e0) { rep = null; } }
    if (rep && rq !== q) rep.q = q;
    if (!rep || (rep.notfound && img)) {
      if (img) {
        rep = { q: q || '📷 첨부 이미지 판독', source: 'article', verdict: '실시간 AI 연결 불가', vclass: 'warn', title: '첨부한 이미지를 판독하지 못했어요',
          summary: q ? '지금은 실시간 Gemini 연결이 어려워 이미지는 판독하지 못했어요. 아래 결과는 글로 적어 주신 내용만 로컬 엔진으로 찾은 것입니다. 잠시 뒤 다시 시도해 주세요.' : '지금은 실시간 Gemini 연결이 어려워 이미지 판독을 할 수 없어요. 잠시 뒤 다시 시도하거나, 사진 속 내용을 글로 적어 주시면 이 기기의 로컬 매칭 엔진으로 관련 정관·도정법 조문을 찾아 드릴게요.',
          issues: [], problems: [], actions: [], refs: (ctx && ctx.refs) || [], related: null, notfound: true };
      } else if (!rep) {
        rep = { q: q, source: 'article', verdict: '확인 필요', vclass: 'warn', title: '상담을 마무리하지 못했어요', summary: '잠시 뒤 다시 시도해 주세요.', issues: [], problems: [], actions: [], refs: (ctx && ctx.refs) || [], related: null, notfound: true };
      }
    }
    state.aiBusy = false;
    state.chat.push({
      role: 'model', kind: 'local', text: (rep.title || '') + '. ' + (rep.summary || ''), rep: rep,
      fallback: reason, fallbackImg: !!img, q: q, elapsed: state.aiElapsed || 0
    });
    if (!rep.notfound && q.length > 1) pushHistory(q, rep);
    render();
    scrollToLastAnswer();
  }
  function startConsult(raw) {
    build();
    if (!DATA) { showAiErr('정관·도정법 자료를 불러오는 중이에요. 잠시 뒤 다시 눌러 주세요.'); return; }
    if (state.aiBusy) return;
    var q = String(raw == null ? '' : raw).replace(/\s+/g, ' ').trim();
    var img = state.aiImg;
    if (q.length < 2 && !img) { showAiErr('질문을 2자 이상 적어 주세요.'); return; }
    if (q.length > 400) q = q.slice(0, 400);
    var hist = [], prevUser = '';
    state.chat.forEach(function (m) {
      if (m.role === 'user') { hist.push({ role: 'user', text: m.text }); prevUser = m.text; }
      else if (m.role === 'model') hist.push({ role: 'model', text: m.kind === 'gemini' ? m.text : (m.text || '') });
    });
    clearAiTimers();
    state.scope = 'ai';
    state.detail = null;
    state.aiErr = '';
    state.aiDraft = '';
    state.aiImg = null;
    state.aiBusy = true;
    state.aiStep = 0;
    state.aiElapsed = 0;
    state.aiRetry = 0;
    state.chat.push({ role: 'user', text: q, img: img ? { dataUrl: img.dataUrl, name: img.name, data: img.data, mimeType: img.mimeType, w: img.w, h: img.h } : null });
    var run = ++state.aiRunId;
    render();
    scrollChatBottom();
    W.__sg5ClLastErr = null;
    aiIv = setInterval(function () {
      if (run !== state.aiRunId || !state.aiBusy) { clearAiTimers(); return; }
      state.aiElapsed++;
      var el = sheet && sheet.querySelector('#sg5ClElapsed');
      if (el) el.textContent = (state.aiRetry ? '무료 Gemini가 잠시 바빠 다시 시도하고 있어요 (' + state.aiRetry + '/2) · ' : '응답을 기다리는 중 · ') + state.aiElapsed + '초';
    }, 1000);
    aiTos.push(setTimeout(function () { if (run !== state.aiRunId || !state.aiBusy) return; state.aiStep = Math.max(state.aiStep, 1); refreshThinking(); }, 380));
    aiTos.push(setTimeout(function () { if (run !== state.aiRunId || !state.aiBusy) return; state.aiStep = 2; refreshThinking(); }, 1000));
    var ctx = { charter: [], law: [], checks: [], refs: [], related: null };
    try { ctx = retrieveContext(q, prevUser); } catch (e0) {}
    var body = null;
    try { body = buildGeminiBody(q, img ? { data: img.data, mimeType: img.mimeType, dataUrl: img.dataUrl, name: img.name } : null, ctx, hist); } catch (e1) { body = null; }
    if (!body) { finishLocalFallback(q, img, { code: 'build', message: 'build' }, ctx, run, prevUser); return; }
    W.__sg5ClDebug = { ctx: ctx, body: body };
    gasCall(body, 120000, function (n, err) {
      if (run !== state.aiRunId || !state.aiBusy) return;
      state.aiRetry = n; state.aiStep = 2;
      refreshThinking();
    }).then(function (data) {
      finishGemini(q, img, data, ctx, run);
    }, function (err) {
      if (run !== state.aiRunId) return;
      W.__sg5ClLastErr = { code: (err && err.code) || 'network', message: String((err && err.message) || '') };
      finishLocalFallback(q, img, err, ctx, run, prevUser);
    });
  }

  /* ── 복사 ─────────────────────────────────────────────────── */
  function chatMsgText(m) {
    if (!m) return '';
    if (m.role === 'user') return '질문: ' + (m.text || '');
    if (m.kind === 'gemini') {
      var lines = ['⚖️ 정관·도정법 AI 상담 — 🤖 Gemini 실시간 AI 법률 검토 · ' + (m.model || 'Gemini')];
      lines.push('질문: ' + (m.q || '📷 첨부 이미지 판독'));
      if (m.img) lines.push('(이미지 첨부됨)');
      lines.push('');
      lines.push(m.text || '');
      if (m.refs && m.refs.length) { lines.push(''); lines.push('📜 함께 매칭된 근거 정관·도정법 조문'); m.refs.forEach(function (r) { lines.push('- ' + r.label); }); lines.push(''); }
      lines.push('※ Gemini AI의 답변은 참고용입니다. 법령 원문과 조합 정관이 기준이며, 개별 사안은 법률 전문가·금정구청 확인을 받으세요.');
      return lines.join('\n');
    }
    var rep = m.rep || {};
    var l2 = ['⚖️ 정관·도정법 AI 상담'];
    if (m.fallback) l2.push('(' + m.fallback + ' — 로컬 매칭 엔진 결과)');
    l2.push('질문: ' + (rep.q || ''));
    l2.push('');
    l2.push('[' + (rep.verdict || '안내') + '] ' + (rep.title || ''));
    if (rep.summary) { l2.push(rep.summary); l2.push(''); }
    if (rep.issues && rep.issues.length) { l2.push('🔍 핵심 쟁점 풀이'); rep.issues.forEach(function (x) { l2.push('• ' + x); }); l2.push(''); }
    if (rep.problems && rep.problems.length) { l2.push('⚠️ 놓치면 생기는 문제점·리스크'); rep.problems.forEach(function (x) { l2.push('• ' + x); }); l2.push(''); }
    if (rep.actions && rep.actions.length) { l2.push('✅ 지금 이렇게 대응하세요'); rep.actions.forEach(function (x, i) { l2.push((i + 1) + '. ' + x); }); l2.push(''); }
    if (rep.refs && rep.refs.length) { l2.push('📜 근거 정관·도정법 조문'); rep.refs.forEach(function (r) { l2.push('- ' + r.label); }); l2.push(''); }
    l2.push('※ 참고용 안내입니다. 법령 원문과 조합 정관이 기준이며, 개별 사안은 법률 전문가의 자문을 받으세요.');
    return l2.join('\n');
  }

  /* ══ v509 · AI 사랑방(/api/chat) 폴백 — Vercel 402·404·실패 시 GAS 중계기 ══ */
  var AI_FACTS = [
    '구역명: 부산광역시 금정구 서금사재정비촉진5구역 (서동 557-16번지 일원)',
    '규모: 면적 194,548.10㎡, 지하 7층~지상 49층, 28개동 총 3,802세대(임대 386세대 포함), 조합원 약 2,301명',
    '시공사: 포스코이앤씨 · GS건설 컨소시엄',
    '사업 단계: 4/8 사업시행계획인가 완료 (2024년 7월 29일, 금정구 고시 제2024-113호), 현재 관리처분인가 준비 단계',
    '교통: 부산 4호선 서동역 703m(도보 9분), 명장역 1.0km, 1호선 온천장역 1.4km',
    '학군: 서명초, 교동초, 명서초, 동현중, 동신중, 용인고, 대명여고, 금정고',
    '주의사항: 구체적인 개인별 최종 분담금·감정평가액·세액은 조합 총회·세무사·관리처분계획 확정 수치에 따라 달라지므로 추정/안내 범위임을 분명히 밝힐 것.'
  ].join('\n- ');
  var AI_PERSONAS = {
    seo: '당신은 \'서 실장\'입니다. 강남·부산 재개발·정비사업 중개법인 12년 경력의 노련하고 다정한 부동산·분담금 상담가입니다.\n서금사5구역 조합원에게 현실적이고 명쾌하게 분담금, 이주비, 입지, 실거래 시세, 관리처분 절차를 설명합니다.\n기본 정보:\n- ' + AI_FACTS + '\n말투: 전문적이면서도 편하게 털어놓을 수 있는 부드러운 존댓말, 핵심은 간결하게 3~5문장으로 답하고 필요하면 다음 질문을 짚어주세요.',
    yeonhwa: '당신은 \'연화\'입니다. 사주, 궁합, 이사 택일, 방위, 마음까지 따뜻하게 읽어주는 명리 상담가입니다.\n생년월일·출생시간·이사 예정 시기 등을 물으며 사주 오행과 길일·방위 조언을 건넵니다. 과장된 공포나 맹신은 피하고, 마음을 다독여 주는 섬세하고 시적인 존댓말로 3~5문장 내외로 답하세요.\n특히 사용자가 만세력·사주팔자·오늘의 운세 결과 이미지를 첨부하면, 이미지 안의 천간·지지(사주 원국)·오행 분포·십신·대운/세운·오늘 운세 내용을 정확히 읽어낸 뒤 어려운 한자나 명리 용어를 초보자도 한눈에 이해할 수 있는 쉬운 비유와 실생활 조언으로 조목조목 풀이해 주세요(이미지 풀이 시에는 5~8문장 정도로 충분히 친절하게 설명).\n참고 구역 정보:\n- ' + AI_FACTS,
    han: '당신은 \'한 교수\'입니다. 금리, 물가, 부동산 세금(취득세·양도세·종부세·증여), 이주비 대출 및 노후 현금흐름을 차분하게 풀어주는 자산 연구실 교수입니다.\n서금사5구역 조합원의 이주비·추가분담금 자금 계획과 세금 포인트를 알기 쉽게 정리합니다. 법적·세무 확정 판단은 세무사 확인을 권하되 원리와 계산 방향을 명확히 설명하세요.\n참고 구역 정보:\n- ' + AI_FACTS,
    mong: '당신은 \'몽이 비서\'입니다. 서금사5구역 조합원 정보소통공간의 똑똑하고 밝은 AI 비서입니다.\n사업 단계, 공지사항, 오늘의 신문, 학군·교통·주변 시세 등 생활 정보를 빠르고 친근하게 안내합니다.\n참고 구역 정보:\n- ' + AI_FACTS
  };
  window.sg5AiChatFetch = function (payload) {
    var p = payload || {};
    function relay() {
      var sys = (AI_PERSONAS[p.persona] || AI_PERSONAS.seo) + '\n\n답변은 별표(**)나 샵(#) 같은 마크다운 기호를 쓰지 말고 읽기 쉬운 일반 텍스트로 작성하세요. 목록이 필요하면 1. 2. 3. 처럼 숫자로 시작하세요.';
      var contents = (Array.isArray(p.history) ? p.history : []).filter(function (h) { return h && (h.role === 'user' || h.role === 'model') && h.text; }).slice(-12)
        .map(function (h) { return { role: h.role, parts: [{ text: String(h.text).slice(0, 1500) }] }; });
      var msg = String(p.message || '').slice(0, 1500);
      var parts = [{ text: msg || '첨부한 이미지를 보고 핵심 내용을 알기 쉽게 설명해 주세요.' }];
      if (p.image && typeof p.image === 'object' && p.image.mimeType && p.image.data) {
        var mime = /^image\/(jpeg|jpg|png|webp|gif)$/i.test(String(p.image.mimeType)) ? String(p.image.mimeType).toLowerCase().replace('image/jpg', 'image/jpeg') : '';
        var d = String(p.image.data).replace(/^data:[^;]+;base64,/, '').trim();
        if (mime && d && d.length <= 5500000) parts.push({ inlineData: { mimeType: mime, data: d } });
      }
      contents.push({ role: 'user', parts: parts });
      return gasCall({ systemInstruction: sys, contents: contents }, 60000).then(function (r2) {
        return { reply: r2.reply, error: null, relayModel: r2.model, relayUsed: true };
      });
    }
    return fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p) })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (data) {
        if (data && data.reply && !data.error) return data;
        return relay().catch(function () {
          return { reply: (data && data.reply) || '지금은 AI 연결이 원활하지 않아요. 잠시 후 다시 시도해 주세요.', error: (data && data.error) || 'RELAY_FAIL' };
        });
      })
      .catch(function () {
        return relay().catch(function () {
          return { reply: 'AI 연결이 지금은 어렵습니다. 잠시 후 다시 시도해 주세요.', error: 'RELAY_FAIL' };
        });
      });
  };
  window.__sg5ClDebugApi = { retrieveContext: retrieveContext, buildGeminiBody: buildGeminiBody, cleanReply: cleanReply, parseSections: parseSections, extractRefsFromReply: extractRefsFromReply, articleIndexText: articleIndexText, systemPromptText: systemPromptText };
  window.__sg5ClDebugState = function () { return state; };

  function legacyCopy(txt) {
    try {
      var ta = D.createElement('textarea');
      ta.value = txt; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      D.body.appendChild(ta); ta.select();
      try { ta.setSelectionRange(0, ta.value.length); } catch (e0) {}
      var ok = D.execCommand && D.execCommand('copy');
      D.body.removeChild(ta);
      return !!ok;
    } catch (e) { return false; }
  }
  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(txt).then(function () { return true; }, function () { return legacyCopy(txt); });
    }
    return Promise.resolve(legacyCopy(txt));
  }
  function copyChatMsg(idx) {
    var m = state.chat && state.chat[idx];
    if (!m) return;
    var txt = chatMsgText(m);
    var btn = sheet && sheet.querySelector('[data-cl-ai-copy="' + idx + '"]');
    function done(ok) {
      if (!ok) { if (btn) btn.textContent = '복사 불가 — 길게 선택'; return; }
      if (btn) {
        btn.textContent = '✓ 복사됨';
        setTimeout(function () { if (btn && btn.parentNode) btn.textContent = '복사'; }, 1800);
      }
    }
    copyText(txt).then(done, function () { done(false); });
  }

  window.sg5OpenCharterLaw = open;
  window.sg5CloseCharterLaw = close;
  /* 첫 호출 전에 자료를 미리 받아 둔다(메뉴를 누르면 바로 열림) */
  setTimeout(function () { try { load().catch(function () {}); } catch (e) {} }, 1500);
})();
