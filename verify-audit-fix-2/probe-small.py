#!/usr/bin/env python3
"""작은 터치 타깃 목록 + 기사 뷰어 DOM 규모 + 검색 패널 구조."""
import os, json, pathlib, threading, functools, collections
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8974'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/index.html' % PORT
OUT = pathlib.Path(__file__).parent
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=1, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto(BASE, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("() => { document.querySelectorAll('.rv-sheet.is-open,.modal.show').forEach(m=>m.classList.remove('is-open','show')); const x=document.querySelector('#v200BriefModal .x'); if(x)x.click(); }")
    small = pg.evaluate("""() => {
      const seen={};
      document.querySelectorAll('button,[role=button],a[href]').forEach(e=>{
        const r=e.getBoundingClientRect(); if(r.width<1||r.height<1) return;
        if(r.height>=44 && r.width>=44) return;
        const cs=getComputedStyle(e); if(cs.visibility==='hidden') return;
        const cls=(e.className||'').toString().split(' ').filter(Boolean).slice(0,2).join('.');
        const t=(e.innerText||e.getAttribute('aria-label')||'').replace(/\\s+/g,' ').trim().slice(0,18);
        const k=cls+'|'+t; seen[k]=(seen[k]||0)+1;
        if(!seen['__ex']) seen['__ex']={};
        if(!seen['__ex'][k]) seen['__ex'][k]=[Math.round(r.width),Math.round(r.height)];
      });
      return {counts:Object.entries(seen).filter(([k])=>k!=='__ex').sort((a,b)=>b[1]-a[1]).slice(0,45), ex:seen['__ex']};
    }""")
    print('--- home small targets ---')
    for k, v in small['counts']:
        print(v, k, small['ex'].get(k))
    # 뉴스 뷰어 열기
    pg.evaluate("() => window.sg5OpenNewsModal ? window.sg5OpenNewsModal(0) : document.querySelector('#newsModal') && document.querySelector('#newsModal').classList.add('open')")
    pg.wait_for_timeout(2500)
    print('--- news modal ---')
    print(json.dumps(pg.evaluate("""() => {
      const m=document.getElementById('newsModal')||document.querySelector('.news-modal');
      if(!m) return {err:'no modal'};
      const n=(el)=>el?el.querySelectorAll('*').length:-1;
      return {nodes:n(m), slides:m.querySelectorAll('.nm-slide').length,
        listen:m.querySelectorAll('[data-news-listen]').length,
        tools:m.querySelectorAll('.nm-tool').length,
        articles:m.querySelectorAll('article').length,
        imgs:m.querySelectorAll('img').length,
        active:(m.querySelector('.nm-slide[aria-hidden="false"]')||{}).outerHTML?.slice(0,80),
        cls:m.className, h:Math.round(m.getBoundingClientRect().height)};
    }"""), ensure_ascii=False))
    print('--- doc dom ---')
    print(pg.evaluate("() => ({all:document.getElementsByTagName('*').length, news:(document.getElementById('newsModal')||{querySelectorAll:()=>[]}).querySelectorAll('*').length})"))
    print('--- search panel ---')
    pg.evaluate("() => { const x=document.getElementById('newsModal'); if(x) x.classList.remove('open'); }")
    pg.wait_for_timeout(600)
    pg.click('#sg5TopSearch'); pg.wait_for_timeout(1200)
    print(json.dumps(pg.evaluate("""() => {
      const f=document.getElementById('phSearchForm'), s=document.getElementById('phSug');
      const box=(e)=>e?{d:getComputedStyle(e).display, pos:getComputedStyle(e).position, z:getComputedStyle(e).zIndex, h:Math.round(e.getBoundingClientRect().height), bg:getComputedStyle(e).backgroundColor} : null;
      return {form:box(f), sug:box(s), formCls:f&&f.className, sugCls:s&&s.className,
        bodyCls:document.body.className,
        scrims:[...document.querySelectorAll('[class*=scrim],[class*=backdrop],[class*=dim]')].filter(e=>getComputedStyle(e).display!=='none' && e.getBoundingClientRect().height>300).map(e=>e.className.toString().slice(0,40)).slice(0,10)};
    }"""), ensure_ascii=False))
    pg.screenshot(path=str(OUT/'base-search.png'))
    b.close()
