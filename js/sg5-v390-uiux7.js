/* ══════════════════════════════════════════════════════════════════════════
   v390 · UI/UX 6대 관점 2차 고도화 — 5건

   ① 정보 구조(IA) — 홈 「내 조건 설정」 시트 안에서 히어로(내 돈 카드)와
     完全相同하게 겹치던 3개 카드(`내 분담금` · `다음 일정 · 시공사 공사비
      검토 마감` · `지금 궁금한 것`)를 정리한다. 히어로에 이미 '내 예상
      분담금'과 'D-16'이 있으므로 시트는 '조건을 넣고 바꾸는 일'만 한다.
      `처음 안내 다시 하기 · 초기화`(고유 기능)는 시트 꼬리말로 남긴다.
      `내 돈·내 상황 더 보기` · `총회 자료` 흐름은 손대지 않는다.

   ② 동선·사용성 — `사업 > 내 돈 계산` 에서 `내 조건(권리가액)` 과 계산기의
      `종전자산평가액` 두 입력칸이 위아래로 겹쳐 보이던 것.
      → 값이 있으면 「내 조건」을 **한 줄 요약 + 바꾸기 ▾** 로 접고,
        두 입력칸을 **양방향 실시간 연동**(어느 칸에 넣어도 함께 바뀐다).
      → `계산기 … 바꾸기 ▾` 문구를 `다른 계산기 보기 ▾` 로 다듬는다.

   ③ 내비게이션 — `사업·시세·소통` 에서 하단 `지도` 를 열었다가 ✕ 로 닫으면
      무조건 홈으로 떨어지던 것 → **직전 탭**으로 복귀(보던 자리까지).
      전체화면 지도에서 `유형·구·군·단계` 필터를 여는 **콤팩트 필터 패널**
      (토글, 지도 아래 접히고 펴짐)을 붙인다. 칩 목록은 지도 시트의 것을
      그대로 옮겨 와 쓰므로 숫자·선택 상태가 같은 값을 가리킨다.

   ④ 어포던스 — `사업 현황` 카드 안에서 같은 자리 펼침인데 `›` 로 남아
      `▾` 와 겹쳐 보이던 클릭 신호를 `▾/▴` 하나로 통일한다.
      (다른 화면으로 **이동**하는 링크의 `›` 는 그대로 둔다)

   ⑤ 레이아웃 — `공사비 · 사업 지연 연동 시뮬레이터` 아래 긴 `※ 추정 …`
      안내문을 기본 접힘(`계산 기준·유의사항 자세히 보기 ▾`)으로.
      (마크업은 index.html 에서 details 로 감쌌고, 여기서 모양만 맞춘다)

   ─ 기존 기능·딥링크·스크롤 복원·iOS 디자인 톤은 그대로 둔다.
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v390) return;
  window.__sg5v390 = 1;

  var D = document, W = window;
  var RM = false;
  try { RM = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  function $(id) { return D.getElementById(id); }
  function qs(s, r) { try { return (r || D).querySelector(s); } catch (e) { return null; } }
  function qsa(s, r) { try { return [].slice.call((r || D).querySelectorAll(s)); } catch (e) { return []; } }
  function digits(v) { return String(v == null ? '' : v).replace(/[^0-9]/g, ''); }
  function comma(n) { return Number(n || 0).toLocaleString('ko-KR'); }
  function eok(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    var a = Math.floor(n / 100000000), b = Math.round((n % 100000000) / 10000);
    if (a && b) return a + '억 ' + b.toLocaleString('ko-KR') + '만';
    if (a) return a + '억';
    return b.toLocaleString('ko-KR') + '만';
  }
  var STAT = { arrows: 0, condFold: 0, mapRestore: 0, mapFilter: 0 };

  /* ══════════════════════════════════════════════════════════════════════
     스타일
     ══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* ── ① MY 시트 — 히어로와 겹치는 3개 카드 정리 ─────────────────── */
    '#v185MyCards .v185-cards{display:none !important;}',
    '#v185MyCards{margin:0 !important;padding:0 !important;background:none !important;',
    '  box-shadow:none !important;border:0 !important;}',
    '#v185MyCards .v185-mc-reset{display:flex;justify-content:center;align-items:center;',
    '  margin:16px 0 2px !important;padding-top:14px;border-top:1px solid rgba(15,23,42,.07);}',
    'html[data-theme="dark"] #v185MyCards .v185-mc-reset{border-top-color:rgba(255,255,255,.10);}',
    '#v185MyCards .v185-mc-reset .v185-linkbtn{min-height:44px;display:inline-flex;align-items:center;',
    '  padding:0 10px !important;font-size:12px !important;color:#5B7A9E !important;',
    '  text-decoration:underline !important;text-decoration-style:dotted !important;text-underline-offset:3px;}',
    '#v185MyCards .v185-mc-reset .v185-linkbtn::after{content:"";position:absolute;}',
    'html[data-theme="dark"] #v185MyCards .v185-mc-reset .v185-linkbtn{color:#9AA9BD !important;}',
    /* 시트 안에서는 설명 문단(이미 위에서 다 한 말)을 한 번만 */
    '#sg5MySheetBody > #v185MyCards:empty{display:none !important;}',

    /* ── ② 내 조건 — 한 줄 요약으로 접기 ─────────────────────────────── */
    '#sg5MyCond{padding:0 !important;overflow:hidden;}',
    '#sg5MyCond > .sg5cond-h, #sg5MyCond > .sg5cond-row, #sg5MyCond > .sg5cond-msg,',
    '#sg5MyCond > .sg5cond-link{padding-left:14px;padding-right:14px;}',
    '#sg5MyCond > .sg5cond-h{padding-top:12px;}',
    '#sg5MyCond > .sg5cond-msg{margin-bottom:12px;}',
    /* 요약 줄 */
    '#sg5MyCond > .sg5cond-sum{display:none;}',
    '#sg5MyCond.is-set > .sg5cond-sum{display:flex;align-items:center;gap:8px;width:100%;',
    '  min-height:52px;box-sizing:border-box;padding:0 12px 0 14px;border:0;background:none;',
    '  font-family:inherit;text-align:left;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;}',
    '#sg5MyCond > .sg5cond-sum:active{opacity:.72;}',
    '#sg5MyCond .sg5cond-sum-k{flex:0 0 auto;font-size:10.5px;font-weight:800;letter-spacing:.01em;',
    '  color:#0A63C8;background:#fff;border:1px solid rgba(0,113,227,.18);border-radius:999px;padding:1px 7px;}',
    'html[data-theme="dark"] #sg5MyCond .sg5cond-sum-k{color:#9ED3FF;background:rgba(10,26,46,.8);border-color:rgba(120,180,255,.32);}',
    '#sg5MyCond .sg5cond-sum-v{flex:1 1 auto;min-width:0;font-size:13px;font-weight:800;letter-spacing:-.02em;',
    '  color:#12324F;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    'html[data-theme="dark"] #sg5MyCond .sg5cond-sum-v{color:#EAF2FF;}',
    '#sg5MyCond .sg5cond-sum-go{flex:0 0 auto;display:inline-flex;align-items:center;gap:3px;height:30px;',
    '  padding:0 10px;border-radius:999px;background:rgba(49,130,246,.08);color:#3182f6;',
    '  font-size:11.5px;font-weight:800;letter-spacing:-.02em;line-height:1;}',
    '#sg5MyCond .sg5cond-sum-go i{font-style:normal;font-size:9px;line-height:1;margin-top:1px;transition:transform .18s ease;}',
    '#sg5MyCond.is-open .sg5cond-sum-go i{transform:rotate(180deg);}',
    'html[data-theme="dark"] #sg5MyCond .sg5cond-sum-go{background:rgba(90,160,255,.14);color:#7fb4ff;}',
    /* 접힌 상태에서는 편집 줄·설명을 감춘다 */
    '#sg5MyCond.is-set:not(.is-open) > .sg5cond-h,',
    '#sg5MyCond.is-set:not(.is-open) > .sg5cond-row,',
    '#sg5MyCond.is-set:not(.is-open) > .sg5cond-msg,',
    '#sg5MyCond.is-set:not(.is-open) > .sg5cond-link{display:none !important;}',
    /* 두 입력칸이 같은 값임을 알려 주는 한 줄 (편집할 때만) */
    '#sg5MyCond .sg5cond-link{margin:8px 0 10px;font-size:11.5px;line-height:1.5;font-weight:700;letter-spacing:-.01em;',
    '  color:#5B7A9E;word-break:keep-all;}',
    'html[data-theme="dark"] #sg5MyCond .sg5cond-link{color:#93A9C2;}',
    '#sg5MyCond .sg5cond-link b{font-weight:800;color:#0A63C8;}',
    'html[data-theme="dark"] #sg5MyCond .sg5cond-link b{color:#7FB4FF;}',
    /* 계산기 쪽 입력칸에 붙는 '위 내 조건과 같은 값' 배지 */
    '#calc .input-group.sg5-same #assetInput{border-color:rgba(49,130,246,.45);}',
    '#calc .sg5-same-tag{display:inline-flex;align-items:center;gap:4px;margin:0 0 6px;padding:2px 8px;',
    '  border-radius:999px;background:rgba(49,130,246,.09);color:#1769D2;font-size:11px;font-weight:800;',
    '  letter-spacing:-.01em;line-height:1.4;}',
    'html[data-theme="dark"] #calc .sg5-same-tag{background:rgba(90,160,255,.15);color:#9ED3FF;}',

    /* ── ③-1 전체화면 지도 필터 ─────────────────────────────────────── */
    '.um-card .um-fsf-btn{display:none;}',
    '.um-card.is-fs .um-fsf-btn{position:absolute;left:12px;top:58px;z-index:646;display:inline-flex;',
    '  align-items:center;gap:6px;min-height:38px;padding:0 12px;border:0;border-radius:999px;',
    '  background:#fff;color:#12324F;font-family:inherit;font-size:12.5px;font-weight:800;letter-spacing:-.02em;',
    '  box-shadow:0 2px 10px rgba(15,23,42,.18),0 0 0 1px rgba(15,23,42,.06);cursor:pointer;',
    '  -webkit-tap-highlight-color:transparent;}',
    '.um-card.is-fs .um-fsf-btn:active{transform:scale(.97);}',
    '.um-card .um-fsf-btn .um-fsf-n[hidden]{display:none !important;}',
    '.um-card .um-fsf-btn .um-fsf-n{display:inline-flex;align-items:center;justify-content:center;',
    '  min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#3182F6;color:#fff;',
    '  font-size:10.5px;font-weight:900;line-height:1;}',
    'html[data-theme="dark"] .um-card.is-fs .um-fsf-btn{background:#1B2027;color:#E8EEF6;',
    '  box-shadow:0 2px 10px rgba(0,0,0,.5),0 0 0 1px rgba(255,255,255,.10);}',
    /* 패널 — 지도 위에 뜨는 카드, 지도는 그대로 보인다 */
    /* v471 — 필터 시트를 좌측 지도 도구 레일(930)·필터 버튼(646)보다 위 레이어로 올린다(토스트 960 아래) */
    '.um-card .um-fsp{position:absolute;left:12px;right:12px;top:104px;z-index:955;box-sizing:border-box;',
    /* v471 — 필터 시트가 열려 있는 동안은 좌측 레일 6개를 감춰 시트 제목·칩을 가리지 않게 */
    '.um-card.is-fs:has(#umFsPanel.is-open) .v420-rail{display:none !important;}',
    '  max-height:calc(100vh - 300px);overflow:auto;-webkit-overflow-scrolling:touch;',
    '  padding:0 0 8px;border-radius:18px;background:#fff;color:#0F172A;',
    '  box-shadow:0 18px 44px -18px rgba(9,23,48,.55),0 0 0 1px rgba(15,23,42,.07);display:none;}',
    '.um-card .um-fsp.is-open{display:block;animation:sg5fspIn .18s cubic-bezier(.32,.72,0,1) both;}',
    'html[data-theme="dark"] .um-card .um-fsp{background:#161B22;color:#E8EEF6;',
    '  box-shadow:0 18px 44px -18px rgba(0,0,0,.7),0 0 0 1px rgba(255,255,255,.09);}',
    '@keyframes sg5fspIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}',
    '.um-card .um-fsp-h{display:flex;align-items:center;gap:8px;padding:12px 12px 8px 14px;}',
    '.um-card .um-fsp-h b{flex:1 1 auto;font-size:14px;font-weight:900;letter-spacing:-.03em;}',
    '.um-card .um-fsp-h em{flex:0 0 auto;font-style:normal;font-size:11.5px;font-weight:800;color:#3182F6;}',
    'html[data-theme="dark"] .um-card .um-fsp-h em{color:#7FB4FF;}',
    '.um-card .um-fsp-x{flex:0 0 auto;width:32px;height:32px;border:0;border-radius:999px;background:rgba(148,163,184,.18);',
    '  color:inherit;font-family:inherit;font-size:13px;line-height:1;font-weight:700;cursor:pointer;}',
    '.um-card .um-fsp-row{display:block;padding:6px 12px 8px;border-top:1px solid rgba(15,23,42,.06);}',
    'html[data-theme="dark"] .um-card .um-fsp-row{border-top-color:rgba(255,255,255,.08);}',
    '.um-card .um-fsp-row > .um-fsp-l{display:block;margin:0 0 6px 2px;font-size:10.5px;font-weight:800;',
    '  letter-spacing:.01em;color:#6B7A8D;}',
    'html[data-theme="dark"] .um-card .um-fsp-row > .um-fsp-l{color:#93A9C2;}',
    'html:root[data-theme] .um-card .um-fsp-row .um-chips{display:flex !important;flex-wrap:wrap !important;gap:5px !important;',
    '  background:none !important;padding:0 !important;border:0 !important;margin:0 !important;overflow:visible !important;}',
    'html:root[data-theme] .um-card .um-fsp-row .um-chip{min-height:32px !important;padding:2px 10px !important;',
    '  font-size:11.5px !important;font-weight:800 !important;border-radius:9px !important;line-height:1.2 !important;',
    '  flex:0 0 auto !important;background:rgba(148,163,184,.16) !important;color:#33415C !important;box-shadow:none !important;}',
    'html:root[data-theme] .um-card .um-fsp-row .um-chip.is-on{background:#1F6FE5 !important;color:#fff !important;',
    '  box-shadow:0 1px 3px rgba(17,24,39,.18) !important;}',
    'html:root[data-theme="dark"] .um-card .um-fsp-row .um-chip{background:rgba(255,255,255,.09) !important;color:#C7D0DA !important;}',
    'html:root[data-theme="dark"] .um-card .um-fsp-row .um-chip.is-on{background:#2F7BF0 !important;color:#fff !important;}',
    '.um-card .um-fsp-f{display:flex;gap:6px;padding:10px 12px 6px;border-top:1px solid rgba(15,23,42,.06);}',
    'html[data-theme="dark"] .um-card .um-fsp-f{border-top-color:rgba(255,255,255,.08);}',
    '.um-card .um-fsp-f button{flex:1 1 0;min-height:40px;border:1px solid rgba(15,23,42,.10);border-radius:11px;',
    '  background:#F7F8FA;color:#33415C;font-family:inherit;font-size:12px;font-weight:800;cursor:pointer;}',
    '.um-card .um-fsp-f button.is-main{background:#191F28;border-color:#191F28;color:#fff;}',
    'html[data-theme="dark"] .um-card .um-fsp-f button{background:#1E242C;border-color:#2A323B;color:#C7D0DA;}',
    'html[data-theme="dark"] .um-card .um-fsp-f button.is-main{background:#E9EDF2;border-color:#E9EDF2;color:#12161C;}',
    '@media (prefers-reduced-motion: reduce){.um-card .um-fsp.is-open{animation:none;}}',

    /* ── ④ 펼침/이동 클릭 신호 통일 — 같은 자리 펼침은 ▾ 하나 ─────────── */
    'html:root[data-theme] body .ios-desc-more::after{content:"▾" !important;transform:none !important;',
    '  font-size:11px !important;line-height:1 !important;transition:none !important;}',
    'html:root[data-theme] body .ios-desc-more[aria-expanded="true"]::after{content:"▴" !important;transform:none !important;}',
    'html:root body #biz-status .sg5row-b i,html:root body #biz-status .sg5f-btn i{font-style:normal;}',

    /* ── ⑤ 시뮬레이터 유의사항 접기 ──────────────────────────────────── */
    '.sim-card > .sim-note-d{margin:12px 0 2px;}',
    '.sim-card > .sim-note-d > summary{display:flex;align-items:center;justify-content:space-between;gap:8px;',
    '  min-height:44px;box-sizing:border-box;padding:0 12px;border:1px solid rgba(15,23,42,.09);',
    '  border-radius:12px;background:#F7F8FA;color:#4A5C72;font-family:inherit;font-size:12.5px;',
    '  font-weight:800;letter-spacing:-.02em;list-style:none;cursor:pointer;-webkit-tap-highlight-color:transparent;}',
    '.sim-card > .sim-note-d > summary::-webkit-details-marker{display:none;}',
    '.sim-card > .sim-note-d > summary::marker{content:"";}',
    '.sim-card > .sim-note-d > summary i{font-style:normal;font-size:11px;transition:transform .18s ease;}',
    '.sim-card > .sim-note-d[open] > summary i{transform:rotate(180deg);}',
    '.sim-card > .sim-note-d[open] > summary{border-radius:12px 12px 0 0;}',
    '.sim-card > .sim-note-d > .note{margin:0 !important;border-radius:0 0 12px 12px;}',
    'html[data-theme="dark"] .sim-card > .sim-note-d > summary{background:#1B2027;border-color:#2A323B;color:#C7D0DA;}',
    '@media (prefers-reduced-motion: reduce){.sim-card > .sim-note-d > summary i,#sg5MyCond .sg5cond-sum-go i{transition:none;}}'
  ].join('\n');

  function injectCss() {
    var st = $('sg5V390Css');
    if (!st) { st = D.createElement('style'); st.id = 'sg5V390Css'; (D.head || D.documentElement).appendChild(st); }
    if (st.getAttribute('data-v') !== '390') { st.textContent = CSS; st.setAttribute('data-v', '390'); }
  }

  /* ══════════════════════════════════════════════════════════════════════
     ① 홈 「내 조건 설정」 시트 — 겹치는 카드 정리
     (카드 DOM 은 그대로 두고 보이지만 않게 한다 — 스크립트가 읽는 값·핸들러 보존)
     ══════════════════════════════════════════════════════════════════════ */
  function tidyMySheet() {
    var sec = $('v185MyCards');
    if (!sec) return;
    /* 이미 CSS 로 감춘다. 여기서는 초기화 버튼만 한 줄 꼬리말로 다듬는다. */
    var again = $('v185OnbAgain');
    if (again && !again.__v390) {
      again.__v390 = 1;
      again.textContent = '처음 안내 다시 하기 · 초기화';
      again.setAttribute('aria-label', '처음 안내 다시 하기 — 3문항 안내와 내 카드를 새로 만듭니다');
    }
  }

  /* ══════════════════════════════════════════════════════════════════════
     ② 내 돈 계산 — 내 조건 접기 + 두 입력칸 양방향 연동
     ══════════════════════════════════════════════════════════════════════ */
  var MY_KEY = 'sg5_my_home_v1';
  function readMy() {
    try {
      var d = JSON.parse(W.localStorage.getItem(MY_KEY) || 'null');
      if (d && Number(d.right) > 0) return { right: Number(d.right), price: String(d.price || '627780000') };
    } catch (e) {}
    return null;
  }
  function typeName(price) {
    var sel = $('sg5CondType');
    if (sel) {
      var o = qsa('option', sel).filter(function (x) { return x.value === String(price); })[0];
      if (o) return (o.textContent || '').trim();
    }
    return '';
  }

  function condSummary(box) {
    var d = readMy();
    var v = qs(':scope > .sg5cond-sum .sg5cond-sum-v', box);
    if (!v) return;
    if (!d) { v.textContent = ''; return; }
    var t = typeName(d.price);
    var txt = '권리가액 ' + eok(d.right) + '원' + (t ? ' · ' + t : '');
    if (v.textContent !== txt) v.textContent = txt;
  }

  function paintCond() {
    var box = $('sg5MyCond');
    if (!box) return;
    var d = readMy();
    var has = !!(d && d.right > 0);
    if (!box.querySelector(':scope > .sg5cond-sum')) {
      var sum = D.createElement('button');
      sum.type = 'button';
      sum.className = 'sg5cond-sum';
      sum.setAttribute('aria-expanded', 'false');
      sum.innerHTML = '<span class="sg5cond-sum-k">내 조건</span>'
        + '<span class="sg5cond-sum-v"></span>'
        + '<span class="sg5cond-sum-go">바꾸기<i aria-hidden="true">▾</i></span>';
      sum.addEventListener('click', function () {
        var open = !box.classList.contains('is-open');
        box.classList.toggle('is-open', open);
        sum.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) {
          try { if (navigator.vibrate) navigator.vibrate(4); } catch (e) {}
          setTimeout(function () {
            var inp = $('sg5CondRight');
            if (inp && D.activeElement !== inp) { try { inp.focus({ preventScroll: true }); } catch (e) {} }
          }, 120);
        }
      });
      box.insertBefore(sum, box.firstChild);
    }
    box.classList.toggle('is-set', has);          /* 값이 없으면 편집칸이 그대로 보인다 */
    if (has && !box.getAttribute('data-v390-init')) {
      box.setAttribute('data-v390-init', '1');
      /* 값이 이미 있으면 접힌 요약으로 시작(중복 입력칸이 눈에 덜 띄게) */
      box.classList.remove('is-open');
    }
    var sumBtn = qs(':scope > .sg5cond-sum', box);
    if (sumBtn) sumBtn.setAttribute('aria-expanded', box.classList.contains('is-open') ? 'true' : 'false');
    condSummary(box);

    /* 편집 줄 아래 — 두 칸이 같은 값이라는 한 줄 */
    var row = qs(':scope > .sg5cond-row', box);
    if (row && !qs(':scope > .sg5cond-link', box)) {
      var p = D.createElement('p');
      p.className = 'sg5cond-link';
      p.innerHTML = '아래 분담금 계산기의 <b>「내 종전자산평가액」</b>과 같은 값입니다 · 어느 칸에 넣어도 함께 바뀝니다.';
      if (row.nextSibling) box.insertBefore(p, row.nextSibling);
      else box.appendChild(p);
    }
    /* 계산기 쪽 입력칸에 '위 내 조건과 같은 값' 배지 */
    var asset = $('assetInput');
    if (asset) {
      var grp = asset.closest('.input-group');
      if (grp) {
        grp.classList.add('sg5-same');
        if (!grp.querySelector('.sg5-same-tag')) {
          var tag = D.createElement('span');
          tag.className = 'sg5-same-tag';
          tag.textContent = '내 조건과 같은 값';
          var lab = grp.querySelector('.input-label');
          if (lab && lab.nextSibling) grp.insertBefore(tag, lab.nextSibling);
          else grp.insertBefore(tag, grp.firstChild);
        }
      }
    }
    if (has) STAT.condFold = 1;
  }

  /* 양방향 연동 — 어느 칸에 넣어도 두 칸이 같은 숫자를 가리킨다 */
  var lock = 0;
  function mirror(from, to) {
    if (!from || !to) return;
    if (lock) return;
    if (D.activeElement === to) return;
    var d = digits(from.value);
    var next = d ? comma(d) : '';
    if (to.value === next) return;
    lock++;
    try { to.value = next; } finally { lock--; }
  }
  function onCondInput(e) {
    var t = e.target;
    if (!t || !t.id) return;
    if (t.id === 'sg5CondRight') {
      var a = $('assetInput');
      if (a && !lock && D.activeElement !== a) {
        var d = digits(t.value);
        if (d) {
          lock++;
          try {
            a.value = comma(d);
            try { a.dispatchEvent(new Event('input', { bubbles: true })); } catch (er) {}
          } finally { lock--; }
        }
      }
      condSummary($('sg5MyCond'));
      paintCondSummaryOnly();
      return;
    }
    if (t.id === 'assetInput') {
      mirror(t, $('sg5CondRight'));
      condSummary($('sg5MyCond'));
      paintCondSummaryOnly();
      return;
    }
  }
  function paintCondSummaryOnly() {
    var box = $('sg5MyCond');
    if (!box) return;
    if (box.classList.contains('is-set')) condSummary(box);
    /* '홈 MY BOX와 같은 값 · 지금 2억 원' — 값이 바뀌면 이 줄도 같이 바뀐다 */
    var msg = $('sg5CondMsg');
    var d = readMy();
    if (msg && d && /^홈 MY BOX/.test(msg.textContent || '')) {
      var t = '홈 MY BOX와 같은 값 · 지금 ' + eok(d.right) + ' 원';
      if (msg.textContent !== t) msg.textContent = t;
    }
  }
  /* 평형 — 셀렉트와 계산기 유형 탭을 서로 맞춘다 */
  function onCondTypeChange(e) {
    var t = e.target;
    if (!t || t.id !== 'sg5CondType') return;
    var tab = qs('#calc .type-tab[data-price="' + t.value + '"]');
    if (tab && !tab.classList.contains('active')) { try { tab.click(); } catch (er) {} }
    condSummary($('sg5MyCond'));
  }
  function onCalcTypeClick(e) {
    var t = e.target && e.target.closest ? e.target.closest('#calc .type-tab') : null;
    if (!t) return;
    var sel = $('sg5CondType');
    if (sel && t.getAttribute('data-price')) {
      var has = qsa('option', sel).some(function (o) { return o.value === t.getAttribute('data-price'); });
      if (has) sel.value = t.getAttribute('data-price');
    }
    condSummary($('sg5MyCond'));
  }

  /* ── `계산기 … 바꾸기 ▾` → `다른 계산기 보기 ▾` ────────────────────── */
  function renameCalcSwitch() {
    qsa('#biz-calc .sg5c3-b').forEach(function (b) {
      if (b.getAttribute('data-v390') === '1') return;
      /* 글자 노드만 '다른 계산기 보기' 로, 화살표(i)는 그대로 둔다 */
      var i = qs('i', b);
      var label = '다른 계산기 보기';
      if (i) {
        [].slice.call(b.childNodes).forEach(function (n) {
          if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim()) n.nodeValue = label;
        });
        if (!/다른 계산기/.test(b.textContent || '')) b.insertBefore(D.createTextNode(label), i);
      } else {
        b.textContent = label + ' ▾';
      }
      b.setAttribute('data-v390', '1');
      b.setAttribute('aria-label', label + ' — 계산기를 고릅니다');
    });
  }

  /* ══════════════════════════════════════════════════════════════════════
     ③-1 지도 — ✕ 로 닫으면 직전 탭으로
     ══════════════════════════════════════════════════════════════════════ */
  var md = { prev: '', y: 0, armed: 0 };
  var hist = [];
  function mapOn() {
    var card = qs('.um-card');
    return !!(card && card.classList.contains('is-fs'));
  }
  /* 탭이 바뀔 때마다 '어디에 있었는지'를 남긴다 — 지도는 pane 이 아니라 화면을 덮는
     별도 화면이라, 지도를 열면 뒤에서 홈이 강제로 열린다(v312). 그 강제 전환 직전의
     탭이 곧 '직전 탭'이다. */
  function recordTab() {
    var t = D.body.getAttribute('data-rv-tab') || 'home';
    var last = hist[hist.length - 1];
    if (last && last.tab === t) return;
    hist.push({ tab: t, at: Date.now(), y: W.pageYOffset || 0 });
    if (hist.length > 8) hist.shift();
  }
  var live = { tab: 'home', y: 0 };
  var scrollOf = {};                        /* 탭별로 마지막으로 보던 자리 */
  var lastSwitch = null;                    /* 마지막 탭 전환 — {from,to,at} */
  function watchTabs() {
    if (watchTabs.done) return;
    watchTabs.done = 1;
    live.tab = D.body.getAttribute('data-rv-tab') || 'home';
    live.y = W.pageYOffset || 0;
    /* 지도가 열린 뒤에는 지도 화면의 스크롤(0)이 섞이므로 무시한다 */
    W.addEventListener('scroll', function () {
      if (mapOn()) return;
      live.tab = D.body.getAttribute('data-rv-tab') || 'home';
      live.y = W.pageYOffset || 0;
      if (live.y > 4) scrollOf[live.tab] = live.y;
    }, { passive: true });
    try {
      new MutationObserver(function (muts) {
        var m = muts[muts.length - 1];
        var to = D.body.getAttribute('data-rv-tab') || 'home';
        lastSwitch = { from: m && (m.oldValue || 'home'), to: to, at: Date.now() };
      }).observe(D.body, { attributes: true, attributeFilter: ['data-rv-tab'], attributeOldValue: true });
    } catch (e) {}
  }
  function wrapMapOpen() {
    if (typeof W.sg5OpenMap === 'function' && !W.sg5OpenMap.__v390) {
      var orig = W.sg5OpenMap;
      var f = function () {
        try { md.prev = D.body.getAttribute('data-rv-tab') || 'home'; md.y = W.pageYOffset || 0; md.armed = 1; } catch (e) {}
        return orig.apply(this, arguments);
      };
      f.__v390 = 1;
      try { W.sg5OpenMap = f; } catch (e) {}
    }
    var fs = W.SG5_MAPFS;
    if (fs && typeof fs.enter === 'function' && !fs.enter.__v390) {
      var oe = fs.enter;
      var fe = function () {
        /* 지도가 막 열렸다 — 뒤에서 홈이 강제로 열렸다면 그 직전 탭으로 돌아간다 */
        try { armFromHist(); } catch (e) {}
        return oe.apply(this, arguments);
      };
      fe.__v390 = 1;
      try { fs.enter = fe; } catch (e) {}
    }
  }
  function armFromHist() {
    /* 지도를 열면 v312 가 뒤 화면을 홈으로 바꾼다(rvShowTab('home')). 그 전환이
       방금 일어났고 '다른 탭 → 홈' 이었다면, 그 다른 탭이 직전 탭이다. */
    var s = lastSwitch;
    if (!s || s.to !== 'home' || s.from === 'home') return false;
    if (Date.now() - s.at > 2500) return false;
    if (!D.getElementById('pane-' + s.from)) return false;
    md.prev = s.from;
    var keep = scrollOf[s.from];
    md.y = (keep != null && keep > 4) ? keep : 0;
    md.armed = 1;
    return true;
  }
  function restoreTab() {
    if (!md.armed) return;
    md.armed = 0;
    var p = md.prev, y = md.y;
    md.prev = '';
    if (!p || p === 'home') return;
    setTimeout(function () {
      /* 그 사이 사용자가 다른 탭을 눌렀으면 그 선택이 이긴다 */
      if ((D.body.getAttribute('data-rv-tab') || 'home') !== 'home') return;
      if (!D.getElementById('pane-' + p)) return;
      if (typeof W.rvShowTab !== 'function') return;
      try { W.rvShowTab(p, { scroll: false }); } catch (e) {}
      try { W.scrollTo({ top: y, left: 0, behavior: 'instant' }); } catch (e) { try { W.scrollTo(0, y); } catch (e2) {} }
      STAT.mapRestore++;
    }, 300);
  }

  /* ══════════════════════════════════════════════════════════════════════
     ③-2 전체화면 지도 — 유형·구·군·단계 콤팩트 필터
     (지도 시트의 칩 목록(#umChipsK/G/S)을 그대로 옮겨 와 쓴다 — 숫자·선택 상태 공유)
     ══════════════════════════════════════════════════════════════════════ */
  var fsPanel = { homes: null, built: 0 };
  function moveChips(inPanel) {
    var ids = ['umChipsK', 'umChipsG', 'umChipsS'];
    ids.forEach(function (id) {
      var el = $(id);
      if (!el) return;
      if (inPanel) {
        if (!fsPanel.homes) fsPanel.homes = {};
        if (!fsPanel.homes[id]) fsPanel.homes[id] = el.parentNode;
        var slot = qs('[data-fsp-slot="' + id + '"]');
        if (slot && el.parentNode !== slot) slot.appendChild(el);
      } else {
        var home = fsPanel.homes && fsPanel.homes[id];
        if (home && el.parentNode !== home) home.appendChild(el);
      }
    });
  }
  function fspOpen(on) {
    var p = $('umFsPanel'), b = $('umFsFilterBtn');
    if (!p) return;
    p.classList.toggle('is-open', !!on);
    /* v471 — 필터 시트가 열리면 좌측 도구 레일(나침반·줌·더보기)을 숨긴다 */
    var rail = qs('.v420-rail');
    if (rail) rail.style.display = on ? 'none' : '';
    if (on) { moveChips(true); paintFsp(); }
    else { moveChips(false); }
    if (b) b.setAttribute('aria-expanded', on ? 'true' : 'false');
  }
  function paintFsp() {
    var p = $('umFsPanel');
    if (!p) return;
    /* 지금 선택(=지도 시트 칩의 is-on) + 걸러진 곳 수 */
    var k = qs('#umChipsK .um-chip.is-on'), g = qs('#umChipsG .um-chip.is-on'), s = qs('#umChipsS .um-chip.is-on');
    var kv = k ? (k.getAttribute('data-fsk') || '전체') : '전체';
    var gv = g ? (g.getAttribute('data-fsg') || '전체') : '전체';
    var sv = s ? (s.getAttribute('data-fss') || '전체') : '전체';
    var total = 0, shown = null;
    try {
      var a = W.sg5Unified;
      if (a && a.counts) {
        total = a.counts('전체', '전체', '전체');
        shown = a.counts(kv, gv, sv);
      }
    } catch (e) {}
    var cnt = qs('.um-fsp-h em', p);
    if (cnt) cnt.textContent = (shown == null ? '' : shown + '곳 / ' + total + '곳');
    var n = [kv, gv, sv].filter(function (v) { return v !== '전체'; }).length;
    var badge = qs('.um-fsf-n', $('umFsFilterBtn'));
    if (badge) {
      if (n > 0) { badge.textContent = String(n); badge.hidden = false; }
      else badge.hidden = true;
    }
  }
  function buildFsFilter() {
    var stage = qs('.um-stage');
    if (!stage) return;
    if (!$('umFsFilterBtn')) {
      var b = D.createElement('button');
      b.type = 'button';
      b.id = 'umFsFilterBtn';
      b.className = 'um-fsf-btn';
      b.setAttribute('aria-expanded', 'false');
      b.setAttribute('aria-controls', 'umFsPanel');
      b.setAttribute('aria-label', '정비구역 필터 — 유형·구·군·단계');
      b.innerHTML = '<span>필터</span><span class="um-fsf-n" hidden></span>';
      b.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        fspOpen(!((($('umFsPanel') || {}).classList || {}).contains && $('umFsPanel').classList.contains('is-open')));
      });
      stage.appendChild(b);
    }
    if (!$('umFsPanel')) {
      var p = D.createElement('div');
      p.id = 'umFsPanel';
      p.className = 'um-fsp';
      p.setAttribute('role', 'group');
      p.setAttribute('aria-label', '정비구역 필터 — 유형·구·군·단계');
      p.innerHTML =
        '<div class="um-fsp-h"><b>정비구역 필터</b><em></em>'
        + '<button type="button" class="um-fsp-x" aria-label="필터 닫기">✕</button></div>'
        + '<div class="um-fsp-row"><span class="um-fsp-l">유형</span><div class="um-fsp-slot" data-fsp-slot="umChipsK"></div></div>'
        + '<div class="um-fsp-row"><span class="um-fsp-l">구·군</span><div class="um-fsp-slot" data-fsp-slot="umChipsG"></div></div>'
        + '<div class="um-fsp-row"><span class="um-fsp-l">단계</span><div class="um-fsp-slot" data-fsp-slot="umChipsS"></div></div>'
        + '<div class="um-fsp-f"><button type="button" class="is-main" data-fsp="mine">우리 구역</button>'
        + '<button type="button" data-fsp="all">전체 보기</button></div>';
      p.addEventListener('click', function (e) {
        var t = e.target;
        if (!t || !t.closest) return;
        if (t.closest('.um-fsp-x')) { fspOpen(false); return; }
        var q = t.closest('[data-fsp]');
        if (q) {
          var what = q.getAttribute('data-fsp');
          var src = what === 'mine' ? $('umMine') : $('umAll');
          if (src) { try { src.click(); } catch (er) {} }
          setTimeout(function () { paintFsp(); if (what === 'mine') fspOpen(false); }, 120);
          return;
        }
        /* 칩을 누르면 지도가 바로 걸러진다 — 패널은 열어 둔다(여러 개 고를 수 있게) */
        if (t.closest('.um-chip')) setTimeout(paintFsp, 160);
      });
      stage.appendChild(p);
    }
    STAT.mapFilter = 1;
  }

  /* ══════════════════════════════════════════════════════════════════════
     ④ 사업 현황 — 펼침 신호(▾/▴) 통일
     ══════════════════════════════════════════════════════════════════════ */
  var ARROW = /[›▸❯➔→]/;
  function cleanArrows() {
    var pane = $('biz-status');
    if (!pane) return;
    /* 1) 접었다 펴는 버튼(aria-expanded) 안의 › → ▾ */
    qsa('[aria-expanded]', pane).forEach(function (el) {
      if (el.hasAttribute('data-v390arr')) return;
      var glyphs = qsa('i,b,span,em', el).filter(function (x) { return !x.children.length; });
      var hit = false;
      glyphs.forEach(function (g) {
        var t = (g.textContent || '').trim();
        if (t && ARROW.test(t) && t.length <= 3) { g.textContent = '▾'; hit = true; }
      });
      /* 글자 덩어리 끝에 붙은 ' ›' 도 같은 처리 */
      var own = (el.textContent || '');
      if (!hit && /[›▸❯➔→]\s*$/.test(own)) {
        var kids = [].slice.call(el.childNodes);
        var lastText = null;
        kids.forEach(function (n) { if (n.nodeType === 3 && (n.nodeValue || '').trim()) lastText = n; });
        if (lastText) { lastText.nodeValue = lastText.nodeValue.replace(/\s*[›▸❯➔→]\s*$/, ' ▾'); hit = true; }
      }
      if (hit) { el.setAttribute('data-v390arr', '1'); STAT.arrows++; }
    });
    /* 2) 카드 머리(제목·키커) 끝에 '덩그러니' 남은 › — 펼침/이동 어느 쪽도 아닌 장식 */
    qsa('#biz-status h2, #biz-status .section-kicker, #biz-status .v255-h1, #biz-status .ap-h2', pane).forEach(function (h) {
      if (h.hasAttribute('data-v390arr')) return;
      if (h.closest('.sg5row') || h.closest('.sg5f-btn')) return;
      var kids = [].slice.call(h.childNodes);
      var lastText = null;
      kids.forEach(function (n) { if (n.nodeType === 3 && (n.nodeValue || '').trim()) lastText = n; });
      if (lastText && /[›▸❯➔→]\s*$/.test(lastText.nodeValue)) {
        lastText.nodeValue = lastText.nodeValue.replace(/\s*[›▸❯➔→]\s*$/, '');
        h.setAttribute('data-v390arr', '1');
        STAT.arrows++;
      }
    });
  }

  /* ══════════════════════════════════════════════════════════════════════
     ⑤ 시뮬레이터 유의사항 — details 로 감싸 두었으면 요약 문구만 다듬는다
     ══════════════════════════════════════════════════════════════════════ */
  function tidySimNote() {
    var d = qs('.sim-card > .sim-note-d');
    if (!d) return;
    var s = qs(':scope > summary', d);
    if (!s) return;
    var want = '계산 기준 · 유의사항 자세히 보기';
    var span = qs('span', s);
    if (span && span.textContent.trim() !== want) span.textContent = want;
    if (!qs('i', s)) {
      var i = D.createElement('i');
      i.setAttribute('aria-hidden', 'true');
      i.textContent = '▾';
      s.appendChild(i);
    }
  }

  /* ══════════════════════════════════════════════════════════════════════
     실행 · 재시도
     ══════════════════════════════════════════════════════════════════════ */
  function pass() {
    try { tidyMySheet(); } catch (e) {}
    try { paintCond(); } catch (e) {}
    try { renameCalcSwitch(); } catch (e) {}
    try { buildFsFilter(); } catch (e) {}
    try { cleanArrows(); } catch (e) {}
    try { tidySimNote(); } catch (e) {}
  }

  function watchFs() {
    var card = qs('.um-card');
    if (!card || card.__v390fs) return;
    card.__v390fs = 1;
    var last = card.classList.contains('is-fs');
    try {
      new MutationObserver(function () {
        var now = card.classList.contains('is-fs');
        if (now === last) return;
        last = now;
        if (now) {
          if (!md.armed) { try { armFromHist(); } catch (e) {} }
          setTimeout(function () { buildFsFilter(); paintFsp(); }, 60);
        }
        else {
          if ($('umFsPanel') && $('umFsPanel').classList.contains('is-open')) fspOpen(false);
          restoreTab();
        }
      }).observe(card, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
  }

  function boot() {
    injectCss();
    watchTabs();
    wrapMapOpen();
    paintCond();
    pass();
    [400, 1000, 1800, 3000, 5000, 8000].forEach(function (ms) { setTimeout(pass, ms); });
    /* 지도 카드·접힘 행은 다른 모듈이 늦게 만든다 */
    var ticks = 0;
    var iv = setInterval(function () {
      watchFs();
      wrapMapOpen();
      pass();
      if (++ticks > 40) clearInterval(iv);
    }, 350);
    /* 지도 칩이 다시 그려지면(=필터 변경) 전체화면 패널 숫자도 따라간다 */
    D.addEventListener('sg5:chips', function () {
      if ($('umFsPanel') && $('umFsPanel').classList.contains('is-open')) paintFsp();
    });
    /* 입력 연동 */
    D.addEventListener('input', onCondInput, true);
    D.addEventListener('change', onCondTypeChange, true);
    D.addEventListener('click', onCalcTypeClick, true);
    /* 탭을 옮겨 다시 그려질 때 */
    ['rvShowTab', 'rvShowSub'].forEach(function (name) {
      var f = W[name];
      if (typeof f !== 'function' || f.__v390) return;
      var wrapped = function () {
        var out = f.apply(this, arguments);
        setTimeout(pass, 60);
        setTimeout(pass, 400);
        return out;
      };
      wrapped.__v390 = 1;
      try { W[name] = wrapped; } catch (e) {}
    });
  }

  W.__sg5v390 = { pass: pass, stat: STAT, fsp: { open: fspOpen, paint: paintFsp }, md: md, hist: hist, live: live };

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
