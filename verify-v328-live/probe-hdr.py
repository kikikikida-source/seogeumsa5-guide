#!/usr/bin/env python3
"""전환 중 헤더가 왜 안 보이는가 — position/opacity/스택 순서 로그."""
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
    page.goto(BASE + '?s=11', wait_until='domcontentloaded', timeout=120000)
    page.wait_for_timeout(9000)
    page.evaluate("""()=>{const el=document.querySelector('.v185-onb'); if(el) el.remove();
      const m=document.getElementById('v200BriefModal'); if(m&&(m.classList.contains('is-open')||m.classList.contains('open'))){const x=m.querySelector('.x'); if(x)x.click(); m.classList.remove('is-open','open'); m.style.display='none';}}""")
    page.wait_for_timeout(600)
    page.evaluate("""()=>{
      window.__p=[];
      function snap(tag){
        var h=document.getElementById('rvHeader'); var cs=getComputedStyle(h);
        var g=document.querySelector('.rv-pane.v270-ghost');
        var gs=g?getComputedStyle(g):null;
        var stack=document.elementsFromPoint(195,40).slice(0,4).map(function(e){return e.tagName+'.'+(typeof e.className==='string'?e.className.split(' ')[0]:'')});
        window.__p.push({tag:tag, hdr:[cs.position,cs.zIndex,cs.opacity,cs.visibility,cs.display],
          ghost: g? [gs.position,gs.zIndex,gs.opacity,gs.visibility, g.style.top, g.style.transform] : null,
          stack:stack});
      }
      window.__snap=snap;
      (function loop(){ if(window.__go) snap(Math.round(performance.now())); requestAnimationFrame(loop); })();
    }""")
    page.evaluate("() => { window.__go = 1; }")
    page.touchscreen.tap(273, 800)
    page.wait_for_timeout(1600)
    page.evaluate("() => { window.__go = 0; }")
    for r in page.evaluate("()=>window.__p")[:16]:
        print(r)
    br.close()
