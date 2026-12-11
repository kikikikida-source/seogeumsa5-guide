#!/usr/bin/env python3
"""v307 — WebGL 이 없을 때(v305 Canvas 2D 폴백)도 그대로 그리는지 확인."""
import json, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
url = (ROOT / "_sun3d_v3" / "sample-sun3d-v3.html").as_uri() + "?gpu=0&season=winter&t=660&auto=0"
with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width":390,"height":844}, device_scale_factor=2)
    errs=[]
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.on("console", lambda m: errs.append(m.text[:200]) if m.type=="error" else None)
    pg.goto(url); pg.wait_for_timeout(3000)
    out = pg.evaluate("()=>({gpu:SUN3D.gpu(), diag:SUN3D.diag(), quality:SUN3D.quality(), perf:SUN3D.perf()})")
    print(json.dumps(out, ensure_ascii=False))
    print("errs", errs[:5])
    pg.screenshot(path=str(ROOT/"verify-v307-live"/"shots"/"fallback-2d.png"))
    b.close()
