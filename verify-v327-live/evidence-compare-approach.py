#!/usr/bin/env python3
"""v327 — '닫고 나서 열기(지연)' vs '먼저 열고 닫기' 두 방식의 안정성 비교(3회씩)."""
import os, sys, pathlib, threading, http.server, socketserver, json
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
SITE = '/workspace/seogeumsa5-site'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def __init__(self, *a, **k): super().__init__(*a, directory=SITE, **k)
class S(socketserver.TCPServer): allow_reuse_address = True
httpd = S(('127.0.0.1', 0), H); threading.Thread(target=httpd.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/' % httpd.server_address[1]

VARIANTS = {
  'delay380': "() => { window.sg5CloseSettings(); setTimeout(function(){ window.rvOpenShare(); }, 380); }",
  'delay260': "() => { window.sg5CloseSettings(); setTimeout(function(){ window.rvOpenShare(); }, 260); }",
  'openfirst': "() => { window.rvOpenShare(); setTimeout(function(){ window.sg5CloseSettings(); }, 60); }",
}

def run(js, throttle):
    with sync_playwright() as pw:
        br = pw.chromium.launch()
        ctx = br.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True, locale='ko-KR', service_workers='block')
        page = ctx.new_page(); errs = []
        page.on('pageerror', lambda e: errs.append(str(e)))
        page.goto(BASE + '?cmp=1', wait_until='domcontentloaded', timeout=90000)
        page.wait_for_timeout(8800)
        page.evaluate("() => { try{var m=document.getElementById('v200BriefModal'); if(m&&m.classList.contains('is-open')){var x=m.querySelector('.x'); if(x)x.click();}}catch(e){} }")
        if throttle:
            cdp = ctx.new_cdp_session(page)
            cdp.send('Emulation.setCPUThrottlingRate', {'rate' : throttle})
        page.evaluate("""() => { window.__back = 0; const b = history.back.bind(history);
            history.back = function(){ window.__back++; return b(); }; }""")
        page.evaluate("() => window.sg5OpenSettings()")
        page.wait_for_timeout(800)
        page.evaluate(js)
        page.wait_for_timeout(2600)
        res = page.evaluate("""() => { const s=document.getElementById('rvShareSheet'); const c=getComputedStyle(s);
            const card=s.querySelector('.rv-sheet-card'); const b=card.getBoundingClientRect();
            return {open: !s.hidden && c.display!=='none' && b.height>200, back: window.__back,
                    disp: c.display, h: Math.round(b.height)}; }""")
        res['err'] = errs[:2]
        br.close()
        return res

for name, js in VARIANTS.items():
    for throttle in (1, 4):
        r = run(js, throttle)
        print(name, 'cpu x%s' % throttle, json.dumps(r, ensure_ascii=False))
