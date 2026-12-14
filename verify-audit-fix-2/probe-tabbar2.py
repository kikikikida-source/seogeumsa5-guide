#!/usr/bin/env python3
"""하단 탭바 확대 캡처 + 탭 DOM 구조."""
import os, json, pathlib, threading, functools
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8977'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/index.html' % PORT
OUT = pathlib.Path(__file__).parent
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=3, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto(BASE, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9500)
    pg.evaluate("() => { const m=document.getElementById('v200BriefModal'); if(m){m.classList.remove('is-open'); m.style.display='none';} }")
    pg.wait_for_timeout(800)
    pg.screenshot(path=str(OUT/'tabbar-zoom.png'), clip={'x':0,'y':760,'width':390,'height':84})
    print(json.dumps(pg.evaluate("""() => [...document.querySelectorAll('.rv-tabbar .rv-tab')].map(t=>({html:t.innerHTML.replace(/\\s+/g,' ').slice(0,300), h:Math.round(t.getBoundingClientRect().height)}))"""), ensure_ascii=False, indent=1))
    b.close()
