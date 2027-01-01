/* ═══════════════════════════════════════════════════════════════════════════
   v408 · 사업비 10% · 분담금 20% 공공 타당성 검증 기준선 모니터

   ─ 왜: 2026-12-31 시공사(포스코이앤씨·GS건설) 공사비 회신을 앞두고, 조합원이
     "우리 숫자가 법정 기준선을 넘었나"를 스스로 판정할 수 있어야 한다.
   ─ 무엇: `사업 > 내 돈 계산` 의 `내 분담금 민감도`(#sensCard) 바로 아래에
     ① 정비사업비 증가율 게이지(0~30%, 10% 법정선)
     ② 조합원 분담금 증가율 게이지(0~40%, 20% 법정선)
     슬라이더·빠른 칩으로 두 값을 움직이면 판정 배지·의결 요건·인가 기간이 즉시 바뀐다.
   ─ 법적 근거(2026-07-01 시행 도시정비법 기준, 2026-12-16 확인):
     · 제78조 제3항 — 다음 어느 하나면 시장·군수등은 공공기관에 타당성 검증 의무 의뢰
       1호 정비사업비가 제52조①12호(사업시행계획) 기준 100분의 10 이상 증가
       2호 조합원 분담규모가 제72조①2호(분양신청 분담금 추산액 총액) 기준 100분의 20 이상 증가
       3호 조합원 5분의 1 이상이 인가 신청일부터 15일 이내 요청
       4호 그 밖에 시장·군수등이 필요하다고 인정
     · 제78조 제2항 단서 — 검증을 요청하면 인가 여부 결정 30일 → 60일
     · 제45조 제4항 단서 — 정비사업비가 100분의 10(생산자물가상승률분, 제73조 손실보상
       금액은 제외) 이상 늘면 관리처분계획 총회는 조합원 3분의 2 이상 찬성
     · 제78조 제7항(2025-01-31 신설) — 총회 의결 뒤 인가 신청 전 사업시행자가 직접 요청 가능
   ─ 원칙: 섹션을 새로 하나 더하지 않고 #calc 안, 민감도 표 바로 뒤에 붙인다.
     계산기 입력값(#simTotal)이 있으면 원 단위 증가액으로 환산해 함께 보여 준다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v408fv) return;
  window.__sg5v408fv = 1;

  var D = document, W = window;
  function $(id) { return D.getElementById(id); }
  function safe(tag, fn) { try { return fn(); } catch (e) { try { console.warn('[v408]', tag, e && e.message); } catch (e2) {} } }

  var COST_MAX = 30, SHARE_MAX = 40, COST_LINE = 10, SHARE_LINE = 20;
  var KEY = 'sg5_fv_v1';
  var ST = { cost: 0, share: 0 };

  try {
    var sv = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (sv && typeof sv === 'object') {
      ST.cost = clamp(Number(sv.cost) || 0, 0, COST_MAX);
      ST.share = clamp(Number(sv.share) || 0, 0, SHARE_MAX);
    }
  } catch (e) {}

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function pct1(v) { return (Math.round(v * 10) / 10).toFixed(1); }
  function rate(v) { return (v > 0 ? '+' : (v < 0 ? '−' : '')) + pct1(Math.abs(v)) + '%'; }
  function man(n) { return Math.round(n).toLocaleString('ko-KR'); }

  /* ── 판정 ─────────────────────────────────────────────────────────────── */
  function judge(cost, share) {
    var co = cost >= COST_LINE, so = share >= SHARE_LINE;
    if (co && so) return {
      k: 'both', cls: 'crit', ic: '🚨',
      t: '10%·20% 동시 초과 · 의무 검증',
      s: '구청장이 한국부동산원 등에 검증을 의뢰합니다 · 총회 2/3 이상 · 인가 60일'
    };
    if (co) return {
      k: 'cost', cls: 'warn', ic: '⚠️',
      t: '10% 초과 · 총회 2/3 & 의무 검증',
      s: '정비사업비가 10%를 넘었습니다 · 총회 2/3 이상 · 구청장 의무 검증 · 인가 60일'
    };
    if (so) return {
      k: 'share', cls: 'warn', ic: '⚠️',
      t: '분담금 20% 초과 · 의무 검증',
      s: '분담금만 기준선을 넘었습니다 · 총회는 과반수 · 구청장 의무 검증 · 인가 60일'
    };
    return {
      k: 'ok', cls: 'ok', ic: '✓',
      t: '일반 과반 의결 구간',
      s: '두 기준선 아래입니다 · 총회 과반수 · 의무 검증 없음 · 인가 30일'
    };
  }

  /* ── 계산기 분담금(원) 읽기 ───────────────────────────────────────────── */
  function parseWon(txt) {
    var s = String(txt == null ? '' : txt).replace(/\s/g, '');
    if (!s || s.indexOf('—') >= 0 || s === '-') return 0;
    var eok = s.match(/([\d,]+)억/);
    var man2 = s.match(/([\d,]+)만/);
    var won = 0;
    if (eok) won += Number(eok[1].replace(/,/g, '')) * 1e8;
    if (man2) won += Number(man2[1].replace(/,/g, '')) * 1e4;
    if (!eok && !man2) {
      var r = s.match(/([\d,]+)/);
      if (r) won = Number(r[1].replace(/,/g, '')) * 1e4;   /* '만 원' 생략 표기 대비 */
    }
    return won;
  }
  function baseShareWon() {
    var el = $('simTotal');
    return el ? parseWon(el.textContent) : 0;
  }
  function wonLabel(n) {
    var v = Math.round(Math.abs(n));
    var eok = Math.floor(v / 1e8), manN = Math.round((v % 1e8) / 1e4);
    var out = '';
    if (eok) out += eok + '억 ';
    if (manN) out += man(manN) + '만';
    if (!out) out = '0';
    return (n < 0 ? '−' : '') + out.trim();
  }

  /* ═══════════════════════════════════════════════════════════════════════
     스타일
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    '#sg5Feasibility{--fv-ok:#0E7C46;--fv-ok-bg:rgba(16,150,80,.10);--fv-warn:#9A5B00;--fv-warn-bg:rgba(245,158,11,.14);',
    '  --fv-crit:#B32B1B;--fv-crit-bg:rgba(214,71,47,.12);--fv-blue:#0A84FF;--fv-line:var(--sky-line,rgba(17,24,39,.09));',
    '  --fv-card:var(--sky-card,#fff);--fv-soft:var(--sky-card-3,#F2F5F9);--fv-ink:var(--sky-ink,#0F172A);',
    '  --fv-ink2:var(--sky-ink-2,#475569);--fv-ink3:var(--sky-ink-3,#7C8CA1);}',
    ':root[data-theme="dark"] #sg5Feasibility{--fv-ok:#7EE0A6;--fv-ok-bg:rgba(87,214,138,.14);--fv-warn:#FCD34D;',
    '  --fv-warn-bg:rgba(245,158,11,.18);--fv-crit:#FFB4A8;--fv-crit-bg:rgba(248,113,113,.18);--fv-blue:#7FB4FF;',
    '  --fv-card:#161B22;--fv-soft:#20262E;}',

    '#sg5Feasibility .fv-card{position:relative;margin-top:14px;padding:16px 14px 15px;border:1px solid var(--fv-line);',
    '  border-radius:20px;background:var(--fv-card);box-sizing:border-box;overflow:hidden;}',
    '#sg5Feasibility .fv-eb{display:flex;align-items:center;gap:6px;font-size:.6rem;font-weight:800;letter-spacing:-.01em;',
    '  color:var(--fv-ink3);margin:0 0 9px;}',
    '#sg5Feasibility .fv-eb i{font-style:normal;margin-left:auto;padding:3px 8px;border-radius:999px;',
    '  background:var(--fv-soft);color:var(--fv-ink3);font-size:.56rem;font-weight:800;}',

    /* 판정 배지 */
    '#sg5Feasibility .fv-verdict{display:flex;align-items:flex-start;gap:9px;padding:11px 12px;border-radius:14px;',
    '  background:var(--fv-ok-bg);color:var(--fv-ok);box-sizing:border-box;}',
    '#sg5Feasibility .fv-verdict.warn{background:var(--fv-warn-bg);color:var(--fv-warn);}',
    '#sg5Feasibility .fv-verdict.crit{background:var(--fv-crit-bg);color:var(--fv-crit);}',
    '#sg5Feasibility .fv-v-ic{flex:0 0 auto;font-size:1.05rem;line-height:1.25;}',
    '#sg5Feasibility .fv-v-tx{min-width:0;}',
    '#sg5Feasibility .fv-v-t{display:block;font-size:.82rem;font-weight:900;letter-spacing:-.03em;line-height:1.35;word-break:keep-all;}',
    '#sg5Feasibility .fv-v-s{display:block;margin-top:3px;font-size:.63rem;font-weight:700;line-height:1.5;',
    '  color:var(--fv-ink2);word-break:keep-all;}',

    /* 게이지 */
    '#sg5Feasibility .fv-gg{margin-top:15px;}',
    '#sg5Feasibility .fv-gg-top{display:flex;align-items:baseline;gap:8px;margin:0 0 20px;}',
    '#sg5Feasibility .fv-gg-k{font-size:.7rem;font-weight:800;color:var(--fv-ink2);letter-spacing:-.02em;}',
    '#sg5Feasibility .fv-gg-v{margin-left:auto;font-size:.95rem;font-weight:900;color:var(--fv-ink);',
    '  font-variant-numeric:tabular-nums;letter-spacing:-.03em;}',
    '#sg5Feasibility .fv-gg-v.is-over{color:var(--fv-crit);}',
    '#sg5Feasibility .fv-gg-track{position:relative;height:12px;border-radius:999px;background:var(--fv-soft);}',
    '#sg5Feasibility .fv-gg-fill{position:absolute;left:0;top:0;bottom:0;border-radius:999px;min-width:0;',
    '  background:linear-gradient(90deg,#38BDF8,#0284C7);transition:width .16s ease;}',
    '#sg5Feasibility .fv-gg-fill.is-over{background:linear-gradient(90deg,#F59E0B,#D6472F);}',
    '#sg5Feasibility .fv-gg-mark{position:absolute;top:-20px;bottom:-6px;width:0;border-left:2px dashed rgba(180,83,9,.55);}',
    '#sg5Feasibility .fv-gg-mark b{position:absolute;top:-1px;left:50%;transform:translateX(-50%);white-space:nowrap;',
    '  padding:1px 6px;border-radius:999px;background:rgba(180,83,9,.12);color:#8A5A00;font-size:.54rem;font-weight:900;',
    '  line-height:1.5;letter-spacing:-.01em;}',
    ':root[data-theme="dark"] #sg5Feasibility .fv-gg-mark{border-left-color:rgba(252,211,77,.6);}',
    ':root[data-theme="dark"] #sg5Feasibility .fv-gg-mark b{background:rgba(252,211,77,.18);color:#FCD34D;}',
    '#sg5Feasibility .fv-gg-sc{display:flex;justify-content:space-between;margin-top:8px;font-size:.56rem;',
    '  font-weight:700;color:var(--fv-ink3);font-variant-numeric:tabular-nums;}',
    '#sg5Feasibility .fv-gg-sc span.is-mark{color:#8A5A00;font-weight:900;}',
    ':root[data-theme="dark"] #sg5Feasibility .fv-gg-sc span.is-mark{color:#FCD34D;}',

    /* 슬라이더 */
    '#sg5Feasibility .fv-sl{display:block;margin-top:6px;}',
    '#sg5Feasibility .fv-sl-l{display:flex;align-items:baseline;gap:6px;font-size:.63rem;font-weight:800;color:var(--fv-ink3);}',
    '#sg5Feasibility .fv-sl-l b{margin-left:auto;color:var(--fv-ink);font-size:.72rem;font-variant-numeric:tabular-nums;}',
    '#sg5Feasibility input[type="range"].fv-range{-webkit-appearance:none;appearance:none;display:block;width:100%;',
    '  height:44px;margin:0;padding:0;background:transparent;cursor:pointer;touch-action:pan-y;}',
    '#sg5Feasibility input[type="range"].fv-range::-webkit-slider-runnable-track{height:8px;border-radius:999px;',
    '  background:linear-gradient(90deg,#0A84FF 0%,#0A84FF var(--fill,0%),rgba(120,130,148,.20) var(--fill,0%),rgba(120,130,148,.20) 100%);}',
    '#sg5Feasibility input[type="range"].fv-range::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;',
    '  margin-top:-9px;border-radius:50%;background:#fff;border:0;box-shadow:0 2px 7px rgba(9,20,38,.32),0 0 0 .5px rgba(9,20,38,.08);}',
    '#sg5Feasibility input[type="range"].fv-range:active::-webkit-slider-thumb{box-shadow:0 3px 11px rgba(9,20,38,.34),0 0 0 9px rgba(10,132,255,.14);}',
    '#sg5Feasibility input[type="range"].fv-range::-moz-range-track{height:8px;border-radius:999px;background:rgba(120,130,148,.20);}',
    '#sg5Feasibility input[type="range"].fv-range::-moz-range-progress{height:8px;border-radius:999px;background:#0A84FF;}',
    '#sg5Feasibility input[type="range"].fv-range::-moz-range-thumb{width:24px;height:24px;border:0;border-radius:50%;',
    '  background:#fff;box-shadow:0 2px 7px rgba(9,20,38,.32);}',

    /* 빠른 칩 */
    '#sg5Feasibility .fv-chips{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:8px;}',
    '#sg5Feasibility .fv-chips button{display:flex;align-items:center;justify-content:center;min-height:44px;padding:4px 8px;border-radius:12px;text-align:center;',
    '  border:1px solid var(--fv-line);background:var(--fv-soft);color:var(--fv-ink2);font-family:inherit;',
    '  font-size:.66rem;font-weight:800;letter-spacing:-.02em;line-height:1.25;cursor:pointer;',
    '  -webkit-tap-highlight-color:transparent;word-break:keep-all;}',
    '#sg5Feasibility .fv-chips button.is-on{background:#191F28!important;border-color:#191F28!important;color:#fff!important;}',
    ':root[data-theme="dark"] #sg5Feasibility .fv-chips button{background:#20262E!important;border-color:#2A323B!important;color:#C7D0DA!important;}',
    ':root[data-theme="dark"] #sg5Feasibility .fv-chips button.is-on{background:#E9EDF2!important;border-color:#E9EDF2!important;color:#12161C!important;}',

    /* 규칙 3줄 */
    '#sg5Feasibility .fv-rules{margin-top:14px;border-top:1px solid var(--fv-line);}',
    '#sg5Feasibility .fv-rule{display:flex;align-items:center;gap:8px;min-height:44px;padding:7px 0;',
    '  border-bottom:1px solid var(--fv-line);box-sizing:border-box;}',
    '#sg5Feasibility .fv-r-k{flex:0 0 auto;font-size:.66rem;font-weight:800;color:var(--fv-ink3);letter-spacing:-.02em;}',
    '#sg5Feasibility .fv-r-v{margin-left:auto;text-align:right;font-size:.72rem;font-weight:900;color:var(--fv-ink);',
    '  letter-spacing:-.02em;word-break:keep-all;}',
    '#sg5Feasibility .fv-rule.is-on .fv-r-v{color:var(--fv-crit);}',
    '#sg5Feasibility .fv-rule.is-warn .fv-r-v{color:var(--fv-warn);}',
    '#sg5Feasibility .fv-hint{margin:9px 0 0;font-size:.6rem;font-weight:600;line-height:1.55;color:var(--fv-ink3);word-break:keep-all;}',
    '#sg5Feasibility .fv-hint b{color:var(--fv-ink2);font-weight:800;}',
    '#sg5Feasibility .fv-money{margin:10px 0 0;padding:9px 11px;border-radius:12px;background:var(--fv-soft);',
    '  font-size:.63rem;font-weight:700;line-height:1.55;color:var(--fv-ink2);word-break:keep-all;}',
    '#sg5Feasibility .fv-money b{color:var(--fv-ink);font-weight:900;}',
    '/* v573 — 2026-12-17 시공사 공문 참고값 (확정 전) */',
    '#sg5Feasibility .fv-doc{margin:10px 0 0;padding:10px 11px;border-radius:12px;border:1px solid var(--fv-line);',
    '  background:var(--fv-soft);font-size:.62rem;font-weight:700;line-height:1.55;color:var(--fv-ink2);word-break:keep-all;}',
    '#sg5Feasibility .fv-doc-h{display:flex;align-items:center;gap:6px;margin:0 0 6px;font-size:.64rem;font-weight:900;color:var(--fv-ink);letter-spacing:-.02em;}',
    '#sg5Feasibility .fv-doc-h i{margin-left:auto;font-style:normal;padding:2px 7px;border-radius:999px;background:rgba(245,158,11,.16);color:var(--fv-warn);font-size:.54rem;font-weight:900;white-space:nowrap;}',
    '#sg5Feasibility .fv-doc-row{display:flex;align-items:baseline;gap:8px;padding:3px 0;}',
    '#sg5Feasibility .fv-doc-row span{flex:0 0 auto;color:var(--fv-ink3);font-weight:800;}',
    '#sg5Feasibility .fv-doc-row b{margin-left:auto;text-align:right;color:var(--fv-ink);font-weight:900;font-variant-numeric:tabular-nums;}',
    '#sg5Feasibility .fv-doc-row.is-main b{color:var(--fv-blue);}',
    '#sg5Feasibility .fv-doc-n{margin:5px 0 0;font-size:.56rem;font-weight:600;line-height:1.55;color:var(--fv-ink3);}',
    '#sg5Feasibility .fv-doc-n b{color:var(--fv-ink2);font-weight:800;}',

    /* 버튼 */
    '#sg5Feasibility .fv-act{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin-top:14px;}',
    '#sg5Feasibility .fv-act .copy-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;',
    '  min-height:48px;padding:0 14px;border-radius:13px;font-family:inherit;font-size:.78rem;font-weight:800;',
    '  letter-spacing:-.02em;white-space:nowrap;box-sizing:border-box;}',
    '#sg5Feasibility .fv-act .copy-btn svg.ic{width:17px;height:17px;flex:0 0 auto;}',
    '#sg5Feasibility .fv-msg{margin:8px 0 0;font-size:.62rem;font-weight:700;color:var(--fv-ink3);min-height:0;}',
    '@media (max-width:359px){#sg5Feasibility .fv-act{grid-template-columns:minmax(0,1fr);}}',

    /* 아코디언 */
    '#sg5Feasibility .fv-acc{margin-top:10px;border:1px solid var(--fv-line);border-radius:14px;background:var(--fv-card);}',
    '#sg5Feasibility .fv-acc>summary{display:flex;align-items:center;gap:8px;min-height:48px;padding:0 13px;',
    '  list-style:none;cursor:pointer;-webkit-tap-highlight-color:transparent;}',
    '#sg5Feasibility .fv-acc>summary::-webkit-details-marker{display:none;}',
    '#sg5Feasibility .fv-acc>summary span{flex:1 1 auto;min-width:0;font-size:.71rem;font-weight:900;',
    '  color:var(--fv-ink);letter-spacing:-.03em;word-break:keep-all;}',
    '#sg5Feasibility .fv-acc>summary .fv-arrow{flex:0 0 auto;font-style:normal;font-size:.68rem;color:var(--fv-ink3);}',
    '#sg5Feasibility .fv-acc[open]>summary .fv-arrow{transform:rotate(180deg);}',
    '#sg5Feasibility .fv-acc-b{padding:0 13px 13px;border-top:1px solid var(--fv-line);}',
    '#sg5Feasibility .fv-steps{margin:11px 0 0;padding:0;list-style:none;counter-reset:fv;display:grid;gap:10px;}',
    '#sg5Feasibility .fv-steps li{position:relative;padding-left:30px;font-size:.66rem;line-height:1.6;',
    '  font-weight:700;color:var(--fv-ink2);word-break:keep-all;}',
    '#sg5Feasibility .fv-steps li::before{counter-increment:fv;content:counter(fv);position:absolute;left:0;top:1px;',
    '  width:21px;height:21px;border-radius:50%;background:var(--fv-soft);color:var(--fv-ink2);font-size:.6rem;',
    '  font-weight:900;display:flex;align-items:center;justify-content:center;}',
    '#sg5Feasibility .fv-steps b{display:block;font-size:.71rem;font-weight:900;color:var(--fv-ink);margin-bottom:2px;}',
    '#sg5Feasibility .fv-steps em{font-style:normal;font-weight:800;color:var(--fv-ink);}',
    '#sg5Feasibility .fv-law{margin:11px 0 0;padding:0;list-style:none;display:grid;gap:8px;}',
    '#sg5Feasibility .fv-law li{font-size:.64rem;line-height:1.6;font-weight:600;color:var(--fv-ink2);word-break:keep-all;}',
    '#sg5Feasibility .fv-law b{display:block;font-weight:900;color:var(--fv-ink);font-size:.67rem;}',
    '#sg5Feasibility .fv-basis{margin:11px 0 0;font-size:.6rem;line-height:1.6;font-weight:600;color:var(--fv-ink3);word-break:keep-all;}',
    '#sg5Feasibility .fv-basis b{color:var(--fv-ink2);font-weight:800;}',
    '#sg5Feasibility .fv-foot{margin:11px 0 0;font-size:.58rem;line-height:1.6;font-weight:600;color:var(--fv-ink3);word-break:keep-all;}',
    '@media (prefers-reduced-motion: reduce){#sg5Feasibility .fv-gg-fill{transition:none;}}'
  ].join('\n');

  function style() {
    var st = $('sg5V408FvCss');
    if (!st) { st = D.createElement('style'); st.id = 'sg5V408FvCss'; (D.head || D.documentElement).appendChild(st); }
    st.textContent = CSS;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     마크업
     ═══════════════════════════════════════════════════════════════════════ */
  function svgIc(id, cls) {
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" aria-hidden="true" focusable="false"><use href="#' + id + '"></use></svg>';
  }

  function gaugeHtml(kind, opts) {
    var isCost = kind === 'cost';
    var max = isCost ? COST_MAX : SHARE_MAX;
    var line = isCost ? COST_LINE : SHARE_LINE;
    var ticks = [];
    for (var v = 0; v <= max; v += (isCost ? 10 : 10)) {
      ticks.push('<span' + (v === line ? ' class="is-mark"' : '') + '>' + v + '%</span>');
    }
    return '<div class="fv-gg" data-fv-g="' + kind + '">'
      + '<div class="fv-gg-top"><span class="fv-gg-k">' + opts.label + '</span>'
      + '<b class="fv-gg-v" id="fvGaugeV_' + kind + '">0.0%</b></div>'
      + '<div class="fv-gg-track" id="fvTrack_' + kind + '" role="img" aria-label="' + opts.label + ' 0%, 법정 기준선 ' + line + '%">'
      + '<span class="fv-gg-fill" id="fvFill_' + kind + '" style="width:0%"></span>'
      + '<span class="fv-gg-mark" style="left:' + (line / max * 100).toFixed(4) + '%"><b>' + line + '% 법정</b></span>'
      + '</div>'
      + '<div class="fv-gg-sc">' + ticks.join('') + '</div>'
      + '</div>';
  }

  function sectionHtml() {
    return '<span class="section-kicker">' + svgIc('i-shield-check') + '사업비 10% · 분담금 20% 검증</span>'
      + '<h2 id="sg5fvTitle">이 선을 넘으면, 구청장이 공공 검증을 의뢰합니다</h2>'
      + '<p class="section-desc">사업비 <b>10%</b>·분담금 <b>20%</b>가 법이 정한 공공 검증 기준선입니다. 값을 움직여 확인해 보세요.</p>'

      + '<div class="fv-card" id="fvCard">'
      + '<div class="fv-eb"><span>내 돈 · 검증 기준선</span><i id="fvLive">가정 · 실시간</i></div>'
      + '<div class="fv-verdict ok" id="fvVerdict" role="status" aria-live="polite">'
      + '<span class="fv-v-ic" id="fvVIc">✓</span>'
      + '<span class="fv-v-tx"><b class="fv-v-t" id="fvVT">일반 과반 의결 구간</b>'
      + '<span class="fv-v-s" id="fvVS">두 기준선 아래입니다 · 총회 과반수 · 의무 검증 없음 · 인가 30일</span></span>'
      + '</div>'

      + gaugeHtml('cost', { label: '① 정비사업비 증가율' })
      + '<label class="fv-sl"><span class="fv-sl-l">정비사업비 얼마나 늘었다고 볼까요 <b id="fvCostV">+0.0%</b></span>'
      + '<input class="fv-range" id="fvCost" type="range" min="0" max="' + COST_MAX + '" step="0.5" value="0" '
      + 'aria-label="정비사업비 증가율" aria-describedby="fvCostV"></label>'

      + gaugeHtml('share', { label: '② 조합원 분담금 증가율' })
      + '<label class="fv-sl"><span class="fv-sl-l">내 분담금 얼마나 늘었다고 볼까요 <b id="fvShareV">+0.0%</b></span>'
      + '<input class="fv-range" id="fvShare" type="range" min="0" max="' + SHARE_MAX + '" step="0.5" value="0" '
      + 'aria-label="조합원 분담금 증가율" aria-describedby="fvShareV"></label>'

      + '<div class="fv-chips" id="fvChips" role="group" aria-label="빠른 비교">'
      + '<button type="button" data-cost="0" data-share="0">기준(0%)</button>'
      + '<button type="button" data-cost="10" data-share="20">공사비 +10% 가정</button>'
      + '<button type="button" data-cost="12" data-share="25">사업비 +12% · 분담금 +25%</button>'
      + '<button type="button" data-cost="8" data-share="12">+8% · +12%</button>'
      + '</div>'

      + '<div class="fv-rules" id="fvRules">'
      + '<div class="fv-rule" id="fvRuleVote"><span class="fv-r-k">관리처분계획 총회</span><b class="fv-r-v" id="fvRuleVoteV">조합원 과반수 찬성</b></div>'
      + '<div class="fv-rule" id="fvRuleVerify"><span class="fv-r-k">타당성 검증</span><b class="fv-r-v" id="fvRuleVerifyV">의뢰 사유 없음</b></div>'
      + '<div class="fv-rule" id="fvRulePeriod"><span class="fv-r-k">인가 처리 기간</span><b class="fv-r-v" id="fvRulePeriodV">30일 이내</b></div>'
      + '</div>'
      + '<p class="fv-hint">의무 요건이 아니어도 <b>조합원 1/5 이상</b>이 관리처분계획 인가 신청일부터 <b>15일 이내</b>에 구청장에게 요청하면 검증이 이뤄집니다.</p>'
      + '<p class="fv-money" id="fvMoney"></p>'

      + '<div class="fv-doc sg5-num-skip" id="fvDocRef" aria-label="2026-12-17 시공사 공사비 공문 참고값">'
      + '<div class="fv-doc-h"><span>시공사 공문(2026.12.17) 참고값</span><i>확정 전</i></div>'
      + '<div class="fv-doc-row"><span>기존 총 도급공사비</span><b>1조 9,364억 원</b></div>'
      + '<p class="fv-doc-n">1,936,363백만 원 · 평당 819만 원</p>'
      + '<div class="fv-doc-row is-main"><span>대안1 (양사 날인)</span><b>약 1조 8,319억 원</b></div>'
      + '<p class="fv-doc-n">절감 1,045억 원 (−5.40%) · 연면적 −8.93%</p>'
      + '<p class="fv-doc-n"><b>2027-01-07 이사회 상정</b> 예정 · 통합심의 추진의 건. 위 게이지 슬라이더 가정과 별개인 <b>확정 전 참고값</b>이며, 확정되면 관리처분계획 공람 때 실제 값으로 다시 확인합니다.</p>'
      + '</div>'

      + '<div class="fv-act">'
      + '<button class="copy-btn btn-kakao kk-btn" type="button" id="fvShareBtn">' + svgIc('i-kakao', 'kk-ic') + '카톡으로 공유</button>'
      + '<button class="copy-btn ghost" type="button" id="fvSaveBtn">이미지 저장</button>'
      + '</div>'
      + '<p class="fv-msg" id="fvMsg" role="status" aria-live="polite"></p>'

      + '<details class="fv-acc" id="fvSteps"><summary><span>시공사 공사비 공문(2026-12-17) 이후 조합원 대응 3단계</span><i class="fv-arrow">▾</i></summary>'
      + '<div class="fv-acc-b"><ol class="fv-steps">'
      + '<li><b>총회·공람 30일 전 — 받은 통지문과 사업시행계획 사업비를 대조</b>'
      + '관리처분계획은 인가 신청 전 <em>30일 이상 공람</em>(제78조 제1항)합니다. 통지문의 정비사업비 추산액을 '
      + '2024-07-29 사업시행계획인가 때의 정비사업비와 같은 기준으로 놓고, 10%를 넘는지 먼저 계산하세요. '
      + '생산자물가상승률분과 제73조 손실보상(현금청산) 금액은 빼고 비교합니다.</li>'
      + '<li><b>총회 2/3 의결 확인 — 집계 기준까지</b>'
      + '정비사업비가 10% 이상 늘면 관리처분계획 안건은 <em>조합원 3분의 2 이상 찬성</em>(제45조 제4항 단서)이 필요합니다. '
      + '이때 분모는 ‘출석 조합원’이 아니라 <em>전체 조합원</em>입니다. 서면결의 집계표가 출석자 기준이면 문구부터 다시 확인하세요.</li>'
      + '<li><b>인가 신청 15일 안에 1/5 검증 청구</b>'
      + '총회에서 2/3를 못 채웠거나 증액 근거가 의심되면, <em>조합원 1/5 이상</em>이 인가 신청일부터 '
      + '<em>15일 이내</em>에 구청장에게 타당성 검증을 요청할 수 있습니다(제78조 제3항 제3호). '
      + '요청서와 조합원 서명부를 미리 준비해 두면 기한을 놓치지 않습니다.</li>'
      + '</ol></div></details>'

      + '<details class="fv-acc" id="fvLaw"><summary><span>법적 근거 — 도시정비법 제78조 제3항</span><i class="fv-arrow">▾</i></summary>'
      + '<div class="fv-acc-b"><ul class="fv-law">'
      + '<li><b>제78조 제3항 — 의무 검증 4가지</b>'
      + '① 정비사업비가 사업시행계획(제52조 제1항 제12호) 기준 10% 이상 증가 '
      + '② 조합원 분담규모가 분양신청 분담금 추산액 총액(제72조 제1항 제2호) 기준 20% 이상 증가 '
      + '③ 조합원 1/5 이상이 인가 신청일부터 15일 이내 요청 ④ 시장·군수등이 필요하다고 인정. '
      + '검증은 한국부동산원 등 대통령령으로 정하는 공공기관이 맡고, 비용은 사업시행자에게 부담시킬 수 있습니다.</li>'
      + '<li><b>제78조 제2항 단서 — 인가 기간</b>검증을 요청하면 인가 여부 결정 기한이 신청일부터 30일에서 60일로 늘어납니다.</li>'
      + '<li><b>제45조 제4항 단서 — 의결 정족수</b>정비사업비가 10%(생산자물가상승률분·제73조 손실보상 금액 제외) 이상 늘면 '
      + '관리처분계획 총회는 조합원 3분의 2 이상 찬성이 필요합니다. 그 아래면 과반수입니다.</li>'
      + '<li><b>제78조 제7항(2025-01-31 신설)</b>총회 의결을 거친 뒤라면 인가 신청 전에 사업시행자(조합)가 직접 공공기관에 검증을 요청할 수 있고, '
      + '이때는 시장·군수등이 요청한 것으로 봅니다.</li>'
      + '</ul></div></details>'

      + '<p class="fv-basis">비교 기준 — ①은 <b>2024-07-29 사업시행계획인가</b> 때의 정비사업비, '
      + '②는 <b>2025-02 분양신청</b> 때의 분담금 추산액 총액입니다. 생산자물가상승률분·제73조 손실보상 금액은 빼고 비교합니다.</p>'
      + '<p class="fv-foot">2026-07-01 시행 도시 및 주거환경정비법 기준입니다. 이 화면은 입력한 가정으로 기준선 통과 여부만 판정하며, '
      + '실제 비율은 사업시행계획 고시 정비사업비와 분양신청 분담금 추산액 총액을 비교해 구청·한국부동산원이 판단합니다.</p>'
      + '</div>';
  }

  /* ═══════════════════════════════════════════════════════════════════════
     배치 — #calc 안, 민감도 표(#sensCard) 바로 뒤
     ═══════════════════════════════════════════════════════════════════════ */
  function place(sec) {
    var sens = $('sensCard');
    if (sens && sens.parentNode) {
      if (sens.nextElementSibling !== sec) sens.parentNode.insertBefore(sec, sens.nextSibling);
      return;
    }
    var calc = $('calc');
    if (calc && calc.parentNode) {
      if (calc.nextElementSibling !== sec) calc.parentNode.insertBefore(sec, calc.nextSibling);
      return;
    }
    var pane = $('biz-calc') || $('pane-biz');
    if (pane && sec.parentNode !== pane) pane.appendChild(sec);
  }

  function build() {
    var sec = $('sg5Feasibility');
    if (!sec) {
      sec = D.createElement('section');
      sec.id = 'sg5Feasibility';
      sec.className = 'section';
      sec.setAttribute('data-group', 'status');
      sec.setAttribute('data-sg5-numskip', '1');
      sec.setAttribute('aria-labelledby', 'sg5fvTitle');
      sec.style.scrollMarginTop = '84px';
      sec.innerHTML = sectionHtml();
    }
    place(sec);
    bind(sec);
    paint();
    return sec;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     그리기
     ═══════════════════════════════════════════════════════════════════════ */
  function paint() {
    var cost = ST.cost, share = ST.share;
    var j = judge(cost, share);
    var co = cost >= COST_LINE, so = share >= SHARE_LINE;

    /* 배지 */
    var vd = $('fvVerdict');
    if (vd) {
      vd.className = 'fv-verdict' + (j.cls === 'ok' ? ' ok' : ' ' + j.cls);
      var ic = $('fvVIc'), t = $('fvVT'), s = $('fvVS');
      if (ic) ic.textContent = j.ic;
      if (t) t.textContent = j.t;
      if (s) s.textContent = j.s;
    }

    /* 게이지 ① 사업비 */
    var fCost = $('fvFill_cost');
    if (fCost) {
      fCost.style.width = Math.min(100, cost / COST_MAX * 100).toFixed(2) + '%';
      fCost.className = 'fv-gg-fill' + (co ? ' is-over' : '');
    }
    var gCost = $('fvGaugeV_cost');
    if (gCost) {
      gCost.textContent = rate(cost);
      gCost.className = 'fv-gg-v' + (co ? ' is-over' : '');
    }
    var trC = $('fvTrack_cost');
    if (trC) trC.setAttribute('aria-label', '정비사업비 증가율 ' + rate(cost) + ', 법정 기준선 10%');

    /* 게이지 ② 분담금 */
    var fShare = $('fvFill_share');
    if (fShare) {
      fShare.style.width = Math.min(100, share / SHARE_MAX * 100).toFixed(2) + '%';
      fShare.className = 'fv-gg-fill' + (so ? ' is-over' : '');
    }
    var gShare = $('fvGaugeV_share');
    if (gShare) {
      gShare.textContent = rate(share);
      gShare.className = 'fv-gg-v' + (so ? ' is-over' : '');
    }
    var trS = $('fvTrack_share');
    if (trS) trS.setAttribute('aria-label', '조합원 분담금 증가율 ' + rate(share) + ', 법정 기준선 20%');

    /* 슬라이더 */
    var slC = $('fvCost'), slS = $('fvShare');
    if (slC) { if (Number(slC.value) !== cost) slC.value = String(cost); slC.style.setProperty('--fill', (cost / COST_MAX * 100).toFixed(2) + '%'); }
    if (slS) { if (Number(slS.value) !== share) slS.value = String(share); slS.style.setProperty('--fill', (share / SHARE_MAX * 100).toFixed(2) + '%'); }
    var lc = $('fvCostV'), ls = $('fvShareV');
    if (lc) lc.textContent = rate(cost);
    if (ls) ls.textContent = rate(share);

    /* 규칙 3줄 */
    rule('fvRuleVote', 'fvRuleVoteV', co, co ? '조합원 2/3 이상 찬성' : '조합원 과반수 찬성', co);
    rule('fvRuleVerify', 'fvRuleVerifyV', (co || so), (co || so) ? '구청장이 의무 의뢰' : '의뢰 사유 없음', true);
    rule('fvRulePeriod', 'fvRulePeriodV', (co || so), (co || so) ? '60일 이내' : '30일 이내', true);

    /* 원 단위 환산 */
    var money = $('fvMoney'), base = baseShareWon();
    if (money) {
      if (base > 0) {
        var up = base * share / 100;
        money.innerHTML = '지금 예상 분담금 <b>' + wonLabel(base) + ' 원</b> 기준으로 '
          + (up >= 1
              ? '분담금이 <b>' + rate(share) + '</b> 늘면 <b>' + wonLabel(base + up) + ' 원</b> (증가액 ' + wonLabel(up) + ' 원)입니다.'
              : '지금과 같습니다. 슬라이더를 움직이면 증가액을 원 단위로 보여 드립니다.');
      } else {
        money.innerHTML = '위 <b>분담금 계산기</b>에 내 조건을 넣으면, 증가율을 <b>원 단위 금액</b>으로도 환산해 드립니다.';
      }
    }

    /* 칩 선택 표시 */
    var chips = $('fvChips');
    if (chips) {
      [].slice.call(chips.querySelectorAll('button')).forEach(function (b) {
        var on = Number(b.getAttribute('data-cost')) === cost && Number(b.getAttribute('data-share')) === share;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
  }

  function rule(id, valId, on, text, highlight) {
    var row = $(id), v = $(valId);
    if (v) v.textContent = text;
    if (row) {
      row.classList.toggle('is-on', !!on && !!highlight);
      row.classList.toggle('is-warn', !!on && !highlight);
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     조작
     ═══════════════════════════════════════════════════════════════════════ */
  function setVals(cost, share, save) {
    ST.cost = clamp(Math.round(Number(cost || 0) * 2) / 2, 0, COST_MAX);
    ST.share = clamp(Math.round(Number(share || 0) * 2) / 2, 0, SHARE_MAX);
    if (save !== false) { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }
    paint();
  }

  function bind(sec) {
    if (sec.__fvBound) return;
    sec.__fvBound = 1;

    sec.addEventListener('input', function (e) {
      var t = e.target;
      if (!t || !t.id) return;
      if (t.id === 'fvCost') setVals(Number(t.value), ST.share);
      else if (t.id === 'fvShare') setVals(ST.cost, Number(t.value));
    });

    sec.addEventListener('click', function (e) {
      var chip = e.target.closest ? e.target.closest('#fvChips button') : null;
      if (chip) {
        setVals(Number(chip.getAttribute('data-cost')), Number(chip.getAttribute('data-share')));
        try { if (navigator.vibrate) navigator.vibrate(4); } catch (e1) {}
        return;
      }
      var b = e.target.closest ? e.target.closest('button') : null;
      if (!b) return;
      if (b.id === 'fvShareBtn') { openPreview(false); return; }
      if (b.id === 'fvSaveBtn') { openPreview(true); return; }
    });
  }

  /* 계산기 값이 바뀌면 환산 금액도 따라 바뀐다 */
  function watchCalc() {
    if (window.__sg5v408Calc) return;
    window.__sg5v408Calc = 1;
    D.addEventListener('input', function (e) {
      var t = e.target;
      if (!t || !t.id) return;
      if (t.id === 'assetInput' || t.id === 'simCost') {
        clearTimeout(window.__sg5v408T);
        window.__sg5v408T = setTimeout(paint, 140);
      }
    }, true);
    D.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('.type-tab') || t.closest('.q-btn') || t.closest('[data-vat]')) {
        clearTimeout(window.__sg5v408T2);
        window.__sg5v408T2 = setTimeout(paint, 160);
      }
    }, true);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     공유 카드 (1080px PNG) — 카테고리 배지 맨 위, 로고 줄 없음
     ═══════════════════════════════════════════════════════════════════════ */
  var FONT = '"Pretendard Variable",Pretendard,"Noto Sans KR",-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo",sans-serif';
  var LAST = '';

  function cardDate() {
    var d = new Date();
    return d.getFullYear() + '. ' + String(d.getMonth() + 1).padStart(2, '0') + '. ' + String(d.getDate()).padStart(2, '0') + '.';
  }

  function drawCard() {
    var cost = ST.cost, share = ST.share, j = judge(cost, share);
    /* 카드 높이는 내용에서 계산한다 — 아래쪽 빈 자리가 남지 않게 */
    var CVW = 1080, CY = 288, CH = 916;
    var CVH = CY + CH + 96;
    var cv = D.createElement('canvas');
    cv.width = CVW; cv.height = CVH;
    var x = cv.getContext('2d');
    if (!x) return null;

    function f(size, weight) { x.font = String(weight || 700) + ' ' + size + 'px ' + FONT; }
    function rr(px, py, pw, ph, r) {
      r = Math.min(r, pw / 2, ph / 2);
      x.beginPath();
      x.moveTo(px + r, py);
      x.arcTo(px + pw, py, px + pw, py + ph, r);
      x.arcTo(px + pw, py + ph, px, py + ph, r);
      x.arcTo(px, py + ph, px, py, r);
      x.arcTo(px, py, px + pw, py, r);
      x.closePath();
    }
    function tx(t, px, py, size, weight, color, align) {
      f(size, weight); x.fillStyle = color; x.textAlign = align || 'left'; x.textBaseline = 'alphabetic';
      x.fillText(t, px, py); x.textAlign = 'left';
    }
    function tw(t, size, weight) { f(size, weight); return x.measureText(t).width; }

    /* 바탕 */
    x.fillStyle = '#F2F6FB';
    x.fillRect(0, 0, CVW, CVH);

    /* 카테고리 배지 (최상단) */
    var cat = '사업 · 계산 — 공공 타당성 검증';
    var catW = tw(cat, 30, 900) + 44;
    x.fillStyle = 'rgba(10,132,255,.10)';
    rr(64, 56, catW, 56, 28); x.fill();
    tx(cat, 64 + 22, 56 + 37, 30, 900, '#0A63C4');
    tx(cardDate() + ' 기준', CVW - 64, 92, 26, 700, '#8296AC', 'right');

    /* 제목 */
    tx('사업비 ' + pct1(cost) + '% · 분담금 ' + pct1(share) + '%', 64, 196, 54, 900, '#0B1B33');
    tx('정비사업비·조합원 분담금 증가율 (가정)', 64, 246, 28, 700, '#7C8CA1');

    /* 흰 카드 */
    var CX = 44, CW = CVW - 88;
    x.save();
    x.shadowColor = 'rgba(15,42,74,.14)'; x.shadowBlur = 40; x.shadowOffsetY = 14;
    x.fillStyle = '#fff'; rr(CX, CY, CW, CH, 40); x.fill();
    x.restore();

    var L = CX + 52, R = CX + CW - 52, IW = R - L;

    /* 판정 배너 */
    var pal = j.cls === 'ok' ? { bg: 'rgba(16,150,80,.10)', fg: '#0E7C46', bar: '#109650' }
      : j.cls === 'warn' ? { bg: 'rgba(245,158,11,.14)', fg: '#8A5A00', bar: '#E8951C' }
      : { bg: 'rgba(214,71,47,.12)', fg: '#B32B1B', bar: '#D6472F' };
    x.fillStyle = pal.bg;
    rr(L, CY + 52, IW, 148, 26); x.fill();
    x.fillStyle = pal.bar;
    rr(L, CY + 52, 8, 148, 4); x.fill();
    tx(j.ic + '  ' + j.t, L + 34, CY + 106, 36, 900, pal.fg);
    /* 설명은 두 줄로 접는다 */
    (function () {
      var words = j.s.split(' ');
      var lines = [], line = '';
      f(24, 700);
      words.forEach(function (wd) {
        var t2 = line ? line + ' ' + wd : wd;
        if (x.measureText(t2).width > IW - 74 && line) { lines.push(line); line = wd; }
        else line = t2;
      });
      if (line) lines.push(line);
      lines.slice(0, 2).forEach(function (ln, i) { tx(ln, L + 34, CY + 146 + i * 32, 24, 700, '#5A6B82'); });
    })();

    /* 게이지 2개 */
    function gauge(gi, label, val, max, line, top) {
      var over = val >= line;
      tx(label, L, top, 27, 800, '#6B7A90');
      tx(pct1(val) + '%', R, top, 34, 900, over ? pal.bar : '#0B1B33', 'right');
      var ty = top + 30, th = 20;
      x.fillStyle = '#E8EEF6'; rr(L, ty, IW, th, th / 2); x.fill();
      var fillW = Math.max(val > 0 ? th : 0, IW * Math.min(1, val / max));
      if (fillW > 0) {
        x.save();
        rr(L, ty, fillW, th, th / 2); x.clip();
        var g = x.createLinearGradient(L, 0, L + fillW, 0);
        if (over) { g.addColorStop(0, '#F2B23C'); g.addColorStop(1, '#D6472F'); }
        else { g.addColorStop(0, '#4CC3F7'); g.addColorStop(1, '#0284C7'); }
        x.fillStyle = g; x.fillRect(L, ty, fillW, th);
        x.restore();
      }
      /* 법정선 */
      var mx = L + IW * (line / max);
      x.strokeStyle = '#B45309'; x.lineWidth = 3;
      x.setLineDash([7, 6]);
      x.beginPath(); x.moveTo(mx, ty - 16); x.lineTo(mx, ty + th + 8); x.stroke();
      x.setLineDash([]);
      var ml = line + '% 법정선';
      var mw = tw(ml, 21, 900) + 20;
      var mleft = Math.min(Math.max(L, mx - mw / 2), R - mw);
      x.fillStyle = 'rgba(180,83,9,.12)';
      rr(mleft, ty - 42, mw, 30, 15); x.fill();
      tx(ml, mleft + 10, ty - 20, 21, 900, '#8A5A00');
      /* 눈금 */
      var n = max / 10;
      for (var i = 0; i <= n; i++) {
        var v = i * 10, px = L + IW * (v / max);
        var isL = v === line;
        var lab = v + '%';
        var lw = tw(lab, 20, isL ? 900 : 700);
        var lx = Math.min(Math.max(L, px - lw / 2), R - lw);
        tx(lab, lx, ty + th + 34, 20, isL ? 900 : 700, isL ? '#8A5A00' : '#94A3B8');
      }
      return ty + th + 34;
    }
    var y1 = gauge(1, '① 정비사업비 증가율', cost, COST_MAX, COST_LINE, CY + 250);
    var y2 = gauge(2, '② 조합원 분담금 증가율', share, SHARE_MAX, SHARE_LINE, y1 + 78);

    /* 규칙 3줄 */
    var co = cost >= COST_LINE, so = share >= SHARE_LINE;
    var rows = [
      ['관리처분계획 총회', co ? '조합원 2/3 이상 찬성' : '조합원 과반수 찬성', co],
      ['타당성 검증', (co || so) ? '구청장이 의무 의뢰' : '의뢰 사유 없음', (co || so)],
      ['인가 처리 기간', (co || so) ? '60일 이내' : '30일 이내', (co || so)]
    ];
    var ry = y2 + 56;
    rows.forEach(function (r, i) {
      var yy = ry + i * 74;
      x.strokeStyle = '#E6EEF7'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(L, yy - 22); x.lineTo(R, yy - 22); x.stroke();
      tx(r[0], L, yy + 16, 27, 800, '#7C8CA1');
      tx(r[1], R, yy + 16, 29, 900, r[2] ? pal.bar : '#0B1B33', 'right');
    });

    /* 원 단위 환산 */
    var base = baseShareWon();
    var moneyY = ry + rows.length * 74 + 34;
    if (base > 0 && share > 0) {
      var up = base * share / 100;
      tx('지금 예상 분담금 ' + wonLabel(base) + ' 원 → ' + rate(share) + ' 증가 시 ' + wonLabel(base + up) + ' 원',
        L, moneyY, 25, 700, '#5A6B82');
    } else if (base > 0) {
      tx('지금 예상 분담금 ' + wonLabel(base) + ' 원 · 슬라이더를 움직이면 증가액을 보여 드립니다',
        L, moneyY, 24, 700, '#8A94A6');
    } else {
      tx('분담금 계산기에 내 조건을 넣으면 증가액을 원 단위로 환산해 드립니다', L, moneyY, 24, 700, '#8A94A6');
    }

    /* 카드 아래 안내 */
    tx('생산자물가상승률분·손실보상(제73조) 금액은 증가율 계산에서 뺍니다.', L, moneyY + 52, 23, 600, '#8A94A6');

    /* 꼬리 — 로고 줄 없이 근거·버전만 */
    tx('도시정비법 제78조 제3항 · 제45조 제4항 기준', 64, CVH - 54, 24, 700, '#8296AC');
    tx((window.SG5_BUILD_VERSION || 'v408'), CVW - 64, CVH - 54, 23, 800, '#A9B7C8', 'right');

    try { return cv.toDataURL('image/png'); } catch (e) { return null; }
  }

  function shareText() {
    var cost = ST.cost, share = ST.share, j = judge(cost, share);
    var s = '[서금사5구역 · 공공 타당성 검증 기준선]\n'
      + '· 정비사업비 증가율: ' + pct1(cost) + '% (법정 기준선 10%)\n'
      + '· 조합원 분담금 증가율: ' + pct1(share) + '% (법정 기준선 20%)\n'
      + '· 판정: ' + j.t + '\n';
    var base = baseShareWon();
    if (base > 0) s += '· 내 예상 분담금 ' + wonLabel(base) + ' 원 → ' + wonLabel(base * (1 + share / 100)) + ' 원\n';
    s += '\n도시정비법 제78조 제3항: 정비사업비 10% 이상(생산자물가·손실보상 제외) 또는 분담금 20% 이상 늘면 '
      + '구청장이 한국부동산원 등에 타당성 검증을 의무 의뢰하고 인가 기간이 30일→60일이 됩니다. '
      + '제45조 제4항 단서에 따라 10% 이상이면 관리처분 총회는 조합원 2/3 이상 찬성이 필요합니다.\n'
      + '- 입력한 가정으로 판정한 참고용입니다. 실제 비율은 사업시행계획 고시 정비사업비와 분양신청 분담금 추산액 총액으로 정해집니다.';
    return s;
  }

  function fileName() {
    var d = new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return '서금사5구역_타당성검증_' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '.png';
  }

  function download(url) {
    try {
      var a = D.createElement('a');
      a.href = url; a.download = fileName(); a.style.display = 'none';
      D.body.appendChild(a); a.click();
      setTimeout(function () { try { D.body.removeChild(a); } catch (e) {} }, 1200);
      return true;
    } catch (e) { return false; }
  }

  function toast(msg) {
    var el = $('fvMsg');
    if (!el) return;
    el.textContent = msg;
    setTimeout(function () { if (el.textContent === msg) el.textContent = ''; }, 4200);
  }

  /* 미리보기 모달 — 카톡으로 보내기 전에 한 번 확인 */
  function ensureModal() {
    var m = $('fvModal');
    if (m) return m;
    m = D.createElement('div');
    m.className = 'sens-modal-bd';
    m.id = 'fvModal';
    m.setAttribute('aria-hidden', 'true');
    m.innerHTML = '<div class="sens-modal" role="dialog" aria-modal="true" aria-labelledby="fvModalTitle">'
      + '<div class="sens-modal-h"><b id="fvModalTitle">카톡으로 보낼 카드</b>'
      + '<button class="sens-modal-x" type="button" aria-label="닫기" id="fvModalX">✕</button></div>'
      + '<img class="sens-modal-img" id="fvModalImg" alt="타당성 검증 기준선 공유 카드 미리보기" />'
      + '<p class="sens-modal-sub">보내기 전에 카드를 한 번 확인하세요. 카카오톡이 열리면 이 이미지와 요약 문구를 그대로 보낼 수 있습니다.</p>'
      + '<div class="sens-modal-btns">'
      + '<button class="copy-btn btn-kakao kk-btn" type="button" id="fvSendBtn">' + svgIc('i-kakao', 'kk-ic') + '카톡으로 보내기</button>'
      + '<a class="copy-btn ghost" id="fvModalSave" download="' + fileName() + '" href="#">이미지로 저장</a>'
      + '</div></div>';
    D.body.appendChild(m);
    m.addEventListener('click', function (e) {
      if (e.target === m) { closeModal(); return; }
      var t = e.target.closest ? e.target.closest('button,a') : null;
      if (!t) return;
      if (t.id === 'fvModalX') { closeModal(); return; }
      if (t.id === 'fvSendBtn') { sendCard(); return; }
      if (t.id === 'fvModalSave') { if (LAST && download(LAST)) toast('이미지를 저장했습니다.'); }
    });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
    return m;
  }

  function closeModal() {
    var m = $('fvModal');
    if (m) { m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); }
  }

  function openPreview(onlySave) {
    var url = drawCard();
    if (!url) { toast('카드를 만들지 못했어요. 잠시 뒤 다시 시도해 주세요.'); return; }
    LAST = url;
    var m = ensureModal();
    var img = $('fvModalImg'), link = $('fvModalSave');
    if (img) img.src = url;
    if (link) { link.href = url; link.setAttribute('download', fileName()); }
    if (onlySave) {
      if (download(url)) toast('이미지를 저장했습니다. 카톡에 붙여넣기 하세요.');
      else toast('저장에 실패했어요. 카드를 길게 눌러 저장해 주세요.');
      return;
    }
    m.classList.add('open');
    m.setAttribute('aria-hidden', 'false');
  }

  function sendCard() {
    var url = LAST || drawCard();
    if (!url) return;
    var text = shareText();
    /* 전용 앱(WebView)은 파일 공유가 막혀 있어 앱 브리지로 넘긴다 */
    if (window.SG5Android && typeof window.SG5Android.shareImages === 'function') {
      try {
        window.SG5Android.shareImages(JSON.stringify([url]));
        closeModal();
        toast('카톡으로 카드 이미지를 보냈습니다.');
        return;
      } catch (e) {}
    }
    try {
      if (navigator.canShare && navigator.share) {
        var bin = atob(url.split(',')[1]);
        var arr = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        var file = new File([arr], fileName(), { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], text: text })['catch'](function () {});
          closeModal();
          return;
        }
      }
      if (navigator.share) {
        navigator.share({ title: '서금사5구역 타당성 검증 기준선', text: text })['catch'](function () {});
        closeModal();
        return;
      }
    } catch (e) {}
    copyText(text);
    toast('공유를 지원하지 않아 요약 문구를 복사했어요. 이미지는 [이미지로 저장]으로 받으세요.');
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)['catch'](function () {});
      return;
    }
    try {
      var ta = D.createElement('textarea');
      ta.value = text; D.body.appendChild(ta); ta.select();
      D.execCommand('copy'); D.body.removeChild(ta);
    } catch (e) {}
  }

  /* ═══════════════════════════════════════════════════════════════════════
     부팅
     ═══════════════════════════════════════════════════════════════════════ */
  function boot() {
    safe('style', style);
    safe('build', build);
    safe('calc', watchCalc);
    /* 계산기·민감도 표가 늦게 그려지는 경우를 따라간다 */
    [600, 1500, 3000, 5200].forEach(function (ms) {
      setTimeout(function () { safe('late', function () { place($('sg5Feasibility') || build()); paint(); }); }, ms);
    });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);

  W.sg5FeasibilityPaint = paint;
  W.sg5FeasibilitySet = setVals;
})();
