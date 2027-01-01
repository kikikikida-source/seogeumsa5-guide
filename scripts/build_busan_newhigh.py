#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v562 · 홈 '부산 구·군 대표 아파트 신고가' · '구·군 매매·전세 변동률' 파생 JSON 빌더

왜 필요한가
  홈에 붙이는 두 카드(신고가 스파크라인 · 16개 구·군 카토그램)는 국토교통부 실거래 상세
  스냅샷(data/apts/*.json — v569(2027-01-01) 국토부 CSV 로 재생성 · data/busan-marketdata.json — 2026-12-17 내려받음)을 매번
  3.9MB씩 브라우저로 받아 계산할 수 없다. 그래서 이 스크립트가 미리 계산해 작은 JSON 두 개로
  담아 두고, 홈 스크립트(js/sg5-v562-home.js)는 그 JSON 만 읽어 그린다.
  · data/busan-newhigh.json        — 구·군별 대표 신고가 1곳 + 최근 1년 실거래 흐름(스파크라인)
  · (v566) data/busan-newhigh-daily.json — 부산 전체 최신 신고가 전부(계약일 최신순), 홈 시세·실거래 '신고가' 탭
  · data/busan-region-rates.json   — 16개 구·군 매매·전세 변동률(구·군 요약)
  · (v563) 이 스크립트가 끝나면 scripts/build_busan_dong.py 도 이어서 실행한다 —
    data/busan-dong-rates.json(법정동 192개 변동률) · data/busan-trades.json(부산 전체 최신 실거래)

값 원칙 (임의·추정 수치 없음)
  신고가
    · 원천: data/apts/{구}.json 의 매매 실거래 's' — 국토교통부 실거래가 공개시스템 자료제공
      CSV, 계약일 2025-12-18~2026-12-17(asOf), 계약해제 제외, 전부 담김(컷 없음).
    · 단지 × 전용면적 구간(50/59/74/84/99/100㎡↑)마다, 12개월 안에 거래가 3건 이상 있는
      구간만 본다. 그 구간의 '가장 최근 계약'이 그 전까지의 최고가(직전 최고)보다 비싸면
      '신고가 갱신'으로 본다(같은 값이면 제외 — 새 최고가 아님).
    · 그 가운데 계약일이 최근 30일(asOf-29일 ~ asOf) 안인 것만 '최근 신고가'로 노출한다.
    · 구·군 대표 1곳 = 그 구의 최근 신고가 거래 가운데 거래금액이 가장 큰 단지
      (같은 금액이면 그 구간 12개월 거래 건수가 많은 쪽).
  변동률
    · 매매: data/busan-marketdata.json 의 regions[구].treemap — 대표 단지(구·군 거래 상위
      12~18곳)의 평당가(전용면적 기준, 만원/평 = 거래금액 ÷ 전용면적 × 3.3058) 중위값이
      직전 6개월(2025-12-18~2026-05-31) → 최근 6개월(2026-06-01~11-30) 에 얼마나 변했는지.
      구 값 = 단지별 등락률의 거래 건수 가중평균. 앱 '지역분석'의 대표 단지 등락률과 같은 값.
    · 전세: 위와 '같은 대표 단지'의 전세 평당 보증금 중위값(전월세 중 전세만)을 같은 기간으로
      비교 — 전세 거래 건수 가중평균. 전세 표본이 모자란 구(중구)는 null(데이터 없음).

자동 갱신
  /workspace/asil-snapshot/update.sh (매일 05:40 KST 아실 스냅샷 갱신) 이 update_asil_ranking.py
  뒤에 이 스크립트를 다시 실행하고, 바뀐 내용이 있으면 data/asil/*.json 과 함께 커밋한다.
  국토부 상세 스냅샷(data/apts·busan-marketdata)이 새 날짜로 갱신되면 다음 아침 자동 반영된다.
  내용이 그대로면 한 글자도 다시 쓰지 않는다(fetchedAt 같은 시각 값 없음).

실행: python3 scripts/build_busan_newhigh.py
"""
import collections
import json
import os
import statistics
from datetime import date, timedelta

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DATA = os.path.join(ROOT, 'data')
APTS_DIR = os.path.join(DATA, 'apts')
OUT_HIGH = os.path.join(DATA, 'busan-newhigh.json')
OUT_RATES = os.path.join(DATA, 'busan-region-rates.json')
OUT_DAILY = os.path.join(DATA, 'busan-newhigh-daily.json')

GU_ORDER = ['강서구', '금정구', '기장군', '남구', '동구', '동래구', '부산진구', '북구',
            '사상구', '사하구', '서구', '수영구', '연제구', '영도구', '중구', '해운대구']

# build_apts_v460.py 와 같은 전용면적 구간
BANDS = [('50', '50㎡↓', 0, 55), ('59', '59㎡', 55, 66), ('74', '74㎡', 66, 80),
         ('84', '84㎡', 80, 86), ('99', '99㎡', 86, 100), ('100', '100㎡↑', 100, 9999)]

RECENT_DAYS = 30          # 신고가 노출 기간 (asOf 포함 최근 30일)
MIN_SALES = 3             # 신고가 판정 최소 표본 (단지·구간 12개월 거래 건수)
MIN_BAND_SALES = 2        # 전세 등락 계산 최소 표본 (직전·최근 기간 각각)
EARLY_TO = '2026-05-31'   # 직전 6개월 끝
LATE_FROM = '2026-06-01'  # 최근 6개월 시작
LATE_TO = '2026-11-30'    # 최근 6개월 끝 (2026.12 는 부분 집계라 뺀다 — marketdata 와 같은 경계)


def band_of(area):
    for key, label, lo, hi in BANDS:
        if lo <= area < hi:
            return key, label
    return '100', '100㎡↑'


def price_text(man):
    """만원 단위 금액 → '9억 1,000만' · '13억 4,000만' · '5,600만' · '10억'"""
    man = int(round(man))
    eok, rest = divmod(man, 10000)
    if eok and rest:
        return '%d억 %s만' % (eok, format(rest, ','))
    if eok:
        return '%d억' % eok
    return '%s만' % format(rest, ',')


def norm_name(n):
    return str(n or '').replace(' ', '')


def _write_if_changed(path, payload):
    """내용이 같으면 파일을 그대로 둔다 — 불필요한 커밋 방지 (update_asil_ranking.py 와 같은 규칙)"""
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


# ───────────────────────── ① 대표 아파트 신고가 ─────────────────────────

def _events_of_gu(g, asof, recent_from):
    """그 구·군의 '최근 RECENT_DAYS일 신고가 갱신' 실거래 전부(단지·전용면적 구간별 1건).
       단지·구간마다 12개월 거래가 MIN_SALES건 이상일 때, 가장 최근 거래가 직전 최고가를
       넘어섰고(같은 값 제외) 계약일이 recent_from~asof 안인 경우만."""
    gj = json.load(open(os.path.join(APTS_DIR, g['c'] + '.json'), encoding='utf-8'))
    events = []
    for aid, a in (gj.get('apts') or {}).items():
        by_band = collections.defaultdict(list)
        for row in (a.get('s') or []):
            # row = [계약일, 거래금액(만원), 전용면적(㎡), 층, ...]
            d, p, ar = row[0], row[1], row[2]
            by_band[band_of(ar)[0]].append((d, p, ar))
        for bkey, rows in by_band.items():
            if len(rows) < MIN_SALES:
                continue
            rows.sort(key=lambda r: (r[0], r[1]))
            last = rows[-1]
            ld = date.fromisoformat(last[0])
            if ld < recent_from or ld > asof:
                continue
            prev = rows[:-1]
            prev_max = max(r[1] for r in prev)
            if last[1] <= prev_max:      # 새 최고가가 아니면(같은 값 포함) 제외
                continue
            prev_date = max(r[0] for r in prev if r[1] == prev_max)
            _, blabel = band_of(last[2])
            events.append({
                'name': a.get('n', ''),
                'dong': a.get('d', ''),
                'id': aid,
                'band': band_of(last[2])[0],
                'bandLabel': blabel,
                'area': round(float(last[2]), 2),
                'pyeong': round(float(last[2]) / 3.3058, 1),
                'date': last[0],
                'price': int(last[1]),
                'priceText': price_text(last[1]),
                'prev': int(prev_max),
                'prevText': price_text(prev_max),
                'prevDate': prev_date,
                'diff': int(last[1] - prev_max),
                'diffText': price_text(last[1] - prev_max),
                'chgPct': round((last[1] / prev_max - 1) * 100, 1),
                'n': len(rows),
                # 최근 1년 이 단지·평형 구간 실거래 전부(계약일 순) — 스파크라인 그대로 그림
                'series': [[r[0], int(r[1])] for r in rows],
            })
    return events


def build_newhigh():
    idx = json.load(open(os.path.join(APTS_DIR, 'index.json'), encoding='utf-8'))
    meta = idx.get('meta') or {}
    asof = date.fromisoformat(meta.get('asOf', '2026-12-17'))
    recent_from = asof - timedelta(days=RECENT_DAYS - 1)
    gu_by_name = {g['g']: g for g in idx['gu']}

    out_gu = []
    for gu in GU_ORDER:
        g = gu_by_name.get(gu)
        if not g:
            continue
        events = _events_of_gu(g, asof, recent_from)
        events.sort(key=lambda e: (-e['price'], -e['n'], e['name']))
        top = events[0] if events else None
        out_gu.append({
            'g': gu,
            'c': g['c'],
            'top': top,
            'events': len(events),
        })

    payload = {
        'v': 1,
        'asOf': asof.isoformat(),
        'window': {'from': meta.get('window', '2025-12-18~2026-12-17').split('~')[0],
                   'to': meta.get('window', '2025-12-18~2026-12-17').split('~')[-1]},
        'recent': {'days': RECENT_DAYS, 'from': recent_from.isoformat(), 'to': asof.isoformat()},
        'source': '국토교통부 실거래가 공개시스템 자료제공 CSV(아파트 매매, 계약일 ' + meta.get('window', '2025-12-18~2026-12-17').replace('~', '~') + ', 계약해제 제외)',
        'method': ('단지·전용면적 구간별 12개월 실거래가 %d건 이상일 때, 가장 최근 거래가 직전 최고가를 넘어선(신고가 갱신) '
                   '경우만. 그중 계약일이 최근 %d일(%s~%s) 안인 거래를 담았습니다. 구·군 대표 1곳은 그 구의 신고가 거래 가운데 '
                   '금액이 가장 큰 단지입니다.' % (MIN_SALES, RECENT_DAYS, _dot(recent_from), _dot(asof))),
        'gu': out_gu,
    }
    return payload


def _dot(d):
    return '%d.%d.%d' % (d.year, d.month, d.day)


def build_daily():
    """v566 · 홈 「시세·실거래 › 신고가」 탭 — 부산 전체 최신 신고가 리스트업(계약일 최신순).
       구·군 대표 1곳씩만 담던 busan-newhigh.json 과 달리, 최근 RECENT_DAYS일 안에 실제로
       직전 최고가를 넘어선 모든 단지·평형 구간 거래를 빠짐없이 담는다(컷 없음).
       정렬: 계약일 최신순 → 같은 날은 상승률 큰 순 → 금액 큰 순 → 단지명 순."""
    idx = json.load(open(os.path.join(APTS_DIR, 'index.json'), encoding='utf-8'))
    meta = idx.get('meta') or {}
    asof = date.fromisoformat(meta.get('asOf', '2026-12-17'))
    recent_from = asof - timedelta(days=RECENT_DAYS - 1)
    gu_by_name = {g['g']: g for g in idx['gu']}

    items = []
    for gu in GU_ORDER:
        g = gu_by_name.get(gu)
        if not g:
            continue
        for e in _events_of_gu(g, asof, recent_from):
            e['g'] = gu
            e['c'] = g['c']
            items.append(e)
    items.sort(key=lambda e: (-int(e['date'].replace('-', '')), -e['chgPct'], -e['price'], e['name']))

    win = meta.get('window', '2025-12-18~2026-12-17')
    payload = {
        'v': 1,
        'asOf': asof.isoformat(),
        'window': {'from': win.split('~')[0], 'to': win.split('~')[-1]},
        'recent': {'days': RECENT_DAYS, 'from': recent_from.isoformat(), 'to': asof.isoformat()},
        'latestDate': items[0]['date'] if items else None,
        'total': len(items),
        'source': '국토교통부 실거래가 공개시스템 자료제공 CSV(아파트 매매, 계약일 ' + win + ', 계약해제 제외)',
        'method': ('단지·전용면적 구간별 12개월 실거래가 %d건 이상일 때, 가장 최근 거래가 그 전까지의 최고가(직전 최고)를 넘어선 '
                   '"신고가 갱신" 경우만(같은 값 제외). 그중 계약일이 최근 %d일(%s~%s) 안인 거래를 계약일 최신순(같은 날은 상승률 큰 순 → 금액 큰 순)으로 '
                   '빠짐없이 담았습니다. 오른쪽 그래프는 그 단지·평형 구간의 최근 1년 실거래 가격 흐름이고 오른쪽 끝 점이 신고가입니다.'
                   % (MIN_SALES, RECENT_DAYS, _dot(recent_from), _dot(asof))),
        'asilNote': ('data/asil(아실 공개 순위 스냅샷, 매일 05:40 갱신)은 연간 최고가 순위(거래 월 단위)만 있고 단지별 직전 최고가·갱신 여부나 '
                     '일자별 가격 변동값(delta)이 없어 신고가 판정에 쓸 수 없습니다. 그래서 신고가는 국토교통부 실거래 상세 스냅샷(data/apts)을 '
                     '기준으로 계산하며, 이 스냅샷이 새 날짜로 갱신되면 update.sh 가 이 파일을 다시 만듭니다.'),
        'items': items,
    }
    return payload


# ───────────────────────── ② 구·군 매매·전세 변동률 ─────────────────────────

def _weighted(pairs):
    """[(값, 가중치)] → 가중평균 (없으면 None)"""
    s = sum(v * w for v, w in pairs)
    w = sum(w for _, w in pairs)
    return round(s / w, 2) if w else None


def _mon(a):
    """㎡당 보증금 → 평당 보증금(만원/평, 전용면적 기준) — marketdata 의 평당가와 같은 식"""
    return a[1] / (a[2] / 3.3058)


def build_rates():
    md = json.load(open(os.path.join(DATA, 'busan-marketdata.json'), encoding='utf-8'))
    idx = json.load(open(os.path.join(APTS_DIR, 'index.json'), encoding='utf-8'))
    asof = (md.get('meta') or {}).get('asOf', '2026-12-17')
    gu_by_name = {g['g']: g for g in idx['gu']}

    out_gu = []
    for gu in GU_ORDER:
        reg = (md.get('regions') or {}).get(gu)
        g = gu_by_name.get(gu)
        if reg is None or g is None:
            continue
        gj = json.load(open(os.path.join(APTS_DIR, g['c'] + '.json'), encoding='utf-8'))
        apts = gj.get('apts') or {}
        by_key = {}
        for a in apts.values():
            by_key[(norm_name(a.get('n')), a.get('d'))] = a
        by_name = collections.defaultdict(list)
        for a in apts.values():
            by_name[norm_name(a.get('n'))].append(a)

        tl = reg.get('treemap') or []
        # 매매 — 대표 단지 등락률(직전 6개월 → 최근 6개월, 평당가 중위값)의 거래 건수 가중평균.
        #        앱 '지역분석'(v428)의 avgChg 와 같은 식·같은 값.
        sale_pairs = [(d['chg'], d['n']) for d in tl if d.get('chg') is not None and d.get('n')]
        sale = _weighted(sale_pairs)

        # 전세 — 같은 대표 단지의 전세 평당 보증금 중위값을 같은 기간으로 비교.
        je_pairs = []
        for d in tl:
            a = by_key.get((norm_name(d.get('name')), d.get('dong')))
            if a is None:
                cand = by_name.get(norm_name(d.get('name'))) or []
                a = cand[0] if len(cand) == 1 else None
            if a is None:
                continue
            early = [_mon(r) for r in (a.get('j') or []) if r[0] <= EARLY_TO]
            late = [_mon(r) for r in (a.get('j') or []) if LATE_FROM <= r[0] <= LATE_TO]
            if len(early) < MIN_BAND_SALES or len(late) < MIN_BAND_SALES:
                continue
            e, l = statistics.median(early), statistics.median(late)
            if not e:
                continue
            je_pairs.append(((l / e - 1) * 100, len(late)))
        jeonse = _weighted(je_pairs)

        out_gu.append({
            'g': gu,
            'c': g['c'],
            'sale': sale,
            'jeonse': jeonse,
            'saleN': sum(d['n'] for d in tl if d.get('n')),
            'saleApts': len(sale_pairs),
            'jeonseN': sum(w for _, w in je_pairs),
            'jeonseApts': len(je_pairs),
        })

    payload = {
        'v': 1,
        'asOf': asof,
        'early': {'from': '2025-12-18', 'to': '2026-05-31'},
        'late': {'from': LATE_FROM, 'to': LATE_TO},
        'source': ('국토교통부 실거래가 공개시스템 자료제공 CSV(아파트 매매·전월세 중 전세, 계약일 2025-12-18~2026-12-17, '
                   '계약해제 제외) · 2026-12-17 내려받음'),
        'saleMethod': ('구·군 대표 단지(거래 상위 12~18곳)의 평당가(전용면적 기준, 만원/평) 중위값이 직전 6개월'
                       '(2025.12.18~2026.05.31) 대비 최근 6개월(2026.06.01~11.30) 에 얼마나 변했는지 — 거래 건수 가중평균'),
        'jeonseMethod': ('같은 대표 단지의 전세 평당 보증금(전월세 중 전세만) 중위값을 같은 기간으로 비교 — 전세 거래 건수 가중평균. '
                         '전세 표본이 모자란 구는 값이 없습니다(null).'),
        'gu': out_gu,
    }
    return payload


def main():
    nh = build_newhigh()
    rt = build_rates()
    dy = build_daily()
    ch1 = _write_if_changed(OUT_HIGH, nh)
    ch2 = _write_if_changed(OUT_RATES, rt)
    ch3 = _write_if_changed(OUT_DAILY, dy)
    n = sum(1 for x in nh['gu'] if x['top'])
    print('busan-newhigh.json: %d개 구 대표 신고가 · 최근 %d일(%s~%s) · %s'
          % (n, RECENT_DAYS, nh['recent']['from'], nh['recent']['to'], '갱신' if ch1 else '변동 없음'))
    print('busan-region-rates.json: %d개 구 매매·전세 변동률 · %s'
          % (sum(1 for x in rt['gu'] if x['sale'] is not None), '갱신' if ch2 else '변동 없음'))
    print('busan-newhigh-daily.json: 신고가 %d건 · 최신 계약일 %s · %s'
          % (dy['total'], dy['latestDate'], '갱신' if ch3 else '변동 없음'))
    # v563 — 동별 변동률(busan-dong-rates.json) · 부산 전체 최신 실거래(busan-trades.json)
    try:
        import build_busan_dong
        build_busan_dong.main()
    except Exception as e:  # noqa: BLE001
        print('build_busan_dong 실패:', e)
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
