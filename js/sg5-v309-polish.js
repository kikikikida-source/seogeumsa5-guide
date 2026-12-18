/* ═══════════════════════════════════════════════════════════════════════════
   v309 · 사용자 요청 4건 (2026-12-12 00:21~00:26, #15843 · #15857 · #15864 · #15985)
   ───────────────────────────────────────────────────────────────────────────
   ① 홈 '이어서 하기' 카드 제거
      — v212(⑦)가 그리던 최근 방문 칩 카드를 없앴다(v212 쪽 renderRecent 도 비움).
        남아 있던 DOM·다시 생기는 DOM까지 이 파일이 정리한다.
   ② 하단 5탭바 정리
      — "푸른바탕의 표시 애니메이션은 필요없다" → 이동하는 물방울 인디케이터(.sg5-liq-drop) 제거
      — "흰색 바탕 라운딩이 왜 이중이냐, 한 개만, 그것도 반투명으로" →
        바깥 큰 흰 박스를 투명하게 비우고 안쪽 유리 캡슐 한 장만 남긴다(다크 모드 대응).
   ③ 2D 지도 구역 말풍선 — 구역명 배지 바로 아래에 지금 사업단계를 작은 흰 박스로 붙인다.
      (마크업은 index.html 의 bx-pill · um-zlab 생성부, 모양은 이 파일의 CSS)
   ④ '서.금사 지구 3개 구역 8,800세대 중 우리가 43%' 카드 제거
      — v242(⑤)가 마운트하지 않게 했고, 남은 '지구의 43%' 칩도 지운다.

   · 새 api/*.js 는 만들지 않는다(Vercel Hobby 12개 제한).
   · v308 3D 일조(sun3d) 코드는 건드리지 않는다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v309) return;
  window.__sg5v309 = 1;

  var V = 'v309';
  var D = document, W = window;

  function $(s, r) { try { return (r || D).querySelector(s); } catch (e) { return null; } }
  function $$(s, r) { try { return Array.prototype.slice.call((r || D).querySelectorAll(s)); } catch (e) { return []; } }
  function dark() { return D.documentElement.getAttribute('data-theme') === 'dark'; }
  function safe(tag, fn) {
    try { return fn(); } catch (e) { if (W.console && console.warn) console.warn('[v309] ' + tag, e && e.message); }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     CSS — 한 번만 주입
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* ── ① 홈 '이어서 하기' — 남아 있어도 자리·접근성에 안 남게 ──────────── */
    '#sg5V212Recent,.sg5-rc,.sg5-rc[hidden]{display:none !important;}',

    /* ── ② 하단 탭바 — 파란 물방울 인디케이터 없앰 ──────────────────────── */
    'html body .sg5-liq-bar .sg5-liq-drop,html body .sg5-liq-drop{display:none !important;opacity:0 !important;visibility:hidden !important;}',
    /* 활성 탭은 색으로만 구분 (파란 바탕 없음) */
    'html body .sg5-liq-bar .rv-tab.is-active{color:#0b63c8 !important;}',
    'html[data-theme="dark"] body .sg5-liq-bar .rv-tab.is-active{color:#9CC7FF !important;}',
    'html body .sg5-liq-bar .rv-tab.is-active span{font-weight:900;}',

    /* ── ③ 2D 지도 구역명 배지 + 사업단계 박스 ─────────────────────────── */
    /* 부산정비사업현황 지도(알약 라벨) */
    'html body .bx-pill .bx-st{position:absolute;left:50%;top:calc(100% + 3px);transform:translateX(-50%);',
    '  margin:0;padding:1px 5px 1.5px;border-radius:6px;background:#FFFFFF;color:#1B2A44;',
    '  border:1px solid rgba(15,32,64,.10);box-shadow:0 1px 3px rgba(9,25,50,.16);',
    '  font-style:normal;font-weight:800;font-size:.5rem;line-height:1.2;letter-spacing:-.02em;',
    '  white-space:nowrap;pointer-events:none;}',
    'html[data-theme="dark"] body .bx-pill .bx-st{background:#16233C;color:#D7E6FB;border-color:rgba(199,215,242,.32);',
    '  box-shadow:0 1px 3px rgba(0,0,0,.45);}',
    /* 통합 지도(입지 지도 · 부산정비사업현황 겹쳐 보기)의 구역 이름표 */
    'html body .um-zlab{position:relative;}',
    'html body .um-zlab .um-zlab-t{font-weight:inherit;font-size:inherit;letter-spacing:inherit;}',
    'html body .um-zlab .um-zlab-st{position:absolute;left:50%;top:calc(100% + 3px);transform:translateX(-50%);',
    '  margin:0;padding:1px 4px;border-radius:5px;background:#FFFFFF;color:#1B2A44;',
    '  border:1px solid rgba(15,32,64,.10);box-shadow:0 1px 2px rgba(9,25,50,.14);',
    '  font-style:normal;font-weight:800;font-size:.44rem;line-height:1.2;letter-spacing:-.02em;',
    '  white-space:nowrap;pointer-events:none;}',
    'html body .um-zlab.is-pt .um-zlab-st{font-size:.42rem;padding:0 3px;}',
    'html[data-theme="dark"] body .um-zlab .um-zlab-st{background:rgba(23,36,59,.96);color:#D7E6FB;',
    '  border-color:rgba(255,255,255,.16);box-shadow:0 1px 2px rgba(0,0,0,.4);}',
    '#rgMap.jb-sat .um-zlab .um-zlab-st{background:rgba(15,23,42,.92);color:#fff;border-color:rgba(255,255,255,.28);}',

    /* ── ④ 서.금사 지구 비중 카드 — 숨김(마운트도 막았지만 남은 사본 대비) ── */
    '#sg5DistrictShare{display:none !important;}'
  ].join('\n');

  function injectCss() {
    var el = D.getElementById('sg5V309Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V309Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== V) { el.textContent = CSS; el.setAttribute('data-v', V); }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ① 홈 '이어서 하기' — 남은 DOM 정리 (다시 생기면 또 지운다)
     ═══════════════════════════════════════════════════════════════════════ */
  function killRecent() {
    $$('#sg5V212Recent, .rv-pane > .sg5-rc').forEach(function (el) {
      if (el && el.parentNode) el.parentNode.removeChild(el);
    });
  }
  function watchRecent() {
    var pane = D.getElementById('pane-home');
    if (!pane || !W.MutationObserver) return;
    try {
      new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          var add = muts[i].addedNodes || [];
          for (var j = 0; j < add.length; j++) {
            var n = add[j];
            if (n && n.nodeType === 1 && (n.id === 'sg5V212Recent' || (n.classList && n.classList.contains('sg5-rc')))) {
              if (n.parentNode) n.parentNode.removeChild(n);
            }
          }
        }
      }).observe(pane, { childList: true });
    } catch (e) {}
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ② 하단 탭바 — 바깥 흰 박스 없애고 반투명 유리 캡슐 한 장만
     ═══════════════════════════════════════════════════════════════════════ */
  function paintTabbar() {
    var bar = $('nav.rv-tabbar') || $('.rv-tabbar');
    if (!bar) return;
    var S = bar.style;
    S.setProperty('background', 'transparent', 'important');
    S.setProperty('background-color', 'transparent', 'important');
    S.setProperty('background-image', 'none', 'important');
    S.setProperty('border', '0', 'important');
    S.setProperty('box-shadow', 'none', 'important');
    S.setProperty('-webkit-backdrop-filter', 'none', 'important');
    S.setProperty('backdrop-filter', 'none', 'important');

    var d = dark();
    var inner = bar.querySelector('.rv-tabbar-in');
    if (inner) {
      var I = inner.style;
      /* v456.4 — 자주 쓰는 메뉴를 끄는·날아가는 동안(html.qs-busy)에는 탭바 유리 블러를 끈다.
         움직이는 트랙이 탭바 바로 뒤를 지나가는데, 매 프레임 블러를 다시 계산하면
         안드로이드 GPU가 120Hz를 지키지 못한다(30~40fps). 그동안은 불투명 배경으로 대신한다. */
      var qsBusy = false;
      try { qsBusy = document.documentElement.classList.contains('qs-busy'); } catch (e) {}
      I.setProperty('background-color', 'transparent', 'important');
      /* v406 · 유리 탭바 비침 해소 — 라이트 .86/.80 · 다크 .92/.88 로 알파를 올린다(유리 질감은 inset 하이라이트로 유지) */
      I.setProperty('background-image', qsBusy
        ? (d ? 'linear-gradient(180deg,rgba(28,40,60,.97) 0%,rgba(18,26,40,.96) 100%)' : 'linear-gradient(180deg,rgba(255,255,255,.97) 0%,rgba(238,246,255,.95) 100%)')
        : (d ? 'linear-gradient(180deg,rgba(28,40,60,.92) 0%,rgba(18,26,40,.88) 100%)' : 'linear-gradient(180deg,rgba(255,255,255,.86) 0%,rgba(238,246,255,.80) 100%)'), 'important');
      I.setProperty('border', d ? '1px solid rgba(255,255,255,.20)' : '1px solid rgba(255,255,255,.72)', 'important');
      I.setProperty('box-shadow', d
        ? '0 14px 32px -16px rgba(2,10,26,.7), inset 0 1px 0 rgba(255,255,255,.22)'
        : '0 12px 30px -16px rgba(12,32,64,.42), inset 0 1px 0 rgba(255,255,255,.9)', 'important');
      I.setProperty('-webkit-backdrop-filter', qsBusy ? 'none' : 'blur(24px) saturate(180%)', 'important');
      I.setProperty('backdrop-filter', qsBusy ? 'none' : 'blur(24px) saturate(180%)', 'important');
    }
    /* 이동하는 파란 물방울은 DOM 에서도 없앤다 */
    $$('.sg5-liq-drop', bar).forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
  }
  function watchTabbar() {
    var bar = $('nav.rv-tabbar') || $('.rv-tabbar');
    if (!bar || !W.MutationObserver) return;
    try {
      new MutationObserver(function () { safe('tabbar-repaint', paintTabbar); })
        .observe(bar, { childList: true });
      new MutationObserver(function () { safe('theme-repaint', paintTabbar); })
        .observe(D.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      /* v456.4 — html.qs-busy 토글 때만 탭바 유리 on/off */
      var lastBusy = D.documentElement.classList.contains('qs-busy');
      new MutationObserver(function () {
        var b2 = D.documentElement.classList.contains('qs-busy');
        if (b2 === lastBusy) return;
        lastBusy = b2;
        safe('busy-repaint', paintTabbar);
      }).observe(D.documentElement, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ④ 서.금사 지구 비중 — '지구의 43%' 칩 정리
     ═══════════════════════════════════════════════════════════════════════ */
  function killDistrictChip() {
    $$('#v242RgChip').forEach(function (el) { if (el.parentNode) el.parentNode.removeChild(el); });
    var sec = D.getElementById('sg5DistrictShare');
    if (sec && sec.parentNode) sec.parentNode.removeChild(sec);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     실행
     ═══════════════════════════════════════════════════════════════════════ */
  function run() {
    safe('css', injectCss);
    safe('recent', killRecent);
    safe('recentWatch', watchRecent);
    safe('tabbar', paintTabbar);
    safe('tabbarWatch', watchTabbar);
    safe('district', killDistrictChip);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', run);
  else run();
  /* 늦게 도는 모듈(v212·v222·v237·v242) 뒤에 한 번 더 맞춘다 */
  [400, 1200, 2600, 5000].forEach(function (ms) {
    setTimeout(function () {
      safe('late-recent', killRecent);
      safe('late-tabbar', paintTabbar);
      safe('late-district', killDistrictChip);
    }, ms);
  });
  W.addEventListener('load', function () { setTimeout(run, 300); });
})();
