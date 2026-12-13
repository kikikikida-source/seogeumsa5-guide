import os
os.environ['LD_LIBRARY_PATH'] = ('/workspace/.local/lib/chromedeps2/usr/lib/x86_64-linux-gnu:'
 '/workspace/.local/lib/chromedeps2/lib/x86_64-linux-gnu:'
 '/workspace/.local/chromedeps/root/usr/lib/x86_64-linux-gnu:' + os.environ.get('LD_LIBRARY_PATH',''))
import asyncio, functools, json, pathlib, threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.async_api import async_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
ROOT = '/workspace/wx356'
SRV = ThreadingHTTPServer(('127.0.0.1', 8413), functools.partial(SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
BASE = "http://127.0.0.1:8413/index.html#news"
OUT = pathlib.Path('/workspace/wx356/verify-v356'); OUT.mkdir(exist_ok=True)

PROBE = """() => {
  const c=document.getElementById('sg5WxMapCard'); const r=c.getBoundingClientRect();
  const tg=c.querySelector('[data-wxm-toggle]'); const em=c.querySelector('.wxm-st em');
  const b=c.querySelector('.wxm-st b'); const body=c.querySelector('.wxm-body');
  const over = [];
  c.querySelectorAll('*').forEach(el=>{ const rr=el.getBoundingClientRect(); if(rr.width && rr.right>r.right+0.6) over.push((el.tagName||'')+'.'+(typeof el.className==='string'?el.className:'svg')+'@'+Math.round(rr.right-r.right)); });
  return {w:Math.round(r.width), h:Math.round(r.height), open:c.classList.contains('is-open'),
    aria:tg&&tg.getAttribute('aria-expanded'), txt:(tg&&tg.innerText||'').replace(/\\n/g,' '),
    emCut: em ? (em.scrollWidth > em.clientWidth + 1) : null, emW: em?Math.round(em.clientWidth):0,
    emFull: em?em.scrollWidth:0, bW: b?Math.round(b.getBoundingClientRect().width):0,
    bodyH: body?Math.round(body.getBoundingClientRect().height):0,
    sw:document.documentElement.scrollWidth, iw:innerWidth, over,
    ver: window.SG5_BUILD_VERSION};
}"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for tag, w, xl, theme in (('light-402',402,False,'light'), ('dark-402',402,False,'dark'),
                                  ('light-360-xl',360,True,'light'), ('light-320',320,False,'light')):
            ctx = await b.new_context(viewport={"width": w, "height": 874}, device_scale_factor=3,
                                      is_mobile=True, has_touch=True)
            pg = await ctx.new_page()
            errs=[]
            pg.on("pageerror", lambda e: errs.append(str(e)[:240]))
            await pg.goto(BASE, wait_until="domcontentloaded", timeout=120000)
            await pg.wait_for_timeout(5500)
            await pg.evaluate("() => document.fonts.ready")
            await pg.evaluate("() => { const b=document.querySelector('#sg5BriefModal .sg5b-x, #sg5BriefModal button'); if(b) b.click(); }")
            if xl:
                await pg.evaluate("() => { const r=document.getElementById('fs-xlarge'); if(r){r.checked=true; r.dispatchEvent(new Event('change',{bubbles:true}));} }")
            if theme=='dark':
                await pg.evaluate("() => document.documentElement.setAttribute('data-theme','dark')")
            await pg.evaluate("() => { if (window.rvShowTab) rvShowTab('market',{scroll:false}); if (window.rvShowSub) rvShowSub('mkt-news',{scroll:false}); }")
            await pg.wait_for_timeout(3000)
            el = await pg.query_selector('#sg5WxMapCard')
            await el.scroll_into_view_if_needed(); await pg.wait_for_timeout(500)
            print(tag, 'COLLAPSED', json.dumps(await pg.evaluate(PROBE), ensure_ascii=False), flush=True)
            await el.screenshot(path=str(OUT / f'card-collapsed-{tag}.png'))
            await (await pg.query_selector('#sg5WxMapCard [data-wxm-toggle]')).click()
            await pg.wait_for_timeout(650)
            print(tag, 'EXPANDED ', json.dumps(await pg.evaluate(PROBE), ensure_ascii=False), flush=True)
            await el.screenshot(path=str(OUT / f'card-expanded-{tag}.png'))
            if tag == 'light-402':
                # 접힌 채로도 공유 PNG 생성되는지 (접기 → images)
                await (await pg.query_selector('#sg5WxMapCard [data-wxm-toggle]')).click()
                await pg.wait_for_timeout(500)
                r = await pg.evaluate("""async () => { const a = await window.sg5WxMap.images();
                    return a.map(x=>({n:x.name,l:x.label,len:x.dataUrl.length})); }""")
                print('IMAGES-collapsed', json.dumps(r, ensure_ascii=False), flush=True)
                # 펼침 애니메이션 중간 프레임 높이 (부드러움 확인)
                hs = await pg.evaluate("""async () => {
                    const c=document.getElementById('sg5WxMapCard'); const tg=c.querySelector('[data-wxm-toggle]');
                    const b=c.querySelector('.wxm-body'); const out=[Math.round(b.getBoundingClientRect().height)];
                    tg.click();
                    for (let i=0;i<6;i++){ await new Promise(r=>requestAnimationFrame(r)); out.push(Math.round(b.getBoundingClientRect().height)); }
                    await new Promise(r=>setTimeout(r,450));
                    out.push(Math.round(b.getBoundingClientRect().height));
                    return out;
                }""")
                print('ANIM-bodyHeights', hs, flush=True)
            print(tag, 'ERRS', errs[:4], flush=True)
            await ctx.close()
        await b.close()
asyncio.run(main())
