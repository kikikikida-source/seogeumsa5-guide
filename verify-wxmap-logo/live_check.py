import os
os.environ['LD_LIBRARY_PATH'] = ('/workspace/libs/usr/lib/x86_64-linux-gnu:'
 '/workspace/libs/root/usr/lib/x86_64-linux-gnu:' + os.environ.get('LD_LIBRARY_PATH',''))
import asyncio, json, pathlib, base64
from playwright.async_api import async_playwright
BASE = "https://seogeumsa5-guide.vercel.app/index.html#news"
OUT = pathlib.Path('/workspace/wx364/verify-wxmap-logo-live'); OUT.mkdir(exist_ok=True)

PROBE = """() => {
  const c=document.getElementById('sg5WxMapCard');
  if(!c) return {card:false, ver: window.SG5_BUILD_VERSION};
  const r=c.getBoundingClientRect();
  const img=c.querySelector('image.wxm-logo');
  const ir = img ? img.getBoundingClientRect() : null;
  const jj = c.querySelector('[data-wxm-city="jeju"]');
  const jr = jj ? jj.getBoundingClientRect() : null;
  const bs = c.querySelector('[data-wxm-city="busan"]');
  const br = bs ? bs.getBoundingClientRect() : null;
  return {card:true, ver: window.SG5_BUILD_VERSION, w:Math.round(r.width), h:Math.round(r.height),
    foot: !!c.querySelector('.wxm-ft'), open:c.classList.contains('is-open'),
    txt:(c.innerText||'').replace(/\\n/g,' | '),
    srcAttr: img? img.getAttribute('href') : null,
    logo: ir?{x:Math.round(ir.x-r.x), y:Math.round(ir.y-r.y), w:Math.round(ir.width), h:Math.round(ir.height)}:null,
    jeju: jr?{x:Math.round(jr.x-r.x), y:Math.round(jr.y-r.y), w:Math.round(jr.width), h:Math.round(jr.height)}:null,
    busan: br?{x:Math.round(br.x-r.x), y:Math.round(br.y-r.y), w:Math.round(br.width), h:Math.round(br.height)}:null,
    logoLoaded: !!(img && img.getBBox && img.getBBox().width>0),
    sw: document.documentElement.scrollWidth, iw: innerWidth};
}"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 402, "height": 1000}, device_scale_factor=3, is_mobile=True, has_touch=True)
        pg = await ctx.new_page()
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
        await pg.goto(BASE, wait_until="domcontentloaded", timeout=120000)
        await pg.wait_for_timeout(6000)
        await pg.evaluate("() => { const b=document.querySelector('#sg5BriefModal .sg5b-x, #sg5BriefModal button'); if(b) b.click(); }")
        await pg.evaluate("() => { if (window.rvShowTab) rvShowTab('market',{scroll:false}); if (window.rvShowSub) rvShowSub('mkt-news',{scroll:false}); }")
        await pg.wait_for_timeout(4000)
        tg = await pg.query_selector('#sg5WxMapCard [data-wxm-toggle]')
        if not tg:
            print('NO CARD', errs[:3], flush=True); await b.close(); return
        await tg.click(); await pg.wait_for_timeout(800)
        seg = await pg.query_selector('#sg5WxMapCard [data-wxm-p="pm"]')
        if seg: await seg.click()
        await pg.wait_for_timeout(800)
        print('LIVE', json.dumps(await pg.evaluate(PROBE), ensure_ascii=False), flush=True)
        # 화면 캡처 — 고정 탭바 감추고 카드 아래가 보이게 스크롤
        await pg.evaluate("""() => {
          document.querySelectorAll('header,nav,footer,[class*=tabbar],[class*=bottom]').forEach(n=>{
            const s=getComputedStyle(n); if (s.position==='fixed'||s.position==='sticky') n.style.visibility='hidden'; });
          const c=document.getElementById('sg5WxMapCard'); const b=c.getBoundingClientRect();
          window.scrollBy(0, b.bottom - innerHeight + 40);
        }""")
        await pg.wait_for_timeout(600)
        await pg.screenshot(path=str(OUT/'live-01-card-pm-402.png'))
        # 공유 PNG 생성 (실제 공유와 같은 경로)
        for per in ('am','pm'):
            r = await pg.evaluate("""async (per) => { const o = await window.sg5WxMap.one(per);
                return {name:o.name, len:o.dataUrl.length, url:o.dataUrl}; }""", per)
            (OUT/('live-png-%s.png'%per)).write_bytes(base64.b64decode(r['url'].split(',',1)[1]))
            print('PNG', per, r['name'], r['len'], flush=True)
        both = await pg.evaluate("""async () => { const a = await window.sg5WxMap.images();
            return a.map(x=>({n:x.name,l:x.label,len:x.dataUrl.length})); }""")
        print('IMAGES', json.dumps(both, ensure_ascii=False), flush=True)
        # 360 · 다크도
        await pg.set_viewport_size({"width": 360, "height": 1000})
        await pg.wait_for_timeout(700)
        print('LIVE-360', json.dumps(await pg.evaluate(PROBE), ensure_ascii=False), flush=True)
        await pg.evaluate("""() => { const c=document.getElementById('sg5WxMapCard'); const b=c.getBoundingClientRect();
          window.scrollBy(0, b.bottom - innerHeight + 40); }""")
        await pg.wait_for_timeout(400)
        await pg.screenshot(path=str(OUT/'live-02-card-pm-360.png'))
        await pg.evaluate("() => document.documentElement.setAttribute('data-theme','dark')")
        await pg.wait_for_timeout(600)
        await pg.screenshot(path=str(OUT/'live-03-card-pm-360-dark.png'))
        print('ERRS', errs[:4], flush=True)
        await b.close()
asyncio.run(main())
