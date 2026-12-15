/* ══════════════════════════════════════════════════════════════════════════
   v384 · 시세 > `뉴스·속보` 탭에서 '뉴스가 아닌 카드'를 제 탭으로 옮긴다 (IA)
   ─ 문제(3차 감사 실측): `mkt-news` 10,501px 중 3,460px(33%)가 뉴스가 아니었다.
       · 부산 정비사업 385곳 `#busanRdev` 2,320px
       · 구역 1:1 비교 `#zoneCompare` 1,140px
     뉴스를 고른 사람에게 385곳 표와 1:1 비교표가 이어졌다.
   ─ 이번: 두 카드를 본래 성격인 `분양·빅데이터` 탭으로 옮긴다(지우지 않는다).
     · 이동 뒤 뉴스 탭 맨 아래에는 **한 줄 안내**(`... › 분양·빅데이터에서 보기`)
       만 남겨, 385곳·1:1 비교를 찾던 사람이 길을 잃지 않게 한다.
     · 목차·검색·딥링크는 index.html 의 SECTION_SUB/SECTION_TAB 표를 고쳐
       `분양·빅데이터`가 열리도록 맞춘다(이 모듈은 DOM 위치만 책임진다).
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v384mkt) return;
  window.__sg5v384mkt = 1;

  var D = document, W = window;
  var news = D.getElementById('mkt-news');
  var sale = D.getElementById('mkt-sale');
  if (!news || !sale) return;

  var MOVED = ['busanRdev', 'zoneCompare'];

  var CSS = [
    '#mkt-news .sg5nx{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;',
    '  min-height:60px;margin:14px 0 4px;padding:9px 12px 9px 14px;border:1px solid var(--border,rgba(17,24,39,.09));',
    '  border-radius:14px;background:var(--card,#fff);color:var(--text,#0f172a);font-family:inherit;',
    '  text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent;box-shadow:var(--shadow,0 1px 2px rgba(17,24,39,.04));}',
    '#mkt-news .sg5nx:active{transform:scale(.995);}',
    '#mkt-news .sg5nx-t{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1 1 auto;}',
    '#mkt-news .sg5nx-k{font-size:10.5px;font-weight:800;letter-spacing:-.01em;line-height:1.3;color:var(--muted,#6b7a8d);}',
    '#mkt-news .sg5nx-h{font-size:13.5px;font-weight:800;letter-spacing:-.03em;line-height:1.28;',
    '  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '#mkt-news .sg5nx-b{flex:0 0 auto;display:inline-flex;align-items:center;gap:3px;height:30px;padding:0 10px;',
    '  border-radius:999px;background:rgba(49,130,246,.08);color:#3182f6;font-size:11.5px;font-weight:800;letter-spacing:-.02em;line-height:1;}',
    ':root[data-theme="dark"] #mkt-news .sg5nx{background:#161b22;border-color:rgba(255,255,255,.09);color:#e8eef6;box-shadow:none;}',
    ':root[data-theme="dark"] #mkt-news .sg5nx-k{color:#93a9c2;}',
    ':root[data-theme="dark"] #mkt-news .sg5nx-b{background:rgba(90,160,255,.14);color:#7fb4ff;}'
  ].join('\n');

  var st = D.getElementById('sg5V384MktCss');
  if (!st) { st = D.createElement('style'); st.id = 'sg5V384MktCss'; (D.head || D.documentElement).appendChild(st); }
  st.textContent = CSS;

  function move() {
    MOVED.forEach(function (id) {
      var el = D.getElementById(id);
      if (!el || el.parentNode === sale) return;
      sale.appendChild(el);
    });
  }

  function jump385() {
    if (typeof W.sg5JumpTo === 'function') { try { W.sg5JumpTo('busanRdev', { href: false, flash: false }); return true; } catch (e) {} }
    var el = D.getElementById('busanRdev');
    if (el) { try { el.scrollIntoView({ block: 'start' }); return true; } catch (e) {} }
    return false;
  }

  function goSale() {
    var btn = D.querySelector('.rv-subtab[data-subtab="mkt-sale"]');
    if (btn && !btn.classList.contains('is-active')) {
      try { btn.click(); } catch (e) {}
      /* 서브패널 전환 모션(≈300ms)이 끝나고 그 패널이 실제로 그려진 뒤에 이동한다.
         (전환 도중에 점프하면 높이 0인 패널을 기준으로 스크롤해 엉뚱한 자리에 선다) */
      setTimeout(jump385, 420);
      setTimeout(jump385, 1000);
      setTimeout(jump385, 1700);
    } else {
      jump385();
    }
  }

  function hint() {
    if (!news || news.querySelector(':scope > .sg5nx')) return;
    var b = D.createElement('button');
    b.type = 'button';
    b.className = 'sg5nx';
    b.innerHTML = '<span class="sg5nx-t"><span class="sg5nx-k">부산 정비사업 · 구역 비교</span>'
      + '<span class="sg5nx-h">385 곳 현황 · 구역 1:1 비교</span></span>'
      + '<span class="sg5nx-b">열기 ›</span>';
    b.addEventListener('click', goSale);
    news.appendChild(b);
  }

  function pass() {
    try { move(); } catch (e) {}
    try { hint(); } catch (e) {}
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', pass);
  else pass();
  [600, 1500, 3000, 6000].forEach(function (ms) { setTimeout(pass, ms); });
  W.__sg5mktmove = { pass: pass };
})();
