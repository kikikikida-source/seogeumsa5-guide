#!/usr/bin/env python3
"""상단 헤더 5안 로컬 확인 — 라이트·다크·360·로그인 상태."""
import os, json, pathlib, threading, functools, sys
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8975'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/index.html' % PORT
OUT = pathlib.Path(__file__).parent / (sys.argv[1] if len(sys.argv) > 1 else 'hdr')
OUT.mkdir(parents=True, exist_ok=True)
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'
MEASURE = """() => {
  const h=document.getElementById('rvHeader'); const r=h.getBoundingClientRect();
  const t=document.querySelector('#rvHeader .an-title'); const tr=t.getBoundingClientRect();
  const chip=document.getElementById('sg5AuthTopBtn'); const cr=chip?chip.getBoundingClientRect():null;
  const icons=[...document.querySelectorAll('#rvHeader .rv-util')].map(e=>{const b=e.getBoundingClientRect();return [Math.round(b.x),Math.round(b.width),Math.round(b.height)];});
  const svg=document.querySelector('#rvHeader .rv-util svg'); const sv=svg?svg.getBoundingClientRect():null;
  const lt=document.getElementById('sg5V212LargeTitle'); const ltr=lt?lt.getBoundingClientRect():null;
  const first=document.querySelector('#pane-home > section');
  return {hh:Math.round(r.height), title:[Math.round(tr.x),Math.round(tr.width),Math.round(tr.height)],
    chip:cr?[Math.round(cr.x),Math.round(cr.width),Math.round(cr.height)]:null,
    chipText:(chip?chip.innerText:'').trim(),
    icons, iconSvg: sv?[Math.round(sv.width),Math.round(sv.height),getComputedStyle(svg).color]:null,
    headerBg:getComputedStyle(h).backgroundColor, hairline:getComputedStyle(h).borderBottomColor,
    lt: ltr?[Math.round(ltr.height),getComputedStyle(lt).display,(lt.textContent||'').trim()]:null,
    firstCardY: first?Math.round(first.getBoundingClientRect().y+scrollY):null,
    docW:document.documentElement.scrollWidth, overflowX:document.documentElement.scrollWidth-document.documentElement.clientWidth,
    titleColor:getComputedStyle(t).color};
}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    for width, dark, tag in [(390, False, '390'), (360, False, '360'), (390, True, 'dark')]:
        ctx = b.new_context(viewport={'width':width,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA)
        pg = ctx.new_page()
        cons=[]
        pg.on('console', lambda m: cons.append(('console:'+m.type, m.text[:160])) if m.type=='error' else None)
        pg.on('pageerror', lambda e: cons.append(('pageerror', str(e)[:200])))
        pg.goto(BASE + ('?dark=1' if dark else ''), wait_until='load', timeout=120000)
        if dark:
            pg.evaluate("() => { localStorage.setItem('sg5_theme','dark'); document.documentElement.setAttribute('data-theme','dark'); }")
        pg.wait_for_timeout(9000)
        pg.evaluate("() => { const m=document.getElementById('v200BriefModal'); if(m){m.classList.remove('is-open'); m.style.display='none';} document.querySelectorAll('.rv-sheet.is-open,.modal.show').forEach(x=>x.classList.remove('is-open','show')); }")
        pg.wait_for_timeout(800)
        m = pg.evaluate(MEASURE)
        print(tag, json.dumps(m, ensure_ascii=False))
        pg.screenshot(path=str(OUT/('hdr-%s.png' % tag)), clip={'x':0,'y':0,'width':width,'height':180})
        if tag == '390':
            pg.evaluate("() => { const c=document.getElementById('sg5AuthTopBtn'); c.classList.add('is-in'); c.innerHTML='<span class=\"nick\">서금둥이</span><svg class=\"sg5-own-seal\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><circle cx=\"12\" cy=\"12\" r=\"11\" fill=\"#1B64DA\"></circle><path d=\"M7 12.4l3.2 3.2L17 9\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>'; }")
            pg.wait_for_timeout(500)
            print('logged-in', json.dumps(pg.evaluate(MEASURE), ensure_ascii=False))
            pg.screenshot(path=str(OUT/'hdr-390-login.png'), clip={'x':0,'y':0,'width':390,'height':180})
            pg.screenshot(path=str(OUT/'home-top-390.png'), clip={'x':0,'y':0,'width':390,'height':844})
            pg.click('.rv-tabbar .rv-tab:has-text("사업")'); pg.wait_for_timeout(2200)
            print('biz', json.dumps(pg.evaluate(MEASURE), ensure_ascii=False))
            pg.screenshot(path=str(OUT/'hdr-biz-390.png'), clip={'x':0,'y':0,'width':390,'height':300})
        print(tag, 'console', cons[-4:])
        ctx.close()
    b.close()
