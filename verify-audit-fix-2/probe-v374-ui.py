#!/usr/bin/env python3
"""검색 도크·딤·탭바·아이콘 크기 확인."""
import os, json, threading, functools
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8975'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto('http://127.0.0.1:%d/index.html' % PORT, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("""() => { const m=document.getElementById('v200BriefModal'); if(m){m.classList.remove('is-open');m.style.display='none';} }""")
    print('TABS', json.dumps(pg.evaluate("""() => [...document.querySelectorAll('.rv-tabbar .rv-tab')].map(e=>({tab:e.getAttribute('data-tab'), t:e.textContent.trim().slice(0,10)}))"""), ensure_ascii=False))
    print('ICONCSS', json.dumps(pg.evaluate("""() => { const e=document.querySelector('#rvHeader .rv-util'); const cs=getComputedStyle(e); return {w:cs.width,h:cs.height,box:cs.boxSizing,pad:cs.padding,border:cs.borderWidth, r:JSON.stringify(e.getBoundingClientRect())}; }"""), ensure_ascii=False))
    # 검색 열기
    print('CLICK', pg.evaluate("""() => { const b=document.getElementById('sg5TopSearch'); if(!b) return 'nobtn'; b.click(); return 'ok'; }"""))
    pg.wait_for_timeout(1200)
    print('SEARCH', json.dumps(pg.evaluate("""() => {
      const f=document.getElementById('phSearchForm'); const d=document.getElementById('sg5SearchDim');
      const r=f?f.getBoundingClientRect():null;
      return {disp:f&&getComputedStyle(f).display, inline:f&&f.style.display, cls:f&&f.className, h:f&&f.offsetHeight,
              rect:r&&{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)},
              dim: d?{on:d.classList.contains('is-on'), op:getComputedStyle(d).opacity, z:getComputedStyle(d).zIndex}:null,
              bodyCls: document.body.className.slice(0,80)};
    }"""), ensure_ascii=False))
    pg.screenshot(path='/workspace/seogeumsa5-site/verify-audit-fix-2/_probe-search.png')
    print('MAP', json.dumps(pg.evaluate("""() => { const b=document.querySelector('.rv-tabbar .rv-tab[data-tab="map"]'); if(b) b.click(); return 'ok'; }"""), ensure_ascii=False))
    pg.wait_for_timeout(1800)
    print('MAPSTATE', json.dumps(pg.evaluate("""() => {
      const act=document.querySelector('.rv-tabbar .rv-tab.is-active');
      return {active:act&&act.getAttribute('data-tab'), y:Math.round(scrollY),
        overlays:[...document.querySelectorAll('[id^=um],[class*=um-card]')].map(e=>({id:e.id,cls:String(e.className).slice(0,40),open:e.classList.contains('is-open'),disp:getComputedStyle(e).display})).slice(0,8)};
    }"""), ensure_ascii=False))
    pg.screenshot(path='/workspace/seogeumsa5-site/verify-audit-fix-2/_probe-map.png')
    b.close()
