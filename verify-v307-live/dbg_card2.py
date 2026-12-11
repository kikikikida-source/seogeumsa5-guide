import json
from playwright.sync_api import sync_playwright
URL = "https://seogeumsa5-guide.vercel.app/index.html"
with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width":390,"height":844}, device_scale_factor=2)
    pg.goto(URL, wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_timeout(6000)
    print(json.dumps(pg.evaluate("""()=>{
      const out=[];
      document.querySelectorAll('[data-rv],[data-rvt],[data-tab],[data-nav],[data-pane]').forEach(e=>{
        if(out.length<20) out.push({tag:e.tagName, id:e.id, attrs:[...e.attributes].map(a=>a.name+'='+a.value).join(' ').slice(0,90), t:(e.textContent||'').trim().slice(0,20)});
      });
      return out;
    }"""), ensure_ascii=False, indent=1)[:2000])
    print(pg.evaluate("""()=>{ const e=document.getElementById('biz-status');
      return e.parentElement ? {tag:e.parentElement.tagName, id:e.parentElement.id, cls:e.parentElement.className.toString().slice(0,80)} : null; }"""))
    b.close()
