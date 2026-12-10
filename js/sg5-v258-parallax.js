/* v257 — 상단 띠 배경 패럴랙스 (A · 무광 그라데이션 메시 · 절반 세기)
   · 범위: 헤더 바로 아래 ~ 홈 제목 구간(첫 카드 위)까지만. 카드가 덮는 본문에는 깔지 않는다.
   · 이동: 스크롤 × 0.14, transform: translate3d 만 사용(top/left·filter·background-position 변경 없음)
   · prefers-reduced-motion: 레이어는 그대로 두고 이동만 완전히 멈춘다.
   · 스크롤 외 애니메이션 없음(부유·깜빡임 없음). */
(function () {
  'use strict';
  if (window.__sg5v258) return;
  window.__sg5v258 = { rate: 0.14, band: null, layer: null };

  var HOST_ID = 'sg5v258Band';
  var RATE = 0.14;
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  var CSS = ''
    + '#' + HOST_ID + '{position:absolute;left:0;right:0;top:0;height:64px;z-index:-1;'
    + 'pointer-events:none;overflow:hidden;contain:paint;contain:layout style;'
    /* 아래 끝은 카드 위에서 옅게 사라지게 — 띠가 선처럼 끊겨 보이지 않도록 */
    + '-webkit-mask-image:linear-gradient(180deg,#000 0%,#000 86%,rgba(0,0,0,0) 100%);'
    + 'mask-image:linear-gradient(180deg,#000 0%,#000 86%,rgba(0,0,0,0) 100%);}'
    + '#' + HOST_ID + '>i{position:absolute;left:0;right:0;top:0;height:256px;display:block;'
    + 'pointer-events:none;will-change:transform;backface-visibility:hidden;transform:translate3d(0,0,0);'
    /* 라이트 — 샘플 A의 절반 불투명도. 베이지 성분은 더 낮춰(0.35→0.05) 블루 중심으로. */
    + 'background:'
    + 'linear-gradient(180deg,rgba(198,222,240,.27) 0%,rgba(226,238,247,.15) 40%,rgba(226,214,196,.045) 62%,rgba(204,226,242,.21) 100%),'
    + 'radial-gradient(70% 140% at 8% 40%,rgba(2,132,199,.17) 0%,rgba(2,132,199,0) 72%),'
    + 'radial-gradient(64% 130% at 88% 55%,rgba(56,189,248,.17) 0%,rgba(56,189,248,0) 72%),'
    + 'radial-gradient(56% 120% at 40% 62%,rgba(198,176,144,.05) 0%,rgba(198,176,144,0) 76%),'
    + 'radial-gradient(60% 130% at 92% 88%,rgba(2,132,199,.13) 0%,rgba(2,132,199,0) 72%),'
    + 'radial-gradient(60% 130% at 6% 92%,rgba(56,189,248,.14) 0%,rgba(56,189,248,0) 72%);'
    /* 다크 — 배경이 어두워 같은 값이면 안 보인다. 밝은 블루 계열로 조금 올린다. */
    + '}'
    + ':root[data-theme="dark"] #' + HOST_ID + '>i{background:'
    + 'linear-gradient(180deg,rgba(30,64,120,.23) 0%,rgba(14,82,140,.13) 46%,rgba(30,64,120,.20) 100%),'
    + 'radial-gradient(70% 140% at 8% 40%,rgba(14,165,233,.155) 0%,rgba(14,165,233,0) 72%),'
    + 'radial-gradient(64% 130% at 88% 55%,rgba(59,130,246,.155) 0%,rgba(59,130,246,0) 72%),'
    + 'radial-gradient(56% 120% at 40% 62%,rgba(30,64,120,.23) 0%,rgba(30,64,120,0) 76%),'
    + 'radial-gradient(60% 130% at 92% 88%,rgba(14,165,233,.13) 0%,rgba(14,165,233,0) 72%),'
    + 'radial-gradient(60% 130% at 6% 92%,rgba(59,130,246,.12) 0%,rgba(59,130,246,0) 72%);'
    + '}';

  function addStyle() {
    if (document.getElementById(HOST_ID + 'Css')) return;
    var s = document.createElement('style');
    s.id = HOST_ID + 'Css';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function measure() {
    var host = document.getElementById(HOST_ID);
    if (!host) return;
    var hdr = document.querySelector('.rv-header');
    if (!hdr) return;
    var st0 = window.__sg5v258;
    var scroll = window.pageYOffset || document.documentElement.scrollTop || 0;
    /* 띠는 페이지 맨 위에 붙는 장식이라, 위치·높이는 '맨 위일 때' 한 번만 잰다.
       헤더가 sticky 라서 스크롤한 뒤에 재면 값이 스크롤만큼 밀린다. */
    if (scroll >= 2 && st0.top) return;
    var hb = Math.round(hdr.getBoundingClientRect().bottom + scroll);  /* 헤더 아래 끝 */
    if (!(hb > 0)) return;
    var gap = 0, i, el;
    var q = document.querySelector('#anQuick');
    if (q && q.getBoundingClientRect().height) {
      gap = q.getBoundingClientRect().top + scroll - hb;              /* 첫 카드 위 끝 */
    }
    if (!(gap > 20)) gap = 64;
    /* 어떤 카드도 띠 아래로 들어오지 않게 한 번 더 좁힌다 */
    var secs = document.querySelectorAll('.rv-pane.is-active .section');
    for (i = 0; i < secs.length; i++) {
      el = secs[i];
      if (!el.getBoundingClientRect().height) continue;
      var st = el.getBoundingClientRect().top + scroll - hb;
      if (st > 20 && st < gap) gap = st;
      if (st > 20) break;
    }
    var h = Math.round(gap);
    if (h > 170) h = 170;
    host.style.top = hb + 'px';
    host.style.height = h + 'px';
    var layer = host.firstChild;
    if (layer) {
      layer.style.height = (h * 4) + 'px';
      layer.style.top = (-h * 1.5) + 'px';
    }
    st0.top = hb;
    st0.bandH = h;
    st0.limit = hb + h + 140;
  }

  function move() {
    var st = window.__sg5v258;
    if (!st.layer) return;
    /* v276 — 프레임당 한 번 읽어 둔 위치를 함께 쓴다(pageYOffset 직접 읽기는 문서 전체 재배치) */
    var y = (window.SG5Perf && window.SG5Perf.y) ? window.SG5Perf.y()
      : (window.pageYOffset || document.documentElement.scrollTop || 0);
    st.layer.style.transform = 'translate3d(0,' + (y * RATE).toFixed(2) + 'px,0)';
  }

  function build() {
    if (document.getElementById(HOST_ID)) return;
    if (!document.querySelector('.rv-header')) return;
    addStyle();
    var host = document.createElement('div');
    host.id = HOST_ID;
    host.setAttribute('aria-hidden', 'true');
    var layer = document.createElement('i');
    host.appendChild(layer);
    document.body.appendChild(host);
    window.__sg5v258.band = host;
    window.__sg5v258.layer = layer;
    measure();
    move();
    if (!reduce) {
      var raf = 0;
      window.addEventListener('scroll', function () {
        if (raf) return;
        raf = requestAnimationFrame(function () { raf = 0; move(); });
      }, { passive: true });
    }
    {
      /* 위치 재측정은 동작 줄이기에서도 필요하다(이동만 멈춘다) */
      var rt = 0;
      function remeasure() {
        if (rt) clearTimeout(rt);
        rt = setTimeout(function () { measure(); if (!reduce) move(); }, 180);
      }
      window.addEventListener('resize', remeasure, { passive: true });
      window.addEventListener('orientationchange', remeasure, { passive: true });
      /* 글자 크기(보통·크게·아주 크게) 전환은 root font-size 를 바꾼다 */
      if (window.ResizeObserver && document.documentElement) {
        try { new ResizeObserver(remeasure).observe(document.documentElement); } catch (e) {}
      }
      /* 글자 크기(아주 크게)는 .rv-panes 에 zoom 을 건다 → 첫 카드 위치가 바뀐다 */
      if (window.MutationObserver) {
        try {
          new MutationObserver(remeasure).observe(document.documentElement, {
            attributes: true, attributeFilter: ['data-sg5-fs', 'class']
          });
        } catch (e) {}
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build, { once: true });
  } else {
    build();
  }
  /* 홈 카드(#anQuick)가 늦게 그려지는 경우 한 번 더 */
  window.addEventListener('load', function () {
    setTimeout(function () {
      if (!document.getElementById(HOST_ID)) build();
      else { measure(); if (!reduce) move(); }
    }, 400);
  });
})();
