#!/usr/bin/env python3
"""`1 / 20` 페이저가 어디서 오는지 — 라이브와 로컬 비교."""
import os, json, threading, functools
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8993'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
JS = """() => {
  const out=[];
  const w=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while((n=w.nextNode())){
    const t=(n.textContent||'').trim();
    if(!/^\\d+\\s*\\/\\s*\\d+$/.test(t)) continue;
    if(!/^1\\s*\\/\\s*20$/.test(t)) continue;
    const e=n.parentElement; let chain=[],x=e;
    for(let i=0;i<5&&x;i++){ chain.push(x.tagName.toLowerCase()+(x.id?'#'+x.id:'')+'.'+String(x.className||'').split(' ')[0]); x=x.parentElement; }
    out.push({t, chain:chain.join(' < '), h:Math.round(e.getBoundingClientRect().height)});
  }
  return out;
}"""
def run(url, label, local=False):
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True, user_agent=UA)
        pg = ctx.new_page()
        pg.goto(url, wait_until='load', timeout=120000)
        pg.wait_for_timeout(9000)
        pg.evaluate("""() => { const m=document.getElementById('v200BriefModal'); if(m){m.classList.remove('is-open');m.style.display='none';} }""")
        pg.locator('.rv-tabbar .rv-tab[data-tab="biz"]').first.click()
        pg.wait_for_timeout(2200)
        pg.locator('.rv-subtab:has-text("내 돈 계산")').first.click()
        pg.wait_for_timeout(2500)
        print('===', label, json.dumps(pg.evaluate(JS), ensure_ascii=False))
        b.close()
run('https://seogeumsa5-guide.vercel.app/?v=p1', 'live')
run('http://127.0.0.1:%d/index.html' % PORT, 'local')
