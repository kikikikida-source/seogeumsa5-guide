/* ══════════════════════════════════════════════════════════════════════════════
   v533 · UI/UX 6대 관점 정리 (2026-12-23) — 시세·뉴스 · 소통 탭 1~6번 전체 적용

   ① [정보 구조]  시세·뉴스 상단 세부 탭(`전체 / 실거래·전국매물 / 뉴스·속보 / 분양·빅데이터`)과
      바로 아래 뉴스 분야 필터의 `전체` 가 같은 말로 겹치던 것을, 분야 필터의 전체 칩을
      `전체 30건`(지면의 실제 기사 수, 동적)으로 바꿔 역할을 구분한다.
      (라벨 원본은 js/sg5-v240-ios3.js 의 mountNewsCat 이 만들고, 접힘 상태에서 숨겨지던
       건수 em 을 전체 칩에서만 다시 보이게 한다.)
   ② [레이아웃]   기사 카드마다 두 번씩 있던 `저장` 텍스트 —
      스와이프 오른쪽 힌트(.sg5sw-hint)의 `저장` 라벨과 스와이프 왼쪽 동작(.sg5sw-act.save)의
      `저장` — 중 겹치는 힌트 쪽 글자만 걷어 낸다. ★ 북마크 버튼(.v199-star)·aria-label·
      스와이프 저장/공유/읽음 동작은 그대로 둔다. → 카드마다 `저장` 은 1개.
   ③ [내비게이션] 뉴스 분야 필터 바(.ig3-newscat)를 헤더 + 세부 탭 바로 아래 sticky 로 고정.
      카드의 머리줄(오늘 지면 · 비중 보기)은 세부 탭 바 뒤로 지나가게 두어(카드 top 을
      칩 줄이 세부 탭 아래에 딱 닿도록 offset) 화면에는 칩 줄만 슬림하게 남는다.
      z-index 55 (세부 탭 60 · 헤더 80 · 하단 내비 9000 아래). 비중 보기로 펼친 카드는 sticky 해제.
   ④ [사용성]    소통 > 사랑방: 정적 호스팅(/api/* 미응답)에서도 실패 원인을 자연스럽게 안내하고
      `Q&A` · `자료실` · `오프라인 사랑방 안내` 바로가기 3개를 준다(js/sg5-v314-community.js).
      목록 로딩 실패 시 글쓰기 FAB 는 숨김 + aria-disabled(오작동 방지), 연결되면 정상 복귀.
   ⑤ [동선]      뉴스·속보 하단 `옆 동네 속보` 13건을 최신 4건만 기본 노출하고
      `9건 더 보기 ▾` / `접기 ▴` 토글(건수 동적)로 접는다. 바로 아래 `구역 비교` 진입이 짧아진다.
   ⑥ [어포던스]  · 동행 사랑방 약도의 `크게 보기` 를 1개로 정리(약도 위 pill 버튼만 남기고
        약도 안 role=button·탭 힌트 제거) + 홈 연락 카드와 같은 `네이버지도` 링크 추가.
      · `전국 날씨 지도` 펼치기 화살표를 실제 상태와 맞춰 ▾(접힘) / ▴(펼침) 로 바꾸고
        aria-expanded 를 동기화한다.

   원칙: 기능·ID·저장소 키·기존 공유/읽음 상태는 그대로. 다른 모듈이 늦게 다시 그려도
   MutationObserver 로 되맞춘다.
   ══════════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v533) return;
  window.__sg5v533 = 1;

  var D = document, W = window;
  var NB_DEFAULT = 4;     /* 옆 동네 속보 기본 노출 건수 */
  var nbOpen = false;

  var CSS = [
    /* ── ① 분야 필터 전체 칩: `전체 30건` — 접힘 상태에서도 건수를 보인다 ───────── */
    'html:root[data-theme] #news .ig3-newscat:not(.v402-nc-open) .ig3-chip[data-cat="all"] em {',
    '  display: inline !important; margin-left: 1px; font-weight: 800;',
    '}',

    /* ── ③ 분야 필터 바 sticky — 헤더 + 세부 탭 바로 아래 ─────────────────────── */
    'html:root[data-theme] body #news .ig3-newscat {',
    '  position: sticky !important;',
    '  top: var(--v533-nc-top, calc(var(--sg5-hdr-h-z, 66px) + var(--v250-nav-h, 62px) - 45px)) !important;',
    '  z-index: 55 !important;',
    '}',
    'html:root[data-theme] body #news .ig3-newscat.v402-nc-open {',
    '  position: relative !important; top: auto !important;',
    '}',
    /* v276-perf 의 `html body *:not(#rvHeader)…:not(#nmImgZoom)…{backdrop-filter:none!important}` 는 :not() 안의 ID 2개로
       (2, ~27, 2) 특이성을 가진다. 이 막대는 ID 3개(#pane-market #mkt-news #news) + important 로 이겨 유리 흐림을 되살린다. */
    'html:root[data-theme="light"] body #pane-market #mkt-news #news .ig3-newscat.v533-nc-stuck:not(.v402-nc-open) {',
    '  background: rgba(255,255,255,.94) !important;',
    '  -webkit-backdrop-filter: blur(16px) saturate(150%) !important;',
    '  backdrop-filter: blur(16px) saturate(150%) !important;',
    '  box-shadow: 0 12px 22px -16px rgba(15,23,42,.5) !important;',
    '}',
    'html:root[data-theme="dark"] body #pane-market #mkt-news #news .ig3-newscat.v533-nc-stuck:not(.v402-nc-open) {',
    '  background: rgba(24,24,27,.93) !important;',
    '  -webkit-backdrop-filter: blur(16px) saturate(150%) !important;',
    '  backdrop-filter: blur(16px) saturate(150%) !important;',
    '  box-shadow: 0 12px 22px -16px rgba(0,0,0,.92) !important;',
    '}',

    /* ── ③ v534 · 분야 필터를 1줄 가로 레일로(고정 높이 ~52px) + `비중 보기 ▾` 를
       칩 줄 오른쪽에 붙여, 고정 중에도 세부 탭 뒤로 숨지 않고 누를 수 있게 한다 ──── */
    'html:root[data-theme] body #news .ig3-newscat:not(.v402-nc-open) .ig3-chips {',
    '  flex-wrap: nowrap !important; overflow-x: auto !important; overflow-y: hidden !important;',
    '  -webkit-overflow-scrolling: touch; scrollbar-width: none; gap: 4px !important;',
    '}',
    'html:root[data-theme] body #news .ig3-newscat:not(.v402-nc-open) .ig3-chips::-webkit-scrollbar { display: none; }',
    /* 마지막 칩이 `비중 보기` 버튼 밑으로 들어가지 않도록 끝에 여백 칸을 둔다 */
    'html:root[data-theme] body #news .ig3-newscat:not(.v402-nc-open) .ig3-chips::after { content: ""; flex: 0 0 82px; }',
    /* 가로 레일이 되면 v245 apple120 가 점·화살표 띰(.a120-nav 46px)을 끼워 넣어 고정 높이가 다시 두꺼워진다 — 숨긴다 */
    'html:root[data-theme] body #news .ig3-newscat .a120-nav { display: none !important; }',
    'html:root[data-theme] body #news .ig3-newscat:not(.v402-nc-open) .ig3-chip { flex: 0 0 auto !important; }',
    'html:root[data-theme] body #news .ig3-newscat:not(.v402-nc-open) .v402-nc-more {',
    '  position: absolute !important; right: 12px; bottom: 15px; z-index: 3;',
    '  background: #fff !important; border-color: rgba(60,60,67,.18) !important;',
    '  box-shadow: 0 1px 5px rgba(15,23,42,.12);',
    '}',
    'html:root[data-theme="dark"] body #news .ig3-newscat:not(.v402-nc-open) .v402-nc-more {',
    '  background: #1C1C1E !important; border-color: rgba(255,255,255,.18) !important;',
    '  box-shadow: 0 1px 5px rgba(0,0,0,.5);',
    '}',
    /* 버튼 왼쪽으로 밀려 드는 칩을 부드럽게 가리는 페이드 */
    'html:root[data-theme] body #news .ig3-newscat:not(.v402-nc-open) .v402-nc-more::before {',
    '  content: ""; position: absolute; right: 100%; top: 0; width: 20px; height: 100%;',
    '  background: linear-gradient(90deg, rgba(255,255,255,0), #fff); pointer-events: none;',
    '}',
    'html:root[data-theme="dark"] body #news .ig3-newscat:not(.v402-nc-open) .v402-nc-more::before {',
    '  background: linear-gradient(90deg, rgba(28,28,30,0), #1C1C1E);',
    '}',

    /* ── ⑤ 옆 동네 속보 — 기본 4건 + 더 보기/접기 ────────────────────────────── */
    'html:root[data-theme] body #dlTimeline .dl-tl-item.v533-nb-hide { display: none !important; }',
    'html:root[data-theme] body #neighbor .v533-nb-more {',
    '  display: flex; align-items: center; justify-content: center; gap: 6px;',
    '  width: 100%; min-height: 44px; margin: 8px 0 2px; padding: 0 12px;',
    '  border: 1px solid rgba(15,23,42,.12); border-radius: 13px;',
    '  background: rgba(49,130,246,.07); color: #1F6FD0;',
    '  font-family: inherit; font-size: 13px; font-weight: 800; letter-spacing: -.01em;',
    '  cursor: pointer; -webkit-tap-highlight-color: transparent; touch-action: manipulation;',
    '}',
    'html:root[data-theme] body #neighbor .v533-nb-more:active { transform: scale(.99); }',
    'html:root[data-theme] body #neighbor .v533-nb-more i { font-style: normal; font-size: 11px; line-height: 1; }',
    'html:root[data-theme="dark"] body #neighbor .v533-nb-more {',
    '  background: rgba(90,160,255,.13); color: #7FB4FF; border-color: rgba(255,255,255,.14);',
    '}',

    /* ── ⑥ 전국 날씨 지도 토글 화살표 — 회전 대신 글자 ▾ / ▴ ──────────────────── */
    'html:root[data-theme] body #sg5WxMapCard.is-open .wxm-cv { transform: none !important; }',

    /* ── ⑥ 동행 사랑방 네이버지도 링크 (홈 연락 카드와 같은 주소) ───────────────── */
    'html:root[data-theme] body #lounge .lounge-btns { flex-wrap: wrap; gap: 6px; }',
    'html:root[data-theme] body #lounge .lounge-btn { min-width: 0; white-space: nowrap; }',
    'html:root[data-theme="light"] body #lounge .lounge-btn.naver {',
    '  background: #E6F8EE !important; color: #056B38 !important; border: 1px solid #BFE9CF !important;',
    '}',
    'html:root[data-theme="dark"] body #lounge .lounge-btn.naver {',
    '  background: rgba(3,199,90,.16) !important; color: #6FE3A6 !important; border: 1px solid rgba(3,199,90,.3) !important;',
    '}'
  ].join('\n');

  function $(id) { return D.getElementById(id); }
  function qsa(sel, root) {
    try { return [].slice.call((root || D).querySelectorAll(sel)); } catch (e) { return []; }
  }
  function safe(fn) { try { return fn(); } catch (e) { try { console.warn('[v533]', e); } catch (e2) {} } }

  function injectCss() {
    var el = $('sg5V533Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V533Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== 'v533') {
      el.textContent = CSS;
      el.setAttribute('data-v', 'v533');
    }
  }

  /* ══ ① 분야 필터 `전체 30건` — 라벨에 건수 단위가 없으면 채워 넣는다 ═══════════ */
  function fixAllChip() {
    qsa('#news .ig3-newscat .ig3-chip[data-cat="all"]').forEach(function (chip) {
      var em = chip.querySelector('em');
      if (em && !/건\s*$/.test(em.textContent || '')) {
        em.textContent = String(em.textContent || '').trim() + '건';
      }
    });
  }

  /* ══ ② 기사 카드의 중복 `저장` 라벨 제거 (오른쪽 스와이프 힌트 쪽 글자만) ═════ */
  function dedupeNewsSave() {
    qsa('#newsPaperRoot .np-item .sg5sw-hint b').forEach(function (b) {
      if (b.parentNode) b.parentNode.removeChild(b);
    });
  }

  /* ══ ③ 분야 필터 바 sticky 좌표 · 고정 상태 ═══════════════════════════════════ */
  function measureSticky() {
    var card = D.querySelector('#news .ig3-newscat');
    if (!card) return;
    var chips = card.querySelector('.ig3-chips');
    if (!chips) return;
    var nav = D.querySelector('#pane-market > .v250-nav') || D.querySelector('#pane-market .v250-nav');
    var navH = nav ? nav.getBoundingClientRect().height : 62;
    var rootCS = W.getComputedStyle(D.documentElement);
    var hdrH = parseFloat(rootCS.getPropertyValue('--sg5-hdr-h-z')) ||
               parseFloat(rootCS.getPropertyValue('--sg5-hdr-h')) || 66;
    var cr = card.getBoundingClientRect(), chr = chips.getBoundingClientRect();
    if (!cr.height || !chr.height) return;
    var off = chr.top - cr.top;                /* 카드 위쪽 여백 + 머리줄 + 사이 간격 */
    var top = Math.round(hdrH + navH - off);   /* 칩 줄 윗변이 세부 탭 바 아래에 딱 닿게 */
    if (top < 0) top = 0;
    var cur = card.style.getPropertyValue('--v533-nc-top');
    if (cur !== top + 'px') card.style.setProperty('--v533-nc-top', top + 'px');
    card.__v533Top = top;
    updateStuck(card);
  }

  function updateStuck(card) {
    card = card || D.querySelector('#news .ig3-newscat');
    if (!card) return;
    var top = card.__v533Top;
    if (typeof top !== 'number') return;
    var r = card.getBoundingClientRect();
    var stuck = !card.classList.contains('v402-nc-open') && Math.abs(r.top - top) <= 0.8;
    if (card.classList.contains('v533-nc-stuck') !== stuck) card.classList.toggle('v533-nc-stuck', stuck);
  }

  var rafId = 0;
  function onScroll() {
    if (rafId) return;
    rafId = requestAnimationFrame(function () {
      rafId = 0;
      safe(updateStuck);
    });
  }

  /* ══ ⑤ 옆 동네 속보 — 최신 4건만 노출 + `N건 더 보기 ▾` / `접기 ▴` ════════════ */
  function applyNb() {
    var tl = $('dlTimeline');
    if (!tl) return;
    var items = qsa('.dl-tl-item', tl);
    var total = items.length;
    var rest = Math.max(0, total - NB_DEFAULT);
    var btn = $('v533NbMore');
    if (total <= NB_DEFAULT) {
      if (btn) btn.hidden = true;
      items.forEach(function (it) { it.classList.remove('v533-nb-hide'); });
      return;
    }
    items.forEach(function (it, i) {
      it.classList.toggle('v533-nb-hide', !nbOpen && i >= NB_DEFAULT);
    });
    if (!btn) {
      btn = D.createElement('button');
      btn.type = 'button';
      btn.id = 'v533NbMore';
      btn.className = 'v533-nb-more';
      btn.setAttribute('aria-controls', 'dlTimeline');
      btn.addEventListener('click', function () {
        nbOpen = !nbOpen;
        applyNb();
        try { if (W.SG5 && typeof W.SG5.haptic === 'function') W.SG5.haptic(); } catch (e) {}
      });
      tl.insertAdjacentElement('afterend', btn);
    }
    btn.hidden = false;
    btn.setAttribute('aria-expanded', nbOpen ? 'true' : 'false');
    var want = nbOpen ? '접기' : (rest + '건 더 보기');
    var span = btn.querySelector('span');
    if (!span) { btn.innerHTML = '<span></span><i aria-hidden="true"></i>'; span = btn.querySelector('span'); }
    if (span.textContent !== want) span.textContent = want;
    var i = btn.querySelector('i');
    if (i && i.textContent !== (nbOpen ? '▴' : '▾')) i.textContent = nbOpen ? '▴' : '▾';
  }

  /* ══ ④ 정적 환경 글쓰기 FAB 잠금 안내 ═════════════════════════════════════════ */
  function syncOfflineFab() {
    var fab = $('sg5cmFab');
    if (!fab) return;
    var off = D.body.classList.contains('sg5cm-offline');
    if (off) {
      if (fab.getAttribute('aria-disabled') !== 'true') fab.setAttribute('aria-disabled', 'true');
      if (fab.getAttribute('tabindex') !== '-1') fab.setAttribute('tabindex', '-1');
    } else {
      if (fab.hasAttribute('aria-disabled')) fab.removeAttribute('aria-disabled');
      if (fab.getAttribute('tabindex') === '-1') fab.removeAttribute('tabindex');
    }
  }

  /* ══ ⑥ 전국 날씨 지도 토글 화살표 · aria-expanded 동기화 ═════════════════════ */
  function syncWxArrow() {
    var card = $('sg5WxMapCard');
    if (!card) return;
    var open = card.classList.contains('is-open');
    var cv = card.querySelector('.wxm-cv');
    if (cv) {
      var ch = open ? '▴' : '▾';
      if (cv.textContent !== ch) cv.textContent = ch;
    }
    var tg = card.querySelector('[data-wxm-toggle]');
    if (tg) {
      var want = open ? 'true' : 'false';
      if (tg.getAttribute('aria-expanded') !== want) tg.setAttribute('aria-expanded', want);
      var lab = tg.querySelector('.wxm-cta-l');
      if (lab && lab.textContent !== (open ? '접기' : '펼치기')) lab.textContent = open ? '접기' : '펼치기';
    }
  }

  var queued = 0;
  function runAll() {
    queued = 0;
    safe(injectCss);
    safe(fixAllChip);
    safe(dedupeNewsSave);
    safe(measureSticky);
    safe(ensureNb);
    safe(syncOfflineFab);
    safe(syncWxArrow);
  }
  function ensureNb() { applyNb(); }
  function kick() {
    if (queued) return;
    queued = setTimeout(runAll, 60);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', runAll);
  runAll();
  [180, 500, 1100, 2200, 4200, 7500].forEach(function (ms) { setTimeout(runAll, ms); });

  W.addEventListener('scroll', onScroll, { passive: true });
  W.addEventListener('resize', function () { setTimeout(function () { safe(measureSticky); }, 80); });

  /* ══ ③ 고정 중 `비중 보기`를 누르면 펼친 카드가 문서 흐름 자리(화면 밖)로 돌아가므로
         그 카드가 보이도록 세부 탭 바로 아래로 스크롤을 맞춰 준다 ═══════════════ */
  D.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('#news .ig3-newscat .v402-nc-more') : null;
    if (!t) return;
    var card = t.closest('.ig3-newscat');
    if (!card || !card.classList.contains('v533-nc-stuck')) return;
    setTimeout(function () {
      safe(function () {
        if (!card.classList.contains('v402-nc-open')) return;
        var nav = D.querySelector('#pane-market > .v250-nav') || D.querySelector('#pane-market .v250-nav');
        var navH = nav ? nav.getBoundingClientRect().height : 62;
        var rootCS = W.getComputedStyle(D.documentElement);
        var hdrH = parseFloat(rootCS.getPropertyValue('--sg5-hdr-h-z')) ||
                   parseFloat(rootCS.getPropertyValue('--sg5-hdr-h')) || 66;
        var top = card.getBoundingClientRect().top + W.scrollY - (hdrH + navH);
        W.scrollTo(0, Math.max(0, top));
      });
    }, 40);
  }, true);

  /* 탭·서브탭·날씨 토글·더 보기 클릭 뒤 되맞춤 */
  D.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    if (t.closest('[data-wxm-toggle]')) { setTimeout(function () { safe(syncWxArrow); }, 30); return; }
    if (t.closest('.rv-tab, .rv-subtab, .sg5-uni-t, [data-cm-tab]')) {
      setTimeout(kick, 30); setTimeout(kick, 400); setTimeout(kick, 1100);
    }
  }, true);

  try {
    if (W.MutationObserver) {
      var news = $('news');
      if (news) new MutationObserver(function () { kick(); setTimeout(function () { safe(measureSticky); safe(dedupeNewsSave); safe(fixAllChip); }, 120); })
        .observe(news, { childList: true, subtree: true });
      var paper = $('newsPaperRoot');
      if (paper) new MutationObserver(function () { setTimeout(function () { safe(dedupeNewsSave); safe(fixAllChip); }, 30); })
        .observe(paper, { childList: true, subtree: true });
      var tl = $('dlTimeline');
      if (tl) new MutationObserver(function () { setTimeout(function () { safe(applyNb); }, 30); })
        .observe(tl, { childList: true });
      var comments = $('comments');
      if (comments) new MutationObserver(function () { setTimeout(function () { safe(syncOfflineFab); }, 30); })
        .observe(comments, { childList: true, subtree: true });
    }
  } catch (e) {}

  W.__sg5V533 = { runAll: runAll, applyNb: applyNb, measureSticky: measureSticky, syncWxArrow: syncWxArrow, NB_DEFAULT: NB_DEFAULT };
})();
