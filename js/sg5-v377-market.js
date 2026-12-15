/* ============================================================================
   서금사5구역 안내 — 분양권 및 신축 실거래가 매일 자동 갱신 모듈 (v377.0)
   data/market-trades.json 을 읽어 #market 섹션 카드 및 비교 차트에 최신 실거래 반영
   ============================================================================ */
(function () {
  'use strict';

  function applyMarketTrades(data) {
    if (!data || !Array.isArray(data.items)) return;

    var marketSec = document.getElementById('market');
    if (!marketSec) return;

    // 1) 상단 실거래가 기준 문구 및 fresh 배지 업데이트
    var freshBadge = marketSec.querySelector('.v3-fresh-badge');
    if (freshBadge && data.updatedAt) {
      freshBadge.innerHTML = '<span class="v3-fresh-dot" aria-hidden="true"></span>실거래가 기준: ' + data.updatedAt + ' 국토교통부 공개 자료 (매일 자동 갱신 · 평당가는 3.3㎡ 공급면적 환산)';
    }

    var chartHeadSpan = marketSec.querySelector('.v2-chart-head span');
    if (chartHeadSpan && data.updatedAt) {
      chartHeadSpan.textContent = data.updatedAt.slice(0, 7) + '. 기준 · 막대를 누르면 상세';
    }

    // 2) 각 아파트 카드 데이터 업데이트
    data.items.forEach(function (item) {
      var card = null;
      var cards = marketSec.querySelectorAll('.apt-card');
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        var nameEl = c.querySelector('.apt-name');
        if (nameEl && nameEl.textContent.trim().indexOf(item.name) !== -1) {
          // 84 vs 59 구분
          if (item.size && c.getAttribute('data-size') !== item.size) continue;
          card = c;
          break;
        }
      }

      if (card && item.latestTrade) {
        var t = item.latestTrade;
        var priceEl = card.querySelector('.apt-price');
        if (priceEl) {
          priceEl.setAttribute('data-total', t.priceText);
          priceEl.setAttribute('data-pyeong', t.pyeongPrice);
          // 현재 단위에 맞춰 텍스트 설정
          var unitSwitch = marketSec.querySelector('.v3-unit-switch button.active');
          var isPyeong = unitSwitch && unitSwitch.getAttribute('data-unit') === 'pyeong';
          priceEl.textContent = isPyeong ? t.pyeongPrice : t.priceText;
        }

        var specEl = card.querySelector('.apt-spec');
        if (specEl) {
          specEl.textContent = t.area + ' (' + t.pyeong + ') · ' + t.floor + ' ' + t.tradeType + ' · ' + t.date + ' 계약';
        }

        if (item.stats) {
          var statsLeft = card.querySelector('.apt-stats-left');
          if (statsLeft) {
            statsLeft.innerHTML = '<span>최고가대비 <strong>' + item.stats.highestRatio + '</strong></span>' +
                                  '<span>타입최고 <strong>' + item.stats.highestPrice + '</strong></span>';
          }
        }

        if (Array.isArray(item.history) && item.history.length > 0) {
          var histEl = card.querySelector('.apt-history');
          if (histEl) {
            var rowsHtml = '';
            item.history.forEach(function (h) {
              rowsHtml += '<div class="apt-hist-row"><span>' + h.date + ' · ' + h.desc + '</span><strong>' + h.price + '</strong></div>';
            });
            histEl.innerHTML = rowsHtml;
          }
        }
      }

      // 3) v2Chart 비교 차트 막대 업데이트
      var barRow = marketSec.querySelector('.v2-bar-row[aria-label*="' + item.name + '"]');
      if (barRow && item.latestTrade) {
        var lt = item.latestTrade;
        barRow.setAttribute('data-v-total', lt.priceText);
        barRow.setAttribute('data-v-pyeong', lt.pyeongPrice);
        var valEl = barRow.querySelector('.v2-bar-val');
        if (valEl) {
          valEl.textContent = lt.priceText;
        }
        var tipText = '<b>' + item.name + ' ' + lt.area + '</b> — ' + lt.date + ' 계약 ' + lt.priceText + ' 원(평당 약 ' + lt.pyeongPrice + ' · ' + lt.floor + '). ' + item.meta + '.';
        barRow.setAttribute('data-tip', tipText);
      }
    });
  }

  function init() {
    fetch('data/market-trades.json?v=' + Date.now())
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        applyMarketTrades(data);
      })
      .catch(function (err) {
        console.warn('[sg5-market] load error:', err);
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
