/* ═══════════════════════════════════════════════════════════════════════════
   v338 → v350 · 오늘의 재개발 만화 — 코너 · 크게 보기(4·6·8·10컷) · 1분 상식 연계 · 공유
   ───────────────────────────────────────────────────────────────────────────
   [요청] 2026-12-13 사용자
     · "시큰둥 길쭉 고양이" 병맛 4컷 만화를 오늘의 신문과 함께 매일 단톡방에
       보낼 수 있게 해 달라.  →  오늘의 재개발 만화
     · (같은 날) "1분 재개발 상식과 연계해도 좋을 듯 … 꼭 4컷으로만 구성할 이유는
       없고 필요에 따라 6컷 8컷 10컷도 가능하면 좋겠어"
       → ④ 이름에서 '4컷'을 떼고 회차마다 컷 수를 데이터로 받는다
         ⑤ 세로로 긴 6·8·10컷도 폭에 맞춰 선명하게, 화면 안에서 스크롤해 읽는다
         ⑥ '1분 재개발 상식' 카드 ↔ 만화를 서로 오가게 잇는다
     · 단톡방에 함께 공유할 때 오늘 날씨도 같이 들어갔으면 좋겠다.
   ───────────────────────────────────────────────────────────────────────────
   [구성]
     ① 지면 안쪽 도입부(.np-subhead 바로 아래)에 만화 카드 하나.
        · 지면이 다시 그려져도(renderNewspaperScrap) 카드가 사라지지 않도록
          그 함수를 감싸 다시 붙인다. 신문 데이터가 아예 없을 때를 대비해
          #news 섹션에도 자리를 만든다.
     ② 카드를 누르면 전용 뷰어 — 이전 화/다음 화, 이미지 공유·저장,
        신문+만화+날씨 함께 공유.
     ③ ?view=comic 딥링크 — 단톡방 링크를 누르면 시세·뉴스 화면으로 들어와
        만화 뷰어가 바로 열린다. 닫으면 주소에서 view 파라미터를 지운다.
   ───────────────────────────────────────────────────────────────────────────
   [데이터 계약 — 매일 07:00 자동 작업이 이 형식으로 채운다]
     data/comics.json = [ { "ep":1, "date":"YYYY-MM-DD", "title":"…",
                            "summary":"…", "image":"assets/comics/epNN-YYYY-MM-DD.png",
                            "panels":4,                       ← 컷 수(선택, 없으면 4)
                            "topic":"1분 상식 · 비례율",       ← 주제 배지(선택)
                            "commonSenseId":"boryeoyul"      ← 연계 1분 상식 키(선택)
                          }, … ]
     · 맨 앞이 최신 화. 사이트는 ep·date 내림차순으로 정렬해 0번을 '오늘의 만화'로,
       나머지를 이전 화로 보여 준다. (정렬이 뒤집혀 들어와도 안전)
     · panels·topic·commonSenseId 는 모두 선택이다 — 예전(4컷 고정) 데이터도 그대로 뜬다.
       panels 가 없으면 컷 수를 적지 않고, topic 이 없으면 주제 배지를 그리지 않는다
       (모르는 것을 '4컷'으로 단정하지 않는다).
     · commonSenseId 는 index.html SG5_LESSON_POOL 의 항목 `key` 와 맞춘다.
       맞는 상식이 있으면 뷰어에 [관련 1분 상식] 단추가, 상식 카드에는 [만화로 보기] 단추가 붙는다.
     · data/*.json 은 서비스워커가 Network-First, 이미지는 Stale-While-Revalidate.
   ───────────────────────────────────────────────────────────────────────────
   [공유 경로]
     · 이미지: navigator.share({files}) → (전용 앱) SG5Android.shareImages
       → (둘 다 없으면) SG5Share.preview 미리보기 시트 → 저장 안내
     · 함께 공유: 오늘 헤드라인 5줄 + 만화 + 날씨 + ?view=comic 링크를
       미리보기 시트에 담아 복사/공유.
     · 날씨는 site 의 Open-Meteo 값(window.sg5Weather.data().busan 또는
       localStorage sg5.wx.v3)을 먼저 쓰고, 없으면 같은 API를 한 번 조회한다.
       오늘 날짜(daily[0].date)가 아닌 값은 쓰지 않는다 — 어제 예보를
       '오늘 날씨'로 보내지 않기 위해서. 실패하면 날씨 줄을 조용히 뺀다.
   ───────────────────────────────────────────────────────────────────────────
   [비상 스위치] ?nov338=1 — 이 모듈만 끈다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v338) return;
  window.__sg5v338 = 1;
  try { if (/[?&]nov338=1/.test(location.search)) { window.__sg5v338off = 1; return; } } catch (e) {}

  var W = window, D = document;
  /* v484 — 공유 링크는 지금 접속한 살아 있는 주소를 따른다 */
  var LINK = (typeof window.sg5LiveBase === 'function' ? window.sg5LiveBase() : 'https://kikikikida-source.github.io/seogeumsa5-guide/') + '?view=comic';
  var S = {
    items: null, idx: 0, open: false, openedAt: 0, closing: false,
    wx: '', wxTs: 0, wxFetching: false, imgTried: {}
  };

  function $(id) { return D.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function ico(id, cls) {
    return '<svg class="ic ' + (cls || '') + '" aria-hidden="true" focusable="false"><use href="#' + id + '"></use></svg>';
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function todayISO(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function dateLabel(iso) {
    var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return '';
    return m[1] + '. ' + Number(m[2]) + '. ' + Number(m[3]) + '.';
  }

  /* ── 날씨 코드(WMO) — 사이트 날씨 모듈과 같은 표기 ───────────────── */
  function wmoText(c) {
    if (c === 0) return '맑음';
    if (c === 1) return '대체로 맑음';
    if (c === 2) return '구름 조금';
    if (c === 3) return '흐림';
    if (c === 45 || c === 48) return '안개';
    if (c >= 51 && c <= 57) return '이슬비';
    if (c >= 61 && c <= 65) return '비';
    if (c === 66 || c === 67) return '어는 비';
    if (c >= 71 && c <= 77) return '눈';
    if (c >= 80 && c <= 82) return '소나기';
    if (c === 85 || c === 86) return '눈 소나기';
    if (c >= 95) return '천둥번개';
    return '';
  }
  function wmoIcon(c) {
    if (c === 0) return '☀️';
    if (c === 1 || c === 2) return '🌤️';
    if (c === 3) return '☁️';
    if (c === 45 || c === 48) return '🌫️';
    if (c >= 95) return '⛈️';
    if ((c >= 71 && c <= 77) || c === 85 || c === 86) return '🌨️';
    if (c >= 51 && c <= 67) return '🌧️';
    if (c >= 80 && c <= 82) return '🌦️';
    return '🌤️';
  }
  /* 미세먼지 등급 — 지면 배지와 같은 기준(환경부 PM10) */
  function pmGrade(v) {
    if (v == null || isNaN(v)) return '';
    if (v <= 30) return '좋음';
    if (v <= 80) return '보통';
    if (v <= 150) return '나쁨';
    return '매우나쁨';
  }

  /* ── 스타일 ─────────────────────────────────────────────────────── */
  var CSS = `
.sg5cc-card{margin:12px 0 8px}
.sg5cc-card-b{display:flex;gap:12px;align-items:center;width:100%;padding:11px 12px;
  border:1px solid #F1E4C6;border-radius:16px;
  background:linear-gradient(180deg,#FFFCF2 0%,#FFF6E1 100%);
  font-family:var(--sans,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Pretendard","Noto Sans KR",sans-serif);
  text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent;
  transition:transform .16s cubic-bezier(.32,.72,0,1),border-color .16s ease}
.sg5cc-card-b:active{transform:scale(.985)}
.sg5cc-card-b:focus-visible{outline:2px solid #1688F0;outline-offset:2px}
.sg5cc-th{flex:0 0 auto;width:74px;height:74px;border-radius:13px;overflow:hidden;
  background:#fff;border:1px solid rgba(60,50,30,.12);display:block}
.sg5cc-th img{width:100%;height:100%;object-fit:cover;object-position:top center;display:block}
.sg5cc-tx{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1 1 auto}
.sg5cc-kick{display:inline-flex;align-items:center;gap:5px;font-size:10.5px;font-weight:800;
  letter-spacing:.01em;color:#B4690E}
.sg5cc-kick i{display:inline-block;width:5px;height:5px;border-radius:50%;background:#F59E0B}
.sg5cc-h{margin:1px 0 0;font-size:14.5px;line-height:1.32;font-weight:800;color:#111827;
  letter-spacing:-.02em;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
.sg5cc-s{font-size:11.5px;line-height:1.45;color:#6B7280;
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.sg5cc-more{margin-top:3px;font-size:11px;font-weight:700;color:#0B72C4;display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:nowrap}
.sg5cc-more .sg5cc-go{flex:0 0 auto;margin-left:auto;white-space:nowrap;display:inline-flex;align-items:center;gap:3px}
.sg5cc-more .sg5cc-go i{font-style:normal;color:#8FB6DC;font-weight:700}
.sg5cc-more .sg5cc-tagchip{font-style:normal;flex:0 1 auto;max-width:64%;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
  font-size:10px;font-weight:800;color:#8A5A00;background:rgba(245,158,11,.13);border:1px solid rgba(245,158,11,.28);
  padding:1px 6px;border-radius:999px}
:root[data-theme="dark"] .sg5cc-more .sg5cc-tagchip{color:#FBBF24;background:rgba(251,191,36,.14);border-color:rgba(251,191,36,.3)}
:root[data-theme] .sg5cc-card-b{background:linear-gradient(180deg,#FFFCF2 0%,#FFF6E1 100%);border-color:#F1E4C6}
:root[data-theme="dark"] .sg5cc-card-b{background:linear-gradient(180deg,var(--sky-card-2,#10294E),var(--sky-card,#0C2040));border-color:var(--sky-line,rgba(56,189,248,.16))}
:root[data-theme="dark"] .sg5cc-th{background:#0B1830;border-color:rgba(125,211,252,.2)}
:root[data-theme="dark"] .sg5cc-kick{color:#FBBF24}
:root[data-theme="dark"] .sg5cc-h{color:#E8F2FB}
:root[data-theme="dark"] .sg5cc-s{color:#9FB6D0}
:root[data-theme="dark"] .sg5cc-more{color:#7DD3FC}

/* ── 뷰어 ─────────────────────────────────────────────── */
#sg5ComicModal{position:fixed;inset:0;z-index:9500;display:none;
  font-family:var(--sans,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Pretendard","Noto Sans KR",sans-serif);
  -webkit-text-size-adjust:100%;color:#0B1220}
#sg5ComicModal.is-open{display:block}
#sg5ComicModal *{box-sizing:border-box}
.sg5cc-win{position:absolute;inset:0;display:flex;flex-direction:column;
  background:#F6F8FB;transform:translate3d(100%,0,0);
  transition:transform 300ms cubic-bezier(.32,.72,0,1);will-change:transform}
#sg5ComicModal.is-in .sg5cc-win{transform:translate3d(0,0,0)}
#sg5ComicModal.is-out .sg5cc-win{transform:translate3d(100%,0,0);
  transition:transform 200ms cubic-bezier(.42,0,.94,.34)}
.sg5cc-top{display:flex;align-items:center;gap:10px;padding:calc(8px + env(safe-area-inset-top)) 14px 8px;
  background:rgba(255,255,255,.92);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
  border-bottom:1px solid rgba(15,23,42,.07)}
.sg5cc-x{flex:0 0 auto;width:34px;height:34px;display:grid;place-items:center;border:0;border-radius:50%;
  background:rgba(118,118,128,.12);color:#33415A;cursor:pointer}
.sg5cc-x .ic{width:17px;height:17px}
.sg5cc-top-tx{display:flex;flex-direction:column;gap:0;min-width:0}
.sg5cc-ttl{font-size:14px;font-weight:800;letter-spacing:-.02em;color:#0B1220}
.sg5cc-sub{font-size:11.5px;font-weight:600;color:#7C8CA1}
.sg5cc-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;
  padding:12px 14px 10px}
/* 세로로 긴 6·8·10컷 — 한 화면에 억지로 줄이지 않는다. 폭에 맞춰(402px 이면 402px)
   원본 비율 그대로 그리고, 길면 .sg5cc-scroll 안을 스크롤해 읽는다. */
.sg5cc-stage{background:#fff;border:1px solid rgba(15,23,42,.08);border-radius:16px;overflow:hidden;
  display:flex;align-items:flex-start;justify-content:center;min-height:120px}
.sg5cc-stage img{display:block;width:100%;height:auto;max-width:100%;max-height:none;object-fit:contain;
  background:#fff;image-rendering:auto}
.sg5cc-tags{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin:10px 2px 0}
.sg5cc-tag{font-size:10.5px;font-weight:800;letter-spacing:-.01em;color:#5A6B84;
  background:rgba(118,118,128,.11);border-radius:999px;padding:3px 8px}
.sg5cc-tag.topic{color:#8A5A00;background:rgba(245,158,11,.13);border:1px solid rgba(245,158,11,.26)}
.sg5cc-rel{display:flex;align-items:center;gap:8px;width:100%;margin:12px 0 0;padding:10px 12px;
  border:1px solid #D7E7F8;border-radius:13px;background:#F3F9FF;color:#0B5FBD;
  font-family:inherit;font-size:12px;font-weight:800;letter-spacing:-.01em;text-align:left;cursor:pointer;
  -webkit-tap-highlight-color:transparent}
.sg5cc-rel:active{transform:scale(.99)}
.sg5cc-rel .sg5cc-rel-k{flex:0 0 auto;font-size:10px;font-weight:800;color:#0B72C4;background:rgba(22,136,240,.12);
  border-radius:999px;padding:2px 7px}
.sg5cc-rel .sg5cc-rel-q{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;
  -webkit-line-clamp:2;-webkit-box-orient:vertical;line-height:1.4}
.sg5cc-rel .sg5cc-rel-a{flex:0 0 auto;color:#8FB6DC;font-weight:700;transition:transform .18s ease}
.sg5cc-rel[aria-expanded="true"] .sg5cc-rel-a{transform:rotate(90deg)}
.sg5cc-lbox{margin:8px 0 0}
.sg5cc-lcard{border:1px solid rgba(15,23,42,.09);border-radius:14px;background:#fff;padding:12px 13px}
.sg5cc-lhead{display:flex;align-items:center;gap:6px;font-size:10px;font-weight:800;color:#0B72C4}
.sg5cc-lhead em{font-style:normal;color:#8FA9C6;font-weight:700}
.sg5cc-lq{margin:6px 0 0;font-size:13.5px;font-weight:800;line-height:1.38;letter-spacing:-.02em;color:#0B1220}
.sg5cc-la{margin:6px 0 0;font-size:12px;line-height:1.62;color:#3E4C61}
.sg5cc-la b{font-weight:800;color:#0B1220}
.sg5cc-lul{margin:7px 0 0;padding-left:15px;display:flex;flex-direction:column;gap:4px}
.sg5cc-lul li{font-size:11.5px;line-height:1.55;color:#4A5A72}
.sg5cc-lul b{font-weight:800;color:#0B1220}
.sg5cc-lsrc{margin:8px 0 0;font-size:10.5px;line-height:1.45;color:#8A94A6}
.sg5cc-lgo{margin-top:9px;display:inline-flex;align-items:center;gap:4px;border:1px solid #D7E7F8;border-radius:999px;
  background:#F3F9FF;color:#0B5FBD;font-family:inherit;font-size:11.5px;font-weight:800;padding:6px 11px;cursor:pointer}
.sg5cc-lgo:active{transform:scale(.99)}
:root[data-theme="dark"] .sg5cc-lcard{background:#0F1D30;border-color:rgba(125,211,252,.16)}
:root[data-theme="dark"] .sg5cc-lq{color:#E8F2FB}
:root[data-theme="dark"] .sg5cc-la,:root[data-theme="dark"] .sg5cc-lul li{color:#B9CCE0}
:root[data-theme="dark"] .sg5cc-la b,:root[data-theme="dark"] .sg5cc-lul b{color:#F1F7FF}
:root[data-theme="dark"] .sg5cc-lsrc{color:#8FA9C6}
:root[data-theme="dark"] .sg5cc-lgo{background:#0F2440;border-color:rgba(125,211,252,.2);color:#9FD2FF}
:root[data-theme="dark"] .sg5cc-tag{color:#A9BED6;background:rgba(255,255,255,.1)}
:root[data-theme="dark"] .sg5cc-tag.topic{color:#FBBF24;background:rgba(251,191,36,.14);border-color:rgba(251,191,36,.28)}
:root[data-theme="dark"] .sg5cc-rel{background:#0F2440;border-color:rgba(125,211,252,.2);color:#9FD2FF}
:root[data-theme="dark"] .sg5cc-rel .sg5cc-rel-k{color:#7DD3FC;background:rgba(125,211,252,.14)}
/* 상식 카드에 붙는 [만화로 보기] */
.dl-btn.sg5cc-lbtn{background:#FFF8E8;border:1px solid #F1D9A6;color:#8A5A00;font-weight:800}
.dl-btn.sg5cc-lbtn:active{transform:scale(.99)}
:root[data-theme="dark"] .dl-btn.sg5cc-lbtn{background:rgba(251,191,36,.12);border-color:rgba(251,191,36,.32);color:#FBBF24}
.sg5cc-hit{animation:sg5ccHit 1.6s ease both}
@keyframes sg5ccHit{0%,100%{box-shadow:none}12%,50%{box-shadow:0 0 0 2px rgba(245,158,11,.75),0 6px 18px rgba(245,158,11,.22)}}
.sg5cc-eptitle{margin:12px 2px 0;font-size:16.5px;font-weight:800;letter-spacing:-.03em;line-height:1.35;color:#0B1220}
.sg5cc-cap{margin:6px 2px 0;font-size:12.5px;line-height:1.6;color:#5A6B84}
.sg5cc-nav{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:14px 0 2px}
.sg5cc-nav-b{flex:0 0 auto;height:34px;padding:0 12px;border-radius:999px;border:1px solid rgba(15,23,42,.1);
  background:#fff;color:#1E2A3C;font-family:inherit;font-size:12px;font-weight:700;cursor:pointer}
.sg5cc-nav-b:disabled{opacity:.38;cursor:default}
.sg5cc-nav-c{font-size:11.5px;font-weight:700;color:#7C8CA1;font-variant-numeric:tabular-nums}
.sg5cc-acts{flex:0 0 auto;display:flex;flex-direction:column;gap:8px;
  padding:10px 14px calc(10px + env(safe-area-inset-bottom));
  background:rgba(255,255,255,.94);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
  border-top:1px solid rgba(15,23,42,.07)}
.sg5cc-btn{display:flex;align-items:center;justify-content:center;gap:7px;width:100%;height:42px;
  border:1px solid rgba(15,23,42,.1);border-radius:13px;background:#fff;color:#16233A;
  font-family:inherit;font-size:13px;font-weight:800;letter-spacing:-.01em;cursor:pointer;
  -webkit-tap-highlight-color:transparent;transition:transform .14s ease,opacity .14s ease}
.sg5cc-btn:active{transform:scale(.99)}
.sg5cc-btn:disabled{opacity:.55}
.sg5cc-btn .ic{width:16px;height:16px}
.sg5cc-btn.primary{background:#1688F0;border-color:#1688F0;color:#fff}
.sg5cc-btn.kk{background:#FEE500;border-color:#F5D000;color:#191919}
.sg5cc-status{margin:0;min-height:14px;text-align:center;font-size:11.5px;font-weight:600;color:#0B72C4}
:root[data-theme="dark"] #sg5ComicModal{color:#E8F2FB}
:root[data-theme="dark"] .sg5cc-win{background:#0B1524}
:root[data-theme="dark"] .sg5cc-top,
:root[data-theme="dark"] .sg5cc-acts{background:rgba(12,24,40,.94);border-color:rgba(125,211,252,.14)}
:root[data-theme="dark"] .sg5cc-x{background:rgba(255,255,255,.12);color:#DCE9F7}
:root[data-theme="dark"] .sg5cc-ttl{color:#E8F2FB}
:root[data-theme="dark"] .sg5cc-sub{color:#8FA9C6}
:root[data-theme="dark"] .sg5cc-stage{background:#0B1830;border-color:rgba(125,211,252,.14)}
:root[data-theme="dark"] .sg5cc-stage img{background:#0B1830}
:root[data-theme="dark"] .sg5cc-eptitle{color:#F1F7FF}
:root[data-theme="dark"] .sg5cc-cap{color:#A9BED6}
:root[data-theme="dark"] .sg5cc-nav-b{background:#132444;border-color:rgba(125,211,252,.18);color:#DCE9F7}
:root[data-theme="dark"] .sg5cc-nav-c{color:#8FA9C6}
:root[data-theme="dark"] .sg5cc-btn{background:#132444;border-color:rgba(125,211,252,.18);color:#E8F2FB}
:root[data-theme="dark"] .sg5cc-btn.primary{background:#1688F0;border-color:#1688F0;color:#fff}
:root[data-theme="dark"] .sg5cc-btn.kk{background:#FEE500;border-color:#F5D000;color:#191919}
:root[data-theme="dark"] .sg5cc-status{color:#7DD3FC}
body.sg5cc-lock{overflow:hidden}

/* ── 함께 공유 미리보기 시트 ───────────────────────────── */
#sg5ComicShare{position:fixed;inset:0;z-index:9560;display:none;align-items:flex-end;justify-content:center;
  background:rgba(6,10,18,.55);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);
  font-family:var(--sans,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Pretendard","Noto Sans KR",sans-serif)}
#sg5ComicShare.is-open{display:flex}
#sg5ComicShare *{box-sizing:border-box}
.sg5cc-sheet{width:100%;max-width:520px;background:#fff;border-radius:22px 22px 0 0;
  padding:14px 16px calc(14px + env(safe-area-inset-bottom));
  box-shadow:0 -18px 50px rgba(0,0,0,.28);animation:sg5ccUp 260ms cubic-bezier(.32,.72,0,1) both}
@keyframes sg5ccUp{from{transform:translate3d(0,18px,0);opacity:.6}to{transform:none;opacity:1}}
.sg5cc-sheet-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
.sg5cc-sheet-h b{font-size:14px;font-weight:800;letter-spacing:-.02em;color:#0B1220}
.sg5cc-sheet-x{width:30px;height:30px;border:0;border-radius:50%;background:rgba(118,118,128,.12);
  color:#33415A;display:grid;place-items:center;cursor:pointer}
.sg5cc-sheet-x .ic{width:15px;height:15px}
.sg5cc-sheet p.hint{margin:0 0 8px;font-size:11.5px;line-height:1.5;color:#7C8CA1}
.sg5cc-ta{width:100%;min-height:184px;max-height:38vh;padding:12px;border:1px solid #E3EAF3;border-radius:14px;
  background:#FAFBFD;color:#16233A;font-family:inherit;font-size:12.5px;line-height:1.62;
  resize:none;outline:none;-webkit-text-size-adjust:100%}
.sg5cc-ta:focus{outline:none;border-color:#9CCBF5;background:#fff}
.sg5cc-sheet-acts{display:flex;gap:8px;margin-top:10px}
.sg5cc-sheet-acts .sg5cc-btn{height:44px}
.sg5cc-sheet-msg{margin:8px 0 0;min-height:14px;text-align:center;font-size:11.5px;font-weight:600;color:#0B72C4}
:root[data-theme="dark"] .sg5cc-sheet{background:#0F1D30}
:root[data-theme="dark"] .sg5cc-sheet-h b{color:#E8F2FB}
:root[data-theme="dark"] .sg5cc-sheet p.hint{color:#8FA9C6}
:root[data-theme="dark"] .sg5cc-ta{background:#132444;border-color:rgba(125,211,252,.18);color:#E8F2FB}
:root[data-theme="dark"] .sg5cc-ta:focus{background:#16304F}
:root[data-theme="dark"] .sg5cc-sheet-x{background:rgba(255,255,255,.12);color:#DCE9F7}
:root[data-theme="dark"] .sg5cc-sheet-acts .sg5cc-btn{background:#132444;border-color:rgba(125,211,252,.18);color:#E8F2FB}
:root[data-theme="dark"] .sg5cc-sheet-acts .sg5cc-btn.kk{background:#FEE500;border-color:#F5D000;color:#191919}
:root[data-theme="dark"] .sg5cc-sheet-acts .sg5cc-btn.primary{background:#1688F0;border-color:#1688F0;color:#fff}
:root[data-theme="dark"] .sg5cc-sheet-msg{color:#7DD3FC}
@media (min-width:560px){
  .sg5cc-win{left:50%;right:auto;width:min(560px,100%);transform:translate3d(calc(-50% + 100%),0,0)}
  #sg5ComicModal.is-in .sg5cc-win{transform:translate3d(-50%,0,0)}
  #sg5ComicModal.is-out .sg5cc-win{transform:translate3d(calc(-50% + 100%),0,0)}
  #sg5ComicModal{background:rgba(6,10,18,.35)}
}
`;

  function injectCSS() {
    if ($('sg5ComicStyle')) return;
    var st = D.createElement('style');
    st.id = 'sg5ComicStyle';
    st.textContent = CSS;
    (D.head || D.documentElement).appendChild(st);
  }

  /* ── 데이터 ─────────────────────────────────────────────────────── */
  /* v366.3 — 만화 이미지(상단 배너 포함)가 바뀌면 이 값을 올린다.
     Stale-While-Revalidate 캐시에 옛 이미지가 남아 있지 않도록 주소에 붙인다. */
  var IMG_VER = '368';
  function withImgVer(u) {
    if (!u) return u;
    return u + (u.indexOf('?') >= 0 ? '&' : '?') + 'v=' + IMG_VER;
  }

  function normalize(json) {
    var arr = Array.isArray(json) ? json : (json && Array.isArray(json.items) ? json.items : []);
    arr = arr.filter(function (e) { return e && e.image; }).map(function (e) {
      /* panels — 컷 수. 없으면 0 으로 두고 화면에서 적지 않는다. 0·문자열도 안전하게 숫자로. */
      var pn = parseInt(e.panels, 10);
      if (!(pn > 0)) pn = 0;
      return {
        ep: Number(e.ep) || 0,
        date: String(e.date || ''),
        title: String(e.title || '').trim(),
        summary: String(e.summary || '').trim(),
        image: withImgVer(String(e.image || '').replace(/^\.?\//, '')),
        panels: pn,
        topic: String(e.topic || '').trim(),
        commonSenseId: String(e.commonSenseId || '').trim()
      };
    });
    arr.sort(function (a, b) {
      if (a.ep !== b.ep) return b.ep - a.ep;
      return String(b.date).localeCompare(String(a.date));
    });
    return arr;
  }

  /* 화면에 적는 컷 수 — panels 가 없으면 '만화'(4컷이라고 단정하지 않는다) */
  function panelLabel(item) {
    if (!item) return '';
    return item.panels > 0 ? (item.panels + '컷') : '';
  }

  function loadComics() {
    return fetch('data/comics.json', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; })
      .then(function (j) {
        var list = normalize(j);
        if (list.length) S.items = list;
        return S.items || [];
      });
  }

  function withData(cb) {
    if (S.items && S.items.length) { cb(); return; }
    loadComics().then(function (list) { if (list && list.length) cb(); });
  }

  function cur() { return (S.items && S.items[S.idx]) || null; }

  /* ── 1분 재개발 상식 연계 ───────────────────────────────────────
     만화의 commonSenseId ↔ 상식 카드의 key.
       · 뷰어 아래 [1분 상식 질문] → 그 상식 카드로 이동
       · 상식 카드 [만화로 보기] → 그 회차 뷰어를 연다                       */
  function lessonPool() {
    var p = W.SG5_LESSON_POOL;
    return Array.isArray(p) ? p : [];
  }
  function findLesson(id) {
    if (!id) return null;
    var pool = lessonPool();
    for (var i = 0; i < pool.length; i++) {
      if (pool[i] && pool[i].key === id) return { item: pool[i], idx: i };
    }
    return null;
  }
  function comicForLessonKey(key) {
    if (!key) return null;
    var list = S.items || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].commonSenseId === key) return { item: list[i], idx: i };
    }
    return null;
  }

  /* 상식 카드에 [만화로 보기] 붙이기 — 오늘의 상식 3장 + 지난 상식 모아보기 모두 */
  function addLessonChips() {
    if (!S.items || !S.items.length) return;
    var pool = lessonPool();
    var todays = Array.isArray(W.SG5_LESSONS) ? W.SG5_LESSONS : [];
    function put(container, key) {
      if (!key) return;
      var hit = comicForLessonKey(key);
      if (!hit || !container) return;
      var row = container.querySelector('.dl-share-row');
      if (!row || row.querySelector('[data-sg5cc-comic]')) return;
      var b = D.createElement('button');
      b.type = 'button';
      b.className = 'dl-btn sg5cc-lbtn';
      b.setAttribute('data-sg5cc-comic', String(hit.idx));
      b.textContent = '🖍 만화로 보기' + (hit.item.ep ? ' · 제' + hit.item.ep + '화' : '');
      row.appendChild(b);
    }
    Array.prototype.forEach.call(D.querySelectorAll('#dlLessonCards .dl-card'), function (card) {
      var btn = card.querySelector('[data-lesson]');
      if (!btn) return;
      var L = todays[Number(btn.getAttribute('data-lesson'))];
      put(card, L && L.key);
    });
    Array.prototype.forEach.call(D.querySelectorAll('#dlArchList .dl-arch-item'), function (item) {
      var btn = item.querySelector('[data-pool]');
      if (!btn) return;
      var L = pool[Number(btn.getAttribute('data-pool'))];
      put(item, L && L.key);
    });
    /* 상식 구역이 통째로 다시 그려지면 지켜보던 노드도 바뀐다 — 그때마다 다시 붙인다 */
    watchLessons();
  }

  /* 상식 목록은 다른 모듈이 그리고 다시 그린다 → 그 구역(#lesson)의 자식 변화를
     지켜보며 칩을 다시 붙인다. #dlLessonCards 자체는 나중에 생기므로 #lesson 을 본다. */
  function watchLessons() {
    if (typeof W.MutationObserver !== 'function') return;
    var sec = $('lesson');
    if (!sec || sec.__sg5ccWatch) return;
    var queued = false;
    var mo = new W.MutationObserver(function () {
      if (queued) return;
      queued = true;
      setTimeout(function () { queued = false; addLessonChips(); }, 60);
    });
    try { mo.observe(sec, { childList: true, subtree: true }); sec.__sg5ccWatch = mo; } catch (e) {}
  }

  /* 뷰어 안에서 바로 읽는 1분 상식 — 만화를 보다 말고 화면을 떠나지 않게.
     내용은 index.html SG5_LESSON_POOL 에서 그대로 가져온다(우리 사이트 정적 자료). */
  function toggleLessonBox(id) {
    var lbox = $('sg5ComicLbox');
    var rel = $('sg5ComicRel');
    if (!lbox) return;
    if (!lbox.hidden) {
      lbox.hidden = true;
      lbox.innerHTML = '';
      if (rel) rel.setAttribute('aria-expanded', 'false');
      return;
    }
    var found = findLesson(id);
    if (!found) return;
    var L = found.item;
    var ul = Array.isArray(L.points) ? L.points : [];
    lbox.innerHTML =
      '<article class="sg5cc-lcard">' +
        '<div class="sg5cc-lhead"><span>1분 재개발 상식</span><em>' + esc(L.cat || '') + ' · 읽는 데 ' + esc(L.read || '1분') + '</em></div>' +
        '<h3 class="sg5cc-lq">' + esc(L.q || '') + '</h3>' +
        '<p class="sg5cc-la">' + (L.a || '') + '</p>' +
        (ul.length ? '<ul class="sg5cc-lul">' + ul.map(function (p) {
          return '<li>' + (String(p).indexOf('<b>') >= 0 ? p : esc(p)) + '</li>';
        }).join('') + '</ul>' : '') +
        '<p class="sg5cc-lsrc">' + esc(L.src || '') + '</p>' +
        '<button type="button" class="sg5cc-lgo" data-sg5cc-goto-lesson="' + esc(id) + '">상식 코너에서 크게 보기 ›</button>' +
      '</article>';
    lbox.hidden = false;
    if (rel) rel.setAttribute('aria-expanded', 'true');
  }

  /* 뷰어 → 상식 카드로. 오늘의 상식에 있으면 그 카드, 없으면 지난 상식 목록에서 펼친다.
     사이트의 화면 이동(sg5JumpTo)은 목표 요소의 위를 헤더 아래로 맞추려고 4초 동안
     따라다니므로, 목표에 임시 id 를 주고 그 요소로 이동시킨다(주소에는 남기지 않는다). */
  function openLesson(id) {
    if (!id) return;
    close();
    var todays = Array.isArray(W.SG5_LESSONS) ? W.SG5_LESSONS : [];
    function findByDOM() {
      var hit = null;
      Array.prototype.forEach.call(D.querySelectorAll('#dlLessonCards .dl-card'), function (card) {
        if (hit) return;
        var b = card.querySelector('[data-lesson]');
        if (!b) return;
        var L = todays[Number(b.getAttribute('data-lesson'))];
        if (L && L.key === id) hit = card;
      });
      if (hit) return hit;
      var found = findLesson(id);
      if (!found) return null;
      Array.prototype.forEach.call(D.querySelectorAll('#dlArchList .dl-arch-item'), function (item) {
        if (hit) return;
        if (item.querySelector('[data-pool="' + found.idx + '"]')) hit = item;
      });
      return hit;
    }
    function go(el, opt) {
      opt = opt || {};
      try {
        if (typeof W.sg5JumpTo === 'function') W.sg5JumpTo(opt.id || 'lesson', { href: false, flash: false });
        else if (el) el.scrollIntoView({ block: 'center' });
      } catch (e) {
        if (el) { try { el.scrollIntoView({ block: 'center' }); } catch (e2) {} }
      }
    }
    function flash(el) {
      if (!el) return;
      el.classList.add('sg5cc-hit');
      setTimeout(function () { el.classList.remove('sg5cc-hit'); }, 1900);
    }
    /* 순서가 중요하다 —
       ① 먼저 상식 구역으로 이동해 탭을 연다(탭이 처음 열리며 목록을 다시 그린다)
       ② 새로 그려진 목록에서 목표를 찾아 ③ 직접 스크롤한다.
       뷰어를 닫은 직후에는 사이트가 보던 화면으로 돌아가려 하므로,
       구역이 실제로 보일 때까지 몇 번 더 이동을 시도한다. */
    function visible(el) {
      try { return !!(el && el.getClientRects().length); } catch (e) { return false; }
    }
    function jumpSection(cb, n) {
      n = n || 0;
      var sec = $('lesson');
      if (!sec) return;
      if (visible(sec)) { cb(); return; }
      go(sec);
      if (n < 5) setTimeout(function () {
        if (visible(sec)) cb(); else jumpSection(cb, n + 1);
      }, 380);
      else cb();
    }
    setTimeout(function () {
      jumpSection(function () {
        setTimeout(function () {
          window.__sg5UserScrollAt = Date.now();
          addLessonChips();
          var target = findByDOM();
          if (!target) { flash($('lesson')); return; }
          var ab = target.querySelector('.dl-arch-btn');
          if (ab && ab.getAttribute('aria-expanded') !== 'true') ab.click();
          function align() {
            var list = target.closest ? target.closest('.dl-arch-list') : null;
            if (list) {
              try {
                var r1 = target.getBoundingClientRect(), r2 = list.getBoundingClientRect();
                list.scrollTop += (r1.top - r2.top) - Math.max(0, (list.clientHeight - r1.height) / 2);
              } catch (e) {}
            }
            try {
              var y = target.getBoundingClientRect().top + (W.pageYOffset || 0) - 64;
              W.scrollTo({ top: Math.max(0, y), left: 0, behavior: 'instant' });
              window.__sg5UserScrollAt = Date.now();
            } catch (e) {}
          }
          flash(target);
          setTimeout(align, 260);
          setTimeout(align, 800);
          setTimeout(align, 1500);
        }, 420);
      });
    }, 280);
  }

  /* ── ① 지면 안쪽 만화 카드 ─────────────────────────────────────── */
  function cardHTML(item) {
    var total = (S.items || []).length;
    var parts = [];
    if (item.ep) parts.push('제' + item.ep + '화');
    if (panelLabel(item)) parts.push(panelLabel(item));
    var badge = parts.join(' · ');
    return '' +
      '<section class="sg5cc-card" id="sg5ComicCard" aria-label="오늘의 재개발 만화">' +
        '<button type="button" class="sg5cc-card-b" data-sg5cc-open="0" ' +
          'aria-label="' + esc('오늘의 재개발 만화 — ' + (item.title || '') + ' 크게 보기') + '">' +
          '<span class="sg5cc-th"><img src="' + esc(item.image) + '" alt="" loading="lazy" decoding="async"></span>' +
          '<span class="sg5cc-tx">' +
            '<span class="sg5cc-kick"><i aria-hidden="true"></i>오늘의 재개발 만화' + (badge ? ' · ' + esc(badge) : '') + '</span>' +
            '<b class="sg5cc-h">' + esc(item.title || '오늘의 만화') + '</b>' +
            (item.summary ? '<span class="sg5cc-s">' + esc(item.summary) + '</span>' : '') +
            '<span class="sg5cc-more">' +
              (item.topic ? '<em class="sg5cc-tagchip">' + esc(item.topic) + '</em>' : '') +
              '<span class="sg5cc-go">크게 보기 <i>›</i></span></span>' +
          '</span>' +
        '</button>' +
      '</section>';
  }

  /* 카드가 들어갈 자리 — 지면 안(.np-subhead 바로 아래)이 우선, 지면이 아직
     없으면 #news 안. 두 자리 중 어디로 갈지 매번 다시 정한다(지면이 나중에
     그려지면 #news 에 있던 카드를 지면 안으로 옮긴다). */
  function cardSlot() {
    var paper = $('newsPaperRoot');
    var sub = paper && paper.querySelector('.np-subhead');
    if (sub && sub.parentNode) return { parent: sub.parentNode, before: sub.nextSibling, inPaper: true };
    var sec = $('news');
    if (sec) return { parent: sec, before: $('newsRefreshNote'), inPaper: false };
    return null;
  }

  function mountCard() {
    if (!S.items || !S.items.length) return;
    var item = S.items[0];
    var slot = cardSlot();
    if (!slot) return;
    var old = $('sg5ComicCard');
    /* 이미 제자리에 있으면 손대지 않는다 — MutationObserver 가 다시 부르는 것을
       여기서 멈춘다(자기 변경으로 자기를 깨우는 고리 방지). */
    if (old && old.parentNode === slot.parent &&
        (slot.inPaper ? (old.previousElementSibling === slot.parent.querySelector('.np-subhead')
                         || old.previousElementSibling === $('sg5WxMapCard'))
                      : true)) return;
    var tmp = D.createElement('div');
    tmp.innerHTML = cardHTML(item);
    var node = tmp.firstChild;
    if (!node) return;
    if (old && old.parentNode) old.parentNode.removeChild(old);
    slot.parent.insertBefore(node, slot.before || null);
  }

  /* 지면은 누가 그리든(loadNewspaperScrap·다른 모듈·딥링크) 통째로 다시 그려지면서
     카드를 지운다. renderNewspaperScrap 을 감싸는 것만으로는 그 모듈 안에서 부르는
     지역 함수 호출을 잡지 못해(v347 실측) 카드가 사라진 채로 남았다.
     그래서 #newsPaperRoot 의 자식 변화를 직접 지켜보고, 카드가 없으면 다시 붙인다. */
  function watchPaper() {
    var root = $('newsPaperRoot');
    if (!root || root.__sg5ccWatch) return;
    if (typeof W.MutationObserver !== 'function') return;
    var queued = false;
    var mo = new W.MutationObserver(function () {
      if (queued) return;
      queued = true;
      setTimeout(function () { queued = false; mountCard(); }, 0);
    });
    try {
      mo.observe(root, { childList: true });
      var sec = $('news');
      if (sec) mo.observe(sec, { childList: true });
    } catch (e) { return; }
    root.__sg5ccWatch = mo;
  }

  /* ── ② 뷰어 ─────────────────────────────────────────────────────── */
  function ensureViewer() {
    var el = $('sg5ComicModal');
    if (el) return el;
    el = D.createElement('div');
    el.id = 'sg5ComicModal';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', '오늘의 재개발 만화');
    el.innerHTML =
      '<div class="sg5cc-win">' +
        '<header class="sg5cc-top">' +
          '<button type="button" class="sg5cc-x" data-sg5cc-close aria-label="닫기">' + ico('i-x') + '</button>' +
          '<div class="sg5cc-top-tx">' +
            '<span class="sg5cc-ttl">오늘의 재개발 만화</span>' +
            '<span class="sg5cc-sub" id="sg5ComicMeta"></span>' +
          '</div>' +
        '</header>' +
        '<div class="sg5cc-scroll">' +
          '<div class="sg5cc-stage"><img id="sg5ComicImg" alt=""></div>' +
          '<h2 class="sg5cc-eptitle" id="sg5ComicEp"></h2>' +
          '<p class="sg5cc-cap" id="sg5ComicCap"></p>' +
          '<div class="sg5cc-tags" id="sg5ComicTags"></div>' +
          '<button type="button" class="sg5cc-rel" id="sg5ComicRel" data-sg5cc-rel="" aria-expanded="false" hidden>' +
            '<span class="sg5cc-rel-k">1분 상식</span>' +
            '<span class="sg5cc-rel-q"></span>' +
            '<span class="sg5cc-rel-a">›</span>' +
          '</button>' +
          '<div class="sg5cc-lbox" id="sg5ComicLbox" hidden></div>' +
          '<div class="sg5cc-nav">' +
            '<button type="button" class="sg5cc-nav-b" data-sg5cc-prev>‹ 이전 화</button>' +
            '<span class="sg5cc-nav-c" id="sg5ComicCount"></span>' +
            '<button type="button" class="sg5cc-nav-b" data-sg5cc-next>다음 화 ›</button>' +
          '</div>' +
        '</div>' +
        '<footer class="sg5cc-acts">' +
          '<button type="button" class="sg5cc-btn primary" data-sg5cc-share-img>' + ico('i-share') + '만화 이미지 공유</button>' +
          '<button type="button" class="sg5cc-btn" data-sg5cc-save>' + ico('i-download') + '이미지 저장</button>' +
          '<button type="button" class="sg5cc-btn kk" data-sg5cc-both>' + ico('i-news') + '오늘의 신문+만화 함께 공유</button>' +
          '<p class="sg5cc-status" id="sg5ComicStatus" role="status" aria-live="polite"></p>' +
        '</footer>' +
      '</div>';
    D.body.appendChild(el);
    el.addEventListener('click', function (e) {
      if (e.target === el) {
        /* 여는 탭의 합성 클릭이 스크림에 떨어져 곧바로 닫히지 않게 (v336 규칙) */
        if (Date.now() - S.openedAt < 450) return;
        close();
      }
    });
    return el;
  }

  function status(msg) {
    var st = $('sg5ComicStatus');
    if (st) st.textContent = msg || '';
  }

  function render() {
    var item = cur();
    var el = ensureViewer();
    if (!item) return;
    var img = $('sg5ComicImg');
    var meta = $('sg5ComicMeta');
    var ep = $('sg5ComicEp');
    var cap = $('sg5ComicCap');
    var cnt = $('sg5ComicCount');
    var tags = $('sg5ComicTags');
    var rel = $('sg5ComicRel');
    var pl = panelLabel(item);
    if (meta) {
      meta.textContent = [item.ep ? '제' + item.ep + '화' : '', pl, item.date ? dateLabel(item.date) : '']
        .filter(Boolean).join(' · ');
    }
    if (ep) ep.textContent = item.title || '';
    if (cap) cap.textContent = item.summary || '';
    if (tags) {
      var th = '';
      if (pl) th += '<span class="sg5cc-tag">' + esc(pl) + '</span>';
      if (item.topic) th += '<span class="sg5cc-tag topic">' + esc(item.topic) + '</span>';
      tags.innerHTML = th;
      tags.hidden = !th;
    }
    /* 연계 1분 상식 — commonSenseId 가 SG5_LESSON_POOL 의 key 와 맞을 때만 뜼다 */
    if (rel) {
      var found = findLesson(item.commonSenseId);
      if (found) {
        rel.hidden = false;
        rel.setAttribute('data-sg5cc-rel', item.commonSenseId);
        var qEl = rel.querySelector('.sg5cc-rel-q');
        if (qEl) qEl.textContent = found.item.q || found.item.title || '관련 상식 보기';
      } else {
        rel.hidden = true;
        rel.setAttribute('data-sg5cc-rel', '');
      }
    }
    var lbox = $('sg5ComicLbox');
    if (lbox) { lbox.hidden = true; lbox.innerHTML = ''; }
    if (rel) rel.setAttribute('aria-expanded', 'false');
    if (img && img.getAttribute('data-src') !== item.image) {
      img.setAttribute('data-src', item.image);
      img.setAttribute('alt', (item.ep ? '제' + item.ep + '화 ' : '') + (item.title || '') + (pl ? ' — ' + pl + ' 만화' : ' — 만화'));
      /* 회차를 바꾸면 긴 그림의 스크롤을 맨 위로 되돌린다 */
      var sc = el.querySelector('.sg5cc-scroll');
      if (sc) try { sc.scrollTop = 0; } catch (e) {}
      img.src = item.image;
    }
    var total = (S.items || []).length;
    if (cnt) cnt.textContent = total ? ((S.idx + 1) + ' / ' + total) : '';
    var prev = el.querySelector('[data-sg5cc-prev]');
    var next = el.querySelector('[data-sg5cc-next]');
    /* 이전 화 = 더 오래된 회차(목록 뒤), 다음 화 = 더 최신 회차(목록 앞) */
    if (prev) prev.disabled = S.idx >= total - 1;
    if (next) next.disabled = S.idx <= 0;
    status('');
  }

  function open(idx) {
    withData(function () {
      if (!S.items || !S.items.length) return;
      S.idx = Math.max(0, Math.min(S.items.length - 1, Number(idx) || 0));
      var el = ensureViewer();
      render();
      addLessonChips();
      S.open = true;
      S.closing = false;
      S.openedAt = Date.now();
      el.classList.remove('is-out');
      el.classList.add('is-open');
      D.body.classList.add('sg5cc-lock');
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { el.classList.add('is-in'); });
      });
      var x = el.querySelector('.sg5cc-x');
      if (x) { try { x.focus({ preventScroll: true }); } catch (e) {} }
    });
  }

  function close() {
    var el = $('sg5ComicModal');
    if (!el || !S.open) return;
    S.open = false;
    S.closing = true;
    el.classList.remove('is-in');
    el.classList.add('is-out');
    D.body.classList.remove('sg5cc-lock');
    setTimeout(function () {
      el.classList.remove('is-open', 'is-out');
      S.closing = false;
    }, 210);
    /* 주소의 ?view=comic 는 그대로 둔다 — 사이트의 화면기록 관리자(SG5Nav)가
       모달을 닫을 때 자기 기록으로 되돌리며 주소를 다시 '?view=comic' 로 돌려놓는다.
       여기서 지우면 그 관리자와 주소를 두고 다투게 되어, 지우지 않는 편이 안전하다.
       (다시 열거나 새로고침해도 같은 화면이 나오므로 사용자에게 손해가 없다.) */
  }

  /* ── 이미지 파일 ───────────────────────────────────────────────── */
  function safeTitle(t) {
    var s = String(t || '').split(/[?？,，·:：]/)[0] || '';
    s = s.replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, ' ').trim();
    return s.slice(0, 24);
  }
  function fileName(item) {
    var parts = ['서금사5', '재개발만화'];
    if (item && item.ep) parts.push(item.ep + '화');
    var t = safeTitle(item && item.title);
    if (t) parts.push(t);
    return parts.join('_') + '.png';
  }
  function imgBlob(item) {
    return fetch(item.image, { cache: 'force-cache' }).then(function (r) {
      if (!r.ok) throw new Error('img');
      return r.blob();
    });
  }

  /* v356 — 오늘의 신문 카톡 공유 묶음의 **맨 마지막 장**으로 들어갈 최신 화 1장.
     (요청: "카톡공유시 만화도 같이 보냈으면 하고 공유시 마지막장으로")
     데이터가 아직 없으면 한 번 받아 오고, 실패하면 null — 신문 공유는 그대로 진행된다. */
  function latestItem() {
    return (S.items && S.items.length) ? S.items[0] : null;
  }
  function latestImage() {
    var p = latestItem() ? Promise.resolve(latestItem()) : loadComics().then(latestItem);
    return p.then(function (item) {
      if (!item || !item.image) return null;
      return imgBlob(item).then(function (blob) {
        return blobToDataUrl(blob).then(function (data) {
          return { dataUrl: data, blob: blob, name: fileName(item), kind: 'comic',
                   label: '오늘의 재개발 만화', ep: item.ep || 0, title: item.title || '' };
        });
      });
    })['catch'](function () { return null; });
  }
  function blobToDataUrl(blob) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () { res(String(fr.result || '')); };
      fr.onerror = function () { rej(new Error('read')); };
      fr.readAsDataURL(blob);
    });
  }
  function downloadBlob(blob, name) {
    try {
      var url = URL.createObjectURL(blob);
      var a = D.createElement('a');
      a.href = url;
      a.download = name;
      a.rel = 'noopener';
      D.body.appendChild(a);
      a.click();
      setTimeout(function () { try { a.remove(); URL.revokeObjectURL(url); } catch (e) {} }, 5000);
      return true;
    } catch (e) { return false; }
  }

  /* ── 공유: 이미지 ────────────────────────────────────────────────
     v351 — 만화 그림과 함께 오늘 전국날씨 지도(오전·오후)도 보낸다.
     보내는 순서: 만화 → 전국날씨 오전 → 오후 (한 번의 공유 창에 여러 장) */
  function wxImages() {
    return (W.sg5WxMap && typeof W.sg5WxMap.images === 'function')
      ? W.sg5WxMap.images().catch(function () { return []; })
      : Promise.resolve([]);
  }
  function comicShareItems(item) {
    return imgBlob(item).then(function (blob) {
      return blobToDataUrl(blob).then(function (data) {
        return wxImages().then(function (wx) {
          return [{ dataUrl: data, blob: blob, name: fileName(item), label: '오늘의 재개발 만화' }].concat(wx || []);
        });
      });
    });
  }
  function shareImage(btn) {
    var item = cur();
    if (!item) return;
    if (btn) btn.disabled = true;
    status('만화 이미지를 준비하는 중…');
    comicShareItems(item).then(function (items) {
      if (!items.length) throw new Error('img');
      if (W.sg5WxMap && typeof W.sg5WxMap.shareSet === 'function') {
        return W.sg5WxMap.shareSet(items, '서금사5구역 재개발 만화').then(function (r) {
          if (r === 'app') status('카카오톡 공유 창을 열었어요.' + (items.length > 1 ? ' 전국날씨 지도도 함께 들어갑니다.' : ''));
          else if (r === 'web') status('공유 창으로 보냈어요.');
          else if (r === 'preview') status('아래 미리보기에서 [저장]을 눌러 주세요.');
          else if (r === 'cancel') status('');
        });
      }
      /* 예전 경로 — sg5WxMap 이 없을 때 */
      var blob = items[0].blob, name = items[0].name;
      var text = '서금사5구역 오늘의 재개발 만화 — ' + (item.ep ? '제' + item.ep + '화 ' : '') + (item.title || '');
      if (W.SG5Android && typeof W.SG5Android.shareImages === 'function') {
        W.SG5Android.shareImages(JSON.stringify(items.map(function (x) { return x.dataUrl; })));
        status('카카오톡 공유 창을 열었어요.');
        return;
      }
      var file = null;
      try { file = new File([blob], name, { type: blob.type || 'image/png' }); } catch (e) { file = null; }
      if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        return navigator.share({ files: [file], title: '서금사5구역 재개발 만화', text: text })
          .then(function () { status('공유 창으로 보냈어요.'); },
            function (err) {
              if (err && err.name === 'AbortError') { status(''); return; }
              return fallbackPreview(blob, name);
            });
      }
      return fallbackPreview(blob, name);
    }).then(function () {
      if (btn) btn.disabled = false;
    }, function () {
      if (btn) btn.disabled = false;
      status('이미지를 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요.');
    });
  }

  /* 이 브라우저가 이미지 파일 공유를 못 하면 — 사이트 공통 미리보기 시트로 */
  function fallbackPreview(blob, name) {
    return blobToDataUrl(blob).then(function (data) {
      if (W.SG5Share && typeof W.SG5Share.preview === 'function') {
        status('아래 미리보기에서 [카톡으로 공유] 또는 [이미지 저장하기]를 눌러 주세요.');
        W.SG5Share.preview({ dataUrl: data, blob: blob, name: name, shareTitle: '서금사5구역 재개발 만화' });
        return 'preview';
      }
      if (downloadBlob(blob, name)) { status('이미지를 저장했어요. 카톡에서 사진으로 보내 주세요.'); return 'saved'; }
      status('이 브라우저에서는 바로 저장·공유가 안 돼요. 이미지를 길게 눌러 저장해 주세요.');
      return '';
    });
  }

  /* ── 공유: 이미지 저장 ─────────────────────────────────────────── */
  function saveImage(btn) {
    var item = cur();
    if (!item) return;
    if (btn) btn.disabled = true;
    status('이미지를 저장하는 중…');
    imgBlob(item).then(function (blob) {
      if (downloadBlob(blob, fileName(item))) {
        status('이미지를 저장했어요 — 사진첩의 다운로드 폴더를 확인하세요.');
      } else {
        status('저장이 막힌 브라우저예요. [만화 이미지 공유]로 보내 주세요.');
      }
      if (btn) btn.disabled = false;
    }, function () {
      if (btn) btn.disabled = false;
      status('이미지를 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요.');
    });
  }

  /* ── 오늘 날씨 한 줄 ───────────────────────────────────────────── */
  function wxObjFromModule() {
    try {
      var d = W.sg5Weather && typeof W.sg5Weather.data === 'function' ? W.sg5Weather.data() : null;
      var b = d && d.busan;
      if (!b || !b.daily || !b.daily[0]) return null;
      if (String(b.daily[0].date || '').slice(0, 10) !== todayISO()) return null;
      return {
        /* 그날의 대표 날씨(daily)를 쓴다 — '지금 하늘'은 몇 시간이면 바뀌지만,
           단톡방에 보내는 '오늘 날씨'는 하루 전체의 날씨여야 한다. */
        code: b.daily[0].code,
        tmax: b.daily[0].tmax, tmin: b.daily[0].tmin, pop: b.daily[0].pop,
        cur: null,
        pm10: b.air ? b.air.pm10 : null
      };
    } catch (e) { return null; }
  }
  function wxObjFromCache() {
    try {
      var c = JSON.parse(localStorage.getItem('sg5.wx.v3') || 'null');
      var b = c && c.data && c.data.busan;
      if (!b || !b.daily || !b.daily[0]) return null;
      if (String(b.daily[0].date || '').slice(0, 10) !== todayISO()) return null;
      return {
        code: b.daily[0].code,
        tmax: b.daily[0].tmax, tmin: b.daily[0].tmin, pop: b.daily[0].pop,
        cur: null,
        pm10: b.air ? b.air.pm10 : null
      };
    } catch (e) { return null; }
  }
  /* 오늘 값이 아직 없으면 같은 Open-Meteo 를 한 번 조회한다(키 없음·CORS 허용) */
  function wxFetch() {
    var lat = '35.216', lon = '129.090';
    var tz = '&timezone=Asia%2FSeoul';
    var f1 = fetch('https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
      '&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max' +
      tz + '&forecast_days=1', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; });
    var f2 = fetch('https://air-quality-api.open-meteo.com/v1/air-quality?latitude=' + lat + '&longitude=' + lon +
      '&current=pm10' + tz, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; });
    function timeout(p) {
      return new Promise(function (res) {
        var done = false;
        setTimeout(function () { if (!done) { done = true; res(null); } }, 4500);
        p.then(function (v) { if (!done) { done = true; res(v); } }, function () { if (!done) { done = true; res(null); } });
      });
    }
    return Promise.all([timeout(f1), timeout(f2)]).then(function (arr) {
      var j = arr[0];
      if (!j || !j.daily) return null;
      var dy = j.daily, cur = j.current || {};
      var air = arr[1] && arr[1].current ? arr[1].current : {};
      var out = {
        code: (dy.weather_code || [])[0],
        tmax: (dy.temperature_2m_max || [])[0],
        tmin: (dy.temperature_2m_min || [])[0],
        pop: (dy.precipitation_probability_max || [])[0],
        cur: cur.temperature_2m,
        pm10: air.pm10
      };
      if (String((dy.time || [])[0] || '').slice(0, 10) !== todayISO()) return null;
      return out;
    }, function () { return null; });
  }

  /* 지면이 오늘 자인가 — 지면 날짜와 날씨 카드는 함께 그려지므로,
     날짜가 오늘이면 그 카드의 날씨도 오늘 것이다. */
  function paperIsToday() {
    var el = D.querySelector('#newsPaperRoot .np-date span');
    var t = el ? String(el.textContent || '') : '';
    var m = t.match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
    if (!m) return false;
    return (m[1] + '-' + pad2(Number(m[2])) + '-' + pad2(Number(m[3]))) === todayISO();
  }
  /* 지면 상단 날씨 카드 그대로 — 사용자가 신문에서 보는 값과 같은 문구 */
  function wxLineFromPaper() {
    try {
      var card = D.querySelector('#newsPaperRoot .np-wcard');
      if (!card || !paperIsToday()) return '';
      var temp = String((card.querySelector('.np-wtemp') || {}).textContent || '').trim();
      var condRaw = String((card.querySelector('.np-wcond') || {}).textContent || '').trim();
      var cond = condRaw.indexOf('·') >= 0 ? condRaw.split('·').pop().trim() : condRaw;
      if (!cond) return '';
      var pm = '', rain = '';
      Array.prototype.forEach.call(card.querySelectorAll('.np-badge'), function (b) {
        var t = String(b.textContent || '').trim();
        if (!pm && /^미세먼지\s/.test(t)) pm = t;
        if (!rain && /\d+\s*%/.test(t)) rain = t.replace(/\s*빗방울\s*/, ' ').replace(/\s+/g, ' ').trim();
      });
      var bits = [cond + (temp ? ' ' + temp : '')];
      if (pm) bits.push(pm);
      if (rain && !/비|눈|소나기|이슬비|천둥/.test(cond)) bits.push(rain);
      return wxIconText(cond) + ' 오늘 서동 날씨: ' + bits.join(' · ');
    } catch (e) { return ''; }
  }
  function wxIconText(cond) {
    if (/천둥/.test(cond)) return '⛈️';
    if (/눈/.test(cond)) return '🌨️';
    if (/비|소나기|이슬비/.test(cond)) return '🌧️';
    if (/안개/.test(cond)) return '🌫️';
    if (/흐림|구름\s*많/.test(cond)) return '☁️';
    if (/구름/.test(cond)) return '🌤️';
    if (/맑/.test(cond)) return '☀️';
    return '🌤️';
  }

  function wxLine(o) {
    if (!o) return '';
    var bits = [];
    var cond = wmoText(o.code);
    var temp = '';
    if (o.tmin != null && o.tmax != null) temp = Math.round(o.tmin) + '°~' + Math.round(o.tmax) + '°';
    else if (o.cur != null) temp = Math.round(o.cur) + '°';
    var head = [cond, temp].filter(Boolean).join(' ');
    if (head) bits.push(head);
    if (o.pop != null && o.pop >= 30) bits.push('강수 ' + Math.round(o.pop) + '%');
    var g = pmGrade(o.pm10);
    if (g) bits.push('미세먼지 ' + g);
    if (!bits.length) return '';
    return wmoIcon(o.code) + ' 오늘 서동 날씨: ' + bits.join(' · ');
  }

  /* 오늘 날씨 한 줄(없으면 '') — 10분 메모 */
  function weatherLine() {
    var now = Date.now();
    if (S.wx && now - S.wxTs < 10 * 60 * 1000) return Promise.resolve(S.wx);
    /* ① 지면 상단 날씨 카드(오늘 지면일 때) — 신문에서 보는 값 그대로 */
    var paper = wxLineFromPaper();
    if (paper) { S.wx = paper; S.wxTs = now; return Promise.resolve(paper); }
    /* ② 사이트 날씨 모듈이 받아 둔 오늘 값 → ③ 저장된 캐시 */
    var memo = wxObjFromModule() || wxObjFromCache();
    if (memo) { S.wx = wxLine(memo); S.wxTs = now; if (S.wx) return Promise.resolve(S.wx); }
    if (S.wxFetching) return Promise.resolve('');
    S.wxFetching = true;
    return wxFetch().then(function (o) {
      S.wxFetching = false;
      S.wx = wxLine(o); S.wxTs = Date.now();
      return S.wx;
    }, function () { S.wxFetching = false; return ''; });
  }

  /* ── 오늘의 신문 요약(헤드라인) ────────────────────────────────── */
  function newsSections() {
    var secs = W._SG5_NEWS_ALL_SECTIONS;
    if (!Array.isArray(secs) || !secs.length) {
      var fb = W.SG5_NEWS_TODAY;
      if (fb && Array.isArray(fb.sections)) {
        secs = fb.sections.slice();
        var ex = W.SG5_EXTRA_SECTIONS;
        if (Array.isArray(ex)) secs = secs.concat(ex);
      }
    }
    return Array.isArray(secs) ? secs : [];
  }
  function newsDateLabel() {
    var el = D.querySelector('#newsPaperRoot .np-date span');
    var t = el ? String(el.textContent || '').trim() : '';
    if (t) return t;
    var meta = W._SG5_NEWS_DATE_LABEL;
    if (meta) return String(meta);
    var d = new Date();
    return d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + '.';
  }
  function headlines(max) {
    var out = [], secs = newsSections();
    for (var i = 0; i < secs.length && out.length < max; i++) {
      var sec = secs[i] || {};
      var items = Array.isArray(sec.items) ? sec.items : [];
      for (var j = 0; j < items.length && out.length < max; j++) {
        var it = items[j];
        if (!it || !it.title) continue;
        out.push({ cat: sec.name || '', title: String(it.title).trim() });
      }
    }
    return out;
  }

  /* ── 오늘 날씨 두 줄(서동 + 전국) ──────────────────────────────
     v350 — 공유 문구에 오늘의 전국 날씨도 들어간다(js/sg5-v350-wxshare.js).
     그 모듈이 없거나 값이 없으면 이 모듈의 서동 날씨 한 줄로 내려간다. */
  function weatherLines() {
    var m = W.sg5WxShare;
    if (m && typeof m.lines === 'function') {
      return m.lines().then(function (v) {
        var b = (v && v.busan) || '', n = (v && v.national) || '';
        if (b) return [b, n];
        return weatherLine().then(function (b2) { return [b2 || '', n]; });
      }, function () {
        return weatherLine().then(function (b) { return [b || '', '']; });
      });
    }
    return weatherLine().then(function (b) { return [b || '', '']; });
  }

  function shareText() {
    return weatherLines().then(function (wx2) {
      var wx = wx2 && wx2[0], nat = wx2 && wx2[1];
      var item = cur();
      var lines = [];
      lines.push('📰 [서금사5구역 오늘의 신문] ' + newsDateLabel());
      if (wx) { lines.push(''); lines.push(wx); }
      if (nat) { if (!wx) lines.push(''); lines.push(nat); }
      var hs = headlines(5);
      if (hs.length) {
        lines.push('');
        lines.push('▸ 오늘의 헤드라인');
        hs.forEach(function (h) {
          lines.push('• ' + (h.cat ? '[' + h.cat + '] ' : '') + h.title);
        });
        lines.push('(전체 ' + ((W._SG5_NEWS_ALL_SECTIONS || []).reduce(function (n, s) {
          return n + ((s && s.items) ? s.items.length : 0);
        }, 0) || '') + '건)');
      }
      if (item) {
        lines.push('');
        lines.push('🖍 오늘의 재개발 만화 — ' + (item.ep ? '제' + item.ep + '화' : '') +
          (item.panels ? ' (' + item.panels + '컷)' : '') + ' 「' + (item.title || '') + '」');
        if (item.summary) lines.push(item.summary);
        if (item.topic) lines.push('· ' + item.topic);
      }
      lines.push('');
      lines.push('👉 신문·만화 함께 보기');
      lines.push(LINK);
      return lines.join('\n');
    });
  }

  /* ── 함께 공유 시트 ────────────────────────────────────────────── */
  function ensureSheet() {
    var el = $('sg5ComicShare');
    if (el) return el;
    el = D.createElement('div');
    el.id = 'sg5ComicShare';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', '단톡방에 보낼 문구');
    el.innerHTML =
      '<div class="sg5cc-sheet" role="document" tabindex="-1">' +
        '<div class="sg5cc-sheet-h"><b>단톡방에 보낼 문구</b>' +
          '<button type="button" class="sg5cc-sheet-x" data-sg5cc-sheet-close aria-label="닫기">' + ico('i-x') + '</button>' +
        '</div>' +
        '<p class="hint">오늘 헤드라인·서동 날씨·전국 날씨·만화가 한 번에 들어갑니다. 문구는 고쳐서 보내도 됩니다.</p>' +
        '<textarea class="sg5cc-ta" id="sg5ComicTa" aria-label="공유할 문구" spellcheck="false"></textarea>' +
        '<div class="sg5cc-sheet-acts">' +
          '<button type="button" class="sg5cc-btn" data-sg5cc-copy>' + ico('i-copy') + '복사</button>' +
          '<button type="button" class="sg5cc-btn kk" data-sg5cc-send>' + ico('i-kakao') + '카톡·문자로 보내기</button>' +
        '</div>' +
        '<div class="sg5cc-sheet-acts" style="margin-top:6px">' +
          '<button type="button" class="sg5cc-btn" data-sg5cc-img>' + ico('i-camera') + '만화 + 전국날씨 이미지로 보내기</button>' +
        '</div>' +
        '<p class="sg5cc-sheet-msg" id="sg5ComicSheetMsg" role="status" aria-live="polite"></p>' +
      '</div>';
    D.body.appendChild(el);
    el.addEventListener('click', function (e) {
      if (e.target === el || e.target.closest('[data-sg5cc-sheet-close]')) { closeSheet(); return; }
      if (e.target.closest('[data-sg5cc-copy]')) { copyText(); return; }
      if (e.target.closest('[data-sg5cc-send]')) { sendText(); return; }
      if (e.target.closest('[data-sg5cc-img]')) { sendImages(); return; }
    });
    return el;
  }

  function sheetMsg(t) {
    var m = $('sg5ComicSheetMsg');
    if (m) m.textContent = t || '';
  }

  function openSheet(btn) {
    if (btn) btn.disabled = true;
    status('문구를 준비하는 중…');
    shareText().then(function (text) {
      if (btn) btn.disabled = false;
      status('');
      var el = ensureSheet();
      var ta = $('sg5ComicTa');
      if (ta) ta.value = text;
      sheetMsg('');
      el.classList.add('is-open');
      /* 입력칸에는 자동으로 포커스를 주지 않는다 — 시트를 여는 순간 키보드가 올라와
         문구를 가리기 때문. 시트 자체에 포커스만 옮긴다. */
      setTimeout(function () {
        try {
          var card = el.querySelector('.sg5cc-sheet');
          if (card) card.focus({ preventScroll: true });
          if (ta) { ta.scrollTop = 0; }
        } catch (e) {}
      }, 80);
    }, function () {
      if (btn) btn.disabled = false;
      status('문구를 만들지 못했어요. 잠시 뒤 다시 눌러 주세요.');
    });
  }
  function closeSheet() {
    var el = $('sg5ComicShare');
    if (el) el.classList.remove('is-open');
  }
  function copyText() {
    var ta = $('sg5ComicTa');
    var text = ta ? ta.value : '';
    if (!text) return;
    function done() { sheetMsg('복사했어요. 카톡에 붙여넣으세요.'); }
    function fail() {
      try { ta.focus(); ta.select(); D.execCommand('copy'); done(); }
      catch (e) { sheetMsg('복사가 막혔어요. 문구를 길게 눌러 직접 복사해 주세요.'); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fail);
    } else fail();
  }
  /* 만화 그림 + 오늘 전국날씨 지도를 한 번에 */
  function sendImages() {
    var item = cur();
    if (!item) return;
    sheetMsg('이미지를 준비하는 중…');
    comicShareItems(item).then(function (items) {
      if (!items.length) throw new Error('img');
      if (W.sg5WxMap && typeof W.sg5WxMap.shareSet === 'function') {
        return W.sg5WxMap.shareSet(items, '서금사5구역 오늘의 신문 · 만화').then(function (r) {
          if (r === 'app' || r === 'web') sheetMsg('만화 ' + ' + 전국날씨 ' + (items.length - 1) + '장을 공유 창으로 보냈어요.');
          else if (r === 'preview') sheetMsg('아래 미리보기에서 [저장]을 눌러 주세요.');
          else sheetMsg('');
        });
      }
      sheetMsg('이 브라우저에서는 이미지 공유가 안 돼요. [복사]로 문구를 보내 주세요.');
    }, function () {
      sheetMsg('이미지를 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요.');
    });
  }

  function sendText() {
    var ta = $('sg5ComicTa');
    var text = ta ? ta.value : '';
    if (!text) return;
    if (navigator.share) {
      navigator.share({ title: '서금사5구역 오늘의 신문 · 만화', text: text }).then(function () {
        sheetMsg('공유 창으로 보냈어요.');
      }, function (err) {
        if (err && err.name === 'AbortError') { sheetMsg(''); return; }
        copyText();
      });
      return;
    }
    copyText();
  }

  /* ── 이벤트 ───────────────────────────────────────────────────── */
  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var openBtn = t.closest('[data-sg5cc-open]');
    if (openBtn) {
      e.preventDefault();
      open(Number(openBtn.getAttribute('data-sg5cc-open')) || 0);
      return;
    }
    if (t.closest('[data-sg5cc-close]')) { close(); return; }
    if (t.closest('[data-sg5cc-rel]')) {
      var rb = t.closest('[data-sg5cc-rel]');
      toggleLessonBox(rb.getAttribute('data-sg5cc-rel') || '');
      return;
    }
    if (t.closest('[data-sg5cc-goto-lesson]')) {
      var gb = t.closest('[data-sg5cc-goto-lesson]');
      openLesson(gb.getAttribute('data-sg5cc-goto-lesson') || '');
      return;
    }
    var lb = t.closest('[data-sg5cc-comic]');
    if (lb) { e.preventDefault(); open(Number(lb.getAttribute('data-sg5cc-comic')) || 0); return; }
    if (t.closest('[data-sg5cc-prev]')) { if (S.idx < (S.items || []).length - 1) { S.idx++; render(); } return; }
    if (t.closest('[data-sg5cc-next]')) { if (S.idx > 0) { S.idx--; render(); } return; }
    var sb = t.closest('[data-sg5cc-share-img]'); if (sb) { shareImage(sb); return; }
    var sv = t.closest('[data-sg5cc-save]'); if (sv) { saveImage(sv); return; }
    var bo = t.closest('[data-sg5cc-both]'); if (bo) { openSheet(bo); return; }
  }, false);

  D.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var sh = $('sg5ComicShare');
    if (sh && sh.classList.contains('is-open')) { closeSheet(); return; }
    if (S.open) close();
  });

  /* ── 딥링크 ?view=comic ───────────────────────────────────────── */
  function deepLink() {
    var v = '';
    try { v = new URLSearchParams(location.search).get('view') || ''; } catch (e) { return; }
    if (v !== 'comic') return;
    withData(function () {
      try { if (typeof W.rvShowTab === 'function') W.rvShowTab('market', { scroll: false }); } catch (e) {}
      try { if (typeof W.rvShowSub === 'function') W.rvShowSub('mkt-news', { scroll: false }); } catch (e) {}
      setTimeout(function () { open(0); }, 140);
    });
  }

  function init() {
    injectCSS();
    watchPaper();
    watchLessons();
    loadComics().then(function () { mountCard(); addLessonChips(); });
    /* 지면이 다시 그려져도 카드가 사라지지 않게 */
    if (typeof W.renderNewspaperScrap === 'function' && !W.renderNewspaperScrap.__sg5ccWrapped) {
      var orig = W.renderNewspaperScrap;
      var wrapped = function () {
        var r = orig.apply(this, arguments);
        setTimeout(mountCard, 0);
        return r;
      };
      wrapped.__sg5ccWrapped = 1;
      W.renderNewspaperScrap = wrapped;
    }
    /* 신문 데이터가 늦거나 비어 있어도 카드는 자리를 잡는다 */
    setTimeout(function () { if (!$('sg5ComicCard') && S.items && S.items.length) mountCard(); }, 3500);
    /* 지면·상식 목록이 늦게(07:45 갱신분 등) 그려지는 경우까지 — 30초 동안 몇 번 더 확인.
       둘 다 '이미 있으면 아무 일도 안 하는' 함수라 여러 번 불러도 안전하다. */
    /* 상식 목록·지면은 탭이 처음 열릴 때 통째로 다시 그려져 우리가 붙인 칩이 지워진다.
       첫 1분 동안 2초마다 (이미 있으면 아무 일도 안 하는) 복구를 돌린다. */
    var heal = 0;
    var healTimer = setInterval(function () {
      heal++;
      if (S.items && S.items.length) { mountCard(); addLessonChips(); }
      if (heal >= 30) clearInterval(healTimer);
    }, 2000);
    deepLink();
  }

  W.sg5Comic = {
    open: open, close: close,
    text: shareText, weather: weatherLine, weatherLines: weatherLines,
    image: latestImage, latest: latestItem,
    mount: mountCard, linkLessons: addLessonChips, openLesson: openLesson, lessonBox: toggleLessonBox,
    episodes: function () { return (S.items || []).slice(); }
  };

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(init, 60); });
  else setTimeout(init, 60);
})();
