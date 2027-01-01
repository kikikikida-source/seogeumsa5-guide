/* ============================================================================
   v562 · 홈 정리(오늘의 신문 위로 · 소통·사랑방 맨 아래) + 구·군 대표 아파트
           신고가(우측 미니 그래프)
   v563(2027-01-01) · 4×5 구·군 타일 카토그램(#v562Carto)은 실제 부산광역시
           법정동 경계 지도(js/sg5-v563-dongmap.js · #v563DongMap)로 바뀌었다.
           이 파일은 홈 정리 · 오늘의 신문 날짜/날씨 서브줄 · 대표 신고가만 맡고,
           신고가의 구·군 필터를 window.sg5HighFilter 로 열어 v563 지도와 잇는다.
   ────────────────────────────────────────────────────────────────────────────
   사용자 요청(2027-01-01)
     ① "오늘의 신문이 이중으로 나오네. 밑에 이미지까지 나오는 오늘의 신문을 위로
        올리고 기존꺼는 삭제해줘"        → v559 의 텍스트 전용 #v559NewsCard 제거(v559
        파일에서 만들지 않음) · 아래 지면 섹션 #v545SecNews(썸네일·요약 29건)를
        #v545SecMy(내 리포트) 바로 아래로 올림(v546 ORDER). 이 파일이 그 섹션
        상단에 날짜·부산 날씨·미세먼지 한 줄(#v562NewsWx)을 서브줄로 합친다 —
        오늘의 신문 섹션은 홈에 딱 1개.
     ② "소통 사랑방은 가장 아래로 내려주고" → #v545SecComm 을 홈 맨 아래
        (반응 바 바로 위)로 내림(v546 ORDER).
     ③ "부산광역시 구역별 대표하는 아파트 신고가 뜨면 신고가를 띄워줘 우측에 작은
        그래프도 같이 띄워줘" → 시세·실거래 바로 아래 #v562High — 구·군별 대표
        신고가 1곳(가격·거래일·전용㎡/평·직전 최고 대비 상승폭) + 최근 1년 실거래
        흐름 스파크라인(SVG, 마지막 신고가 점 강조). 누르면 기존 단지 상세 시트
        (sg5AptDetail.openByName)가 열린다.
     ④ "서울인데 부산도 지도상 구역별 색상으로 저렇게 표시해줄 수 있을까?"
        → #v562Carto — 부산 16개 구·군을 실제 지리 방향에 맞춘 4×5 타일 지도로 놓고
        구·군별 매매 / 전세 변동률을 빨강(상승)~회색(보합)~파랑(하락)으로 칠한다.
        타일을 누르면 아래 신고가 목록이 그 구·군만 보이도록 거른다(다시 누르면 해제).
   ─ 데이터(전부 실제 스냅샷에서 계산 · 임의 수치 없음) ──────────────────────
     · data/busan-newhigh.json       ← scripts/build_busan_newhigh.py 가 data/apts
       (국토부 실거래 매매, 계약일 2025-12-18~2026-12-17, 계약해제 제외)에서 계산 —
       단지·전용면적 구간별 12개월 실거래 3건 이상, 가장 최근 거래가 직전 최고가를
       넘어선 '신고가 갱신' 가운데 계약일이 최근 30일 안인 것. 구·군 대표 1곳은
       그 구 신고가 거래 중 금액이 가장 큰 단지.
     · data/busan-region-rates.json  ← 같은 스크립트가 data/busan-marketdata.json 의
       대표 단지 등락률(매매)과 data/apts 의 전세 실거래(같은 대표 단지)로 계산 —
       직전 6개월(2025-12-18~2026-05-31) → 최근 6개월(2026-06-01~11-30) 평당가
       중위값 등락률(거래 건수 가중평균). data/asil(아실)에는 구·군별 가격 변동률이
       없어(구별 최고가 순위 1행뿐) 쓰지 않았다.
     · 두 JSON 은 /workspace/asil-snapshot/update.sh(매일 05:40 아실 스냅샷 갱신)가
       갱신 뒤 build_busan_newhigh.py 를 다시 돌려 최신 스냅샷으로 다시 만든다.
       이 스크립트는 매 로드마다 그 JSON 을 network-first 로 읽어 바로 그린다.
   ─ 원칙 ─────────────────────────────────────────────────────────────────────
     · 기존 섹션·기능(오늘의 신문 29건, 4×2 퀵메뉴 11페이지 스와이프, 내 리포트
       시트, 기사 모달 openNewsModal, 단지 상세 sg5AptDetail)은 그대로 둔다.
     · 새 이동 경로를 만들지 않는다 — 단지 상세는 sg5AptDetail.openByName,
       구간 이동은 sg5JumpTo 를 그대로 쓴다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5V562h) return;
  window.__sg5V562h = 1;

  var D = document, W = window;

  function $(id) { return D.getElementById(id); }
  function qs(s, r) { try { return (r || D).querySelector(s); } catch (e) { return null; } }
  function qsa(s, r) { try { return [].slice.call((r || D).querySelectorAll(s)); } catch (e) { return []; } }
  function txt(n) { return n ? String(n.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function isDark() { return (D.documentElement.getAttribute('data-theme') || '') === 'dark'; }

  /* v563 — 이 파일이 만드는 #v562High(대표 아파트 신고가)의 구·군 필터를 밖(v563 지도)에서
     읽고 걸 수 있게 연다. 지도에서 구·군을 고르면 set('금정구'), 전체로 돌아오면 set('').
     신고가 카드 자체의 ✕ 필터 해제를 누르면 onChange('') 가 불려 지도도 전체로 돌아간다. */
  var ST = { filterGu: '', high: null, highErr: false, loading: false };
  W.sg5HighFilter = {
    get: function () { return ST.filterGu; },
    set: function (g) {
      g = g || '';
      if (ST.filterGu === g) return;
      ST.filterGu = g;
      paintHigh();
    },
    onChange: null
  };

  /* ── 스타일 ─────────────────────────────────────────────────────────── */
  var CSS = `
/* ① 홈 정리 — v559 텍스트 카드는 v562 부터 만들지 않는다(혹시 남아 있으면 숨김) */
html:root[data-theme] body #pane-home #v559NewsCard{display:none !important;}

/* ② 오늘의 신문 — 날짜 · 부산 날씨 · 미세먼지 한 줄 (v559 카드에서 옮겨 온 서브줄) */
#v545SecNews .v562-wx{display:flex;align-items:center;flex-wrap:wrap;gap:5px 6px;margin:0 0 4px;padding:8px 10px;border-radius:14px;background:var(--v545-tile,#F4F5F7);}
#v545SecNews .v562-wx-date{font-size:12.5px;font-weight:900;letter-spacing:-.02em;line-height:1.2;color:var(--v545-ink,#1C1C1E);white-space:nowrap;font-variant-numeric:tabular-nums;}
#v545SecNews .v562-wx-t{font-size:15px;font-weight:900;letter-spacing:-.03em;line-height:1.2;color:var(--v545-ink,#1C1C1E);font-variant-numeric:tabular-nums;white-space:nowrap;}
#v545SecNews .v562-wx-c{font-size:12.5px;font-weight:800;letter-spacing:-.02em;line-height:1.2;color:var(--v545-sub,#48484A);white-space:nowrap;}
#v545SecNews .v562-wx-b{display:inline-flex;align-items:center;min-height:22px;padding:0 8px;border-radius:999px;background:rgba(59,74,99,.10);color:var(--v545-sub,#48484A);font-size:11px;font-weight:800;letter-spacing:-.02em;line-height:1;white-space:nowrap;}
#v545SecNews .v562-wx-b.g-good{background:#E8F7F0;color:#1B7A50;}
#v545SecNews .v562-wx-b.g-mid{background:#EBF3FF;color:#2A61C4;}
#v545SecNews .v562-wx-b.g-bad,#v545SecNews .v562-wx-b.g-worst{background:#FDEEF2;color:#BA3458;}
:root[data-theme="dark"] #v545SecNews .v562-wx-b.g-good{background:rgba(110,231,183,.18);color:#6EE7B7;}
:root[data-theme="dark"] #v545SecNews .v562-wx-b.g-mid{background:rgba(147,197,253,.18);color:#93C5FD;}
:root[data-theme="dark"] #v545SecNews .v562-wx-b.g-bad,:root[data-theme="dark"] #v545SecNews .v562-wx-b.g-worst{background:rgba(253,164,175,.18);color:#FDA4AF;}

/* ③ v562 카드 공통 */
:root[data-theme] .rv-pane > section.section.v545-sec.v562-sec{margin:0 0 10px;padding:12px 14px 10px;scroll-margin-top:72px;}
.v562-sec .v562-sub{margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:-.02em;line-height:1.45;color:var(--v545-dim,#636366);word-break:keep-all;}
.v562-sec .v562-note{margin:7px 0 0;font-size:11.5px;font-weight:700;letter-spacing:-.01em;line-height:1.45;color:var(--v545-dim,#636366);word-break:keep-all;}
.v562-sec .v562-src{margin:6px 0 2px;padding-top:7px;border-top:1px solid var(--v545-line,rgba(60,60,67,.10));font-size:11px;font-weight:600;letter-spacing:-.01em;line-height:1.5;color:var(--v545-dim,#636366);word-break:keep-all;}
.v562-sec .v562-wait{padding:10px 0 8px;font-size:12.5px;font-weight:700;line-height:1.5;color:var(--v545-dim,#636366);}
.v562-sec .v562-sh{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;}

/* ⑤ 대표 아파트 신고가 — 행 + 우측 스파크라인 */
.v562-fchip{display:inline-flex;align-items:center;gap:3px;min-height:36px;margin:0 0 4px;padding:0 13px;border:0;border-radius:999px;background:var(--v545-chip-on-bg,#3468D1);color:var(--v545-chip-on-fg,#fff);font-family:inherit;font-size:12.5px;font-weight:800;letter-spacing:-.02em;cursor:pointer;-webkit-tap-highlight-color:transparent;}
.v562-fchip i{font-style:normal;font-weight:900;}
#v562HList{display:flex;flex-direction:column;}
.v562-hr{display:flex;align-items:center;gap:8px;width:100%;min-height:56px;padding:8px 0;border:0;border-top:1px solid var(--v545-line,rgba(60,60,67,.10));background:transparent;text-align:left;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;}
.v562-hr:first-child{border-top:0;}
.v562-hr:active .v562-hr-nm,.v562-hr:active .v562-hr-p b{opacity:.7;}
.v562-hr-b{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:1px;}
.v562-hr-t{display:flex;align-items:center;gap:5px;min-width:0;}
.v562-bdg{flex:0 0 auto;display:inline-flex;align-items:center;min-height:19px;padding:0 6px;border-radius:6px;background:rgba(52,104,209,.10);color:var(--v545-link,#3468D1);font-size:10.5px;font-weight:900;letter-spacing:-.02em;line-height:1;white-space:nowrap;font-style:normal;}
.v562-hr-nm{flex:1 1 auto;min-width:0;font-size:14.5px;font-weight:900;letter-spacing:-.035em;line-height:1.3;color:var(--v545-ink,#1C1C1E);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.v562-hr-s{display:block;font-size:11.5px;font-weight:700;letter-spacing:-.02em;line-height:1.4;color:var(--v545-dim,#636366);word-break:keep-all;}
.v562-hr-p{display:flex;align-items:baseline;flex-wrap:wrap;gap:1px 6px;margin-top:1px;}
.v562-hr-p b{font-size:16px;font-weight:900;letter-spacing:-.035em;line-height:1.25;color:var(--v545-ink,#1C1C1E);font-variant-numeric:tabular-nums;white-space:nowrap;}
.v562-up{font-size:12px;font-weight:900;letter-spacing:-.02em;line-height:1.25;color:#C9271C;white-space:nowrap;font-variant-numeric:tabular-nums;}
:root[data-theme="dark"] .v562-up{color:#FF8A80;}
.v562-prev{font-size:11px;font-weight:700;letter-spacing:-.01em;line-height:1.25;color:var(--v545-dim,#636366);white-space:nowrap;font-variant-numeric:tabular-nums;}
.v562-spark{flex:0 0 auto;width:60px;height:34px;display:block;}
.v562-hna{padding:9px 0 3px;border-top:1px solid var(--v545-line,rgba(60,60,67,.10));font-size:12px;font-weight:700;letter-spacing:-.02em;line-height:1.45;color:var(--v545-dim,#636366);}
.v562-hna b{font-weight:900;color:var(--v545-sub,#48484A);}

@media (max-width:385px){
  .v562-spark{width:54px;height:32px;}
  .v562-hr-nm{font-size:14px;}
  .v562-hr-p b{font-size:15px;}
}
`;

  function injectCss() {
    if ($('sg5V562Css')) return;
    var st = D.createElement('style');
    st.id = 'sg5V562Css';
    st.textContent = CSS;
    (D.head || D.documentElement).appendChild(st);
  }

  /* ── ① 오늘의 신문 — 날짜·날씨·대기질 서브줄 ─────────────────────────── */
  var WG = ['일', '월', '화', '수', '목', '금', '토'];
  function todayLabel() {
    var d = new Date();
    return d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + ' (' + WG[d.getDay()] + ')';
  }
  function readDate() {
    var el = qs('#newsPaperRoot .np-date');
    if (el) {
      var sp = el.querySelectorAll('span');
      for (var i = sp.length - 1; i >= 0; i--) {
        var t = txt(sp[i]);
        if (/\d{4}\.\s*\d{1,2}\.\s*\d{1,2}/.test(t)) return t;
      }
    }
    return todayLabel();
  }
  function readWeather() {
    var card = qs('#newsPaperRoot .np-wcard');
    if (!card) return null;
    var temp = txt(card.querySelector('.np-wtemp'));
    var cond = txt(card.querySelector('.np-wcond'));
    var badges = [].slice.call(card.querySelectorAll('.np-badge')).map(function (b) {
      var t = txt(b);
      if (!t) return null;
      var m = String(b.className || '').match(/g-(good|mid|bad|worst)/);
      return { t: t, g: m ? m[1] : '' };
    }).filter(function (b) { return b && /좋음|보통|나쁨|%/.test(b.t); });
    if (!temp && !cond) return null;
    return { temp: temp, cond: cond, badges: badges };
  }
  function paintNewsWx() {
    var sec = $('v545SecNews');
    if (!sec) return;
    var wx = $('v562NewsWx');
    if (!wx) {
      wx = D.createElement('div');
      wx.id = 'v562NewsWx';
      wx.className = 'v562-wx';
      wx.setAttribute('role', 'group');
      wx.setAttribute('aria-label', '오늘의 신문 날짜와 부산 날씨·대기질');
      var sh = sec.querySelector('.v545-sh');
      if (sh && sh.parentNode === sec) sec.insertBefore(wx, sh.nextSibling);
      else sec.insertBefore(wx, sec.firstChild);
    } else if (wx.parentNode !== sec) {
      var sh2 = sec.querySelector('.v545-sh');
      if (sh2 && sh2.parentNode === sec) sec.insertBefore(wx, sh2.nextSibling);
      else sec.insertBefore(wx, sec.firstChild);
    }
    var data = { d: readDate(), w: readWeather() };
    var sig = JSON.stringify(data);
    if (wx.__v562sig === sig) return;
    wx.__v562sig = sig;
    var h = '';
    if (data.d) h += '<span class="v562-wx-date">' + esc(data.d) + '</span>';
    if (data.w) {
      if (data.w.temp) h += '<span class="v562-wx-t">' + esc(data.w.temp) + '</span>';
      if (data.w.cond) h += '<span class="v562-wx-c">' + esc(data.w.cond) + '</span>';
      data.w.badges.forEach(function (b) {
        h += '<span class="v562-wx-b' + (b.g ? ' g-' + b.g : '') + '">' + esc(b.t) + '</span>';
      });
    }
    wx.innerHTML = h;
  }

  /* ── 날짜·표기 도우미 (신고가 카드에서 쓴다) ───────────────────────── */
  function dot(s) {
    if (!s) return '';
    var p = String(s).split('-');
    return p.length === 3 ? p[0] + '.' + p[1] + '.' + p[2] : s;
  }
  function dotShort(s) {
    if (!s) return '';
    var p = String(s).split('-');
    return p.length === 3 ? p[1] + '.' + p[2] : s;
  }
  function pct1(v) {
    return (isFinite(Number(v)) ? Number(v) : 0).toFixed(1);
  }

  /* ── ③ 대표 아파트 신고가 ──────────────────────────────────────────── */
  function highShell() {
    return '' +
      '<div class="v562-sh"><span class="v545-sh-t v545-sh-static" id="v562HighT" role="heading" aria-level="2">부산 구·군 대표 아파트 신고가</span>' +
        '<span class="v545-sh-c" id="v562HighCnt"></span></div>' +
      '<p class="v562-sub" id="v562HighSub">불러오는 중…</p>' +
      '<div id="v562Filter" hidden></div>' +
      '<div class="v562-hlist" id="v562HList" aria-live="polite"></div>' +
      '<p class="v562-src" id="v562HighSrc"></p>';
  }
  function sparkSvg(top) {
    var pts = (top.series || []).filter(function (p) { return p && p[1]; });
    if (pts.length < 2) return '';
    var Wd = 62, Hd = 34, pT = 5, pB = 6, pL = 3, pR = 5;
    var t0 = Date.parse(pts[0][0]), t1 = Date.parse(pts[pts.length - 1][0]);
    var lo = Infinity, hi = -Infinity;
    pts.forEach(function (p) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; });
    var span = (hi - lo) || 1;
    var xy = pts.map(function (p) {
      var t = t1 > t0 ? (Date.parse(p[0]) - t0) / (t1 - t0) : 0.5;
      var x = pL + t * (Wd - pL - pR);
      var y = pB + (1 - (p[1] - lo) / span) * (Hd - pT - pB);
      return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
    });
    var line = xy.map(function (c, i) { return (i ? 'L' : 'M') + c[0] + ' ' + c[1]; }).join(' ');
    var base = Hd - pB + 1;
    var area = 'M' + xy[0][0] + ' ' + base + ' ' + xy.map(function (c) { return 'L' + c[0] + ' ' + c[1]; }).join(' ') +
      ' L' + xy[xy.length - 1][0] + ' ' + base + ' Z';
    var lineC = isDark() ? '#7FB8FF' : '#3468D1';
    var areaC = isDark() ? 'rgba(127,184,255,.18)' : 'rgba(52,104,209,.12)';
    var dotC = isDark() ? '#FF8A80' : '#D92D20';
    var ringC = isDark() ? '#1C1C1E' : '#FFFFFF';
    var showDots = xy.length <= 24;
    var h = '<svg class="v562-spark-svg" viewBox="0 0 ' + Wd + ' ' + Hd + '" width="' + Wd + '" height="' + Hd + '" aria-hidden="true" focusable="false">';
    h += '<path d="' + area + '" fill="' + areaC + '"/>';
    h += '<path d="' + line + '" fill="none" stroke="' + lineC + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';
    if (showDots) {
      xy.slice(0, -1).forEach(function (c) {
        h += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="1.25" fill="' + lineC + '"/>';
      });
    }
    var last = xy[xy.length - 1];
    h += '<circle cx="' + last[0] + '" cy="' + last[1] + '" r="4.2" fill="' + dotC + '" opacity=".2"/>';
    h += '<circle cx="' + last[0] + '" cy="' + last[1] + '" r="2.7" fill="' + dotC + '" stroke="' + ringC + '" stroke-width="1.2"/>';
    h += '</svg>';
    return h;
  }
  function highRow(x) {
    var t = x.top;
    var aria = x.g + ' ' + t.name + ', 전용 ' + t.area + '제곱미터 ' + t.pyeong + '평, 신고가 ' + t.priceText + ', ' + dot(t.date) + ' 거래, 직전 최고 ' +
      t.prevText + ' 대비 ' + t.diffText + ' 상승 ' + pct1(t.chgPct) + '퍼센트. 단지 상세 보기';
    return '<button type="button" class="v562-hr" data-v562-hi="' + esc(x.g) + '" aria-label="' + esc(aria) + '">' +
      '<span class="v562-hr-b">' +
        '<span class="v562-hr-t"><em class="v562-bdg">' + esc(x.g) + '</em><b class="v562-hr-nm">' + esc(t.name) + '</b></span>' +
        '<span class="v562-hr-s">' + esc(t.dong) + ' · 전용 ' + esc(t.area) + '㎡(' + esc(t.pyeong) + '평) · ' + esc(dotShort(t.date)) + ' 거래</span>' +
        '<span class="v562-hr-p"><b>' + esc(t.priceText) + '</b><span class="v562-up">▲ ' + esc(t.diffText) + ' (+' + esc(pct1(t.chgPct)) + '%)</span><span class="v562-prev">직전 최고 ' + esc(t.prevText) + '</span></span>' +
      '</span>' +
      '<span class="v562-spark" aria-hidden="true">' + sparkSvg(t) + '</span>' +
    '</button>';
  }
  function paintHigh() {
    var list = $('v562HList');
    if (!list) return;
    var sub = $('v562HighSub');
    if (!ST.high) {
      if (ST.highErr) { list.innerHTML = '<div class="v562-wait">신고가를 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.</div>'; if (sub) sub.textContent = ''; }
      return;
    }
    var Hd = ST.high;
    var guArr = Hd.gu || [];
    var withTop = guArr.filter(function (x) { return !!x.top; });
    var cnt = $('v562HighCnt');
    if (cnt) cnt.textContent = withTop.length + '개 구';
    if (sub) {
      sub.textContent = '국토부 실거래 · 최근 ' + Hd.recent.days + '일(' + dot(Hd.recent.from) + '~' + dot(Hd.recent.to) + ') · ' +
        '12개월 내 최고가를 넘어선 실거래 · ' + dot(Hd.asOf) + ' 기준';
    }
    var src = $('v562HighSrc');
    if (src) {
      src.textContent = '출처 · 국토교통부 실거래가 공개시스템 자료제공 CSV(아파트 매매, 계약일 2025-12-18~2026-12-17, 계약해제 제외). ' +
        '단지·전용면적 구간별 12개월 거래 3건 이상일 때 가장 최근 거래가 직전 최고가를 넘어선 경우만(같은 값은 제외). ' +
        '구·군 대표 1곳은 그 구의 신고가 거래 가운데 금액이 가장 큰 단지입니다. 오른쪽 그래프는 그 단지·평형대 최근 1년 실거래 가격 흐름이고, 오른쪽 끝 점이 신고가입니다.';
    }
    var fl = $('v562Filter');
    if (fl) {
      if (ST.filterGu) {
        fl.hidden = false;
        fl.innerHTML = '<button type="button" class="v562-fchip" data-v562-clear aria-label="' + esc(ST.filterGu) + ' 필터 해제 — 전체 구 보기">' + esc(ST.filterGu) + '만 보는 중 <i aria-hidden="true">✕</i></button>';
      } else {
        fl.hidden = true;
        fl.innerHTML = '';
      }
    }
    var rows = guArr.filter(function (x) { return !!x.top && (!ST.filterGu || x.g === ST.filterGu); });
    var h = rows.map(highRow).join('');
    if (!rows.length) {
      h += '<div class="v562-hna"><b>' + esc(ST.filterGu || '') + '</b> — 최근 ' + Hd.recent.days + '일 신고가가 없습니다.' + (ST.filterGu === '중구' ? ' (거래 표본이 적은 구입니다)' : '') + '</div>';
    } else if (!ST.filterGu) {
      var none = guArr.filter(function (x) { return !x.top; });
      none.forEach(function (x) {
        h += '<div class="v562-hna"><b>' + esc(x.g) + '</b> — 최근 ' + Hd.recent.days + '일 신고가 없음' + (x.g === '중구' ? ' (거래 표본이 적은 구입니다)' : '') + '</div>';
      });
    }
    list.innerHTML = h;
  }

  /* ── 섹션 자리 ───────────────────────────────────────────────────────── */
  function ensureSections() {
    var pane = $('pane-home');
    if (!pane) return;
    if (!$('v562High')) {
      var h = D.createElement('section');
      h.className = 'section v545-sec v562-sec';
      h.id = 'v562High';
      h.setAttribute('aria-labelledby', 'v562HighT');
      h.innerHTML = highShell();
      pane.appendChild(h);
      paintHigh();
    }
  }

  /* ── 데이터 ──────────────────────────────────────────────────────────── */
  function loadJson(url) {
    return fetch(url, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('http_' + r.status);
      return r.json();
    });
  }
  function loadData() {
    if (ST.loading || ST.high) return;
    ST.loading = true;
    loadJson('data/busan-newhigh.json?v=5630').then(function (j) {
      ST.high = j; ST.highErr = false; ST.loading = false; paintHigh();
    }).catch(function () { ST.highErr = true; ST.loading = false; paintHigh(); });
  }
  function maybeRetry() {
    /* 실패한 쪽만 천천히 다시 (홈이 보일 때만) */
    if (ST.loading) return;
    if (!ST.high && ST.highErr) loadData();
  }

  /* ── 동작 ────────────────────────────────────────────────────────────── */
  function topOf(gu) {
    if (!ST.high) return null;
    var found = null;
    (ST.high.gu || []).forEach(function (x) { if (x.g === gu) found = x; });
    return found && found.top ? found.top : null;
  }
  function openAptOf(gu) {
    var t = topOf(gu);
    if (!t) return;
    try {
      if (W.sg5AptDetail && typeof W.sg5AptDetail.openByName === 'function') {
        W.sg5AptDetail.openByName(t.name, t.dong, gu);
        return;
      }
    } catch (e) {}
    if (typeof W.sg5JumpTo === 'function') W.sg5JumpTo('daily');
  }

  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-v562-clear]')) {
      e.preventDefault();
      ST.filterGu = '';
      paintHigh();
      try {
        if (W.sg5HighFilter && typeof W.sg5HighFilter.onChange === 'function') W.sg5HighFilter.onChange('');
      } catch (e3) {}
      return;
    }
    var row = t.closest('.v562-hr[data-v562-hi]');
    if (row) {
      e.preventDefault();
      openAptOf(row.getAttribute('data-v562-hi'));
      return;
    }
  }, false);

  /* ── 시작 ────────────────────────────────────────────────────────────── */
  function tick() {
    injectCss();
    paintNewsWx();
    ensureSections();
    loadData();
  }
  function start() {
    tick();
    [0, 120, 300, 700, 1200, 2000, 3200, 5000, 7500, 10500].forEach(function (ms) { setTimeout(tick, ms); });
    var nr = $('newsPaperRoot');
    if (nr && W.MutationObserver) {
      try { new W.MutationObserver(function () { paintNewsWx(); }).observe(nr, { childList: true, subtree: true }); } catch (e) {}
    }
    var pane = $('pane-home');
    if (pane && W.MutationObserver) {
      try { new W.MutationObserver(function () { ensureSections(); paintNewsWx(); }).observe(pane, { childList: true }); } catch (e) {}
    }
    /* 테마 변경(라이트↔다크) → 타일·스파크 색을 다시 계산 */
    if (W.MutationObserver) {
      try {
        new W.MutationObserver(function () { paintHigh(); }).observe(D.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      } catch (e) {}
    }
    D.addEventListener('visibilitychange', function () { if (!D.hidden) { tick(); maybeRetry(); } });
    /* 오프라인이었다 돌아오면 실패한 쪽만 다시 */
    W.addEventListener('online', function () { maybeRetry(); });
    setInterval(function () { if (!D.hidden) maybeRetry(); }, 15000);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
})();
