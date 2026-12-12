import os, threading, http.server, socketserver, sys
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
OUT='/workspace/seogeumsa5-site/verify-v328-live/vis'
BASE='https://seogeumsa5-guide.vercel.app/'
with sync_playwright() as pw:
    br=pw.chromium.launch()
    ctx=br.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True, locale='ko-KR', service_workers='block')
    page=ctx.new_page()
    page.goto(BASE+'?sh=2', wait_until='domcontentloaded', timeout=120000)
    page.wait_for_timeout(9000)
    page.evaluate("""()=>{const el=document.querySelector('.v185-onb'); if(el) el.remove();
      const m=document.getElementById('v200BriefModal'); if(m&&(m.classList.contains('is-open')||m.classList.contains('open'))){const x=m.querySelector('.x'); if(x)x.click(); m.classList.remove('is-open','open'); m.style.display='none';}}""")
    page.wait_for_timeout(700)
    page.touchscreen.tap(273,800)
    page.wait_for_timeout(150)
    page.evaluate("""()=>{const v=document.getElementById('sg5V328Veil'); if(!v) return 'noveil';
      v.getAnimations().forEach(a=>{try{a.cancel()}catch(e){}}); v.style.opacity='1'; return 'ok';}""")
    page.wait_for_timeout(120)
    page.screenshot(path=OUT+'/live-veil1.png')
    print(page.evaluate("""()=>{const v=document.getElementById('sg5V328Veil');const g=document.querySelector('.v270-ghost');
      return {veil: v? getComputedStyle(v).opacity : null, top: v? v.style.top:null, ghost: !!g,
        hdrTop: document.elementFromPoint(195,40)? document.elementFromPoint(195,40).className : null};}"""))
    br.close()
