/* ============================================================================
   v399 · 3차 UI/UX 고도화 — 해시 딥링크(동선)
   ─ `#anNotice` 처럼 화면이 아니라 '모달'을 여는 주소가 있다.
     홈 퀵메뉴·오늘의 소식 카드·설정 › 공지사항은 모두 `#anNotice` 로 가는데,
     정작 그 id 를 가진 요소가 없어 sg5JumpTo 가 false 로 끝나고
     설정 › 공지사항은 눌러도 아무 일도 일어나지 않았다.
   ─ 그래서 ① sg5JumpTo('anNotice') 를 공지 모달 열기로 연결하고
     ② 주소에 #anNotice 로 들어오거나 해시가 바뀌어도 같은 일을 한다.
   ─ 그 밖의 섹션 해시는 기존 셸(syncFromHash · v360 honorHash)이 탭·서브탭을 열고
     스크롤한다. 이 파일은 그 위에 '모달 주소'만 얹는다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v399) return;
  window.__sg5v399 = 1;

  var D = document;
  function $(id) { return D.getElementById(id); }

  /* 주소 → 여는 창 */
  var MODAL_HASH = {
    anNotice: function () {
      if (typeof window.sg5OpenNoticeModal === 'function') { window.sg5OpenNoticeModal(); return true; }
      return false;
    }
  };

  function hashId() {
    return String((window.location.hash || '')).replace('#', '');
  }

  function openModalHash(id) {
    var fn = MODAL_HASH[id];
    if (!fn) return false;
    try { return fn() === true; } catch (e) { return false; }
  }

  /* ① 공통 이동 함수에 '모달 주소'를 얹는다 (검색·설정·퀵메뉴가 모두 이 문으로 들어온다) */
  function wrapJump() {
    ['sg5JumpTo', 'rvGoSection'].forEach(function (name) {
      var orig = window[name];
      if (typeof orig !== 'function' || orig.__v399hash) return;
      var wrapped = function (id, opts) {
        if (MODAL_HASH[id] && openModalHash(id)) {
          if (!opts || opts.href !== false) {
            try { history.replaceState(null, '', '#' + id); } catch (e) {}
          }
          return false;
        }
        return orig.apply(this, arguments);
      };
      wrapped.__v399hash = 1;
      window[name] = wrapped;
    });
  }

  /* ② 주소로 들어온 경우 — 셸 초기화 뒤에 한 번,
        동작이 늦게 준비되면(공지 모달은 로그인 뒤에 붙는다) 몇 번 더 확인한다 */
  function honorModalHash() {
    var id = hashId();
    if (!id || !MODAL_HASH[id]) return;
    if (D.getElementById(id)) return;              /* 실제 섹션이 있으면 셸이 처리한다 */
    if (openModalHash(id)) {
      /* 모달을 열었으니 주소는 그대로 두되, 셸의 스크롤 보정이 끼어들지 않게 표시 */
      window.__sg5HashDrop = 1;
    }
  }

  function boot() {
    wrapJump();
    honorModalHash();
    [300, 1200, 2400, 4000].forEach(function (ms) { setTimeout(honorModalHash, ms); });
    window.addEventListener('hashchange', function () {
      window.__sg5HashDrop = 0;
      setTimeout(honorModalHash, 60);
    });
    /* 공지 모달이 나중에 붙는 경우를 위해 이동 함수를 다시 감싼다 */
    [600, 1800, 3600].forEach(function (ms) { setTimeout(wrapJump, ms); });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
