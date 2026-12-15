#!/usr/bin/env python3
# 5단계 · 2026.12 부산 정비구역 SHP(LSMD_CONT_UD602_26_202612)로 미표시 구역 경계 채우기
#   · 링/구멍 정확 처리 → EPSG:5186(원본)에서 3m 단순화 → WGS84 저장
#   · js/sg5-bzones-data.js 갱신 + verify-map-polygons/stage5-audit.json 감사원장
import json, os
import shapefile
import pyproj
from shapely.geometry import Polygon, MultiPolygon, shape
from shapely.ops import transform as shp_transform

SITE = '/workspace/seogeumsa5-site'
SRC = '/workspace/tmp/ud602_202612/LSMD_CONT_UD602_26_202612'
TOL = 3.0
TR = pyproj.Transformer.from_crs('EPSG:5186', 'EPSG:4326', always_xy=True)


def build_geom(rings):
    polys = []
    for ring in rings:
        if len(ring) < 4:
            continue
        p = Polygon(ring)
        if not p.is_valid:
            p = p.buffer(0)
        if p.is_empty:
            continue
        polys.extend(list(p.geoms) if p.geom_type == 'MultiPolygon' else [p])
    outers, holes = [], []
    for i, p in enumerate(polys):
        inside = None
        for j, q in enumerate(polys):
            if i != j and q.contains(p) and q.area > p.area:
                inside = j
                break
        (holes.append((inside, p)) if inside is not None else outers.append(p))
    res = []
    for i, p in enumerate(polys):
        if not any(p is o for o in outers):
            continue
        hs = [h for (j, h) in holes if polys[j] is p]
        res.append(Polygon(p.exterior.coords, [h.exterior.coords for h in hs]))
    if not res:
        return None
    return MultiPolygon(res) if len(res) > 1 else res[0]


r = shapefile.Reader(SRC, encoding='cp949')
fields = [f[0] for f in r.fields][1:]
raw = []
for i, sr in enumerate(r.iterShapeRecords()):
    a = dict(zip(fields, list(sr.record)))
    parts = list(sr.shape.parts) + [len(sr.shape.points)]
    rings = [sr.shape.points[x:y] for x, y in zip(parts[:-1], parts[1:])]
    g = build_geom(rings)
    raw.append({'idx': i, 'geom': g, 'area': g.area,
                'attrs': {k: (v.strip() if isinstance(v, str) else v) for k, v in a.items()}})
print('features', len(raw))

zones = json.load(open('/workspace/tmp/work/zones.json'))


def zidx(name, kind):
    hits = [i for i, z in enumerate(zones) if z['n'] == name and z['k'] == kind]
    assert len(hits) == 1, (name, kind, hits)
    return hits[0]


ADD = [
    ('용호4', '재개발', [143], 'B', '대표좌표가 구역 내부 + 면적 0.2% 차'),
    ('용호7', '재개발', [142], 'B', '대표좌표가 구역 내부 + 면적 0.1% 차'),
    ('사직4', '재개발', [128], 'B', '대표좌표가 구역 내부 + 면적 0.1% 차'),
    ('가야4', '재개발', [82], 'B', '대표좌표가 구역 내부 + 면적 0.1% 차'),
    ('연지3', '재개발', [79], 'B', '대표좌표가 구역 내부 + 면적 0.1% 차'),
    ('광안5', '재개발', [300], 'B', '대표좌표가 구역 내부 + 면적 0.05% 차'),
    ('광안7', '재개발', [297], 'B', '대표좌표가 구역 내부 + 면적 0.1% 차(2026-03-25 고시)'),
    ('망미5', '재개발', [302], 'B', '대표좌표가 구역 내부 + 면적 0.1% 차'),
    ('연산7', '재개발', [269], 'B', '대표좌표가 구역 내부 + 면적 0.2% 차'),
    ('연산8', '재개발', [270], 'B', '대표좌표가 구역 내부 + 면적 0.1% 차'),
    ('용호1', '재개발', [140], 'B', '대표좌표가 구역 내부 + 면적 0.05% 차'),
    ('용호12', '재개발', [161], 'B', '대표좌표가 구역 내부 + 면적 0.2% 차'),
    ('용호A', '재개발', [148], 'B', '대표좌표가 구역 내부 + 면적 0.3% 차'),
    ('수정2', '재개발', [26], 'B', '대표좌표가 구역 내부 + 면적 0.03% 차'),
    ('수정3', '재개발', [33], 'B', '대표좌표가 구역 내부 + 면적 0.05% 차'),
    ('덕천1', '재개발', [172], 'B', '대표좌표가 구역 내부 + 면적 1.1% 차'),
    ('덕천3', '재개발', [192], 'B', '대표좌표가 구역 내부 + 면적 0.1% 차'),
    ('만덕1', '재개발', [170], 'B', '대표좌표가 구역 내부 + 면적 0.2% 차'),
    ('만덕2', '재개발', [173], 'B', '대표좌표가 구역 내부 + 면적 0.1% 차'),
    ('당리5', '재개발', [225], 'B', '대표좌표가 구역 내부 + 면적 2.5% 차'),
    ('망미7', '재개발', [305], 'B', '대표좌표가 구역 내부 + 면적 0.01% 차'),
    ('수영2', '재개발', [296], 'B', '대표좌표가 구역 내부 + 면적 0.02% 차'),
    ('연산12', '재개발', [279], 'B', '대표좌표가 구역 내부 + 면적 0.1% 차'),
    ('광안6', '재개발', [295], 'B', '대표좌표가 구역 내부 + 면적 0.002% 차'),
    ('중동6', '재개발', [193], 'A', '이름 일치 + 면적 0.02% 차'),
    ('망미6', '재개발', [293], 'A', '이름 일치 + 면적 0.3% 차'),
    ('신평1', '재개발', [221], 'A', '이름 일치 + 면적 0.9% 차'),
    ('하단4', '재개발', [220], 'A', '이름 일치 + 면적 일치'),
    ('대연9', '재개발', [160], 'B', '대표좌표가 구역 내부 + 면적 1.4% 차'),
    ('거제4', '재건축', [277], 'B', '대표좌표가 구역 내부 + 면적 0.1% 차'),
    ('금사1', '재개발', [248], 'C', '면적 미공표 · 대표좌표가 구역 내부(깊이 61m)이고 이 구역을 가리키는 점이 하나뿐'),
    ('광안4', '재개발', [299], 'C', '면적 미공표 · 대표좌표 구역 내부(82m) + 대표지번(광안동 92-3) 필지가 경계 안'),
    ('개금주공1단지', '재건축', [73], 'C', '면적 미공표 · 대표좌표 구역 내부(66m) + 대표지번(개금동 53-1) 필지가 경계 안'),
]

audit = []
for name, kind, fidx, conf, why in ADD:
    zi = zidx(name, kind)
    z = zones[zi]
    g = raw[fidx[0]]['geom'] if len(fidx) == 1 else None
    if g is None:
        from shapely.ops import unary_union
        g = unary_union([raw[i]['geom'] for i in fidx])
    gs = g.simplify(TOL, preserve_topology=True)
    if gs.is_empty or abs(gs.area / g.area - 1) > 0.02:
        gs = g
    g84 = shp_transform(TR.transform, gs)

    def ring(coords):
        out = [[round(x, 7), round(y, 7)] for x, y in coords]
        ded = [out[0]]
        for p in out[1:]:
            if p != ded[-1]:
                ded.append(p)
        if ded[0] != ded[-1]:
            ded.append(ded[0])
        return ded

    parts = [g84] if g84.geom_type == 'Polygon' else [p for p in g84.geoms if p.geom_type == 'Polygon']
    if len(parts) == 1:
        p = parts[0]
        poly = {'type': 'Polygon', 'coordinates': [ring(p.exterior.coords)] + [ring(h.coords) for h in p.interiors]}
    else:
        poly = {'type': 'MultiPolygon', 'coordinates': [[ring(p.exterior.coords)] + [ring(h.coords) for h in p.interiors] for p in parts]}
    z['poly'] = poly
    z['psrc'] = 'shp26'
    z['parea'] = int(round(g.area))
    nm = []
    for i in fidx:
        a = raw[i]['attrs']
        nm.append('%s %s㎡ 고시 %s' % (a.get('ALIAS') or a.get('REMARK') or '(이름없음)', int(round(raw[i]['area'])), a.get('NTFDATE') or '미상'))
    z['psrc_note'] = '브이월드 부산 정비구역 SHP 2026.12 · ' + ' + '.join(nm)
    if name in ('금사1', '광안4', '개금주공1단지'):
        z['geo_note'] = '구역면적이 공표되지 않아 2026.12 브이월드 정비구역 SHP에서 대표지번이 들어 있는 구역 경계를 그대로 썼습니다(경계 %s㎡).' % f"{int(round(g.area)):,}"
    nverts = sum(len(rr) for rr in poly['coordinates']) if poly['type'] == 'Polygon' else sum(len(rr) for part in poly['coordinates'] for rr in part)
    audit.append({'zone': name, 'kind': kind, 'gu': z['g'], 'conf': conf, 'features': fidx,
                  'feature_names': [raw[i]['attrs'].get('ALIAS') or raw[i]['attrs'].get('REMARK') for i in fidx],
                  'notice_dates': [raw[i]['attrs'].get('NTFDATE') or None for i in fidx],
                  'shp_area_m2': int(round(g.area)), 'simplified_area_m2': int(round(gs.area)),
                  'published_area': z.get('area'),
                  'ratio': round(g.area / z['area'], 4) if z.get('area') else None,
                  'vertices': nverts, 'why': why})
    print('%-14s %-5s %-5s shp=%-8d simp=%-8d pub=%-8s ratio=%-7s verts=%d' % (
        name, kind, z['g'], g.area, gs.area, z.get('area'),
        round(g.area / z['area'], 4) if z.get('area') else '-', nverts))

n_poly = sum(1 for z in zones if z.get('poly'))
print('poly', n_poly, 'points', len(zones) - n_poly)

# ── JS 갱신
P = os.path.join(SITE, 'js/sg5-bzones-data.js')
old = open(P, encoding='utf-8').read()
head_end = old.index('window.SG5_BUSAN_ZONES = [')
body = old[head_end:]
body = body[body.index('['):]
depth = 0
for j, ch in enumerate(body):
    if ch == '[':
        depth += 1
    elif ch == ']':
        depth -= 1
        if depth == 0:
            tail = body[j + 1:]
            break
lines = old[:head_end].rstrip('\n').split('\n')
ins = [
    '   v397 · 5단계 — 부산시 최신 공식 SHP(LSMD_CONT_UD602_26_202612, 2026.12 기준·피처 357개)로',
    '          33곳을 새로 채웠다(194 → 227 · 재개발 31 · 재건축 2). 매칭은 이름 일치 또는',
    '          대표좌표가 구역 내부 + 면적 차 2.5% 이내, 피처 하나가 두 구역에 가지 않게 일대일로 배정.',
    '          가로주택·소규모재건축·소규모재개발·지역주택조합은 이 레이어에 없고(구청 고시),',
    '          촉진구역도 이 레이어에 없다. 기존 경계 194곳 중 106곳은 이 SHP와 IoU 0.95 이상으로',
    '          같은 경계임을 확인해 그대로 두었고, 2026 변경고시로 달라진 곳은 없었다.',
    '          근거·수치는 verify-map-polygons/stage5-report.md · stage5-audit.json.',
]
idx = max(i for i, l in enumerate(lines) if l.strip().startswith('═'))
lines = lines[:idx] + ins + lines[idx:]
HEADER = '\n'.join(lines) + '\n'
js = HEADER + 'window.SG5_BUSAN_ZONES = ' + json.dumps(zones, ensure_ascii=False, separators=(',', ':')) + tail
open(P, 'w', encoding='utf-8').write(js)
print('wrote', P, len(js))
json.dump(audit, open(os.path.join(SITE, 'verify-map-polygons/stage5-audit.json'), 'w'), ensure_ascii=False, indent=1)
print('audit rows', len(audit))
