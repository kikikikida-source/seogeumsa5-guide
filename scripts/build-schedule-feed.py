#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
v254 · 일정 구독 피드 생성 — feeds/sg5-schedule.ics
───────────────────────────────────────────────────────────────────────────
index.html 의 EVENTS(서금사5 주요 일정)에서 **확인된 일정만** 골라
고정 주소 구독용 .ics 를 정적 파일로 만듭니다.

 · 확인된 일정 = state 'confirmed'(공문·공고로 날짜 확인) + 'supply'(청약 공고 기반 입주 월)
   제외 = state 'done'(지난 일정) · 'expected'(예정) · 'tbd'(날짜 미정)
 · VALARM: 1일 전(-P1D) · 당일 아침(-PT9H)
 · SEQUENCE: 같은 UID 의 내용이 바뀌면 1씩 올립니다(feeds/sg5-schedule.state.json).
 · 새 API 없이 정적 파일이라 Vercel 함수 12개 제한을 건드리지 않습니다.

사용:  python3 scripts/build-schedule-feed.py
       07:00 갱신 작업: git pull → 이 스크립트 → 변경 있으면 commit/push
"""
import ast
import hashlib
import json
import os
import re
import sys
from datetime import datetime, timedelta, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX = os.path.join(ROOT, 'index.html')
OUT = os.path.join(ROOT, 'feeds', 'sg5-schedule.ics')
STATE = os.path.join(ROOT, 'feeds', 'sg5-schedule.state.json')
PAGE = 'https://kikikikida-source.github.io/seogeumsa5-guide/#scheduleCal'
KST = timezone(timedelta(hours=9))


# ── EVENTS 읽기 ────────────────────────────────────────────────────────────
def read_events():
    html = open(INDEX, encoding='utf-8').read()
    m = re.search(r'var EVENTS = (\[[\s\S]*?\n  \]);', html)
    if not m:
        raise SystemExit('index.html 에서 EVENTS 배열을 찾지 못했습니다.')
    body = m.group(1)
    # 주석(/* ... */, // ...)을 지웁니다 — 데이터 배열 안의 설명 주석입니다.
    body = re.sub(r'/\*[\s\S]*?\*/', '', body)
    body = re.sub(r'(?m)^\s*//.*$', '', body)
    # JS 객체 → 파이썬 리터럴: 키에 따옴표를 붙이고 true/false/null 만 바꿉니다.
    body = re.sub(r"([{,]\s*)([A-Za-z_$][\w$]*)\s*:", r'\1"\2":', body)
    body = re.sub(r'(?<![\w"])true(?![\w"])', 'True', body)
    body = re.sub(r'(?<![\w"])false(?![\w"])', 'False', body)
    body = re.sub(r'(?<![\w"])null(?![\w"])', 'None', body)
    data = ast.literal_eval(body)
    if not isinstance(data, list) or not data:
        raise SystemExit('EVENTS 가 비어 있습니다.')
    return data


# ── .ics 유틸 ─────────────────────────────────────────────────────────────
def ics_esc(s):
    s = '' if s is None else str(s)
    return (s.replace('\\', '\\\\').replace(';', '\\;')
             .replace(',', '\\,').replace('\r\n', '\\n').replace('\n', '\\n'))


def fold(line):
    out, cur, used = [], '', 0
    for ch in line:
        b = len(ch.encode('utf-8'))
        if used + b > 72:
            out.append(cur)
            cur, used = ' ' + ch, 1 + b
        else:
            cur += ch
            used += b
    out.append(cur)
    return '\r\n'.join(out)


def ymd(y, m, d):
    return f'{y}{m:02d}{d:02d}'


def next_day(y, m, d):
    t = datetime(y, m, 1, tzinfo=KST).date() + timedelta(days=0)
    t = datetime(y, m, d, tzinfo=KST).date() + timedelta(days=1)
    return ymd(t.year, t.month, t.day)


def stamp():
    return datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')


def plain(s):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', '' if s is None else str(s))).strip()


# ── 고르기 ────────────────────────────────────────────────────────────────
def pick(events):
    out = []
    for e in events:
        if not e.get('y') or not e.get('m'):
            continue
        if e.get('state') not in ('confirmed', 'supply'):
            continue
        if e.get('p') in ('none', 'half'):
            continue
        out.append(e)
    out.sort(key=lambda e: (e['y'] * 10000 + e['m'] * 100 + (e.get('d') or 1)))
    return out


# ── 한 일정 ───────────────────────────────────────────────────────────────
def event_block(e, seq):
    d = e.get('d') or 1
    desc = [plain(e.get('desc'))]
    for kv in (e.get('kv') or []):
        if isinstance(kv, list) and len(kv) >= 2:
            desc.append(f'{kv[0]}: {plain(kv[1])}')
    src = e.get('src') or {}
    if src.get('t'):
        desc.append('근거: ' + plain(src['t']))
    if e.get('state') == 'supply':
        desc.append('입주 예정월은 공고의 월 단위 값이라 공사 일정에 따라 달라질 수 있습니다.')
    desc += ['', '서금사5구역 안내 페이지 · ' + PAGE]
    desc = '\n'.join([x for x in desc if x != ''])
    title = ('[입주예정] ' if e.get('state') == 'supply' else '[서금사5] ') + plain(e.get('title'))
    uid = 'sg5feed-' + str(e.get('id')) + '@seogeumsa5-guide'
    lines = [
        'BEGIN:VEVENT',
        'UID:' + uid,
        'DTSTAMP:' + stamp(),
        'SEQUENCE:%d' % seq,
        'DTSTART;VALUE=DATE:' + ymd(e['y'], e['m'], d),
        'DTEND;VALUE=DATE:' + next_day(e['y'], e['m'], d),
        'SUMMARY:' + ics_esc(title),
        'DESCRIPTION:' + ics_esc(desc),
        'CATEGORIES:' + ics_esc('주변 입주' if e.get('state') == 'supply' else '서금사5 일정'),
        'TRANSP:TRANSPARENT',
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + ics_esc(title), 'TRIGGER:-P1D', 'END:VALARM',
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + ics_esc(title), 'TRIGGER:-PT9H', 'END:VALARM',
        'END:VEVENT',
    ]
    return uid, lines


def hash_of(lines):
    body = '\n'.join([l for l in lines if not re.match(r'^(DTSTAMP|SEQUENCE):', l)])
    return hashlib.sha1(body.encode('utf-8')).hexdigest()[:12]


def main():
    events = pick(read_events())
    try:
        prev = json.load(open(STATE, encoding='utf-8'))
    except Exception:
        prev = {}
    state, blocks = {}, []

    for e in events:
        uid, base = event_block(e, 1)
        h = hash_of(base)
        old = prev.get(uid)
        seq = (old.get('seq') or 1) if (old and old.get('hash') == h) else ((old.get('seq') or 1) + 1 if old else 1)
        state[uid] = {'hash': h, 'seq': seq, 'title': plain(e.get('title')),
                      'date': ymd(e['y'], e['m'], e.get('d') or 1)}
        blocks.extend(event_block(e, seq)[1])

    head = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//seogeumsa5-guide//schedule-feed//KO',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'X-WR-CALNAME:서금사5구역 주요 일정',
        'X-WR-CALDESC:공문·공고로 확인된 서금사5구역 일정과 주변 입주 예정월만 들어옵니다(날짜 미정·예정 제외).',
        'X-WR-TIMEZONE:Asia/Seoul',
        'REFRESH-INTERVAL;VALUE=DURATION:PT6H',
        'X-PUBLISHED-TTL:PT6H',
    ]
    text = '\r\n'.join([fold(l) for l in head + blocks + ['END:VCALENDAR']]) + '\r\n'

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8', newline='') as f:
        f.write(text)
    with open(STATE, 'w', encoding='utf-8') as f:
        json.dump(state, f, ensure_ascii=False, indent=2)
        f.write('\n')

    print('[v254] %s — 일정 %d건 · %d bytes' % (os.path.relpath(OUT, ROOT), len(events), len(text.encode('utf-8'))))
    for e in events:
        print('  · %s %s %s' % ('입주' if e.get('state') == 'supply' else '일정', e.get('when', ''), plain(e.get('title'))))


if __name__ == '__main__':
    main()
