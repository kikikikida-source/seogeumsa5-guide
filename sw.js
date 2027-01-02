/* 서금사5구역 조합원 안내 — 서비스워커
 * 원칙: 페이지(HTML)와 Apps Script API 는 절대 캐시로 막지 않는다.
 *  - HTML · 문서 이동: Network-First (실패했을 때만 캐시된 사본)
 *  - 조회수·좋아요·댓글(script.google.com 등 외부 API): 서비스워커가 손대지 않고 그대로 통과
 *  - 아이콘·이미지·매니페스트 등 정적 자원: Stale-While-Revalidate (화면은 빠르게, 최신본은 백그라운드 갱신)
 *  - PDF(21MB): 캐시하지 않고 그대로 통과
 *  - data/*.json(매일 07:45 갱신되는 목록): Network-First — 갱신 즉시 최신본
 */
const VERSION = 'v581';
const CACHE_NAME = 'sg5-pwa-' + VERSION;
const OFFLINE_URL = 'index.html';
const PRECACHE = [
  './',
  OFFLINE_URL,
  'js/sg5-v354-sched.js',
  'js/sg5-v401-uiux2.js',
  'js/sg5-v384-bizrow.js',
  'js/sg5-v384-calc4.js',
  'js/sg5-v408-feasibility.js',
  'js/sg5-v409-uiux7-1.js',
  'js/sg5-v414-uiux7-2.js',
  'js/sg5-v419-uiux7-3.js',
  'js/sg5-v422-uiux7-4.js',
  'js/sg5-v422-perf.js',
  'js/sg5-v410-presale.js',
  'js/sg5-v430-marketdata.js',
  'js/sg5-v440-checkboard.js',
  'js/sg5-v461-uiux9.js',
  'js/sg5-v462-search-go.js',
  'js/sg5-v478-uiux.js',
  'js/sg5-v481-layout.js',
  'js/sg5-v504-report.js',
  'js/sg5-v527-schoollife.js',
  'js/sg5-v505-uiux.js',
  'js/sg5-v525-uiux.js',
  'js/sg5-v526-uiux.js',
  'js/sg5-v528-uiux.js',
  'js/sg5-v529-uiux.js',
  'js/sg5-v531-uiux.js',
  'js/sg5-v533-uiux.js',
  'js/sg5-v534-uiux.js',
  'js/sg5-v537-uiux.js',
  'js/sg5-v546-home.js',
  'js/sg5-v547-ticker.js',
  'js/sg5-v558-costplan.js',
  'js/sg5-v558-home-hero.js',
  'js/sg5-v558-comic-home.js',
  'js/sg5-v559-home-news.js',
  'js/sg5-v562-home.js',
  'js/sg5-v565-carto.js',
  'js/sg5-v570-home-coral.js',
  'js/sg5-v572-home-noreport.js',
  'js/sg5-v576-uiux.js',
  'data/busan-dong-rates.json',
  'data/busan-trades.json',
  'data/busan-newhigh.json',
  'data/busan-newhigh-daily.json',
  'js/sg5-v513-charterlaw.js',
  'js/sg5-v487-uiux.js',
  'js/sg5-v431-uiux8.js',
  'js/sg5-v432-apts.js',
  'js/sg5-v433-regions.js',
  'data/apts/index.json',
  'data/busan-marketdata.json',
  'js/sg5-v314-community.js',
  'js/sg5-v338-comic.js',
  'js/sg5-v251-cal.js',
  'js/sg5-v420-maptools.js',
  'js/sg5-v384-market.js',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-192.png',
  'icon-maskable-512.png',
  'apple-touch-icon.png',
  'icons/apk-tower.png',
  'og-image.jpg',
  'assets/og-card-v3.png',
  'js/sg5-subway-geo.js',
  'js/sg5-v199.js',
  'js/sg5-v200.js',
  'js/sg5-v203.js',
  'js/sg5-v204.js',
  'js/sg5-v212.js',
  'js/sg5-v213.js',
  'js/sg5-v215.js',
  'js/sg5-v220.js',
  'js/sg5-v222-liquid.js',
  'js/sg5-v223.js',
  'js/sg5-v226.js',
  'js/sg5-v230-infographic.js',
  'js/sg5-v231-applemaps.js',
  'js/sg5-v231-features.js',
  'js/sg5-v233-ios.js',
  'js/sg5-v233-news.js',
  'js/sg5-v235-r3a.js',
  'js/sg5-v236-news-scroll.js',
  'js/sg5-v237-r3b.js',
  'js/sg5-v239-ios2.js',
  'js/sg5-v240-touch.js',
  'js/sg5-v240-ios3.js',
  'js/sg5-v296-taxcalc.js',
  'js/sg5-v241-touch.js',
  'js/sg5-v249-hotfix.js',
  'js/sg5-v250-polish.js',
  'js/sg5-v320-sun3d-mount.js',
  'js/sg5-v356-lite.js',
  'assets/sun3d-ios-hero-window.webp',
  'assets/map-entry-hero.webp',
  'js/sg5-v302-ios.js',
  'js/sg5-v304-ios2.js',
  'js/sg5-v324-ios3.js',
  'js/sg5-v329-tidy.js',
  'js/sg5-v330-comfort.js',
  'js/sg5-v331-dedupe.js',
  'js/sg5-v332-quiet.js',
  'js/sg5-v333-slide.js',
  'js/sg5-v336-ghostclick.js',
  'js/sg5-v338-comic.js',
  'js/sg5-v350-wxshare.js',
  'js/sg5-v351-wxmap-geo.js',
  'js/sg5-v351-wxmap.js',
  'js/sg5-v348-switchonly.js',
  'js/sg5-v309-polish.js',
  'js/sg5-v310-polish.js',
  'js/sg5-v311-fix.js',
  'js/sg5-v314-community.js',
  'js/sg5-v314-news-audio.js',
  'js/sg5-v251-weather.js',
  'js/sg5-v251-cal.js',
  'js/sg5-v361-calapp.js',
  'js/sg5-v242-r4a.js',
  'js/sg5-v243-r4b.js',
  'js/sg5-v253-r5a.js',
  'js/sg5-v254-r5b.js',
  'js/sg5-v258-parallax.js',
  'js/sg5-v261-news.js',
  'js/sg5-v262-motion.js',
  'js/sg5-v276-perf.js',
  'js/sg5-v281-header.js',
  'js/sg5-v289-lazy.js',
  'js/sg5-v292-smooth.js',
  'js/sg5-v323-subbar.js',
  'js/sg5-v364-follow.js',
  'js/sg5-v265-motion.js',
  'js/sg5-v270-transition.js',
  'js/sg5-v274-smooth.js',
  /* v213 · 총회 모드 — 총회 당일 인터넷이 느려도 이 다섯 화면은 열리도록 미리 받아 둔다 */
  'data/busan_zone_detail.json',
  'js/redev-zones-data.js',
  /* v374 · UI/UX 2차 배치 — 헤더 5안·계산기 한 장 보기·각주 접힘 모듈 */
  'js/sg5-v374-audit2.js',
  /* v381 · 경량화 — index.html 인라인에서 옮긴 화면 스타일·부산 378곳 경계 자료 */
  'css/sg5-main.css',
  'js/sg5-bzones-data.js',
  /* v381 · 사업 현황 슬림화 · 전 탭 44px 터치 */
  'js/sg5-v381-bizfold.js',
  'js/sg5-v381-touch.js',
  /* v382 · 시세 '전체' = 오늘 요약 한 장 · 남은 44px 터치 보강 */
  'js/sg5-v382-mktsum.js',
  'js/sg5-v382-touch2.js',
  /* v383 · UI/UX 6대 관점 — 소통 첫 진입 사랑방 · 배너가 서브탭 바를 덮지 않게 · 뉴스 맥락 줄 */
  'js/sg5-v383-uiux6.js',
  'js/sg5-v399-uiux3.js',
  /* v400 · UI/UX 7대 고도화 1차 — 지도 레이어 복구·분양 페이저·라이트 대비·FAQ 막대 */
  'js/sg5-v400-uiux1.js',
  /* v401 · UI/UX 7대 고도화 2차 — 분양 캘린더 압축·내 조건 2열·FAQ 카테고리 버튼 */
  'js/sg5-v401-uiux2.js',
  /* v402 · UI/UX 7대 고도화 3차 — 다크 AA 대비·신문 첫 화면·소개문 2줄·서브탭 알약 */
  'js/sg5-v402-uiux3.js',
  /* v403 · UI/UX 7대 고도화 2차 배치 — 지도 이름표 정리·칩 44px·FAQ 중복 카드 숨김 */
  'js/sg5-v403-uiux4.js',
  /* v406 · UI/UX 7대 고도화 1차 배치 — 탭바 비침 해소·지도 유형 칩 페이드/44px·사업 부제 2줄 */
  'js/sg5-v406-uiux5.js',
  'js/sg5-v407-uiux6.js',
  /* v404.2 · 통합 지도 3D 모드 — 브이월드 WebGL 3D 지도 API 3.0(누를 때만) + 구역 경계·이름표
     브이월드 스크립트는 iframe 안 정적 동기 <script> 로 불러야 document.write 가 실행된다 */
  'vworld-3d.html',
  'js/sg5-v404-vworld3d.js',
  /* v381 — 지도 바탕(leaflet)도 함께 받아 둔다(오프라인 지도) */
  'assets/leaflet.js',
  'assets/leaflet.css'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await Promise.allSettled(PRECACHE.map((url) => cache.add(new Request(url, { cache: 'reload' }))));
      /* v226 · 새 버전은 바로 덮어쓰지 않고 '설치 대기'로 둔다.
         페이지(v226 배너·새로고침 버튼)가 SKIP_WAITING 신호를 보내면 그때 활성화된다. */
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)));
      await self.clients.claim();
    })()
  );
});

function isCacheableAsset(url) {
  return /\.(?:png|jpe?g|gif|svg|webp|ico|css|js|webmanifest|woff2?|ttf)$/i.test(url.pathname);
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const fresh = await fetch(request, { cache: 'no-store' });
    if (fresh && fresh.ok) cache.put(request, fresh.clone()).catch(() => {});
    return fresh;
  } catch (err) {
    const cached = (await cache.match(request, { ignoreSearch: true })) || (await cache.match(request))
      || (await cache.match(OFFLINE_URL)) || (await cache.match('./'));
    if (cached) return cached;
    return new Response(
      '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>연결 안 됨</title></head><body style="font-family:sans-serif;background:#0f172a;color:#f1f5f9;padding:28px;line-height:1.7"><h1 style="font-size:1.2rem">인터넷 연결을 확인해 주세요</h1><p>잠시 후 다시 열어 주시면 최신 내용으로 보입니다.</p></body></html>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}

/* 목록 JSON 전용 네트워크 우선: 실패하면 캐시된 JSON → 그것도 없으면 빈 목록 응답
   (페이지는 빈 목록/오류를 만나면 내장 기본 목록으로 넘어갑니다.) */
async function networkFirstData(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const fresh = await fetch(request, { cache: 'no-store' });
    if (fresh && fresh.ok) cache.put(request, fresh.clone()).catch(() => {});
    return fresh;
  } catch (err) {
    const cached = (await cache.match(request, { ignoreSearch: true })) || (await cache.match(request));
    if (cached) return cached;
    return new Response('{"items":[]}', {
      status: 503,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE_NAME);
  /* v381 — 같은 파일을 index.html 은 `?v=3810` 으로 부른다. 프리캐시는 쿼리 없는 이름으로
     담겨 있어 그대로 match 하면 오프라인에서 전부 실패했다 → 쿼리를 무시하고 찾는다. */
  const cached = (await cache.match(request, { ignoreSearch: true })) || (await cache.match(request));
  const network = fetch(request)
    .then((res) => {
      if (res && res.ok) cache.put(request, res.clone()).catch(() => {});
      return res;
    })
    .catch(() => null);
  return cached || (await network) || Response.error();
}

self.addEventListener('fetch', (event) => {
  const request = event.request;

  // GET 이외(댓글 등록·삭제 POST)는 서비스워커가 개입하지 않는다.
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // http/https 이외, 그리고 외부 도메인(Apps Script API·Cloudinary·폰트 CDN)은 그대로 통과.
  // → 조회수 +1 요청과 최신 댓글 응답이 캐시에 가로막히지 않는다.
  if (!/^https?:$/.test(url.protocol)) return;
  if (url.origin !== self.location.origin) return;

  // 같은 오리진이라도 서버 API(/api/*)는 서비스워커가 절대 가로채지 않는다. (NetworkOnly: 그대로 통과)
  //  → /api/members 같은 회원관리 응답이 캐시나 오프라인 응답으로 덮이지 않게 한다.
  if (url.pathname.indexOf('/api/') === 0) return;

  // PDF 등 큰 파일은 캐시하지 않는다.
  if (/\.pdf$/i.test(url.pathname)) return;

  // v254 · 일정 구독 .ics 는 달력 앱이 직접 받아 가는 파일이라 서비스워커가 가로채지 않는다.
  if (url.pathname.indexOf('/feeds/') !== -1) return;

  // 페이지 이동·HTML 문서: 항상 네트워크 우선
  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith(networkFirst(request));
    return;
  }

  // 매일 갱신되는 목록 JSON은 항상 네트워크 우선으로 받아 온다.
  if (url.pathname.indexOf('/data/') !== -1 && /\.json$/i.test(url.pathname)) {
    event.respondWith(networkFirstData(request));
    return;
  }

  if (isCacheableAsset(url)) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }

  // 그 밖의 same-origin 요청은 네트워크 그대로.
});

/* ── 푸시 알림 (v144) ─────────────────────────────────────────
   · 서버에서 보낸 push(JSON)를 알림으로 표시합니다.
   · 알림을 누르면 사이트의 해당 주소를 엽니다(없으면 루트).
   · data.url 이 없으면 '/?view=news' 로 이동합니다. */
/* ── v198 · 알림 주제 선호 읽기 ──────────────────────────────
   페이지가 IndexedDB(sg5-prefs/kv)에 적어 둔 { gosi, news, deal, briefing } 를 읽는다.
   서비스워커는 localStorage를 못 쓰기 때문에 IndexedDB를 쓴다. 값이 없으면 보낸다(기존 구독자 보호). */
function readTopicPrefs() {
  return new Promise((resolve) => {
    let done = false;
    const finish = (v) => { if (!done) { done = true; resolve(v); } };
    setTimeout(() => finish(null), 1200);
    try {
      const rq = indexedDB.open('sg5-prefs', 1);
      rq.onupgradeneeded = (e) => { try { e.target.result.createObjectStore('kv'); } catch (err) {} };
      rq.onerror = () => finish(null);
      rq.onsuccess = (e) => {
        try {
          const db = e.target.result;
          const g = db.transaction('kv', 'readonly').objectStore('kv').get('pushTopics');
          g.onsuccess = () => finish(g.result || null);
          g.onerror = () => finish(null);
        } catch (err) { finish(null); }
      };
    } catch (e) { finish(null); }
  });
}

self.addEventListener('push', (event) => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch (e) {
    try { payload = { body: event.data ? event.data.text() : '' }; } catch (err) { payload = {}; }
  }
  const title = (payload && payload.title) || '서금사5구역 조합원 소식';
  const body = (payload && payload.body) || '오늘의 뉴스·시세 요약이 올라왔습니다.';
  const url = (payload && payload.url) || '/?view=news';
  const tag = (payload && payload.tag) || 'sg5-daily';
  const topic = (payload && payload.topic) || '';
  event.waitUntil(
    (async () => {
      if (topic) {
        const prefs = await readTopicPrefs();
        if (prefs && prefs[topic] === false) return; /* 사용자가 끈 주제는 조용히 건너뛴다 */
      }
      await self.registration.showNotification(title, {
        body,
        tag,
        renotify: false,
        icon: 'icon-192.png',
        badge: 'icon-192.png',
        data: { url },
        lang: 'ko-KR'
      });
    })()
  );
});

self.addEventListener('notificationclick', (event) => {
  const data = (event.notification && event.notification.data) || {};
  const target = data.url || '/?view=news';
  event.notification.close();
  event.waitUntil(
    (async () => {
      const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const c of all) {
        try {
          if (new URL(c.url).origin === self.location.origin) {
            await c.focus();
            if (c.navigate) { try { await c.navigate(target); } catch (e) {} }
            return;
          }
        } catch (e) {}
      }
      if (self.clients.openWindow) await self.clients.openWindow(target);
    })()
  );
});

// 페이지에서 '지금 설치'를 눌렀을 때 새 서비스워커를 바로 적용
self.addEventListener('message', (event) => {
  /* v226 · 두 가지 표기를 모두 받는다(문자열 'skip-waiting' / 객체 {type:'SKIP_WAITING'}) */
  const d = event.data;
  if (d === 'skip-waiting' || d === 'SKIP_WAITING') self.skipWaiting();
  else if (d && typeof d === 'object') {
    const t = String(d.type || '').toLowerCase();
    if (t === 'skip_waiting' || t === 'skip-waiting') self.skipWaiting();
  }

  /* v213 · 총회 모드 필수 자산 미리 받기 — 페이지가 목록을 보내면 캐시에 담아 둔다 */
  if (d && d.type === 'sg5-precache-assembly' && Array.isArray(d.urls) && d.urls.length) {
    event.waitUntil((async () => {
      const cache = await caches.open(CACHE_NAME);
      for (let i = 0; i < d.urls.length; i++) {
        try { await cache.add(new Request(d.urls[i], { cache: 'reload' })); } catch (e) { /* 하나 실패해도 나머지는 담는다 */ }
      }
    })());
  }
});
