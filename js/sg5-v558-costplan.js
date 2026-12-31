/* ============================================================================
   v558 — 공사비 공문·조합 공지 요약 카드 (홈 상단 #sg5HomeTop 안)
   ────────────────────────────────────────────────────────────────────────────
   무엇: 2026-12-17 시공사(포스코이앤씨·GS건설) 도급공사비 산출 공문 2건과
     2026-12-31 조합 공지(#조합공지, 사무장)를 홈 첫 화면에서 바로 읽도록
     요약 카드 하나로 모은다.
     · 한눈에: 연면적·총공사비 비교 2칸 + "확정 공사비 아님" 주의 한 줄 +
       다음 일정(2027. 1. 7. 이사회 — 통합심의 추진의 건)
     · 클릭해 펼치기: 증액 5항목 / 절감 9항목 / 논의 경과 / 추진 방안 3가지 /
       향후 일정
     · 원문 PDF: openPdfModal('costcalc') · openPdfModal('costsummary')
       (files/seogeumsa5-contractor-cost-20261217.pdf,
        files/seogeumsa5-contractor-cost-summary-ver4-20261217.pdf)
   수치는 모두 위 공문·조합 공지 원문에서 옮겼다(추측 없음).
   배치(v558 1안 히어로 개편 뒤): 홈 상단은 히어로 카드(sg5-v558-home-hero.js)가
     맡고, 이 상세 표 카드는 고시·공문 타임라인(#docTimeline) 맨 위에 둔다.
     히어로의 '1.7 이사회 일정 ›' 버튼이 sg5JumpTo('v558CostCard') 로 이 카드를 연다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5V558) return;
  window.__sg5V558 = 1;

  var D = document, W = window;
  var ID = 'v558CostCard';

  function $(id) { return D.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  /* ── 데이터 ─────────────────────────────────────────────────────────── */

  /* ① 증액 내역 — 도급공사금액(사업시행인가고시 기준) 요약 ver4 (2026. 12. 17.)
     단위: 백만원 · 평단가: 천원/평 */
  var UP = [
    { k: '기존 도급금액', amt: '1,166,619', per: '@4,934', note: '기존 평당 469만원 × 248,746평 · 사업시행인가 연면적 236,430평 환산', lead: true },
    { k: '1) 견적조건변경', amt: '+142,791', per: '@604', note: '공사기간 44→57개월 · 토목·전기·설비 견적조건 변경' },
    { k: '2) 설계도서 변경', amt: '+259,251', per: '@1,097', note: '흙막이·옹벽·건축(레미콘·철근강도·철근비·측벽두께)·설비·전기·조경' },
    { k: '3) 법규변경', amt: '+37,325', per: '@158', note: '층간소음 방지(22.08 이후 인가 신청분)·방화댐퍼·내화채움·스마트허브·KEC·매입세' },
    { k: '4) 물가변동', amt: '+194,825', per: '@824', note: "'21년→현재 시황(소비자물가지수 16.70% 상승) · 외주비·장비비·노임단가" },
    { k: '5) 기타사항', amt: '+135,552', per: '@573', note: '직접공사비 증가에 따른 제경비·간접비 증가' },
    { k: '증액분 합계', amt: '+769,744', per: '@3,256', note: '사업시행인가 이후 현시점(2026. 12.)', lead: true },
    { k: '최종 도급금액', amt: '1,936,363', per: '@8,190', note: '사업시행인가 기준 · 도급단가 819만원/3.3058㎡', lead: true, strong: true }
  ];

  /* ② 절감 내역 — 2026. 12. 17. 시공사 공문 「대안설계(안) 공사비 절감 내역」
     단위: 억원 */
  var DOWN = [
    { k: '설계개요 변경', amt: '67', note: '근생감소 등' },
    { k: '상가면적 감소', amt: '118', note: '상가면적 감소(9,209PY → 3,292PY)' },
    { k: '지하층면적 감소', amt: '185', note: '주차장 82,461PY→71,683PY · PIT 51,890PY→47,999PY' },
    { k: '세대창고 삭제', amt: '78', note: '4,114PY 감소' },
    { k: '스카이라운지·브릿지 삭제', amt: '147', note: '276PY 감소' },
    { k: '승강기 감소', amt: '35', note: '공동주택 −4EA · 부속동 −2EA · 에스컬레이터 −24EA' },
    { k: '흙막이 변경', amt: '90', note: '3BL: 슬러리월 → CIP+E/A' },
    { k: '지하주차장 층고조정', amt: '95', note: '2BL B2F 6M→5.4M 등 · 코어·측벽 두께감소 0.8→0.7' },
    { k: '음식물처리시스템 삭제', amt: '230', note: '—' },
    { k: '계', amt: '1,045', note: '', lead: true, strong: true }
  ];

  /* ③ 추진 방안 3가지 — 제17차 설계변경 협력업체 회의(2026. 12. 24.) 비교·검토 */
  var PLANS = [
    { n: '1안', t: '부동산 경기 회복 시까지 사업 추진 보류', d: '사업 장기화 및 물가상승에 따른 공사비 증가 우려' },
    { n: '2안', t: '2·3블록 주상복합을 공동주택으로 전환', d: '재정비촉진계획 변경에 2~3년 이상 소요 가능성 · 기존 용적률 확보 불확실' },
    { n: '3안', t: '기존 설계변경안(대안1) 토대 통합심의 추진', d: '사업기간 단축 가능 · 시공사 협의·검증 병행', on: true }
  ];

  /* ── 스타일 ─────────────────────────────────────────────────────────── */
  var CSS = `
#${ID}{--v558-red:#C41E14;--v558-red-bg:rgba(196,30,20,.08);--v558-green:#0B7A3E;--v558-green-bg:rgba(11,122,62,.10);--v558-blue:#2F5FC8;--v558-blue-bg:rgba(52,104,209,.10);--v558-amber:#8A5300;--v558-amber-bg:rgba(255,159,10,.14);--v558-line:var(--v545-hair,rgba(60,60,67,.10));--v558-tile:#FFFFFF;--v558-ink:var(--v545-ink,#1C1C1E);--v558-sub:#48484A;--v558-dim:#636366;position:relative;margin:10px 0 0;padding:13px 12px 12px;border-radius:18px;background:var(--v545-tile,#F4F5F7);border:1px solid var(--v558-line);color:var(--v558-ink);font-family:inherit;letter-spacing:-.01em;-webkit-tap-highlight-color:transparent;}
:root[data-theme="dark"] #${ID}{--v558-red:#FF6961;--v558-red-bg:rgba(255,105,97,.16);--v558-green:#4CD98A;--v558-green-bg:rgba(76,217,138,.16);--v558-blue:#7FB8FF;--v558-blue-bg:rgba(127,184,255,.16);--v558-amber:#FDBA74;--v558-amber-bg:rgba(253,186,116,.14);--v558-tile:#1C1C1E;--v558-sub:#C7C7CC;--v558-dim:#AEAEB2;}
#${ID} *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;}
#${ID} .v558-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 6px;}
#${ID} .v558-k{display:inline-flex;align-items:center;gap:5px;min-height:22px;padding:0 8px;border-radius:999px;background:var(--v558-blue-bg);color:var(--v558-blue);font-size:11px;font-weight:900;letter-spacing:-.02em;line-height:1;white-space:nowrap;}
#${ID} .v558-k i{display:inline-block;width:6px;height:6px;border-radius:50%;background:currentColor;}
#${ID} .v558-date{font-size:11px;font-weight:800;color:var(--v558-dim);white-space:nowrap;font-variant-numeric:tabular-nums;}
#${ID} .v558-t{margin:0;font-size:19px;font-weight:900;letter-spacing:-.04em;line-height:1.25;color:var(--v558-ink);word-break:keep-all;}
#${ID} .v558-t b{font-weight:900;color:var(--v558-blue);}
#${ID} .v558-s{margin:3px 0 10px;font-size:12px;font-weight:700;color:var(--v558-dim);line-height:1.4;word-break:keep-all;}
#${ID} .v558-kpi{display:grid;grid-template-columns:1fr 1fr;gap:7px;}
#${ID} .v558-cell{display:flex;flex-direction:column;gap:2px;min-width:0;padding:9px 10px 8px;border-radius:14px;background:var(--v558-tile);border:1px solid var(--v558-line);}
#${ID} .v558-cell > span{font-size:11px;font-weight:800;color:var(--v558-dim);letter-spacing:-.02em;line-height:1.2;}
#${ID} .v558-cell > b{font-size:20px;font-weight:900;letter-spacing:-.04em;line-height:1.15;color:var(--v558-ink);font-variant-numeric:tabular-nums;white-space:nowrap;}
#${ID} .v558-cell > b small{font-size:12px;font-weight:800;margin-left:1px;color:var(--v558-sub);letter-spacing:-.02em;}
#${ID} .v558-cell > em{font-style:normal;font-size:11px;font-weight:800;line-height:1.35;color:var(--v558-red);word-break:keep-all;letter-spacing:-.02em;}
#${ID} .v558-cell > em span{color:var(--v558-dim);font-weight:700;}
#${ID} .v558-warn{display:flex;gap:6px;margin:8px 0 0;padding:8px 10px;border-radius:12px;background:var(--v558-amber-bg);color:var(--v558-amber);font-size:12px;font-weight:700;line-height:1.45;word-break:keep-all;}
#${ID} .v558-warn b{font-weight:900;}
#${ID} .v558-warn svg{flex:0 0 15px;width:15px;height:15px;margin-top:1px;}
#${ID} .v558-next{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;margin:7px 0 0;padding:8px 10px;border-radius:12px;border:1px solid var(--v558-line);background:var(--v558-tile);color:var(--v558-ink);font-family:inherit;font-size:12.5px;font-weight:800;line-height:1.4;text-align:left;cursor:pointer;word-break:keep-all;}
#${ID} .v558-next:active{transform:scale(.99);}
#${ID} .v558-next .ic{flex:0 0 16px;width:16px;height:16px;color:var(--v558-blue);margin:0;}
#${ID} .v558-next b{font-weight:900;}
#${ID} .v558-next .v558-chev{margin-left:auto;flex:0 0 auto;font-size:16px;font-weight:900;color:var(--v558-dim);line-height:1;}
#${ID} .v558-acc{margin:9px 0 0;border-radius:14px;background:var(--v558-tile);border:1px solid var(--v558-line);overflow:hidden;}
#${ID} .v558-it + .v558-it{border-top:1px solid var(--v558-line);}
#${ID} .v558-btn{display:flex;align-items:center;gap:8px;width:100%;min-height:46px;margin:0;padding:9px 11px;border:0;background:transparent;color:var(--v558-ink);font-family:inherit;text-align:left;cursor:pointer;}
#${ID} .v558-btn:active{background:rgba(60,60,67,.05);}
:root[data-theme="dark"] #${ID} .v558-btn:active{background:rgba(255,255,255,.06);}
#${ID} .v558-btn b{flex:0 0 auto;font-size:13.5px;font-weight:900;letter-spacing:-.03em;line-height:1.25;}
#${ID} .v558-btn em{flex:1 1 auto;min-width:0;font-style:normal;font-size:11.5px;font-weight:700;color:var(--v558-dim);line-height:1.3;text-align:right;letter-spacing:-.02em;}
#${ID} .v558-btn i{flex:0 0 auto;font-style:normal;font-size:12px;font-weight:900;color:var(--v558-dim);line-height:1;transition:transform .16s ease;}
#${ID} .v558-btn[aria-expanded="true"] i{transform:rotate(180deg);}
#${ID} .v558-panel{padding:0 11px 12px;}
#${ID} .v558-panel[hidden]{display:none;}
#${ID} .v558-cap-h{display:flex;justify-content:space-between;gap:8px;margin:0 0 4px;padding:0 0 6px;border-bottom:1px solid var(--v558-line);font-size:10.5px;font-weight:800;color:var(--v558-dim);letter-spacing:-.02em;}
#${ID} .v558-row{display:flex;align-items:flex-start;gap:8px;padding:7px 0;border-bottom:1px solid var(--v558-line);}
#${ID} .v558-row:last-child{border-bottom:0;}
#${ID} .v558-row.lead{background:rgba(60,60,67,.035);border-radius:8px;padding-left:6px;padding-right:6px;}
:root[data-theme="dark"] #${ID} .v558-row.lead{background:rgba(255,255,255,.04);}
#${ID} .v558-row-b{flex:1 1 auto;min-width:0;}
#${ID} .v558-row-b b{display:block;font-size:12.5px;font-weight:900;letter-spacing:-.02em;line-height:1.35;color:var(--v558-ink);word-break:keep-all;}
#${ID} .v558-row-b span{display:block;margin-top:1px;font-size:11px;font-weight:600;line-height:1.45;color:var(--v558-sub);word-break:keep-all;}
#${ID} .v558-row-a{flex:0 0 auto;text-align:right;font-variant-numeric:tabular-nums;}
#${ID} .v558-row-a b{display:block;font-size:13px;font-weight:900;letter-spacing:-.02em;line-height:1.35;color:var(--v558-ink);white-space:nowrap;}
#${ID} .v558-row-a b.up{color:var(--v558-red);}
#${ID} .v558-row-a span{display:block;font-size:10.5px;font-weight:800;color:var(--v558-dim);white-space:nowrap;}
#${ID} .v558-row.strong .v558-row-a b{color:var(--v558-blue);}
#${ID} .v558-sub{margin:9px 0 0;font-size:11px;font-weight:800;color:var(--v558-dim);letter-spacing:-.01em;}
#${ID} .v558-list{margin:4px 0 0;padding:0 0 0 15px;font-size:11.5px;line-height:1.55;color:var(--v558-sub);font-weight:600;}
#${ID} .v558-list li{margin:2px 0;word-break:keep-all;}
#${ID} .v558-list li b{color:var(--v558-ink);font-weight:900;}
#${ID} .v558-ul{margin:0;padding:0;list-style:none;font-size:12px;line-height:1.55;color:var(--v558-sub);font-weight:600;}
#${ID} .v558-ul li{position:relative;margin:0 0 7px;padding-left:12px;word-break:keep-all;}
#${ID} .v558-ul li:last-child{margin-bottom:0;}
#${ID} .v558-ul li::before{content:"";position:absolute;left:1px;top:6px;width:5px;height:5px;border-radius:50%;background:var(--v558-blue);}
#${ID} .v558-ul li b{color:var(--v558-ink);font-weight:900;}
#${ID} .v558-ul li strong{color:var(--v558-ink);font-weight:900;}
#${ID} .v558-plan{display:flex;gap:7px;align-items:flex-start;padding:7px 0;border-bottom:1px solid var(--v558-line);}
#${ID} .v558-plan:last-child{border-bottom:0;}
#${ID} .v558-plan .n{flex:0 0 34px;display:inline-flex;align-items:center;justify-content:center;height:22px;border-radius:7px;background:rgba(60,60,67,.07);color:var(--v558-sub);font-size:11px;font-weight:900;letter-spacing:-.02em;}
#${ID} .v558-plan.on .n{background:var(--v558-blue-bg);color:var(--v558-blue);}
#${ID} .v558-plan .b{flex:1 1 auto;min-width:0;font-size:11.5px;line-height:1.45;}
#${ID} .v558-plan .b b{display:block;font-size:12px;font-weight:900;color:var(--v558-ink);letter-spacing:-.02em;word-break:keep-all;}
#${ID} .v558-plan .b span{display:block;margin-top:1px;color:var(--v558-sub);font-weight:600;word-break:keep-all;}
#${ID} .v558-pdf{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:9px 0 0;}
#${ID} .v558-pdf button{display:flex;align-items:center;justify-content:center;gap:5px;min-height:42px;padding:6px 8px;border-radius:12px;border:1px solid var(--v558-line);background:var(--v558-tile);color:var(--v558-blue);font-family:inherit;font-size:11.5px;font-weight:900;letter-spacing:-.02em;line-height:1.3;cursor:pointer;word-break:keep-all;}
#${ID} .v558-pdf button:active{transform:scale(.98);}
#${ID} .v558-pdf button svg{flex:0 0 14px;width:14px;height:14px;margin:0;}
#${ID} .v558-src{margin:7px 0 0;font-size:10.5px;font-weight:600;color:var(--v558-dim);line-height:1.45;word-break:keep-all;}
@media (max-width:359px){#${ID} .v558-cell > b{font-size:18px;}#${ID} .v558-t{font-size:17px;}}
`;

  function injectCss() {
    if ($('sg5V558Css')) return;
    var st = D.createElement('style');
    st.id = 'sg5V558Css';
    st.textContent = CSS;
    (D.head || D.documentElement).appendChild(st);
  }

  /* ── 마크업 ─────────────────────────────────────────────────────────── */
  function upRows() {
    return UP.map(function (r) {
      return '<div class="v558-row' + (r.lead ? ' lead' : '') + (r.strong ? ' strong' : '') + '">' +
        '<div class="v558-row-b"><b>' + esc(r.k) + '</b>' + (r.note ? '<span>' + esc(r.note) + '</span>' : '') + '</div>' +
        '<div class="v558-row-a"><b' + (r.amt.charAt(0) === '+' ? ' class="up"' : '') + '>' + esc(r.amt) + '</b><span>' + esc(r.per) + '</span></div></div>';
    }).join('');
  }
  function downRows() {
    return DOWN.map(function (r) {
      return '<div class="v558-row' + (r.lead ? ' lead' : '') + (r.strong ? ' strong' : '') + '">' +
        '<div class="v558-row-b"><b>' + esc(r.k) + '</b>' + (r.note && r.note !== '—' ? '<span>' + esc(r.note) + '</span>' : '') + '</div>' +
        '<div class="v558-row-a"><b>' + esc(r.amt) + '</b><span>억원</span></div></div>';
    }).join('');
  }
  function planRows() {
    return PLANS.map(function (p) {
      return '<div class="v558-plan' + (p.on ? ' on' : '') + '"><span class="n">' + esc(p.n) + '</span>' +
        '<span class="b"><b>' + esc(p.t) + '</b><span>' + esc(p.d) + '</span></span></div>';
    }).join('');
  }

  var CAL_ICO = '<svg class="ic" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>';
  var WARN_ICO = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 10v4"/><path d="M12 17.2v.1"/></svg>';
  var PDF_ICO = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5"/></svg>';

  function cardHtml() {
    return '' +
      '<div class="v558-h"><span class="v558-k"><i aria-hidden="true"></i>공사비 공문 · 조합 공지</span><span class="v558-date">2026. 12. 17. 공문 · 12. 31. 공지</span></div>' +
      '<h3 class="v558-t">설계변경 공사비 — 시공사 제시 <b>1조 8,319억</b></h3>' +
      '<p class="v558-s">포스코이앤씨·GS건설 공문(12. 17.) · 서금사5구역 조합 공지(12. 31.) · 기존 1조 9,364억에서 <b>1,045억 원(5.40%)</b> 절감</p>' +

      '<div class="v558-kpi">' +
        '<div class="v558-cell"><span>연면적 (대안1)</span><b>215,328<small>평</small></b><em>▼21,102평 (8.93%↓)<br><span>기존 236,430평</span></em></div>' +
        '<div class="v558-cell"><span>총공사비 (대안1)</span><b>1조 8,319<small>억</small></b><em>▼1,045억 (5.40%↓)<br><span>기존 1조 9,364억</span></em></div>' +
      '</div>' +

      '<p class="v558-warn">' + WARN_ICO + '<span>시공사가 산출·제출한 금액으로, <b>조합과의 협의를 거쳐 확정된 공사비가 아닙니다.</b></span></p>' +

      '<button type="button" class="v558-next" data-v558-go="docTimeline" aria-label="다음 일정 — 2027년 1월 7일 이사회, 통합심의 추진의 건. 고시·공문 타임라인 열기">' +
        CAL_ICO + '<span><b>다음 일정 · 2027. 1. 7.(목) 이사회</b> — 대안1 토대 「통합심의 추진의 건」 상정·심의·의결 예정</span><span class="v558-chev" aria-hidden="true">›</span>' +
      '</button>' +

      '<div class="v558-acc" role="group" aria-label="공사비 공문·조합 공지 세부 표 — 눌러서 펼치기">' +

        '<div class="v558-it"><button type="button" class="v558-btn" data-v558-acc="p1" aria-expanded="false" aria-controls="v558p1"><b>증액 내역</b><em>1,166,619 → 1,936,363백만원 (+769,744)</em><i aria-hidden="true">▾</i></button>' +
          '<div class="v558-panel" id="v558p1" hidden>' +
            '<div class="v558-cap-h"><span>구분 · 주요 변경내용</span><span>금액(백만원) · 평단가(천원/평)</span></div>' +
            '<div role="table" aria-label="도급공사금액 증액 내역 — 사업시행인가고시 기준 요약 ver4">' + upRows() + '</div>' +
            '<p class="v558-sub">산출조건 (2026. 12. 17. 시공사 공문)</p>' +
            '<ul class="v558-list">' +
              '<li>계약방식 <b>도급제(분양불)</b> · <b>2024. 7. 29. 사업시행인가 설계도서 기준</b>, 2026년 12월 착공 기준</li>' +
              '<li>공사기간 <b>실착공일로부터 57개월</b></li>' +
              '<li>3BL 역타 설계도서 미제출 → <b>순타공법 기준</b> 산출 (추후 역타 적용 및 관련 도서 확정 시 공사비·공사기간 변동 가능)</li>' +
              '<li>사전 공사도급변경계약 협상·도급계약서 문구 수정이 선행되지 않은 상태에서 우선 제시하는 금액으로, 변경계약 협상 결과·설계도서 확정 등 여건 변동에 따라 변경될 수 있음</li>' +
            '</ul>' +
          '</div></div>' +

        '<div class="v558-it"><button type="button" class="v558-btn" data-v558-acc="p2" aria-expanded="false" aria-controls="v558p2"><b>절감 내역</b><em>대안설계(안) 9개 항목 · 계 1,045억원</em><i aria-hidden="true">▾</i></button>' +
          '<div class="v558-panel" id="v558p2" hidden>' +
            '<div class="v558-cap-h"><span>구분 · 비고</span><span>금액(억원)</span></div>' +
            '<div role="table" aria-label="대안설계(안) 공사비 절감 내역 — 2026년 12월 17일 시공사 공문">' + downRows() + '</div>' +
            '<p class="v558-sub">시공사 공문에 적힌 추가 검토사항</p>' +
            '<ul class="v558-list">' +
              '<li>조합원특별제공품목(주방가구·원목마루·전기 가전제품 등) 제외 시 <b>추가 절감 가능</b></li>' +
              '<li>외관특화(커튼월·AL Sheet) 적용범위 협의 후 <b>추가 절감 검토 가능</b></li>' +
              '<li>상가면적 추가 축소 필요</li>' +
              '<li>설계변경 확정 후 재견적 필요</li>' +
            '</ul>' +
          '</div></div>' +

        '<div class="v558-it"><button type="button" class="v558-btn" data-v558-acc="p3" aria-expanded="false" aria-controls="v558p3"><b>조합 공지 · 논의 경과</b><em>12. 24. 협력업체 회의 · 12. 29. 임원 간담회</em><i aria-hidden="true">▾</i></button>' +
          '<div class="v558-panel" id="v558p3" hidden>' +
            '<ul class="v558-ul">' +
              '<li><b>2026. 12. 17.</b> 시공사로부터 설계변경안에 대한 도급공사비 산출 결과 공문 수신</li>' +
              '<li>연면적 <b>236,430평 → 215,328평</b>(21,102평↓, 약 8.93%↓)이었으나, 시공사가 제시한 공사비 감액률은 <b>약 5.40%</b>에 그쳐 당초 기대에 미치지 못함</li>' +
              '<li><b>2026. 12. 24. 제17차 설계변경 협력업체 회의</b>(설계업체·정비업) — 시공사 제출 공사비에 <b>3블록 역타공법 적용 추가 공사비가 반영되지 않은 것</b>으로 파악, 세부 산출내역이 제출되지 않아 공사비·감액금액의 적정성 검증이 어려운 상황. 시공사는 ① 부동산 경기가 회복될 때까지 기다릴 필요가 있다 ② 2·3블록 주상복합을 공동주택으로 전환하는 방안을 지속 요구</li>' +
              '<li><b>2026. 12. 29. 임원 간담회</b> — 지하층·상가 면적 축소, 각종 특화설계 삭제 등 상당한 규모의 설계변경에도 시공사 제시 공사비 절감액이 당초 예상보다 현저히 낮다는 의견. 시공사에 <b>항목별 절감액·구체적 산출 근거 제출 공문 발송 예정</b></li>' +
              '<li>공사비 협의가 이뤄지지 않은 상황에서 통합심의를 추진하는 것에 대한 우려도 있었으나, 사업 지연에 따른 조합원 부담 최소화를 위해 <b>인허가 절차와 공사비 협상을 병행</b>하고 향후 <b>한국부동산원 공사비 검증</b> 등 적정성 확인 방안을 논의</li>' +
            '</ul>' +
          '</div></div>' +

        '<div class="v558-it"><button type="button" class="v558-btn" data-v558-acc="p4" aria-expanded="false" aria-controls="v558p4"><b>사업 추진 방안 3가지</b><em>제17차 협력업체 회의 비교·검토</em><i aria-hidden="true">▾</i></button>' +
          '<div class="v558-panel" id="v558p4" hidden>' +
            planRows() +
          '</div></div>' +

        '<div class="v558-it"><button type="button" class="v558-btn" data-v558-acc="p5" aria-expanded="false" aria-controls="v558p5"><b>향후 일정</b><em>2027. 1. 7.(목) 이사회</em><i aria-hidden="true">▾</i></button>' +
          '<div class="v558-panel" id="v558p5" hidden>' +
            '<ul class="v558-ul">' +
              '<li><b>2027. 1. 7.(목) 이사회</b> — 기존 설계변경안(대안1)을 토대로 한 <strong>「통합심의 추진의 건」 상정 → 심의·의결 예정</strong></li>' +
              '<li>의결 결과에 따라 시공사에 업무협조 요청, 설계업체·분야별 협력업체 협의, <b>소방성능위주설계 1차 심의</b> 등 통합심의에 필요한 선행 업무 추진</li>' +
              '<li><strong>통합심의 추진이 시공사 제시 공사비 수용을 의미하지는 않습니다.</strong> 인허가 절차와 별개로 시공사 제출 공사비의 적정성을 면밀히 검토하고, 추가 절감·조합원 부담 최소화 협상을 지속</li>' +
            '</ul>' +
          '</div></div>' +

      '</div>' +

      '<div class="v558-pdf">' +
        '<button type="button" data-v558-pdf="costcalc">' + PDF_ICO + '도급공사비 제출의 건 (2쪽 · 12.17)</button>' +
        '<button type="button" data-v558-pdf="costsummary">' + PDF_ICO + '도급공사금액 요약 ver4 (1쪽 · 12.17)</button>' +
      '</div>' +
      '<p class="v558-src">출처: 2026. 12. 17. 포스코이앤씨·GS건설 공문 「설계변경안에 대한 공사비 검토 내용 제출의 건」(2쪽) · 「도급공사금액(사업시행인가고시 기준) 요약 ver4」(1쪽) · 2026. 12. 31. 서금사5구역 조합 공지(#조합공지).</p>';
  }

  function buildCard() {
    if ($(ID)) return $(ID);
    var dt = $('docTimeline');
    var el = D.createElement('section');
    el.id = ID;
    el.setAttribute('aria-label', '공사비 공문 도착 — 설계변경 공사비 산출 결과와 향후 사업 추진 방향 요약');
    el.innerHTML = cardHtml();
    if (dt) dt.insertBefore(el, dt.firstChild);
    else {
      var top = $('sg5HomeTop');
      if (top) top.appendChild(el);
      else {
        var pane = $('pane-home');
        if (!pane) return null;
        pane.appendChild(el);
      }
    }
    bind(el);
    return el;
  }

  function bind(el) {
    if (el.__v558bind) return;
    el.__v558bind = 1;
    el.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var acc = t.closest('[data-v558-acc]');
      if (acc && el.contains(acc)) {
        var panel = $('v558' + acc.getAttribute('data-v558-acc'));
        var open = acc.getAttribute('aria-expanded') === 'true';
        acc.setAttribute('aria-expanded', open ? 'false' : 'true');
        if (panel) panel.hidden = open;
        return;
      }
      var pdf = t.closest('[data-v558-pdf]');
      if (pdf && el.contains(pdf)) {
        var key = pdf.getAttribute('data-v558-pdf');
        if (typeof W.openPdfModal === 'function') W.openPdfModal(key);
        return;
      }
      var go = t.closest('[data-v558-go]');
      if (go && el.contains(go)) {
        var id = go.getAttribute('data-v558-go');
        if (typeof W.sg5JumpTo === 'function') W.sg5JumpTo(id);
        return;
      }
    });
  }

  /* 상세 카드는 고시·공문 타임라인(#docTimeline) 맨 앞에 둔다. */
  function place() {
    var el = $(ID), dt = $('docTimeline');
    if (!el || !dt) return;
    if (dt.firstElementChild !== el) dt.insertBefore(el, dt.firstChild);
  }

  function tick() {
    injectCss();
    if (!$(ID)) buildCard();
    place();
  }

  function start() {
    tick();
    [0, 80, 220, 500, 1000, 1800, 2800, 4200, 6200, 8800].forEach(function (ms) { setTimeout(tick, ms); });
    var dt = $('docTimeline');
    if (dt && W.MutationObserver) {
      try {
        new W.MutationObserver(function () { if ($(ID) && dt.firstElementChild !== $(ID)) place(); }).observe(dt, { childList: true });
      } catch (e) {}
    }
    D.addEventListener('visibilitychange', function () { if (!D.hidden) tick(); });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
})();
