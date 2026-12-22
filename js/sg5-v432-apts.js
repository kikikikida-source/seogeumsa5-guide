/* ═══════════════════════════════════════════════════════════════════════════
   v432 · 구역·동·단지별 조회 + 리치고형 아파트 상세 시트
   ─ 데이터: data/apts/index.json (전체 단지 987개 인덱스)
             data/apts/{guCode}.json (구·군별 lazy-load — 국토부 실거래 CSV
             + K-apt 공동주택관리정보시스템 공개 단지정보)
   ─ 기능
     ① 부산 아파트 단지 검색(초성·부분일치) + 법정동 칩 필터
     ② 히트맵 블록·검색 결과·표 행 클릭 → #mdaAptSheet 상세 시트
     ③ 매매·전세·월세·전세가율 탭 + 평형 칩 + 산점도/추세선/거래량 +
        기본정보 + 시세·동내 비교 + 실거래 표 + 카톡 공유
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v432apts) return;
  window.__sg5v432apts = 1;

  var D = document, W = window;
  function $(id) { return D.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function nfmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function f1(n) { return (Math.round(n * 10) / 10).toFixed(1); }
  function sgn(n) { return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(1); }
  function trimNum(v, d) { return String(Math.round(v * Math.pow(10, d)) / Math.pow(10, d)); }
  function won(v) { if (v == null) return '—'; if (Math.abs(v) >= 10000) return trimNum(v / 10000, 2) + '억'; return nfmt(Math.round(v)) + '만원'; }
  function eok(v) { return v == null ? '—' : trimNum(v / 10000, 2) + '억'; }
  function shortName(n) { return String(n || '').replace(/\(.*?\)\s*$/g, '').replace(/\s*아파트\s*$/g, '').replace(/^부산\s*/, '').trim() || n; }
  function normName(n) { return String(n || '').replace(/\(.*?\)/g, '').replace(/\s+/g, '').toLowerCase().replace(/(아파트|제\d+단지|\d+단지|단지|차)$/g, ''); }
  var CH = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  function choseong(s) {
    var o = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0xAC00 && c <= 0xD7A3) o += CH[Math.floor((c - 0xAC00) / 588)];
      else if (/[ㄱ-ㅎ]/.test(s[i])) o += s[i];
      else if (/[a-z0-9]/i.test(s[i])) o += s[i].toLowerCase();
    }
    return o;
  }
  function median(a) { if (!a || !a.length) return null; var b = a.slice().sort(function (x, y) { return x - y; }); var m = Math.floor(b.length / 2); return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; }
  function state() { return W.sg5MarketData && W.sg5MarketData.state ? W.sg5MarketData.state : null; }
  function isDark() { return (D.documentElement.getAttribute('data-theme') || '') === 'dark'; }

  var GU_CODE = { '강서구': 'gangseo', '금정구': 'geumjeong', '기장군': 'gijang', '남구': 'nam', '동구': 'dong', '동래구': 'dongnae', '부산진구': 'busanjin', '북구': 'buk', '사상구': 'sasang', '사하구': 'saha', '서구': 'seo', '수영구': 'suyeong', '연제구': 'yeonje', '영도구': 'yeongdo', '중구': 'jung', '해운대구': 'haeundae' };
  var CODE_GU = {}; Object.keys(GU_CODE).forEach(function (k) { CODE_GU[GU_CODE[k]] = k; });

  var IDX = null, IDX_MAP = {}, IDX_P = null;
  var GU = {}, GU_P = {};
  var ATS = { item: null, apt: null, tab: 'sale', band: 'all', more: false, show: 10, open: false };
  var DONG = { gu: '', dong: '전체', zone: null };
  var ZONES = [
    { k: 'sg5', label: '서금사5구역 인근', gu: '금정구', dongs: ['서동', '금사동', '부곡동'] },
    { k: 'seomyeon', label: '서면', gu: '부산진구', dongs: ['전포동', '부전동', '부암동', '양정동', '범천동'] },
    { k: 'centum', label: '센텀', gu: '해운대구', dongs: ['우동', '중동', '재송동'] },
    { k: 'gwangalli', label: '광안', gu: '수영구', dongs: ['광안동', '남천동', '민락동'] },
    { k: 'yeonsan', label: '연산', gu: '연제구', dongs: ['연산동', '거제동'] }
  ];
  var SUG = { items: [], hi: -1 };
  var APTC = null;
  var MONTHS = ['202601', '202602', '202603', '202604', '202605', '202606', '202607', '202608', '202609', '202610', '202611'];
  var TAB_LAB = { sale: '매매', jeonse: '전세', wolse: '월세', rate: '전세가율' };
  var BANDS = { '50': '50㎡↓', '59': '59㎡', '74': '74㎡', '84': '84㎡', '99': '99㎡', '100': '100㎡↑' };

  function bandK(a) { if (a < 55) return '50'; if (a < 66) return '59'; if (a < 80) return '74'; if (a < 86) return '84'; if (a < 100) return '99'; return '100'; }
  var DTYPE = ['중개거래', '직거래'], JTYPE = ['신규', '갱신'];
  function ar2(a) { return String(Math.round(a * 100) / 100); }
  function fl(f) { return f ? f + '층' : '—'; }

  /* ── 데이터 ─────────────────────────────────────────────────────────── */
  function loadIndex() {
    if (IDX) return Promise.resolve(IDX);
    if (IDX_P) return IDX_P;
    IDX_P = fetch('data/apts/index.json?v=4360', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) {
        IDX = j.apts || [];
        IDX.forEach(function (x) { IDX_MAP[x.i] = x; x._n = normName(x.n); x._c = choseong(x.n); });
        return IDX;
      })
      .catch(function (e) { IDX_P = null; try { console.warn('[v432] index', e && e.message); } catch (e2) {} return []; });
    return IDX_P;
  }
  function loadGu(code) {
    if (GU[code]) return Promise.resolve(GU[code]);
    if (GU_P[code]) return GU_P[code];
    GU_P[code] = fetch('data/apts/' + code + '.json?v=4360', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) { GU[code] = j; return j; })
      .catch(function (e) { GU_P[code] = null; throw e; });
    return GU_P[code];
  }

  /* ── 스타일 ─────────────────────────────────────────────────────────── */
  function style() {
    if ($('sg5v432AptStyle')) return;
    var css = `
/* 검색 */
#sg5MarketDataAnalysis .mda-srchwrap{position:relative;margin-top:10px;z-index:6;}
#sg5MarketDataAnalysis .mda-srchbox{display:flex;align-items:center;gap:8px;min-height:46px;padding:0 11px;border-radius:14px;background:var(--mda-soft);border:1px solid var(--mda-line);transition:border-color .16s ease,box-shadow .16s ease;}
#sg5MarketDataAnalysis .mda-srchbox:focus-within{border-color:var(--mda-blue);box-shadow:0 0 0 3px rgba(0,122,255,.16);}
#sg5MarketDataAnalysis .mda-srch-ic{width:18px;height:18px;flex:0 0 auto;color:var(--mda-ink2);}
#sg5MarketDataAnalysis .mda-srchbox input{flex:1 1 auto;min-width:0;height:44px;border:0;outline:0;border-radius:0;box-shadow:none;background:transparent;-webkit-appearance:none;appearance:none;color:var(--mda-ink);font:inherit;font-size:14px;font-weight:600;letter-spacing:-.01em;}
/* v469 — 포커스 링은 바깥 캡슐(.mda-srchbox:focus-within)에만 단일로. 전역 html:root input:focus-visible 링이 입력칸 안에 겹치지 않게 차단 */
#sg5MarketDataAnalysis .mda-srchbox input:focus,#sg5MarketDataAnalysis .mda-srchbox input:focus-visible,#sg5MarketDataAnalysis .mda-srchbox input:active{border:0 !important;outline:0 !important;outline-offset:0 !important;box-shadow:none !important;background:transparent !important;}
#sg5MarketDataAnalysis .mda-srchbox input::placeholder{color:var(--mda-ink2);font-weight:500;opacity:.9;}
#sg5MarketDataAnalysis .mda-srchbox input::-webkit-search-cancel-button,#sg5MarketDataAnalysis .mda-srchbox input::-webkit-search-decoration{-webkit-appearance:none;display:none;}
#sg5MarketDataAnalysis .mda-srchbox input::-ms-clear{display:none;}
#sg5MarketDataAnalysis .mda-srch-clr{flex:0 0 auto;width:34px;height:34px;border:0;border-radius:50%;background:var(--mda-seg);color:var(--mda-ink2);font-size:13px;cursor:pointer;}
#sg5MarketDataAnalysis .mda-sug{position:absolute;left:0;right:0;top:calc(100% + 5px);background:var(--mda-card);border:1px solid var(--mda-line);border-radius:16px;box-shadow:var(--mda-shadow);padding:5px;max-height:330px;overflow:auto;z-index:40;}
#sg5MarketDataAnalysis .mda-sug[hidden]{display:none;}
#sg5MarketDataAnalysis .mda-sug-it{display:grid;grid-template-columns:1fr auto;grid-template-areas:"n p" "s p";align-items:center;gap:1px 8px;width:100%;min-height:52px;padding:7px 10px;border:0;border-radius:12px;background:transparent;text-align:left;font-family:inherit;cursor:pointer;}
#sg5MarketDataAnalysis .mda-sug-it.hi{background:rgba(0,122,255,.10);}
#sg5MarketDataAnalysis .mda-sug-nm{grid-area:n;font-size:14.5px;font-weight:800;color:var(--mda-ink);letter-spacing:-.02em;line-height:1.22;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
#sg5MarketDataAnalysis .mda-sug-sub{grid-area:s;font-size:11.5px;font-weight:700;color:var(--mda-ink2);letter-spacing:-.01em;}
#sg5MarketDataAnalysis .mda-sug-it em{grid-area:p;font-style:normal;font-size:12.5px;font-weight:800;color:var(--mda-blue2);font-variant-numeric:tabular-nums;white-space:nowrap;}
:root[data-theme="dark"] #sg5MarketDataAnalysis .mda-sug-it em{color:#7DC0FF;}
#sg5MarketDataAnalysis .mda-sug-empty{padding:14px 12px;font-size:12.5px;color:var(--mda-ink2);line-height:1.5;}
/* 법정동 칩 */
#sg5MarketDataAnalysis .mda-zonerow{display:flex;gap:6px;overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:8px;padding-bottom:2px;scrollbar-width:none;}
#sg5MarketDataAnalysis .mda-zonerow::-webkit-scrollbar{display:none;}
#sg5MarketDataAnalysis .mda-zonerow[hidden]{display:none;}
#sg5MarketDataAnalysis .mda-zonerow button{flex:0 0 auto;display:inline-flex;align-items:center;gap:4px;min-height:38px;padding:0 12px;border-radius:11px;border:1px solid var(--mda-line);background:var(--mda-card);color:var(--mda-ink2);font-family:inherit;font-weight:700;font-size:12.5px;line-height:1;cursor:pointer;white-space:nowrap;}
#sg5MarketDataAnalysis .mda-zonerow button::before{content:"\\25C9";font-size:10px;opacity:.65;}
#sg5MarketDataAnalysis .mda-zonerow button.on{background:#0066CC;border-color:#0066CC;color:#fff;font-weight:800;}
#sg5MarketDataAnalysis .mda-zonerow button.on::before{opacity:1;}
:root[data-theme="dark"] #sg5MarketDataAnalysis .mda-zonerow button.on{background:#0A84FF;border-color:#0A84FF;color:#04121F;}
#sg5MarketDataAnalysis .mda-dongrow{display:flex;gap:6px;overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:9px;padding-bottom:2px;scrollbar-width:none;}
#sg5MarketDataAnalysis .mda-dongrow::-webkit-scrollbar{display:none;}
#sg5MarketDataAnalysis .mda-dongrow[hidden]{display:none;}
#sg5MarketDataAnalysis .mda-dongrow button{flex:0 0 auto;min-height:40px;padding:0 13px;border-radius:999px;border:1px solid var(--mda-line);background:var(--mda-card);color:var(--mda-ink2);font-family:inherit;font-weight:700;font-size:13px;line-height:1;cursor:pointer;white-space:nowrap;transition:background .16s,color .16s,border-color .16s;}
#sg5MarketDataAnalysis .mda-dongrow button.on{background:#0066CC;border-color:#0066CC;color:#fff;font-weight:800;}
:root[data-theme="dark"] #sg5MarketDataAnalysis .mda-dongrow button.on{background:#0A84FF;border-color:#0A84FF;color:#04121F;}
/* 동 선택 뷰 */
#sg5MarketDataAnalysis .mda-donghm{display:flex;flex-wrap:wrap;gap:3px;margin-top:11px;border-radius:10px;overflow:hidden;background:#1B1E26;padding:3px;}
#sg5MarketDataAnalysis .mda-donghm button{flex:1 1 84px;min-width:64px;min-height:56px;border:0;border-radius:0;padding:4px 5px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;color:#fff;font-family:inherit;cursor:pointer;overflow:hidden;}
#sg5MarketDataAnalysis .mda-donghm button b{font-size:11px;font-weight:800;line-height:1.15;letter-spacing:-.03em;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
#sg5MarketDataAnalysis .mda-donghm button span{font-size:11px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1.1;}
#sg5MarketDataAnalysis .mda-donglist{margin-top:8px;display:grid;gap:6px;}
#sg5MarketDataAnalysis .mda-dongrow2{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:44px;margin-top:10px;border-radius:13px;border:1px solid var(--mda-line);background:var(--mda-card);color:var(--mda-ink);font-family:inherit;font-weight:800;font-size:13px;cursor:pointer;}
#sg5MarketDataAnalysis .mda-drow{display:flex;align-items:center;gap:8px;width:100%;min-height:52px;padding:8px 10px;border-radius:13px;border:1px solid var(--mda-line);background:var(--mda-card);text-align:left;font-family:inherit;cursor:pointer;}
#sg5MarketDataAnalysis .mda-drow:active{background:rgba(0,122,255,.08);}
#sg5MarketDataAnalysis .mda-drow-i{flex:1 1 auto;min-width:0;}
#sg5MarketDataAnalysis .mda-drow-i b{display:block;font-size:13.5px;font-weight:800;color:var(--mda-ink);letter-spacing:-.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
#sg5MarketDataAnalysis .mda-drow-i small{display:block;margin-top:2px;font-size:11px;font-weight:700;color:var(--mda-ink2);}
#sg5MarketDataAnalysis .mda-drow-p{flex:0 0 auto;text-align:right;font-variant-numeric:tabular-nums;}
#sg5MarketDataAnalysis .mda-drow-p b{display:block;font-size:13.5px;font-weight:800;color:var(--mda-ink);letter-spacing:-.03em;}
#sg5MarketDataAnalysis .mda-drow-p em{display:block;font-style:normal;font-size:11px;font-weight:800;margin-top:1px;}
#sg5MarketDataAnalysis .mda-drow-p em.up{color:#C93400;}
#sg5MarketDataAnalysis .mda-drow-p em.down{color:#0051B3;}
:root[data-theme="dark"] #sg5MarketDataAnalysis .mda-drow-p em.up{color:#FF8A75;}
:root[data-theme="dark"] #sg5MarketDataAnalysis .mda-drow-p em.down{color:#7DC0FF;}
#sg5MarketDataAnalysis .mda-detail-open{display:flex;align-items:center;justify-content:center;gap:4px;width:100%;min-height:44px;margin-top:9px;border-radius:12px;border:0;background:#0066CC;color:#fff;font-family:inherit;font-weight:800;font-size:13.5px;cursor:pointer;}
:root[data-theme="dark"] #sg5MarketDataAnalysis .mda-detail-open{background:#0A84FF;color:#04121F;}
#sg5MarketDataAnalysis .mda-detail-open span{font-size:16px;line-height:1;font-weight:600;}
:root[data-theme="dark"] #sg5MarketDataAnalysis .mda-detail-open span{color:#04121F;}
/* ── 상세 시트 ─────────────────────────────────────── */
#mdaAptSheet{--as-card:#FFFFFF;--as-soft:#F2F2F7;--as-soft2:#E9E9EE;--as-ink:#1D1D1F;--as-ink2:#5E5E63;--as-ink3:#6E6E73;--as-line:rgba(60,60,67,.14);--as-blue:#007AFF;--as-blue2:#0066CC;--as-indigo:#5856D6;--as-green:#248A3D;--as-red:#D70015;--as-mint:#00A79D;--as-orange:#C93400;--as-shadow:0 12px 40px rgba(0,0,0,.24);position:fixed;inset:0;z-index:2200;display:none;}
:root[data-theme="dark"] #mdaAptSheet{--as-card:#1C1C1E;--as-soft:#2C2C2E;--as-soft2:#3A3A3C;--as-ink:#F5F5F7;--as-ink2:#B8B8BD;--as-ink3:#A1A1A6;--as-line:rgba(255,255,255,.12);--as-blue:#0A84FF;--as-blue2:#64B5FF;--as-indigo:#9B99FF;--as-green:#63E6DA;--as-red:#FF7A70;--as-mint:#63E6DA;--as-orange:#FF9F6B;}
#mdaAptSheet.open{display:block;}
html.apt-sheet-open,html.apt-sheet-open body{overflow:hidden;}
#mdaAptSheet .apt-bd{position:absolute;inset:0;background:rgba(0,0,0,.38);-webkit-backdrop-filter:blur(10px) saturate(1.2);backdrop-filter:blur(10px) saturate(1.2);animation:aptFade .22s ease;}
@keyframes aptFade{from{opacity:0}to{opacity:1}}
#mdaAptSheet .apt-sheet{position:absolute;left:0;right:0;bottom:0;max-height:92vh;height:92vh;background:var(--as-card);border-radius:26px 26px 0 0;box-shadow:var(--as-shadow);animation:aptUp .34s cubic-bezier(.32,.72,0,1);display:flex;flex-direction:column;overflow:hidden;}
@keyframes aptUp{from{transform:translateY(28px);opacity:.55}to{transform:none;opacity:1}}
#mdaAptSheet .apt-grab{flex:0 0 auto;width:38px;height:5px;border-radius:3px;background:#C7C7CC;margin:8px auto 2px;}
:root[data-theme="dark"] #mdaAptSheet .apt-grab{background:#48484A;}
#mdaAptSheet .apt-scroll{flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:0 14px calc(26px + env(safe-area-inset-bottom,0px));font-family:inherit;color:var(--as-ink);}
#mdaAptSheet .apt-head{position:sticky;top:0;z-index:5;background:var(--as-card);padding:6px 0 10px;border-bottom:1px solid var(--as-line);}
#mdaAptSheet .apt-hrow{display:flex;align-items:flex-start;gap:8px;}
#mdaAptSheet .apt-ttl{flex:1 1 auto;min-width:0;}
#mdaAptSheet .apt-ttl h2{margin:0;font-size:20px;font-weight:800;letter-spacing:-.035em;line-height:1.24;color:var(--as-ink);overflow-wrap:anywhere;}
#mdaAptSheet .apt-badges{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;}
#mdaAptSheet .apt-badge{display:inline-flex;align-items:center;gap:3px;padding:4px 8px;border-radius:999px;background:var(--as-soft);color:var(--as-ink2);font-size:11px;font-weight:700;line-height:1.1;letter-spacing:-.01em;font-variant-numeric:tabular-nums;}
#mdaAptSheet .apt-badge.blue{background:rgba(0,122,255,.12);color:#0051B3;}
:root[data-theme="dark"] #mdaAptSheet .apt-badge.blue{color:#7DC0FF;}
#mdaAptSheet .apt-hbtns{flex:0 0 auto;display:flex;align-items:center;gap:6px;}
#mdaAptSheet .apt-sharebtn{display:inline-flex;align-items:center;gap:4px;min-height:36px;padding:0 10px;border:0;border-radius:999px;background:#FEE500;color:#191919;font-family:inherit;font-weight:800;font-size:12px;line-height:1;cursor:pointer;white-space:nowrap;}
#mdaAptSheet .apt-x{width:38px;height:38px;border:0;border-radius:50%;background:var(--as-soft);color:var(--as-ink2);font-size:15px;line-height:1;cursor:pointer;}
#mdaAptSheet .apt-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:2px;margin-top:11px;padding:2px;border-radius:13px;background:var(--as-soft2);}
#mdaAptSheet .apt-tabs button{min-height:42px;border:0;border-radius:11px;background:transparent;color:var(--as-ink2);font-family:inherit;font-weight:700;font-size:13.5px;line-height:1;cursor:pointer;transition:background .2s,color .2s;}
#mdaAptSheet .apt-tabs button.on{background:var(--as-card);color:var(--as-ink);font-weight:800;box-shadow:0 1px 4px rgba(0,0,0,.14);}
:root[data-theme="dark"] #mdaAptSheet .apt-tabs button.on{background:#636366;}
#mdaAptSheet .apt-bands{display:flex;gap:6px;overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:9px;padding-bottom:2px;scrollbar-width:none;}
#mdaAptSheet .apt-bands::-webkit-scrollbar{display:none;}
#mdaAptSheet .apt-bands button{flex:0 0 auto;min-height:38px;padding:0 13px;border-radius:999px;border:1px solid var(--as-line);background:var(--as-card);color:var(--as-ink2);font-family:inherit;font-weight:700;font-size:12.5px;line-height:1;cursor:pointer;white-space:nowrap;}
#mdaAptSheet .apt-bands button.on{background:#0066CC;border-color:#0066CC;color:#fff;font-weight:800;}
:root[data-theme="dark"] #mdaAptSheet .apt-bands button.on{background:#0A84FF;border-color:#0A84FF;color:#04121F;}
#mdaAptSheet .apt-card{margin-top:11px;border-radius:20px;border:1px solid var(--as-line);background:var(--as-card);padding:13px 12px 12px;box-shadow:0 1px 3px rgba(0,0,0,.05);}
:root[data-theme="dark"] #mdaAptSheet .apt-card{box-shadow:none;}
#mdaAptSheet .apt-card-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:2px;}
#mdaAptSheet .apt-card-h h3{margin:0;font-size:14.5px;font-weight:800;letter-spacing:-.03em;color:var(--as-ink);}
#mdaAptSheet .apt-card-h span{font-size:11px;font-weight:700;color:var(--as-ink3);letter-spacing:-.01em;}
#mdaAptSheet .apt-sub{margin:11px 0 0;font-size:12px;font-weight:800;color:var(--as-ink2);letter-spacing:-.02em;}
#mdaAptSheet .apt-note{margin:9px 0 0;font-size:11px;line-height:1.55;color:var(--as-ink3);letter-spacing:-.01em;}
#mdaAptSheet .apt-note b{color:var(--as-ink2);}
#mdaAptSheet .apt-empty{margin:10px 0 2px;padding:18px 12px;border-radius:14px;background:var(--as-soft);color:var(--as-ink2);font-size:12.5px;font-weight:600;text-align:center;line-height:1.5;}
/* 차트 */
#mdaAptSheet .apt-chart{position:relative;margin-top:8px;touch-action:pan-y;-webkit-user-select:none;user-select:none;}
#mdaAptSheet .apt-chart svg{display:block;width:100%;height:auto;overflow:visible;}
#mdaAptSheet .apt-rule{position:absolute;top:0;width:1px;background:rgba(60,60,67,.45);opacity:0;pointer-events:none;}
:root[data-theme="dark"] #mdaAptSheet .apt-rule{background:rgba(255,255,255,.4);}
/* v500 — 반투명도 강화: 0.48 + blur 4px */
#mdaAptSheet .apt-tip{position:absolute;left:0;top:0;transform:translate(-50%,-100%);background:rgba(17,24,39,.48);-webkit-backdrop-filter:blur(4px) saturate(130%);backdrop-filter:blur(4px) saturate(130%);color:#fff;border:1px solid rgba(255,255,255,.24);border-radius:11px;padding:6px 10px 7px;font-size:11px;font-weight:700;line-height:1.35;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .12s;z-index:4;box-shadow:0 8px 22px rgba(0,0,0,.22),inset 0 1px 0 rgba(255,255,255,.20);text-shadow:0 1px 2px rgba(0,0,0,.45),0 0 8px rgba(0,0,0,.20);}
:root[data-theme="dark"] #mdaAptSheet .apt-tip{background:rgba(17,24,39,.46);border-color:rgba(255,255,255,.22);}
#mdaAptSheet .apt-tip b{display:block;font-size:13px;font-weight:800;letter-spacing:-.02em;}
#mdaAptSheet .apt-tip i{display:block;font-style:normal;font-size:10.5px;opacity:.90;}
#mdaAptSheet .apt-legend{display:flex;flex-wrap:wrap;gap:6px 11px;margin-top:5px;font-size:10.5px;font-weight:700;color:var(--as-ink2);}
#mdaAptSheet .apt-legend i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:4px;vertical-align:0;}
#mdaAptSheet .apt-legend i.hi{background:var(--as-red);}
#mdaAptSheet .apt-legend i.lo{background:var(--as-blue);}
#mdaAptSheet .apt-legend i.tr{background:var(--as-blue);border-radius:2px;height:3px;width:12px;vertical-align:3px;}
/* 기본정보 */
#mdaAptSheet .apt-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:9px;}
#mdaAptSheet .apt-cell{background:var(--as-soft);border-radius:13px;padding:8px 8px 7px;min-width:0;font-variant-numeric:tabular-nums;}
#mdaAptSheet .apt-cell.w{grid-column:1/-1;}
#mdaAptSheet .apt-cell small{display:block;font-size:10px;font-weight:700;color:var(--as-ink3);line-height:1.22;letter-spacing:-.01em;}
#mdaAptSheet .apt-cell b{display:block;margin-top:3px;font-size:13.5px;font-weight:800;color:var(--as-ink);letter-spacing:-.03em;line-height:1.24;overflow-wrap:anywhere;}
#mdaAptSheet .apt-cell b.na{color:var(--as-ink3);font-weight:700;}
#mdaAptSheet .apt-cell em{display:block;margin-top:2px;font-style:normal;font-size:10px;font-weight:700;color:var(--as-ink3);line-height:1.2;}
/* 시세·비교 */
#mdaAptSheet .apt-kpis{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:9px;}
#mdaAptSheet .apt-kpi{background:var(--as-soft);border-radius:13px;padding:9px 9px 8px;font-variant-numeric:tabular-nums;}
#mdaAptSheet .apt-kpi small{display:block;font-size:10px;font-weight:700;color:var(--as-ink3);line-height:1.2;}
#mdaAptSheet .apt-kpi b{display:block;margin-top:3px;font-size:16px;font-weight:800;color:var(--as-ink);letter-spacing:-.04em;line-height:1.15;}
#mdaAptSheet .apt-kpi em{display:block;margin-top:2px;font-style:normal;font-size:10.5px;font-weight:700;color:var(--as-ink3);line-height:1.2;}
#mdaAptSheet .apt-cmp{margin-top:11px;padding-top:10px;border-top:1px dashed var(--as-line);}
#mdaAptSheet .apt-cmp-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;}
#mdaAptSheet .apt-cmp-h b{font-size:12.5px;font-weight:800;color:var(--as-ink);letter-spacing:-.02em;}
#mdaAptSheet .apt-cmp-h span{font-size:11px;font-weight:700;color:var(--as-ink2);}
#mdaAptSheet .apt-bar{display:grid;grid-template-columns:54px 1fr auto;align-items:center;gap:7px;margin-top:8px;font-size:11px;font-weight:700;color:var(--as-ink2);font-variant-numeric:tabular-nums;}
#mdaAptSheet .apt-bar .trk{height:9px;border-radius:5px;background:var(--as-soft2);overflow:hidden;}
#mdaAptSheet .apt-bar .fil{display:block;height:100%;border-radius:5px;background:var(--as-blue);}
#mdaAptSheet .apt-bar.mine .fil{background:#0066CC;}
:root[data-theme="dark"] #mdaAptSheet .apt-bar.mine .fil{background:#0A84FF;}
#mdaAptSheet .apt-bar b{color:var(--as-ink);font-weight:800;font-size:11.5px;}
#mdaAptSheet .apt-bar span{white-space:nowrap;}
/* 표 */
#mdaAptSheet .apt-tblwrap{margin-top:8px;overflow-x:auto;-webkit-overflow-scrolling:touch;}
#mdaAptSheet .apt-tbl{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;}
#mdaAptSheet .apt-tbl th{font-size:10px;font-weight:700;color:var(--as-ink3);text-align:right;padding:6px 3px;border-bottom:1px solid var(--as-line);white-space:nowrap;}
#mdaAptSheet .apt-tbl th:first-child{text-align:left;}
#mdaAptSheet .apt-tbl td{font-size:11.5px;font-weight:700;color:var(--as-ink);text-align:right;padding:8px 3px;border-bottom:1px solid var(--as-line);white-space:nowrap;}
#mdaAptSheet .apt-tbl td:first-child{text-align:left;color:var(--as-ink2);}
#mdaAptSheet .apt-tbl td.v{font-weight:800;letter-spacing:-.02em;}
#mdaAptSheet .apt-tbl td small{display:block;font-size:10px;font-weight:600;color:var(--as-ink3);margin-top:1px;}
#mdaAptSheet .apt-tbl tr:last-child td{border-bottom:0;}
#mdaAptSheet .apt-more{display:flex;align-items:center;justify-content:center;width:100%;min-height:44px;margin-top:8px;border-radius:12px;border:1px solid var(--as-line);background:var(--as-soft);color:var(--as-ink);font-family:inherit;font-weight:800;font-size:12.5px;cursor:pointer;}
#mdaAptSheet .apt-toast{position:fixed;left:50%;bottom:calc(26px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:rgba(28,28,30,.94);color:#fff;padding:9px 14px;border-radius:999px;font-size:12.5px;font-weight:700;z-index:2220;opacity:0;pointer-events:none;transition:opacity .2s;white-space:nowrap;}
#mdaAptSheet .apt-toast.on{opacity:1;}
@media(min-width:560px){#mdaAptSheet .apt-sheet{left:50%;right:auto;width:480px;transform:translateX(-50%);border-radius:26px 26px 0 0;}}
@media(prefers-reduced-motion:reduce){#mdaAptSheet .apt-bd,#mdaAptSheet .apt-sheet{animation:none;}}
`;
    var st = D.createElement('style');
    st.id = 'sg5v432AptStyle';
    st.textContent = css;
    D.head.appendChild(st);
  }

  /* ── 검색 ───────────────────────────────────────────────────────────── */
  /* v525 — top 안에 같은 클래스의 줄을 '하나만' 남긴다 — 중복 정리용 */
  function dedupe(top, sel) {
    var list = top.querySelectorAll(sel);
    for (var i = list.length - 1; i >= 1; i--) if (list[i].parentNode) list[i].parentNode.removeChild(list[i]);
    return list[0] || null;
  }
  function ensureSearchBar() {
    var top = D.querySelector('#sg5MarketDataAnalysis .mda-top');
    if (!top) return;
    /* v525 — 기준을 document 가 아니라 top 자신으로 잡는다.
       시세 탭을 떠나면 v289 lazy 가 이 패널을 조각(fragment)에 떼어 두는데,
       그 상태에서 새로 만든 검색바는 document.getElementById 로 찾히지 않아
       타이머·관찰자가 돌 때마다 insertBefore 가 다시 실행됐다(감사 v522 1번 —
       검색바 2~163개 복제, 페이지 +9,932px). top 안을 직접 세어 1개만 유지하고
       남은 중복은 지운다. */
    var wrap = dedupe(top, '.mda-srchwrap');
    if (wrap) {
      wrap.id = 'mdaSearchWrap';
      var ids = wrap.querySelectorAll('#mdaSearch, #mdaSearchClr, #mdaSug');
      for (var q = ids.length - 1; q >= 0; q--) {
        var dupId = ids[q].id;
        if (wrap.querySelectorAll('[id="' + dupId + '"]').length > 1) ids[q].parentNode.removeChild(ids[q]);
      }
    }
    if (!wrap) {
      wrap = D.createElement('div');
      wrap.className = 'mda-srchwrap'; wrap.id = 'mdaSearchWrap';
      wrap.innerHTML = '<div class="mda-srchbox">'
        + '<svg class="mda-srch-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16.5 16.5 21 21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
        + '<input type="search" id="mdaSearch" enterkeyhint="search" placeholder="부산 아파트 단지 검색 (예: 래미안, 대연)" aria-label="부산 아파트 단지 검색" autocomplete="off" spellcheck="false">'
        + '<button type="button" class="mda-srch-clr" id="mdaSearchClr" aria-label="검색어 지우기" hidden>✕</button></div>'
        + '<div class="mda-sug" id="mdaSug" role="listbox" aria-label="아파트 단지 자동완성" hidden></div>';
      var seg = top.querySelector('#mdaSeg');
      if (seg && seg.parentNode === top && seg.nextSibling) top.insertBefore(wrap, seg.nextSibling);
      else top.insertBefore(wrap, top.firstChild);
    }
    var zr = dedupe(top, '.mda-zonerow');
    if (!zr) {
      zr = D.createElement('div');
      zr.className = 'mda-zonerow'; zr.id = 'mdaZoneRow';
      zr.setAttribute('role', 'group'); zr.setAttribute('aria-label', '주요 생활권 바로가기');
      zr.innerHTML = ZONES.map(function (z) { return '<button type="button" data-mda-zone="' + z.k + '" class="' + (DONG.zone && DONG.zone.k === z.k ? 'on' : '') + '" aria-pressed="' + !!(DONG.zone && DONG.zone.k === z.k) + '">' + esc(z.label) + '</button>'; }).join('');
      if (wrap.parentNode === top) top.insertBefore(zr, wrap.nextSibling);
      else top.appendChild(zr);
    } else {
      zr.id = 'mdaZoneRow';
      if (zr.parentNode === top && wrap.parentNode === top && zr.previousElementSibling !== wrap) top.insertBefore(zr, wrap.nextSibling);
    }
    var reg = top.querySelector('#mdaRegRow');
    var dr = dedupe(top, '.mda-dongrow');
    if (reg && !dr) {
      dr = D.createElement('div');
      dr.className = 'mda-dongrow'; dr.id = 'mdaDongRow'; dr.hidden = true;
      dr.setAttribute('role', 'group'); dr.setAttribute('aria-label', '법정동 선택');
      top.insertBefore(dr, reg.nextSibling);
    } else if (dr) {
      dr.id = 'mdaDongRow';
      if (reg && dr.parentNode === top && dr.previousElementSibling !== reg) top.insertBefore(dr, reg.nextSibling);
    }
    loadIndex();
  }
  function buildSuggest(q) {
    if (!IDX) return [];
    var raw = String(q || '').trim(); var nq = raw.replace(/\s+/g, '').toLowerCase();
    if (!nq) return [];
    var qc = choseong(raw);
    var hasKor = /[가-힣]/.test(raw);
    var out = [];
    for (var i = 0; i < IDX.length; i++) {
      var x = IDX[i], sc = -1;
      if (x._n.indexOf(nq) === 0) sc = 0;
      else if (x._n.indexOf(nq) > 0) sc = 1;
      else if (qc && qc.length >= 1 && x._c.indexOf(qc) === 0) sc = 0;
      else if (qc && qc.length >= 2 && x._c.indexOf(qc) > 0) sc = 2;
      else if (x.d.indexOf(raw) >= 0 || x.g.indexOf(raw) >= 0) sc = 3;
      else if (!hasKor && nq.length >= 2 && x._n.indexOf(nq) >= 0) sc = 1;
      if (sc >= 0) out.push({ x: x, s: sc });
    }
    out.sort(function (a, b) { return a.s - b.s || (b.x.k || 0) - (a.x.k || 0); });
    return out.slice(0, 12).map(function (o) { return o.x; });
  }
  function renderSuggest(list, q) {
    var box = $('mdaSug'); if (!box) return;
    SUG.items = list; SUG.hi = -1;
    if (!$('mdaSearch') || !String($('mdaSearch').value || '').trim()) { box.hidden = true; box.innerHTML = ''; return; }
    if (!list.length) {
      box.hidden = false;
      box.innerHTML = '<div class="mda-sug-empty">일치하는 단지를 찾지 못했어요. 구·동 이름이나 초성(예: ㄹㅁㅇ)으로도 찾아볼 수 있어요.<br><b>최근 1년 매매 10건 미만이면서 전월세까지 25건 미만인 단지</b>는 표본이 얇아 분석 대상에서 빠져 있습니다.</div>';
      return;
    }
    box.hidden = false;
    var html = '';
    list.forEach(function (x, i) {
      var p = x.s != null ? '최근 84㎡ ' + trimNum(x.s, 2) + '억' : '84㎡ 거래 없음';
      html += '<button type="button" class="mda-sug-it' + (i === 0 ? ' hi' : '') + '" role="option" data-sug-i="' + i + '" id="mdaSug' + i + '">'
        + '<span class="mda-sug-nm">' + esc(x.n) + '</span>'
        + '<span class="mda-sug-sub">' + esc(x.g + ' · ' + x.d) + (x.hh ? ' · ' + nfmt(x.hh) + '세대' : '') + '</span>'
        + '<em>' + esc(p) + '</em></button>';
    });
    box.innerHTML = html;
  }
  function highlightSug(i) {
    var box = $('mdaSug'); if (!box) return;
    var items = box.querySelectorAll('.mda-sug-it'); if (!items.length) return;
    if (i < 0) i = items.length - 1; if (i >= items.length) i = 0;
    SUG.hi = i;
    for (var k = 0; k < items.length; k++) items[k].classList.toggle('hi', k === i);
    try { items[i].scrollIntoView({ block: 'nearest' }); } catch (e) {}
    var inp = $('mdaSearch'); if (inp) inp.setAttribute('aria-activedescendant', 'mdaSug' + i);
  }
  function closeSuggest() { var box = $('mdaSug'); if (box) box.hidden = true; SUG.hi = -1; }
  function selectSuggestion(x) {
    if (!x) return;
    closeSuggest();
    var inp = $('mdaSearch'); if (inp) inp.value = '';
    var clr = $('mdaSearchClr'); if (clr) clr.hidden = true;
    var st = state();
    if (st && st.region !== x.g && W.sg5MarketData && typeof W.sg5MarketData.setRegion === 'function') {
      DONG.dong = '전체';
      try { W.sg5MarketData.setRegion(x.g); } catch (e) {}
    }
    openApt(x);
  }

  /* ── 법정동 칩 + 동 선택 뷰 ─────────────────────────────────────────── */
  function refreshZoneChips() {
    var row = $('mdaZoneRow'); if (!row) return;
    var st = state();
    var show = !!(st && st.tab === 'region');
    row.hidden = !show;
    if (!show) return;
    var bs = row.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) {
      var on = !!(DONG.zone && bs[i].getAttribute('data-mda-zone') === DONG.zone.k);
      bs[i].classList.toggle('on', on); bs[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }
  function refreshDongChips() {
    var row = $('mdaDongRow'); if (!row) return;
    var st = state();
    if (!st || st.tab !== 'region' || st.region === '부산 전체' || !GU_CODE[st.region] || !IDX) {
      if (row.getAttribute('data-sig') !== 'off') { row.setAttribute('data-sig', 'off'); row.hidden = true; row.innerHTML = ''; }
      DONG.gu = ''; return;
    }
    var gu = st.region;
    if (DONG.gu !== gu) { DONG.gu = gu; DONG.dong = '전체'; DONG.zone = null; }
    var cnt = {}; IDX.forEach(function (x) { if (x.g === gu) cnt[x.d] = (cnt[x.d] || 0) + 1; });
    var dongs = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a] || a.localeCompare(b); });
    if (dongs.length < 2) { if (row.getAttribute('data-sig') !== 'few') { row.setAttribute('data-sig', 'few'); row.hidden = true; row.innerHTML = ''; } return; }
    var sig = gu + '|' + DONG.dong + '|' + (DONG.zone ? DONG.zone.k : '') + '|' + dongs.join(',');
    if (row.getAttribute('data-sig') === sig) return;
    row.setAttribute('data-sig', sig);
    row.hidden = false;
    var allOn = DONG.dong === '전체' && !DONG.zone;
    var html = '<button type="button" data-mda-dong="전체" class="' + (allOn ? 'on' : '') + '" aria-pressed="' + allOn + '">전체</button>';
    dongs.forEach(function (d) {
      html += '<button type="button" data-mda-dong="' + esc(d) + '" class="' + (DONG.dong === d ? 'on' : '') + '" aria-pressed="' + (DONG.dong === d) + '">' + esc(d) + '</button>';
    });
    row.innerHTML = html;
  }
  function chgCls(c) { return c == null ? 'f' : c >= 3 ? 'u3' : c >= 1 ? 'u2' : c >= 0.2 ? 'u1' : c > -0.2 ? 'f' : c > -1 ? 'd1' : c > -3 ? 'd2' : 'd3'; }
  function chgCol(c) { var k = chgCls(c); return k === 'u3' ? '#E60023' : k === 'u2' ? '#B81D33' : k === 'u1' ? '#78333E' : k === 'f' ? '#383C47' : k === 'd1' ? '#2B467C' : k === 'd2' ? '#225CD6' : '#0F66E8'; }
  function applyDongView() {
    var st = state(); var pane = $('mdaPane'); if (!pane) return;
    var gu = st && st.tab === 'region' && st.region !== '부산 전체' && GU_CODE[st.region] ? st.region : null;
    var zone = DONG.zone && gu && DONG.zone.gu === gu ? DONG.zone : null;
    var active = !!(gu && IDX && (zone || (DONG.dong && DONG.dong !== '전체')));
    var sig = active ? ('on|' + gu + '|' + (zone ? 'z:' + zone.k : DONG.dong)) : 'off';
    var oldV = $('mdaDongView'); var s1c = $('mda-s1');
    if (pane.getAttribute('data-dv') === sig) {
      if (sig === 'off' && !oldV && (!s1c || !s1c.hidden)) return;
      if (sig !== 'off' && oldV && s1c && s1c.hidden) return;
    }
    pane.setAttribute('data-dv', sig);
    var old = $('mdaDongView'); if (old) old.remove();
    var s1 = $('mda-s1');
    if (!active) { if (s1) s1.hidden = false; return; }
    if (s1) s1.hidden = true;
    var viewLabel = zone ? zone.label : DONG.dong;
    var items = IDX.filter(function (x) { return x.g === gu && (zone ? zone.dongs.indexOf(x.d) >= 0 : x.d === DONG.dong); });
    items.sort(function (a, b) { return (b.k || 0) - (a.k || 0); });
    var ps = items.map(function (x) { return x.p; }).filter(function (v) { return v != null; });
    var chs = items.map(function (x) { return x.ch; }).filter(function (v) { return v != null; });
    var s84s = items.map(function (x) { return x.s; }).filter(function (v) { return v != null; });
    var mp = median(ps), mc = median(chs), ms = median(s84s);
    var totK = items.reduce(function (a, x) { return a + (x.k || 0); }, 0);
    function cls(c) { return c >= 0.5 ? 'warn' : c <= -0.5 ? 'blue' : 'gray'; }
    var html = '<section class="mda-card" id="mdaDongView" aria-label="' + esc(viewLabel) + ' 단지 목록과 실거래 요약">';
    html += '<div class="mda-h"><span class="mda-num mint">' + (zone ? '권' : '동') + '</span><div class="mda-h-t"><h3>' + esc(viewLabel) + ' 단지 ' + items.length + '개</h3><p>' + esc(gu + (zone ? ' ' + zone.dongs.join('·') : ' · ' + DONG.dong)) + ' · 최근 1년 실거래 기준 · ' + nfmt(totK) + '건</p></div>'
      + '<span class="mda-pill ' + cls(mc) + '">' + (mc != null ? (mc >= 0.5 ? '상승 ' : mc <= -0.5 ? '하락 ' : '보합 ') + sgn(mc) + '%' : '확인 중') + '</span></div>';
    html += '<div class="mda-kpis">'
      + '<div class="mda-kpi"><small>최근 6개월 평당가 중위</small><b>' + (mp != null ? nfmt(mp) + '<span class="mda-u">만원</span>' : '—') + '</b><em>' + items.length + '개 단지</em></div>'
      + '<div class="mda-kpi"><small>최근 84㎡ 중위가</small><b>' + (ms != null ? trimNum(ms, 2) + '<span class="mda-u">억</span>' : '—') + '</b><em>' + (s84s.length ? s84s.length + '개 단지' : '84㎡ 거래 없음') + '</em></div>'
      + '<div class="mda-kpi"><small>6개월 평당가 등락 중위</small><b>' + (mc != null ? sgn(mc) + '<span class="mda-u">%</span>' : '—') + '</b><em>' + chs.length + '개 단지</em></div></div>';
    html += '<div class="mda-donghm" role="group" aria-label="' + esc(viewLabel) + ' 단지 등락 히트맵">';
    items.forEach(function (x) {
      var c = x.ch;
      html += '<button type="button" data-apt-id="' + esc(x.i) + '" style="background:' + chgCol(c) + '" aria-label="' + esc(x.n + ' ' + x.d + ' 6개월 평당가 등락 ' + (c != null ? sgn(c) + '%' : '확인 중') + ' — 상세 보기') + '"><b>' + esc(shortName(x.n)) + '</b><span>' + (c != null ? sgn(c) + '%' : '—') + '</span></button>';
    });
    html += '</div>';
    html += '<div class="mda-donglist">';
    items.forEach(function (x) {
      var ch = x.ch;
      html += '<button type="button" class="mda-drow" data-apt-id="' + esc(x.i) + '"><span class="mda-drow-i"><b>' + esc(shortName(x.n)) + '</b><small>' + esc(x.d) + ' · ' + (x.hh ? nfmt(x.hh) + '세대 · ' : '') + (x.y ? x.y + '년' : '') + ' · 거래 ' + nfmt(x.k) + '건</small></span>'
        + '<span class="mda-drow-p"><b>' + (x.p != null ? nfmt(x.p) + '만' : '—') + '</b><em class="' + (ch != null && ch > 0 ? 'up' : ch != null && ch < 0 ? 'down' : '') + '">' + (ch != null ? sgn(ch) + '%' : '—') + '</em></span></button>';
    });
    html += '</div>';
    html += '<p class="mda-note">블록 크기는 단지 순서이며 색은 <b>직전 6개월 대비 최근 6개월 평당가 중위 등락률</b>입니다. 단지를 누르면 상세 시트가 열립니다. 아래 실거래 추이·전세가율·입주/미분양 카드는 <b>' + esc(gu) + ' 전체</b> 기준입니다.</p>';
    html += '<p class="mda-src">출처 · 국토교통부 실거래가 공개시스템 자료제공 CSV(계약일 2025-12-18~2026-12-17, 계약해제 제외). 세대수는 K-apt 공개 단지에 한해 표시합니다. 평당가는 공급면적 환산 기준(전용률 73% 적용)의 3.3㎡당 가격입니다.</p>';
    html += '</section>';
    var el = D.createElement('div');
    el.innerHTML = html;
    pane.insertBefore(el.firstChild, pane.firstChild);
    try { var dv = $('mdaDongView'); if (dv) dv.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
  }
  function ensureDetailButton() {
    var det = $('mdaDetail'); if (!det || !det.firstElementChild) return;
    if (det.querySelector('#mdaDetailOpen')) return;
    var b = D.createElement('button');
    b.type = 'button'; b.id = 'mdaDetailOpen'; b.className = 'mda-detail-open';
    b.innerHTML = '단지 상세 정보 보기 <span>›</span>';
    det.appendChild(b);
  }

  /* ── 상세 시트 ──────────────────────────────────────────────────────── */
  function ensureSheet() {
    var el = $('mdaAptSheet');
    if (el) return el;
    el = D.createElement('div');
    el.id = 'mdaAptSheet';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'aptSheetTitle');
    el.innerHTML = '<div class="apt-bd" data-apt-close></div>'
      + '<div class="apt-sheet" role="document"><div class="apt-grab" aria-hidden="true"></div><div class="apt-scroll" id="aptSheetBody"></div></div>'
      + '<div class="apt-toast" id="aptToast" role="status" aria-live="polite"></div>';
    D.body.appendChild(el);
    return el;
  }
  function aptToast(msg) {
    var el = $('aptToast'); if (!el) return;
    el.textContent = msg; el.classList.add('on');
    clearTimeout(aptToast._t); aptToast._t = setTimeout(function () { el.classList.remove('on'); }, 2600);
  }
  function openApt(item) {
    if (!item) return;
    loadGu(item.c).then(function (g) {
      var apt = g.apts && g.apts[item.i]; if (!apt) return;
      ATS.item = item; ATS.apt = apt; ATS.tab = 'sale'; ATS.band = 'all'; ATS.more = false; ATS.show = 10; ATS.open = true;
      ensureSheet();
      watchSheetLock();
      var el = $('mdaAptSheet');
      /* v441 — 뒤로가기 보정(hideDirect)으로 display:none·aria-hidden 이 남아 있어도 다시 열린다 */
      el.style.display = '';
      el.setAttribute('aria-hidden', 'false');
      el.classList.add('open');
      D.documentElement.classList.add('apt-sheet-open');
      D.body.classList.add('sg5-modal-open');
      renderSheet(true);
    }).catch(function (e) {
      try { console.warn('[v432] apt', e && e.message); } catch (e2) {}
    });
  }
  function closeApt() {
    var el = $('mdaAptSheet');
    if (el) { el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); }
    D.documentElement.classList.remove('apt-sheet-open');
    D.body.classList.remove('sg5-modal-open');
    ATS.open = false;
  }
  /* v441 — 시트가 앱을 거치지 않고 강제로 숨겨져도(뒤로가기 보정 등) 잠금이 남지 않게 한다.
     잠금(html.apt-sheet-open·body.sg5-modal-open)이 남으면 스크롤이 막히고 하단 탭바가
     사라져 화면이 통째로 멈춘 것처럼 보였다. */
  function watchSheetLock() {
    var el = $('mdaAptSheet');
    if (!el || el.__v441lock) return;
    el.__v441lock = 1;
    var sync = function () {
      if (el.classList.contains('open')) return;
      D.documentElement.classList.remove('apt-sheet-open');
      var ms = $('mdaSheet');
      if (!(ms && ms.classList.contains('open'))) D.body.classList.remove('sg5-modal-open');
      ATS.open = false;
    };
    try { new MutationObserver(sync).observe(el, { attributes: true, attributeFilter: ['class', 'style'] }); } catch (e) {}
  }
  function findIdxByName(name, dong, gu) {
    if (!IDX) return null;
    var cand = IDX.filter(function (x) { return x.n === name && (!gu || x.g === gu); });
    if (dong) { var c2 = cand.filter(function (x) { return x.d === dong; }); if (c2.length) return c2[0]; }
    if (cand.length === 1) return cand[0];
    var sn = shortName(name);
    var c3 = IDX.filter(function (x) { return shortName(x.n) === sn && (!gu || x.g === gu) && (!dong || x.d === dong); });
    return c3[0] || cand[0] || null;
  }

  function renderSheet(resetScroll) {
    var body = $('aptSheetBody'); if (!body || !ATS.apt) return;
    var oldTop = body.scrollTop;
    body.innerHTML = '<div class="apt-head" id="aptHead"></div>'
      + '<div class="apt-tabs" id="aptTabs" role="tablist" aria-label="거래 유형 선택"></div>'
      + '<div class="apt-bands" id="aptBands" role="group" aria-label="평형 선택"></div>'
      + '<div id="aptMain"></div>';
    renderHead();
    renderTabs();
    renderBands();
    renderMainFixed();
    body.scrollTop = resetScroll ? 0 : oldTop;
  }
  function renderHead() {
    var a = ATS.apt, it = ATS.item, k = a.k || {};
    var badges = '<span class="apt-badge blue">' + esc(it.g + ' ' + a.d) + '</span>';
    if (k.hh) badges += '<span class="apt-badge">' + nfmt(k.hh) + '세대</span>';
    if (k.dc) badges += '<span class="apt-badge">' + k.dc + '개동</span>';
    if (k.ud) badges += '<span class="apt-badge">' + esc(k.ud) + ' 준공</span>';
    else if (a.y) badges += '<span class="apt-badge">' + esc(a.y) + '년 준공</span>';
    var html = '<div class="apt-hrow"><div class="apt-ttl"><h2 id="aptSheetTitle">' + esc(a.n) + '</h2><div class="apt-badges">' + badges + '</div></div>'
      + '<div class="apt-hbtns"><button type="button" class="apt-sharebtn" id="aptShare">카톡 공유</button><button type="button" class="apt-x" data-apt-close aria-label="상세 시트 닫기">✕</button></div></div>';
    var h = $('aptHead'); if (h) h.innerHTML = html;
  }
  function renderTabs() {
    var el = $('aptTabs'); if (!el) return;
    var tabs = ['sale', 'jeonse', 'wolse', 'rate'];
    el.innerHTML = tabs.map(function (t) {
      return '<button type="button" role="tab" data-apt-tab="' + t + '" class="' + (ATS.tab === t ? 'on' : '') + '" aria-selected="' + (ATS.tab === t) + '">' + TAB_LAB[t] + '</button>';
    }).join('');
  }
  function renderBands() {
    var el = $('aptBands'); if (!el) return;
    if (ATS.tab === 'rate') { el.hidden = true; el.innerHTML = ''; el.style.display = 'none'; return; }
    el.hidden = false; el.style.display = '';
    var a = ATS.apt; var bands = (a.a || []).slice();
    // 해당 탭 거래가 있는 구간만 (거래 레코드는 최근 N건이라 참고용)
    var rows = rowsOf(ATS.tab);
    var has = {};
    bands.forEach(function (b) { has[b[0]] = true; });
    var html = '<button type="button" data-apt-band="all" class="' + (ATS.band === 'all' ? 'on' : '') + '" aria-pressed="' + (ATS.band === 'all') + '">전체</button>';
    bands.forEach(function (b) {
      var cnt = 0; for (var i = 0; i < rows.length; i++) if (bandK(rows[i].a) === b[0]) cnt++;
      if (!cnt && ATS.band !== b[0]) return;
      html += '<button type="button" data-apt-band="' + b[0] + '" class="' + (ATS.band === b[0] ? 'on' : '') + '" aria-pressed="' + (ATS.band === b[0]) + '">' + esc(b[1]) + '</button>';
    });
    el.innerHTML = html;
  }
  function rowsOf(tab) {
    var a = ATS.apt; if (!a) return [];
    if (tab === 'sale') return (a.s || []).map(function (r) { return { date: r[0], v: r[1], a: r[2], floor: r[3], type: DTYPE[r[4]] || '중개거래' }; });
    if (tab === 'jeonse') return (a.j || []).map(function (r) { return { date: r[0], v: r[1], a: r[2], floor: r[3], type: JTYPE[r[4]] || '신규' }; });
    if (tab === 'wolse') return (a.w || []).map(function (r) { return { date: r[0], v: r[2], dep: r[1], a: r[3], floor: r[4], type: '' }; });
    return [];
  }
  function volRows(tab) {
    var a = ATS.apt;
    if (tab === 'sale') return (a.ms || []).map(function (m) { return [m[0], m[1]]; });
    if (tab === 'jeonse') return (a.mj || []).map(function (m) { return [m[0], m[1]]; });
    if (tab === 'wolse') return (a.mw || []).map(function (m) { return [m[0], m[1]]; });
    return [];
  }
  function trendRows(tab, band, rowsAsc) {
    var a = ATS.apt;
    if (tab === 'sale') {
      if (band === 'all') return (a.ms || []).map(function (m) { return m[2] != null ? { ym: m[0], v: m[2] * 10000 } : null; }).filter(Boolean);
      if (band === '84') return (a.ms || []).map(function (m) { return m[3] != null ? { ym: m[0], v: m[3] * 10000 } : null; }).filter(Boolean);
    }
    if (tab === 'jeonse') {
      if (band === 'all') return (a.mj || []).map(function (m) { return m[2] != null ? { ym: m[0], v: m[2] * 10000 } : null; }).filter(Boolean);
      if (band === '84') return (a.mj || []).map(function (m) { return m[3] != null ? { ym: m[0], v: m[3] * 10000 } : null; }).filter(Boolean);
    }
    if (tab === 'wolse' && band === 'all') return (a.mw || []).map(function (m) { return m[2] != null ? { ym: m[0], v: m[2] } : null; }).filter(Boolean);
    var g = {};
    rowsAsc.forEach(function (r) { var k = r.date.slice(0, 7).replace('-', ''); (g[k] = g[k] || []).push(r.v); });
    return Object.keys(g).sort().map(function (k) { return g[k].length >= 2 ? { ym: k, v: median(g[k]) } : null; }).filter(Boolean);
  }
  function ymToT(ym, mid) { var y = +ym.slice(0, 4), m = +ym.slice(4, 6) - 1; return Date.UTC(y, m, mid ? 15 : 1); }
  var T0 = Date.UTC(2025, 11, 18), T1 = Date.UTC(2026, 11, 16);
  function xf(t) { return Math.max(0, Math.min(1, (t - T0) / (T1 - T0))); }
  function parseT(s) { return Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)); }

  function infoHtml() {
    var a = ATS.apt, it = ATS.item, k = a.k || {}, st = a.st || {};
    var cells = [];
    var ud = k.ud || (a.y ? a.y + '년' : null);
    cells.push({ l: '준공', v: ud || '미확인', e: k.ud ? 'K-apt 사용승인일' : '실거래 건축년도', na: !ud });
    cells.push({ l: '세대수', v: k.hh ? nfmt(k.hh) + '세대' : '미확인', e: k.hh ? (k.dc ? k.dc + '개동' : '') : 'K-apt 미등재', na: !k.hh });
    cells.push({ l: '주차', v: k.park ? nfmt(k.park) + '대' : '미확인', e: k.park && k.hh ? '세대당 ' + (k.park / k.hh).toFixed(2) + '대' : '', na: !k.park });
    cells.push({ l: '난방', v: k.heat || '미확인', e: '', na: !k.heat });
    cells.push({ l: '최근 6개월 평당가', v: st.pp ? nfmt(st.pp) + '만원' : '미확인', e: st.chg != null ? '직전 6개월 대비 ' + sgn(st.chg) + '%' : '', na: !st.pp });
    cells.push({ l: '평균 전세가율', v: st.avgJR != null ? f1(st.avgJR) + '%' : '미확인', e: st.avgJR != null ? '84㎡ 월별 평균' : '', na: st.avgJR == null });
    cells.push({ w: 1, l: '주소', v: (it.g + ' ' + a.d + (a.r ? ' ' + a.r : '')), e: '', na: false });
    cells.push({ w: 1, l: '확인된 전용면적 구성', v: (a.a || []).map(function (b) { return b[1]; }).join(' · ') || '미확인', e: '최근 1년 거래 기준 · 평형 칩에서도 고를 수 있어요', na: !(a.a || []).length });
    if (k.builder) cells.push({ w: 1, l: '시공사', v: k.builder, e: k.hall ? '복도유형 ' + k.hall + (k.mgr ? ' · ' + k.mgr : '') : '', na: false });
    var html = '<div class="apt-card" id="aptInfo"><div class="apt-card-h"><h3>단지 기본정보</h3><span>' + (k.hh ? 'K-apt 공개정보' : '실거래 자료') + '</span></div><div class="apt-grid">';
    cells.forEach(function (c) {
      html += '<div class="apt-cell' + (c.w ? ' w' : '') + '"><small>' + esc(c.l) + '</small><b' + (c.na ? ' class="na"' : '') + '>' + esc(c.v) + '</b>' + (c.e ? '<em>' + esc(c.e) + '</em>' : '') + '</div>';
    });
    html += '</div><p class="apt-note">세대수·동수·주차·난방·시공사·준공일은 <b>K-apt 공동주택관리정보시스템</b>에 공개된 단지에 한해 표시합니다. 공개되지 않은 항목은 추측하지 않고 <b>미확인</b>으로 둡니다. <b>평당가는 공급면적 환산 기준(전용률 73% 적용)</b>의 3.3㎡당 가격입니다.</p></div>';
    return html;
  }
  function compareHtml() {
    var a = ATS.apt, it = ATS.item, st = a.st || {};
    var mine = st.pp;
    var dongList = (IDX || []).filter(function (x) { return x.g === it.g && x.d === a.d && x.p != null; }).slice().sort(function (x, y) { return y.p - x.p; });
    var rank = -1; for (var i = 0; i < dongList.length; i++) if (dongList[i].i === it.i) { rank = i + 1; break; }
    if (rank < 0 && mine != null) { // 인덱스에 없으면 p 기준으로 위치
      rank = 1; for (var j = 0; j < dongList.length; j++) if (dongList[j].p > mine) rank++;
    }
    var dongMed = median(dongList.map(function (x) { return x.p; }));
    var guList = (IDX || []).filter(function (x) { return x.g === it.g && x.p != null; });
    var guMed = median(guList.map(function (x) { return x.p; }));
    var hi = st.hi, lo = st.lo, lat = st.latest;
    var html = '<div class="apt-card" id="aptSummary"><div class="apt-card-h"><h3>시세 요약</h3><span>2026.12.17 기준 · 계약해제 제외</span></div>';
    html += '<div class="apt-kpis">';
    html += '<div class="apt-kpi"><small>최근 실거래가</small><b>' + (lat ? eok(lat[0]) : '—') + '</b><em>' + (lat ? lat[1].replace(/-/g, '.') + ' · ' + lat[2] + '㎡' : '') + '</em></div>';
    html += '<div class="apt-kpi"><small>평균 전세가율</small><b>' + (st.avgJR != null ? f1(st.avgJR) + '%' : '—') + '</b><em>84㎡ · 월별 평균</em></div>';
    html += '<div class="apt-kpi"><small>최근 1년 최고가</small><b>' + (hi ? eok(hi[0]) : '—') + '</b><em>' + (hi ? hi[1].replace(/-/g, '.') + ' · ' + hi[2] + '㎡' : '') + '</em></div>';
    html += '<div class="apt-kpi"><small>최근 1년 최저가</small><b>' + (lo ? eok(lo[0]) : '—') + '</b><em>' + (lo ? lo[1].replace(/-/g, '.') + ' · ' + lo[2] + '㎡' : '') + '</em></div>';
    html += '</div>';
    html += '<div class="apt-cmp"><div class="apt-cmp-h"><b>같은 동 평당가 비교</b><span>' + (rank > 0 && dongList.length ? esc(a.d) + ' ' + dongList.length + '개 단지 중 ' + rank + '위' : '비교 자료 부족') + '</span></div>';
    if (mine != null) {
      var mxv = Math.max(mine, dongMed || 0, guMed || 0) || 1;
      html += '<div class="apt-bar mine"><span>이 단지</span><span class="trk"><span class="fil" style="width:' + Math.max(4, mine / mxv * 100).toFixed(1) + '%"></span></span><b>' + nfmt(mine) + '만</b></div>';
      if (dongMed != null) html += '<div class="apt-bar"><span>' + esc(a.d) + ' 중위</span><span class="trk"><span class="fil" style="width:' + Math.max(4, dongMed / mxv * 100).toFixed(1) + '%;background:#8E8E93"></span></span><b>' + nfmt(dongMed) + '만</b></div>';
      if (guMed != null) html += '<div class="apt-bar"><span>' + esc(it.g) + ' 중위</span><span class="trk"><span class="fil" style="width:' + Math.max(4, guMed / mxv * 100).toFixed(1) + '%;background:#C7C7CC"></span></span><b>' + nfmt(guMed) + '만</b></div>';
      html += '<p class="apt-note">최근 6개월 매매 거래의 <b>평당가 중위값</b> 기준입니다(공급면적 환산 · 전용률 73% 적용). 같은 법정동 단지 가운데 이 단지의 위치를 막대로 비교합니다.</p>';
    } else {
      html += '<p class="apt-note">최근 6개월 매매 거래가 없어 평당가 비교를 표시하지 않습니다.</p>';
    }
    html += '</div></div>';
    return html;
  }
  function rowsByBand() {
    var all = rowsOf(ATS.tab);
    if (ATS.tab === 'rate') return all;
    return ATS.band === 'all' ? all : all.filter(function (r) { return bandK(r.a) === ATS.band; });
  }
  function tableHtml() {
    var a = ATS.apt, tab = ATS.tab, band = ATS.band, more = ATS.more;
    var html = '<div class="apt-card" id="aptTrades"><div class="apt-card-h"><h3>' + (tab === 'rate' ? '월별 전세가율' : '최근 ' + TAB_LAB[tab] + ' 실거래') + '</h3><span>' + (tab === 'rate' ? '84㎡ 중위값 기준' : '국토교통부 실거래 · 계약일 기준') + '</span></div>';
    if (tab === 'rate') {
      var rows = [];
      for (var i = 0; i < MONTHS.length; i++) {
        var ms = a.ms[i], mj = a.mj[i];
        if (ms && mj && ms[3] != null && mj[3] != null) rows.push([MONTHS[i], mj[3] / ms[3] * 100, mj[3], ms[3]]);
      }
      if (!rows.length) return html + '<div class="apt-empty">표본이 3건 이상인 달이 없어 월별 전세가율을 표시하지 않습니다.</div></div>';
      rows.reverse();
      html += '<div class="apt-tblwrap"><table class="apt-tbl"><thead><tr><th>월</th><th>전세가율</th><th>전세 84㎡</th><th>매매 84㎡</th></tr></thead><tbody>';
      rows.forEach(function (r) { html += '<tr><td>' + r[0].slice(0, 4) + '.' + r[0].slice(4) + '</td><td class="v">' + r[1].toFixed(1) + '%</td><td>' + trimNum(r[2], 2) + '억</td><td>' + trimNum(r[3], 2) + '억</td></tr>'; });
      html += '</tbody></table></div>';
      html += '<p class="apt-note">그 달 <b>84㎡ 매매·전세 거래가 각각 3건 이상</b>인 달만 계산해 <b>' + rows.length + '개월</b>입니다(최근 1~11월 중). 표본이 얇은 달은 추정하지 않고 비워 둡니다. 월별 84㎡ 중위값은 단지 상세의 매매·전세 탭에서 그 달 거래를 그대로 볼 수 있습니다.</p>';
      return html + '</div>';
    }
    var rows2 = rowsByBand();
    var total = tab === 'sale' ? a.st.nSale : tab === 'jeonse' ? a.st.nJeonse : a.st.nWolse;
    if (!rows2.length) return html + '<div class="apt-empty">최근 12개월 자료에 선택한 평형의 ' + TAB_LAB[tab] + ' 거래가 없어요.</div></div>';
    if (ATS.show > rows2.length) ATS.show = rows2.length;
    if (ATS.show < 10) ATS.show = Math.min(10, rows2.length);
    var show = rows2.slice(0, ATS.show);
    html += '<div class="apt-tblwrap"><table class="apt-tbl"><thead><tr><th>날짜</th><th>' + (tab === 'wolse' ? '보증금 / 월세' : tab === 'sale' ? '실거래가' : '전세 보증금') + '</th><th>전용면적</th><th>층</th><th>거래유형</th></tr></thead><tbody>';
    show.forEach(function (r) {
      var val; if (tab === 'wolse') val = '<span class="v">' + nfmt(r.dep) + ' / ' + nfmt(r.v) + '</span><small>만원</small>';
      else val = '<span class="v">' + eok(r.v) + '</span><small>' + nfmt(r.v) + '만원</small>';
      var typ = tab === 'wolse' ? '월세' : tab === 'jeonse' ? ('전세' + (r.type ? ' · ' + r.type : '')) : (r.type || '—');
      html += '<tr><td>' + r.date.replace(/-/g, '.') + '</td><td>' + val + '</td><td>' + ar2(r.a) + '㎡<small>' + f1(r.a / 3.3058) + '평</small></td><td>' + fl(r.floor) + '</td><td>' + esc(typ) + '</td></tr>';
    });
    html += '</tbody></table></div>';
    if (rows2.length > ATS.show) html += '<button type="button" class="apt-more" id="aptMore">더보기 · 남은 ' + nfmt(rows2.length - ATS.show) + '건 (50건씩)</button>';
    else if (rows2.length > 10) html += '<button type="button" class="apt-more" id="aptMore">접기</button>';
    html += '<p class="apt-note">최근 12개월 ' + TAB_LAB[tab] + (band === 'all' ? ' <b>전체 ' + nfmt(total) + '건</b>' : ' <b>' + esc(BANDS[band]) + ' ' + nfmt(rows2.length) + '건</b> (탭 전체 ' + nfmt(total) + '건)') + ' 가운데 <b>' + nfmt(show.length) + '건</b>을 표시 중입니다. 잘라 둔 자료는 없고, <b>더보기</b>로 12개월 거래를 끝까지 볼 수 있습니다. 금액 단위는 만원이며 계약해제 거래는 뺐습니다.</p>';
    return html + '</div>';
  }
  function scatterHtml(apt, tab, band, cw) {
    // (svgScatter was designed to return markup; call shared builder)
    return svgScatterBuild(apt, tab, band, cw);
  }
  function svgScatterBuild(apt, tab, band, cw) {
    var Wd = cw, H = 228, volH = 44, gap = 12, totalH = H + gap + volH + 20;
    var L = 44, R = 8, T = 20, B = 20;
    var rows = rowsOf(tab);
    if (band !== 'all') rows = rows.filter(function (r) { return bandK(r.a) === band; });
    var asc = rows.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    if (!asc.length) { APTC = null; return '<div class="apt-empty">최근 12개월 자료에 선택한 평형의 ' + TAB_LAB[tab] + ' 거래가 없어요.</div>'; }
    var vals = asc.map(function (r) { return r.v; });
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals);
    if (mn === mx) { mn = mn * 0.92; mx = mx * 1.08 || mx + 10; }
    var sp = mx - mn; mn = Math.max(0, mn - sp * 0.10); mx = mx + sp * 0.12;
    var plotW = Wd - L - R, plotH = H - T - B;
    function X(t) { return L + xf(t) * plotW; }
    function Y(v) { return T + (1 - (v - mn) / (mx - mn)) * plotH; }
    var fmtV = function (v) { return v >= 10000 ? trimNum(v / 10000, 1) + '억' : Math.round(v) + '만'; };
    var svg = '';
    var gridC = isDark() ? 'rgba(255,255,255,.09)' : 'rgba(60,60,67,.11)';
    var labC = isDark() ? '#A1A1A6' : '#6E6E73';
    for (var g = 0; g <= 3; g++) {
      var gy = T + plotH * g / 3, gv = mx - (mx - mn) * g / 3;
      svg += '<line x1="' + L + '" y1="' + gy.toFixed(1) + '" x2="' + (Wd - R) + '" y2="' + gy.toFixed(1) + '" stroke="' + gridC + '" stroke-width="1"/>';
      svg += '<text x="' + (L - 5) + '" y="' + (gy + 3.5).toFixed(1) + '" text-anchor="end" font-size="9.5" font-weight="700" fill="' + labC + '">' + esc(fmtV(gv)) + '</text>';
    }
    for (var mi = 0; mi < MONTHS.length; mi += 2) {
      var mt = ymToT(MONTHS[mi], false); var mxp = X(mt);
      svg += '<text x="' + mxp.toFixed(1) + '" y="' + (H - 5) + '" font-size="9" font-weight="700" fill="' + labC + '">' + (+MONTHS[mi].slice(4)) + '월</text>';
    }
    var vols = volRows(tab);
    var vbTop = H + gap, vbBot = vbTop + volH;
    var vmax = 1; vols.forEach(function (v) { if (v[1] > vmax) vmax = v[1]; });
    vols.forEach(function (v, i) {
      var s = ymToT(v[0], false), e = i + 1 < MONTHS.length ? ymToT(MONTHS[i + 1], false) : Date.UTC(2026, 11, 1);
      var x0 = X(Math.max(T0, s)), x1 = X(Math.min(T1, e)); var bw = Math.max(2, x1 - x0 - 3);
      var bh = Math.max(1.5, v[1] / vmax * (volH - 3));
      svg += '<rect x="' + (x0 + 1.5).toFixed(1) + '" y="' + (vbBot - bh).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="2" fill="' + (tab === 'sale' ? '#007AFF' : tab === 'jeonse' ? '#5856D6' : '#00A79D') + '" opacity=".34"/>';
    });
    svg += '<text x="' + L + '" y="' + (vbTop - 1) + '" font-size="9" font-weight="700" fill="' + labC + '">월별 거래량</text>';
    var tr = trendRows(tab, band, asc);
    if (tr.length >= 2) {
      var d = '';
      tr.forEach(function (p, i) { var px = X(ymToT(p.ym, true)), py = Y(p.v); d += (i ? 'L' : 'M') + px.toFixed(1) + ' ' + py.toFixed(1); });
      svg += '<path d="' + d + '" fill="none" stroke="#007AFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
      tr.forEach(function (p) { var px = X(ymToT(p.ym, true)), py = Y(p.v); svg += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="3" fill="#fff" stroke="#007AFF" stroke-width="1.8"/>'; });
    }
    var pts = [], maxI = -1, minI = -1;
    /* 점이 많아도 전부 그린다 — 원 지름·투명도만 밀도에 맞춰 조절 */
    var dotR = asc.length > 220 ? 1.7 : asc.length > 120 ? 2.1 : asc.length > 60 ? 2.6 : 3;
    var dotOp = asc.length > 220 ? '.28' : asc.length > 120 ? '.34' : asc.length > 60 ? '.40' : '.46';
    asc.forEach(function (r, i) {
      var px = X(parseT(r.date)), py = Y(r.v);
      if (maxI < 0 || r.v > asc[maxI].v) maxI = i;
      if (minI < 0 || r.v < asc[minI].v) minI = i;
      svg += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="' + dotR + '" fill="' + (isDark() ? 'rgba(142,142,147,' + dotOp + ')' : 'rgba(60,60,67,' + dotOp + ')') + '"/>';
      var tip;
      if (tab === 'wolse') tip = '<b>월 ' + nfmt(r.v) + '만원</b><i>' + r.date.replace(/-/g, '.') + ' · 보증금 ' + nfmt(r.dep) + '만 · ' + ar2(r.a) + '㎡ · ' + fl(r.floor) + '</i>';
      else tip = '<b>' + eok(r.v) + '</b><i>' + r.date.replace(/-/g, '.') + ' · ' + ar2(r.a) + '㎡ · ' + fl(r.floor) + (r.type ? ' · ' + r.type : '') + '</i>';
      pts.push({ x: px, y: py, html: tip });
    });
    function pin(i, col, txt, below) {
      if (i < 0) return '';
      var r = asc[i], px = X(parseT(r.date)), py = Y(r.v);
      var tw = 10; for (var c = 0; c < txt.length; c++) tw += /[0-9.]/.test(txt[c]) ? 5.2 : (txt[c] === ' ' ? 2.6 : 8.8);
      var lx = Math.max(L, Math.min(Wd - R - tw, px - tw / 2));
      var ly = below ? py + 9 : py - 25; ly = Math.max(1, Math.min(H - 18, ly));
      var s = '';
      s += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="4.2" fill="' + col + '" stroke="#fff" stroke-width="1.5"/>';
      s += '<line x1="' + px.toFixed(1) + '" y1="' + (below ? py + 4 : py - 4).toFixed(1) + '" x2="' + px.toFixed(1) + '" y2="' + (below ? ly : ly + 16).toFixed(1) + '" stroke="' + col + '" stroke-width="1"/>';
      s += '<rect x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" width="' + tw.toFixed(1) + '" height="16" rx="8" fill="' + col + '"/>';
      s += '<text x="' + (lx + tw / 2).toFixed(1) + '" y="' + (ly + 11.3).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">' + esc(txt) + '</text>';
      return s;
    }
    svg += pin(maxI, '#D70015', (tab === 'wolse' ? '최고 월 ' : '최고 ') + won(asc[maxI].v), false);
    svg += pin(minI, '#0066CC', (tab === 'wolse' ? '최저 월 ' : '최저 ') + won(asc[minI].v), true);
    APTC = { wd: Wd, h: totalH, pts: pts, inner: svg };
    var leg = '<div class="apt-legend"><span><i class="hi"></i>최고가</span><span><i class="lo"></i>최저가</span><span><i class="tr"></i>월별 중위 추세</span><span>' + (tab === 'wolse' ? '점 = 개별 월세' : '점 = 개별 실거래') + '</span></div>';
    var totN = tab === 'sale' ? apt.st.nSale : tab === 'jeonse' ? apt.st.nJeonse : apt.st.nWolse;
    return '<div class="apt-chart" id="aptChart" data-apt-chart="1"><svg viewBox="0 0 ' + Wd + ' ' + totalH + '" style="display:block;width:100%;height:auto"></svg><div class="apt-rule"></div><div class="apt-tip"></div></div>'
      + leg + '<p class="apt-note"><b>점을 짚거나 옆으로 끌면</b> 그 거래의 금액·면적·층이 위에 뜹니다. 점 <b>' + nfmt(asc.length) + '개 = ' + (band === 'all' ? '이 단지 최근 12개월 ' + TAB_LAB[tab] + ' 거래 전부' : esc(BANDS[band]) + ' 최근 12개월 ' + TAB_LAB[tab] + ' 거래 전부') + '</b>이고(탭 전체 ' + nfmt(totN) + '건), <b>최고·최저 핀도 이 전체 거래</b>에서 뽑았습니다. 추세선은 월별 중위값(온전한 1~11월)입니다.</p>';
  }
  /* rate chart also needs inner injection -> adjust svgRate quickly */
  function svgRateBuild(apt) {
    var pts = [];
    for (var i = 0; i < MONTHS.length; i++) {
      var ms = apt.ms[i], mj = apt.mj[i];
      if (ms && mj && ms[3] != null && mj[3] != null && ms[3] > 0) pts.push({ ym: MONTHS[i], rate: mj[3] / ms[3] * 100, sale: ms[3], jeonse: mj[3] });
    }
    if (pts.length < 2) { APTC = null; return '<div class="apt-empty">최근 12개월 84㎡ 매매·전세 표본이 3건 이상인 달이 2개 미만이라 전세가율 추이를 그리지 않습니다.</div>'; }
    var main = $('aptMain'); var cw = Math.max(248, (main ? main.clientWidth : 340) - 4);
    var Wd = cw, H = 208, L = 40, R = 10, T = 20, B = 22;
    var vals = pts.map(function (p) { return p.rate; });
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals);
    mn = Math.min(50, Math.floor(Math.min(mn - 4, 60))); mx = Math.max(75, Math.ceil(mx + 4));
    var plotW = Wd - L - R, plotH = H - T - B;
    function X(ym) { var y = +ym.slice(0, 4), m = +ym.slice(4, 6) - 1; var t = Date.UTC(y, m, 15); return L + xf(t) * plotW; }
    function Y(v) { return T + (1 - (v - mn) / (mx - mn)) * plotH; }
    var gridC = isDark() ? 'rgba(255,255,255,.09)' : 'rgba(60,60,67,.11)';
    var labC = isDark() ? '#A1A1A6' : '#6E6E73';
    var svg = '';
    if (mn <= 60) svg += '<rect x="' + L + '" y="' + Y(60).toFixed(1) + '" width="' + plotW + '" height="' + Math.max(0, (T + plotH) - Y(60)).toFixed(1) + '" fill="rgba(0,167,157,.10)"/>';
    if (mx >= 70) svg += '<rect x="' + L + '" y="' + T + '" width="' + plotW + '" height="' + Math.max(0, Y(70) - T).toFixed(1) + '" fill="rgba(215,0,21,.08)"/>';
    [60, 70].forEach(function (lv) {
      if (lv < mn || lv > mx) return;
      svg += '<line x1="' + L + '" y1="' + Y(lv).toFixed(1) + '" x2="' + (Wd - R) + '" y2="' + Y(lv).toFixed(1) + '" stroke="' + (lv === 60 ? '#00A79D' : '#D70015') + '" stroke-width="1" stroke-dasharray="4 3" opacity=".75"/>';
      svg += '<text x="' + (Wd - R - 2) + '" y="' + (Y(lv) - 4).toFixed(1) + '" text-anchor="end" font-size="9" font-weight="700" fill="' + (lv === 60 ? '#00796B' : '#C93400') + '">' + (lv === 60 ? '좋음 60%' : '유의 70%') + '</text>';
    });
    for (var g = 0; g <= 2; g++) {
      var gy = T + plotH * g / 2, gv = mx - (mx - mn) * g / 2;
      svg += '<line x1="' + L + '" y1="' + gy.toFixed(1) + '" x2="' + (Wd - R) + '" y2="' + gy.toFixed(1) + '" stroke="' + gridC + '" stroke-width="1"/>';
      svg += '<text x="' + (L - 5) + '" y="' + (gy + 3.5).toFixed(1) + '" text-anchor="end" font-size="9.5" font-weight="700" fill="' + labC + '">' + Math.round(gv) + '%</text>';
    }
    pts.forEach(function (p, i) { if (i % 2 === 0) svg += '<text x="' + X(p.ym).toFixed(1) + '" y="' + (H - 5) + '" font-size="9" font-weight="700" fill="' + labC + '">' + (+p.ym.slice(4)) + '월</text>'; });
    var d = '';
    pts.forEach(function (p, i) { var px = X(p.ym), py = Y(p.rate); d += (i ? 'L' : 'M') + px.toFixed(1) + ' ' + py.toFixed(1); });
    var first = pts[0], last = pts[pts.length - 1];
    var area = d + 'L' + X(last.ym).toFixed(1) + ' ' + (T + plotH) + 'L' + X(first.ym).toFixed(1) + ' ' + (T + plotH) + 'Z';
    svg += '<path d="' + area + '" fill="rgba(88,86,214,.12)"/>';
    svg += '<path d="' + d + '" fill="none" stroke="#5856D6" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
    var spts = [];
    pts.forEach(function (p) {
      var px = X(p.ym), py = Y(p.rate);
      svg += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="3.4" fill="#fff" stroke="#5856D6" stroke-width="2"/>';
      spts.push({ x: px, y: py, html: '<b>' + p.rate.toFixed(1) + '%</b><i>2026.' + p.ym.slice(4) + ' · 전세 ' + p.jeonse.toFixed(2) + '억 / 매매 ' + p.sale.toFixed(2) + '억</i>' });
    });
    var lp = spts[spts.length - 1];
    var capTxt = last.rate.toFixed(1) + '%'; var cwid = 46;
    var cx2 = Math.max(L, Math.min(Wd - R - cwid, lp.x - cwid / 2));
    svg += '<rect x="' + cx2.toFixed(1) + '" y="' + Math.max(1, lp.y - 26).toFixed(1) + '" width="' + cwid + '" height="18" rx="9" fill="#5856D6"/><text x="' + (cx2 + cwid / 2).toFixed(1) + '" y="' + (Math.max(1, lp.y - 26) + 12.5).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">' + capTxt + '</text>';
    APTC = { wd: Wd, h: H, pts: spts, inner: svg };
    return '<div class="apt-chart" id="aptChart" data-apt-chart="1"><svg viewBox="0 0 ' + Wd + ' ' + H + '" style="display:block;width:100%;height:auto"></svg><div class="apt-rule"></div><div class="apt-tip"></div></div>'
      + '<p class="apt-note"><b>전세가율 = 같은 달 전용 80~88㎡ 전세 보증금 중위 ÷ 매매 거래금액 중위</b>입니다. 60% 이하는 좋음, 70% 이상은 유의로 표시하고 표본이 3건 미만인 달은 뺐습니다. 점을 짚으면 그 달의 값이 뜹니다.</p>';
  }
  function renderMainFixed() {
    var el = $('aptMain'); if (!el || !ATS.apt) return;
    var a = ATS.apt, tab = ATS.tab, band = ATS.band;
    var chartTitle = tab === 'rate' ? '전세가율 추이' : (TAB_LAB[tab] + ' 실거래 산점도 · 추세 · 거래량');
    var chartSub = tab === 'rate' ? '84㎡ · 매매·전세 각 3건 이상인 달' : (band === 'all' ? '전체 평형 · 최근 12개월' : BANDS[band] + ' · 최근 12개월');
    lastChartW = el.clientWidth || 0;
    el.innerHTML = '<div class="apt-card" id="aptChartCard"><div class="apt-card-h"><h3>' + esc(chartTitle) + '</h3><span>' + esc(chartSub) + '</span></div><div id="aptChartSlot"></div></div>'
      + infoHtml() + compareHtml() + tableHtml();
    var slot = $('aptChartSlot'); if (!slot) return;
    slot.innerHTML = tab === 'rate' ? svgRateBuild(a) : scatterHtml(a, tab, band, Math.max(248, (el.clientWidth || 340) - 4));
    var sv = el.querySelector('#aptChart svg');
    if (sv && APTC && APTC.inner) sv.innerHTML = APTC.inner;
  }

  /* ── 차트 스크러빙 ─────────────────────────────────────────────────── */
  var activeChart = false, hideTimer = 0;
  function chartBox() { return $('aptChart'); }
  function showChartAt(clientX) {
    var box = chartBox(); if (!box || !APTC || !APTC.pts || !APTC.pts.length) return;
    var rect = box.getBoundingClientRect(); if (!rect.width) return;
    var sc = rect.width / APTC.wd;
    var vx = (clientX - rect.left) / sc;
    var best = 1e9, bi = 0;
    for (var i = 0; i < APTC.pts.length; i++) { var d = Math.abs(APTC.pts[i].x - vx); if (d < best) { best = d; bi = i; } }
    var p = APTC.pts[bi];
    var rule = box.querySelector('.apt-rule'), tip = box.querySelector('.apt-tip');
    if (!rule || !tip) return;
    rule.style.top = (0) + 'px'; rule.style.height = (APTC.h * sc) + 'px';
    rule.style.left = (p.x * sc) + 'px'; rule.style.opacity = '1';
    tip.innerHTML = p.html;
    tip.style.opacity = '1';
    var tw = tip.offsetWidth || 120;
    var cx = p.x * sc, cy = p.y * sc;
    var left = Math.max(tw / 2 + 1, Math.min(rect.width - tw / 2 - 1, cx));
    tip.style.left = left + 'px';
    var below = cy < 64;
    tip.style.top = (below ? cy + 16 : cy - 8) + 'px';
    tip.style.transform = below ? 'translate(-50%,0)' : 'translate(-50%,-100%)';
    activeChart = true;
  }
  function hideChartTip() {
    var box = chartBox(); if (!box) return;
    var rule = box.querySelector('.apt-rule'), tip = box.querySelector('.apt-tip');
    if (rule) rule.style.opacity = '0'; if (tip) tip.style.opacity = '0';
    activeChart = false;
  }

  /* ── 공유 ───────────────────────────────────────────────────────────── */
  function shareApt() {
    var a = ATS.apt, it = ATS.item; if (!a) return;
    var st = a.st || {};
    var lines = ['[' + a.n + ' · ' + it.g + ' ' + a.d + ']'];
    if (st.latest) lines.push('최근 실거래 ' + eok(st.latest[0]) + ' (' + st.latest[2] + '㎡, ' + st.latest[1] + ')');
    if (st.pp) lines.push('최근 6개월 평당가 ' + nfmt(st.pp) + '만원 (공급면적 환산 · 전용률 73%)' + (st.chg != null ? ' · ' + sgn(st.chg) + '%' : ''));
    if (st.avgJR != null) lines.push('평균 전세가율 ' + f1(st.avgJR) + '%');
    var liveBase = (typeof window.sg5LiveBase === 'function') ? window.sg5LiveBase() : 'https://kikikikida-source.github.io/seogeumsa5-guide/';
    var url = liveBase + '#sg5MarketDataAnalysis';
    try {
      /* v521 — 카톡 말풍선에는 주소만 (요약 문구는 아래 복사 경로에 남긴다) */
      if (navigator.share) { navigator.share({ url: url })['catch'](function () {}); return; }
    } catch (e) {}
    var text = lines.concat([url]).join('\n');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        var pr = navigator.clipboard.writeText(text);
        if (pr && pr['catch']) pr['catch'](function () {});
        aptToast('요약 문구를 복사했어요. 카톡에 붙여넣기 하세요.'); return;
      }
    } catch (e2) {}
    aptToast('공유를 지원하지 않아요.');
  }

  /* ── 이벤트 ─────────────────────────────────────────────────────────── */
  function onDocClick(e) {
    var t = e.target; if (!t || !t.closest) return;
    var a;
    /* 시트 닫기 */
    if (t.closest('[data-apt-close]')) { closeApt(); return; }
    if (t.closest('#aptShare')) { shareApt(); return; }
    if ((a = t.closest('[data-apt-tab]'))) {
      var tab = a.getAttribute('data-apt-tab');
      if (tab === ATS.tab) return;
      ATS.tab = tab; ATS.band = 'all'; ATS.more = false; ATS.show = 10;
      renderTabs(); renderBands(); renderMainFixed(); return;
    }
    if ((a = t.closest('[data-apt-band]'))) {
      ATS.band = a.getAttribute('data-apt-band'); ATS.more = false; ATS.show = 10;
      renderBands(); renderMainFixed(); return;
    }
    if (t.closest('#aptMore')) {
      var all = rowsByBand();
      if (ATS.show >= all.length) { ATS.show = 10; } else { ATS.show = Math.min(all.length, ATS.show + 50); }
      ATS.more = ATS.show < all.length; renderMainFixed(); return;
    }
    /* 검색 자동완성 */
    if ((a = t.closest('.mda-sug-it'))) { var i = +a.getAttribute('data-sug-i'); selectSuggestion(SUG.items[i]); return; }
    if (t.closest('#mdaSearchClr')) {
      var inp = $('mdaSearch'); if (inp) { inp.value = ''; inp.focus(); }
      $('mdaSearchClr').hidden = true; closeSuggest(); return;
    }
    /* 주요 생활권 칩 */
    if ((a = t.closest('[data-mda-zone]'))) {
      var zk = a.getAttribute('data-mda-zone'); var z = null;
      for (var zi = 0; zi < ZONES.length; zi++) if (ZONES[zi].k === zk) z = ZONES[zi];
      if (!z) return;
      var stz = state();
      if (stz && stz.tab !== 'region' && W.sg5MarketData && typeof W.sg5MarketData.setTab === 'function') { try { W.sg5MarketData.setTab('region'); } catch (e) {} }
      if (stz && stz.region !== z.gu && W.sg5MarketData && typeof W.sg5MarketData.setRegion === 'function') { try { W.sg5MarketData.setRegion(z.gu); } catch (e2) {} }
      DONG.gu = z.gu; DONG.dong = '전체'; DONG.zone = z;
      refreshDongChips(); refreshZoneChips();
      var pz = $('mdaPane'); if (pz) pz.setAttribute('data-dv', '');
      applyDongView(); return;
    }
    /* 구·군 버튼을 직접 누르면 생활권 칩을 푼다 (v430 핸들러 다음에 실행) */
    if (t.closest('[data-mda-region]') && !t.closest('[data-mda-dong]')) {
      DONG.zone = null; DONG.dong = '전체';
      refreshDongChips(); refreshZoneChips();
      var pr = $('mdaPane'); if (pr) pr.setAttribute('data-dv', '');
      applyDongView(); return;
    }
    /* 법정동 칩 */
    if ((a = t.closest('[data-mda-dong]'))) {
      DONG.dong = a.getAttribute('data-mda-dong'); DONG.zone = null;
      refreshDongChips(); refreshZoneChips();
      var pane = $('mdaPane'); if (pane) pane.setAttribute('data-dv', '');
      applyDongView(); return;
    }
    /* 동 뷰 단지 클릭 */
    if ((a = t.closest('#mdaDongView [data-apt-id]'))) {
      var id = a.getAttribute('data-apt-id'); if (IDX_MAP[id]) openApt(IDX_MAP[id]); return;
    }
    /* 상세 다시 열기 */
    if (t.closest('#mdaDetailOpen')) {
      var st = state(); if (!st || !st.pick) return;
      var dong = ''; var dEl = D.querySelector('#mdaDetail .mda-dt-dong'); if (dEl) dong = dEl.textContent.trim();
      var gu = st.region === '부산 전체' ? null : st.region;
      var found = findIdxByName(st.pick, dong, gu);
      if (found) openApt(found);
      return;
    }
    /* 히트맵 블록 → 상세 시트 */
    if ((a = t.closest('#sg5MarketDataAnalysis [data-mda-cell]'))) {
      var name = a.getAttribute('data-mda-cell'), aria = a.getAttribute('aria-label') || '';
      var stt = state() || {};
      var findIt = function () {
        if (!IDX) return null;
        var gu = stt.region === '부산 전체' ? null : stt.region;
        var cand = IDX.filter(function (x) { return x.n === name && (!gu || x.g === gu); });
        if (cand.length === 1) return cand[0];
        if (cand.length > 1) {
          for (var k = 0; k < cand.length; k++) if (aria.indexOf(cand[k].d) >= 0) return cand[k];
          return cand[0];
        }
        var sn = shortName(name);
        var c2 = IDX.filter(function (x) { return shortName(x.n) === sn && (!gu || x.g === gu); });
        return c2[0] || null;
      };
      loadIndex().then(function () { var it = findIt(); if (it) setTimeout(function () { openApt(it); }, 30); });
      return;
    }
    /* 표 행 → 상세 시트 */
    var tr = t.closest('#sg5MarketDataAnalysis .mda-tbl tbody tr');
    if (tr) {
      var td = tr.querySelector('td'); if (!td) return;
      var nm = (td.childNodes[0] && td.childNodes[0].textContent || '').trim();
      var sp = td.querySelector('span'); var dg = sp ? sp.textContent.trim() : '';
      var st2 = state() || {}; var gu2 = st2.region === '부산 전체' ? null : st2.region;
      loadIndex().then(function () {
        var it = null;
        if (IDX) {
          it = IDX.filter(function (x) { return shortName(x.n) === nm && (!gu2 || x.g === gu2) && (!dg || x.d === dg); })[0]
            || IDX.filter(function (x) { return x.n === nm && (!gu2 || x.g === gu2); })[0] || null;
        }
        if (it) openApt(it);
      });
      return;
    }
  }
  function onDocInput(e) {
    var t = e.target;
    if (t && t.id === 'mdaSearch') {
      var q = t.value || '';
      var clr = $('mdaSearchClr'); if (clr) clr.hidden = !q;
      if (!IDX) { loadIndex().then(function () { renderSuggest(buildSuggest(q), q); }); return; }
      renderSuggest(buildSuggest(q), q);
    }
  }
  function onDocKey(e) {
    var t = e.target;
    if (t && t.id === 'mdaSearch') {
      if (e.key === 'ArrowDown') { if (SUG.items.length) { highlightSug(SUG.hi + 1); e.preventDefault(); } return; }
      if (e.key === 'ArrowUp') { if (SUG.items.length) { highlightSug(SUG.hi - 1); e.preventDefault(); } return; }
      if (e.key === 'Enter') { if (SUG.items.length) { selectSuggestion(SUG.items[SUG.hi >= 0 ? SUG.hi : 0]); e.preventDefault(); } return; }
      if (e.key === 'Escape') { closeSuggest(); t.blur(); return; }
    }
    if (e.key === 'Escape') { if (ATS.open) { closeApt(); e.preventDefault(); } }
  }
  function onPointer(e) {
    var t = e.target;
    if (t && t.closest && t.closest('#aptChart')) {
      if (e.type === 'pointerdown' || e.type === 'pointermove') {
        if (hideTimer) { clearTimeout(hideTimer); hideTimer = 0; }
        if (e.type === 'pointermove' && !activeChart && e.pointerType === 'mouse') showChartAt(e.clientX);
        else if (e.type === 'pointerdown') { if (e.pointerType !== 'mouse') e.preventDefault(); showChartAt(e.clientX); }
        else showChartAt(e.clientX);
      } else {
        if (hideTimer) clearTimeout(hideTimer);
        hideTimer = setTimeout(hideChartTip, 2600);
      }
      return;
    }
    /* 검색창 밖 탭 → 자동완성 닫기 */
    if (e.type === 'pointerdown' && !t.closest('.mda-srchwrap')) closeSuggest();
  }
  var lastChartW = 0;
  function onResize() {
    if (!ATS.open || !ATS.apt) return;
    clearTimeout(onResize._t);
    onResize._t = setTimeout(function () {
      if (!ATS.open || !ATS.apt) return;
      var el = $('aptMain'); if (!el) return;
      var w = el.clientWidth || 0;
      if (Math.abs(w - lastChartW) < 2 && $('aptChart')) return;   /* 높이만 바뀐 리사이즈(주소창 등)는 다시 그리지 않는다 */
      renderMainFixed();
    }, 200);
  }

  /* ── 관찰 + 부팅 ────────────────────────────────────────────────────── */
  function ensureUI() {
    if (!$('sg5MarketDataAnalysis')) return;
    ensureSearchBar();
    refreshDongChips();
    refreshZoneChips();
    applyDongView();
    ensureDetailButton();
    if (IDX) { var inp = $('mdaSearch'); if (inp && (inp.value || '').trim()) { /* keep */ } }
  }
  var moT = 0;
  function scheduleUI() {
    clearTimeout(moT);
    moT = setTimeout(function () { try { ensureUI(); } catch (e) { try { console.warn('[v432] ui', e && e.message); } catch (e2) {} } }, 40);
  }
  function boot() {
    style();
    D.addEventListener('click', onDocClick, true);
    D.addEventListener('input', onDocInput, true);
    D.addEventListener('keydown', onDocKey, true);
    D.addEventListener('pointerdown', onPointer, true);
    D.addEventListener('pointermove', onPointer, true);
    D.addEventListener('pointerup', onPointer, true);
    D.addEventListener('pointercancel', onPointer, true);
    W.addEventListener('resize', onResize);
    loadIndex();
    try {
      var host = $('sg5MarketDataBody') || D.body;
      new MutationObserver(scheduleUI).observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-theme', 'data-i', 'hidden'] });
    } catch (e) {}
    [200, 700, 1500, 2800, 4500].forEach(function (ms) { setTimeout(scheduleUI, ms); });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);

  W.sg5AptDetail = {
    open: openApt, close: closeApt, state: ATS, dong: DONG,
    /* v433 — 3단계 지역 조회가 같은 인덱스·구 데이터·동 뷰를 그대로 쓴다 */
    index: function () { return IDX; },
    loadIndex: loadIndex, loadGu: loadGu, refresh: ensureUI,
    dongs: function (gu) {
      var s = {};
      (IDX || []).forEach(function (x) { if (x.g === gu) s[x.d] = 1; });
      return Object.keys(s).sort(function (a, b) { return a.localeCompare(b, 'ko'); });
    },
    openByName: function (name, dong, gu) { return loadIndex().then(function () { var it = findIdxByName(name, dong, gu); if (it) openApt(it); return it; }); }
  };
})();
