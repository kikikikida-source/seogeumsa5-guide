#!/usr/bin/env python3
# 후보별 상세 검증 — 같은 이름 계열 구역, 피처와 겹치는 기존 경계, 인접 구역 점 포함 여부
import json, collections, warnings
warnings.filterwarnings('ignore')
from shapely.geometry import shape, Point
from shapely.ops import transform
from pyproj import Transformer
TR = Transformer.from_crs('EPSG:4326','EPSG:5186',always_xy=True)
def proj(g): return transform(lambda x,y: TR.transform(x,y), g)

zones = json.load(open('work/zones.json'))
F = json.load(open('verify-map-polygons/vworld/bz-features.json'))
fmap = {}
for layer, fc in F.items():
    for f in fc['features']:
        gp = proj(shape(f['geometry']))
        fmap[f['id']] = {'g': gp, 'p': f['properties'], 'layer': layer, 'area': gp.area}

CAND = [('범천1-1','lt_c_ud602.662'),('대평1','lt_c_ud602.644'),('연지3','lt_c_ud501.96'),
        ('사직1-6','lt_c_ud602.672'),('사직1-5','lt_c_ud602.672'),
        ('우암1주거환경관리','lt_c_ud602.697'),
        ('협진신태양 소규모재건축(괴정)','lt_c_ud602.761'),('부곡1','lt_c_ud602.784'),
        ('감전1','lt_c_ud602.809'),('남부민1','lt_c_ud601.220'),('신선1','lt_c_ud602.646')]

by_name = collections.defaultdict(list)
for z in zones: by_name[z['n']].append(z)

for nm, fid in CAND:
    f = fmap[fid]
    zl = by_name[nm]
    print('='*80)
    print(f'구역 {nm}  (데이터 {len(zl)}건)')
    for z in zl:
        print('   ', {k: z.get(k) for k in ('g','k','st','area','la','ln','pr','d','nm','src')}, 'poly' if z.get('poly') else 'NO-POLY')
    print(f'피처 {fid} [{f["layer"]}] area={f["area"]:.0f} alias={f["p"].get("alias")} uname={f["p"].get("uname")} remark={f["p"].get("remark")} dyear={f["p"].get("dyear")} sigg={f["p"].get("sigg_name")}')
    # other zones overlapping this feature
    ov = []
    for z in zones:
        if not z.get('poly'): continue
        zg = proj(shape(z['poly']))
        if not zg.intersects(f['g']): continue
        inter = zg.intersection(f['g']).area
        iou = inter/(zg.area+f['g'].area-inter)
        frac = inter/zg.area
        ov.append((round(frac,3), round(iou,3), z['n'], z['g'], z['k'], round(zg.area)))
    ov.sort(reverse=True)
    print('  기존 경계와 겹침(피처면적 대비? 아니오=구역면적 대비 frac):')
    for o in ov[:6]: print('    frac=%.3f iou=%.3f %s / %s / %s / %s㎡' % o)
    # zone anchors inside feature (all zones, any poly or not)
    ins = []
    for z in zones:
        if z.get('la') is None: continue
        if f['g'].buffer(12).contains(proj(Point(z['ln'], z['la']))):
            ins.append((z['n'], z['g'], z['k'], 'poly' if z.get('poly') else 'nopoly', z.get('area')))
    print('  피처 안에 점이 들어가는 구역들:', ins)
