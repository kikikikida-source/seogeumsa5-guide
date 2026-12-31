/* ═══════════════════════════════════════════════════════════════════════════
   v240 · iOS 인포그래픽 3차 — 12종 (신호등 / Bento / 스펙 링 / 갭 차트 / 분포 바
                                    / 카테고리 바 / 스파크라인 / 파일 앱 / 링·게이지
                                    / 오행 밸런스 / 탭 탄성 / 시트 물리)
   ───────────────────────────────────────────────────────────────────────────
    1) 주택수별 세금 신호등            #taxDiagnosis  취득세·양도세·지위승계 3단계 등 + 보유기간 타임라인
    2) 핵심 팩트·조합원 권리 Bento 타일 #facts · #rights  글래스 타일 + 탭 시 상세 펼침
    3) 사업 개요·공정 스펙 링           #rgSummary · #progress  고시 건축계획 스펙 + 8단계 진행 링
    4) 조합원가 vs 일반분양가 갭 차트   #compare  양방향 갭 차트 + 절감액 하이라이트
    5) 부산 정비사업 단계 분포 바 (전체 구역 수는 칩 합계에서 계산)  #busanRdev · #neighbor  세그먼트 클릭 → 기존 단계 필터
    6) 오늘의 신문 카테고리 비율 바      #news  Apple News 스타일 미니 바 + 스프링 필터
    7) 오늘의 시황 미니 스파크라인       #daily  매매·전세·전세가율 + 전월 대비 배지
    8) 고시·공문 iOS 파일 앱 스타일      #archive · #vault  파일 타입 배지·쪽수·용량·날짜 + PDF 줌 모프
    9) 출석 '완벽한 한 달' 링 · OX 퀴즈 #attendance · #loungeHealthQuiz  링·불꽃 배지 + 스프링 바운스·정답률
   10) 오늘의 운세 오행 밸런스           #fortune  다섯 기운 균형 + 행운 컬러·숫자 글래스 칩
   11) 5개 탭 탄성 슬라이드 & 패럴랙스    .rv-pane   기존 showTab 속도·스크롤·기사 터치 유지
   12) 전 모달 iOS 시트 물리 통일        4종 모달   blur 없이 scale(.97) 물러남 + 속도 비례 드래그

   · 기존 UI·계산은 건드리지 않고, 화면의 원본 DOM 값만 읽어 시각 레이어를 더한다.
   · 숫자 카운트업은 쓰지 않는다(v204 끔). 모션은 그래픽에만.
   · v234·v239 인포그래픽 24종, v239 기사 터치 1:1, v236 이중 블러 제거는 그대로 둔다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v240ios3) return;
  window.__sg5v240ios3 = 1;

  var V = 'v240';
  var REDUCED = false;
  try { REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  /* ── 도구 ─────────────────────────────────────────────────────────── */
  function $(id) { return document.getElementById(id); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function num(v, d) { v = parseFloat(String(v == null ? '' : v).replace(/,/g, '')); return isFinite(v) ? v : d; }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function n0(n) { return Math.round(Number(n) || 0).toLocaleString(); }
  function txt(el, sel) {
    var e = typeof el === 'string' ? $(el) : el;
    if (sel && e) e = e.querySelector(sel);
    return e ? String(e.textContent || '').replace(/\s+/g, ' ').trim() : '';
  }
  function eok(n) {
    n = Math.round(Number(n) || 0);
    var neg = n < 0; n = Math.abs(n);
    var e = Math.floor(n / 1e8), m = Math.round((n % 1e8) / 1e4);
    var s = e && m ? e + '억 ' + m.toLocaleString() + '만' : (e ? e + '억' : m.toLocaleString() + '만');
    return (neg ? '−' : '') + s;
  }
  function parseMoney(s) {
    s = String(s || '').replace(/\s/g, '').replace(/^약/, '');
    if (!s || s === '—' || s === '-' || /대상\s*아님|없음/.test(s)) return 0;
    var e = 0, m = 0, w = 0, mm;
    if ((mm = s.match(/([\d,]+(?:\.\d+)?)억/))) e = parseFloat(mm[1].replace(/,/g, ''));
    if ((mm = s.match(/([\d,]+(?:\.\d+)?)만/))) m = parseFloat(mm[1].replace(/,/g, ''));
    if (e && !m) {
      /* "2억 8,500" 처럼 '만'을 생략한 축 눈금 표기 */
      var rest = s.replace(/^[\d,.]+\s*억/, '').match(/([\d,]{2,})/);
      if (rest) m = parseFloat(rest[1].replace(/,/g, ''));
    }
    if (!e && !m && (mm = s.match(/([\d,]+(?:\.\d+)?)원/))) w = parseFloat(mm[1].replace(/,/g, ''));
    if (!e && !m && !w) return num(s, 0);
    return e * 1e8 + m * 1e4 + w;
  }
  function haptic() { try { if (navigator.vibrate) navigator.vibrate(5); } catch (e) {} }
  function printf(n) { return Math.round(Number(n) || 0).toLocaleString(); }
  function moneyShort(n) {
    n = Number(n) || 0;
    if (n >= 1e8) return (Math.round(n / 1e6) / 100).toFixed(2).replace(/\.?0+$/, '') + '억';
    return Math.round(n / 1e4).toLocaleString() + '만';
  }

  /* 헤더가 붙은 카드 */
  function cardShell(cls, icon, eyebrow, title, dek) {
    var d = document.createElement('div');
    d.className = 'ig3-card ' + (cls || '');
    d.innerHTML =
      '<div class="ig3-head">'
      + '<span class="ig3-ic"><svg class="ic" aria-hidden="true" focusable="false"><use href="#' + esc(icon || 'i-sparkle') + '"></use></svg></span>'
      + '<div class="ig3-htx">'
      + '<p class="ig3-eyebrow">' + esc(eyebrow) + '</p>'
      + '<p class="ig3-title">' + esc(title) + '</p>'
      + (dek ? '<p class="ig3-dek">' + esc(dek) + '</p>' : '')
      + '</div></div>'
      + '<div class="ig3-body"></div>';
    return d;
  }
  function body(el) { return el.querySelector('.ig3-body'); }
  function pill(text, cls) { return '<span class="ig3-pill ' + (cls || '') + '">' + esc(text) + '</span>'; }
  function ringSvg(pct, size, w, cls, inner) {
    var p = clamp(pct, 0, 100);
    var r = (size - w) / 2, c = 2 * Math.PI * r;
    return '<svg class="ig3-ring ' + (cls || '') + '" viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true">'
      + '<circle class="ig3-ring-bg" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke-width="' + w + '"></circle>'
      + '<circle class="ig3-ring-fg" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke-width="' + w + '"'
      + ' stroke-linecap="round" stroke-dasharray="' + (c * p / 100).toFixed(2) + ' ' + c.toFixed(2) + '"'
      + ' transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"></circle>'
      + (inner ? '<text class="ig3-ring-tx" x="50%" y="50%" dominant-baseline="central" text-anchor="middle">' + esc(inner) + '</text>' : '')
      + '</svg>';
  }
  function whenVisible(el, fn) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { safe(fn); return; }
    var io = new IntersectionObserver(function (es) {
      for (var i = 0; i < es.length; i++) {
        if (es[i].isIntersecting) { io.disconnect(); safe(fn); return; }
      }
    }, { rootMargin: '160px 0px' });
    io.observe(el);
  }
  function safe(fn) { try { return fn(); } catch (e) { if (window.console && console.warn) console.warn('[v240]', e && e.message); } }

  /* ═══════════════════════════════════════════════════════════════════
     스타일
     ═══════════════════════════════════════════════════════════════════ */
  var CSS = `
/* ── 공통 토큰 ─────────────────────────────────────────────────────── */
.ig3-card {
  --i3-ink: #1c1c1e; --i3-sub: #8a8a8e; --i3-ter: #c7c7cc;
  --i3-line: rgba(60,60,67,.10); --i3-track: rgba(120,120,128,.16);
  --i3-soft: rgba(120,120,128,.10); --i3-glass: rgba(255,255,255,.74);
  --i3-blue: #0a84ff; --i3-green: #34c759; --i3-amber: #ff9f0a;
  --i3-red: #ff3b30; --i3-indigo: #5e5ce6; --i3-teal: #30b0c7; --i3-purple: #bf5af2;
  position: relative; margin: 14px 0 6px; padding: 15px 14px 14px;
  border-radius: 22px; background: #fff; border: 1px solid var(--i3-line);
  box-shadow: 0 1px 1px rgba(15,42,74,.04), 0 12px 30px -24px rgba(15,42,74,.42);
  font-family: "Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, "SF Pro Text",
    "Apple SD Gothic Neo", "Noto Sans KR", system-ui, sans-serif;
  color: var(--i3-ink);
  overflow: hidden; box-sizing: border-box; max-width: 100%;
  container-type: inline-size;
}
.ig3-card * { box-sizing: border-box; }
.ig3-tn, .ig3-spec-c .v, .ig3-fmeta b, .ig3-spark .v, .ig3-oh-v, .ig3-ringc .tx b, .ig3-tl-v, .ig3-dist-l b, .ig3-hl-h span, .ig3-gap-top b, .ig3-gapfill b { font-variant-numeric: tabular-nums; -webkit-font-feature-settings: "tnum" 1; font-feature-settings: "tnum" 1; }
html[data-theme="dark"] .ig3-card {
  --i3-ink: #f2f2f7; --i3-sub: #9d9da6; --i3-ter: #5c5c66;
  --i3-line: rgba(255,255,255,.10); --i3-track: rgba(255,255,255,.14);
  --i3-soft: rgba(255,255,255,.075); --i3-glass: rgba(28,28,30,.72);
  background: linear-gradient(180deg, #1c1c1e, #151517);
  border-color: rgba(255,255,255,.09);
  box-shadow: 0 1px 1px rgba(0,0,0,.4), 0 18px 40px -28px rgba(0,0,0,.9);
}
.ig3-head { display: flex; align-items: flex-start; gap: 10px; margin: 0 0 11px; }
.ig3-ic {
  flex: 0 0 auto; width: 32px; height: 32px; border-radius: 11px; display: inline-flex;
  align-items: center; justify-content: center;
  background: linear-gradient(160deg, rgba(10,132,255,.16), rgba(90,200,250,.09));
  color: var(--i3-blue); box-shadow: inset 0 0 0 1px rgba(10,132,255,.10);
}
.ig3-ic .ic { width: 16px; height: 16px; }
html[data-theme="dark"] .ig3-ic { background: linear-gradient(160deg, rgba(10,132,255,.24), rgba(90,200,250,.10)); color: #64d2ff; }
.ig3-htx { min-width: 0; flex: 1 1 auto; }
.ig3-eyebrow { margin: 0 0 2px; font-size: .63rem; font-weight: 800; letter-spacing: .03em; color: var(--i3-blue); line-height: 1.2; }
html[data-theme="dark"] .ig3-eyebrow { color: #64d2ff; }
.ig3-title { margin: 0; font-size: .96rem; font-weight: 800; letter-spacing: -.025em; line-height: 1.28; color: var(--i3-ink); word-break: keep-all; }
.ig3-dek { margin: 3px 0 0; font-size: .69rem; font-weight: 600; letter-spacing: -.01em; color: var(--i3-sub); line-height: 1.42; word-break: keep-all; }
.ig3-note { margin: 11px 0 0; font-size: .63rem; line-height: 1.55; color: var(--i3-sub); font-weight: 500; word-break: keep-all; }
.ig3-note b { color: var(--i3-ink); font-weight: 800; }
.ig3-pill {
  display: inline-flex; align-items: center; gap: 4px; min-height: 21px; padding: 2px 8px;
  border-radius: 999px; font-size: .62rem; font-weight: 800; letter-spacing: -.01em; white-space: nowrap;
  background: var(--i3-soft); color: var(--i3-ink);
}
.ig3-pill.blue { background: rgba(10,132,255,.13); color: #0a63c4; }
html[data-theme="dark"] .ig3-pill.blue { background: rgba(10,132,255,.24); color: #8fd0ff; }
.ig3-pill.green { background: rgba(52,199,89,.16); color: #1f7a35; }
html[data-theme="dark"] .ig3-pill.green { background: rgba(52,199,89,.20); color: #7ee89b; }
.ig3-pill.amber { background: rgba(255,159,10,.17); color: #9a5300; }
html[data-theme="dark"] .ig3-pill.amber { background: rgba(255,159,10,.22); color: #ffcf7a; }
.ig3-pill.red { background: rgba(255,59,48,.14); color: #bd1a15; }
html[data-theme="dark"] .ig3-pill.red { background: rgba(255,59,48,.22); color: #ff9c94; }
.ig3-pill.grey { background: var(--i3-soft); color: var(--i3-sub); }
.ig3-div { height: 1px; background: var(--i3-line); margin: 11px 0; border: 0; }
.ig3-src { margin: 9px 0 0; font-size: .585rem; line-height: 1.5; color: var(--i3-sub); font-weight: 500; word-break: keep-all; }
.ig3-src b { color: var(--i3-ink); font-weight: 700; }

/* ── 링 공통 ──────────────────────────────────────────────────────── */
.ig3-ring { display: block; width: 100%; height: 100%; overflow: visible; }
.ig3-ring-bg { stroke: var(--i3-track); }
.ig3-ring-fg { stroke: var(--i3-blue); transition: stroke-dasharray .7s cubic-bezier(.2,.9,.3,1); }
.ig3-ring-tx { font-size: 10px; font-weight: 800; fill: var(--i3-ink); letter-spacing: -.02em; }

/* ── ① 세금 신호등 ─────────────────────────────────────────────────── */
.ig3-tl-verdict { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin: 0 0 10px; }
.ig3-tl-verdict b { font-size: .82rem; font-weight: 800; letter-spacing: -.03em; color: var(--i3-ink); word-break: keep-all; }
.ig3-tl { display: flex; flex-direction: column; gap: 9px; }
.ig3-tl-it { min-width: 0; }
.ig3-tl-row {
  display: grid; grid-template-columns: 58px 1fr 66px; align-items: center; gap: 8px;
  padding: 8px 9px; border-radius: 13px; background: var(--i3-soft);
}
.ig3-tl-k { font-size: .66rem; font-weight: 800; color: var(--i3-ink); letter-spacing: -.02em; white-space: nowrap; }
.ig3-lamps { display: flex; align-items: center; gap: 6px; }
.ig3-lamp { width: 13px; height: 13px; border-radius: 999px; background: var(--i3-track); position: relative; flex: 0 0 auto; }
.ig3-lamp.g.on { background: var(--i3-green); box-shadow: 0 0 0 3px rgba(52,199,89,.16), 0 0 10px rgba(52,199,89,.55); }
.ig3-lamp.a.on { background: var(--i3-amber); box-shadow: 0 0 0 3px rgba(255,159,10,.16), 0 0 10px rgba(255,159,10,.5); }
.ig3-lamp.r.on { background: var(--i3-red); box-shadow: 0 0 0 3px rgba(255,59,48,.16), 0 0 10px rgba(255,59,48,.5); }
.ig3-lamp.b.on { background: var(--i3-blue); box-shadow: 0 0 0 3px rgba(10,132,255,.16), 0 0 10px rgba(10,132,255,.45); }
.ig3-lamp.on::after { content: ''; position: absolute; inset: 0; border-radius: inherit; animation: ig3Pulse 2.4s ease-in-out infinite; }
@keyframes ig3Pulse { 0%,100% { box-shadow: 0 0 0 0 rgba(255,255,255,0); } 50% { box-shadow: 0 0 0 3px rgba(255,255,255,.22); } }
.ig3-tl-v { font-size: .61rem; font-weight: 800; text-align: right; letter-spacing: -.01em; white-space: nowrap; }
.ig3-tl-v.g { color: #1f7a35; } .ig3-tl-v.a { color: #9a5300; } .ig3-tl-v.r { color: #bd1a15; } .ig3-tl-v.b { color: #0a63c4; }
html[data-theme="dark"] .ig3-tl-v.g { color: #7ee89b; }
html[data-theme="dark"] .ig3-tl-v.a { color: #ffcf7a; }
html[data-theme="dark"] .ig3-tl-v.r { color: #ff9c94; }
html[data-theme="dark"] .ig3-tl-v.b { color: #8fd0ff; }
.ig3-tl-detail { margin: 5px 2px 0; font-size: .62rem; line-height: 1.5; color: var(--i3-sub); font-weight: 600; word-break: keep-all; }
.ig3-tl-detail b { color: var(--i3-ink); font-weight: 800; }

/* 보유기간 타임라인 */
.ig3-hl { margin: 13px 0 0; padding-top: 2px; }
.ig3-hl-h { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin: 0 0 8px; }
.ig3-hl-h b { font-size: .68rem; font-weight: 800; color: var(--i3-ink); letter-spacing: -.02em; }
.ig3-hl-h span { font-size: .6rem; font-weight: 700; color: var(--i3-sub); }
.ig3-hl-track { position: relative; height: 10px; border-radius: 999px; background: var(--i3-track); margin: 14px 6px 21px; }
.ig3-hl-fill { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 999px; background: linear-gradient(90deg, rgba(52,199,89,.55), rgba(52,199,89,.85)); transition: width .55s cubic-bezier(.2,.9,.3,1); }
.ig3-hl-fill.short { background: linear-gradient(90deg, rgba(255,159,10,.55), rgba(255,159,10,.85)); }
.ig3-hl-tick { position: absolute; top: -3px; width: 2px; height: 16px; background: rgba(120,120,128,.5); border-radius: 2px; }
.ig3-hl-tick i {
  position: absolute; top: 18px; left: 50%; transform: translateX(-50%);
  font-size: .55rem; font-style: normal; font-weight: 700; color: var(--i3-sub); white-space: nowrap;
}
.ig3-hl-mark {
  position: absolute; top: -4px; width: 15px; height: 15px; margin-left: -7.5px; border-radius: 999px;
  background: #fff; box-shadow: 0 0 0 3px rgba(10,132,255,.85), 0 2px 8px rgba(10,132,255,.4);
  transition: left .55s cubic-bezier(.2,.9,.3,1);
}
html[data-theme="dark"] .ig3-hl-mark { background: #0b0b0d; }


/* ── ② Bento ──────────────────────────────────────────────────────── */
.ig3-bento { display: grid; grid-template-columns: repeat(auto-fit, minmax(118px, 1fr)); gap: 7px; align-items: start; }
.ig3-tile {
  position: relative; text-align: left; padding: 10px 10px 9px; border-radius: 15px;
  background: var(--i3-soft); border: 1px solid transparent; color: inherit; font: inherit;
  transition: transform .2s cubic-bezier(.2,1.25,.4,1), background .18s, border-color .18s;
  width: 100%; cursor: pointer; min-width: 0;
}
.ig3-tile:active { transform: scale(.972); }
.ig3-tile .ig3-tk { display: block; font-size: .6rem; font-weight: 800; color: var(--i3-sub); letter-spacing: -.01em; line-height: 1.25; }
.ig3-tile .ig3-tn { display: block; margin: 3px 0 0; font-size: 1.02rem; font-weight: 800; letter-spacing: -.035em; color: var(--i3-ink); line-height: 1.1; white-space: nowrap; }
.ig3-tile .ig3-tn small { font-size: .56rem; font-weight: 800; margin-left: 2px; color: var(--i3-sub); }
.ig3-tile .ig3-td { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin: 2px 0 0; font-size: .56rem; font-weight: 700; color: var(--i3-sub); line-height: 1.35; word-break: keep-all; }
.ig3-tile .ig3-chev { position: absolute; right: 8px; top: 8px; font-size: .62rem; color: var(--i3-ter); transition: transform .24s; }
.ig3-tile.g { background: rgba(52,199,89,.11); } .ig3-tile.g .ig3-tn { color: #1f7a35; }
.ig3-tile.a { background: rgba(255,159,10,.12); } .ig3-tile.a .ig3-tn { color: #9a5300; }
.ig3-tile.b { background: rgba(10,132,255,.10); } .ig3-tile.b .ig3-tn { color: #0a63c4; }
.ig3-tile.i { background: rgba(94,92,230,.11); } .ig3-tile.i .ig3-tn { color: #4644b8; }
html[data-theme="dark"] .ig3-tile.g .ig3-tn { color: #7ee89b; }
html[data-theme="dark"] .ig3-tile.a .ig3-tn { color: #ffcf7a; }
html[data-theme="dark"] .ig3-tile.b .ig3-tn { color: #8fd0ff; }
html[data-theme="dark"] .ig3-tile.i .ig3-tn { color: #b3b1ff; }
.ig3-tile.on { border-color: rgba(10,132,255,.3); background: rgba(10,132,255,.12); }
.ig3-tile.on .ig3-chev { transform: rotate(180deg); }
.ig3-tilebody { display: none; margin: 8px 0 0; }
.ig3-tile.on .ig3-tilebody { display: block; animation: ig3Fold .28s cubic-bezier(.2,.9,.3,1) both; }
@keyframes ig3Fold { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
.ig3-tlist { list-style: none; margin: 0; padding: 0; }
.ig3-tlist li { margin: 0; padding: 6px 0 0; border-top: 1px solid var(--i3-line); }
.ig3-tlist li:first-child { border-top: 0; padding-top: 0; }
.ig3-tlist button {
  display: flex; align-items: flex-start; gap: 6px; width: 100%; text-align: left;
  background: none; border: 0; padding: 0; font: inherit; color: var(--i3-ink); cursor: pointer;
  font-size: .62rem; font-weight: 700; line-height: 1.42; letter-spacing: -.01em; word-break: keep-all;
}
.ig3-tlist button i { font-style: normal; color: var(--i3-blue); font-weight: 800; flex: 0 0 auto; }
.ig3-tlist button:active { opacity: .6; }

/* ── ③ 스펙 · 공정 링 ──────────────────────────────────────────────── */
.ig3-spec { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 7px; }
.ig3-spec-c { padding: 9px 10px; border-radius: 13px; background: var(--i3-soft); min-width: 0; }
.ig3-spec-c .k { display: block; font-size: .59rem; font-weight: 800; color: var(--i3-sub); letter-spacing: -.01em; }
.ig3-spec-c .v { display: block; margin: 2px 0 0; font-size: .86rem; font-weight: 800; letter-spacing: -.03em; color: var(--i3-ink); white-space: nowrap; }
.ig3-spec-c .v em { font-style: normal; font-size: .58rem; font-weight: 800; color: var(--i3-sub); margin-left: 2px; }
.ig3-spec-c .s { display: block; margin: 1px 0 0; font-size: .55rem; font-weight: 700; color: var(--i3-sub); line-height: 1.35; word-break: keep-all; }
.ig3-rings { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 7px; margin: 0 0 7px; }
.ig3-ringc { display: flex; align-items: center; gap: 9px; padding: 9px 10px; border-radius: 15px; background: var(--i3-soft); min-width: 0; }
.ig3-ringc .box { flex: 0 0 auto; width: 46px; height: 46px; position: relative; }
.ig3-ringc .box b { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: .62rem; font-weight: 800; color: var(--i3-ink); letter-spacing: -.03em; }
.ig3-ringc .tx { min-width: 0; }
.ig3-ringc .tx b { display: block; font-size: .8rem; font-weight: 800; color: var(--i3-ink); letter-spacing: -.03em; white-space: nowrap; }
.ig3-ringc .tx span { display: block; font-size: .55rem; font-weight: 700; color: var(--i3-sub); line-height: 1.35; word-break: keep-all; }
.ig3-steps { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 8px 4px; margin: 2px 0 0; }
.ig3-step { text-align: center; min-width: 0; }
.ig3-step .box { display: block; width: 42px; height: 42px; margin: 0 auto 6px; position: relative; }
.ig3-step .box b { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: .66rem; font-weight: 800; letter-spacing: -.03em; }
.ig3-step .nm { display: block; font-size: .56rem; font-weight: 800; color: var(--i3-ink); letter-spacing: -.02em; line-height: 1.25; word-break: keep-all; }
.ig3-step .sb { display: block; font-size: .52rem; font-weight: 700; color: var(--i3-sub); line-height: 1.3; margin-top: 1px; word-break: keep-all; }
.ig3-step.done .ig3-ring-fg { stroke: var(--i3-green); }
.ig3-step.done .box b { color: #1f7a35; }
.ig3-step.cur .ig3-ring-fg { stroke: var(--i3-blue); stroke-dasharray: 4 5 !important; animation: ig3Dash 2.6s linear infinite; }
.ig3-step.cur .box b { color: var(--i3-blue); }
html[data-theme="dark"] .ig3-step.done .box b { color: #7ee89b; }
@keyframes ig3Dash { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -56; } }
.ig3-step.fut .ig3-ring-fg { stroke: var(--i3-ter); }

/* ── ④ 갭 차트 ────────────────────────────────────────────────────── */
.ig3-gap-top { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; margin: 0 0 9px; }
.ig3-gap-top b { font-size: 1.1rem; font-weight: 800; letter-spacing: -.04em; color: #1f7a35; white-space: nowrap; }
html[data-theme="dark"] .ig3-gap-top b { color: #4ade80; }
.ig3-gap-top span { font-size: .62rem; font-weight: 700; color: var(--i3-sub); }
.ig3-gapchart { position: relative; margin: 2px 0 0; }
.ig3-gaprow { display: grid; grid-template-columns: 1fr 34px 1fr; align-items: center; gap: 0; margin: 0 0 7px; }
.ig3-gaprow:last-child { margin-bottom: 0; }
.ig3-gapbar-l, .ig3-gapbar-r { position: relative; height: 26px; border-radius: 9px; background: var(--i3-track); overflow: hidden; }
.ig3-gapbar-l i, .ig3-gapbar-r i { position: absolute; top: 0; bottom: 0; display: block; transition: width .6s cubic-bezier(.2,.9,.3,1); }
.ig3-gapbar-l i { right: 0; background: linear-gradient(270deg, rgba(10,132,255,.85), rgba(10,132,255,.45)); border-radius: 9px 4px 4px 9px; }
.ig3-gapbar-r i { left: 0; background: linear-gradient(90deg, rgba(94,92,230,.85), rgba(94,92,230,.45)); border-radius: 4px 9px 9px 4px; }
.ig3-gapbar-l b, .ig3-gapbar-r b {
  position: absolute; top: 50%; transform: translateY(-50%); font-size: .6rem; font-weight: 800;
  color: #fff; letter-spacing: -.02em; white-space: nowrap; text-shadow: 0 1px 3px rgba(0,0,0,.28);
}
.ig3-gapbar-l b { left: 7px; } .ig3-gapbar-r b { right: 7px; }
.ig3-gapaxis { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; }
.ig3-gapaxis i { width: 1px; flex: 1 1 auto; background: repeating-linear-gradient(180deg, rgba(120,120,128,.5) 0 3px, transparent 3px 6px); }
.ig3-gapaxis span { font-size: .5rem; font-weight: 800; color: var(--i3-sub); }
.ig3-gaplb { display: grid; grid-template-columns: 1fr 34px 1fr; gap: 0; margin: 5px 0 0; font-size: .58rem; font-weight: 800; color: var(--i3-sub); }
.ig3-gaplb span:first-child { text-align: left; }
.ig3-gaplb span:last-child { text-align: right; }
.ig3-gaplb b { display: block; margin-top: 1px; font-size: .68rem; font-weight: 800; color: var(--i3-ink); letter-spacing: -.02em; white-space: nowrap; }
.ig3-gapfill { display: flex; align-items: center; justify-content: center; gap: 6px; margin: 12px 0 0; padding: 9px 10px; border-radius: 13px; background: rgba(52,199,89,.11); flex-wrap: wrap; text-align: center; }
.ig3-gapfill b { font-size: .8rem; font-weight: 800; color: #1f7a35; letter-spacing: -.03em; white-space: nowrap; }
html[data-theme="dark"] .ig3-gapfill b { color: #7ee89b; }
.ig3-gapfill span { font-size: .6rem; font-weight: 700; color: var(--i3-sub); word-break: keep-all; }
.ig3-gapfill .go { flex: 1 1 100%; text-align: center; font-size: .58rem; font-weight: 800; color: var(--i3-blue); background: none; border: 0; padding: 2px 0; cursor: pointer; white-space: nowrap; }
html[data-theme="dark"] .ig3-gapfill .go { color: #64d2ff; }

/* ── ⑤ 단계 분포 바 ───────────────────────────────────────────────── */
.ig3-dist { display: flex; gap: 1.5px; height: 26px; border-radius: 9px; overflow: hidden; background: var(--i3-track); margin: 2px 0 0; }
.ig3-dist button {
  position: relative; border: 0; padding: 0; height: 100%; min-width: 2px; flex: 1 1 0;
  background: none; cursor: pointer; transition: transform .16s, filter .16s; border-radius: 0;
}
.ig3-dist button i { position: absolute; inset: 0; display: block; }
.ig3-dist button:active { filter: brightness(1.12); }
.ig3-dist button.on { box-shadow: inset 0 0 0 2px rgba(255,255,255,.85); z-index: 2; }
.ig3-dist button.mine { box-shadow: inset 0 0 0 1.5px rgba(255,255,255,.92); }
.ig3-dist-legend { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 4px 8px; margin: 9px 0 0; }
.ig3-dist-l { display: flex; align-items: center; gap: 5px; font-size: .59rem; font-weight: 700; color: var(--i3-sub); min-width: 0; }
.ig3-dist-l i { width: 8px; height: 8px; border-radius: 3px; flex: 0 0 auto; }
.ig3-dist-l b { margin-left: auto; font-size: .6rem; font-weight: 800; color: var(--i3-ink); white-space: nowrap; }
.ig3-dist-mini { display: flex; gap: 2px; height: 12px; border-radius: 6px; overflow: hidden; background: var(--i3-track); margin: 7px 0 0; cursor: pointer; }
.ig3-dist-mini i { display: block; height: 100%; }

/* ── ⑥ 카테고리 바 ────────────────────────────────────────────────── */
.ig3-cat { display: flex; gap: 2px; height: 12px; border-radius: 6px; overflow: hidden; background: var(--i3-track); }
.ig3-cat i { display: block; height: 100%; transition: flex-grow .45s cubic-bezier(.2,.9,.3,1); }
.ig3-chips { display: flex; flex-wrap: wrap; gap: 6px 5px; margin: 9px 0 0; }
/* v479 — 6개 카테고리 칩이 한 줄에 다 안 들어가면 둘째 줄에 자연스럽게 줄바꿈된다(402px: 4+3 또는 5+2) */
.ig3-chip {
  display: inline-flex; align-items: center; gap: 4px; height: 26px; padding: 0 9px;
  border-radius: 999px; border: 1px solid var(--i3-line); background: transparent; font: inherit;
  font-size: .6rem; font-weight: 800; color: var(--i3-ink); cursor: pointer;
  transition: transform .18s cubic-bezier(.2,1.3,.4,1), background .2s, border-color .2s;
  white-space: nowrap; letter-spacing: -.01em;
}
.ig3-chip i { width: 7px; height: 7px; border-radius: 2px; display: inline-block; flex: 0 0 auto; }
.ig3-chip:active { transform: scale(.94); }
.ig3-chip.on { background: rgba(10,132,255,.12); border-color: rgba(10,132,255,.34); color: #0a63c4; }
html[data-theme="dark"] .ig3-chip.on { color: #8fd0ff; }
.ig3-chip em { font-style: normal; color: var(--i3-sub); font-weight: 700; }
/* v471 — 카테고리 머리글뿐 아니라 기사 목록(.np-list)도 함께 숨긴다 */
.np-cat.ig3-off, .np-list.ig3-off { display: none !important; }

/* ── ⑦ 스파크라인 ─────────────────────────────────────────────────── */
.ig3-sparks { display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: 7px; }
/* v471 — 3지표(매매·전세·전세가율)일 때는 폭과 관계없이 3등분 한 줄 */
.ig3-sparks.is-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.ig3-spark { padding: 9px 8px 7px; border-radius: 14px; background: var(--i3-soft); min-width: 0; box-sizing: border-box; }
.ig3-spark .k { display: block; font-size: .57rem; font-weight: 800; color: var(--i3-sub); letter-spacing: -.01em; white-space: nowrap; }
.ig3-spark .v { display: block; margin: 2px 0 0; font-size: .78rem; font-weight: 800; letter-spacing: -.03em; color: var(--i3-ink); white-space: nowrap; }
.ig3-spark .v em { font-style: normal; font-size: .55rem; font-weight: 800; color: var(--i3-sub); margin-left: 1px; }
.ig3-spark .sp { display: block; width: 100%; height: 30px; margin: 4px 0 0; overflow: visible; }
.ig3-spark .sp path { fill: none; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.ig3-spark .d { display: inline-flex; align-items: center; gap: 2px; margin-top: 3px; font-size: .52rem; font-weight: 800; letter-spacing: -.03em; white-space: nowrap; max-width: 100%; }
.ig3-spark .d.up { color: #1f7a35; } .ig3-spark .d.down { color: #bd1a15; } .ig3-spark .d.flat { color: var(--i3-sub); }
html[data-theme="dark"] .ig3-spark .d.up { color: #7ee89b; }
html[data-theme="dark"] .ig3-spark .d.down { color: #ff9c94; }

/* ── ⑧ 파일 앱 ────────────────────────────────────────────────────── */
.ig3-files { display: flex; flex-direction: column; gap: 6px; }
.ig3-file {
  display: flex; align-items: center; gap: 9px; padding: 8px 9px; border-radius: 13px;
  background: var(--i3-soft); border: 0; width: 100%; text-align: left; font: inherit; color: inherit; cursor: pointer;
  transition: transform .18s cubic-bezier(.2,1.2,.4,1), background .18s;
}
.ig3-file:active { transform: scale(.985); background: rgba(10,132,255,.10); }
.ig3-fic {
  flex: 0 0 auto; width: 30px; height: 34px; border-radius: 7px; display: flex; align-items: flex-end; justify-content: center;
  padding-bottom: 4px; font-size: .46rem; font-weight: 800; letter-spacing: .02em; color: #fff;
  background: linear-gradient(160deg, #ff5f57, #e02b1d); box-shadow: 0 1px 3px rgba(0,0,0,.18);
}
.ig3-fic.xls { background: linear-gradient(160deg, #45c759, #1f9b3a); }
.ig3-fic.img { background: linear-gradient(160deg, #7e8cff, #4a54d6); }
.ig3-ftx { min-width: 0; flex: 1 1 auto; }
.ig3-ftx b { display: block; font-size: .66rem; font-weight: 800; color: var(--i3-ink); letter-spacing: -.02em; line-height: 1.32; word-break: keep-all; }
.ig3-ftx span { display: block; margin-top: 2px; font-size: .55rem; font-weight: 700; color: var(--i3-sub); letter-spacing: -.01em; }
.ig3-fmeta { flex: 0 0 auto; text-align: right; }
.ig3-fmeta b { display: block; font-size: .58rem; font-weight: 800; color: var(--i3-ink); white-space: nowrap; }
.ig3-fmeta span { display: block; font-size: .52rem; font-weight: 700; color: var(--i3-sub); white-space: nowrap; }
.ig3-filebar { display: flex; flex-wrap: wrap; gap: 4px; margin: 7px 0 0; }
.ig3-filebar .ig3-pill { font-size: .55rem; padding: 1px 7px; min-height: 18px; }
.ig3-fbar-pdf { background: rgba(255,59,48,.12) !important; color: #bd1a15 !important; }
html[data-theme="dark"] .ig3-fbar-pdf { color: #ff9c94 !important; }
.ig3-storage { display: grid; grid-template-columns: repeat(auto-fit, minmax(88px,1fr)); gap: 7px; }
.ig3-storage .c { padding: 9px 10px; border-radius: 13px; background: var(--i3-soft); }
.ig3-storage .c span { display: block; font-size: .57rem; font-weight: 800; color: var(--i3-sub); }
.ig3-storage .c b { display: block; margin-top: 2px; font-size: .82rem; font-weight: 800; letter-spacing: -.03em; color: var(--i3-ink); white-space: nowrap; }

/* ── ⑨ 출석 링 · 퀴즈 게이지 ────────────────────────────────────────── */
.ig3-att { display: flex; align-items: center; gap: 12px; }
.ig3-att .box { flex: 0 0 auto; width: 62px; height: 62px; position: relative; }
.ig3-att .box b { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: .74rem; font-weight: 800; letter-spacing: -.03em; color: var(--i3-ink); }
.ig3-att .box b i { font-style: normal; font-size: .5rem; font-weight: 800; color: var(--i3-sub); letter-spacing: 0; }
.ig3-att .tx { min-width: 0; flex: 1 1 auto; }
.ig3-att .tx b { display: block; font-size: .76rem; font-weight: 800; color: var(--i3-ink); letter-spacing: -.025em; word-break: keep-all; }
.ig3-att .tx > span:not(.badges) { display: block; margin-top: 2px; font-size: .6rem; font-weight: 700; color: var(--i3-sub); line-height: 1.4; word-break: keep-all; }
.ig3-att .tx .badges { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin-top: 7px; }
.ig3-flame { display: inline-flex; align-items: center; gap: 3px; height: 21px; padding: 0 8px; border-radius: 999px; font-size: .58rem; font-weight: 800; color: #9a5300; background: rgba(255,159,10,.16); white-space: nowrap; }
html[data-theme="dark"] .ig3-flame { color: #ffcf7a; background: rgba(255,159,10,.2); }
.ig3-flame .ic { width: 11px; height: 11px; }
.ig3-quiz { margin: 11px 0 0; }
/* v458 — 11px 미만이면 v359 글자 스냅(11px)·v302 글자 하한(11px)이 나중에 붙어 크기가 튀었다.
   처음부터 스냅 결과(11px)와 같은 크기로 둔다. */
.ig3-quiz-h { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin: 0 0 6px; font-size: 11px; font-weight: 800; color: var(--i3-sub); }
.ig3-quiz-h b { color: var(--i3-ink); font-size: 11px; }
.ig3-quiz-card .ig3-src { font-size: 11px; }
/* v458.1 — 이 카드의 각주 접기(v374 가 나중에 끼워 넣는 summary)도 처음부터 11px 로 —
   11.5px·10px 이었다가 v359 스냅(11px)이 나중에 붙는 0.5~1px 변화까지 없엠 */
html:root[data-theme] .ig3-quiz-card .sg5src > summary { font-size: 11px; }
html:root[data-theme] .ig3-quiz-card .sg5src > summary i { font-size: 11px; }
.ig3-quiz-track { height: 9px; border-radius: 999px; background: var(--i3-track); overflow: hidden; }
.ig3-quiz-fill { height: 100%; width: 0; border-radius: 999px; background: linear-gradient(90deg, #34c759, #30d158); transition: width .55s cubic-bezier(.2,.9,.3,1); }
.ig3-quiz-track.b .ig3-quiz-fill { background: linear-gradient(90deg, #0a84ff, #5ac8fa); }
#loungeHealthQuiz .hq-opt.is-correct { animation: ig3Bounce .5s cubic-bezier(.2,1.5,.5,1) both; }
#loungeHealthQuiz .hq-opt.is-wrong { animation: ig3Shake .42s cubic-bezier(.36,.07,.19,.97) both; }
/* v458 — 정답 카드가 튀어 오를 때 scale 로 글자까지 커졌다 작아지지 않도록, 같은 탄성의 세로 바운스로 */
@keyframes ig3Bounce { 0% { transform: translateY(0); } 34% { transform: translateY(-4px); } 62% { transform: translateY(2px); } 100% { transform: translateY(0); } }
@keyframes ig3Shake { 0%,100% { transform: translateX(0); } 22% { transform: translateX(-4px); } 46% { transform: translateX(4px); } 70% { transform: translateX(-2px); } }

/* ── ⑩ 오행 밸런스 ────────────────────────────────────────────────── */
.ig3-oh { display: flex; flex-direction: column; gap: 6px; }
.ig3-oh-row { display: grid; grid-template-columns: 26px 1fr 58px; align-items: center; gap: 7px; }
.ig3-oh-k { font-size: .63rem; font-weight: 800; color: var(--i3-ink); }
.ig3-oh-k i { font-style: normal; font-size: .5rem; color: var(--i3-sub); margin-left: 2px; }
.ig3-oh-track { position: relative; height: 12px; border-radius: 999px; background: var(--i3-track); overflow: hidden; }
.ig3-oh-track i { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 999px; transition: width .6s cubic-bezier(.2,.9,.3,1); }
.ig3-oh-track em { position: absolute; left: 20%; top: -2px; bottom: -2px; width: 1px; background: rgba(120,120,128,.55); }
.ig3-oh-v { font-size: .58rem; font-weight: 800; color: var(--i3-sub); text-align: right; white-space: nowrap; }
.ig3-oh-v b { color: var(--i3-ink); }
.ig3-glasschips { display: flex; flex-wrap: wrap; gap: 6px; margin: 11px 0 0; }
.ig3-gchip {
  display: inline-flex; align-items: center; gap: 5px; padding: 6px 10px; border-radius: 13px;
  background: var(--i3-glass); border: 1px solid var(--i3-line);
  -webkit-backdrop-filter: saturate(180%) blur(10px); backdrop-filter: saturate(180%) blur(10px);
  box-shadow: 0 4px 14px -10px rgba(15,42,74,.55);
}
.ig3-gchip i { width: 11px; height: 11px; border-radius: 999px; flex: 0 0 auto; box-shadow: inset 0 0 0 1px rgba(0,0,0,.10); }
.ig3-gchip span { font-size: .55rem; font-weight: 800; color: var(--i3-sub); }
.ig3-gchip b { font-size: .66rem; font-weight: 800; color: var(--i3-ink); letter-spacing: -.02em; white-space: nowrap; }

/* ── ⑫ 시트 물리 ──────────────────────────────────────────────────── */
#pdfModal, #dlModal, #sg5AptModal, #cmtPhotoModal { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }
#pdfModal, #dlModal, #sg5AptModal { background: rgba(8,14,26,.42) !important; }
#cmtPhotoModal { background: rgba(4,7,15,.88) !important; }
/* v290 — :has() 대신 앱 공통 시트 클래스(body.ap-sheet-open)로 같은 물러남을 낸다.
   pdf·dl·apt·cmt 시트는 모두 ap-sheet-open 감시 목록에 있다. */
body.ap-sheet-open .rv-app {
  transform: scale(.97); transition: transform 360ms cubic-bezier(.22,1,.36,1);
  transform-origin: 50% 42%;
}
body.ap-sheet-open .rv-tabbar,
body.ap-sheet-open .to-top { opacity: 0 !important; pointer-events: none !important; }
#pdfModal .pdf-modal, #dlModal .news-modal, #sg5AptModal .news-modal, #cmtPhotoModal img {
  will-change: transform; touch-action: pan-y;
}
.ig3-grab {
  display: block; width: 100%; height: 20px; margin: -8px 0 8px; position: relative;
  touch-action: none; cursor: grab;
}
.ig3-grab::after {
  content: ''; position: absolute; left: 50%; top: 50%; width: 38px; height: 4px;
  margin: -2px 0 0 -19px; border-radius: 999px; background: rgba(120,120,128,.34);
}
#cmtPhotoModal img { touch-action: none; }
#cmtPhotoModal img { transition: transform .3s cubic-bezier(.22,1,.36,1); }
.ig3-dragging { transition: none !important; }
.ig3-morph { animation: none !important; }

/* ── ⑪ 탭 탄성 (전환 중에만) ──────────────────────────────────────── */
body.ig3-tab-fx .rv-header { transition: transform 260ms cubic-bezier(.22,1,.36,1) !important; }
body.ig3-tab-fx .rv-pane.is-active .rv-subpane.is-active { will-change: transform; }

/* ── 좁은 카드(360 · 아주 크게) — 컨테이너 폭 기준 ─────────────────── */
@container (max-width: 312px) {
  .ig3-dist-legend { grid-template-columns: 1fr; }
  .ig3-spec { grid-template-columns: 1fr; }
  .ig3-rings { grid-template-columns: 1fr; }
  .ig3-bento { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ig3-sparks { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ig3-sparks.is-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .ig3-oh-row { grid-template-columns: 22px 1fr 56px; }
  .ig3-tl-row { grid-template-columns: 50px 1fr 58px; }
}
/* ── 좁은 화면(360 · 아주 크게) 보정 ──────────────────────────────── */
@media (max-width: 380px) {
  .ig3-card { padding: 13px 12px 12px; border-radius: 20px; }
  .ig3-tl-row { grid-template-columns: 52px 1fr 60px; gap: 6px; padding: 7px 8px; }
  .ig3-tile .ig3-tn { font-size: .94rem; }
  .ig3-sparks { grid-template-columns: repeat(auto-fit, minmax(84px, 1fr)); }
  /* v471 — 360px 3카드: 패딩·폰트를 줄이고 증감 문구는 두 줄로 감싼다(넘침 0) */
  .ig3-sparks.is-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  .ig3-sparks.is-3 .ig3-spark { padding: 8px 5px 6px; }
  .ig3-sparks.is-3 .ig3-spark .k { font-size: .54rem; letter-spacing: -.03em; }
  .ig3-sparks.is-3 .ig3-spark .v { font-size: .72rem; letter-spacing: -.04em; }
  .ig3-sparks.is-3 .ig3-spark .v em { font-size: .5rem; }
  .ig3-sparks.is-3 .ig3-spark .d { flex-wrap: wrap; flex-direction: column; align-items: flex-start; gap: 0; font-size: .5rem; line-height: 1.15; letter-spacing: -.03em; }
  .ig3-sparks.is-3 .ig3-spark .d > span { display: block; max-width: 100%; }
  .ig3-spec { grid-template-columns: 1fr; }
  .ig3-rings { grid-template-columns: 1fr; }
  .ig3-oh-row { grid-template-columns: 24px 1fr 50px; gap: 6px; }
}
@media (prefers-reduced-motion: reduce) {
  .ig3-card *, .ig3-card *::before, .ig3-card *::after { animation: none !important; transition: none !important; }
  .ig3-step.cur .ig3-ring-fg { animation: none !important; }
  body.ig3-tab-fx .rv-header { transition: none !important; }
  body.ap-sheet-open .rv-app { transition: none !important; }
}
`;

  function injectCss() {
    var el = $('sg5v240Css');
    if (!el) {
      el = document.createElement('style');
      el.id = 'sg5v240Css';
      (document.head || document.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== V) { el.textContent = CSS; el.setAttribute('data-v', V); }
  }

  /* ═══════════════════════════════════════════════════════════════════
     ① 주택수별 세금 자가진단 신호등 — #taxDiagnosis
     ═══════════════════════════════════════════════════════════════════ */
  function mountTax() {
    var sec = $('taxDiagnosis'); if (!sec) return true;
    var out = $('txdOut'); if (!out) return true;
    if (sec.querySelector('.ig3-tax')) { repaintTax(sec); return true; }
    var c = cardShell('ig3-tax', 'i-scale', '세금 신호등', '내 조건으로 본 세금 방향',
      '취득세 · 양도세 · 지위승계를 3단계 신호로 표시합니다. 위 선택을 바꾸면 바로 다시 켜집니다.');
    out.parentNode.insertBefore(c, out.nextSibling);
    sec.__ig3tax = c;
    repaintTax(sec);
    if ('MutationObserver' in window) {
      var t = 0;
      new MutationObserver(function () {
        clearTimeout(t); t = setTimeout(function () { safe(function () { repaintTax(sec); }); }, 90);
      }).observe(out, { childList: true, subtree: true, characterData: true });
    }
    return true;
  }
  function repaintTax(sec) {
    var out = $('txdOut'); var c = sec.querySelector('.ig3-tax'); if (!out || !c) return;
    var b = body(c); if (!b) return;
    function seg(k) { var on = sec.querySelector('.txd-seg button.is-on[data-seg="' + k + '"]'); return on ? on.getAttribute('data-k') : ''; }
    var house = seg('house'), live = seg('live'), pos = seg('member');
    var rows = {};
    $$('.txd-row', out).forEach(function (r) { rows[txt(r, '.txd-k')] = txt(r, '.txd-v'); });
    var won = parseMoney(txt('smKpiSg5Price')) || 627780000;
    var rate = won <= 6e8 ? '1%' : (won <= 9e8 ? '2%' : '3%');

    var acq = { l: 'g', t: '일반세율' }, tr = { l: 'g', t: '비과세 가능' }, st = { l: 'b', t: pos === 'succ' ? '승계조합원' : '원조합원' };
    if (house === 'two') { acq = { l: 'a', t: '일시적 2주택' }; }
    if (house === 'many') { acq = { l: 'r', t: '다주택 중과' }; }
    var trv = rows['양도세'] || '';
    if (/중과/.test(trv)) tr = { l: 'r', t: '중과 검토' };
    else if (/과세/.test(trv) && !/비과세/.test(trv)) tr = { l: 'a', t: '과세' };
    else if (/비과세 요건 충족 가능/.test(trv)) tr = { l: 'g', t: '비과세 가능' };
    else if (live === 'lt2') tr = { l: 'a', t: '요건 미달' };
    if (live === 'lt2' && tr.l === 'g') tr = { l: 'a', t: '보유 2년 미달' };

    var detail = {
      acq: '분양가 ' + (won ? eok(won) + '원' : '—') + ' 기준 기본 ' + rate + ' 구간' + (house === 'many' ? ' · 다주택 중과세율 별도' : ''),
      tr: /비과세 요건 충족 가능/.test(trv) ? '1세대 1주택 · 2년 이상 보유 요건' : (live === 'lt2' ? '보유 2년을 채우지 못하면 비과세 대상이 아닙니다' : '양도 시점·주택 수에 따라 달라집니다'),
      st: pos === 'succ' ? '입주권 매수 · 지위승계 절차 확인' : '준공·잔금 때 신축 취득 단계'
    };

    var sig = [['취득세', acq.l, acq.t, detail.acq], ['양도세', tr.l, tr.t, detail.tr], ['지위승계', st.l, st.t, detail.st]];
    var h = '<div class="ig3-tl-verdict"><b>' + esc('취득세 ' + acq.t + ' · 양도세 ' + tr.t) + '</b></div>';
    h += '<div class="ig3-tl">';
    sig.forEach(function (s) {
      h += '<div class="ig3-tl-it">'
        + '<div class="ig3-tl-row">'
        + '<span class="ig3-tl-k">' + esc(s[0]) + '</span>'
        + '<span class="ig3-lamps">'
        + '<i class="ig3-lamp g' + (s[1] === 'g' ? ' on' : '') + '"></i>'
        + '<i class="ig3-lamp a' + (s[1] === 'a' ? ' on' : '') + '"></i>'
        + '<i class="ig3-lamp r' + (s[1] === 'r' ? ' on' : '') + '"></i>'
        + '<i class="ig3-lamp b' + (s[1] === 'b' ? ' on' : '') + '"></i>'
        + '</span>'
        + '<span class="ig3-tl-v ' + s[1] + '">' + esc(s[2]) + '</span>'
        + '</div>'
        + '<p class="ig3-tl-detail">' + esc(s[3]) + '</p>'
        + '</div>';
    });
    h += '</div>';

    /* 보유기간 타임라인 */
    var pct = live === 'lt2' ? 13 : 34;
    h += '<div class="ig3-hl">'
      + '<div class="ig3-hl-h"><b>' + esc(live === 'lt2' ? '보유기간 · 2년 미만' : '보유기간 · 2년 이상') + '</b><span>' + (live === 'lt2' ? '2년을 채워야 비과세' : '지금 2년 기준을 넘겼습니다') + '</span></div>'
      + '<div class="ig3-hl-track">'
      + '<div class="ig3-hl-fill' + (live === 'lt2' ? ' short' : '') + '" style="width:' + pct + '%"></div>'
      + '<span class="ig3-hl-tick" style="left:30%"><i>2년</i></span>'
      + '<span class="ig3-hl-tick" style="left:62%"><i>5년</i></span>'
      + '<span class="ig3-hl-mark" style="left:' + pct + '%"></span>'
      + '</div></div>';

    h += '<p class="ig3-src">근거 · 위 진단 카드의 판정 문구와 선택한 주택 수 · 보유기간을 그대로 옮겨 표시했습니다. 세율·특례는 <b>세무사 최종 확인</b>이 필요합니다.</p>';
    b.innerHTML = h;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ② 핵심 팩트 · 조합원 권리 Bento 타일 — #facts · #rights
     ═══════════════════════════════════════════════════════════════════ */
  function mountFacts() {
    var sec = $('facts'); if (!sec) return true;
    var list = sec.querySelector('.v2-fact-list'); if (!list) return true;
    if (sec.querySelector('.ig3-facts')) return true;
    var arts = $$('.v2-fact', list);
    if (!arts.length) return true;
    var done = [], need = [];
    arts.forEach(function (a, i) {
      var st = a.querySelector('.v2-fact-status');
      var nm = txt(a, '.v2-fact-title') || ('항목 ' + (i + 1));
      (st && /need/.test(st.className) ? need : done).push({ i: i, t: nm, s: st ? txt(st) : '' });
    });
    var c = cardShell('ig3-facts', 'i-shield-check', 'Bento 요약', '설명과 확인된 사실을 한눈에',
      '타일을 누르면 항목이 펼쳐집니다. 항목을 누르면 본문으로 이동합니다.');
    var b = body(c);
    var tiles = [
      { k: '확인된 사실', n: done.length, u: '건', c: 'g', items: done },
      { k: '확인 필요', n: need.length, u: '건', c: 'a', items: need },
      { k: '전체 항목', n: arts.length, u: '개', c: 'b', items: done.concat(need) },
      { k: '최근 문서', n: '28', u: '쪽', c: 'i', items: [], note: '2026.08 설계변경안', link: 'archive' }
    ];
    var h = '<div class="ig3-bento">';
    tiles.forEach(function (t, ti) {
      h += '<div class="ig3-tile ' + t.c + '" role="button" tabindex="0" data-tile="' + ti + '">'
        + '<span class="ig3-chev" aria-hidden="true">⌄</span>'
        + '<span class="ig3-tk">' + esc(t.k) + '</span>'
        + '<span class="ig3-tn">' + esc(t.n) + '<small>' + esc(t.u) + '</small></span>'
        + '<span class="ig3-td">' + esc(t.note || (t.items[0] ? t.items[0].t : '—')) + '</span>'
        + '<div class="ig3-tilebody">';
      if (t.link) {
        h += '<div class="ig3-tlist"><li><button type="button" data-goto="' + esc(t.link) + '"><i>›</i>' + esc('자료실에서 원문 보기') + '</button></li></div>';
      } else if (t.items.length) {
        h += '<ul class="ig3-tlist">' + t.items.map(function (it) {
          return '<li><button type="button" data-fact="' + it.i + '"><i>›</i>' + esc(it.t) + '</button></li>';
        }).join('') + '</ul>';
      } else {
        h += '<p class="ig3-td">표시할 항목이 없습니다.</p>';
      }
      h += '</div></div>';
    });
    h += '</div>';
    h += '<p class="ig3-src">근거 · 쟁점 카드의 <b>상태 문구</b>(변경 내역 확인 / 금액 미확인)를 그대로 세었습니다.</p>';
    b.innerHTML = h;

    b.addEventListener('click', function (e) {
      var tile = e.target.closest('.ig3-tile');
      var go = e.target.closest('[data-goto]');
      var fb = e.target.closest('[data-fact]');
      if (go) {
        e.stopPropagation();
        var dest = go.getAttribute('data-goto');
        if (window.sg5JumpTo) { try { window.sg5JumpTo(dest); return; } catch (er) {} }
        var el = $(dest); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (fb) {
        e.stopPropagation();
        var idx = +fb.getAttribute('data-fact');
        var art = arts[idx]; if (!art) return;
        var head = art.querySelector('.v2-fact-head');
        if (head && head.getAttribute('aria-expanded') !== 'true') head.click();
        art.scrollIntoView({ behavior: 'smooth', block: 'center' });
        haptic();
        return;
      }
      if (tile) {
        var was = tile.classList.contains('on');
        $$('.ig3-tile', b).forEach(function (x) { x.classList.remove('on'); });
        if (!was) tile.classList.add('on');
        haptic();
      }
    });
    b.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var tile = e.target.closest('.ig3-tile');
      if (tile) { e.preventDefault(); tile.click(); }
    });
    list.parentNode.insertBefore(c, list);
    return true;
  }

  function mountRights() {
    var sec = $('rights'); if (!sec) return true;
    var fold = $('v4RightsFold'); if (!fold) return true;
    if (sec.querySelector('.ig3-rights')) return true;
    var rows = $$('tbody tr', fold);
    if (!rows.length) return true;
    var data = rows.map(function (tr) {
      var td = $$('td', tr);
      return { t: txt(td[0]), need: txt(td[1]), src: txt(td[2]) };
    });
    var c = cardShell('ig3-rights', 'i-scale', 'Bento 요약', '권리는 숫자로 기억하세요',
      '총회 의결 요건과 자료 공개 기한을 타일로 묶었습니다. 타일을 누르면 해당 안건이 펼쳐집니다.');
    var b = body(c);
    function find(re) { return data.filter(function (d) { return re.test(d.t); }); }
    var tiles = [
      { k: '총회 의결 항목', n: data.length, u: '개', c: 'b', items: data },
      { k: '직접 출석', n: '10~20', u: '%', c: 'g', items: find(/총회 개최|사업시행계획/) },
      { k: '자료 공개 기한', n: '15', u: '일', c: 'i', items: find(/자료 공개/) },
      { k: '불이행 처벌', n: '1년', u: '이하', c: 'a', items: find(/불이행/) }
    ];
    var h = '<div class="ig3-bento">';
    tiles.forEach(function (t, ti) {
      h += '<div class="ig3-tile ' + t.c + '" role="button" tabindex="0" data-rtile="' + ti + '">'
        + '<span class="ig3-chev" aria-hidden="true">⌄</span>'
        + '<span class="ig3-tk">' + esc(t.k) + '</span>'
        + '<span class="ig3-tn">' + esc(t.n) + '<small>' + esc(t.u) + '</small></span>'
        + '<span class="ig3-td">' + esc(t.items[0] ? t.items[0].t : '—') + '</span>'
        + '<div class="ig3-tilebody"><ul class="ig3-tlist">'
        + (t.items.length ? t.items.map(function (it) {
          return '<li><button type="button" data-open="' + esc(it.t) + '"><i>·</i>' + esc(it.t) + ' — ' + esc(it.need.slice(0, 46)) + '</button></li>';
        }).join('') : '<li><button type="button" disabled>표시할 항목이 없습니다</button></li>')
        + '</ul></div></div>';
    });
    h += '</div>';
    h += '<p class="ig3-src">근거 · <b>도시정비법</b> 기준 권리 기준표(8개 항목). 정관이 다르면 정관이 우선합니다.</p>';
    b.innerHTML = h;
    b.addEventListener('click', function (e) {
      var tile = e.target.closest('.ig3-tile');
      if (!tile) return;
      if (e.target.closest('[data-open]')) {
        e.stopPropagation();
        if (!fold.open) { var sm = fold.querySelector('summary'); if (sm) sm.click(); }
        fold.scrollIntoView({ behavior: 'smooth', block: 'center' });
        haptic();
        return;
      }
      var was = tile.classList.contains('on');
      $$('.ig3-tile', b).forEach(function (x) { x.classList.remove('on'); });
      if (!was) tile.classList.add('on');
      haptic();
    });
    fold.parentNode.insertBefore(c, fold);
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ③ 사업 개요 · 공정별 스펙 링 — #rgSummary · #progress
     ═══════════════════════════════════════════════════════════════════ */
  function mountSpec() {
    var sec = $('rgSummary'); if (!sec) return true;
    if (sec.querySelector('.ig3-spec-card')) return true;
    var anchor = sec.querySelector('.rg-judge');
    var c = cardShell('ig3-spec-card', 'i-buildings', '사업 개요', '고시에 적힌 건축 계획',
      '금정구 고시 제2024-113호 7. 건축계획 값을 그대로 옮겼습니다.');
    var b = body(c);
    var specs = [
      { k: '대지면적', v: '149,683', u: '㎡', s: '건축면적 23,807.37㎡' },
      { k: '연면적', v: '781,588', u: '㎡', s: '5-1·2·3BL 합계' },
      { k: '최고 층수', v: '49', u: '층', s: '5-2·5-3BL · 148.45m' },
      { k: '규모', v: '28', u: '개동', s: '3,802세대 · 임대 386' }
    ];
    var h = '<div class="ig3-rings">'
      + '<div class="ig3-ringc"><span class="box">' + ringSvg(97, 46, 4.4) + '<b>97%</b></span>'
      + '<span class="tx"><b>288.91%</b><span>용적률 · 상한 297.2% 대비</span></span></div>'
      + '<div class="ig3-ringc"><span class="box">' + ringSvg(36, 46, 4.4) + '<b>36%</b></span>'
      + '<span class="tx"><b>21.37%</b><span>건폐율 · 5-2BL 60% 이하</span></span></div>'
      + '</div><div class="ig3-spec">';
    specs.forEach(function (s) {
      h += '<div class="ig3-spec-c"><span class="k">' + esc(s.k) + '</span>'
        + '<span class="v">' + esc(s.v) + '<em>' + esc(s.u) + '</em></span>'
        + '<span class="s">' + esc(s.s) + '</span></div>';
    });
    h += '</div>';
    h += '<p class="ig3-src">링은 <b>법정 상한 대비 비율</b>입니다. 값은 고시 원문(자료실 PDF)에서 확인할 수 있습니다.</p>';
    b.innerHTML = h;
    if (anchor) anchor.parentNode.insertBefore(c, anchor.nextSibling);
    else sec.insertBefore(c, sec.firstChild);
    return true;
  }

  function mountProgress() {
    var sec = $('progress'); if (!sec) return true;
    var stepper = sec.querySelector('.stepper'); if (!stepper) return true;
    if (sec.querySelector('.ig3-prog')) return true;
    var lis = $$('.stepper-list li', stepper);
    if (!lis.length) return true;
    var c = cardShell('ig3-prog', 'i-chart', '공정 링', '8단계를 링으로 봅니다',
      '완료는 초록, 지금 단계는 도는 링, 예정은 회색입니다.');
    var b = body(c);
    var h = '<div class="ig3-steps">';
    lis.forEach(function (li, i) {
      var cls = /current/.test(li.className) ? 'cur' : (/done/.test(li.className) ? 'done' : 'fut');
      var pct = cls === 'done' ? 100 : (cls === 'cur' ? 100 : 0);
      var nm = txt(li, '.step-name');
      var sb = txt(li, '.step-sub');
      var inner = cls === 'done' ? '✓' : String(i + 1);
      h += '<div class="ig3-step ' + cls + '">'
        + '<span class="box">' + ringSvg(pct, 42, cls === 'cur' ? 3.4 : 3.6, '', '') + '<b>' + esc(inner) + '</b></span>'
        + '<span class="nm">' + esc(nm) + '</span>'
        + '<span class="sb">' + esc(sb.replace(/^현재 · /, '')) + '</span>'
        + '</div>';
    });
    h += '</div>';
    var cur = lis.filter(function (li) { return /current/.test(li.className); })[0];
    h += '<p class="ig3-src">' + (cur
      ? '지금은 <b>' + esc(txt(cur, '.step-name')) + '</b> · ' + esc(txt(cur, '.step-sub')) + '. 다음 단계는 ' + esc(txt(lis[lis.indexOf(cur) + 1] || cur, '.step-name')) + '입니다.'
      : '현재 단계 표시가 없습니다.') + '</p>';
    b.innerHTML = h;
    stepper.parentNode.insertBefore(c, stepper);
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ④ 조합원 vs 일반분양가 갭 차트 — #compare
     ═══════════════════════════════════════════════════════════════════ */
  function mountGap() {
    var sec = $('compare'); if (!sec) return true;
    var grid = sec.querySelector('.compare-grid'); if (!grid) return true;
    if (sec.querySelector('.ig3-gap')) { repaintGap(sec); return true; }
    var c = cardShell('ig3-gap', 'i-trend', '갭 차트', '조합원가와 예상 일반분양가의 격차',
      '인근 대장 단지 시세를 예상 일반분양가로 놓고 나란히 봤습니다. 평형·단지를 바꾸면 바로 따라옵니다.');
    grid.parentNode.insertBefore(c, grid);
    sec.__ig3gap = c;
    repaintGap(sec);
    /* 안전마진 카드의 선택이 바뀌면 갭도 다시 */
    var t = 0;
    document.addEventListener('click', function (e) {
      if (!e.target.closest || !e.target.closest('#safetyMargin, #smTypes, #smComplexes, #smPeriods')) return;
      clearTimeout(t); t = setTimeout(function () { safe(function () { repaintGap(sec); }); }, 260);
    }, true);
    return true;
  }
  function repaintGap(sec) {
    var c = sec.querySelector('.ig3-gap'); if (!c) return;
    var b = body(c);
    var sg5 = parseMoney(txt('smKpiSg5Price')) || 627780000;
    var comp = parseMoney(txt('smKpiCompPrice')) || 949000000;
    var compName = (txt('smKpiCompLabel') || '포레스티지 시세').replace(/\s*시세$/, '');
    var gap = comp - sg5;
    var pct = comp ? (gap / comp * 100) : 0;
    var max = Math.max(sg5, comp) * 1.04 || 1;
    var lw = clamp(sg5 / max * 100, 8, 100), rw = clamp(comp / max * 100, 8, 100);
    var h = '<div class="ig3-gap-top"><b>' + esc(eok(Math.abs(gap)) + '원') + '</b>'
      + '<span>' + esc((gap >= 0 ? '조합원가가 ' : '조합원가가 ') + Math.abs(pct).toFixed(1) + '% ' + (gap >= 0 ? '낮음' : '높음') + ' · ' + compName + ' 기준') + '</span></div>';
    h += '<div class="ig3-gapchart">'
      + '<div class="ig3-gaprow">'
      + '<div class="ig3-gapbar-l"><i style="width:' + lw.toFixed(1) + '%"></i></div>'
      + '<div class="ig3-gapaxis"><i></i><span>0</span><i></i></div>'
      + '<div class="ig3-gapbar-r"><i style="width:' + rw.toFixed(1) + '%"></i></div>'
      + '</div>'
      + '<div class="ig3-gaplb"><span>조합원 분양가<b>' + esc(eok(sg5)) + '</b></span><span></span>'
      + '<span>예상 일반분양가<b>' + esc(eok(comp)) + '</b></span></div>'
      + '</div>';
    h += '<div class="ig3-gapfill"><b>' + esc(eok(Math.abs(gap)) + '원') + '</b><span>'
      + esc(gap >= 0 ? '조합원이 덜 내는 차이(추정)' : '조합원가가 더 높은 상태') + '</span>'
      + '<button type="button" class="go" data-gapgo="1">평형 바꿔 보기 ›</button></div>';
    h += '<p class="ig3-src">예상 일반분양가는 <b>' + esc(compName) + '</b> 실거래 기준 <b>추정</b>입니다. 실제 일반분양가는 관리처분계획에서 정해집니다.</p>';
    b.innerHTML = h;
    b.querySelector('[data-gapgo]').addEventListener('click', function () {
      var t = $('safetyMargin');
      if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑤ 부산 정비사업 단계 분포 바 (제목 숫자는 칩 합계) — #busanRdev · #neighbor
     ═══════════════════════════════════════════════════════════════════ */
  var STAGE_COL = {
    '착공': '#34c759', '관리처분': '#30b0c7', '사업시행': '#0a84ff',
    '건축·심의': '#5e5ce6', '조합설립': '#bf5af2', '추진위·모집': '#ff9f0a',
    '구역지정': '#8e8e93'
  };
  function stageRows(chips) {
    if (!chips) return [];
    return $$('button', chips).slice(1).map(function (btn) {
      var t = txt(btn);
      var m = t.match(/^(.*?)\s+([\d,]+)$/);
      var label = m ? m[1].trim() : t;
      var n = m ? num(m[2].replace(/,/g, ''), 0) : 0;
      return { label: label, n: n, btn: btn, col: STAGE_COL[label] || '#8e8e93' };
    }).filter(function (r) { return r.label && r.label !== '전체'; });
  }
  function mountDist() {
    var sec = $('busanRdev'); if (!sec) return true;
    var chips = $('bxChipsS'); var chart = sec.querySelector('.bx-chart');
    if (!chips || !chart) return true;
    var rows = stageRows(chips);
    if (!rows.length) return true;
    /* v296 — 제목 숫자를 고정값으로 두지 않고 지금 칩 합계(전체 구역 수)에서 만든다.
       (구역이 늘어 385곳이 됐는데 제목만 378곳으로 남아 있던 결함 수정) */
    var total = rows.reduce(function (a, r) { return a + r.n; }, 0) || 1;
    var distTitle = n0(total) + '곳은 지금 어느 단계에 있나';
    var c = sec.querySelector('.ig3-dist-card');
    if (!c) {
      c = cardShell('ig3-dist-card', 'i-chart', '단계 분포', distTitle,
        '저장공간 바처럼 단계별 비중을 봅니다. 막대를 누르면 아래 목록이 그 단계만 남습니다.');
      chart.parentNode.insertBefore(c, chart);
    } else {
      var tt = c.querySelector('.ig3-title');
      if (tt && tt.textContent !== distTitle) tt.textContent = distTitle;
    }
    var b = body(c);
    var h = '<div class="ig3-dist">';
    rows.forEach(function (r, i) {
      h += '<button type="button" data-si="' + i + '"' + (r.label === '사업시행' ? ' class="mine"' : '')
        + ' style="flex-grow:' + r.n + '" aria-label="' + esc(r.label + ' ' + r.n + '곳') + '">'
        + '<i style="background:' + r.col + '"></i></button>';
    });
    h += '</div><div class="ig3-dist-legend">';
    rows.forEach(function (r) {
      h += '<span class="ig3-dist-l"><i style="background:' + r.col + '"></i>' + esc(r.label)
        + '<b>' + r.n + '<span style="font-weight:700;color:var(--i3-sub)"> · ' + Math.round(r.n / total * 100) + '%</span></b></span>';
    });
    h += '</div>';
    h += '<p class="ig3-src">합계 <b>' + n0(total) + '곳</b> · 우리 구역은 <b>사업시행</b> 단계입니다. 막대를 누르면 위 단계 칩도 함께 바뀝니다.</p>';
    b.innerHTML = h;
    c.setAttribute('data-sig', rows.map(function (r) { return r.label + r.n; }).join('|'));
    b.addEventListener('click', function (e) {
      var seg = e.target.closest('[data-si]');
      if (!seg) return;
      var fresh = stageRows($('bxChipsS'));
      var r = fresh[+seg.getAttribute('data-si')] || rows[+seg.getAttribute('data-si')];
      if (!r || !r.btn) return;
      r.btn.click();
      haptic();
      var rowsEl = $('bxRows');
      if (rowsEl) setTimeout(function () { rowsEl.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 120);
    });
    return true;
  }
  function mountNeighborDist() {
    var sec = $('neighbor'); if (!sec) return true;
    var tl = $('dlTimeline'); if (!tl) return true;
    if (sec.querySelector('.ig3-nb')) return true;
    var rows = stageRows($('bxChipsS'));
    if (!rows.length) return true;
    var total = rows.reduce(function (a, r) { return a + r.n; }, 0) || 1;
    var c = cardShell('ig3-nb', 'i-buildings', '부산 전체 흐름', '옆 동네가 있는 자리',
      '부산 ' + n0(total) + '곳 중 우리 구역과 같은 단계는 사업시행 ' + (rows.filter(function (r) { return r.label === '사업시행'; })[0] || { n: 0 }).n + '곳입니다.');
    var b = body(c);
    var h = '<div class="ig3-dist-mini" role="img" aria-label="부산 정비사업 단계 분포">';
    rows.forEach(function (r) { h += '<i style="width:' + (r.n / total * 100).toFixed(2) + '%;background:' + r.col + '"></i>'; });
    h += '</div><div class="ig3-dist-legend">';
    rows.slice(0, 4).forEach(function (r) {
      h += '<span class="ig3-dist-l"><i style="background:' + r.col + '"></i>' + esc(r.label) + '<b>' + r.n + '</b></span>';
    });
    h += '</div><p class="ig3-src">막대를 누르면 <b>부산 정비사업 현황</b>에서 단계별로 볼 수 있습니다.</p>';
    b.innerHTML = h;
    b.addEventListener('click', function () {
      var t = $('busanRdev'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    tl.parentNode.insertBefore(c, tl);
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑥ 오늘의 신문 카테고리 비율 바 — #news
     ═══════════════════════════════════════════════════════════════════ */
  /* v479 — 6개 카테고리(부동산·사회 · 경제 · 산업 · 정치 · 세계 · IT) 색 — index.html NP_CAT_META 와 같은 순서 */
  var CAT_COL = ['#0a84ff', '#5e5ce6', '#30b0c7', '#ff9f0a', '#bf5af2', '#34c759'];
  function newsGroups(paper) {
    var cats = $$('.np-cat', paper);
    var out = [];
    cats.forEach(function (head) {
      var name = txt(head, '.np-cat-name') || txt(head);
      var nodes = [head];
      var n = 0;
      var nx = head.nextElementSibling;
      while (nx && !nx.classList.contains('np-cat')) {
        if (nx.classList.contains('np-list')) { nodes.push(nx); n += nx.querySelectorAll('.np-item').length; }
        nx = nx.nextElementSibling;
      }
      if (name) out.push({ name: name, n: n, nodes: nodes });
    });
    return out;
  }
  function mountNewsCat() {
    var sec = $('news'); if (!sec) return true;
    var paper = $('newsPaperRoot'); if (!paper) return true;
    var groups = newsGroups(paper);
    if (!groups.length) return true;
    var c = sec.querySelector('.ig3-newscat');
    if (!c) {
      c = cardShell('ig3-newscat', 'i-news', '오늘 지면', '카테고리 비중 한눈에',
        '카테고리를 누르면 그 면만 남습니다. 다시 누르면 전체로 돌아옵니다.');
      paper.parentNode.insertBefore(c, paper);
    }
    var b = body(c);
    var total = groups.reduce(function (a, g) { return a + g.n; }, 0) || 1;
    var sig = groups.map(function (g) { return g.name + g.n; }).join('|');
    if (c.getAttribute('data-sig') === sig) return true;
    c.setAttribute('data-sig', sig);
    var h = '<div class="ig3-cat">';
    groups.forEach(function (g, i) {
      h += '<i style="flex:' + g.n + ' 1 0;background:' + CAT_COL[i % CAT_COL.length] + '"></i>';
    });
    h += '</div><div class="ig3-chips">';
    h += '<button type="button" class="ig3-chip on" data-cat="all"><i style="background:linear-gradient(90deg,#0a84ff,#bf5af2)"></i>전체 <em>' + total + '건</em></button>';
    groups.forEach(function (g, i) {
      h += '<button type="button" class="ig3-chip" data-cat="' + i + '"><i style="background:' + CAT_COL[i % CAT_COL.length] + '"></i>'
        + esc(g.name) + ' <em>' + g.n + '</em></button>';
    });
    h += '</div>';
    h += '<p class="ig3-src">총 <b>' + total + '건</b> · 카테고리는 지면의 구분을 그대로 따랐습니다.</p>';
    b.innerHTML = h;
    if (!window.__ig3newsbind) {
      window.__ig3newsbind = 1;
      document.addEventListener('click', function (e) {
        var chip = e.target.closest && e.target.closest('#news .ig3-newscat .ig3-chip');
        if (!chip) return;
        var card = chip.closest('.ig3-newscat');
        var paper = $('newsPaperRoot');
        var live = newsGroups(paper);
        if (!live.length) return;
        var key = chip.getAttribute('data-cat');
        var wasOn = chip.classList.contains('on');
        $$('.ig3-chip', card).forEach(function (x) { x.classList.remove('on'); });
        if (key === 'all' || (wasOn && key !== 'all')) {
          live.forEach(function (g) { g.nodes.forEach(function (nd) { nd.classList.remove('ig3-off'); }); });
          var all = card.querySelector('[data-cat="all"]'); if (all) all.classList.add('on');
        } else {
          chip.classList.add('on');
          live.forEach(function (g, i) {
            g.nodes.forEach(function (nd) { nd.classList.toggle('ig3-off', String(i) !== key); });
          });
        }
        /* v471 — 상단 `오늘 아침 주요 N건`을 선택한 카테고리 건수로 맞추고, 전체로 돌아오면 복원 */
        var subHead = paper ? paper.querySelector('.np-subhead b') : null;
        if (subHead) {
          if (!subHead.getAttribute('data-base')) subHead.setAttribute('data-base', subHead.textContent || '');
          var baseTxt = subHead.getAttribute('data-base') || '';
          if (key === 'all' || (wasOn && key !== 'all')) {
            subHead.textContent = baseTxt;
          } else {
            var gi = parseInt(key, 10), gsel = live[gi];
            subHead.textContent = gsel ? baseTxt.replace(/\d+건/, gsel.n + '건') : baseTxt;
          }
        }
        haptic();
      }, true);
    }
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑦ 오늘의 시황 미니 스파크라인 — #daily
     ═══════════════════════════════════════════════════════════════════ */
  function pathPoints(d) {
    if (!d) return [];
    var pts = [];
    var m = d.match(/M\s*(-?[\d.]+)[ ,](-?[\d.]+)/);
    if (m) pts.push([parseFloat(m[1]), parseFloat(m[2])]);
    var re = /C\s*(-?[\d.]+)[ ,](-?[\d.]+)\s+(-?[\d.]+)[ ,](-?[\d.]+)\s+(-?[\d.]+)[ ,](-?[\d.]+)/g, mm;
    while ((mm = re.exec(d))) pts.push([parseFloat(mm[5]), parseFloat(mm[6])]);
    return pts;
  }
  function axisMap(svg) {
    var lines = $$('.ig-grid', svg), labels = $$('.ig-gv', svg);
    if (lines.length < 2 || labels.length < 2) return null;
    var a = { y: parseFloat(lines[0].getAttribute('y1')), v: parseMoney(txt(labels[0])) };
    var b = { y: parseFloat(lines[1].getAttribute('y1')), v: parseMoney(txt(labels[1])) };
    if (!isFinite(a.y) || !isFinite(b.y) || a.y === b.y || !a.v || !b.v) return null;
    return function (y) { return a.v + (y - a.y) * (b.v - a.v) / (b.y - a.y); };
  }
  function sparkSvg(vals, col) {
    if (!vals || vals.length < 2) return '';
    var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
    var span = (max - min) || 1;
    var pts = vals.map(function (v, i) {
      var x = 2 + i * (96 / (vals.length - 1));
      var y = 26 - (v - min) / span * 22;
      return x.toFixed(1) + ',' + y.toFixed(1);
    });
    return '<svg class="sp" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">'
      + '<path d="M' + pts.join(' L') + '" stroke="' + col + '"></path>'
      + '<circle cx="' + pts[pts.length - 1].split(',')[0] + '" cy="' + pts[pts.length - 1].split(',')[1] + '" r="2.1" fill="' + col + '"></circle>'
      + '</svg>';
  }
  function deltaBadge(pctv, unit) {
    var cls = pctv > 0.05 ? 'up' : (pctv < -0.05 ? 'down' : 'flat');
    var arrow = pctv > 0.05 ? '▲' : (pctv < -0.05 ? '▼' : '·');
    return '<span class="d ' + cls + '">' + arrow + ' ' + Math.abs(pctv).toFixed(1) + (unit || '%') + ' <span style="font-weight:700;color:var(--i3-sub)">전월 대비</span></span>';
  }
  function mountSpark() {
    var sec = $('daily'); if (!sec) return true;
    var meta = sec.querySelector('.dl-meta');
    if (!meta) return true;
    var c = sec.querySelector('.ig3-spark-card');
    if (!c) {
      c = cardShell('ig3-spark-card', 'i-trend', '오늘의 시황', '최근 1년 실거래 흐름',
        '실거래 그래프의 최근 1년 값을 그대로 잘라 그렸습니다.');
      meta.parentNode.insertBefore(c, meta.nextSibling);
    }
    var b = body(c);
    var svgEl = sec.querySelector('#dlChartWrap svg');
    var groupsEl = $('#dlMetricSeg');
    var metric = '';
    if (groupsEl) {
      var on = groupsEl.querySelector('button.active, button.is-active, button[aria-pressed="true"]');
      metric = on ? (on.getAttribute('data-metric') || '') : '';
    }
    var saleP = sec.querySelector('.ig-line.sale'), jeonP = sec.querySelector('.ig-line.jeonse'), wolP = sec.querySelector('.ig-line.wolse');
    /* v369 — 캡션에 쓰는 수치도 서명에 넣는다. renderDaily() 가 칩(#dlMonthCount·#dlMonthAvg·#dlMonthMax)을
       실제 값으로 바꿔도 그래프 경로가 그대로면 조기 반환해 11-26 정적 폴백 캡션이 그대로 남아 있었다. */
    var capCnt = txt('dlMonthCount'), capAvg = txt('dlMonthAvg'), capMax = txt('dlMonthMax');
    var sig = [metric, capCnt, capAvg, capMax, saleP && saleP.getAttribute('d'), jeonP && jeonP.getAttribute('d'), wolP && wolP.getAttribute('d')].join('#');
    if (c.getAttribute('data-sig') === sig && b.innerHTML && !/읽는 중/.test(b.innerHTML)) return true;
    var map = svgEl ? axisMap(svgEl) : null;
    function series(p) {
      if (!p) return [];
      var pts = pathPoints(p.getAttribute('d') || '');
      if (!pts.length) return [];
      return pts.map(function (q) { return map ? map(q[1]) : q[1]; });
    }
    var isWolse = metric === 'wolse' || (!saleP && !!wolP);
    var sale = isWolse ? series(wolP) : series(saleP);
    var sec2 = isWolse ? [] : series(jeonP);
    var name1 = isWolse ? '월세 평균' : '매매 평균';
    var name2 = '전세';
    if (!sale.length && sec2.length) { sale = sec2; sec2 = []; name1 = '전세 평균'; }
    if (!sale.length) {
      b.innerHTML = '<p class="ig3-note">그래프를 읽는 중입니다…</p>';
      var tries = (c.__ig3tries || 0) + 1;
      c.__ig3tries = tries;
      if (tries <= 8) setTimeout(function () { safe(mountSpark); }, 300);
      return true;
    }
    c.setAttribute('data-sig', sig);
    c.__ig3tries = 0;
    function chg(arr) {
      if (arr.length < 2) return 0;
      var a = arr[arr.length - 2], z = arr[arr.length - 1];
      if (!a) return 0;
      return (z - a) / Math.abs(a) * 100;
    }
    var h = '<div class="ig3-sparks">';
    h += '<div class="ig3-spark"><span class="k">' + esc(name1) + '</span><span class="v">' + (map ? esc(moneyShort(sale[sale.length - 1])) : '지수') + '</span>'
      + sparkSvg(sale, '#34c759') + deltaBadge(chg(sale)) + '</div>';
    if (sec2.length) {
      h += '<div class="ig3-spark"><span class="k">' + esc(name2) + ' 평균</span><span class="v">' + (map ? esc(moneyShort(sec2[sec2.length - 1])) : '지수') + '</span>'
        + sparkSvg(sec2, '#0a84ff') + deltaBadge(chg(sec2)) + '</div>';
      var ratio = [];
      for (var i = 0; i < Math.min(sale.length, sec2.length); i++) if (sale[i]) ratio.push(sec2[i] / sale[i] * 100);
      if (ratio.length > 1) {
        var lastRatio = ratio[ratio.length - 1];
        h += '<div class="ig3-spark"><span class="k">전세가율</span><span class="v">' + lastRatio.toFixed(1) + '<em>%</em></span>'
          + sparkSvg(ratio, '#bf5af2') + deltaBadge(chg(ratio), '%p') + '</div>';
      }
    }
    h += '</div>';
    var cnt = capCnt, avg = capAvg, mx = capMax;
    if (cnt) h += '<p class="ig3-src">이번 달 금정구 매매 <b>' + esc(cnt) + '건</b> · 평균 <b>' + esc(avg) + '</b> · 최고 <b>' + esc(mx) + '</b></p>';
    h += '<p class="ig3-src">값은 실거래 그래프의 <b>마지막 두 구간</b>을 비교한 것입니다. 전월 대비는 그래프 표본 간격(1년·6개월)에 따릅니다.</p>';
    b.innerHTML = h;
    /* v471 — 카드가 3개면 3등분 한 줄로 고정 */
    var sparksEl = b.querySelector('.ig3-sparks');
    if (sparksEl && sparksEl.children.length === 3) sparksEl.classList.add('is-3');
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑧ 고시·공문 iOS 파일 앱 스타일 — #archive · #vault
     ═══════════════════════════════════════════════════════════════════ */
  var PDF_SIZE = { design: '21MB', gosi: '0.4MB', board86: '1.0MB', costreply: '0.2MB', costcalc: '0.1MB', costsummary: '0.2MB' };
  var PDF_PAGES = { design: 28, gosi: 19, board86: 7, costreply: 1, costcalc: 2, costsummary: 1 };
  function plainTitle(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html || '');
    return String(d.textContent || '').replace(/\s+/g, ' ').trim();
  }
  function fileRow(key, doc) {
    var pages = PDF_PAGES[key] || (String(doc.sub || '').match(/(\d+)\s*쪽/) || [])[1] || '';
    var sm = String(doc.sub || '').match(/\(([\d.]+)\s*MB\)/);
    var size = PDF_SIZE[key] || (sm ? sm[1] + 'MB' : '');
    var title = plainTitle(doc.title).replace(/^[^\w가-힣]+/, '');
    return '<button type="button" class="ig3-file" data-pdf="' + esc(key) + '">'
      + '<span class="ig3-fic">PDF</span>'
      + '<span class="ig3-ftx"><b>' + esc(title) + '</b><span>' + esc((doc.name || '').replace(/_/g, ' ').slice(0, 42)) + '</span></span>'
      + '<span class="ig3-fmeta"><b>' + esc(pages ? pages + '쪽' : 'PDF') + '</b><span>' + esc(size) + '</span></span>'
      + '</button>';
  }
  function mountFiles() {
    var sec = $('archive'); if (!sec) return true;
    var docs = window.PDF_DOCS || {};
    var keys = Object.keys(docs);
    if (!keys.length) return true;
    var anchor = sec.querySelector('#docTimeline');
    if (!anchor) return true;
    var c = sec.querySelector('.ig3-files-card');
    if (!c) {
      c = cardShell('ig3-files-card', 'i-folder', '고시·원문 파일', '원문 파일',
        '누르면 앱 안의 PDF 리더로 바로 열립니다.');
      var b0 = body(c);
      b0.innerHTML = '<div class="ig3-files">' + keys.map(function (k) { return fileRow(k, docs[k]); }).join('') + '</div>'
        + '<p class="ig3-src">기기에 저장되는 크기입니다. <b>설계변경안 21MB</b>는 Wi-Fi에서 받는 편이 좋습니다.</p>';
      b0.addEventListener('click', function (e) {
        var row = e.target.closest('[data-pdf]');
        if (!row) return;
        var k = row.getAttribute('data-pdf');
        if (typeof window.openPdfModal === 'function') window.openPdfModal(k);
      });
      anchor.parentNode.insertBefore(c, anchor);
    }
    /* 문서 카드에 파일 배지 */
    addFileBadges(sec);
    return true;
  }
  function addFileBadges(sec) {
    /* PDF 문서 카드 */
    $$('.pdf-doc-card', sec).forEach(function (cd) {
      if (cd.querySelector('.ig3-filebar')) return;
      var cat = txt(cd, '.post-cat');
      var pages = (cat.match(/\((\d+)\s*p\)/i) || [])[1];
      var date = '';
      var meta = cd.querySelector('.post-meta span:not(.post-cat)');
      if (meta) date = txt(meta);
      var onClick = cd.getAttribute('onclick') || '';
      var key = (onClick.match(/openPdfModal\('([^']+)'\)/) || [])[1] || '';
      var size = PDF_SIZE[key] || '';
      var bar = document.createElement('div');
      bar.className = 'ig3-filebar';
      bar.innerHTML = '<span class="ig3-pill ig3-fbar-pdf">PDF' + (pages ? ' · ' + pages + 'p' : '') + '</span>'
        + (size ? '<span class="ig3-pill grey">' + size + '</span>' : '')
        + (date ? '<span class="ig3-pill grey">' + esc(date) + '</span>' : '');
      var t = cd.querySelector('.post-title');
      if (t && t.parentNode) t.parentNode.insertBefore(bar, t.nextSibling);
      else cd.appendChild(bar);
    });
    /* 고시·공문 타임라인 카드 */
    $$('.dtl-card', sec).forEach(function (cd) {
      if (cd.querySelector('.ig3-filebar')) return;
      var date = txt(cd, '.dtl-date');
      var btn = cd.querySelector('.dtl-more');
      if (!btn) return;
      var bt = txt(btn);
      var pages = (bt.match(/\((\d+)\s*쪽\)/) || [])[1];
      if (!/PDF/.test(bt)) return;
      var key = (btn.getAttribute('onclick') || '').match(/openPdfModal\('([^']+)'\)/);
      var size = key ? (PDF_SIZE[key[1]] || '') : '';
      var bar = document.createElement('div');
      bar.className = 'ig3-filebar';
      bar.innerHTML = '<span class="ig3-pill ig3-fbar-pdf">PDF' + (pages ? ' · ' + pages + 'p' : '') + '</span>'
        + (size ? '<span class="ig3-pill grey">' + size + '</span>' : '')
        + (date ? '<span class="ig3-pill grey">' + esc(date) + '</span>' : '');
      if (btn.parentNode) btn.parentNode.insertBefore(bar, btn.nextSibling);
    });
  }
  function mountVault() {
    var sec = $('vault'); if (!sec) return true;
    var holder = $('v215VaultBody'); if (!holder) return true;
    var c = holder.querySelector('.ig3-vaultstat');
    if (!c) {
      var notice = holder.querySelector('.v215-vnotice');
      c = cardShell('ig3-vaultstat', 'i-lock', '파일 앱', '내 서류 보관함',
        '사진은 기기에만 저장됩니다. 서버로 보내지 않습니다.');
      if (notice && notice.parentNode) notice.parentNode.insertBefore(c, notice.nextSibling);
      else holder.insertBefore(c, holder.firstChild);
    }
    paintVault(holder, c);
    return true;
  }
  function paintVault(holder, c) {
    if (!holder || !c) return;
    var count = txt($('v215VCount')) || '0';
    var use = txt($('v215VUse')).replace(/^·\s*/, '');
    var size = (use.match(/[\d.]+\s*[KM]B/) || [''])[0];
    var cats = $$('.v215-vcat:not([data-cat="all"])', holder).length || 5;
    var sig = count + '|' + size + '|' + cats;
    if (c.getAttribute('data-sig') === sig) return;
    c.setAttribute('data-sig', sig);
    body(c).innerHTML = '<div class="ig3-storage">'
      + '<div class="c"><span>보관 사진</span><b>' + esc(count) + '장</b></div>'
      + '<div class="c"><span>기기 저장</span><b>' + esc(size || '—') + '</b></div>'
      + '<div class="c"><span>분류</span><b>' + cats + '종</b></div>'
      + '</div>'
      + '<p class="ig3-src">등기부등본 · 분양신청 통지서 · 감정평가 통지 · 서면결의서를 사진으로 모읍니다.</p>';
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑨ 출석 '완벽한 한 달' 링 · OX 퀴즈 — #attendance · #loungeHealthQuiz
     ═══════════════════════════════════════════════════════════════════ */
  function mountAtt() {
    var sec = $('attendance'); if (!sec) return true;
    var badges = $('sg5AttBadges'); if (!badges) return true;
    var c = sec.querySelector('.ig3-att-card');
    if (!c) {
      c = cardShell('ig3-att-card', 'i-flame', '완벽한 한 달', '이번 달 출석 페이스',
        '오늘까지 지난 날짜 중 며칠을 채웠는지 링으로 봅니다.');
      badges.parentNode.insertBefore(c, badges.nextSibling);
    }
    var b = body(c);
    var monthTxt = txt(sec, '.sky-att-month') || '';
    var has = $$('.att-day.has', sec).length;
    var mm = monthTxt.match(/(\d{4})\s*년\s*(\d{1,2})\s*월/);
    var now = new Date();
    var y = mm ? +mm[1] : now.getFullYear();
    var m = mm ? +mm[2] : now.getMonth() + 1;
    var dim = new Date(y, m, 0).getDate();
    var elapsed = dim;
    if (y === now.getFullYear() && m === now.getMonth() + 1) elapsed = now.getDate();
    else if (y > now.getFullYear() || (y === now.getFullYear() && m > now.getMonth() + 1)) elapsed = 0;
    var pct = elapsed ? clamp(has / elapsed * 100, 0, 100) : 0;
    var streak = 0;
    var b7 = txt($('sg5AttB7'));
    var sm = b7.match(/(\d+)\s*\/\s*(\d+)일/);
    if (sm) streak = +sm[1];
    var stTxt = txt($('attStatus'));
    var h = '<div class="ig3-att">'
      + '<span class="box">' + ringSvg(pct, 62, 6, pct >= 100 ? 'done' : '') + '<b>' + has + '/' + (elapsed || dim) + '<i>일</i></b></span>'
      + '<span class="tx"><b>' + esc(elapsed ? '이번 달 ' + Math.round(pct) + '% 채웠어요' : '이번 달은 아직 시작 전입니다') + '</b>'
      + '<span>' + esc(monthTxt + ' · 출석 ' + has + '일' + (elapsed ? ' / 지난 ' + elapsed + '일' : '')) + '</span>'
      + '<span class="badges">'
      + (streak ? '<span class="ig3-flame"><svg class="ic" aria-hidden="true" focusable="false"><use href="#i-flame"></use></svg>' + streak + '일 연속</span>' : '')
      + (pct >= 100 && elapsed ? '<span class="ig3-pill green">완벽한 한 달</span>' : (elapsed ? '<span class="ig3-pill grey">개근까지 ' + Math.max(0, elapsed - has) + '일</span>' : ''))
      + '</span></span>'
      + '</div>';
    if (stTxt) h += '<p class="ig3-src">' + esc(stTxt) + '</p>';
    b.innerHTML = h;
    return true;
  }
  function mountQuiz() {
    var sec = $('loungeHealthQuiz'); if (!sec) return true;
    var opts = $('hqOpts'); if (!opts) return true;
    var c = sec.querySelector('.ig3-quiz-card');
    if (!c) {
      c = cardShell('ig3-quiz-card', 'i-heart', '정답률', '오늘 푼 문제 기록',
        '이 화면에서 고른 답의 정답률입니다. 정답이면 카드가 튀어 오릅니다.');
      opts.parentNode.insertBefore(c, opts.nextSibling);
    }
    var b = body(c);
    var st = window.__ig3quiz || (window.__ig3quiz = { t: 0, ok: 0 });

    /* v458 — 뼈대는 한 번만 만들고, 바뀐 글자·막대 너비만 그 자리에서 고친다.
       예전에는 paint() 마다 b.innerHTML 을 통째로 갈아 끼웠고, 아래 MutationObserver 가
       그 교체를 다시 감지해 120ms 마다 끝없이 다시 그렸다(초당 8번, DOM 노드 새로 생성).
       노드가 새로 만들어질 때마다 v359 글자 스냅(11px)·v302 글자 하한(11px)이 지워졌다가
       다시 붙어 '이번 방문 정답률 · 푼 문제 · 설명' 글자가 10.065↔11px 로 오르내렸다. */
    var sk = b.querySelector('.ig3-quiz');
    if (!sk) {
      b.innerHTML = '<div class="ig3-quiz">'
        + '<div class="ig3-quiz-h"><span>이번 방문 정답률</span><b data-ig3q="rate">—</b></div>'
        + '<div class="ig3-quiz-track b"><div class="ig3-quiz-fill" data-ig3q="ratefill"></div></div>'
        + '<div class="ig3-quiz-h" style="margin-top:9px"><span>푼 문제</span><b data-ig3q="solved">0 / 30</b></div>'
        + '<div class="ig3-quiz-track"><div class="ig3-quiz-fill" data-ig3q="solvedfill"></div></div>'
        + '<p class="ig3-src" data-ig3q="src"></p>'
        + '</div>';
      sk = b.querySelector('.ig3-quiz');
    }
    var qRate = sk.querySelector('[data-ig3q="rate"]');
    var qRateFill = sk.querySelector('[data-ig3q="ratefill"]');
    var qSolved = sk.querySelector('[data-ig3q="solved"]');
    var qSolvedFill = sk.querySelector('[data-ig3q="solvedfill"]');
    var qSrc = sk.querySelector('[data-ig3q="src"]');
    function setTxt(el, v) { if (el && el.textContent !== v) el.textContent = v; }
    function setW(el, v) { if (el && el.style.width !== v) el.style.width = v; }
    function paint() {
      var prog = txt('hqProgress');
      var pm = prog.match(/(\d+)\s*\/\s*(\d+)/);
      var solved = pm ? +pm[1] : 0, tot = pm ? +pm[2] : 30;
      var rate = st.t ? Math.round(st.ok / st.t * 100) : 0;
      var sig = st.t + '|' + st.ok + '|' + solved + '|' + tot;
      /* 같은 값이면 DOM 을 건드리지 않는다 — 관찰자가 다시 울려 끝없이 도는 것을 막는다 */
      if (c.getAttribute('data-ig3q') === sig) return;
      c.setAttribute('data-ig3q', sig);
      setTxt(qRate, st.t ? rate + '%' : '—');
      setW(qRateFill, rate + '%');
      setTxt(qSolved, solved + ' / ' + tot);
      setW(qSolvedFill, (tot ? solved / tot * 100 : 0) + '%');
      setTxt(qSrc, (st.t ? '이번 방문 ' + st.t + '문제 중 ' + st.ok + '문제 정답.' : '문제를 고르면 정답률이 쌓입니다.')
        + ' 푼 문제 수는 기존 퀴즈 기록을 그대로 읽었습니다.');
    }
    paint();
    if (!c.__ig3bound) {
      c.__ig3bound = 1;
      document.addEventListener('click', function (e) {
        var btn = e.target.closest && e.target.closest('#hqOpts .hq-opt');
        if (!btn) return;
        setTimeout(function () {
          if (!btn.disabled) return;
          st.t++;
          if (btn.classList.contains('is-correct')) st.ok++;
          safe(paint);
        }, 90);
      }, true);
      if ('MutationObserver' in window) {
        var t = 0;
        new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { safe(paint); }, 120); })
          .observe(sec, { childList: true, subtree: true, characterData: true });
      }
    }
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑩ 오늘의 운세 오행 밸런스 — #fortune
     ═══════════════════════════════════════════════════════════════════ */
  var OH_COL = { '목': '#34c759', '화': '#ff3b30', '토': '#c9951b', '금': '#8e8e93', '수': '#0a84ff' };
  function colorOf(word) {
    var w = String(word || '');
    if (/주황/.test(w)) return '#ff9f0a';
    if (/붉|적|홍/.test(w)) return '#ff3b30';
    if (/노랑|황금|금색/.test(w)) return '#e0a800';
    if (/초록|녹/.test(w)) return '#34c759';
    if (/하늘|파랑|청/.test(w)) return '#0a84ff';
    if (/보라|자주|퍼플/.test(w)) return '#bf5af2';
    if (/흰|백/.test(w)) return '#f2f2f7';
    if (/검|흑/.test(w)) return '#1c1c1e';
    if (/은/.test(w)) return '#c7c7cc';
    return '#8e8e93';
  }
  function mountFortune() {
    var sec = $('fortune'); if (!sec) return true;
    var out = $('myeOut'); if (!out) return true;
    var c = sec.querySelector('.ig3-oh-card');
    if (!c) {
      c = cardShell('ig3-oh-card', 'i-zodiac', '오행 밸런스', '다섯 기운의 균형',
        '사주 여덟 글자의 오행 개수를 20% 기준선과 비교합니다.');
      out.parentNode.insertBefore(c, out.nextSibling);
    }
    var b = body(c);
    var rows = $$('.mye-obar-row', out);
    if (!rows.length) {
      b.innerHTML = '<p class="ig3-note">생년월일을 넣고 <b>사주 보기</b>를 누르면 다섯 기운의 균형과 오늘의 행운 칩이 나타납니다.</p>';
      return true;
    }
    var els = rows.map(function (r) {
      var k = (txt(r, '.mye-obar-k') || '').replace(/[木火土金水]/, '').trim();
      var v = txt(r, '.mye-obar-v');
      var pc = (v.match(/(\d+)%/) || [])[1];
      var cnt = (v.match(/(\d+)개/) || [])[1];
      return { k: k, p: num(pc, 0), n: num(cnt, 0) };
    });
    var luckNodes = $$('.mye-luck-v b', out);
    var fsig = els.map(function (e) { return e.k + e.p + e.n; }).join(',') + '|' + luckNodes.map(function (x) { return txt(x); }).join(',');
    if (c.getAttribute('data-sig') === fsig) return true;
    c.setAttribute('data-sig', fsig);
    var dev = 0;
    els.forEach(function (e) { dev += Math.abs(e.p - 20); });
    var score = clamp(Math.round(100 - dev / 1.6), 0, 100);
    var h = '<div class="ig3-att" style="margin-bottom:10px">'
      + '<span class="box" style="width:52px;height:52px">' + ringSvg(score, 52, 5) + '<b style="font-size:.7rem">' + score + '</b></span>'
      + '<span class="tx"><b>균형 지수 ' + score + '</b><span>다섯 기운이 20%씩 고를 때 100입니다. 없는 기운은 생활 습관으로 채우면 좋습니다.</span></span>'
      + '</div><div class="ig3-oh">';
    els.forEach(function (e) {
      h += '<div class="ig3-oh-row"><span class="ig3-oh-k">' + esc(e.k) + '</span>'
        + '<span class="ig3-oh-track"><i style="width:' + clamp(e.p, 0, 100) + '%;background:' + (OH_COL[e.k] || '#8e8e93') + '"></i><em title="기준 20%"></em></span>'
        + '<span class="ig3-oh-v"><b>' + e.n + '</b>개 · ' + e.p + '%</span></div>';
    });
    h += '</div>';
    var luckB = $$('.mye-luck-v b', out);
    var luck = luckB.map(function (x) { return txt(x); });
    if (luck.length >= 3) {
      h += '<div class="ig3-glasschips">'
        + '<span class="ig3-gchip"><i style="background:' + colorOf(luck[0]) + '"></i><span>행운 색</span><b>' + esc(luck[0]) + '</b></span>'
        + '<span class="ig3-gchip"><i style="background:linear-gradient(135deg,#0a84ff,#bf5af2)"></i><span>행운 숫자</span><b>' + esc(luck[1]) + '</b></span>'
        + '<span class="ig3-gchip"><i style="background:#30b0c7"></i><span>방향</span><b>' + esc(luck[2]) + '</b></span>'
        + '</div>';
    }
    h += '<p class="ig3-src">근거 · 사주 오행 분포와 오늘의 행운 값(색·숫자·방향)을 그대로 옮겼습니다. 별점은 원국과 오늘 일진의 상대 점수입니다.</p>';
    b.innerHTML = h;
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑪ 5개 탭 전환 탄성 슬라이드 & 패럴랙스
     ═══════════════════════════════════════════════════════════════════ */
  var TAB_ORDER = ['home', 'biz', 'market', 'docs', 'lounge'];
  var tabTimer = 0;
  function tabFx(prev, next) {
    if (REDUCED || !prev || !next || prev === next) return;
    var a = TAB_ORDER.indexOf(prev), b = TAB_ORDER.indexOf(next);
    if (a < 0 || b < 0) return;
    var dir = b > a ? 1 : -1;
    var pane = $('pane-' + next);
    if (!pane) return;
    /* 합성 레이어는 두 개만 — 헤더와 지금 열린 서브패널. (v240 이 260ms 로 줄인 이유와 같다) */
    var hd = document.querySelector('.rv-header');
    var sub = pane.querySelector('.rv-subpane.is-active') || pane;
    document.body.classList.add('ig3-tab-fx');
    if (hd) {
      hd.style.transition = 'transform 260ms cubic-bezier(.22,1,.36,1), opacity 200ms ease';
      hd.style.transform = 'translate3d(' + (dir * 10) + 'px,0,0)';
      hd.style.opacity = '0.9';
    }
    sub.style.transition = 'transform 300ms cubic-bezier(.22,1,.36,1)';
    sub.style.transform = 'translate3d(' + (dir * 7) + 'px,0,0)';
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (hd) { hd.style.transform = 'translate3d(0,0,0)'; hd.style.opacity = ''; }
        sub.style.transform = 'translate3d(0,0,0)';
      });
    });
    clearTimeout(tabTimer);
    tabTimer = setTimeout(function () {
      if (hd) { hd.style.transform = ''; hd.style.transition = ''; hd.style.opacity = ''; }
      sub.style.transform = ''; sub.style.transition = '';
      document.body.classList.remove('ig3-tab-fx');
    }, 400);
  }
  function mountTabFx() {
    if (window.__ig3tabfx) return true;
    window.__ig3tabfx = 1;
    var orig = window.sg5TabMotion;
    if (typeof orig !== 'function') return false;
    window.sg5TabMotion = function (prev, next) {
      try { orig.apply(this, arguments); } catch (e) {}
      safe(function () { tabFx(prev, next); });
    };
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     ⑫ 전 모달 iOS 시트 물리 통일 — #pdfModal · #dlModal · #sg5AptModal · #cmtPhotoModal
     ═══════════════════════════════════════════════════════════════════ */
  function closeApt() {
    var m = $('sg5AptModal'); if (!m) return;
    m.classList.remove('open');
    m.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('news-modal-open');
  }
  function sheetDrag(bd, panel, closeFn, opts) {
    if (!bd || !panel || bd.__ig3drag) return;
    bd.__ig3drag = 1;
    opts = opts || {};
    var grab = null;
    if (!opts.img) {
      grab = panel.querySelector('.ig3-grab');
      if (!grab) {
        grab = document.createElement('span');
        grab.className = 'ig3-grab';
        grab.setAttribute('aria-hidden', 'true');
        panel.insertBefore(grab, panel.firstChild);
      }
    }
    var handle = grab || panel;
    var drag = null;
    panel.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      if (grab && !e.target.closest('.ig3-grab')) return;
      if (e.target.closest && e.target.closest('a,button,input,textarea,select,iframe')) return;
      drag = { id: e.pointerId, y0: e.clientY, dy: 0, v: 0, last: e.clientY, lastT: Date.now() };
      panel.classList.add('ig3-dragging');
      try { panel.setPointerCapture(e.pointerId); } catch (er) {}
    });
    panel.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dy = e.clientY - drag.y0;
      if (dy < 0) dy = dy * 0.3;
      drag.dy = dy;
      var now = Date.now();
      drag.v = 0.7 * drag.v + 0.3 * ((e.clientY - drag.last) / Math.max(1, now - drag.lastT));
      drag.last = e.clientY; drag.lastT = now;
      panel.style.transform = 'translate3d(0,' + Math.max(-10, dy) + 'px,0)';
      panel.style.opacity = dy > 0 ? String(clamp(1 - dy / 900, 0.55, 1)) : '';
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    function end(e) {
      if (!drag) return;
      if (e && e.pointerId !== undefined && e.pointerId !== drag.id) return;
      var d = drag; drag = null;
      panel.classList.remove('ig3-dragging');
      var H = panel.getBoundingClientRect().height || 400;
      var close = d.dy > H * 0.3 || (d.v > 0.55 && d.dy > 34) || (d.v > 1.0 && d.dy > 10);
      if (close) {
        panel.style.transition = 'transform 210ms cubic-bezier(.3,.9,.4,1), opacity 190ms linear';
        panel.style.transform = 'translate3d(0,' + (H + 40) + 'px,0)';
        panel.style.opacity = '0.4';
        haptic();
        setTimeout(function () {
          try { closeFn(); } catch (er) {}
          panel.style.transition = ''; panel.style.transform = ''; panel.style.opacity = '';
        }, 185);
      } else {
        panel.style.transition = 'transform 420ms cubic-bezier(.16,1.15,.3,1), opacity 240ms ease';
        panel.style.transform = 'translate3d(0,0,0)';
        panel.style.opacity = '';
        setTimeout(function () { panel.style.transition = ''; panel.style.transform = ''; }, 440);
      }
    }
    panel.addEventListener('pointerup', end);
    panel.addEventListener('pointercancel', end);
  }
  function mountSheets() {
    var pdf = $('pdfModal');
    if (pdf) sheetDrag(pdf, pdf.querySelector('.pdf-modal'), function () { if (window.closePdfModal) window.closePdfModal(); });
    var dl = $('dlModal');
    if (dl) sheetDrag(dl, dl.querySelector('.news-modal'), function () { if (window.dlCloseModal) window.dlCloseModal(); });
    var apt = $('sg5AptModal');
    if (apt) sheetDrag(apt, apt.querySelector('.news-modal'), closeApt);
    var cmt = $('cmtPhotoModal');
    if (cmt) sheetDrag(cmt, cmt.querySelector('img'), function () { if (window.closeCmtPhoto) window.closeCmtPhoto(); }, { img: 1 });
    return true;
  }

  /* ── PDF 카드 → 시트 줌 모프 (가볍게) ─────────────────────────────── */
  function mountPdfMorph() {
    if (window.__ig3pdfmorph) return true;
    if (typeof window.openPdfModal !== 'function') return false;
    window.__ig3pdfmorph = 1;
    var lastTap = null;
    document.addEventListener('pointerdown', function (e) { lastTap = e.target; }, true);
    var orig = window.openPdfModal;
    window.openPdfModal = function (key) {
      var src = lastTap && lastTap.closest ? lastTap.closest('.pdf-doc-card, .dtl-card, .ig3-file') : null;
      try { orig.apply(this, arguments); } catch (e) { return; }
      if (REDUCED) return;
      var rd = $('sg5PdfReader');
      var panel = null;
      if (rd && rd.classList.contains('is-open')) panel = rd;
      else {
        var bd = $('pdfModal');
        if (bd && bd.classList.contains('open')) panel = bd.querySelector('.pdf-modal');
      }
      if (!panel) return;
      var p = panel.getBoundingClientRect();
      if (!p.width) return;
      var r = src ? src.getBoundingClientRect() : null;
      var dx = r ? (r.left + r.width / 2) - (p.left + p.width / 2) : 0;
      var dy = r ? (r.top + r.height / 2) - (p.top + p.height / 2) : 14;
      var sc = r ? clamp(r.width / p.width, 0.72, 0.98) : 0.975;
      panel.classList.add('ig3-morph');
      panel.style.transition = 'none';
      panel.style.transformOrigin = r
        ? (clamp((r.left + r.width / 2 - p.left) / p.width * 100, 0, 100)).toFixed(1) + '% 46%'
        : '50% 46%';
      panel.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0) scale(' + sc.toFixed(3) + ')';
      panel.style.opacity = '0.35';
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          panel.style.transition = 'transform 400ms cubic-bezier(.22,1,.36,1), opacity 260ms ease';
          panel.style.transform = 'translate3d(0,0,0) scale(1)';
          panel.style.opacity = '';
          setTimeout(function () {
            panel.classList.remove('ig3-morph');
            panel.style.transition = ''; panel.style.transform = ''; panel.style.transformOrigin = ''; panel.style.opacity = '';
          }, 440);
        });
      });
    };
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     부트
     ═══════════════════════════════════════════════════════════════════ */
  var mounted = {};
  function once(key, fn) {
    if (mounted[key]) return;
    var ok = false;
    try { ok = fn(); } catch (e) { if (window.console && console.warn) console.warn('[v240] ' + key, e && e.message); }
    if (ok) mounted[key] = 1;
  }
  function boot() {
    injectCss();
    once('tax', mountTax);
    once('facts', mountFacts);
    once('rights', mountRights);
    once('spec', mountSpec);
    once('progress', mountProgress);
    once('gap', mountGap);
    once('dist', mountDist);
    once('nb', mountNeighborDist);
    once('newscat', mountNewsCat);
    once('spark', mountSpark);
    once('files', mountFiles);
    once('vault', mountVault);
    if (mounted.vault) safe(function () { paintVault($('v215VaultBody'), document.querySelector('#vault .ig3-vaultstat')); });
    once('att', mountAtt);
    once('quiz', mountQuiz);
    once('fortune', mountFortune);
    once('tabfx', mountTabFx);
    once('sheets', mountSheets);
    once('pdfmorph', mountPdfMorph);
    /* 값이 바뀌는 카드 다시 그리기 */
    safe(function () { if ($('busanRdev') && mounted.dist) repaintDist(); });
  }
  function repaintDist() {
    var sec = $('busanRdev'); if (!sec) return;
    var c = sec.querySelector('.ig3-dist-card'); if (!c) return;
    var b = body(c); if (!b) return;
    var chips = $('bxChipsS'); if (!chips) return;
    var rows = stageRows(chips); if (!rows.length) return;
    var sig = rows.map(function (r) { return r.label + r.n; }).join('|');
    if (c.getAttribute('data-sig') === sig) return;
    c.setAttribute('data-sig', sig);
    var total = rows.reduce(function (a, r) { return a + r.n; }, 0) || 1;
    var h = '<div class="ig3-dist">';
    rows.forEach(function (r, i) {
      h += '<button type="button" data-si="' + i + '"' + (r.label === '사업시행' ? ' class="mine"' : '')
        + ' style="flex-grow:' + r.n + '" aria-label="' + esc(r.label + ' ' + r.n + '곳') + '">'
        + '<i style="background:' + r.col + '"></i></button>';
    });
    h += '</div><div class="ig3-dist-legend">';
    rows.forEach(function (r) {
      h += '<span class="ig3-dist-l"><i style="background:' + r.col + '"></i>' + esc(r.label)
        + '<b>' + r.n + '<span style="font-weight:700;color:var(--i3-sub)"> · ' + Math.round(r.n / total * 100) + '%</span></b></span>';
    });
    h += '</div><p class="ig3-src">합계 <b>' + n0(total) + '곳</b> · 우리 구역은 <b>사업시행</b> 단계입니다. 막대를 누르면 위 단계 칩도 함께 바뀝니다.</p>';
    b.innerHTML = h;
    c.__ig3rows = rows;
  }

  /* 섹션이 늦게 그려지거나 탭을 옮겨도 따라간다 */
  var tries = 0;
  var tick = setInterval(function () {
    tries++;
    safe(boot);
    if (tries > 160) clearInterval(tick);
  }, 900);

  document.addEventListener('visibilitychange', function () { if (!document.hidden) safe(boot); });
  window.addEventListener('load', function () { setTimeout(function () { safe(boot); }, 280); });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(function () { safe(boot); }, 140); });
  } else {
    setTimeout(function () { safe(boot); }, 140);
  }

  /* 값 변경 → 해당 카드만 다시 */
  var rpTimer = 0;
  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var t = e.target;
    if (t.closest('#busanRdev, #dlModal, #bxChipsS, #bxChipsK, #bxChipsG')) {
      clearTimeout(rpTimer);
      rpTimer = setTimeout(function () { safe(repaintDist); }, 220);
    }
    if (t.closest('#daily, #dlMetricSeg, #dlAptPills, #dlPeriodTabs')) {
      clearTimeout(rpTimer);
      rpTimer = setTimeout(function () { safe(mountSpark); }, 320);
    }
    if (t.closest('#attendance, #attPrevMonth, #attNextMonth')) {
      setTimeout(function () { safe(mountAtt); }, 320);
    }
    if (t.closest('#taxDiagnosis')) {
      setTimeout(function () { safe(function () { var s = $('taxDiagnosis'); if (s) repaintTax(s); }); }, 200);
    }
  }, true);

  if ('MutationObserver' in window) {
    var mo2 = new MutationObserver(function () {
      safe(mountAtt);
      safe(mountFortune);
      safe(mountNewsCat);
      safe(repaintDist);
      safe(mountSpark);
    });
    var gr = $('attGrid'), my = $('myeOut'), np = $('newsPaperRoot'), bc = $('bxChipsS'), dw = $('dlChartWrap');
    if (gr) mo2.observe(gr, { childList: true, subtree: true });
    if (my) mo2.observe(my, { childList: true });
    if (np) mo2.observe(np, { childList: true });
    if (bc) mo2.observe(bc, { childList: true });
    if (dw) mo2.observe(dw, { childList: true, subtree: true });
    setTimeout(function () { try { mo2.disconnect(); } catch (e) {} }, 180000);
  }

  var API = {
    version: V,
    boot: boot,
    mount: {
      tax: mountTax, facts: mountFacts, rights: mountRights, spec: mountSpec, progress: mountProgress,
      gap: mountGap, dist: mountDist, neighbor: mountNeighborDist, newscat: mountNewsCat, spark: mountSpark,
      files: mountFiles, vault: mountVault, att: mountAtt, quiz: mountQuiz, fortune: mountFortune,
      tabfx: mountTabFx, sheets: mountSheets, pdfmorph: mountPdfMorph
    }
  };
  window.SG5V240IOS3 = API;
  if (window.SG5V240 && typeof window.SG5V240 === 'object') window.SG5V240.ios3 = API;
  else window.SG5V240 = API;
})();
