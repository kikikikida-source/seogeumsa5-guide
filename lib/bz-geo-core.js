// 서금사5구역 조합원 정보소통공간 — 브이월드 공간데이터 읽기 전용 프록시 (공개 주소 /api/bz-geo)
// 브이월드 Data API는 국내 IP에서만 응답하므로, 사이트가 배포된 서울 리전(icn1)에서 대신 조회합니다.
// 안전 장치: 허용 레이어 4종 + 국내 bbox + GET 전용. 임의 URL 오픈 프록시가 아닙니다.
// Vercel Hobby 플랜의 서버리스 함수 12개 제한 때문에 별도 함수로 두지 않고
// /api/busan-ranking?mode=geo 로 들어오면 이 모듈이 처리합니다(vercel.json 리라이트).

const VWORLD_DATA = 'https://api.vworld.kr/req/data';

// 허용 레이어 — 1단계(정비구역·재정비촉진지구), 2단계(연속지적도 필지)
const LAYERS = new Set([
  'lt_c_ud602',        // 도시및주거환경정비 — 정비구역(재개발·재건축)
  'lt_c_ud501',        // 도시재정비 — 재정비촉진지구
  'lt_c_ud601',        // 도시및주거환경정비 — 정비예정구역(참고용)
  'lp_pa_cbnd_bubun'   // 연속지적도(필지) — 2단계 필지 합성용
]);

const KEY = process.env.VWORLD_KEY || '9CA5E8EA-6CC5-4E76-A926-EAD16E33C32D';
const DOMAIN = process.env.VWORLD_DOMAIN || 'seogeumsa5-guide.vercel.app';

// 국내 범위(대한민국) — 이 밖의 좌표는 거부
const KR = { minx: 124.0, miny: 33.0, maxx: 132.0, maxy: 39.0 };

function fail(res, code, message) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  return res.status(code).json({ ok: false, error: message });
}

export default async function bzGeo(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return fail(res, 405, 'GET only');

  const q = req.query || {};
  const layer = String(q.layer || '').trim();
  if (!LAYERS.has(layer)) {
    return fail(res, 400, 'layer not allowed');
  }

  // bbox=minx,miny,maxx,maxy (경도,위도) — 국내 범위로 제한
  const raw = String(q.bbox || '').trim();
  const nums = raw.split(',').map((v) => Number(v));
  if (nums.length !== 4 || nums.some((v) => !Number.isFinite(v))) {
    return fail(res, 400, 'bbox required: minx,miny,maxx,maxy');
  }
  let [minx, miny, maxx, maxy] = nums;
  if (minx > maxx) [minx, maxx] = [maxx, minx];
  if (miny > maxy) [miny, maxy] = [maxy, miny];
  if (minx < KR.minx || maxx > KR.maxx || miny < KR.miny || maxy > KR.maxy) {
    return fail(res, 400, 'bbox out of Korea');
  }

  const size = Math.min(Math.max(parseInt(q.size, 10) || 1000, 1), 1000);
  const page = Math.min(Math.max(parseInt(q.page, 10) || 1, 1), 200);

  const url = new URL(VWORLD_DATA);
  url.searchParams.set('service', 'data');
  url.searchParams.set('request', 'GetFeature');
  url.searchParams.set('data', layer);
  url.searchParams.set('key', KEY);
  url.searchParams.set('domain', DOMAIN);
  url.searchParams.set('format', 'json');
  url.searchParams.set('geometry', 'true');
  url.searchParams.set('attribute', 'true');
  url.searchParams.set('crs', 'EPSG:4326');
  url.searchParams.set('size', String(size));
  url.searchParams.set('page', String(page));
  url.searchParams.set('geomfilter', `BOX(${minx},${miny},${maxx},${maxy})`);

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    const r = await fetch(url.toString(), {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; seogeumsa5-guide/1.0)',
        'Referer': `https://${DOMAIN}/`,
        'Accept': 'application/json'
      }
    });
    clearTimeout(timer);

    const text = await r.text();
    if (!r.ok) return fail(res, 502, `upstream ${r.status}`);

    let body;
    try {
      body = JSON.parse(text);
    } catch (e) {
      return fail(res, 502, 'upstream not json');
    }
    const status = body && body.response && body.response.status;
    if (status && status !== 'OK') {
      return fail(res, 502, `vworld ${status}: ${(body.response.error && body.response.error.text) || ''}`.trim());
    }

    // 경계 데이터는 잘 바뀌지 않으므로 CDN에 하루 캐시
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
    return res.status(200).json({ ok: true, layer, bbox: [minx, miny, maxx, maxy], page, size, response: body.response });
  } catch (e) {
    return fail(res, 502, 'fetch failed');
  }
}
