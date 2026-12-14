#!/usr/bin/env python3
"""계산기 패널별 섹션 제목(키커·h2) 수집 — 칩 라벨 설계용."""
import os, json, threading, functools
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8979'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/index.html' % PORT
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=1, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto(BASE, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("() => { const m=document.getElementById('v200BriefModal'); if(m){m.classList.remove('is-open'); m.style.display='none';} }")
    pg.click('.rv-tabbar .rv-tab:has-text("사업")'); pg.wait_for_timeout(2200)
    pg.click('button[role=tab]:has-text("내 돈 계산")'); pg.wait_for_timeout(2600)
    d = pg.evaluate("""() => {
      const out={};
      ['pay','tax','loan','misc'].forEach(g=>{
        const p=document.getElementById('sg5calc-'+g);
        out[g]=[...p.children].filter(e=>e.tagName==='SECTION'||(e.tagName==='DIV'&&!e.classList.contains('sg5calc-pane')&&!e.classList.contains('sg5calc-tabs')&&e.id!=='sg5MyCond')).map(e=>{
          const k=e.querySelector('.section-kicker');
          const h=e.querySelector('h2');
          return {id:e.id||e.className.slice(0,20), kicker:(k?k.innerText:'').replace(/\\s+/g,' ').trim().slice(0,40), h2:(h?h.innerText:'').replace(/\\s+/g,' ').trim().slice(0,40)};
        });
      });
      return out;
    }""")
    print(json.dumps(d, ensure_ascii=False, indent=1))
    b.close()
