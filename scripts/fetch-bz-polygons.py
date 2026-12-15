#!/usr/bin/env python3
# 서금사5구역 정보소통공간 — 브이월드 정비구역·재정비촉진지구 경계 수집 (1회성 수집 스크립트)
#
# 브이월드 WFS(lt_c_ud602 정비구역 / lt_c_ud501 재정비촉진지구 / lt_c_ud601 정비예정구역)를
# 사이트의 서울 리전 프록시(/api/bz-geo)를 통해 부산 전역에서 받아 JSON으로 저장한다.
# 이 환경(해외 IP)에서는 브이월드가 막히므로 반드시 배포된 프록시를 거친다.
#
# 사용: python3 scripts/fetch-bz-polygons.py [출력폴더]
#   기본 출력: verify-map-polygons/vworld/
#   결과:   bz-features.json  — {layer: FeatureCollection} 전체 피처
#           summary.json      — 레이어별 피처 수·수집 시각·bbox

import json
import os
import sys
import time
import urllib.parse
import urllib.request

PROXY = 'https://seogeumsa5-guide.vercel.app/api/bz-geo'
BBOX = '128.60,34.90,129.55,35.50'      # 부산광역시 전역(+여유)
LAYERS = ['lt_c_ud602', 'lt_c_ud501', 'lt_c_ud601']
PAGE = 1000


def fetch(layer, start):
    q = urllib.parse.urlencode({'layer': layer, 'bbox': BBOX, 'max': PAGE, 'start': start, 'srs': 'crs84'})
    url = f'{PROXY}?{q}'
    for attempt in range(4):
        try:
            with urllib.request.urlopen(url, timeout=90) as r:
                body = json.loads(r.read().decode('utf-8'))
            if body.get('ok'):
                return body['result']
            print(f'  ! {layer} start={start} error: {str(body)[:200]}', file=sys.stderr)
        except Exception as e:                                    # noqa: BLE001
            print(f'  ! {layer} start={start} {e}', file=sys.stderr)
        time.sleep(2 + attempt * 2)
    return None


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else 'verify-map-polygons/vworld'
    os.makedirs(out, exist_ok=True)
    all_features, summary = {}, {'bbox': BBOX, 'proxy': PROXY, 'layers': {}}
    for layer in LAYERS:
        feats, start, matched = [], 0, None
        while True:
            res = fetch(layer, start)
            if res is None:
                break
            matched = res.get('numberMatched', matched)
            got = res.get('features', [])
            feats.extend(got)
            print(f'  {layer} start={start} → {len(got)} (누적 {len(feats)} / 전체 {matched})')
            if len(got) < PAGE:
                break
            start += PAGE
            if start > 20000:
                break
        all_features[layer] = {'type': 'FeatureCollection', 'features': feats}
        summary['layers'][layer] = {'features': len(feats), 'numberMatched': matched}
    summary['collectedAt'] = time.strftime('%Y-%m-%dT%H:%M:%S%z')
    with open(os.path.join(out, 'bz-features.json'), 'w', encoding='utf-8') as f:
        json.dump(all_features, f, ensure_ascii=False)
    with open(os.path.join(out, 'summary.json'), 'w', encoding='utf-8') as f:
        json.dump(summary, f, ensure_ascii=False, indent=1)
    print(json.dumps(summary, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
