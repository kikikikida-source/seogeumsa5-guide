/* ═══════════════════════════════════════════════════════════════════════════
   v440 · 조합원 법정 정보공개 · 총회 의결 체크보드

   ─ 왜: 조합이 도시정비법 제124조에 따라 공개해야 하는 서류 9종과, 총회에서
     안건마다 다른 찬성 기준(과반·3분의 2·직접 출석 10%·20%)을 한 화면에서
     확인할 수 있어야 한다. 2026-12-17 사용자가 승인한 샘플
     (_checkboard_sample/sample.html)의 디자인·문구·조문·수치를 그대로 옮겼다.
   ─ 어디: `자료·투표` › 자료실(#archive) 패널 최상단, 고시·공문 타임라인 위.
     카드 안에 카드를 겹치지 않도록 이 코너의 껍데기는 투명하게 두고,
     안쪽 블록만 사이트의 옅은 카드색(--sky-card-3)으로 칠한다.
   ─ 실동작: [자료 보기] → openPdfModal(자료실 PDF 뷰어)
             [제보하기] → arcOpenUpload(자료 제보·업로드 창)
             [열람·복사 요청] → 청구 문구 클립보드 복사 + iOS 토스트
             [카톡으로 공유] → 1080×1400 PNG 미리보기 → 카톡/이미지 저장
             D-day → 2027. 1. 15.(4분기 공개목록 서면통지)까지 남은 일수 동적 계산
   ─ 법적 근거(국가법령정보센터 원문, 2026-12-17 확인):
     · 제124조 제1항 — 11개 호(제8호의2 포함) 서류를 작성·변경 후 15일 이내
       인터넷과 그 밖의 방법을 병행해 공개
     · 제124조 제2항 + 시행령 제94조 제2항 — 매 분기가 끝나는 달의 다음 달
       15일까지 공개목록·열람복사 방법·비용을 서면 통지
     · 제124조 제4항 — 열람·복사 요청은 15일 이내 응답
     · 제45조 제3항 — 일반 안건: 조합원 과반수 출석 + 출석 조합원 과반수 찬성
     · 제45조 제4항 — 사업시행계획·관리처분계획은 조합원 과반수, 정비사업비가
       100분의 10 이상 늘면 조합원 3분의 2 이상
     · 제45조 제5항 — 서면결의서는 정족수 산정 시 출석으로 간주
     · 제45조 제10항 + 시행령 제42조 제3항 — 직접 출석 10%/20%, 시공자 선정 과반
     · 제78조 제3항 — 정비사업비 10%↑ 또는 분담금 20%↑면 타당성 검증 요청
     · 제138조 제1항 제7호 / 제137조 제12호 — 미공개·거짓 공개 처벌
   ─ 조합원 수 2,301명은 사이트가 이미 쓰는 2026. 9. 30. 기준 값이다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v440cb) return;
  window.__sg5v440cb = 1;

  var D = document, W = window;
  function $(id) { return D.getElementById(id); }
  function safe(tag, fn) {
    try { return fn(); } catch (e) { if (W.console && console.warn) console.warn('[v440] ' + tag, e && e.message); }
  }

  /* ── 기준값 ─────────────────────────────────────────────────────────── */
  var MEMBERS = 2301;                 /* 2026. 9. 30. 기준 조합원 수 */
  var DDAY_MONTH = 0, DDAY_DAY = 15, DDAY_YEAR = 2027;   /* 4분기 공개목록 서면통지 기한 */

  var BADGE = {
    ok:   { cls: 'b-ok',   t: '원문 확인' },
    part: { cls: 'b-part', t: '일부 확인' },
    need: { cls: 'b-need', t: '제보 필요' },
    wait: { cls: 'b-wait', t: '작성 전' }
  };

  /* ── 9종 서류 ───────────────────────────────────────────────────────── */
  var ROWS = [
    {
      no: 1, t: '정관 · 추진위원회 운영규정',
      c: '제124조 제1항 제1호 · 변경 후 15일 이내', b: 'need',
      kv: [
        ['공개 기한', '정관 작성·변경 후 15일 이내'],
        ['왜 먼저', '총회 정족수·대리행사 요건이 정관에 더 엄격하게 정해져 있으면 <b>정관이 우선</b>합니다.'],
        ['확인할 것', '현행 정관 전문, 개정 이력, 부속 운영규정']
      ],
      note: '정관 원문이 없으면 아래 의결정족수 표도 <b>법정 기준</b>일 뿐입니다. 조합에 정관 열람·복사를 먼저 요청해 두세요.',
      acts: ['제보', '요청']
    },
    {
      no: 2, t: '용역업체 선정계약서',
      c: '제2호 · 설계·시공·철거·정비사업전문관리 · 15일 이내', b: 'need',
      kv: [
        ['공개 기한', '선정계약 체결·변경 후 15일 이내'],
        ['현재', '시공사(포스코이앤씨·GS건설) 선정은 끝났지만 <b>계약서 원문은 자료실에 없습니다.</b>'],
        ['확인할 것', '도급계약서·변경계약서, 설계·철거 용역계약서']
      ],
      note: '2026. 8. 설계변경안과 10. 28.·12. 17. 시공사 공사비 공문은 <b>계약 변경 전 단계</b> 문서입니다. 시공사 제시 금액(1,936,363백만원)은 조합과 확정된 공사비가 아니며, 최종 총공사비가 협의·확정되면 변경계약서가 새로 공개 대상이 됩니다.',
      acts: ['제보', '요청']
    },
    {
      no: 3, t: '총회 · 이사회 · 대의원회 의사록',
      c: '제124조 제1항 제3호 · 회의 후 15일 이내', b: 'part',
      kv: [
        ['공개 기한', '회의 종료 후 15일 이내'],
        ['자료실', '제86차 임원회의 회의록(2026. 11. 19., 7쪽) 수록'],
        ['빠진 것', '조합총회·대의원회 의사록, 속기록(제125조)']
      ],
      note: '임원회의 회의록에는 <b>공사비 견적 제출 지연</b>과 소송위임 착수금 지급 안건이 적혀 있습니다. 같은 결의가 총회·대의원회에서 어떻게 다뤄졌는지는 의사록으로만 확인됩니다.',
      acts: ['보기', '제보'], pdf: 'board86'
    },
    {
      no: 4, t: '사업시행계획서',
      c: '제124조 제1항 제4호 · 인가 후 15일 이내', b: 'ok',
      kv: [
        ['공개 기한', '인가·변경인가 후 15일 이내'],
        ['자료실', '사업시행계획인가 고시문(2024. 7. 29., 19쪽)<br />설계변경안(2026. 8., 28쪽)'],
        ['상태', '변경인가 전 검토 단계 — 인가되면 <b>변경 고시문</b>이 새 공개 대상']
      ],
      note: '지금 기준선은 2024년 인가 고시입니다. 설계변경안은 <b>확정 설계가 아니라 검토안</b>이라, 인가 전 수치를 확정값처럼 쓰지 않도록 표시해 두었습니다.',
      acts: ['보기'], pdf: 'gosi'
    },
    {
      no: 5, t: '관리처분계획서',
      c: '제124조 제1항 제5호 · 수립 후 15일 이내', b: 'wait',
      kv: [
        ['공개 기한', '수립·변경 후 15일 이내'],
        ['현재', '아직 수립 전 — 공개 의무가 발생하지 않은 상태'],
        ['먼저 볼 것', '공람 30일 전 공고(제78조 제1항), 조합원별 분담내역']
      ],
      note: '관리처분계획이 나오면 <b>정비사업비 10% 이상 증가</b> 여부에 따라 총회 찬성 기준이 3분의 2로 올라갑니다. 그때는 시장·군수등의 타당성 검증 대상인지도 함께 확인하세요.',
      acts: ['알림']
    },
    {
      no: 6, t: '정비사업 시행에 관한 공문서',
      c: '제124조 제1항 제6호 · 접수 후 15일 이내', b: 'part',
      kv: [
        ['공개 기한', '접수·발송 후 15일 이내'],
        ['자료실', '시공사 공문 3건 — 2026. 10. 28. 답변 공문 · 2026. 12. 17. 도급공사비 제출의 건(2쪽) · 도급공사금액 요약 ver4(1쪽)'],
        ['빠진 것', '조합 요청 공문(제2026-10-01호), 항목별 절감액·산출 근거 요청 공문']
      ],
      note: '2026. 12. 17. 공문에 사업시행인가 기준 총 도급공사비 <b>1,936,363백만원</b>과 대안설계(안) 절감 <b>1,045억 원</b>이 적혀 있습니다. 시공사 제출 금액으로 조합과 확정된 공사비는 아니며(2026. 12. 31. 조합 공지), 조합이 보낸 요청 공문과 협의 기록이 있어야 무엇을 요구했는지 비교할 수 있습니다.',
      acts: ['보기', '제보'], pdf: 'costcalc'
    },
    {
      no: 7, t: '회계감사보고서',
      c: '제124조 제1항 제7호 · 작성 후 15일 이내', b: 'need',
      kv: [
        ['공개 기한', '감사보고서 작성 후 15일 이내'],
        ['근거', '제112조 회계감사 · 제124조 제1항 제7호'],
        ['확인할 것', '연도별 감사보고서, 지적사항과 조치 결과']
      ],
      note: '감사보고서는 <b>자금 집행의 적정성</b>을 가장 압축해 보여 주는 문서입니다. 월별 자금내역(8호)과 함께 있어야 의미가 있습니다.',
      acts: ['제보', '요청']
    },
    {
      no: 8, t: '월별 자금 입금·출금 세부내역',
      c: '제124조 제1항 제8호·제8호의2 · 월별 15일 이내', b: 'need',
      kv: [
        ['공개 기한', '월별 마감 후 15일 이내'],
        ['함께', '자금차입 신고 사항(제111조의2 · 제8호의2)'],
        ['확인할 것', '계좌별 입출금, 이자·수수료, 차입금 조건']
      ],
      note: '이주비·공사비 대출이 늘어나는 구간이라 <b>이자와 차입 조건</b>이 분담금에 바로 영향을 줍니다. 월별 내역이 없으면 총회에서 숫자를 검증할 수 없습니다.',
      acts: ['제보', '요청']
    },
    {
      no: 9, t: '결산보고서',
      c: '제124조 제1항 제9호 · 승인 후 15일 이내', b: 'need',
      kv: [
        ['공개 기한', '결산 승인 후 15일 이내'],
        ['확인할 것', '세입·세출 결산, 예비비 사용, 이월금']
      ],
      note: '예산안(총회 의결)과 결산보고서를 나란히 놓으면 <b>계획과 집행의 차이</b>가 보입니다.',
      acts: ['제보', '요청']
    }
  ];

  /* ── 시행령이 더한 5종 ──────────────────────────────────────────────── */
  var DECREE = [
    ['분양공고·분양신청', '2025. 2. 통지 확인'],
    ['연간 자금운용 계획', '제보 필요'],
    ['월별 공사 진행', '제보 필요'],
    ['용역 세부 계약 변경', '제보 필요'],
    ['정비사업비 변경', '12. 17. 공문 · 12. 31. 공지 확인']
  ];

  /* ── 열람·복사 요청 문구 ────────────────────────────────────────────── */
  var LAW_TEXT = '[도시 및 주거환경정비법 제124조 제4항에 따른 열람·복사 요청]\n'
    + '요청인: (성명) / (동·호수) / 연락처\n'
    + '요청 대상: 1) 정관 및 추진위원회 운영규정 2) 용역업체 선정계약서 3) 조합총회·이사회·대의원회 의사록 4) 사업시행계획서 5) 관리처분계획서 6) 시행에 관한 공문서 7) 회계감사보고서 8) 월별 자금 입금·출금 세부내역 9) 결산보고서 10) 조합원 명부\n'
    + '요청 사유(사용 목적): 조합원으로서 정비사업 시행 관련 자료 확인\n'
    + '요청 방법: 열람 및 복사(전자문서 포함)\n'
    + '※ 도시정비법 제124조 제4항에 따라 15일 이내에 응해 주시기 바랍니다. 복사 비용은 실비 범위에서 부담하겠습니다(같은 조 제5항).';

  /* ═══════════════════════════════════════════════════════════════════════
     스타일
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* 카드 껍데기는 사이트 .section 기본값을 그대로 쓴다(자료실 화면의 첫 카드) */
    '#sg5LegalCheckboard{--cb-blue:#007AFF;--cb-blue-d:#0066CC;--cb-indigo:#5856D6;',
    '  --cb-card:var(--sky-card,#fff);--cb-soft:var(--sky-card-3,#EFF7FC);--cb-soft2:var(--sky-card-2,#F7FBFE);',
    '  --cb-line:var(--sky-line,#E6F0F8);--cb-line2:var(--sky-line-2,#EFF7FC);',
    '  --cb-ink:var(--sky-ink,#0F172A);--cb-ink2:var(--sky-ink-2,#475569);--cb-ink3:var(--sky-ink-3,#7C8CA1);',
    '  --cb-ok-bg:rgba(0,168,150,.12);--cb-ok-fg:#00706B;',
    '  --cb-part-bg:rgba(255,149,0,.14);--cb-part-fg:#8A5200;',
    '  --cb-need-bg:rgba(255,94,58,.12);--cb-need-fg:#B0341C;',
    '  --cb-wait-bg:rgba(120,120,128,.14);--cb-wait-fg:#54545A;',
    '  --cb-shadow:0 1px 2px rgba(10,31,68,.05);}',
    ':root[data-theme="dark"] #sg5LegalCheckboard{--cb-blue:#0A84FF;--cb-blue-d:#7DC0FF;--cb-indigo:#A9A7FF;',
    '  --cb-ok-bg:rgba(0,199,190,.16);--cb-ok-fg:#5FE3D9;',
    '  --cb-part-bg:rgba(255,159,10,.18);--cb-part-fg:#FFC069;',
    '  --cb-need-bg:rgba(255,69,58,.18);--cb-need-fg:#FF9A90;',
    '  --cb-wait-bg:rgba(235,235,245,.14);--cb-wait-fg:#C7CCD6;',
    '  --cb-shadow:0 1px 2px rgba(0,0,0,.4);}',

    /* 머리말 */
    '#sg5LegalCheckboard h2.cb-h2{font-family:var(--sans,sans-serif);font-size:1.24rem;font-weight:900;',
    '  line-height:1.32;letter-spacing:-.045em;color:var(--cb-ink);margin:0 0 7px;}',
    '#sg5LegalCheckboard .cb-desc{font-size:.79rem;line-height:1.62;color:var(--cb-ink2);font-weight:600;',
    '  margin:0 0 14px;word-break:keep-all;}',
    '#sg5LegalCheckboard .cb-desc b{color:var(--cb-ink);font-weight:800;}',

    /* 요약 히어로 */
    '#sg5LegalCheckboard .cb-hero{position:relative;overflow:hidden;border-radius:20px;padding:16px 15px 14px;',
    '  background:linear-gradient(140deg,#0066CC 0%,#2C5BC8 52%,#4A48BE 100%);color:#fff;',
    '  box-shadow:0 10px 26px rgba(0,88,214,.24);margin:0 0 12px;box-sizing:border-box;}',
    '#sg5LegalCheckboard .cb-hero::after{content:"";position:absolute;right:-46px;top:-60px;width:170px;height:170px;',
    '  border-radius:50%;background:rgba(255,255,255,.10);pointer-events:none;}',
    '#sg5LegalCheckboard .cb-hero-k{position:relative;display:inline-flex;align-items:center;height:24px;',
    '  padding:0 9px;border-radius:999px;background:rgba(0,0,0,.20);font-size:.63rem;font-weight:800;',
    '  letter-spacing:-.01em;color:#fff;}',
    '#sg5LegalCheckboard .cb-hero-t{position:relative;font-size:1.1rem;line-height:1.32;font-weight:900;',
    '  letter-spacing:-.045em;margin:9px 0 4px;color:#fff;}',
    '#sg5LegalCheckboard .cb-hero-s{position:relative;font-size:.73rem;line-height:1.5;font-weight:600;',
    '  color:#fff;margin:0 0 12px;word-break:keep-all;}',
    '#sg5LegalCheckboard .cb-hero-grid{position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;}',
    '#sg5LegalCheckboard .cb-hero-grid>div{background:rgba(0,0,0,.17);border-radius:12px;padding:8px 4px 7px;text-align:center;}',
    '#sg5LegalCheckboard .cb-hero-grid b{display:block;font-size:1.15rem;font-weight:900;line-height:1.1;',
    '  letter-spacing:-.05em;font-variant-numeric:tabular-nums;color:#fff;}',
    '#sg5LegalCheckboard .cb-hero-grid span{display:block;margin-top:3px;font-size:.62rem;font-weight:800;',
    '  color:rgba(255,255,255,.95);letter-spacing:-.02em;white-space:nowrap;}',
    '#sg5LegalCheckboard .cb-dday{position:relative;display:flex;align-items:center;gap:7px;margin-top:9px;',
    '  padding:9px 11px;border-radius:12px;background:rgba(0,0,0,.19);}',
    '#sg5LegalCheckboard .cb-dday b{font-size:.71rem;font-weight:900;letter-spacing:-.02em;color:#fff;}',
    '#sg5LegalCheckboard .cb-dday span{font-size:.65rem;font-weight:700;color:rgba(255,255,255,.96);letter-spacing:-.02em;}',
    '#sg5LegalCheckboard .cb-dday em{margin-left:auto;font-style:normal;font-size:.66rem;font-weight:900;',
    '  background:#fff;color:#0066CC;border-radius:999px;padding:3px 9px;white-space:nowrap;',
    '  font-variant-numeric:tabular-nums;}',
    ':root[data-theme="dark"] #sg5LegalCheckboard .cb-dday em{background:#EAF4FF;color:#0B4F9C;}',

    /* 2탭 세그먼트 */
    '#sg5LegalCheckboard .cb-seg{display:grid;grid-template-columns:1fr 1fr;gap:2px;background:var(--cb-soft);',
    '  border-radius:14px;padding:3px;margin:0 0 12px;}',
    '#sg5LegalCheckboard .cb-seg button{min-height:44px;border:0;border-radius:11px;background:transparent;',
    '  color:var(--cb-ink2);font-family:inherit;font-size:.79rem;font-weight:800;letter-spacing:-.025em;',
    '  padding:8px 6px;cursor:pointer;-webkit-tap-highlight-color:transparent;}',
    '#sg5LegalCheckboard .cb-seg button[aria-selected="true"]{background:var(--cb-card);color:var(--cb-ink);',
    '  box-shadow:0 1px 3px rgba(10,31,68,.12);}',

    /* 체크보드 행 */
    '#sg5LegalCheckboard .cb-board{border:1px solid var(--cb-line);border-radius:18px;background:var(--cb-card);',
    '  box-shadow:var(--cb-shadow);overflow:hidden;margin:0 0 12px;}',
    '#sg5LegalCheckboard .cb-rowwrap+.cb-rowwrap{border-top:1px solid var(--cb-line2);}',
    '#sg5LegalCheckboard .cb-row{display:flex;align-items:center;gap:10px;width:100%;border:0;background:transparent;',
    '  text-align:left;padding:13px 13px;min-height:64px;font-family:inherit;color:inherit;cursor:pointer;',
    '  -webkit-tap-highlight-color:transparent;}',
    '#sg5LegalCheckboard .cb-row:active{background:rgba(120,130,148,.07);}',
    '#sg5LegalCheckboard .cb-no{flex:0 0 26px;height:26px;border-radius:9px;background:var(--cb-soft);',
    '  color:var(--cb-ink3);font-size:.7rem;font-weight:900;display:grid;place-items:center;',
    '  font-variant-numeric:tabular-nums;}',
    '#sg5LegalCheckboard .cb-rowwrap.is-open .cb-no{background:var(--cb-blue);color:#fff;}',
    '#sg5LegalCheckboard .cb-row-m{flex:1 1 auto;min-width:0;}',
    '#sg5LegalCheckboard .cb-row-m b{display:block;font-size:.85rem;font-weight:800;letter-spacing:-.03em;',
    '  line-height:1.35;word-break:keep-all;color:var(--cb-ink);}',
    '#sg5LegalCheckboard .cb-row-m span{display:block;margin-top:2px;font-size:.69rem;font-weight:700;',
    '  color:var(--cb-ink3);letter-spacing:-.01em;}',
    '#sg5LegalCheckboard .cb-badge{flex:0 0 auto;font-size:.63rem;font-weight:900;letter-spacing:-.02em;',
    '  border-radius:999px;padding:4px 8px;white-space:nowrap;}',
    '#sg5LegalCheckboard .b-ok{background:var(--cb-ok-bg);color:var(--cb-ok-fg);}',
    '#sg5LegalCheckboard .b-part{background:var(--cb-part-bg);color:var(--cb-part-fg);}',
    '#sg5LegalCheckboard .b-need{background:var(--cb-need-bg);color:var(--cb-need-fg);}',
    '#sg5LegalCheckboard .b-wait{background:var(--cb-wait-bg);color:var(--cb-wait-fg);}',
    '#sg5LegalCheckboard .cb-chev{flex:0 0 15px;width:15px;height:15px;stroke:var(--cb-ink3);fill:none;',
    '  stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;',
    '  transition:transform .22s cubic-bezier(.32,.72,0,1);}',
    '#sg5LegalCheckboard .cb-rowwrap.is-open .cb-chev{transform:rotate(90deg);}',
    '#sg5LegalCheckboard .cb-detail{display:none;padding:0 13px 13px;}',
    '#sg5LegalCheckboard .cb-rowwrap.is-open .cb-detail{display:block;animation:cbDp .24s cubic-bezier(.32,.72,0,1);}',
    '@keyframes cbDp{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}',
    '#sg5LegalCheckboard .cb-box{background:var(--cb-soft2);border:1px solid var(--cb-line2);',
    '  border-radius:14px;padding:11px 12px;}',
    '#sg5LegalCheckboard .cb-kv{display:grid;grid-template-columns:64px 1fr;gap:6px 8px;margin:0;',
    '  font-size:.71rem;letter-spacing:-.01em;}',
    '#sg5LegalCheckboard .cb-kv dt{color:var(--cb-ink3);font-weight:800;}',
    '#sg5LegalCheckboard .cb-kv dd{margin:0;color:var(--cb-ink2);font-weight:700;line-height:1.5;word-break:keep-all;}',
    '#sg5LegalCheckboard .cb-kv dd b{color:var(--cb-ink);font-weight:800;}',
    '#sg5LegalCheckboard .cb-note{margin:9px 0 0;font-size:.71rem;line-height:1.58;color:var(--cb-ink2);',
    '  font-weight:600;word-break:keep-all;}',
    '#sg5LegalCheckboard .cb-note b{color:var(--cb-ink);font-weight:800;}',
    '#sg5LegalCheckboard .cb-acts{display:flex;gap:7px;margin-top:10px;}',
    '#sg5LegalCheckboard .cb-btn{flex:1 1 0;min-height:44px;border-radius:12px;border:1.5px solid var(--cb-line);',
    '  background:var(--cb-card);color:var(--cb-ink);font-family:inherit;font-size:.75rem;font-weight:800;',
    '  letter-spacing:-.02em;display:flex;align-items:center;justify-content:center;gap:5px;cursor:pointer;',
    '  -webkit-tap-highlight-color:transparent;box-sizing:border-box;}',
    '#sg5LegalCheckboard .cb-btn svg{width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:2;',
    '  stroke-linecap:round;stroke-linejoin:round;}',
    '#sg5LegalCheckboard .cb-btn.pri{background:var(--cb-blue);border-color:var(--cb-blue);color:#fff;',
    '  box-shadow:0 4px 12px rgba(0,122,255,.22);}',
    ':root[data-theme="dark"] #sg5LegalCheckboard .cb-btn.pri{color:#08131F;}',
    '#sg5LegalCheckboard .cb-btn:active{transform:scale(.99);}',

    /* 옅은 카드(시행령·의결 가이드) */
    '#sg5LegalCheckboard .cb-card{background:var(--cb-soft2);border:1px solid var(--cb-line);border-radius:18px;',
    '  padding:14px 13px;margin:0 0 12px;box-sizing:border-box;}',
    '#sg5LegalCheckboard .cb-card-h{display:flex;align-items:center;gap:7px;font-size:.86rem;font-weight:900;',
    '  letter-spacing:-.03em;margin:0 0 3px;color:var(--cb-ink);}',
    '#sg5LegalCheckboard .cb-card-h svg{width:17px;height:17px;flex:0 0 17px;stroke:currentColor;fill:none;',
    '  stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}',
    '#sg5LegalCheckboard .cb-card-sub{font-size:.69rem;color:var(--cb-ink3);font-weight:700;margin:0 0 11px;',
    '  letter-spacing:-.01em;}',
    '#sg5LegalCheckboard .cb-mini{display:grid;gap:6px;margin:0;padding:0;list-style:none;}',
    '#sg5LegalCheckboard .cb-mini li{display:flex;gap:7px;align-items:flex-start;font-size:.7rem;font-weight:700;',
    '  color:var(--cb-ink2);letter-spacing:-.01em;word-break:keep-all;line-height:1.5;}',
    '#sg5LegalCheckboard .cb-mini li i{flex:0 0 auto;width:4px;height:4px;border-radius:50%;background:var(--cb-ink3);',
    '  margin-top:7px;}',
    '#sg5LegalCheckboard .cb-mini li b{color:var(--cb-ink);font-weight:800;}',

    /* 안내 박스 */
    '#sg5LegalCheckboard .cb-foot{background:var(--cb-soft);border-radius:18px;padding:13px 13px;margin:0 0 12px;}',
    '#sg5LegalCheckboard .cb-foot p{margin:0 0 9px;font-size:.7rem;line-height:1.6;color:var(--cb-ink2);',
    '  font-weight:600;word-break:keep-all;}',
    '#sg5LegalCheckboard .cb-foot p:last-child{margin-bottom:0;}',
    '#sg5LegalCheckboard .cb-foot p b{color:var(--cb-ink);font-weight:800;}',

    /* 의결 가이드 — 게이지 */
    '#sg5LegalCheckboard .cb-base{display:flex;align-items:center;gap:6px;font-size:.68rem;font-weight:800;',
    '  color:var(--cb-ink3);margin:0 0 10px;letter-spacing:-.01em;}',
    '#sg5LegalCheckboard .cb-base em{font-style:normal;margin-left:auto;background:var(--cb-card);',
    '  border:1px solid var(--cb-line);border-radius:999px;padding:3px 8px;font-variant-numeric:tabular-nums;}',
    '#sg5LegalCheckboard .cb-gauge{margin-bottom:13px;}',
    '#sg5LegalCheckboard .cb-gauge:last-child{margin-bottom:0;}',
    '#sg5LegalCheckboard .cb-g-h{display:flex;align-items:baseline;gap:6px;margin-bottom:5px;}',
    '#sg5LegalCheckboard .cb-g-h b{font-size:.76rem;font-weight:900;letter-spacing:-.03em;color:var(--cb-ink);}',
    '#sg5LegalCheckboard .cb-g-h span{font-size:.64rem;font-weight:700;color:var(--cb-ink3);}',
    '#sg5LegalCheckboard .cb-g-h em{margin-left:auto;font-style:normal;font-size:.78rem;font-weight:900;',
    '  font-variant-numeric:tabular-nums;letter-spacing:-.03em;color:var(--cb-ink);}',
    '#sg5LegalCheckboard .cb-g-track{position:relative;height:12px;border-radius:999px;background:var(--cb-card);',
    '  border:1px solid var(--cb-line2);overflow:hidden;}',
    '#sg5LegalCheckboard .cb-g-fill{position:absolute;left:0;top:0;bottom:0;border-radius:999px;',
    '  background:linear-gradient(90deg,#0A84FF,#007AFF);}',
    '#sg5LegalCheckboard .cb-g-fill.orange{background:linear-gradient(90deg,#FF9500,#FF6B00);}',
    '#sg5LegalCheckboard .cb-g-track.empty{display:grid;place-items:center;height:26px;background:transparent;',
    '  border:1.5px dashed var(--cb-line);border-radius:999px;}',
    '#sg5LegalCheckboard .cb-g-track.empty span{font-size:.63rem;font-weight:800;color:var(--cb-ink3);letter-spacing:-.01em;}',
    '#sg5LegalCheckboard .cb-g-note{display:flex;gap:5px;font-size:.63rem;font-weight:700;color:var(--cb-ink3);',
    '  margin-top:4px;letter-spacing:-.01em;line-height:1.45;}',
    '#sg5LegalCheckboard .cb-g-note b{color:var(--cb-ink2);font-weight:800;}',

    /* 의결 가이드 — 출석 요건 칩 */
    '#sg5LegalCheckboard .cb-chips{display:grid;gap:7px;}',
    '#sg5LegalCheckboard .cb-chip{display:flex;align-items:center;gap:9px;background:var(--cb-card);',
    '  border:1px solid var(--cb-line2);border-radius:13px;padding:10px 11px;}',
    '#sg5LegalCheckboard .cb-chip .cb-cr{flex:1 1 auto;min-width:0;}',
    '#sg5LegalCheckboard .cb-chip b{display:block;font-size:.76rem;font-weight:800;letter-spacing:-.02em;color:var(--cb-ink);}',
    '#sg5LegalCheckboard .cb-chip span{display:block;margin-top:1px;font-size:.63rem;font-weight:700;color:var(--cb-ink3);}',
    '#sg5LegalCheckboard .cb-chip em{flex:0 0 auto;font-style:normal;font-size:.79rem;font-weight:900;',
    '  font-variant-numeric:tabular-nums;color:var(--cb-blue-d);letter-spacing:-.03em;}',
    '#sg5LegalCheckboard .cb-chip em.dark{color:var(--cb-ink);}',
    '#sg5LegalCheckboard .cb-warn{margin-top:11px;border-radius:13px;padding:10px 11px;background:var(--cb-part-bg);',
    '  color:var(--cb-part-fg);font-size:.7rem;font-weight:800;line-height:1.5;letter-spacing:-.01em;word-break:keep-all;}',
    '#sg5LegalCheckboard .cb-warn b{font-weight:900;}',
    '#sg5LegalCheckboard .cb-warn.blue{background:rgba(0,122,255,.09);color:var(--cb-blue-d);}',
    ':root[data-theme="dark"] #sg5LegalCheckboard .cb-warn.blue{background:rgba(10,132,255,.16);color:#A9D2FF;}',

    /* 3대 주의 */
    '#sg5LegalCheckboard .cb-check{display:grid;gap:10px;}',
    '#sg5LegalCheckboard .cb-ck{display:flex;gap:9px;align-items:flex-start;}',
    '#sg5LegalCheckboard .cb-ck-n{flex:0 0 22px;height:22px;border-radius:7px;background:var(--cb-blue);color:#fff;',
    '  font-size:.66rem;font-weight:900;display:grid;place-items:center;margin-top:1px;}',
    ':root[data-theme="dark"] #sg5LegalCheckboard .cb-ck-n{color:#08131F;}',
    '#sg5LegalCheckboard .cb-ck-b{flex:1 1 auto;min-width:0;}',
    '#sg5LegalCheckboard .cb-ck-b b{display:block;font-size:.76rem;font-weight:900;letter-spacing:-.03em;line-height:1.4;',
    '  color:var(--cb-ink);}',
    '#sg5LegalCheckboard .cb-ck-b p{margin:2px 0 0;font-size:.7rem;line-height:1.58;color:var(--cb-ink2);',
    '  font-weight:600;word-break:keep-all;}',
    '#sg5LegalCheckboard .cb-ck-b p b{display:inline;font-size:inherit;color:var(--cb-ink);font-weight:800;}',

    /* 3줄 포인트 */
    '#sg5LegalCheckboard .cb-points{display:grid;gap:10px;}',
    '#sg5LegalCheckboard .cb-pt{display:flex;gap:9px;align-items:flex-start;}',
    '#sg5LegalCheckboard .cb-pt-n{flex:0 0 20px;height:20px;border-radius:50%;background:rgba(88,86,214,.16);',
    '  color:var(--cb-indigo);font-size:.62rem;font-weight:900;display:grid;place-items:center;margin-top:2px;',
    '  font-variant-numeric:tabular-nums;}',
    '#sg5LegalCheckboard .cb-pt p{margin:0;font-size:.76rem;line-height:1.58;font-weight:700;color:var(--cb-ink2);',
    '  letter-spacing:-.02em;word-break:keep-all;}',
    '#sg5LegalCheckboard .cb-pt p b{color:var(--cb-ink);font-weight:900;}',
    '#sg5LegalCheckboard .cb-pt p em{font-style:normal;color:var(--cb-blue-d);font-weight:900;}',

    /* 근거 */
    '#sg5LegalCheckboard .cb-law{font-size:.66rem;line-height:1.65;color:var(--cb-ink3);font-weight:600;',
    '  letter-spacing:-.01em;margin:0 0 14px;word-break:keep-all;}',
    '#sg5LegalCheckboard .cb-law b{color:var(--cb-ink2);font-weight:800;}',

    /* 공유 */
    '#sg5LegalCheckboard .cb-share{display:grid;gap:8px;margin-top:4px;}',
    '#sg5LegalCheckboard .cb-kk{display:flex;align-items:center;justify-content:center;gap:7px;min-height:52px;',
    '  border:0;border-radius:14px;background:#FEE500;color:#191919;font-family:inherit;font-size:.91rem;',
    '  font-weight:800;letter-spacing:-.02em;box-shadow:0 6px 16px rgba(254,229,0,.30);cursor:pointer;',
    '  -webkit-tap-highlight-color:transparent;text-decoration:none;box-sizing:border-box;}',
    '#sg5LegalCheckboard .cb-kk svg{width:20px;height:20px;fill:#191919;}',
    '#sg5LegalCheckboard .cb-kk2{display:flex;align-items:center;justify-content:center;gap:6px;min-height:46px;',
    '  border:1.5px solid var(--cb-line);border-radius:14px;background:var(--cb-card);color:var(--cb-ink);',
    '  font-family:inherit;font-size:.79rem;font-weight:800;cursor:pointer;-webkit-tap-highlight-color:transparent;',
    '  box-sizing:border-box;}',
    '#sg5LegalCheckboard .cb-msg{min-height:16px;margin:0;font-size:.69rem;font-weight:700;color:var(--cb-ok-fg);',
    '  text-align:center;line-height:1.4;}',
    '@media (prefers-reduced-motion:reduce){#sg5LegalCheckboard *{animation:none!important;transition:none!important;}}',
    '@media (max-width:359px){#sg5LegalCheckboard .cb-hero-grid{grid-template-columns:repeat(2,1fr);}}'
  ].join('\n');

  function style() {
    var st = $('sg5V440CbCss');
    if (!st) {
      st = D.createElement('style');
      st.id = 'sg5V440CbCss';
      (D.head || D.documentElement).appendChild(st);
    }
    st.textContent = CSS;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     마크업
     ═══════════════════════════════════════════════════════════════════════ */
  function ic(id, cls) {
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" aria-hidden="true" focusable="false"><use href="#' + id + '"></use></svg>';
  }
  function n(n) { return Math.round(n).toLocaleString('ko-KR'); }

  function counts() {
    var c = { rows: ROWS.length, ok: 0, part: 0, need: 0, wait: 0 };
    ROWS.forEach(function (r) { c[r.b] = (c[r.b] || 0) + 1; });
    return c;
  }

  /* D-day — 한국 시간 기준 날짜만 비교한다 */
  function seoulToday() {
    var now = new Date();
    var kst = new Date(now.getTime() + (now.getTimezoneOffset() * 60000) + (9 * 3600000));
    return new Date(kst.getFullYear(), kst.getMonth(), kst.getDate());
  }
  function dday() {
    var today = seoulToday();
    var due = new Date(DDAY_YEAR, DDAY_MONTH, DDAY_DAY);
    return Math.round((due - today) / 86400000);
  }
  function ddayText() {
    var d = dday();
    if (d > 0) return 'D-' + d;
    if (d === 0) return 'D-DAY';
    return 'D+' + Math.abs(d);
  }

  function rowsHtml() {
    return ROWS.map(function (r) {
      var bg = BADGE[r.b];
      var acts = r.acts.map(function (a, i) {
        var pri = (a === '제보' || a === '보기') && i === 0;
        var label = a === '보기' ? '자료 보기' : (a === '제보' ? '제보하기' : (a === '요청' ? '열람·복사 요청' : '공개되면 알림 받기'));
        return '<button class="cb-btn' + (pri ? ' pri' : '') + '" type="button" data-act="' + a + '">' + label + '</button>';
      }).join('');
      var kv = r.kv.map(function (p) {
        return '<dt>' + p[0] + '</dt><dd>' + p[1] + '</dd>';
      }).join('');
      return '<div class="cb-rowwrap" data-no="' + r.no + '">'
        + '<button class="cb-row" type="button" aria-expanded="false" aria-controls="cbD' + r.no + '">'
        + '<span class="cb-no">' + r.no + '</span>'
        + '<span class="cb-row-m"><b>' + r.t + '</b><span>' + r.c + '</span></span>'
        + '<span class="cb-badge ' + bg.cls + '">' + bg.t + '</span>'
        + '<svg class="cb-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>'
        + '</button>'
        + '<div class="cb-detail" id="cbD' + r.no + '">'
        + '<div class="cb-box"><dl class="cb-kv">' + kv + '</dl>'
        + '<p class="cb-note">' + r.note + '</p></div>'
        + '<div class="cb-acts">' + acts + '</div>'
        + '</div></div>';
    }).join('');
  }

  function sectionHtml() {
    var c = counts();
    return '<span class="section-kicker">' + ic('i-shield-check') + '법정 정보공개 · 총회 의결</span>'
      + '<h2 class="cb-h2" id="cbTitle">조합이 공개해야 할 서류, 지금 어디까지 있나</h2>'
      + '<p class="cb-desc">도시정비법 제124조는 정관·계약서·의사록·자금내역까지 <b>작성·변경 후 15일 이내</b> 공개하도록 정합니다. '
      + '우리 자료실에 원문이 있는지, 조합에 요청할 자료가 무엇인지 한 화면에서 봅니다.</p>'

      /* 요약 */
      + '<div class="cb-hero">'
      + '<span class="cb-hero-k">도시정비법 제124조 · 시행령 제94조</span>'
      + '<p class="cb-hero-t">법정 공개 서류 ' + c.rows + '종 점검</p>'
      + '<p class="cb-hero-s">작성·변경 후 15일 이내, 인터넷과 서면을 함께 공개해야 합니다(제124조 제1항).</p>'
      + '<div class="cb-hero-grid">'
      + '<div><b id="cbCntOk">' + c.ok + '</b><span>원문 확인</span></div>'
      + '<div><b id="cbCntPart">' + c.part + '</b><span>일부 확인</span></div>'
      + '<div><b id="cbCntNeed">' + c.need + '</b><span>제보 필요</span></div>'
      + '<div><b id="cbCntWait">' + c.wait + '</b><span>작성 전</span></div>'
      + '</div>'
      + '<div class="cb-dday"><b>4분기 공개목록 서면통지</b><span>2027. 1. 15.까지</span><em id="cbDday">' + ddayText() + '</em></div>'
      + '</div>'

      /* 2탭 */
      + '<div class="cb-seg" role="tablist" aria-label="체크보드 보기">'
      + '<button type="button" role="tab" id="cbTabA" aria-selected="true" aria-controls="cbPaneA">법정 공개 서류</button>'
      + '<button type="button" role="tab" id="cbTabB" aria-selected="false" aria-controls="cbPaneB">총회 의결 가이드</button>'
      + '</div>'

      /* 탭1 */
      + '<div id="cbPaneA" role="tabpanel" aria-labelledby="cbTabA">'
      + '<div class="cb-board" id="cbBoard">' + rowsHtml() + '</div>'

      + '<div class="cb-card">'
      + '<h3 class="cb-card-h">' + ic('i-folder') + '시행령이 더한 5종</h3>'
      + '<p class="cb-card-sub">제124조 제1항 제11호 → 시행령 제94조 제1항</p>'
      + '<ul class="cb-mini">' + DECREE.map(function (d) {
        return '<li><i></i><span><b>' + d[0] + '</b> — ' + d[1] + '</span></li>';
      }).join('') + '</ul>'
      + '</div>'

      + '<div class="cb-foot">'
      + '<p><b>이 표가 보여 주는 것</b> — 우리 페이지 자료실에 원문이 있는지입니다. 조합이 법정 15일 안에 인터넷으로 공개했는지는 조합 홈페이지와 정보공개 청구로 따로 확인해야 합니다.</p>'
      + '<p><b>공개하지 않으면</b> 1년 이하 징역 또는 1천만원 이하 벌금(제138조 제1항 제7호) 대상입니다. 거짓으로 공개하면 2년 이하 징역 또는 2천만원 이하 벌금(제137조 제12호)입니다.</p>'
      + '</div>'
      + '</div>'

      /* 탭2 */
      + '<div id="cbPaneB" role="tabpanel" aria-labelledby="cbTabB" hidden>'

      + '<div class="cb-card">'
      + '<h3 class="cb-card-h">' + ic('i-vote') + '찬성 기준 — 안건마다 다릅니다</h3>'
      + '<p class="cb-card-sub">조합원 ' + n(MEMBERS) + '명 기준(2026. 9. 30.) · 실제 인원은 조합 명부로 확인</p>'
      + '<div class="cb-base">막대 길이 = 조합원 전체 대비 비율<em>' + n(MEMBERS) + '명</em></div>'

      + '<div class="cb-gauge">'
      + '<div class="cb-g-h"><b>사업시행계획·관리처분계획</b><span>제45조 제4항 본문</span><em>' + n(MEMBERS / 2) + '명</em></div>'
      + '<div class="cb-g-track"><span class="cb-g-fill" style="width:50%"></span></div>'
      + '<div class="cb-g-note">조합원 과반수 찬성 · 직접 출석 20% 이상</div>'
      + '</div>'

      + '<div class="cb-gauge">'
      + '<div class="cb-g-h"><b>정비사업비 10% 이상 증가</b><span>제45조 제4항 단서</span><em>' + n(Math.ceil(MEMBERS * 2 / 3)) + '명</em></div>'
      + '<div class="cb-g-track"><span class="cb-g-fill orange" style="width:66.67%"></span></div>'
      + '<div class="cb-g-note">조합원 3분의 2 이상 찬성 · 생산자물가 상승분·손실보상액은 제외</div>'
      + '</div>'

      + '<div class="cb-gauge">'
      + '<div class="cb-g-h"><b>일반 안건</b><span>제45조 제3항</span><em>출석자 기준</em></div>'
      + '<div class="cb-g-track empty"><span>출석 인원에 따라 달라짐</span></div>'
      + '<div class="cb-g-note">조합원 과반수 출석 + 출석 조합원 과반수 찬성 · 정관이 다르면 정관 우선</div>'
      + '</div>'
      + '</div>'

      + '<div class="cb-card">'
      + '<h3 class="cb-card-h">' + ic('i-user') + '직접 출석 요건</h3>'
      + '<p class="cb-card-sub">서면결의서는 ‘출석’으로만 계산됩니다(제45조 제5항)</p>'
      + '<div class="cb-chips">'
      + '<div class="cb-chip"><div class="cb-cr"><b>일반 총회</b><span>조합원의 10% 이상</span></div><em>' + n(Math.ceil(MEMBERS * 0.1)) + '명</em></div>'
      + '<div class="cb-chip"><div class="cb-cr"><b>사업시행·관리처분·정비사업비</b><span>조합원의 20% 이상</span></div><em>' + n(Math.ceil(MEMBERS * 0.2)) + '명</em></div>'
      + '<div class="cb-chip"><div class="cb-cr"><b>시공자 선정</b><span>과반 직접 출석 · 서면 불인정</span></div><em class="dark">' + n(MEMBERS / 2) + '명</em></div>'
      + '</div>'
      + '<div class="cb-warn"><b>시공자 선정 총회는 서면결의서로 채울 수 없습니다.</b> 서면으로 낸 분은 철회하고 직접 나와야 직접 출석으로 인정됩니다.</div>'
      + '</div>'

      + '<div class="cb-card">'
      + '<h3 class="cb-card-h">' + ic('i-check-circle') + '서면결의서 · 대리행사 3대 주의</h3>'
      + '<p class="cb-card-sub">정관·공고문과 함께 확인하세요</p>'
      + '<div class="cb-check">'
      + '<div class="cb-ck"><span class="cb-ck-n">1</span><div class="cb-ck-b"><b>서면은 ‘출석’일 뿐, 직접 출석은 따로</b>'
      + '<p>정족수를 셀 때 출석으로 보지만(제5항), 직접 출석 요건(10%·20%)은 별도로 채워야 합니다. 시공자 선정은 과반 직접 출석입니다.</p></div></div>'
      + '<div class="cb-ck"><span class="cb-ck-n">2</span><div class="cb-ck-b"><b>철회는 총회 전에 서면으로, 접수증까지</b>'
      + '<p>철회 의사를 적은 서면을 내고 <b>접수일·담당자</b>를 남깁니다. 현장에서 직접 출석하면 서면보다 현장 의결이 우선하는 것으로 정관에 두는 경우가 많으니 <b>우리 정관 조항</b>을 확인하세요.</p></div></div>'
      + '<div class="cb-ck"><span class="cb-ck-n">3</span><div class="cb-ck-b"><b>대리인은 법이 정한 세 경우만</b>'
      + '<p>권한을 행사할 수 없을 때 배우자·직계존비속·형제자매 중 성년자, 해외 거주 조합원, 법인 토지등소유자가 지정한 경우입니다. 위임장·인감 등 <b>정관이 정한 서류</b>를 갖춰야 합니다.</p></div></div>'
      + '</div>'
      + '<div class="cb-warn blue"><b>전자적 의결(2025. 6. 4. 시행)과 온라인총회(2025. 12. 4. 시행)가 이미 시행 중입니다.</b> 요건을 갖춘 전자의결·온라인총회 참석은 직접 출석으로 봅니다(제45조 제6항·제8항·제10항, 제44조의2 제2항).</div>'
      + '</div>'

      + '<div class="cb-card">'
      + '<h3 class="cb-card-h">' + ic('i-calendar') + '2027년 3월 조합장 선거 · 관리처분 총회</h3>'
      + '<p class="cb-card-sub">지금 챙겨 둘 세 가지</p>'
      + '<div class="cb-points">'
      + '<div class="cb-pt"><span class="cb-pt-n">1</span><p><b>선거 전에 정관·선거 규정부터.</b> 임원 선임은 총회 의결사항(제45조 제1항 제7호)이고, 선거인명부·후보 등록·개표 방식은 정관과 선거관리규정을 따릅니다. <em>정관 원문이 1순위 자료</em>인 이유입니다.</p></div>'
      + '<div class="cb-pt"><span class="cb-pt-n">2</span><p><b>관리처분 총회는 과반 찬성 + 직접 출석 20%.</b> 정비사업비가 10% 이상 늘면 <em>3분의 2(' + n(Math.ceil(MEMBERS * 2 / 3)) + '명)</em>로 올라갑니다. 안건 책자에서 사업비 증감 근거부터 확인하세요.</p></div>'
      + '<div class="cb-pt"><span class="cb-pt-n">3</span><p><b>분기 통지(1·4·7·10월 15일)와 열람·복사 요청을 기록으로.</b> 요청은 15일 안에 받아야 하고(제124조 제4항), 응하지 않으면 처벌 대상입니다. 요청일·접수증을 남겨 두면 총회에서 근거가 됩니다.</p></div>'
      + '</div>'
      + '</div>'

      + '<div class="cb-foot">'
      + '<p><b>타당성 검증은 별도 기준입니다</b> — 정비사업비 10% 이상 또는 조합원 분담금 20% 이상 늘면 시장·군수등이 공공기관에 타당성 검증을 요청해야 합니다(제78조 제3항). 조합원 5분의 1 이상이 인가 신청 후 15일 안에 요청할 수도 있습니다.</p>'
      + '<p><b>숫자의 기준</b> — 조합원 ' + n(MEMBERS) + '명은 우리 페이지가 쓰는 2026. 9. 30. 기준입니다. 실제 정족수는 조합 명부와 정관으로 다시 계산해야 합니다.</p>'
      + '</div>'
      + '</div>'

      /* 근거 */
      + '<p class="cb-law">근거 · <b>도시 및 주거환경정비법</b>(2026. 7. 1. 시행, 법률 제21447호) 제45조·제124조·제125조·제137조 제12호·제138조 제1항 제7호·제78조 제3항, '
      + '<b>같은 법 시행령</b> 제94조·제42조 제3항. 전자의결은 법률 제20549호로 신설되어 2025. 6. 4.부터, 온라인총회는 2025. 12. 4.부터 시행 중입니다. '
      + '조문은 국가법령정보센터 원문으로 2026. 12. 17. 확인했습니다. 정관이 더 엄격하면 정관이 우선합니다.</p>'

      /* 공유 */
      + '<div class="cb-share">'
      + '<button class="cb-kk" type="button" id="cbKk">' + ic('i-kakao') + '카톡으로 공유</button>'
      + '<button class="cb-kk2" type="button" id="cbCopyBtn">열람·복사 요청 문구 복사</button>'
      + '<p class="cb-msg" id="cbMsg" role="status" aria-live="polite"></p>'
      + '</div>';
  }

  /* ═══════════════════════════════════════════════════════════════════════
     배치 — 자료실 화면(#docs-archive)의 첫 카드. 자료실(#archive) 카드 바로 위.
     · 자료실 카드 안에 넣으면 카드 안에 카드가 되고, 사이트 목차(v256Toc)는
       하위 화면의 '직접 자식 section'만 읽으므로 목차에도 잡히지 않는다.
     · 그래서 같은 화면의 첫 섹션으로 둔다 — 자료실에 들어오면 이 코너가 먼저 보이고,
       목차·검색·딥링크(#sg5LegalCheckboard)도 그대로 붙는다.
     ═══════════════════════════════════════════════════════════════════════ */
  function place(sec) {
    var arc = $('archive');
    if (arc && arc.parentNode) {
      /* 자료실 카드 바로 위 = 자료실 화면 첫 카드 */
      if (arc.previousElementSibling !== sec) {
        if (sec.parentNode) sec.parentNode.removeChild(sec);
        arc.parentNode.insertBefore(sec, arc);
      }
      return;
    }
    var pane = $('docs-archive') || $('pane-docs');
    if (pane && sec.parentNode !== pane) pane.appendChild(sec);
  }

  function build() {
    var sec = $('sg5LegalCheckboard');
    if (!sec) {
      sec = D.createElement('section');
      sec.id = 'sg5LegalCheckboard';
      sec.className = 'section';
      sec.setAttribute('data-group', 'info');
      sec.setAttribute('data-sg5-numskip', '1');
      /* v246 의 '탭 첫 카드 축소·페이드' 대상에서 빠진다 — 긴 카드가 0.96 으로 줄면
         아래 자료실 카드와의 사이가 70px 가량 떠 보인다. 히어로 연출은 원래대로
         첫 섹션인 자료실 카드가 맡는다. */
      sec.setAttribute('data-a246-nohero', '1');
      sec.setAttribute('aria-labelledby', 'cbTitle');
      sec.innerHTML = sectionHtml();
      sec.__cbBuilt = 0;
    }
    place(sec);
    if (!sec.__cbBuilt) {
      sec.__cbBuilt = 1;
      bind(sec);
    }
    paint();
    return sec;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     동작
     ═══════════════════════════════════════════════════════════════════════ */
  function toast(msg) {
    if (typeof W.v200Toast === 'function') {
      try { W.v200Toast(msg); return; } catch (e) {}
    }
    var el = $('cbMsg');
    if (el) {
      el.textContent = msg;
      setTimeout(function () { if (el.textContent === msg) el.textContent = ''; }, 4000);
    }
  }

  function paint() {
    var c = counts();
    var map = { cbCntOk: c.ok, cbCntPart: c.part, cbCntNeed: c.need, cbCntWait: c.wait };
    Object.keys(map).forEach(function (id) {
      var el = $(id);
      if (el) el.textContent = String(map[id]);
    });
    var dd = $('cbDday');
    if (dd) dd.textContent = ddayText();
  }

  function pickTab(a) {
    var ta = $('cbTabA'), tb = $('cbTabB'), pa = $('cbPaneA'), pb = $('cbPaneB');
    if (!ta || !tb || !pa || !pb) return;
    var isA = a === 'A';
    ta.setAttribute('aria-selected', isA ? 'true' : 'false');
    tb.setAttribute('aria-selected', isA ? 'false' : 'true');
    pa.hidden = !isA;
    pb.hidden = isA;
    var seg = document.querySelector('#sg5LegalCheckboard .cb-seg');
    if (seg && typeof seg.scrollIntoView === 'function') {
      var r = seg.getBoundingClientRect();
      if (r.top < 60 || r.top > window.innerHeight - 120) {
        try { seg.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) { seg.scrollIntoView(); }
      }
    }
  }

  /* 청구 문구 복사 — 클립보드 API → 실패하면 임시 textarea */
  function copyLaw() {
    var done = function () {
      var msg = $('cbMsg');
      if (msg) msg.textContent = '요청 문구를 복사했어요.';
      setTimeout(function () { if (msg && msg.textContent === '요청 문구를 복사했어요.') msg.textContent = ''; }, 5000);
      toast('열람·복사 요청 문구를 복사했습니다. 이름·동호수만 채워 보내세요.');
    };
    function fallback() {
      try {
        var ta = D.createElement('textarea');
        ta.value = LAW_TEXT;
        ta.setAttribute('readonly', 'readonly');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
        D.body.appendChild(ta);
        ta.select();
        try { ta.setSelectionRange(0, LAW_TEXT.length); } catch (e) {}
        var ok = D.execCommand('copy');
        D.body.removeChild(ta);
        if (ok) done();
        else toast('복사가 막혀 있어요. 문구를 길게 눌러 직접 복사해 주세요.');
      } catch (e) {
        toast('복사가 막혀 있어요. 문구를 길게 눌러 직접 복사해 주세요.');
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(LAW_TEXT).then(done, fallback);
      return;
    }
    fallback();
  }

  function openPdf(key) {
    if (typeof W.openPdfModal === 'function') {
      try { W.openPdfModal(key); return; } catch (e) {}
    }
    var el = $('pdfModal');
    if (el) el.classList.add('open');
    else toast('자료실 원문을 열지 못했어요. 잠시 뒤 다시 시도해 주세요.');
  }

  function openUpload() {
    if (typeof W.arcOpenUpload === 'function') {
      try { W.arcOpenUpload(); return; } catch (e) {}
    }
    toast('자료 제보 창을 열지 못했어요. 잠시 뒤 다시 시도해 주세요.');
  }

  function bind(sec) {
    /* 아코디언 */
    Array.prototype.forEach.call(sec.querySelectorAll('.cb-row'), function (btn) {
      btn.addEventListener('click', function () {
        var wrap = btn.closest('.cb-rowwrap');
        if (!wrap) return;
        var open = wrap.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });

    /* 탭 */
    var ta = $('cbTabA'), tb = $('cbTabB');
    if (ta) ta.addEventListener('click', function () { pickTab('A'); });
    if (tb) tb.addEventListener('click', function () { pickTab('B'); });
    [ta, tb].forEach(function (t, i) {
      if (!t) return;
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          var other = i === 0 ? tb : ta;
          if (other) { other.focus(); other.click(); }
        }
      });
    });

    /* 행 동작 */
    sec.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-act]') : null;
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      var a = b.getAttribute('data-act');
      var wrap = b.closest('.cb-rowwrap');
      var no = wrap ? Number(wrap.getAttribute('data-no')) : 0;
      var row = null;
      for (var i = 0; i < ROWS.length; i++) if (ROWS[i].no === no) row = ROWS[i];
      if (a === '보기') {
        openPdf((row && row.pdf) || 'design');
      } else if (a === '제보') {
        openUpload();
      } else if (a === '요청') {
        copyLaw();
      } else if (a === '알림') {
        toast('새 자료가 자료실에 올라오면 홈 ‘오늘 올라온 이야기’와 이 코너에 함께 표시됩니다.');
      }
    });

    /* 공유 · 복사 */
    var kk = $('cbKk'), cp = $('cbCopyBtn');
    if (kk) kk.addEventListener('click', function () { openPreview(false); });
    if (cp) cp.addEventListener('click', copyLaw);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     공유 카드 (1080×1400 PNG)
     ═══════════════════════════════════════════════════════════════════════ */
  var FONT = '"Pretendard Variable",Pretendard,"Noto Sans KR",-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo",sans-serif';
  var LAST = '';

  function dateText() {
    var d = new Date();
    return d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + '.';
  }

  function drawCard() {
    var c = counts();
    var Wd = 1080, H = 1400;
    var cv = D.createElement('canvas');
    cv.width = Wd; cv.height = H;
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
    function tx(t, px, py, size, weight, color) {
      f(size, weight); x.fillStyle = color; x.textAlign = 'left'; x.fillText(t, px, py);
    }
    function wrap(t, px, py, size, weight, color, max, lh) {
      f(size, weight); x.fillStyle = color;
      var line = '', y = py;
      for (var i = 0; i < t.length; i++) {
        var s2 = line + t[i];
        if (x.measureText(s2).width > max && line) { x.fillText(line, px, y); line = t[i]; y += lh; }
        else line = s2;
      }
      if (line) x.fillText(line, px, y);
      return y;
    }

    /* 바탕 */
    x.fillStyle = '#F5F5F7'; x.fillRect(0, 0, Wd, H);

    /* 헤더 */
    var g = x.createLinearGradient(0, 0, Wd, 420);
    g.addColorStop(0, '#0066CC'); g.addColorStop(.55, '#3A6BE8'); g.addColorStop(1, '#5856D6');
    x.fillStyle = g; x.fillRect(0, 0, Wd, 420);
    x.fillStyle = 'rgba(255,255,255,.10)';
    x.beginPath(); x.arc(980, 60, 180, 0, Math.PI * 2); x.fill();

    tx('서금사5구역 · 자료실', 56, 96, 30, 700, 'rgba(255,255,255,.9)');
    tx('법정 공개 서류 ' + c.rows + '종 점검', 56, 196, 76, 900, '#ffffff');
    wrap('도시정비법 제124조 — 작성·변경 후 15일 이내 공개 의무', 56, 250, 30, 600, 'rgba(255,255,255,.92)', 940, 44);

    /* 배지 */
    x.fillStyle = 'rgba(255,255,255,.20)';
    rr(56, 306, 470, 58, 29); x.fill();
    tx('인터넷 + 서면 통지 병행 · 제94조', 78, 343, 26, 700, '#ffffff');

    /* 상태 4칸 */
    var st = [[String(c.ok), '원문 확인'], [String(c.part), '일부 확인'], [String(c.need), '제보 필요'], [String(c.wait), '작성 전']];
    var cols = ['#007AFF', '#FF9500', '#FF5E3A', '#8E8E93'];
    for (var i = 0; i < 4; i++) {
      var bx = 56 + i * 248;
      x.fillStyle = '#FFFFFF';
      rr(bx, 470, 220, 150, 26); x.fill();
      tx(st[i][0], bx + 26, 560, 64, 900, cols[i]);
      tx(st[i][1], bx + 26, 600, 26, 800, '#48484A');
    }

    /* 제보 필요 목록 */
    tx('지금 요청할 자료', 56, 700, 34, 900, '#1C1C1E');
    var need = ROWS.filter(function (r) { return r.b === 'need'; }).map(function (r) { return r.t; }).slice(0, 5);
    for (var j = 0; j < need.length; j++) {
      var y = 760 + j * 78;
      x.fillStyle = '#FFFFFF';
      rr(56, y, 968, 66, 18); x.fill();
      x.fillStyle = '#FF5E3A';
      x.beginPath(); x.arc(92, y + 33, 8, 0, Math.PI * 2); x.fill();
      tx(need[j], 118, y + 43, 28, 700, '#1C1C1E');
      tx('제보 필요', 880, y + 43, 22, 800, '#B0341C');
    }

    /* 정족수 */
    var cy = 1155;
    x.fillStyle = '#FFFFFF'; rr(56, cy, 968, 140, 26); x.fill();
    tx('총회 찬성 기준 (조합원 ' + n(MEMBERS) + '명)', 88, cy + 44, 26, 900, '#1C1C1E');
    tx('사업시행·관리처분 과반 ' + n(MEMBERS / 2) + '명', 88, cy + 86, 24, 700, '#48484A');
    tx('사업비 10%↑ 3분의 2 · ' + n(Math.ceil(MEMBERS * 2 / 3)) + '명', 88, cy + 120, 24, 700, '#B25000');

    /* 푸터 */
    x.fillStyle = '#007AFF'; x.fillRect(0, H - 60, Wd, 60);
    tx(dateText() + ' 기준 · 조합 정관·공고 우선 · ' + ((typeof window.sg5LiveHostLabel === 'function') ? window.sg5LiveHostLabel() : 'kikikikida-source.github.io/seogeumsa5-guide'), 56, H - 22, 22, 700, 'rgba(255,255,255,.95)');

    try { return cv.toDataURL('image/png'); } catch (e) { return null; }
  }

  function fileName() {
    var d = new Date();
    function p(v) { return (v < 10 ? '0' : '') + v; }
    return '서금사5구역_법정정보공개_체크보드_' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '.png';
  }

  function shareText() {
    var c = counts();
    var origin = ((typeof window.sg5LiveBase === 'function') ? window.sg5LiveBase() : 'https://kikikikida-source.github.io/seogeumsa5-guide/').replace(/\/$/, '');
    return '[서금사5구역 · 조합원 법정 정보공개 체크보드]\n'
      + '· 법정 공개 서류 ' + c.rows + '종: 원문 확인 ' + c.ok + ' · 일부 확인 ' + c.part + ' · 제보 필요 ' + c.need + ' · 작성 전 ' + c.wait + '\n'
      + '· 4분기 공개목록 서면통지 2027. 1. 15.까지 (' + ddayText() + ')\n'
      + '· 총회 찬성 기준: 사업시행·관리처분 과반 ' + n(MEMBERS / 2) + '명 · 정비사업비 10%↑ 3분의 2 ' + n(Math.ceil(MEMBERS * 2 / 3)) + '명 (조합원 ' + n(MEMBERS) + '명 기준)\n\n'
      + '도시정비법 제124조: 정관·계약서·의사록·자금내역을 작성·변경 후 15일 이내 인터넷과 서면으로 함께 공개해야 하고, '
      + '열람·복사 요청은 15일 이내 응해야 합니다. 미공개는 1년 이하 징역 또는 1천만원 이하 벌금(제138조 제1항 제7호) 대상입니다.\n'
      + '- 이 표는 우리 자료실에 원문이 있는지를 보여 줍니다. 조합이 실제로 인터넷에 공개했는지는 조합 홈페이지와 정보공개 청구로 확인해야 합니다.\n'
      + origin + '/#sg5LegalCheckboard';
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

  function ensureModal() {
    var m = $('cbShareModal');
    if (m) return m;
    m = D.createElement('div');
    m.className = 'sens-modal-bd';
    m.id = 'cbShareModal';
    m.setAttribute('aria-hidden', 'true');
    m.innerHTML = '<div class="sens-modal" role="dialog" aria-modal="true" aria-labelledby="cbShareTitle">'
      + '<div class="sens-modal-h"><b id="cbShareTitle">카톡으로 보낼 카드</b>'
      + '<button class="sens-modal-x" type="button" aria-label="닫기" id="cbShareX">✕</button></div>'
      + '<img class="sens-modal-img" id="cbShareImg" alt="법정 정보공개 체크보드 공유 카드 미리보기" />'
      + '<p class="sens-modal-sub">보내기 전에 카드를 한 번 확인하세요. 카카오톡이 열리면 이 이미지와 요약 문구를 그대로 보낼 수 있습니다.</p>'
      + '<div class="sens-modal-btns">'
      + '<button class="copy-btn btn-kakao kk-btn" type="button" id="cbShareSend">' + ic('i-kakao', 'kk-ic') + '카톡으로 보내기</button>'
      + '<a class="copy-btn ghost" id="cbShareSave" download="' + fileName() + '" href="#">이미지로 저장</a>'
      + '</div></div>';
    D.body.appendChild(m);
    m.addEventListener('click', function (e) {
      if (e.target === m) { closeModal(); return; }
      var t = e.target.closest ? e.target.closest('button,a') : null;
      if (!t) return;
      if (t.id === 'cbShareX') { closeModal(); return; }
      if (t.id === 'cbShareSend') { sendCard(); return; }
      if (t.id === 'cbShareSave') {
        if (LAST && download(LAST)) toast('이미지를 저장했습니다. 카톡에 붙여넣기 하세요.');
      }
    });
    D.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeModal();
    });
    return m;
  }

  function closeModal() {
    var m = $('cbShareModal');
    if (m) { m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); }
  }

  function openPreview(onlySave) {
    var url = drawCard();
    if (!url) { toast('카드를 만들지 못했어요. 잠시 뒤 다시 시도해 주세요.'); return; }
    LAST = url;
    var m = ensureModal();
    var img = $('cbShareImg'), link = $('cbShareSave');
    if (img) img.src = url;
    if (link) { link.href = url; link.setAttribute('download', fileName()); }
    if (onlySave) {
      if (download(url)) toast('이미지를 저장했습니다. 카톡에 붙여넣기 하세요.');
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
    if (W.SG5Android && typeof W.SG5Android.shareImages === 'function') {
      try {
        W.SG5Android.shareImages(JSON.stringify([url]));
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
        navigator.share({ title: '서금사5구역 · 법정 정보공개 체크보드', text: text })['catch'](function () {});
        closeModal();
        return;
      }
    } catch (e) {}
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)['catch'](function () {});
    }
    toast('공유를 지원하지 않아 요약 문구를 복사했어요. 이미지는 [이미지로 저장]으로 받으세요.');
  }

  /* ═══════════════════════════════════════════════════════════════════════
     부팅
     ═══════════════════════════════════════════════════════════════════════ */
  function boot() {
    safe('style', style);
    safe('build', build);
    /* 자료실이 늦게 그려지거나 다른 모듈이 #archive 를 다시 그리는 경우를 따라간다 */
    [700, 1600, 3200, 5400].forEach(function (ms) {
      setTimeout(function () {
        safe('late', function () {
          var sec = $('sg5LegalCheckboard');
          if (sec) place(sec);
          else build();
          paint();
        });
      }, ms);
    });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);

  /* 검증용 */
  W.__cb440 = {
    counts: counts,
    dday: dday,
    ddayText: ddayText,
    card: drawCard,
    lawText: function () { return LAW_TEXT; }
  };
})();
