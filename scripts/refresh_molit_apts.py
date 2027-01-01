#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v569 · 국토부 실거래 CSV 가 새로 들어오면 data/apts 와 파생 JSON 을 다시 만든다.

update.sh(매일 05:40 KST)가 build_busan_newhigh.py 앞에서 호출한다.

■ 새 CSV 를 넣는 곳 — /workspace/asil-snapshot/molit-csv/*.csv
    국토교통부 실거래가 공개시스템(https://rt.molit.go.kr/pt/xls/xls.do?mobileAt=)
    → 아파트 · 매매(그리고 전월세) · 지번주소 · 시도 `부산광역시` · 시군구 `전체` ·
      계약일자 (오늘-1년)~(오늘) → `CSV 다운`
    → 받아진 `아파트(매매)_실거래가_*.csv` · `아파트(전월세)_실거래가_*.csv` 를 그 폴더에 그대로 둔다.
    (이 리눅스 샌드박스에서는 rt.molit.go.kr 접속이 막혀 있어 connect timeout — 원격 브라우저에서만 받아진다.)
    molit-csv/legacy/*.csv 는 2026-12-17 구·군별 다운로드분 — 2025-12-18~2026-01-01 구간을 채운다.

■ 하는 일
    CSV 검색조건의 계약일자 끝이 지금 data/apts/index.json meta.asOf 보다 뒤면
      ① scripts/build_apts_v569.py      — data/apts/{index,16개 구}.json
      ② scripts/build_apt_pins.py       — data/apts/pins.json
      ③ scripts/build_busan_newhigh.py  — busan-newhigh / region-rates / newhigh-daily → build_busan_dong
    을 차례로 실행한다. 새 CSV 가 없거나 이미 반영된 날짜면 아무것도 하지 않고 끝낸다(종료 0).
    내용이 그대로면 각 빌더가 파일을 다시 쓰지 않는다.

실행: python3 scripts/refresh_molit_apts.py
"""
import json
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORK = ROOT.parent
CSV_DIR = Path(os.environ.get('SG5_CSV_DIR') or (WORK / 'molit-csv'))
APTS_INDEX = ROOT / 'data' / 'apts' / 'index.json'


def newest_csv_end():
    """molit-csv/*.csv (전체 파일) 가운데 가장 늦은 계약일자 끝 — 없으면 None."""
    best, has_sale, has_rent = None, False, False
    if not CSV_DIR.exists():
        return None
    for f in sorted(CSV_DIR.glob('*.csv')):
        raw = open(f, 'rb').read(4096)
        txt = raw.decode('cp949', errors='replace')
        mr = re.search(r'"계약일자 : (\d{4}-\d{2}-\d{2}) ~ (\d{4}-\d{2}-\d{2})"', txt)
        if not mr:
            continue
        if '아파트(매매)' in f.name:
            has_sale = True
        if '아파트(전월세)' in f.name:
            has_rent = True
        if best is None or mr.group(2) > best:
            best = mr.group(2)
    if not (has_sale and has_rent):
        return None
    return best


def run(script):
    cmd = [sys.executable, str(ROOT / 'scripts' / script)]
    print('[apts-refresh] python3 scripts/%s' % script, flush=True)
    r = subprocess.run(cmd, cwd=str(ROOT))
    if r.returncode != 0:
        raise SystemExit(r.returncode)


def main():
    cur = None
    try:
        cur = (json.load(open(APTS_INDEX, encoding='utf-8')).get('meta') or {}).get('asOf')
    except Exception:
        pass
    end = newest_csv_end()
    if not end:
        print('[apts-refresh] molit-csv 에 매매·전월세 CSV 없음 — 건너뜀 (data/apts asOf %s)' % cur)
        return 0
    if cur and end <= cur:
        print('[apts-refresh] 새 국토부 CSV 없음 (csv 끝 %s ≤ data/apts asOf %s) — 건너뜀' % (end, cur))
        return 0
    print('[apts-refresh] 새 국토부 CSV 끝 %s > data/apts asOf %s → data/apts 재생성' % (end, cur or '없음'))
    run('build_apts_v569.py')
    run('build_apt_pins.py')
    run('build_busan_newhigh.py')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
