# -*- coding: utf-8 -*-
"""v569(2027-01-01) · 부산 아파트 단지별 상세 데이터(data/apts) — 국토교통부 실거래 CSV 로 새로 만들기

v460 의 계산식(평당가 공급면적 환산 전용률 73% · 평형 구간 · K-apt 매칭)은 그대로 두고, 입력 CSV 를
"날짜별로 가장 최신 다운로드"에서 고르는 방식으로 바꿨다.

■ 원천 (국토교통부 실거래가 공개시스템 자료제공 CSV — https://rt.molit.go.kr/pt/xls/xls.do)
  · `<WORK>/molit-csv/*.csv`        — 부산광역시 · 시군구 전체 · 한 번에 최대 1년(예: 2026-01-02~2027-01-01)
  · `<WORK>/molit-csv/legacy/*.csv` — 2026-12-17 구·군별 다운로드분(계약일 2025-12-18~2026-12-17).
                                      2025-12-18~2026-01-01 구간은 전체 파일(최대 1년 제한)에 들어가지 않아 여기서 가져온다.
  · 같은 날짜의 거래는 그 날짜를 포함하는 파일 가운데 가장 최신 파일(계약일자 끝 → 시작 → 시군구 전체 → 레코드 수)
    하나에서만 쓴다. 그래야 겹치는 날짜에 같은 거래가 두 번 들어가지 않고, 나중에 정정·해제된 값은 새 파일이 이긴다.
  · asOf / window 는 쓴 파일들의 검색조건 계약일자에서 계산한다(2027-01-01 / 2025-12-18~2027-01-01).
■ 출력: data/apts/index.json, data/apts/{guCode}.json (v460 과 같은 스키마)
■ 실행: python3 scripts/build_apts_v569.py   (CSV 폴더는 환경변수 SG5_CSV_DIR 로 바꿀 수 있다)
"""
import calendar
import collections
import csv
import glob
import hashlib
import io
import json
import os
import re
import statistics
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORK = ROOT.parent
CSV_DIR = Path(os.environ.get('SG5_CSV_DIR') or (WORK / 'molit-csv'))
OUTDIR = os.environ.get('SG5_APTS_OUT') or str(ROOT / 'data' / 'apts')

GU_CODE = {'강서구': 'gangseo', '금정구': 'geumjeong', '기장군': 'gijang', '남구': 'nam',
           '동구': 'dong', '동래구': 'dongnae', '부산진구': 'busanjin', '북구': 'buk',
           '사상구': 'sasang', '사하구': 'saha', '서구': 'seo', '수영구': 'suyeong',
           '연제구': 'yeonje', '영도구': 'yeongdo', '중구': 'jung', '해운대구': 'haeundae'}

BAND_OF = [('50', '50㎡↓', 0, 55), ('59', '59㎡', 55, 66), ('74', '74㎡', 66, 80),
           ('84', '84㎡', 80, 86), ('99', '99㎡', 86, 100), ('100', '100㎡↑', 100, 9999)]
# v460 — 평당가 공급면적 환산 전용률(단일 상수). 공급면적(평) = 전용면적(㎡) ÷ 0.73 ÷ 3.3058
SUPPLY_EFF = 0.73

# v569 — 직전 6개월 / 최근 6개월 경계. busan-marketdata.json(2026-12-17 스냅샷)·build_busan_newhigh.py·
#        build_busan_dong.py 와 같은 경계 그대로 둔다(2026.12 는 부분 월이던 시절의 기준 — 값 비교가 이어진다).
EARLY_TO_YM = '202605'
LATE_FROM_YM = '202606'
LATE_TO_YM = '202611'

KAPT_MATCH = next(str(p) for p in (WORK / 'v431data' / 'kapt_match.json', Path('/workspace/v431data/kapt_match.json')) if p.exists())
KAPT_DETAILS = next(str(p) for p in (WORK / 'v431data' / 'kapt_details.jsonl', Path('/workspace/v431data/kapt_details.jsonl')) if p.exists())


def num(s):
    s = (s or '').replace(',', '').strip()
    try:
        return float(s)
    except Exception:
        return None


def med(v): return statistics.median(v) if v else None


def py_price(price, area):
    return price / (area / SUPPLY_EFF / 3.3058)


def band_of(a):
    for k, lab, lo, hi in BAND_OF:
        if lo <= a < hi: return k
    return '100'


def r4(x): return round(x, 4) if x is not None else None


def _parse_file(f):
    raw = open(f, 'rb').read()
    txt = raw.decode('cp949', errors='replace')
    mm = re.search(r'"시군구 : (.+?)"', txt)
    gu_scope = mm.group(1).strip() if mm else '?'
    mr = re.search(r'"계약일자 : (\d{4}-\d{2}-\d{2}) ~ (\d{4}-\d{2}-\d{2})"', txt)
    if not mr:
        return None
    lines = txt.splitlines()
    try:
        hi = next(i for i, l in enumerate(lines) if l.startswith('"NO"'))
    except StopIteration:
        return None
    rows = list(csv.reader(io.StringIO('\n'.join(lines[hi:]))))
    hdr = rows[0]
    recs = [dict(zip(hdr, r)) for r in rows[1:] if len(r) >= len(hdr)]
    return dict(file=f, gu_scope=gu_scope, d_from=mr.group(1), d_to=mr.group(2), recs=recs)


def load_merged(kind_word):
    """kind_word(아파트(매매) / 아파트(전월세)) 파일 전체를 읽어 날짜별 최신 파일의 레코드만 고른다."""
    files = sorted(glob.glob(str(CSV_DIR / '*.csv'))) + sorted(glob.glob(str(CSV_DIR / 'legacy' / '*.csv')))
    parsed = []
    for f in files:
        if kind_word not in os.path.basename(f):
            continue
        p = _parse_file(f)
        if not p or not p['recs']:
            continue
        by_key = collections.defaultdict(list)
        for r in p['recs']:
            parts = (r.get('시군구') or '').split()
            if len(parts) < 2:
                continue
            gu = parts[1]
            ym = (r.get('계약년월') or '').strip()
            day = (r.get('계약일') or '').strip().zfill(2)
            if len(ym) != 6 or not ym.isdigit() or not day.isdigit():
                continue
            d = ym[:4] + '-' + ym[4:6] + '-' + day
            if d < p['d_from'] or d > p['d_to']:
                continue
            by_key[(gu, d)].append(r)
        parsed.append((p, by_key))
    if not parsed:
        raise SystemExit('CSV 가 없습니다: %s (%s)' % (CSV_DIR, kind_word))
    chosen = {}
    for p, by_key in parsed:
        whole = 1 if p['gu_scope'] == '전체' else 0
        for k, rs in by_key.items():
            gu = k[0]
            # 같은 날짜면 더 최신 파일이 이긴다. 같은 날짜·같은 범위 파일이 여러 개면(재시도) 자기 구 파일 → 레코드 많은 쪽.
            rank = (p['d_to'], p['d_from'], whole, 1 if p['gu_scope'] == gu else 0, len(p['recs']))
            if k not in chosen or rank > chosen[k][0]:
                chosen[k] = (rank, rs)
    bygu = collections.defaultdict(list)
    for (gu, d), (rank, rs) in chosen.items():
        bygu[gu].extend(rs)
    return bygu, min(p['d_from'] for p, _ in parsed), max(p['d_to'] for p, _ in parsed)


def build():
    sale, sale_from, sale_to = load_merged('아파트(매매)')
    rent, rent_from, rent_to = load_merged('아파트(전월세)')
    S = collections.defaultdict(list); R = collections.defaultdict(list)
    meta_build = {}
    dropped_release = collections.Counter(); dropped_bad = collections.Counter()
    for gu, recs in sale.items():
        for r in recs:
            if (r.get('해제사유발생일') or '-').strip() not in ('-', ''):
                dropped_release['sale'] += 1; continue
            a = num(r.get('전용면적(㎡)')); p = num(r.get('거래금액(만원)'))
            if not a or not p:
                dropped_bad['sale'] += 1; continue
            parts = (r.get('시군구') or '').split()
            dong = parts[-1] if len(parts) >= 3 else ''
            name = (r.get('단지명') or '').strip()
            ym = r['계약년월']; day = (r.get('계약일') or '01').strip().zfill(2)
            S[(gu, dong, name)].append(dict(date=ym[:4] + '-' + ym[4:6] + '-' + day, ym=ym, price=p, a=a,
                floor=(r.get('층') or '').strip(), dtype=(r.get('거래유형') or '').strip(),
                year=(r.get('건축년도') or '').strip(), road=(r.get('도로명') or '').strip(),
                dongcsv=dong, gu=gu, name=name))
            if (gu, dong, name) not in meta_build and r.get('건축년도'):
                meta_build[(gu, dong, name)] = r['건축년도'].strip()
    for gu, recs in rent.items():
        for r in recs:
            a = num(r.get('전용면적(㎡)')); dep = num(r.get('보증금(만원)'))
            if not a or dep is None:
                dropped_bad['rent'] += 1; continue
            parts = (r.get('시군구') or '').split()
            dong = parts[-1] if len(parts) >= 3 else ''
            name = (r.get('단지명') or '').strip()
            ym = r['계약년월']; day = (r.get('계약일') or '01').strip().zfill(2)
            wol = num(r.get('월세금(만원)') or 0) or 0
            R[(gu, dong, name)].append(dict(date=ym[:4] + '-' + ym[4:6] + '-' + day, ym=ym, dep=dep, wol=wol, a=a,
                floor=(r.get('층') or '').strip(), typ=(r.get('전월세구분') or '').strip(),
                ctype=(r.get('계약구분') or '').strip(), year=(r.get('건축년도') or '').strip(),
                road=(r.get('도로명') or '').strip(), dongcsv=dong, gu=gu, name=name))
            if (gu, dong, name) not in meta_build and r.get('건축년도'):
                meta_build[(gu, dong, name)] = r['건축년도'].strip()
    return S, R, meta_build, dropped_release, dropped_bad, min(sale_from, rent_from), max(sale_to, rent_to)


def complete_months(d_from, d_to):
    """창(window) 안에 통째로 들어 있는 달만 — v460 의 MONTHS 와 같은 규칙."""
    y, m = int(d_from[:4]), int(d_from[5:7])
    out = []
    while True:
        last = calendar.monthrange(y, m)[1]
        if '%04d-%02d-01' % (y, m) >= d_from and '%04d-%02d-%02d' % (y, m, last) <= d_to:
            out.append('%04d%02d' % (y, m))
        if (y, m) == (int(d_to[:4]), int(d_to[5:7])):
            break
        m += 1
        if m > 12:
            m = 1; y += 1
    return out


def main():
    S, R, meta_build, dropped_release, dropped_bad, w_from, w_to = build()
    as_of = w_to
    window = w_from + '~' + w_to
    MONTHS = complete_months(w_from, w_to)
    km = json.load(open(KAPT_MATCH))['match']
    kd = {}
    for ln in open(KAPT_DETAILS):
        j = json.loads(ln)
        if j.get('ok'): kd[j['code']] = j

    scope = [k for k in set(S) | set(R) if len(S.get(k, [])) >= 10 or len(S.get(k, [])) + len(R.get(k, [])) >= 25]
    gu_files = collections.defaultdict(lambda: {'gu': '', 'code': '', 'apts': {}})
    index = []
    used = set()
    kapt_dropped = []
    for (gu, dong, name) in sorted(scope, key=lambda k: (k[0], k[1], k[2])):
        sr = S.get((gu, dong, name), []); rr = R.get((gu, dong, name), [])
        jr = [x for x in rr if x['typ'] == '전세']; wr = [x for x in rr if x['typ'] == '월세']
        h = hashlib.md5((gu + '|' + dong + '|' + name).encode()).hexdigest()[:6]
        aid = GU_CODE[gu][:2] + h
        while aid in used:
            h = hashlib.md5((aid + 'x').encode()).hexdigest()[:6]; aid = GU_CODE[gu][:2] + h
        used.add(aid)
        road = next((x['road'] for x in sr + rr if x.get('road')), '')
        year = meta_build.get((gu, dong, name), '') or next((x['year'] for x in sr + rr if x.get('year')), '')

        sr_s = sorted(sr, key=lambda x: (x['date'], x['price']), reverse=True)
        jr_s = sorted(jr, key=lambda x: (x['date'], x['dep']), reverse=True)
        wr_s = sorted(wr, key=lambda x: (x['date'], x['wol']), reverse=True)

        s84 = s84d = None
        for x in sr_s:
            if band_of(x['a']) == '84':
                s84 = round(x['price'] / 10000, 2); s84d = x['date']; break

        bym = collections.defaultdict(list)
        for x in sr: bym[x['ym']].append(x)
        bymj = collections.defaultdict(list)
        for x in jr: bymj[x['ym']].append(x)
        bymw = collections.defaultdict(list)
        for x in wr: bymw[x['ym']].append(x)
        ms = []; mj = []; mw = []
        for m in MONTHS:
            rs = bym.get(m, [])
            a84 = [x['price'] for x in rs if band_of(x['a']) == '84']
            ms.append([m, len(rs), r4(med([x['price'] for x in rs]) / 10000) if rs else None,
                       r4(med(a84) / 10000) if len(a84) >= 3 else None,
                       round(med([py_price(x['price'], x['a']) for x in rs])) if rs else None])
            js = bymj.get(m, [])
            ja84 = [x['dep'] for x in js if band_of(x['a']) == '84']
            mj.append([m, len(js), r4(med([x['dep'] for x in js]) / 10000) if len(js) >= 3 else None,
                       r4(med(ja84) / 10000) if len(ja84) >= 3 else None])
            ws = bymw.get(m, [])
            mw.append([m, len(ws), int(round(med([x['wol'] for x in ws]))) if len(ws) >= 2 else None,
                       int(round(med([x['dep'] for x in ws]))) if len(ws) >= 2 else None])

        early = [x for x in sr if x['ym'] <= EARLY_TO_YM]
        late = [x for x in sr if LATE_FROM_YM <= x['ym'] <= LATE_TO_YM]
        ppPre = med([py_price(x['price'], x['a']) for x in early])
        ppLate = med([py_price(x['price'], x['a']) for x in late])
        chg = round((ppLate / ppPre - 1) * 100, 1) if ppPre and ppLate else None
        hi = max(sr, key=lambda x: x['price']) if sr else None
        lo = min(sr, key=lambda x: x['price']) if sr else None

        rates = []
        for i in range(len(MONTHS)):
            sm = ms[i][3]; jm = mj[i][3]
            if sm and jm and sm > 0: rates.append(jm / sm * 100)
        avgJR = round(statistics.mean(rates), 1) if rates else None
        if not avgJR:
            s84all = [x['price'] for x in sr if band_of(x['a']) == '84']
            j84all = [x['dep'] for x in jr if band_of(x['a']) == '84']
            if s84all and j84all: avgJR = round(med(j84all) / med(s84all) * 100, 1)

        ac = collections.Counter()
        for x in sr + jr + wr: ac[band_of(x['a'])] += 1
        areas = [[k, lab, ac[k]] for k, lab, lo_, hi_ in BAND_OF if ac.get(k)]

        kapt = None
        m = km.get(name + '|' + dong)
        if m and m[0] in kd:
            d = kd[m[0]]
            ud = d.get('usedate') or ''
            mm = re.match(r'(\d{4})-(\d{2})', ud)
            um = mm.group(1) + '.' + mm.group(2) if mm and mm.group(1) != '0000' else None
            # 교차검증: K-apt 사용승인연도 vs 실거래 건축년도 2년 이상 차이 → 오매칭 제거
            ok = True
            if um and year:
                try:
                    if abs(int(um[:4]) - int(year)) >= 2: ok = False
                except Exception: pass
            if ok:
                park = None
                pg = d.get('parkGround'); pu = d.get('parkUnder')
                try:
                    if pg is not None and pu is not None and (int(pg) + int(pu)) > 0: park = int(pg) + int(pu)
                    elif d.get('parkTot') not in (None, '', '0'): park = int(float(d['parkTot']))
                except Exception: park = None
                kapt = dict(hh=d.get('households'), dc=d.get('dongCnt'), ud=um, heat=d.get('heat'), park=park,
                            builder=(d.get('builder') or '').replace('&amp;', '&').strip(), hall=d.get('hall'), code=m[0])
                kapt = {k: v for k, v in kapt.items() if v not in (None, '', 0)}
                if not kapt: kapt = None
            else:
                kapt_dropped.append([name, dong, gu, um, year])

        # 거래 레코드 — 전량(컷 없음). [계약일, 금액(만원), 전용면적, 층, 유형코드]
        srows = [[x['date'], int(round(x['price'])), x['a'], int(x['floor']) if x['floor'].isdigit() else 0,
                  1 if x['dtype'] == '직거래' else 0] for x in sr_s]
        jrows = [[x['date'], int(round(x['dep'])), x['a'], int(x['floor']) if x['floor'].isdigit() else 0,
                  1 if x['ctype'] == '갱신' else 0] for x in jr_s]
        wrows = [[x['date'], int(round(x['dep'])), int(round(x['wol'])), x['a'],
                  int(x['floor']) if x['floor'].isdigit() else 0] for x in wr_s]

        st = dict(nSale=len(sr), nJeonse=len(jr), nWolse=len(wr),
                  pp=round(ppLate) if ppLate else (round(med([py_price(x['price'], x['a']) for x in sr])) if sr else None),
                  ppPre=round(ppPre) if ppPre else None, chg=chg, nPre=len(early), nLate=len(late),
                  hi=[int(round(hi['price'])), hi['date'], round(hi['a'], 1)] if hi else None,
                  lo=[int(round(lo['price'])), lo['date'], round(lo['a'], 1)] if lo else None,
                  latest=[int(round(sr_s[0]['price'])), sr_s[0]['date'], round(sr_s[0]['a'], 1)] if sr_s else None,
                  avgJR=avgJR)
        apt = dict(n=name, d=dong, r=road, y=year, id=aid, a=areas, s=srows, j=jrows, w=wrows,
                   ms=ms, mj=mj, mw=mw, st=st)
        if kapt: apt['k'] = kapt
        gu_files[gu]['gu'] = gu; gu_files[gu]['code'] = GU_CODE[gu]; gu_files[gu]['apts'][aid] = apt
        index.append({'i': aid, 'n': name, 'g': gu, 'c': GU_CODE[gu], 'd': dong, 'y': year, 's': s84, 'sd': s84d,
                      'k': len(sr) + len(jr) + len(wr), 'p': st['pp'], 'ch': chg, 'hh': (kapt or {}).get('hh')})

    os.makedirs(OUTDIR, exist_ok=True)
    idx = {'meta': {'asOf': as_of, 'window': window,
        'source': '국토교통부 실거래가 공개시스템 자료제공 CSV(아파트 매매·전월세, 계약일 기준, 계약해제 제외) · K-apt 공동주택관리정보시스템 공개 단지정보(2026-12-17 조회)',
        'note': ('계약일 ' + window + ' 매매·전세·월세 실거래를 1건도 자르지 않고 전부 담았습니다. 84㎡ 평형은 전용 80~86㎡ 기준이며, 평당가는 공급면적 환산 기준(전용률 73% 적용: 공급면적 = 전용면적 ÷ 0.73)의 3.3㎡당 가격입니다. 세대수·동수·주차·난방·시공사·사용승인일은 K-apt에 공개되고 실거래 건축년도와 2년 이상 차이가 없는 단지에 한해 표시합니다.')},
        'gu': [{'g': gu, 'c': GU_CODE[gu], 'n': len(gu_files[gu]['apts'])} for gu in sorted(GU_CODE) if gu in gu_files],
        'apts': index}
    json.dump(idx, open(os.path.join(OUTDIR, 'index.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    tot = 0; rows = 0
    for gu, obj in sorted(gu_files.items()):
        p = os.path.join(OUTDIR, GU_CODE[gu] + '.json')
        json.dump(obj, open(p, 'w'), ensure_ascii=False, separators=(',', ':'))
        sz = os.path.getsize(p); tot += sz
        nrec = sum(len(a['s']) + len(a['j']) + len(a['w']) for a in obj['apts'].values()); rows += nrec
        print(gu, GU_CODE[gu], len(obj['apts']), round(sz / 1024), 'KB', nrec, 'recs')
    print('asOf', as_of, 'window', window, 'months', MONTHS[0], '..', MONTHS[-1], '(%d)' % len(MONTHS))
    print('index', round(os.path.getsize(os.path.join(OUTDIR, 'index.json')) / 1024), 'KB', 'total', round(tot / 1024), 'KB',
          'apts', len(index), 'records', rows)
    print('dropped release', dict(dropped_release), 'bad', dict(dropped_bad), 'kapt dropped', len(kapt_dropped))


if __name__ == '__main__':
    main()
