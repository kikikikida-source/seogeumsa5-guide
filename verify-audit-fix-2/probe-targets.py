#!/usr/bin/env python3
"""탭별 44px 미만 터치 타깃 상위 클래스."""
import os, json, threading, functools, collections
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8984'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/index.html' % PORT
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
JS = """() => {
  const seen={};
  document.querySelectorAll('button,[role=tab],[role=button]').forEach(e=>{
    const r=e.getBoundingClientRect(); if(r.width<1||r.height<1) return;
    if(r.height>=44 && r.width>=44) return;
    const cs=getComputedStyle(e); if(cs.visibility==='hidden'||cs.display==='none') return;
    const cls=(e.className||'').toString().split(' ').filter(c=>c&&!/^(is-|on$|active|sg5-min11|sg5-hit)/.test(c)).slice(0,2).join('.')||'(none)';
    const t=(e.innerText||e.getAttribute('aria-label')||'').replace(/\\s+/g,' ').trim().slice(0,14);
    const k=cls+' :: '+t;
    if(!seen[k]) seen[k]={n:0,w:Math.round(r.width),h:Math.round(r.height)};
    seen[k].n++;
  });
  return Object.entries(seen).sort((a,b)=>b[1].n-a[1].n).slice(0,40).map(([k,v])=>k+' x'+v.n+' '+v.w+'x'+v.h);
}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=1, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto(BASE, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("() => { const m=document.getElementById('v200BriefModal'); if(m){m.classList.remove('is-open'); m.style.display='none';} }")
    for tab, sub in [('사업', '사업 현황'), ('시세', None), ('소통', None)]:
        pg.click('.rv-tabbar .rv-tab:has-text("%s")' % tab); pg.wait_for_timeout(2400)
        print('=== ', tab)
        for line in pg.evaluate(JS)[:22]:
            print('  ', line)
    b.close()
