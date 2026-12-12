import os, json
os.environ.setdefault("LD_LIBRARY_PATH","/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
KILL="() => { window.__killBrief=setInterval(function(){var m=document.getElementById('v200BriefModal');if(m&&m.classList.contains('is-open')){var x=m.querySelector('.x');if(x)x.click();}},100); }"
with sync_playwright() as pw:
    br=pw.chromium.launch(); ctx=br.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,locale='ko-KR',service_workers='block',
      user_agent='Mozilla/5.0 (Linux; Android 14; SM-S928N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36')
    p=ctx.new_page(); errs=[]
    p.on('pageerror', lambda e: errs.append(str(e)))
    p.goto('https://seogeumsa5-guide.vercel.app/?v=326&smoke=1',wait_until='domcontentloaded',timeout=90000)
    p.wait_for_timeout(9000); p.evaluate(KILL)
    res={}
    for t in ['home','map','search','lounge','market','my']:
        p.evaluate("(t)=>window.rvShowTab&&window.rvShowTab(t)", t); p.wait_for_timeout(1500)
        res[t]=p.evaluate("()=>({of:document.documentElement.scrollWidth-document.documentElement.clientWidth, h:document.body.scrollHeight})")
    print(json.dumps(res,ensure_ascii=False))
    print('ERRS', len(errs), errs[:3])
    print('BUILD', p.evaluate("()=>window.SG5_BUILD_VERSION"))
    p.evaluate("()=>window.rvShowTab&&window.rvShowTab('home')"); p.wait_for_timeout(1200)
    p.screenshot(path='/workspace/seogeumsa5-site/verify-v326-live/18-smoke-home-390.png')
    br.close()
