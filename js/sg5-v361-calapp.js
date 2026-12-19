/* ============================================================================
   서금사5구역 안내 — v361 ⑦ 전용 앱(APK) 캘린더 '휴대폰' 넣기
   ----------------------------------------------------------------------------
   전용 앱 WebView 는 blob: 내려받기를 막고
   네이티브 토스트("이 파일은 앱에서 바로 저장할 수 없습니다...")만 띄운다.
   그래서 앱 안에서는 .ics 내려받기(blob:)를 아예 부르지 않고, 대신
     ① 휴대폰 달력 앱에 일정 넣기 (intent: INSERT, 실패하면 구글 캘린더로)
     ② 구글 캘린더에서 열기
     ③ 일정 문구 복사
   세 길로 잇는다. 브라우저 환경은 부르는 쪽(v251·v246·index)이 그대로 .ics 를 쓴다.

   쓰는 법 — 부르는 쪽:
     if (window.SG5CalApp && SG5CalApp.isApp() && SG5CalApp.open({ events: [ev] })) return;
     ... (브라우저: 기존 .ics 다운로드 + '저장했습니다' 토스트)
   ev 는 사이트 공통 일정 모양 { title, y, m, d, start, end, place, desc, p }.
   ========================================================================== */
(function () {
  'use strict';
  if (window.SG5CalApp) return;

  var D = document;
  var WEEK = ['일', '월', '화', '수', '목', '금', '토'];

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(y, m, d) { return '' + y + pad(m) + pad(d); }
  function nextDay(y, m, d) {
    var t = new Date(y, m - 1, d + 1);
    return ymd(t.getFullYear(), t.getMonth() + 1, t.getDate());
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function plain(s) {
    return String(s == null ? '' : s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  /* ── 환경 ──────────────────────────────────────────────────── */
  function isApp() {
    var b = window.SG5Android;
    if (!b) return false;
    try {
      return typeof b.getAppVersionName === 'function'
        || typeof b.shareImages === 'function'
        || typeof b.isMorningPushEnabled === 'function';
    } catch (e) { return false; }
  }

  /* ── 일정 → 앱·구글 캘린더용 값 ────────────────────────────── */
  function dateParts(ev) {
    var s = String(ev.date || '');
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
      return { y: +s.slice(0, 4), m: +s.slice(5, 7), d: +s.slice(8, 10), fromString: true };
    }
    return { y: +ev.y, m: +ev.m || 1, d: +ev.d || 1, fromString: false };
  }
  function titleOf(ev) { return plain(ev.title || ev.label); }
  function specOf(ev) {
    var dt = dateParts(ev), y = dt.y, m = dt.m, d = dt.d;
    var sp = { title: titleOf(ev) || '일정', place: plain(ev.place), desc: plain(ev.desc || ev.note), allDay: true };
    var dayLike = (ev.p === 'day' || dt.fromString || ev.p === 'half');
    if (dayLike && ev.start) {
      var a = String(ev.start).split(':'), b = String(ev.end || ev.start).split(':');
      var h1 = +a[0] || 0, n1 = +a[1] || 0, h2 = +b[0] || 0, n2 = +b[1] || 0;
      sp.allDay = false;
      sp.sMs = new Date(y, m - 1, d, h1, n1, 0, 0).getTime();
      sp.eMs = new Date(y, m - 1, d, h2, n2, 0, 0).getTime();
      if (sp.eMs <= sp.sMs) sp.eMs = sp.sMs + 3600000;
      sp.gcal = ymd(y, m, d) + 'T' + pad(h1) + pad(n1) + '00/' + ymd(y, m, d) + 'T' + pad(h2) + pad(n2) + '00';
      sp.when = y + '. ' + pad(m) + '. ' + pad(d) + '. (' + WEEK[new Date(y, m - 1, d).getDay()] + ') '
        + a[0] + ':' + (a[1] || '00') + (ev.end ? '~' + b[0] + ':' + (b[1] || '00') : '');
    } else if (dayLike) {
      sp.sMs = new Date(y, m - 1, d, 0, 0, 0, 0).getTime();
      sp.eMs = sp.sMs + 86400000;
      sp.gcal = ymd(y, m, d) + '/' + nextDay(y, m, d);
      sp.when = y + '. ' + pad(m) + '. ' + pad(d) + '. (' + WEEK[new Date(y, m - 1, d).getDay()] + ')';
    } else {
      var nm = m === 12 ? { y: y + 1, m: 1 } : { y: y, m: m + 1 };
      sp.sMs = new Date(y, m - 1, 1, 0, 0, 0, 0).getTime();
      sp.eMs = sp.sMs + 86400000;
      sp.gcal = ymd(y, m, 1) + '/' + ymd(nm.y, nm.m, 1);
      sp.when = y + '. ' + pad(m) + '. (월 단위)';
    }
    return sp;
  }

  function gcalOf(sp) {
    var q = [
      'action=TEMPLATE',
      'text=' + encodeURIComponent(sp.title),
      'dates=' + sp.gcal,
      'ctz=Asia/Seoul',
      'details=' + encodeURIComponent((sp.desc ? sp.desc + '\n\n' : '') + '서금사5구역 안내 페이지 · ' + pageUrl())
    ];
    if (sp.place) q.push('location=' + encodeURIComponent(sp.place));
    return 'https://calendar.google.com/calendar/render?' + q.join('&');
  }

  /* 전용 앱: WebView 의 shouldOverrideUrlLoading 이 intent: 를 가로채 startActivity 한다.
     달력 앱이 없으면 browser_fallback_url(구글 캘린더)로 넘어간다. */
  function intentOf(sp) {
    var q = [
      'action=android.intent.action.INSERT',
      'type=vnd.android.cursor.item/event',
      'S.title=' + encodeURIComponent(sp.title),
      'l.beginTime=' + sp.sMs,
      'l.endTime=' + sp.eMs
    ];
    if (sp.place) q.push('S.eventLocation=' + encodeURIComponent(sp.place));
    if (sp.desc) q.push('S.description=' + encodeURIComponent(sp.desc));
    q.push('S.browser_fallback_url=' + encodeURIComponent(gcalOf(sp)));
    return 'intent:#Intent;' + q.join(';') + ';end';
  }

  function pageUrl() {
    try {
      if (typeof window.sg5LiveBase === 'function') return window.sg5LiveBase() + '#scheduleCal';
      return location.origin + '/#scheduleCal';
    } catch (e) { return 'https://kikikikida-source.github.io/seogeumsa5-guide/#scheduleCal'; }
  }

  /* ── 문구 복사 ─────────────────────────────────────────────── */
  function copyTextOf(list) {
    var out = [];
    if (list.length === 1) {
      var sp = specOf(list[0]);
      out.push(sp.title, sp.when);
      if (sp.place) out.push('장소: ' + sp.place);
      if (sp.desc) out.push(sp.desc);
    } else {
      out.push('서금사5구역 주요 일정 ' + list.length + '건', '');
      list.forEach(function (ev) {
        var s = specOf(ev);
        out.push('• ' + s.when + '  ' + s.title);
      });
    }
    out.push('', '서금사5구역 안내 페이지 · ' + pageUrl());
    return out.join('\n');
  }

  function copy(text, done) {
    function legacy() {
      try {
        var ta = D.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        ta.style.opacity = '0';
        D.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = D.execCommand('copy'); } catch (e) { ok = false; }
        D.body.removeChild(ta);
        if (done) done(ok);
      } catch (e) { if (done) done(false); }
    }
    try {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { if (done) done(true); }, legacy);
        return;
      }
    } catch (e) {}
    legacy();
  }

  /* ── 토스트 ────────────────────────────────────────────────── */
  var toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) {
      toastEl = D.createElement('div');
      toastEl.className = 'sg5calq-toast';
      toastEl.setAttribute('role', 'status');
      D.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2400);
  }

  /* ── 시트 ──────────────────────────────────────────────────── */
  var CSS = `
.sg5calq{position:fixed;left:0;right:0;top:0;bottom:0;z-index:2147483000;display:flex;flex-direction:column;
  align-items:center;justify-content:flex-end;background:rgba(0,0,0,.34);opacity:0;
  transition:opacity .2s ease;-webkit-tap-highlight-color:transparent;padding:0 8px}
.sg5calq.is-on{opacity:1}
.sg5calq .pn{width:100%;max-width:440px;border-radius:22px;overflow:hidden;background:#fff;
  transform:translateY(14px);transition:transform .24s cubic-bezier(.2,.85,.25,1);
  margin-bottom:8px;box-shadow:0 18px 44px rgba(0,0,0,.24)}
.sg5calq.is-on .pn{transform:none}
.sg5calq .hd{padding:15px 20px 12px;text-align:center;border-bottom:.5px solid rgba(60,60,67,.14)}
.sg5calq .hd b{display:block;font-size:15px;font-weight:800;letter-spacing:-.02em;color:#0B0E13}
.sg5calq .hd span{display:block;margin-top:3px;font-size:12.5px;font-weight:600;letter-spacing:-.01em;color:#5B6270}
.sg5calq .op{display:flex;align-items:center;gap:12px;width:100%;border:0;background:transparent;
  padding:11px 20px;min-height:56px;font:inherit;font-size:14.5px;font-weight:800;letter-spacing:-.02em;
  color:#0B0E13;text-align:left;cursor:pointer;border-bottom:.5px solid rgba(60,60,67,.10)}
.sg5calq .op:last-child{border-bottom:0}
.sg5calq .op svg{width:22px;height:22px;flex:none;color:#007AFF}
.sg5calq .op > span{display:block;min-width:0}
.sg5calq .op em{display:block;font-style:normal;font-size:11.5px;font-weight:600;letter-spacing:0;color:#8A909B;margin-top:1px}
.sg5calq .op:active{background:#F2F2F7}
.sg5calq .cls{width:100%;max-width:440px;border:0;border-radius:22px;background:#fff;min-height:54px;
  margin-bottom:calc(8px + env(safe-area-inset-bottom));font:inherit;font-size:16px;font-weight:800;
  color:#007AFF;cursor:pointer;box-shadow:0 10px 26px rgba(0,0,0,.18)}
.sg5calq .cls:active{background:#F2F2F7}
.sg5calq-toast{position:fixed;left:50%;bottom:96px;z-index:2147483001;transform:translate(-50%,10px);
  max-width:min(88vw,420px);padding:11px 18px;border-radius:14px;background:rgba(28,28,30,.94);color:#fff;
  font-size:13.5px;font-weight:700;letter-spacing:-.01em;line-height:1.4;text-align:center;
  opacity:0;pointer-events:none;transition:opacity .18s,transform .18s}
.sg5calq-toast.is-on{opacity:1;transform:translate(-50%,0)}
:root[data-theme="dark"] .sg5calq .pn,
:root[data-theme="dark"] .sg5calq .cls{background:#1C1C1E}
:root[data-theme="dark"] .sg5calq .hd{border-bottom-color:rgba(255,255,255,.14)}
:root[data-theme="dark"] .sg5calq .hd b{color:#F2F2F7}
:root[data-theme="dark"] .sg5calq .hd span{color:#A6ACB8}
:root[data-theme="dark"] .sg5calq .op{color:#F2F2F7;border-bottom-color:rgba(255,255,255,.10)}
:root[data-theme="dark"] .sg5calq .op svg,
:root[data-theme="dark"] .sg5calq .cls{color:#0A84FF}
:root[data-theme="dark"] .sg5calq .op:active,
:root[data-theme="dark"] .sg5calq .cls:active{background:#2C2C2E}
`;

  function style() {
    if (D.getElementById('sg5CalqCss')) return;
    var st = D.createElement('style');
    st.id = 'sg5CalqCss';
    st.textContent = CSS;
    D.head.appendChild(st);
  }

  var sheet = null, onKey = null;

  function ico(kind) {
    if (kind === 'phone') {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/><path d="M9 14.5h6"/></svg>';
    }
    if (kind === 'gcal') {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 4h6v6M20 4l-8.5 8.5M18 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8.5" y="8.5" width="12" height="12" rx="3"/><path d="M15.5 5.5H6a2.5 2.5 0 0 0-2.5 2.5v9.5"/></svg>';
  }

  function close() {
    if (!sheet) return;
    sheet.classList.remove('is-on');
    if (onKey) { D.removeEventListener('keydown', onKey); onKey = null; }
    var el = sheet;
    sheet = null;
    try {
      if (!D.querySelector('.ica-sheet.is-open')) D.body.style.overflow = '';
    } catch (e) {}
    setTimeout(function () {
      try { el.parentNode.removeChild(el); } catch (e) {}
      try {
        if (!D.querySelector('.sg5calq') && !D.querySelector('.ica-sheet.is-open')) D.body.style.overflow = '';
      } catch (e) {}
    }, 220);
  }

  /* 월 단위(날짜 미정) 일정은 그 달 마지막 날로 놓아, 확정 날짜 일정이 먼저 오게 한다 */
  function todayMs() {
    var d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime();
  }
  function keyOf(ev) {
    var dt = dateParts(ev), y = dt.y, m = dt.m, d = dt.d;
    if (!dt.fromString && ev.p !== 'day') d = new Date(y, m, 0).getDate();
    return new Date(y, m - 1, d).getTime();
  }

  /* events: 사이트 공통 일정 배열. 여러 건이면 가장 가까운 일정을 시트 머리에 쓴다. */
  function open(opts) {
    var list = ((opts && opts.events) || []).filter(function (e) { return e && titleOf(e) && (e.y || e.date); });
    if (!list.length) return false;
    list = list.slice().sort(function (a, b) {
      var pa = keyOf(a) < todayMs(), pb = keyOf(b) < todayMs();
      if (pa !== pb) return pa ? 1 : -1;      /* 지난 일정은 뒤로 */
      return keyOf(a) - keyOf(b);
    });
    var main = list[0], sp = specOf(main);

    style();
    if (sheet) close();

    var sub = list.length > 1
      ? list.length + '건 · 가장 가까운 일정부터 하나씩 넣을 수 있어요'
      : sp.when;
    var head = list.length > 1 ? (sp.when + ' · ' + sp.title) : sp.title;

    sheet = D.createElement('div');
    sheet.className = 'sg5calq';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-label', '휴대폰 달력에 넣기');
    sheet.innerHTML =
      '<div class="pn">'
      + '<div class="hd"><b>' + esc(head) + '</b><span>' + esc(sub) + '</span></div>'
      + '<button type="button" class="op" data-sg5calq="phone">' + ico('phone')
      + '<span>휴대폰 달력에 추가<em>달력 앱이 열리고 저장을 누르면 들어갑니다</em></span></button>'
      + '<button type="button" class="op" data-sg5calq="gcal">' + ico('gcal')
      + '<span>구글 캘린더에서 열기</span></button>'
      + '<button type="button" class="op" data-sg5calq="copy">' + ico('copy')
      + '<span>일정 문구 복사</span></button>'
      + '</div>'
      + '<button type="button" class="cls" data-sg5calq="close">닫기</button>';

    D.body.appendChild(sheet);
    D.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { if (sheet) sheet.classList.add('is-on'); });

    sheet.addEventListener('click', function (e) {
      var t = e.target;
      if (t === sheet) { close(); return; }
      var btn = t.closest ? t.closest('[data-sg5calq]') : null;
      if (!btn) return;
      var what = btn.getAttribute('data-sg5calq');
      if (what === 'close') { close(); return; }
      if (what === 'phone') {
        close();
        try { location.href = intentOf(sp); } catch (err) {}
        return;
      }
      if (what === 'gcal') {
        close();
        try { location.href = gcalOf(sp); } catch (err) {}
        return;
      }
      if (what === 'copy') {
        close();
        copy(copyTextOf(list), function (ok) {
          toast(ok ? '일정 문구를 복사했습니다. 달력 앱에 붙여 넣으세요.' : '복사하지 못했습니다. 일정을 길게 눌러 복사해 주세요.');
        });
      }
    });

    onKey = function (e) { if (e.key === 'Escape') close(); };
    D.addEventListener('keydown', onKey);
    return true;
  }

  window.SG5CalApp = {
    version: 'v361',
    isApp: isApp,
    open: open,
    specOf: specOf,
    gcalOf: gcalOf,
    intentOf: intentOf,
    close: close
  };
})();
