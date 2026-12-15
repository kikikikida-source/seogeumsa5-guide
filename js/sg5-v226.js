/* ═══════════════════════════════════════════════════════════════════════════
   v226 · 고도화 2차 — ① 상황별 빠른 해결 허브 ② 새 버전·오프라인 안심 배너
                          ③ 맞춤 푸시 토픽 재동기화
   ───────────────────────────────────────────────────────────────────────────
   · v200의 #v200Hub(내 상황 5칩)와 겹치지 않게, 이 허브는 '무엇을 하려는가'
     (이사·명도 / 세금·분담금 / 총회·서류 / 시세·입주) 4칩만 다룬다.
     #apNumbers(핵심 수치) 아래에 한 줄 스트립으로 서고, 칩을 누르면 그 자리에서
     추천 도구 3~4개가 펼쳐진다. 끝줄에서 기존 '내 상황' 허브로 이어 준다.
   · 배너는 v221 유리 캡슐 스타일. 헤더 바로 아래(다이나믹 아일랜드·헤더와
     겹치지 않음)에 뜨고, 스크롤로 헤더가 줄면 같이 따라 올라간다.
   · 새 api/*.js 파일은 만들지 않는다(Vercel Hobby 함수 12개 제한).
   · 기존 기능은 지우지 않는다. 이 파일은 덧붙이기만 한다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v226) return;
  window.__sg5v226 = 1;

  var V = 'v226';

  /* ── 기본 도구 ─────────────────────────────────────────────────────── */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ico(id, px) {
    var sz = px || 16;
    return '<svg class="ic" aria-hidden="true" focusable="false" style="width:' + sz + 'px;height:' + sz + 'px"><use href="#' + id + '"></use></svg>';
  }
  function haptic(kind) {
    var ms = kind === 'tab' ? 10 : 9;
    try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {}
  }
  function LSget(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function LSset(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }

  /* ── 스타일 ─────────────────────────────────────────────────────────── */
  var CSS = [
    /* ① 상황 허브 */
    '.v226-hub{scroll-margin-top:86px}',
    '.v226-h2{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;margin:0 0 8px;font-size:.94rem;font-weight:900;letter-spacing:-.04em;line-height:1.25;color:var(--v5-ink);word-break:keep-all}',
    '.v226-kick{display:inline-flex;align-items:center;gap:4px;font-size:.6rem;font-weight:900;letter-spacing:.02em;color:var(--v5-brand);flex:0 0 auto}',
    '.v226-kick .ic{width:13px;height:13px}',
    '.v226-chips{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}',
    '.v226-chip{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 2px 7px;border-radius:14px;border:1px solid var(--v5-line);background:var(--v5-bg);color:var(--v5-sub);font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;min-width:0;transition:background .2s ease,border-color .2s ease,transform .18s cubic-bezier(.22,.9,.3,1)}',
    '.v226-chip:active{transform:scale(.96)}',
    '.v226-chip .v226-cic{display:grid;place-items:center;width:24px;height:24px;border-radius:8px;background:rgba(22,136,240,.1);color:var(--v5-brand);flex:0 0 auto}',
    '.v226-chip .v226-cic .ic{width:14px;height:14px}',
    '.v226-chip b{font-size:.62rem;font-weight:900;letter-spacing:-.035em;line-height:1.15;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;display:block}',
    '.v226-chip[aria-selected="true"]{background:rgba(22,136,240,.1);border-color:var(--v5-brand);box-shadow:0 0 0 1.5px var(--v5-brand) inset;color:#1266c4}',
    '.v226-chip[aria-selected="true"] .v226-cic{background:rgba(22,136,240,.18)}',
    'html[data-theme="dark"] .v226-chip[aria-selected="true"]{background:rgba(95,176,255,.16);color:#cbe6ff}',
    'html[data-theme="dark"] .v226-chip .v226-cic{background:rgba(95,176,255,.14)}',
    '.v226-panel{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows .34s cubic-bezier(.22,.9,.3,1),opacity .22s ease}',
    '.v226-panel.is-on{grid-template-rows:1fr;opacity:1}',
    '.v226-panel>.v226-pin{overflow:hidden;min-height:0}',
    '.v226-pbox{margin-top:8px;padding:11px 11px 10px;border:1px solid var(--v5-line);border-radius:16px;background:var(--v5-soft)}',
    '.v226-phead{display:block;margin:0 0 8px;min-width:0}',
    '.v226-phead b{display:block;font-size:.82rem;font-weight:900;letter-spacing:-.03em;color:var(--v5-ink);line-height:1.25;word-break:keep-all}',
    '.v226-phead span{display:block;margin-top:2px;font-size:.63rem;font-weight:700;color:var(--v5-sub);line-height:1.45;word-break:keep-all}',
    '.v226-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:6px}',
    '.v226-it{display:flex;align-items:center;gap:7px;text-align:left;padding:8px 9px;border-radius:12px;border:1px solid var(--v5-line);background:var(--v5-bg);color:var(--v5-ink);font-family:inherit;cursor:pointer;min-width:0;-webkit-tap-highlight-color:transparent;transition:transform .18s cubic-bezier(.22,.9,.3,1)}',
    '.v226-it:active{transform:scale(.97)}',
    '.v226-it .v226-iic{display:grid;place-items:center;width:24px;height:24px;border-radius:8px;background:rgba(22,136,240,.1);color:var(--v5-brand);flex:0 0 auto}',
    '.v226-it .v226-iic .ic{width:14px;height:14px}',
    '.v226-it-b{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1 1 auto}',
    '.v226-it-b b{font-size:.71rem;font-weight:900;letter-spacing:-.03em;line-height:1.25;word-break:keep-all}',
    '.v226-it-b em{font-style:normal;font-size:.6rem;font-weight:700;color:var(--v5-sub);line-height:1.35;word-break:keep-all;overflow-wrap:normal}',
    '.v226-it-a{flex:0 0 auto;color:var(--v5-brand);font-size:.8rem;font-weight:900;opacity:.7}',
    '.v226-it:last-child:nth-child(odd){grid-column:1/-1}',
    'html[data-theme="dark"] .v226-it .v226-iic{background:rgba(95,176,255,.14)}',
    '.v226-more{display:block;width:100%;margin:8px 0 0;padding:0;border:0;background:transparent;color:var(--v5-sub);font-family:inherit;font-size:.61rem;font-weight:800;letter-spacing:-.02em;line-height:1.4;text-align:left;cursor:pointer;word-break:keep-all}',
    '.v226-more b{color:var(--v5-brand);font-weight:900}',
    'html[data-bighand="1"] .v226-chips{grid-template-columns:repeat(2,minmax(0,1fr))}',
    'html[data-bighand="1"] .v226-chip b{font-size:.56rem}',
    'html[data-bighand="1"] .v226-h2{font-size:.84rem}',
    'html[data-bighand="1"] .v226-grid{grid-template-columns:minmax(0,1fr)}',
    '@media (max-width:339px){.v226-chip b{font-size:.56rem}.v226-chip{padding:7px 2px 6px}}',

    /* ② 새 버전 · 오프라인 배너 */
    '.v226-bn{position:fixed;left:10px;right:10px;top:58px;z-index:9700;display:flex;align-items:center;gap:8px;padding:9px 9px 9px 11px;border-radius:18px;',
    'background:rgba(255,255,255,.9);border:1px solid rgba(255,255,255,.72);box-shadow:0 12px 30px rgba(8,20,40,.26),0 1px 0 rgba(255,255,255,.7) inset;',
    '-webkit-backdrop-filter:blur(22px) saturate(180%);backdrop-filter:blur(22px) saturate(180%);color:#0b1b33;',
    'opacity:0;transform:translate3d(0,-10px,0) scale(.97);pointer-events:none;',
    'transition:opacity .26s ease,transform .42s cubic-bezier(.22,.9,.3,1),background .3s ease}',
    '.v226-bn.is-on{opacity:1;transform:translate3d(0,0,0) scale(1);pointer-events:auto}',
    'html[data-theme="dark"] .v226-bn{background:rgba(20,28,42,.9);border-color:rgba(120,170,255,.28);box-shadow:0 14px 32px rgba(0,0,0,.46),0 1px 0 rgba(255,255,255,.08) inset;color:#e8f1ff}',
    '.v226-bn.is-off{background:rgba(255,247,237,.95);border-color:rgba(245,158,11,.42)}',
    'html[data-theme="dark"] .v226-bn.is-off{background:rgba(58,42,20,.94);border-color:rgba(245,158,11,.42)}',
    '.v226-bn.is-ok{background:rgba(236,253,245,.95);border-color:rgba(16,185,129,.4)}',
    'html[data-theme="dark"] .v226-bn.is-ok{background:rgba(17,48,40,.94);border-color:rgba(16,185,129,.4)}',
    '.v226-bn-ic{display:grid;place-items:center;width:30px;height:30px;border-radius:11px;background:rgba(22,136,240,.14);color:#1266c4;flex:0 0 auto}',
    '.v226-bn.is-off .v226-bn-ic{background:rgba(245,158,11,.18);color:#b45309}',
    '.v226-bn.is-ok .v226-bn-ic{background:rgba(16,185,129,.18);color:#0f766e}',
    'html[data-theme="dark"] .v226-bn-ic{background:rgba(95,176,255,.18);color:#9ecbff}',
    '.v226-bn-tx{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1 1 auto}',
    '.v226-bn-tx b{font-size:.74rem;font-weight:900;letter-spacing:-.03em;line-height:1.25;word-break:keep-all}',
    '.v226-bn-tx small{font-size:.6rem;font-weight:700;opacity:.86;line-height:1.35;word-break:keep-all}',
    '.v226-bn-act{flex:0 0 auto;padding:8px 11px;border:0;border-radius:999px;background:#1688F0;color:#fff;font-family:inherit;font-size:.64rem;font-weight:900;letter-spacing:-.02em;cursor:pointer;box-shadow:0 3px 10px rgba(22,136,240,.34);transition:transform .16s ease}',
    '.v226-bn-act:active{transform:scale(.94)}',
    '.v226-bn-x{flex:0 0 auto;display:grid;place-items:center;width:26px;height:26px;padding:0;border:0;border-radius:50%;background:rgba(15,32,60,.07);color:inherit;font-size:.8rem;font-weight:900;line-height:1;cursor:pointer}',
    'html[data-theme="dark"] .v226-bn-x{background:rgba(255,255,255,.1)}',
    'html[data-bighand="1"] .v226-bn-tx b{font-size:.62rem}',
    'html[data-bighand="1"] .v226-bn-tx small{font-size:.54rem}',
    'html[data-bighand="1"] .v226-bn-act{font-size:.56rem;padding:7px 9px}',
    '@media (max-width:359px){.v226-bn-tx small{display:none}}',
    '@media (prefers-reduced-motion:reduce){.v226-bn,.v226-panel,.v226-chip,.v226-it{transition:none !important}}'
  ];

  function injectCss() {
    if ($('v226Css')) return;
    var st = document.createElement('style');
    st.id = 'v226Css';
    st.textContent = CSS.join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ① 상황별 빠른 해결 허브
     ═══════════════════════════════════════════════════════════════════════ */
  var SIT_KEY = 'sg5_situation_v1';

  /* 대상 섹션은 실제 DOM 기준으로 연결한다.
     (브리프의 #sg5VaultBox·#sg5ResolutionTracker·#sg5NoticeReader·#sg5MapBox는
      DOM에 없어 각각 #vault·#resolution·#anNotice·#location 으로 잇는다.) */
  var SITS = [
    {
      k: 'move', icon: 'i-crane', chip: '이사·명도',
      label: '이사 · 명도 준비', desc: '세입자 만기와 통지 기한, 명도 자금을 날짜로 정리해요.',
      items: [
        { go: 'v200Lease', icon: 'i-scale', t: '임대차·명도 계산기', d: '보증금·명도비 계산' },
        { go: 'sg5LeaseTimeline', icon: 'i-clock', t: '갱신·명도 타임라인', d: '통지 기한·명도일 계산' },
        { go: 'sg5DdayCalendar', icon: 'i-calendar', t: '내 D-Day 캘린더', d: '일정을 폰 캘린더로' },
        { go: 'moveLoanCalc', icon: 'i-trend', t: '이주비 한도·이자', d: '부족액 대출 가늠' }
      ]
    },
    {
      k: 'tax', icon: 'i-scale', chip: '세금·분담금',
      label: '세금 · 분담금 고민', desc: '권리가액부터 공동명의·양도세까지 내 숫자로 비교해요.',
      items: [
        { go: 'rightValueCalc', icon: 'i-search', t: '권리가액 가늠기', d: '감정가·대지지분 역산' },
        { go: 'sg5JointOwnerCalc', icon: 'i-buildings', t: '공동명의 설계표', d: '단독 vs 5:5 세금' },
        { go: 'taxDiagnosis', icon: 'i-calc', t: '세금 1분 진단', d: '취득·양도세 방향' },
        { go: 'liquidationVsSale', icon: 'i-chart', t: '분양 vs 현금청산', d: '어느 쪽이 얼마나 남는지' }
      ]
    },
    {
      k: 'docs', icon: 'i-doc', chip: '총회·서류',
      label: '총회 · 서류 떼기', desc: '양식 인쇄부터 의결 이행 확인까지 한 줄로 끝내요.',
      items: [
        { go: 'sg5PrintForms', icon: 'i-print', t: '서면결의·이의신청 양식', d: '인쇄·PDF 저장' },
        { go: 'vault', icon: 'i-folder', t: '내 서류 보관함', d: '등기부·통지서 보관' },
        { go: 'resolution', icon: 'i-check-circle', t: '의결 이행 추적표', d: '가결 뒤 진행 상태' },
        { go: 'anNotice', icon: 'i-megaphone', t: '공지·총회 공고', d: '운영진 공지 읽기' }
      ]
    },
    {
      k: 'market', icon: 'i-trend', chip: '시세·입주',
      label: '시세 · 입주 전망', desc: '주변 실거래와 평형별 자산가치로 입주 전 전망을 봐요.',
      items: [
        { go: 'asilNationalBox', icon: 'i-chart', t: '아실 실거래 검색', d: '전국 단지 시세' },
        { go: 'typeAssetCompare', icon: 'i-buildings', t: '평형별 입주 자산가치', d: '총투자금·예상 시세' },
        { go: 'location', icon: 'i-map', t: '단지 위치·입지 지도', d: '역·학군·생활권' }
      ]
    }
  ];

  function sitRead() {
    var k = String(LSget(SIT_KEY, '') || '');
    for (var i = 0; i < SITS.length; i++) if (SITS[i].k === k) return k;
    return '';
  }
  function sitSave(k) { LSset(SIT_KEY, k || ''); }

  function buildHub() {
    var pane = $('pane-home');
    if (!pane) return;

    /* 핵심 수치(#apNumbers) 아래 · MY BOX(#rvMy) 아래 · 홈 맨 앞 순서로 자리를 잡는다.
       다른 모듈이 섹션을 늦게 끼워 넣으면 자리가 밀리므로, 다시 불릴 때마다 제자리로 돌린다. */
    function place(sec) {
      var t = $('apNumbers') || $('rvMy');
      if (t && t.parentNode && pane.contains(t)) {
        if (sec.parentNode !== t.parentNode || sec.previousElementSibling !== t) {
          t.parentNode.insertBefore(sec, t.nextSibling);
        }
        return;
      }
      if (sec.parentNode !== pane) pane.insertBefore(sec, pane.firstChild);
    }

    var exist = $('sg5QuickSituationHub');
    if (exist) { place(exist); return; }

    var sec = document.createElement('section');
    sec.className = 'section v185 v226-hub in';
    sec.id = 'sg5QuickSituationHub';
    sec.setAttribute('data-group', 'home');
    sec.setAttribute('aria-labelledby', 'v226HubT');
    sec.style.scrollMarginTop = '86px';

    sec.innerHTML = '<h2 id="v226HubT" class="v226-h2"><span class="v226-kick">' + ico('i-compass', 13) + '상황 바로가기</span>지금 어떤 걸 찾으세요?</h2>'
      + '<div class="v226-chips" role="tablist" aria-label="상황 고르기">'
      + SITS.map(function (s) {
        return '<button type="button" class="v226-chip" role="tab" id="v226Tab_' + s.k + '" data-v226sit="' + s.k + '"'
          + ' aria-selected="false" aria-controls="v226Panel_' + s.k + '" aria-label="' + esc(s.label) + '"'
          + ' tabindex="-1"><span class="v226-cic">' + ico(s.icon, 15) + '</span><b>' + esc(s.chip) + '</b></button>';
      }).join('')
      + '</div>'
      + SITS.map(function (s) {
        return '<div class="v226-panel" id="v226Panel_' + s.k + '" role="tabpanel" aria-labelledby="v226Tab_' + s.k + '">'
          + '<div class="v226-pin"><div class="v226-pbox">'
          + '<p class="v226-phead"><b>' + esc(s.label) + '</b><span>' + esc(s.desc) + '</span></p>'
          + '<div class="v226-grid">'
          + s.items.map(function (it) {
            return '<button type="button" class="v226-it" data-v226go="' + it.go + '" aria-label="' + esc(it.t + ' 열기') + '">'
              + '<span class="v226-iic">' + ico(it.icon, 14) + '</span>'
              + '<span class="v226-it-b"><b>' + esc(it.t) + '</b><em>' + esc(it.d) + '</em></span>'
              + '<span class="v226-it-a" aria-hidden="true">›</span></button>';
          }).join('')
          + '</div></div></div></div>';
      }).join('')
      + '<button type="button" class="v226-more" id="v226More"><b>매수·입주·청산</b>은 아래 ‘내 상황’에서 ›</button>';

    place(sec);

    var state = { open: sitRead() };

    function paint() {
      SITS.forEach(function (s) {
        var tab = $('v226Tab_' + s.k);
        var pan = $('v226Panel_' + s.k);
        var on = state.open === s.k;
        if (tab) {
          tab.setAttribute('aria-selected', on ? 'true' : 'false');
          tab.setAttribute('tabindex', on ? '0' : '-1');
        }
        if (pan) {
          if (on) pan.classList.add('is-on');
          else pan.classList.remove('is-on');
        }
      });
    }

    function open(k, scroll) {
      var same = state.open === k;
      state.open = same ? '' : k;
      sitSave(state.open);
      paint();
      if (state.open) {
        haptic('tab');
        if (scroll) {
          setTimeout(function () {
            var pan = $('v226Panel_' + state.open);
            if (pan && pan.scrollIntoView) {
              try { pan.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) { pan.scrollIntoView(); }
            }
          }, 120);
        }
      }
    }

    sec.addEventListener('click', function (e) {
      var chip = e.target.closest ? e.target.closest('[data-v226sit]') : null;
      if (chip) { open(chip.getAttribute('data-v226sit'), true); return; }
      var it = e.target.closest ? e.target.closest('[data-v226go]') : null;
      if (it) {
        var id = it.getAttribute('data-v226go');
        haptic('tab');
        if (typeof window.sg5JumpTo === 'function') { window.sg5JumpTo(id, { flash: true, exitSearch: true }); return; }
        var el = $(id);
        if (el && el.scrollIntoView) { try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (err) { el.scrollIntoView(); } }
        return;
      }
      if (e.target.closest && e.target.closest('#v226More')) {
        haptic('tab');
        if (typeof window.sg5JumpTo === 'function') window.sg5JumpTo('v200Hub', { flash: true, exitSearch: true });
      }
    });

    /* 키보드: 좌우 화살표로 칩 이동 */
    sec.addEventListener('keydown', function (e) {
      var t = e.target;
      if (!t || !t.getAttribute || !t.getAttribute('data-v226sit')) return;
      var i = -1;
      SITS.forEach(function (s, n) { if (s.k === t.getAttribute('data-v226sit')) i = n; });
      if (i < 0) return;
      var next = -1;
      if (e.key === 'ArrowRight') next = (i + 1) % SITS.length;
      else if (e.key === 'ArrowLeft') next = (i - 1 + SITS.length) % SITS.length;
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(SITS[i].k, true); return; }
      if (next < 0) return;
      e.preventDefault();
      var nt = $('v226Tab_' + SITS[next].k);
      if (nt) { nt.focus(); open(SITS[next].k, false); }
    });

    paint();
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ② 새 버전 · 오프라인 안심 배너
     ═══════════════════════════════════════════════════════════════════════ */
  var BN = { el: null, kind: '', t: 0, placed: false };
  var DISMISS_KEY = 'sg5_v226_bn_dismiss';

  function bnEl() {
    if (BN.el && BN.el.isConnected) return BN.el;
    var el = document.createElement('div');
    el.id = 'v226Banner';
    el.className = 'v226-bn';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.innerHTML = '<span class="v226-bn-ic" id="v226BnIc">' + ico('i-refresh', 16) + '</span>'
      + '<span class="v226-bn-tx"><b id="v226BnT">새 버전이 나왔어요</b><small id="v226BnS">지금 새로고침하면 최신 화면으로 바뀝니다</small></span>'
      + '<button type="button" class="v226-bn-act" id="v226BnAct">지금 새로고침</button>'
      + '<button type="button" class="v226-bn-x" id="v226BnX" aria-label="배너 닫기">✕</button>';
    document.body.appendChild(el);

    el.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest && t.closest('#v226BnX')) {
        hideBanner(true);
        return;
      }
      if (t.closest && t.closest('#v226BnAct')) {
        applyUpdate();
        return;
      }
    });
    BN.el = el;
    return el;
  }

  /* v383 · 배너가 서브탭 바(.v250-nav · .sg5-uni · .rv-subtabs)를 덮지 않게 —
     머리말과 서브탭 바 사이에 들어갈 자리가 있으면 그 틈에, 없으면 바 아래로 내린다.
     (예전: 머리말 아래 7px 고정 → 시세·자료처럼 바가 바로 붙는 화면에서 칩이 가렸다) */
  function barGap() {
    var out = { top: 1e9, bottom: 0 };
    var pane = document.querySelector('.rv-pane.is-active') || document.getElementById('pane-home');
    var nodes = [];
    if (pane) {
      var nav = pane.querySelector('.v250-nav');
      if (nav) nodes.push(nav);
      var subs = pane.querySelector('.rv-subtabs');
      if (subs) nodes.push(subs);
      var uni = pane.querySelector('.sg5-uni');
      if (uni) nodes.push(uni);
    }
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      var cs = window.getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      var r = n.getBoundingClientRect();
      if (r.height < 4) continue;
      if (r.top < out.top) out.top = r.top;
      if (r.bottom > out.bottom) out.bottom = r.bottom;
    }
    if (out.top === 1e9) out.top = 0;
    return out;
  }

  function placeBanner() {
    if (!BN.el) return;
    var hdr = $('rvHeader');
    var hdrB = 58;
    if (hdr) {
      var r = hdr.getBoundingClientRect();
      if (r.height > 0) hdrB = Math.round(r.bottom);
    }
    var h = BN.el.offsetHeight || 50;
    var gap = barGap();
    var top;
    if (gap.top > hdrB + h + 6) {
      /* 머리말과 서브탭 바 사이에 들어간다 — 바를 가리지 않는 가장 위 자리 */
      top = hdrB + 7;
    } else if (gap.bottom > hdrB) {
      /* 틈이 좁다 — 서브탭 바 바로 아래로 */
      top = gap.bottom + 7;
    } else {
      top = hdrB + 7;
    }
    BN.el.style.top = Math.max(52, Math.min(Math.round(top), 300)) + 'px';
  }

  /* 스크롤·탭 전환으로 서브탭 바가 붙었다 떨어졌다 해도 계속 바 아래를 따라간다 */
  var bnRaf = 0;
  function followBanner() {
    if (!BN.el || !BN.kind) return;
    if (bnRaf) return;
    bnRaf = window.requestAnimationFrame(function () { bnRaf = 0; placeBanner(); });
  }
  function wrapNav() {
    if (!BN.follow) {
      BN.follow = 1;
      window.addEventListener('scroll', followBanner, { passive: true });
      window.addEventListener('resize', followBanner, { passive: true });
    }
    ['rvShowTab', 'rvShowSub'].forEach(function (name) {
      var f = window[name];
      if (typeof f !== 'function' || f.__v383bn) return;
      var wrapped = function () {
        var out = f.apply(this, arguments);
        try { if (BN.kind) { placeBanner(); setTimeout(placeBanner, 160); setTimeout(placeBanner, 420); } } catch (e) {}
        return out;
      };
      wrapped.__v383bn = 1;
      try { window[name] = wrapped; } catch (e) {}
    });
  }
  wrapNav();

  function showBanner(kind) {
    var el = bnEl();
    clearTimeout(BN.t);
    BN.kind = kind;
    var t = $('v226BnT'), s = $('v226BnS'), ic = $('v226BnIc'), act = $('v226BnAct');
    el.classList.remove('is-off', 'is-ok');
    if (kind === 'offline') {
      el.classList.add('is-off');
      if (ic) ic.innerHTML = ico('i-device', 16);
      if (t) t.textContent = '오프라인 상태예요';
      if (s) s.textContent = '저장된 공고·총회 자료는 볼 수 있어요';
      if (act) act.hidden = true;
    } else if (kind === 'online') {
      el.classList.add('is-ok');
      if (ic) ic.innerHTML = ico('i-check-circle', 16);
      if (t) t.textContent = '다시 연결됐어요';
      if (s) s.textContent = '최신 소식을 불러오는 중입니다';
      if (act) act.hidden = true;
    } else {
      if (ic) ic.innerHTML = ico('i-refresh', 16);
      if (t) t.textContent = '새 버전이 나왔어요';
      if (s) s.textContent = '지금 새로고침하면 최신 화면으로 바뀝니다';
      if (act) act.hidden = false;
    }
    placeBanner();
    /* 다른 모듈이 머리말·서브탭 바 높이를 늦게 잡아도 제자리를 다시 찾는다 */
    [120, 400, 900, 1800, 3000].forEach(function (ms) { setTimeout(placeBanner, ms); });
    clearInterval(BN.poll);
    var tries = 0;
    BN.poll = setInterval(function () {
      placeBanner();
      if (++tries > 14 || !BN.kind) clearInterval(BN.poll);
    }, 600);
    BN.placed = true;
    void el.offsetWidth;
    el.classList.add('is-on');
    if (kind === 'online') {
      BN.t = setTimeout(function () { hideBanner(false); }, 2600);
    }
  }

  function hideBanner(userClosed) {
    if (!BN.el) return;
    clearInterval(BN.poll);
    BN.el.classList.remove('is-on');
    BN.kind = '';
    if (userClosed) {
      try { sessionStorage.setItem(DISMISS_KEY, '1'); } catch (e) {}
    }
  }

  function applyUpdate() {
    var el = BN.el;
    if (el) {
      var t = $('v226BnT'), s = $('v226BnS'), act = $('v226BnAct');
      if (t) t.textContent = '새 화면으로 바꾸는 중…';
      if (s) s.textContent = '잠시만 기다려 주세요';
      if (act) act.hidden = true;
    }
    var done = false;
    var reload = function () {
      if (done) return;
      done = true;
      if (typeof window.sg5ReloadCover === 'function') { try { window.sg5ReloadCover(); } catch (e) {} }
      setTimeout(function () { window.location.reload(); }, 260);
    };
    try {
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: 'SKIP_WAITING' });
        navigator.serviceWorker.controller.postMessage('skip-waiting');
      }
      if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistration) {
        navigator.serviceWorker.getRegistration().then(function (reg) {
          if (!reg) return reload();
          if (reg.waiting) { try { reg.waiting.postMessage({ type: 'SKIP_WAITING' }); } catch (e) {} }
          try { reg.update(); } catch (e) {}
          /* 새 워커가 활성화되면 바로, 아니면 1.1초 뒤 새로고침 */
          var fired = false;
          navigator.serviceWorker.addEventListener('controllerchange', function () {
            if (fired) return;
            fired = true;
            reload();
          });
          setTimeout(reload, 1100);
        }, reload);
        setTimeout(reload, 2200);
        return;
      }
    } catch (e) {}
    reload();
  }

  function initBanner() {
    wrapNav();
    /* 오프라인 / 다시 연결 */
    function onOffline() { showBanner('offline'); }
    function onOnline() {
      if (BN.kind === 'offline') showBanner('online');
    }
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    if (navigator.onLine === false) showBanner('offline');

    /* 헤더가 스크롤로 줄면 배너도 따라 올라간다 */
    var raf = 0;
    function follow() {
      raf = 0;
      if (BN.kind) placeBanner();
    }
    window.addEventListener('scroll', function () {
      if (!BN.kind || raf) return;
      raf = window.requestAnimationFrame ? window.requestAnimationFrame(follow) : setTimeout(follow, 60);
    }, { passive: true });
    window.addEventListener('resize', function () { if (BN.kind) placeBanner(); });

    /* 서비스워커 새 버전 감지 */
    if (!('serviceWorker' in navigator)) return;
    var hadController = !!navigator.serviceWorker.controller;

    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController) { hadController = true; return; }
      var dismissed = false;
      try { dismissed = sessionStorage.getItem(DISMISS_KEY) === '1'; } catch (e) {}
      if (!dismissed) showBanner('update');
    });

    function watch(reg) {
      if (!reg) return;
      function checkWaiting() {
        if (!reg.waiting || !navigator.serviceWorker.controller) return;
        var dismissed = false;
        try { dismissed = sessionStorage.getItem(DISMISS_KEY) === '1'; } catch (e) {}
        if (!dismissed) showBanner('update');
      }
      checkWaiting();
      reg.addEventListener('updatefound', function () {
        var nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', function () {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) checkWaiting();
        });
      });
      /* 하루 한 번은 새 버전을 확인한다(앱을 켜 둔 채 지나도 알 수 있게) */
      var LAST = 'sg5_v226_swcheck';
      function maybeUpdate() {
        var now = Date.now();
        var last = Number(LSget(LAST, '0')) || 0;
        if (now - last < 6 * 3600 * 1000) return;
        LSset(LAST, String(now));
        try { reg.update(); } catch (e) {}
      }
      maybeUpdate();
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible') maybeUpdate();
      });
    }

    if (navigator.serviceWorker.ready) navigator.serviceWorker.ready.then(watch, function () {});
    if (navigator.serviceWorker.getRegistration) {
      navigator.serviceWorker.getRegistration().then(function (reg) { if (reg) watch(reg); }, function () {});
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ③ 맞춤 푸시 토픽 — 설정 값을 서버 topic과 다시 맞춘다
        (v198은 스위치를 누를 때만 동기화했다. 앱을 다시 열었을 때도 한 번)
     ═══════════════════════════════════════════════════════════════════════ */
  var TOPIC_KEYS = ['gosi', 'news', 'deal', 'briefing'];
  var TOPIC_LS = 'sg5_push_topics_v1';
  var TOPIC_SYNC_KEY = 'sg5_v226_topic_sync';

  function topicPrefs() {
    var st = {};
    try { st = JSON.parse(LSget(TOPIC_LS, '{}') || '{}') || {}; } catch (e) { st = {}; }
    var out = [];
    TOPIC_KEYS.forEach(function (k) { if (st[k] !== false) out.push(k); });
    return out;
  }

  function topicSync(force) {
    if (typeof navigator === 'undefined' || !navigator.serviceWorker) return;
    var last = Number(LSget(TOPIC_SYNC_KEY, '0')) || 0;
    if (!force && Date.now() - last < 20 * 3600 * 1000) return;
    navigator.serviceWorker.ready.then(function (reg) {
      if (!reg.pushManager) return null;
      return reg.pushManager.getSubscription();
    }).then(function (sub) {
      if (!sub) return;
      var json = sub.toJSON ? sub.toJSON() : sub;
      return fetch('/api/push-subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscription: json, topics: topicPrefs() })
      }).then(function (r) { if (r && r.ok) LSset(TOPIC_SYNC_KEY, String(Date.now())); });
    })['catch'](function () {});
  }

  /* ═══════════════════════════════════════════════════════════════════════
     실행
     ═══════════════════════════════════════════════════════════════════════ */
  function safe(name, fn) {
    try { fn(); } catch (e) { if (window.console && console.warn) console.warn('[v226] ' + name, e && e.message); }
  }

  function boot() {
    safe('css', injectCss);
    safe('hub', buildHub);
    safe('banner', initBanner);
    safe('topicSync', function () { topicSync(false); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 200); });
  else setTimeout(boot, 200);

  /* 홈 섹션이 늦게 만들어지는 경우를 대비해 몇 번 더 확인한다 */
  [500, 1200, 2400, 4200, 7000].forEach(function (ms) {
    setTimeout(function () { safe('hub', buildHub); }, ms);
  });
  window.addEventListener('load', function () { setTimeout(function () { safe('hub', buildHub); }, 220); });

  window.SG5V226 = {
    version: V,
    situations: function () { return SITS.map(function (s) { return { k: s.k, label: s.label, items: s.items.map(function (i) { return i.go; }) }; }); },
    openSituation: function (k) {
      var tab = $('v226Tab_' + k);
      if (!tab) return false;
      if (tab.getAttribute('aria-selected') !== 'true') { tab.click(); }
      return true;
    },
    showUpdateBanner: function () { showBanner('update'); },
    showOfflineBanner: function () { showBanner('offline'); },
    showOnlineBanner: function () { showBanner('online'); },
    hideBanner: function () { hideBanner(false); },
    bannerKind: function () { return BN.kind; },
    applyUpdate: applyUpdate,
    pushTopics: topicPrefs,
    pushTopicSync: function () { topicSync(true); }
  };
})();
