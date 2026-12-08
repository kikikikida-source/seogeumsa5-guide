/* ═══════════════════════════════════════════════════════════════════════════
   v239 · 손끝 1:1 스크롤 — 브라우저 터치 슬롭(16px) 제거
   ───────────────────────────────────────────────────────────────────────────
   사용자 요청
     "기사 터치감은 여전히 안좋네. 애플 아이폰 사이트 처럼 감도 좋게 해주면 좋겠어"

   왜 16px 만큼 멈칫했나 (계측)
     · Chrome 은 손가락이 화면에서 세로로 16px 움직일 때까지 touchmove 를 페이지에
       보내지 않고 '스크롤할지' 저울질한다 → 그 전까지 화면은 0px, 그 뒤 한 번에 점프.
     · 반면 pointermove 는 1px 부터 즉시 온다. (계측: pointermove 608,607,606… /
       touchmove 는 16px 뒤에야 처음 도착)

   방식
     · 기사 읽기(.nm-slide)와 오늘의 신문 목록(#newsPaperRoot)의 세로만 우리가 맡는다.
       두 영역에 touch-action:none 을 걸어 브라우저의 저울질을 없애고,
       pointermove 로 손가락 1px 부터 1:1 로 scrollTop 을 옮긴다.
     · 가로(기사 넘김)는 우리가 같은 방식으로 무대를 밀고, 손을 떼면 v229 와 같은
       감각으로 한 칸 스냅한다 (10/26 → 11/26).
     · 손을 떼면 관성(감속 0.94/프레임). 끝에서는 멈춘다.
     · 두 손가락(사진 확대)은 건드리지 않는다. 확대 뷰가 열려 있으면 아예 쉽다.
     · 목록에서 맨 위에서 아래로 당길 때는 양보해 '당겨서 새로고침'이 그대로 동작한다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v239t) return;
  window.__sg5v239t = 1;

  var V = 'v239';
  var DECAY = 0.94;
  var MINV = 0.02;
  var MAXV = 3.4;

  function $(id) { return document.getElementById(id); }

  /* ── 스크롤 대상 ─────────────────────────────────────────────────── */
  function slideTarget(el) {
    var stage = $('newsFlipStage');
    return {
      kind: 'slide',
      el: el,
      stage: stage,
      getTop: function () { return el.scrollTop; },
      setTop: function (v) { el.scrollTop = v; },
      getMax: function () { return Math.max(0, el.scrollHeight - el.clientHeight); }
    };
  }
  function pageTarget() {
    return {
      kind: 'page',
      ptr: true,
      getTop: function () { return window.pageYOffset || document.documentElement.scrollTop || 0; },
      setTop: function (v) { window.scrollTo(0, v); },
      getMax: function () {
        var d = document.scrollingElement || document.documentElement;
        return Math.max(0, d.scrollHeight - window.innerHeight);
      }
    };
  }

  function activeSlide() {
    var stage = $('newsFlipStage');
    if (!stage) return null;
    var w = Math.round(stage.clientWidth) || 1;
    var i = Math.round(stage.scrollLeft / w);
    return stage.children[i] || null;
  }

  function pick(t) {
    if (!t || !t.closest) return null;
    if (document.body && document.body.classList.contains('nmz-on')) return null;
    var slide = t.closest('#newsFlipStage .nm-slide');
    if (slide) return slideTarget(slide);
    if (t.closest('#newsPaperRoot')) return pageTarget();
    return null;
  }

  /* ── 터치 액션: 이 두 영역의 세로는 우리가 맡는다 ─────────────────── */
  function ensureTouchAction() {
    var stage = $('newsFlipStage');
    if (stage) {
      for (var i = 0; i < stage.children.length; i++) {
        var s = stage.children[i];
        if (s && s.style && s.style.touchAction !== 'none') s.style.touchAction = 'none';
      }
    }
    var paper = $('newsPaperRoot');
    if (paper && paper.style.touchAction !== 'none') paper.style.touchAction = 'none';
  }

  /* ── 엔진 ─────────────────────────────────────────────────────────── */
  var S = null, active = 0;

  function onDown(e) {
    if (e.pointerType === 'mouse') return;
    active++;
    if (active > 1) { if (S) S.dead = true; return; }
    var sc = pick(e.target);
    if (!sc) { S = null; return; }
    ensureTouchAction();
    S = {
      sc: sc, id: e.pointerId,
      y0: e.clientY, x0: e.clientX, top0: sc.getTop(),
      left0: sc.stage ? sc.stage.scrollLeft : 0,
      axis: 0, dead: false, lastY: e.clientY, lastT: e.timeStamp || Date.now(), v: 0, moved: 0,
      x: e.clientX
    };
  }

  function onMove(e) {
    if (!S || S.dead || e.pointerId !== S.id) return;
    var dy = e.clientY - S.y0, dx = e.clientX - S.x0;
    if (!S.axis) {
      if (Math.abs(dy) >= 1 && Math.abs(dy) >= Math.abs(dx)) S.axis = 1;
      else if (Math.abs(dx) >= 3 && Math.abs(dx) > Math.abs(dy)) {
        if (!S.sc.stage) { S.dead = true; return; }   /* 목록 가로 — 네이티브에 양보 */
        S.axis = 2;
      } else return;
    }

    if (S.axis === 1) {
      var max = S.sc.getMax();
      var next = S.top0 - dy;
      if (next < 0) {
        if (S.sc.ptr && S.top0 <= 0 && dy > 0) { S.dead = true; return; }  /* 당겨서 새로고침에 양보 */
        next = 0;
      } else if (next > max) next = max;
      S.sc.setTop(next);
      S.moved = Math.abs(dy);
      var now = e.timeStamp || Date.now();
      var dt = Math.max(1, now - S.lastT);
      S.v = 0.72 * S.v + 0.28 * ((e.clientY - S.lastY) / dt);
      S.lastY = e.clientY; S.lastT = now;
      if (e.cancelable) e.preventDefault();
      return;
    }

    /* 가로 — 기사 넘김 (스냅·부드러운 스크롤을 잠시 꺼야 손가락을 그대로 따라온다) */
    var st = S.sc.stage;
    if (!S.hStart) {
      S.hStart = 1;
      S.snapPrev = st.style.scrollSnapType;
      S.behPrev = st.style.scrollBehavior;
      st.style.scrollSnapType = 'none';
      st.style.scrollBehavior = 'auto';
    }
    var w = Math.round(st.clientWidth) || 1;
    var maxL = (st.children.length - 1) * w;
    var left = Math.max(0, Math.min(maxL, S.left0 - dx));
    st.scrollLeft = left;
    S.moved = Math.abs(dx);
    var dtx = Math.max(1, (e.timeStamp || Date.now()) - S.lastT);
    S.v = 0.72 * S.v + 0.28 * ((e.clientX - S.x) / dtx);
    S.x = e.clientX; S.lastT = e.timeStamp || Date.now();
    if (e.cancelable) e.preventDefault();
  }

  var flingRaf = 0;
  function onUp(e) {
    if (e && e.pointerType === 'mouse') return;
    if (active > 0) active--;
    if (!S) return;
    if (e && S.id !== undefined && e.pointerId !== undefined && e.pointerId !== S.id) return;
    var s = S; S = null;
    if (s.dead || !s.moved) return;
    var v = Math.max(-MAXV, Math.min(MAXV, s.v));

    if (s.axis === 2 && s.sc.stage) {
      var st = s.sc.stage;
      var w = Math.round(st.clientWidth) || 1;
      var maxL = (st.children.length - 1) * w;
      var cur = st.scrollLeft;
      var i0 = Math.round(s.left0 / w);
      var far = cur - s.left0;
      var idx = i0;
      if (Math.abs(v) > 0.45) idx = i0 + (v > 0 ? 1 : -1);       /* 빠르게 튕기면 한 칸 */
      else if (Math.abs(far) > w * 0.16) idx = i0 + (far > 0 ? 1 : -1);
      idx = Math.max(0, Math.min(Math.round(maxL / w), idx));
      st.style.scrollSnapType = s.snapPrev || '';
      st.style.scrollBehavior = s.behPrev || '';
      try { st.scrollTo({ left: idx * w, behavior: 'smooth' }); } catch (err) { st.scrollLeft = idx * w; }
      return;
    }

    if (s.axis !== 1 || Math.abs(v) < MINV) return;
    if (flingRaf) cancelAnimationFrame(flingRaf);
    var sc = s.sc, pos = sc.getTop(), max = sc.getMax();
    function step() {
      flingRaf = 0;
      v *= DECAY;
      pos -= v * 16;
      if (pos <= 0) { pos = 0; v = 0; }
      else if (pos >= max) { pos = max; v = 0; }
      sc.setTop(pos);
      if (Math.abs(v) >= MINV) flingRaf = requestAnimationFrame(step);
    }
    flingRaf = requestAnimationFrame(step);
  }

  function bind() {
    if (document.__sg5v239touch) return;
    document.__sg5v239touch = 1;
    document.addEventListener('pointerdown', onDown, { capture: true, passive: true });
    document.addEventListener('pointermove', onMove, { capture: true, passive: false });
    document.addEventListener('pointerup', onUp, { capture: true, passive: true });
    document.addEventListener('pointercancel', onUp, { capture: true, passive: true });
  }

  /* ── 기사 카드 누름 피드백 — 더 즉각적이고 가볍게 ─────────────────── */
  var CSS = `
.np-item {
  transition: transform .09s cubic-bezier(.2,.9,.3,1), background .09s linear;
}
.np-item.is-press, .np-item:active {
  transform: scale(.992);
  transition-duration: 0s;
}
.np-item.is-press .np-hl, .np-item:active .np-hl { text-decoration-thickness: 2px; }
/* 이 두 영역 안에서는 브라우저가 세로 스크롤을 저울질하지 않는다 → 1px 부터 반응 */
#newsFlipStage .nm-slide,
#newsFlipStage .nm-slide *,
#newsPaperRoot,
#newsPaperRoot * {
  touch-action: none !important;
}
#newsModalCard .nm-slide { overscroll-behavior-y: contain; }
@media (prefers-reduced-motion: reduce) {
  .np-item, .np-item.is-press, .np-item:active { transition: none; transform: none; }
}
`;
  function injectCss() {
    var el = $('sg5v239tCss');
    if (!el) {
      el = document.createElement('style');
      el.id = 'sg5v239tCss';
      (document.head || document.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== V) { el.textContent = CSS; el.setAttribute('data-v', V); }
  }

  function boot() {
    try { injectCss(); bind(); ensureTouchAction(); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);

  /* 모달이 열릴 때 슬라이드가 새로 만들어지므로 그때마다 touch-action 을 다시 건다 */
  setInterval(function () {
    if (document.body && document.body.classList.contains('news-modal-open')) ensureTouchAction();
  }, 900);

  window.SG5V239T = { version: V, rebind: bind, pick: pick, ensure: ensureTouchAction };
})();
