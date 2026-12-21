#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""서금사5구역 — '오늘 아침 핵심 리포트' OG 카드 생성기 (v521 · 1200×630 + iOS Pretendard + 반투명 글래스 판)

`assets/og-card-v3.png` (1200x630) 를 실제 데이터로 매일 다시 그린다.
카톡 미리보기 이미지 영역은 비율이 1.91:1 로 고정돼 1200×800 을 넣으면 위아래를 center-crop 해
맨 위 날짜 배지와 제목이 잘렸다(2026-12-22 제보). 그래서 카톡 비율에 딱 맞는 1200×630 으로 되돌리고,
630px 높이 안에서 사방 안전 여백(좌우 48px·상하 36px) 안에 모든 요소가 1px도 잘리지 않게 배치했다.
서체는 iOS 느낌의 Pretendard 정적 OTF(scripts/fonts/Pretendard-*.otf) 를 그대로 써서
매일 아침 07:00 정기 실행에서도 같은 글꼴로 그린다.
 - v521: 상단 날짜 배지(☀️ 12.22(화) 한 걸음 더) 제거 — 그만큼 제목을 68px 로 키우고
   제목·현재 사업단계 박스를 위아래 여유 있게 다시 배치했다.
 - `index.html` 갱신: og:image ?v= 와 함께 og:description·twitter:description·meta description 의
   날짜·요일(`12월 22일(화) · 사업단계·공사비 일정·부동산 뉴스·84㎡ 실거래가`)도 매일 오늘로 바꾼다.
 - 일정 : index.html `#resolution .v215-res-next` 의 '우리 구역 다음 확인일' (총회 의결 이행표)
 - 뉴스 : Apps Script `?type=news` + `/api/extra-news` (사이트 오늘의 신문과 같은 정렬 규칙)
 - 시세 : data/market-trades.json 의 최신 금정구 84㎡ 거래
 - 만화 : data/comics.json 의 최신 회차
 - 지도 : js/sg5-bzones-data.js 의 `"me":1` 실제 서금사5구역 경계

디자인: 2026-12-17 가로형 20a-지도3안(1200×630)을 큰글씨 핵심판(v445~v446)으로 다듬고,
v519 1200×800 개편을 거쳐 v520 에서 비율·안전 여백을 다시 잡았고,
v521 에서 날짜 배지를 빼고 제목을 키웠다.
(downloads/og-samples/sample-20a-map3.png · gen_samples_20a_map3.py)

사용:
    python3 scripts/generate_og_card.py                  # 오늘(KST) 기준 + index.html ?v=YYYYMMDD-HHMM·날짜 설명 갱신
    python3 scripts/generate_og_card.py --no-update-html  # 이미지만 생성
    python3 scripts/generate_og_card.py --date 2026-12-17 --tag 20261217v3
"""

import argparse
import base64
import glob
import html as html_mod
import json
import math
import os
import re
import sys
import urllib.request
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

SITE = Path(__file__).resolve().parents[1]
DATA = SITE / 'data'
ASSETS = SITE / 'assets'
FONT = ASSETS / 'PretendardVariable-subset.woff2'
# v519 — Pretendard 공식 릴리스(v1.3.9) 정적 OTF. 매일 07:00 정기 실행도 이 폴더의 글꼴을 그대로 쓴다.
FONT_DIR = SITE / 'scripts' / 'fonts'
FONT_STATIC = {
    800: FONT_DIR / 'Pretendard-ExtraBold.otf',
    700: FONT_DIR / 'Pretendard-Bold.otf',
    600: FONT_DIR / 'Pretendard-SemiBold.otf',
    500: FONT_DIR / 'Pretendard-Medium.otf',
}
OUT_DEFAULT = ASSETS / 'og-card-v3.png'

KST = timezone(timedelta(hours=9))
SITE_ORIGIN = 'https://seogeumsa5-guide.vercel.app'
OG_URL_PATH = '/assets/og-card-v3.png'

CARD_W = 1200
CARD_H = 630   # 카톡 미리보기 1.91:1 비율 — 800 으로 키우면 위아래가 center-crop 된다
PAD_X = 48   # 좌우 안전 여백 (≥48px)
PAD_Y = 36   # 상하 안전 여백 (≥36px)

GAS_NEWS = ('https://script.google.com/macros/s/'
            'AKfycbykghdtMtP18IjzlCkKX2qNNZH6DLgEjr4Hs8RhXcrSswK_bVDXsRWTaIfRS8-om7SN/exec?type=news')
EXTRA_NEWS = SITE_ORIGIN + '/api/extra-news'

# 오늘의 신문과 같은 관심사 우선순위 (index.html v419 NP_TOP/NP_MID/NP_LOW)
NP_TOP = re.compile(r'서금사|서금동|금정구|재개발|재건축|정비사업|정비구역|도시정비|사업시행|조합원|조합설립|'
                    r'분담금|이주비|입주권|청약|분양|아파트|주택|부동산|공시가|공시지가|표준지|전세|월세|'
                    r'주담대|주택담보|토지거래|리모델링|관리처분|종부세|보유세|재산세|취득세|양도세|입주')
NP_KEY = re.compile(r'서금사|금정구|재개발|재건축|정비사업|정비구역')
NP_MID = re.compile(r'대심도|교통|철도|지하철|도로|개통|개발|도시|신축')
NP_LOW = re.compile(r'코스피|코스닥|뉴욕증시|나스닥|다우|증시|증권|주식|개미|외국인|환율|달러|유가|WTI|'
                    r'금리|국채|채권|펀드|예금|적금|물가|연준|한은|FOMC|비트코인|가상자산|반도체|무역|관세')

WEEK_KO = ['월', '화', '수', '목', '금', '토', '일']
DESC_TAIL = '사업단계·공사비 일정·부동산 뉴스·84㎡ 실거래가'


def og_description(today):
    """카톡 카드 아래 설명 — v521: 매일 오늘 날짜·요일로 자동 갱신(12월 22일(화) · ...)."""
    return f'{today.month}월 {today.day}일({WEEK_KO[today.weekday()]}) · ' + DESC_TAIL


# ── 공용 ────────────────────────────────────────────────────────────────
def warn(msg):
    print('[og-card] ' + msg, file=sys.stderr)


def esc(v):
    return html_mod.escape(str(v or ''), quote=True)


def esc_attr(v):
    return html_mod.escape(re.sub(r'\s+', ' ', str(v or '')).strip(), quote=True)


def ensure_chromium_libs():
    """Chromium 이 필요로 하는 .so 디렉터리를 LD_LIBRARY_PATH 앞에 붙인다."""
    roots = [SITE.parent / '.browsers', Path('/workspace/.browsers')]
    found = []
    for root in roots:
        if not root.is_dir():
            continue
        for d in sorted(root.rglob('x86_64-linux-gnu')):
            if d.is_dir() and glob.glob(str(d / '*.so*')):
                found.append(str(d))
    if not found:
        return
    cur = os.environ.get('LD_LIBRARY_PATH', '')
    parts = [p for p in found if p not in cur.split(':')]
    if parts:
        os.environ['LD_LIBRARY_PATH'] = ':'.join(parts + ([cur] if cur else []))


def fetch_json(url, timeout=15):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (SG5OgCard)'})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode('utf-8'))


def read_json(path, default=None):
    try:
        return json.loads(Path(path).read_text(encoding='utf-8'))
    except Exception as e:
        warn(f'{Path(path).name} 읽기 실패: {e}')
        return default


def disp_width(s):
    """한글 1.0 / 영문·숫자 0.55 기준의 대략적인 표시 폭(글자 수 느낌)."""
    w = 0.0
    for ch in s:
        w += 1.0 if ord(ch) > 0x2E80 else 0.55
    return w


FIT_JS = """
() => {
  /* 한 줄짜리 칸(.ell[data-fit])을 실제 픽셀 폭에 맞춘다 — 제목·일정이 길어도 잘리지 않게 */
  const BOUND = ',·…—:;';
  document.querySelectorAll('.ell[data-fit]').forEach(el => {
    const full = el.getAttribute('data-full') || el.textContent;
    /* data-fit="hard" 는 쉼표 경계를 무시하고 최대한 채워 자른다(뉴스 제목용) */
    const hard = el.getAttribute('data-fit') === 'hard';
    const fits = s => { el.textContent = s; return el.scrollWidth <= el.clientWidth + 1; };
    if (fits(full)) return;
    const cands = [];
    if (!hard) {
      for (let i = 1; i < full.length; i++) {
        if (BOUND.includes(full[i])) cands.push(full.slice(0, i).replace(/[ ,·…—:;]+$/, ''));
      }
      for (let k = cands.length - 1; k >= 0; k--) {
        const c = cands[k];
        if (c && fits(c + '…')) { el.textContent = c + '…'; return; }
      }
    }
    let lo = 1, hi = full.length;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (fits(full.slice(0, mid) + '…')) lo = mid; else hi = mid - 1;
    }
    el.textContent = full.slice(0, lo).replace(/[ ,·…—:;]+$/, '') + '…';
  });
}
"""


# ── 데이터 ──────────────────────────────────────────────────────────────
def read_schedule(index_html, today):
    """총회 의결 이행표의 '우리 구역 다음 확인일' — 사이트 띠(sg5TickerBar)와 같은 출처."""
    i = index_html.find('<div class="v215-res-next">')
    if i < 0:
        warn('index.html 에서 #resolution .v215-res-next 를 찾지 못했습니다')
        return None
    blob = index_html[i:i + 2000]
    m = re.search(r'<b>다음 확인일\s*·\s*(\d{4})\s*\.\s*(\d{1,2})\s*\.\s*(\d{1,2})\.?\s*</b>\s*<span>(.*?)</span>',
                  blob, re.S)
    if not m:
        warn('다음 확인일 형식을 읽지 못했습니다')
        return None
    target = date(int(m.group(1)), int(m.group(2)), int(m.group(3)))
    body = re.sub(r'<[^>]+>', ' ', m.group(4))
    what = re.split(r'\(', body)[0]
    what = re.sub(r'\s+', ' ', what).strip(' .·')
    if not what:
        what = '시공사 공사비 검토 회신'
    dday = (target - today).days
    if dday > 0:
        dlabel = f'D-{dday}'
        when = f'({target.month}.{target.day})'
        tone = '#fbbf24'
    elif dday == 0:
        dlabel = 'D-DAY'
        when = '(오늘)'
        tone = '#34d399'
    else:
        dlabel = f'D+{-dday}'
        when = f'({target.month}.{target.day})'
        tone = '#94a3b8'
        warn(f'다음 확인일({target})이 이미 지났습니다 — index.html 의 일정을 새로 적어 주세요')
    return {'what': what, 'date': target.isoformat(), 'dday': dday,
            'dlabel': dlabel, 'when': when, 'tone': tone}


def pick_news():
    """오늘의 신문과 같은 순서(부동산·정비 우선 → 관심사 점수)로 대표 기사 1건 + 총 건수."""
    gas = extra = None
    try:
        gas = fetch_json(GAS_NEWS, timeout=20)
    except Exception as e:
        warn(f'Apps Script 뉴스 실패: {e}')
    try:
        extra = fetch_json(EXTRA_NEWS, timeout=15)
    except Exception as e:
        warn(f'/api/extra-news 실패: {e}')

    sections = []
    for s in (gas or {}).get('sections') or []:
        n = s.get('name') or ''
        if n and n != '우리동네':
            sections.append({'name': n, 'items': list(s.get('items') or [])})
    names = {s['name'] for s in sections}
    for s in (extra or {}).get('sections') or []:
        n = s.get('name') or ''
        if n and n != '우리동네' and n not in names:
            sections.append({'name': n, 'items': list(s.get('items') or [])})

    def sec_rank(name):
        # v479 — 6개 카테고리 순서: 부동산·사회 → 경제 → 산업 → 정치 → 세계 → IT
        if re.search(r'부동산|정비|재개발|재건축|주거|아파트|주택', name):
            return 0
        if re.search(r'경제|산업', name):
            return 1
        if re.search(r'정치', name):
            return 2
        if re.search(r'세계|국제', name):
            return 3
        if re.fullmatch(r'\s*it\s*', name, re.I) or re.search(r'IT|테크', name):
            return 4
        return 2

    def score(it):
        t = f"{it.get('title', '')} {it.get('summary', '')}"
        s = 0
        if NP_TOP.search(t):
            s += 100
        if NP_KEY.search(t):
            s += 50
        if NP_MID.search(t):
            s += 10
        if NP_LOW.search(t):
            s -= 30
        return s

    sections.sort(key=lambda s: sec_rank(s['name']))
    total = 0
    for s in sections:
        s['items'] = [it for it in s['items'] if it and it.get('title')]
        s['items'].sort(key=score, reverse=True)
        total += len(s['items'])

    top = ''
    for s in sections:
        if s['items']:
            top = s['items'][0]['title']
            break
    if not top:
        warn('뉴스를 한 건도 받지 못했습니다')
        return {'title': '오늘 부동산·구역 소식 정리 중', 'total': 0, 'others': 0, 'ok': False}
    return {'title': top, 'total': total, 'others': max(0, total - 1), 'ok': True,
            'source': 'GAS' if gas else 'extra'}


def _eok(price):
    return (f'{price / 1e8:.2f}'.rstrip('0').rstrip('.')) + '억'


def read_market(today):
    """data/market-trades.json 의 최신 금정구 84㎡ 거래 → 없으면 부산 실거래 중위값으로 폴백."""
    d = read_json(DATA / 'market-trades.json', {}) or {}
    picks = []
    for it in d.get('items') or []:
        if str(it.get('size')) != '84':
            continue
        meta = str(it.get('meta') or '')
        # '금정구 대장' 같은 수식어가 아니라 실제 주소의 구를 본다(동래구·해운대구 단지는 제외)
        m = re.search(r'부산\s*(\S+?구)', meta)
        if not m or m.group(1) != '금정구':
            continue
        lt = it.get('latestTrade') or {}
        if not lt.get('price'):
            continue
        picks.append(it)
    if picks:
        picks.sort(key=lambda x: str((x.get('latestTrade') or {}).get('date') or ''), reverse=True)
        it = picks[0]
        lt = it['latestTrade']
        return {'text': f'금정 84㎡ {_eok(lt["price"])}', 'name': it.get('name', ''),
                'date': lt.get('date', ''), 'priceText': lt.get('priceText', ''),
                'source': 'market-trades.json', 'ok': True}

    # 폴백 — 부산 실거래 자료의 금정구 84㎡ 중위값(사이트 시세 탭과 같은 값)
    md = read_json(DATA / 'busan-marketdata.json', {}) or {}
    monthly = ((md.get('regions') or {}).get('금정구') or {}).get('monthly') or []
    rows = [x for x in monthly if x.get('med84')]
    if rows:
        last = rows[-1]
        warn('market-trades.json 에 금정구 84㎡ 거래가 없어 busan-marketdata.json 중위값을 씁니다')
        return {'text': f'금정 84㎡ {_eok(last["med84"] * 1e8)}', 'name': '', 'date': str(last.get('m')),
                'source': 'busan-marketdata.json', 'ok': True}
    warn('금정구 84㎡ 시세를 찾지 못했습니다')
    return {'text': '시세 자료 확인 중', 'ok': False}


def read_comic():
    c = read_json(DATA / 'comics.json', []) or []
    rows = [x for x in c if isinstance(x, dict) and x.get('ep')]
    if not rows:
        warn('comics.json 에 회차가 없습니다')
        return {'text': '4컷만화 준비 중', 'ok': False}
    rows.sort(key=lambda x: (x.get('ep') or 0, str(x.get('date') or '')))
    latest = rows[-1]
    return {'text': f"4컷만화 제{latest['ep']}화 공개", 'ep': latest['ep'],
            'title': latest.get('title', ''), 'ok': True}


def read_polygon(vw=400, vh=260, pad=20):
    """`"me":1` 실제 서금사5구역 경계를 vw×vh 상자에 꽉 차게 그린 SVG path."""
    txt = (SITE / 'js' / 'sg5-bzones-data.js').read_text(encoding='utf-8')
    idx = txt.find('"me":1')
    if idx < 0:
        raise RuntimeError('sg5-bzones-data.js 에서 "me":1 구역을 찾지 못했습니다')
    poly_start = txt.find('"poly":', idx)
    m = re.search(r'"poly":(\{"type":"Polygon","coordinates":\[\[.*?\]\]\})', txt[poly_start:])
    if not m:
        raise RuntimeError('서금사5구역 경계(poly)를 읽지 못했습니다')
    ring = json.loads(m.group(1))['coordinates'][0]
    cos_lat = math.cos(math.radians(35.215))
    xs = [p[0] * cos_lat for p in ring]
    ys = [-p[1] for p in ring]
    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)
    w, h = max_x - min_x, max_y - min_y
    sc = min((vw - pad * 2) / w, (vh - pad * 2) / h)
    ox = (vw - w * sc) / 2
    oy = (vh - h * sc) / 2
    pts = [f'{(x - min_x) * sc + ox:.1f},{(y - min_y) * sc + oy:.1f}' for x, y in zip(xs, ys)]
    return 'M ' + ' L '.join(pts) + ' Z'


# ── 렌더 ────────────────────────────────────────────────────────────────
BASE_CSS = """
FONT_RULES
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  width: 1200px; height: 630px; overflow: hidden;
  font-family: 'Pretendard', 'Apple SD Gothic Neo', 'Noto Sans CJK KR', sans-serif;
  line-height: 1.15;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}
.win-grid {
  background-image: linear-gradient(rgba(255,255,255,0.26) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(255,255,255,0.2) 1px, transparent 1px);
  background-size: 16px 16px;
}
.tag { font-size:32px; font-weight:800; padding:8px 16px; border-radius:12px; white-space:nowrap;
       color:#0b1220; letter-spacing:-0.8px; line-height:1; min-width:96px; text-align:center;
       display:inline-flex; align-items:center; justify-content:center; }
.ell { flex:1 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
"""


def _data_uri(path, fmt):
    """set_content(about:blank) 페이지에서는 file:// 글꼴이 차단돼(error) data URI 로 박아 넣는다."""
    b64 = base64.b64encode(Path(path).read_bytes()).decode('ascii')
    return f"data:font/{'otf' if fmt == 'opentype' else 'woff2'};base64,{b64}"


def font_css():
    """상단 @font-face — Pretendard 정적 OTF(800/700/600/500). 파일이 없으면 기존 가변 woff2 로 폴백."""
    rules = []
    for weight in sorted(FONT_STATIC, reverse=True):
        path = FONT_STATIC[weight]
        if path.exists():
            rules.append(
                "@font-face { font-family:'Pretendard'; font-style:normal; font-weight:%d; font-display:block; "
                "src:url('%s') format('opentype'); }" % (weight, _data_uri(path, 'opentype'))
            )
    if not rules and FONT.exists():
        rules.append(
            "@font-face { font-family:'Pretendard'; font-style:normal; font-weight:100 900; font-display:block; "
            "src:url('%s') format('woff2-variations'); }" % _data_uri(FONT, 'woff2')
        )
    return '\n'.join(rules)


# ── 반투명 글래스(v447) ─────────────────────────────────────────────────
# 뒤쪽 미드나잇 블루 그라데이션과 은은한 글로우가 비치는 유리 질감.
# 색 정체성은 태그 칩과 테두리의 옅은 색기로만 남기고, 바탕은 투명하게 비친다.
GLASS = {
    'card': (
        'background:linear-gradient(135deg,rgba(255,255,255,0.13) 0%,rgba(56,189,248,0.10) 16%,'
        'rgba(15,36,82,0.38) 48%,rgba(15,36,82,0.30) 100%);'
        'backdrop-filter:blur(10px) saturate(130%);-webkit-backdrop-filter:blur(10px) saturate(130%);'
        'border:1px solid rgba(148,197,255,0.32);'
        'box-shadow:inset 0 1px 0 rgba(255,255,255,0.20),0 14px 34px rgba(2,6,23,0.36);'
    ),
    'row': (
        'background:linear-gradient(120deg,rgba(255,255,255,0.11) 0%,rgba(15,36,82,0.36) 42%,'
        'rgba(15,36,82,0.28) 100%);'
        'backdrop-filter:blur(9px) saturate(130%);-webkit-backdrop-filter:blur(9px) saturate(130%);'
        'border:1px solid rgba(148,197,255,0.28);'
        'box-shadow:inset 0 1px 0 rgba(255,255,255,0.16),0 8px 22px rgba(2,6,23,0.26);'
    ),
    # 상자마다 옅게 남기는 색기(테두리) — 일정 앰버 · 뉴스 스카이 · 시세 그린
    'row_border': {
        'sched': 'border-color:rgba(251,191,36,0.38);',
        'news': 'border-color:rgba(56,189,248,0.38);',
        'market': 'border-color:rgba(74,222,128,0.38);',
    },
}

GLOWS = """
  <div style="position:absolute;left:4%;top:36%;width:620px;height:340px;background:radial-gradient(ellipse at 50% 50%,rgba(56,189,248,0.15),transparent 70%);"></div>
  <div style="position:absolute;left:0%;top:70%;width:720px;height:300px;background:radial-gradient(ellipse at 45% 50%,rgba(52,211,153,0.13),transparent 72%);"></div>
  <div style="position:absolute;left:26%;top:8%;width:620px;height:280px;background:radial-gradient(ellipse at 50% 50%,rgba(99,102,241,0.14),transparent 74%);"></div>
"""

STAGE_BAR = """
<div style="display:grid;grid-template-columns:repeat(8,1fr);gap:8px;margin-top:14px;">
  <div style="height:14px;border-radius:999px;background:#3b82f6;"></div>
  <div style="height:14px;border-radius:999px;background:#3b82f6;"></div>
  <div style="height:14px;border-radius:999px;background:#3b82f6;"></div>
  <div style="height:14px;border-radius:999px;background:#3b82f6;"></div>
  <div style="height:14px;border-radius:999px;background:#22c55e;box-shadow:0 0 14px rgba(34,197,94,0.75);"></div>
  <div style="height:14px;border-radius:999px;background:rgba(255,255,255,0.18);"></div>
  <div style="height:14px;border-radius:999px;background:rgba(255,255,255,0.18);"></div>
  <div style="height:14px;border-radius:999px;background:rgba(255,255,255,0.18);"></div>
</div>
"""


def build_html(today, sched, news, market, comic, path_d):
    # v521 — 날짜 배지(☀️ 12.22(화) 한 걸음 더)는 뺐다. 제목·사업단계 박스를 키워 시원하게
    # 배치하고, 오늘 날짜·요일은 카톡 카드 아래 설명(og:description)이 맡는다.
    sched_what = esc_attr(sched['what'] if sched else '다음 주요 일정 정리 중')
    sched_d = sched['dlabel'] if sched else ''
    sched_when = sched['when'] if sched else ''
    sched_tone = sched['tone'] if sched else '#94a3b8'

    news_title = esc_attr(news['title'])
    news_more = f"외 {news['others']}건" if news['others'] > 0 else ''

    market_text = esc_attr(market['text'])
    # '금정 84㎡ 6.54억' → 앞쪽 지역/면적과 뒤쪽 금액을 나눠 금액만 초록으로 강조
    m_price = re.match(r'^(.*?)\s(\S+억)$', market_text)
    if m_price:
        market_head, market_price = m_price.group(1), m_price.group(2)
    else:
        market_head, market_price = '', market_text
    comic_short = f"4컷만화 {comic['ep']}화" if comic.get('ep') else esc_attr(comic['text'])

    return f"""
<div style="width:{CARD_W}px;height:{CARD_H}px;background:radial-gradient(circle at 88% 12%,#1e40af 0%,#0b132b 55%,#050814 100%);color:#fff;padding:{PAD_Y}px {PAD_X}px;display:flex;flex-direction:column;justify-content:space-between;gap:12px;position:relative;overflow:hidden;">

  <div style="position:absolute;right:-90px;top:-130px;width:520px;height:520px;background:radial-gradient(circle,rgba(56,189,248,0.22),transparent 70%);border-radius:50%;"></div>
{GLOWS}

  <!-- 위 : 제목 + 현재 사업단계 (왼쪽) / 서금사5구역 경계 지도 + 타워 (오른쪽) -->
  <div style="display:flex;gap:20px;z-index:2;">

    <div style="flex:1 1 auto;min-width:0;display:flex;flex-direction:column;justify-content:center;">
      <h1 style="font-size:68px;font-weight:800;line-height:1.05;letter-spacing:-3.2px;white-space:nowrap;">
        서금사5구역 <span style="background:linear-gradient(90deg,#93c5fd,#5eead4,#6ee7b7);-webkit-background-clip:text;-webkit-text-fill-color:transparent;padding-bottom:2px;">오늘 아침 리포트</span>
      </h1>

      <div style="{GLASS['card']}border-radius:28px;padding:22px 26px 24px;margin-top:22px;">
        <div style="font-size:22px;font-weight:600;color:#4ade80;letter-spacing:-0.3px;line-height:1;">현재 사업단계</div>
        <div style="font-size:48px;font-weight:700;color:#ffffff;margin-top:10px;letter-spacing:-1.9px;line-height:1.12;white-space:nowrap;">사업시행계획 변경인가 진행 중</div>
        {STAGE_BAR}
      </div>
    </div>

    <!-- 오른쪽 : 박스 없이 배경에 녹아든 서금사5구역 경계 지도 + 아담한 49층 타워 4개 -->
    <div style="flex:0 0 336px;width:336px;position:relative;">
      <div style="position:absolute;left:50%;top:46px;transform:translateX(-50%);width:312px;height:220px;pointer-events:none;">
        <div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(56,189,248,0.22),transparent 68%);"></div>
        <svg viewBox="0 0 400 290" style="position:relative;width:100%;height:100%;opacity:0.95;">
          <defs>
            <linearGradient id="mapFill3" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.30"/>
              <stop offset="100%" stop-color="#34d399" stop-opacity="0.20"/>
            </linearGradient>
          </defs>
          <path d="{path_d}" fill="url(#mapFill3)" stroke="#7dd3fc" stroke-width="3.4" stroke-dasharray="8 6" stroke-linejoin="round"/>
        </svg>
      </div>
      <div style="position:absolute;top:0;right:0;background:rgba(56,189,248,0.20);border:1px solid rgba(125,211,252,0.5);border-radius:999px;padding:7px 15px;font-size:21px;font-weight:700;color:#e0f2fe;white-space:nowrap;letter-spacing:-0.5px;">3,802세대 · 최고 49층</div>
      <div style="position:absolute;left:0;right:0;bottom:0;display:flex;align-items:flex-end;justify-content:center;gap:10px;">
        <div class="win-grid" style="width:44px;height:118px;background-image:linear-gradient(rgba(255,255,255,0.40) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.30) 1px,transparent 1px),linear-gradient(180deg,#60a5fa,#1d4ed8);background-size:100% 16px,16px 100%,100% 100%;border-radius:6px 6px 0 0;box-shadow:inset -5px 0 9px rgba(0,0,0,0.22);"></div>
        <div class="win-grid" style="width:60px;height:164px;background-image:linear-gradient(rgba(255,255,255,0.40) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.30) 1px,transparent 1px),linear-gradient(180deg,#38bdf8,#0284c7);background-size:100% 16px,16px 100%,100% 100%;border-radius:6px 6px 0 0;position:relative;box-shadow:inset -6px 0 10px rgba(0,0,0,0.22);">
          <div style="position:absolute;top:-12px;left:50%;transform:translateX(-50%);width:4px;height:12px;background:#bae6fd;"></div>
        </div>
        <div class="win-grid" style="width:52px;height:138px;background-image:linear-gradient(rgba(255,255,255,0.40) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.30) 1px,transparent 1px),linear-gradient(180deg,#34d399,#059669);background-size:100% 16px,16px 100%,100% 100%;border-radius:6px 6px 0 0;box-shadow:inset -5px 0 9px rgba(0,0,0,0.22);"></div>
        <div class="win-grid" style="width:38px;height:100px;background-image:linear-gradient(rgba(255,255,255,0.40) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.30) 1px,transparent 1px),linear-gradient(180deg,#818cf8,#4f46e5);background-size:100% 16px,16px 100%,100% 100%;border-radius:6px 6px 0 0;box-shadow:inset -5px 0 9px rgba(0,0,0,0.22);"></div>
      </div>
    </div>
  </div>

  <!-- 아래 : 일정·뉴스·시세 3줄 (전체 폭 · 큰 글씨) -->
  <div style="display:flex;flex-direction:column;gap:10px;z-index:2;">
    <div style="{GLASS['row']}{GLASS['row_border']['sched']}border-radius:22px;padding:16px 22px;display:flex;align-items:center;gap:14px;">
      <span class="tag" style="background:#FBBF24;">일정</span>
      <span class="ell" data-fit data-full="{sched_what}" style="font-size:40px;font-weight:700;color:#ffffff;letter-spacing:-1.3px;">{sched_what}</span>
      <span style="font-size:40px;font-weight:800;color:{sched_tone};white-space:nowrap;letter-spacing:-1.1px;">{sched_d}</span>
      <span style="font-size:26px;color:#cbd5e1;font-weight:500;white-space:nowrap;">{sched_when}</span>
    </div>
    <div style="{GLASS['row']}{GLASS['row_border']['news']}border-radius:22px;padding:16px 22px;display:flex;align-items:center;gap:14px;">
      <span class="tag" style="background:#38BDF8;">뉴스</span>
      <span class="ell" data-fit="hard" data-full="{news_title}" style="font-size:40px;font-weight:700;color:#ffffff;letter-spacing:-1.3px;">{news_title}</span>
      <span style="font-size:26px;font-weight:600;color:#7dd3fc;white-space:nowrap;">{news_more}</span>
    </div>
    <div style="{GLASS['row']}{GLASS['row_border']['market']}border-radius:22px;padding:16px 22px;display:flex;align-items:center;gap:14px;">
      <span class="tag" style="background:#4ADE80;">시세</span>
      <span style="font-size:40px;font-weight:700;color:#ffffff;white-space:nowrap;letter-spacing:-1.3px;">{market_head} <b style="font-weight:800;color:#4ADE80;">{market_price}</b></span>
      <span style="margin-left:auto;background:rgba(255,255,255,0.10);border:1px solid rgba(226,232,240,0.28);border-radius:999px;padding:7px 16px;font-size:24px;color:#e2e8f0;font-weight:600;white-space:nowrap;letter-spacing:-0.4px;">{comic_short}</span>
    </div>
  </div>
</div>
"""


def render(html_body, out_path):
    from playwright.sync_api import sync_playwright

    css = BASE_CSS.replace('FONT_RULES', font_css())
    doc = ("<!doctype html><html lang='ko'><head><meta charset='utf-8'>"
           f'<style>{css}</style></head><body>{html_body}</body></html>')
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(args=['--font-render-hinting=none'])
        page = browser.new_page(viewport={'width': CARD_W, 'height': CARD_H}, device_scale_factor=1)
        page.set_content(doc, wait_until='load')
        try:
            page.evaluate("document.fonts.ready.then(() => true)")
        except Exception:
            pass
        page.wait_for_timeout(260)
        page.evaluate(FIT_JS)
        page.wait_for_timeout(60)
        page.screenshot(path=str(out_path), clip={'x': 0, 'y': 0, 'width': CARD_W, 'height': CARD_H})
        browser.close()


def update_html(index_path, stamp, today=None):
    """index.html 의 og:image ?v=·카드 크기(1200×630)와 설명 메타의 날짜·요일을 맞춘다.

    v521 — og:description · twitter:description · meta name="description" 의 앞머리
    `12월 22일(화) ·` 도 매일 아침 07:00 실행 때 오늘 날짜로 자동 갱신한다.
    """
    html = index_path.read_text(encoding='utf-8')
    new = html
    # v484 — 호스트(vercel.app / github.io 하위 경로)는 그대로 두고 ?v= 값만 바꾼다
    pat = re.compile(r'(https://[^"\s]+?/assets/og-card-v3\.png)\?v=[0-9A-Za-z-]+')
    n = len(pat.findall(html))
    if n == 0:
        warn('index.html 에서 og-card-v3.png?v= 주소를 찾지 못했습니다')
    new = pat.sub(lambda m: m.group(1) + '?v=' + stamp, new)
    # 카톡이 카드 비율을 정확히 잡도록 width/height 메타도 카드 크기로
    dims = {r'og:image:width': str(CARD_W), r'og:image:height': str(CARD_H)}
    for prop, val in dims.items():
        new = re.sub(r'(<meta property="' + re.escape(prop) + r'" content=")\d+(")',
                     lambda m: m.group(1) + val + m.group(2), new)
    # v521 — 설명 첫머리의 날짜·요일을 오늘로 (카톡 카드 아래 2줄 설명)
    desc_n = 0
    if today is not None:
        desc = esc_attr(og_description(today))
        for meta_pat in (
            r'(<meta name="description" content=")[^"]*(")',
            r'(<meta property="og:description" content=")[^"]*(")',
            r'(<meta name="twitter:description" content=")[^"]*(")',
        ):
            new, k = re.subn(meta_pat, lambda m: m.group(1) + desc + m.group(2), new)
            desc_n += k
        if desc_n < 3:
            warn(f'index.html 설명 메타를 {desc_n}곳만 찾았습니다(3곳 기대)')
    if new != html:
        index_path.write_text(new, encoding='utf-8')
    return n, (new != html), desc_n


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--date', help='기준일 YYYY-MM-DD (기본: 한국 시간 오늘)')
    ap.add_argument('--out', default=str(OUT_DEFAULT))
    ap.add_argument('--tag', help='index.html ?v= 값 (기본: 실행 시각 KST YYYYMMDD-HHMM · 직접 지정하면 그대로 사용)')
    ap.add_argument('--no-update-html', action='store_true', help='index.html ?v= 갱신 생략')
    ap.add_argument('--json', action='store_true', help='결과 요약을 JSON 으로 출력')
    ap.add_argument('--dry-run', action='store_true', help='이미지 없이 데이터만 확인')
    args = ap.parse_args()

    if args.date:
        today = datetime.strptime(args.date, '%Y-%m-%d').date()
    else:
        today = datetime.now(KST).date()

    index_path = SITE / 'index.html'
    index_html = index_path.read_text(encoding='utf-8')
    sched = read_schedule(index_html, today)
    news = pick_news()
    market = read_market(today)
    comic = read_comic()

    summary = {'date': today.isoformat(), 'schedule': sched, 'news': news,
               'market': market, 'comic': comic, 'size': f'{CARD_W}x{CARD_H}', 'out': args.out}

    if not args.dry_run:
        ensure_chromium_libs()
        path_d = read_polygon(400, 290, 24)
        html_body = build_html(today, sched, news, market, comic, path_d)
        out_path = Path(args.out).resolve()
        out_path.parent.mkdir(parents=True, exist_ok=True)
        render(html_body, out_path)
        summary['out'] = str(out_path)
        summary['bytes'] = out_path.stat().st_size

        if not args.no_update_html:
            # v524 — 카톡 CDN 이 같은 ?v= 주소에 캐시된 옛 이미지를 계속 물고 오지 않도록
            # 기본 태그를 실행 시각(KST)까지 붙인 YYYYMMDD-HHMM 으로 매 실행마다 새로 만든다.
            stamp = args.tag or datetime.now(KST).strftime('%Y%m%d-%H%M')
            n, changed, desc_n = update_html(index_path, stamp, today)
            summary['html_updated'] = n
            summary['html_v'] = stamp
            summary['desc_updated'] = desc_n
            summary['description'] = og_description(today)

    if args.dry_run or args.json:
        print(json.dumps(summary, ensure_ascii=False, indent=2 if args.dry_run else None))
    else:
        print(f"[og-card] {today.isoformat()} {summary['bytes']:,}B {CARD_W}×{CARD_H} → {out_path}")
        print(f"[og-card] 일정 {sched['dlabel'] if sched else '-'} {sched['what'] if sched else ''}")
        print(f"[og-card] 뉴스 {news['title'][:40]} (총 {news['total']}건)")
        print(f"[og-card] {market['text']} · {comic['text']}")
        if 'html_v' in summary:
            print(f"[og-card] index.html ?v={summary.get('html_v')} · og:image {summary.get('html_updated')}곳 · 설명 메타 {summary.get('desc_updated')}곳")
            print(f"[og-card] 설명: {summary.get('description')}")
        else:
            print('[og-card] index.html 갱신 생략 (--no-update-html)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
