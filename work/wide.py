#!/usr/bin/env python3
# 넓은 대조 — 경계 없는 구역마다 같은 구·군의 '미사용' 피처를 가까운 순으로 붙여,
# 면적비(0.8~1.25) 또는 이름 토큰 일치로 후보를 추린다.
import json, re, collections, warnings
warnings.filterwarnings('ignore')
from shapely.geometry import shape, Point
from shapely.ops import transform
from pyproj import Transformer
TR = Transformer.from_crs('EPSG:4326','EPSG:5186',always_xy=True)
def proj(g): return transform(lambda x,y: TR.transform(x,y), g)

zones = json.load(open('work/zones.json'))
F = json.load(open('verify-map-polygons/vworld/bz-features.json'))
feats=[]
for layer, fc in F.items():
    for f in fc['features']:
        gp = proj(shape(f['geometry'])); c=gp.centroid
        feats.append({'id':f['id'],'layer':layer,'m':gp,'area':gp.area,'cent':Point(c.x,c.y),
                      'p':f['properties'],'sigg':f['properties'].get('sigg_name'),
                      'dyear':f['properties'].get('dyear'),
                      'txt':' '.join(str(f['properties'].get(k) or '') for k in ('alias','remark'))})

# 사용(claimed) 피처: 기존 경계와 IoU>=0.5
used=set()
for z in zones:
    if not z.get('poly'): continue
    zg=proj(shape(z['poly']))
    for f in feats:
        if not zg.intersects(f['m']): continue
        inter=zg.intersection(f['m']).area
        if inter/(zg.area+f['m'].area-inter) >= 0.5: used.add(f['id'])
print('used features', len(used))

def toks(n):
    base = re.sub(r'\s*(소규모재건축|소규모재개발|가로주택|지역주택조합|주거환경관리|추진위원회|구역|지구)\s*','',n)
    return [t for t in re.findall(r'[가-힣]+[0-9]*(?:-[0-9]+)?', base) if len(t)>1]

out=[]
for z in zones:
    if z.get('poly') or z.get('la') is None: continue
    pt=proj(Point(z['ln'],z['la']))
    cands=[]
    for f in feats:
        if f['sigg']!=z['g'] or f['id'] in used: continue
        d=f['m'].distance(pt)
        if d>500: continue
        ratio=f['area']/z['area'] if z.get('area') else None
        nm=' '.join(f['txt'] for _ in [0])
        namehit=any(re.search(r'(?<![가-힣])'+re.escape(t)+r'(?![0-9])', nm) for t in toks(z['n']))
        cands.append({'fid':f['id'],'d':round(d,1),'farea':round(f['area']),'ratio':round(ratio,3) if ratio else None,
                      'alias':f['p'].get('alias'),'dyear':f['dyear'],'namehit':namehit,
                      'inside':bool(f['m'].buffer(12).contains(pt))})
    cands.sort(key=lambda c:c['d'])
    pick=[c for c in cands if c['inside'] or c['namehit'] or (c['ratio'] and 0.8<=c['ratio']<=1.25)]
    if pick:
        out.append({'n':z['n'],'k':z['k'],'g':z['g'],'area':z.get('area'),'d':z.get('d'),'cands':pick[:3]})
json.dump(out,open('work/wide.json','w'),ensure_ascii=False,indent=1)
print('후보 있는 구역', len(out))
for r in out:
    print(f"{r['g']:5s} {r['n'][:22]:22s} {r['k']:6s} area={str(r['area']):>7s} | " +
          ' ; '.join(f"{c['fid']}({c['dyear']},{c['alias'] or '-'}, {c['farea']}㎡, r={c['ratio']}, {c['d']}m, in={int(c['inside'])}, nm={int(c['namehit'])})" for c in r['cands']))
