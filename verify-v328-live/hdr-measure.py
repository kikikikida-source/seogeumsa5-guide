#!/usr/bin/env python3
"""헤더 높이를 탭마다 여러 시점에서 재고, 헤더만 크게 캡처한다."""
import os, threading, http.server, socketserver, sys
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
SITE = '/workspace/seogeumsa5-site'
OUT = '/workspace/seogeumsa5-site/verify-v328-live'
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
    ctx = br.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, locale='ko-KR', service_workers='block')
    page = ctx.new_page()
    page.goto(BASE + '?v=328&h=2', wait_until='domcontentloaded', timeout=120000)
    page.wait_for_timeout(9000)
    page.evaluate("""()=>{const el=document.querySelector('.v185-onb'); if(el) el.remove();
      const m=document.getElementById('v200BriefModal'); if(m&&(m.classList.contains('is-open')||m.classList.contains('open'))){const x=m.querySelector('.x'); if(x)x.click(); m.classList.remove('is-open','open'); m.style.display='none';}}""")
    page.wait_for_timeout(600)
    res = {}
    for tab in ['home', 'biz', 'market', 'docs', 'lounge']:
        page.evaluate("(t) => window.rvShowTab(t,{scroll:true})", tab)
        page.wait_for_timeout(1800)
        res[tab] = page.evaluate("""() => { const h=document.getElementById('rvHeader');
          const t=document.getElementById('sg5HomeTitle'); const c=document.getElementById('sg5V212Crumb');
          return {h:+h.getBoundingClientRect().height.toFixed(1),
                  titleH:+t.getBoundingClientRect().height.toFixed(1),
                  crumb: c? getComputedStyle(c).display : null,
                  crumbH: c? +c.getBoundingClientRect().height.toFixed(1) : null,
                  cls: document.body.className}; }""")
        page.screenshot(path='%s/hdr-%s.png' % (OUT, tab), clip={'x': 0, 'y': 0, 'width': 390, 'height': 110})
    print(res)
    br.close()
