#!/usr/bin/env python3
"""v304 — 로컬 앱(index.html) 검증: 카드·전체화면·드래그·정지 캐시·테마·창가·회귀
사용: python3 verify-v304/local.py [port]"""
import os, sys, json, threading, http.server, functools, statistics, time
os.environ.setdefault("LD_LIBRARY_PATH",
    "/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/.browsers/nspr/usr/lib/x86_64-linux-gnu:"
    "/workspace/.browsers/nsslib/usr/lib/x86_64-linux-gnu:/workspace/.browsers/roots/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
ROOT='/workspace/seogeumsa5-site'
PORT=int(sys.argv[1]) if len(sys.argv)>1 else 8901
OUT=os.path.join(ROOT,'verify-v304')
os.makedirs(OUT,exist_ok=True)
class Q(http.server.ThreadingHTTPServer):
    allow_reuse_address=True
    def log_message(self,*a): pass
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def log_message(self,*a): pass
threading.Thread(target=Q(('127.0.0.1',PORT),H).serve_forever,daemon=True).start()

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
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.on('console', lambda m: errs.append('c:'+m.text[:160]) if m.type=='error' and '404' not in m.text else None)
    cdp=ctx.new_cdp_session(pg)
    cdp.send("Emulation.setCPUThrottlingRate",{"rate":1})
    pg.goto(f"http://127.0.0.1:{PORT}/index.html",wait_until='load',timeout=90000)
    pg.wait_for_timeout(6000)
    R['build']=pg.evaluate("()=>window.SG5_BUILD_VERSION")
    pg.evaluate("()=>{const s=document.getElementById('sun3dMount'); s.scrollIntoView({block:'center'});}")
    pg.wait_for_timeout(3000)
    R['card']=pg.evaluate(PROBE)
    pg.screenshot(path=f'{OUT}/local-01-card.png')

    # 정지 캐시 — 카메라 고정 후 draw 시간과 캐시 재사용
    pg.evaluate("()=>SUN3D.setCam({az:200,polar:26,zoom:2.0,auto:false})")
    pg.wait_for_timeout(1500)
    R['still']=pg.evaluate("""async ()=>{ const a=SUN3D.perfReset();
      await new Promise(r=>{let n=0;const f=()=>{ if(++n<70) requestAnimationFrame(f); else r(1);}; requestAnimationFrame(f);});
      const p=SUN3D.perf(); return {frames:p.n, drawAvg:+(p.avg||0).toFixed(2), drawMax:+p.max.toFixed(1), cache:SUN3D.cache()}; }""")
    R['still2']=pg.evaluate("""async ()=>{ SUN3D.perfReset();
      await new Promise(r=>{let n=0;const f=()=>{ if(++n<70) requestAnimationFrame(f); else r(1);}; requestAnimationFrame(f);});
      const p=SUN3D.perf(); return {drawAvg:+(p.avg||0).toFixed(2), cache:SUN3D.cache()}; }""")

    # 전체화면 왕복 3회 — 빈 화면 0
    trips=[]
    for i in range(3):
        pg.evaluate("()=>window.sg5Sun3d.open()"); pg.wait_for_timeout(1700)
        a=pg.evaluate(PROBE)
        if i==0: pg.screenshot(path=f'{OUT}/local-02-full.png')
        pg.evaluate("()=>window.sg5Sun3d.close()"); pg.wait_for_timeout(1300)
        bb=pg.evaluate(PROBE)
        trips.append({'open_px':a['px'],'open_need':(a['diag'] or {}).get('need'),'close_px':bb['px'],'close_need':(bb['diag'] or {}).get('need')})
    R['fullscreen_trips']=trips

    # 드래그 — 재할당 0, DPR 고정, 방향(v299.1) 확인, draw 시간
    pg.evaluate("()=>window.sg5Sun3d.open()"); pg.wait_for_timeout(1600)
    pg.evaluate("()=>SUN3D.setCam({az:200,polar:26,zoom:2.0,auto:false})"); pg.wait_for_timeout(900)
    box=pg.evaluate("()=>{const cv=document.getElementById('sun3dHost').shadowRoot.querySelector('canvas');const r=cv.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}}")
    cx,cy=box['x']+box['w']/2, box['y']+box['h']/2
    c0=pg.evaluate("()=>SUN3D.camera()"); ra0=pg.evaluate("()=>SUN3D.diag().realloc")
    pg.evaluate("()=>SUN3D.perfReset()")
    cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[{"x":cx,"y":cy,"id":1}]})
    t0=time.time(); i=0; last={}
    while time.time()-t0<1.8:
        i+=1
        cdp.send("Input.dispatchTouchEvent",{"type":"touchMove","touchPoints":[{"x":cx+(40 if i%2 else -40),"y":cy+(16 if (i//2)%2 else -16),"id":1}]})
        pg.wait_for_timeout(16)
    last=pg.evaluate("()=>SUN3D.quality()")
    pf=pg.evaluate("()=>SUN3D.perf()")
    cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
    pg.wait_for_timeout(1200)
    c1=pg.evaluate("()=>SUN3D.camera()"); ra1=pg.evaluate("()=>SUN3D.diag().realloc")
    R['drag']={'draw':round(pf['avg'],2),'max':round(pf['max'],1),'dpr':last['dpr'],'px':last['px'],
               'dAz':round(c1['az']-c0['az'],2),'dPolar':round(c1['polar']-c0['polar'],2),
               'realloc_before':ra0,'realloc_after':ra1,'gains':pg.evaluate("()=>SUN3D.dragGain()")}
    pg.screenshot(path=f'{OUT}/local-03-full-drag.png')
    # 놓은 뒤 정지 → 캐시
    pg.wait_for_timeout(1500)
    R['settle']=pg.evaluate("""async ()=>{ SUN3D.perfReset();
      await new Promise(r=>{let n=0;const f=()=>{ if(++n<70) requestAnimationFrame(f); else r(1);}; requestAnimationFrame(f);});
      const p=SUN3D.perf(); return {drawAvg:+(p.avg||0).toFixed(2), cache:SUN3D.cache()}; }""")
    pg.screenshot(path=f'{OUT}/local-04-settle.png')

    # 시간 슬라이더(연속으로 시간이 바뀌는 동안) — 캐시를 만들었다 복사하지 않고 단일 패스
    pg.evaluate("()=>SUN3D.setCam({az:200,polar:26,zoom:2.0,auto:false})"); pg.wait_for_timeout(900)
    R['timeSweep']=pg.evaluate("""async ()=>{ const b0=SUN3D.cache().builds; SUN3D.perfReset();
      await new Promise(r=>{ let t=600, n=0;
        const f=()=>{ t+=7; SUN3D.setTime(t); n++; if(n<60) requestAnimationFrame(f); else r(1); }; requestAnimationFrame(f); });
      const p=SUN3D.perf(); return {drawAvg:+(p.avg||0).toFixed(2), frames:p.n, builds:SUN3D.cache().builds-b0}; }""")
    pg.screenshot(path=f'{OUT}/local-06-time.png')

    # 교통(v303 회귀) — 정차·브레이크등
    pg.evaluate("()=>SUN3D.setCam({az:200,polar:48,zoom:2.2,tx:470,tz:150,auto:false})")
    pg.wait_for_timeout(2500)
    cars=pg.evaluate("()=>SUN3D.cars()")
    st=[c for c in cars['list'] if c['v']<0.3]; br=[c for c in cars['list'] if c.get('br')]
    R['traffic']={'n':cars['n'],'live':cars['live'],'stopped':len(st),'braking':len(br)}
    pg.screenshot(path=f'{OUT}/local-05-traffic.png')

    # 창가 모드
    pg.evaluate("()=>SUN3D.setMode('window')"); pg.wait_for_timeout(1800)
    R['window']=pg.evaluate(PROBE)
    pg.screenshot(path=f'{OUT}/local-06-window.png')
    pg.evaluate("()=>SUN3D.setMode('orbit')"); pg.wait_for_timeout(1000)

    # 다크 테마
    pg.evaluate("()=>{document.documentElement.setAttribute('data-theme','dark'); SUN3D.setTheme('dark');}")
    pg.wait_for_timeout(1600)
    R['dark']=pg.evaluate(PROBE)
    pg.screenshot(path=f'{OUT}/local-07-dark.png')
    pg.evaluate("()=>{document.documentElement.setAttribute('data-theme','light'); SUN3D.setTheme('light');}")
    pg.wait_for_timeout(800)

    # 가로 넘침
    R['overflow']=pg.evaluate("()=>({doc:document.documentElement.scrollWidth-innerWidth, body:document.body.scrollWidth-innerWidth})")
    R['errors']=errs[:10]
    b.close()
json.dump(R,open(os.path.join(OUT,'local-report.json'),'w'),ensure_ascii=False,indent=1)
print(json.dumps(R,ensure_ascii=False,indent=1)[:4000])
