/* ═══════════════════════════════════════════════════════════════════════════
   v254 · R5 2차 — 이사 역산 · 명도 기록 · 일정 구독 · 5개 조건 · 차트 접근성
   ───────────────────────────────────────────────────────────────────────────
   ① 이사일 역산 플래너   #sg5MoveCountdown  (#sg5LeaseTimeline 바로 앞)
   ② 명도 협의 기록       #sg5LeaseLog       (#sg5LeaseTimeline 바로 뒤)
   ③ 일정 구독(고정 주소)  feeds/sg5-schedule.ics + #scheduleCal·설정·#v200DDay 링크
   ⑥ 왜 우리 구역은 오래 걸리나 5개 조건  #sg5SiteConditions (#sg5DelayMap 바로 뒤)
   ⑩ 차트 읽어 주기(role=img·aria-label) + 플롯 전체 스크럽 + 큰손 모드 축 12px
   ───────────────────────────────────────────────────────────────────────────
   · 새 api/*.js 없음 (Vercel 함수 12개 제한) · 구독은 정적 .ics 파일
   · 저장하는 값은 이 기기 localStorage에만 · v253 6단 차트 규격(sg5c-*) 그대로 사용
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v254) return;
  window.__sg5v254 = 1;

  var V = 'v254';
  var D = document;
  /* v484 — 일정 구독 주소도 지금 접속한 살아 있는 주소를 따른다(GitHub Pages 하위 경로·Vercel 루트 모두) */
  var LIVE_BASE = (typeof window.sg5LiveBase === 'function') ? window.sg5LiveBase() : 'https://kikikikida-source.github.io/seogeumsa5-guide/';
  var FEED_URL = LIVE_BASE + 'feeds/sg5-schedule.ics';
  var FEED_WEB = FEED_URL.replace(/^https?:\/\//, 'webcal://');
  var PAGE = LIVE_BASE;
  var WEEK = ['일', '월', '화', '수', '목', '금', '토'];

  /* ── 도구 ─────────────────────────────────────────────────────────────── */
  function $(id) { return D.getElementById(id); }
  function mk(tag, cls) { var el = D.createElement(tag); if (cls) el.className = cls; return el; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ico(id, px) {
    var sz = px || 15;
    return '<svg class="ic" aria-hidden="true" focusable="false" style="width:' + sz + 'px;height:' + sz + 'px"><use href="#' + id + '"></use></svg>';
  }
  function n0(n) { return (Math.round(Number(n) || 0)).toLocaleString(); }
  function man(n) { return (Math.round((Number(n) || 0) / 10000)).toLocaleString(); }
  function eok(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    var e = Math.floor(n / 100000000), m = Math.round((n % 100000000) / 10000);
    if (e && m) return e + '억 ' + m.toLocaleString() + '만';
    if (e) return e + '억';
    return m.toLocaleString() + '만';
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function haptic(ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 5); } catch (e) {} }

  function toast(msg) {
    var el = $('sg5V254Toast');
    if (!el) {
      el = mk('div', 'sg5a-toast');
      el.id = 'sg5V254Toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      D.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(window.__sg5v254Tt);
    window.__sg5v254Tt = setTimeout(function () { el.classList.remove('is-on'); }, 2600);
  }

  function copyText(text) {
    function legacy() {
      try {
        var ta = D.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed'; ta.style.opacity = '0';
        D.body.appendChild(ta); ta.select();
        var ok = D.execCommand('copy');
        D.body.removeChild(ta);
        return ok;
      } catch (e) { return false; }
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        var p = navigator.clipboard.writeText(text);
        if (p && p.then) p.then(null, legacy);
        return true;
      }
    } catch (e) {}
    return legacy();
  }

  /* ── 날짜 ─────────────────────────────────────────────────────────────── */
  function isYmd(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')); }
  function parseYmd(s) {
    if (!isYmd(s)) return null;
    var p = s.split('-');
    var t = new Date(+p[0], +p[1] - 1, +p[2]);
    return isNaN(t.getTime()) ? null : t;
  }
  function fmtYmd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function todayYmd() { return fmtYmd(new Date()); }
  function addDaysYmd(s, n) {
    var t = parseYmd(s); if (!t) return '';
    t.setDate(t.getDate() + n);
    return fmtYmd(t);
  }
  function addMonthsYmd(s, n) {
    var t = parseYmd(s); if (!t) return '';
    var y = t.getFullYear(), m = t.getMonth() + n;
    var base = new Date(y, m, 1);
    var last = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
    base.setDate(Math.min(t.getDate(), last));
    return fmtYmd(base);
  }
  function korDate(s) {
    var t = parseYmd(s); if (!t) return '—';
    return t.getFullYear() + '. ' + (t.getMonth() + 1) + '. ' + t.getDate() + '. (' + WEEK[t.getDay()] + ')';
  }
  function dayDiff(s) {
    var t = parseYmd(s); if (!t) return 0;
    var n = new Date(); n.setHours(0, 0, 0, 0); t.setHours(0, 0, 0, 0);
    return Math.round((t.getTime() - n.getTime()) / 86400000);
  }
  function ddayText(n) { return n > 0 ? 'D-' + n : (n === 0 ? 'D-DAY' : 'D+' + Math.abs(n)); }

  function lsJson(k, dflt) {
    try { var v = localStorage.getItem(k); return v ? (JSON.parse(v) || dflt) : dflt; } catch (e) { return dflt; }
  }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }

  function jump(id) {
    if (typeof window.sg5JumpTo === 'function') { window.sg5JumpTo(id, { flash: true, exitSearch: true }); return; }
    var el = $(id);
    if (el) { try { el.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) { el.scrollIntoView(); } }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     0. 스타일
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* 공통 */
    '.sg5a-toast{position:fixed;left:50%;bottom:86px;transform:translate(-50%,14px);z-index:9800;max-width:88vw;padding:10px 15px;border-radius:14px;background:rgba(20,30,48,.94);color:#fff;font-size:.76rem;font-weight:800;letter-spacing:-.02em;line-height:1.45;text-align:center;opacity:0;pointer-events:none;transition:opacity .2s ease,transform .2s ease;word-break:keep-all}',
    '.sg5a-toast.is-on{opacity:1;transform:translate(-50%,0)}',
    '.sg5n-card{position:relative;margin:10px 0 0;padding:14px 13px 12px;border:1px solid var(--v5-line,rgba(15,23,42,.1));border-radius:18px;background:var(--v5-bg,#fff)}',

    /* ① 이사 역산 */
    '.sg5mc-in{display:grid;grid-template-columns:1fr;gap:8px;margin-top:10px}',
    '.sg5mc-f{display:flex;flex-direction:column;gap:3px}',
    '.sg5mc-f>label{font-size:.58rem;font-weight:800;color:var(--v5-sub,#54657c);letter-spacing:-.01em}',
    '.sg5mc-f input[type=date]{width:100%;min-height:44px;padding:0 11px;border:1px solid var(--v5-line,rgba(15,23,42,.14));border-radius:12px;background:var(--v5-soft,#f6f9fd);color:var(--v5-ink,#0f172a);font-family:inherit;font-size:.86rem;font-weight:800;letter-spacing:-.02em}',
    '.sg5mc-seg{display:flex;gap:4px;padding:3px;border-radius:12px;background:var(--v5-soft,#f6f9fd);border:1px solid var(--v5-line,rgba(15,23,42,.1))}',
    '.sg5mc-seg>button{flex:1 1 0;min-height:38px;border:0;border-radius:9px;background:none;color:var(--v5-sub,#54657c);font-family:inherit;font-size:.74rem;font-weight:900;letter-spacing:-.02em;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.sg5mc-seg>button.on{background:var(--v5-bg,#fff);color:var(--v5-brand,#1688F0);box-shadow:0 1px 3px rgba(15,23,42,.12)}',
    '.sg5mc-rows{display:flex;flex-direction:column;margin-top:11px}',
    '.sg5mc-r{display:grid;grid-template-columns:1fr auto;gap:1px 8px;padding:9px 2px;border-top:1px solid var(--v5-line,rgba(15,23,42,.09))}',
    '.sg5mc-r:first-child{border-top:0}',
    '.sg5mc-r.is-none{opacity:.5}',
    '.sg5mc-r-h{display:flex;align-items:center;gap:5px;flex-wrap:wrap}',
    '.sg5mc-r-t{font-size:.76rem;font-weight:900;letter-spacing:-.03em;color:var(--v5-ink,#0f172a)}',
    '.sg5mc-bd{display:inline-flex;align-items:center;font-size:.5rem;font-weight:900;letter-spacing:-.01em;border-radius:999px;padding:2px 6px;border:1px solid transparent;white-space:nowrap}',
    '.sg5mc-bd.legal{color:#B3261E;background:rgba(179,38,30,.09);border-color:rgba(179,38,30,.2)}',
    '.sg5mc-bd.rec{color:#1266c4;background:rgba(22,136,240,.09);border-color:rgba(22,136,240,.18)}',
    '.sg5mc-bd.asm{color:#8A5A00;background:rgba(192,135,26,.12);border-color:rgba(192,135,26,.24)}',
    'html[data-theme="dark"] .sg5mc-bd.legal{color:#FFB4AB;background:rgba(255,140,130,.12);border-color:rgba(255,140,130,.26)}',
    'html[data-theme="dark"] .sg5mc-bd.rec{color:#9CCCFF;background:rgba(95,176,255,.12);border-color:rgba(95,176,255,.24)}',
    'html[data-theme="dark"] .sg5mc-bd.asm{color:#F3CC7E;background:rgba(243,204,126,.12);border-color:rgba(243,204,126,.26)}',
    '.sg5mc-r-d{grid-column:2;grid-row:1 / span 2;align-self:center;font-size:.86rem;font-weight:900;letter-spacing:-.04em;font-variant-numeric:tabular-nums;color:var(--v5-brand,#1688F0);white-space:nowrap}',
    '.sg5mc-r-s{font-size:.6rem;font-weight:700;line-height:1.5;color:var(--v5-sub,#54657c);letter-spacing:-.02em;word-break:keep-all}',
    '.sg5mc-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:11px}',
    '.sg5mc-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:42px;padding:0 13px;border-radius:12px;border:1px solid rgba(22,136,240,.24);background:rgba(22,136,240,.1);color:#1266c4;font-family:inherit;font-size:.72rem;font-weight:900;letter-spacing:-.02em;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.sg5mc-btn:active{transform:scale(.98)}',
    '.sg5mc-btn.ghost{border-color:var(--v5-line,rgba(15,23,42,.12));background:var(--v5-soft,#f6f9fd);color:var(--v5-ink,#0f172a)}',
    'html[data-theme="dark"] .sg5mc-btn{color:#BFE0FF;background:rgba(95,176,255,.12);border-color:rgba(95,176,255,.24)}',
    'html[data-theme="dark"] .sg5mc-btn.ghost{color:#E8EEF7;background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.12)}',

    /* ② 명도 기록 */
    '.sg5ll-form{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:9px}',
    '.sg5ll-form .full{grid-column:1 / -1}',
    '.sg5ll-f{display:flex;flex-direction:column;gap:3px}',
    '.sg5ll-f>label{font-size:.56rem;font-weight:800;color:var(--v5-sub,#54657c);letter-spacing:-.01em}',
    '.sg5ll-f input,.sg5ll-f textarea{width:100%;min-height:44px;padding:9px 10px;border:1px solid var(--v5-line,rgba(15,23,42,.14));border-radius:12px;background:var(--v5-soft,#f6f9fd);color:var(--v5-ink,#0f172a);font-family:inherit;font-size:.8rem;font-weight:700;letter-spacing:-.02em;line-height:1.45}',
    '.sg5ll-f textarea{min-height:64px;resize:vertical}',
    '.sg5ll-seg{display:flex;gap:4px;padding:3px;border-radius:12px;background:var(--v5-soft,#f6f9fd);border:1px solid var(--v5-line,rgba(15,23,42,.1))}',
    '.sg5ll-seg>button{flex:1 1 0;min-height:36px;border:0;border-radius:9px;background:none;color:var(--v5-sub,#54657c);font-family:inherit;font-size:.7rem;font-weight:900;letter-spacing:-.02em;cursor:pointer}',
    '.sg5ll-seg>button.on{background:var(--v5-bg,#fff);color:var(--v5-brand,#1688F0);box-shadow:0 1px 3px rgba(15,23,42,.12)}',
    '.sg5ll-sum{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;margin:10px 0 0;padding:9px 11px;border-radius:12px;background:var(--v5-soft,#f6f9fd);border:1px solid var(--v5-line,rgba(15,23,42,.1))}',
    '.sg5ll-sum span{font-size:.58rem;font-weight:800;color:var(--v5-sub,#54657c)}',
    '.sg5ll-sum b{font-size:.94rem;font-weight:900;letter-spacing:-.04em;color:var(--v5-ink,#0f172a);font-variant-numeric:tabular-nums}',
    '.sg5ll-sum em{font-style:normal;font-size:.56rem;font-weight:800;color:var(--v5-sub,#54657c);margin-left:auto}',
    '.sg5ll-list{display:flex;flex-direction:column;margin-top:8px}',
    '.sg5ll-it{display:grid;grid-template-columns:1fr auto;gap:2px 8px;padding:9px 2px;border-top:1px solid var(--v5-line,rgba(15,23,42,.09))}',
    '.sg5ll-it:first-child{border-top:0}',
    '.sg5ll-h{grid-column:1;grid-row:1;display:flex;align-items:center;gap:5px;flex-wrap:wrap}',
    '.sg5ll-d{font-size:.66rem;font-weight:900;color:var(--v5-ink,#0f172a);letter-spacing:-.02em;font-variant-numeric:tabular-nums}',
    '.sg5ll-m{font-size:.52rem;font-weight:900;border-radius:999px;padding:2px 6px;background:var(--v5-soft,#f6f9fd);color:var(--v5-sub,#54657c);border:1px solid var(--v5-line,rgba(15,23,42,.1))}',
    '.sg5ll-money{grid-column:2;grid-row:2;justify-self:end;align-self:start;font-size:.7rem;font-weight:900;color:var(--v5-brand,#1688F0);letter-spacing:-.03em;white-space:nowrap;font-variant-numeric:tabular-nums}',
    '.sg5ll-tx{grid-column:1;grid-row:2;font-size:.64rem;font-weight:700;line-height:1.5;color:var(--v5-sub,#54657c);letter-spacing:-.02em;word-break:keep-all;white-space:pre-wrap}',
    '.sg5ll-x{grid-column:2;grid-row:1;justify-self:end;min-width:30px;min-height:26px;border:0;border-radius:8px;background:none;color:var(--v5-sub,#54657c);font-family:inherit;font-size:.74rem;font-weight:900;cursor:pointer}',
    '.sg5ll-empty{padding:14px 0;text-align:center;font-size:.68rem;font-weight:700;color:var(--v5-sub,#54657c);line-height:1.6}',
    '.sg5ll-note{margin:9px 0 0;font-size:.55rem;font-weight:700;line-height:1.55;color:var(--v5-sub,#54657c);word-break:keep-all}',
    '.sg5ll-copy{display:flex;flex-direction:column;gap:6px;margin-top:10px}',
    '.sg5ll-ctxt{margin:0;padding:9px 10px;border-radius:12px;background:var(--v5-soft,#f6f9fd);border:1px solid var(--v5-line,rgba(15,23,42,.1));font-size:.6rem;font-weight:700;line-height:1.6;color:var(--v5-sub,#54657c);white-space:pre-wrap;word-break:keep-all;max-height:112px;overflow:auto}',
    '.sg5ll-badge{display:inline-flex;align-items:center;gap:4px;font-size:.5rem;font-weight:900;letter-spacing:-.01em;border-radius:999px;padding:2px 7px;color:#B3261E;background:rgba(179,38,30,.09);border:1px solid rgba(179,38,30,.2)}',
    'html[data-theme="dark"] .sg5ll-badge{color:#FFB4AB;background:rgba(255,140,130,.12);border-color:rgba(255,140,130,.26)}',

    /* ⑥ 5개 조건 */
    '.sg5sc-rows{display:flex;flex-direction:column;margin-top:11px}',
    '.sg5sc-r{padding:10px 0 11px;border-top:1px solid var(--v5-line,rgba(15,23,42,.09))}',
    '.sg5sc-r:first-child{border-top:0;padding-top:2px}',
    '.sg5sc-h{display:flex;align-items:baseline;gap:6px}',
    '.sg5sc-h b{font-size:.76rem;font-weight:900;letter-spacing:-.03em;color:var(--v5-ink,#0f172a)}',
    '.sg5sc-h em{font-style:normal;margin-left:auto;font-size:.92rem;font-weight:900;letter-spacing:-.04em;color:var(--v5-brand,#1688F0);font-variant-numeric:tabular-nums;white-space:nowrap}',
    '.sg5sc-bar{position:relative;height:9px;margin:7px 0 6px;border-radius:5px;background:rgba(127,146,168,.16);overflow:visible}',
    '.sg5sc-bar>i{position:absolute;left:0;top:0;height:100%;border-radius:5px;background:linear-gradient(90deg,rgba(22,136,240,.55),var(--v5-brand,#1688F0))}',
    '.sg5sc-bar>i.warn{background:linear-gradient(90deg,rgba(192,135,26,.5),#C0871A)}',
    '.sg5sc-bar>u{position:absolute;top:-5px;width:2px;height:19px;border-radius:1px;background:var(--v5-ink,#0f172a);opacity:.5;box-shadow:0 0 0 1.5px rgba(255,255,255,.85)}',
    '.sg5sc-bar>u::after{content:"";position:absolute;left:-2px;top:-4px;width:6px;height:6px;border-radius:50%;background:var(--v5-ink,#0f172a);opacity:.6}',
    '.sg5sc-n{margin:0;font-size:.58rem;font-weight:700;line-height:1.55;color:var(--v5-sub,#54657c);letter-spacing:-.02em;word-break:keep-all}',
    '.sg5sc-n b{color:var(--v5-ink,#0f172a);font-weight:900}',
    '.sg5sc-flag{display:inline-flex;align-items:center;font-size:.5rem;font-weight:900;border-radius:999px;padding:1px 6px;margin-left:4px;color:#8A5A00;background:rgba(192,135,26,.12);border:1px solid rgba(192,135,26,.24);white-space:nowrap}',
    'html[data-theme="dark"] .sg5sc-flag{color:#F3CC7E;background:rgba(243,204,126,.12);border-color:rgba(243,204,126,.26)}',
    '.sg5sc-leg{display:flex;flex-wrap:wrap;gap:4px 10px;margin-top:9px;font-size:.54rem;font-weight:800;color:var(--v5-sub,#54657c)}',
    '.sg5sc-leg span{display:inline-flex;align-items:center;gap:4px}',
    '.sg5sc-leg i{width:9px;height:3px;border-radius:2px;background:var(--v5-brand,#1688F0);display:inline-block}',
    '.sg5sc-leg i.l{width:2px;height:9px;background:var(--v5-sub,#54657c)}',
    '.sg5sc-two{margin-top:2px}',
    '.sg5sc-two .sg5sc-bar{margin-top:5px}',
    '.sg5lm-link,.sg5sc-link{display:flex;align-items:center;justify-content:center;gap:5px;width:100%;min-height:42px;margin-top:8px;border-radius:12px;border:1px solid var(--v5-line,rgba(15,23,42,.12));background:var(--v5-soft,#f6f9fd);color:var(--v5-brand,#1688F0);font-family:inherit;font-size:.7rem;font-weight:900;letter-spacing:-.02em;cursor:pointer}',
    'html[data-theme="dark"] .sg5lm-link,html[data-theme="dark"] .sg5sc-link{background:#1D2A3B;border-color:#2E4159;color:#9CC8FF}',

    /* ③ 일정 구독 */
    '.sg5fd-row{display:flex;align-items:center;gap:8px;margin:10px 0 0;padding:9px 11px;border-radius:14px;border:1px solid rgba(22,136,240,.18);background:rgba(22,136,240,.07)}',
    '.sg5fd-row p{margin:0;flex:1 1 auto;font-size:.58rem;font-weight:700;line-height:1.5;color:var(--v5-sub,#54657c);letter-spacing:-.02em;word-break:keep-all}',
    '.sg5fd-row p b{color:var(--v5-ink,#0f172a);font-weight:900}',
    '.sg5fd-row button{flex:0 0 auto;display:inline-flex;align-items:center;gap:4px;min-height:38px;padding:0 12px;border-radius:11px;border:1px solid rgba(22,136,240,.26);background:#1688F0;color:#fff;font-family:inherit;font-size:.7rem;font-weight:900;letter-spacing:-.02em;cursor:pointer}',
    '.sg5fd-row button:active{transform:scale(.97)}',
    'html[data-theme="dark"] .sg5fd-row{background:rgba(95,176,255,.1);border-color:rgba(95,176,255,.22)}',
    '.sg5fd-bd{position:fixed;inset:0;z-index:9700;display:none;align-items:flex-end;justify-content:center;background:rgba(10,18,32,.42);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}',
    '.sg5fd-bd.is-on{display:flex}',
    '.sg5fd-in{width:100%;max-width:460px;max-height:88vh;overflow-y:auto;overscroll-behavior:contain;padding:16px 16px calc(20px + env(safe-area-inset-bottom));border-radius:22px 22px 0 0;background:var(--v5-bg,#fff);box-shadow:0 -10px 40px rgba(9,20,38,.28);animation:sg5fdUp .26s cubic-bezier(.22,1,.36,1)}',
    '@keyframes sg5fdUp{from{transform:translateY(26px);opacity:.6}to{transform:none;opacity:1}}',
    '.sg5fd-top{display:flex;align-items:center;gap:8px;margin:0 0 10px}',
    '.sg5fd-top b{font-size:1.02rem;font-weight:900;letter-spacing:-.03em;color:var(--v5-ink,#0f172a)}',
    '.sg5fd-top button{margin-left:auto;min-width:36px;min-height:36px;border:0;border-radius:50%;background:var(--v5-soft,#f6f9fd);color:var(--v5-sub,#54657c);font-family:inherit;font-size:.9rem;font-weight:900;cursor:pointer}',
    '.sg5fd-url{display:block;margin:0 0 8px;padding:10px 11px;border-radius:11px;border:1px solid var(--v5-line,rgba(15,23,42,.12));background:var(--v5-soft,#f6f9fd);font-size:.6rem;font-weight:800;line-height:1.5;color:var(--v5-ink,#0f172a);word-break:break-all;user-select:all}',
    '.sg5fd-in ol{margin:8px 0 0;padding-left:18px;font-size:.66rem;font-weight:700;line-height:1.7;color:var(--v5-sub,#54657c);letter-spacing:-.02em;word-break:keep-all}',
    '.sg5fd-in ol b{color:var(--v5-ink,#0f172a);font-weight:900}',
    '.sg5fd-note{margin:10px 0 0;font-size:.56rem;font-weight:700;line-height:1.55;color:var(--v5-sub,#54657c)}',
    '.sg5fd-dday{display:inline-flex;align-items:center;gap:4px;margin:0 0 8px;padding:6px 10px;border-radius:999px;border:1px solid rgba(22,136,240,.24);background:rgba(22,136,240,.09);color:#1266c4;font-family:inherit;font-size:.62rem;font-weight:900;letter-spacing:-.02em;cursor:pointer}',

    /* ⑩ 차트 스크럽 툴팁 */
    '.sg5a-tip{position:fixed;z-index:9650;left:0;top:0;max-width:min(84vw,300px);padding:7px 10px;border-radius:11px;background:rgba(17,26,42,.94);color:#fff;font-size:.62rem;font-weight:800;line-height:1.45;letter-spacing:-.02em;white-space:pre-line;text-align:left;box-shadow:0 8px 22px rgba(9,20,38,.3);pointer-events:none;opacity:0;transition:opacity .12s ease;word-break:keep-all}',
    '.sg5a-tip.is-on{opacity:1}',
    '.sg5a-tip b{color:#9CCCFF;font-weight:900}',
    '.sg5d-track{touch-action:pan-y}',
    '.sg5d-scrub{position:absolute;top:-4px;width:2px;height:140%;border-radius:1px;background:var(--v5-brand,#1688F0);opacity:.9;pointer-events:none}',
    '.v230-fan,.v234-be-plotbox,.sg5to-track{touch-action:pan-y}',

    /* ⑩ 큰손 모드 — 축 라벨 12px 하한 · 범례 2줄 허용 */
    'html[data-bighand="1"] .sg5c-card svg text,html[data-bighand="1"] .v230-card svg text,html[data-bighand="1"] .v234-card svg text,html[data-bighand="1"] .sg5d svg text,html[data-bighand="1"] .sg5lm svg text,html[data-bighand="1"] .ig-card svg text,html[data-bighand="1"] .ig3-card svg text{font-size:12px}',
    'html[data-bighand="1"] .v230-fan .tx,html[data-bighand="1"] .sg5d-fig .tx,html[data-bighand="1"] .sg5d-fig .ts,html[data-bighand="1"] .sg5lm-map .t,html[data-bighand="1"] .sg5lm-map .s{font-size:12px}',
    'html[data-bighand="1"] .v234-be-y i,html[data-bighand="1"] .v234-be-x i,html[data-bighand="1"] .sg5d-scale span,html[data-bighand="1"] .sg5d-key span,html[data-bighand="1"] .v230-leg span,html[data-bighand="1"] .v230-key span,html[data-bighand="1"] .v234-legend span,html[data-bighand="1"] .v2-assume-ticks span,html[data-bighand="1"] .v185-pos-ax span,html[data-bighand="1"] .v230-scale span,html[data-bighand="1"] .sg5sc-leg,html[data-bighand="1"] .sg5sc-leg span,html[data-bighand="1"] .sg5sc-n,html[data-bighand="1"] .sg5mc-r-s,html[data-bighand="1"] .sg5ll-tx{font-size:12px !important;line-height:1.45}',
    'html[data-bighand="1"] .v230-leg,html[data-bighand="1"] .v230-key,html[data-bighand="1"] .v234-legend,html[data-bighand="1"] .sg5d-key,html[data-bighand="1"] .sg5d-scale,html[data-bighand="1"] .sg5sc-leg{flex-wrap:wrap;row-gap:5px;white-space:normal}',
    'html[data-bighand="1"] .sg5c-card .v230-leg{min-height:0}',
    'body.big-hand .sg5c-card svg text,body.big-hand .v230-card svg text{font-size:12px}',
    '@media (prefers-reduced-motion:reduce){.sg5fd-in{animation:none}.sg5a-toast{transition:none}}'
  ].join('\n');

  function injectCss() {
    var el = $('sg5V254Css');
    if (!el) {
      el = mk('style');
      el.id = 'sg5V254Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== V) { el.textContent = CSS; el.setAttribute('data-v', V); }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     1. ① 이사일 역산 플래너 — #sg5MoveCountdown
     ═══════════════════════════════════════════════════════════════════════ */
  var MOVE_KEY = 'sg5.move.plan.v1';
  var MOVE = { date: '', tenant: 'yes' };

  function moveRead() {
    var st = lsJson(MOVE_KEY, null) || {};
    MOVE.date = isYmd(st.date) ? st.date : '';
    MOVE.tenant = st.tenant === 'no' ? 'no' : 'yes';
    return MOVE;
  }
  function moveSave() { lsSet(MOVE_KEY, JSON.stringify({ date: MOVE.date, tenant: MOVE.tenant })); }

  /* 역산 5개 날짜 — 화면·.ics·검증이 같은 함수를 씁니다. */
  function moveDates(dstr, tenant) {
    if (!isYmd(dstr)) return null;
    var hasTenant = tenant !== 'no';
    var rows = [
      {
        k: '명도 통지', type: 'rec', badge: '6개월 전 기본',
        date: addMonthsYmd(dstr, -6),
        min: addMonthsYmd(dstr, -3),
        note: '세입자에게 이주·명도 의사를 알리는 시점입니다. 이주계획 공고를 받으면 <b>최소 3~6개월 전</b>부터 협의를 시작하세요(#movePrep 3단계와 같은 기준).',
        none: '세입자가 없으면 해당 없습니다.'
      },
      {
        k: '전입신고', type: 'legal', badge: '법정 기한',
        date: addDaysYmd(dstr, 14),
        note: '<b>주민등록법</b>상 이사한 날부터 <b>14일 이내</b>에 새 주소지에 전입신고를 해야 합니다(과태료 대상).',
        none: '세입자 유무와 관계없이 내가 해야 합니다.'
      },
      {
        k: '확정일자', type: 'rec', badge: '권장 시점',
        date: dstr,
        note: '전입신고와 함께 주민센터에서 받아 두면 임차권·보증금 순위가 분명해집니다. 법정 기한은 아닙니다.',
        none: '전입신고와 같은 날 처리하면 한 번에 끝납니다.'
      },
      {
        k: '전학 상담', type: 'rec', badge: '권장 시점',
        date: addDaysYmd(dstr, -14),
        note: '학생이 있으면 전입 2주 전쯤 학교·교육지원청에 배정 가능 학교를 확인해 두세요. 학기 중 이사는 배정까지 시간이 걸립니다.',
        none: '학생이 없으면 해당 없습니다.'
      },
      {
        k: '이주비 실행', type: 'asm', badge: '가정',
        date: addDaysYmd(dstr, -7),
        note: '이주비는 서류 6종이 모두 있어야 실행됩니다. <b>은행·조합 일정에 따라 달라지므로</b> 확정일이 아니라 준비 목표일로 보세요.',
        none: '내 이사 자금 계획과 함께 확인하세요.'
      }
    ];
    rows.forEach(function (r) { r.dday = dayDiff(r.date); });
    return rows;
  }

  function moveLead(d, tenant) {
    var r = moveDates(d, tenant);
    if (!r) return '이사 예정일을 넣으면 <b>다섯 개 마감</b>이 날짜로 나옵니다.';
    var top = r[0];
    if (tenant === 'no') return '이사일 <b>' + korDate(d) + '</b>이면 전입신고는 <b>' + korDate(r[1].date) + '</b>까지입니다.';
    return '이사일 <b>' + korDate(d) + '</b>이면 명도 통지는 <b>' + korDate(top.date) + '</b>까지입니다.';
  }

  function moveIcs(dstr, tenant) {
    var rows = moveDates(dstr, tenant);
    if (!rows) return '';
    var now = new Date();
    var stamp = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + 'T'
      + pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + pad(now.getUTCSeconds()) + 'Z';
    function esc(s) {
      return String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
    }
    function compact(s) { return String(s).replace(/-/g, ''); }
    function nextDay(s) {
      var t = parseYmd(s); t.setDate(t.getDate() + 1);
      return compact(fmtYmd(t));
    }
    function fold(line) {
      var chars = Array.from(String(line)), out = [], cur = '', bytes = 0, limit = 72;
      chars.forEach(function (ch) {
        var b = new TextEncoder().encode(ch).length;
        if (bytes + b > limit) { out.push(cur); cur = ' ' + ch; bytes = 1 + b; limit = 73; }
        else { cur += ch; bytes += b; }
      });
      out.push(cur);
      return out.join('\r\n');
    }
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//seogeumsa5-guide//move-countdown//KO',
      'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:서금사5 이사 준비 역산',
      'X-WR-TIMEZONE:Asia/Seoul'];
    rows.forEach(function (r, i) {
      if (tenant === 'no' && r.k === '명도 통지') return;
      var desc = String(r.note).replace(/<[^>]+>/g, '') + ' · ' + r.badge
        + (r.min ? ' (최소 ' + r.min + ')' : '') + '\n서금사5구역 안내 페이지 · ' + PAGE + '#sg5MoveCountdown';
      L.push('BEGIN:VEVENT');
      L.push('UID:sg5move-' + compact(dstr) + '-' + (i + 1) + '@seogeumsa5-guide');
      L.push('DTSTAMP:' + stamp);
      L.push('SEQUENCE:1');
      L.push('DTSTART;VALUE=DATE:' + compact(r.date));
      L.push('DTEND;VALUE=DATE:' + nextDay(r.date));
      L.push('SUMMARY:' + esc('[이사 준비] ' + r.k));
      L.push('DESCRIPTION:' + esc(desc));
      L.push('CATEGORIES:' + esc(r.type === 'legal' ? '법정 기한' : (r.type === 'asm' ? '가정' : '권장 시점')));
      L.push('TRANSP:TRANSPARENT');
      L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(r.k + ' — 이사 준비'),
        'TRIGGER:-P1D', 'END:VALARM');
      if (r.type === 'legal') {
        L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(r.k + ' — 오늘까지'),
          'TRIGGER:-PT9H', 'END:VALARM');
      }
      L.push('END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.map(fold).join('\r\n') + '\r\n';
  }

  function download(name, text) {
    try {
      var blob = new Blob([text], { type: 'text/calendar;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = D.createElement('a');
      a.href = url; a.download = name; a.style.display = 'none';
      D.body.appendChild(a); a.click();
      setTimeout(function () {
        try { D.body.removeChild(a); } catch (e) {}
        URL.revokeObjectURL(url);
      }, 1500);
      return true;
    } catch (e) { return false; }
  }

  function moveRowHtml(r, tenant) {
    var isNone = tenant === 'no' && r.k === '명도 통지';
    var diff = r.dday;
    var when = isNone ? '—' : korDate(r.date);
    var sub = isNone ? esc(r.none) : r.note;
    if (!isNone && diff >= 0) sub = '<b>' + ddayText(diff) + '</b> · ' + sub;
    if (!isNone && diff < 0) sub = '<b>이미 지난 날짜</b> · ' + sub;
    if (r.min && !isNone) sub += ' 최소 <b>' + r.min.replace(/-/g, '. ') + '</b>까지.';
    return '<div class="sg5mc-r' + (isNone ? ' is-none' : '') + '">'
      + '<div class="sg5mc-r-h"><span class="sg5mc-r-t">' + esc(r.k) + '</span>'
      + '<span class="sg5mc-bd ' + r.type + '">' + esc(r.badge) + '</span></div>'
      + '<b class="sg5mc-r-d">' + when + '</b>'
      + '<span class="sg5mc-r-s">' + sub + '</span></div>';
  }

  function moveHtml() {
    var st = moveRead();
    return ''
      + '<span class="section-kicker">' + ico('i-clock') + '이주 준비 · 날짜 역산</span>'
      + '<h2 id="sg5McT">이사 날짜 하나면, 다섯 개 마감이 나옵니다</h2>'
      + '<p class="section-desc">이사 예정일을 넣으면 <b>명도 통지 · 전입신고 · 확정일자 · 전학 상담 · 이주비 실행</b> 날짜를 거꾸로 세어 드립니다. 날짜는 조합 공고로 다시 확인하고, 입력값은 <b>이 기기에만</b> 저장됩니다.</p>'
      + '<div class="sg5n-card sg5c-card">'
      + '<div class="sg5c-eb">이주 준비 · 역산</div>'
      + '<h3>' + ico('i-calendar', 15) + '내 이사일에서 거꾸로 세면</h3>'
      + '<p class="sg5c-lead" id="sg5McLead">이사 예정일을 넣어 주세요.</p>'
      + '<div class="sg5c-big" id="sg5McBig"><b>—</b><u></u><em>이사까지</em></div>'
      + '<div class="sg5mc-in">'
      + '<div class="sg5mc-f"><label for="sg5McDate">이사 예정일</label>'
      + '<input id="sg5McDate" type="date" value="' + esc(st.date) + '" aria-label="이사 예정일"></div>'
      + '<div class="sg5mc-f"><label>세입자 유무 <em style="font-style:normal;font-weight:700">명도 통지에만 씁니다</em></label>'
      + '<div class="sg5mc-seg" id="sg5McTen" role="group" aria-label="세입자 유무">'
      + '<button type="button" data-ten="yes"' + (st.tenant === 'yes' ? ' class="on"' : '') + ' aria-pressed="' + (st.tenant === 'yes') + '">세입자 있음</button>'
      + '<button type="button" data-ten="no"' + (st.tenant === 'no' ? ' class="on"' : '') + ' aria-pressed="' + (st.tenant === 'no') + '">세입자 없음</button>'
      + '</div></div>'
      + '</div>'
      + '<div class="sg5mc-rows" id="sg5McRows"></div>'
      + '<div class="sg5mc-acts">'
      + '<button type="button" class="sg5mc-btn" id="sg5McIcs">' + ico('i-download', 14) + '5개 일정 .ics로 저장</button>'
      + '<button type="button" class="sg5mc-btn ghost" data-v254go="scheduleCal">' + ico('i-calendar', 14) + '주요 일정 캘린더</button>'
      + '</div>'
      + '<p class="sg5c-foot"><i class="sg5c-date">' + ico('i-calendar', 9) + '계산 오늘 기준</i>'
      + '전입신고 14일은 <b>주민등록법</b> 기준이고, 확정일자·전학 상담은 <b>권장 시점</b>, 이주비 실행일은 <b>가정</b>입니다. '
      + '명도 협의는 이주계획 공고를 받은 뒤 <b>최소 3~6개월 전</b>에 시작하는 것이 안전합니다.</p>'
      + '</div>';
  }

  function paintMove() {
    var rows = $('sg5McRows');
    if (!rows) return;
    var st = moveRead();
    var data = moveDates(st.date, st.tenant);
    if (!data) {
      rows.innerHTML = '<p class="sg5ll-empty">위에 날짜를 넣으면 다섯 개 마감이 여기에 나옵니다.<br>비워 두면 아무것도 저장되지 않습니다.</p>';
      var ld = $('sg5McLead');
      if (ld) ld.innerHTML = '이사 예정일을 넣으면 <b>다섯 개 마감</b>이 날짜로 나옵니다.';
      var bg = $('sg5McBig');
      if (bg) bg.innerHTML = '<b>—</b><u></u><em>이사까지</em>';
      return;
    }
    rows.innerHTML = data.map(function (r) { return moveRowHtml(r, st.tenant); }).join('');
    var lead = $('sg5McLead');
    if (lead) lead.innerHTML = moveLead(st.date, st.tenant);
    var big = $('sg5McBig');
    if (big) {
      var d = dayDiff(st.date);
      big.innerHTML = '<b>' + ddayText(d) + '</b><u></u><em>이사까지 · ' + esc(korDate(st.date)) + '</em>';
    }
  }

  function buildMove() {
    var sec = $('sg5MoveCountdown');
    if (!sec) {
      sec = mk('section');
      sec.className = 'section v254 v185';
      sec.id = 'sg5MoveCountdown';
      sec.setAttribute('data-group', 'status');
      sec.setAttribute('data-sg5-numskip', '1');
      sec.setAttribute('aria-labelledby', 'sg5McT');
      sec.style.scrollMarginTop = '84px';
      sec.innerHTML = moveHtml();

      sec.addEventListener('change', function (e) {
        var t = e.target;
        if (t && t.id === 'sg5McDate') {
          MOVE.date = isYmd(t.value) ? t.value : '';
          moveSave(); paintMove(); haptic();
        }
      });
      sec.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('[data-ten]') : null;
        if (b) {
          MOVE.tenant = b.getAttribute('data-ten');
          sec.querySelectorAll('[data-ten]').forEach(function (o) {
            var on = o === b;
            o.classList.toggle('on', on);
            o.setAttribute('aria-pressed', String(on));
          });
          moveSave(); paintMove(); haptic(); return;
        }
        if (e.target.closest && e.target.closest('#sg5McIcs')) {
          if (!isYmd(MOVE.date)) { toast('이사 예정일을 먼저 넣어 주세요.'); return; }
          /* v361 — 전용 앱(APK)은 blob: 내려받기를 막는다. 앱 안에서는 달력 앱·구글 캘린더·문구 복사로 잇는다 */
          if (window.SG5CalApp && window.SG5CalApp.isApp()) {
            var rows0 = moveDates(MOVE.date, MOVE.tenant) || [];
            var evs0 = rows0.filter(function (r) { return !(MOVE.tenant === 'no' && r.k === '명도 통지'); })
              .map(function (r) {
                return { title: '이사 준비 · ' + r.k, date: r.date, desc: String(r.note || '').replace(/<[^>]+>/g, '') };
              });
            if (window.SG5CalApp.open({ events: evs0 })) return;
          }
          var txt = moveIcs(MOVE.date, MOVE.tenant);
          var ok = download('seogeumsa5-이사준비-' + MOVE.date + '.ics', txt);
          if (ok) { haptic(12); toast('이사 준비 5개 일정을 .ics로 저장했습니다. 열어서 달력에 추가하세요.'); }
          else toast('파일을 만들지 못했습니다. 브라우저를 바꿔 한 번 더 시도해 주세요.');
          return;
        }
        var go = e.target.closest ? e.target.closest('[data-v254go]') : null;
        if (go) { haptic(); jump(go.getAttribute('data-v254go')); }
      });
    }
    var anchor = $('sg5LeaseTimeline');
    if (anchor && anchor.parentNode) {
      if (sec.nextSibling !== anchor) anchor.parentNode.insertBefore(sec, anchor);
    } else {
      var ref = $('v200Lease') || $('moveLoanCalc');
      var pane = (ref && ref.parentNode) || $('pane-biz');
      if (pane && sec.parentNode !== pane) {
        if (ref && ref.parentNode) ref.parentNode.insertBefore(sec, ref.nextSibling);
        else pane.appendChild(sec);
      }
    }
    paintMove();

    /* #movePrep 첫 카드 위 "내 날짜로 보기" */
    var mp = $('movePrep');
    if (mp && !$('sg5McFromPrep')) {
      var btn = mk('button', 'sg5mc-btn');
      btn.id = 'sg5McFromPrep';
      btn.type = 'button';
      btn.innerHTML = ico('i-calendar', 14) + '내 이사 날짜로 역산 보기';
      btn.style.margin = '0 0 10px';
      btn.addEventListener('click', function () { haptic(); jump('sg5MoveCountdown'); });
      var card = mp.querySelector('.v184-card') || mp.querySelector('.section-desc');
      if (card && card.parentNode) card.parentNode.insertBefore(btn, card);
    }

    /* 홈 상황 바로가기 '이사·명도' 패널에 링크 1개 */
    var hub = $('sg5QuickSituationHub');
    if (hub && !hub.querySelector('[data-v226go="sg5MoveCountdown"]')) {
      var pan = hub.querySelector('#v226Panel_move');
      if (pan) {
        var grid = pan.querySelector('.v226-grid');
        if (grid) {
          var it = mk('button', 'v226-it');
          it.type = 'button';
          it.setAttribute('data-v226go', 'sg5MoveCountdown');
          it.setAttribute('aria-label', '이사일 역산 플래너 열기');
          it.innerHTML = '<span class="v226-iic">' + ico('i-calendar', 14) + '</span>'
            + '<span class="v226-it-b"><b>이사일 역산 플래너</b><em>이사일 → 다섯 개 마감</em></span>'
            + '<span class="v226-it-a" aria-hidden="true">›</span>';
          grid.appendChild(it);
        }
      }
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     2. ② 명도 협의 기록 — #sg5LeaseLog
     ═══════════════════════════════════════════════════════════════════════ */
  var LOG_KEY = 'sg5.lease.log.v1';
  var LOG = { items: [], tenant: { name: '', phone: '' } };
  var METHOD = { call: '통화', sms: '문자', face: '대면' };
  var draftForm = { date: '', method: 'call' };

  function logRead() {
    var st = lsJson(LOG_KEY, null) || {};
    LOG.items = Array.isArray(st.items) ? st.items.filter(function (x) { return x && x.date; }) : [];
    LOG.tenant = (st.tenant && typeof st.tenant === 'object') ? {
      name: String(st.tenant.name || ''), phone: String(st.tenant.phone || '')
    } : { name: '', phone: '' };
    return LOG;
  }
  function logSave() {
    lsSet(LOG_KEY, JSON.stringify({ items: LOG.items, tenant: LOG.tenant }));
  }
  function logSum() {
    return LOG.items.reduce(function (s, x) { return s + (Number(x.money) || 0); }, 0);
  }
  function logNext() {
    var t = todayYmd();
    var up = LOG.items.filter(function (x) { return x.next && x.next >= t; })
      .sort(function (a, b) { return a.next < b.next ? -1 : 1; });
    return up[0] || null;
  }

  function logSmsText() {
    var mv = isYmd(MOVE.date) ? MOVE.date : '';
    var nx = logNext();
    var L = [];
    L.push('안녕하세요, 서동 건물주입니다.');
    L.push('구역 이주 일정에 맞춰 명도 일정을 정리하려고 연락드립니다.');
    if (mv) L.push('제 쪽 이사 예정일은 ' + mv.replace(/-/g, '. ') + '입니다.');
    if (nx) L.push('지난번에 말씀하신 ' + String(nx.next).replace(/-/g, '. ') + ' 일정으로 다시 여쭙겠습니다.');
    L.push('보증금 반환 시점과 이사 날짜를 정하면 서면으로 한 번 더 정리해 드리겠습니다.');
    L.push('편하신 시간에 회신 주시면 맞춰 연락드리겠습니다. 감사합니다.');
    return L.join('\n');
  }

  function logLetterText() {
    var name = LOG.tenant.name ? LOG.tenant.name + ' 귀하' : '임차인 귀하';
    var mv = isYmd(MOVE.date) ? MOVE.date : '';
    var L = [];
    L.push('내용증명');
    L.push('');
    L.push('수신: ' + name);
    L.push('발신: 서동 건물 소유자');
    L.push('');
    L.push('1. 본인은 위 건물의 소유자로서, 귀하와 체결한 임대차계약의 종료 및 명도에 관하여 아래와 같이 통지합니다.');
    L.push('2. 귀하의 임대차 목적물은 서금사5구역 정비사업 구역 내에 있으며, 사업 일정에 따라 명도가 필요합니다.');
    if (mv) L.push('3. 본인의 이사 예정일은 ' + mv.replace(/-/g, '. ') + '이며, 그 이전에 명도 일정을 확정하고자 합니다.');
    else L.push('3. 명도 일정은 사업 공고에 따라 정해지며, 확정되는 대로 다시 통지하겠습니다.');
    L.push('4. 보증금 반환은 명도와 동시에 또는 상호 합의한 일자에 지급합니다.');
    L.push('5. 위 사항에 대한 귀하의 의견을 서면으로 회신하여 주시기 바랍니다.');
    L.push('');
    L.push('작성일: ' + todayYmd().replace(/-/g, '. '));
    return L.join('\n');
  }

  function logItemHtml(x, i) {
    var money = Number(x.money) || 0;
    var next = x.next ? '<span class="sg5ll-m">다음 약속 ' + esc(String(x.next).replace(/-/g, '. ')) + '</span>' : '';
    return '<div class="sg5ll-it">'
      + '<div class="sg5ll-h"><span class="sg5ll-d">' + esc(String(x.date).replace(/-/g, '. ')) + '</span>'
      + '<span class="sg5ll-m">' + esc(METHOD[x.method] || '통화') + '</span>' + next + '</div>'
      + (money ? '<b class="sg5ll-money">합의금 ' + eok(money) + '원</b>' : '<b class="sg5ll-money"></b>')
      + '<span class="sg5ll-tx">' + esc(x.memo || '내용 없음') + '</span>'
      + '<button type="button" class="sg5ll-x" data-logdel="' + i + '" aria-label="' + esc(String(x.date)) + ' 기록 삭제">✕</button>'
      + '</div>';
  }

  function paintLog() {
    logRead();
    var list = $('sg5LlList'), sum = $('sg5LlSum');
    if (list) {
      list.innerHTML = LOG.items.length
        ? LOG.items.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).map(function (x) {
            return logItemHtml(x, LOG.items.indexOf(x));
          }).join('')
        : '<p class="sg5ll-empty">아직 남긴 기록이 없습니다.<br>통화·문자로 정한 내용을 한 줄씩 남겨 두세요.</p>';
    }
    if (sum) {
      var nx = logNext();
      sum.innerHTML = '<span>합의금 합계</span><b>' + (logSum() ? eok(logSum()) + '원' : '0원') + '</b>'
        + '<em>' + LOG.items.length + '건' + (nx ? ' · 다음 약속 ' + String(nx.next).replace(/-/g, '. ') : '') + '</em>';
    }
    var nm = $('sg5LlName'), ph = $('sg5LlPhone');
    if (nm && D.activeElement !== nm) nm.value = LOG.tenant.name;
    if (ph && D.activeElement !== ph) ph.value = LOG.tenant.phone;
  }

  function logHtml() {
    logRead();
    var st = draftForm;
    if (!st.date) st.date = todayYmd();
    return ''
      + '<span class="section-kicker">' + ico('i-doc') + '명도 협의 · 기록</span>'
      + '<h2 id="sg5LlT">세입자와 한 약속, 날짜로 남겨 두세요</h2>'
      + '<p class="section-desc">통화·문자·대면으로 정한 내용과 합의금, 다음 약속을 남깁니다. 나중에 “그때 그 얘기”를 확인할 수 있게 <b>이 기기에만</b> 저장되고, 문자·내용증명 문구는 그 자리에서 복사할 수 있습니다.</p>'
      + '<div class="sg5n-card sg5c-card">'
      + '<div class="sg5c-eb">명도 협의 · 기록</div>'
      + '<h3>' + ico('i-doc', 15) + '협의 내용을 한 줄씩 남기기</h3>'
      + '<p class="sg5c-lead">합의금 합계와 다음 약속이 한눈에 보이면, 다시 말할 때 근거가 됩니다.</p>'
      + '<div class="sg5ll-form">'
      + '<div class="sg5ll-f"><label for="sg5LlDate">날짜</label><input id="sg5LlDate" type="date" value="' + esc(st.date) + '"></div>'
      + '<div class="sg5ll-f"><label>방법</label><div class="sg5ll-seg" id="sg5LlMethod" role="group" aria-label="협의 방법">'
      + ['call', 'sms', 'face'].map(function (k) {
          return '<button type="button" data-method="' + k + '"' + (st.method === k ? ' class="on"' : '') + ' aria-pressed="' + (st.method === k) + '">' + METHOD[k] + '</button>';
        }).join('')
      + '</div></div>'
      + '<div class="sg5ll-f full"><label for="sg5LlMemo">내용</label><textarea id="sg5LlMemo" maxlength="300" placeholder="예: 명도비 300만 원, 이사 3개월 전 통보, 잔금일 조율"></textarea></div>'
      + '<div class="sg5ll-f"><label for="sg5LlMoney">합의금 <em style="font-style:normal;font-weight:700">원</em></label><input id="sg5LlMoney" type="text" inputmode="numeric" autocomplete="off" placeholder="0"></div>'
      + '<div class="sg5ll-f"><label for="sg5LlNext">다음 약속 <em style="font-style:normal;font-weight:700">선택</em></label><input id="sg5LlNext" type="date"></div>'
      + '<div class="sg5ll-f full"><button type="button" class="sg5mc-btn" id="sg5LlAdd" style="width:100%">' + ico('i-check', 14) + '기록 남기기</button></div>'
      + '</div>'
      + '<div class="sg5ll-sum" id="sg5LlSum"></div>'
      + '<div class="sg5ll-list" id="sg5LlList"></div>'
      + '<details class="sg5ll-note" style="margin-top:10px">'
      + '<summary style="cursor:pointer;font-size:.6rem;font-weight:900;color:var(--v5-brand,#1688F0)">세입자 이름·연락처 적어 두기 (선택)</summary>'
      + '<div class="sg5ll-form" style="margin-top:7px">'
      + '<div class="sg5ll-f"><label for="sg5LlName">이름</label><input id="sg5LlName" type="text" maxlength="20" autocomplete="off" placeholder="예: 김○○"></div>'
      + '<div class="sg5ll-f"><label for="sg5LlPhone">연락처</label><input id="sg5LlPhone" type="tel" maxlength="20" autocomplete="off" inputmode="tel" placeholder="선택"></div>'
      + '</div>'
      + '<p class="sg5ll-note">' + ico('i-lock', 10) + ' 이름·연락처는 <b>이 기기에만 저장됩니다</b>(서버로 보내지 않습니다). 백업 코드에 함께 담깁니다.</p>'
      + '</details>'
      + '<div class="sg5ll-copy">'
      + '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><b style="font-size:.62rem;font-weight:900;color:var(--v5-ink,#0f172a)">보낼 문자 예시</b></div>'
      + '<p class="sg5ll-ctxt" id="sg5LlSms">' + esc(logSmsText()) + '</p>'
      + '<button type="button" class="sg5mc-btn ghost" data-copy="sms">' + ico('i-copy', 13) + '문자 예시 복사</button>'
      + '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:4px"><b style="font-size:.62rem;font-weight:900;color:var(--v5-ink,#0f172a)">내용증명 문구</b>'
      + '<span class="sg5ll-badge">법률 자문 아님</span></div>'
      + '<p class="sg5ll-ctxt" id="sg5LlLetter">' + esc(logLetterText()) + '</p>'
      + '<button type="button" class="sg5mc-btn ghost" data-copy="letter">' + ico('i-copy', 13) + '내용증명 문구 복사</button>'
      + '</div>'
      + '<p class="sg5c-foot"><i class="sg5c-date">' + ico('i-calendar', 9) + '기준 오늘</i>'
      + '문구는 사이트의 임대차·명도 안내(#v200Lease·#sg5LeaseTimeline)에서 재구성한 <b>예시</b>입니다. 내용증명의 효력·기한은 사안마다 달라 '
      + '<b>법률 자문이 아닙니다</b>. 실제 분쟁은 전문가와 상의하세요.</p>'
      + '</div>';
  }

  function buildLog() {
    var sec = $('sg5LeaseLog');
    if (!sec) {
      sec = mk('section');
      sec.className = 'section v254 v185';
      sec.id = 'sg5LeaseLog';
      sec.setAttribute('data-group', 'status');
      sec.setAttribute('data-sg5-numskip', '1');
      sec.setAttribute('aria-labelledby', 'sg5LlT');
      sec.style.scrollMarginTop = '84px';
      sec.innerHTML = logHtml();

      sec.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('[data-method]') : null;
        if (b) {
          draftForm.method = b.getAttribute('data-method');
          sec.querySelectorAll('[data-method]').forEach(function (o) {
            var on = o === b;
            o.classList.toggle('on', on);
            o.setAttribute('aria-pressed', String(on));
          });
          haptic(); return;
        }
        var del = e.target.closest ? e.target.closest('[data-logdel]') : null;
        if (del) {
          var i = Number(del.getAttribute('data-logdel'));
          if (LOG.items[i]) {
            var it = LOG.items[i];
            var ok = true;
            try {
              ok = window.confirm(String(it.date).replace(/-/g, '. ') + ' 기록을 지울까요?\n지운 기록은 되돐리지 않습니다.');
            } catch (x) { ok = true; }
            if (!ok) return;
            LOG.items.splice(i, 1);
            logSave(); paintLog(); haptic(12); toast('기록을 지웠습니다.');
          }
          return;
        }
        if (e.target.closest && e.target.closest('#sg5LlAdd')) {
          var dEl = $('sg5LlDate'), mEl = $('sg5LlMemo'), mMoney = $('sg5LlMoney'), nEl = $('sg5LlNext');
          var date = dEl && isYmd(dEl.value) ? dEl.value : todayYmd();
          var memo = mEl ? String(mEl.value || '').trim() : '';
          var money = mMoney ? parseInt(String(mMoney.value).replace(/[^0-9]/g, ''), 10) || 0 : 0;
          var next = nEl && isYmd(nEl.value) ? nEl.value : '';
          if (!memo && !money) { toast('내용이나 합의금을 하나는 적어 주세요.'); return; }
          LOG.items.push({ id: 'l' + Date.now(), date: date, method: draftForm.method || 'call', memo: memo, money: money, next: next });
          logSave();
          if (mEl) mEl.value = '';
          if (mMoney) mMoney.value = '';
          if (nEl) nEl.value = '';
          haptic(14); toast('명도 협의 기록을 남겼습니다.');
          var sms = $('sg5LlSms'), letter = $('sg5LlLetter');
          if (sms) sms.textContent = logSmsText();
          if (letter) letter.textContent = logLetterText();
          paintLog();
          return;
        }
        var cp = e.target.closest ? e.target.closest('[data-copy]') : null;
        if (cp) {
          var kind = cp.getAttribute('data-copy');
          copyText(kind === 'letter' ? logLetterText() : logSmsText());
          haptic();
          toast(kind === 'letter' ? '내용증명 문구를 복사했습니다. (법률 자문 아님)' : '문자 예시를 복사했습니다.');
          return;
        }
      });
      sec.addEventListener('input', function (e) {
        var t = e.target;
        if (!t || !t.id) return;
        if (t.id === 'sg5LlName') { LOG.tenant.name = String(t.value || '').slice(0, 20); logSave(); }
        if (t.id === 'sg5LlPhone') { LOG.tenant.phone = String(t.value || '').slice(0, 20); logSave(); }
      });
    }
    var anchor = $('sg5LeaseTimeline') || $('sg5MoveCountdown');
    if (anchor && anchor.parentNode) {
      if (sec.previousElementSibling !== anchor) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
    } else {
      var pane = $('pane-biz');
      if (pane && sec.parentNode !== pane) pane.appendChild(sec);
    }
    paintLog();

    /* #v200Lease 결과 카드 아래 "협의 기록 남기기" */
    var lease = $('v200Lease');
    if (lease && !lease.querySelector('.sg5ll-go')) {
      var acts = lease.querySelector('.v200-acts');
      if (acts && acts.parentNode) {
        var link = mk('button', 'v223-btn ghost sm sg5ll-go');
        link.type = 'button';
        link.innerHTML = ico('i-doc', 13) + '협의 기록 남기기';
        link.addEventListener('click', function () { haptic(); jump('sg5LeaseLog'); });
        acts.parentNode.insertBefore(link, acts.nextSibling);
      }
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     3. ⑥ 왜 우리 구역은 오래 걸리나 — 5개 조건 — #sg5SiteConditions
     ─ 값: 재개발닷컴 구역현황(2026-12-09) 2차 출처. 계산값은 비율만 다시 나눴습니다.
     ═══════════════════════════════════════════════════════════════════════ */
  var COND = {
    asof: '2026-12-09',
    rows: [
      {
        k: '노후도 (30년)', v: 98.0, max: 100, ref: 66.7, refLabel: '2/3 이상',
        big: '98.0%', sub: '1,941 / 1,979세대', flag: '유형·조례 확인 필요', cls: '',
        note: '5년 뒤에는 <b>99.1%</b>가 됩니다. 정비구역 지정 요건(노후·불량 2/3 이상)은 통상 기준이고, <b>유형·조례에 따라 다릅니다</b>.'
      },
      {
        k: '과소필지', v: 77.4, max: 100, ref: 0, refLabel: '', cls: 'warn',
        big: '77%', sub: '1,921 / 2,481필지', flag: '기준 확인 필요',
        note: '필지 5개 중 4개가 <b>과소필지</b>입니다. 합필·분할 협의가 필요하고, 기준(90·60㎡ 미만)은 <b>조례 확인이 필요</b>합니다.'
      },
      {
        k: '주택접도율 (4m)', v: 100, max: 100, ref: 100, refLabel: '4m 기준', cls: '',
        big: '100%', sub: '2,064 / 2,070호', flag: '',
        note: '4m 이상 도로에 닿은 집은 <b>2,064호(100%)</b>. 4m 접도는 원칙을 채웁니다.'
      },
      {
        k: '주택접도율 (6m)', v: 21.5, max: 100, ref: 100, refLabel: '4m 기준', cls: 'warn',
        big: '21%', sub: '445 / 2,070호', flag: '',
        note: '6m 이상 도로에 닿는 집은 <b>445호(21%)</b>뿐입니다. 소방·차량 접근과 건축 배치가 어려워지는 지점입니다.'
      },
      {
        k: '호수밀도', v: 110.8, max: 220, ref: 0, refLabel: '', cls: '',
        big: '110.8', sub: '호/ha · 2,109호', flag: '타 구역 비교값 없음',
        note: '1ha(3,025평)에 <b>110.8호</b>입니다. 부산 다른 구역의 같은 값이 없어 <b>비교는 하지 않았습니다</b>.'
      },
      {
        k: '반지하', v: 1.6, max: 100, ref: 0, refLabel: '', cls: '',
        big: '2%', sub: '33 / 2,070호', flag: '',
        note: '반지하 <b>33호(2%)</b>입니다. 거주 이전·보상 협의 대상이 따로 생깁니다.'
      }
    ]
  };

  function condRowHtml(r) {
    var w = Math.max(1.5, Math.min(100, r.v / r.max * 100));
    var ref = r.ref ? '<u style="left:' + Math.min(100, r.ref / r.max * 100).toFixed(1) + '%" aria-hidden="true"></u>' : '';
    return '<div class="sg5sc-r">'
      + '<div class="sg5sc-h"><b>' + esc(r.k) + '</b><em>' + esc(r.big) + '</em></div>'
      + '<div class="sg5sc-bar" role="img" aria-label="' + esc(r.k + ' ' + r.big + (r.sub ? ' · ' + r.sub : '') + (r.ref ? ' · 기준선 ' + r.refLabel : '')) + '">'
      + '<i class="' + r.cls + '" style="width:' + w.toFixed(1) + '%"></i>' + ref + '</div>'
      + '<p class="sg5sc-n"><b>' + esc(r.sub) + '</b>' + (r.flag ? '<span class="sg5sc-flag">' + esc(r.flag) + '</span>' : '') + ' · ' + r.note + '</p>'
      + '</div>';
  }

  function condHtml() {
    return ''
      + '<span class="section-kicker">' + ico('i-alert') + '사업 현황 · 조건</span>'
      + '<h2 id="sg5ScT">왜 우리 구역은 오래 걸리나 — 5개 조건</h2>'
      + '<p class="section-desc">지연은 기간이 아니라 <b>조건</b>에서 옵니다. 필지·접도·노후·밀도·반지하를 법정·통상 기준선과 함께 놓았습니다.</p>'
      + '<div class="sg5n-card sg5c-card">'
      + '<div class="sg5c-eb">사업 · 조건</div>'
      + '<h3>' + ico('i-alert', 15) + '어떤 조건이 사업을 어렵게 하나</h3>'
      + '<p class="sg5c-lead">필지 5개 중 4개가 <b>과소필지</b>이고, 6m 도로에 닿는 집은 <b>21%</b>뿐입니다.</p>'
      + '<div class="sg5c-big"><b>77</b><u>%</u><em>과소필지 · 1,921 / 2,481필지</em></div>'
      + '<div class="sg5sc-rows" id="sg5ScRows">' + COND.rows.map(condRowHtml).join('') + '</div>'
      + '<div class="sg5sc-leg"><span><i></i>우리 구역</span><span><i class="l"></i>기준선</span>'
      + '<span>막대 눈금: 접도·노후·반지하·과소필지 0~100%, 호수밀도 0~220호/ha</span></div>'
      + '<p class="sg5c-foot"><i class="sg5c-date">' + ico('i-calendar', 9) + '기준일 ' + COND.asof + '</i>'
      + '<b>재개발닷컴 구역현황(2026-12-09, 2차 출처)</b>. 노후도(2,240세대)·호수밀도(2,109호)·사업(3,802세대)은 서로 다른 모집단 표기입니다. '
      + '비율은 원자료의 분자·분모로 다시 나눈 <b>계산값</b>이라 출처의 반올림 표기(98.0%·77%·21%·2%)와 0.1~0.4%p 다를 수 있습니다.</p>'
      + '</div>';
  }

  function buildConditions() {
    var sec = $('sg5SiteConditions');
    if (!sec) {
      sec = mk('section');
      sec.className = 'section v254 v185';
      sec.id = 'sg5SiteConditions';
      sec.setAttribute('data-group', 'status');
      sec.setAttribute('data-sg5-numskip', '1');
      sec.setAttribute('aria-labelledby', 'sg5ScT');
      sec.style.scrollMarginTop = '84px';
      sec.innerHTML = condHtml();
    }
    var anchor = $('sg5DelayMap') || $('progress');
    if (anchor && anchor.parentNode) {
      if (sec.previousElementSibling !== anchor) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
    } else {
      var pane = $('pane-biz');
      if (pane && sec.parentNode !== pane) pane.appendChild(sec);
    }

    /* #delay 하단 "왜 늦었나 — 조건 보기" */
    var dl = $('delay');
    if (dl && !dl.querySelector('.sg5sc-link')) {
      var btn = mk('button', 'sg5sc-link');
      btn.type = 'button';
      btn.innerHTML = '왜 늦었나 — 조건 5개 보기 <span aria-hidden="true">›</span>';
      btn.addEventListener('click', function () { haptic(); jump('sg5SiteConditions'); });
      var note = dl.querySelector('.v2-note') || dl.querySelector('.v2-delay-grid');
      if (note && note.parentNode) note.parentNode.insertBefore(btn, note.nextSibling);
      else dl.appendChild(btn);
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     4. ③ 일정 구독 — 고정 주소 .ics
     ═══════════════════════════════════════════════════════════════════════ */
  function openFeedSheet() {
    var bd = $('sg5FeedSheet');
    if (!bd) {
      bd = mk('div', 'sg5fd-bd');
      bd.id = 'sg5FeedSheet';
      bd.setAttribute('role', 'dialog');
      bd.setAttribute('aria-modal', 'true');
      bd.setAttribute('aria-label', '일정 구독');
      bd.innerHTML = '<div class="sg5fd-in">'
        + '<div class="sg5fd-top"><b>사업 일정 구독</b><button type="button" id="sg5FeedClose" aria-label="닫기">✕</button></div>'
        + '<p class="sg5fd-url" id="sg5FeedUrl">' + esc(FEED_URL) + '</p>'
        + '<button type="button" class="sg5mc-btn" id="sg5FeedCopy" style="width:100%">' + ico('i-copy', 13) + '구독 주소 복사</button>'
        + '<ol>'
        + '<li><b>아이폰</b> · 캘린더 앱 아래 <b>캘린더</b> › <b>구독 캘린더 추가</b> › 주소 붙여넣기(또는 설정 › 앱 › 캘린더 › 계정 › 계정 추가 › 기타 › 구독 캘린더 추가)</li>'
        + '<li><b>안드로이드</b> · 삼성 캘린더 왼쪽 메뉴 › <b>캘린더 추가</b> › <b>URL로 추가</b> › 주소 붙여넣기</li>'
        + '<li><b>구글 캘린더</b> · 웹에서 <b>다른 캘린더 +</b> › <b>URL로 추가</b> › 주소 붙여넣기</li>'
        + '</ol>'
        + '<p class="sg5fd-note">공고로 확인된 일정과 주변 입주 예정월이 들어옵니다(날짜 미정·일정 예상은 사이트에서 확인). 구독 갱신 주기는 달력 앱이 정합니다(수 시간~하루). '
        + '새 일정이 확정되면 다시 누르지 않아도 폰 달력에 들어옵니다.</p>'
        + '</div>';
      D.body.appendChild(bd);
      bd.addEventListener('click', function (e) {
        if (e.target === bd || (e.target.closest && e.target.closest('#sg5FeedClose'))) {
          bd.classList.remove('is-on'); return;
        }
        if (e.target.closest && e.target.closest('#sg5FeedCopy')) {
          copyText(FEED_URL); haptic(); toast('구독 주소를 복사했습니다. 달력 앱의 ‘URL로 추가’에 붙여 넣으세요.');
        }
      });
    }
    bd.classList.add('is-on');
  }

  function buildFeedUi() {
    /* #scheduleCal KPI 옆 구독 버튼 */
    var hero = $('scStats');
    if (hero && !$('sg5FeedBtn')) {
      var row = mk('div', 'sg5fd-row');
      row.innerHTML = '<p><b>한 번 구독하면</b> 새 일정이 폰 달력에 저절로 들어옵니다.</p>'
        + '<button type="button" id="sg5FeedBtn">' + ico('i-calendar', 13) + '구독</button>';
      hero.parentNode.insertBefore(row, hero.nextSibling);
      row.querySelector('#sg5FeedBtn').addEventListener('click', function () { haptic(); openFeedSheet(); });
    }

    /* 설정 › 화면·앱 › 일정 구독 행 */
    var refreshRow = $('sg5SetRefreshRow');
    if (refreshRow && !$('sg5SetFeedRow')) {
      var b = mk('button', 'sg5-set-row');
      b.id = 'sg5SetFeedRow';
      b.type = 'button';
      b.innerHTML = '<svg class="sg5-set-ic"><use href="#i-calendar"></use></svg>'
        + '<span class="sg5-set-row-t">일정 구독<span class="sg5-set-sub">고정 주소로 폰 달력에 자동 반영 · 주소 복사</span></span>'
        + '<span class="sg5-set-chev">›</span>';
      b.addEventListener('click', function () { haptic(); openFeedSheet(); });
      refreshRow.parentNode.insertBefore(b, refreshRow.nextSibling);
    }

    /* #v200DDay 상단 링크 */
    var dd = $('v200DDay');
    if (dd && !dd.querySelector('.sg5fd-dday')) {
      var link = mk('button', 'sg5fd-dday');
      link.type = 'button';
      link.innerHTML = ico('i-calendar', 12) + '사업 일정은 구독으로 받기 ›';
      link.addEventListener('click', function () { haptic(); openFeedSheet(); });
      var desc = dd.querySelector('.section-desc');
      if (desc && desc.parentNode) desc.parentNode.insertBefore(link, desc.nextSibling);
      else dd.insertBefore(link, dd.firstChild);
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     5. ⑩ 차트 읽어 주기 · 플롯 전체 스크럽
     ═══════════════════════════════════════════════════════════════════════ */
  var A11Y_BOX = '.ig-card, .ig3-card, .v230-card, .v234-card, .sg5n-card, .sg5d, .sg5lm, .sg5to, .v223-card, .rg-card';

  function plainOf(el) {
    if (!el) return '';
    var t = el.textContent || '';
    return String(t).replace(/\s+/g, ' ').trim();
  }

  function autoLabel(svg, idxInCard) {
    var card = svg.closest ? svg.closest(A11Y_BOX) : null;
    var base = '';
    if (card) {
      var lead = card.querySelector('.sg5c-lead');
      if (lead) base = plainOf(lead);
      if (!base) {
        var h3 = card.querySelector('h3');
        if (h3) base = plainOf(h3);
      }
      if (!base) {
        var cap = card.querySelector('.v230-cap, .v234-sub, .v230-sub');
        if (cap) base = plainOf(cap);
      }
    }
    if (!base) {
      var sec = svg.closest ? svg.closest('section') : null;
      var h2 = sec && sec.querySelector('h2');
      if (h2) base = plainOf(h2);
    }
    if (!base) base = '이 화면의 그림';
    base = base.replace(/\s*[·:]\s*$/, '').replace(/\.$/, '');
    if (base.length > 110) base = base.slice(0, 108).replace(/[\s,·]$/, '') + '…';
    if (idxInCard > 0) base += ' (그림 ' + (idxInCard + 1) + ')';
    return base;
  }

  function labelCharts() {
    var nodes = D.querySelectorAll('.ig-card svg, .ig3-card svg, .v230-card svg, canvas');
    var done = 0, total = nodes.length;
    var seen = {};
    for (var i = 0; i < total; i++) {
      var el = nodes[i];
      try {
        var card = el.closest ? el.closest(A11Y_BOX) : null;
        var key = card ? (card.id || '') + '#' + (Array.prototype.indexOf.call(card.querySelectorAll('svg, canvas'), el)) : 'r' + i;
        if (el.getAttribute('role') !== 'img') el.setAttribute('role', 'img');
        el.setAttribute('focusable', 'false');
        var has = el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')
          || (el.tagName.toLowerCase() === 'svg' && el.querySelector('title'));
        if (!has) {
          var idx = card ? Array.prototype.indexOf.call(card.querySelectorAll('svg, canvas'), el) : 0;
          el.setAttribute('aria-label', autoLabel(el, idx));
          el.setAttribute('data-sg5a11y', 'auto');
        }
        if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || (el.querySelector && el.querySelector('title'))) done++;
        seen[key] = 1;
      } catch (e) {}
    }
    return { total: total, labeled: done };
  }

  /* ── 스크럽 툴팁 ─────────────────────────────────────────────────────── */
  var TIP = null, tipTimer = 0;
  function tipEl() {
    if (!TIP) {
      TIP = mk('div', 'sg5a-tip');
      TIP.id = 'sg5ATip';
      TIP.setAttribute('role', 'status');
      TIP.setAttribute('aria-live', 'polite');
      D.body.appendChild(TIP);
    }
    return TIP;
  }
  function showTip(html, x, y) {
    var t = tipEl();
    t.innerHTML = html;
    t.classList.add('is-on');
    var w = t.offsetWidth || 200, h = t.offsetHeight || 40;
    var left = Math.max(8, Math.min(window.innerWidth - w - 8, x - w / 2));
    var top = y - h - 12;
    if (top < 8) top = y + 16;
    t.style.left = left + 'px';
    t.style.top = top + 'px';
  }
  function hideTip() { if (TIP) TIP.classList.remove('is-on'); }

  function scrub(el, fn) {
    if (!el || el.__sg5scrub) return;
    el.__sg5scrub = 1;
    var down = false;
    function go(e) {
      var r = el.getBoundingClientRect();
      if (r.width < 4) return;
      var ratio = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      fn(ratio, e);
    }
    el.addEventListener('pointerdown', function (e) {
      down = true;
      try { el.setPointerCapture(e.pointerId); } catch (x) {}
      go(e);
    });
    el.addEventListener('pointermove', function (e) {
      if (!down) return;
      if (e.pointerType === 'mouse' && !(e.buttons & 1)) { down = false; return; }
      go(e);
    });
    function end() { down = false; clearTimeout(tipTimer); tipTimer = setTimeout(hideTip, 900); }
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('pointerleave', function () { if (!down) { clearTimeout(tipTimer); tipTimer = setTimeout(hideTip, 260); } });
  }

  /* A) 분담금 팬차트 — 연도 열 전체 드래그 */
  function bindFanScrub() {
    var host = $('v230FanChart');
    if (!host) return;
    scrub(host, function (ratio, e) {
      var svg = host.querySelector('svg.v230-fan');
      if (!svg) return;
      var cols = svg.querySelectorAll('rect.col[data-year]');
      if (!cols.length) return;
      var best = 0, bestD = 1e9;
      for (var i = 0; i < cols.length; i++) {
        var r = cols[i].getBoundingClientRect();
        var c = r.left + r.width / 2;
        var d = Math.abs(c - e.clientX);
        if (d < bestD) { bestD = d; best = i; }
      }
      var col = cols[best];
      var year = Number(col.getAttribute('data-year'));
      if (host.__sg5year === year) { showTip(host.__sg5tip || '', e.clientX, e.clientY); return; }
      host.__sg5year = year;
      try { col.dispatchEvent(new MouseEvent('click', { bubbles: true })); } catch (x) {}
      var html = String(year);
      try {
        var d = window.SG5V230 && window.SG5V230.fan ? window.SG5V230.fan() : null;
        if (d && d.years && d.series) {
          var i2 = d.years.indexOf(year);
          if (i2 >= 0) {
            html = '<b>' + year + '년</b>\n'
              + '+0% ' + eok(d.series[0][i2].tot) + '\n'
              + '+3% ' + eok(d.series[1][i2].tot) + '\n'
              + '+6% ' + eok(d.series[2][i2].tot);
          }
        }
      } catch (x2) {}
      host.__sg5tip = html;
      showTip(html, e.clientX, e.clientY);
    });
  }

  /* B) 손익분기 곡선 — 플롯 전체 드래그 = 평당가 */
  function bindBeScrub() {
    var box = $('beBox');
    if (!box) return;
    var MIN = 1500, MAX = 2600, STEP = 25;   /* 만 원 단위 */
    scrub(box, function (ratio, e) {
      var P = Math.round((MIN + (MAX - MIN) * ratio) / STEP) * STEP;
      P = Math.max(MIN, Math.min(MAX, P));
      var range = $('beRange');
      if (range) {
        range.value = String(P);
        range.setAttribute('aria-valuetext', '평당 ' + P.toLocaleString() + '만 원');
        try { range.dispatchEvent(new Event('input', { bubbles: true })); } catch (x) {}
      }
      var ratioEl = $('beRatio'), payEl = $('bePay');
      /* 숫자 굴림(rollTo) 중에는 textContent 가 중간값이라, 목표 값(__nrText)을 읽습니다 */
      var rtx = ratioEl ? (ratioEl.__nrText || ratioEl.textContent || '').trim() : '—';
      var ptx = payEl ? (payEl.__nrText || payEl.textContent || '').trim() : '—';
      showTip('<b>평당 ' + P.toLocaleString() + '만 원</b>\n비례율 ' + rtx + '\n내 분담금 ' + ptx, e.clientX, e.clientY);
    });
  }

  /* C) 밀도 축 — 용적률·건폐율 눈금 위 드래그 */
  function bindDensityScrub() {
    var sec = $('sg5Density');
    if (!sec || sec.__sg5scrub2) return;
    sec.__sg5scrub2 = 1;
    sec.querySelectorAll('.sg5d-track').forEach(function (tr, i) {
      var max = i === 0 ? 400 : 100;
      var label = i === 0 ? '용적률' : '건폐율';
      var med = i === 0 ? '부산 중앙값 265.4%' : '부산 중앙값 23.4%';
      scrub(tr, function (ratio, e) {
        var val = (max * ratio);
        var dot = tr.querySelector('.sg5d-scrub');
        if (!dot) { dot = mk('i', 'sg5d-scrub'); tr.appendChild(dot); }
        dot.style.left = (ratio * 100).toFixed(2) + '%';
        var ours = i === 0 ? '288.9%' : '13.4~21.4%';
        showTip('<b>' + label + ' ' + val.toFixed(1) + '%</b>\n우리 구역 ' + ours + ' · ' + med, e.clientX, e.clientY);
      });
    });
  }

  /* D) 토네이도 — 막대 위 드래그 = 그 지점의 부담 변화 */
  function bindTornadoScrub() {
    var host = $('sg5ToRows');
    if (!host) return;
    scrub(host, function (ratio, e) {
      var tr = e.target && e.target.closest ? e.target.closest('.sg5to-track') : null;
      if (!tr) {
        var r = e.clientY;
        host.querySelectorAll('.sg5to-track').forEach(function (x) {
          var b = x.getBoundingClientRect();
          if (r >= b.top && r <= b.bottom) tr = x;
        });
      }
      if (!tr) { hideTip(); return; }
      var idx = Array.prototype.indexOf.call(host.querySelectorAll('.sg5to-track'), tr);
      var rows = (window.SG5V253 && window.SG5V253.tornado) ? window.SG5V253.tornado().rows : null;
      if (!rows || !rows[idx]) return;
      var d = rows[idx];
      var val = d.lo + (d.hi - d.lo) * ratio;
      var sign = val >= 0 ? '+' : '−';
      showTip('<b>' + d.k + ' ' + d.s + '</b>\n' + d.note + '\n부담 ' + sign + man(Math.abs(val)) + '만 원', e.clientX, e.clientY);
    });
  }

  function bindAllScrub() {
    try { bindFanScrub(); } catch (e) {}
    try { bindBeScrub(); } catch (e) {}
    try { bindDensityScrub(); } catch (e) {}
    try { bindTornadoScrub(); } catch (e) {}
  }

  /* ═══════════════════════════════════════════════════════════════════════
     6. 조립
     ═══════════════════════════════════════════════════════════════════════ */
  function addFigureIndex() {
    var ix = window.SG5V253 && window.SG5V253.index;
    if (!ix || !Array.isArray(ix)) return;
    if (ix.some(function (f) { return f.id === 'sg5SiteConditions'; })) return;
    ix.push({ id: 'sg5SiteConditions', cat: '사업', t: '5개 조건', c: '과소필지 77% · 6m 접도 21%' });
    /* #infoGraphic 관찰자(v253)가 목록을 다시 그리도록 신호를 줍니다 */
    var info = $('infoGraphic');
    if (info) {
      var tmp = mk('i');
      tmp.style.display = 'none';
      info.appendChild(tmp);
      setTimeout(function () { try { info.removeChild(tmp); } catch (e) {} }, 60);
    }
  }

  function safe(name, fn) {
    try { fn(); } catch (e) {
      if (window.console && console.warn) console.warn('[v254] ' + name, e && e.message);
    }
  }

  function boot() {
    safe('css', injectCss);
    safe('move', buildMove);
    safe('log', buildLog);
    safe('cond', buildConditions);
    safe('feed', buildFeedUi);
    safe('a11y', labelCharts);
    safe('scrub', bindAllScrub);
    safe('index', addFigureIndex);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 300); });
  else setTimeout(boot, 300);
  window.addEventListener('load', function () { setTimeout(boot, 320); });
  [900, 1700, 2800, 4400, 6500].forEach(function (ms) {
    setTimeout(function () {
      safe('move', buildMove);
      safe('log', buildLog);
      safe('cond', buildConditions);
      safe('feed', buildFeedUi);
      safe('a11y', labelCharts);
      safe('scrub', bindAllScrub);
    }, ms);
  });

  /* 차트가 다시 그려지면 라벨·스크럽을 한 번 더 (팬차트 연도·MY BOX 변경 등) */
  function watch() {
    if (!('MutationObserver' in window)) return;
    var t = 0, last = 0;
    try {
      new MutationObserver(function () {
        if (D.hidden) return;
        var now = Date.now();
        if (now - last < 1500) return;
        clearTimeout(t);
        t = setTimeout(function () {
          last = Date.now();
          safe('a11y', labelCharts);
          safe('scrub', bindAllScrub);
        }, 400);
      }).observe(D.body, { childList: true, subtree: true });
    } catch (e) {}
  }
  setTimeout(watch, 1200);

  window.SG5V254 = {
    version: V,
    feedUrl: FEED_URL,
    moveDates: moveDates,
    moveIcs: function () { return moveIcs(MOVE.date || todayYmd(), MOVE.tenant); },
    moveState: function () { return moveRead(); },
    log: function () { return logRead(); },
    logSum: logSum,
    cond: COND,
    a11y: labelCharts,
    openFeed: openFeedSheet,
    sheetOpen: function () { var b = $('sg5FeedSheet'); return !!(b && b.classList.contains('is-on')); }
  };
})();
