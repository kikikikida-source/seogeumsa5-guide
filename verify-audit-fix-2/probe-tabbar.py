#!/usr/bin/env python3
"""하단 탭바 중복 여부 확인."""
import os, json, pathlib, threading, functools
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8976'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/index.html' % PORT
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto(BASE, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("() => { const m=document.getElementById('v200BriefModal'); if(m){m.classList.remove('is-open'); m.style.display='none';} }")
    pg.wait_for_timeout(600)
    print(json.dumps(pg.evaluate("""() => {
      const bars=[...document.querySelectorAll('.rv-tabbar,[class*=tabbar]')].map(e=>{const r=e.getBoundingClientRect();return {cls:e.className.toString().slice(0,50), id:e.id, y:Math.round(r.y), h:Math.round(r.height), vis:getComputedStyle(e).display+'/'+getComputedStyle(e).visibility+'/'+getComputedStyle(e).opacity, tabs:[...e.querySelectorAll('.rv-tab')].map(t=>t.innerText.replace(/\\s+/g,' ').trim())};});
      return bars;
    }"""), ensure_ascii=False, indent=1))
    b.close()
