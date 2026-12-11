/* ═══════════════════════════════════════════════════════════════════════════
   v220 · 마이페이지 iOS 위젯 그리드 (5안 오리지널 블루 · Bento)
   ───────────────────────────────────────────────────────────────────────────
   · 사용자가 고른 5안 시안대로 내 정보 모달을 Bento 위젯 그리드로 바꾼다.
     - 상단 헤더(소유주·아이디 소제목 + 마이페이지 + 닫기)
     - 1.25 : 1 두 열 — 예상 분담금(블루 그라데이션) / 내 권리가액 · 소유주 지번
     - 2×2 타일 — 서류 사진 보관함 · 찜한 공고·자료 · 참여 투표·의견 · 닉네임
     - 하단 와이드 — 계정 상태 + 관리(로그아웃·비밀번호 변경·회원 탈퇴·회원관리)
   · 마크업은 index.html(#sg5MyPageModal)에 있고, 이 파일은
     ① 시트 CSS 주입 ② 값 채우기 ③ 타일 동작 연결만 한다.
   · 기존 기능은 하나도 없애지 않는다:
     나만의 재개발 수첩(v199 시트) · 단톡방 1장 요약(v199) · 찜/투표(v199)
     · 서류 사진 보관함(v215) · 소유주 인증(index) · 닉네임 저장(index)
     · 회원관리/로그아웃(index) · 회원 탈퇴(v184)
   · 숫자 카운트업(v204)이 모달 안 숫자를 굴리지 않도록 큰 숫자에는
     data-sg5-numskip 을 달아 두었다(중간값이 목표값이 되는 오작동 방지).
   · 새 api/*.js 파일은 만들지 않는다(Vercel Hobby 함수 12개 제한).
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v220) return;
  window.__sg5v220 = 1;
  var V = 'v220';

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function setText(id, txt) { var el = $(id); if (el) el.textContent = txt; }

  /* ── MY BOX(내 권리가액·관심 평형) ─────────────────────────────────────── */
  var TYPES = {
    '450000000': '59타입(25평)', '627780000': '84타입(34평)', '740000000': '99타입(40평)',
    '860000000': '116타입(47평)', '940000000': '127타입(51평)',
    '780000000': '95T타입(38평)', '840000000': '103T타입(42평)'
  };
  function myBox() {
    try {
      var d = JSON.parse(localStorage.getItem('sg5_my_home_v1') || 'null');
      if (d && typeof d.right === 'number' && d.right > 0 && d.price) return d;
    } catch (e) {}
    return null;
  }
  function priceOf(box) {
    var p = Number(box && box.price) || 627780000;
    return p;
  }
  function eok(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    var e = Math.floor(n / 100000000), m = Math.round((n % 100000000) / 10000);
    if (e && m) return e + '억 ' + m.toLocaleString() + '만';
    if (e) return e + '억';
    return m.toLocaleString() + '만';
  }

  /* ═══════════════════════════════════════════════════════════════════════
     1. 스타일
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* ── 시트(모달 상자 초기화 + 배경 #F2F2F7) ── */
    'html:root #sg5MyPageModal{padding:14px 0 0;background:rgba(228,228,233,.94);',
    '  -webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);}',
    'html:root[data-theme="dark"] #sg5MyPageModal{background:rgba(4,4,6,.88);}',
    'html:root #sg5MyPageModal .sg5-auth-box.v220-mp{padding:0!important;background:transparent!important;',
    '  border:0!important;box-shadow:none!important;border-radius:0!important;',
    '  max-height:none!important;overflow:visible!important;}',
    '.v220-sheet{width:100%;max-width:440px;margin:0 auto;min-height:calc(100dvh - 14px);box-sizing:border-box;',
    '  background:#F2F2F7;color:#111114;border-radius:30px 30px 0 0;',
    '  padding:14px 26px calc(26px + env(safe-area-inset-bottom,0px));letter-spacing:-.02em;}',
    'html[data-theme="dark"] .v220-sheet{background:#111114;color:#F2F2F7;}',

    /* ── 헤더 ── */
    '.v220-hd{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;padding:2px 2px 12px;}',
    '.v220-hd-tx{min-width:0;flex:1 1 auto;}',
    '.v220-hd-sub{display:block;font-size:.7rem;font-weight:700;color:#8A8A93;letter-spacing:-.01em;',
    '  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '.v220-hd-sub .ok{color:#1FA34A;}',
    '.v220-hd-sub .wait{color:#C77A0A;}',
    '.v220-hd-sub .no{color:#D9483B;}',
    '.v220-hd-sub .sep{color:#A3A3AB;}',
    'html[data-theme="dark"] .v220-hd-sub{color:#96969E;}',
    'html[data-theme="dark"] .v220-hd-sub .sep{color:#86868E;}',
    '.v220-hd h3{margin:3px 0 0;font-size:1.3rem;font-weight:800;letter-spacing:-.045em;color:#111114;}',
    'html[data-theme="dark"] .v220-hd h3{color:#F5F5F7;}',
    '.v220-x{flex:0 0 30px;width:30px;height:30px;border-radius:999px;border:0;background:#E3E3E8;',
    '  color:#5F5F68;font-size:.8rem;line-height:1;display:grid;place-items:center;cursor:pointer;}',
    'html[data-theme="dark"] .v220-x{background:#2A2A30;color:#C9C9CF;}',

    /* ── Bento 그리드 ── */
    '.v220-bento{display:grid;grid-template-columns:1.25fr 1fr;gap:10px;}',
    '.v220-w{position:relative;display:flex;flex-direction:column;border:0;border-radius:18px;',
    '  background:#FFFFFF;color:#111114;text-align:left;font-family:inherit;letter-spacing:-.02em;',
    '  box-shadow:0 1px 1px rgba(16,24,40,.04),0 3px 8px rgba(16,24,40,.045);}',
    'html[data-theme="dark"] .v220-w{background:#1C1C20;color:#F2F2F7;box-shadow:none;}',

    /* 예상 분담금 · 블루 그라데이션 */
    '.v220-pay{grid-row:span 2;justify-content:flex-start;gap:0;padding:14px 15px 15px;',
    '  background:linear-gradient(145deg,#007AFF,#004EC4);color:#fff;',
    '  box-shadow:0 14px 26px -16px rgba(0,78,196,.75);}',
    'html[data-theme="dark"] .v220-pay{background:linear-gradient(145deg,#007AFF,#004EC4);}',
    '.v220-pay-h{display:flex;align-items:flex-start;justify-content:space-between;gap:6px;}',
    '.v220-pay-lb{font-size:.72rem;font-weight:700;color:rgba(255,255,255,.84);}',
    '.v220-share{flex:0 0 auto;display:inline-flex;align-items:center;gap:3px;padding:4px 9px;',
    '  border-radius:999px;border:1px solid rgba(255,255,255,.34);background:rgba(255,255,255,.18);',
    '  color:#fff;font-family:inherit;font-size:.62rem;font-weight:700;cursor:pointer;}',
    '.v220-share b{font-size:.68rem;font-weight:800;line-height:1;}',
    '.v220-pay-body{border:0;background:transparent;padding:0;margin-top:14px;text-align:left;font-family:inherit;',
    '  color:#fff;cursor:pointer;display:flex;flex-direction:column;flex:1 1 auto;width:100%;}',
    '.v220-pay-num{display:block;font-size:1.5rem;font-weight:800;letter-spacing:-.05em;line-height:1.14;',
    '  color:#fff;word-break:keep-all;-webkit-font-smoothing:antialiased;}',
    '.v220-pay-num.is-empty{font-size:1.02rem;letter-spacing:-.025em;}',
    '.v220-pay-note{display:block;margin-top:auto;font-size:.62rem;font-weight:600;color:rgba(255,255,255,.84);}',

    /* 내 권리가액 · 소유주 지번 */
    '.v220-side{justify-content:space-between;gap:4px;padding:14px 15px;}',
    '.v220-side-lb{display:block;font-size:.7rem;font-weight:700;color:#8A8A93;letter-spacing:-.01em;}',
    'html[data-theme="dark"] .v220-side-lb{color:#96969E;}',
    '.v220-side-val{display:block;margin-top:6px;font-size:1.06rem;font-weight:800;letter-spacing:-.04em;}',
    '.v220-own-val{display:block;margin-top:6px;font-size:.98rem;font-weight:800;letter-spacing:-.03em;color:#34C759;}',
    '.v220-own-val.is-none{color:#8A8A93;font-size:.86rem;}',
    'html[data-theme="dark"] .v220-own-val.is-none{color:#96969E;}',
    '.v220-own-val.is-wait{color:#C77A0A;font-size:.86rem;}',
    '.v220-own-val.is-no{color:#D9483B;font-size:.86rem;}',

    /* 2×2 타일 */
    '.v220-tiles{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:10px;}',
    '.v220-t{display:flex;flex-direction:column;border:0;border-radius:18px;background:#FFFFFF;color:#111114;',
    '  text-align:left;font-family:inherit;letter-spacing:-.02em;padding:12px 14px 13px;min-height:112px;',
    '  cursor:pointer;box-shadow:0 1px 1px rgba(16,24,40,.04),0 3px 8px rgba(16,24,40,.045);}',
    'html[data-theme="dark"] .v220-t{background:#1C1C20;color:#F2F2F7;box-shadow:none;}',
    '.v220-t-h{display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:26px;}',
    '.v220-t-ic{width:26px;height:26px;border-radius:9px;display:grid;place-items:center;',
    '  font-style:normal;line-height:1;}',
    '.v220-t-ic svg{width:16px;height:16px;display:block;}',
    '.v220-t-ic.ic-blue{background:#E7F1FF;color:#0A84FF;}',
    '.v220-t-ic.ic-amber{background:#FFF2E0;color:#FF9F0A;}',
    '.v220-t-ic.ic-violet{background:#F1EAFE;color:#AF52DE;}',
    '.v220-t-ic.ic-green{background:#E8F7EE;color:#FF9500;}',
    'html[data-theme="dark"] .v220-t-ic.ic-blue{background:rgba(0,122,255,.18);}',
    'html[data-theme="dark"] .v220-t-ic.ic-amber{background:rgba(255,159,10,.16);}',
    'html[data-theme="dark"] .v220-t-ic.ic-violet{background:rgba(175,82,222,.18);}',
    'html[data-theme="dark"] .v220-t-ic.ic-green{background:rgba(52,199,89,.16);}',
    '.v220-t-h em{font-style:normal;font-size:.72rem;font-weight:800;color:#111114;letter-spacing:-.02em;}',
    'html[data-theme="dark"] .v220-t-h em{color:#EDEDF0;}',
    '.v220-t-h em.is-act{color:#8A8A93;font-weight:700;}',
    '.v220-t b{display:block;margin-top:auto;padding-top:10px;font-size:.84rem;font-weight:800;letter-spacing:-.04em;}',
    '.v220-t-sub{display:block;margin-top:2px;font-size:.64rem;font-weight:600;color:#8A8A93;letter-spacing:-.01em;',
    '  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '.v220-t-sub.is-blue{color:#007AFF;font-weight:700;}',

    /* 계정 와이드 위젯 */
    '.v220-acct{grid-column:1/-1;flex-direction:row;align-items:center;justify-content:space-between;gap:10px;',
    '  padding:15px 14px;}',
    '.v220-acct-tx{min-width:0;}',
    '.v220-acct-t{font-size:.84rem;font-weight:800;letter-spacing:-.04em;}',
    '.v220-acct-s{margin-top:2px;font-size:.64rem;font-weight:600;color:#8A8A93;letter-spacing:-.01em;}',
    'html[data-theme="dark"] .v220-acct-s{color:#96969E;}',
    '.v220-admin{flex:0 0 auto;display:inline-flex;align-items:center;gap:2px;padding:7px 10px 7px 13px;',
    '  border-radius:999px;border:0;background:#E8F1FF;color:#007AFF;font-family:inherit;',
    '  font-size:.7rem;font-weight:800;cursor:pointer;letter-spacing:-.02em;}',
    '.v220-admin b{font-size:.86rem;font-weight:700;line-height:1;}',
    'html[data-theme="dark"] .v220-admin{background:rgba(0,122,255,.2);color:#6FB2FF;}',

    /* 관리 · 닉네임 패널 */
    '.v220-panel{margin-top:10px;border-radius:18px;background:#FFFFFF;padding:6px;display:flex;flex-direction:column;}',
    '.v220-panel[hidden]{display:none;}',
    'html[data-theme="dark"] .v220-panel{background:#1C1C20;}',
    '.v220-row{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;',
    '  padding:12px 10px;border:0;border-radius:12px;background:transparent;color:inherit;',
    '  font-family:inherit;font-size:.78rem;font-weight:700;text-align:left;cursor:pointer;letter-spacing:-.02em;}',
    '.v220-row b{color:#A3A3AB;font-weight:600;font-size:.9rem;line-height:1;}',
    '.v220-row:active{background:rgba(0,0,0,.05);}',
    '.v220-row.is-danger{color:#D9483B;}',
    'html[data-theme="dark"] .v220-row.is-danger{color:#FF6F62;}',
    '.v220-pw{padding:2px 10px 10px;display:flex;gap:6px;}',
    '.v220-pw[hidden]{display:none;}',
    '.v220-pw input{flex:1 1 auto;min-width:0;height:40px;border-radius:11px;border:1px solid rgba(148,163,184,.42);',
    '  background:transparent;color:inherit;font-family:inherit;font-size:.8rem;padding:0 11px;}',
    'html[data-theme="dark"] .v220-pw input{border-color:#33333A;}',
    '.v220-pw-go{flex:0 0 auto;height:40px;padding:0 13px;border-radius:11px;border:0;background:#007AFF;',
    '  color:#fff;font-family:inherit;font-size:.74rem;font-weight:800;cursor:pointer;}',
    '.v220-panel .sg5-auth-field{padding:4px 10px 0;margin-bottom:8px;}',
    '.v220-panel .sg5-auth-submit{margin:2px 10px 6px;width:auto;}',
    '#sg5MyPageModal .sg5-auth-msg{margin:10px 2px 0;}',

    /* 큰손 모드(21px) — 넘치지 않게 큰 숫자·값만 살짝 줄인다 */
    'html[data-bighand="1"] .v220-pay-num{font-size:1.24rem;}',
    'html[data-bighand="1"] .v220-pay-num.is-empty{font-size:.9rem;}',
    'html[data-bighand="1"] .v220-side-val{font-size:.96rem;}',
    'html[data-bighand="1"] .v220-own-val{font-size:.9rem;}',
    'html[data-bighand="1"] .v220-t b{font-size:.8rem;}',
    'html[data-bighand="1"] .v220-hd h3{font-size:1.16rem;}',
    'html[data-bighand="1"] .v220-t{min-height:112px;}',
    '@media (max-width:359px){.v220-sheet{padding-left:18px;padding-right:18px;}',
    '  .v220-pay-num{font-size:1.3rem;}.v220-side-val{font-size:.98rem;}}',
    '@media (prefers-reduced-motion: reduce){.v220-sheet{scroll-behavior:auto;}}'
  ];

  function injectCss() {
    var el = document.getElementById('sg5v220Css');
    if (!el) {
      el = document.createElement('style');
      el.id = 'sg5v220Css';
      (document.head || document.documentElement).appendChild(el);
    }
    var css = CSS.join('\n');
    if (el.textContent !== css) el.textContent = css;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     2. 값 채우기
     ═══════════════════════════════════════════════════════════════════════ */
  function myProfile() { try { return (window.sg5MyProfile && window.sg5MyProfile()) || null; } catch (e) { return null; } }
  function ownerStatus() { try { return (window.sg5OwnerStatus && window.sg5OwnerStatus()) || 'none'; } catch (e) { return 'none'; } }

  /* 헤더 소제목 — ✓ 서금사5 소유주 · 아이디(운영진) */
  function paintHeader() {
    var el = $('v220HdSub');
    if (!el) return;
    var p = myProfile() || {};
    var st = ownerStatus();
    var own = st === 'approved' ? '<span class="ok">✓ 서금사5 소유주</span>'
      : st === 'pending' ? '<span class="wait">소유주 인증 심사 중</span>'
        : st === 'rejected' ? '<span class="no">소유주 인증 반려</span>'
          : '<span>소유주 미인증</span>';
    var id = String(p.username || '').trim();
    var who = id ? '<span class="sep"> · ' + esc(id) + (p.role === 'admin' ? '(운영진)' : '') + '</span>' : '';
    el.innerHTML = own + who;
  }

  /* 예상 분담금 · 내 권리가액 */
  function paintPay() {
    var box = myBox();
    var lb = $('v220PayLb'), num = $('v220PayNum'), note = $('v220PayNote'), right = $('v220RightVal');
    if (!box) {
      if (lb) lb.textContent = '예상 분담금';
      if (num) { num.textContent = '설정하기 ›'; num.classList.add('is-empty'); }
      if (note) note.textContent = '권리가액·평형 30초 설정';
      if (right) right.textContent = '—';
      return;
    }
    var price = priceOf(box);
    var rightV = Math.max(0, Math.round(box.right));
    var pay = price - rightV;
    var refund = rightV - price;
    if (lb) lb.textContent = refund > 0 ? '예상 환급' : '예상 분담금';
    if (num) {
      num.textContent = eok(refund > 0 ? refund : pay) + ' 원';
      num.classList.remove('is-empty');
    }
    if (note) note.textContent = (TYPES[String(box.price)] || '내 평형') + ' 기준';
    if (right) right.textContent = eok(rightV) + ' 원';
  }

  /* 찜 · 참여 투표/의견 · 보관함 장수 · 닉네임 */
  function paintCounts() {
    var c = null;
    try { if (window.SG5V199 && window.SG5V199.counts) c = window.SG5V199.counts(); } catch (e) {}
    c = c || { bookmarks: 0, polls: 0, comments: 0 };
    setText('v220BmCount', c.bookmarks + '개');
    setText('v220VoteCount', (c.polls + (c.comments ? 1 : 0)) + '건');
    var n = 0;
    try { if (window.SG5V215 && window.SG5V215.vault && window.SG5V215.vault.count) n = window.SG5V215.vault.count(); } catch (e) {}
    setText('v215MpCount', String(n || 0));
    var nickEl = $('sg5MpNick');
    var nick = nickEl ? String(nickEl.value || '').trim() : '';
    setText('v220NickVal', nick || '닉네임 설정');
  }

  function render() {
    try { paintHeader(); } catch (e) {}
    try { paintPay(); } catch (e) {}
    try { paintCounts(); } catch (e) {}
  }

  /* 모달을 열 때마다 접힌 상태로 — 지난번에 열어 둔 패널·입력값이 남지 않게 */
  function resetPanels() {
    var m = $('v220ManagePanel'), n = $('v220NickPanel'), pw = $('v220PwBox'), btn = $('v220Manage');
    if (m) m.setAttribute('hidden', '');
    if (n) n.setAttribute('hidden', '');
    if (pw) pw.setAttribute('hidden', '');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    var inp = $('v220PwNew');
    if (inp) { try { inp.value = ''; } catch (e) {} }
    mpMsg('');
  }

  /* ═══════════════════════════════════════════════════════════════════════
     3. 동작 연결
     ═══════════════════════════════════════════════════════════════════════ */
  function closeMypage() {
    var mp = $('sg5MyPageModal');
    if (mp) mp.classList.remove('is-open');
  }
  function on(id, fn) {
    var el = $(id);
    if (!el || el.__v220) return;
    el.__v220 = 1;
    el.addEventListener('click', fn);
  }
  /* MY BOX 설정으로 이동(내 권리가액·예상 분담금 둘 다) */
  function goMyBox() {
    closeMypage();
    if (typeof window.sg5JumpTo === 'function') window.sg5JumpTo('rvMy');
    setTimeout(function () { try { if (window.rvEditMy) window.rvEditMy(); } catch (e) {} }, 340);
  }
  /* 단톡방 1장 요약 이미지 */
  function goShareCard() {
    closeMypage();
    /* v310 — 홈의 1장 요약 카드를 지웠다(#16031). 같은 이미지를 그 자리에서 띄운다. */
    if (typeof window.SG5ShareOne === 'function') { window.SG5ShareOne(); return; }
    if (typeof window.sg5JumpTo === 'function') window.sg5JumpTo('sg5ShareCard');
    setTimeout(function () {
      var b = $('v199ScShare');
      if (!b) return;
      b.classList.add('ph-flash');
      setTimeout(function () { b.classList.remove('ph-flash'); }, 1700);
    }, 560);
  }
  /* 나만의 재개발 수첩 시트 — 찜 / 참여 기록 위치로 */
  function openNoteAt(kind) {
    closeMypage();
    try { if (window.SG5V199 && window.SG5V199.openNotebook) window.SG5V199.openNotebook(); } catch (e) {}
    setTimeout(function () {
      var want = kind === 'vote' ? '참여' : '찜';
      var secs = document.querySelectorAll('#v199NoteSheetBody .v199-nb-sec');
      for (var i = 0; i < secs.length; i++) {
        var h = secs[i].querySelector('.v199-nb-sec-h b');
        if (h && h.textContent.indexOf(want) > -1) {
          try { secs[i].scrollIntoView({ block: 'start' }); } catch (e) {}
          break;
        }
      }
    }, 120);
  }
  /* 패널 열기/닫기 — 한 번에 하나만 */
  function togglePanel(which) {
    var manage = $('v220ManagePanel'), nick = $('v220NickPanel'), btn = $('v220Manage');
    var showM = which === 'manage' && manage && manage.hasAttribute('hidden');
    var showN = which === 'nick' && nick && nick.hasAttribute('hidden');
    if (manage) { if (showM) manage.removeAttribute('hidden'); else manage.setAttribute('hidden', ''); }
    if (nick) { if (showN) nick.removeAttribute('hidden'); else nick.setAttribute('hidden', ''); }
    if (btn) btn.setAttribute('aria-expanded', showM ? 'true' : 'false');
    if (showN) {
      var inp = $('sg5MpNick');
      if (inp) setTimeout(function () { try { inp.focus(); } catch (e) {} }, 40);
    }
    if (showM) setTimeout(function () { try { if (btn) btn.scrollIntoView({ block: 'nearest' }); } catch (e) {} }, 60);
  }
  function mpMsg(text, kind) {
    var el = $('sg5MpMsg');
    if (!el) return;
    if (!text) { el.className = 'sg5-auth-msg'; el.textContent = ''; return; }
    el.className = 'sg5-auth-msg ' + (kind === 'ok' ? 'is-ok' : (kind === 'info' ? 'is-info' : 'is-err'));
    el.textContent = text;
  }

  function bind() {
    on('v220Pay', goMyBox);
    on('v220Right', goMyBox);
    on('v220PayShare', goShareCard);
    on('v220Vault', function () {
      try { if (window.SG5V215 && window.SG5V215.openVault) window.SG5V215.openVault(); } catch (e) {}
    });
    on('v220Bookmarks', function () { openNoteAt('bookmark'); });
    on('v220Votes', function () { openNoteAt('vote'); });
    on('v220Nick', function () { togglePanel('nick'); });
    on('v220Manage', function () { togglePanel('manage'); });

    on('v220PwRow', function () {
      var box = $('v220PwBox');
      if (!box) return;
      if (box.hasAttribute('hidden')) box.removeAttribute('hidden');
      else box.setAttribute('hidden', '');
      var inp = $('v220PwNew');
      if (inp && !box.hasAttribute('hidden')) setTimeout(function () { try { inp.focus(); } catch (e) {} }, 40);
    });
    on('v220PwSave', async function () {
      var inp = $('v220PwNew');
      var pw = (inp && inp.value) || '';
      if (pw.length < 6) { mpMsg('비밀번호는 6자 이상이어야 합니다.', 'err'); return; }
      var r = null;
      try {
        r = await (window.sg5ChangePassword ? window.sg5ChangePassword(pw) : Promise.resolve({ ok: false, error: '지금은 바꿀 수 없습니다.' }));
      } catch (e) { r = { ok: false, error: (e && e.message) || '바꾸지 못했습니다.' }; }
      if (r && r.ok) {
        if (inp) inp.value = '';
        mpMsg('비밀번호를 바꿨습니다. 다음 로그인 때 새 비밀번호를 쓰세요.', 'ok');
      } else {
        mpMsg((r && r.error) || '바꾸지 못했습니다.', 'err');
      }
    });
    on('v220DelRow', function () {
      closeMypage();
      setTimeout(function () { try { if (window.sg5OpenDeleteSheet) window.sg5OpenDeleteSheet(); } catch (e) {} }, 80);
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     4. 실행
     ═══════════════════════════════════════════════════════════════════════ */
  function safe(n, fn) { try { fn(); } catch (e) { if (window.console && console.warn) console.warn('[v220] ' + n, e && e.message); } }

  function mount() {
    safe('css', injectCss);
    safe('bind', bind);
    safe('render', render);
    var mp = $('sg5MyPageModal');
    if (mp && !mp.__v220mo && window.MutationObserver) {
      mp.__v220mo = 1;
      new MutationObserver(function () {
        if (mp.classList.contains('is-open')) setTimeout(function () { safe('reset-open', resetPanels); safe('render-open', render); }, 70);
      }).observe(mp, { attributes: true, attributeFilter: ['class'] });
    }
  }

  function boot() {
    mount();
    [300, 900, 2000, 4000].forEach(function (ms) { setTimeout(mount, ms); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 60); });
  else setTimeout(boot, 60);

  window.sg5MpHeaderPaint = paintHeader;
  window.SG5V220 = {
    version: V,
    render: render,
    resetPanels: resetPanels,
    counts: paintCounts,
    open: function () { closeMypage(); goMyBox(); }
  };
})();
