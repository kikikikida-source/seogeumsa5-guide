#!/usr/bin/env python3
"""서브탭 전환 후 문서 높이가 언제 정리되는지 (360 라이브)."""
import os, json
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from playwright.sync_api import sync_playwright
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 360, 'height': 800}, device_scale_factor=1, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto('https://seogeumsa5-guide.vercel.app/?v=374c', wait_until='load', timeout=120000)
    pg.wait_for_timeout(9500)
    pg.add_style_tag(content='#v200BriefModal{display:none!important;pointer-events:none!important;visibility:hidden!important}')
    pg.evaluate("() => { const m=document.getElementById('v200BriefModal'); if(m) m.remove(); }")
    pg.locator('.rv-tabbar .rv-tab[data-tab="biz"]').first.click()
    pg.wait_for_timeout(2600)
    def snap(label):
        print(label, json.dumps(pg.evaluate("""() => {
          const panes=[...document.querySelectorAll('#pane-biz .rv-subpane')].map(e=>({id:e.id, act:e.classList.contains('is-active'), h:Math.round(e.getBoundingClientRect().height), disp:getComputedStyle(e).display}));
          return {docH:Math.round(document.documentElement.scrollHeight), panes};
        }"""), ensure_ascii=False))
    snap('biz-status')
    pg.locator('.rv-subtab:has-text("내 돈 계산")').first.click()
    for ms in (200, 400, 700, 1100, 1600, 2400):
        pg.wait_for_timeout(ms if ms == 200 else 250)
        snap('calc@%d' % ms)
    pg.locator('.rv-subtab:has-text("사업 현황")').first.click()
    for ms in (200, 500, 1000, 1800):
        pg.wait_for_timeout(ms if ms == 200 else 300)
        snap('status@%d' % ms)
    b.close()
