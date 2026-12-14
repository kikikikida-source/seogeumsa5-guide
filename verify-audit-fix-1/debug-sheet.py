#!/usr/bin/env python3
"""Escape 로 시트를 닫을 때 스크롤이 0 이 되는 출처 추적."""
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
    pg.evaluate("() => { ['v200BriefModal','a246Sheet'].forEach(id=>{const m=document.getElementById(id); if(m){m.style.display='none';}}); }")
    pg.click('.rv-tabbar .rv-tab:has-text("사업")'); pg.wait_for_timeout(1500)
    pg.evaluate("() => window.scrollTo(0, 3000)"); pg.wait_for_timeout(600)
    pg.evaluate(open('verify-audit-fix-1/trace-scroll.js').read())
    pg.click('button:has-text("목차")', timeout=6000); pg.wait_for_timeout(1200)
    y_open = pg.evaluate('window.scrollY')
    print('open at', y_open)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(1200)
    print('after', pg.evaluate('window.scrollY'))
    print(json.dumps(pg.evaluate('window.__trace'), ensure_ascii=False, indent=1)[:2500])
    print('hist', json.dumps(pg.evaluate('({len: history.length, st: history.state})'), ensure_ascii=False))
    b.close()
