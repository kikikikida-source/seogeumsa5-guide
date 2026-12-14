#!/usr/bin/env python3
"""뉴스 모달을 쓰고 난 뒤 검색 딤이 켜지는지 — 상태를 0.3초 간격으로 본다."""
import os, json, threading, functools, pathlib
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8995'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    msgs = []
    pg.on('console', lambda m: msgs.append(m.type + ':' + m.text[:160]))
    pg.goto('http://127.0.0.1:%d/index.html' % PORT, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("""() => { const m=document.getElementById('v200BriefModal'); if(m){m.remove();} }""")
    # 뉴스 모달 사용
    pg.locator('.rv-tabbar .rv-tab[data-tab="market"]').first.click()
    pg.wait_for_timeout(2500)
    pg.evaluate("() => window.openNewsModal && window.openNewsModal(0)")
    pg.wait_for_timeout(1500)
    pg.locator('#newsNextBtn').click()
    pg.wait_for_timeout(900)
    pg.evaluate("() => window.closeNewsModal && window.closeNewsModal(true)")
    pg.wait_for_timeout(900)
    # 검색
    pg.locator('#sg5TopSearch').click()
    for ms in (200, 400, 600, 900, 1400):
        pg.wait_for_timeout(ms if ms == 200 else 250)
        print(ms, json.dumps(pg.evaluate("""() => {
          const f=document.getElementById('phSearchForm'), d=document.getElementById('sg5SearchDim');
          return {disp:f&&getComputedStyle(f).display, h:f&&f.offsetHeight, st:f&&f.getAttribute('style'),
                  dim:!!d, on:d&&d.classList.contains('is-on'), op:d&&getComputedStyle(d).opacity,
                  body:document.body.className.slice(0,60)};
        }"""), ensure_ascii=False))
    print('MSGS', json.dumps([m for m in msgs if 'v374' in m or 'error' in m.lower()][:8], ensure_ascii=False))
    b.close()
