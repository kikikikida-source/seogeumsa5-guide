/* ═══════════════════════════════════════════════════════════════════════════
   v310 · 사용자 요청 5건 (2026-12-12 01:05~01:09, #16015 · #16024 · #16031 · #16036 · #16070)
   ───────────────────────────────────────────────────────────────────────────
   ① '단지 정보. 숫자로 보기.' 카드 삭제 + '예상 안전마진'만 핵심 수치로 (#16015)
      — index.html 에서 그 섹션(#anStatsT)을 지웠고, 예상 안전마진은 핵심 수치
        그리드(#apNumbers)의 한 줄짜리 넓은 카드(is-wide)로 옮겼다. 값은 예전과 같이
        계산기·안전마진 기본값(#smKpi*)을 그대로 비추는 같은 id(#v250SpecMargin…)를 쓴다.
      — 남아 있는/다시 생기는 그 카드도 이 파일이 지운다.
   ② '총회·사무실 배포용 / A4 한 장 요약' 카드 삭제 (#16024) — v230 이 마운트하지 않는다.
   ③ '단톡방 1장 요약 / 오늘 내용, 이미지 한 장으로' 카드 삭제 (#16031) — v199 가 만들지 않는다.
      이미지 자체는 마이페이지 공유·수첩 공유가 window.SG5ShareOne(v255)으로 계속 만든다.
   ④ 스크롤할 때 상단에 떠서 내용을 가리던 요약 알약(6억 2,500만 · D-19 · 4/8) 삭제 (#16036)
      — v231 이 화면에 만들지 않는다. 남은 알약도 이 파일이 지운다.
   ⑤ '태그로 한눈에' 장점·유의 카드를 누르면 확인 화면으로 이동 (#16070)
      — 교통·학군·생활 → 2D 지도(입지 지도, 역·학군 항목 켜기), 일조 → 3D 일조,
        상품 → 사업 현황, 사업성 → 분담금·안전마진 계산기. 카드마다 '지도에서 보기 ›'
        같은 안내를 붙인다(v252 쪽 마크업 + 이 파일의 CSS).

   · 새 api/*.js 는 만들지 않는다(Vercel Hobby 12개 제한).
   · v308 3D 일조(sun3d) 코드는 건드리지 않는다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v310) return;
  window.__sg5v310 = 1;

  var V = 'v310';
  var D = document, W = window;

  function $(s, r) { try { return (r || D).querySelector(s); } catch (e) { return null; } }
  function $$(s, r) { try { return Array.prototype.slice.call((r || D).querySelectorAll(s)); } catch (e) { return []; } }
  function safe(tag, fn) {
    try { return fn(); } catch (e) { if (W.console && console.warn) console.warn('[v310] ' + tag, e && e.message); }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     CSS — 한 번만 주입
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* ── ① 핵심 수치 — 예상 안전마진 넓은 카드(한 줄 전체) ──────────────── */
    'html body #apNumbers .ap-rail.is-grid > .ap-card.is-wide{grid-column:1 / -1;}',
    'html body #apNumbers .ap-card.is-wide{',
    '  background:linear-gradient(112deg,rgba(14,159,110,.13) 0%,rgba(14,159,110,.045) 46%,rgba(14,159,110,0) 78%),var(--ap-tile,#FFFFFF);',
    '  border-color:rgba(14,159,110,.26);}',
    'html body #apNumbers .ap-card.is-wide .ap-num{color:#0E9F6E;}',
    'html body #apNumbers .ap-card.is-wide .ap-pill{background:rgba(14,159,110,.12);color:#0B7A55;}',
    'html[data-theme="dark"] body #apNumbers .ap-card.is-wide{',
    '  background:linear-gradient(112deg,rgba(74,222,155,.16) 0%,rgba(74,222,155,.045) 52%,rgba(74,222,155,0) 80%),var(--ap-tile,#141B25);',
    '  border-color:rgba(74,222,155,.28);}',
    'html[data-theme="dark"] body #apNumbers .ap-card.is-wide .ap-num{color:#4ADE9B;}',
    'html[data-theme="dark"] body #apNumbers .ap-card.is-wide .ap-pill{background:rgba(74,222,155,.16);color:#8DF0C0;}',
    'html body #apNumbers .ap-card.is-wide .ap-line{padding-right:16px;color:#17795A;}',
    'html[data-theme="dark"] body #apNumbers .ap-card.is-wide .ap-line{color:#8FD9BE;}',
    /* 큰 글자 모드(1열)에서도 폭을 그대로 */
    'html[data-sg5-fs] body #apNumbers .ap-rail.is-grid > .ap-card.is-wide{grid-column:1 / -1;}',

    /* ── ⑤ 태그 카드 — 누를 수 있는 카드임을 보이게 + '지도에서 보기 ›' ──── */
    'html body .v252-tagcard.has-go{cursor:pointer;-webkit-tap-highlight-color:transparent;',
    '  transition:transform .16s cubic-bezier(.22,.9,.32,1),box-shadow .16s ease,border-color .16s ease;}',
    'html body .v252-tagcard.has-go:active{transform:scale(.987);}',
    'html body .v252-tagcard.has-go:focus-visible{outline:2px solid rgba(10,122,255,.55);outline-offset:2px;}',
    'html body .v252-taggo{display:inline-flex;align-items:center;gap:3px;margin-top:8px;',
    '  font-size:.63rem;font-weight:800;letter-spacing:-.01em;color:#0A7AFF;}',
    'html body .v252-taggo i{font-style:normal;font-size:.78rem;line-height:1;opacity:.8;}',
    'html[data-theme="dark"] body .v252-taggo{color:#7CB8FF;}',
    '@media (prefers-reduced-motion:reduce){html body .v252-tagcard.has-go{transition:none;}}',

    /* ── 지운 카드가 캐시 화면에서 되살아나도 자리를 차지하지 않게 ─────────── */
    'html body #sg5A4Brief,html body #sg5ShareCard,html body .an-stats.v250-spec,',
    'html body #sg5StickyKpiCapsule,html body #anNotice,html body #phFeed{display:none !important;}',

    /* ── ⑤ 이동 확인 토스트 ───────────────────────────────────────────── */
    '#sg5V310Toast{position:fixed;left:50%;bottom:calc(var(--rv-tabbar-h,64px) + 20px);',
    '  transform:translate3d(-50%,10px,0);z-index:9600;max-width:calc(100vw - 48px);',
    '  padding:9px 15px;border-radius:999px;background:rgba(16,24,38,.92);color:#fff;',
    '  font-size:.72rem;font-weight:800;letter-spacing:-.01em;white-space:nowrap;',
    '  overflow:hidden;text-overflow:ellipsis;opacity:0;pointer-events:none;',
    '  transition:opacity .18s ease,transform .22s cubic-bezier(.22,.9,.32,1);}',
    '#sg5V310Toast.is-on{opacity:1;transform:translate3d(-50%,0,0);}',
    'html[data-theme="dark"] #sg5V310Toast{background:rgba(232,241,255,.94);color:#101820;}',
    '@media print{#sg5V310Toast{display:none !important;}}'
  ].join('\n');

  function injectCss() {
    var el = D.getElementById('sg5V310Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V310Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== V) { el.textContent = CSS; el.setAttribute('data-v', V); }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑤ 이동 확인 토스트 — v252 카드가 부른다
     ═══════════════════════════════════════════════════════════════════════ */
  var toastTimer = 0;
  W.sg5V310Toast = function (msg) {
    safe('toast', function () {
      var el = D.getElementById('sg5V310Toast');
      if (!el) {
        el = D.createElement('div');
        el.id = 'sg5V310Toast';
        el.setAttribute('role', 'status');
        el.setAttribute('aria-live', 'polite');
        D.body.appendChild(el);
      }
      el.textContent = msg || '';
      el.classList.add('is-on');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { el.classList.remove('is-on'); }, 1800);
    });
  };

  /* ═══════════════════════════════════════════════════════════════════════
     ①~④ 지운 카드 정리 — 캐시된 옛 HTML·늦게 붙는 사본까지
     ═══════════════════════════════════════════════════════════════════════ */
  function kill(el) { if (el && el.parentNode) el.parentNode.removeChild(el); }

  function sweep() {
    safe('stats', function () { $$('.an-stats.v250-spec, #anStatsT').forEach(function (el) {
      kill(el && el.closest ? (el.closest('.an-stats.v250-spec') || el) : el);
    }); });
    safe('a4', function () { kill($('#sg5A4Brief')); });
    safe('share', function () { kill($('#sg5ShareCard')); });
    safe('cap', function () { kill($('#sg5StickyKpiCapsule')); });
    safe('notice', function () { kill($('#anNotice')); });
    safe('feed', function () { kill($('#phFeed')); });
  }

  function watch() {
    if (!W.MutationObserver || !D.body) return;
    try {
      new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          var add = muts[i].addedNodes || [];
          for (var j = 0; j < add.length; j++) {
            var n = add[j];
            if (!n || n.nodeType !== 1) continue;
            if (n.id === 'sg5A4Brief' || n.id === 'sg5ShareCard' || n.id === 'sg5StickyKpiCapsule' ||
                n.id === 'anNotice' || n.id === 'phFeed' ||
                (n.classList && n.classList.contains('v250-spec'))) {
              kill(n);
            }
          }
        }
      }).observe(D.body, { childList: true, subtree: true });
    } catch (e) {}
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑥ 공지 카드를 지워도 '공지로 가기' 링크가 살아 있게 — 점프를 공지 모달로
     ═══════════════════════════════════════════════════════════════════════ */
  function patchJump() {
    if (!W.sg5JumpTo || W.sg5JumpTo.__v310) return;
    var orig = W.sg5JumpTo;
    var wrapped = function (id, opts) {
      if (id === 'anNotice' || id === 'anNoticeT') {
        if (typeof W.sg5OpenNoticeModal === 'function') {
          try { W.sg5OpenNoticeModal(); return false; } catch (e) {}
        }
        /* 모달이 아직 없으면 사업 현황으로라도 보낸다 */
        return orig.call(this, 'progress', opts);
      }
      return orig.apply(this, arguments);
    };
    wrapped.__v302 = orig.__v302;
    wrapped.__v200 = orig.__v200;
    wrapped.__v310 = 1;
    W.sg5JumpTo = wrapped;
    W.rvJumpTo = wrapped;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     부팅
     ═══════════════════════════════════════════════════════════════════════ */
  function boot() {
    safe('css', injectCss);
    safe('sweep', sweep);
    safe('watch', watch);
    safe('jump', patchJump);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 80); });
  else setTimeout(boot, 80);
  [700, 1800, 3600, 6500].forEach(function (ms) { setTimeout(function () { safe('late', sweep); safe('jump', patchJump); }, ms); });
})();
