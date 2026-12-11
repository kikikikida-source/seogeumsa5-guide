#!/usr/bin/env python3
"""로컬 샘플 프레임 계측 — 회전 드래그 중 draw() 시간·fps

사용: python3 _sun3d_v3/perf.py "season=spring&t=660&az=195&polar=40&zoom=2.35" [width] [height]
"""
import sys, pathlib, json, math
from playwright.sync_api import sync_playwright

query = sys.argv[1] if len(sys.argv) > 1 else ""
W = int(sys.argv[2]) if len(sys.argv) > 2 else 420
H = int(sys.argv[3]) if len(sys.argv) > 3 else 760
ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
url = (ROOT / '_sun3d_v3' / 'sample-sun3d-v3.html').as_uri() + ('?' + query if query else '')

with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": W, "height": H}, device_scale_factor=2)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(url)
    pg.wait_for_timeout(1200)
    box = pg.evaluate("() => { const r=document.querySelector('#cv').getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; }")
    cx, cy = box["x"] + box["w"] / 2, box["y"] + box["h"] / 2
    # 회전 드래그 60프레임
    pg.evaluate("() => { try{ window.__T3=1; window.SUN3D.perfReset(); }catch(e){} }")
    pg.mouse.move(cx, cy)
    pg.mouse.down()
    t0 = None
    for i in range(36):
        pg.mouse.move(cx + (i % 2) * 40 - 20, cy + (i % 3) * 6)
        pg.wait_for_timeout(16)
    pg.mouse.up()
    pg.wait_for_timeout(400)
    info = pg.evaluate("""() => {
      return {
        perf: window.SUN3D && window.SUN3D.perf ? window.SUN3D.perf() : null,
        trees: window.SUN3D && window.SUN3D.trees ? window.SUN3D.trees.length : null,
        neighbors: window.SUN3D ? window.SUN3D.neighbors.length : null
      };
    }""")
    # 정지 상태 기준 두 프레임 (rAF 간격으로 fps 추정)
    fps = pg.evaluate("""() => new Promise(res=>{
      const t=[]; let n=0;
      function f(ts){ t.push(ts); if(++n<40) requestAnimationFrame(f); else {
        const d=[]; for(let i=1;i<t.length;i++) d.push(t[i]-t[i-1]);
        d.sort((a,b)=>a-b);
        res({median:+d[Math.floor(d.length/2)].toFixed(2), p95:+d[Math.floor(d.length*0.95)].toFixed(2)});
      } }
      requestAnimationFrame(f);
    })""")
    print(json.dumps({"errors": errs[:5], "info": info, "frame_ms": fps, "box": box}, ensure_ascii=False))
    b.close()
