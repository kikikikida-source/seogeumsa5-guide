#!/usr/bin/env python3
"""biz-status D-17 세 지점 캡처."""
import os, json, threading, functools
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8980'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/index.html' % PORT
OUT = __import__('pathlib').Path(__file__).parent
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto(BASE, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("() => { const m=document.getElementById('v200BriefModal'); if(m){m.classList.remove('is-open'); m.style.display='none';} }")
    pg.click('.rv-tabbar .rv-tab:has-text("사업")'); pg.wait_for_timeout(2500)
    for name, y in [('dday1', 4560), ('dday2', 6060), ('dday3', 6800)]:
        pg.evaluate("(y) => window.scrollTo(0, y)", y)
        pg.wait_for_timeout(1200)
        pg.screenshot(path=str(OUT/('biz-%s.png' % name)))
    print(json.dumps(pg.evaluate("""() => {
      const out=[];
      document.querySelectorAll('#pane-biz *').forEach(e=>{
        if(e.children.length) return;
        if(!/^D[-−]\\s?17$/.test((e.textContent||'').trim())) return;
        let chain=[], n=e;
        for(let i=0;i<6&&n;i++){ chain.push(n.tagName+'.'+(n.className||'').toString().slice(0,26)+(n.id?'#'+n.id:'')); n=n.parentElement; }
        out.push({chain, sec:(e.closest('section')||{}).id});
      });
      return out;
    }"""), ensure_ascii=False, indent=1))
    b.close()
