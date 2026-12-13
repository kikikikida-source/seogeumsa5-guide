/* ═══════════════════════════════════════════════════════════════════════════
   v336 · 여는 탭의 '유령 클릭'이 방금 연 화면을 곧바로 닫던 문제
   ───────────────────────────────────────────────────────────────────────────
   [제보] 2026-12-13 09:0x 사용자
     "오늘의 신문 보기가 안되네. 클릭하면 팅겨"
   ───────────────────────────────────────────────────────────────────────────
   [원인 — 360×780 터치로 실측, 2026-12-13]

     ① 안드로이드 터치로 기사 목록(.np-item)을 누르면 sg5-v241-touch.js 의
        onCardUp 이 **touchend 시점**에 openNewsModal() 을 부른다(체감 반응을 위해).
     ② v333(2026-12-12)은 기사 카드를 **오른쪽 화면 밖에서 310ms 동안** 밀려
        들어오게 바꿨다. 모달이 열린 직후 300ms 동안 그 자리에는 스크림만 있다.
     ③ 브라우저는 touchend 뒤 한 번 더 **합성 click** 을 보낸다(실측: touchend →
        click 27ms). 좌표는 원래 기사 카드 자리인데, 그 지점에 지금 있는 요소는
        방금 뜬 #newsModal 스크림이다.
     ④ #newsModal 의 인라인 핸들러 `if(event.target===this)closeNewsModal()` 이
        이것을 '바깥을 눌렀다'로 판정 → **열린 지 약 250ms 만에 스스로 닫힌다.**

     · 확인: touchend 대상 np-sum → 27ms 뒤 click target #newsModal →
       HTMLDivElement.onclick(index.html 스크림) → closeNewsModal.
     · A/B: ?nov333=1(v333 끔) → 모달 유지. v333 켬 → 즉시 닫힘.
     · 마우스 클릭(.click())으로는 재현되지 않는다(클릭 대상이 카드 그대로).
       그래서 데스크톱 검증에서는 계속 정상으로 보였고 폰 터치에서만 났다.
     · v333 이전에는 카드가 아래에서 떠올라 300ms 뒤에도 손가락 자리를 카드가
       덮고 있었으므로 이 유령 클릭이 스크림에 떨어지지 않았다 = v333 회귀.

   [이 모듈이 하는 일]
     · touchend 의 대상과, 그 뒤 600ms 안에 오는 click 의 대상을 비교한다.
     · click 이 **방금 열린 화면의 바깥 상자(스크림)** 에 떨어졌는데, 그 터치가
       **그 화면 바깥에서 시작**했다면 = 그 탭이 이 화면을 연 것이다 → 유령 클릭.
       캡처 단계에서 삼켜(preventDefault + stopImmediatePropagation) 화면이
       닫히지 않게 한다.
     · 사용자가 스크림을 **직접** 눌러 닫는 경우는 터치 시작점이 그 화면 안이므로
       그대로 통과한다. 카드 안쪽을 누른 경우도 그대로 통과한다.
     · v333 이 슬라이드로 바꾼 모든 안쪽 화면(신문·공지·PDF·랭킹·설정·자료 등)에
       같은 규칙을 적용한다 — 뉴스만 막으면 같은 버그가 옆 화면에서 재발한다.

   [비상 스위치] ?nov336=1 — 이 모듈만 끈다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v336) return;
  window.__sg5v336 = 1;

  var W = window, D = document;

  try { if (/[?&]nov336=1/.test(location.search)) { window.__sg5v336off = 1; return; } } catch (e) {}

  /* 유령 클릭이 떨어질 수 있는 '바깥 상자'(스크림)들 — v333 CARD_TARGETS/ROOT_TARGETS 와 같은 목록 */
  var SCREENS = [
    '#newsModal', '#dlModal', '#sg5AptModal', '#pdfModal', '#sg5NoticeModal', '#sg5RankModal',
    '#sg5MyPageModal', '#sg5MemberAdminModal', '#sg5AuthModal', '#ownApplyModal', '#ownAdminModal',
    '#sg5NotiModal', '#arcUploadModal', '#arcAdminModal', '#attFormSheet', '#sg5ApkSheet',
    '#sg5DirZoomModal', '#sg5SettingsBackdrop', '#sg5QuickEditModal'
  ];
  /* 상자 안의 '내용물' — 여기를 누른 것은 진짜 조작이다 */
  var CARD_SEL = '.news-modal,.pdf-modal,.sg5-rank-win,.sg5-auth-box,.arc-modal,' +
    '.sky-sheet-card,.sg5-aps-sheet,.sg5-dz-card,.sg5v-win,.s3-overlay > *';

  var WIN = 600;          /* touchend → click 사이 허용 폭(실측 27ms, 300ms 지연 기기도 포함) */
  var last = null;        /* { t, target } */
  var stat = { blocked: 0, lastBlocked: null };

  function screenOf(node) {
    for (var i = 0; i < SCREENS.length; i++) {
      var el = D.querySelector(SCREENS[i]);
      if (el && node && (el === node || el.contains(node))) return el;
    }
    return null;
  }

  function onTouchEnd(e) {
    var t = e && e.target;
    if (!t || !t.nodeType) { last = null; return; }
    last = { t: Date.now(), target: t };
  }

  function onClick(e) {
    if (!last) return;
    if (Date.now() - last.t > WIN) { last = null; return; }

    var target = e.target;
    if (!target || !target.nodeType) return;

    /* 카드(내용물) 안쪽을 누른 것은 그대로 */
    try { if (target.closest && target.closest(CARD_SEL)) return; } catch (err) {}

    var root = screenOf(target);
    if (!root) return;

    /* 터치가 이 화면 안에서 시작됐다 = 사용자가 이 화면(스크림)을 직접 누른 것 → 그대로 */
    if (root === last.target || root.contains(last.target)) return;

    /* 터치 시작점이 이 화면 바깥 = 방금 그 탭으로 이 화면이 열렸다 → 유령 클릭 */
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    stat.blocked++;
    stat.lastBlocked = {
      at: new Date().toISOString(),
      screen: root.id || root.className,
      touchOn: (last.target.id || last.target.className || last.target.tagName || '').toString().slice(0, 60),
      gapMs: Date.now() - last.t
    };
    if (W.console && console.debug) console.debug('[v336] 여는 탭의 유령 클릭을 삼켰습니다', stat.lastBlocked);
  }

  D.addEventListener('touchend', onTouchEnd, { capture: true, passive: true });
  D.addEventListener('touchcancel', function () { last = null; }, { capture: true, passive: true });
  D.addEventListener('click', onClick, true);

  /* 검증용 — 화면 없이도 막은 횟수를 읽을 수 있게 */
  W.sg5V336State = function () { return { blocked: stat.blocked, lastBlocked: stat.lastBlocked }; };

  /* v248 이 '앱이 직접 닫는 길'까지 모션으로 감싸므로, 그 래퍼 뒤에도 한 겹 더 둔다 */
  W.dispatchEvent(new Event('sg5v336-ready'));
})();
