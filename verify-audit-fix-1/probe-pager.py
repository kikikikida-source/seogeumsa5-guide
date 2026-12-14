#!/usr/bin/env python3
import os, json, pathlib
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
BASE = os.environ.get('BASE', 'https://seogeumsa5-guide.vercel.app/')
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True,
        user_agent='Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36')
    pg = ctx.new_page()
    pg.goto(BASE, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("() => { document.querySelectorAll('.rv-sheet.is-open,.modal.show,#v200BriefModal').forEach(m=>{m.classList.remove('is-open','show');}); const x=document.querySelector('#v200BriefModal .x'); if(x)x.click(); }")
    pg.wait_for_timeout(800)
    pg.click('.rv-tabbar .rv-tab:has-text("사업")'); pg.wait_for_timeout(2500)
    out = pg.evaluate("""() => {
      const el=[...document.querySelectorAll('.sg5-a120c')].find(e=>/1\\s*\\/\\s*0/.test(e.textContent));
      if(!el) return {none:true};
      const nav=el.closest('.a120-nav')||el.parentElement;
      const box=nav.parentElement;
      return {nav:nav.outerHTML.slice(0,800), parent: box.outerHTML.slice(0,3000)};
    }""")
    print(json.dumps(out, ensure_ascii=False, indent=1)[:4000])
    b.close()
