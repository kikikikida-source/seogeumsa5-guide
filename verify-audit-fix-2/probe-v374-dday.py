#!/usr/bin/env python3
"""v374 · 사업 탭 D-Day 표시 세 지점의 정확한 위치(카드·섹션·클래스)."""
import os, json, threading, functools
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8991'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/index.html' % PORT
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto(BASE, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("""() => {
      const m=document.getElementById('v200BriefModal');
      if(m){ m.classList.remove('is-open'); m.style.display='none'; m.setAttribute('aria-hidden','true'); }
      const b=document.querySelector('.rv-tabbar .rv-tab[data-tab=\"biz\"]'); if(b) b.click();
    }""")
    pg.wait_for_timeout(2500)
    out = pg.evaluate("""() => {
      const res=[];
      const walk=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n;
      while((n=walk.nextNode())){
        const t=(n.textContent||'').trim();
        if(!/^D[-−]\\s?\\d{1,3}$/.test(t)) continue;
        const e=n.parentElement;
        let chain=[], x=e;
        for(let i=0;i<5&&x;i++){ chain.push(x.tagName.toLowerCase()+(x.id?'#'+x.id:'')+(x.className?'.'+String(x.className).trim().split(/\\s+/).slice(0,2).join('.'):'')); x=x.parentElement; }
        const sec=e.closest('section');
        const card=e.closest('.sc-card, .sc-stat, .a246-card, .dtl-card, .v223-card');
        res.push({text:t, chain:chain.join(' < '), sec:(sec&&sec.id)||'', y:Math.round(e.getBoundingClientRect().top+scrollY),
                  cardText: card? card.textContent.replace(/\\s+/g,' ').slice(0,70):''});
      }
      return res;
    }""")
    print(json.dumps(out, ensure_ascii=False, indent=1))
    b.close()
