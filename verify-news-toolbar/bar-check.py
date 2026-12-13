import os, sys, json
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/usr/lib/x86_64-linux-gnu")
sys.path.insert(0, '/workspace')
from playwright.sync_api import sync_playwright
import serve

PORT = 8915
OUT = '/workspace/seogeumsa5-site/verify-news-toolbar'
httpd = serve.start('/workspace/seogeumsa5-site', PORT)
URL = f'http://127.0.0.1:{PORT}/index.html?v=v365bar'

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True,
                        device_scale_factor=2, service_workers='block')
    ctx.add_init_script("try{localStorage.setItem('sg5_brief_intro_v1','1');localStorage.setItem('sg5_sun3d_guide_v266','1');}catch(e){}")
    pg = ctx.new_page()
    pg.goto(URL, wait_until='load', timeout=120000)
    pg.wait_for_timeout(4500)
    pg.keyboard.press('Escape')
    pg.evaluate("()=>window.rvShowTab('market')")
    pg.wait_for_timeout(1000)
    pg.evaluate("()=>window.openNewsModal(1)")
    pg.wait_for_timeout(1200)
    # 미니 바를 보이게만 (로컬엔 /api/tts 없음)
    pg.evaluate("()=>{const m=document.getElementById('newsAudioMini');m.hidden=false;}")
    for w in (390, 360):
        pg.set_viewport_size({'width': w, 'height': 844})
        pg.wait_for_timeout(500)
        m = pg.evaluate("""()=>{const bar=document.getElementById('newsAudioMini');
          const close=document.querySelector('#newsModalCard .news-modal-close');
          const R=e=>{const r=e.getBoundingClientRect();return {x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1),r:+r.right.toFixed(1),b:+r.bottom.toFixed(1)};};
          return {bar:R(bar), barScroll:[bar.scrollWidth, bar.clientWidth], close:R(close),
                  overlap: R(bar).r > R(close).x && R(bar).y < R(close).b};}""")
        print('BAR', w, json.dumps(m, ensure_ascii=False))
        pg.screenshot(path=f'{OUT}/bar-check-{w}.png')
    b.close()
