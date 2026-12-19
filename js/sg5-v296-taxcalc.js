/* ═══════════════════════════════════════════════════════════════════════════
   v296 · 입주권 취득세 · 양도세 계산기  (#taxCalc)
   ───────────────────────────────────────────────────────────────────────────
   · 1번 탭 — 취득세: 멸실 전(주택 1~3% 또는 다주택 중과 8.4~13.4%) vs
     멸실 후(토지분 4.6% 단일세율)를 같은 매매가로 나란히 비교한다.
   · 2번 탭 — 양도세: 인가 전 차익(장특공제 대상)과 인가 후 차익(프리미엄)을
     안분하고 1세대 1주택 비과세·12억 초과분 과세를 반영해 추정한다.
   · 카톡 공유: 노란 버튼 → 미리보기 모달 → 카톡으로 보내기(페이지 공유 경로
     sg5ShareLinkVia = 전용 앱·카톡 인앱은 인텐트, 브라우저는 OS 공유 시트).
   · 사용자 지시: 진동(navigator.vibrate) 없음 · 숫자 카운트업 애니메이션 없음.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v296tax) return;
  window.__sg5v296tax = 1;

  var D = document;
  var KEY = 'sg5_taxcalc_v1';
  /* v484 — 공유 주소는 지금 접속한 살아 있는 주소(끝 / 없이) */
  var PAGE = ((typeof window.sg5LiveBase === 'function') ? window.sg5LiveBase() : 'https://kikikikida-source.github.io/seogeumsa5-guide/').replace(/\/$/, '');

  function $(id) { return D.getElementById(id); }
  function qsa(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function dig(v) { var s = String(v == null ? '' : v).replace(/[^0-9]/g, ''); return s ? parseInt(s, 10) : 0; }
  function comma(n) { return Math.max(0, Math.round(Number(n) || 0)).toLocaleString('ko-KR'); }
  function clampNum(v, lo, hi) { v = Number(v) || 0; return Math.max(lo, Math.min(hi, v)); }

  /* 만 원 단위 숫자 → '5억 5,000만 원' */
  function man(n) {
    n = Math.round(Number(n) || 0);
    var sign = n < 0 ? '-' : '';
    n = Math.abs(n);
    if (!n) return '0원';
    var eok = Math.floor(n / 10000), rest = n % 10000;
    if (eok && rest) return sign + eok + '억 ' + rest.toLocaleString('ko-KR') + '만 원';
    if (eok) return sign + eok + '억 원';
    return sign + rest.toLocaleString('ko-KR') + '만 원';
  }

  function toast(msg) {
    var el = $('txcToast');
    if (!el) {
      el = D.createElement('div');
      el.id = 'txcToast';
      el.className = 'txc-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      D.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(el.__t);
    el.__t = setTimeout(function () { el.classList.remove('is-on'); }, 2400);
  }

  function copyText(text) {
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
        try { ok = D.execCommand('copy'); } catch (e) {}
        D.body.removeChild(ta);
        toast(ok ? '공유 문구를 복사했어요. 카톡에 붙여 넣으세요.' : '복사가 막혀 있어요. 미리보기를 길게 눌러 복사해 주세요.');
      } catch (e) {
        toast('복사가 막혀 있어요. 미리보기를 길게 눌러 복사해 주세요.');
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast('공유 문구를 복사했어요. 카톡에 붙여 넣으세요.');
      }, legacy);
    } else legacy();
  }

  /* ── 상태 ─────────────────────────────────────────────── */
  var state = { tab: 'acq', price: 50000, cnt: 1, area: 'under', reg: 'non', hold: 5, buy: 20000, right: 35000, sell: 55000 };

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return;
      var v = JSON.parse(raw);
      if (!v || typeof v !== 'object') return;
      if (v.tab === 'cgt' || v.tab === 'acq') state.tab = v.tab;
      if (isFinite(v.price)) state.price = clampNum(v.price, 0, 2000000);
      if (isFinite(v.cnt)) state.cnt = [1, 2, 3, 4].indexOf(Number(v.cnt)) >= 0 ? Number(v.cnt) : 1;
      if (v.area === 'over' || v.area === 'under') state.area = v.area;
      if (v.reg === 'adj' || v.reg === 'non') state.reg = v.reg;
      if (isFinite(v.hold)) state.hold = [2, 5, 10, 15].indexOf(Number(v.hold)) >= 0 ? Number(v.hold) : 5;
      if (isFinite(v.buy)) state.buy = clampNum(v.buy, 0, 2000000);
      if (isFinite(v.right)) state.right = clampNum(v.right, 0, 2000000);
      if (isFinite(v.sell)) state.sell = clampNum(v.sell, 0, 2000000);
    } catch (e) {}
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  /* ── 취득세 계산 ──────────────────────────────────────── */
  function calcAcq() {
    var p = clampNum(state.price, 0, 2000000);   /* 만 원 */
    var uk = p / 10000;                          /* 억 */
    var over = state.area === 'over';
    var adj = state.reg === 'adj';
    var cnt = state.cnt;

    var base = 0.01, edu = 0.001, farm = 0;

    if ((adj && cnt === 2) || (!adj && cnt === 3)) {
      /* 2주택(조정) · 3주택(비조정) — 8% 중과 */
      base = 0.08; edu = 0.004; farm = over ? 0.006 : 0;
    } else if ((adj && cnt >= 3) || (!adj && cnt >= 4)) {
      /* 3주택 이상(조정) · 4주택 이상(비조정) — 12% 중과 */
      base = 0.12; edu = 0.004; farm = over ? 0.010 : 0;
    } else {
      /* 1주택·일시적 2주택, 또는 2주택(비조정) — 1~3% 누진 */
      if (uk <= 6) base = 0.01;
      else if (uk >= 9) base = 0.03;
      else base = (uk * (2 / 3) - 3) / 100;
      edu = base * 0.1;
      farm = over ? 0.002 : 0;
    }

    var beforeRate = base + edu + farm;
    var beforeAmt = p * beforeRate;
    var afterAmt = p * 0.046;
    var diff = afterAmt - beforeAmt;

    setTx('txcPriceLabel', man(p));
    setTx('txcBeforeTotal', man(beforeAmt));
    setTx('txcBeforeRate', '실효세율 ' + (beforeRate * 100).toFixed(2) + '%');
    setTx('txcAfterTotal', man(afterAmt));
    setTx('txcBeforeDetail',
      '취득 ' + (base * 100).toFixed(2) + '% + 교육 ' + (edu * 100).toFixed(2) + '%' +
      (farm > 0 ? ' + 농특 ' + (farm * 100).toFixed(1) + '%' : ''));

    var bB = $('txcBeforeBox'), bA = $('txcAfterBox'), banner = $('txcDiffBanner'), txt = $('txcDiffText');
    if (bB) bB.classList.remove('is-win');
    if (bA) bA.classList.remove('is-win');
    if (banner) banner.classList.remove('is-warn');

    if (diff > 1) {
      if (bB) bB.classList.add('is-win');
      if (txt) txt.textContent = '멸실 전 매수가 ' + man(diff) + ' 유리해요';
    } else if (diff < -1) {
      if (bA) bA.classList.add('is-win');
      if (banner) banner.classList.add('is-warn');
      if (txt) txt.textContent = '다주택 중과라 멸실 후 매수가 ' + man(-diff) + ' 유리해요';
    } else {
      if (txt) txt.textContent = '멸실 전·후 세액이 비슷해요';
    }
  }

  /* ── 양도세 계산 ──────────────────────────────────────── */
  function progTax(baseMan) {
    if (baseMan <= 0) return 0;
    var brackets = [
      [1400, 0.06, 0], [5000, 0.15, 126], [8800, 0.24, 576],
      [15000, 0.35, 1544], [30000, 0.38, 1994], [50000, 0.40, 2594],
      [100000, 0.42, 3594], [Infinity, 0.45, 6594]
    ];
    for (var i = 0; i < brackets.length; i++) {
      if (baseMan <= brackets[i][0]) return (baseMan * brackets[i][1] - brackets[i][2]) * 1.1;
    }
    return 0;
  }

  function exChecked(n) {
    var cb = $('txcExList') ? $('txcExList').querySelector('[data-ex="' + n + '"]') : null;
    return !!(cb && cb.checked);
  }

  function calcCgt() {
    var buy = clampNum(state.buy, 0, 2000000);
    var right = clampNum(state.right, 0, 2000000);
    var sell = clampNum(state.sell, 0, 2000000);

    setTx('txcBuyLabel', man(buy));
    setTx('txcRightLabel', man(right));
    setTx('txcSellLabel', man(sell));

    var preGain = Math.max(0, right - buy);
    var postGain = Math.max(0, sell - right);
    var totalGain = Math.max(0, sell - buy);

    var ex1 = exChecked(1), ex2 = exChecked(2);
    var isExempt = ex1 && ex2;

    var ltc = state.hold >= 15 ? 0.30 : (state.hold >= 10 ? 0.20 : (state.hold >= 5 ? 0.10 : 0));
    var ratio = 1;
    var modeTag = '일반 과세 (안분 계산)';
    var note = '인가 전 차익에만 장기보유특별공제(' + Math.round(ltc * 100) + '%)를 적용했습니다.';

    if (isExempt && sell <= 120000) {
      ratio = 0;
      modeTag = '1세대 1주택 비과세';
      note = '12억 이하 1주택 요건을 채우면 양도세가 비과세됩니다.';
    } else if (isExempt && sell > 120000) {
      ratio = (sell - 120000) / sell;
      modeTag = '고가 입주권 12억 초과분 과세';
      note = '12억 초과 비율(' + (ratio * 100).toFixed(1) + '%)만 과세 대상으로 봤습니다.';
    } else {
      note = '인가 전 차익에만 장기보유특별공제(' + Math.round(ltc * 100) + '%)를 적용하고, 인가 후 프리미엄분은 전액 과세했습니다.';
    }

    var taxablePre = preGain * ratio * (1 - ltc);
    var taxablePost = postGain * ratio;
    var base = Math.max(0, taxablePre + taxablePost - (ratio > 0 ? 250 : 0));
    var tax = progTax(base);

    var badge = $('txcExBadge');
    if (badge) badge.textContent = isExempt ? '비과세 요건 충족' : '일반 과세 대상';

    setTx('txcModeTag', modeTag);
    setTx('txcTaxTotal', man(tax));
    setTx('txcTaxNote', note);
    setTx('txcTotalGain', man(totalGain));
    setTx('txcPreGain', man(preGain));
    setTx('txcPostGain', man(postGain));
    setTx('txcTaxBase', man(base));
  }

  function setTx(id, v) { var el = $(id); if (el) el.textContent = v; }

  /* ── 화면 동기화 ──────────────────────────────────────── */
  function syncChips() {
    qsa('#txcPriceChips button').forEach(function (b) {
      b.classList.toggle('on', Number(b.getAttribute('data-val')) === state.price);
    });
    qsa('#txcHouseChips button').forEach(function (b) {
      b.classList.toggle('on', Number(b.getAttribute('data-cnt')) === state.cnt);
    });
    qsa('#txcAreaChips button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-area') === state.area);
    });
    qsa('#txcRegChips button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-reg') === state.reg);
    });
    qsa('#txcHoldChips button').forEach(function (b) {
      b.classList.toggle('on', Number(b.getAttribute('data-hold')) === state.hold);
    });
  }

  function syncTab() {
    qsa('#txcSeg button').forEach(function (b) {
      var on = b.getAttribute('data-tabc') === state.tab;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    var pa = $('txcPaneAcq'), pc = $('txcPaneCgt');
    if (pa) pa.hidden = state.tab !== 'acq';
    if (pc) pc.hidden = state.tab !== 'cgt';
  }

  function syncInputs() {
    var p = $('txcPrice'); if (p) p.value = comma(state.price);
    var b = $('txcBuy'); if (b) b.value = comma(state.buy);
    var r = $('txcRight'); if (r) r.value = comma(state.right);
    var s = $('txcSell'); if (s) s.value = comma(state.sell);
  }

  function render() {
    syncTab(); syncChips(); calcAcq(); calcCgt(); save();
  }

  /* ── 공유 문구 ────────────────────────────────────────── */
  function shareText() {
    if (state.tab === 'acq') {
      var lines = [];
      lines.push('[서금사5구역 입주권 취득세 비교]');
      lines.push('· 매매가: ' + (($('txcPriceLabel') || {}).textContent || man(state.price)));
      lines.push('· 멸실 전(주택): ' + (($('txcBeforeTotal') || {}).textContent || '-') + ' (' + (($('txcBeforeRate') || {}).textContent || '-') + ')');
      lines.push('· 멸실 후(토지 4.6%): ' + (($('txcAfterTotal') || {}).textContent || '-'));
      lines.push('· ' + (($('txcDiffText') || {}).textContent || ''));
      lines.push('');
      lines.push('※ 참고용 추정치 · 입주 시 원시취득세 별도');
      lines.push(PAGE + '/#taxCalc');
      return lines.join('\n');
    }
    var out = [];
    out.push('[서금사5구역 입주권 양도세 안분]');
    out.push('· 구분: ' + (($('txcModeTag') || {}).textContent || '-'));
    out.push('· 총 양도차익: ' + (($('txcTotalGain') || {}).textContent || '-'));
    out.push('  (인가 전 ' + (($('txcPreGain') || {}).textContent || '-') + ' / 인가 후 ' + (($('txcPostGain') || {}).textContent || '-') + ')');
    out.push('· 예상 양도세: ' + (($('txcTaxTotal') || {}).textContent || '-'));
    out.push('');
    out.push('※ 참고용 추정치 · 세무사 상담용 요약');
    out.push(PAGE + '/#taxCalc');
    return out.join('\n');
  }

  /* ── 모달 ─────────────────────────────────────────────── */
  var modal = null;
  function buildModal() {
    if (modal) return modal;
    modal = D.createElement('div');
    modal.className = 'txc-modal';
    modal.id = 'txcModal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'txcModalT');
    modal.setAttribute('aria-hidden', 'true');
    modal.innerHTML =
      '<div class="txc-modal-card">'
      + '<div class="txc-modal-h"><b id="txcModalT">카톡 공유 미리보기</b>'
      + '<button type="button" class="txc-x" data-txc-close="1" aria-label="닫기">✕</button></div>'
      + '<pre class="txc-prev" id="txcPreview"></pre>'
      + '<div class="txc-modal-acts">'
      + '<button type="button" class="txc-mbtn primary" id="txcSend"><svg class="ic" aria-hidden="true" focusable="false"><use href="#i-kakao"></use></svg>카톡으로 보내기</button>'
      + '<button type="button" class="txc-mbtn" id="txcCopy"><svg class="ic" aria-hidden="true" focusable="false"><use href="#i-copy"></use></svg>문구 복사</button>'
      + '</div></div>';
    D.body.appendChild(modal);

    modal.addEventListener('click', function (e) {
      if (e.target === modal || (e.target.closest && e.target.closest('[data-txc-close]'))) closeModal();
    });
    var send = $('txcSend'), copy = $('txcCopy');
    if (copy) copy.addEventListener('click', function () { copyText(shareText()); });
    if (send) send.addEventListener('click', function () {
      var text = shareText();
      if (typeof window.sg5ShareLinkVia === 'function') {
        var res = window.sg5ShareLinkVia(PAGE + '/#taxCalc', text, '서금사5구역 입주권 세금 계산');
        Promise.resolve(res).then(function (r) {
          if (r === 'copy') copyText(text);
          else closeModal();
        }, function () { copyText(text); });
      } else {
        copyText(text);
      }
    });
    D.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
    });
    return modal;
  }
  function openModal() {
    var m = buildModal();
    var pv = $('txcPreview');
    if (pv) pv.textContent = shareText();
    m.classList.add('is-open');
    m.setAttribute('aria-hidden', 'false');
    var x = m.querySelector('.txc-x');
    if (x) setTimeout(function () { try { x.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  }

  /* ── 이벤트 ───────────────────────────────────────────── */
  function bindMoney(id, key) {
    var inp = $(id);
    if (!inp) return;
    inp.addEventListener('input', function () {
      state[key] = clampNum(dig(this.value), 0, 2000000);
      calcAcq(); calcCgt(); save();
    });
    inp.addEventListener('blur', function () {
      this.value = comma(state[key]);
      calcAcq(); calcCgt();
    });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); this.blur(); }
    });
  }

  function bind() {
    qsa('#txcSeg button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.tab = b.getAttribute('data-tabc') === 'cgt' ? 'cgt' : 'acq';
        syncTab(); save();
      });
    });

    bindMoney('txcPrice', 'price');
    bindMoney('txcBuy', 'buy');
    bindMoney('txcRight', 'right');
    bindMoney('txcSell', 'sell');

    qsa('#txcPriceChips button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.price = clampNum(Number(b.getAttribute('data-val')), 0, 2000000);
        var inp = $('txcPrice'); if (inp) inp.value = comma(state.price);
        syncChips(); calcAcq(); save();
      });
    });
    qsa('#txcHouseChips button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.cnt = Number(b.getAttribute('data-cnt')) || 1;
        syncChips(); calcAcq(); save();
      });
    });
    qsa('#txcAreaChips button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.area = b.getAttribute('data-area') === 'over' ? 'over' : 'under';
        syncChips(); calcAcq(); save();
      });
    });
    qsa('#txcRegChips button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.reg = b.getAttribute('data-reg') === 'adj' ? 'adj' : 'non';
        syncChips(); calcAcq(); save();
      });
    });
    qsa('#txcHoldChips button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.hold = Number(b.getAttribute('data-hold')) || 5;
        syncChips(); calcCgt(); save();
      });
    });
    qsa('#txcExList input[type="checkbox"]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var lab = cb.closest('.txc-check');
        if (lab) lab.classList.toggle('is-on', cb.checked);
        /* '12억 이하'를 체크하면 매도가도 12억으로 맞춘다 (샘플과 같은 동작) */
        if (cb.getAttribute('data-ex') === '3' && cb.checked && state.sell > 120000) {
          state.sell = 120000;
          var s = $('txcSell'); if (s) s.value = comma(state.sell);
          save();
        }
        calcCgt();
      });
    });

    var sb = $('txcShareBtn');
    if (sb) sb.addEventListener('click', openModal);
  }

  function init() {
    var sec = $('taxCalc');
    if (!sec) return;
    load();
    syncInputs();
    bind();
    render();
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init);
  else init();
})();
