#!/usr/bin/env python3
import os, json
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
BASE = os.environ.get('BASE', 'http://127.0.0.1:8899/index.html')
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True,
        user_agent='Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36')
    pg = ctx.new_page()
    errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(BASE, wait_until='load', timeout=120000)
    pg.wait_for_timeout(10000)
    print('pageerrors', errs[:5])
    print(json.dumps(pg.evaluate("""() => {
      const tb=document.querySelector('.rv-tabbar');
      const b=tb.getBoundingClientRect();
      const el=document.elementFromPoint(b.x+b.width/2, b.y+b.height/2);
      const open=[...document.querySelectorAll('[aria-modal=\"true\"],.is-open,.modal.show,.news-modal-backdrop.open')]
        .filter(e=>e.getBoundingClientRect().height>150)
        .map(e=>({id:e.id, cls:e.className.toString().slice(0,80), z:getComputedStyle(e).zIndex, txt:(e.innerText||'').replace(/\\s+/g,' ').slice(0,60)}));
      return {bodyCls:document.body.className, htmlCls:document.documentElement.className,
        tabbar:{x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height),vis:getComputedStyle(tb).visibility,op:getComputedStyle(tb).opacity},
        atPoint: el? el.tagName+'#'+el.id+'.'+el.className.toString().slice(0,50):null,
        open, scrollY: window.scrollY, docH: document.documentElement.scrollHeight};
    }"""), ensure_ascii=False, indent=1))
    pg.screenshot(path='verify-audit-fix-1/local/debug-load.png')
    b.close()
