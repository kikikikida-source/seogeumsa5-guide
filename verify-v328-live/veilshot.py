#!/usr/bin/env python3
"""실제 탭 전환 중 '막이 불투명한 순간'을 잡아 스크린샷 — 헤더/탭바가 가려지는지."""
import os, threading, http.server, socketserver, sys
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
SITE = '/workspace/seogeumsa5-site'
OUT = '/workspace/seogeumsa5-site/verify-v328-live/vis'
MODE = sys.argv[1] if len(sys.argv) > 1 else 'local'
httpd = None
if MODE == 'local':
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def __init__(self, *a, **k): super().__init__(*a, directory=SITE, **k)
    class S(socketserver.TCPServer): allow_reuse_address = True
    httpd = S(('127.0.0.1', 0), H); threading.Thread(target=httpd.serve_forever, daemon=True).start()
    BASE = 'http://127.0.0.1:%d/' % httpd.server_address[1]
else:
    BASE = 'https://seogeumsa5-guide.vercel.app/'
with sync_playwright() as pw:
    br = pw.chromium.launch()
    ctx = br.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True,
        locale='ko-KR', service_workers='block')
    page = ctx.new_page()
    page.goto(BASE + '?s=3', wait_until='domcontentloaded', timeout=120000)
    page.wait_for_timeout(9000)
    page.evaluate("""()=>{const el=document.querySelector('.v185-onb'); if(el) el.remove();
      const m=document.getElementById('v200BriefModal'); if(m&&(m.classList.contains('is-open')||m.classList.contains('open'))){const x=m.querySelector('.x'); if(x)x.click(); m.classList.remove('is-open','open'); m.style.display='none';}}""")
    page.wait_for_timeout(600)
    # 막이 불투명해지는 순간을 잡는 감시자
    page.evaluate("""()=>{ window.__hit=0;
      (function loop(){ var v=document.getElementById('sg5V328Veil');
        if (v && +getComputedStyle(v).opacity > 0.97) window.__hit=1;
        requestAnimationFrame(loop); })(); }""")
    page.touchscreen.tap(273, 800)
    page.wait_for_function("() => window.__hit === 1", timeout=4000)
    page.screenshot(path=OUT + '/' + MODE + '-veil-hit.png')
    page.wait_for_timeout(1200)
    page.screenshot(path=OUT + '/' + MODE + '-veil-after.png')
    print('ok', MODE)
    br.close()
