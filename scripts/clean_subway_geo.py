#!/usr/bin/env python3
"""부산 도시철도 노선 형상(sg5-subway-geo.js)의 이음새 정리 스크립트.

OSM route relation 의 way 조각을 이어 붙인 원본 좌표에는
  - 짧은 구간이 뒤로 되돌아가는 스파이크(상·하행 조각 뒤집힘)
  - 같은 자리로 돌아오는 되짚기(closed excursion)
  - 50m 이하 지그재그·각진 이음매
가 섞여 있어 지도에서 뾰족한 꼬리·삼각형·각진 이음매로 보인다.

처리 순서
  1) 1.5m 이내 중복점 제거
  2) 되짚기(같은 지점으로 돌아오는 구간) 안쪽 점 제거
  3) 135° 이상 꺾이면서 한쪽 다리가 100m 미만인 스파이크 끝점 반복 제거
  4) 8m 등간격 재표본화 → 역 위치를 고정점(anchor)으로 잠그고
     이동평균 2회(모서리 둥글리기)
  5) Douglas-Peucker 1.3m — 미세 흔들림 제거, 5자리 반올림
  6) 역이 선로에서 1m 넘게 떨어지면 경로에 다시 끼워 넣는다

사용: python3 scripts/clean_subway_geo.py [--write]
      (--write 없이 실행하면 검사 결과만 출력)

주의: 스파이크가 남아 있는 **원본 스냅샷**에 한 번만 돌린다.
      이미 정리된 파일에 다시 --write 하면 곡선이 한 번 더 깎여 조금씩 둥그러진다.
"""
import json
import math
import re
import sys

SRC = 'js/sg5-subway-geo.js'
R = 6371008.8
SMOOTH_WIN = 30.0      # 이동평균 반경(m) — 모서리 둥글리기 폭
SMOOTH_PASSES = 2
SAMPLE = 8.0           # 1차 표본 간격(m)
SPIKE_TURN = 135.0     # 스파이크 판정 방향 전환각(도)
SPIKE_LEG = 100.0      # 스파이크 판정 짧은 다리 길이(m)
RDP_TOL = 1.3          # 최종 단순화 허용 오차(m)


def dist(a, b):
    dy = math.radians(a[0] - b[0])
    dx = math.radians(a[1] - b[1]) * math.cos(math.radians((a[0] + b[0]) / 2))
    return math.hypot(dx, dy) * R


def turn(a, b, c):
    """a→b→c 방향 전환각(도). 0=직진, 180=완전 되돌아감."""
    v1 = ((b[0] - a[0]), (b[1] - a[1]) * math.cos(math.radians(a[0])))
    v2 = ((c[0] - b[0]), (c[1] - b[1]) * math.cos(math.radians(b[0])))
    n1 = math.hypot(*v1)
    n2 = math.hypot(*v2)
    if n1 == 0 or n2 == 0:
        return 0.0
    cosv = (v1[0] * v2[0] + v1[1] * v2[1]) / (n1 * n2)
    return math.degrees(math.acos(max(-1.0, min(1.0, cosv))))


def path_len(p):
    return sum(dist(p[i - 1], p[i]) for i in range(1, len(p)))


def dedupe(p, eps=1.5):
    out = [p[0]]
    for q in p[1:]:
        if dist(out[-1], q) > eps:
            out.append(q)
    return out


def drop_excursions(p, eps=12.0, min_arc=60.0):
    """같은 지점으로 돌아오는 되짚기 구간의 안쪽 점을 걷어낸다."""
    changed = True
    while changed:
        changed = False
        n = len(p)
        for i in range(n):
            for j in range(i + 3, n):
                if dist(p[i], p[j]) < eps:
                    arc = sum(dist(p[t - 1], p[t]) for t in range(i + 1, j + 1))
                    if arc > min_arc:
                        del p[i + 1:j]
                        changed = True
                        break
            if changed:
                break
    return p


def drop_spikes(p, turn_min=SPIKE_TURN, short_leg=SPIKE_LEG):
    """되돌아가는 짧은 꼬리(스파이크) 끝점 제거 — 점이 사라질 때까지 반복."""
    removed = 0
    changed = True
    while changed:
        changed = False
        i = 1
        while i < len(p) - 1:
            dp = dist(p[i - 1], p[i])
            dn = dist(p[i], p[i + 1])
            if dp > 0.1 and dn > 0.1 and min(dp, dn) < short_leg and turn(p[i - 1], p[i], p[i + 1]) > turn_min:
                del p[i]
                removed += 1
                changed = True
                continue
            i += 1
    return removed


def rdp(p, tol):
    if len(p) < 3:
        return list(p)
    keep = [False] * len(p)
    keep[0] = keep[-1] = True
    stack = [(0, len(p) - 1)]
    while stack:
        a, b = stack.pop()
        ax, ay = p[a]
        bx, by = p[b]
        seg2 = (bx - ax) ** 2 + (by - ay) ** 2
        best, idx = -1.0, -1
        for i in range(a + 1, b):
            x, y = p[i]
            if seg2 == 0:
                d = dist(p[a], p[i])
            else:
                t = max(0.0, min(1.0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / seg2))
                d = dist(p[i], (ax + t * (bx - ax), ay + t * (by - ay)))
            if d > best:
                best, idx = d, i
        if best > tol and idx > 0:
            keep[idx] = True
            stack.append((a, idx))
            stack.append((idx, b))
    return [q for q, k in zip(p, keep) if k]


def resample(p, step):
    """등간격 재표본화. 마지막 원래 점은 그대로 남긴다."""
    out = [p[0]]
    carry = 0.0            # 직전 표본 이후 남은 거리
    for i in range(1, len(p)):
        a, b = p[i - 1], p[i]
        seg = dist(a, b)
        if seg <= 1e-9:
            continue
        pos = step - carry
        while pos <= seg:
            t = pos / seg
            out.append((a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])))
            pos += step
        carry = seg - (pos - step)
    if dist(out[-1], p[-1]) > 0.4:
        out.append(p[-1])
    return out


def smooth_pinned(p, anchors, win=SMOOTH_WIN, passes=SMOOTH_PASSES):
    """이동평균으로 모서리를 둥글리되, 역 위치(anchors)는 제자리에 고정한다.

    anchors: {sample_index: (lat, lon)}
    """
    n = len(p)
    if n < 5:
        return p
    for _ in range(passes):
        cum = [0.0]
        for i in range(1, n):
            cum.append(cum[-1] + dist(p[i - 1], p[i]))
        out = list(p)
        for i in range(n):
            if i in anchors or i == 0 or i == n - 1:
                continue
            s = cum[i]
            a = i
            while a > 0 and s - cum[a - 1] < win:
                a -= 1
            b = i
            while b < n - 1 and cum[b + 1] - s < win:
                b += 1
            sx = sy = sw = 0.0
            for k in range(a, b + 1):
                w = 1.0 - (abs(cum[k] - s) / win) ** 2 * 0.6
                sx += p[k][0] * w
                sy += p[k][1] * w
                sw += w
            out[i] = (sx / sw, sy / sw)
        for i, q in anchors.items():
            out[i] = q
        p = out
    return p


def nearest_index(p, q):
    best, idx = 1e18, 0
    for i, r in enumerate(p):
        d = dist(q, r)
        if d < best:
            best, idx = d, i
    return idx, best


def path_deviation(pt, p):
    """점에서 폴리라인까지 최단 거리(m)."""
    best = 1e18
    k = 111320.0 * math.cos(math.radians(pt[0]))
    for i in range(len(p) - 1):
        a, b = p[i], p[i + 1]
        px, py = (pt[1] - a[1]) * k, (pt[0] - a[0]) * 111320.0
        vx, vy = (b[1] - a[1]) * k, (b[0] - a[0]) * 111320.0
        L = vx * vx + vy * vy
        t = max(0.0, min(1.0, (px * vx + py * vy) / L)) if L else 0.0
        best = min(best, math.hypot(px - t * vx, py - t * vy))
    return best


def project_on_path(pt, p):
    """점을 폴리라인 위로 투영한 좌표 (lat, lon)."""
    best = 1e18
    out = tuple(pt)
    k = 111320.0 * math.cos(math.radians(pt[0]))
    for i in range(len(p) - 1):
        a, b = p[i], p[i + 1]
        px, py = (pt[1] - a[1]) * k, (pt[0] - a[0]) * 111320.0
        vx, vy = (b[1] - a[1]) * k, (b[0] - a[0]) * 111320.0
        L = vx * vx + vy * vy
        t = max(0.0, min(1.0, (px * vx + py * vy) / L)) if L else 0.0
        q = (a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]))
        d = dist(pt, q)
        if d < best:
            best, out = d, q
    return out


def clean_path(path):
    p = [(q[0], q[1]) for q in path]
    p = dedupe(p)
    p = drop_excursions(p)
    n_spike = drop_spikes(p)
    p = resample(p, SAMPLE)
    p = smooth_pinned(p, {0: p[0], len(p) - 1: p[-1]})
    p = rdp(p, RDP_TOL)
    return p, n_spike


def worst_turns(p, min_leg=20.0, limit=95.0):
    bad = []
    for i in range(1, len(p) - 1):
        dp = dist(p[i - 1], p[i])
        dn = dist(p[i], p[i + 1])
        if min(dp, dn) >= min_leg:
            t = turn(p[i - 1], p[i], p[i + 1])
            if t > limit:
                bad.append((i, round(t, 1), round(dp, 1), round(dn, 1)))
    return bad


def main():
    raw = open(SRC, encoding='utf-8').read()
    m = re.search(r'window\.SG5_SUBWAY_GEO=(\{.*\});?\s*$', raw, re.S)
    data = json.loads(m.group(1))
    write = len(sys.argv) > 1 and sys.argv[1] == '--write'
    all_ok = True
    for key in list(data['lines'].keys()):
        for pi, path in enumerate(data['lines'][key]):
            orig = [(q[0], q[1]) for q in path]
            L0 = path_len(orig)
            p, n_spike = clean_path(orig)
            p = [[round(q[0], 5), round(q[1], 5)] for q in p]
            # 역 점을 정리된 선로 위로 다시 스냅한다(원래도 선로 위 스냅 좌표였다)
            moved = []
            if write:
                for s in data['st']:
                    if key in (s.get('l') or []) and s.get('p'):
                        idx = s['l'].index(key)
                        if idx < len(s['p']):
                            old = tuple(s['p'][idx])
                            new = project_on_path(old, [tuple(q) for q in p])
                            if dist(old, new) > 0.5:
                                moved.append((s['n'], round(dist(old, new), 1)))
                            s['p'][idx] = [round(new[0], 5), round(new[1], 5)]
                for s in data['st']:
                    if s.get('p'):
                        s['a'] = [round(sum(q[0] for q in s['p']) / len(s['p']), 5),
                                  round(sum(q[1] for q in s['p']) / len(s['p']), 5)]
            L1 = path_len([tuple(q) for q in p])
            st_dev = 0.0
            st_name = ''
            for s in data['st']:
                if key in (s.get('l') or []) and s.get('p'):
                    idx = s['l'].index(key)
                    if idx < len(s['p']):
                        d = path_deviation(tuple(s['p'][idx]), [tuple(q) for q in p])
                        if d > st_dev:
                            st_dev, st_name = d, s.get('n')
            bad = worst_turns([tuple(q) for q in p])
            ok = not bad and st_dev < 2.0 and abs(L1 - L0) / max(L0, 1) < 0.05
            all_ok = all_ok and ok
            print(json.dumps(dict(line=key, path=pi, pts=f'{len(orig)}→{len(p)}',
                                  km=f'{L0 / 1000:.2f}→{L1 / 1000:.2f}', spikes=n_spike,
                                  sharp=bad[:5], sharp_n=len(bad),
                                  station_dev=round(st_dev, 2), station=st_name,
                                  moved=moved[:6], moved_n=len(moved), ok=ok),
                             ensure_ascii=False))
            if write:
                data['lines'][key][pi] = p
    if write:
        body = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
        open(SRC, 'w', encoding='utf-8').write('window.SG5_SUBWAY_GEO=' + body + ';\n')
        print('WROTE', SRC, len(body), 'chars')
    print('ALL_OK', all_ok)


if __name__ == '__main__':
    main()
