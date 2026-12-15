// 서금사5구역 조합원 정보소통공간 — 브이월드 공간데이터 읽기 전용 프록시 (공개 주소 /api/bz-geo)
// 브이월드 API는 국내 IP에서만 응답하므로, 사이트가 배포된 서울 리전(icn1)에서 대신 조회합니다.
// 안전 장치: 허용 레이어 4종 + 국내 bbox + GET 전용. 임의 URL 오픈 프록시가 아닙니다.
// Vercel Hobby 플랜의 서버리스 함수 12개 제한 때문에 별도 함수로 두지 않고
// /api/busan-ranking?mode=geo 로 들어오면 이 모듈이 처리합니다(vercel.json 리라이트).
//
//   GET /api/bz-geo?layer=lt_c_ud602&bbox=minx,miny,maxx,maxy&max=1000&start=0
//     → 브이월드 WFS GetFeature(GeoJSON). layer 는 아래 ALLOWED 만.
//   GET /api/bz-geo?layer=lt_c_ud602&bbox=...&api=data   → 브이월드 Data API(참고용)
//   GET /api/bz-geo?catalog=1                            → 브이월드 WMS 레이어 목록(lt_c_ud* 계열만)

const WFS = 'https://api.vworld.kr/req/wfs';
const DATA = 'https://api.vworld.kr/req/data';

// 허용 레이어 — 1단계(정비구역·재정비촉진지구), 2단계(연속지적도 필지)
const ALLOWED = {
  lt_c_ud602: '도시및주거환경정비 정비구역(재개발·재건축)',
  lt_c_ud501: '도시재정비 재정비촉진지구',
  lt_c_ud601: '도시및주거환경정비 정비예정구역(참고)',
  lp_pa_cbnd_bubun: '연속지적도(필지) — 2단계 필지 합성용'
};

const KEY = process.env.VWORLD_KEY || '9CA5E8EA-6CC5-4E76-A926-EAD16E33C32D';
const DOMAIN = process.env.VWORLD_DOMAIN || 'seogeumsa5-guide.vercel.app';

// 국내 범위(대한민국) — 이 밖의 좌표는 거부
const KR = { minx: 124.0, miny: 33.0, maxx: 132.0, maxy: 39.0 };

function fail(res, code, message, extra) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  return res.status(code).json({ ok: false, error: message, ...(extra || {}) });
}

export default async function bzGeo(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return fail(res, 405, 'GET only');

  const q = req.query || {};

  /* catalog=1 — 브이월드 WMS 레이어 목록(고정 URL 1개만 조회). 어떤 정비구역 계열 레이어가 있는지 확인용. */
  const cat = String(q.catalog || '');
  if (cat === '1' || cat === 'wfs') {
    const cu = new URL(cat === 'wfs' ? 'https://api.vworld.kr/req/wfs' : 'https://api.vworld.kr/req/wms');
    cu.searchParams.set('service', cat === 'wfs' ? 'WFS' : 'WMS');
    cu.searchParams.set('request', 'GetCapabilities');
    cu.searchParams.set('key', KEY);
    cu.searchParams.set('domain', DOMAIN);
    try {
      const cr = await fetch(cu.toString(), { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; seogeumsa5-guide/1.0)' } });
      const xml = await cr.text();
      const out = [];
      const seen = new Set();
      const re = cat === 'wfs' ? /<FeatureType[^>]*>([\s\S]*?)<\/FeatureType>/g : /<Layer[^>]*>([\s\S]*?)<\/Layer>/g;
      let mm;
      while ((mm = re.exec(xml))) {
        const block = mm[1];
        const nm = /<Name>([^<]+)<\/Name>/.exec(block);
        if (!nm) continue;
        const name = nm[1].trim();
        if (seen.has(name) || !/^(lt_c_ud|lp_pa_cbnd|lt_c_uq|lt_c_spbd)/.test(name)) continue;
        const tt = /<Title>([^<]*)<\/Title>/.exec(block);
        seen.add(name);
        out.push({ name, title: tt ? tt[1] : '' });
      }
      res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
      return res.status(200).json({ ok: true, layers: out, total: (xml.match(/<Name>/g) || []).length });
    } catch (e) {
      return fail(res, 502, 'catalog fetch failed');
    }
  }
  const layer = String(q.layer || '').trim();
  if (!Object.prototype.hasOwnProperty.call(ALLOWED, layer)) {
    return fail(res, 400, 'layer not allowed', { allowed: Object.keys(ALLOWED) });
  }

  // bbox=minx,miny,maxx,maxy (경도,위도) — 국내 범위로 제한
  const nums = String(q.bbox || '').trim().split(',').map((v) => Number(v));
  if (nums.length !== 4 || nums.some((v) => !Number.isFinite(v))) {
    return fail(res, 400, 'bbox required: minx,miny,maxx,maxy');
  }
  let [minx, miny, maxx, maxy] = nums;
  if (minx > maxx) [minx, maxx] = [maxx, minx];
  if (miny > maxy) [miny, maxy] = [maxy, miny];
  if (minx < KR.minx || maxx > KR.maxx || miny < KR.miny || maxy > KR.maxy) {
    return fail(res, 400, 'bbox out of Korea');
  }

  const max = Math.min(Math.max(parseInt(q.max, 10) || 1000, 1), 5000);
  const start = Math.min(Math.max(parseInt(q.start, 10) || 0, 0), 200000);

  /* 좌표계 — WFS 1.1.0 의 EPSG:4326 은 축 순서가 위도,경도라 서버·버전마다 해석이 갈린다.
     srs 로 고를 수 있게 둔다: epsg4326(기본·경도,위도) | crs84(경도,위도) | latlon(위도,경도) | 900913(미터) */
  const srs = String(q.srs || 'epsg4326').trim();
  const toMerc = (lon, lat) => {
    const x = (lon * 20037508.34) / 180;
    const y = (Math.log(Math.tan(((90 + lat) * Math.PI) / 360)) / (Math.PI / 180)) * (20037508.34 / 180);
    return [x, y];
  };
  let srsname = 'EPSG:4326';
  let bboxStr = `${minx},${miny},${maxx},${maxy},EPSG:4326`;
  if (srs === 'crs84') {
    srsname = 'CRS:84';
    bboxStr = `${minx},${miny},${maxx},${maxy},CRS:84`;
  } else if (srs === 'latlon') {
    srsname = 'EPSG:4326';
    bboxStr = `${miny},${minx},${maxy},${maxx},EPSG:4326`;
  } else if (srs === '900913' || srs === '3857') {
    const [ax, ay] = toMerc(minx, miny);
    const [bx, by] = toMerc(maxx, maxy);
    srsname = 'EPSG:900913';
    bboxStr = `${ax},${ay},${bx},${by},EPSG:900913`;
  }

  const api = String(q.api || 'wfs').trim();
  const url = new URL(api === 'data' ? DATA : WFS);
  if (api === 'data') {
    url.searchParams.set('service', 'data');
    url.searchParams.set('request', 'GetFeature');
    url.searchParams.set('data', layer);
    url.searchParams.set('format', 'json');
    url.searchParams.set('geometry', 'true');
    url.searchParams.set('attribute', 'true');
    url.searchParams.set('crs', 'EPSG:4326');
    url.searchParams.set('size', String(Math.min(max, 1000)));
    url.searchParams.set('page', String(1 + Math.floor(start / 1000)));
  } else {
    url.searchParams.set('service', 'WFS');
    url.searchParams.set('request', 'GetFeature');
    url.searchParams.set('version', '1.1.0');
    url.searchParams.set('typename', layer);
    url.searchParams.set('output', 'application/json');
    url.searchParams.set('srsname', srsname);
    url.searchParams.set('bbox', bboxStr);
    url.searchParams.set('maxFeatures', String(max));
    url.searchParams.set('startIndex', String(start));
  }
  url.searchParams.set('key', KEY);
  url.searchParams.set('domain', DOMAIN);

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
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
    if (!r.ok) return fail(res, 502, `upstream ${r.status}`, { detail: text.slice(0, 300) });

    let body;
    try {
      body = JSON.parse(text);
    } catch (e) {
      return fail(res, 502, 'upstream not json', { detail: text.slice(0, 300) });
    }
    // 브이월드는 오류도 200으로 주고 response.status=ERROR 로 알린다
    const st = body && (body.response ? body.response.status : null);
    if (st && st !== 'OK') {
      const msg = (body.response.error && body.response.error.text) || '';
      return fail(res, 502, `vworld ${st}: ${msg}`.trim());
    }

    // 경계 데이터는 잘 바뀌지 않으므로 CDN에 하루 캐시
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
    const fc = body.features ? body : (body.featureCollection || null);
    return res.status(200).json({
      ok: true,
      api,
      layer,
      bbox: [minx, miny, maxx, maxy],
      max,
      start,
      features: fc ? (fc.features || []).length : undefined,
      result: body
    });
  } catch (e) {
    return fail(res, 502, 'fetch failed');
  }
}
