#!/usr/bin/env python3
"""v312 라이브 검증 — https://seogeumsa5-guide.vercel.app (390×844)
① v312 반영 · ② 불필요 카드 3종 없음 · ③ 지도 탭 → 처음부터 전체화면 통합 지도
④ 구역 클릭 → 재개발닷컴식 상세 · ⑤ 다른 탭 → 지도 닫힘 · ⑥ 콘솔 오류 0 · 가로 넘침 0
"""
import json, os, pathlib, time
from playwright.sync_api import sync_playwright

LIB = os.environ.get("LD_LIBRARY_PATH", "")
os.environ["LD_LIBRARY_PATH"] = "/workspace/libs/root/usr/lib/x86_64-linux-gnu" + ((":" + LIB) if LIB else "")

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE / "live"
OUT.mkdir(parents=True, exist_ok=True)
URL = "https://seogeumsa5-guide.vercel.app/index.html?live=%d" % int(time.time())

rep = {"url": URL}
errs, pgs = [], []
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True,
                        has_touch=True, locale="ko-KR",
                        user_agent="Mozilla/5.0 (Linux; Android 14; SM-S928N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Mobile Safari/537.36")
    pg = ctx.new_page()
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: pgs.append(str(e)))
    pg.goto(URL, wait_until="load", timeout=60000)
    pg.wait_for_timeout(5000)
    rep["build"] = pg.evaluate("() => window.SG5_BUILD_VERSION")
    rep["cards"] = pg.evaluate("""() => ({
      tools: !!document.getElementById('v255Tools'),
      today3: (document.body.innerText.match(/오늘 3줄/g)||[]).length,
      weekly: !!document.getElementById('sg5WeeklyCardBtn'),
      weeklyTxt: (document.body.innerText.match(/주간 3줄 요약 카톡 카드/g)||[]).length,
      stackCards: document.querySelectorAll('#v234Track .v234-scard').length,
      stackDots: document.querySelectorAll('#v234Dots .v234-dot').length,
      stackAria: [...document.querySelectorAll('#v234Track .v234-scard')].map(e=>e.getAttribute('aria-label'))
    })""")
    rep["staged"] = pg.evaluate("""() => { const c=document.querySelector('.um-card'); const r=c.getBoundingClientRect();
      return {parent:c.parentElement.tagName, w:Math.round(r.width), h:Math.round(r.height), op:getComputedStyle(c).opacity}; }""")
    pg.screenshot(path=str(OUT / "live-1-home.png"))

    t0 = time.time()
    pg.click('.rv-tab[data-nav-action="map"]')
    pg.wait_for_selector(".um-card.is-fs", timeout=8000)
    rep["openMs"] = round((time.time() - t0) * 1000)
    pg.wait_for_timeout(2600)
    rep["fs"] = pg.evaluate("""() => {
      const c=document.querySelector('.um-card'); const r=c.getBoundingClientRect();
      const m=window.SG5_RG&&window.SG5_RG.map;
      return { isFs:true, box:{w:Math.round(r.width),h:Math.round(r.height)}, zoom:m?m.getZoom():null,
        labels:document.querySelectorAll('#rgMap .um-zlab').length,
        pins:document.querySelectorAll('#rgMap .um-zpin').length,
        siteMarker: !!(window.SG5_RG&&window.SG5_RG.siteMarker&&m&&m.hasLayer(window.SG5_RG.siteMarker)),
        layers: window.SG5_RG?Object.keys(window.SG5_RG.layers).filter(k=>m&&m.hasLayer(window.SG5_RG.layers[k])):[],
        tabsGone: !document.getElementById('umTabSite')&&!document.getElementById('umTabBusan'),
        bar:(document.getElementById('umBarNote')||{}).textContent,
        overflow: document.documentElement.scrollWidth-document.documentElement.clientWidth };
    }""")
    pg.screenshot(path=str(OUT / "live-2-map.png"))

    # 구역 라벨 클릭 → 상세 시트
    rep["click"] = pg.evaluate("""() => {
      const lab=[...document.querySelectorAll('#rgMap .um-zlab')].find(e=>/서금사5/.test(e.textContent));
      if(!lab) return null; lab.dispatchEvent(new MouseEvent('click',{bubbles:true})); return lab.textContent; }""")
    pg.wait_for_timeout(1400)
    rep["sheet"] = pg.evaluate("""() => ({
      open: !document.getElementById('jbSheet').hidden,
      title:(document.getElementById('jbTitle')||{}).textContent,
      sections:[...document.querySelectorAll('#jbBody .jb-sec h3')].map(e=>e.textContent),
      tables:document.querySelectorAll('#jbBody .jb-rvt').length })""")
    pg.screenshot(path=str(OUT / "live-3-sheet.png"))
    pg.evaluate("() => { const c=document.getElementById('jbClose'); if(c) c.click(); }")
    pg.wait_for_timeout(500)

    # 다른 구역(사직4) — 지도에서 골랐을 때와 같은 경로
    rep["other"] = pg.evaluate("""() => { const z=(window.SG5_BUSAN_ZONES||[]).find(q=>q.n==='사직4');
      if(!z) return 'none'; window.SG5_OPEN_ZONE(z,[z.la,z.ln]);
      return { title:(document.getElementById('jbTitle')||{}).textContent,
               sections:[...document.querySelectorAll('#jbBody .jb-sec h3')].map(e=>e.textContent),
               rows:document.querySelectorAll('#jbBody .jb-row').length,
               tables:document.querySelectorAll('#jbBody .jb-rvt').length }; }""")
    pg.wait_for_timeout(800)
    pg.screenshot(path=str(OUT / "live-4-sajik4.png"))
    pg.evaluate("() => { const c=document.getElementById('jbClose'); if(c) c.click(); }")
    pg.wait_for_timeout(400)

    # 전국(부산 385곳) 축소 화면
    pg.evaluate("() => { const a=window.sg5Unified; if(a&&a.map) a.map.setView([35.18,129.08],11,{animate:false}); }")
    pg.wait_for_timeout(1600)
    rep["zoomout"] = pg.evaluate("() => ({ count:(document.getElementById('umCount')||{}).textContent, labels:document.querySelectorAll('#rgMap .um-zlab').length })")
    pg.screenshot(path=str(OUT / "live-5-zoomout.png"))

    # 다른 탭 → 지도 닫힘
    pg.click('.rv-tab[data-tab="lounge"]')
    pg.wait_for_timeout(1400)
    rep["tabexit"] = pg.evaluate("() => ({ fs:!!document.querySelector('.um-card.is-fs'), pane:(document.querySelector('.rv-pane.is-active')||{}).id })")
    pg.screenshot(path=str(OUT / "live-6-lounge.png"))

    # 지도 탭 재진입 → 진입 카드 → 다시 전체화면
    pg.click('.rv-tab[data-nav-action="map"]')
    pg.wait_for_timeout(2000)
    pg.evaluate("() => window.SG5_MAPFS.exit()")
    pg.wait_for_timeout(900)
    rep["back"] = pg.evaluate("""() => ({ fs:!!document.querySelector('.um-card.is-fs'),
      entry:!!document.getElementById('sg5MapEntryCard'),
      overflow: document.documentElement.scrollWidth-document.documentElement.clientWidth })""")
    pg.evaluate("() => document.getElementById('location').scrollIntoView()")
    pg.wait_for_timeout(900)
    pg.screenshot(path=str(OUT / "live-7-entry.png"))
    pg.evaluate("() => document.getElementById('sg5MapEntryCard').click()")
    pg.wait_for_timeout(1800)
    rep["entryOpen"] = pg.evaluate("() => !!document.querySelector('.um-card.is-fs')")
    pg.screenshot(path=str(OUT / "live-8-entry-open.png"))

    rep["errors"] = [e for e in errs if "Failed to load resource" not in e][:10]
    rep["httpErrors"] = [e for e in errs if "Failed to load resource" in e][:6]
    rep["pageerrors"] = pgs[:6]
    b.close()

print(json.dumps(rep, ensure_ascii=False, indent=1))
