#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v563 · 홈 '부산 동별 매매·전세 변동률' 지도용 경계 데이터 → data/busan-dong-geo.json

■ 원천
  국가공간정보포털(V-World) 행정구역 경계 shapefile(2023-07-29 배포)을 WGS84로 재투영·단순화
  (Douglas-Peucker 0.0005도, 좌표 6자리)해 둔 공개 가공본
    https://github.com/KnellBalm/kr-admin-geojson  (emd.geojson, 법정동 5,065개)
  ※ 같은 저장소 README: 원본은 국가공간정보포털(V-World) 행정구역 경계 shapefile(2023-07-29 배포),
    WGS84 재투영 + 단순화(tolerance 0.0005도) + 6자리 좌표. 법정동코드(EMD_CD)·법정동명(EMD_KOR_NM)·
    시군구명(SGG_NM)·행정동 연계(HJD_NM, 국가데이터처 법정동 연계정보 2025-06-02 기준) 속성이 있다.
  ※ 이용 조건: 공공데이터 출처 표시(국가공간정보포털·공공데이터포털) — 화면 하단 출처에 적는다.

■ 이 스크립트가 하는 일
  1. 부산광역시(CTPRVN_CD=26) 법정동 192개만 남긴다.
  2. 1ha(투영 좌표 1.0 unit² ≈ 10,070㎡) 미만의 작은 섬 조각은 뺀다(동 전체가 그보다 작으면 가장 큰 조각은 남김).
  3. 등장방형 투영 — 위도 35.13° 기준 x = (lon-128.75)×cos(35.13°)×1000, y = (35.40-lat)×1000.
     (1 unit = 위도 0.001도 ≈ 111m, 화면 viewBox 좌표로 그대로 쓴다)
     좌표는 소수 첫째 자리(≈11m)로 반올림해 SVG path 문자열로 담는다.
  4. 법정동별 path·중심점(라벨 자리)·면적, 구·군별 합집합 외곽선(path)·라벨 자리·확대용 bounding box.
     구·군 경계는 이미 단순화된 법정동 폴리곤을 그대로 합집합(unary_union)해 만들기 때문에
     동 색칠 경계와 선이 정확히 맞는다.

■ 실행
  python3 scripts/build_busan_dong_geo.py [emd.geojson 경로]
  (경로를 안 주면 work-geo/emd.geojson → 없으면 위 GitHub 원본을 내려받는다)
"""
import json
import math
import os
import sys
import urllib.request

from shapely.geometry import shape, mapping
from shapely.ops import unary_union
from shapely.geometry import Polygon, MultiPolygon

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DATA = os.path.join(ROOT, 'data')
OUT = os.path.join(DATA, 'busan-dong-geo.json')
SRC_URL = 'https://raw.githubusercontent.com/KnellBalm/kr-admin-geojson/main/emd.geojson'
LOCAL_CACHE = os.path.join(ROOT, 'work-geo', 'emd.geojson')

LON0 = 128.75
LAT0 = 35.13
LAT1 = 35.40
K = 1000.0
XS = math.cos(math.radians(LAT0)) * K
MIN_PART_AREA = 1.0      # unit² (≈ 10,070㎡ = 1ha) — 이보다 작은 섬 조각은 뺀다


def proj(lon, lat):
    return ((lon - LON0) * XS, (LAT1 - lat) * K)


def project_geom(geom):
    """shapely geometry(WGS84) → 투영 좌표 geometry"""
    def ring(coords):
        return [proj(c[0], c[1]) for c in coords]

    if isinstance(geom, Polygon):
        return Polygon(ring(geom.exterior.coords), [ring(h.coords) for h in geom.interiors])
    if isinstance(geom, MultiPolygon):
        return MultiPolygon([project_geom(g) for g in geom.geoms])
    raise ValueError('unexpected geometry: %s' % geom.geom_type)


def round_geom(geom, nd=1):
    """좌표 반올림 + 중복점 제거"""
    def rr(ring):
        out = []
        for x, y in ring:
            p = (round(x, nd), round(y, nd))
            if not out or out[-1] != p:
                out.append(p)
        if len(out) < 3:
            return out
        return out
    if isinstance(geom, Polygon):
        ext = rr(geom.exterior.coords)
        if len(ext) < 3:
            return None
        return Polygon(ext)
    polys = [round_geom(g, nd) for g in geom.geoms]
    polys = [p for p in polys if p is not None and not p.is_empty]
    if not polys:
        return None
    return MultiPolygon(polys)


def path_of(geom):
    """Polygon/MultiPolygon → SVG path d (외곽선+구멍 모두, fill-rule evenodd)"""
    polys = [geom] if isinstance(geom, Polygon) else list(geom.geoms)
    parts = []
    for g in polys:
        rings = [g.exterior] + list(g.interiors)
        for r in rings:
            cs = list(r.coords)
            if len(cs) < 3:
                continue
            s = 'M' + '%.1f %.1f' % cs[0]
            for x, y in cs[1:]:
                s += 'L%.1f %.1f' % (x, y)
            s += 'Z'
            parts.append(s)
    return ''.join(parts)


def largest_poly(geom):
    if isinstance(geom, Polygon):
        return geom
    return max(geom.geoms, key=lambda g: g.area)


def label_point(geom):
    """라벨 자리 — 가장 큰 조각의 representative_point (폴리곤 안쪽 보장)"""
    p = largest_poly(geom).representative_point()
    return round(p.x, 1), round(p.y, 1)


def load_source(argv):
    p = argv[1] if len(argv) > 1 else None
    if not p and os.path.exists(LOCAL_CACHE):
        p = LOCAL_CACHE
    if p and os.path.exists(p):
        with open(p, encoding='utf-8') as f:
            return json.load(f), p
    os.makedirs(os.path.dirname(LOCAL_CACHE), exist_ok=True)
    req = urllib.request.Request(SRC_URL, headers={'User-Agent': 'sg5-dong-geo-builder/1.0'})
    with urllib.request.urlopen(req, timeout=120) as r, open(LOCAL_CACHE, 'wb') as f:
        f.write(r.read())
    with open(LOCAL_CACHE, encoding='utf-8') as f:
        return json.load(f), LOCAL_CACHE


def main(argv=None):
    argv = sys.argv if argv is None else argv
    src, src_path = load_source(argv)
    idx = json.load(open(os.path.join(DATA, 'apts', 'index.json'), encoding='utf-8'))
    gu_code = {g['g']: g['c'] for g in idx['gu']}
    gu_order = [g['g'] for g in idx['gu']]

    feats = [f for f in src['features'] if (f.get('properties') or {}).get('CTPRVN_CD') == '26']
    dongs = []
    for f in feats:
        p = f['properties']
        gname = p.get('SGG_NM') or ''
        if gname not in gu_code:
            continue
        geom = project_geom(shape(f['geometry']))
        polys = [geom] if isinstance(geom, Polygon) else list(geom.geoms)
        kept = [g for g in polys if g.area >= MIN_PART_AREA]
        if not kept:
            kept = [largest_poly(geom)]
        geom = kept[0] if len(kept) == 1 else MultiPolygon(kept)
        geom = round_geom(geom)
        if geom is None or geom.is_empty:
            continue
        cx, cy = label_point(geom)
        dongs.append({
            'cd': p.get('EMD_CD') or '',
            'n': p.get('EMD_KOR_NM') or '',
            'g': gname,
            'c': gu_code[gname],
            'hjd': p.get('HJD_NM') or '',
            'path': path_of(geom),
            'cx': cx,
            'cy': cy,
            'a': round(geom.area, 1),
            '_geom': geom,
        })

    # 구·군 합집합 경계
    gus = []
    for gname in gu_order:
        mine = [d for d in dongs if d['g'] == gname]
        if not mine:
            continue
        u = unary_union([d['_geom'] for d in mine])
        u = u.buffer(0)
        cx, cy = label_point(u)
        minx, miny, maxx, maxy = u.bounds
        gus.append({
            'g': gname,
            'c': gu_code[gname],
            'path': path_of(u),
            'cx': cx,
            'cy': cy,
            'a': round(u.area, 1),
            'bb': [round(minx, 1), round(miny, 1), round(maxx, 1), round(maxy, 1)],
        })

    all_geoms = [d['_geom'] for d in dongs]
    u = unary_union(all_geoms)
    minx, miny, maxx, maxy = u.bounds
    pad = 5.0
    view = [round(minx - pad, 1), round(miny - pad, 1), round(maxx - minx + 2 * pad, 1), round(maxy - miny + 2 * pad, 1)]

    # 정렬: 구 순서 → 동 이름
    dongs.sort(key=lambda d: (gu_order.index(d['g']), d['n']))
    for d in dongs:
        d.pop('_geom', None)

    payload = {
        'v': 1,
        'name': 'busan-legal-dong',
        'boundaryAsOf': '2023-07-29',
        'source': ('국가공간정보포털(V-World) 행정구역 경계 shapefile(2023-07-29 배포) 법정동(emd) — '
                   'KnellBalm/kr-admin-geojson emd.geojson(Douglas-Peucker 0.0005도 단순화) 가공본에서 '
                   '부산광역시(26) 192개 법정동만 추출, 1ha 미만 섬 조각 제외, SVG 좌표로 투영·반올림'),
        'license': '원본: 국가공간정보포털·공공데이터포털 공공데이터(출처 표시 조건) / 가공본: KnellBalm/kr-admin-geojson',
        'projection': 'equirectangular: x=(lon-128.75)*cos(35.13°)*1000, y=(35.40-lat)*1000 (1 unit ≈ 0.001° 위도 ≈ 111m)',
        'units': 'viewBox coordinates (1 decimal ≈ 11m)',
        'view': view,
        'count': {'dongs': len(dongs), 'gus': len(gus)},
        'gus': gus,
        'dongs': dongs,
    }
    tmp = OUT + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(payload, f, ensure_ascii=False, separators=(',', ':'))
        f.write('\n')
    os.replace(tmp, OUT)
    print('busan-dong-geo.json: 법정동 %d개 · 구·군 %d개 · %.0fKB · view=%s · 원천=%s'
          % (len(dongs), len(gus), os.path.getsize(OUT) / 1024.0, view, src_path))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
