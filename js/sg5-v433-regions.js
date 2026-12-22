/* ═══════════════════════════════════════════════════════════════════════════
   v433 · 시도별 · 시군구별 · 읍/면/동 3단계 지역 조회

   ─ 어디: 시세 › 분양·빅데이터, `#sg5MarketDataAnalysis` (v430/v432 자리 그대로)
   ─ 이번 판에서 바뀐 것
     ① `지역분석 | 경제지표` 바로 아래에 `시도별 시황분석 | 시군구별 시황분석` 2단 전환 바.
        · 시도별 → 부산 전체(28개 단지 권역 히트맵 ~ 입주/미분양) 그대로
        · 시군구별 → 고른 구·군 또는 읍/면/동 기준으로 같은 카드가 그 지역 숫자로 바뀐다
     ② 지역 드롭다운(`부산 ▾` / `금정구 ▾` / `장전동 ▾`)이 브레드크럼이 되고,
        누르면 3단계 지역 선택 시트(부산 › 구·군 › 읍/면/동 + `지역 조회`)가 열린다.
        · 구·군 16개 3열 그리드 → 구를 고르면 그 구의 실제 법정동(전체 + 가나다순) 3열 그리드로 자동 전환
        · 법정동 목록은 `data/apts/index.json`(국토부 실거래 CSV + K-apt 매칭 987개 단지)의
          실제 `구·군 → 법정동` 에서만 뽑는다(없는 동을 만들지 않는다).
     ③ 개별 읍/면/동을 고르면 v432의 동 단지 히트맵·목록(①) 아래에
        그 동의 `실거래 요약 & 추이`(②: 월별 84㎡ 중위가·거래량, 표본이 얇으면 최근 실거래 목록)를 붙이고,
        그 아래는 `{구·군} 전체 기준` 구분선을 두어 기존 구 단위 카드(②③④)와 섞이지 않게 했다.
     ④ 기존 v432의 단지 검색바·주요 생활권 칩(서금사5구역 인근·서면·센텀·광안·연산)·법정동 칩은 그대로 살아 있고,
        이 화면의 상태(구·군·동)와 서로 맞춰진다.
   ─ v455: 시트 그리드에서 이미 선택된 구·군 / 읍·면·동을 한 번 더 누르면 선택이 취소된다(토글).
        · 구·군 재탭 → 구·군·동 선택 비움, 시트는 부산 전체(1단계)로 복귀
        · 읍/면/동 재탭 → 동 선택 비움, 그 구·군 전체(전체 버튼 선택)로 복귀
   ─ 원칙: 확인되지 않은 값은 넣지 않는다. 표본이 얇으면 추이를 그리지 않고 실제 거래만 보여 준다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v433reg) return;
  window.__sg5v433reg = 1;

  var D = document, W = window;
  function $(id) { return D.getElementById(id); }
  function safe(tag, fn) { try { return fn(); } catch (e) { try { console.warn('[v433]', tag, e && e.message); } catch (e2) {} } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function nfmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function sgn(n) { return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(1); }
  function eok(v) { return (Math.round(v * 100) / 100).toFixed(2).replace(/\.?0+$/, '') + '억'; }
  function eok2(v) { return (Math.round(v * 100) / 100).toFixed(2) + '억'; }
  function median(a) {
    if (!a || !a.length) return null;
    var b = a.slice().sort(function (x, y) { return x - y; }), m = Math.floor(b.length / 2);
    return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  var GU16 = ['강서구', '금정구', '기장군', '남구', '동구', '동래구', '부산진구', '북구', '사상구', '사하구', '서구', '수영구', '연제구', '영도구', '중구', '해운대구'];
  var GU_CODE = { '강서구': 'gangseo', '금정구': 'geumjeong', '기장군': 'gijang', '남구': 'nam', '동구': 'dong', '동래구': 'dongnae', '부산진구': 'busanjin', '북구': 'buk', '사상구': 'sasang', '사하구': 'saha', '서구': 'seo', '수영구': 'suyeong', '연제구': 'yeonje', '영도구': 'yeongdo', '중구': 'jung', '해운대구': 'haeundae' };
  var MONTHS = ['202601', '202602', '202603', '202604', '202605', '202606', '202607', '202608', '202609', '202610', '202611'];
  var BLUE = '#0071E3';              /* CTA — iOS 블루(#007AFF) 계열에서 AA 4.5:1 이 나오는 값 */

  var MY = { gu: '', dong: '', zone: '' };   /* 지금 화면이 보고 있는 지역 */
  var MYDTX = 10;                            /* 동 최근 실거래 표시 건수(더보기로 50건씩) */
  var SH = { step: 1, gu: '', dong: '' };    /* 시트에서 고르는 중인 지역 */
  var SIG = '';                              /* 마지막으로 반영한 상태 서명 */
  var TMR = 0, RTMR = 0, LASTSYNC = 0;

  function st() { return W.sg5MarketData && W.sg5MarketData.state ? W.sg5MarketData.state : null; }
  function apt() { return W.sg5AptDetail || null; }
  function isDark() { return (D.documentElement.getAttribute('data-theme') || '') === 'dark'; }

  /* ── 스타일 ─────────────────────────────────────────────────────────── */
  function style() {
    if ($('sg5v433Style')) return;
    var css = [
      /* 2단 전환 바 — 시도별 | 시군구별 */
      '#sg5MarketDataAnalysis .mda-modebar{display:grid;grid-template-columns:1fr 1fr;gap:3px;margin-top:9px;background:var(--mda-soft);border-radius:13px;padding:3px;}',
      '#sg5MarketDataAnalysis .mda-modebar[hidden]{display:none!important;}',
      '#sg5MarketDataAnalysis .mda-modebar button{min-height:42px;border:0;border-radius:10px;background:transparent;color:var(--mda-ink2);font-family:inherit;font-size:13.5px;font-weight:800;letter-spacing:-.03em;line-height:1.12;cursor:pointer;padding:4px 6px;transition:background .22s cubic-bezier(.32,.72,0,1),color .2s,box-shadow .2s;}',
      '#sg5MarketDataAnalysis .mda-modebar button.on{background:' + BLUE + '!important;color:#fff!important;box-shadow:0 2px 8px rgba(0,90,200,.28);}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .mda-modebar button.on{background:#0A84FF!important;color:#04121F!important;box-shadow:0 2px 8px rgba(0,0,0,.5);}',
      '#sg5MarketDataAnalysis .mda-modebar button:focus-visible{outline:2px solid var(--mda-blue);outline-offset:2px;}',
      /* 상단 브레드크럼 (지역 드롭다운 대체) */
      '#sg5MarketDataAnalysis #mdaRegionBtn{display:none!important;}',
      /* v433 — 구·군 바로가기 칩은 브레드크럼·3단계 시트와 같은 일을 해서 감춘다(중복 제거) */
      '#sg5MarketDataAnalysis #mdaRegRow .mda-quick{display:none!important;}',
      '#sg5MarketDataAnalysis .mda-bcrow{flex:1 0 100%;display:flex;align-items:center;gap:6px;flex-wrap:wrap;}',
      '#sg5MarketDataAnalysis .mda-bcbtn{display:inline-flex;align-items:center;gap:5px;min-height:44px;padding:0 12px;border-radius:13px;border:1.5px solid var(--mda-line);background:var(--mda-card);color:var(--mda-ink);font-family:inherit;font-weight:800;font-size:14.5px;letter-spacing:-.02em;line-height:1;cursor:pointer;transition:transform .16s ease,border-color .18s,background .18s;}',
      '#sg5MarketDataAnalysis .mda-bcbtn.cur{border-color:var(--mda-blue);background:rgba(0,122,255,.09);color:var(--mda-blue2);}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .mda-bcbtn.cur{background:rgba(10,132,255,.18);color:#7DC0FF;}',
      '#sg5MarketDataAnalysis .mda-bcbtn:active{transform:scale(.97);}',
      '#sg5MarketDataAnalysis .mda-bcbtn i{font-style:normal;font-size:10px;opacity:.8;}',
      '#sg5MarketDataAnalysis .mda-bcbtn.ph{color:var(--mda-ink2);font-weight:700;border-style:dashed;}',
      '#sg5MarketDataAnalysis .mda-bcsep{color:var(--mda-ink2);font-size:13px;font-weight:800;opacity:.55;}',
      /* 시트 — 3단계 브레드크럼 */
      '#mdaSheet.v433 .mda-sh{display:flex;flex-direction:column;overflow:hidden;max-height:86vh;padding-bottom:calc(16px + env(safe-area-inset-bottom,0px));}',
      '#mdaSheet .mda-bc3{display:grid;grid-template-columns:1fr 12px 1fr 12px 1fr;align-items:center;gap:5px;margin:2px 0 8px;flex:0 0 auto;}',
      '#mdaSheet .mda-bc3 button{min-height:48px;padding:0 6px;border-radius:13px;border:1.5px solid rgba(60,60,67,.16);background:#fff;color:#1D1D1F;font-family:inherit;font-size:14.5px;font-weight:800;letter-spacing:-.03em;line-height:1.1;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;transition:border-color .18s,background .18s,color .18s;}',
      '#mdaSheet .mda-bc3 button.on{border-color:' + BLUE + ';background:rgba(0,113,227,.08);color:#0051B3;}',
      '#mdaSheet .mda-bc3 button.ph{color:#6E6E73;font-weight:700;}',
      '#mdaSheet .mda-bc3 button.ph.on{color:#0051B3;}',
      '#mdaSheet .mda-bc3 i{font-style:normal;text-align:center;color:#C7C7CC;font-size:13px;font-weight:800;}',
      ':root[data-theme="dark"] #mdaSheet .mda-bc3 button{background:#2C2C2E;border-color:rgba(255,255,255,.12);color:#F5F5F7;}',
      ':root[data-theme="dark"] #mdaSheet .mda-bc3 button.on{background:rgba(10,132,255,.22);border-color:#0A84FF;color:#7DC0FF;}',
      ':root[data-theme="dark"] #mdaSheet .mda-bc3 button.ph{color:#A1A1A6;}',
      ':root[data-theme="dark"] #mdaSheet .mda-bc3 button.ph.on{color:#7DC0FF;}',
      ':root[data-theme="dark"] #mdaSheet .mda-bc3 i{color:#48484A;}',
      /* 시트 — 3열 그리드 */
      '#mdaSheet .mda-bcgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;align-content:start;overflow:auto;-webkit-overflow-scrolling:touch;flex:1 1 auto;min-height:0;padding:1px 1px 4px;margin-top:2px;}',
      '#mdaSheet .mda-bcgrid::-webkit-scrollbar{width:0;height:0;}',
      '#mdaSheet .mda-bcgrid button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-height:50px;padding:4px 5px;border-radius:13px;border:1px solid rgba(60,60,67,.16);background:#fff;color:#1D1D1F;font-family:inherit;font-size:14.5px;font-weight:700;letter-spacing:-.02em;line-height:1.15;cursor:pointer;text-align:center;overflow:hidden;word-break:keep-all;transition:transform .14s,border-color .16s,background .16s;}',
      '#mdaSheet .mda-bcgrid button:active{transform:scale(.97);}',
      '#mdaSheet .mda-bcgrid button.on{background:rgba(0,113,227,.09);border-color:' + BLUE + ';color:#0051B3;font-weight:800;}',
      '#mdaSheet .mda-bcgrid button.wide{grid-column:1 / -1;align-items:flex-start;padding:0 16px;min-height:60px;}',
      '#mdaSheet .mda-bcgrid button small{font-size:10.5px;font-weight:700;color:#6E6E73;letter-spacing:-.01em;}',
      '#mdaSheet .mda-bcgrid button.on small{color:#3C7DC4;}',
      ':root[data-theme="dark"] #mdaSheet .mda-bcgrid button{background:#2C2C2E;border-color:rgba(255,255,255,.12);color:#F5F5F7;}',
      ':root[data-theme="dark"] #mdaSheet .mda-bcgrid button.on{background:rgba(10,132,255,.22);border-color:#0A84FF;color:#7DC0FF;}',
      ':root[data-theme="dark"] #mdaSheet .mda-bcgrid button small{color:#A1A1A6;}',
      ':root[data-theme="dark"] #mdaSheet .mda-bcgrid button.on small{color:#9CC9FF;}',
      '#mdaSheet .mda-bchint{grid-column:1 / -1;margin:10px 2px;color:#6E6E73;font-size:12.5px;font-weight:600;line-height:1.55;}',
      ':root[data-theme="dark"] #mdaSheet .mda-bchint{color:#A1A1A6;}',
      /* 시트 — 지역 조회 CTA */
      '#mdaSheet .mda-bccta{flex:0 0 auto;width:100%;min-height:52px;margin-top:10px;border:0;border-radius:14px;background:' + BLUE + '!important;color:#fff!important;font-family:inherit;font-size:16.5px;font-weight:800;letter-spacing:-.02em;cursor:pointer;transition:transform .16s ease,background .18s;}',
      '#mdaSheet .mda-bccta:active{transform:scale(.985);}',
      '#mdaSheet .mda-bccta[disabled]{opacity:.45;cursor:default;}',
      ':root[data-theme="dark"] #mdaSheet .mda-bccta{background:#0A84FF!important;color:#04121F!important;}',
      /* 동 추이 카드 */
      '#sg5MarketDataAnalysis .mda-scope{display:flex;align-items:center;gap:10px;margin:15px 2px 0;color:var(--mda-ink2);font-size:11.5px;font-weight:800;letter-spacing:-.01em;}',
      '#sg5MarketDataAnalysis .mda-scope::before,#sg5MarketDataAnalysis .mda-scope::after{content:"";flex:1 1 auto;height:1px;background:var(--mda-line);}',
      '#sg5MarketDataAnalysis .mda-scope button{flex:0 0 auto;display:inline-flex;align-items:center;gap:4px;min-height:36px;padding:0 11px;border-radius:999px;border:1px solid var(--mda-line);background:var(--mda-card);color:var(--mda-ink2);font-family:inherit;font-size:11.5px;font-weight:800;letter-spacing:-.01em;cursor:pointer;}',
      '#sg5MarketDataAnalysis .mda-scope button:active{background:rgba(0,122,255,.10);color:var(--mda-blue2);}',
      '#sg5MarketDataAnalysis .mda-scope button b{font-size:11px;opacity:.7;}',
      ':root[data-theme="dark"] #sg5MarketDataAnalysis .mda-scope button:active{background:rgba(10,132,255,.2);color:#7DC0FF;}',
      '#sg5MarketDataAnalysis .mda-dtxlist{display:grid;gap:6px;margin-top:8px;}',
      '#sg5MarketDataAnalysis .mda-dtx{display:flex;align-items:center;gap:8px;min-height:52px;padding:8px 10px;border-radius:13px;border:1px solid var(--mda-line);background:var(--mda-card);}',
      '#sg5MarketDataAnalysis .mda-dtx-i{flex:1 1 auto;min-width:0;}',
      '#sg5MarketDataAnalysis .mda-dtx-i b{display:block;font-size:13px;font-weight:800;color:var(--mda-ink);letter-spacing:-.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '#sg5MarketDataAnalysis .mda-dtx-i small{display:block;margin-top:2px;font-size:11px;font-weight:700;color:var(--mda-ink2);}',
      '#sg5MarketDataAnalysis .mda-dtx-p{flex:0 0 auto;text-align:right;font-variant-numeric:tabular-nums;}',
      '#sg5MarketDataAnalysis .mda-dtx-p b{display:block;font-size:13.5px;font-weight:800;color:var(--mda-ink);letter-spacing:-.03em;}',
      '#sg5MarketDataAnalysis .mda-dtx-p em{display:block;margin-top:1px;font-style:normal;font-size:10.5px;font-weight:700;color:var(--mda-ink2);}',
      '#sg5MarketDataAnalysis .mda-dtxmore{display:flex;align-items:center;justify-content:center;width:100%;min-height:44px;margin-top:8px;border-radius:12px;border:1px solid var(--mda-line);background:var(--mda-soft);color:var(--mda-ink);font-family:inherit;font-weight:800;font-size:12.5px;cursor:pointer;}',
      '#sg5MarketDataAnalysis .mda-bts{display:flex;flex-wrap:wrap;gap:5px;margin-top:9px;}',
      '#sg5MarketDataAnalysis .mda-bts span{display:inline-flex;align-items:center;gap:4px;padding:5px 9px;border-radius:9px;background:var(--mda-soft);color:var(--mda-ink2);font-size:11px;font-weight:800;letter-spacing:-.01em;}',
      '@media(max-width:360px){#sg5MarketDataAnalysis .mda-modebar button{font-size:12.5px;}#mdaSheet .mda-bcgrid button{font-size:13.5px;}}',
      '@media(prefers-reduced-motion:reduce){#mdaSheet .mda-bcgrid button,#mdaSheet .mda-bccta,#sg5MarketDataAnalysis .mda-modebar button{transition:none;}}'
    ].join('');
    var el = D.createElement('style');
    el.id = 'sg5v433Style';
    el.textContent = css;
    (D.head || D.documentElement).appendChild(el);
  }

  /* ── 상단: 2단 전환 바 + 브레드크럼 ─────────────────────────────────── */
  function dedupeTop(top, sel) {
    var list = top.querySelectorAll(sel);
    for (var i = list.length - 1; i >= 1; i--) if (list[i].parentNode) list[i].parentNode.removeChild(list[i]);
    return list[0] || null;
  }
  function ensureTop() {
    var top = D.querySelector('#sg5MarketDataAnalysis .mda-top');
    if (!top) return null;
    /* v525 — v432 와 같은 이유로 기준을 top 안으로 잡는다(떼어 둔 조각에서도 중복이 생기지 않게) */
    var bar = dedupeTop(top, '.mda-modebar');
    if (bar) bar.id = 'mdaModeBar';
    if (!bar) {
      bar = D.createElement('div');
      bar.className = 'mda-modebar';
      bar.id = 'mdaModeBar';
      bar.setAttribute('role', 'group');
      bar.setAttribute('aria-label', '시황 분석 단계');
      bar.innerHTML = '<button type="button" data-mda-mode="sido" aria-pressed="true">시도별 시황분석</button>'
        + '<button type="button" data-mda-mode="gugu" aria-pressed="false">시군구별 시황분석</button>';
      var seg = top.querySelector('#mdaSeg');
      var srch = top.querySelector('#mdaSearchWrap');
      if (seg && seg.parentNode === top) top.insertBefore(bar, seg.nextSibling);
      else top.insertBefore(bar, srch && srch.parentNode === top ? srch : top.firstChild);
    } else {
      /* 다른 모듈이 위쪽 요소를 다시 그려도 `지역분석 | 경제지표` 바로 아래 자리를 지킨다 */
      var seg2 = top.querySelector('#mdaSeg');
      if (seg2 && seg2.parentNode === top && bar.previousElementSibling !== seg2) top.insertBefore(bar, seg2.nextSibling);
    }
    var reg = top.querySelector('#mdaRegRow');
    var row = reg ? dedupeTop(reg, '.mda-bcrow') : null;
    if (row) row.id = 'mdaBcRow';
    if (reg && !row) {
      row = D.createElement('div');
      row.className = 'mda-bcrow';
      row.id = 'mdaBcRow';
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', '지역 선택 단계');
      row.innerHTML = '<button type="button" class="mda-bcbtn" data-bc-open="1">부산<i>▾</i></button>'
        + '<span class="mda-bcsep" data-bc-sep="2" hidden>›</span>'
        + '<button type="button" class="mda-bcbtn" data-bc-open="2" hidden>구·군<i>▾</i></button>'
        + '<span class="mda-bcsep" data-bc-sep="3" hidden>›</span>'
        + '<button type="button" class="mda-bcbtn" data-bc-open="3" hidden>읍/면/동<i>▾</i></button>';
      reg.insertBefore(row, reg.firstChild);
    }
    return top;
  }

  function readState() {
    var s = st(), a = apt();
    if (!s) return null;
    var gu = (s.region && s.region !== '부산 전체') ? s.region : '';
    var dong = '', zone = '';
    var d = a && a.dong;
    if (gu && d && d.gu === gu) {
      if (d.zone && d.zone.gu === gu) zone = d.zone.label;
      else if (d.dong && d.dong !== '전체') dong = d.dong;
    }
    return { tab: s.tab, gu: gu, dong: dong, zone: zone };
  }

  function syncUI(force) {
    var top = ensureTop(); if (!top) return;
    var r = readState(); if (!r) return;
    MY.gu = r.gu; MY.dong = r.dong; MY.zone = r.zone;

    var sig = r.tab + '|' + r.gu + '|' + r.dong + '|' + r.zone;
    var bar = top.querySelector('.mda-modebar');
    if (bar) {
      bar.hidden = r.tab === 'econ';
      var bs = bar.querySelectorAll('button');
      var mode = r.gu ? 'gugu' : 'sido';
      for (var i = 0; i < bs.length; i++) {
        var on = bs[i].getAttribute('data-mda-mode') === mode;
        bs[i].classList.toggle('on', on);
        bs[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    }
    var row = top.querySelector('.mda-bcrow');
    if (row) {
      var b1 = row.querySelector('[data-bc-open="1"]');
      var b2 = row.querySelector('[data-bc-open="2"]');
      var b3 = row.querySelector('[data-bc-open="3"]');
      var s2 = row.querySelector('[data-bc-sep="2"]');
      var s3 = row.querySelector('[data-bc-sep="3"]');
      if (b1) { b1.classList.toggle('cur', !r.gu); b1.setAttribute('aria-label', r.gu ? '부산 — 맨 위 단계로' : '부산 전체 — 지역 선택'); }
      var show2 = !!r.gu;
      if (s2) s2.hidden = !show2;
      if (b2) {
        b2.hidden = !show2;
        b2.innerHTML = esc(r.gu || '구·군') + '<i>▾</i>';
        b2.classList.toggle('cur', show2 && !r.dong && !r.zone);
        b2.classList.remove('ph');
        b2.setAttribute('aria-label', r.gu + ' — 구·군 선택');
      }
      var label3 = r.zone || r.dong || '';
      if (s3) s3.hidden = !show2;
      if (b3) {
        b3.hidden = !show2;
        if (label3) {
          b3.innerHTML = esc(label3) + '<i>▾</i>';
          b3.classList.remove('ph');
          b3.classList.toggle('cur', true);
          b3.setAttribute('aria-label', label3 + ' — 읍/면/동 선택');
        } else {
          b3.innerHTML = '읍/면/동<i>▾</i>';
          b3.classList.add('ph');
          b3.classList.remove('cur');
          b3.setAttribute('aria-label', '읍/면/동 선택');
        }
      }
    }
    if (!force && sig === SIG) { ensureTrend(); return; }
    SIG = sig;
    ensureTrend();
  }

  /* ── 3단계 지역 선택 시트 ───────────────────────────────────────────── */
  function ensureSheet() {
    var el = $('mdaSheet');
    if (el && el.getAttribute('data-v') === '433') return el;
    if (el && el.parentNode) el.parentNode.removeChild(el);   /* v430 기본 시트를 3단계 시트로 교체 */
    el = D.createElement('div');
    el.id = 'mdaSheet';
    el.className = 'v433';
    el.setAttribute('data-v', '433');
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', '지역 선택');
    el.innerHTML = '<div class="mda-sh-bd" data-bc-close data-mda-sheet-close></div>'
      + '<div class="mda-sh">'
      + '<div class="mda-grab" aria-hidden="true"></div>'
      + '<div class="mda-sh-h"><b>지역 선택</b><button type="button" class="mda-sh-x" data-bc-close data-mda-sheet-close aria-label="닫기">✕</button></div>'
      + '<div class="mda-bc3" role="group" aria-label="지역 단계">'
      + '<button type="button" data-bc-step="1" class="on">부산</button><i aria-hidden="true">›</i>'
      + '<button type="button" data-bc-step="2" class="ph">구·군</button><i aria-hidden="true">›</i>'
      + '<button type="button" data-bc-step="3" class="ph">읍/면/동</button>'
      + '</div>'
      + '<div class="mda-bcgrid" id="bcGrid" role="group" aria-label="지역 목록"></div>'
      + '<button type="button" class="mda-bccta" id="bcCta">지역 조회</button>'
      + '</div>';
    D.body.appendChild(el);
    return el;
  }

  function dongsOf(gu) {
    var a = apt();
    if (!a || !a.dongs) return null;
    if (!a.index || !a.index()) return null;
    return a.dongs(gu);
  }

  function renderSheet() {
    var el = ensureSheet();
    if (!el) return;
    var b1 = el.querySelector('[data-bc-step="1"]');
    var b2 = el.querySelector('[data-bc-step="2"]');
    var b3 = el.querySelector('[data-bc-step="3"]');
    var grid = $('bcGrid');
    if (!b1 || !grid) return;
    b1.classList.toggle('on', SH.step === 1);
    b2.classList.toggle('on', SH.step === 2);
    b3.classList.toggle('on', SH.step === 3);
    b1.setAttribute('aria-pressed', SH.step === 1 ? 'true' : 'false');
    b2.setAttribute('aria-pressed', SH.step === 2 ? 'true' : 'false');
    b3.setAttribute('aria-pressed', SH.step === 3 ? 'true' : 'false');
    b2.textContent = SH.gu || '구·군';
    b2.classList.toggle('ph', !SH.gu);
    b3.textContent = SH.dong || '읍/면/동';
    b3.classList.toggle('ph', !SH.dong);
    b3.disabled = !SH.gu;

    var h = '';
    if (SH.step === 1) {
      h += '<button type="button" class="wide' + (!SH.gu ? ' on' : '') + '" data-bc-sido>부산<small>16개 구·군 전체 시황</small></button>';
    } else if (SH.step === 2) {
      GU16.forEach(function (g) {
        h += '<button type="button" data-bc-gu="' + esc(g) + '"' + (SH.gu === g ? ' class="on"' : '') + '>' + esc(g) + '</button>';
      });
    } else if (!SH.gu) {
      h = '<p class="mda-bchint">먼저 구·군을 고르면 그 구의 법정동 목록이 나옵니다.</p>';
    } else {
      var ds = dongsOf(SH.gu);
      if (ds === null) {
        h = '<p class="mda-bchint">법정동 목록을 불러오는 중입니다…</p>';
        var a = apt();
        if (a && a.loadIndex) a.loadIndex().then(function () { if ($('mdaSheet') && $('mdaSheet').classList.contains('open')) renderSheet(); });
      } else if (!ds.length) {
        h = '<p class="mda-bchint">' + esc(SH.gu) + '에서 실거래가 확인된 법정동이 없습니다. 구 전체로 조회해 주세요.</p>';
      } else {
        h += '<button type="button" data-bc-dong=""' + (!SH.dong ? ' class="on"' : '') + '>전체<small>' + esc(SH.gu) + '</small></button>';
        ds.forEach(function (d) {
          h += '<button type="button" data-bc-dong="' + esc(d) + '"' + (SH.dong === d ? ' class="on"' : '') + '>' + esc(d) + '</button>';
        });
      }
    }
    grid.innerHTML = h;
    var cta = $('bcCta');
    if (cta) cta.disabled = false;
    if (SH.step === 3 && grid.firstElementChild && grid.firstElementChild.getAttribute('data-bc-dong') === '' && !SH.dong) grid.scrollTop = 0;
  }

  function openSheet(step) {
    var el = ensureSheet();
    if (!el) return;
    var r = readState() || { gu: '', dong: '', zone: '' };
    SH.gu = r.gu; SH.dong = r.dong;
    SH.step = step || (r.dong ? 3 : (r.gu ? 2 : 1));
    if (SH.step === 3 && !SH.gu) SH.step = 2;
    renderSheet();
    el.classList.add('open');
    D.body.classList.add('sg5-modal-open');
    var s = st(); if (s) s.sheetOpen = true;
    var on = el.querySelector('.mda-bcgrid button.on');
    if (on && on.scrollIntoView) safe('sheetScroll', function () { on.scrollIntoView({ block: 'nearest' }); });
  }

  function closeSheet() {
    var el = $('mdaSheet');
    if (el) el.classList.remove('open');
    var s = st(); if (s) s.sheetOpen = false;
    var ap = $('mdaAptSheet');
    if (!ap || !ap.classList.contains('open')) D.body.classList.remove('sg5-modal-open');
  }

  function openSheetWithGu(gu) {
    openSheet(2);
    SH.gu = gu || ''; SH.dong = '';
    renderSheet();
  }

  /* ── 지역 확정 ──────────────────────────────────────────────────────── */
  function applyRegion(gu, dong) {
    MYDTX = 10;
    var a = apt();
    if (a && a.dong) { a.dong.gu = gu || ''; a.dong.dong = dong || '전체'; a.dong.zone = null; }
    closeSheet();
    var s = st();
    if (s) { s.region = gu || '부산 전체'; s.pick = null; s.expanded = false; }
    if (W.sg5MarketData && W.sg5MarketData.paint) W.sg5MarketData.paint();
    else if (W.sg5MarketData && W.sg5MarketData.setRegion) W.sg5MarketData.setRegion(gu || '부산 전체');
    var a2 = apt();
    if (a2 && a2.refresh) safe('aptRefresh', a2.refresh);
    SIG = '';
    syncUI(true);
    /* 시트 안에서 조회했으면 초점을 새 브레드크럼으로 돌려 준다(사라진 버튼에 초점이 남지 않게) */
    safe('focusBack', function () {
      var ae = D.activeElement;
      if (!ae || !ae.closest || !ae.closest('#mdaSheet')) return;
      var row = $('mdaBcRow'); if (!row) return;
      var fb = row.querySelector('[data-bc-open="3"]:not([hidden])') || row.querySelector('[data-bc-open="1"]');
      if (fb && fb.focus) fb.focus({ preventScroll: true });
    });
    setTimeout(function () {
      safe('scrollTop', function () {
        var sec = $('sg5MarketDataAnalysis');
        if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }, 40);
  }

  /* ── 동 실거래 요약 & 추이 ──────────────────────────────────────────── */
  var GSEQ = 0, CH = {}, ACT = null, HTMR = 0, TRENDW = 0;

  function chartW() {
    var h = $('sg5MarketDataBody');
    var w = h ? h.clientWidth : 0;
    return Math.max(250, Math.round((w > 200 ? w : 344) - 32));
  }

  function chartBox(id, inner, H, label) {
    return '<div class="mda-chart" data-v433-chart="' + id + '" style="height:' + H + 'px;--mda-accent:var(--mda-blue);" role="img" tabindex="0" aria-label="' + esc(label) + '">'
      + '<svg viewBox="0 0 ' + CW + ' ' + H + '" width="100%" height="' + H + '" preserveAspectRatio="none" aria-hidden="true" focusable="false">' + inner + '</svg>'
      + '<div class="mda-rule"></div><div class="mda-dot"></div><div class="mda-tip"><b></b><i></i></div></div>';
  }
  var CW = 316;

  function smoothPath(pts, top, bottom) {
    if (!pts.length) return '';
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2, t = 0.17;
      var y1 = clamp(p1[1] + (p2[1] - p0[1]) * t, top, bottom);
      var y2 = clamp(p2[1] - (p3[1] - p1[1]) * t, top, bottom);
      d += 'C' + (p1[0] + (p2[0] - p0[0]) * t).toFixed(1) + ' ' + y1.toFixed(1) + ' '
        + (p2[0] - (p3[0] - p1[0]) * t).toFixed(1) + ' ' + y2.toFixed(1) + ' '
        + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d;
  }

  function lineChart(o) {
    var id = o.id, vals = o.vals, labels = o.labels, n = vals.length;
    if (!n) return '<p class="mda-note">표본이 적어 추이를 그리지 않습니다.</p>';
    var H = o.h || 186, Wd = CW, L = 34, R = 12, T = 24, B = 22;
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals);
    var span = (mx - mn) || Math.max(0.3, mx * 0.06);
    mn -= span * 0.26; mx += span * 0.26;
    function X(i) { return L + (n === 1 ? 0.5 : i / (n - 1)) * (Wd - L - R); }
    function Y(v) { return T + (1 - (v - mn) / ((mx - mn) || 1)) * (H - T - B); }
    var pts = [], i;
    for (i = 0; i < n; i++) pts.push([X(i), Y(vals[i])]);
    var gid = 'v433g' + (++GSEQ);
    var col = o.color || '#0071E3';
    var s = '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0" stop-color="' + col + '" stop-opacity=".30"/><stop offset="1" stop-color="' + col + '" stop-opacity="0"/></linearGradient></defs>';
    for (var t = 0; t <= 3; t++) {
      var v = mn + (mx - mn) * t / 3, yy = Y(v);
      s += '<line x1="' + L + '" x2="' + (Wd - R) + '" y1="' + yy.toFixed(1) + '" y2="' + yy.toFixed(1) + '" stroke="var(--mda-grid)" stroke-width="1" stroke-dasharray="2 4"/>';
      s += '<text x="' + (L - 6) + '" y="' + (yy + 3.5).toFixed(1) + '" text-anchor="end" font-size="10" font-weight="600" fill="var(--mda-axis)">' + esc(o.fmtY ? o.fmtY(v) : v.toFixed(1)) + '</text>';
    }
    var dl = smoothPath(pts, T, H - B);
    s += '<path d="' + dl + ' L' + pts[n - 1][0].toFixed(1) + ' ' + (H - B) + ' L' + pts[0][0].toFixed(1) + ' ' + (H - B) + ' Z" fill="url(#' + gid + ')"/>';
    s += '<path d="' + dl + '" fill="none" stroke="' + col + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>';
    for (i = 0; i < n; i++) {
      s += '<circle cx="' + pts[i][0].toFixed(1) + '" cy="' + pts[i][1].toFixed(1) + '" r="2.5" fill="' + col + '" stroke="var(--mda-card)" stroke-width="1.2"/>';
    }
    var lp = pts[n - 1];
    s += '<circle cx="' + lp[0].toFixed(1) + '" cy="' + lp[1].toFixed(1) + '" r="9" fill="' + col + '" opacity=".18"/>';
    s += '<circle cx="' + lp[0].toFixed(1) + '" cy="' + lp[1].toFixed(1) + '" r="4.4" fill="' + col + '" stroke="var(--mda-card)" stroke-width="2"/>';
    if (o.capsule) {
      var cw = o.capsule.length * 7.4 + 18, cx = lp[0] - cw - 10, cy = lp[1] - 11;
      if (cx < L) cx = L + 2;
      if (cy < 2) cy = lp[1] + 12;
      if (cx + cw > Wd - 2) cx = Wd - 2 - cw;
      s += '<rect x="' + cx.toFixed(1) + '" y="' + cy.toFixed(1) + '" rx="11" ry="11" width="' + cw.toFixed(1) + '" height="22" fill="' + col + '"/>';
      s += '<text x="' + (cx + cw / 2).toFixed(1) + '" y="' + (cy + 15).toFixed(1) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff" style="font-variant-numeric:tabular-nums">' + esc(o.capsule) + '</text>';
    }
    var keep = [], lastX = 1e9, k;
    for (i = 0; i < n; i++) if (i % (o.xevery || 1) === 0 || i === n - 1) keep.push(i);
    for (k = keep.length - 1; k >= 0; k--) {
      var lx = X(keep[k]);
      if (k === keep.length - 1 || lastX - lx >= 26) {
        s += '<text x="' + lx.toFixed(1) + '" y="' + (H - 5) + '" text-anchor="middle" font-size="10" font-weight="600" fill="var(--mda-axis)">' + esc(labels[keep[k]]) + '</text>';
        lastX = lx;
      }
    }
    var items = [];
    for (i = 0; i < n; i++) items.push({ html: o.tipHTML ? o.tipHTML(i) : ('<b>' + esc(o.fmtTip ? o.fmtTip(vals[i]) : vals[i]) + '</b><i>' + esc(labels[i]) + '</i>') });
    CH[id] = { xs: pts.map(function (p) { return p[0]; }), ys: pts.map(function (p) { return p[1]; }), items: items, w: Wd };
    var aria = o.aria || (labels[0] + '~' + labels[n - 1] + ' 값 ' + vals.map(function (x) { return o.fmtTip ? o.fmtTip(x) : x; }).join(', '));
    return chartBox(id, s, H, aria);
  }

  function barChart(o) {
    var id = o.id, vals = o.vals, labels = o.labels, n = vals.length;
    if (!n) return '';
    var H = o.h || 140, Wd = CW, L = 30, R = 10, T = 18, B = 20;
    var mx = Math.max.apply(null, vals) || 1;
    var inner = '';
    var tickN = mx >= 4 ? 2 : 1;
    for (var t = 0; t <= tickN; t++) {
      var v = mx * t / tickN, yy = T + (1 - t / tickN) * (H - T - B);
      inner += '<line x1="' + L + '" x2="' + (Wd - R) + '" y1="' + yy.toFixed(1) + '" y2="' + yy.toFixed(1) + '" stroke="var(--mda-grid)" stroke-width="1" stroke-dasharray="2 4"/>';
      inner += '<text x="' + (L - 6) + '" y="' + (yy + 3.5).toFixed(1) + '" text-anchor="end" font-size="10" font-weight="600" fill="var(--mda-axis)">' + esc(tickN === 2 ? nfmt(v) : (v !== Math.round(v) ? v.toFixed(1) : nfmt(v))) + '</text>';
    }
    var bw = (Wd - L - R) / n, col = o.color || 'var(--mda-indigo)';
    var xs = [], ys = [], items = [];
    for (var i = 0; i < n; i++) {
      var hh = Math.max(2, (vals[i] / mx) * (H - T - B)), bx = L + i * bw + bw * 0.18, bwd = bw * 0.64, by = H - B - hh;
      inner += '<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + bwd.toFixed(1) + '" height="' + hh.toFixed(1) + '" rx="' + Math.min(4, bwd / 2).toFixed(1) + '" fill="' + col + '"/>';
      if (i % (o.xevery || 2) === 0 || i === n - 1) inner += '<text x="' + (bx + bwd / 2).toFixed(1) + '" y="' + (H - 5) + '" text-anchor="middle" font-size="10" font-weight="600" fill="var(--mda-axis)">' + esc(labels[i]) + '</text>';
      xs.push(bx + bwd / 2); ys.push(by);
      items.push({ html: '<b>' + nfmt(vals[i]) + '건</b><i>2026.' + (o.full[i] || '') + '</i>' });
    }
    CH[id] = { xs: xs, ys: ys, items: items, w: Wd };
    return chartBox(id, inner, H, o.aria || '월별 거래 건수');
  }

  function showTip(id, idx) {
    var s = CH[id]; if (!s) return;
    var box = D.querySelector('[data-v433-chart="' + id + '"]'); if (!box) return;
    var rule = box.querySelector('.mda-rule'), dot = box.querySelector('.mda-dot'), tip = box.querySelector('.mda-tip');
    if (!rule || !dot || !tip) return;
    var scale = (box.clientWidth || s.w) / s.w;
    var left = s.xs[idx] * scale, top = s.ys[idx];
    rule.style.left = left + 'px'; rule.style.opacity = '1';
    dot.style.left = left + 'px'; dot.style.top = top + 'px'; dot.style.opacity = '1';
    tip.innerHTML = s.items[idx].html;
    var tw = tip.offsetWidth || 120;
    var tl = clamp(left, tw / 2 + 1, Math.max(tw / 2 + 1, box.clientWidth - tw / 2 - 1));
    tip.style.left = tl + 'px';
    var below = top < 54;
    tip.classList.toggle('below', below);
    tip.style.top = (below ? top + 16 : top - 12) + 'px';
    tip.style.opacity = '1';
    ACT = id;
  }
  function hideTip() {
    if (!ACT) return;
    var box = D.querySelector('[data-v433-chart="' + ACT + '"]');
    if (box) ['mda-rule', 'mda-dot', 'mda-tip'].forEach(function (c) { var e = box.querySelector('.' + c); if (e) e.style.opacity = '0'; });
    ACT = null;
  }
  function scrub(box, clientX) {
    var id = box.getAttribute('data-v433-chart'), s = CH[id];
    if (!s) return;
    var rect = box.getBoundingClientRect();
    var x = (clientX - rect.left) * (s.w / (rect.width || 1));
    var best = 1e9, bi = 0;
    for (var k = 0; k < s.xs.length; k++) { var d = Math.abs(s.xs[k] - x); if (d < best) { best = d; bi = k; } }
    showTip(id, bi);
  }

  function trendHtml(gu, dong) {
    var a = apt();
    if (!a || !a.loadGu) return Promise.resolve('');
    var code = GU_CODE[gu];
    if (!code) return Promise.resolve('');
    return a.loadGu(code).then(function (g) {
      var list = [];
      Object.keys(g.apts || {}).forEach(function (id) { var x = g.apts[id]; if (x && x.d === dong) list.push(x); });
      if (!list.length) return '<section class="mda-card" id="mdaDongTrend" aria-label="' + esc(dong) + ' 실거래"><div class="mda-h"><div class="mda-h-t"><h3>동 실거래 요약 &amp; 추이</h3><p>' + esc(dong) + '</p></div></div><p class="mda-note">이 동에서 확인된 단지가 없습니다.</p></section>';

      var vol = {}, m84 = {}, j84 = [], all = [];
      list.forEach(function (x) {
        (x.s || []).forEach(function (r) {
          var ym = String(r[0]).slice(0, 7).replace('-', '');
          if (MONTHS.indexOf(ym) < 0) return;
          vol[ym] = (vol[ym] || 0) + 1;
          if (r[2] >= 80 && r[2] < 86) (m84[ym] = m84[ym] || []).push(r[1]);
          all.push({ nm: x.n, d: r[0], p: r[1], a: r[2], f: r[3] });
        });
        (x.j || []).forEach(function (r) {
          var ym = String(r[0]).slice(0, 7).replace('-', '');
          if (MONTHS.indexOf(ym) < 0) return;
          if (r[2] >= 80 && r[2] < 86) j84.push({ ym: ym, v: r[1] });
        });
      });

      var linePts = [], volVals = [], volLabs = [], volFull = [];
      MONTHS.forEach(function (m) {
        var n = vol[m] || 0;
        volVals.push(n); volLabs.push(String(Number(m.slice(4))) + '월'); volFull.push(m.slice(4));
        var arr = m84[m] || [];
        if (arr.length >= 3) linePts.push({ m: m, v: median(arr) / 10000, n: arr.length, tot: n });
      });
      var totSale = volVals.reduce(function (x, y) { return x + y; }, 0);
      var last84 = linePts.length ? linePts[linePts.length - 1] : null;
      /* 최근 3개월 전세가율(84㎡ 중위 보증금 ÷ 같은 기간 84㎡ 매매 중위) */
      var lastM = MONTHS.slice(-3);
      var saleArr = [], jeonArr = [];
      lastM.forEach(function (m) { (m84[m] || []).forEach(function (v) { saleArr.push(v); }); });
      j84.forEach(function (r) { if (lastM.indexOf(r.ym) >= 0) jeonArr.push(r.v); });
      var sMed = median(saleArr), jMed = median(jeonArr);
      var rate = (sMed && jMed && jeonArr.length >= 3 && saleArr.length >= 3) ? jMed / sMed * 100 : null;

      all.sort(function (x, y) { return x.d < y.d ? 1 : x.d > y.d ? -1 : 0; });
      if (MYDTX < 10) MYDTX = 10;
      var recent = all.slice(0, MYDTX);

      var html = '<section class="mda-card" id="mdaDongTrend" data-total="' + all.length + '" aria-label="' + esc(dong) + ' 실거래 요약과 추이">';
      html += '<div class="mda-h"><div class="mda-h-t"><h3>동 실거래 요약 &amp; 추이</h3><p>' + esc(gu + ' ' + dong) + ' · 전용 80~86㎡ 매매 중위가 · 2026.01~11</p></div>'
        + '<span class="mda-pill blue">' + (last84 ? '2026.' + last84.m.slice(4) + ' · ' + eok2(last84.v) : '84㎡ 표본 없음') + '</span></div>';
      html += '<div class="mda-kpis">'
        + '<div class="mda-kpi"><small>최근 84㎡ 중위가</small><b>' + (last84 ? eok(last84.v) : '—') + '</b><em>' + (last84 ? '거래 ' + last84.n + '건' : '표본 부족') + '</em></div>'
        + '<div class="mda-kpi"><small>2026년 1~11월 매매</small><b>' + nfmt(totSale) + '<span class="mda-u">건</span></b><em>' + list.length + '개 단지</em></div>'
        + '<div class="mda-kpi"><small>최근 3개월 전세가율</small><b>' + (rate != null ? Math.round(rate) + '<span class="mda-u">%</span>' : '—') + '</b><em>' + (rate != null ? '84㎡ 기준' : '표본 부족') + '</em></div></div>';

      if (linePts.length >= 4) {
        html += '<div class="mda-sub"><i style="background:var(--mda-blue)"></i>월별 84㎡ 매매 중위가</div>';
        html += lineChart({
          id: 'v433price', vals: linePts.map(function (d) { return d.v; }), labels: linePts.map(function (d) { return String(Number(d.m.slice(4))) + '월'; }),
          h: 186, color: '#0071E3', capsule: eok2(linePts[linePts.length - 1].v),
          fmtY: function (v) { return v.toFixed(1); },
          tipHTML: function (i) { var d = linePts[i]; return '<b>' + d.v.toFixed(2) + '억</b><i>2026.' + d.m.slice(4) + ' · 84㎡ ' + d.n + '건 / 전체 ' + d.tot + '건</i>'; },
          xevery: linePts.length > 7 ? 2 : 1,
          aria: dong + ' 2026년 1~11월 84㎡ 매매 중위가, ' + linePts.length + '개월 표본'
        });
        html += '<p class="mda-note">그 달 전용 80~86㎡ 거래가 <b>3건 이상</b>인 달만 이어 그렸습니다(현재 ' + linePts.length + '개월). 표본이 얇은 달은 점이 비어 보일 수 있습니다.</p>';
      } else {
        html += '<div class="mda-sub"><i style="background:var(--mda-blue)"></i>월별 84㎡ 매매 중위가</div>';
        html += '<p class="mda-note">이 동은 84㎡ 거래가 3건 이상인 달이 <b>' + linePts.length + '개월</b>뿐이라 월별 추이를 그리지 않습니다. 아래 최근 실거래를 단지별로 보여 드립니다.</p>';
      }

      html += '<div class="mda-sub"><i style="background:var(--mda-indigo)"></i>월별 매매 거래 건수</div>';
      html += barChart({ id: 'v433vol', vals: volVals, labels: volLabs, full: volFull, h: 138, color: 'var(--mda-indigo)', xevery: 2, aria: dong + ' 월별 매매 거래 건수' });

      html += '<div class="mda-sub"><i style="background:var(--mda-mint)"></i>최근 실거래 ' + recent.length + '건' + (all.length > recent.length ? ' / 전체 ' + nfmt(all.length) + '건' : '') + '</div>';
      html += '<div class="mda-dtxlist">';
      recent.forEach(function (r) {
        var area = Math.round(r.a * 100) / 100;
        var py = Math.round(r.a / 3.3058);
        html += '<div class="mda-dtx"><span class="mda-dtx-i"><b>' + esc(r.nm) + '</b><small>' + esc(String(r.d).replace(/-/g, '.')) + ' · ' + (r.f ? r.f + '층' : '—') + ' · ' + area + '㎡(' + py + '평)</small></span>'
          + '<span class="mda-dtx-p"><b>' + eok2(r.p / 10000) + '</b><em>' + nfmt(r.p) + '만원</em></span></div>';
      });
      html += '</div>';
      if (all.length > recent.length) html += '<button type="button" class="mda-dtxmore" data-mda-dtx-more="1">더보기 · 남은 ' + nfmt(all.length - recent.length) + '건 (50건씩)</button>';
      else if (all.length > 10) html += '<button type="button" class="mda-dtxmore" data-mda-dtx-more="1">접기</button>';
      html += '<div class="mda-bts"><span>' + list.length + '개 단지</span><span>84㎡ 표본 ' + (saleArr.length ? nfmt(saleArr.length) + '건(3개월)' : '없음') + '</span><span>계약일 기준</span></div>';
      html += '<p class="mda-note">금액은 국토교통부 실거래가 공개시스템의 <b>계약일 기준 신고가</b>이고, 같은 단지·같은 면적이라도 층·향·거래유형(중개·직거래)에 따라 다릅니다. 전세가율은 같은 달의 서로 다른 거래 중위값으로 계산한 근사치입니다.</p>';
      html += '<p class="mda-src">출처 · 국토교통부 실거래가 공개시스템 자료제공 CSV(계약일 2025-12-18~2026-12-17, 2026-12-17 내려받음, 계약해제 제외) · 단지 정보는 K-apt 공개 단지정보와 매칭된 값만 표시합니다.</p>';
      html += '</section>';
      return html;
    }).catch(function () { return ''; });
  }

  function ensureTrend() {
    var old = $('mdaDongTrend');
    var dv = $('mdaDongView');
    var div = $('mdaScopeDiv');
    if (!MY.dong || !dv) {
      if (old && old.parentNode) old.parentNode.removeChild(old);
      if (div && div.parentNode) div.parentNode.removeChild(div);
      return;
    }
    var key = MY.gu + '|' + MY.dong;
    if (old && old.getAttribute('data-k') === key && Math.abs(TRENDW - chartW()) < 8) { ensureScope(dv); return; }
    if (old && old.parentNode) old.parentNode.removeChild(old);
    if (div && div.parentNode) div.parentNode.removeChild(div);

    CW = chartW(); TRENDW = CW;
    var el = D.createElement('div');
    el.innerHTML = '<section class="mda-card" id="mdaDongTrend" data-k="' + esc(key) + '" aria-label="' + esc(MY.dong) + ' 실거래 요약과 추이"><div class="mda-h"><div class="mda-h-t"><h3>동 실거래 요약 &amp; 추이</h3><p>' + esc(MY.gu + ' ' + MY.dong) + '</p></div></div><p class="mda-note">실거래를 불러오는 중…</p></section>';
    var card = el.firstElementChild;
    dv.parentNode.insertBefore(card, dv.nextSibling);
    var want = key;
    clearTimeout(RTMR);
    trendHtml(MY.gu, MY.dong).then(function (h) {
      var cur = $('mdaDongTrend');
      if (!cur || cur.getAttribute('data-k') !== want) return;
      if (!h) {
        cur.innerHTML = '<div class="mda-h"><div class="mda-h-t"><h3>동 실거래 요약 &amp; 추이</h3><p>' + esc(MY.gu + ' ' + MY.dong) + '</p></div></div>'
          + '<p class="mda-note">실거래 자료를 불러오지 못했습니다. 잠시 뒤 다시 선택해 주세요.</p>';
        return;
      }
      CW = chartW();
      var tmp = D.createElement('div');
      tmp.innerHTML = h;
      var node = tmp.firstElementChild;
      if (node) { node.setAttribute('data-k', want); cur.parentNode.replaceChild(node, cur); }
      ensureScope($('mdaDongView'));
    });
    ensureScope(dv);
  }

  function ensureScope(dv) {
    if (!dv || !MY.dong) return;
    var card = $('mdaDongTrend');
    if (!card) return;
    var div = $('mdaScopeDiv');
    if (!div) {
      div = D.createElement('div');
      div.id = 'mdaScopeDiv';
      div.className = 'mda-scope';
      dv.parentNode.insertBefore(div, card.nextSibling);
    }
    var want = MY.gu + ' 전체 시황 보기 ›';
    if (div.textContent !== want) {
      div.innerHTML = '<button type="button" data-scope-up="1" aria-label="' + esc(MY.gu) + ' 전체 시황 보기">' + esc(MY.gu) + ' 전체 시황 보기 <b aria-hidden="true">›</b></button>';
    }
  }

  /* ── 이벤트 ─────────────────────────────────────────────────────────── */
  function onClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;

    var m = t.closest('[data-mda-mode]');
    if (m) {
      var mode = m.getAttribute('data-mda-mode');
      var r = readState() || { gu: '', dong: '', zone: '' };
      if (mode === 'sido') {
        if (!r.gu && !r.dong) { closeSheet(); return; }
        applyRegion('', '');
      } else {
        if (r.gu) return;               /* 이미 구·군 기준 */
        openSheet(2);
      }
      return;
    }

    var dm = t.closest('[data-mda-dtx-more]');
    if (dm) {
      var card = $('mdaDongTrend'); var tot = card ? +(card.getAttribute('data-total') || 0) : 0;
      MYDTX = MYDTX >= tot ? 10 : Math.min(tot, MYDTX + 50);
      TRENDW = -1; ensureTrend(); return;
    }

    var bc = t.closest('[data-bc-open]');
    if (bc) { openSheet(parseInt(bc.getAttribute('data-bc-open'), 10) || 1); return; }

    var step = t.closest('[data-bc-step]');
    if (step) {
      var sp = parseInt(step.getAttribute('data-bc-step'), 10) || 1;
      if (sp === 3 && !SH.gu) { SH.step = 2; renderSheet(); return; }
      SH.step = sp; renderSheet(); return;
    }

    if (t.closest('[data-bc-sido]')) { SH.gu = ''; SH.dong = ''; SH.step = 2; renderSheet(); return; }

    var g = t.closest('[data-bc-gu]');
    if (g) {
      var guPick = g.getAttribute('data-bc-gu');
      /* v455 — 이미 선택된 구·군을 한 번 더 누르면 선택 취소: 동 선택도 비우고 부산 전체 상태로 되돌린다 */
      if (SH.gu && SH.gu === guPick) {
        SH.gu = ''; SH.dong = ''; SH.step = 1;
        renderSheet();
        var grid0 = $('bcGrid');
        if (grid0) grid0.scrollTop = 0;
        return;
      }
      SH.gu = guPick; SH.dong = '';
      SH.step = 3; renderSheet();
      var grid = $('bcGrid');
      if (grid) grid.scrollTop = 0;
      return;
    }

    var d = t.closest('[data-bc-dong]');
    if (d) {
      if (!SH.gu) { SH.step = 2; renderSheet(); return; }
      var dongPick = d.getAttribute('data-bc-dong') || '';
      /* v455 — 이미 선택된 읍/면/동을 한 번 더 누르면 선택 취소: 그 구·군 전체(전체 버튼 선택)로 되돌린다 */
      if (dongPick && SH.dong === dongPick) { SH.dong = ''; renderSheet(); return; }
      SH.dong = dongPick;
      renderSheet(); return;
    }

    if (t.closest('#bcCta')) { applyRegion(SH.gu, SH.dong); return; }

    if (t.closest('[data-scope-up]')) { if (MY.gu) applyRegion(MY.gu, ''); return; }

    if (t.closest('[data-bc-close]')) { closeSheet(); return; }
  }

  function onPointer(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var box = t.closest('[data-v433-chart]');
    if (!box) return;
    if (e.type === 'pointerdown') {
      if (HTMR) { clearTimeout(HTMR); HTMR = 0; }
      scrub(box, e.clientX);
    } else if (e.type === 'pointermove') {
      if (!ACT) return;
      scrub(box, e.clientX);
    } else {
      if (HTMR) clearTimeout(HTMR);
      HTMR = setTimeout(hideTip, 2600);
    }
  }

  function onKey(e) {
    if (e.key === 'Escape') {
      var el = $('mdaSheet');
      if (el && el.classList.contains('open')) { closeSheet(); e.stopPropagation(); }
      return;
    }
    var t = e.target;
    if (t && t.closest && t.closest('[data-v433-chart]')) {
      var id = t.getAttribute('data-v433-chart'), s = CH[id];
      if (!s || !(e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End')) return;
      var idx = t.__i == null ? 0 : t.__i;
      if (e.key === 'ArrowRight') idx = Math.min(s.items.length - 1, idx + 1);
      else if (e.key === 'ArrowLeft') idx = Math.max(0, idx - 1);
      else if (e.key === 'Home') idx = 0;
      else idx = s.items.length - 1;
      t.__i = idx;
      showTip(id, idx);
      e.preventDefault();
    }
  }

  /* ── 부팅 ───────────────────────────────────────────────────────────── */
  function schedule() {
    var now = Date.now();
    /* 화면 곳곳이 계속 DOM 을 고쳐도 최소 120ms 에 한 번은 반드시 맞춘다 */
    if (now - LASTSYNC > 120) { LASTSYNC = now; safe('sync', syncUI); return; }
    clearTimeout(TMR);
    TMR = setTimeout(function () { LASTSYNC = Date.now(); safe('sync', syncUI); }, 60);
  }

  function boot() {
    safe('style', style);
    D.addEventListener('click', onClick, true);
    D.addEventListener('keydown', onKey, true);
    D.addEventListener('pointerdown', onPointer, true);
    D.addEventListener('pointermove', onPointer, true);
    D.addEventListener('pointerup', onPointer, true);
    D.addEventListener('pointercancel', onPointer, true);
    W.addEventListener('resize', function () { SIG = ''; schedule(); });
    try {
      new MutationObserver(schedule).observe(D.body, { childList: true, subtree: true });
    } catch (e) {}
    [120, 400, 900, 1600, 2600, 4200].forEach(function (ms) { setTimeout(function () { safe('late', syncUI); }, ms); });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);

  W.sg5Region = {
    state: MY,
    open: openSheet,
    close: closeSheet,
    apply: applyRegion,
    sync: syncUI,
    dongs: function (gu) { return dongsOf(gu); }
  };
})();
