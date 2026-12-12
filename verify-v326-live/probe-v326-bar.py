import os, json, sys, pathlib
os.environ.setdefault("LD_LIBRARY_PATH","/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'https://seogeumsa5-guide.vercel.app/'
OUT = pathlib.Path('/workspace/seogeumsa5-site/verify-v326-live'); OUT.mkdir(parents=True, exist_ok=True)
KILL="() => { window.__killBrief=setInterval(function(){var m=document.getElementById('v200BriefModal');if(m&&m.classList.contains('is-open')){var x=m.querySelector('.x');if(x)x.click();}},100); }"
GEO = """() => {
  const sum=document.getElementById('sg5PreSaleSum');
  if(!sum) return {err:'no sum'};
  const bar=sum.querySelector('.ig-stack-bar');
  const segs=bar?Array.from(bar.querySelectorAll(':scope > i')):[];
  const b=bar?bar.getBoundingClientRect():{left:0,right:0,width:0,height:0};
  const cs=bar?getComputedStyle(bar):null;
  return {
    build: window.SG5_BUILD_VERSION,
    bar:{w:+b.width.toFixed(1),h:+b.height.toFixed(1),gap:cs?cs.columnGap:null,radius:cs?cs.borderRadius:null,overflow:cs?cs.overflow:null},
    segs: segs.map(s=>{const q=s.getBoundingClientRect();const c=getComputedStyle(s);
      return {t:s.textContent.trim(), l:+(q.left-b.left).toFixed(1), r:+(b.left+b.width-q.right).toFixed(1), w:+q.width.toFixed(1),
        radius:c.borderRadius, margin:c.margin, disp:c.display};}),
    pageOF: document.documentElement.scrollWidth - document.documentElement.clientWidth
  };
}"""
with sync_playwright() as pw:
    br = pw.chromium.launch()
    ctx = br.new_context(viewport={'width':390,'height':844}, device_scale_factor=3, is_mobile=True, has_touch=True, locale='ko-KR',
        user_agent='Mozilla/5.0 (Linux; Android 14; SM-S928N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36')
    page = ctx.new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(BASE + '?v=326&shot=1', wait_until='domcontentloaded', timeout=90000)
    page.wait_for_timeout(9000); page.evaluate(KILL)
    page.evaluate("window.rvShowTab && window.rvShowTab('market')"); page.wait_for_timeout(1200)
    page.evaluate("window.rvShowSub && window.rvShowSub('mkt-sale',{fromUser:true})"); page.wait_for_timeout(2800)
    g = page.evaluate(GEO); print('INIT', json.dumps(g, ensure_ascii=False))
    page.evaluate("document.getElementById('sg5PreSaleSum').scrollIntoView({block:'center'})"); page.wait_for_timeout(900)
    page.locator('#sg5PreSaleSum').screenshot(path=str(OUT/'probe-sum.png'))
    print('ERRS', len(errs), errs[:3])
    br.close()
