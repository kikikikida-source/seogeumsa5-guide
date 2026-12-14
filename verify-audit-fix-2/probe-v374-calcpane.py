#!/usr/bin/env python3
"""계산기 4팬의 직계 자식 구조 — 칩이 무엇을 감추는지 확인."""
import os, json, threading, functools, pathlib
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8973'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto('http://127.0.0.1:%d/index.html' % PORT, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("""() => { const m=document.getElementById('v200BriefModal'); if(m){m.classList.remove('is-open');m.style.display='none';}
      const b=document.querySelector('.rv-tabbar .rv-tab[data-tab="biz"]'); if(b)b.click(); }""")
    pg.wait_for_timeout(2200)
    pg.evaluate("""() => { const b=[...document.querySelectorAll('.rv-subtab')].find(e=>/내 돈 계산/.test(e.textContent||'')); if(b)b.click(); }""")
    pg.wait_for_timeout(1800)
    for g in ['pay', 'tax', 'loan', 'misc']:
        pg.evaluate("(g)=>{ if(window.sg5CalcShow) window.sg5CalcShow(g); }", g)
        pg.wait_for_timeout(500)
        d = pg.evaluate("""(g) => {
          const pane=document.getElementById('sg5calc-'+g);
          if(!pane) return null;
          const items=[...pane.querySelectorAll(':scope > section, :scope > div')];
          return {paneH:Math.round(pane.getBoundingClientRect().height), items: items.map((e,i)=>({
            i, tag:e.tagName, id:e.id, cls:String(e.className).slice(0,40),
            h:Math.round(e.getBoundingClientRect().height),
            hidden:e.hasAttribute('hidden')||getComputedStyle(e).display==='none',
            head:(e.textContent||'').replace(/\\s+/g,' ').trim().slice(0,52)
          }))};
        }""", g)
        print('=====', g, d and d['paneH'])
        if d:
            for it in d['items']:
                print('  %2d %s#%s .%s h=%d %s | %s' % (it['i'], it['tag'], it['id'], it['cls'], it['h'], 'HIDDEN' if it['hidden'] else '', it['head']))
    b.close()
