#!/usr/bin/env python3
"""2차 배치 착수 전 기준선 계측 — 계산기 4탭 패널 구성, 상단 헤더 기하, 홈 첫 카드 y."""
import os, json, pathlib, threading
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
import functools
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8971'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/index.html' % PORT
OUT = pathlib.Path(__file__).parent
OUT.mkdir(parents=True, exist_ok=True)
log = {}
def note(k, v):
    log[k] = v
    print(k, json.dumps(v, ensure_ascii=False)[:1600])

UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'

with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    cons = []
    pg.on('console', lambda m: cons.append(('console:'+m.type, m.text[:200])) if m.type == 'error' else None)
    pg.on('pageerror', lambda e: cons.append(('pageerror', str(e)[:300])))
    pg.goto(BASE, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("() => { document.querySelectorAll('.rv-sheet.is-open,.modal.show').forEach(m=>m.classList.remove('is-open','show')); const x=document.querySelector('#v200BriefModal .x'); if(x)x.click(); }")
    pg.wait_for_timeout(600)

    note('header', pg.evaluate("""() => {
      const h=document.getElementById('rvHeader'); const r=h.getBoundingClientRect();
      const t=document.querySelector('#rvHeader .an-title'); const tr=t.getBoundingClientRect();
      const chip=document.getElementById('sg5AuthTopBtn'); const cr=chip?chip.getBoundingClientRect():null;
      const icons=[...document.querySelectorAll('#rvHeader .rv-util')].map(e=>{const b=e.getBoundingClientRect();const s=getComputedStyle(e);return {w:Math.round(b.width),h:Math.round(b.height),x:Math.round(b.x),bg:s.backgroundColor,color:s.color};});
      const svg=document.querySelector('#rvHeader .rv-util svg'); const sv=svg?svg.getBoundingClientRect():null;
      const svc=svg?getComputedStyle(svg).color:null;
      return {hh:Math.round(r.height), top:Math.round(r.top), title:[Math.round(tr.x),Math.round(tr.y+scrollY),Math.round(tr.width),Math.round(tr.height)],
        chip:cr?[Math.round(cr.x),Math.round(cr.y+scrollY),Math.round(cr.width),Math.round(cr.height)]:null,
        icons, svg:[sv?Math.round(sv.width):0,sv?Math.round(sv.height):0], svgColor:svc,
        bg:getComputedStyle(h).backgroundColor, borderBottom:getComputedStyle(h).borderBottomWidth,
        lt: (function(){const l=document.getElementById('sg5V212LargeTitle'); if(!l) return null; const b=l.getBoundingClientRect(); return {y:Math.round(b.y+scrollY),h:Math.round(b.height),txt:(l.textContent||'').trim(),display:getComputedStyle(l).display};})(),
        inlineH: h.style.height || null};
    }"""))

    note('home-top', pg.evaluate("""() => {
      const first=document.querySelector('#pane-home .an-quick') || document.querySelector('#pane-home section');
      const r=first.getBoundingClientRect();
      return {firstY:Math.round(r.y+scrollY), docH:document.documentElement.scrollHeight};
    }"""))

    pg.click('.rv-tabbar .rv-tab:has-text("사업")'); pg.wait_for_timeout(2200)
    pg.click('button[role=tab]:has-text("내 돈 계산")'); pg.wait_for_timeout(2600)
    note('calc-tabs', pg.evaluate("""() => [...document.querySelectorAll('.sg5calc-tabs button')].map(b=>({t:b.textContent,sel:b.getAttribute('aria-selected'),w:Math.round(b.getBoundingClientRect().width),h:Math.round(b.getBoundingClientRect().height)}))"""))

    for g in ['pay','tax','loan','misc']:
        pg.evaluate("(g) => { const b=document.querySelector('.sg5calc-tabs [data-sg5calc=\"'+g+'\"]'); if(b) b.click(); }", g)
        pg.wait_for_timeout(1800)
        note('pane-'+g, pg.evaluate("""(g) => {
          const p=document.getElementById('sg5calc-'+g);
          const secs=[...p.querySelectorAll(':scope > section, :scope > div')].map(e=>({id:e.id||e.className.slice(0,24), h:Math.round(e.getBoundingClientRect().height), hidden:e.hidden||getComputedStyle(e).display==='none'}));
          return {docH:document.documentElement.scrollHeight, paneH:Math.round(p.getBoundingClientRect().height), n:secs.length, secs};
        }""", g))
    note('console', {'n': len(cons), 'last': cons[-5:]})
    (OUT/'probe-base.json').write_text(json.dumps(log, ensure_ascii=False, indent=1))
    b.close()
