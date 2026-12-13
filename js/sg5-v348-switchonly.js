/* ═══════════════════════════════════════════════════════════════════════════
   v348 · 지도 레이어 시트 — 오른쪽 알약 스위치를 눌렀을 때만 켜지고 꺼진다
   ───────────────────────────────────────────────────────────────────────────
   [제보] 2026-12-13 사용자 (통합 지도 레이어 시트 캡처와 함께)
     "알약버튼을 눌렀을때만 동작하도록 해줘. 지금은 해당바를 누르기만 해도 동작하네 .."

   [원인 — 402×874 터치로 실측, live v343]
     · 시트의 토글 행은 <label> 이 아니라 <button class="um-tg"> · <button class="jb-tb">
       이고, 그 버튼이 곧 행 전체다. 그래서 제목·설명 글자나 오른쪽 여백을 눌러도
       버튼의 클릭 핸들러가 그대로 돌아 토글이 뒤집혔다.
       · 위성 뷰 행 글자 터치 → false→true / 오른쪽 여백 터치 → true→false
       · 지하철역 행 글자 터치 → true→false / 지하철 노선 행도 같음
     · 행의 클릭을 잡는 곳이 여러 군데다 — 문서 버블 단계(rgBind: .um-tg·.rg-tg),
       버튼마다 붙은 직접 핸들러(.jb-tb 9종), v197 의 문서 캡처 단계(subway).
       한 곳만 고치면 다른 경로로 같은 일이 남으므로 **한 지점**에서 막는다.
     · 설정 시트도 같은 모양(.sg5-set-row + .sg5-switch)의 행이 여러 모듈에 흩어져 있어
       (다크모드·알림·계절·모션 줄이기·고대비·색약 배려·데이터 절약·진동·한 손 모드 …),
       일부만 고치면 같은 화면에서 어떤 행은 글자를 눌러도 되고 어떤 행은 안 되는
       들쭉날쭉이 된다. 스위치를 가진 행이면 모듈과 상관없이 같은 규칙을 준다.
     · 시트 카드(z-index 4200)가 하단 플로팅 독(z-index 9000) **아래**라, 독이 시트 위에
       얹혀 맨 아래 행의 스위치를 덮었다. 카드 여백을 늘려도 독은 여전히 그 위에 떠 있다.

   [이 모듈이 하는 일]
     1) 시트 안 토글 행(.um-tg · .jb-tb)은 행 전체가 손가락을 받지 않고
        (pointer-events:none), 오른쪽 알약 스위치(.um-sw)에만 조작면을 준다.
        보이는 스위치는 51×31 그대로 두고 :before 로 누를 수 있는 면만 75×57 로 넓힌다.
     2) 설정 시트도 스위치(.sg5-switch)를 가진 행에만 같은 규칙을 준다
        (data-sg5sw="1" 로 표시 — :has() 는 v290 에서 성능 때문에 걷어낸 방식이라 쓰지 않는다).
        다른 화면으로 넘어가는 설정 행(프로필·자료·APK·공유 등)은 그대로 행 전체를 누른다.
     3) 문서 캡처 단계에서 한 번 더 확인한다 — 실제 포인터로 들어온 클릭이 스위치 밖
        (글자·여백)에서 났으면 preventDefault + stopImmediatePropagation 으로 삼킨다.
        어느 핸들러가 붙어 있든 이 지점을 지나므로 빠지는 경로가 없다.
        키보드(Enter/Space, e.detail===0)는 지금처럼 행에서 바로 조작된다.
     4) 지도 레이어 시트를 하단 플로팅 독 위로 올린다(z-index 9200).  독이 시트 위에 얹혀
        맨 아래 행의 스위치를 덮고 있었고, 카드 아래 여백(16px + 안전영역)은
        올린 뒤로 충분하다 — '적용하고 닫기'도 화면 맨 아래에 붙는다.

   [건드리지 않는 것]
     · 학군 행(.um-hk)은 스위치가 아니라 ▾ 로 펼치는 행이라 그대로 행 전체를 누른다.
     · 학군 하위 7종(.um-fly-i)은 점 표시가 곧 조작 대상인 목록이라 그대로.
     · 지도 위에 떠 있는 같은 버튼들(.um-layer-body 밖)은 예전 그대로 동작한다.

   [비상 스위치] ?nov348=1 — 이 모듈만 끈다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v348) return;
  window.__sg5v348 = 1;
  try { if (/[?&]nov348=1/.test(location.search)) { window.__sg5v348off = 1; return; } } catch (e) {}

  var D = document;

  var CSS = ''
    /* ── 1. 시트 안 토글 행 — 행 전체는 손가락을 받지 않는다 ───────────── */
    + '.um-layer-body .um-tg,.um-layer-body .jb-tb{pointer-events:none !important;}'
    /* ── 2. 오른쪽 알약 스위치만 조작면 ────────────────────────────────── */
    + '.um-layer-body .um-tg>.um-sw,.um-layer-body .jb-tb>.um-sw{'
    +   'pointer-events:auto !important;cursor:pointer;touch-action:manipulation;'
    +   '-webkit-tap-highlight-color:transparent;}'
    /* 손가락 타겟 — 보이는 크기는 그대로, 누를 수 있는 면만 넓힌다(51×31 → 75×57) */
    + '.um-layer-body .um-tg>.um-sw::before,.um-layer-body .jb-tb>.um-sw::before{'
    +   'content:"";position:absolute;inset:-13px -12px;border-radius:999px;}'
    /* 누르는 동안만 아주 약한 반응 — 행 배경은 그대로 둔다 */
    + '.um-layer-body .um-tg>.um-sw:active,.um-layer-body .jb-tb>.um-sw:active{'
    +   'filter:brightness(.95);}'

    /* ── 3. 설정 시트 — 스위치를 가진 행(data-sg5sw)만 같은 규칙 ────────── */
    + '.sg5-set-row[data-sg5sw="1"]{pointer-events:none !important;}'
    + '.sg5-set-row[data-sg5sw="1"]>.sg5-switch{'
    +   'pointer-events:auto !important;cursor:pointer;touch-action:manipulation;'
    +   '-webkit-tap-highlight-color:transparent;}'
    + '.sg5-set-row[data-sg5sw="1"]>.sg5-switch::before{'
    +   'content:"";position:absolute;inset:-12px -10px;border-radius:999px;}'

    /* ── 4. 시트가 하단 플로팅 독(z-index 9000) 위에 오게 ──────────────────
       시트는 모달이므로 스크림까지 독을 덮어야 한다(9200 < 뉴스 라이트박스 9400).
       올리고 나면 카드 아래 여백(16px + 안전영역)은 원래 값으로 충분하다. */
    + '.um-layer-sheet{z-index:9200 !important;}';

  function inject() {
    var head = D.head || D.documentElement;
    if (!head) return;
    var s = D.getElementById('sg5V348Css');
    if (!s) {
      s = D.createElement('style');
      s.id = 'sg5V348Css';
      s.textContent = CSS;
    }
    head.appendChild(s);   /* 다른 모듈이 나중에 덧쓰지 않도록 항상 맨 뒤로 */
  }
  inject();
  D.addEventListener('DOMContentLoaded', inject);
  window.addEventListener('load', inject);

  /* ── 5. 설정 행 표시 — 스위치를 가진 행에만 data-sg5sw ───────────────── */
  function markRows(root) {
    var list = (root || D).querySelectorAll ? (root || D).querySelectorAll('.sg5-set-row') : [];
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (r.querySelector(':scope > .sg5-switch')) {
        if (!r.hasAttribute('data-sg5sw')) r.setAttribute('data-sg5sw', '1');
      } else if (r.hasAttribute('data-sg5sw')) {
        r.removeAttribute('data-sg5sw');
      }
    }
  }
  markRows();
  D.addEventListener('DOMContentLoaded', function () { markRows(); });
  window.addEventListener('load', function () { markRows(); });

  /* 설정 화면은 열 때마다 새로 만들어지므로, 새 행이 붙으면 표시를 갱신한다 */
  var markTimer = 0;
  function queueMark() {
    if (markTimer) return;
    markTimer = setTimeout(function () { markTimer = 0; markRows(); }, 400);
  }
  if (window.MutationObserver) {
    try {
      new MutationObserver(queueMark).observe(D.documentElement, { childList: true, subtree: true });
    } catch (e) {}
  }
  /* 손가락이 닿는 순간에도 한 번 표시 — 관찰자가 늦어도 그 행만은 바로 규칙 적용 */
  D.addEventListener('pointerdown', function (e) {
    var row = e.target && e.target.closest ? e.target.closest('.sg5-set-row') : null;
    if (row && row.querySelector(':scope > .sg5-switch') && !row.hasAttribute('data-sg5sw')) {
      row.setAttribute('data-sg5sw', '1');
    }
  }, true);

  /* ── 6. 클릭 한 지점에서 막는다 ──────────────────────────────────────── */
  var ROW_SEL = '.um-layer-body .um-tg,.um-layer-body .jb-tb';
  var SW_SEL = '.um-sw,.sg5-switch';

  D.addEventListener('click', function (e) {
    if (e.detail === 0) return;             /* 키보드(Enter/Space) — 행에서 바로 조작 */
    if (!e.target || !e.target.closest) return;
    if (e.target.closest(SW_SEL)) return;   /* 알약 스위치 — 그대로 통과 */
    var row = e.target.closest(ROW_SEL);
    if (!row) {
      var setRow = e.target.closest('.sg5-set-row');
      if (setRow && setRow.querySelector(':scope > .sg5-switch')) row = setRow;
    }
    if (!row) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
})();
