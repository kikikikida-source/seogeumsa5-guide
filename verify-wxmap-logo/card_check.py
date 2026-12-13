import os
os.environ['LD_LIBRARY_PATH'] = ('/workspace/libs/usr/lib/x86_64-linux-gnu:'
 '/workspace/libs/usr/lib/x86_64-linux-gnu:'
 '/workspace/libs/root/usr/lib/x86_64-linux-gnu:' + os.environ.get('LD_LIBRARY_PATH',''))
import asyncio, functools, json, pathlib, threading, base64, sys
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.async_api import async_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
ROOT = '/workspace/wx364'
PORT = 8417
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
BASE = "http://127.0.0.1:%d/index.html#news" % PORT
OUT = pathlib.Path('/workspace/wx364/verify-wxmap-logo'); OUT.mkdir(exist_ok=True)

PROBE = """() => {
  const c=document.getElementById('sg5WxMapCard'); const r=c.getBoundingClientRect();
  const ft=c.querySelector('.wxm-ft');
  const st=c.querySelector('.wxm-stage'); const sr=st?st.getBoundingClientRect():null;
  const img=c.querySelector('image.wxm-logo');
  const svg=c.querySelector('svg.wxm-svg');
  let logoRect=null;
  try { const b=img.getBoundingClientRect(); logoRect={x:Math.round(b.x-r.x),y:Math.round(b.y-r.y),w:Math.round(b.width),h:Math.round(b.height)}; } catch(e){}
  return {w:Math.round(r.width),h:Math.round(r.height),open:c.classList.contains('is-open'),
    ft: !!ft, cardTxt:(c.innerText||'').replace(/\\n/g,' | '),
    stageH: sr?Math.round(sr.height):0,
    svgH: svg?Math.round(svg.getBoundingClientRect().height):0,
    logo: logoRect, imgW: img?img.getAttribute('width'):null,
    frozens: img?img.getBoundingClientRect().width:null,
    ver: window.SG5_BUILD_VERSION,
    nl: (document.getElementById('newsPaperRoot')||{}).innerText ? true : false};
}"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for tag, w, theme in (('light-402',402,'light'), ('light-360',360,'light'), ('dark-402',402,'dark')):
            ctx = await b.new_context(viewport={"width": w, "height": 874}, device_scale_factor=3,
                                      is_mobile=True, has_touch=True)
            pg = await ctx.new_page()
            errs=[]
            pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
            await pg.goto(BASE, wait_until="domcontentloaded", timeout=120000)
            await pg.wait_for_timeout(5500)
            await pg.evaluate("() => document.fonts.ready")
            await pg.evaluate("() => { const b=document.querySelector('#sg5BriefModal .sg5b-x, #sg5BriefModal button'); if(b) b.click(); }")
            if theme=='dark':
                await pg.evaluate("() => document.documentElement.setAttribute('data-theme','dark')")
            await pg.evaluate("() => { if (window.rvShowTab) rvShowTab('market',{scroll:false}); if (window.rvShowSub) rvShowSub('mkt-news',{scroll:false}); }")
            await pg.wait_for_timeout(3500)
            el = await pg.query_selector('#sg5WxMapCard')
            if not el:
                print(tag, 'NO CARD', errs[:3], flush=True); await ctx.close(); continue
            await el.scroll_into_view_if_needed(); await pg.wait_for_timeout(400)
            await (await pg.query_selector('#sg5WxMapCard [data-wxm-toggle]')).click()
            await pg.wait_for_timeout(700)
            print(tag, 'EXPANDED', json.dumps(await pg.evaluate(PROBE), ensure_ascii=False), flush=True)
            await el.screenshot(path=str(OUT / ('card-expanded-%s.png' % tag)))
            if tag == 'light-402':
                for per in ('am','pm'):
                    r = await pg.evaluate("""async (per) => { const o = await window.sg5WxMap.one(per);
                        const c=document.getElementById('sg5WxMapCard');
                        return {name:o.name,len:o.dataUrl.length, url:o.dataUrl}; }""", per)
                    data = r['url'].split(',',1)[1]
                    (OUT / ('png-%s.png' % per)).write_bytes(base64.b64decode(data))
                    print('PNG', per, r['name'], r['len'], flush=True)
                both = await pg.evaluate("""async () => { const a = await window.sg5WxMap.images();
                    return a.map(x=>({n:x.name,l:x.label,len:x.dataUrl.length})); }""")
                print('IMAGES', json.dumps(both, ensure_ascii=False), flush=True)
                # 지도 아래 여백 · 아이콘 자리 픽셀 확인용 원본 카드 크기 크게
                await pg.set_viewport_size({"width": 900, "height": 1200})
                await pg.wait_for_timeout(500)
                await (await pg.query_selector('#sg5WxMapCard')).screenshot(path=str(OUT/'card-expanded-wide.png'))
                print('WIDE', json.dumps(await pg.evaluate(PROBE), ensure_ascii=False), flush=True)
            print(tag, 'ERRS', errs[:4], flush=True)
            await ctx.close()
        await b.close()
asyncio.run(main())
