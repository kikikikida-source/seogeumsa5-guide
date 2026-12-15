#!/usr/bin/env python3
# 정비구역 경계 매칭 분석 — 수집한 브이월드 피처와 SG5_BUSAN_ZONES 를 이름·좌표·면적으로 대조.
# 1단계 작업용 분석 도구: 결과는 verify-map-polygons/match-candidates.json 으로 저장.
import json, math, re, sys, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'js/sg5-bzones-data.js')
FEATS = os.path.join(ROOT, 'verify-map-polygons/vworld/bz-features.json')
OUT = os.path.join(ROOT, 'verify-map-polygons/match-candidates.json')
R = 6378137.0


def load_zones():
    s = open(DATA, encoding='utf-8').read()
    i = s.index('window.SG5_BUSAN_ZONES')
    k = s.index('=', i) + 1
    while s[k] in ' \n\t':
        k += 1
    arr, _ = json.JSONDecoder().raw_decode(s[k:])
    return arr


def rings(geom):
    if geom['type'] == 'MultiPolygon':
        return [r for poly in geom['coordinates'] for r in poly]
    return list(geom['coordinates'])


def area_m2(geom):
    tot = 0.0
    for ring in rings(geom):
        if len(ring) < 4:
            continue
        lat0 = sum(p[1] for p in ring) / len(ring)
        kx = math.cos(math.radians(lat0)) * R * math.pi / 180
        ky = R * math.pi / 180
        s = 0.0
        for i in range(len(ring) - 1):
            x1, y1 = ring[i][0] * kx, ring[i][1] * ky
            x2, y2 = ring[i + 1][0] * kx, ring[i + 1][1] * ky
            s += x1 * y2 - x2 * y1
        tot += abs(s) / 2
    return tot


def centroid(geom):
    best, besta = None, -1
    for ring in rings(geom):
        if len(ring) < 3:
            continue
        a = 0.0
        cx = cy = 0.0
        for i in range(len(ring) - 1):
            x1, y1 = ring[i]
            x2, y2 = ring[i + 1]
            cr = x1 * y2 - x2 * y1
            a += cr
            cx += (x1 + x2) * cr
            cy += (y1 + y2) * cr
        if abs(a) < 1e-12:
            continue
        a /= 2
        cx /= 6 * a
        cy /= 6 * a
        if abs(a) > besta:
            besta, best = abs(a), (cy, cx)
    return best


def point_in_ring(pt, ring):
    x, y = pt
    inside = False
    n = len(ring)
    for i in range(n):
        x1, y1 = ring[i][0], ring[i][1]
        x2, y2 = ring[(i + 1) % n][0], ring[(i + 1) % n][1]
        if (y1 > y) != (y2 > y):
            xi = x1 + (y - y1) * (x2 - x1) / (y2 - y1)
            if x < xi:
                inside = not inside
    return inside


def point_in_geom(lon, lat, geom):
    polys = geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]
    for poly in polys:
        if not poly:
            continue
        if point_in_ring((lon, lat), poly[0]) and not any(point_in_ring((lon, lat), h) for h in poly[1:]):
            return True
    return False


def dist_m(a, b):
    lat0 = (a[0] + b[0]) / 2
    kx = math.cos(math.radians(lat0)) * 111320.0
    return math.hypot((a[1] - b[1]) * kx, (a[0] - b[0]) * 110574.0)


NOISE = re.compile(r'(주택|주거환경|도시환경|재개발|재건축|정비구역|정비사업|구역|지구|사업|관리사업|개선|일원|변경|고시|\(|\)|\s|·|,)')


def norm_name(s):
    if not s:
        return ''
    return NOISE.sub('', s)


def main():
    zones = load_zones()
    raw = json.load(open(FEATS, encoding='utf-8'))
    feats = []
    for layer, fc in raw.items():
        for f in fc['features']:
            g = f['geometry']
            p = f['properties']
            nm = p.get('alias') or p.get('remark') or ''
            feats.append({
                'id': f['id'], 'layer': layer, 'sigg': p.get('sigg_name'), 'name': nm,
                'alias': p.get('alias'), 'remark': p.get('remark'), 'uname': p.get('uname'),
                'year': p.get('dyear'), 'area': area_m2(g), 'centroid': centroid(g), 'geom': g,
                'npts': sum(len(r) for r in rings(g)),
            })
    print('features', len(feats))

    used = {}
    for z in zones:
        if not z.get('poly'):
            continue
        za = z.get('area') or 0
        cands = [f for f in feats if point_in_geom(z['ln'], z['la'], f['geom'])]
        if not cands:
            continue
        best = min(cands, key=lambda f: abs(f['area'] - za) if za else -f['area'])
        used.setdefault(best['id'], []).append(z['n'])

    targets = [z for z in zones if z.get('k') in ('재개발', '재건축', '촉진구역') and not z.get('poly')]
    print('targets', len(targets))
    results = []
    for z in targets:
        za = z.get('area') or 0
        cand = []
        for f in feats:
            if f['area'] < 500:
                continue
            inside = point_in_geom(z['ln'], z['la'], f['geom'])
            d = dist_m((z['la'], z['ln']), f['centroid'])
            name_ok = bool(norm_name(z['n']) and norm_name(z['n']) in norm_name(f['name']))
            name_ok = name_ok or bool(norm_name(f['name']) and norm_name(f['name']) in norm_name(z['n']))
            ar = (f['area'] / za) if za else 0
            score = 0.0
            if inside:
                score += 3
            if name_ok:
                score += 2
            if za and 0.85 <= ar <= 1.18:
                score += 1.5
            elif za and 0.7 <= ar <= 1.4:
                score += 0.5
            if d < 300:
                score += 0.5
            if score >= 2.5:
                cand.append({
                    'id': f['id'], 'layer': f['layer'], 'name': f['name'], 'alias': f['alias'],
                    'remark': f['remark'], 'sigg': f['sigg'], 'year': f['year'],
                    'area': round(f['area']), 'ratio': round(ar, 3) if za else None,
                    'inside': inside, 'nameMatch': name_ok, 'dist': round(d),
                    'score': round(score, 2), 'usedBy': used.get(f['id'], []),
                })
        cand.sort(key=lambda c: -c['score'])
        results.append({
            'n': z['n'], 'g': z['g'], 'k': z['k'], 'st': z.get('st'), 'area': za,
            'd': z.get('d'), 'la': z['la'], 'ln': z['ln'], 'cands': cand[:5],
        })
    json.dump(results, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    n0 = sum(1 for r in results if not r['cands'])
    n1 = sum(1 for r in results if r['cands'] and r['cands'][0]['score'] >= 4)
    print(f'무후보 {n0} · 강한후보(4+) {n1} · 후보있음 {len(results)-n0}')


if __name__ == '__main__':
    main()
