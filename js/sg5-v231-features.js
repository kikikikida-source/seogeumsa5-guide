/* ═══════════════════════════════════════════════════════════════════════════
   v231 · 고도화 R2 2차 — 기능 3종 + 넓은 화면 2단 + 따라오는 KPI 캡슐 (배포 번호 v232)
   ───────────────────────────────────────────────────────────────────────────
   설계: benchmarking/2026-12-07-upgrade-r2.md 의 ①②③⑧⑩
     ① 납부 영수증 대장      #sg5PaymentLedger       낸 돈 기록 · 누적 납부율 · 남은 금액
     ② 내게 해당되는 공고만   #sg5MyNoticesFilter     공지 목록 위 조건 칩 · 마감 임박 배지
     ③ 이주비 막힘 요인 점검  #sg5MoveLoanBlockCheck  7문항 → 3색 신호등 · 할 일 3개
     ⑧ 넓은 화면 2단         #sg5WideRail           1024px+ 좌 288px 레일 + 우 본문
     ⑩ 따라오는 KPI 캡슐     #sg5StickyKpiCapsule    내 분담금 · D-day · 4/8단계
   · 새 api/*.js 파일은 만들지 않는다(Vercel Hobby 함수 12개 제한).
   · 기존 기능은 하나도 지우지 않는다. 이 파일은 덧붙이기만 한다.
   · 개인 금융 기록·영수증 사진은 기기(localStorage·IndexedDB)에만 저장한다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v231) return;
  window.__sg5v231 = 1;

  var V = 'v233';

  /* ── 기본 도구 ─────────────────────────────────────────────────────── */
  function $(id) { return document.getElementById(id); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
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
    try { if (navigator.vibrate) navigator.vibrate(kind === 'tab' ? 9 : 7); } catch (e) {}
  }
  function LSget(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function LSset(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function n0(n) { return Math.round(Number(n) || 0).toLocaleString('ko-KR'); }
  function eok(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    if (!n) return '0';
    var e = Math.floor(n / 100000000), m = Math.round((n % 100000000) / 10000);
    if (e && m) return e + '억 ' + m.toLocaleString('ko-KR') + '만';
    if (e) return e + '억';
    return m.toLocaleString('ko-KR') + '만';
  }
  function won(n) { return eok(n) + ' 원'; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function todayISO() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function dateText(iso) {
    var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return String(iso || '');
    return m[1] + '. ' + Number(m[2]) + '. ' + Number(m[3]) + '.';
  }
  function ddayNum(y, m, d) {
    var now = new Date();
    var t = new Date(y, m - 1, d);
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((t - today) / 86400000);
  }
  function toast(msg, kind) {
    var el = $('v231Toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v231Toast';
      el.className = 'f231-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.className = 'f231-toast is-on' + (kind === 'err' ? ' is-err' : '');
    clearTimeout(el.__t);
    el.__t = setTimeout(function () { el.className = 'f231-toast'; }, 2400);
  }
  function jump(id) {
    if (typeof window.sg5JumpTo === 'function') { try { window.sg5JumpTo(id, { flash: true, exitSearch: true }); return; } catch (e) {} }
    var el = $(id);
    if (el && el.scrollIntoView) { try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e2) { el.scrollIntoView(); } }
  }

  /* ── MY BOX (분담금 계산의 기준) ──────────────────────────────────── */
  var MY_KEY = 'sg5_my_home_v1';
  var TYPES = [
    { k: '59', label: '59㎡', py: 25, price: 450000000 },
    { k: '84', label: '84㎡', py: 34, price: 627780000 },
    { k: '99', label: '99㎡', py: 40, price: 740000000 },
    { k: '116', label: '116㎡', py: 47, price: 860000000 },
    { k: '127', label: '127㎡', py: 51, price: 940000000 },
    { k: '95T', label: '95T', py: 38, price: 780000000 },
    { k: '103T', label: '103T', py: 42, price: 840000000 }
  ];
  function typeOf(price) {
    var p = String(price || '');
    for (var i = 0; i < TYPES.length; i++) if (String(TYPES[i].price) === p) return TYPES[i];
    return TYPES[1];
  }
  function myRead() {
    try {
      var d = JSON.parse(localStorage.getItem(MY_KEY) || 'null');
      if (d && typeof d.right === 'number' && d.right > 0 && d.price) return d;
    } catch (e) {}
    return null;
  }
  function myCalc() {
    var d = myRead();
    if (!d) return null;
    var t = typeOf(d.price);
    var pay = Math.max(0, t.price - d.right);
    var refund = Math.max(0, d.right - t.price);
    return { right: d.right, price: t.price, type: t, pay: pay, refund: refund };
  }

  /* ═══════════════════════════════════════════════════════════════════════
     공통 스타일
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = [
    /* 섹션 공통 */
    '.f231-sec{scroll-margin-top:112px}',
    '.f231-sec h2{letter-spacing:-.03em;word-break:keep-all}',
    '.f231-tnums{font-variant-numeric:tabular-nums;-webkit-font-feature-settings:"tnum" 1;font-feature-settings:"tnum" 1}',

    /* ═══ ① 납부 영수증 대장 ═══ */
    '.f231-pay{border:1px solid var(--v5-line);border-radius:18px;padding:14px 13px 12px;background:linear-gradient(178deg,rgba(22,136,240,.085),rgba(22,136,240,.012) 62%,rgba(22,136,240,0))}',
    'html[data-theme="dark"] .f231-pay{background:linear-gradient(178deg,rgba(95,176,255,.14),rgba(95,176,255,.02) 62%,rgba(95,176,255,0))}',
    '.f231-pay-top{display:flex;align-items:flex-end;justify-content:space-between;gap:10px}',
    '.f231-pct{font-size:2.05rem;font-weight:900;letter-spacing:-.055em;line-height:.95;color:var(--v5-brand);font-variant-numeric:tabular-nums}',
    '.f231-pct small{font-size:.78rem;font-weight:900;margin-left:1px;letter-spacing:-.02em}',
    '.f231-pct.is-zero{color:var(--v5-sub)}',
    '.f231-of{font-size:.64rem;font-weight:800;color:var(--v5-sub);line-height:1.5;text-align:right;word-break:keep-all}',
    '.f231-of b{color:var(--v5-ink);font-weight:900;font-size:.7rem;font-variant-numeric:tabular-nums}',
    '.f231-of i{display:block;font-style:normal}',
    '.f231-bar{position:relative;height:13px;border-radius:999px;background:rgba(148,163,184,.26);margin:11px 0 9px;overflow:hidden}',
    '.f231-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#1688F0 0%,#4FC3F7 100%);width:0;transition:width .75s cubic-bezier(.22,.9,.3,1);min-width:0}',
    '.f231-bar i.is-on{min-width:6px}',
    '.f231-bar span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:.56rem;font-weight:900;color:#3b4a5f;letter-spacing:.01em}',
    'html[data-theme="dark"] .f231-bar{background:rgba(148,163,184,.2)}',
    '.f231-cells{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:2px}',
    '.f231-cell{min-width:0;padding:7px 8px;border-radius:11px;background:var(--v5-bg);border:1px solid var(--v5-line)}',
    '.f231-cell span{display:block;font-size:.56rem;font-weight:800;color:var(--v5-sub);line-height:1.3}',
    '.f231-cell b{display:block;margin-top:1px;font-size:.8rem;font-weight:900;color:var(--v5-ink);letter-spacing:-.035em;line-height:1.3;word-break:keep-all;overflow-wrap:anywhere}',
    '.f231-cell.is-left b{color:var(--v5-brand)}',
    '.f231-next{margin-top:8px;font-size:.65rem;font-weight:700;color:var(--v5-sub);line-height:1.5;word-break:keep-all}',
    '.f231-next b{color:var(--v5-ink);font-weight:900}',
    '.f231-acts{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0}',
    '.f231-acts .v185-btn{flex:0 1 auto}',
    '.f231-form{margin:10px 0 0;padding:12px 11px 11px;border:1px solid var(--v5-line);border-radius:15px;background:var(--v5-soft)}',
    '.f231-frow{display:grid;grid-template-columns:1fr 1.25fr;gap:7px}',
    '.f231-fl{display:flex;flex-direction:column;gap:4px;margin:0 0 8px;font-size:.64rem;font-weight:800;color:var(--v5-sub)}',
    '.f231-fl input{width:100%;box-sizing:border-box;padding:9px 10px;border-radius:10px;border:1px solid var(--v5-line);background:var(--v5-bg);color:var(--v5-ink);font-family:inherit;font-size:.82rem;font-weight:800;line-height:1.3;font-variant-numeric:tabular-nums}',
    '.f231-kinds{display:flex;flex-wrap:wrap;gap:4px;margin:0 0 9px}',
    '.f231-kind{padding:7px 10px;border-radius:999px;border:1px solid var(--v5-line);background:var(--v5-bg);color:var(--v5-sub);font-family:inherit;font-size:.66rem;font-weight:800;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .16s ease,border-color .16s ease,color .16s ease}',
    '.f231-kind.on{background:rgba(22,136,240,.12);border-color:var(--v5-brand);color:var(--v5-brand);box-shadow:0 0 0 1px var(--v5-brand) inset}',
    'html[data-theme="dark"] .f231-kind.on{background:rgba(95,176,255,.18);color:#bfe0ff}',
    '.f231-photo{display:flex;align-items:center;gap:7px;margin:0 0 8px;flex-wrap:wrap}',
    '.f231-photo-n{font-size:.64rem;font-weight:700;color:var(--v5-sub);flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.f231-x{border:0;background:transparent;color:var(--v5-sub);font-family:inherit;font-size:.64rem;font-weight:800;text-decoration:underline;cursor:pointer;padding:4px}',
    '.f231-msg{min-height:1em;margin:2px 0 4px;font-size:.66rem;font-weight:800;color:var(--v5-sub)}',
    '.f231-msg.err{color:#c0392b}',
    'html[data-theme="dark"] .f231-msg.err{color:#ffb4a8}',
    '.f231-facts{display:flex;justify-content:flex-end;gap:6px}',
    '.f231-list{list-style:none;margin:11px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}',
    '.f231-row{display:flex;align-items:center;gap:9px;padding:9px 10px;border:1px solid var(--v5-line);border-radius:13px;background:var(--v5-bg)}',
    '.f231-row-d{flex:0 0 auto;width:56px;text-align:center;padding-right:8px;border-right:1px solid var(--v5-line)}',
    '.f231-row-d b{display:block;font-size:.69rem;font-weight:900;color:var(--v5-ink);letter-spacing:-.03em;line-height:1.2;font-variant-numeric:tabular-nums}',
    '.f231-row-d em{display:block;margin-top:2px;font-style:normal;font-size:.56rem;font-weight:800;color:var(--v5-sub)}',
    '.f231-row-b{flex:1 1 auto;min-width:0}',
    '.f231-row-b b{display:block;font-size:.82rem;font-weight:900;color:var(--v5-ink);letter-spacing:-.03em;line-height:1.25;font-variant-numeric:tabular-nums}',
    '.f231-row-b em{display:block;margin-top:1px;font-style:normal;font-size:.6rem;font-weight:700;color:var(--v5-sub);line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.f231-thumb{flex:0 0 auto;width:38px;height:38px;padding:0;border-radius:9px;border:1px solid var(--v5-line);background:var(--v5-soft);overflow:hidden;cursor:pointer}',
    '.f231-thumb img{width:100%;height:100%;object-fit:cover;display:block}',
    '.f231-thumb.is-none{display:grid;place-items:center;color:var(--v5-sub);opacity:.55;cursor:default}',
    '.f231-del{flex:0 0 auto;width:28px;height:28px;padding:0;border:0;border-radius:50%;background:rgba(148,163,184,.16);color:var(--v5-sub);font-size:.74rem;font-weight:900;line-height:1;cursor:pointer}',
    '.f231-empty{margin:12px 0 0;padding:13px 12px;border:1px dashed var(--v5-line);border-radius:13px;text-align:center;font-size:.7rem;font-weight:700;color:var(--v5-sub);line-height:1.55;word-break:keep-all}',
    '.f231-empty b{display:block;color:var(--v5-ink);font-size:.76rem;font-weight:900;margin-bottom:3px}',
    '.f231-view{position:fixed;inset:0;z-index:10070;display:none;align-items:center;justify-content:center;background:rgba(5,10,20,.86);padding:16px}',
    '.f231-view.is-on{display:flex}',
    '.f231-view img{max-width:100%;max-height:82vh;border-radius:12px;box-shadow:0 20px 60px rgba(0,0,0,.5)}',
    '.f231-view button{position:absolute;top:calc(env(safe-area-inset-top,0px) + 12px);right:14px;width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.92);color:#0f172a;font-size:1rem;font-weight:900;cursor:pointer}',

    /* ═══ ② 내게 해당되는 공고만 (공지 모달 안) ═══ */
    '.f231-nf{padding:10px 14px 9px;border-bottom:1px solid var(--an-line,#e2e8f0);background:var(--an-card,#fff);flex:0 0 auto}',
    '.f231-nf-top{display:flex;align-items:center;gap:8px}',
    '.f231-nf-t{flex:1 1 auto;min-width:0}',
    '.f231-nf-t b{display:block;font-size:.76rem;font-weight:900;color:var(--an-ink,#0f172a);letter-spacing:-.03em;line-height:1.3}',
    /* v538 — 부제 9.9px·3.04:1 → 11px #5A6572(5.9:1), 필터 칩 24~30px → 44px */
    '.f231-nf-t span{display:block;margin-top:1px;font-size:11px;font-weight:800;color:#5A6572;line-height:1.35}',
    '.f231-nf-tg{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:44px;padding:0 14px;border-radius:999px;border:1px solid var(--an-line,#e2e8f0);background:transparent;color:#5A6572;font-family:inherit;font-size:12px;font-weight:900;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.f231-nf-tg[aria-pressed="true"]{background:#1266c4;border-color:#1266c4;color:#fff;box-shadow:0 3px 10px rgba(18,102,196,.32)}',
    '.f231-nf-chips{display:flex;flex-wrap:wrap;gap:6px;padding:7px 0 1px;margin:0}',
    '.f231-nf-chips::-webkit-scrollbar{display:none}',
    '.f231-nfc{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 13px;border-radius:999px;border:1px solid var(--an-line,#e2e8f0);background:transparent;color:#5A6572;font-family:inherit;font-size:11.5px;font-weight:800;cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent}',
    '.f231-nfc.on{background:rgba(22,136,240,.1);border-color:#9cc9f5;color:#1266c4}',
    '.f231-nfc.is-soon.on{background:rgba(239,68,68,.1);border-color:#fca5a5;color:#c0392b}',
    '.f231-nfc em{font-style:normal;margin-left:3px;font-weight:900;opacity:.9}',
    'html[data-theme="dark"] .f231-nf{background:#171c22}',
    'html[data-theme="dark"] .f231-nf-t b{color:#e9edf2}',
    'html[data-theme="dark"] .f231-nf-t span{color:#9aa4b2}',
    'html[data-theme="dark"] .f231-nf-tg{border-color:#2a323c;color:#b6c0cb}',
    'html[data-theme="dark"] .f231-nf-tg[aria-pressed="true"]{background:#1D66CE;border-color:#1D66CE;color:#fff}',
    'html[data-theme="dark"] .f231-nfc{border-color:#2a323c;color:#b6c0cb}',
    'html[data-theme="dark"] .f231-nfc.on{background:rgba(95,176,255,.16);border-color:#3a6f9e;color:#bfe0ff}',
    '.f231-tags{display:inline-flex;flex-wrap:wrap;gap:3px;margin-left:5px;vertical-align:middle}',
    '.f231-tag{padding:1px 6px;border-radius:6px;background:rgba(148,163,184,.20);color:#3F4E63;font-size:10.5px;font-weight:900;line-height:1.6;white-space:nowrap}',
    '.f231-tag.is-mine{background:rgba(22,136,240,.12);color:#1266c4}',
    '.f231-tag.is-all{background:rgba(148,163,184,.20);color:#3F4E63}',
    'html[data-theme="dark"] .f231-tag{background:rgba(148,163,184,.18);color:#c4d4e6}',
    'html[data-theme="dark"] .f231-tag.is-mine{background:rgba(95,176,255,.18);color:#bfe0ff}',
    '.f231-dd{flex:0 0 auto;margin-left:2px;padding:2px 6px;border-radius:6px;background:rgba(239,68,68,.12);color:#c0392b;font-size:.58rem;font-weight:900;white-space:nowrap}',
    '.f231-dd.is-warm{background:rgba(245,158,11,.16);color:#a16207}',
    '.sg5-rank-modal .an-rows > li.is-f231hide{display:none !important}',
    '.sg5-rank-modal .an-rows > li.is-f231dim{opacity:.4}',
    '.sg5-rank-modal .an-rows > li.is-f231mine .an-row{box-shadow:inset 2px 0 0 #1688f0}',
    '.f231-nf-empty{padding:16px 6px 18px;text-align:center;font-size:.7rem;font-weight:700;color:#8b95a1;line-height:1.6;word-break:keep-all;list-style:none}',
    '.f231-nf-empty b{display:block;margin-bottom:3px;color:var(--an-ink,#0f172a);font-size:.76rem;font-weight:900}',
    'html[data-theme="dark"] .f231-nf-empty b{color:#e9edf2}',
    '.f231-homechip{margin-left:auto;flex:0 0 auto;padding:5px 9px;border-radius:999px;border:1px solid rgba(22,136,240,.32);background:rgba(22,136,240,.08);color:#1266c4;font-family:inherit;font-size:.6rem;font-weight:900;cursor:pointer;white-space:nowrap}',
    '.f231-homechip em{font-style:normal;margin-left:3px;opacity:.85}',
    'html[data-theme="dark"] .f231-homechip{background:rgba(95,176,255,.14);border-color:rgba(95,176,255,.34);color:#bfe0ff}',

    /* ═══ ③ 이주비 막힘 요인 점검 ═══ */
    '.f231-tl{display:grid;gap:9px;margin:0 0 12px}',
    '.f231-tl-card{border:1px solid var(--v5-line);border-radius:17px;padding:14px 13px 13px;background:var(--v5-soft);transition:background .3s ease,border-color .3s ease}',
    '.f231-tl-card.is-green{background:rgba(31,157,85,.09);border-color:rgba(31,157,85,.34)}',
    '.f231-tl-card.is-amber{background:rgba(245,158,11,.1);border-color:rgba(245,158,11,.36)}',
    '.f231-tl-card.is-red{background:rgba(192,57,43,.09);border-color:rgba(192,57,43,.34)}',
    '.f231-lights{display:flex;justify-content:center;gap:16px;padding:2px 0 10px}',
    '.f231-lights i{position:relative;width:36px;height:36px;border-radius:50%;background:rgba(148,163,184,.26);transition:background .35s ease,box-shadow .35s ease,transform .35s cubic-bezier(.22,.9,.3,1)}',
    '.f231-lights i::after{content:"";position:absolute;inset:7px;border-radius:50%;background:rgba(255,255,255,.3);opacity:.35}',
    '.f231-lights i.g{background:rgba(31,157,85,.18)}',
    '.f231-lights i.a{background:rgba(245,158,11,.2)}',
    '.f231-lights i.r{background:rgba(229,72,77,.18)}',
    '.f231-tl-card.is-green .f231-lights i.g{background:#1f9d55;box-shadow:0 0 0 5px rgba(31,157,85,.14),0 0 20px rgba(31,157,85,.5);transform:scale(1.06)}',
    '.f231-tl-card.is-amber .f231-lights i.a{background:#f59e0b;box-shadow:0 0 0 5px rgba(245,158,11,.16),0 0 20px rgba(245,158,11,.5);transform:scale(1.06)}',
    '.f231-tl-card.is-red .f231-lights i.r{background:#e5484d;box-shadow:0 0 0 5px rgba(229,72,77,.15),0 0 22px rgba(229,72,77,.55);transform:scale(1.06)}',
    '.f231-tl-t{display:block;text-align:center;font-size:.86rem;font-weight:900;letter-spacing:-.03em;line-height:1.35;color:var(--v5-ink);word-break:keep-all}',
    '.f231-tl-d{display:block;margin-top:3px;text-align:center;font-size:.66rem;font-weight:700;line-height:1.5;color:var(--v5-sub);word-break:keep-all}',
    '.f231-tl-cnt{display:flex;justify-content:center;gap:5px;margin-top:8px}',
    '.f231-tl-cnt span{padding:2px 8px;border-radius:999px;background:var(--v5-bg);border:1px solid var(--v5-line);font-size:.58rem;font-weight:900;color:var(--v5-sub)}',
    '.f231-qs{list-style:none;margin:0;padding:0;border-top:1px solid var(--v5-line)}',
    '.f231-qi{padding:11px 0 10px;border-bottom:1px solid var(--v5-line)}',
    '.f231-qi-h{display:flex;align-items:baseline;gap:6px}',
    '.f231-qi-h b{font-size:.76rem;font-weight:900;letter-spacing:-.03em;color:var(--v5-ink);line-height:1.35;word-break:keep-all}',
    '.f231-qi-h em{margin-left:auto;font-style:normal;font-size:.58rem;font-weight:900;color:var(--v5-sub);white-space:nowrap}',
    '.f231-qi-q{margin:3px 0 7px;font-size:.68rem;font-weight:700;line-height:1.55;color:var(--v5-sub);word-break:keep-all}',
    '.f231-seg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}',
    '.f231-seg button{min-height:33px;padding:0 4px;border-radius:9px;border:1px solid var(--v5-line);background:var(--v5-bg);color:var(--v5-sub);font-family:inherit;font-size:.65rem;font-weight:800;letter-spacing:-.02em;line-height:1.2;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .15s ease,border-color .15s ease,color .15s ease}',
    '.f231-seg button.on[data-v="no"]{background:rgba(31,157,85,.14);border-color:rgba(31,157,85,.46);color:#14733f}',
    '.f231-seg button.on[data-v="unk"]{background:rgba(245,158,11,.16);border-color:rgba(245,158,11,.46);color:#a16207}',
    '.f231-seg button.on[data-v="yes"]{background:rgba(192,57,43,.13);border-color:rgba(192,57,43,.44);color:#a03024}',
    'html[data-theme="dark"] .f231-seg button.on[data-v="no"]{color:#8ff0b6}',
    'html[data-theme="dark"] .f231-seg button.on[data-v="unk"]{color:#fcd34d}',
    'html[data-theme="dark"] .f231-seg button.on[data-v="yes"]{color:#ffb4a8}',
    '.f231-do{margin:12px 0 0;padding:13px 12px 11px;border-radius:15px;border:1px solid var(--v5-line);background:var(--v5-bg)}',
    '.f231-do-h{display:flex;align-items:center;gap:5px;font-size:.72rem;font-weight:900;color:var(--v5-ink);letter-spacing:-.03em;margin-bottom:7px}',
    '.f231-do-h .ic{color:var(--v5-brand)}',
    '.f231-do ol{margin:0;padding:0;list-style:none;counter-reset:f231do}',
    '.f231-do li{position:relative;padding:6px 0 6px 22px;font-size:.7rem;font-weight:700;line-height:1.55;color:var(--v5-ink);word-break:keep-all;border-top:1px dashed var(--v5-line)}',
    '.f231-do li:first-child{border-top:0}',
    '.f231-do li::before{counter-increment:f231do;content:counter(f231do);position:absolute;left:0;top:6px;width:16px;height:16px;border-radius:50%;background:var(--v5-brand);color:#fff;font-size:.56rem;font-weight:900;line-height:16px;text-align:center}',
    '.f231-ask{margin:11px 0 0;padding:11px 12px;border-radius:13px;border:1px dashed var(--v5-line);background:var(--v5-soft)}',
    '.f231-ask b{display:block;font-size:.68rem;font-weight:900;color:var(--v5-ink);margin-bottom:5px}',
    '.f231-ask p{margin:0;font-size:.66rem;font-weight:700;line-height:1.6;color:var(--v5-sub);word-break:keep-all}',
    '.f231-note{margin:9px 0 0;font-size:.62rem;font-weight:700;line-height:1.55;color:var(--v5-sub);word-break:keep-all}',

    /* ═══ ⑧ 넓은 화면 2단 레일 ═══ */
    '#sg5WideRail{display:none}',
    '.f231-rail-in{display:flex;flex-direction:column;gap:9px}',
    '.f231-rc{border:1px solid var(--border-soft);border-radius:15px;background:var(--card);padding:12px 12px 11px;box-shadow:0 10px 26px -20px rgba(6,20,40,.55)}',
    '.f231-rc-h{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:0 0 8px;font-size:.58rem;font-weight:900;color:var(--muted);letter-spacing:.04em}',
    '.f231-rc-h .ic{width:13px;height:13px}',
    '.f231-my-type{display:flex;align-items:center;gap:6px;margin-bottom:6px}',
    '.f231-my-type b{font-size:.86rem;font-weight:900;color:var(--text);letter-spacing:-.03em}',
    '.f231-my-type span{padding:1px 7px;border-radius:999px;background:rgba(22,136,240,.1);color:#1266c4;font-size:.55rem;font-weight:900}',
    '.f231-my-pay{font-size:1.16rem;font-weight:900;line-height:1.1;color:var(--text);letter-spacing:-.045em;font-variant-numeric:tabular-nums}',
    '.f231-my-sub{margin-top:2px;font-size:.58rem;font-weight:700;color:var(--muted);line-height:1.4;word-break:keep-all}',
    '.f231-my-bar{height:7px;border-radius:999px;background:rgba(148,163,184,.3);margin:8px 0 4px;overflow:hidden}',
    '.f231-my-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#1688F0,#4FC3F7);transition:width .6s cubic-bezier(.22,.9,.3,1)}',
    '.f231-my-row{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:6px;font-size:.58rem;font-weight:800;color:var(--muted)}',
    '.f231-my-row b{color:var(--text);font-weight:900;font-size:.62rem}',
    '.f231-my-cta{display:block;width:100%;margin-top:9px;min-height:32px;border-radius:9px;border:1px solid var(--border-soft);background:var(--soft,rgba(148,163,184,.1));color:var(--text);font-family:inherit;font-size:.62rem;font-weight:900;cursor:pointer}',
    '.f231-nav{display:flex;flex-direction:column;gap:1px}',
    '.f231-nav-it{display:flex;align-items:center;gap:7px;width:100%;padding:6px 6px;border:0;border-radius:8px;background:transparent;color:var(--muted);font-family:inherit;font-size:.64rem;font-weight:800;letter-spacing:-.02em;text-align:left;cursor:pointer;transition:background .16s ease,color .16s ease}',
    '.f231-nav-it .ic{width:14px;height:14px;flex:0 0 auto;opacity:.8}',
    '.f231-nav-it span.f231-nav-l{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.f231-nav-it>span:not(.f231-nav-l){flex:0 0 auto;font-size:.7rem;opacity:.55}',
    '.f231-nav-it.is-on{background:rgba(22,136,240,.1);color:#1266c4}',
    '.f231-nav-it.is-on .ic{opacity:1}',
    'html[data-theme="dark"] .f231-nav-it.is-on{background:rgba(95,176,255,.16);color:#bfe0ff}',
    '.f231-rc-empty{font-size:.6rem;font-weight:700;color:var(--muted);line-height:1.5;word-break:keep-all}',
    '@media (min-width:1024px){',
    '  #rvApp{max-width:1120px;display:grid;grid-template-columns:288px minmax(0,1fr);column-gap:26px;align-items:start;padding:0 24px calc(var(--rv-tabbar-h) + 30px)}',
    '  #rvApp > .rv-header{grid-column:1 / -1;margin:0 -24px;padding-left:24px;padding-right:24px}',
    '  #rvApp > .rv-fsmenu{grid-column:1 / -1}',
    '  #rvApp > .an-quick,#rvApp > .sg5-rank-bar,#rvApp > .ph-search,#rvApp > #rvPanes{grid-column:2}',
    '  #sg5WideRail{display:block;grid-column:1;grid-row:2 / span 9;position:sticky;top:104px;align-self:start;max-height:calc(100vh - 128px);max-height:calc(100dvh - 128px);overflow:auto;scrollbar-width:thin;margin-top:8px;padding-bottom:24px}',
    '  #sg5WideRail::-webkit-scrollbar{width:5px}',
    '  #sg5WideRail::-webkit-scrollbar-thumb{background:rgba(148,163,184,.4);border-radius:999px}',
    '  .f231-sec .v231-wide-only{display:block}',
    '}',

    /* ═══ ⑩ 따라오는 KPI 캡슐 ═══ */
    '.f231-cap{position:fixed;left:50%;top:88px;z-index:9350;display:flex;align-items:center;gap:0;padding:0 4px 0 11px;height:38px;border-radius:999px;',
    'background:rgba(255,255,255,.82);border:1px solid rgba(255,255,255,.7);box-shadow:0 10px 26px rgba(8,20,40,.2),0 1px 0 rgba(255,255,255,.7) inset;',
    '-webkit-backdrop-filter:blur(20px) saturate(180%);backdrop-filter:blur(20px) saturate(180%);color:#0b1b33;',
    'opacity:0;transform:translate3d(-50%,-12px,0) scale(.94);pointer-events:none;',
    'transition:opacity .24s ease,transform .42s cubic-bezier(.22,.9,.3,1),background .3s ease,max-width .3s ease}',
    '.f231-cap.is-on{opacity:1;transform:translate3d(-50%,0,0) scale(1);pointer-events:auto}',
    'html[data-theme="dark"] .f231-cap{background:rgba(20,28,42,.86);border-color:rgba(120,170,255,.26);box-shadow:0 12px 30px rgba(0,0,0,.44),0 1px 0 rgba(255,255,255,.07) inset;color:#e8f1ff}',
    '.f231-cap-go{display:flex;align-items:center;gap:7px;border:0;background:transparent;color:inherit;font-family:inherit;cursor:pointer;padding:0 2px 0 0;min-width:0}',
    '.f231-cap-v{display:flex;align-items:baseline;gap:3px;min-width:0}',
    '.f231-cap-v b{font-size:.78rem;font-weight:900;letter-spacing:-.03em;line-height:1;font-variant-numeric:tabular-nums;white-space:nowrap}',
    '.f231-cap-v span{font-size:.55rem;font-weight:800;line-height:1;opacity:.62;white-space:nowrap}',
    '.f231-cap-dot{width:3px;height:3px;border-radius:50%;background:currentColor;opacity:.32;flex:0 0 auto}',
    '.f231-cap-x{flex:0 0 auto;display:grid;place-items:center;width:26px;height:26px;margin-left:3px;padding:0;border:0;border-radius:50%;background:rgba(15,32,60,.08);color:inherit;font-size:.82rem;font-weight:900;line-height:1;cursor:pointer}',
    'html[data-theme="dark"] .f231-cap-x{background:rgba(255,255,255,.1)}',
    '[data-bighand="1"] .f231-cap{height:44px;padding-left:13px}',
    '[data-bighand="1"] .f231-cap-v b{font-size:.72rem}',
    '@media (min-width:1024px){.f231-cap{left:calc(50% + 137px)}}',
    '@media (max-width:359px){.f231-cap-v.is-pay span{display:none}}',
    '@media (prefers-reduced-motion:reduce){.f231-cap,.f231-bar i,.f231-lights i{transition:none !important}}',
    '@media print{.f231-cap,#sg5WideRail,.f231-toast{display:none !important}}',

    /* 토스트 */
    '.f231-toast{position:fixed;left:50%;bottom:calc(var(--rv-tabbar-h) + 22px + env(safe-area-inset-bottom,0px));z-index:10040;max-width:86vw;padding:9px 15px;border-radius:999px;background:rgba(17,24,39,.93);color:#fff;font-size:.72rem;font-weight:800;letter-spacing:-.02em;line-height:1.4;text-align:center;opacity:0;transform:translate3d(-50%,10px,0);pointer-events:none;transition:opacity .2s ease,transform .28s cubic-bezier(.22,.9,.3,1)}',
    '.f231-toast.is-on{opacity:1;transform:translate3d(-50%,0,0)}',
    '.f231-toast.is-err{background:rgba(192,57,43,.95)}',
    'html[data-bighand="1"] .f231-toast{font-size:.62rem}'
  ];

  function injectCss() {
    if ($('f231Css')) return;
    var st = document.createElement('style');
    st.id = 'f231Css';
    st.textContent = CSS.join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ① 납부 영수증 대장 — #sg5PaymentLedger
     ═══════════════════════════════════════════════════════════════════════ */
  var PAY_KEY = 'sg5_pay_ledger_v1';
  var PAY_KINDS = [
    { k: 'deposit', label: '계약금' },
    { k: 'p1', label: '1차분' },
    { k: 'p2', label: '2차분' },
    { k: 'p3', label: '3차분' },
    { k: 'balance', label: '잔금' },
    { k: 'etc', label: '기타' }
  ];
  function kindLabel(k) {
    for (var i = 0; i < PAY_KINDS.length; i++) if (PAY_KINDS[i].k === k) return PAY_KINDS[i].label;
    return '기타';
  }
  function payRead() {
    try {
      var a = JSON.parse(LSget(PAY_KEY, '[]'));
      if (!Array.isArray(a)) return [];
      return a.filter(function (x) { return x && Number(x.amount) > 0; });
    } catch (e) { return []; }
  }
  function paySave(items) {
    try { localStorage.setItem(PAY_KEY, JSON.stringify(items.slice(0, 300))); } catch (e) {}
  }
  function paySum(items) {
    var s = 0;
    items.forEach(function (x) { s += Number(x.amount) || 0; });
    return s;
  }

  /* 영수증 사진 — 기기 IndexedDB */
  var PDB = 'sg5_pay_v1', PSTORE = 'receipts', pdbP = null;
  function pdb() {
    if (pdbP) return pdbP;
    pdbP = new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error('no-idb')); return; }
      var req;
      try { req = indexedDB.open(PDB, 1); } catch (e) { reject(e); return; }
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(PSTORE)) db.createObjectStore(PSTORE, { keyPath: 'id' });
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('idb')); };
    });
    return pdbP;
  }
  function pPut(rec) {
    return pdb().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction(PSTORE, 'readwrite');
        t.objectStore(PSTORE).put(rec);
        t.oncomplete = function () { res(rec); };
        t.onerror = function () { rej(t.error); };
      });
    });
  }
  function pAll() {
    return pdb().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction(PSTORE, 'readonly');
        var q = t.objectStore(PSTORE).getAll();
        q.onsuccess = function () { res(q.result || []); };
        q.onerror = function () { rej(q.error); };
      });
    });
  }
  function pDel(id) {
    return pdb().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction(PSTORE, 'readwrite');
        t.objectStore(PSTORE).delete(id);
        t.oncomplete = function () { res(); };
        t.onerror = function () { rej(t.error); };
      });
    });
  }
  function compressReceipt(file) {
    return new Promise(function (resolve) {
      var url = '';
      try { url = URL.createObjectURL(file); } catch (e) { resolve(null); return; }
      var img = new Image();
      img.onload = function () {
        try {
          var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
          if (!w || !h) { URL.revokeObjectURL(url); resolve(null); return; }
          var max = 1400, sc = Math.min(1, max / Math.max(w, h));
          var cw = Math.max(1, Math.round(w * sc)), ch = Math.max(1, Math.round(h * sc));
          var c = document.createElement('canvas');
          c.width = cw; c.height = ch;
          var ctx = c.getContext('2d');
          ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cw, ch);
          ctx.drawImage(img, 0, 0, cw, ch);
          c.toBlob(function (b) {
            URL.revokeObjectURL(url);
            if (!b) { resolve(null); return; }
            var tw = 200, tsc = Math.min(1, tw / Math.max(cw, ch));
            var tc = document.createElement('canvas');
            tc.width = Math.max(1, Math.round(cw * tsc));
            tc.height = Math.max(1, Math.round(ch * tsc));
            var tcx = tc.getContext('2d');
            tcx.fillStyle = '#fff'; tcx.fillRect(0, 0, tc.width, tc.height);
            tcx.drawImage(c, 0, 0, tc.width, tc.height);
            var thumb = '';
            try { thumb = tc.toDataURL('image/jpeg', 0.6); } catch (e) { thumb = ''; }
            resolve({ blob: b, thumb: thumb, w: cw, h: ch });
          }, 'image/jpeg', 0.82);
        } catch (e) { URL.revokeObjectURL(url); resolve(null); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    });
  }

  var PAY = { thumbs: {}, pending: null, kind: 'deposit', open: false, busy: false, urls: [] };

  function paySection() {
    var sec = $('sg5PaymentLedger');
    if (sec) return sec;
    sec = document.createElement('section');
    sec.className = 'section v185 v231 f231-sec';
    sec.id = 'sg5PaymentLedger';
    sec.setAttribute('data-group', 'status');
    sec.setAttribute('aria-labelledby', 'f231PayT');
    sec.innerHTML =
      '<span class="section-kicker">' + ico('i-calc', 14) + '내가 낸 돈 · 영수증</span>'
      + '<h2 id="f231PayT">납부 영수증 대장</h2>'
      + '<p class="section-desc">실제로 낸 분담금을 기록하면 예상 분담금 대비 <b>납부율</b>과 남은 금액을 보여 드립니다. 기록·사진은 <b>이 기기에만</b> 저장됩니다.</p>'
      + '<div class="f231-pay">'
      + '  <div class="f231-pay-top">'
      + '    <div class="f231-pct is-zero" id="f231Pct">0<small>%</small></div>'
      + '    <div class="f231-of" id="f231Of">낸 돈을 더하면 납부율이 나옵니다</div>'
      + '  </div>'
      + '  <div class="f231-bar" role="img" aria-label="예상 분담금 대비 납부율"><i id="f231BarFill"></i><span id="f231BarTxt"></span></div>'
      + '  <div class="f231-cells">'
      + '    <div class="f231-cell"><span>낸 돈</span><b id="f231Paid">0 원</b></div>'
      + '    <div class="f231-cell is-left"><span>남은 돈</span><b id="f231LeftDown">—</b></div>'
      + '  </div>'
      + '  <span hidden id="f231Target"></span>'
      + '  <div class="f231-next" id="f231Next">받은 고지서·영수증을 하나씩 추가해 보세요.</div>'
      + '</div>'
      + '<div class="f231-acts">'
      + '  <button type="button" class="v185-btn pri" id="f231AddBtn"><span aria-hidden="true" style="font-size:1rem;line-height:1;margin-top:-1px">+</span> 납부 추가</button>'
      + '  <button type="button" class="v185-btn ghost sm" id="f231ShareBtn">' + ico('i-share', 13) + '납부율 공유</button>'
      + '  <button type="button" class="v185-btn ghost sm" id="f231MyBtn">MY BOX 보기</button>'
      + '</div>'
      + '<form class="f231-form" id="f231Form" hidden autocomplete="off">'
      + '  <div class="f231-frow">'
      + '    <label class="f231-fl">납부일<input type="date" id="f231Date" /></label>'
      + '    <label class="f231-fl">금액 (원)<input type="text" inputmode="numeric" id="f231Amount" placeholder="예: 45,000,000" maxlength="15" /></label>'
      + '  </div>'
      + '  <div class="f231-kinds" id="f231Kinds" role="group" aria-label="납부 항목"></div>'
      + '  <label class="f231-fl">메모<input type="text" id="f231Memo" maxlength="40" placeholder="예: 1차분 고지서 · 조합 계좌이체" /></label>'
      + '  <div class="f231-photo">'
      + '    <input type="file" id="f231File" accept="image/*" hidden />'
      + '    <button type="button" class="v185-btn sm" id="f231PickBtn">' + ico('i-doc', 13) + '영수증 사진</button>'
      + '    <span class="f231-photo-n" id="f231PhotoN">선택 안 함</span>'
      + '    <button type="button" class="f231-x" id="f231PhotoX" hidden>빼기</button>'
      + '  </div>'
      + '  <p class="f231-msg" id="f231Msg" role="status" aria-live="polite"></p>'
      + '  <div class="f231-facts">'
      + '    <button type="button" class="v185-btn" id="f231CancelBtn">취소</button>'
      + '    <button type="button" class="v185-btn pri" id="f231SaveBtn">저장</button>'
      + '  </div>'
      + '</form>'
      + '<ul class="f231-list" id="f231List" aria-label="납부 기록"></ul>'
      + '<div class="f231-empty" id="f231Empty"><b>아직 기록이 없어요</b>계약금·1차분처럼 실제로 낸 금액을 추가하면, 예상 분담금과 견줘 납부율을 보여 드립니다.</div>';
    return sec;
  }

  function payMount() {
    var sec = paySection();
    var anchor = $('fundPlan');
    if (anchor && anchor.parentNode) {
      if (sec.previousElementSibling !== anchor || sec.parentNode !== anchor.parentNode) {
        anchor.parentNode.insertBefore(sec, anchor.nextSibling);
      }
    } else {
      var pane = $('pane-biz') || $('pane-home');
      if (pane && sec.parentNode !== pane) pane.appendChild(sec);
    }
    payWire(sec);
    payPaint();
  }

  function payWire(sec) {
    if (sec.__wired) return;
    sec.__wired = 1;
    var kinds = $('f231Kinds');
    if (kinds) {
      kinds.innerHTML = PAY_KINDS.map(function (k) {
        return '<button type="button" class="f231-kind" data-kind="' + k.k + '" aria-pressed="false">' + k.label + '</button>';
      }).join('');
    }
    sec.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var kb = t.closest('[data-kind]');
      if (kb) { payKind(kb.getAttribute('data-kind')); return; }
      var del = t.closest('[data-del]');
      if (del) { payDelete(del.getAttribute('data-del')); return; }
      var th = t.closest('[data-thumb]');
      if (th) { payView(th.getAttribute('data-thumb')); return; }
    });
    var f = $('f231Form');
    if (f) f.addEventListener('submit', function (e) { e.preventDefault(); });
    var add = $('f231AddBtn');
    if (add) add.addEventListener('click', function () { payFormToggle(); });
    var cancel = $('f231CancelBtn');
    if (cancel) cancel.addEventListener('click', function () { payFormToggle(false); });
    var save = $('f231SaveBtn');
    if (save) save.addEventListener('click', function () { payCommit(); });
    var pick = $('f231PickBtn');
    var file = $('f231File');
    if (pick && file) pick.addEventListener('click', function () { try { file.click(); } catch (e) {} });
    if (file) file.addEventListener('change', payFilePicked);
    var px = $('f231PhotoX');
    if (px) px.addEventListener('click', function () {
      PAY.pending = null;
      var n = $('f231PhotoN'); if (n) n.textContent = '선택 안 함';
      px.hidden = true;
      try { file.value = ''; } catch (e) {}
    });
    var amt = $('f231Amount');
    if (amt) amt.addEventListener('input', function () {
      var d = String(this.value || '').replace(/[^0-9]/g, '');
      this.value = d ? Number(d).toLocaleString('ko-KR') : '';
    });
    var sh = $('f231ShareBtn');
    if (sh) sh.addEventListener('click', payShare);
    var my = $('f231MyBtn');
    if (my) my.addEventListener('click', function () { jump('rvMy'); });
    if (!PAY.viewer) {
      var v = document.createElement('div');
      v.className = 'f231-view';
      v.id = 'f231Viewer';
      v.innerHTML = '<button type="button" aria-label="닫기">✕</button><img alt="영수증 사진" />';
      v.addEventListener('click', function (e) {
        if (e.target === v || (e.target.tagName === 'BUTTON')) payView('');
      });
      document.body.appendChild(v);
      PAY.viewer = v;
    }
  }

  function payKind(k) {
    PAY.kind = k;
    $$('#f231Kinds [data-kind]').forEach(function (b) {
      var on = b.getAttribute('data-kind') === k;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    haptic('tab');
  }

  function payFormToggle(force) {
    var f = $('f231Form');
    if (!f) return;
    var open = typeof force === 'boolean' ? force : f.hidden;
    f.hidden = !open;
    PAY.open = open;
    if (!open) return;
    var d = $('f231Date');
    if (d && !d.value) d.value = todayISO();
    payKind(PAY.kind);
    if (!PAY.thumbs.__loaded) payLoadThumbs();
    setTimeout(function () {
      var a = $('f231Amount');
      if (a && open) { try { a.focus(); } catch (e) {} }
    }, 120);
    var m = $('f231Msg'); if (m) { m.textContent = ''; m.className = 'f231-msg'; }
    var n = $('f231PhotoN'); if (n) n.textContent = PAY.pending ? '사진 1장' : '선택 안 함';
  }

  function payFilePicked(e) {
    var file = e.target && e.target.files && e.target.files[0];
    var n = $('f231PhotoN'), x = $('f231PhotoX'), m = $('f231Msg');
    if (!file) return;
    if (!/^image\//.test(file.type)) {
      if (m) { m.className = 'f231-msg err'; m.textContent = '사진(JPG·PNG)만 올릴 수 있습니다.'; }
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      if (m) { m.className = 'f231-msg err'; m.textContent = '12MB 이하 사진만 올릴 수 있습니다.'; }
      return;
    }
    if (m) { m.className = 'f231-msg'; m.textContent = '사진을 준비하고 있습니다…'; }
    compressReceipt(file).then(function (o) {
      if (!o) {
        if (m) { m.className = 'f231-msg err'; m.textContent = '사진을 읽지 못했습니다. 다른 사진으로 해 보세요.'; }
        return;
      }
      PAY.pending = o;
      if (n) n.textContent = String(file.name || '영수증 사진').slice(0, 22);
      if (x) x.hidden = false;
      if (m) { m.className = 'f231-msg'; m.textContent = ''; }
    });
  }

  function payCommit() {
    if (PAY.busy) return;
    var m = $('f231Msg');
    function err(t) { if (m) { m.className = 'f231-msg err'; m.textContent = t; } }
    var dEl = $('f231Date'), aEl = $('f231Amount'), memoEl = $('f231Memo');
    var date = (dEl && dEl.value) || '';
    var digit = String((aEl && aEl.value) || '').replace(/[^0-9]/g, '');
    var amount = parseInt(digit, 10) || 0;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { err('납부일을 골라 주세요.'); return; }
    if (amount < 10000) { err('금액을 1만 원 이상으로 적어 주세요.'); return; }
    if (amount > 2000000000) { err('금액이 너무 큽니다. 숫자를 다시 확인해 주세요.'); return; }
    var items = payRead();
    var dup = items.filter(function (x) { return x.date === date && Number(x.amount) === amount; })[0];
    if (dup && !window.confirm('같은 날 같은 금액이 이미 있어요. 그래도 하나 더 추가할까요?')) return;
    PAY.busy = true;
    var btn = $('f231SaveBtn');
    if (btn) { btn.disabled = true; btn.textContent = '저장 중…'; }
    var id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    var rec = {
      id: id, date: date, kind: PAY.kind, amount: amount,
      memo: String((memoEl && memoEl.value) || '').trim().slice(0, 40),
      rid: PAY.pending ? id : ''
    };
    var done = function () {
      PAY.busy = false;
      if (btn) { btn.disabled = false; btn.textContent = '저장'; }
      items.push(rec);
      items.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
      paySave(items);
      if (aEl) aEl.value = '';
      if (memoEl) memoEl.value = '';
      PAY.pending = null;
      var n = $('f231PhotoN'); if (n) n.textContent = '선택 안 함';
      var x = $('f231PhotoX'); if (x) x.hidden = true;
      var fl = $('f231File'); if (fl) { try { fl.value = ''; } catch (e) {} }
      payFormToggle(false);
      payPaint();
      haptic('tab');
      toast(kindLabel(rec.kind) + ' ' + eok(amount) + ' 원을 기록했어요');
    };
    if (PAY.pending && PAY.pending.blob) {
      PAY.thumbs[id] = PAY.pending.thumb || '';
      pPut({ id: id, thumb: PAY.pending.thumb || '', w: PAY.pending.w, h: PAY.pending.h, ts: Date.now(), blob: PAY.pending.blob })
        .then(done)['catch'](function () {
          if (m) { m.className = 'f231-msg err'; m.textContent = '사진은 저장하지 못했지만 금액 기록은 남깁니다.'; }
          rec.rid = '';
          done();
        });
      return;
    }
    done();
  }

  function payDelete(id) {
    var items = payRead();
    var it = null;
    items.forEach(function (x) { if (x.id === id) it = x; });
    if (!it) return;
    if (!window.confirm(dateText(it.date) + ' ' + kindLabel(it.kind) + ' ' + eok(it.amount) + ' 원 기록을 지울까요?')) return;
    items = items.filter(function (x) { return x.id !== id; });
    paySave(items);
    if (it.rid) pDel(it.rid)['catch'](function () {});
    delete PAY.thumbs[id];
    payPaint();
    haptic('tab');
    toast('기록을 지웠습니다');
  }

  function payView(id) {
    var v = PAY.viewer || $('f231Viewer');
    if (!v) return;
    if (!id) { v.classList.remove('is-on'); document.body.style.overflow = ''; return; }
    pAll().then(function (all) {
      var rec = all.filter(function (r) { return r.id === id; })[0];
      if (!rec || !rec.blob) { toast('사진을 찾지 못했어요'); return; }
      var img = v.querySelector('img');
      try {
        if (v.__url) URL.revokeObjectURL(v.__url);
        v.__url = URL.createObjectURL(rec.blob);
        img.src = v.__url;
      } catch (e) { return; }
      v.classList.add('is-on');
      document.body.style.overflow = 'hidden';
    })['catch'](function () { toast('사진을 열지 못했어요'); });
  }

  function payLoadThumbs() {
    PAY.thumbs.__loaded = 1;
    pAll().then(function (all) {
      all.forEach(function (r) { if (r && r.id) PAY.thumbs[r.id] = r.thumb || ''; });
      payPaintList();
    })['catch'](function () {});
  }

  function payShare() {
    var items = payRead();
    var paid = paySum(items);
    var my = myCalc();
    if (!items.length) { toast('먼저 납부 기록을 추가해 주세요'); payFormToggle(true); return; }
    var txt;
    if (my && my.pay > 0) {
      var pct = Math.min(999, Math.round(paid / my.pay * 1000) / 10);
      txt = '서금사5구역 분담금 ' + pct + '% 냈어요. (납부 기록 기준)';
    } else {
      txt = '서금사5구역 분담금 납부 기록을 정리했어요.';
    }
    try {
      if (navigator.share) {
        navigator.share({ title: '서금사5구역 납부 기록', text: txt }).catch(function () {});
        return;
      }
    } catch (e) {}
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { toast('금액 없이 납부율만 복사했어요'); }, function () { toast('복사하지 못했어요'); });
        return;
      }
    } catch (e2) {}
    toast(txt);
  }

  function payPaint() {
    var my = myCalc();
    var items = payRead();
    var paid = paySum(items);
    var pctEl = $('f231Pct'), ofEl = $('f231Of'), fill = $('f231BarFill'), barTxt = $('f231BarTxt');
    var paidEl = $('f231Paid'), leftEl = $('f231LeftDown'), tgtEl = $('f231Target'), nextEl = $('f231Next');
    if (!paidEl) return;
    paidEl.textContent = eok(paid);
    var target = my ? my.pay : 0;
    var pct = 0;
    if (target > 0) pct = Math.min(100, paid / target * 100);
    if (pctEl) {
      var show = target > 0 ? (Math.round(pct * 10) / 10) : 0;
      pctEl.innerHTML = (target > 0 ? String(show).replace(/\.0$/, '') : '0') + '<small>%</small>';
      pctEl.classList.toggle('is-zero', target <= 0);
    }
    if (fill) {
      fill.style.width = (target > 0 ? Math.max(0, Math.min(100, pct)) : 0) + '%';
      fill.classList.toggle('is-on', pct > 0.4);
    }
    if (barTxt) barTxt.textContent = '';
    if (tgtEl) tgtEl.textContent = my ? eok(my.pay) : '—';
    if (leftEl) leftEl.textContent = my ? (paid >= my.pay ? '0 원' : eok(my.pay - paid)) : '—';
    if (ofEl) {
      if (!my) ofEl.innerHTML = 'MY BOX에 권리가액·평형을<br>넣으면 견줘 드려요';
      else if (my.refund > 0) ofEl.innerHTML = '<i>환급 예상 <b>' + eok(my.refund) + '</b></i>';
      else ofEl.innerHTML = '<i>예상 분담금 <b>' + eok(my.pay) + '</b></i>';
    }
    if (nextEl) {
      if (!my) nextEl.innerHTML = '먼저 <b>MY BOX</b>에 권리가액과 평형을 넣어 주세요. 예상 분담금이 기준이 됩니다.';
      else if (!items.length) nextEl.innerHTML = '';
      else if (paid < my.pay) nextEl.innerHTML = '남은 금액 <b>' + won(my.pay - paid) + '</b> · 다음 고지서가 오면 이어서 기록하세요.';
      else nextEl.innerHTML = '예상 분담금을 모두 채웠습니다. 실제 고지서와 차이가 있으면 조합에 확인해 보세요.';
    }
    payPaintList();
  }

  function payPaintList() {
    var list = $('f231List'), empty = $('f231Empty');
    if (!list) return;
    var items = payRead();
    items.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    if (!items.length) {
      list.innerHTML = '';
      list.hidden = true;
      if (empty) empty.hidden = false;
      return;
    }
    list.hidden = false;
    if (empty) empty.hidden = true;
    list.innerHTML = items.map(function (x) {
      var th = x.rid ? PAY.thumbs[x.rid] : '';
      var thumb = th
        ? '<button type="button" class="f231-thumb" data-thumb="' + esc(x.rid) + '" aria-label="영수증 사진 보기"><img src="' + esc(th) + '" alt="" loading="lazy" /></button>'
        : '<span class="f231-thumb is-none" aria-hidden="true">' + ico('i-doc', 15) + '</span>';
      var memo = x.memo ? esc(x.memo) : (x.rid ? '영수증 사진 있음' : kindLabel(x.kind) + ' 납부');
      return '<li class="f231-row">'
        + '<div class="f231-row-d"><b>' + esc(dateText(x.date).replace(/^\d{4}\.\s*/, '')) + '</b><em>' + esc(kindLabel(x.kind)) + '</em></div>'
        + '<div class="f231-row-b"><b>' + esc(eok(x.amount)) + ' 원</b><em>' + memo + '</em></div>'
        + thumb
        + '<button type="button" class="f231-del" data-del="' + esc(x.id) + '" aria-label="이 기록 지우기">✕</button>'
        + '</li>';
    }).join('');
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ② 내게 해당되는 공고만 — #sg5MyNoticesFilter
     ═══════════════════════════════════════════════════════════════════════ */
  var NF_KEY = 'sg5_my_notice_v1';
  var ROLES = [
    { k: 'tenant', label: '세입자', re: /(세입자|임차인|임대차|보증금|전입|확정일자|명도)/ },
    { k: 'shop', label: '상가', re: /(상가|상업|근린생활|일반분양)/ },
    { k: 'unsent', label: '분양 미신청', re: /(미신청|청산|분양\s*신청|분양신청|권리산정|현금청산)/ },
    { k: 'move', label: '이주·명도', re: /(이주|이사|명도|철거|이주비)/ },
    { k: 'meet', label: '총회·서면결의', re: /(총회|서면결의|위임장|의결|대의원)/ },
    { k: 'loan', label: '이주비·대출', re: /(이주비|대출|근저당|담보)/ }
  ];
  function nfRead() {
    var d = { mine: null, types: [], roles: [], soon: false };
    try {
      var o = JSON.parse(LSget(NF_KEY, 'null'));
      if (o && typeof o === 'object') {
        if (Array.isArray(o.types)) d.types = o.types;
        if (Array.isArray(o.roles)) d.roles = o.roles;
        d.soon = !!o.soon;
        if (typeof o.mine === 'boolean') d.mine = o.mine;
      }
    } catch (e) {}
    if (d.mine === null) {
      /* 기본은 '전체 보기 + 내 것 강조'. 숨기는 필터는 사용자가 누를 때만 켠다. */
      d.mine = false;
      var my = myCalc();
      if (my && !d.types.length) d.types = [my.type.k];
    }
    if (!d.types.length) {
      var my2 = myCalc();
      if (my2) d.types = [my2.type.k];
    }
    return d;
  }
  function nfSave(d) { LSset(NF_KEY, JSON.stringify(d)); }

  function nfTypeHit(text, k) {
    return text.indexOf(k + '㎡') > -1 || text.indexOf(k + '타입') > -1 || text.indexOf(k + ' 평형') > -1 || text.indexOf(k + '평형') > -1;
  }
  function nfDeadline(text) {
    var t = String(text || '');
    var best = null;
    function push(y, m, d) {
      m = Number(m); d = Number(d);
      if (!(m >= 1 && m <= 12) || !(d >= 1 && d <= 31)) return;
      var yy = y ? Number(y) : new Date().getFullYear();
      var dd = ddayNum(yy, m, d);
      if (!y && dd < -170) dd = ddayNum(yy + 1, m, d);
      if (best === null || dd < best.dd) best = { y: yy, m: m, d: d, dd: dd };
    }
    var reA = /(20\d{2})\s*[.\-\/]\s*(\d{1,2})\s*[.\-\/]\s*(\d{1,2})/g;
    var m;
    while ((m = reA.exec(t))) {
      var after = t.slice(m.index, m.index + 26);
      if (/(까지|마감|제출|접수|기한|신청)/.test(after)) push(m[1], m[2], m[3]);
    }
    var reB = /(\d{1,2})\s*월\s*(\d{1,2})\s*일\s*(?:까지|마감|제출|접수)/g;
    while ((m = reB.exec(t))) push(null, m[1], m[2]);
    var reC = /(?:^|[^\d])(\d{1,2})\s*[.\/]\s*(\d{1,2})\s*(?:까지|마감)/g;
    while ((m = reC.exec(t))) push(null, m[1], m[2]);
    return best;
  }
  function nfTags(title, body, sub) {
    var text = (title || '') + ' ' + (sub || '') + ' ' + (body || '');
    var types = [], roles = [];
    TYPES.forEach(function (tp) { if (nfTypeHit(text, tp.k)) types.push(tp.k); });
    ROLES.forEach(function (r) { if (r.re.test(text)) roles.push(r.k); });
    var dl = nfDeadline(text);
    return { types: types, roles: roles, dl: dl };
  }
  function nfLabel(k) {
    for (var i = 0; i < TYPES.length; i++) if (TYPES[i].k === k) return TYPES[i].label;
    for (var j = 0; j < ROLES.length; j++) if (ROLES[j].k === k) return ROLES[j].label;
    return k;
  }

  var NF = { el: null, obs: null, busy: false, last: 0 };

  function nfBuild() {
    var modal = $('sg5NoticeModal');
    if (!modal) return null;
    if ($('sg5MyNoticesFilter')) return $('sg5MyNoticesFilter');
    var win = modal.querySelector('.sg5-rank-win');
    var list = $('sg5NoticeModalList');
    if (!win || !list) return null;
    var bar = document.createElement('div');
    bar.className = 'f231-nf';
    bar.id = 'sg5MyNoticesFilter';
    bar.innerHTML =
      '<div class="f231-nf-top">'
      + '  <div class="f231-nf-t"><b>내게 해당되는 공고</b><span id="f231NfCnt">공지를 불러오는 중…</span></div>'
      + '  <button type="button" class="f231-nf-tg" id="f231NfMine" aria-pressed="false">내 것만</button>'
      + '</div>'
      + '<div class="f231-nf-chips" id="f231NfChips" role="group" aria-label="내 조건"></div>';
    var listWrap = list.parentNode;
    if (listWrap && listWrap.parentNode === win) win.insertBefore(bar, listWrap);
    else win.appendChild(bar);
    NF.el = bar;

    bar.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#f231NfMine')) { nfToggleMine(); return; }
      var chip = t.closest('[data-nfc]');
      if (chip) { nfToggleChip(chip.getAttribute('data-nfc')); return; }
    });

    if (!NF.obs && window.MutationObserver) {
      NF.obs = new MutationObserver(function () {
        if (NF.busy) return;
        var now = Date.now();
        if (now - NF.last < 40) return;
        NF.last = now;
        setTimeout(nfApply, 30);
      });
      try { NF.obs.observe(list, { childList: true, subtree: true }); } catch (e) {}
    }
    nfRenderChips();
    return bar;
  }

  function nfRenderChips() {
    var host = $('f231NfChips');
    if (!host) return;
    var st = nfRead();
    var my = myCalc();
    var html = '';
    if (my) {
      html += '<button type="button" class="f231-nfc' + (st.types.indexOf(my.type.k) > -1 ? ' on' : '') + '" data-nfc="t:' + my.type.k + '" aria-pressed="' + (st.types.indexOf(my.type.k) > -1) + '">' + ico('i-buildings', 11) + ' ' + my.type.label + ' 내 평형</button>';
    } else {
      html += '<button type="button" class="f231-nfc" data-nfc="goMy" aria-pressed="false">' + ico('i-buildings', 11) + ' 평형 선택</button>';
    }
    ROLES.forEach(function (r) {
      var on = st.roles.indexOf(r.k) > -1;
      html += '<button type="button" class="f231-nfc' + (on ? ' on' : '') + '" data-nfc="r:' + r.k + '" aria-pressed="' + on + '">' + r.label + '</button>';
    });
    html += '<button type="button" class="f231-nfc is-soon' + (st.soon ? ' on' : '') + '" data-nfc="soon" aria-pressed="' + st.soon + '">마감 임박</button>';
    host.innerHTML = html;
    var mine = $('f231NfMine');
    if (mine) mine.setAttribute('aria-pressed', st.mine ? 'true' : 'false');
  }

  function nfToggleMine() {
    var st = nfRead();
    st.mine = !st.mine;
    nfSave(st);
    nfRenderChips();
    nfApply();
    haptic('tab');
  }
  function nfToggleChip(k) {
    if (k === 'goMy') {
      try { window.sg5CloseNoticeModal && window.sg5CloseNoticeModal(); } catch (e) {}
      setTimeout(function () { jump('rvMy'); }, 160);
      return;
    }
    var st = nfRead();
    if (k === 'soon') st.soon = !st.soon;
    else if (k.indexOf('t:') === 0) {
      var t = k.slice(2);
      var i = st.types.indexOf(t);
      if (i > -1) st.types.splice(i, 1); else st.types.push(t);
    } else if (k.indexOf('r:') === 0) {
      var r = k.slice(2);
      var j = st.roles.indexOf(r);
      if (j > -1) st.roles.splice(j, 1); else st.roles.push(r);
      if (st.roles.length || st.types.length) st.mine = true;
    }
    nfSave(st);
    nfRenderChips();
    nfApply();
    haptic('tab');
  }

  function nfApply() {
    var ul = $('sg5NoticeModalList');
    if (!ul || !NF.el) return;
    var st = nfRead();
    var hasCond = st.types.length > 0 || st.roles.length > 0;
    NF.busy = true;
    var lis = $$(':scope > li', ul);
    var total = 0, mineCnt = 0, soonCnt = 0, shown = 0, tagged = 0;
    lis.forEach(function (li) {
      if (li.querySelector('#sg5NoticeAdmin') || li.classList.contains('an-nadm-li') || li.classList.contains('f231-nf-empty')) return;
      var titleEl = li.querySelector('.an-row-b b');
      var subEl = li.querySelector('.an-row-b em');
      var bodyEl = li.querySelector('.an-nbody');
      var title = titleEl ? titleEl.textContent : li.textContent;
      var sub = subEl ? subEl.textContent : '';
      var body = bodyEl ? bodyEl.textContent : '';
      var saved = li.getAttribute('data-f231');
      var tags;
      if (saved) { try { tags = JSON.parse(saved); } catch (e) { tags = nfTags(title, body, sub); } }
      else { tags = nfTags(title, body, sub); li.setAttribute('data-f231', JSON.stringify(tags)); }
      total++;
      var hitType = tags.types.some(function (t) { return st.types.indexOf(t) > -1; });
      var hitRole = tags.roles.some(function (r) { return st.roles.indexOf(r) > -1; });
      var noTag = !tags.types.length && !tags.roles.length;
      var isMine = hitType || hitRole || noTag;
      var dd = tags.dl ? tags.dl.dd : null;
      var isSoon = dd !== null && dd >= 0 && dd <= 14;
      var match = !st.mine || !hasCond || isMine;
      if (st.soon) match = match && isSoon;
      if (isMine) mineCnt++;
      if (isSoon) soonCnt++;
      if (!noTag) tagged++;
      var row = li.querySelector('.an-row');
      var tagBox = row ? row.querySelector('.f231-tags') : null;
      if (row && !noTag) {
        if (!tagBox) {
          tagBox = document.createElement('span');
          tagBox.className = 'f231-tags';
          var subLine = row.querySelector('.an-row-b em');
          if (subLine) subLine.appendChild(tagBox);
          else row.appendChild(tagBox);
        }
        var chips = [];
        tags.types.forEach(function (t) { chips.push('<span class="f231-tag is-mine">' + nfLabel(t) + '</span>'); });
        tags.roles.forEach(function (r) { chips.push('<span class="f231-tag' + (st.roles.indexOf(r) > -1 ? ' is-mine' : '') + '">' + nfLabel(r) + '</span>'); });
        tagBox.innerHTML = chips.slice(0, 2).join('');
      } else if (tagBox) {
        tagBox.parentNode.removeChild(tagBox);
      }
      var dEl = row ? row.querySelector('.f231-dd') : null;
      if (isSoon && row) {
        if (!dEl) {
          dEl = document.createElement('span');
          dEl.className = 'f231-dd';
          row.appendChild(dEl);
        }
        dEl.textContent = dd === 0 ? '오늘 마감' : 'D-' + dd;
        dEl.classList.toggle('is-warm', dd > 3);
      } else if (dEl) {
        dEl.parentNode.removeChild(dEl);
      }
      li.classList.toggle('is-f231hide', !match);
      li.classList.toggle('is-f231dim', !st.mine && hasCond && !isMine);
      li.classList.toggle('is-f231mine', st.mine && hasCond && !noTag && isMine);
      if (match) shown++;
    });
    var empty = ul.querySelector('.f231-nf-empty');
    if (!shown && total) {
      if (!empty) {
        empty = document.createElement('li');
        empty.className = 'f231-nf-empty';
        ul.appendChild(empty);
      }
      empty.innerHTML = st.soon
        ? '<b>2주 안에 마감하는 공고가 없어요</b>마감일이 적힌 공고가 올라오면 여기 표시됩니다.'
        : '<b>내 조건에 맞는 공고가 아직 없어요</b>‘내 것만’을 끄면 전체 공지를 볼 수 있습니다. 새 공고가 올라오면 조건에 맞는 것만 먼저 보여 드려요.';
    } else if (empty && empty.parentNode) {
      empty.parentNode.removeChild(empty);
    }
    var cnt = $('f231NfCnt');
    if (cnt) {
      if (!hasCond) cnt.textContent = '전체 ' + total + '건 · 조건을 고르면 골라 드려요';
      else if (st.soon) cnt.textContent = '마감 임박 ' + shown + '건 · 전체 ' + total + '건';
      else if (!tagged) cnt.textContent = '전체 ' + total + '건 · 모두 전원 대상';
      else cnt.textContent = '내 소식 ' + mineCnt + '건 · 전체 ' + total + '건';
    }
    var hc = $('f231HomeChip');
    if (hc) {
      hc.innerHTML = (hasCond && total) ? '내 소식 ' + mineCnt + '건<em>›</em>' : '내게 해당되는 공고';
    }
    NF.busy = false;
  }

  function nfMount() {
    nfBuild();
    var hc = $('f231HomeChip');
    if (!hc) {
      var host = $('anNotice');
      var head = host ? host.querySelector('.an-card-h') : null;
      if (head) {
        hc = document.createElement('button');
        hc.type = 'button';
        hc.className = 'f231-homechip';
        hc.id = 'f231HomeChip';
        hc.innerHTML = '내게 해당되는 공고';
        hc.setAttribute('aria-label', '내 조건에 맞는 공고만 보기');
        hc.addEventListener('click', function () {
          var st = nfRead();
          st.mine = true;
          nfSave(st);
          haptic('tab');
          if (window.sg5OpenNoticeModal) window.sg5OpenNoticeModal();
          nfRenderChips();
          setTimeout(nfApply, 260);
        });
        var more = head.querySelector('.an-more');
        if (more) head.insertBefore(hc, more);
        else head.appendChild(hc);
      }
    }
    if (!NF.__booted) {
      NF.__booted = 1;
      ['sg5OpenNoticeModal'].forEach(function (k) {
        var f = window[k];
        if (typeof f !== 'function' || f.__f231) return;
        var w = function () {
          var r = f.apply(this, arguments);
          setTimeout(function () { nfBuild(); nfApply(); }, 30);
          setTimeout(function () { nfApply(); }, 420);
          return r;
        };
        w.__f231 = 1;
        window[k] = w;
      });
    }
    setTimeout(nfApply, 300);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ③ 이주비 막힘 요인 점검 — #sg5MoveLoanBlockCheck
     ═══════════════════════════════════════════════════════════════════════ */
  var LB_KEY = 'sg5_loan_block_v1';
  var LB = [
    {
      k: 'share', n: '1', t: '등기 명의', q: '등기부등본상 이 집 소유자가 나 혼자인가요?',
      yes: '공유·공동명의', no: '단독 명의', unk: '모름',
      riskYes: 'amber', riskUnk: 'amber',
      todo: '공동명의 전원의 동의서와 인감증명이 필요합니다. 이주비 신청 전에 말을 맞춰 두세요.',
      why: '공유지분이면 전원 동의가 없을 때 대출 실행이 멈춥니다.'
    },
    {
      k: 'mortgage', n: '2', t: '선순위 근저당', q: '이 집에 이미 은행 근저당(담보대출)이 잡혀 있나요?',
      yes: '있음', no: '없음', unk: '모름',
      riskYes: 'amber', riskUnk: 'amber',
      todo: '기존 대출의 채권최고액·남은 잔액과 말소 조건을 은행에서 확인하세요.',
      why: '선순위 채권이 크면 이주비에서 먼저 빠져 실수령액이 줄 수 있습니다.'
    },
    {
      k: 'seize', n: '3', t: '압류·가압류', q: '압류·가압류·가처분이 걸려 있나요?',
      yes: '있음', no: '없음', unk: '모름',
      riskYes: 'red', riskUnk: 'amber',
      todo: '말소사항 포함 등기부등본을 떼어 압류기관과 해지 절차를 바로 확인하세요.',
      why: '압류가 남아 있으면 이주비 실행 자체가 되지 않습니다.'
    },
    {
      k: 'tenant', n: '4', t: '세입자 보증금', q: '세입자가 살고 있고 보증금이 있나요?',
      yes: '있음', no: '없음', unk: '모름',
      riskYes: 'amber', riskUnk: 'amber',
      todo: '보증금·전입일·확정일자를 확인하고 명도 시점과 순서를 정해 두세요.',
      why: '보증금이 크면 배당 순위에 따라 이주비 실행 금액이 줄 수 있습니다.'
    },
    {
      k: 'inherit', n: '5', t: '상속·증여 미정리', q: '상속·증여로 명의가 아직 정리되지 않았나요?',
      yes: '미정리', no: '정리됨', unk: '모름',
      riskYes: 'red', riskUnk: 'amber',
      todo: '상속등기부터 마무리하세요. 명의이전 전에는 이주비 신청이 막힙니다.',
      why: '명의가 정리되지 않으면 신청 자체가 조합원 명의로 접수되지 않습니다.'
    },
    {
      k: 'status', n: '6', t: '조합원 지위', q: '조합원 지위를 양도·매매했거나 양도 예정인가요?',
      yes: '예', no: '아니요', unk: '모름',
      riskYes: 'red', riskUnk: 'amber',
      todo: '조합에 지위양도 승인 여부와 이주비 대상 자격을 서면으로 확인하세요.',
      why: '지위양도가 정리되지 않으면 이주비 대상자 명단에서 빠질 수 있습니다.'
    },
    {
      k: 'arrear', n: '7', t: '미납 분담금', q: '조합에 낼 분담금 중 밀린 금액이 있나요?',
      yes: '있음', no: '없음', unk: '모름',
      riskYes: 'amber', riskUnk: 'amber',
      todo: '밀린 분담금과 연체료를 정리하면 이주비에서 상계되는 금액이 줄어듭니다.',
      why: '연체가 있으면 이주비에서 먼저 상계될 수 있습니다.'
    }
  ];
  function lbRead() {
    var o = {};
    try {
      var d = JSON.parse(LSget(LB_KEY, 'null'));
      if (d && typeof d === 'object') o = d;
    } catch (e) {}
    return o;
  }
  function lbSave(o) { LSset(LB_KEY, JSON.stringify(o)); }

  function lbSection() {
    var sec = $('sg5MoveLoanBlockCheck');
    if (sec) return sec;
    sec = document.createElement('section');
    sec.className = 'section v185 v231 f231-sec';
    sec.id = 'sg5MoveLoanBlockCheck';
    sec.setAttribute('data-group', 'status');
    sec.setAttribute('aria-labelledby', 'f231LbT');
    sec.innerHTML =
      '<span class="section-kicker">' + ico('i-alert', 14) + '이주비 · 사전 점검</span>'
      + '<h2 id="f231LbT">이주비, 내 등기로 막히지 않을까?</h2>'
      + '<p class="section-desc">등기·근저당·압류·세입자·상속까지 <b>7문항</b>만 답하면 신호등으로 알려 드립니다. 한도 계산이 아니라 <b>실행 가능성</b>을 보는 점검이고, 1분이면 끝납니다.</p>'
      + '<div class="f231-tl"><div class="f231-tl-card" id="f231TlCard">'
      + '  <div class="f231-lights" aria-hidden="true"><i class="g"></i><i class="a"></i><i class="r"></i></div>'
      + '  <b class="f231-tl-t" id="f231TlT">7문항에 답하면 신호가 켜집니다</b>'
      + '  <span class="f231-tl-d" id="f231TlD">모르는 항목은 ‘모름’으로 두세요. 확인할 것부터 알려 드립니다.</span>'
      + '  <div class="f231-tl-cnt" id="f231TlCnt"></div>'
      + '</div></div>'
      + '<ol class="f231-qs" id="f231Qs" aria-label="이주비 막힘 요인 7문항"></ol>'
      + '<div class="f231-do" id="f231Do"><div class="f231-do-h">' + ico('i-check-circle', 14) + '지금 바로 할 일 3개</div><ol id="f231DoList"></ol></div>'
      + '<div class="f231-ask"><b>조합·은행에 물어볼 것</b><p>'
      + '① 제 등기 상태(근저당·압류)에서 이주비 실행 가능 금액은 얼마인가요?<br />'
      + '② 기존 근저당은 실행 전에 말소해야 하나요, 순위만 조정되나요?<br />'
      + '③ 세입자 보증금은 명도 때 누가 어떤 순서로 돌려주나요?'
      + '</p></div>'
      + '<p class="f231-note">이 점검은 <b>확인용</b>입니다. 법률·세무 판단이 아니며, 실제 한도와 실행 여부는 조합과 협약 은행이 정합니다. 답은 이 기기에만 저장됩니다.</p>';
    return sec;
  }

  function lbMount() {
    var sec = lbSection();
    var anchor = $('moveLoanCalc') || $('fundPlan');
    if (anchor && anchor.parentNode) {
      if (sec.previousElementSibling !== anchor || sec.parentNode !== anchor.parentNode) {
        anchor.parentNode.insertBefore(sec, anchor.nextSibling);
      }
    } else {
      var pane = $('pane-biz') || $('pane-home');
      if (pane && sec.parentNode !== pane) pane.appendChild(sec);
    }
    lbWire(sec);
    lbPaint();
  }

  function lbWire(sec) {
    if (sec.__wired) return;
    sec.__wired = 1;
    var host = $('f231Qs');
    if (!host) return;
    host.innerHTML = LB.map(function (it) {
      return '<li class="f231-qi" data-k="' + it.k + '">'
        + '<div class="f231-qi-h"><b>' + it.n + '. ' + esc(it.t) + '</b><em data-state=""></em></div>'
        + '<p class="f231-qi-q">' + esc(it.q) + '</p>'
        + '<div class="f231-seg" role="group" aria-label="' + esc(it.t) + ' 답">'
        + '<button type="button" data-v="no">' + esc(it.no) + '</button>'
        + '<button type="button" data-v="unk">' + esc(it.unk) + '</button>'
        + '<button type="button" data-v="yes">' + esc(it.yes) + '</button>'
        + '</div></li>';
    }).join('');
    host.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('button[data-v]') : null;
      if (!b) return;
      var li = b.closest('.f231-qi');
      if (!li) return;
      var k = li.getAttribute('data-k');
      var v = b.getAttribute('data-v');
      var o = lbRead();
      if (o[k] === v) delete o[k]; else o[k] = v;
      lbSave(o);
      haptic('tab');
      lbPaint();
    });
  }

  function lbPaint() {
    var o = lbRead();
    var reds = [], ambers = [], unks = [];
    LB.forEach(function (it) {
      var li = $$('.f231-qi').filter(function (x) { return x.getAttribute('data-k') === it.k; })[0];
      var v = o[it.k];
      if (li) {
        $$('button', li).forEach(function (b) {
          var on = b.getAttribute('data-v') === v;
          b.classList.toggle('on', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        var em = li.querySelector('[data-state]');
        if (em) {
          em.textContent = v === 'yes' ? (it.riskYes === 'red' ? '위험' : '정리 필요') : v === 'unk' ? '확인 필요' : v === 'no' ? '괜찮음' : '';
          em.style.color = v === 'yes' ? (it.riskYes === 'red' ? '#c0392b' : '#a16207') : v === 'unk' ? '#a16207' : 'var(--v5-sub)';
        }
      }
      if (v === 'yes' && it.riskYes === 'red') reds.push(it);
      else if (v === 'yes') ambers.push(it);
      else if (v === 'unk') { ambers.push(it); unks.push(it); }
    });
    var answered = Object.keys(o).length;
    var card = $('f231TlCard');
    var tEl = $('f231TlT'), dEl = $('f231TlD'), cEl = $('f231TlCnt');
    var level = reds.length ? 'red' : (ambers.length ? 'amber' : (answered === LB.length ? 'green' : ''));
    if (card) {
      card.className = 'f231-tl-card' + (level ? ' is-' + level : '');
    }
    if (tEl) {
      if (!answered) tEl.textContent = '7문항에 답하면 신호가 켜집니다';
      else if (level === 'red') tEl.textContent = '지금은 그대로 신청하기 어려워요';
      else if (level === 'amber') tEl.textContent = '사전에 정리할 것이 있어요';
      else if (answered < LB.length) tEl.textContent = answered + '문항 답함 · 나머지를 마저 골라 주세요';
      else tEl.textContent = '무난합니다 — 서류만 챙기면 됩니다';
    }
    if (dEl) {
      if (!answered) dEl.textContent = '모르는 항목은 ‘모름’으로 두세요. 확인할 것부터 알려 드립니다.';
      else if (level === 'red') dEl.textContent = '이주비 한도가 0이 되거나 실행이 막히는 항목이 있습니다. 은행 상담 전에 먼저 정리하세요.';
      else if (level === 'amber') dEl.textContent = '지금 정리하면 실행 때 멈추지 않습니다. 아래 할 일부터 하세요.';
      else if (answered < LB.length) dEl.textContent = '남은 문항까지 답하면 결과가 확정됩니다.';
      else dEl.textContent = '막는 항목이 없습니다. 등기부등본과 신분증만 준비하세요.';
    }
    if (cEl) {
      if (!answered) cEl.innerHTML = '';
      else {
        cEl.innerHTML = '<span style="color:#c0392b">빨강 ' + reds.length + '</span>'
          + '<span style="color:#a16207">주황 ' + ambers.length + '</span>'
          + '<span>' + (unks.length ? '모름 ' + unks.length : '확인 ' + (LB.length - answered) + '') + '</span>';
      }
    }
    var listEl = $('f231DoList');
    if (listEl) {
      var todos = [];
      if (level === 'red') {
        reds.forEach(function (it) { todos.push(it.todo); });
      }
      ambers.forEach(function (it) { todos.push(it.todo); });
      if (level === 'green') {
        todos = [
          '등기부등본(말소사항 포함) 1부를 발급해 두세요.',
          '이주비 협약 은행에 한도와 실행 시점을 미리 물어보세요.',
          '감정평가 통지서·분양계약서 사본을 한곳에 모아 두세요.'
        ];
      } else {
        if (unks.length) todos.push('‘모름’으로 답한 항목은 등기부등본(말소사항 포함) 한 장으로 확인할 수 있습니다.');
        var fallback = [
          '등기부등본(말소사항 포함) 1부를 발급해 두세요.',
          '이주비 협약 은행에 한도와 실행 시점을 미리 물어보세요.',
          '감정평가 통지서·분양계약서 사본을 한곳에 모아 두세요.'
        ];
        for (var i = 0; todos.length < 3 && i < fallback.length; i++) {
          if (todos.indexOf(fallback[i]) < 0) todos.push(fallback[i]);
        }
      }
      listEl.innerHTML = todos.slice(0, 3).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑧ 넓은 화면 2단 — #sg5WideRail
     ═══════════════════════════════════════════════════════════════════════ */
  var RAIL_NAV = [
    { id: 'myReport', icon: 'i-v504-report', t: '내 집 리포트' },
    { id: 'rvMy', icon: 'i-home', t: '내 분담금 설정' },
    { id: 'apNumbers', icon: 'i-chart', t: '핵심 수치' },
    { id: 'progress', icon: 'i-crane', t: '사업 단계 4/8' },
    { id: 'sg5PaymentLedger', icon: 'i-calc', t: '납부 영수증 대장' },
    { id: 'fundPlan', icon: 'i-scale', t: '자금 계획' },
    { id: 'sg5MoveLoanBlockCheck', icon: 'i-alert', t: '이주비 점검' },
    { id: 'calc', icon: 'i-calc', t: '분담금 계산' },
    { id: 'daily', icon: 'i-trend', t: '실거래' },
    { id: 'news', icon: 'i-news', t: '오늘의 신문' },
    { id: 'schoolLife', icon: 'i-v527-school', t: '학군·생활상권' },
    { id: 'archive', icon: 'i-folder', t: '자료실' }
  ];
  var RAIL = { el: null, on: false, spy: 0 };

  function railBuild() {
    if ($('sg5WideRail')) return $('sg5WideRail');
    var app = $('rvApp');
    if (!app) return null;
    var aside = document.createElement('aside');
    aside.id = 'sg5WideRail';
    aside.setAttribute('aria-label', '빠른 목차와 내 분담금 요약');
    aside.setAttribute('data-sg5-numskip', '1');
    aside.innerHTML =
      '<div class="f231-rail-in">'
      + '  <div class="f231-rc" id="f231RailMy"></div>'
      + '  <div class="f231-rc"><div class="f231-rc-h"><span>빠른 목차</span>' + ico('i-compass', 13) + '</div><nav class="f231-nav" id="f231RailNav"></nav></div>'
      + '  <div class="f231-rc" id="f231RailRecent"></div>'
      + '</div>';
    app.appendChild(aside);
    RAIL.el = aside;
    var nav = $('f231RailNav');
    if (nav) {
      nav.innerHTML = RAIL_NAV.map(function (n) {
        return '<button type="button" class="f231-nav-it" data-go="' + n.id + '">' + ico(n.icon, 14) + '<span class="f231-nav-l">' + n.t + '</span></button>';
      }).join('');
      nav.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('[data-go]') : null;
        if (!b) return;
        haptic('tab');
        jump(b.getAttribute('data-go'));
        railMark(b.getAttribute('data-go'));
      });
    }
    var my = $('f231RailMy');
    if (my) {
      my.addEventListener('click', function (e) {
        if (e.target && e.target.closest && e.target.closest('[data-go]')) jump(e.target.closest('[data-go]').getAttribute('data-go'));
      });
    }
    return aside;
  }

  function railMark(id) {
    $$('#f231RailNav [data-go]').forEach(function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-go') === id);
    });
  }

  function railPaint() {
    var my = myCalc();
    var host = $('f231RailMy');
    if (host) {
      if (my) {
        var items = payRead();
        var paid = paySum(items);
        var pct = my.pay > 0 ? Math.min(100, paid / my.pay * 100) : 0;
        host.innerHTML =
          '<div class="f231-rc-h"><span>내 집 리포트</span>' + ico('i-home', 13) + '</div>'
          + '<div class="f231-my-type"><b>' + my.type.label + '</b><span>내 분담금</span></div>'
          + '<div class="f231-my-pay">' + (my.refund > 0 ? '환급 ' + eok(my.refund) : eok(my.pay)) + '</div>'
          + '<div class="f231-my-sub">' + (my.refund > 0 ? '권리가액이 분양가보다 큽니다' : '권리가액 ' + eok(my.right) + ' 기준') + '</div>'
          + '<div class="f231-my-bar"><i style="width:' + pct.toFixed(1) + '%"></i></div>'
          + '<div class="f231-my-row"><span>납부 ' + (Math.round(pct * 10) / 10) + '%</span><b>' + (paid ? eok(paid) : '0') + ' / ' + eok(my.pay) + '</b></div>'
          + '<button type="button" class="f231-my-cta" data-go="rvMy">내 숫자 고치기</button>';
      } else {
        host.innerHTML =
          '<div class="f231-rc-h"><span>내 집 리포트</span>' + ico('i-home', 13) + '</div>'
          + '<div class="f231-rc-empty">권리가액과 평형을 넣으면<br>화면 어디서든 내 분담금이 여기 보입니다.</div>'
          + '<button type="button" class="f231-my-cta" data-go="rvMy">내 집 리포트 설정하기</button>';
      }
    }
    var rh = $('f231RailRecent');
    if (rh) {
      var rec = [];
      try { rec = JSON.parse(LSget('sg5_recent_v212', '[]')); } catch (e) { rec = []; }
      if (!Array.isArray(rec)) rec = [];
      rec = rec.filter(function (x) { return x && x.id; }).slice(0, 3);
      if (!rec.length) {
        rh.hidden = true;
      } else {
        rh.hidden = false;
        rh.innerHTML = '<div class="f231-rc-h"><span>최근 본 섹션</span>' + ico('i-clock', 13) + '</div>'
          + '<nav class="f231-nav" id="f231RailRecentNav">'
          + rec.map(function (x) {
            return '<button type="button" class="f231-nav-it" data-go="' + esc(x.id) + '"><i aria-hidden="true">›</i><span class="f231-nav-l">' + esc(String(x.label || x.id).slice(0, 18)) + '</span></button>';
          }).join('')
          + '</nav>';
        var rn = $('f231RailRecentNav');
        if (rn) {
          rn.addEventListener('click', function (e) {
            var b = e.target && e.target.closest ? e.target.closest('[data-go]') : null;
            if (!b) return;
            haptic('tab');
            jump(b.getAttribute('data-go'));
          });
        }
      }
    }
  }

  function railSpy() {
    if (!RAIL.on) return;
    clearTimeout(RAIL.spy);
    RAIL.spy = setTimeout(function () {
      var best = '', bestY = -1e9, next = '', nextY = 1e9;
      RAIL_NAV.forEach(function (n) {
        var el = $(n.id);
        if (!el || !el.getClientRects().length) return;
        var r = el.getBoundingClientRect();
        if (r.height < 4) return;
        var top = r.top;
        if (top <= 230) { if (top > bestY) { bestY = top; best = n.id; } }
        else if (top < nextY) { nextY = top; next = n.id; }
      });
      if (best || next) railMark(best || next);
    }, 90);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ⑩ 따라오는 KPI 캡슐 — #sg5StickyKpiCapsule
     ═══════════════════════════════════════════════════════════════════════ */
  var CAP_KEY = 'sg5_v231_cap_off';
  var CAP = { el: null, on: false, y: 0, dir: '', last: 0, timer: 0, off: false };

  function capBuild() {
    /* v310 — 스크롤할 때 상단에 떠서 내용을 가리던 요약 알약(6억 2,500만 · D-19 · 4/8)을 없앤다(#16036).
       값 계산·배치 코드는 그대로 두고 알약을 화면에 만들지 않는다. */
    return null;
    if ($('sg5StickyKpiCapsule')) return $('sg5StickyKpiCapsule');
    var el = document.createElement('div');
    el.id = 'sg5StickyKpiCapsule';
    el.className = 'f231-cap';
    el.setAttribute('data-sg5-numskip', '1');
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', '내 분담금·일정 요약');
    el.innerHTML =
      '<button type="button" class="f231-cap-go" id="f231CapGo" aria-label="MY BOX로 이동">'
      + '  <span class="f231-cap-v is-pay"><b id="f231CapPay">—</b><span>분담금</span></span>'
      + '  <i class="f231-cap-dot" aria-hidden="true"></i>'
      + '  <span class="f231-cap-v"><b id="f231CapD">—</b><span>D-day</span></span>'
      + '  <i class="f231-cap-dot" aria-hidden="true"></i>'
      + '  <span class="f231-cap-v"><b id="f231CapStage">4/8</b><span>단계</span></span>'
      + '</button>'
      + '<button type="button" class="f231-cap-x" id="f231CapX" aria-label="요약 캡슐 닫기">✕</button>';
    document.body.appendChild(el);
    capValues();
    el.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#f231CapX')) {
        capHide(true);
        try { sessionStorage.setItem(CAP_KEY, '1'); } catch (er) {}
        return;
      }
      if (t.closest('#f231CapGo')) {
        haptic('tab');
        jump('rvMy');
        capHide(false);
      }
    });
    CAP.el = el;
    return el;
  }

  function capValues() {
    var my = myCalc();
    var payEl = $('f231CapPay');
    if (payEl) payEl.textContent = my ? (my.refund > 0 ? '환급 ' + eok(my.refund) : eok(my.pay)) : 'MY BOX';
    var dEl = $('f231CapD');
    if (dEl) {
      var d = ddayNum(2026, 12, 31);
      dEl.textContent = d >= 0 ? 'D-' + d : 'D+' + Math.abs(d);
    }
    var sEl = $('f231CapStage');
    if (sEl) {
      var t = '';
      var st = $('rvMyStage');
      if (st) { var m = (st.textContent || '').match(/(\d)\s*\/\s*(\d)/); if (m) t = m[1] + '/' + m[2]; }
      sEl.textContent = t || '4/8';
    }
    var go = $('f231CapGo');
    if (go) go.setAttribute('aria-label', 'MY BOX로 이동 — 내 분담금 ' + (payEl ? payEl.textContent : ''));
  }

  function capThreshold() {
    /* 히어로(MY BOX)가 화면 위로 거의 올라가면 나타난다 — 핵심 수치를 지나칠 때쯤
       v276 — 스크롤 프레임마다 hero rect 를 재지 않는다(500ms 캐시). */
    var tNow = Date.now();
    if (capThreshold.__at && tNow - capThreshold.__at < 1200) return capThreshold.__v;
    capThreshold.__at = tNow;
    var hero = $('rvMy');
    if (!hero || !hero.getClientRects().length) { capThreshold.__v = 420; return 420; }
    var r = hero.getBoundingClientRect();
    var yv = (window.SG5Perf && SG5Perf.y ? SG5Perf.y() : (window.pageYOffset || 0)) + r.bottom;
    capThreshold.__v = Math.max(280, yv - 60);
    return capThreshold.__v;
  }

  function capPlace() {
    var el = CAP.el;
    if (!el) return;
    var top = 58;
    var hdr = $('rvHeader');
    if (hdr) {
      var r = hdr.getBoundingClientRect();
      if (r.height > 0) top = Math.round(r.bottom) + 6;
    }
    var bn = $('v226Banner');
    if (bn && bn.classList && bn.classList.contains('is-on')) {
      var br = bn.getBoundingClientRect();
      if (br.height > 0) top = Math.max(top, Math.round(br.bottom) + 6);
    }
    el.style.top = Math.max(52, top) + 'px';
  }

  /* 지도 카드가 캡슐 자리를 덮고 있으면 숨긴다 — 지도 조작·제목을 가리지 않게 */
  function capBlocked() {
    var m = $('rgMap');
    if (!m || !m.getClientRects().length) return false;
    var r = m.getBoundingClientRect();
    if (r.height < 40) return false;
    var band = CAP.el ? CAP.el.getBoundingClientRect().top : 88;
    return r.top < band + 54 && r.bottom > band;
  }

  function capShow() {
    if (!CAP.el || CAP.off) return;
    if (CAP.on) return;
    capValues();
    capPlace();
    CAP.el.classList.add('is-on');
    CAP.on = true;
    clearInterval(CAP.timer);
    CAP.timer = setInterval(function () { if (CAP.on) capValues(); }, 2500);
  }
  function capHide(user) {
    if (!CAP.el || !CAP.on) return;
    CAP.el.classList.remove('is-on');
    CAP.on = false;
    clearInterval(CAP.timer);
    if (user) CAP.off = true;
  }

  function capScroll() {
    if (!CAP.el) return;
    /* rAF 는 백그라운드·저전력에서 늦게 오므로 시간 기준으로만 솎아 낸다. */
    var now = Date.now();
    if (now - CAP.last < 50) return;
    /* v273 — 전환 모션 중에는 캡슐을 다시 배치하지 않는다(끝나면 한 번) */
    if (window.SG5Smooth && SG5Smooth.pause(capScroll)) return;
    CAP.last = now;
    var y = window.SG5Smooth ? SG5Smooth.y() : (window.pageYOffset || document.documentElement.scrollTop || 0);
    var dy = y - CAP.y;
    if (Math.abs(dy) > 2) {
      CAP.dir = dy > 0 ? 'down' : 'up';
      CAP.up = dy < 0 ? (CAP.up || 0) + Math.abs(dy) : 0;
    }
    CAP.y = y;
    var th = capThreshold();
    if (y < th) { capHide(false); return; }
    if (CAP.off) return;
    if (capBlocked()) { capHide(false); return; }
    if (CAP.on) {
      /* 위로 올리면 사라진다 — 손가락이 40px 넘게 올라가면 숨김 */
      if (CAP.dir === 'up' && CAP.up > 40) { capHide(false); return; }
      capPlace();
      return;
    }
    if (CAP.dir === 'down' && CAP.up === 0 && y > th) capShow();
  }

  /* ═══════════════════════════════════════════════════════════════════════
     부팅
     ═══════════════════════════════════════════════════════════════════════ */
  function mineSectionHeadFix(sec) {
    var h2 = sec.querySelector('h2');
    if (h2 && !h2.id) h2.id = 'f231' + sec.id;
  }

  function boot() {
    injectCss();
    try { payMount(); } catch (e) { warn('pay', e); }
    try { nfMount(); } catch (e) { warn('nf', e); }
    try { lbMount(); } catch (e) { warn('lb', e); }
    try {
      railBuild();
      railPaint();
    } catch (e) { warn('rail', e); }
    try {
      capBuild();
      var ro = window.matchMedia ? window.matchMedia('(min-width:1024px)') : null;
      var applyRail = function () {
        RAIL.on = !!(ro && ro.matches);
        railPaint();
      };
      if (ro) {
        if (ro.addEventListener) ro.addEventListener('change', applyRail);
        else if (ro.addListener) ro.addListener(applyRail);
      }
      applyRail();
    } catch (e) { warn('cap', e); }
    try {
      ['rvSaveMy', 'rvEditMy'].forEach(function (k) {
        var f = window[k];
        if (typeof f !== 'function' || f.__f231) return;
        var w = function () {
          var r = f.apply(this, arguments);
          setTimeout(function () { try { payPaint(); railPaint(); capValues(); nfRenderChips(); } catch (e) {} }, 80);
          return r;
        };
        w.__f231 = 1;
        window[k] = w;
      });
      if (!CAP.__wired) {
        CAP.__wired = 1;
        CAP.y = window.pageYOffset || 0;
        window.addEventListener('scroll', capScroll, { passive: true });
        window.addEventListener('resize', function () {
          if (CAP.on) capPlace();
          clearTimeout(CAP.__rt);
          CAP.__rt = setTimeout(function () { capPlace(); railPaint(); }, 200);
        });
        try { if (sessionStorage.getItem(CAP_KEY) === '1') CAP.off = true; } catch (er) {}
        document.addEventListener('click', function () {
          if (!RAIL.on) return;
          clearTimeout(CAP.__ct);
          CAP.__ct = setTimeout(railPaint, 420);
        }, true);
      }
      window.addEventListener('scroll', railSpy, { passive: true });
    } catch (e) { warn('scroll', e); }
    window.SG5V231 = {
      version: V,
      pay: function () { return { items: payRead(), total: paySum(payRead()), my: myCalc() }; },
      payAdd: function (date, kind, amount, memo) {
        var items = payRead();
        items.push({ id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: date || todayISO(), kind: kind || 'etc', amount: Number(amount) || 0, memo: memo || '', rid: '' });
        paySave(items); payPaint(); return items.length;
      },
      paySeed: function () { paySave([]); payPaint(); },
      notices: function () { return nfRead(); },
      noticeApply: nfApply,
      loan: function () { return lbRead(); },
      rail: function () { return { on: RAIL.on, has: !!$('sg5WideRail') }; },
      capOn: function () { return CAP.on; },
      capShow: capShow,
      capHide: function () { capHide(true); },
      es: function () { return { pay: $('sg5PaymentLedger'), nf: $('sg5MyNoticesFilter'), lb: $('sg5MoveLoanBlockCheck'), rail: $('sg5WideRail'), cap: $('sg5StickyKpiCapsule') }; }
    };
  }

  function warn(name, e) {
    if (window.console && console.warn) console.warn('[v231] ' + name, e && e.message);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 260); });
  else setTimeout(boot, 260);

  [700, 1600, 3000, 5000, 8000].forEach(function (ms) {
    setTimeout(function () {
      try { if (!window.SG5V231) boot(); else { payMount(); lbMount(); nfMount(); railPaint(); capValues(); } } catch (e) { warn('re', e); }
    }, ms);
  });
  window.addEventListener('load', function () { setTimeout(function () { try { boot(); } catch (e) {} }, 300); });
})();
