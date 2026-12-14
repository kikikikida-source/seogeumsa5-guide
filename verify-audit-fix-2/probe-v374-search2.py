#!/usr/bin/env python3
"""시세 탭에서 헤더 돋보기 → 검색 도크/딤이 실제로 열리는지."""
import os, json, threading, functools
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8987'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto('http://127.0.0.1:%d/index.html' % PORT, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("""() => { const m=document.getElementById('v200BriefModal'); if(m){m.classList.remove('is-open');m.style.display='none';}
      const b=document.querySelector('.rv-tabbar .rv-tab[data-tab="market"]'); if(b)b.click(); }""")
    pg.wait_for_timeout(2600)
    for label in ['1차', '2차']:
        pg.evaluate("() => document.getElementById('sg5TopSearch').click()")
        for ms in (250, 900, 1800):
            pg.wait_for_timeout(ms if ms == 250 else ms - 250)
            print(label, ms, json.dumps(pg.evaluate("""() => {
              const f=document.getElementById('phSearchForm'), d=document.getElementById('sg5SearchDim');
              return {disp:f&&getComputedStyle(f).display, inline:f&&f.getAttribute('style'), h:f&&f.offsetHeight,
                      cls:f&&f.className.slice(0,40), dimOn:d&&d.classList.contains('is-on')};
            }"""), ensure_ascii=False))
        # 닫고 다시
        pg.evaluate("() => { const f=document.getElementById('phSearchForm'); if(f){ f.style.display='none'; } }")
        pg.wait_for_timeout(400)
    pg.screenshot(path='/workspace/seogeumsa5-site/verify-audit-fix-2/_probe-search3.png')
    b.close()
