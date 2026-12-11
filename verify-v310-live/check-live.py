#!/usr/bin/env python3
"""v310 라이브 검증 — 390×844 모바일 뷰포트.

① 핵심 수치에 '예상 안전마진' 포함 · '단지 정보. 숫자로 보기.' 없음
② '총회·사무실 배포용 / A4 한 장 요약' 없음
③ '단톡방 1장 요약' 없음
④ 스크롤해도 상단 플로팅 알약(6억 2,500만 · D-19 · 4/8) 없음
⑤ 태그 카드 클릭 → 확인 화면 이동
⑥ 속보 띠에 '28개월' 없음 · '공지. 놓치면 안 되는 소식.'/'우리 구역. 오늘 올라온 이야기.' 없음
+ 콘솔 오류 0 · 가로 넘침 0
"""
import json, pathlib, sys, time
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "https://seogeumsa5-guide.vercel.app/"
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else pathlib.Path("verify-v310-live/live")
OUT.mkdir(parents=True, exist_ok=True)
rep = {}

with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    pg = ctx.new_page()
    pg.add_init_script("try{localStorage.setItem('sg5_brief_intro_v1','1');}catch(e){}")
    errs, cerrs, fails = [], [], []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.on("console", lambda m: cerrs.append(m.text[:200]) if m.type == "error" else None)
    pg.on("response", lambda r: fails.append("HTTP%d %s" % (r.status, r.url[:90])) if r.status >= 400 else None)
    pg.goto(URL, wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_timeout(11000)

    rep["build"] = pg.evaluate("() => window.SG5_BUILD_VERSION || null")

    # ① 핵심 수치 + 안전마진
    rep["stats"] = pg.evaluate("""() => {
      const home = document.getElementById('pane-home');
      const cards = [...document.querySelectorAll('#apNumbers .ap-card')];
      const margin = cards.find(c => (c.querySelector('.ap-tag')||{}).textContent === '예상 안전마진');
      const r = margin ? margin.getBoundingClientRect() : null;
      return {
        anStatsInDom: !!document.querySelector('#pane-home .an-stats'),
        text: (home.innerText||'').includes('숫자로 보기'),
        tags: cards.map(c => (c.querySelector('.ap-tag')||{}).textContent),
        margin: margin ? { num: (margin.querySelector('.ap-num')||{}).textContent,
                           line: (margin.querySelector('.ap-line')||{}).textContent,
                           w: Math.round(r.width), gridColumn: getComputedStyle(margin).gridColumn } : null,
        ov: document.documentElement.scrollWidth - innerWidth
      };
    }""")
    pg.evaluate("() => document.getElementById('apNumbers').scrollIntoView({block:'center'})")
    pg.wait_for_timeout(1000)
    pg.screenshot(path=str(OUT / "1-core-stats.png"))

    # ②③⑥ 카드 삭제 상태
    rep["gone"] = pg.evaluate("""() => {
      const t = document.getElementById('pane-home').innerText || '';
      const bar = document.getElementById('sg5TickerBar');
      const tk = bar ? [...bar.querySelectorAll('.sg5tk-item')].map(e => e.innerText.replace(/\\s+/g,' ')) : [];
      return {
        a4: !!document.getElementById('sg5A4Brief'), a4Text: t.includes('A4 한 장 요약'),
        share: !!document.getElementById('sg5ShareCard'), shareText: t.includes('단톡방 1장 요약'),
        notice: !!document.getElementById('anNotice'), noticeText: t.includes('놓치면 안 되는 소식'),
        feed: !!document.getElementById('phFeed'), feedText: t.includes('오늘 올라온 이야기'),
        ticker: tk, ticker28: tk.some(x => x.includes('28개월')),
        noticeData: (() => { const d=document.getElementById('sg5NoticeData'); return d ? {hidden:d.hidden, months:(document.getElementById('anDelayMonths')||{}).textContent} : null; })()
      };
    }""")

    # ④ 스크롤 후 상단 알약
    pg.evaluate("() => document.getElementById('apNumbers').scrollIntoView({block:'start'})")
    pg.wait_for_timeout(400)
    for _ in range(2):
        pg.mouse.wheel(0, 900)
        pg.wait_for_timeout(700)
    rep["scrollY"] = pg.evaluate("() => window.pageYOffset")
    rep["capsule"] = pg.evaluate("""() => {
      const el = document.getElementById('sg5StickyKpiCapsule');
      const pills = [...document.querySelectorAll('body *')].filter(e => {
        const cs = getComputedStyle(e);
        if (cs.position !== 'fixed' || cs.display === 'none' || parseFloat(cs.opacity) < 0.05) return false;
        const r = e.getBoundingClientRect();
        return r.top > 40 && r.top < 170 && r.height > 20 && r.height < 70 && r.width > 90;
      }).map(e => (e.id || String(e.className).slice(0,24)) + '@' + Math.round(e.getBoundingClientRect().top));
      return { inDom: !!el, fixedPills: pills, hasD19: document.body.innerText.includes('D-19 · 4/8') };
    }""")
    pg.screenshot(path=str(OUT / "4-scrolled.png"))

    # ⑤ 태그 카드 클릭
    def tag_click(go, after, name):
        sel = '#v252TagList .v252-tagcard[data-v252go="%s"]' % go
        if after:
            sel += '[data-v252after="%s"]' % after
        pg.evaluate("(sel) => { const c=document.querySelector(sel); if(c) c.scrollIntoView({block:'center'}); }", sel)
        pg.wait_for_timeout(700)
        info = pg.evaluate("""(sel) => { const c=document.querySelector(sel); if(!c) return null;
            const l=c.querySelector('.v252-taggo');
            return {goLabel: l?l.innerText.replace(/\\s+/g,' ').trim():null, title: c.querySelector('.v252-tagcard-h b').innerText}; }""", sel)
        if info is None:
            return {"err": "no card " + sel}
        pg.screenshot(path=str(OUT / ("5-tag-%s-before.png" % name)))
        pg.evaluate("(sel) => { const c=document.querySelector(sel); if(c) c.click(); }", sel)
        pg.wait_for_timeout(1900)
        res = pg.evaluate("""() => {
          const tab = document.body.getAttribute('data-rv-tab') || 'home';
          const vis = [...document.querySelectorAll('section[id]')].filter(s => {
            const r = s.getBoundingClientRect();
            return r.height > 60 && r.top > -80 && r.top < 280 && getComputedStyle(s).display !== 'none';
          }).map(s => s.id).slice(0,3);
          const sub = [...document.querySelectorAll('.rv-subpane')].filter(p => p.getBoundingClientRect().height > 0).map(p => p.id);
          return { tab, atTop: vis, sub,
                   hakgunOpen: (() => { const b=document.getElementById('umHakgunBtn'); return b?b.getAttribute('aria-expanded'):null; })(),
                   stationOn: (() => { const b=document.querySelector('[data-um-layer=\\"station\\"]'); return b?b.getAttribute('aria-pressed'):null; })() };
        }""")
        res.update(info)
        pg.screenshot(path=str(OUT / ("5-tag-%s-after.png" % name)))
        return res

    rep["tagCards"] = {}
    for go, after, name in [("location", "station", "traffic"), ("location", "edu", "school"),
                            ("sun3d", "", "sun"), ("progress", "", "product"), ("safetyMargin", "", "biz")]:
        rep["tagCards"][name] = tag_click(go, after, name)

    rep["console"] = {"pageerror": errs, "consoleError": cerrs[:6], "http4xx": sorted(set(fails))[:8]}
    b.close()

print(json.dumps(rep, ensure_ascii=False, indent=1))
