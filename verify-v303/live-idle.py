import json
from playwright.sync_api import sync_playwright
URL='https://seogeumsa5-guide.vercel.app/'
with sync_playwright() as p:
    b=p.chromium.launch(args=["--no-sandbox"])
    ctx=b.new_context(viewport={'width':390,'height':844}, device_scale_factor=3.5, is_mobile=True, has_touch=True)
    ctx.add_init_script("try{localStorage.setItem('sg5_brief_intro_v1','1');localStorage.setItem('sg5_sun3d_guide_v266','1');}catch(e){}")
    pg=ctx.new_page(); pg.goto(URL, wait_until='load'); pg.wait_for_timeout(7000)
    pg.evaluate("()=>window.sg5Sun3d.open()"); pg.wait_for_timeout(1600)
    box=pg.evaluate("()=>{const cv=document.getElementById('sun3dHost').shadowRoot.querySelector('canvas');const r=cv.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}}")
    cx,cy=box['x']+box['w']/2, box['y']+box['h']/2
    print('start', pg.evaluate("()=>SUN3D.quality()")['dpr'])
    pg.mouse.move(cx,cy); pg.mouse.down()
    for k in range(20):
        pg.mouse.move(cx+6*(k+1), cy); pg.wait_for_timeout(16)
    print('drag ', pg.evaluate("()=>SUN3D.quality()")['dpr'], pg.evaluate("()=>SUN3D.motion()")['inter'])
    pg.mouse.up()
    for t in (300,600,1200,2500,4000):
        pg.wait_for_timeout(t if t==300 else t- (0))
        q=pg.evaluate("()=>SUN3D.quality()")
        print(f'after {t}ms+', q['dpr'], q['px'], pg.evaluate("()=>SUN3D.motion()")['inter'])
    pg.screenshot(path='/workspace/seogeumsa5-site/verify-v303/live-05-idle.png')
    b.close()
