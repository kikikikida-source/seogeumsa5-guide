#!/usr/bin/env python3
"""라이브(v373.2) 기준선 — 사업 > 내 돈 계산의 지금 모습과 높이."""
import os, json, pathlib
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from playwright.sync_api import sync_playwright
OUT = pathlib.Path('/workspace/seogeumsa5-site/verify-audit-fix-2/live-before')
OUT.mkdir(exist_ok=True)
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
URL = 'https://seogeumsa5-guide.vercel.app/?v=baseline'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto(URL, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    print('VER', pg.evaluate("() => window.SG5_BUILD_VERSION"))
    pg.evaluate("""() => { const m=document.getElementById('v200BriefModal'); if(m){m.classList.remove('is-open');m.style.display='none';} }""")
    pg.wait_for_timeout(400)
    pg.locator('.rv-tabbar .rv-tab[data-tab="biz"]').first.click()
    pg.wait_for_timeout(2500)
    print('BIZ_DOC', pg.evaluate("() => Math.round(document.documentElement.scrollHeight)"))
    pg.locator('.rv-subtab:has-text("내 돈 계산")').first.click()
    pg.wait_for_timeout(2500)
    print('CALC', json.dumps(pg.evaluate("""() => {
      const pane=document.getElementById('sg5calc-pay');
      const secs=pane? [...pane.querySelectorAll(':scope > section, :scope > div')]:[];
      const vis=secs.filter(s=>getComputedStyle(s).display!=='none' && s.getBoundingClientRect().height>0);
      const pagers=[...document.querySelectorAll('.sg5-ps-pager, .a120-prog, .sg5-pager')].map(e=>({cls:String(e.className).slice(0,40), txt:e.textContent.replace(/\\s+/g,' ').trim().slice(0,20)}));
      return {docH:Math.round(document.documentElement.scrollHeight), paneH:pane?Math.round(pane.getBoundingClientRect().height):0,
              secs:secs.length, vis:vis.length, pagers:dns(), pick:document.querySelectorAll('.sg5c2-pick').length};
      function dns(){return 0}
    }"""), ensure_ascii=False))
    print('PAGER', json.dumps(pg.evaluate("""() => [...document.querySelectorAll('.sg5-ps-pager, .a120-prog, .sg5-pager, [class*=pager]')].map(e=>({cls:String(e.className).slice(0,50), txt:e.textContent.replace(/\\s+/g,' ').trim().slice(0,24), h:Math.round(e.getBoundingClientRect().height)})).slice(0,10)"""), ensure_ascii=False))
    pg.screenshot(path=str(OUT/'biz-calc-live.png'))
    pg.evaluate("() => { const s=document.getElementById('sg5calc-pay'); if(s) s.scrollIntoView({block:'start'}); }")
    pg.wait_for_timeout(700)
    pg.screenshot(path=str(OUT/'biz-calc-live2.png'))
    b.close()
