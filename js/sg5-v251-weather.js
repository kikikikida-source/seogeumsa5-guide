/* ============================================================================
   서금사5구역 안내 — v251 ① 애플 iOS 날씨 (주간 · 전국) 풀스크린 모달
   - 오늘의 신문 상단 날씨 카드(.np-wcard)를 누르면 열린다 (#sg5WeatherModal)
   - 데이터: Open-Meteo forecast + air-quality (무료·키 없음·CORS 허용)
     · 부산 전포동/서동 35.216°N 129.09°E + 전국 10개 시·도
   - 25분 localStorage 캐시 · 실패 시 옛 캐시 → 마지막 폴백(SG5_WEATHER_TODAY)
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v251wx) return;
  window.__sg5v251wx = 1;

  var D = document;
  var CACHE_KEY = 'sg5.wx.v3';
  var TTL = 25 * 60 * 1000;

  /* 전국 주요 시·도 — 이름은 짧게, 좌표는 시청/중심 */
  var CITIES = [
    { id: 'busan',   name: '부산', sub: '전포동·서동', lat: 35.216, lon: 129.090, home: true },
    { id: 'seoul',   name: '서울', lat: 37.5665, lon: 126.9780 },
    { id: 'daegu',   name: '대구', lat: 35.8714, lon: 128.6014 },
    { id: 'incheon', name: '인천', lat: 37.4563, lon: 126.7052 },
    { id: 'gwangju', name: '광주', lat: 35.1595, lon: 126.8526 },
    { id: 'daejeon', name: '대전', lat: 36.3504, lon: 127.3845 },
    { id: 'ulsan',   name: '울산', lat: 35.5384, lon: 129.3114 },
    { id: 'sejong',  name: '세종', lat: 36.4800, lon: 127.2890 },
    { id: 'gangwon', name: '강원', sub: '춘천', lat: 37.8813, lon: 127.7298 },
    { id: 'jeju',    name: '제주', lat: 33.4996, lon: 126.5312 }
  ];

  var WG = ['일', '월', '화', '수', '목', '금', '토'];

  var S = { city: 'busan', data: null, ts: 0, stale: false, loading: 0, err: '', expanded: false };

  /* ── 날씨 코드(WMO) → 아이콘 · 말 ─────────────────────────────── */
  function wmoText(c) {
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
    return '흐림';
  }
  function isLightGrad(c) { return (c >= 71 && c <= 77) || c === 85 || c === 86 || c === 3 || c === 45 || c === 48; }

  function heroGrad(c, isDay) {
    if (!isDay) return 'linear-gradient(172deg,#070F20 0%,#0E1F3C 42%,#193459 72%,#22406B 100%)';
    if (c >= 95) return 'linear-gradient(172deg,#2B3345 0%,#43506A 55%,#5D6D88 100%)';
    if (c === 66 || c === 67 || (c >= 71 && c <= 77) || c === 85 || c === 86)
      return 'linear-gradient(172deg,#5C7189 0%,#8299B1 55%,#AEBFCE 100%)';
    if (c >= 51 && c <= 65) return 'linear-gradient(172deg,#3C5A7A 0%,#5C7C9C 55%,#8AA6BF 100%)';
    if (c === 80 || c === 81 || c === 82) return 'linear-gradient(172deg,#38618B 0%,#6C93B8 55%,#A8C4DC 100%)';
    if (c === 3 || c === 45 || c === 48) return 'linear-gradient(172deg,#6C8196 0%,#8FA3B6 55%,#B6C6D4 100%)';
    if (c === 1 || c === 2) return 'linear-gradient(172deg,#2A6CB0 0%,#66A2D8 50%,#C3DCF0 100%)';
    return 'linear-gradient(172deg,#1668C6 0%,#3E97E0 48%,#A5D2F2 100%)';
  }

  /* 아이콘 — 애플 날씨 느낌의 단색 그라데이션 SVG */
  function icon(c, isDay, size, cls) {
    var s = size || 26;
    var id = 'g' + Math.random().toString(36).slice(2, 8);
    var sun = '<circle cx="19" cy="19" r="7.4" fill="url(#' + id + 's)"/>'
      + '<g stroke="url(#' + id + 's)" stroke-width="2.1" stroke-linecap="round">'
      + '<path d="M19 4.6v3.2M19 30.2v3.2M4.6 19h3.2M30.2 19h3.2M8.8 8.8l2.3 2.3M26.9 26.9l2.3 2.3M29.2 8.8l-2.3 2.3M11.1 26.9l-2.3 2.3"/></g>';
    var moon = '<path d="M29.4 23.6A11.8 11.8 0 0 1 14.4 8.6a11.9 11.9 0 1 0 15 15Z" fill="url(#' + id + 'm)"/>';
    var cloud = '<path d="M13.6 32.4h14.9a6.1 6.1 0 0 0 .5-12.2A8.9 8.9 0 0 0 12 18.6a6.9 6.9 0 0 0 1.6 13.8Z" fill="url(#' + id + 'c)"/>';
    var cloudUp = '<g transform="translate(0,-4)">' + cloud + '</g>';
    var drop = '<path d="M24 25.6c0 0 5.4 6 5.4 9.6a5.4 5.4 0 0 1-10.8 0c0-3.6 5.4-9.6 5.4-9.6Z" fill="url(#' + id + 'r)"/>'
      + '<path d="M16.5 26c0 0 3.7 4.2 3.7 6.7a3.7 3.7 0 0 1-7.4 0c0-2.5 3.7-6.7 3.7-6.7Z" fill="url(#' + id + 'r)" opacity=".8"/>';
    var flake = '<g stroke="#E8F4FF" stroke-width="2" stroke-linecap="round"><path d="M24 26v12M19.5 28.8l9 6.4M28.5 28.8l-9 6.4"/></g>';
    var bolt = '<path d="M25.4 21 17.6 32h5.6l-1.6 8.2 8-11.6h-5.5l1.3-7.6Z" fill="#FFD60A"/>';
    var body = '';
    var c0 = c;
    if (c0 === 0) body = isDay ? sun : moon;
    else if (c0 === 1 || c0 === 2) body = (isDay ? sun : moon) + cloud;
    else if (c0 === 3 || c0 === 45 || c0 === 48) body = cloud;
    else if (c0 >= 51 && c0 <= 67) body = cloudUp + drop;
    else if ((c0 >= 71 && c0 <= 77) || c0 === 85 || c0 === 86) body = cloudUp + flake;
    else if (c0 >= 80 && c0 <= 82) body = cloudUp + drop;
    else if (c0 >= 95) body = cloudUp + bolt;
    else body = cloud;
    var sunStop = isDay ? '#FFD426' : '#FFD9A3';
    return '<svg class="wx-ico ' + (cls || '') + '" viewBox="0 0 44 44" width="' + s + '" height="' + s + '" aria-hidden="true">'
      + '<defs>'
      + '<linearGradient id="' + id + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sunStop + '"/><stop offset="1" stop-color="#FFA51F"/></linearGradient>'
      + '<linearGradient id="' + id + 'm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3D6"/><stop offset="1" stop-color="#D9C89B"/></linearGradient>'
      + '<linearGradient id="' + id + 'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#C9D8E6"/></linearGradient>'
      + '<linearGradient id="' + id + 'r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FD4FF"/><stop offset="1" stop-color="#2E9BE6"/></linearGradient>'
      + '</defs>' + body + '</svg>';
  }

  /* ── 수치·색 ─────────────────────────────────────────────────── */
  function n(v) { return (v === null || v === undefined || isNaN(v)) ? null : Math.round(v); }
  function deg(v) { return v === null || v === undefined ? '—' : Math.round(v) + '°'; }
  function tempColor(t) {
    /* −8° 파랑 → 33° 주황 */
    var p = Math.max(0, Math.min(1, (t + 8) / 41));
    var stops = [[90, 200, 250], [120, 220, 246], [160, 232, 190], [255, 214, 60], [255, 159, 10]];
    var x = p * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(x)), f = x - i;
    var a = stops[i], b = stops[i + 1];
    return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * f) + ',' + Math.round(a[1] + (b[1] - a[1]) * f) + ',' + Math.round(a[2] + (b[2] - a[2]) * f) + ')';
  }
  function pmGrade(pm25, v) {
    if (pm25) {
      if (v <= 8) return ['좋음', 'good'];
      if (v <= 20) return ['보통', 'mid'];
      if (v <= 50) return ['나쁨', 'bad'];
      return ['매우 나쁨', 'worst'];
    }
    if (v <= 15) return ['좋음', 'good'];
    if (v <= 35) return ['보통', 'mid'];
    if (v <= 75) return ['나쁨', 'bad'];
    return ['매우 나쁨', 'worst'];
  }
  function uvText(v) {
    if (v === null) return ['—', 'mid'];
    if (v < 3) return ['낮음', 'good'];
    if (v < 6) return ['보통', 'mid'];
    if (v < 8) return ['높음', 'bad'];
    if (v < 11) return ['매우 높음', 'worst'];
    return ['위험', 'worst'];
  }
  function dirName(d) {
    var dirs = ['북', '북동', '동', '남동', '남', '남서', '서', '북서'];
    if (d === null || d === undefined) return '';
    return dirs[Math.round(((d % 360) + 360) % 360 / 45) % 8];
  }
  function hhmm(iso) {
    if (!iso) return '—';
    var p = String(iso).split('T');
    return p[1] ? p[1].slice(0, 5) : '—';
  }
  function dateOf(iso) { return String(iso || '').slice(0, 10); }
  function dayLabel(dateStr, idx) {
    if (idx === 0) return '오늘';
    if (idx === 1) return '내일';
    var p = dateStr.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return WG[d.getDay()];
  }
  function ago(ts) {
    if (!ts) return '';
    var m = Math.round((Date.now() - ts) / 60000);
    if (m <= 1) return '방금 업데이트';
    if (m < 60) return m + '분 전 업데이트';
    return Math.round(m / 60) + '시간 전 업데이트';
  }

  /* ── 데이터 ─────────────────────────────────────────────────── */
  function cityOf(id) {
    for (var i = 0; i < CITIES.length; i++) if (CITIES[i].id === id) return CITIES[i];
    return CITIES[0];
  }

  function readCache() {
    try {
      var o = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (o && o.data && o.ts) return o;
    } catch (e) {}
    return null;
  }
  function writeCache(data) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: data })); } catch (e) {}
  }

  function normForecast(j) {
    var cur = j.current || {};
    var h = j.hourly || {}, dy = j.daily || {};
    var hourly = [];
    var times = h.time || [];
    /* 지금 시각 이후 24시간 */
    var nowIso = (cur.time || times[0] || '').slice(0, 13);
    var start = 0;
    for (var i = 0; i < times.length; i++) {
      if (String(times[i]).slice(0, 13) >= nowIso) { start = i; break; }
    }
    for (var k = start; k < Math.min(times.length, start + 25); k++) {
      var iso = times[k] || '';
      hourly.push({
        iso: iso,
        temp: n((h.temperature_2m || [])[k]),
        pop: n((h.precipitation_probability || [])[k]),
        code: (h.weather_code || [])[k],
        isDay: ((h.is_day || [])[k] !== 0)
      });
    }
    var daily = [];
    var dts = dy.time || [];
    for (var m = 0; m < dts.length; m++) {
      daily.push({
        date: dts[m],
        code: (dy.weather_code || [])[m],
        tmax: n((dy.temperature_2m_max || [])[m]),
        tmin: n((dy.temperature_2m_min || [])[m]),
        pop: n((dy.precipitation_probability_max || [])[m]),
        sunrise: (dy.sunrise || [])[m],
        sunset: (dy.sunset || [])[m],
        uv: (dy.uv_index_max || [])[m] === undefined ? null : Math.round((dy.uv_index_max || [])[m] * 10) / 10
      });
    }
    return {
      cur: {
        temp: n(cur.temperature_2m),
        feels: n(cur.apparent_temperature),
        hum: n(cur.relative_humidity_2m),
        wind: cur.wind_speed_10m === undefined ? null : Math.round(cur.wind_speed_10m * 10) / 10,
        windDir: n(cur.wind_direction_10m),
        press: n(cur.pressure_msl),
        code: cur.weather_code === undefined ? 3 : cur.weather_code,
        isDay: cur.is_day === undefined ? true : !!cur.is_day,
        time: cur.time || ''
      },
      hourly: hourly,
      daily: daily,
      air: null
    };
  }

  function normAir(j) {
    var c = (j && j.current) || {};
    return {
      pm10: n(c.pm10),
      pm25: n(c.pm2_5)
    };
  }

  var API = 'https://api.open-meteo.com/v1/forecast';
  var AIR = 'https://air-quality-api.open-meteo.com/v1/air-quality';

  function fetchAll(force) {
    var c0 = readCache();
    if (!force && c0 && Date.now() - c0.ts < TTL) {
      S.data = c0.data; S.ts = c0.ts; S.stale = false; S.err = '';
      render(); return;
    }
    S.loading++; render();
    var lat = CITIES.map(function (c) { return c.lat; }).join(',');
    var lon = CITIES.map(function (c) { return c.lon; }).join(',');
    var url = API + '?latitude=' + lat + '&longitude=' + lon
      + '&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl'
      + '&hourly=temperature_2m,precipitation_probability,weather_code,is_day'
      + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max'
      + '&timezone=Asia%2FSeoul&forecast_days=10&wind_speed_unit=ms';
    var airUrl = AIR + '?latitude=' + lat + '&longitude=' + lon + '&current=pm10,pm2_5&timezone=Asia%2FSeoul';

    var done = 0, data = {};
    function finish() {
      done++;
      if (done < 2) return;
      S.loading = Math.max(0, S.loading - 1);
      if (!Object.keys(data).length) { S.err = 'network'; render(); return; }
      if (data.__air) {
        for (var id in data.__air) if (data[id]) data[id].air = data.__air[id];
      }
      delete data.__air;
      var cache = Object.assign({}, data);
      S.data = cache; S.ts = Date.now(); S.stale = false; S.err = '';
      writeCache(cache);
      render();
    }

    fetch(url, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      var arr = Array.isArray(j) ? j : [j];
      CITIES.forEach(function (c, i) { data[c.id] = normForecast(arr[i] || arr[0] || {}); });
    }).catch(function () { S.err = 'network'; }).then(finish, finish);

    fetch(airUrl, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      var arr = Array.isArray(j) ? j : [j];
      var air = {};
      CITIES.forEach(function (c, i) { air[c.id] = normAir(arr[i] || arr[0] || {}); });
      data.__air = air;
    }).catch(function () {}).then(finish, finish);
  }

  /* 폴백 — 뉴스 데이터에 실린 오늘 날씨 */
  function fallbackCity(c) {
    var w = window.SG5_WEATHER_TODAY || null;
    var t = (w && w.tempNow) || null;
    return {
      cur: { temp: t, feels: t, hum: null, wind: null, windDir: null, press: null, code: 3, isDay: true, time: '' },
      hourly: [], daily: [], air: null, fb: true
    };
  }

  /* ── 마크업 ─────────────────────────────────────────────────── */
  var CSS = `
#sg5WeatherModal{position:fixed;inset:0;z-index:2147483000;display:none;
  --wx-bg:#F2F2F7;--wx-card:#FFFFFF;--wx-ink:#0B0E13;--wx-ink2:#5B6270;--wx-ink3:#8A909B;
  --wx-hair:rgba(60,60,67,.14);--wx-tile:#FFFFFFCC;--wx-blue:#007AFF;--wx-seg:rgba(118,118,128,.12);
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Apple SD Gothic Neo","Pretendard","Noto Sans KR",system-ui,sans-serif;
  -webkit-text-size-adjust:100%;color:var(--wx-ink)}
#sg5WeatherModal.is-open{display:block}
#sg5WeatherModal *{box-sizing:border-box}
#sg5WeatherModal .wxs{position:absolute;inset:0;overflow-y:auto;-webkit-overflow-scrolling:touch;
  background:var(--wx-bg);overscroll-behavior:contain}
:root[data-theme="dark"] #sg5WeatherModal{--wx-bg:#000;--wx-card:#1C1C1E;--wx-ink:#F2F2F7;--wx-ink2:#A6ACB8;
  --wx-ink3:#7C828E;--wx-hair:rgba(255,255,255,.14);--wx-tile:#1C1C1ECC;--wx-seg:rgba(255,255,255,.10)}
#sg5WeatherModal .wxhero{position:relative;padding:calc(10px + env(safe-area-inset-top)) 16px 34px;
  color:#fff;transition:background .4s ease}
#sg5WeatherModal .wxnav{display:flex;align-items:center;gap:8px;min-height:34px}
#sg5WeatherModal .wxnav .sp{flex:1}
#sg5WeatherModal .wxbtn{border:0;background:rgba(255,255,255,.18);color:#fff;border-radius:999px;
  width:34px;height:34px;display:grid;place-items:center;cursor:pointer;backdrop-filter:blur(10px);
  -webkit-backdrop-filter:blur(10px);transition:transform .16s ease,background .16s}
#sg5WeatherModal .wxbtn:active{transform:scale(.92);background:rgba(255,255,255,.3)}
#sg5WeatherModal .wxbtn svg{width:17px;height:17px}
#sg5WeatherModal .wxhere{font-size:12.5px;font-weight:700;letter-spacing:-.01em;opacity:.9;
  display:flex;align-items:center;gap:5px}
#sg5WeatherModal .wxhere svg{width:12px;height:12px}
#sg5WeatherModal .wxmain{text-align:center;margin-top:14px}
#sg5WeatherModal .wxplace{font-size:16px;font-weight:700;letter-spacing:-.02em;opacity:.95}
#sg5WeatherModal .wxbig{font-size:84px;line-height:.98;font-weight:200;letter-spacing:-.055em;
  margin:2px 0 0;font-variant-numeric:tabular-nums;text-shadow:0 2px 22px rgba(0,0,0,.16)}
#sg5WeatherModal .wxcond{font-size:15px;font-weight:600;letter-spacing:-.01em;opacity:.95}
#sg5WeatherModal .wxhilo{font-size:13px;font-weight:600;opacity:.86;margin-top:2px;letter-spacing:-.01em}
#sg5WeatherModal .wxhero .wxmini{margin-top:10px;display:flex;justify-content:center}
#sg5WeatherModal .wxbody{position:relative;margin-top:-20px;border-radius:22px 22px 0 0;
  background:var(--wx-bg);padding:12px 12px calc(26px + env(safe-area-inset-bottom));min-height:60vh}
#sg5WeatherModal .wxscroll::-webkit-scrollbar,.wxmodal .wxs::-webkit-scrollbar{display:none}
#sg5WeatherModal .wxsec{background:var(--wx-card);border-radius:16px;padding:12px 12px 10px;margin-bottom:10px;
  box-shadow:0 1px 2px rgba(16,24,40,.05);border:.5px solid var(--wx-hair)}
:root[data-theme="dark"] #sg5WeatherModal .wxsec{box-shadow:none}
#sg5WeatherModal .wxsec-h{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:800;
  letter-spacing:.02em;color:var(--wx-ink2);text-transform:none;margin-bottom:8px}
#sg5WeatherModal .wxsec-h svg{width:12px;height:12px;opacity:.8}
#sg5WeatherModal .wxhourly{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;
  scroll-snap-type:x proximity;padding-bottom:2px;-webkit-overflow-scrolling:touch}
#sg5WeatherModal .wxhourly::-webkit-scrollbar{display:none}
#sg5WeatherModal .wxh{flex:0 0 auto;width:56px;text-align:center;scroll-snap-align:start;
  display:flex;flex-direction:column;align-items:center;gap:5px;padding:2px 0 1px;border-radius:12px}
#sg5WeatherModal .wxh.now{background:var(--wx-seg)}
#sg5WeatherModal .wxh b{font-size:11.5px;font-weight:700;letter-spacing:-.01em}
#sg5WeatherModal .wxh i{font-style:normal;font-size:10px;font-weight:700;color:#2E9BE6;min-height:12px}
#sg5WeatherModal .wxh b.t{font-size:13.5px;font-weight:700}
#sg5WeatherModal .wxdaily{display:flex;flex-direction:column}
#sg5WeatherModal .wxd{display:grid;grid-template-columns:40px 26px 34px 1fr 62px;align-items:center;
  gap:6px;padding:7px 0;border-top:.5px solid var(--wx-hair);font-size:13px;font-weight:600;letter-spacing:-.015em}
#sg5WeatherModal .wxd:first-child{border-top:0}
#sg5WeatherModal .wxd .dl{font-weight:800}
#sg5WeatherModal .wxd .pop{font-size:10.5px;font-weight:800;color:#2E9BE6;text-align:right}
#sg5WeatherModal .wxd .pop.none{color:transparent}
#sg5WeatherModal .wxbar{position:relative;height:4.5px;border-radius:99px;background:var(--wx-seg);overflow:hidden}
#sg5WeatherModal .wxbar i{position:absolute;top:0;bottom:0;border-radius:99px;display:block}
#sg5WeatherModal .wxd .rg{display:flex;justify-content:flex-end;gap:5px;font-variant-numeric:tabular-nums}
#sg5WeatherModal .wxd .rg em{font-style:normal;color:var(--wx-ink3);font-weight:700}
#sg5WeatherModal .wxd .rg b{font-weight:800}
#sg5WeatherModal .wxgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#sg5WeatherModal .wxtile{background:var(--wx-card);border:.5px solid var(--wx-hair);border-radius:16px;
  padding:10px 11px 11px;min-height:96px;display:flex;flex-direction:column;box-shadow:0 1px 2px rgba(16,24,40,.05)}
:root[data-theme="dark"] #sg5WeatherModal .wxtile{box-shadow:none}
#sg5WeatherModal .wxtile.full{grid-column:1 / -1;min-height:0}
#sg5WeatherModal .wxtile .lab{font-size:10.5px;font-weight:800;letter-spacing:.03em;color:var(--wx-ink3);
  display:flex;align-items:center;gap:4px}
#sg5WeatherModal .wxtile .lab svg{width:11px;height:11px}
#sg5WeatherModal .wxtile .val{font-size:26px;font-weight:600;letter-spacing:-.045em;line-height:1.1;margin-top:5px;
  font-variant-numeric:tabular-nums}
#sg5WeatherModal .wxtile .val small{font-size:13px;font-weight:700;letter-spacing:-.02em;margin-left:1px}
#sg5WeatherModal .wxtile .sub{font-size:11px;font-weight:700;color:var(--wx-ink2);margin-top:auto;letter-spacing:-.01em}
#sg5WeatherModal .wxtile .meter{height:4px;border-radius:99px;background:var(--wx-seg);margin-top:7px;overflow:hidden}
#sg5WeatherModal .wxtile .meter i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#34C759,#FFD60A,#FF9F0A,#FF3B30)}
#sg5WeatherModal .wxtile .meter i.good{background:#34C759}
#sg5WeatherModal .wxtile .meter i.mid{background:#0A84FF}
#sg5WeatherModal .wxtile .meter i.bad{background:#FF9500}
#sg5WeatherModal .wxtile .meter i.worst{background:#FF3B30}
#sg5WeatherModal .wxcitygrid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#sg5WeatherModal .wxc{display:flex;flex-direction:column;gap:1px;padding:9px 10px;border-radius:13px;
  background:var(--wx-seg);border:1px solid transparent;cursor:pointer;text-align:left;color:inherit;font:inherit}
#sg5WeatherModal .wxc[aria-pressed="true"]{border-color:#007AFF55;background:#007AFF14}
#sg5WeatherModal .wxc .cn{font-size:12px;font-weight:800;letter-spacing:-.01em;display:flex;align-items:center;gap:4px}
#sg5WeatherModal .wxc .cn em{font-style:normal;font-size:9px;font-weight:800;color:var(--wx-blue)}
#sg5WeatherModal .wxc .cr{display:flex;align-items:center;gap:6px;margin-top:2px}
#sg5WeatherModal .wxc .ct{font-size:20px;font-weight:600;letter-spacing:-.04em}
#sg5WeatherModal .wxc .cs{font-size:10.5px;font-weight:700;color:var(--wx-ink3);letter-spacing:-.01em}
#sg5WeatherModal .wxcitybar{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;scrollbar-width:none;
  -webkit-mask-image:linear-gradient(90deg,#000 0,#000 90%,transparent 100%);
  mask-image:linear-gradient(90deg,#000 0,#000 90%,transparent 100%)}
#sg5WeatherModal .wxcitybar::-webkit-scrollbar{display:none}
#sg5WeatherModal .wxcity{flex:0 0 auto;border:0;background:var(--wx-card);color:var(--wx-ink2);font:inherit;
  font-size:12px;font-weight:800;letter-spacing:-.01em;padding:7px 12px;border-radius:999px;cursor:pointer;
  box-shadow:0 1px 2px rgba(16,24,40,.06);transition:transform .14s}
#sg5WeatherModal .wxcity:active{transform:scale(.95)}
#sg5WeatherModal .wxcity[aria-pressed="true"]{background:var(--wx-ink);color:var(--wx-bg)}
#sg5WeatherModal .wxarc{position:relative;height:72px;margin:6px 2px 0}
#sg5WeatherModal .wxarc svg{position:absolute;inset:0;width:100%;height:100%}
#sg5WeatherModal .wxarc i{position:absolute;width:11px;height:11px;border-radius:50%;background:#FFB61E;
  box-shadow:0 0 0 3px rgba(255,182,30,.22);transform:translate(-50%,-50%)}
#sg5WeatherModal .wxarc-t{display:flex;justify-content:space-between;font-size:11px;font-weight:800;
  margin-top:3px;font-variant-numeric:tabular-nums}
#sg5WeatherModal .wxnote{font-size:10.5px;line-height:1.5;color:var(--wx-ink3);text-align:center;padding:8px 6px 0;
  letter-spacing:-.01em}
#sg5WeatherModal .wxnote a{color:var(--wx-blue);text-decoration:none;font-weight:700}
#sg5WeatherModal .wxskel{background:var(--wx-seg);border-radius:10px;height:14px;margin:6px 0}
#sg5WeatherModal .wxretry{border:0;background:var(--wx-blue);color:#fff;font:inherit;font-size:13px;font-weight:800;
  letter-spacing:-.02em;padding:11px 20px;border-radius:12px;cursor:pointer}
#sg5WeatherModal .wxerr{background:#FFF3CD;color:#7A5B00;border-radius:12px;padding:9px 11px;font-size:11.5px;
  font-weight:700;margin-bottom:10px;line-height:1.45}
:root[data-theme="dark"] #sg5WeatherModal .wxretry{border:0;background:var(--wx-blue);color:#fff;font:inherit;font-size:13px;font-weight:800;
  letter-spacing:-.02em;padding:11px 20px;border-radius:12px;cursor:pointer}
#sg5WeatherModal .wxerr{background:#3A2F00;color:#FFE08A}
@media (min-width:520px){#sg5WeatherModal .wxbody{max-width:520px;margin-left:auto;margin-right:auto}
  #sg5WeatherModal .wxhero{max-width:520px;margin:0 auto}}
`;

  function ensure() {
    var el = D.getElementById('sg5WeatherModal');
    if (el) return el;
    el = D.createElement('div');
    el.id = 'sg5WeatherModal';
    el.className = 'wxmodal';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', '날씨 — 애플 날씨 스타일');
    el.innerHTML = '<style>' + CSS + '</style><div class="wxs" role="document"></div>';
    D.body.appendChild(el);
    el.addEventListener('click', onClick);
    el.setAttribute('aria-hidden', 'true');
    return el;
  }

  function isOpen() {
    var el = D.getElementById('sg5WeatherModal');
    return !!(el && el.classList.contains('is-open'));
  }

  function open(cityId) {
    var el = ensure();
    if (cityId) S.city = cityId;
    el.classList.add('is-open');
    el.removeAttribute('aria-hidden');
    D.documentElement.classList.add('wx-lock');
    D.body.style.overflow = 'hidden';
    var sc = el.querySelector('.wxs');
    if (sc) sc.scrollTop = 0;
    render();
    fetchAll(false);
  }

  function close() {
    var el = D.getElementById('sg5WeatherModal');
    if (!el) return;
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    D.body.style.overflow = '';
    D.documentElement.classList.remove('wx-lock');
  }

  function onClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-wx-close]')) { close(); return; }
    if (t.closest('[data-wx-refresh]')) { fetchAll(true); return; }
    var chip = t.closest('[data-wx-city]');
    if (chip) {
      S.city = chip.getAttribute('data-wx-city');
      var sc = D.querySelector('#sg5WeatherModal .wxs');
      if (sc) sc.scrollTop = 0;
      render();
      return;
    }
  }

  /* ── 렌더 ───────────────────────────────────────────────────── */
  function dataFor(id) {
    if (S.data && S.data[id]) return S.data[id];
    return null;
  }

  function render() {
    var el = D.getElementById('sg5WeatherModal');
    if (!el) return;
    var c = cityOf(S.city);
    var d = dataFor(c.id);
    var sc = el.querySelector('.wxs');
    if (!sc) return;

    if (!d && S.loading) { sc.innerHTML = skeleton(c); return; }
    if (!d) {
      sc.innerHTML = offlineView(c);
      return;
    }

    var cur = d.cur || {};
    var today = (d.daily && d.daily[0]) || {};
    var code = cur.code === undefined ? 3 : cur.code;
    var isDay = cur.isDay !== false;
    var hilo = (today.tmax != null && today.tmin != null) ? ('최고 ' + deg(today.tmax) + ' 최저 ' + deg(today.tmin)) : '';

    var h = '';
    h += '<header class="wxhero" style="background:' + heroGrad(code, isDay) + '">';
    h += '<div class="wxnav">'
      + '<button type="button" class="wxbtn" data-wx-close aria-label="닫기" title="닫기">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'
      + '<span class="sp"></span>'
      + '<button type="button" class="wxbtn" data-wx-refresh aria-label="새로고침" title="새로고침">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4.5V11h-6.2"/></svg></button>'
      + '</div>';
    h += '<div class="wxmain">'
      + '<div class="wxplace">' + esc(c.name) + (c.sub ? ' <span style="font-size:12px;opacity:.75">' + esc(c.sub) + '</span>' : '') + '</div>'
      + '<div class="wxbig">' + (cur.temp == null ? '—' : Math.round(cur.temp)) + '°</div>'
      + '<div class="wxcond">' + esc(wmoText(code)) + (cur.isDay === false ? ' · 밤' : '') + '</div>'
      + '<div class="wxhilo">' + esc(hilo) + (cur.feels == null ? '' : ' · 체감 ' + deg(cur.feels)) + '</div>'
      + '<div class="wxmini">' + icon(code, isDay, 62) + '</div>'
      + '</div></header>';

    h += '<div class="wxbody">';

    /* 상태 안내 */
    if (d.fb) {
      h += '<div class="wxerr">지금은 실시간 날씨를 받지 못해 오늘의 신문에 실린 값을 보여 드립니다. 잠시 뒤 <b>새로고침</b>을 눌러 주세요.</div>';
    } else if (S.stale || (S.ts && Date.now() - S.ts > TTL)) {
      h += '<div class="wxerr">네트워크가 느려 저장해 둔 예보를 보여 드립니다 (' + esc(ago(S.ts)) + ').</div>';
    }

    /* 도시 칩 */
    h += '<div class="wxcitybar" role="tablist" aria-label="도시 선택">';
    CITIES.forEach(function (cc) {
      h += '<button type="button" class="wxcity" role="tab" data-wx-city="' + cc.id + '" aria-pressed="' + (cc.id === c.id ? 'true' : 'false') + '">'
        + esc(cc.name) + '</button>';
    });
    h += '</div>';

    /* 시간별 */
    if (d.hourly && d.hourly.length) {
      h += '<section class="wxsec"><div class="wxsec-h">'
        + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 1.8"/></svg>'
        + '시간별 예보</div><div class="wxhourly" role="list">';
      d.hourly.forEach(function (hh, i) {
        var lab = i === 0 ? '지금' : hh.iso.slice(11, 16).replace(':00', '시').replace(/^0/, '');
        if (i > 0 && hh.iso.slice(11, 16) === '00:00') lab = '0시';
        h += '<div class="wxh' + (i === 0 ? ' now' : '') + '" role="listitem">'
          + '<b>' + esc(lab) + '</b>'
          + icon(hh.code, hh.isDay, 25)
          + '<i>' + (hh.pop ? hh.pop + '%' : '') + '</i>'
          + '<b class="t">' + (hh.temp == null ? '—' : Math.round(hh.temp) + '°') + '</b>'
          + '</div>';
      });
      h += '</div></section>';
    }

    /* 10일 */
    if (d.daily && d.daily.length) {
      var lo = 99, hi = -99;
      d.daily.forEach(function (x) {
        if (x.tmin != null && x.tmin < lo) lo = x.tmin;
        if (x.tmax != null && x.tmax > hi) hi = x.tmax;
      });
      if (hi <= lo) { hi = lo + 1; }
      h += '<section class="wxsec"><div class="wxsec-h">'
        + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>'
        + '10일 예보</div><div class="wxdaily">';
      d.daily.forEach(function (x, i) {
        var pos = function (v) { return ((v - lo) / (hi - lo)) * 100; };
        var l = x.tmin == null ? 0 : pos(x.tmin), w = (x.tmax == null || x.tmin == null) ? 4 : Math.max(4, pos(x.tmax) - pos(x.tmin));
        var bg = 'linear-gradient(90deg,' + tempColor(x.tmin == null ? lo : x.tmin) + ',' + tempColor(x.tmax == null ? hi : x.tmax) + ')';
        h += '<div class="wxd">'
          + '<span class="dl">' + esc(dayLabel(x.date, i)) + '</span>'
          + icon(x.code, true, 22)
          + '<span class="pop' + (x.pop ? '' : ' none') + '">' + (x.pop ? x.pop + '%' : '') + '</span>'
          + '<div class="wxbar"><i style="left:' + l.toFixed(1) + '%;width:' + w.toFixed(1) + '%;background:' + bg + '"></i></div>'
          + '<div class="rg"><em>' + (x.tmin == null ? '—' : Math.round(x.tmin) + '°') + '</em><b>' + (x.tmax == null ? '—' : Math.round(x.tmax) + '°') + '</b></div>'
          + '</div>';
      });
      h += '</div></section>';
    }

    /* 전국 */
    h += '<section class="wxsec"><div class="wxsec-h">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/></svg>'
      + '전국 날씨 <span style="margin-left:auto;font-weight:700;color:var(--wx-ink3)">' + esc(ago(S.ts)) + '</span></div>'
      + '<div class="wxcitygrid">';
    CITIES.forEach(function (cc) {
      var dd = dataFor(cc.id);
      var t = dd && dd.cur && dd.cur.temp != null ? Math.round(dd.cur.temp) : null;
      var cd = dd && dd.cur ? dd.cur.code : 3;
      var dday = dd && dd.daily && dd.daily[0];
      h += '<button type="button" class="wxc" data-wx-city="' + cc.id + '" aria-pressed="' + (cc.id === c.id ? 'true' : 'false') + '">'
        + '<span class="cn">' + esc(cc.name) + (cc.home ? ' <em>우리 동네</em>' : '') + '</span>'
        + '<span class="cr">' + icon(cd, true, 24)
        + '<span class="ct">' + (t == null ? '—' : t + '°') + '</span>'
        + '<span class="cs">' + esc(wmoText(cd)) + (dday && dday.tmin != null ? '<br>' + Math.round(dday.tmin) + '° / ' + Math.round(dday.tmax) + '°' : '') + '</span>'
        + '</span></button>';
    });
    h += '</div></section>';

    /* 상세 타일 */
    var a = d.air || {};
    var pm10 = a.pm10, pm25 = a.pm25;
    var g10 = pm10 == null ? ['—', 'mid'] : pmGrade(false, pm10);
    var g25 = pm25 == null ? ['—', 'mid'] : pmGrade(true, pm25);
    var uv = today.uv == null ? null : today.uv;
    var uvt = uvText(uv);
    var sun = '';
    if (today.sunrise && today.sunset) {
      var rise = hhmm(today.sunrise), set = hhmm(today.sunset);
      var toM = function (x) { var p = String(x).split(':'); return (+p[0]) * 60 + (+p[1]); };
      var nowM = new Date().getHours() * 60 + new Date().getMinutes();
      var r0 = toM(rise), s0 = toM(set);
      var p2 = Math.max(0, Math.min(1, (nowM - r0) / Math.max(1, s0 - r0)));
      var arcLen = 295;
      var dotX = (6 + 188 * p2) / 200 * 100;
      var dotY = (70 - 62 * Math.sin(Math.PI * p2)) / 76 * 72;
      sun = '<div class="wxtile full"><div class="lab">'
        + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="12" cy="14" r="4"/><path d="M12 3v2M4.2 8.2l1.5 1.5M19.8 8.2l-1.5 1.5M2 20h20"/></svg>'
        + '일출 · 일몰</div>'
        + '<div class="wxarc">'
        + '<svg viewBox="0 0 200 76" preserveAspectRatio="none" aria-hidden="true">'
        + '<path d="M6 70 A94 94 0 0 1 194 70" fill="none" stroke="currentColor" stroke-opacity=".15" stroke-width="2" stroke-dasharray="2 5"/>'
        + '<path d="M6 70 A94 94 0 0 1 194 70" fill="none" stroke="#FFB61E" stroke-width="2.6" stroke-linecap="round"'
        + ' stroke-dasharray="' + (arcLen * p2).toFixed(1) + ' 400" stroke-opacity="' + (p2 > 0.01 ? '.9' : '0') + '"/>'
        + '</svg>'
        + (p2 > 0.001 && p2 < 0.999
          ? '<i style="left:' + dotX.toFixed(1) + '%;top:' + dotY.toFixed(1) + 'px"></i>' : '')
        + '</div>'
        + '<div class="wxarc-t"><span>' + esc(rise) + '</span><span>' + esc(set) + '</span></div>'
        + '<div class="sub" style="margin-top:5px">낮 길이 ' + esc(dayLen(rise, set)) + ' · '
        + (nowM >= r0 && nowM <= s0 ? '지금은 해가 떠 있는 시간' : '지금은 해가 진 뒤') + '</div></div>';
    }

    h += '<section class="wxgrid">'
      + tile('미세먼지', 'PM10', pm10 == null ? '—' : pm10, '㎍/㎥', g10, pm10 == null ? 0 : Math.min(100, pm10 / 80 * 100))
      + tile('초미세먼지', 'PM2.5', pm25 == null ? '—' : pm25, '㎍/㎥', g25, pm25 == null ? 0 : Math.min(100, pm25 / 50 * 100))
      + tile('자외선', 'UV', uv == null ? '—' : uv, '', uvt, uv == null ? 0 : Math.min(100, uv / 11 * 100))
      + '<div class="wxtile"><div class="lab">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M12 3.5c0 0 5.5 6 5.5 10a5.5 5.5 0 0 1-11 0c0-4 5.5-10 5.5-10Z"/></svg>'
      + '습도</div><div class="val">' + (cur.hum == null ? '—' : cur.hum) + '<small>%</small></div>'
      + '<div class="sub">이슬점 ' + (cur.temp == null || cur.hum == null ? '—' : dew(cur.temp, cur.hum) + '°') + '</div></div>'
      + windTile(cur)
      + gaugeTile(cur)
      + sun
      + '</section>';

    h += '<p class="wxnote">실시간 예보 · <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>'
      + (S.ts ? ' · ' + esc(ago(S.ts)) : '') + '<br>부산 전포동·서동 35.216°N 129.09°E 기준 · 미세먼지는 CAMS 유럽 모델값입니다.</p>';
    h += '</div>';

    sc.innerHTML = h;
    var hero = sc.querySelector('.wxhero');
    if (hero) hero.setAttribute('data-code', String(code));
  }

  function offlineView(c) {
    return '<header class="wxhero" style="background:' + heroGrad(3, true) + '">'
      + '<div class="wxnav"><button type="button" class="wxbtn" data-wx-close aria-label="닫기" title="닫기">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'
      + '<span class="sp"></span>'
      + '<button type="button" class="wxbtn" data-wx-refresh aria-label="새로고침" title="다시 시도">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4.5V11h-6.2"/></svg></button></div>'
      + '<div class="wxmain"><div class="wxplace">' + esc(c.name) + '</div>'
      + '<div class="wxcond" style="margin-top:16px;font-size:15px">지금은 날씨를 받지 못했어요</div>'
      + '<div class="wxhilo">전화가 인터넷에 연결돼 있는지 확인하고 <b>새로고침</b>을 눌러 주세요.</div></div></header>'
      + '<div class="wxbody"><section class="wxsec" style="text-align:center;padding:18px 14px">'
      + '<p style="margin:0 0 12px;font-size:12.5px;line-height:1.6;color:var(--wx-ink2);font-weight:600">'
      + '예보는 기상청이 아니라 유럽 <b>Open-Meteo</b> 자료를 씁니다. 잠시 뒤 다시 시도하면 대개 이어집니다.</p>'
      + '<button type="button" class="wxretry" data-wx-refresh>다시 시도</button>'
      + '</section></div>';
  }

  function dayLen(r, s) {
    var toM = function (x) { var p = String(x).split(':'); return (+p[0]) * 60 + (+p[1]); };
    var m = toM(s) - toM(r);
    if (!(m > 0)) return '—';
    return Math.floor(m / 60) + '시간 ' + (m % 60) + '분';
  }
  function dew(t, h) {
    var a = 17.27, b = 237.7;
    var al = (a * t) / (b + t) + Math.log(Math.max(1, h) / 100);
    return Math.round((b * al) / (a - al));
  }
  function tile(lab, en, v, unit, g, pct) {
    return '<div class="wxtile"><div class="lab">' + esc(lab) + (en ? ' <span style="opacity:.55;font-size:9px">' + esc(en) + '</span>' : '') + '</div>'
      + '<div class="val">' + esc(String(v)) + (unit ? '<small>' + esc(unit) + '</small>' : '') + '</div>'
      + '<div class="sub">' + esc(g[0]) + '</div>'
      + '<div class="meter"><i class="' + g[1] + '" style="width:' + Math.max(3, Math.min(100, pct)).toFixed(0) + '%"></i></div></div>';
  }
  function windTile(cur) {
    var w = cur.wind, d = cur.windDir;
    return '<div class="wxtile"><div class="lab">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M3 8h11a3 3 0 1 0-3-3M3 16h8a2.5 2.5 0 1 1-2.5 2.5"/></svg>'
      + '바람</div>'
      + '<div style="display:flex;align-items:flex-end;gap:8px;margin-top:2px">'
      + '<div class="val" style="margin-top:0">' + (w == null ? '—' : w) + '<small>m/s</small></div>'
      + '<div style="margin-left:auto;width:34px;height:34px;border-radius:50%;border:1.5px solid var(--wx-hair);position:relative;display:grid;place-items:center">'
      + '<span style="position:absolute;top:1px;font-size:7px;font-weight:900;color:var(--wx-ink3)">N</span>'
      + '<span style="display:block;width:15px;height:15px;transform:rotate(' + (d == null ? 0 : (d + 180)) + 'deg);transition:transform .4s">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V5M12 5l5 5M12 5L7 10"/></svg></span></div></div>'
      + '<div class="sub">' + esc(d == null ? '—' : dirName(d) + ' ' + Math.round(d) + '°') + '</div></div>';
  }
  function gaugeTile(cur) {
    var p = cur.press;
    var pct = p == null ? 0 : Math.max(0, Math.min(1, (p - 980) / 60));
    var ang = -90 + 180 * pct;
    return '<div class="wxtile"><div class="lab">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M4.5 17a8.5 8.5 0 1 1 15 0"/><path d="M12 17l4-5"/></svg>'
      + '기압</div>'
      + '<div class="val">' + (p == null ? '—' : p) + '<small>hPa</small></div>'
      + '<svg viewBox="0 0 100 52" style="width:100%;height:34px;margin-top:2px" aria-hidden="true">'
      + '<path d="M8 46 A42 42 0 0 1 92 46" fill="none" stroke="currentColor" stroke-opacity=".16" stroke-width="5" stroke-linecap="round"/>'
      + '<path d="M8 46 A42 42 0 0 1 92 46" fill="none" stroke="url(#wxg)" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + (132 * pct).toFixed(0) + ' 200"/>'
      + '<defs><linearGradient id="wxg" x1="0" x2="1"><stop offset="0" stop-color="#5AC8FA"/><stop offset="1" stop-color="#FF9F0A"/></linearGradient></defs>'
      + '<g transform="translate(50 46) rotate(' + ang.toFixed(0) + ')"><path d="M0 2 L0 -30" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></g>'
      + '<circle cx="50" cy="46" r="3" fill="currentColor"/>'
      + '</svg>'
      + '<div class="sub">' + (p == null ? '—' : (p > 1013 ? '높음 · 맑은 날' : p < 1005 ? '낮음 · 흐리기 쉬움' : '보통')) + '</div></div>';
  }

  function skeleton(c) {
    return '<header class="wxhero" style="background:' + heroGrad(1, true) + '">'
      + '<div class="wxnav"><button type="button" class="wxbtn" data-wx-close aria-label="닫기">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'
      + '<span class="sp"></span></div>'
      + '<div class="wxmain"><div class="wxplace">' + esc(c.name) + '</div>'
      + '<div class="wxbig">—°</div><div class="wxcond">불러오는 중…</div></div></header>'
      + '<div class="wxbody"><section class="wxsec"><div class="wxskel" style="width:60%"></div>'
      + '<div class="wxskel" style="width:90%"></div><div class="wxskel" style="width:75%"></div></section>'
      + '<section class="wxsec"><div class="wxskel" style="width:40%"></div><div class="wxskel" style="height:70px"></div></section></div>';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ── 진입점 ─────────────────────────────────────────────────── */
  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('.np-wcard')) {
      e.preventDefault();
      open('busan');
      return;
    }
    var trig = t.closest('[data-wx-open]');
    if (trig) { e.preventDefault(); open(trig.getAttribute('data-wx-open') || 'busan'); }
  }, false);

  D.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen()) close();
  });

  /* 새로 그려진 신문 카드에도 '눌러서 크게' 힌트 */
  var mo = new MutationObserver(function () {
    var cards = D.querySelectorAll('.np-wcard');
    for (var i = 0; i < cards.length; i++) {
      var el = cards[i];
      if (el.getAttribute('data-wx') === '1') continue;
      el.setAttribute('data-wx', '1');
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('title', '눌러서 주간·전국 날씨 보기');
      var base = el.getAttribute('aria-label') || '';
      el.setAttribute('aria-label', base + ' — 눌러서 주간 예보 보기');
      el.style.cursor = 'pointer';
      el.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open('busan'); }
      });
    }
  });
  if (D.body) mo.observe(D.body, { childList: true, subtree: true });

  window.sg5Weather = {
    open: open, close: close,
    refresh: function () { fetchAll(true); },
    data: function () { return S.data; }
  };
})();
