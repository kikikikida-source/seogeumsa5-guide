/* ============================================================================
   v414 · UI/UX 7대 고도화 **2차 배치** (후보 3·5·7)

   ─ 후보 3) `시세 › 분양·빅데이터` 한 패널(390 폭 실측 9,635px = 11.4화면)에
     서로 다른 4개 주제가 전부 펼쳐져 있어, 첫 화면(844px)에는 카드가 1장만 보였다.
     주제별 '지금 볼 것'(분포 바·지금 청약 중·대기, 수요·입주 차트, 유형 필터·유형 분포,
     비교 구역 머리)은 그대로 열어 두고, 긴 하위 블록만 `펼쳐보기 ▾` 접기로 내린다.
       ① 분양 캘린더 — `분양 예정·공고 전 19곳`(카드 19장, 약 2,000px)을 접는다.
          지금 청약 중·발표 대기 6곳은 그대로 펼침(첫 화면 카드 6장).
       ② 수요·입주 — 연도별 차트는 펼침, 그 아래 '주요 부동산 지표'(KPI 4칸+기준 주석)를 접는다.
       ③ 385곳 유형 — 유형 필터·유형 분포는 펼침, 단계 분포·유형 표·단계 표·구역 목록·출처를 접는다.
       ④ 옆 구역 1:1 — 제목·설명은 펼침, 구역 칩·비교표·출처를 접는다(카톡 공유·385곳 목록 버튼은 유지).
     **기능 삭제 없음** — 접힌 것은 누르면 원래 DOM 그대로 펼쳐지고, 필터·정렬·표·목록·
     지도 보기·공유 버튼은 그대로 동작한다(요소를 옮겨 담기만 하고 복제·삭제하지 않는다).

   ─ 후보 5) 계산기 안 마지막 44px 미달 3종.
     `계산 기준` 접기 헤더가 290×18px(글자 11px, `::after` 6×6)뿐이라 손가락으로 집기 어려웠고,
     `#cmpTypeSelect` 36px, `.sim-range` 32px 이었다. 셋 다 **44px** 로 올린다
     (보이는 글자·색은 그대로, 위아래 여백만 늘려 누르는 면을 넓힌다).

   ─ 후보 7) 첫 로드 경량화는 `js/sg5-v302-ios.js` 의 숫자-단위 정리 트리 워크를
     부모별 1회 판정으로 바꿔 처리했다(교대 A/B 3회: 롱태스크 합 872 → 710ms,
     DCL 1,092 → 935ms — 상세는 report).
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v414) return;
  window.__sg5v414 = 1;
  /* ?nov414=1 — 이 모듈만 끄고 비교 측정할 때(다른 모듈과 같은 규칙) */
  try { if (/[?&]nov414=1/.test(location.search)) return; } catch (e) {}

  var D = document, W = window;

  var CSS = `
/* ══ 후보 3. 펼쳐보기 접기 — 기존 sg5ps-more 와 같은 결, 터치 44px ═════════ */
html:root body .sg5x-fold { margin: 12px 0 2px; }
html:root body .sg5x-fold > summary {
  display: flex; align-items: center; gap: 8px;
  min-height: 44px; padding: 6px 13px;
  list-style: none; cursor: pointer;
  border-radius: 13px; border: 1px dashed var(--sky-line, var(--border));
  background: var(--sky-card-3, var(--card-tint));
  color: var(--sky-ink-2, var(--muted));
  font-size: .74rem; font-weight: 800; letter-spacing: -.02em;
  -webkit-tap-highlight-color: transparent;
}
html:root body .sg5x-fold > summary::-webkit-details-marker { display: none; }
html:root body .sg5x-fold > summary b { font-weight: 900; color: var(--sky-ink, var(--text)); }
html:root body .sg5x-fold > summary em { font-style: normal; color: var(--sky-cyan-ink, #0284C7); }
html:root body .sg5x-fold > summary .sg5x-fold-sub {
  margin-left: auto; font-size: .66rem; font-weight: 700;
  color: var(--sky-ink-3, var(--muted)); text-align: right; white-space: nowrap;
}
html:root body .sg5x-fold > summary::after {
  content: ''; width: 7px; height: 7px; flex: 0 0 auto; margin-left: 4px;
  border-right: 2px solid currentColor; border-bottom: 2px solid currentColor;
  transform: rotate(45deg) translate(-2px, -2px);
  transition: transform .25s cubic-bezier(.22, .61, .36, 1);
}
html:root body .sg5x-fold[open] > summary { border-style: solid; }
html:root body .sg5x-fold[open] > summary::after { transform: rotate(225deg) translate(-2px, -2px); }
html:root body .sg5x-fold > .sg5x-fold-b { padding-top: 10px; }
/* 접힌 몸통에서는 머리글을 summary 가 대신한다(같은 말 두 번 하지 않게) */
html:root body .sg5x-fold .sg5x-fold-b .sg5ps-sec > .sg5ps-sec-h { display: none; }

/* ══ 후보 5. 계산기 44px — 계산 기준 헤더 · 타입 선택 · 범위 슬라이더 ══════ */
html:root body #sensCard .sv-note > summary {
  min-height: 44px; padding: 12px 0; box-sizing: border-box;
}
html:root body #cmpTypeSelect { height: 44px; min-height: 44px; padding: 0 10px; }
html:root body .sim-range { height: 44px; padding: 6px 0; box-sizing: border-box; }
`;

  function injectCss() {
    if (D.getElementById('sg5V414Css')) return;
    var s = D.createElement('style');
    s.id = 'sg5V414Css';
    s.textContent = CSS;
    (D.head || D.documentElement).appendChild(s);
  }
  injectCss();

  /* ── 접기 상자 만들기 ─────────────────────────────────────────────────── */
  function mkFold(id, titleHtml, subText, host, nodes, before) {
    if (!host || !nodes || !nodes.length) return null;
    var old = D.getElementById(id);
    if (old) return old;
    var d = D.createElement('details');
    d.className = 'sg5x-fold';
    d.id = id;
    var sum = D.createElement('summary');
    sum.innerHTML = '<b>' + titleHtml + '</b>' +
      (subText ? '<span class="sg5x-fold-sub">' + subText + '</span>' : '');
    var body = D.createElement('div');
    body.className = 'sg5x-fold-b';
    d.appendChild(sum);
    d.appendChild(body);
    host.insertBefore(d, before || null);
    for (var i = 0; i < nodes.length; i++) body.appendChild(nodes[i]);
    return d;
  }

  /* children 중 fromEl 부터 toEl(포함) 까지를 잘라 온다(toEl 없으면 끝까지) */
  function sliceChildren(host, fromEl, toEl) {
    var out = [], on = false, kids = host.children;
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (k === fromEl) on = true;
      if (on) out.push(k);
      if (toEl && k === toEl) break;
    }
    return out;
  }

  function ym(txt) {
    var m = String(txt || '').match(/(\d{4})\D{0,3}(\d{1,2})/);
    if (!m) return '';
    return m[1] + '.' + ('0' + m[2]).slice(-2);
  }

  /* ══ ① 분양 캘린더 — '분양 예정·공고 전' 카드 묶음 접기 ════════════════ */
  function foldPresale() {
    var list = D.getElementById('sg5PreSaleList');
    if (!list || D.getElementById('sg5SalePlanFold')) return;
    var plan = null, kids = list.children;
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].getAttribute && kids[i].getAttribute('data-sec') === 'plan') { plan = kids[i]; break; }
    }
    if (!plan) return;
    var n = plan.querySelectorAll('.sg5ps-card').length;
    var months = plan.querySelectorAll('.sg5ps-month b');
    var first = months.length ? ym(months[0].textContent) : '';
    var last = months.length ? ym(months[months.length - 1].textContent) : '';
    var sub = '공고 전' + (first && last ? ' · ' + first + '~' + last : ' · 시기는 예정치');
    var before = D.getElementById('sg5PreSaleLater') || null;
    mkFold('sg5SalePlanFold',
      '분양 예정 <em>' + n + '</em>곳', sub, list, [plan], before);
  }
  /* 구·군을 고르면 그 구의 단지는 접지 않고 전부 보여 준다(기존 '그 뒤·지난 분양'과 같은 규칙) */
  function syncPresaleFold(gu) {
    var d = D.getElementById('sg5SalePlanFold');
    if (!d) return;
    if (gu && gu !== 'all') d.open = true;
    else d.open = false;
    var n = d.querySelectorAll('.sg5ps-card:not(.is-hide)').length;
    var em = d.querySelector('summary em');
    if (em && n) em.textContent = n;
    /* 그 구에 분양 예정 단지가 없으면 빈 접기를 남기지 않는다 */
    d.style.display = n ? '' : 'none';
  }
  function bindPresaleChips() {
    var host = D.getElementById('sg5PreSaleChips');
    if (!host || host.__sg5v414) return;
    host.__sg5v414 = 1;
    host.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-gu]') : null;
      if (!b) return;
      var gu = b.getAttribute('data-gu');
      setTimeout(function () { syncPresaleFold(gu); }, 30);
    });
  }

  /* ══ ② 수요·입주 — 차트는 그대로, '주요 부동산 지표'만 접기 ═══════════ */
  function foldBigdata() {
    var sec = D.getElementById('bigdata');
    if (!sec || D.getElementById('sg5BdFold')) return;
    var subH = sec.querySelector(':scope > .bd-sub-h');
    if (!subH) return;
    var nodes = sliceChildren(sec, subH, null);
    var kpis = sec.querySelector('.bd-kpis');
    var kn = kpis ? kpis.children.length : 0;
    if (!nodes.length) return;
    mkFold('sg5BdFold',
      '부동산 지표 ' + (kn ? '<em>' + kn + '</em>개' : '') + ' · 기준일', '거래 · 미분양 · 인구',
      sec, nodes, null);
  }

  /* ══ ③ 385곳 유형 — 필터·유형 분포는 그대로, 단계·표·목록은 접기 ══════ */
  function foldBusanRdev() {
    var sec = D.getElementById('busanRdev');
    if (!sec || D.getElementById('sg5BxFold')) return;
    var from = sec.querySelector(':scope > .ig3-card') || sec.querySelector(':scope > .bx-chart');
    if (!from) return;
    var nodes = sliceChildren(sec, from, null);
    if (!nodes.length) return;
    var rows = sec.querySelectorAll('#bxRows li').length;
    var ZB = window.SG5_BUSAN_ZONES || [];
    var polyN = ZB.filter(function (q) { return q.poly; }).length;
    mkFold('sg5BxFold',
      '단계·유형·구역 목록',
      (rows || ZB.length || 385) + '곳 · 경계 ' + polyN, sec, nodes, null);
  }

  /* ══ ④ 옆 구역 1:1 — 제목·설명은 그대로, 칩·비교표는 접기 ════════════ */
  function foldZoneCompare() {
    var sec = D.getElementById('zoneCompare');
    if (!sec || D.getElementById('sg5ZcFold')) return;
    var chips = D.getElementById('zcChips');
    var note = sec.querySelector('.zc-note');
    if (!chips) return;
    var nodes = sliceChildren(sec, chips, note);
    if (!nodes.length) return;
    var sel = D.getElementById('zcSelName');
    var name = sel ? String(sel.textContent || '').trim() : '';
    mkFold('sg5ZcFold',
      '서금사5 vs <em class="sg5x-zc-name">' + (name || '옆 구역') + '</em> 비교표',
      '같은 기준 8개 항목', sec, nodes, sec.querySelector('.zc-acts') || null);
  }
  function syncZcName() {
    var d = D.getElementById('sg5ZcFold');
    if (!d) return;
    var sel = D.getElementById('zcSelName');
    var em = d.querySelector('summary .sg5x-zc-name');
    if (sel && em) {
      var t = String(sel.textContent || '').trim();
      if (t && em.textContent !== t) em.textContent = t;
    }
  }
  function bindZcChips() {
    var chips = D.getElementById('zcChips');
    if (!chips || chips.__sg5v414) return;
    chips.__sg5v414 = 1;
    chips.addEventListener('click', function () {
      setTimeout(syncZcName, 40);
      setTimeout(syncZcName, 300);
    });
  }

  /* ══ 이동(목차·검색·385곳 목록 보기)으로 들어오면 그 접기를 펼친다 ═══ */
  var JUMP_OPEN = { busanRdev: 'sg5BxFold', zoneCompare: 'sg5ZcFold' };
  function openFor(id) {
    var fid = JUMP_OPEN[id];
    if (!fid) return;
    var d = D.getElementById(fid);
    if (d) d.open = true;
  }
  function wrapJump() {
    if (W.__sg5v414jump) return;
    var orig = W.sg5JumpTo;
    if (typeof orig !== 'function') return;
    W.__sg5v414jump = 1;
    var wrapped = function (id, opts) {
      try { openFor(id); } catch (e) {}
      return orig.call(this, id, opts);
    };
    W.sg5JumpTo = wrapped;
    if (W.rvJumpTo === orig) W.rvJumpTo = wrapped;
  }

  function pass() {
    injectCss();
    try { foldPresale(); } catch (e) {}
    try { bindPresaleChips(); } catch (e) {}
    try { foldBigdata(); } catch (e) {}
    try { foldBusanRdev(); } catch (e) {}
    try { foldZoneCompare(); } catch (e) {}
    try { bindZcChips(); } catch (e) {}
    try { wrapJump(); } catch (e) {}
    try { syncZcName(); } catch (e) {}
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', pass);
  else pass();
  [120, 400, 900, 1600, 2600, 4000, 6500, 9500].forEach(function (ms) { setTimeout(pass, ms); });
  var tries = 0;
  var iv = setInterval(function () {
    pass();
    if (++tries > 18) clearInterval(iv);
  }, 900);

  W.SG5V414 = {
    pass: pass, foldPresale: foldPresale, foldBigdata: foldBigdata,
    foldBusanRdev: foldBusanRdev, foldZoneCompare: foldZoneCompare, syncZcName: syncZcName
  };
})();
