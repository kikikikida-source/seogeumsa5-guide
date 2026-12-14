#!/usr/bin/env python3
import os, json, threading, functools
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8979'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto('http://127.0.0.1:%d/index.html' % PORT, wait_until='load', timeout=120000)
    pg.wait_for_timeout(8000)
    print(json.dumps(pg.evaluate("""() => {
      const h=document.documentElement, b=document.body;
      const hd=document.getElementById('rvHeader');
      const ic=document.querySelector('#rvHeader .rv-util');
      const app=document.querySelector('.rv-app');
      return {htmlZoom:getComputedStyle(h).zoom, bodyZoom:getComputedStyle(b).zoom,
              htmlTransform:getComputedStyle(h).transform, bodyTransform:getComputedStyle(b).transform,
              appTransform: app?getComputedStyle(app).transform:null,
              hdTransform:getComputedStyle(hd).transform,
              icW:getComputedStyle(ic).width, icRect:ic.getBoundingClientRect().width,
              hdW:hd.getBoundingClientRect().width, vw:innerWidth,
              fs:getComputedStyle(b).fontSize};
    }"""), ensure_ascii=False))
    b.close()
