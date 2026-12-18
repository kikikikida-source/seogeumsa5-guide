#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""아실(asil.kr) 공개 실거래·거래량 순위 → GitHub Pages 정적 스냅샷 (data/asil/*.json)

왜 필요한가
  GitHub Pages 는 정적 호스팅이라 Vercel 서버리스 함수(/api/busan-ranking?mode=asil)가 없다.
  아실 응답은 Referer 헤더가 없으면 빈 본문을 주고, CORS 헤더(ACAO)도 없어 브라우저가 직접 못 부른다.
  그래서 GitHub Actions 가 서버 쪽에서 아실 공개 데이터를 그대로 받아 정적 JSON 으로 담아 두고,
  프론트엔드(시세 > 실거래·전국매물 > 전국 실거래)가 그 파일을 읽는다.

값 원칙
  api/busan-ranking.js (mode=asil) 의 매핑·정렬·기간 계산을 그대로 옮긴다. 추정·가공 없이 아실 응답만 쓴다.

출력
  data/asil/areas.json                          시도 16곳 + 시·군·구 목록 (data_area.jsp)
  data/asil/{deal}-{kind}-{area}.json           deal 1 매매 / 2 전세, kind price 실거래가 순 / count 거래 많은 순
                                                area = all | 시도 2자리 | 시군구 5자리
  파일의 items 는 상위 40(전국 25)으로 자르기 전 아실 전체 행이다 — 프론트에서 단지명 검색(q) 뒤 잘라 쓴다.
  items 각 행은 cols 순서의 배열: [seq,name,addr,price,priceWon,count,value,yyyymm,m2,floor,delta]
"""
import concurrent.futures as cf
import json
import os
import re
import sys
import time
import urllib.request
from datetime import datetime, timedelta, timezone

ASIL_UA = ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
           '(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36')
ASIL_REFERER = 'https://asil.kr/app/ranking.jsp'

ASIL_SIDO = [
    ('11', '서울'), ('41', '경기'), ('26', '부산'), ('27', '대구'), ('28', '인천'),
    ('30', '대전'), ('31', '울산'), ('36', '세종'), ('12', '광주·전남'), ('51', '강원'),
    ('43', '충북'), ('44', '충남'), ('52', '전북'), ('47', '경북'), ('48', '경남'), ('50', '제주'),
]
SIDO_NAME = dict(ASIL_SIDO)

COLS = ['seq', 'name', 'addr', 'price', 'priceWon', 'count', 'value', 'yyyymm', 'm2', 'floor', 'delta']

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT_DIR = os.path.join(ROOT, 'data', 'asil')


# ───────────────────────── 기간 (api/busan-ranking.js 와 같은 규칙) ─────────────────────────

KST = timezone(timedelta(hours=9))


def asil_today():
    # KST 기준 시각을 'KST 시간대를 가진' datetime 으로 — fetchedAt(UTC ISO) 변환이 9시간 어긋나지 않게
    return datetime.now(timezone.utc).astimezone(KST)


def ymd(d):
    return d.year, d.month, d.day


def period_str(frm, to):
    fy, fm, fd = ymd(frm)
    ty, tm, td = ymd(to)
    return '%d.%02d.%02d~%d.%02d.%02d' % (fy, fm, fd, ty, tm, td)


# ───────────────────────── 값 변환 ─────────────────────────

def decode_body(buf):
    try:
        return buf.decode('utf-8')
    except UnicodeDecodeError:
        try:
            return buf.decode('euc-kr')
        except Exception:
            return buf.decode('utf-8', 'replace')


def http_get_json(url, tries=3):
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={
                'User-Agent': ASIL_UA,
                'Referer': ASIL_REFERER,
                'Accept': 'application/json, text/javascript, */*; q=0.01',
            })
            with urllib.request.urlopen(req, timeout=25) as r:
                buf = r.read()
            txt = decode_body(buf).strip()
            if not txt:
                raise ValueError('empty body')
            return json.loads(txt, strict=False)  # 아실 이름값에 탭 같은 제어문자가 섞인 행이 있다
        except Exception as e:  # noqa: BLE001
            last = e
            if i + 1 < tries:
                time.sleep(0.8 * (i + 1))
    raise last


def asil_rank_url(area, theme, deal, frm, to):
    sy, sm, sd = ymd(frm)
    ey, em, ed = ymd(to)
    fn = 'data_ranking_large.jsp' if theme == 'count' else 'data_ranking.jsp'
    q = ('apt=&area=%s&theme=%s&deal=%s&range=0&sY=%d&sM=%d&sD=%d&eY=%d&eM=%d&eD=%d'
         % (area, theme, deal, sy, sm, sd, ey, em, ed))
    if theme == 'count':
        q += '&maxV=0'
    return 'https://asil.kr/app/data/%s?%s' % (fn, q)


def price_to_won(price):
    """'14억6천만' · '1,550만' · '10억' → 원 단위 숫자 (api/busan-ranking.js asilPriceToWon 그대로)"""
    s = re.sub(r'[,\s]', '', str(price or ''))
    if not s:
        return 0
    total = 0.0
    matched = False
    m = re.search(r'([\d.]+)억', s)
    if m:
        total += float(m.group(1)) * 1e8
        matched = True
    m = re.search(r'([\d.]+)천만', s)
    if m:
        total += float(m.group(1)) * 1e7
        matched = True
    if not matched:
        m = re.search(r'([\d.]+)만', s)
        if m:
            total += float(m.group(1)) * 1e4
            matched = True
    if not matched and re.match(r'^\d+(\.\d+)?$', s):
        total = float(s) * 1e4
    return int(round(total))


def count_to_num(value):
    digits = re.sub(r'[^\d]', '', str(value or ''))
    return int(digits) if digits else 0


def fetch_ranking(area, kind, deal, frm, to):
    theme = 'count' if kind == 'count' else 'max'
    rows = http_get_json(asil_rank_url(area, theme, deal, frm, to))
    if not isinstance(rows, list):
        return []
    return [r for r in rows if isinstance(r, dict) and r.get('name')]


def map_rows(items, kind, delta_map):
    is_count = kind == 'count'
    out = []
    for r in items:
        price_won = 0 if is_count else price_to_won(r.get('price'))
        count_num = count_to_num(r.get('value')) if is_count else 0
        delta = None
        if is_count and delta_map is not None and str(r.get('seq')) in delta_map:
            delta = count_num - delta_map[str(r.get('seq'))]
        out.append([
            str(r.get('seq') or ''),
            str(r.get('name') or '').strip(),
            str(r.get('addr') or '').strip(),
            '' if is_count else str(r.get('price') or '').strip(),
            price_won,
            count_num,
            str(r.get('value') if is_count else r.get('price') or '').strip(),
            str(r.get('yyyymm') or '').strip(),
            str(r.get('m2') or '').strip(),
            str(r.get('floor') or '').strip(),
            delta,
        ])
    # 값이 같으면 seq 로 순서를 고정한다 — 아실 응답의 동순위 줄 순서가 요청마다 달라져도
    # 스냅샷 파일이 매번 바뀌지 않게(불필요한 커밋·용량 증가 방지). 프론트의 안정 정렬도 이 순서를 지킨다.
    if is_count:
        out.sort(key=lambda a: (-a[5], a[0]))
    else:
        out.sort(key=lambda a: (-a[4], a[0]))
    return out


# ───────────────────────── 영역 하나 만들기 ─────────────────────────

def build_area(area, sido_code, kind, deal, now, areas_gugun_names):
    frm = now - timedelta(days=90 if kind == 'count' else 365)
    prev_to = now - timedelta(days=90)
    prev_from = now - timedelta(days=180)

    delta_map = None
    partial = None

    if area == 'all':
        results = []
        with cf.ThreadPoolExecutor(max_workers=3) as ex:
            futs = {ex.submit(fetch_ranking, code, kind, deal, frm, now): code for code, _ in ASIL_SIDO}
            for fut in cf.as_completed(futs):
                code = futs[fut]
                try:
                    results.append((code, fut.result(), False))
                except Exception as e:  # noqa: BLE001
                    print('  ! all/%s/%s/%s 실패: %s' % (kind, deal, code, e), file=sys.stderr)
                    results.append((code, [], True))
        ok = len([1 for r in results if not r[2]])
        partial = {'requested': len(ASIL_SIDO), 'ok': ok}
        if ok == 0:
            raise RuntimeError('모든 시도 응답 실패')
        # api/busan-ranking.js 와 같은 순서(ASIL_SIDO 순)로 합친다
        by_code = {r[0]: r[1] for r in results}
        rows = []
        for code, _ in ASIL_SIDO:
            rows.extend(by_code.get(code, []))
    else:
        rows = fetch_ranking(area, kind, deal, frm, now)
        if kind == 'count' and rows:
            try:
                prev_rows = fetch_ranking(area, 'count', deal, prev_from, prev_to)
                delta_map = {str(r.get('seq')): count_to_num(r.get('value')) for r in prev_rows}
            except Exception as e:  # noqa: BLE001
                print('  ! delta %s/%s/%s 실패: %s' % (kind, deal, area, e), file=sys.stderr)
                delta_map = None

    mapped = map_rows(rows, kind, delta_map)

    if area == 'all':
        label = '전국'
    elif len(area) == 2:
        label = SIDO_NAME.get(area, area)
    else:
        label = areas_gugun_names.get(area, '')

    return {
        'ok': True if mapped else False,
        'source': 'asil.kr',
        'kind': kind,
        'deal': deal,
        'area': area,
        'areaLabel': label,
        'period': period_str(frm, now),
        'countWindow': '최근 90일' if kind == 'count' else '최근 1년',
        'deltaCompared': bool(delta_map is not None and area != 'all'),
        'partial': partial,
        'fetchedAt': now.astimezone(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
        'cols': COLS,
        'items': mapped,
    }


def write_if_changed(path, payload):
    """fetchedAt 말고 내용이 같으면 기존 파일(기존 fetchedAt)을 그대로 둔다 — 불필요한 커밋·용량 증가 방지"""
    if os.path.exists(path):
        try:
            with open(path, 'r', encoding='utf-8') as f:
                old = json.load(f)
            a = dict(old); b = dict(payload)
            a.pop('fetchedAt', None); b.pop('fetchedAt', None)
            a.pop('updatedAt', None); b.pop('updatedAt', None)
            if a == b:
                return False
        except Exception:  # noqa: BLE001
            pass
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(payload, f, ensure_ascii=False, separators=(',', ':'))
    os.replace(tmp, path)
    return True


# ───────────────────────── main ─────────────────────────

def load_areas():
    sidos = []
    gugun_names = {}
    for code, name in ASIL_SIDO:
        url = 'https://asil.kr/rts_m/contents/inc/data_area.jsp?area=%s' % code
        rows = http_get_json(url)
        g = []
        for r in (rows if isinstance(rows, list) else []):
            if isinstance(r, dict) and r.get('seq') and r.get('name'):
                seq = str(r.get('seq')).strip()
                nm = str(r.get('name')).strip()
                g.append([seq, nm])
                gugun_names[seq] = nm
        sidos.append({'code': code, 'name': name, 'gugun': g})
    return sidos, gugun_names


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    now = asil_today()
    sidos, gugun_names = load_areas()
    areas_path = os.path.join(OUT_DIR, 'areas.json')
    changed_areas = write_if_changed(areas_path, {
        'v': 1,
        'source': 'asil.kr',
        'updatedAt': datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
        'sidos': sidos,
    })
    print('areas.json: %d 시도 / %d 시군구 (%s)' % (len(sidos), len(gugun_names), '갱신' if changed_areas else '변동 없음'))

    combos = [(deal, kind) for deal in ('1', '2') for kind in ('price', 'count')]
    area_codes = ['all'] + [c for c, _ in ASIL_SIDO] + list(gugun_names.keys())
    jobs = [(a, d, k) for (d, k) in combos for a in area_codes]

    written = 0
    skipped = 0
    failed = 0
    written_areas = 0

    def run(job):
        area, deal, kind = job
        sido_code = area[:2] if len(area) >= 2 else ''
        payload = build_area(area, sido_code, kind, deal, now, gugun_names)
        path = os.path.join(OUT_DIR, '%s-%s-%s.json' % (deal, kind, area))
        ch = write_if_changed(path, payload)
        return area, deal, kind, ch, len(payload['items'])

    t0 = time.time()
    with cf.ThreadPoolExecutor(max_workers=4) as ex:
        futs = {ex.submit(run, j): j for j in jobs}
        for i, fut in enumerate(cf.as_completed(futs)):
            j = futs[fut]
            try:
                area, deal, kind, ch, n = fut.result()
                if ch:
                    written += 1
                    written_areas += 1
                else:
                    skipped += 1
                if i < 5 or (i + 1) % 100 == 0:
                    print('  [%d/%d] %s deal=%s kind=%s → %d행 %s' % (i + 1, len(jobs), area, deal, kind, n, '갱신' if ch else '그대로'))
            except Exception as e:  # noqa: BLE001
                failed += 1
                print('  ! %s 실패: %s' % (j, e), file=sys.stderr)

    print('완료: %.0f초 · 갱신 %d · 그대로 %d · 실패 %d' % (time.time() - t0, written, skipped, failed))
    if written == 0 and skipped == 0:
        return 1
    if failed > len(jobs) * 0.25:
        print('실패가 너무 많습니다 — 작업을 실패로 끝냅니다', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
