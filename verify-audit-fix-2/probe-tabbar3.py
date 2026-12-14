#!/usr/bin/env python3
"""탭 라벨 고스트의 정체 — 의사요소 content·data 속성."""
import os, json, threading, functools
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8978'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/index.html' % PORT
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto(BASE, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9500)
    pg.evaluate("() => { const m=document.getElementById('v200BriefModal'); if(m){m.classList.remove('is-open'); m.style.display='none';} }")
    pg.wait_for_timeout(600)
    print(json.dumps(pg.evaluate("""() => [...document.querySelectorAll('.rv-tabbar .rv-tab')].map(t=>{
      const b=getComputedStyle(t,'::before'), a=getComputedStyle(t,'::after');
      const s=t.querySelector('span'); const cs=s?getComputedStyle(s,'::before'):null; const cs2=s?getComputedStyle(s,'::after'):null;
      return {txt:t.innerText.replace(/\\s+/g,' '), attrs:[...t.attributes].map(x=>x.name+'='+x.value).join('|'),
        before:b.content, after:a.content, spanBefore:cs?cs.content:null, spanAfter:cs2?cs2.content:null,
        spanColor:s?getComputedStyle(s).color:null, spanFont:s?getComputedStyle(s).fontSize:null};
    })"""), ensure_ascii=False, indent=1))
    b.close()
