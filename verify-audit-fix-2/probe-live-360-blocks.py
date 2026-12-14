#!/usr/bin/env python3
"""라이브 360px — 내 돈 계산 화면에서 문서를 구성하는 블록들."""
import os, json
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from playwright.sync_api import sync_playwright
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 360, 'height': 800}, device_scale_factor=1, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto('https://seogeumsa5-guide.vercel.app/?v=374b', wait_until='load', timeout=120000)
    pg.wait_for_timeout(9500)
    pg.add_style_tag(content='#v200BriefModal{display:none!important;pointer-events:none!important;visibility:hidden!important}')
    pg.evaluate("() => { const m=document.getElementById('v200BriefModal'); if(m) m.remove(); }")
    pg.locator('.rv-tabbar .rv-tab[data-tab="biz"]').first.click()
    pg.wait_for_timeout(2400)
    print('BIZ', pg.evaluate("() => Math.round(document.documentElement.scrollHeight)"))
    pg.locator('.rv-subtab:has-text("내 돈 계산")').first.click()
    pg.wait_for_timeout(2400)
    print(json.dumps(pg.evaluate("""() => {
      const out=[];
      document.querySelectorAll('#pane-biz > *, #pane-biz section, #pane-biz .rv-subpane').forEach(e=>{
        const r=e.getBoundingClientRect();
        if(r.height<40) return;
        out.push({tag:e.tagName, id:e.id, cls:String(e.className).slice(0,34), h:Math.round(r.height)});
      });
      return {docH:Math.round(document.documentElement.scrollHeight), blocks: out.slice(0,18)};
    }"""), ensure_ascii=False, indent=1))
    b.close()
