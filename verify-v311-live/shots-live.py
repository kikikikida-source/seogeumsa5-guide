import json, os, pathlib
from playwright.sync_api import sync_playwright
LIB=os.environ.get("LD_LIBRARY_PATH","")
os.environ["LD_LIBRARY_PATH"]="/workspace/libs/root/usr/lib/x86_64-linux-gnu"+((":"+LIB) if LIB else "")
OUT=pathlib.Path(__file__).resolve().parent/"live"
CAMS=[("full",164,34,1.3,350,250),("detail-near",164,36,2.0,350,250),("detail-far",164,32,0.86,350,230),("detail-z6",164,26,1.5,470,-40)]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    pg=ctx.new_page()
    pg.add_init_script("try{localStorage.setItem('sg5_brief_intro_v1','1');"
        "localStorage.setItem('sg5_onb_v1',JSON.stringify({done:true,own:'owner'}));"
        "localStorage.setItem('sg5_sun3d_guide_v266','1');}catch(e){}")
    pg.goto("https://seogeumsa5-guide.vercel.app/", wait_until="domcontentloaded", timeout=120000); pg.wait_for_timeout(11000)
    pg.evaluate("() => { if(window.sg5JumpTo) sg5JumpTo('sun3d',{flash:false}); }"); pg.wait_for_timeout(900)
    pg.evaluate("() => document.querySelector('[data-s3-open]').click()"); pg.wait_for_timeout(3200)
    for name,az,pol,z,tx,tz in CAMS:
        pg.evaluate("(c)=>{SUN3D.state.auto=false;SUN3D.setCam({az:c.az,polar:c.polar,zoom:c.zoom,tx:c.tx,tz:c.tz});}",
                    {"az":az,"polar":pol,"zoom":z,"tx":tx,"tz":tz})
        pg.wait_for_timeout(1300)
        pg.screenshot(path=str(OUT/("live-%s.png"%name)))
    pg.evaluate("() => { document.documentElement.setAttribute('data-theme','dark'); }"); pg.wait_for_timeout(900)
    pg.screenshot(path=str(OUT/"live-detail-dark.png"))
    print(json.dumps(pg.evaluate("() => { const g=SUN3D.gpuStats(); return {calls:g.calls,tris:g.triangles}; }")))
    b.close()
