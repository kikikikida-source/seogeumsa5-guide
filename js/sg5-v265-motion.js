/* ═══════════════════════════════════════════════════════════════════════════
   v265 · 화면 전환 전면 고도화 — '갑자기 확' 바뀌는 곳을 전부 잇는다
   ───────────────────────────────────────────────────────────────────────────
   [진단] v264 라이브를 실제로 눌러 보며 찾은 '뚝 끊기는' 지점
     ① 모달·시트·풀스크린 24종 중 19종은 display:none ↔ flex 로 '툭' 떴고,
        닫힐 때는 예외 없이 그 프레임에 사라졌다(exit 애니메이션 0개).
        · 로그인·마이페이지·알림·회원관리·소유주인증 (sg5-auth-backdrop)
        · 설정·퀵메뉴 편집(전체 화면), 부산 랭킹·공지, 카톡 카드(sens),
          자료 업로드/관리자, 출석 갤러리/인증 시트, APK 시트, 지도 레이어 시트,
          PWA 안내, 캡처 미리보기, 약도 확대, 사진 크게 보기, 공유 시트
     ② 탭 크로스페이드(v262)는 유령을 '이전 스크롤'로만 밀어 두어,
        스크롤이 다른 화면에서 넘어가면 유령이 45px 가까이 어긋나 겹쳤다.
     ③ details(접기/펼치기) 18곳이 애니메이션 없이 높이가 튀었다.
     ④ 누르는 순간의 눌림이 카드·행·칩마다 제각각(없는 곳이 더 많았다).
   ───────────────────────────────────────────────────────────────────────────
   [해결] 새 모션은 전부 transform / opacity / clip-path 만 만진다(레이아웃 리플로우 없음).
     ① 오버레이 엔진 — 열림: 배경 서서히 어두워지고 카드가 아래에서 떠오른다.
        닫힘: 반대 방향으로 짧게 내려간 뒤 사라진다. 한 곳(엔진)에서 전부 관리.
        · display 는 '실제로' 바뀌는 순간을 MutationObserver 로 잡아,
          브라우저가 그리기 전에(마이크로태스크) 유지 클래스를 붙여 되살린다.
        · 연타·뒤로가기·탭 전환에도 유령이 남지 않게 스위퍼가 2.5초마다 청소.
        · 스스로 닫힘 애니메이션을 가진 것(.a246-sheet·.s3-overlay 등)은 건드리지 않는다.
     ② 탭 — 유령을 '지금 보이던 그 자리'에 정확히 맞춘다(스크롤이 달라도 0px 오차).
        화면 밖으로 나간 부분은 clip-path 로 잘라 그리는 양을 줄인다.
     ③ details 는 높이를 재서 240ms 로 열고 200ms 로 닫는다.
     ④ 카드·행·칩·탭은 누르면 0.975 로 살짝 들어갔다가 손을 떼면 이어진다.
     ⑤ 타일(data-go)로 다른 탭 섹션에 건너뛸 때는 '도착 자리에서' 화면이 열린다.
     ⑥ prefers-reduced-motion 이면 ①~⑤ 모두 즉시 상태(모션 없음).
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v265) return;
  window.__sg5v265 = 1;

  var D = document, W = window;
  function $(id) { return D.getElementById(id); }
  function qs(s, r) { return (r || D).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function safe(n, fn) { try { return fn(); } catch (e) { if (W.console && console.warn) console.warn('[v265] ' + n, e && e.message); } }
  function num(v) { v = parseFloat(v); return isFinite(v) ? v : 0; }

  var REDUCED = false;
  try { REDUCED = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
  try {
    if (W.matchMedia) {
      var mq = W.matchMedia('(prefers-reduced-motion: reduce)');
      var onMq = function (e) { REDUCED = !!e.matches; };
      if (mq.addEventListener) mq.addEventListener('change', onMq);
      else if (mq.addListener) mq.addListener(onMq);
    }
  } catch (e) {}

  /* iOS 스프링에 가까운 감속 곡선 — 시작은 빠르고 끝은 아주 부드럽게 */
  var EASE = 'cubic-bezier(.16,1,.3,1)';
  var EASE_IN = 'cubic-bezier(.4,0,.6,1)';
  var T_SC = 240;      /* 배경(스크림) */
  var T_CARD = 380;    /* 카드 떠오름 */
  var T_PAGE = 300;    /* 전체 화면 */
  var T_OUT = 220;     /* 닫힘 */

  /* ══════════════════════════════════════════════════════════════════════════
     0. 공통 CSS
     ══════════════════════════════════════════════════════════════════════════ */
  var CSS = `
:root{ --v265-ease:${EASE}; }

/* ── 오버레이: 배경 ───────────────────────────────────────────────────── */
@keyframes v265ScrimIn{ from{ opacity:0; } to{ opacity:1; } }
@keyframes v265ScrimOut{ from{ opacity:1; } to{ opacity:0; } }
.v265-scrim-in{ animation: v265ScrimIn ${T_SC}ms var(--v265-ease) both !important; }
.v265-scrim-out{ animation: v265ScrimOut 180ms linear both !important; }

/* ── 오버레이: 카드(아래에서 떠오름) ──────────────────────────────────── */
@keyframes v265CardIn{
  from{ opacity:0; transform: translate3d(0, var(--v265-ty, 30px), 0) scale(.988); }
  to  { opacity:1; transform: translate3d(0, 0, 0) scale(1); }
}
@keyframes v265CardInT{
  from{ transform: translate3d(0, var(--v265-ty, 30px), 0) scale(.988); }
  to  { transform: translate3d(0, 0, 0) scale(1); }
}
@keyframes v265CardOut{
  from{ opacity:1; transform: translate3d(0, 0, 0) scale(1); }
  to  { opacity:0; transform: translate3d(0, var(--v265-tyo, 22px), 0) scale(.994); }
}
@keyframes v265CardOutT{
  from{ transform: translate3d(0, 0, 0) scale(1); }
  to  { transform: translate3d(0, var(--v265-tyo, 22px), 0) scale(.994); }
}
.v265-card-in{ animation: v265CardIn ${T_CARD}ms var(--v265-ease) both !important; will-change: transform, opacity; }
.v265-card-in-t{ animation: v265CardInT ${T_CARD}ms var(--v265-ease) both !important; will-change: transform; }
.v265-card-out{ animation: v265CardOut ${T_OUT}ms ${EASE_IN} both !important; }
.v265-card-out-t{ animation: v265CardOutT ${T_OUT}ms ${EASE_IN} both !important; }
.v265-card-in, .v265-card-in-t, .v265-card-out, .v265-card-out-t{ transform-origin: 50% 100%; }

/* ── 오버레이: 전체 화면(설정·퀵메뉴 편집 같은 페이지형) ──────────────── */
@keyframes v265PageIn{
  from{ opacity:0; transform: translate3d(0, 16px, 0) scale(.998); }
  to  { opacity:1; transform: none; }
}
@keyframes v265PageOut{
  from{ opacity:1; transform: none; }
  to  { opacity:0; transform: translate3d(0, 10px, 0); }
}
.v265-page-in{ animation: v265PageIn ${T_PAGE}ms var(--v265-ease) both !important; }
.v265-page-out{ animation: v265PageOut 190ms linear both !important; }

/* ── 오버레이: 사진·3D 처럼 '그냥 덮는' 화면은 페이드만 ───────────────── */
@keyframes v265FadeIn{ from{ opacity:0; } to{ opacity:1; } }
.v265-fade-in{ animation: v265FadeIn 240ms var(--v265-ease) both !important; }
.v265-fade-out{ animation: v265ScrimOut 170ms linear both !important; }

/* ── 탭 전환 유령: 보이던 자리에 고정하고, 화면 밖은 잘라 그린다 ──────── */
@keyframes v265GhostDepth{ from{ scale:1; } to{ scale:.985; } }
.rv-pane.v262-ghost.v265-ghost{
  animation: v265GhostDepth 360ms var(--v265-ease) both !important;
  will-change: opacity, scale;
  transform-origin: 50% 0;
}

/* ── 누르는 손끝 ──────────────────────────────────────────────────────── */
.v265-press{ -webkit-tap-highlight-color: transparent; }
.v265-press:active{ transform: scale(.975) !important; transition-duration: .12s !important; }
.v265-press-row:active{ transform: scale(.988) !important; }
html body .v265-press, html body .v265-press-row{
  transition-property: transform, opacity, background-color, box-shadow;
  transition-duration: .16s, .16s, .2s, .2s;
  transition-timing-function: var(--v265-ease);
}

/* ── 접기/펼치기(details)·아코디언은 v219 가 이미 높이+투명도로 부드럽게 연다
      (ddOpen/ddClose · softenOpen) — v265 는 같은 일을 두 번 하지 않는다. ── */

/* ── 움직임 줄이기 ────────────────────────────────────────────────────── */
@media (prefers-reduced-motion: reduce){
  .v265-scrim-in, .v265-scrim-out, .v265-card-in, .v265-card-in-t,
  .v265-card-out, .v265-card-out-t, .v265-page-in, .v265-page-out,
  .v265-fade-in, .v265-fade-out,
  .rv-pane.v262-ghost.v265-ghost{ animation: none !important; }
  html body .v265-press:active, html body .v265-press-row:active{ transform: none !important; }
  /* 예전 세대(ap*)의 겹침 화면 모션도 꺼 준다 — 움직임을 줄이는 사용자에게는
     우리가 맡는 화면에 모션이 하나도 남지 않아야 한다. */
  html body #newsModal, html body #newsModal *,
  html body #pdfModal, html body #pdfModal *,
  html body #dlModal, html body #dlModal *,
  html body #sg5AptModal, html body #sg5AptModal *,
  html body #sg5AuthModal, html body #sg5AuthModal *,
  html body #sg5MyPageModal, html body #sg5MyPageModal *,
  html body #sg5MemberAdminModal, html body #sg5MemberAdminModal *,
  html body #sg5NotiModal, html body #sg5NotiModal *,
  html body #ownApplyModal, html body #ownApplyModal *,
  html body #ownAdminModal, html body #ownAdminModal *,
  html body #sg5RankModal, html body #sg5RankModal *,
  html body #sg5NoticeModal, html body #sg5NoticeModal *,
  html body #sg5AiChatModal, html body #sg5AiChatModal *,
  html body #sg5SettingsBackdrop, html body #sg5SettingsBackdrop *,
  html body #sg5QuickEditModal, html body #sg5QuickEditModal *,
  html body #rvShareSheet, html body #rvShareSheet *,
  html body #umLayerSheet, html body #umLayerSheet *,
  html body .sg5v-modal, html body .sg5v-modal *{ animation-duration: .001s !important; }
}
`;

  function injectCss() {
    var el = $('sg5V265Css');
    if (!el) { el = D.createElement('style'); el.id = 'sg5V265Css'; (D.head || D.documentElement).appendChild(el); }
    if (el.getAttribute('data-v') !== '1') { el.textContent = CSS; el.setAttribute('data-v', '1'); }
  }

  /* ══════════════════════════════════════════════════════════════════════════
     1. 오버레이 엔진 — 열림/닫힘을 한 곳에서
     ══════════════════════════════════════════════════════════════════════════ */
  /* 우리가 모션을 맡는 겹침 화면. 스스로 열고 닫는 모션을 가진 것
     (.a246-sheet · .s3-overlay · .a248-sheet · .jb-sheet 등)은 넣지 않는다. */
  var SEL = [
    '#newsModal', '#pdfModal', '#dlModal', '#sg5AptModal', '#cmtPhotoModal',
    '#sg5DirZoomModal', '#sg5AiChatModal', '#sg5MyPageModal', '#sg5MemberAdminModal',
    '#sg5AuthModal', '#sg5NoticeModal', '#sg5QuickEditModal', '#sg5ApkSheet',
    '#rvShareSheet', '#arcUploadModal', '#arcAdminModal', '#ownApplyModal',
    '#ownAdminModal', '#attModal', '#attFormSheet', '#sg5SettingsBackdrop',
    '#sg5RankModal', '#sensModal', '#pwaModal', '#myeCapModal', '#umLayerSheet',
    '#lightbox', '.sg5v-modal'
  ].join(',');

  /* 카드(떠오르는 판) — 화면마다 한 겹씩 다르므로 이름으로 지정한다 */
  var CARD = {
    '#newsModal': '.news-modal', '#dlModal': '.news-modal', '#sg5AptModal': '.news-modal',
    '#pdfModal': '.pdf-modal', '#rvShareSheet': '.rv-sheet-card', '#sg5AiChatModal': '.ai-chat-win',
    '#sg5AuthModal': '.sg5-auth-box', '#sg5MyPageModal': '.sg5-auth-box',
    '#sg5MemberAdminModal': '.sg5-auth-box', '#sg5NotiModal': '.sg5-auth-box',
    '#ownApplyModal': '.sg5-auth-box', '#ownAdminModal': '.sg5-auth-box',
    '#sg5RankModal': '.sg5-rank-win', '#sg5NoticeModal': '.sg5-rank-win',
    '#sensModal': '.sens-modal', '#arcUploadModal': '.arc-modal', '#arcAdminModal': '.arc-modal',
    '#attModal': '.att-sheet', '#attFormSheet': '.sky-sheet-card', '#sg5ApkSheet': '.sg5-aps-sheet',
    '#umLayerSheet': '.um-layer-card', '#pwaModal': '.pwa-card', '#myeCapModal': '.mye-cap-win',
    '#sg5DirZoomModal': '.sg5-dz-card', '.sg5v-modal': '.sg5v-win'
  };
  /* 배경(스크림)이 따로 있는 화면 — 따로 어두워져야 카드 모션이 겹치지 않는다 */
  var SCRIM = {
    '#sg5RankModal': '.sg5-rank-bg', '#sg5NoticeModal': '.sg5-rank-bg',
    '#attModal': '.att-mbg', '#attFormSheet': '.sky-sheet-bg', '#rvShareSheet': '.rv-sheet-bg',
    '#umLayerSheet': '.um-layer-scrim', '#myeCapModal': '.mye-cap-bg'
  };
  var PAGE = { '#sg5SettingsBackdrop': 1, '#sg5QuickEditModal': 1 };   /* 옆에서 밀려 들어오는 페이지형 */
  var FADE = { '#cmtPhotoModal': 1, '#lightbox': 1 };                  /* 사진 크게 보기 — 페이드만 */

  function keyOf(el) {
    if (el.id && (CARD['#' + el.id] || PAGE['#' + el.id] || FADE['#' + el.id] || SCRIM['#' + el.id])) return '#' + el.id;
    if (el.classList.contains('sg5v-modal')) return '.sg5v-modal';
    return el.id ? '#' + el.id : '';
  }
  function cardOf(el) {
    var sel = CARD[keyOf(el)];
    if (sel) { var c = qs(sel, el); if (c) return c; }
    /* 이름을 모르는 새 화면은 '테두리 둥근 첫 판'을 카드로 본다 */
    var kids = el.children, i, k, cs;
    for (i = 0; i < kids.length; i++) {
      k = kids[i];
      if (/bg|scrim|mask|backdrop|dimmer|dim$/.test((k.className || '').toString())) continue;
      cs = getComputedStyle(k);
      if (num(cs.opacity) < 0.05) continue;
      if (k.getBoundingClientRect) return k;
    }
    return null;
  }
  function scrimOf(el) {
    var sel = SCRIM[keyOf(el)];
    return sel ? qs(sel, el) : null;
  }
  /* 보이는지 — display/visibility 로만 판단한다.
     (opacity 로 보면 '열리는 순간'의 opacity 0 을 숨김으로 잘못 읽어
      우리가 모션을 걸 타이밍을 놓친다 — v265 첫 시안의 실수) */
  function isShown(el) {
    var cs;
    try { cs = getComputedStyle(el); } catch (e) { return false; }
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    return true;
  }

  function strip(el, cls) {
    if (!el) return;
    el.__v265keep = 0;
    el.classList.remove('v265-scrim-in', 'v265-scrim-out', 'v265-card-in', 'v265-card-in-t',
      'v265-card-out', 'v265-card-out-t', 'v265-page-in', 'v265-page-out', 'v265-fade-in', 'v265-fade-out');
  }

  function openAnim(el) {
    el.__v265out = 0;
    clearTimeout(el.__v265T);
    /* v487 — 이미 열림 모션이 붙어 있는 화면에 같은 모션을 다시 붙이지 않는다.
       (class 를 걷었다 다시 붙이면 바탕 CSS 의 자체 등장 애니메이션까지 새로 시작해
        1~4초 뒤 화면이 한 번 꺼졌다 켜지는 깜빡임이 생겼다) */
    if (!el.__v265held && (el.classList.contains('v265-page-in') || el.classList.contains('v265-fade-in') ||
        el.classList.contains('v265-card-in') || el.classList.contains('v265-card-in-t') || el.classList.contains('v265-scrim-in'))) return;
    var card = cardOf(el);
    var key = keyOf(el);
    var type = PAGE[key] ? 'page' : (FADE[key] ? 'fade' : 'sheet');
    var scrim = scrimOf(el);

    /* 닫히던 중이었으면 되돌린다 */
    if (el.__v265held) { restoreStyle(el); el.__v265held = 0; }
    strip(el);
    if (card) strip(card);
    if (scrim) strip(scrim);

    try { el.__v265disp = getComputedStyle(el).display; } catch (e) { el.__v265disp = ''; }
    el.__v265card = card;

    if (REDUCED || D.hidden) { if (card) card.style.willChange = ''; return; }

    var ty = 30;
    if (card && type === 'sheet') {
      var h = card.offsetHeight || 0;
      el.__v265cardH = h;
      ty = Math.round(Math.min(64, Math.max(22, h * 0.14)));
    }
    try {
      el.style.setProperty('--v265-ty', ty + 'px');
      el.style.setProperty('--v265-tyo', Math.round(ty * 0.7) + 'px');
    } catch (e) {}

    if (type === 'page') {
      el.classList.add('v265-page-in');
      el.__v265keep = 1;
      return;
    }
    if (type === 'fade') {
      el.classList.add('v265-fade-in');
      el.__v265keep = 1;
      return;
    }
    if (scrim) {
      scrim.classList.add('v265-scrim-in'); scrim.__v265keep = 1;
      if (card) { card.classList.add('v265-card-in'); card.__v265keep = 1; }
    } else if (card) {
      /* 배경이 곧 이 화면이면(배경이 반투명 유리) 화면째 서서히 나타나므로
         카드는 투명도 없이 '떠오르는' 움직임만 — 두 겹 페이드로 겹쳐 보이지 않게. */
      el.classList.add('v265-scrim-in'); el.__v265keep = 1;
      card.classList.add('v265-card-in-t'); card.__v265keep = 1;
    } else {
      el.classList.add('v265-fade-in'); el.__v265keep = 1;
    }
    if (card) {
      clearTimeout(card.__v265w);
      card.__v265w = setTimeout(function () { if (card.style) card.style.willChange = ''; }, T_CARD + 60);
      /* 변수는 모션이 끝난 뒤 걷는다(끝 프레임은 translate 0 이라 영향 없음) */
      clearTimeout(el.__v265vs);
      el.__v265vs = setTimeout(function () {
        if (el.__v265out || el.__v265held) return;
        try {
          el.style.removeProperty('--v265-ty');
          el.style.removeProperty('--v265-tyo');
          if (!el.getAttribute('style')) el.removeAttribute('style');
        } catch (e) {}
      }, T_CARD + 120);
    }
  }

  /* 닫힘 모션 동안에만 '보이게' 잡아 두고, 끝나면 우리가 건 세 가지만 되돌린다.
     (style 속성 통째로 되돌리면 그 220ms 사이에 앱이 쓴 다른 인라인 값을 지울 수 있다) */
  var HOLD_PROPS = ['display', 'visibility', 'pointer-events'];
  function saveStyle(el) {
    var prev = {};
    for (var i = 0; i < HOLD_PROPS.length; i++) {
      var p = HOLD_PROPS[i];
      prev[p] = { v: el.style.getPropertyValue(p), p: el.style.getPropertyPriority(p) };
    }
    el.__v265prev = prev;
    el.__v265held = 1;
  }
  function restoreStyle(el) {
    if (!el.__v265held) return;
    var prev = el.__v265prev || {};
    for (var i = 0; i < HOLD_PROPS.length; i++) {
      var p = HOLD_PROPS[i], s = prev[p];
      try {
        if (s && s.v) el.style.setProperty(p, s.v, s.p || '');
        else el.style.removeProperty(p);
      } catch (e) {}
    }
    try {
      el.style.removeProperty('--v265-ty');
      el.style.removeProperty('--v265-tyo');
      if (!el.getAttribute('style')) el.removeAttribute('style');
    } catch (e) {}
    el.__v265prev = undefined;
    el.__v265held = 0;
  }

  function finishOut(el) {
    if (!el || !el.__v265out) return;
    el.__v265out = 0;
    var card = el.__v265card;
    strip(el); if (card) strip(card);
    restoreStyle(el);
    /* 우리가 얹은 변수는 인라인 style 에 남기지 않는다 */
    try {
      el.style.removeProperty('--v265-ty');
      el.style.removeProperty('--v265-tyo');
      if (!el.getAttribute('style')) el.removeAttribute('style');
    } catch (e) {}
    if (card) card.style.willChange = '';
  }

  function closeAnim(el) {
    if (el.__v265out) return;
    var card = el.__v265card || cardOf(el);
    var key = keyOf(el);
    var type = PAGE[key] ? 'page' : (FADE[key] ? 'fade' : 'sheet');
    var scrim = scrimOf(el);

    /* 이미 스스로 '닫힘' 모션을 그리는 중이면 그대로 둔다 (끝난 열림 모션은 무시) */
    try {
      if (el.getAnimations) {
        var running = el.getAnimations().filter(function (a) { return a.playState === 'running'; });
        var other = running.filter(function (a) { return !(a.animationName && /^v265/.test(a.animationName)); });
        if (other.length && !running.some(function (a) { return a.animationName && /^v265/.test(a.animationName); })) {
          el.__v265card = card;
          return;
        }
      }
    } catch (e) {}

    clearTimeout(el.__v265T);
    el.__v265out = 1;

    /* 움직임을 줄이는 사용자 · 화면 안 · 카드가 이미 비었으면 즉시 닫는다
       (높이는 열릴 때 재 둔 값을 쓴다 — 지금은 이미 감춰져 0이 나온다) */
    var cardH = el.__v265cardH;
    if (cardH === undefined) { try { cardH = card ? card.offsetHeight : 0; } catch (e) { cardH = 0; } }
    if (REDUCED || D.hidden || (type === 'sheet' && (!card || cardH < 8))) {
      finishOut(el);
      return;
    }

    saveStyle(el);
    try {
      el.style.setProperty('display', el.__v265disp || 'flex', 'important');
      el.style.setProperty('visibility', 'visible', 'important');
      el.style.setProperty('pointer-events', 'none', 'important');
      if (!el.__v265card) el.__v265card = card;
    } catch (e) {}

    strip(el); if (card) strip(card); if (scrim) strip(scrim);

    if (type === 'page') el.classList.add('v265-page-out');
    else if (type === 'fade') el.classList.add('v265-fade-out');
    else if (scrim) {
      scrim.classList.add('v265-scrim-out');
      if (card) card.classList.add('v265-card-out');
      /* 스크림이 화면 하나를 덮으므로 카드 투명도는 살짝만 */
    } else if (card) {
      el.classList.add('v265-scrim-out');
      card.classList.add('v265-card-out-t');
    } else {
      el.classList.add('v265-fade-out');
    }

    el.__v265T = setTimeout(function () { safe('finishOut', function () { finishOut(el); }); }, T_OUT + 20);
  }

  var watched = [];
  function watch(el) {
    if (!el || el.__v265w2) return;
    el.__v265w2 = 1;
    watched.push(el);
    el.__v265open = isShown(el);
    try { mo.observe(el, { attributes: true, attributeFilter: ['class', 'style', 'hidden', 'open'] }); } catch (e) {}
  }

  function review(el) {
    if (!el || !el.isConnected) return;
    if (el.__v265out) return;                 /* 닫히는 중 — 다시 열린 것은 다음 변경에서 */
    var now = isShown(el);
    if (now === el.__v265open) return;
    el.__v265open = now;
    if (now) openAnim(el); else closeAnim(el);
  }

  var mo;
  function initEngine() {
    if (!('MutationObserver' in W)) return;
    mo = new MutationObserver(function (recs) {
      var touched = [];
      for (var i = 0; i < recs.length; i++) {
        var t = recs[i].target;
        if (!t || touched.indexOf(t) >= 0) continue;
        touched.push(t);
      }
      for (var j = 0; j < touched.length; j++) safe('review', function (el) { return function () { review(el); }; }(touched[j]));
    });
    scan();
    /* 새로 만들어지는 모달(v200 브리핑·알림 등)도 잡는다 */
    try {
      var bmo = new MutationObserver(function (recs) {
        for (var i = 0; i < recs.length; i++) {
          var added = recs[i].addedNodes;
          for (var j = 0; j < added.length; j++) {
            var n = added[j];
            if (!n || n.nodeType !== 1) continue;
            if (n.matches && n.matches(SEL)) { watch(n); safe('newOpen', function (el) { return function () { el.__v265open = false; review(el); }; }(n)); }
            else if (n.querySelectorAll) {
              var inner = n.querySelectorAll(SEL);
              for (var k = 0; k < inner.length; k++) { watch(inner[k]); }
            }
          }
        }
      });
      bmo.observe(D.body, { childList: true, subtree: true });
    } catch (e) {}
  }

  function scan() {
    safe('scan', function () { qsa(SEL).forEach(watch); });
  }

  /* ── 안전장치: 어떤 이유로든 '떠 있는 유령'이 남지 않게 ───────────────── */
  function sweep() {
    /* v273 — 전환·모달 모션 중에는 30여 개 겹침의 computed style 을 읽지 않는다.
       (2.5초 뒤 다음 차례가 어차피 청소한다) */
    if (window.SG5Smooth && SG5Smooth.hold()) return;
    for (var i = 0; i < watched.length; i++) {
      var el = watched[i];
      if (!el.isConnected) { el.__v265w2 = 0; el.__v265open = false; el.__v265out = 0; continue; }
      /* v276 — class·style 서명이 그대로면 열림/닫힘 상태도 그대로다.
         30여 개 겹침의 computed style 을 2.5초마다 다시 읽지 않는다. */
      var sig = (typeof el.className === 'string' ? el.className : '') + '|' +
        ((el.style && el.style.display) || '') + '|' + (el.hidden ? 1 : 0);
      if (el.__v276sig === sig && !el.__v265out) continue;
      el.__v276sig = sig;
      if (el.__v265out && !isShown(el)) finishOut(el);
      else if (el.__v265out) {
        /* 타이머가 유실돼도 700ms 를 넘기지 않는다 */
        if (!el.__v265outAt) el.__v265outAt = Date.now();
        if (Date.now() - el.__v265outAt > 700) { el.__v265outAt = 0; finishOut(el); }
      } else {
        el.__v265outAt = 0;
        var now = isShown(el);
        if (now !== el.__v265open) { el.__v265open = now; if (now) openAnim(el); else closeAnim(el); }
      }
      /* 클래스만 남은 경우 정리 */
      if (!el.__v265out && !el.classList.contains('v265-card-in') &&
          (el.classList.contains('v265-scrim-out') || el.classList.contains('v265-page-out') ||
           el.classList.contains('v265-fade-out') || el.classList.contains('v265-scrim-in') ||
           el.classList.contains('v265-page-in') || el.classList.contains('v265-fade-in'))) {
        /* 열림 클래스는 애니메이션 1회 후 그대로 두어도 무해하지만, 닫힘 클래스는 남기지 않는다 */
        el.classList.remove('v265-scrim-out', 'v265-page-out', 'v265-fade-out');
      }
    }
    var gh = qsa('.rv-pane.v265-ghost');
    for (var g = 0; g < gh.length; g++) {
      if (!gh[g].classList.contains('v262-ghost')) {
        gh[g].classList.remove('v265-ghost');
        if (!gh[g].classList.contains('is-active')) {
          try { gh[g].style.removeProperty('clip-path'); } catch (e) {}
        }
      }
    }
    /* 열림 클래스가 남아 다시 열 때 재시작되지 않도록 2초 뒤 제거 */
    qsa('.v265-scrim-in, .v265-page-in, .v265-fade-in, .v265-card-in, .v265-card-in-t').forEach(function (el) {
      if (!el.__v265clr) {
        el.__v265clr = setTimeout(function () {
          el.__v265clr = 0;
          if (el.__v265out) return;
          /* v487 — 열려 있는 화면(과 그 카드·스크림)의 열림 클래스는 걷지 않는다.
             걷는 순간 바탕 CSS 의 apPageIn 같은 자체 애니메이션이 새로 시작돼
             화면이 opacity 100→46→100 으로 한 번 깜빡였다. 닫힘(strip) 때 함께 걷힌다. */
          if (el.__v265open || el.__v265keep) return;
          el.classList.remove('v265-scrim-in', 'v265-page-in', 'v265-fade-in', 'v265-card-in', 'v265-card-in-t');
        }, T_CARD + 260);
      }
    });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     2. 탭 전환 — 유령을 '보이던 그 자리'에 정확히 맞춘다
     ══════════════════════════════════════════════════════════════════════════ */
  var pendingGo = null;      /* 타일(→ 다른 탭 섹션) 로 건너뛸 목적지 */
  var lastGhost = null;

  function alignGhost(g, oldTop, panesEl) {
    /* v262 는 '이전 스크롤'로만 밀어 둔다 → 스크롤이 0 이 아닌 탭에서 넘어오면
       유령이 그만큼 어긋나고, 탭마다 달라지는 머리 높이만큼 더 틀어진다(실측 340px).
       지금 화면에 보이던 그 자리에 정확히 붙인다. */
    if (!g || !g.isConnected || !g.classList.contains('v262-ghost')) return;
    var panesTopAfter = panesEl ? panesEl.getBoundingClientRect().top : 0;
    var T = Math.round(oldTop - panesTopAfter);
    try {
      g.style.setProperty('transform', 'translate3d(0,' + T + 'px,0)', 'important');
      var clipTop = Math.max(0, Math.round(-oldTop));
      if (clipTop > 0) g.style.setProperty('clip-path', 'inset(' + clipTop + 'px 0 0 0)', 'important');
      else g.style.removeProperty('clip-path');
    } catch (e) {}
    g.classList.add('v265-ghost');
    lastGhost = g;
    /* 깊이 모션이 끝나면 클래스를 걷는다 — 남겨 두면 다음에 그 화면이
       scale(.985) 로 굳은 채 다시 나타난다 */
    clearTimeout(g.__v265gt);
    g.__v265gt = setTimeout(function () {
      if (!g.classList.contains('v262-ghost')) {
        g.classList.remove('v265-ghost');
        try { g.style.removeProperty('clip-path'); } catch (e) {}
      }
    }, 420);
  }

  function wrapPaneSwap() {
    var prev = W.sg5PaneSwap;
    if (typeof prev !== 'function') return;
    W.sg5PaneSwap = function (tab, opts, apply) {
      var old = qs('.rv-pane.is-active');
      var panes = $('rvPanes');
      var oldTop = 0;
      try {
        oldTop = old ? old.getBoundingClientRect().top : 0;
      } catch (e) {}

      var r = prev.call(W, tab, opts, apply);

      /* 타일로 다른 탭 섹션에 건너뛸 때 — 화면이 열리기 전에 도착 자리로 옮겨 둔다 */
      if (pendingGo && (Date.now() - pendingGo.at) < 900 && opts && opts.scroll === false) {
        var target = null;
        try { target = $(pendingGo.id); } catch (e) {}
        if (target && (target.getClientRects().length > 0) && typeof W.sg5JumpNow === 'function') {
          safe('preJump', function () { W.sg5JumpNow(target); });
        }
        pendingGo = null;
      }

      var g = qs('.rv-pane.v262-ghost');
      if (g && !REDUCED) {
        /* 정렬은 다음 프레임(그리기 직전)에 — 여기서 재면 새 화면의 레이아웃을
           강제로 계산해 탭을 누른 순간이 70ms 느려진다(실측). */
        var panesEl = panes || $('rvPanes');
        requestAnimationFrame(function () { safe('align', function () { alignGhost(g, oldTop, panesEl); }); });
      }
      return r;
    };
  }

  /* ══════════════════════════════════════════════════════════════════════════
     4. 누르는 손끝 — 카드·행·칩이 살짝 들어갔다가 이어진다
     ══════════════════════════════════════════════════════════════════════════ */
  var PRESS = '.an-q, .an-row, .an-more, .an-stat, .v250-chip, .rv-subtab, .rv-my-go, .ct-mini, .ct-act,' +
    ' .sg5-set-row, .v200-go, .ph-card, .qk-item, .mye-row, .apt-card, .nm-row, .v4-mode-tabs button,' +
    ' .faq-item > summary, details > summary, .sg5-rank-bar, .v220-tile, .v220-widget, .v220-row';
  function initPress() {
    safe('pressCss', function () {
      var tags = qsa(PRESS);
      for (var i = 0; i < tags.length; i++) {
        var el = tags[i];
        if (el.__v265p) continue;
        el.__v265p = 1;
        el.classList.add(/summary|v220-row|mye-row|ph-card/.test(el.tagName.toLowerCase() + ' ' + (el.className || '')) ? 'v265-press-row' : 'v265-press');
      }
    });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     5. 타일(data-go) → 다른 탭 섹션 점프 목적지 기억
     ══════════════════════════════════════════════════════════════════════════ */
  function initGoMemory() {
    D.addEventListener('pointerdown', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-go]') : null;
      if (!t) return;
      var id = t.getAttribute('data-go');
      if (!id) return;
      pendingGo = { id: id, at: Date.now() };
    }, { passive: true, capture: true });
    D.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-go]') : null;
      if (!t) return;
      var id = t.getAttribute('data-go');
      if (id) pendingGo = { id: id, at: Date.now() };
    }, { passive: true, capture: true });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     부팅
     ══════════════════════════════════════════════════════════════════════════ */
  var booted = 0;
  function start() {
    safe('css', injectCss);
    if (!booted) {
      booted = 1;
      safe('engine', initEngine);
      safe('swap', wrapPaneSwap);
      safe('go', initGoMemory);
      setInterval(function () { safe('sweep', sweep); }, 2500);
      D.addEventListener('visibilitychange', function () {
        if (!D.hidden) return;
        watched.forEach(function (el) { if (el.__v265out) finishOut(el); });
        qsa('.v265-scrim-out, .v265-page-out, .v265-fade-out, .v265-card-out, .v265-card-out-t')
          .forEach(function (el) { el.classList.remove('v265-scrim-out', 'v265-page-out', 'v265-fade-out', 'v265-card-out', 'v265-card-out-t'); });
      });
    }
    safe('scan', scan);
    safe('press', initPress);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
  [500, 1400, 3000, 6000, 12000].forEach(function (ms) { setTimeout(function () { safe('late', start); }, ms); });
  /* 화면을 누를 때마다 새로 생긴 모달·카드를 다시 훑는다 */
  D.addEventListener('pointerup', function () { setTimeout(function () { safe('scan2', scan); safe('press2', initPress); }, 260); }, { passive: true });
})();
