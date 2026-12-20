/* ══════════════════════════════════════════════════════════════════════════
   v507 · 정관·도정법 검색 — 쟁점·문제점·대응 방향 중심 개편 (2026-12-20)

   ─ 데이터: data/charter-law.json
       · 서·금사 재정비촉진5구역 주택재개발 정비사업 조합 정관 71조 전문
         ((251207) 조합정관 · 26년도 정기총회 의결 · PDF 24쪽)
       · 도시 및 주거환경정비법(2026. 7. 1. 시행 · 법률 제21447호) 핵심 33조
         + 시행령 핵심 3조(제39조·제43조·제88조)
       · 실무 핵심 쟁점 시나리오 38항목 — 각 항목에 결론 배지(verdict) · 핵심 쟁점(issues) ·
         예상 문제점·리스크(problems) · 대응 방향(action) 구조화
   ─ 여는 곳: 전체 메뉴(`정관·도정법 검색`) · 통합 검색 · `window.sg5OpenCharterLaw()`
   ─ 화면: 바텀시트(최대 720px) — 탭 [조합 정관] [도정법] [정관↔도정법 대조] [적법 체크]
           + 검색어 + 주제 칩 + 조문 전문(연결 조문으로 이동)
           + 적법 체크 탭과 검색 결과 상단에 핵심 쟁점·예상 문제점·대응 방향 카드 표시
   ─ 기존 기능·레이아웃은 건드리지 않는다. 이 파일은 자체 시트만 만든다.
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v507cl) return;
  window.__sg5v507cl = 1;

  var D = document, W = window;
  var DATA = null, LOADING = null, FAILED = false;
  var CH_BY_NO = {}, LAW_BY_NO = {}, ALL_BY_KEY = {}, REL = {};
  var state = { scope: 'charter', tag: '전체', q: '', cat: '전체', detail: null };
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
#sg5ClSheet .cl-scope{display:grid;grid-template-columns:repeat(4,1fr);gap:3px;padding:3px;border-radius:999px;background:var(--cl-soft);margin-bottom:10px;flex:0 0 auto;}
#sg5ClSheet .cl-scope button{min-height:44px;border:0;border-radius:999px;background:transparent;color:var(--cl-ink2);font-family:var(--sans,sans-serif);font-size:.74rem;font-weight:700;letter-spacing:-.02em;padding:0 2px;cursor:pointer;white-space:nowrap;word-break:keep-all;transition:transform 120ms ease-out,background-color 160ms ease-out;}
#sg5ClSheet .cl-scope button[aria-selected="true"]{background:var(--cl-pill);color:var(--cl-pillfg);}
#sg5ClSheet .cl-scope button:active{transform:scale(.97)}
#sg5ClSheet .cl-search{display:flex;align-items:center;gap:8px;background:var(--cl-soft);border-radius:12px;padding:0 12px;flex:0 0 auto;}
#sg5ClSheet .cl-search svg{width:18px;height:18px;flex:0 0 18px;stroke:var(--cl-ink2);fill:none;stroke-width:1.6;stroke-linecap:round;}
#sg5ClSheet .cl-search input{flex:1 1 auto;min-width:0;min-height:46px;border:0;outline:0;background:transparent;color:var(--cl-ink);font-family:var(--sans,sans-serif);font-size:.92rem;font-weight:600;}
#sg5ClSheet .cl-search input::placeholder{color:var(--cl-ink2);opacity:.85;}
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
        '<div class="cl-head"><h2 id="sg5ClT">정관·도정법 검색</h2><p class="cl-sub" id="sg5ClSub"></p></div>' +
        '<div class="cl-scope" id="sg5ClScope" role="tablist" aria-label="정관·도정법 보기 범위">' +
          '<button type="button" role="tab" data-cl-scope="charter" aria-selected="true">조합 정관</button>' +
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
      if (sb) { state.scope = sb.getAttribute('data-cl-scope'); state.detail = null; render(); try { bodyEl.scrollTop = 0; } catch (e0) {} return; }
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
    D.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sheet && !sheet.hidden) { if (state.detail) { state.detail = null; render(); } else close(); }
    });
  }

  function open(opts) {
    build();
    opts = opts || {};
    if (opts.scope) state.scope = opts.scope;
    if (opts.q != null) state.q = opts.q;
    if (opts.tag) state.tag = opts.tag;
    state.detail = null;
    lastFocus = D.activeElement;
    sheet.hidden = false;
    D.documentElement.style.overflow = 'hidden';
    D.body.style.overflow = 'hidden';
    qEl.value = state.q || '';
    var sub = sheet.querySelector('#sg5ClSub');
    if (DATA) {
      sub.textContent = '서금사5구역 조합정관 ' + DATA.charter.length + '조 · 도시정비법 ' + DATA.law.length + '조(2026. 7. 1. 시행) · 시행령 ' + (DATA.decrees || []).length + '조';
      render();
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
        sub.textContent = '서금사5구역 조합정관 ' + d.charter.length + '조 · 도시정비법 ' + d.law.length + '조(2026. 7. 1. 시행) · 시행령 ' + (d.decrees || []).length + '조';
        render();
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
    qEl.parentNode.style.display = isCheck ? 'none' : '';
    tagEl.hidden = isCheck || state.scope === 'compare';
    catEl.hidden = !isCheck;
    if (state.detail) { renderDetail(state.detail); return; }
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
          return '<div class="cl-side"><b>' + (l.kind === '시행령' ? '시행령 ' : '도정법 ') + esc(l.no) + ' ' + esc(l.title) + '</b>' +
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
      '<span class="no">' + (l.kind === '시행령' ? '도시정비법 시행령 ' : '도시 및 주거환경정비법 ') + esc(l.no) + '</span>' +
      '<span class="t">' + esc(l.title) + '</span>' +
      '<span class="s">' + esc(l.summary) + '</span><span class="more">전문 보기</span></button>';
  }
  function renderDetail(key) {
    var a = ALL_BY_KEY[key];
    if (!a) { state.detail = null; render(); return; }
    var isC = key.charAt(0) === 'c', isD = key.charAt(0) === 'd';
    var kicker = isC ? (a.chapter + ' · 제' + a.no + '조') : (isD ? '도시정비법 시행령 · ' + a.noLabel : '도시 및 주거환경정비법 · ' + a.noLabel);
    var rels = [];
    if (isC) {
      (REL[a.no] || []).forEach(function (l) { rels.push({ key: (l.kind === '시행령' ? 'd' : 'l') + l.no, label: (l.kind === '시행령' ? '도시정비법 시행령 ' : '도시 및 주거환경정비법 ') + l.no + ' ' + l.title }); });
    } else {
      (a.relates || []).forEach(function (no) { if (CH_BY_NO[no]) rels.push({ key: 'c' + no, label: '조합 정관 제' + no + '조 ' + CH_BY_NO[no].title }); });
    }
    var html = '<div class="cl-detail"><button type="button" class="cl-back">‹ 목록으로</button>' +
      '<div class="cl-dk">' + esc(kicker) + '</div><h3>' + esc(a.title) + '</h3>' +
      (isC ? '' : '<div class="cl-summary">' + esc(a.summary || '') + '</div>') +
      '<div class="cl-text">' + esc(a.text || '') + '</div>';
    if (rels.length) {
      html += '<div class="cl-subh">' + (isC ? '연결된 도정법 조문' : '연결된 정관 조문') + '</div><div class="cl-rel">' +
        rels.map(function (r) { return '<button type="button" class="cl-relbtn" data-cl-open="' + esc(r.key) + '">' + esc(r.label) + '</button>'; }).join('') + '</div>';
    }
    html += '</div>';
    cntEl.textContent = isC ? '조합 정관 제' + a.no + '조' : (isD ? '시행령 ' : '도정법 ') + a.noLabel;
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

  window.sg5OpenCharterLaw = open;
  window.sg5CloseCharterLaw = close;
  /* 첫 호출 전에 자료를 미리 받아 둔다(메뉴를 누르면 바로 열림) */
  setTimeout(function () { try { load().catch(function () {}); } catch (e) {} }, 1500);
})();
