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
    pg.wait_for_timeout(9000)
    pg.evaluate(open('verify-audit-fix-1/trace-scroll.js').read())
    pg.evaluate("() => { ['v200BriefModal','a246Sheet'].forEach(id=>{const m=document.getElementById(id); if(m){m.style.display='none';}}); }")
    pg.wait_for_timeout(400)
    pg.click('.rv-tabbar .rv-tab:has-text("소통")')
    pg.wait_for_timeout(2000)
    print('y', pg.evaluate('window.scrollY'))
    print(json.dumps(pg.evaluate('window.__trace'), ensure_ascii=False, indent=1)[:3000])
    b.close()
