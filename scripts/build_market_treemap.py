#!/usr/bin/env python3
"""국토교통부 실거래 자료제공 CSV → `data/busan-marketdata.json` 의 `busan.treemap` (부산 전체 대표 단지 히트맵)

`시세 › 분양·빅데이터 › 1 부동산 시황` 히트맵이 읽는 값이다.
(2026-12-18 부산 전체 28개 → 100개로 넓히며 이 스크립트를 만들었다.)

■ 자료
  `work-hist/{YYYY}.csv` — 국토교통부 실거래가 공개시스템(https://rt.molit.go.kr/pt/xls/xls.do)
  아파트 · 매매 · 지번주소 · 부산광역시 · 시군구 전체 · 계약일자 1년 단위. 받는 절차는
  `scripts/build_market_history.py` 머리말과 같다(이 서버에서는 rt.molit 접속이 막혀 있다).

■ 실행
  python3 scripts/build_market_treemap.py work-hist          # 검증만 (파일 안 씀)
  python3 scripts/build_market_treemap.py work-hist --write  # busan.treemap 갱신

■ 집계 규칙 (기존 28개 값과 같은 기준 — 2026-12-18 기존 28개 전부 대조해 일치 확인)
  · 계약해제(해제사유발생일이 '-' 가 아닌 건) 제외
  · 단지 = 구·군 + 법정동 + 단지명 (같은 이름이 다른 동에 있으면 다른 단지)
  · 평당가 = 공급면적 환산 기준(전용률 73%) — 전용면적 전체 거래의
              `거래금액 ÷ (전용면적 ÷ 0.73 ÷ 3.3058)` 중위값 (v460)
  · 직전 6개월 = 2025-12-18 ~ 2026-05-31, 최근 6개월 = 2026-06-01 ~ 2026-11-30
  · 등락률 = (최근 중위값 ÷ 직전 중위값 − 1) × 100, 소수 1자리 (반올림 전 값으로 계산)
  · n(블록 크기) = 최근 12개월(2025-12-18 ~ 2026-12-17) 전체 면적 거래 건수
  · 표본이 얇으면 중위값이 흔들리므로 두 구간 모두 10건 이상인 단지만 후보로 둔다

■ 선정
  세 권역(해운대·수영·남구·기장 / 동래·연제·금정·부산진 / 북·사하·사상·강서·원도심)에서
  거래 건수 상위를 34 · 33 · 33개씩 고른다(권역 균형). 이름이 겹치는 단지는 뒤 순번으로 밀어
  한 목록 안에서 단지명이 유일하도록 한다(블록 클릭이 이름으로 단지를 찾기 때문).
  · v456 — 동구는 거래 건수가 적어 권역 상위 33개에 1곳(두산위브더제니스하버시티)만 들었다.
    위 조건(두 구간 모두 10건 이상)을 갖춘 동구 단지를 빠짐없이 더해 부산 전체 목록에 포함한다
    (동구 6곳, 전체 105개).
"""
import collections
import csv
import json
import statistics
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'data' / 'busan-marketdata.json'

G1 = {'해운대구', '수영구', '남구', '기장군'}
G2 = {'동래구', '연제구', '금정구', '부산진구'}
GROUPS = ['해운대·수영·남구·기장', '동래·연제·금정·부산진', '북·사하·사상·강서·원도심']
TARGET = {GROUPS[0]: 34, GROUPS[1]: 33, GROUPS[2]: 33}
MIN_N = 10          # 구간별 최소 거래 건수
SUPPLY_EFF = 0.73   # v460 — 공급면적 환산 전용률(단일 상수). 공급면적(평) = 전용면적(㎡) ÷ 0.73 ÷ 3.3058
PYEONG_NOTE = '평당가는 공급면적 환산 기준(전용률 73% 적용: 공급면적 = 전용면적 ÷ 0.73)의 3.3㎡당 가격'
EXTRA_GU = {'동구'}   # v456 — 권역 상위에 밀려 빠진 구·군도 두 구간 10건 이상 단지는 모두 더한다


def group_of(gu):
    if gu in G1:
        return GROUPS[0]
    if gu in G2:
        return GROUPS[1]
    return GROUPS[2]


def decode(path):
    raw = open(path, 'rb').read()
    for enc in ('cp949', 'utf-8-sig', 'utf-8'):
        try:
            return raw.decode(enc)
        except UnicodeDecodeError:
            continue
    raise SystemExit('인코딩을 알 수 없습니다: ' + str(path))


def rows_of(path):
    rows = list(csv.reader(decode(path).splitlines()))
    hi = None
    for i, r in enumerate(rows[:30]):
        if r and r[0].strip().lstrip('\ufeff') == 'NO':
            hi = i
            break
    if hi is None:
        raise SystemExit('NO 헤더를 찾지 못했습니다: ' + str(path))
    H = [c.strip() for c in rows[hi]]
    ix = {n: i for i, n in enumerate(H)}
    for r in rows[hi + 1:]:
        if len(r) < len(H) or not r[0].strip():
            continue
        ym = r[ix['계약년월']].strip()
        if len(ym) != 6 or not ym.isdigit():
            continue
        if r[ix['해제사유발생일']].strip() not in ('', '-'):
            continue
        toks = r[ix['시군구']].split()
        if len(toks) < 3:
            continue
        try:
            area = float(r[ix['전용면적(㎡)']])
            amt = int(r[ix['거래금액(만원)']].replace(',', ''))
        except ValueError:
            continue
        name = r[ix['단지명']].strip()
        if not name or area <= 0:
            continue
        yield toks[1], toks[-1], name, area, amt, ym, r[ix['계약일']].strip()


def collect(src):
    cells = collections.defaultdict(lambda: {'pre': [], 'late': [], 'n': 0, 'all': 0})
    for path in sorted(Path(src).glob('*.csv')):
        for gu, dong, name, area, amt, ym, day in rows_of(path):
            c = cells[(gu, dong, name)]
            c['all'] += 1
            if ym == '202512' and int(day or 0) < 18:
                continue                                   # 12월 1~17일은 창 밖
            p = amt / (area / SUPPLY_EFF / 3.3058)
            if '202512' <= ym <= '202605':
                c['pre'].append(p)
                c['n'] += 1
            elif '202606' <= ym <= '202611':
                c['late'].append(p)
                c['n'] += 1
            elif ym == '202612':
                c['n'] += 1
    out = []
    for (gu, dong, name), c in cells.items():
        if len(c['pre']) < MIN_N or len(c['late']) < MIN_N:
            continue
        pre = statistics.median(c['pre'])
        late = statistics.median(c['late'])
        chg = round((late / pre - 1) * 100, 1)
        if chg == 0:
            chg = 0.0                                      # -0.0 방지
        out.append({
            'name': name, 'dong': dong, 'gu': gu, 'grp': group_of(gu),
            'chg': chg, 'n': c['n'],
            'pyeong': float(round(late)), 'pre': float(round(pre)), 'late': float(round(late)),
            'nPre': len(c['pre']), 'nLate': len(c['late']),
        })
    return out


def pick(items):
    chosen, used = [], set()
    for g in GROUPS:
        sub = [x for x in items if x['grp'] == g]
        sub.sort(key=lambda x: (-x['n'], -x['all'] if 'all' in x else 0, x['name']))
        picked = 0
        for x in sub:
            if picked >= TARGET[g]:
                break
            if x['name'] in used:                          # 이름이 겹치면 다음 순번으로
                continue
            used.add(x['name'])
            chosen.append(x)
            picked += 1
        print(f'  {g}: {picked}개 (후보 {len(sub)}개)')
    # v456 — 권역 상위에 들지 못한 동구 단지(두 구간 10건 이상)를 빠짐없이 더한다
    extra = [x for x in items if x['gu'] in EXTRA_GU and x['name'] not in used]
    extra.sort(key=lambda x: (-x['n'], x['name']))
    for x in extra:
        used.add(x['name'])
        chosen.append(x)
    print('  추가 ' + ' / '.join(f'{gu} {sum(1 for x in extra if x["gu"] == gu)}개' for gu in sorted(EXTRA_GU)))
    return chosen


def main():
    src = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('-') else 'work-hist'
    write = '--write' in sys.argv
    items = collect(src)
    print(f'두 구간 모두 {MIN_N}건 이상인 단지 {len(items)}곳')
    chosen = pick(items)

    data = json.loads(DATA.read_text(encoding='utf-8'))
    old = {x['name']: x for x in data['busan']['treemap']}
    bad = 0
    for name, o in old.items():
        c = next((x for x in items if x['name'] == name and x['dong'] == o['dong']), None)
        if not c:
            print(f'  ! 기존 단지 재현 실패: {name}')
            bad += 1
            continue
        # v460 — 평당가 기준이 공급면적 환산으로 바뀌어 pre/late 는 새 기준으로 다시 쓰고,
        # 거래 건수·등락률이 그대로 재현되는지로 대조한다.
        if (c['chg'], c['nPre'], c['nLate'], c['n']) != (o['chg'], o['nPre'], o['nLate'], o['n']):
            print(f'  ! 값 불일치: {name} 기존 {(o["chg"], o["nPre"], o["nLate"], o["n"])} '
                  f'계산 {(c["chg"], c["nPre"], c["nLate"], c["n"])}')
            bad += 1
    print(f'기존 {len(old)}개 대조 — 불일치 {bad}건')

    chosen.sort(key=lambda x: (GROUPS.index(x['grp']), -x['n'], x['name']))
    print(f'선정 {len(chosen)}개 · 권역별 ' + ' / '.join(
        f'{g} {sum(1 for x in chosen if x["grp"] == g)}' for g in GROUPS))
    for g in GROUPS:
        sub = [x for x in chosen if x['grp'] == g]
        print(f'  {g} 최근 6개월 거래 {sum(x["nLate"] for x in sub):,}건 · '
              f'등락 평균 {sum(x["chg"] for x in sub) / len(sub):+.2f}%')
    if not write:
        print('검증만 했습니다. 파일을 쓰려면 --write')
        return
    data['busan']['treemap'] = chosen
    data['meta']['treemap'] = {
        'count': len(chosen),
        'basis': f'부산 16개 구·군 거래 건수 상위 · 두 구간 각 {MIN_N}건 이상 · 세 권역 34/33/33 + 동구 대표 {len(chosen) - sum(TARGET.values())}개(총 {len(chosen)})',
        'window': '2025-12-18~2026-11-30 (직전 2025-12-18~2026-05-31 / 최근 2026-06-01~2026-11-30)',
        'pyeong': PYEONG_NOTE,
    }
    note = data['meta'].get('note', '')
    if ' 공급면적 환산' not in note:
        data['meta']['note'] = note.rstrip('. ') + '. ' + PYEONG_NOTE + '.'
    DATA.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'{DATA} · busan.treemap {len(chosen)}개로 갱신')


if __name__ == '__main__':
    main()
