#!/usr/bin/env python3
"""
단계별 지연 지도(#sg5DelayMap, js/sg5-v237-r3b.js)의 부산 4구간 기준값을
'중앙값'에서 '산술 평균값'으로 다시 계산한다.

원자료: data/busan_zone_detail.json (부산 정비구역 378곳, steps 배열)
표본 규칙은 기존 중앙값(6.4 / 25.4 / 30.0 / 13.8 · 표본 126/122/66/22)과 같다.
  · 두 단계 날짜가 모두 있는 구역만
  · 날짜 가운데 형식이 섞여 있다 → 2026-12-08 / 2026.12.08 / 20261208 모두 처리
  · 뒤 단계가 앞 단계보다 빠르거나 같으면 뺀다(변경 인가일이 최초 인가일을 덮은 행)

2026-12-14 사용자 요청("중앙값이라는 표현보다는 평균값이 더 좋네")으로
중앙값 대신 산술 평균을 쓴다. 이 스크립트는 화면에 넣을 값을 그대로 출력한다.

    python3 scripts/recompute-delay-mean.py
"""
import json
import os
import statistics
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data', 'busan_zone_detail.json')

# 자바스크립트 쪽 DM_MS 와 같은 값 (365.25/12 일 = 30.4375일)
DM_MS = 2629800000

STAGES = [
    ('정비구역 지정 → 추진위 승인',
     ['정비계획 수립 및 정비구역 지정', '예정구역지정'], ['추진위원회 구성'], '2007-05-27', '2011-11-03'),
    ('추진위 승인 → 조합설립인가',
     ['추진위원회 구성'], ['조합설립인가'], '2011-11-03', '2018-06-25'),
    ('조합설립인가 → 사업시행인가',
     ['조합설립인가'], ['사업시행계획인가'], '2018-06-25', '2024-07-29'),
    ('사업시행인가 → 관리처분인가',
     ['사업시행계획인가'], ['관리처분계획'], '2024-07-29', None),  # 진행 중(live)
]


def parse(s):
    s = str(s).strip().replace('.', '-').replace('/', '-')
    p = [t for t in s.split('-') if t]
    if len(p) == 1 and len(p[0]) == 8:          # 20261208
        p = [p[0][:4], p[0][4:6], p[0][6:]]
    if len(p) != 3:
        return None
    try:
        return date(int(p[0]), int(p[1]), int(p[2]))
    except ValueError:
        return None


def months(a, b):
    return (b - a).days * 86400000 / DM_MS


def collect(zones, a_labels, b_labels):
    out = []
    for z in zones:
        steps = z.get('steps') or []
        da = [s[1] for s in steps if s[1] and s[0] in a_labels]
        db = [s[1] for s in steps if s[1] and s[0] in b_labels]
        if not da or not db:
            continue
        a = parse(min(da, key=lambda x: parse(x) or date(9999, 1, 1)))
        b = parse(min(db, key=lambda x: parse(x) or date(9999, 1, 1)))
        if not a or not b or b <= a:
            continue
        out.append((months(a, b), z.get('n', ''), a, b))
    return out


def main():
    with open(DATA, encoding='utf-8') as f:
        zones = json.load(f)['zones']

    print('원자료 %d곳 · %s' % (len(zones), DATA))
    rows = []
    for k, al, bl, oa, ob in STAGES:
        vals = collect(zones, al, bl)
        xs = [v[0] for v in vals]
        mean = statistics.mean(xs)
        med = statistics.median(xs)
        q = statistics.quantiles(xs, n=4)
        ours = months(parse(oa), parse(ob)) if ob else None
        rows.append(dict(k=k, n=len(xs), mean=mean, med=med, q1=q[0], q3=q[2], ours=ours))
        print('\n%s' % k)
        print('  표본 %d곳 · 평균 %.1f개월 · 중앙값 %.1f개월 · 사분위 %.1f~%.1f'
              % (len(xs), mean, med, q[0], q[2]))
        print('  최댓값 %.1f개월 · 최솟값 %.1f개월' % (max(xs), min(xs)))
        top = sorted(vals, reverse=True)[:3]
        print('  가장 오래 걸린 곳: ' + ', '.join('%s %.0f개월' % (t[1], t[0]) for t in top))
        if ours:
            print('  우리 구역 %.1f개월 → ×%.1f (평균값 기준) / ×%.1f (중앙값 기준)'
                  % (ours, ours / mean, ours / med))

    print('\n── js/sg5-v237-r3b.js DM_STAGES 에 넣을 값 ──')
    for r in rows:
        live = ', live: 1' if r['ours'] is None else ''
        print("    { k: '%s', a: ..., b: ..., avg: %.1f, n: %d%s }"
              % (r['k'], round(r['mean'], 1), r['n'], live))


if __name__ == '__main__':
    main()
