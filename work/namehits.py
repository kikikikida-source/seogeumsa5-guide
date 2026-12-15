#!/usr/bin/env python3
# 전수 이름 대조 — 경계 없는 241곳의 이름(핵심 토큰)이 브이월드 피처의 alias/remark 안에 있는지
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
        feats.append({'id':f['id'],'layer':layer,'m':gp,'area':gp.area,'cent':(c.x,c.y),
                      'p':f['properties'],'txt': ' '.join(str(f['properties'].get(k) or '') for k in ('alias','remark','uname')),
                      'sigg':f['properties'].get('sigg_name'),'dyear':f['properties'].get('dyear')})

def norm(s):
    return re.sub(r'[\s·,.\-()\d]', '', s or '')   # 숫자·기호 제거 → '우암1' → '우암'

# feature text normalized (keep digits too for exact like '감전1')
res=[]
for z in zones:
    if z.get('poly'): continue
    nm = z['n']
    base = re.sub(r'\s*(소규모재건축|소규모재개발|가로주택|지역주택조합|주거환경관리|추진위원회|구역|지구)\s*', '', nm)
    tokens = [t for t in re.findall(r'[가-힣]+[0-9]*(?:-[0-9]+)?', base) if len(t)>1]
    hits=[]
    for f in feats:
        for t in tokens:
            if re.search(r'(?<![가-힣])'+re.escape(t)+r'(?![0-9])', f['txt']):
                hits.append((t, f['id'], f['sigg'], f['dyear'], f['p'].get('remark'), f['p'].get('alias'), round(f['area'])))
                break
    if hits:
        res.append({'n':nm,'g':z['g'],'k':z['k'],'area':z.get('area'),'la':z.get('la'),'ln':z.get('ln'),'d':z.get('d'),'hits':hits})

print('이름이 피처 문구에 있는 구역:', len(res))
same=[r for r in res if any(h[2]==r['g'] for h in r['hits'])]
print('같은 구·군:', len(same))
for r in same:
    hs=[h for h in r['hits'] if h[2]==r['g']]
    print(f"{r['g']:5s} {r['n'][:24]:24s} {r['k']:7s} area={str(r['area']):>7s} | " + ' ; '.join(f"{h[0]}→{h[1]}({h[3]},{h[4] or h[5]},{h[6]}㎡)" for h in hs[:3]))
json.dump(res, open('work/namehits.json','w'), ensure_ascii=False, indent=1)
