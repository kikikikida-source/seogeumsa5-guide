#!/usr/bin/env python3
"""뉴스 뒤 헤더 돋보기 클릭이 전달되는지 · 함수 직접 호출은 되는지."""
import os, json, threading, functools
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8997'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
S = """() => {
  const f=document.getElementById('phSearchForm');
  return {disp:f&&getComputedStyle(f).display, h:f&&f.offsetHeight, st:f&&f.getAttribute('style')};
}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto('http://127.0.0.1:%d/index.html' % PORT, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("""() => { const m=document.getElementById('v200BriefModal'); if(m) m.remove();
      window.__clicks=[]; document.addEventListener('click', e=>{ const t=e.target.closest&&e.target.closest('#sg5TopSearch'); if(t) window.__clicks.push('hit'); }, true); }""")
    pg.locator('.rv-tabbar .rv-tab[data-tab="market"]').first.click()
    pg.wait_for_timeout(2500)
    pg.locator('#sg5TopSearch').click()
    pg.wait_for_timeout(900)
    print('after tab switch, click:', json.dumps(pg.evaluate(S), ensure_ascii=False), pg.evaluate("() => window.__clicks"))
    pg.evaluate("() => { const f=document.getElementById('phSearchForm'); if(f) f.style.display='none'; }")
    pg.wait_for_timeout(400)
    # 뉴스 모달
    pg.evaluate("() => window.openNewsModal && window.openNewsModal(0)")
    pg.wait_for_timeout(1400)
    pg.evaluate("() => window.closeNewsModal && window.closeNewsModal(true)")
    pg.wait_for_timeout(900)
    pg.locator('#sg5TopSearch').click()
    pg.wait_for_timeout(1200)
    print('after news, click:', json.dumps(pg.evaluate(S), ensure_ascii=False), pg.evaluate("() => window.__clicks"))
    pg.evaluate("() => window.sg5OpenSearchFromRank && window.sg5OpenSearchFromRank()")
    pg.wait_for_timeout(800)
    print('direct call:', json.dumps(pg.evaluate(S), ensure_ascii=False))
    b.close()
