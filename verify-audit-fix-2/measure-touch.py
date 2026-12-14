#!/usr/bin/env python3
"""44px 미만 터치 타깃 수 — 라이브/로컬 비교용. 사용: measure-touch.py <url> <tag>"""
import os, sys, json, pathlib
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from playwright.sync_api import sync_playwright
URL = sys.argv[1]
TAG = sys.argv[2]
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
JS = """() => {
  const bad=[];
  document.querySelectorAll('button, a, [role=tab], [role=button], summary, input, select').forEach(e=>{
    const r=e.getBoundingClientRect();
    if(r.width<1||r.height<1) return;
    const cs=getComputedStyle(e);
    if(cs.visibility==='hidden'||cs.display==='none'||e.closest('[hidden]')) return;
    if(r.width<44||r.height<44) bad.push(Math.round(r.width)+'x'+Math.round(r.height));
  });
  return bad.length;
}"""
out = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 360, 'height': 800}, device_scale_factor=1, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto(URL, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.add_style_tag(content='#v200BriefModal{display:none!important;pointer-events:none!important;visibility:hidden!important}')
    pg.evaluate("() => { const m=document.getElementById('v200BriefModal'); if(m) m.remove(); }")
    for tab in ['home', 'biz', 'market', 'lounge']:
        pg.evaluate("(t) => { const b = document.querySelector(`.rv-tabbar .rv-tab[data-tab=\"${t}\"]`); if (b) b.click(); return 1; }", tab)
        pg.wait_for_timeout(2400)
        out[tab] = pg.evaluate(JS)
    out['version'] = pg.evaluate("() => window.SG5_BUILD_VERSION")
    b.close()
print(json.dumps({TAG: out}, ensure_ascii=False))
pathlib.Path('seogeumsa5-site/verify-audit-fix-2/touch-%s.json' % TAG).write_text(json.dumps(out, ensure_ascii=False, indent=1))
