/* ============================================================================
   v314 (2026-12-12) — `서금사5구역 커뮤니티` (사용자 요청 #15869 · #16310)

   바뀐 것
   · `사랑방·Q&A` 의 큰 입력 폼 → 깔끔한 피드 + 우하단 `+ 글쓰기` 버튼(작성 모달)
   · 익명(기기별 4자리) / 닉네임 선택, 소유주 인증 배지
   · 최신글 · 인기글 · 자유 · 질문 필터 + 키워드 검색
   · 카드: 좋아요 ♡ · 댓글 💬 · 공유 · 더보기(공유/신고/차단)
   · 글 상세: 댓글 + 대댓글(@닉네임) + 댓글 좋아요 + 입력창
   · 서버 저장: /api/qa (type=community) — Supabase qa_items 예약 닉네임(스키마 변경 없음)
   · 지난 사랑방 글(Apps Script)은 읽기 전용 카드로 함께 보여 준다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5Community) return;
  window.__sg5Community = 1;

  var D = document, W = window;
  var API = '/api/qa';
  var LEGACY_API = 'https://script.google.com/macros/s/AKfycbykghdtMtP18IjzlCkKX2qNNZH6DLgEjr4Hs8RhXcrSswK_bVDXsRWTaIfRS8-om7SN/exec';
  var K_ANON = 'sg5cm_anon', K_NICK = 'sg5cm_nick', K_IDENT = 'sg5cm_ident';
  var K_LIKED = 'sg5cm_liked', K_CLIKED = 'sg5cm_cliked', K_BLOCK = 'sg5cm_blocked', K_DRAFT = 'sg5cm_draft';
  var MAX_POSTS = 80;

  /* ── 0) 상태 ───────────────────────────────────────────────────────── */
  var S = {
    posts: [], comments: [], tab: 'new', q: '', busy: false, loaded: false, error: false, down: false,
    openId: null, repliesTo: null, photo: null, photoUrl: '', legacy: [], identity: null
  };

  /* ── 0-1) 스타일 ─────────────────────────────────────────────────── */
  (function injectCss() {
    var css = D.getElementById('sg5V314CommCss');
    if (!css) {
      css = D.createElement('style');
      css.id = 'sg5V314CommCss';
      (D.head || D.documentElement).appendChild(css);
    }
    css.textContent = [
      '#comments.sg5cm-sec{padding-bottom:6px}',
      '.sg5cm-bar{display:flex;flex-direction:column;gap:8px;margin:2px 0 11px}',
      '.sg5cm-tabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;-webkit-overflow-scrolling:touch;scrollbar-width:none}',
      '.sg5cm-tabs::-webkit-scrollbar{display:none}',
      '.sg5cm-tab{flex:0 0 auto;border:0;background:#F1F4F9;color:#4C5B70;font-family:inherit;font-size:12px;font-weight:800;',
      '  letter-spacing:-.03em;padding:7px 13px;border-radius:999px;cursor:pointer;transition:background .16s,color .16s}',
      '.sg5cm-tab.is-on{background:#16233A;color:#fff}',
      '.sg5cm-search{display:flex;align-items:center;gap:6px;background:#F5F7FB;border:1px solid #E3E9F2;border-radius:12px;padding:0 11px;height:38px;color:#7A8899}',
      '.sg5cm-search input{flex:1;min-width:0;border:0;background:transparent;font-family:inherit;font-size:13px;color:#16233A;outline:none}',
      '.sg5cm-search input::placeholder{color:#9AA7B8}',
      '.sg5cm-feed{display:flex;flex-direction:column;gap:10px}',
      '.sg5cm-card{background:#fff;border:1px solid #E8EDF4;border-radius:16px;padding:13px 13px 8px;',
      '  box-shadow:0 8px 20px -22px rgba(8,25,60,.85);cursor:pointer;-webkit-tap-highlight-color:transparent}',
      '.sg5cm-card:active{background:#FBFCFE}',
      '.sg5cm-head{display:flex;align-items:center;gap:8px;margin-bottom:8px}',
      '.sg5cm-av{flex:0 0 auto;width:34px;height:34px;border-radius:50%;background:#EDF3FB;color:#4C6B94;display:inline-flex;',
      '  align-items:center;justify-content:center;font-size:13px;font-weight:900;letter-spacing:-.04em}',
      '.sg5cm-av.is-owner{background:#E6F2FF;color:#0B5CD6}',
      '.sg5cm-av.is-legacy{background:#F2F4F7;color:#8A97A8}',
      '.sg5cm-who{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:1px;line-height:1.2}',
      '.sg5cm-who b{display:flex;align-items:center;gap:4px;font-size:12.5px;font-weight:900;color:#16233A;letter-spacing:-.03em;min-width:0}',
      '.sg5cm-who span{font-size:10.5px;font-weight:700;color:#8A97A8}',
      '.sg5cm-nick{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.sg5cm-badge{flex:0 0 auto;font-size:9.5px;font-weight:900;padding:1px 5px;border-radius:6px;background:#E6F2FF;color:#0B5CD6;letter-spacing:-.02em}',
      '.sg5cm-more{flex:0 0 auto;width:30px;height:30px;border:0;background:transparent;color:#8A97A8;border-radius:9px;',
      '  display:inline-flex;align-items:center;justify-content:center;cursor:pointer}',
      '.sg5cm-more:active{background:#F1F4F9}',
      '.sg5cm-t{margin:0 0 5px;font-size:14.5px;font-weight:900;letter-spacing:-.04em;color:#0F295C;line-height:1.35}',
      '.sg5cm-b{margin:0 0 6px;font-size:13px;font-weight:500;line-height:1.55;color:#3D4C60;letter-spacing:-.02em;',
      '  display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}',
      '.sg5cm-thumb{display:block;width:100%;max-height:180px;object-fit:cover;border-radius:12px;margin:2px 0 7px;background:#EEF2F7}',
      '.sg5cm-acts{display:flex;align-items:center;gap:4px;padding-top:5px;border-top:1px solid #F0F3F8;margin-top:2px}',
      '.sg5cm-act{display:inline-flex;align-items:center;gap:4px;border:0;background:transparent;color:#6C7C90;font-family:inherit;',
      '  font-size:11.5px;font-weight:800;padding:5px 8px 5px 4px;border-radius:9px;cursor:pointer}',
      '.sg5cm-act em{font-style:normal;font-variant-numeric:tabular-nums;letter-spacing:-.02em}',
      '.sg5cm-act.is-on{color:#E0457B}',
      '.sg5cm-act.is-static{cursor:default}',
      '.sg5cm-legacy{margin-left:auto;font-size:9.5px;font-weight:900;color:#9AA7B8;background:#F3F5F8;padding:2px 7px;border-radius:7px}',
      '.sg5cm-skel{height:104px;border-radius:16px;background:linear-gradient(100deg,#F2F5F9 30%,#FAFBFD 45%,#F2F5F9 60%);',
      '  background-size:220% 100%;animation:sg5cmShine 1.2s linear infinite}',
      '@keyframes sg5cmShine{from{background-position:140% 0}to{background-position:-40% 0}}',
      '.sg5cm-empty{display:flex;flex-direction:column;align-items:center;gap:5px;text-align:center;padding:26px 16px;border-radius:16px;background:#F7F9FC;border:1px dashed #DCE4EF}',
      '.sg5cm-empty b{font-size:13px;font-weight:900;color:#33445C;letter-spacing:-.03em}',
      '.sg5cm-empty span{font-size:11.5px;font-weight:700;color:#8A97A8;line-height:1.5}',
      '.sg5cm-retry{margin-top:6px;border:1px solid #CBD9EE;background:#fff;color:#0B5CD6;font-family:inherit;font-size:11.5px;font-weight:900;padding:7px 13px;border-radius:10px;cursor:pointer}',
      /* v525 — 온라인 저장소 연결 끊김(백업 정적 호스팅) 안내 배너·잠금 */
      '.sg5cm-down{display:flex;flex-direction:column;gap:5px;padding:12px 13px;border-radius:14px;border:1px solid #E6D3B4;background:#FFF8EC;color:#5C4320;font-size:11.5px;font-weight:700;line-height:1.5;letter-spacing:-.01em}',
      '.sg5cm-down b{display:block;font-size:12.5px;font-weight:900;color:#7A4A00;letter-spacing:-.02em}',
      '.sg5cm-down button{align-self:flex-start;min-height:36px;margin-top:2px;padding:0 12px;border:1px solid #D9C29B;border-radius:10px;background:#fff;color:#7A4A00;font-family:inherit;font-size:11.5px;font-weight:900;cursor:pointer}',
      /* v532 — 정적 환경 안내 바로가기 3개(Q&A · 자료실 · 오프라인 사랑방 안내) */
      '.sg5cm-down-links{display:flex;flex-wrap:wrap;gap:6px;margin-top:3px}',
      '.sg5cm-down .sg5cm-down-links button{align-self:auto;margin-top:0;min-height:44px;padding:0 13px;border-radius:999px}',
      ':root[data-theme="dark"] .sg5cm-down{background:#2A2113;border-color:#4A3A1F;color:#E8D6B4}',
      ':root[data-theme="dark"] .sg5cm-down b{color:#FFD08A}',
      ':root[data-theme="dark"] .sg5cm-down button{background:#1B160D;border-color:#5A4626;color:#FFD08A}',
      'body.sg5cm-offline .sg5cm-fab{display:none!important}',
      '.sg5cm-empty span b{font-weight:900;color:#33445C;display:inline}',
      ':root[data-theme="dark"] .sg5cm-empty b,:root[data-theme="dark"] .sg5cm-empty span b{color:#E6EFFA}',
      '.sg5cm-foot{margin:9px 2px 0;font-size:10.5px;font-weight:700;color:#9AA7B8;letter-spacing:-.02em}',
      '.sg5cm-note{margin:10px 2px;font-size:11.5px;font-weight:700;color:#8A97A8;line-height:1.5}',
      '.sg5cm-fab{position:fixed;right:14px;bottom:86px;z-index:70;display:none;align-items:center;gap:5px;height:46px;padding:0 18px 0 15px;',
      '  border:0;border-radius:999px;background:#3B6EF6;color:#fff;font-family:inherit;font-size:13.5px;font-weight:900;letter-spacing:-.03em;',
      '  cursor:pointer;box-shadow:0 12px 26px -12px rgba(30,80,220,.95),0 2px 6px rgba(10,30,80,.16)}',
      '.sg5cm-fab:active{transform:scale(.96)}',
      '.sg5cm-fab span{font-size:18px;font-weight:700;line-height:1;margin-top:-1px}',
      'body[data-rv-tab="lounge"] .sg5cm-fab{display:inline-flex}',
      'body.sg5cm-lock .sg5cm-fab{display:none!important}',
      '.sg5cm-sheet{position:fixed;inset:0;z-index:9500;display:none}',
      '.sg5cm-sheet.open{display:block}',
      '.sg5cm-bd{position:absolute;inset:0;background:rgba(9,17,30,.44);animation:sg5cmFade .18s ease both}',
      '@keyframes sg5cmFade{from{opacity:0}to{opacity:1}}',
      '.sg5cm-panel{position:absolute;left:0;right:0;bottom:0;max-height:92vh;display:flex;flex-direction:column;',
      '  background:#fff;border-radius:22px 22px 0 0;box-shadow:0 -18px 50px -20px rgba(2,12,30,.5);animation:sg5cmUp .24s cubic-bezier(.22,.7,.3,1) both;overflow:hidden}',
      '@keyframes sg5cmUp{from{transform:translateY(22px);opacity:.4}to{transform:none;opacity:1}}',
      '@media (min-width:720px){.sg5cm-panel{left:50%;right:auto;width:540px;transform:translateX(-50%);border-radius:22px;bottom:4vh;max-height:88vh}}',
      '.sg5cm-grab{display:flex;justify-content:center;padding:7px 0 2px}',
      '.sg5cm-grab i{display:block;width:38px;height:4px;border-radius:99px;background:#DCE3EC}',
      '.sg5cm-ph{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:2px 14px 8px;border-bottom:1px solid #F0F3F8}',
      '.sg5cm-ph b{font-size:13.5px;font-weight:900;letter-spacing:-.03em;color:#0F295C}',
      '.sg5cm-x{width:34px;height:34px;border:0;border-radius:10px;background:#F3F5F9;color:#5A6B82;font-size:14px;font-weight:900;cursor:pointer;font-family:inherit}',
      '.sg5cm-pb{flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 14px 18px;overscroll-behavior:contain}',
      '.sg5cm-pt{margin:2px 0 7px;font-size:17px;font-weight:900;letter-spacing:-.045em;color:#0F295C;line-height:1.35}',
      '.sg5cm-pbody{font-size:13.5px;font-weight:500;line-height:1.68;color:#33445C;letter-spacing:-.02em;word-break:break-word}',
      '.sg5cm-pimg{display:block;width:100%;border-radius:14px;margin:10px 0 4px;background:#EEF2F7}',
      '.sg5cm-pacts{display:flex;align-items:center;gap:6px;margin-top:10px;padding-top:8px;border-top:1px solid #F0F3F8}',
      '.sg5cm-post{padding-bottom:4px}',
      '.sg5cm-thread{margin-top:14px;border-top:1px solid #EDF1F7;padding-top:12px}',
      '.sg5cm-cheadline{display:flex;align-items:baseline;gap:7px;margin-bottom:6px}',
      '.sg5cm-cheadline b{font-size:12.5px;font-weight:900;color:#16233A;letter-spacing:-.03em}',
      '.sg5cm-cheadline b em{font-style:normal;color:#0B5CD6}',
      '.sg5cm-cheadline span{font-size:10px;font-weight:700;color:#9AA7B8}',
      '.sg5cm-cmt{padding:9px 0;border-bottom:1px solid #F3F6FA}',
      '.sg5cm-cmt.is-reply{margin:4px 0 0 14px;padding:9px 11px;background:#F6F8FB;border-radius:12px;border-bottom:0}',
      '.sg5cm-chead{display:flex;align-items:center;gap:6px;margin-bottom:3px;min-width:0}',
      '.sg5cm-chead .sg5cm-av{width:24px;height:24px;font-size:10px}',
      '.sg5cm-chead b{display:flex;align-items:center;gap:4px;font-size:11.5px;font-weight:900;color:#26374D;letter-spacing:-.03em;min-width:0}',
      '.sg5cm-chead span{font-size:10px;font-weight:700;color:#9AA7B8}',
      '.sg5cm-cmt p{margin:0 0 4px 30px;font-size:12.5px;font-weight:500;line-height:1.55;color:#3D4C60;word-break:break-word}',
      '.sg5cm-cmt.is-reply p{margin-left:0}',
      '.sg5cm-at{color:#0B5CD6;font-weight:900}',
      '.sg5cm-cacts{display:flex;align-items:center;gap:2px;margin-left:30px}',
      '.sg5cm-cmt.is-reply .sg5cm-cacts{margin-left:0}',
      '.sg5cm-cact{display:inline-flex;align-items:center;gap:4px;border:0;background:transparent;color:#8A97A8;font-family:inherit;font-size:10.5px;font-weight:800;padding:3px 7px 3px 3px;border-radius:8px;cursor:pointer}',
      '.sg5cm-cact svg{width:14px;height:14px}',
      '.sg5cm-cact.is-on{color:#E0457B}',
      '.sg5cm-cact em{font-style:normal;font-variant-numeric:tabular-nums}',
      '.sg5cm-composer{flex:0 0 auto;border-top:1px solid #EDF1F7;padding:8px 12px calc(10px + env(safe-area-inset-bottom,0px));background:#fff}',
      '.sg5cm-replying[hidden]{display:none}',
      '.sg5cm-replying{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 2px 6px;padding:4px 9px;border-radius:9px;background:#EDF4FF;color:#0B5CD6;font-size:10.5px;font-weight:900}',
      '.sg5cm-replying button{border:0;background:transparent;color:#0B5CD6;font-size:12px;font-weight:900;cursor:pointer}',
      '.sg5cm-crow{display:flex;align-items:center;gap:6px}',
      '.sg5cm-cid{flex:0 0 auto;max-width:74px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10px;font-weight:900;color:#6C7C90;background:#F2F5F9;padding:6px 7px;border-radius:8px}',
      '.sg5cm-cid.is-nick{background:#E6F2FF;color:#0B5CD6}',
      '.sg5cm-cinput{flex:1 1 auto;min-width:0;height:38px;border:1px solid #E3E9F2;border-radius:11px;background:#F8FAFD;padding:0 11px;font-family:inherit;font-size:12.5px;color:#16233A;outline:none}',
      '.sg5cm-cinput:focus{border-color:#A9C8F5;background:#fff}',
      '.sg5cm-csend{flex:0 0 auto;height:38px;padding:0 14px;border:0;border-radius:11px;background:#3B6EF6;color:#fff;font-family:inherit;font-size:12px;font-weight:900;cursor:pointer}',
      '.sg5cm-csend:disabled{opacity:.55}',
      '.sg5cm-panel.is-write .sg5cm-pb{padding-bottom:8px}',
      '.sg5cm-ident{display:flex;align-items:center;gap:8px;margin-bottom:9px;flex-wrap:wrap}',
      '.sg5cm-seg{display:inline-flex;padding:2px;border-radius:9px;background:#EEF2F8;gap:2px}',
      '.sg5cm-seg button{border:0;background:transparent;color:#5A6B82;font-family:inherit;font-size:11px;font-weight:900;padding:5px 10px;border-radius:7px;cursor:pointer}',
      '.sg5cm-seg button.is-on{background:#fff;color:#0B5CD6;box-shadow:0 1px 3px rgba(15,41,92,.16)}',
      '.sg5cm-nickin{flex:1 1 120px;min-width:0;height:34px;border:1px solid #E3E9F2;border-radius:9px;background:#F8FAFD;padding:0 10px;font-family:inherit;font-size:12px;color:#16233A;outline:none}',
      '.sg5cm-ownship{font-size:10px;font-weight:900;color:#0B5CD6;background:#E6F2FF;padding:3px 7px;border-radius:7px}',
      '.sg5cm-cats{display:flex;gap:6px;margin-bottom:9px}',
      '.sg5cm-cats button{border:1px solid #E3E9F2;background:#F8FAFD;color:#5A6B82;font-family:inherit;font-size:11px;font-weight:900;padding:5px 12px;border-radius:999px;cursor:pointer}',
      '.sg5cm-cats button.is-on{background:#16233A;border-color:#16233A;color:#fff}',
      '.sg5cm-fin{width:100%;height:42px;border:1px solid #E3E9F2;border-radius:11px;background:#F8FAFD;padding:0 12px;font-family:inherit;font-size:13px;font-weight:700;color:#16233A;outline:none;margin-bottom:8px}',
      '.sg5cm-ftext{width:100%;border:1px solid #E3E9F2;border-radius:11px;background:#F8FAFD;padding:10px 12px;font-family:inherit;font-size:13px;line-height:1.55;color:#16233A;outline:none;resize:vertical;min-height:120px}',
      '.sg5cm-fin:focus,.sg5cm-ftext:focus,.sg5cm-nickin:focus,.sg5cm-cinput:focus{border-color:#A9C8F5;background:#fff;outline:none;box-shadow:0 0 0 3px rgba(59,110,246,.13)}',
      '#sg5cmWrite .sg5cm-fin:focus,#sg5cmWrite .sg5cm-ftext:focus,#sg5cmWrite .sg5cm-nickin:focus,#sg5cmSheet .sg5cm-cinput:focus{outline:0!important;border-color:#9EC2F2!important;background:#fff!important;box-shadow:0 0 0 3px rgba(59,110,246,.12)!important}',
      '.sg5cm-frow{display:flex;align-items:center;gap:8px;margin-top:8px;flex-wrap:wrap}',
      '.sg5cm-file{display:inline-flex;align-items:center;gap:5px;border:1px dashed #C9D6E8;border-radius:10px;padding:7px 11px;font-size:11.5px;font-weight:800;color:#4C6B94;cursor:pointer;background:#F8FAFD}',
      '.sg5cm-filein{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}',
      '.sg5cm-fnote{font-size:10px;font-weight:700;color:#9AA7B8}',
      '.sg5cm-preview{position:relative;width:92px;height:92px;border-radius:12px;overflow:hidden;margin-top:8px;background:#EEF2F7}',
      '.sg5cm-preview img{width:100%;height:100%;object-fit:cover;display:block}',
      '.sg5cm-preview button{position:absolute;right:3px;top:3px;width:20px;height:20px;border:0;border-radius:50%;background:rgba(12,22,38,.7);color:#fff;font-size:10px;font-weight:900;cursor:pointer}',
      '.sg5cm-fmsg{margin:7px 1px 0;min-height:14px;font-size:11px;font-weight:800;color:#C0392B}',
      '.sg5cm-pfoot{flex:0 0 auto;display:flex;gap:8px;padding:8px 12px calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid #EDF1F7;background:#fff}',
      '.sg5cm-ghost{flex:0 0 90px;height:44px;border:1px solid #DFE6EF;border-radius:13px;background:#fff;color:#5A6B82;font-family:inherit;font-size:13px;font-weight:900;cursor:pointer}',
      '.sg5cm-submit{flex:1 1 auto;height:44px;border:0;border-radius:13px;background:#3B6EF6;color:#fff;font-family:inherit;font-size:14px;font-weight:900;cursor:pointer}',
      '.sg5cm-submit:disabled{opacity:.6}',
      '.sg5cm-menu{position:fixed;z-index:9600;width:176px;padding:5px;border-radius:14px;background:#fff;',
      '  box-shadow:0 18px 44px -18px rgba(2,12,30,.55),0 2px 8px rgba(10,25,50,.12);border:1px solid #EDF1F7;animation:sg5cmFade .12s ease both}',
      '.sg5cm-menu button{display:flex;align-items:center;gap:8px;width:100%;border:0;background:transparent;text-align:left;',
      '  font-family:inherit;font-size:12.5px;font-weight:800;color:#26374D;padding:10px 10px;border-radius:9px;cursor:pointer}',
      '.sg5cm-menu button:active{background:#F3F6FA}',
      '.sg5cm-menu button.is-warn{color:#D0453B}',
      '.sg5cm-toast{position:fixed;left:50%;bottom:128px;transform:translate(-50%,10px);z-index:9700;max-width:86vw;padding:9px 14px;border-radius:12px;',
      '  background:rgba(15,25,42,.94);color:#fff;font-size:12px;font-weight:800;letter-spacing:-.02em;line-height:1.45;text-align:center;',
      '  opacity:0;pointer-events:none;transition:opacity .18s,transform .18s}',
      '.sg5cm-toast.is-on{opacity:1;transform:translate(-50%,0)}',
      ':root[data-theme="dark"] .sg5cm-card{background:#141E2C;border-color:#233246;box-shadow:none}',
      ':root[data-theme="dark"] .sg5cm-t,:root[data-theme="dark"] .sg5cm-pt{color:#E6EFFA}',
      ':root[data-theme="dark"] .sg5cm-b,:root[data-theme="dark"] .sg5cm-pbody,:root[data-theme="dark"] .sg5cm-cmt p{color:#B8C7D9}',
      ':root[data-theme="dark"] .sg5cm-tab{background:#1C2838;color:#A7B7CA}',
      ':root[data-theme="dark"] .sg5cm-tab.is-on{background:#3B6EF6;color:#fff}',
      ':root[data-theme="dark"] .sg5cm-search,:root[data-theme="dark"] .sg5cm-fin,:root[data-theme="dark"] .sg5cm-ftext,:root[data-theme="dark"] .sg5cm-cinput{background:#16212F;border-color:#26374B;color:#E6EFFA}',
      ':root[data-theme="dark"] .sg5cm-panel{background:#101A26}',
      ':root[data-theme="dark"] .sg5cm-ph,:root[data-theme="dark"] .sg5cm-thread,:root[data-theme="dark"] .sg5cm-composer,:root[data-theme="dark"] .sg5cm-pfoot{border-color:#223044}',
      ':root[data-theme="dark"] .sg5cm-ph b{color:#E6EFFA}',
      ':root[data-theme="dark"] .sg5cm-cmt.is-reply{background:#182433}',
      ':root[data-theme="dark"] .sg5cm-who b,:root[data-theme="dark"] .sg5cm-chead b{color:#DDE8F5}',
      ':root[data-theme="dark"] .sg5cm-menu{background:#141E2C;border-color:#233246}',
      ':root[data-theme="dark"] .sg5cm-menu button{color:#D7E3F1}',
      ':root[data-theme="dark"] .sg5cm-empty{background:#141E2C;border-color:#2A3A4E}',
      ':root[data-theme="dark"] .sg5cm-legacy{background:rgba(255,255,255,.08);color:#C4CEDB}',
      ':root[data-theme="dark"] .sg5cm-av.is-legacy{background:#2A3648;color:#9FB2C8}',
      '@media (prefers-reduced-motion:reduce){.sg5cm-panel,.sg5cm-bd,.sg5cm-menu{animation:none}.sg5cm-skel{animation:none}}'
    ].join('\n');
  })();

  function $(id) { return D.getElementById(id); }
  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function readJSON(key, dflt) {
    try { var v = JSON.parse(localStorage.getItem(key) || 'null'); return v == null ? dflt : v; } catch (e) { return dflt; }
  }
  function writeJSON(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }

  /* ── 1) 익명 4자리 · 닉네임 ────────────────────────────────────────── */
  function anonId() {
    var v = '';
    try { v = localStorage.getItem(K_ANON) || ''; } catch (e) {}
    if (!/^[0-9a-z]{4}$/.test(v)) {
      var b = new Uint8Array(2);
      try { (W.crypto || W.msCrypto).getRandomValues(b); } catch (e) { b[0] = Math.floor(Math.random() * 256); b[1] = Math.floor(Math.random() * 256); }
      v = ('0' + b[0].toString(16)).slice(-2) + ('0' + b[1].toString(16)).slice(-2);
      v = v.slice(0, 4);
      try { localStorage.setItem(K_ANON, v); } catch (e) {}
    }
    return v;
  }
  function identity() {
    if (S.identity) return S.identity;
    var id = anonId();
    var anon = true;
    try { anon = (localStorage.getItem(K_IDENT) || 'anon') !== 'nick'; } catch (e) {}
    var nick = '';
    try { nick = localStorage.getItem(K_NICK) || ''; } catch (e) {}
    S.identity = { anon: anon, nick: nick, anonId: id, label: '익명 ' + id };
    return S.identity;
  }
  function setIdentity(anon, nick) {
    var it = identity();
    it.anon = !!anon;
    if (!anon) it.nick = String(nick || '').trim().slice(0, 20);
    try {
      localStorage.setItem(K_IDENT, it.anon ? 'anon' : 'nick');
      if (!it.anon) localStorage.setItem(K_NICK, it.nick);
    } catch (e) {}
  }
  function displayNick(p) {
    if (!p) return '조합원';
    if (p.nick) return p.nick;
    return '익명 ' + (p.anonId || '0000').slice(0, 4);
  }

  /* ── 2) 시간 ───────────────────────────────────────────────────────── */
  function parseDate(s) {
    if (!s) return null;
    var t = String(s).trim();
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(t)) t = t.replace(' ', 'T') + ':00+09:00';
    var d = new Date(t);
    return isNaN(d.getTime()) ? null : d;
  }
  function timeAgo(s) {
    var d = parseDate(s);
    if (!d) return '';
    var diff = Date.now() - d.getTime();
    if (diff < 0) diff = 0;
    var m = Math.floor(diff / 60000);
    if (m < 1) return '방금';
    if (m < 60) return m + '분 전';
    var h = Math.floor(m / 60);
    if (h < 24) return h + '시간 전';
    var dd = Math.floor(h / 24);
    if (dd < 7) return dd + '일 전';
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
  }

  /* ── 3) 서버 ───────────────────────────────────────────────────────── */
  function httpErr(r) {
    var e = new Error('http_' + r.status);
    e.status = r.status;
    return e;
  }
  function apiGet(qs) {
    return fetch(API + qs, { cache: 'no-store', headers: { Accept: 'application/json' } })
      .then(function (r) {
        /* v525 — GitHub Pages 백업 호스팅은 /api 가 없어 404 HTML 을 준다.
           r.json() 실패로 뭉개지 말고 상태 코드를 남겨 ‘연결 끊김’과 ‘빈 목록’을 가른다. */
        if (!r.ok) throw httpErr(r);
        return r.json();
      });
  }
  function apiPost(payload) {
    var headers = { 'Content-Type': 'application/json' };
    var tok = '';
    try { tok = (W.sg5AuthToken && W.sg5AuthToken()) || ''; } catch (e) {}
    if (tok) headers.Authorization = 'Bearer ' + tok;
    return fetch(API, { method: 'POST', headers: headers, body: JSON.stringify(payload) })
      .then(function (r) { if (!r.ok) throw httpErr(r); return r.json(); });
  }

  function load() {
    S.busy = true;
    if (!S.loaded) renderFeed();
    return apiGet('?type=community&t=' + Date.now()).then(function (d) {
      if (!d || !d.ok) throw new Error((d && d.error) || 'load_failed');
      S.posts = (d.posts || []).filter(function (p) { return p && !p.hidden; });
      S.comments = (d.comments || []).filter(function (c) { return c && !c.hidden; });
      S.loaded = true;
      S.error = false;
      S.down = false;
      S.busy = false;
      renderFeed();
      syncHome();
      var openId = S.openId;
      if (openId) renderDetail();
      return d;
    })['catch'](function () {
      S.busy = false;
      S.error = true;
      /* v525 — 실패 확정: 온라인 저장소 연결 끊김(백업 호스팅) 상태로 안내하고
         글쓰기·등록을 잠근다. 지난 사랑방 글(LEGACY_API)은 읽기 전용으로 계속 보여 준다. */
      S.down = true;
      renderFeed();
      throw new Error('load_failed');
    });
  }

  /* 지난 사랑방 글(읽기 전용) — 실패하면 조용히 건너뛴다 */
  function loadLegacy() {
    var ctrl = ('AbortController' in W) ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) { try { ctrl.abort(); } catch (e) {} } }, 7000);
    return fetch(LEGACY_API + '?action=get&t=' + Date.now(), ctrl ? { signal: ctrl.signal } : undefined)
      .then(function (r) { return r.json(); })
      .then(function (d) {
        clearTimeout(timer);
        var arr = (d && d.comments) || [];
        S.legacy = arr.map(function (c) {
          return {
            id: 'legacy-' + (c.id || Math.random().toString(36).slice(2)),
            legacy: true, title: '', body: String(c.content || ''), nick: String(c.nickname || '조합원'),
            anonId: '', owner: c.owner === 'approved', cat: '지난 글', likes: 0, reports: 0,
            created_at: c.created_at, img: c.img || ''
          };
        }).filter(function (p) { return p.body; });
        renderFeed();
        syncHome();
      })['catch'](function () { clearTimeout(timer); });
  }

  function syncHome() {
    try {
      if (typeof W.phFeedRender === 'function') W.phFeedRender();
    } catch (e) {}
  }

  /* ── 4) 목록 만들기 ────────────────────────────────────────────────── */
  function blocked() { return readJSON(K_BLOCK, []); }
  function isBlocked(p) {
    var n = displayNick(p);
    return blocked().indexOf(n) !== -1;
  }
  function commentCount(id) {
    var n = 0;
    for (var i = 0; i < S.comments.length; i++) if (S.comments[i].post === id) n++;
    return n;
  }
  function hotScore(p) { return (Number(p.likes) || 0) * 3 + commentCount(p.id) * 2; }
  function allPosts() {
    var list = S.posts.concat(S.legacy);
    return list.filter(function (p) { return !isBlocked(p); });
  }
  function visiblePosts() {
    var list = allPosts();
    var q = norm(S.q).toLowerCase();
    if (S.tab === '자유' || S.tab === '질문') {
      list = list.filter(function (p) { return p.cat === S.tab; });
    }
    if (q) {
      list = list.filter(function (p) {
        return (p.title + ' ' + p.body + ' ' + displayNick(p)).toLowerCase().indexOf(q) !== -1;
      });
    }
    if (S.tab === 'hot') {
      list = list.slice().sort(function (a, b) { return hotScore(b) - hotScore(a) || (parseDate(b.created_at) || 0) - (parseDate(a.created_at) || 0); });
    } else {
      list = list.slice().sort(function (a, b) { return (parseDate(b.created_at) || 0) - (parseDate(a.created_at) || 0); });
    }
    return list;
  }
  function findPost(id) {
    var all = allPosts();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  /* ── 5) 피드 렌더 ──────────────────────────────────────────────────── */
  var ICO = {
    heart: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.2s-7.3-4.4-9.1-8.4C1.4 8.4 3.3 5.4 6.4 5.4c2 0 3.4 1.1 4.2 2.3.5.7.9 1.3 1.4 1.3s.9-.6 1.4-1.3c.8-1.2 2.2-2.3 4.2-2.3 3.1 0 5 3 3.5 6.4-1.8 4-9.1 8.4-9.1 8.4Z"/></svg>',
    heartFill: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 20.2s-7.3-4.4-9.1-8.4C1.4 8.4 3.3 5.4 6.4 5.4c2 0 3.4 1.1 4.2 2.3.5.7.9 1.3 1.4 1.3s.9-.6 1.4-1.3c.8-1.2 2.2-2.3 4.2-2.3 3.1 0 5 3 3.5 6.4-1.8 4-9.1 8.4-9.1 8.4Z"/></svg>',
    cmt: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.6c0 4.1-4 7.4-9 7.4-1 0-2-.1-2.9-.4L4 20.4l1.3-3.5C3.9 15.6 3 13.7 3 11.6 3 7.5 7 4.2 12 4.2s9 3.3 9 7.4Z"/></svg>',
    share: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.8 15.7 6.4M8.3 13.2l7.4 4.4"/></svg>',
    more: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.2 4.2"/></svg>',
    cam: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8.5h3l1.4-2h7.2L17 8.5h3V19H4Z"/><circle cx="12" cy="13.4" r="3.1"/></svg>'
  };

  var PERSON_ICO = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8.4" r="3.3"/><path d="M5.4 19.3c1.3-3 3.7-4.6 6.6-4.6s5.3 1.6 6.6 4.6"/></svg>';
  function avatarHTML(p) {
    var inner = p.owner ? '✓' : PERSON_ICO;
    return '<span class="sg5cm-av' + (p.owner ? ' is-owner' : '') + (p.legacy ? ' is-legacy' : '') + '" aria-hidden="true">' + inner + '</span>';
  }

  function cardHTML(p) {
    var n = commentCount(p.id);
    var liked = readJSON(K_LIKED, []).indexOf(p.id) !== -1;
    var title = p.title ? '<h3 class="sg5cm-t">' + esc(p.title) + '</h3>' : '';
    var body = p.body || '';
    var short = body.length > 140 ? body.slice(0, 140) + '…' : body;
    var img = p.img ? '<img class="sg5cm-thumb" src="' + esc(p.img) + '" alt="글 사진" loading="lazy" decoding="async">' : '';
    var meta = timeAgo(p.created_at) + ' · ' + (p.legacy ? '지난 사랑방' : (p.cat === '질문' ? '질문' : '자유'));
    return '<article class="sg5cm-card" data-cm-post="' + esc(p.id) + '" tabindex="0">'
      + '<header class="sg5cm-head">'
      + avatarHTML(p)
      + '<div class="sg5cm-who"><b>' + nickHTML(p) + '</b><span>' + esc(meta) + '</span></div>'
      + '<button type="button" class="sg5cm-more" data-cm-more="' + esc(p.id) + '" aria-label="글 더보기 메뉴">' + ICO.more + '</button>'
      + '</header>'
      + title
      + '<p class="sg5cm-b">' + esc(short) + '</p>'
      + img
      + '<footer class="sg5cm-acts">'
      + (p.legacy ? ''
          : '<button type="button" class="sg5cm-act' + (liked ? ' is-on' : '') + '" data-cm-like="' + esc(p.id) + '" aria-pressed="' + (liked ? 'true' : 'false') + '" aria-label="좋아요">' + (liked ? ICO.heartFill : ICO.heart) + '<em data-cm-likes>' + (Number(p.likes) || 0) + '</em></button>'
            + '<button type="button" class="sg5cm-act" data-cm-open="' + esc(p.id) + '" aria-label="댓글 보기">' + ICO.cmt + '<em>' + n + '</em></button>')
      + '<button type="button" class="sg5cm-act" data-cm-share="' + esc(p.id) + '" aria-label="공유">' + ICO.share + '</button>'
      + (p.legacy ? '<span class="sg5cm-legacy">지난 사랑방 글 · 읽기 전용</span>' : '')
      + '</footer></article>';
  }

  /* 닉네임 + 배지 */
  function nickHTML(p) {
    var h = '<span class="sg5cm-nick">' + esc(displayNick(p)) + '</span>';
    if (p.owner) h += '<span class="sg5cm-badge is-owner">✓ 소유주</span>';
    return h;
  }

  function offlineBanner() {
    return '<div class="sg5cm-down" role="status"><b>온라인 저장소 연결이 끊겼습니다</b>'
      + '<span>지금은 백업(정적) 호스팅으로 열려 있어 새 글과 댓글을 저장할 수 없습니다. 지난 사랑방 글은 아래에 읽기 전용으로 보여 드립니다. 연결이 되면 글쓰기가 다시 열립니다.</span>'
      + '<div class="sg5cm-down-links">'
      + '<button type="button" data-sg5cm-go="qa">Q&amp;A</button>'
      + '<button type="button" data-sg5cm-go="archive">자료실</button>'
      + '<button type="button" data-sg5cm-go="lounge">오프라인 사랑방 안내</button>'
      + '</div>'
      + '<button type="button" data-cm-retry>연결 다시 시도</button></div>';
  }

  /* v532 — 정적 환경 안내의 바로가기 3개: Q&A 질문함 · 자료실 · 오프라인 사랑방(약도) */
  function goShortcut(kind) {
    if (kind === 'qa') {
      var qb = D.querySelector('.sg5-uni-t[data-sg5uni="lounge-qa"]') || D.querySelector('#pane-lounge [data-subtab="lng-qa"]');
      if (qb) qb.click();
      return;
    }
    if (kind === 'archive') {
      var ab = D.querySelector('.sg5-uni-t[data-sg5uni="docs-archive"]') || D.querySelector('#pane-docs [data-subtab="archive"]');
      if (ab) ab.click();
      return;
    }
    if (kind === 'lounge') {
      var lg = $('lounge');
      if (typeof W.rvGoSection === 'function') { try { W.rvGoSection('lounge'); return; } catch (e) {} }
      if (lg) lg.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function renderFeed() {
    var root = $('sg5cmFeed');
    if (!root) return;
    try {
      D.body.classList.toggle('sg5cm-offline', !!(S.down && S.error));
      var sec0 = $('comments'); if (sec0) sec0.classList.toggle('is-offline', !!(S.down && S.error));
    } catch (e0) {}
    if (!S.loaded && S.busy) {
      root.innerHTML = '<div class="sg5cm-skel"></div><div class="sg5cm-skel"></div><div class="sg5cm-skel"></div>';
      var f0 = $('sg5cmFoot'); if (f0) f0.textContent = '커뮤니티 글을 불러오는 중…';
      return;
    }
    if (S.error && !S.loaded) {
      /* v525 — ‘불러오지 못했습니다 / 다시 불러오기’ 무한 루프 대신:
         연결 끊김 안내 배너 + 지난 사랑방 글(LEGACY_API) 읽기 전용 표시.
         글쓰기 FAB·‘첫 글 쓰기’·등록은 잠긴다(body.sg5cm-offline .sg5cm-fab{display:none}). */
      var leg = visiblePosts();
      var h = offlineBanner();
      if (leg.length) {
        h += leg.map(cardHTML).join('');
      } else if (S.q) {
        h += '<div class="sg5cm-empty"><b>검색 결과 없음</b><span>“' + esc(S.q) + '”에 맞는 지난 사랑방 글이 없습니다.</span></div>';
      } else if (S.tab === '자유' || S.tab === '질문') {
        h += '<div class="sg5cm-empty"><b>' + esc(S.tab) + ' 글은 지금 불러올 수 없습니다</b><span>지난 사랑방 글은 <b>최신글</b> 탭에서 읽기 전용으로 볼 수 있습니다.</span></div>';
      } else {
        h += '<div class="sg5cm-empty"><b>온라인 저장소에 연결되지 않았습니다</b><span>연결되면 이 자리에 새 글과 댓글이 표시됩니다.</span></div>';
      }
      root.innerHTML = h;
      var f1 = $('sg5cmFoot');
      if (f1) f1.textContent = leg.length ? ('지난 사랑방 글 ' + leg.length + '건 · 읽기 전용') : '';
      return;
    }
    var list = visiblePosts();
    if (!list.length) {
      var msg = S.q ? ('“' + esc(S.q) + '” 검색 결과가 없습니다.') : '아직 글이 없습니다. 첫 글을 남겨 보세요.';
      root.innerHTML = '<div class="sg5cm-empty"><b>' + (S.q ? '검색 결과 없음' : '아직 글이 없습니다') + '</b>'
        + '<span>' + msg + '</span>'
        + (S.q ? '' : '<button type="button" class="sg5cm-retry" data-cm-write>+ 첫 글 쓰기</button>') + '</div>';
      var f2 = $('sg5cmFoot'); if (f2) f2.textContent = S.posts.length ? '' : '첫 글을 남기면 이 자리에 바로 표시됩니다.';
      return;
    }
    root.innerHTML = list.map(cardHTML).join('');
    var foot = $('sg5cmFoot');
    if (foot) {
      foot.textContent = (S.q ? '검색 ' + list.length + '건' : '글 ' + list.length + '건')
        + (S.legacy.length ? ' · 지난 사랑방 글 ' + S.legacy.length + '건 포함' : '')
        + ' · 광고·비방 글은 예고 없이 삭제됩니다';
    }
  }

  /* ── 6) 글 상세 (댓글·대댓글) ─────────────────────────────────────── */
  function sheetEl() {
    var el = $('sg5cmSheet');
    if (el) return el;
    el = D.createElement('div');
    el.id = 'sg5cmSheet';
    el.className = 'sg5cm-sheet';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', '커뮤니티 글');
    el.innerHTML = '<div class="sg5cm-bd" data-cm-close></div>'
      + '<div class="sg5cm-panel" role="document">'
      + '<div class="sg5cm-grab" aria-hidden="true"><i></i></div>'
      + '<div class="sg5cm-ph"><b id="sg5cmSheetTitle">서금사5구역 커뮤니티</b>'
      + '<button type="button" class="sg5cm-x" data-cm-close aria-label="닫기">✕</button></div>'
      + '<div class="sg5cm-pb" id="sg5cmSheetBody"></div>'
      + '<div class="sg5cm-composer" id="sg5cmComposer">'
      + '<div class="sg5cm-replying" id="sg5cmReplying" hidden><span></span><button type="button" data-cm-cancel-reply aria-label="답글 취소">✕</button></div>'
      + '<div class="sg5cm-crow">'
      + '<span class="sg5cm-cid" id="sg5cmComposerId">익명 0000</span>'
      + '<input class="sg5cm-cinput" id="sg5cmComment" type="text" maxlength="300" placeholder="댓글을 작성하세요…" aria-label="댓글 내용" autocomplete="off">'
      + '<button type="button" class="sg5cm-csend" id="sg5cmSend">등록</button>'
      + '</div></div></div>';
    D.body.appendChild(el);
    return el;
  }

  function commentTree(postId) {
    var list = S.comments.filter(function (c) { return c.post === postId && !isBlocked(c); });
    var tops = [], byId = {};
    list.forEach(function (c) { byId[c.id] = c; c.__kids = []; });
    list.slice().sort(function (a, b) { return (parseDate(a.created_at) || 0) - (parseDate(b.created_at) || 0); }).forEach(function (c) {
      if (c.parent && byId[c.parent]) byId[c.parent].__kids.push(c);
      else tops.push(c);
    });
    return tops;
  }

  function commentHTML(c, isReply) {
    var liked = readJSON(K_CLIKED, []).indexOf(c.id) !== -1;
    var p = c.parent ? S.comments.filter(function (x) { return x.id === c.parent; })[0] : null;
    var at = (isReply && p) ? '<span class="sg5cm-at">@' + esc(displayNick(p)) + '</span> ' : '';
    return '<div class="sg5cm-cmt' + (isReply ? ' is-reply' : '') + '" data-cm-cmt="' + esc(c.id) + '">'
      + '<div class="sg5cm-chead">' + avatarHTML(c) + '<b>' + nickHTML(c) + '</b><span>' + esc(timeAgo(c.created_at)) + '</span></div>'
      + '<p>' + at + esc(c.body).replace(/\n/g, '<br>') + '</p>'
      + '<div class="sg5cm-cacts">'
      + '<button type="button" class="sg5cm-cact" data-cm-reply="' + esc(c.id) + '">답글달기</button>'
      + '<button type="button" class="sg5cm-cact' + (liked ? ' is-on' : '') + '" data-cm-clike="' + esc(c.id) + '" aria-label="댓글 좋아요">' + (liked ? ICO.heartFill : ICO.heart) + '<em>' + (Number(c.likes) || 0) + '</em></button>'
      + '</div></div>';
  }

  function renderDetail() {
    var p = findPost(S.openId);
    if (!p) { closeSheet(); return; }
    var el = sheetEl();
    var body = $('sg5cmSheetBody');
    if (!body) return;
    var total = commentCount(p.id);
    var liked = readJSON(K_LIKED, []).indexOf(p.id) !== -1;
    var head = '<article class="sg5cm-post">'
      + '<header class="sg5cm-head">' + avatarHTML(p)
      + '<div class="sg5cm-who"><b>' + nickHTML(p) + '</b><span>' + esc(timeAgo(p.created_at)) + ' · ' + esc(p.legacy ? '지난 사랑방' : (p.cat === '질문' ? '질문' : '자유')) + '</span></div>'
      + '<button type="button" class="sg5cm-more" data-cm-more="' + esc(p.id) + '" aria-label="글 더보기 메뉴">' + ICO.more + '</button></header>'
      + (p.title ? '<h2 class="sg5cm-pt">' + esc(p.title) + '</h2>' : '')
      + '<div class="sg5cm-pbody">' + esc(p.body || '').replace(/\n/g, '<br>') + '</div>'
      + (p.img ? '<img class="sg5cm-pimg" src="' + esc(p.img) + '" alt="글 사진" loading="lazy">' : '')
      + '<div class="sg5cm-pacts">'
      + (p.legacy ? '<span class="sg5cm-legacy" style="margin:0">지난 사랑방 글 · 읽기 전용</span>'
          : '<button type="button" class="sg5cm-act' + (liked ? ' is-on' : '') + '" data-cm-like="' + esc(p.id) + '" aria-pressed="' + (liked ? 'true' : 'false') + '">' + (liked ? ICO.heartFill : ICO.heart) + '<em>' + (Number(p.likes) || 0) + '</em></button>'
            + '<span class="sg5cm-act is-static">' + ICO.cmt + '<em>' + total + '</em></span>')
      + '<button type="button" class="sg5cm-act" data-cm-share="' + esc(p.id) + '">' + ICO.share + '</button>'
      + '</div></article>';

    var chtml = '';
    if (p.legacy) {
      chtml = '<p class="sg5cm-note">지난 사랑방에 남긴 글입니다. 새 글과 댓글은 위 글쓰기·댓글로 이어집니다.</p>';
    } else {
      var tree = commentTree(p.id);
      chtml = '<div class="sg5cm-cheadline"><b>댓글 <em>' + total + '</em></b><span>서로 존중하는 말로 남겨 주세요</span></div>';
      if (!tree.length) {
        chtml += '<p class="sg5cm-note">첫 댓글을 남겨 보세요.</p>';
      } else {
        chtml += tree.map(function (c) {
          return commentHTML(c, false) + c.__kids.map(function (k) { return commentHTML(k, true); }).join('');
        }).join('');
      }
    }
    body.innerHTML = head + '<div class="sg5cm-thread">' + chtml + '</div>';
    var composer = $('sg5cmComposer');
    if (composer) {
      composer.hidden = !!p.legacy;
      var cid = $('sg5cmComposerId');
      if (cid) {
        var it = identity();
        cid.textContent = it.anon ? ('익명 ' + it.anonId) : it.nick;
        cid.classList.toggle('is-nick', !it.anon);
      }
    }
    el.classList.add('open');
    D.body.classList.add('sg5cm-lock');
    body.scrollTop = 0;
  }

  function openPost(id, opts) {
    if (!S.openId) { try { S.prevUrl = location.pathname + location.search + (location.hash || ''); } catch (e) { S.prevUrl = ''; } }
    S.openId = id;
    S.repliesTo = null;
    var rbar0 = $('sg5cmReplying');
    if (rbar0) rbar0.hidden = true;
    renderDetail();
    if (opts && opts.push !== false) {
      try { history.replaceState(null, '', location.pathname + location.search + '#c=' + encodeURIComponent(id)); } catch (e) {}
    }
  }
  function closeSheet() {
    var el = $('sg5cmSheet');
    if (el) el.classList.remove('open');
    S.openId = null;
    S.repliesTo = null;
    D.body.classList.remove('sg5cm-lock');
    try { history.replaceState(null, '', S.prevUrl || (location.pathname + location.search)); } catch (e) {}
    S.prevUrl = '';
  }
  window.sg5CommunityOpen = function (id) {
    if (!S.loaded) { load().then(function () { openPost(id); })['catch'](function () {}); return; }
    openPost(id);
  };

  /* ── 7) 좋아요 · 신고 · 차단 · 공유 ───────────────────────────────── */
  function toggleLike(id) {
    var p = findPost(id);
    if (!p || p.legacy) return;
    var liked = readJSON(K_LIKED, []);
    var on = liked.indexOf(id) === -1;
    if (on) liked.push(id);
    else liked = liked.filter(function (x) { return x !== id; });
    writeJSON(K_LIKED, liked);
    p.likes = Math.max(0, (Number(p.likes) || 0) + (on ? 1 : -1));
    renderFeed();
    if (S.openId === id) renderDetail();
    apiPost({ action: 'community-like', id: id, down: !on })['catch'](function () {});
  }
  function toggleCommentLike(id) {
    var c = null;
    for (var i = 0; i < S.comments.length; i++) if (S.comments[i].id === id) { c = S.comments[i]; break; }
    if (!c) return;
    var liked = readJSON(K_CLIKED, []);
    var on = liked.indexOf(id) === -1;
    if (on) liked.push(id);
    else liked = liked.filter(function (x) { return x !== id; });
    writeJSON(K_CLIKED, liked);
    c.likes = Math.max(0, (Number(c.likes) || 0) + (on ? 1 : -1));
    renderDetail();
    apiPost({ action: 'community-like', id: id, comment: true, down: !on })['catch'](function () {});
  }
  function reportPost(id) {
    if (!W.confirm('이 글을 운영진에게 신고할까요?\n신고가 3건 모이면 목록에서 가려집니다.')) return;
    apiPost({ action: 'community-report', id: id }).then(function (d) {
      if (!d || !d.ok) throw new Error('fail');
      toast(d.hidden ? '신고가 접수되어 이 글은 가려집니다.' : '신고가 접수되었습니다. (' + (d.reports || 1) + '건)');
      if (d.hidden) {
        S.posts = S.posts.filter(function (p) { return p.id !== id; });
        if (S.openId === id) closeSheet();
        renderFeed();
      }
    })['catch'](function () { toast('신고를 접수하지 못했습니다. 잠시 뒤 다시 시도해 주세요.'); });
  }
  function blockAuthor(id) {
    var p = findPost(id);
    if (!p) return;
    var n = displayNick(p);
    if (!W.confirm('“' + n + '” 님의 글을 이 기기에서 숨길까요?\n차단은 이 기기에만 적용됩니다.')) return;
    var arr = blocked();
    if (arr.indexOf(n) === -1) arr.push(n);
    writeJSON(K_BLOCK, arr);
    if (S.openId === id) closeSheet();
    renderFeed();
    toast('“' + n + '” 님의 글을 숨겼습니다.');
  }
  function sharePost(id) {
    var p = findPost(id);
    if (!p) return;
    var url = location.origin + location.pathname + '#c=' + encodeURIComponent(id);
    /* v521 — 카톡 말풍선에는 주소만 */
    if (navigator.share) {
      navigator.share({ url: url })['catch'](function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { toast('글 주소를 복사했습니다.'); }, function () { toast('주소: ' + url); });
      return;
    }
    toast('주소: ' + url);
  }
  function toast(text) {
    var el = $('sg5cmToast');
    if (!el) {
      el = D.createElement('div');
      el.id = 'sg5cmToast';
      el.className = 'sg5cm-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      D.body.appendChild(el);
    }
    el.textContent = text;
    el.classList.add('is-on');
    clearTimeout(el.__t);
    el.__t = setTimeout(function () { el.classList.remove('is-on'); }, 2600);
  }

  /* ── 8) 더보기 메뉴 ───────────────────────────────────────────────── */
  function closeMenu() {
    var m = $('sg5cmMenu');
    if (m) m.remove();
  }
  function openMenu(id, anchor) {
    closeMenu();
    var p = findPost(id);
    if (!p) return;
    var m = D.createElement('div');
    m.id = 'sg5cmMenu';
    m.className = 'sg5cm-menu';
    m.setAttribute('role', 'menu');
    m.innerHTML = '<button type="button" role="menuitem" data-cm-menu="share">' + ICO.share + ' 공유</button>'
      + '<button type="button" role="menuitem" data-cm-menu="report" class="is-warn">신고하기</button>'
      + '<button type="button" role="menuitem" data-cm-menu="block" class="is-warn">' + esc(displayNick(p)) + ' 차단하기</button>';
    D.body.appendChild(m);
    var r = anchor ? anchor.getBoundingClientRect() : null;
    var w = 176;
    var left = r ? Math.min(W.innerWidth - w - 10, Math.max(10, r.right - w)) : (W.innerWidth - w) / 2;
    var top = r ? Math.min(W.innerHeight - 150, r.bottom + 6) : 100;
    m.style.left = left + 'px';
    m.style.top = top + 'px';
    m.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cm-menu]');
      if (!b) return;
      var act = b.getAttribute('data-cm-menu');
      closeMenu();
      if (act === 'share') sharePost(id);
      else if (act === 'report') reportPost(id);
      else if (act === 'block') blockAuthor(id);
    });
    setTimeout(function () {
      D.addEventListener('click', function onDoc(e) {
        if (!m.isConnected) { D.removeEventListener('click', onDoc); return; }
        if (!m.contains(e.target)) { closeMenu(); D.removeEventListener('click', onDoc); }
      });
    }, 0);
  }

  /* ── 9) 글쓰기 모달 ───────────────────────────────────────────────── */
  function writeEl() {
    var el = $('sg5cmWrite');
    if (el) return el;
    el = D.createElement('div');
    el.id = 'sg5cmWrite';
    el.className = 'sg5cm-sheet';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', '커뮤니티 글쓰기');
    el.innerHTML = '<div class="sg5cm-bd" data-cm-wclose></div>'
      + '<div class="sg5cm-panel is-write" role="document">'
      + '<div class="sg5cm-grab" aria-hidden="true"><i></i></div>'
      + '<div class="sg5cm-ph"><b>글쓰기</b><button type="button" class="sg5cm-x" data-cm-wclose aria-label="닫기">✕</button></div>'
      + '<div class="sg5cm-pb">'
      + '<div class="sg5cm-ident">'
      + '<div class="sg5cm-seg" role="group" aria-label="작성자 표시">'
      + '<button type="button" data-cm-ident="anon" class="is-on">익명</button>'
      + '<button type="button" data-cm-ident="nick">닉네임</button>'
      + '</div>'
      + '<input class="sg5cm-nickin" id="sg5cmNick" type="text" maxlength="20" placeholder="닉네임 (1~20자)" aria-label="닉네임" hidden>'
      + '<span class="sg5cm-ownship" id="sg5cmOwn" hidden>✓ 소유주 인증</span>'
      + '</div>'
      + '<div class="sg5cm-cats" role="group" aria-label="글 분류">'
      + '<button type="button" class="is-on" data-cm-cat="자유">자유</button>'
      + '<button type="button" data-cm-cat="질문">질문</button>'
      + '</div>'
      + '<input class="sg5cm-fin" id="sg5cmTitle" type="text" maxlength="60" placeholder="제목 (2~60자)" aria-label="제목">'
      + '<textarea class="sg5cm-ftext" id="sg5cmBody" maxlength="500" rows="6" placeholder="서금사5구역 사업 방향, 조합 운영, 궁금한 점을 자유롭게 남겨 주세요. (500자 이내)" aria-label="본문"></textarea>'
      + '<div class="sg5cm-frow">'
      + '<label class="sg5cm-file" for="sg5cmFile">' + ICO.cam + ' 사진 첨부 (선택 · 1장)</label>'
      + '<input class="sg5cm-filein" id="sg5cmFile" type="file" accept="image/*">'
      + '<span class="sg5cm-fnote" id="sg5cmFileNote"></span>'
      + '</div>'
      + '<div class="sg5cm-preview" id="sg5cmPreview" hidden><img id="sg5cmPreviewImg" alt="첨부 사진 미리보기"><button type="button" id="sg5cmPhotoDel" aria-label="사진 삭제">✕</button></div>'
      + '<p class="sg5cm-fmsg" id="sg5cmFMsg" role="status" aria-live="polite"></p>'
      + '</div>'
      + '<div class="sg5cm-pfoot"><button type="button" class="sg5cm-ghost" data-cm-wclose>취소</button>'
      + '<button type="button" class="sg5cm-submit" id="sg5cmSubmit">등록</button></div>'
      + '</div></div>';
    D.body.appendChild(el);
    bindWrite(el);
    return el;
  }

  function currentCat(el) {
    var b = el.querySelector('[data-cm-cat].is-on');
    return b ? b.getAttribute('data-cm-cat') : '자유';
  }

  function openWrite() {
    if (S.down) { toast('지금은 백업(정적) 화면이라 새 글을 저장할 수 없습니다. 연결되면 다시 열립니다.'); return; }
    var el = writeEl();
    var it = identity();
    var seg = el.querySelectorAll('[data-cm-ident]');
    for (var i = 0; i < seg.length; i++) {
      var on = seg[i].getAttribute('data-cm-ident') === (it.anon ? 'anon' : 'nick');
      seg[i].classList.toggle('is-on', on);
    }
    var nick = $('sg5cmNick');
    if (nick) { nick.hidden = it.anon; nick.value = it.nick || ''; }
    var own = $('sg5cmOwn');
    if (own) own.hidden = !(W.sg5OwnerApproved && W.sg5OwnerApproved());
    el.classList.add('open');
    D.body.classList.add('sg5cm-lock');
    setTimeout(function () { var t = $('sg5cmTitle'); if (t) t.focus({ preventScroll: true }); }, 260);
  }
  function closeWrite() {
    var el = $('sg5cmWrite');
    if (el) el.classList.remove('open');
    D.body.classList.remove('sg5cm-lock');
  }

  function bindWrite(el) {
    el.addEventListener('click', function (e) {
      if (e.target.closest('[data-cm-wclose]')) { closeWrite(); return; }
      var idb = e.target.closest('[data-cm-ident]');
      if (idb) {
        var mode = idb.getAttribute('data-cm-ident');
        var seg = el.querySelectorAll('[data-cm-ident]');
        for (var i = 0; i < seg.length; i++) seg[i].classList.toggle('is-on', seg[i] === idb);
        var nick = $('sg5cmNick');
        if (nick) {
          nick.hidden = mode !== 'nick';
          if (mode === 'nick') setTimeout(function () { nick.focus({ preventScroll: true }); }, 30);
        }
        return;
      }
      var cb = e.target.closest('[data-cm-cat]');
      if (cb) {
        var cats = el.querySelectorAll('[data-cm-cat]');
        for (var j = 0; j < cats.length; j++) cats[j].classList.toggle('is-on', cats[j] === cb);
        return;
      }
    });
    var fi = $('sg5cmFile');
    if (fi) fi.addEventListener('change', function () { handlePhoto(this.files && this.files[0]); this.value = ''; });
    var pd = $('sg5cmPhotoDel');
    if (pd) pd.addEventListener('click', function () { S.photo = null; S.photoUrl = ''; showPreview(); });
    var sub = $('sg5cmSubmit');
    if (sub) sub.addEventListener('click', submitPost);
  }

  function handlePhoto(file) {
    if (!file) return;
    if (!/^image\//.test(String(file.type || ''))) { fmsg('이미지 파일만 첨부할 수 있습니다.'); return; }
    var reader = new FileReader();
    reader.onload = function () {
      var im = new Image();
      im.onload = function () {
        var max = 1200;
        var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
        if (w > max || h > max) { var r = Math.min(max / w, max / h); w = Math.round(w * r); h = Math.round(h * r); }
        var cv = D.createElement('canvas');
        cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(im, 0, 0, w, h);
        S.photo = cv.toDataURL('image/jpeg', 0.82);
        S.photoUrl = '';
        showPreview();
        fmsg('');
      };
      im.onerror = function () { fmsg('사진을 읽지 못했습니다. 다른 사진으로 시도해 주세요.'); };
      im.src = String(reader.result);
    };
    reader.onerror = function () { fmsg('사진을 읽지 못했습니다. 다시 시도해 주세요.'); };
    reader.readAsDataURL(file);
  }
  function showPreview() {
    var wrap = $('sg5cmPreview'), img = $('sg5cmPreviewImg'), note = $('sg5cmFileNote');
    if (!wrap || !img) return;
    if (S.photo) {
      img.src = S.photo;
      wrap.hidden = false;
      if (note) note.textContent = Math.round((String(S.photo).length - 23) * 3 / 4 / 1024) + 'KB';
    } else {
      img.removeAttribute('src');
      wrap.hidden = true;
      if (note) note.textContent = '';
    }
  }
  function fmsg(t) { var m = $('sg5cmFMsg'); if (m) m.textContent = t || ''; }

  function uploadPhoto() {
    if (!S.photo) return Promise.resolve('');
    return fetch(LEGACY_API, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'upload_image', data: String(S.photo).slice(String(S.photo).indexOf(',') + 1) })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok || !d.url) throw new Error('upload_failed');
      return String(d.url);
    });
  }

  function submitPost() {
    if (S.down) { fmsg('온라인 저장소가 연결되지 않아 지금은 등록할 수 없습니다.'); return; }
    var title = norm($('sg5cmTitle') && $('sg5cmTitle').value);
    var body = ($('sg5cmBody') && $('sg5cmBody').value || '').trim();
    var wel = writeEl();
    var onBtn = wel.querySelector('[data-cm-ident].is-on');
    var anonMode = !onBtn || onBtn.getAttribute('data-cm-ident') !== 'nick';
    var it = identity();
    var nick = anonMode ? '' : norm($('sg5cmNick') && $('sg5cmNick').value);
    if (title.length < 2) return fmsg('제목을 2자 이상 적어 주세요.');
    if (body.length < 2) return fmsg('내용을 2자 이상 적어 주세요.');
    if (!anonMode && nick.length < 1) return fmsg('닉네임을 적어 주세요.');
    if (/(https?:\/\/|www\.)/i.test(title + ' ' + body)) return fmsg('링크가 들어간 글은 올릴 수 없습니다.');
    setIdentity(anonMode, nick);
    var btn = $('sg5cmSubmit');
    if (btn) { btn.disabled = true; btn.textContent = '등록 중…'; }
    fmsg(S.photo ? '사진을 올리는 중입니다…' : '등록 중입니다…');
    var photoMissed = false;
    uploadPhoto()['catch'](function () { photoMissed = !!S.photo; return ''; }).then(function (url) {
      return apiPost({
        action: 'community-post', title: title, body: body, cat: currentCat(wel),
        anon: anonMode, nick: nick, anonId: it.anonId, owner: !!(W.sg5OwnerApproved && W.sg5OwnerApproved()),
        img: url || ''
      });
    }).then(function (d) {
      if (!d || !d.ok) throw new Error((d && d.error) || 'fail');
      if (d.post) {
        d.post.likes = 0; d.post.reports = 0;
        S.posts.unshift(d.post);
      }
      S.photo = null; S.photoUrl = ''; showPreview();
      if ($('sg5cmTitle')) $('sg5cmTitle').value = '';
      if ($('sg5cmBody')) $('sg5cmBody').value = '';
      fmsg('');
      closeWrite();
      S.tab = 'new'; S.q = '';
      var si = $('sg5cmSearch'); if (si) si.value = '';
      var tabs = document.querySelectorAll('[data-cm-tab]');
      for (var i = 0; i < tabs.length; i++) {
        var on = tabs[i].getAttribute('data-cm-tab') === 'new';
        tabs[i].classList.toggle('is-on', on);
        tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
      }
      renderFeed();
      syncHome();
      toast(photoMissed ? '사진은 올리지 못해 글만 등록했습니다.' : '글이 등록되었습니다.');
      if (d.post) openPost(d.post.id);
    })['catch'](function (e) {
      var code = String((e && e.message) || '');
      if (e && (e.status === 404 || e.status === 502 || e.status === 503)) {
        /* v525 — 등록 도중 연결이 끊긴 것이 확인되면 글쓰기를 잠그고 배너를 띄운다 */
        S.down = true;
        if (!S.loaded) S.error = true;
        renderFeed();
        fmsg('온라인 저장소가 연결되지 않아 등록하지 못했습니다.');
        return;
      }
      var map = {
        duplicate_too_soon: '같은 제목의 글을 방금 올렸습니다. 잠시 뒤 다시 시도해 주세요.',
        link_not_allowed: '링크가 들어간 글은 올릴 수 없습니다.',
        title_too_short: '제목을 2자 이상 적어 주세요.',
        body_too_short: '내용을 2자 이상 적어 주세요.',
        reserved_nickname: '사용할 수 없는 닉네임입니다.'
      };
      fmsg(map[code] || '등록하지 못했습니다. 잠시 뒤 다시 시도해 주세요.');
    }).then(function () {
      if (btn) { btn.disabled = false; btn.textContent = '등록'; }
    });
  }

  /* ── 10) 댓글 달기 ────────────────────────────────────────────────── */
  function sendComment() {
    var p = findPost(S.openId);
    var input = $('sg5cmComment');
    if (!p || !input) return;
    var text = String(input.value || '').trim();
    if (!text) { input.focus(); return; }
    if (text.length > 300) return toast('댓글은 300자까지 쓸 수 있습니다.');
    if (/(https?:\/\/|www\.)/i.test(text)) return toast('링크가 들어간 댓글은 올릴 수 없습니다.');
    var it = identity();
    var btn = $('sg5cmSend');
    if (btn) { btn.disabled = true; btn.textContent = '…'; }
    apiPost({
      action: 'community-comment', post: p.id, parent: S.repliesTo || '',
      body: text, anon: it.anon, nick: it.anon ? '' : it.nick, anonId: it.anonId,
      owner: !!(W.sg5OwnerApproved && W.sg5OwnerApproved())
    }).then(function (d) {
      if (!d || !d.ok) throw new Error((d && d.error) || 'fail');
      if (d.comment) S.comments.push(d.comment);
      input.value = '';
      S.repliesTo = null;
      var rbar = $('sg5cmReplying');
      if (rbar) rbar.hidden = true;
      var cin = $('sg5cmComment');
      if (cin) cin.placeholder = '댓글을 작성하세요…';
      renderDetail();
      renderFeed();
      syncHome();
      setTimeout(function () {
        var b = $('sg5cmSheetBody');
        if (b) b.scrollTop = b.scrollHeight;
      }, 30);
    })['catch'](function (e) {
      var code = String((e && e.message) || '');
      toast(code === 'link_not_allowed' ? '링크가 들어간 댓글은 올릴 수 없습니다.' : '댓글을 등록하지 못했습니다. 잠시 뒤 다시 시도해 주세요.');
    }).then(function () {
      if (btn) { btn.disabled = false; btn.textContent = '등록'; }
    });
  }

  function startReply(cmtId) {
    var c = null;
    for (var i = 0; i < S.comments.length; i++) if (S.comments[i].id === cmtId) { c = S.comments[i]; break; }
    if (!c) return;
    S.repliesTo = cmtId;
    var bar = $('sg5cmReplying');
    if (bar) {
      bar.hidden = false;
      bar.querySelector('span').textContent = displayNick(c) + ' 님에게 답글';
    }
    var input = $('sg5cmComment');
    if (input) { input.placeholder = displayNick(c) + ' 님에게 답글…'; input.focus({ preventScroll: true }); }
  }

  /* ── 11) 이벤트 ───────────────────────────────────────────────────── */
  function bind() {
    var sec = $('comments');
    if (!sec) return;
    sec.addEventListener('click', function (e) {
      var t = e.target;
      var tab = t.closest('[data-cm-tab]');
      if (tab) {
        S.tab = tab.getAttribute('data-cm-tab') || 'new';
        var tabs = sec.querySelectorAll('[data-cm-tab]');
        for (var i = 0; i < tabs.length; i++) {
          var on = tabs[i] === tab;
          tabs[i].classList.toggle('is-on', on);
          tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
        }
        renderFeed();
        return;
      }
      var goBtn = t.closest('[data-sg5cm-go]');
      if (goBtn) { e.preventDefault(); goShortcut(goBtn.getAttribute('data-sg5cm-go')); return; }
      if (t.closest('[data-cm-retry]')) { load().then(function () {}, function () {}); return; }
      if (t.closest('[data-cm-write]')) { openWrite(); return; }
      if (t.closest('#sg5cmFab')) { openWrite(); return; }
      var more = t.closest('[data-cm-more]');
      if (more) { e.stopPropagation(); openMenu(more.getAttribute('data-cm-more'), more); return; }
      var like = t.closest('[data-cm-like]');
      if (like) { e.stopPropagation(); toggleLike(like.getAttribute('data-cm-like')); return; }
      var sh = t.closest('[data-cm-share]');
      if (sh) { e.stopPropagation(); sharePost(sh.getAttribute('data-cm-share')); return; }
      var op = t.closest('[data-cm-open]');
      if (op) { e.stopPropagation(); openPost(op.getAttribute('data-cm-open')); return; }
      var card = t.closest('[data-cm-post]');
      if (card) openPost(card.getAttribute('data-cm-post'));
    });
    sec.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var card = e.target.closest && e.target.closest('[data-cm-post]');
      if (card && e.target === card) { e.preventDefault(); openPost(card.getAttribute('data-cm-post')); }
    });
    var si = $('sg5cmSearch');
    if (si) {
      var tmr = 0;
      si.addEventListener('input', function () {
        clearTimeout(tmr);
        var v = si.value;
        tmr = setTimeout(function () { S.q = v; renderFeed(); }, 140);
      });
    }
    var fab = $('sg5cmFab');
    if (fab) fab.addEventListener('click', openWrite);

    /* 상세 시트 */
    var sheet = sheetEl();
    sheet.addEventListener('click', function (e) {
      if (e.target.closest('[data-cm-close]')) { closeSheet(); return; }
      var more = e.target.closest('[data-cm-more]');
      if (more) { openMenu(more.getAttribute('data-cm-more'), more); return; }
      var like = e.target.closest('[data-cm-like]');
      if (like) { toggleLike(like.getAttribute('data-cm-like')); return; }
      var sh = e.target.closest('[data-cm-share]');
      if (sh) { sharePost(sh.getAttribute('data-cm-share')); return; }
      var rp = e.target.closest('[data-cm-reply]');
      if (rp) { startReply(rp.getAttribute('data-cm-reply')); return; }
      if (e.target.closest('[data-cm-cancel-reply]')) {
        S.repliesTo = null;
        var bar = $('sg5cmReplying');
        if (bar) bar.hidden = true;
        var input = $('sg5cmComment');
        if (input) input.placeholder = '댓글을 작성하세요…';
        return;
      }
      var cl = e.target.closest('[data-cm-clike]');
      if (cl) { toggleCommentLike(cl.getAttribute('data-cm-clike')); return; }
    });
    var send = $('sg5cmSend');
    if (send) send.addEventListener('click', sendComment);
    var ci = $('sg5cmComment');
    if (ci) ci.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendComment(); }
    });

    D.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if ($('sg5cmMenu')) { closeMenu(); return; }
      if ($('sg5cmWrite') && $('sg5cmWrite').classList.contains('open')) { closeWrite(); return; }
      if (S.openId) closeSheet();
    });

    /* 뒤로가기로 상세 닫기 */
    W.addEventListener('hashchange', function () {
      var m = /#c=([^&]+)/.exec(location.hash || '');
      if (!m && S.openId) closeSheet();
      else if (m) window.sg5CommunityOpen(decodeURIComponent(m[1]));
    });
  }

  /* ── 12) 부팅 ─────────────────────────────────────────────────────── */
  function boot() {
    var sec = $('comments');
    if (!sec) return;
    anonId();
    bind();
    var first = load()['catch'](function () {});
    loadLegacy();
    var m = /#c=([^&]+)/.exec(location.hash || '');
    if (m) {
      var id = decodeURIComponent(m[1]);
      first.then(function () { if (findPost(id)) openPost(id, { push: false }); });
    }
    /* v373 · 하단 `소통` 탭은 화면 맨 위에서 연다.
       예전에는 누를 때마다 #comments 까지 스크롤해(약 200px) 화면 제목과
       `사랑방 ↔ 자료·투표` 전환이 잘린 채 열렸다. 커뮤니티 글은 바로 아래에서 시작한다. */
    /* 홈 실시간 피드가 커뮤니티 글을 쓸 수 있게 */
    W.sg5CommunityTop = function () { return allPosts().slice().sort(function (a, b) { return (parseDate(b.created_at) || 0) - (parseDate(a.created_at) || 0); }); };
    W.sg5CommunityAgo = timeAgo;
    W.sg5CommunityRefresh = function () { load().then(function () {}, function () {}); };
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
