#!/usr/bin/env python3
"""회색 장문 각주 후보를 데이터로 찾기 — 홈·사업 탭의 작은 회색 글 블록."""
import os, json, threading, functools
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8977'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
JS = """() => {
  const out=[];
  const seen=new Set();
  document.querySelectorAll('#pane-'+TAB+' section').forEach(sec=>{
    if(seen.has(sec.id)) return; seen.add(sec.id);
  });
  document.querySelectorAll('*').forEach(e=>{
    if(e.children.length>2) return;
    const t=(e.textContent||'').replace(/\\s+/g,' ').trim();
    if(t.length<40) return;
    const cs=getComputedStyle(e);
    const fs=parseFloat(cs.fontSize);
    if(!(fs<=12.2)) return;
    const col=cs.color;
    const m=col.match(/rgba?\\((\\d+), (\\d+), (\\d+)/);
    if(!m) return;
    const lum=(+m[1]+ +m[2]+ +m[3])/3;
    if(lum<90||lum>190) return;
    const r=e.getBoundingClientRect();
    if(r.width<120||r.height<8) return;
    const pane=e.closest('.rv-pane');
    out.push({cls:String(e.className||'').slice(0,52), tag:e.tagName, len:t.length, fs:fs, y:Math.round(r.y+scrollY),
              pane:pane&&pane.id, txt:t.slice(0,60)});
  });
  return out.slice(0,80);
}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto('http://127.0.0.1:%d/index.html' % PORT, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("""() => { const m=document.getElementById('v200BriefModal'); if(m){m.classList.remove('is-open');m.style.display='none';} }""")
    for tab in ['home', 'biz']:
        pg.evaluate("(t)=>{ const b=document.querySelector('.rv-tabbar .rv-tab[data-tab=\"'+t+'\"]'); if(b)b.click(); }", tab)
        pg.wait_for_timeout(2200)
        res = pg.evaluate(JS.replace('TAB', '"%s"' % tab))
        print('=====', tab, len(res))
        for r in res:
            print('  %-46s %5d %4.1f %s | %s' % (r['cls'], r['len'], r['fs'], r['pane'], r['txt']))
    # 더보기 버튼
    print('MORE', json.dumps(pg.evaluate("""() => {
      const out=[];
      document.querySelectorAll('button, a, summary').forEach(e=>{
        const t=(e.textContent||'').trim();
        if(!/^더\\s*보기|더보기/.test(t)) return;
        const r=e.getBoundingClientRect();
        if(r.height<1) return;
        out.push({t:t.slice(0,12), cls:String(e.className).slice(0,40), pane:(e.closest('.rv-pane')||{}).id, h:Math.round(r.height)});
      });
      return out;
    }"""), ensure_ascii=False)[:1500])
    b.close()
