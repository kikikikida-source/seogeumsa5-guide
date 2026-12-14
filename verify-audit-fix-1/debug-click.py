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
    pg.goto(BASE, wait_until='load', timeout=120000)
    pg.wait_for_timeout(10000)
    pg.evaluate("""() => {
      document.querySelectorAll('.rv-sheet,.is-open,.a246-sheet,.sg5v-modal,.news-modal-backdrop').forEach(m=>{
        m.classList.remove('is-open','show');
        if (getComputedStyle(m).position === 'fixed') m.style.display='none';
      });
    }""")
    pg.wait_for_timeout(500)
    print(json.dumps(pg.evaluate("""() => {
      const btn=[...document.querySelectorAll('.rv-tab')].find(b=>b.getAttribute('data-tab')==='biz');
      const r=btn.getBoundingClientRect();
      const cx=r.x+r.width/2, cy=r.y+r.height/2;
      const el=document.elementFromPoint(cx,cy);
      const chain=[]; let n=el;
      while(n && chain.length<6){ chain.push(n.tagName+'#'+n.id+'.'+(n.className.toString?n.className.toString().slice(0,40):'')); n=n.parentElement; }
      return {rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)],
              at:[Math.round(cx),Math.round(cy)], chain, innerText: btn.innerText, text: btn.textContent,
              pe: el?getComputedStyle(el).pointerEvents:null};
    }"""), ensure_ascii=False, indent=1))
    try:
        pg.click('.rv-tabbar .rv-tab:has-text("사업")', timeout=6000)
        print('clicked ok')
    except Exception as e:
        print('CLICKERR', str(e)[:1500])
    b.close()
