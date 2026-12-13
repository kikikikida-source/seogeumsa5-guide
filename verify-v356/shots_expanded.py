import os
os.environ['LD_LIBRARY_PATH'] = ('/workspace/.local/lib/chromedeps2/usr/lib/x86_64-linux-gnu:'
 '/workspace/.local/lib/chromedeps2/lib/x86_64-linux-gnu:'
 '/workspace/.local/chromedeps/root/usr/lib/x86_64-linux-gnu:' + os.environ.get('LD_LIBRARY_PATH',''))
import asyncio, pathlib
from playwright.async_api import async_playwright
BASE = "https://seogeumsa5-guide.vercel.app/index.html#news"
OUT = pathlib.Path('/workspace/wx356/verify-v356')

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for tag, w, xl, theme in (('light-402', 402, False, 'light'),
                                  ('dark-402', 402, False, 'dark'),
                                  ('light-360-xl', 360, True, 'light')):
            ctx = await b.new_context(viewport={"width": w, "height": 1300}, device_scale_factor=2,
                                      is_mobile=True, has_touch=True)
            pg = await ctx.new_page()
            await pg.goto(BASE, wait_until="domcontentloaded", timeout=120000)
            await pg.wait_for_timeout(6500)
            await pg.evaluate("() => document.fonts.ready")
            await pg.evaluate("() => { const b=document.querySelector('#sg5BriefModal .sg5b-x, #sg5BriefModal button'); if(b) b.click(); }")
            if xl:
                await pg.evaluate("() => { const r=document.getElementById('fs-xlarge'); if(r){r.checked=true; r.dispatchEvent(new Event('change',{bubbles:true}));} }")
            if theme == 'dark':
                await pg.evaluate("() => document.documentElement.setAttribute('data-theme','dark')")
            await pg.evaluate("() => { if (window.rvShowTab) rvShowTab('market',{scroll:false}); if (window.rvShowSub) rvShowSub('mkt-news',{scroll:false}); }")
            await pg.wait_for_timeout(3200)
            await pg.evaluate("""() => { const c=document.getElementById('sg5WxMapCard');
                const y=c.getBoundingClientRect().top + window.scrollY; window.scrollTo(0, Math.max(0,y-150)); }""")
            await pg.wait_for_timeout(450)
            el0 = await pg.query_selector('#sg5WxMapCard')
            await el0.screenshot(path=str(OUT / f'live-collapsed-{tag}.png'))
            await (await pg.query_selector('#sg5WxMapCard [data-wxm-toggle]')).click()
            await pg.wait_for_timeout(800)
            await pg.evaluate("""() => { const c=document.getElementById('sg5WxMapCard');
                const y=c.getBoundingClientRect().top + window.scrollY; window.scrollTo(0, Math.max(0,y-150)); }""")
            await pg.wait_for_timeout(500)
            el = await pg.query_selector('#sg5WxMapCard')
            await el.screenshot(path=str(OUT / f'live-expanded-{tag}.png'))
            await ctx.close()
        await b.close()
asyncio.run(main())
