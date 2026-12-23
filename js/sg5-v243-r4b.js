/* ═══════════════════════════════════════════════════════════════════════════
   v243 · 고도화 R4 2차 — 5종
   ───────────────────────────────────────────────────────────────────────────
   설계: benchmarking/2026-12-08-upgrade-r4.md 의 ③ ⑥ ⑩ ④ ⑨
     ③ 통지서 도착 점검      #sg5MailCheck   홈 조합사무실 행 아래 접이식 3문항 + 문구 복사 + 6개월 재확인
     ⑥ 이주비 4년의 돈       #sg5MoveMoney4Y #sg5BusanSupport 두 번째 카드 (3개월 단위 · 4년 · 1%는 부산시)
     ⑩ 빠른 설정(제어 센터)  #sg5QuickPanel  헤더 오른쪽 위에서 쓸어내리기 · 타일 4 + 슬라이더 1
     ④ 총회 참석 방법 고르기 #sg5VoteRoute   3문항 → 직접·서면·위임·철회 + 위임장 인쇄
     ⑨ 꾹 눌러 크게 보기     sg5LongPressZoom 450ms 길게 누르면 그 자리에서 1.6배 (큰손 1.25배) + "가" 토글

   원칙
   · 새 api/*.js 파일은 만들지 않는다(Vercel Hobby 함수 12개 제한).
   · 기존 기능은 하나도 지우지 않는다. 이 파일은 덧붙이기만 한다.
   · 개인 입력값(이름 · 동·호 · 위임인 정보)은 기기(localStorage)에만 저장하고 서버로 보내지 않는다.
   · 설정 값은 기존 키(sg5_fs · sg5_theme · sg5_haptic_v1 · sg5_a11y_v1 · sg5_glass_v1)를 그대로 쓴다.
     새 키를 만들면 설정 화면과 값이 어긋난다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v243) return;
  window.__sg5v243 = 1;

  var V = 'v243';
  var D = document;

  /* ── 기본 도구 ─────────────────────────────────────────────────────── */
  function $(id) { return D.getElementById(id); }
  function $$(sel, root) { return Array.prototype.slice.call((root || D).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ico(id, px) {
    var sz = px || 16;
    return '<svg class="ic" aria-hidden="true" focusable="false" style="width:' + sz + 'px;height:' + sz + 'px"><use href="#' + id + '"></use></svg>';
  }
  function LSget(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function LSset(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function n0(n) { return (Math.round(Number(n) || 0)).toLocaleString('ko-KR'); }
  function won(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    if (!n) return '0원';
    var e = Math.floor(n / 100000000), m = Math.round((n % 100000000) / 10000);
    if (e && m) return e + '억 ' + m.toLocaleString('ko-KR') + '만 원';
    if (e) return e + '억 원';
    return m.toLocaleString('ko-KR') + '만 원';
  }
  function man(n) { /* 3,200만 원 처럼 짧게 */
    var m = Math.round((Number(n) || 0) / 10000);
    if (!m) return '0원';
    return n0(m) + '만 원';
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function digits(v) { var d = String(v == null ? '' : v).replace(/[^0-9]/g, ''); return d ? Number(d) : 0; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }

  /* 햅틱 — 설정(sg5_haptic_v1)을 따른다 */
  function hapOn() { return LSget('sg5_haptic_v1', '1') !== '0'; }
  function buzz(ms) { if (!hapOn()) return; try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }
  function reduceMotion() {
    try {
      if (D.documentElement.getAttribute('data-motion') === 'reduce') return true;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    } catch (e) {}
    return false;
  }
  function jump(id) {
    if (typeof window.sg5JumpTo === 'function') { window.sg5JumpTo(id, { flash: true, exitSearch: true }); return; }
    var el = $(id);
    if (el && el.scrollIntoView) { try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { el.scrollIntoView(); } }
  }

  /* ── 토스트 ────────────────────────────────────────────────────────── */
  var toastT = 0;
  function toast(msg) {
    var el = $('sg5V243Toast');
    if (!el) {
      el = D.createElement('div');
      el.id = 'sg5V243Toast';
      el.className = 'v243-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      D.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { el.classList.remove('is-on'); }, 2400);
  }

  /* ── 복사 ──────────────────────────────────────────────────────────── */
  function copyText(txt, done) {
    function ok(v) { if (done) done(v); }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { ok(true); }, function () { ok(fallback()); });
        return;
      }
    } catch (e) {}
    ok(fallback());
    function fallback() {
      try {
        var ta = D.createElement('textarea');
        ta.value = txt;
        ta.setAttribute('readonly', 'readonly');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        D.body.appendChild(ta);
        ta.select();
        var r = D.execCommand('copy');
        D.body.removeChild(ta);
        return r;
      } catch (e) { return false; }
    }
  }

  /* 공통 상수 — 화면에 적는 값은 모두 여기서만 나온다 -------------------- */
  var MEMBER = 2301;              /* 조합원 (2026-09-30 기준) */
  var LOAN_CAP = 40000000;        /* 세대당 이주비 한도 4천만 */
  var RATE = 0.010;               /* 이자차액 보전 1.0% */
  var MAX_MONTHS = 48;            /* 최대 4년 */
  var TRANCHE_MONTHS = 3;         /* 철거공정 3개월 단위 분할 지급 */
  var TRANCHE_N = MAX_MONTHS / TRANCHE_MONTHS;   /* 16회 */
  var OFFICE_TEL = '051-911-0351';
  var OFFICE_TEL_HREF = 'tel:0519110351';
  var OFFICE_ADDR = '부산 금정구 서명로 15-1 (서동, 굿닥터의원 3층)';

  /* ═══════════════════════════════════════════════════════════════════════
     0. 스타일
     ═══════════════════════════════════════════════════════════════════════ */
  var CSS = `
/* ── 공통 ─────────────────────────────────────────────────────────────── */
.v243-card{position:relative;border:1px solid var(--sky-line);border-radius:18px;background:var(--sky-card);padding:14px 13px 13px;margin-top:10px;box-shadow:var(--sky-shadow-xs);min-width:0}
.v243-card h3{display:flex;align-items:center;gap:6px;margin:0;font-size:.84rem;font-weight:900;letter-spacing:-.035em;color:var(--sky-ink);word-break:keep-all;line-height:1.3}
.v243-card h3 .ic{width:15px;height:15px;color:var(--sky-cyan);flex:0 0 auto}
.v243-cap{margin:8px 0 0;font-size:.62rem;line-height:1.6;color:var(--sky-ink-3);font-weight:600;word-break:keep-all}
.v243-cap b{color:var(--sky-ink-2);font-weight:800}
.v243-hint{margin:6px 0 0;font-size:.6rem;line-height:1.55;color:var(--sky-ink-3);font-weight:600;word-break:keep-all}
.v243-fixed{margin:9px 0 0;padding:8px 10px;border-radius:11px;background:var(--sky-card-2);border:1px dashed var(--sky-line);font-size:.6rem;font-weight:700;color:var(--sky-ink-2);line-height:1.55;word-break:keep-all}
.v243-fixed b{color:var(--sky-cyan-ink)}
.v243-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:40px;padding:0 13px;border:1px solid var(--sky-line);border-radius:12px;background:var(--sky-card-2);color:var(--sky-ink);font-family:inherit;font-size:.72rem;font-weight:800;letter-spacing:-.02em;cursor:pointer;text-decoration:none}
.v243-btn .ic{width:14px;height:14px}
.v243-btn.is-main{background:linear-gradient(135deg,#0EA5E9 0%,#0284C7 100%);border-color:transparent;color:#FFFFFF}
html[data-theme="dark"] .v243-btn.is-main{color:#05121F}
.v243-btn.is-sm{min-height:34px;padding:0 10px;font-size:.63rem}
/* v492 — 작은 버튼도 44px 터치 영역 (보이는 높이는 그대로, 투명 ::after 로만 넓힘) */
.v243-btn.is-sm{position:relative}
.v243-btn.is-sm::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:max(100%,44px);height:max(100%,44px);border-radius:inherit}
.v243-row{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
.v243-row>.v243-btn{flex:1 1 auto;min-width:0}
.v243-toast{position:fixed;left:50%;bottom:calc(96px + env(safe-area-inset-bottom,0px));transform:translate(-50%,14px);z-index:9990;
  max-width:calc(100vw - 36px);padding:10px 15px;border-radius:14px;background:rgba(12,28,52,.94);color:#fff;
  font-size:.68rem;font-weight:800;line-height:1.45;text-align:center;letter-spacing:-.02em;word-break:keep-all;
  opacity:0;pointer-events:none;transition:opacity .22s ease,transform .26s cubic-bezier(.22,1,.36,1)}
.v243-toast.is-on{opacity:1;transform:translate(-50%,0)}
html[data-theme="dark"] .v243-toast{background:rgba(226,240,255,.95);color:#0A1F44}
@media (prefers-reduced-motion: reduce){.v243-toast{transition:none}}
html[data-motion="reduce"] .v243-toast{transition:none}

/* ── ③ 통지서 도착 점검 ───────────────────────────────────────────────── */
.v243-mail{margin:2px 0 0;border-top:1px solid var(--border-soft);padding-top:4px}
.v243-mail>summary{list-style:none;display:flex;align-items:center;gap:8px;padding:10px 0 8px;cursor:pointer;font-size:.78rem;font-weight:900;color:var(--text);letter-spacing:-.03em;word-break:keep-all}
.v243-mail>summary::-webkit-details-marker{display:none}
.v243-mail>summary .ic{flex:0 0 auto;width:16px;height:16px;color:var(--gold-deep)}
.v243-mail>summary .v243-mail-arw{margin-left:auto;flex:0 0 auto;font-size:.62rem;font-weight:900;color:var(--muted);transition:transform .24s ease}
.v243-mail[open]>summary .v243-mail-arw{transform:rotate(180deg)}
.v243-mail-b{padding:0 0 4px}
.v243-q{margin-top:9px}
.v243-q>b{display:block;font-size:.63rem;font-weight:900;color:var(--sky-ink-2);letter-spacing:-.02em;margin-bottom:5px;word-break:keep-all}
.v243-q-o{display:flex;gap:5px;flex-wrap:wrap}
.v243-q-o button{flex:1 1 auto;min-width:0;min-height:36px;padding:6px 8px;border:1px solid var(--sky-line);border-radius:10px;background:var(--sky-card-2);color:var(--sky-ink-2);font-family:inherit;font-size:.6rem;font-weight:800;line-height:1.25;letter-spacing:-.02em;cursor:pointer;word-break:keep-all}
.v243-q-o button.is-on{background:var(--sky-pill-bg);border-color:transparent;color:var(--sky-pill-fg)}
.v243-q-o button.is-on.is-bad{background:#B42318;color:#fff}
html[data-theme="dark"] .v243-q-o button.is-on.is-bad{background:#F87171;color:#2A0A06}
.v243-mres{margin-top:11px;padding:10px 11px;border-radius:13px;background:var(--sky-card-2);border:1px solid var(--sky-line);font-size:.65rem;font-weight:800;line-height:1.55;color:var(--sky-ink-2);word-break:keep-all}
.v243-mres b{display:block;font-size:.72rem;font-weight:900;color:var(--sky-ink);letter-spacing:-.025em;margin-bottom:3px}
.v243-mres.is-bad{background:rgba(214,71,47,.08);border-color:rgba(214,71,47,.3);color:#B42318}
.v243-mres.is-bad b{color:#B42318}
html[data-theme="dark"] .v243-mres.is-bad{background:rgba(248,113,113,.12);border-color:rgba(248,113,113,.32);color:#FCA5A5}
html[data-theme="dark"] .v243-mres.is-bad b{color:#FCA5A5}
.v243-mres.is-warn{background:rgba(180,83,9,.08);border-color:rgba(180,83,9,.28);color:#8A4A0C}
.v243-mres.is-warn b{color:#8A4A0C}
html[data-theme="dark"] .v243-mres.is-warn{background:rgba(252,211,77,.12);border-color:rgba(252,211,77,.3);color:#FCD34D}
html[data-theme="dark"] .v243-mres.is-warn b{color:#FCD34D}
.v243-mres.is-ok{background:rgba(14,143,98,.08);border-color:rgba(14,143,98,.26);color:#0E7A54}
.v243-mres.is-ok b{color:#0E7A54}
html[data-theme="dark"] .v243-mres.is-ok{background:rgba(52,211,153,.12);border-color:rgba(52,211,153,.3);color:#6EE7B7}
html[data-theme="dark"] .v243-mres.is-ok b{color:#6EE7B7}
.v243-min{display:flex;gap:6px;margin-top:9px}
.v243-min>div{flex:1 1 0;min-width:0}
.v243-min label{display:block;font-size:.56rem;font-weight:800;color:var(--sky-ink-3);margin-bottom:4px}
.v243-in{display:flex;align-items:center;gap:5px;padding:0 9px;height:40px;border:1px solid var(--sky-line);border-radius:11px;background:var(--sky-card-2);min-width:0}
.v243-in input{flex:1 1 auto;min-width:0;width:100%;border:0;background:transparent;color:var(--sky-ink);font-family:inherit;font-size:.82rem;font-weight:800;outline:none}
.v243-in span{flex:0 0 auto;font-size:.6rem;font-weight:800;color:var(--sky-ink-3)}
.v243-mtext{width:100%;margin-top:9px;min-height:132px;padding:10px 11px;border:1px solid var(--sky-line);border-radius:12px;background:var(--sky-card-2);color:var(--sky-ink);font-family:inherit;font-size:.66rem;font-weight:700;line-height:1.65;word-break:keep-all;resize:vertical}

/* ── ⑥ 이주비 4년 ─────────────────────────────────────────────────────── */
.v243-tl{margin-top:11px}
.v243-tl-band{position:relative;height:24px;border-radius:8px;background:linear-gradient(90deg,rgba(14,165,233,.05) 0%,rgba(14,165,233,.16) 62%,rgba(14,165,233,.26) 100%);border:1px solid rgba(14,165,233,.24);display:flex;align-items:center;justify-content:center}
.v243-tl-band span{font-size:.53rem;font-weight:900;color:var(--sky-cyan-ink);letter-spacing:-.01em}
.v243-tl-blocks{display:flex;gap:2px;margin-top:6px}
/* v541 — 칸 opacity(.42+.038×i)로 흰 숫자가 사라지던 것 → opacity 1 + 16칸 하늘·파랑 색 램프 + 짙은 남색 숫자 (AA 6.8:1↑, 라이트·다크 동일) */
.v243-tl-blocks i{flex:1 1 0;min-width:0;height:34px;border-radius:4px;font-style:normal;display:grid;place-items:center;
  background:linear-gradient(180deg,#E6F4FE 0%,#BAE6FD 100%);opacity:1;color:#04121F;font-size:.42rem;font-weight:900;overflow:hidden}
.v243-tl-blocks i:nth-child(2){background:linear-gradient(180deg,#DAF0FE 0%,#AFE2FC 100%)}
.v243-tl-blocks i:nth-child(3){background:linear-gradient(180deg,#CFEDFD 0%,#A3DDFA 100%)}
.v243-tl-blocks i:nth-child(4){background:linear-gradient(180deg,#C3E9FD 0%,#98D9F9 100%)}
.v243-tl-blocks i:nth-child(5){background:linear-gradient(180deg,#B8E5FC 0%,#8CD5F8 100%)}
.v243-tl-blocks i:nth-child(6){background:linear-gradient(180deg,#ACE2FC 0%,#81D0F6 100%)}
.v243-tl-blocks i:nth-child(7){background:linear-gradient(180deg,#A0DEFC 0%,#75CCF5 100%)}
.v243-tl-blocks i:nth-child(8){background:linear-gradient(180deg,#95DAFB 0%,#6AC8F4 100%)}
.v243-tl-blocks i:nth-child(9){background:linear-gradient(180deg,#89D7FB 0%,#5EC3F2 100%)}
.v243-tl-blocks i:nth-child(10){background:linear-gradient(180deg,#7ED3FA 0%,#53BFF1 100%)}
.v243-tl-blocks i:nth-child(11){background:linear-gradient(180deg,#72CFFA 0%,#47BBF0 100%)}
.v243-tl-blocks i:nth-child(12){background:linear-gradient(180deg,#66CCFA 0%,#3CB6EE 100%)}
.v243-tl-blocks i:nth-child(13){background:linear-gradient(180deg,#5BC8F9 0%,#30B2ED 100%)}
.v243-tl-blocks i:nth-child(14){background:linear-gradient(180deg,#4FC4F9 0%,#25AEEC 100%)}
.v243-tl-blocks i:nth-child(15){background:linear-gradient(180deg,#44C1F8 0%,#19A9EA 100%)}
.v243-tl-blocks i:nth-child(16){background:linear-gradient(180deg,#38BDF8 0%,#0EA5E9 100%)}
html[data-theme="dark"] .v243-tl-blocks i{color:#04121F}
.v243-tl-axis{display:flex;justify-content:space-between;margin-top:4px;font-size:.5rem;font-weight:800;color:var(--sky-ink-3);font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.v243-tl-key{display:flex;justify-content:space-between;gap:6px;margin-top:6px;font-size:.53rem;font-weight:800;color:var(--sky-ink-3);word-break:keep-all}
.v243-ex{display:grid;gap:7px;margin-top:11px}
.v243-ex>div{padding:10px 11px;border-radius:13px;background:var(--sky-card-2);border:1px solid var(--sky-line);min-width:0}
.v243-ex-h{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap}
.v243-ex-h b{font-size:.66rem;font-weight:900;color:var(--sky-ink);letter-spacing:-.02em}
.v243-ex-h span{margin-left:auto;flex:0 0 auto;padding:2px 7px;border-radius:999px;background:var(--sky-cyan-soft);color:var(--sky-cyan-ink);font-size:.54rem;font-weight:900;white-space:nowrap}
.v243-ex-l{display:flex;align-items:baseline;gap:5px;flex-wrap:wrap;margin-top:5px;font-size:.6rem;font-weight:800;color:var(--sky-ink-3);font-variant-numeric:tabular-nums}
.v243-ex-l s{text-decoration:none;color:var(--sky-ink-2);font-weight:900}
.v243-ex-l b{color:var(--sky-cyan-ink);font-weight:900}
.v243-ex-bar{height:7px;border-radius:999px;background:var(--sky-card-3);margin-top:6px;overflow:hidden}
.v243-ex-bar i{display:block;height:100%;width:var(--w);border-radius:999px;background:linear-gradient(90deg,#7DD3FC,#0284C7)}
.v243-my{margin-top:11px;padding:11px 11px 10px;border-radius:14px;background:var(--sky-pill-bg);color:var(--sky-pill-fg)}
.v243-my span{display:block;font-size:.54rem;font-weight:800;opacity:.72;letter-spacing:-.01em}
.v243-my strong{display:block;margin-top:3px;font-size:.92rem;font-weight:900;letter-spacing:-.05em;font-variant-numeric:tabular-nums;line-height:1.2;word-break:keep-all}
.v243-my em{display:block;margin-top:4px;font-style:normal;font-size:.56rem;font-weight:700;opacity:1;line-height:1.5;word-break:keep-all}

/* ── ⑩ 빠른 설정 ──────────────────────────────────────────────────────── */
#sg5QuickPanel{position:fixed;inset:0;z-index:9960;display:none}
#sg5QuickPanel.is-open{display:block}
body.v243-qc-open{overflow:hidden!important}
#sg5QuickPanel .v243-qc-bd{position:absolute;inset:0;background:rgba(8,20,38,.42);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);opacity:0;transition:opacity .26s ease}
#sg5QuickPanel.is-in .v243-qc-bd{opacity:1}
html[data-theme="dark"] #sg5QuickPanel .v243-qc-bd{background:rgba(0,0,0,.56)}
.v243-qc-sheet{position:absolute;left:0;right:0;top:0;margin:0 auto;max-width:540px;
  padding:calc(env(safe-area-inset-top,0px) + 10px) 14px 14px;
  border-radius:0 0 24px 24px;background:rgba(252,254,255,.94);color:var(--sky-ink);
  box-shadow:0 22px 50px rgba(10,31,68,.22);border:1px solid var(--sky-line);border-top:0;
  -webkit-backdrop-filter:blur(24px) saturate(160%);backdrop-filter:blur(24px) saturate(160%);
  transform:translateY(-102%);transition:transform .42s cubic-bezier(.22,1,.36,1)}
html[data-theme="dark"] .v243-qc-sheet{background:rgba(12,26,46,.94)}
#sg5QuickPanel.is-in .v243-qc-sheet{transform:translateY(0)}
@media (prefers-reduced-motion: reduce){#sg5QuickPanel .v243-qc-bd,.v243-qc-sheet{transition:none}}
html[data-motion="reduce"] #sg5QuickPanel .v243-qc-bd,html[data-motion="reduce"] .v243-qc-sheet{transition:none}
.v243-qc-grab{width:38px;height:4px;border-radius:999px;background:var(--sky-line);margin:0 auto 9px}
.v243-qc-h{display:flex;align-items:center;gap:8px;margin-bottom:10px}
.v243-qc-h b{font-size:.86rem;font-weight:900;letter-spacing:-.035em;color:var(--sky-ink)}
.v243-qc-h .v243-qc-x{margin-left:auto;width:32px;height:32px;border:0;border-radius:999px;background:var(--sky-card-2);color:var(--sky-ink-2);font-family:inherit;font-size:.9rem;font-weight:900;cursor:pointer;display:grid;place-items:center}
.v243-qc-fs{padding:9px 10px;border-radius:14px;background:var(--sky-card-2);border:1px solid var(--sky-line)}
.v243-qc-k{display:flex;align-items:center;gap:5px;font-size:.58rem;font-weight:900;color:var(--sky-ink-3);letter-spacing:-.02em;margin-bottom:6px}
.v243-qc-k .ic{width:13px;height:13px;color:var(--sky-cyan)}
.v243-qc-pill{display:flex;gap:4px;padding:3px;border-radius:11px;background:var(--sky-card-3)}
.v243-qc-pill button{flex:1 1 0;min-width:0;min-height:34px;border:0;border-radius:9px;background:transparent;color:var(--sky-ink-2);font-family:inherit;font-size:.63rem;font-weight:900;letter-spacing:-.02em;cursor:pointer;transition:background .2s ease,color .2s ease}
.v243-qc-pill button.is-on{background:var(--sky-card);color:var(--sky-cyan-ink);box-shadow:0 1px 4px rgba(10,31,68,.12)}
html[data-theme="dark"] .v243-qc-pill button.is-on{background:#1B3A61;color:#7DD3FC}
.v243-qc-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-top:7px}
.v243-qc-tile{display:flex;flex-direction:column;align-items:flex-start;gap:5px;min-height:70px;padding:9px 9px 8px;border:1px solid var(--sky-line);border-radius:14px;background:var(--sky-card-2);color:var(--sky-ink-2);font-family:inherit;text-align:left;cursor:pointer}
.v243-qc-tile .ic{width:17px;height:17px;color:var(--sky-ink-3)}
.v243-qc-tile b{font-size:.6rem;font-weight:900;color:var(--sky-ink);letter-spacing:-.03em;line-height:1.25;word-break:keep-all}
.v243-qc-tile em{font-style:normal;margin-top:auto;font-size:.52rem;font-weight:900;color:var(--sky-ink-3);letter-spacing:-.01em;white-space:nowrap}
.v243-qc-tile.is-on{border-color:rgba(14,165,233,.5);background:var(--sky-cyan-soft)}
.v243-qc-tile.is-on .ic{color:var(--sky-cyan)}
.v243-qc-tile.is-on em{color:var(--sky-cyan-ink)}
.v243-qc-sl{padding:9px 10px 8px;border-radius:14px;background:var(--sky-card-2);border:1px solid var(--sky-line);margin-top:7px}
.v243-qc-sl .v243-qc-k{margin-bottom:2px}
.v243-qc-sl .v243-qc-k b{margin-left:auto;color:var(--sky-cyan-ink);font-weight:900}
.v243-qc-sl input{width:100%;height:24px;margin:2px 0 0;accent-color:var(--sky-cyan);-webkit-appearance:none;appearance:none;background:transparent}
.v243-qc-sl input::-webkit-slider-runnable-track{height:6px;border-radius:999px;background:linear-gradient(90deg,var(--sky-cyan) var(--p,50%),var(--sky-card-3) var(--p,50%))}
.v243-qc-sl input::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;margin-top:-8px;border:0;border-radius:50%;background:#FFFFFF;box-shadow:0 1px 5px rgba(10,31,68,.3)}
html[data-theme="dark"] .v243-qc-sl input::-webkit-slider-thumb{background:#E8F2FB}
.v243-qc-sl input::-moz-range-track{height:6px;border-radius:999px;background:var(--sky-card-3)}
.v243-qc-sl input::-moz-range-progress{height:6px;border-radius:999px;background:var(--sky-cyan)}
.v243-qc-sl input::-moz-range-thumb{width:22px;height:22px;border:0;border-radius:50%;background:#FFFFFF;box-shadow:0 1px 5px rgba(10,31,68,.3)}
.v243-qc-sl .v243-qc-sc{display:flex;justify-content:space-between;font-size:.49rem;font-weight:800;color:var(--sky-ink-3)}
.v243-qc-more{width:100%;margin-top:9px;min-height:40px;border:0;border-radius:12px;background:transparent;border:1px dashed var(--sky-line);color:var(--sky-cyan-ink);font-family:inherit;font-size:.65rem;font-weight:900;letter-spacing:-.02em;cursor:pointer}
.v243-qc-asm{margin-top:8px;font-size:.56rem;font-weight:700;color:var(--sky-ink-3);line-height:1.5;text-align:center;word-break:keep-all}
body.sg5-asm-home .v243-qc-grid,body.sg5-asm-home .v243-qc-sl{display:none}

/* ── ④ 총회 참석 방법 ─────────────────────────────────────────────────── */
.v243-vr-q{margin-top:11px;padding:11px 11px 10px;border-radius:15px;background:var(--sky-card-2);border:1px solid var(--sky-line)}
.v243-vr-q>b{display:block;font-size:.64rem;font-weight:900;color:var(--sky-ink);letter-spacing:-.02em;margin-bottom:7px;word-break:keep-all}
.v243-vr-o{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
.v243-vr-o button{min-height:40px;padding:7px 8px;border:1px solid var(--sky-line);border-radius:10px;background:var(--sky-card);color:var(--sky-ink-2);font-family:inherit;font-size:.6rem;font-weight:800;line-height:1.3;letter-spacing:-.02em;text-align:center;cursor:pointer;word-break:keep-all}
.v243-vr-o button.is-on{background:var(--sky-pill-bg);border-color:transparent;color:var(--sky-pill-fg)}
.v243-route{margin-top:12px;padding:12px 12px 11px;border-radius:16px;background:linear-gradient(160deg,var(--sky-cyan-soft) 0%,var(--sky-card) 70%);border:1px solid rgba(14,165,233,.28)}
.v243-route-h{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.v243-route-h i{flex:0 0 auto;display:grid;place-items:center;width:26px;height:26px;border-radius:9px;background:var(--sky-cyan);color:#fff;font-style:normal;font-size:.56rem;font-weight:900}
.v243-route-h b{font-size:.86rem;font-weight:900;color:var(--sky-ink);letter-spacing:-.035em;word-break:keep-all}
.v243-route-h span{margin-left:auto;flex:0 0 auto;padding:3px 8px;border-radius:999px;background:var(--sky-card);border:1px solid var(--sky-line);font-size:.52rem;font-weight:900;color:var(--sky-ink-3);white-space:nowrap}
.v243-route p{margin:8px 0 0;font-size:.62rem;font-weight:700;color:var(--sky-ink-2);line-height:1.6;word-break:keep-all}
.v243-route .is-alert{margin-top:8px;padding:8px 10px;border-radius:11px;background:rgba(214,71,47,.09);color:#B42318;font-size:.6rem;font-weight:800;line-height:1.55;word-break:keep-all}
html[data-theme="dark"] .v243-route .is-alert{background:rgba(248,113,113,.14);color:#FCA5A5}
.v243-prep{margin:9px 0 0;padding:0;list-style:none;display:grid;gap:5px}
.v243-prep li{position:relative;padding:0 0 0 20px;font-size:.6rem;font-weight:700;color:var(--sky-ink-2);line-height:1.5;word-break:keep-all}
.v243-prep li::before{content:"";position:absolute;left:4px;top:6px;width:7px;height:7px;border-radius:2px;background:var(--sky-cyan);opacity:.72}
html[data-theme="dark"] .v243-prep li::before{background:#38BDF8}
.v243-paper{margin-top:9px;padding:16px 14px;border-radius:10px;background:#FFFFFF;border:1px solid #E3E8EF;color:#111827;box-shadow:0 2px 10px rgba(10,31,68,.06)}
.v243-paper-t{text-align:center;font-size:1rem;font-weight:900;letter-spacing:.24em;padding-left:.24em;margin:0 0 3px;color:#111827}
.v243-paper-st{text-align:center;font-size:.56rem;font-weight:700;color:#4B5563;margin:0 0 9px}
.v243-paper-hr{height:1.4px;background:#111827;margin:0 0 9px}
.v243-paper dl{display:grid;grid-template-columns:70px 1fr;gap:5px 8px;margin:0 0 9px;font-size:.6rem}
.v243-paper dt{color:#4B5563;font-weight:800}
.v243-paper dd{margin:0;font-weight:800;border-bottom:1px solid #D1D5DB;padding:0 2px 2px;min-height:1.05em;color:#111827}
.v243-paper p{margin:7px 0 0;font-size:.58rem;font-weight:700;line-height:1.7;color:#111827;word-break:keep-all}
.v243-paper .v243-paper-note{font-size:.52rem;color:#6B7280;font-weight:700}
.v243-paper .v243-paper-sign{margin-top:14px;text-align:center;font-size:.6rem;line-height:1.9;color:#111827}
.v243-paper .v243-paper-to{margin-top:10px;text-align:center;font-size:.6rem;font-weight:900;color:#111827}

/* ── ⑨ 꾹 눌러 크게 보기 ──────────────────────────────────────────────── */
.v243-zbtn{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border:1px solid var(--sky-line);border-radius:8px;background:var(--sky-card-2);color:var(--sky-ink-3);font-family:inherit;font-size:.68rem;font-weight:900;line-height:1;cursor:pointer}
.v243-zbtn.is-on{background:var(--sky-pill-bg);border-color:transparent;color:var(--sky-pill-fg)}
.v243-ztools{display:flex;justify-content:flex-end;align-items:center;gap:5px;margin:0 0 5px}
.v243-ztools span{font-size:.5rem;font-weight:800;color:var(--sky-ink-3)}
.v243-zsec{position:relative}
.v243-zsec>.v243-zbtn{position:absolute;top:2px;right:0;z-index:2}
html[data-bighand="1"] .v243-zsec>.v243-zbtn{width:32px;height:32px;font-size:.8rem}
.v243-nosel{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}
#sg5ZoomPop{position:fixed;inset:0;z-index:9970;display:none}
#sg5ZoomPop.is-open{display:block}
#sg5ZoomPop .v243-zpop-bd{position:absolute;inset:0;background:rgba(8,20,38,.18)}
#sg5ZoomPop .v243-zpop-card{position:absolute;max-width:min(86vw,420px);max-height:74vh;overflow:auto;padding:13px 16px 12px;border-radius:16px;
  background:var(--sky-card);border:1px solid var(--sky-line);box-shadow:0 18px 44px rgba(10,31,68,.26);
  transform:scale(.94);opacity:0;transition:transform .22s cubic-bezier(.22,1,.36,1),opacity .18s ease;text-align:center}
#sg5ZoomPop.is-in .v243-zpop-card{transform:scale(1);opacity:1}
@media (prefers-reduced-motion: reduce){#sg5ZoomPop .v243-zpop-card{transition:none}}
html[data-motion="reduce"] #sg5ZoomPop .v243-zpop-card{transition:none}
#sg5ZoomPop .v243-zpop-lbl{display:block;font-size:.6rem;font-weight:800;color:var(--sky-ink-3);letter-spacing:-.02em;margin-bottom:5px;word-break:keep-all}
#sg5ZoomPop .v243-zpop-v{display:block;font-weight:900;color:var(--sky-ink);letter-spacing:-.055em;line-height:1.18;font-variant-numeric:tabular-nums;word-break:keep-all;white-space:pre-wrap}
#sg5ZoomPop .v243-zpop-h{display:block;margin-top:7px;font-size:.53rem;font-weight:700;color:var(--sky-ink-3)}
html[data-theme="dark"] #sg5ZoomPop .v243-zpop-card{background:#10294E}

/* ── 위임장 인쇄 ──────────────────────────────────────────────────────── */
#v243PrintRoot{display:none}
@media print{
  html body > #v243PrintRoot#v243PrintRoot{display:block!important;position:static;color:#111827;background:#fff}
}

/* ── 좁은 화면 ───────────────────────────────────────────────────────── */
@media (max-width:360px){
  .v243-min{flex-wrap:wrap}
  .v243-min>div{flex:1 1 100%}
  .v243-vr-o{grid-template-columns:1fr}
  .v243-qc-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
  .v243-qc-tile{padding:8px 7px 7px;min-height:66px}
  .v243-qc-tile b{font-size:.56rem}
  .v243-qc-tile em{font-size:.48rem}
  .v243-qc-pill button{font-size:.6rem;min-height:32px}
  .v243-tl-blocks i{font-size:.36rem}
}
html[data-bighand="1"] .v243-qc-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
html[data-bighand="1"] .v243-vr-o{grid-template-columns:1fr}
html[data-bighand="1"] .v243-q-o button{font-size:.66rem;min-height:40px}
html[data-bighand="1"] .v243-tl-blocks i{font-size:.4rem}
html[data-bighand="1"] .v243-paper dl{grid-template-columns:84px 1fr}
`;

  function injectCss() {
    var el = $('sg5V243Css');
    if (!el) {
      el = D.createElement('style');
      el.id = 'sg5V243Css';
      (D.head || D.documentElement).appendChild(el);
    }
    if (el.getAttribute('data-v') !== V) { el.textContent = CSS; el.setAttribute('data-v', V); }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     1. ③ 통지서 도착 점검 — #sg5MailCheck (홈 #sg5ContactCard 안)
     ═══════════════════════════════════════════════════════════════════════ */
  var MK = 'sg5_mailcheck_v1';
  var M = { addr: '', tel: '', mail: '', name: '', dong: '', ho: '' };

  var MQ = [
    { k: 'addr', t: '조합에 등록된 주소', o: [['ok', '지금 사는 곳과 같아요'], ['bad', '이사해서 달라요'], ['dunno', '잘 모르겠어요']] },
    { k: 'tel', t: '조합에 등록된 휴대폰 번호', o: [['ok', '지금 쓰는 번호와 같아요'], ['bad', '번호가 달라졌어요'], ['dunno', '잘 모르겠어요']] },
    { k: 'mail', t: '2026년에 온 통지서 · 공고 우편', o: [['ok', '받았어요'], ['bad', '못 받았어요'], ['dunno', '기억이 안 나요']] }
  ];

  function mLoad() {
    try {
      var d = JSON.parse(LSget(MK, 'null'));
      if (d && typeof d === 'object') {
        M.addr = /^(ok|bad|dunno)$/.test(d.addr) ? d.addr : '';
        M.tel = /^(ok|bad|dunno)$/.test(d.tel) ? d.tel : '';
        M.mail = /^(ok|bad|dunno)$/.test(d.mail) ? d.mail : '';
        M.name = String(d.name || '').slice(0, 20);
        M.dong = String(d.dong || '').slice(0, 8);
        M.ho = String(d.ho || '').slice(0, 8);
      }
    } catch (e) {}
  }
  function mSave() { LSset(MK, JSON.stringify(M)); }

  function mWhen() {
    if (M.addr === 'ok') return '지금 사는 주소와 같습니다';
    if (M.addr === 'bad') return '이사 등으로 주소가 달라졌습니다';
    if (M.addr === 'dunno') return '조합에 등록된 주소를 확인해 주세요';
    return '';
  }
  function mTelTxt() {
    if (M.tel === 'ok') return '지금 쓰는 번호와 같습니다';
    if (M.tel === 'bad') return '휴대폰 번호가 달라졌습니다';
    if (M.tel === 'dunno') return '조합에 등록된 번호를 확인해 주세요';
    return '';
  }
  function mMailTxt() {
    if (M.mail === 'ok') return '2026년 통지서·공고 우편을 받았습니다';
    if (M.mail === 'bad') return '2026년 통지서·공고 우편을 받지 못했습니다';
    if (M.mail === 'dunno') return '2026년 통지서를 받았는지 기억이 나지 않습니다';
    return '';
  }

  function mText() {
    var who = (M.name ? M.name : '○○○');
    if (M.dong || M.ho) who += ' (' + (M.dong ? '동 ' + M.dong + ' ' : '') + (M.ho ? M.ho + '호' : '') + ')';
    var lines = [];
    lines.push('안녕하세요. 서금사5구역 조합원 ' + who + '입니다.');
    lines.push('조합 명부에 등록된 주소와 연락처가 지금과 같은지 확인 부탁드립니다.');
    lines.push('');
    if (mWhen()) lines.push('· 주소 — ' + mWhen());
    if (mTelTxt()) lines.push('· 연락처 — ' + mTelTxt());
    if (mMailTxt()) lines.push('· 통지서 — ' + mMailTxt());
    lines.push('');
    lines.push('변경 등록이 필요하면 방법과 준비할 서류를 알려 주시기 바랍니다.');
    lines.push('바쁘시더라도 회신 부탁드립니다. 감사합니다.');
    return lines.join('\n');
  }

  function mPaint() {
    var box = $('v243MailRes');
    if (!box) return;
    var bad = ['addr', 'tel', 'mail'].filter(function (k) { return M[k] === 'bad'; });
    var dunno = ['addr', 'tel', 'mail'].filter(function (k) { return M[k] === 'dunno'; });
    var answered = ['addr', 'tel', 'mail'].filter(function (k) { return !!M[k]; }).length;

    if (!answered) {
      box.className = 'v243-mres';
      box.innerHTML = '<b>세 문항을 골라 주세요</b>조합원은 내 주소가 조합 명부에 어떻게 올라 있는지 확인할 방법이 없습니다. 1분이면 점검됩니다.';
    } else if (bad.length) {
      box.className = 'v243-mres is-bad';
      box.innerHTML = '<b>지금 바로 조합에 알려 주세요</b>'
        + (bad.indexOf('addr') >= 0 ? '주소가 다르면 <b>통지서를 못 받아 분양·이주 기한을 놓칩니다.</b> ' : '')
        + (bad.indexOf('tel') >= 0 ? '번호가 다르면 총회·서류 안내 연락을 못 받습니다. ' : '')
        + (bad.indexOf('mail') >= 0 ? '통지서를 못 받았다면 이미 발송된 문서가 있습니다. ' : '')
        + '아래 문구를 복사해 조합에 보내거나 전화해 주세요.';
    } else if (dunno.length) {
      box.className = 'v243-mres is-warn';
      box.innerHTML = '<b>한 번만 확인해 보세요</b>모르는 항목이 ' + dunno.length + '개입니다. 아래 문구를 보내면 조합이 등록된 주소·번호를 확인해 줄 수 있습니다.';
    } else {
      box.className = 'v243-mres is-ok';
      box.innerHTML = '<b>지금은 괜찮습니다</b>세 항목 모두 등록된 상태로 보입니다. 6개월 뒤 한 번 더 확인해 두면 안전합니다.';
    }

    var show = answered > 0 && (bad.length || dunno.length);
    var wrap = $('v243MailDoc');
    if (wrap) wrap.hidden = !show;
    var ta = $('v243MailText');
    if (ta) ta.value = show ? mText() : '';
    var sent = $('v243MailWhat');
    if (sent) {
      sent.innerHTML = bad.length
        ? '<b>지금 알릴 것</b> — 주소·연락처 변경 등록, 2026년 통지서 재발송 요청'
        : '<b>지금 알릴 것</b> — 조합 명부의 주소·연락처 확인 요청';
    }

    /* 문항 버튼 상태 */
    MQ.forEach(function (q) {
      $$('[data-mq="' + q.k + '"]', $('sg5MailCheck') || D).forEach(function (b) {
        var on = b.getAttribute('data-mv') === M[q.k];
        b.classList.toggle('is-on', !!on);
        b.classList.toggle('is-bad', !!on && b.getAttribute('data-mv') === 'bad');
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    });
  }

  function mailSection() {
    if ($('sg5MailCheck')) return $('sg5MailCheck');
    var host = $('sg5ContactCard');
    if (!host) return null;
    var card = host.querySelector('.ct-card') || host;
    var det = D.createElement('details');
    det.className = 'v243-mail';
    det.id = 'sg5MailCheck';
    det.innerHTML =
      '<summary>' + ico('i-doc', 16)
      + '<span>내 통지서, 잘 받고 있나요?</span>'
      + '<span class="v243-mail-arw">▾</span></summary>'
      + '<div class="v243-mail-b">'
      + '  <p class="v243-cap">주소나 연락처가 조합 명부와 다르면 <b>통지서를 못 받아 분양·이주 기한을 놓칩니다.</b> 2027년 관리처분 통지서는 조합원 2,301명에게 한꺼번에 나갑니다. 세 문항이면 점검됩니다.</p>'
      + MQ.map(function (q) {
        return '<div class="v243-q"><b>' + esc(q.t) + '</b><div class="v243-q-o" role="group" aria-label="' + esc(q.t) + '">'
          + q.o.map(function (o) {
            return '<button type="button" data-mq="' + q.k + '" data-mv="' + o[0] + '" aria-pressed="false">' + esc(o[1]) + '</button>';
          }).join('')
          + '</div></div>';
      }).join('')
      + '  <div class="v243-mres" id="v243MailRes" role="status" aria-live="polite"></div>'
      + '  <div class="v243-min">'
      + '    <div><label for="v243MailName">이름 (선택)</label><div class="v243-in"><input id="v243MailName" type="text" autocomplete="off" maxlength="20" placeholder="예) 홍길동" /></div></div>'
      + '    <div><label for="v243MailDong">동</label><div class="v243-in"><input id="v243MailDong" type="text" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="101" /></div></div>'
      + '    <div><label for="v243MailHo">호수</label><div class="v243-in"><input id="v243MailHo" type="text" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="1203" /></div></div>'
      + '  </div>'
      + '  <div id="v243MailDoc" hidden>'
      + '    <p class="v243-hint" id="v243MailWhat"></p>'
      + '    <textarea class="v243-mtext" id="v243MailText" readonly aria-label="조합에 보낼 문구"></textarea>'
      + '    <p class="v243-hint">보낼 곳 · <b>조합사무실</b> ' + OFFICE_ADDR + ' · ' + OFFICE_TEL + '</p>'
      + '    <div class="v243-row">'
      + '      <button type="button" class="v243-btn is-main" id="v243MailCopy">' + ico('i-copy', 14) + '문구 복사</button>'
      + '      <a class="v243-btn" href="' + OFFICE_TEL_HREF + '">' + ico('i-phone', 14) + '조합사무실 ' + OFFICE_TEL + '</a>'
      + '    </div>'
      + '  </div>'
      + '  <div class="v243-row">'
      + '    <button type="button" class="v243-btn is-sm" id="v243MailRemind">' + ico('i-calendar', 13) + '6개월 뒤 명부 재확인 일정 담기</button>'
      + '    <button type="button" class="v243-btn is-sm" id="v243MailClear">입력 지우기</button>'
      + '  </div>'
      + '  <p class="v243-fixed">※ <b>이 앱에 저장해도 조합 명부는 바뀌지 않으며, 조합에 직접 알려야 반영됩니다</b></p>'
      + '  <p class="v243-hint">· 입력한 이름·동·호수는 <b>이 기기 저장소에만</b> 저장되고 서버로 보내지 않습니다.<br>'
      + '  · 공용 기기라면 다 쓴 뒤 <b>입력 지우기</b>를 눌러 주세요. 휴대폰 잠금을 걸어 두면 더 안전합니다.<br>'
      + '  · 앱 알림은 앱을 설치한 사람에게만 갑니다. 조합 명부와는 별개입니다.</p>'
      + '</div>';
    card.appendChild(det);
    return det;
  }

  function mailWire(sec) {
    if (!sec || sec.__wired) return;
    sec.__wired = 1;

    sec.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-mq]') : null;
      if (b) {
        var k = b.getAttribute('data-mq'), v = b.getAttribute('data-mv');
        M[k] = M[k] === v ? '' : v;
        mSave(); mPaint(); buzz(10);
        return;
      }
      if (e.target.closest('#v243MailCopy')) {
        var ta = $('v243MailText');
        copyText(ta ? ta.value : mText(), function (ok) {
          toast(ok ? '문구를 복사했습니다. 카톡·문자에 붙여 넣으세요.' : '복사가 막혔습니다. 문구를 길게 눌러 직접 복사해 주세요.');
          buzz(14);
        });
        return;
      }
      if (e.target.closest('#v243MailRemind')) {
        addDdayReminder();
        return;
      }
      if (e.target.closest('#v243MailClear')) {
        M = { addr: '', tel: '', mail: '', name: '', dong: '', ho: '' };
        mSave();
        ['v243MailName', 'v243MailDong', 'v243MailHo'].forEach(function (id) { var el = $(id); if (el) el.value = ''; });
        mPaint();
        toast('이 기기에 저장된 점검 내용을 지웠습니다.');
        return;
      }
    });

    ['v243MailName', 'v243MailDong', 'v243MailHo'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', function () {
        if (id === 'v243MailName') M.name = el.value.slice(0, 20);
        if (id === 'v243MailDong') M.dong = el.value.replace(/[^0-9]/g, '').slice(0, 8);
        if (id === 'v243MailHo') M.ho = el.value.replace(/[^0-9]/g, '').slice(0, 8);
        mSave();
        var ta = $('v243MailText');
        if (ta && !$('v243MailDoc').hidden) ta.value = mText();
      });
    });
    if (sec.open) mPaint();
    sec.addEventListener('toggle', function () { if (sec.open) mPaint(); });
  }

  function mailMount() {
    var sec = mailSection();
    if (!sec) return;
    mailWire(sec);
    var n = $('v243MailName'), d = $('v243MailDong'), h = $('v243MailHo');
    if (n && !n.value && M.name) n.value = M.name;
    if (d && !d.value && M.dong) d.value = M.dong;
    if (h && !h.value && M.ho) h.value = M.ho;
    mPaint();
  }

  /* 6개월 뒤 명부 재확인 — #v200DDay 의 같은 목록(sg5_dday_v1)에 담는다 */
  var REMIND_LABEL = '조합 명부 재확인';
  function addDdayReminder() {
    var sec = $('v200DDay');
    var lab = $('v200DdLabel'), date = $('v200DdDate'), add = $('v200DdAdd');
    var t = new Date();
    t.setMonth(t.getMonth() + 6);
    var iso = ymd(t);
    if (!sec) {
      jump('v200DDay');
      setTimeout(function () { addDdayReminder(); }, 900);
      return;
    }
    if (!lab || !date || !add) {
      /* 폼이 없는 상태면 같은 키에 직접 넣는다 */
      try {
        var arr = JSON.parse(LSget('sg5_dday_v1', '[]'));
        if (!Array.isArray(arr)) arr = [];
        if (!arr.some(function (o) { return o && o.label === REMIND_LABEL; })) {
          arr.push({ label: REMIND_LABEL, date: iso });
          LSset('sg5_dday_v1', JSON.stringify(arr.slice(0, 30)));
        }
        toast(iso.slice(0, 7).replace('-', '.') + ' 명부 재확인 일정을 담았습니다.');
      } catch (e) { toast('일정을 담지 못했습니다. 내 서류 D-Day에서 직접 넣어 주세요.'); }
      return;
    }
    if (sec.scrollIntoView) { try { sec.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} }
    lab.value = REMIND_LABEL;
    date.value = iso;
    add.click();
    buzz(14);
    toast(iso.slice(0, 7).replace('-', '.') + ' 명부 재확인 일정을 담았습니다.');
  }

  function ddayReminderBtn() {
    var sec = $('v200DDay');
    if (!sec || $('v243DdRemind')) return;
    var acts = sec.querySelector('.v200-acts');
    var b = D.createElement('button');
    b.type = 'button';
    b.id = 'v243DdRemind';
    b.className = 'v200-btn ghost sm';
    b.innerHTML = ico('i-shield-check', 13) + '6개월 뒤 명부 재확인';
    b.setAttribute('aria-label', '6개월 뒤 조합 명부 재확인 일정을 D-Day에 담기');
    b.addEventListener('click', function () { buzz(10); addDdayReminder(); });
    if (acts && acts.parentNode) acts.appendChild(b);
    else sec.appendChild(b);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     2. ⑥ 이주비 4년의 돈 — #sg5BusanSupport 두 번째 카드
     ═══════════════════════════════════════════════════════════════════════ */
  var M4 = { loan: 0, from: '' };
  var M4M = { manual: false };

  function m4Loan() {
    /* 직접 넣은 값이 있으면 그것을 먼저 쓴다 */
    if (M4M.manual) {
      var own = digits(($('v243M4Loan') || {}).value);
      if (own) return { loan: Math.min(own, LOAN_CAP), from: '직접 넣은 대출액' };
      M4M.manual = false;
    }
    /* 1차 배치의 지원금 계산기 입력(v242Loan)을 먼저, 없으면 이주비 계산기 값을 본다 */
    var v = digits(($('v242Loan') || {}).value);
    if (v) return { loan: Math.min(v, LOAN_CAP), from: '지원금 계산기의 내 대출액' };
    var asset = digits(($('mlcAsset') || {}).value);
    var ltv = Number(($('mlcLtvRange') || {}).value) || 50;
    if (asset) return { loan: Math.min(Math.round(asset * ltv / 100), LOAN_CAP), from: '이주비 계산기의 감정평가액 × LTV' };
    return { loan: 0, from: '' };
  }

  function m4Paint() {
    var got = m4Loan();
    var loan = got.loan;
    M4.loan = loan;
    M4.from = got.from;

    var host = $('v243M4My');
    if (!host) return;
    var months = MAX_MONTHS;
    var interest = Math.round(loan * 0.04 * (months / 12));
    var support = Math.round(Math.min(loan, LOAN_CAP) * RATE * (months / 12));
    var per = Math.round(loan / TRANCHE_N);
    if (!loan) {
      host.innerHTML =
        '<span>내 대출액 기준 (3개월마다)</span>'
        + '<strong>대출액을 넣어 주세요</strong>'
        + '<em>위 지원금 계산기나 이주비 계산기에 대출액을 넣으면 여기에 내 숫자로 나옵니다.</em>';
      return;
    }
    host.innerHTML =
      '<span>' + esc(got.from || '내 대출액') + ' · 4% · 4년</span>'
      + '<strong>3개월마다 ' + man(per) + '</strong>'
      + '<em>' + TRANCHE_N + '번 나눠 ' + man(loan) + ' — 4년 이자 ' + man(interest)
      + ' 가운데 부산시가 대신 내는 돈은 ' + man(support) + '입니다 ('
      + (interest ? Math.round(support / interest * 100) : 0) + '%, 4% 가정).</em>';
  }

  function m4Card() {
    var sec = $('sg5BusanSupport');
    if (!sec) return null;
    if ($('sg5MoveMoney4Y')) return $('sg5MoveMoney4Y');

    var blocks = '';
    for (var i = 0; i < TRANCHE_N; i++) blocks += '<i style="--i:' + i + '">' + (i + 1) + '</i>';

    var card = D.createElement('div');
    card.className = 'v242-card';
    card.id = 'sg5MoveMoney4Y';
    card.innerHTML =
      '<h3>' + ico('i-chart', 15) + '이주비 4년의 돈 — 3개월마다, 1%는 부산시가</h3>'
      + '<p class="v242-cap">이주비는 <b>한 번에 나오지 않습니다.</b> 철거 공정에 맞춰 <b>3개월 단위로 나눠</b> 조합원 각자 계좌로 들어옵니다. 이사·전세 계약 일정이 여기에 걸립니다.</p>'

      + '<div class="v243-tl">'
      + '  <div class="v243-tl-band"><span>보전기간 · 준공 후 2개월까지 · 최대 4년</span></div>'
      + '  <div class="v243-tl-blocks" role="img" aria-label="이주비 대출금을 3개월 단위로 16회 나눠 지급하는 시간축, 0개월에서 48개월">' + blocks + '</div>'
      + '  <div class="v243-tl-axis"><span>0</span><span>12개월</span><span>24개월</span><span>36개월</span><span>48개월</span></div>'
      + '  <div class="v243-tl-key"><span>1칸 = 3개월 · 16회 분할</span><span>철거가 늦어지면 지급도 늦어집니다</span></div>'
      + '</div>'

      + '<div class="v243-ex">'
      + '  <div>'
      + '    <div class="v243-ex-h"><b>2억 원 · 금리 4%</b><span>이자 3,200만 → 지원 160만 (5%)</span></div>'
      + '    <div class="v243-ex-l"><s>4년 이자 약 3,200만 원</s><span>중 부산시</span><b>160만 원</b></div>'
      + '    <div class="v243-ex-bar" aria-hidden="true"><i style="--w:5%"></i></div>'
      + '  </div>'
      + '  <div>'
      + '    <div class="v243-ex-h"><b>4천만 원 한도</b><span>이자 640만 → 지원 160만 (25%)</span></div>'
      + '    <div class="v243-ex-l"><s>4년 이자 약 640만 원</s><span>중 부산시</span><b>160만 원</b></div>'
      + '    <div class="v243-ex-bar" aria-hidden="true"><i style="--w:25%"></i></div>'
      + '  </div>'
      + '</div>'
      + '<p class="v242-cap">한도(4천만 원)를 넘는 대출은 <b>1% 보전이 붙지 않습니다.</b> 그래서 2억 원을 빌리면 4년 이자의 5%만, 4천만 원이면 25%가 지원됩니다. <b>지원이 크지 않다</b>는 것을 알고 계획해야 합니다.</p>'

      + '<div class="v243-my" id="v243M4My"></div>'
      + '<div class="v243-min" style="margin-top:9px">'
      + '  <div><label for="v243M4Loan">이주비 대출액 직접 넣기</label>'
      + '    <div class="v243-in"><input id="v243M4Loan" type="text" inputmode="numeric" autocomplete="off" aria-label="이주비 대출액(원)" placeholder="예) 200,000,000" /><span>원</span></div></div>'
      + '</div>'

      + '<p class="v242-fixed">※ <b>부산시 기준(우리 조합 실제 분할 일정은 미확정)</b></p>'
      + '<p class="v242-fixed">※ <b>이자 전액이 아닌 금리 1%p(최대 4천만 원) 지원</b></p>'
      + '<p class="v242-hint">출처 · 부산시 공고 2026-11-06 붙임2(지원절차) · 붙임3(세부지원기준) — 대출금은 각자 계좌로 철거공정 3개월 단위 분할 지급.</p>';

    var hero = sec.querySelector('.v242-card');
    if (hero && hero.parentNode === sec) sec.insertBefore(card, hero.nextSibling);
    else sec.appendChild(card);

    var input = $('v243M4Loan');
    if (input) {
      input.addEventListener('input', function () {
        var d = String(input.value || '').replace(/[^0-9]/g, '').slice(0, 15);
        input.value = d ? Number(d).toLocaleString('ko-KR') : '';
        M4M.manual = !!d;
        m4Paint();
      });
    }
    ['v242Loan', 'mlcAsset', 'mlcLtvRange'].forEach(function (id) {
      var el = $(id);
      if (!el || el.__m4) return;
      el.__m4 = 1;
      el.addEventListener('input', m4Paint);
      el.addEventListener('change', m4Paint);
    });
    m4Paint();
    return card;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     3. ⑩ 빠른 설정(제어 센터) — #sg5QuickPanel
        · 설정 화면과 같은 localStorage 키를 쓴다. 열 때마다 현재 값으로 다시 그린다.
     ═══════════════════════════════════════════════════════════════════════ */
  var QCOPEN = false;

  function fsCur() {
    var v = D.documentElement.getAttribute('data-fs');
    if (v === 'large' || v === 'xlarge' || v === 'normal') return v;
    var k = LSget('sg5_fs', 'normal');
    return (k === 'large' || k === 'xlarge') ? k : 'normal';
  }
  function setFs(mode) {
    if (['normal', 'large', 'xlarge'].indexOf(mode) < 0) mode = 'normal';
    if (typeof window.rvSetFs === 'function') { try { window.rvSetFs(mode); } catch (e) {} }
    else {
      D.documentElement.classList.remove('fs-large', 'fs-xlarge');
      if (mode !== 'normal') D.documentElement.classList.add('fs-' + mode);
      LSset('sg5_fs', mode);
    }
    D.documentElement.setAttribute('data-fs', mode);
    /* 설정 화면의 알약도 같은 값으로 */
    $$('[data-set-fs]').forEach(function (b) {
      var on = b.getAttribute('data-set-fs') === mode;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    qcPaint();
  }
  function isDark() { return D.documentElement.getAttribute('data-theme') === 'dark'; }
  function setDark(on) {
    if (isDark() === !!on) return;
    if (typeof window.rvToggleTheme === 'function') { try { window.rvToggleTheme(); } catch (e) {} }
    else if (typeof window.applyTheme === 'function') { try { window.applyTheme(on ? 'dark' : 'light'); } catch (e) {} }
    else {
      D.documentElement.setAttribute('data-theme', on ? 'dark' : 'light');
      LSset('sg5_theme', on ? 'dark' : 'light');
    }
    var sw = $('sg5SetThemeSwitch');
    if (sw) sw.classList.toggle('is-on', isDark());
    setTimeout(qcPaint, 30);
  }
  function setHap(on) {
    LSset('sg5_haptic_v1', on ? '1' : '0');
    var sw = $('v234HapSwitch');
    if (sw) { sw.classList.toggle('is-on', !!on); sw.setAttribute('aria-checked', on ? 'true' : 'false'); }
    if (on) buzz(12);
    qcPaint();
  }
  function a11yState() {
    try { var d = JSON.parse(LSget('sg5_a11y_v1', 'null')); return (d && typeof d === 'object') ? d : {}; } catch (e) { return {}; }
  }
  function setMotion(on) {
    var st = a11yState();
    st.motion = !!on;
    LSset('sg5_a11y_v1', JSON.stringify(st));
    if (on) D.documentElement.setAttribute('data-motion', 'reduce');
    else D.documentElement.removeAttribute('data-motion');
    var sw = $('sg5SetMotionSwitch');
    if (sw) { sw.classList.toggle('is-on', !!on); sw.setAttribute('aria-checked', on ? 'true' : 'false'); }
    qcPaint();
  }
  function glassRange() { return $('v237GlassRange'); }
  function glassVal() {
    var r = glassRange();
    if (r) return Number(r.value);
    try {
      var d = JSON.parse(LSget('sg5_glass_v1', 'null'));
      if (d && d.v != null) return clamp(Number(d.v) || 0, 0, 100);
    } catch (e) {}
    return 50;
  }
  function glassApplyFallback(v) {
    /* 설정 화면의 유리 슬라이더가 아직 없을 때만 쓰는 복제 계산 (v237 과 같은 식) */
    var html = D.documentElement;
    var alpha = v <= 50 ? (0.42 + (v / 50) * 0.58) : 1;
    var tint = v <= 50 ? 0 : ((v - 50) / 50) * 0.5;
    var dark = isDark();
    var tr = dark ? '56,189,248' : '14,165,233';
    var blurPx = v <= 50 ? Math.round((50 - v) / 50 * 18) : 0;
    html.style.setProperty('--sg5-glass-alpha', alpha.toFixed(3));
    html.style.setProperty('--sg5-glass-tint', tint.toFixed(3));
    html.style.setProperty('--sg5-glass-tint-clr', 'rgba(' + tr + ',' + tint.toFixed(3) + ')');
    html.style.setProperty('--sg5-glass-blur', blurPx + 'px');
    if (v !== 50) html.setAttribute('data-sg5-glass', '1');
    else html.removeAttribute('data-sg5-glass');
    LSset('sg5_glass_v1', JSON.stringify({ v: v, c: 0 }));
  }
  function setGlass(v) {
    v = clamp(Math.round(v), D.documentElement.getAttribute('data-bighand') === '1' ? 30 : 0, 100);
    var r = glassRange();
    if (r) {
      r.value = String(v);
      r.dispatchEvent(new Event('input', { bubbles: true }));
      r.dispatchEvent(new Event('change', { bubbles: true }));
      var back = Number(r.value);
      if (!isNaN(back)) v = back;
    } else {
      glassApplyFallback(v);
    }
    var sw = $('v237GlassContrast');
    if (sw) { /* 대비 강화는 건드리지 않는다 */ }
    qcPaint();
  }
  function glassLabel(v) {
    if (v === 50) return '기본';
    return v < 50 ? '투명 ' + Math.round((50 - v) / 50 * 100) + '%' : '틴트 ' + Math.round((v - 50) / 50 * 100) + '%';
  }

  function qcIcons() {
    return {
      fs: 'i-ruler', dark: 'i-moon', hap: 'i-device', motion: 'i-eye', glass: 'i-crystal'
    };
  }

  function qcBuild() {
    if ($('sg5QuickPanel')) return $('sg5QuickPanel');
    var p = D.createElement('div');
    p.id = 'sg5QuickPanel';
    p.setAttribute('role', 'dialog');
    p.setAttribute('aria-modal', 'true');
    p.setAttribute('aria-label', '빠른 설정');
    p.innerHTML =
      '<div class="v243-qc-bd" data-qc-close="1"></div>'
      + '<div class="v243-qc-sheet" id="v243QcSheet">'
      + '  <div class="v243-qc-grab" aria-hidden="true"></div>'
      + '  <div class="v243-qc-h"><b>빠른 설정</b><button type="button" class="v243-qc-x" data-qc-close="1" aria-label="빠른 설정 닫기">✕</button></div>'

      + '  <div class="v243-qc-fs">'
      + '    <div class="v243-qc-k">' + ico('i-ruler', 13) + '글자 크기</div>'
      + '    <div class="v243-qc-pill" role="group" aria-label="글자 크기">'
      + '      <button type="button" data-qc-fs="normal" aria-pressed="false">보통</button>'
      + '      <button type="button" data-qc-fs="large" aria-pressed="false">크게</button>'
      + '      <button type="button" data-qc-fs="xlarge" aria-pressed="false">아주 크게</button>'
      + '    </div>'
      + '  </div>'

      + '  <div class="v243-qc-grid">'
      + '    <button type="button" class="v243-qc-tile" id="v243QcDark" aria-pressed="false">'
      + '      <svg class="ic" aria-hidden="true"><use href="#i-moon"></use></svg><b>어두운 화면</b><em>꺼짐</em></button>'
      + '    <button type="button" class="v243-qc-tile" id="v243QcHap" aria-pressed="false">'
      + '      <svg class="ic" aria-hidden="true"><use href="#i-device"></use></svg><b>진동</b><em>켜짐</em></button>'
      + '    <button type="button" class="v243-qc-tile" id="v243QcMotion" aria-pressed="false">'
      + '      <svg class="ic" aria-hidden="true"><use href="#i-eye"></use></svg><b>모션 줄이기</b><em>꺼짐</em></button>'
      + '  </div>'

      + '  <div class="v243-qc-sl">'
      + '    <div class="v243-qc-k">' + ico('i-crystal', 13) + '유리 농도<b id="v243QcGlassV">기본</b></div>'
      + '    <input type="range" id="v243QcGlass" min="0" max="100" step="1" value="50" aria-label="유리 농도 — 투명에서 색 틴트까지" />'
      + '    <div class="v243-qc-sc"><span>아주 투명</span><span>기본</span><span>색 틴트</span></div>'
      + '  </div>'

      + '  <p class="v243-qc-asm">총회 모드에서는 글자 크기만 나옵니다.</p>'
      + '  <button type="button" class="v243-qc-more" id="v243QcMore">전체 설정 보기 ›</button>'
      + '</div>';
    D.body.appendChild(p);

    p.addEventListener('click', function (e) {
      if (e.target.closest('[data-qc-close]')) { closeQc(); return; }
      var f = e.target.closest('[data-qc-fs]');
      if (f) { setFs(f.getAttribute('data-qc-fs')); buzz(10); return; }
      if (e.target.closest('#v243QcDark')) { setDark(!isDark()); buzz(12); return; }
      if (e.target.closest('#v243QcHap')) { setHap(!hapOn()); return; }
      if (e.target.closest('#v243QcMotion')) { setMotion(!a11yState().motion); buzz(10); return; }
      if (e.target.closest('#v243QcMore')) {
        closeQc();
        setTimeout(function () { if (typeof window.sg5OpenSettings === 'function') window.sg5OpenSettings(); }, 220);
        return;
      }
    });

    var rng = $('v243QcGlass');
    if (rng) {
      rng.addEventListener('input', function () {
        var v = Number(rng.value);
        var mn = D.documentElement.getAttribute('data-bighand') === '1' ? 30 : 0;
        if (v < mn) { v = mn; rng.value = String(mn); }
        var r = glassRange();
        if (r) {
          r.value = String(v);
          r.dispatchEvent(new Event('input', { bubbles: true }));
        } else {
          glassApplyFallback(v);
        }
        var lbl = $('v243QcGlassV');
        if (lbl) lbl.textContent = glassLabel(v);
        rng.style.setProperty('--p', v + '%');
      });
      rng.addEventListener('change', function () {
        var r = glassRange();
        if (r) r.dispatchEvent(new Event('change', { bubbles: true }));
        buzz(8);
      });
    }

    /* 시트를 위로 쓸면 닫기 */
    var sheet = $('v243QcSheet');
    if (sheet) {
      var g = { y0: 0, id: null };
      sheet.addEventListener('touchstart', function (e) {
        if (!e.touches || e.touches.length !== 1) return;
        g.y0 = e.touches[0].clientY; g.id = 1;
      }, { passive: true });
      sheet.addEventListener('touchend', function (e) {
        if (!g.id) return;
        g.id = null;
        var t = e.changedTouches && e.changedTouches[0];
        if (!t) return;
        if (g.y0 - t.clientY > 40 && t.clientY < g.y0) {
          var el = e.target;
          if (el && el.closest && el.closest('input,button,a,textarea')) return;
          closeQc();
        }
      }, { passive: true });
    }
    return p;
  }

  function qcPaint() {
    var p = $('sg5QuickPanel');
    if (!p) return;
    var fs = fsCur();
    $$('[data-qc-fs]', p).forEach(function (b) {
      var on = b.getAttribute('data-qc-fs') === fs;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var dk = $('v243QcDark');
    if (dk) {
      var on = isDark();
      dk.classList.toggle('is-on', on);
      dk.setAttribute('aria-pressed', on ? 'true' : 'false');
      var em = dk.querySelector('em'); if (em) em.textContent = on ? '켜짐' : '꺼짐';
      var u = dk.querySelector('use'); if (u) u.setAttribute('href', on ? '#i-sun' : '#i-moon');
    }
    var hp = $('v243QcHap');
    if (hp) {
      var hon = hapOn();
      hp.classList.toggle('is-on', hon);
      hp.setAttribute('aria-pressed', hon ? 'true' : 'false');
      var em2 = hp.querySelector('em'); if (em2) em2.textContent = hon ? '켜짐' : '꺼짐';
    }
    var mo = $('v243QcMotion');
    if (mo) {
      var mon = !!a11yState().motion;
      mo.classList.toggle('is-on', mon);
      mo.setAttribute('aria-pressed', mon ? 'true' : 'false');
      var em3 = mo.querySelector('em'); if (em3) em3.textContent = mon ? '켜짐' : '꺼짐';
    }
    var gv = glassVal();
    var rng = $('v243QcGlass');
    if (rng) {
      if (String(rng.value) !== String(gv)) rng.value = String(gv);
      rng.style.setProperty('--p', gv + '%');
    }
    var gl = $('v243QcGlassV');
    if (gl) gl.textContent = glassLabel(gv);
    /* 총회 모드 안내는 총회 모드에서만 */
    var asm = D.body.classList.contains('sg5-asm-home');
    var asmTip = p.querySelector('.v243-qc-asm');
    if (asmTip) asmTip.hidden = !asm;
  }

  function qcBlocked() {
    var b = D.body;
    if (!b) return false;
    if (b.classList.contains('sg5-modal-open') || b.classList.contains('rv-sheet-open') || b.classList.contains('ap-sheet-open')) return true;
    var bd = $('sg5SettingsBackdrop');
    if (bd && bd.classList.contains('is-open')) return true;
    var pm = $('pdfModal');
    if (pm && pm.classList.contains('open')) return true;
    return false;
  }

  function openQc() {
    var p = qcBuild();
    if (!p || QCOPEN) return;
    QCOPEN = true;
    qcPaint();
    if (D.body) D.body.classList.add('v243-qc-open');
    p.classList.add('is-open');
    if (reduceMotion()) { p.classList.add('is-in'); }
    else requestAnimationFrame(function () { requestAnimationFrame(function () { p.classList.add('is-in'); }); });
    buzz(12);
    var sheet = $('v243QcSheet');
    if (sheet && sheet.focus) { sheet.setAttribute('tabindex', '-1'); try { sheet.focus({ preventScroll: true }); } catch (e) {} }
  }
  function closeQc() {
    var p = $('sg5QuickPanel');
    QCOPEN = false;
    if (!p) return;
    p.classList.remove('is-in');
    var done = function () {
      if (!QCOPEN) {
        p.classList.remove('is-open');
        if (D.body) D.body.classList.remove('v243-qc-open');
      }
    };
    if (reduceMotion()) done();
    else setTimeout(done, 430);
  }

  function qcHeaderGesture() {
    var h = $('rvHeader');
    if (!h || h.__qc) return;
    h.__qc = 1;
    var g = { armed: false, y0: 0, x0: 0, t0: 0 };

    h.addEventListener('touchstart', function (e) {
      g.armed = false;
      if (QCOPEN || qcBlocked()) return;
      if (!e.touches || e.touches.length !== 1) return;
      var t = e.touches[0];
      var r = h.getBoundingClientRect();
      if (!r.height) return;
      if (t.clientY > r.bottom + 4) return;
      if (t.clientX < r.left + r.width * 0.52) return;      /* 오른쪽 위 절반에서만 */
      g.armed = true; g.y0 = t.clientY; g.x0 = t.clientX; g.t0 = Date.now();
    }, { passive: true, capture: true });

    h.addEventListener('touchmove', function (e) {
      if (!g.armed) return;
      if (Date.now() - g.t0 > 1200) { g.armed = false; return; }
      if (!e.touches || e.touches.length !== 1) return;
      var t = e.touches[0];
      var dy = t.clientY - g.y0, dx = t.clientX - g.x0;
      if (dy > 6 && Math.abs(dy) > Math.abs(dx)) {
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();      /* 당겨서 새로고침과 겹치지 않게 여기서 끊는다 */
      }
      if (dy >= 22 && Math.abs(dy) > Math.abs(dx) * 1.2) {
        g.armed = false;
        openQc();
      }
    }, { passive: false, capture: true });

    h.addEventListener('touchend', function () { g.armed = false; }, { passive: true, capture: true });
    h.addEventListener('touchcancel', function () { g.armed = false; }, { passive: true, capture: true });
  }

  function qcSettingsRow() {
    var back = $('sg5SettingsBackdrop');
    if (!back || $('v243QcSetRow')) return;
    var inner = back.querySelector('.sg5-set-in');
    if (!inner) return;
    var row = D.createElement('button');
    row.type = 'button';
    row.className = 'sg5-set-row';
    row.id = 'v243QcSetRow';
    row.innerHTML = '<svg class="sg5-set-ic"><use href="#i-settings"></use></svg>'
      + '<span class="sg5-set-row-t">빠른 설정 열기<span class="sg5-set-sub">글자 크기·다크·진동·모션·유리 농도를 한 화면에서 · 헤더 오른쪽 위에서 아래로 쓸어내려도 열립니다</span></span>'
      + '<span class="sg5-set-chev">›</span>';
    row.addEventListener('click', function () {
      if (typeof window.sg5CloseSettings === 'function') window.sg5CloseSettings();
      setTimeout(openQc, 180);
    });
    var title = inner.querySelector('.sg5-set-title');
    if (title && title.parentNode === inner) inner.insertBefore(row, title.nextSibling);
    else inner.insertBefore(row, inner.firstChild);
  }

  function hookSettings() {
    if (window.__sg5v243SetHook) return;
    window.__sg5v243SetHook = 1;
    var orig = window.sg5OpenSettings;
    if (typeof orig === 'function') {
      window.sg5OpenSettings = function () {
        try { qcSettingsRow(); } catch (e) {}
        return orig.apply(this, arguments);
      };
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     4. ④ 총회 참석 방법 고르기 — #sg5VoteRoute
     ═══════════════════════════════════════════════════════════════════════ */
  var VK = 'sg5_voteroute_v1';
  var VR = { q1: '', q2: '', q3: '', name: '', birth: '', dong: '', ho: '', pname: '', prel: '', pbirth: '', ptel: '', date: '' };
  var VQ = [
    { k: 'q1', t: '① 총회에 직접 나갈 수 있나요?', o: [['yes', '나갈 수 있어요'], ['no', '어려워요 (거리·건강·해외)'], ['dunno', '아직 모르겠어요']] },
    {
      k: 'q2', t: '② 이번 총회 안건은 무엇인가요?', o: [
        ['general', '일반 (예산·임원 등)'], ['biz', '사업시행·관리처분'], ['build', '시공자 선정·변경'], ['dunno', '모르겠어요']
      ]
    },
    { k: 'q3', t: '③ 이미 서면결의서를 냈나요?', o: [['yes', '냈어요'], ['no', '안 냈어요'], ['dunno', '모르겠어요']] }
  ];

  var ROUTES = {
    direct: {
      t: '직접 참석', badge: '가장 안전', num: '①',
      lead: '직접 나가면 표결에 참여하고, 서면으로 낸 의견이 있어도 직접 출석으로 계산됩니다(시공자 선정 총회는 제외).',
      alert: '',
      prep: ['신분증 (본인 확인)', '소집 공고문 · 안건 설명서', '서면결의서를 냈다면 철회서 접수증'],
      acts: [['sg5PrintForms', '서면결의서 양식 보기', 'i-doc'], ['#v243Proxy', '위임장 인쇄', 'i-print']]
    },
    withdraw: {
      t: '철회 후 직접 참석', badge: '시공자 선정 총회', num: '②',
      lead: '서면결의서만 내면 이 총회에서 직접 출석자로 인정되지 않습니다. 총회 전까지 철회서를 내고, 당일 직접 나가야 합니다.',
      alert: '시공자 선정·변경 총회는 과반수 직접 출석이 필요하고, 서면결의서만 낸 조합원은 직접 출석으로 보지 않습니다.',
      prep: ['철회 의사를 적은 서면 (조합 접수)', '접수증 또는 처리 결과 문자', '신분증 (당일 본인 확인)'],
      acts: [['v4meeting', '철회 3단계 다시 보기', 'i-scroll'], ['sg5PrintForms', '서면결의서 양식', 'i-doc'], ['#v243Proxy', '위임장 인쇄', 'i-print']]
    },
    written: {
      t: '서면결의', badge: '출석으로 계산', num: '③',
      lead: '총회에 나가지 않고 서면으로 의결권을 행사합니다. 서면을 내면 출석으로 계산됩니다.',
      alert: '시공자 선정·변경 총회에서는 서면결의서가 직접 출석으로 인정되지 않습니다. 일반·사업시행·관리처분 안건에 쓰는 방법입니다.',
      prep: ['서면결의서 (조합이 공고한 양식)', '신분증 사본', '안건별 찬성·반대·기권 표시'],
      acts: [['sg5PrintForms', '서면결의서 인쇄 · PDF', 'i-print'], ['#v243Proxy', '위임장 인쇄', 'i-print']]
    },
    proxy: {
      t: '위임 (대리 참석)', badge: '가족만 가능', num: '④',
      lead: '직접 나가기 어렵다면 배우자·직계존비속·형제자매 등 법이 정한 대리인에게 위임할 수 있습니다.',
      alert: '대리 참석이 모든 안건에 되는 것은 아닙니다. 조합 정관과 소집 공고문에서 위임 가능 여부를 먼저 확인해 주세요.',
      prep: ['위임장 (아래에서 인쇄)', '위임인 · 대리인 신분증', '가족관계증명서 (관계 확인)', '조합 정관 확인'],
      acts: [['#v243Proxy', '위임장 작성 · 인쇄', 'i-print']]
    },
    buildwarn: {
      t: '직접 참석이 원칙', badge: '서면 불인정', num: '⑤',
      lead: '시공자 선정·변경 총회는 서면결의서만으로 직접 출석으로 인정되지 않습니다. 직접 나가는 것이 원칙입니다.',
      alert: '직접 참석이 어렵다면 배우자·직계존비속·형제자매 등 법정 대리인에게 위임하는 방법을 조합에 먼저 확인하세요.',
      prep: ['신분증', '소집 공고문 · 안건 설명서', '(위임 시) 위임장 · 가족관계증명서'],
      acts: [['#v243Proxy', '위임장 작성 · 인쇄', 'i-print'], ['v4meeting', '철회 3단계 보기', 'i-scroll']]
    }
  };

  function vRouteKey() {
    if (!VR.q1 || !VR.q2) return '';
    var build = VR.q2 === 'build';
    if (VR.q1 === 'yes') {
      if (build && VR.q3 === 'yes') return 'withdraw';
      return 'direct';
    }
    if (VR.q1 === 'dunno') return build ? 'buildwarn' : 'direct';
    /* 직접 나가기 어려움 */
    if (build) return 'proxy';
    return 'written';
  }

  function vPaint() {
    var host = $('v243Route');
    if (!host) return;
    var k = vRouteKey();
    if (!k) {
      host.innerHTML = '<div class="v243-route-h"><i>?</i><b>세 문항을 골라 주세요</b></div>'
        + '<p>내 상황에 맞는 참석 방법과 준비물을 알려 드립니다. 위임장도 바로 인쇄할 수 있습니다.</p>';
      var pr = $('v243Proxy');
      if (pr) pr.hidden = true;
      return;
    }
    var r = ROUTES[k];
    var acts = (r.acts || []).map(function (a) {
      return '<button type="button" class="v243-btn is-sm" data-vact="' + a[0] + '">' + ico(a[2], 13) + esc(a[1]) + '</button>';
    }).join('');
    host.innerHTML =
      '<div class="v243-route-h"><i>' + esc(r.num) + '</i><b>' + esc(r.t) + '</b><span>' + esc(r.badge) + '</span></div>'
      + '<p>' + esc(r.lead) + '</p>'
      + (r.alert ? '<p class="is-alert">' + esc(r.alert) + '</p>' : '')
      + '<ul class="v243-prep">' + r.prep.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>'
      + (acts ? '<div class="v243-row">' + acts + '</div>' : '')
      + '<p class="v243-fixed">※ <b>조합 정관·공식 양식 확인 필요</b> — 정관과 소집 공고문이 이 안내보다 우선합니다.</p>';

    var pr = $('v243Proxy');
    if (pr) pr.hidden = !(k === 'proxy' || k === 'buildwarn');

    /* 문항 버튼 상태 */
    VQ.forEach(function (q) {
      $$('[data-vq="' + q.k + '"]', $('sg5VoteRoute') || D).forEach(function (b) {
        var on = b.getAttribute('data-vv') === VR[q.k];
        b.classList.toggle('is-on', !!on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    });
  }

  function vSave() { LSset(VK, JSON.stringify(VR)); }
  function vLoad() {
    try {
      var d = JSON.parse(LSget(VK, 'null'));
      if (d && typeof d === 'object') {
        ['q1', 'q2', 'q3', 'name', 'birth', 'dong', 'ho', 'pname', 'prel', 'pbirth', 'ptel', 'date'].forEach(function (k) {
          if (typeof d[k] === 'string') VR[k] = d[k].slice(0, 40);
        });
      }
    } catch (e) {}
    if (!VR.date) VR.date = ymd(new Date());
  }

  function proxyHtml() {
    var who = esc(VR.name || '');
    var rel = esc(VR.prel || '');
    return '<div class="v243-paper" id="v243Paper">'
      + '<div class="v243-paper-t">위 임 장</div>'
      + '<p class="v243-paper-st">서금사재정비촉진5구역 주택재개발정비사업조합</p>'
      + '<div class="v243-paper-hr"></div>'
      + '<dl>'
      + '<dt>위임인</dt><dd>' + who + '</dd>'
      + '<dt>동 · 호수</dt><dd>' + esc(VR.dong ? '동 ' + VR.dong : '') + ' ' + esc(VR.ho ? VR.ho + '호' : '') + '</dd>'
      + '<dt>생년월일</dt><dd>' + esc(VR.birth) + '</dd>'
      + '<dt>대리인</dt><dd>' + esc(VR.pname) + '</dd>'
      + '<dt>관계</dt><dd>' + rel + '</dd>'
      + '<dt>대리인 연락처</dt><dd>' + esc(VR.ptel) + '</dd>'
      + '</dl>'
      + '<p><b>위임 사항</b> — 위 위임인은 대리인에게 ' + esc(VR.date) + ' 개최되는 조합 총회에 참석하여 의결권을 행사하는 일체의 행위를 위임합니다.</p>'
      + '<p class="v243-paper-note">※ 대리인은 배우자·직계존비속·형제자매 등 법령과 조합 정관이 정한 범위로 제한됩니다.</p>'
      + '<div class="v243-paper-sign">' + esc(VR.date) + '<br><br>위임인 &nbsp; ' + esc(VR.name) + ' &nbsp;&nbsp; (서명 또는 인)</div>'
      + '<p class="v243-paper-to">서금사재정비촉진5구역 주택재개발정비사업조합 귀중</p>'
      + '<p class="v243-paper-note" style="text-align:center;margin-top:8px">서금사5구역 조합원 정보소통공간에서 만든 서식 · 조합 정관·공식 양식 확인 필요</p>'
      + '</div>';
  }

  function vPaperPaint() {
    var host = $('v243PaperHost');
    if (host) host.innerHTML = proxyHtml();
  }

  function proxyPrint() {
    var old = $('v243PrintRoot');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var root = D.createElement('div');
    root.id = 'v243PrintRoot';
    root.innerHTML = '<style>'
      + '@page{size:A4;margin:20mm 18mm}'
      + '#v243PrintRoot{font-family:"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif;color:#111827;font-size:11.5px;line-height:1.7;word-break:keep-all}'
      + '#v243PrintRoot .v243-paper-t{text-align:center;font-size:21px;font-weight:900;letter-spacing:.26em;padding-left:.26em;margin:0 0 4px}'
      + '#v243PrintRoot .v243-paper-st{text-align:center;font-size:11px;color:#4B5563;margin:0 0 14px}'
      + '#v243PrintRoot .v243-paper-hr{height:1.6px;background:#111827;margin:0 0 14px}'
      + '#v243PrintRoot dl{display:grid;grid-template-columns:86px 1fr;gap:6px 10px;font-size:11.5px;margin:0 0 16px}'
      + '#v243PrintRoot dt{color:#4B5563;font-weight:800}'
      + '#v243PrintRoot dd{margin:0;font-weight:800;border-bottom:1px solid #D1D5DB;padding:0 3px 2px;min-height:1.1em}'
      + '#v243PrintRoot p{font-size:11.5px;line-height:1.95;margin:0 0 12px}'
      + '#v243PrintRoot .v243-paper-note{font-size:10px;color:#6B7280}'
      + '#v243PrintRoot .v243-paper-sign{margin-top:36px;text-align:center;font-size:12px;line-height:2.1}'
      + '#v243PrintRoot .v243-paper-to{margin-top:24px;text-align:center;font-size:12.5px;font-weight:900}'
      + '</style>'
      + proxyHtml();
    D.body.appendChild(root);
    var after = function () {
      if (root.parentNode) root.parentNode.removeChild(root);
      window.removeEventListener('afterprint', after);
    };
    window.addEventListener('afterprint', after);
    try { window.print(); } catch (e) { after(); }
    setTimeout(after, 2400);
  }

  function voteSection() {
    if ($('sg5VoteRoute')) return $('sg5VoteRoute');
    var sec = D.createElement('section');
    sec.className = 'section v243-zsec';
    sec.id = 'sg5VoteRoute';
    sec.setAttribute('data-group', 'comm');
    sec.setAttribute('data-sg5-numskip', '1');
    sec.setAttribute('aria-labelledby', 'v243VrT');
    sec.style.scrollMarginTop = '84px';

    var qs = VQ.map(function (q) {
      return '<div class="v243-vr-q"><b>' + esc(q.t) + '</b><div class="v243-vr-o" role="group" aria-label="' + esc(q.t) + '">'
        + q.o.map(function (o) {
          return '<button type="button" data-vq="' + q.k + '" data-vv="' + o[0] + '" aria-pressed="false">' + esc(o[1]) + '</button>';
        }).join('')
        + '</div></div>';
    }).join('');

    sec.innerHTML =
      '<span class="section-kicker">' + ico('i-vote', 14) + '총회 · 내 참석 방법</span>'
      + '<h2 id="v243VrT">직접? 서면? 위임? 세 문항이면 정해집니다</h2>'
      + '<p class="section-desc">내 상황에 맞는 <b>참석 경로</b>와 <b>준비물</b>을 알려 드립니다. 시공자 선정 총회는 서면결의서가 직접 출석으로 인정되지 않는 점이 가장 큰 함정입니다.</p>'

      + '<div class="v243-card">'
      + '  <h3>' + ico('i-check-circle', 15) + '내 상황 고르기</h3>'
      + qs
      + '</div>'

      + '<div class="v243-card">'
      + '  <div class="v243-route" id="v243Route" role="status" aria-live="polite"></div>'
      + '</div>'

      + '<div class="v243-card" id="v243Proxy" hidden>'
      + '  <h3>' + ico('i-print', 15) + '위임장 만들기 · 인쇄</h3>'
      + '  <p class="v243-cap">이름과 관계만 넣으면 A4 위임장이 됩니다. 인쇄 대화상자에서 <b>PDF로 저장</b>을 고르면 파일로도 남습니다.</p>'
      + '  <div class="v243-min">'
      + '    <div><label for="v243VrName">위임인 이름</label><div class="v243-in"><input id="v243VrName" type="text" autocomplete="off" maxlength="20" placeholder="예) 홍길동" /></div></div>'
      + '    <div><label for="v243VrBirth">생년월일</label><div class="v243-in"><input id="v243VrBirth" type="text" inputmode="numeric" autocomplete="off" maxlength="10" placeholder="1952-03-01" /></div></div>'
      + '  </div>'
      + '  <div class="v243-min">'
      + '    <div><label for="v243VrDong">동</label><div class="v243-in"><input id="v243VrDong" type="text" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="101" /></div></div>'
      + '    <div><label for="v243VrHo">호수</label><div class="v243-in"><input id="v243VrHo" type="text" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="1203" /></div></div>'
      + '  </div>'
      + '  <div class="v243-min">'
      + '    <div><label for="v243VrPname">대리인 이름</label><div class="v243-in"><input id="v243VrPname" type="text" autocomplete="off" maxlength="20" placeholder="예) 홍아들" /></div></div>'
      + '    <div><label for="v243VrPrel">관계</label><div class="v243-in"><input id="v243VrPrel" type="text" autocomplete="off" maxlength="12" placeholder="예) 아들" /></div></div>'
      + '  </div>'
      + '  <div class="v243-min">'
      + '    <div><label for="v243VrPtel">대리인 연락처</label><div class="v243-in"><input id="v243VrPtel" type="tel" inputmode="tel" autocomplete="off" maxlength="16" placeholder="010-0000-0000" /></div></div>'
      + '    <div><label for="v243VrDate">작성일</label><div class="v243-in"><input id="v243VrDate" type="date" /></div></div>'
      + '  </div>'
      + '  <div id="v243PaperHost"></div>'
      + '  <div class="v243-row">'
      + '    <button type="button" class="v243-btn is-main" id="v243ProxyPrint">' + ico('i-print', 14) + '위임장 인쇄 · PDF 저장</button>'
      + '  </div>'
      + '  <p class="v243-fixed">※ <b>조합 정관·공식 양식 확인 필요</b> — 대리인 범위는 배우자·직계존비속·형제자매 등 법정 가족으로 제한됩니다.</p>'
      + '  <p class="v243-hint">· 입력한 이름·동·호수·연락처는 <b>이 기기에만</b> 저장되고 서버로 보내지 않습니다.<br>· 공용 기기에서는 인쇄 후 <b>입력 지우기</b>로 남기지 마세요.</p>'
      + '  <div class="v243-row"><button type="button" class="v243-btn is-sm" id="v243ProxyClear">입력 지우기</button></div>'
      + '</div>';
    return sec;
  }

  var VF = [['v243VrName', 'name'], ['v243VrBirth', 'birth'], ['v243VrDong', 'dong'], ['v243VrHo', 'ho'],
            ['v243VrPname', 'pname'], ['v243VrPrel', 'prel'], ['v243VrPtel', 'ptel'], ['v243VrDate', 'date']];

  function voteMount() {
    var sec = voteSection();
    if (!sec.parentNode) {
      var anchor = $('v4meeting');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor);
      else {
        var pane = $('pane-docs') || $('pane-home');
        if (!pane) return;
        pane.appendChild(sec);
      }
    }
    if (!sec.__wired) {
      sec.__wired = 1;
      sec.addEventListener('click', function (e) {
        var q = e.target.closest ? e.target.closest('[data-vq]') : null;
        if (q) {
          var k = q.getAttribute('data-vq'), v = q.getAttribute('data-vv');
          VR[k] = VR[k] === v ? '' : v;
          vSave(); vPaint(); buzz(10);
          return;
        }
        var a = e.target.closest ? e.target.closest('[data-vact]') : null;
        if (a) {
          var to = a.getAttribute('data-vact');
          if (to === '#v243Proxy') {
            var pr = $('v243Proxy');
            if (pr) { pr.hidden = false; try { pr.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (er) {} }
          } else jump(to);
          return;
        }
        if (e.target.closest('#v243ProxyPrint')) { proxyPrint(); buzz(12); return; }
        if (e.target.closest('#v243ProxyClear')) {
          VR.name = VR.birth = VR.dong = VR.ho = VR.pname = VR.prel = VR.ptel = '';
          VR.date = ymd(new Date());
          vSave(); vFieldsFill(); vPaperPaint();
          toast('이 기기에 저장된 위임인 정보를 지웠습니다.');
          return;
        }
      });

      VF.forEach(function (p) {
        var el = $(p[0]);
        if (!el) return;
        el.addEventListener('input', function () {
          VR[p[1]] = el.value.slice(0, 40);
          vSave(); vPaperPaint();
        });
      });
    }
    vFieldsFill();
    vPaperPaint();
    vPaint();
  }

  function vFieldsFill() {
    VF.forEach(function (p) {
      var el = $(p[0]);
      if (el && el.value !== (VR[p[1]] || '')) el.value = VR[p[1]] || '';
    });
  }

  function voteLinks() {
    if ($('v243RightsLink')) return;
    var rights = $('rights');
    if (!rights) return;
    var warn = rights.querySelector('.v2-warn');
    if (!warn || !warn.parentNode) return;
    var b = D.createElement('button');
    b.type = 'button';
    b.id = 'v243RightsLink';
    b.className = 'v243-btn is-sm';
    b.style.marginTop = '9px';
    b.innerHTML = ico('i-vote', 13) + '내 참석 방법 찾기 — 직접·서면·위임 ›';
    b.addEventListener('click', function () { jump('sg5VoteRoute'); });
    warn.parentNode.insertBefore(b, warn.nextSibling);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     5. ⑨ 꾹 눌러 크게 보기
     ═══════════════════════════════════════════════════════════════════════ */
  /* 길게 누르기를 알아보는 영역 */
  var ZROOTS = ['calc', 'fundPlan', 'sg5NoticeVerify', 'sg5BusanSupport', 'sg5QuorumCalc', 'moveLoanCalc', 'sg5VoteRoute', 'sg5MailCheck'];
  /* "가" 버튼을 붙이는 곳 — 접이식(#sg5MailCheck)은 카드 안이라 붙이지 않는다 */
  var ZBTN = ['calc', 'fundPlan', 'sg5NoticeVerify', 'sg5BusanSupport', 'sg5QuorumCalc', 'sg5VoteRoute'];
  var ZSEL = '.v2-table,.sim-out-row,' + ZROOTS.map(function (id) { return '#' + id; }).join(',');
  var ZTAP = false;
  var Z = { timer: 0, el: null, sx: 0, sy: 0, on: false, sup: 0 };

  function zRoot(node) {
    var el = node;
    while (el && el !== D.body) {
      if (el.nodeType === 1 && el.matches && el.matches(ZSEL)) return el;
      el = el.parentElement;
    }
    return null;
  }
  function zOk(el) {
    if (!el || el.nodeType !== 1) return false;
    if (/^(INPUT|SELECT|TEXTAREA|BUTTON|A|SVG|USE|IMG|SCRIPT|STYLE|SUMMARY|LABEL)$/.test(el.tagName)) return false;
    if (el.closest && el.closest('input,select,textarea,a,button,label')) return false;
    var t = (el.textContent || '').trim();
    if (!t) return false;
    /* 표 셀은 긴 문장도 그 자리에서 크게 — 숫자가 없어도 표는 읽기 어렵다 */
    if (el.tagName === 'TD' || el.tagName === 'TH') return t.length <= 140;
    if (t.length > 36) return false;
    if (!/[0-9]/.test(t)) return false;
    return el.children.length === 0;
  }
  function zFind(node) {
    var root = zRoot(node);
    if (!root) return null;
    var cur = node;
    while (cur && cur !== root.parentElement) {
      if (zOk(cur)) return { el: cur, root: root };
      cur = cur.parentElement;
    }
    return null;
  }
  function zLabel(el, root) {
    if (el.closest) {
      var tr = el.closest('tr');
      if (tr) {
        var c = tr.querySelector('th,td');
        if (c && c !== el) {
          var ct = (c.textContent || '').trim().slice(0, 22);
          if (ct) return ct;
        }
      }
      var row = el.closest('.sim-out-row,.v242-out>div,.v242-eq>div,.v242-q-grid>div,.v242-zones>div,.v243-ex>div,.v243-mres');
      if (row) {
        var s = row.querySelector('span,em,label');
        if (s && s !== el) {
          var st = (s.textContent || '').trim().slice(0, 24);
          if (st) return st;
        }
      }
    }
    var prev = el.previousElementSibling;
    if (prev) {
      var pt = (prev.textContent || '').trim().replace(/\s+/g, ' ');
      var letters = pt.replace(/[0-9.,%원만억천\s()]/g, '');
      if (pt && pt.length <= 26 && letters.length >= 2 && !/[0-9]{3,}/.test(letters)) return pt.slice(0, 26);
    }
    var par = el.parentElement;
    if (par && par !== root) {
      var lab = par.querySelector('span,em,small');
      if (lab && lab !== el) {
        var lt = (lab.textContent || '').trim().slice(0, 24);
        if (lt) return lt;
      }
    }
    return '';
  }

  function zPopBuild() {
    var p = $('sg5ZoomPop');
    if (p) return p;
    p = D.createElement('div');
    p.id = 'sg5ZoomPop';
    p.setAttribute('aria-hidden', 'true');
    p.innerHTML = '<div class="v243-zpop-bd" data-zclose="1"></div>'
      + '<div class="v243-zpop-card" role="dialog" aria-label="크게 보기">'
      + '<span class="v243-zpop-lbl" id="sg5ZoomLbl"></span>'
      + '<b class="v243-zpop-v" id="sg5ZoomVal"></b>'
      + '<span class="v243-zpop-h">바깥을 누르면 닫힙니다</span>'
      + '</div>';
    D.body.appendChild(p);
    p.addEventListener('click', function (e) {
      if (e.target.closest('[data-zclose]')) closeZoom();
    });
    return p;
  }

  function openZoom(el, x, y) {
    if (!el) return;
    var p = zPopBuild();
    var card = p.querySelector('.v243-zpop-card');
    var lbl = $('sg5ZoomLbl'), val = $('sg5ZoomVal');
    var big = D.documentElement.getAttribute('data-bighand') === '1';
    var mult = big ? 1.25 : 1.6;

    var cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
    var basePx = cs ? parseFloat(cs.fontSize) || 13 : 13;
    var px = clamp(basePx * mult, 12, big ? 34 : 44);

    var txt = (el.textContent || '').trim().replace(/\s+/g, ' ');
    var lab = zLabel(el, zRoot(el));
    if (lbl) { lbl.textContent = lab; lbl.hidden = false; } else { lbl.textContent = ''; lbl.hidden = true; }
    val.textContent = txt;
    val.style.fontSize = px.toFixed(1) + 'px';

    p.classList.add('is-open');
    p.setAttribute('aria-hidden', 'false');
    /* 위치 — 화면 안쪽으로 보정 */
    card.style.left = '0px'; card.style.top = '0px';
    var vw = window.innerWidth || 390, vh = window.innerHeight || 800;
    var cw = card.offsetWidth, ch = card.offsetHeight;
    var r = el.getBoundingClientRect ? el.getBoundingClientRect() : { left: vw / 2, top: vh / 2, width: 0, height: 0 };
    var cx = r.left + r.width / 2;
    var left = clamp(cx - cw / 2, 12, Math.max(12, vw - cw - 12));
    var top;
    if (r.top > ch + 26) top = r.top - ch - 14;
    else top = Math.min(r.bottom + 14, vh - ch - 14);
    top = clamp(top, 12 + (D.documentElement.getAttribute('data-bighand') === '1' ? 10 : 0), Math.max(12, vh - ch - 12));
    card.style.left = left + 'px';
    card.style.top = top + 'px';

    Z.on = true;
    Z.sup = Date.now();
    if (reduceMotion()) p.classList.add('is-in');
    else requestAnimationFrame(function () { requestAnimationFrame(function () { p.classList.add('is-in'); }); });
  }

  function closeZoom() {
    var p = $('sg5ZoomPop');
    Z.on = false;
    if (!p) return;
    p.classList.remove('is-in');
    var done = function () { if (!Z.on) { p.classList.remove('is-open'); p.setAttribute('aria-hidden', 'true'); } };
    if (reduceMotion()) done();
    else setTimeout(done, 200);
  }

  function zBind() {
    if (window.__sg5v243Z) return;
    window.__sg5v243Z = 1;

    D.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (Z.on) { closeZoom(); return; }
      var hit = zFind(e.target);
      if (!hit) return;
      Z.el = hit.el; Z.sx = e.clientX; Z.sy = e.clientY;
      clearTimeout(Z.timer);
      try { hit.el.classList.add('v243-nosel'); } catch (er) {}
      Z.timer = setTimeout(function () {
        var el = Z.el;
        if (!el) return;
        openZoom(el, Z.sx, Z.sy);
        buzz(18);
      }, 450);
    }, true);

    function cancel() {
      clearTimeout(Z.timer);
      if (Z.el) { try { Z.el.classList.remove('v243-nosel'); } catch (er) {} }
      Z.el = null;
    }
    D.addEventListener('pointermove', function (e) {
      if (!Z.el) return;
      if (Math.abs(e.clientX - Z.sx) > 10 || Math.abs(e.clientY - Z.sy) > 10) cancel();
    }, { passive: true, capture: true });
    D.addEventListener('pointerup', function () { cancel(); }, { passive: true, capture: true });
    D.addEventListener('pointercancel', function () { cancel(); }, { passive: true, capture: true });

    /* 길게 누르면 브라우저 텍스트 선택 · 컨텍스트 메뉴가 뜨지 않게 */
    D.addEventListener('contextmenu', function (e) {
      if (zRoot(e.target)) {
        e.preventDefault();
        return;
      }
    }, true);

    /* 긴 누르기 뒤 따라오는 click 이 버튼을 누르거나 팝업을 닫지 않게 */
    D.addEventListener('click', function (e) {
      if (Date.now() - Z.sup < 900) {
        e.preventDefault(); e.stopPropagation();
        return;
      }
      if (!ZTAP) return;
      if (e.target.closest && e.target.closest('input,select,textarea,a,button')) return;
      var hit = zFind(e.target);
      if (!hit) return;
      e.preventDefault(); e.stopPropagation();
      openZoom(hit.el, e.clientX, e.clientY);
    }, true);

    D.addEventListener('scroll', function () { if (Z.on) closeZoom(); }, { passive: true, capture: true });
    window.addEventListener('resize', function () { if (Z.on) closeZoom(); });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && Z.on) closeZoom(); });
  }

  function zBtn() {
    var b = D.createElement('button');
    b.type = 'button';
    b.className = 'v243-zbtn';
    b.setAttribute('data-zbtn', '1');
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', '숫자를 눌러 크게 보기 켜기');
    b.textContent = '가';
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      ZTAP = !ZTAP;
      $$('[data-zbtn]').forEach(function (x) {
        x.classList.toggle('is-on', ZTAP);
        x.setAttribute('aria-pressed', ZTAP ? 'true' : 'false');
        x.setAttribute('aria-label', ZTAP ? '숫자를 눌러 크게 보기 끄기' : '숫자를 눌러 크게 보기 켜기');
      });
      toast(ZTAP ? '숫자를 누르면 크게 보입니다. 다시 “가”를 누르면 꺼집니다.' : '크게 보기를 껐습니다. 숫자를 길게 누르면 언제든 크게 볼 수 있습니다.');
      buzz(12);
    });
    return b;
  }

  function zMount() {
    /* 표 — 우상단에 작은 "가" 한 개 */
    $$('.v2-table-wrap').forEach(function (w) {
      if (!w || w.__z) return;
      w.__z = 1;
      var tools = D.createElement('div');
      tools.className = 'v243-ztools';
      tools.innerHTML = '<span>숫자 꾹 누르면 크게</span>';
      tools.appendChild(zBtn());
      w.parentNode.insertBefore(tools, w);
    });
    /* 주요 섹션 — 우상단 */
    ZBTN.forEach(function (id) {
      var s = $(id);
      if (!s || s.__z) return;
      s.__z = 1;
      if (!s.classList.contains('v243-zsec')) s.classList.add('v243-zsec');
      s.appendChild(zBtn());
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     6. 조립 · 부팅
     ═══════════════════════════════════════════════════════════════════════ */
  function safe(name, fn) {
    try { fn(); } catch (e) { if (window.console && console.warn) console.warn('[v243] ' + name, e && e.message); }
  }

  function buildAll() {
    safe('mail', mailMount);
    safe('dday', ddayReminderBtn);
    safe('m4y', m4Card);
    safe('m4paint', function () { if ($('sg5MoveMoney4Y')) m4Paint(); });
    safe('qc', function () { qcBuild(); qcSettingsRow(); });
    safe('vote', voteMount);
    safe('votelink', voteLinks);
    safe('zbtn', zMount);
  }

  function boot() {
    safe('css', injectCss);
    safe('mload', mLoad);
    safe('vload', vLoad);
    buildAll();
    safe('sethook', hookSettings);
    safe('header', qcHeaderGesture);
    safe('zbind', zBind);
    safe('qcpaint', qcPaint);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 320); });
  else setTimeout(boot, 320);
  [950, 1900, 3400, 5400, 8200, 12000].forEach(function (ms) { setTimeout(function () { safe('relax', buildAll); }, ms); });

  window.SG5V243 = {
    version: V,
    mail: { paint: mPaint, state: function () { return M; } },
    move: { paint: m4Paint, loan: function () { return M4; } },
    qc: { open: openQc, close: closeQc, paint: qcPaint, isOpen: function () { return QCOPEN; } },
    vote: { paint: vPaint, route: vRouteKey, state: function () { return VR; }, print: proxyPrint },
    zoom: { open: openZoom, close: closeZoom, tap: function (on) { ZTAP = !!on; }, isOpen: function () { return Z.on; } },
    addReminder: addDdayReminder
  };
})();
