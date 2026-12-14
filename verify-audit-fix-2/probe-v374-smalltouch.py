#!/usr/bin/env python3
"""시세 탭에서 44px 미만 타깃을 클래스별로 세어 본다."""
import os, json, threading, functools
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8961'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 360, 'height': 800}, device_scale_factor=1, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto('http://127.0.0.1:%d/index.html' % PORT, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("() => { const m=document.getElementById('v200BriefModal'); if(m) m.remove(); }")
    pg.evaluate("(t) => { const b=document.querySelector(`.rv-tabbar .rv-tab[data-tab=\"${t}\"]`); if(b) b.click(); return 1; }", 'market')
    pg.wait_for_timeout(2600)
    out = pg.evaluate("""() => {
      const cnt={};
      document.querySelectorAll('button, a, [role=tab], [role=button], summary, input, select').forEach(e=>{
        const r=e.getBoundingClientRect();
        if(r.width<1||r.height<1) return;
        const cs=getComputedStyle(e);
        if(cs.visibility==='hidden'||cs.display==='none'||e.closest('[hidden]')) return;
        if(r.width>=44&&r.height>=44) return;
        let k=e.tagName.toLowerCase();
        const cls=String(e.className||'').trim();
        if(cls) k += '.'+cls.split(/\\s+/).slice(0,2).join('.');
        k += ' '+Math.round(r.width)+'x'+Math.round(r.height);
        cnt[k]=(cnt[k]||0)+1;
      });
      return Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,14);
    }""")
    print(json.dumps(out, ensure_ascii=False, indent=1))
    b.close()
