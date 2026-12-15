#!/usr/bin/env python3
# v4: 이름 추출 정교화(보일러플레이트 제외) + 중복 피처 제거 + 일대일 배정
import json, re, math, collections
from shapely.geometry import shape, Point
from shapely.strtree import STRtree
from shapely.ops import unary_union

zones = json.load(open('/workspace/tmp/work/zones.json'))
feats = json.load(open('/workspace/tmp/work/features.json'))
geoms = [shape(f['geom']) for f in feats]
WORDS = ['재개발사업', '재건축사업', '주택재개발', '주택재건축', '재개발', '재건축', '정비사업', '정비구역', '도시환경정비',
         '가로주택정비', '소규모재건축', '소규모재개발', '지역주택조합', '주거환경개선', '주거환경관리', '관리사업', '정비',
         '구역', '지구', '사업', '일원', '번지', '일대', '조합', '설립추진위원회', '추진위원회']
GENERIC = {'', '정비구역', '주택재개발정비구역', '주택재건축정비구역', '주택재개발', '주택재건축', '재개발구역', '도시환경',
           '도시환경정비구역', '주거환경개선정비구역', '주거환경개선구역', '주거환경관리사업정비구역', '재건축정비구역',
           '재개발정비구역', '정비사업'}
BOILER = ['별도문의', '건축과', '고시 제', '변경', '정정', '반영']


def norm(s):
    s = (s or '')
    s = re.sub(r'\(.*?\)', '', s); s = re.sub(r'\[.*?\]', '', s)
    for w in WORDS: s = s.replace(w, '')
    return re.sub(r'[\s\.\,\(\)\[\]\-·:]', '', s)


def ftype(a):
    a = a or ''
    for k in ['가로주택', '소규모재건축', '소규모재개발', '지역주택조합', '재건축', '재개발', '주거환경', '도시환경']:
        if k in a: return k
    return '미상'


for f in feats:
    a = f['attrs']['ALIAS'].strip(); r = f['attrs']['REMARK'].strip()
    f['ftype'] = ftype(a) if ftype(a) != '미상' else ftype(r)
    f['junk'] = ('기반시설' in a or '공공보행' in a or '용지' in a or a.startswith('도-') or '구거' in a or '공개공지' in a
                 or a in ('도시환경', '도로', '도로1', '도로2', '일반도로'))
    key = ''
    for s in (a, r):
        if any(b in s for b in BOILER):
            continue
        k = norm(s)
        if k and k not in GENERIC:
            key = k
            break
    f['key'] = key

byname = collections.defaultdict(list)
anon = []
for reclock in feats:
    if reclock['junk'] or not reclock['key']:
        anon.append([reclock['idx']])
    else:
        byname[(reclock['key'], reclock['ftype'])].append(reclock['idx'])

buckets = list(anon)
for k, idxs in byname.items():
    keep = []
    for i in sorted(idxs, key=lambda i: (feats[i]['attrs']['NTFDATE'] or ''), reverse=True):
        if any((geoms[i].intersection(geoms[j]).area / max(1e-12, geoms[i].union(geoms[j]).area)) > 0.95 for j in keep):
            continue
        keep.append(i)
    buckets.append(keep)

groups = []
for idxs in buckets:
    a0 = feats[idxs[0]]['attrs']['ALIAS'].strip(); r0 = feats[idxs[0]]['attrs']['REMARK'].strip()
    g = {'fis': idxs, 'geom': unary_union([geoms[i] for i in idxs]),
         'area': sum(feats[i]['area_m2'] for i in idxs), 'name': a0 or r0, 'key': feats[idxs[0]]['key'],
         'ftype': feats[idxs[0]]['ftype'],
         'ntf': max((feats[i]['attrs']['NTFDATE'] or '' for i in idxs), default='')}
    groups.append(g)
print('groups', len(groups), 'named', sum(1 for g in groups if g['key']))
print('multi', [(g['name'][:20], g['area'], g['fis']) for g in groups if len(g['fis']) > 1])

gtree = STRtree([g['geom'] for g in groups])
cands = []
for zi, z in enumerate(zones):
    zp = Point(z['ln'], z['la']) if z.get('la') else None
    zg = shape(z['poly']) if z.get('poly') else None
    if zp is None and zg is None:
        continue
    if zp is None:
        zp = zg.representative_point()
    idxs = set(int(i) for i in gtree.query(zp.buffer(0.006)))
    # 이름으로 전국 검색(대표좌표가 틀린 구역 보정)
    zn = norm(z['n']); zf = norm(z.get('full'))
    for gi, g in enumerate(groups):
        if not g['key']:
            continue
        if (len(zn) >= 2 and (zn in g['key'] or g['key'] in zn) and len(g['key']) >= 2) or \
           (zf and len(zf) >= 2 and (zf == g['key'])):
            idxs.add(gi)
    if zg is not None:
        idxs |= set(int(i) for i in gtree.query(zg.buffer(0.0006)))
    for gi in idxs:
        g = groups[gi]
        d = 0.0 if g['geom'].contains(zp) else g['geom'].distance(zp) * 111000
        ratio = (g['area'] / z['area']) if z.get('area') else None
        iou = ov = 0.0
        if zg is not None and zg.area:
            inter = zg.intersection(g['geom']).area
            iou = inter / zg.union(g['geom']).area
            ov = inter / zg.area
        exact = bool(g['key'] and (g['key'] == norm(z['n']) or g['key'] == norm(z.get('full'))))
        if not (d < 900 or iou > 0.3):
            continue
        c = {'zi': zi, 'gi': gi, 'd': round(d, 1), 'ratio': round(ratio, 4) if ratio else None,
             'iou': round(iou, 3), 'ov': round(ov, 3), 'exact': exact, 'gkey': g['key'], 'gtype': g['ftype'],
             'garea': round(g['area']), 'gname': g['name'], 'gntf': g['ntf'], 'fis': g['fis'],
             'zname': z['n'], 'ztype': z['k'], 'zarea': z.get('area'), 'has_poly': bool(z.get('poly')),
             'psrc': z.get('psrc')}
        r = c['ratio']
        if c['exact'] and (r is None or abs(r - 1) <= 0.06): c['c'] = 'A'
        elif c['d'] == 0 and r is not None and abs(r - 1) <= 0.06: c['c'] = 'B'
        elif c['iou'] >= 0.9: c['c'] = 'A'
        elif c['exact'] and r is not None and abs(r - 1) <= 0.2: c['c'] = 'B'
        elif c['d'] == 0 and r is not None and abs(r - 1) <= 0.25: c['c'] = 'C'
        elif c['iou'] >= 0.6: c['c'] = 'C'
        elif c['exact'] and c['d'] < 900: c['c'] = 'C'
        else: c['c'] = 'D'
        cands.append(c)

order = {'A': 0, 'B': 1, 'C': 2, 'D': 3}
cands.sort(key=lambda c: (order[c['c']], -(c['iou'] * 200) - (60 if c['exact'] else 0)
                          - (0 if c['ratio'] is None else abs(c['ratio'] - 1) * 100) + c['d'] / 50))
used_z, used_g = {}, {}
for c in cands:
    if c['c'] == 'D' or c['zi'] in used_z or c['gi'] in used_g:
        continue
    used_z[c['zi']] = c; used_g[c['gi']] = c
json.dump({'groups': [{k: v for k, v in g.items() if k != 'geom'} for g in groups], 'cands': cands,
           'zones2group': used_z, 'group2zone': used_g},
          open('/workspace/tmp/work/decisions.json', 'w'), ensure_ascii=False)
print('assigned', len(used_z), collections.Counter(c['c'] for c in used_z.values()))
new = [zi for zi in used_z if not zones[zi].get('poly')]
print('NEW', len(new), collections.Counter(zones[zi]['k'] for zi in new))
with open('/workspace/tmp/work/assign_table.txt', 'w') as fh:
    fh.write('%-4s %-22s %-7s %-6s %-9s | %-20s %-8s %-8s %5s %6s %5s %s\n' % (
        'cf', 'zone', 'kind', 'gu', 'zarea', 'group', 'gtype', 'garea', 'd', 'ratio', 'iou', 'fis'))
    for zi, c in sorted(used_z.items(), key=lambda kv: int(kv[0])):
        zi = int(zi); z = zones[zi]
        fh.write('%-4s %-22s %-7s %-6s %-9s | %-20s %-8s %-8s %5.0f %6s %5.2f %s %s\n' % (
            c['c'], c['zname'][:22], c['ztype'], z['g'], c['zarea'], c['gname'][:20], c['gtype'], c['garea'],
            c['d'], c['ratio'], c['iou'], c['fis'], 'NEW' if not z.get('poly') else ''))
print('wrote assign_table.txt')
