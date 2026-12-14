#!/usr/bin/env python3
"""라이브 — 목차·검색으로 숨은 계산기(sg5Tornado 등)로 이동하면 그 칩이 열리는지."""
import os, json
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from playwright.sync_api import sync_playwright
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto('https://seogeumsa5-guide.vercel.app/?v=374g', wait_until='load', timeout=120000)
    pg.wait_for_timeout(9500)
    pg.add_style_tag(content='#v200BriefModal{display:none!important;pointer-events:none!important;visibility:hidden!important}')
    pg.evaluate("() => { const m=document.getElementById('v200BriefModal'); if(m) m.remove(); }")
    pg.locator('.rv-tabbar .rv-tab[data-tab="biz"]').first.click()
    pg.wait_for_timeout(2400)
    for target in ['sg5Tornado', 'calc', 'sg5TempHome']:
        pg.evaluate("(id) => { if(window.sg5JumpTo) window.sg5JumpTo(id); }", target)
        pg.wait_for_timeout(1300)
        print(target, json.dumps(pg.evaluate("""() => {
          const pane=[...document.querySelectorAll('.sg5calc-pane')].find(p=>getComputedStyle(p).display!=='none');
          const bar=pane&&pane.querySelector('.sg5c2-pick');
          const on=bar&&bar.querySelector('button.is-on');
          const el=document.getElementById(arguments[0]);
          return {pane:pane&&pane.id, chip:on&&on.textContent.trim(),
                  visible: el? el.getBoundingClientRect().height>0:null,
                  h: el? Math.round(el.getBoundingClientRect().height):null,
                  y: Math.round(scrollY)};
        }""".replace('arguments[0]', repr(target).replace("'", '"'))), ensure_ascii=False))
    b.close()
