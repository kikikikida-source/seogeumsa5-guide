import os
os.environ['LD_LIBRARY_PATH'] = ('/workspace/.local/lib/chromedeps2/usr/lib/x86_64-linux-gnu:'
 '/workspace/.local/lib/chromedeps2/lib/x86_64-linux-gnu:'
 '/workspace/.local/chromedeps/root/usr/lib/x86_64-linux-gnu:' + os.environ.get('LD_LIBRARY_PATH',''))
import asyncio, json, pathlib
from playwright.async_api import async_playwright
BASE = "https://seogeumsa5-guide.vercel.app/index.html#news"
OUT = pathlib.Path('/workspace/wx356/verify-v356'); OUT.mkdir(exist_ok=True)

PROBE = """() => {
  const c=document.getElementById('sg5WxMapCard'); const r=c.getBoundingClientRect();
  const tg=c.querySelector('[data-wxm-toggle]'); const em=c.querySelector('.wxm-st em');
  const body=c.querySelector('.wxm-body');
  return {w:Math.round(r.width), h:Math.round(r.height), open:c.classList.contains('is-open'),
    aria:tg&&tg.getAttribute('aria-expanded'), txt:(tg&&tg.innerText||'').replace(/\\n/g,' '),
    emCut: em ? (em.scrollWidth > em.clientWidth + 1) : null,
    bodyH: body?Math.round(body.getBoundingClientRect().height):0,
    sw:document.documentElement.scrollWidth, iw:innerWidth, ver: window.SG5_BUILD_VERSION,
    st: window.sg5WxMap && sg5WxMap.state()};
}"""

async def open_page(b, w, xl, theme, errs):
    ctx = await b.new_context(viewport={"width": w, "height": 874}, device_scale_factor=3,
                              is_mobile=True, has_touch=True)
    pg = await ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(str(e)[:240]))
    pg.on("console", lambda m: errs.append('console:'+m.text[:160]) if m.type=='error' else None)
    await pg.goto(BASE, wait_until="domcontentloaded", timeout=120000)
    await pg.wait_for_timeout(6500)
    await pg.evaluate("() => document.fonts.ready")
    await pg.evaluate("() => { const b=document.querySelector('#sg5BriefModal .sg5b-x, #sg5BriefModal button'); if(b) b.click(); }")
    if xl:
        await pg.evaluate("() => { const r=document.getElementById('fs-xlarge'); if(r){r.checked=true; r.dispatchEvent(new Event('change',{bubbles:true}));} }")
    if theme=='dark':
        await pg.evaluate("() => document.documentElement.setAttribute('data-theme','dark')")
    await pg.evaluate("() => { if (window.rvShowTab) rvShowTab('market',{scroll:false}); if (window.rvShowSub) rvShowSub('mkt-news',{scroll:false}); }")
    await pg.wait_for_timeout(3200)
    return ctx, pg

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for tag, w, xl, theme in (('light-402',402,False,'light'), ('dark-402',402,False,'dark'),
                                  ('light-360-xl',360,True,'light')):
            errs=[]
            ctx, pg = await open_page(b, w, xl, theme, errs)
            el = await pg.query_selector('#sg5WxMapCard')
            await el.scroll_into_view_if_needed(); await pg.wait_for_timeout(600)
            print(tag, 'COLLAPSED', json.dumps(await pg.evaluate(PROBE), ensure_ascii=False), flush=True)
            await el.screenshot(path=str(OUT / f'live-collapsed-{tag}.png'))
            await (await pg.query_selector('#sg5WxMapCard [data-wxm-toggle]')).click()
            await pg.wait_for_timeout(700)
            print(tag, 'EXPANDED ', json.dumps(await pg.evaluate(PROBE), ensure_ascii=False), flush=True)
            await el.screenshot(path=str(OUT / f'live-expanded-{tag}.png'))
            print(tag, 'ERRS', errs[:4], flush=True)
            await ctx.close()

        # 공유 묶음 — 접힌 상태 그대로 신문 카톡 공유
        errs=[]
        ctx, pg = await open_page(b, 402, False, 'light', errs)
        n0 = await pg.evaluate("() => (window.NEWS_ITEMS||[]).length")
        print('articles', n0, flush=True)
        await pg.evaluate("() => { const c=document.getElementById('sg5WxMapCard'); window.__collapsedAtShare = !!(c && !c.classList.contains('is-open')); }")
        btn = await pg.query_selector('#newsShareCardBtn')
        if btn:
            await btn.scroll_into_view_if_needed(); await pg.wait_for_timeout(300)
            await btn.click()
        else:
            await pg.evaluate("() => window.sg5ShareNewsCard(null)")
        ok=False
        for i in range(150):
            await pg.wait_for_timeout(1000)
            if await pg.evaluate("() => !!document.getElementById('sg5NewsBundleModal')"):
                ok=True; break
        print('modalShown', ok, 'collapsedAtShare', await pg.evaluate("() => window.__collapsedAtShare"), flush=True)
        if ok:
            data = await pg.evaluate("""() => {
              const m=document.getElementById('sg5NewsBundleModal');
              const imgs=[...m.querySelectorAll('.sg5is-body img')];
              const cards=[...m.querySelectorAll('.sg5is-body > div')];
              const last=cards[cards.length-1];
              const alt=[...m.querySelectorAll('.sg5is-acts button')].map(b=>b.textContent.trim());
              const st=document.getElementById('newsShareStatus');
              return {head:m.querySelector('.sg5is-h b').textContent, n:imgs.length,
                      firstAlt:imgs[0]&&imgs[0].alt, lastAlt:imgs[imgs.length-1]&&imgs[imgs.length-1].alt,
                      lastCap:(last.querySelector('div')||{}).textContent,
                      lastImg:(last.querySelector('img')||{}).src ? last.querySelector('img').src.slice(0,30) : '',
                      acts:alt, status:st&&st.textContent.trim(),
                      bodyScroll:m.querySelector('.sg5is-body').scrollHeight};
            }""")
            print('BUNDLE', json.dumps(data, ensure_ascii=False), flush=True)
            # 마지막 카드(만화)로 스크롤해서 시트 캡처
            await pg.evaluate("""() => { const m=document.getElementById('sg5NewsBundleModal');
                const body=m.querySelector('.sg5is-body'); body.scrollTop = body.scrollHeight; }""")
            await pg.wait_for_timeout(500)
            await pg.screenshot(path=str(OUT/'live-bundle-last-comic.png'))
            await pg.evaluate("""() => { const m=document.getElementById('sg5NewsBundleModal');
                const cards=[...m.querySelectorAll('.sg5is-body > div')];
                const body=m.querySelector('.sg5is-body'); body.scrollTop = cards[cards.length-1].offsetTop - 10; }""")
            await pg.wait_for_timeout(400)
            await pg.screenshot(path=str(OUT/'live-bundle-last-comic2.png'))
            await pg.evaluate("() => { const m=document.getElementById('sg5NewsBundleModal'); if(m) m.remove(); }")
        else:
            await pg.screenshot(path=str(OUT/'live-bundle-fail.png'))
        print('ERRS', errs[:8], flush=True)
        await ctx.close()
        await b.close()
asyncio.run(main())
