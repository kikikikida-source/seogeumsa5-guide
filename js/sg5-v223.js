/* ═══════════════════════════════════════════════════════════════════════════
   v224 · 고도화 1차 (파일명은 sg5-v223.js 유지) — 임대차·명도 타임라인 / 공동명의 설계표 / 내 재개발 D-Day 캘린더
   ───────────────────────────────────────────────────────────────────────────
   기존 v200 배치와 겹치지 않게 '빈칸'만 채운다.
   1) #sg5LeaseTimeline  — v200Lease(금액)와 달리 '날짜'만 계산
        · 만기 6개월 전 갱신거절 통지 시작 / 만기 2개월 전 법정 마감
        · 갱신 시 최대 연장일 ↔ 예상 이주개시일 충돌 배지(여유·주의·충돌)
        · 명도 완료 권장일 · 전세금 반환 자금 준비 시점
        · 세입자 안내 문자 초안 + 복사
   2) #sg5JointOwnerCalc — v200Joint(총액)와 달리 '규칙·구간'만 비교
        · 양도세 기본공제 250만 vs 합산 500만 / 종부세 공제 12억 vs 18억
        · 세율구간 분산 효과(차익 분할 누진 비교) / 취득세 주의 1줄
        · 보유기간 2년 미만·2~5년·5년 이상 → 비과세·장특공제
        · 대표조합원 선임 유의 2줄
   3) #sg5DdayCalendar — 구역 마일스톤 + 내 일정을 한 화면에
        · 내 일정은 v200DDay와 같은 localStorage 키(sg5_dday_v1)를 공유
        · 항목별 D-Day 배지 + .ics(전체/개별) 다운로드
   · 새 api/*.js 파일은 만들지 않는다(Vercel Hobby 함수 12개 제한).
   · 없는 날짜는 지어내지 않는다 — '월·반기' 단위 예정은 그대로 표기.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v223) return;
  window.__sg5v223 = 1;

  var V = 'v225';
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
  function mdText(y, m, d) { return y + '. ' + m + '. ' + d + '.'; }
  function korYmd(t) { return t.getFullYear() + '년 ' + (t.getMonth() + 1) + '월 ' + t.getDate() + '일 (' + WEEK[t.getDay()] + ')'; }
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
  function haptic(kind) {
    var ms = 9;
    if (kind === 'tab') ms = 10;
    else if (kind === 'calc') ms = 14;
    else if (kind === 'save') ms = [10, 30, 16];
    else if (kind === 'warn') ms = [16, 40, 16];
    try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {}
  }
  var toastTimer = 0;
  function toast(msg, kind) {
    var box = $('v223Toast');
    if (!box) {
      box = document.createElement('div');
      box.id = 'v223Toast';
      box.className = 'v223-toast';
      box.setAttribute('role', 'status');
      box.setAttribute('aria-live', 'polite');
      document.body.appendChild(box);
    }
    box.textContent = msg;
    box.className = 'v223-toast is-on' + (kind ? ' is-' + kind : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { box.className = 'v223-toast'; }, 3000);
  }
  function go(id) {
    try { haptic('tab'); } catch (e) {}
    if (typeof window.sg5JumpTo === 'function') { window.sg5JumpTo(id, { flash: true, exitSearch: true }); return; }
    var el = $(id);
    if (el) { try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { el.scrollIntoView(); } }
  }
  function copyText(text) {
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, ta.value.length);
        var ok = document.execCommand && document.execCommand('copy');
        document.body.removeChild(ta);
        toast(ok ? '복사했습니다. 문자에 붙여 넣으세요.' : '복사하지 못했습니다. 길게 눌러 선택해 주세요.', ok ? '' : 'err');
        return ok;
      } catch (e) { toast('복사하지 못했습니다. 길게 눌러 선택해 주세요.', 'err'); return false; }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast('복사했습니다. 문자에 붙여 넣으세요.');
      })['catch'](function () { fallback(); });
      return;
    }
    fallback();
  }

  /* ── 날짜 계산 ─────────────────────────────────────────────────────── */
  function parseYmd(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return null;
    var t = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    if (isNaN(t.getTime())) return null;
    if (t.getUTCFullYear() !== +m[1] || t.getUTCMonth() !== +m[2] - 1 || t.getUTCDate() !== +m[3]) return null;
    return t;
  }
  /* KST 기준 오늘(UTC 자정) — 일수 차이를 정확히 세기 위해 UTC 자정으로 맞춘다 */
  function todayUtc() {
    var n = kst();
    return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate());
  }
  function dayDiff(dateStr) {
    var t = parseYmd(dateStr);
    if (!t) return null;
    return Math.round((t.getTime() - todayUtc()) / 86400000);
  }
  function dText(n) {
    if (n == null) return '—';
    if (n === 0) return 'D-DAY';
    if (n > 0) return 'D-' + n;
    return 'D+' + (-n);
  }
  /* 월 더하기 — 말일이 없으면 그 달의 마지막 날로 맞춘다 */
  function addMonths(dateStr, months) {
    var t = parseYmd(dateStr);
    if (!t) return null;
    var y = t.getUTCFullYear(), m = t.getUTCMonth(), d = t.getUTCDate();
    var total = m + months;
    var ny = y + Math.floor(total / 12);
    var nm = ((total % 12) + 12) % 12;
    var last = new Date(Date.UTC(ny, nm + 1, 0)).getUTCDate();
    return new Date(Date.UTC(ny, nm, Math.min(d, last)));
  }
  function addDays(dateStr, days) {
    var t = parseYmd(dateStr);
    if (!t) return null;
    return new Date(t.getTime() + days * 86400000);
  }
  function isoOf(t) { return t ? t.getUTCFullYear() + '-' + pad2(t.getUTCMonth() + 1) + '-' + pad2(t.getUTCDate()) : ''; }
  function korOf(t) { return t ? korYmd(new Date(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate())) : '—'; }

  /* ═══════════════════════════════════════════════════════════════════════
     스타일
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    '.v223-lease,.v223-joint,.v223-dday{scroll-margin-top:86px}',

    /* 카드 · 라벨 공통 */
    '.v223-card{background:var(--v5-bg);border:1px solid var(--v5-line);border-radius:16px;padding:13px 13px 12px;margin:0 0 10px;box-shadow:0 3px 14px -12px rgba(15,42,74,.5)}',
    '.v223-lbl{display:flex;align-items:baseline;gap:5px;margin:0 0 6px;font-size:.68rem;font-weight:800;color:var(--v5-sub);letter-spacing:-.02em}',
    '.v223-lbl em{font-style:normal;font-weight:700;font-size:.62rem;opacity:1}',
    '.v223-grid2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}',
    /* v499 · 공동명의 설계표 — 내 권리가액 라벨 줄 + MY BOX 불러오기 + 기준 안내 */
    '.v223-jn-lb{display:flex;align-items:center;justify-content:space-between;gap:4px;min-height:22px}',
    '.v223-jn-lb label{white-space:nowrap}',
    '.v223-jn-lb .v185-btn{min-height:24px;height:24px;padding:0 7px;border-radius:7px;font-size:.6rem;font-weight:800;letter-spacing:-.02em;white-space:nowrap}',
    '.v223-jn-hint{margin:6px 0 0;font-size:.64rem;line-height:1.5;color:var(--v5-sub);word-break:keep-all}',
    '.v223-jn-hint b{color:var(--v5-ink);font-weight:800}',
    '.v223-field{display:flex;flex-direction:column;gap:4px;min-width:0}',
    '.v223-field label{font-size:.66rem;font-weight:800;color:var(--v5-sub);letter-spacing:-.02em}',
    '.v223-field input{width:100%;box-sizing:border-box;padding:10px 10px;border-radius:11px;border:1px solid var(--v5-line);background:var(--v5-bg);color:var(--v5-ink);font-family:inherit;font-size:.82rem;line-height:1.4;min-height:42px}',
    '.v223-field input:focus{outline:none;border-color:var(--v5-brand);box-shadow:0 0 0 3px rgba(22,136,240,.15)}',
    '.v223-seg{display:flex;gap:5px;flex-wrap:wrap}',
    '.v223-seg>button{flex:1 1 0;min-width:0;min-height:40px;padding:6px 4px;border-radius:11px;border:1px solid var(--v5-line);background:var(--v5-bg);color:var(--v5-sub);font-family:inherit;font-size:.7rem;font-weight:800;letter-spacing:-.03em;line-height:1.22;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .2s ease,border-color .2s ease,color .2s ease,transform .16s var(--sg5-spring,ease)}',
    '.v223-seg>button:active{transform:scale(.97)}',
    '.v223-seg>button.on{background:rgba(22,136,240,.12);border-color:var(--v5-brand);color:#1266c4;box-shadow:0 0 0 1.5px var(--v5-brand) inset}',
    'html[data-theme="dark"] .v223-seg>button.on{background:rgba(95,176,255,.18);color:#cbe6ff}',
    '.v223-seg.v223-types{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}',
    '.v223-types>button{padding:7px 2px 6px;min-height:48px;line-height:1.2}',
    '.v223-types>button b{display:block;font-size:.74rem;font-weight:900;letter-spacing:-.03em}',
    '.v223-types>button span{display:block;font-size:.56rem;font-weight:700;opacity:1;margin-top:1px;white-space:nowrap}',
    '.v223-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 14px;border-radius:12px;border:1px solid var(--v5-line);background:var(--v5-bg);color:var(--v5-ink);font-family:inherit;font-size:.76rem;font-weight:900;letter-spacing:-.03em;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .16s var(--sg5-spring,ease),background .2s ease}',
    '.v223-btn:active{transform:scale(.97)}',
    '.v223-btn.pri{background:var(--v5-brand);border-color:var(--v5-brand);color:#fff;box-shadow:0 6px 16px -10px rgba(22,136,240,.9)}',
    '.v223-btn.sm{min-height:40px;font-size:.72rem;padding:0 11px}',
    '.v223-btn .ic{flex:0 0 auto}',
    '.v223-acts{display:grid;grid-template-columns:minmax(0,1fr);gap:7px;margin-top:9px}',
    '.v223-row2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:7px}',
    '.v223-note{margin:8px 0 0;font-size:.64rem;line-height:1.62;color:var(--v5-sub);word-break:keep-all}',
    '.v223-note b{color:var(--v5-ink)}',
    '.v223-src{margin:7px 0 0;font-size:.6rem;line-height:1.5;color:var(--v5-sub);opacity:.85;word-break:keep-all}',

    /* 히어로(결과 머리) */
    '.v223-hero{display:flex;align-items:center;gap:11px;padding:12px 13px;border-radius:16px;margin:0 0 10px;border:1px solid rgba(22,136,240,.22);background:linear-gradient(135deg,rgba(22,136,240,.13),rgba(22,136,240,.035))}',
    'html[data-theme="dark"] .v223-hero{border-color:rgba(95,176,255,.3);background:linear-gradient(135deg,rgba(95,176,255,.16),rgba(95,176,255,.04))}',
    '.v223-hero-ic{flex:0 0 40px;width:40px;height:40px;border-radius:13px;display:grid;place-items:center;background:rgba(22,136,240,.14);color:var(--v5-brand)}',
    '.v223-hero-tx{min-width:0;flex:1 1 auto;display:flex;flex-direction:column;gap:1px}',
    '.v223-hero-k{font-size:.66rem;font-weight:800;color:var(--v5-sub);letter-spacing:-.02em}',
    '.v223-hero-v{font-size:.98rem;font-weight:900;letter-spacing:-.035em;color:var(--v5-ink);line-height:1.28;word-break:keep-all;font-variant-numeric:tabular-nums}',
    '.v223-hero-v small{display:block;margin:2px 0 0;font-size:.64rem;font-weight:800;color:var(--v5-sub);letter-spacing:-.02em}',
    '.v223-hero.is-ok{border-color:rgba(31,157,85,.28);background:linear-gradient(135deg,rgba(31,157,85,.13),rgba(31,157,85,.03))}',
    '.v223-hero.is-ok .v223-hero-ic{background:rgba(31,157,85,.15);color:var(--v5-green)}',
    '.v223-hero.is-warn{border-color:rgba(180,83,9,.3);background:linear-gradient(135deg,rgba(224,160,58,.16),rgba(224,160,58,.03))}',
    '.v223-hero.is-warn .v223-hero-ic{background:rgba(224,160,58,.18);color:#b45309}',
    '.v223-hero.is-bad{border-color:rgba(192,57,43,.3);background:linear-gradient(135deg,rgba(224,86,70,.15),rgba(224,86,70,.03))}',
    '.v223-hero.is-bad .v223-hero-ic{background:rgba(224,86,70,.17);color:var(--v5-red)}',

    /* 배지 */
    '.v223-bdg{display:inline-flex;align-items:center;gap:4px;padding:3px 7px;border-radius:999px;font-size:.6rem;font-weight:900;letter-spacing:-.02em;white-space:nowrap;background:rgba(148,163,184,.18);color:var(--v5-sub)}',
    '.v223-bdg.ok{background:rgba(31,157,85,.14);color:#157a41}',
    '.v223-bdg.warn{background:rgba(224,160,58,.18);color:#8a5a08}',
    '.v223-bdg.bad{background:rgba(224,86,70,.16);color:#a3342a}',
    '.v223-bdg.blue{background:rgba(22,136,240,.13);color:#1266c4}',
    '.v223-bdg.mine{background:rgba(122,88,214,.15);color:#5b3fb0}',
    'html[data-theme="dark"] .v223-bdg.ok{color:#7fe0a5}',
    'html[data-theme="dark"] .v223-bdg.warn{color:#f5cf7a}',
    'html[data-theme="dark"] .v223-bdg.bad{color:#ffb0a4}',
    'html[data-theme="dark"] .v223-bdg.blue{color:#a5d3ff}',
    'html[data-theme="dark"] .v223-bdg.mine{color:#c9b8ff}',

    /* 타임라인 */
    '.v223-tl{position:relative;margin:2px 0 0;padding:0 0 0 20px}',
    '.v223-tl::before{content:"";position:absolute;left:5px;top:8px;bottom:14px;width:2px;border-radius:2px;background:linear-gradient(180deg,rgba(22,136,240,.5),rgba(22,136,240,.08))}',
    'html[data-theme="dark"] .v223-tl::before{background:linear-gradient(180deg,rgba(95,176,255,.55),rgba(95,176,255,.1))}',
    '.v223-tl-i{position:relative;padding:0 0 12px}',
    '.v223-tl-i:last-child{padding-bottom:2px}',
    '.v223-tl-i::before{content:"";position:absolute;left:-19px;top:5px;width:8px;height:8px;border-radius:999px;background:var(--v5-bg);border:2px solid rgba(22,136,240,.55)}',
    '.v223-tl-i.is-key::before{background:var(--v5-brand);border-color:var(--v5-brand);box-shadow:0 0 0 3px rgba(22,136,240,.14)}',
    '.v223-tl-i.is-past{opacity:.52}',
    '.v223-tl-i.is-past::before{border-color:rgba(148,163,184,.6)}',
    '.v223-tl-h{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:0 0 1px}',
    '.v223-tl-d{font-size:.66rem;font-weight:900;color:var(--v5-ink);font-variant-numeric:tabular-nums;letter-spacing:-.02em}',
    '.v223-tl-d em{font-style:normal;font-weight:800;font-size:.6rem;color:var(--v5-sub);margin-left:3px}',
    '.v223-tl-t{font-size:.76rem;font-weight:800;color:var(--v5-ink);letter-spacing:-.025em;line-height:1.35;word-break:keep-all}',
    '.v223-tl-s{font-size:.63rem;line-height:1.5;color:var(--v5-sub);word-break:keep-all;margin-top:1px}',
    '.v223-tl-i.is-key .v223-tl-t{color:#0f63bd}',
    'html[data-theme="dark"] .v223-tl-i.is-key .v223-tl-t{color:#9fd0ff}',

    /* 문자 초안 */
    '.v223-sms{margin:0;padding:11px 12px;border-radius:13px;background:var(--v5-soft);border:1px solid var(--v5-line);font-family:inherit;font-size:.7rem;line-height:1.62;color:var(--v5-ink);white-space:pre-wrap;word-break:keep-all}',

    /* 비교 표 */
    '.v223-tbl{border-radius:13px;overflow:hidden;border:1px solid var(--v5-line)}',
    '.v223-tr{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr) minmax(0,1fr);gap:0;border-top:1px solid var(--v5-line)}',
    '.v223-tr:first-child{border-top:0}',
    '.v223-tr.th{background:var(--v5-soft)}',
    '.v223-th,.v223-td{padding:8px 7px;font-size:.62rem;line-height:1.42;color:var(--v5-sub);word-break:keep-all;min-width:0}',
    '.v223-tr.th .v223-td{font-size:.62rem;font-weight:900;color:var(--v5-ink);letter-spacing:-.03em;text-align:center}',
    '.v223-tr.th .v223-td:first-child{text-align:left;color:var(--v5-sub);font-weight:800}',
    '.v223-td.k{font-weight:800;color:var(--v5-ink);font-size:.62rem;letter-spacing:-.03em}',
    '.v223-td.k small{display:block;font-size:.56rem;font-weight:700;color:var(--v5-sub);margin-top:1px;letter-spacing:-.01em}',
    '.v223-td.v{text-align:center;font-weight:800;color:var(--v5-ink);font-variant-numeric:tabular-nums}',
    '.v223-td.v.best{color:#157a41}',
    'html[data-theme="dark"] .v223-td.v.best{color:#7fe0a5}',
    '.v223-td.v em{display:block;font-style:normal;font-size:.55rem;font-weight:700;color:var(--v5-sub);margin-top:1px}',
    '.v223-tr.sum{background:rgba(22,136,240,.045)}',
    '.v223-tr.sum .v223-td{font-weight:900}',

    /* D-Day 캘린더 */
    '.v223-filt{display:flex;gap:5px;margin:0 0 9px}',
    '.v223-filt>button{flex:1 1 0;min-height:36px;padding:0 4px;border-radius:999px;border:1px solid var(--v5-line);background:var(--v5-bg);color:var(--v5-sub);font-family:inherit;font-size:.68rem;font-weight:800;letter-spacing:-.02em;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .2s ease,color .2s ease,border-color .2s ease}',
    '.v223-filt>button.on{background:rgba(22,136,240,.12);border-color:var(--v5-brand);color:#1266c4;box-shadow:0 0 0 1.5px var(--v5-brand) inset}',
    'html[data-theme="dark"] .v223-filt>button.on{background:rgba(95,176,255,.18);color:#cbe6ff}',
    '.v223-list{display:flex;flex-direction:column;gap:7px}',
    '.v223-it{display:flex;align-items:center;gap:10px;padding:10px 10px 10px 11px;border-radius:13px;border:1px solid var(--v5-line);background:var(--v5-bg);min-width:0}',
    '.v223-it.is-past{opacity:.58}',
    '.v223-it-dd{flex:0 0 52px;width:52px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;padding:4px 0;border-radius:10px;background:var(--v5-soft);border:1px solid var(--v5-line)}',
    '.v223-it-dd b{font-size:.7rem;font-weight:900;letter-spacing:-.03em;color:var(--v5-ink);font-variant-numeric:tabular-nums;line-height:1.15;white-space:nowrap}',
    '.v223-it-dd em{font-style:normal;font-size:.54rem;font-weight:800;color:var(--v5-sub);line-height:1.2}',
    '.v223-it-dd.is-soon{background:rgba(224,160,58,.16);border-color:rgba(224,160,58,.4)}',
    '.v223-it-dd.is-soon b{color:#8a5a08}',
    '.v223-it-dd.is-today{background:rgba(22,136,240,.14);border-color:rgba(22,136,240,.45)}',
    '.v223-it-dd.is-today b{color:#0f63bd}',
    'html[data-theme="dark"] .v223-it-dd.is-soon b{color:#f5cf7a}',
    'html[data-theme="dark"] .v223-it-dd.is-today b{color:#a5d3ff}',
    '.v223-it-b{min-width:0;flex:1 1 auto;display:flex;flex-direction:column;gap:2px}',
    '.v223-it-t{font-size:.73rem;font-weight:800;color:var(--v5-ink);letter-spacing:-.03em;line-height:1.32;word-break:keep-all;display:block}',
    '.v223-it-t .v223-bdg{display:inline-block;margin-left:5px;vertical-align:2px}',
    '.v223-it-s{font-size:.6rem;font-weight:700;color:var(--v5-sub);line-height:1.4;word-break:keep-all}',
    '.v223-it-a{flex:0 0 auto;display:flex;align-items:center;gap:4px}',
    '.v223-icb{width:34px;height:34px;display:grid;place-items:center;border-radius:10px;border:1px solid var(--v5-line);background:var(--v5-soft);color:var(--v5-brand);cursor:pointer;-webkit-tap-highlight-color:transparent;padding:0}',
    '.v223-icb:active{transform:scale(.94)}',
    '.v223-icb.del{color:var(--v5-sub)}',
    '.v223-empty{padding:16px 12px;border-radius:13px;border:1px dashed var(--v5-line);color:var(--v5-sub);font-size:.68rem;line-height:1.6;text-align:center;word-break:keep-all}',
    '.v223-add{margin-top:9px;border-top:1px solid var(--v5-line);padding-top:10px}',
    '.v223-msg{margin:6px 0 0;font-size:.64rem;font-weight:800;min-height:1em;color:var(--v5-sub)}',
    '.v223-msg.err{color:var(--v5-red)}',
    '.v223-msg.ok{color:var(--v5-green)}',

    /* 토스트 */
    '.v223-toast{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom,0px));transform:translate(-50%,14px);z-index:9800;max-width:min(88vw,340px);padding:10px 14px;border-radius:14px;background:rgba(24,32,45,.92);color:#fff;font-size:.72rem;font-weight:800;letter-spacing:-.02em;line-height:1.45;text-align:center;opacity:0;pointer-events:none;transition:opacity .22s ease,transform .3s cubic-bezier(.22,.9,.3,1);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}',
    '.v223-toast.is-on{opacity:1;transform:translate(-50%,0)}',
    '.v223-toast.is-err{background:rgba(150,40,32,.94)}',

    /* 큰손 모드(21px) — 넘치지 않게 */
    'html[data-bighand="1"] .v223-field input{font-size:.78rem}',
    'html[data-bighand="1"] .v223-th,html[data-bighand="1"] .v223-td{font-size:.56rem;padding:7px 5px}',
    'html[data-bighand="1"] .v223-tr.th .v223-td{font-size:.56rem}',
    'html[data-bighand="1"] .v223-it-dd{flex-basis:46px;width:46px}',
    'html[data-bighand="1"] .v223-it{flex-wrap:wrap;align-items:flex-start}',
    'html[data-bighand="1"] .v223-it-a{margin-left:auto}',
    'html[data-bighand="1"] .v223-it-b{flex:1 1 100%;order:3;margin-top:6px}',
    'html[data-bighand="1"] .v223-it-dd b{font-size:.62rem}',
    'html[data-bighand="1"] .v223-hero-v{font-size:.86rem}',
    'html[data-bighand="1"] .v223-tl-d{font-size:.6rem}',
    'html[data-bighand="1"] .v223-seg>button{font-size:.62rem}',
    '@media (max-width:359px){.v223-th,.v223-td{font-size:.58rem;padding:7px 5px}.v223-td.k{font-size:.58rem}.v223-grid2{grid-template-columns:minmax(0,1fr)}}'
  ];

  function injectCss() {
    if ($('v223Css')) return;
    var st = document.createElement('style');
    st.id = 'v223Css';
    st.textContent = CSS.join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     1) 임대차 · 명도 타임라인
     ═══════════════════════════════════════════════════════════════════════ */
  var LEASE_KEY = 'sg5_lease_tl_v1';

  function defExpiry() { var t = addMonths(ymd(), 12); return t ? isoOf(new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0))) : '2027-12-31'; }
  function defMove() { var t = addMonths(ymd(), 18); return t ? isoOf(new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0))) : '2028-06-30'; }

  function leaseRead() {
    var d = LSjson(LEASE_KEY, null) || {};
    var exp = parseYmd(d.expiry) ? d.expiry : defExpiry();
    var mov = parseYmd(d.move) ? d.move : defMove();
    var st = ['unused', 'used', 'own'].indexOf(d.status) >= 0 ? d.status : 'unused';
    return { expiry: exp, move: mov, status: st };
  }
  var leaseState = null;
  function leaseSave() { if (leaseState) LSset(LEASE_KEY, JSON.stringify(leaseState)); }

  /* 갱신 상태에 따른 '세입자가 있을 수 있는 마지막 날' */
  function leaseCalc(st) {
    var expiry = parseYmd(st.expiry), move = parseYmd(st.move);
    if (!expiry || !move) return null;
    var status = st.status;
    var maxStay = null;       /* 세입자가 머물 수 있는 마지막 날 */
    var maxWhy = '';
    if (status === 'unused') {
      maxStay = addMonths(st.expiry, 24);   /* 계약갱신요구권 1회 = 2년 */
      maxWhy = '갱신요구권을 쓰면 만기부터 2년 더 (1회 한정 · 월세 5% 이내)';
    } else if (status === 'used') {
      maxStay = expiry;                      /* 이미 사용 → 추가 연장 없음 */
      maxWhy = '갱신요구권은 1회만 쓸 수 있어 추가 2년 연장은 없습니다';
    } else {
      maxStay = null;
      maxWhy = '내가 직접 거주하는 경우라 세입자 명도 일정은 해당 없음';
    }
    var gap = null, state = 'none';
    if (maxStay) {
      gap = Math.round((move.getTime() - maxStay.getTime()) / 86400000);
      if (gap < 0) state = 'bad';
      else if (gap < 90) state = 'warn';
      else state = 'ok';
    }
    return { expiry: expiry, move: move, maxStay: maxStay, maxWhy: maxWhy, gap: gap, state: state };
  }

  function leaseSteps(st) {
    var r = leaseCalc(st);
    if (!r) return [];
    var steps = [];
    var exp = st.expiry;
    function push(dateStr, title, note, key) {
      var t = parseYmd(dateStr);
      if (!t) return;
      steps.push({ date: dateStr, t: t, title: title, note: note, key: !!key });
    }
    if (st.status === 'unused') {
      push(isoOf(addMonths(exp, -6)), '갱신거절 통지 가능 기간 시작', '이날부터 만기 2개월 전까지가 법정 통지 기간입니다. 내용증명 발송을 준비하세요.', true);
      push(isoOf(addMonths(exp, -4)), '갱신 · 명도 조건 협의', '갱신을 원하면 월세 5% 이내 협의, 명도를 원하면 명도비·이주일을 서면으로 정하세요.');
      push(isoOf(addMonths(exp, -2)), '갱신거절 통지 법정 마감', '이날까지 통지하지 않으면 같은 조건으로 2년 자동 갱신(묵시적 갱신)됩니다.', true);
      push(isoOf(addMonths(exp, -1)), '이주일 · 명도일 확정', '세입자의 새 집 계약과 이사 날짜를 확인해 명도일을 확정하세요.');
    } else if (st.status === 'used') {
      push(isoOf(addMonths(exp, -3)), '세입자 이사 준비 확인', '이미 갱신요구권을 썼으므로 만기에 종료됩니다. 새 집 계약 진행 상황을 확인하세요.', true);
      push(isoOf(addMonths(exp, -1)), '명도일 · 보증금 반환 약속', '만기일에 보증금을 돌려줄 수 있도록 자금·대출 실행일을 확정하세요.');
    }
    push(isoOf(addDays(st.move, -90)), '대체 주거(내가 살 집) 확보', '명도 뒤 공사 기간에 살 곳을 이 시점까지 정해 두면 이주가 밀리지 않습니다.');
    push(isoOf(addDays(st.move, -60)), '명도 완료 권장', '이주비 대출 실행 전에 집이 비어 있어야 담보·감정이 매끄럽습니다.', true);
    push(isoOf(addDays(st.move, -45)), '전세금 반환 자금 준비 완료', '대출 한도 승인·실행일을 이날까지 확정하세요. 보증금 반환은 보통 명도일과 잔금일 사이에 이뤄집니다.', true);
    push(st.move, '이주 개시 · 집 인수', '잔금·열쇠 인수 후 관리처분 이주 절차에 들어갑니다.');
    steps.sort(function (a, b) { return a.t - b.t; });
    return steps;
  }

  function leaseSms(st) {
    var r = leaseCalc(st);
    if (!r) return '';
    var exp = r.expiry, mv = r.move;
    var expTxt = korOf(exp), mvTxt = korOf(mv);
    var open = addMonths(st.expiry, -6), close = addMonths(st.expiry, -2);
    var retBy = addDays(st.move, -60);
    if (st.status === 'own') {
      return '세입자에게 보낼 문자가 아니라 내 거주 일정입니다.\n'
        + '· 이주 예정일: ' + mvTxt + '\n'
        + '· 이사·전입신고·주소 이전을 이주 60일 전(' + korOf(retBy) + ')까지 마쳐 두면 이주비 대출 실행이 매끄럽습니다.';
    }
    var lines = [];
    lines.push('안녕하세요, 서동 건물주입니다.');
    if (st.status === 'unused') {
      lines.push('현재 계약 만기일이 ' + expTxt + '인데, 구역 이주 일정이 ' + mvTxt + '로 예상되어 미리 말씀드립니다.');
      lines.push('갱신을 원하시면 만기 6개월 전부터 2개월 전 사이(' + korOf(open) + ' ~ ' + korOf(close) + ')에 말씀해 주세요. 그 기간에 말씀이 없으면 만기에 계약이 끝나는 것으로 진행하겠습니다.');
      lines.push('보증금 반환과 명도 일정은 이주 60일 전(' + korOf(retBy) + ')까지 확정해 다시 알려 드리겠습니다.');
    } else {
      lines.push('현재 계약 만기일이 ' + expTxt + '이고, 구역 이주 일정이 ' + mvTxt + '로 예상됩니다.');
      lines.push('이미 갱신을 한 번 하셨으므로 추가 연장 없이 만기에 계약이 끝납니다. 새 집 계약 일정을 알려 주시면 명도일을 맞춰 준비하겠습니다.');
      lines.push('보증금은 만기일(' + expTxt + ')에 반환할 수 있도록 준비하고, 명도일은 이주 60일 전(' + korOf(retBy) + ')까지 확정해 알려 드리겠습니다.');
    }
    lines.push('일정이 확정되면 서면으로 다시 안내드리겠습니다. 감사합니다.');
    return lines.join('\n');
  }

  function buildLease(allowFallback) {
    if ($('sg5LeaseTimeline')) return true;
    var ref = $('v200Lease');
    if (!ref && allowFallback) ref = $('moveLoanCalc') || $('loanDsrCalc');
    if (!ref || !ref.parentNode) return false;
    leaseState = leaseRead();
    var st = leaseState;
    var sec = document.createElement('section');
    sec.className = 'section v185 v223-lease v200-calc in';
    sec.id = 'sg5LeaseTimeline';
    sec.setAttribute('data-group', 'status');
    sec.setAttribute('aria-labelledby', 'v223LeaseT');

    sec.innerHTML = '<span class="section-kicker">' + ico('i-clock') + '임대차 · 명도 타임라인</span>'
      + '<h2 id="v223LeaseT">세입자 만기와 이주일, 언제 통지하고 언제 비워야 할까요?</h2>'
      + '<p class="section-desc">만기일과 이주 예정일만 넣으면 <b>갱신거절 통지 기한</b>과 <b>명도·자금 준비일</b>을 날짜로 세어 드립니다. 갱신을 허용하면 이주일과 부딪히는지 배지로 바로 보여 드립니다.</p>'
      + '<div class="v223-hero" id="v223LeaseHero">'
      + '  <div class="v223-hero-ic" id="v223LeaseHeroIc">' + ico('i-calendar', 20) + '</div>'
      + '  <div class="v223-hero-tx"><span class="v223-hero-k" id="v223LeaseHeroK">갱신 · 이주 충돌</span><span class="v223-hero-v" id="v223LeaseHeroV">—</span></div>'
      + '</div>'
      + '<div class="v223-card">'
      + '  <p class="v223-lbl">날짜 <em>달력에서 고르세요</em></p>'
      + '  <div class="v223-grid2">'
      + '    <div class="v223-field"><label for="v223LsExp">세입자 계약 만기일</label><input id="v223LsExp" type="date" value="' + esc(st.expiry) + '"></div>'
      + '    <div class="v223-field"><label for="v223LsMove">예상 이주 개시일</label><input id="v223LsMove" type="date" value="' + esc(st.move) + '"></div>'
      + '  </div>'
      + '  <p class="v223-lbl" style="margin-top:10px">계약갱신청구권 <em>세입자 기준</em></p>'
      + '  <div class="v223-seg" id="v223LsStatus" role="group" aria-label="계약갱신청구권 상태">'
      + '    <button type="button" data-lst="unused"' + (st.status === 'unused' ? ' class="on"' : '') + '>미사용</button>'
      + '    <button type="button" data-lst="used"' + (st.status === 'used' ? ' class="on"' : '') + '>이미 사용</button>'
      + '    <button type="button" data-lst="own"' + (st.status === 'own' ? ' class="on"' : '') + '>본인 거주</button>'
      + '  </div>'
      + '  <p class="v223-note" id="v223LsWhy"></p>'
      + '</div>'
      + '<div class="v223-card">'
      + '  <p class="v223-lbl">' + ico('i-calendar', 14) + '단계별 타임라인 <em>D-Day는 오늘 기준</em></p>'
      + '  <div class="v223-tl" id="v223LsTl"></div>'
      + '</div>'
      + '<div class="v223-card">'
      + '  <p class="v223-lbl">' + ico('i-sms', 14) + '세입자 안내 문자 초안</p>'
      + '  <div class="v223-sms" id="v223LsSms"></div>'
      + '  <div class="v223-acts"><button type="button" class="v223-btn pri" id="v223LsCopy">' + ico('i-copy', 15) + '문자 초안 복사</button></div>'
      + '  <p class="v223-src">법정 기간은 주택임대차보호법(갱신요구·거절 통지 만기 6~2개월 전, 갱신 시 2년·월세 5% 이내) 기준입니다. 실제 통지는 내용증명으로 남기고, 특약이 있으면 계약서를 먼저 확인하세요.</p>'
      + '</div>'
      + '<div class="v223-acts v223-row2">'
      + '  <button type="button" class="v223-btn ghost sm" data-v223go="v200Lease">' + ico('i-scale', 13) + '보증금·명도비 계산</button>'
      + '  <button type="button" class="v223-btn ghost sm" data-v223go="sg5DdayCalendar">' + ico('i-calendar', 13) + 'D-Day 캘린더</button>'
      + '</div>';

    ref.parentNode.insertBefore(sec, ref.nextSibling);

    function paint() {
      var r = leaseCalc(st);
      if (!r) return;
      var hero = $('v223LeaseHero');
      var k = $('v223LeaseHeroK'), v = $('v223LeaseHeroV'), ic = $('v223LeaseHeroIc');
      var cls = 'v223-hero', key = '갱신 · 이주 충돌', val = '', icoId = 'i-calendar';
      if (st.status === 'own') {
        cls += ' is-ok';
        key = '해당 없음 · 내 거주';
        val = '이주 개시 ' + korOf(r.move) + '<small>' + dText(Math.round((r.move.getTime() - todayUtc()) / 86400000)) + '</small>';
        icoId = 'i-home';
      } else if (r.state === 'bad') {
        cls += ' is-bad';
        key = '충돌 · 갱신하면 이주일과 겹칩니다';
        val = Math.abs(r.gap) + '일 겹칩니다<small>세입자 최대 ' + korOf(r.maxStay) + '</small>';
        icoId = 'i-alert';
      } else if (r.state === 'warn') {
        cls += ' is-warn';
        key = '주의 · 여유가 3개월 미만';
        val = '약 ' + r.gap + '일 여유<small>세입자 최대 ' + korOf(r.maxStay) + '</small>';
        icoId = 'i-clock';
      } else {
        cls += ' is-ok';
        key = '여유 · 이주일 전에 비울 수 있음';
        val = '약 ' + Math.round(r.gap / 30) + '개월 여유<small>세입자 최대 ' + korOf(r.maxStay) + '</small>';
        icoId = 'i-check-circle';
      }
      if (hero) hero.className = cls;
      if (ic) ic.innerHTML = ico(icoId, 20);
      if (k) k.textContent = key;
      if (v) v.innerHTML = val;

      var why = $('v223LsWhy');
      if (why) {
        why.innerHTML = (st.status === 'own')
          ? '본인 거주라면 세입자 명도는 없고, <b>이사·전입신고·주소 이전</b>만 이주일 전에 끝내면 됩니다.'
          : '<b>' + esc(r.maxWhy) + '</b> · 예상 이주 개시일은 확정 일정이 아닌 가정값입니다. 관리처분인가·이주 공고로 다시 확인하세요.';
      }

      var tl = $('v223LsTl');
      if (tl) {
        var steps = leaseSteps(st);
        var n = steps.length;
        var today = todayUtc();
        tl.innerHTML = steps.map(function (s, i) {
          var dd = Math.round((s.t.getTime() - today) / 86400000);
          var past = dd < 0;
          var cls2 = 'v223-tl-i' + (s.key ? ' is-key' : '') + (past ? ' is-past' : '');
          var badge = past ? '<span class="v223-bdg">지남</span>' : '<span class="v223-bdg ' + (dd <= 60 ? 'warn' : 'blue') + '">' + dText(dd) + '</span>';
          return '<div class="' + cls2 + '">'
            + '<div class="v223-tl-h"><span class="v223-tl-d">' + korOf(s.t) + '</span>' + badge + '</div>'
            + '<div class="v223-tl-t">' + esc(s.title) + '</div>'
            + '<div class="v223-tl-s">' + esc(s.note) + '</div>'
            + '</div>';
        }).join('');
      }
      var sms = $('v223LsSms');
      if (sms) sms.textContent = leaseSms(st);
    }

    function bind() {
      var exp = $('v223LsExp'), mov = $('v223LsMove');
      if (exp) exp.addEventListener('change', function () {
        if (!parseYmd(exp.value)) return;
        st.expiry = exp.value; leaseSave(); paint();
      });
      if (mov) mov.addEventListener('change', function () {
        if (!parseYmd(mov.value)) return;
        st.move = mov.value; leaseSave(); paint();
      });
      qsa('[data-lst]', sec).forEach(function (b) {
        b.addEventListener('click', function () {
          haptic('tab');
          st.status = b.getAttribute('data-lst');
          qsa('[data-lst]', sec).forEach(function (o) { o.classList.toggle('on', o === b); });
          leaseSave(); paint();
        });
      });
      var cp = $('v223LsCopy');
      if (cp) cp.addEventListener('click', function () {
        haptic('save');
        copyText(leaseSms(st));
      });
    }
    bind();
    paint();
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     2) 공동명의 설계표 (공제 · 세율구간 · 보유기간)
     ═══════════════════════════════════════════════════════════════════════ */
  var JOINT_KEY = 'sg5_joint_design_v1';
  var JTYPES = [
    { k: '59', name: '59', sub: '25평', price: 450000000 },
    { k: '84', name: '84', sub: '34평', price: 627780000 },
    { k: '99', name: '99', sub: '40평', price: 740000000 },
    { k: '116', name: '116', sub: '47평', price: 860000000 },
    { k: '127', name: '127', sub: '51평', price: 940000000 },
    { k: '95T', name: '95T', sub: '38평', price: 780000000 },
    { k: '103T', name: '103T', sub: '42평', price: 840000000 }
  ];
  function jtOf(k) { for (var i = 0; i < JTYPES.length; i++) if (JTYPES[i].k === k) return JTYPES[i]; return JTYPES[1]; }

  function myBox() {
    try {
      var d = JSON.parse(localStorage.getItem('sg5_my_home_v1') || 'null');
      if (d && typeof d.right === 'number' && d.right > 0) return d;
    } catch (e) {}
    return null;
  }

  function jointRead() {
    var d = LSjson(JOINT_KEY, null) || {};
    var box = myBox();
    var type = d.type && jtOf(d.type).k === d.type ? d.type : '84';
    var price = Number(d.price) || jtOf(type).price;
    var right = Number(d.right) > 0 ? Number(d.right) : (box ? Number(box.right) : 200000000);  /* v499 — 다른 계산기와 같은 기본값 */
    var form = ['solo', 'couple', 'family'].indexOf(d.form) >= 0 ? d.form : 'couple';
    var years = ['lt2', '2to5', 'gte5'].indexOf(d.years) >= 0 ? d.years : '2to5';
    var gain = Number(d.gain) >= 0 ? Number(d.gain) : 300000000;
    return { type: type, price: price, right: right, form: form, years: years, gain: gain, box: !!box };
  }
  var jointState = null;
  function jointSave() { if (jointState) LSset(JOINT_KEY, JSON.stringify({ type: jointState.type, price: jointState.price, right: jointState.right, form: jointState.form, years: jointState.years, gain: jointState.gain })); }

  /* 양도세 기본세율 누진공제(2024~ 개정 기준) — 지방소득세 10%는 따로 곱한다 */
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
  function acqRate(price) {
    if (price <= 600000000) return 0.01;
    if (price <= 900000000) return 0.02;
    return 0.03;
  }
  function yearsRow(y) {
    if (y === 'lt2') return { label: '2년 미만', exempt: '불가', ltd: '0%', note: '1세대 1주택 비과세는 2년 이상 보유가 필요합니다.' };
    if (y === '2to5') return { label: '2~5년', exempt: '가능', ltd: '최대 35%', note: '2년 이상 보유·거주하면 비과세, 장특공제는 보유·거주 연수에 따라 늘어납니다.' };
    return { label: '5년 이상', exempt: '가능', ltd: '최대 80%', note: '오래 보유·거주할수록 장특공제가 커져 양도세가 줄어듭니다.' };
  }

  function jointCalc(st) {
    var joint = st.form !== 'solo';
    var gain = Math.max(0, Number(st.gain) || 0);
    /* ① 기본공제 — 사람별 연 250만 (단독 1명 / 공동 2명) */
    var baseSolo = 2500000, baseJoint = 2500000 * 2;
    var taxableSolo = Math.max(0, gain - baseSolo);
    var taxableJointEach = Math.max(0, gain / 2 - 2500000);
    var taxSolo = Math.round(bracketTax(taxableSolo) * 1.1);
    var taxJoint = Math.round(bracketTax(taxableJointEach) * 2 * 1.1);
    var saved = Math.max(0, taxSolo - taxJoint);
    /* ② 종부세 공제 — 단독 1세대1주택 12억 / 공동(각 9억) 합산 18억, 부부 1주택 특례면 12억 */
    var gongsi = Math.round(st.price * 0.72);
    var propSoloDed = 1200000000;
    var propJointDed = 1800000000;
    /* ③ 취득세 — 세대 기준이라 세율은 같다 */
    var acq = Math.round(st.price * acqRate(st.price));
    var burden = Math.max(0, Number(st.price) - (Number(st.right) || 0));
    return {
      joint: joint, gain: gain, baseSolo: baseSolo, baseJoint: baseJoint,
      taxSolo: taxSolo, taxJoint: taxJoint, saved: saved,
      gongsi: gongsi, propSoloDed: propSoloDed, propJointDed: propJointDed,
      propSolo: gongsi > propSoloDed, propJoint: gongsi > propJointDed,
      acq: acq, burden: burden, years: yearsRow(st.years)
    };
  }

  function buildJoint(allowFallback) {
    if ($('sg5JointOwnerCalc')) return true;
    var ref = $('v200Joint');
    if (!ref && allowFallback) ref = $('taxDiagnosis') || $('moveLoanCalc');
    if (!ref || !ref.parentNode) return false;
    jointState = jointRead();
    var st = jointState;
    var sec = document.createElement('section');
    sec.className = 'section v185 v223-joint v200-calc in';
    sec.id = 'sg5JointOwnerCalc';
    sec.setAttribute('data-group', 'status');
    sec.setAttribute('aria-labelledby', 'v223JointT');

    var typeChips = JTYPES.map(function (t) {
      return '<button type="button" data-jt="' + t.k + '"' + (st.type === t.k ? ' class="on"' : '') + '><b>' + t.name + '</b><span>' + (t.price / 100000000).toFixed(1) + '억</span></button>';
    }).join('');

    sec.innerHTML = '<span class="section-kicker">' + ico('i-buildings') + '공동명의 설계표</span>'
      + '<h2 id="v223JointT">단독명의와 공동명의, 공제·세율구간은 어떻게 갈릴까요?</h2>'
      + '<p class="section-desc">분양가와 차익을 넣으면 <b>기본공제·종부세 공제·세율구간</b>이 명의 형태에 따라 어떻게 달라지는지 표로 보여 드립니다. 총 세금 금액은 위쪽 <b>공동명의 시뮬레이터</b>에서 정밀 계산하세요.</p>'
      + '<div class="v223-hero" id="v223JnHero">'
      + '  <div class="v223-hero-ic">' + ico('i-scale', 20) + '</div>'
      + '  <div class="v223-hero-tx"><span class="v223-hero-k" id="v223JnHeroK">세율구간 분산 효과</span><span class="v223-hero-v" id="v223JnHeroV">—</span></div>'
      + '</div>'
      + '<div class="v223-card">'
      + '  <p class="v223-lbl">희망 평형 <em>분양가 추정</em></p>'
      + '  <div class="v223-seg v223-types" id="v223JnTypes" role="group" aria-label="희망 평형">' + typeChips + '</div>'
      + '  <div class="v223-grid2" style="margin-top:10px">'
      + '    <div class="v223-field"><label for="v223JnPrice">예상 분양가</label><input id="v223JnPrice" type="text" inputmode="numeric" autocomplete="off" value="' + num(st.price) + '"></div>'
      + '    <div class="v223-field"><div class="v223-jn-lb"><label for="v223JnRight">내 권리가액</label><button type="button" class="v185-btn sm ghost" id="v223JnMyBox">MY BOX</button></div><input id="v223JnRight" type="text" inputmode="numeric" autocomplete="off" value="' + (st.right ? num(st.right) : '') + '" placeholder="예: 200,000,000"></div>'
      + '  </div>'
      + '  <p class="v223-jn-hint" id="v223JnHint">이 권리가액은 표의 <b>내 예상 분담금(분양가 − 권리가액)</b>에 반영됩니다.</p>'
      + '  <p class="v223-lbl" style="margin-top:10px">명의 형태</p>'
      + '  <div class="v223-seg" id="v223JnForm" role="group" aria-label="명의 형태">'
      + '    <button type="button" data-jf="solo"' + (st.form === 'solo' ? ' class="on"' : '') + '>단독명의</button>'
      + '    <button type="button" data-jf="couple"' + (st.form === 'couple' ? ' class="on"' : '') + '>부부 5:5</button>'
      + '    <button type="button" data-jf="family"' + (st.form === 'family' ? ' class="on"' : '') + '>가족 지분</button>'
      + '  </div>'
      + '  <p class="v223-lbl" style="margin-top:10px">보유 기간 <em>양도 시점 기준</em></p>'
      + '  <div class="v223-seg" id="v223JnYears" role="group" aria-label="보유 기간">'
      + '    <button type="button" data-jy="lt2"' + (st.years === 'lt2' ? ' class="on"' : '') + '>2년 미만</button>'
      + '    <button type="button" data-jy="2to5"' + (st.years === '2to5' ? ' class="on"' : '') + '>2~5년</button>'
      + '    <button type="button" data-jy="gte5"' + (st.years === 'gte5' ? ' class="on"' : '') + '>5년 이상</button>'
      + '  </div>'
      + '  <p class="v223-lbl" style="margin-top:10px">예상 시세차익 <em>매도가 − 분양가</em></p>'
      + '  <div class="v223-field"><input id="v223JnGain" type="text" inputmode="numeric" autocomplete="off" value="' + num(st.gain) + '" aria-label="예상 시세차익"></div>'
      + '</div>'
      + '<div class="v223-card">'
      + '  <p class="v223-lbl">' + ico('i-scale', 14) + '항목별 비교 <em>단독 vs 공동 5:5</em></p>'
      + '  <div class="v223-tbl" id="v223JnTbl"></div>'
      + '  <p class="v223-note" id="v223JnTip"></p>'
      + '</div>'
      + '<div class="v223-card">'
      + '  <p class="v223-lbl">' + ico('i-doc', 14) + '분양신청 · 이주비 대출 전 확인</p>'
      + '  <div class="v223-tl" style="padding-left:0">'
      + '    <div style="font-size:.7rem;line-height:1.6;color:var(--v5-ink);word-break:keep-all;margin-bottom:6px"><b>① 대표조합원 1명을 정해 조합에 신고</b>해야 분양신청·총회 의결권을 행사할 수 있습니다.</div>'
      + '    <div style="font-size:.7rem;line-height:1.6;color:var(--v5-ink);word-break:keep-all"><b>② 지분 이전·대표 변경 때는 변경 신고</b>를 먼저 하고, 인감증명·대표선임 동의서를 함께 준비하세요.</div>'
      + '  </div>'
      + '  <p class="v223-src">근거: 도시정비법상 공유지분은 조합원 1명으로 보아 대표조합원이 권리를 행사합니다. 이주비 대출은 공동 차주 심사·한도가 따로 붙습니다.</p>'
      + '</div>'
      + '<div class="v223-acts v223-row2">'
      + '  <button type="button" class="v223-btn ghost sm" data-v223go="v200Joint">' + ico('i-calc', 13) + '총 세금 정밀 계산</button>'
      + '  <button type="button" class="v223-btn ghost sm" data-v223go="taxDiagnosis">' + ico('i-scale', 13) + '세금 1분 진단</button>'
      + '</div>';

    ref.parentNode.insertBefore(sec, ref.nextSibling);

    function paint() {
      var r = jointCalc(st);
      var y = r.years;
      var rows = [];
      rows.push('<div class="v223-tr th"><div class="v223-td">항목</div><div class="v223-td">단독명의</div><div class="v223-td">공동 5:5</div></div>');
      /* 기본공제 */
      rows.push('<div class="v223-tr"><div class="v223-td k">양도세 기본공제<small>사람별 연 250만</small></div>'
        + '<div class="v223-td v">250만<em>연 1명</em></div>'
        + '<div class="v223-td v best">500만<em>연 2명 합산</em></div></div>');
      /* 종부세 공제 */
      rows.push('<div class="v223-tr"><div class="v223-td k">종부세 공제<small>보유 지분 기준</small></div>'
        + '<div class="v223-td v">12억<em>' + (r.propSolo ? '이번 공시가 대상' : '대상 아님') + '</em></div>'
        + '<div class="v223-td v best">18억<em>' + (r.propJoint ? '이번 공시가 대상' : '대상 아님') + '</em></div></div>');
      /* 세율구간 */
      rows.push('<div class="v223-tr"><div class="v223-td k">세율구간 분산<small>차익 ' + eok(r.gain) + ' 기준</small></div>'
        + '<div class="v223-td v">' + won(r.taxSolo) + '<em>1인 누진</em></div>'
        + '<div class="v223-td v ' + (r.taxJoint < r.taxSolo ? 'best' : '') + '">' + won(r.taxJoint) + '<em>2인 분할</em></div></div>');
      /* 취득세 */
      rows.push('<div class="v223-tr"><div class="v223-td k">취득세<small>세대 기준 · 지분 무관</small></div>'
        + '<div class="v223-td v">' + won(r.acq) + '<em>동일</em></div>'
        + '<div class="v223-td v">' + won(r.acq) + '<em>지분별 납부</em></div></div>');
      /* 내 예상 분담금 — v499 · 내 권리가액 입력이 표에 반영되는 자리 */
      rows.push('<div class="v223-tr"><div class="v223-td k">내 예상 분담금<small>분양가 − 권리가액</small></div>'
        + '<div class="v223-td v">' + won(r.burden) + '<em>공통</em></div>'
        + '<div class="v223-td v">' + won(r.burden) + '<em>공통</em></div></div>');
      /* 보유기간 */
      rows.push('<div class="v223-tr"><div class="v223-td k">1주택 비과세<small>' + y.label + '</small></div>'
        + '<div class="v223-td v">' + y.exempt + '</div>'
        + '<div class="v223-td v">' + y.exempt + '</div></div>');
      rows.push('<div class="v223-tr"><div class="v223-td k">장기보유특별공제<small>' + y.label + '</small></div>'
        + '<div class="v223-td v">' + y.ltd + '</div>'
        + '<div class="v223-td v">' + y.ltd + '</div></div>');
      var tb = $('v223JnTbl');
      if (tb) tb.innerHTML = rows.join('');

      var savedTxt = r.saved > 0 ? '약 ' + eok(r.saved) + '원' : '차이 없음';
      var hv = $('v223JnHeroV'), hk = $('v223JnHeroK'), hero = $('v223JnHero');
      if (hv) hv.innerHTML = (st.form === 'solo' ? savedTxt + '<small>공동으로 바꾸면 줄어드는 구간세</small>' : savedTxt + '<small>차익 ' + eok(r.gain) + ' 기준 · 지방소득세 포함</small>');
      if (hk) hk.textContent = st.form === 'solo' ? '단독명의 기준 · 공동 전환 시' : '공동 5:5 기준 세율구간 절감';
      if (hero) hero.className = 'v223-hero' + (r.saved > 0 ? ' is-ok' : '');

      var tip = $('v223JnTip');
      if (tip) {
        var t = [];
        t.push('· 기본공제는 사람마다 연 250만 원이라, 지분을 나누면 <b>합산 500만 원</b>이 됩니다.');
        t.push('· 종부세는 공시가 약 ' + eok(r.gongsi) + '원으로 보면 ' + (r.propJoint ? (r.propSolo ? '두 경우 모두 대상' : '공동만 대상 아님') : '두 경우 모두 대상 아님') + '입니다. 부부 1주택 특례를 적용하면 공동도 합산 12억으로 같아집니다.');
        t.push('· 취득세율은 세대 기준이라 지분을 나눠도 같지만, <b>등기 1건 추가·공동 차주 심사</b>로 비용과 절차가 조금 늘어납니다.');
        t.push('· ' + y.note);
        tip.innerHTML = t.join('<br>');
      }
    }

    function bind() {
      var price = $('v223JnPrice'), right = $('v223JnRight'), gain = $('v223JnGain');
      if (price) {
        price.addEventListener('input', function () {
          st.price = parseInt(digits(price.value), 10) || 0; jointSave(); paint();
        });
        price.addEventListener('blur', function () { price.value = num(st.price); });
      }
      if (right) {
        right.addEventListener('input', function () {
          st.right = parseInt(digits(right.value), 10) || 0; jointSave(); paint();
        });
        right.addEventListener('blur', function () { if (st.right) right.value = num(st.right); });
      }
      var myBtn = $('v223JnMyBox');
      if (myBtn) {
        myBtn.addEventListener('click', function () {
          var b = myBox();
          var hint = $('v223JnHint');
          if (b && Number(b.right) > 0) {
            st.right = Number(b.right);
            if (right) right.value = num(st.right);
            jointSave(); paint();
            if (hint) hint.innerHTML = 'MY BOX의 권리가액 <b>' + eok(st.right) + '원</b>을 불러와 표의 <b>내 예상 분담금</b>에 반영했습니다.';
          } else if (hint) {
            hint.innerHTML = '<b>MY BOX에 저장된 권리가액이 없어요.</b> 홈의 <b>평형·권리가액 30초 설정</b>을 먼저 해 주세요.';
          }
          try { if (navigator.vibrate) navigator.vibrate(5); } catch (e) {}
        });
      }
      if (gain) {
        gain.addEventListener('input', function () {
          st.gain = parseInt(digits(gain.value), 10) || 0; jointSave(); paint();
        });
        gain.addEventListener('blur', function () { gain.value = num(st.gain); });
      }
      qsa('[data-jt]', sec).forEach(function (b) {
        b.addEventListener('click', function () {
          haptic('tab');
          st.type = b.getAttribute('data-jt');
          var t = jtOf(st.type);
          st.price = t.price;
          if (price) price.value = num(st.price);
          qsa('[data-jt]', sec).forEach(function (o) { o.classList.toggle('on', o === b); });
          jointSave(); paint();
        });
      });
      qsa('[data-jf]', sec).forEach(function (b) {
        b.addEventListener('click', function () {
          haptic('tab');
          st.form = b.getAttribute('data-jf');
          qsa('[data-jf]', sec).forEach(function (o) { o.classList.toggle('on', o === b); });
          jointSave(); paint();
        });
      });
      qsa('[data-jy]', sec).forEach(function (b) {
        b.addEventListener('click', function () {
          haptic('tab');
          st.years = b.getAttribute('data-jy');
          qsa('[data-jy]', sec).forEach(function (o) { o.classList.toggle('on', o === b); });
          jointSave(); paint();
        });
      });
    }
    bind();
    paint();
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     3) 내 재개발 D-Day 캘린더
     ═══════════════════════════════════════════════════════════════════════ */
  var DDAY_KEY = 'sg5_dday_v1';   /* v200DDay와 같은 키 — 두 화면이 같은 목록을 본다 */

  /* 구역 마일스톤 — index.html #scheduleCal 데이터와 같은 출처만 옮겨 적었다.
     p: 'day' 확정 · 'month'/'half' 예정(월·반기 단위) · 'tbd' 날짜 미정 */
  var MILES = [
    { id: 'cost-reply', date: '2026-12-31', state: 'confirmed', p: 'day', title: '시공사 공사비 회신 도착 — 조합 공지', note: '12.17 도급공사비 공문 · 12.31 조합 공지 (1조 9,364억 → 1조 8,319억, 1,045억↓ · 확정 아님)' },
    { id: 'board-2027-01', date: '2027-01-07', state: 'confirmed', p: 'day', title: '이사회 — 통합심의 추진의 건 상정·심의·의결', note: '조합 공지 2026. 12. 31. · 기존 설계변경안(대안1) 토대' },
    { id: 'election', date: '2027-03-01', state: 'expected', p: 'month', title: '차기 조합장 선거', note: '2027년 3월 예정 · 조합 공고 전' },
    { id: 'mdc-plan', date: '2027-06-30', state: 'expected', p: 'half', title: '관리처분계획(안) 수립 · 총회', note: '2027년 상반기 예상 · 분담금·이주·일반분양이 숫자로 확정되는 단계' },
    { id: 'move', date: null, state: 'tbd', p: 'none', title: '이주 · 철거', note: '관리처분인가 이후 · 날짜 미정' },
    { id: 'build', date: null, state: 'tbd', p: 'none', title: '착공 · 일반분양 · 준공', note: '착공 이후 · 날짜 미정' }
  ];

  /* 관리처분 인가 예상 — v212와 같은 부산 378곳 통과기간 분포(중앙값 13.8개월) */
  var MW_PASSED = [0.4, 2.9, 6.4, 9.6, 11.0, 11.3, 11.6, 11.7, 12.5, 12.7, 12.7, 14.9, 15.6, 15.7, 15.9, 19.4, 23.0, 23.9, 33.5, 36.1, 42.1, 51.2];
  var MW_SINCE = Date.UTC(2024, 6, 29);
  function mgmtEstimate() {
    var today = todayUtc();
    var ours = Math.max(0, (today - MW_SINCE) / 86400000) / 30.44;
    var tails = MW_PASSED.filter(function (t) { return t > ours + 0.05; });
    if (!tails.length) return { ours: ours, lo: null, hi: null };
    var remain = tails.map(function (t) { return Math.max(0.5, t - ours); });
    var nowStr = ymd();
    return {
      ours: ours,
      lo: addMonths(nowStr, remain[0]),
      hi: addMonths(nowStr, remain[remain.length - 1]),
      remain: remain
    };
  }

  function ddayItems() {
    var est = mgmtEstimate();
    var out = [];
    MILES.forEach(function (m) {
      out.push({ id: 'm-' + m.id, kind: 'sg5', date: m.date, state: m.state, p: m.p, title: m.title, note: m.note });
    });
    if (est.lo) {
      out.push({
        id: 'm-mdc-approve', kind: 'sg5', date: isoOf(est.lo), state: 'estimate', p: 'day',
        title: '관리처분 인가 예상',
        note: '범위 ' + isoOf(est.lo).slice(0, 7).replace('-', '.') + '~' + isoOf(est.hi).slice(0, 7).replace('-', '.') + ' · 가장 이른 경우 기준'
      });
    }
    var mine = ddayRead();
    mine.forEach(function (o, i) {
      out.push({ id: 'u-' + i, kind: 'mine', date: o.date, state: 'mine', p: 'day', title: o.label, note: '내가 담은 일정 · 이 기기에만 저장', _o: o });
    });
    out.sort(function (a, b) {
      if (!a.date && !b.date) return 0;
      if (!a.date) return 1;
      if (!b.date) return -1;
      return a.date < b.date ? -1 : (a.date > b.date ? 1 : 0);
    });
    return out;
  }

  function ddayRead() {
    var a = LSjson(DDAY_KEY, null);
    if (!Array.isArray(a)) return [];
    return a.filter(function (o) { return o && typeof o.label === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(String(o.date)); }).slice(0, 30);
  }
  function ddayWrite(arr) { LSset(DDAY_KEY, JSON.stringify(arr.slice(0, 30))); }

  var ddayFilter = 'all';

  function buildDday() {
    if ($('sg5DdayCalendar')) return true;
    var ref = $('scheduleCal');
    if (!ref || !ref.parentNode) return false;
    var sec = document.createElement('section');
    sec.className = 'section v185 v223-dday v200-calc in';
    sec.id = 'sg5DdayCalendar';
    sec.setAttribute('data-group', 'status');
    sec.setAttribute('aria-labelledby', 'v223DdT');

    var est = mgmtEstimate();
    sec.innerHTML = '<span class="section-kicker">' + ico('i-calendar') + '내 재개발 D-Day</span>'
      + '<h2 id="v223DdT">구역 일정과 내 일정을 한 화면에서, D-Day로 셉니다</h2>'
      + '<p class="section-desc">확정·예정된 <b>구역 마일스톤</b>과 내가 담은 <b>서류·세무 일정</b>을 함께 보여 드립니다. 남은 날짜를 세고, 휴대폰 캘린더(<b>.ics</b>)로 한 번에 저장할 수 있습니다.</p>'
      + '<div class="v223-hero">'
      + '  <div class="v223-hero-ic">' + ico('i-clock', 20) + '</div>'
      + '  <div class="v223-hero-tx"><span class="v223-hero-k">가장 가까운 일정</span><span class="v223-hero-v" id="v223DdNext">—</span></div>'
      + '</div>'
      + '<div class="v223-card">'
      + '  <div class="v223-filt" id="v223DdFilt" role="group" aria-label="일정 구분">'
      + '    <button type="button" data-df="all" class="on">전체</button>'
      + '    <button type="button" data-df="sg5">구역 일정</button>'
      + '    <button type="button" data-df="mine">내 일정</button>'
      + '  </div>'
      + '  <div class="v223-list" id="v223DdList"></div>'
      + '  <p class="v223-src" id="v223DdSrc">관리처분 인가 예상은 부산 378곳 실제 통과기간 분포(2026.09.30 기준)로 계산한 범위이며 확정 일정이 아닙니다.'
      + (est.lo ? ' 지금은 사업시행인가 후 ' + est.ours.toFixed(1) + '개월째(변경인가 절차 진행 중) · 예상 ' + isoOf(est.lo).slice(0, 7).replace('-', '.') + '~' + isoOf(est.hi).slice(0, 7).replace('-', '.') : '') + '</p>'
      + '</div>'
      + '<div class="v223-card">'
      + '  <p class="v223-lbl">' + ico('i-doc', 14) + '내 일정 담기 <em>이 기기에만 저장</em></p>'
      + '  <div class="v223-grid2">'
      + '    <div class="v223-field"><label for="v223DdLabel">일정 이름</label><input id="v223DdLabel" type="text" autocomplete="off" maxlength="24" placeholder="예: 세무 상담"></div>'
      + '    <div class="v223-field"><label for="v223DdDate">날짜</label><input id="v223DdDate" type="date"></div>'
      + '  </div>'
      + '  <div class="v223-acts v223-row2" style="margin-top:8px">'
      + '    <button type="button" class="v223-btn pri sm" id="v223DdAdd">' + ico('i-check', 14) + '내 일정 담기</button>'
      + '    <button type="button" class="v223-btn sm" id="v223DdIcsAll">' + ico('i-download', 14) + '전체 .ics 저장</button>'
      + '  </div>'
      + '  <p class="v223-msg" id="v223DdMsg" role="status" aria-live="polite"></p>'
      + '  <p class="v223-src">날짜는 조합 공고·통지서로 확인하세요. 내 일정은 <b>이 기기</b>에만 저장되고 서버로 보내지 않습니다.</p>'
      + '</div>'
      + '<div class="v223-acts v223-row2">'
      + '  <button type="button" class="v223-btn ghost sm" data-v223go="scheduleCal">' + ico('i-calendar', 13) + '주요 일정 캘린더</button>'
      + '  <button type="button" class="v223-btn ghost sm" data-v223go="sg5LeaseTimeline">' + ico('i-clock', 13) + '세입자 만기 타임라인</button>'
      + '</div>';

    ref.parentNode.insertBefore(sec, ref.nextSibling);

    function itemRow(it) {
      var dd = it.date ? dayDiff(it.date) : null;
      var past = dd != null && dd < 0;
      var ddCls = '';
      if (dd === 0) ddCls = ' is-today';
      else if (dd != null && dd > 0 && dd <= 14) ddCls = ' is-soon';
      var ddMain = dd == null ? '미정' : (dd === 0 ? 'D-DAY' : (dd > 0 ? 'D-' + dd : 'D+' + (-dd)));
      var ddSub = dd == null ? '날짜' : (past ? '지남' : (dd === 0 ? '오늘' : '남음'));
      var tagCls = it.state === 'confirmed' ? 'blue' : (it.state === 'expected' ? 'warn' : (it.state === 'estimate' ? '' : (it.state === 'mine' ? 'mine' : '')));
      var tagTxt = it.state === 'confirmed' ? '확정' : (it.state === 'expected' ? '예정' : (it.state === 'estimate' ? '예상' : (it.state === 'mine' ? '내 일정' : '미정')));
      var dateTxt = it.date ? it.date.replace(/-/g, '. ') : '날짜 미정';
      dateTxt = dateTxt.replace(/ /g, '&nbsp;');
      var act = '';
      if (it.date) act += '<button type="button" class="v223-icb" data-ics="' + esc(it.id) + '" aria-label="' + esc(it.title) + ' 캘린더 저장">' + ico('i-download', 15) + '</button>';
      if (it.kind === 'mine') act += '<button type="button" class="v223-icb del" data-del="' + esc(it.id) + '" aria-label="' + esc(it.title) + ' 삭제">' + ico('i-x', 14) + '</button>';
      return '<div class="v223-it' + (past ? ' is-past' : '') + '">'
        + '<div class="v223-it-dd' + ddCls + '"><b>' + ddMain + '</b><em>' + ddSub + '</em></div>'
        + '<div class="v223-it-b"><span class="v223-it-t">' + esc(it.title) + '<span class="v223-bdg ' + tagCls + '">' + tagTxt + '</span></span>'
        + '<span class="v223-it-s">' + dateTxt + ' · ' + esc(it.note) + '</span></div>'
        + (act ? '<div class="v223-it-a">' + act + '</div>' : '')
        + '</div>';
    }

    function paint() {
      var all = ddayItems();
      var list = all.filter(function (it) {
        if (ddayFilter === 'all') return true;
        return it.kind === ddayFilter;
      });
      var box = $('v223DdList');
      if (box) {
        if (!list.length) {
          box.innerHTML = '<div class="v223-empty">' + (ddayFilter === 'mine' ? '아직 담은 내 일정이 없습니다.<br>아래에서 서류·세무 일정을 담아 보세요.' : '표시할 일정이 없습니다.') + '</div>';
        } else {
          box.innerHTML = list.map(itemRow).join('');
        }
        qsa('[data-ics]', box).forEach(function (b) {
          b.addEventListener('click', function () {
            haptic('save');
            var id = b.getAttribute('data-ics');
            var it = all.filter(function (o) { return o.id === id; })[0];
            if (it) icsDownload([it], '서금사5구역-' + (it.kind === 'mine' ? '내일정' : '구역일정'));
          });
        });
        qsa('[data-del]', box).forEach(function (b) {
          b.addEventListener('click', function () {
            haptic('warn');
            var id = b.getAttribute('data-del');
            var idx = parseInt(String(id).replace('u-', ''), 10);
            var arr = ddayRead();
            if (!isNaN(idx) && arr[idx]) {
              arr.splice(idx, 1);
              ddayWrite(arr); paint(); msg('삭제했습니다.');
            }
          });
        });
      }
      /* 가장 가까운 일정 */
      var next = all.filter(function (o) { return o.date && dayDiff(o.date) >= 0; })[0];
      var nx = $('v223DdNext');
      if (nx) {
        if (!next) nx.textContent = all.length ? '남은 일정이 없습니다' : '—';
        else nx.innerHTML = esc(next.title) + '<small>' + dText(dayDiff(next.date)) + ' · ' + next.date.slice(5, 7).replace(/^0/, '') + '월 ' + next.date.slice(8, 10).replace(/^0/, '') + '일</small>';
      }
    }
    function msg(t, err) {
      var m = $('v223DdMsg');
      if (!m) return;
      m.textContent = t || '';
      m.className = 'v223-msg' + (err ? ' err' : ' ok');
    }

    qsa('[data-df]', sec).forEach(function (b) {
      b.addEventListener('click', function () {
        haptic('tab');
        ddayFilter = b.getAttribute('data-df');
        qsa('[data-df]', sec).forEach(function (o) { o.classList.toggle('on', o === b); });
        paint();
      });
    });

    var add = $('v223DdAdd');
    if (add) add.addEventListener('click', function () {
      var l = $('v223DdLabel'), d = $('v223DdDate');
      var label = String(l ? l.value : '').trim();
      var date = String(d ? d.value : '');
      if (!label) { msg('일정 이름을 적어 주세요.', true); return; }
      if (!parseYmd(date)) { msg('날짜를 골라 주세요.', true); return; }
      var arr = ddayRead();
      if (arr.some(function (o) { return o.label === label && o.date === date; })) { msg('이미 담긴 일정입니다.', true); return; }
      arr.push({ label: label.slice(0, 24), date: date });
      ddayWrite(arr);
      if (l) l.value = '';
      if (d) d.value = '';
      haptic('save');
      paint();
      msg('담았습니다. D-Day로 세어 드립니다.');
    });

    var allics = $('v223DdIcsAll');
    if (allics) allics.addEventListener('click', function () {
      haptic('save');
      var all = ddayItems().filter(function (o) { return !!o.date; });
      if (!all.length) { msg('먼저 일정을 담아 주세요.', true); return; }
      var r223 = icsDownload(all, '서금사5구역-D-Day');
      if (r223 !== 'sheet') msg('캘린더 파일을 내려받았습니다. 열어서 추가하세요.');
    });

    paint();
    /* 다른 곳에서 목록이 바뀌었거나 다시 화면에 들어오면 새로 읽는다 */
    try {
      window.addEventListener('storage', function (e) {
        if (e && e.key === DDAY_KEY) paint();
      });
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) paint();
      });
      if (window.IntersectionObserver) {
        var io = new IntersectionObserver(function (es) {
          for (var i = 0; i < es.length; i++) if (es[i].isIntersecting) { paint(); break; }
        }, { threshold: 0.05 });
        io.observe(sec);
      }
    } catch (e) {}
    return true;
  }

  /* ── .ics (RFC 5545 · UTF-8 · 75옥타브 접기) ──────────────────────────── */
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
  function icsNextDay(dateStr) {
    var t = parseYmd(dateStr);
    if (!t) return dateStr.replace(/-/g, '');
    var n = new Date(t.getTime() + 86400000);
    return '' + n.getUTCFullYear() + pad2(n.getUTCMonth() + 1) + pad2(n.getUTCDate());
  }
  function icsHash(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    return Math.abs(h);
  }
  function icsEvent(it, stamp) {
    var start = String(it.date).replace(/-/g, '');
    var precNote = it.p === 'month' ? ' (월 단위 예정 — 정확한 날짜는 공고로 확인)' : (it.p === 'half' ? ' (반기 단위 예상 — 정확한 날짜는 공고로 확인)' : '');
    var summary = (it.state === 'mine' ? '[내 일정] ' : '[서금사5] ') + it.title;
    var desc = (it.note || '') + precNote + '\n서금사5구역 조합원 안내 · ' + PAGE + '#sg5DdayCalendar';
    var lines = [
      'BEGIN:VEVENT',
      'UID:sg5v223-' + start + '-' + icsHash(it.id + it.title) + '@seogeumsa5-guide',
      'DTSTAMP:' + stamp,
      'DTSTART;VALUE=DATE:' + start,
      'DTEND;VALUE=DATE:' + icsNextDay(it.date),
      'SUMMARY:' + icsEsc(summary),
      'DESCRIPTION:' + icsEsc(desc),
      'CATEGORIES:' + icsEsc(it.state === 'mine' ? '서금사5구역 내 일정' : '서금사5구역 사업 일정'),
      'TRANSP:OPAQUE',
      'URL:' + PAGE + '#sg5DdayCalendar',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:' + icsEsc(it.title + ' 하루 전'),
      'TRIGGER:-P1D',
      'END:VALARM',
      'END:VEVENT'
    ];
    return lines.map(icsFold).join('\r\n');
  }
  function icsDownload(items, name) {
    /* v361 — 전용 앱(APK)은 blob: 내려받기를 막는다. 앱 안에서는 달력 앱·구글 캘린더·문구 복사로 잇는다 */
    if (window.SG5CalApp && window.SG5CalApp.isApp()
      && window.SG5CalApp.open({ events: (items || []).slice() })) return 'sheet';
    try {
      var stamp = icsStamp();
      var head = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//seogeumsa5-guide//v223 D-Day//KO',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'X-WR-CALNAME:' + icsEsc(name),
        'X-WR-TIMEZONE:Asia/Seoul'
      ];
      var body = items.map(function (it) { return icsEvent(it, stamp); }).join('\r\n');
      var text = head.map(icsFold).join('\r\n') + '\r\n' + body + '\r\nEND:VCALENDAR\r\n';
      var blob = new Blob([text], { type: 'text/calendar;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'sg5-dday-' + compact() + '.ics';
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        try { document.body.removeChild(a); } catch (e) {}
        setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) {} }, 4000);
      }, 120);
      return true;
    } catch (e) {
      toast('캘린더 파일을 만들지 못했습니다.', 'err');
      return false;
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     4) 공통 동작 · 실행
     ═══════════════════════════════════════════════════════════════════════ */
  function bindGo() {
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-v223go]') : null;
      if (!t) return;
      e.preventDefault();
      go(t.getAttribute('data-v223go'));
    });
  }

  function safe(n, fn) { try { fn(); } catch (e) { if (window.console && console.warn) console.warn('[v223] ' + n, e && e.message); } }

  var mounted = { lease: false, joint: false, dday: false };
  function mount(allowFallback) {
    safe('css', injectCss);
    if (!mounted.lease) mounted.lease = safe2('lease', function () { return buildLease(allowFallback); });
    if (!mounted.joint) mounted.joint = safe2('joint', function () { return buildJoint(allowFallback); });
    if (!mounted.dday) mounted.dday = safe2('dday', buildDday);
    return mounted.lease && mounted.joint && mounted.dday;
  }
  function safe2(n, fn) {
    try { return fn() === true; } catch (e) { if (window.console && console.warn) console.warn('[v223] ' + n, e && e.message); return false; }
  }

  function boot() {
    bindGo();
    mount(false);
    /* v200 섹션이 늦게 만들어지므로 몇 번 더 확인하고, 6초 뒤에도 없으면 안전하게 대체 위치에 넣는다 */
    [260, 600, 900, 1500, 2400, 3600, 5000].forEach(function (ms) {
      setTimeout(function () { mount(false); }, ms);
    });
    setTimeout(function () { mount(true); }, 6200);
    setTimeout(function () { mount(true); }, 9000);
    window.addEventListener('load', function () { setTimeout(function () { mount(false); }, 200); setTimeout(function () { mount(true); }, 2500); });
    /* 섹션이 나중에 생기는 경우(탭 전환·지연 빌드)에도 한 번 더 */
    if (window.MutationObserver) {
      try {
        var mo = new MutationObserver(function () {
          if (mounted.lease && mounted.joint && mounted.dday) { try { mo.disconnect(); } catch (e) {} return; }
          mount(false);
        });
        mo.observe(document.body, { childList: true, subtree: true });
      } catch (e) {}
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 120); });
  else setTimeout(boot, 120);

  window.SG5V223 = {
    version: V,
    mount: function () { return mount(false); },
    openDday: function () { go('sg5DdayCalendar'); },
    lease: function () { return leaseState; },
    joint: function () { return jointState; },
    ics: icsDownload
  };
})();
