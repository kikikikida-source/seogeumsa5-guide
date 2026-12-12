import os, json, pathlib
os.environ.setdefault("LD_LIBRARY_PATH","/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
BASE='https://seogeumsa5-guide.vercel.app/'
OUT=pathlib.Path('/workspace/seogeumsa5-site/verify-v325-live')
KILL="() => { window.__killBrief=setInterval(function(){var m=document.getElementById('v200BriefModal');if(m&&m.classList.contains('is-open')){var x=m.querySelector('.x');if(x)x.click();}},100); }"
with sync_playwright() as pw:
    br=pw.chromium.launch(); ctx=br.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,locale='ko-KR',
        user_agent='Mozilla/5.0 (Linux; Android 14; SM-S928N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36')
    page=ctx.new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(BASE+'?v=325&late=1',wait_until='domcontentloaded',timeout=90000)
    page.wait_for_timeout(9000); page.evaluate(KILL)
    page.evaluate("window.rvShowTab && window.rvShowTab('market')"); page.wait_for_timeout(1000)
    page.evaluate("window.rvShowSub && window.rvShowSub('mkt-sale',{fromUser:true})"); page.wait_for_timeout(2500)
    print('before', page.evaluate("!!document.querySelector('#sg5PreSaleSum .ig-stack-bar')"))
    page.wait_for_timeout(100000)
    page.evaluate("document.querySelectorAll('#sg5PreSaleChips button')[1].click()")
    page.wait_for_timeout(2500)
    r=page.evaluate("""() => {
      const sum=document.getElementById('sg5PreSaleSum'); const bar=sum.querySelector('.ig-stack-bar');
      const b=bar.getBoundingClientRect();
      return {bar:!!bar, out:!!sum.querySelector('.sg5-ps-out'),
        segs: Array.from(bar.querySelectorAll(':scope > i')).map(s=>{const q=s.getBoundingClientRect();
          return [s.textContent.trim(), +q.width.toFixed(1), (q.left>=b.left-0.6&&q.right<=b.right+0.6), getComputedStyle(s).display];}),
        legend: Array.from(sum.querySelectorAll(':scope > span')).map(s=>s.textContent.trim().replace(/\\s+/g,'')), errs:0};
    }""")
    print('after100s+chip', json.dumps(r,ensure_ascii=False))
    page.evaluate("document.getElementById('sg5PreSaleSum').scrollIntoView({block:'center'})"); page.wait_for_timeout(600)
    page.locator('#sg5PreSaleSum').screenshot(path=str(OUT/'15-sum-after-100s-chip.png'))
    print('errs', errs[:3])
    br.close()
