/* ═══════════════════════════════════════════════════════════════════════════
   v222 · iOS 18 ~ iOS 26 Liquid Glass — 디자인 구성 · 모션 12종 전수 적용
   ───────────────────────────────────────────────────────────────────────────
   1) 플로팅 리퀴드 글래스 하단 탭바 + 스크롤 축소
   2) 탭바 물방울(Droplet) 인디케이터 + 드래그 탭 전환
   3) 플로팅 글래스 툴바 — 스페큘러 하이라이트 · 터치 위치 글로우
   4) 줌 트랜지션(Zoom Morph) — 카드에서 모달이 자라나고 원위치로 수렴
   5) 본문 어디서나 오른쪽 스와이프로 닫기 (가로 스크롤·지도·슬라이더 예외)
   6) 끝단 러버밴딩 + 상단 헤더 아래 Progressive Edge Blur
   7) 유리 돋보기 슬라이더 썸 (Liquid Glass Thumb)
   8) 스위치 젤리 모핑
   9) 다이나믹 아일랜드 알림 필
  10) 길게 누르기 컨텍스트 미리보기 (420ms · 이동 8px 취소)
  11) Large Title 스크롤 축소 · 크로스페이드
  12) 대각선 빛 쉬머 스켈레톤
   · 새 파일은 이 모듈 하나뿐 — CSS도 이 파일이 <style>로 한 번만 주입한다.
   · index.html 에는 <script> 한 줄만 붙는다(빌드 스크립트가 idempotent 하게 관리).
   · 기존 v166 뒤로가기 · v204 당겨서 새로고침 · v219 iOS 모션과 충돌하지 않게
     모두 문서 레벨 캡처에서 '관찰만' 하고, 필요한 순간에만 손을 댄다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v222) return;
  window.__sg5v222 = 1;
  var V = 'v222';
  var D = document, W = window;
  var REDUCE = false;
  try { REDUCE = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function raf(fn) { return (W.requestAnimationFrame || function (f) { return setTimeout(f, 16); })(fn); }
  function guard(n, fn) { try { fn(); } catch (e) { if (W.console && console.warn) console.warn('[sg5-v222] ' + n, e); } }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function narr(v) { return parseInt(v, 10) || 0; }

  function shown(el) {
    if (!el || el.nodeType !== 1 || !el.isConnected) return false;
    if (el.hidden) return false;
    var cs;
    try { cs = W.getComputedStyle(el); } catch (e) { return false; }
    if (!cs || cs.display === 'none' || cs.visibility === 'hidden') return false;
    if (parseFloat(cs.opacity || '1') < 0.05) return false;
    var r = el.getBoundingClientRect();
    return r.width > 2 && r.height > 2;
  }
  function rectOf(el) { try { return el.getBoundingClientRect(); } catch (e) { return null; } }
  function within(el, stop) {
    var er = el.getBoundingClientRect(), sr = stop.getBoundingClientRect();
    var z = stop.offsetWidth ? (sr.width / stop.offsetWidth) : 1;
    if (!z || !isFinite(z)) z = 1;
    return { x: (er.left - sr.left) / z, y: (er.top - sr.top) / z, w: er.width / z, h: er.height / z };
  }
  function zOf(el) {
    var z = 0, n = el, g = 0;
    while (n && n.nodeType === 1 && g++ < 30) {
      var v = narr(W.getComputedStyle(n).zIndex);
      if (v > z) z = v;
      n = n.parentElement;
    }
    return z;
  }
  function haptic(ms) {
    if (REDUCE) return;
    try { if (W.navigator && W.navigator.vibrate) W.navigator.vibrate(ms || 8); } catch (e) {}
  }

  /* ── 모달 · 시트 뿌리 (v166 목록 + v200/v220 신규) ───────────────────── */
  var ROOT_SEL = [
    '[role="dialog"][aria-modal="true"]',
    '.news-modal-backdrop', '.pdf-modal-backdrop', '.att-modal', '.att-zoom', '.sky-sheet',
    '.rv-sheet', '#lightbox', '.cmt-photo-modal', '.arc-modal-backdrop', '.pwa-modal',
    '.sens-modal-bd', '.sg5-rank-modal', '.sg5-qe-modal', '.ai-chat-modal', '.sg5-auth-backdrop',
    '.mye-cap-modal', '.sg5is-modal', '.jb-sheet', '.sg5v-modal', '.sg5-zoom-modal',
    '.um-card.is-fs', '.v200-modal', '.sg5-mp-modal'
  ].join(',');

  var SURFACE_SEL = [
    '.news-modal', '.pdf-modal', '.rv-sheet-card', '.pwa-card', '.sg5-rank-card', '.sg5is-card',
    '.mye-cap-card', '.arc-modal', '.jb-panel', '.v220-sheet', '.sg5v-card', '.sg5-zoom-card',
    '.sg5-qe-card', '.ai-chat-panel', '.sg5-auth-card', '.att-card', '.cmt-photo-card',
    '[role="document"]', '.v200-card-modal', '.v200-brief', '.v200-noti', '.sens-modal',
    '.sky-sheet-card', '.um-panel'
  ].join(',');

  var CLOSE_SEL = '[data-close],[data-sg5is-close],[data-att-close],[data-own-close],'
    + '[data-sg5v-close],[aria-label="닫기"],[aria-label="상세 닫기"],'
    + '.news-modal-close,.pdf-modal-close,.sens-modal-x,.sg5is-x,.jb-x,.sky-sheet-x,'
    + '.rv-sheet-x,.sg5-qe-close,.att-zoom-x,.cmt-photo-close,.arc-modal-x,.sg5-auth-x,'
    + '.mye-cap-x,.sg5-vclose,.sg5-dz-btn.close,.v220-x,.v200-x,#jbFs';

  /* ══════════════════════════════════════════════════════════════════════════
     CSS — 한 번만 주입
     ══════════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* 공통 */
    ':root{--sg5-liq-ease:cubic-bezier(.22,1,.36,1);--sg5-liq-spring:cubic-bezier(.2,1.35,.32,1);}',

    /* ── 1) 플로팅 리퀴드 글래스 탭바 ─────────────────────────────────── */
    'html body .rv-tabbar.sg5-liq-bar{left:12px;right:12px;bottom:calc(9px + env(safe-area-inset-bottom,0px));touch-action:pan-y;user-select:none;',
    'padding:0;border:0;border-radius:999px;background:transparent !important;',
    '-webkit-backdrop-filter:none !important;backdrop-filter:none !important;box-shadow:none !important;z-index:900;}',
    'html body .rv-tabbar.sg5-liq-bar .rv-tabbar-in{position:relative;display:grid;grid-template-columns:repeat(5,1fr);',
    'gap:0;max-width:560px;height:62px;padding:6px 7px;margin:0 auto;box-sizing:border-box;border-radius:999px;overflow:hidden;',
    'background:linear-gradient(180deg,rgba(44,62,88,.58) 0%,rgba(12,22,38,.5) 100%);',
    '-webkit-backdrop-filter:blur(22px) saturate(180%);backdrop-filter:blur(22px) saturate(180%);',
    'border:1px solid rgba(255,255,255,.24);',
    'box-shadow:0 16px 38px -14px rgba(2,10,26,.8),0 2px 10px rgba(2,10,26,.3),',
    'inset 0 1px 0 rgba(255,255,255,.46),inset 0 -1px 0 rgba(255,255,255,.08);',
    'transition:height .34s var(--sg5-liq-ease),padding .34s var(--sg5-liq-ease),background .3s ease,box-shadow .3s ease;}',
    'html body .rv-tabbar.sg5-liq-bar .rv-tabbar-in::before{content:"";position:absolute;inset:0;border-radius:inherit;',
    'pointer-events:none;z-index:3;opacity:.92;mix-blend-mode:screen;',
    'background:radial-gradient(130% 96% at 10% -24%,rgba(255,255,255,.55) 0%,rgba(255,255,255,0) 56%),',
    'linear-gradient(102deg,rgba(255,255,255,0) 38%,rgba(255,255,255,.2) 48%,rgba(255,255,255,0) 58%);}',
    'html body .sg5-liq-bar .rv-tab{position:relative;z-index:2;background:transparent !important;border:0;',
    'color:#93a4ba;transition:color .26s ease,transform .3s var(--sg5-liq-spring);}',
    'html body .sg5-liq-bar .rv-tab svg.ic{transition:transform .34s var(--sg5-liq-spring);}',
    'html body .sg5-liq-bar .rv-tab span{transition:opacity .24s ease,max-height .3s var(--sg5-liq-ease),transform .3s var(--sg5-liq-ease);max-height:16px;overflow:hidden;}',
    'html body .sg5-liq-bar .rv-tab.is-active{color:#ffffff !important;background:transparent !important;}',
    'html body .sg5-liq-bar .rv-tab.is-active::before{display:none !important;content:none !important;}',
    'html body .sg5-liq-bar .rv-tab:active{transform:scale(.94);}',
    'html body .sg5-liq-bar.is-slim .rv-tabbar-in{height:52px;padding:4px 7px;}',
    'html body .sg5-liq-bar.is-slim .rv-tab span{opacity:0;max-height:0;transform:translateY(5px);}',
    'html body .sg5-liq-bar.is-slim .rv-tab svg.ic{transform:scale(1.08);}',
    'html body .sg5-liq-bar.is-slim .rv-n{top:1px;}',
    ':root[data-theme="light"] .sg5-liq-bar .rv-tabbar-in{background:linear-gradient(180deg,rgba(255,255,255,.72) 0%,rgba(238,246,255,.62) 100%);',
    'border-color:rgba(255,255,255,.92);box-shadow:0 16px 34px -16px rgba(12,32,64,.45),0 2px 8px rgba(12,32,64,.08),inset 0 1px 0 rgba(255,255,255,.9),inset 0 -1px 0 rgba(120,160,210,.14);}',
    ':root[data-theme="light"] .sg5-liq-bar .rv-tab{color:#5d6b7e;}',
    ':root[data-theme="light"] .sg5-liq-bar .rv-tab.is-active{color:#0b63c8 !important;}',

    /* ── 2) 물방울 인디케이터 ─────────────────────────────────────────── */
    '.sg5-liq-drop{position:absolute;left:0;top:0;width:0;height:0;border-radius:999px;z-index:1;pointer-events:none;opacity:0;',
    'background:radial-gradient(126% 150% at 32% 14%,rgba(255,255,255,.52) 0%,rgba(255,255,255,.16) 44%,rgba(120,190,255,.16) 72%,rgba(64,150,255,.12) 100%);',
    'box-shadow:inset 0 1px 0 rgba(255,255,255,.62),inset 0 -2px 6px rgba(0,80,180,.2),',
    '0 6px 18px -8px rgba(0,130,255,.6),0 0 0 1px rgba(255,255,255,.16);',
    'transform:translate3d(var(--x,0px),var(--y,0px),0) scaleX(var(--sx,1));',
    'transition:transform .46s var(--sg5-liq-spring),width .46s var(--sg5-liq-spring),height .46s var(--sg5-liq-spring),opacity .2s ease;',
    'will-change:transform,width,height;}',
    '.sg5-liq-drop::after{content:"";position:absolute;inset:2px;border-radius:inherit;',
    'background:linear-gradient(180deg,rgba(84,190,255,.28) 0%,rgba(20,120,235,.18) 100%);}',
    '.sg5-liq-drop.is-drag{--sx:1.14;}',
    ':root[data-theme="light"] .sg5-liq-drop{background:radial-gradient(126% 150% at 32% 14%,rgba(255,255,255,.95) 0%,rgba(214,236,255,.7) 46%,rgba(150,206,255,.4) 76%,rgba(110,185,255,.28) 100%);',
    'box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -2px 5px rgba(110,170,230,.3),0 5px 15px -6px rgba(10,110,230,.5),0 0 0 1px rgba(255,255,255,.7);}',
    ':root[data-theme="light"] .sg5-liq-drop::after{background:linear-gradient(180deg,rgba(120,187,255,.42) 0%,rgba(40,140,255,.26) 100%);}',

    /* ── 3) 플로팅 글래스 툴바 ────────────────────────────────────────── */
    /* v460 · `.to-top`(맨 위로)은 fixed 플로팅 버튼 — position:relative 를 주면 문서 끝으로 떨어진다(제외) */
    'html body .rv-util,html body .um-hk,html body .um-tg,html body .bx-map-btn{position:relative;}',
    'html body .rv-util,html body .to-top,html body .um-hk,html body .um-tg,html body .bx-map-btn{',
    'background:linear-gradient(180deg,rgba(255,255,255,.22) 0%,rgba(255,255,255,.07) 100%) !important;',
    '-webkit-backdrop-filter:blur(14px) saturate(175%);backdrop-filter:blur(14px) saturate(175%);',
    'border:1px solid rgba(255,255,255,.34) !important;color:#f2f8ff !important;',
    'box-shadow:0 8px 20px -10px rgba(2,12,30,.7),inset 0 1px 0 rgba(255,255,255,.52) !important;',
    'transition:box-shadow .3s ease,transform .28s var(--sg5-liq-spring),background .3s ease,color .26s ease,opacity .22s ease,visibility .22s ease;}',
    'html body .rv-util::before,html body .to-top::before,html body .um-hk::before,html body .um-tg::before,html body .bx-map-btn::before{',
    'content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .28s ease;',
    'background:radial-gradient(78px 78px at var(--gx,50%) var(--gy,50%),rgba(180,225,255,.55) 0%,rgba(150,210,255,.18) 42%,rgba(150,210,255,0) 72%);}',
    'html body .rv-util.is-glow::before,html body .to-top.is-glow::before,html body .um-hk.is-glow::before,',
    'html body .um-tg.is-glow::before,html body .bx-map-btn.is-glow::before{opacity:1;}',
    'html body .to-top{color:#eaf6ff !important;}',
    /* v471 — 라이트 모드: 흰 유리 위 흰 화살표(#eaf6ff, 대비 1.1:1)를 고대비 파랑으로 보정 */
    ':root[data-theme="light"] body .to-top{background:linear-gradient(180deg,rgba(255,255,255,.94) 0%,rgba(240,247,255,.86) 100%) !important;border-color:rgba(15,23,42,.10) !important;color:#007AFF !important;box-shadow:0 8px 18px -10px rgba(20,50,100,.45),inset 0 1px 0 rgba(255,255,255,.95) !important;}',
    'html body .to-top svg.ic{position:relative;z-index:1;}',
    'html body .um-hk{border-color:rgba(255,255,255,.4) !important;color:#eaf6ff !important;}',
    'html body .um-hk[aria-expanded="true"]{background:linear-gradient(180deg,rgba(56,160,255,.8),rgba(18,110,220,.72)) !important;color:#fff !important;}',
    'html body .um-tg.is-on{background:linear-gradient(180deg,rgba(56,160,255,.8),rgba(18,110,220,.72)) !important;color:#fff !important;}',
    ':root[data-theme="light"] html body .rv-util,:root[data-theme="light"] html body .to-top,',
    ':root[data-theme="light"] html body .um-hk,:root[data-theme="light"] html body .um-tg,',
    ':root[data-theme="light"] html body .bx-map-btn{background:linear-gradient(180deg,rgba(255,255,255,.92) 0%,rgba(240,247,255,.78) 100%) !important;',
    'border-color:rgba(255,255,255,.95) !important;color:#1d2b41 !important;',
    'box-shadow:0 8px 18px -10px rgba(20,50,100,.45),inset 0 1px 0 rgba(255,255,255,.95) !important;}',
    ':root[data-theme="light"] html body .um-hk[aria-expanded="true"],:root[data-theme="light"] html body .um-tg.is-on{color:#fff !important;}',

    /* ── 6) Progressive Edge Blur ────────────────────────────────────── */
    /* v471 — 상단 가장자리 페이드 막(blur/그라데이션)은 스크롤 시 글자를 뿌옇게 덮어 제거 */
    '.sg5-liq-edge{display:none !important;position:fixed;top:0;left:0;right:0;height:30px;z-index:79;pointer-events:none;opacity:0;',
    '-webkit-backdrop-filter:blur(9px) saturate(140%);backdrop-filter:blur(9px) saturate(140%);',
    '-webkit-mask-image:linear-gradient(to bottom,rgba(0,0,0,.95) 0%,rgba(0,0,0,.55) 46%,rgba(0,0,0,0) 100%);',
    'mask-image:linear-gradient(to bottom,rgba(0,0,0,.95) 0%,rgba(0,0,0,.55) 46%,rgba(0,0,0,0) 100%);',
    'transition:opacity .3s ease;will-change:opacity,transform;}',
    '.sg5-liq-edge::after{content:"";position:absolute;inset:0;',
    'background:linear-gradient(to bottom,rgba(6,20,40,.4) 0%,rgba(6,20,40,.12) 55%,rgba(6,20,40,0) 100%);}',
    ':root[data-theme="light"] .sg5-liq-edge::after{background:linear-gradient(to bottom,rgba(247,243,233,.20) 0%,rgba(247,243,233,.05) 55%,rgba(247,243,233,0) 100%);}',

    /* ── 7) 유리 돋보기 슬라이더 ──────────────────────────────────────── */
    'html:root input[type="range"]::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;margin-top:-10.5px;',
    'border-radius:50%;border:0;',
    'background:radial-gradient(118% 118% at 32% 24%,rgba(255,255,255,.98) 0%,rgba(255,255,255,.74) 38%,rgba(214,233,255,.6) 66%,rgba(158,196,240,.5) 100%);',
    'box-shadow:0 3px 10px rgba(9,20,38,.3),inset 0 1px 1px rgba(255,255,255,.98),inset 0 -2px 5px rgba(120,160,210,.4),0 0 0 .5px rgba(9,20,38,.1);',
    'transition:width .2s var(--sg5-liq-spring),height .2s var(--sg5-liq-spring),margin .2s var(--sg5-liq-spring),box-shadow .24s ease;}',
    'html:root input[type="range"].sg5-range::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;margin-top:-10.5px;',
    'border-radius:50%;border:0;',
    'background:radial-gradient(118% 118% at 32% 24%,rgba(255,255,255,.98) 0%,rgba(255,255,255,.74) 38%,rgba(214,233,255,.6) 66%,rgba(158,196,240,.5) 100%);',
    'box-shadow:0 3px 10px rgba(9,20,38,.3),inset 0 1px 1px rgba(255,255,255,.98),inset 0 -2px 5px rgba(120,160,210,.4),0 0 0 .5px rgba(9,20,38,.1);',
    'transition:width .2s var(--sg5-liq-spring),height .2s var(--sg5-liq-spring),margin .2s var(--sg5-liq-spring),box-shadow .24s ease;}',
    'html:root input[type="range"].is-lens::-webkit-slider-thumb,',
    'html:root input[type="range"].sg5-range.is-lens::-webkit-slider-thumb{width:34px;height:34px;margin-top:-14.5px;',
    'box-shadow:0 4px 14px rgba(9,20,38,.34),inset 0 1px 1px rgba(255,255,255,1),inset 0 -3px 7px rgba(120,160,210,.46),',
    '0 0 0 1px rgba(255,255,255,.6),0 0 0 9px rgba(10,132,255,.13) !important;}',
    'html:root input[type="range"].is-lens::-moz-range-thumb{width:32px;height:32px;}',
    'html:root input[type="range"]::-moz-range-thumb{width:24px;height:24px;border:0;border-radius:50%;',
    'background:radial-gradient(118% 118% at 32% 24%,#fff 0%,#eef6ff 44%,#cfe4fb 100%);box-shadow:0 2px 8px rgba(9,20,38,.3);}',

    /* ── 8) 스위치 젤리 ──────────────────────────────────────────────── */
    '.sg5-switch.sg5-jelly::after,.um-sw.sg5-jelly::after,.v200-switch.sg5-jelly::after{transition:none;}',
    '.sg5-switch.sg5-jelly.is-on::after,.um-sw.sg5-jelly.is-on::after{animation:sg5JellyOn20 .38s var(--sg5-liq-spring) both;}',
    '.sg5-switch.sg5-jelly:not(.is-on)::after,.um-sw.sg5-jelly:not(.is-on)::after{animation:sg5JellyOff20 .34s var(--sg5-liq-spring) both;}',
    '.v200-switch.sg5-jelly.is-on::after{animation:sg5JellyOn18 .38s var(--sg5-liq-spring) both;}',
    '.v200-switch.sg5-jelly:not(.is-on)::after{animation:sg5JellyOff18 .34s var(--sg5-liq-spring) both;}',
    '@keyframes sg5JellyOn20{0%{transform:translateX(0) scale(1,1)}38%{transform:translateX(9px) scale(1.3,.8)}72%{transform:translateX(19.5px) scale(.94,1.05)}100%{transform:translateX(20px) scale(1,1)}}',
    '@keyframes sg5JellyOff20{0%{transform:translateX(20px) scale(1,1)}38%{transform:translateX(11px) scale(1.3,.8)}72%{transform:translateX(.5px) scale(.94,1.05)}100%{transform:translateX(0) scale(1,1)}}',
    '@keyframes sg5JellyOn18{0%{transform:translateX(0) scale(1,1)}38%{transform:translateX(8px) scale(1.3,.8)}72%{transform:translateX(17.5px) scale(.94,1.05)}100%{transform:translateX(18px) scale(1,1)}}',
    '@keyframes sg5JellyOff18{0%{transform:translateX(18px) scale(1,1)}38%{transform:translateX(10px) scale(1.3,.8)}72%{transform:translateX(.5px) scale(.94,1.05)}100%{transform:translateX(0) scale(1,1)}}',

    /* ── 9) 다이나믹 아일랜드 ────────────────────────────────────────── */
    '#sg5Island{position:fixed;top:calc(env(safe-area-inset-top,0px) + 7px);left:50%;z-index:9999;pointer-events:none;',
    'display:flex;align-items:center;gap:8px;height:32px;min-width:34px;max-width:min(86vw,340px);padding:0 13px;',
    'border-radius:999px;background:#04070d;color:#f2f7ff;overflow:hidden;opacity:0;',
    'box-shadow:0 12px 30px -8px rgba(0,0,0,.62),0 1px 0 rgba(255,255,255,.06) inset;',
    'transform:translate3d(-50%,-150%,0) scale(.86);',
    'transition:transform .52s var(--sg5-liq-spring),opacity .3s ease,width .42s var(--sg5-liq-ease);}',
    '#sg5Island.is-min{width:34px;padding:0;}',
    '#sg5Island.is-min .sg5-isl-t,#sg5Island.is-min .sg5-isl-i{opacity:0;}',
    '#sg5Island.is-on{opacity:1;transform:translate3d(-50%,0,0) scale(1);}',
    '#sg5Island .sg5-isl-i{flex:0 0 auto;display:grid;place-items:center;width:16px;height:16px;opacity:1;transition:opacity .2s ease;}',
    '#sg5Island .sg5-isl-i i{width:7px;height:7px;border-radius:50%;background:#38bdf8;box-shadow:0 0 8px #38bdf8;display:block;}',
    '#sg5Island .sg5-isl-t{font-size:.68rem;font-weight:800;line-height:1.25;letter-spacing:-.02em;white-space:nowrap;',
    'overflow:hidden;text-overflow:ellipsis;opacity:1;transition:opacity .2s ease;}',
    '#sg5Island.is-warn .sg5-isl-i i{background:#fbbf24;box-shadow:0 0 8px #fbbf24;}',
    '#sg5Island.is-err .sg5-isl-i i{background:#f87171;box-shadow:0 0 8px #f87171;}',
    '.sg5-island-src{opacity:0 !important;pointer-events:none !important;transition:none !important;}',

    /* ── 10) 길게 누르기 미리보기 ─────────────────────────────────────── */
    '.sg5-lp-bd{position:fixed;inset:0;z-index:9400;background:rgba(5,10,20,.42);',
    '-webkit-backdrop-filter:blur(7px) saturate(120%);backdrop-filter:blur(7px) saturate(120%);opacity:0;',
    'transition:opacity .26s ease;}',
    '.sg5-lp-bd.is-on{opacity:1;}',
    '.sg5-lp-card{position:fixed;z-index:9402;pointer-events:none;transform-origin:center center;',
    'border-radius:18px;overflow:hidden;background:var(--card,#fff);',
    'box-shadow:0 26px 60px -18px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.14);',
    'transition:transform .34s var(--sg5-liq-spring),box-shadow .3s ease;}',
    '.sg5-lp-card.is-lift{transform:translateY(-6px) scale(1.03);}',
    '.sg5-lp-menu{position:fixed;z-index:9403;display:flex;flex-direction:column;gap:3px;padding:6px;border-radius:18px;',
    'min-width:186px;max-width:min(76vw,260px);background:rgba(24,32,46,.86);',
    '-webkit-backdrop-filter:blur(22px) saturate(180%);backdrop-filter:blur(22px) saturate(180%);',
    'border:1px solid rgba(255,255,255,.2);box-shadow:0 18px 42px -14px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.28);',
    'opacity:0;transform:translateY(8px) scale(.94);transition:opacity .22s ease,transform .28s var(--sg5-liq-spring);}',
    '.sg5-lp-menu.is-on{opacity:1;transform:none;}',
    '.sg5-lp-menu button{display:flex;align-items:center;gap:9px;width:100%;padding:10px 11px;border:0;border-radius:13px;',
    'background:transparent;color:#f2f7ff;font:inherit;font-size:.78rem;font-weight:800;text-align:left;cursor:pointer;',
    'letter-spacing:-.02em;}',
    '.sg5-lp-menu button:active{background:rgba(255,255,255,.14);}',
    '.sg5-lp-menu button .e{font-size:.95rem;line-height:1;}',
    '.sg5-lp-menu .sg5-lp-t{font-size:.6rem;font-weight:700;color:#9fb0c6;padding:2px 11px 6px;letter-spacing:-.02em;',
    'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',

    /* ── 11) Large Title 크로스페이드 ────────────────────────────────── */
    '.sg5-liq-navchip{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) scale(.9);',
    'max-width:34vw;padding:3px 9px;border-radius:999px;pointer-events:none;',
    'background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.26);color:#f4f9ff;',
    'font-size:.63rem;font-weight:900;letter-spacing:-.03em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;',
    '-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);',
    'opacity:0;transition:opacity .28s ease,transform .34s var(--sg5-liq-ease);}',
    '.sg5-liq-navchip.is-on{opacity:1;transform:translate(-50%,-50%) scale(1);}',
    ':root[data-theme="light"] .sg5-liq-navchip{background:rgba(255,255,255,.5);border-color:rgba(255,255,255,.8);color:#0c2a4a;}',
    '.sg5-liq-big{will-change:transform,opacity;}',
    '.sg5-lp-src{opacity:.28 !important;transition:opacity .2s ease;}',
    '@media (max-width:352px){.sg5-liq-navchip{font-size:.56rem;max-width:30vw;padding:2px 7px;}}',

    /* ── 12) 대각선 쉬머 ─────────────────────────────────────────------ */
    '.sg5-skel::after,.v200-skel::after{background:linear-gradient(100deg,rgba(255,255,255,0) 18%,rgba(255,255,255,.38) 44%,rgba(170,214,255,.55) 52%,rgba(255,255,255,0) 82%) !important;',
    'animation:sg5LiqSweep 1.7s cubic-bezier(.4,0,.2,1) infinite !important;}',
    ':root[data-theme="light"] .sg5-skel::after{background:linear-gradient(100deg,rgba(255,255,255,0) 18%,rgba(255,255,255,.85) 46%,rgba(120,180,255,.35) 54%,rgba(255,255,255,0) 82%) !important;}',
    'html[data-theme="dark"] .v200-skel::after{background:linear-gradient(100deg,rgba(255,255,255,0) 18%,rgba(255,255,255,.14) 46%,rgba(120,180,255,.2) 54%,rgba(255,255,255,0) 82%) !important;}',
    '@keyframes sg5LiqSweep{0%{transform:translateX(-140%) skewX(-16deg)}100%{transform:translateX(140%) skewX(-16deg)}}',

    /* 리버밴딩 · 스와이프 중에는 내부 트랜지션을 잠시 끈다 */
    '.sg5-rubbering{touch-action:pan-y;}',

    '@media (prefers-reduced-motion: reduce){',
    'html body .rv-tabbar.sg5-liq-bar .rv-tabbar-in,.sg5-liq-drop,.sg5-liq-navchip,#sg5Island,.sg5-lp-card,.sg5-lp-menu{transition:none !important;}',
    '.sg5-skel::after,.v200-skel::after{animation:none !important;}',
    '}'
  ].join('\n');

  function injectCSS() {
    if (D.getElementById('sg5v222Css')) return;
    var st = D.createElement('style');
    st.id = 'sg5v222Css';
    st.textContent = CSS;
    (D.head || D.documentElement).appendChild(st);
  }

  /* ══════════════════════════════════════════════════════════════════════════
     1 · 2) 플로팅 탭바 · 스크롤 축소 · 물방울 · 드래그
     ══════════════════════════════════════════════════════════════════════════ */
  var TAB = {};

  function initTabBar() {
    var bar = $('.rv-tabbar');
    if (!bar || bar.__sg5Liq) return;
    bar.__sg5Liq = 1;
    bar.classList.add('sg5-liq-bar');

    var inner = $('.rv-tabbar-in', bar);
    if (!inner) return;

    var drop = D.createElement('span');
    drop.className = 'sg5-liq-drop';
    drop.setAttribute('aria-hidden', 'true');
    inner.insertBefore(drop, inner.firstChild);

    var tabs = $$('.rv-tab', bar);
    var activeTab = null;

    function active() {
      for (var i = 0; i < tabs.length; i++) {
        if (tabs[i].classList.contains('is-active')) return tabs[i];
      }
      return tabs[0] || null;
    }

    /* v356 — 전환·마운트 순간에는 탭 상태 클래스가 여러 번 바뀌고, 그때마다 place() 가
       문서 전체 배치를 다시 쟀다(실측 CPU 4배: 탭 전환 한 번에 place 누적 237~782ms).
       물방울은 프레임당 한 번만 자리를 잡아도 똑같이 보인다 → 프레임 하나로 모은다.
       instant(즉시 배치)는 그대로 바로 한다(전환 시작 위치). */
    var placeRaf = 0, placeArg = null;
    function placeSoon(t) {
      placeArg = t || null;
      if (placeRaf) return;
      placeRaf = requestAnimationFrame(function () {
        placeRaf = 0;
        var a = placeArg; placeArg = null;
        place(false, a);
      });
    }

    function place(instant, tab) {
      /* v332 — 전환 중 탭 물방울 위치 재기(강제 배치)는 미룬다 */
      if (window.__sg5v332Hold && window.__sg5v332Hold(place, this, arguments)) return;
      var t = tab || active();
      if (!t || !inner.offsetWidth) { drop.style.opacity = '0'; return; }
      var pos = within(t, inner);
      var x = pos.x - (inner.clientLeft || 0);
      var y = pos.y - (inner.clientTop || 0);
      drop.style.width = Math.max(4, pos.w) + 'px';
      drop.style.height = Math.max(4, pos.h) + 'px';
      if (instant) {
        drop.style.transition = 'none';
        drop.style.setProperty('--x', x + 'px');
        drop.style.setProperty('--y', y + 'px');
        drop.style.opacity = '1';
        void drop.offsetWidth;
        drop.style.transition = '';
      } else {
        drop.style.setProperty('--x', x + 'px');
        drop.style.setProperty('--y', y + 'px');
        drop.style.opacity = '1';
      }
      activeTab = t;
    }

    function stretch() {
      if (REDUCE) return;
      drop.classList.add('is-drag');
      clearTimeout(drop.__stT);
      drop.__stT = setTimeout(function () { drop.classList.remove('is-drag'); }, 170);
    }

    function tabAt(x) {
      var best = null, bd = 1e9;
      for (var i = 0; i < tabs.length; i++) {
        var r = tabs[i].getBoundingClientRect();
        var cx = r.left + r.width / 2;
        var d = Math.abs(cx - x);
        if (x >= r.left - 2 && x <= r.right + 2) return tabs[i];
        if (d < bd) { bd = d; best = tabs[i]; }
      }
      return best;
    }

    /* 탭 상태가 바뀌면 물방울이 젤처럼 따라간다 */
    if (W.MutationObserver) {
      var mo = new MutationObserver(function () {
        var t = active();
        if (!t) return;
        if (t !== activeTab) stretch();
        placeSoon();
      });
      tabs.forEach(function (t) { mo.observe(t, { attributes: true, attributeFilter: ['class', 'aria-current'] }); });
    }
    bar.addEventListener('click', function () { setTimeout(function () { place(); }, 0); }, { passive: true });
    W.addEventListener('resize', function () { placeSoon(); }, { passive: true });
    W.addEventListener('orientationchange', function () { setTimeout(function () { place(true); }, 260); });
    if (D.fonts && D.fonts.ready && D.fonts.ready.then) D.fonts.ready.then(function () { place(true); });

    /* ── 드래그로 탭 바꾸기 ─────────────────────────────────────────── */
    var drag = null;
    var dragAllow = 0;

    bar.addEventListener('click', function (e) {
      /* 드래그 끝에 발생하는 원래 탭의 click 을 막는다 (프로그램 click 은 1회 통과) */
      if (dragAllow > 0) { dragAllow--; return; }
      if (bar.__sg5Swallow) {
        bar.__sg5Swallow = 0;
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    bar.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      var t = e.target.closest ? e.target.closest('.rv-tab') : null;
      if (!t) { drag = null; return; }
      drag = { x: e.clientX, y: e.clientY, from: t, target: t, moved: false, id: e.pointerId };
    }, { passive: true });

    bar.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved) {
        if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy)) return;
        drag.moved = true;
      }
      var t = tabAt(e.clientX);
      if (t && t !== drag.target) {
        drag.target = t;
        place(false, t);
        stretch();
        haptic(4);
      }
    }, { passive: true });

    function endDrag(e) {
      if (!drag) return;
      var d = drag; drag = null;
      if (!d.moved) return;
      drop.classList.remove('is-drag');
      if (d.target && d.target !== d.from) {
        bar.__sg5Swallow = 1;
        dragAllow++;
        try { d.target.click(); } catch (err) {}
      }
      setTimeout(function () { place(false); bar.__sg5Swallow = 0; }, 60);
    }
    bar.addEventListener('pointerup', endDrag, { passive: true });
    bar.addEventListener('pointercancel', function () { drag = null; drop.classList.remove('is-drag'); place(false); }, { passive: true });

    /* ── 스크롤 축소 ────────────────────────────────────────────────── */
    var lastY = W.pageYOffset || 0;
    var rafPending = false;

    function onScroll() {
      if (rafPending) return;
      /* v273 — 전환 중에는 탭바 축소 상태를 바꾸지 않는다 */
      if (window.SG5Smooth && SG5Smooth.hold()) { SG5Smooth.later(onScroll); return; }
      rafPending = true;
      raf(function () {
        rafPending = false;
        var y = window.SG5Smooth ? SG5Smooth.y() : (W.pageYOffset || 0);
        var dy = y - lastY;
        lastY = y;
        if (y < 24) { setSlim(false); return; }
        if (dy > 7 && y > 56) setSlim(true);
        else if (dy < -7) setSlim(false);
      });
    }
    function setSlim(on) {
      if (bar.classList.contains('is-slim') === on) return;
      bar.classList.toggle('is-slim', on);
      setTimeout(function () { place(false); }, 340);
    }
    W.addEventListener('scroll', onScroll, { passive: true });
    D.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.rv-tab')) setTimeout(function () { setSlim(false); }, 80);
    }, { passive: true });

    place(true);
    TAB.bar = bar; TAB.inner = inner; TAB.drop = drop; TAB.tabs = tabs;
    TAB.place = place; TAB.active = active;
    [80, 320, 900, 2200].forEach(function (ms) { setTimeout(function () { place(true); }, ms); });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     3) 글래스 툴바 터치 글로우
     ══════════════════════════════════════════════════════════════════════════ */
  function initToolGlow() {
    var SEL = '.rv-util,.to-top,.um-hk,.um-tg,.bx-map-btn';
    D.addEventListener('pointerdown', function (e) {
      var t = e.target.closest && e.target.closest(SEL);
      if (!t) return;
      var r = t.getBoundingClientRect();
      if (r.width < 2) return;
      t.style.setProperty('--gx', (((e.clientX - r.left) / r.width) * 100).toFixed(1) + '%');
      t.style.setProperty('--gy', (((e.clientY - r.top) / r.height) * 100).toFixed(1) + '%');
      t.classList.add('is-glow');
      clearTimeout(t.__glowT);
      t.__glowT = setTimeout(function () { t.classList.remove('is-glow'); }, 620);
    }, { capture: true, passive: true });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     4) 줌 트랜지션 — 카드 → 모달
     ══════════════════════════════════════════════════════════════════════════ */
  var TRIG_SEL = [
    '.np-item', '.ph-card', '.sc-card', '.tl-item', '.dl-tl-item', '.sg5-rank-row',
    '.um-tg', '.um-hk', '.arc-item', '.arc-btn', '.pdf-choice-btn', '.f-btn', '.share-btn',
    '.an-q', '.rv-subtab', '.sg5-set-row', '.v184-card', '.v200-card'
  ].join(',');

  var ZOOM = { pending: null, allow: false };
  var ANIM_RESTORE = [];

  /* 모달에 원래 있던 등장 애니메이션은 '다시 숨겨질 때' 되돌린다.
     열려 있는 동안 되돌리면 애니메이션이 처음부터 다시 돌아 한 번 더 흐려진다. */
  function restoreHiddenAnims() {
    for (var i = ANIM_RESTORE.length - 1; i >= 0; i--) {
      var el = ANIM_RESTORE[i];
      if (!el.isConnected) { ANIM_RESTORE.splice(i, 1); continue; }
      if (shown(el)) continue;
      el.style.animation = el.__sg5AnimPrev || '';
      el.__sg5AnimPrev = '';
      ANIM_RESTORE.splice(i, 1);
    }
  }

  function visibleRoots() {
    return $$(ROOT_SEL).filter(function (el) { return shown(el); });
  }

  function surfaceOf(root) {
    var best = null, bestA = 0;
    $$(SURFACE_SEL, root).forEach(function (el) {
      if (el === root || !shown(el)) return;
      var r = el.getBoundingClientRect();
      var a = r.width * r.height;
      if (a > bestA) { bestA = a; best = el; }
    });
    if (best) return best;
    /* 표면 클래스를 못 찾으면: 배경이 있는 가장 큰 자식 */
    for (var i = 0; i < root.children.length; i++) {
      var c = root.children[i];
      if (!shown(c)) continue;
      var cs;
      try { cs = W.getComputedStyle(c); } catch (e) { continue; }
      if (!cs || cs.backgroundColor === 'rgba(0, 0, 0, 0)' || cs.backgroundColor === 'transparent') continue;
      var r2 = c.getBoundingClientRect();
      var a2 = r2.width * r2.height;
      if (a2 > bestA) { bestA = a2; best = c; }
    }
    return best || root;
  }

  function morphOpen(root, fromRect) {
    if (REDUCE || !root) return;
    var surf = surfaceOf(root);
    if (!surf) return;
    var r = surf.getBoundingClientRect();
    if (r.width < 60 || r.height < 60) return;
    var sx = clamp(fromRect.width / r.width, 0.06, 1);
    var sy = clamp(fromRect.height / r.height, 0.06, 1);
    var dx = fromRect.left - r.left;
    var dy = fromRect.top - r.top;

    root.__sg5ZoomSurf = surf;
    surf.__sg5Zoom = { rect: { left: fromRect.left, top: fromRect.top, width: fromRect.width, height: fromRect.height }, at: Date.now() };

    var prevAnim = surf.style.animation;
    var prevOrigin = surf.style.transformOrigin;
    var prevWill = surf.style.willChange;
    surf.style.animation = 'none';
    surf.style.transformOrigin = 'top left';
    surf.style.willChange = 'transform,opacity';
    if (prevAnim && ANIM_RESTORE.indexOf(surf) === -1) {
      surf.__sg5AnimPrev = prevAnim;
      ANIM_RESTORE.push(surf);
    }

    var anim = null;
    try {
      anim = surf.animate([
        { transform: 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')', opacity: 0.3 },
        { transform: 'none', opacity: 1 }
      ], { duration: 440, easing: 'cubic-bezier(.22,1,.36,1)' });
    } catch (e) {}

    function cleanup() {
      surf.style.transformOrigin = prevOrigin || '';
      surf.style.willChange = prevWill || '';
    }
    if (anim) anim.onfinish = cleanup;
    else cleanup();
    setTimeout(cleanup, 700);
  }

  function watchOpen() {
    W.addEventListener('click', function (e) {
      if (REDUCE) return;
      var t = e.target && e.target.closest ? e.target.closest(TRIG_SEL) : null;
      if (!t) return;
      var r = t.getBoundingClientRect();
      if (r.width < 12 || r.height < 12) return;
      var before = visibleRoots();
      ZOOM.pending = { rect: r, el: t, at: Date.now(), before: before };
      setTimeout(checkOpen, 50);
      setTimeout(checkOpen, 160);
      setTimeout(checkOpen, 320);
      setTimeout(checkOpen, 520);
    }, true);

    /* v233 — 오늘의 신문처럼 '누른 즉시' 열려야 하는 목록은 폴링을 기다리지 않고
       클릭 직후(같은 틱) 이 함수를 불러 모프를 바로 시작한다. */
    try { W.__sg5ZoomCheck = checkOpen; } catch (e) {}

    function checkOpen() {
      var p = ZOOM.pending;
      if (!p) return;
      if (Date.now() - p.at > 900) { ZOOM.pending = null; return; }
      /* v273 — 모달이 열리는 모션 중에는 전면 겹침의 rect 를 재지 않는다 */
      if (window.SG5Smooth && SG5Smooth.pause(checkOpen)) return;
      var now = visibleRoots();
      var fresh = now.filter(function (el) { return p.before.indexOf(el) === -1; });
      if (!fresh.length) return;
      fresh.sort(function (a, b) { return zOf(a) - zOf(b); });
      var root = fresh[fresh.length - 1];
      ZOOM.pending = null;
      /* v249 — 오늘의 신문 모달은 줌 모프 대상에서 뺀다 (시트 등장만으로 열린다) */
      if (root && (root.id === 'newsModal' || (root.closest && root.closest('#newsModal')))) return;
      /* v248 — 이 화면을 v248 줌 모프가 먼저 잡았으면 두 번 그리지 않는다 */
      try { if (root.__a248Zoomed) return; } catch (e) {}
      if (root.__sg5ZoomSurf) return;
      morphOpen(root, p.rect);
    }

    /* 닫기 — 표면이 원래 카드 자리로 수렴한 뒤 실제 닫기를 실행한다 */
    W.addEventListener('click', function (e) {
      if (ZOOM.allow) return;
      var t = e.target;
      if (!t || !t.closest) return;
      var root = t.closest(ROOT_SEL);
      if (!root || !root.__sg5ZoomSurf) return;
      var surf = root.__sg5ZoomSurf;
      if (!surf || !surf.__sg5Zoom || !shown(surf)) return;
      if (Date.now() - surf.__sg5Zoom.at > 120000) { root.__sg5ZoomSurf = null; return; }

      var ctrl = t.closest(CLOSE_SEL);
      var isBackdrop = (t === root) || (t.classList && (t.classList.contains('news-modal-backdrop') || t.classList.contains('arc-modal-backdrop') || t.classList.contains('sg5-auth-backdrop') || t.classList.contains('pdf-modal-backdrop') || t.classList.contains('sens-modal-bd')));
      if (!ctrl && !isBackdrop) return;
      /* 표면 안쪽을 누른 경우(백드롭 아님)는 그냥 통과 */
      if (isBackdrop && surf.contains(t)) return;
      if (ctrl && !root.contains(ctrl)) return;

      var zr = surf.__sg5Zoom.rect;
      if (!zr || zr.top > (W.innerHeight || 800) + 20 || zr.top + zr.height < -20) {
        root.__sg5ZoomSurf = null;
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();

      var target = ctrl || root;
      root.__sg5ZoomSurf = null;

      var r = surf.getBoundingClientRect();
      var sx = clamp(zr.width / Math.max(1, r.width), 0.05, 1);
      var sy = clamp(zr.height / Math.max(1, r.height), 0.05, 1);
      var dx = zr.left - r.left;
      var dy = zr.top - r.top;
      var done = false;

      function fire() {
        if (done) return;
        done = true;
        ZOOM.allow = true;
        try { target.click(); } catch (err) {}
        setTimeout(function () { ZOOM.allow = false; }, 0);
      }

      if (REDUCE) { fire(); return; }

      var origin = surf.style.transformOrigin;
      var will = surf.style.willChange;
      surf.style.transformOrigin = 'top left';
      surf.style.willChange = 'transform,opacity';
      var anim = null;
      try {
        anim = surf.animate([
          { transform: 'none', opacity: 1 },
          { transform: 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')', opacity: 0.25 }
        ], { duration: 230, easing: 'cubic-bezier(.4,0,.7,.2)', fill: 'forwards' });
      } catch (err) {}
      if (anim) anim.onfinish = function () {
        surf.style.transformOrigin = origin || '';
        surf.style.willChange = will || '';
        fire();
      };
      setTimeout(function () {
        surf.style.transformOrigin = origin || '';
        surf.style.willChange = will || '';
        fire();
      }, 260);
    }, true);
  }

  /* ══════════════════════════════════════════════════════════════════════════
     5) 오른쪽 스와이프로 닫기
     ══════════════════════════════════════════════════════════════════════════ */
  var EX_SEL = [
    '.ap-rail', '.overflow-x', '.um-map', '.rg-map', 'canvas', 'input[type="range"]',
    /* v262 — 3D 일조량 전체화면: 캔버스 드래그(=회전)가 스와이프 백으로 잡히면
       화면이 옆으로 날아가 닫혀 버린다. 그림 위에서는 항상 3D 가 먼저다. */
    '#sun3dHost', '#sun3dMount', '#sun3dOverlay', '.s3-overlay',
    '.sg5-tbl-scroll', '.sc-seg', '.rv-subtabs', '.an-quick-vp', '.mye-dscroll',
    '.sg5ps-chips', '.cch-rail', '.ph-cards', '.dtl', '.sg5sw-host', '.seg-row',
    '.sg5-liq-bar', '.rv-header', '.sg5-drag', '.leaflet-container', '.mapboxgl-map',
    /* v224 — 오늘의 신문 기사 모달 안에서는 본문 스와이프 뒤로가기를 끈다.
       기사 좌우 넘기기(이전/다음)와 같은 제스처라, 둘이 함께 움직이면 버벅이고
       오른쪽으로 밀다 모달이 닫혀 버린다. 모달은 X·바깥 탭·폰 뒤로가기로 닫는다.
       (#newsModal 안쪽만 — 같은 .news-modal-backdrop 클래스를 쓰는 다른 모달은 그대로 둔다) */
    '#newsModal', '.nm-flip-stage', '.nm-slide',
    '.nm-flip-scroll'
  ].join(',');

  function topOverlay() {
    var list = visibleRoots();
    if (!list.length) return null;
    var best = null, bz = -1;
    list.forEach(function (el) {
      var z = zOf(el);
      if (z >= bz) { bz = z; best = el; }
    });
    return best;
  }

  function initSwipeBack() {
    /* v265 · 2026-12-09 사용자 요청 — '옆으로 밀어 화면 닫기(엣지 스와이프)'도 끈다.
       화면 전환이 손가락 미끄러짐만으로 일어나지 않게 한다. 모달은 X · 바깥 탭 ·
       폰 뒤로가기로 닫는다. */
    if (window.SG5_SLIDE_SWITCH !== true) return;
    var sw = null;

    D.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (!W.SG5Nav || !W.SG5Nav.isOpen()) return;
      if (!e.target || !e.target.closest) return;
      if (e.target.closest(EX_SEL)) return;
      var ov = topOverlay();
      if (!ov) return;
      /* v224 — 오늘의 신문 모달은 기사 좌우 넘기기가 주인공이다 (기사 넘김과 스와이프 백 분리)
         v256 — 기사 사진 확대 뷰도 한 손가락 가로 이동이 '사진 이동'이라 스와이프 백에서 뺀다 */
      if (ov.id === 'newsModal') return;
      if (ov.id === 'nmImgZoom') return;
      if (e.target.closest('#nmImgZoom')) return;
      sw = { x: e.clientX, y: e.clientY, ov: ov, surf: surfaceOf(ov), active: false, id: e.pointerId,
        t: e.target, prevT: '', prevO: '', at: Date.now() };
      if (!sw.surf) sw.surf = ov;
    }, { capture: true, passive: true });

    D.addEventListener('pointermove', function (e) {
      if (!sw || e.pointerId !== sw.id) return;
      if (!W.SG5Nav || !W.SG5Nav.isOpen()) { sw = null; return; }
      var dx = e.clientX - sw.x, dy = e.clientY - sw.y;
      if (!sw.active) {
        if (dx < 12 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
        if (dx < 0) { sw = null; return; }
        sw.active = true;
        sw.prevT = sw.surf.style.transform;
        sw.prevO = sw.surf.style.opacity;
        sw.surf.style.transition = 'none';
        sw.surf.style.willChange = 'transform,opacity';
      }
      var move = Math.min(140, dx * 0.55);
      sw.surf.style.transform = 'translate3d(' + move.toFixed(1) + 'px,0,0)';
      sw.surf.style.opacity = String(Math.max(0.55, 1 - move / 320));
      if (move > 2) e.preventDefault();
    }, { capture: true, passive: false });

    function finish(e) {
      if (!sw) return;
      var s = sw; sw = null;
      if (!s.active) return;
      var dx = e && e.clientX ? e.clientX - s.x : 0;
      var surf = s.surf;
      if (dx >= 72) {
        haptic(8);
        surf.style.transition = 'transform .2s cubic-bezier(.4,0,.7,.2),opacity .2s ease';
        surf.style.transform = 'translate3d(' + (Math.max(dx, 72) * 0.9).toFixed(0) + 'px,0,0)';
        surf.style.opacity = '0';
        setTimeout(function () {
          try { W.__sg5HandleBack && W.__sg5HandleBack(); } catch (err) {}
          surf.style.transition = '';
          surf.style.transform = s.prevT || '';
          surf.style.opacity = s.prevO || '';
          surf.style.willChange = '';
        }, 170);
      } else {
        surf.style.transition = 'transform .38s cubic-bezier(.2,1.35,.32,1),opacity .3s ease';
        surf.style.transform = s.prevT || '';
        surf.style.opacity = s.prevO || '';
        setTimeout(function () {
          surf.style.transition = '';
          surf.style.willChange = '';
        }, 400);
      }
    }
    D.addEventListener('pointerup', finish, { capture: true, passive: true });
    D.addEventListener('pointercancel', function () { if (sw && sw.active) { sw.surf.style.transition = ''; sw.surf.style.transform = sw.prevT || ''; sw.surf.style.opacity = sw.prevO || ''; } sw = null; }, { capture: true, passive: true });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     6) 러버밴딩 + 헤더 아래 엣지 블러
     ══════════════════════════════════════════════════════════════════════════ */
  var RAIL_SEL = '.ap-rail,.rv-subtabs,.sg5-tbl-scroll,.sc-seg,.dtl,.ph-cards,'
    + '.mye-dscroll,.cch-rail,.sg5ps-chips,.stepper-list,.ovx,[data-hscroll]';

  function initRubber() {
    if (REDUCE) return;
    var rb = null;

    D.addEventListener('touchstart', function (e) {
      var el = e.target.closest && e.target.closest(RAIL_SEL);
      if (!el) { rb = null; return; }
      if (el.scrollWidth - el.clientWidth < 8) { rb = null; return; }
      var t = e.touches[0];
      rb = { el: el, x: t.clientX, y: t.clientY, dir: 0, base: el.style.transform || '', moved: false };
    }, { passive: true });

    D.addEventListener('touchmove', function (e) {
      if (!rb) return;
      var t = e.touches[0];
      if (!t) return;
      var dx = t.clientX - rb.x, dy = t.clientY - rb.y;
      if (!rb.dir) {
        if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return;
        rb.dir = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v';
        if (rb.dir === 'v') { rb = null; return; }
      }
      var el = rb.el;
      var max = el.scrollWidth - el.clientWidth;
      var sl = el.scrollLeft;
      var pulling = (sl <= 0 && dx > 0) || (sl >= max - 1 && dx < 0);
      if (!pulling) {
        if (rb.moved) { el.style.transition = ''; el.style.transform = rb.base; rb.moved = false; }
        return;
      }
      if (e.cancelable) e.preventDefault();
      rb.moved = true;
      var damp = (dx < 0 ? -1 : 1) * Math.min(26, Math.pow(Math.abs(dx), 0.72) * 1.5);
      el.style.transition = 'none';
      el.style.transform = 'translate3d(' + damp.toFixed(1) + 'px,0,0)' + (rb.base ? ' ' + rb.base : '');
    }, { passive: false });

    function end() {
      if (!rb) return;
      var el = rb.el, base = rb.base, moved = rb.moved;
      rb = null;
      if (!moved) return;
      el.style.transition = 'transform .44s cubic-bezier(.2,1.3,.3,1)';
      el.style.transform = base || 'translate3d(0,0,0)';
      setTimeout(function () { el.style.transition = ''; el.style.transform = base; }, 470);
    }
    D.addEventListener('touchend', end, { passive: true });
    D.addEventListener('touchcancel', end, { passive: true });
  }

  function initEdgeBlur() {
    var hd = $('.rv-header') || $('#rvHeader');
    if (!hd) return;
    var edge = D.createElement('div');
    edge.className = 'sg5-liq-edge';
    edge.setAttribute('aria-hidden', 'true');
    D.body.appendChild(edge);

    var pending = false;
    function update() {
      pending = false;
      /* v273 — 전환 중에는 헤더 rect 를 재지 않는다 */
      if (window.SG5Smooth && SG5Smooth.pause(update)) return;
      /* v276 — 헤더 rect 는 100ms 에 한 번만 잰다(스크롤 프레임마다 재면 문서 전체 재배치) */
      var tNow = Date.now();
      if (!update.__at || tNow - update.__at > 100) {
        update.__at = tNow;
        update.__h = hd.getBoundingClientRect().bottom;
      }
      var h = Math.max(0, update.__h || 0);
      var yNow = (window.SG5Perf && SG5Perf.y) ? SG5Perf.y() : (W.pageYOffset || 0);
      if (h < 8 || yNow < 2) { edge.style.opacity = '0'; return; }
      edge.style.transform = 'translate3d(0,' + h + 'px,0)';
      edge.style.opacity = '1';
    }
    W.addEventListener('scroll', function () {
      if (pending) return;
      pending = true;
      raf(update);
    }, { passive: true });
    W.addEventListener('resize', function () { raf(update); }, { passive: true });
    setTimeout(update, 400);
    setTimeout(update, 1800);
    W.addEventListener('load', function () { setTimeout(update, 200); });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     7) 유리 돋보기 슬라이더
     ══════════════════════════════════════════════════════════════════════════ */
  function initSliderLens() {
    D.addEventListener('pointerdown', function (e) {
      var r = e.target;
      if (!r || r.tagName !== 'INPUT' || r.type !== 'range') return;
      r.classList.add('is-lens');
      haptic(4);
      clearTimeout(r.__lensT);
    }, { capture: true, passive: true });

    ['pointerup', 'pointercancel', 'change', 'blur'].forEach(function (ev) {
      D.addEventListener(ev, function (e) {
        var r = e.target;
        if (!r || r.tagName !== 'INPUT' || r.type !== 'range') return;
        clearTimeout(r.__lensT);
        r.__lensT = setTimeout(function () { r.classList.remove('is-lens'); }, 220);
      }, { capture: true, passive: true });
    });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     8) 스위치 젤리
     ══════════════════════════════════════════════════════════════════════════ */
  function initSwitchJelly() {
    var SEL = '.sg5-switch,.v200-switch,.um-sw';
    D.addEventListener('click', function (e) {
      var s = e.target && e.target.closest ? e.target.closest(SEL) : null;
      if (!s) return;
      s.classList.add('sg5-jelly');
      clearTimeout(s.__jellyT);
      s.__jellyT = setTimeout(function () { s.classList.remove('sg5-jelly'); }, 620);
    }, { capture: true, passive: true });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     9) 다이나믹 아일랜드
     ══════════════════════════════════════════════════════════════════════════ */
  var ISL = { el: null, t: 0, queue: [] };

  function islandEl() {
    if (ISL.el && ISL.el.isConnected) return ISL.el;
    var el = D.createElement('div');
    el.id = 'sg5Island';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.innerHTML = '<span class="sg5-isl-i"><i></i></span><span class="sg5-isl-t"></span>';
    D.body.appendChild(el);
    ISL.el = el;
    return el;
  }

  function island(msg, kind) {
    msg = String(msg == null ? '' : msg).replace(/\s+/g, ' ').trim();
    if (!msg) return;
    if (msg.length > 90) msg = msg.slice(0, 88) + '…';
    var el = islandEl();
    var txt = $('.sg5-isl-t', el);
    el.classList.remove('is-min', 'is-on', 'is-warn', 'is-err');
    if (kind === 'err') el.classList.add('is-err');
    else if (kind === 'warn') el.classList.add('is-warn');
    txt.textContent = msg;
    /* 가운데 검은 알약에서 쓱 넓어진다 */
    void el.offsetWidth;
    el.classList.add('is-min');
    raf(function () {
      el.classList.add('is-on');
      setTimeout(function () { el.classList.remove('is-min'); }, 120);
    });
    clearTimeout(ISL.t);
    var life = 2200 + Math.min(900, msg.length * 15);
    ISL.t = setTimeout(function () {
      el.classList.add('is-min');
      setTimeout(function () { el.classList.remove('is-on'); }, 60);
    }, life);
  }
  W.sg5Island = island;

  function initIsland() {
    var TOAST_SEL = [
      '.v200-toast.is-on', '#v199Toast.is-on', '.jb-toast:not([hidden])',
      '#calToast.is-on', '.dsr-toast.is-on', '#myeCapToast.show',
      '.v5-toast.is-on', '.sg5-toast.is-on'
    ].join(',');

    function scan() {
      var list = $$(TOAST_SEL);
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        if (!shown(el)) continue;
        var txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (!txt) continue;
        var now = Date.now();
        if (el.__sg5IslTxt === txt && now - (el.__sg5IslAt || 0) < 5000) continue;
        el.__sg5IslTxt = txt;
        el.__sg5IslAt = now;
        el.classList.add('sg5-island-src');
        var kind = el.classList.contains('is-err') || el.classList.contains('is-error') ? 'err'
          : el.classList.contains('is-warn') ? 'warn' : '';
        island(txt, kind);
      }
    }

    if (W.MutationObserver) {
      var timer = 0;
      var mo = new MutationObserver(function () {
        clearTimeout(timer);
        timer = setTimeout(scan, 110);
      });
      mo.observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
    }
    [600, 1600, 3000].forEach(function (ms) { setTimeout(scan, ms); });

    /* 직접 부르는 토스트도 아일랜드로 통일 */
    ['v200Toast', 'v199Toast', 'sg5Toast'].forEach(function (name) {
      var orig = W[name];
      if (typeof orig !== 'function' || orig.__sg5Isl) return;
      var wrapped = function (msg, kind) {
        try { island(msg, kind === 'err' ? 'err' : (kind === 'warn' ? 'warn' : '')); } catch (e) {}
        return orig.apply(this, arguments);
      };
      wrapped.__sg5Isl = 1;
      W[name] = wrapped;
    });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     10) 길게 누르기 컨텍스트 미리보기
     ══════════════════════════════════════════════════════════════════════════ */
  var LP_SEL = '.np-item,.ph-card,.sc-card,.tl-item,.dl-tl-item';
  var LP = { timer: 0, start: null, open: false, bd: null, card: null, menu: null, src: null, allow: 0, suppressClick: 0 };

  function lpClose(refocus) {
    if (!LP.open) {
      clearTimeout(LP.timer);
      LP.start = null;
      return;
    }
    LP.open = false;
    clearTimeout(LP.timer);
    var bd = LP.bd, card = LP.card, menu = LP.menu, src = LP.src;
    LP.bd = LP.card = LP.menu = LP.src = null;
    if (menu) { menu.classList.remove('is-on'); }
    if (bd) bd.classList.remove('is-on');
    if (card) { card.classList.remove('is-lift'); }
    setTimeout(function () {
      [bd, card, menu].forEach(function (n) { if (n && n.parentNode) n.parentNode.removeChild(n); });
    }, 260);
    if (src) src.classList.remove('sg5-lp-src');
    LP.start = null;
    return true;
  }

  function lpOpen(src) {
    var r = src.getBoundingClientRect();
    if (r.width < 40 || r.height < 24) return;
    LP.open = true;
    LP.openedAt = Date.now();
    LP.suppressClick = 1;
    LP.src = src;

    var bd = D.createElement('div');
    bd.className = 'sg5-lp-bd';
    D.body.appendChild(bd);
    LP.bd = bd;

    var card = D.createElement('div');
    card.className = 'sg5-lp-card';
    var cs;
    try { cs = W.getComputedStyle(src); } catch (e) { cs = null; }
    card.style.left = r.left + 'px';
    card.style.top = r.top + 'px';
    card.style.width = r.width + 'px';
    card.style.height = r.height + 'px';
    if (cs && cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)') card.style.background = cs.backgroundColor;

    var clone = src.cloneNode(true);
    clone.removeAttribute('id');
    $$('[id]', clone).forEach(function (n) { n.removeAttribute('id'); });
    clone.style.margin = '0';
    clone.style.transform = 'none';
    clone.style.width = '100%';
    var zf = 1;
    try { if (src.offsetWidth > 0) zf = clamp(r.width / src.offsetWidth, 1, 1.6); } catch (ez) { zf = 1; }
    if (zf > 1.02) clone.style.width = (100 / zf).toFixed(2) + '%';
    card.appendChild(clone);
    D.body.appendChild(card);
    LP.card = card;
    src.classList.add('sg5-lp-src');

    /* 글자 크기 확대(zoom 1.26)에서도 원래 카드와 같은 크기로 보이게,
       내용이 카드 높이보다 길면 잘리지 않게 살짝 축소해 담는다 */
    try {
      var ch = clone.scrollHeight || 0;
      var cw = r.height;
      var sc = zf;
      if (ch * zf > cw + 2 && cw > 40) sc = cw / ch;
      if (Math.abs(sc - 1) > 0.01) {
        clone.style.transformOrigin = 'top left';
        clone.style.transform = 'scale(' + sc.toFixed(4) + ')';
        clone.style.width = (100 / sc).toFixed(2) + '%';
      }
    } catch (e2) {}

    var txt = (src.getAttribute('data-lp-title') || src.innerText || '').replace(/\s+/g, ' ').trim();

    var menu = D.createElement('div');
    menu.className = 'sg5-lp-menu';
    menu.innerHTML = '<span class="sg5-lp-t">' + esc(txt.slice(0, 52)) + '</span>'
      + '<button type="button" data-lp="open"><span class="e">↗</span>자세히 보기</button>'
      + '<button type="button" data-lp="copy"><span class="e">⧉</span>공유·복사</button>'
      + '<button type="button" data-lp="close"><span class="e">✕</span>닫기</button>';
    D.body.appendChild(menu);
    LP.menu = menu;

    /* 카드 아래에 놓되 화면 밖으로 나가지 않게 */
    var mw = Math.min(260, Math.max(186, W.innerWidth * 0.62));
    var left = clamp(r.left, 10, W.innerWidth - mw - 10);
    var below = r.top + r.height + 12;
    var mh = 178;
    var top = (below + mh < W.innerHeight - 12) ? below : Math.max(12, r.top - mh - 12);
    menu.style.left = left + 'px';
    menu.style.top = top + 'px';
    menu.style.width = mw + 'px';

    raf(function () {
      bd.classList.add('is-on');
      card.classList.add('is-lift');
      raf(function () { menu.classList.add('is-on'); });
    });

    menu.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-lp]') : null;
      if (!b) return;
      var act = b.getAttribute('data-lp');
      e.preventDefault();
      e.stopPropagation();
      var el = LP.src;
      if (act === 'open') {
        lpClose();
        setTimeout(function () {
          if (!el) return;
          LP.allow = 1;
          try { el.click(); } catch (err) {}
        }, 120);
      } else if (act === 'copy') {
        var body = (el.innerText || '').replace(/\s+/g, ' ').trim();
        lpClose();
        copyText(body);
      } else {
        lpClose();
      }
    }, { passive: false });

    bd.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      if (Date.now() - (LP.openedAt || 0) < 360) return;
      lpClose();
    }, { passive: false });
  }

  function copyText(txt) {
    function ok() { island('복사했어요. 붙여 넣을 곳에 붙여 주세요.'); haptic(10); }
    function fallback() {
      try {
        var ta = D.createElement('textarea');
        ta.value = txt;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        D.body.appendChild(ta);
        ta.select();
        var okk = D.execCommand && D.execCommand('copy');
        D.body.removeChild(ta);
        if (okk) ok(); else island('복사하지 못했어요. 길게 눌러 직접 복사해 주세요.', 'warn');
      } catch (e) { island('복사하지 못했어요. 길게 눌러 직접 복사해 주세요.', 'warn'); }
    }
    try {
      if (W.navigator && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(ok)['catch'](fallback);
      } else fallback();
    } catch (e) { fallback(); }
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function initLongPress() {
    D.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('button, a, input, select, textarea, [role="switch"], .sg5-switch, .um-sw')) return;
      var card = t.closest(LP_SEL);
      if (!card) return;
      clearTimeout(LP.timer);
      LP.start = { x: e.clientX, y: e.clientY, el: card, id: e.pointerId, consumed: 0 };
      LP.timer = setTimeout(function () {
        if (!LP.start) return;
        var s = LP.start;
        LP.start = null;
        s.consumed = 1;
        try { s.el.__sg5LpClick = 1; } catch (err) {}
        haptic(14);
        guard('longpress', function () { lpOpen(s.el); });
        setTimeout(function () { try { s.el.__sg5LpClick = 0; } catch (err) {} }, 700);
      }, 420);
    }, { capture: true, passive: true });

    D.addEventListener('pointermove', function (e) {
      if (!LP.start) return;
      var dx = e.clientX - LP.start.x, dy = e.clientY - LP.start.y;
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) { clearTimeout(LP.timer); LP.start = null; }
    }, { capture: true, passive: true });

    ['pointerup', 'pointercancel'].forEach(function (ev) {
      D.addEventListener(ev, function () {
        if (LP.start) { clearTimeout(LP.timer); LP.start = null; }
      }, { capture: true, passive: true });
    });
    W.addEventListener('scroll', function () { if (LP.start) { clearTimeout(LP.timer); LP.start = null; } if (LP.open) lpClose(); }, { passive: true });

    /* 길게 누른 뒤 따라오는 click 을 한 번 삼킨다 — window 캡처에서 가장 먼저 */
    W.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var card = t.closest(LP_SEL);
      if (LP.allow) { LP.allow = 0; return; }
      if (card && card.__sg5LpClick) {
        e.preventDefault();
        e.stopPropagation();
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        return;
      }
      if (LP.open && !t.closest('.sg5-lp-menu')) {
        e.preventDefault();
        e.stopPropagation();
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        /* 길게 눌렀다 떼는 순간 발생하는 click 으로 방금 열린 미리보기가 닫히지 않게 */
        if (LP.suppressClick) { LP.suppressClick = 0; return; }
        lpClose();
      }
    }, true);
  }

  /* ══════════════════════════════════════════════════════════════════════════
     11) Large Title 스크롤 축소 · 크로스페이드
     ══════════════════════════════════════════════════════════════════════════ */
  var TAB_NAME = {
    home: '홈', biz: '사업·계산', market: '시세·뉴스', docs: '소통', lounge: '소통'
  };

  function initLargeTitle() {
    var head = $('.rv-head');
    var hd = $('#rvHeader');
    if (!head || !hd) return;
    var hasV212 = !!$('#sg5V212LargeTitle');
    var chip = D.createElement('span');
    chip.className = 'sg5-liq-navchip';
    chip.textContent = '';
    head.appendChild(chip);

    /* v212 대형 타이틀이 없는 경우의 대비책 */
    var big = null, bigPane = null;
    function paneBig() {
      if (hasV212) return null;
      var pane = $('.rv-pane.is-active');
      if (!pane) return null;
      if (pane === bigPane) return big;
      /* v292 — 첫 후보에서 멈춘다. 예전에는 화면의 h1/h2 를 전부
         getComputedStyle + getBoundingClientRect + shown() 로 훑어,
         22,000 노드짜리 화면으로 들어갈 때 446ms 를 썼다(4배 감속 실측).
         어차피 쓰는 값은 cands[0] 이므로 처음 맞는 하나에서 끝낸다. */
      var cands = $$('h2,h1', pane), pick = null;
      for (var ci = 0; ci < cands.length && ci < 60; ci++) {
        var cd = cands[ci];
        if (cd.closest('.rv-header') || cd.classList.contains('sr-only')) continue;
        var cs;
        try { cs = W.getComputedStyle(cd); } catch (e) { continue; }
        var fs = parseFloat(cs.fontSize) || 0;
        if (!(fs >= 19)) continue;
        var r = cd.getBoundingClientRect();
        if (!(r.width > 40) || !shown(cd)) continue;
        pick = cd; break;
      }
      big = pick;
      bigPane = pane;
      if (big) big.classList.add('sg5-liq-big');
      return big;
    }

    var pending = false;
    function update() {
      pending = false;
      /* v273 — 전환 중에는 헤더 표제·배경을 다시 계산하지 않는다 */
      if (window.SG5Smooth && SG5Smooth.pause(update)) return;
      var y = W.pageYOffset || 0;
      var tab = D.body.getAttribute('data-rv-tab') || 'home';
      var hb = hd.getBoundingClientRect().bottom;

      /* v212 가 다른 탭의 작은 표제를 이미 헤더에 띄운다. 홈만 비어 있어 '홈'을 채운다. */
      if (y > 70 && tab === 'home') {
        chip.textContent = TAB_NAME.home;
        chip.classList.add('is-on');
      } else {
        chip.classList.remove('is-on');
      }

      var b = paneBig();
      if (!b) return;
      var r = b.getBoundingClientRect();
      var p = clamp((hb + 26 - r.top) / 90, 0, 1);
      if (p <= 0.01) {
        b.style.transform = '';
        b.style.opacity = '';
      } else {
        b.style.transform = 'translate3d(0,' + (p * -6).toFixed(1) + 'px,0) scale(' + (1 - p * 0.14).toFixed(3) + ')';
        b.style.opacity = String(1 - p * 0.5);
        b.style.transformOrigin = 'left top';
      }
    }
    W.addEventListener('scroll', function () {
      if (pending) return;
      pending = true;
      raf(update);
    }, { passive: true });
    W.addEventListener('resize', function () { raf(update); }, { passive: true });
    ['click', 'change'].forEach(function (ev) {
      D.addEventListener(ev, function (e) {
        if (e.target.closest && (e.target.closest('.rv-tab') || e.target.closest('.rv-subtab'))) {
          bigPane = null; big = null;
          setTimeout(function () { raf(update); }, 240);
        }
      }, { passive: true });
    });
    setTimeout(update, 500);
    setTimeout(update, 1600);
    W.addEventListener('load', function () { setTimeout(update, 300); });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     boot
     ══════════════════════════════════════════════════════════════════════════ */
  function boot() {
    injectCSS();
    guard('tabbar', initTabBar);
    guard('toolglow', initToolGlow);
    guard('zoom', watchOpen);
    guard('swipe', initSwipeBack);
    guard('rubber', initRubber);
    guard('edge', initEdgeBlur);
    guard('slider', initSliderLens);
    guard('switch', initSwitchJelly);
    guard('island', initIsland);
    guard('longpress', initLongPress);
    guard('title', initLargeTitle);
    setInterval(function () { guard('animRestore', restoreHiddenAnims); }, 900);
  }

  window.SG5V222 = {
    version: V,
    island: island,
    resyncTabs: function () { try { TAB.place && TAB.place(true); } catch (e) {} },
    closeLongPress: function () { try { lpClose(); } catch (e) {} }
  };

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
