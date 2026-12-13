import os
os.environ['LD_LIBRARY_PATH'] = ('/workspace/.local/lib/chromedeps2/usr/lib/x86_64-linux-gnu:'
 '/workspace/.local/lib/chromedeps2/lib/x86_64-linux-gnu:'
 '/workspace/.local/chromedeps/root/usr/lib/x86_64-linux-gnu:' + os.environ.get('LD_LIBRARY_PATH',''))
import asyncio, json
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":402,"height":874}, device_scale_factor=2, is_mobile=True, has_touch=True)
        pg = await ctx.new_page()
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.goto("https://seogeumsa5-guide.vercel.app/index.html?view=comic", wait_until="domcontentloaded", timeout=90000)
        await pg.wait_for_timeout(5000)
        await pg.evaluate("""() => { const m=document.querySelector('#sg5BriefModal'); if (m){ const x=m.querySelector('button'); if (x) x.click(); } }""")
        await pg.wait_for_timeout(800)
        st = await pg.evaluate("""() => { const im=document.getElementById('sg5ComicImg');
          return {open: document.getElementById('sg5ComicModal').classList.contains('is-open'),
                  src: im?im.getAttribute('src'):null, nat:[im?im.naturalWidth:0, im?im.naturalHeight:0]}; }""")
        print(json.dumps(st, ensure_ascii=False))
        await pg.evaluate("() => { const sc=document.querySelector('#sg5ComicModal .sg5cc-scroll'); sc.scrollTop = sc.scrollHeight; }")
        await pg.wait_for_timeout(600)
        await pg.screenshot(path="verify-v350/live-viewer-final.png")
        print("ERRS", errs)
        await b.close()
asyncio.run(run())
