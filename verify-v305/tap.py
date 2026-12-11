#!/usr/bin/env python3
"""v305 — 배지 탭(동 선택·세대 시트)·창가 진입 회귀 확인(라이브)"""
import os, sys, json
os.environ.setdefault("LD_LIBRARY_PATH",
    "/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/.browsers/nspr/usr/lib/x86_64-linux-gnu:"
    "/workspace/.browsers/nsslib/usr/lib/x86_64-linux-gnu:/workspace/.browsers/roots/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
URL='https://seogeumsa5-guide.vercel.app/'
OUT='/workspace/seogeumsa5-site/verify-v305'
R={}
with sync_playwright() as p:
    b=p.chromium.launch(args=["--no-sandbox"])
    ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=3,is_mobile=True,has_touch=True)
    ctx.add_init_script("try{localStorage.setItem('sg5_brief_intro_v1','1');localStorage.setItem('sg5_sun3d_guide_v266','1');}catch(e){}")
    pg=ctx.new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)[:180]))
    pg.on('console', lambda m: errs.append('c:'+m.text[:140]) if m.type=='error' and '404' not in m.text else None)
    pg.goto(URL,wait_until='load',timeout=90000); pg.wait_for_timeout(6000)
    pg.evaluate("()=>{const s=document.getElementById('sun3dMount'); s.scrollIntoView({block:'center'});}")
    pg.wait_for_timeout(2500)
    pg.evaluate("()=>window.sg5Sun3d.open()"); pg.wait_for_timeout(1800)
    pg.evaluate("()=>SUN3D.setCam({az:200,polar:26,zoom:2.0,auto:false})"); pg.wait_for_timeout(1500)
    badges=pg.evaluate("()=>SUN3D.badges().slice(0,6)")
    R['badges']=len(badges)
    cv=pg.evaluate("()=>{const c=document.getElementById('sun3dHost').shadowRoot.querySelector('canvas');const r=c.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}}")
    target=badges[0] if badges else None
    if target:
        sx=cv['x']+target['x']; sy=cv['y']+target['y']
        pg.mouse.click(sx,sy); pg.wait_for_timeout(1200)
        R['after_tap']=pg.evaluate("()=>{const h=document.getElementById('sun3dHost');return {sel:window.SUN3D.state.sel, sheet:!!(h.shadowRoot.querySelector('.s3-sheet'))&&h.shadowRoot.querySelector('.s3-sheet').offsetHeight>40, cls:h.className}}")
        pg.screenshot(path=f'{OUT}/live-08-badge-tap.png')
        # 세대 시트에서 목록 나오는지
        R['sheet_text']=pg.evaluate("()=>{const h=document.getElementById('sun3dHost');const s=h.shadowRoot.querySelector('.s3-sheet');return s? s.innerText.slice(0,120):null}")
    R['errors']=errs[:6]
    b.close()
print(json.dumps(R,ensure_ascii=False,indent=1))
json.dump(R,open(os.path.join(OUT,'tap-report.json'),'w'),ensure_ascii=False,indent=1)
