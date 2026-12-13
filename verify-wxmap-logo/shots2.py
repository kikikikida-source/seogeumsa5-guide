import os
os.environ['LD_LIBRARY_PATH'] = ('/workspace/libs/usr/lib/x86_64-linux-gnu:'
 '/workspace/libs/root/usr/lib/x86_64-linux-gnu:' + os.environ.get('LD_LIBRARY_PATH',''))
import asyncio, functools, json, pathlib, threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.async_api import async_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
ROOT = '/workspace/wx364'
PORT = 8421
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
BASE = "http://127.0.0.1:%d/index.html#news" % PORT
OUT = pathlib.Path('/workspace/wx364/verify-wxmap-logo'); OUT.mkdir(exist_ok=True)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for tag, w, theme, per in (('light-402',402,'light','pm'), ('light-360',360,'light','am'),
                                   ('dark-402',402,'dark','pm')):
            ctx = await b.new_context(viewport={"width": w, "height": 1000}, device_scale_factor=3, is_mobile=True, has_touch=True)
            pg = await ctx.new_page()
            errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
            await pg.goto(BASE, wait_until="domcontentloaded", timeout=120000)
            await pg.wait_for_timeout(5000)
            await pg.evaluate("() => { const b=document.querySelector('#sg5BriefModal .sg5b-x, #sg5BriefModal button'); if(b) b.click(); }")
            if theme=='dark':
                await pg.evaluate("() => document.documentElement.setAttribute('data-theme','dark')")
            await pg.evaluate("() => { if (window.rvShowTab) rvShowTab('market',{scroll:false}); if (window.rvShowSub) rvShowSub('mkt-news',{scroll:false}); }")
            await pg.wait_for_timeout(3000)
            await (await pg.query_selector('#sg5WxMapCard [data-wxm-toggle]')).click()
            await pg.wait_for_timeout(600)
            seg = await pg.query_selector('#sg5WxMapCard [data-wxm-p="%s"]' % per)
            if seg: await seg.click()
            await pg.wait_for_timeout(500)
            await pg.evaluate("""() => {
              document.querySelectorAll('header,nav,footer,[class*=tabbar],[class*=bottom]').forEach(n=>{
                const s=getComputedStyle(n); if (s.position==='fixed'||s.position==='sticky') n.style.visibility='hidden'; });
              const c=document.getElementById('sg5WxMapCard');
              const b=c.getBoundingClientRect(); window.scrollBy(0, b.bottom - innerHeight + 40);
            }""")
            await pg.wait_for_timeout(500)
            await pg.screenshot(path=str(OUT/('clean-card-%s.png'%tag)))
            print(tag, 'ok', errs[:2], flush=True)
            await ctx.close()
        await b.close()
asyncio.run(main())
