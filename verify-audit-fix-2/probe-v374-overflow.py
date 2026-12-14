#!/usr/bin/env python3
"""가로로 넘치는 스크롤 컨테이너·탭바 구조·시세 탭에서의 검색 딤 확인."""
import os, json, threading, functools
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8985'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
OVER = """() => {
  const out=[];
  document.querySelectorAll('*').forEach(e=>{
    if(!e.children.length) return;
    const cs=getComputedStyle(e);
    if(!/(auto|scroll)/.test(cs.overflowX)) return;
    const over=e.scrollWidth-e.clientWidth;
    if(over<14) return;
    out.push({cls:String(e.className||'').slice(0,50), tag:e.tagName, over, ch:Math.round(e.clientHeight), fx:e.classList.contains('sg5fx'), on:e.classList.contains('sg5fx-on')});
  });
  return out.slice(0,40);
}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto('http://127.0.0.1:%d/index.html' % PORT, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("""() => { const m=document.getElementById('v200BriefModal'); if(m){m.classList.remove('is-open');m.style.display='none';} }""")
    print('TABBAR', json.dumps(pg.evaluate("""() => {
      const tb=document.querySelector('.rv-tabbar');
      return {html: tb? tb.outerHTML.replace(/\\s+/g,' ').slice(0,900):null,
        active: [...document.querySelectorAll('.rv-tabbar .rv-tab')].map(e=>({tab:e.getAttribute('data-tab'), cls:String(e.className), act:e.getAttribute('aria-current'), txt:e.textContent.trim().slice(0,6)}))};
    }"""), ensure_ascii=False))
    for tab in ['home', 'biz', 'market', 'lounge']:
        pg.evaluate("(t)=>{ const b=document.querySelector('.rv-tabbar .rv-tab[data-tab=\"'+t+'\"]'); if(b)b.click(); }", tab)
        pg.wait_for_timeout(2400)
        r = pg.evaluate(OVER)
        print('=== OVERFLOW', tab, len(r))
        for x in r[:14]:
            print('   %-48s over=%4d ch=%4d fx=%s on=%s' % (x['cls'], x['over'], x['ch'], x['fx'], x['on']))
    # 시세 탭에서 검색
    pg.evaluate("() => document.getElementById('sg5TopSearch').click()")
    pg.wait_for_timeout(1500)
    print('SEARCH@market', json.dumps(pg.evaluate("""() => {
      const f=document.getElementById('phSearchForm'), d=document.getElementById('sg5SearchDim');
      const r=f?f.getBoundingClientRect():null;
      return {disp:f&&getComputedStyle(f).display, h:f&&f.offsetHeight, cls:f&&f.className,
        rect:r&&{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)},
        dim:d?{on:d.classList.contains('is-on'), op:getComputedStyle(d).opacity}:null,
        func: typeof window.sg5OpenSearchFromRank};
    }"""), ensure_ascii=False))
    pg.screenshot(path='/workspace/seogeumsa5-site/verify-audit-fix-2/_probe-search2.png')
    b.close()
