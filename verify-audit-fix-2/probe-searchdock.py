#!/usr/bin/env python3
"""비홈 탭에서 헤더 안 검색 캡슐(#phSearchForm) 위치 — 5안 헤더와 겹치는지."""
import os, json, threading, functools
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8981'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/index.html' % PORT
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto(BASE, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("() => { const m=document.getElementById('v200BriefModal'); if(m){m.classList.remove('is-open'); m.style.display='none';} }")
    def dump(tag):
        print(tag, json.dumps(pg.evaluate("""() => {
          const f=document.getElementById('phSearchForm');
          const box=e=>{ if(!e) return null; const r=e.getBoundingClientRect(); const cs=getComputedStyle(e); return {x:Math.round(r.x),y:Math.round(r.y+scrollY),w:Math.round(r.width),h:Math.round(r.height),d:cs.display,pos:cs.position,z:cs.zIndex,op:cs.opacity,vis:cs.visibility,cls:e.className.toString().slice(0,40)}; };
          const bar=document.getElementById('sg5RankBar');
          const chips=[...document.querySelectorAll('.ph-bar, .sg5-rank-bar, #sg5RankBar, .an-search')].map(box);
          return {form:box(f), rank:box(bar), others:chips, headerCls:(document.querySelector('#rvHeader .rv-head')||{}).className};
        }"""), ensure_ascii=False))
    dump('home')
    pg.click('.rv-tabbar .rv-tab:has-text("사업")'); pg.wait_for_timeout(2500)
    dump('biz')
    pg.screenshot(path=str(OUT if False else __import__('pathlib').Path(__file__).parent/'hdr-biz-check.png'), clip={'x':0,'y':0,'width':390,'height':140})
    b.close()
