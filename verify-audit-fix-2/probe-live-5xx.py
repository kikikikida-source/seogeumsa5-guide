#!/usr/bin/env python3
"""라이브에서 5xx 응답이 무엇인지 URL 까지 확인."""
import os, json
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from playwright.sync_api import sync_playwright
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
bad = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.on('response', lambda r: bad.append(str(r.status) + ' ' + r.url[:150]) if r.status >= 400 else None)
    pg.goto('https://seogeumsa5-guide.vercel.app/?v=374f', wait_until='load', timeout=120000)
    pg.wait_for_timeout(9500)
    pg.add_style_tag(content='#v200BriefModal{display:none!important;pointer-events:none!important;visibility:hidden!important}')
    pg.evaluate("() => { const m=document.getElementById('v200BriefModal'); if(m) m.remove(); }")
    pg.locator('.rv-tabbar .rv-tab[data-tab="market"]').first.click()
    pg.wait_for_timeout(3000)
    pg.evaluate("() => window.openNewsModal && window.openNewsModal(0)")
    pg.wait_for_timeout(2000)
    print(json.dumps([x for x in bad if not x.startswith('404')][:10], ensure_ascii=False, indent=1))
    print('404:', json.dumps([x for x in bad if x.startswith('404')][:6], ensure_ascii=False))
    b.close()
