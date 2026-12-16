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

  /* ③ 섹션 해시 — 화면이 그림보다 늦게 잡혀 탭이 안 바뀌거나 목표가 붙은 서브탭 바 밑에
        가리는 경우가 있어, 준비된 뒤에 한 번 더 자리로 데려간다.
        (사용자가 먼저 탭·화면을 만졌으면 그 선택을 지킨다) */
  function hashState() {
    var id = hashId();
    /* v399.2 · 앱이 탭을 바꾸며 주소의 해시를 지워 버린 경우가 있어,
       방금 들어온 해시를 잠시 기억해 두고 그림이 제자리를 찾으면 다시 데려간다. */
    if (!id && pendingHash && Date.now() - pendingAt < 3000) id = pendingHash;
    if (!id || MODAL_HASH[id]) return null;
    var el = D.getElementById(id);
    if (!el) return null;
    var pane = el.closest ? el.closest('.rv-pane') : null;
    var tabAct = D.body.getAttribute('data-rv-tab') || '';
    var needTab = !pane || pane.id !== 'pane-' + tabAct;
    var nav = D.querySelector('.rv-pane.is-active .v250-nav');
    var r = el.getBoundingClientRect();
    var nr = nav ? nav.getBoundingClientRect() : null;
    var covered = !!(nr && r.height > 0 && r.top < nr.bottom - 2);
    var hidden = el.getClientRects().length === 0;
    return { id: id, needTab: needTab, covered: covered, hidden: hidden };
  }

  function rehonorSection() {
    if (window.__sg5HashDrop) return;
    try {
      if (window.__sg5UserScrollAt && Date.now() - window.__sg5UserScrollAt < 1500) return;
    } catch (e) {}
    var st = hashState();
    if (!st || !(st.needTab || st.covered || st.hidden)) return;
    if (typeof window.sg5JumpTo !== 'function') return;
    /* 주소에도 다시 세운다 — 이 함수가 돈 뒤에는 화면과 주소가 같아야 한다 */
    try { window.sg5JumpTo(st.id, { flash: false }); } catch (e) {}
  }

  var pendingHash = '';
  var pendingAt = 0;

  function rememberPending() {
    var id = hashId();
    if (!id) return;
    pendingHash = id;
    pendingAt = Date.now();
  }

  function boot() {
    wrapJump();
    if (window.__sg5InitialHash) {
      pendingHash = String(window.__sg5InitialHash).replace('#', '');
      pendingAt = Date.now();
      if (!window.__sg5HashAt) window.__sg5HashAt = pendingAt;
    }
    honorModalHash();
    [300, 1200, 2400, 4000].forEach(function (ms) { setTimeout(honorModalHash, ms); });
    [700, 1500, 2600].forEach(function (ms) { setTimeout(rehonorSection, ms); });
    window.addEventListener('hashchange', function (e) {
      window.__sg5HashDrop = 0;
      window.__sg5HashAt = Date.now();       /* 셸이 이 해시를 지키도록 */
      /* v399.2 · 앱이 탭을 바꾸며 주소의 해시를 먼저 지워 버리면 location.hash 가 빈 값이다.
         이때는 해시change 이벤트가 들고 온 주소(newURL)에서 목적지를 얻는다. */
      var id = '';
      try { id = String((new URL(e.newURL)).hash || '').replace('#', ''); } catch (err) { id = ''; }
      if (!id) id = hashId();
      if (id) { pendingHash = id; pendingAt = Date.now(); }
      setTimeout(honorModalHash, 60);
      [700, 1400].forEach(function (ms) { setTimeout(rehonorSection, ms); });
    });
    /* 공지 모달이 나중에 붙는 경우를 위해 이동 함수를 다시 감싼다 */
    [600, 1800, 3600].forEach(function (ms) { setTimeout(wrapJump, ms); });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
