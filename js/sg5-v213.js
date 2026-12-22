/* ═══════════════════════════════════════════════════════════════════════════
   v213 · 고도화 2차 배치 (4종)
   ───────────────────────────────────────────────────────────────────────────
   ⑤ 총회 모드 — 켜면 5개 큰 타일(안건 해설·서면결의서·약도·모의투표·내 분담금)만
      남기고, 그 5개 화면은 서비스워커(v213) 캐시로 인터넷 없이도 열린다.
   ⑥ 비교함 — 구역·평형을 최대 4개까지 담아 한 표로 세우고, 단톡방 공유 이미지 1장.
   ⑧ 구역 카드 덱 — 구역 상세 시트에서 좌우로 밀거나 ‹ 이전 / 다음 › 으로 옆 구역.
   ⑩ 리스트 스와이프 — 자료실·공지·뉴스 행을 왼쪽으로 밀면 ★ 저장·공유·읽음,
      오른쪽으로 밀면 ★ 저장/해제.

   · 새 api/*.js 파일은 만들지 않는다(Vercel Hobby 12개 제한).
   · v212(대형 타이틀·3줄 접기·시트 3단 스냅·이어서 하기)와 v192 상단바·v201 당겨서
     새로고침·큰손 모드·다크 리퀴드 글래스는 건드리지 않는다.
   · 모든 기능은 try/catch로 감싸 하나가 실패해도 나머지·기존 화면은 그대로 둔다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v213) return;
  window.__sg5v213 = 1;

  var V = 'v213';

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
  function txt(el) { return el ? String(el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()); }
  function haptic(kind) { try { if (window.sg5Haptic) window.sg5Haptic(kind || 'light'); } catch (e) {} }

  /* 공용 토스트 — v212 것이 있으면 그걸 빌려 쓴다 */
  var toastEl = null, toastT = 0, toastTap = null;
  function toast(msg, onTap) {
    var v212 = $('#sg5v212Toast');
    if (v212) {
      v212.textContent = msg;
      v212.classList.add('is-on');
      clearTimeout(toastT);
      toastT = setTimeout(function () { v212.classList.remove('is-on'); }, 2600);
      v212.onclick = onTap || null;
      v212.style.pointerEvents = onTap ? 'auto' : 'none';
      if (onTap) toastTap = onTap;
      return;
    }
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.id = 'sg5v213Toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    toastEl.onclick = onTap || null;
    toastEl.style.pointerEvents = onTap ? 'auto' : 'none';
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     0. 스타일
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* ── ⑤ 총회 모드 · 상단 고정 배지 ────────────────────────────────── */
    '.sg5-asm-bar{display:none;align-items:center;gap:8px;margin:6px -2px -2px;padding:7px 10px;',
    '  border-radius:13px;background:linear-gradient(135deg,rgba(15,41,92,.96),rgba(27,114,232,.92));',
    '  color:#fff;box-shadow:0 6px 16px rgba(9,28,66,.28);}',
    'body.sg5-assembly .sg5-asm-bar{display:flex;}',
    '.sg5-asm-bar>button{font-family:inherit;border:0;background:transparent;color:inherit;cursor:pointer;}',
    '.sg5-asm-bar-main{flex:1 1 auto;display:flex;align-items:center;gap:7px;min-width:0;',
    '  font-size:.68rem;font-weight:800;letter-spacing:-.02em;text-align:left;padding:1px 0;}',
    '.sg5-asm-bar-main b{font-weight:900;}',
    '.sg5-asm-bar-main i{font-style:normal;font-size:.66rem;font-weight:700;color:rgba(255,255,255,.78);',
    '  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.sg5-asm-bar-dot{flex:0 0 auto;width:7px;height:7px;border-radius:99px;background:#7CF7C6;',
    '  box-shadow:0 0 0 3px rgba(124,247,198,.22);}',
    '.sg5-asm-bar-x{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;padding:0 12px;border-radius:999px;background:rgba(255,255,255,.16);',
    '  font-size:.66rem;font-weight:900;letter-spacing:-.02em;}',
    '.sg5-asm-bar-x:active{background:rgba(255,255,255,.3);}',

    /* ── ⑤ 총회 모드 · 5타일 화면 ─────────────────────────────────────── */
    '#sg5AsmHome{position:fixed;inset:0;z-index:90;display:none;overflow-y:auto;',
    '  -webkit-overflow-scrolling:touch;overscroll-behavior:contain;',
    '  padding:calc(14px + env(safe-area-inset-top,0px)) 16px calc(var(--rv-tabbar-h,64px) + 26px);',
    '  background:radial-gradient(120% 60% at 50% -10%,#12305e 0%,#0a1c38 46%,#081426 100%);color:#fff;}',
    'body.sg5-asm-home #sg5AsmHome{display:block;}',
    'body.sg5-asm-home .rv-tabbar{z-index:95;}',
    'body.sg5-asm-home .to-top{opacity:0!important;pointer-events:none!important;}',
    '#sg5AsmHome>.asm-top,#sg5AsmHome>.asm-grid,#sg5AsmHome>.asm-note{max-width:620px;margin-left:auto;margin-right:auto;}',
    '#sg5AsmHome>.asm-top{margin-top:2px;}',
    '#sg5AsmHome>.asm-grid{margin-top:0;}',
    'body.sg5-asm-home{overflow:hidden;}',
    '#sg5AsmHome .asm-top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin:2px auto 16px;}',
    '#sg5AsmHome .asm-k{display:block;font-size:.67rem;font-weight:800;letter-spacing:.14em;color:rgba(170,206,255,.85);}',
    '#sg5AsmHome h1{margin:5px 0 0;font-size:clamp(24px,7vw,30px);font-weight:900;letter-spacing:-.045em;line-height:1.1;}',
    '#sg5AsmHome .asm-sub{margin:6px 0 0;font-size:.74rem;font-weight:600;line-height:1.5;color:rgba(214,230,255,.78);',
    '  letter-spacing:-.01em;word-break:keep-all;}',
    '#sg5AsmHome .asm-off{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;padding:0 16px;border-radius:999px;border:1px solid rgba(255,255,255,.28);',
    '  background:rgba(255,255,255,.1);color:#fff;font-family:inherit;font-size:.76rem;font-weight:900;cursor:pointer;}',
    '#sg5AsmHome .asm-off:active{transform:scale(.96);}',
    '#sg5AsmHome .asm-grid{display:grid;grid-template-columns:1fr 1fr;gap:11px;}',
    '#sg5AsmHome .asm-t{position:relative;display:flex;flex-direction:column;justify-content:space-between;gap:14px;',
    '  min-height:132px;padding:15px 14px 14px;border-radius:22px;border:1px solid rgba(255,255,255,.14);',
    '  background:linear-gradient(160deg,rgba(255,255,255,.15),rgba(255,255,255,.05));',
    '  box-shadow:0 10px 26px rgba(2,10,26,.30),inset 0 1px 0 rgba(255,255,255,.16);',
    '  color:#fff;font-family:inherit;text-align:left;cursor:pointer;overflow:hidden;',
    '  transition:transform 220ms cubic-bezier(.22,1,.36,1),background 220ms ease;}',
    '#sg5AsmHome .asm-t::after{content:"";position:absolute;right:-30px;top:-30px;width:96px;height:96px;border-radius:50%;',
    '  background:radial-gradient(circle,rgba(120,190,255,.34),transparent 68%);}',
    '#sg5AsmHome .asm-t:active{transform:scale(.975);background:linear-gradient(160deg,rgba(255,255,255,.22),rgba(255,255,255,.08));}',
    '#sg5AsmHome .asm-t.is-wide{grid-column:1 / -1;min-height:104px;flex-direction:row;align-items:center;justify-content:flex-start;gap:14px;}',
    '#sg5AsmHome .asm-t.is-wide>span:last-child{flex:1 1 auto;min-width:0;}',
    '#sg5AsmHome .asm-ic{display:grid;place-items:center;width:44px;height:44px;border-radius:14px;',
    '  background:rgba(255,255,255,.18);box-shadow:inset 0 1px 0 rgba(255,255,255,.24);}',
    '#sg5AsmHome .asm-ic svg{width:24px;height:24px;}',
    '#sg5AsmHome .asm-t b{display:block;font-size:1.02rem;font-weight:900;letter-spacing:-.04em;line-height:1.2;}',
    '#sg5AsmHome .asm-t em{display:block;margin-top:4px;font-style:normal;font-size:.66rem;font-weight:700;',
    '  letter-spacing:-.01em;color:rgba(206,226,255,.78);line-height:1.45;word-break:keep-all;}',
    '#sg5AsmHome .asm-t .asm-go{display:inline-flex;align-items:center;gap:3px;margin-top:9px;font-size:.72rem;',
    '  font-weight:900;letter-spacing:-.01em;color:#8FD0FF;}',
    '#sg5AsmHome .asm-note{margin:16px auto 0;font-size:.62rem;line-height:1.55;color:rgba(170,196,230,.72);',
    '  letter-spacing:-.01em;word-break:keep-all;}',
    '#sg5AsmHome .asm-offline{display:inline-flex;align-items:center;gap:5px;margin-top:10px;padding:5px 10px;',
    '  border-radius:999px;background:rgba(124,247,198,.14);color:#9BFFD6;font-size:.67rem;font-weight:800;}',
    '.sg5-asm-entry{display:flex;align-items:center;gap:9px;margin:0 0 12px;padding:11px 13px;border-radius:16px;',
    '  border:1px solid rgba(27,114,232,.16);background:linear-gradient(135deg,rgba(27,114,232,.075),rgba(27,114,232,.02));',
    '  color:var(--text,#16233B);font-family:inherit;font-size:.72rem;font-weight:800;letter-spacing:-.02em;',
    '  text-align:left;cursor:pointer;width:100%;}',
    '.sg5-asm-entry svg{width:19px;height:19px;flex:0 0 19px;color:#1D6CE0;}',
    '.sg5-asm-entry b{font-weight:900;}',
    '.sg5-asm-entry em{font-style:normal;font-weight:700;font-size:.64rem;color:var(--muted);margin-left:auto;',
    '  white-space:nowrap;}',
    '.sg5-asm-entry:active{transform:scale(.99);}',
    'body.sg5-assembly .sg5-asm-entry{display:none!important;}',
    'body.sg5-asm-home #sg5CmpFab{display:none!important;}',
    'body.sg5-asm-home #sg5V212LargeTitle{opacity:0!important;}',
    '@media (max-width:340px){#sg5AsmHome .asm-grid{gap:8px;}#sg5AsmHome .asm-t{min-height:118px;padding:13px 12px;}}',

    /* ── ⑥ 비교함 · 담기 버튼 ─────────────────────────────────────────── */
    '.sg5-cmp-add{display:inline-flex;align-items:center;justify-content:center;gap:3px;flex:0 0 auto;',
    '  padding:4px 8px;border-radius:999px;border:1px solid rgba(31,111,229,.28);background:rgba(31,111,229,.07);',
    '  color:#1D6CE0;font-family:inherit;font-size:.58rem;font-weight:900;letter-spacing:-.02em;',
    '  line-height:1.2;cursor:pointer;white-space:nowrap;transition:transform 160ms ease,background 160ms ease;}',
    '.sg5-cmp-add:active{transform:scale(.94);}',
    '.sg5-cmp-add.is-on{background:#1D6CE0;border-color:#1D6CE0;color:#fff;}',
    'html[data-theme="dark"] .sg5-cmp-add{border-color:rgba(120,180,255,.4);background:rgba(80,150,255,.14);color:#9CC8FF;}',
    'html[data-theme="dark"] .sg5-cmp-add.is-on{background:#3B82F6;border-color:#3B82F6;color:#0A1526;}',
    'button.bx-row-a{padding-right:34px;}',
    '.bx-row .sg5-cmp-add{position:absolute;right:7px;bottom:7px;z-index:3;padding:3px 7px;}',
    '.bx-row-ext ~ .sg5-cmp-add{bottom:6px;}',
    '.type-tab{position:relative;}',
    '.type-tab .sg5-cmp-add{position:absolute;top:5px;right:5px;z-index:2;font-size:.52rem;padding:2px 6px;opacity:.9;}',

    /* 비교함 플로팅 칩 */
    '#sg5CmpFab{position:fixed;left:12px;bottom:calc(var(--rv-tabbar-h,64px) + 14px + env(safe-area-inset-bottom,0px));',
    '  z-index:1150;display:none;align-items:center;gap:6px;padding:9px 13px;border-radius:999px;border:0;',
    '  background:rgba(16,26,44,.94);color:#fff;font-family:inherit;font-size:.68rem;font-weight:900;',
    '  letter-spacing:-.02em;cursor:pointer;box-shadow:0 10px 24px rgba(4,12,26,.36);',
    '  backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);}',
    '#sg5CmpFab.is-on{display:inline-flex;}',
    '#sg5CmpFab i{font-style:normal;display:grid;place-items:center;min-width:18px;height:18px;padding:0 4px;',
    '  border-radius:999px;background:#3B82F6;color:#fff;font-size:.58rem;font-weight:900;}',
    '#sg5CmpFab:active{transform:scale(.96);}',

    /* ── ⑥ 비교함 시트 ────────────────────────────────────────────────── */
    '#sg5CmpSheet{position:fixed;inset:0;z-index:4300;display:none;align-items:flex-end;justify-content:center;}',
    '#sg5CmpSheet.is-open{display:flex;}',
    '.cmps-bd{position:absolute;inset:0;background:rgba(6,14,30,.5);animation:jbFade .24s ease both;}',
    '.cmps-panel{position:relative;width:100%;max-width:680px;max-height:92dvh;display:flex;flex-direction:column;',
    '  background:var(--card-solid,#fff);color:var(--text,#16233B);border-radius:22px 22px 0 0;',
    '  border:1px solid var(--border-soft);border-bottom:0;box-shadow:0 -18px 46px -26px rgba(2,12,32,.9);',
    '  animation:jbUp .32s cubic-bezier(.34,1.3,.64,1) both;overflow:hidden;}',
    '.cmps-head{flex:none;display:flex;align-items:flex-start;gap:8px;padding:14px 14px 10px;',
    '  border-bottom:1px solid var(--border-soft);}',
    '.cmps-head-t{flex:1 1 auto;min-width:0;}',
    '.cmps-k{display:block;font-size:.55rem;font-weight:900;letter-spacing:.1em;color:var(--muted);}',
    '.cmps-head h2{margin:4px 0 0;font-size:1.05rem;font-weight:900;letter-spacing:-.04em;line-height:1.2;}',
    '.cmps-head p{margin:4px 0 0;font-size:.65rem;font-weight:600;color:var(--muted);letter-spacing:-.01em;}',
    '.cmps-x{flex:0 0 auto;width:30px;height:30px;border-radius:50%;border:1px solid var(--border-soft);',
    '  background:var(--card-tint,#F3F6FC);color:var(--muted);font-size:.9rem;font-weight:900;display:grid;',
    '  place-items:center;cursor:pointer;line-height:1;}',
    '.cmps-body{flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;',
    '  padding:12px 12px 6px;}',
    '.cmps-empty{padding:26px 14px;text-align:center;font-size:.76rem;font-weight:700;color:var(--muted);line-height:1.6;}',
    '.cmps-scroll{overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;',
    '  scroll-snap-type:x proximity;margin:0 -2px;padding-bottom:4px;}',
    '.cmps-scroll::-webkit-scrollbar{height:5px;}',
    '.cmps-scroll::-webkit-scrollbar-thumb{background:rgba(120,140,170,.35);border-radius:99px;}',
    '.cmps-tbl{display:grid;min-width:100%;}',
    '.cmps-cell{padding:9px 8px;font-size:.72rem;font-weight:700;letter-spacing:-.02em;line-height:1.35;',
    '  border-bottom:1px solid var(--border-soft);word-break:keep-all;display:flex;flex-direction:column;justify-content:center;}',
    '.cmps-cell.lb{position:sticky;left:0;z-index:2;background:var(--card-solid,#fff);',
    '  font-size:.62rem;font-weight:900;color:var(--muted);letter-spacing:-.01em;',
    '  box-shadow:1px 0 0 var(--border-soft);}',
    '.cmps-cell.hd{position:sticky;top:0;z-index:1;border-bottom:2px solid var(--border-soft);padding:10px 8px 8px;}',
    '.cmps-cell.hd.lb{z-index:3;}',
    '.cmps-cell b{display:block;font-size:.74rem;font-weight:900;letter-spacing:-.035em;color:var(--text);}',
    '.cmps-cell span{display:block;margin-top:2px;font-size:.56rem;font-weight:700;color:var(--muted);}',
    '.cmps-cell .cmps-v{font-size:.78rem;font-weight:800;letter-spacing:-.03em;font-variant-numeric:tabular-nums;}',
    '.cmps-cell .cmps-v.big{font-size:.86rem;font-weight:900;}',
    '.cmps-cell .cmps-none{color:var(--muted);font-weight:700;font-size:.66rem;}',
    '.cmps-cell.is-mine{background:rgba(29,108,224,.055);}',
    '.cmps-cell.is-mine.lb{background:rgba(29,108,224,.055);}',
    'html[data-theme="dark"] .cmps-cell.is-mine{background:rgba(80,150,255,.1);}',
    'html[data-theme="dark"] .cmps-cell.is-mine.lb{background:rgba(80,150,255,.1);}',
    '.cmps-del{display:inline-flex;align-items:center;gap:3px;margin-top:5px;padding:2px 0;border:0;background:transparent;',
    '  color:#B42318;font-family:inherit;font-size:.55rem;font-weight:800;cursor:pointer;align-self:flex-start;}',
    'html[data-theme="dark"] .cmps-del{color:#FF9C93;}',
    '.cmps-note{margin:10px 2px 0;font-size:.6rem;line-height:1.6;color:var(--muted);letter-spacing:-.01em;word-break:keep-all;}',
    '.cmps-prev{margin:12px 2px 0;border-radius:14px;overflow:hidden;border:1px solid var(--border-soft);background:#F6F8FC;}',
    '.cmps-prev img{display:block;width:100%;height:auto;}',
    '.cmps-prev[hidden]{display:none;}',
    '.cmps-foot{flex:none;display:flex;gap:8px;padding:10px 12px calc(12px + env(safe-area-inset-bottom,0px));',
    '  border-top:1px solid var(--border-soft);background:var(--card-solid,#fff);}',
    '.cmps-btn{flex:1 1 0;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:12px 10px;',
    '  border-radius:14px;border:1px solid var(--border-soft);background:var(--card-tint,#F3F6FC);color:var(--text);',
    '  font-family:inherit;font-size:.72rem;font-weight:900;letter-spacing:-.02em;cursor:pointer;}',
    '.cmps-btn.primary{background:#1D6CE0;border-color:#1D6CE0;color:#fff;}',
    '.cmps-btn:active{transform:scale(.98);}',
    '.cmps-btn svg{width:16px;height:16px;}',
    'html[data-theme="dark"] .cmps-panel{background:#111C2E;}',
    'html[data-theme="dark"] .cmps-cell.lb{background:#111C2E;}',
    'html[data-theme="dark"] .cmps-foot{background:#111C2E;}',
    'html[data-theme="dark"] .cmps-btn{background:#182640;border-color:#24344f;}',
    'html[data-theme="dark"] .cmps-btn.primary{background:#2F7BEF;border-color:#2F7BEF;color:#04101F;}',

    /* ── ⑧ 구역 카드 덱 ───────────────────────────────────────────────── */
    '.jb-head{touch-action:pan-y;}',
    '.jb-deckbar{flex:none;display:flex;align-items:center;gap:6px;padding:6px 12px 7px;',
    '  border-bottom:1px solid var(--border-soft);background:var(--card-solid,#fff);touch-action:pan-y;}',
    '.jb-deckbar .jb-deck-nav{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;',
    '  width:32px;height:30px;border-radius:11px;border:1px solid var(--border-soft);background:var(--card-tint,#F3F6FC);',
    '  color:var(--text);font-family:inherit;font-size:.9rem;font-weight:900;line-height:1;cursor:pointer;}',
    '.jb-deckbar .jb-deck-nav[disabled]{opacity:.34;}',
    '.jb-deckbar .jb-deck-nav:active{transform:scale(.94);}',
    '.jb-deckbar .jb-deck-mid{flex:1 1 auto;min-width:0;text-align:center;}',
    '.jb-deckbar .jb-deck-mid b{display:block;font-size:.66rem;font-weight:900;letter-spacing:-.03em;color:var(--text);',
    '  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.jb-deckbar .jb-deck-mid span{display:block;margin-top:1px;font-size:.56rem;font-weight:700;color:var(--muted);',
    '  letter-spacing:-.01em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.jb-deckbar .jb-deck-cmp{flex:0 0 auto;display:inline-flex;align-items:center;gap:3px;padding:7px 10px;',
    '  border-radius:999px;border:1px solid rgba(31,111,229,.3);background:rgba(31,111,229,.08);color:#1D6CE0;',
    '  font-family:inherit;font-size:.6rem;font-weight:900;letter-spacing:-.02em;cursor:pointer;white-space:nowrap;}',
    '.jb-deckbar .jb-deck-cmp.is-on{background:#1D6CE0;border-color:#1D6CE0;color:#fff;}',
    'html[data-theme="dark"] .jb-deckbar{background:#111C2E;}',
    'html[data-theme="dark"] .jb-deckbar .jb-deck-nav{background:#182640;border-color:#24344f;color:#DCE7F6;}',
    'html[data-theme="dark"] .jb-deckbar .jb-deck-cmp{color:#9CC8FF;border-color:rgba(120,180,255,.36);background:rgba(80,150,255,.14);}',
    'html[data-theme="dark"] .jb-deckbar .jb-deck-cmp.is-on{background:#3B82F6;color:#04101F;}',

    /* ── ⑩ 리스트 스와이프 ────────────────────────────────────────────── */
    '.sg5sw-host{position:relative;overflow:hidden;-webkit-user-drag:none;touch-action:pan-y;will-change:transform;}',
    '.sg5sw-host.sg5sw-drag{transition:none!important;user-select:none;}',
    '.sg5sw-host.sg5sw-snap{transition:transform 260ms cubic-bezier(.22,1,.36,1);}',
    '.sg5sw-acts{position:absolute;top:0;bottom:0;right:0;z-index:4;display:flex;align-items:stretch;',
    '  width:0;overflow:hidden;pointer-events:none;border-radius:inherit;}',
    '.sg5sw-host.sg5sw-open .sg5sw-acts{pointer-events:auto;}',
    '.sg5sw-act{flex:0 0 58px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;',
    '  border:0;color:#fff;font-family:inherit;font-size:.56rem;font-weight:900;letter-spacing:-.02em;cursor:pointer;}',
    '.sg5sw-act svg{width:17px;height:17px;}',
    '.sg5sw-act.save{background:#1859C0;}',
    '.sg5sw-act.share{background:#0B7A45;}',
    '.sg5sw-act.read{background:#6B7280;}',
    '.sg5sw-act:active{filter:brightness(.9);}',
    '.sg5sw-hint{position:absolute;left:0;top:0;bottom:0;z-index:4;display:flex;align-items:center;gap:4px;',
    '  padding:0 12px;border-radius:inherit;background:#E0A100;color:#3B2A00;font-size:.6rem;font-weight:900;',
    '  letter-spacing:-.02em;opacity:0;pointer-events:none;transition:opacity 120ms ease;}',
    '.sg5sw-host .sg5sw-hint svg{width:15px;height:15px;}',

    /* 공용 토스트 (v212 토스트가 없을 때만 쓰인다) */
    '#sg5v213Toast{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:6000;',
    '  transform:translate(-50%,10px);opacity:0;pointer-events:none;background:rgba(20,26,36,.94);color:#fff;',
    '  font-size:.74rem;font-weight:700;letter-spacing:-.01em;padding:10px 15px;border-radius:14px;max-width:82vw;',
    '  box-shadow:0 12px 30px rgba(4,12,26,.3);transition:opacity 200ms ease,transform 240ms cubic-bezier(.22,1,.36,1);}',
    '#sg5v213Toast.is-on{opacity:1;transform:translate(-50%,0);}'
  ].join('\n');

  function injectCss() {
    if (document.getElementById('sg5v213Css')) return;
    var st = document.createElement('style');
    st.id = 'sg5v213Css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     공용 데이터 — 부산 378구역 · 구역 상세 · 재개발닷컴 평당가
     ═══════════════════════════════════════════════════════════════════════ */
  function bxZones() { try { return window.SG5_BUSAN_ZONES || []; } catch (e) { return []; } }
  function zdZones() { try { return (window.SG5_ZD && window.SG5_ZD.zones) || []; } catch (e) { return []; } }
  function redevMap() { try { return window.SG5_REDEV_ZONES || {}; } catch (e) { return {}; } }

  function findBx(name, g) {
    var a = bxZones();
    for (var i = 0; i < a.length; i++) {
      if (a[i].n === name && (!g || a[i].g === g)) return a[i];
    }
    return null;
  }
  function findZd(name, g) {
    var a = zdZones();
    for (var i = 0; i < a.length; i++) {
      if (a[i].n === name && (!g || a[i].g === g)) return a[i];
    }
    return null;
  }
  function normName(s) {
    return String(s || '').replace(/\(가\)/g, '').replace(/\s+/g, '').replace(/구역$/, '');
  }
  function findRedev(name) {
    var m = redevMap(), k, v, n = normName(name);
    for (k in m) {
      if (!Object.prototype.hasOwnProperty.call(m, k)) continue;
      v = m[k];
      if (!v || !v.name) continue;
      if (v.name === name || normName(v.name) === n) return v;
    }
    /* 우리 구역은 자료마다 이름이 다르다(서금사재정비촉진5구역 ↔ 서금사5) */
    if (n.indexOf('서금사재정비촉진5') === 0 || n.indexOf('서금사5') === 0) {
      for (k in m) {
        if (m[k] && m[k].name === '서금사5') return m[k];
      }
    }
    return null;
  }

  /* 평당가 — 재개발닷컴 구역 매물 평당가 중 가장 높은 값(유형 표기 함께) */
  function pppOf(name) {
    var r = findRedev(name);
    if (!r) return null;
    var best = null;
    var ap = r.avg_prices || {};
    Object.keys(ap).forEach(function (k) {
      var raw = String(ap[k] || '');
      var mm = raw.match(/([\d,]+)\s*만/);
      if (!mm) return;
      var v = parseInt(mm[1].replace(/,/g, ''), 10);
      if (!v) return;
      if (!best || v > best.v) best = { v: v, t: k };
    });
    return best;
  }
  function manNum(n) { return Math.round(n).toLocaleString('ko-KR'); }
  function pppText(p) {
    if (!p) return '';
    return manNum(p.v) + '만';
  }
  function pppShortType(t) {
    if (!t) return '';
    return String(t).replace(/다세대\s*/, '다세대').replace('단독/다가구', '단독').replace(/\s+/g, ' ');
  }
  function eokText(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    if (!n) return '0원';
    var eok = Math.floor(n / 100000000);
    var man = Math.round((n % 100000000) / 10000);
    if (eok && man) return eok + '억 ' + manNum(man) + '만';
    if (eok) return eok + '억';
    return manNum(man) + '만';
  }
  function myData() {
    var d = lsGet('sg5_my_home_v1', null);
    if (d && typeof d.right === 'number' && d.right > 0 && d.price) return d;
    return null;
  }

  var STAGE_IDX = { '구역지정': 0, '추진위': 1, '조합설립': 2, '사업시행': 3, '심의': 3.5, '관리처분': 4, '착공': 5, '준공': 6 };
  var OUR_STAGE = 3;
  var OUR = { name: '서금사재정비촉진5구역', g: '금정구', hh: 3802, area: 194548, near: 400, nearName: '서동역' };

  function stageOf(z) { return (z && (z.stl || z.st)) || ''; }

  /* 한 구역의 비교용 값 묶음 */
  function zoneFacts(item) {
    if (item.kind === 'type') {
      var my = myData();
      var price = Number(item.price) || 0;
      var pyeong = Number(item.pyeong) || 34;
      var right = (my && String(my.price) === String(item.price)) ? Number(my.right) : null;
      return {
        name: item.name,
        sub: item.sub,
        stage: '사업시행인가',
        hh: '3,802세대',
        ppp: price ? { v: Math.round(price / 10000 / pyeong), t: '분양가 기준' } : null,
        right: right,
        extra: right ? Math.max(0, price - right) : null,
        near: OUR.near, nearName: OUR.nearName,
        mine: true
      };
    }
    var z = findBx(item.rawName, item.g) || {};
    var zd = findZd(item.rawName, item.g) || {};
    var near = (zd.near && zd.near[0]) || null;
    /* 우리 구역은 사이트 표준(경계 400m·7분 · 서동역)을 쓴다 — v210 통일 기준 */
    var isOurs = !!z.me;
    return {
      name: item.name,
      sub: item.sub,
      stage: stageOf(z) || (zd.stl || zd.st) || '',
      hh: z.hh ? (z.hh + '세대') : '',
      ppp: pppOf(item.rawName),
      right: null,
      extra: null,
      near: isOurs ? OUR.near : (near ? near[0] : null),
      nearName: isOurs ? OUR.nearName : (near ? near[1] : ''),
      mine: isOurs
    };
  }

  /* 우리 구역 대비 한 줄 */
  function stageIdxOf(label) {
    var s = String(label || '');
    if (!s) return null;
    var keys = ['구역지정', '구역 지정', '추진위', '조합설립', '사업시행', '심의', '관리처분', '착공', '준공'];
    for (var i = 0; i < keys.length; i++) {
      if (s.indexOf(keys[i]) >= 0) return STAGE_IDX[keys[i].replace(/\s/g, '')];
    }
    return null;
  }

  function vsOurs(f) {
    var out = [];
    var si = stageIdxOf(f.stage);
    if (typeof si === 'number') {
      var d = si - OUR_STAGE;
      if (Math.abs(d) < 0.6) out.push('같은 단계');
      else if (d > 0) out.push('우리보다 ' + (Math.abs(d) % 1 ? Math.abs(d) : Math.abs(d)) + '단계 앞');
      else out.push('우리보다 ' + Math.abs(d) + '단계 뒤');
    }
    var hh = parseInt(String(f.hh || '').replace(/[^\d]/g, ''), 10);
    if (hh > 0) {
      var r = hh / OUR.hh;
      if (r >= 1.15) out.push('세대 ' + (Math.round(r * 10) / 10) + '배');
      else if (r <= 0.87) out.push('세대 ' + (Math.round(r * 10) / 10) + '배');
      else out.push('세대 비슷');
    }
    var ours = pppOf(OUR.name);
    if (f.ppp && ours && f.ppp.t !== '분양가 기준') {
      /* 매물 유형이 다르면(단독 vs 다세대) 비율 비교는 오해를 부르므로 하지 않는다 */
      var fam = function (t) { return String(t || '').split(/[\s~]/)[0].replace('/', ''); };
      if (fam(f.ppp.t) === fam(ours.t)) {
        var pc = Math.round((f.ppp.v / ours.v - 1) * 100);
        if (Math.abs(pc) >= 3) out.push('평당가 ' + Math.abs(pc) + '% ' + (pc > 0 ? '높음' : '낮음'));
      }
    }
    return out.length ? out.join(' · ') : '비교 값 확인 중';
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑤ 총회 모드
     ═══════════════════════════════════════════════════════════════════════ */
  var K_ASM = 'sg5_assembly_v213';
  var ASM = { on: !!lsGet(K_ASM, 0) };

  var ASM_TILES = [
    { t: '안건 해설', s: '찬성·반대 쟁점과 의결 정족수', ic: 'i-vote', go: 'pollRead' },
    { t: '서면결의서', s: '철회하고 직접 출석하는 순서', ic: 'i-doc', go: 'v4meeting' },
    { t: '오시는 길', s: '사랑방·조합사무실 전화·지도', ic: 'i-pin', act: 'officeMap' },
    { t: '모의투표', s: '안건별로 미리 찬반 연습', ic: 'i-check', go: 'v4poll' },
    { t: '내 분담금', s: '', ic: 'i-calc', go: 'calc', wide: true }
  ];

  function asmScreen() {
    var el = document.getElementById('sg5AsmHome');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'sg5AsmHome';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', '총회 모드 — 오늘 필요한 다섯 가지');
    el.innerHTML =
      '<div class="asm-top">' +
        '<div>' +
          '<span class="asm-k">ASSEMBLY MODE</span>' +
          '<h1>총회 모드</h1>' +
          '<p class="asm-sub">오늘 필요한 다섯 가지만 크게 모았습니다.<br>인터넷이 느린 총회장에서도 열립니다.</p>' +
        '</div>' +
        '<button type="button" class="asm-off" data-asm-off>끄기</button>' +
      '</div>' +
      '<div class="asm-grid"></div>' +
      '<p class="asm-note">' +
        '<span class="asm-offline">● 오프라인 저장됨 · 안건 해설·서면결의서·약도·모의투표·분담금</span><br>' +
        '다른 화면은 아래 탭에서 그대로 쓸 수 있습니다. 총회가 끝나면 오른쪽 위 <b>끄기</b>를 눌러 주세요.' +
      '</p>';
    document.body.appendChild(el);

    var grid = el.querySelector('.asm-grid');
    ASM_TILES.forEach(function (ty) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'asm-t' + (ty.wide ? ' is-wide' : '');
      b.setAttribute('data-asm-tile', ty.t);
      var sub = ty.s;
      if (ty.go === 'calc') {
        var my = myData();
        sub = my ? '내 ' + typeLabel(my.price) + ' · ' + eokText(Math.max(0, Number(my.price) - Number(my.right))) : '평형별 예상 분담금 보기';
      }
      b.innerHTML =
        '<span class="asm-ic"><svg aria-hidden="true" focusable="false"><use href="#' + ty.ic + '"></use></svg></span>' +
        '<span><b>' + esc(ty.t) + '</b><em>' + esc(sub) + '</em>' +
          '<span class="asm-go">바로 열기 ›</span></span>';
      b.addEventListener('click', function () { asmGo(ty); });
      grid.appendChild(b);
    });
    el.querySelector('[data-asm-off]').addEventListener('click', function () { setAsm(false, true); });

    /* 아래 탭·제목으로 홈에 오면 다시 타일 화면 */
    document.addEventListener('click', function (e) {
      if (!ASM.on || !e.target || !e.target.closest) return;
      var tab = e.target.closest('.rv-tab');
      if (tab && tab.getAttribute('data-tab') !== 'home') { hideAsm(); return; }
      var home = tab;
      var title = e.target.closest('#sg5HomeTitle');
      if (home || title) setTimeout(showAsm, 40);
    }, true);
    window.addEventListener('hashchange', function () {
      if (!ASM.on) return;
      var h = (location.hash || '').replace('#', '');
      if (!h || h === 'top') setTimeout(showAsm, 60);
    });
    return el;
  }

  function typeLabel(price) {
    var n = String(price);
    var map = {
      '450000000': '59㎡', '627780000': '84㎡', '740000000': '99㎡', '860000000': '116㎡',
      '940000000': '127㎡', '780000000': '95T', '840000000': '103T'
    };
    return map[n] || '내 평형';
  }

  function showAsm() {
    if (!ASM.on) return;
    asmScreen();
    document.body.classList.add('sg5-asm-home');
  }
  function hideAsm() {
    document.body.classList.remove('sg5-asm-home');
  }

  function asmGo(ty) {
    hideAsm();
    if (ty.act === 'officeMap') {
      /* v488 — 약도 팝업(sg5OpenOfficeMap) 삭제. 연락 카드의 전화·카카오맵·네이버지도 버튼으로 안내한다. */
      try { if (window.sg5JumpTo) { window.sg5JumpTo('sg5ContactCard', { flash: true }); return; } } catch (e) {}
      try { if (window.sg5JumpTo) window.sg5JumpTo('loungeDirections', { flash: true }); } catch (e2) {}
      return;
    }
    try {
      if (window.sg5JumpTo) { window.sg5JumpTo(ty.go, { flash: true }); return; }
    } catch (e) {}
    try { location.hash = ty.go; } catch (e2) {}
  }

  function asmBar() {
    var head = document.getElementById('rvHeader');
    if (!head) return null;
    var bar = document.getElementById('sg5AsmBar');
    if (bar) return bar;
    bar = document.createElement('div');
    bar.className = 'sg5-asm-bar';
    bar.id = 'sg5AsmBar';
    bar.innerHTML =
      '<button type="button" class="sg5-asm-bar-main" data-asm-open>' +
        '<span class="sg5-asm-bar-dot" aria-hidden="true"></span>' +
        '<b>총회 모드</b><i>5개만 보기</i>' +
      '</button>' +
      '<button type="button" class="sg5-asm-bar-x" data-asm-off>총회 모드 끄기</button>';
    head.appendChild(bar);
    bar.querySelector('[data-asm-open]').addEventListener('click', function () { showAsm(); });
    bar.querySelector('[data-asm-off]').addEventListener('click', function () { setAsm(false, true); });
    return bar;
  }

  function setAsm(on, say) {
    ASM.on = !!on;
    lsSet(K_ASM, ASM.on ? 1 : 0);
    try { document.body.classList.toggle('sg5-assembly', ASM.on); } catch (e) {}
    asmBar();
    var sw = document.getElementById('sg5SetAsmSwitch');
    if (sw) sw.classList.toggle('is-on', ASM.on);
    if (ASM.on) {
      showAsm();
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { try { window.scrollTo(0, 0); } catch (e2) {} }
      if (say) toast('총회 모드를 켰어요. 오늘 필요한 5개만 보입니다.');
      try { precacheAssembly(); } catch (e) {}
    } else {
      hideAsm();
      if (say) toast('총회 모드를 껐어요. 원래 화면으로 돌아왔습니다.');
    }
    syncAsmTiles();
  }

  function syncAsmTiles() {
    var el = document.getElementById('sg5AsmHome');
    if (!el) return;
    var calcTile = el.querySelector('[data-asm-tile="내 분담금"] em');
    if (calcTile) {
      var my = myData();
      calcTile.textContent = my
        ? '내 ' + typeLabel(my.price) + ' · ' + eokText(Math.max(0, Number(my.price) - Number(my.right)))
        : '평형별 예상 분담금 보기';
    }
  }

  function settingsRow() {
    var theme = document.getElementById('sg5SetThemeRow');
    if (!theme || document.getElementById('sg5SetAsmRow')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'sg5-set-row';
    b.id = 'sg5SetAsmRow';
    b.innerHTML =
      '<svg class="sg5-set-ic" aria-hidden="true"><use href="#i-vote"></use></svg>' +
      '<span class="sg5-set-row-t">총회 모드<span class="sg5-set-sub">총회 당일 5개만 크게 · 인터넷 없이도 열림</span></span>' +
      '<span class="sg5-switch' + (ASM.on ? ' is-on' : '') + '" id="sg5SetAsmSwitch"></span>';
    b.addEventListener('click', function () { setAsm(!ASM.on, true); });
    theme.parentNode.insertBefore(b, theme.nextSibling);
  }

  /* 홈 맨 위의 작은 입구 — 총회 당일에만 쓰는 모드라 켜는 곳을 찾기 어렵지 않게 */
  function homeEntry() {
    if (document.getElementById('sg5AsmEntry')) return;
    var pane = document.getElementById('pane-home');
    if (!pane) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'sg5AsmEntry';
    b.className = 'sg5-asm-entry';
    b.innerHTML =
      '<svg aria-hidden="true" focusable="false"><use href="#i-vote"></use></svg>' +
      '<b>총회 모드</b><span>총회 당일 5개만 크게</span><em>켜기 ›</em>';
    b.addEventListener('click', function () { setAsm(true, true); });
    var anchor = document.getElementById('apNumbers');
    if (anchor && anchor.parentNode === pane) pane.insertBefore(b, anchor);
    else {
      var my = document.getElementById('rvMy');
      if (my && my.parentNode === pane) pane.insertBefore(b, my.nextSibling);
      else pane.insertBefore(b, pane.firstChild);
    }
  }

  /* 서비스워커에 총회 모드 필수 자산을 미리 받아 두게 한다 */
  function precacheAssembly() {
    try {
      if (!navigator.serviceWorker || !navigator.serviceWorker.controller) return;
      navigator.serviceWorker.controller.postMessage({
        type: 'sg5-precache-assembly',
        urls: [
          './', 'index.html', 'js/sg5-v213.js', 'js/sg5-v212.js', 'js/sg5-v199.js', 'js/sg5-v200.js',
          'js/sg5-v185.js', 'js/sg5-glossary-extra.js',
          'data/busan_zone_detail.json', 'js/redev-zones-data.js'
        ]
      });
    } catch (e) {}
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑥ 비교함
     ═══════════════════════════════════════════════════════════════════════ */
  var K_CMP = 'sg5_cmp_v213';
  var CMP = (lsGet(K_CMP, []) || []).filter(function (x) { return x && x.k; }).slice(0, 4);
  var CMP_MAX = 4;

  function cmpSave() { lsSet(K_CMP, CMP); syncCmpButtons(); renderFab(); }

  function cmpHas(k) {
    for (var i = 0; i < CMP.length; i++) if (CMP[i].k === k) return true;
    return false;
  }
  function cmpRemove(k) {
    CMP = CMP.filter(function (x) { return x.k !== k; });
    cmpSave();
  }
  function cmpToggle(item) {
    if (cmpHas(item.k)) {
      cmpRemove(item.k);
      toast(item.name + ' — 비교함에서 뺐어요');
      return false;
    }
    if (CMP.length >= CMP_MAX) {
      toast('비교함은 4개까지예요. 하나를 빼고 담아 주세요.');
      return false;
    }
    CMP.push(item);
    cmpSave();
    toast(item.name + ' 담음 · 비교함 ' + CMP.length + '/4', function () { openCmp(); });
    haptic('light');
    return true;
  }

  function zoneItem(z) {
    return {
      k: 'zone:' + z.n + '|' + z.g,
      kind: 'zone',
      name: z.n,
      rawName: z.n,
      g: z.g,
      sub: (z.g || '') + (z.tg ? ' · ' + z.tg : '')
    };
  }
  function typeItem(price) {
    var p = String(price);
    var map = { '450000000': ['59㎡ (25평)', 25], '627780000': ['84㎡ (34평)', 34], '740000000': ['99㎡ (40평)', 40], '860000000': ['116㎡ (47평)', 47], '940000000': ['127㎡ (51평)', 51], '780000000': ['95T (38평)', 38], '840000000': ['103T (42평)', 42] };
    var m = map[p] || ['내 평형', 34];
    return { k: 'type:' + p, kind: 'type', name: m[0], sub: '서금사5 · 내 평형', price: Number(p), pyeong: m[1] };
  }

  function syncCmpButtons() {
    $$('[data-sg5-cmp]').forEach(function (b) {
      var k = b.getAttribute('data-sg5-cmp');
      var on = cmpHas(k);
      b.classList.toggle('is-on', on);
      b.textContent = on ? '✓ 담김' : '＋ 비교';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var bar = $('#jbDeckCmp');
    if (bar) {
      var z = bar.__z;
      var on2 = z && cmpHas('zone:' + z.n + '|' + z.g);
      bar.classList.toggle('is-on', !!on2);
      bar.textContent = on2 ? '✓ 담김' : '＋ 비교';
    }
  }

  function makeCmpBtn(item, cls) {
    var b = document.createElement('span');
    b.className = 'sg5-cmp-add ' + (cls || '');
    b.setAttribute('role', 'button');
    b.tabIndex = 0;
    b.setAttribute('data-sg5-cmp', item.k);
    b.textContent = cmpHas(item.k) ? '✓ 담김' : '＋ 비교';
    b.setAttribute('title', '비교함에 담기 — 최대 4개');
    function tap(e) {
      e.preventDefault();
      e.stopPropagation();
      cmpToggle(item);
    }
    b.addEventListener('click', tap);
    b.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') tap(e);
    });
    return b;
  }

  /* 구역 목록(bx) 행에 담기 버튼 — 필터로 다시 그려질 때마다 붙인다 */
  function decorateBxRows() {
    var rows = $$('#bxRows .bx-row');
    if (!rows.length) return;
    var zones = bxZones();
    rows.forEach(function (li) {
      if (li.querySelector('.sg5-cmp-add')) return;
      var zi = parseInt(li.getAttribute('data-zone'), 10);
      var z = zones[zi];
      if (!z) return;
      li.appendChild(makeCmpBtn(zoneItem(z)));
    });
  }

  /* 평형 카드(type-tab)에 담기 버튼 */
  function decorateTypeTabs() {
    $$('#calc .type-tab').forEach(function (tab) {
      if (tab.querySelector('.sg5-cmp-add')) return;
      var price = tab.getAttribute('data-price');
      if (!price) return;
      tab.appendChild(makeCmpBtn(typeItem(price)));
    });
  }

  /* 구역 상세 시트 — 덱바에 담기 버튼 (덱 코드에서 만든다) */
  function decorateZoneCompare() {
    var box = $('#zoneCompare .zc-acts');
    if (!box || box.querySelector('[data-sg5-cmp-open]')) return;
    var open = document.createElement('button');
    open.type = 'button';
    open.className = 'zc-go';
    open.setAttribute('data-sg5-cmp-open', '1');
    open.textContent = '비교함';
    open.setAttribute('aria-label', '비교함 열기');
    open.addEventListener('click', function () { openCmp(); });
    box.appendChild(open);
  }

  var fab = null;
  function renderFab() {
    if (!fab) {
      fab = document.createElement('button');
      fab.type = 'button';
      fab.id = 'sg5CmpFab';
      fab.innerHTML = '<svg aria-hidden="true" style="width:15px;height:15px"><use href="#i-buildings"></use></svg>비교함 <i>0</i>';
      fab.addEventListener('click', function () { openCmp(); });
      document.body.appendChild(fab);
    }
    var n = CMP.length;
    fab.classList.toggle('is-on', n > 0);
    var badge = fab.querySelector('i');
    if (badge) badge.textContent = String(n);
  }

  /* ── 비교함 시트 ─────────────────────────────────────────────────────── */
  var cmpHost = null;
  function buildCmpSheet() {
    if (cmpHost) return cmpHost;
    cmpHost = document.createElement('div');
    cmpHost.id = 'sg5CmpSheet';
    cmpHost.setAttribute('role', 'dialog');
    cmpHost.setAttribute('aria-modal', 'true');
    cmpHost.setAttribute('aria-label', '비교함 — 담은 구역·평형 나란히 보기');
    cmpHost.innerHTML =
      '<div class="cmps-bd" data-cmps-close></div>' +
      '<div class="cmps-panel" role="document">' +
        '<div class="cmps-head">' +
          '<div class="cmps-head-t">' +
            '<span class="cmps-k">COMPARE · 최대 4개</span>' +
            '<h2>비교함</h2>' +
            '<p id="cmpsSub">담은 구역·평형을 한 표로 세웁니다.</p>' +
          '</div>' +
          '<button type="button" class="cmps-x" data-cmps-close aria-label="비교함 닫기">✕</button>' +
        '</div>' +
        '<div class="cmps-body" id="cmpsBody"></div>' +
        '<div class="cmps-foot">' +
          '<button type="button" class="cmps-btn" id="cmpsClear">모두 비우기</button>' +
          '<button type="button" class="cmps-btn primary" id="cmpsImage">' +
            '<svg aria-hidden="true" style="width:16px;height:16px"><use href="#i-download"></use></svg>단톡방 이미지 저장' +
          '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(cmpHost);
    $$('[data-cmps-close]', cmpHost).forEach(function (b) {
      b.addEventListener('click', function () { closeCmp(); });
    });
    $('#cmpsClear', cmpHost).addEventListener('click', function () {
      if (!CMP.length) return;
      CMP = [];
      cmpSave();
      renderCmp();
      toast('비교함을 비웠어요');
    });
    $('#cmpsImage', cmpHost).addEventListener('click', function () { saveCmpImage(); });
    return cmpHost;
  }

  function openCmp() {
    buildCmpSheet();
    hideAsm();
    renderCmp();
    cmpHost.classList.add('is-open');
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () {
      var x = $('.cmps-x', cmpHost);
      if (x) try { x.focus(); } catch (e) {}
    }, 80);
  }
  function closeCmp() {
    if (!cmpHost) return;
    cmpHost.classList.remove('is-open');
    if (!document.querySelector('.jb-sheet:not([hidden])')) document.documentElement.style.overflow = '';
  }

  var ROWS = [
    { k: 'stage', label: '단계' },
    { k: 'hh', label: '세대수' },
    { k: 'ppp', label: '평당가' },
    { k: 'right', label: '권리가액' },
    { k: 'extra', label: '추가분담금' },
    { k: 'near', label: '역거리' }
  ];

  function cmpTableHTML() {
    var facts = CMP.map(zoneFacts);
    var n = Math.max(1, facts.length);
    var cols = '88px repeat(' + n + ', minmax(136px, 1fr))';
    var h = '<div class="cmps-scroll"><div class="cmps-tbl" style="grid-template-columns:' + cols + '">';
    /* 헤더 */
    h += '<div class="cmps-cell hd lb">항목</div>';
    facts.forEach(function (f, i) {
      h += '<div class="cmps-cell hd' + (f.mine ? ' is-mine' : '') + '" style="scroll-snap-align:start">' +
        '<b>' + esc(f.name) + '</b><span>' + esc(f.sub || '') + '</span>' +
        '<button type="button" class="cmps-del" data-cmps-del="' + esc(CMP[i].k) + '">✕ 빼기</button>' +
        '</div>';
    });
    /* 본문 */
    ROWS.forEach(function (r) {
      h += '<div class="cmps-cell lb">' + r.label + '</div>';
      facts.forEach(function (f) {
        var cls = 'cmps-cell' + (f.mine ? ' is-mine' : '');
        var inner = '';
        if (r.k === 'stage') inner = f.stage ? '<span class="cmps-v">' + esc(f.stage) + '</span>' : '<span class="cmps-none">확인 안 됨</span>';
        else if (r.k === 'hh') inner = f.hh ? '<span class="cmps-v">' + esc(f.hh) + '</span>' : '<span class="cmps-none">확인 안 됨</span>';
        else if (r.k === 'ppp') {
          inner = f.ppp
            ? '<span class="cmps-v">' + pppText(f.ppp) + '/평</span><span>' + esc(pppShortType(f.ppp.t)) + '</span>'
            : '<span class="cmps-none">확인 안 됨</span>';
        } else if (r.k === 'right') {
          inner = f.right ? '<span class="cmps-v big">' + eokText(f.right) + '</span><span>내 입력값</span>' : '<span class="cmps-none">확인 안 됨</span>';
        } else if (r.k === 'extra') {
          inner = f.extra != null ? '<span class="cmps-v big">' + eokText(f.extra) + '</span><span>분양가 − 권리가액</span>' : '<span class="cmps-none">확인 안 됨</span>';
        } else if (r.k === 'near') {
          inner = f.near ? '<span class="cmps-v">' + manNum(f.near) + 'm</span><span>' + esc(f.nearName) + ' · 도보 ' + Math.max(1, Math.round(f.near * 1.28 / 74)) + '분</span>' : '<span class="cmps-none">확인 안 됨</span>';
        }
        h += '<div class="' + cls + '">' + inner + '</div>';
      });
    });
    h += '</div></div>';
    h += '<p class="cmps-note">' +
      '권리가액·추가분담금은 <b>내가 입력한 값이 있는 평형</b>에서만 계산됩니다(서버로 보내지 않음). ' +
      '평당가는 재개발닷컴 구역 매물 평당가 중 가장 높은 값이고, 단계·세대수는 부산시 정비사업 추진현황(2026.09.30 기준)입니다. ' +
      '값이 없는 항목은 비워 두지 않고 <b>확인 안 됨</b>으로 표시합니다.</p>';
    h += '<div class="cmps-prev" id="cmpsPrev" hidden></div>';
    return h;
  }

  function renderCmp() {
    var body = $('#cmpsBody', cmpHost);
    if (!body) return;
    var sub = $('#cmpsSub', cmpHost);
    if (sub) sub.textContent = CMP.length ? (CMP.length + '/4 담음 · 옆으로 밀어 나머지 열을 봅니다.') : '담은 구역·평형을 한 표로 세웁니다.';
    if (!CMP.length) {
      body.innerHTML = '<p class="cmps-empty">아직 담은 것이 없습니다.<br>' +
        '구역 상세 시트의 <b>＋ 비교</b>, 부산 정비구역 목록의 <b>＋ 비교</b>,<br>분담금 계산기의 평형 카드에서 담아 보세요.</p>';
      return;
    }
    body.innerHTML = cmpTableHTML();
    $$('[data-cmps-del]', body).forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        cmpRemove(b.getAttribute('data-cmps-del'));
        renderCmp();
      });
    });
    syncCmpButtons();
  }

  /* ── 단톡방 공유 이미지 ─────────────────────────────────────────────── */
  function drawCmpCanvas() {
    var facts = CMP.map(zoneFacts);
    var n = Math.max(1, facts.length);
    var W = 1080;
    var PAD = 54;
    var LBL = 168;
    var colW = Math.floor((W - PAD * 2 - LBL) / n);
    var headH = 196;
    var rowH = 82;
    var H = headH + 34 + ROWS.length * rowH + 104;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var c = cv.getContext('2d');
    var FONT = '-apple-system, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif';
    function f(sz, w) { return (w || 700) + ' ' + sz + 'px ' + FONT; }

    /* 배경 */
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0B1E3A'); g.addColorStop(1, '#102A4E');
    c.fillStyle = g; c.fillRect(0, 0, W, H);

    c.fillStyle = '#8FC6FF';
    c.font = f(24, 800);
    c.fillText('서금사5구역 조합원 정보소통공간', PAD, 74);
    c.fillStyle = '#FFFFFF';
    c.font = f(46, 900);
    c.fillText('비교함 · ' + n + '개 나란히', PAD, 134);
    c.fillStyle = 'rgba(198,220,250,.82)';
    c.font = f(23, 600);
    c.fillText(ymd(new Date()) + ' 기준 · 부산 정비사업 추진현황 · 재개발닷컴', PAD, 170);

    /* 표 배경 */
    var top = headH;
    function roundRect(x, y, w, h, r) {
      c.beginPath();
      c.moveTo(x + r, y);
      c.arcTo(x + w, y, x + w, y + h, r);
      c.arcTo(x + w, y + h, x, y + h, r);
      c.arcTo(x, y + h, x, y, r);
      c.arcTo(x, y, x + w, y, r);
      c.closePath();
    }
    roundRect(PAD, top, W - PAD * 2, 34 + ROWS.length * rowH, 20);
    c.fillStyle = 'rgba(255,255,255,.06)';
    c.fill();

    function cell(v, x, y, w, hh, opt) {
      opt = opt || {};
      c.fillStyle = opt.color || '#EAF2FF';
      c.font = f(opt.size || 24, opt.weight || 800);
      c.textAlign = opt.align || 'left';
      var tx = opt.align === 'center' ? x + w / 2 : x + (opt.pad == null ? 12 : opt.pad);
      var maxW = w - 20;
      var s = String(v);
      while (c.measureText(s).width > maxW && s.length > 2) s = s.slice(0, -1);
      if (s !== String(v)) s = s.slice(0, -1) + '…';
      c.fillText(s, tx, y + hh / 2 + 8);
    }

    /* 열 헤더 */
    var hy = top + 10;
    cell('항목', PAD, hy, LBL, 30, { color: '#9DB6DA', size: 19, weight: 900 });
    facts.forEach(function (ff, i) {
      var x = PAD + LBL + i * colW;
      c.fillStyle = ff.mine ? 'rgba(80,150,255,.20)' : 'rgba(255,255,255,.04)';
      roundRect(x + 4, hy - 2, colW - 8, 30, 9); c.fill();
      cell(ff.name, x, hy, colW, 30, { color: '#FFFFFF', size: 21, weight: 900, align: 'center', pad: 8 });
    });

    /* 행 */
    ROWS.forEach(function (r, ri) {
      var y = top + 34 + ri * rowH;
      if (ri % 2 === 0) { c.fillStyle = 'rgba(255,255,255,.035)'; c.fillRect(PAD + 4, y, W - PAD * 2 - 8, rowH); }
      cell(r.label, PAD, y, LBL, rowH, { color: '#9DB6DA', size: 19, weight: 900 });
      facts.forEach(function (ff, i) {
        var x = PAD + LBL + i * colW;
        var v = '', sub = '', none = false;
        if (r.k === 'stage') { v = ff.stage || ''; none = !ff.stage; }
        else if (r.k === 'hh') { v = ff.hh || ''; none = !ff.hh; }
        else if (r.k === 'ppp') { v = ff.ppp ? pppText(ff.ppp) + '/평' : ''; sub = ff.ppp ? pppShortType(ff.ppp.t) : ''; none = !ff.ppp; }
        else if (r.k === 'right') { v = ff.right ? eokText(ff.right) : ''; none = !ff.right; }
        else if (r.k === 'extra') { v = ff.extra != null ? eokText(ff.extra) : ''; none = ff.extra == null; }
        else if (r.k === 'near') { v = ff.near ? manNum(ff.near) + 'm' : ''; sub = ff.near ? ff.nearName : ''; none = !ff.near; }
        if (none) {
          cell('확인 안 됨', x, y, colW, rowH, { color: 'rgba(160,180,210,.72)', size: 20, weight: 600, align: 'center' });
        } else {
          cell(v, x, y + (sub ? -10 : 0), colW, rowH, { color: '#FFFFFF', size: 24, weight: 900, align: 'center' });
          if (sub) cell(sub, x, y + 24, colW, rowH - 30, { color: '#8FA9CD', size: 17, weight: 600, align: 'center' });
        }
      });
    });

    /* 꼬리 */
    c.textAlign = 'left';
    c.fillStyle = 'rgba(180,205,240,.72)';
    c.font = f(18, 600);
    c.fillText('확인 안 됨 = 공개 자료에 값이 없는 항목 · 권리가액·추가분담금은 내 입력값 기준', PAD, H - 46);
    c.fillStyle = '#8FC6FF';
    c.font = f(19, 800);
    c.fillText((typeof window.sg5LiveHostLabel === 'function') ? window.sg5LiveHostLabel() : 'kikikikida-source.github.io/seogeumsa5-guide', PAD, H - 18);
    return cv;
  }

  function downloadDataUrl(dataUrl, name) {
    try {
      var a = document.createElement('a');
      a.href = dataUrl; a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 1200);
      return true;
    } catch (e) { return false; }
  }

  function saveCmpImage() {
    if (!CMP.length) { toast('비교함이 비어 있어요. 구역을 먼저 담아 주세요.'); return; }
    var cv;
    try { cv = drawCmpCanvas(); } catch (e) { toast('이미지를 만들지 못했어요'); return; }
    var dataUrl = '';
    try { dataUrl = cv.toDataURL('image/png'); } catch (e) { toast('이미지를 만들지 못했어요'); return; }
    var prev = document.getElementById('cmpsPrev');
    if (prev) {
      prev.hidden = false;
      prev.innerHTML = '<img alt="비교함 표 이미지" src="' + dataUrl + '">';
    }
    var name = '서금사5구역_비교함_' + ymd(new Date()).replace(/\./g, '') + '.png';
    var blob = null;
    try {
      var parts = dataUrl.split(','), bin = atob(parts[1]), arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      blob = new Blob([arr], { type: 'image/png' });
    } catch (e) {}
    /* 전용 앱(.apk) WebView: 웹 다운로드는 막히고 네이티브 공유 브리지만 열린다 — 브리지 우선 */
    if (window.SG5Android && typeof window.SG5Android.shareImages === 'function') {
      try {
        window.SG5Android.shareImages(JSON.stringify([dataUrl]));
        toast('카카오톡 공유창을 열었습니다.');
        return;
      } catch (e) {}
    }
    var file = null;
    try { if (blob) file = new File([blob], name, { type: 'image/png' }); } catch (e) { file = null; }
    if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
      navigator.share({ files: [file], text: '서금사5구역 비교함' }).then(function () {
        toast('카톡에 올릴 이미지를 공유했어요');
      }, function () {
        if (downloadDataUrl(dataUrl, name)) toast('이미지를 저장했어요. 사진첩에서 확인하세요.');
      });
      return;
    }
    if (downloadDataUrl(dataUrl, name)) {
      toast('이미지를 저장했어요. 카톡에서 사진으로 보내 주세요.');
    } else {
      toast('저장이 막혔어요. 아래 미리보기를 길게 눌러 저장해 주세요.');
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑧ 구역 카드 덱
     ═══════════════════════════════════════════════════════════════════════ */
  var trail = [];
  var deckLock = false;
  var deckCur = null;

  function mapObj() { try { return window.SG5_RG && window.SG5_RG.map; } catch (e) { return null; } }
  function llOf(z) {
    if (!z) return null;
    if (z.lab && z.lab[0] != null) return [z.lab[0], z.lab[1]];
    if (z.la != null) return [z.la, z.ln];
    return null;
  }
  function zoomOf(z) { return z && z.poly ? 15 : 16; }

  function kmBetween(a, b) {
    var dLat = (b[0] - a[0]) * 110.574;
    var dLon = (b[1] - a[1]) * 111.320 * Math.cos((a[0] + b[0]) / 2 * Math.PI / 180);
    return Math.sqrt(dLat * dLat + dLon * dLon);
  }

  function nearestUnvisited(from) {
    var ll = llOf(from);
    var zones = bxZones();
    var seen = {};
    trail.forEach(function (t) { seen[t.n + '|' + t.g] = 1; });
    seen[from.n + '|' + from.g] = 1;
    var best = null, bestD = 1e9;
    if (ll) {
      zones.forEach(function (z) {
        var zl = llOf(z);
        if (!zl || seen[z.n + '|' + z.g]) return;
        var d = kmBetween(ll, zl);
        if (d < bestD) { bestD = d; best = z; }
      });
    }
    if (!best) {
      /* 좌표가 없는 구역만 남았거나 지도가 없을 때: 목록 순서로 */
      var i = zones.indexOf(from);
      for (var k = 1; k <= zones.length; k++) {
        var cand = zones[(i + k) % zones.length];
        if (cand && !seen[cand.n + '|' + cand.g]) { best = cand; break; }
      }
    }
    return best;
  }

  function deckBar() {
    var panel = $('.jb-panel');
    if (!panel) return null;
    var bar = document.getElementById('jbDeckBar');
    if (bar) return bar;
    bar = document.createElement('div');
    bar.className = 'jb-deckbar';
    bar.id = 'jbDeckBar';
    bar.innerHTML =
      '<button type="button" class="jb-deck-nav" id="jbDeckPrev" aria-label="이전 구역">‹</button>' +
      '<div class="jb-deck-mid"><b id="jbDeckName">—</b><span id="jbDeckVs">—</span></div>' +
      '<button type="button" class="jb-deck-nav" id="jbDeckNext" aria-label="다음 구역 (가까운 순)">›</button>' +
      '<button type="button" class="jb-deck-cmp" id="jbDeckCmp">＋ 비교</button>';
    var head = $('.jb-head', panel);
    if (head && head.nextSibling) panel.insertBefore(bar, head.nextSibling);
    else panel.insertBefore(bar, panel.firstChild ? panel.firstChild.nextSibling : null);

    $('#jbDeckPrev', bar).addEventListener('click', function (e) { e.preventDefault(); deckPrev(); });
    $('#jbDeckNext', bar).addEventListener('click', function (e) { e.preventDefault(); deckNext(); });
    $('#jbDeckCmp', bar).addEventListener('click', function (e) {
      e.preventDefault();
      if (!deckCur) return;
      cmpToggle(zoneItem(deckCur));
      syncCmpButtons();
    });

    /* 헤더·덱바 가로 스와이프 — v212 세로 스냅과 겹치지 않게 12px·각도 조건 */
    [head, bar].forEach(function (hostEl) {
      if (!hostEl) return;
      var d = { on: false, x0: 0, y0: 0, decided: false };
      hostEl.addEventListener('touchstart', function (e) {
        if (e.touches.length !== 1) { d.on = false; return; }
        if (e.target.closest('button,a,input,select,textarea')) { d.on = false; return; }
        d.on = true; d.decided = false;
        d.x0 = e.touches[0].clientX; d.y0 = e.touches[0].clientY;
      }, { passive: true });
      hostEl.addEventListener('touchmove', function (e) {
        if (!d.on || e.touches.length !== 1) return;
        var dx = e.touches[0].clientX - d.x0;
        var dy = e.touches[0].clientY - d.y0;
        if (!d.decided) {
          if (Math.abs(dx) < 12) return;
          if (Math.abs(dx) <= Math.abs(dy) * 1.4) { d.on = false; return; }
          d.decided = true;
        }
        if (e.cancelable) e.preventDefault();
      }, { passive: false });
      hostEl.addEventListener('touchend', function (e) {
        if (!d.on || !d.decided) { d.on = false; return; }
        d.on = false;
        var t = (e.changedTouches && e.changedTouches[0]) || null;
        if (!t) return;
        var dx = t.clientX - d.x0;
        if (dx <= -46) deckNext();
        else if (dx >= 46) deckPrev();
      });
      hostEl.addEventListener('touchcancel', function () { d.on = false; d.decided = false; });
    });
    return bar;
  }

  function updateDeck() {
    var bar = deckBar();
    if (!bar) return;
    var z = deckCur;
    if (!z) return;
    var nameEl = $('#jbDeckName', bar);
    var vsEl = $('#jbDeckVs', bar);
    if (nameEl) nameEl.textContent = z.n;
    if (vsEl) {
      var f = zoneFacts({ kind: 'zone', rawName: z.n, g: z.g, name: z.n, sub: '' });
      vsEl.textContent = f.mine ? '우리 구역 · ‹ › 로 옆 구역을 넘겨 보세요' : vsOurs(f);
    }
    var prev = $('#jbDeckPrev', bar);
    if (prev) prev.disabled = trail.length < 2;
    var cmpBtn = $('#jbDeckCmp', bar);
    if (cmpBtn) {
      cmpBtn.__z = z;
      var on = cmpHas('zone:' + z.n + '|' + z.g);
      cmpBtn.classList.toggle('is-on', on);
      cmpBtn.textContent = on ? '✓ 담김' : '＋ 비교';
    }
  }

  function deckGo(z) {
    if (!z) return;
    deckCur = z;
    deckLock = true;
    var ll = llOf(z);
    try { if (window.SG5_DETAIL && window.SG5_DETAIL.open) window.SG5_DETAIL.open(z, ll); } catch (e) {}
    setTimeout(function () { deckLock = false; }, 30);
    var m = mapObj();
    if (m && ll) {
      try { m.flyTo(ll, zoomOf(z), { duration: 0.45 }); } catch (e) { try { m.setView(ll, zoomOf(z)); } catch (e2) {} }
    }
    updateDeck();
    haptic('light');
  }

  function deckNext() {
    var z = nearestUnvisited(deckCur || {});
    if (!z) { toast('주변 구역을 다 둘러봤어요.'); return; }
    trail.push(z);
    deckGo(z);
  }
  function deckPrev() {
    if (trail.length < 2) return;
    trail.pop();
    var z = trail[trail.length - 1];
    deckGo(z);
  }

  function onDetailOpen(z, ll) {
    if (!z) return;
    if (!deckLock) { trail = [z]; }
    deckCur = z;
    /* 시트가 새로 열렸을 때만 덱바를 만든다 */
    setTimeout(function () { safe('deck', function () { deckBar(); updateDeck(); }); }, 0);
  }

  function hookDetail() {
    var D = window.SG5_DETAIL;
    if (!D || !D.open || D.open.__v213) return !!D;
    var orig = D.open;
    var wrapped = function (z, ll) {
      var r = orig.apply(this, arguments);
      try { onDetailOpen(z, ll); } catch (e) {}
      return r;
    };
    wrapped.__v213 = 1;
    D.open = wrapped;
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑩ 리스트 스와이프 액션
     ═══════════════════════════════════════════════════════════════════════ */
  var OPEN_W = 174;
  var swState = { row: null, open: false, suppress: 0 };

  function bmObj() {
    try { if (window.SG5V199 && window.SG5V199.bookmarks) return window.SG5V199.bookmarks(); } catch (e) {}
    return null;
  }
  function bmStore() {
    var o = bmObj();
    if (o) return o;
    return lsGet('sg5_bm_v1', {}) || {};
  }
  function bmHas(k) { var o = bmStore(); return !!(o && o[k]); }
  function bmToggle(k, title, kind, sub) {
    var o = bmStore();
    var on;
    if (o[k]) { delete o[k]; on = false; }
    else {
      var go = { pdf: 'archive', arc: 'archive', news: 'news', dtl: 'docTimeline', notice: 'anNotice' }[kind] || '';
      o[k] = { k: k, kind: kind, title: title, sub: sub || '', go: go, ts: Date.now() };
      on = true;
    }
    try { lsSet('sg5_bm_v1', o); } catch (e) {}
    syncBmStars();
    try { if (window.SG5V199 && window.SG5V199.renderNotebook) window.SG5V199.renderNotebook(); } catch (e) {}
    toast(on ? '내 수첩에 저장했어요 ★' : '수첩에서 뺐어요');
    haptic('light');
    return on;
  }
  function syncBmStars() {
    var o = bmStore();
    $$('[data-v199-bm]').forEach(function (b) {
      var k = b.getAttribute('data-v199-bm');
      var on = !!(o && o[k]);
      b.textContent = on ? '★' : '☆';
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function seenKey(k) {
    var s = lsGet('sg5_new_seen_v1', {}) || {};
    s[k] = 1;
    try { lsSet('sg5_new_seen_v1', s); } catch (e) {}
    $$('[data-v199-new="' + k.replace(/"/g, '\\"') + '"]').forEach(function (d) {
      if (d.parentNode) d.parentNode.removeChild(d);
    });
  }

  function shareText(kind, title) {
    return '서금사5구역 ' + (kind === 'news' ? '뉴스' : (kind === 'notice' ? '공지' : '자료')) + ' — ' + title;
  }
  function doShare(meta) {
    var liveBase = (typeof window.sg5LiveBase === 'function' ? window.sg5LiveBase() : 'https://kikikikida-source.github.io/seogeumsa5-guide/');
    var url = liveBase + (meta.go ? '#' + meta.go : '');
    /* v521 — 카톡 말풍선에는 주소만 (긴 제목·요약 문구는 링크 미리보기 카드로) */
    if (typeof window.sg5ShareLinkVia === 'function') {
      window.sg5ShareLinkVia(url).then(function (r) {
        if (r === 'copy') {
          copyText(url);
        } else if (r === 'shared') toast('공유했어요');
        else if (r === 'intent') toast('카카오톡 공유 창을 엽니다');
      });
      return;
    }
    copyText(url);
  }
  function copyText(s) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(s).then(function () { toast('복사했어요. 카톡에 붙여 넣으세요.'); },
          function () { toast('복사가 막혔어요. 길게 눌러 복사해 주세요.'); });
        return;
      }
    } catch (e) {}
    toast('이 기기에서는 복사가 막혀 있어요.');
  }

  var ACT_ICON = {
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.8l5.9-.9z"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15.6V3.9M8.2 7.4 12 3.6l3.8 3.8"/><path d="M5 13.2v5.3a1.8 1.8 0 0 0 1.8 1.8h10.4a1.8 1.8 0 0 0 1.8-1.8v-5.3"/></svg>',
    read: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.6 9.4 17.4 19.5 6.8"/></svg>'
  };

  function rowMeta(row) {
    /* v199가 붙인 키를 그대로 쓴다 — 수첩·별과 같은 항목으로 묶인다 */
    var key = row.__v199key || row.getAttribute('data-v199-new-host') || '';
    var kind = 'dtl', title = '', sub = '', go = '';
    if (row.classList.contains('an-row')) {
      kind = 'notice'; go = 'anNotice';
      title = txt(row.querySelector('b')) || txt(row);
      sub = txt(row.querySelector('em'));
      if (!key) key = 'notice:' + title.slice(0, 60);
    } else if (row.classList.contains('np-item')) {
      kind = 'news'; go = 'news';
      title = txt(row.querySelector('.np-hl')) || txt(row);
      sub = txt(row.querySelector('.np-src'));
      var id = row.getAttribute('data-news-id') || title;
      if (!key) key = 'news:' + id;
    } else if (row.classList.contains('pdf-doc-card')) {
      kind = 'pdf'; go = 'archive';
      title = txt(row.parentNode && row.parentNode.querySelector('.post-title')) || txt(row);
      sub = txt(row.parentNode && row.parentNode.querySelector('.post-meta'));
    } else if (row.classList.contains('arc-card')) {
      kind = 'arc'; go = 'archive';
      title = txt(row.parentNode && row.parentNode.querySelector('.arc-title')) || txt(row);
    } else if (row.classList.contains('dtl-card')) {
      kind = 'dtl'; go = 'docTimeline';
      title = txt(row.querySelector('.dtl-t')) || txt(row);
      sub = txt(row.querySelector('.dtl-date'));
    }
    if (!key) key = kind + ':' + title.slice(0, 60);
    return { k: key, kind: kind, title: title, sub: sub, go: go };
  }

  function buildActs(row) {
    if (row.__sg5acts) return;
    row.__sg5acts = 1;
    var meta = rowMeta(row);
    row.__sg5meta = meta;
    row.classList.add('sg5sw-host');

    var hint = document.createElement('span');
    hint.className = 'sg5sw-hint';
    hint.setAttribute('aria-hidden', 'true');
    hint.innerHTML = ACT_ICON.star + '<b>저장</b>';

    var acts = document.createElement('div');
    acts.className = 'sg5sw-acts';
    acts.setAttribute('aria-hidden', 'true');
    acts.innerHTML =
      '<button type="button" class="sg5sw-act save" data-sw="save" tabindex="-1">' + ACT_ICON.star + '<span>저장</span></button>' +
      '<button type="button" class="sg5sw-act share" data-sw="share" tabindex="-1">' + ACT_ICON.share + '<span>공유</span></button>' +
      '<button type="button" class="sg5sw-act read" data-sw="read" tabindex="-1">' + ACT_ICON.read + '<span>읽음</span></button>';
    row.appendChild(hint);
    row.appendChild(acts);

    acts.addEventListener('click', function (e) {
      var b = e.target.closest('[data-sw]');
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      var act = b.getAttribute('data-sw');
      if (act === 'save') {
        bmToggle(meta.k, meta.title, meta.kind, meta.sub);
        swClose(row);
      } else if (act === 'share') {
        doShare(meta);
        swClose(row);
      } else if (act === 'read') {
        seenKey(meta.k);
        if (row.classList.contains('np-item')) row.classList.add('is-read');
        toast('읽음으로 표시했어요');
        swClose(row);
      }
    });
    /* 버튼을 눌러도 행 링크로 새지 않게 */
    acts.addEventListener('pointerdown', function (e) { e.stopPropagation(); }, true);
    acts.addEventListener('touchstart', function (e) { e.stopPropagation(); }, { passive: true });

    wireSwipe(row);
  }

  function swX(row) {
    var d = row.getAttribute('data-sw-x');
    return d ? Number(d) : 0;
  }
  function swPaint(row, x, live) {
    if (x > 0) x = 0;               /* 오른쪽은 행을 밀지 않는다(★ 힌트만) */
    x = clamp(x, -OPEN_W, 0);
    if (!live) row.classList.add('sg5sw-snap'); else row.classList.remove('sg5sw-snap');
    row.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
    var acts = row.querySelector(':scope > .sg5sw-acts');
    var hint = row.querySelector(':scope > .sg5sw-hint');
    var w = -x;
    if (acts) {
      acts.style.width = w.toFixed(1) + 'px';
      /* 행을 왼쪽으로 밀어낸 만큼(w) 액션을 오른쪽으로 되돌려, 액션 오른쪽 끝이 항상 컨테이너 오른쪽 끝에 붙게 한다 */
      acts.style.transform = 'translate3d(' + w.toFixed(1) + 'px,0,0)';
    }
    if (hint) hint.style.opacity = '0';
    row.setAttribute('data-sw-x', String(x));
    var openNow = x <= -OPEN_W + 1;
    row.classList.toggle('sg5sw-open', openNow);
    if (acts) {
      acts.setAttribute('aria-hidden', openNow ? 'false' : 'true');
      Array.prototype.forEach.call(acts.querySelectorAll('button'), function (b) {
        b.tabIndex = openNow ? 0 : -1;
      });
    }
    if (live && x <= -OPEN_W + 1 && !row.__sg5h) { row.__sg5h = 1; haptic('light'); }
    if (x > -OPEN_W + 20) row.__sg5h = 0;
  }
  function swClose(row) {
    if (!row) return;
    row.classList.remove('sg5sw-open');
    row.classList.add('sg5sw-snap');
    row.style.transform = 'translate3d(0,0,0)';
    var acts = row.querySelector(':scope > .sg5sw-acts');
    if (acts) {
      acts.style.width = '0px';
      acts.style.transform = 'translate3d(0,0,0)';
      acts.setAttribute('aria-hidden', 'true');
      Array.prototype.forEach.call(acts.querySelectorAll('button'), function (b) { b.tabIndex = -1; });
    }
    row.setAttribute('data-sw-x', '0');
    if (swState.row === row) { swState.row = null; swState.open = false; }
  }
  function swCloseAll(except) {
    $$('.sg5sw-host.sg5sw-open').forEach(function (r) { if (r !== except) swClose(r); });
  }

  function wireSwipe(row) {
    if (row.__sg5sw) return;
    row.__sg5sw = 1;
    row.setAttribute('draggable', 'false');
    swPaint(row, 0, false);

    var d = { on: false, x0: 0, y0: 0, base: 0, decided: false, hintOn: false, id: null };

    row.addEventListener('pointerdown', function (e) {
      if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
      if (e.target.closest('.sg5sw-acts')) return;
      if (swState.row && swState.row !== row) swCloseAll();
      d.on = true; d.decided = false; d.hintOn = false; d.id = e.pointerId;
      d.x0 = e.clientX; d.y0 = e.clientY;
      d.base = swX(row);
    }, { passive: true });

    row.addEventListener('pointermove', function (e) {
      if (!d.on) return;
      var dx = e.clientX - d.x0;
      var dy = e.clientY - d.y0;
      if (!d.decided) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        if (Math.abs(dx) > Math.abs(dy) * 1.4) {
          /* iOS 사파리 뒤로가기 제스처와 겹치는 왼쪽 끝 20px에서는 시작하지 않는다 */
          if (dx > 0 && d.x0 < 20) { d.on = false; return; }
          d.decided = true;
          row.classList.add('sg5sw-drag');
          try { row.setPointerCapture(e.pointerId); } catch (err) {}
        } else {
          d.on = false;
          return;
        }
      }
      if (e.cancelable) e.preventDefault();
      if (d.base === 0 && dx > 0) {
        /* 오른쪽 밀기 — 행은 그대로, ★ 힌트만 */
        var hint = row.querySelector(':scope > .sg5sw-hint');
        if (hint) {
          hint.style.opacity = String(clamp(dx / 90, 0, 1));
          hint.style.transform = 'translate3d(' + (-14 + clamp(dx / 6, 0, 10)).toFixed(1) + 'px,0,0)';
        }
        d.hintOn = dx > 64;
        return;
      }
      swPaint(row, d.base + dx, true);
    }, { passive: false });

    function end(e) {
      if (!d.on) { window.__sg5swLast = { why: 'not-on', decided: d.decided }; return; }
      d.on = false;
      row.classList.remove('sg5sw-drag');
      var hint = row.querySelector(':scope > .sg5sw-hint');
      if (hint) { hint.style.opacity = '0'; hint.style.transform = ''; }
      window.__sg5swLast = { decided: d.decided, x: swX(row), hint: d.hintOn };
      if (!d.decided) return;
      swState.suppress = Date.now() + 420;
      var x = swX(row);
      if (d.hintOn) {
        var meta = row.__sg5meta || rowMeta(row);
        bmToggle(meta.k, meta.title, meta.kind, meta.sub);
        swClose(row);
        return;
      }
      if (x <= -60) {
        swPaint(row, -OPEN_W, false);
        row.classList.add('sg5sw-open');
        swState.row = row; swState.open = true;
        swCloseAll(row);
        haptic('light');
      } else {
        swClose(row);
      }
    }
    row.addEventListener('pointerup', end);
    /* 손을 떼는 순간이 행 밖에서 감지되는 경우까지 받아 준다 — 안 받으면 반쯤 열린 채로 링크가 눌린다 */
    document.addEventListener('pointerup', function (e) { if (d.on) end(e); }, true);
    document.addEventListener('pointercancel', function () {
      if (!d.on) return;
      d.on = false; d.decided = false;
      row.classList.remove('sg5sw-drag');
      var hint = row.querySelector(':scope > .sg5sw-hint');
      if (hint) hint.style.opacity = '0';
      if (swX(row) > -60) swClose(row);
    }, true);
    row.addEventListener('pointercancel', function () {
      d.on = false; d.decided = false;
      row.classList.remove('sg5sw-drag');
      var hint = row.querySelector(':scope > .sg5sw-hint');
      if (hint) hint.style.opacity = '0';
    });

    /* 열린 상태에서 빈 곳을 누르면 닫기 + 링크 이동 막기 */
    row.addEventListener('click', function (e) {
      if (Date.now() < swState.suppress) { e.preventDefault(); e.stopPropagation(); return; }
      if (row.classList.contains('sg5sw-open')) {
        e.preventDefault();
        e.stopPropagation();
        swClose(row);
      }
    }, true);
  }

  /* v3741 — '#archive .dtl-card'(고시·공문 가로 레일 카드)는 뺐다.
     카드가 스와이프 호스트가 되면 .sg5sw-host{touch-action:pan-y} 때문에 레일의
     가로 스크롤이 막히고 카드만 왼쪽으로 밀려 나가 빈 공간·잘림이 생겼다(2026-12-14 제보).
     레일 카드는 가로 끌기를 레일에 그대로 넘긴다. */
  var SW_SEL = [
    '#archive .arc-card', '#archive .pdf-doc-card',
    '.an-notice .an-row', '#newsPaperRoot .np-item'
  ].join(',');

  function decorateSwipe() {
    $$(SW_SEL).forEach(function (row) {
      if (row.__sg5acts && row.__sg5sw) return;
      try { buildActs(row); } catch (e) {}
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     부트스트랩
     ═══════════════════════════════════════════════════════════════════════ */
  /* 부트스트랩 — 단계별로 따로 감싸 하나가 실패해도 나머지·기존 화면은 그대로 둔다.
     실패는 window.__sg5v213errs 에 남겨 라이브 점검에서 바로 볼 수 있게 한다. */
  var ERRS = [];
  window.__sg5v213errs = ERRS;
  function safe(name, fn) {
    try { fn(); } catch (e) { ERRS.push(name + ': ' + ((e && e.message) || e)); }
  }

  function boot() {
    safe('css', injectCss);
    safe('asmb', asmBar);
    safe('asmBody', function () { document.body.classList.toggle('sg5-assembly', ASM.on); });
    safe('asmShow', function () { if (ASM.on) showAsm(); });
    safe('settingsRow', settingsRow);
    safe('homeEntry', homeEntry);
    safe('fab', renderFab);
    safe('syncCmp', syncCmpButtons);
    safe('hookDetail', hookDetail);
    safe('bxRows', decorateBxRows);
    safe('typeTabs', decorateTypeTabs);
    safe('zoneCompare', decorateZoneCompare);
    safe('swipe', decorateSwipe);
    safe('precache', precacheAssembly);

    /* 늦게 그려지는 목록·탭·시트를 따라잡는다 */
    var t = 0;
    if (window.MutationObserver) {
      new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(function () {
          safe('m-settingsRow', settingsRow);
          safe('m-homeEntry', homeEntry);
          safe('m-bxRows', decorateBxRows);
          safe('m-typeTabs', decorateTypeTabs);
          safe('m-zoneCompare', decorateZoneCompare);
          safe('m-swipe', decorateSwipe);
          safe('m-hookDetail', hookDetail);
          safe('m-fab', renderFab);
        }, 320);
      }).observe(document.body, { childList: true, subtree: true });
    }
    [600, 1500, 3000, 6000].forEach(function (ms) {
      setTimeout(function () {
        safe('t-settingsRow', settingsRow);
        safe('t-homeEntry', homeEntry);
        safe('t-bxRows', decorateBxRows);
        safe('t-typeTabs', decorateTypeTabs);
        safe('t-zoneCompare', decorateZoneCompare);
        safe('t-swipe', decorateSwipe);
      }, ms);
    });
    /* 다른 탭으로 옮기면 스와이프 열림 상태를 닫는다 */
    document.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      if (e.target.closest('.rv-tab,.rv-subtab')) swCloseAll();
    }, true);

    window.__sg5v213ready = V;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 70); });
  } else {
    setTimeout(boot, 70);
  }

  window.SG5V213 = {
    version: V,
    assembly: { on: function () { setAsm(true, true); }, off: function () { setAsm(false, true); }, isOn: function () { return ASM.on; }, open: showAsm },
    compare: {
      add: cmpToggle, remove: cmpRemove, list: function () { return CMP.slice(); },
      has: cmpHas, open: openCmp, close: closeCmp, count: function () { return CMP.length; },
      clear: function () { CMP = []; cmpSave(); }
    },
    deck: { next: deckNext, prev: deckPrev, current: function () { return deckCur; }, trail: function () { return trail.slice(); } },
    swipe: { decorate: decorateSwipe, closeAll: function () { swCloseAll(); }, state: function () { return { open: swState.open, suppress: swState.suppress, last: window.__sg5swLast || null }; } }
  };
})();
