#!/usr/bin/env python3
"""실제 마우스 클릭으로 지도 탭·검색을 눌러 보고, 홈 도보 카드를 캡처."""
import os, json, threading, functools, pathlib
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8989'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
OUT = pathlib.Path('/workspace/seogeumsa5-site/verify-audit-fix-2/v374-local-390')
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto('http://127.0.0.1:%d/index.html' % PORT, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("""() => { const m=document.getElementById('v200BriefModal'); if(m){m.classList.remove('is-open');m.style.display='none';} }""")
    pg.wait_for_timeout(400)
    # 홈 도보 카드
    info = pg.evaluate("""() => {
      const c=document.getElementById('walkCommute');
      if(!c) return null;
      const r=c.getBoundingClientRect();
      return {y:Math.round(r.y+scrollY), h:Math.round(r.height)};
    }""")
    print('WALK', info)
    pg.evaluate("(y)=>window.scrollTo(0,y-80)", info['y'])
    pg.wait_for_timeout(900)
    pg.screenshot(path=str(OUT/'20-walk-card.png'))
    # 지도 탭 실제 클릭
    tab = pg.locator('.rv-tabbar .rv-tab[data-nav-action="map"]')
    print('count', tab.count())
    try:
        tab.first.click(timeout=6000)
    except Exception as e:
        print('click err', str(e)[:200])
    pg.wait_for_timeout(2200)
    print('MAP', json.dumps(pg.evaluate("""() => {
      const tabs=[...document.querySelectorAll('.rv-tabbar .rv-tab')].map(e=>({a:e.getAttribute('data-tab'),cls:String(e.className),nav:e.getAttribute('data-nav-action')}));
      return {tabs, y:Math.round(scrollY), open: document.body.className.slice(0,120), um:[...document.querySelectorAll('.um-card')].map(e=>getComputedStyle(e).display+'/'+String(e.className).slice(0,40))};
    }"""), ensure_ascii=False))
    pg.screenshot(path=str(OUT/'21-map-real.png'))
    # 뒤로: 홈 탭
    pg.locator('.rv-tabbar .rv-tab[data-tab="home"]').first.click()
    pg.wait_for_timeout(1500)
    # 검색 실제 클릭
    pg.locator('#sg5TopSearch').click()
    pg.wait_for_timeout(1400)
    print('SEARCH', json.dumps(pg.evaluate("""() => {
      const f=document.getElementById('phSearchForm'), d=document.getElementById('sg5SearchDim');
      return {disp:f&&getComputedStyle(f).display, h:f&&f.offsetHeight,
              dim:d?{on:d.classList.contains('is-on'), op:getComputedStyle(d).opacity}:null};
    }"""), ensure_ascii=False))
    pg.screenshot(path=str(OUT/'22-search-real.png'))
    b.close()
