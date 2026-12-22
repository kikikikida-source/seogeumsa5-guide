/* ============================================================================
   v379 (2026-12-15) — UI/UX 7대 고도화 2차 배치 (패키지 4 · 6 · 7)

   ④ 시세 › 실거래·전국매물 — 13줄 장문 단락 → 월간 요약 카드 + 주요 단지 표 + 기준일 1줄
      · `Apple Stocks` 같은 내부 표기 → 한국어 라벨
      · 시세 서브탭 4개가 `목차` 옆에서 잘리지 않게 폭에 맞춰 글자·여백을 줄인다
   ⑥ 스타일 토큰 통일 — 글자 5종(11/13/15/17/22) · 회색 2종 · 카드 모서리 16px
      · 탭 상단 큰 제목 띠(50px)를 22px·얇은 여백으로 슬림 (홈 밀도에 맞춤)
      · 사업 탭 3D 카드 머리의 노란 카톡 공유가 카드·제목을 덮지 않게 자리 정리
   ⑦ 소통 탭 IA — `사랑방|자료·투표` 세그먼트 + 서브탭 2겹 → 서브탭 1겹
      (사랑방 · Q&A · 출석/퀴즈 · 자료실 · 투표 · FAQ) · 이름은 `소통` 하나로
      · 기존 서브탭 버튼은 DOM에 그대로 남겨 딥링크(sg5JumpTo·해시·검색)를 보존한다

   원칙: 숫자·글은 데이터에서만 만든다(하드코딩 금지). 원문 문장은 지우지 않고
   표 아래 `자세히`로 접어 둔다. 기존 기능·딥링크·스크롤 복원은 건드리지 않는다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v379) return;
  window.__sg5v379 = 1;

  var D = document, W = window;
  function $(id) { return D.getElementById(id); }
  function qsa(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function safe(n, fn) {
    try { return fn(); }
    catch (e) { if (W.console && console.warn) console.warn('[v379] ' + n, e && e.message); }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function isDark() { return D.documentElement.getAttribute('data-theme') === 'dark'; }

  /* ══════════════════════════════════════════════════════════════════════
     0) 스타일
     ══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* ── ⑥ 토큰 ───────────────────────────────────────────────────────── */
    ':root{--sg5-fs-1:11px;--sg5-fs-2:13px;--sg5-fs-3:15px;--sg5-fs-4:17px;--sg5-fs-5:22px;',
    '  --sg5-gray-1:#6B7684;--sg5-gray-2:#8E8E93;--sg5-radius:16px;}',
    ':root[data-theme="dark"]{--sg5-gray-1:#A7B2BF;--sg5-gray-2:#7F8A97;}',

    /* ⑥ 탭 상단 큰 제목 — 50px → 약 33px (홈은 원래 제목 띠를 쓰지 않는다) */
    'html:root body #sg5V212LargeTitle{padding:2px 2px 3px !important;}',
    'html:root body #sg5V212LargeTitle .t{font-size:var(--sg5-fs-5) !important;line-height:1.2 !important;letter-spacing:-.03em !important;}',
    'html:root body #sg5V212LargeTitle .crumb,html:root body #sg5V212LargeTitle #sg5V212Crumb{font-size:11px !important;}',

    /* ⑥ 노란 카톡 공유 — 카드·제목 위에 겹치지 않게 머리 줄 안쪽으로 */
    '.s3-head-row{min-height:34px;margin-bottom:2px;}',
    '.s3-head-share{width:34px !important;height:34px !important;margin:0 !important;}',
    '.s3-head-share svg{width:19px !important;height:19px !important;}',

    /* ④ 시세 서브탭 — 4개 라벨이 목차 옆에서 잘리지 않게(JS 가 폭을 재어 더 줄인다) */
    '#pane-market .v250-nav > .rv-subtabs{gap:4px;padding:0 2px 2px 0;scroll-padding-inline:4px;}',
    'html:root body #pane-market .v250-nav > .rv-subtabs .rv-subtab{flex:0 0 auto !important;height:44px !important;',
    '  min-height:44px !important;padding:0 7px !important;font-size:12px !important;letter-spacing:-.04em !important;',
    '  white-space:nowrap !important;}',

    /* ④ 실거래 월간 요약 카드 */
    '.dl-ref{padding:12px 13px 11px !important;border-style:solid !important;border-radius:var(--sg5-radius) !important;',
    '  background:var(--card-tint,#F7F9FC) !important;border:1px solid var(--border-soft,#E6EBF2) !important;}',
    ':root[data-theme="dark"] .dl-ref{background:#171C23 !important;border-color:rgba(255,255,255,.09) !important;}',
    '.dl-ref-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:0 0 9px;}',
    '.dl-ref-h b{font-size:13px !important;font-weight:900;color:var(--text,#12203A) !important;letter-spacing:-.03em;}',
    '.dl-ref-h span{font-size:11px;font-weight:700;color:var(--sg5-gray-2);white-space:nowrap;}',
    '.dl-ref-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:0 0 10px;}',
    '.dl-ref-kpi{padding:8px 8px 7px;border-radius:12px;background:var(--sky-card,#fff);',
    '  border:1px solid var(--border-soft,#E9EEF5);text-align:left;min-width:0;}',
    ':root[data-theme="dark"] .dl-ref-kpi{background:#1E242C;border-color:rgba(255,255,255,.08);}',
    '.dl-ref-kpi span{display:block;font-size:11px;font-weight:700;color:var(--sg5-gray-2);margin-bottom:2px;}',
    '.dl-ref-kpi b{display:block;font-size:13.5px;font-weight:900;color:var(--text,#12203A);letter-spacing:-.04em;',
    '  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '.dl-ref-kpi b em{font-style:normal;font-size:11px;font-weight:800;color:var(--sg5-gray-1);margin-left:1px;}',
    '.dl-ref-tbl{width:100%;border-collapse:collapse;margin:0 0 8px;table-layout:fixed;}',
    '.dl-ref-tbl th{font-size:11px;font-weight:800;color:var(--sg5-gray-2);text-align:left;padding:0 0 5px;',
    '  border-bottom:1px solid var(--border-soft,#E9EEF5);}',
    '.dl-ref-tbl td{font-size:12px;font-weight:700;color:var(--text,#1C2B45);padding:7px 0;',
    '  border-bottom:1px solid var(--border-soft,#F1F4F9);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '.dl-ref-tbl tr:last-child td{border-bottom:0;}',
    '.dl-ref-tbl .c-n{width:33%;}.dl-ref-tbl .c-a{width:21%;}.dl-ref-tbl .c-p{width:29%;text-align:right;padding-right:2px;}',
    '.dl-ref-tbl td.c-p{font-weight:900;color:var(--gold-deep,#0B5CD6);text-align:right;}',
    '.dl-ref-tbl .c-d{width:17%;text-align:right;color:var(--sg5-gray-2);font-weight:700;}',
    '.dl-ref-asof{margin:2px 0 0;font-size:11px !important;font-weight:700;color:var(--sg5-gray-2) !important;',
    '  line-height:1.5;letter-spacing:-.01em;}',
    '.dl-ref-more{margin:8px 0 0;border-top:1px dashed var(--border-soft,#E3E9F1);padding-top:7px;}',
    '.dl-ref-more summary{font-size:11px;font-weight:800;color:var(--sg5-gray-1);cursor:pointer;list-style:none;}',
    '.dl-ref-more summary::-webkit-details-marker{display:none;}',
    '.dl-ref-more summary::after{content:" ›";font-weight:800;}',
    '.dl-ref-more[open] summary::after{content:" ⌃";}',
    '.dl-ref-more p{margin:6px 0 0;font-size:12px !important;line-height:1.62;color:var(--sg5-gray-1) !important;',
    '  word-break:keep-all;overflow-wrap:anywhere;}',

    /* ── ⑦ 소통 탭 — 세그먼트·2겹 서브탭을 한 줄로 ─────────────────────── */
    '.sg5-talkseg{display:none !important;}',
    '#pane-lounge .v250-nav > .rv-subtabs{display:none !important;}',
    '#pane-docs .v250-nav .sg5-docsubs{display:none !important;}',
    '#pane-lounge .v250-nav,#pane-docs .v250-nav{padding-left:12px !important;padding-right:12px !important;}',
    '.sg5-uni{display:flex;align-items:center;gap:5px;flex:1 1 auto;min-width:0;overflow-x:auto;',
    '  scrollbar-width:none;-webkit-overflow-scrolling:touch;scroll-padding-inline:4px;padding:0 0 2px;margin:0;}',
    '.sg5-uni::-webkit-scrollbar{display:none;}',
    '.sg5-uni-t{flex:0 0 auto;height:44px;padding:0 9px;border-radius:999px;cursor:pointer;',
    '  border:1px solid var(--sky-line,rgba(15,23,42,.12));background:var(--sky-card,#fff);',
    '  color:var(--sky-ink-3,#54657c);font-family:inherit;font-size:12px;font-weight:800;letter-spacing:-.04em;',
    '  white-space:nowrap;-webkit-tap-highlight-color:transparent;transition:background .16s ease,color .16s ease;}',
    '.sg5-uni-t.is-active{background:var(--sky-pill-bg,linear-gradient(135deg,#0EA5E9,#0284C7));border-color:transparent;',
    '  color:var(--sky-pill-fg,#fff);box-shadow:0 6px 14px rgba(10,31,68,.18);}',
    ':root[data-theme="dark"] .sg5-uni-t{background:#1B2027;border-color:rgba(255,255,255,.1);color:#AEB8C4;}',
    ':root[data-theme="dark"] .sg5-uni-t.is-active{color:#04121f;}',
    /* 화면 안내 한 줄 — 새 이름(자료실·투표)에 맞춰 높이를 줄인다 */
    '#pane-lounge .rv-free{padding:9px 11px !important;gap:8px !important;}',
    '#pane-lounge .rv-free span{font-size:11px;line-height:1.5;}',
    '@media (prefers-reduced-motion: reduce){.sg5-uni-t{transition:none;}}'
  ].join('\n');

  function injectCss() {
    var el = $('sg5V379Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V379Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== 'v379') { el.textContent = CSS; el.setAttribute('data-v', 'v379'); }
  }

  /* ══════════════════════════════════════════════════════════════════════
     ⑥ 스타일 토큰 — 글자 5종 · 회색 2종 · 카드 모서리 16px
     · 읽기(getComputedStyle)를 먼저 모으고, 쓰기는 뒤에 한 번에 한다(레이아웃 되읽기 방지)
     ══════════════════════════════════════════════════════════════════════ */
  var FS_STEPS = [11, 13, 15, 17, 22];
  var SKIP_SEL = '.rv-tabbar,.v250-nav,.sg5-uni,.rv-subtabs,.sg5-talkseg,.sg5cm-fab,#rvHeader,.to-top,#sg5MarketDataAnalysis .mda-tree';

  function snapFont(px) {
    if (!(px > 0)) return 0;
    if (px < 9.5) return 0;           /* 아주 작은 배지·점 표시는 그대로 */
    if (px > 26) return 0;            /* 그래프 큰 숫자·값은 그대로 */
    var best = FS_STEPS[0], d = Math.abs(px - best);
    for (var i = 1; i < FS_STEPS.length; i++) {
      var dd = Math.abs(px - FS_STEPS[i]);
      if (dd < d - 0.001) { best = FS_STEPS[i]; d = dd; }
      /* 같은 거리면 큰 쪽(읽기 편한 쪽)을 고른다 */
      else if (Math.abs(dd - d) < 0.001 && FS_STEPS[i] > best) { best = FS_STEPS[i]; }
    }
    return best;
  }

  function parseRgb(c) {
    var m = /^rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/.exec(c || '');
    if (!m) return null;
    if (m[4] != null && parseFloat(m[4]) < 0.9) return null;
    return [parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3])];
  }

  /* 회색 글자만 2종으로 — 색이 있는 글자(파랑·청록·빨강)와 본문 잉크는 건드리지 않는다 */
  function snapGray(rgb) {
    var r = rgb[0], g = rgb[1], b = rgb[2];
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mx - mn > 26) return '';
    var L = (r + g + b) / 3;
    if (isDark()) {
      if (L < 95 || L > 225) return '';
      return L >= 158 ? 'var(--sg5-gray-1)' : 'var(--sg5-gray-2)';
    }
    if (L < 78 || L > 205) return '';
    return L <= 132 ? 'var(--sg5-gray-1)' : 'var(--sg5-gray-2)';
  }

  var tokenRun = 0;
  function tokenize(root) {
    var panes = root ? [root] : [D.querySelector('.rv-pane.is-active')];
    var reads = [];
    var t0 = (W.performance && performance.now) ? performance.now() : 0;
    panes.forEach(function (pane) {
      if (!pane || pane.nodeType !== 1) return;
      var list = qsa('*', pane);
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        if (el.getAttribute('data-sg5tok') === '1') continue;
        if (el.closest && el.closest(SKIP_SEL)) continue;
        if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.tagName === 'SVG' ||
            el.tagName === 'PATH' || el.tagName === 'IMG' || el.tagName === 'CANVAS') continue;
        var txt = false;
        for (var n = el.firstChild; n; n = n.nextSibling) {
          if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim()) { txt = true; break; }
        }
        var rect = null;
        if (!txt) {
          /* 글자가 없으면 카드 모서리만 본다 — 큰 면적일 때만 */
          rect = el.getBoundingClientRect();
          if (rect.width < 150 || rect.height < 40) continue;
        }
        var cs = W.getComputedStyle(el);
        var rec = { el: el, fs: 0, color: '', rad: 0 };
        if (txt) {
          rec.fs = snapFont(parseFloat(cs.fontSize));
          if (rec.fs && Math.abs(rec.fs - parseFloat(cs.fontSize)) > 0.15) {
            rec.fsNow = parseFloat(cs.fontSize);
          } else rec.fs = 0;
          var rgb = parseRgb(cs.color);
          if (rgb) rec.color = snapGray(rgb);
        }
        var rad = parseFloat(cs.borderTopLeftRadius) || 0;
        if (rad >= 12 && rad <= 22 && Math.abs(rad - 16) > 0.5 &&
            cs.borderTopLeftRadius === cs.borderTopRightRadius &&
            cs.borderBottomLeftRadius === cs.borderTopLeftRadius) {
          rec.rad = 16;
        }
        if (rec.fs || rec.color || rec.rad) reads.push(rec);
        el.setAttribute('data-sg5tok', '1');
      }
    });
    /* 쓰기 */
    for (var k = 0; k < reads.length; k++) {
      var r = reads[k];
      try {
        if (r.fs) r.el.style.fontSize = r.fs + 'px';
        if (r.color) r.el.style.color = r.color;
        if (r.rad) r.el.style.borderRadius = r.rad + 'px';
      } catch (e) {}
    }
    var t1 = (W.performance && performance.now) ? performance.now() : 0;
    W.__sg5TokMs = Math.round(t1 - t0);
    return reads.length;
  }

  /* ══════════════════════════════════════════════════════════════════════
     ④ 시세 서브탭 — 폭에 맞춰 글자·여백을 줄여 라벨이 잘리지 않게
     ══════════════════════════════════════════════════════════════════════ */
  function fitSubtabs(pane) {
    if (!pane) return;
    var bars = qsa('.v250-nav > .rv-subtabs', pane);
    bars.forEach(function (bar) {
      var tabs = qsa('.rv-subtab', bar);
      if (!tabs.length) return;
      var steps = [[12, 7], [12, 6], [11.5, 5], [11, 4], [11, 3]];
      var bi = 0;
      var apply = function () {
        var s = steps[Math.min(bi, steps.length - 1)];
        tabs.forEach(function (b) {
          b.style.setProperty('font-size', s[0] + 'px', 'important');
          b.style.setProperty('padding', '0 ' + s[1] + 'px', 'important');
          b.style.setProperty('letter-spacing', '-.04em', 'important');
          b.style.setProperty('height', '44px', 'important');
          b.style.setProperty('min-height', '44px', 'important');
          b.style.setProperty('flex', '0 0 auto', 'important');
        });
      };
      apply();
      var guard = 0;
      while (bar.scrollWidth > bar.clientWidth + 1 && guard++ < steps.length) {
        bi++;
        apply();
        if (bi >= steps.length) break;
      }
      /* 마지막 라벨이 스크롤 끝에서 잘리지 않도록 오른쪽 여백 */
      bar.style.paddingRight = bar.scrollWidth > bar.clientWidth + 1 ? '10px' : '0';
    });
  }

  /* 소통 한 줄도 같은 방식으로 — 6칸이 한 화면에 다 들어오게 */
  function fitUni(row) {
    if (!row) return;
    var chips = qsa('.sg5-uni-t', row);
    if (!chips.length) return;
    var steps = [[12, 9], [12, 7], [11.5, 6], [11, 5], [11, 3]];
    var bi = 0;
    var apply = function () {
      var s = steps[Math.min(bi, steps.length - 1)];
      chips.forEach(function (b) {
        b.style.setProperty('font-size', s[0] + 'px', 'important');
        b.style.setProperty('padding', '0 ' + s[1] + 'px', 'important');
      });
    };
    apply();
    var guard = 0;
    while (row.scrollWidth > row.clientWidth + 1 && guard++ < steps.length - 1) {
      bi++;
      apply();
    }
  }

  /* ══════════════════════════════════════════════════════════════════════
     ④ 실거래 월간 요약 — 13줄 단락 → 카드(핵심 숫자 4) + 표 1장 + 기준일 1줄
     ══════════════════════════════════════════════════════════════════════ */
  function priceToManwon(t) {
    var s = String(t || '').replace(/[,\s]/g, '');
    var m = /^(?:(\d+(?:\.\d+)?)억)?(?:(\d+(?:\.\d+)?)만)?원?$/.exec(s);
    if (!m) return 0;
    return (parseFloat(m[1] || 0) * 10000) + parseFloat(m[2] || 0);
  }
  function manwonLabel(w) {
    w = Math.round(w);
    if (!w) return '';
    var eok = Math.floor(w / 10000), man = w % 10000;
    var out = '';
    if (eok) out += eok + '억';
    if (man) out += (out ? ' ' : '') + man.toLocaleString('ko-KR') + '만';
    return out || (w + '만');
  }
  function shortArea(a) {
    var s = String(a || '');
    var m = /([\d.]+)\s*㎡/.exec(s);
    return m ? m[1] + '㎡' : s.replace(/^전용\s*/, '').slice(0, 12);
  }
  function shortDate(d) {
    var m = /(\d{4})[.\-](\d{1,2})[.\-](\d{1,2})/.exec(String(d || ''));
    return m ? (m[2].replace(/^0/, '') + '.' + m[3]) : String(d || '').slice(0, 5);
  }

  function rebuildRef() {
    var box = $('dlRef');
    if (!box) return;
    /* 우리가 만든 카드는 그대로 둔다 — renderDaily 가 다시 원문(<b>+<p>)을 쓰면 그때만 다시 만든다 */
    var first = box.firstElementChild;
    if (first && first.tagName === 'DIV' && first.classList.contains('dl-ref-h')) return;
    var b = box.querySelector(':scope > b');
    var p = box.querySelector(':scope > p:not(.dl-ref-asof)');
    var title = b ? (b.textContent || '').trim() : '';
    var text = p ? (p.textContent || '').trim() : '';
    if (!title && !text) return;
    var sig = title + '|' + text;
    if (box.getAttribute('data-sg5src') === sig) return;
    box.setAttribute('data-sg5src', sig);

    /* 숫자는 제목에서, 없으면 데이터에서 */
    var items = (W.__sg5DailyItems && W.__sg5DailyItems.length) ? W.__sg5DailyItems.slice() : [];
    var cnt = /(\d+)\s*건/.exec(title);
    var avg = /평균\s*([0-9억만,. ]+?)\s*(?:\(|원|$)/.exec(title);
    var fresh = /새\s*신고\s*(\d+)\s*건/.exec(title);
    var asof = /\(([^()]*기준)\)/.exec(text) || /\(([^()]*기준)\)/.exec(title);

    items.sort(function (x, y) { return priceToManwon(y.price) - priceToManwon(x.price); });
    var top = items.slice(0, 3);
    var maxItem = items.reduce(function (acc, it) {
      return (!acc || priceToManwon(it.price) > priceToManwon(acc.price)) ? it : acc;
    }, null);

    var kpis = [];
    if (cnt) kpis.push(['이번 달 신고', cnt[1], '건']);
    if (avg) kpis.push(['평균', avg[1].replace(/\s+/g, ' ').trim(), '']);
    if (maxItem) kpis.push(['최고가', manwonLabel(priceToManwon(maxItem.price)), '']);

    var html = '';
    html += '<div class="dl-ref-h"><b>' + (esc(title).replace(/\s*\([^()]*\)\s*$/, '').trim() || '이번 달 실거래 정리') + '</b>'
      + '</div>';
    if (kpis.length) {
      html += '<div class="dl-ref-kpis">';
      kpis.forEach(function (k) {
        html += '<div class="dl-ref-kpi"><span>' + esc(k[0]) + '</span><b>' + esc(k[1])
          + (k[2] ? '<em>' + esc(k[2]) + '</em>' : '') + '</b></div>';
      });
      html += '</div>';
    }
    if (top.length) {
      html += '<table class="dl-ref-tbl"><thead><tr><th class="c-n">주요 단지</th><th class="c-a">면적</th>'
        + '<th class="c-p">거래가</th><th class="c-d">계약</th></tr></thead><tbody>';
      top.forEach(function (it) {
        html += '<tr><td class="c-n" title="' + esc(it.name || '') + '" aria-label="' + esc(it.name || '') + '">' + esc(it.name || '') + '</td>'
          + '<td class="c-a">' + esc(shortArea(it.area)) + '</td>'
          + '<td class="c-p">' + esc(it.price || '') + '</td>'
          + '<td class="c-d">' + esc(shortDate(it.date)) + '</td></tr>';
      });
      html += '</tbody></table>';
    }
    var asofTxt = asof ? asof[1] : (new Date().getMonth() + 1) + '.' + new Date().getDate();
    asofTxt = asofTxt.replace(/^국토부\s*실거래\s*,\s*/, '').replace(/\s*기준\s*$/, '').trim();
    html += '<p class="dl-ref-asof">기준일 ' + esc(asofTxt) + ' · 국토교통부 실거래가 공개시스템 신고분</p>';
    if (text) {
      html += '<details class="dl-ref-more"><summary>이번 달 메모 전체 보기</summary><p>' + esc(text) + '</p></details>';
    }
    box.innerHTML = html;
    box.hidden = false;
    box.setAttribute('data-sg5card', '1');
  }

  /* ══════════════════════════════════════════════════════════════════════
     ⑦ 소통 탭 — 서브탭 한 줄 (사랑방 · Q&A · 출석/퀴즈 · 자료실 · 투표 · FAQ)
     · 기존 [data-subtab] 버튼은 DOM에 남겨 둔다 → rvShowSub·sg5JumpTo·해시가 그대로 돈다
     ══════════════════════════════════════════════════════════════════════ */
  var UNI = [
    { k: 'lounge-sarang', t: '사랑방', tab: 'lounge', sub: 'lng-sarang' },
    { k: 'lounge-qa', t: 'Q&amp;A', tab: 'lounge', sub: 'lng-qa' },
    { k: 'lounge-fun', t: '출석/퀴즈', tab: 'lounge', sub: 'lng-fun' },
    { k: 'docs-archive', t: '자료실', tab: 'docs', sub: 'docs-archive' },
    { k: 'docs-vote', t: '투표', tab: 'docs', sub: 'docs-vote' },
    { k: 'docs-faq', t: 'FAQ', tab: 'docs', sub: 'docs-faq' }
  ];

  function uniGo(u) {
    try { if (navigator.vibrate) navigator.vibrate(5); } catch (e) {}
    var cur = D.body.getAttribute('data-rv-tab') || '';
    var needTab = cur !== u.tab;
    /* v492 — 탭 스크롤 복원은 바로 뒤(60ms) rvShowSub 가 대상 서브탭의 기억으로 한 번에 처리한다.
       여기서는 위치를 건드리지 않고 화면만 바꿔, 두 번 점프하는 일을 막는다. */
    if (needTab && W.rvShowTab) W.rvShowTab(u.tab, { scroll: false });
    var fire = function () {
      try { if (W.rvShowSub) W.rvShowSub(u.sub, { fromUser: true }); } catch (e) {}
      setTimeout(syncUni, 30);
      setTimeout(syncUni, 260);
    };
    if (needTab) setTimeout(fire, 60); else fire();
  }

  function buildUni(pane) {
    if (!pane) return;
    var nav = pane.querySelector('.v250-nav');
    if (!nav) return;
    var row = nav.querySelector('.sg5-uni');
    if (!row) {
      row = D.createElement('div');
      row.className = 'sg5-uni';
      row.setAttribute('role', 'tablist');
      row.setAttribute('aria-label', '소통 세부 화면');
      UNI.forEach(function (u) {
        var b = D.createElement('button');
        b.type = 'button';
        b.className = 'sg5-uni-t';
        b.setAttribute('role', 'tab');
        b.setAttribute('data-sg5uni', u.k);
        b.setAttribute('aria-selected', 'false');
        b.innerHTML = u.t;
        b.addEventListener('click', function (e) { e.preventDefault(); uniGo(u); });
        row.appendChild(b);
      });
    }
    if (nav.firstElementChild !== row) nav.insertBefore(row, nav.firstElementChild);
  }

  function activeUniKey(pane, tab) {
    var act = qsa('.rv-subpane.is-active', pane);
    if (tab === 'lounge') {
      var id = act[0] ? act[0].id : 'lng-sarang';
      if (id === 'lng-fun') return 'lounge-fun';
      if (id === 'lng-qa') return 'lounge-qa';
      return 'lounge-sarang';
    }
    return act[0] ? act[0].id : 'docs-archive';
  }

  function syncUni() {
    ['lounge', 'docs'].forEach(function (t) {
      var pane = $('pane-' + t);
      if (!pane) return;
      var row = pane.querySelector('.sg5-uni');
      if (!row) return;
      var key = activeUniKey(pane, t);
      qsa('.sg5-uni-t', row).forEach(function (b) {
        var on = b.getAttribute('data-sg5uni') === key;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        if (on && row.scrollWidth > row.clientWidth + 2) {
          var br = b.getBoundingClientRect(), rr = row.getBoundingClientRect();
          if (br.right > rr.right - 4) row.scrollLeft += (br.right - rr.right + 10);
          else if (br.left < rr.left + 4) row.scrollLeft -= (rr.left - br.left + 10);
        }
      });
    });
  }

  /* 소통 탭 이름 — `사랑방`↔`소통` 두 번 부르지 않는다 */
  function fixTalkNames() {
    var tab = D.body.getAttribute('data-rv-tab') || '';
    var lt = $('sg5V212LargeTitle');
    if (lt) {
      var t = lt.querySelector('.t');
      if (t && (tab === 'lounge' || tab === 'docs') && (t.textContent || '').trim() !== '소통') {
        t.textContent = '소통';
      }
      var crumb = lt.querySelector('#sg5V212Crumb');
      if (crumb && /사랑방/.test(crumb.textContent || '')) crumb.textContent = (crumb.textContent || '').replace(/사랑방·쉼터|사랑방/g, '소통');
    }
    var heroTab = $('a120HeroTab');
    if (heroTab && ((tab === 'lounge' || tab === 'docs'))) {
      var ht = (heroTab.textContent || '').trim();
      if (ht === '사랑방·쉼터' || ht === '자료·투표') heroTab.textContent = '소통';
    }
    var pane = $('pane-lounge');
    if (pane && pane.getAttribute('aria-label') !== '소통') pane.setAttribute('aria-label', '소통');
    var docs = $('pane-docs');
    if (docs && docs.getAttribute('aria-label') !== '소통 · 자료실·투표') docs.setAttribute('aria-label', '소통 · 자료실·투표');
  }

  /* 화면 안내 문구 — 없어진 `자료·투표` 탭 대신 새 이름으로 */
  function fixFreeNote() {
    var free = $('pane-lounge') && $('pane-lounge').querySelector('.rv-free');
    if (!free) return;
    var spans = free.querySelectorAll('span');
    for (var i = 0; i < spans.length; i++) {
      var s = spans[i];
      if (/자료·투표/.test(s.textContent || '') && !s.classList.contains('rv-free-badge')) {
        s.textContent = '공식 공고·고시·자료와 투표는 위 ‘자료실’·‘투표’ 탭에서 바로 보실 수 있습니다. 아래 글은 조합의 공식 입장이 아닙니다.';
      }
    }
  }

  /* ══════════════════════════════════════════════════════════════════════
     내부 표기(Apple Stocks 등) → 한국어
     ══════════════════════════════════════════════════════════════════════ */
  var KO_LABEL = { 'Apple Stocks': '오늘의 시황', 'Apple News': '오늘의 신문', 'Apple Weather': '', 'Bento 요약': '한눈 요약' };
  function fixInternalLabels(root) {
    var scope = root || D.body;
    var walker = D.createTreeWalker(scope, NodeFilter.SHOW_TEXT, null, false);
    var n, hits = [];
    while ((n = walker.nextNode())) {
      var v = n.nodeValue;
      if (!v) continue;
      for (var k in KO_LABEL) {
        if (!KO_LABEL[k] || v.indexOf(k) === -1) continue;
        hits.push(n);
        break;
      }
    }
    hits.forEach(function (t) {
      var v = t.nodeValue;
      for (var k in KO_LABEL) {
        if (KO_LABEL[k]) v = v.split(k).join(KO_LABEL[k]);
      }
      t.nodeValue = v;
    });
    return hits.length;
  }

  /* ══════════════════════════════════════════════════════════════════════
     부팅 · 다시 그리기
     ══════════════════════════════════════════════════════════════════════ */
  var raf = 0;
  function dress() {
    if (raf) return;
    raf = (W.requestAnimationFrame || setTimeout)(function () {
      raf = 0;
      safe('uni-lounge', function () { buildUni($('pane-lounge')); });
      safe('uni-docs', function () { buildUni($('pane-docs')); });
      safe('uni-sync', syncUni);
      safe('uni-fit', function () {
        ['lounge', 'docs'].forEach(function (t) {
          var pane = $('pane-' + t);
          if (pane) fitUni(pane.querySelector('.sg5-uni'));
        });
      });
      safe('names', fixTalkNames);
      safe('free', fixFreeNote);
      safe('fit-market', function () { fitSubtabs($('pane-market')); });
      safe('ref', rebuildRef);
    });
  }

  function boot() {
    injectCss();
    safe('labels', function () { fixInternalLabels(); });
    dress();
    /* 실거래 요약 상자는 데이터를 늦게 받아 다시 그린다 → 변화만 지켜본다 */
    var ref = $('dlRef');
    if (ref && W.MutationObserver) {
      try {
        new MutationObserver(function () { safe('ref', rebuildRef); }).observe(ref, { childList: true });
      } catch (e) {}
    }
    if (W.MutationObserver) {
      try {
        new MutationObserver(function () {
          safe('names', fixTalkNames);
          safe('uni-sync', syncUni);
      safe('uni-fit', function () {
        ['lounge', 'docs'].forEach(function (t) {
          var pane = $('pane-' + t);
          if (pane) fitUni(pane.querySelector('.sg5-uni'));
        });
      });
        }).observe(D.body, { attributes: true, attributeFilter: ['data-rv-tab'] });
      } catch (e) {}
    }
    /* 서브탭이 바뀌면 한 줄 표시를 다시 맞춘다 */
    D.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      if (!e.target.closest('.rv-tab, .rv-subtab, .sg5-uni-t, [data-tab], [data-go], [data-nav-action]')) return;
      setTimeout(syncUni, 60);
      setTimeout(syncUni, 300);
      setTimeout(function () { safe('fit-market', function () { fitSubtabs($('pane-market')); }); }, 420);
    }, true);
    [300, 900, 1800, 3200, 6000].forEach(function (ms) { setTimeout(dress, ms); });
    /* 토큰 정리 — 화면을 보는 탭에서만, 전환 모션이 끝난 뒤 한 번 */
    [1200, 2800].forEach(function (ms) {
      setTimeout(function () { safe('tok', function () { tokenize(); }); }, ms);
    });
    var lastTok = '';
    D.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      if (!e.target.closest('.rv-tab, .rv-subtab, .sg5-uni-t')) return;
      clearTimeout(tokenRun);
      tokenRun = setTimeout(function () {
        var tab = D.body.getAttribute('data-rv-tab') || '';
        if (tab === lastTok) return;
        lastTok = tab;
        safe('tok', function () { tokenize(); });
      }, 700);
    }, true);
    /* 다크모드 전환 뒤에도 회색 토큰이 맞도록 한 번 더 */
    if (W.MutationObserver) {
      try {
        new MutationObserver(function () {
          qsa('[data-sg5tok="1"]').forEach(function (el) { el.removeAttribute('data-sg5tok'); });
          setTimeout(function () { safe('tok', function () { tokenize(); }); }, 400);
        }).observe(D.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      } catch (e) {}
    }
  }

  W.__sg5v379refresh = function () { dress(); safe('tok', function () { tokenize(); }); };

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
