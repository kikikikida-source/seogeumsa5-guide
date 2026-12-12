#!/usr/bin/env python3
import os, threading, http.server, socketserver, json
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
SITE = '/workspace/seogeumsa5-site'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def __init__(self, *a, **k): super().__init__(*a, directory=SITE, **k)
class S(socketserver.TCPServer): allow_reuse_address = True
httpd = S(('127.0.0.1', 0), H); threading.Thread(target=httpd.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/' % httpd.server_address[1]
with sync_playwright() as pw:
    br = pw.chromium.launch()
    ctx = br.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, locale='ko-KR', service_workers='block')
    page = ctx.new_page()
    msgs = []
    page.on('console', lambda m: msgs.append(m.text[:120]))
    page.goto(BASE + '?v=328&h=4', wait_until='domcontentloaded', timeout=120000)
    page.wait_for_timeout(9000)
    page.evaluate("""()=>{const el=document.querySelector('.v185-onb'); if(el) el.remove();
      const m=document.getElementById('v200BriefModal'); if(m&&(m.classList.contains('is-open')||m.classList.contains('open'))){const x=m.querySelector('.x'); if(x)x.click(); m.classList.remove('is-open','open'); m.style.display='none';}}""")
    page.wait_for_timeout(2600)
    print(page.evaluate("""()=>{const h=document.getElementById('rvHeader');const cs=getComputedStyle(h);
      return {attr:h.getAttribute('data-v328h'), style:(h.getAttribute('style')||'').slice(0,160), height:cs.height, h:+h.getBoundingClientRect().height.toFixed(1),
        v328: !!window.SG5V328};}"""))
    for tab in ['biz','market','docs','lounge','home']:
        page.evaluate("(t)=>window.rvShowTab(t,{scroll:true})", tab)
        page.wait_for_timeout(1500)
        print(tab, page.evaluate("""()=>{const h=document.getElementById('rvHeader');const cs=getComputedStyle(h);
          return {attr:h.getAttribute('data-v328h'), style:(h.getAttribute('style')||'').slice(0,160), ch:cs.height, h:+h.getBoundingClientRect().height.toFixed(1)};}"""))
    print('console', [m for m in msgs if 'v328' in m][:5])
    br.close()
