#!/usr/bin/env python3
# 서금사5구역 정보소통공간 — 4단계: 경계 없는 정비구역을 '연속지적도 필지 합집합'으로 재구성
#
# 왜 이렇게 그리나
#   · 브이월드 정비구역 레이어(lt_c_ud602/501/601)는 부산 최신 고시가 2022년에서 멈춰 있고,
#     가로주택·소규모재건축·지역주택조합은 애초에 그 레이어에 없다(1~3단계에서 전수 확인).
#   · 공식 고시 지번 목록은 재개발닷컴 PDF(로그인 필요)·부산시 고시문 지형도면(이미지)이라
#     벡터로 얻을 수 없다. 그래서 '공표 구역면적'과 '연속지적도 필지'만으로 경계를 복원한다.
#
# 방식
#   1) 구역 대표좌표(또는 대표지번)가 있는 필지에서 시작
#   2) '둘레 최소 증가'(필지를 붙일 때 둘레가 가장 적게 늘어나는 후보)로 필지를 붙여 나간다
#      → 컴팩트한 블록이 된다. 목표면적의 115%에서 멈춘다.
#   3) 붙인 집합을 유니온한 실제 도형의 면적·둘레로 지역 개선(추가/제거)을 반복
#   4) 채택 조건: |면적오차| ≤ 3%, 필지 ≤ 40, 컴팩트니스(4πA/P²) ≥ 0.40,
#      유형은 가로주택·소규모재건축·소규모재개발·지역주택조합(면적 2만㎡ 이하) 또는 필지 1개
#
# 검증(스크립트 verify-block-polygons.py)
#   공식 경계가 있는 147곳에 같은 알고리즘을 돌려 IoU를 쟀다.
#     · 위 채택 조건에 걸린 26곳: IoU 0.968~1.000 (중앙 0.995) — 26/26 이 0.9 이상
#     · 재개발·재건축 여러 필지 구역: 중앙 IoU 0.06~0.48 → 채택하지 않음(지도에 점으로 남김)
#
# 사용
#   python3 scripts/build-block-polygons.py 0 238        # 구간 실행 → prod_final.json 누적
#   (환경: shapely 필요. 연속지적도는 tmp/stage2/cache 에 캐시, 없으면 /api/bz-geo 로 받아온다)
import json, math, os, re, sys, urllib.parse, urllib.request, time
import shapely
from shapely.geometry import shape, Point
from shapely.strtree import STRtree

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = '/workspace/tmp/stage2/cache'
PROXY = 'https://seogeumsa5-guide.vercel.app/api/bz-geo'
KX = 111320 * math.cos(math.radians(35.12))
KY = 110940.0
TILE_M = 260.0
PAD_M = 60.0

# 지목 접미사 — 도로·하천 계열(구역 경계를 끊는 필지)
ROADISH = set(['도', '천', '구', '유', '제', '방', '철', '수', '세', '폭', '유수지'])


def tile_key(bbox):
    return '_'.join('%.6f' % v for v in bbox) + '_1000_0.json'


def tiles_for(bbox, tile_m=TILE_M, pad_m=PAD_M):
    minx, miny, maxx, maxy = bbox
    minx -= pad_m / KX; maxx += pad_m / KX; miny -= pad_m / KY; maxy += pad_m / KY
    dx = tile_m / KX; dy = tile_m / KY
    nx = math.ceil((maxx - minx) / dx); ny = math.ceil((maxy - miny) / dy)
    out = []
    for i in range(nx):
        for j in range(ny):
            out.append((minx + i * dx, miny + j * dy, minx + (i + 1) * dx, miny + (j + 1) * dy))
    return out


_INDEX = None


def tile_index():
    """캐시 파일 이름의 bbox로 공간 인덱스(없으면 새로 만든다)"""
    global _INDEX
    if _INDEX is not None:
        return _INDEX
    ip = os.path.join('/workspace/_s4', 'tile-index.json')
    if os.path.exists(ip):
        _INDEX = json.load(open(ip))
        return _INDEX
    idx = []
    for fn in os.listdir(CACHE):
        if not fn.endswith('.json'):
            continue
        parts = fn[:-5].split('_')
        if len(parts) < 4:
            continue
        try:
            b = [float(parts[0]), float(parts[1]), float(parts[2]), float(parts[3])]
        except ValueError:
            continue
        idx.append((b, fn))
    _INDEX = idx
    json.dump(idx, open(ip, 'w'))
    return idx


def fetch_tile(bbox, page=1000, depth=0):
    p = os.path.join(CACHE, tile_key(bbox))
    if os.path.exists(p):
        try:
            return json.load(open(p))
        except Exception:
            return None
    q = urllib.parse.urlencode({'layer': 'lp_pa_cbnd_bubun', 'bbox': ','.join('%.6f' % v for v in bbox),
                                'max': page, 'start': 0, 'srs': 'crs84'})
    for a in range(4):
        try:
            with urllib.request.urlopen(PROXY + '?' + q, timeout=90) as r:
                d = json.loads(r.read().decode())
            if d.get('ok'):
                json.dump(d, open(p, 'w'))
                return d
        except Exception:
            time.sleep(1.5 + 2 * a)
    return None


def clean(g):
    if g is None or g.is_empty:
        return None
    if not g.is_valid:
        g = shapely.make_valid(g)
    if g.geom_type == 'GeometryCollection':
        g = shapely.union_all([p for p in g.geoms if p.geom_type in ('Polygon', 'MultiPolygon')])
    if g.geom_type == 'MultiPolygon':
        parts = [p for p in g.geoms if p.geom_type == 'Polygon']
        if not parts:
            return None
        g = max(parts, key=lambda p: p.area) if len(parts) == 1 else shapely.union_all(parts)
    return None if g.is_empty else g


def jibun_mok(jibun):
    """'870-76대' → '대'  (지목 한 글자)"""
    if not jibun:
        return ''
    m = re.search(r'(\d+)\s*([가-힣]+)$', jibun)
    return m.group(2)[:1] if m else ''


def load_parcels(lat0, lon0, half_m, fetch=True, pad_m=PAD_M):
    """중심 (lat0,lon0) 반경 half_m(정사각) 안의 필지를 로컬 미터 좌표로 반환.
       캐시 타일 인덱스에서 겹치는 타일만 읽는다(격자 원점 의존 없음)."""
    bbox = (lon0 - half_m / KX, lat0 - half_m / KY, lon0 + half_m / KX, lat0 + half_m / KY)
    minx, miny, maxx, maxy = bbox
    feats = []
    missing = 0
    for b, fn in tile_index():
        if b[2] < minx or b[0] > maxx or b[3] < miny or b[1] > maxy:
            continue
        try:
            d = json.load(open(os.path.join(CACHE, fn)))
        except Exception:
            continue
        res = d.get('result', {})
        for f in res.get('features', []):
            feats.append(f)
    seen = {}
    for f in feats:
        p = f.get('properties') or {}
        k = p.get('pnu') or f.get('id')
        seen[k] = f
    out = []
    for f in seen.values():
        g = clean(shape(f['geometry']))
        if g is None:
            continue
        g = shapely.transform(g, lambda c: [[(x - lon0) * KX, (y - lat0) * KY] for x, y in c])
        out.append((f['properties'], g))
    return out, missing


def adj_pairs(geoms, touch_m=0.6):
    """맞닿은(경계 공유) 필지 쌍"""
    tree = STRtree(geoms)
    pairs = []
    for i, g in enumerate(geoms):
        for j in tree.query(g.buffer(touch_m)):
            j = int(j)
            if j <= i:
                continue
            if g.distance(geoms[j]) <= touch_m:
                pairs.append((i, j))
    return pairs


def to_lonlat(geom, lat0, lon0):
    return shapely.transform(geom, lambda c: [[x / KX + lon0, y / KY + lat0] for x, y in c])


def iou(a, b):
    if a is None or b is None:
        return 0.0
    inter = a.intersection(b).area
    un = a.union(b).area
    return inter / un if un > 0 else 0.0


def zones():
    s = open(os.path.join(SITE, 'js', 'sg5-bzones-data.js'), encoding='utf-8').read()
    return json.loads(re.search(r'window\.SG5_BUSAN_ZONES\s*=\s*(\[.*?\]);\s*$', s, re.S).group(1))


def zone_poly_m(z):
    """저장된 경계(경도·위도)를 로컬 미터로"""
    return shapely.transform(shape(z['poly']), lambda c: [[(x - z['ln']) * KX, (y - z['la']) * KY] for x, y in c])


MIN_SHARED = 1.2


def build_adj(geoms):
    tree = STRtree(geoms)
    adj = [[] for _ in geoms]
    shared = {}
    for i, g in enumerate(geoms):
        for j in tree.query(g.buffer(0.7), predicate='intersects'):
            j = int(j)
            if j == i:
                continue
            k = (i, j) if i < j else (j, i)
            if k in shared:
                continue
            sh = g.intersection(geoms[j]).length
            if sh < MIN_SHARED:
                continue
            adj[i].append(j); adj[j].append(i)
            shared[k] = sh
    return adj, shared


def sh(shared, i, j):
    return shared.get((i, j) if i < j else (j, i), 0.0)


def grow_compact(geoms, adj, shared, seed, target, w_area=12.0, w_shape=1.0, tol_stop=0.0):
    n = len(geoms)
    area = [g.area for g in geoms]
    per = [g.length for g in geoms]
    S = {seed}
    cur = area[seed]
    P = per[seed]
    frontier = {}
    def upd(i):
        s = sum(sh(shared, i, j) for j in adj[i] if j in S)
        frontier[i] = s
    for j in adj[seed]:
        upd(j)
    while frontier:
        best = None
        for i, s in list(frontier.items()):
            if i in S:
                continue
            a2 = cur + area[i]; p2 = max(P + per[i] - 2 * s, 1.0)
            ideal = 2 * math.sqrt(math.pi * max(a2, 1.0))
            e = w_area * abs(a2 / target - 1) + w_shape * (p2 / ideal)
            if best is None or e < best[0]:
                best = (e, i, a2, p2)
        if best is None:
            break
        e, i, a2, p2 = best
        # 이미 목표를 넘고 더 넣으면 나빠지면 중단
        if cur <= target * (1 + tol_stop) and a2 > target:
            cur_ideal = abs(cur / target - 1) * w_area + w_shape * (P / (2 * math.sqrt(math.pi * max(cur, 1))))
            if e > cur_ideal:
                break
        S.add(i); cur = a2; P = p2
        del frontier[i]
        for j in adj[i]:
            if j not in S:
                upd(j)
        if cur >= target * 1.15:
            break
    return S, cur


def refine_exact(geoms, adj, shared, S, target, w_area=12.0, w_shape=1.0, iters=80):
    def energy(St):
        g = shapely.union_all([geoms[i] for i in St])
        a = g.area
        return w_area * abs(a / target - 1) + w_shape * (g.length / (2 * math.sqrt(math.pi * max(a, 1)))), a
    bestE, a = energy(S)
    for _ in range(iters):
        changed = False
        cand_add = set()
        for i in S:
            for j in adj[i]:
                if j not in S:
                    cand_add.add(j)
        # 제거
        rem = [i for i in S if len(S) > 1 and any(j not in S for j in adj[i])]
        for i in sorted(rem, key=lambda i: geoms[i].area):
            S2 = S - {i}
            e, a2 = energy(S2)
            if e < bestE - 1e-4:
                S, bestE, a, changed = S2, e, a2, True
                break
        if changed:
            continue
        for j in sorted(cand_add, key=lambda j: geoms[j].area):
            S2 = S | {j}
            e, a2 = energy(S2)
            if e < bestE - 1e-4:
                S, bestE, a, changed = S2, e, a2, True
                break
        if not changed:
            break
    return S, a


def reconstruct(parcels, zone, A, w_shape=1.0):
    geoms = [g for p, g in parcels]
    adj, shared = build_adj(geoms)
    # 시드 후보
    pt = Point(0, 0)
    hits = []
    d = zone.get('d') or ''
    m = re.search(r'([가-힣]+동)\s*(\d+)(?:-(\d+))?', d)
    if m:
        dong, bon, bu = m.group(1), m.group(2), m.group(3) or '0'
        for i, (p, g) in enumerate(parcels):
            if p.get('emd_nm') == dong and str(p.get('bonbun')) == bon and str(p.get('bubun') or '0') == bu:
                hits.append(i)
    for i, (p, g) in enumerate(parcels):
        if g.contains(pt):
            hits.append(i)
    if not hits:
        near = sorted(((g.distance(pt), i) for i, (p, g) in enumerate(parcels)))[:3]
        hits = [i for d2, i in near if d2 <= 60]
    if not hits:
        return None
    seen = []
    for i in hits:
        if i not in seen:
            seen.append(i)
    best = None
    for sd in seen[:4]:
        S, cur = grow_compact(geoms, adj, shared, sd, A, w_shape=w_shape)
        S, a = refine_exact(geoms, adj, shared, S, A, w_shape=w_shape)
        g = shapely.union_all([geoms[i] for i in S])
        e = 12 * abs(a / A - 1) + w_shape * (g.length / (2 * math.sqrt(math.pi * max(a, 1))))
        if best is None or e < best[0]:
            best = (e, S, a, g)
    return best[1], best[3], best[2], best[0]


KINDS_SMALL = {'가로주택', '소규모재건축', '소규모재개발', '지역주택조합'}
MAX_ERR = 0.03
MAX_NP = 40
MIN_COMP = 0.40
MAX_A = 20000


def run(zone, fetch=True):
    A = zone.get('area') or 0
    rec = dict(n=zone['n'], k=zone['k'], g=zone.get('g'), A=A, la=zone.get('la'), ln=zone.get('ln'))
    if not A:
        return dict(rec, status='no_area')
    if not zone.get('la'):
        return dict(rec, status='no_coord')
    half = max(260, math.sqrt(A) * 1.5)
    parcels, missing = load_parcels(zone['la'], zone['ln'], half, fetch=fetch)
    if not parcels:
        return dict(rec, status='no_parcels', missing=missing)
    # 후보 필지 축소 — 중심에서 반경 1.7√(A/π)+70m 밖은 버린다(면적의 8배 이상 덮음)
    R = 1.7 * math.sqrt(A / math.pi) + 70
    parcels = [(p, g) for p, g in parcels if g.centroid.distance(shapely.geometry.Point(0, 0)) <= R]
    if not parcels:
        return dict(rec, status='no_parcels_near')
    r = reconstruct(parcels, zone, A, w_shape=3.0)
    if r is None:
        return dict(rec, status='no_seed')
    S, geo, cur, e = r
    per = geo.length or 1
    road = [jibun_mok(p.get('jibun')) in ROADISH for p, g in parcels]
    allroad = shapely.union_all([g.buffer(2) for g, r2 in zip([g for p, g in parcels], road) if r2]) if any(road) else None
    rp = geo.exterior.intersection(allroad).length / per if (allroad is not None and geo.geom_type == 'Polygon') else 0.0
    f = dict(err=round(cur / A - 1, 4), np=len(S), comp=round(4 * math.pi * geo.area / (per ** 2), 3), roadpct=round(rp, 3), e=round(e, 3))
    rec.update(f)
    ok_area = abs(f['err']) <= MAX_ERR
    rule = None
    if f['np'] == 1 and ok_area:
        rule = 'single'
    elif zone['k'] in KINDS_SMALL and A <= MAX_A and f['np'] <= MAX_NP and f['comp'] >= MIN_COMP and ok_area:
        rule = 'block'
    if rule is None:
        st = 'area_off' if not ok_area else ('kind_excluded' if zone['k'] not in KINDS_SMALL else
                                            'big' if A > MAX_A else 'many_parcels' if f['np'] > MAX_NP else 'thin')
        return dict(rec, status=st)
    simple = shapely.simplify(geo, 1.0, preserve_topology=True).buffer(0)
    if simple.is_empty:
        return dict(rec, status='empty')
    lonlat = to_lonlat(simple, zone['la'], zone['ln'])
    polys = [lonlat] if lonlat.geom_type == 'Polygon' else list(lonlat.geoms)
    if not polys:
        return dict(rec, status='empty')
    big = max(polys, key=lambda p: p.area)
    coords = [[[round(x, 7), round(y, 7)] for x, y in ring.coords] for ring in [big.exterior]]
    pnus = [parcels[i][0].get('pnu') for i in S]
    addrs = [parcels[i][0].get('addr') for i in S]
    rec.update(status='ok', rule=rule, pn=len(S), parea=round(cur, 1),
               poly={'type': 'Polygon', 'coordinates': coords[0]},
               pnu=pnus, paddr_min=min(addrs), paddr_max=max(addrs),
               jibuns=sorted(set(parcels[i][0].get('jibun') for i in S))[:60])
    return rec


