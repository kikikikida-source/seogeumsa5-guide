/* ═══════════════════════════════════════════════════════════════════════════
   v324 · iOS 3차 고도화 — 선택 9건 (#10·11·13·20·28·33·34·41·42)
              + 도보 카드 `역·경사 / 통학로 / 출퇴근` 탭 클릭 안전망
   ───────────────────────────────────────────────────────────────────────────
   · 1차(v302)·2차(v304) 모듈 위에 한 겹만 더 얹는다(비파괴 DOM 후처리).
   · 금지: 숫자 카운트업 없음 · 진동(haptic / navigator.vibrate) 없음.
   · 탭 클릭 버그의 근본 원인은 v302 의 `sg5-seg-pill` 클래스가 v219 의
     장식 알약(.sg5-seg-pill{position:absolute;pointer-events:none})과 이름이
     겹친 것 — v302 에서 `sg5-seg-round` 로 바꿨고, 여기서는 안전망만 둔다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v324) return;
  window.__sg5v324 = 1;

  var D = document;
  function $(id) { return typeof id === 'string' && id.charAt(0) === '#' ? D.querySelector(id) : D.getElementById(id); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function safe(n, fn) { try { return fn(); } catch (e) { if (window.console && console.warn) console.warn('[v324] ' + n, e && e.message); } }
  function el(tag, cls, html) { var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function txt(e) { return e ? String(e.textContent || '').trim() : ''; }
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ═══════════════════════════════════════════════════════════════════════
     ① CSS — 3차 토큰·컴포넌트
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [

    'html:root body{--v324-blue:#0A84FF;--v324-orange:#FF9500;--v324-gray:#8E8E93;--v324-ink3:#6E6E73;}',
    'html:root[data-theme="dark"] body{--v324-gray:#98989D;--v324-ink3:#C7C7CC;}',

    /* ── 세그먼트 안전망 — 어떤 겹침이 있어도 탭은 눌린다 ─────────── */
    'html:root body .sg5-seg{pointer-events:auto !important;}',
    'html:root body .wk-tabs{position:relative !important;pointer-events:auto !important;}',
    'html:root body .wk-tabs .wk-tab{position:relative;z-index:1;pointer-events:auto !important;}',

    /* ══ #10 도보 — 4타일 → 한 줄 요약 칩, 링은 ‘15분 기준’ 게이지 ══ */
    'html:root body #walkCommute .wk-sum{display:none !important;}',
    'html:root body #walkCommute .wk-crow{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 0 12px;}',
    'html:root body #walkCommute .wk-crow .wk-chip2{min-width:0;}',
    'html[data-sg5-fs] body #walkCommute .wk-crow{grid-template-columns:1fr;}',
    '@media (max-width:345px){html:root body #walkCommute .wk-crow{grid-template-columns:1fr;}}',
    'html:root body #walkCommute .wk-crow::-webkit-scrollbar{display:none;}',
    'html:root body #walkCommute .wk-chip2{display:flex;align-items:center;gap:5px;min-width:0;padding:6px 10px;border:0;border-radius:999px;background:rgba(120,120,128,.10);font-family:inherit;cursor:pointer;min-height:32px;}',
    'html:root[data-theme="dark"] body #walkCommute .wk-chip2{background:rgba(255,255,255,.09);}',
    'html:root body #walkCommute .wk-chip2:active{background:rgba(120,120,128,.18);}',
    'html:root body #walkCommute .wk-chip2 svg{width:13px;height:13px;flex:0 0 auto;opacity:.6;}',
    'html:root body #walkCommute .wk-chip2 .k{font-size:12px;font-weight:700;color:var(--v324-ink3);letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;}',
    'html:root body #walkCommute .wk-chip2 b{margin-left:auto;}',
    'html:root body #walkCommute .wk-chip2 b{font-size:13.5px;font-weight:800;color:#1D1D1F;letter-spacing:-.02em;font-variant-numeric:tabular-nums;white-space:nowrap;}',
    'html:root[data-theme="dark"] body #walkCommute .wk-chip2 b{color:#F2F2F7;}',
    'html:root body #walkCommute .wk-gauge{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:10px 0 0;padding-top:9px;border-top:1px solid var(--v324-hair,rgba(60,60,67,.10));}',
    'html:root body #walkCommute .wk-gauge .g-h{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:800;color:var(--v324-gray);letter-spacing:-.01em;}',
    'html:root body #walkCommute .wk-gauge .g-l{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;color:var(--v324-ink3);}',
    'html:root body #walkCommute .wk-gauge i{width:7px;height:7px;border-radius:50%;flex:0 0 auto;}',
    'html:root body #walkCommute .ig2-ring .fil{stroke:var(--v324-blue) !important;}',
    'html:root body #walkCommute .ig2-ring[data-wk-over="1"] .fil{stroke:var(--v324-orange) !important;}',
    'html:root body #walkCommute .ig2-ring .ig2-ring-k{font-variant-numeric:tabular-nums;}',

    /* ══ #11 투표 — 0%는 회색 글자만, 선택 표시는 파랑 채움 + 체크 ══ */
    'html:root body #v4poll .v4-poll-opt{min-height:38px;}',
    'html:root body #v4poll .v4-poll-opt.is-zero{min-height:32px;padding-top:4px !important;padding-bottom:4px !important;}',
    'html:root body #v4poll .v4-poll-opt.is-zero .v4-po-check{display:none !important;}',
    'html:root body #v4poll .v4-poll-opt.is-zero .v4-po-pct{min-width:32px;text-align:right;font-variant-numeric:tabular-nums;}',
    'html:root body #v4poll .v4-po-bar{transform-origin:left center;}',
    'html:root body #v4poll .v4-po-check{display:inline-flex;align-items:center;justify-content:center;width:0;opacity:0;overflow:hidden;transition:width .18s ease,opacity .18s ease;}',
    'html:root body #v4poll .v4-poll-opt.mine .v4-po-check,html:root body #v4poll .v4-poll-opt[aria-pressed="true"] .v4-po-check{width:15px;opacity:1;}',
    'html:root body #v4poll .v4-po-check svg{width:13px;height:13px;}',
    'html:root body #v4poll .v4-poll-q .sg5-poll-n{border:1px solid rgba(120,120,128,.16);font-variant-numeric:tabular-nums;letter-spacing:-.01em;}',
    'html:root[data-theme="dark"] body #v4poll .v4-poll-q .sg5-poll-n{border-color:rgba(255,255,255,.12);}',

    /* ══ #13 일정 — 3지표 1줄 스트립 + 상세 보기 ═════════════════════ */
    'html:root body #scStats.sc-stats{display:flex !important;flex-wrap:nowrap !important;gap:6px !important;overflow:hidden;}',
    'html:root body #scStats .sc-stat{flex:1 1 0;min-width:0;display:flex;flex-direction:column;justify-content:center;gap:2px;padding:8px 10px !important;overflow:hidden;}',
    'html:root body #scStats .sc-stat.is-ours{flex:0 0 auto;}',
    'html:root body #scStats .sc-stat small{display:none !important;}',
    'html:root body #scStats .sc-stat b{font-size:16px !important;line-height:1.15;white-space:nowrap;}',
    'html:root body #scStats .sc-stat-k{display:block;max-width:100%;font-size:11px;font-weight:700;color:var(--v324-gray);letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    'html[data-sg5-fs] body #scStats.sc-stats{flex-wrap:wrap !important;}',
    'html[data-sg5-fs] body #scStats .sc-stat{flex:1 1 44% !important;padding:7px 10px !important;}',
    'html[data-sg5-fs] body #scStats .sc-stat.is-ours{flex:1 1 100% !important;flex-direction:row;align-items:baseline;justify-content:flex-start;gap:8px;}',
    'html[data-sg5-fs] body #scStats .sc-stat b{font-size:14px !important;}',
    'html[data-sg5-fs] body #scStats .sc-stat-k{font-size:10.5px;}',
    'html:root body .sc-detail{margin:9px 0 0;}',
    'html:root body .sc-detail>summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;color:#0A6CD6;padding:5px 0;min-height:32px;}',
    'html:root body .sc-detail>summary::-webkit-details-marker{display:none;}',
    'html:root body .sc-detail>summary::after{content:"⌄";font-size:12px;line-height:1;opacity:.7;transition:transform .2s ease;}',
    'html:root body .sc-detail[open]>summary::after{transform:rotate(180deg);}',
    'html:root[data-theme="dark"] body .sc-detail>summary{color:#79C0FF;}',
    'html:root body .sc-detail ul{margin:6px 0 2px;padding:0;list-style:none;display:flex;flex-direction:column;gap:7px;}',
    'html:root body .sc-detail li{display:flex;gap:8px;font-size:12px;line-height:1.45;color:var(--v324-ink3);letter-spacing:-.01em;word-break:keep-all;}',
    'html:root body .sc-detail li b{flex:0 0 62px;font-weight:800;color:#1D1D1F;font-size:11.5px;}',
    'html:root[data-theme="dark"] body .sc-detail li b{color:#F2F2F7;}',

    /* ══ #20 용어 — 점선 밑줄 → 은은한 8% tint 칩 ════════════════════ */
    'html:root body .v185-term{border-bottom:0 !important;background:rgba(10,132,255,.08) !important;border-radius:3px !important;padding:0 2px !important;color:inherit !important;-webkit-box-decoration-break:clone;box-decoration-break:clone;}',
    'html:root[data-theme="dark"] body .v185-term{background:rgba(10,132,255,.17) !important;}',
    'html:root body .v185-term:active{background:rgba(10,132,255,.17) !important;}',

    /* ══ #28 자료실 — 안내 1회, 사진/용량 대상 명확 · 빈 상태 정돈 ══ */
    'html:root body #vault .v215-vnotice{display:none !important;}',
    'html:root body #vault .ig3-vaultstat .ig3-dek{display:-webkit-box !important;font-size:12px;line-height:1.5;color:var(--v324-gray);-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:3px;}',
    'html:root body #vault .v215-vstat{display:none !important;}',
    'html:root body #vault .v215-vtop{justify-content:flex-end !important;}',
    'html:root body #vault .v215-vempty{border:0 !important;background:transparent !important;box-shadow:none !important;padding:24px 10px 18px !important;gap:4px;}',
    'html:root body #vault .v215-vempty svg{width:44px;height:44px;opacity:.38;margin:0 auto 6px;}',
    'html:root body #vault .v215-vempty b{font-size:13px;font-weight:800;color:#1D1D1F;}',
    'html:root[data-theme="dark"] body #vault .v215-vempty b{color:#F2F2F7;}',
    'html:root body #vault .v215-vempty span{display:block;font-size:11.5px;line-height:1.5;color:var(--v324-gray);max-width:260px;margin:0 auto;}',
    'html:root body #vault .v215-vempty .sg5-empty-go{margin:10px auto 0;display:inline-flex;align-items:center;gap:5px;height:34px;padding:0 16px;border:0;border-radius:999px;background:var(--ap-fill,#0A6CD6);color:#fff;font-family:inherit;font-size:12.5px;font-weight:800;cursor:pointer;}',
    /* v492 · 다크 모드 '사진 추가' CTA — #0A84FF 위 흰 글씨는 3.65:1 이라 #0A63C4 로 낮춰 5.8:1 */
    'html:root[data-theme="dark"] body #vault .v215-vempty .sg5-empty-go{background:#0A63C4;}',
    'html:root body #vault .v215-vempty .sg5-empty-go svg{width:12px;height:12px;opacity:.9;margin:0;}',

    /* ══ #33 공유 시트 — QR 160px·크게 보기, 카톡 단일 주동작 ═════════ */
    'html:root body #share .share-grid{display:block !important;}',
    'html:root body #share .share-box{padding:14px !important;}',
    'html:root body #share .share-box + .share-box{margin-top:12px !important;padding:0 !important;border:0 !important;background:transparent !important;}',
    'html:root body #share .share-btns{display:grid !important;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}',
    'html:root body #share .share-btn{min-height:0;line-height:1.2;}',
    'html:root body #share .share-btns .share-btn.kk-btn{grid-column:1 / -1;height:48px !important;min-height:48px !important;display:inline-flex !important;flex-direction:row !important;align-items:center;justify-content:center;gap:7px;font-size:15px !important;font-weight:800 !important;order:-1;box-shadow:0 6px 16px rgba(254,229,0,.26);}',
    'html:root body #share .share-btn:not(.kk-btn){background:var(--ap-tile-3,rgba(120,120,128,.10)) !important;color:var(--ap-ink,#1D1D1F) !important;}',
    'html:root[data-theme="dark"] body #share .share-btn:not(.kk-btn){background:rgba(255,255,255,.10) !important;color:#F2F2F7 !important;}',
    'html:root body #share .share-btn.kk-btn svg{width:19px;height:19px;}',
    'html:root body #share .share-btn.sub{display:flex !important;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-height:64px;padding:9px 4px !important;font-size:11px !important;font-weight:700 !important;letter-spacing:-.02em;text-align:center;word-break:keep-all;line-height:1.25;}',
    'html:root body #share .share-btn.sub svg{width:19px;height:19px;opacity:.9;}',
    'html:root body #share .qr-wrap{display:flex;flex-direction:column;align-items:center;}',
    'html:root body #share .qr-box{padding:10px !important;border-radius:16px !important;display:inline-flex !important;margin:0 auto;}',
    'html:root body #share .qr-box svg{width:160px !important;height:160px !important;max-width:160px !important;transition:width .22s cubic-bezier(.32,.72,0,1),height .22s cubic-bezier(.32,.72,0,1);}',
    'html:root body #share .qr-box.is-big svg{width:min(70vw,300px) !important;height:min(70vw,300px) !important;max-width:100% !important;}',
    'html:root body #share .qr-cap{text-align:center !important;margin:8px 0 0 !important;font-size:11.5px;line-height:1.45;}',
    'html:root body #share .qr-zoom{margin:8px 0 0;display:flex;justify-content:center;}',
    'html:root body #share .qr-zoom button{border:0;border-radius:999px;background:rgba(120,120,128,.12);color:var(--v324-ink3);font-family:inherit;font-size:12px;font-weight:700;padding:0 18px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;}',

    /* ══ #apNumbers 3번째 칸 — 추정 비례율 게이지 ═══════════════════════ */
    '.sg5-rat .sg5-rat-track{position:relative;height:6px;border-radius:3px;background:rgba(120,120,128,.18);}',
    '.sg5-rat .sg5-rat-fill{position:absolute;left:0;top:0;height:100%;border-radius:3px;background:linear-gradient(90deg,rgba(255,149,0,.45),#FF9500);}',
    '.sg5-rat .sg5-rat-base{position:absolute;top:-3px;width:2px;height:12px;background:#1D1D1F;border-radius:1px;opacity:.75;}',
    'html:root[data-theme="dark"] .sg5-rat .sg5-rat-base{background:#F2F2F7;}',
    '.sg5-rat .sg5-rat-goal{position:absolute;top:-2px;width:2px;height:10px;background:#0A84FF;border-radius:1px;opacity:.55;}',
    '.sg5-rat .sg5-rat-dot{position:absolute;top:50%;width:11px;height:11px;margin:-5.5px 0 0 -5.5px;border-radius:50%;background:#FF9500;box-shadow:0 0 0 2px #fff;}',
    'html:root[data-theme="dark"] .sg5-rat .sg5-rat-dot{box-shadow:0 0 0 2px rgba(20,28,42,.95);}',
    '.sg5-rat .sg5-ap-cap{font-size:10.5px;white-space:normal;overflow:visible;text-overflow:clip;line-height:1.35;word-break:keep-all;}',
    'html:root body #apRail .ap-card[data-ap-ratio] .ap-line{word-break:keep-all;}',
    'html:root body .nw{white-space:nowrap;}',
    'html:root[data-theme="dark"] body #share .qr-zoom button{background:rgba(255,255,255,.12);color:#F2F2F7;}',

    /* ══ #34 0·개수 표현 통일 — 단위 없는 숫자에 단위 ════════════════ */
    /* (v344) #v252School '걸어서 몇 분' 섹션이 상단 도보 카드와 중복이라 사라져,
       그 카드 전용이던 두 규칙(.v252-count em.u · .v252-tile em)은 함께 걷었다. */
    /* ══ #41 카드 → 상세 줌 모프(확장) — 같은 화면 다른 요소는 흐림 ══ */
    'html:root body section.section.sg5z-dim{opacity:.34 !important;transition:opacity .22s ease;}',
    'html:root body .sg5z-zooming{will-change:transform,opacity;}',

    '@media (prefers-reduced-motion: reduce){',
    '  html:root body section.section.sg5z-dim{transition:none;}',
    '  html:root body #share .qr-box svg{transition:none;}',
    '}'
  ].join('\n');

  function injectCss() {
    var st = $('sg5V324Css');
    if (!st) { st = D.createElement('style'); st.id = 'sg5V324Css'; (D.head || D.documentElement).appendChild(st); }
    if (st.getAttribute('data-v') !== 'v324') { st.textContent = CSS; st.setAttribute('data-v', 'v324'); }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ② 도보 탭 — 클릭 안전망 + 인디케이터 재배치
     ═══════════════════════════════════════════════════════════════════════ */
  function wkTabsFix() {
    var tabs = D.querySelector('#walkCommute .wk-tabs');
    if (!tabs) return;
    /* 옛 v302 가 컨테이너에 붙였던 장식용 클래스를 걷어낸다 */
    tabs.classList.remove('sg5-seg-pill');
    tabs.style.pointerEvents = 'auto';
    if (tabs.getAttribute('data-wk-wired') !== '1') {
      tabs.setAttribute('data-wk-wired', '1');
      tabs.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('.wk-tab') : null;
        if (!b) return;
        /* 인라인 onclick 이 어떤 이유로 막혔을 때의 안전망 — wkTab 은 멱등 */
        var key = b.getAttribute('data-wk');
        if (key && typeof window.wkTab === 'function') window.wkTab(key, b);
      }, false);
    }
    $$('.wk-tab', tabs).forEach(function (b) { b.style.pointerEvents = 'auto'; });
    if (typeof tabs.__sg5place === 'function') { try { tabs.__sg5place(); } catch (e) {} }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ③ #10 도보 — 타일 → 요약 칩, 링 = 15분 기준 게이지
     ═══════════════════════════════════════════════════════════════════════ */
  var WK_ICON = { '역': 'i-map', '학교': 'i-book-open', '초': 'i-book-open', '버스': 'i-map' };
  function wkIconFor(name, sub) {
    if (/초등|학교/.test(name)) return 'i-book-open';
    if (/번|버스|환승/.test(sub || '')) return 'i-map';
    return 'i-pin';
  }
  function wkSummary() {
    var sec = $('walkCommute');
    if (!sec) return;
    var tiles = $$('.wk-sum .wk-tile', sec);
    if (!tiles.length) return;

    if (!sec.querySelector('#wkChipRow')) {
      var row = el('div', 'wk-crow');
      row.id = 'wkChipRow';
      row.setAttribute('role', 'list');
      row.setAttribute('aria-label', '도보·교통 요약');
      tiles.forEach(function (t) {
        var k = txt(t.querySelector('.wk-tile-k'));
        var b = txt(t.querySelector('b'));
        var s = txt(t.querySelector('.wk-tile-s'));
        var ic = wkIconFor(k, s);
        var c = el('div', 'wk-chip2',
          '<svg class="ic" aria-hidden="true" focusable="false"><use href="#' + ic + '"></use></svg>' +
          '<span class="k">' + k.replace(/^\d+호선\s*/, '') + '</span><b>' + b + '</b>');
        c.setAttribute('role', 'listitem');
        c.setAttribute('title', k + ' · ' + b + (s ? ' · ' + s : ''));
        row.appendChild(c);
      });
      var body = sec.querySelector('.ig2-walk-body');
      if (body) body.insertBefore(row, body.firstChild);
    }

    /* 링 = 15분 기준 게이지 (기존 dasharray 는 40분 기준이라 뜻이 없었다) */
    var rings = $$('.ig2-rings .ig2-ring', sec);
    var CIRC = 163.36;
    var BASE = 15;
    rings.forEach(function (r) {
      var em = r.querySelector('em');
      var m = em ? txt(em).match(/(\d+)\s*분/) : null;
      if (!m) return;
      var min = Number(m[1]);
      var ratio = Math.max(0, Math.min(1, min / BASE));
      var fil = r.querySelector('.fil');
      if (fil) fil.setAttribute('stroke-dasharray', (ratio * CIRC).toFixed(1) + ' ' + CIRC.toFixed(1));
      r.setAttribute('data-wk-min', String(min));
      if (min > BASE) r.setAttribute('data-wk-over', '1'); else r.removeAttribute('data-wk-over');
      var tip = r.getAttribute('data-ig2tip');
      if (tip && tip.indexOf('15분') < 0 && em) {
        r.setAttribute('data-ig2tip', tip + '&lt;br/&gt;15분 기준 ' + Math.round(ratio * 100) + '%');
      }
    });

    if (rings.length && !sec.querySelector('.wk-gauge')) {
      var g = el('div', 'wk-gauge',
        '<span class="g-h">링 = 15분 기준</span>' +
        '<span class="g-l"><i style="background:#30A94E"></i>5분 이내 좋음</span>' +
        '<span class="g-l"><i style="background:#0A84FF"></i>15분 보통</span>' +
        '<span class="g-l"><i style="background:#FF9500"></i>넘으면 주황</span>');
      var ringsBox = sec.querySelector('.ig2-rings');
      if (ringsBox && ringsBox.parentNode) ringsBox.parentNode.insertBefore(g, ringsBox.nextSibling);
    }

    var dek = sec.querySelector('.ig2-walk-card .ig2-dek');
    if (dek && dek.textContent.indexOf('15분') < 0) {
      dek.textContent = '도보 시간을 15분 기준 링으로, 경사는 화살표 배지로 표시합니다. 링이 찰수록 15분에 가깝습니다.';
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ④ #11 투표 — 0% 정돈 · 응답 후 1회 스프링 채움
     ═══════════════════════════════════════════════════════════════════════ */
  function pollRefine() {
    var sec = $('v4poll');
    if (!sec) return;
    $$('.v4-poll-opt', sec).forEach(function (o) {
      var p = o.querySelector('.v4-po-pct');
      var n = parseInt(txt(p).replace(/[^\d]/g, ''), 10);
      if (!isFinite(n)) return;
      o.classList.toggle('is-zero', n === 0);
    });
    if (sec.getAttribute('data-v324-poll') !== '1') {
      sec.setAttribute('data-v324-poll', '1');
      sec.addEventListener('click', function (e) {
        var o = e.target && e.target.closest ? e.target.closest('.v4-poll-opt') : null;
        if (!o) return;
        var bar = o.querySelector('.v4-po-bar');
        if (!bar || RM || !bar.animate) return;
        setTimeout(function () {
          try {
            bar.animate([{ transform: 'scaleX(.55)', opacity: .55 }, { transform: 'scaleX(1)', opacity: 1 }],
              { duration: 520, easing: 'cubic-bezier(.22,1.2,.36,1)' });
          } catch (err) {}
        }, 220);
      }, false);
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑤ #13 일정 — 3지표 1줄 스트립 + '일정 전체 보기'
     ═══════════════════════════════════════════════════════════════════════ */
  var SC_SHORT = ['다음 일정', '주변 입주', '입주 물량'];
  function scheduleStrip() {
    var box = $('scStats');
    if (!box) return;
    var cells = $$('.sc-stat', box);
    if (!cells.length) return;
    var rows = [];
    cells.forEach(function (c, i) {
      var sm = c.querySelector('small');
      var long = sm ? txt(sm) : '';
      if (sm && long) c.setAttribute('data-sc-long', long);
      if (!c.querySelector('.sc-stat-k')) {
        var k = el('span', 'sc-stat-k', SC_SHORT[i] || '');
        c.appendChild(k);
      }
      rows.push({ k: SC_SHORT[i] || ('지표 ' + (i + 1)), v: long || c.getAttribute('data-sc-long') || '' });
    });

    var host = box.nextElementSibling && box.nextElementSibling.classList.contains('sg5fd-row')
      ? box.nextElementSibling : box;
    if (!host.parentNode || host.parentNode.querySelector('.sc-detail')) return;
    var d = el('details', 'sc-detail');
    d.innerHTML = '<summary>일정 전체 보기</summary><ul>' + rows.map(function (r) {
      return '<li><b>' + r.k + '</b><span>' + r.v + '</span></li>';
    }).join('') + '</ul>';
    host.parentNode.insertBefore(d, host.nextSibling);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑥ #28 자료실 — 안내 1회 · 용량 대상 명확 · 빈 상태
     ═══════════════════════════════════════════════════════════════════════ */
  function vaultOne() {
    var sec = $('vault');
    if (!sec) return;
    var card = sec.querySelector('.ig3-vaultstat');
    if (card) {
      var dek = card.querySelector('.ig3-dek');
      var want = '사진은 내 기기에만 저장되고 서버로 보내지 않습니다. 앱을 지우면 사라지니 중요한 서류는 백업 파일로 보관하세요.';
      if (dek && dek.textContent.trim() !== want) dek.textContent = want;
      var cells = $$('.ig3-storage .c', card);
      var LBL = ['사진', '사진 용량', '분류'];
      cells.forEach(function (c, i) {
        var lb = c.querySelector('span');
        if (lb && LBL[i] && lb.textContent.trim() !== LBL[i]) lb.textContent = LBL[i];
      });
      /* 앱 캐시는 무엇의 용량인지 함께 적는다 */
      var src = card.querySelector('.ig3-src');
      var use = txt($('v215VUse'));
      var cache = (use.match(/앱\s*캐시\s*([\d.]+\s*[KM]B)/) || [])[1] || '';
      var baseSrc = '등기부등본 · 분양신청 통지서 · 감정평가 통지 · 서면결의서를 사진으로 모읍니다.';
      var wantSrc = cache ? baseSrc + ' · 앱 캐시 ' + cache : baseSrc;
      if (src && txt(src) !== wantSrc) src.textContent = wantSrc;
    }
    var foot = sec.querySelector('.v215-vfoot');
    if (foot && foot.textContent.indexOf('백업 파일(JSON)') >= 0) {
      foot.textContent = '사진은 긴 변 1600px로 줄여 저장하고, 목록에는 작은 썸네일만 씁니다.';
    }
    var addTop = $('v215VAdd');
    var emptyNow = $('v215VEmpty');
    if (addTop && emptyNow) {
      var isEmpty = emptyNow.getClientRects().length > 0 && getComputedStyle(emptyNow).display !== 'none';
      addTop.hidden = isEmpty;
      addTop.style.display = isEmpty ? 'none' : '';
    }
    var empty = $('v215VEmpty');
    if (empty && !empty.querySelector('.sg5-empty-go')) {
      var btn = el('button', 'sg5-empty-go',
        '<svg class="ic" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"></path></svg>사진 추가');
      btn.type = 'button';
      btn.addEventListener('click', function () {
        var a = $('v215VAdd'); if (a) a.click();
      });
      empty.appendChild(btn);
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑦ #33 공유 시트 — 카톡 단일 주동작 · QR 160px · 크게 보기
     ═══════════════════════════════════════════════════════════════════════ */
  function shareSheetFix() {
    var sheet = $('rvShareSheet');
    if (!sheet) return;
    var btns = sheet.querySelector('.share-btns');
    if (btns && btns.getAttribute('data-v324') !== '1') {
      btns.setAttribute('data-v324', '1');
      var kk = btns.querySelector('.share-btn.kk-btn');
      if (kk) btns.insertBefore(kk, btns.firstChild);
      $$('.share-btn.sub', btns).forEach(function (b) {
        var lb = txt(b);
        b.setAttribute('aria-label', lb);
      });
    }
    var qbox = sheet.querySelector('.qr-box');
    if (qbox && !qbox.parentNode.classList.contains('qr-wrap')) {
      var wrap = el('div', 'qr-wrap');
      qbox.parentNode.insertBefore(wrap, qbox);
      wrap.appendChild(qbox);
      var z = el('div', 'qr-zoom', '<button type="button">크게 보기</button>');
      wrap.appendChild(z);
      z.querySelector('button').addEventListener('click', function () {
        var big = qbox.classList.toggle('is-big');
        this.textContent = big ? '작게 보기' : '크게 보기';
      });
    }
    var cap = sheet.querySelectorAll('.qr-cap');
    if (cap.length && cap[cap.length - 1].textContent.indexOf('비추') >= 0) {
      cap[cap.length - 1].textContent = '휴대폰 카메라로 QR을 비추면 페이지가 바로 열립니다.';
    }
    var sub = sheet.querySelector('#share .ap-d');
    if (sub && sub.textContent.indexOf('링크 복사와') >= 0) sub.textContent = '카톡 공유와 QR로 바로 열기';
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑦-b #apNumbers 3번째 칸 — 추정 비례율 · 권리가액 게이지
          (100% 기준선 + 추정 마커 + 110% 목표, 계산기 값과 같은 산식)
     ═══════════════════════════════════════════════════════════════════════ */
  function manwon(label) {
    /* "권리가액 2억 0,000만" → 20000(만원) */
    var s = String(label || '');
    var eok = s.match(/([\d,]+)\s*억/);
    var man = s.match(/억\s*([\d,]+)\s*만/);
    var only = s.match(/([\d,]+)\s*만/);
    var n = 0;
    if (eok) n += Number(eok[1].replace(/,/g, '')) * 10000;
    if (man) n += Number(man[1].replace(/,/g, ''));
    if (!eok && only) n += Number(only[1].replace(/,/g, ''));
    return n;
  }
  function eokLabel(man) {
    if (!man) return '—';
    var eok = Math.floor(man / 10000), rest = Math.round(man % 10000);
    if (eok && rest) return eok + '억 ' + rest.toLocaleString() + '만';
    if (eok) return eok + '억';
    return rest.toLocaleString() + '만';
  }
  /* 사이트 손익분기 모델(sg5-v235-r3a BZ)과 같은 상수 — 일반분양 평당 1,900만 가정 */
  var BZ = { MEMBER: 2301, SALE_HH: 1115, PY: 34, PRICE: 627780000, SHOP: 30000000000, OLD: 897390000000, COST: 1310000000000, P: 19000000 };
  function bzRatio() {
    var rev = BZ.MEMBER * BZ.PRICE + BZ.SALE_HH * BZ.PY * BZ.P + BZ.SHOP;
    return (rev - BZ.COST) / BZ.OLD * 100;
  }
  function apRatio() {
    var card = D.querySelector('#apRail .ap-card[data-ap-ratio]');
    if (!card) return;
    var ratio = Math.round(bzRatio() * 10) / 10;
    var baseMan = manwon(txt($('baseRight'))) || 20000;
    var goalMan = manwon(txt($('optRight'))) || 22000;
    var mineMan = Math.round(baseMan * ratio / 100);

    var num = card.querySelector('.ap-num');
    if (num && num.getAttribute('data-v324') !== '1') {
      num.setAttribute('data-v324', '1');
      num.innerHTML = (Math.round(ratio * 10) / 10).toFixed(1) + '<small>%</small>';
    }
    var line = card.querySelector('.ap-line');
    var wantLine = '설계변경(안) 반영 전<br><span class="nw">110%면 ' + eokLabel(goalMan) + '</span>';
    if (line && line.getAttribute('data-v324') !== '1') {
      line.setAttribute('data-v324', '1');
      line.innerHTML = wantLine;
    }

    if (card.querySelector('.sg5-rat')) return;
    var lo = 90, hi = 115;
    var pos = function (v) { return Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100)); };
    var v = el('div', 'sg5-ap-viz sg5-rat');
    v.innerHTML =
      '<div class="sg5-rat-track">' +
        '<span class="sg5-rat-fill" style="width:' + pos(ratio).toFixed(1) + '%"></span>' +
        '<u class="sg5-rat-base" style="left:' + pos(100).toFixed(1) + '%"></u>' +
        '<u class="sg5-rat-goal" style="left:' + pos(110).toFixed(1) + '%"></u>' +
        '<i class="sg5-rat-dot" style="left:' + pos(ratio).toFixed(1) + '%"></i>' +
      '</div>' +
      '<span class="sg5-ap-cap">기준 100% ' + eokLabel(baseMan) + '<br>추정 ' + (Math.round(ratio*10)/10).toFixed(1) + '% · ' + eokLabel(mineMan) + '</span>';
    var host = card.querySelector('.ap-line') || card.querySelector('.ap-num');
    if (host && host.parentNode) host.parentNode.insertBefore(v, host.nextSibling);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑧ #34 0·개수 단위 통일
     ═══════════════════════════════════════════════════════════════════════ */
  function unitFix() {
    $$('#v252School .v252-count b').forEach(function (b) {
      if (b.querySelector('em')) return;
      var m = txt(b).match(/^(\d+)$/m);
      if (!m) return;
      b.innerHTML = m[1] + '<em class="u">개</em>';
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑨ #41 카드 → 상세 줌 모프 확장 (단지·자료·회의록·보관함 사진)
     ═══════════════════════════════════════════════════════════════════════ */
  var CARD_SEL = '#archive .ig3-file,#archive .dtl-more,#archive .dtl-card,' +
    '#safetyMargin .sm-comp-card,#safetyMargin .sm-kpi-card,' +
    '#v4meeting .v4-step,#vault .v215-vt,#vault .v215-vadd';
  /* 겹침 화면은 여는 방법이 제각각(.open · .is-open · 인라인 style)이라
     클래스가 아니라 '지금 화면에 실제로 보이는가'로 판별한다 */
  var OV_SEL = '.arc-modal-backdrop,#pdfModal,#sg5PdfReader,#lightbox,.sg5v-modal,.rv-sheet,.att-modal,' +
    '.news-modal-backdrop,.cmt-photo-modal,.sens-modal-bd,#dlModal,#installGuideModal,.sky-sheet';
  var SURF_SEL = '#sg5PdfReader .v215-pr-body,.arc-modal,.pdf-modal,.sg5v-modal-box,.rv-sheet-card,.att-modal,#lightbox img,[role="dialog"]';

  function shown(e) {
    if (!e || !e.getClientRects().length) return false;
    var cs = getComputedStyle(e);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.05;
  }
  function openOverlays() { return $$(OV_SEL).filter(shown); }
  function surfaceIn(ov) {
    var list = $$(SURF_SEL, ov).filter(shown);
    if (!list.length) list = [ov];
    return list[0];
  }
  function dimOthers(sec) {
    $$('.rv-pane.is-active section.section').forEach(function (s) {
      if (s !== sec) s.classList.add('sg5z-dim');
    });
  }
  function undim() { $$('section.section.sg5z-dim').forEach(function (s) { s.classList.remove('sg5z-dim'); }); }

  function zoomExtend() {
    if (D.documentElement.getAttribute('data-v324-zoom') === '1') return;
    D.documentElement.setAttribute('data-v324-zoom', '1');

    D.addEventListener('click', function (e) {
      var card = e.target && e.target.closest ? e.target.closest(CARD_SEL) : null;
      if (!card || RM) return;
      if (D.querySelector('.a248-zoom')) return;           /* 기존 엔진이 이미 모프 중 */
      var before = openOverlays();
      var sec = card.closest('section.section');
      var rect = card.getBoundingClientRect();
      var tries = 0;
      var timer = setInterval(function () {
        tries += 1;
        var list = openOverlays().filter(function (o) { return before.indexOf(o) < 0; });
        if (!list.length) {
          if (tries > 14) clearInterval(timer);
          return;
        }
        clearInterval(timer);
        var ov = list[0];
        if (ov.__a248Zoomed || ov.__sg5v324zoom) return;
        /* v248 줌 모프·v240 PDF 모프가 이미 맡은 화면은 두 번 그리지 않는다 */
        if (ov.querySelector('.ig3-morph, .a248-zoom') || D.querySelector('.a248-zoom')) return;
        var surf = surfaceIn(ov);
        if (!surf || !surf.animate) return;
        var b = surf.getBoundingClientRect();
        if (b.width < 80 || b.height < 80) return;
        ov.__sg5v324zoom = 1;
        var sx = Math.max(0.08, Math.min(1, rect.width / b.width));
        var sy = Math.max(0.08, Math.min(1, rect.height / b.height));
        var dx = (rect.left + rect.width / 2) - (b.left + b.width / 2);
        var dy = (rect.top + rect.height / 2) - (b.top + b.height / 2);
        var r0 = Math.min(14, rect.width / 2);
        var rad = (parseFloat(getComputedStyle(surf).borderTopLeftRadius) || 0) + 'px';
        if (sec) setTimeout(function () { dimOthers(sec); }, 120);
        surf.classList.add('sg5z-zooming');
        var fin = function () { surf.classList.remove('sg5z-zooming'); };
        try {
          var anim = surf.animate([
            { borderRadius: r0 + 'px', transform: 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')', opacity: 0.66 },
            { borderRadius: rad, transform: 'none', opacity: 1 }
          ], { duration: 320, easing: 'cubic-bezier(.32,.72,0,1)' });
          if (anim.finished && anim.finished.then) anim.finished.then(fin, fin); else setTimeout(fin, 340);
        } catch (err) { fin(); }

        /* 겹침 화면이 닫히면 흐림을 되돌린다 */
        var watch = setInterval(function () {
          if (!shown(ov) || !ov.isConnected) {
            clearInterval(watch); undim(); ov.__sg5v324zoom = 0;
          }
        }, 300);
      }, 60);
    }, true);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑩ #42 아코디언 — 내부 stagger 30ms + translateY 6px
     ═══════════════════════════════════════════════════════════════════════ */
  function stagger(kids) {
    if (RM || !kids || !kids.length) return;
    kids.slice(0, 14).forEach(function (k, i) {
      if (!k.animate || !k.getClientRects().length) return;
      try {
        var a = k.animate([
          { opacity: 0, transform: 'translateY(6px)' },
          { opacity: 1, transform: 'none' }
        ], { duration: 260, delay: i * 30, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'both' });
        a.onfinish = function () { try { a.cancel(); } catch (e) {} k.style.removeProperty('will-change'); };
        k.style.willChange = 'opacity, transform';
      } catch (e) {}
    });
  }
  function accStagger() {
    if (D.documentElement.getAttribute('data-v324-acc') === '1') return;
    D.documentElement.setAttribute('data-v324-acc', '1');

    D.addEventListener('toggle', function (e) {
      var d = e.target;
      if (!d || d.tagName !== 'DETAILS' || !d.open) return;
      if (!d.closest('#facts,#faq,#compare,#busanRdev,#archive,#scheduleCal')) return;
      var body = d.querySelector('.a120-acc-body, .sg5-acc-body, .bx-region-body') || d.lastElementChild || d;
      stagger(Array.prototype.slice.call(body.children));
    }, true);

    D.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[aria-expanded],.a120-acc-btn,.sg5-more') : null;
      if (!b) return;
      if (!b.closest('#facts,#faq,#compare,#busanRdev')) return;
      setTimeout(function () {
        var host = b.closest('details') || b.parentElement;
        var body = null;
        if (host) body = host.querySelector('.a120-acc-body, .sg5-acc-body, .bx-region-body');
        if (!body && b.parentElement) body = b.parentElement.nextElementSibling;
        if (!body || !body.getClientRects().length) return;
        stagger(Array.prototype.slice.call(body.children));
      }, 170);
    }, true);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑪ 부트
     ═══════════════════════════════════════════════════════════════════════ */
  var RUNNERS = [
    ['wkTabs', wkTabsFix], ['wkSum', wkSummary], ['poll', pollRefine], ['schedule', scheduleStrip],
    ['vault', vaultOne], ['share', shareSheetFix], ['unit', unitFix], ['apRatio', apRatio]
  ];
  function runAll() { RUNNERS.forEach(function (r) { safe(r[0], r[1]); }); }

  function boot() {
    injectCss();
    runAll();
    safe('zoom', zoomExtend);
    safe('acc', accStagger);
    setTimeout(runAll, 500);
    setTimeout(runAll, 1500);
    setTimeout(runAll, 3200);
    setTimeout(runAll, 6500);

    /* 탭 전환·패널 재렌더 뒤 다시 */
    new MutationObserver(function () { setTimeout(runAll, 260); setTimeout(runAll, 820); })
      .observe(D.body, { attributes: true, attributeFilter: ['data-rv-tab', 'class'] });

    D.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('.rv-tab,.rv-subtab,[data-subtab],[data-nav-action]') : null;
      if (!t) return;
      setTimeout(runAll, 300);
      setTimeout(runAll, 900);
    }, { passive: true, capture: true });

    /* 자료실 통계·투표 집계가 다시 그려지면 한 번 더 */
    var v = $('v215VaultBody');
    if (v) {
      var t1 = 0;
      new MutationObserver(function () {
        clearTimeout(t1); t1 = setTimeout(function () { safe('vault', vaultOne); }, 120);
      }).observe(v, { childList: true, subtree: true, characterData: true });
    }
    var p = $('v4PollRoot');
    if (p) {
      var t2 = 0;
      new MutationObserver(function () {
        clearTimeout(t2); t2 = setTimeout(function () { safe('poll', pollRefine); }, 120);
      }).observe(p, { childList: true, subtree: true, characterData: true });
    }

    window.addEventListener('resize', function () {
      safe('wk', wkTabsFix);
      $$('.sg5-seg').forEach(function (b) { if (typeof b.__sg5place === 'function') { try { b.__sg5place(); } catch (e) {} } });
    }, { passive: true });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
