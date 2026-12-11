import json
from playwright.sync_api import sync_playwright
URL='https://seogeumsa5-guide.vercel.app/'
with sync_playwright() as p:
    b=p.chromium.launch(args=["--no-sandbox"])
    ctx=b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    ctx.add_init_script("try{localStorage.setItem('sg5_brief_intro_v1','1');localStorage.setItem('sg5_sun3d_guide_v266','1');localStorage.setItem('sg5_theme','dark');}catch(e){}")
    pg=ctx.new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)[:140]))
    pg.goto(URL, wait_until='load'); pg.wait_for_timeout(7000)
    pg.evaluate("()=>window.sg5Sun3d.open()"); pg.wait_for_timeout(1800)
    pg.evaluate("()=>SUN3D.setCam({az:200,polar:52,zoom:2.4,tx:420,tz:180,auto:false})")
    pg.wait_for_timeout(1200)
    print('dark', pg.evaluate("()=>SUN3D.diag()"), pg.evaluate("()=>document.documentElement.getAttribute('data-theme')"))
    pg.screenshot(path='/workspace/seogeumsa5-site/verify-v303/live-06-dark.png')
    # window mode (창가)
    pg.evaluate("()=>SUN3D.setMode('window')"); pg.wait_for_timeout(2200)
    print('window', pg.evaluate("()=>SUN3D.diag()")['stageErr'], pg.evaluate("()=>SUN3D.state.mode"))
    pg.screenshot(path='/workspace/seogeumsa5-site/verify-v303/live-07-window.png')
    pg.evaluate("()=>SUN3D.setMode('plan')"); pg.wait_for_timeout(1200)
    print('back', pg.evaluate("()=>SUN3D.diag()")['stageErr'], 'errors', errs[:3])
    b.close()
