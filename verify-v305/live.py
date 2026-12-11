#!/usr/bin/env python3
"""v305 — 라이브 검증(seogeumsa5-guide.vercel.app): 카드·전체화면·드래그·정지 캐시·테마·창가·교통"""
import os, sys, json, time
os.environ.setdefault("LD_LIBRARY_PATH",
    "/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/.browsers/nspr/usr/lib/x86_64-linux-gnu:"
    "/workspace/.browsers/nsslib/usr/lib/x86_64-linux-gnu:/workspace/.browsers/roots/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
URL='https://seogeumsa5-guide.vercel.app/'
OUT='/workspace/seogeumsa5-site/verify-v305'
PROBE="""() => {
  const host=document.getElementById('sun3dHost');
  const sr=host&&host.shadowRoot; const cv=sr?sr.querySelector('canvas'):null;
  let px=null;
  if(cv){ try{ const g=cv.getContext('2d');
    const d=g.getImageData(0,0,Math.min(cv.width,70),Math.min(cv.height,70)).data;
    let s=0,nz=0; for(let i=0;i<d.length;i+=4){ s+=d[i]+d[i+1]+d[i+2]; if(d[i]+d[i+1]+d[i+2]>30)nz++; }
    px={avg:Math.round(s/(d.length/4)/3),nonBlank:nz}; }catch(e){ px=String(e).slice(0,40); } }
  const api=window.SUN3D||{};
  return {canvas:!!cv, px, diag:api.diag?api.diag():null, q:api.quality?api.quality():null,
          cache:api.cache?api.cache():null, fs:!!(host&&host.classList.contains('s3-fs'))};
}"""
R={}
with sync_playwright() as p:
    b=p.chromium.launch(args=["--no-sandbox"])
    ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=3.5,is_mobile=True,has_touch=True)
    ctx.add_init_script("try{localStorage.setItem('sg5_brief_intro_v1','1');localStorage.setItem('sg5_sun3d_guide_v266','1');}catch(e){}")
    pg=ctx.new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)[:180]))
    pg.on('console', lambda m: errs.append('c:'+m.text[:140]) if m.type=='error' and '404' not in m.text else None)
    pg.goto(URL,wait_until='load',timeout=90000); pg.wait_for_timeout(7000)
    R['build']=pg.evaluate("()=>window.SG5_BUILD_VERSION")
    R['sw']=pg.evaluate("()=>navigator.serviceWorker&&navigator.serviceWorker.controller? 'controlled':'none'")
    pg.evaluate("()=>{const s=document.getElementById('sun3dMount'); s.scrollIntoView({block:'center'});}")
    pg.wait_for_timeout(3500)
    R['card']=pg.evaluate(PROBE)
    pg.screenshot(path=f'{OUT}/live-01-card.png')

    # 정지 캐시 (카메라 고정)
    pg.evaluate("()=>SUN3D.setCam({az:200,polar:26,zoom:2.0,auto:false})"); pg.wait_for_timeout(1600)
    R['still']=pg.evaluate("""async ()=>{ SUN3D.perfReset();
      await new Promise(r=>{let n=0;const f=()=>{ if(++n<70) requestAnimationFrame(f); else r(1);}; requestAnimationFrame(f);});
      const p=SUN3D.perf(); return {drawAvg:+(p.avg||0).toFixed(2), drawMax:+p.max.toFixed(1), cache:SUN3D.cache()}; }""")

    # 전체화면 3회 왕복
    trips=[]
    for i in range(3):
        pg.evaluate("()=>window.sg5Sun3d.open()"); pg.wait_for_timeout(1800)
        a=pg.evaluate(PROBE)
        if i==0: pg.screenshot(path=f'{OUT}/live-02-full.png')
        pg.evaluate("()=>window.sg5Sun3d.close()"); pg.wait_for_timeout(1400)
        bb=pg.evaluate(PROBE)
        trips.append({'open_px':a['px'],'open_need':(a['diag'] or {}).get('need'),'close_px':bb['px'],'close_need':(bb['diag'] or {}).get('need')})
    R['fullscreen_trips']=trips

    # 드래그(전체화면) — draw·DPR·재할당·방향
    pg.evaluate("()=>window.sg5Sun3d.open()"); pg.wait_for_timeout(1700)
    pg.evaluate("()=>SUN3D.setCam({az:200,polar:26,zoom:2.0,auto:false})"); pg.wait_for_timeout(900)
    box=pg.evaluate("()=>{const cv=document.getElementById('sun3dHost').shadowRoot.querySelector('canvas');const r=cv.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}}")
    cx,cy=box['x']+box['w']/2, box['y']+box['h']/2
    c0=pg.evaluate("()=>SUN3D.camera()"); ra0=pg.evaluate("()=>SUN3D.diag().realloc")
    pg.evaluate("()=>SUN3D.perfReset()")
    cdp=ctx.new_cdp_session(pg)
    cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[{"x":cx,"y":cy,"id":1}]})
    t0=time.time(); i=0
    while time.time()-t0<1.8:
        i+=1
        cdp.send("Input.dispatchTouchEvent",{"type":"touchMove","touchPoints":[{"x":cx+(45 if i%2 else -45),"y":cy+(18 if (i//2)%2 else -18),"id":1}]})
        pg.wait_for_timeout(16)
    q=pg.evaluate("()=>SUN3D.quality()"); pf=pg.evaluate("()=>SUN3D.perf()")
    cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
    pg.wait_for_timeout(1500)
    c1=pg.evaluate("()=>SUN3D.camera()"); ra1=pg.evaluate("()=>SUN3D.diag().realloc")
    R['drag']={'draw':round(pf['avg'],2),'max':round(pf['max'],1),'dpr':q['dpr'],'px':q['px'],
               'dAz':round(c1['az']-c0['az'],2),'dPolar':round(c1['polar']-c0['polar'],2),
               'realloc':[ra0,ra1]}
    R['settle']=pg.evaluate("""async ()=>{ SUN3D.perfReset();
      await new Promise(r=>{let n=0;const f=()=>{ if(++n<70) requestAnimationFrame(f); else r(1);}; requestAnimationFrame(f);});
      const p=SUN3D.perf(); return {drawAvg:+(p.avg||0).toFixed(2), cache:SUN3D.cache()}; }""")
    pg.screenshot(path=f'{OUT}/live-03-full-drag.png')

    # 교통 회귀
    pg.evaluate("()=>SUN3D.setCam({az:200,polar:48,zoom:2.2,tx:470,tz:150,auto:false})"); pg.wait_for_timeout(2500)
    cars=pg.evaluate("()=>SUN3D.cars()")
    R['traffic']={'n':cars['n'],'live':cars['live'],'stopped':len([c for c in cars['list'] if c['v']<0.3]),
                  'braking':len([c for c in cars['list'] if c.get('br')])}
    pg.screenshot(path=f'{OUT}/live-04-traffic.png')

    # 교차로·도로 이음새
    pg.evaluate("()=>SUN3D.setCam({az:185,polar:74,zoom:5.0,tx:262,tz:520,auto:false})"); pg.wait_for_timeout(2000)
    pg.screenshot(path=f'{OUT}/live-05-junction.png')

    # 다크
    pg.evaluate("()=>{document.documentElement.setAttribute('data-theme','dark'); SUN3D.setTheme('dark'); SUN3D.setCam({az:200,polar:26,zoom:2.0,auto:false});}")
    pg.wait_for_timeout(1800)
    R['dark']=pg.evaluate(PROBE)
    pg.screenshot(path=f'{OUT}/live-06-dark.png')
    pg.evaluate("()=>{document.documentElement.setAttribute('data-theme','light'); SUN3D.setTheme('light');}")
    pg.wait_for_timeout(900)

    # 창가
    pg.evaluate("()=>SUN3D.setMode('window')"); pg.wait_for_timeout(1800)
    R['window']=pg.evaluate(PROBE)
    pg.screenshot(path=f'{OUT}/live-07-window.png')
    pg.evaluate("()=>SUN3D.setMode('orbit')"); pg.wait_for_timeout(700)
    pg.evaluate("()=>window.sg5Sun3d.close()"); pg.wait_for_timeout(1200)

    R['overflow']=pg.evaluate("()=>({doc:document.documentElement.scrollWidth-innerWidth, body:document.body.scrollWidth-innerWidth})")
    R['errors']=errs[:10]
    b.close()
json.dump(R,open(os.path.join(OUT,'live-report.json'),'w'),ensure_ascii=False,indent=1)
print(json.dumps(R,ensure_ascii=False,indent=1)[:3500])
