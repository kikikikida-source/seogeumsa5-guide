#!/usr/bin/env python3
"""D-17 중복 위치·회색 장문 각주·더보기 목록 찾기."""
import os, json, pathlib, threading, functools, re
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8973'))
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
    print('--- home D-17 ---')
    print(pg.evaluate("""() => {
      const out=[];
      document.querySelectorAll('#pane-home *').forEach(e=>{
        if(e.children.length) return;
        const t=(e.textContent||'').trim();
        if(/^D[-−]\\s?\\d+$/.test(t)){ const r=e.getBoundingClientRect(); out.push({t, cls:(e.className||'').toString().slice(0,40), id:e.id, y:Math.round(r.y+scrollY), h:Math.round(r.height), parent:(e.parentElement.className||'').toString().slice(0,40)}); }
      });
      return out;
    }"""))
    print('--- home blocks ---')
    print(pg.evaluate("""() => [...document.querySelectorAll('#pane-home > *')].map(e=>({tag:e.tagName, id:e.id, cls:(e.className||'').toString().slice(0,32), h:Math.round(e.getBoundingClientRect().height), txt:(e.innerText||'').replace(/\\s+/g,' ').slice(0,60)}))"""))
    pg.click('.rv-tabbar .rv-tab:has-text("사업")'); pg.wait_for_timeout(2200)
    for sub in ['사업 현황', '내 돈 계산', '권리·팩트']:
        try:
            pg.click('button[role=tab]:has-text("%s")' % sub); pg.wait_for_timeout(1800)
        except Exception as e:
            print('sub fail', sub, e)
        print('--- biz', sub, 'D-17 ---')
        print(pg.evaluate("""() => {
          const out=[];
          document.querySelectorAll('#pane-biz *').forEach(e=>{
            if(e.children.length) return;
            const t=(e.textContent||'').trim();
            if(/^D[-−]\\s?\\d+$/.test(t)){ const r=e.getBoundingClientRect(); out.push({t, cls:(e.className||'').toString().slice(0,36), id:e.id, sec:(e.closest('section')||{}).id, y:Math.round(r.y+scrollY), h:Math.round(r.height)}); }
          });
          return out;
        }"""))
    print('--- 더보기 buttons ---')
    print(pg.evaluate("""() => [...document.querySelectorAll('#pane-biz button, #pane-home button')].filter(b=>/^(더보기|자세히|펼치기)/.test((b.innerText||'').trim())).map(b=>({t:(b.innerText||'').trim().slice(0,20), cls:(b.className||'').toString().slice(0,36), sec:(b.closest('section')||{}).id, h:Math.round(b.getBoundingClientRect().height), w:Math.round(b.getBoundingClientRect().width)}))"""))
    print('--- 장문 각주(회색 p) ---')
    print(pg.evaluate("""() => {
      const sel='#pane-biz p, #pane-home p';
      return [...document.querySelectorAll(sel)].filter(p=>{
        const t=(p.innerText||'').trim(); const cs=getComputedStyle(p);
        return t.length>80 && parseFloat(cs.fontSize)<=12;
      }).map(p=>({cls:(p.className||'').toString().slice(0,40), sec:(p.closest('section')||{}).id, len:(p.innerText||'').length, fs:getComputedStyle(p).fontSize, txt:(p.innerText||'').replace(/\\s+/g,' ').slice(0,70)})).slice(0,40);
    }"""))
    b.close()
