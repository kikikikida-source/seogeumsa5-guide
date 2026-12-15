#!/usr/bin/env python3
# 기존 144개 경계가 어느 브이월드 피처에서 왔는지(IoU) 확인 — '미사용 피처' 판정의 근거
import json, collections
from shapely.geometry import shape
from shapely.ops import transform
from pyproj import Transformer
import warnings; warnings.filterwarnings('ignore')
TR = Transformer.from_crs('EPSG:4326', 'EPSG:5186', always_xy=True)
def proj(g): return transform(lambda x, y: TR.transform(x, y), g)

zones = json.load(open('work/zones.json'))
F = json.load(open('verify-map-polygons/vworld/bz-features.json'))
feats = []
for layer, fc in F.items():
    for f in fc['features']:
        g = shape(f['geometry']); gp = proj(g)
        feats.append({'id': f['id'], 'layer': layer, 'm': gp, 'b': gp.bounds, 'p': f['properties']})

out = []
for i, z in enumerate(zones):
    if not z.get('poly'): continue
    g = proj(shape(z['poly'])); b = g.bounds
    best = (0, None)
    for f in feats:
        fb = f['b']
        if fb[2] < b[0]-0.01 or fb[0] > b[2]+0.01 or fb[3] < b[1]-0.01 or fb[1] > b[3]+0.01: continue
        if not g.intersects(f['m']): continue
        inter = g.intersection(f['m']).area
        v = inter/(g.area+f['m'].area-inter)
        if v > best[0]: best = (v, f)
    out.append({'n': z['n'], 'g': z['g'], 'k': z['k'], 'zarea': round(g.area),
                'fid': best[1]['id'] if best[1] else None, 'iou': round(best[0], 3),
                'farea': round(best[1]['m'].area) if best[1] else None,
                'alias': best[1]['p'].get('alias') if best[1] else None,
                'dyear': best[1]['p'].get('dyear') if best[1] else None})
json.dump(out, open('work/poly-sources.json','w'), ensure_ascii=False, indent=1)
import statistics, collections
ious = [o['iou'] for o in out]
print('n', len(out), 'median iou', statistics.median(ious))
print(collections.Counter(('>=0.9' if o['iou']>=.9 else '0.6-0.9' if o['iou']>=.6 else '0.3-0.6' if o['iou']>=.3 else '0.1-0.3' if o['iou']>=.1 else '<0.1') for o in out))
print('no feature at all:', sum(1 for o in out if not o['fid']))
for o in sorted(out, key=lambda o:o['iou'])[:20]:
    print(f"  {o['iou']:.3f} {o['n'][:20]:20s} {o['g']} {o['zarea']} vs {o['farea']} {o['fid']} {o['alias']}")
# features used by >=2 zones
c = collections.Counter(o['fid'] for o in out if o['iou']>=0.6)
print('dup features:', [(k,v) for k,v in c.items() if v>1])
