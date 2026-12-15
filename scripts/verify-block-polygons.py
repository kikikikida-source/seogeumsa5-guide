#!/usr/bin/env python3
# 채택 규칙 교차검증 — 공식 경계가 있는 구역에 같은 알고리즘을 돌려 IoU를 잰다.
#   사용: python3 scripts/verify-block-polygons.py [최대면적㎡=30000]
#   출력: verify-map-polygons/stage4-calib.json  (구역별 IoU·필지수·컴팩트니스)
#   주의: 우리가 그린 경계(pmeth="block", psrc="cad")는 검증 대상에서 제외한다(순환검증 방지).
import sys, json, math, importlib.util, os
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('bbp', os.path.join(HERE, 'build-block-polygons.py'))
bbp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bbp)
import shapely

MAXA = float(sys.argv[1]) if len(sys.argv) > 1 else 30000
K = {'가로주택', '소규모재건축', '소규모재개발', '지역주택조합'}
res = []
for z in bbp.zones():
    if not z.get('poly') or not z.get('area') or z['area'] > MAXA:
        continue
    if z.get('pmeth') == 'block' or z.get('psrc') == 'cad':
        continue
    A = z['area']
    half = max(260, math.sqrt(A) * 1.5)
    parcels, _ = bbp.load_parcels(z['la'], z['ln'], half, fetch=False)
    if not parcels:
        continue
    R = 1.7 * math.sqrt(A / math.pi) + 70
    parcels = [(p, g) for p, g in parcels if g.centroid.distance(bbp.Point(0, 0)) <= R]
    poly = bbp.zone_poly_m(z)
    if not poly.is_valid:
        poly = shapely.make_valid(poly)
    r = bbp.reconstruct(parcels, z, A, w_shape=3.0)
    if r is None:
        continue
    S, geo, cur, e = r
    per = geo.length or 1
    road = [bbp.jibun_mok(p.get('jibun')) in bbp.ROADISH for p, g in parcels]
    res.append(dict(n=z['n'], k=z['k'], A=A, got=round(cur), err=round(cur / A - 1, 4), np=len(S),
                    comp=round(4 * math.pi * geo.area / per ** 2, 3), iou=round(bbp.iou(geo, poly), 3)))
    print('%-22s %-10s A=%7.0f iou=%.3f np=%3d comp=%.2f' % (z['n'], z['k'], A, res[-1]['iou'], len(S), res[-1]['comp']), flush=True)
json.dump(res, open(os.path.join(HERE, '..', 'verify-map-polygons', 'stage4-calib.json'), 'w'), ensure_ascii=False, indent=1)
sel = [r for r in res if r['k'] in K and abs(r['err']) <= 0.03 and r['np'] <= 40 and r['comp'] >= 0.40]
good = [r for r in sel if r['iou'] >= 0.9]
print('채택 조건에 걸린 %d곳 / IoU>=0.9 %d곳 (정밀도 %.3f)' % (len(sel), len(good), len(good) / max(len(sel), 1)))
