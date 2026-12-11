/* ═══════════════════════════════════════════════════════════════════════════
   v255 · ④ 추가 기능 3종
   ───────────────────────────────────────────────────────────────────────────
   ① 관심 구역 3곳 즐겨찾기 + 변동 요약 배지
      · 부산정비사업현황 목록(#bxRows)과 지도 팝업의 구역 이름 옆 별표
      · 최대 3곳까지 이 기기(localStorage)에 저장
      · 홈 도구 카드에 "저장한 구역 새 소식 N건" — 옆 동네 속보(window.__sg5Neighbor)
        본문에 그 구역 이름이 나오는 항목만 센다. 없으면 '변동 없음'.
   ② 내 조건 3슬롯 저장 · 불러오기
      · 평형 · 종전자산 · 권리가액 · 목표 분담금 · 이주비 LTV · 전세가율
      · 탭 = 불러오기, 길게 누르기 = 지금 조건 저장
      · 기존 계산기 입력칸에 값을 되돌려 넣고 input/change 를 쏘아 계산기를 다시 돌린다
   ③ 카톡 공유 "오늘의 1장 요약" — 1080px 애플 카드 1장
      · 값은 화면에 이미 계산된 수치에서만 읽는다. 공유는 기존 SG5Share.preview 를 그대로 쓴다.
   ───────────────────────────────────────────────────────────────────────────
   · 새 api/*.js 없음. 서버로 보내는 것 없음(모두 localStorage).
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v255f) return;
  window.__sg5v255f = 1;

  var D = document, W = window;
  function $(id) { return D.getElementById(id); }
  function qs(s, r) { return (r || D).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function txt(el) { return el ? String(el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function safe(tag, fn) {
    try { return fn(); } catch (e) { if (W.console && console.warn) console.warn('[v255f] ' + tag, e && e.message); }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  var FAV_KEY = 'sg5_fav_zones_v1';
  var COND_KEY = 'sg5_cond_slots_v1';
  var FAV_MAX = 3;

  function readJson(k, d) {
    try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; }
  }
  function writeJson(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
  }

  var CSS = `
/* ── 홈 도구 카드 ─────────────────────────────────────────────────────── */
.v255t{ margin: 0 0 16px; }
.v255t-card{ padding: 16px; border-radius: 20px; border: 1px solid rgba(120,120,128,.18);
  background: #fff; box-shadow: 0 1px 2px rgba(15,23,42,.05);
  font-family: -apple-system, BlinkMacSystemFont, "Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
  color: #191F28; }
:root[data-theme="dark"] .v255t-card{ background: #1B1F26; border-color: rgba(255,255,255,.1); color: #E9EDF2; }
.v255t-h{ display: flex; align-items: center; gap: 8px; margin: 0 0 12px; }
.v255t-h b{ font-size: .92rem; font-weight: 700; letter-spacing: -.03em; }
.v255t-h span{ margin-left: auto; font-size: .6rem; font-weight: 600; color: #8B95A1; }
.v255t-sec{ padding: 12px 0; border-top: 1px solid rgba(120,120,128,.14); }
.v255t-sec:first-of-type{ border-top: 0; padding-top: 0; }
.v255t-lb{ display: flex; align-items: center; gap: 6px; margin: 0 0 8px; }
.v255t-lb b{ font-size: .72rem; font-weight: 700; letter-spacing: -.02em; }
.v255t-lb em{ font-style: normal; font-size: .58rem; font-weight: 600; color: #8B95A1; }
.v255t-lb .cnt{ margin-left: auto; font-size: .58rem; font-weight: 700; color: #0A84FF; }
.v255t-lb .cnt.is-none{ color: #8B95A1; }
.v255t-chips{ display: flex; flex-wrap: wrap; gap: 6px; }
.v255t-chip{ display: inline-flex; align-items: center; gap: 5px; max-width: 100%;
  height: 30px; padding: 0 10px; border-radius: 999px; border: 1px solid rgba(10,132,255,.24);
  background: rgba(10,132,255,.07); color: inherit; font: inherit; font-size: .66rem; font-weight: 600;
  letter-spacing: -.02em; cursor: pointer; }
.v255t-chip b{ font-weight: 700; }
.v255t-chip .x{ font-size: .72rem; opacity: .5; }
.v255t-chip.empty{ border-style: dashed; border-color: rgba(120,120,128,.3); background: transparent;
  color: #8B95A1; cursor: default; }
.v255t-slots{ display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 8px; }
.v255t-slot{ position: relative; min-height: 62px; padding: 9px 10px; border-radius: 14px; text-align: left;
  border: 1px solid rgba(120,120,128,.22); background: rgba(120,120,128,.05); color: inherit;
  font: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; transition: transform .18s ease, border-color .2s ease; }
.v255t-slot:active{ transform: scale(.97); }
.v255t-slot.is-on{ border-color: rgba(10,132,255,.45); background: rgba(10,132,255,.09); }
.v255t-slot b{ display: block; font-size: .62rem; font-weight: 700; color: #6B7684; letter-spacing: -.01em; }
:root[data-theme="dark"] .v255t-slot b{ color: #A9B4C0; }
.v255t-slot strong{ display: block; margin: 3px 0 0; font-size: .72rem; font-weight: 700;
  letter-spacing: -.03em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.v255t-slot span{ display: block; margin: 2px 0 0; font-size: .56rem; font-weight: 600; color: #8B95A1;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.v255t-slot .del{ position: absolute; top: 4px; right: 4px; width: 20px; height: 20px; border: 0;
  border-radius: 50%; background: rgba(120,120,128,.16); color: inherit; font-size: .62rem; line-height: 1;
  cursor: pointer; display: none; }
.v255t-slot.has-data .del{ display: block; }
.v255t-hint{ margin: 8px 0 0; font-size: .56rem; line-height: 1.5; color: #8B95A1; word-break: keep-all; }
.v255t-go{ display: flex; align-items: center; gap: 8px; width: 100%; height: 42px; padding: 0 14px;
  border-radius: 12px; border: 0; background: #007AFF; color: #fff; font: inherit; font-size: .76rem;
  font-weight: 700; letter-spacing: -.02em; cursor: pointer; }
.v255t-go:active{ transform: scale(.99); }
.v255t-go span{ margin-left: auto; font-size: .64rem; opacity: .8; font-weight: 600; }

/* ── 목록 별표 ────────────────────────────────────────────────────────── */
.bx-row{ position: relative; }
.v255star{ position: absolute; right: 34px; top: 50%; transform: translateY(-50%); z-index: 3;
  width: 34px; height: 34px; display: flex; align-items: center; justify-content: center;
  border: 0; background: transparent; font-size: 1rem; line-height: 1; color: #C7CFD8; cursor: pointer;
  -webkit-tap-highlight-color: transparent; }
.v255star.is-on{ color: #FFB300; }
.v255star:active{ transform: translateY(-50%) scale(.9); }
.bx-row .bx-row-a{ padding-right: 72px; }
.leaflet-popup-content .v255star-pop{ display: inline-flex; align-items: center; gap: 3px; margin-left: 4px;
  border: 0; background: transparent; font-size: .82rem; line-height: 1; color: #C7CFD8; cursor: pointer; padding: 0 2px; }
.leaflet-popup-content .v255star-pop.is-on{ color: #FFB300; }

/* ── 토스트 ───────────────────────────────────────────────────────────── */
#v255Toast{ position: fixed; left: 50%; bottom: calc(var(--rv-tabbar-h, 64px) + 24px + env(safe-area-inset-bottom, 0px));
  transform: translate3d(-50%, 12px, 0); z-index: 9500; max-width: 86vw; padding: 9px 15px;
  border-radius: 999px; background: rgba(17,24,39,.94); color: #fff; font-size: .7rem; font-weight: 700;
  letter-spacing: -.02em; text-align: center; opacity: 0; pointer-events: none;
  transition: opacity .18s ease, transform .26s cubic-bezier(.22,1,.36,1); }
#v255Toast.is-on{ opacity: 1; transform: translate3d(-50%, 0, 0); }
@media (prefers-reduced-motion: reduce){
  .v255t-slot, #v255Toast{ transition: none !important; }
}
`;

  function injectCss() {
    var el = $('sg5V255FeatCss');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V255FeatCss';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== '1') { el.textContent = CSS; el.setAttribute('data-v', '1'); }
  }

  function toast(msg) {
    var t = $('v255Toast');
    if (!t) {
      t = D.createElement('div');
      t.id = 'v255Toast';
      t.setAttribute('role', 'status');
      t.setAttribute('aria-live', 'polite');
      D.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toast.t);
    toast.t = setTimeout(function () { t.classList.remove('is-on'); }, 2100);
  }

  /* ══════════════════════════════════════════════════════════════════════
     ① 관심 구역 즐겨찾기
     ══════════════════════════════════════════════════════════════════════ */
  function favs() {
    var a = readJson(FAV_KEY, []);
    return Array.isArray(a) ? a.filter(function (x) { return x && x.n; }).slice(0, FAV_MAX) : [];
  }
  function isFav(name) {
    var k = String(name || '').trim();
    return favs().some(function (x) { return x.n === k; });
  }
  function toggleFav(name, gu) {
    var k = String(name || '').trim();
    if (!k) return null;
    var list = favs();
    var i = -1;
    for (var j = 0; j < list.length; j++) if (list[j].n === k) { i = j; break; }
    if (i >= 0) { list.splice(i, 1); writeJson(FAV_KEY, list); return { added: false, n: list.length }; }
    if (list.length >= FAV_MAX) return { full: true, n: list.length };
    list.push({ n: k, g: gu || '', ts: Date.now() });
    writeJson(FAV_KEY, list);
    return { added: true, n: list.length };
  }

  function starButton(name, gu) {
    var b = D.createElement('button');
    b.type = 'button';
    b.className = 'v255star' + (isFav(name) ? ' is-on' : '');
    b.setAttribute('data-v255fav', name);
    b.setAttribute('aria-label', (isFav(name) ? '관심 구역에서 빼기: ' : '관심 구역으로 저장: ') + name);
    b.textContent = isFav(name) ? '★' : '☆';
    return b;
  }

  function paintStars() {
    var rows = qsa('#bxRows .bx-row');
    rows.forEach(function (li) {
      var nameEl = qs('.bx-row-name', li);
      var name = txt(nameEl);
      if (!name) return;
      var old = qs('.v255star', li);
      if (old) old.remove();
      var gu = txt(qs('.bx-row-bot span', li)).split(' ')[0] || '';
      li.appendChild(starButton(name, gu));
    });
  }

  function starSheetPopup() {
    /* 지도 팝업이 열리면 제목 옆에 별표를 붙인다 */
    if (!('MutationObserver' in W)) return;
    var mo = new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        var added = m.addedNodes;
        for (var i = 0; i < (added || []).length; i++) {
          var node = added[i];
          if (node.nodeType !== 1) continue;
          var host = node.classList && node.classList.contains('bx-pop') ? node : (node.querySelector ? node.querySelector('.bx-pop') : null);
          if (!host) continue;
          var h = qs('.bx-pop-h', host);
          if (!h || qs('.v255star-pop', h)) continue;
          var b = qs('b', h);
          var name = txt(b);
          if (!name) continue;
          var st = D.createElement('button');
          st.type = 'button';
          st.className = 'v255star-pop' + (isFav(name) ? ' is-on' : '');
          st.setAttribute('data-v255fav', name);
          st.setAttribute('aria-label', '관심 구역 저장: ' + name);
          st.textContent = isFav(name) ? '★' : '☆';
          h.appendChild(st);
        }
      });
    });
    try { mo.observe(D.body, { childList: true, subtree: true }); } catch (e) {}
  }

  function countFavNews() {
    var items = W.__sg5Neighbor || [];
    if (!Array.isArray(items)) items = [];
    var hits = {};
    var total = 0;
    favs().forEach(function (f) {
      var key = String(f.n).replace(/\(.*\)$/, '').trim();
      var base = key.replace(/(재개발|재건축|재정비|정비구역|구역|촉진구역|\s)+$/g, '');
      var n = 0;
      items.forEach(function (it) {
        var blob = [it.place, it.title, it.summary].join(' ');
        if (!blob) return;
        if ((base && blob.indexOf(base) >= 0) || blob.indexOf(key) >= 0) n++;
      });
      hits[f.n] = n; total += n;
    });
    return { total: total, hits: hits };
  }

  /* ══════════════════════════════════════════════════════════════════════
     ② 내 조건 3슬롯
     ══════════════════════════════════════════════════════════════════════ */
  function readPinRaw() {
    try { return JSON.parse(localStorage.getItem('sg5_pin_v1') || 'null'); } catch (e) { return null; }
  }
  function fire(el) {
    if (!el) return;
    try { el.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
    try { el.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {}
  }
  function activeType() {
    var t = qs('#calc .type-tab.active') || qs('#anMyForm .rv-type.is-sel');
    return t ? String(t.getAttribute('data-type') || t.getAttribute('data-price') || '') : '';
  }
  function ltvNow() {
    var s = qs('#fundPlan .fp-seg .seg.active');
    return s ? String(s.getAttribute('data-ltv') || '') : '';
  }

  function captureCond() {
    var pin = readPinRaw();
    return {
      type: activeType(),
      asset: ($('assetInput') && $('assetInput').value) || '',
      right: ($('rvRight') && $('rvRight').value) || '',
      pinPrice: pin && pin.price ? String(pin.price) : '',
      pinTarget: pin && pin.target ? String(pin.target) : '',
      ltv: ltvNow(),
      jeonse: ($('v252jRatioR') && $('v252jRatioR').value) || ''
    };
  }

  function condSummary(c) {
    if (!c) return '';
    var bits = [];
    if (c.type) bits.push(String(c.type).replace('타입', '') + '타입');
    if (c.asset && W.sg5PriceToManwon) bits.push('종전 ' + (W.sg5ManwonLabel(W.sg5PriceToManwon(c.asset)) || ''));
    if (c.pinTarget && W.sg5ManwonLabel) bits.push('목표 ' + W.sg5ManwonLabel(Math.round(Number(c.pinTarget) / 1e4)));
    if (c.jeonse) bits.push('전세 ' + c.jeonse + '%');
    return bits.join(' · ');
  }

  function restoreCond(c) {
    if (!c) return;
    /* 평형 */
    if (c.type) {
      var tab = qs('#calc .type-tab[data-type="' + c.type + '"]');
      if (tab) tab.click();
      var myType = qsa('#anMyForm .rv-type').filter(function (b) { return b.getAttribute('data-price') === c.type; })[0];
      if (myType) myType.click();
    }
    /* 종전자산 */
    if (c.asset && $('assetInput')) { $('assetInput').value = c.asset; fire($('assetInput')); }
    /* 권리가액(MY BOX) */
    if (c.right && $('rvRight')) { $('rvRight').value = c.right; fire($('rvRight')); }
    /* 이주비 LTV */
    if (c.ltv) {
      var seg = qs('#fundPlan .fp-seg .seg[data-ltv="' + c.ltv + '"]');
      if (seg) seg.click();
    }
    /* 전세가율 */
    if (c.jeonse && W.SG5V252 && W.SG5V252.jeonse) { try { W.SG5V252.jeonse(Number(c.jeonse)); } catch (e) {} }
    /* 목표 분담금 핀 — 저장 경로(시트 저장 버튼)를 그대로 쓴다 */
    if (c.pinTarget && W.SG5V252 && W.SG5V252.openPin) {
      try {
        W.SG5V252.openPin();
        var sh = $('v252PinSheet');
        if (sh) sh.style.display = 'none';
        var price = c.pinPrice || c.type || '627780000';
        var ty = qs('#v252PinTypes [data-v252ptype="' + price + '"]');
        if (ty) ty.click();
        var inp = $('v252PinTarget');
        if (inp) inp.value = String(Math.round(Number(c.pinTarget) / 1e4));
        var sv = $('v252PinSave');
        if (sv) sv.click();
        if (sh) setTimeout(function () { sh.style.display = ''; }, 420);
      } catch (e) {}
    }
  }

  function slots() {
    var a = readJson(COND_KEY, []);
    if (!Array.isArray(a)) a = [];
    while (a.length < 3) a.push(null);
    return a.slice(0, 3);
  }
  function saveSlot(i) {
    var a = slots();
    a[i] = captureCond();
    writeJson(COND_KEY, a);
    paintTools();
    toast((i + 1) + '번 칸에 지금 조건을 저장했습니다');
  }

  /* ══════════════════════════════════════════════════════════════════════
     ③ 오늘의 1장 요약 (SG5Share 재사용)
     ══════════════════════════════════════════════════════════════════════ */
  function onePageSpec() {
    var rows = [];
    var pick = {};
    /* v310 — 홈 '단지 정보. 숫자로 보기.' 카드를 지워서(#16015) 그 카드에서 읽던 값을
       같은 자리로 옮겨 온 곳에서 읽는다. ① 핵심 수치 카드(#apNumbers) ② 계산기·안전마진 KPI.
       카드가 남아 있는 캐시 화면이면 그 값도 먼저 읽지 않고 같은 순서로 덮어쓴다. */
    qsa('#apNumbers .ap-card').forEach(function (c) {
      var k = txt(qs('.ap-tag', c));
      var v = txt(qs('.ap-num', c));
      var ln = txt(qs('.ap-line', c));
      if (k && v) pick[k] = { v: v, s: ln };
    });
    qsa('#pane-home .an-stats .an-stat').forEach(function (a) {
      var k = txt(qs('span', a));
      var v = txt(qs('b', a));
      var sm = txt(qs('small', a));
      if (k && v) pick[k] = { v: v, s: sm };
    });
    /* 숫자 홀더 — 카드 밖에 있는 실제 값(계산기·안전마진 기본값) */
    function holder(id) { return txt(D.getElementById(id)); }
    if (!pick['예상 84 조합원가'] && holder('smKpiSg5Price')) pick['예상 84 조합원가'] = { v: holder('smKpiSg5Price'), s: '' };
    if (!pick['84 시세'] && holder('smKpiCompPrice')) pick['84 시세'] = { v: holder('smKpiCompPrice'), s: '' };
    if (!pick['예상 안전마진'] && holder('smKpiMarginVal')) pick['예상 안전마진'] = { v: holder('smKpiMarginVal'), s: '' };
    if (!pick['84 조합원가'] && holder('smKpiSg5Price')) pick['84 조합원가'] = { v: holder('smKpiSg5Price'), s: '' };
    function add(k, label) {
      var it = pick[k];
      if (!it) return;
      for (var i = 0; i < rows.length; i++) if (rows[i].k === label) return;
      rows.push({ k: label, v: it.v });
    }
    add('총 세대수', '총 세대수');
    var stageIt = pick['현재 단계'] || pick['사업 단계'];
    if (stageIt) {
      var sub = (stageIt.s || '').split(' · ')[0];
      rows.push({ k: '사업 단계', v: stageIt.v + (sub ? ' ' + sub : '') });
    }
    add('예상 84 조합원가', '84 조합원가');
    add('84타입 분양가', '84 조합원가');
    add('84 시세', '84 주변 시세');
    add('예상 안전마진', '예상 안전마진');

    /* 제목 — 오늘 3줄의 첫 줄(오늘 신문 머리기사)을 그대로 쓴다. 없으면 속보 띠. */
    var head = '';
    var t3 = qs('#pane-home .v234-scard[data-i="0"] .v234-srow span');
    if (t3) head = txt(t3);
    if (!head) {
      var tk = qs('#pane-home .sg5tk-item.is-on b') || qs('#sg5TickerBar .sg5tk-item.is-on b');
      if (tk) head = txt(tk);
    }
    if (!head) head = '서금사5구역, 오늘 확인해야 할 숫자만 한 장에.';
    if (head.length > 46) head = head.slice(0, 45) + '…';

    return {
      chip: '오늘의 1장 요약',
      title: head,
      lead: '조합원 안내 페이지에 지금 계산되어 있는 값만 모았습니다. 개인별 분담금은 기기에서만 계산되고 서버로 보내지 않습니다.',
      rows: rows,
      src: '출처 · 금정구 고시 제2024-113호(사업시행계획인가) · 국토교통부 실거래가 공개시스템 · 한국부동산원',
      note: '※ 시세·분담금은 추정 참고값입니다. 확정 금액은 관리처분계획(안)과 개별 통지서로 정해집니다.',
      shareTitle: '서금사5구역 오늘의 1장 요약',
      name: '서금사5구역-오늘의1장-' + (W.SG5Share ? W.SG5Share.stamp() : '') + '.png'
    };
  }

  function shareOnePage() {
    if (!W.SG5Share || !W.SG5Share.preview) { toast('공유 모듈을 찾지 못했습니다'); return; }
    try {
      W.SG5Share.preview(onePageSpec());
    } catch (e) { toast('카드를 만들지 못했습니다'); }
  }
  /* v310 — 홈 '단톡방 1장 요약' 카드를 지운 대신(#16031), 그 이미지를 만들던 길을
     마이페이지 공유 버튼·재개발 수첩의 공유 링크가 이 함수로 그대로 쓸 수 있게 내보낸다. */
  W.SG5ShareOne = shareOnePage;

  /* ══════════════════════════════════════════════════════════════════════
     홈 도구 카드
     ══════════════════════════════════════════════════════════════════════ */
  function paintTools() {
    var card = $('v255Tools');
    if (!card) return;
    var news = countFavNews();
    var list = favs();
    var sc = slots();

    var chips = list.length
      ? list.map(function (f) {
          var n = news.hits[f.n] || 0;
          return '<button type="button" class="v255t-chip" data-v255gozone="' + esc(f.n) + '"'
            + ' aria-label="' + esc(f.n) + ' 목록에서 보기">'
            + '<b>★ ' + esc(f.n) + '</b>' + (n ? '<span>' + n + '</span>' : '')
            + '<i class="x" data-v255delfav="' + esc(f.n) + '" aria-label="빼기">✕</i></button>';
        }).join('')
      : '<span class="v255t-chip empty">목록·지도에서 ☆를 눌러 3곳까지 저장</span>';

    var cntTxt = list.length
      ? (news.total ? '새 소식 ' + news.total + '건' : '변동 없음')
      : '';

    var slotHtml = sc.map(function (c, i) {
      var sum = condSummary(c);
      return '<button type="button" class="v255t-slot' + (sum ? ' has-data is-on' : '') + '" data-v255slot="' + i + '"'
        + ' aria-label="' + (i + 1) + '번 조건 ' + (sum ? '불러오기: ' + sum : '저장') + '">'
        + '<b>' + (i + 1) + '번 조건</b>'
        + '<strong>' + (sum ? esc(sum.split(' · ')[0]) : '비어 있음') + '</strong>'
        + '<span>' + (sum ? esc(sum) : '길게 눌러 저장') + '</span>'
        + (sum ? '<i class="del" data-v255delslot="' + i + '" aria-label="조건 지우기">✕</i>' : '')
        + '</button>';
    }).join('');

    var body = $('v255ToolsBody');
    if (!body) return;
    body.innerHTML =
      '<div class="v255t-sec">' +
        '<div class="v255t-lb"><b>관심 구역</b><em>' + list.length + ' / ' + FAV_MAX + '</em>'
          + '<span class="cnt' + (list.length && !news.total ? ' is-none' : '') + '">' + cntTxt + '</span></div>' +
        '<div class="v255t-chips">' + chips + '</div>' +
      '</div>' +
      '<div class="v255t-sec">' +
        '<div class="v255t-lb"><b>내 조건 3칸</b><em>평형 · 종전자산 · 목표 · 전세가율</em></div>' +
        '<div class="v255t-slots">' + slotHtml + '</div>' +
        '<p class="v255t-hint">탭하면 그 조건을 계산기에 다시 채웁니다 · 길게 누르면 지금 조건을 저장합니다</p>' +
      '</div>' +
      '<div class="v255t-sec">' +
        '<button type="button" class="v255t-go" id="v255ShareOne">오늘의 1장 요약 카드 만들기<span>1080px · 카톡</span></button>' +
      '</div>';
  }

  function buildTools() {
    /* v312 — 사용자 요청(#16205)으로 홈의 `내 도구` 카드(관심 구역 0/3 · 내 조건 3칸 ·
       오늘의 1장 요약 카드 만들기)를 화면에서 지웠습니다. 카드를 다시 만들지 않도록
       여기서 끝냅니다. 관심 구역·조건 저장 기능 자체(로컬 저장)와 공유 함수는 그대로
       남겨 두어, 별표(☆)·마이페이지 공유 버튼은 예전처럼 동작합니다. */
    var existing = $('v255Tools');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
    return;
    /* eslint-disable no-unreachable */
    if ($('v255Tools')) return;
    var pane = $('pane-home');
    if (!pane) return;
    var wrap = D.createElement('section');
    wrap.className = 'v255t';
    wrap.id = 'v255Tools';
    wrap.setAttribute('aria-label', '관심 구역과 내 조건');
    wrap.innerHTML = '<div class="v255t-card">'
      + '<div class="v255t-h"><b>내 도구</b><span>이 기기에만 저장</span></div>'
      + '<div id="v255ToolsBody"></div></div>';

    /* 홈 맨 위 — 4링 카드 바로 뒤, 없으면 핀 배지 뒤에 놓는다 */
    var health = $('v255Health');
    var pinbar = qs('#pane-home .v252-pinbar');
    if (health && health.parentElement) health.insertAdjacentElement('afterend', wrap);
    else if (pinbar && pinbar.parentElement) pinbar.insertAdjacentElement('afterend', wrap);
    else pane.insertBefore(wrap, pane.firstChild);

    paintTools();
  }

  /* ── 카드 안 클릭 ─────────────────────────────────────────────────── */
  var press = { t: 0, i: -1 };
  function initCardEvents() {
    D.addEventListener('click', function (e) {
      var t = e.target;
      if (!t.closest) return;

      /* 관심 구역 빼기 */
      var del = t.closest('[data-v255delfav]');
      if (del) {
        e.stopPropagation();
        var nm = del.getAttribute('data-v255delfav');
        toggleFav(nm);
        paintStars(); paintTools();
        toast('관심 구역에서 뺐습니다');
        return;
      }
      /* 관심 구역 → 목록에서 찾기 */
      var gz = t.closest('[data-v255gozone]');
      if (gz) {
        var name = gz.getAttribute('data-v255gozone');
        var row = qsa('#bxRows .bx-row').filter(function (li) { return txt(qs('.bx-row-name', li)) === name; })[0];
        if (row) {
          if (typeof W.sg5JumpTo === 'function') { try { W.sg5JumpTo('busanRdev'); } catch (er) {} }
          setTimeout(function () { row.scrollIntoView({ behavior: 'smooth', block: 'center' }); row.classList.add('v255-arrive'); setTimeout(function () { row.classList.remove('v255-arrive'); }, 1100); }, 60);
        } else {
          toast('지금 필터에 없는 구역입니다 — 목록 필터를 전체로 바꿔 보세요');
        }
        return;
      }
      /* 조건 지우기 */
      var ds = t.closest('[data-v255delslot]');
      if (ds) {
        e.stopPropagation();
        var i0 = Number(ds.getAttribute('data-v255delslot'));
        var a = slots(); a[i0] = null; writeJson(COND_KEY, a);
        paintTools(); toast((i0 + 1) + '번 조건을 지웠습니다');
        return;
      }
      /* 조건 슬롯 */
      var sl = t.closest('[data-v255slot]');
      if (sl) {
        var i = Number(sl.getAttribute('data-v255slot'));
        if (press.i === i && Date.now() - press.t < 700) return;   /* 길게 누르기 뒤 따라온 클릭 */
        var c = slots()[i];
        if (c) { restoreCond(c); toast((i + 1) + '번 조건을 불러왔습니다'); }
        else { saveSlot(i); }
        return;
      }
      /* 별표 */
      var st = t.closest('[data-v255fav]');
      if (st) {
        e.preventDefault();
        e.stopPropagation();
        var nm2 = st.getAttribute('data-v255fav');
        var gu2 = '';
        var li2 = st.closest('.bx-row');
        if (li2) gu2 = txt(qs('.bx-row-bot span', li2)).split(' ')[0] || '';
        var r = toggleFav(nm2, gu2);
        if (r && r.full) { toast('관심 구역은 ' + FAV_MAX + '곳까지 저장됩니다'); return; }
        if (r && r.added) {
          paintStars(); paintTools();
          toast('관심 구역에 담았습니다 · ' + r.n + '/' + FAV_MAX);
        } else {
          paintStars(); paintTools();
          toast('관심 구역에서 뺐습니다');
        }
        return;
      }
      /* 1장 요약 */
      if (t.closest('#v255ShareOne')) { shareOnePage(); return; }
    }, false);

    /* 길게 누르기 = 저장 */
    D.addEventListener('pointerdown', function (e) {
      var sl = e.target.closest ? e.target.closest('[data-v255slot]') : null;
      if (!sl) return;
      var i = Number(sl.getAttribute('data-v255slot'));
      press.i = -1;
      clearTimeout(press.timer);
      press.timer = setTimeout(function () {
        press.i = i;
        press.t = Date.now();
        saveSlot(i);
        try { if (navigator.vibrate) navigator.vibrate(8); } catch (er) {}
      }, 620);
    }, { passive: true });
    ['pointerup', 'pointercancel', 'pointermove'].forEach(function (ev) {
      D.addEventListener(ev, function () { clearTimeout(press.timer); }, { passive: true });
    });
  }

  function start() {
    injectCss();
    safe('tools', buildTools);
    safe('stars', paintStars);
    safe('pop', starSheetPopup);
    safe('ev', initCardEvents);
    /* 목록이 다시 그려질 때마다 별표를 붙인다 */
    if ('MutationObserver' in W) {
      var host = $('bxRows');
      if (host) {
        var mo = new MutationObserver(function () { safe('restars', paintStars); });
        try { mo.observe(host, { childList: true }); } catch (e) {}
      }
    }
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
  [900, 2200, 4200, 7000].forEach(function (ms) { setTimeout(function () { safe('late', start); }); });
})();
