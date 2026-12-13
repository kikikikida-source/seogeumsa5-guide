/* ═══════════════════════════════════════════════════════════════════════════
   v350 · 공유용 날씨 문구 — 오늘 서동 날씨 한 줄 + 오늘 전국 날씨 한두 줄
   ───────────────────────────────────────────────────────────────────────────
   [요청] 2026-12-13 사용자
     · "오늘의 신문 공유할 때 오늘의 전국 날씨도 같이 하면 좋을 것 같은데"
   ───────────────────────────────────────────────────────────────────────────
   [쓰는 곳]
     · 오늘의 신문 › 단톡방 텍스트 복사 (index.html · sg5CopyNewsText)
     · 오늘의 신문+만화 함께 공유 시트 (js/sg5-v338-comic.js · shareText)
   ───────────────────────────────────────────────────────────────────────────
   [값의 출처 — 있는 것을 먼저 쓴다]
     ① 신문 상단 날씨 카드(.np-wcard) — 지면 날짜가 오늘일 때. 신문에서 보는 문구 그대로.
     ② window.sg5Weather.data() (js/sg5-v251-weather.js) — 부산 + 전국 10개 시·도.
     ③ localStorage 'sg5.wx.v3' — 같은 모듈이 남긴 25분 캐시.
     ④ 위가 모두 비었을 때만 Open-Meteo 한 번(batch) — 4.5초 안에 안 오면 포기.
     · 어느 경로든 daily[0].date 가 **오늘**인 값만 쓴다. 어제 예보를 '오늘'로
       보내지 않기 위해서다. 오늘 값이 없으면 그 도시(또는 줄 전체)를 조용히 뺀다.
   ───────────────────────────────────────────────────────────────────────────
   [공개 API]
     window.sg5WxShare = {
       busanLine()    → Promise<string>  "🌧️ 오늘 서동 날씨: 비 7°~12° · 미세먼지 좋음"
       nationalLine() → Promise<string>  "🇰🇷 오늘 전국 날씨: 서울 … · 인천 … \n   광주 … · 부산 … · 제주 …"
       lines()        → Promise<{ busan, national }>
       prefetch()     → 미리 한 번 데워 둔다(카톡 공유 직전 지연 방지)
     }
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v350wx) return;
  window.__sg5v350wx = 1;

  var W = window, D = document;
  var CACHE_KEY = 'sg5.wx.v3';
  var MEMO_MS = 8 * 60 * 1000;
  var API = 'https://api.open-meteo.com/v1/forecast';

  /* 전국 줄에 넣는 도시 — 짧게 7곳. 부산은 이미 서동 줄에 있지만 전국 줄에도
     넣어야 한 줄만 보고도 지방 날씨를 비교할 수 있다. */
  var CITIES = [
    { id: 'seoul', name: '서울', lat: 37.5665, lon: 126.9780 },
    { id: 'incheon', name: '인천', lat: 37.4563, lon: 126.7052 },
    { id: 'daejeon', name: '대전', lat: 36.3504, lon: 127.3845 },
    { id: 'daegu', name: '대구', lat: 35.8714, lon: 128.6014 },
    { id: 'gwangju', name: '광주', lat: 35.1595, lon: 126.8526 },
    { id: 'busan', name: '부산', lat: 35.216, lon: 129.090 },
    { id: 'jeju', name: '제주', lat: 33.4996, lon: 126.5312 }
  ];

  var S = { busan: '', national: '', ts: 0, inflight: null };

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function todayISO(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function round(v) { return v == null || isNaN(v) ? null : Math.round(Number(v)); }

  /* WMO 코드 → 말 (사이트 날씨 모듈과 같은 표기) */
  function wmoText(c) {
    c = Number(c);
    if (c === 0) return '맑음';
    if (c === 1) return '대체로 맑음';
    if (c === 2) return '구름 조금';
    if (c === 3) return '흐림';
    if (c === 45 || c === 48) return '안개';
    if (c >= 51 && c <= 57) return '이슬비';
    if (c >= 61 && c <= 65) return '비';
    if (c === 66 || c === 67) return '어는 비';
    if (c >= 71 && c <= 77) return '눈';
    if (c >= 80 && c <= 82) return '소나기';
    if (c === 85 || c === 86) return '눈 소나기';
    if (c >= 95) return '천둥번개';
    return '';
  }
  function pmGrade(v) {
    if (v == null || isNaN(v)) return '';
    if (v <= 30) return '좋음';
    if (v <= 80) return '보통';
    if (v <= 150) return '나쁨';
    return '매우나쁨';
  }

  /* ── ① 신문 상단 날씨 카드 ─────────────────────────────────────── */
  function paperIsToday() {
    var el = D.querySelector('#newsPaperRoot .np-date span');
    var t = el ? String(el.textContent || '') : '';
    var m = t.match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
    if (!m) return false;
    return (m[1] + '-' + pad2(Number(m[2])) + '-' + pad2(Number(m[3]))) === todayISO();
  }
  function iconFor(cond) {
    if (/천둥/.test(cond)) return '⛈️';
    if (/눈/.test(cond)) return '🌨️';
    if (/비|소나기|이슬비/.test(cond)) return '🌧️';
    if (/안개/.test(cond)) return '🌫️';
    if (/흐림|구름\s*많/.test(cond)) return '☁️';
    if (/구름/.test(cond)) return '🌤️';
    if (/맑/.test(cond)) return '☀️';
    return '🌤️';
  }
  function busanFromPaper() {
    try {
      var card = D.querySelector('#newsPaperRoot .np-wcard');
      if (!card || !paperIsToday()) return '';
      var temp = String((card.querySelector('.np-wtemp') || {}).textContent || '').trim();
      var condRaw = String((card.querySelector('.np-wcond') || {}).textContent || '').trim();
      var cond = condRaw.indexOf('·') >= 0 ? condRaw.split('·').pop().trim() : condRaw;
      if (!cond) return '';
      var pm = '', rain = '';
      Array.prototype.forEach.call(card.querySelectorAll('.np-badge'), function (b) {
        var t = String(b.textContent || '').trim();
        if (!pm && /^미세먼지\s/.test(t)) pm = t;
        if (!rain && /\d+\s*%/.test(t)) rain = t.replace(/\s*빗방울\s*/, ' ').replace(/\s+/g, ' ').trim();
      });
      var bits = [cond + (temp ? ' ' + temp : '')];
      if (pm) bits.push(pm);
      if (rain && !/비|눈|소나기|이슬비|천둥/.test(cond)) bits.push(rain);
      return iconFor(cond) + ' 오늘 서동 날씨: ' + bits.join(' · ');
    } catch (e) { return ''; }
  }

  /* ── ②③ 사이트 날씨 모듈 · 캐시 ───────────────────────────────── */
  function fromModule() {
    try {
      var d = W.sg5Weather && typeof W.sg5Weather.data === 'function' ? W.sg5Weather.data() : null;
      return d && typeof d === 'object' ? d : null;
    } catch (e) { return null; }
  }
  function fromCache() {
    try {
      var c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      return c && c.data && typeof c.data === 'object' ? c.data : null;
    } catch (e) { return null; }
  }
  /* 오늘 값만 — {code,tmax,tmin,pm10} 또는 null */
  function cityToday(data, id) {
    var b = data && data[id];
    var dy = b && b.daily && b.daily[0];
    if (!dy) return null;
    if (String(dy.date || '').slice(0, 10) !== todayISO()) return null;
    if (dy.tmax == null && dy.tmin == null) return null;
    return {
      code: dy.code,
      tmax: round(dy.tmax), tmin: round(dy.tmin),
      pm10: b.air ? b.air.pm10 : null
    };
  }

  function busanLineFrom(o) {
    if (!o) return '';
    var cond = wmoText(o.code);
    var temp = (o.tmin != null && o.tmax != null)
      ? o.tmin + '°~' + o.tmax + '°'
      : (o.tmax != null ? o.tmax + '°' : '');
    var bits = [cond, temp].filter(Boolean).join(' ');
    if (!bits) return '';
    var out = [bits];
    var g = pmGrade(o.pm10);
    if (g) out.push('미세먼지 ' + g);
    return (iconFor(cond) || '🌤️') + ' 오늘 서동 날씨: ' + out.join(' · ');
  }

  /* 전국 줄 — 도시 하나가 "서울 2°~8° 맑음" */
  function cityBit(name, o) {
    if (!o) return '';
    var cond = wmoText(o.code);
    var temp = (o.tmin != null && o.tmax != null) ? o.tmin + '°~' + o.tmax + '°'
      : (o.tmax != null ? o.tmax + '°' : '');
    var s = name + ' ' + (temp || cond);
    if (temp && cond) s += ' ' + cond;
    return s.trim();
  }
  function nationalLineFrom(data) {
    if (!data) return '';
    var bits = [];
    CITIES.forEach(function (c) {
      var o = cityToday(data, c.id);
      var bit = o ? cityBit(c.name, o) : '';
      if (bit) bits.push(bit);
    });
    if (bits.length < 3) return '';   /* 두세 곳만 남으면 '전국'이라 부르지 않는다 */
    var first = bits.slice(0, 4).join(' · ');
    var rest = bits.slice(4).join(' · ');
    return '🌏 오늘 전국 날씨: ' + first + (rest ? '\n   · ' + rest : '');
  }

  /* ── ④ 마지막 수단 — Open-Meteo batch 한 번 ───────────────────── */
  function fetchBatch() {
    if (S.inflight) return S.inflight;
    var lat = CITIES.map(function (c) { return c.lat; }).join(',');
    var lon = CITIES.map(function (c) { return c.lon; }).join(',');
    var url = API + '?latitude=' + lat + '&longitude=' + lon
      + '&daily=weather_code,temperature_2m_max,temperature_2m_min'
      + '&timezone=Asia%2FSeoul&forecast_days=1';
    var p = new Promise(function (resolve) {
      var done = false;
      function finish(v) { if (done) return; done = true; S.inflight = null; resolve(v); }
      setTimeout(function () { finish(null); }, 4500);
      fetch(url, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (!j) return finish(null);
          var arr = Array.isArray(j) ? j : [j];
          var data = {};
          CITIES.forEach(function (c, i) {
            var one = arr[i] || (arr.length === 1 ? arr[0] : null);
            if (!one || !one.daily) return;
            var dy = one.daily;
            data[c.id] = {
              daily: [{
                date: (dy.time || [])[0],
                code: (dy.weather_code || [])[0],
                tmax: (dy.temperature_2m_max || [])[0],
                tmin: (dy.temperature_2m_min || [])[0]
              }],
              air: null
            };
          });
          finish(Object.keys(data).length ? data : null);
        }, function () { finish(null); });
    });
    S.inflight = p;
    return p;
  }

  function build(data) {
    var out = { busan: '', national: '' };
    if (!data) return out;
    out.busan = busanLineFrom(cityToday(data, 'busan'));
    out.national = nationalLineFrom(data);
    return out;
  }

  function lines() {
    var now = Date.now();
    if (S.busan && now - S.ts < MEMO_MS) {
      return Promise.resolve({ busan: S.busan, national: S.national });
    }
    var paper = busanFromPaper();
    var memo = fromModule() || fromCache();
    var got = build(memo);
    var busan = paper || got.busan;
    var national = got.national;
    if (busan && national) {
      S.busan = busan; S.national = national; S.ts = now;
      return Promise.resolve({ busan: busan, national: national });
    }
    return fetchBatch().then(function (fresh) {
      var g2 = build(fresh);
      S.busan = busan || g2.busan;
      S.national = national || g2.national;
      S.ts = Date.now();
      return { busan: S.busan, national: S.national };
    }, function () {
      S.busan = busan; S.national = national; S.ts = Date.now();
      return { busan: busan, national: national };
    });
  }

  W.sg5WxShare = {
    lines: lines,
    /* 기다릴 수 없는 곳(이미지 공유 직전 등)용 — 이미 있는 값만, 조회는 하지 않는다 */
    linesSync: function () {
      var now = Date.now();
      if (S.busan && now - S.ts < MEMO_MS) return { busan: S.busan, national: S.national };
      var paper = busanFromPaper();
      var got = build(fromModule() || fromCache());
      return { busan: paper || got.busan, national: got.national };
    },
    busanLine: function () { return lines().then(function (v) { return v.busan; }); },
    nationalLine: function () { return lines().then(function (v) { return v.national; }); },
    prefetch: function () { try { lines(); } catch (e) {} }
  };

  /* 첫 화면이 뜬 뒤 조용히 한 번 데운다 — 공유 버튼을 누른 순간 기다리지 않게 */
  function warm() { setTimeout(function () { try { lines(); } catch (e) {} }, 1800); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', warm);
  else warm();
})();
