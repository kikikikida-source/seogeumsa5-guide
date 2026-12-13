import os
os.environ['LD_LIBRARY_PATH'] = ('/workspace/.local/lib/chromedeps2/usr/lib/x86_64-linux-gnu:'
 '/workspace/.local/lib/chromedeps2/lib/x86_64-linux-gnu:'
 '/workspace/.local/chromedeps/root/usr/lib/x86_64-linux-gnu:' + os.environ.get('LD_LIBRARY_PATH',''))
import asyncio, base64, functools, json, pathlib, threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.async_api import async_playwright
ROOT = '/workspace/wx356'
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
H = functools.partial(SimpleHTTPRequestHandler, directory=ROOT)
SRV = ThreadingHTTPServer(('127.0.0.1', 8412), H)
threading.Thread(target=SRV.serve_forever, daemon=True).start()
BASE = "http://127.0.0.1:8412/index.html#news"
OUT = pathlib.Path('/workspace/wx356/verify-v356'); OUT.mkdir(exist_ok=True)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for tag, w, xl, theme in (('light-402',402,False,'light'), ('dark-402',402,False,'dark'), ('light-360-xl',360,True,'light')):
            ctx = await b.new_context(viewport={"width": w, "height": 874}, device_scale_factor=3,
                                      is_mobile=True, has_touch=True)
            pg = await ctx.new_page()
            errs=[]; http=[]
            pg.on("pageerror", lambda e: errs.append(str(e)[:240]))
            pg.on("response", lambda r: http.append((r.status, r.url[:90])) if r.status>=400 else None)
            await pg.goto(BASE, wait_until="domcontentloaded", timeout=120000)
            await pg.wait_for_timeout(6000)
            await pg.evaluate("() => document.fonts.ready")
            await pg.evaluate("() => { const b=document.querySelector('#sg5BriefModal .sg5b-x, #sg5BriefModal button'); if(b) b.click(); }")
            if xl:
                await pg.evaluate("() => { const r=document.getElementById('fs-xlarge'); if(r){r.checked=true; r.dispatchEvent(new Event('change',{bubbles:true}));} }")
            if theme=='dark':
                await pg.evaluate("() => document.documentElement.setAttribute('data-theme','dark')")
            await pg.wait_for_timeout(3500)
            # 기사 목록 화면으로 (신문 지면)
            try:
                await pg.evaluate("() => { if (window.rvShowTab) rvShowTab('market',{scroll:false}); if (window.rvShowSub) rvShowSub('mkt-news',{scroll:false}); }")
            except Exception: pass
            await pg.wait_for_timeout(2500)
            el = await pg.query_selector('#sg5WxMapCard')
            if not el:
                print(tag, 'NO CARD', 'ERRS', errs); await ctx.close(); continue
            await el.scroll_into_view_if_needed(); await pg.wait_for_timeout(600)
            info0 = await pg.evaluate("""() => {
              const c=document.getElementById('sg5WxMapCard'); const r=c.getBoundingClientRect();
              const tg=c.querySelector('[data-wxm-toggle]');
              return {ver: window.SG5_BUILD_VERSION, w:Math.round(r.width), h:Math.round(r.height),
                      open:c.classList.contains('is-open'), aria:tg&&tg.getAttribute('aria-expanded'),
                      txt:(tg&&tg.innerText||'').replace(/\\n/g,' '),
                      sw:document.documentElement.scrollWidth, iw:innerWidth,
                      st: window.sg5WxMap && sg5WxMap.state(),
                      comics: (window.sg5Comic && sg5Comic.episodes()||[]).length,
                      news: (window.NEWS_ITEMS||[]).length};
            }""")
            print(tag, 'COLLAPSED', json.dumps(info0, ensure_ascii=False))
            await el.screenshot(path=str(OUT / f'card-collapsed-{tag}.png'))
            tg = await pg.query_selector('#sg5WxMapCard [data-wxm-toggle]')
            await tg.click()
            await pg.wait_for_timeout(700)
            info1 = await pg.evaluate("""() => {
              const c=document.getElementById('sg5WxMapCard'); const r=c.getBoundingClientRect();
              const tg=c.querySelector('[data-wxm-toggle]');
              return {w:Math.round(r.width), h:Math.round(r.height), open:c.classList.contains('is-open'),
                      aria:tg&&tg.getAttribute('aria-expanded'), txt:(tg&&tg.innerText||'').replace(/\\n/g,' '),
                      bodyH: Math.round(c.querySelector('.wxm-body').getBoundingClientRect().height),
                      sw:document.documentElement.scrollWidth, iw:innerWidth};
            }""")
            print(tag, 'EXPANDED', json.dumps(info1, ensure_ascii=False))
            await el.screenshot(path=str(OUT / f'card-expanded-{tag}.png'))
            # PNG (접힌 상태에서도 만들어지는지) — 다만 지금은 펼친 상태
            await tg.click(); await pg.wait_for_timeout(600)
            pngs = await pg.evaluate("""async () => {
              const out = await window.sg5WxMap.images();
              return out.map(x=>({name:x.name, label:x.label, len:x.dataUrl.length}));
            }""")
            print(tag, 'IMAGES', json.dumps(pngs, ensure_ascii=False))
            if tag=='light-402':
                for x in pngs:
                    pass
                d = await pg.evaluate("""async () => { const r = await window.sg5WxMap.one('am'); return r.dataUrl; }""")
                (OUT/'png-am.png').write_bytes(base64.b64decode(d.split(',')[1]))
                d = await pg.evaluate("""async () => { const r = await window.sg5WxMap.one('pm'); return r.dataUrl; }""")
                (OUT/'png-pm.png').write_bytes(base64.b64decode(d.split(',')[1]))
            print(tag, 'ERRS', errs[:5], 'HTTP', [x for x in http if 'open-meteo' in x[1] or 'comics' in x[1]][:3])
            await ctx.close()

        # 공유 묶음: 접힌 상태에서 신문 공유 → 마지막 장이 만화인지
        ctx = await b.new_context(viewport={"width":402,"height":874}, device_scale_factor=2, is_mobile=True, has_touch=True)
        pg = await ctx.new_page()
        errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)[:240]))
        await pg.goto(BASE, wait_until="domcontentloaded", timeout=120000)
        await pg.wait_for_timeout(6000)
        await pg.evaluate("() => { const b=document.querySelector('#sg5BriefModal .sg5b-x, #sg5BriefModal button'); if(b) b.click(); }")
        await pg.evaluate("() => { if (window.rvShowTab) rvShowTab('market',{scroll:false}); if (window.rvShowSub) rvShowSub('mkt-news',{scroll:false}); }")
        await pg.wait_for_timeout(2500)
        print('bundle start; articles =', await pg.evaluate("() => (window._SG5_NEWS_ALL_SECTIONS||[]).reduce((a,s)=>a+((s.items||[]).length),0) || (window.NEWS_ITEMS||[]).length"))
        await pg.evaluate("() => { window.sg5ShareNewsCard(null); }")
        for i in range(120):
            await pg.wait_for_timeout(1000)
            has = await pg.evaluate("() => !!document.getElementById('sg5NewsBundleModal')")
            if has: break
        mod = await pg.query_selector('#sg5NewsBundleModal')
        if mod:
            data = await pg.evaluate("""() => {
              const m=document.getElementById('sg5NewsBundleModal');
              const imgs=[...m.querySelectorAll('.sg5is-body img')];
              const caps=[...m.querySelectorAll('.sg5is-body div')].map(d=>d.textContent).filter(Boolean);
              const head=m.querySelector('.sg5is-h b').textContent;
              const save=m.querySelector('#sg5BundleSaveAll');
              const app=m.querySelector('#sg5BundleAppSend');
              const lastCap=[...m.querySelectorAll('.sg5is-body > div')].slice(-1)[0].querySelector('div');
              return {head, n:imgs.length, firstAlt:imgs[0]&&imgs[0].alt, lastAlt:imgs[imgs.length-1]&&imgs[imgs.length-1].alt,
                      lastCap: lastCap&&lastCap.textContent, save: save&&save.textContent.trim(),
                      app: app&&app.textContent.trim(), caps};
            }""")
            print('BUNDLE', json.dumps({k:v for k,v in data.items() if k!='caps'}, ensure_ascii=False))
            print('CAPS', json.dumps(data['caps'], ensure_ascii=False))
            await pg.evaluate("() => { const m=document.getElementById('sg5NewsBundleModal'); if(m) m.querySelector('.sg5is-bg').click(); }")
            await pg.wait_for_timeout(300)
        else:
            print('BUNDLE MODAL NOT SHOWN', errs[:5])
            await pg.screenshot(path=str(OUT/'bundle-fail.png'))
        print('bundle ERRS', errs[:6])
        await ctx.close()
        await b.close()
asyncio.run(main())
