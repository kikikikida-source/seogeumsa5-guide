/* ═══════════════════════════════════════════════════════════════════════════
   v351 · 전국날씨 지도 카드 + 공유용 PNG
   ───────────────────────────────────────────────────────────────────────────
   [요청] 2026-12-13 사용자 (전국날씨 지도 캡처 2장과 함께)
     · "오늘의 날씨는 이렇게 구성되면 좋을 것 같애. 이미지도 깔끔하고 보기 좋네.
        뉴스기사, 만화 공유할때 같이 공유할 수 있으면 좋을 것 같애."
   ───────────────────────────────────────────────────────────────────────────
   [화면]  오늘의 신문 상단(지면 머리·부제 아래, 만화 카드 위)에 지도 카드
     · v356 — 평소에는 **접힘**: 한 줄 요약(`🌦 오늘 전국날씨 · 서울 1°/6° · 부산 9°/11°`
       + `펼치기 ▾` + 오른쪽 작은 공유 버튼)만 보여 지면이 길어지지 않는다.
       줄을 누르면 지도·7일 예보가 부드럽게 펼쳐지고(`aria-expanded`, `접기 ▴`).
       접힌 상태에서도 데이터 로드와 share PNG(images())는 그대로 돈다.
     · 요일 탭 7개(오늘~+6일) · 오늘은 `현재 | 오전 | 오후` 세그먼트
     · 지도: GADM 2013 시도 경계(공개 데이터)를 메르카토르로 투영한 경로
       (js/sg5-v351-wxmap-geo.js) · 17개 거점 도시 아이콘+기온
     · 백령·울릉/독도는 자리를 줄여 가장자리에 찍는다(날씨 앱과 같은 방식, 카드에 적음)
   ───────────────────────────────────────────────────────────────────────────
   [값] Open-Meteo forecast — 17개 좌표를 **한 번에**(batch) 부른다.
     · current                  → 현재 기온·날씨
     · hourly 09시 / 15시        → 오전·오후 대표값(기온·날씨·강수확률)
     · daily forecast_days=7    → 오늘~+6일 최저/최고·날씨
     · timezone=Asia/Seoul. 어느 값이든 **그 날짜**의 것만 쓴다(어제 예보 혼입 금지).
     · 25분 localStorage 캐시(sg5.wxmap.v1) · 실패하면 캐시 → 오류 안내+다시 시도
   ───────────────────────────────────────────────────────────────────────────
   [공유] window.sg5WxMap
   ───────────────────────────────────────────────────────────────────────────
   [v364.2 · 2026-12-14] 사용자 요청(스크린샷 2장)
     · "아래 글은 다 지우고 해당 이미지를 오른쪽 아래에 삽입해줘"
     · 날씨 지도 맨 아래 흰 띠 글(`자료 Open-Meteo · 18:45 기준 · 백령·울릉/독도는
       자리를 줄여 표시` · `서금사5구역`)를 **화면·공유 PNG 모두**에서 걷어냈다.
     · 그 오른쪽 아래 자리에 전용 앱 아이콘 `새 아파트 단지 5`(/icons/apk-tower.png)를
       지도 좌표(1000×1786) 기준 x 874 · y 1662 · 100 으로 넣었다 — 제주 아래 바다 위,
       도시 라벨과 겹치지 않는 자리. 화면은 SVG(그림자 필터), PNG 는 캔버스 같은 값.
   ───────────────────────────────────────────────────────────────────────────
   [공유] window.sg5WxMap
     · images()        → Promise<[{dataUrl, blob, name, label}]> 오늘 오전·오후 2장
     · imageOf(day, p) → 한 장(현재 보기) — 카드의 공유 버튼
     · shareSet(items) → 전용 앱 shareImages / navigator.share({files}) / 미리보기 시트
     · 신문·만화 공유는 이 모듈의 images() 를 받아 함께 보낸다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__sg5v351wxmap) return;
  window.__sg5v351wxmap = 1;

  var W = window, D = document;
  var GEO = W.__SG5_WXMAP_GEO || null;

  /* ── 거점 17곳 — 이름·좌표(시청/중심). geo 파일의 x,y 와 id 로 맞춘다. ── */
  var CITIES = [
    { id: 'baengnyeong', n: '백령',    lat: 37.9660, lon: 124.7160 },
    { id: 'seoul',       n: '서울',    lat: 37.5665, lon: 126.9780 },
    { id: 'chuncheon',   n: '춘천',    lat: 37.8813, lon: 127.7298 },
    { id: 'gangneung',   n: '강릉',    lat: 37.7519, lon: 128.8761 },
    { id: 'suwon',       n: '수원',    lat: 37.2636, lon: 127.0286 },
    { id: 'cheongju',    n: '청주',    lat: 36.6424, lon: 127.4890 },
    { id: 'andong',      n: '안동',    lat: 36.5684, lon: 128.7294 },
    { id: 'ulleung',     n: '울릉/독도', lat: 37.4844, lon: 130.9057 },
    { id: 'jeonju',      n: '전주',    lat: 35.8242, lon: 127.1480 },
    { id: 'daejeon',     n: '대전',    lat: 36.3504, lon: 127.3845 },
    { id: 'daegu',       n: '대구',    lat: 35.8714, lon: 128.6014 },
    { id: 'ulsan',       n: '울산',    lat: 35.5384, lon: 129.3114 },
    { id: 'gwangju',     n: '광주',    lat: 35.1595, lon: 126.8526 },
    { id: 'mokpo',       n: '목포',    lat: 34.8118, lon: 126.3922 },
    { id: 'yeosu',       n: '여수',    lat: 34.7604, lon: 127.6622 },
    { id: 'busan',       n: '부산',    lat: 35.1796, lon: 129.0756 },
    { id: 'jeju',        n: '제주',    lat: 33.4996, lon: 126.5312 }
  ];

  /* v353 — 날씨 아이콘 2배(84 → 168). 아이콘 중심 (ix,iy), 글자 기준점 (lx,ly),
     글자 정렬 a. 아이콘이 커진 만큼 17곳을 겹치지 않게 펼쳐 두었다(값은 1000 폭
     좌표계의 도시 좌표 기준 오프셋). 아이콘은 도시 자리 위에 두고, 라벨은 아이콘
     아래(또는 옆)에 붙인다. */
  var ICON = 168;
  var ICON_H = ICON / 2;
  /* v364.2 — 지도 오른쪽 아래 앱 아이콘 배지(`새 아파트 단지 5`).
     요청: "아래 글은 다 지우고 해당 이미지를 오른쪽 아래에 삽입해줘".
     좌표는 **도시 좌표와 같은 땅 좌표계**(1000 × 1696, 위 90 은 화면·PNG 가 따로 더한다)
     기준 오른쪽 아래 — 제주 아래 바다 위, 울산·부산·제주 라벨과 겹치지 않는 자리다.
     화면 SVG 와 공유 PNG 가 같은 값. */
  var LOGO_SRC = 'icons/apk-tower.png';
  var LOGO = { s: 100, x: 866, y: 1566 };
  /* v353 — 아이콘 위쪽 여유 하늘. 카드 위에 뜨는 `현재/오전/오후` 알약 자리와
     키워진 아이콘이 부딪히지 않도록 지도 위에 90 만큼 하늘을 더 둔다(모든 카드 폭 공통). */
  var TOPY = 90;
  var LAY = W.__SG5_WXMAP_LAY || {
    baengnyeong: { ix:   40.8, iy:  -87.6, lx:   40.8, ly:   43.4, a: 'middle' },   /* 백령 */
    seoul:       { ix:    5.3, iy: -191.8, lx:    5.3, ly:  -60.7, a: 'middle' },   /* 서울 */
    chuncheon:   { ix:   15.9, iy:  -89.2, lx:   15.9, ly:   41.9, a: 'middle' },   /* 춘천 */
    gangneung:   { ix:   -0.7, iy:  -90.2, lx:   -0.7, ly:   40.9, a: 'middle' },   /* 강릉 */
    suwon:       { ix:  -38.1, iy:  -51.4, lx:  -38.1, ly:   79.7, a: 'middle' },   /* 수원 */
    cheongju:    { ix:   32.4, iy: -182.7, lx:   32.4, ly:  -51.6, a: 'middle' },   /* 청주 */
    andong:      { ix:   -0.4, iy:  -97.0, lx:   -0.4, ly:   34.1, a: 'middle' },   /* 안동 */
    ulleung:     { ix:  -31.1, iy:  -86.4, lx:   48.0, ly:   44.7, a: 'end' },   /* 울릉/독도 */
    jeonju:      { ix:  -80.5, iy:  -90.6, lx:  -80.5, ly:   40.5, a: 'middle' },   /* 전주 */
    daejeon:     { ix:   40.0, iy:  -34.0, lx:   40.0, ly:   91.1, a: 'middle' },   /* 대전 */
    daegu:       { ix:   -6.3, iy:  -58.0, lx:   -6.3, ly:   73.0, a: 'middle' },   /* 대구 */
    ulsan:       { ix:   13.9, iy: -123.4, lx:   13.9, ly:    7.6, a: 'middle' },   /* 울산 */
    gwangju:     { ix:   37.3, iy:  -48.4, lx:   37.3, ly:   82.7, a: 'middle' },   /* 광주 */
    mokpo:       { ix:  -32.6, iy:  -85.5, lx:  -32.6, ly:   45.5, a: 'middle' },   /* 목포 */
    yeosu:       { ix:   28.8, iy:  -86.5, lx:   28.8, ly:   44.6, a: 'middle' },   /* 여수 */
    busan:       { ix:   -1.9, iy:    8.0, lx:   -1.9, ly:  132.8, a: 'middle' },   /* 부산 */
    jeju:        { ix:    0.1, iy:  -91.4, lx:    0.1, ly:   39.7, a: 'middle' },   /* 제주 */
  };

  var WG = ['일', '월', '화', '수', '목', '금', '토'];
  var API = 'https://api.open-meteo.com/v1/forecast';
  var CACHE_KEY = 'sg5.wxmap.v1';
  var TTL = 25 * 60 * 1000;
  var FONT = '"Noto Sans KR","Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic",sans-serif';

  var S = {
    data: null,          /* {id:{cur,am,pm,days[]}} */
    ts: 0,
    stale: false,
    loading: 0,
    err: '',
    day: 0,
    period: 'am',        /* 오전 기본 — 단톡방 아침 공유 */
    open: false,         /* v356 — 평소 접힘. 누를 때만 펼친다 */
    sig: ''
  };

  /* ── 작은 도구 ─────────────────────────────────────────────── */
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  /* 기기 시간대와 무관하게 서울 날짜·시각을 얻는다 */
  function seoulNow() {
    var n = new Date();
    return new Date(n.getTime() + (n.getTimezoneOffset() + 540) * 60000);
  }
  function isoOf(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function todayISO() { return isoOf(seoulNow()); }
  function round1(v) { return v == null || isNaN(v) ? null : Math.round(Number(v)); }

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
    return '흐림';
  }
  /* WMO → 그림 종류 */
  function famOf(c) {
    c = Number(c);
    if (c === 0) return 'sun';
    if (c === 1 || c === 2) return 'part';
    if (c === 3) return 'cloud';
    if (c === 45 || c === 48) return 'fog';
    if (c >= 95) return 'thunder';
    if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'snow';
    return 'rain';          /* 51~67, 80~82, 그 밖의 비 계열 */
  }
  function dayName(iso, idx) {
    if (idx === 0) return '오늘';
    var p = String(iso || '').split('-');
    if (p.length < 3) return '';
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return WG[d.getDay()];
  }
  function dateMD(iso) {
    var p = String(iso || '').split('-');
    return p.length >= 3 ? (+p[1]) + '.' + pad2(+p[2]) : '';
  }

  /* ── 데이터 ─────────────────────────────────────────────────── */
  function readCache() {
    try {
      var o = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (o && o.day === todayISO() && o.data && o.ts) return o;
    } catch (e) {}
    return null;
  }
  function writeCache(data) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), day: todayISO(), data: data })); } catch (e) {}
  }

  function norm(one, cid) {
    if (!one) return null;
    var cur = one.current || {};
    var h = one.hourly || {}, dy = one.daily || {};
    var today = todayISO();
    var times = h.time || [];
    function hourlyAt(isoKey) {
      for (var i = 0; i < times.length; i++) {
        if (String(times[i]).slice(0, 13) === isoKey) {
          return {
            t: round1((h.temperature_2m || [])[i]),
            c: (h.weather_code || [])[i],
            pop: round1((h.precipitation_probability || [])[i])
          };
        }
      }
      return null;
    }
    var days = [];
    var dts = dy.time || [];
    for (var m = 0; m < dts.length && m < 7; m++) {
      days.push({
        d: String(dts[m] || '').slice(0, 10),
        code: (dy.weather_code || [])[m],
        tmax: round1((dy.temperature_2m_max || [])[m]),
        tmin: round1((dy.temperature_2m_min || [])[m]),
        pop: round1((dy.precipitation_probability_max || [])[m])
      });
    }
    /* 어제 예보가 섞이지 않게 — 오늘 날짜의 날짜 칸부터 쓴다 */
    if (days.length && days[0].d !== today) {
      var k = -1;
      for (var j = 0; j < days.length; j++) if (days[j].d === today) { k = j; break; }
      if (k < 0) days = [];
      else days = days.slice(k);
    }
    var curT = cur.time ? String(cur.time).slice(0, 10) : '';
    var out = {
      cur: (curT && curT === today && cur.temperature_2m != null)
        ? { t: round1(cur.temperature_2m), c: cur.weather_code, isDay: cur.is_day !== 0 }
        : null,
      am: hourlyAt(today + 'T09'),
      pm: hourlyAt(today + 'T15'),
      days: days
    };
    if (!out.am) out.am = hourlyAt(today + 'T10');   /* 10시 대표 허용 */
    return out;
  }

  function fetchAll(payload) {
    if (S.loading > 0 && payload && payload.silent) return S.inflight;
    var lat = CITIES.map(function (c) { return c.lat; }).join(',');
    var lon = CITIES.map(function (c) { return c.lon; }).join(',');
    var url = API + '?latitude=' + lat + '&longitude=' + lon
      + '&current=temperature_2m,weather_code,is_day'
      + '&hourly=temperature_2m,weather_code,precipitation_probability'
      + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max'
      + '&timezone=Asia%2FSeoul&forecast_days=7';
    S.loading++;
    S.err = '';
    render();
    var p = new Promise(function (resolve) {
      var done = false;
      function finish(v) {
        if (done) return;
        done = true;
        S.loading = Math.max(0, S.loading - 1);
        S.inflight = null;
        if (v) {
          S.data = v; S.ts = Date.now(); S.stale = false; S.err = '';
          writeCache(v);
        } else {
          S.err = 'network';
        }
        render();
        resolve(v);
      }
      setTimeout(function () { finish(null); }, 8000);
      fetch(url, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (!j) return finish(null);
          var arr = Array.isArray(j) ? j : [j];
          var data = {};
          CITIES.forEach(function (c, i) {
            var one = arr[i] || (arr.length === 1 ? arr[0] : null);
            var v = norm(one, c.id);
            if (v) data[c.id] = v;
          });
          var okN = 0;
          for (var k in data) if (data[k] && data[k].days && data[k].days.length) okN++;
          finish(okN >= 8 ? data : null);
        }, function () { finish(null); });
    });
    S.inflight = p;
    return p;
  }

  function ensureData() {
    var c = readCache();
    if (c && Date.now() - c.ts < TTL) {
      S.data = c.data; S.ts = c.ts; S.stale = false;
      render();
      return Promise.resolve(S.data);
    }
    if (c) { S.data = c.data; S.ts = c.ts; S.stale = true; render(); }
    if (S.inflight) return S.inflight;
    return fetchAll();
  }

  /* ── 값 꺼내기 ─────────────────────────────────────────────── */
  function dayAt(i) {
    var any = firstCity();
    if (!any || !any.days || !any.days.length) return null;
    return any.days[i] || null;
  }
  function firstCity() {
    if (!S.data) return null;
    for (var i = 0; i < CITIES.length; i++) if (S.data[CITIES[i].id]) return S.data[CITIES[i].id];
    return null;
  }
  function daysList() {
    var f = firstCity();
    if (f && f.days && f.days.length) return f.days;
    /* 자료가 없어도 탭은 오늘부터 7일로 그린다 */
    var out = [], d = seoulNow();
    for (var i = 0; i < 7; i++) {
      out.push({ d: isoOf(d), code: null, tmax: null, tmin: null });
      d = new Date(d.getTime() + 86400000);
    }
    return out;
  }
  /* 한 도시의 그 날·그 시간대 값 {t,c,pop,kind:'hour'|'day'} */
  function valueOf(cid, dayIdx, period) {
    var d = S.data && S.data[cid];
    if (!d) return null;
    var day = d.days && d.days[dayIdx];
    if (!day) return null;
    if (dayIdx === 0 && period !== 'day') {
      var h = period === 'cur' ? d.cur : (period === 'am' ? d.am : d.pm);
      if (h && h.t != null) return { t: h.t, c: h.c, pop: h.pop, kind: 'hour' };
      if (period === 'cur' && d.cur && d.cur.t != null) return { t: d.cur.t, c: d.cur.c, kind: 'hour' };
    }
    return { t: day.tmax, c: day.code, tmin: day.tmin, tmax: day.tmax, pop: day.pop, kind: 'day' };
  }

  /* ── 아이콘 ─────────────────────────────────────────────────
     v251 날씨 모달과 같은 모양(44 상자)을 쓴다 — 사이트 안에서 그림이 통일된다. */
  var IC_SUN_RAYS = 'M19 4.6v3.2M19 30.2v3.2M4.6 19h3.2M30.2 19h3.2M8.8 8.8l2.3 2.3M26.9 26.9l2.3 2.3M29.2 8.8l-2.3 2.3M11.1 26.9l-2.3 2.3';
  /* v353 — 그림마다 44 상자 안에서 차지하는 크기가 달랐다(해 31, 구름 18). 아이콘을 2배로
     키우면서 종류끼리 크기가 맞도록 각 그림의 실제 범위를 재어 공통 상자(IFILL)에 꽉 채운다.
     화면 SVG·공유 PNG 가 같은 변환을 쓴다.
     v355 — 구름 모양을 새로 그렸다. v353 은 구름을 39 상자에 꽉 채워 바닥이 깎인 네모 덩어리
     처럼 보였다. 지금 구름은 가로:세로 1.45:1 로 눕히고, 양 끝이 둥글고 봉우리 3개가 자연스럽게
     솟은 실루엣이며, 원호(A)로만 그려 봉우리가 완전히 둥글다. 흐림·해+구름·비·눈·안개·번개가
     모두 같은 구름 한 벌을 쓰고, 위에서 아래로 흐르는 그라데이션과 왼쪽 위 하이라이트로
     은은한 입체감을 준다. */
  var IB = {
    sun:     [3.55, 3.55, 34.45, 34.45],
    part:    [2.55, 1.55, 46.45, 35.54],
    cloud:   [4.95, 9.49, 38.68, 33.10],
    fog:     [4.25, 5.79, 39.38, 39.18],
    rain:    [4.10, 5.64, 39.53, 39.13],
    snow:    [4.25, 5.79, 39.38, 39.38],
    thunder: [4.95, 6.49, 38.68, 41.10]
  };
  var IFILL = 39;
  function iconXf(fam) {
    var b = IB[fam] || IB.cloud;
    var w = b[2] - b[0], h = b[3] - b[1];
    var s = IFILL / Math.max(w, h);
    var cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
    return { s: s, tx: 22 - cx * s, ty: 22 - cy * s };
  }
  /* 구름 — 왼끝 원호 · 왼 봉우리 · 가운데 봉우리 · 오른끝 원호 · 바닥 원호 2개 */
  var IC_CLOUD = 'M15.05 30.98A5.80 5.80 0 1 1 10.77 20.82A5.80 5.80 0 0 1 17.19 16.45A8.40 8.40 0 1 1 33.04 21.80A5.20 5.20 0 1 1 30.15 31.36A4.80 4.80 0 0 1 22.78 30.22A4.80 4.80 0 0 1 15.05 30.98Z';
  /* 비 3줄 · 눈 3줄 · 안개 2줄 · 번개 — 올린 구름(위로 3) 아래에 붙는다 */
  var IC_DROP = 'M14.60 30.98L12.40 37.78M21.60 30.98L19.40 37.78M28.60 30.98L26.40 37.78';
  var IC_FLAKE = 'M21.60 30.58V38.18M17.40 32.98L25.80 36.78M25.80 32.98L17.40 36.78';
  var IC_FOG = 'M11.60 33.78H32.00M15.20 37.98H28.40';
  var IC_BOLT = 'M28.40 26.40L22.60 35.00H26.20L24.20 40.60L29.80 32.00H26.20Z';
  /* 구름 하이라이트 — 왼쪽 위에서 은은하게 번지는 흰 빛(입체감). 화면·PNG 같은 값. */
  var HL = [8.0, 15.0, 22.0];
  var CLOUD_TOP = 9.99, CLOUD_BOT = 32.60;      /* 그라데이션 세로 범위 */
  var PART_T = [11.8, 5.8], PART_S = 0.88;      /* 해+구름에서 구름 자리·크기 */
  var CLOUD_UP = -3;                             /* 비·눈·안개·번개에서 구름을 올리는 양 */

  function iconSVG(code, size, uid) {
    var fam = famOf(code);
    var g1 = 'wxms' + uid, g2 = 'wxmc' + uid, g3 = 'wxmr' + uid, g4 = 'wxmh' + uid;
    var defs = '<defs>'
      + '<linearGradient id="' + g1 + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD75E"/><stop offset="1" stop-color="#FFA51F"/></linearGradient>'
      + '<linearGradient id="' + g2 + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".62" stop-color="#F2F7FC"/><stop offset="1" stop-color="#B2C7D9"/></linearGradient>'
      + '<linearGradient id="' + g3 + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD9FF"/><stop offset="1" stop-color="#2E9BE6"/></linearGradient>'
      + '<radialGradient id="' + g4 + '" gradientUnits="userSpaceOnUse" cx="' + HL[0] + '" cy="' + HL[1] + '" r="' + HL[2] + '">'
      + '<stop offset="0" stop-color="#FFFFFF" stop-opacity=".9"/><stop offset=".55" stop-color="#FFFFFF" stop-opacity=".35"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>'
      + '</defs>';
    var sun = '<circle cx="19" cy="19" r="7.4" fill="url(#' + g1 + ')"/>'
      + '<path d="' + IC_SUN_RAYS + '" fill="none" stroke="url(#' + g1 + ')" stroke-width="2.1" stroke-linecap="round"/>';
    var cloud = '<path d="' + IC_CLOUD + '" fill="url(#' + g2 + ')"/>'
      + '<path d="' + IC_CLOUD + '" fill="url(#' + g4 + ')"/>'
      + '<path d="' + IC_CLOUD + '" fill="none" stroke="#8FAAC2" stroke-opacity=".55" stroke-width="1"/>';
    var cloudUp = '<g transform="translate(0,' + CLOUD_UP + ')">' + cloud + '</g>';
    var drop = '<path d="' + IC_DROP + '" fill="none" stroke="url(#' + g3 + ')" stroke-width="2.7" stroke-linecap="round"/>';
    var flake = '<path d="' + IC_FLAKE + '" fill="none" stroke="#E8F4FE" stroke-width="2.4" stroke-linecap="round"/>';
    var fog = '<path d="' + IC_FOG + '" fill="none" stroke="#D7E6F2" stroke-width="2.4" stroke-linecap="round"/>';
    var bolt = '<path d="' + IC_BOLT + '" fill="#FFD60A"/>';
    var body;
    if (fam === 'sun') body = sun;
    else if (fam === 'part') {
      body = '<g transform="translate(-1,-2)">' + sun + '</g>'
        + '<g transform="translate(' + PART_T[0] + ',' + PART_T[1] + ') scale(' + PART_S + ')">' + cloud + '</g>';
    }
    else if (fam === 'cloud') body = cloud;
    else if (fam === 'fog') body = cloudUp + fog;
    else if (fam === 'rain') body = cloudUp + drop;
    else if (fam === 'snow') body = cloudUp + flake;
    else body = cloudUp + bolt;
    var X = iconXf(fam);
    body = '<g transform="translate(' + X.tx.toFixed(2) + ' ' + X.ty.toFixed(2) + ') scale('
      + X.s.toFixed(4) + ')">' + body + '</g>';
    return '<svg class="wxm-ic" viewBox="0 0 44 44" width="' + size + '" height="' + size
      + '" aria-hidden="true" focusable="false">' + defs + body + '</svg>';
  }

  /* ── 지도 SVG (화면) ───────────────────────────────────────── */
  function mapSVG(scale) {
    var G = GEO;
    var sc = scale || 1;
    var out = [];
    var VH = G.H + TOPY;
    out.push('<svg class="wxm-svg" viewBox="0 0 ' + Math.round(G.W * sc) + ' ' + Math.round(VH * sc)
      + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="전국 날씨 지도">');
    out.push('<defs><linearGradient id="wxmSky" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0" class="wxm-sky-a"/><stop offset="1" class="wxm-sky-b"/></linearGradient>'
      /* v364.2 — 아이콘 배지 그림자(바다 위에서 은은하게 떠 보이게) */
      + '<filter id="wxmLogoSh" x="-30%" y="-30%" width="160%" height="160%">'
      + '<feDropShadow dx="0" dy="3" stdDeviation="6" flood-color="#0A2A46" flood-opacity=".30"/>'
      + '</filter></defs>');
    out.push('<rect x="0" y="0" width="' + Math.round(G.W * sc) + '" height="' + Math.round(VH * sc) + '" fill="url(#wxmSky)"/>');
    out.push('<g class="wxm-land" transform="translate(0 ' + (TOPY * sc) + ') scale(' + sc + ')">');
    G.prov.forEach(function (p) { out.push('<path d="' + p.d + '"/>'); });
    out.push('</g>');
    /* 가장자리 섬 — 자리를 줄여 찍은 점 */
    out.push('<g transform="translate(0 ' + (TOPY * sc) + ') scale(' + sc + ')">');
    ['baengnyeong', 'ulleung'].forEach(function (id) {
      var c = geoCity(id);
      if (!c) return;
      out.push('<circle class="wxm-isl" cx="' + c.x + '" cy="' + c.y + '" r="6"/>');
      if (id === 'ulleung') out.push('<circle class="wxm-isl" cx="' + (c.x + 20) + '" cy="' + (c.y - 10) + '" r="2.6"/>');
    });
    out.push('</g>');

    /* 도시 — 아이콘 + 이름·기온 */
    out.push('<g transform="translate(0 ' + (TOPY * sc) + ') scale(' + sc + ')">');
    CITIES.forEach(function (c, idx) {
      var g = geoCity(c.id);
      if (!g) return;
      var lay = LAY[c.id] || { ix: 0, iy: -46, lx: 0, ly: 34, a: 'middle' };
      var v = valueOf(c.id, S.day, S.day === 0 ? S.period : 'day');
      out.push('<g class="wxm-city" data-wxm-city="' + c.id + '">');
      out.push('<g transform="translate(' + (g.x + lay.ix - ICON_H) + ',' + (g.y + lay.iy - ICON_H) + ')">'
        + iconSVG(v && v.c, ICON, c.id) + '</g>');
      out.push('<text class="wxm-lab" x="' + (g.x + lay.lx) + '" y="' + (g.y + lay.ly) + '" text-anchor="' + lay.a + '">'
        + '<tspan class="nm">' + esc(c.n) + '</tspan>'
        + tempTspan(v, S.day === 0 && S.period === 'cur') + '</text>');
      out.push('</g>');
    });
    out.push('</g>');
    /* v364.2 — 오른쪽 아래 앱 아이콘 배지(예전 `서금사5구역` 글자 자리) */
    out.push('<g transform="translate(0 ' + (TOPY * sc) + ') scale(' + sc + ')" filter="url(#wxmLogoSh)">'
      + '<image class="wxm-logo" href="' + LOGO_SRC + '" x="' + LOGO.x + '" y="' + LOGO.y
      + '" width="' + LOGO.s + '" height="' + LOGO.s + '" preserveAspectRatio="xMidYMid meet"/>'
      + '</g>');
    out.push('</svg>');
    return out.join('');
  }
  function tempTspan(v, isNow) {
    if (!v) return '';
    if (v.kind === 'day') {
      if (v.tmax == null && v.tmin == null) return '';
      var hi = v.tmax == null ? '—' : v.tmax + '°';
      var lo = v.tmin == null ? '—' : v.tmin + '°';
      return '<tspan class="tp day" dx="7">' + esc(lo + '/' + hi) + '</tspan>';
    }
    if (v.t == null) return '';
    /* v499 — 현재 기온은 오늘 범위(최저/최고)와 다른 값이라 '지금'을 붙여 구분 */
    if (isNow) return '<tspan class="tp now" dx="6">지금 ' + v.t + '°</tspan>';
    return '<tspan class="tp" dx="6">' + v.t + '°</tspan>';
  }
  function geoCity(id) {
    if (!GEO) return null;
    for (var i = 0; i < GEO.cities.length; i++) if (GEO.cities[i].id === id) return GEO.cities[i];
    return null;
  }

  /* ── 카드 마크업 ───────────────────────────────────────────── */
  var CSS = ''
    + '.wxm{--wxm-sky-a:#86CBF8;--wxm-sky-b:#5AB2EC;--wxm-land:#FFFDF7;--wxm-coast:#B7D2E6;'
    + '--wxm-ink:#0E3251;--wxm-ink2:#2B5F87;--wxm-halo:rgba(255,255,255,.72);--wxm-blue:#1688F0;'
    + '--wxm-card:#FFFFFF;--wxm-line:#E2EAF3;--wxm-mu:#7D8B9C;'
    + 'margin:16px 0 4px;border-radius:18px;overflow:hidden;background:var(--wxm-card);'
    + 'border:.5px solid var(--wxm-line);box-shadow:0 3px 14px rgba(16,42,67,.10);'
    + 'font-family:' + FONT + ';color:var(--wxm-ink);-webkit-text-size-adjust:100%}'
    + ':root[data-theme="dark"] .wxm{--wxm-sky-a:#12395C;--wxm-sky-b:#071C30;--wxm-land:#1B3F60;'
    + '--wxm-coast:#3A6B95;--wxm-ink:#EAF4FF;--wxm-ink2:#B7D3EA;--wxm-halo:rgba(4,14,24,.8);'
    + '--wxm-card:#12161B;--wxm-line:#26313C;--wxm-mu:#8FA1B4;box-shadow:none}'
    + '.wxm *{box-sizing:border-box}'
    + '.wxm-hd{display:flex;align-items:center;gap:3px;padding:6px 7px}'
    /* v356 — 한 줄 요약 헤더(접힘). 줄 전체를 누르면 펼쳐진다. */
    + '.wxm-sum{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:6px;border:0;background:transparent;'
    + 'font:inherit;color:inherit;text-align:left;cursor:pointer;padding:5px 3px;border-radius:10px;'
    + '-webkit-tap-highlight-color:transparent}'
    + '.wxm-sum:active{background:rgba(120,145,170,.13)}'
    + '.wxm-ico{flex:0 0 auto;font-size:13px;line-height:1;letter-spacing:0}'
    + '.wxm-st{min-width:0;flex:1 1 auto;display:flex;align-items:baseline;gap:3px;overflow:hidden}'
    + '.wxm-st b{flex:0 0 auto;font-size:11.5px;font-weight:800;letter-spacing:-.035em;white-space:nowrap}'
    + '.wxm-st em{min-width:0;font-style:normal;font-size:10px;font-weight:700;color:var(--wxm-ink2);'
    + 'letter-spacing:-.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;'
    + 'font-variant-numeric:tabular-nums}'
    + '.wxm-cta{flex:0 0 auto;display:flex;align-items:center;gap:2px;white-space:nowrap;'
    + 'font-size:10px;font-weight:800;letter-spacing:-.02em;color:var(--wxm-blue)}'
    + '.wxm-cv{font-style:normal;font-size:9px;line-height:1;display:inline-block;'
    + 'transition:transform .24s cubic-bezier(.22,.9,.24,1)}'
    /* v532 — 화살표는 회전 대신 글자를 바꾼다(접힘 ▾ / 펼침 ▴) */
    + '.wxm.is-open .wxm-cv{transform:none}'
    + '.wxm-body{display:grid;grid-template-rows:0fr;opacity:0;'
    + 'transition:grid-template-rows .30s cubic-bezier(.22,.9,.24,1),opacity .16s ease}'
    + '.wxm.is-open .wxm-body{grid-template-rows:1fr;opacity:1;'
    + 'transition:grid-template-rows .30s cubic-bezier(.22,.9,.24,1),opacity .22s ease .05s}'
    + '.wxm-in{overflow:hidden;min-height:0}'
    + '.wxm-tt{font-size:15px;font-weight:800;letter-spacing:-.03em;display:flex;align-items:baseline;gap:6px;'
    + 'min-width:0;white-space:nowrap}'
    + '.wxm-tt em{font-style:normal;font-size:10px;font-weight:700;color:var(--wxm-mu);letter-spacing:-.01em}'
    + '.wxm-sh{flex:0 0 auto;width:44px;height:44px;border-radius:12px;border:.5px solid var(--wxm-line);'
    + 'background:transparent;color:var(--wxm-ink2);display:grid;place-items:center;cursor:pointer;padding:0}'
    + '.wxm-sh svg{width:18px;height:18px}'
    + '.wxm-sh:active{transform:scale(.94)}'
    + '.wxm-segs{position:absolute;left:8px;top:8px;z-index:2;display:flex;gap:3px;padding:3px;border-radius:12px;'
    + 'background:rgba(255,255,255,.94);box-shadow:0 2px 10px rgba(10,44,76,.20)}'
    + '.wxm-segs[hidden]{visibility:hidden}'
    + ':root[data-theme="dark"] .wxm-segs{background:rgba(9,24,40,.86)}'
    + '.wxm-seg{min-width:44px;min-height:44px;border:0;background:transparent;color:#2B5F87;font:inherit;font-size:11.5px;'
    + 'font-weight:800;letter-spacing:-.02em;padding:0 8px;border-radius:9px;cursor:pointer;'
    + 'transition:background .16s ease,color .16s ease}'
    + ':root[data-theme="dark"] .wxm-seg{color:#BFDCF3}'
    + '.wxm-seg.on{background:var(--wxm-blue);color:#fff;box-shadow:0 1px 4px rgba(12,80,150,.28)}'
    + ':root[data-theme="dark"] .wxm-seg.on{color:#fff}'
    + '.wxm-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));padding:0 6px;'
    + 'border-bottom:.5px solid var(--wxm-line)}'
    + '.wxm-day{border:0;background:transparent;font:inherit;color:var(--wxm-ink2);cursor:pointer;'
    + 'padding:5px 0 7px;display:flex;flex-direction:column;align-items:center;gap:1px;position:relative;'
    + 'min-width:0;overflow:hidden}'
    + '.wxm-day b{font-size:11.5px;font-weight:800;letter-spacing:-.02em}'
    + '.wxm-day span{font-size:8.5px;font-weight:700;color:var(--wxm-mu);letter-spacing:-.03em;'
    + 'font-variant-numeric:tabular-nums;white-space:nowrap}'
    + '.wxm-day .dd{display:none}'
    + '.wxm-day.on{color:var(--wxm-blue);box-shadow:inset 0 -3px 0 0 var(--wxm-blue)}'
    + '.wxm-day.on span{color:#4FA3EE}'
    + ':root[data-theme="dark"] .wxm-day.on span{color:#7FBCF0}'
    + '.wxm-stage{position:relative;background:var(--wxm-sky-b)}'
    + '.wxm-svg{display:block;width:100%;height:auto}'
    + '.wxm .wxm-sky-a{stop-color:var(--wxm-sky-a)}'
    + '.wxm .wxm-sky-b{stop-color:var(--wxm-sky-b)}'
    + '.wxm .wxm-land path{fill:var(--wxm-land);stroke:var(--wxm-coast);stroke-width:1.15;'
    + 'fill-rule:evenodd;stroke-linejoin:round}'
    + '.wxm .wxm-isl{fill:var(--wxm-land);stroke:var(--wxm-coast);stroke-width:1.6}'
    + '.wxm-lab{font-family:' + FONT + ';fill:var(--wxm-ink);paint-order:stroke;'
    + 'stroke:var(--wxm-halo);stroke-width:5px;stroke-linejoin:round}'
    + '.wxm-lab .nm{font-size:37px;font-weight:700;letter-spacing:-.9px}'
    + '.wxm-lab .tp{font-size:40px;font-weight:800;letter-spacing:-1.1px}'
    + '.wxm-lab .tp.day{font-size:30px;font-weight:800}'
    + '.wxm-lab .tp.now{font-size:28px;font-weight:800;letter-spacing:-.8px}'
    + '.wxm-note{padding:16px 14px 18px;font-size:11.5px;line-height:1.55;color:var(--wxm-ink2);font-weight:600}'
    + '.wxm-note b{font-weight:800}'
    + '.wxm-retry{margin-top:9px;border:0;background:var(--wxm-blue);color:#fff;font:inherit;font-size:12px;'
    + 'font-weight:800;padding:8px 14px;border-radius:9px;cursor:pointer}'
    + '.wxm{container-type:inline-size}'
    /* v478 — 360px 폰(카드 폭 ~268px)에서는 제목 글자를 빼고 🌦 + 부산·서울 기온 + 펼치기만.
       390px(카드 폭 ~298px)에서는 `전국날씨 부산 1°/8° · 서울 -5°/1°` 가 말줄임 없이 들어간다. */
    + '@container (max-width:288px){.wxm-st b{display:none}}'
    + '@container (max-width:250px){'
    /* v353 — 아이콘이 2배가 되면서 라벨을 키우면 겹친다. 좁은 카드에서도 라벨 크기는
       그대로 두고(지도가 작아지는 만큼 함께 작아진다) 날짜 표기만 바꾼다. */
    + '.wxm-day .dm{display:none}.wxm-day .dd{display:inline;font-size:8.5px;letter-spacing:-.02em}'
    + '.wxm-day b{font-size:11px}'
    + '.wxm-tt{font-size:14px}.wxm-tt em{font-size:9.5px}'
    + '.wxm-st b{font-size:11.5px}.wxm-st em{font-size:10px}'
    + '.wxm-cta{font-size:9.5px}'
    /* v353 — 좁은 카드에서는 지도가 작아져 알약이 지도 위를 더 많이 덮는다
       (아주 크게 360px 에서 백령·서울 아이콘을 가림). 알약을 줄여 지도 차지 면적을
       지도 좌표 150 아래로 유지한다. */
    + '.wxm-segs{left:6px;top:6px;padding:3px;gap:3px}'
    + '.wxm-seg{font-size:10.5px;padding:0 7px;min-width:44px;min-height:44px;border-radius:8px}'
    /* v356 — 아주 좁은 카드(아주 크게 360px 등)에서는 '펼치기' 글자와 제목을 빼고
       🌦 + 오늘 기온 + 화살표만 한 줄로 — 기온이 두 줄로 쪼개지지 않게. */
    + '.wxm-cta .wxm-cta-l{display:none}'
    + '.wxm-st b{display:none}'
    + '.wxm-st em .wxm-dot{display:none}'
    + '}'
    + '.wxm-skel{padding:10px 14px 16px}'
    + '.wxm-skel i{display:block;height:12px;border-radius:6px;background:rgba(120,145,170,.18);margin:8px 0}'
    + '[data-theme="dark"] .wxm-skel i{background:rgba(255,255,255,.09)}';

  function daysHTML() {
    var list = daysList();
    var h = '<div class="wxm-days" role="tablist" aria-label="날짜 선택">';
    for (var i = 0; i < 7 && i < list.length; i++) {
      var iso = list[i].d;
      var nm = dayName(iso, i);
      var sub = i === 0 ? '오늘' : dateMD(iso);
      /* 좁은 카드(아주 크게 등)에서는 날짜를 일(日)만 보여 칸이 겹치지 않게 한다 */
      var dd = i === 0 ? '오늘' : (iso ? String(+iso.slice(8, 10)) : '');
      h += '<button type="button" class="wxm-day' + (i === S.day ? ' on' : '') + '" role="tab"'
        + ' aria-selected="' + (i === S.day ? 'true' : 'false') + '" data-wxm-day="' + i + '">'
        + '<b>' + esc(iso ? WG[new Date(iso + 'T00:00:00').getDay()] : '') + '</b>'
        + '<span class="dm">' + esc(sub) + '</span>'
        + '<span class="dd">' + esc(dd) + '</span></button>';
    }
    return h + '</div>';
  }

  /* v356 — 접힌 줄에 쓸 한 줄 요약: `서울 1°/6° · 부산 9°/11°` (오늘 일 최저/최고)
     v478 — 부산 금정구 조합원용이므로 부산을 맨 앞에: `부산 1°/8° · 서울 -5°/1°` */
  function summaryText() {
    if (!S.data) return '';
    var out = [];
    [['busan', '부산'], ['seoul', '서울']].forEach(function (x) {
      var c = S.data[x[0]];
      var day = c && c.days && c.days[0];
      if (!day) return;
      var lo = day.tmin == null ? '—' : Math.round(day.tmin) + '°';
      var hi = day.tmax == null ? '—' : Math.round(day.tmax) + '°';
      if (day.tmin == null && day.tmax == null) return;
      out.push(x[1] + ' ' + lo + '/' + hi);
    });
    return out.join(' · ');
  }

  function cardHTML() {
    if (!GEO) return '';
    var sum = summaryText();
    var sumTxt = sum || (S.loading ? '불러오는 중…' : '지금은 받지 못했어요');
    /* v356 — 헤더는 한 줄(아이콘 · 제목 · 오늘 기온 · 펼치기/접기) + 오른쪽 작은 공유 버튼 */
    var h = '<div class="wxm-hd">'
      + '<button type="button" class="wxm-sum" data-wxm-toggle aria-expanded="' + (S.open ? 'true' : 'false')
      + '" aria-controls="wxmBody" aria-label="전국날씨 지도 ' + (S.open ? '접기' : '펼치기') + '">'
      + '<span class="wxm-ico" aria-hidden="true">🌦</span>'
      + '<span class="wxm-st"><b>전국날씨</b><em>' + esc(sumTxt) + '</em></span>'
      + '<span class="wxm-cta"><span class="wxm-cta-l">' + (S.open ? '접기' : '펼치기') + '</span>'
      + '<i class="wxm-cv" aria-hidden="true">▾</i></span>'
      + '</button>'
      + '<button type="button" class="wxm-sh" data-wxm-share aria-label="이 지도 이미지로 공유" title="이 지도 이미지로 공유">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      + '<path d="M12 3.2v10.6"/><path d="M8.4 6.8 12 3.2l3.6 3.6"/><path d="M5 13v5.6a2.2 2.2 0 0 0 2.2 2.2h9.6A2.2 2.2 0 0 0 19 18.6V13"/></svg>'
      + '</button></div>';
    h += '<div class="wxm-body" id="wxmBody"><div class="wxm-in">';
    h += daysHTML();
    if (S.loading && !S.data) {
      h += '<div class="wxm-skel"><i style="width:46%"></i><i style="width:78%"></i><i style="width:64%"></i>'
        + '<i style="height:150px"></i><i style="width:60%"></i></div>';
    } else if (!S.data) {
      h += '<div class="wxm-note">지금은 전국 날씨를 받지 못했어요. 잠시 뒤 <b>다시 시도</b>를 눌러 주세요.'
        + '<br><button type="button" class="wxm-retry" data-wxm-retry>다시 시도</button></div>';
    } else {
      h += '<div class="wxm-stage">'
        + '<div class="wxm-segs" role="tablist" aria-label="시간대 선택"' + (S.day === 0 ? '' : ' hidden') + '>'
        + ['cur|현재', 'am|오전', 'pm|오후'].map(function (x) {
          var k = x.split('|')[0], t = x.split('|')[1];
          return '<button type="button" class="wxm-seg' + (S.period === k ? ' on' : '') + '" role="tab"'
            + ' aria-selected="' + (S.period === k ? 'true' : 'false') + '" data-wxm-p="' + k + '">' + t + '</button>';
        }).join('')
        + '</div>' + mapSVG(1) + '</div>';
      /* v364.2 — 지도 아래 흰 띠(출처·기준·안내 글)는 요청대로 걷어냈다 */
    }
    return h + '</div></div>';
  }

  function weekdayOf(iso) {
    var p = String(iso || '').split('-');
    if (p.length < 3) return '';
    return WG[new Date(+p[0], +p[1] - 1, +p[2]).getDay()];
  }
  function clockOf(ts) {
    var d = new Date(ts + (new Date().getTimezoneOffset() + 540) * 60000);
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  /* ── 화면 채우기 ───────────────────────────────────────────── */
  var CARD = null;
  function ensureCard() {
    if (CARD) return CARD;
    CARD = D.createElement('section');
    CARD.id = 'sg5WxMapCard';
    CARD.className = 'wxm';
    CARD.setAttribute('aria-label', '전국 날씨 지도');
    return CARD;
  }

  /* v356 — 펼침/접힘은 다시 그리지 않고 클래스만 바꾼다(지도 SVG 재파싱·깜빡임 없음).
     데이터가 늦게 와서 innerHTML 이 갈리면 render() 가 이 함수로 상태를 다시 입힌다. */
  function applyOpen(el) {
    el = el || ensureCard();
    el.classList.toggle('is-open', !!S.open);
    var tg = el.querySelector('[data-wxm-toggle]');
    if (tg) {
      tg.setAttribute('aria-expanded', S.open ? 'true' : 'false');
      tg.setAttribute('aria-label', '전국날씨 지도 ' + (S.open ? '접기' : '펼치기'));
      var lab = tg.querySelector('.wxm-cta-l');
      if (lab) lab.textContent = S.open ? '접기' : '펼치기';
      /* v532 — 화살표 글자도 실제 열림 상태와 맞춘다 */
      var cv = tg.querySelector('.wxm-cv');
      if (cv) cv.textContent = S.open ? '▴' : '▾';
    }
  }

  function render() {
    var root = D.getElementById('newsPaperRoot');
    if (!root) return;
    var el = ensureCard();
    var html = cardHTML();
    if (!html) return;
    if (el.__html === html) { applyOpen(el); mount(); return; }
    el.__html = html;
    el.innerHTML = html;
    applyOpen(el);
    mount();
  }

  function mount() {
    var root = D.getElementById('newsPaperRoot');
    if (!root) return;
    var el = ensureCard();
    var sub = root.querySelector('.np-subhead');
    /* 지면 머리(부제) 바로 아래 — 만화 카드는 이 카드 다음에 온다(v338 이 그것을
       '제자리'로 받아들이도록 함께 맞췄다). */
    if (sub) {
      if (sub.nextElementSibling !== el) sub.insertAdjacentElement('afterend', el);
    } else if (el.parentNode !== root) {
      root.insertBefore(el, root.firstChild || null);
    }
  }

  /* 인쇄 지면이 새로 그려지면(innerHTML 교체) 카드도 다시 붙인다 */
  var mo = null;
  function watch() {
    var root = D.getElementById('newsPaperRoot');
    if (!root || mo) return;
    var queued = false;
    mo = new MutationObserver(function () {
      if (queued) return;
      queued = true;
      setTimeout(function () {
        queued = false;
        var root2 = document.getElementById('newsPaperRoot');
        if (!root2 || !root2.querySelector('.np-subhead')) return;
        mount();     /* 이미 제자리면 아무것도 하지 않는다 */
      }, 0);
    });
    mo.observe(root, { childList: true });
  }

  /* ── 조작 ─────────────────────────────────────────────────── */
  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var card = D.getElementById('sg5WxMapCard');
    if (!card || !card.contains(t)) return;
    if (t.closest('[data-wxm-toggle]')) {
      S.open = !S.open;
      applyOpen(card);
      return;
    }
    var db = t.closest('[data-wxm-day]');
    if (db) {
      S.day = Number(db.getAttribute('data-wxm-day')) || 0;
      render();
      return;
    }
    var pb = t.closest('[data-wxm-p]');
    if (pb) {
      S.period = pb.getAttribute('data-wxm-p') || 'am';
      render();
      return;
    }
    if (t.closest('[data-wxm-retry]')) { fetchAll(); return; }
    if (t.closest('[data-wxm-share]')) { shareCurrent(t.closest('[data-wxm-share]')); return; }
  }, false);

  /* ── PNG 만들기 ───────────────────────────────────────────────
     화면과 같은 지도 경로·같은 자리·같은 아이콘을 캔버스에 그린다. */
  function withFonts() {
    if (!(D.fonts && D.fonts.load)) return Promise.resolve();
    var want = ['800 54px "Noto Sans KR"', '700 36px "Noto Sans KR"', '600 28px "Noto Sans KR"',
                '800 34px "Noto Sans KR"', '700 30px "Noto Sans KR"'];
    return Promise.all(want.map(function (f) { return D.fonts.load(f, '가온°').catch(function () {}); }))
      .then(function () { return D.fonts.ready.catch(function () {}); });
  }

  function labelOf(dayIdx, period) {
    if (dayIdx !== 0) {
      var d = dayAt(dayIdx);
      return (d && d.d ? dateMD(d.d) : '') + ' ' + (d && d.d ? dayName(d.d, dayIdx) : '') + ' 전국날씨';
    }
    return (period === 'cur' ? '현재' : period === 'am' ? '오전' : '오후') + ' 전국날씨';
  }

  var PAL = {
    skyA: '#86CBF8', skyB: '#5AB2EC',
    land: '#FFFDF7', coast: '#B7D2E6', ink: '#0E3251', ink2: '#2B5F87',
    blue: '#1688F0', mu: '#7D8B9C', white: '#FFFFFF', halo: 'rgba(255,255,255,.8)'
  };
  var IC_COL = { sunA: '#FFD75E', sunB: '#FFA51F', cloudA: '#FFFFFF', cloudM: '#F2F7FC', cloudB: '#B2C7D9', dropA: '#8FD9FF', dropB: '#2E9BE6' };

  function drawIcon(ctx, code, cx, cy, size) {
    var k = size / 44;
    ctx.save();
    ctx.translate(cx - size / 2, cy - size / 2);
    ctx.scale(k, k);
    var fam = famOf(code);
    var XF = iconXf(fam);
    ctx.translate(XF.tx, XF.ty);
    ctx.scale(XF.s, XF.s);
    function sun() {
      var g = ctx.createLinearGradient(0, 12, 0, 26);
      g.addColorStop(0, IC_COL.sunA); g.addColorStop(1, IC_COL.sunB);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(19, 19, 7.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = g; ctx.lineWidth = 2.1; ctx.lineCap = 'round';
      ctx.beginPath();
      [[19, 4.6, 19, 7.8], [19, 30.2, 19, 33.4], [4.6, 19, 7.8, 19], [30.2, 19, 33.4, 19],
       [8.8, 8.8, 11.1, 11.1], [26.9, 26.9, 29.2, 29.2], [29.2, 8.8, 26.9, 11.1], [11.1, 26.9, 8.8, 29.2]]
        .forEach(function (p) { ctx.moveTo(p[0], p[1]); ctx.lineTo(p[2], p[3]); });
      ctx.stroke();
    }
    /* 화면 SVG 와 같은 구름 — 채움 그라데이션 → 하이라이트 → 테두리 순서 */
    function cloud() {
      var p = new Path2D(IC_CLOUD);
      var g = ctx.createLinearGradient(0, CLOUD_TOP, 0, CLOUD_BOT);
      g.addColorStop(0, IC_COL.cloudA); g.addColorStop(.62, IC_COL.cloudM); g.addColorStop(1, IC_COL.cloudB);
      ctx.fillStyle = g; ctx.fill(p);
      var h = ctx.createRadialGradient(HL[0], HL[1], 0, HL[0], HL[1], HL[2]);
      h.addColorStop(0, 'rgba(255,255,255,.9)');
      h.addColorStop(.55, 'rgba(255,255,255,.35)');
      h.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = h; ctx.fill(p);
      ctx.strokeStyle = 'rgba(143,170,194,.55)'; ctx.lineWidth = 1; ctx.stroke(p);
    }
    function cloudUp() { ctx.save(); ctx.translate(0, CLOUD_UP); cloud(); ctx.restore(); }
    if (fam === 'sun') sun();
    else if (fam === 'part') {
      ctx.save(); ctx.translate(-1, -2); sun(); ctx.restore();
      ctx.save(); ctx.translate(PART_T[0], PART_T[1]); ctx.scale(PART_S, PART_S); cloud(); ctx.restore();
    }
    else if (fam === 'cloud') cloud();
    else if (fam === 'fog') {
      cloudUp();
      ctx.strokeStyle = '#D7E6F2'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.stroke(new Path2D(IC_FOG));
    } else if (fam === 'rain') {
      cloudUp();
      var g2 = ctx.createLinearGradient(0, 30, 0, 38);
      g2.addColorStop(0, IC_COL.dropA); g2.addColorStop(1, IC_COL.dropB);
      ctx.strokeStyle = g2; ctx.lineWidth = 2.7; ctx.lineCap = 'round';
      ctx.stroke(new Path2D(IC_DROP));
    } else if (fam === 'snow') {
      cloudUp();
      ctx.strokeStyle = '#E8F4FE'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.stroke(new Path2D(IC_FLAKE));
    } else {
      cloudUp();
      ctx.fillStyle = '#FFD60A'; ctx.fill(new Path2D(IC_BOLT));
    }
    ctx.restore();
  }

  function drawLabel(ctx, city, g, lay, v, scale, pal) {
    var x = (g.x + lay.lx) * scale;
    var y = (g.y + lay.ly) * scale;
    var nSize = 37 * scale;
    var tSize = (v && v.kind === 'day' ? 30 : 40) * scale;
    var name = city.n;
    var temp = '';
    if (v) {
      if (v.kind === 'day') {
        if (v.tmax != null || v.tmin != null) {
          temp = (v.tmin == null ? '—' : v.tmin + '°') + '/' + (v.tmax == null ? '—' : v.tmax + '°');
        }
      } else if (v.t != null) temp = v.t + '°';
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    var gap = (lay.a === 'middle' ? 8 : 13) * scale;
    var nFont = '700 ' + (nSize).toFixed(1) + 'px ' + FONT;
    var tFont = '800 ' + (tSize).toFixed(1) + 'px ' + FONT;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = pal.halo;
    ctx.lineWidth = 6 * scale;
    ctx.font = nFont;
    var wIn = ctx.measureText(name).width;
    ctx.font = tFont;
    var wT = temp ? ctx.measureText(temp).width : 0;
    var total = wIn + (temp ? gap + wT : 0);
    var startX = x;
    if (lay.a === 'middle') startX = x - total / 2;
    else if (lay.a === 'end') startX = x - total;
    /* 이름 */
    ctx.font = nFont;
    ctx.fillStyle = pal.ink;
    if (ctx.lineWidth) ctx.strokeText(name, startX, y);
    ctx.fillText(name, startX, y);
    /* 기온 */
    if (temp) {
      ctx.font = tFont;
      var tx = startX + wIn + gap;
      ctx.fillStyle = pal.ink;
      ctx.strokeText(temp, tx, y);
      ctx.fillText(temp, tx, y);
    }
  }

  function drawMap(ctx, dayIdx, period, top, Wd, pal, scale, cropTop) {
    var G = GEO;
    var crop = cropTop || 0;          /* 카드 위 알약 자리로 비워 둔 하늘은 그림에서 덜어낸다 */
    var Hh = (G.H + TOPY - crop) * scale;
    /* 하늘 */
    var sg = ctx.createLinearGradient(0, top, 0, top + Hh);
    sg.addColorStop(0, pal.skyA); sg.addColorStop(1, pal.skyB);
    ctx.fillStyle = sg;
    ctx.fillRect(0, top, Wd, Hh);
    /* 땅 */
    ctx.save();
    ctx.translate(0, top - crop * scale);
    ctx.scale(scale, scale);
    ctx.translate(0, TOPY);
    ctx.fillStyle = pal.land;
    ctx.strokeStyle = pal.coast;
    ctx.lineWidth = 1.15;
    G.prov.forEach(function (p) {
      var path = new Path2D(p.d);
      ctx.fill(path, 'evenodd');
      ctx.stroke(path);
    });
    ['baengnyeong', 'ulleung'].forEach(function (id) {
      var c = geoCity(id);
      if (!c) return;
      ctx.beginPath(); ctx.arc(c.x, c.y, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (id === 'ulleung') { ctx.beginPath(); ctx.arc(c.x + 20, c.y - 10, 2.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    });
    /* 도시 */
    CITIES.forEach(function (c) {
      var g = geoCity(c.id);
      if (!g) return;
      var lay = LAY[c.id] || { ix: 0, iy: -46, lx: 0, ly: 34, a: 'middle' };
      var v = valueOf(c.id, dayIdx, dayIdx === 0 ? period : 'day');
      drawIcon(ctx, v && v.c, g.x + lay.ix, g.y + lay.iy, ICON);
      drawLabel(ctx, c, g, lay, v, 1, pal);
    });
    ctx.restore();
    /* v364.2 — 지도 오른쪽 아래 앱 아이콘 배지 */
    drawLogo(ctx, scale, top, crop);
    return Hh;
  }

  /* v364.2 — 앱 아이콘(`새 아파트 단지 5`)을 화면 SVG 와 같은 자리·같은 크기로 캔버스에.
     PNG 자체가 둥근 모서리를 가진 알파 이미지라, 그림자를 알파에 따라 입히면
     화면 SVG(feDropShadow)와 같은 결이 된다. */
  var LOGO_IMG = null, LOGO_TRIED = false;
  function loadLogo() {
    if (LOGO_IMG) return Promise.resolve(LOGO_IMG);
    return new Promise(function (res) {
      if (LOGO_TRIED || !W.Image) return res(null);
      var im = new W.Image();
      im.onload = function () { LOGO_IMG = im; LOGO_TRIED = true; res(im); };
      im.onerror = function () { LOGO_TRIED = true; res(null); };
      im.src = LOGO_SRC;
    });
  }
  function drawLogo(ctx, scale, top, crop) {
    if (!LOGO_IMG) return;
    var s = LOGO.s * scale;
    var x = LOGO.x * scale;
    var y = top + (LOGO.y + TOPY - crop) * scale;   /* 도시와 같은 땅 좌표 + 위쪽 하늘 90 */
    ctx.save();
    ctx.shadowColor = 'rgba(10,42,70,.30)';
    ctx.shadowBlur = s * 0.12;
    ctx.shadowOffsetY = s * 0.035;
    ctx.drawImage(LOGO_IMG, x, y, s, s);
    ctx.restore();
  }

  function pngOf(dayIdx, period) {
    return Promise.all([withFonts(), loadLogo()]).then(function () {
      return new Promise(function (resolve) {
        var G = GEO;
        var Wd = 1080, scale = Wd / G.W;
        var pad = 44;
        var headH = 150, cropTop = 118 + TOPY;   /* v353 — 아이콘이 커지고 위로 올라가
                                                         위쪽 하늘을 덜 잘라낸다(13px 잘림 방지) */
        var mapH = Math.round((G.H + TOPY - cropTop) * scale);
        var Ht = headH + mapH;                   /* v364.2 — 지도 아래 흰 띠(발)는 걷어냈다 */
        var cv = D.createElement('canvas');
        cv.width = Wd; cv.height = Ht;
        var ctx = cv.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, Wd, Ht);

        var list = daysList();
        var dIso = list[dayIdx] ? list[dayIdx].d : todayISO();
        var dayKo = dayName(dIso, dayIdx);

        /* 머리 — 제목·날짜·기간 */
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#0E3251';
        ctx.font = '800 52px ' + FONT;
        ctx.fillText(dayIdx === 0 ? '오늘의 전국 날씨' : dayKo + ' 전국 날씨', pad, 82);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#2B5F87';
        ctx.font = '700 34px ' + FONT;
        var dLab = (dIso ? dIso.replace(/-/g, '. ') : '') + ' (' + weekdayOf(dIso) + ')';
        ctx.fillText(dLab, Wd - pad, 76);

        /* 기간 알약 — 사용자 요청(v364.2): 알약 `오전`/`오후` 옆에 또 `오전`/`오후`를 쓰지 않고
           `9시` / `3시` 만 남긴다(`[오전] 9시`). */
        var tag = dayIdx === 0 ? (period === 'cur' ? '현재' : period === 'am' ? '오전' : '오후') : '하루 예보';
        var tagSub = dayIdx === 0
          ? (period === 'cur' ? (S.ts ? clockOf(S.ts) + ' 기준' : '지금') : (period === 'am' ? '9시' : '3시'))
          : '최저 · 최고';
        ctx.font = '800 30px ' + FONT;
        var tw = ctx.measureText(tag).width;
        var pillW = tw + 40, pillH = 46, pillY = 100;
        ctx.fillStyle = PAL.blue;
        roundRect(ctx, pad, pillY, pillW, pillH, 12); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'left';
        ctx.fillText(tag, pad + 20, pillY + 34);
        ctx.fillStyle = '#5B6B7F'; ctx.font = '600 28px ' + FONT;
        ctx.fillText(tagSub, pad + pillW + 16, pillY + 33);
        ctx.fillStyle = '#E2EAF3';
        ctx.fillRect(0, headH - 1, Wd, 1);

        /* 지도 */
        drawMap(ctx, dayIdx, period, headH, Wd, PAL, scale, cropTop);

        var name = '서금사5-전국날씨-' + (dIso || todayISO()).replace(/-/g, '')
          + (dayIdx === 0 ? '-' + (period === 'cur' ? '현재' : period === 'am' ? '오전' : '오후') : '') + '.png';
        cv.toBlob(function (blob) {
          resolve({ blob: blob, dataUrl: cv.toDataURL('image/png'), name: name,
            label: (dayIdx === 0 ? tag : dayKo) + ' 전국날씨', kind: 'weather' });
        }, 'image/png');
      });
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; }
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* ── 공유 ─────────────────────────────────────────────────── */
  function withCap(p, ms) {
    return Promise.race([
      Promise.resolve(p).catch(function () { return null; }),
      new Promise(function (r) { setTimeout(function () { r(null); }, ms); })
    ]);
  }
  function images() {
    if (S.data) return imagesFast();
    /* 공유 흐름을 오래 붙잡지 않는다 — 5초 안에 안 오면 날씨 그림 없이 보낸다 */
    return withCap(ensureData(), 5000).then(function () { return S.data ? imagesFast() : []; });
  }
  function imagesFast() {
    if (!S.data) return Promise.resolve([]);
    return Promise.all([pngOf(0, 'am'), pngOf(0, 'pm')]).catch(function () { return []; });
  }

  function toFiles(items) {
    return items.map(function (it, i) {
      try { return new File([it.blob], it.name || ('weather-' + i + '.png'), { type: 'image/png' }); }
      catch (e) { return null; }
    }).filter(Boolean);
  }

  /* 전용 앱 → OS 공유 시트 → 미리보기 시트(개별 저장) 순서 */
  function shareSet(items, title) {
    items = (items || []).filter(function (x) { return x && x.dataUrl; });
    if (!items.length) return Promise.resolve('none');
    if (W.SG5Android && typeof W.SG5Android.shareImages === 'function') {
      try {
        W.SG5Android.shareImages(JSON.stringify(items.slice(0, 30).map(function (x) { return x.dataUrl; })));
        return Promise.resolve('app');
      } catch (e) {}
    }
    var files = toFiles(items);
    if (files.length && navigator.share && navigator.canShare) {
      var ok = false;
      try { ok = navigator.canShare({ files: files }); } catch (e) { ok = false; }
      if (ok) {
        return Promise.resolve(navigator.share({ files: files, title: title || '서금사5구역 전국날씨' }))
          .then(function () { return 'web'; }, function (err) {
            if (err && err.name === 'AbortError') return 'cancel';
            return previewSheet(items, title);
          });
      }
    }
    return previewSheet(items, title);
  }

  /* 미리보기 시트 — img/장별 저장 + 전체 저장. (사이트 .sg5is-* 스타일을 그대로 쓴다) */
  function previewSheet(items, title) {
    return new Promise(function (resolve) {
      var old = D.getElementById('sg5WxSheet');
      if (old) old.remove();
      var m = D.createElement('div');
      m.id = 'sg5WxSheet';
      m.className = 'sg5is-modal open';
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      var body = items.map(function (it, i) {
        return '<figure style="margin:0 0 14px;background:#fff;border-radius:12px;padding:8px;box-shadow:0 2px 8px rgba(15,23,42,.08)">'
          + '<img src="' + it.dataUrl + '" alt="' + esc(it.label || ('전국날씨 ' + (i + 1))) + '" style="display:block;width:100%;height:auto;border-radius:9px">'
          + '<figcaption style="display:flex;align-items:center;gap:8px;padding:7px 3px 1px;font-size:11.5px;font-weight:700;color:#334155">'
          + '<span>' + esc(it.label || ('전국날씨 ' + (i + 1))) + '</span>'
          + '<a href="' + it.dataUrl + '" download="' + esc(it.name || ('weather-' + i + '.png')) + '"'
          + ' style="margin-left:auto;color:#0b5fbd;text-decoration:none;font-weight:800">저장</a></figcaption>'
          + '</figure>';
      }).join('');
      m.innerHTML = '<div class="sg5is-bg" data-wx-close="1"></div>'
        + '<div class="sg5is-win" style="width:min(500px,94vw)">'
        + '<div class="sg5is-h"><b>' + esc(title || '전국날씨 이미지') + '</b>'
        + '<button type="button" class="sg5is-x" data-wx-close="1" aria-label="닫기">✕</button></div>'
        + '<div class="sg5is-body">' + body + '</div>'
        + '<div class="sg5is-acts">'
        + '<button type="button" class="sg5is-btn primary" data-wx-saveall>'
        + (items.length > 1 ? '전체 ' + items.length + '장 저장하기' : '이미지 저장하기') + '</button>'
        + '<button type="button" class="sg5is-btn ghost" data-wx-close="1">닫기</button>'
        + '</div></div>';
      D.body.appendChild(m);
      function close() { m.remove(); resolve('preview'); }
      m.addEventListener('click', function (e) {
        if (e.target.closest('[data-wx-close]')) { close(); return; }
        if (e.target.closest('[data-wx-saveall]')) {
          items.forEach(function (it, i) {
            setTimeout(function () {
              var a = D.createElement('a');
              a.href = it.dataUrl;
              a.download = it.name || ('weather-' + i + '.png');
              D.body.appendChild(a); a.click(); a.remove();
            }, i * 360);
          });
        }
      });
    });
  }

  function shareCurrent(btn) {
    if (btn) btn.disabled = true;
    statusTip('이미지를 만드는 중…');
    var p = S.data ? Promise.resolve() : ensureData();
    Promise.resolve(p).then(function () {
      return pngOf(S.day, S.day === 0 ? S.period : 'day');
    }).then(function (one) {
      if (btn) btn.disabled = false;
      return shareSet([one], '서금사5구역 전국날씨');
    }).then(function () {
      if (btn) btn.disabled = false;
    }, function () {
      if (btn) btn.disabled = false;
    });
  }
  function statusTip(t) {
    var el = D.getElementById('newsShareStatus');
    if (el) el.textContent = t || '';
  }

  /* ── 공개 API ─────────────────────────────────────────────── */
  W.sg5WxMap = {
    images: images,
    imagesFast: imagesFast,
    one: function (period) { return pngOf(0, period || 'am'); },
    shareSet: shareSet,
    shareCurrent: shareCurrent,
    state: function () { return { day: S.day, period: S.period, has: !!S.data, ts: S.ts }; },
    /* v499 — 오늘의 신문 머리 기온이 전국날씨 스트립과 같은 값을 쓰도록 부산 오늘 최저/최고 제공 */
    busanToday: function () {
      var b = S.data && S.data.busan;
      var d = b && b.days && b.days[0];
      if (!d) return null;
      return { tmin: d.tmin, tmax: d.tmax, cur: b.cur ? b.cur.t : null };
    },
    refresh: function () { return fetchAll(); },
    ready: function () { return !!GEO; }
  };

  /* ── 시작 ─────────────────────────────────────────────────── */
  function boot() {
    if (!GEO) return;
    var st = D.createElement('style');
    st.id = 'sg5WxMapCss';
    st.textContent = CSS;
    D.head.appendChild(st);

    var root = D.getElementById('newsPaperRoot');
    if (root) {
      mount();
      watch();
      render();
      ensureData();
    } else {
      /* 지면이 아직 없으면 생길 때까지 (지면은 fetch 뒤에 그려진다) */
      var tries = 0;
      var iv = setInterval(function () {
        tries++;
        var r = D.getElementById('newsPaperRoot');
        if (r && r.querySelector('.np-subhead')) {
          clearInterval(iv);
          watch(); render(); ensureData();
        } else if (tries > 120) {
          clearInterval(iv);
        }
      }, 500);
    }
    /* 날씨 모달을 열 때도 값이 준비돼 있으면 좋다 */
    setTimeout(function () { if (!S.data) ensureData(); }, 2200);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
