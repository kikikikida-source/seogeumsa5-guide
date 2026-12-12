#!/usr/bin/env python3
"""구조 확인: 헤더/탭바/막의 부모와 z-index."""
import os, threading, http.server, socketserver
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
    page.goto(BASE + '?s=1', wait_until='domcontentloaded', timeout=120000)
    page.wait_for_timeout(9000)
    print(page.evaluate("""()=>{
      function info(el,name){ if(!el) return [name,'none'];
        var cs=getComputedStyle(el); var p=el.parentElement;
        return [name, el.tagName, (el.className||'').toString().slice(0,40), 'parent='+(p?p.tagName+'.'+(p.className||'').toString().split(' ')[0]:'-'), 'pos='+cs.position, 'z='+cs.zIndex, 'isolation='+cs.isolation, 'transform='+cs.transform.slice(0,18)]; }
      var h=document.getElementById('rvHeader');
      var out=[info(h,'header'), info(document.querySelector('.rv-app'),'rv-app'), info(document.querySelector('.rv-panes'),'rv-panes'),
        info(document.querySelector('.rv-tabbar'),'tabbar'), info(document.documentElement,'html')];
      // 조상 사슬
      var chain=[], el=h; while(el&&el!==document.body){ chain.push(el.tagName+'.'+(el.className||'').toString().split(' ')[0]+'(z='+getComputedStyle(el).zIndex+',pos='+getComputedStyle(el).position+')'); el=el.parentElement; }
      return {out:out, headerChain:chain, theme:document.documentElement.getAttribute('data-theme')};
    }"""))
    br.close()
