#!/usr/bin/env python3
# 서금사5구역 정보소통공간 — 2단계: 연속지적도 필지로 정비구역 경계 채우기 (1회성 분석 스크립트)
#
# 브이월드 연속지적도(lp_pa_cbnd_bubun)를 사이트의 서울 리전 프록시(/api/bz-geo)로 받아,
# 구역 대표지번 필지 1개가 공표 구역면적(area)과 일치하면 그 필지 경계를 구역 경계로 쓴다.
#
# 왜 '필지 1개'만 쓰나:
#   · 대표지번 외 공표 지번 목록이 공개돼 있지 않아, 여러 필지로 늘리는 합성은 근거가 없다.
#   · 공식 경계가 있는 구역 118곳에 같은 규칙을 돌려 검증한 결과
#       필지 1개(면적 ±3%)  → IoU 0.98~1.00 (11곳 중 10곳)
#       여러 필지 합성(≤3필지) → IoU 0.00~0.99 (18곳 중 4곳만 0.9↑)
#     → 여러 필지 합성은 재현성이 없어 쓰지 않는다(가짜 사각형·원형 금지 원칙).
#
# 사용:
#   python3 scripts/build-cadastral-polygons.py            # 전체 분석 → verify-map-polygons/stage2-audit.json
#   python3 scripts/build-cadastral-polygons.py --final    # 채택분(fills.json)까지 생성
#
# 주의: 이 환경(해외 IP)에서는 브이월드가 막히므로 반드시 배포된 프록시를 거친다.
#       WFS 는 srs=crs84 필수, maxFeatures 1000 초과는 XML 오류, startIndex 깊은 페이지는 12초 타임아웃.

import json, math, os, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

PROXY = 'https://seogeumsa5-guide.vercel.app/api/bz-geo'
SITE = os.path.join(os.path.dirname(__file__), '..')
OUT = os.path.join(SITE, 'verify-map-polygons')
CACHE = os.path.join(SITE, '..', 'tmp', 'stage2', 'cache')
KX = 111320 * math.cos(math.radians(35.12))      # 이 위도에서 1° 경도 = 약 91.0km
KY = 110940.0                                     # 1° 위도 = 약 110.9km

TOL_SINGLE = 0.03     # 공표면적과 필지면적 허용 오차
MAX_N = 3             # (검증용) 여러 필지 합성 탐색 상한 — 채택은 k=1 만


def fetch_tile(bbox, page=1000, depth=0):
    os.makedirs(CACHE, exist_ok=True)
    key = '%s_%s.json' % ('_'.join('%.6f' % v for v in bbox), page)
    p = os.path.join(CACHE, key)
    if os.path.exists(p):
        d = json.load(open(p))
    else:
        q = urllib.parse.urlencode({'layer': 'lp_pa_cbnd_bubun', 'bbox': ','.join('%.6f' % v for v in bbox),
                                    'max': page, 'start': 0, 'srs': 'crs84'})
        d = None
        for a in range(4):
            try:
                with urllib.request.urlopen(PROXY + '?' + q, timeout=90) as r:
                    d = json.loads(r.read().decode())
                if d.get('ok'):
                    json.dump(d, open(p, 'w'))
                    break
            except Exception:
                time.sleep(1.5 + 2 * a)
        if not d or not d.get('ok'):
            return [], None
    res = d['result']; n = res.get('numberMatched', 0); fs = res.get('features', [])
    if n > page and depth < 3:                    # 한 타일이 1000필지 초과 → 4분할
        minx, miny, maxx, maxy = bbox; cx = (minx + maxx) / 2; cy = (miny + maxy) / 2
        out = []
        for sub in ((minx, miny, cx, cy), (cx, miny, maxx, cy), (minx, cy, cx, maxy), (cx, cy, maxx, maxy)):
            a, _ = fetch_tile(sub, page, depth + 1); out += a
        return out, n
    return fs, n


def fetch_grid(bbox, tile_m=260.0, pad_m=60.0):
    minx, miny, maxx, maxy = bbox
    minx -= pad_m / KX; maxx += pad_m / KX; miny -= pad_m / KY; maxy += pad_m / KY
    dx = tile_m / KX; dy = tile_m / KY
    nx = math.ceil((maxx - minx) / dx); ny = math.ceil((maxy - miny) / dy)
    feats = []
    for i in range(nx):
        for j in range(ny):
            fs, _ = fetch_tile((minx + i * dx, miny + j * dy, minx + (i + 1) * dx, miny + (j + 1) * dy))
            feats += fs
    seen = {}
    for f in feats:
        seen[f['properties'].get('pnu') or f['id']] = f
    return list(seen.values())


def to_m(geom, lon0, lat0):
    import shapely
    from shapely.geometry import shape
    return shapely.transform(shape(geom), lambda c: [[(x - lon0) * KX, (y - lat0) * KY] for x, y in c])


def clean(g):
    import shapely
    if g.is_empty: return g
    if not g.is_valid: g = shapely.make_valid(g)
    if g.geom_type == 'GeometryCollection':
        g = shapely.union_all([p for p in g.geoms if p.geom_type in ('Polygon', 'MultiPolygon')])
    return g


def analyse(z):
    import shapely
    from shapely.geometry import Point
    target = z.get('area') or 0
    lat0, lon0 = z['la'], z['ln']
    side = max(200.0, math.sqrt(target or 20000) * 1.5)
    feats = fetch_grid((lon0 - side / 2 / KX, lat0 - side / 2 / KY, lon0 + side / 2 / KX, lat0 + side / 2 / KY))
    parcels = [(f['properties'], clean(to_m(f['geometry'], lon0, lat0))) for f in feats]
    parcels = [(p, g) for p, g in parcels if not g.is_empty and g.area > 0]
    rec = {'name': z.get('n'), 'kind': z.get('k'), 'gu': z.get('g'), 'target': target, 'n_parcels': len(parcels)}
    if not parcels:
        return dict(rec, status='no_parcels')
    if target <= 0:
        return dict(rec, status='no_area')
    pt = Point(0, 0)
    seed = next((i for i, (p, g) in enumerate(parcels) if g.contains(pt)), None)
    how = 'contains'
    if seed is None:                              # 대표지번 문자열로 재시도
        m = re.search(r'([가-힣]+(?:동|가|리)[0-9가-힣]*)\s+(\d+)(?:-(\d+))?', z.get('d') or '')
        if m:
            dong, bon, bu = m.group(1), m.group(2), m.group(3) or '0'
            cand = [i for i, (p, g) in enumerate(parcels)
                    if p.get('emd_nm') == dong and str(p.get('bonbun')) == bon and str(p.get('bubun') or '0') == bu]
            if cand:
                cand.sort(key=lambda i: parcels[i][1].distance(pt)); seed = cand[0]; how = 'addr'
    if seed is None:
        near = min(((i, g.distance(pt)) for i, (p, g) in enumerate(parcels)), key=lambda t: t[1])
        if near[1] <= 45: seed = near[0]; how = 'near%.0fm' % near[1]
    if seed is None:
        return dict(rec, status='no_seed')
    a0 = parcels[seed][1].area
    rec.update(seed=how, seed_addr=parcels[seed][0].get('addr'), seed_pnu=parcels[seed][0].get('pnu'),
               seed_area=round(a0), seed_ratio=round(a0 / target, 4))
    if abs(a0 / target - 1) <= TOL_SINGLE:
        return dict(rec, status='ok', method='single', k=1, area=round(a0), ratio=round(a0 / target, 4))
    # 여러 필지 합성 — 검증용으로만 계산하고 채택하지 않는다
    import shapely
    tree = shapely.STRtree([g for p, g in parcels])
    best = None

    def neighbours(i):
        out = []
        for j in tree.query(parcels[i][1].buffer(2.0)):
            j = int(j)
            if j != i and parcels[i][1].distance(parcels[j][1]) <= 0.5:
                out.append(j)
        return out
    n1 = neighbours(seed)
    for j in n1:
        best = min(best or (9, None), (abs((a0 + parcels[j][1].area) / target - 1), {seed, j})) if abs((a0 + parcels[j][1].area) / target - 1) < 0.02 else best
        for k in neighbours(j):
            if k == seed: continue
            s = {seed, j, k}; ar = sum(parcels[i][1].area for i in s)
            err = abs(ar / target - 1)
            if err < 0.02 and (best is None or err < best[0]): best = (err, s)
    if best:
        return dict(rec, status='area_off', method='set%d' % len(best[1]), k=len(best[1]),
                    ratio=round(sum(parcels[i][1].area for i in best[1]) / target, 4))
    return dict(rec, status='no_area_match')


def main():
    s = open(os.path.join(SITE, 'js', 'sg5-bzones-data.js'), encoding='utf-8').read()
    arr = json.loads(re.search(r'window\.SG5_BUSAN_ZONES\s*=\s*(\[.*?\]);\s*$', s, re.S).group(1))
    todo = [z for z in arr if not z.get('poly') and z.get('la')]
    print('대상', len(todo))

    def work(z):
        try: return analyse(z)
        except Exception as e: return {'name': z.get('n'), 'status': 'error', 'error': str(e)}

    with ThreadPoolExecutor(max_workers=4) as ex:
        res = list(ex.map(work, todo))
    for r in res:
        print('%-26s %-8s %s' % ((r['name'] or '')[:24], r['status'], r.get('ratio', '')))
    json.dump(res, open(os.path.join(OUT, 'stage2-audit.json'), 'w'), ensure_ascii=False, indent=1)
    print('채택 가능(k=1)', sum(1 for r in res if r['status'] == 'ok'))


if __name__ == '__main__':
    main()
