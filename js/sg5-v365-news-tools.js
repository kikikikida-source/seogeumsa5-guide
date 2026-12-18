/* ============================================================================
   v365 (2026-12-14) — 신문 기사 뷰어 메타 줄 도구 3종

   · 사용자가 네이버 뉴스(조선일보) 기사 화면을 보내며 "이런 기능을 해당
     위치쯤에 설치해 줘"라고 요청한 자리 — `조선일보 · 2026.12.14` 메타 줄의
     오른쪽 빈 곳에 [🔊 듣기] [가가 글자 크기] [↗ 공유] 세 버튼을 나란히 둔다.
   · 상단 우측 닫기(✕) 왼쪽에 붙어 있던 헤드폰 버튼은 없앴다(✕ 만 남는다).
     낭독 기능 자체는 그대로 — 새 🔊 버튼이 같은 아나운서(sg5NewsAudio)를 부른다.
   · 가가: 누르면 작게 / 보통 / 크게 / 아주 크게 네 단계 시트가 열리고, 고른
     단계는 localStorage(sg5_news_fs_v1)에 남아 다음 기사·다음 방문에도 유지된다.
     글자 크기는 카드의 data-nm-fsstep → CSS --nm-fs 로 본문·요약 불릿에만 걸린다.
   · ↗: v479 — 기사 카드 이미지로 공유한다(하단 파란 '이미지로 공유' 버튼을 걷어내고
     이 아이콘으로 옮겼다). window.sg5ShareCurrentArticle(버튼, 기사) 가 기사 이미지·전국날씨를
     만들고, 공유 중에는 버튼에 is-loading 회전 링을 띄운다. 그 함수가 없을 때만 예전
     링크·요약 글자 공유로 물러난다.
   · 이 파일은 index.html 이 그린 버튼을 위임(delegation)으로만 다룬다 —
     기사 26장을 다시 그려도 리스너를 새로 붙일 필요가 없다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5NewsTools) return;
  window.__sg5NewsTools = 1;

  var D = document, W = window;
  var FS_KEY = 'sg5_news_fs_v1';
  var STEPS = [
    { v: 0.92, label: '작게', sample: 13 },
    { v: 1, label: '보통', sample: 15 },
    { v: 1.12, label: '크게', sample: 18 },
    { v: 1.26, label: '아주 크게', sample: 21 }
  ];

  /* ── 0) 스타일 ─────────────────────────────────────────────────────── */
  var css = D.getElementById('sg5V365NewsToolsCss');
  if (!css) {
    css = D.createElement('style');
    css.id = 'sg5V365NewsToolsCss';
    (D.head || D.documentElement).appendChild(css);
  }
  css.textContent = [
    /* 글자 크기 시트 — 버튼 아래에 뜨는 작은 카드 */
    '#sg5NmFsPop{position:fixed;z-index:1200;display:none;flex-direction:column;gap:1px;min-width:172px;padding:7px;',
    '  border-radius:14px;border:1px solid rgba(60,50,30,.14);background:rgba(255,255,255,.97);',
    '  box-shadow:0 18px 44px -14px rgba(28,22,10,.44),0 2px 8px rgba(28,22,10,.1);',
    '  -webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);font-family:inherit}',
    '#sg5NmFsPop.is-open{display:flex}',
    '#sg5NmFsPop .nm-fs-opt{display:flex;align-items:center;gap:10px;height:42px;padding:0 10px;border:0;border-radius:10px;',
    '  background:transparent;color:#2B2822;font-family:inherit;font-size:14px;font-weight:600;letter-spacing:-.01em;',
    '  text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '#sg5NmFsPop .nm-fs-opt:active{background:rgba(90,74,40,.08)}',
    '#sg5NmFsPop .nm-fs-opt.is-on{background:rgba(22,136,240,.12);color:#0B5CD6;font-weight:800}',
    '#sg5NmFsPop .nm-fs-sa{flex:0 0 auto;width:26px;text-align:center;line-height:1;font-weight:800;color:inherit}',
    '#sg5NmFsPop .nm-fs-lb{flex:1 1 auto}',
    '#sg5NmFsPop .nm-fs-ck{flex:0 0 auto;width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2.4;',
    '  stroke-linecap:round;stroke-linejoin:round;opacity:0}',
    '#sg5NmFsPop .nm-fs-opt.is-on .nm-fs-ck{opacity:1}',
    /* 한 줄 알림 — 화면 아래 중앙, 손을 막지 않는다 */
    '#sg5NmToast{position:fixed;left:50%;bottom:calc(96px + env(safe-area-inset-bottom,0px));z-index:1300;',
    '  transform:translate(-50%,10px);padding:10px 18px;border-radius:999px;background:rgba(26,23,18,.92);color:#fff;',
    '  font-family:inherit;font-size:13px;font-weight:700;letter-spacing:-.01em;white-space:nowrap;max-width:88vw;',
    '  overflow:hidden;text-overflow:ellipsis;opacity:0;pointer-events:none;transition:opacity .2s,transform .22s}',
    '#sg5NmToast.is-on{opacity:1;transform:translate(-50%,0)}',
    '@media (prefers-reduced-motion: reduce){#sg5NmToast{transition:opacity .01s}}'
  ].join('\n');

  /* ── 1) 글자 크기 ───────────────────────────────────────────────────── */
  function card() { return D.getElementById('newsModalCard'); }

  function readFs() {
    var n = -1;
    try { n = parseInt(W.localStorage.getItem(FS_KEY), 10); } catch (e) {}
    return (n >= 0 && n < STEPS.length) ? n : 1;
  }

  var fs = readFs();

  function paintFs() {
    var c = card();
    if (!c) return;
    c.setAttribute('data-nm-fsstep', String(fs));   /* 카드에는 다른 이름 — 버튼 [data-nm-fs] 와 헷갈리지 않게 */
    var btns = c.querySelectorAll('[data-nm-fs]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-label', '글자 크기 · ' + STEPS[fs].label);
      btns[i].setAttribute('title', '글자 크기 — 지금 ' + STEPS[fs].label);
    }
    if (pop) {
      var opts = pop.querySelectorAll('.nm-fs-opt');
      for (var k = 0; k < opts.length; k++) {
        opts[k].classList.toggle('is-on', Number(opts[k].getAttribute('data-step')) === fs);
        opts[k].setAttribute('aria-checked', Number(opts[k].getAttribute('data-step')) === fs ? 'true' : 'false');
      }
    }
  }

  function setFs(n) {
    n = Math.max(0, Math.min(STEPS.length - 1, Number(n) || 0));
    fs = n;
    try { W.localStorage.setItem(FS_KEY, String(fs)); } catch (e) {}
    paintFs();
  }

  /* ── 2) 글자 크기 시트 ─────────────────────────────────────────────── */
  var pop = null;
  var popFor = null;
  var popOpen = false;

  function buildPop() {
    var el = D.createElement('div');
    el.id = 'sg5NmFsPop';
    el.setAttribute('role', 'menu');
    el.setAttribute('aria-label', '기사 글자 크기');
    var html = '';
    for (var i = 0; i < STEPS.length; i++) {
      html += '<button type="button" class="nm-fs-opt" role="menuitemradio" aria-checked="false" data-step="' + i + '">'
            + '<span class="nm-fs-sa" aria-hidden="true" style="font-size:' + STEPS[i].sample + 'px">가</span>'
            + '<span class="nm-fs-lb">' + STEPS[i].label + '</span>'
            + '<svg class="nm-fs-ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 6.6"/></svg>'
            + '</button>';
    }
    el.innerHTML = html;
    (D.body || D.documentElement).appendChild(el);
    el.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.nm-fs-opt');
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      setFs(Number(b.getAttribute('data-step')));
      closePop();
    });
    return el;
  }

  function openPop(btn) {
    if (!pop) pop = buildPop();
    popFor = btn || null;
    pop.classList.add('is-open');
    popOpen = true;
    paintFs();
    paintAnchor();
    if (btn) { btn.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
  }

  function closePop() {
    if (!pop) return;
    pop.classList.remove('is-open');
    popOpen = false;
    if (popFor) {
      popFor.classList.remove('is-open');
      popFor.setAttribute('aria-expanded', 'false');
      popFor = null;
    }
  }

  /* 시트를 누른 버튼 바로 아래 오른쪽 정렬로 — 화면 밖으로 나가지 않게 보정 */
  function paintAnchor() {
    if (!popOpen || !pop || !popFor) return;
    var r = popFor.getBoundingClientRect();
    var w = pop.offsetWidth || 172;
    var h = pop.offsetHeight || 190;
    var vw = W.innerWidth || 390, vh = W.innerHeight || 844;
    var left = Math.max(8, Math.min(vw - w - 8, r.right - w));
    var top = r.bottom + 6;
    if (top + h > vh - 12) top = Math.max(12, r.top - h - 6);
    pop.style.left = Math.round(left) + 'px';
    pop.style.top = Math.round(top) + 'px';
  }

  /* ── 3) 공유 ───────────────────────────────────────────────────────── */
  var toastEl = null, toastTimer = null;

  function toast(text) {
    if (!toastEl) {
      toastEl = D.createElement('div');
      toastEl.id = 'sg5NmToast';
      toastEl.setAttribute('role', 'status');
      (D.body || D.documentElement).appendChild(toastEl);
    }
    toastEl.textContent = text;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2000);
  }

  function itemAt(idx) {
    var list = (W.sg5NewsList && W.sg5NewsList()) || [];
    var n = (typeof idx === 'number' && idx >= 0) ? idx
          : (W.sg5NewsIndexNow ? W.sg5NewsIndexNow() : -1);
    return list[n] || null;
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    try {
      var ta = D.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      (D.body || D.documentElement).appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      var ok = D.execCommand('copy');
      ta.parentNode.removeChild(ta);
      return !!ok;
    } catch (e) { return false; }
  }

  function shareAt(idx) {
    var item = itemAt(idx);
    if (!item) return;
    var title = String(item.title || '서금사5구역 오늘의 신문').replace(/\s+/g, ' ').trim();
    var summary = String(item.summary || '').replace(/\s+/g, ' ').trim();
    var url = String(item.url || '');
    var text = summary ? (summary + (url ? '\n' + url : '')) : url;

    if (navigator.share) {
      var payload = { title: title };
      if (summary) payload.text = summary;
      if (url) payload.url = url;
      navigator.share(payload)['catch'](function (err) {
        if (err && err.name === 'AbortError') return;
        copyText(text).then(function (ok) {
          toast(ok ? '공유 시트를 열 수 없어 링크를 복사했습니다' : '링크 공유를 지원하지 않는 환경입니다');
        });
      });
      return;
    }
    copyText(text).then(function (ok) {
      toast(ok ? '기사 링크를 복사했습니다 — 카톡에 붙여넣으세요' : '링크를 복사하지 못했습니다');
    });
  }

  /* ── 4) 버튼 연결 (위임) ───────────────────────────────────────────── */
  function onDocClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;

    var fsBtn = t.closest('[data-nm-fs]');
    if (fsBtn) {
      e.preventDefault();
      if (popOpen && popFor === fsBtn) { closePop(); return; }
      openPop(fsBtn);
      return;
    }
    var shBtn = t.closest('[data-nm-share]');
    if (shBtn) {
      e.preventDefault();
      var shIdx = Number(shBtn.getAttribute('data-nm-share'));
      /* v479 — 상단 공유 아이콘(↗)은 기사 카드 이미지 공유. */
      if (typeof W.sg5ShareCurrentArticle === 'function') {
        W.sg5ShareCurrentArticle(shBtn, itemAt(shIdx));
      } else {
        shareAt(shIdx);
      }
      return;
    }
    /* 시트 밖을 누르면 닫는다 */
    if (popOpen && pop && !pop.contains(t)) {
      var inBtn = t.closest('[data-nm-fs]');
      if (!inBtn) closePop();
    }
  }

  /* 캡처 단계 — 슬라이드·터치 모듈이 click 을 멈춰도 도구 버튼은 그대로 동작한다 */
  D.addEventListener('click', onDocClick, true);
  D.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && popOpen) closePop();
  }, true);
  W.addEventListener('resize', paintAnchor);
  D.addEventListener('scroll', function () { if (popOpen) closePop(); }, true);

  /* 모달을 열 때마다 지금 기사들의 버튼 라벨을 저장된 단계로 맞춘다 */
  function refresh() { paintFs(); }

  /* 기사 26장은 열 때·지면이 바뀔 때 다시 그려진다 — 새로 그린 슬라이드의
     버튼 라벨도 저장된 단계로 맞춰 두고, 모달이 닫히면 시트를 접는다. */
  function watch() {
    var stage = D.getElementById('newsFlipStage');
    if (stage && W.MutationObserver) {
      new W.MutationObserver(function () { paintFs(); })
        .observe(stage, { childList: true });
    }
    var backdrop = D.getElementById('newsModal');
    if (backdrop && W.MutationObserver) {
      new W.MutationObserver(function () {
        if (!backdrop.classList.contains('open') && popOpen) closePop();
      }).observe(backdrop, { attributes: true, attributeFilter: ['class'] });
    }
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { refresh(); watch(); });
  else { refresh(); watch(); }

  /* 검증용 */
  window.sg5NewsTools = {
    toast: toast,
    fs: function () { return fs; },
    setFs: function (n) { setFs(n); return fs; },
    open: function (i) { var c = card(); var b = c && c.querySelector('.nm-slide[data-nm-idx="' + i + '"] [data-nm-fs]'); if (b) openPop(b); return popOpen; },
    close: function () { closePop(); return popOpen; },
    share: function (i) { shareAt(i); },
    isOpen: function () { return popOpen; }
  };
})();
