/* ═══════════════════════════════════════════════════════════════════════════
   v185 · 고도화 3·4·5번 (정보공개 · 큰손 모드 · 인포그래픽)
   ───────────────────────────────────────────────────────────────────────────
   묶음 2 투명 조합   : 정보공개 20항목 현황판 · 열람·복사 청구 문구 · 총회 안건 해설
   묶음 3 처음·어르신 : 3문항 온보딩 → 내 카드 3개 · 큰손 모드 · 본문 용어 탭 풀이
   묶음 4 숫자를 그림 : 인포그래픽 3종(포지션·워터폴·민감도) · 리퀴드 글래스 2.0
   (2.5D 동 배치도는 확정 배치도·동별 층수 자료가 없어 만들지 않았습니다 — 차기 과제)
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v185) return;
  window.__sg5v185 = 1;

  var SB_URL = 'https://wfpzgrcoutqtcrglxxfx.supabase.co';

  function $(id) { return document.getElementById(id); }
  function qs(s, r) { try { return (r || document).querySelector(s); } catch (e) { return null; } }
  function qsa(s, r) { try { return Array.prototype.slice.call((r || document).querySelectorAll(s)); } catch (e) { return []; } }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function num(n) { return Number(n || 0).toLocaleString('ko-KR'); }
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
  function LSget(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function LSjson(k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function LSset(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function LSdel(k) { try { localStorage.removeItem(k); return true; } catch (e) { return false; } }

  var K = {
    onb: 'sg5_onb_v1',
    bh: 'sg5_bighand_v1',
    disc: 'sg5_disc_v1',
    req: 'sg5_req_v1',
    terms: 'sg5_terms_v1'
  };

  function kstNow() {
    var d = new Date();
    return new Date(d.getTime() + (d.getTimezoneOffset() * 60000) + (9 * 3600000));
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { d = d || kstNow(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function daysTo(dateStr) {
    try {
      var p = String(dateStr).split('-');
      var t = Date.UTC(+p[0], +p[1] - 1, +p[2]);
      var n = kstNow();
      return Math.round((t - Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())) / 86400000);
    } catch (e) { return 0; }
  }
  function jump(id) {
    try {
      if (typeof window.sg5JumpTo === 'function') return window.sg5JumpTo(id);
      if (typeof window.rvGoSection === 'function') return window.rvGoSection(id);
    } catch (e) {}
    var el = $(id);
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return false;
  }

  /* ═══════════════ CSS ═══════════════ */
  var CSS = [
    /* 공통 */
    '.v185{--v5-bg:#ffffff;--v5-soft:#f6f9fd;--v5-ink:#0f172a;--v5-sub:#54657c;--v5-line:rgba(15,23,42,.1);--v5-brand:#1688F0;--v5-green:#1f9d55;--v5-amber:#b45309;--v5-red:#c0392b;}',
    'html[data-theme="dark"] .v185{--v5-bg:#111c2e;--v5-soft:#16233a;--v5-ink:#e8f1fb;--v5-sub:#9db4cf;--v5-line:rgba(148,163,184,.22);--v5-brand:#5fb0ff;--v5-green:#57d68a;--v5-amber:#fcd34d;--v5-red:#ffb4a8;}',
    '.v185 h2,.v185 h3{margin:0;letter-spacing:-.025em;line-height:1.35;color:inherit}',
    '.v185-sub{margin:6px 0 10px;font-size:.76rem;line-height:1.62;color:var(--v5-sub);word-break:keep-all}',
    '.v185-card{background:var(--v5-bg);border:1px solid var(--v5-line);border-radius:16px;padding:14px 13px;margin-bottom:12px;box-shadow:0 3px 14px -10px rgba(15,42,74,.45)}',
    '.v185-card h3{font-size:.9rem;font-weight:800;margin:0 0 9px;display:flex;align-items:center;gap:6px}',
    '.v185-card h3 .ic{color:var(--v5-brand)}',
    '.v185-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:38px;padding:0 13px;border-radius:11px;border:1px solid var(--v5-line);background:var(--v5-soft);color:var(--v5-ink);font-family:inherit;font-size:.76rem;font-weight:800;letter-spacing:-.02em;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.v185-btn.pri{background:var(--v5-brand);border-color:var(--v5-brand);color:#fff}',
    '.v185-btn.ghost{background:transparent}',
    '.v185-btn.sm{min-height:32px;padding:0 10px;font-size:.7rem;border-radius:9px}',
    '.v185-btn.wide{width:100%}',
    '.v185-chip{display:inline-flex;align-items:center;gap:3px;padding:2px 8px;border-radius:999px;background:rgba(22,136,240,.1);color:#1266c4;font-size:.64rem;font-weight:800;white-space:nowrap;vertical-align:middle}',
    '.v185-chip.ok{background:rgba(31,157,85,.14);color:#14733f}',
    '.v185-chip.need{background:rgba(245,158,11,.16);color:#a16207}',
    '.v185-chip.none{background:rgba(148,163,184,.2);color:#5b6b80}',
    '.v185-chip.mute{background:rgba(148,163,184,.14);color:#64748b}',
    'html[data-theme="dark"] .v185-chip{background:rgba(95,176,255,.16);color:#9fd0ff}',
    'html[data-theme="dark"] .v185-chip.ok{background:rgba(87,214,138,.18);color:#8ff0b6}',
    'html[data-theme="dark"] .v185-chip.need{background:rgba(245,158,11,.2);color:#fcd34d}',
    'html[data-theme="dark"] .v185-chip.none,html[data-theme="dark"] .v185-chip.mute{background:rgba(148,163,184,.18);color:#c4d4e6}',
    '.v185-badge{display:inline-flex;align-items:center;gap:4px;margin:0 0 8px;padding:4px 9px;border-radius:8px;background:rgba(180,83,9,.1);color:#8a5a00;font-size:.66rem;font-weight:800;line-height:1.4}',
    'html[data-theme="dark"] .v185-badge{background:rgba(252,211,77,.16);color:#fcd34d}',

    /* 정보공개 표 */
    'html:root[data-theme] .v185 .section-desc.ios-desc{display:block!important;-webkit-line-clamp:unset!important;overflow:visible!important;max-height:none!important;height:auto!important}',
    'html:root[data-theme] .v185 .ios-desc-more{display:none!important}',
    '.v185-dt{width:100%;border-collapse:collapse;font-size:.71rem;table-layout:fixed}',
    '.v185-dt th,.v185-dt td{padding:8px 5px;border-bottom:1px solid var(--v5-line);text-align:left;vertical-align:top;word-break:keep-all}',
    '.v185-dt th{font-size:.64rem;color:var(--v5-sub);font-weight:800;background:var(--v5-soft)}',
    '.v185-dt th:first-child,.v185-dt td:first-child{text-align:center;color:var(--v5-sub);font-weight:800;padding-left:2px;padding-right:2px}',
    '.v185-dt td .v185-chip{margin-top:2px}',
    '.v185-dt-t{font-weight:800;font-size:.73rem;line-height:1.42}',
    '.v185-dt-n{margin-top:3px;font-size:.66rem;line-height:1.5;color:var(--v5-sub)}',
    '.v185-dt-a{margin-top:4px;display:flex;gap:5px;flex-wrap:wrap}',
    '.v185-lnk{border:0;background:transparent;padding:0;color:var(--v5-brand);font-family:inherit;font-size:.66rem;font-weight:800;cursor:pointer;text-decoration:underline}',
    '.v185-grp{display:flex;align-items:center;gap:6px;margin:14px 0 5px;font-size:.68rem;font-weight:900;color:var(--v5-sub)}',
    '.v185-grp::after{content:"";flex:1 1 auto;height:1px;background:var(--v5-line)}',
    '.v185-sum{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}',
    '.v185-q{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 0;border-bottom:1px dashed var(--v5-line)}',
    '.v185-q:last-child{border-bottom:0}',
    '.v185-q-l{font-size:.72rem;font-weight:800;line-height:1.45}',
    '.v185-q-l em{display:block;font-style:normal;font-size:.64rem;font-weight:700;color:var(--v5-sub)}',
    '.v185-q-b{display:flex;gap:4px;flex:0 0 auto}',
    /* v539 · 받음/못 받음 44px 터치 타깃(전에는 30px + ::after 가 아래 줄과 겹쳐 일부만 44px) */
    '.v185-q-b button{min-height:44px;min-width:44px;padding:0 10px;border-radius:8px;border:1px solid var(--v5-line);background:transparent;color:var(--v5-sub);font-family:inherit;font-size:.66rem;font-weight:800;cursor:pointer}',
    '.v185-q-b button.on{background:rgba(31,157,85,.14);border-color:rgba(31,157,85,.5);color:#14733f}',
    '.v185-q-b button.on.no{background:rgba(192,57,43,.12);border-color:rgba(192,57,43,.4);color:#a03024}',
    'html[data-theme="dark"] .v185-q-b button.on{color:#8ff0b6}',
    'html[data-theme="dark"] .v185-q-b button.on.no{color:#ffb4a8}',

    /* 청구 문구 */
    '.v185-pick{max-height:232px;overflow-y:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--v5-line);border-radius:12px;padding:4px 10px;margin-bottom:10px;background:var(--v5-soft)}',
    '.v185-pick label{display:flex;align-items:flex-start;gap:8px;padding:7px 0;border-bottom:1px dashed var(--v5-line);font-size:.72rem;line-height:1.45;font-weight:700;cursor:pointer}',
    '.v185-pick label:last-child{border-bottom:0}',
    '.v185-pick input{margin:2px 0 0;flex:0 0 auto;width:16px;height:16px;accent-color:#1688F0}',
    '.v185-field{display:flex;flex-direction:column;gap:5px;margin-bottom:9px}',
    '.v185-field label{font-size:.68rem;font-weight:800;color:var(--v5-sub)}',
    '.v185-field input,.v185-field textarea{width:100%;box-sizing:border-box;padding:10px 11px;border-radius:11px;border:1px solid var(--v5-line);background:var(--v5-bg);color:var(--v5-ink);font-family:inherit;font-size:.8rem;line-height:1.5}',
    '.v185-field textarea{min-height:64px;resize:vertical}',
    '.v185-doc{white-space:pre-wrap;word-break:keep-all;font-size:.74rem;line-height:1.75;padding:13px 12px;border-radius:12px;border:1px dashed var(--v5-line);background:var(--v5-soft);color:var(--v5-ink);max-height:340px;overflow:auto}',
    '.v185-msg{min-height:1em;margin-top:6px;font-size:.7rem;font-weight:700;color:var(--v5-sub)}',
    '.v185-msg.ok{color:#0f8a4a}',
    '.v185-msg.err{color:#c0392b}',
    'html[data-theme="dark"] .v185-msg.ok{color:#7ee2a8}',
    'html[data-theme="dark"] .v185-msg.err{color:#ffb4a8}',

    /* 총회 안건 해설 */
    '.v185-agenda{border:1px solid var(--v5-line);border-radius:15px;padding:12px 12px;margin-bottom:9px;background:var(--v5-bg)}',
    '.v185-agenda-h{display:flex;gap:7px;align-items:flex-start;font-size:.82rem;font-weight:900;line-height:1.4;letter-spacing:-.02em}',
    '.v185-agenda-h .n{flex:0 0 22px;width:22px;height:22px;border-radius:999px;background:var(--v5-brand);color:#fff;font-size:.68rem;display:grid;place-items:center;font-weight:900}',
    '.v185-agenda dl{margin:9px 0 0;display:flex;flex-direction:column;gap:7px}',
    '.v185-agenda dt{font-size:.64rem;font-weight:900;color:var(--v5-sub);letter-spacing:-.01em}',
    '.v185-agenda dd{margin:1px 0 0;font-size:.72rem;line-height:1.58;color:var(--v5-ink);word-break:keep-all}',
    '.v185-agenda .pro dt{color:#14733f}',
    '.v185-agenda .con dt{color:#a03024}',
    'html[data-theme="dark"] .v185-agenda .pro dt{color:#8ff0b6}',
    'html[data-theme="dark"] .v185-agenda .con dt{color:#ffb4a8}',

    /* 온보딩 */
    '.v185-onb{border:1px solid var(--v5-line);border-radius:18px;padding:15px 14px;background:var(--v5-bg);margin-bottom:13px;box-shadow:0 8px 22px -18px rgba(15,42,74,.7)}',
    '.v185-onb-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:9px}',
    '.v185-onb-top b{font-size:.86rem;font-weight:900;letter-spacing:-.03em}',
    '.v185-onb-step{font-size:.64rem;font-weight:800;color:var(--v5-sub)}',
    '.v185-dots{display:flex;gap:4px;margin:0 0 11px}',
    '.v185-dots i{display:block;height:4px;border-radius:999px;background:rgba(148,163,184,.35);flex:1 1 0}',
    '.v185-dots i.on{background:var(--v5-brand)}',
    '.v185-onb-q{font-size:.95rem;font-weight:900;letter-spacing:-.03em;line-height:1.4;margin:0 0 3px}',
    '.v185-onb-d{font-size:.72rem;color:var(--v5-sub);margin:0 0 11px;line-height:1.55}',
    '.v185-opts{display:grid;grid-template-columns:1fr 1fr;gap:7px}',
    '.v185-opt{min-height:52px;padding:9px 10px;border-radius:13px;border:1px solid var(--v5-line);background:var(--v5-soft);color:var(--v5-ink);font-family:inherit;font-size:.78rem;font-weight:800;line-height:1.3;text-align:left;cursor:pointer}',
    '.v185-opt.is-on{background:rgba(22,136,240,.12);border-color:var(--v5-brand);box-shadow:0 0 0 1.5px var(--v5-brand) inset}',
    '.v185-opt small{display:block;font-size:.62rem;font-weight:700;color:var(--v5-sub);margin-top:2px}',
    '.v185-onb-foot{display:flex;gap:6px;margin-top:11px;align-items:center}',
    '.v185-onb-foot .v185-btn{flex:1 1 auto}',
    '.v185-skip{border:0;background:transparent;color:var(--v5-sub);font-family:inherit;font-size:.68rem;font-weight:800;text-decoration:underline;padding:8px 4px;cursor:pointer}',

    /* v378 — 온보딩은 홈 흐름이 아니라 '처음 방문 1회' 바텀시트.
       홈 가운데 396px 를 차지해 재방문자 첫 화면을 밀어내던 카드를 여기로 옮겼다. */
    '.v185-onb-sheet{position:fixed;left:0;right:0;bottom:0;z-index:3470;margin:0;border:0;background:transparent;box-shadow:none;backdrop-filter:none;',
    '  padding:0 10px calc(var(--rv-tabbar-h,64px) + 20px + env(safe-area-inset-bottom,0px));pointer-events:none}',
    '.v185-onb-sheet[hidden]{display:none !important}',
    '.v185-onb-sheet::before{content:"";position:fixed;inset:0;z-index:-1;background:rgba(10,20,38,.16);pointer-events:none}',
    'html[data-theme="dark"] .v185-onb-sheet::before{background:rgba(2,7,18,.34)}',
    '.v185-onb-sheet .v185-onb{pointer-events:auto;margin:0 auto;max-width:520px;border-radius:20px;',
    '  box-shadow:0 26px 50px -24px rgba(9,23,48,.62),0 0 0 1px rgba(255,255,255,.04);',
    '  animation:sg5OnbUp .3s cubic-bezier(.22,.9,.28,1)}',
    '.v185-onb-sheet .v185-btn{min-height:44px}',
    '.v185-onb-sheet .v185-skip{min-height:44px;padding:10px 8px}',
    '.v185-onb-hr{display:inline-flex;align-items:center;gap:2px}',
    '.v185-onb-x{width:34px;height:34px;margin:-6px -6px -6px 0;display:grid;place-items:center;border:0;border-radius:50%;',
    '  background:transparent;color:var(--v5-sub);font-family:inherit;font-size:15px;font-weight:800;line-height:1;cursor:pointer}',
    '.v185-onb-x:active{background:rgba(148,163,184,.18)}',
    '@keyframes sg5OnbUp{from{transform:translateY(16px);opacity:0}to{transform:none;opacity:1}}',
    '@media (prefers-reduced-motion: reduce){.v185-onb-sheet .v185-onb{animation:none}}',

    /* 내 카드 3개 */
    '.v185-cards{display:flex;flex-direction:column;gap:8px;margin-bottom:13px}',
    '.v185-mc{display:flex;align-items:center;gap:11px;width:100%;padding:12px 13px;border-radius:15px;border:1px solid var(--v5-line);background:var(--v5-bg);color:var(--v5-ink);font-family:inherit;text-align:left;cursor:pointer;box-shadow:0 3px 14px -11px rgba(15,42,74,.6)}',
    '.v185-mc-ic{flex:0 0 38px;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:rgba(22,136,240,.1);color:var(--v5-brand)}',
    '.v185-mc-t{flex:1 1 auto;min-width:0}',
    '.v185-mc-t b{display:block;font-size:.8rem;font-weight:900;letter-spacing:-.02em}',
    '.v185-mc-t span{display:block;margin-top:2px;font-size:.7rem;line-height:1.45;color:var(--v5-sub);word-break:keep-all}',
    '.v185-mc-t em{font-style:normal;font-weight:900;color:var(--v5-ink)}',
    '.v185-mc-go{flex:0 0 auto;color:var(--v5-sub);font-size:.9rem}',
    '.v185-mc-reset{display:flex;justify-content:flex-end;margin:-4px 0 12px}',
    '.v185-linkbtn{border:0;background:transparent;color:var(--v5-sub);font-family:inherit;font-size:.65rem;font-weight:800;text-decoration:underline;padding:4px 2px;cursor:pointer}',

    /* 큰손 모드 */
    '.v185-bh{margin-bottom:13px}',
    '.v185-bh-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 8px}',
    '.v185-bh-h b{font-size:.9rem;font-weight:900;letter-spacing:-.03em}',
    '.v185-bh-grid{display:flex;flex-direction:column;gap:8px}',
    '.v185-bh-btn{display:flex;align-items:center;gap:11px;width:100%;min-height:72px;padding:12px 14px;border-radius:16px;border:1.5px solid var(--v5-line);background:var(--v5-bg);color:var(--v5-ink);font-family:inherit;text-align:left;cursor:pointer}',
    '.v185-bh-btn .ic{flex:0 0 auto;color:var(--v5-brand)}',
    '.v185-bh-btn b{display:block;font-size:1rem;font-weight:900;letter-spacing:-.02em}',
    '.v185-bh-btn span{display:block;margin-top:2px;font-size:.76rem;color:var(--v5-sub);font-weight:700}',
    '.v185-bh-btn.speak{border-color:var(--v5-brand)}',
    'html[data-bighand="1"]{font-size:21px}',
    'html[data-bighand="1"] .rv-app{--muted:#3b4a5f;--border-soft:#9aa9bd;--border:#8b9cb3}',
    'html[data-bighand="1"][data-theme="dark"] .rv-app{--muted:#d9e8f9;--border-soft:rgba(214,226,240,.5);--border:rgba(214,226,240,.55)}',
    'html[data-bighand="1"] .v185,html[data-bighand="1"] .v185-card,html[data-bighand="1"] .v185-mc,html[data-bighand="1"] .v185-bh-btn{--v5-sub:#3b4a5f;--v5-line:rgba(15,23,42,.34)}',
    'html[data-bighand="1"][data-theme="dark"] .v185,html[data-bighand="1"][data-theme="dark"] .v185-card{--v5-sub:#dbe9f8;--v5-line:rgba(214,230,248,.45)}',
    'html[data-bighand="1"] .v185-btn{min-height:52px;font-size:.92rem}',
    'html[data-bighand="1"] .v185-dt{font-size:.8rem}',
    'html[data-bighand="1"] .v185-dt-t{font-size:.82rem}',
    'html[data-bighand="1"] .v185-dt-n{font-size:.74rem}',
    'html[data-bighand="1"] .v185-agenda dd{font-size:.8rem}',
    'html[data-bighand="1"] .rv-tab span{font-size:.62rem}',
    'html[data-bighand="1"] .v4-mode-tab{font-size:.72rem;min-height:46px;padding:0 8px;white-space:normal;line-height:1.25}',
    'html[data-bighand="1"] .v4-mode-tab .ic{width:14px;height:14px}',
    'html[data-bighand="1"] .type-tab{white-space:normal;line-height:1.3}',
    'html[data-bighand="1"] .an-stage{font-size:.66rem}',
    'html[data-bighand="1"] .v185-agenda-h{font-size:.9rem}',

    /* 인포그래픽 */
    '.v185-ig-row{display:flex;flex-direction:column;gap:9px}',
    '.v185-pos-t{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:.72rem;font-weight:800}',
    '.v185-pos-t span{font-size:.66rem;font-weight:700;color:var(--v5-sub)}',
    '.v185-track{position:relative;height:10px;border-radius:999px;background:linear-gradient(90deg,rgba(22,136,240,.22),rgba(148,163,184,.22));margin:5px 0 3px}',
    '.v185-track i{position:absolute;top:50%;width:14px;height:14px;border-radius:999px;background:var(--v5-brand);border:2.5px solid var(--v5-bg);box-shadow:0 1px 4px rgba(15,42,74,.35);transform:translate(-50%,-50%)}',
    '.v185-pos-ax{display:flex;justify-content:space-between;font-size:.6rem;font-weight:700;color:var(--v5-sub)}',
    '.v185-pos-v{font-size:.68rem;font-weight:900;color:var(--v5-brand)}',
    '.v185-wf{display:flex;flex-direction:column;gap:8px;margin-top:2px}',
    '.v185-wf-r{display:grid;grid-template-columns:74px minmax(0,1fr) auto;align-items:center;gap:8px;font-size:.69rem}',
    '.v185-wf-r .k{font-weight:800;color:var(--v5-sub)}',
    '.v185-wf-r .bar{position:relative;height:22px;border-radius:7px;background:rgba(148,163,184,.16);overflow:hidden}',
    '.v185-wf-r .v{font-size:.7rem;font-weight:900;letter-spacing:-.02em;white-space:nowrap;text-align:right;color:var(--v5-ink)}',
    '.v185-wf-r .bar i{position:absolute;left:0;top:0;bottom:0;border-radius:7px;background:linear-gradient(90deg,#1688F0,#5fb0ff)}',

    '.v185-wf-r.sum .bar i{background:linear-gradient(90deg,#0b5fbd,#1688F0)}',
    '.v185-wf-r.add .bar i{background:linear-gradient(90deg,#e08b2d,#f5b35b)}',
    '.v185-wf-r.int .bar i{background:linear-gradient(90deg,#7c8aa0,#a9b6c7)}',


    '.v185-gauge{display:flex;flex-direction:column;gap:8px}',
    '.v185-gv{display:flex;align-items:baseline;justify-content:space-between;gap:8px}',
    '.v185-gv b{font-size:1.28rem;font-weight:900;letter-spacing:-.03em}',
    '.v185-gv span{font-size:.66rem;font-weight:800;color:var(--v5-sub)}',
    '.v185-range{-webkit-appearance:none;appearance:none;width:100%;height:34px;background:transparent;margin:0}',
    '.v185-range::-webkit-slider-runnable-track{height:10px;border-radius:999px;background:linear-gradient(90deg,#1688F0 var(--p,0%),rgba(148,163,184,.28) var(--p,0%))}',
    '.v185-range::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;margin-top:-8px;border-radius:999px;background:#fff;border:3px solid #1688F0;box-shadow:0 2px 8px rgba(15,42,74,.3)}',
    '.v185-range::-moz-range-track{height:10px;border-radius:999px;background:rgba(148,163,184,.28)}',
    '.v185-range::-moz-range-progress{height:10px;border-radius:999px;background:#1688F0}',
    '.v185-range::-moz-range-thumb{width:22px;height:22px;border-radius:999px;background:#fff;border:3px solid #1688F0}',
    '.v185-scale{display:flex;justify-content:space-between;font-size:.6rem;font-weight:700;color:var(--v5-sub)}',
    '.v185-kv{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:6px 0;border-top:1px dashed var(--v5-line);font-size:.71rem}',
    '.v185-kv:first-child{border-top:0}',
    '.v185-kv span{color:var(--v5-sub);font-weight:700}',
    '.v185-kv b{font-weight:900;letter-spacing:-.02em}',
    '.v185-act{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}',

    /* 용어 풀이 */
    '.v185-term{border-bottom:1px dashed rgba(22,136,240,.65);cursor:pointer;color:inherit;text-decoration:none;padding-bottom:.5px;-webkit-tap-highlight-color:transparent;background:none;font:inherit;display:inline;text-align:inherit}',
    'html[data-theme="dark"] .v185-term{border-bottom-color:rgba(95,176,255,.7)}',
    '.v185-term:active{background:rgba(22,136,240,.12)}',
    '#v185TermPop{position:fixed;z-index:10090;width:min(320px,88vw);padding:13px 14px;border-radius:15px;background:#fff;color:#0f172a;border:1px solid rgba(15,23,42,.1);box-shadow:0 16px 40px -16px rgba(6,20,40,.55);display:none}',
    '#v185TermPop.on{display:block;animation:v185Pop .18s cubic-bezier(.32,.72,0,1) both}',
    'html[data-theme="dark"] #v185TermPop{background:#152238;color:#e8f1fb;border-color:rgba(148,163,184,.28)}',
    '#v185TermPop b{display:block;font-size:.92rem;font-weight:900;letter-spacing:-.02em}',
    '#v185TermPop p{margin:5px 0 9px;font-size:.75rem;line-height:1.62;word-break:keep-all;color:#334155}',
    'html[data-theme="dark"] #v185TermPop p{color:#c7d9ec}',
    '#v185TermPop .v185TermA{display:flex;gap:6px;align-items:center;justify-content:space-between}',
    '#v185TermPop .v185TermA button{border:0;background:transparent;color:#1688F0;font-family:inherit;font-size:.72rem;font-weight:800;cursor:pointer;padding:4px 0;text-decoration:underline}',
    'html[data-theme="dark"] #v185TermPop .v185TermA button{color:#7cc0ff}',
    '#v185TermPop .x{border:0;background:rgba(148,163,184,.18);width:26px;height:26px;border-radius:999px;color:inherit;font-size:.9rem;line-height:1;cursor:pointer}',
    '@keyframes v185Pop{from{opacity:0;transform:translateY(6px) scale(.98)}to{opacity:1;transform:none}}',

    /* 리퀴드 글래스 2.0 — 누르는 깊이 + 손가락 광택 (transform/opacity 만 사용) */
    '[data-lg]{position:relative;isolation:isolate}',
    '[data-lg]::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .28s ease;background:radial-gradient(120px 120px at var(--lgx,50%) var(--lgy,50%),rgba(255,255,255,.5),rgba(255,255,255,0) 62%)}',
    '[data-lg].v185-lg-press{transform:scale(.97);transition:transform .12s cubic-bezier(.32,.72,0,1)}',
    '[data-lg].v185-lg-press::after{opacity:1}',
    'html[data-contrast="high"] [data-lg]::after{display:none}',
    'html[data-motion="reduce"] [data-lg]::after{display:none}',
    'html[data-motion="reduce"] [data-lg].v185-lg-press{transform:none}',
    '@keyframes v185Sheet{from{opacity:0;transform:translateY(16px) scale(.985)}to{opacity:1;transform:none}}',
    '.v184m.is-open{animation:v185Sheet .42s cubic-bezier(.32,.72,0,1) both}',
    'html[data-motion="reduce"] .v184m.is-open{animation:none}',

    '@media (max-width:359px){.v185-opts{grid-template-columns:1fr}.v185-wf-r{grid-template-columns:58px 1fr auto;gap:5px}}',
    '@media print{.v185-print-only{display:block!important}body>*:not(#v185PrintRoot){display:none!important}}'
  ].join('\n');

  function injectCss() {
    if ($('sg5v185Css')) return;
    var s = document.createElement('style');
    s.id = 'sg5v185Css';
    s.textContent = CSS;
    document.body.appendChild(s);
  }

  /* ═══════════════ 공용: 인쇄 ═══════════════ */
  function printHtml(title, bodyHtml) {
    var old = $('v185PrintRoot');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var root = document.createElement('div');
    root.id = 'v185PrintRoot';
    root.style.cssText = 'position:absolute;left:0;top:0;width:100%;padding:24px 20px;background:#fff;color:#000;z-index:100000;font-family:"Noto Sans KR",sans-serif;font-size:12.5px;line-height:1.7';
    root.innerHTML = '<h1 style="font-size:16px;margin:0 0 12px">' + esc(title) + '</h1>' + bodyHtml;
    document.body.appendChild(root);
    var after = function () {
      if (root.parentNode) root.parentNode.removeChild(root);
      window.removeEventListener('afterprint', after);
    };
    window.addEventListener('afterprint', after);
    try { window.print(); } catch (e) { after(); }
    setTimeout(after, 1600);
  }

  /* ═══════════════ 1. 정보공개 20항목 현황판 ═══════════════ */
  /* 법 제124조① 12개(8의2 포함) + 영 제94조① 5개 + 부산시 조례 제66조 3개 = 부산시 통합홈페이지가 안내하는 20개 */
  var DISC = [
    { g: '법', n: '1', t: '추진위원회 운영규정 및 정관등', s: 'need', note: '회의록이 정관 조문(제29조)을 인용하고 있지만, 정관 원문 파일은 자료실에서 확인되지 않습니다.' },
    { g: '법', n: '2', t: '용역업체(설계·시공·철거·정비사업전문관리업자) 선정계약서', s: 'need', note: '시공사는 포스코이앤씨·GS건설로 안내되어 있으나 선정계약서 원문은 확인되지 않습니다.' },
    { g: '법', n: '3', t: '추진위·주민총회·조합총회·이사회·대의원회 의사록', s: 'open', note: '제86차 임원회의 회의록(2026.11.19.) PDF가 자료실에 있습니다.', act: { label: '회의록 열기', fn: "openPdfModal('board86')" } },
    { g: '법', n: '4', t: '사업시행계획서', s: 'open', note: '사업시행계획인가 고시문(금정구 고시 제2024-113호, 2024.7.29.) PDF가 자료실에 있습니다.', act: { label: '고시문 열기', fn: "openPdfModal('gosi')" } },
    { g: '법', n: '5', t: '관리처분계획서', s: 'none', note: '관리처분 인가 전이라 아직 작성 전입니다. 인가 신청·고시되면 공개 대상이 됩니다.' },
    { g: '법', n: '6', t: '정비사업 시행에 관한 공문서', s: 'open', note: '시공사 공사비 공문 3건(2026.10.28. 회신 일정 답변 · 2026.12.17. 도급공사비 제출의 건 · 도급공사금액 요약 ver4) PDF가 자료실에 있습니다.', act: { label: '공문 열기', fn: "openPdfModal('costcalc')" } },
    { g: '법', n: '7', t: '회계감사보고서', s: 'none', note: '자료실에 없습니다. 감사보고서는 작성 후 15일 이내 공개 대상입니다.' },
    { g: '법', n: '8', t: '월별 자금의 입금·출금 세부내역', s: 'none', note: '자료실에 없습니다. 조합에 열람·복사를 청구할 수 있습니다.' },
    { g: '법', n: '8의2', t: '자금차입 신고에 관한 사항', s: 'none', note: '2022년 개정으로 추가된 항목입니다. 확인된 자료가 없습니다.' },
    { g: '법', n: '9', t: '결산보고서', s: 'none', note: '자료실에 없습니다.' },
    { g: '법', n: '10', t: '청산인의 업무 처리 현황', s: 'none', note: '조합 해산·청산 단계 이전이라 해당 시점에 공개됩니다.' },
    { g: '법', n: '11', t: '그 밖에 대통령령으로 정하는 서류', s: 'note', note: '아래 시행령 제94조①의 5개 항목으로 구체화됩니다.' },
    { g: '영', n: '1', t: '분양공고 및 분양신청에 관한 사항', s: 'need', note: '2025.02 분양신청 통지의 분양가(59·84타입)는 안내되어 있으나, 공고문 원문은 확인되지 않습니다.' },
    { g: '영', n: '2', t: '연간 자금운용 계획', s: 'none', note: '자료실에 없습니다.' },
    { g: '영', n: '3', t: '정비사업의 월별 공사 진행', s: 'none', note: '착공 전 단계라 공사 진행 자료가 아직 없습니다.' },
    { g: '영', n: '4', t: '용역업체 세부 계약 변경', s: 'none', note: '확인된 자료가 없습니다.' },
    { g: '영', n: '5', t: '정비사업비 변경에 관한 사항', s: 'need', note: '2026.12.17. 시공사 공문으로 사업시행인가 기준 총 도급공사비 1,936,363백만원·대안설계(안) 절감 1,045억 원이 제시됐습니다. 시공사 제출 금액으로 조합과 확정된 공사비는 아니며, 2027.1.7. 이사회에서 통합심의 추진의 건을 논의합니다.' },
    { g: '조례', n: '1', t: '위탁지원자의 지정 및 계약', s: 'none', note: '부산광역시 조례 제66조 항목입니다. 확인된 자료가 없습니다.' },
    { g: '조례', n: '2', t: '정비사업전문관리업자 선정 및 계약', s: 'none', note: '부산광역시 조례 제66조 항목입니다. 확인된 자료가 없습니다.' },
    { g: '조례', n: '3', t: '추진위원회 위원 및 조합임원의 선거관리', s: 'none', note: '부산광역시 조례 제66조 항목입니다. 2027년 3월 차기 조합장 선거를 앞두고 확인할 시점입니다.' }
  ];
  var DISC_LABEL = { open: '공개됨', need: '확인 필요', none: '아직 확인되지 않음', note: '시행령으로 구체화' };
  var QUARTERS = [
    { q: '2026년 1분기', due: '2026-04-15' },
    { q: '2026년 2분기', due: '2026-07-15' },
    { q: '2026년 3분기', due: '2026-10-15' },
    { q: '2026년 4분기', due: '2027-01-15' }
  ];

  function discState() {
    var st = LSjson(K.disc) || {};
    return { q: st.q || {} };
  }
  function discSave(st) { LSset(K.disc, JSON.stringify(st)); }

  function buildDisclose(host, afterEl) {
    var sec = document.createElement('section');
    sec.className = 'section v185';
    sec.id = 'infoDisclose';
    sec.setAttribute('data-group', 'info');
    sec.setAttribute('aria-labelledby', 'v185DiscT');
    sec.style.scrollMarginTop = '80px';

    var counts = { open: 0, need: 0, none: 0 };
    DISC.forEach(function (r) { if (counts[r.s] != null) counts[r.s]++; });

    var rows = '';
    var lastG = '';
    DISC.forEach(function (r) {
      if (r.g !== lastG) {
        var gname = r.g === '법' ? '도시정비법 제124조① · 12개' : (r.g === '영' ? '시행령 제94조① · 5개' : '부산광역시 조례 제66조 · 3개');
        rows += '<tr><td colspan="2" style="padding:10px 0 2px;border-bottom:0"><div class="v185-grp" style="margin:0">' + gname + '</div></td></tr>';
        lastG = r.g;
      }
      rows += '<tr><td>' + esc(r.n) + '</td><td>'
        + '<div class="v185-dt-t">' + esc(r.t) + '</div>'
        + '<div class="v185-dt-a"><span class="v185-chip ' + (r.s === 'open' ? 'ok' : r.s === 'need' ? 'need' : r.s === 'none' ? 'none' : 'mute') + '">' + DISC_LABEL[r.s] + '</span>'
        + (r.act ? '<button type="button" class="v185-lnk sg5-h44" onclick="' + r.act.fn + '">' + esc(r.act.label) + ' ›</button>' : '')
        + '</div>'
        + '<div class="v185-dt-n">' + esc(r.note) + '</div>'
        + '</td></tr>';
    });

    var st = discState();
    var qHtml = QUARTERS.map(function (q, i) {
      var v = st.q[q.q] || '';
      var d = daysTo(q.due);
      return '<div class="v185-q"><div class="v185-q-l">' + esc(q.q) + ' 공개목록 통지'
        + '<em>' + (d > 0 ? '법정 기한 ' + esc(q.due) + ' · ' + d + '일 남음' : (d === 0 ? '법정 기한 ' + esc(q.due) + ' · 오늘' : '법정 기한 ' + esc(q.due) + ' 지남')) + '</em></div>'
        + '<div class="v185-q-b"><button type="button" data-dq="' + i + '" data-v="yes" class="' + (v === 'yes' ? 'on' : '') + '">받음</button>'
        + '<button type="button" data-dq="' + i + '" data-v="no" class="' + (v === 'no' ? 'on no' : '') + '">못 받음</button></div></div>';
    }).join('');

    sec.innerHTML = '<span class="section-kicker">' + ico('i-shield-check') + '정보공개 현황판</span>'
      + '<h2 id="v185DiscT">무엇이 공개됐고, 무엇이 아직인가</h2>'
      + '<p class="section-desc">도시정비법 제124조①·시행령 제94조①·부산광역시 조례 제66조가 정한 <b>20개 항목</b>을 자료실과 대조했습니다. 공개되지 않았다고 단정하지 않고 <b>“아직 확인되지 않음”</b>으로 적었습니다. 서류는 작성·변경 후 <b>15일 이내</b> 공개가 원칙입니다.</p>'
      + '<div class="v185-sum">'
      + '<span class="v185-chip ok">공개됨 ' + counts.open + '</span>'
      + '<span class="v185-chip need">확인 필요 ' + counts.need + '</span>'
      + '<span class="v185-chip none">아직 확인되지 않음 ' + counts.none + '</span>'
      + '<span class="v185-chip mute">합계 20</span></div>'
      + '<div class="v185-card" style="padding:10px 11px">'
      + '<table class="v185-dt"><colgroup><col style="width:34px"><col></colgroup><thead><tr><th>No</th><th>항목 · 상태</th></tr></thead><tbody>' + rows + '</tbody></table>'
      + '<p class="v185-sub" style="margin:10px 0 0">흔히 “정보공개 13항목”으로 줄여 부르지만, 2022년 개정으로 <b>자금차입(8의2)</b>이 더해져 법 제124조①만 12개 항목이고, 시행령 5개·부산시 조례 3개를 합치면 <b>20개</b>입니다(부산시 정비사업 통합홈페이지 안내와 같습니다).</p>'
      + '</div>'
      + '<div class="v185-card">'
      + '<h3>' + ico('i-calendar', 15) + '분기별 공개목록 서면통지 (법 제124조②)</h3>'
      + '<p class="v185-sub" style="margin:0 0 4px">분기가 끝난 달의 <b>다음 달 15일까지</b> 공개목록·내용·장소·열람 방법을 서면으로 통지해야 합니다(영 제94조②). 받은 분기를 표시해 두면 요청 근거가 됩니다.</p>'
      + qHtml
      + '<p class="v185-sub" style="margin:8px 0 0">“못 받음”으로 남은 분기는 아래 <b>열람·복사 청구 문구</b>로 함께 요청할 수 있습니다. 표시는 이 기기에만 저장됩니다.</p>'
      + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:9px">'
      + '<button type="button" class="v185-btn sm ghost" id="v185DiscReq">' + ico('i-doc', 13) + '청구 문구 만들기</button>'
      + '<button type="button" class="v185-btn sm ghost" id="v185DiscReset">표시 초기화</button></div>'
      + '</div>';

    if (afterEl && afterEl.parentNode) afterEl.parentNode.insertBefore(sec, afterEl.nextSibling);
    else {
      var pane = $('pane-docs') || $('pane-home');
      if (pane) pane.appendChild(sec);
    }

    sec.addEventListener('click', function (e) {
      var b = e.target.closest('[data-dq]');
      if (b) {
        var i = Number(b.getAttribute('data-dq'));
        var v = b.getAttribute('data-v');
        var s = discState();
        var key = QUARTERS[i].q;
        if (s.q[key] === v) delete s.q[key]; else s.q[key] = v;
        discSave(s);
        var box = b.parentNode;
        qsa('button', box).forEach(function (x) {
          var on = s.q[key] === x.getAttribute('data-v');
          x.classList.toggle('on', on);
          x.classList.toggle('no', on && x.getAttribute('data-v') === 'no');
        });
        return;
      }
      if (e.target.closest('#v185DiscReq')) { jump('infoRequest'); return; }
      if (e.target.closest('#v185DiscReset')) {
        LSdel(K.disc);
        qsa('[data-dq]', sec).forEach(function (x) { x.classList.remove('on', 'no'); });
        return;
      }
    });
  }

  /* ═══════════════ 2. 열람·복사 청구 문구 생성기 ═══════════════ */
  function reqState() {
    var st = LSjson(K.req) || {};
    return {
      items: Array.isArray(st.items) ? st.items : null,
      name: st.name || '',
      org: st.org || '서금사재정비촉진5구역 주택재개발정비사업조합',
      use: st.use || '분담금·사업일정 확인을 위한 참고'
    };
  }
  function reqSave(st) { LSset(K.req, JSON.stringify(st)); }

  function reqItems() {
    return DISC.filter(function (r) { return r.s && r.s !== 'note'; });
  }

  function buildRequest(host) {
    var sec = document.createElement('section');
    sec.className = 'section v185';
    sec.id = 'infoRequest';
    sec.setAttribute('data-group', 'info');
    sec.setAttribute('aria-labelledby', 'v185ReqT');
    sec.style.scrollMarginTop = '80px';

    var st = reqState();
    var sel = st.items || reqItems().filter(function (r) { return r.s !== 'open'; }).map(function (r) { return r.g + r.n; });

    var pick = reqItems().map(function (r) {
      var key = r.g + r.n;
      var on = sel.indexOf(key) >= 0;
      return '<label><input type="checkbox" data-rq="' + esc(key) + '"' + (on ? ' checked' : '') + '>'
        + '<span><b>' + esc(r.t) + '</b><br><em style="font-style:normal;color:var(--v5-sub);font-size:.64rem">' + esc(DISC_LABEL[r.s]) + (r.s === 'open' ? ' · 이미 자료실에 있음' : '') + '</em></span></label>';
    }).join('');

    sec.innerHTML = '<span class="section-kicker">' + ico('i-doc') + '열람·복사 청구</span>'
      + '<h2 id="v185ReqT">받지 못한 자료, 문구를 만들어 요청하세요</h2>'
      + '<p class="section-desc">조합원·토지등소유자는 명부를 포함한 정비사업 서류의 <b>열람·복사</b>를 청구할 수 있고, 조합은 <b>15일 이내</b> 응해야 합니다(법 제124조④). 주민등록번호는 제외되고, 복사비는 실비를 부담합니다(같은 조 ③·⑤).</p>'
      + '<div class="v185-badge">참고용 · 조합 공고·정관이 우선합니다</div>'
      + '<div class="v185-card">'
      + '<h3>' + ico('i-check-circle', 15) + '청구할 항목 고르기</h3>'
      + '<div class="v185-pick" id="v185ReqPick">' + pick + '</div>'
      + '<div class="v185-field"><label for="v185ReqName">청구인 이름 (비우면 빈칸으로 둡니다)</label><input id="v185ReqName" type="text" value="' + esc(st.name) + '" placeholder="예) 홍길동" autocomplete="off"></div>'
      + '<div class="v185-field"><label for="v185ReqOrg">받는 곳</label><input id="v185ReqOrg" type="text" value="' + esc(st.org) + '"></div>'
      + '<div class="v185-field"><label for="v185ReqUse">사용 목적</label><input id="v185ReqUse" type="text" value="' + esc(st.use) + '"></div>'
      + '<div style="display:flex;gap:6px;flex-wrap:wrap">'
      + '<button type="button" class="v185-btn pri" id="v185ReqBuild">' + ico('i-doc', 13) + '문구 만들기</button>'
      + '<button type="button" class="v185-btn sm ghost" id="v185ReqAll">전체 선택</button>'
      + '<button type="button" class="v185-btn sm ghost" id="v185ReqNone">선택 해제</button></div>'
      + '<div class="v185-msg" id="v185ReqMsg" role="status" aria-live="polite"></div>'
      + '</div>'
      + '<div class="v185-card">'
      + '<h3>' + ico('i-scroll', 15) + '만들어진 문구</h3>'
      + '<div class="v185-doc" id="v185ReqDoc">항목을 고르고 [문구 만들기]를 눌러 주세요.</div>'
      + '<div class="v185-act">'
      + '<button type="button" class="v185-btn sm" id="v185ReqCopy">' + ico('i-copy', 13) + '복사</button>'
      + '<button type="button" class="v185-btn sm" id="v185ReqPrint">' + ico('i-print', 13) + 'PDF·인쇄</button>'
      + '<button type="button" class="v185-btn sm" id="v185ReqShare">' + ico('i-kakao', 13) + '카톡 카드</button></div>'
      + '<p class="v185-sub" style="margin:9px 0 0">복사비는 부산광역시 수수료 징수 조례 별표 2의 사본 수수료를 준용합니다. 청구는 서면(전자문서 포함)으로 하고, 사용 목적을 적어 두면 나중에 근거가 됩니다(같은 조 ⑥).</p>'
      + '</div>';

    if (host && host.parentNode) host.parentNode.insertBefore(sec, host.nextSibling);
    else {
      var pane = $('pane-docs');
      if (pane) pane.appendChild(sec);
    }

    function currentSel() {
      return qsa('[data-rq]', sec).filter(function (x) { return x.checked; }).map(function (x) { return x.getAttribute('data-rq'); });
    }
    function readFields() {
      return {
        name: ($('v185ReqName') || {}).value || '',
        org: ($('v185ReqOrg') || {}).value || '',
        use: ($('v185ReqUse') || {}).value || ''
      };
    }
    function docText() {
      var f = readFields();
      var keys = currentSel();
      var list = keys.map(function (k, i) {
        var r = reqItems().filter(function (x) { return x.g + x.n === k; })[0];
        return (i + 1) + '. ' + (r ? r.t : k) + (r && r.g === '조례' ? ' (부산광역시 조례 제66조)' : (r && r.g === '영' ? ' (시행령 제94조①)' : ''));
      }).join('\n');
      var d = kstNow();
      return '수신: ' + (f.org || '조합') + ' 조합장 귀하\n'
        + '발신: ' + (f.name ? f.name + ' (조합원)' : '조합원') + '\n'
        + '제목: 정비사업 관련 서류 열람·복사 청구\n\n'
        + '도시 및 주거환경정비법 제124조제4항에 따라 아래 서류의 열람 및 복사를 청구합니다.\n\n'
        + (list || '1. (항목을 선택해 주세요)') + '\n\n'
        + '1) 회신 기한: 같은 조 제4항에 따라 청구를 받은 날부터 15일 이내에 회신하여 주십시오.\n'
        + '2) 개인정보: 같은 조 제3항에 따라 주민등록번호는 제외하고 공개하여 주십시오.\n'
        + '3) 복사 비용: 같은 조 제5항 및 부산광역시 수수료 징수 조례에 따른 실비를 부담하겠습니다.\n'
        + '4) 사용 목적: ' + (f.use || '참고') + '\n'
        + '5) 전달 방법: 열람 일시와 장소를 회신하여 주시면 방문하겠습니다. 전자문서로 받을 수 있으면 함께 회신하여 주십시오.\n\n'
        + d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일\n'
        + '청구인: ' + (f.name || '(성명)') + '   (서명)\n\n'
        + '※ 이 문구는 참고용입니다. 조합 공고·정관이 우선합니다.';
    }
    function build() {
      var f = readFields();
      reqSave({ items: currentSel(), name: f.name, org: f.org, use: f.use });
      var doc = $('v185ReqDoc');
      if (doc) doc.textContent = docText();
      var m = $('v185ReqMsg');
      if (m) { m.className = 'v185-msg ok'; m.textContent = '문구를 만들었습니다. 복사하거나 PDF로 저장해 보내세요.'; }
    }
    sec.addEventListener('click', function (e) {
      if (e.target.closest('#v185ReqBuild')) { build(); return; }
      if (e.target.closest('#v185ReqAll')) { qsa('[data-rq]', sec).forEach(function (x) { x.checked = true; }); return; }
      if (e.target.closest('#v185ReqNone')) { qsa('[data-rq]', sec).forEach(function (x) { x.checked = false; }); return; }
      if (e.target.closest('#v185ReqCopy')) {
        var txt = ($('v185ReqDoc') || {}).textContent || '';
        var m = $('v185ReqMsg');
        var done = function (ok) {
          if (!m) return;
          m.className = 'v185-msg ' + (ok ? 'ok' : 'err');
          m.textContent = ok ? '청구 문구를 복사했습니다.' : '복사가 안 됐습니다. 문구를 길게 눌러 복사해 주세요.';
        };
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); });
          else done(false);
        } catch (err) { done(false); }
        return;
      }
      if (e.target.closest('#v185ReqPrint')) {
        var t = docText().split('\n').map(function (l) { return l ? esc(l) : '&nbsp;'; }).join('<br>');
        printHtml('정비사업 관련 서류 열람·복사 청구', '<div style="white-space:normal">' + t + '</div>');
        return;
      }
      if (e.target.closest('#v185ReqShare')) { shareReq(); return; }
    });
    sec.addEventListener('input', function (e) {
      if (!e.target || !e.target.id) return;
      if (e.target.id.indexOf('v185Req') !== 0) return;
      var f = readFields();
      reqSave({ items: currentSel(), name: f.name, org: f.org, use: f.use });
    });
  }

  function shareReq() {
    var doc = $('v185ReqDoc');
    var txt = doc ? doc.textContent || '' : '';
    if (!txt || txt.indexOf('수신:') !== 0) {
      var m = $('v185ReqMsg');
      if (m) { m.className = 'v185-msg err'; m.textContent = '먼저 [문구 만들기]를 눌러 주세요.'; }
      return;
    }
    if (!window.SG5Share) return;
    var lines = txt.split('\n').filter(function (l) { return l.trim(); }).slice(0, 10);
    window.SG5Share.share({
      chip: '열람·복사 청구 문구',
      title: '정비사업 서류 열람·복사 청구',
      lead: '도시정비법 제124조④ 근거 · 15일 내 회신 · 주민등록번호 제외 · 복사비 실비',
      rows: lines.map(function (l, i) { return { k: i === 0 ? '문구' : '', v: l }; }),
      note: '참고용입니다. 조합 공고·정관이 우선합니다. 실제 청구는 서면(전자문서 포함)으로 하세요.',
      shareTitle: '서금사5구역 열람·복사 청구 문구',
      name: '서금사5구역-열람청구-' + (window.SG5Share.stamp ? window.SG5Share.stamp() : 'today') + '.png'
    });
  }

  /* ═══════════════ 3. 총회 안건 해설 카드 ═══════════════ */
  var AGENDA = [
    {
      q: '설계변경(안)을 조합원에게 더 자세히 공개',
      sub: '변경 항목·공사비 증감·일정 영향을 표로 정리해 공개',
      pro: '설계변경안 28쪽의 변경 5개 항목(기준층 층고 3.0→2.9m, 지하주차 6,060→5,389대, 2·3BL 상가비율 10→3%, 스카이브릿지 삭제, 세대수 3,802→3,824)을 표로 비교할 수 있습니다. 항목별로 무엇이 줄고 늘었는지가 드러납니다.',
      con: '변경안에는 <b>공사비 증감액이 표시되어 있지 않고</b>, 확정 설계도 아닙니다(사업시행계획 변경·총회 의결이 남아 있음). 공개만으로 분담금이 확정되지 않습니다.',
      impact: '주차 671대 감소·세대 22 증가는 분양가와 분담금 산정에 영향을 줄 수 있습니다. 2026.12.17. 시공사 공문으로 사업시행인가 기준 총 도급공사비 1,936,363백만원과 대안설계(안) 절감액 1,045억 원이 제시됐고, 12.31. 조합 공지가 이를 안내했습니다. 지금은 계산기로 <b>범위</b>만 가늠할 수 있습니다.',
      quorum: '사이트 모의투표는 정족수가 없습니다. 실제 총회에서 <b>사업시행계획 변경</b>을 의결할 때는 조합원 <b>과반수 찬성</b>과 직접 출석 20% 이상이 필요합니다(법 제45조). 정관이 다르면 정관이 우선입니다.'
    },
    {
      q: '관리처분인가 전 분양가·분담금 추정치 정기 안내',
      sub: '월 1회, 공개 자료 기준으로 갱신해 안내',
      pro: '현재 분양가는 <b>2025년 2월 분양신청 통지</b> 기준(84타입 6억 2,778만 원)이고, 공사비는 평당 750만 원 가정입니다. 2026.12.17. 시공사 공사비 공문·12.31. 조합 공지로 값이 바뀔 수 있어 정기 갱신 안내가 도움이 됩니다.',
      con: '추정치가 <b>확정 금액처럼 읽힐 위험</b>이 있습니다. 기준일·가정(비례율 100%, 평당 공사비)을 함께 적지 않으면 오해가 생깁니다.',
      impact: '평당 공사비가 50만 원 오르면 84타입(34평) 기준 <b>약 1,700만 원</b>이 늘어나는 계산입니다(면적 기준 단순 가정). 아래 인포그래픽에서 직접 조절해 볼 수 있습니다.',
      quorum: '안내 요구는 <b>의결 사항이 아니라 공개·열람 요구</b>입니다(법 제124조). 총회 의결 없이 청구할 수 있고, 15일 이내 회신 의무가 있습니다.'
    },
    {
      q: '총회 전 안건 사전 설명회 개최',
      sub: '안건 설명과 질의응답을 한 번 더',
      pro: '안건을 모른 채 위임하는 <b>백지 위임</b>을 막을 수 있습니다. 특히 시공자 선정 총회는 서면결의서만 낸 조합원을 직접 출석자로 보지 않아, 사전 설명이 참여율에 직결됩니다.',
      con: '일정·장소·비용 부담이 있고, 설명회가 <b>총회 의결을 대신하지는 않습니다</b>. 설명 내용과 실제 안건이 다르면 효력 다툼이 생길 수 있습니다.',
      impact: '내 분담금 금액이 직접 바뀌지는 않지만, <b>의결권 행사 방식</b>(직접 출석·서면·위임)에 영향을 줍니다. 대리 참석은 배우자·직계존비속·형제자매로 제한됩니다.',
      quorum: '총회 개의는 조합원 <b>과반수 출석</b>이 필요하고, 직접 출석은 최소 10%(관리처분·사업시행계획 의결은 20%) 이상이어야 합니다(법 제45조).'
    }
  ];

  function buildPollRead(beforeEl) {
    if (!beforeEl || !beforeEl.parentNode) return;
    var sec = document.createElement('section');
    sec.className = 'section v185';
    sec.id = 'pollRead';
    sec.setAttribute('data-group', 'comm');
    sec.setAttribute('aria-labelledby', 'v185PrT');
    sec.style.scrollMarginTop = '80px';

    var cards = AGENDA.map(function (a, i) {
      return '<div class="v185-agenda">'
        + '<div class="v185-agenda-h"><span class="n">' + (i + 1) + '</span><span>' + esc(a.q) + '<br><span style="font-weight:700;font-size:.68rem;color:var(--v5-sub)">' + esc(a.sub) + '</span></span></div>'
        + '<dl>'
        + '<div class="pro"><dt>찬성 포인트</dt><dd>' + a.pro + '</dd></div>'
        + '<div class="con"><dt>반대 · 유의</dt><dd>' + a.con + '</dd></div>'
        + '<div><dt>내 권리가액 · 분담금 영향</dt><dd>' + a.impact + '</dd></div>'
        + '<div><dt>정족수 · 가결 기준</dt><dd>' + a.quorum + '</dd></div>'
        + '</dl></div>';
    }).join('');

    sec.innerHTML = '<span class="section-kicker">' + ico('i-vote') + '총회 안건 해설</span>'
      + '<h2 id="v185PrT">찬성과 반대를 함께 보고 표를 던지세요</h2>'
      + '<p class="section-desc">아래 세 안건은 <b>이 사이트가 조합에 제안하는 질문</b>입니다. 조합이 확정한 공식 안건이 아니므로, 확인된 자료 범위에서만 적고 <b>확인 필요</b>로 남겼습니다.</p>'
      + '<div class="v185-badge">확인된 범위만 · 실제 안건·정족수는 조합 공고·정관 우선</div>'
      + cards
      + '<p class="v185-sub">정족수는 2026년 7월 1일 시행 도시정비법 제45조 기준입니다. 조합 정관에 다른 규정이 있으면 정관이 우선합니다.</p>';

    beforeEl.parentNode.insertBefore(sec, beforeEl);

    sec.addEventListener('click', function (e) {
      if (e.target.closest('.v185-agenda')) {
        var b = $('v4pollBoard');
        if (b) jump('v4pollBoard');
      }
    });
  }

  /* ═══════════════ 4. 3문항 온보딩 ═══════════════ */
  var OWN = [
    { k: 'owner', t: '조합원 (소유자)', s: '내 이름으로 등기' },
    { k: 'family', t: '가족 · 상속 예정', s: '배우자·자녀 명의' },
    { k: 'tenant', t: '세입자', s: '전세·월세 거주' },
    { k: 'unknown', t: '아직 모름', s: '확인 중' }
  ];
  var BAND = [
    { k: 'b1', t: '1억 미만', v: 70000000 },
    { k: 'b2', t: '1억 ~ 2억', v: 150000000 },
    { k: 'b3', t: '2억 ~ 3억', v: 250000000 },
    { k: 'b4', t: '3억 이상', v: 400000000 },
    { k: 'b0', t: '모름 · 나중에', v: 0 }
  ];
  var CUR = [
    { k: 'dues', t: '내 분담금', s: '얼마 더 내나', go: 'calc' },
    { k: 'schedule', t: '사업 일정', s: '언제 이주·착공', go: 'scheduleCal' },
    { k: 'rights', t: '총회 · 의결권', s: '무엇을 의결하나', go: 'pollRead' },
    { k: 'market', t: '시세 · 실거래', s: '내 집 시세는', go: 'daily' }
  ];
  function onbState() {
    var st = LSjson(K.onb) || {};
    return { done: !!st.done, own: st.own || '', band: st.band || '', cur: st.cur || '', step: Number(st.step) || 0 };
  }
  function onbSave(st) { LSset(K.onb, JSON.stringify(st)); }
  function bandOf(k) { for (var i = 0; i < BAND.length; i++) if (BAND[i].k === k) return BAND[i]; return BAND[0]; }
  function curOf(k) { for (var i = 0; i < CUR.length; i++) if (CUR[i].k === k) return CUR[i]; return CUR[0]; }

  function buildOnboard(pane) {
    if ($('v185Onb')) return;
    var sec = document.createElement('section');
    /* v378 — 홈 흐름 안에 두지 않고 body 에 붙인 바텀시트로.
       (.section 배경·여백을 물려받지 않도록 클래스에서 뺐다) */
    sec.className = 'v185 v185-onb-sheet';
    sec.id = 'v185Onb';
    sec.setAttribute('data-group', 'home');
    sec.setAttribute('role', 'dialog');
    sec.setAttribute('aria-label', '처음 오신 분 3문항 안내');
    (document.body || document.documentElement).appendChild(sec);
    renderOnboard();
  }

  /* 다른 화면(검색 결과 · 설정)에서 `처음 안내`로 들어오는 길 — 시트를 다시 연다 */
  function reopenOnboard() {
    LSdel(K.onb);
    var st = onbState(); st.step = 0; onbSave(st);
    renderOnboard();
    var sec = $('v185Onb');
    if (sec) sec.hidden = false;
  }
  window.sg5OnbReopen = function () { try { reopenOnboard(); } catch (e) {} };

  function renderOnboard() {
    var sec = $('v185Onb');
    if (!sec) return;
    var st = onbState();
    if (st.done) { sec.hidden = true; return; }
    sec.hidden = false;
    var step = Math.min(2, Math.max(0, st.step));
    var q = ['지금 어떤 자격으로 보시나요?', '종전자산(감정평가액)은 어느 정도인가요?', '지금 가장 궁금한 것은 무엇인가요?'][step];
    var d = [
      '답에 따라 홈에 내 카드 3개를 만들어 드립니다. 저장은 이 기기에만 됩니다.',
      '통지서 금액을 몰라도 괜찮습니다. 구간만 고르면 범위로 가늠해 드립니다.',
      '고른 항목을 홈 카드 맨 위에 올려 드립니다. 언제든 바꿀 수 있습니다.'
    ][step];

    var opts = '';
    if (step === 0) opts = OWN.map(function (o) { return '<button type="button" class="v185-opt' + (st.own === o.k ? ' is-on' : '') + '" data-ob="own" data-v="' + o.k + '">' + esc(o.t) + '<small>' + esc(o.s) + '</small></button>'; }).join('');
    else if (step === 1) opts = BAND.map(function (o) { return '<button type="button" class="v185-opt' + (st.band === o.k ? ' is-on' : '') + '" data-ob="band" data-v="' + o.k + '">' + esc(o.t) + '</button>'; }).join('');
    else opts = CUR.map(function (o) { return '<button type="button" class="v185-opt' + (st.cur === o.k ? ' is-on' : '') + '" data-ob="cur" data-v="' + o.k + '">' + esc(o.t) + '<small>' + esc(o.s) + '</small></button>'; }).join('');

    var picked = step === 0 ? st.own : (step === 1 ? st.band : st.cur);

    sec.innerHTML = '<div class="v185-onb">'
      + '<div class="v185-onb-top"><b>처음 오셨나요? 30초면 됩니다</b>'
      + '<span class="v185-onb-hr"><span class="v185-onb-step">' + (step + 1) + ' / 3</span>'
      + '<button type="button" class="v185-onb-x" id="v185OnbClose" aria-label="처음 안내 닫기">✕</button></span></div>'
      + '<div class="v185-dots">' + [0, 1, 2].map(function (i) { return '<i class="' + (i <= step ? 'on' : '') + '"></i>'; }).join('') + '</div>'
      + '<p class="v185-onb-q">' + esc(q) + '</p>'
      + '<p class="v185-onb-d">' + esc(d) + '</p>'
      + '<div class="v185-opts">' + opts + '</div>'
      + '<div class="v185-onb-foot">'
      + (step > 0 ? '<button type="button" class="v185-btn ghost" id="v185OnbPrev">이전</button>' : '')
      + '<button type="button" class="v185-btn pri" id="v185OnbNext"' + (picked ? '' : ' disabled style="opacity:.45"') + '>' + (step === 2 ? '내 카드 만들기' : '다음') + '</button>'
      + '</div>'
      + '<div style="text-align:right"><button type="button" class="v185-skip" id="v185OnbSkip">건너뛰기</button></div>'
      + '</div>';
  }

  function onbFinish(skip) {
    var st = onbState();
    st.done = true;
    if (skip && !st.own) { st.own = 'unknown'; st.band = st.band || 'b0'; st.cur = st.cur || 'dues'; }
    onbSave(st);
    var sec = $('v185Onb');
    if (sec) sec.hidden = true;
    if (!skip) {
      var band = bandOf(st.band);
      if (band.v > 0 && !myRight()) {
        var inp = $('rvRight');
        if (inp) inp.value = Number(band.v).toLocaleString();
        var card = $('rvMy');
        if (card) card.classList.add('an-open');
        var msg = $('rvMyMsg');
        if (msg) msg.textContent = '고르신 구간의 중간값을 넣어 두었습니다. 통지서 금액으로 고쳐 [내 카드 만들기]를 눌러 주세요.';
      }
    }
    renderMyCards();
    renderBigHand();
    if (!skip) {
      var c = $('v185MyCards');
      if (c && c.scrollIntoView) { try { c.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }
    }
  }

  /* ═══════════════ 5. 내 카드 3개 ═══════════════ */
  function myRight() {
    var my = LSjson('sg5_my_home_v1');
    if (my && Number(my.right) > 0) return { right: Number(my.right), price: String(my.price || '627780000'), src: 'my' };
    var w = LSjson('sg5_wish_v1');
    if (w && Number(w.right) > 0) return { right: Number(w.right), price: '627780000', src: 'wish' };
    return null;
  }
  function nextSchedule() {
    var list = [
      { d: '2027-01-07', t: '이사회 — 통합심의 추진의 건', s: '대안1 토대 · 상정·심의·의결 예정' },
      { d: '2027-03-01', t: '차기 조합장 선거', s: '2027년 3월 (구체 일정 확인 필요)' }
    ];
    for (var i = 0; i < list.length; i++) if (daysTo(list[i].d) >= 0) return list[i];
    return list[list.length - 1];
  }

  function buildMyCards(anchor) {
    if ($('v185MyCards')) return;
    var sec = document.createElement('section');
    sec.className = 'section v185';
    sec.id = 'v185MyCards';
    sec.setAttribute('data-group', 'home');
    sec.style.scrollMarginTop = '80px';
    sec.setAttribute('aria-label', '내 카드');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
    else { var pane = $('pane-home'); if (pane) pane.appendChild(sec); }
    renderMyCards();
  }

  function renderMyCards() {
    var sec = $('v185MyCards');
    if (!sec) return;
    var st = onbState();
    if (!st.done) { sec.hidden = true; return; }
    sec.hidden = false;

    var band = bandOf(st.band);
    var right = myRight();
    var useRight = right ? right.right : band.v;
    var price = right ? Number(right.price) || 627780000 : 627780000;
    var typeK = right && right.price ? (function () {
      var map = { '450000000': '59', '627780000': '84', '740000000': '99', '860000000': '116', '940000000': '127', '780000000': '95T', '840000000': '103T' };
      return map[String(right.price)] || '84';
    })() : '84';
    var pyMap = { '59': 25, '84': 34, '99': 40, '116': 47, '127': 51, '95T': 38, '103T': 42 };
    var py = pyMap[typeK] || 34;

    var add = Math.max(0, price - useRight);
    var card1;
    if (st.own === 'tenant') {
      card1 = '<button type="button" class="v185-mc" data-mc="rightsPack" data-lg>'
        + '<span class="v185-mc-ic">' + ico('i-shield-check', 19) + '</span>'
        + '<span class="v185-mc-t"><b>세입자라면 — 주거이전비·이사비</b>'
        + '<span>공람공고일 3개월 이상 거주 시 <em>주거이전비 4개월분</em>. 손실보상 완료 전 인도 거절 가능.</span></span>'
        + '<span class="v185-mc-go">›</span></button>';
    } else if (useRight > 0) {
      card1 = '<button type="button" class="v185-mc" data-mc="calc" data-lg>'
        + '<span class="v185-mc-ic">' + ico('i-calc', 19) + '</span>'
        + '<span class="v185-mc-t"><b>내 분담금 예상 · ' + typeK + '타입</b>'
        + '<span>' + (right ? '내 권리가액 ' + esc(eok(useRight)) + ' 기준' : '구간 중간값 ' + esc(eok(useRight)) + ' 가정') + ' → 추가 <em>약 ' + esc(eok(add)) + '원</em></span></span>'
        + '<span class="v185-mc-go">›</span></button>';
    } else {
      card1 = '<button type="button" class="v185-mc" data-mc="my" data-lg>'
        + '<span class="v185-mc-ic">' + ico('i-calc', 19) + '</span>'
        + '<span class="v185-mc-t"><b>내 분담금 — 권리가액을 넣어 주세요</b>'
        + '<span>통지서의 감정평가액을 넣으면 바로 계산됩니다.</span></span>'
        + '<span class="v185-mc-go">›</span></button>';
    }

    var ns = nextSchedule();
    var dd = daysTo(ns.d);
    var card2 = '<button type="button" class="v185-mc" data-mc="scheduleCal" data-lg>'
      + '<span class="v185-mc-ic">' + ico('i-calendar', 19) + '</span>'
      + '<span class="v185-mc-t"><b>다음 일정 · ' + esc(ns.t) + '</b>'
      + '<span>' + esc(ns.d) + ' · <em>' + (dd === 0 ? '오늘' : (dd > 0 ? 'D-' + dd : '지남')) + '</em> ' + esc(ns.s) + '</span></span>'
      + '<span class="v185-mc-go">›</span></button>';

    var c = curOf(st.cur);
    var line = {
      dues: '분담금 계산기에서 공사비·비례율을 바꿔 보세요.',
      schedule: '8단계 진행과 주요 일정을 한 화면에서 봅니다.',
      rights: '총회 안건 해설과 의결 정족수를 먼저 확인하세요.',
      market: '오늘 체결된 실거래와 주변 시세를 봅니다.'
    }[c.k] || '';
    var card3 = '<button type="button" class="v185-mc" data-mc="' + esc(c.go) + '" data-lg>'
      + '<span class="v185-mc-ic">' + ico('i-target', 19) + '</span>'
      + '<span class="v185-mc-t"><b>지금 궁금한 것 · ' + esc(c.t) + '</b>'
      + '<span>' + esc(line) + '</span></span>'
      + '<span class="v185-mc-go">›</span></button>';

    sec.innerHTML = '<div class="v185-cards">' + card1 + card2 + card3 + '</div>'
      + '<div class="v185-mc-reset"><button type="button" class="v185-linkbtn" id="v185OnbAgain">처음 안내 다시 하기 · 초기화</button></div>';
  }

  /* ═══════════════ 6. 큰손 모드 ═══════════════ */
  function bhOn() { return LSget(K.bh, '') === '1'; }
  function applyBigHand(on) {
    var html = document.documentElement;
    if (on) html.setAttribute('data-bighand', '1'); else html.removeAttribute('data-bighand');
    LSset(K.bh, on ? '1' : '');
    syncSetSwitch('v185SetBhSwitch', !!on);
    renderBigHand();
  }
  function buildBigHand(anchor) {
    if ($('v185BigHand')) return;
    var sec = document.createElement('section');
    sec.className = 'section v185';
    sec.id = 'v185BigHand';
    sec.setAttribute('data-group', 'home');
    sec.setAttribute('aria-label', '큰손 모드 바로가기');
    sec.style.scrollMarginTop = '80px';
    var pane0 = $('pane-home');
    if (pane0) pane0.insertBefore(sec, pane0.firstChild);
    else if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
    renderBigHand();
  }
  function renderBigHand() {
    var sec = $('v185BigHand');
    if (!sec) return;
    if (!bhOn()) { sec.hidden = true; sec.innerHTML = ''; return; }
    sec.hidden = false;
    var tts = !!(window.speechSynthesis && window.SpeechSynthesisUtterance);
    sec.innerHTML = '<div class="v185-bh">'
      + '<div class="v185-bh-h"><b>큰 글씨 바로가기</b><button type="button" class="v185-linkbtn" id="v185BhOff">큰손 모드 끄기</button></div>'
      + '<div class="v185-bh-grid">'
      + '<button type="button" class="v185-bh-btn" data-bh="rvMy" data-lg><svg class="ic" style="width:26px;height:26px"><use href="#i-calc"></use></svg><span><b>내 분담금</b><span>권리가액·평형 넣고 계산</span></span></button>'
      + '<button type="button" class="v185-bh-btn" data-bh="scheduleCal" data-lg><svg class="ic" style="width:26px;height:26px"><use href="#i-calendar"></use></svg><span><b>다음 일정</b><span>2027.1.7. 이사회 — 통합심의</span></span></button>'
      + '<button type="button" class="v185-bh-btn" data-bh="pollRead" data-lg><svg class="ic" style="width:26px;height:26px"><use href="#i-vote"></use></svg><span><b>총회 자료</b><span>안건 해설 · 정족수</span></span></button>'
      + (tts ? '<button type="button" class="v185-bh-btn speak" id="v185BhSpeak" data-lg><svg class="ic" style="width:26px;height:26px"><use href="#i-megaphone"></use></svg><span><b>화면 읽어 주기</b><span>요약을 소리로 듣습니다</span></span></button>' : '')
      + '</div></div>';
  }
  function bhSummary() {
    var st = onbState();
    var band = bandOf(st.band);
    var right = myRight();
    var useRight = right ? right.right : band.v;
    var add = Math.max(0, 627780000 - useRight);
    var ns = nextSchedule();
    var dd = daysTo(ns.d);
    return '서금사5구역 큰 글씨 안내입니다. '
      + '첫째, 내 분담금입니다. 84타입 기준, 권리가액 ' + (useRight ? eok(useRight) + '원' : '미입력') + ', 추가 분담금은 약 ' + eok(add) + '원입니다. '
      + '둘째, 다음 일정입니다. ' + ns.d + ', ' + ns.t + '까지 ' + (dd > 0 ? dd + '일 남았습니다. ' : '지났거나 오늘입니다. ')
      + '셋째, 총회 자료입니다. 안건 해설 세 가지와 정보공개 현황 스무 항목이 있습니다.';
  }
  function speak() {
    if (!(window.speechSynthesis && window.SpeechSynthesisUtterance)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new window.SpeechSynthesisUtterance(bhSummary());
      u.lang = 'ko-KR';
      u.rate = 0.95;
      u.pitch = 1;
      window.speechSynthesis.speak(u);
      var b = $('v185BhSpeak');
      if (b) {
        var t = b.querySelector('span span');
        if (t) t.textContent = '읽는 중… 다시 누르면 멈춥니다';
        u.onend = function () { if (t) t.textContent = '요약을 소리로 듣습니다'; };
        u.onerror = function () { if (t) t.textContent = '요약을 소리로 듣습니다'; };
      }
    } catch (e) {}
  }

  /* ═══════════════ 7. 인포그래픽 3종 ═══════════════ */
  var IG = {
    hh: { v: '3,802세대', rank: 5, of: 378, pct: 1.3 },
    stage: { v: '사업시행인가', rank: 317, of: 378, pct: 16.4, ahead: 61 },
    sub: { v: '서동역 400m', rank: 9, of: 36, pct: 25 }
  };
  function cl(p) { return Math.min(97, Math.max(3, Number(p) || 0)); }
  function igRight() {
    var r = myRight();
    return r ? r.right : 200000000;
  }
  function igWater() {
    var right = igRight();
    var price = 627780000;
    var add = Math.max(0, price - right);
    var loan = Math.round(add * 0.7);
    var interest = Math.round(loan * 0.045 * 2);
    return { right: right, price: price, add: add, loan: loan, interest: interest, total: add + interest };
  }

  function buildInfographic(host) {
    var sec = document.createElement('section');
    sec.className = 'section v185';
    sec.id = 'infoGraphic';
    sec.setAttribute('data-group', 'status');
    sec.setAttribute('aria-labelledby', 'v185IgT');
    sec.style.scrollMarginTop = '80px';

    sec.innerHTML = '<span class="section-kicker">' + ico('i-chart') + '숫자를 그림으로</span>'
      + '<h2 id="v185IgT">내 위치와 내 돈을 한 장으로</h2>'
      + '<p class="section-desc">이미 있는 자료만 씁니다. 표본과 기준일을 그림마다 적었고, 카톡으로 보낼 수 있게 이미지로도 저장됩니다.</p>'

      + '<div class="v185-card" data-lg>'
      + '<h3>' + ico('i-target', 15) + '① 부산 378곳 포지션</h3>'
      + '<div class="v185-ig-row">'
      + '<div><div class="v185-pos-t"><b>세대수</b><span>' + IG.hh.v + ' · 5위 / 378곳</span></div>'
      + '<div class="v185-track"><i style="left:' + cl(IG.hh.pct) + '%"></i></div>'
      + '<div class="v185-pos-ax"><span>많은 편</span><span class="v185-pos-v">상위 ' + IG.hh.pct + '%</span><span>적은 편</span></div></div>'
      + '<div><div class="v185-pos-t"><b>사업단계</b><span>' + IG.stage.v + ' · 뒤에 ' + IG.stage.ahead + '곳</span></div>'
      + '<div class="v185-track"><i style="left:' + cl(IG.stage.pct) + '%"></i></div>'
      + '<div class="v185-pos-ax"><span>착공·준공</span><span class="v185-pos-v">상위 ' + IG.stage.pct + '%</span><span>초기 단계</span></div></div>'
      + '<div><div class="v185-pos-t"><b>역세권</b><span>최근접 서동역 400m (가까운 경계)</span></div>'
      + '<div class="v185-track"><i style="left:' + cl(IG.sub.pct) + '%"></i></div>'
      + '<div class="v185-pos-ax"><span>역 가까움</span><span class="v185-pos-v">상위 ' + IG.sub.pct + '%</span><span>먼 편</span></div></div>'
      + '</div>'
      + '<p class="v185-sub" style="margin:9px 0 0">세대수·사업단계는 <b>부산 정비구역 378곳</b>(브이월드·재개발닷컴 공개 자료, 2026.12. 기준) 전체와 비교했습니다. 역세권 거리 자료는 상세 DB가 있는 <b>36곳</b>만 있어 표본이 작습니다 — 36곳 중 9번째로 가까운 편입니다.</p>'
      + '<div class="v185-act"><button type="button" class="v185-btn sm" data-ig="1">' + ico('i-share', 13) + '이미지로 저장 · 카톡</button></div>'
      + '</div>'

      + '<div class="v185-card" data-lg>'
      + '<h3>' + ico('i-chart', 15) + '② 내 분담금 워터폴</h3>'
      + '<div id="v185Wf"></div>'
      + '<div class="v185-act"><button type="button" class="v185-btn sm" data-ig="2">' + ico('i-share', 13) + '이미지로 저장 · 카톡</button></div>'
      + '</div>'

      + '<div class="v185-card" data-lg>'
      + '<h3>' + ico('i-calc', 15) + '③ 공사비 민감도 게이지</h3>'
      + '<div class="v185-gauge">'
      + '<div class="v185-gv"><b id="v185GvAmt">+0만 원</b><span>평당 공사비 +<span id="v185GvPer">0</span>만 원</span></div>'
      + '<input class="v185-range" id="v185GvRange" type="range" min="0" max="150" step="10" value="0" aria-label="평당 공사비 인상 폭" style="--p:0%">'
      + '<div class="v185-scale"><span>0</span><span>+50만</span><span>+100만</span><span>+150만</span></div>'
      + '<div style="margin-top:6px">'
      + '<div class="v185-kv"><span>기준</span><b>평당 750만 원 (2025.02 통지 기준)</b></div>'
      + '<div class="v185-kv"><span>내 평형</span><b id="v185GvPy">84타입 · 34평</b></div>'
      + '<div class="v185-kv"><span>추가 분담금</span><b id="v185GvAdd">+0원</b></div>'
      + '<div class="v185-kv"><span>인상 후 추가 분담금</span><b id="v185GvTot">' + esc(won(igWater().add)) + '</b></div>'
      + '<div class="v185-kv"><span>이자(추정)</span><b id="v185GvInt">' + esc(won(igWater().interest)) + '</b></div>'
      + '</div></div>'
      + '<p class="v185-sub" style="margin:9px 0 0">내 평형 전용면적(평) × 평당 인상액으로 계산한 <b>단순 가정</b>입니다. 실제 분담금은 비례율·정산 방식에 따라 달라지므로 범위로만 보세요.</p>'
      + '<div class="v185-act"><button type="button" class="v185-btn sm" data-ig="3">' + ico('i-share', 13) + '이미지로 저장 · 카톡</button></div>'
      + '</div>';

    if (host && host.parentNode) host.parentNode.insertBefore(sec, host.nextSibling);
    else { var pane = $('pane-biz') || $('pane-home'); if (pane) pane.appendChild(sec); }

    renderWaterfall();

    sec.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ig]');
      if (b) { igShare(Number(b.getAttribute('data-ig'))); return; }
    });
    var range = $('v185GvRange');
    if (range) {
      var upd = function () {
        var v = Number(range.value) || 0;
        range.style.setProperty('--p', (v / 150 * 100).toFixed(1) + '%');
        var py = igPy();
        var add = v * 10000 * py;
        var base = igWater().add;
        var per = $('v185GvPer'); if (per) per.textContent = String(v);
        var amt = $('v185GvAmt'); if (amt) amt.textContent = '+' + eok(add) + '원';
        var pyEl = $('v185GvPy'); if (pyEl) pyEl.textContent = igTypeK() + '타입 · ' + py + '평';
        var a2 = $('v185GvAdd'); if (a2) a2.textContent = '+' + eok(add) + '원';
        var t2 = $('v185GvTot'); if (t2) t2.textContent = won(base + add);
      };
      range.addEventListener('input', upd, { passive: true });
      upd();
    }
  }

  function igTypeK() {
    var r = myRight();
    if (!r) return '84';
    var map = { '450000000': '59', '627780000': '84', '740000000': '99', '860000000': '116', '940000000': '127', '780000000': '95T', '840000000': '103T' };
    return map[String(r.price)] || '84';
  }
  function igPy() {
    var map = { '59': 25, '84': 34, '99': 40, '116': 47, '127': 51, '95T': 38, '103T': 42 };
    return map[igTypeK()] || 34;
  }

  function renderWaterfall() {
    var host = $('v185Wf');
    if (!host) return;
    var w = igWater();
    var base = Math.max(w.price, w.total);
    var rows = [
      { k: '권리가액', v: w.right, c: 'sum', note: '내 몫' },
      { k: '분양가', v: w.price, c: '', note: '84타입 기준' },
      { k: '추가분담금', v: w.add, c: 'add', note: '분양가 − 권리가액' },
      { k: '이자(추정)', v: w.interest, c: 'int', note: '이주비 70% · 연 4.5% · 24개월' },
      { k: '총 필요자금', v: w.total, c: '', note: '추가분담금 + 이자' }
    ];
    host.innerHTML = '<div class="v185-wf">' + rows.map(function (r) {
      var pct = Math.max(2, Math.min(100, (r.v / base) * 100));
      return '<div class="v185-wf-r ' + r.c + '"><span class="k">' + esc(r.k) + '</span>'
        + '<span class="bar"><i style="width:' + pct.toFixed(1) + '%"></i></span>'
        + '<span class="v">' + esc(eok(r.v)) + '</span></div>';
    }).join('') + '</div>'
      + '<div class="v185-legend" style="display:flex;gap:10px;flex-wrap:wrap;font-size:.62rem;color:var(--v5-sub);font-weight:700;margin-top:8px">'
      + '<span>· 권리가액은 MY BOX 값' + (myRight() ? '' : '이 없어 2억 원으로 계산') + '</span>'
      + '<span>· 이자는 <b>이주비 70%·연 4.5%·24개월</b> 가정</span></div>';
  }

  /* 인포그래픽 → 이미지 */
  function igCanvas(n) {
    var W = 1080, H = n === 1 ? 1240 : (n === 2 ? 1180 : 1100);
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var x = c.getContext('2d');
    var FONT = '"Noto Sans KR","Pretendard Variable",Pretendard,-apple-system,"Malgun Gothic",sans-serif';
    function f(size, weight) { return String(weight || 400) + ' ' + size + 'px ' + FONT; }
    function rr(px, py, pw, ph, r) {
      x.beginPath();
      x.moveTo(px + r, py); x.arcTo(px + pw, py, px + pw, py + ph, r); x.arcTo(px + pw, py + ph, px, py + ph, r);
      x.arcTo(px, py + ph, px, py, r); x.arcTo(px, py, px + pw, py, r); x.closePath();
    }
    x.fillStyle = '#F4F8FD'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#0F172A'; x.font = f(30, 900);
    x.fillText('서금사5구역', 64, 96);
    x.fillStyle = '#64748B'; x.font = f(22, 700);
    var sub = n === 1 ? '부산 정비구역 378곳 포지션' : (n === 2 ? '내 분담금 워터폴' : '공사비 민감도');
    x.fillText(sub, 64, 136);
    x.fillStyle = '#1688F0'; x.font = f(20, 800);
    x.fillText('2026.12. 기준 · 참고용', W - 320, 96);

    var y0 = 200;
    x.fillStyle = '#FFFFFF'; rr(48, y0 - 40, W - 96, H - y0 - 40, 36); x.fill();

    if (n === 1) {
      var rows = [
        { t: '세대수', v: '3,802세대 · 5위 / 378곳', pct: IG.hh.pct, a: '많은 편', b: '적은 편' },
        { t: '사업단계', v: '사업시행인가 · 뒤에 61곳', pct: IG.stage.pct, a: '착공·준공', b: '초기 단계' },
        { t: '역세권', v: '서동역 400m · 9위 / 36곳', pct: IG.sub.pct, a: '역 가까움', b: '먼 편' }
      ];
      rows.forEach(function (r, i) {
        var top = y0 + 40 + i * 300;
        x.fillStyle = '#0F172A'; x.font = f(34, 900); x.fillText(r.t, 96, top);
        x.fillStyle = '#64748B'; x.font = f(24, 700); x.fillText(r.v, 96, top + 42);
        x.fillStyle = '#E3EDF9'; rr(96, top + 76, W - 192, 26, 13); x.fill();
        var pos = 96 + (W - 192) * Math.min(100, Math.max(0, r.pct)) / 100;
        x.fillStyle = '#1688F0'; x.beginPath(); x.arc(pos, top + 89, 24, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#FFFFFF'; x.beginPath(); x.arc(pos, top + 89, 11, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#334155'; x.font = f(22, 700);
        x.fillText(r.a, 96, top + 140);
        x.textAlign = 'right'; x.fillText(r.b, W - 96, top + 140); x.textAlign = 'left';
        x.fillStyle = '#0B5FBD'; x.font = f(28, 900);
        x.fillText('상위 ' + r.pct + '%', 96, top + 196);
      });
      x.fillStyle = '#64748B'; x.font = f(20, 600);
      x.fillText('역세권은 상세 DB가 있는 36곳만 비교했습니다.', 96, H - 130);
    } else if (n === 2) {
      var w = igWater();
      var base = Math.max(w.price, w.total);
      var rows2 = [
        { k: '권리가액', v: w.right, c: '#1688F0' },
        { k: '분양가', v: w.price, c: '#0B5FBD' },
        { k: '추가분담금', v: w.add, c: '#E08B2D' },
        { k: '이자(추정)', v: w.interest, c: '#8C9AAC' },
        { k: '총 필요자금', v: w.total, c: '#0F172A' }
      ];
      rows2.forEach(function (r, i) {
        var top = y0 + 60 + i * 160;
        x.fillStyle = '#334155'; x.font = f(26, 800); x.fillText(r.k, 96, top);
        x.fillStyle = '#E9EFF7'; rr(96, top + 24, W - 520, 44, 12); x.fill();
        var wd = Math.max(20, (W - 520) * Math.min(1, r.v / base));
        x.fillStyle = r.c; rr(96, top + 24, wd, 44, 12); x.fill();
        x.fillStyle = '#0F172A'; x.font = f(30, 900); x.textAlign = 'right';
        x.fillText(eok(r.v) + '원', W - 96, top + 58); x.textAlign = 'left';
      });
      x.fillStyle = '#64748B'; x.font = f(20, 600);
      x.fillText('이자는 이주비 70% · 연 4.5% · 24개월 가정. 실제와 다를 수 있습니다.', 96, H - 150);
      x.fillText('분양가 84타입 6억 2,778만 원(2025.02 통지 기준)', 96, H - 112);
    } else {
      var v = Number(($('v185GvRange') || {}).value) || 0;
      var py = igPy();
      var add = v * 10000 * py;
      var w2 = igWater();
      x.fillStyle = '#64748B'; x.font = f(28, 800); x.fillText('평당 공사비 인상', 96, y0 + 60);
      x.fillStyle = '#0F172A'; x.font = f(84, 900); x.fillText('+' + v + '만 원', 96, y0 + 170);
      x.fillStyle = '#64748B'; x.font = f(28, 800); x.fillText('내 추가 분담금', 96, y0 + 280);
      x.fillStyle = '#C2410C'; x.font = f(80, 900); x.fillText('+' + eok(add) + '원', 96, y0 + 380);
      x.fillStyle = '#334155'; x.font = f(30, 800); x.fillText(igTypeK() + '타입 · ' + py + '평 기준', 96, y0 + 450);
      x.fillStyle = '#E9EFF7'; rr(96, y0 + 500, W - 192, 30, 15); x.fill();
      x.fillStyle = '#1688F0'; rr(96, y0 + 500, (W - 192) * Math.min(1, v / 150), 30, 15); x.fill();
      x.fillStyle = '#64748B'; x.font = f(26, 700);
      x.fillText('인상 후 추가 분담금 약 ' + eok(w2.add + add) + '원 · 이자 별도 약 ' + eok(w2.interest) + '원', 96, y0 + 600);
      x.fillStyle = '#94A3B8'; x.font = f(20, 600);
      x.fillText('평형 면적 × 평당 인상액 단순 가정 · 실제는 비례율·정산에 따라 다릅니다.', 96, H - 130);
    }

    x.fillStyle = '#94A3B8'; x.font = f(20, 600);
    x.fillText('서금사5구역 조합원 정보소통공간 · 참고용, 조합 공고·정관 우선', 64, H - 56);
    return c;
  }

  function igShare(n) {
    var c = igCanvas(n);
    var dataUrl = '', blob = null;
    try { dataUrl = c.toDataURL('image/png'); } catch (e) {}
    if (!dataUrl) return;
    var name = '서금사5구역-인포그래픽' + n + '-' + ymd().replace(/-/g, '') + '.png';
    var send = function () {
      if (window.SG5Share && window.SG5Share.preview) {
        window.SG5Share.preview({ dataUrl: dataUrl, blob: blob, name: name, shareTitle: '서금사5구역 인포그래픽' });
      } else {
        var a = document.createElement('a');
        a.href = dataUrl; a.download = name; document.body.appendChild(a); a.click();
        setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 800);
      }
    };
    try {
      c.toBlob(function (b) { blob = b; send(); }, 'image/png');
      setTimeout(function () { if (!blob) send(); }, 900);
    } catch (e) { send(); }
  }

  /* ═══════════════ 8. 본문 용어 탭 풀이 ═══════════════ */
  var TERMS = [];
  /* v191 — 확장 사전(window.SG5_GLOSSARY_EXTRA, 1,030개)을 먼저, 없으면 기존 GLOSSARY.
     두 사전의 키 형식이 같아 화면 코드는 그대로 쓴다. 합계 1,147개. */
  function termList() {
    var extra = window.SG5_GLOSSARY_EXTRA || {};
    var base = window.GLOSSARY || {};
    var seen = Object.create(null);
    TERMS = [];
    Object.keys(extra).concat(Object.keys(base)).forEach(function (k) {
      if (seen[k]) return;
      seen[k] = 1;
      var v = extra[k] || base[k];
      if (!v || k.length < 3) return;
      var def = '';
      if (Array.isArray(v.lines) && v.lines.length) {
        for (var i = 0; i < v.lines.length; i++) {
          var label = String(v.lines[i][0] || '');
          if (/한\s*줄|뜻|의미|개요/.test(label)) { def = v.lines[i][1]; break; }
        }
        if (!def) def = v.lines[0][1];
      }
      def = String(def || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      if (!def) return;
      TERMS.push({ t: k, d: def, c: v.cat || '' });
    });
    TERMS.sort(function (a, b) { return b.t.length - a.t.length; });
    TERM_RX = null;
  }
  /* v356 — 용어사전 확장 데이터(556KB)를 나중에 받으므로, 받은 뒤 목록을 다시 만든다. */
  window.sg5TermListRefresh = function () {
    function go() { try { termList(); } catch (e) {} }
    if (window.SG5Sched && window.SG5Sched.after) { if (!window.SG5Sched.after('v185terms', go, 60)) go(); }
    else go();
  };

  /* 1,147개를 한 번에 찾는 단일 정규식 — 노드마다 용어 1,147개를 돌지 않는다. */
  var TERM_RX = null;
  function termRx() {
    if (TERM_RX) return TERM_RX;
    var src = window.SG5_GLOSSARY_ALL_RX;
    if (!src) {
      var esc2 = window.sg5GlossaryEscape || function (x) { return String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
      var list = TERMS.map(function (x) { return esc2(x.t); }).sort(function (a, b) { return b.length - a.length; });
      src = list.join('|');
    }
    if (!src) return null;
    try { TERM_RX = new RegExp('(?:' + src + ')', 'g'); } catch (e) { TERM_RX = null; }
    return TERM_RX;
  }

  var TERM_HOSTS = [
    '#news .np-title', '#news .np-body', '#news .np-lead', '#news .np-sum',
    '#daily .dl-body', '#daily .dl-t',
    '#archive .arc-desc', '#archive .arc-title', '#archive .post-body',
    '#calc .input-label', '#calc .input-sub', '#calc .input-note', '#calc .v185-sub',
    '#infoDisclose .v185-dt-n', '#infoDisclose td', '#infoRequest .v185-sub',
    '#pollRead .v185-agenda dd', '#pollRead .section-desc',
    '#scheduleCal .sc-sub', '#progress .section-desc',
    '.v185-onb-d',
    /* v191 — 공고·Q&A·사업현황 카드·세금·이주비 계산기·인포그래픽·권리팩까지 확대 */
    '#docTimeline .dtl-card p', '#docTimeline .dtl-head span',
    '#sg5QaBox .qa-q', '#sg5QaBox .qa-a', '#sg5QaBox .section-desc',
    '#taxDiagnosis .section-desc', '#taxDiagnosis .tx-sub',
    '#fundPlan .section-desc', '#fundPlan .fp-note',
    '#rights .section-desc', '#rights .v2-note li',
    '#design .section-desc', '#location .section-desc'
  ];
  var TERM_TOTAL = 0;
  function termsOn() { return LSget(K.terms, '1') !== '0'; }

  function markTerms() {
    if (!termsOn()) return;
    if (document.documentElement.getAttribute('data-bighand') === '1') return;
    if (!TERMS.length) termList();
    if (!TERMS.length) return;
    var hosts = [];
    TERM_HOSTS.forEach(function (s) { qsa(s).forEach(function (el) { if (hosts.indexOf(el) < 0) hosts.push(el); }); });
    var idx = 0;
    hosts.slice(0, 160).forEach(function (host) {
      if (host.getAttribute('data-v185tm')) return;
      if (host.closest('#v185TermPop')) return;
      host.setAttribute('data-v185tm', '1');
      wrapHost(host, 3);
      idx++;
    });
  }

  function wrapHost(host, maxPer) {
    var nodes = [];
    (function walk(n) {
      for (var c = n.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3) { if (c.nodeValue && c.nodeValue.trim().length >= 3) nodes.push(c); }
        else if (c.nodeType === 1) {
          var tag = c.tagName;
          if (tag === 'A' || tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'SCRIPT' || tag === 'STYLE' || tag === 'SVG') continue;
          if (c.classList && c.classList.contains('v185-term')) continue;
          walk(c);
        }
      }
    })(host);

    var used = 0;
    var rx = termRx();
    if (!rx) return;
    nodes.forEach(function (node) {
      if (used >= maxPer) return;
      if (TERM_TOTAL > 220) return;
      var text = node.nodeValue;
      if (!text || text.length < 3) return;
      var out = null, last = 0, made = 0, m;
      rx.lastIndex = 0;
      while ((m = rx.exec(text))) {
        var term = m[0];
        if (!term) { rx.lastIndex++; continue; }
        var at = m.index;
        if (!out) out = document.createDocumentFragment();
        if (at > last) out.appendChild(document.createTextNode(text.slice(last, at)));
        var sp = document.createElement('span');
        sp.className = 'v185-term';
        sp.setAttribute('role', 'button');
        sp.setAttribute('tabindex', '0');
        sp.setAttribute('data-term', term);
        sp.textContent = term;
        out.appendChild(sp);
        last = at + term.length;
        made++; TERM_TOTAL++; used++;
        if (made >= 2 || used >= maxPer) break;
      }
      if (out) {
        if (last < text.length) out.appendChild(document.createTextNode(text.slice(last)));
        node.parentNode.replaceChild(out, node);
      }
    });
  }

  var popEl = null, popAt = 0;
  function closePop(force) {
    if (!popEl) return;
    if (!force && Date.now() - popAt < 500) return;
    popEl.classList.remove('on');
    popEl.style.display = 'none';
  }
  function openPop(termEl) {
    var t = termEl.getAttribute('data-term');
    var rec = null;
    for (var i = 0; i < TERMS.length; i++) if (TERMS[i].t === t) { rec = TERMS[i]; break; }
    if (!rec) return;
    if (!popEl) {
      popEl = document.createElement('div');
      popEl.id = 'v185TermPop';
      popEl.setAttribute('role', 'dialog');
      document.body.appendChild(popEl);
      popEl.addEventListener('click', function (e) {
        if (e.target.closest('.x')) { closePop(true); return; }
        var b = e.target.closest('[data-go-gloss]');
        if (b) {
          closePop();
          jump('faq');
          setTimeout(function () {
            var chip = null;
            try { chip = document.querySelector('.gloss-chip[data-term="' + t.replace(/"/g, '\\"') + '"]'); } catch (err) {}
            if (chip) { try { chip.click(); } catch (err2) {} }
          }, 620);
        }
      });
    }
    popEl.innerHTML = '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px">'
      + '<div><b>' + esc(rec.t) + '</b>' + (rec.c ? '<div style="margin-top:3px"><span class="v185-chip">' + esc(rec.c) + '</span></div>' : '') + '</div>'
      + '<button type="button" class="x" aria-label="닫기">✕</button></div>'
      + '<p>' + esc(rec.d) + '</p>'
      + '<div class="v185TermA"><button type="button" data-go-gloss="1">용어사전에서 더 보기 ›</button><span style="font-size:.62rem;color:#94a3b8;font-weight:700">참고용</span></div>';
    popEl.style.display = 'block';
    popEl.classList.add('on');
    popAt = Date.now();
    var r = termEl.getBoundingClientRect();
    var pw = Math.min(320, window.innerWidth * 0.88);
    var left = Math.min(window.innerWidth - pw - 10, Math.max(10, r.left + r.width / 2 - pw / 2));
    var top = r.bottom + 8;
    var h = popEl.offsetHeight || 160;
    if (top + h > window.innerHeight - 10) top = Math.max(10, r.top - h - 8);
    popEl.style.left = left + 'px';
    popEl.style.top = top + 'px';
  }

  function initTerms() {
    document.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('.v185-term') : null;
      if (t) { e.preventDefault(); openPop(t); return; }
      if (popEl && popEl.classList.contains('on') && !e.target.closest('#v185TermPop')) closePop(true);
    }, false);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closePop(true);
      if ((e.key === 'Enter' || e.key === ' ') && document.activeElement && document.activeElement.classList && document.activeElement.classList.contains('v185-term')) {
        e.preventDefault(); openPop(document.activeElement);
      }
    });
    window.addEventListener('scroll', function () { closePop(false); }, { passive: true });
    window.addEventListener('resize', function () { closePop(true); }, { passive: true });
  }

  /* ═══════════════ 9. 리퀴드 글래스 2.0 ═══════════════ */
  function lgGuard() {
    var html = document.documentElement;
    if (html.getAttribute('data-motion') === 'reduce') return false;
    if (html.getAttribute('data-contrast') === 'high') return false;
    return true;
  }
  function initLiquid() {
    var pending = 0, target = null, px = 0, py = 0;
    var active = null;
    function flush() {
      pending = 0;
      if (!target) return;
      var r = target.getBoundingClientRect();
      if (!r.width || !r.height) return;
      target.style.setProperty('--lgx', (((px - r.left) / r.width) * 100).toFixed(1) + '%');
      target.style.setProperty('--lgy', (((py - r.top) / r.height) * 100).toFixed(1) + '%');
    }
    function onDown(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      var el = e.target.closest ? e.target.closest('[data-lg],.v185-btn,.v184-btn,.an-my-cta,.v184-hub-btn') : null;
      if (!el) return;
      if (!el.hasAttribute('data-lg')) el.setAttribute('data-lg', '');
      if (!lgGuard()) return;
      active = el;
      el.classList.add('v185-lg-press');
      px = e.clientX; py = e.clientY; target = el;
      if (!pending) pending = requestAnimationFrame(flush);
    }
    function onMove(e) {
      if (!active || e.pointerType === 'mouse') return;
      px = e.clientX; py = e.clientY; target = active;
      if (!pending) pending = requestAnimationFrame(flush);
    }
    function onUp() {
      if (active) { active.classList.remove('v185-lg-press'); active = null; }
    }
    document.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('pointercancel', onUp, { passive: true });
    document.addEventListener('pointerleave', onUp, { passive: true });
    window.addEventListener('blur', onUp);
  }

  /* ═══════════════ 10. 설정 · 부팅 ═══════════════ */
  /* v187 — 설정 스위치는 `.sg5-switch.is-on` 이 켜진 모양이다.
     예전에는 클래스 `on` 을 붙여서 눌러도 회색 OFF 로 남아 있었다. */
  function syncSetSwitch(id, on) {
    var sw = $(id);
    if (!sw) return;
    sw.classList.toggle('is-on', !!on);
    sw.classList.remove('on');
    sw.setAttribute('aria-checked', on ? 'true' : 'false');
  }
  function syncSettingsSwitches() {
    syncSetSwitch('v185SetBhSwitch', bhOn());
    syncSetSwitch('v185SetTermSwitch', termsOn());
  }

  /* 용어 풀이 끄기 — 본문에 감싼 용어를 원래 글자로 되돌린다 */
  function unmarkTerms() {
    var spans = qsa('.v185-term');
    spans.forEach(function (sp) {
      var p = sp.parentNode;
      if (!p) return;
      p.replaceChild(document.createTextNode(sp.textContent), sp);
    });
    qsa('[data-v185tm]').forEach(function (el) { el.removeAttribute('data-v185tm'); });
    TERM_TOTAL = 0;
    closePop(true);
  }

  function injectSettings() {
    var backdrop = $('sg5SettingsBackdrop');
    if (!backdrop || $('v185SetSec')) return;
    var inner = backdrop.querySelector('.sg5-set-in');
    if (!inner) return;
    var sec = document.createElement('div');
    sec.className = 'sg5-set-sec';
    sec.id = 'v185SetSec';
    sec.innerHTML = '<div class="sg5-set-label">큰 글씨 · 처음 안내</div>'
      + '<button type="button" class="sg5-set-row" id="v185SetBhRow"><svg class="sg5-set-ic"><use href="#i-eye"></use></svg><span class="sg5-set-row-t">큰손 모드<span class="sg5-set-sub">글자 21px · 고대비 · 홈에 큰 버튼 3개</span></span><span class="sg5-switch" id="v185SetBhSwitch"></span></button>'
      + '<button type="button" class="sg5-set-row" id="v185SetOnbRow"><svg class="sg5-set-ic"><use href="#i-compass"></use></svg><span class="sg5-set-row-t">처음 안내 다시 하기<span class="sg5-set-sub">3문항 온보딩과 내 카드 3개를 새로 만듭니다</span></span><span class="sg5-set-chev">›</span></button>'
      + '<button type="button" class="sg5-set-row" id="v185SetTermRow"><svg class="sg5-set-ic"><use href="#i-book-open"></use></svg><span class="sg5-set-row-t">본문 용어 풀이<span class="sg5-set-sub">기사·공고의 용어를 눌러 뜻 보기</span></span><span class="sg5-switch" id="v185SetTermSwitch"></span></button>';

    var secs = qsa('.sg5-set-sec', inner);
    var target = null;
    secs.forEach(function (s) {
      var l = s.querySelector('.sg5-set-label');
      if (!target && l && /내 데이터|서비스\s*정보|접근성/.test(l.textContent || '')) target = s;
    });
    if (target) inner.insertBefore(sec, target); else inner.appendChild(sec);

    /* v187 — 리스너는 문서 위임(bindDelegates) 한 곳에만 건다.
       설정 화면이 다시 그려져도 항상 동작하고, 두 번 켜지지 않는다. */
    syncSettingsSwitches();
  }

  function buildAll() {
    var paneHome = $('pane-home');
    if (paneHome) {
      if (!$('v185Onb')) buildOnboard(paneHome);
      if (!$('v185MyCards')) buildMyCards($('rvMy') || paneHome.firstChild);
      if (!$('v185BigHand')) buildBigHand($('rvMy') || paneHome.firstChild);
    }
    if (!$('infoDisclose')) buildDisclose($('archive'));
    if (!$('infoRequest') && $('infoDisclose')) buildRequest($('infoDisclose'));
    if (!$('pollRead') && $('v4pollBoard')) buildPollRead($('v4pollBoard'));
    if (!$('infoGraphic') && $('calc')) buildInfographic($('calc'));
    try { renderOnboard(); } catch (e) {}
    try { renderMyCards(); } catch (e) {}
    try { renderBigHand(); } catch (e) {}
  }

  function bindDelegates() {
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;

      /* ── v187 설정 · 큰 글씨/처음 안내 섹션 (문서 위임) ── */
      if (t.closest('#v185SetBhRow')) { applyBigHand(!bhOn()); return; }
      if (t.closest('#v185SetOnbRow')) {
        LSdel(K.onb);
        var onbS = $('v185Onb');
        if (onbS) onbS.hidden = true;
        var onbC = $('v185MyCards');
        if (onbC) onbC.hidden = true;
        try { if (typeof window.sg5CloseSettings === 'function') window.sg5CloseSettings(); } catch (e0) {}
        jump('rvMy');
        setTimeout(function () { renderOnboard(); }, 300);
        return;
      }
      if (t.closest('#v185SetTermRow')) {
        var tOn = termsOn();
        LSset(K.terms, tOn ? '0' : '1');
        syncSetSwitch('v185SetTermSwitch', !tOn);
        if (!tOn) setTimeout(function () { try { markTerms(); } catch (e1) {} }, 160);
        else { try { unmarkTerms(); } catch (e2) {} }
        return;
      }

      var ob = t.closest('[data-ob]');
      if (ob && ob.closest('#v185Onb')) {
        var st = onbState();
        st[ob.getAttribute('data-ob')] = ob.getAttribute('data-v');
        onbSave(st);
        renderOnboard();
        return;
      }
      if (t.closest('#v185OnbNext')) {
        var s = onbState();
        var step = Math.min(2, Math.max(0, s.step));
        var picked = step === 0 ? s.own : (step === 1 ? s.band : s.cur);
        if (!picked) return;
        if (step === 2) { s.step = 0; onbSave(s); onbFinish(false); }
        else { s.step = step + 1; onbSave(s); renderOnboard(); }
        return;
      }
      if (t.closest('#v185OnbPrev')) {
        var s2 = onbState(); s2.step = Math.max(0, (Number(s2.step) || 0) - 1); onbSave(s2); renderOnboard(); return;
      }
      if (t.closest('#v185OnbSkip') || t.closest('#v185OnbClose')) { var s3 = onbState(); s3.step = 0; onbSave(s3); onbFinish(true); return; }
      if (t.closest('#v185OnbAgain')) {
        var c = $('v185MyCards'); if (c) c.hidden = true;
        reopenOnboard();
        return;
      }

      var mc = t.closest('[data-mc]');
      if (mc) {
        var g = mc.getAttribute('data-mc');
        if (g === 'my') {
          var r = bandOf(onbState().band);
          var inp = $('rvRight');
          if (inp && r.v > 0) {
            inp.value = Number(r.v).toLocaleString();
            var card = $('rvMy');
            if (card) card.classList.add('an-open');
            if (typeof window.anToggleMy === 'function') { try { window.anToggleMy(); } catch (e) {} }
            if (typeof window.rvEditMy === 'function') { try { window.rvEditMy(); } catch (e) {} }
          }
          jump('rvMy');
        } else jump(g);
        return;
      }

      var bh = t.closest('[data-bh]');
      if (bh) { jump(bh.getAttribute('data-bh')); return; }
      if (t.closest('#v185BhSpeak')) {
        if (window.speechSynthesis && window.speechSynthesis.speaking) { try { window.speechSynthesis.cancel(); } catch (e) {} return; }
        speak(); return;
      }
      if (t.closest('#v185BhOff')) { applyBigHand(false); renderMyCards(); return; }
    }, false);
  }

  /* v378 — 검색·자주 쓰는 메뉴에서 `처음 안내`(id v185Onb)로 오는 길은
     이제 홈 안의 카드가 아니라 시트다. 그 이동을 시트 열기로 바꾼다. */
  function wrapOnbJump() {
    var f = window.sg5JumpTo;
    if (typeof f !== 'function' || f.__v378Onb) return;
    var g = function (id, opts) {
      if (id === 'v185Onb') { reopenOnboard(); return; }
      return f.apply(this, arguments);
    };
    g.__v378Onb = 1;
    window.sg5JumpTo = g;
  }

  function boot() {
    try { injectCss(); } catch (e) {}
    try { bindDelegates(); } catch (e) {}
    /* 설정을 열 때마다 스위치를 저장값과 맞춘다 */
    try {
      var openSet = window.sg5OpenSettings;
      if (typeof openSet === 'function' && !openSet.__v185Wrapped) {
        var wrappedSet = function () {
          var r = openSet.apply(this, arguments);
          try { syncSettingsSwitches(); } catch (e0) {}
          return r;
        };
        wrappedSet.__v185Wrapped = 1;
        window.sg5OpenSettings = wrappedSet;
      }
    } catch (e1) {}
    try { initTerms(); } catch (e) {}
    try { initLiquid(); } catch (e) {}
    try { buildAll(); } catch (e) {}
    try { injectSettings(); } catch (e) {}
    if (bhOn()) { try { applyBigHand(true); } catch (e) {} }
    try { termList(); } catch (e) {}
    [500, 1400, 2800, 4600].forEach(function (ms) {
      setTimeout(function () {
        try { buildAll(); } catch (e) {}
        try { injectSettings(); } catch (e) {}
        try { markTerms(); } catch (e) {}
      }, ms);
    });
    setTimeout(function () { try { markTerms(); } catch (e) {} }, 6000);
    [300, 1200, 2600].forEach(function (ms) { setTimeout(function () { try { wrapOnbJump(); } catch (e) {} }, ms); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 90); });
  else setTimeout(boot, 90);
})();
