#!/usr/bin/env python3
"""카메라 지정 스크린샷 — python3 _sun3d_v3/tools/shotc.py out.png '{json}' [W] [H] [query]
json: {"az":..,"polar":..,"zoom":..,"tx":..,"tz":..,"auto":false}
"""
import sys, pathlib, json
from playwright.sync_api import sync_playwright

out = sys.argv[1]
cam = json.loads(sys.argv[2] or "{}")
W = int(sys.argv[3]) if len(sys.argv) > 3 else 420
H = int(sys.argv[4]) if len(sys.argv) > 4 else 760
query = sys.argv[5] if len(sys.argv) > 5 else ""
theme = (sys.argv[6] if len(sys.argv) > 6 else "")
ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
url = (ROOT / '_sun3d_v3' / 'sample-sun3d-v3.html').as_uri() + ('?' + query if query else '')

with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": W, "height": H}, device_scale_factor=2)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append("console:" + m.type + ":" + m.text) if m.type == "error" else None)
    pg.goto(url)
    pg.wait_for_timeout(700)
    if theme:
        pg.evaluate("t => SUN3D.setTheme(t)", theme)
    pg.evaluate("c => SUN3D.setCam(c)", cam)
    pg.wait_for_timeout(1200)
    pg.screenshot(path=str(out))
    info = pg.evaluate("""() => ({
      cam: SUN3D.camera(), box: SUN3D.siteBox(), road56: SUN3D.road56(),
      err: SUN3D.errors(), perf: SUN3D.perf()
    })""")
    print(json.dumps({"errors": errs[:6], "info": info}, ensure_ascii=False))
    b.close()
