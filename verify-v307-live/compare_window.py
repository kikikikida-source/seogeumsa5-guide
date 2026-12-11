#!/usr/bin/env python3
"""창가(1인칭) v306 ↔ v307 같은 조건 비교."""
import json, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(__file__).resolve().parent / "shots"
Q = "season=winter&t=720&auto=0&mode=window&bay=1"
res = {}
with sync_playwright() as pw:
    for tag, base in (("v306", ROOT/"_v306base"), ("v307", ROOT/"_sun3d_v3")):
        b = pw.chromium.launch(args=["--no-sandbox"])
        pg = b.new_page(viewport={"width":390,"height":844}, device_scale_factor=2)
        pg.goto((base/"sample-sun3d-v3.html").as_uri() + "?" + Q)
        pg.wait_for_timeout(2600)
        try: pg.evaluate("()=>SUN3D.gpuLock&&SUN3D.gpuLock(true)")
        except Exception: pass
        pg.wait_for_timeout(600)
        info = pg.evaluate("()=>SUN3D.gpu()")
        pg.query_selector("#viz").screenshot(path=str(OUT/f"win-{tag}.png"))
        res[tag] = {k: info.get(k) for k in ("on","calls","triangles","map","dpr")}
        b.close()
print(json.dumps(res, ensure_ascii=False))
