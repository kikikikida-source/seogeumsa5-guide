import os, pathlib, threading, http.server, socketserver
os.environ.setdefault("LD_LIBRARY_PATH","/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
from PIL import Image
OUT = pathlib.Path('/workspace/seogeumsa5-site/verify-v326-live')
KILL="() => { window.__killBrief=setInterval(function(){var m=document.getElementById('v200BriefModal');if(m&&m.classList.contains('is-open')){var x=m.querySelector('.x');if(x)x.click();}},100); }"
with sync_playwright() as pw:
    br=pw.chromium.launch()
    ctx=br.new_context(viewport={'width':390,'height':844},device_scale_factor=4,is_mobile=True,has_touch=True,locale='ko-KR',service_workers='block',
        user_agent='Mozilla/5.0 (Linux; Android 14; SM-S928N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36')
    page=ctx.new_page()
    page.goto('https://seogeumsa5-guide.vercel.app/?v=326&shot=1',wait_until='domcontentloaded',timeout=90000)
    page.wait_for_timeout(9000); page.evaluate(KILL)
    page.evaluate("window.rvShowTab && window.rvShowTab('market')"); page.wait_for_timeout(1200)
    page.evaluate("window.rvShowSub && window.rvShowSub('mkt-sale',{fromUser:true})"); page.wait_for_timeout(3000)
    page.evaluate("document.getElementById('sg5PreSaleSum').scrollIntoView({block:'center'})"); page.wait_for_timeout(900)
    page.locator('#sg5PreSaleSum .ig-stack-bar').screenshot(path=str(OUT/'15-bar-4x.png'))
    page.locator('#sg5PreSaleSum').screenshot(path=str(OUT/'16-sum-4x.png'))
    # 9% + 48% 경계 확대
    b=page.locator('#sg5PreSaleSum .ig-stack-bar').bounding_box()
    page.screenshot(path=str(OUT/'17-cap-9pct-zoom.png'), clip={'x':b['x']-1,'y':b['y']-3,'width':120,'height':b['height']+6}, scale='css')
    br.close()
im=Image.open(OUT/'17-cap-9pct-zoom.png'); im=im.resize((im.width*2, im.height*2), Image.LANCZOS); im.save(OUT/'17-cap-9pct-zoom.png')
print('ok', im.size)
