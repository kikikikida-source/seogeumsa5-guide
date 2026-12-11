#!/usr/bin/env python3
"""v309 라이브 ③ 확인 — 입지 지도에서 확대해 구역명 배지 아래 사업단계 박스를 본다."""
import json, pathlib, sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "https://seogeumsa5-guide.vercel.app/"
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else pathlib.Path("verify-v309-live/live")
OUT.mkdir(parents=True, exist_ok=True)

with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    pg = ctx.new_page()
    errs = []
    pg.add_init_script("try{localStorage.setItem('sg5_brief_intro_v1','1');}catch(e){}")
    pg.on("pageerror", lambda e: errs.append(str(e)[:250]))
    pg.goto(URL, wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_timeout(10000)

    pg.evaluate("()=>{ const s=document.getElementById('busanRdev'); if(s) s.scrollIntoView({block:'center'}); }")
    pg.wait_for_timeout(1000)
    pg.evaluate("()=>{ const b=document.getElementById('bxMapGo'); if(b) b.click(); }")
    pg.wait_for_timeout(5000)

    # 화면에 보이는 확대(+) 버튼을 실제 클릭으로 누른다
    for i in range(4):
        box = pg.evaluate("""()=>{
          const zs=[...document.querySelectorAll('.leaflet-control-zoom-in')].filter(e=>e.offsetParent!==null);
          if(!zs.length) return null;
          const r=zs[zs.length-1].getBoundingClientRect();
          return {x:r.x+r.width/2, y:r.y+r.height/2};
        }""")
        if not box:
            break
        pg.mouse.click(box["x"], box["y"])
        pg.wait_for_timeout(1400)
    pg.wait_for_timeout(2200)

    rep = pg.evaluate("""()=>{
      const labs=[...document.querySelectorAll('.um-zlab')].filter(e=>e.offsetParent!==null);
      const withStage=labs.filter(e=>e.querySelector('.um-zlab-st'));
      const me=labs.find(e=>e.classList.contains('is-mine'));
      const st=document.querySelector('.um-zlab-st');
      const cs=st?getComputedStyle(st):null;
      return {labels: labs.length, withStage: withStage.length,
              sample: withStage.slice(0,8).map(e=>[e.querySelector('.um-zlab-t').textContent,e.querySelector('.um-zlab-st').textContent]),
              mine: me? [me.querySelector('.um-zlab-t').textContent,(me.querySelector('.um-zlab-st')||{}).textContent]:null,
              stageBox: cs?{bg:cs.backgroundColor,color:cs.color,radius:cs.borderRadius,font:cs.fontSize}:null,
              ov: document.documentElement.scrollWidth-innerWidth};
    }""")
    pg.screenshot(path=str(OUT / "3-map-stage.png"))
    # 내 구역 라벨이 보이게 지도 이동 없이 한 번 더 (확대 상태 그대로)
    pg.screenshot(path=str(OUT / "3-map-stage-viewport.png"))

    pg.evaluate("()=>{ document.documentElement.setAttribute('data-theme','dark'); }")
    pg.wait_for_timeout(1600)
    dark = pg.evaluate("""()=>{ const st=document.querySelector('.um-zlab-st'); if(!st) return null;
      const cs=getComputedStyle(st); return {bg:cs.backgroundColor,color:cs.color}; }""")
    pg.screenshot(path=str(OUT / "3-map-stage-dark.png"))

    print(json.dumps({"map": rep, "dark": dark, "errors": errs}, ensure_ascii=False, indent=1))
    b.close()
