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
      document.querySelectorAll('button,a,[role=tab]').forEach(e=>{
        const t=(e.textContent||'').trim();
        const al=e.getAttribute('aria-label')||'';
        if((t.indexOf('사업')>=0||al.indexOf('사업')>=0) && out.length<12)
          out.push({tag:e.tagName,cls:(e.className||'').toString().slice(0,50),t:t.slice(0,18),al:al.slice(0,20),dt:e.dataset?JSON.stringify(e.dataset).slice(0,80):''});
      });
      return out;
    }"""), ensure_ascii=False, indent=1)[:1600])
    b.close()
