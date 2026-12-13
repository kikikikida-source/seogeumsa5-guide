import os
os.environ['LD_LIBRARY_PATH'] = ('/workspace/.local/lib/chromedeps2/usr/lib/x86_64-linux-gnu:'
 '/workspace/.local/lib/chromedeps2/lib/x86_64-linux-gnu:'
 '/workspace/.local/chromedeps/root/usr/lib/x86_64-linux-gnu:' + os.environ.get('LD_LIBRARY_PATH',''))
import asyncio, json
from playwright.async_api import async_playwright

URL = "https://seogeumsa5-guide.vercel.app/index.html#news"
SHOT = "verify-v350/live"

async def dismiss_overlays(pg):
    for sel in ["#sg5BriefModal .sg5b-x", "#sg5BriefModal [data-close]", "#sg5BriefX"]:
        el = await pg.query_selector(sel)
        if el:
            try:
                await el.click()
                await pg.wait_for_timeout(300)
                return True
            except Exception:
                pass
    # generic: any visible close button in a first-visit briefing
    return await pg.evaluate("""() => {
      const m = document.querySelector('#sg5BriefModal, .sg5b-modal, [id*="Brief"]');
      if (!m) return false;
      const x = m.querySelector('button');
      if (x) { x.click(); return true; }
      return false;
    }""")

async def run(theme):
    errs, cons = [], []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":402,"height":874}, device_scale_factor=2,
                                  is_mobile=True, has_touch=True,
                                  permissions=["clipboard-read","clipboard-write"])
        pg = await ctx.new_page()
        pg.on("console", lambda m: cons.append((m.type, m.text[:200])))
        pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
        await pg.goto(URL, wait_until="domcontentloaded", timeout=90000)
        await pg.wait_for_timeout(2500)
        if theme == "dark":
            await pg.evaluate("() => document.documentElement.setAttribute('data-theme','dark')")
        try:
            await pg.wait_for_selector("#sg5ComicCard", timeout=25000)
        except Exception:
            print("CARD_TIMEOUT")
        await pg.wait_for_timeout(1500)
        await dismiss_overlays(pg)
        await pg.wait_for_timeout(500)
        ver = await pg.evaluate("() => ({v: window.SG5_BUILD_VERSION, wx: !!(window.sg5WxShare && window.sg5WxShare.lines), card: !!document.getElementById('sg5ComicCard'), inPaper: !!document.querySelector('#newsPaperRoot #sg5ComicCard'), kick: (document.querySelector('#sg5ComicCard .sg5cc-kick')||{}).textContent, tag: (document.querySelector('#sg5ComicCard .sg5cc-tagchip')||{}).textContent})")
        print(theme, "VERSION", json.dumps(ver, ensure_ascii=False))
        await pg.screenshot(path=f"{SHOT}-{theme}-newspaper.png")
        # open viewer
        await pg.evaluate("() => window.sg5Comic.open(0)")
        await pg.wait_for_timeout(1200)
        v = await pg.evaluate("""() => { const im=document.getElementById('sg5ComicImg'); const sc=document.querySelector('#sg5ComicModal .sg5cc-scroll');
          return {meta:(document.getElementById('sg5ComicMeta')||{}).textContent, tags:[...(document.getElementById('sg5ComicTags')||{children:[]}).children].map(e=>e.textContent),
                  img:[im.naturalWidth, im.naturalHeight, Math.round(im.getBoundingClientRect().width), Math.round(im.getBoundingClientRect().height)],
                  scroll:[sc.scrollHeight, sc.clientHeight], rel:(document.getElementById('sg5ComicRel')||{}).hidden}; }""")
        print(theme, "VIEWER", json.dumps(v, ensure_ascii=False))
        await pg.screenshot(path=f"{SHOT}-{theme}-viewer.png")
        # inline lesson
        await pg.click("#sg5ComicRel")
        await pg.wait_for_timeout(400)
        await pg.evaluate("() => { const sc=document.querySelector('#sg5ComicModal .sg5cc-scroll'); sc.scrollTop = sc.scrollHeight; }")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=f"{SHOT}-{theme}-lessonbox.png")
        # share sheet
        await pg.click("[data-sg5cc-both]")
        await pg.wait_for_timeout(2500)
        sheet = await pg.evaluate("() => (document.getElementById('sg5ComicTa')||{}).value || ''")
        print(theme, "SHEET_NATIONAL", "오늘 전국 날씨" in sheet, "| BUSAN", "오늘 서동 날씨" in sheet)
        print(theme, "SHEET_FIRSTLINES>>>\n" + "\n".join(sheet.split("\n")[:5]) + "\n<<<")
        await pg.screenshot(path=f"{SHOT}-{theme}-sheet.png")
        await pg.click("[data-sg5cc-sheet-close]")
        await pg.wait_for_timeout(300)
        await pg.click("[data-sg5cc-close]")
        await pg.wait_for_timeout(400)
        # news copy
        copy = await pg.evaluate("""async () => { let got='';
          const orig = navigator.clipboard.writeText.bind(navigator.clipboard);
          navigator.clipboard.writeText = (t) => { got = t; return Promise.resolve(); };
          window.sg5CopyNewsText(null);
          await new Promise(r => setTimeout(r, 6000));
          navigator.clipboard.writeText = orig; return got; }""")
        print(theme, "NEWSCOPY_NATIONAL", "오늘 전국 날씨" in (copy or ""), "| BUSAN", "오늘 서동 날씨" in (copy or ""))
        print(theme, "NEWSCOPY_HEAD>>>\n" + "\n".join((copy or "").split("\n")[:5]) + "\n<<<")
        # lesson chips + jump
        await pg.evaluate("() => window.sg5Comic.openLesson('chugabundam')")
        await pg.wait_for_timeout(2600)
        j = await pg.evaluate("""() => { const h=document.querySelector('.sg5cc-hit'); const sec=document.getElementById('lesson');
          return {disp: sec?getComputedStyle(sec).display:null, secTop: sec?Math.round(sec.getBoundingClientRect().top):null,
                  hit: h?Math.round(h.getBoundingClientRect().top):null, chips: document.querySelectorAll('[data-sg5cc-comic]').length}; }""")
        print(theme, "LESSON", json.dumps(j, ensure_ascii=False))
        await pg.screenshot(path=f"{SHOT}-{theme}-lesson.png")
        print(theme, "ERRORS", json.dumps(errs, ensure_ascii=False))
        print(theme, "CONSOLE_ERR", json.dumps([c for c in cons if c[0]=='error'][:6], ensure_ascii=False))
        await b.close()

async def main():
    await run("light")
    await run("dark")

asyncio.run(main())
