#!/usr/bin/env python3
"""헤더 내부 상자들의 높이 비교 (홈 vs 사업)."""
import os, threading, http.server, socketserver, json
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
SITE = '/workspace/seogeumsa5-site'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def __init__(self, *a, **k): super().__init__(*a, directory=SITE, **k)
class S(socketserver.TCPServer): allow_reuse_address = True
httpd = S(('127.0.0.1', 0), H); threading.Thread(target=httpd.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/' % httpd.server_address[1]
JS = """() => {
  const h = document.getElementById('rvHeader');
  const out = [];
  function walk(el, depth) {
    if (depth > 3) return;
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    out.push({ d: depth, tag: el.tagName + (el.id ? '#' + el.id : '') + '.' + (el.className || '').toString().split(' ').slice(0,2).join('.'),
      h: +r.height.toFixed(1), w: +r.width.toFixed(1), fs: cs.fontSize, lh: cs.lineHeight, mt: cs.marginTop, mb: cs.marginBottom, pos: cs.position, disp: cs.display, ff: cs.fontFamily.slice(0,18) });
    for (const c of el.children) walk(c, depth + 1);
  }
  walk(h, 0);
  return out;
}"""
with sync_playwright() as pw:
    br = pw.chromium.launch()
    ctx = br.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, locale='ko-KR', service_workers='block')
    page = ctx.new_page()
    page.goto(BASE + '?v=328&h=3', wait_until='domcontentloaded', timeout=120000)
    page.wait_for_timeout(9000)
    page.evaluate("""()=>{const el=document.querySelector('.v185-onb'); if(el) el.remove();
      const m=document.getElementById('v200BriefModal'); if(m&&(m.classList.contains('is-open')||m.classList.contains('open'))){const x=m.querySelector('.x'); if(x)x.click(); m.classList.remove('is-open','open'); m.style.display='none';}}""")
    page.wait_for_timeout(600)
    for tab in ['home', 'biz']:
        page.evaluate("(t)=>window.rvShowTab(t,{scroll:true})", tab)
        page.wait_for_timeout(1800)
        rows = page.evaluate(JS)
        print('==', tab)
        for r in rows: print('  ', json.dumps(r, ensure_ascii=False))
    br.close()
