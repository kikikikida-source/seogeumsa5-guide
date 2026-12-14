#!/usr/bin/env python3
"""목차 시트를 그 시트의 ✕ 로 닫았을 때 위치가 유지되는지."""
import os, json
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
    pg.evaluate("() => { ['v200BriefModal','a246Sheet'].forEach(id=>{const m=document.getElementById(id); if(m){m.remove();}}); }")
    pg.click('.rv-tabbar .rv-tab:has-text("사업")'); pg.wait_for_timeout(2000)
    out = {}
    for label, how in [('own-x', 'x'), ('esc-after-3s', 'esc')]:
        pg.evaluate("() => window.scrollTo(0, 3000)"); pg.wait_for_timeout(700)
        pg.click('button:has-text("목차")', timeout=6000); pg.wait_for_timeout(2600)
        y_open = pg.evaluate('window.scrollY')
        is_open = pg.evaluate("() => { const s=document.getElementById('sg5BizToc'); return !!(s && s.classList.contains('is-open')); }")
        if how == 'x':
            pg.evaluate("""() => { const s=document.getElementById('sg5BizToc'); const x=s && s.querySelector('.rv-sheet-x,.a246-x,.x,[aria-label=\"닫기\"]'); if(x) x.click(); }""")
        else:
            pg.keyboard.press('Escape')
        pg.wait_for_timeout(1600)
        out[label] = {'open': y_open, 'tocWasOpen': is_open,
                      'after': pg.evaluate('window.scrollY'),
                      'tocStillOpen': pg.evaluate("() => { const s=document.getElementById('sg5BizToc'); return !!(s && s.classList.contains('is-open')); }")}
    print(json.dumps(out, ensure_ascii=False, indent=1))
    b.close()
