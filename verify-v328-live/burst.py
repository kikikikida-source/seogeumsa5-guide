#!/usr/bin/env python3
"""전환 중 연속 '실제 스크린샷'(CDP surface) — 영상과 별개로 진짜 화면을 확인."""
import os, threading, http.server, socketserver, sys, time
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
SITE = '/workspace/seogeumsa5-site'
MODE = sys.argv[1] if len(sys.argv) > 1 else 'local'
OUT = '/workspace/seogeumsa5-site/verify-v328-live/vis'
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
    ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True,
        locale='ko-KR', service_workers='block')
    page = ctx.new_page()
    page.goto(BASE + '?sh=1', wait_until='domcontentloaded', timeout=120000)
    page.wait_for_timeout(9000)
    page.evaluate("""()=>{const el=document.querySelector('.v185-onb'); if(el) el.remove();
      const m=document.getElementById('v200BriefModal'); if(m&&(m.classList.contains('is-open')||m.classList.contains('open'))){const x=m.querySelector('.x'); if(x)x.click(); m.classList.remove('is-open','open'); m.style.display='none';}}""")
    page.wait_for_timeout(700)
    page.touchscreen.tap(273, 800)
    for i in range(7):
        try:
            info = page.evaluate("""()=>{const v=document.getElementById('sg5V328Veil');return v?+ (+getComputedStyle(v).opacity).toFixed(2):null}""")
            page.screenshot(path='%s/shot-%s-%d.png' % (OUT, MODE, i))
            print(i, 'veil', info)
        except Exception as e:
            print(i, 'err', e)
        page.wait_for_timeout(60)
    br.close()
