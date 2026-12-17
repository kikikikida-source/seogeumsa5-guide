#!/usr/bin/env python3
"""국토교통부 실거래 자료제공 CSV → data/busan-marketdata-history.json

`시세 › 분양·빅데이터 › 2 실거래가 추이 & 거래량` 의 `1년·3년·5년·전체` 탭이 읽는 파일이다.
(2026-12-17 첫 생성: 2006~2026년 21개 연도분. 아래 절차로 다시 만들 수 있다.)

■ 자료 받기 (브라우저가 필요하다)
  1) https://rt.molit.go.kr/pt/xls/xls.do 접속 → 아파트 · 매매 · 지번주소
  2) 시도 `부산광역시`, 시군구 `전체`, 계약일자 `YYYY-01-01 ~ YYYY-12-31` (시도별 최대 1년)
  3) `CSV 다운` → 2006년부터 올해까지 한 해씩 받아 `work-hist/{YYYY}.csv` 로 둔다.
  · 이 서버(리눅스 샌드박스)와 Vercel 함수에서는 rt.molit.go.kr 접속이 막힌다(connect timeout).
    원격 브라우저(한국 회선)에서만 받아진다. 공공데이터포털 OpenAPI 는 인증키가 필요하다.
  · 2026년은 12월 17일까지만 계약분이 있어 2026.12 는 파일에서 뺀다(부분 월).

■ 실행
  python3 scripts/build_market_history.py work-hist
  → data/busan-marketdata-history.json (월별 n·p 배열, 부산 전체 + 16개 구·군)

■ 집계 규칙 (기존 busan-marketdata.json 의 1년 값과 같은 기준)
  · 계약해제(해제사유발생일이 '-' 가 아닌 건) 제외
  · 매매 중위가 p = 그 달 전용 80~86㎡ 거래금액의 중위값(만원), 5건 미만이면 null
  · 거래 건수 n = 그 달 전용면적 전체 거래 건수
"""
import csv
import glob
import json
import os
import statistics
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MONTHS = [f'{y}{m:02d}' for y in range(2006, 2027) for m in range(1, 13)]
MONTHS = [m for m in MONTHS if '200601' <= m <= '202611']


def parse(path):
    raw = open(path, 'rb').read()
    text = None
    for enc in ('cp949', 'utf-8-sig', 'utf-8'):
        try:
            text = raw.decode(enc)
            break
        except UnicodeDecodeError:
            continue
    rows = list(csv.reader(text.splitlines()))
    hi = None
    for i, r in enumerate(rows[:30]):
        if r and r[0].strip().lstrip('\ufeff') == 'NO':
            hi = i
            break
    if hi is None:
        raise SystemExit('NO 헤더를 찾지 못했습니다: ' + path)
    H = [c.strip() for c in rows[hi]]
    ix = {n: i for i, n in enumerate(H)}
    i_sgg, i_ym = ix['시군구'], ix['계약년월']
    i_area = ix['전용면적(㎡)']
    i_amt, i_can = ix['거래금액(만원)'], ix['해제사유발생일']
    per, city = {}, {}
    for r in rows[hi + 1:]:
        if len(r) < len(H) or not r[0].strip():
            continue
        ym = r[i_ym].strip()
        if len(ym) != 6 or not ym.isdigit():
            continue
        if r[i_can].strip() not in ('', '-'):
            continue
        toks = r[i_sgg].split()
        gu = toks[1] if len(toks) > 1 else toks[0]
        try:
            area, amt = float(r[i_area]), int(r[i_amt].replace(',', ''))
        except ValueError:
            continue
        cg = per.setdefault(gu, {}).setdefault(ym, {'n': 0, 'v': []})
        cc = city.setdefault(ym, {'n': 0, 'v': []})
        cg['n'] += 1
        cc['n'] += 1
        if 80 <= area <= 86:
            cg['v'].append(amt)
            cc['v'].append(amt)
    med = lambda v: round(statistics.median(v)) if len(v) >= 5 else None
    return ({g: {ym: [c['n'], len(c['v']), med(c['v'])] for ym, c in m.items()} for g, m in per.items()},
            {ym: [c['n'], len(c['v']), med(c['v'])] for ym, c in city.items()})


def main():
    src = Path(sys.argv[1] if len(sys.argv) > 1 else 'work-hist')
    files = sorted(src.glob('*.csv'))
    if not files:
        raise SystemExit(f'{src} 에 연도별 CSV 가 없습니다.')
    sgg_all, city_all = {}, {}
    for f in files:
        sgg, city = parse(f)
        city_all.update(city)
        for g, m in sgg.items():
            sgg_all.setdefault(g, {}).update(m)
    regions = sorted(sgg_all)
    out = {
        'meta': {
            'asOf': '2026-12-17',
            'from': MONTHS[0],
            'to': MONTHS[-1],
            'source': '국토교통부 실거래가 공개시스템 자료제공 CSV(아파트 매매, 부산광역시, 계약일 기준, '
                      '2006-01-01~2026-12-17, 2026-12-17 내려받음)',
            'note': '전용 80~86㎡ 매매 중위가(그 달 5건 이상일 때만), 계약해제 제외, '
                    '2026.12는 17일까지 계약분이라 뺐습니다.'
        },
        'months': MONTHS,
        'busan': {'n': [], 'p': []},
        'regions': {g: {'n': [], 'p': []} for g in regions}
    }
    for m in MONTHS:
        v = city_all.get(m)
        out['busan']['n'].append(v[0] if v else 0)
        out['busan']['p'].append(v[2] if v else None)
        for g in regions:
            gv = sgg_all[g].get(m)
            out['regions'][g]['n'].append(gv[0] if gv else 0)
            out['regions'][g]['p'].append(gv[2] if gv else None)
    dst = ROOT / 'data' / 'busan-marketdata-history.json'
    dst.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'{dst} · {len(MONTHS)}개월 · {len(regions)}개 구·군 · 부산 첫 {out["busan"]["p"][0]} → 끝 {out["busan"]["p"][-1]}')


if __name__ == '__main__':
    main()
