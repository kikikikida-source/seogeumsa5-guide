/* ============================================================================
   v547 — 홈 상단 '인기' 통합 티커 (인기 속에 속보가 들어간다)
   ────────────────────────────────────────────────────────────────────────────
   사용자 요청: "인기와 속보를 합해서 보여줘. 인기 속에 속보내용이 들어가면
   될 듯. 기존 인기 카테고리는 없애고."
     · 홈 상단 #sg5TopTickerSlot 안의 #sg5TickerBar 하나를 44px 컴팩트 파스텔
       iOS 필로 두고, 대표 배지(`인기`) 아래에
         - 속보 항목: 우리 구역(다음 확인일) · 옆 동네 고시
         - 인기 항목: 부산 주간·실시간 인기 아파트 순위 (실제 DATA)
       가 한 줄에서 자연스럽게 번갈아 돈다.
     · 항목 태그: `우리 구역`(블루) · `속보`(로즈) · `순위`(앰버) — 한눈에 구분.
     · 오른쪽 `외 N건 ›` 는 합친 전체 건수 - 1 로 맞춘다.
     · 탭하면 2탭 바텀시트 `속보` / `인기 순위` 가 열린다.
         - 속보 탭: 우리 구역 상세 + 옆 동네 속보 접기 목록 (기존 내용 그대로)
         - 인기 순위 탭: 주간 TOP 10 · 실시간 TOP 10 + 기존 전체 랭킹 모달 연결
     · 홈 아래 따로 있던 #sg5RankBar(별도 인기 띠)는 숨긴다. 전체 메뉴·검색·
       시세 탭의 '부산 인기순위' 기능과 데이터는 그대로 둔다.
   ─ v144 속보 티커가 만든 ITEMS 는 window.__sg5TickerItems 로,
     랭킹 DATA 는 window.__sg5RankData 로 노출받아 읽는다(기존 모듈 무수정).
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5V547) return;
  window.__sg5V547 = 1;

  var D = document, W = window;
  var ROT_MS = 4200;
  var state = { all: [], cur: 0, timer: 0, built: false, tab: 'flash' };

  function $(id) { return D.getElementById(id); }
  function qs(s, r) { try { return (r || D).querySelector(s); } catch (e) { return null; } }
  function qsa(s, r) { try { return [].slice.call((r || D).querySelectorAll(s)); } catch (e) { return []; } }
  function txt(n) { return n ? String(n.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  /* ── 스타일 ─────────────────────────────────────────────────────────── */
  var CSS = `
/* v547 · 통합 '인기' 티커 — 44px 파스텔 iOS 필 */
:root[data-theme] #pane-home #sg5HomeTop #sg5TickerBar{min-height:44px !important;height:44px;padding:0 11px 0 12px !important;border-radius:999px !important;background:var(--v545-card,#FFFFFF) !important;border:1px solid var(--v545-hair,rgba(60,60,67,.10)) !important;color:var(--v545-ink,#1C1C1E) !important;gap:7px !important;overflow:hidden;}
:root[data-theme] #pane-home #sg5HomeTop #sg5TickerBar .sg5tk-live{flex:0 0 auto;min-height:22px !important;height:22px;padding:0 8px !important;border-radius:999px !important;background:var(--v545-red-bg,rgba(196,30,20,.08)) !important;color:var(--v545-red,#C41E14) !important;font-size:11px !important;font-weight:900 !important;letter-spacing:-.01em;line-height:1;gap:4px;white-space:nowrap;}
:root[data-theme] #pane-home #sg5HomeTop #sg5TickerBar .sg5tk-view{flex:1 1 auto;min-width:0;height:22px !important;overflow:hidden;}
:root[data-theme] #pane-home #sg5HomeTop #sg5TickerBar .sg5tk-item{height:22px !important;line-height:22px !important;font-size:12.5px !important;font-weight:800 !important;letter-spacing:-.02em;gap:5px !important;color:var(--v545-ink,#1C1C1E) !important;}
:root[data-theme] #pane-home #sg5HomeTop #sg5TickerBar .sg5tk-item > b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:800 !important;color:inherit;}
:root[data-theme] #pane-home #sg5HomeTop #sg5TickerBar .sg5tk-tag{display:inline-flex;align-items:center;flex:0 0 auto;height:20px;padding:0 6px !important;border-radius:6px !important;font-size:11px !important;font-weight:900 !important;letter-spacing:-.02em;line-height:1 !important;white-space:nowrap;}
:root[data-theme] #pane-home #sg5HomeTop #sg5TickerBar .sg5tk-tag.our{background:rgba(52,104,209,.10) !important;color:#2F5FC8 !important;}
:root[data-theme="dark"] #pane-home #sg5HomeTop #sg5TickerBar .sg5tk-tag.our{background:rgba(77,163,255,.20) !important;color:#7FB8FF !important;}
:root[data-theme] #pane-home #sg5HomeTop #sg5TickerBar .sg5tk-tag.hot{background:var(--v545-red-bg,rgba(196,30,20,.08)) !important;color:var(--v545-red,#C41E14) !important;}
:root[data-theme] #pane-home #sg5HomeTop #sg5TickerBar .sg5tk-tag.rank{background:#FFF0D2 !important;color:#7A4B00 !important;}
:root[data-theme="dark"] #pane-home #sg5HomeTop #sg5TickerBar .sg5tk-tag.rank{background:rgba(253,186,116,.20) !important;color:#FDBA74 !important;}
:root[data-theme] #pane-home #sg5HomeTop #sg5TickerBar .sg5tk-more{flex:0 0 auto;margin-right:1px;font-size:11px !important;font-weight:800 !important;letter-spacing:-.02em;color:var(--v545-dim,#636366) !important;white-space:nowrap;font-variant-numeric:tabular-nums;}
:root[data-theme] #pane-home #sg5HomeTop #sg5TickerBar .sg5tk-chev{flex:0 0 auto;font-size:15px !important;line-height:1;color:var(--v545-dim,#636366) !important;}

/* v547 · 헤더 알림 숫자 배지 — 흰 글씨 AA(4.99:1) + 최소 11px (기존 #ef4444 3.76:1·10.5px) */
html:root[data-theme] .sg5-bell-badge{background:#D32F2F !important;font-size:11px !important;line-height:16px !important;}

/* v547 · 홈의 별도 '인기' 띠(#sg5RankBar)는 숨긴다 — 통합 티커로 합침 */
:root[data-theme] #pane-home #sg5RankBar,#sg5RankBar{display:none !important;}

/* v547 · 통합 시트 (속보 / 인기 순위 2탭 바텀시트) */
.sg5u-modal{position:fixed;inset:0;z-index:10050;display:none;}
.sg5u-modal.is-open{display:block;}
.sg5u-bg{position:absolute;inset:0;background:rgba(8,16,30,.46);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px);}
.sg5u-win{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:100%;max-width:520px;max-height:88dvh;display:flex;flex-direction:column;box-sizing:border-box;background:var(--v545-card,#FFFFFF);color:var(--v545-ink,#1C1C1E);border-radius:22px 22px 0 0;box-shadow:0 -12px 44px rgba(0,0,0,.28);padding:8px 14px calc(12px + env(safe-area-inset-bottom,0px));animation:sg5uUp .26s cubic-bezier(.22,1,.36,1);}
@keyframes sg5uUp{from{transform:translate(-50%,18px);opacity:.55;}to{transform:translate(-50%,0);opacity:1;}}
@media (prefers-reduced-motion:reduce){.sg5u-win{animation:none;}}
.sg5u-grip{width:38px;height:5px;border-radius:999px;background:var(--v545-dot,rgba(60,60,67,.24));margin:2px auto 6px;flex:0 0 auto;}
.sg5u-head{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;flex:0 0 auto;}
.sg5u-head b{display:inline-flex;align-items:center;gap:7px;font-size:17px;font-weight:900;letter-spacing:-.04em;line-height:1.2;color:var(--v545-ink,#1C1C1E);}
.sg5u-badge{display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:999px;background:var(--v545-red-bg,rgba(196,30,20,.08));color:var(--v545-red,#C41E14);font-size:11px;font-weight:900;letter-spacing:-.01em;white-space:nowrap;}
.sg5u-x{flex:0 0 auto;width:44px;height:44px;border:0;border-radius:999px;background:transparent;color:var(--v545-dim,#636366);font-family:inherit;font-size:16px;font-weight:800;line-height:1;cursor:pointer;-webkit-tap-highlight-color:transparent;}
.sg5u-x:active{background:rgba(60,60,67,.08);}
:root[data-theme="dark"] .sg5u-x:active{background:rgba(255,255,255,.10);}
.sg5u-tabs{display:flex;gap:3px;padding:3px;border-radius:12px;background:var(--v545-chip-bg,#F2F2F7);margin:4px 0 8px;flex:0 0 auto;}
.sg5u-tab{flex:1 1 0;min-width:0;min-height:44px;border:0;border-radius:10px;background:transparent;color:var(--v545-dim,#636366);font-family:inherit;font-size:13.5px;font-weight:800;letter-spacing:-.02em;display:inline-flex;align-items:center;justify-content:center;gap:5px;cursor:pointer;-webkit-tap-highlight-color:transparent;}
.sg5u-tab em{font-style:normal;font-size:11px;font-weight:800;font-variant-numeric:tabular-nums;}
.sg5u-tab.is-on{background:var(--v545-card,#FFFFFF);color:var(--v545-ink,#1C1C1E);box-shadow:0 1px 4px rgba(0,0,0,.12);}
:root[data-theme="dark"] .sg5u-tab.is-on{background:#3A3A3C;color:#FFFFFF;box-shadow:none;}
.sg5u-body{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:0 0 4px;}
.sg5u-card{background:var(--v545-tile,#F4F5F7);border-radius:14px;padding:12px 14px;margin:0 0 10px;}
.sg5u-krow{display:flex;align-items:center;gap:6px;margin:0 0 6px;}
.sg5u-tag{display:inline-flex;align-items:center;height:22px;padding:0 7px;border-radius:6px;font-size:11px;font-weight:900;letter-spacing:-.01em;white-space:nowrap;}
.sg5u-tag.our{background:rgba(52,104,209,.10);color:#2F5FC8;}
:root[data-theme="dark"] .sg5u-tag.our{background:rgba(77,163,255,.20);color:#7FB8FF;}
.sg5u-tag.hot{background:var(--v545-red-bg,rgba(196,30,20,.08));color:var(--v545-red,#C41E14);}
.sg5u-tag.rank{background:#FFF0D2;color:#7A4B00;}
:root[data-theme="dark"] .sg5u-tag.rank{background:rgba(253,186,116,.20);color:#FDBA74;}
.sg5u-card .sg5u-t{display:block;font-size:16px;font-weight:900;letter-spacing:-.03em;line-height:1.4;word-break:keep-all;color:var(--v545-ink,#1C1C1E);}
.sg5u-meta{margin:4px 0 6px;font-size:11.5px;font-weight:700;line-height:1.45;color:var(--v545-dim,#636366);word-break:keep-all;}
.sg5u-b{margin:0 0 8px;font-size:13px;font-weight:500;line-height:1.68;color:var(--v545-ink,#1C1C1E);word-break:keep-all;}
.sg5u-b b{font-weight:800;}
.sg5u-acts{display:flex;flex-wrap:wrap;gap:7px;margin-top:4px;}
.sg5u-btn{flex:1 1 46%;min-height:44px;display:inline-flex;align-items:center;justify-content:center;padding:0 12px;border-radius:12px;border:1px solid var(--v545-line,rgba(60,60,67,.10));background:var(--v545-card,#FFFFFF);color:var(--v545-ink,#1C1C1E);font-family:inherit;font-size:13px;font-weight:800;letter-spacing:-.01em;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent;box-sizing:border-box;}
.sg5u-btn.is-primary{background:var(--v545-blue-fill,#3468D1);border-color:transparent;color:var(--v545-blue-fill-fg,#FFFFFF);}
.sg5u-secth{display:flex;align-items:baseline;gap:6px;margin:12px 2px 6px;font-size:13.5px;font-weight:900;letter-spacing:-.02em;color:var(--v545-ink,#1C1C1E);}
.sg5u-secth:first-child{margin-top:2px;}
.sg5u-secth em{font-style:normal;font-size:11px;font-weight:700;color:var(--v545-dim,#636366);}
.sg5u-od{border:1px solid var(--v545-line,rgba(60,60,67,.10));border-radius:12px;margin:0 0 7px;overflow:hidden;background:var(--v545-card,#FFFFFF);}
.sg5u-od > summary{display:flex;align-items:center;gap:6px;min-height:44px;padding:8px 11px;cursor:pointer;list-style:none;font-size:13px;font-weight:800;letter-spacing:-.02em;color:var(--v545-ink,#1C1C1E);}
.sg5u-od > summary::-webkit-details-marker{display:none;}
.sg5u-od > summary > b{min-width:0;flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.sg5u-od > summary > i{font-style:normal;color:var(--v545-dim,#636366);font-size:12px;transition:transform .18s ease;}
.sg5u-od[open] > summary > i{transform:rotate(180deg);}
.sg5u-odb{padding:0 12px 10px;border-top:1px solid var(--v545-line,rgba(60,60,67,.10));}
.sg5u-odb .sg5u-meta{margin-top:8px;}
.sg5u-l{margin:2px 0 0;font-size:12px;font-weight:800;}
.sg5u-l a{display:inline-flex;align-items:center;min-height:44px;padding:0 2px;color:var(--v545-link,#3468D1);text-decoration:none;font-weight:800;}
.sg5u-list{display:flex;flex-direction:column;border:1px solid var(--v545-line,rgba(60,60,67,.10));border-radius:14px;overflow:hidden;margin:0 0 4px;background:var(--v545-card,#FFFFFF);}
.sg5u-row{display:flex;align-items:center;gap:9px;width:100%;min-height:48px;padding:7px 11px;border:0;border-top:1px solid var(--v545-line,rgba(60,60,67,.10));background:transparent;text-align:left;font-family:inherit;color:var(--v545-ink,#1C1C1E);cursor:pointer;-webkit-tap-highlight-color:transparent;box-sizing:border-box;}
.sg5u-row:first-child{border-top:0;}
.sg5u-row:active{background:var(--v545-tile,#F4F5F7);}
.sg5u-num{flex:0 0 auto;width:22px;height:22px;border-radius:7px;display:inline-flex;align-items:center;justify-content:center;background:var(--v545-tile,#F4F5F7);color:var(--v545-sub,#48484A);font-size:11.5px;font-weight:900;font-variant-numeric:tabular-nums;}
.sg5u-num.is-top{background:var(--v545-blue-fill,#3468D1);color:var(--v545-blue-fill-fg,#FFFFFF);}
.sg5u-info{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:1px;}
.sg5u-name{font-size:14px;font-weight:800;letter-spacing:-.03em;line-height:1.3;color:var(--v545-ink,#1C1C1E);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.sg5u-sub{font-size:11.5px;font-weight:600;line-height:1.35;color:var(--v545-dim,#636366);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.sg5u-up{flex:0 0 auto;font-size:12px;font-weight:900;color:var(--v545-ink,#1C1C1E);font-variant-numeric:tabular-nums;white-space:nowrap;}
.sg5u-more{display:flex;align-items:center;justify-content:center;gap:4px;width:100%;min-height:44px;margin:4px 0 2px;padding:0;border:1px solid var(--v545-line,rgba(60,60,67,.10));border-radius:12px;background:var(--v545-card,#FFFFFF);color:var(--v545-link,#3468D1);font-family:inherit;font-size:13px;font-weight:800;letter-spacing:-.02em;cursor:pointer;-webkit-tap-highlight-color:transparent;}
.sg5u-more i{font-style:normal;font-weight:900;}
.sg5u-empty{padding:16px 4px;font-size:13px;color:var(--v545-dim,#636366);}
`;

  function injectCss() {
    var h = D.head || D.documentElement;
    var st = $('sg5V547Css');
    if (!st) {
      st = D.createElement('style');
      st.id = 'sg5V547Css';
      st.textContent = CSS;
      h.appendChild(st);
      return;
    }
    /* v546 처럼 뒤에 <style> 이 끼어들면 맨 끝으로 다시 옮겨 같은 우선순위에서 이기게 */
    var n = st.nextElementSibling;
    while (n) { if (n.tagName === 'STYLE') { h.appendChild(st); break; } n = n.nextElementSibling; }
  }

  /* ── 데이터 합치기 ─────────────────────────────────────────────────── */
  function buildFlash() {
    var src = Array.isArray(W.__sg5TickerItems) ? W.__sg5TickerItems : [];
    return src.map(function (it) {
      var ours = it.tone === 'our';
      var title = it.title || '';
      if (!ours && it.tag) title = it.tag + ' · ' + title;
      return {
        kind: 'flash',
        tone: ours ? 'our' : 'hot',
        tag: ours ? '우리 구역' : '속보',
        title: title,
        raw: it
      };
    });
  }

  function buildRank() {
    var data = W.__sg5RankData || null;
    var out = [];
    if (data && Array.isArray(data.weekly)) {
      data.weekly.slice(0, 3).forEach(function (it) {
        if (!it || !it.name) return;
        out.push({
          kind: 'rank', mode: 'weekly', tone: 'rank', tag: '순위',
          title: '주간 ' + it.rank + '위 ' + it.name,
          raw: it
        });
      });
    }
    if (data && Array.isArray(data.realtime)) {
      data.realtime.slice(0, 2).forEach(function (it) {
        if (!it || !it.name) return;
        out.push({
          kind: 'rank', mode: 'realtime', tone: 'rank', tag: '순위',
          title: '실시간 ' + it.rank + '위 ' + it.name,
          raw: it
        });
      });
    }
    return out;
  }

  /* 첫 항목은 우리 구역(가장 중요) → 그다음 인기·속보를 번갈아 */
  function mergeAll(flash, rank) {
    var out = [], fi = 0, ri = 0;
    if (flash.length) { out.push(flash[0]); fi = 1; }
    while (fi < flash.length || ri < rank.length) {
      if (ri < rank.length) out.push(rank[ri++]);
      if (fi < flash.length) out.push(flash[fi++]);
    }
    return out;
  }

  /* ── 티커 그리기 ───────────────────────────────────────────────────── */
  function renderBar() {
    var bar = $('sg5TickerBar');
    if (!bar) return false;
    var view = bar.querySelector('.sg5tk-view');
    if (!view) return false;
    var flash = buildFlash();
    if (!flash.length) return false;   /* v144 속보 티커가 아직 안 돌았음 */
    var rank = buildRank();
    var all = mergeAll(flash, rank);
    if (!all.length) return false;

    var sig = all.map(function (x) { return x.kind + '|' + x.tag + '|' + x.title; }).join('\u0001');
    var changed = view.__v547sig !== sig;
    state.all = all;
    state.built = true;

    if (changed) {
      view.__v547sig = sig;
      view.innerHTML = all.map(function (it, i) {
        return '<span class="sg5tk-item' + (i === 0 ? ' is-on' : '') + '" data-i="' + i + '" data-kind="' + it.kind + '">' +
          '<span class="sg5tk-tag ' + it.tone + '">' + esc(it.tag) + '</span>' +
          '<b>' + esc(it.title) + '</b></span>';
      }).join('');
      state.cur = 0;
      var chev = bar.querySelector('.sg5tk-chev');
      var more = bar.querySelector('.sg5tk-more');
      if (!more && chev && chev.parentNode) {
        more = D.createElement('span');
        more.className = 'sg5tk-more';
        chev.parentNode.insertBefore(more, chev);
      }
      if (more) more.textContent = all.length > 1 ? ('외 ' + (all.length - 1) + '건') : '';
      bar.setAttribute('aria-label', '인기·속보 ' + all.length + '건 — 우리 구역 소식과 부산 인기 순위, 눌러서 자세히 보기');
    }
    startRotate();
    return true;
  }

  function itemNodes() {
    var bar = $('sg5TickerBar');
    return bar ? qsa('.sg5tk-item', bar) : [];
  }
  function show(n) {
    if (!state.all.length) return;
    state.cur = (n + state.all.length) % state.all.length;
    var ns = itemNodes();
    for (var i = 0; i < ns.length; i++) ns[i].classList.toggle('is-on', i === state.cur);
  }
  function startRotate() {
    clearInterval(state.timer);
    state.timer = 0;
    if (state.all.length < 2) return;
    state.timer = setInterval(function () {
      if (D.hidden) return;
      show(state.cur + 1);
    }, ROT_MS);
  }
  function stopRotate() { clearInterval(state.timer); state.timer = 0; }

  function bindHover() {
    var bar = $('sg5TickerBar');
    if (!bar || bar.__v547hover) return;
    bar.__v547hover = 1;
    bar.addEventListener('mouseenter', stopRotate);
    bar.addEventListener('mouseleave', startRotate);
    bar.addEventListener('focus', stopRotate);
    bar.addEventListener('blur', startRotate);
  }

  function hideRankBar() {
    var r = $('sg5RankBar');
    if (!r) return;
    r.setAttribute('aria-hidden', 'true');
    try { r.style.setProperty('display', 'none', 'important'); } catch (e) {}
  }

  /* ── 통합 시트 ─────────────────────────────────────────────────────── */
  function ensureModal() {
    var m = $('sg5UnifiedModal');
    if (m) return m;
    m = D.createElement('div');
    m.id = 'sg5UnifiedModal';
    m.className = 'sg5u-modal';
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-labelledby', 'sg5uTitle');
    m.innerHTML =
      '<div class="sg5u-bg" data-sg5u-close></div>' +
      '<div class="sg5u-win" role="document">' +
        '<div class="sg5u-grip" aria-hidden="true"></div>' +
        '<div class="sg5u-head">' +
          '<b id="sg5uTitle">인기 · 속보</b>' +
          '<button type="button" class="sg5u-x" data-sg5u-close aria-label="닫기">✕</button>' +
        '</div>' +
        '<div class="sg5u-tabs" role="tablist" aria-label="속보와 인기 순위">' +
          '<button type="button" class="sg5u-tab is-on" role="tab" id="sg5uTabFlash" aria-selected="true" aria-controls="sg5uBody" data-sg5u-tab="flash">속보 <em id="sg5uCntFlash">0</em></button>' +
          '<button type="button" class="sg5u-tab" role="tab" id="sg5uTabRank" aria-selected="false" aria-controls="sg5uBody" data-sg5u-tab="rank">인기 순위 <em id="sg5uCntRank">0</em></button>' +
        '</div>' +
        '<div class="sg5u-body" id="sg5uBody" role="tabpanel" aria-labelledby="sg5uTabFlash" tabindex="-1"></div>' +
      '</div>';
    D.body.appendChild(m);
    m.addEventListener('click', onModalClick);
    return m;
  }

  function flashItems() {
    var f = state.all.filter(function (x) { return x.kind === 'flash'; });
    if (!f.length) f = buildFlash();
    return f;
  }
  function rankItems() {
    var r = state.all.filter(function (x) { return x.kind === 'rank'; });
    if (!r.length) r = buildRank();
    return r;
  }

  function flashHtml() {
    var flash = flashItems();
    if (!flash.length) return '<div class="sg5u-empty">표시할 속보가 없습니다.</div>';
    var ours = flash.filter(function (x) { return x.raw.tone === 'our'; });
    var others = flash.filter(function (x) { return x.raw.tone !== 'our'; });
    function acts(it) {
      var h = '';
      if (it.raw.href) h += '<a class="sg5u-btn is-primary" href="' + esc(it.raw.href) + '" target="_blank" rel="noopener noreferrer">부산시 원문 보기</a>';
      if (it.raw.go) h += '<button type="button" class="sg5u-btn is-primary" data-sg5u-go="' + esc(it.raw.go) + '">' + esc(it.raw.goLabel || '자세히 보기') + '</button>';
      return h ? '<div class="sg5u-acts">' + h + '</div>' : '';
    }
    var h = '';
    ours.forEach(function (it) {
      h += '<section class="sg5u-card">' +
        '<div class="sg5u-krow"><span class="sg5u-tag our">' + esc(it.tag) + '</span></div>' +
        '<b class="sg5u-t">' + esc(it.raw.title) + '</b>' +
        (it.raw.meta ? '<p class="sg5u-meta">' + esc(it.raw.meta) + '</p>' : '') +
        '<p class="sg5u-b">' + (it.raw.body || '') + '</p>' + acts(it) +
      '</section>';
    });
    if (others.length) {
      h += '<div class="sg5u-secth">옆 동네 속보 <em>' + others.length + '건</em></div>';
      h += others.map(function (it) {
        return '<details class="sg5u-od"><summary>' +
          '<span class="sg5u-tag hot">' + esc(it.tag) + '</span>' +
          '<b>' + esc(it.title) + '</b><i aria-hidden="true">▾</i></summary>' +
          '<div class="sg5u-odb">' +
            (it.raw.meta ? '<p class="sg5u-meta">' + esc(it.raw.meta) + '</p>' : '') +
            '<p class="sg5u-b">' + (it.raw.body || '') + '</p>' +
            (it.raw.href ? '<p class="sg5u-l"><a href="' + esc(it.raw.href) + '" target="_blank" rel="noopener noreferrer">부산시 원문 보기 ↗</a></p>' : '') +
          '</div></details>';
      }).join('');
    }
    return h;
  }

  function rankHtml() {
    var data = W.__sg5RankData || {};
    function rows(list, mode) {
      return (list || []).map(function (it) {
        return '<button type="button" class="sg5u-row" data-sg5u-rk="' + mode + '" data-sg5u-name="' + esc(it.name) + '">' +
          '<span class="sg5u-num' + (it.rank <= 3 ? ' is-top' : '') + '">' + esc(it.rank) + '</span>' +
          '<span class="sg5u-info"><span class="sg5u-name">' + esc(it.name) + '</span>' +
          '<span class="sg5u-sub">' + esc(it.sub || '') + '</span></span>' +
          '<span class="sg5u-up">' + esc(it.trend || '') + '</span></button>';
      }).join('');
    }
    var h = '';
    h += '<div class="sg5u-secth">주간 TOP 10 <em>부산 주간 방문자</em></div><div class="sg5u-list">' + rows(data.weekly, 'weekly') + '</div>';
    h += '<div class="sg5u-secth">실시간 TOP 10 <em>부산 실시간 방문</em></div><div class="sg5u-list">' + rows(data.realtime, 'realtime') + '</div>';
    h += '<button type="button" class="sg5u-more" data-sg5u-openrank="1">정비구역 거래순 · 전체 순위 화면 <i aria-hidden="true">›</i></button>';
    return h;
  }

  function setTab(tab) {
    state.tab = tab === 'rank' ? 'rank' : 'flash';
    var m = $('sg5UnifiedModal');
    if (!m) return;
    qsa('.sg5u-tab', m).forEach(function (b) {
      var on = b.getAttribute('data-sg5u-tab') === state.tab;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    var body = $('sg5uBody');
    if (!body) return;
    body.innerHTML = state.tab === 'rank' ? rankHtml() : flashHtml();
    body.setAttribute('aria-labelledby', state.tab === 'rank' ? 'sg5uTabRank' : 'sg5uTabFlash');
    try { body.scrollTop = 0; } catch (e) {}
  }

  function openUnified(tab) {
    var m = ensureModal();
    var cf = $('sg5uCntFlash'), cr = $('sg5uCntRank');
    if (cf) cf.textContent = String(flashItems().length);
    if (cr) cr.textContent = String(rankItems().length);
    if (!tab) {
      var cur = state.all[state.cur];
      tab = (cur && cur.kind === 'rank') ? 'rank' : 'flash';
    }
    setTab(tab);
    m.classList.add('is-open');
    setTimeout(function () {
      var t = qs('.sg5u-tab.is-on', m);
      if (t) { try { t.focus({ preventScroll: true }); } catch (e) {} }
    }, 60);
  }
  function closeUnified() {
    var m = $('sg5UnifiedModal');
    if (m) m.classList.remove('is-open');
  }

  function onModalClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-sg5u-close]')) { e.preventDefault(); closeUnified(); return; }
    var tab = t.closest('[data-sg5u-tab]');
    if (tab) { e.preventDefault(); setTab(tab.getAttribute('data-sg5u-tab')); return; }
    if (t.closest('[data-sg5u-openrank]')) {
      e.preventDefault();
      closeUnified();
      setTimeout(function () { if (typeof W.sg5OpenRankModal === 'function') W.sg5OpenRankModal(); }, 60);
      return;
    }
    var go = t.closest('[data-sg5u-go]');
    if (go) {
      e.preventDefault();
      var id = go.getAttribute('data-sg5u-go');
      closeUnified();
      setTimeout(function () {
        if (typeof W.sg5JumpTo === 'function') { W.sg5JumpTo(id); return; }
        if (typeof W.rvGoSection === 'function') { W.rvGoSection(id); return; }
        var el = $(id);
        if (el) { try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (er) {} }
      }, 420);
      return;
    }
    var row = t.closest('[data-sg5u-rk]');
    if (row) {
      e.preventDefault();
      var mode = row.getAttribute('data-sg5u-rk');
      var name = row.getAttribute('data-sg5u-name');
      var data = W.__sg5RankData || {};
      var it = (data[mode] || []).filter(function (x) { return x.name === name; })[0];
      if (!it) return;
      if (it.zone) {
        /* 정비구역 연결 항목은 기존 랭킹 모달의 같은 줄을 눌러 원래 동작을 그대로 탄다 */
        closeUnified();
        setTimeout(function () {
          if (typeof W.sg5OpenRankModal === 'function') W.sg5OpenRankModal();
          setTimeout(function () {
            var tb = qs('.sg5-rank-tab[data-rk="' + mode + '"]');
            if (tb) { try { tb.click(); } catch (er) {} }
            var btn = qsa('#sg5RankList .sg5-rank-item').filter(function (b) {
              var nm = b.querySelector('.sg5-rk-nm');
              return nm && txt(nm) === name;
            })[0];
            if (btn) { try { btn.click(); } catch (er2) {} }
          }, 80);
        }, 60);
      } else if (it.url) {
        closeUnified();
        W.open(it.url, '_blank', 'noopener,noreferrer');
      } else if (it.name) {
        closeUnified();
        W.open('https://new.land.naver.com/search?sk=' + encodeURIComponent('부산 ' + it.name), '_blank', 'noopener,noreferrer');
      }
      return;
    }
  }

  /* ── 탭 → 통합 시트 (v144 기본 속보 모달보다 먼저 가로챈다) ─────────── */
  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (!t.closest('#sg5TickerBar')) return;
    if (!state.built) return;   /* 아직 합치기 전이면 v144 기본 동작에 맡김 */
    e.preventDefault();
    e.stopPropagation();
    try { e.stopImmediatePropagation(); } catch (er) {}
    openUnified();
  }, true);

  D.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var m = $('sg5UnifiedModal');
    if (m && m.classList.contains('is-open')) closeUnified();
  });

  /* ── 시작 ──────────────────────────────────────────────────────────── */
  function tick() {
    injectCss();
    hideRankBar();
    ensureModal();
    if (renderBar()) bindHover();
  }

  function start() {
    tick();
    [0, 60, 180, 420, 900, 1600, 2600, 4000, 6000, 8500].forEach(function (ms) {
      setTimeout(tick, ms);
    });
    var bar = $('sg5TickerBar');
    if (bar && W.MutationObserver) {
      try {
        new W.MutationObserver(function () {
          injectCss();
          hideRankBar();
          if (renderBar()) bindHover();
        }).observe(bar, { childList: true, subtree: true });
      } catch (e) {}
    }
    var rb = $('sg5RankBar');
    if (rb && W.MutationObserver) {
      try {
        new W.MutationObserver(function () {
          if (rb.style.display !== 'none') hideRankBar();
        }).observe(rb, { attributes: true, attributeFilter: ['style', 'class'] });
      } catch (e) {}
    }
    D.addEventListener('visibilitychange', function () { if (!D.hidden) tick(); });
    W.addEventListener('hashchange', function () { setTimeout(tick, 200); });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
})();
