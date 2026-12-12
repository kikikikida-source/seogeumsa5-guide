#!/usr/bin/env python3
"""v327 — 클릭 한 번에서 history.back()/closeEntry 가 불린 경로를 그대로 남긴다(원인 확정용)."""
import os, json, sys, pathlib, threading, http.server, socketserver
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright

SITE = '/workspace/seogeumsa5-site'
arg = sys.argv[1] if len(sys.argv) > 1 else 'local'
OUT = pathlib.Path(SITE) / 'verify-v327-live'; OUT.mkdir(parents=True, exist_ok=True)
httpd = None
if arg == 'local':
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def __init__(self, *a, **k): super().__init__(*a, directory=SITE, **k)
    class S(socketserver.TCPServer): allow_reuse_address = True
    httpd = S(('127.0.0.1', 0), H)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    BASE = 'http://127.0.0.1:%d/' % httpd.server_address[1]
else:
    BASE = arg

with sync_playwright() as pw:
    br = pw.chromium.launch()
    ctx = br.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True,
        locale='ko-KR', service_workers='block',
        user_agent='Mozilla/5.0 (Linux; Android 14; SM-S928N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36')
    page = ctx.new_page(); errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(BASE + '?v=327&hist=1', wait_until='domcontentloaded', timeout=90000)
    page.wait_for_timeout(8500)
    page.evaluate("() => { try{var m=document.getElementById('v200BriefModal'); if(m&&m.classList.contains('is-open')){var x=m.querySelector('.x'); if(x)x.click();}}catch(e){} }")
    page.wait_for_timeout(300)
    page.evaluate("""() => {
      window.__h = [];
      const ob = history.back.bind(history);
      history.back = function () { window.__h.push({ms: Math.round(performance.now()), what: 'back', stack: (new Error()).stack, state: JSON.stringify(history.state)}); return ob(); };
      const op = history.pushState.bind(history);
      history.pushState = function (a, b, c) { window.__h.push({ms: Math.round(performance.now()), what: 'push ' + JSON.stringify(a)}); return op(a, b, c); };
      const orp = history.replaceState.bind(history);
      history.replaceState = function (a, b, c) { window.__h.push({ms: Math.round(performance.now()), what: 'replace ' + JSON.stringify(a)}); return orp(a, b, c); };
      window.addEventListener('popstate', function () { window.__h.push({ms: Math.round(performance.now()), what: 'popstate ' + JSON.stringify(history.state)}); });
    }""")
    page.evaluate("() => window.sg5OpenSettings()")
    page.wait_for_timeout(700)
    page.click('#sg5SetShareRow', timeout=4000)
    page.wait_for_timeout(2200)
    res = page.evaluate("() => ({h: window.__h, hidden: document.getElementById('rvShareSheet').hidden})")
    print(json.dumps(res, ensure_ascii=False, indent=1)[:7000])
    (OUT / 'report-history-local.json').write_text(json.dumps(res, ensure_ascii=False, indent=1))
    br.close()
