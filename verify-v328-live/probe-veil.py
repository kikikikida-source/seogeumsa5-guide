#!/usr/bin/env python3
"""실제 전환 중 '헤더 위에 막이 있는가'를 DOM으로 확인."""
import os, threading, http.server, socketserver, sys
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
    page.goto(BASE + '?s=9', wait_until='domcontentloaded', timeout=120000)
    page.wait_for_timeout(9000)
    page.evaluate("""()=>{const el=document.querySelector('.v185-onb'); if(el) el.remove();
      const m=document.getElementById('v200BriefModal'); if(m&&(m.classList.contains('is-open')||m.classList.contains('open'))){const x=m.querySelector('.x'); if(x)x.click(); m.classList.remove('is-open','open'); m.style.display='none';}}""")
    page.wait_for_timeout(600)
    page.evaluate("""()=>{
      window.__probe = [];
      (function loop(){
        var v=document.getElementById('sg5V328Veil');
        if (v && +getComputedStyle(v).opacity > 0.9 && !v.__p) {
          v.__p = 1;
          var prev = v.style.pointerEvents;
          v.style.pointerEvents = 'auto';
          var top40 = document.elementFromPoint(195, 40);
          var top300 = document.elementFromPoint(195, 300);
          v.style.pointerEvents = prev;
          window.__probe.push({t: Math.round(performance.now()),
            top40: top40 ? top40.tagName + '#' + (top40.id || '') + '.' + (top40.className || '').toString().slice(0, 24) : null,
            top300: top300 ? top300.tagName + '#' + (top300.id || '') + '.' + (top300.className || '').toString().slice(0, 24) : null,
            vp: v.parentElement.className, vz: getComputedStyle(v).zIndex,
            hz: getComputedStyle(document.getElementById('rvHeader')).zIndex});
        }
        requestAnimationFrame(loop);
      })();
    }""")
    page.touchscreen.tap(273, 800)
    page.wait_for_timeout(2500)
    print(page.evaluate("()=>window.__probe"))
    br.close()
