/* ═══════════════════════════════════════════════════════════════════════════
   v260 · R6 2차 ⑧ 앱 잠금 — "폰을 잠깐 빌려줄 때"
   ───────────────────────────────────────────────────────────────────────────
   · 설정 › 화면·앱 설정 맨 위 새 행 #sg5SetLockRow (스위치)
   · 4자리 PIN 설정/해제 · 백업 코드(8자리) · 3분 비활성 자동 잠금
   · 다른 앱에 다녀오면 즉시 가림(1분 이상이면 PIN) · 전역 오버레이 #sg5Lock
   · 저장은 이 기기 localStorage('sg5_lock_v1')뿐 — 서버로 보내지 않는다.
   · 화면에 고정 표기: "이 잠금은 화면을 가리는 기능이며 기기 저장 데이터를
     암호화하지 않습니다" (과장 금지 — 실제로 암호화하지 않는다)
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v260lock) return;
  window.__sg5v260lock = 1;

  var D = document;
  var KEY = 'sg5_lock_v1';
  var IDLE_MS = 3 * 60 * 1000;     /* 3분 비활성 → 잠금 */
  var AWAY_MS = 60 * 1000;         /* 다른 앱에 1분 이상 다녀오면 PIN */
  var FIXED_NOTE = '이 잠금은 화면을 가리는 기능이며 기기 저장 데이터를 암호화하지 않습니다';

  function $(id) { return D.getElementById(id); }
  function mk(tag, cls) { var el = D.createElement(tag); if (cls) el.className = cls; return el; }
  function haptic(ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 6); } catch (e) {} }
  function safe(n, fn) { try { return fn(); } catch (e) { if (window.console && console.warn) console.warn('[v260lock] ' + n, e && e.message); } }

  /* 4자리 화면 잠금용 해시 — 암호화가 아니다(화면을 가리는 기능). */
  function hash(s) {
    var x = 5381;
    for (var i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) >>> 0;
    return x.toString(36) + '.' + s.length;
  }
  function newSalt() {
    var a = 'abcdefghijklmnopqrstuvwxyz0123456789', s = '';
    for (var i = 0; i < 8; i++) s += a.charAt(Math.floor(Math.random() * a.length));
    return s;
  }
  function newBackup() {
    var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 8; i++) s += a.charAt(Math.floor(Math.random() * a.length));
    return s.slice(0, 4) + '-' + s.slice(4);
  }

  var L = { on: false, salt: '', pin: '', bk: '', at: 0 };
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && typeof s === 'object' && s.pin) {
        L.on = !!s.on; L.salt = String(s.salt || ''); L.pin = String(s.pin);
        L.bk = String(s.bk || ''); L.at = Number(s.at) || 0;
      }
    } catch (e) {}
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) {}
  }
  function check(pin) { return !!L.salt && hash(L.salt + pin) === L.pin; }

  /* ═══ 스타일 ═══════════════════════════════════════════════════════════ */
  var CSS = `
/* ── 설정 행 ────────────────────────────────────────────────────────────── */
html:root body #sg5SetLockRow .sg5-set-row-t{ display:block; }
html:root body .v260-lock-sub{
  display: block; margin-top: 2px; font-size: .66rem; font-weight: 600; line-height: 1.4;
  color: #94A3B8; letter-spacing: -.01em; word-break: keep-all;
}
html[data-theme="dark"] body .v260-lock-sub{ color: #8A94A3; }

/* ── 시트(설정·해제) ────────────────────────────────────────────────────── */
html:root body .v260-lock-back{
  position: fixed; inset: 0; z-index: 2147483100; display: flex; align-items: flex-end;
  justify-content: center; background: rgba(8,14,24,.42);
  -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
  opacity: 0; pointer-events: none; transition: opacity .22s ease;
}
html:root body .v260-lock-back.is-open{ opacity: 1; pointer-events: auto; }
html:root body .v260-lock-sheet{
  width: 100%; max-width: 460px; margin: 0 6px 6px; border-radius: 24px 24px 18px 18px;
  background: #fff; color: #0F172A; padding: 10px 16px calc(16px + env(safe-area-inset-bottom));
  box-shadow: 0 -10px 40px rgba(8,20,40,.24); transform: translateY(14px);
  transition: transform .26s cubic-bezier(.22,1,.36,1);
}
html:root body .v260-lock-back.is-open .v260-lock-sheet{ transform: none; }
html[data-theme="dark"] body .v260-lock-sheet{ background: #171C23; color: #E8EEF6; }
html:root body .v260-lock-grab{ display: block; width: 38px; height: 4px; margin: 2px auto 10px; border-radius: 999px; background: rgba(120,120,128,.34); }
html:root body .v260-lock-h{ display: flex; align-items: center; gap: 8px; margin-bottom: 2px; }
html:root body .v260-lock-h b{ flex: 1; font-size: 1rem; font-weight: 800; letter-spacing: -.035em; }
html:root body .v260-lock-x{
  width: 30px; height: 30px; border: 0; border-radius: 999px; background: rgba(120,120,128,.14);
  color: inherit; font: inherit; font-size: .9rem; font-weight: 700; cursor: pointer;
}
html:root body .v260-lock-p{ margin: 4px 0 0; font-size: .72rem; font-weight: 600; line-height: 1.5; color: #64748B; letter-spacing: -.02em; word-break: keep-all; }
html[data-theme="dark"] body .v260-lock-p{ color: #9AA6B4; }
html:root body .v260-lock-dots{ display: flex; justify-content: center; gap: 14px; margin: 16px 0 10px; }
html:root body .v260-lock-dots i{
  width: 13px; height: 13px; border-radius: 50%; border: 1.6px solid rgba(120,120,128,.55);
  transition: background .14s ease, transform .14s ease;
}
html:root body .v260-lock-dots i.on{ background: currentColor; border-color: currentColor; transform: scale(1.08); }
html:root body .v260-lock-msg{
  min-height: 18px; margin: 0 0 4px; text-align: center; font-size: .66rem; font-weight: 800;
  letter-spacing: -.02em; color: #B4453C;
}
html:root body .v260-lock-msg.ok{ color: #157A37; }
html:root body .v260-pad{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
html:root body .v260-pad button{
  height: 52px; border: 0; border-radius: 14px; background: rgba(120,120,128,.12);
  color: inherit; font: inherit; font-size: 1.24rem; font-weight: 700; letter-spacing: -.02em;
  cursor: pointer; -webkit-tap-highlight-color: transparent; font-variant-numeric: tabular-nums;
}
html:root body .v260-pad button:active{ background: rgba(120,120,128,.26); transform: scale(.97); }
html:root body .v260-pad button.fn{ font-size: .72rem; font-weight: 800; background: transparent; }
html:root body .v260-lock-note{
  margin: 12px 0 0; padding-top: 10px; border-top: 1px solid rgba(120,120,128,.2);
  font-size: .62rem; font-weight: 600; line-height: 1.5; color: #7A8797; letter-spacing: -.01em; word-break: keep-all;
}
html[data-theme="dark"] body .v260-lock-note{ color: #8A94A3; border-top-color: rgba(255,255,255,.1); }
html:root body .v260-lock-note b{ color: inherit; font-weight: 900; }
html:root body .v260-lock-btn{
  display: flex; align-items: center; justify-content: center; gap: 6px; width: 100%; min-height: 48px;
  margin-top: 10px; border: 0; border-radius: 14px; cursor: pointer;
  background: linear-gradient(135deg, #1688F0, #0B63C4); color: #fff;
  font: inherit; font-size: .8rem; font-weight: 800; letter-spacing: -.02em;
}
html:root body .v260-lock-btn.ghost{ background: rgba(120,120,128,.14); color: inherit; }
html:root body .v260-lock-btn.danger{ background: rgba(196,58,48,.12); color: #B4453C; }
html:root body .v260-lock-bk{
  margin: 12px 0 0; padding: 13px; border-radius: 14px; text-align: center;
  border: 1px dashed rgba(22,136,240,.4); background: rgba(22,136,240,.07);
}
html:root body .v260-lock-bk b{ display: block; font-size: 1.5rem; font-weight: 800; letter-spacing: .12em; font-variant-numeric: tabular-nums; }
html:root body .v260-lock-bk span{ display: block; margin-top: 4px; font-size: .6rem; font-weight: 700; color: #64748B; }
html[data-theme="dark"] body .v260-lock-bk span{ color: #9AA6B4; }
html:root body .v260-lock-in{
  width: 100%; height: 46px; margin-top: 10px; padding: 0 12px; border-radius: 12px;
  border: 1px solid rgba(120,120,128,.4); background: transparent; color: inherit;
  font: inherit; font-size: 1rem; font-weight: 800; letter-spacing: .14em; text-align: center;
  text-transform: uppercase;
}
html:root body .v260-lock-in:focus{ outline: 2px solid #1688F0; outline-offset: 1px; }

/* ── 잠금 오버레이 ──────────────────────────────────────────────────────── */
html:root body #sg5Lock{
  position: fixed; inset: 0; z-index: 2147483400; display: none;
  flex-direction: column; align-items: center; justify-content: center;
  padding: 18px 22px calc(18px + env(safe-area-inset-bottom));
  background: rgba(245,248,252,.72);
  -webkit-backdrop-filter: blur(26px) saturate(160%); backdrop-filter: blur(26px) saturate(160%);
  color: #0F172A;
}
html[data-theme="dark"] body #sg5Lock{ background: rgba(6,10,16,.72); color: #E8EEF6; }
html:root body #sg5Lock.is-on{ display: flex; }
html:root body #sg5Lock.is-cover{ background: rgba(245,248,252,.9); }
html[data-theme="dark"] body #sg5Lock.is-cover{ background: rgba(6,10,16,.9); }
html:root body .v260-k-ic{
  width: 54px; height: 54px; border-radius: 18px; display: flex; align-items: center; justify-content: center;
  background: rgba(120,120,128,.14); color: #1688F0; margin-bottom: 10px;
}
html[data-theme="dark"] body .v260-k-ic{ color: #7FC4FF; }
html:root body #sg5Lock h2{ margin: 0; font-size: 1.05rem; font-weight: 800; letter-spacing: -.04em; }
html:root body #sg5Lock .v260-k-sub{ margin: 3px 0 0; font-size: .66rem; font-weight: 700; color: #64748B; }
html[data-theme="dark"] body #sg5Lock .v260-k-sub{ color: #9AA6B4; }
html:root body #sg5Lock .v260-k-panel{ width: 100%; max-width: 330px; margin-top: 12px; }
html:root body #sg5Lock .v260-k-foot{ margin-top: 14px; max-width: 330px; text-align: center; font-size: .58rem; font-weight: 600; line-height: 1.5; color: #7A8797; }
html[data-theme="dark"] body #sg5Lock .v260-k-foot{ color: #8A94A3; }
html:root body #sg5Lock .v260-k-forgot{
  margin-top: 10px; border: 0; background: transparent; color: #1688F0; font: inherit;
  font-size: .66rem; font-weight: 800; text-decoration: underline; cursor: pointer;
}
html[data-theme="dark"] body #sg5Lock .v260-k-forgot{ color: #7FC4FF; }
html:root body .v260-shake{ animation: v260shake .38s cubic-bezier(.36,.07,.19,.97) both; }
@keyframes v260shake{
  10%, 90%{ transform: translateX(-2px); }
  20%, 80%{ transform: translateX(4px); }
  30%, 50%, 70%{ transform: translateX(-6px); }
  40%, 60%{ transform: translateX(6px); }
}
@media (prefers-reduced-motion: reduce){
  html:root body .v260-lock-back, html:root body .v260-lock-sheet, html:root body .v260-shake{ transition: none !important; animation: none !important; }
}
`;

  function injectCss() {
    var el = $('sg5V260LockCss');
    if (!el) { el = mk('style'); el.id = 'sg5V260LockCss'; (D.head || D.documentElement).appendChild(el); }
    if (el.getAttribute('data-v') !== 'v260') { el.textContent = CSS; el.setAttribute('data-v', 'v260'); }
  }

  /* ═══ 설정 행 ═══════════════════════════════════════════════════════════ */
  function ensureRow() {
    if ($('sg5SetLockRow')) return;
    var theme = $('sg5SetThemeRow');
    if (!theme || !theme.parentNode) return;
    var row = mk('button', 'sg5-set-row');
    row.type = 'button';
    row.id = 'sg5SetLockRow';
    row.innerHTML = '<svg class="sg5-set-ic"><use href="#i-lock"></use></svg>'
      + '<span class="sg5-set-row-t">앱 잠금'
      + '<span class="v260-lock-sub">화면을 가리는 기능입니다 · 기기 저장 데이터를 암호화하지 않습니다</span>'
      + '</span><span class="sg5-switch" id="sg5SetLockSwitch"></span>';
    theme.parentNode.insertBefore(row, theme);
    row.addEventListener('click', function (e) {
      e.preventDefault();
      haptic();
      if (L.on) openOptions(); else openSetup();
    });
    syncRow();
  }

  function syncRow() {
    var sw = $('sg5SetLockSwitch');
    if (sw) sw.classList.toggle('is-on', !!L.on);
  }

  /* ═══ 시트 ═════════════════════════════════════════════════════════════ */
  var MODE = 'setup';       /* setup | confirm | done | options | backup */
  var buf = '', first = '', wrong = 0;

  function sheet() {
    var el = $('sg5LockSheet');
    if (el) return el;
    el = mk('div', 'v260-lock-back');
    el.id = 'sg5LockSheet';
    el.setAttribute('role', 'dialog');
    /* aria-modal 은 붙이지 않는다 — v222 줌 모프가 [aria-modal] 겹침 화면을
       카드 자리에서 축소·확대하는데, 빠르게 닫고 다시 열면 그 변환이 남아
       시트가 화면 밖에 멈추는 사례가 있었다(검증 중 재현). */
    el.setAttribute('aria-label', '앱 잠금 설정');
    el.innerHTML = '<div class="v260-lock-sheet" id="v260LockSheetIn"></div>';
    D.body.appendChild(el);
    el.addEventListener('click', function (e) {
      if (e.target === el) closeSheet();
    });
    D.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && el.classList.contains('is-open')) closeSheet();
    });
    el.addEventListener('click', onSheetClick);
    el.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'v260LockBkIn') {
        var v = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
        e.target.value = v.length > 4 ? v.slice(0, 4) + '-' + v.slice(4) : v;
      }
    });
    return el;
  }

  function openSheet(html) {
    var el = sheet();
    var inner = $('v260LockSheetIn');
    inner.innerHTML = html;
    /* 이전 모프가 남긴 인라인 변환을 지우고 우리 CSS 위치로 돌린다 */
    inner.style.transform = ''; inner.style.animation = '';
    inner.style.opacity = ''; inner.style.willChange = '';
    el.classList.add('is-open');
  }
  function closeSheet() {
    var el = $('sg5LockSheet');
    if (el) el.classList.remove('is-open');
  }

  function dotsHtml(n) {
    var s = '';
    for (var i = 0; i < 4; i++) s += '<i class="' + (i < n ? 'on' : '') + '"></i>';
    return s;
  }
  function padHtml(prefix) {
    var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];
    return '<div class="v260-pad" data-pad="' + prefix + '">' + keys.map(function (k) {
      if (k === '') return '<span></span>';
      if (k === 'del') return '<button type="button" class="fn" data-k="del" aria-label="한 자리 지우기">지우기</button>';
      return '<button type="button" data-k="' + k + '" aria-label="' + k + '">' + k + '</button>';
    }).join('') + '</div>';
  }

  function openSetup() {
    MODE = 'setup'; buf = ''; first = ''; wrong = 0;
    openSheet(
      '<span class="v260-lock-grab" aria-hidden="true"></span>'
      + '<div class="v260-lock-h"><b>앱 잠금 — 4자리 숫자</b><button type="button" class="v260-lock-x" data-lx="1" aria-label="닫기">✕</button></div>'
      + '<p class="v260-lock-p">폰을 잠깐 빌려줄 때 금액·서류를 가립니다. 숫자 4개를 정해 주세요.</p>'
      + '<div class="v260-lock-dots" id="v260LockDots" aria-hidden="true">' + dotsHtml(0) + '</div>'
      + '<p class="v260-lock-msg" id="v260LockMsg" aria-live="polite"></p>'
      + padHtml('sheet')
      + '<p class="v260-lock-note">' + FIXED_NOTE + '. 잊으면 <b>백업 코드</b>로 열 수 있으니, 다음 화면의 코드를 꼭 적어 두세요.</p>'
    );
  }

  function openConfirm() {
    MODE = 'confirm'; buf = '';
    openSheet(
      '<span class="v260-lock-grab" aria-hidden="true"></span>'
      + '<div class="v260-lock-h"><b>한 번 더 입력</b><button type="button" class="v260-lock-x" data-lx="1" aria-label="닫기">✕</button></div>'
      + '<p class="v260-lock-p">방금 정한 숫자 4개를 다시 눌러 주세요.</p>'
      + '<div class="v260-lock-dots" id="v260LockDots" aria-hidden="true">' + dotsHtml(0) + '</div>'
      + '<p class="v260-lock-msg" id="v260LockMsg" aria-live="polite"></p>'
      + padHtml('sheet')
    );
  }

  function openDone(code) {
    MODE = 'done';
    L.bk = code; L.on = true; L.at = Date.now(); save();
    openSheet(
      '<span class="v260-lock-grab" aria-hidden="true"></span>'
      + '<div class="v260-lock-h"><b>잠금을 걸었습니다</b><button type="button" class="v260-lock-x" data-lx="1" aria-label="닫기">✕</button></div>'
      + '<p class="v260-lock-p">잊어버렸을 때 쓰는 <b>백업 코드</b>입니다. 적어 두거나 복사해 두세요. 이 코드를 아는 사람은 잠금을 열 수 있습니다.</p>'
      + '<div class="v260-lock-bk"><b>' + code + '</b><span>백업 해제 코드 · 이 기기에만 저장</span></div>'
      + '<button type="button" class="v260-lock-btn" data-lx2="copy">백업 코드 복사</button>'
      + '<button type="button" class="v260-lock-btn ghost" data-lx="1">확인</button>'
      + '<p class="v260-lock-note">' + FIXED_NOTE + '. 3분 동안 그대로 두거나 다른 앱에 1분 이상 다녀오면 다시 잠깁니다.</p>'
    );
    syncRow();
  }

  function openOptions() {
    MODE = 'options';
    openSheet(
      '<span class="v260-lock-grab" aria-hidden="true"></span>'
      + '<div class="v260-lock-h"><b>앱 잠금 켜짐</b><button type="button" class="v260-lock-x" data-lx="1" aria-label="닫기">✕</button></div>'
      + '<p class="v260-lock-p">지금 잠그거나, 잠금을 끌 수 있습니다.</p>'
      + '<button type="button" class="v260-lock-btn" data-lx2="locknow">지금 잠그기</button>'
      + '<button type="button" class="v260-lock-btn ghost" data-lx2="change">4자리 숫자 바꾸기</button>'
      + '<button type="button" class="v260-lock-btn danger" data-lx2="off">잠금 끄기</button>'
      + '<p class="v260-lock-note">' + FIXED_NOTE + '. 잠금을 끄면 백업 코드도 함께 지워집니다.</p>'
    );
  }

  function openBackup() {
    MODE = 'backup'; buf = '';
    openSheet(
      '<span class="v260-lock-grab" aria-hidden="true"></span>'
      + '<div class="v260-lock-h"><b>백업 코드로 열기</b><button type="button" class="v260-lock-x" data-lx="1" aria-label="닫기">✕</button></div>'
      + '<p class="v260-lock-p">설정할 때 적어 둔 8자리 코드를 넣으면 잠금이 풀리고 <b>잠금도 꺼집니다</b>.</p>'
      + '<input id="v260LockBkIn" class="v260-lock-in" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" placeholder="XXXX-XXXX" aria-label="백업 코드 8자리">'
      + '<p class="v260-lock-msg" id="v260LockMsg" aria-live="polite"></p>'
      + '<button type="button" class="v260-lock-btn" data-lx2="bkgo">잠금 풀기</button>'
    );
  }

  function setMsg(t, ok) {
    var m = $('v260LockMsg');
    if (!m) return;
    m.textContent = t || '';
    m.className = 'v260-lock-msg' + (ok ? ' ok' : '');
  }
  function paintDots() {
    var d = $('v260LockDots');
    if (d) d.innerHTML = dotsHtml(buf.length);
  }
  function shake(el) {
    var box = el || $('v260LockSheetIn');
    if (!box) return;
    box.classList.remove('v260-shake');
    void box.offsetWidth;
    box.classList.add('v260-shake');
    setTimeout(function () { box.classList.remove('v260-shake'); }, 420);
  }

  function acceptDigits() {
    if (MODE === 'setup') {
      first = buf; buf = '';
      openConfirm();
      return;
    }
    if (MODE === 'confirm') {
      if (buf === first) {
        var salt = newSalt();
        L.salt = salt;
        L.pin = hash(salt + buf);
        openDone(newBackup());
      } else {
        buf = ''; first = '';
        setMsg('숫자가 달랐습니다. 처음부터 다시 정해 주세요.');
        shake();
        haptic(20);
        openSetup();
        setMsg('숫자가 달랐습니다. 처음부터 다시 정해 주세요.');
      }
      return;
    }
    if (MODE === 'unlock' || MODE === 'cover') {
      if (check(buf)) {
        buf = '';
        unlockScreen();
      } else {
        buf = '';
        wrong++;
        paintDots();
        setMsg(wrong >= 3 ? '다시 확인해 주세요. 잊었다면 아래 백업 코드를 쓰세요.' : '숫자가 맞지 않습니다.');
        shake($('v260KPanel'));
        haptic(24);
      }
    }
  }

  function pressDigit(k) {
    if (k === 'del') {
      buf = buf.slice(0, -1);
      paintDots();
      return;
    }
    if (!/^[0-9]$/.test(k)) return;
    if (buf.length >= 4) return;
    buf += k;
    paintDots();
    haptic(3);
    if (buf.length === 4) setTimeout(acceptDigits, 90);
  }

  function onSheetClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-lx]')) { closeSheet(); return; }
    var act = t.closest('[data-lx2]');
    if (act) {
      var k = act.getAttribute('data-lx2');
      if (k === 'copy') {
        copyText(L.bk || '');
        haptic();
        var btn = t.closest('[data-lx2]');
        if (btn) btn.textContent = '복사했습니다';
        return;
      }
      if (k === 'locknow') { closeSheet(); setTimeout(function () { lockScreen(false); }, 200); return; }
      if (k === 'change') { first = ''; openSetup(); return; }
      if (k === 'off') {
        L.on = false; L.pin = ''; L.bk = ''; L.salt = ''; save();
        syncRow(); closeSheet();
        toast('앱 잠금을 껐습니다.');
        return;
      }
      if (k === 'bkgo') {
        var inp = $('v260LockBkIn');
        var code = inp ? inp.value : '';
        if (L.bk && code && code.toUpperCase().replace(/[^A-Z0-9]/g, '') === String(L.bk).replace(/[^A-Z0-9]/g, '')) {
          L.on = false; L.pin = ''; L.bk = ''; L.salt = ''; save();
          syncRow(); closeSheet(); unlockScreen();
          toast('백업 코드로 잠금을 풀었습니다. 새 숫자를 정하려면 설정에서 다시 켜세요.');
        } else {
          setMsg('코드가 맞지 않습니다. 대소문자와 8자리를 확인해 주세요.');
          haptic(20);
        }
        return;
      }
    }
    var pad = t.closest('[data-pad]');
    if (pad) {
      var b = t.closest('[data-k]');
      if (b) pressDigit(b.getAttribute('data-k'));
    }
  }

  function copyText(text) {
    function legacy() {
      try {
        var ta = D.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        D.body.appendChild(ta); ta.select();
        var ok = D.execCommand('copy'); D.body.removeChild(ta); return ok;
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
  function toast(msg) {
    var el = $('sg5V260Toast');
    if (!el) {
      el = mk('div', 'sg5a-toast');
      el.id = 'sg5V260Toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      D.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(window.__sg5v260Tt);
    window.__sg5v260Tt = setTimeout(function () { el.classList.remove('is-on'); }, 2800);
  }

  /* ═══ 잠금 화면 ═════════════════════════════════════════════════════════ */
  function overlay() {
    var el = $('sg5Lock');
    if (el) return el;
    el = mk('div', '');
    el.id = 'sg5Lock';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', '앱 잠금');
    /* aria-modal 은 붙이지 않는다 — v166 뒤로가기 관리자가 [aria-modal] 화면이
       닫힐 때 history.back() 을 부르기 때문에, 잠금을 풀면 앱 밖으로 나가버린다. */
    D.body.appendChild(el);
    el.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('[data-kforgot]')) { closeSheet(); openBackup(); return; }
      var pad = t.closest('[data-pad]');
      if (pad) {
        var b = t.closest('[data-k]');
        if (b) pressDigit(b.getAttribute('data-k'));
      }
    });
    return el;
  }

  function renderLock(cover) {
    var el = overlay();
    el.classList.toggle('is-cover', !!cover);
    el.innerHTML = '<div class="v260-k-ic">' + '<svg aria-hidden="true" focusable="false" style="width:24px;height:24px"><use href="#i-lock"></use></svg>' + '</div>'
      + '<h2>' + (cover ? '가려 두었습니다' : '잠겨 있습니다') + '</h2>'
      + '<p class="v260-k-sub">' + (cover ? '돌아오면 다시 확인합니다' : '4자리 숫자를 눌러 주세요') + '</p>'
      + '<div class="v260-k-panel" id="v260KPanel">'
      + '<div class="v260-lock-dots" id="v260LockDots" aria-hidden="true">' + dotsHtml(buf.length) + '</div>'
      + '<p class="v260-lock-msg" id="v260LockMsg" aria-live="polite"></p>'
      + (cover ? '' : padHtml('lock'))
      + '</div>'
      + (cover ? '' : '<button type="button" class="v260-k-forgot" data-kforgot="1">숫자를 잊었어요 — 백업 코드 사용</button>')
      + '<p class="v260-k-foot">' + FIXED_NOTE + '</p>';
    el.classList.add('is-on');
    try { D.body.style.overflow = 'hidden'; } catch (e) {}
  }

  function lockScreen(cover) {
    if (!L.on) return;
    MODE = cover ? 'cover' : 'unlock';
    buf = '';
    renderLock(!!cover);
  }

  function unlockScreen() {
    var el = $('sg5Lock');
    if (el) { el.classList.remove('is-on'); el.classList.remove('is-cover'); el.innerHTML = ''; }
    MODE = '';
    buf = '';
    try { D.body.style.overflow = ''; } catch (e) {}
    lastAct = Date.now();
    touchActivity();          /* 풀고 나서도 3분 자동 잠금은 계속 */
  }

  /* ═══ 자동 잠금 · 앱 전환 ═══════════════════════════════════════════════ */
  var lastAct = Date.now();
  var idleTimer = 0;
  var hiddenAt = 0;

  function touchActivity() {
    lastAct = Date.now();
    if (!L.on || MODE === 'unlock') return;
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () {
      if (L.on && D.visibilityState === 'visible' && !sheetOpen()) lockScreen(false);
    }, IDLE_MS);
  }

  function sheetOpen() {
    var s = $('sg5LockSheet');
    return !!(s && s.classList.contains('is-open'));
  }

  function onVisible() {
    if (!L.on) return;
    if (D.visibilityState === 'hidden') {
      hiddenAt = Date.now();
      lockScreen(true);          /* 앱 전환 순간 바로 가린다 */
      return;
    }
    var away = hiddenAt ? Date.now() - hiddenAt : 0;
    hiddenAt = 0;
    if (away >= AWAY_MS) { lockScreen(false); return; }
    if (MODE === 'cover') unlockScreen();   /* 잠깐 다녀온 경우엔 가림만 풀고 계속 */
    touchActivity();
  }

  /* ═══ 시작 ══════════════════════════════════════════════════════════════ */
  function boot() {
    injectCss();
    ensureRow();
    load();
    syncRow();
    /* 저장된 잠금이 있으면 열자마자 가린다 — 단, 한 번만.
       (늦게 도는 boot 재시도가 사용자가 푼 잠금을 다시 걸지 않도록) */
    if (L.on && !boot.locked) {
      boot.locked = 1;
      lockScreen(false);
    }
    if (L.on) touchActivity();
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  [900, 1800, 3200, 5200, 8000].forEach(function (ms) {
    setTimeout(function () { safe('late', boot); }, ms);
  });

  ['touchstart', 'mousedown', 'keydown', 'wheel', 'scroll'].forEach(function (k) {
    D.addEventListener(k, touchActivity, { passive: true, capture: true });
  });
  D.addEventListener('visibilitychange', onVisible);
  window.addEventListener('focus', function () {
    if (D.visibilityState === 'visible' && L.on && MODE === 'cover') {
      if (hiddenAt && Date.now() - hiddenAt >= AWAY_MS) lockScreen(false);
      else unlockScreen();
      hiddenAt = 0;
    }
  });
  window.addEventListener('blur', function () {
    if (L.on && D.visibilityState === 'visible') { hiddenAt = Date.now(); lockScreen(true); }
  });

  /* 다른 모듈·검증에서 상태를 확인할 수 있게 (비밀값은 내보내지 않는다) */
  window.SG5Lock = {
    on: function () { return !!L.on; },
    lock: function () { lockScreen(false); },
    open: function () { if (L.on) openOptions(); else openSetup(); },
    state: function () { return { mode: MODE, on: !!L.on, idleMs: IDLE_MS, awayMs: AWAY_MS }; }
  };
})();
