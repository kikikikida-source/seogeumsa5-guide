/* ============================================================================
   서금사5구역 안내 — v251 ③ 애플 iOS 캘린더 (월간) + 내 일정 + 휴대폰 달력 연동
   - #scheduleCal 안에서 기존 타임라인(scTl)은 '목록'으로 그대로 쓰고,
     기본 화면을 애플 캘린더식 월간 그리드로 바꾼다.
   - 카테고리: 전체 · 총회/간담회 · 인가/공고 · 주변 입주 · 내 일정
   - 내 일정은 localStorage(sg5.schedule.mine.v1)에만 저장한다.
   - 단방향 연동: .ics 파일(공유/다운로드) + 구글 캘린더 템플릿 링크
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v251cal) return;
  window.__sg5v251cal = 1;

  var D = document;
  var HOST = D.getElementById('scheduleCal');
  if (!HOST) return;

  var KEY = 'sg5.schedule.mine.v1';
  var WEEK = ['일', '월', '화', '수', '목', '금', '토'];
  var PAGE = 'https://seogeumsa5-guide.app/#scheduleCal';
  var CAT = {
    notice: { name: '인가·공고', color: '#0A84FF' },
    meeting: { name: '총회·간담회', color: '#FF9500' },
    supply: { name: '주변 입주', color: '#30B0C7' },
    mine: { name: '내 일정', color: '#34C759' }
  };
  var CHIPS = [
    ['all', '전체'], ['meeting', '총회·간담회'], ['notice', '인가·공고'],
    ['supply', '주변 입주'], ['mine', '내 일정']
  ];

  var today = new Date();
  var T = { y: today.getFullYear(), m: today.getMonth() + 1, d: today.getDate() };

  var S = {
    filter: 'all',
    y: T.y, m: T.m,
    sel: fmt(T.y, T.m, T.d),
    mode: 'month'
  };

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(y, m, d) { return y + '-' + pad(m) + '-' + pad(d); }
  function daysIn(y, m) { return new Date(y, m, 0).getDate(); }
  function dow(y, m, d) { return new Date(y, m - 1, d).getDay(); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function $(sel, root) { return (root || HOST).querySelector(sel); }

  /* ── 내 일정 저장소 ─────────────────────────────────────────── */
  function loadMine() {
    try {
      var a = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(a) ? a.filter(function (x) { return x && x.date; }) : [];
    } catch (e) { return []; }
  }
  function saveMine(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  }
  function mineAsEvents() {
    return loadMine().map(function (x) {
      return {
        id: 'mine-' + x.id, mine: true, kind: 'mine', cat: 'mine',
        p: 'day', y: +x.date.slice(0, 4), m: +x.date.slice(5, 7), d: +x.date.slice(8, 10),
        when: x.date.replace(/-/g, '. ') + (x.start ? ' ' + x.start : ''),
        title: x.title, desc: x.memo || '', start: x.start || '', end: x.end || '',
        place: x.place || '', raw: x
      };
    });
  }

  /* ── 사이트 일정 ───────────────────────────────────────────── */
  function siteEvents() {
    var ev = (window.sg5Calendar && window.sg5Calendar.events) || [];
    return ev.map(function (e) {
      var cat = e.kind === 'supply' ? 'supply'
        : (/총회|선거|간담회|회의/.test(String(e.title || '')) ? 'meeting' : 'notice');
      return {
        id: e.id, kind: e.kind, cat: cat, p: e.p, y: e.y, m: e.m, d: e.d,
        when: e.when, title: e.title, desc: e.desc, kv: e.kv, src: e.src, state: e.state
      };
    });
  }

  function allEvents() { return siteEvents().concat(mineAsEvents()); }
  function inCat(ev) { return S.filter === 'all' || ev.cat === S.filter; }

  function eventsOn(y, m, d) {
    return allEvents().filter(function (e) {
      return inCat(e) && e.p === 'day' && e.y === y && e.m === m && e.d === d;
    }).sort(function (a, b) { return (a.start || '99:99').localeCompare(b.start || '99:99'); });
  }
  function monthLong(y, m) {
    return allEvents().filter(function (e) {
      return inCat(e) && e.p !== 'day' && e.y === y && e.m === m;
    });
  }

  /* ── .ics ──────────────────────────────────────────────────── */
  function icsEsc(s) {
    return String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/;/g, '\\;')
      .replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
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
  function stamp() {
    var d = new Date();
    return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + 'T' +
      pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) + 'Z';
  }
  function ymd(y, m, d) { return '' + y + pad(m) + pad(d); }
  function nextDay(y, m, d) {
    var t = new Date(y, m - 1, d + 1);
    return ymd(t.getFullYear(), t.getMonth() + 1, t.getDate());
  }

  function icsOf(ev) {
    var st = stamp(), lines = ['BEGIN:VCALENDAR', 'VERSION:2.0',
      'PRODID:-//seogeumsa5-guide//schedule-calendar//KO', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'X-WR-CALNAME:' + icsEsc(ev.title || '일정'), 'X-WR-TIMEZONE:Asia/Seoul'];
    lines.push('BEGIN:VEVENT');
    lines.push('UID:sg5-' + (ev.id || Math.random().toString(36).slice(2)) + '@seogeumsa5-guide');
    lines.push('DTSTAMP:' + st);
    if (ev.p === 'day') {
      if (ev.start) {
        var s1 = ev.start.replace(':', ''), e1 = (ev.end || ev.start).replace(':', '');
        lines.push('DTSTART;TZID=Asia/Seoul:' + ymd(ev.y, ev.m, ev.d) + 'T' + s1 + '00');
        lines.push('DTEND;TZID=Asia/Seoul:' + ymd(ev.y, ev.m, ev.d) + 'T' + e1 + '00');
      } else {
        lines.push('DTSTART;VALUE=DATE:' + ymd(ev.y, ev.m, ev.d));
        lines.push('DTEND;VALUE=DATE:' + nextDay(ev.y, ev.m, ev.d));
      }
    } else {
      lines.push('DTSTART;VALUE=DATE:' + ymd(ev.y, ev.m, 1));
      var nm = ev.m === 12 ? { y: ev.y + 1, m: 1 } : { y: ev.y, m: ev.m + 1 };
      lines.push('DTEND;VALUE=DATE:' + ymd(nm.y, nm.m, 1));
    }
    var desc = String(ev.desc || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    var extra = [];
    if (ev.place) extra.push('장소: ' + ev.place);
    if (ev.kv) ev.kv.forEach(function (p) { extra.push(p[0] + ': ' + p[1]); });
    if (ev.src && ev.src.t) extra.push('근거: ' + ev.src.t);
    extra.push('', '서금사5구역 안내 페이지 · ' + PAGE);
    lines.push('SUMMARY:' + icsEsc((ev.cat === 'supply' ? '[입주] ' : ev.cat === 'mine' ? '' : '[서금사5] ') + ev.title));
    lines.push('DESCRIPTION:' + icsEsc([desc].concat(extra).join('\n')));
    if (ev.place) lines.push('LOCATION:' + icsEsc(ev.place));
    lines.push('CATEGORIES:' + icsEsc(CAT[ev.cat] ? CAT[ev.cat].name : '일정'));
    lines.push('TRANSP:' + (ev.p === 'day' ? 'OPAQUE' : 'TRANSPARENT'));
    lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(ev.title),
      'TRIGGER:-PT9H', 'END:VALARM');
    lines.push('END:VEVENT', 'END:VCALENDAR');
    return lines.map(fold).join('\r\n') + '\r\n';
  }

  function gcalUrl(ev) {
    var dates;
    if (ev.p === 'day') {
      if (ev.start) {
        dates = ymd(ev.y, ev.m, ev.d) + 'T' + ev.start.replace(':', '') + '00/'
          + ymd(ev.y, ev.m, ev.d) + 'T' + (ev.end || ev.start).replace(':', '') + '00';
      } else {
        dates = ymd(ev.y, ev.m, ev.d) + '/' + nextDay(ev.y, ev.m, ev.d);
      }
    } else {
      var nm = ev.m === 12 ? { y: ev.y + 1, m: 1 } : { y: ev.y, m: ev.m + 1 };
      dates = ymd(ev.y, ev.m, 1) + '/' + ymd(nm.y, nm.m, 1);
    }
    var desc = String(ev.desc || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    var q = [
      'action=TEMPLATE',
      'text=' + encodeURIComponent(ev.title || '일정'),
      'dates=' + dates,
      'ctz=Asia/Seoul',
      'details=' + encodeURIComponent(desc + '\n\n서금사5구역 안내 페이지 · ' + PAGE)
    ];
    if (ev.place) q.push('location=' + encodeURIComponent(ev.place));
    return 'https://calendar.google.com/calendar/render?' + q.join('&');
  }

  function fileName(ev) {
    return 'seogeumsa5-' + String(ev.title || '일정').replace(/[\\/:*?"<>|\s]+/g, '').slice(0, 22) + '.ics';
  }

  function downloadIcs(ev) {
    var blob = new Blob([icsOf(ev)], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = D.createElement('a');
    a.href = url; a.download = fileName(ev); a.style.display = 'none';
    D.body.appendChild(a); a.click();
    setTimeout(function () {
      try { D.body.removeChild(a); } catch (e) {}
      URL.revokeObjectURL(url);
    }, 1500);
  }

  function addToPhone(ev) {
    var text = icsOf(ev), name = fileName(ev);
    try {
      var file = new File([text], name, { type: 'text/calendar' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: ev.title }).catch(function () { downloadIcs(ev); toast('캘린더 파일을 저장했습니다. 열어서 일정을 추가하세요.'); });
        return;
      }
    } catch (e) {}
    downloadIcs(ev);
    toast('캘린더 파일을 저장했습니다. 알림에서 열면 휴대폰 달력에 들어갑니다.');
  }

  /* ── 토스트 ────────────────────────────────────────────────── */
  var toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) {
      toastEl = D.createElement('div');
      toastEl.className = 'ica-toast';
      toastEl.setAttribute('role', 'status');
      D.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2800);
  }

  /* ── CSS ───────────────────────────────────────────────────── */
  var CSS = `
#scheduleCal{
  --ica-ink:#0B0E13;--ica-ink2:#5B6270;--ica-ink3:#8A909B;--ica-hair:rgba(60,60,67,.13);
  --ica-bg:#fff;--ica-soft:#F2F2F7;--ica-blue:#007AFF;--ica-red:#FF3B30;
}
:root[data-theme="dark"] #scheduleCal{
  --ica-ink:#F2F2F7;--ica-ink2:#A6ACB8;--ica-ink3:#7C828E;--ica-hair:rgba(255,255,255,.14);
  --ica-bg:#1C1C1E;--ica-soft:#2C2C2E;--ica-blue:#0A84FF;--ica-red:#FF453A;
}
#scheduleCal #scIosBar{display:flex;align-items:center;gap:8px;margin:2px 0 10px}
#scheduleCal .ica-seg{display:inline-flex;background:var(--ica-soft);border-radius:10px;padding:2px;gap:2px}
#scheduleCal .ica-seg button{border:0;background:transparent;font:inherit;font-size:12.5px;font-weight:800;
  letter-spacing:-.02em;color:var(--ica-ink2);padding:6px 13px;border-radius:8px;cursor:pointer;transition:.18s}
#scheduleCal .ica-seg button[aria-selected="true"]{background:var(--ica-bg);color:var(--ica-ink);
  box-shadow:0 1px 3px rgba(16,24,40,.16)}
#scheduleCal .ica-add{margin-left:auto;border:0;background:var(--ica-blue);color:#fff;font:inherit;font-size:12.5px;
  font-weight:800;letter-spacing:-.02em;padding:8px 13px;border-radius:999px;cursor:pointer;
  display:inline-flex;align-items:center;gap:4px;box-shadow:0 4px 12px rgba(0,122,255,.28);transition:transform .15s}
#scheduleCal .ica-add:active{transform:scale(.95)}
#scheduleCal .ica-add svg{width:13px;height:13px}
#scheduleCal.ica-list .sc-tools .sc-view{display:none!important}
#scheduleCal.ica-month .sc-tools{display:none!important}
#scheduleCal.ica-month #scTl{display:none!important}
#scheduleCal #scCal{display:none!important}
#scheduleCal.ica-list #scIosCal{display:none!important}

#scheduleCal #scIosCal{background:var(--ica-bg);border:.5px solid var(--ica-hair);border-radius:18px;
  padding:12px 10px 10px;box-shadow:0 1px 2px rgba(16,24,40,.05)}
:root[data-theme="dark"] #scheduleCal #scIosCal{box-shadow:none}
#scheduleCal .ica-h{display:flex;align-items:center;gap:6px;padding:0 4px 8px}
#scheduleCal .ica-title{font-size:16.5px;font-weight:800;letter-spacing:-.035em;color:var(--ica-ink);
  white-space:nowrap;display:flex;align-items:baseline;gap:5px;min-width:0}
#scheduleCal .ica-title small{font-size:11px;font-weight:700;color:var(--ica-ink3);letter-spacing:0;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#scheduleCal .ica-nav{margin-left:auto;display:flex;align-items:center;gap:3px}
#scheduleCal .ica-nav button{border:0;background:var(--ica-soft);color:var(--ica-ink2);width:28px;height:28px;
  border-radius:9px;display:grid;place-items:center;cursor:pointer;font:inherit}
#scheduleCal .ica-nav button:active{transform:scale(.92)}
#scheduleCal .ica-nav button svg{width:13px;height:13px}
#scheduleCal .ica-nav .ica-today{width:auto;padding:0 10px;font-size:11.5px;font-weight:800;letter-spacing:-.02em;
  color:var(--ica-blue)}
#scheduleCal .ica-catbar{display:flex;flex-wrap:wrap;gap:5px;padding:0 2px 10px}
#scheduleCal .ica-catbar::-webkit-scrollbar{display:none}
#scheduleCal .ica-cat{flex:0 0 auto;border:.5px solid var(--ica-hair);background:transparent;color:var(--ica-ink2);
  font:inherit;font-size:11px;font-weight:800;letter-spacing:-.02em;padding:5px 9px;border-radius:999px;cursor:pointer;
  display:inline-flex;align-items:center;gap:4px;transition:.16s}
#scheduleCal .ica-cat i{width:6px;height:6px;border-radius:50%;display:block}
#scheduleCal .ica-cat[aria-pressed="true"]{background:var(--ica-ink);border-color:var(--ica-ink);color:var(--ica-bg)}
#scheduleCal .ica-wk{display:grid;grid-template-columns:repeat(7,1fr);padding:2px 0 2px;border-bottom:.5px solid var(--ica-hair)}
#scheduleCal .ica-wk span{text-align:center;font-size:10.5px;font-weight:800;color:var(--ica-ink3);letter-spacing:.02em}
#scheduleCal .ica-wk span:first-child{color:#FF3B30}
#scheduleCal .ica-wk span:last-child{color:#0A84FF}
#scheduleCal .ica-grid{display:grid;grid-template-columns:repeat(7,1fr);padding-top:4px}
#scheduleCal .ica-cell{position:relative;border:0;background:transparent;font:inherit;color:var(--ica-ink);
  display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px;
  padding:4px 0 5px;cursor:pointer;border-radius:10px;min-height:44px}
#scheduleCal .ica-cell .n{width:27px;height:27px;border-radius:50%;display:grid;place-items:center;
  font-size:13px;font-weight:600;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
#scheduleCal .ica-cell.is-out{color:var(--ica-ink3);opacity:.5}
#scheduleCal .ica-cell.is-today .n{background:var(--ica-red);color:#fff;font-weight:800}
#scheduleCal .ica-cell.is-today.is-sel .n{background:var(--ica-red);color:#fff;box-shadow:0 0 0 2px rgba(0,122,255,.5)}
#scheduleCal .ica-cell.is-sel:not(.is-today) .n{background:rgba(0,122,255,.14);color:var(--ica-blue);font-weight:800}
:root[data-theme="dark"] #scheduleCal .ica-cell.is-sel .n{background:rgba(10,132,255,.24);color:#8CC4FF}
#scheduleCal .ica-cell.is-sel{background:rgba(0,122,255,.05)}
#scheduleCal .ica-dots{display:flex;gap:2.5px;height:5px;align-items:center}
#scheduleCal .ica-dots i{width:4.5px;height:4.5px;border-radius:50%;display:block}
#scheduleCal .ica-day{margin-top:10px;border-top:.5px solid var(--ica-hair);padding-top:9px}
#scheduleCal .ica-daytitle{display:flex;align-items:center;gap:6px;margin:0 2px 7px;font-size:12.5px;font-weight:800;
  letter-spacing:-.02em;color:var(--ica-ink)}
#scheduleCal .ica-daytitle small{font-weight:700;color:var(--ica-ink3);font-size:11px}
#scheduleCal .ica-daytitle .ica-dayadd{margin-left:auto;border:0;background:transparent;color:var(--ica-blue);
  font:inherit;font-size:11.5px;font-weight:800;cursor:pointer;padding:2px 2px}
#scheduleCal .ica-ev{display:flex;align-items:flex-start;gap:8px;padding:8px 9px;border-radius:12px;
  background:var(--ica-soft);margin-bottom:6px}
#scheduleCal .ica-ev .bar{width:3px;border-radius:99px;align-self:stretch;flex:none}
#scheduleCal .ica-ev .bd{flex:1;min-width:0}
#scheduleCal .ica-ev b{display:block;font-size:12.5px;font-weight:800;letter-spacing:-.02em;line-height:1.35;
  word-break:keep-all;color:var(--ica-ink)}
#scheduleCal .ica-ev span{display:block;font-size:11px;font-weight:600;color:var(--ica-ink2);margin-top:1px;
  letter-spacing:-.01em}
#scheduleCal .ica-ev .go{border:.5px solid var(--ica-hair);background:var(--ica-bg);color:var(--ica-ink2);
  font:inherit;font-size:10.5px;font-weight:800;padding:5px 8px;border-radius:8px;cursor:pointer;flex:none;
  white-space:nowrap;letter-spacing:-.02em}
#scheduleCal .ica-ev .go:active{transform:scale(.95)}
#scheduleCal .ica-empty{padding:10px 12px;text-align:center;font-size:11.5px;font-weight:600;color:var(--ica-ink3);
  background:var(--ica-soft);border-radius:12px;line-height:1.5}
#scheduleCal .ica-legend{display:flex;flex-wrap:wrap;gap:8px 10px;padding:9px 3px 0;font-size:10.5px;
  font-weight:700;color:var(--ica-ink3);letter-spacing:-.01em}
#scheduleCal .ica-legend span{display:inline-flex;align-items:center;gap:4px}
#scheduleCal .ica-legend i{width:6px;height:6px;border-radius:50%;display:block}
#scheduleCal .ica-hint{font-size:10.5px;line-height:1.5;color:var(--ica-ink3);padding:8px 3px 0;letter-spacing:-.01em}

/* 시트 */
.ica-sheet{position:fixed;inset:0;z-index:2147483100;display:none}
.ica-sheet.is-open{display:block}
.ica-sheet .bd{position:absolute;inset:0;background:rgba(8,12,20,.42);backdrop-filter:blur(2px);
  -webkit-backdrop-filter:blur(2px);opacity:0;transition:opacity .24s}
.ica-sheet.is-open .bd{opacity:1}
.ica-sheet .pn{position:absolute;left:0;right:0;bottom:0;background:#fff;border-radius:22px 22px 0 0;
  padding:8px 16px calc(16px + env(safe-area-inset-bottom));max-height:88vh;overflow-y:auto;
  transform:translateY(12px);opacity:0;transition:transform .3s cubic-bezier(.22,1,.36,1),opacity .22s;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Apple SD Gothic Neo","Pretendard","Noto Sans KR",system-ui,sans-serif;
  color:#0B0E13;max-width:560px;margin:0 auto}
.ica-sheet.is-open .pn{transform:translateY(0);opacity:1}
:root[data-theme="dark"] .ica-sheet .pn{background:#1C1C1E;color:#F2F2F7}
.ica-sheet .grab{width:38px;height:4px;border-radius:99px;background:#C7C7CC;margin:0 auto 10px}
:root[data-theme="dark"] .ica-sheet .grab{background:#3A3A3C}
.ica-sheet h3{margin:0 0 2px;font-size:17px;font-weight:800;letter-spacing:-.03em}
.ica-sheet .sub{margin:0 0 12px;font-size:11.5px;font-weight:600;color:#8A909B;letter-spacing:-.01em}
.ica-sheet label{display:block;font-size:11px;font-weight:800;color:#8A909B;letter-spacing:.01em;margin:10px 0 5px}
.ica-sheet input,.ica-sheet textarea{width:100%;box-sizing:border-box;border:.5px solid rgba(60,60,67,.18);
  background:#F7F7FA;border-radius:11px;padding:11px 12px;font:inherit;font-size:14px;color:inherit;
  -webkit-appearance:none;appearance:none}
:root[data-theme="dark"] .ica-sheet input,:root[data-theme="dark"] .ica-sheet textarea{background:#2C2C2E;
  border-color:rgba(255,255,255,.16)}
.ica-sheet textarea{min-height:64px;resize:vertical;line-height:1.45}
.ica-sheet .row{display:flex;gap:8px}
.ica-sheet .row>div{flex:1;min-width:0}
.ica-sheet .acts{display:flex;gap:8px;margin-top:16px}
.ica-sheet .acts button{flex:1;border:0;font:inherit;font-size:14px;font-weight:800;letter-spacing:-.02em;
  padding:13px 10px;border-radius:13px;cursor:pointer;transition:transform .14s}
.ica-sheet .acts button:active{transform:scale(.97)}
.ica-sheet .acts .save{background:#007AFF;color:#fff}
.ica-sheet .acts .del{background:rgba(255,59,48,.12);color:#FF3B30;flex:0 0 84px}
.ica-sheet .acts .cancel{background:rgba(118,118,128,.12);color:#5B6270;flex:0 0 84px}
:root[data-theme="dark"] .ica-sheet .acts .cancel{background:rgba(255,255,255,.1);color:#C9CDD5}
.ica-sheet .link{display:flex;gap:8px;margin-top:12px}
.ica-sheet .link a,.ica-sheet .link button{flex:1;text-align:center;text-decoration:none;border:.5px solid rgba(60,60,67,.16);
  background:#fff;color:#0B0E13;font:inherit;font-size:12px;font-weight:800;letter-spacing:-.02em;padding:11px 8px;
  border-radius:12px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:5px}
:root[data-theme="dark"] .ica-sheet .link a,:root[data-theme="dark"] .ica-sheet .link button{background:#2C2C2E;
  color:#F2F2F7;border-color:rgba(255,255,255,.16)}
.ica-sheet .link svg{width:14px;height:14px}
.ica-sheet .kv{margin:10px 0 0;font-size:12px;line-height:1.65;color:#5B6270;word-break:keep-all}
:root[data-theme="dark"] .ica-sheet .kv{color:#A6ACB8}
.ica-sheet .kv b{color:inherit;font-weight:800}
.ica-toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translate(-50%,16px);
  background:rgba(28,28,30,.94);color:#fff;font:inherit;font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Pretendard",system-ui,sans-serif;
  font-size:12.5px;font-weight:700;letter-spacing:-.01em;padding:11px 16px;border-radius:14px;max-width:86vw;
  text-align:center;line-height:1.4;opacity:0;pointer-events:none;transition:.26s;z-index:2147483200;
  box-shadow:0 12px 30px rgba(0,0,0,.3)}
.ica-toast.is-on{opacity:1;transform:translate(-50%,0)}
`;

  function style() {
    if (D.getElementById('sg5IcaCss')) return;
    var st = D.createElement('style');
    st.id = 'sg5IcaCss';
    st.textContent = CSS;
    D.head.appendChild(st);
  }

  /* ── 화면 ──────────────────────────────────────────────────── */
  function barHtml() {
    return '<div id="scIosBar">'
      + '<div class="ica-seg" role="tablist" aria-label="일정 보기 방식">'
      + '<button type="button" role="tab" data-ica-mode="month" aria-selected="' + (S.mode === 'month') + '">월간</button>'
      + '<button type="button" role="tab" data-ica-mode="list" aria-selected="' + (S.mode === 'list') + '">목록</button>'
      + '</div>'
      + '<button type="button" class="ica-add" data-ica-add>'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
      + '일정 추가</button>'
      + '</div>';
  }

  function monthHtml() {
    var y = S.y, m = S.m;
    var first = dow(y, m, 1), last = daysIn(y, m);
    var rows = Math.ceil((first + last) / 7);
    var py = m === 1 ? y - 1 : y, pm = m === 1 ? 12 : m - 1;
    var prevLast = daysIn(py, pm);
    var evs = allEvents();

    var cells = '';
    for (var i = 0; i < rows * 7; i++) {
      var dayNum = i - first + 1;
      if (dayNum < 1) {
        cells += '<div class="ica-cell is-out" aria-hidden="true"><span class="n">' + (prevLast + dayNum) + '</span></div>';
        continue;
      }
      if (dayNum > last) {
        cells += '<div class="ica-cell is-out" aria-hidden="true"><span class="n">' + (dayNum - last) + '</span></div>';
        continue;
      }
      var list = evs.filter(function (e) {
        return inCat(e) && e.p === 'day' && e.y === y && e.m === m && e.d === dayNum;
      });
      var cats = [];
      ['notice', 'meeting', 'supply', 'mine'].forEach(function (c) {
        if (list.some(function (e) { return e.cat === c; })) cats.push(c);
      });
      var key = fmt(y, m, dayNum);
      var cls = 'ica-cell' + (key === fmt(T.y, T.m, T.d) ? ' is-today' : '') + (key === S.sel ? ' is-sel' : '');
      cells += '<button type="button" class="' + cls + '" data-ica-day="' + key + '" aria-label="' + m + '월 ' + dayNum + '일'
        + (list.length ? ', 일정 ' + list.length + '건' : '') + '">'
        + '<span class="n">' + dayNum + '</span>'
        + '<span class="ica-dots">' + cats.slice(0, 3).map(function (c) {
          return '<i style="background:' + CAT[c].color + '"></i>';
        }).join('') + '</span></button>';
    }

    var out = '<div class="ica-h">'
      + '<div class="ica-title">' + y + '년 ' + m + '월<small>' + (m === T.m && y === T.y ? '이번 달' : '') + '</small></div>'
      + '<div class="ica-nav">'
      + '<button type="button" data-ica-prev aria-label="이전 달"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>'
      + '<button type="button" class="ica-today" data-ica-today>오늘</button>'
      + '<button type="button" data-ica-next aria-label="다음 달"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>'
      + '</div></div>';

    out += '<div class="ica-catbar" role="group" aria-label="일정 분류">';
    CHIPS.forEach(function (c) {
      out += '<button type="button" class="ica-cat" data-ica-filter="' + c[0] + '" aria-pressed="' + (S.filter === c[0]) + '">'
        + (c[0] === 'all' ? '' : '<i style="background:' + CAT[c[0]].color + '"></i>') + c[1] + '</button>';
    });
    out += '</div>';

    out += '<div class="ica-wk" aria-hidden="true">' + WEEK.map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div>';
    out += '<div class="ica-grid" role="grid" aria-label="' + y + '년 ' + m + '월 달력">' + cells + '</div>';

    /* 선택한 날 */
    var p = S.sel.split('-');
    var sy = +p[0], sm = +p[1], sd = +p[2];
    var dayList = eventsOn(sy, sm, sd);
    out += '<div class="ica-day">'
      + '<p class="ica-daytitle">' + sm + '월 ' + sd + '일 (' + WEEK[dow(sy, sm, sd)] + ') '
      + '<small>' + (dayList.length ? dayList.length + '건' : '일정 없음') + '</small>'
      + '<button type="button" class="ica-dayadd" data-ica-add="' + fmt(sy, sm, sd) + '">+ 추가</button></p>';
    if (dayList.length) {
      out += dayList.map(function (e) { return evRow(e); }).join('');
    } else {
      out += '<p class="ica-empty">이 날은 등록된 일정이 없습니다.<br>‘일정 추가’로 내 일정을 적어 두면 휴대폰 달력에도 넣을 수 있어요.</p>';
    }
    out += '</div>';

    var ml = monthLong(y, m);
    if (ml.length) {
      out += '<div class="ica-day"><p class="ica-daytitle">이 달의 일정 <small>날짜 미정 · 월 단위</small></p>'
        + ml.sort(function (a, b) { return (a.kind === 'supply' ? 1 : 0) - (b.kind === 'supply' ? 1 : 0); })
          .map(function (e) { return evRow(e, true); }).join('') + '</div>';
    }

    out += '<div class="ica-legend">'
      + ['notice', 'meeting', 'supply', 'mine'].map(function (c) {
        return '<span><i style="background:' + CAT[c].color + '"></i>' + CAT[c].name + '</span>';
      }).join('') + '</div>';
    out += '<p class="ica-hint">점은 그날 일정의 분류입니다. 날짜를 누르면 아래에 하루 일정이 나오고, 카드의 <b>휴대폰</b> 버튼으로 .ics 파일이나 구글 캘린더에 넣을 수 있습니다.</p>';
    return out;
  }

  function evRow(e, monthLong) {
    var color = CAT[e.cat] ? CAT[e.cat].color : '#8A909B';
    var sub = [];
    if (e.start) sub.push(e.start + (e.end ? '~' + e.end : ''));
    if (e.place) sub.push(e.place);
    if (monthLong) sub.push(e.when);
    else if (!sub.length && e.cat === 'supply') sub.push('입주 예정');
    return '<div class="ica-ev" data-ica-ev="' + esc(e.id) + '">'
      + '<i class="bar" style="background:' + color + '"></i>'
      + '<div class="bd"><b>' + esc(e.title) + '</b>'
      + (sub.length ? '<span>' + esc(sub.join(' · ')) + '</span>' : '') + '</div>'
      + '<button type="button" class="go" data-ica-phone="' + esc(e.id) + '">휴대폰</button>'
      + '</div>';
  }

  function render() {
    var box = $('#scIosCal');
    if (!box) return;
    box.innerHTML = monthHtml();
    HOST.classList.toggle('ica-month', S.mode === 'month');
    HOST.classList.toggle('ica-list', S.mode === 'list');
    var tl = $('#scTl');
    if (tl) tl.hidden = false;
  }

  /* ── 시트 ──────────────────────────────────────────────────── */
  var sheet, sheetKind = '', editingId = '';

  function ensureSheets() {
    if (sheet) return;
    sheet = D.createElement('div');
    sheet.className = 'ica-sheet';
    sheet.id = 'scCalendarSheet';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-label', '일정');
    sheet.innerHTML = '<div class="bd" data-ica-close></div><div class="pn"><div class="grab"></div><div class="bd-in"></div></div>';
    D.body.appendChild(sheet);
    sheet.addEventListener('click', function (e) {
      if (e.target.closest('[data-ica-close]')) { closeSheet(); return; }
      if (e.target.closest('[data-ica-save]')) { doSave(); return; }
      if (e.target.closest('[data-ica-del]')) { doDelete(); return; }
      if (e.target.closest('[data-ica-phone2]')) {
        var ev = findEvent(e.target.getAttribute('data-ica-phone2'));
        if (ev) addToPhone(ev);
        return;
      }
      if (e.target.closest('[data-ica-edit]')) {
        var id = e.target.getAttribute('data-ica-edit');
        openAdd(null, id);
      }
    });
  }

  function openSheet(html) {
    ensureSheets();
    sheet.querySelector('.bd-in').innerHTML = html;
    sheet.classList.add('is-open');
    D.body.style.overflow = 'hidden';
  }
  function closeSheet() {
    if (!sheet) return;
    sheet.classList.remove('is-open');
    D.body.style.overflow = '';
  }

  function findEvent(id) {
    var all = allEvents();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  function openAdd(dateStr, id) {
    editingId = id || '';
    var mine = loadMine();
    var raw = null;
    if (id) {
      for (var i = 0; i < mine.length; i++) if ('mine-' + mine[i].id === id || mine[i].id === id) { raw = mine[i]; break; }
    }
    var dt = (raw && raw.date) || dateStr || S.sel || fmt(T.y, T.m, T.d);
    var html = '<h3>' + (raw ? '일정 수정' : '일정 추가') + '</h3>'
      + '<p class="sub">내 일정은 이 기기에만 저장됩니다 (localStorage).</p>'
      + '<label for="icaTitle">제목</label>'
      + '<input id="icaTitle" type="text" placeholder="예) 조합 총회 참석" value="' + esc(raw ? raw.title : '') + '">'
      + '<label for="icaDate">날짜</label>'
      + '<input id="icaDate" type="date" value="' + esc(dt) + '">'
      + '<div class="row"><div><label for="icaStart">시작</label><input id="icaStart" type="time" value="' + esc(raw && raw.start ? raw.start : '') + '"></div>'
      + '<div><label for="icaEnd">종료</label><input id="icaEnd" type="time" value="' + esc(raw && raw.end ? raw.end : '') + '"></div></div>'
      + '<label for="icaPlace">장소</label>'
      + '<input id="icaPlace" type="text" placeholder="예) 서면아이파크 커뮤니티센터" value="' + esc(raw ? raw.place : '') + '">'
      + '<label for="icaMemo">메모</label>'
      + '<textarea id="icaMemo" placeholder="준비물, 연락처 등">' + esc(raw ? raw.memo : '') + '</textarea>'
      + '<div class="acts"><button type="button" class="cancel" data-ica-close>취소</button>'
      + (raw ? '<button type="button" class="del" data-ica-del>삭제</button>' : '')
      + '<button type="button" class="save" data-ica-save>저장</button></div>'
      ;
    openSheet(html);
    var t = D.getElementById('icaTitle');
    if (t) setTimeout(function () { try { t.focus(); } catch (e) {} }, 160);
  }

  function icoCal() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>';
  }

  function doSave() {
    var title = (D.getElementById('icaTitle') || {}).value || '';
    var date = (D.getElementById('icaDate') || {}).value || '';
    var st = (D.getElementById('icaStart') || {}).value || '';
    var en = (D.getElementById('icaEnd') || {}).value || '';
    var place = (D.getElementById('icaPlace') || {}).value || '';
    var memo = (D.getElementById('icaMemo') || {}).value || '';
    title = title.trim();
    if (!title) { toast('제목을 적어 주세요.'); return; }
    if (!date) { toast('날짜를 골라 주세요.'); return; }
    if (st && en && en < st) { var tmp = st; st = en; en = tmp; }
    var mine = loadMine();
    var id = editingId ? editingId.replace(/^mine-/, '') : ('m' + Date.now().toString(36));
    var rec = { id: id, title: title, date: date, start: st, end: en, place: place.trim(), memo: memo.trim() };
    var found = false;
    for (var i = 0; i < mine.length; i++) if (mine[i].id === id) { mine[i] = rec; found = true; break; }
    if (!found) mine.push(rec);
    saveMine(mine);
    editingId = '';
    S.sel = date;
    S.y = +date.slice(0, 4); S.m = +date.slice(5, 7);
    S.filter = (S.filter === 'mine' || S.filter === 'all') ? S.filter : 'mine';
    render();
    closeSheet();
    toast('저장했습니다. 아래에서 휴대폰 달력에 넣을 수 있어요.');
    var ev = findEvent('mine-' + id);
    if (ev) setTimeout(function () { openDetail(ev, true); }, 120);
  }

  function doDelete() {
    if (!editingId) { closeSheet(); return; }
    var id = editingId.replace(/^mine-/, '');
    var mine = loadMine().filter(function (x) { return x.id !== id; });
    saveMine(mine);
    editingId = '';
    render();
    closeSheet();
    toast('일정을 삭제했습니다.');
  }

  function openDetail(ev, justSaved) {
    var color = CAT[ev.cat] ? CAT[ev.cat].color : '#8A909B';
    var kv = '';
    if (ev.kv && ev.kv.length) {
      kv = '<p class="kv">' + ev.kv.map(function (p) { return '<b>' + esc(p[0]) + '</b> ' + esc(p[1]); }).join('<br>') + '</p>';
    }
    var when = ev.start ? (ev.y + '. ' + pad(ev.m) + '. ' + pad(ev.d) + ' ' + ev.start + (ev.end ? '~' + ev.end : ''))
      : (ev.y + '. ' + pad(ev.m) + '. ' + pad(ev.d) + (ev.p === 'day' ? '' : ' (월 단위)'));
    var html = '<h3>' + esc(ev.title) + '</h3>'
      + '<p class="sub"><span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:' + color + ';margin-right:5px"></span>'
      + (CAT[ev.cat] ? CAT[ev.cat].name : '일정') + ' · ' + esc(when) + (ev.place ? ' · ' + esc(ev.place) : '') + '</p>'
      + (ev.desc ? '<p class="kv">' + String(ev.desc).replace(/<[^>]+>/g, ' ') + '</p>' : '')
      + kv;
    if (ev.src && ev.src.t) {
      html += '<p class="kv">근거 · ' + (ev.src.u ? '<a href="' + esc(ev.src.u) + '" target="_blank" rel="noopener">' + esc(ev.src.t) + '</a>' : esc(ev.src.t)) + '</p>';
    }
    if (justSaved) html += '<p class="kv" style="color:#34C759;font-weight:800">저장했습니다. 아래 버튼으로 휴대폰 달력에 넣어 보세요.</p>';
    html += '<div class="link">'
      + '<button type="button" data-ica-phone2="' + esc(ev.id) + '">' + icoCal() + '휴대폰 달력에 넣기</button>'
      + '<a href="' + esc(gcalUrl(ev)) + '" target="_blank" rel="noopener">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 4h6v6M20 4l-8.5 8.5M18 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/></svg>'
      + '구글 캘린더</a></div>';
    if (ev.mine) {
      html += '<div class="acts"><button type="button" class="cancel" data-ica-close>닫기</button>'
        + '<button type="button" class="save" data-ica-edit="' + esc(ev.id) + '">수정</button></div>';
    } else {
      html += '<div class="acts"><button type="button" class="cancel" data-ica-close>닫기</button></div>';
    }
    openSheet(html);
  }

  /* ── 이벤트 ───────────────────────────────────────────────── */
  function bind() {
    HOST.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;

      var mode = t.closest('[data-ica-mode]');
      if (mode) {
        S.mode = mode.getAttribute('data-ica-mode');
        var btns = HOST.querySelectorAll('[data-ica-mode]');
        for (var i = 0; i < btns.length; i++) btns[i].setAttribute('aria-selected', String(btns[i] === mode));
        render();
        return;
      }
      var f = t.closest('[data-ica-filter]');
      if (f) {
        S.filter = f.getAttribute('data-ica-filter');
        var cs = HOST.querySelectorAll('[data-ica-filter]');
        for (var j = 0; j < cs.length; j++) cs[j].setAttribute('aria-pressed', String(cs[j] === f));
        render();
        return;
      }
      var prev = t.closest('[data-ica-prev]');
      if (prev) { shift(-1); return; }
      var next = t.closest('[data-ica-next]');
      if (next) { shift(1); return; }
      if (t.closest('[data-ica-today]')) {
        S.y = T.y; S.m = T.m; S.sel = fmt(T.y, T.m, T.d); render(); return;
      }
      var day = t.closest('[data-ica-day]');
      if (day) {
        S.sel = day.getAttribute('data-ica-day');
        render();
        return;
      }
      var add = t.closest('[data-ica-add]');
      if (add) { openAdd(add.getAttribute('data-ica-add') || S.sel); return; }
      var phone = t.closest('[data-ica-phone]');
      if (phone) {
        var ev = findEvent(phone.getAttribute('data-ica-phone'));
        if (ev) addToPhone(ev);
        return;
      }
      var row = t.closest('[data-ica-ev]');
      if (row) {
        var ev2 = findEvent(row.getAttribute('data-ica-ev'));
        if (ev2) openDetail(ev2);
      }
    });
  }

  function shift(delta) {
    var idx = S.y * 12 + (S.m - 1) + delta;
    S.y = Math.floor(idx / 12);
    S.m = (idx % 12) + 1;
    S.sel = fmt(S.y, S.m, 1);
    render();
  }

  /* ── 시작 ─────────────────────────────────────────────────── */
  function init() {
    style();
    var hero = HOST.querySelector('.sc-hero');
    var bar = D.createElement('div');
    bar.innerHTML = barHtml();
    var barEl = bar.firstChild;
    if (hero && hero.nextSibling) HOST.insertBefore(barEl, hero.nextSibling);
    else HOST.insertBefore(barEl, HOST.firstChild);

    var box = D.createElement('div');
    box.id = 'scIosCal';
    if (barEl.nextSibling) HOST.insertBefore(box, barEl.nextSibling);
    else HOST.appendChild(box);

    bind();
    render();

    /* 사이트 일정이 늦게 붙으면 다시 그린다 */
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      if (window.sg5Calendar || tries > 12) {
        clearInterval(iv);
        render();
      }
    }, 400);

    window.addEventListener('storage', function (e) {
      if (e && e.key === KEY) render();
    });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init);
  else init();

  window.sg5IosCalendar = {
    render: render,
    add: function (d) { openAdd(d); },
    mine: loadMine
  };
})();
