import os, json, sys, time, pathlib
os.environ.setdefault("LD_LIBRARY_PATH","/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
BASE='https://seogeumsa5-guide.vercel.app/'
OUT=pathlib.Path('/workspace/seogeumsa5-site/verify-v325-live'); OUT.mkdir(parents=True, exist_ok=True)
KILL="() => { window.__killBrief=setInterval(function(){var m=document.getElementById('v200BriefModal');if(m&&m.classList.contains('is-open')){var x=m.querySelector('.x');if(x)x.click();}},100); }"
GEO = """() => {
  const sum=document.getElementById('sg5PreSaleSum');
  if(!sum) return {err:'no sum'};
  const bar=sum.querySelector('.ig-stack-bar');
  const segs=bar?Array.from(bar.querySelectorAll(':scope > i')):[];
  const b=bar?bar.getBoundingClientRect():{left:0,right:0,width:0};
  const r=sum.getBoundingClientRect();
  return {
    build: window.SG5_BUILD_VERSION,
    legend: Array.from(sum.querySelectorAll(':scope > span')).map(s=>s.textContent.trim().replace(/\\s+/g,' ')),
    bar: !!bar, w:+b.width.toFixed(1),
    segs: segs.map(s=>{const q=s.getBoundingClientRect();
      return {t:s.textContent.trim(), w:+q.width.toFixed(1),
        inside:(q.left>=b.left-0.6&&q.right<=b.right+0.6),
        fit:(s.scrollWidth<=s.clientWidth+1),
        disp:getComputedStyle(s).display,
        color:getComputedStyle(s).color};}),
    out: !!sum.querySelector('.sg5-ps-out'),
    pageOF: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    barOF: bar ? bar.scrollWidth - bar.clientWidth : null,
    sumH: +r.height.toFixed(1)
  };
}"""
with sync_playwright() as pw:
    br=pw.chromium.launch(); ctx=br.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,locale='ko-KR',
        user_agent='Mozilla/5.0 (Linux; Android 14; SM-S928N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36')
    page=ctx.new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(BASE+'?v=325&shot=1',wait_until='domcontentloaded',timeout=90000)
    page.wait_for_timeout(9000); page.evaluate(KILL)
    page.evaluate("window.rvShowTab && window.rvShowTab('market')"); page.wait_for_timeout(1200)
    page.evaluate("window.rvShowSub && window.rvShowSub('mkt-sale',{fromUser:true})"); page.wait_for_timeout(2800)
    g=page.evaluate(GEO); print('INIT', json.dumps(g,ensure_ascii=False))
    if g.get('build')!='v325':
        print('BUILD_NOT_READY'); br.close(); sys.exit(2)
    page.evaluate("document.getElementById('sg5PreSaleSum').scrollIntoView({block:'center'})"); page.wait_for_timeout(900)
    page.screenshot(path=str(OUT/'10-bar-all-390.png'))
    page.locator('#sg5PreSaleSum').screenshot(path=str(OUT/'11-sum-all.png'))
    # 모든 구 필터
    n=page.evaluate("document.querySelectorAll('#sg5PreSaleChips button').length")
    bad=[]
    for i in range(n):
        label=page.evaluate("(i)=>document.querySelectorAll('#sg5PreSaleChips button')[i].textContent.trim()", i)
        page.evaluate("(i)=>document.querySelectorAll('#sg5PreSaleChips button')[i].click()", i)
        page.wait_for_timeout(650)
        g=page.evaluate(GEO)
        ok = g.get('bar') and g['pageOF']==0 and g['barOF']==0 and not g['out']
        for s in g['segs']:
            if s['disp']!='none' and (not s['inside'] or not s['fit']): ok=False
        if not ok: bad.append((label,g))
        if label in ('금정구','부산진구','연제구'):
            page.evaluate("document.getElementById('sg5PreSaleSum').scrollIntoView({block:'center'})"); page.wait_for_timeout(350)
            page.screenshot(path=str(OUT/('12-chip-%s.png'%label)))
            page.locator('#sg5PreSaleSum').screenshot(path=str(OUT/('13-sum-%s.png'%label)))
        print('CHIP', label, json.dumps(g['segs'] if g.get('bar') else g, ensure_ascii=False)[:220])
    print('FILTER_BAD', len(bad))
    page.evaluate("document.querySelectorAll('#sg5PreSaleChips button')[0].click()"); page.wait_for_timeout(900)
    g=page.evaluate(GEO); print('BACK_ALL', json.dumps(g,ensure_ascii=False))
    page.evaluate("document.getElementById('sg5PreSaleSum').scrollIntoView({block:'center'})"); page.wait_for_timeout(500)
    page.screenshot(path=str(OUT/'14-bar-back-all-390.png'))
    print('ERRS', len(errs), errs[:3])
    json.dump({'init':page.evaluate(GEO),'bad':len(bad),'errs':errs}, open(OUT/'report.json','w'), ensure_ascii=False, indent=1)
    br.close()
