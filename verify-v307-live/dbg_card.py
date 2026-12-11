import json
from playwright.sync_api import sync_playwright
URL = "https://seogeumsa5-guide.vercel.app/index.html"
with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width":390,"height":844}, device_scale_factor=2)
    pg.goto(URL, wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_timeout(6000)
    print(json.dumps(pg.evaluate("""()=>{
      let el=document.getElementById('sun3d'), out=[];
      while(el && el!==document.body){
        const cs=getComputedStyle(el);
        out.push({id:el.id||null, cls:(el.className||'').toString().slice(0,60), disp:cs.display,
                  vis:cs.visibility, h:Math.round(el.getBoundingClientRect().height)});
        el=el.parentElement;
      }
      return out;
    }"""), ensure_ascii=False, indent=1)[:2200])
    b.close()
