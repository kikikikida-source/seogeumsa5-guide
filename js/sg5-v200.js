/* ═══════════════════════════════════════════════════════════════════════════
   v200 · 고도화 10종 통합 배치 (v199 라이브 위에 겹침·중복 없이)
   ───────────────────────────────────────────────────────────────────────────
   1) 임대차·명도 계산기            #v200Lease      (사업·계산 › 내 돈 계산)
   2) 공동명의 시뮬레이터           #v200Joint      (사업·계산 › 내 돈 계산)
   3) 새 고시·뉴스·실거래 감지      상단 배너 · 종 배지 · 알림 시트 (브라우저 알림 옵션)
   4) 내 서류 D-Day + .ics          #v200DDay       (자료·투표)
   5) 스켈레톤 로딩 확장             시세·뉴스·실거래·랭킹·캘린더·자료
   6) 진동 피드백 확장               탭·세그먼트·계산·.ics·공유 공통 햅틱
   7) 스마트 섹션 점프               숨은 탭·세부탭·접힘·모달까지 열고 스크롤·포커스
   8) 첫 방문 1분 브리핑 온보딩      1회 시트 + 설정/검색에서 다시 열기
   9) 새 버전 배너 · 오프라인 배지   sw.js 감지 + offline 이벤트
   10) 상황별 빠른 해결 허브         #v200Hub (매수·입주·청산·세금·임대)
   ───────────────────────────────────────────────────────────────────────────
   · 새 api/*.js 파일은 만들지 않는다(Vercel Hobby 함수 12개 제한).
   · 계산 가정은 화면 안에 그대로 적고, 공개 자료에 없는 값은 지어내지 않는다.
   · 기존 v169(애플 투톤 헤더·세그먼트·글래스 검색·시트 손잡이)·v170(캘린더)·
     v199(스켈레톤·진동·1분 브리핑·뒤로가기·카톡 공유·북마크)를 건드리지 않고 확장한다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v200) return;
  window.__sg5v200 = 1;
  var V = 'v200';
  /* v484 — 공유 주소는 지금 접속한 살아 있는 주소(GitHub Pages 하위 경로·Vercel 루트 모두) */
  var PAGE = (typeof window.sg5LiveBase === 'function') ? window.sg5LiveBase() : 'https://kikikikida-source.github.io/seogeumsa5-guide/';

  /* ── 기본 도구 ─────────────────────────────────────────────────────── */
  function $(id) { return document.getElementById(id); }
  function qsa(s, r) { try { return Array.prototype.slice.call((r || document).querySelectorAll(s)); } catch (e) { return []; } }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function txt(el) { return el ? String(el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function num(n) { return Math.round(Number(n) || 0).toLocaleString('ko-KR'); }
  function digits(s) { return String(s == null ? '' : s).replace(/[^0-9]/g, ''); }
  function LSget(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function LSjson(k, d) { try { var v = localStorage.getItem(k); return v ? (JSON.parse(v) || d) : d; } catch (e) { return d; } }
  function LSset(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function kst() {
    var d = new Date();
    return new Date(d.getTime() + (d.getTimezoneOffset() * 60000) + (9 * 3600000));
  }
  function ymd(d) { d = d || kst(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function compact(d) { d = d || kst(); return '' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()); }
  var WEEK = ['일', '월', '화', '수', '목', '금', '토'];
  function koreanDate(d) { d = d || kst(); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + WEEK[d.getDay()] + ')'; }
  function eok(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    var e = Math.floor(n / 100000000), m = Math.round((n % 100000000) / 10000);
    if (e && m) return e + '억 ' + m.toLocaleString() + '만';
    if (e) return e + '억';
    return m.toLocaleString() + '만';
  }
  function won(n) { return eok(n) + '원'; }
  function ico(id, px) {
    var sz = px || 16;
    return '<svg class="ic" aria-hidden="true" focusable="false" style="width:' + sz + 'px;height:' + sz + 'px"><use href="#' + id + '"></use></svg>';
  }
  function reduceMotion() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  }

  /* ── 6) 햅틱 — 미지원 브라우저는 조용히 넘어간다 ─────────────────── */
  var lastHaptic = 0;
  function haptic(kind) {
    var ms = 8;
    if (kind === 'tab') ms = 10;
    else if (kind === 'calc') ms = 14;
    else if (kind === 'save') ms = [10, 30, 16];
    else if (kind === 'share') ms = [12, 26, 12];
    else if (kind === 'warn') ms = [16, 40, 16];
    else if (typeof kind === 'number') ms = kind;
    var now = Date.now();
    if (now - lastHaptic < 45) return;
    lastHaptic = now;
    try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {}
  }
  window.sg5Haptic = haptic;

  /* ── 토스트 ───────────────────────────────────────────────────────── */
  var toastTimer = 0;
  function toast(msg, kind) {
    var box = $('v200Toast');
    if (!box) {
      box = document.createElement('div');
      box.id = 'v200Toast';
      box.className = 'v200-toast';
      box.setAttribute('role', 'status');
      box.setAttribute('aria-live', 'polite');
      document.body.appendChild(box);
    }
    box.textContent = msg;
    box.className = 'v200-toast is-on' + (kind ? ' is-' + kind : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { box.className = 'v200-toast'; }, 3200);
  }
  window.v200Toast = toast;

  /* ── 모달 (기존 .sg5v-modal 규격 재사용) ──────────────────────────── */
  function modal(id, html, cls) {
    var d = $(id);
    if (!d) {
      d = document.createElement('div');
      d.id = id;
      d.className = 'sg5v-modal v200-modal' + (cls ? ' ' + cls : '');
      document.body.appendChild(d);
      d.addEventListener('click', function (e) {
        if (e.target === d || (e.target.closest && e.target.closest('[data-v200close]'))) closeModal(id);
      });
    }
    d.innerHTML = '<div class="sg5v-win v200-win">' + html + '</div>';
    d.classList.add('is-open');
    return d;
  }
  function closeModal(id) { var d = $(id); if (d) d.classList.remove('is-open'); }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    ['v200BriefModal', 'v200NotiModal', 'v200DDayModal'].forEach(function (id) {
      var d = $(id);
      if (d && d.classList.contains('is-open')) closeModal(id);
    });
  });

  /* ── 공통 이동 (스마트 점프 사용) ─────────────────────────────────── */
  function go(id, opts) {
    haptic('tab');
    opts = opts || {};
    if (opts.faq) { faqOpen(opts.faq); return; }
    if (typeof window.sg5JumpTo === 'function') { window.sg5JumpTo(id, { flash: true, exitSearch: true }); return; }
    if (typeof window.phGo === 'function') { window.phGo(id); return; }
    var el = $(id);
    if (el) { try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { el.scrollIntoView(); } }
  }
  window.v200Go = go;
  /* v473 · 계산기 안 [data-v200go] 버튼(이주비 한도·이자로 이어서 / 단계별 자금계획 등)을
     위임으로 연결한다. 허브(#v200Hub)는 자체 핸들러가 있으므로 건너뛴다. */
  document.addEventListener('click', function (e) {
    var it = e.target && e.target.closest ? e.target.closest('[data-v200go]') : null;
    if (!it || (it.closest && it.closest('#v200Hub'))) return;
    var id = it.getAttribute('data-v200go');
    if (!id) return;
    e.preventDefault();
    go(id);
  });

  function faqOpen(q) {
    q = String(q || '').trim();
    go('faq');
    setTimeout(function () {
      var inp = $('faqSearch');
      if (inp && q) {
        inp.value = q;
        try { inp.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
      }
      var host = $('faq');
      if (host) { try { host.classList.add('v200-focus'); } catch (e) {} setTimeout(function () { host.classList.remove('v200-focus'); }, 2200); }
    }, 460);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     CSS
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* 공통 */
    '.v200-hub,.v200-calc,.v200-dday{scroll-margin-top:86px}',
    '.v200-hub-chips{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin:2px 0 12px}',
    '.v200-hub-chip{display:flex;flex-direction:column;align-items:center;gap:3px;padding:9px 3px 8px;border-radius:13px;border:1px solid var(--v5-line);background:var(--v5-bg);color:var(--v5-sub);font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;min-width:0}',
    '.v200-hub-chip .ic{color:var(--v5-sub)}',
    '.v200-hub-chip b{font-size:.74rem;font-weight:900;letter-spacing:-.03em;line-height:1.1}',
    '.v200-hub-chip small{font-size:.55rem;font-weight:700;opacity:.72;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}',
    '.v200-hub-chip[aria-selected="true"]{background:rgba(22,136,240,.11);border-color:var(--v5-brand);box-shadow:0 0 0 1.5px var(--v5-brand) inset;color:#1266c4}',
    '.v200-hub-chip[aria-selected="true"] .ic{color:var(--v5-brand)}',
    'html[data-theme="dark"] .v200-hub-chip[aria-selected="true"]{background:rgba(95,176,255,.18);color:#cbe6ff}',
    '@media (max-width:389px){.v200-hub-chip small{display:none}.v200-hub-chip b{font-size:.72rem}.v200-hub-chip{padding:10px 2px 9px}}',
    '@media (max-width:339px){.v200-hub-chip b{font-size:.66rem}}',
    '.v200-hub-body{border:1px solid var(--v5-line);border-radius:16px;background:var(--v5-bg);padding:12px 12px 11px}',
    '.v200-hub-head{display:flex;flex-direction:column;gap:2px;margin:0 0 9px}',
    '.v200-hub-head b{font-size:.86rem;font-weight:900;letter-spacing:-.03em;color:var(--v5-ink)}',
    '.v200-hub-head span{font-size:.68rem;font-weight:700;color:var(--v5-sub);line-height:1.45;word-break:keep-all}',
    '.v200-hub-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(146px,1fr));gap:7px}',
    '.v200-hub-item{display:flex;flex-direction:column;gap:2px;text-align:left;padding:10px 10px 9px;border-radius:12px;border:1px solid var(--v5-line);background:var(--v5-soft);color:var(--v5-ink);font-family:inherit;cursor:pointer;min-width:0;-webkit-tap-highlight-color:transparent}',
    '.v200-hub-item .v200-hub-top{display:flex;align-items:center;gap:5px;min-width:0}',
    '.v200-hub-item .ic{color:var(--v5-brand);flex:0 0 auto}',
    '.v200-hub-item b{font-size:.73rem;font-weight:900;letter-spacing:-.03em;line-height:1.25;word-break:keep-all}',
    '.v200-hub-item em{font-style:normal;font-size:.64rem;font-weight:700;color:var(--v5-sub);line-height:1.42;word-break:keep-all}',
    '.v200-hub-item i{margin-top:3px;font-style:normal;font-size:.62rem;font-weight:900;color:var(--v5-brand)}',
    '.v200-hub-note{margin:9px 0 0;font-size:.65rem;line-height:1.6;color:var(--v5-sub);word-break:keep-all}',
    '.v200-hub-note b{color:var(--v5-ink)}',

    /* 입력 공통 */
    '.v200-lbl{margin:0 0 5px;font-size:.68rem;font-weight:800;color:var(--v5-sub)}',
    '.v200-lbl em{font-style:normal;font-weight:700;margin-left:3px}',
    '.v200-seg{display:flex;gap:6px;flex-wrap:wrap}',
    '.v200-seg>button{flex:1 1 0;min-width:0;min-height:40px;padding:6px 4px;border-radius:11px;border:1px solid var(--v5-line);background:var(--v5-bg);color:var(--v5-sub);font-family:inherit;font-size:.72rem;font-weight:800;letter-spacing:-.02em;line-height:1.22;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.v200-seg>button.on{background:rgba(22,136,240,.12);border-color:var(--v5-brand);color:#1266c4;box-shadow:0 0 0 1.5px var(--v5-brand) inset}',
    'html[data-theme="dark"] .v200-seg>button.on{background:rgba(95,176,255,.18);color:#cbe6ff}',
    '.v200-field{display:flex;flex-direction:column;gap:4px;margin-bottom:9px;min-width:0}',
    '.v200-field label{font-size:.66rem;font-weight:800;color:var(--v5-sub)}',
    '.v200-field input{width:100%;min-height:46px;box-sizing:border-box;padding:9px 10px;border-radius:10px;border:1px solid var(--v5-line);background:var(--v5-bg);color:var(--v5-ink);font-family:inherit;font-size:.82rem;line-height:1.45}',
    '.v200-field input:focus{outline:none;border-color:var(--v5-brand);box-shadow:0 0 0 3px rgba(22,136,240,.15)}',
    '.v200-grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
    '@media (max-width:340px){.v200-grid2{grid-template-columns:1fr}}',
    '.v200-card{background:var(--v5-bg);border:1px solid var(--v5-line);border-radius:15px;padding:12px 11px;margin-bottom:10px}',
    '.v200-res{display:flex;flex-direction:column;gap:3px}',
    '.v200-row{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:3px 0;font-size:.7rem;line-height:1.35;color:var(--v5-sub);min-width:0}',
    '.v200-row>span{flex:1 1 auto;min-width:0;word-break:keep-all}',
    '.v200-row>b{flex:0 1 auto;max-width:62%;text-align:right;font-weight:800;color:var(--v5-ink);white-space:normal;word-break:keep-all;font-variant-numeric:tabular-nums}',
    '.v200-row>b.neg{color:var(--v5-red)}',
    '.v200-row>b.pos{color:var(--v5-green)}',
    '.v200-total{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-top:6px;padding-top:6px;border-top:1px dashed var(--v5-line)}',
    '.v200-total>span{font-size:.68rem;font-weight:800;color:var(--v5-sub)}',
    '.v200-total>b{font-size:1rem;font-weight:900;letter-spacing:-.035em;font-variant-numeric:tabular-nums}',
    '.v200-hero{margin:10px 0 0;padding:11px 12px;border-radius:13px;background:rgba(22,136,240,.09);border:1px solid rgba(22,136,240,.28)}',
    '.v200-hero p{margin:0;font-size:.68rem;font-weight:700;color:var(--v5-sub)}',
    '.v200-hero b{display:block;margin-top:3px;font-size:.92rem;font-weight:900;letter-spacing:-.03em;line-height:1.4;color:var(--v5-ink);word-break:keep-all}',
    'html[data-theme="dark"] .v200-hero{background:rgba(95,176,255,.12);border-color:rgba(95,176,255,.34)}',
    '.v200-bars{margin:11px 0 0}',
    '.v200-b{margin-bottom:8px}',
    '.v200-b:last-child{margin-bottom:0}',
    '.v200-b-l{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:4px;font-size:.66rem;font-weight:800;color:var(--v5-sub)}',
    '.v200-b-l b{font-size:.74rem;color:var(--v5-ink);font-variant-numeric:tabular-nums}',
    '.v200-b-t{height:10px;border-radius:999px;background:rgba(148,163,184,.2);overflow:hidden}',
    '.v200-b-i{display:block;height:100%;width:0;border-radius:999px;background:linear-gradient(90deg,#1688F0,#0B5FBD);transition:width .55s cubic-bezier(.22,.9,.3,1)}',
    '.v200-b-i.g{background:linear-gradient(90deg,#1f9d55,#0e8a5f)}',
    '.v200-b-i.a{background:linear-gradient(90deg,#e0a03a,#c07a12)}',
    '.v200-tip{margin:9px 0 0;padding:9px 10px;border-radius:11px;background:var(--v5-soft);border:1px dashed var(--v5-line);font-size:.66rem;line-height:1.6;color:var(--v5-sub);word-break:keep-all}',
    '.v200-tip b{color:var(--v5-ink)}',
    '.v200-acts{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}',
    '.v200-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:38px;padding:0 12px;border-radius:11px;border:1px solid var(--v5-line);background:var(--v5-soft);color:var(--v5-ink);font-family:inherit;font-size:.74rem;font-weight:800;letter-spacing:-.02em;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.v200-btn.pri{background:var(--v5-brand);border-color:var(--v5-brand);color:#fff}',
    '.v200-btn.ghost{background:transparent}',
    '.v200-btn.sm{min-height:32px;padding:0 9px;font-size:.68rem;border-radius:9px}',
    '.v200-btn.wide{width:100%}',
    '.v200-btn:disabled{opacity:.5}',
    '.v200-btn .ic{width:14px;height:14px}',
    '.v200-details{margin-top:10px}',
    '.v200-details summary{display:flex;align-items:center;min-height:44px;font-size:.66rem;font-weight:800;color:var(--v5-sub);cursor:pointer;list-style:none}',
    '.v200-details summary::-webkit-details-marker{display:none}',
    '.v200-note{margin:6px 0 0;font-size:.64rem;line-height:1.62;color:var(--v5-sub);word-break:keep-all}',
    '.v200-note b{color:var(--v5-ink)}',
    '.v200-msg{margin:6px 0 0;font-size:.67rem;font-weight:800;line-height:1.5;color:var(--v5-brand);min-height:1em}',
    '.v200-msg.err{color:var(--v5-red)}',
    '.v200-msg.ok{color:var(--v5-green)}',
    '.v200-resgrid{display:grid;grid-template-columns:minmax(0,1fr);gap:9px}',
    '.v200-res-h{display:flex;align-items:center;gap:5px;margin:0 0 5px;font-size:.76rem;font-weight:900;letter-spacing:-.02em;color:var(--v5-ink)}',
    '.v200-res-h .ic{color:var(--v5-brand)}',

    /* 포커스 하이라이트 (7) */
    '@keyframes v200Focus{0%{box-shadow:0 0 0 0 rgba(22,136,240,.55)}100%{box-shadow:0 0 0 14px rgba(22,136,240,0)}}',
    '.v200-focus{animation:v200Focus 1.1s ease-out 2;border-radius:14px}',
    '.v200-focus:focus{outline:none}',
    '@media (prefers-reduced-motion:reduce){.v200-focus{animation:none;outline:2px solid var(--v5-brand);outline-offset:4px}}',

    /* 새 소식 배너 (3) */
    '.v200-newbanner{display:flex;align-items:center;gap:9px;margin:0 0 12px;padding:10px 12px;border-radius:14px;border:1px solid rgba(22,136,240,.32);background:linear-gradient(180deg,rgba(22,136,240,.12),rgba(22,136,240,.05));color:var(--v5-ink)}',
    'html[data-theme="dark"] .v200-newbanner{background:linear-gradient(180deg,rgba(95,176,255,.16),rgba(95,176,255,.06))}',
    '.v200-nb-ic{flex:0 0 auto;width:30px;height:30px;border-radius:10px;display:grid;place-items:center;background:rgba(22,136,240,.16);color:#1266c4}',
    'html[data-theme="dark"] .v200-nb-ic{color:#9dd2ff}',
    '.v200-nb-b{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:1px}',
    '.v200-nb-b b{font-size:.78rem;font-weight:900;letter-spacing:-.03em}',
    '.v200-nb-b span{font-size:.66rem;font-weight:700;color:var(--v5-sub);word-break:keep-all}',
    '.v200-nb-x{flex:0 0 auto;width:28px;height:28px;border:0;border-radius:9px;background:transparent;color:var(--v5-sub);font-family:inherit;font-size:.9rem;cursor:pointer}',
    '.v200-nb-go{flex:0 0 auto;border:0;background:transparent;color:var(--v5-brand);font-family:inherit;font-size:.68rem;font-weight:900;cursor:pointer;white-space:nowrap}',

    /* 알림 시트 */
    '.v200-noti-cat{margin:12px 0 0}',
    '.v200-noti-cat:first-of-type{margin-top:4px}',
    '.v200-noti-hd{display:flex;align-items:center;gap:6px;margin-bottom:6px;font-size:.7rem;font-weight:900;color:var(--v5-sub)}',
    '.v200-noti-hd .n{margin-left:auto;font-size:.62rem;font-weight:900;color:#fff;background:var(--v5-brand);border-radius:999px;padding:2px 7px}',
    '.v200-noti-item{display:block;width:100%;text-align:left;padding:9px 10px;border-radius:11px;border:1px solid var(--v5-line);background:var(--v5-soft);color:var(--v5-ink);font-family:inherit;font-size:.74rem;font-weight:700;line-height:1.45;margin-bottom:6px;cursor:pointer;word-break:keep-all}',
    '.v200-noti-item small{display:block;font-size:.63rem;font-weight:700;color:var(--v5-sub);margin-top:2px}',
    '.v200-noti-top{position:relative;padding-right:34px;margin-bottom:6px}',
    '.v200-noti-top h2{margin:0 0 3px;font-size:1rem;font-weight:900;letter-spacing:-.03em;color:var(--v5-ink,#0f172a)}',
    '.v200-noti-top p{margin:0;font-size:.68rem;font-weight:700;line-height:1.5;color:var(--v5-sub,#54657c);word-break:keep-all}',
    '.v200-noti-x{position:absolute;top:-2px;right:-2px;width:30px;height:30px;border:0;border-radius:9px;background:var(--v5-soft,rgba(148,163,184,.16));color:var(--v5-sub,#54657c);font-family:inherit;font-size:.9rem;cursor:pointer}',
    '.v200-modal{--v5-bg:#ffffff;--v5-soft:#f6f9fd;--v5-ink:#0f172a;--v5-sub:#54657c;--v5-line:rgba(15,23,42,.1);--v5-brand:#1688F0;--v5-green:#1f9d55;--v5-red:#c0392b;--v5-amber:#b45309}',
    'html[data-theme="dark"] .v200-modal{--v5-bg:#111c2e;--v5-soft:#16233a;--v5-ink:#e8f1fb;--v5-sub:#9db4cf;--v5-line:rgba(148,163,184,.22);--v5-brand:#5fb0ff;--v5-green:#57d68a;--v5-red:#ffb4a8;--v5-amber:#fcd34d}',
    '.v200-modal .v200-btn{border-color:var(--v5-line);background:var(--v5-soft);color:var(--v5-ink)}',
    '.v200-modal .v200-btn.pri{background:var(--v5-brand);border-color:var(--v5-brand);color:#fff}',
    '.v200-modal .v200-btn.ghost{background:transparent}',
    '.v200-modal.v200-brief .sg5v-win{padding:0;overflow:hidden}',
    '.v200-modal.v200-noti .sg5v-win{padding:16px 15px 14px}',
    '.v200-noti-empty{padding:14px 10px;border-radius:12px;border:1px dashed var(--v5-line);font-size:.72rem;line-height:1.6;color:var(--v5-sub);text-align:center}',
    '.v200-switch-row{display:flex;align-items:center;gap:10px;margin-top:12px;padding:10px 11px;border-radius:12px;border:1px solid var(--v5-line);background:var(--v5-soft)}',
    '.v200-switch-row .t{flex:1 1 auto;min-width:0}',
    '.v200-switch-row b{display:block;font-size:.75rem;font-weight:800;color:var(--v5-ink)}',
    '.v200-switch-row span{display:block;font-size:.62rem;font-weight:700;color:var(--v5-sub);line-height:1.45;margin-top:2px}',
    '.v200-switch{position:relative;flex:0 0 auto;width:44px;height:26px;border-radius:999px;border:1px solid var(--v5-line);background:rgba(148,163,184,.32);cursor:pointer;transition:background .18s ease;font-size:0;padding:0}',
    '.v200-switch::after{content:"";position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:999px;background:#fff;box-shadow:0 1px 3px rgba(15,23,42,.3);transition:transform .18s ease}',
    '.v200-switch.is-on{background:var(--v5-brand);border-color:var(--v5-brand)}',
    '.v200-switch.is-on::after{transform:translateX(18px)}',

    /* 시스템 배너 스택 (9) */
    '.v200-sys{position:fixed;left:0;right:0;bottom:calc(var(--rv-tabbar-h,64px) + 10px + env(safe-area-inset-bottom,0px));z-index:78;display:flex;flex-direction:column;gap:7px;padding:0 12px;pointer-events:none}',
    '.v200-sys>*{pointer-events:auto;max-width:560px;margin:0 auto;width:100%;box-sizing:border-box}',
    '.v200-ver{display:flex;align-items:center;gap:9px;padding:9px 11px;border-radius:13px;background:rgba(6,20,40,.96);border:1px solid rgba(14,165,233,.4);box-shadow:0 10px 26px rgba(2,12,27,.32);color:#eaf4ff}',
    '.v200-ver .ic{color:#7cd0ff;flex:0 0 auto}',
    '.v200-ver span{flex:1 1 auto;min-width:0;font-size:.72rem;font-weight:800;line-height:1.35;word-break:keep-all}',
    '.v200-ver span em{display:block;font-style:normal;font-size:.62rem;font-weight:700;opacity:.75}',
    '.v200-ver button{flex:0 0 auto;min-height:30px;padding:0 11px;border-radius:9px;border:0;background:#38bdf8;color:#062033;font-family:inherit;font-size:.68rem;font-weight:900;cursor:pointer}',
    '.v200-off{display:inline-flex;align-items:center;gap:6px;width:auto;padding:6px 11px;border-radius:999px;background:rgba(6,20,40,.94);border:1px solid rgba(148,163,184,.42);color:#e2e8f0;font-size:.66rem;font-weight:800;box-shadow:0 8px 20px rgba(2,12,27,.28)}',
    '.v200-off i{width:7px;height:7px;border-radius:999px;background:#f59e0b;box-shadow:0 0 0 3px rgba(245,158,11,.18)}',
    '.v200-toast{position:fixed;left:50%;bottom:calc(var(--rv-tabbar-h,64px) + 74px + env(safe-area-inset-bottom,0px));transform:translate(-50%,14px);z-index:90;max-width:min(92vw,420px);padding:9px 13px;border-radius:12px;background:rgba(6,20,40,.96);border:1px solid rgba(14,165,233,.34);color:#eaf4ff;font-size:.72rem;font-weight:800;line-height:1.4;text-align:center;opacity:0;pointer-events:none;transition:opacity .18s ease,transform .18s ease;word-break:keep-all}',
    '.v200-toast.is-on{opacity:1;transform:translate(-50%,0)}',
    '.v200-toast.is-err{border-color:rgba(239,68,68,.5)}',

    /* D-Day (4) */
    '.v200-dd-form{display:grid;grid-template-columns:1.2fr 1fr auto;gap:6px;align-items:end}',
    '@media (max-width:420px){.v200-dd-form{grid-template-columns:1fr 1fr}.v200-dd-form .v200-btn{grid-column:1/-1}}',
    '.v200-dd-list{display:flex;flex-direction:column;gap:7px;margin-top:10px}',
    '.v200-dd{display:flex;align-items:center;gap:9px;padding:10px 10px;border-radius:12px;border:1px solid var(--v5-line);background:var(--v5-bg)}',
    '.v200-dd-b{flex:1 1 auto;min-width:0}',
    '.v200-dd-b b{display:block;font-size:.78rem;font-weight:900;letter-spacing:-.02em;color:var(--v5-ink);word-break:keep-all}',
    '.v200-dd-b span{display:block;margin-top:2px;font-size:.66rem;font-weight:700;color:var(--v5-sub)}',
    '.v200-dday{flex:0 0 auto;min-width:56px;text-align:center;padding:6px 7px;border-radius:10px;background:rgba(22,136,240,.12);color:#1266c4;font-size:.72rem;font-weight:900;font-variant-numeric:tabular-nums;line-height:1.15}',
    '.v200-dday em{display:block;font-style:normal;font-size:.55rem;font-weight:800;opacity:.8}',
    '.v200-dday.is-today{background:#1688F0;color:#fff}',
    '.v200-dday.is-soon{background:rgba(245,158,11,.16);color:#a05a00}',
    '.v200-dday.is-past{background:rgba(148,163,184,.2);color:var(--v5-sub)}',
    'html[data-theme="dark"] .v200-dday{color:#9dd2ff}',
    'html[data-theme="dark"] .v200-dday.is-soon{color:#fcd34d}',
    'html[data-theme="dark"] .v200-dday.is-today{color:#fff}',
    '.v200-dd-x{flex:0 0 auto;width:30px;height:30px;border:0;border-radius:9px;background:transparent;color:var(--v5-sub);cursor:pointer;font-family:inherit}',
    '.v200-dd-ics{flex:0 0 auto;width:30px;height:30px;border:1px solid var(--v5-line);border-radius:9px;background:var(--v5-soft);color:var(--v5-brand);cursor:pointer;display:grid;place-items:center;padding:0}',
    '.v200-dd-ics .ic{width:15px;height:15px}',
    '.v200-dd-empty{padding:16px 12px;border-radius:12px;border:1px dashed var(--v5-line);font-size:.72rem;line-height:1.6;color:var(--v5-sub);text-align:center}',
    '.v200-dd-top{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:2px 0 8px;font-size:.68rem;font-weight:800;color:var(--v5-sub)}',
    '.v200-dd-top b{font-size:.82rem;font-weight:900;color:var(--v5-ink)}',

    /* 브리핑 인트로 (8) */
    '.v200-bf-hero{padding:16px 14px 14px;background:linear-gradient(150deg,#0b3b70,#1266c4 62%,#2a8fe6);color:#fff}',
    '.v200-bf-hero .x{position:absolute;top:10px;right:10px;width:32px;height:32px;border-radius:999px;border:0;background:rgba(255,255,255,.18);color:#fff;font-size:.9rem;cursor:pointer}',
    '.v200-bf-k{display:inline-flex;align-items:center;gap:5px;font-size:.66rem;font-weight:900;letter-spacing:.02em;opacity:.9}',
    '.v200-bf-hero h2{margin:6px 0 5px;font-size:1.14rem;font-weight:900;letter-spacing:-.03em;line-height:1.32}',
    '.v200-bf-hero p{margin:0;font-size:.72rem;line-height:1.55;opacity:.9}',
    '.v200-bf-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:12px}',
    '.v200-bf-kpi{padding:8px 7px;border-radius:11px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.2)}',
    '.v200-bf-kpi span{display:block;font-size:.58rem;font-weight:800;opacity:.84}',
    '.v200-bf-kpi b{display:block;margin-top:2px;font-size:.92rem;font-weight:900;letter-spacing:-.03em}',
    '.v200-bf-kpi b em{font-style:normal;font-size:.6rem;font-weight:800;opacity:.85;margin-left:1px}',
    '.v200-bf-body{padding:12px 13px 0}',
    '.v200-bf-row{display:flex;gap:9px;padding:9px 0;border-bottom:1px dashed var(--v5-line)}',
    '.v200-bf-row:last-child{border-bottom:0}',
    '.v200-bf-ic{flex:0 0 auto;width:28px;height:28px;border-radius:9px;display:grid;place-items:center;background:rgba(22,136,240,.1);color:var(--v5-brand)}',
    '.v200-bf-t{flex:1 1 auto;min-width:0}',
    '.v200-bf-t b{display:block;font-size:.76rem;font-weight:900;letter-spacing:-.02em;color:var(--v5-ink)}',
    '.v200-bf-t span{display:block;margin-top:1px;font-size:.68rem;line-height:1.52;color:var(--v5-sub);word-break:keep-all}',
    '.v200-bf-t span em{font-style:normal;font-weight:900;color:var(--v5-ink)}',
    '.v200-bf-acts{display:flex;gap:7px;padding:11px 13px 6px}',
    '.v200-bf-acts .v200-btn{flex:1 1 0}',
    '.v200-bf-foot{padding:0 14px 14px;font-size:.62rem;line-height:1.55;color:var(--v5-sub);text-align:center;word-break:keep-all}',

    /* 스켈레톤 보강 (5) */
    '.v200-skel-wrap{display:grid;gap:8px;padding:4px 0 6px}',
    '.v200-skel{position:relative;overflow:hidden;border-radius:10px;background:rgba(148,163,184,.18)}',
    '.v200-skel::after{content:"";position:absolute;inset:0;transform:translateX(-100%);background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);animation:v200Shimmer 1.25s infinite}',
    'html[data-theme="dark"] .v200-skel::after{background:linear-gradient(90deg,transparent,rgba(255,255,255,.12),transparent)}',
    '@keyframes v200Shimmer{100%{transform:translateX(100%)}}',
    '.v200-skel-line{height:11px}',
    '.v200-skel-line.w70{width:70%}',
    '.v200-skel-line.w45{width:45%}',
    '.v200-skel-card{height:76px}',
    '@media (prefers-reduced-motion:reduce){.v200-skel::after{animation:none}}'
  ].join('\n');

  /* v473 · 임대차·명도 iOS 인포그래픽 (링 게이지 · 세그먼트 스택 · 시나리오 비교) */
  var LS473_CSS = [
    '.ls473{--ls-ink:#1c1c1e;--ls-sub:#6b7280;--ls-faint:#8e8e93;--ls-hair:rgba(60,60,67,.10);--ls-track:rgba(120,120,128,.16);--ls-panel:linear-gradient(180deg,rgba(120,120,128,.085),rgba(120,120,128,.04));--ls-blue:#0a84ff;--ls-cyan:#32ade6;--ls-ok:#248a3d;--ls-red:#d70015;--ls-ok-fill:#34c759;--ls-red-fill:#ff453a;color:var(--ls-ink)}',
    'html[data-theme="dark"] .ls473{--ls-ink:#f2f2f7;--ls-sub:#a1a1aa;--ls-faint:#8e8e93;--ls-hair:rgba(255,255,255,.12);--ls-track:rgba(120,120,128,.30);--ls-panel:linear-gradient(180deg,rgba(255,255,255,.075),rgba(255,255,255,.03));--ls-blue:#64d2ff;--ls-cyan:#64d2ff;--ls-ok:#4ade80;--ls-red:#ff6961;--ls-ok-fill:#30d158;--ls-red-fill:#ff453a}',
    '.ls473 .v200-tip{border-style:solid;border-color:var(--ls-hair);background:var(--ls-panel)}',
    /* hero: 반투명 글래스 패널 + 링 게이지 */
    '.ls473-hero{position:relative;display:flex;align-items:center;gap:14px;padding:13px 12px 12px;border-radius:18px;background:linear-gradient(150deg,rgba(10,132,255,.11),rgba(90,200,250,.05) 55%,rgba(255,255,255,0) 100%);border:1px solid var(--ls-hair);overflow:hidden}',
    'html[data-theme="dark"] .ls473-hero{background:linear-gradient(150deg,rgba(10,132,255,.20),rgba(90,200,250,.07) 55%,rgba(255,255,255,.02) 100%)}',
    '.ls473-hero::after{content:"";position:absolute;left:12px;right:12px;top:0;height:1px;background:linear-gradient(90deg,rgba(255,255,255,.75),rgba(255,255,255,0));pointer-events:none}',
    'html[data-theme="dark"] .ls473-hero::after{background:linear-gradient(90deg,rgba(255,255,255,.22),rgba(255,255,255,0))}',
    '.ls473-ring{position:relative;flex:0 0 auto;width:106px;height:106px}',
    '.ls473-ring svg{display:block;width:100%;height:100%;transform:rotate(-90deg);overflow:visible}',
    '.ls473-ring-track{fill:none;stroke:var(--ls-track);stroke-width:11}',
    '.ls473-ring-fill{fill:none;stroke:url(#ls473RingGrad);stroke-width:11;stroke-linecap:round;stroke-dasharray:339.29;stroke-dashoffset:339.29;transition:stroke-dashoffset .65s cubic-bezier(.22,.9,.3,1);filter:drop-shadow(0 0 5px rgba(10,132,255,.38))}',
    '.ls473-ring.ok .ls473-ring-fill{stroke:url(#ls473RingOk);filter:drop-shadow(0 0 5px rgba(52,199,89,.38))}',
    '@media (prefers-reduced-motion:reduce){.ls473-ring-fill,.ls473-stack i,.ls473-scn-bar i{transition:none}}',
    '.ls473-ring-c{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;pointer-events:none}',
    '.ls473-pct{font-size:1.45rem;font-weight:800;letter-spacing:-.05em;line-height:1;color:var(--ls-ink);font-variant-numeric:tabular-nums}',
    '.ls473-pct-l{font-size:.54rem;font-weight:800;letter-spacing:.05em;color:var(--ls-sub)}',
    '.ls473-hero-tx{min-width:0;flex:1 1 auto;display:flex;flex-direction:column;gap:1px}',
    '.ls473-eye{display:flex;align-items:center;gap:5px;margin:0;font-size:.66rem;font-weight:800;letter-spacing:-.01em;color:var(--ls-blue);line-height:1.2}',
    '.ls473-eye .ic{width:14px;height:14px;flex:0 0 auto}',
    '.ls473-kpi-l{display:block;margin-top:5px;font-size:.61rem;font-weight:800;color:var(--ls-sub);letter-spacing:-.01em}',
    '.ls473-kpi-v{display:block;font-size:1.66rem;font-weight:800;letter-spacing:-.045em;line-height:1.1;color:var(--ls-ink);white-space:nowrap;font-variant-numeric:tabular-nums}',
    '.ls473-kpi-v.neg{color:var(--ls-red)}',
    '.ls473-kpi-v.pos{color:var(--ls-ok)}',
    '.ls473-dep{margin:4px 0 0;font-size:.61rem;font-weight:700;color:var(--ls-sub);line-height:1.35;word-break:keep-all}',
    '.ls473-dep b{color:var(--ls-ink);font-weight:800;white-space:nowrap}',
    '.ls473-dep em{font-style:normal;font-weight:700;color:var(--ls-sub)}',
    /* 핵심 수치 2칸 */
    '.ls473-statpair{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}',
    '.ls473-stat{padding:9px 10px 8px;border-radius:13px;background:var(--ls-panel);border:1px solid var(--ls-hair);min-width:0}',
    '.ls473-stat span{display:block;font-size:.59rem;font-weight:700;color:var(--ls-sub);line-height:1.3;word-break:keep-all}',
    '.ls473-stat b{display:block;margin-top:2px;font-size:.8rem;font-weight:800;letter-spacing:-.03em;color:var(--ls-ink);white-space:nowrap;font-variant-numeric:tabular-nums}',
    /* 자금 구성 세그먼트 스택 */
    '.ls473-stackbox{margin-top:12px}',
    '.ls473-stack{display:flex;gap:2px;height:16px;border-radius:999px;overflow:hidden;background:var(--ls-track)}',
    '.ls473-stack i{display:block;height:100%;width:0;border-radius:999px;transition:width .55s cubic-bezier(.2,.95,.3,1)}',
    '.ls473-stack i.cash{background:linear-gradient(90deg,#3d9bff,#0a84ff)}',
    '.ls473-stack i.loan{background:linear-gradient(90deg,#64d2ff,#32ade6)}',
    '.ls473-stack i.short{background:linear-gradient(90deg,#ff6961,#ff453a)}',
    '.ls473-legend{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:9px}',
    '.ls473-lg{min-width:0;padding:0 1px}',
    '.ls473-lg-k{display:flex;align-items:center;gap:4px;font-size:.57rem;font-weight:800;color:var(--ls-sub);white-space:nowrap;line-height:1.2}',
    '.ls473-lg b{display:block;margin-top:2px;font-size:.74rem;font-weight:800;letter-spacing:-.02em;color:var(--ls-ink);white-space:nowrap;font-variant-numeric:tabular-nums}',
    '.ls473-dot{display:inline-block;width:7px;height:7px;border-radius:99px;flex:0 0 auto}',
    '.ls473-dot.cash{background:#0a84ff}',
    '.ls473-dot.loan{background:#32ade6}',
    '.ls473-dot.short{background:#ff453a}',
    '.ls473-lg.ok .ls473-dot.short{background:var(--ls-ok-fill)}',
    '.ls473-lg.ok b{color:var(--ls-ok)}',
    /* 시나리오 비교 */
    '.ls473-scn{margin-top:13px;padding:12px 10px 11px;border-radius:16px;background:var(--ls-panel);border:1px solid var(--ls-hair)}',
    '.ls473-scn-h{display:flex;align-items:center;gap:5px;margin:0 0 9px;font-size:.66rem;font-weight:900;letter-spacing:-.02em;color:var(--ls-ink)}',
    '.ls473-scn-h .ic{width:14px;height:14px;color:var(--ls-blue);flex:0 0 auto}',
    '.ls473-scn-grid{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:stretch;gap:6px}',
    '.ls473-scn-col{display:flex;flex-direction:column;min-width:0;padding:9px 8px 8px;border-radius:13px;background:rgba(255,255,255,.74);border:1px solid var(--ls-hair);transition:border-color .25s,box-shadow .25s}',
    'html[data-theme="dark"] .ls473-scn-col{background:rgba(28,28,30,.55)}',
    '.ls473-scn-col.better{border-color:rgba(52,199,89,.45);box-shadow:0 0 0 1px rgba(52,199,89,.16) inset}',
    '.ls473-scn-top{display:flex;align-items:center;justify-content:space-between;gap:4px;min-height:18px}',
    '.ls473-scn-name{font-size:.65rem;font-weight:800;letter-spacing:-.02em;color:var(--ls-ink);white-space:nowrap}',
    '.ls473-scn-name em{font-style:normal;font-weight:700;font-size:.55rem;color:var(--ls-sub);margin-left:3px}',
    '.ls473-tag{display:none;font-style:normal;align-items:center;height:16px;padding:0 5px;border-radius:99px;font-size:.5rem;font-weight:900;background:rgba(52,199,89,.16);color:#1f7a35;white-space:nowrap}',
    'html[data-theme="dark"] .ls473-tag{background:rgba(52,199,89,.22);color:#7ee89b}',
    '.ls473-scn-col.better .ls473-tag{display:inline-flex}',
    '.ls473-scn-v{display:block;margin-top:5px;font-size:.9rem;font-weight:800;letter-spacing:-.035em;line-height:1.15;color:var(--ls-ink);white-space:nowrap;font-variant-numeric:tabular-nums}',
    '.ls473-scn-l{display:block;margin-top:1px;font-size:.54rem;font-weight:700;color:var(--ls-sub)}',
    '.ls473-scn-bar{height:8px;margin-top:6px;border-radius:99px;background:var(--ls-track);overflow:hidden}',
    '.ls473-scn-bar i{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#3d9bff,#0a84ff);transition:width .6s cubic-bezier(.2,.95,.3,1)}',
    '.ls473-scn-col.ls473-alt .ls473-scn-bar i{background:linear-gradient(90deg,#ffc555,#ff9f0a)}',
    '.ls473-scn-net{display:flex;flex-direction:column;align-items:flex-start;gap:1px;margin-top:8px;padding-top:7px;border-top:1px solid var(--ls-hair)}',
    '.ls473-scn-net span{font-size:.55rem;font-weight:700;color:var(--ls-sub);white-space:nowrap;line-height:1.2}',
    '.ls473-scn-net b{font-size:.8rem;font-weight:800;letter-spacing:-.02em;color:var(--ls-ink);white-space:nowrap;font-variant-numeric:tabular-nums;line-height:1.2}',
    '.ls473-scn-net b.neg{color:var(--ls-red)}',
    '.ls473-scn-net b.pos{color:var(--ls-ok)}',
    '.ls473-vs{align-self:center;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:99px;background:var(--v5-bg);border:1px solid var(--ls-hair);font-size:.5rem;font-weight:900;letter-spacing:.02em;color:var(--ls-sub);box-shadow:0 2px 8px -4px rgba(15,42,74,.35)}',
    '.ls473-badge{display:flex;align-items:center;gap:9px;margin-top:10px;padding:10px 11px;border-radius:14px;background:linear-gradient(135deg,rgba(10,132,255,.15),rgba(90,200,250,.07));border:1px solid rgba(10,132,255,.26)}',
    'html[data-theme="dark"] .ls473-badge{background:linear-gradient(135deg,rgba(10,132,255,.24),rgba(90,200,250,.08));border-color:rgba(95,176,255,.36)}',
    '.ls473-badge-ic{flex:0 0 auto;width:30px;height:30px;border-radius:10px;display:grid;place-items:center;background:rgba(10,132,255,.16);color:#0a6fd6}',
    '.ls473-badge-ic .ic{width:16px;height:16px}',
    'html[data-theme="dark"] .ls473-badge-ic{background:rgba(10,132,255,.26);color:#8fd0ff}',
    '.ls473-badge-tx{min-width:0;flex:1 1 auto}',
    '.ls473-badge-tx span{display:block;font-size:.6rem;font-weight:800;color:var(--ls-sub);line-height:1.3}',
    '.ls473-badge-tx b{display:block;margin-top:1px;font-size:.96rem;font-weight:800;letter-spacing:-.035em;line-height:1.3;color:var(--ls-ink);word-break:keep-all;font-variant-numeric:tabular-nums}',
    '@media (max-width:389px){.ls473-scn-name em{display:none}.ls473-scn-v{font-size:.86rem}.ls473-scn{padding-left:8px;padding-right:8px}.ls473-vs{width:22px;height:22px}}',
    '@media (max-width:359px){.ls473-hero{gap:10px;padding:11px 10px}.ls473-ring{width:92px;height:92px}.ls473-pct{font-size:1.24rem}.ls473-kpi-v{font-size:1.42rem}.ls473-scn{padding:10px 7px}.ls473-scn-grid{gap:4px}.ls473-vs{width:20px;height:20px;font-size:.46rem}.ls473-scn-col{padding:8px 6px 7px}.ls473-scn-v{font-size:.76rem}.ls473-scn-net b{font-size:.72rem}}',
    '@media (max-width:339px){.ls473-scn-grid{grid-template-columns:minmax(0,1fr);gap:6px}.ls473-vs{justify-self:center;margin:-3px 0}}'
  ].join('\n');

  function injectCss() {
    if ($('sg5v200Css')) return;
    var s = document.createElement('style');
    s.id = 'sg5v200Css';
    s.textContent = CSS + '\n' + LS473_CSS;
    (document.head || document.body).appendChild(s);
  }

  function insertAfter(sec, refId) {
    var ref = $(refId);
    if (ref && ref.parentNode) { ref.parentNode.insertBefore(sec, ref.nextSibling); return true; }
    return false;
  }
  function insertBefore(sec, refId) {
    var ref = $(refId);
    if (ref && ref.parentNode) { ref.parentNode.insertBefore(sec, ref); return true; }
    return false;
  }
  function appendTo(sec, hostId) {
    var host = $(hostId);
    if (host) { host.appendChild(sec); return true; }
    return false;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     10) 상황별 빠른 해결 허브
     ═══════════════════════════════════════════════════════════════════════ */
  var HUB = {
    buy: {
      name: '매수', sub: '입주권 사기', icon: 'i-tag',
      title: '입주권·분양권을 살 때',
      desc: '총투자금과 안전선, 세금 방향을 먼저 확인하세요.',
      items: [
        { go: 'calc', mode: 'buyer', icon: 'i-calc', t: '입주권 매수 총투자금', d: '분양가+프리미엄+취득세' },
        { go: 'safetyMargin', icon: 'i-target', t: '안전마진 계산기', d: '인근 신축 시세와 비교한 안전선' },
        { go: 'typeAssetCompare', icon: 'i-chart', t: '평형별 입주 자산가치', d: '평형별 총투자금·예상 시세' },
        { go: 'taxDiagnosis', icon: 'i-scale', t: '세금 1분 진단', d: '취득세·양도세 방향' },
        { faq: '입주권', icon: 'i-help', t: 'FAQ · 입주권 매수', d: '매수 전 확인 질문' },
        { go: 'zoneCompare', icon: 'i-buildings', t: '구역 1:1 비교', d: '옆 구역과 조건 비교' },
        { go: 'facts', icon: 'i-check-circle', t: '핵심 쟁점 팩트체크', d: '매수 전 확인할 사실' }
      ]
    },
    movein: {
      name: '입주', sub: '조합원 분양', icon: 'i-home',
      title: '조합원으로 입주할 때',
      desc: '내 분담금과 자금 계획, 남은 일정과 서류를 순서대로 확인하세요.',
      items: [
        { go: 'rvMy', icon: 'i-user', t: 'MY BOX 분담금', d: '내 평형·권리가액으로 바로' },
        { go: 'calc', icon: 'i-calc', t: '분담금 계산기', d: '공사비·비례율 시나리오' },
        { go: 'fundPlan', icon: 'i-scale', t: '이주비·자금계획', d: '단계별 필요 자금' },
        { go: 'moveLoanCalc', icon: 'i-trend', t: '이주비 한도·이자', d: 'LTV·금리별 월 이자' },
        { go: 'scheduleCal', icon: 'i-calendar', t: '주요 일정 캘린더', d: '일정마다 .ics 저장' },
        { go: 'v200DDay', icon: 'i-clock', t: '내 서류 D-Day', d: '제출 마감 관리·.ics' },
        { go: 'action', icon: 'i-check-circle', t: '정상화 체크리스트', d: '조합원 참여·점검 항목' }
      ]
    },
    exit: {
      name: '청산', sub: '현금청산', icon: 'i-scale',
      title: '현금청산을 생각할 때',
      desc: '받는 돈과 세금, 준비 서류를 한 번에 확인하세요.',
      items: [
        { go: 'liquidationVsSale', icon: 'i-scale', t: '분양 vs 현금청산', d: '어느 쪽이 얼마나 남는지' },
        { go: 'rightValueCalc', icon: 'i-search', t: '감정가·대지지분 역산', d: '권리가액을 모를 때' },
        { go: 'taxDiagnosis', icon: 'i-calc', t: '세금 1분 진단', d: '청산 양도세 방향' },
        { go: 'sg5PrintForms', icon: 'i-doc', t: '이의신청·서면결의 양식', d: '인쇄·PDF 저장' },
        { faq: '현금청산', icon: 'i-help', t: 'FAQ · 현금청산', d: '청산 절차·기한' },
        { go: 'archive', icon: 'i-folder', t: '고시·자료실', d: '공고 원문 확인' },
        { go: 'action', icon: 'i-check-circle', t: '정상화 체크리스트', d: '청산 전 확인 항목' }
      ]
    },
    tax: {
      name: '세금', sub: '취득·양도', icon: 'i-calc',
      title: '세금이 궁금할 때',
      desc: '취득세·양도세·보유세를 내 상황으로 가늠해 보세요.',
      items: [
        { go: 'taxDiagnosis', icon: 'i-calc', t: '세금 1분 진단', d: '주택 수·가격별 방향' },
        { go: 'v200Joint', icon: 'i-buildings', t: '공동명의 시뮬레이터', d: '단독 vs 부부 공동명의' },
        { go: 'liquidationVsSale', icon: 'i-scale', t: '분양 vs 청산 세금', d: '양도세 비교' },
        { faq: '양도세', icon: 'i-help', t: 'FAQ · 양도세', d: '1주택 비과세·보유 기간' },
        { faq: '취득세', icon: 'i-help', t: 'FAQ · 취득세', d: '세율·부가세' },
        { go: 'docTimeline', icon: 'i-doc', t: '고시·공문 수치 타임라인', d: '근거 자료 확인' }
      ]
    },
    lease: {
      name: '임대', sub: '세입자·명도', icon: 'i-coffee',
      title: '세입자·명도·이주를 준비할 때',
      desc: '보증금 반환 여력과 명도 비용, 갱신 판단을 계산해 보세요.',
      items: [
        { go: 'v200Lease', icon: 'i-scale', t: '임대차·명도 계산기', d: '보증금·명도비·대체 주거비' },
        { go: 'moveLoanCalc', icon: 'i-trend', t: '이주비 한도·이자', d: '부족액 대출 가늠' },
        { go: 'v200DDay', icon: 'i-clock', t: '내 서류 D-Day', d: '이주·명도 마감 관리' },
        { faq: '이주', icon: 'i-help', t: 'FAQ · 이주·명도', d: '이주비·명도 절차' },
        { go: 'lounge', icon: 'i-chat', t: '동행 사랑방', d: '이웃 경험·문의' },
        { go: 'progress', icon: 'i-crane', t: '진행 8단계', d: '지금 어느 단계인지' }
      ]
    }
  };
  var HUB_KEY = 'sg5_hub_v1';
  var hubCur = '';

  function buildHub() {
    if ($('v200Hub')) return;
    var sec = document.createElement('section');
    sec.className = 'section v185 v200-hub in';
    sec.id = 'v200Hub';
    sec.setAttribute('data-group', 'home');
    sec.setAttribute('aria-labelledby', 'v200HubT');
    var chips = Object.keys(HUB).map(function (k) {
      var h = HUB[k];
      return '<button class="v200-hub-chip" type="button" role="tab" data-hub="' + k + '" aria-selected="false" aria-controls="v200HubBody">'
        + ico(h.icon, 18) + '<b>' + h.name + '</b><small>' + h.sub + '</small></button>';
    }).join('');
    sec.innerHTML = '<span class="section-kicker">' + ico('i-target') + '내 상황 빠른 해결</span>'
      + '<h2 id="v200HubT">지금 내 상황을 고르면 필요한 것만 모아 드립니다</h2>'
      + '<p class="section-desc">매수 · 입주 · 청산 · 세금 · 임대 중 하나를 고르면 관련 <b>계산기·체크리스트·FAQ·자료</b>가 이 자리에 바로 열립니다.</p>'
      + '<div class="v200-hub-chips" role="tablist" aria-label="내 상황 고르기">' + chips + '</div>'
      + '<div class="v200-hub-body" id="v200HubBody" role="tabpanel" aria-live="polite"></div>';
    if (!insertAfter(sec, 'rvMy')) {
      var pane = $('pane-home');
      if (pane) pane.appendChild(sec); else return;
    }
    sec.addEventListener('click', function (e) {
      var chip = e.target.closest('[data-hub]');
      if (chip) { haptic('tab'); showHub(chip.getAttribute('data-hub')); return; }
      var it = e.target.closest('[data-v200go],[data-v200faq]');
      if (!it) return;
      e.preventDefault();
      haptic('tab');
      if (it.hasAttribute('data-v200faq')) { go('faq', { faq: it.getAttribute('data-v200faq') }); return; }
      var id = it.getAttribute('data-v200go');
      if (it.getAttribute('data-v200mode') && typeof window.setCalcMode === 'function') {
        try { window.setCalcMode(it.getAttribute('data-v200mode')); } catch (err) {}
      }
      go(id);
    });
    showHub(LSget(HUB_KEY, '') || '', true);
  }

  function showHub(key, quiet) {
    if (!HUB[key]) key = hubCur || 'buy';
    hubCur = key;
    LSset(HUB_KEY, key);
    qsa('#v200Hub .v200-hub-chip').forEach(function (b) {
      b.setAttribute('aria-selected', b.getAttribute('data-hub') === key ? 'true' : 'false');
    });
    var body = $('v200HubBody');
    if (!body) return;
    var h = HUB[key];
    var items = h.items.map(function (it) {
      var attr = it.faq ? ('data-v200faq="' + esc(it.faq) + '"') : ('data-v200go="' + esc(it.go) + '"' + (it.mode ? ' data-v200mode="' + esc(it.mode) + '"' : ''));
      return '<button class="v200-hub-item" type="button" ' + attr + '>'
        + '<span class="v200-hub-top">' + ico(it.icon, 14) + '<b>' + esc(it.t) + '</b></span>'
        + '<em>' + esc(it.d) + '</em><i>열기 ›</i></button>';
    }).join('');
    body.innerHTML = '<div class="v200-hub-head"><b>' + esc(h.title) + '</b><span>' + esc(h.desc) + '</span></div>'
      + '<div class="v200-hub-grid">' + items + '</div>'
      + '<p class="v200-hub-note">계산 결과는 <b>공개 자료와 화면에 적은 가정</b>으로 만든 참고값입니다. 확정 금액은 조합 공고·관리처분계획(안)과 세무 상담으로 확인하세요.</p>';
    if (!quiet) {
      var el = $('v200Hub');
      if (el && typeof window.sg5JumpTo === 'function') {
        /* 허브 안에서만 바뀌므로 화면을 끌어올리지 않는다 */
      }
    }
  }
  window.v200ShowHub = function (key) {
    if (!HUB[key]) key = 'buy';
    var el = $('v200Hub');
    if (!el) { buildHub(); el = $('v200Hub'); }
    if (key) showHub(key, true);
    if (el && typeof window.sg5JumpTo === 'function') window.sg5JumpTo('v200Hub', { flash: true, exitSearch: true });
  };

  /* ═══════════════════════════════════════════════════════════════════════
     1) 임대차·명도 계산기
     ═══════════════════════════════════════════════════════════════════════ */
  var LEASE_KEY = 'sg5_lease_v1';
  var leaseState = null;

  function leaseRead() {
    var d = LSjson(LEASE_KEY, null) || {};
    var s = {
      deposit: Number(d.deposit) || 250000000,
      rent: Number(d.rent) || 700000,
      cash: Number(d.cash) || 100000000,
      loan: Number(d.loan) || 150000000,
      renewal: d.renewal === 'none' ? 'none' : 'use',
      moveFee: Number(d.moveFee) || 5000000,
      myMove: Number(d.myMove) || 3000000,
      altRent: Number(d.altRent) || 800000,
      altMonths: Number(d.altMonths) || 30
    };
    return s;
  }
  function leaseSave() { if (leaseState) LSset(LEASE_KEY, JSON.stringify(leaseState)); }

  function leaseCalc() {
    var s = leaseState || leaseRead();
    var renewIncome = Math.round(s.rent * 1.05 * 24);
    var useCost = s.myMove + s.altRent * s.altMonths;
    var noneCost = (s.renewal === 'none' ? s.moveFee : 0) + s.myMove + s.altRent * s.altMonths;
    var useNet = renewIncome - useCost;
    var noneNet = -noneCost;
    var needUse = s.deposit + s.myMove + s.altRent * s.altMonths;
    var needNone = s.deposit + s.moveFee + s.myMove + s.altRent * s.altMonths;
    var avail = s.cash + s.loan;
    return {
      s: s, renewIncome: renewIncome, useCost: useCost, noneCost: noneCost,
      useNet: useNet, noneNet: noneNet, better: useNet >= noneNet ? 'use' : 'none',
      diff: Math.abs(useNet - noneNet),
      needUse: needUse, needNone: needNone, avail: avail,
      shortUse: Math.max(0, needUse - avail), shortNone: Math.max(0, needNone - avail)
    };
  }

  function buildLease() {
    if ($('v200Lease')) return;
    leaseState = leaseRead();
    var s = leaseState;
    var sec = document.createElement('section');
    sec.className = 'section v185 v200-calc in';
    sec.id = 'v200Lease';
    sec.setAttribute('data-group', 'status');
    sec.setAttribute('aria-labelledby', 'v200LeaseT');

    sec.innerHTML = '<span class="section-kicker">' + ico('i-scale') + '임대차 · 명도</span>'
      + '<h2 id="v200LeaseT">보증금 돌려줄 돈, 명도·이주까지 얼마나 준비해야 할까요?</h2>'
      + '<p class="section-desc">세입자에게 돌려줄 <b>보증금</b>과 <b>명도비·이사비·대체 주거비</b>를 넣으면, 지금 현금·대출로 감당이 되는지와 <b>계약갱신청구권</b>을 쓰는 게 나은지 2년 기준으로 견줘 드립니다.</p>'
      + '<div class="v200-card">'
      + '  <p class="v200-lbl">내 입장 <em>집주인(조합원)이 보증금을 돌려주는 경우 기준입니다</em></p>'
      + '  <div class="v200-grid2" style="margin-top:4px">'
      + '    <div class="v200-field"><label for="lsDeposit">돌려줄 보증금</label><input id="lsDeposit" type="text" inputmode="numeric" autocomplete="off" value="' + num(s.deposit) + '"></div>'
      + '    <div class="v200-field"><label for="lsRent">받는 월세 <em>없으면 0</em></label><input id="lsRent" type="text" inputmode="numeric" autocomplete="off" value="' + num(s.rent) + '"></div>'
      + '    <div class="v200-field"><label for="lsCash">내 현금</label><input id="lsCash" type="text" inputmode="numeric" autocomplete="off" value="' + num(s.cash) + '"></div>'
      + '    <div class="v200-field"><label for="lsLoan">추가로 빌릴 수 있는 한도</label><input id="lsLoan" type="text" inputmode="numeric" autocomplete="off" value="' + num(s.loan) + '"></div>'
      + '  </div>'
      + '  <p class="v200-lbl">계약갱신청구권 <em>세입자가 2년 연장을 요구하는 경우</em></p>'
      + '  <div class="v200-seg" id="lsRenewal" role="group" aria-label="계약갱신청구권">'
      + '    <button type="button" data-renewal="use"' + (s.renewal === 'use' ? ' class="on"' : '') + '>사용 · 2년 더</button>'
      + '    <button type="button" data-renewal="none"' + (s.renewal === 'none' ? ' class="on"' : '') + '>미사용 · 명도</button>'
      + '  </div>'
      + '  <div class="v200-grid2" style="margin-top:10px">'
      + '    <div class="v200-field"><label for="lsMoveFee">명도비 <em>이사비 지원</em></label><input id="lsMoveFee" type="text" inputmode="numeric" autocomplete="off" value="' + num(s.moveFee) + '"></div>'
      + '    <div class="v200-field"><label for="lsMyMove">내 이사비</label><input id="lsMyMove" type="text" inputmode="numeric" autocomplete="off" value="' + num(s.myMove) + '"></div>'
      + '    <div class="v200-field"><label for="lsAltRent">대체 주거 월세</label><input id="lsAltRent" type="text" inputmode="numeric" autocomplete="off" value="' + num(s.altRent) + '"></div>'
      + '    <div class="v200-field"><label for="lsAltMonths">대체 주거 개월</label><input id="lsAltMonths" type="text" inputmode="numeric" autocomplete="off" value="' + s.altMonths + '"></div>'
      + '  </div>'
      + '</div>'
      + '<div class="v200-card ls473">'
      + '  <div class="ls473-hero">'
      + '    <div class="ls473-ring" id="ls473Ring">'
      + '      <svg viewBox="0 0 128 128" aria-hidden="true" focusable="false">'
      + '        <defs>'
      + '          <linearGradient id="ls473RingGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0A84FF"/><stop offset="1" stop-color="#5AC8FA"/></linearGradient>'
      + '          <linearGradient id="ls473RingOk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0A84FF"/><stop offset="1" stop-color="#34C759"/></linearGradient>'
      + '        </defs>'
      + '        <circle class="ls473-ring-track" cx="64" cy="64" r="54"/>'
      + '        <circle class="ls473-ring-fill" id="ls473RingFill" cx="64" cy="64" r="54"/>'
      + '      </svg>'
      + '      <div class="ls473-ring-c"><span class="ls473-pct" id="ls473Pct">—</span><span class="ls473-pct-l">준비율</span></div>'
      + '    </div>'
      + '    <div class="ls473-hero-tx">'
      + '      <p class="ls473-eye">' + ico('i-lock', 14) + '보증금 반환 여력</p>'
      + '      <span class="ls473-kpi-l" id="ls473KpiL">갱신 기준 부족액</span>'
      + '      <b class="ls473-kpi-v neg" id="lsShortUse" aria-live="polite">—</b>'
      + '      <p class="ls473-dep">돌려줄 보증금 <b id="lsDep">—</b> <em id="ls473DepPct"></em></p>'
      + '    </div>'
      + '  </div>'
      + '  <div class="ls473-statpair">'
      + '    <div class="ls473-stat"><span>갱신 시 필요 총액</span><b id="lsNeedUse">—</b></div>'
      + '    <div class="ls473-stat"><span>준비된 돈 (현금+한도)</span><b id="lsAvail">—</b></div>'
      + '  </div>'
      + '  <div class="ls473-stackbox">'
      + '    <div class="ls473-stack" id="ls473Stack" role="img" aria-label="자금 구성 비율">'
      + '      <i class="cash" id="ls473SegCash"></i><i class="loan" id="ls473SegLoan"></i><i class="short" id="ls473SegShort"></i>'
      + '    </div>'
      + '    <div class="ls473-legend">'
      + '      <div class="ls473-lg"><span class="ls473-lg-k"><i class="ls473-dot cash"></i>내 현금</span><b id="ls473Cash">—</b></div>'
      + '      <div class="ls473-lg"><span class="ls473-lg-k"><i class="ls473-dot loan"></i>추가 한도</span><b id="ls473Loan">—</b></div>'
      + '      <div class="ls473-lg" id="ls473LgShort"><span class="ls473-lg-k"><i class="ls473-dot short"></i><span id="ls473ShortLbl">부족액</span></span><b id="ls473Short2">—</b></div>'
      + '    </div>'
      + '  </div>'
      + '  <div class="ls473-scn">'
      + '    <p class="ls473-scn-h">' + ico('i-scale', 14) + '계약갱신 vs 명도 · 2년 비교</p>'
      + '    <div class="ls473-scn-grid">'
      + '      <div class="ls473-scn-col" id="ls473ColUse">'
      + '        <div class="ls473-scn-top"><span class="ls473-scn-name">갱신 사용<em>2년 더</em></span><i class="ls473-tag">유리</i></div>'
      + '        <b class="ls473-scn-v" id="ls473NeedUse">—</b>'
      + '        <span class="ls473-scn-l">필요 총액</span>'
      + '        <div class="ls473-scn-bar"><i id="ls473BarUse"></i></div>'
      + '        <div class="ls473-scn-net"><span>2년 순손익</span><b id="ls473NetUse">—</b></div>'
      + '      </div>'
      + '      <span class="ls473-vs" aria-hidden="true">VS</span>'
      + '      <div class="ls473-scn-col ls473-alt" id="ls473ColNone">'
      + '        <div class="ls473-scn-top"><span class="ls473-scn-name">명도<em>미사용</em></span><i class="ls473-tag">유리</i></div>'
      + '        <b class="ls473-scn-v" id="ls473NeedNone">—</b>'
      + '        <span class="ls473-scn-l">필요 총액</span>'
      + '        <div class="ls473-scn-bar"><i id="ls473BarNone"></i></div>'
      + '        <div class="ls473-scn-net"><span>2년 순손익</span><b id="ls473NetNone">—</b></div>'
      + '      </div>'
      + '    </div>'
      + '    <div class="ls473-badge"><span class="ls473-badge-ic">' + ico('i-check-circle', 16) + '</span>'
      + '      <div class="ls473-badge-tx"><span id="lsHeroL">2년 기준 비교</span><b id="lsHero">—</b></div></div>'
      + '  </div>'
      + '  <p class="v200-tip" id="lsTip"></p>'
      + '  <div class="v200-acts">'
      + '    <button type="button" class="v200-btn ghost sm" data-v200go="moveLoanCalc">' + ico('i-trend', 13) + '이주비 한도·이자로 이어서</button>'
      + '    <button type="button" class="v200-btn ghost sm" data-v200go="fundPlan">' + ico('i-scale', 13) + '단계별 자금계획</button>'
      + '    <button type="button" class="v200-btn sm" id="lsShare">' + ico('i-kakao', 13) + '카톡으로 공유</button>'
      + '  </div>'
      + '  <details class="v200-details"><summary>계산 기준과 가정 (펼치기)</summary>'
      + '    <p class="v200-note">· <b>계약갱신청구권</b>은 세입자가 한 번(2년) 요구할 수 있고, 이때 월세 인상은 <b>5% 이내</b>로 제한됩니다(주택임대차보호법). 실제 인상률은 협의에 따릅니다.<br>'
      + '    · 갱신을 쓰면 명도비(이사비 지원)가 들지 않는 것으로, 쓰지 않으면 <b>명도비 + 내 이사비</b>가 드는 것으로 계산했습니다.<br>'
      + '    · <b>대체 주거비</b>는 내가 공사 기간 동안 다른 곳에 살 때의 월세 × 개월입니다.<br>'
      + '    · 관리비·수리비·공실 기간, 보증금 이자, 세금은 넣지 않았습니다. 명도비는 협의 사항이라 실제 금액과 다를 수 있습니다.</p>'
      + '  </details>'
      + '</div>';

    if (!insertAfter(sec, 'moveLoanCalc') && !appendTo(sec, 'biz-calc')) return;

    function paint() {
      var r = leaseCalc();
      var q = function (id) { return $(id); };
      var need = Math.max(r.needUse, 1);
      var cash = Math.max(0, r.s.cash), loan = Math.max(0, r.s.loan);
      var cashPart = Math.min(cash, need);
      var loanPart = Math.min(loan, Math.max(0, need - cashPart));
      var shortPart = Math.max(0, need - cashPart - loanPart);
      var coverRaw = r.avail / need * 100;
      var cover = Math.max(0, Math.min(100, coverRaw));

      /* 핵심 KPI 히어로 · 링 게이지 */
      q('ls473Pct').textContent = Math.round(coverRaw) + '%';
      q('ls473KpiL').textContent = r.shortUse > 0 ? '갱신 기준 부족액' : '갱신 기준 여유';
      var shortEl = q('lsShortUse');
      shortEl.textContent = r.shortUse > 0 ? won(r.shortUse) : (r.avail > r.needUse ? won(r.avail - r.needUse) : '부족 없음');
      shortEl.className = 'ls473-kpi-v ' + (r.shortUse > 0 ? 'neg' : 'pos');
      q('lsDep').textContent = won(r.s.deposit);
      q('ls473DepPct').textContent = '· 필요액의 ' + Math.round(Math.min(999, r.s.deposit / need * 100)) + '%';
      var ring = q('ls473Ring'), ringFill = q('ls473RingFill');
      if (ring) ring.classList.toggle('ok', r.shortUse <= 0);
      if (ringFill) {
        ringFill.style.strokeDasharray = '339.29';
        ringFill.style.strokeDashoffset = (339.29 * (1 - cover / 100)).toFixed(2);
      }

      /* 필요 총액 · 준비된 돈 */
      q('lsNeedUse').textContent = won(r.needUse);
      q('lsAvail').textContent = won(r.avail);

      /* 자금 구성 세그먼트 스택 (내 현금 + 추가 한도 + 부족액) */
      var segs = [[q('ls473SegCash'), cashPart], [q('ls473SegLoan'), loanPart], [q('ls473SegShort'), shortPart]];
      segs.forEach(function (sg) {
        if (!sg[0]) return;
        var pct = sg[1] / need * 100;
        sg[0].style.width = pct.toFixed(2) + '%';
        sg[0].style.display = pct > 0.01 ? '' : 'none';
      });
      q('ls473Cash').textContent = won(r.s.cash);
      q('ls473Loan').textContent = won(r.s.loan);
      var lgShort = q('ls473LgShort');
      q('ls473ShortLbl').textContent = r.shortUse > 0 ? '부족액' : '여유';
      q('ls473Short2').textContent = r.shortUse > 0 ? won(r.shortUse) : (r.avail > r.needUse ? '+' + won(r.avail - r.needUse) : '0원');
      if (lgShort) lgShort.classList.toggle('ok', r.shortUse <= 0);

      /* 시나리오 대비: 갱신 사용 vs 미사용·명도 */
      var maxNeed = Math.max(r.needUse, r.needNone, 1);
      q('ls473NeedUse').textContent = won(r.needUse);
      q('ls473NeedNone').textContent = won(r.needNone);
      q('ls473BarUse').style.width = (r.needUse / maxNeed * 100).toFixed(2) + '%';
      q('ls473BarNone').style.width = (r.needNone / maxNeed * 100).toFixed(2) + '%';
      var signWon = function (n) { n = Math.round(Number(n) || 0); return (n < 0 ? '−' : n > 0 ? '+' : '') + won(Math.abs(n)); };
      var netUse = q('ls473NetUse'), netNone = q('ls473NetNone');
      netUse.textContent = signWon(r.useNet);
      netNone.textContent = signWon(r.noneNet);
      netUse.className = r.useNet < 0 ? 'neg' : (r.useNet > 0 ? 'pos' : '');
      netNone.className = r.noneNet < 0 ? 'neg' : (r.noneNet > 0 ? 'pos' : '');
      q('ls473ColUse').classList.toggle('better', r.better === 'use');
      q('ls473ColNone').classList.toggle('better', r.better === 'none');
      q('lsHeroL').textContent = r.better === 'use' ? '갱신청구권을 쓰는 편이 유리' : '명도하고 나가는 편이 유리';
      q('lsHero').textContent = '2년 기준 약 +' + eok(r.diff) + '원 차이';
      q('lsTip').innerHTML = r.better === 'use'
        ? '갱신하면 2년치 월세 수입이 <b>' + eok(r.renewIncome) + '원</b> 들어오고, 명도비를 아낄 수 있습니다. 대신 <b>내 대체 주거비 ' + eok(r.useCost) + '원</b>은 그대로 듭니다.'
        : '월세가 낮아 2년치 수입(' + eok(r.renewIncome) + '원)보다 명도·이주 비용이 큽니다. 명도 조건(명도비·기한)을 서면으로 정해 두세요.';
    }

    function syncInputs() {
      var map = { lsDeposit: 'deposit', lsRent: 'rent', lsCash: 'cash', lsLoan: 'loan', lsMoveFee: 'moveFee', lsMyMove: 'myMove', lsAltRent: 'altRent', lsAltMonths: 'altMonths' };
      Object.keys(map).forEach(function (id) {
        var el = $(id);
        if (!el) return;
        el.addEventListener('input', function () {
          var v = parseInt(digits(el.value), 10) || 0;
          leaseState[map[id]] = v;
          leaseSave();
          paint();
        });
        el.addEventListener('blur', function () { el.value = num(parseInt(digits(el.value), 10) || 0); });
      });
      qsa('#lsRenewal [data-renewal]', sec).forEach(function (b) {
        b.addEventListener('click', function () {
          haptic('tab');
          leaseState.renewal = b.getAttribute('data-renewal');
          qsa('#lsRenewal [data-renewal]', sec).forEach(function (o) { o.classList.toggle('on', o === b); });
          leaseSave(); paint();
        });
      });
      var sh = $('lsShare');
      if (sh) sh.addEventListener('click', function () {
        haptic('share');
        var r = leaseCalc();
        if (!window.SG5Share) { toast('공유 카드를 만들 수 없는 브라우저입니다.'); return; }
        window.SG5Share.share({
          chip: '임대차 · 명도 계산기',
          title: '보증금 반환·명도, 얼마나 준비해야 할까요?',
          lead: '집주인 기준 · 계약갱신청구권 사용/미사용 2년 비교',
          rows: [
            { k: '돌려줄 보증금', v: won(r.s.deposit) },
            { k: '준비된 돈(현금+한도)', v: won(r.avail) },
            { k: '갱신 없이 명도 시 필요액', v: won(r.needNone) },
            { k: '부족액(갱신 기준)', v: r.shortUse > 0 ? won(r.shortUse) : '없음' },
            { k: '2년 비교', v: (r.better === 'use' ? '갱신 유리 +' : '명도 유리 +') + eok(r.diff) + '원' }
          ],
          note: '※ 월세 5% 상한·명도비는 협의 사항입니다. 관리비·공실·세금은 넣지 않은 참고값입니다.',
          shareTitle: '서금사5구역 임대차·명도 계산',
          name: '서금사5구역-임대차명도-' + compact() + '.png'
        });
      });
    }
    syncInputs();
    paint();
  }

  /* ═══════════════════════════════════════════════════════════════════════
     2) 공동명의 시뮬레이터
     ═══════════════════════════════════════════════════════════════════════ */
  var JOINT_KEY = 'sg5_joint_v1';
  var jointState = null;
  var JTYPES = [
    { k: '59', name: '59', price: 450000000, mkt: 710000000 },
    { k: '84', name: '84', price: 627780000, mkt: 910000000 },
    { k: '99', name: '99', price: 740000000, mkt: 1150000000 }
  ];
  function jtOf(k) { for (var i = 0; i < JTYPES.length; i++) if (JTYPES[i].k === k) return JTYPES[i]; return JTYPES[1]; }

  function jointRead() {
    var d = LSjson(JOINT_KEY, null) || {};
    return {
      type: d.type && jtOf(d.type).k === d.type ? d.type : '84',
      price: Number(d.price) || 627780000,
      market: Number(d.market) || 910000000,
      share: [30, 40, 50, 60, 70].indexOf(Number(d.share)) >= 0 ? Number(d.share) : 50,
      houses: d.houses === '2' ? '2' : '1',
      exempt: d.exempt === false ? false : true,
      local: d.local === true,
      income: Number(d.income) || 60000000,
      spouse: Number(d.spouse) || 40000000
    };
  }
  function jointSave() { if (jointState) LSset(JOINT_KEY, JSON.stringify(jointState)); }

  function bracketTax(g) {
    if (g <= 0) return 0;
    if (g <= 14000000) return g * 0.06;
    if (g <= 50000000) return g * 0.15 - 1260000;
    if (g <= 88000000) return g * 0.24 - 5760000;
    if (g <= 150000000) return g * 0.35 - 15440000;
    if (g <= 300000000) return g * 0.38 - 19940000;
    if (g <= 500000000) return g * 0.40 - 25940000;
    if (g <= 1000000000) return g * 0.42 - 45940000;
    return g * 0.45 - 75940000;
  }
  function transferTax(gain) {
    var g = Math.max(0, gain) - 2500000;
    if (g <= 0) return 0;
    return Math.round(bracketTax(g) * 1.1);
  }
  function acqRate(price) {
    if (price <= 600000000) return 0.01;
    if (price <= 900000000) return 0.02;
    return 0.03;
  }
  function acqTax(price) { return Math.round(price * (acqRate(price) + 0.002)); }
  /* 종부세(2025년 이후 일반 세율·누진공제 기준, 1세대 1주택 12억 / 그 외 9억 공제 가정) */
  function propertyTaxBase(price, deduct) {
    var b = Math.max(0, price - deduct) * 0.6;
    if (b <= 0) return 0;
    var bands = [
      [300000000, 0.005, 0],
      [600000000, 0.007, 600000],
      [1200000000, 0.010, 2400000],
      [2500000000, 0.013, 6000000],
      [5000000000, 0.015, 11000000],
      [9400000000, 0.020, 36000000],
      [Infinity, 0.027, 101800000]
    ];
    for (var i = 0; i < bands.length; i++) {
      if (b <= bands[i][0]) return Math.round(Math.max(0, b * bands[i][1] - bands[i][2]));
    }
    return 0;
  }
  function jTaxes(st, joint) {
    var p = st.price;
    var shareMain = joint ? st.share / 100 : 1;
    var shareSub = joint ? (100 - st.share) / 100 : 0;
    var acq = acqTax(p);
    var owners = joint ? [shareMain, shareSub] : [1];
    var gongsi = Math.round(p * 0.72);
    var gongsiPer = joint ? gongsi * shareMain : gongsi;
    var deductPer = (st.houses === '1' ? 1200000000 : 900000000);
    var prop = 0;
    owners.forEach(function (w) {
      prop += propertyTaxBase(Math.round(gongsi * w), deductPer);
    });
    var gainTotal = Math.max(0, st.market - p - acq);
    var transfer = 0;
    var exempt = st.exempt && st.houses === '1' && st.market <= 1200000000;
    if (!exempt) {
      owners.forEach(function (w) { transfer += transferTax(gainTotal * w); });
    }
    var health = 0;
    if (st.local && gainTotal > 0) {
      owners.forEach(function (w) {
        health += Math.round(Math.max(0, gainTotal * w - 10000000) * 0.08);
      });
    }
    var loan = (st.income + (joint ? st.spouse : 0)) * 0.4 / 0.0608;
    return {
      acq: acq, prop: prop, transfer: transfer, health: health,
      total: acq + prop + transfer + health, loan: Math.round(loan), gainTotal: gainTotal,
      gongsi: gongsi, exempt: exempt
    };
  }

  function buildJoint() {
    if ($('v200Joint')) return;
    jointState = jointRead();
    var st = jointState;
    var sec = document.createElement('section');
    sec.className = 'section v185 v200-calc in';
    sec.id = 'v200Joint';
    sec.setAttribute('data-group', 'status');
    sec.setAttribute('aria-labelledby', 'v200JointT');

    var typeChips = JTYPES.map(function (t) {
      return '<button type="button" data-jtype="' + t.k + '"' + (st.type === t.k ? ' class="on"' : '') + '>' + t.name + '<br><span style="font-size:.6rem;font-weight:700">' + eok(t.price) + '</span></button>';
    }).join('');
    var shareChips = [50, 60, 70, 40, 30].map(function (v) {
      return '<button type="button" data-jshare="' + v + '"' + (st.share === v ? ' class="on"' : '') + '>' + v + ':' + (100 - v) + '</button>';
    }).join('');

    sec.innerHTML = '<span class="section-kicker">' + ico('i-buildings') + '공동명의 시뮬레이터</span>'
      + '<h2 id="v200JointT">단독과 부부 공동명의, 세금·대출은 어느 쪽이 유리할까요?</h2>'
      + '<p class="section-desc">분양가와 지분, 예상 매도가를 넣으면 <b>취득세·종부세·양도세·건강보험료</b>와 <b>대출 한도</b>를 나란히 비교합니다. 세율·공제는 일반적인 가정이고, 실제 세액은 세무 상담으로 확인하세요.</p>'
      + '<div class="v200-card">'
      + '  <p class="v200-lbl">희망 평형 <em>분양가 추정치</em></p>'
      + '  <div class="v200-seg" id="jnTypes" role="group" aria-label="희망 평형">' + typeChips + '</div>'
      + '  <div class="v200-grid2" style="margin-top:10px">'
      + '    <div class="v200-field"><label for="jnPrice">취득가(분양가)</label><input id="jnPrice" type="text" inputmode="numeric" autocomplete="off" value="' + num(st.price) + '"></div>'
      + '    <div class="v200-field"><label for="jnMarket">예상 매도가</label><input id="jnMarket" type="text" inputmode="numeric" autocomplete="off" value="' + num(st.market) + '"></div>'
      + '  </div>'
      + '  <p class="v200-lbl">공동명의 지분 <em>본인 : 배우자</em></p>'
      + '  <div class="v200-seg" id="jnShareSeg" role="group" aria-label="지분 비율">' + shareChips + '</div>'
      + '  <p class="v200-lbl" style="margin-top:10px">보유 주택 수 <em>세대 기준</em></p>'
      + '  <div class="v200-seg" id="jnHouses" role="group" aria-label="보유 주택 수">'
      + '    <button type="button" data-jhouses="1"' + (st.houses === '1' ? ' class="on"' : '') + '>1주택</button>'
      + '    <button type="button" data-jhouses="2"' + (st.houses === '2' ? ' class="on"' : '') + '>2주택 이상</button></div>'
      + '  <div class="v200-seg" style="margin-top:10px" role="group" aria-label="세부 조건">'
      + '    <button type="button" id="jnExempt" class="' + (st.exempt ? 'on' : '') + '">1주택 비과세 적용</button>'
      + '    <button type="button" id="jnLocal" class="' + (st.local ? 'on' : '') + '">건강보험 지역가입자</button></div>'
      + '  <div class="v200-grid2" style="margin-top:10px">'
      + '    <div class="v200-field"><label for="jnIncome">내 연소득</label><input id="jnIncome" type="text" inputmode="numeric" autocomplete="off" value="' + num(st.income) + '"></div>'
      + '    <div class="v200-field"><label for="jnSpouse">배우자 연소득</label><input id="jnSpouse" type="text" inputmode="numeric" autocomplete="off" value="' + num(st.spouse) + '"></div>'
      + '  </div>'
      + '</div>'
      + '<div class="v200-card">'
      + '  <div class="v200-resgrid">'
      + '    <div class="v200-res" id="jnSoloBox"><div class="v200-res-h">' + ico('i-user', 15) + '단독명의</div>'
      + '      <div class="v200-row"><span>취득세·부대비용</span><b id="jnSoloAcq">—</b></div>'
      + '      <div class="v200-row"><span>종부세(연)</span><b id="jnSoloProp">—</b></div>'
      + '      <div class="v200-row"><span>양도세(예상)</span><b id="jnSoloTr">—</b></div>'
      + '      <div class="v200-row"><span>건보료 증가(추정)</span><b id="jnSoloHe">—</b></div>'
      + '      <div class="v200-row"><span>대출 한도(추정)</span><b id="jnSoloLoan">—</b></div>'
      + '      <div class="v200-total"><span>세금 합계</span><b id="jnSoloTotal">—</b></div></div>'
      + '    <div class="v200-res" id="jnJointBox"><div class="v200-res-h">' + ico('i-buildings', 15) + '공동명의 <em id="jnShareLbl" style="font-style:normal;font-weight:800;font-size:.7rem;color:var(--v5-sub)"></em></div>'
      + '      <div class="v200-row"><span>취득세·부대비용</span><b id="jnJointAcq">—</b></div>'
      + '      <div class="v200-row"><span>종부세(연)</span><b id="jnJointProp">—</b></div>'
      + '      <div class="v200-row"><span>양도세(예상)</span><b id="jnJointTr">—</b></div>'
      + '      <div class="v200-row"><span>건보료 증가(추정)</span><b id="jnJointHe">—</b></div>'
      + '      <div class="v200-row"><span>대출 한도(추정)</span><b id="jnJointLoan">—</b></div>'
      + '      <div class="v200-total"><span>세금 합계</span><b id="jnJointTotal">—</b></div></div>'
      + '  </div>'
      + '  <div class="v200-bars">'
      + '    <div class="v200-b"><div class="v200-b-l"><span>단독명의 세금 합계</span><b id="jnBarTSolo">—</b></div><div class="v200-b-t"><i class="v200-b-i" id="jnBarSolo"></i></div></div>'
      + '    <div class="v200-b"><div class="v200-b-l"><span>공동명의 세금 합계</span><b id="jnBarTJoint">—</b></div><div class="v200-b-t"><i class="v200-b-i g" id="jnBarJoint"></i></div></div>'
      + '  </div>'
      + '  <div class="v200-hero"><p id="jnHeroL">비교 결과</p><b id="jnHero">—</b></div>'
      + '  <p class="v200-tip" id="jnTip"></p>'
      + '  <div class="v200-acts">'
      + '    <button type="button" class="v200-btn ghost sm" data-v200go="taxDiagnosis">' + ico('i-calc', 13) + '세금 1분 진단</button>'
      + '    <button type="button" class="v200-btn ghost sm" data-v200go="liquidationVsSale">' + ico('i-scale', 13) + '분양 vs 청산</button>'
      + '    <button type="button" class="v200-btn sm" id="jnShareBtn">' + ico('i-kakao', 13) + '카톡으로 공유</button>'
      + '  </div>'
      + '  <details class="v200-details"><summary>계산 기준과 한계 (펼치기)</summary>'
      + '    <p class="v200-note">· <b>취득세</b>는 6억 이하 1% · 6~9억 2% · 9억 초과 3%에 등기·법무 등 0.2%를 더했습니다. 공동명의여도 <b>세대 기준</b>으로 판정해 세율은 같습니다(등기 비용만 조금 늘어남).<br>'
      + '    · <b>종부세</b>는 공시가격을 취득가의 72%로 가정하고, 1주택 12억 / 그 외 9억 공제, 공정시장가액비율 60%, 2025년 이후 세율·누진공제를 적용했습니다. 고령·장기보유 세액공제는 넣지 않았습니다.<br>'
      + '    · <b>양도세</b>는 양도차익(매도가 − 취득가 − 취득 부대비용)에 기본세율 + 지방소득세 10%를 적용했습니다. 1주택 12억 이하 비과세는 <b>2년 이상 보유·거주 요건을 채웠다고 가정</b>한 값입니다.<br>'
      + '    · <b>건강보험료</b>는 지역가입자일 때 양도소득 1,000만 원 초과분에 약 8%를 더한 개략치입니다. 직장가입자는 양도소득으로 건보료가 오르지 않아 0으로 봅니다.<br>'
      + '    · <b>대출 한도</b>는 DSR 40%·30년·금리 4.5% 가정(소득 × 0.4 ÷ 0.0608)입니다. 공동명의는 두 사람 소득 합산이 가능하다고 봤습니다.<br>'
      + '    · 공동명의의 <b>지분만큼 처분권이 나뉘고</b>, 이혼·상속·채무 관계가 얽힐 수 있습니다. 1주택 특례는 생계를 같이 하는 부부 등 요건을 확인해야 합니다. <b>실제 세액은 세무사 상담으로 확정하세요.</b></p>'
      + '  </details>'
      + '</div>';

    if (!insertAfter(sec, 'v200Lease') && !insertAfter(sec, 'moveLoanCalc') && !appendTo(sec, 'biz-calc')) return;

    function paint() {
      var solo = jTaxes(st, false);
      var joint = jTaxes(st, true);
      var q = function (id) { return $(id); };
      q('jnSoloAcq').textContent = won(solo.acq);
      q('jnSoloProp').textContent = solo.prop ? won(solo.prop) : '대상 아님';
      q('jnSoloTr').textContent = solo.exempt ? '비과세(가정)' : won(solo.transfer);
      q('jnSoloHe').textContent = solo.health ? won(solo.health) : '—';
      q('jnSoloLoan').textContent = won(solo.loan);
      q('jnSoloTotal').textContent = won(solo.total);
      q('jnJointAcq').textContent = won(joint.acq);
      q('jnJointProp').textContent = joint.prop ? won(joint.prop) : '대상 아님';
      q('jnJointTr').textContent = joint.exempt ? '비과세(가정)' : won(joint.transfer);
      q('jnJointHe').textContent = joint.health ? won(joint.health) : '—';
      q('jnJointLoan').textContent = won(joint.loan);
      q('jnJointTotal').textContent = won(joint.total);
      q('jnShareLbl').textContent = st.share + ':' + (100 - st.share);
      var maxV = Math.max(solo.total, joint.total, 1);
      q('jnBarTSolo').textContent = won(solo.total);
      q('jnBarTJoint').textContent = won(joint.total);
      q('jnBarSolo').style.width = Math.min(100, solo.total / maxV * 100) + '%';
      q('jnBarJoint').style.width = Math.min(100, joint.total / maxV * 100) + '%';
      var diff = solo.total - joint.total;
      var loanDiff = joint.loan - solo.loan;
      if (Math.abs(diff) < 10000 && Math.abs(loanDiff) < 1000000) {
        q('jnHeroL').textContent = '비교 결과';
        q('jnHero').textContent = '세금 차이가 거의 없습니다';
      } else if (diff > 0) {
        q('jnHeroL').textContent = '공동명의(' + st.share + ':' + (100 - st.share) + ')가 유리';
        q('jnHero').textContent = '세금 약 ' + eok(diff) + '원 적고, 대출 한도 약 ' + eok(Math.max(0, loanDiff)) + '원 넓음';
      } else if (diff < 0) {
        q('jnHeroL').textContent = '단독명의가 유리';
        q('jnHero').textContent = '세금 약 ' + eok(-diff) + '원 적음';
      } else {
        q('jnHeroL').textContent = '대출 한도만 차이';
        q('jnHero').textContent = '공동명의 대출 한도가 약 ' + eok(Math.max(0, loanDiff)) + '원 넓음';
      }
      q('jnTip').innerHTML = (joint.prop || solo.prop)
        ? '이 가격대는 종부세가 <b>일부만</b> 걸립니다. 공시가격·공제가 바뀌면 달라지니 해마다 확인하세요.'
        : '이 가격대(공시가 약 ' + eok(Math.round(st.price * 0.72)) + '원)는 <b>종부세 대상이 아닙니다</b>. 그래서 차이는 주로 양도세·건보료·대출 한도에서 생깁니다.';
    }

    function sync() {
      var map = { jnPrice: 'price', jnMarket: 'market', jnIncome: 'income', jnSpouse: 'spouse' };
      Object.keys(map).forEach(function (id) {
        var el = $(id);
        if (!el) return;
        el.addEventListener('input', function () {
          st[map[id]] = parseInt(digits(el.value), 10) || 0;
          jointSave(); paint();
        });
        el.addEventListener('blur', function () { el.value = num(parseInt(digits(el.value), 10) || 0); });
      });
      qsa('#jnTypes [data-jtype]', sec).forEach(function (b) {
        b.addEventListener('click', function () {
          haptic('tab');
          st.type = b.getAttribute('data-jtype');
          var t = jtOf(st.type);
          st.price = t.price; st.market = t.mkt;
          if ($('jnPrice')) $('jnPrice').value = num(st.price);
          if ($('jnMarket')) $('jnMarket').value = num(st.market);
          qsa('#jnTypes [data-jtype]', sec).forEach(function (o) { o.classList.toggle('on', o === b); });
          jointSave(); paint();
        });
      });
      qsa('#jnShareSeg [data-jshare]', sec).forEach(function (b) {
        b.addEventListener('click', function () {
          haptic('tab');
          st.share = parseInt(b.getAttribute('data-jshare'), 10) || 50;
          qsa('#jnShareSeg [data-jshare]', sec).forEach(function (o) { o.classList.toggle('on', o === b); });
          jointSave(); paint();
        });
      });
      qsa('#jnHouses [data-jhouses]', sec).forEach(function (b) {
        b.addEventListener('click', function () {
          haptic('tab');
          st.houses = b.getAttribute('data-jhouses');
          qsa('#jnHouses [data-jhouses]', sec).forEach(function (o) { o.classList.toggle('on', o === b); });
          jointSave(); paint();
        });
      });
      var ex = $('jnExempt');
      if (ex) ex.addEventListener('click', function () {
        haptic('tab'); st.exempt = !st.exempt; ex.classList.toggle('on', st.exempt); jointSave(); paint();
      });
      var lo = $('jnLocal');
      if (lo) lo.addEventListener('click', function () {
        haptic('tab'); st.local = !st.local; lo.classList.toggle('on', st.local); jointSave(); paint();
      });
      var sh = $('jnShareBtn');
      if (sh) sh.addEventListener('click', function () {
        haptic('share');
        if (!window.SG5Share) { toast('공유 카드를 만들 수 없는 브라우저입니다.'); return; }
        var solo = jTaxes(st, false), joint = jTaxes(st, true);
        window.SG5Share.share({
          chip: '공동명의 시뮬레이터',
          title: '단독 vs 부부 공동명의, 세금·대출 비교',
          lead: '분양가 ' + eok(st.price) + '원 · 지분 ' + st.share + ':' + (100 - st.share) + ' · 1주택 비과세 ' + (st.exempt ? '적용' : '미적용'),
          rows: [
            { k: '단독명의 세금 합계', v: won(solo.total) },
            { k: '공동명의 세금 합계', v: won(joint.total) },
            { k: '단독 대출 한도(추정)', v: won(solo.loan) },
            { k: '공동 대출 한도(추정)', v: won(joint.loan) }
          ],
          note: '※ 일반 세율·공제로 계산한 참고값입니다. 실제 세액은 세무 상담으로 확정하세요.',
          shareTitle: '서금사5구역 공동명의 비교',
          name: '서금사5구역-공동명의-' + compact() + '.png'
        });
      });
    }
    sync();
    paint();
    window.v200JointPaint = paint;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     3) 새 고시·뉴스·실거래 감지 + 브라우저 알림 옵션
     ═══════════════════════════════════════════════════════════════════════ */
  var SEEN_KEY = 'sg5_feed_seen_v1';
  var NOTI_KEY = 'sg5_notif_v1';
  var newState = { gosi: [], news: [], deal: [], total: 0, at: 0 };
  var feedTries = 0;
  var lastAlertFp = '';

  function feedCollect() {
    var out = { gosi: [], news: [], deal: [] };
    qsa('#docTimeline .dtl-item').slice(0, 4).forEach(function (it) {
      var d = txt(it.querySelector('.dtl-date'));
      var t = txt(it.querySelector('.dtl-t'));
      if (t) out.gosi.push({ id: (d + '|' + t).slice(0, 120), t: t, s: d || '고시·공문', go: 'docTimeline' });
    });
    if (!out.gosi.length) {
      qsa('#archive .arc-title').slice(0, 4).forEach(function (n) {
        var t = txt(n);
        if (t) out.gosi.push({ id: t.slice(0, 120), t: t, s: '자료실', go: 'archive' });
      });
    }
    qsa('#newsPaperRoot .np-item').slice(0, 6).forEach(function (it) {
      var t = txt(it.querySelector('.np-hl'));
      var s = txt(it.querySelector('.np-src'));
      var idx = parseInt(it.getAttribute('data-news-idx'), 10);
      if (t) out.news.push({ id: t.slice(0, 120), t: t, s: s || '오늘의 신문', go: 'news', idx: idx });
    });
    qsa('#dlFeed .dl-tx').slice(0, 6).forEach(function (it) {
      var n = txt(it.querySelector('.dl-tx-name'));
      var p = txt(it.querySelector('.dl-tx-price'));
      var m = txt(it.querySelector('.dl-tx-meta'));
      var id = (n + '|' + p + '|' + m).slice(0, 140);
      if (n) out.deal.push({ id: id, t: n + ' ' + p, s: m || '오늘의 실거래', go: 'daily' });
    });
    return out;
  }

  function feedSeen() { return LSjson(SEEN_KEY, null); }

  function feedDetect(silent) {
    var now = feedCollect();
    if (!now.news.length && !now.deal.length && !now.gosi.length) return;
    var seen = feedSeen();
    var fresh = { gosi: [], news: [], deal: [], total: 0 };
    if (!seen) {
      /* 첫 방문 — 뉴스·실거래가 실제로 그려진 뒤에 기준을 저장한다.
         (너무 일찍 저장하면 첫 방문에도 '새 소식'이 뜬다) */
      feedTries++;
      var enough = (now.news.length + now.deal.length) >= 3;
      if (!enough && feedTries < 3) return;
      LSset(SEEN_KEY, JSON.stringify({ gosi: now.gosi.map(k), news: now.news.map(k), deal: now.deal.map(k), at: Date.now() }));
      return;
    }
    ['gosi', 'news', 'deal'].forEach(function (k) {
      var old = {};
      (seen[k] || []).forEach(function (o) { if (o && o.id) old[o.id] = 1; });
      fresh[k] = now[k].filter(function (o) { return !old[o.id]; });
      fresh.total += fresh[k].length;
    });
    newState = fresh;
    if (fresh.total > 0) {
      renderNewBanner(fresh);
      paintBell(fresh.total);
      var fp = fresh.total + '|' + fresh.gosi.map(k).map(function (o) { return o.id; }).join(',') + '|' + fresh.news.length + '|' + fresh.deal.length;
      if (!silent && fp !== lastAlertFp) {
        lastAlertFp = fp;
        notifyBrowser(fresh);
        /* v383 — 홈에서는 배너(v200NewBanner)와 종 배지가 이미 같은 소식을 알린다.
           그 위에 다이나믹 아일랜드 토스트까지 뜨면 헤더(검색·알림·프로필)를 2.6초
           덮어 세 번 말하는 셈이라, 홈에서 배너가 보일 때는 토스트를 띄우지 않는다.
           (다른 탭에 있을 때는 배너가 안 보이므로 지금처럼 한 번 알린다) */
        var bannerOn = false;
        try {
          var bn = document.getElementById('v200NewBanner');
          var tabNow = document.body.getAttribute('data-rv-tab') || 'home';
          bannerOn = !!(bn && tabNow === 'home' && bn.getClientRects().length > 0);
        } catch (e) {}
        if (document.visibilityState === 'visible' && !bannerOn) toast('새 소식 ' + fresh.total + '건이 올라왔습니다.');
      }
    }
    /* 기준(seen)은 사용자가 알림을 열거나 배너를 닫을 때만 갱신한다.
       그래야 늦게 로드되는 항목까지 합쳐 배너가 유지된다. */
  }
  function k(o) { return { id: o.id, t: o.t, s: o.s, go: o.go, idx: o.idx }; }

  function paintBell(n) {
    var b = $('sg5BellBadge');
    if (!b) return;
    if (n > 0) { b.textContent = String(n); b.hidden = false; }
  }

  function renderNewBanner(fresh) {
    var host = $('pane-home');
    if (!host) return;
    var el = $('v200NewBanner');
    if (!fresh || !fresh.total) { if (el) el.remove(); return; }
    if (!el) {
      el = document.createElement('div');
      el.id = 'v200NewBanner';
      el.className = 'v200-newbanner';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      var my = $('rvMy');
      if (my && my.parentNode === host) host.insertBefore(el, my);
      else host.insertBefore(el, host.firstChild);
    }
    var parts = [];
    if (fresh.gosi.length) parts.push('고시·공문 ' + fresh.gosi.length);
    if (fresh.news.length) parts.push('뉴스 ' + fresh.news.length);
    if (fresh.deal.length) parts.push('실거래 ' + fresh.deal.length);
    el.innerHTML = '<span class="v200-nb-ic" aria-hidden="true">' + ico('i-bell', 16) + '</span>'
      + '<div class="v200-nb-b"><b>새 소식 ' + fresh.total + '건</b><span>' + esc(parts.join(' · ')) + ' — 접속 중 감지</span></div>'
      + '<button type="button" class="v200-nb-go" id="v200NbGo">보기</button>'
      + '<button type="button" class="v200-nb-x" id="v200NbX" aria-label="알림 닫기">✕</button>';
    var goBtn = $('v200NbGo'), x = $('v200NbX');
    if (goBtn) goBtn.addEventListener('click', function () { haptic('tab'); openNoti(); });
    if (x) x.addEventListener('click', function () {
      haptic(6);
      syncSeenMark();
      newState = { gosi: [], news: [], deal: [], total: 0 };
      paintBell(0);
      var bb = $('sg5BellBadge'); if (bb) bb.hidden = true;
      el.remove();
    });
  }

  function notifPref() { return LSget(NOTI_KEY, '0') === '1'; }
  function notifPerm() { return (typeof Notification !== 'undefined') ? Notification.permission : 'unsupported'; }

  function notifyBrowser(fresh) {
    if (!notifPref()) return;
    if (notifPerm() !== 'granted') return;
    var body = [];
    if (fresh.gosi.length) body.push('고시·공문 ' + fresh.gosi.length);
    if (fresh.news.length) body.push('뉴스 ' + fresh.news.length);
    if (fresh.deal.length) body.push('실거래 ' + fresh.deal.length);
    try {
      var n = new Notification('서금사5구역 새 소식 ' + fresh.total + '건', {
        body: body.join(' · ') + ' — 앱을 열어 둔 동안 감지했습니다.',
        icon: 'icon-192.png', badge: 'icon-192.png', tag: 'sg5-v200-new', lang: 'ko-KR'
      });
      n.onclick = function () { try { window.focus(); openNoti(); } catch (e) {} };
    } catch (e) {}
  }

  function openNoti() {
    haptic('tab');
    var b = $('sg5BellBadge');
    if (b) b.hidden = true;
    syncSeenMark();
    var bnr = $('v200NewBanner');
    if (bnr) bnr.remove();
    var cats = [
      { k: 'gosi', name: '고시·공문', icon: 'i-doc' },
      { k: 'news', name: '뉴스·속보', icon: 'i-news' },
      { k: 'deal', name: '실거래', icon: 'i-trend' }
    ];
    var body = '<div class="v200-noti-top"><button type="button" class="v200-noti-x" data-v200close aria-label="닫기">✕</button><h2>새 소식 알림</h2><p>직전 접속 때와 비교해 새로 올라온 고시·뉴스·실거래입니다.</p></div>';
    var any = false;
    cats.forEach(function (c) {
      var arr = newState[c.k] || [];
      if (!arr.length) return;
      any = true;
      body += '<div class="v200-noti-cat"><div class="v200-noti-hd">' + ico(c.icon, 14) + c.name + '<span class="n">' + arr.length + '</span></div>'
        + arr.slice(0, 4).map(function (o) {
          return '<button type="button" class="v200-noti-item" data-noti-cat="' + c.k + '" data-noti-go="' + esc(o.go) + '"' + (o.idx >= 0 ? ' data-noti-idx="' + o.idx + '"' : '') + '>'
            + esc(o.t) + '<small>' + esc(o.s) + '</small></button>';
        }).join('') + '</div>';
    });
    if (!any) {
      body += '<div class="v200-noti-empty">아직 새로 올라온 소식이 없습니다.<br>사업 현황·신문·실거래는 하루 한 번 갱신됩니다.</div>';
      body += '<div class="v200-noti-cat"><div class="v200-noti-hd">' + ico('i-megaphone', 14) + '지금 바로 볼 만한 곳</div>'
        + '<button type="button" class="v200-noti-item" data-noti-go="progress">사업 단계 현황<small>지금 어디까지 왔는지</small></button>'
        + '<button type="button" class="v200-noti-item" data-noti-go="news">오늘의 신문<small>부산 정비사업 기사</small></button>'
        + '<button type="button" class="v200-noti-item" data-noti-go="daily">오늘의 실거래<small>인근 단지 체결</small></button></div>';
    }
    body += '<div class="v200-switch-row"><div class="t"><b>브라우저 알림</b><span id="v200NotiSub">' + (notifPref() ? '켜짐 · 앱을 열어 둔 동안 새 소식을 알려 드립니다(서버 푸시 아님)' : '앱을 열어 둔 동안에만 알려 드립니다. 서버 푸시가 아닙니다.') + '</span></div>'
      + '<button type="button" class="v200-switch' + (notifPref() ? ' is-on' : '') + '" id="v200NotiSwitch" role="switch" aria-checked="' + (notifPref() ? 'true' : 'false') + '" aria-label="브라우저 알림"></button></div>'
      + '<p class="v200-note" style="margin-top:8px">· 새 소식은 <b>접속할 때 직전 확인 기록과 비교</b>해 찾습니다. 앱이 닫혀 있으면 알림이 오지 않습니다(매일 아침 정기 알림은 설정의 푸시 알림에서 따로 켭니다).<br>· 기기 브라우저가 알림을 막으면 설정에서 허용해야 합니다.</p>';
    var d = modal('v200NotiModal', body, 'v200-noti');
    var sw = $('v200NotiSwitch');
    if (sw) sw.addEventListener('click', function () {
      haptic('tab');
      if (notifPref()) { LSset(NOTI_KEY, '0'); sw.classList.remove('is-on'); sw.setAttribute('aria-checked', 'false'); toast('브라우저 알림을 껐습니다.'); return; }
      if (typeof Notification === 'undefined') { toast('이 브라우저는 알림을 지원하지 않습니다.', 'err'); return; }
      Notification.requestPermission().then(function (p) {
        try { p = Notification.permission || p; } catch (e2) {}
        if (p === 'granted') {
          LSset(NOTI_KEY, '1'); sw.classList.add('is-on'); sw.setAttribute('aria-checked', 'true');
          toast('켜짐 · 앱을 열어 둔 동안 새 소식을 알려 드립니다.');
          try { new Notification('서금사5구역 알림', { body: '이제 새 고시·뉴스·실거래가 올라오면 알려 드립니다.', icon: 'icon-192.png', tag: 'sg5-v200-hello' }); } catch (e) {}
        } else {
          LSset(NOTI_KEY, '0');
          toast(p === 'denied' ? '브라우저 설정에서 이 사이트 알림을 허용해 주세요.' : '알림 권한이 허용되지 않았습니다.', 'err');
        }
      })['catch'](function () { toast('알림 권한을 요청하지 못했습니다.', 'err'); });
    });
    d.addEventListener('click', function (e) {
      var t = e.target.closest('[data-noti-go]');
      if (!t) return;
      closeModal('v200NotiModal');
      var idx = parseInt(t.getAttribute('data-noti-idx'), 10);
      if (!isNaN(idx) && typeof window.openNewsModal === 'function') { try { window.openNewsModal(idx); return; } catch (err) {} }
      go(t.getAttribute('data-noti-go'));
    });
  }
  window.v200OpenNoti = openNoti;
  /* 기존 종 아이콘은 우리 시트로 연결 — 새 소식이 없으면 기본 안내 3건을 보여 준다 */
  window.sg5OpenNoti = openNoti;

  function syncSeenMark() {
    /* 알림 시트를 열어 확인했으므로 지금 목록을 기준으로 저장 */
    var now = feedCollect();
    LSset(SEEN_KEY, JSON.stringify({ gosi: now.gosi.map(k), news: now.news.map(k), deal: now.deal.map(k), at: Date.now() }));
  }

  /* ═══════════════════════════════════════════════════════════════════════
     4) 내 서류 D-Day + .ics
     ═══════════════════════════════════════════════════════════════════════ */
  var DDAY_KEY = 'sg5_dday_v1';
  var ddayDoc = [];
  var DDAY_PRESET = [
    { k: '분양신청', d: '조합원 분양신청 마감' },
    { k: '권리산정 기준일', d: '권리산정 기준일 (공고 확인)' },
    { k: '이주·명도', d: '이주·명도 기한' },
    { k: '총회·서면결의', d: '총회 참석·서면결의 제출' },
    { k: '분담금 납부', d: '분담금 납부 기한' },
    { k: '잔금·입주', d: '잔금 납부·입주' }
  ];
  function ddayRead() {
    var a = LSjson(DDAY_KEY, null);
    if (!Array.isArray(a)) return [];
    return a.filter(function (o) { return o && typeof o.label === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(String(o.date)); }).slice(0, 20);
  }
  function ddaySave() { LSset(DDAY_KEY, JSON.stringify(ddayDoc)); }
  function dayDiff(dateStr) {
    var p = String(dateStr).split('-');
    var t = Date.UTC(+p[0], +p[1] - 1, +p[2]);
    var n = kst();
    var today = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate());
    return Math.round((t - today) / 86400000);
  }
  function ddayText(n) {
    if (n === 0) return 'D-DAY';
    if (n > 0) return 'D-' + n;
    return 'D+' + (-n);
  }

  function buildDDay() {
    if ($('v200DDay')) return;
    ddayDoc = ddayRead();
    var sec = document.createElement('section');
    sec.className = 'section v185 v200-dday in';
    sec.id = 'v200DDay';
    sec.setAttribute('data-group', 'info');
    sec.setAttribute('aria-labelledby', 'v200DDayT');

    var presetBtns = DDAY_PRESET.map(function (p) {
      return '<button type="button" class="v200-btn ghost sm" data-dpreset="' + esc(p.k) + '">+ ' + esc(p.k) + '</button>';
    }).join('');

    sec.innerHTML = '<span class="section-kicker">' + ico('i-clock') + '내 서류 D-Day</span>'
      + '<h2 id="v200DDayT">제출 마감일을 담아 두면 D-Day로 세어 드립니다</h2>'
      + '<p class="section-desc">분양신청 · 권리산정 · 이주 · 총회 · 분담금처럼 <b>내가 챙겨야 할 날짜</b>를 넣어 두세요. 남은 날짜를 세고, 휴대폰 캘린더(<b>.ics</b>)로 저장할 수 있습니다. 입력값은 이 기기에만 저장됩니다.</p>'
      + '<div class="v200-card">'
      + '  <div class="v200-dd-top"><span>가장 가까운 마감</span><b id="v200DdNext">—</b></div>'
      + '  <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:9px">' + presetBtns + '</div>'
      + '  <div class="v200-dd-form">'
      + '    <div class="v200-field" style="margin-bottom:0"><label for="v200DdLabel">서류 이름</label><input id="v200DdLabel" type="text" autocomplete="off" maxlength="24" placeholder="예: 분양신청"></div>'
      + '    <div class="v200-field" style="margin-bottom:0"><label for="v200DdDate">마감일</label><input id="v200DdDate" type="date"></div>'
      + '    <button type="button" class="v200-btn pri" id="v200DdAdd">담기</button>'
      + '  </div>'
      + '  <p class="v200-msg" id="v200DdMsg" role="status" aria-live="polite"></p>'
      + '</div>'
      + '<div class="v200-dd-list" id="v200DdList"></div>'
      + '<div class="v200-acts">'
      + '  <button type="button" class="v200-btn pri" id="v200DdIcsAll">' + ico('i-download', 14) + '전체 .ics 저장</button>'
      + '  <button type="button" class="v200-btn ghost sm" data-v200go="scheduleCal">' + ico('i-calendar', 13) + '주요 일정 캘린더</button>'
      + '</div>'
      + '<p class="v200-note" style="margin-top:8px">※ 날짜는 조합 공고·통지서로 확인해 주세요. 여기 담은 일정은 <b>내 기기</b>에만 저장되고 서버로 보내지 않습니다.</p>';

    if (!insertBefore(sec, 'faq') && !appendTo(sec, 'pane-docs')) return;

    function paint() {
      var list = $('v200DdList');
      if (!list) return;
      var sorted = ddayDoc.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
      if (!sorted.length) {
        list.innerHTML = '<div class="v200-dd-empty">아직 담긴 서류가 없습니다.<br>위에서 서류를 고르거나 직접 이름·날짜를 넣어 보세요.</div>';
      } else {
        list.innerHTML = sorted.map(function (o, i) {
          var n = dayDiff(o.date);
          var cls = n === 0 ? ' is-today' : (n > 0 && n <= 7 ? ' is-soon' : (n < 0 ? ' is-past' : ''));
          var dd = koreanDate(new Date(Date.UTC(+o.date.slice(0, 4), +o.date.slice(5, 7) - 1, +o.date.slice(8, 10))));
          return '<div class="v200-dd"><div class="v200-dday' + cls + '">' + ddayText(n) + '<em>' + (n < 0 ? '지남' : (n === 0 ? '오늘' : '남음')) + '</em></div>'
            + '<div class="v200-dd-b"><b>' + esc(o.label) + '</b><span>' + esc(o.date) + ' · ' + dd + '</span></div>'
            + '<button type="button" class="v200-dd-ics" data-dics="' + i + '" aria-label="' + esc(o.label) + ' .ics 저장">' + ico('i-download', 15) + '</button>'
            + '<button type="button" class="v200-dd-x" data-ddel="' + i + '" aria-label="' + esc(o.label) + ' 삭제">✕</button></div>';
        }).join('');
      }
      var next = sorted.filter(function (o) { return dayDiff(o.date) >= 0; })[0];
      var nx = $('v200DdNext');
      if (nx) {
        if (!next) nx.textContent = sorted.length ? '지난 일정만 있습니다' : '아직 없음';
        else nx.textContent = next.label + ' · ' + ddayText(dayDiff(next.date));
      }
      qsa('[data-dics]', list).forEach(function (b) {
        b.addEventListener('click', function () {
          haptic('save');
          var o = sorted[parseInt(b.getAttribute('data-dics'), 10)];
          if (o) icsDownloadOne(o);
        });
      });
      qsa('[data-ddel]', list).forEach(function (b) {
        b.addEventListener('click', function () {
          haptic('warn');
          var o = sorted[parseInt(b.getAttribute('data-ddel'), 10)];
          if (!o) return;
          var idx = ddayDoc.indexOf(o);
          if (idx >= 0) ddayDoc.splice(idx, 1);
          ddaySave(); paint();
          toast('삭제했습니다.');
        });
      });
    }

    function addRow(label, date, quiet) {
      label = String(label || '').trim();
      if (!label) { msg('서류 이름을 적어 주세요.', true); return; }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date))) { msg('마감일을 골라 주세요.', true); return; }
      if (ddayDoc.some(function (o) { return o.label === label && o.date === date; })) { msg('이미 담긴 서류입니다.', true); return; }
      ddayDoc.push({ label: label, date: date });
      ddaySave(); paint(); msg('담았습니다. 남은 날짜를 세어 드립니다.');
      if (!quiet) haptic('calc');
    }
    function msg(t, err) {
      var m = $('v200DdMsg');
      if (!m) return;
      m.textContent = t || '';
      m.className = 'v200-msg' + (err ? ' err' : ' ok');
    }

    var add = $('v200DdAdd');
    if (add) add.addEventListener('click', function () {
      var l = $('v200DdLabel'), d = $('v200DdDate');
      addRow(l ? l.value : '', d ? d.value : '');
      if (l) l.value = '';
    });

    qsa('[data-dpreset]', sec).forEach(function (b) {
      b.addEventListener('click', function () {
        haptic('tab');
        var key = b.getAttribute('data-dpreset');
        var l = $('v200DdLabel'), d = $('v200DdDate');
        if (l) l.value = key;
        if (d) { try { d.focus(); d.showPicker && d.showPicker(); } catch (e) {} }
        msg('마감일을 고르고 [담기]를 눌러 주세요.');
      });
    });

    var all = $('v200DdIcsAll');
    if (all) all.addEventListener('click', function () {
      haptic('save');
      if (!ddayDoc.length) { msg('먼저 서류를 담아 주세요.', true); return; }
      icsDownloadAll(ddayDoc);
    });
    paint();
  }

  /* ── .ics (RFC 5545, 75옥타브 접기) ─────────────────────────────── */
  function icsEsc(s) {
    return String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  }
  function icsFold(line) {
    var chars = Array.from(String(line)), out = [], cur = '', bytes = 0, limit = 73;
    chars.forEach(function (ch) {
      var b = 0;
      try { b = new TextEncoder().encode(ch).length; } catch (e) { b = ch.length; }
      if (bytes + b > limit) { out.push(cur); cur = ' ' + ch; bytes = 1 + b; limit = 74; }
      else { cur += ch; bytes += b; }
    });
    out.push(cur);
    return out.join('\r\n');
  }
  function icsStamp() {
    var d = new Date();
    return d.getUTCFullYear() + pad2(d.getUTCMonth() + 1) + pad2(d.getUTCDate()) + 'T' + pad2(d.getUTCHours()) + pad2(d.getUTCMinutes()) + pad2(d.getUTCSeconds()) + 'Z';
  }
  function icsDateNext(dateStr) {
    var y = +dateStr.slice(0, 4), m = +dateStr.slice(5, 7), d = +dateStr.slice(8, 10);
    var nx = new Date(Date.UTC(y, m - 1, d + 1));
    return '' + nx.getUTCFullYear() + pad2(nx.getUTCMonth() + 1) + pad2(nx.getUTCDate());
  }
  function icsOne(o, stamp) {
    var start = o.date.replace(/-/g, '');
    var lines = [
      'BEGIN:VEVENT',
      'UID:sg5dday-' + start + '-' + Math.abs(hash(o.label)) + '@seogeumsa5-guide',
      'DTSTAMP:' + stamp,
      'DTSTART;VALUE=DATE:' + start,
      'DTEND;VALUE=DATE:' + icsDateNext(o.date),
      'SUMMARY:' + icsEsc('[서류] ' + o.label + ' 제출 마감'),
      'DESCRIPTION:' + icsEsc('서금사5구역 조합원 서류 제출 마감입니다. 날짜는 조합 공고·통지서로 다시 확인하세요.'),
      'CATEGORIES:' + icsEsc('서금사5구역 내 서류'),
      'TRANSP:OPAQUE',
      'URL:' + PAGE + '#v200DDay',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:' + icsEsc(o.label + ' 제출 마감 하루 전'),
      'TRIGGER:-P1D',
      'END:VALARM',
      'END:VEVENT'
    ];
    return lines.map(icsFold).join('\r\n');
  }
  function hash(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    return h;
  }
  function icsWrap(events, name) {
    var stamp = icsStamp();
    var head = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//seogeumsa5-guide//내 서류 D-Day//KO',
      'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:' + icsEsc(name), 'X-WR-TIMEZONE:Asia/Seoul'
    ];
    return head.map(icsFold).join('\r\n') + '\r\n' + events.map(function (e) { return icsOne(e, stamp); }).join('\r\n') + '\r\nEND:VCALENDAR\r\n';
  }
  function downloadIcs(name, text, items) {
    /* v361 — 전용 앱(APK)은 blob: 내려받기를 막는다. 앱 안에서는 달력 앱·구글 캘린더·문구 복사로 잇는다 */
    if (window.SG5CalApp && window.SG5CalApp.isApp()
      && window.SG5CalApp.open({ events: (items || []).map(function (o) {
        return { title: o.label + ' 제출 마감', date: o.date, desc: '서금사5구역 조합원 서류 제출 마감 · 날짜는 조합 공고·통지서로 다시 확인하세요.' };
      }) })) return;
    try {
      var blob = new Blob([text], { type: 'text/calendar;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = name; a.style.display = 'none';
      document.body.appendChild(a); a.click();
      setTimeout(function () { try { document.body.removeChild(a); } catch (e) {} URL.revokeObjectURL(url); }, 1200);
      toast('캘린더 파일(' + name + ')을 저장했습니다.');
    } catch (e) { toast('파일을 저장하지 못했습니다. 브라우저를 바꿔 보세요.', 'err'); }
  }
  function icsDownloadOne(o) { downloadIcs('서금사5-서류-' + o.label.replace(/[\\/:*?"<>|\s]+/g, '') + '-' + o.date + '.ics', icsWrap([o], '서금사5구역 내 서류'), [o]); }
  function icsDownloadAll(list) { downloadIcs('서금사5-내서류-DDay-' + compact() + '.ics', icsWrap(list, '서금사5구역 내 서류 D-Day'), list); }

  /* ═══════════════════════════════════════════════════════════════════════
     5) 스켈레톤 로딩 확장
     ═══════════════════════════════════════════════════════════════════════ */
  var SKEL = [
    { sel: '#scTl', cards: 2, kind: 'card' },
    { sel: '#scStats', cards: 1, kind: 'line' },
    { sel: '#rgAptRows', cards: 3, kind: 'row', table: true },
    { sel: '#bxRows', cards: 3, kind: 'row' },
    { sel: '#asilList', cards: 3, kind: 'row' },
    { sel: '#beList', cards: 2, kind: 'row' },
    { sel: '#dlFeed', cards: 2, kind: 'card' },
    { sel: '#newsPaperRoot', cards: 2, kind: 'card' },
    { sel: '#sg5RankList', cards: 3, kind: 'row' },
    { sel: '#phCards', cards: 2, kind: 'card' },
    { sel: '#faqList', cards: 2, kind: 'row' },
    { sel: '#cmtList', cards: 2, kind: 'card' }
  ];
  var skelGaveUp = {};
  function skelReal(host) {
    for (var i = 0; i < host.children.length; i++) {
      if (!host.children[i].hasAttribute || !host.children[i].hasAttribute('data-v200skel')) return true;
    }
    return false;
  }
  function skelInner(kind, cards) {
    var html = '';
    for (var i = 0; i < cards; i++) {
      if (kind === 'line') html += '<div class="v200-skel v200-skel-line w70"></div><div class="v200-skel v200-skel-line w45"></div>';
      else if (kind === 'row') html += '<div class="v200-skel" style="height:44px"></div>';
      else html += '<div class="v200-skel v200-skel-card"></div><div class="v200-skel v200-skel-line w70"></div><div class="v200-skel v200-skel-line w45"></div>';
    }
    return html;
  }
  function skeletonTick() {
    SKEL.forEach(function (d) {
      var host = document.querySelector(d.sel);
      if (!host) return;
      if (host.querySelector('[data-v200skel]')) {
        if (skelReal(host)) {
          var sk = host.querySelector('[data-v200skel]');
          if (sk && sk.parentNode) sk.parentNode.removeChild(sk);
        }
        return;
      }
      if (skelReal(host)) return;
      if (skelGaveUp[d.sel]) return;
      var wrap = document.createElement(d.table ? 'tr' : 'div');
      wrap.setAttribute('data-v200skel', '1');
      wrap.className = 'v200-skel-wrap';
      wrap.setAttribute('aria-hidden', 'true');
      if (d.table) {
        var td = document.createElement('td');
        td.colSpan = 6;
        td.innerHTML = skelInner(d.kind, d.cards);
        td.style.padding = '0';
        td.style.background = 'transparent';
        wrap.appendChild(td);
        wrap.style.display = 'table-row';
      } else {
        wrap.innerHTML = skelInner(d.kind, d.cards);
      }
      host.appendChild(wrap);
      setTimeout(function () {
        var sk0 = host.querySelector('[data-v200skel]');
        if (sk0 && sk0.parentNode) sk0.parentNode.removeChild(sk0);
        skelGaveUp[d.sel] = 1;
      }, 3800);
      if (window.MutationObserver) {
        try {
          var mo = new MutationObserver(function () {
            if (!skelReal(host)) return;
            var sk2 = host.querySelector('[data-v200skel]');
            if (sk2 && sk2.parentNode) sk2.parentNode.removeChild(sk2);
            mo.disconnect();
          });
          mo.observe(host, { childList: true });
        } catch (e) {}
      }
    });
  }
  function skeletonInit() {
    setTimeout(skeletonTick, 260);
    [900, 2000, 3600, 6000, 9000].forEach(function (ms) { setTimeout(skeletonTick, ms); });
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.rv-subtab,[data-nav-action],[data-tab]')) setTimeout(skeletonTick, 60);
    }, true);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     6) 햅틱 확장 — 주요 터치 인터랙션 공통
     ═══════════════════════════════════════════════════════════════════════ */
  var HAPTIC_SEL = [
    ['.rv-tab,[data-nav-action]', 'tab'],
    ['.rv-subtab,.v198-seg>button,.sc-seg button,.sc-view button,.type-tab,.v4-mode-tab,[data-set-fs],.v185-opt,[data-fs]', 6],
    ['.share-btn,.kk-btn,[data-cal-ics],[data-cal-all],.v199-star,.dl-seg button,.sg5-rank-item', 'tab'],
    ['.v200-hub-chip,.v200-seg>button,.v200-dd-ics', 'tab']
  ];
  function hapticInit() {
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      for (var i = 0; i < HAPTIC_SEL.length; i++) {
        if (t.closest(HAPTIC_SEL[i][0])) { haptic(HAPTIC_SEL[i][1]); return; }
      }
      if (t.closest('.v200-btn.pri,#v200DdAdd,#v200DdIcsAll')) haptic('calc');
    }, true);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     7) 스마트 섹션 점프 — 숨은 탭·세부탭·접힘·모달까지
     ═══════════════════════════════════════════════════════════════════════ */
  function revealDeep(el) {
    if (!el) return;
    var n = el, guard = 0;
    var opens = [];
    while (n && n.nodeType === 1 && n !== document.body && guard++ < 40) {
      if (n.tagName === 'DETAILS' && !n.open) opens.push(n);
      if (n.classList && (n.classList.contains('sg5v-modal') || n.classList.contains('rv-sheet')) && !n.classList.contains('is-open') && !n.hidden) {
        /* 모달은 열려 있는 상태에서만 대상이 있다 — 닫힌 모달 안의 요소는 열지 않는다 */
      }
      n = n.parentElement;
    }
    opens.forEach(function (d) { try { d.open = true; } catch (e) {} });
  }
  function focusRing(el) {
    if (!el) return;
    el.classList.remove('v200-focus');
    /* 리플로우로 애니메이션을 다시 시작 */
    void el.offsetWidth;
    el.classList.add('v200-focus');
    setTimeout(function () { el.classList.remove('v200-focus'); }, 2400);
  }
  /* 스티키 헤더 + (고정된) 세부 탭 바까지 비켜 세우는 오프셋 */
  function jumpOffset(el) {
    /* 숨은 화면의 세부 탭 바는 offsetHeight가 0이라, 화면 종류와 글자 크기로 안전한 값을 잡는다.
       biz·market·lounge는 상단에 고정(sticky top 89px) 세부 탭 바가 있어 헤더와 겹친다. */
    var pane = el && el.closest ? el.closest('.rv-pane') : null;
    var hasSub = pane ? !!pane.querySelector('.rv-subtabs') : !!document.querySelector('.rv-pane.is-active .rv-subtabs');
    var cls = document.documentElement.classList;
    var xl = cls.contains('fs-xlarge'), lg = cls.contains('fs-large');
    if (hasSub) return xl ? 182 : (lg ? 168 : 152);
    return xl ? 116 : 100;
  }
  function afterJump(id) {
    var el = $(id);
    if (!el) return;
    revealDeep(el);
    focusRing(el);
    try { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); } catch (e) {}
    var want = parseFloat(el.style.scrollMarginTop) || jumpOffset(el);
    /* 늦게 커지는 영역(지도·그래프)까지 감안해 두 번 더 위치를 맞춘다 */
    [180, 520].forEach(function (ms) {
      setTimeout(function () {
        if (!document.documentElement.contains(el)) return;
        var off = el.getBoundingClientRect().top - want;
        if (Math.abs(off) > 12 && (!window.__sg5UserScrollAt || Date.now() - window.__sg5UserScrollAt > 600)) {
          try { window.scrollBy({ top: off, behavior: 'auto' }); } catch (e) { window.scrollBy(0, off); }
        }
      }, ms);
    });
  }
  function smartJumpInit() {
    if (typeof window.sg5JumpTo === 'function' && !window.sg5JumpTo.__v200) {
      var orig = window.sg5JumpTo;
      var wrapped = function (id, opts) {
        var el = $(id);
        if (el) { try { el.style.scrollMarginTop = jumpOffset(el) + 'px'; } catch (e) {} }
        revealDeep(el);
        var r = orig.apply(this, arguments);
        try { afterJump(id); } catch (e) {}
        return r;
      };
      wrapped.__v200 = 1;
      window.sg5JumpTo = wrapped;
      window.rvJumpTo = wrapped;
    }
    /* 해시로 들어온 새 섹션도 열리도록 */
    window.addEventListener('hashchange', function () {
      var id = (location.hash || '').replace('#', '');
      if (id && $(id)) setTimeout(function () { afterJump(id); }, 120);
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     8) 첫 방문 1분 브리핑 온보딩
     ═══════════════════════════════════════════════════════════════════════ */
  var BRIEF_KEY = 'sg5_brief_intro_v1';
  function briefRows() {
    return [
      { ic: 'i-pin', t: '입지 · 교통', d: '부산 금정구 서동 557-16번지 일원 · 4호선 <em>서동역 도보 7분</em> (가까운 경계 400m·평지)' },
      { ic: 'i-buildings', t: '규모 · 시공', d: '<em>3,802세대</em>(임대 386 포함) · 28개동 · 최고 49층 · 포스코이앤씨·GS건설' },
      { ic: 'i-crane', t: '지금 단계', d: '2024.07.29 사업시행인가(8단계 중 4단계) · 지금은 <em>사업시행계획 변경인가 진행 중</em>' },
      { ic: 'i-calc', t: '내 돈', d: '84타입 추정 분양가 <em>6억 2,778만 원</em> · 권리가액을 넣으면 예상 분담금·안전마진' },
      { ic: 'i-check-circle', t: '확인할 것', d: '주요 일정(.ics 저장) · 고시·자료실 · <em>내 서류 D-Day</em>' }
    ];
  }
  function openBriefIntro(force) {
    haptic('tab');
    var rows = briefRows();
    var html = '<div class="v200-bf-hero" style="position:relative">'
      + '<button type="button" class="x" data-v200close aria-label="닫기">✕</button>'
      + '<span class="v200-bf-k">' + ico('i-sparkle', 14) + ' 처음 오신 분 · 1분 브리핑</span>'
      + '<h2>서금사5구역, 1분이면 충분합니다</h2>'
      + '<p>처음 보는 분께 필요한 핵심만 담았습니다. 수치는 공개 자료 기준입니다.</p>'
      + '<div class="v200-bf-kpis">'
      + '<div class="v200-bf-kpi"><span>총 세대수</span><b>3,802<em>세대</em></b></div>'
      + '<div class="v200-bf-kpi"><span>사업 단계</span><b>4/8<em>인가</em></b></div>'
      + '<div class="v200-bf-kpi"><span>최고 층수</span><b>49<em>층</em></b></div>'
      + '</div></div>'
      + '<div class="v200-bf-body">' + rows.map(function (r) {
        return '<div class="v200-bf-row"><span class="v200-bf-ic">' + ico(r.ic, 15) + '</span>'
          + '<div class="v200-bf-t"><b>' + esc(r.t) + '</b><span>' + r.d + '</span></div></div>';
      }).join('') + '</div>'
      + '<div class="v200-bf-acts">'
      + '<button type="button" class="v200-btn ghost" id="v200BfHub">내 상황 고르기</button>'
      + '<button type="button" class="v200-btn pri" id="v200BfFull">전체 브리핑 보기</button>'
      + '</div>'
      + '<p class="v200-bf-foot">공개 자료로 만든 안내이며 조합의 공식 입장이 아닙니다. 언제든 설정에서 다시 볼 수 있습니다.</p>';
    var d = modal('v200BriefModal', html, 'v200-brief');
    var full = $('v200BfFull'), hub = $('v200BfHub');
    if (full) full.addEventListener('click', function () {
      haptic('tab'); closeModal('v200BriefModal'); markBriefSeen();
      if (typeof window.sg5OpenBrief === 'function') window.sg5OpenBrief();
    });
    if (hub) hub.addEventListener('click', function () {
      haptic('tab'); closeModal('v200BriefModal'); markBriefSeen();
      window.v200ShowHub('buy');
    });
    d.addEventListener('click', function (e) {
      if (e.target === d || (e.target.closest && e.target.closest('[data-v200close]'))) markBriefSeen();
    });
    if (force) markBriefSeen();
    return d;
  }
  function markBriefSeen() { LSset(BRIEF_KEY, '1'); }
  window.v200OpenBriefIntro = function () { openBriefIntro(true); };

  function briefIntroInit() {
    if (LSget(BRIEF_KEY, '') === '1') return;
    /* v302 — 읽던 화면을 자동으로 덮지 않는다.
       · 맨 위에서 6초 이상 아무 조작 없이 머문 경우에만 한 번 띄운다.
       · 스크롤을 내렸거나 최근 3초 안에 만졌으면 이번 방문에서는 띄우지 않는다
         (브리핑은 설정·알림에서 언제든 다시 열 수 있다). */
    var lastAct = Date.now();
    ['touchstart', 'pointerdown', 'keydown', 'wheel'].forEach(function (ev) {
      document.addEventListener(ev, function () { lastAct = Date.now(); }, { passive: true, capture: true });
    });
    var tries = 0;
    function attempt() {
      tries++;
      var onb = $('v185Onb');
      var onbVisible = onb && !onb.hidden && onb.getClientRects().length > 0;
      if (onbVisible && tries < 6) { setTimeout(attempt, 1200); return; }
      if ($('v200BriefModal') && $('v200BriefModal').classList.contains('is-open')) return;
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (y > 24) return;                                   /* 읽던 위치를 덮지 않는다 */
      if (document.querySelector('.sg5-auth-backdrop.is-open, .arc-modal-backdrop.open')) return;
      if (Date.now() - lastAct < 3000) {                    /* 조작 중이면 조금 뒤 한 번만 */
        if (tries < 8) { setTimeout(attempt, 5000); return; }
        return;
      }
      openBriefIntro(false);
    }
    setTimeout(attempt, 6000);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     9) 새 버전 배너 + 오프라인 안심 배지
     ═══════════════════════════════════════════════════════════════════════ */
  var VER_DISMISS_KEY = 'sg5_ver_dismiss_v1';
  function sysStack() {
    var s = $('v200Sys');
    if (!s) {
      s = document.createElement('div');
      s.id = 'v200Sys';
      s.className = 'v200-sys';
      document.body.appendChild(s);
    }
    return s;
  }
  function showVerBanner(ver) {
    if (!ver || ver === V) return;
    if (LSget(VER_DISMISS_KEY, '') === ver) return;
    var stack = sysStack();
    var el = $('v200VerBanner');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v200VerBanner';
      el.className = 'v200-ver';
      el.setAttribute('role', 'status');
      stack.appendChild(el);
    }
    el.innerHTML = ico('i-refresh', 16) + '<span>새 버전 ' + esc(ver) + '이 준비됐어요<em>새로고침하면 최신 내용으로 열립니다</em></span>'
      + '<button type="button" id="v200VerGo">새로고침</button>'
      + '<button type="button" id="v200VerX" aria-label="나중에" style="background:transparent;color:#cfe6ff;min-width:26px;padding:0 6px">✕</button>';
    var g = $('v200VerGo'), x = $('v200VerX');
    if (g) g.addEventListener('click', function () {
      haptic('save');
      LSset(VER_DISMISS_KEY, ver);
      if (typeof window.rvRefreshPage === 'function') window.rvRefreshPage();
      else location.reload();
    });
    if (x) x.addEventListener('click', function () {
      haptic(6);
      LSset(VER_DISMISS_KEY, ver);
      el.remove();
    });
  }
  function checkVer() {
    if (!navigator.onLine) return;
    try {
      fetch('sw.js', { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
        var m = String(t).match(/CACHE_NAME\s*=\s*['"]([^'"]+)['"]/);
        if (!m) return;
        var ver = m[1].replace(/^sg5-pwa-/, '');
        showVerBanner(ver);
      })['catch'](function () {});
    } catch (e) {}
  }
  function setOffline(on) {
    var stack = sysStack();
    var el = $('v200Offline');
    if (!on) {
      if (el) el.remove();
      return;
    }
    if (!el) {
      el = document.createElement('div');
      el.id = 'v200Offline';
      el.className = 'v200-off';
      el.setAttribute('role', 'status');
      el.innerHTML = '<i aria-hidden="true"></i>오프라인 안심 모드 · 저장된 안내·계산기 사용 가능';
      stack.appendChild(el);
    }
  }
  function sysBannerInit() {
    setOffline(!navigator.onLine);
    window.addEventListener('offline', function () { haptic('warn'); setOffline(true); });
    window.addEventListener('online', function () { haptic('tab'); setOffline(false); toast('다시 연결됐어요. 최신 내용을 불러옵니다.'); checkVer(); });
    setTimeout(checkVer, 2600);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') setTimeout(checkVer, 800);
    });
    if ('serviceWorker' in navigator) {
      var hadController = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (hadController) setTimeout(function () { fetch('sw.js', { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) {
          var m = String(t).match(/CACHE_NAME\s*=\s*['"]([^'"]+)['"]/);
          if (m) showVerBanner(m[1].replace(/^sg5-pwa-/, ''));
        })['catch'](function () {}); }, 400);
      });
      try {
        navigator.serviceWorker.getRegistration().then(function (reg) { if (reg) reg.update()['catch'](function () {}); })['catch'](function () {});
      } catch (e) {}
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     설정 화면 연결 — 1분 브리핑 다시 보기 · 새 소식 알림
     ═══════════════════════════════════════════════════════════════════════ */
  function settingsHook() {
    var box = $('sg5SetMyBoxRow');
    if (box && box.parentNode && !$('v200SetBriefRow')) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'sg5-set-row'; b.id = 'v200SetBriefRow';
      b.innerHTML = '<svg class="sg5-set-ic"><use href="#i-sparkle"></use></svg><span class="sg5-set-row-t">1분 브리핑 · 처음 안내 다시 보기</span><span class="sg5-set-chev">›</span>';
      b.addEventListener('click', function () {
        if (typeof window.sg5CloseSettings === 'function') window.sg5CloseSettings();
        setTimeout(function () { openBriefIntro(true); }, 180);
      });
      box.parentNode.insertBefore(b, box.nextSibling);
    }
    var push = $('sg5SetPushTestRow');
    if (push && push.parentNode && !$('v200SetNotiRow')) {
      var n = document.createElement('button');
      n.type = 'button'; n.className = 'sg5-set-row'; n.id = 'v200SetNotiRow';
      n.innerHTML = '<svg class="sg5-set-ic"><use href="#i-bell"></use></svg><span class="sg5-set-row-t">새 소식 감지 · 브라우저 알림<span class="sg5-set-sub">접속 중 새 고시·뉴스·실거래를 알려 드립니다 (서버 푸시 아님)</span></span><span class="sg5-set-chev">›</span>';
      n.addEventListener('click', function () {
        if (typeof window.sg5CloseSettings === 'function') window.sg5CloseSettings();
        setTimeout(openNoti, 120);
      });
      push.parentNode.insertBefore(n, push.nextSibling);
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     boot
     ═══════════════════════════════════════════════════════════════════════ */
  function boot() {
    try { injectCss(); } catch (e) {}
    try { buildHub(); } catch (e) {}
    try { buildLease(); } catch (e) {}
    try { buildJoint(); } catch (e) {}
    try { buildDDay(); } catch (e) {}
    try { settingsHook(); } catch (e) {}
    try { skeletonTick(); } catch (e) {}
  }
  function bootOnce() {
    try {
      /* 기존 고정 배지(3)는 실제 감지 결과로만 표시한다 */
      var bb = $('sg5BellBadge');
      setTimeout(function () { if (bb && !newState.total) bb.hidden = true; }, 2600);
    } catch (e) {}
    try { hapticInit(); } catch (e) {}
    try { smartJumpInit(); } catch (e) {}
    try { sysBannerInit(); } catch (e) {}
    try { skeletonInit(); } catch (e) {}
    try { briefIntroInit(); } catch (e) {}
    /* 새 소식은 뉴스·실거래가 그려진 뒤에 비교한다 (처음 두 번은 기준 저장만) */
    setTimeout(function () { try { feedDetect(true); } catch (e) {} }, 3200);
    setTimeout(function () { try { feedDetect(false); } catch (e) {} }, 7200);
    setTimeout(function () { try { feedDetect(false); } catch (e) {} }, 12000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 220); setTimeout(bootOnce, 700); });
  } else {
    setTimeout(boot, 220);
    setTimeout(bootOnce, 700);
  }
  [900, 2000, 3800, 6000].forEach(function (ms) { setTimeout(boot, ms); });

  window.SG5V200 = {
    version: V,
    hub: function (k) { window.v200ShowHub(k); },
    notify: openNoti,
    brief: function () { openBriefIntro(true); },
    detect: function () { feedDetect(false); }
  };
})();
