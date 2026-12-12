#!/usr/bin/env python3
"""v328 — 탭 전환 한 번의 프레임별 상태(막·유령·활성화면·전환클래스)를 찍는다."""
import os, json, threading, http.server, socketserver, sys
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
SITE = '/workspace/seogeumsa5-site'
MODE = sys.argv[1] if len(sys.argv) > 1 else 'local'
N = int(sys.argv[2]) if len(sys.argv) > 2 else 26
httpd = None
if MODE == 'local':
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def __init__(self, *a, **k): super().__init__(*a, directory=SITE, **k)
    class S(socketserver.TCPServer): allow_reuse_address = True
    httpd = S(('127.0.0.1', 0), H)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    BASE = 'http://127.0.0.1:%d/' % httpd.server_address[1]
else:
    BASE = 'https://seogeumsa5-guide.vercel.app/'

with sync_playwright() as pw:
    br = pw.chromium.launch()
    ctx = br.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True,
        locale='ko-KR', service_workers='block')
    page = ctx.new_page()
    page.goto(BASE + '?d=1', wait_until='domcontentloaded', timeout=120000)
    page.wait_for_timeout(9000)
    page.evaluate("""()=>{const el=document.querySelector('.v185-onb'); if(el) el.remove();
      const m=document.getElementById('v200BriefModal'); if(m&&(m.classList.contains('is-open')||m.classList.contains('open'))){const x=m.querySelector('.x'); if(x)x.click(); m.classList.remove('is-open','open'); m.style.display='none';}}""")
    page.wait_for_timeout(500)
    page.evaluate("""()=>{
      window.__dbg=[]; var t0=performance.now();
      (function loop(){
        var v=document.getElementById('sg5V328Veil');
        var g=document.querySelector('.rv-pane.v270-ghost,.rv-pane.v262-ghost');
        var act=document.querySelector('.rv-pane.is-active');
        window.__dbg.push({t:Math.round(performance.now()-t0),
          vp: v&&v.parentElement? v.parentElement.className : null,
          hz: (function(){var h=document.getElementById('rvHeader');return h?getComputedStyle(h).zIndex:'-'})(),
          veil: v? +(+getComputedStyle(v).opacity).toFixed(3) : null,
          gh: g?1:0, ghVis: g?getComputedStyle(g).visibility:null, ghOp: g?+(+getComputedStyle(g).opacity).toFixed(2):null,
          act: act?act.id:'', sw: document.body.className.indexOf('v328-switching')>=0?'SW':''});
        requestAnimationFrame(loop);
      })();
      window.__mark=function(){ t0=performance.now(); window.__dbg.length=0; };
    }""")
    page.evaluate("() => window.__mark()")
    page.touchscreen.tap(273, 800)
    page.wait_for_timeout(2500)
    rows = page.evaluate("()=>window.__dbg")
    for r in rows[:N]:
        print(r)
    print('...total frames', len(rows))
    br.close()
