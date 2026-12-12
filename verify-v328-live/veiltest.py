#!/usr/bin/env python3
"""막을 opacity 1로 두고 스크린샷 — 헤더가 덮이는지 눈으로 확인."""
import os, threading, http.server, socketserver
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
SITE = '/workspace/seogeumsa5-site'
OUT = '/workspace/seogeumsa5-site/verify-v328-live/vis'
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
    page.goto(BASE + '?s=2', wait_until='domcontentloaded', timeout=120000)
    page.wait_for_timeout(9000)
    page.evaluate("""()=>{const el=document.querySelector('.v185-onb'); if(el) el.remove();
      const m=document.getElementById('v200BriefModal'); if(m&&m.classList.contains('is-open')){const x=m.querySelector('.x'); if(x)x.click();}}""")
    page.wait_for_timeout(600)
    page.screenshot(path=OUT + '/veil-test-0.png')
    page.evaluate("""()=>{
      var v=document.createElement('div'); v.id='sg5V328Veil';
      v.style.cssText='position:fixed;left:0;right:0;top:0;bottom:0;z-index:75;pointer-events:none;background:#F4F6F9;opacity:0.5;will-change:opacity;';
      (document.querySelector('.rv-app')||document.body).appendChild(v);
    }""")
    page.wait_for_timeout(400)
    page.screenshot(path=OUT + '/veil-test-half.png')
    print(page.evaluate("""()=>{var h=document.getElementById('rvHeader');var r=h.getBoundingClientRect();var v=document.getElementById('sg5V328Veil');return {hdr:[r.x,r.y,r.width,r.height], veilZ:getComputedStyle(v).zIndex, hdrZ:getComputedStyle(h).zIndex};}"""))
    br.close()
