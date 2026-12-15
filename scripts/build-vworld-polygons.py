#!/usr/bin/env python3
# 서금사5구역 안내 — 3단계: 브이월드 정비구역 레이어에서 '이름(remark/alias)이 비어 있거나
# 고시번호만 적혀' 기존 이름매칭에서 빠진 경계를 찾아, 경계 없는 구역에 1:1로 붙인다.
#
# 원칙(안전 기준 — 하나라도 어긋나면 그리지 않는다):
#   1) 대상 구역에 경계(poly)가 없다
#   2) 그 피처가 이미 다른 구역의 경계로 쓰이지 않았다(기존 경계와 IoU < 0.5)
#   3) 구역 대표좌표(la,ln)가 피처 폴리곤 안(경계 위 허용 12m)에 있다
#   4) 같은 피처 안에 점이 들어가는 구역은 그 하나뿐이다(1:1)
#   5) 구·군(sigg_name)이 같다
#   6) 공표 구역면적과 피처 면적이 ±3% 안에서 일치한다(공식 고시·보도로 확인한 면적만 사용)
#   7) 사업 유형이 어긋나지 않는다(주거환경관리/주거환경개선 피처를 소규모재건축 구역에 붙이지 않음)
#
# 사용:
#   python3 scripts/build-vworld-polygons.py            # 분석만 → verify-map-polygons/stage3-audit.json
#   python3 scripts/build-vworld-polygons.py --apply    # 채택분을 js/sg5-bzones-data.js 에 기록
import json, sys, collections, warnings
warnings.filterwarnings('ignore')
from shapely.geometry import shape, Point, mapping
from shapely.ops import transform
from pyproj import Transformer

TR = Transformer.from_crs('EPSG:4326', 'EPSG:5186', always_xy=True)
INV = Transformer.from_crs('EPSG:5186', 'EPSG:4326', always_xy=True)
def proj(g): return transform(lambda x, y: TR.transform(x, y), g)
def unproj(g): return transform(lambda x, y: INV.transform(x, y), g)

DATA = 'js/sg5-bzones-data.js'
FEATS = 'verify-map-polygons/vworld/bz-features.json'
OUT = 'verify-map-polygons/stage3-audit.json'

# 6) 공식 면적·고시 연도 — 공개 자료로 확인한 값만 적는다(출처 함께).
EVIDENCE = {
    '범천1-1': {
        'official_area': 20769, 'official_year': 2005, 'area_note': '20,766~20,769㎡(2005.03.30 정비구역지정 · 2026 기공식 보도)',
        'src': ['https://jiblab.kr/redev/62600002623020050098UDT1000001017',
                'https://www.fnnews.com/news/202602041609445496',
                'https://redev.apartsearcher.ai/redevelopment/zones/부산광역시-범천1-1'],
    },
    '대평1': {
        'official_area': 22557, 'official_year': 2007, 'area_note': '22,556.1~22,557.3㎡(2007.02.21 최초 지정 · 2020.10.21 변경)',
        'src': ['https://busan360.tistory.com/51', 'https://www.arunews.com/news/articleView.html?idxno=40383'],
    },
    '우암1주거환경관리': {
        'official_area': 20594, 'official_year': 2016, 'area_note': '20,593.9㎡(2016.09.21 정비구역 지정 · 2024.04.19 사업시행계획 변경)',
        'src': ['https://rational-optimist.blogspot.com/2024/04/1-189-1104.html', 'https://manddang82.com/gosi/96461'],
    },
}
# 7) 유형 대응 — 피처가 말하는 사업 종류와 구역 유형이 맞는지
def type_ok(z, p):
    txt = ' '.join(str(p.get(k) or '') for k in ('alias', 'remark', 'uname'))
    if '주거환경관리' in txt or '주거환경개선' in txt:
        return '주거환경관리' in z['n'] or '주거환경개선' in z['n']
    if '소규모' in z['k']:
        return False          # 소규모재건축·소규모재개발 구역은 도정법 정비구역 레이어에 없다
    return True

def load_zones():
    s = open(DATA, encoding='utf-8').read()
    i = s.index('window.SG5_BUSAN_ZONES =')
    head, body = s[:i + len('window.SG5_BUSAN_ZONES =')], s[i + len('window.SG5_BUSAN_ZONES ='):].strip()
    return head, body.rstrip(';').rstrip(), json.loads(body.rstrip(';').rstrip())

def main():
    apply = '--apply' in sys.argv
    head, body, zones = load_zones()
    F = json.load(open(FEATS, encoding='utf-8'))
    feats, fmap = [], {}
    for layer, fc in F.items():
        for f in fc['features']:
            g = proj(shape(f['geometry']))
            feats.append({'id': f['id'], 'layer': layer, 'm': g, 'area': g.area, 'p': f['properties'], 'raw': f})
            fmap[f['id']] = feats[-1]

    used = collections.Counter()
    for z in zones:
        if not z.get('poly'): continue
        zg = proj(shape(z['poly']))
        for f in feats:
            if not zg.intersects(f['m']): continue
            inter = zg.intersection(f['m']).area
            if inter / (zg.area + f['m'].area - inter) >= 0.5:
                used[f['id']] += 1

    rows, adopted = [], []
    for z in zones:
        if z.get('poly') or z.get('la') is None: continue
        pt = proj(Point(z['ln'], z['la']))
        inside = [f for f in feats if f['p'].get('sigg_name') == z['g'] and f['m'].buffer(12).contains(pt)]
        row = {'n': z['n'], 'g': z['g'], 'k': z['k'], 'area': z.get('area'), 'll': [z['la'], z['ln']], 'd': z.get('d')}
        if not inside:
            row['decision'] = 'none'
            row['reason'] = '브이월드 3개 레이어에 이 위치를 덮는 폴리곤이 없음'
            rows.append(row); continue
        f = max(inside, key=lambda f: f['area'])
        row['feature'] = {'id': f['id'], 'layer': f['layer'], 'area': round(f['area']),
                          'alias': f['p'].get('alias'), 'remark': f['p'].get('remark'),
                          'uname': f['p'].get('uname'), 'dyear': f['p'].get('dyear'),
                          'bun': f"{f['p'].get('bon_bun')}-{f['p'].get('bu_bun')}"}
        row['used_by_zone'] = used.get(f['id'], 0)
        others = [q['n'] for q in zones if q is not z and q.get('la') is not None
                  and f['m'].buffer(12).contains(proj(Point(q['ln'], q['la'])))]
        row['other_zone_inside'] = others
        ev = EVIDENCE.get(z['n'])
        if ev is None and z.get('area'):
            ev = {'official_area': z['area'], 'official_year': f['p'].get('dyear'),
                  'area_note': '이 데이터의 공표 구역면적', 'src': []}
        if used.get(f['id'], 0):
            row['decision'] = 'skip'
            row['reason'] = '이미 다른 구역의 경계 도형으로 쓰이는 피처'
        elif others:
            row['decision'] = 'skip'
            row['reason'] = '같은 피처 안에 다른 구역 점도 들어 있음(1:1 아님) —  상위·인접 구역 경계'
        elif not type_ok(z, f['p']):
            row['decision'] = 'skip'
            row['reason'] = ('소규모정비 구역(사업구역 1만㎡ 미만)인데 피처는 '
                             f"{round(f['area']):,}㎡ 주거환경관리/개선 구역 — 유형·면적 불일치"
                             if '소규모' in z['k'] else '사업 유형 불일치')
        elif not ev:
            row['decision'] = 'skip'
            row['reason'] = '공표 구역면적 근거 없음 — 면적 정합성 확인 불가'
        else:
            ratio = f['area'] / ev['official_area']
            row['official_area'] = ev['official_area']
            row['official_year'] = ev['official_year']
            row['area_ratio'] = round(ratio, 4)
            row['evidence'] = ev
            if abs(ratio - 1) > 0.03:
                row['decision'] = 'skip'
                row['reason'] = f'공표면적 대비 {ratio*100:.1f}% — ±3% 초과'
            else:
                row['decision'] = 'adopt'
                row['reason'] = f"구역면적 일치 {ratio*100:.1f}% · 피처 고시연도 {f['p'].get('dyear')}"
                adopted.append((z, f, ratio, ev))
        rows.append(row)

    summary = collections.Counter(r['decision'] for r in rows)
    # 남은 곳의 사유 분류(보고용)
    byk = collections.Counter((r['k'], r['decision']) for r in rows)
    out = {'generatedAt': '2026-12-15', 'rule': 'scripts/build-vworld-polygons.py 참고',
           'features': {k: len(v['features']) for k, v in F.items()},
           'usedFeatures': len(used), 'summary': dict(summary),
           'adopted': [{'n': z['n'], 'g': z['g'], 'k': z['k'], 'feature': {
                          'id': f['id'], 'area': round(f['area']), 'dyear': f['p'].get('dyear'),
                          'alias': f['p'].get('alias'), 'remark': f['p'].get('remark')},
                        'knownArea': ev['official_area'], 'ratio': round(r, 4),
                        'note': ev['area_note'], 'src': ev.get('src', [])}
                       for z, f, r, ev in adopted],
           'byType': {f'{k}|{d}': v for (k, d), v in sorted(byk.items())},
           'rows': rows}
    json.dump(out, open(OUT, 'w'), ensure_ascii=False, indent=1)

    print('features', out['features'], 'used', len(used))
    print('summary', dict(summary))
    print('adopted:')
    for z, f, r, ev in adopted:
        print(f"  {z['g']} {z['n']} ← {f['id']} {round(f['area'])}㎡ ({r*100:.1f}%) {ev['area_note']}")

    if not apply:
        print('분석만 수행(적용하려면 --apply)')
        return
    # 데이터 반영 — 좌표는 1m 단순화 후 [경도, 위도] 7자리
    byname = {z['n']: z for z in zones}
    for z, f, r, ev in adopted:
        g = f['m'].simplify(1.0, preserve_topology=True)
        gj = mapping(unproj(g))
        def rnd_ring(c): return [[round(x, 7), round(y, 7)] for x, y in c]
        if gj['type'] == 'Polygon':
            poly = {'type': 'Polygon', 'coordinates': [rnd_ring(r) for r in gj['coordinates']]}
        else:
            poly = {'type': 'MultiPolygon',
                    'coordinates': [[rnd_ring(r) for r in p] for p in gj['coordinates']]}
        t = byname[z['n']]
        t['poly'] = poly
        t['psrc'] = 'bz'
        t['pn'] = 1
        t['parea'] = round(f['area'])
        t['fpid'] = f['id']
        t['nm'] = f['p'].get('remark') or f['p'].get('alias') or '정비구역'
    body_new = json.dumps(zones, ensure_ascii=False, separators=(',', ':'))
    open(DATA, 'w', encoding='utf-8').write(head + ' ' + body_new + ';\n')
    print('적용 완료 →', DATA)

if __name__ == '__main__':
    main()
