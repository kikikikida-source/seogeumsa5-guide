# -*- coding: utf-8 -*-
"""v480 · 부산 아파트 시세 지도 핀 데이터 빌드
입력: data/apts/coords.json (단지 좌표 — K-apt 공개 단지좌표 EPSG:5181→WGS84 변환 + OSM 보완)
      data/apts/*.json, data/apts/index.json (실거래 단지 상세)
출력: data/apts/pins.json (통합 지도 가격 핀용 경량 목록 — 최근 매매 928 + 전세 26 = 954곳)
"""
import json, glob, os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APTS = ROOT / 'data' / 'apts'

def main():
    coords = json.load(open(APTS / 'coords.json'))
    idx = json.load(open(APTS / 'index.json'))
    idx_map = {x['i']: x for x in idx['apts']}
    pins = []
    cnt = {'sale': 0, 'jeonse': 0, 'skip': 0}
    for f in sorted(glob.glob(str(APTS / '*.json'))):
        name = os.path.basename(f)
        if name in ('index.json', 'pins.json', 'coords.json'):
            continue
        d = json.load(open(f))
        for aid, a in d['apts'].items():
            c = coords.get(aid)
            if not c:
                continue
            st = a.get('st', {})
            lt = st.get('latest')
            if lt:
                price, date, area, kind = lt[0], lt[1], lt[2], 'sale'; cnt['sale'] += 1
            elif a.get('j'):
                j = a['j'][0]; price, date, area, kind = j[1], j[0], j[2], 'jeonse'; cnt['jeonse'] += 1
            else:
                cnt['skip'] += 1; continue   # 매매·전세 실거래가 없는 월세 전용(행복주택·LH 임대 등) 33곳
            pins.append({'i': aid, 'n': a['n'], 'g': d['gu'], 'c': d['code'], 'd': a['d'], 'y': a.get('y') or '',
                         'a': area, 'm': int(round(price)), 'mt': date[:7].replace('-', '.'), 'k': kind,
                         'la': round(c[0], 6), 'ln': round(c[1], 6), 'q': (idx_map.get(aid) or {}).get('k') or 0})
    obj = {'meta': {'asOf': idx['meta'].get('asOf'), 'total': len(idx['apts']), 'pins': len(pins),
                    'sale': cnt['sale'], 'jeonse': cnt['jeonse'], 'skipped': cnt['skip'],
                    'note': '부산 987개 단지(최근 12개월 매매 10건+ 또는 전월세 합 25건+) · 최근 매매 실거래가 우선, 매매가 없으면 최근 전세 실거래 · 좌표는 K-apt 공개 단지좌표(2026-12-17)+OSM'},
           'pins': pins}
    json.dump(obj, open(APTS / 'pins.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print('pins', len(pins), cnt, round(os.path.getsize(APTS / 'pins.json') / 1024, 1), 'KB')

if __name__ == '__main__':
    main()
