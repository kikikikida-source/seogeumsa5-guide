#!/usr/bin/env python3
# 3단계 분석 — 브이월드 정비구역 레이어(lt_c_ud602/501/601) 피처 중 이름(remark)이 없어
# 기존 이름매칭에서 빠진 경계를 찾아, 경계 없는 구역과 1:1로 붙일 수 있는지 판정한다.
import json, math, collections, sys
from shapely.geometry import shape, Point, Polygon, MultiPolygon
from shapely.ops import transform
from pyproj import Transformer
from shapely.prepared import prep

TR = Transformer.from_crs('EPSG:4326', 'EPSG:5186', always_xy=True)
def proj(g):
    return transform(lambda x, y: TR.transform(x, y), g)

zones = json.load(open('work/zones.json'))
F = json.load(open('verify-map-polygons/vworld/bz-features.json'))

# ---- feature table
feats = []
for layer, fc in F.items():
    for f in fc['features']:
        p = dict(f['properties'])
        try:
            g = shape(f['geometry'])
        except Exception as e:
            print('bad geom', f['id'], e); continue
        if g.is_empty:
            continue
        gp = proj(g)
        c = gp.centroid
        feats.append({
            'id': f['id'], 'layer': layer, 'props': p, 'geom': g, 'geom_m': gp,
            'area': gp.area, 'cent': (c.x, c.y), 'bounds': gp.bounds,
            'sigg': p.get('sigg_name'), 'alias': p.get('alias'), 'uname': p.get('uname'),
            'remark': p.get('remark'), 'dyear': p.get('dyear'),
        })
print('features', len(feats), collections.Counter(f['layer'] for f in feats))

# ---- existing zone polys -> claimed features
zp = []
for i, z in enumerate(zones):
    if z.get('poly'):
        g = proj(shape(z['poly']))
        zp.append((i, z, g))
print('zone polys', len(zp))

iou_cache = collections.defaultdict(dict)
def iou(a, b):
    if not a.intersects(b):
        return 0.0
    inter = a.intersection(b).area
    return inter / (a.area + b.area - inter)

claimed = {}       # feature id -> (zone idx, iou)
for i, z, g in zp:
    b = g.bounds
    best = (0.0, None)
    for f in feats:
        fb = f['bounds']
        if fb[2] < b[0] - 0.01 or fb[0] > b[2] + 0.01 or fb[3] < b[1] - 0.01 or fb[1] > b[3] + 0.01:
            continue
        v = iou(g, f['geom_m'])
        if v > best[0]:
            best = (v, f['id'])
    if best[1] and best[0] >= 0.30:
        claimed.setdefault(best[1], []).append((i, round(best[0], 3)))
    z['_iou'] = (best[1], round(best[0], 3)) if best[1] else None

print('claimed features (IoU>=0.30):', len(claimed),
      ' multi-claim:', sum(1 for v in claimed.values() if len(v) > 1))
unclaimed = [f for f in feats if f['id'] not in claimed]
print('unclaimed', len(unclaimed))

# ---- no-poly zones vs unclaimed features
nopoly = [(i, z) for i, z in enumerate(zones) if not z.get('poly')]
print('nopoly', len(nopoly))

rows = []
for i, z in nopoly:
    lat, ln = z.get('la'), z.get('ln')
    if lat is None or ln is None:
        continue
    pt = proj(Point(ln, lat))
    cands = []
    for f in unclaimed:
        if f['sigg'] != z['g']:
            continue
        d = f['geom_m'].distance(pt)
        if d > 300:
            continue
        inside = f['geom_m'].buffer(12).contains(pt)   # 경계 위 점 허용 12m
        ratio = (f['area'] / z['area']) if z.get('area') else None
        cands.append({
            'fid': f['id'], 'layer': f['layer'], 'inside': bool(inside), 'dist': round(d, 1),
            'farea': round(f['area']), 'alias': f['alias'], 'uname': f['uname'],
            'remark': f['remark'], 'dyear': f['dyear'], 'ratio': round(ratio, 3) if ratio else None,
        })
    cands.sort(key=lambda c: (not c['inside'], c['dist']))
    if cands:
        rows.append({'i': i, 'n': z['n'], 'k': z['k'], 'g': z['g'], 'st': z.get('st'),
                     'area': z.get('area'), 'la': lat, 'ln': ln, 'pr': z.get('pr'),
                     'd': z.get('d'), 'cands': cands[:6]})

json.dump({'rows': rows, 'claimed': claimed}, open('work/candidates.json', 'w'), ensure_ascii=False, indent=1)
inrows = [r for r in rows if any(c['inside'] for c in r['cands'])]
print('zones with an unclaimed in-poly feature in same sigg:', len(inrows))
for r in inrows:
    c = next(c for c in r['cands'] if c['inside'])
    print(f"{r['g']:5s} {r['n'][:22]:22s} {r['k']:6s} area={str(r['area']):>7s} -> {c['fid']} alias={c['alias']} uname={c['uname']} dyear={c['dyear']} farea={c['farea']} ratio={c['ratio']} dist={c['dist']}")
