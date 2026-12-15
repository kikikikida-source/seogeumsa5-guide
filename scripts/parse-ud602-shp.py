#!/usr/bin/env python3
# SHP → WGS84 (링/구멍 정확히 처리)
import json
import shapefile
import pyproj
from shapely.geometry import Polygon, MultiPolygon, shape
from shapely.ops import transform as shp_transform

SRC = '/workspace/tmp/ud602_202612/LSMD_CONT_UD602_26_202612'
OUT = '/workspace/tmp/work/features.json'
TR = pyproj.Transformer.from_crs('EPSG:5186', 'EPSG:4326', always_xy=True)

r = shapefile.Reader(SRC, encoding='cp949')
fields = [f[0] for f in r.fields][1:]


def ring_polygon(pts):
    g = Polygon(pts)
    if not g.is_valid:
        g = g.buffer(0)
    return g


def build(parts):
    polys = []
    for ring in parts:
        if len(ring) < 4:
            continue
        p = Polygon(ring)
        if not p.is_valid:
            p = p.buffer(0)
        if p.is_empty:
            continue
        if p.geom_type == 'MultiPolygon':
            polys.extend(list(p.geoms))
        else:
            polys.append(p)
    # 구멍 판정: 다른 링 안에 완전히 들어 있으면 그 링의 구멍
    outers, holes = [], []
    for i, p in enumerate(polys):
        inside = None
        for j, q in enumerate(polys):
            if i == j:
                continue
            if q.contains(p) and q.area > p.area:
                inside = j
                break
        if inside is None:
            outers.append(p)
        else:
            holes.append((inside, p))
    # 가장 바깥 링만 남기고 구멍 배정
    result = []
    for i, p in enumerate(polys):
        if p not in outers:
            continue
        hs = [h for (j, h) in holes if polys[j] is p]
        result.append(Polygon(p.exterior.coords, [h.exterior.coords for h in hs]))
    if not result:
        return None
    return MultiPolygon(result) if len(result) > 1 else result[0]


feats = []
for i, sr in enumerate(r.iterShapeRecords()):
    rec = dict(zip(fields, list(sr.record)))
    shp = sr.shape
    parts = list(shp.parts) + [len(shp.points)]
    rings = [shp.points[a:b] for a, b in zip(parts[:-1], parts[1:])]
    geom = build(rings)
    if geom is None or geom.is_empty:
        print('skip empty', i)
        continue
    g84 = shp_transform(TR.transform, geom)
    feats.append({'idx': i, 'attrs': {k: (v.strip() if isinstance(v, str) else v) for k, v in rec.items()},
                  'area_m2': round(geom.area, 1),
                  'centroid': [round(g84.centroid.y, 7), round(g84.centroid.x, 7)],
                  'nrings': len(rings), 'nholes': sum(1 for p in rings) - len([1]),
                  'geom': shape(g84.__geo_interface__).__geo_interface__})
json.dump(feats, open(OUT, 'w'), ensure_ascii=False)
print('features', len(feats), 'total m2', round(sum(f['area_m2'] for f in feats)))
print('with holes', sum(1 for f in feats if f['nholes'] > 0))
