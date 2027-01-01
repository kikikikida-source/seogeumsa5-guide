#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v563 · 홈 '부산 전체 실거래' · '동별 매매·전세 변동률' 파생 JSON 빌더

만드는 파일 (둘 다 data/apts/*.json — v569(2027-01-01) 국토부 스냅샷 — 에서만 계산 · 임의 수치 없음)
  ① data/busan-dong-rates.json — 부산 법정동 192개의 매매·전세 변동률
  ② data/busan-trades.json     — 부산 16개 구·군 전체의 최신 매매 실거래 (계약일 최신순)

값 원칙
  [동별 변동률] — v562 구·군 변동률과 같은 방식(단지·전용면적 구간별 중위값 등락률의 거래 건수 가중평균)
    · 원천: data/apts/{구}.json 의 매매 실거래 's'·전세 실거래 'j' (계약해제 제외, 전부).
      기간: 직전 6개월 2025-12-18~2026-05-31 / 최근 6개월 2026-06-01~2026-11-30
      (구·군 변동률 busan-region-rates.json 과 같은 경계 — 2026.12 는 부분 집계라 뺀다)
    · 평당가 = 거래금액(만원) ÷ (전용면적 ÷ 3.3058)  [만원/평, 전용면적 기준]
      (전용률 0.73 을 곱해 공급면적 기준으로 바꿔도 등락률은 같다 — 비율이라 상쇄)
    · 묶음 = 단지(apt id) × 전용면적 구간(50/59/74/84/99/100㎡↑ — build_busan_newhigh.py 와 같은 구간).
      묶음마다 직전 기간 3건 이상·최근 기간 3건 이상일 때만 등락률을 낸다(표본 1~2건은 버린다).
      묶음 등락률 = (최근 평당가 중위값 ÷ 직전 평당가 중위값 − 1) × 100
    · 동 등락률 = 그 동에서 조건을 채운 묶음들의 등락률을 최근 기간 거래 건수로 가중평균.
      조건을 채운 묶음이 하나도 없으면 null(화면에서 회색 '표본 부족').
    · 동 매칭: 실거래 스냅샷의 법정동 이름(a['d'])과 data/busan-dong-geo.json 의 법정동(EMD_KOR_NM)을
      1:1 매칭. 기장군은 리 이름이 오므로 소속 읍·면으로 묶는다(RIMAP — 고촌리=철마면 등 14개 리).
      매칭 안 되는 동이 있으면 unmapped 에 남긴다(0건이어야 정상).
    · 구·군 요약(gu)은 같은 폴더 busan-region-rates.json 의 구 값을 그대로 옮긴다(화면 구 선택 시 표시).
  [부산 전체 최신 실거래]
    · 원천: data/apts/*.json 의 매매 's' (계약해제 제외). 계약일 내림차순·금액 내림차순 상위 TOP_N=120건.
      각 행: 구·동·단지명·단지 id·전용면적·층·계약일·금액(만원)·금액 문구.
      (계약일이 가장 최근인 거래가 맨 위 — data/apts 스냅샷 기준일 기준)

자동 갱신
  /workspace/asil-snapshot/update.sh → scripts/build_busan_newhigh.py → 이 스크립트(build_busan_dong.main)가
  매일 아침(05:40 KST) data/apts 스냅샷 기준으로 다시 계산한다. 내용이 같으면 파일을 다시 쓰지 않는다.

실행: python3 scripts/build_busan_dong.py
"""
import collections
import json
import os
import statistics

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DATA = os.path.join(ROOT, 'data')
APTS_DIR = os.path.join(DATA, 'apts')
GEO = os.path.join(DATA, 'busan-dong-geo.json')
OUT_RATES = os.path.join(DATA, 'busan-dong-rates.json')
OUT_TRADES = os.path.join(DATA, 'busan-trades.json')
REGION_RATES = os.path.join(DATA, 'busan-region-rates.json')

GU_ORDER = ['강서구', '금정구', '기장군', '남구', '동구', '동래구', '부산진구', '북구',
            '사상구', '사하구', '서구', '수영구', '연제구', '영도구', '중구', '해운대구']
BANDS = [('50', '50㎡↓', 0, 55), ('59', '59㎡', 55, 66), ('74', '74㎡', 66, 80),
         ('84', '84㎡', 80, 86), ('99', '99㎡', 86, 100), ('100', '100㎡↑', 100, 9999)]
EARLY_TO = '2026-05-31'
LATE_FROM = '2026-06-01'
LATE_TO = '2026-11-30'
MIN_BLOCK = 3          # 묶음(단지×평형대)마다 직전·최근 기간 각 최소 거래 건수
TOP_N = 120            # 부산 전체 실거래 목록에 담는 최신 건수

# 기장군 리 → 소속 읍·면 (실거래 CSV 의 법정동 칸이 리 이름으로 온다)
RIMAP = {
    '교리': '기장읍', '동부리': '기장읍', '서부리': '기장읍', '대라리': '기장읍',
    '청강리': '기장읍', '내리': '기장읍', '신천리': '기장읍', '당사리': '기장읍',
    '석만리': '기장읍', '죽성리': '기장읍', '시랑리': '기장읍', '연화리': '기장읍', '만화리': '기장읍',
    '좌천리': '장안읍', '월내리': '장안읍', '덕선리': '장안읍', '효암리': '장안읍', '명례리': '장안읍',
    '길천리': '장안읍', '오리': '장안읍', '임랑리': '장안읍', '반룡리': '장안읍',
    '방곡리': '정관읍', '매학리': '정관읍', '모전리': '정관읍', '달산리': '정관읍', '용수리': '정관읍',
    '병산리': '정관읍', '예림리': '정관읍', '두명리': '정관읍', '임곡리': '정관읍',
    '삼성리': '일광읍', '이천리': '일광읍', '용천리': '일광읍', '청광리': '일광읍', '원동리': '일광읍',
    '매화리': '일광읍', '문중리': '일광읍', '문동리': '일광읍', '칠암리': '일광읍', '기룡리': '일광읍',
    '고촌리': '철마면', '와여리': '철마면', '백길리': '철마면', '송정리': '철마면', '안평리': '철마면',
    '연구리': '철마면', '구칠리': '철마면', '이곡리': '철마면', '웅천리': '철마면', '장전리': '철마면',
    '임기리': '철마면',
}


def band_of(area):
    for key, label, lo, hi in BANDS:
        if lo <= area < hi:
            return key
    return '100'


def price_text(man):
    """만원 단위 금액 → '9억 1,000만' · '13억 4,000만' · '5,600만' · '10억'"""
    man = int(round(man))
    eok, rest = divmod(man, 10000)
    if eok and rest:
        return '%d억 %s만' % (eok, format(rest, ','))
    if eok:
        return '%d억' % eok
    return '%s만' % format(rest, ',')


def _write_if_changed(path, payload):
    if os.path.exists(path):
        try:
            with open(path, 'r', encoding='utf-8') as f:
                old = json.load(f)
            if old == payload:
                return False
        except Exception:  # noqa: BLE001
            pass
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(payload, f, ensure_ascii=False, separators=(',', ':'))
        f.write('\n')
    os.replace(tmp, path)
    return True


def _pyeong(price_man, area):
    """만원/평 (전용면적 기준)"""
    return price_man / (area / 3.3058)


def load_dongs():
    geo = json.load(open(GEO, encoding='utf-8'))
    dongs = geo['dongs']
    return geo, dongs


def scan_apts(dongs):
    """data/apts 16개 구·군 → 동별 (매매·전세) 묶음 통계와 전체 매매 거래 목록"""
    idx = json.load(open(os.path.join(APTS_DIR, 'index.json'), encoding='utf-8'))
    legal = collections.defaultdict(set)
    for d in dongs:
        legal[d['g']].add(d['n'])
    # (kind, gu, dong) → {(apt_id, band): [(date, pyeong, area)]}
    blocks = collections.defaultdict(lambda: collections.defaultdict(list))
    trades = []
    unmapped = []
    gu_meta = {g['g']: g for g in idx['gu']}
    for gu in GU_ORDER:
        g = gu_meta.get(gu)
        if not g:
            continue
        gj = json.load(open(os.path.join(APTS_DIR, g['c'] + '.json'), encoding='utf-8'))
        for aid, a in (gj.get('apts') or {}).items():
            d = (a.get('d') or '').strip()
            if d not in legal[gu]:
                d2 = RIMAP.get(d) if gu == '기장군' else None
                if d2 and d2 in legal[gu]:
                    d = d2
                else:
                    if d:
                        unmapped.append({'g': gu, 'd': d, 'n': a.get('n', ''), 'why': 'legal_dong_not_found'})
                    continue
            for row in (a.get('s') or []):
                # [계약일, 거래금액(만원), 전용면적(㎡), 층, 직거래]
                dt, p, ar, fl = row[0], row[1], row[2], row[3]
                if not ar:
                    continue
                blocks[('s', gu, d)][(aid, band_of(ar))].append((dt, _pyeong(p, ar)))
                trades.append({
                    'g': gu, 'c': g['c'], 'd': d, 'n': a.get('n', ''), 'id': aid,
                    'a': round(float(ar), 2), 'fl': int(fl) if fl is not None else None,
                    'dt': dt, 'p': int(p), 'pt': price_text(p), 'band': band_of(ar),
                })
            for row in (a.get('j') or []):
                # [계약일, 보증금(만원), 전용면적(㎡), 층, 직거래]
                dt, p, ar = row[0], row[1], row[2]
                if not ar:
                    continue
                blocks[('j', gu, d)][(aid, band_of(ar))].append((dt, _pyeong(p, ar)))
    return blocks, trades, unmapped, idx


def build_dong_rates(dongs, blocks, unmapped, idx):
    meta = (idx.get('meta') or {})
    asof = meta.get('asOf', '2026-12-17')
    win = meta.get('window', '2025-12-18~2026-12-17')
    w_from, w_to = (win.split('~') + [asof])[:2]

    def one(kind, gu, d):
        bl = blocks.get((kind, gu, d)) or {}
        nE = nL = 0
        pairs = []           # (등락률 %, 최근 거래 건수)
        for (aid, band), rows in bl.items():
            e = [v for dt, v in rows if dt <= EARLY_TO]
            l = [v for dt, v in rows if LATE_FROM <= dt <= LATE_TO]
            nE += len(e)
            nL += len(l)
            if len(e) >= MIN_BLOCK and len(l) >= MIN_BLOCK:
                me, ml = statistics.median(e), statistics.median(l)
                if me:
                    pairs.append(((ml / me - 1) * 100, len(l)))
        total = sum(len(r) for r in bl.values())
        if pairs:
            w = sum(wt for _, wt in pairs)
            chg = round(sum(v * wt for v, wt in pairs) / w, 2)
            if chg == 0:
                chg = 0.0
        else:
            chg = None
        return chg, total, nE, nL, len(pairs)

    out = []
    cnt = {'dongs': len(dongs), 'saleDongs': 0, 'jeonseDongs': 0, 'saleNoData': 0, 'jeonseNoData': 0,
           'saleTrades': 0, 'jeonseTrades': 0}
    for d in dongs:
        s, sN, sE, sL, sB = one('s', d['g'], d['n'])
        j, jN, jE, jL, jB = one('j', d['g'], d['n'])
        if s is not None:
            cnt['saleDongs'] += 1
        if j is not None:
            cnt['jeonseDongs'] += 1
        if s is None:
            cnt['saleNoData'] += 1
        if j is None:
            cnt['jeonseNoData'] += 1
        cnt['saleTrades'] += sN
        cnt['jeonseTrades'] += jN
        out.append({
            'cd': d['cd'], 'n': d['n'], 'g': d['g'], 'c': d['c'], 'hjd': d.get('hjd', ''),
            'sale': s, 'jeonse': j,
            'sN': sN, 'jN': jN, 'sE': sE, 'sL': sL, 'jE': jE, 'jL': jL, 'sB': sB, 'jB': jB,
        })

    # 구·군 요약 — busan-region-rates.json 의 구 값(같은 스크립트가 먼저 만든다)
    gu_summary = []
    try:
        rr = json.load(open(REGION_RATES, encoding='utf-8'))
        for x in (rr.get('gu') or []):
            gu_summary.append({'g': x.get('g'), 'c': x.get('c'), 'sale': x.get('sale'), 'jeonse': x.get('jeonse'),
                               'saleN': x.get('saleN'), 'jeonseN': x.get('jeonseN')})
    except Exception:  # noqa: BLE001
        pass

    payload = {
        'v': 1,
        'asOf': asof,
        'window': {'from': w_from, 'to': w_to},
        'early': {'from': '2025-12-18', 'to': EARLY_TO},
        'late': {'from': LATE_FROM, 'to': LATE_TO},
        'rule': {'minBlock': MIN_BLOCK, 'weight': 'late_trades',
                 'bands': [b[1] for b in BANDS]},
        'counts': cnt,
        'unmapped': unmapped,
        'source': ('국토교통부 실거래가 공개시스템 자료제공 CSV(아파트 매매·전월세 중 전세, 계약일 ' + w_from + '~' + w_to + ', '
                   '계약해제 제외) · data/apts 상세 스냅샷(%s)' % asof),
        'saleMethod': ('법정동별 매매 평당가(전용면적 기준, 만원/평 = 거래금액 ÷ 전용면적 × 3.3058) — '
                       '단지×전용면적 구간 묶음마다 직전 6개월(2025.12.18~2026.05.31)·최근 6개월(2026.06.01~11.30) '
                       '각 %d건 이상일 때 두 기간 중위값의 등락률을 내고, 최근 거래 건수로 가중평균.' % MIN_BLOCK),
        'jeonseMethod': ('같은 법정동·같은 단지×전용면적 구간의 전세 평당 보증금(전월세 중 전세만) 중위값을 같은 기간·같은 '
                         '조건(각 %d건 이상)으로 비교해 최근 거래 건수 가중평균.' % MIN_BLOCK),
        'mapping': ('실거래 스냅샷의 법정동 이름과 data/busan-dong-geo.json 법정동(192개)을 1:1 매칭. '
                    '기장군은 리 이름을 소속 읍·면(기장읍·장안읍·정관읍·일광읍·철마면)으로 묶음. '
                    '조건을 채운 묶음이 없는 동은 null(표본 부족).'),
        'gu': gu_summary,
        'dongs': out,
    }
    return payload


def build_trades(trades, idx):
    meta = (idx.get('meta') or {})
    asof = meta.get('asOf', '2026-12-17')
    win = meta.get('window', '2025-12-18~2026-12-17')
    w_from, w_to = (win.split('~') + [asof])[:2]
    trades.sort(key=lambda x: (x['dt'], x['p'], x['n']), reverse=True)
    items = trades[:TOP_N]
    gu_latest = {}
    for t in trades:
        if t['g'] not in gu_latest:
            gu_latest[t['g']] = t['dt']
    payload = {
        'v': 1,
        'asOf': asof,
        'window': {'from': w_from, 'to': w_to},
        'source': ('국토교통부 실거래가 공개시스템 자료제공 CSV(아파트 매매, 계약일 ' + w_from + '~' + w_to + ', '
                   '계약해제 제외) · data/apts 상세 스냅샷(%s)' % asof),
        'note': ('부산광역시 16개 구·군 전체의 아파트 매매 실거래를 계약일 최신순(같은 날은 금액 큰 순)으로 담은 최신 %d건. '
                 '실거래 스냅샷 계약일 범위 %s~%s.' % (TOP_N, w_from, w_to)),
        'total': len(trades),
        'shown': len(items),
        'latestDate': items[0]['dt'] if items else None,
        'guLatest': gu_latest,
        'items': items,
    }
    return payload


def main():
    geo, dongs = load_dongs()
    blocks, trades, unmapped, idx = scan_apts(dongs)
    rt = build_dong_rates(dongs, blocks, unmapped, idx)
    tr = build_trades(trades, idx)
    c1 = _write_if_changed(OUT_RATES, rt)
    c2 = _write_if_changed(OUT_TRADES, tr)
    cnt = rt['counts']
    print('busan-dong-rates.json: 법정동 %d개 · 매매 %d개(표본부족 %d) · 전세 %d개(표본부족 %d) · unmapped %d · %s'
          % (cnt['dongs'], cnt['saleDongs'], cnt['saleNoData'], cnt['jeonseDongs'], cnt['jeonseNoData'],
             len(unmapped), '갱신' if c1 else '변동 없음'))
    print('busan-trades.json: 부산 전체 최신 매매 %d건(전체 %d건 · 최신 계약일 %s) · %s'
          % (tr['shown'], tr['total'], tr['latestDate'], '갱신' if c2 else '변동 없음'))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
