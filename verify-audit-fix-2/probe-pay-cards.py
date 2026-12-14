#!/usr/bin/env python3
"""pay 패널의 558px 카드들이 무엇인지 확인 — 제목·본문·높이 구성."""
import os, json, pathlib, threading, functools
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8972'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/index.html' % PORT
OUT = pathlib.Path(__file__).parent
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=1, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto(BASE, wait_until='load', timeout=120000)
    pg.wait_for_timeout(8000)
    pg.evaluate("() => { document.querySelectorAll('.rv-sheet.is-open,.modal.show').forEach(m=>m.classList.remove('is-open','show')); const x=document.querySelector('#v200BriefModal .x'); if(x)x.click(); }")
    pg.click('.rv-tabbar .rv-tab:has-text("사업")'); pg.wait_for_timeout(2000)
    pg.click('button[role=tab]:has-text("내 돈 계산")'); pg.wait_for_timeout(2500)
    d = pg.evaluate("""() => {
      const p=document.getElementById('sg5calc-pay');
      return [...p.querySelectorAll(':scope > section, :scope > div')].map(e=>{
        const cs=getComputedStyle(e);
        return {id:e.id||e.className.slice(0,24), h:Math.round(e.getBoundingClientRect().height),
          cv:cs.contentVisibility, disp:cs.display, txt:(e.innerText||'').replace(/\\s+/g,' ').slice(0,160),
          kids:[...e.children].map(c=>c.tagName+'.'+(c.className||'').toString().slice(0,28)+':'+Math.round(c.getBoundingClientRect().height)).slice(0,8)};
      });
    }""")
    for e in d:
        print(json.dumps(e, ensure_ascii=False))
    pg.screenshot(path=str(OUT/'base-pay-top.png'))
    pg.evaluate("() => { const p=document.getElementById('sg5calc-pay'); window.scrollTo(0, p.getBoundingClientRect().top+scrollY+1200); }")
    pg.wait_for_timeout(900)
    pg.screenshot(path=str(OUT/'base-pay-mid.png'))
    b.close()
