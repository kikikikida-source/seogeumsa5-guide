/* ============================================================================
   v358 — UI/UX 1차 배치 (패키지 2 · 3 · 4 · 8)
   ────────────────────────────────────────────────────────────────────────────
   ② 홈 첫 화면 = 내 것 4카드
      ① 속보 1줄(기존 #sg5TickerBar 를 그대로 옮겨 온다 — 문구·회전·상세 그대로)
      ② 내 분담금·권리가액 마스터 카드(도넛 + 금액 3칸 + 30초 설정 CTA)
      ③ 다음 일정 D-day & 진행 단계 4/8
      ④ 오늘의 신문 TOP3 + 전체 보기
   ③ '내 돈' 6중복 → 마스터 카드 1장 + 상황 칩 1줄, 나머지는 '더 보기'로 접음
   ⑧ 커뮤니티 기본값은 index.html 마크업에서 Q&A·의견으로 바꿨다
   ────────────────────────────────────────────────────────────────────────────
   · 블록은 지우지 않는다. 자리만 옮기고, 값은 화면에 이미 있는 요소에서 읽는다.
   · 다른 모듈이 늦게 블록을 끼워 넣어도 다시 제자리로 돌린다(관찰자 + 짧은 재시도).
   ========================================================================== */
(function () {
  'use strict';
  var D = document, W = window;
  var applying = false, moTimer = 0, booted = false;

  function $(id) { return D.getElementById(id); }
  function qs(s, r) { return (r || D).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function txt(n) { return n ? String(n.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  /* ── 스타일 ─────────────────────────────────────────────────────────── */
  var CSS = [
    /* 첫 화면 묶음 */
    '#sg5HomeTop{position:relative;z-index:2;display:flex;flex-direction:column;gap:8px;margin:-10px 2px 10px;padding:0;}',
    '#pane-home .an-quick{margin-top:0;}',
    '#sg5HomeTop>#sg5TopTickerSlot,#sg5HomeTop>#sg5TopTickerSlot>#sg5TickerBar{margin:0;}',
    '#sg5HomeTop #sg5QuickSituationHub{margin:4px 0 0;padding:0;background:none;box-shadow:none;border:0;}',
    '#sg5HomeTop #sg5QuickSituationHub .v226-h2{display:none;}',
    '#sg5HomeTop #sg5QuickSituationHub .v226-more{display:none;}',
    '#sg5HomeTop #sg5QuickSituationHub .v226-chips{display:flex;gap:5px;overflow-x:auto;padding:1px;}',
    '#sg5HomeTop #sg5QuickSituationHub .v226-chip{flex:1 1 0;min-width:0;padding:7px 2px 6px;}',
    '#sg5HomeTop #sg5QuickSituationHub .v226-chip .v226-cic{width:20px;height:20px;border-radius:7px;}',
    '#sg5HomeTop #sg5QuickSituationHub .v226-chip .v226-cic .ic{width:13px;height:13px;}',
    '#sg5HomeTop #sg5QuickSituationHub .v226-chip b{font-size:.58rem;line-height:1.15;white-space:normal;word-break:keep-all;}',
    '#sg5HomeTop #sg5QuickSituationHub .v226-chips::-webkit-scrollbar{display:none;}',

    /* ── ② 마스터 카드 ── */
    '.sg5mc{background:var(--an-card,#fff);border-radius:20px;padding:13px 14px 11px;',
    'box-shadow:0 10px 26px rgba(15,42,74,.12),0 1px 2px rgba(15,42,74,.06);}',
    '.sg5mc-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;}',
    '.sg5mc-k{font-size:.7rem;font-weight:800;letter-spacing:-.01em;color:#1b64da;}',
    '.sg5mc-pill{font-size:.62rem;font-weight:800;padding:2px 8px;border-radius:999px;background:rgba(49,130,246,.11);color:#1b64da;}',
    '.sg5mc-main{display:flex;align-items:center;justify-content:space-between;gap:12px;}',
    '.sg5mc-l{display:flex;flex-direction:column;gap:1px;min-width:0;}',
    '.sg5mc-lab{font-size:.72rem;font-weight:700;color:var(--an-muted,#6b7684);}',
    '.sg5mc-amt{font-size:1.6rem;font-weight:900;letter-spacing:-.045em;line-height:1.14;color:var(--an-ink,#191f28);font-variant-numeric:tabular-nums;}',
    '.sg5mc-amt small{font-size:.82rem;font-weight:800;letter-spacing:-.02em;margin-left:1px;}',
    '.sg5mc-sub{font-size:.66rem;font-weight:600;color:var(--an-muted,#6b7684);line-height:1.35;word-break:keep-all;}',
    '.sg5mc-ring{position:relative;flex:0 0 auto;width:70px;height:70px;display:grid;place-items:center;}',
    '.sg5mc-ring svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg);}',
    '.sg5mc-ring circle{fill:none;}',
    '.sg5mc-ring .trk{stroke:rgba(49,130,246,.13);stroke-width:8;}',
    '.sg5mc-ring .arc{stroke:#3182f6;stroke-width:8;stroke-linecap:round;transition:stroke-dashoffset .7s cubic-bezier(.32,.72,0,1);}',
    '.sg5mc-ring-b{display:flex;flex-direction:column;align-items:center;gap:0;line-height:1;}',
    '.sg5mc-pct{font-size:.96rem;font-weight:900;letter-spacing:-.04em;color:#1b64da;font-variant-numeric:tabular-nums;}',
    '.sg5mc-ring-b em{font-style:normal;font-size:.5rem;font-weight:700;color:var(--an-muted,#8b95a1);margin-top:2px;}',
    '.sg5mc-cells{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-top:9px;}',
    '.sg5mc-c{display:flex;flex-direction:column;gap:1px;padding:7px 8px;border-radius:12px;background:rgba(15,42,74,.045);min-width:0;}',
    '.sg5mc-c span{font-size:.6rem;font-weight:700;color:var(--an-muted,#6b7684);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '.sg5mc-c b{font-size:.82rem;font-weight:900;letter-spacing:-.03em;color:var(--an-ink,#191f28);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums;}',
    '.sg5mc-c b.is-up{color:#0B7A45;}',
    '.sg5mc-cta{display:block;width:100%;margin-top:9px;min-height:42px;border:0;border-radius:14px;',
    'background:#1b64da;color:#fff;font-family:inherit;font-size:.86rem;font-weight:900;letter-spacing:-.02em;',
    'cursor:pointer;box-shadow:0 6px 16px rgba(27,100,218,.26);transition:transform .14s ease;}',
    '.sg5mc-cta:active{transform:scale(.985);}',

    /* ── ③ 일정·진행 2칸 ── */
    '.sg5sc{display:grid;grid-template-columns:1fr 1fr;gap:8px;}',
    '.sg5sc-t{display:flex;flex-direction:column;align-items:flex-start;gap:1px;text-align:left;',
    'padding:9px 11px 8px;border-radius:16px;border:1px solid rgba(15,42,74,.07);background:var(--an-card,#fff);',
    'box-shadow:0 6px 16px rgba(15,42,74,.07);font-family:inherit;cursor:pointer;min-width:0;-webkit-tap-highlight-color:transparent;}',
    '.sg5sc-t:active{transform:scale(.985);}',
    '.sg5sc-pill{align-self:flex-start;font-size:.56rem;font-weight:900;padding:2px 7px;border-radius:999px;}',
    '.sg5sc-pill.is-warn{background:rgba(245,158,11,.16);color:#b45309;}',
    '.sg5sc-pill.is-ok{background:rgba(48,209,88,.16);color:#0b8a3f;}',
    '.sg5sc-d{font-size:1.26rem;font-weight:900;letter-spacing:-.04em;line-height:1.08;color:var(--an-ink,#191f28);font-variant-numeric:tabular-nums;}',
    '.sg5sc-d i{font-style:normal;font-size:.78rem;font-weight:800;color:var(--an-muted,#6b7684);}',
    '.sg5sc-l{font-size:.64rem;font-weight:700;color:var(--an-muted,#6b7684);line-height:1.3;word-break:keep-all;}',

    /* ── ④ 오늘의 신문 TOP3 ── */
    '.sg5np{background:var(--an-card,#fff);border-radius:20px;padding:11px 14px 6px;',
    'box-shadow:0 10px 26px rgba(15,42,74,.10),0 1px 2px rgba(15,42,74,.05);}',
    '.sg5np-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:2px;}',
    '.sg5np-h h2{margin:0;font-size:1.02rem;font-weight:900;letter-spacing:-.035em;color:var(--an-ink,#191f28);}',
    '.sg5np-h h2 span{font-size:.7rem;font-weight:700;color:var(--an-muted,#6b7684);margin-left:4px;}',
    '.sg5np-all{border:0;background:none;padding:4px 2px;color:#1b64da;font-family:inherit;font-size:.76rem;font-weight:800;cursor:pointer;}',
    '.sg5np-l{list-style:none;margin:2px 0 0;padding:0;display:flex;flex-direction:column;}',
    '.sg5np-l li{display:flex;}',
    '.sg5np-it{display:flex;align-items:flex-start;gap:9px;width:100%;padding:7px 0;border:0;background:none;',,
    'font-family:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent;}',
    '.sg5np-l li+li .sg5np-it{border-top:1px solid rgba(15,42,74,.06);}',
    '.sg5np-it .no{flex:0 0 auto;width:19px;height:19px;border-radius:7px;display:grid;place-items:center;',
    'font-size:.62rem;font-weight:900;background:rgba(49,130,246,.1);color:#1b64da;margin-top:1px;}',
    '.sg5np-it b{font-size:.78rem;font-weight:700;line-height:1.36;letter-spacing:-.02em;color:var(--an-ink,#191f28);',
    'display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:keep-all;}',
    '.sg5np-it:active b{color:#1b64da;}',

    /* ── 더 보기(접힌 내 돈·내 상황) ── */
    '.sg5hm{margin:2px 0 12px;}',
    '.sg5hm-t{display:flex;align-items:center;gap:10px;width:100%;padding:13px 14px;border-radius:16px;',
    'border:1px dashed rgba(15,42,74,.16);background:rgba(15,42,74,.028);font-family:inherit;text-align:left;cursor:pointer;}',
    '.sg5hm-t .b{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1 1 auto;}',
    '.sg5hm-t .b b{font-size:.84rem;font-weight:900;letter-spacing:-.03em;color:var(--an-ink,#191f28);}',
    '.sg5hm-t .b em{font-style:normal;font-size:.64rem;font-weight:600;color:var(--an-muted,#6b7684);line-height:1.35;word-break:keep-all;}',
    '.sg5hm-t .chev{flex:0 0 auto;color:var(--an-muted,#8b95a1);font-size:1rem;transition:transform .22s cubic-bezier(.32,.72,0,1);}',
    '.sg5hm-t[aria-expanded="true"] .chev{transform:rotate(90deg);}',
    '.sg5hm-b{display:flex;flex-direction:column;gap:12px;padding-top:12px;animation:sg5hmIn .24s ease both;}',
    '.sg5hm-b[hidden]{display:none;}',
    '@keyframes sg5hmIn{from{opacity:0;transform:translate3d(0,6px,0)}to{opacity:1;transform:none}}',

    /* ── 내 분담금 설정 시트 ── */
    '.sg5ms-t{margin:2px 0 2px;font-size:1.04rem;font-weight:900;letter-spacing:-.03em;color:var(--ink,#191f28);}',
    '.sg5ms-s{margin:0 0 10px;font-size:.74rem;line-height:1.5;color:var(--muted,#6b7684);word-break:keep-all;}',
    '#sg5MySheet .rv-sheet-card{padding-bottom:calc(20px + env(safe-area-inset-bottom,0px));}',
    '#sg5MySheet .section{padding-top:0;}',
    '#sg5MySheet .an-my-cta{display:none !important;}',
    '.sg5ms-more{display:block;width:100%;margin:10px 0 0;padding:9px;border:0;border-radius:12px;',
    'background:rgba(15,42,74,.05);color:var(--ink,#333d4b);font-family:inherit;font-size:.74rem;font-weight:800;cursor:pointer;}',

    /* 다크 */
    ':root[data-theme="dark"] .sg5mc,:root[data-theme="dark"] .sg5np,:root[data-theme="dark"] .sg5sc-t{background:#1b2330;box-shadow:0 10px 26px rgba(0,0,0,.45);}',
    ':root[data-theme="dark"] .sg5mc-c{background:rgba(255,255,255,.06);}',
    ':root[data-theme="dark"] .sg5mc-amt,:root[data-theme="dark"] .sg5sc-d,:root[data-theme="dark"] .sg5mc-c b,:root[data-theme="dark"] .sg5np-h h2,:root[data-theme="dark"] .sg5np-it b{color:#eef3f9;}',
    ':root[data-theme="dark"] .sg5mc-k,:root[data-theme="dark"] .sg5mc-pct,:root[data-theme="dark"] .sg5np-all{color:#9ecbff;}',
    ':root[data-theme="dark"] .sg5mc-pill{background:rgba(95,176,255,.16);color:#9ecbff;}',
    ':root[data-theme="dark"] .sg5hm-t{background:rgba(255,255,255,.04);border-color:rgba(255,255,255,.16);}',
    ':root[data-theme="dark"] .sg5ms-more{background:rgba(255,255,255,.08);color:#dbe6f5;}',
    ':root[data-theme="dark"] .sg5np-it .no{background:rgba(95,176,255,.16);color:#9ecbff;}',
    ':root[data-theme="dark"] .sg5np-l li+li .sg5np-it{border-top-color:rgba(255,255,255,.08);}',
    /* 큰 글씨 모드에서 넘치지 않게 */
    'html[data-bighand="1"] .sg5mc-amt{font-size:1.5rem;}',
    'html[data-bighand="1"] .sg5mc-c b{font-size:.8rem;}'
  ].join('\n');

  function injectCss() {
    if ($('sg5Home358Css')) return;
    var st = D.createElement('style');
    st.id = 'sg5Home358Css';
    st.textContent = CSS;
    (D.head || D.documentElement).appendChild(st);
  }

  /* ── 값 읽기 ─────────────────────────────────────────────────────────── */
  function myData() {
    try {
      var d = JSON.parse(W.localStorage.getItem('sg5_my_home_v1') || 'null');
      /* v466 — rvSaveMy 와 같은 100만 원 기준(입력 중 부분값은 내 조건으로 보지 않는다) */
      if (d && typeof d.right === 'number' && d.right >= 1000000 && d.price) return d;
    } catch (e) {}
    return null;
  }
  var TYPES = {
    '450000000': '59타입', '627780000': '84타입', '740000000': '99타입',
    '860000000': '116타입', '940000000': '127타입', '780000000': '95T타입', '840000000': '103T타입'
  };

  function parseMoney(s) {
    s = String(s || '').replace(/\s+/g, '');
    if (!s) return 0;
    var eok = 0, man = 0, m;
    m = s.match(/([\d,]+)억/);
    if (m) eok = parseInt(m[1].replace(/,/g, ''), 10) || 0;
    var rest = m ? s.replace(/[\d,]+억/, '') : s;
    m = rest.match(/([\d,]+)만/);
    if (m) man = parseInt(m[1].replace(/,/g, ''), 10) || 0;
    if (!eok && !man) {
      var n = parseInt(rest.replace(/[^\d]/g, ''), 10) || 0;
      return n;
    }
    return eok * 100000000 + man * 10000;
  }
  function eokTxt(n) {
    n = Math.max(0, Math.round(n));
    var eok = Math.floor(n / 100000000);
    var man = Math.round((n % 100000000) / 10000);
    if (eok && man) return eok + '억 ' + man.toLocaleString() + '만';
    if (eok) return eok + '억';
    return man.toLocaleString() + '만';
  }

  function readPct(str) {
    var m = String(str || '').match(/([+-]?\d+(?:\.\d+)?)\s*%/);
    return m ? m[1] : '';
  }
  function readMargin() {
    var t = txt($('v250SpecMarginSub')) || txt($('v250SpecMargin'));
    var p = readPct(t);
    if (p) return (p.charAt(0) === '-' || p.charAt(0) === '+') ? p + '%' : '+' + p + '%';
    var g = txt($('rvMyGain'));
    p = readPct(g);
    if (p) return '+' + p + '%';
    return '';
  }
  function readCost() {
    var t = txt($('simCost'));
    if (!t || t === '—' || t === '-') return { v: '±0원', s: '평당 750만 기준' };
    var m = t.match(/([+-]?[\d,]+\s*(?:만)?\s*원)/);
    var v = m ? m[1].replace(/\s+/g, '') : t;
    if (/^\d/.test(v)) v = '±' + v;
    return { v: v, s: '평당 750만 기준' };
  }
  function readDday() {
    var el = $('dtlDday');
    if (el) {
      var head = (el.firstChild && el.firstChild.nodeType === 3) ? el.firstChild.textContent : el.textContent;
      var m = String(head || '').match(/D\s*[-+−–]?\s*\d{1,3}/);
      if (m) return m[0].replace(/\s+/g, '').replace('−', '-').replace('–', '-');
    }
    /* 요소가 아직 없을 때만 직접 계산 — 화면의 기준일(2026.12.31)과 같은 날짜 */
    try {
      var now = new Date();
      var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      var target = new Date(2026, 11, 31);
      var dd = Math.round((target - today) / 86400000);
      return dd >= 0 ? 'D-' + dd : 'D+' + Math.abs(dd);
    } catch (e) { return 'D-'; }
  }
  function readNextEvent() {
    var line = '';
    qsa('#apNumbers .ap-card').some(function (card) {
      var tag = txt(card.querySelector('.ap-tag'));
      if (tag.indexOf('다음') > -1) {
        line = txt(card.querySelector('.ap-line'));
        return !!line;
      }
      return false;
    });
    if (!line) {
      var em = $('dtlDday') ? $('dtlDday').querySelector('em') : null;
      line = txt(em);
    }
    line = line.replace(/^\d{4}\s*\.\s*/, '').replace(/(\d{1,2})\s*\.\s*(\d{1,2})/, '$1.$2');
    return line;
  }
  function readStage() {
    var raw = txt($('rvMyStage'));
    var m = raw.match(/(\d+)\s*\/\s*(\d+)/);
    var name = raw.split('·')[1] ? raw.split('·')[1].trim() : '';
    return { cur: m ? m[1] : '4', all: m ? m[2] : '8', name: name || '사업시행인가' };
  }

  /* ── ② 마스터 카드 ───────────────────────────────────────────────────── */
  function paintMaster() {
    var payEl = $('sg5mcPay'), subEl = $('sg5mcPaySub'), labEl = $('sg5mcLab');
    var pillEl = $('sg5mcPill'), ctaEl = $('sg5mcCta');
    var rightEl = $('sg5mcRight'), marginEl = $('sg5mcMargin'), costEl = $('sg5mcCost');
    var pctEl = $('sg5mcPct'), arc = $('sg5mcArc'), ringWrap = $('sg5mcRing');
    if (!payEl) return;

    var d = myData();
    var right = 0, price = 0, isExample = false;
    if (d) {
      right = Number(d.right) || 0;
      price = Number(d.price) || 0;
    } else {
      /* 아직 내 조건을 넣지 않았으면 계산기의 84타입 기준값을 '예시'로 보여 준다 */
      right = parseMoney(txt($('baseRight')));
      price = parseMoney(txt($('gaugeTotalText')));
      if (!price) price = 627780000;
      if (!right) right = 200000000;
      isExample = true;
    }
    var pay = Math.max(0, price - right);
    var refund = right > price && price > 0;

    payEl.innerHTML = refund
      ? '<small>환급 </small>' + eokTxt(right - price)
      : eokTxt(pay);
    labEl.textContent = refund ? '내 예상 환급금' : '내 예상 분담금';
    pillEl.textContent = isExample ? '84타입 예시' : (TYPES[String(price)] || '내 조건');
    if (d) {
      subEl.textContent = '권리가액 ' + eokTxt(right) + ' · 분양가 ' + eokTxt(price) + (refund ? ' (환급)' : '');
      ctaEl.textContent = '내 조건 수정';
    } else {
      subEl.textContent = '평형·권리가액을 넣으면 내 숫자로 바뀝니다';
      ctaEl.textContent = '평형·권리가액 30초 설정하기';
    }
    rightEl.textContent = right ? eokTxt(right) : '—';

    var mg = readMargin();
    marginEl.textContent = mg || '—';
    marginEl.classList.toggle('is-up', !!mg && mg.charAt(0) === '+');

    var cost = readCost();
    costEl.textContent = cost.v;
    costEl.title = cost.s;

    /* 도넛 — 두르는 비율(권리가액이 분양가에서 차지하는 몫) */
    var pct = 0;
    if (right && price) pct = Math.max(0, Math.min(100, right / price * 100));
    else {
      var g = readPct(txt($('gaugeRightText')));
      pct = g ? parseFloat(g) : 0;
    }
    if (!isFinite(pct)) pct = 0;
    pctEl.textContent = Math.round(pct) + '%';
    if (arc) {
      var r = Number(arc.getAttribute('r')) || 30;
      var circ = 2 * Math.PI * r;
      arc.setAttribute('stroke-dasharray', circ.toFixed(2));
      arc.setAttribute('stroke-dashoffset', (circ * (1 - pct / 100)).toFixed(2));
    }
    if (ringWrap) {
      ringWrap.setAttribute('aria-label', '권리가액 비중 ' + Math.round(pct) + '%');
    }
  }

  function paintSchedule() {
    var dEl = $('sg5scDday'), dateEl = $('sg5scDate');
    var stEl = $('sg5scStage'), stL = $('sg5scStageL');
    if (!dEl) return;
    dEl.textContent = readDday();
    var ev = readNextEvent();
    dateEl.textContent = ev || '다음 일정은 고시·공문 타임라인에서';
    var st = readStage();
    stEl.innerHTML = st.cur + '<i>/' + st.all + '</i>';
    var months = txt($('anDelayMonths')) || '28';
    stL.textContent = '사업시행계획 변경인가 진행 중';
    stL.title = st.name + ' 후 ' + months + '개월째';
  }

  function newsItems() {
    var out = [];
    var secs = W._SG5_NEWS_ALL_SECTIONS;
    if (!secs || !secs.length) {
      var today = W.SG5_NEWS_TODAY;
      secs = (today && today.sections) || [];
    }
    (secs || []).forEach(function (s) {
      (s && s.items ? s.items : []).forEach(function (it) {
        if (it && it.title) out.push(it);
      });
    });
    return out;
  }

  function paintNews() {
    var list = $('sg5npList'), cnt = $('sg5npCount');
    if (!list) return;
    var items = newsItems();
    if (!items.length) {
      list.innerHTML = '<li><span class="sg5np-it"><b>지면을 불러오는 중입니다…</b></span></li>';
      return;
    }
    if (cnt) cnt.textContent = items.length + '건';
    list.innerHTML = items.slice(0, 3).map(function (it, i) {
      return '<li><button type="button" class="sg5np-it" data-ni="' + i + '" aria-label="' + esc(it.title) + ' — 기사 열기">' +
        '<span class="no">' + (i + 1) + '</span><b>' + esc(it.title) + '</b></button></li>';
    }).join('');
  }

  function openArticle(i) {
    var node = qs('#newsPaperRoot .np-item[data-news-idx="' + i + '"]');
    if (node) {
      try { node.click(); return; } catch (e) {}
    }
    if (typeof W.sg5JumpTo === 'function') { try { W.sg5JumpTo('news'); return; } catch (e) {} }
    var n = $('news');
    if (n && n.scrollIntoView) n.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ── 첫 화면 4카드 DOM ──────────────────────────────────────────────── */
  function buildTop() {
    if ($('sg5HomeTop')) return $('sg5HomeTop');
    var pane = $('pane-home');
    if (!pane) return null;

    var sec = D.createElement('section');
    sec.className = 'section sg5top';
    sec.id = 'sg5HomeTop';
    sec.setAttribute('aria-label', '홈 첫 화면 요약 — 속보·내 분담금·일정·오늘의 신문');
    sec.innerHTML =
      /* ① 속보 1줄 — 기존 띠를 그대로 옮겨 온다 */
      '<div class="sg5top-tk" id="sg5TopTickerSlot"></div>' +

      /* ② 내 돈 마스터 카드 */
      '<div class="sg5mc" id="sg5MasterCard" role="group" aria-labelledby="sg5mcLab">' +
        '<div class="sg5mc-h"><span class="sg5mc-k">내 돈</span><span class="sg5mc-pill" id="sg5mcPill">84타입 예시</span></div>' +
        '<div class="sg5mc-main">' +
          '<div class="sg5mc-l">' +
            '<span class="sg5mc-lab" id="sg5mcLab">내 예상 분담금</span>' +
            '<b class="sg5mc-amt" id="sg5mcPay">—</b>' +
            '<span class="sg5mc-sub" id="sg5mcPaySub">평형·권리가액을 넣으면 내 숫자로 바뀝니다</span>' +
          '</div>' +
          '<div class="sg5mc-ring" id="sg5mcRing">' +
            '<svg viewBox="0 0 70 70" aria-hidden="true" focusable="false">' +
              '<circle class="trk" cx="35" cy="35" r="30"></circle>' +
              '<circle class="arc" id="sg5mcArc" cx="35" cy="35" r="30" stroke-dasharray="188.5" stroke-dashoffset="188.5"></circle>' +
            '</svg>' +
            '<span class="sg5mc-ring-b"><b class="sg5mc-pct" id="sg5mcPct">0%</b><em>권리가액</em></span>' +
          '</div>' +
        '</div>' +
        '<div class="sg5mc-cells">' +
          '<div class="sg5mc-c"><span>권리가액</span><b id="sg5mcRight">—</b></div>' +
          '<div class="sg5mc-c"><span>안전마진</span><b id="sg5mcMargin">—</b></div>' +
          '<div class="sg5mc-c"><span>공사비 영향</span><b id="sg5mcCost">±0원</b></div>' +
        '</div>' +
        '<button type="button" class="sg5mc-cta" id="sg5mcCta">평형·권리가액 30초 설정하기</button>' +
      '</div>' +

      /* ③ 다음 일정 & 진행 단계 */
      '<div class="sg5sc" id="sg5TopSchedule" role="group" aria-label="다음 일정과 진행 단계">' +
        '<button type="button" class="sg5sc-t" data-go="docTimeline" aria-label="다음 일정 — 고시·공문 타임라인 열기">' +
          '<span class="sg5sc-pill is-warn">검토 예정</span>' +
          '<b class="sg5sc-d" id="sg5scDday">D-</b>' +
          '<span class="sg5sc-l" id="sg5scDate">다음 일정 확인 중</span>' +
        '</button>' +
        '<button type="button" class="sg5sc-t" data-go="progress" aria-label="사업 진행 단계 — 사업 현황 열기">' +
          '<span class="sg5sc-pill is-ok">진행 중</span>' +
          '<b class="sg5sc-d" id="sg5scStage">4<i>/8</i></b>' +
          '<span class="sg5sc-l" id="sg5scStageL">사업시행계획 변경인가 진행 중</span>' +
        '</button>' +
      '</div>' +

      /* ④ 오늘의 신문 TOP3 */
      '<section class="sg5np" id="sg5TopNews" aria-labelledby="sg5npT">' +
        '<div class="sg5np-h"><h2 id="sg5npT">오늘의 신문 <span id="sg5npCount"></span></h2>' +
        '<button type="button" class="sg5np-all" id="sg5npAll">전체 ›</button></div>' +
        '<ul class="sg5np-l" id="sg5npList" role="list"><li><span class="sg5np-it"><b>지면을 불러오는 중입니다…</b></span></li></ul>' +
      '</section>' +

      /* 상황 칩 1줄 — 기존 상황 바로가기(#sg5QuickSituationHub)가 이 자리로 온다 */
      '<div class="sg5top-hub" id="sg5TopHubSlot"></div>';

    pane.insertBefore(sec, pane.firstElementChild);
    return sec;
  }

  /* ── 더 보기 컨테이너 ───────────────────────────────────────────────── */
  function buildMore() {
    if ($('sg5HomeMore')) return $('sg5HomeMore');
    var pane = $('pane-home');
    if (!pane) return null;
    var sec = D.createElement('section');
    sec.className = 'section sg5hm';
    sec.id = 'sg5HomeMore';
    sec.innerHTML =
      '<button type="button" class="sg5hm-t" id="sg5HomeMoreBtn" aria-expanded="false" aria-controls="sg5HomeMoreBody">' +
        '<span class="b"><b>내 돈·내 상황 더 보기</b><em>핵심 수치 7장 · 상황별 해결 7카드 · 분양·이주 관문 · 현황 링</em></span>' +
        '<span class="chev" aria-hidden="true">›</span>' +
      '</button>' +
      '<div class="sg5hm-b" id="sg5HomeMoreBody" hidden></div>';
    var anchor = $('sg5AsmEntry');
    if (anchor && anchor.parentNode === pane) pane.insertBefore(sec, anchor);
    else pane.appendChild(sec);
    var btn = sec.querySelector('#sg5HomeMoreBtn');
    btn.addEventListener('click', function () {
      var body = $('sg5HomeMoreBody');
      var on = body.hidden;
      body.hidden = !on;
      btn.setAttribute('aria-expanded', on ? 'true' : 'false');
      try { if (navigator.vibrate) navigator.vibrate(4); } catch (e) {}
    });
    return sec;
  }

  /* ── MY BOX 시트 ────────────────────────────────────────────────────── */
  function buildMySheet() {
    var sh = $('sg5MySheet');
    if (sh) return sh;
    sh = D.createElement('div');
    sh.className = 'rv-sheet';
    sh.id = 'sg5MySheet';
    sh.hidden = true;
    sh.innerHTML =
      '<div class="rv-sheet-bg" data-mysheet-close></div>' +
      '<div class="rv-sheet-card" role="dialog" aria-modal="true" aria-labelledby="sg5MySheetT">' +
        '<div class="rv-sheet-grab" aria-hidden="true"></div>' +
        '<button class="rv-sheet-x" type="button" data-mysheet-close aria-label="닫기">✕</button>' +
        '<h2 class="sg5ms-t" id="sg5MySheetT">내 조건 설정</h2>' +
        '<p class="sg5ms-s">평형과 권리가액만 넣으면 홈 카드·계산기·안전마진이 같은 값으로 맞춰집니다. 저장은 이 기기에만 됩니다.</p>' +
        '<div id="sg5MySheetBody"></div>' +
        '<button type="button" class="sg5ms-more" data-mysheet-onb>처음이신가요? 30초 안내로 내 카드 3개 만들기 ›</button>' +
      '</div>';
    D.body.appendChild(sh);
    sh.addEventListener('click', function (e) {
      if (e.target.closest('[data-mysheet-close]')) { closeMySheet(); return; }
      if (e.target.closest('[data-mysheet-onb]')) {
        closeMySheet();
        /* v378 — 온보딩은 시트다. 시트를 여는 함수가 있으면 그걸 부른다. */
        if (typeof window.sg5OnbReopen === 'function') { try { window.sg5OnbReopen(); } catch (er) {} return; }
        var onb = $('v185Onb');
        if (onb && onb.scrollIntoView) {
          onb.removeAttribute('hidden');
          setTimeout(function () {
            try { onb.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (er) { onb.scrollIntoView(); }
            onb.classList.add('ph-flash');
            setTimeout(function () { onb.classList.remove('ph-flash'); }, 1600);
          }, 120);
        }
      }
    });
    return sh;
  }

  function openMySheet(edit) {
    var sh = buildMySheet();
    var rv = $('rvMy'), body = $('sg5MySheetBody');
    if (rv && body && rv.parentNode !== body) body.appendChild(rv);
    sh.hidden = false;
    D.body.classList.add('rv-sheet-open');
    try { if (W.rvPaintMy) W.rvPaintMy(); } catch (e) {}
    var hasData = !!myData();
    if (edit && hasData) {
      setTimeout(function () { try { if (W.rvEditMy) W.rvEditMy(); } catch (e) {} }, 60);
    } else if (!hasData) {
      /* 처음 설정 — MY BOX 를 펼쳐 평형·권리가액 입력칸을 바로 보여 준다 */
      setTimeout(function () {
        var card = $('rvMy');
        if (card && !card.classList.contains('an-open') && W.anToggleMy) {
          try { W.anToggleMy(); } catch (e) {}
        }
      }, 80);
    }
    var card2 = sh.querySelector('.rv-sheet-card');
    if (card2) card2.scrollTop = 0;
  }
  function closeMySheet() {
    var sh = $('sg5MySheet');
    if (!sh) return;
    sh.hidden = true;
    D.body.classList.remove('rv-sheet-open');
    paintMaster();
  }
  W.sg5OpenMySheet = openMySheet;
  W.sg5CloseMySheet = closeMySheet;

  /* ── 배치 ───────────────────────────────────────────────────────────── */
  function layout() {
    if (applying) return;
    var pane = $('pane-home');
    var top = $('sg5HomeTop');
    if (!pane || !top) return;
    applying = true;
    try {
      if (pane.firstElementChild !== top) pane.insertBefore(top, pane.firstElementChild);

      /* ① 속보 띠를 첫 카드로 */
      var tk = $('sg5TickerBar'), tkSlot = $('sg5TopTickerSlot');
      if (tk && tkSlot && tk.parentNode !== tkSlot) tkSlot.appendChild(tk);

      /* 상황 칩 1줄을 신문 아래로 */
      var hub = $('sg5QuickSituationHub'), hSlot = $('sg5TopHubSlot');
      if (hub && hSlot && hub.parentNode !== hSlot) hSlot.appendChild(hub);
      if (hub) {
        /* 큰 제목 표시줄이 이 섹션 이름을 그대로 읽어 가므로 길게 두지 않는다 */
        var hubH2 = hub.querySelector('#v226HubT');
        if (hubH2 && hubH2.textContent.indexOf('지금 어떤') > -1) hubH2.textContent = '상황 바로가기';
      }

      /* MY BOX 는 시트 안으로 — 첫 화면에서는 마스터 카드가 그 역할을 한다 */
      var sheet = buildMySheet();
      var rv = $('rvMy'), myBody = $('sg5MySheetBody');
      if (rv && myBody && sheet && rv.parentNode !== myBody) myBody.appendChild(rv);

      /* 더 보기 — 6중복 블록은 지우지 않고 여기로 모은다 */
      var more = buildMore(), mBody = $('sg5HomeMoreBody');
      if (more && mBody) {
        /* 목표 핀 띠(.v252-pinbar)는 id 가 없다 — 클래스로 찾는다(사업 탭 것과 섮이지 않게 홈 안에서만) */
        var findInMore = function (id) {
          return id === 'v252-pinbar' ? pane.querySelector('.v252-pinbar') : $(id);
        };
        ['v252-pinbar', 'v255Health', 'apNumbers', 'v200Hub', 'v184Hub'].forEach(function (id) {
          var n = findInMore(id);
          if (n && n.parentNode !== mBody) mBody.appendChild(n);
        });
        /* 순서: 현황 링 → 목표 핀 → 핵심 수치 → 내 상황 → 다음 관문 (다를 때만 손댄다) */
        var want = ['v255Health', 'v252-pinbar', 'apNumbers', 'v200Hub', 'v184Hub'].filter(function (id) {
          var n = findInMore(id);
          return n && n.parentNode === mBody;
        });
        var have = Array.prototype.map.call(mBody.children, function (n) {
          return n.id || (n.classList && n.classList.contains('v252-pinbar') ? 'v252-pinbar' : '');
        }).filter(Boolean);
        if (have.join(',') !== want.join(',')) {
          want.forEach(function (id) { mBody.appendChild(findInMore(id)); });
        }
      }

      /* 온보딩과 더 보기는 인기 순위 바로 아래로 — 온보딩 → 더 보기 순서
         v378 — 온보딩은 홈 흐름이 아니라 body 에 붙는 첫 방문 시트다.
         홈 안에 있을 때만(옛 방식) 순서를 손댄다. */
      var onb = $('v185Onb');
      var rank = $('sg5RankBar');
      var onbInPane = !!onb && onb.parentNode === pane;
      if (onbInPane && rank && rank.parentNode === pane) {
        if (onb.previousElementSibling !== rank) pane.insertBefore(onb, rank.nextElementSibling);
        if (more && more.previousElementSibling !== onb) pane.insertBefore(more, onb.nextElementSibling);
      } else if (more && onbInPane) {
        if (more.previousElementSibling !== onb) pane.insertBefore(more, onb.nextElementSibling);
      }
    } finally {
      applying = false;
    }
  }

  function refresh() {
    try { paintMaster(); } catch (e) {}
    try { paintSchedule(); } catch (e) {}
    try { paintNews(); } catch (e) {}
  }
  W.sg5HomeRefresh = refresh;

  function boot() {
    if (booted) return;
    if (!$('pane-home')) return;
    booted = true;
    injectCss();
    buildTop();
    buildMore();
    layout();
    refresh();

    [60, 200, 500, 900, 1500, 2400, 3800, 6000].forEach(function (ms) {
      setTimeout(function () { layout(); refresh(); }, ms);
    });

    /* 다른 모듈이 늦게 블록을 끼워 넣거나 값을 바꾸면 제자리로
       — 페인 밖(더 보기·MY 시트)으로 몰려간 블록도 있으므로 세 곳을 본다. */
    if (W.MutationObserver) {
      var onMut = function () {
        clearTimeout(moTimer);
        moTimer = setTimeout(function () { layout(); refresh(); }, 140);
      };
      ['pane-home', 'sg5HomeMoreBody', 'sg5MySheetBody'].forEach(function (id) {
        var box = $(id);
        if (!box) return;
        try { new W.MutationObserver(onMut).observe(box, { childList: true }); } catch (e) {}
      });
      var nr = $('newsPaperRoot');
      if (nr) {
        try {
          new W.MutationObserver(function () { clearTimeout(moTimer); moTimer = setTimeout(refresh, 200); })
            .observe(nr, { childList: true });
        } catch (e) {}
      }
    }

    W.addEventListener('storage', function (e) {
      if (!e || !e.key || e.key === 'sg5_my_home_v1') { try { paintMaster(); } catch (er) {} }
    });
    D.addEventListener('visibilitychange', function () {
      if (!D.hidden) { layout(); refresh(); }
    });

    /* MY BOX 저장 → 시트를 닫고 첫 화면 카드로 돌아온다 */
    var origSave = W.rvSaveMy;
    if (typeof origSave === 'function' && !origSave.__v358) {
      W.rvSaveMy = function () {
        var r = origSave.apply(this, arguments);
        try {
          /* v466 — 저장이 막혔을 때(rvSaveMy 가 false)는 시트를 닫지 않는다 */
          if (r !== false && myData()) {
            var sh = $('sg5MySheet');
            if (sh && !sh.hidden) {
              closeMySheet();
              setTimeout(function () {
                try { W.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { W.scrollTo(0, 0); }
              }, 120);
            }
          }
        } catch (e) {}
        return r;
      };
      W.rvSaveMy.__v358 = 1;
    }

    /* MY BOX 저장 → 마스터 카드도 같은 값으로 */
    ['rvPaintMy', 'apRefreshMyCard'].forEach(function (fn) {
      var orig = W[fn];
      if (typeof orig !== 'function' || orig.__v358) return;
      W[fn] = function () {
        var r = orig.apply(this, arguments);
        try { paintMaster(); } catch (e) {}
        return r;
      };
      W[fn].__v358 = 1;
    });
  }

  /* 이벤트 */
  function wire() {
    var top = $('sg5HomeTop');
    if (top && !top.__wired) {
      top.__wired = 1;
      top.addEventListener('click', function (e) {
        var t = e.target;
        if (t.closest('#sg5mcCta') || t.closest('.sg5mc-main')) {
          openMySheet(!!myData());
          return;
        }
        if (t.closest('#sg5npAll')) {
          if (typeof W.sg5JumpTo === 'function') { try { W.sg5JumpTo('news'); } catch (er) {} }
          return;
        }
        var ni = t.closest('[data-ni]');
        if (ni) { openArticle(Number(ni.getAttribute('data-ni'))); return; }
      });
    }
  }

  var tries = 0;
  function start() {
    injectCss();
    if ($('pane-home')) {
      boot();
      wire();
      return;
    }
    if (tries++ < 40) setTimeout(start, 100);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
  /* 동적 재시작(편집 저장 뒤 등) */
  W.sg5HomeBoot = function () { booted = false; boot(); wire(); refresh(); };
})();
