/* ══════════════════════════════════════════════════════════════════════════
   v478 · UI/UX 7대 고도화 (v472 전수 점검에서 고른 7가지 중 동작이 필요한 부분)

   ② `사업 › 내 돈 계산` 첫 화면
      · 상단 `관심 평형 · 목표 분담금 고정` 배너를 값이 없을 때 1줄(44px)로.
      · `내 조건` 카드는 값이 없어도 한 줄 요약(‘설정하기 ▾’)으로 접어 두고,
        누르면 v390 의 편집칸(`#sg5CondRight`·`#sg5CondType`)이 그대로 열린다.
        (저장·적용·4개 계산기 연동 로직은 v330/v360/v390 그대로)
   ④ 자료실 `고시·공문` 타임라인 — 컨테이너 `.dtl` 높이를 현재 보이는 슬라이드
      높이에 맞춰 동기화(1번 카드 아래 182px 빈 공백 제거 · 화살표가 카드에 붙음).
   ⑥ 저대비 미세 텍스트 — JS 토큰 보정(v330 data-sg5ct)이 inline !important 로
      덮어쓴 색도 우리 AA 값으로 되돌린다(브랜드 버튼·FAQ 번호·사주 보기 등).
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v478) return;
  window.__sg5v478 = 1;

  var D = document, W = window;
  function $(id) { return D.getElementById(id); }
  function qs(s, r) { try { return (r || D).querySelector(s); } catch (e) { return null; } }
  function qsa(s, r) { try { return [].slice.call((r || D).querySelectorAll(s)); } catch (e) { return []; } }
  function isDark() { return D.documentElement.getAttribute('data-theme') === 'dark'; }
  function setImp(el, prop, val) {
    if (!el || !el.style) return;
    try { el.style.setProperty(prop, val, 'important'); } catch (e) { try { el.style[prop] = val; } catch (e2) {} }
  }
  function clearImp(el, prop) {
    if (!el || !el.style) return;
    try { el.style.removeProperty(prop); } catch (e) {}
  }

  /* ══════════════════════════════════════════════════════════════════════
     ② 내 돈 계산 — 배너 1줄 · 내 조건 요약 라벨
     ══════════════════════════════════════════════════════════════════════ */
  function syncPinbar() {
    qsa('#pane-biz .v252-pinbar').forEach(function (b) {
      var empty = /내 목표를 정해 두세요/.test(b.textContent || '');
      if (b.classList.contains('is-empty') !== empty) b.classList.toggle('is-empty', empty);
    });
  }
  function eokShort(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    var a = Math.floor(n / 100000000), b = Math.round((n % 100000000) / 10000);
    if (a && b) return a + '억 ' + b.toLocaleString('ko-KR') + '만 원';
    if (a) return a + '억 원';
    if (b) return b.toLocaleString('ko-KR') + '만 원';
    return '';
  }
  function syncCond() {
    var box = $('sg5MyCond');
    if (!box) return;
    var set = box.classList.contains('is-set');
    if (box.classList.contains('sg5-cond-unset') === set) box.classList.toggle('sg5-cond-unset', !set);
    var go = qs(':scope > .sg5cond-sum .sg5cond-sum-go', box);
    if (go) {
      var want = set ? '바꾸기' : '설정하기';
      for (var i = 0; i < go.childNodes.length; i++) {
        var n = go.childNodes[i];
        if (n.nodeType === 3 && (n.nodeValue || '').trim()) {
          if (n.nodeValue.trim() !== want) n.nodeValue = want;
          break;
        }
      }
    }
    /* 설정 전 요약 문구 — 아래 계산기 입력칸(#assetInput)의 지금 값을 그대로 보여 준다 */
    var v = qs(':scope > .sg5cond-sum .sg5cond-sum-v', box);
    if (v && !set) {
      var a = $('assetInput');
      var raw = a ? String(a.value || '').replace(/[^0-9]/g, '') : '';
      var num = parseInt(raw, 10) || 0;
      var hint = num > 0 ? ('아직 설정 전 · ' + eokShort(num) + ' 기준') : '아직 설정 전';
      if (v.getAttribute('data-unset') !== hint) v.setAttribute('data-unset', hint);
    }
    var sum = qs(':scope > .sg5cond-sum', box);
    if (sum) sum.setAttribute('aria-expanded', box.classList.contains('is-open') ? 'true' : 'false');
  }
  /* 저장·적용(sg5:mycond) 직후 — v390 의 다음 pass 를 기다리지 않고 바로 접힌 요약으로 맞춘다 */
  function eokNoUnit(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    var a = Math.floor(n / 100000000), b = Math.round((n % 100000000) / 10000);
    if (a && b) return a + '억 ' + b.toLocaleString('ko-KR') + '만';
    if (a) return a + '억';
    return b.toLocaleString('ko-KR') + '만';
  }
  function onMyCond() {
    var box = $('sg5MyCond');
    if (!box) return;
    var d = null;
    try { d = JSON.parse(W.localStorage.getItem('sg5_my_home_v1') || 'null'); } catch (e) {}
    if (d && Number(d.right) > 0) {
      box.classList.add('is-set');
      var v = qs(':scope > .sg5cond-sum .sg5cond-sum-v', box);
      if (v) {
        var sel = $('sg5CondType'), tn = '';
        if (sel) {
          var o = qsa('option', sel).filter(function (x) { return x.value === String(d.price); })[0];
          if (o) tn = (o.textContent || '').trim();
        }
        var t = '권리가액 ' + eokNoUnit(d.right) + '원' + (tn ? ' · ' + tn : '');
        if (v.textContent !== t) v.textContent = t;
      }
      if (!box.getAttribute('data-v390-init')) {
        box.setAttribute('data-v390-init', '1');
        box.classList.remove('is-open');
      }
    }
    syncCond();
  }
  function wireBiz() {
    var pane = $('pane-biz');
    if (!pane) return false;
    if (!pane.__v478Obs && W.MutationObserver) {
      pane.__v478Obs = 1;
      try {
        var mo = new MutationObserver(function () { syncPinbar(); syncCond(); });
        mo.observe(pane, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
      } catch (e) {}
    }
    syncPinbar();
    syncCond();
    return true;
  }

  /* ══════════════════════════════════════════════════════════════════════
     ④ 고시·공문 타임라인 — 현재 슬라이드 높이에 컨테이너 높이 동기화
     ══════════════════════════════════════════════════════════════════════ */
  var dtlRaf = 0, dtlTimer = 0;
  function dtlSync() {
    var tl = $('docTimeline');
    if (!tl || !tl.classList.contains('ap-snap')) return false;
    var list = qs('.dtl', tl);
    if (!list || !list.clientWidth) return false;
    var items = qsa(':scope > .dtl-item', list);
    if (!items.length) return false;
    var rl = list.getBoundingClientRect().left;
    var best = null, bd = 1e9;
    for (var i = 0; i < items.length; i++) {
      if (!items[i].getClientRects().length) continue;
      var d = Math.abs(items[i].getBoundingClientRect().left - rl);
      if (d < bd) { bd = d; best = items[i]; }
    }
    if (!best) return false;
    var cs = getComputedStyle(list);
    var pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    var ih = Math.ceil(best.getBoundingClientRect().height);
    var want = cs.boxSizing === 'border-box' ? ih + Math.ceil(pad) : ih;
    want = Math.max(0, want);
    var cur = parseFloat(list.style.height);
    if (!isFinite(cur) || Math.abs(cur - want) > 1) list.style.height = want + 'px';
    return true;
  }
  function dtlSoon() {
    if (dtlRaf) return;
    dtlRaf = requestAnimationFrame(function () { dtlRaf = 0; dtlSync(); });
  }
  function bindDtl() {
    var tl = $('docTimeline');
    if (!tl) return false;
    var list = qs('.dtl', tl);
    if (!list) return false;
    if (!list.__v478) {
      list.__v478 = 1;
      list.addEventListener('scroll', function () {
        dtlSoon();
        clearTimeout(dtlTimer);
        dtlTimer = setTimeout(dtlSync, 140);
      }, { passive: true });
      if (W.ResizeObserver) {
        try {
          var ro = new ResizeObserver(function () { dtlSync(); });
          ro.observe(list);
          ro.observe(tl);
        } catch (e) {}
      }
      W.addEventListener('resize', function () { dtlSync(); }, { passive: true });
      /* 스크롤 스냅이 붙은 뒤 한 번 더 */
      if ('onscrollend' in list) list.addEventListener('scrollend', dtlSync, { passive: true });
    }
    dtlSync();
    return tl.classList.contains('ap-snap');
  }
  function dtlHookNav() {
    ['rvShowTab', 'rvShowSub'].forEach(function (name) {
      var f = W[name];
      if (typeof f !== 'function' || f.__v478) return;
      var wrapped = function () {
        var out = f.apply(this, arguments);
        setTimeout(dtlSync, 80);
        setTimeout(dtlSync, 420);
        return out;
      };
      wrapped.__v478 = 1;
      try { W[name] = wrapped; } catch (e) {}
    });
  }

  /* ══════════════════════════════════════════════════════════════════════
     ⑥ 저대비 미세 텍스트 — inline !important 토큰 보정도 우리 값으로 고정
     ══════════════════════════════════════════════════════════════════════ */
  function fixAA() {
    var dk = isDark();
    /* ① 브랜드 버튼 — 다크 링크 토큰·자동 대비 보정이 글자색을 덮지 않게 */
    qsa('a.loc-btn.kakao').forEach(function (el) { setImp(el, 'color', '#191919'); });
    qsa('a.loc-btn.naver').forEach(function (el) { setImp(el, 'color', '#FFFFFF'); });
    qsa('a.ct-call').forEach(function (el) { setImp(el, 'color', '#FFFFFF'); });

    /* FAQ 번호 01~10 — opacity .8 + 적용된 진한 파랑 */
    qsa('.faq-num').forEach(function (el) {
      setImp(el, 'opacity', '1');
      setImp(el, 'color', dk ? '#8CC0FF' : '#1657C4');
    });

    /* 사주 보기 — #0A84FF(3.65:1) → #0066CC(5.57:1). v304 의 !important 를 inline 으로 이긴다 */
    qsa('#myeGo, #fortune .ft1-go').forEach(function (el) {
      setImp(el, 'background', '#0066CC');
      setImp(el, 'background-image', 'none');
      setImp(el, 'color', '#FFFFFF');
    });

    /* 소유주 인증 신청 */
    qsa('[data-sg5-owner-apply]').forEach(function (el) {
      setImp(el, 'background', '#0369A1');
      setImp(el, 'color', '#FFFFFF');
    });

    /* ＋ 비교 — 자동 보정이 바꾼 inline 색을 우리 값으로(활성일 때는 해제해 흰 글씨 유지) */
    qsa('.sg5-cmp-add').forEach(function (el) {
      if (el.classList.contains('is-on')) {
        clearImp(el, 'color'); clearImp(el, 'opacity');
      } else {
        /* v487 — 다크에서도 '선택된(파란) 평형 카드'의 흰 알약은 흰 바탕이므로 글자를 진한 파랑으로.
           (연파랑 #9CC8FF 를 얹어 흰 바탕에 1.73:1 로 깨지던 것) */
        var onCard = !!(el.closest && el.closest('.type-tab.active, .type-tab.is-on'));
        setImp(el, 'color', onCard ? '#0A63C4' : (dk ? '#9CC8FF' : '#0A56B8'));
        setImp(el, 'opacity', '1');
      }
    });

    /* 사주 빈 상태 보조문 */
    qsa('.mye-empty-sub').forEach(function (el) {
      setImp(el, 'opacity', '1');
      setImp(el, 'color', dk ? '#A7B2BF' : '#4B5563');
    });
  }

  /* ══════════════════════════════════════════════════════════════════════
     실행 · 재시도
     ══════════════════════════════════════════════════════════════════════ */
  function pass() {
    try { wireBiz(); } catch (e) {}
    try { bindDtl(); } catch (e) {}
    try { fixAA(); } catch (e) {}
  }
  function boot() {
    dtlHookNav();
    pass();
    [150, 400, 800, 1500, 2600, 4200, 6500].forEach(function (ms) { setTimeout(pass, ms); });
    var ticks = 0;
    var iv = setInterval(function () {
      pass();
      if (++ticks > 30) clearInterval(iv);
    }, 300);
    /* 탭·서브탭이 바뀌거나 테마가 바뀌면 다시 */
    try {
      new MutationObserver(function () { setTimeout(pass, 60); setTimeout(pass, 360); })
        .observe(D.body, { attributes: true, attributeFilter: ['data-rv-tab'] });
      new MutationObserver(function () { setTimeout(fixAA, 40); })
        .observe(D.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    } catch (e) {}
    D.addEventListener('click', function () {
      setTimeout(syncCond, 30);
      setTimeout(fixAA, 60);
    }, true);
    D.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'assetInput') setTimeout(syncCond, 20);
    }, true);
    D.addEventListener('sg5:mycond', function () { setTimeout(onMyCond, 30); });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();

  W.__sg5v478 = { pass: pass, dtlSync: dtlSync };
})();
