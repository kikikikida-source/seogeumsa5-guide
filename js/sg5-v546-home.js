/* ============================================================================
   v546 — 히어로 전체 메뉴 80개 스와이프(10페이지) + 파스텔 iOS 컬러 시스템
   ────────────────────────────────────────────────────────────────────────────
   v571(2027-01-01 사용자 요청) — "더보기 누르면 화면전환없이 저런형태로 추가적인 뉴스기사가 보이면 좋겠어."
     → 홈 「오늘의 신문」(#v545SecNews) 하단 `더보기 ›`(data-v545-go="news" → 지면 모달 전환)를
       **같은 카드 안 인라인 확장**으로 바꾼다. 처음 3건은 그대로 두고, 누를 때마다 같은
       썸네일·카테고리/언론사/날짜·제목·요약 행(#v545NewsList)이 5건씩 아래로 이어 붙는다.
       버튼 라벨은 남은 건수(`더보기 (26건 더) ›` → `더보기 (21건 더) ›`), 다 펼치면 `접기 ⌃`,
       일부만 펼친 상태에서는 `접기 ⌃ | 더보기 (N건 더) ›` 두 버튼. 추가된 행도 같은
       data-v545-ni 인덱스로 openNewsModal(idx) 를 그대로 호출한다. 상단 `오늘의 신문 ›` 타이틀은
       기존대로 지면(news)으로 간다.
   v569(2027-01-01 사용자 요청) — 「시세 · 실거래」 카드(#v545SecMarket)의 탭 3개(부산 전체 | 금정구 | 분양권 시세)와
     탭 칩 줄을 삭제하고 「신고가」 리스트(+우측 그래프)만 헤더 바로 아래에 바로 나오게 정리.
     기준일은 이제 당일(오늘 내려받은 국토부 CSV 로 data/apts·busan-newhigh-daily.json 재생성 — 2027.01.01 기준 61건).
   v566(2027-01-01 사용자 요청) — 홈 「시세 · 실거래」 카드(#v545SecMarket)
     "매일 신고가 리스트업 해주면 좋을 듯. 오른쪽에는 그래프도 포함"
     · 탭: 신고가(기본) | 부산 전체 | 금정구 | 분양권 시세 (360px 에서도 한 줄)  ← v569 에서 신고가만 남김
     · 신고가 행: 왼쪽 구·동 / 전용㎡(평) / 계약일 / 단지명 / 신고가 금액 + ▲ 차액(+%) /
       직전 최고 … · 오른쪽 최근 1년 실거래 SVG 스파크라인(끝점 = 신고가). 행 탭 → 단지 상세 시트.
     · 데이터: data/busan-newhigh-daily.json — scripts/build_busan_newhigh.py build_daily 가
       data/apts(국토부 실거래 상세, 계약일 2025-12-18~2026-12-17)에서 ‘직전 최고가 경신’ 거래만
       계약일 최신순으로 전부 담는다(75건). 매일 05:40 update.sh 가 다시 만들고, 바뀌면 커밋·푸시.
       data/asil(아실 일일 스냅샷)은 연간 최고가 순위만 있고 단지별 직전 최고·갱신 여부가 없어 쓰지 않는다.
     · 홈 기본 4행 + ‘전체 신고가 75건 보기’ 펼침(접기), 기준일은 상단 우측·탭 아래에 표시.
   ────────────────────────────────────────────────────────────────────────────
   v545 홈 배치(재개발닷컴형) 위에 두 가지를 얹는다.
     ① 히어로 오른쪽 4×2 — 기존 2페이지 → `전체 메뉴` 시트(sg5OpenAllMenu)에 실제
        등록된 80개 메뉴 전부를 8개씩 10페이지로. 1페이지는 핵심 8개 그대로
        (내 돈 계산·사업 현황·오늘의 신문·고시·공고·실거래가·분양·빅데이터·
        자료실·법전), 2~10페이지는 나머지 72개를 카테고리 흐름대로.
        페이지 전환 물리(translate3d + WAAPI 스프링·고무줄·가로 5px 락·클릭 삼킴)는
        v545 그대로. 인디케이터는 `‹` + 활성 슬라이딩 5점 윈도우 + `1 / 10` + `›`
        (전부 44px, `1 / 10`을 누르면 전체 메뉴 80개 시트가 열린다).
     ② 파스텔 iOS 컬러 — 홈 바탕 #F5F5F7 · 지도 카드 스카이-라벤더 파스텔 +
        딥 슬레이트 잉크(#0E2A5C) · 아이콘 스쿼클을 카테고리별 파스텔 배경 +
        같은 계열 딥 파스텔 선으로 매칭 · 내 집 리포트 번호 배지 1~5 파스텔 ·
        탭바·링크는 소프트 iOS 블루(#3468D1)로 정리.
   ─ 아래 v545 배치 설명 그대로 유지 ─────────────────────────────────────────
   위 → 아래
     ① 상단 헤더·검색 (그대로)
     ② 1줄 속보 티커 (#sg5TickerBar → 44px 컴팩트 필)
     ③ 히어로 분할 그리드 — 왼쪽 세로 큰 '지도' 카드 + 오른쪽 4×2 메뉴 캐러셀(10페이지)
     ④ 보조 6아이콘 1줄 — 사랑방 · Q&A · 일정 · 4컷 만화 · 연락 · 전체 메뉴
     ⑤ 내 리포트 (#myReport · 기능 그대로) + 다음 일정 D-day 2칸 (#sg5TopSchedule)
     ⑥ 미리보기 피드 — 소통·사랑방 / 고시·공고·자료실 / 오늘의 신문 /
        시세·실거래 / 재개발 스터디 / 상황 바로가기 / 인기 순위
     ⑦ 입지·도보·경사 (#location · #walkCommute) · 학군 (#schoolLife)
     ⑧ 연락 (#sg5ContactCard) · 총회 모드 · 더 보기 · 반응 바
   ─ 원칙
     · 기존 블록은 지우지 않는다 — 자리만 옮긴다. 모든 이동은 기존
       sg5JumpTo / sg5OpenMap / sg5OpenAllMenu / openNewsModal / openAptModal 를
       그대로 호출한다(새 이동 경로를 만들지 않는다).
     · 데이터는 화면의 실제 값에서 읽는다(사랑방 sg5CommunityTop, 고시·공문
       타임라인·자료실 카드, _SG5_NEWS_ALL_SECTIONS, #dlFeed 실거래,
       data/market-trades.json). 없으면 깨끗한 안내로 대신한다.
     · 다른 모듈(v358·v504 등)이 블록을 제자리로 되돌려도 한 프레임 안에
       다시 이 배치로 맞춘다(MutationObserver + 짧은 재시도).
   v576(2027-01-02) — UI/UX 6대 관점 고도화
     · 「오늘의 신문」(#v545SecNews) 제목 아래에 가로 스크롤되는 분야 필터 칩(전체 · 실제 로드된 기사 카테고리).
       칩을 누르면 화면 전환 없이 그 분야 기사만 보이고 `더보기 (N건 더)` 카운트도 그 분야 기준.
       v571 인라인 확장(처음 3건 + 5건씩 + 접기)은 그대로 — 펼친 기사 8건 이상 펼친 상태에서는
       카드가 보이는 동안 하단에 sticky `접기 ⌃` 미니 알약이 떠서 바로 3건으로 접고 카드 위로 부드럽게 이동.
     · 「시세 · 실거래」(#v545SecMarket) 헤더 아래에 실제 데이터에서 읽은 살것 기준일 배지
       (`국토부 실거래 2027.01.01` · `아실 01.02` — 불러오지 못하면 조용히 생략) + 「신고가」 목록 상단
       구 필터 칩(전체 · 데이터에 있는 구를 건수 많은 순으로). 행 클릭 상세 이동·스파크라인은 그대로.
     · 보조 라벨 초소형 글자(10.5~11px)를 12px 이상으로 올리고, 칩·버튼 터치 높이를 40px 이상 확보.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5HomeV546) return;
  window.__sg5HomeV546 = 1;

  var D = document, W = window;
  var LAW_URL = 'https://kikikikida-source.github.io/seogeumsa5-law/';
  var applying = false, moTimer = 0, paintTimer = 0;
  var state = { comm: 'latest', docs: 'gosi' };   /* v569 — 시세·실거래는 「신고가」 하나만(탭 삭제) */
  /* v569 — 부산 전체·금정구·분양권 시세 탭 삭제로 market-trades / busan-trades 로더도 없앴다. */
  /* v566 — data/busan-newhigh-daily.json (scripts/build_busan_newhigh.py build_daily) */
  var newhighCache = null, newhighLoading = false, newhighFailed = false, newhighRetryAt = 0;
  var NH_HOME_ROWS = 4, nhExpanded = false;
  /* v571 — 오늘의 신문 인라인 확장: 처음 3건 + 클릭마다 5건씩, 접기 → 다시 3건 */
  var NEWS_HOME_ROWS = 3, NEWS_MORE_STEP = 5;
  var newsShown = NEWS_HOME_ROWS, newsNewFrom = -1, newsTotalSeen = -1;
  /* v576 — 오늘의 신문 분야 필터 · 신고가 구 필터 · 아실 기준일 · sticky 접기 알약 */
  var newsCat = '';
  var nhGu = '';
  var asilDate = '', asilLoading = false, asilRetryAt = 0;
  var pillRaf = 0;

  /* v579(2027-01-02 사용자 요청 "일전에 있던 불 애니메이션도 앞에다 붙혀주면 좋을 듯") —
     「신고가 · 실거래」 제목(#v545MarketT) 앞에 예전 홈 '인기' 바(#sg5RankBar)와 부산 인기순위 모달에
     쓰던 네이버페이 스타일 불꽃 애니메이션(.sg5-npay-flame · css/sg5-main.css 의 sg5NpaySway/CoreSway/Spark1~4)을
     그대로 다시 붙인다. 그라데이션 id 는 #sg5RankBar(sg5RankFlameGrad) · 모달(sg5NpayFlameGrad)과
     겹치지 않게 sg5MktFlameGrad 를 새로 쓴다. */
  var MKT_FLAME_SVG = '<span class="sg5-npay-flame v545-mkt-flame" aria-hidden="true">' +
    '<svg viewBox="-2 -6 22 25" width="30" height="35" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<defs><linearGradient id="sg5MktFlameGrad" x1="0%" y1="0%" x2="0%" y2="100%">' +
    '<stop offset="0%" stop-color="#ff2e2e"/><stop offset="45%" stop-color="#ff5e1a"/><stop offset="100%" stop-color="#ffa300"/>' +
    '</linearGradient></defs>' +
    '<path class="sg5-npay-flame-body" fill-rule="evenodd" clip-rule="evenodd" d="M9.97449 1.35039C11.4421 0.482024 11.0231 1.44098 11.0413 1.93344C11.0965 3.42183 11.9051 4.38364 12.9079 5.57644C12.959 5.63723 13.0106 5.69862 13.0626 5.7607C14.1163 7.01777 15.2654 8.49664 15.2654 10.9176C15.2654 14.3012 12.4543 17.0071 9.03263 17.0071C5.61101 17.0071 2.79986 14.3012 2.79986 10.9176C2.79986 8.73061 4.17205 7.54713 5.75057 5.69209C6.27787 5.07242 6.25691 5.72168 6.27787 6.22002C6.27787 7.36762 7.30542 8.26389 7.42502 8.51522C7.46403 7.95742 7.16658 6.03949 7.34241 5.33223C7.69252 3.92394 8.42698 2.30463 9.97449 1.35039Z" fill="url(#sg5MktFlameGrad)"/>' +
    '<path class="sg5-npay-flame-core" d="M9.2 8.4C10.8 10.1 12.0 11.4 12.0 13.1C12.0 14.8 10.7 16.1 9.0 16.1C7.3 16.1 6.0 14.8 6.0 13.1C6.0 11.6 7.4 10.4 8.7 8.5C8.9 8.2 9.05 8.25 9.2 8.4Z" fill="#ffd54f"/>' +
    '<ellipse class="sg5-npay-spark s1" cx="10.1" cy="1.8" rx="1.15" ry="0.72" fill="#ff3b2f"/>' +
    '<circle class="sg5-npay-spark s2" cx="11.2" cy="2.5" r="0.72" fill="#ff6d1a"/>' +
    '<circle class="sg5-npay-spark s3" cx="5.9" cy="5.7" r="0.62" fill="#ff8f00"/>' +
    '<circle class="sg5-npay-spark s4" cx="9.3" cy="2.1" r="0.52" fill="#ffb300"/>' +
    '</svg></span>';

  function $(id) { return D.getElementById(id); }
  function qs(s, r) { try { return (r || D).querySelector(s); } catch (e) { return null; } }
  function qsa(s, r) { try { return [].slice.call((r || D).querySelectorAll(s)); } catch (e) { return []; } }
  function txt(n) { return n ? String(n.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function clampStr(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n) + '…' : s; }
  function ico(name) { return '<svg class="ic" aria-hidden="true" focusable="false"><use href="#' + name + '"></use></svg>'; }

  /* ── 스타일 ─────────────────────────────────────────────────────────── */
  var CSS = `
/* v546 · 파스텔 iOS — System Grouped #F5F5F7 · 소프트 iOS 블루 #3468D1 · 카테고리 파스텔 스쿼클 */
:root{--v545-line:rgba(60,60,67,.10);--v545-chip-bg:#F2F2F7;--v545-chip-fg:#3A3A3C;--v545-chip-on-bg:#3468D1;--v545-chip-on-fg:#FFFFFF;--v545-link:#3468D1;--v545-dim:#636366;--v545-sub:#48484A;--v545-bg:#F5F5F7;--v545-card:#FFFFFF;--v545-tile:#F4F5F7;--v545-tile-bd:#ECEEF2;--v545-hair:rgba(60,60,67,.10);--v545-sep:rgba(60,60,67,.12);--v545-ink:#1C1C1E;--v545-blue:#3468D1;--v545-blue-fill:#3468D1;--v545-blue-fill-fg:#FFFFFF;--v545-shadow:0 1px 2px rgba(0,0,0,.03),0 4px 14px rgba(0,0,0,.04);--v545-dot:rgba(60,60,67,.24);--v545-dot-on:#3468D1;--v545-red:#C41E14;--v545-red-bg:rgba(196,30,20,.08);--v545-nav:rgba(60,60,67,.86);}
:root[data-theme="dark"]{--v545-line:rgba(255,255,255,.08);--v545-chip-bg:#2C2C2E;--v545-chip-fg:#D1D1D6;--v545-chip-on-bg:#64B5FF;--v545-chip-on-fg:#04121F;--v545-link:#7FB8FF;--v545-dim:#AEAEB2;--v545-sub:#B0B0B5;--v545-bg:#000000;--v545-card:#1C1C1E;--v545-tile:#2C2C2E;--v545-tile-bd:rgba(255,255,255,.06);--v545-hair:rgba(255,255,255,.08);--v545-sep:rgba(84,84,88,.55);--v545-ink:#FFFFFF;--v545-blue:#7FB8FF;--v545-blue-fill:#64B5FF;--v545-blue-fill-fg:#04121F;--v545-shadow:none;--v545-dot:rgba(235,235,245,.26);--v545-dot-on:#7FB8FF;--v545-red:#FF6961;--v545-red-bg:rgba(255,105,97,.16);--v545-nav:rgba(235,235,245,.86);}

/* ① 홈 바탕 — iOS System Grouped Gray #F5F5F7 (다크 #000000) */
:root[data-theme] body[data-rv-tab="home"]{background-color:var(--v545-bg) !important;background-image:none !important;}
:root[data-theme="light"] body[data-rv-tab="home"]:not(#sg5HdrFreeze) #rvHeader.rv-header,
:root[data-theme="light"] body[data-rv-tab="home"].ap-scrolled:not(#sg5HdrFreeze) #rvHeader.rv-header{background:rgba(245,245,247,.90) !important;background-image:none !important;border-bottom:1px solid rgba(60,60,67,.12) !important;box-shadow:none !important;}
:root[data-theme="dark"] body[data-rv-tab="home"]:not(#sg5HdrFreeze) #rvHeader.rv-header,
:root[data-theme="dark"] body[data-rv-tab="home"].ap-scrolled:not(#sg5HdrFreeze) #rvHeader.rv-header{background:rgba(10,12,16,.86) !important;background-image:none !important;border-bottom:1px solid rgba(255,255,255,.10) !important;box-shadow:none !important;}
:root[data-theme="light"] body[data-rv-tab="home"] .rv-tabbar .rv-tabbar-in{background:linear-gradient(180deg,rgba(255,255,255,.92) 0%,rgba(245,245,247,.88) 100%) !important;background-image:linear-gradient(180deg,rgba(255,255,255,.92) 0%,rgba(245,245,247,.88) 100%) !important;border-color:rgba(60,60,67,.10) !important;}
:root[data-theme="dark"] body[data-rv-tab="home"] .rv-tabbar .rv-tabbar-in{background:linear-gradient(180deg,rgba(28,28,30,.94) 0%,rgba(18,18,20,.92) 100%) !important;background-image:linear-gradient(180deg,rgba(28,28,30,.94) 0%,rgba(18,18,20,.92) 100%) !important;border-color:rgba(255,255,255,.10) !important;}
:root[data-theme="light"] body[data-rv-tab="home"] .rv-tab.is-active{color:#3468D1 !important;}
:root[data-theme="dark"] body[data-rv-tab="home"] .rv-tab.is-active{color:#7FB8FF !important;}

/* 상단 하늘빛 연출(12월 밴드·오로라)은 홈에서 걷어낸다 — iOS 뉴트럴 그룹드 배경 */
body[data-rv-tab="home"] #sg5v258Band{display:none !important;}
body[data-rv-tab="home"] .sg5s-aurora{opacity:.14 !important;}

/* ② 홈 상단 카드 · 속보 티커 */
:root[data-theme] #pane-home > #sg5HomeTop.sg5top{margin:-10px 0 10px !important;padding:10px 12px 10px !important;border-radius:20px !important;border:1px solid var(--v545-hair) !important;box-shadow:var(--v545-shadow) !important;background:var(--v545-card) !important;}
#sg5HomeTop > #sg5TopTickerSlot{margin:0;}
:root[data-theme] #pane-home #sg5HomeTop #sg5TickerBar{min-height:44px;margin:0;padding:0 12px;border-radius:999px;border:1px solid var(--v545-hair);box-shadow:none;background:var(--v545-card);color:var(--v545-ink);}
:root[data-theme] #pane-home #sg5HomeTop #sg5TickerBar .sg5tk-live{min-height:22px;background:var(--v545-red-bg) !important;color:var(--v545-red) !important;}
:root[data-theme] #pane-home #sg5HomeTop #sg5TickerBar .sg5tk-item{color:var(--v545-ink);}
:root[data-theme] #pane-home #sg5HomeTop #sg5TickerBar .sg5tk-tag.our{background:rgba(52,104,209,.10);color:#3468D1;}
:root[data-theme="dark"] #pane-home #sg5HomeTop #sg5TickerBar .sg5tk-tag.our{background:rgba(77,163,255,.18);color:#4DA3FF;}
:root[data-theme] #pane-home #sg5HomeTop #sg5TickerBar .sg5tk-tag.hot{background:var(--v545-red-bg);color:var(--v545-red);}
:root[data-theme] #pane-home #sg5HomeTop #sg5TickerBar .sg5tk-tag.nb{background:var(--v545-tile);color:var(--v545-dim);}
:root[data-theme] #pane-home #sg5HomeTop #sg5TickerBar .sg5tk-chev{color:var(--v545-dim);}

/* ③ 히어로 — v551: 왼쪽 정사각 지도 타일(그리드 2줄 높이와 1:1) + 오른쪽 4×2 스와이프 캐러셀 + 아래 전체폭 페이지 인디케이터 */
#v545Hero{--v545-sq:140px;display:grid;grid-template-columns:var(--v545-sq) minmax(0,1fr);gap:0 10px;align-items:start;margin:0;}
/* v551 · 지도 카드 — 정사각형(1:1) · 라운딩 22px 유지 · 스카이-라벤더 파스텔 + 딥 슬레이트 잉크 #0E2A5C (AA 10.5:1+) */
.v545-map{position:relative;display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;width:100%;aspect-ratio:1 / 1;min-height:0;height:auto;box-sizing:border-box;padding:12px;border:1px solid rgba(14,42,92,.06);border-radius:22px;cursor:pointer;text-align:left;font-family:inherit;color:#0E2A5C;background:linear-gradient(160deg,#D8E7FF 0%,#DFE4FF 52%,#E8DEFF 100%);box-shadow:0 6px 16px rgba(84,110,210,.16);-webkit-tap-highlight-color:transparent;}
:root[data-theme="dark"] .v545-map{border-color:rgba(255,255,255,.06);color:#F2F5FF;background:linear-gradient(160deg,#243A66 0%,#2A3A72 52%,#3A3675 100%);box-shadow:none;}
.v545-map:active{transform:scale(.985);}
.v545-map-k{position:relative;z-index:1;font-size:15px;font-weight:900;letter-spacing:-.03em;line-height:1.1;color:#0E2A5C;}
:root[data-theme="dark"] .v545-map-k{color:#F2F5FF;}
.v545-map-pin{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:inline-flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,.78);box-shadow:0 2px 10px rgba(84,110,210,.16);}
:root[data-theme="dark"] .v545-map-pin{background:rgba(255,255,255,.14);box-shadow:none;}
.v545-map-pin svg{width:30px;height:30px;color:#1B4F9C;display:block;}
:root[data-theme="dark"] .v545-map-pin svg{color:#DCE9FF;}
.v545-map-ft{position:relative;z-index:1;display:flex;flex-direction:row;align-items:center;justify-content:space-between;gap:4px;width:100%;min-width:0;margin-top:auto;}
.v545-map-cnt{font-size:11px;font-weight:800;letter-spacing:-.02em;line-height:1.2;color:#0E2A5C;white-space:nowrap;}
.v545-map-go{font-size:11px;font-weight:800;letter-spacing:-.01em;line-height:1.2;color:#0E2A5C;white-space:nowrap;}
:root[data-theme="dark"] .v545-map-cnt,:root[data-theme="dark"] .v545-map-go{color:#F2F5FF;}
.v545-map-go i{font-style:normal;font-weight:900;margin-left:1px;}
.v545-his{display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;min-width:0;}
.v545-vp{position:relative;overflow:hidden;overflow-y:hidden;touch-action:pan-y;overscroll-behavior-x:contain;cursor:grab;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;}
.v545-vp.is-dragging{cursor:grabbing;}
.v545-track{display:flex;align-items:flex-start;width:100%;transform:translate3d(0,0,0);will-change:transform;transition:none;-webkit-backface-visibility:hidden;backface-visibility:hidden;}
.v545-page{flex:0 0 100%;width:100%;min-width:0;box-sizing:border-box;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:auto auto;gap:4px 2px;align-items:start;contain:layout style paint;transform:translateZ(0);}
.v545-hi{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px;min-width:44px;min-height:0;padding:0;border:0;background:transparent;font-family:inherit;cursor:pointer;text-decoration:none;-webkit-tap-highlight-color:transparent;}
.v545-hi:active .v545-ic,.v545-q6i:active .v545-ic{transform:scale(.94);}
.v545-hi-l{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;align-items:flex-start;justify-content:center;min-height:24px;max-height:24px;width:100%;font-size:11px;font-weight:800;letter-spacing:-.04em;line-height:12px;color:var(--v545-ink);text-align:center;word-break:keep-all;overflow-wrap:anywhere;}
.v545-ic{width:42px;height:42px;border-radius:12.5px;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;transition:transform .12s ease;box-sizing:border-box;padding:0;margin:0;line-height:0;background:var(--v545-tile);border:1px solid var(--v545-tile-bd);color:var(--v545-blue);}
/* v551 · 아이콘 정중앙 — 전역 svg.ic 의 margin-right .34em · vertical-align 이 배지 안에서 새어 들어와 왼쪽(≈3.5px)으로 치우치던 것 차단 */
.v545-ic > svg,.v545-ic > svg.ic{width:22px;height:22px;display:block;margin:0;vertical-align:0;transform:none;position:static;}
/* v546 · 아이콘 선이 카테고리 파스텔 색을 따르도록 (전역 svg.ic{color:var(--gold)} 덮음) */
:root[data-theme] #pane-home .v545-ic > svg.ic,
:root[data-theme] #pane-home .v545-hi > .v545-ic > svg.ic{color:inherit;}
/* v546 · 카테고리별 파스텔 스쿼클 — 배경 + 같은 계열 딥 파스텔 선 (AA 4.5:1+) */
:root[data-theme] #pane-home .v545-ic.cat-money{background:#E8F7F0;border-color:rgba(27,122,80,.16);color:#1B7A50;}
:root[data-theme] #pane-home .v545-ic.cat-project{background:#EBF3FF;border-color:rgba(42,97,196,.16);color:#2A61C4;}
:root[data-theme] #pane-home .v545-ic.cat-news{background:#F2EEFF;border-color:rgba(93,71,184,.16);color:#5D47B8;}
:root[data-theme] #pane-home .v545-ic.cat-docs{background:#FFF3E6;border-color:rgba(173,82,16,.16);color:#AD5210;}
:root[data-theme] #pane-home .v545-ic.cat-market{background:#FDEEF2;border-color:rgba(186,52,88,.16);color:#BA3458;}
:root[data-theme] #pane-home .v545-ic.cat-place{background:#E7F6F7;border-color:rgba(23,115,124,.16);color:#17737C;}
:root[data-theme] #pane-home .v545-ic.cat-comm{background:#FEF6E2;border-color:rgba(153,102,13,.18);color:#99660D;}
:root[data-theme] #pane-home .v545-ic.cat-neutral{background:#EDF0F5;border-color:rgba(59,74,99,.16);color:#3B4A63;}
:root[data-theme="dark"] #pane-home .v545-ic.cat-money{background:rgba(110,231,183,.18);border-color:rgba(110,231,183,.24);color:#6EE7B7;}
:root[data-theme="dark"] #pane-home .v545-ic.cat-project{background:rgba(147,197,253,.18);border-color:rgba(147,197,253,.24);color:#93C5FD;}
:root[data-theme="dark"] #pane-home .v545-ic.cat-news{background:rgba(196,181,253,.18);border-color:rgba(196,181,253,.24);color:#C4B5FD;}
:root[data-theme="dark"] #pane-home .v545-ic.cat-docs{background:rgba(253,186,116,.18);border-color:rgba(253,186,116,.24);color:#FDBA74;}
:root[data-theme="dark"] #pane-home .v545-ic.cat-market{background:rgba(253,164,175,.18);border-color:rgba(253,164,175,.24);color:#FDA4AF;}
:root[data-theme="dark"] #pane-home .v545-ic.cat-place{background:rgba(103,232,249,.18);border-color:rgba(103,232,249,.24);color:#67E8F9;}
:root[data-theme="dark"] #pane-home .v545-ic.cat-comm{background:rgba(253,224,71,.18);border-color:rgba(253,224,71,.24);color:#FDE047;}
:root[data-theme="dark"] #pane-home .v545-ic.cat-neutral{background:rgba(203,213,225,.18);border-color:rgba(203,213,225,.24);color:#CBD5E1;}
/* v546 · 인디케이터 — ‹ + 활성 슬라이딩 5점 윈도우 + 1 / 10 + › (전부 44px)
   v551 · 지도 타일 + 8아이콘 그리드 바로 아래 전체폭 한 줄 (grid-column 1/-1) · 가운데 점·쪽수는 화면 정중앙 */
.v545-nav{grid-column:1 / -1;display:flex;align-items:center;justify-content:space-between;gap:0;height:44px;width:100%;margin:0;}
.v545-nav-c{display:flex;align-items:center;justify-content:center;gap:2px;}
.v545-nb{flex:0 0 auto;width:44px;height:44px;padding:0;border:0;background:transparent;display:inline-flex;align-items:center;justify-content:center;color:var(--v545-nav);cursor:pointer;-webkit-tap-highlight-color:transparent;border-radius:999px;transition:opacity .18s ease,background-color .18s ease;}
.v545-nb svg{width:18px;height:18px;display:block;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;}
.v545-nb:active{background:rgba(60,60,67,.08);}
:root[data-theme="dark"] .v545-nb:active{background:rgba(255,255,255,.10);}
.v545-nb.is-off{opacity:.28;}
.v545-dots{flex:0 0 auto;width:66px;height:44px;padding:0;display:flex;align-items:center;justify-content:center;overflow:hidden;}
.v545-dotwin{position:relative;width:66px;height:44px;overflow:hidden;}
.v545-dottrack{position:absolute;left:0;top:0;width:66px;height:100%;transition:transform .32s cubic-bezier(.22,1,.36,1);will-change:transform;}
.v545-dot{position:absolute;top:50%;left:var(--x);width:6px;height:6px;margin-top:-3px;border-radius:999px;background:var(--v545-dot);transition:left .3s cubic-bezier(.22,1,.36,1),width .3s cubic-bezier(.22,1,.36,1),background-color .2s ease;}
.v545-dot.is-on{left:calc(var(--x) - 6px);width:18px;background:var(--v545-dot-on);}
.v545-count{flex:0 0 auto;min-width:44px;height:44px;padding:0 4px;border:0;background:transparent;display:inline-flex;align-items:center;justify-content:center;font-family:inherit;font-size:11px;font-weight:800;letter-spacing:-.02em;line-height:1;color:var(--v545-dim);font-variant-numeric:tabular-nums;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent;border-radius:999px;}
.v545-count:active{background:rgba(60,60,67,.08);}
:root[data-theme="dark"] .v545-count:active{background:rgba(255,255,255,.10);}

/* ④ 보조 6아이콘 */
#v545Quick6{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:2px;margin:0;padding:8px 0 0;border-top:1px solid var(--v545-sep);}
.v545-q6i{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px;min-width:44px;min-height:44px;padding:0;border:0;background:transparent;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;}
.v545-q6i b{font-size:11px;font-weight:800;letter-spacing:-.04em;line-height:1.2;color:var(--v545-ink);white-space:nowrap;}

/* ⑤ 홈 카드 공통 · 미리보기 피드 섹션 */
:root[data-theme] #pane-home > .section:not(.sky-att){background:var(--v545-card) !important;border-color:var(--v545-hair) !important;box-shadow:var(--v545-shadow) !important;}
:root[data-theme] .rv-pane > section.section.v545-sec{margin:0 0 10px;padding:12px 14px 4px;border-radius:16px;background:var(--v545-card) !important;border:1px solid var(--v545-hair) !important;box-shadow:var(--v545-shadow) !important;}
.v545-sh{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;}
.v545-sh-t{display:inline-flex;align-items:center;gap:4px;min-height:44px;padding:0;border:0;background:transparent;font-family:inherit;font-size:17px;font-weight:900;letter-spacing:-.04em;line-height:1.2;color:var(--v545-ink);cursor:pointer;text-align:left;}
.v545-sh-t i{font-style:normal;font-weight:800;font-size:15px;color:var(--v545-dim);transform:translateY(-1px);}
.v545-sh-static{cursor:default;}
.v545-sh-c{font-size:12px !important;font-weight:800;letter-spacing:-.01em;color:var(--v545-dim);white-space:nowrap;}
/* v579 · 「신고가 · 실거래」 제목 앞 불꽃 — 예전 홈 '인기' 바·순위 모달의 .sg5-npay-flame 불씨 애니메이션 재사용 */
/* v580(2027-01-02 "불 크기를 1.5배정도 더 키워보자") — 기본 20×23 → 30×35, 360px 이하 19×22 → 28×32 */
/* v581(2027-01-02 "불 높이를 좀 더 올려야 할 듯. 옆에 신고가 글자바닥과 불밑면과 일직선으로 맞춰줘") —
   불꽃 path 실제 밑면(y=17.0071, viewBox 하단 19까지 여백 ≈3.2px)이 제목 17px 글자 바닥선보다 ≈7px 아래로 내려가 있었다.
   translateY로 올려 불꽃 밑면과 「신고가」 글자 바닥선을 수평 일직선으로 맞춘다 — 기본 -7.2px(30×35), 360 이하 -5.7px(28×32). */
#v545MarketT{gap:3px;}
#v545MarketT .v545-mkt-flame{flex:0 0 auto;width:30px;height:35px;margin:0;vertical-align:0;align-self:center;overflow:visible;transform:translateY(-7.2px);}
#v545MarketT .v545-mkt-flame svg{display:block;width:30px;height:35px;overflow:visible;}
:root[data-theme="dark"] #v545MarketT .v545-mkt-flame{filter:drop-shadow(0 0 3px rgba(255,120,60,.32));}
@media (max-width:360px){#v545MarketT .v545-mkt-flame,#v545MarketT .v545-mkt-flame svg{width:28px;height:32px;}#v545MarketT .v545-mkt-flame{transform:translateY(-5.7px);}}
@media (prefers-reduced-motion:reduce){html:not([data-motion="full"]) #v545MarketT .v545-mkt-flame *{animation:none !important;}}
html[data-motion="reduce"] #v545MarketT .v545-mkt-flame *{animation:none !important;}
.v545-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 4px;}
.v545-chip{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 14px;border:0;border-radius:999px;background:var(--v545-chip-bg);color:var(--v545-chip-fg);font-family:inherit;font-size:13px;font-weight:800;letter-spacing:-.03em;line-height:1.1;cursor:pointer;-webkit-tap-highlight-color:transparent;}
.v545-chip.is-on{background:var(--v545-chip-on-bg);color:var(--v545-chip-on-fg);}
.v545-list{display:flex;flex-direction:column;}
.v545-li{display:flex;align-items:flex-start;gap:10px;width:100%;min-height:44px;padding:10px 0;border:0;border-top:1px solid var(--v545-line);background:transparent;text-align:left;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;}
.v545-li:first-child{border-top:0;}
.v545-li-b{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px;}
.v545-li-k{font-size:12px !important;font-weight:800;letter-spacing:-.01em;line-height:1.35;color:var(--v545-dim);word-break:keep-all;}
.v545-li-k.v545-k1{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.v545-li-t{font-size:15px;font-weight:800;letter-spacing:-.03em;line-height:1.36;color:var(--v545-ink);word-break:keep-all;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}
.v545-li-d{font-size:13px;font-weight:500;letter-spacing:-.02em;line-height:1.45;color:var(--v545-sub);word-break:keep-all;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}
.v545-li-r{flex:0 0 auto;font-size:15px;font-weight:900;letter-spacing:-.03em;line-height:1.36;color:var(--v545-ink);white-space:nowrap;font-variant-numeric:tabular-nums;}
.v545-thumb{flex:0 0 auto;width:72px;height:72px;border-radius:12px;object-fit:cover;background:var(--v545-tile);display:block;margin-top:2px;}
.v545-note{display:flex;flex-direction:column;gap:6px;padding:10px 0 8px;border-top:1px solid var(--v545-line);font-size:13px;font-weight:600;line-height:1.5;color:var(--v545-sub);word-break:keep-all;}
.v545-note:first-child{border-top:0;}
.v545-note b{font-size:13px;font-weight:900;color:var(--v545-ink);}
.v545-note-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:2px;}
.v545-more{display:flex;align-items:center;justify-content:center;gap:4px;width:100%;min-height:44px;margin-top:2px;padding:0;border:0;border-top:1px solid var(--v545-line);background:transparent;font-family:inherit;font-size:13px;font-weight:800;letter-spacing:-.02em;color:var(--v545-link);cursor:pointer;}
.v545-more i{font-style:normal;font-weight:900;}
/* v571 — 오늘의 신문 인라인 더보기/접기 줄 (같은 카드 안에서 5건씩 펼침) */
.v571-news-acts{display:flex;align-items:stretch;width:100%;margin-top:2px;border-top:1px solid var(--v545-line);}
.v571-news-acts[hidden]{display:none !important;}
.v571-news-acts > button{display:flex;align-items:center;justify-content:center;gap:4px;min-height:44px;padding:0 10px;border:0;background:transparent;font-family:inherit;font-size:13px;font-weight:800;letter-spacing:-.02em;line-height:1.2;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background-color .15s ease;}
.v571-news-acts > button[hidden]{display:none !important;}
.v571-news-acts > button:active{background:rgba(60,60,67,.06);}
:root[data-theme="dark"] .v571-news-acts > button:active{background:rgba(255,255,255,.08);}
.v571-news-more{flex:1 1 auto;color:var(--v545-link);}
.v571-news-more .v571-cnt{font-weight:700;color:var(--v545-dim);font-variant-numeric:tabular-nums;}
.v571-news-fold{flex:0 0 auto;color:var(--v545-dim);border-right:1px solid var(--v545-line) !important;}
.v571-news-fold.is-solo{flex:1 1 auto;border-right:0 !important;color:var(--v545-link);}
.v571-news-acts i{font-style:normal;font-weight:900;}
/* v576 — 분야·구 필터 칩 (가로 스크롤 · 40px 터치) · 데이터 기준일 배지 · sticky 접기 알약 */
.v576-filterbar{display:flex;align-items:center;gap:6px;margin:0 0 6px;padding:2px 0 2px;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:none;-ms-overflow-style:none;overscroll-behavior-x:contain;}
.v576-filterbar::-webkit-scrollbar{display:none;width:0;height:0;}
.v576-filterbar[hidden]{display:none !important;}
.v576-chip{position:relative;flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:40px;padding:0 13px;border:1px solid var(--v545-hair);border-radius:999px;background:var(--v545-tile,#F4F5F7);color:var(--v545-sub,#48484A);font-family:inherit;font-size:13px;font-weight:800;letter-spacing:-.03em;line-height:1;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .12s ease,background-color .15s ease,color .15s ease,border-color .15s ease;}
.v576-chip:active{transform:scale(.96);}
.v576-chip.is-on{background:var(--v545-chip-on-bg,#3468D1);border-color:transparent;color:var(--v545-chip-on-fg,#FFFFFF);}
.v576-chip em{font-style:normal;font-size:12px !important;font-weight:700;font-variant-numeric:tabular-nums;opacity:.72;}
.v576-chip.is-on em{opacity:.88;}
.v576-date-badges{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:0 0 6px;}
.v576-date-badges[hidden]{display:none !important;}
.v576-db-lb{font-size:12px !important;font-weight:800;letter-spacing:-.02em;color:var(--v545-dim);}
.v576-db{display:inline-flex;align-items:center;gap:4px;min-height:28px;padding:0 9px;border-radius:8px;background:var(--v545-tile,#F4F5F7);border:1px solid var(--v545-hair);font-size:12px !important;font-weight:700;letter-spacing:-.02em;color:var(--v545-dim);white-space:nowrap;font-variant-numeric:tabular-nums;}
.v576-db b{font-weight:900;color:var(--v545-ink);}
.v576-news-pill{position:fixed;left:50%;bottom:calc(var(--rv-tabbar-h,64px) + 16px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:860;display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 20px;border:0;border-radius:999px;background:#1E293B;color:#FFFFFF;font-family:inherit;font-size:13px;font-weight:800;letter-spacing:-.02em;line-height:1;white-space:nowrap;box-shadow:0 10px 24px -8px rgba(15,23,42,.55),0 2px 6px rgba(15,23,42,.22);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .14s ease,opacity .18s ease;}
.v576-news-pill[hidden]{display:none !important;}
.v576-news-pill:active{transform:translateX(-50%) scale(.96);}
.v576-news-pill i{font-style:normal;font-weight:900;font-size:14px;line-height:1;}
:root[data-theme="dark"] .v576-news-pill{background:#F1F5F9;color:#0F172A;box-shadow:0 10px 24px -8px rgba(0,0,0,.85),0 0 0 1px rgba(148,163,184,.30);}
@media (prefers-reduced-motion:reduce){.v576-chip,.v576-news-pill{transition:none;}.v576-chip:active{transform:none;}.v576-news-pill:active{transform:translateX(-50%);}}
@keyframes v571NewsIn{from{opacity:0;transform:translateY(-4px);}to{opacity:1;transform:none;}}
#v545NewsList .v545-li.v571-new{animation:v571NewsIn .24s ease both;}
@media (prefers-reduced-motion:reduce){#v545NewsList .v545-li.v571-new{animation:none;}}

/* ⑥ 재개발 스터디 칩 묶음 */
.v545-study-g{padding:2px 0 4px;}
.v545-study-g + .v545-study-g{border-top:1px solid var(--v545-line);}
.v545-study-h{margin:8px 0 2px;font-size:12px !important;font-weight:800;letter-spacing:-.01em;line-height:1.3;color:var(--v545-dim);}
.v545-study-cs{display:flex;flex-wrap:wrap;gap:6px;padding:2px 0 6px;}

/* ⑤ 내 집 리포트 — iOS Grouped 톤(#FFFFFF + #F5F6F8 미니 타일 + 소프트 블루 #3468D1·파스텔 배지) */
html:root[data-theme] body #myReport.myr{--r-ink:#1C1C1E;--r-dim:#48484A;--r-dim2:#636366;--r-card:#FFFFFF;--r-soft:#F5F6F8;--r-soft2:#ECEEF2;--r-line:rgba(60,60,67,.08);--r-line2:rgba(60,60,67,.14);--r-blue:#3468D1;--r-blue-bg:rgba(52,104,209,.10);--r-green:#0B7A45;--r-green-bg:rgba(11,122,69,.10);--r-indigo:#4B3AA8;--r-indigo-bg:rgba(75,58,168,.10);--r-orange:#9A4A10;--r-orange-bg:rgba(154,74,16,.10);--r-red:#C41E14;background:var(--r-card) !important;border-color:rgba(60,60,67,.08) !important;box-shadow:0 1px 2px rgba(0,0,0,.03),0 4px 14px rgba(0,0,0,.04) !important;}
html:root[data-theme="dark"] body #myReport.myr{--r-ink:#FFFFFF;--r-dim:#AEAEB2;--r-dim2:#8E8E93;--r-card:#1C1C1E;--r-soft:#2C2C2E;--r-soft2:#3A3A3C;--r-line:rgba(255,255,255,.08);--r-line2:rgba(255,255,255,.16);--r-blue:#7FB8FF;--r-blue-bg:rgba(127,184,255,.16);--r-green:#6EE7B7;--r-green-bg:rgba(110,231,183,.14);--r-indigo:#C4B5FD;--r-indigo-bg:rgba(196,181,253,.16);--r-orange:#FDBA74;--r-orange-bg:rgba(253,186,116,.16);--r-red:#FF6961;background:var(--r-card) !important;border-color:rgba(255,255,255,.08) !important;box-shadow:none !important;}
html:root[data-theme] body #myReport .myr-hero{background:var(--r-soft);}
html:root[data-theme="dark"] body #myReport .myr-hero{background:var(--r-soft);}
/* v546 · 번호 배지 1~5 — 스카이·민트·라벤더·에메랄드·피치 (숫자 AA 5.3:1+) */
html:root[data-theme] body #myReport .myr-no{background:#DCE9FF;color:#1B4F9C;}
html:root[data-theme] body #myReport .myr-t-2 .myr-no{background:#D9F3E7;color:#0F6B45;}
html:root[data-theme] body #myReport .myr-t-3 .myr-no{background:#E7E1FF;color:#4B3AA8;}
html:root[data-theme] body #myReport .myr-t-4 .myr-no{background:#D3F0DC;color:#166534;}
html:root[data-theme] body #myReport .myr-t-5 .myr-no{background:#FFE9D2;color:#9A4A10;}
html:root[data-theme="dark"] body #myReport .myr-no{background:rgba(147,197,253,.22);color:#93C5FD;}
html:root[data-theme="dark"] body #myReport .myr-t-2 .myr-no{background:rgba(110,231,183,.22);color:#6EE7B7;}
html:root[data-theme="dark"] body #myReport .myr-t-3 .myr-no{background:rgba(196,181,253,.22);color:#C4B5FD;}
html:root[data-theme="dark"] body #myReport .myr-t-4 .myr-no{background:rgba(134,239,172,.22);color:#86EFAC;}
html:root[data-theme="dark"] body #myReport .myr-t-5 .myr-no{background:rgba(253,186,116,.22);color:#FDBA74;}
/* 항목 이름도 같은 파스텔 계열 딥 톤으로 */
html:root[data-theme] body #myReport .myr-hero-t{color:#1B4F9C;}
html:root[data-theme] body #myReport .myr-t-2 .myr-t-k{color:#0F6B45;}
html:root[data-theme] body #myReport .myr-t-3 .myr-t-k{color:#4B3AA8;}
html:root[data-theme] body #myReport .myr-t-4 .myr-t-k{color:#166534;}
html:root[data-theme] body #myReport .myr-t-5 .myr-t-k{color:#9A4A10;}
html:root[data-theme="dark"] body #myReport .myr-hero-t{color:#93C5FD;}
html:root[data-theme="dark"] body #myReport .myr-t-2 .myr-t-k{color:#6EE7B7;}
html:root[data-theme="dark"] body #myReport .myr-t-3 .myr-t-k{color:#C4B5FD;}
html:root[data-theme="dark"] body #myReport .myr-t-4 .myr-t-k{color:#86EFAC;}
html:root[data-theme="dark"] body #myReport .myr-t-5 .myr-t-k{color:#FDBA74;}

/* ⑤ 내 리포트 래퍼 · 나머지 기존 블록 여백 */
#v545SecMy{margin:0 0 10px;}
#v545SecMy > .v545-plain-h{display:flex;align-items:center;justify-content:space-between;padding:0 4px;min-height:44px;}
#v545SecMy > .v545-plain-h .v545-sh-t{font-size:17px;}
#v545MySlot #myReport{margin:0 0 8px;}
#v545SchedSlot #sg5TopSchedule{margin:0;}
#pane-home #sg5TopHubSlot{margin:0 0 10px;}
#pane-home #sg5RankBar{margin:2px 2px 10px;}
#pane-home #sg5AsmEntry{margin:0 2px 10px;}
.sg5-hide-v545{display:none !important;}

/* v563 — 부산 전체 실거래 행 머리줄(구 동·㎡·층·계약일)이 360px 에서도 잘리지 않게 글자·자간을 살짝 줄인다 */
.v563-mk{letter-spacing:-.03em;}
@media (max-width:385px){.v563-mk{font-size:10.2px;letter-spacing:-.045em;}}

/* v566 · 신고가 행·우측 미니 그래프 (v569 — 탭 칩 줄 삭제로 #v545SecMarket 전용 칩 CSS 제거) */
/* v580(2027-01-02 "그래프도 지금보다 더 키워도 될 듯. 공간이 남네") — 미니 그래프 62×38 → 90×55(360 이하 56×36 → 80×50)로 확대.
   그래프가 넓어진 만큼 메타줄(구·동·전용·날짜)을 행 전체 폭의 첫 줄로 올리고(grid "k k"/"b s"),
   아랫줄 왼쪽에 단지명·가격·직전 최고, 오른쪽에 그래프를 세로 가운데로 둔다 → 메타줄 줄바꿈 없이 그래프만 1.45배. */
.v566-nhmeta{margin:0;padding:6px 0 0;font-size:12px !important;font-weight:700;letter-spacing:-.02em;line-height:1.45;color:var(--v545-dim);word-break:keep-all;}
.v566-nhmeta[hidden]{display:none;}
.v566-nhmeta-l{display:block;}
.v566-nh{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"k k" "b s";align-items:center;gap:1px 8px;width:100%;min-height:44px;padding:10px 0;border:0;border-top:1px solid var(--v545-line);background:transparent;text-align:left;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;}
.v566-nh:first-child{border-top:0;}
.v566-nh:active .v566-nh-t,.v566-nh:active .v566-nh-p b{opacity:.7;}
.v566-nh-b{grid-area:b;min-width:0;display:flex;flex-direction:column;gap:1px;}
.v566-nh-k{grid-area:k;display:block;font-size:12px !important;font-weight:800;letter-spacing:-.03em;line-height:1.35;color:var(--v545-dim);word-break:keep-all;}
.v566-nh-t{display:block;font-size:14.5px;font-weight:900;letter-spacing:-.035em;line-height:1.3;color:var(--v545-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.v566-nh-p{display:flex;align-items:baseline;flex-wrap:wrap;gap:0 5px;margin-top:1px;}
.v566-nh-p b{font-size:15.5px;font-weight:900;letter-spacing:-.035em;line-height:1.25;color:var(--v545-ink);font-variant-numeric:tabular-nums;white-space:nowrap;}
.v566-up{font-style:normal;font-size:12px !important;font-weight:900;letter-spacing:-.02em;line-height:1.25;color:#C9271C;white-space:nowrap;font-variant-numeric:tabular-nums;}
:root[data-theme="dark"] .v566-up{color:#FF8A80;}
.v566-prev{display:block;font-size:12px !important;font-weight:700;letter-spacing:-.01em;line-height:1.3;color:var(--v545-dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums;}
.v566-spark{grid-area:s;align-self:center;width:90px;height:55px;display:flex;align-items:center;justify-content:center;}
.v566-sp-svg{display:block;width:100%;height:100%;}
.v566-sp-area{fill:rgba(52,104,209,.12);}
.v566-sp-line{fill:none;stroke:#3468D1;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;}
.v566-sp-pt{fill:#3468D1;}
.v566-sp-halo{fill:#D92D20;opacity:.2;}
.v566-sp-dot{fill:#D92D20;stroke:#FFFFFF;stroke-width:1.2;}
:root[data-theme="dark"] .v566-sp-area{fill:rgba(127,184,255,.18);}
:root[data-theme="dark"] .v566-sp-line{stroke:#7FB8FF;}
:root[data-theme="dark"] .v566-sp-pt{fill:#7FB8FF;}
:root[data-theme="dark"] .v566-sp-halo{fill:#FF8A80;}
:root[data-theme="dark"] .v566-sp-dot{fill:#FF8A80;stroke:#1C1C1E;}
@media (max-width:385px){
  .v566-spark{width:80px;height:50px;}
  .v566-nh-t{font-size:14px;}
  .v566-nh-p b{font-size:15px;}
}
@media (max-width:385px){
  #v545Hero{--v545-sq:132px;gap:0 8px;}
  .v545-ic{width:38px;height:38px;border-radius:11.5px;}
  .v545-ic > svg,.v545-ic > svg.ic{width:20px;height:20px;}
  .v545-map{padding:10px;}
  .v545-map-k{font-size:14px;}
  .v545-map-pin{width:44px;height:44px;}
  .v545-map-pin svg{width:25px;height:25px;}
  .v545-map-cnt,.v545-map-go{letter-spacing:-.03em;}
  .v545-hi-l{letter-spacing:-.05em;}
}
@media (prefers-reduced-motion:reduce){.v545-ic{transition:none;}.v545-dot,.v545-dottrack,.v545-nb{transition:none;}}
`;

  function injectCss() {
    var h = D.head || D.documentElement;
    var st = $('sg5V545HomeCss');
    if (!st) {
      st = D.createElement('style');
      st.id = 'sg5V545HomeCss';
      st.textContent = CSS;
      h.appendChild(st);
      return;
    }
    /* 다른 모듈이 나중에 <style>을 뒤에 끼워 넣었으면 맨 끝으로 다시 옮겨 같은 우선순위에서 이기게 */
    var after = false, n = st.nextElementSibling;
    while (n) { if (n.tagName === 'STYLE') { after = true; break; } n = n.nextElementSibling; }
    if (after) h.appendChild(st);
  }

  /* ── v546 · 히어로 메뉴 정의 — 전체 메뉴 시트(.sg5am-it)의 실제 80개를 읽어 쓴다 ── */
  /* 카테고리 파스텔 클래스: 계산·돈(민트) · 사업·일정(스카이) · 뉴스·브리핑(라벤더) ·
     고시·공고·자료·법전(피치) · 시세·실거래·분양(로즈) · 입지·지도·학군(틸) ·
     소통·사랑방·Q&A·연락(버터) · 중립(슬레이트) */
  var CAT_OF = {
    myReport: 'money', calc: 'money', rightValueCalc: 'money', taxDiagnosis: 'money', taxCalc: 'money',
    moveLoanCalc: 'money', fundPlan: 'money', safetyMargin: 'money', loanDsrCalc: 'money', sg5Feasibility: 'money',
    sg5NoticeVerify: 'money', sg5BreakevenChart: 'money', sg5Budget100: 'money', sg5JointOwnerCalc: 'money', liquidationVsSale: 'money',
    typeAssetCompare: 'money', sg5PaymentLedger: 'money', sg5MoveLoanBlockCheck: 'money', sg5StoreOwnerCalc: 'money', sg5TenantComp: 'money',
    progress: 'project', design: 'project', timeline: 'project', delay: 'project', facts: 'project',
    zoneCompare: 'project', resolution: 'project', sg5DdayCalendar: 'project', sun3d: 'project', sg5DelayMap: 'project',
    sg5AgendaImpact: 'project', rights: 'project', action: 'project', sg5LeaseTimeline: 'project', sg5MoveCountdown: 'project',
    sg5TempHome: 'project', sg5Succession: 'project', busanRdev: 'project',
    news: 'news', neighbor: 'news', brief: 'news', lesson: 'news',
    docTimeline: 'docs', notice: 'docs', archive: 'docs', sg5CharterLaw: 'docs', vault: 'docs',
    v4poll: 'docs', v4pollBoard: 'docs', v4meeting: 'docs', glossary: 'docs', busanEdu: 'docs',
    sg5LegalCheckboard: 'docs', sg5PrintForms: 'docs', sg5HelpPath: 'docs',
    daily: 'market', bigdata: 'market', market: 'market', busanRank: 'market', busanPreSaleCal: 'market',
    asilNationalBox: 'market', mdaHeatmap: 'market', mdaPrice21: 'market', mdaCompare: 'market', mdaJeonse: 'market', sg5PresaleAnalysis: 'market',
    locationSite: 'place', locationBusan: 'place', schoolLife: 'place',
    faq: 'comm', comments: 'comm', sg5QaBox: 'comm', lounge: 'comm', loungeDirections: 'comm',
    loungeHealthQuiz: 'comm', attendance: 'comm', fortune: 'comm', share: 'comm', mypage: 'comm', memberAdmin: 'comm'
  };
  var CAT_NAME = { money: '계산·돈', project: '사업·일정', news: '뉴스·브리핑', docs: '고시·공고·자료', market: '시세·분양', place: '입지·지도·학군', comm: '소통', neutral: '메뉴' };

  /* 1페이지 — v545 핵심 8을 라벨·아이콘·순서 그대로 유지 (동작은 전체 메뉴와 1:1) */
  var CORE8 = [
    { id: 'calc', label: '내 돈 계산', icon: 'i-calc', aria: '내 돈 계산 — 분담금·세금·이주비 계산기 열기' },
    { id: 'progress', label: '사업 현황', icon: 'i-v488-progress', aria: '사업 현황 — 사업 단계와 일정 보기' },
    { id: 'news', label: '오늘의 신문', icon: 'i-news', aria: '오늘의 신문 — 오늘 지면 보기' },
    { id: 'docTimeline', label: '고시·공고', icon: 'i-scroll', aria: '고시·공고 — 고시·공문 수치 타임라인 보기' },
    { id: 'daily', label: '실거래가', icon: 'i-v488-daily', aria: '실거래가 — 금정구·비교 단지 실거래 보기' },
    { id: 'bigdata', label: '분양·빅데이터', icon: 'i-v488-bigdata', aria: '분양·빅데이터 — 부산 수요·입주 분석 보기' },
    { id: 'archive', label: '자료실', icon: 'i-folder', aria: '자료실 — 설계·인허가 자료와 회의록 보기' },
    { id: 'sg5CharterLaw', label: '정관', icon: 'i-book-open', aria: '정관 — 서금사5구역 정관·도정법·조례 새 창에서 열기', href: LAW_URL }
  ];
  /* 2~10페이지 — 전체 메뉴 80개에서 1페이지 8개를 뺸 나머지 72개.
     카테고리 흐름: 계산·돈 → 사업·일정 → 시세·분양 → 입지 → 자료 → 소통 (한 페이지에 두 계열을 섞어 색이 어우러지게) */
  var ORDER72 = [
    /* 2페이지 — 계산 4 · 사업 4 */
    'myReport', 'rightValueCalc', 'taxDiagnosis', 'taxCalc', 'design', 'timeline', 'delay', 'facts',
    /* 3페이지 — 계산 4 · 사업 4 */
    'moveLoanCalc', 'fundPlan', 'safetyMargin', 'loanDsrCalc', 'zoneCompare', 'resolution', 'sg5DdayCalendar', 'sun3d',
    /* 4페이지 — 계산 4 · 사업 4 */
    'sg5Feasibility', 'sg5NoticeVerify', 'sg5BreakevenChart', 'sg5Budget100', 'sg5DelayMap', 'sg5AgendaImpact', 'rights', 'action',
    /* 5페이지 — 계산 4 · 사업 4 */
    'sg5JointOwnerCalc', 'liquidationVsSale', 'typeAssetCompare', 'sg5PaymentLedger', 'sg5LeaseTimeline', 'sg5MoveCountdown', 'sg5TempHome', 'sg5Succession',
    /* 6페이지 — 계산 3 · 사업 1 · 시세 4 */
    'sg5MoveLoanBlockCheck', 'sg5StoreOwnerCalc', 'sg5TenantComp', 'busanRdev', 'market', 'busanRank', 'busanPreSaleCal', 'asilNationalBox',
    /* 7페이지 — 시세 5 · 입지 3 */
    'mdaHeatmap', 'mdaPrice21', 'mdaCompare', 'mdaJeonse', 'sg5PresaleAnalysis', 'locationSite', 'locationBusan', 'schoolLife',
    /* 8페이지 — 자료 5 · 뉴스 3 */
    'notice', 'vault', 'v4poll', 'v4pollBoard', 'v4meeting', 'neighbor', 'brief', 'lesson',
    /* 9페이지 — 자료 5 · 소통 3 */
    'glossary', 'busanEdu', 'sg5LegalCheckboard', 'sg5PrintForms', 'sg5HelpPath', 'faq', 'comments', 'sg5QaBox',
    /* 10페이지 — 소통 8 */
    'lounge', 'loungeDirections', 'loungeHealthQuiz', 'attendance', 'fortune', 'share', 'mypage', 'memberAdmin'
  ];
  /* 화면 라벨이 길어 4열 스쿼클에서 3줄 이상 넘어가는 항목만 짧게 (aria-label은 시트 원래 이름) */
  var SHORT = {
    mdaHeatmap: '부동산 히트맵',
    mdaCompare: '두 단지 겹쳐보기',
    sg5PresaleAnalysis: '신규 분양 분석',
    typeAssetCompare: '평형별 자산가치',
    sg5LegalCheckboard: '법정 정보공개',
    sg5PrintForms: '서면결의·이의신청',
    schoolLife: '학군·학원가',
    locationBusan: '부산 정비현황',
    sg5AgendaImpact: '안건 영향',
    sg5MoveCountdown: '이사일 역산',
    sg5TempHome: '이주 4년 살 곳',
    sg5Feasibility: '공사비·분담금',
    loanDsrCalc: '잔금대출·DSR',
    /* v551 · 정사각 지도(140px)와 그리드 폭을 맞추면서 좁은 폭(390 이하)에서 3줄로 넘쳐 잘리던 라벨 */
    taxCalc: '취득·양도세',
    sg5PaymentLedger: '영수증 대장',
    mdaJeonse: '전세가율',
    lesson: '재개발 상식',
    sg5HelpPath: '창구 4단계',
    sun3d: '3D 일조량'
  };

  var QUICK6 = [
    { go: 'comments', label: '사랑방', icon: 'i-chat', cat: 'comm', aria: '사랑방 — 조합원 커뮤니티 열기' },
    { go: 'sg5QaBox', label: 'Q&A', icon: 'i-help', cat: 'comm', aria: 'Q&A — 질문·관리자 답변함 열기' },
    { go: 'scheduleCal', label: '일정', icon: 'i-calendar', cat: 'project', aria: '일정 — 주요 일정 캘린더 열기' },
    { go: 'comic', label: '4컷 만화', icon: 'i-sparkle', cat: 'news', aria: '오늘의 재개발 4컷 만화 크게 보기' },
    { go: 'sg5ContactCard', label: '연락', icon: 'i-phone', cat: 'comm', aria: '연락 — 사랑방·조합사무실 전화·지도 보기' },
    { go: 'allmenu', label: '전체 메뉴', icon: 'i-summary', cat: 'neutral', aria: '전체 메뉴 열기' }
  ];

  var STUDY = [
    { g: '계산', items: [
      ['분담금 계산', 'calc'], ['소득×평형', 'sg5IncomeMatrix'], ['권리가액 가늠', 'rightValueCalc'],
      ['세금 1분 진단', 'taxDiagnosis'], ['취득·양도세 계산', 'taxCalc'], ['이주비 한도', 'moveLoanCalc'],
      ['DSR 계산기', 'loanDsrCalc'], ['공동명의 설계', 'sg5JointOwnerCalc'], ['안전마진 비교', 'safetyMargin'],
      ['상가 계산', 'sg5StoreOwnerCalc'], ['세입자 몫', 'sg5TenantComp']
    ] },
    { g: '사업', items: [
      ['사업 단계', 'progress'], ['사업 지연 비용', 'delay'], ['추진 연대기', 'timeline'],
      ['단지·설계변경', 'design'], ['쟁점 팩트체크', 'facts'], ['조합원 권리', 'rights'],
      ['공문 수치 타임라인', 'docTimeline'], ['주요 일정 캘린더', 'scheduleCal']
    ] },
    { g: '자료', items: [
      ['용어사전', 'glossary'], ['1분 재개발상식', 'lesson'], ['자료실·PDF', 'archive'],
      ['부산 강의', 'busanEdu'], ['총회·서면결의', 'v4meeting'], ['조합원 투표', 'v4poll']
    ] },
    { g: '소통', items: [
      ['자주 묻는 질문', 'faq'], ['Q&A 답변함', 'sg5QaBox'], ['조합원 의견', 'comments'],
      ['출석체크표', 'attendance'], ['건강 OX 퀴즈', 'loungeHealthQuiz'], ['만세력·운세', 'fortune']
    ] }
  ];

  function catCls(c) { return 'cat-' + (c || 'neutral'); }
  function labelHtml(s) { return esc(s).replace(/([·\/])(?=\S)/g, '$1<wbr>'); }

  /* 전체 메뉴 시트(.sg5AllMenuSheet)를 만들고 80개 항목의 실제 속성을 읽는다.
     시트의 <a class="sg5am-it"> 노드가 href · onclick · data-go · data-qact 를 그대로 갖고 있어
     히어로 아이콘도 같은 속성을 복사해 1:1로 같은 길로 보낸다(새 이동 경로를 만들지 않는다). */
  function readMenuSheet() {
    var sheet = $('sg5AllMenuSheet');
    if (!sheet) {
      try { if (typeof W.sg5OpenAllMenu === 'function') W.sg5OpenAllMenu(); } catch (e0) {}
      sheet = $('sg5AllMenuSheet');
      try { if (typeof W.sg5CloseAllMenu === 'function') W.sg5CloseAllMenu(); } catch (e1) {}
    }
    if (!sheet) return null;
    var nodes = qsa('.sg5am-it', sheet);
    if (!nodes.length) return null;
    var map = {}, order = [];
    nodes.forEach(function (a) {
      var id = a.getAttribute('data-id');
      if (!id || map[id]) return;
      var b = a.querySelector('b');
      var use = a.querySelector('svg use');
      map[id] = {
        id: id,
        label: txt(b) || id,
        iconHref: use ? (use.getAttribute('href') || use.getAttribute('xlink:href') || '') : '',
        href: a.getAttribute('href') || '',
        dataGo: a.getAttribute('data-go') || '',
        dataQact: a.getAttribute('data-qact') || '',
        umMode: a.getAttribute('data-um-mode') || '',
        onclick: a.getAttribute('onclick') || ''
      };
      order.push(id);
    });
    return { map: map, order: order };
  }

  function attrsFromSheet(it) {
    var o = {};
    if (it.href) o.href = it.href;
    if (it.dataGo) o.dataGo = it.dataGo;
    if (it.dataQact) o.dataQact = it.dataQact;
    if (it.umMode) o.umMode = it.umMode;
    if (it.onclick) o.onclick = it.onclick;
    return o;
  }

  function menuItem(src, core) {
    var id = src.id;
    var full = src.label || id;
    var disp = (core && core.label) || SHORT[id] || full;
    return {
      id: id,
      cat: CAT_OF[id] || 'neutral',
      labelHtml: labelHtml(disp),
      aria: (core && core.aria) || (full + ' 메뉴 열기'),
      iconHref: (core && core.icon) ? ('#' + core.icon) : (src.iconHref || ''),
      attrs: (core && core.href) ? { href: core.href, target: '_blank', rel: 'noopener noreferrer' } : attrsFromSheet(src)
    };
  }

  function buildPages() {
    var data = readMenuSheet();
    if (!data || !data.order.length) return null;
    var map = data.map, used = {}, pages = [], p0 = [];
    CORE8.forEach(function (c) {
      var src = map[c.id];
      if (!src || used[c.id]) return;
      used[c.id] = 1;
      p0.push(menuItem(src, c));
    });
    if (p0.length) pages.push({ items: p0, label: '1페이지 — 핵심 메뉴 ' + p0.length + '개' });
    var rest = [];
    ORDER72.forEach(function (id) { if (map[id] && !used[id]) { used[id] = 1; rest.push(id); } });
    /* 나중에 전체 메뉴에 새 항목이 생겨도 빠지지 않도록 남은 것은 뒤에 붙인다 */
    data.order.forEach(function (id) { if (!used[id]) { used[id] = 1; rest.push(id); } });
    for (var i = 0; i < rest.length; i += 8) {
      var chunk = rest.slice(i, i + 8).map(function (id) { return menuItem(map[id], null); });
      var names = [];
      chunk.forEach(function (it) { var nm = CAT_NAME[it.cat] || ''; if (nm && names.indexOf(nm) === -1) names.push(nm); });
      pages.push({ items: chunk, label: (pages.length + 1) + '페이지 — ' + names.join('·') + ' ' + chunk.length + '개' });
    }
    return pages;
  }

  function hiHtml(it) {
    var inner = '<span class="v545-ic ' + catCls(it.cat) + '" aria-hidden="true">' +
      (it.iconHref ? '<svg class="ic" aria-hidden="true" focusable="false"><use href="' + esc(it.iconHref) + '"></use></svg>' : '') + '</span>' +
      '<b class="v545-hi-l">' + it.labelHtml + '</b>';
    var a = it.attrs || {};
    var at = 'class="v545-hi" data-menu-id="' + esc(it.id) + '" data-cat="' + esc(it.cat) + '" aria-label="' + esc(it.aria) + '"';
    if (a.href) at += ' href="' + esc(a.href) + '"';
    if (a.target) at += ' target="' + esc(a.target) + '" rel="' + esc(a.rel || 'noopener noreferrer') + '"';
    if (a.dataGo) at += ' data-go="' + esc(a.dataGo) + '"';
    if (a.dataQact) at += ' data-qact="' + esc(a.dataQact) + '"';
    if (a.umMode) at += ' data-um-mode="' + esc(a.umMode) + '"';
    if (a.onclick) at += ' onclick="' + esc(a.onclick) + '"';
    return '<a ' + at + '>' + inner + '</a>';
  }

  function buildHero() {
    var pages = buildPages();
    if (!pages || !pages.length) return null;
    var total = pages.length;
    var menuN = pages.reduce(function (n, p) { return n + p.items.length; }, 0);
    var el = D.createElement('div');
    el.id = 'v545Hero';
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', '핵심 바로가기 — 통합 지도와 전체 메뉴 ' + menuN + '개');
    el.__v546pages = total;
    var cnt = txt($('umCount')) || '385곳 · 경계 240';
    var cntShort = String(cnt).split('·')[0].trim() || cnt;
    var trackHtml = pages.map(function (pg, i) {
      return '<div class="v545-page' + (i === 0 ? ' is-cur' : '') + '" data-page="' + i + '" role="group" aria-label="' + esc(pg.label) + '">' + pg.items.map(hiHtml).join('') + '</div>';
    }).join('');
    var dotsHtml = '';
    for (var d = 0; d < total; d++) dotsHtml += '<i class="v545-dot' + (d === 0 ? ' is-on' : '') + '" style="--x:' + (6 + d * 12) + 'px"></i>';
    el.innerHTML =
      '<button type="button" class="v545-map" id="v545MapCard" data-v545-go="map" aria-label="통합 지도 전체화면으로 열기">' +
        '<span class="v545-map-k">지도</span>' +
        '<span class="v545-map-pin" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 21.4s6.8-6.1 6.8-11.3a6.8 6.8 0 1 0-13.6 0C5.2 15.3 12 21.4 12 21.4Z"/><circle cx="12" cy="10" r="2.5"/></svg></span>' +
      '</button>' +
      '<div class="v545-his" id="v545His">' +
        '<div class="v545-vp" id="v545HeroVp" role="group" aria-roledescription="carousel" aria-label="전체 메뉴 — 좌우로 넘겨 보세요">' +
          '<div class="v545-track" id="v545HeroTrack">' + trackHtml + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="v545-nav" id="v545HeroNav" role="group" aria-label="메뉴 페이지 이동">' +
        '<button type="button" class="v545-nb is-off" id="v545HeroPrev" aria-label="이전 메뉴 페이지" aria-disabled="true"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg></button>' +
        '<div class="v545-nav-c">' +
          '<div class="v545-dots" id="v545HeroDots" aria-hidden="true"><div class="v545-dotwin"><div class="v545-dottrack" id="v545HeroDotTrack">' + dotsHtml + '</div></div></div>' +
          '<button type="button" class="v545-count" id="v545HeroCount" aria-label="전체 메뉴 열기 — 현재 1 / ' + total + '페이지">1 / ' + total + '</button>' +
        '</div>' +
        '<button type="button" class="v545-nb" id="v545HeroNext" aria-label="다음 메뉴 페이지"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7"/></svg></button>' +
      '</div>';
    return el;
  }

  /* ── v546 · 히어로 4×2 좌우 스와이프 — iOS 스프링(얼음 위를 미끄러지듯 쫀쫀하게) ───── */
  function initHeroCarousel() {
    var vp = $('v545HeroVp');
    if (!vp || vp.__v545car) return;
    /* v551 · 페이지 인디케이터가 #v545His 밖(히어로 전체폭 줄)으로 나와 키보드 ←/→ 를 히어로 전체에서 받는다 */
    var root = $('v545Hero') || $('v545His');
    var track = $('v545HeroTrack');
    var dotsWrap = $('v545HeroDots');
    if (!root || !track || !dotsWrap) return;
    vp.__v545car = 1;

    var dotTrack = $('v545HeroDotTrack');
    var countBtn = $('v545HeroCount');
    var prevBtn = $('v545HeroPrev');
    var nextBtn = $('v545HeroNext');
    var pages = qsa('.v545-page', track);
    var dots = qsa('.v545-dot', dotTrack || dotsWrap);
    var cur = 0, vw = 0, offX = 0;
    var spring = null, drag = null, dragRaf = 0;
    var suppressClick = false, suppressTimer = 0;

    var STIFF = 195, DAMP = 27.2;
    var W0 = Math.sqrt(STIFF), ZETA = DAMP / (2 * W0), WD = W0 * Math.sqrt(Math.max(0.0001, 1 - ZETA * ZETA));
    var A_DEC = ZETA * W0;
    var REST_X = 0.15, REST_V = 4, SLOP = 5, FLICK = 0.32, DIST = 0.25, RUBBER = 0.28, VMAX = 6000;

    var reduceMQ = null; try { reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)'); } catch (e) {}
    function reduced() {
      try { if (D.documentElement.getAttribute('data-motion') === 'reduce') return true; } catch (e0) {}
      return !!(reduceMQ && reduceMQ.matches);
    }
    function nPages() { return Math.max(1, pages.length); }
    function width() { if (!vw) vw = vp.clientWidth || 1; return vw || 1; }
    function nearestPage(x) { return Math.max(0, Math.min(nPages() - 1, Math.round(-x / width()))); }
    function applyX(x) { track.style.transform = 'translate3d(' + (Math.round(x * 100) / 100) + 'px, 0, 0)'; }

    function paintDots(i, force) {
      i = Math.max(0, Math.min(nPages() - 1, i));
      if (i === cur && !force) return;
      cur = i;
      var total = nPages();
      for (var k = 0; k < dots.length; k++) dots[k].classList.toggle('is-on', k === i);
      /* 활성 점이 늘 가운데 오도록 5점 윈도우를 밀어 준다 */
      var WIN = 5;
      var start = total <= WIN ? 0 : Math.max(0, Math.min(i - 2, total - WIN));
      if (dotTrack) dotTrack.style.transform = 'translate3d(' + (-start * 12) + 'px, 0, 0)';
      if (countBtn) {
        countBtn.textContent = (i + 1) + ' / ' + total;
        countBtn.setAttribute('aria-label', '전체 메뉴 열기 — 현재 ' + (i + 1) + ' / ' + total + '페이지');
      }
      if (prevBtn) {
        var pOff = i <= 0;
        prevBtn.classList.toggle('is-off', pOff);
        prevBtn.setAttribute('aria-disabled', pOff ? 'true' : 'false');
      }
      if (nextBtn) {
        var nOff = i >= total - 1;
        nextBtn.classList.toggle('is-off', nOff);
        nextBtn.setAttribute('aria-disabled', nOff ? 'true' : 'false');
      }
      for (var pk = 0; pk < pages.length; pk++) pages[pk].classList.toggle('is-cur', pk === i);
    }

    function springAt(d0, v0, t) {
      var e = Math.exp(-A_DEC * t), c = Math.cos(WD * t), sn = Math.sin(WD * t);
      var B = (v0 + A_DEC * d0) / WD;
      return e * (d0 * c + B * sn);
    }
    function springVelAt(d0, v0, t) {
      var e = Math.exp(-A_DEC * t), c = Math.cos(WD * t), sn = Math.sin(WD * t);
      var B = (v0 + A_DEC * d0) / WD;
      return e * ((B * WD - A_DEC * d0) * c - (d0 * WD + A_DEC * B) * sn);
    }
    function restT(d0, v0) {
      for (var t = 1 / 240; t <= 2.4; t += 1 / 240) {
        if (Math.abs(springAt(d0, v0, t)) < REST_X && Math.abs(springVelAt(d0, v0, t)) < REST_V) return t;
      }
      return 0.6;
    }
    function buildFrames(fromX, targetX, v0) {
      var d0 = fromX - targetX, T = restT(d0, v0);
      var N = Math.max(8, Math.min(120, Math.ceil(T * 120)));
      var step = T / N, frames = [];
      for (var i = 0; i <= N; i++) {
        var x = i === 0 ? fromX : (i === N ? targetX : targetX + springAt(d0, v0, i * step));
        frames.push({ transform: 'translate3d(' + (Math.round(x * 100) / 100) + 'px, 0, 0)' });
      }
      return { frames: frames, T: T, N: N, d0: d0 };
    }
    function animT(st) {
      var t = (performance.now() - st.t0) / 1000;
      if (st.anim) { try { var ct = st.anim.currentTime; if (typeof ct === 'number') t = ct / 1000; } catch (e) {} }
      if (!(t > 0)) t = 0;
      return t > st.T ? st.T : t;
    }
    function animX(st) { return st.targetX + springAt(st.d0, st.v0, animT(st)); }
    function stopSpring() {
      var st = spring;
      if (st) {
        spring = null;
        var x = animX(st);
        offX = x; applyX(x);
        if (st.anim) { st.anim.onfinish = null; st.anim.oncancel = null; try { st.anim.cancel(); } catch (e) {} }
        vp.classList.remove('is-settling');
      }
      return offX;
    }
    function finishSpring(st, instant) {
      if (spring === st) spring = null;
      offX = st.targetX;
      applyX(st.targetX);
      if (st.anim) { st.anim.onfinish = null; st.anim.oncancel = null; try { st.anim.cancel(); } catch (e) {} }
      vp.classList.remove('is-settling');
      paintDots(st.page, true);
      window.__v545car = { page: st.page, x: Math.round(st.targetX * 100) / 100, at: Math.round(performance.now()), mode: instant ? 'instant' : 'spring', v0: Math.round(st.v0), waapi: !!st.waapi };
    }
    function springTo(targetX, page, v0, fromX) {
      stopSpring();
      var vRaw = v0 || 0;
      var d0 = fromX - targetX;
      if (d0 !== 0 && vRaw !== 0 && vRaw * d0 < 0) {
        var vLim = 0.9 * A_DEC * Math.abs(d0);
        if (Math.abs(vRaw) > vLim) vRaw = (vRaw > 0 ? 1 : -1) * vLim;
      }
      var st = { targetX: targetX, page: page, d0: d0, v0: vRaw, t0: performance.now(), T: 0, anim: null, frames: 0, waapi: false };
      spring = st;
      paintDots(page, true);
      if (reduced() || typeof track.animate !== 'function') { finishSpring(st, true); return; }
      var b = buildFrames(fromX, targetX, vRaw);
      st.d0 = b.d0; st.T = b.T; st.frames = b.N;
      var anim;
      try { anim = track.animate(b.frames, { duration: Math.max(1, Math.round(b.T * 1000)), easing: 'linear', fill: 'forwards' }); }
      catch (e) { finishSpring(st, true); return; }
      st.anim = anim; st.waapi = true; st.t0 = performance.now();
      anim.onfinish = function () { if (spring === st) finishSpring(st, false); };
      anim.oncancel = function () { if (spring === st) finishSpring(st, true); };
      vp.classList.add('is-settling');
    }

    function goTo(i, smooth) {
      i = Math.max(0, Math.min(nPages() - 1, i));
      var targetX = -i * width();
      if (drag) { drag = null; vp.classList.remove('is-dragging'); if (dragRaf) { cancelAnimationFrame(dragRaf); dragRaf = 0; } }
      var fromX = spring ? stopSpring() : offX;
      if (smooth === false || reduced()) {
        stopSpring(); offX = targetX; applyX(targetX); paintDots(i, true);
        window.__v545car = { page: i, x: Math.round(targetX * 100) / 100, at: Math.round(performance.now()), mode: 'instant' };
        return;
      }
      var dist = targetX - fromX, v0 = 0;
      if (Math.abs(dist) > 1) v0 = (dist > 0 ? 1 : -1) * Math.min(900, Math.abs(dist) * 2.4);
      springTo(targetX, i, v0, fromX);
    }

    function rubber(d, w) { return (d * RUBBER) / (1 + d / (w * 1.25)); }
    function rubberSlope(over, w) { var t = 1 + over / (w * 1.25); return RUBBER / (t * t); }
    function boundX(raw, w, n) {
      var minX = -(n - 1) * w;
      if (raw > 0) return rubber(raw, w);
      if (raw < minX) return minX - rubber(minX - raw, w);
      return raw;
    }
    function releaseVelocity(samples, tNow) {
      var n = samples.length; if (n < 2) return 0;
      var last = samples[n - 1];
      if (tNow - last.t > 100) return 0;
      var sw = 0, st = 0, sx = 0, stt = 0, stx = 0;
      for (var i = n - 1; i >= 0; i--) {
        var s = samples[i], age = last.t - s.t;
        if (age > 90 && i < n - 1) break;
        var wgt = Math.exp(-age / 30), tt = (s.t - last.t) / 1000;
        sw += wgt; st += wgt * tt; sx += wgt * s.x; stt += wgt * tt * tt; stx += wgt * tt * s.x;
      }
      var den = sw * stt - st * st;
      if (den < 1e-12) return 0;
      var v = (sw * stx - st * sx) / den;
      if (!isFinite(v)) return 0;
      return Math.max(-VMAX, Math.min(VMAX, v));
    }
    function armSuppress() {
      suppressClick = true; clearTimeout(suppressTimer);
      suppressTimer = setTimeout(function () { suppressClick = false; }, 160);
    }
    function findTouch(list, id) {
      if (!list) return null;
      for (var i = 0; i < list.length; i++) if (list[i].identifier === id) return list[i];
      return null;
    }
    function dragStart(clientX, clientY, id, kind) {
      if (drag) return;
      if (!vw) vw = vp.clientWidth || 1;
      var wasFlying = !!spring;
      var xNow = spring ? stopSpring() : offX;
      drag = { id: id, kind: kind, froze: wasFlying, x0: clientX, y0: clientY, basePage: nearestPage(xNow), anchorX: xNow, anchorC: clientX, lastC: clientX, locked: false, axis: '', dx: 0, samples: [{ t: performance.now(), x: clientX }] };
    }
    function dragMove(clientX, clientY, tNow) {
      var d = drag; if (!d) return;
      var dx = clientX - d.x0, dy = clientY - d.y0;
      d.lastC = clientX;
      if (!d.locked) {
        if (d.axis === 'y') return;
        if (Math.abs(dx) < SLOP && Math.abs(dy) < SLOP) return;
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) >= SLOP) {
          d.locked = true; d.axis = 'x';
          d.anchorX = offX; d.anchorC = clientX;
          vp.classList.add('is-dragging');
        } else if (Math.abs(dy) >= SLOP) { d.axis = 'y'; return; }
        else return;
      }
      if (d.axis !== 'x') return;
      d.dx = dx;
      var s = d.samples; s.push({ t: tNow, x: clientX });
      while (s.length > 2 && tNow - s[0].t > 160) s.shift();
      if (!dragRaf) dragRaf = requestAnimationFrame(dragTick);
    }
    function dragTick() {
      dragRaf = 0; var d = drag; if (!d || !d.locked) return;
      var w = width(), n = nPages();
      var raw = d.anchorX + (d.lastC - d.anchorC);
      var vis = boundX(raw, w, n);
      offX = vis; applyX(vis);
      var near = nearestPage(vis);
      if (near !== cur) paintDots(near, false);
    }
    function dragEnd(cancelled) {
      var d = drag; if (!d) return;
      drag = null;
      if (dragRaf) { cancelAnimationFrame(dragRaf); dragRaf = 0; }
      vp.classList.remove('is-dragging');
      if (!d.locked) {
        if (d.froze) armSuppress();
        var pt = nearestPage(offX), tx = -pt * width();
        if (Math.abs(offX - tx) > 0.5 && !reduced()) springTo(tx, pt, 0, offX);
        else if (Math.abs(offX - tx) > 0.01) { stopSpring(); offX = tx; applyX(tx); paintDots(pt, true); }
        return;
      }
      armSuppress();
      var w = width(), n = nPages(), now = performance.now();
      var raw = d.anchorX + (d.lastC - d.anchorC);
      var minX = -(n - 1) * w, over = raw > 0 ? raw : (raw < minX ? minX - raw : 0);
      var vis = boundX(raw, w, n);
      offX = vis; applyX(vis);
      var v = cancelled ? 0 : releaseVelocity(d.samples, now);
      if (over > 0) v *= rubberSlope(over, w);
      var vx = v / 1000, dir = 0;
      if (Math.abs(vx) >= FLICK) dir = vx < 0 ? 1 : -1;
      else if (Math.abs(d.dx) >= w * DIST) dir = d.dx < 0 ? 1 : -1;
      var target = Math.max(0, Math.min(n - 1, d.basePage + dir));
      springTo(-target * w, target, v, vis);
    }

    vp.addEventListener('touchstart', function (e) {
      if (!e.touches || e.touches.length !== 1) { if (drag && drag.kind === 'touch') dragEnd(true); return; }
      if (drag) return;
      var t = e.touches[0];
      dragStart(t.clientX, t.clientY, t.identifier, 'touch');
    }, { passive: true });
    vp.addEventListener('touchmove', function (e) {
      if (!drag || drag.kind !== 'touch') return;
      var t = findTouch(e.touches, drag.id); if (!t) return;
      dragMove(t.clientX, t.clientY, performance.now());
      if (drag && drag.locked && e.cancelable) e.preventDefault();
    }, { passive: false });
    function touchEnd(e) {
      if (!drag || drag.kind !== 'touch') return;
      if (e.type === 'touchcancel') { dragEnd(true); return; }
      var t = findTouch(e.changedTouches, drag.id); if (!t) return;
      if (drag.locked && t.clientX !== drag.lastC) dragMove(t.clientX, t.clientY, performance.now());
      dragEnd(false);
    }
    W.addEventListener('touchend', touchEnd, { passive: true });
    W.addEventListener('touchcancel', touchEnd, { passive: true });

    W.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      if (!e.target || !vp.contains(e.target)) return;
      if (drag) return;
      dragStart(e.clientX, e.clientY, e.pointerId, 'mouse');
    }, { passive: true });
    W.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      if (!drag || drag.kind !== 'mouse' || e.pointerId !== drag.id) return;
      dragMove(e.clientX, e.clientY, performance.now());
    }, { passive: true });
    W.addEventListener('pointerup', function (e) {
      if (e.pointerType !== 'mouse') return;
      if (!drag || drag.kind !== 'mouse' || e.pointerId !== drag.id) return;
      if (drag.locked) dragMove(e.clientX, e.clientY, performance.now());
      dragEnd(false);
    }, { passive: true });
    W.addEventListener('pointercancel', function (e) {
      if (e.pointerType !== 'mouse') return;
      if (!drag || drag.kind !== 'mouse' || e.pointerId !== drag.id) return;
      dragEnd(true);
    }, { passive: true });
    vp.addEventListener('dragstart', function (e) { e.preventDefault(); });

    W.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !(t === vp || (vp.contains && vp.contains(t)))) return;
      if (suppressClick) {
        suppressClick = false; clearTimeout(suppressTimer);
        e.preventDefault(); e.stopPropagation();
        try { e.stopImmediatePropagation(); } catch (e0) {}
      }
    }, true);

    /* 키보드·스크린리더로 다른 페이지 아이콘에 포커스가 가면 그 페이지로 넘겨 준다(overflow:hidden 안에서 포커스가 스크롤을 밀지 않게) */
    vp.addEventListener('focusin', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('.v545-hi') : null;
      if (!a) return;
      var pg = a.closest('.v545-page');
      var idx = pg ? Number(pg.getAttribute('data-page')) : 0;
      if (isFinite(idx) && idx !== cur) goTo(idx);
      try { vp.scrollLeft = 0; } catch (e0) {}
    });
    if (prevBtn) prevBtn.addEventListener('click', function (e) { e.preventDefault(); goTo((spring ? spring.page : cur) - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function (e) { e.preventDefault(); goTo((spring ? spring.page : cur) + 1); });
    if (countBtn) countBtn.addEventListener('click', function (e) {
      e.preventDefault();
      if (typeof W.sg5OpenAllMenu === 'function') { try { W.sg5OpenAllMenu(); } catch (e0) {} }
    });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo((spring ? spring.page : cur) + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goTo((spring ? spring.page : cur) - 1); }
    });

    var rt = false;
    W.addEventListener('resize', function () {
      var wNow = vp.clientWidth;
      if (rt || !wNow) return;
      if (vw && wNow === vw) return;
      rt = true;
      setTimeout(function () {
        rt = false;
        if (drag) return;
        stopSpring();
        vw = vp.clientWidth || 1;
        var p = Math.max(0, Math.min(nPages() - 1, cur));
        offX = -p * vw;
        applyX(offX);
        paintDots(p, true);
      }, 120);
    });

    window.sg5HeroCarousel = {
      goTo: goTo,
      next: function () { goTo(cur + 1); },
      prev: function () { goTo(cur - 1); },
      page: function () { return cur; },
      state: function () { return { page: cur, x: Math.round(offX * 100) / 100, w: width(), pages: nPages(), dragging: !!drag, spring: !!spring, reduced: reduced() }; }
    };
    window.sg5HeroSettle = function () {
      if (drag) return cur;
      if (spring) stopSpring();
      var p = nearestPage(offX), tx = -p * width();
      offX = tx; applyX(tx); paintDots(p, true);
      return p;
    };

    requestAnimationFrame(function () {
      vw = vp.clientWidth || 1;
      pages = qsa('.v545-page', track);
      dots = qsa('.v545-dot', dotTrack || dotsWrap);
      offX = 0; applyX(0); paintDots(0, true);
    });
  }

  function buildQuick6() {
    var el = D.createElement('div');
    el.id = 'v545Quick6';
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', '빠른 메뉴 6개');
    el.innerHTML = QUICK6.map(function (it) {
      return '<button type="button" class="v545-q6i" data-v545-go="' + esc(it.go) + '" aria-label="' + esc(it.aria) + '">' +
        '<span class="v545-ic ' + catCls(it.cat) + '" aria-hidden="true">' + ico(it.icon) + '</span><b>' + esc(it.label) + '</b></button>';
    }).join('');
    return el;
  }

  /* ── 섹션 껍데기 ─────────────────────────────────────────────────────── */
  function chipHtml(ns, val, label, on) {
    return '<button type="button" class="v545-chip' + (on ? ' is-on' : '') + '" aria-pressed="' + (on ? 'true' : 'false') +
      '" data-v545-tab="' + ns + ':' + val + '">' + label + '</button>';
  }
  function moreHtml(go, label) {
    return '<button type="button" class="v545-more" data-v545-go="' + esc(go) + '">' + label + ' <i aria-hidden="true">›</i></button>';
  }

  function buildSections() {
    var pane = $('pane-home');
    if (!pane) return;

    if (!$('v545SecMy')) {
      var my = D.createElement('div');
      my.id = 'v545SecMy';
      my.innerHTML =
        '<div class="v545-plain-h"><span class="v545-sh-t v545-sh-static" role="heading" aria-level="2">내 리포트</span>' +
          '<span class="v545-sh-c" id="v545MyCnt"></span></div>' +
        '<div id="v545SchedSlot"></div><div id="v545MySlot"></div>';
      pane.appendChild(my);
    }

    if (!$('v545SecComm')) {
      var comm = D.createElement('section');
      comm.className = 'section v545-sec';
      comm.id = 'v545SecComm';
      comm.setAttribute('aria-labelledby', 'v545CommT');
      comm.innerHTML =
        '<div class="v545-sh"><button type="button" class="v545-sh-t" id="v545CommT" data-v545-go="comments">소통 · 사랑방 <i aria-hidden="true">›</i></button>' +
          '<span class="v545-sh-c" id="v545CommCnt"></span></div>' +
        '<div class="v545-chips" role="group" aria-label="소통 글 종류">' +
          chipHtml('comm', 'latest', '최신글', true) + chipHtml('comm', 'qa', 'Q&amp;A', false) + '</div>' +
        '<div class="v545-list" id="v545CommList" aria-live="polite"></div>' +
        moreHtml('comments', '전체보기');
      pane.appendChild(comm);
    }

    if (!$('v545SecDocs')) {
      var docs = D.createElement('section');
      docs.className = 'section v545-sec';
      docs.id = 'v545SecDocs';
      docs.setAttribute('aria-labelledby', 'v545DocsT');
      docs.innerHTML =
        '<div class="v545-sh"><button type="button" class="v545-sh-t" id="v545DocsT" data-v545-go="archive">고시·공고 · 자료실 <i aria-hidden="true">›</i></button>' +
          '<span class="v545-sh-c" id="v545DocsCnt"></span></div>' +
        '<div class="v545-chips" role="group" aria-label="고시·공고·자료 종류">' +
          chipHtml('docs', 'gosi', '고시', true) + chipHtml('docs', 'notice', '공고', false) + chipHtml('docs', 'docs', '자료', false) + '</div>' +
        '<div class="v545-list" id="v545DocsList" aria-live="polite"></div>' +
        moreHtml('archive', '전체보기');
      pane.appendChild(docs);
    }

    if (!$('v545SecNews')) {
      var news = D.createElement('section');
      news.className = 'section v545-sec';
      news.id = 'v545SecNews';
      news.setAttribute('aria-labelledby', 'v545NewsT');
      news.innerHTML =
        '<div class="v545-sh"><button type="button" class="v545-sh-t" id="v545NewsT" data-v545-go="news">오늘의 신문 <i aria-hidden="true">›</i></button>' +
          '<span class="v545-sh-c" id="v545NewsCnt"></span></div>' +
        '<div class="v576-filterbar" id="v576NewsChips" role="group" aria-label="오늘의 신문 분야 필터" hidden></div>' +
        '<div class="v545-list" id="v545NewsList" aria-live="polite"></div>' +
        '<div class="v571-news-acts" id="v545NewsActs">' +
          '<button type="button" class="v571-news-fold" id="v545NewsCollapse" data-v545-more="news-fold" aria-controls="v545NewsList" hidden>접기 <i aria-hidden="true">⌃</i></button>' +
          '<button type="button" class="v571-news-more" id="v545NewsMore" data-v545-more="news" aria-controls="v545NewsList" aria-expanded="false">더보기 <i aria-hidden="true">›</i></button>' +
        '</div>' +
        '<div id="v545NewsHidden" hidden></div>';
      pane.appendChild(news);
    }

    if (!$('v545SecMarket')) {
      var mkt = D.createElement('section');
      mkt.className = 'section v545-sec';
      mkt.id = 'v545SecMarket';
      mkt.setAttribute('aria-labelledby', 'v545MarketT');
      mkt.innerHTML =
        '<div class="v545-sh"><button type="button" class="v545-sh-t" id="v545MarketT" data-v545-go="daily">' + MKT_FLAME_SVG + '신고가 · 실거래 <i aria-hidden="true">›</i></button>' +
          '<span class="v545-sh-c" id="v545MarketCnt"></span></div>' +
        '<div class="v576-date-badges" id="v576DateBadges" aria-label="데이터 기준일" hidden></div>' +
        '<div class="v566-nhmeta" id="v545MarketMeta" hidden></div>' +
        '<div class="v576-filterbar" id="v576NhChips" role="group" aria-label="신고가 지역구 필터" hidden></div>' +
        '<div class="v545-list" id="v545MarketList" aria-live="polite"></div>' +
        '<button type="button" class="v545-more" id="v545MarketMore" data-v545-more="market">전체보기 <i aria-hidden="true">›</i></button>';
      pane.appendChild(mkt);
    }

    /* v576 — 오늘의 신문 sticky 접기 알약 (기사 8건 이상 펼친 상태에서 카드가 보이는 동안만) */
    if (!$('v576NewsPill')) {
      var pill = D.createElement('button');
      pill.type = 'button';
      pill.id = 'v576NewsPill';
      pill.className = 'v576-news-pill';
      pill.hidden = true;
      pill.setAttribute('data-v576-news-pill', '1');
      pill.setAttribute('aria-label', '오늘의 신문 기사 접기 — 카드 맨 위로 이동');
      pill.innerHTML = '접기 <i aria-hidden="true">⌃</i>';
      (D.body || D.documentElement).appendChild(pill);
    }

    if (!$('v545SecStudy')) {
      var study = D.createElement('section');
      study.className = 'section v545-sec';
      study.id = 'v545SecStudy';
      study.setAttribute('aria-labelledby', 'v545StudyT');
      study.innerHTML =
        '<div class="v545-sh"><span class="v545-sh-t v545-sh-static" id="v545StudyT" role="heading" aria-level="2">재개발 스터디</span>' +
          '<span class="v545-sh-c">주제별 바로가기</span></div>' +
        STUDY.map(function (gr) {
          return '<div class="v545-study-g"><div class="v545-study-h">' + esc(gr.g) + '</div><div class="v545-study-cs">' +
            gr.items.map(function (it) {
              return '<button type="button" class="v545-chip" data-v545-go="' + esc(it[1]) + '">' + esc(it[0]) + '</button>';
            }).join('') + '</div></div>';
        }).join('');
      pane.appendChild(study);
    }
  }

  /* ── 배치 ─────────────────────────────────────────────────────────────── */
  /* v562(2027-01-01 사용자 요청) — 오늘의 신문(#v545SecNews, 썸네일·요약 지면)을 내 리포트 바로 아래로 올리고
     (위쪽 텍스트 전용 #v559NewsCard 는 v559 에서 제거), 소통·사랑방(#v545SecComm)은 홈 맨 아래(반응 바 바로 위)로 내린다.
     시세·실거래 뒤에는 v565 구·군 타일 카토그램(#v565Carto → 동별 미니 타일)이 온다.
     v567(2027-01-01) — 사용자 요청("이건 없애도 되겠네.")으로 v562 대표 아파트 신고가(#v562High)는 없앴다. */
  var ORDER = ['sg5HomeTop', 'v545SecMy', 'v545SecNews', 'v545SecDocs', 'v545SecMarket',
    'v565Carto',
    'location', 'walkCommute', 'schoolLife', 'v545SecStudy', 'sg5TopHubSlot',
    'sg5AsmEntry', 'sg5ContactCard', 'sg5HomeMore', 'v545SecComm', 'reactBar'];

  function ensureLayout() {
    if (applying) return;
    var pane = $('pane-home');
    if (!pane) return;
    var top = $('sg5HomeTop');
    if (!top) return;
    applying = true;
    try {
      /* ① 상단 카드 안: 속보 슬롯 → 히어로 → 6아이콘 */
      var slot = $('sg5TopTickerSlot');
      if (slot && slot.parentNode !== top) top.insertBefore(slot, top.firstChild);
      var hero = $('v545Hero');
      if (!hero) { hero = buildHero(); if (hero) top.appendChild(hero); }
      var q6 = $('v545Quick6');
      if (!q6) { q6 = buildQuick6(); top.appendChild(q6); }
      if (hero.parentNode !== top) top.appendChild(hero);
      if (q6.parentNode !== top) top.appendChild(q6);
      var seq = [slot, hero, q6].filter(function (n) { return !!n; });
      for (var i = 1; i < seq.length; i++) {
        if (seq[i].previousElementSibling !== seq[i - 1]) top.insertBefore(seq[i], seq[i - 1].nextSibling);
      }
      if (slot && top.firstElementChild !== slot) top.insertBefore(slot, top.firstChild);

      /* ② 흩어진 블록을 제자리로 — 지우지 않고 옮긴다 */
      var mr = $('myReport'), mySlot = $('v545MySlot');
      if (mr && mySlot && mr.parentNode !== mySlot) mySlot.appendChild(mr);
      var sch = $('sg5TopSchedule'), sSlot = $('v545SchedSlot');
      if (sch && sSlot && sch.parentNode !== sSlot) sSlot.appendChild(sch);
      var tn = $('sg5TopNews'), nHid = $('v545NewsHidden');
      if (tn) {
        tn.hidden = true;
        tn.classList.add('sg5-hide-v545');
        if (nHid && tn.parentNode !== nHid) nHid.appendChild(tn);
      }
      var aq = $('anQuick');
      if (aq) {
        aq.classList.add('sg5-hide-v545');
        aq.setAttribute('aria-hidden', 'true');
      }
      var mapCnt = $('v545MapCnt');
      if (mapCnt) {
        var c = txt($('umCount')) || '385곳 · 경계 240';
        var cs = String(c).split('·')[0].trim() || c;
        if (mapCnt.textContent !== cs) mapCnt.textContent = cs;
      }

      /* ③ 피드 섹션·기존 섹션 순서 */
      buildSections();
      var prev = null;
      ORDER.forEach(function (id) {
        var el = $(id);
        if (!el) return;
        if (el.parentNode !== pane) pane.appendChild(el);
        if (prev) { if (el.previousElementSibling !== prev) pane.insertBefore(el, prev.nextSibling); }
        else if (pane.firstElementChild !== el) pane.insertBefore(el, pane.firstElementChild);
        prev = el;
      });
    } catch (e) {
    } finally {
      applying = false;
    }
  }

  /* ── 데이터 읽기 ─────────────────────────────────────────────────────── */
  function communityList() {
    try { if (typeof W.sg5CommunityTop === 'function') return W.sg5CommunityTop() || []; } catch (e) {}
    return [];
  }
  function newsSections() {
    return W._SG5_NEWS_ALL_SECTIONS || (W.SG5_NEWS_TODAY && W.SG5_NEWS_TODAY.sections) || [];
  }
  /* v576 — 지면 전체를 섹션 순서대로 편 번호(gi = 지면 NEWS_ITEMS 인덱스)와 함께 펼친다.
     분야 필터로 줄여도 data-v545-ni 는 이 gi 를 그대로 싣기 때문에 openNewsModal(gi) 가 맞는다. */
  function newsEntries() {
    var out = [], gi = 0;
    newsSections().forEach(function (s) {
      (s && s.items ? s.items : []).forEach(function (it) {
        if (it && it.title) { out.push({ it: it, gi: gi, cat: (s && s.name) || it.categoryName || '' }); gi++; }
      });
    });
    return out;
  }
  function newsFlat() { return newsEntries().map(function (e) { return e.it; }); }
  function newsCatList() {
    var seen = {}, cats = [];
    newsEntries().forEach(function (e) { if (e.cat && !seen[e.cat]) { seen[e.cat] = 1; cats.push(e.cat); } });
    return cats;
  }
  function newsFilteredCount() {
    var all = newsEntries();
    if (!newsCat) return all.length;
    var n = 0;
    for (var i = 0; i < all.length; i++) { if (all[i].cat === newsCat) n++; }
    return n;
  }
  var archiveCache = null;
  function archiveData() {
    var arch = $('archive');
    if (!arch) return archiveCache || { gosi: [], notice: [], docs: [] };
    var out = { gosi: [], notice: [], docs: [] };
    qsa('#docTimeline .dtl-item', arch).forEach(function (li) {
      var d = txt(li.querySelector('.dtl-date')), t = txt(li.querySelector('.dtl-t')), b = txt(li.querySelector('.dtl-badge'));
      if (t) out.gosi.push({ k: '고시' + (b ? ' · ' + b : ''), d: d, t: t });
    });
    var arcNotice = [];
    qsa('.arc-card', arch).forEach(function (c) {
      var cat = txt(c.querySelector('.arc-cat'));
      var t = txt(c.querySelector('.arc-title')).replace(/\s*·\s*\d{4}\.\s*\d{1,2}\.\s*\d{1,2}\.?$/, '');
      if (t && cat.indexOf('공지') > -1) arcNotice.push({ k: cat, d: '', t: t });
    });
    qsa('.arc-slot .pdf-doc-card', arch).forEach(function (c) {
      var cat = txt(c.querySelector('.post-cat')), t = txt(c.querySelector('.post-title'));
      var meta = txt(c.querySelector('.post-meta span:last-child'));
      var slot = c.closest ? c.closest('.arc-slot') : null;
      var scat = slot ? (slot.getAttribute('data-cat') || '') : '';
      var it = { k: cat || (scat === 'doc' ? '공문 · 회의록' : '설계 · 인허가'), d: meta, t: t };
      if (t) out.docs.push(it);
      if (t && scat === 'doc') out.notice.push({ k: '공문 · 회의록', d: meta, t: t });
    });
    out.notice = arcNotice.concat(out.notice);
    archiveCache = out;
    return out;
  }

  /* ── 그리기 ──────────────────────────────────────────────────────────── */
  function setHTML(host, h) {
    if (!host) return;
    if (host.__v545sig === h) return;
    host.__v545sig = h;
    host.innerHTML = h;
  }

  function paintComm() {
    var host = $('v545CommList');
    if (!host) return;
    var cnt = $('v545CommCnt');
    var h = '';
    if (state.comm === 'latest') {
      var list = communityList().filter(function (p) { return p && (p.title || p.body); });
      if (cnt) cnt.textContent = list.length ? ('최근 ' + Math.min(list.length, 3) + '건') : '';
      if (!list.length) {
        h += '<div class="v545-note"><b>사랑방 글을 불러오는 중입니다</b><span>전체보기에서 사랑방을 열면 최신 글과 지난 사랑방 글을 볼 수 있어요.</span></div>';
      } else {
        h += list.slice(0, 3).map(function (p) {
          var title = String(p.title || p.body || '').replace(/\s+/g, ' ').trim();
          var body = p.title ? String(p.body || '').replace(/\s+/g, ' ').trim() : '';
          var who = p.nick || '조합원';
          var ago = '';
          try { if (typeof W.sg5CommunityAgo === 'function') ago = W.sg5CommunityAgo(p.created_at) || ''; } catch (e) {}
          var kind = p.legacy ? '지난 사랑방' : (p.cat === '질문' ? '질문' : '자유');
          var meta = [kind, who, ago].filter(Boolean).join(' · ');
          return '<button type="button" class="v545-li" data-v545-cid="' + esc(p.id) + '">' +
            '<span class="v545-li-b"><span class="v545-li-k">' + esc(meta) + '</span>' +
            '<span class="v545-li-t">' + esc(title) + '</span>' +
            (body ? '<span class="v545-li-d">' + esc(clampStr(body, 84)) + '</span>' : '') +
            '</span></button>';
        }).join('');
      }
    } else {
      var qa = qsa('#qaList .qa-item');
      if (qa.length) {
        if (cnt) cnt.textContent = '질문 ' + qa.length + '건';
        h += qa.slice(0, 3).map(function (it) {
          var badge = txt(it.querySelector('.qa-badge')), nick = txt(it.querySelector('.qa-nick')), date = txt(it.querySelector('.qa-date'));
          var q = txt(it.querySelector('.qa-q')), a = txt(it.querySelector('.qa-a'));
          return '<button type="button" class="v545-li" data-v545-go="sg5QaBox">' +
            '<span class="v545-li-b"><span class="v545-li-k">' + esc([badge, nick, date].filter(Boolean).join(' · ')) + '</span>' +
            '<span class="v545-li-t">' + esc(q) + '</span>' +
            (a ? '<span class="v545-li-d">' + esc(clampStr(a, 90)) + '</span>' : '') + '</span></button>';
        }).join('');
      } else if (qs('#qaList .qa-empty-fail')) {
        if (cnt) cnt.textContent = '';
        h += '<div class="v545-note"><b>질문·답변함은 지금 백업(정적) 화면이라 불러오지 못했어요</b>' +
          '<span>온라인 저장소에 연결되면 질문과 관리자 답변이 이 자리에 표시됩니다. 급한 궁금증은 자주 묻는 질문(FAQ)을 먼저 확인해 보세요.</span>' +
          '<div class="v545-note-acts"><button type="button" class="v545-chip" data-v545-go="faq">자주 묻는 질문</button>' +
          '<button type="button" class="v545-chip" data-v545-go="sg5QaBox">질문·답변함 열기</button></div></div>';
      } else {
        if (cnt) cnt.textContent = '';
        h += '<div class="v545-note"><b>질문을 불러오는 중입니다…</b></div>';
      }
    }
    setHTML(host, h);
  }

  function paintDocs() {
    var host = $('v545DocsList');
    if (!host) return;
    var data = archiveData();
    var key = state.docs;
    var list = (data[key] || []).slice();
    if (key === 'gosi') list.reverse();  /* 최신 고시가 위로 */
    var cnt = $('v545DocsCnt');
    if (cnt) cnt.textContent = list.length ? list.length + '건' : '';
    if (!list.length) {
      setHTML(host, '<div class="v545-note"><b>자료를 불러오는 중입니다…</b></div>');
      return;
    }
    setHTML(host, list.slice(0, 3).map(function (it) {
      return '<button type="button" class="v545-li" data-v545-doc="' + esc(key) + '">' +
        '<span class="v545-li-b"><span class="v545-li-k">' + esc(it.k + (it.d ? ' · ' + it.d : '')) + '</span>' +
        '<span class="v545-li-t">' + esc(it.t) + '</span></span></button>';
    }).join(''));
  }

  /* v571 — 오늘의 신문 더보기/접기 버튼 상태. 처음 3건 / 누를 때마다 5건씩 / 다 펼치면 `접기`,
     일부만 펼쳤으면 `접기 | 더보기 (N건 더)` 두 버튼. */
  function paintNewsMore(total) {
    var acts = $('v545NewsActs'), more = $('v545NewsMore'), fold = $('v545NewsCollapse');
    if (!acts || !more || !fold) return;
    var shown = Math.min(newsShown, total);
    var remain = Math.max(0, total - shown);
    if (!total || remain <= 0) {
      more.hidden = true;
      var canFold = shown > NEWS_HOME_ROWS;
      fold.hidden = !canFold;
      fold.classList.toggle('is-solo', canFold);
      if (canFold) fold.innerHTML = '접기 <i aria-hidden="true">⌃</i>';
    } else {
      more.hidden = false;
      fold.hidden = !(shown > NEWS_HOME_ROWS);
      fold.classList.remove('is-solo');
      fold.innerHTML = '접기 <i aria-hidden="true">⌃</i>';
      more.innerHTML = '더보기 <span class="v571-cnt">(' + remain + '건 더)</span> <i aria-hidden="true">›</i>';
      more.setAttribute('aria-expanded', shown > NEWS_HOME_ROWS ? 'true' : 'false');
      more.setAttribute('aria-label', '뉴스 더보기, ' + remain + '건 남음');
    }
    acts.hidden = more.hidden && fold.hidden;
  }

  /* v576 — 오늘의 신문 분야 필터 칩: 실제 로드된 기사 카테고리로 동적 생성 (`전체` + 건수) */
  function paintNewsChips() {
    var box = $('v576NewsChips');
    if (!box) return;
    var all = newsEntries();
    var cats = newsCatList();
    if (newsCat && cats.indexOf(newsCat) === -1) newsCat = '';
    if (!all.length) {
      if (!box.hidden) box.hidden = true;
      if (box.__sig !== '') { box.__sig = ''; box.innerHTML = ''; }
      return;
    }
    var counts = {}, total = 0;
    all.forEach(function (e) { counts[e.cat] = (counts[e.cat] || 0) + 1; total++; });
    var sig = cats.map(function (c) { return c + ':' + counts[c]; }).join('|') + '#' + newsCat;
    if (box.__sig === sig) { if (box.hidden) box.hidden = false; return; }
    box.__sig = sig;
    box.hidden = false;
    var keep = box.scrollLeft;
    var h = '<button type="button" class="v576-chip' + (!newsCat ? ' is-on' : '') + '" data-v576-news-cat="" aria-pressed="' + (!newsCat ? 'true' : 'false') + '">전체 <em>' + total + '</em></button>';
    cats.forEach(function (c) {
      var on = newsCat === c;
      h += '<button type="button" class="v576-chip' + (on ? ' is-on' : '') + '" data-v576-news-cat="' + esc(c) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(c) + ' <em>' + (counts[c] || 0) + '</em></button>';
    });
    box.innerHTML = h;
    box.scrollLeft = keep;
  }

  /* v576 — 오늘의 신문 sticky 접기 알약: 8건 이상 펼친 상태 + 카드가 화면 안에 있을 때만 */
  function updateNewsPill() {
    var pill = $('v576NewsPill');
    if (!pill) return;
    var show = false;
    try {
      if ((D.body.getAttribute('data-rv-tab') || 'home') === 'home') {
        var shown = Math.min(newsShown, newsFilteredCount());
        if (shown >= 8) {
          var sec = $('v545SecNews');
          if (sec) {
            var r = sec.getBoundingClientRect();
            var vh = W.innerHeight || 800;
            if (r.top < vh - 90 && r.bottom > 140) show = true;
          }
        }
      }
    } catch (e) { show = false; }
    if (pill.hidden !== !show) pill.hidden = !show;
  }
  function queuePill() {
    if (pillRaf) return;
    try {
      pillRaf = requestAnimationFrame(function () { pillRaf = 0; updateNewsPill(); });
    } catch (e) { pillRaf = 0; updateNewsPill(); }
  }
  /* 접기 — 3건으로 복귀. smooth=true(알약) 면 카드 맨 위로 부드럽게 이동 */
  function foldNews(smooth) {
    var total = newsFilteredCount();
    newsShown = Math.min(NEWS_HOME_ROWS, total);
    newsNewFrom = -1;
    paintNews();
    var sec = $('v545SecNews');
    if (sec) {
      var reduced = false;
      try {
        if (D.documentElement.getAttribute('data-motion') === 'reduce') reduced = true;
        else if (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches) reduced = true;
      } catch (er) {}
      var ny = Math.max(0, sec.getBoundingClientRect().top + (W.pageYOffset || W.scrollY || 0) - 60);
      try { W.scrollTo({ top: ny, left: 0, behavior: (smooth && !reduced) ? 'smooth' : 'auto' }); }
      catch (e2) { W.scrollTo(0, ny); }
    }
    updateNewsPill();
  }

  function newsRowHtml(it, idx) {
    var meta = [it.categoryName, it.source].filter(Boolean).join(' · ');
    var sum = String(it.summary || '').replace(/\s+/g, ' ').trim();
    var img = it.image
      ? '<img class="v545-thumb" src="' + esc(it.image) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">'
      : '';
    return '<button type="button" class="v545-li" data-v545-ni="' + idx + '" aria-label="' + esc(it.title) + ' — 기사 열기">' +
      '<span class="v545-li-b"><span class="v545-li-k">' + esc(meta) + '</span>' +
      '<span class="v545-li-t">' + esc(it.title) + '</span>' +
      (sum ? '<span class="v545-li-d">' + esc(clampStr(sum, 96)) + '</span>' : '') +
      '</span>' + img + '</button>';
  }

  function paintNews() {
    var host = $('v545NewsList');
    if (!host) return;
    var all = newsEntries();
    var totalAll = all.length;
    /* 지면이 새로 오면(건수 변화) 처음 3건 상태로 되돌린다 */
    if (totalAll !== newsTotalSeen) {
      newsTotalSeen = totalAll;
      newsShown = NEWS_HOME_ROWS;
      newsNewFrom = -1;
    }
    var cats = newsCatList();
    if (newsCat && cats.indexOf(newsCat) === -1) newsCat = '';
    var list = newsCat ? all.filter(function (e) { return e.cat === newsCat; }) : all;
    var total = list.length;
    if (newsShown > total) newsShown = total;
    if (newsShown < NEWS_HOME_ROWS) newsShown = Math.min(NEWS_HOME_ROWS, total);
    paintNewsChips();
    paintNewsMore(total);
    var cnt = $('v545NewsCnt');
    if (cnt) cnt.textContent = total ? total + '건' : '';
    if (!totalAll) {
      setHTML(host, '<div class="v545-note"><b>지면을 불러오는 중입니다…</b></div>');
      updateNewsPill();
      return;
    }
    if (!total) {
      setHTML(host, '<div class="v545-note"><b>' + esc(newsCat) + ' 기사가 아직 없습니다</b><span>다른 분야를 골라 보세요.</span></div>');
      updateNewsPill();
      return;
    }
    var show = Math.min(newsShown, total);
    var fromNew = newsNewFrom;
    setHTML(host, list.slice(0, show).map(function (e) { return newsRowHtml(e.it, e.gi); }).join(''));
    if (fromNew >= 0) {
      qsa('[data-v545-ni]', host).forEach(function (el, k) {
        if (k >= fromNew) el.classList.add('v571-new');
      });
    }
    newsNewFrom = -1;
    updateNewsPill();
  }

  /* v566 — 부산 전체 최신 신고가 (data/busan-newhigh-daily.json — scripts/build_busan_newhigh.py build_daily).
     국토부 실거래 상세 스냅샷(data/apts)에서 단지·평형 구간별 '직전 최고가 경신' 거래만 추려
     계약일 최신순으로 담은 파일. 아실 일일 스냅샷(data/asil)에는 단지별 직전 최고가·갱신 여부가 없다. */
  function loadNewHighDaily() {
    if (newhighCache || newhighLoading) return;
    if (Date.now() < newhighRetryAt) return;
    newhighLoading = true;
    newhighFailed = false;
    fetch('data/busan-newhigh-daily.json?v=5690', { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('http_' + r.status); return r.json(); })
      .then(function (j) {
        newhighLoading = false;
        newhighCache = j && Array.isArray(j.items) ? j : { items: [] };
        paintMarket();
      })
      .catch(function () {
        newhighLoading = false;
        newhighFailed = true;
        newhighRetryAt = Date.now() + 8000;
        paintMarket();
      });
  }

  function dotD(s) { return String(s || '').replace(/-/g, '.'); }
  function dotS(s) { var p = String(s || '').split('-'); return p.length === 3 ? p[1] + '.' + p[2] : String(s || ''); }
  function pct1(v) { return (isFinite(Number(v)) ? Number(v) : 0).toFixed(1); }

  /* 미니 스파크라인 — 그 단지·평형 구간의 최근 1년 실거래 흐름(계약일 x축·금액 y축), 오른쪽 끝 점이 신고가.
     색은 CSS 클래스(.v566-sp-*)가 라이트/다크 테마를 따라간다(v562 스파크라인과 같은 식).
     v580 — SVG 좌표계(viewBox 62×38)는 그대로 두고 컨테이너(.v566-spark 90×55 · 360 이하 80×50)가 비례 확대한다. */
  function nhSparkSvg(it) {
    var pts = (it.series || []).filter(function (p) { return p && p[1]; });
    if (pts.length < 2) return '';
    var Wd = 62, Hd = 38, pT = 5, pB = 6, pL = 4, pR = 6;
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
    var h = '<svg class="v566-sp-svg" viewBox="0 0 ' + Wd + ' ' + Hd + '" width="' + Wd + '" height="' + Hd + '" aria-hidden="true" focusable="false">';
    h += '<path class="v566-sp-area" d="' + area + '"/>';
    h += '<path class="v566-sp-line" d="' + line + '"/>';
    if (xy.length <= 24) {
      xy.slice(0, -1).forEach(function (c) { h += '<circle class="v566-sp-pt" cx="' + c[0] + '" cy="' + c[1] + '" r="1.2"/>'; });
    }
    var last = xy[xy.length - 1];
    h += '<circle class="v566-sp-halo" cx="' + last[0] + '" cy="' + last[1] + '" r="4.4"/>';
    h += '<circle class="v566-sp-dot" cx="' + last[0] + '" cy="' + last[1] + '" r="2.7"/>';
    h += '</svg>';
    return h;
  }

  function nhRow(it, idx) {
    var dt = dotD(it.date);
    var meta = it.g + ' ' + it.dong + ' · 전용 ' + it.area + '㎡(' + it.pyeong + '평) · ' + dt;
    var aria = it.g + ' ' + it.dong + ' ' + it.name + ', 전용 ' + it.area + '제곱미터 ' + it.pyeong + '평, 신고가 ' + it.priceText + ', ' + dt +
      ' 계약, 직전 최고 ' + it.prevText + ' 대비 ' + it.diffText + ' 상승 ' + pct1(it.chgPct) + '퍼센트. 단지 상세 보기';
    return '<button type="button" class="v545-li v566-nh" data-v545-nh="' + idx + '" aria-label="' + esc(aria) + '">' +
      '<span class="v566-nh-k">' + esc(meta) + '</span>' +
      '<span class="v566-nh-b">' +
        '<span class="v566-nh-t">' + esc(it.name) + '</span>' +
        '<span class="v566-nh-p"><b>' + esc(it.priceText) + '</b><em class="v566-up">▲ +' + esc(it.diffText) + ' (+' + esc(pct1(it.chgPct)) + '%)</em></span>' +
        '<span class="v566-prev">직전 최고 ' + esc(it.prevText) + ' · ' + esc(dotD(it.prevDate)) + '</span>' +
      '</span>' +
      '<span class="v566-spark" aria-hidden="true">' + nhSparkSvg(it) + '</span>' +
    '</button>';
  }

  /* v576 — 아실 공개 스냅샷 기준일 (data/asil/1-price-26.json 의 fetchedAt → KST 날짜 MM.DD) */
  function loadAsilDate() {
    if (asilDate || asilLoading) return;
    if (Date.now() < asilRetryAt) return;
    asilLoading = true;
    fetch('data/asil/1-price-26.json?v=5760', { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('http_' + r.status); return r.json(); })
      .then(function (j) {
        asilLoading = false;
        var d = '';
        if (j && j.fetchedAt) {
          var t = new Date(j.fetchedAt);
          if (!isNaN(t.getTime())) {
            var k = new Date(t.getTime() + 9 * 3600 * 1000);
            d = ('0' + (k.getUTCMonth() + 1)).slice(-2) + '.' + ('0' + k.getUTCDate()).slice(-2);
          }
        }
        if (!d && j && j.period) {
          var m = String(j.period).match(/([0-9]{4})\.([0-9]{2})\.([0-9]{2})\s*$/);
          if (m) d = m[2] + '.' + m[3];
        }
        if (d) { asilDate = d; paintDateBadges(); }
        else { asilRetryAt = Date.now() + 30000; }
      })
      .catch(function () { asilLoading = false; asilRetryAt = Date.now() + 15000; });
  }

  /* v576 — 「시세·실거래」 데이터 기준일 배지: 국토부 실거래(asOf) · 아실(MM.DD). 없으면 배지 줄을 숨긴다. */
  function paintDateBadges() {
    var el = $('v576DateBadges');
    if (!el) return;
    var nhAsOf = newhighCache && newhighCache.asOf ? dotD(newhighCache.asOf) : '';
    var parts = '';
    if (nhAsOf) parts += '<span class="v576-db">국토부 실거래 <b>' + esc(nhAsOf) + '</b></span>';
    if (asilDate) parts += '<span class="v576-db">아실 <b>' + esc(asilDate) + '</b></span>';
    if (!parts) {
      if (!el.hidden) el.hidden = true;
      if (el.innerHTML) el.innerHTML = '';
      el.__sig = '';
      return;
    }
    var h = '<span class="v576-db-lb">데이터 기준일</span>' + parts;
    if (el.__sig !== h) { el.__sig = h; el.innerHTML = h; }
    if (el.hidden) el.hidden = false;
  }

  /* v576 — 신고가 구 필터: 데이터에 있는 구를 건수 많은 순으로 동적 생성 */
  function nhItems() { return (newhighCache && Array.isArray(newhighCache.items)) ? newhighCache.items : []; }
  function nhGuCounts() {
    var counts = {}, arr = nhItems();
    arr.forEach(function (it) { if (it && it.g) counts[it.g] = (counts[it.g] || 0) + 1; });
    var list = Object.keys(counts).sort(function (a, b) { return (counts[b] - counts[a]) || String(a).localeCompare(String(b), 'ko'); });
    return { counts: counts, list: list };
  }
  function paintNhChips() {
    var box = $('v576NhChips');
    if (!box) return;
    var gc = nhGuCounts();
    if (nhGu && !gc.counts[nhGu]) nhGu = '';
    if (!gc.list.length) {
      if (!box.hidden) box.hidden = true;
      if (box.__sig !== '') { box.__sig = ''; box.innerHTML = ''; }
      return;
    }
    var total = nhItems().length;
    var sig = gc.list.map(function (g) { return g + ':' + gc.counts[g]; }).join('|') + '#' + nhGu;
    if (box.__sig === sig) { if (box.hidden) box.hidden = false; return; }
    box.__sig = sig;
    box.hidden = false;
    var keep = box.scrollLeft;
    var h = '<button type="button" class="v576-chip' + (!nhGu ? ' is-on' : '') + '" data-v576-nh-gu="" aria-pressed="' + (!nhGu ? 'true' : 'false') + '">전체 <em>' + total + '</em></button>';
    gc.list.forEach(function (g) {
      var on = nhGu === g;
      h += '<button type="button" class="v576-chip' + (on ? ' is-on' : '') + '" data-v576-nh-gu="' + esc(g) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(g) + ' <em>' + gc.counts[g] + '</em></button>';
    });
    box.innerHTML = h;
    box.scrollLeft = keep;
  }

  function setMarketMore(filteredTotal) {
    var more = $('v545MarketMore');
    if (!more) return;
    var n = typeof filteredTotal === 'number' ? filteredTotal : nhItems().length;
    if (!n || n <= NH_HOME_ROWS) { if (!more.hidden) more.hidden = true; return; }
    if (more.hidden) more.hidden = false;
    more.innerHTML = nhExpanded ? '접기 <i aria-hidden="true">⌃</i>'
      : ('전체 신고가 ' + n + '건 보기 <i aria-hidden="true">›</i>');
    more.setAttribute('aria-expanded', nhExpanded ? 'true' : 'false');
  }

  /* v569 — 「시세·실거래」는 신고가 리스트만. 헤더 오른쪽 = 오늘 기준(asOf) · N건, 그 아래 두 줄 안내
     (계약일 범위·최신 계약일 / 국토부 실거래 · 직전 최고가 경신만). 홈 4행 + 전체 펼침.
     v576 — 데이터 기준일 배지 · 구 필터 칩을 더한다. 칩으로 걸러도 행의 data-v545-nh 는
     원래 items 인덱스 그대로여서 행 클릭 → 단지 상세 시트가 그대로 동작한다. */
  function paintMarket() {
    var host = $('v545MarketList');
    if (!host) return;
    var cnt = $('v545MarketCnt');
    var metaEl = $('v545MarketMeta');
    loadAsilDate();
    paintDateBadges();
    if (!newhighCache) {
      loadNewHighDaily();
      if (cnt) cnt.textContent = '';
      setMarketMore(0);
      paintNhChips();
      setHTML(host, newhighFailed
        ? '<div class="v545-note"><b>신고가를 불러오지 못했어요</b><span>잠시 뒤 다시 열거나 전체보기에서 확인해 주세요.</span></div>'
        : '<div class="v545-note"><b>오늘의 신고가를 불러오는 중입니다…</b></div>');
      return;
    }
    var all = nhItems();
    var gc = nhGuCounts();
    if (nhGu && !gc.counts[nhGu]) nhGu = '';
    paintNhChips();
    var indexed = [];
    for (var i = 0; i < all.length; i++) { if (!nhGu || all[i].g === nhGu) indexed.push({ it: all[i], i: i }); }
    var nShow = indexed.length;
    var asOf = newhighCache.asOf ? dotD(newhighCache.asOf) : '';
    if (cnt) cnt.textContent = nShow ? (asOf ? asOf + ' 기준 ' : '') + nShow + '건' : '';
    if (metaEl) {
      if (all.length) {
        var rc = newhighCache.recent || {};
        metaEl.hidden = false;
        metaEl.innerHTML = '<span class="v566-nhmeta-l">계약일 ' + esc(dotD(rc.from)) + '~' + esc(dotS(rc.to)) +
          ' · 최신 ' + esc(dotD(newhighCache.latestDate)) + '</span>' +
          '<span class="v566-nhmeta-l">국토부 실거래 · 12개월 3건↑ 중 직전 최고가 경신만</span>';
      } else {
        metaEl.hidden = true;
        metaEl.textContent = '';
      }
    }
    setMarketMore(nShow);
    if (!all.length) {
      setHTML(host, '<div class="v545-note"><b>표시할 신고가가 없습니다</b><span>전체보기에서 주변 시세를 확인해 주세요.</span></div>');
      return;
    }
    if (!nShow) {
      setHTML(host, '<div class="v545-note"><b>' + esc(nhGu) + ' 신고가가 없습니다</b><span>전체 구를 골라 보세요.</span></div>');
      return;
    }
    var show = nhExpanded ? indexed : indexed.slice(0, NH_HOME_ROWS);
    setHTML(host, show.map(function (x) { return nhRow(x.it, x.i); }).join(''));
  }

  function paintAll() {
    try { paintComm(); } catch (e) {}
    try { paintDocs(); } catch (e) {}
    try { paintNews(); } catch (e) {}
    try { paintMarket(); } catch (e) {}
  }
  function paintSoon() {
    clearTimeout(paintTimer);
    paintTimer = setTimeout(function () { paintAll(); }, 120);
  }

  /* ── 이동 ─────────────────────────────────────────────────────────────── */
  function goTarget(go) {
    if (!go) return;
    try {
      if (go === 'map') {
        if (typeof W.sg5OpenMap === 'function') { W.sg5OpenMap(); return; }
        var mc = $('sg5MapEntryCard'); if (mc) { mc.click(); return; }
        return;
      }
      if (go === 'comic') {
        if (W.sg5Comic && typeof W.sg5Comic.open === 'function') { W.sg5Comic.open(0); return; }
        var cb = qs('#sg5ComicCard [data-sg5cc-open]');
        if (cb && cb.isConnected) { cb.click(); return; }
        if (typeof W.sg5JumpTo === 'function') W.sg5JumpTo('news');
        return;
      }
      if (go === 'allmenu') {
        if (typeof W.sg5OpenAllMenu === 'function') W.sg5OpenAllMenu();
        return;
      }
      if (go === 'bigdata') {
        if (W.sg5SearchGo && typeof W.sg5SearchGo.mda === 'function') { W.sg5SearchGo.mda('region', 'mda-s4'); return; }
        if (typeof W.sg5JumpTo === 'function') W.sg5JumpTo('sg5PresaleAnalysis');
        return;
      }
      if (go === 'law') { W.open(LAW_URL, '_blank', 'noopener'); return; }
      if (go === 'mySheet') {
        if (typeof W.sg5OpenMySheet === 'function') { W.sg5OpenMySheet(true); return; }
      }
      if (typeof W.sg5JumpTo === 'function') { W.sg5JumpTo(go); return; }
      if (typeof W.phGo === 'function') { W.phGo(go); return; }
    } catch (e) {}
  }

  function setTab(ns, val) {
    if (ns === 'comm' || ns === 'docs') state[ns] = val;
    qsa('#pane-home [data-v545-tab]').forEach(function (b) {
      var parts = String(b.getAttribute('data-v545-tab') || '').split(':');
      var on = parts[0] === ns && parts[1] === val;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    paintAll();
  }

  /* ── 클릭 ─────────────────────────────────────────────────────────────── */
  function onClick(e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t || !t.closest('#pane-home')) return;
    var tabBtn = t.closest('[data-v545-tab]');
    if (tabBtn) {
      var pair = String(tabBtn.getAttribute('data-v545-tab') || '').split(':');
      e.preventDefault();
      setTab(pair[0], pair[1]);
      return;
    }
    /* v576 — 오늘의 신문 분야 필터 칩 */
    var ncat = t.closest('[data-v576-news-cat]');
    if (ncat) {
      e.preventDefault();
      var cat = ncat.getAttribute('data-v576-news-cat') || '';
      if (cat === newsCat) return;
      newsCat = cat;
      newsShown = NEWS_HOME_ROWS;
      newsNewFrom = -1;
      paintNews();
      return;
    }
    /* v576 — 신고가 구 필터 칩 */
    var ngu = t.closest('[data-v576-nh-gu]');
    if (ngu) {
      e.preventDefault();
      var gu = ngu.getAttribute('data-v576-nh-gu') || '';
      if (gu === nhGu) return;
      nhGu = gu;
      nhExpanded = false;   /* 구를 바꾸면 목록은 기본 4행으로 */
      paintMarket();
      return;
    }
    var cid = t.closest('[data-v545-cid]');
    if (cid) {
      e.preventDefault();
      var id = cid.getAttribute('data-v545-cid');
      /* 지난 사랑방(읽기 전용) 글은 S.loaded 가 false 라 sg5CommunityOpen 이 열지 못한다.
         커뮤니티 피드의 실제 카드를 눌러 상세 시트를 연다(리스너는 그 섹션에 붙어 있어
         탭이 잠들어 떼어 둔 상태여도 그대로 동작한다). */
      var card = null;
      try { card = qs('#sg5cmFeed [data-cm-post="' + String(id).replace(/"/g, '\\"') + '"]'); } catch (er0) { card = null; }
      if (card) { card.click(); return; }
      if (typeof W.sg5CommunityOpen === 'function') { try { W.sg5CommunityOpen(id); return; } catch (er) {} }
      goTarget('comments');
      return;
    }
    var doc = t.closest('[data-v545-doc]');
    if (doc) {
      e.preventDefault();
      goTarget(doc.getAttribute('data-v545-doc') === 'gosi' ? 'docTimeline' : 'archive');
      return;
    }
    var ni = t.closest('[data-v545-ni]');
    if (ni) {
      e.preventDefault();
      var nidx = Number(ni.getAttribute('data-v545-ni'));
      if (isFinite(nidx) && typeof W.openNewsModal === 'function') { try { W.openNewsModal(nidx); return; } catch (er) {} }
      goTarget('news');
      return;
    }
    /* v566 — 신고가 행 클릭 → 기존 단지 상세 시트 (v576: data-v545-nh 는 원래 items 인덱스) */
    var nhr = t.closest('[data-v545-nh]');
    if (nhr) {
      e.preventDefault();
      var nidx2 = Number(nhr.getAttribute('data-v545-nh'));
      var nit = newhighCache && newhighCache.items ? newhighCache.items[nidx2] : null;
      if (nit) {
        try {
          if (W.sg5AptDetail && typeof W.sg5AptDetail.openByName === 'function') {
            W.sg5AptDetail.openByName(nit.name, nit.dong, nit.g);
            return;
          }
        } catch (enh) {}
      }
      goTarget('daily');
      return;
    }
    /* v571 — 오늘의 신문 더보기/접기 = 같은 카드 안에서 5건씩 인라인 확장 (화면 전환 없음)
       v576 — 분야 필터가 걸린 목록 기준으로 펼치고 접는다 */
    var mrm = t.closest('[data-v545-more]');
    if (mrm) {
      e.preventDefault();
      var mkind = mrm.getAttribute('data-v545-more');
      if (mkind === 'news' || mkind === 'news-fold') {
        var ntotal = newsFilteredCount();
        if (!ntotal) return;
        if (mkind === 'news') {
          var prevShown = Math.min(newsShown, ntotal);
          newsShown = Math.min(ntotal, prevShown + NEWS_MORE_STEP);
          newsNewFrom = prevShown;
          paintNews();
        } else {
          foldNews(false);
        }
        return;
      }
      /* v569 — 시세·실거래 더보기 버튼 = 신고가 전체 펼침/접기 (다른 탭이 없어져 실거래 화면 이동 분기 삭제) */
      var was = nhExpanded;
      nhExpanded = !nhExpanded;
      paintMarket();
      if (was && !nhExpanded) {
        var secM = $('v545SecMarket');
        if (secM) { try { W.scrollTo(0, Math.max(0, secM.getBoundingClientRect().top + W.scrollY - 60)); } catch (es) {} }
      }
      return;
    }
    var go = t.closest('[data-v545-go]');
    if (go) {
      e.preventDefault();
      goTarget(go.getAttribute('data-v545-go'));
      return;
    }
  }

  /* ── 하단 탭바 유리 — 홈에서는 iOS 뉴트럴 글래스로 (v309가 inline !important로 칠한 뒤 덮는다) ── */
  function skinTabbar() {
    var inner = qs('.rv-tabbar .rv-tabbar-in');
    if (!inner) return;
    var home = (D.body.getAttribute('data-rv-tab') || 'home') === 'home';
    if (home) {
      if (!inner.__v545skin) {
        inner.__v545skin = {
          bi: inner.style.getPropertyValue('background-image'),
          bc: inner.style.getPropertyValue('background-color'),
          bd: inner.style.getPropertyValue('border'),
          bs: inner.style.getPropertyValue('box-shadow')
        };
      }
      var dark = D.documentElement.getAttribute('data-theme') === 'dark';
      var wantBi = dark ? 'linear-gradient(180deg,rgba(28,28,30,.94) 0%,rgba(18,18,20,.92) 100%)' : 'linear-gradient(180deg,rgba(255,255,255,.92) 0%,rgba(245,245,247,.88) 100%)';
      var wantBd = dark ? '1px solid rgba(255,255,255,.10)' : '1px solid rgba(60,60,67,.10)';
      var wantBs = dark ? '0 14px 32px -16px rgba(0,0,0,.7), inset 0 1px 0 rgba(255,255,255,.12)' : '0 12px 30px -16px rgba(0,0,0,.18), inset 0 1px 0 rgba(255,255,255,.9)';
      if (inner.style.getPropertyValue('background-image') !== wantBi) inner.style.setProperty('background-image', wantBi, 'important');
      inner.style.setProperty('background-color', 'transparent', 'important');
      inner.style.setProperty('border', wantBd, 'important');
      inner.style.setProperty('box-shadow', wantBs, 'important');
      if (!inner.__v545obs) {
        inner.__v545obs = 1;
        try {
          new MutationObserver(function () {
            if (inner.__v545busy) return;
            inner.__v545busy = 1;
            setTimeout(function () { inner.__v545busy = 0; skinTabbar(); }, 0);
          }).observe(inner, { attributes: true, attributeFilter: ['style'] });
        } catch (e) {}
      }
    } else if (inner.__v545skin) {
      var o = inner.__v545skin; inner.__v545skin = null;
      inner.style.setProperty('background-image', o.bi || '', 'important');
      inner.style.setProperty('background-color', o.bc || 'transparent', 'important');
      inner.style.setProperty('border', o.bd || '', 'important');
      inner.style.setProperty('box-shadow', o.bs || '', 'important');
    }
  }

  /* ── 감시 ─────────────────────────────────────────────────────────────── */
  function observe(id, fn, opts) {
    var el = $(id);
    if (!el || el.__v545obs) return;
    el.__v545obs = 1;
    try { new MutationObserver(fn).observe(el, opts || { childList: true }); } catch (e) {}
  }
  function onLayoutMut() {
    clearTimeout(moTimer);
    moTimer = setTimeout(function () { ensureLayout(); paintSoon(); }, 100);
  }

  function start() {
    if (!$('pane-home')) { setTimeout(start, 80); return; }
    injectCss();
    ensureLayout();
    initHeroCarousel();
    skinTabbar();
    paintAll();
    try {
      new MutationObserver(function () { skinTabbar(); queuePill(); }).observe(D.body, { attributes: true, attributeFilter: ['data-rv-tab'] });
    } catch (e) {}

    [60, 180, 420, 900, 1600, 2600, 4000, 6000, 8500].forEach(function (ms) {
      setTimeout(function () { injectCss(); ensureLayout(); initHeroCarousel(); skinTabbar(); paintAll(); }, ms);
    });

    observe('pane-home', onLayoutMut);
    observe('sg5HomeTop', onLayoutMut);
    observe('sg5cmFeed', paintSoon);
    observe('qaList', paintSoon);
    observe('dlFeed', paintSoon);
    observe('newsPaperRoot', function () { clearTimeout(paintTimer); paintTimer = setTimeout(function () { ensureLayout(); paintAll(); }, 180); });

    D.addEventListener('click', onClick, false);

    /* v576 — 오늘의 신문 sticky 접기 알약: 누르면 3건으로 접고 카드 맨 위로 부드럽게 이동.
       스크롤할 때마다(카드가 화면 안에 있고 8건 이상 펌쳤는지) 보임 여부를 맞춘다. */
    D.addEventListener('click', function (e) {
      var p = e.target && e.target.closest ? e.target.closest('[data-v576-news-pill]') : null;
      if (!p) return;
      e.preventDefault();
      foldNews(true);
    }, false);
    W.addEventListener('scroll', queuePill, { passive: true });
    W.addEventListener('resize', queuePill);

    /* 사랑방 로드 완료 → 홈 미리보기 갱신 */
    try {
      var origFeed = W.phFeedRender;
      if (typeof origFeed === 'function' && !origFeed.__v545) {
        W.phFeedRender = function () {
          var r = origFeed.apply(this, arguments);
          try { paintComm(); } catch (e) {}
          return r;
        };
        W.phFeedRender.__v545 = 1;
      }
    } catch (e) {}

    D.addEventListener('visibilitychange', function () {
      if (!D.hidden) {
        injectCss(); ensureLayout(); paintAll();
        if (!newhighCache && !newhighLoading) { newhighRetryAt = 0; loadNewHighDaily(); }
        if (!asilDate && !asilLoading) { asilRetryAt = 0; loadAsilDate(); }
        queuePill();
      }
    });
    W.addEventListener('hashchange', function () { setTimeout(function () { injectCss(); ensureLayout(); paintAll(); }, 200); });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
})();
