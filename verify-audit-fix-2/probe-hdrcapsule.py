#!/usr/bin/env python3
"""biz 탭 헤더 안 캡슐의 정체."""
import os, json, threading, functools
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8982'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/index.html' % PORT
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto(BASE, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("() => { const m=document.getElementById('v200BriefModal'); if(m){m.classList.remove('is-open'); m.style.display='none';} }")
    pg.click('.rv-tabbar .rv-tab:has-text("사업")'); pg.wait_for_timeout(2500)
    print(json.dumps(pg.evaluate("""() => {
      const desc=(e)=>{ if(!e) return null; const r=e.getBoundingClientRect(); const cs=getComputedStyle(e);
        return {tag:e.tagName, id:e.id, cls:e.className.toString().slice(0,50), x:Math.round(r.x), y:Math.round(r.y), w:Math.round(r.width), h:Math.round(r.height), d:cs.display, pos:cs.position, bg:cs.backgroundColor, br:cs.borderRadius, op:cs.opacity, z:cs.zIndex, txt:(e.innerText||'').slice(0,20)}; };
      const out={head:[...document.querySelector('#rvHeader .rv-head').children].map(desc),
        headKids:[...document.querySelectorAll('#rvHeader .rv-head *')].slice(0,14).map(desc),
        at:[[120,26],[140,26],[160,26]].map(([x,y])=>{const e=document.elementFromPoint(x,y); return e?desc(e):null;}),
        topLevel:[...document.querySelector('#rvApp').children].slice(0,8).map(desc)};
      return out;
    }"""), ensure_ascii=False, indent=1))
    b.close()
