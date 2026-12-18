#!/usr/bin/env python3
"""
오늘의 신문 '부동산·사회' 추가 4건 + '국제' 4건을 공개 RSS에서 추출해
data/extra-news.json 에 저장한다 (v465, 품질·지역 필터 v477).

v477 — 사용자 기준(2026-12-19): 부산·울산·경남권 또는 전국 공통 기사만,
  본문 3문단·핵심 포인트 3개·`...`/`…` 로 끊기지 않은 온전한 기사만 싣는다.
  RSS 한 줄 요약(body 1문장)처럼 기준을 못 채우는 후보는 버린다(섹션이 비면 sections: []).

- 부동산·사회 4건: 연합뉴스 경제 RSS + 서울경제 부동산 RSS에서
  부동산·재개발·정비사업·분양·청약·아파트·주택·전월세·주담대 관련 최신 기사를 고른다.
- 국제 4건: 연합뉴스 세계 RSS (api/extra-news.js 와 같은 규칙).
- Google Apps Script(?type=news) 오늘 기사 제목·URL과 겹치지 않게 중복을 제거한다.
- GitHub Pages(정적 호스팅)와 Vercel API 어느 쪽에서도 같은 형식으로 읽는다:
    { "ok": true, "date": "YYYY-MM-DD",
      "sections": [ { "name": "부동산·사회", "items": [4건] },
                    { "name": "국제", "items": [4건] } ] }

사용법:
    python3 scripts/update_extra_news.py
"""

import html
import json
import re
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TARGET = ROOT / "data" / "extra-news.json"

GAS_NEWS_ENDPOINT = (
    "https://script.google.com/macros/s/"
    "AKfycbykghdtMtP18IjzlCkKX2qNNZH6DLgEjr4Hs8RhXcrSswK_bVDXsRWTaIfRS8-om7SN/"
    "exec?type=news"
)

KST = timezone(timedelta(hours=9))
UA = "Mozilla/5.0 (compatible; SG5NewsBot/1.0)"

FEEDS = {
    "yna_economy": ("https://www.yna.co.kr/rss/economy.xml", "연합뉴스"),
    "sedaily_realty": ("https://www.sedaily.com/rss/realestate", "서울경제"),
    "yna_international": ("https://www.yna.co.kr/rss/international.xml", "연합뉴스"),
}

REALTY_KW = re.compile(
    r"부동산|재개발|재건축|정비사업|정비구역|정비계획|도시정비|재정비|분양|청약|아파트|주택|"
    r"전세|월세|전월세|월셋값|전셋값|주담대|주택담보|토지거래|토허|입주권|분담금|이주비|"
    r"리모델링|관리처분|공시지가|매매가|집값|임대주택|가로주택|소규모재건축|오피스텔|"
    r"분양가|청약통장|재초환|주택연금|보유세|재산세|종부세|취득세|양도세|집슐랭|대단지|"
    r"주거|공급대책|주택공급|세대주택|가구"
)

NOISE_RE = re.compile(
    r"^\[?(?:인사|부고|동정|알림|정정|사고|지면뉴스)\]?|헤드라인|화재|기부|기탁|나눔|헌혈|"
    r"연탄|개인정보|온정|봉사|어르신|채용|축제|포럼|컨퍼런스|협약식|수상|자율주행|무인주행|"
    r"세계유산|데이터센터|국가간선도로|고속도로|어린이재단"
)

# 국제 기사 거르기 — api/extra-news.js 와 같은 규칙
INTL_SKIP_RE = re.compile(r"^(?:\[?(?:오늘의\s*)?날씨\]?|세계의\s*날씨|\[?(?:부고|인사|알림)\]?)", re.I)

# v468 — 부산·울산·경남권이 아닌 다른 시·도 개별 지자체(시·군·구) 단신 거르기
#  예: "고양시, 백송마을 특별정비구역 지정 고시", "강북구 '정비사업 민간합동자문단' 출범", "전주시, 내년 청년·저소득층 주거안전망 강화한다"
#  부산·울산·경남권 기사와 전국 공통 정책·시장 흐름 기사는 그대로 둔다.
OUR_REGION_RE = re.compile(
    r"부산|울산|경남|창원|김해|양산|진주|거제|통영|사천|밀양|함안|창녕|남해|하동|산청|함양|거창|합천"
)
LOCAL_BRIEF_HEAD_RE = re.compile(
    r"^([가-힣]{1,4}(?:특별시|광역시|특별자치시|특별자치도|시|군|구))"
    r"\s*(?:[,·]\s*|['‘“]|(?:는|은|가|이)\s)"
)
NON_PLACE_HEAD_RE = re.compile(r"(?:증시|도시)$")
LOCAL_GOV_ACTOR_RE = re.compile(r"구청장|군수|구청|군청|시청")

# v477 — 부산·울산·경남권이 아닌 타 시·도(서울·경기·수도권 등) 기사 거르기
#  예: "'압구정 현대' 계승 압구정3구역 통합심의…", "서울 전역·경기 12개 지역 토허구역 6개월 연장"
#  부산·울산·경남권이 언급된 기사는 이 검사로 거르지 않는다.
OTHER_REGION_RE = re.compile(
    r"서울|경기(?:도)?|인천|대구|대전|광주|세종|제주|강원|충북|충남|전북|전남|경북|"
    r"강남구|서초구|송파구|용산구|마포구|성동구|광진구|노원구|압구정|여의도|잠실|목동|"
    r"분당|판교|수원|용인|고양|성남|부천|안양|산본|평촌|미사강변"
)

# v477 — 1~2줄 단신·잘린 본문 차단(본문 3문단 미만, `...`/끝이 `…`인 잘린 본문, 핵심 포인트 3개 미만)
#  (제목·요약의 중간 `…`는 언론사 헤드라인 표기라 통과시키고, `...` 또는 끝이 `…`인 경우만 잘린 본문으로 본다)
TRUNC_RE = re.compile(r"\.{3,}")
ELLIPSIS_TAIL_RE = re.compile(r"…\s*$")
MIN_BODY_PARAS = 3
MIN_POINTS = 3


def is_truncated_text(text):
    s = str(text or "")
    return bool(TRUNC_RE.search(s) or ELLIPSIS_TAIL_RE.search(s))


def is_out_of_region_brief(it):
    """다른 시·도 개별 지자체(시·군·구)·타 지역 단신이면 True. 부산·울산·경남권은 False."""
    title = str(it.get("title") or "").strip()
    summary = str(it.get("summary") or "")
    blob = title + " " + summary
    if OUR_REGION_RE.search(blob):
        return False
    if OTHER_REGION_RE.search(blob):
        return True
    m = LOCAL_BRIEF_HEAD_RE.search(title)
    if m and not NON_PLACE_HEAD_RE.search(m.group(1)):
        return True
    return bool(LOCAL_GOV_ACTOR_RE.search(title)) and bool(
        re.search(r"[가-힣]{1,4}(?:시|군|구)", title)
    )


def is_incomplete_or_brief(it):
    """공개 item이 부실(3문단 미만·`...`/`…`로 끊김·포인트 3개 미만)이면 True."""
    body = [str(p).strip() for p in (it.get("body") or []) if str(p).strip()]
    if len(body) < MIN_BODY_PARAS:
        return True
    if any(is_truncated_text(p) for p in body):
        return True
    if is_truncated_text(it.get("summary") or ""):
        return True
    points = [str(p).strip() for p in (it.get("points") or []) if str(p).strip()]
    if len(points) < MIN_POINTS:
        return True
    return False


def fetch(url, timeout=15):
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": UA,
            "Accept": "application/rss+xml, application/xml, text/xml, application/json, text/html;q=0.8, */*;q=0.5",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as res:
        raw = res.read()
        charset = res.headers.get_content_charset() or "utf-8"
    return raw.decode(charset, errors="replace")


def decode_cdata(value):
    s = str(value or "").strip()
    m = re.match(r"^<!\[CDATA\[([\s\S]*?)\]\]>$", s)
    if m:
        s = m.group(1)
    s = html.unescape(s)
    s = s.replace("\u00a0", " ").replace("\u3000", " ")
    return s.strip()


def extract_tag(block, tag):
    m = re.search(r"<" + tag + r"(?:\s[^>]*)?>([\s\S]*?)</" + tag + r">", block, re.I)
    return decode_cdata(m.group(1)) if m else ""


def strip_tags(text):
    return re.sub(r"<[^>]+>", " ", str(text or ""))


def clean_yna_desc(desc):
    s = strip_tags(desc)
    s = re.sub(r"^\s*\([^)]{1,24}연합뉴스\)\s*(?:[^=]{1,30}=\s*)?", "", s)
    s = re.sub(r"^\s*\([^)]{1,24}=연합뉴스\)\s*", "", s)
    s = re.sub(r"\s+", " ", s)
    return s.strip()


def parse_pub_date(raw):
    if not raw:
        return None
    try:
        dt = parsedate_to_datetime(raw)
        if dt is None:
            return None
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=KST)
        return dt.astimezone(KST)
    except Exception:
        return None


def parse_rss(xml, feed_key):
    source_name = FEEDS[feed_key][1]
    out = []
    for block in re.findall(r"<item>([\s\S]*?)</item>", xml, re.I):
        title = extract_tag(block, "title")
        url = extract_tag(block, "link")
        desc_raw = extract_tag(block, "description")
        pub_raw = extract_tag(block, "pubDate")
        media = re.search(r"<media:content[^>]+url=[\"']([^\"']+)[\"']", block, re.I)
        image = decode_cdata(media.group(1)) if media else ""
        if not title or not url:
            continue
        pub = parse_pub_date(pub_raw) or datetime.now(KST)
        summary = clean_yna_desc(desc_raw) if feed_key.startswith("yna_") else strip_tags(desc_raw).strip()
        summary = re.sub(r"\s+", " ", summary)
        out.append(
            {
                "feed": feed_key,
                "source_name": source_name,
                "title": re.sub(r"\s+", " ", title).strip(),
                "url": url.strip(),
                "summary": summary,
                "image": image,
                "pub": pub,
                "date_kst": pub.astimezone(KST).date(),
            }
        )
    return out


# ── 중복 판정 ────────────────────────────────────────────────────────
def norm_url(url):
    s = str(url or "").strip().lower()
    s = re.sub(r"^https?://", "", s)
    s = re.sub(r"^www\.", "", s)
    s = re.sub(r"[?#].*$", "", s)
    return s.rstrip("/")


def norm_title(title):
    s = str(title or "")
    s = re.sub(r"^\s*\[[^\]]{1,14}\]\s*", " ", s)
    s = re.sub(r"\(\s*(?:종합|속보|[1-3]보|상보|확대)\s*\)", " ", s)
    s = re.sub(r"^\s*(?:종합|속보|[1-3]보)\s*", " ", s)
    return re.sub(r"[^0-9a-zA-Z가-힣]", "", s).lower()


def _bigrams(s):
    return {s[i : i + 2] for i in range(len(s) - 1)} if len(s) > 1 else ({s} if s else set())


def title_similar(a, b):
    na, nb = norm_title(a), norm_title(b)
    if not na or not nb:
        return False
    if na == nb:
        return True
    if len(na) >= 12 and len(nb) >= 12 and (na in nb or nb in na):
        return True
    ga, gb = _bigrams(na), _bigrams(nb)
    if not ga or not gb:
        return False
    return (len(ga & gb) / len(ga | gb)) >= 0.72


# ── 기사 본문 메타(요약·사진) 보완 ─────────────────────────────────────
def fetch_article_meta(url, title=""):
    """기사 HTML의 og:description / description / og:image 를 뽑는다. 실패하면 빈 값."""
    meta = {"summary": "", "image": ""}
    try:
        page = fetch(url, timeout=10)
    except Exception:
        return meta
    attrs = {}
    for tag in re.findall(r"<meta\b[^>]*>", page, re.I):
        key_m = re.search(r"(?:property|name|itemprop)\s*=\s*[\"']([^\"']+)[\"']", tag, re.I)
        val_m = re.search(r"content\s*=\s*[\"']([^\"']*)[\"']", tag, re.I)
        if not key_m or not val_m:
            continue
        attrs.setdefault(key_m.group(1).strip().lower(), html.unescape(val_m.group(1)).strip())
    desc = ""
    for key in ("og:description", "description", "twitter:description"):
        cand = attrs.get(key) or ""
        if not cand:
            continue
        cand = re.sub(r"\s+", " ", strip_tags(cand)).strip()
        # 제목과 똑같은 설명(og:description 이 제목인 언론사)은 건너뛰고 다음 설명을 쓴다
        if cand and norm_title(cand) != norm_title(title):
            desc = cand
            break
    meta["summary"] = desc
    img = attrs.get("og:image") or attrs.get("twitter:image") or ""
    if img:
        meta["image"] = img
    return meta


def enrich_items(items, limit=8):
    """요약이나 사진이 비어 있는 기사만 최대 limit건까지 원문 메타로 채운다."""
    targets = [it for it in items if (not it["summary"] or not it["image"])][:limit]
    if not targets:
        return
    def run(it):
        return it, fetch_article_meta(it["url"], it.get("title", ""))
    with ThreadPoolExecutor(max_workers=4) as pool:
        for it, meta in pool.map(run, targets):
            if meta["summary"] and not it["summary"]:
                it["summary"] = meta["summary"]
            if meta["image"] and not it["image"]:
                it["image"] = meta["image"]


# ── GAS 오늘 기사와 겹치지 않게 ───────────────────────────────────────
def fetch_gas_seen():
    urls, titles = set(), []
    try:
        data = json.loads(fetch(GAS_NEWS_ENDPOINT, timeout=25))
    except Exception as exc:
        print(f"[warn] GAS endpoint 비교 생략: {exc}", file=sys.stderr)
        return urls, titles
    for sec in data.get("sections", []) or []:
        for it in (sec or {}).get("items", []) or []:
            if not isinstance(it, dict):
                continue
            if it.get("url"):
                urls.add(norm_url(it["url"]))
            if it.get("title"):
                titles.append(str(it["title"]))
    return urls, titles


def pick_items(candidates, count, today, seen_urls=None, seen_titles=None):
    seen_urls = seen_urls or set()
    seen_titles = seen_titles or []

    def dupe_external(it):
        if norm_url(it["url"]) in seen_urls:
            return True
        return any(title_similar(it["title"], t) for t in seen_titles)

    pool = [it for it in candidates if not dupe_external(it)]
    today_items = sorted([it for it in pool if it["date_kst"] == today], key=lambda x: x["pub"], reverse=True)
    older_items = sorted([it for it in pool if it["date_kst"] != today], key=lambda x: x["pub"], reverse=True)

    picks = []
    for it in today_items + older_items:
        if any(norm_url(it["url"]) == norm_url(p["url"]) for p in picks):
            continue
        if any(title_similar(it["title"], p["title"]) for p in picks):
            continue
        picks.append(it)
        if len(picks) >= count:
            break
    return picks


def to_public_item(it):
    dot = it["date_kst"].strftime("%Y.%m.%d")
    summary = it.get("summary") or ""
    return {
        "title": it["title"],
        "summary": summary,
        "source": f"{it['source_name']} · {dot}",
        "url": it["url"],
        "image": it.get("image") or "",
        "body": [summary] if summary else [],
        "points": [],
    }


def main():
    today = datetime.now(KST).date()
    feeds = {}
    for key, (url, _label) in FEEDS.items():
        try:
            feeds[key] = parse_rss(fetch(url, timeout=15), key)
        except Exception as exc:
            print(f"[warn] {key} RSS 실패: {exc}", file=sys.stderr)
            feeds[key] = []

    # ── 부동산·사회 후보 ──
    realty_pool = []
    eco_items = feeds.get("yna_economy", [])
    sed_items = feeds.get("sedaily_realty", [])
    for it in eco_items:
        if INTL_SKIP_RE.search(it["title"]) or NOISE_RE.search(it["title"]):
            continue
        if is_out_of_region_brief(it):
            continue
        if not REALTY_KW.search(it["title"] + " " + it["summary"]):
            continue
        realty_pool.append(it)

    # 서울경제 부동산면은 카테고리 자체가 부동산이라, 노이즈만 빼고 요약을 채워 판정한다.
    sed_realty = [it for it in sed_items if not NOISE_RE.search(it["title"])]
    enrich_items(sed_realty[:10], limit=10)
    for it in sed_realty:
        if is_out_of_region_brief(it):
            continue
        if REALTY_KW.search(it["title"] + " " + it["summary"]):
            realty_pool.append(it)

    # 제목에 부동산 단서가 없던 서울경제 기사는 요약에서 걸러진 뒤일 수 있어 한 번 더 보완
    enrich_items([it for it in realty_pool if not it["summary"] or not it["image"]], limit=6)

    gas_urls, gas_titles = fetch_gas_seen()
    realty_picks = pick_items(realty_pool, 4, today, gas_urls, gas_titles)

    # ── 국제 후보 ──
    intl_pool = []
    for it in feeds.get("yna_international", []):
        if INTL_SKIP_RE.search(it["title"]):
            continue
        if len(it["summary"]) < 15:
            continue
        intl_pool.append(it)
    intl_picks = pick_items(intl_pool, 4, today, gas_urls, gas_titles)
    enrich_items([it for it in intl_picks if not it["image"]], limit=4)

    # v477 — RSS 한 줄 요약(1문장)은 3문단·포인트 3개·잘림 없음 기준을 못 채우므로 싣지 않는다.
    def quality_items(picks):
        kept = []
        for it in picks:
            pub = to_public_item(it)
            if is_out_of_region_brief(pub) or is_incomplete_or_brief(pub):
                print(f"[skip] 기준 미달: {pub['title']}", file=sys.stderr)
                continue
            kept.append(pub)
        return kept

    sections = []
    realty_public = quality_items(realty_picks)
    intl_public = quality_items(intl_picks)
    if realty_public:
        sections.append({"name": "부동산·사회", "items": realty_public})
    if intl_public:
        sections.append({"name": "국제", "items": intl_public})

    payload = {"ok": True, "date": today.isoformat(), "sections": sections}
    TARGET.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    for sec in sections:
        print(f"## {sec['name']} ({len(sec['items'])})")
        for it in sec["items"]:
            print(f"  - {it['source']} | {it['title']}")
            print(f"    {it['url']}")
    print(f"wrote {TARGET.relative_to(ROOT)} ({today.isoformat()})")


if __name__ == "__main__":
    main()
