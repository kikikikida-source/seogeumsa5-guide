import json, pathlib
from playwright.sync_api import sync_playwright
OUT = pathlib.Path(__file__).resolve().parent / "shots"
with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width":390,"height":844}, device_scale_factor=2)
    errs=[]
    pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
    pg.on("console", lambda m: errs.append(m.text[:160]) if m.type=="error" else None)
    pg.goto("https://seogeumsa5-guide.vercel.app/index.html", wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_timeout(8000)
    pg.evaluate("()=>window.sg5Sun3d.open()")
    pg.wait_for_timeout(2500)
    pg.evaluate("""()=>{const g=document.getElementById('sun3dGuide'); if(g){const x=g.querySelector('[data-s3-gskip]'); if(x)x.click();}}""")
    pg.evaluate("()=>SUN3D.setCam({auto:false})")
    pg.wait_for_timeout(1500)
    st = pg.evaluate("()=>({gpu:SUN3D.gpu(), stats:SUN3D.gpuStats(), pacing:SUN3D.pacing(), blank:SUN3D.blank()})")
    print(json.dumps({k: st[k] for k in ("gpu","pacing")}, ensure_ascii=False)[:600])
    print("vram", st["stats"]["vram"], "buf", st["stats"]["buffer"], "blank", st["blank"])
    print("errs", errs[:4])
    pg.screenshot(path=str(OUT/"live-full.png"), timeout=120000)
    b.close()
