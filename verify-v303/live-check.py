import json, sys
from playwright.sync_api import sync_playwright
URL='https://seogeumsa5-guide.vercel.app/'
OUT='/workspace/seogeumsa5-site/verify-v303'
PROBE="""() => {
  const host = document.getElementById('sun3dHost');
  const sr = host && host.shadowRoot;
  const cv = sr ? sr.querySelector('canvas') : null;
  let px=null;
  if (cv) { try { const g=cv.getContext('2d');
    const d=g.getImageData(0,0,Math.min(cv.width,70),Math.min(cv.height,70)).data;
    let s=0,nz=0; for(let i=0;i<d.length;i+=4){ s+=d[i]+d[i+1]+d[i+2]; if(d[i]+d[i+1]+d[i+2]>30) nz++; }
    px={avg:Math.round(s/(d.length/4)/3), nonBlank:nz}; } catch(e){ px=String(e).slice(0,40);} }
  const api=window.SUN3D||{};
  return {canvas:!!cv, px, diag:api.diag?api.diag():null, q:api.quality?api.quality():null, fs:!!(host&&host.classList.contains('s3-fs'))};
}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=["--no-sandbox"])
    ctx=b.new_context(viewport={'width':390,'height':844}, device_scale_factor=3.5, is_mobile=True, has_touch=True)
    ctx.add_init_script("try{localStorage.setItem('sg5_brief_intro_v1','1');localStorage.setItem('sg5_sun3d_guide_v266','1');}catch(e){}")
    pg=ctx.new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
    pg.on('console', lambda m: errs.append('c:'+m.text[:120]) if m.type=='error' and '404' not in m.text else None)
    pg.goto(URL, wait_until='load'); pg.wait_for_timeout(8000)
    print('build', pg.evaluate("()=>window.SG5_BUILD_VERSION"))
    pg.evaluate("()=>{const s=document.getElementById('sun3dMount'); s.scrollIntoView({block:'center'});}")
    pg.wait_for_timeout(2800)
    print('card', json.dumps(pg.evaluate(PROBE), ensure_ascii=False)[:400])
    pg.screenshot(path=f'{OUT}/live-01-card.png')
    trips=[]
    for i in range(3):
        pg.evaluate("()=>window.sg5Sun3d.open()"); pg.wait_for_timeout(1600)
        a=pg.evaluate(PROBE)
        if i==0: pg.screenshot(path=f'{OUT}/live-02-full.png')
        pg.evaluate("()=>window.sg5Sun3d.close()"); pg.wait_for_timeout(1200)
        bb=pg.evaluate(PROBE)
        trips.append((a['px'],(a['diag'] or {}).get('need'),bb['px'],(bb['diag'] or {}).get('need')))
    print('fullscreen', trips)
    # drag + perf
    pg.evaluate("()=>window.sg5Sun3d.open()"); pg.wait_for_timeout(1500)
    box=pg.evaluate("()=>{const cv=document.getElementById('sun3dHost').shadowRoot.querySelector('canvas');const r=cv.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}}")
    cx,cy=box['x']+box['w']/2, box['y']+box['h']/2
    c0=pg.evaluate("()=>SUN3D.camera()")
    pg.evaluate("()=>SUN3D.perfReset()")
    pg.mouse.move(cx,cy); pg.mouse.down()
    for k in range(44):
        pg.mouse.move(cx+(28 if k%2 else -28), cy+(6 if k%3 else -6)); pg.wait_for_timeout(16)
    live=pg.evaluate("()=>SUN3D.quality()")
    pg.mouse.up(); pg.wait_for_timeout(700)
    idle=pg.evaluate("()=>SUN3D.quality()")
    pf=pg.evaluate("()=>SUN3D.perf()")
    c1=pg.evaluate("()=>SUN3D.camera()")
    print('perf', json.dumps({'draw':round(pf['avg'],2),'max':round(pf['max'],1),'live_dpr':live['dpr'],'live_px':live['px'],'idle_dpr':idle['dpr'],'dAz':round(c1['az']-c0['az'],2)}, ensure_ascii=False))
    pg.evaluate("()=>SUN3D.setCam({az:200,polar:48,zoom:2.2,tx:470,tz:150,auto:false})")
    pg.wait_for_timeout(2600)
    cars=pg.evaluate("()=>SUN3D.cars()")
    st=[c for c in cars['list'] if c['v']<0.3]; br=[c for c in cars['list'] if c.get('br')]
    print('traffic', json.dumps({'n':cars['n'],'live':cars['live'],'stopped':len(st),'braking':len(br)}))
    pg.screenshot(path=f'{OUT}/live-03-traffic.png')
    pg.evaluate("()=>SUN3D.setCam({az:185,polar:74,zoom:5.0,tx:262,tz:520,auto:false})")
    pg.wait_for_timeout(1500); pg.screenshot(path=f'{OUT}/live-04-junction.png')
    pg.evaluate("()=>window.sg5Sun3d.close()"); pg.wait_for_timeout(600)
    print('errors', errs[:5])
    b.close()
