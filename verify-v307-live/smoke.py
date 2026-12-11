#!/usr/bin/env python3
"""v307 로컬 샘플 스모크 — GPU 통계·페이싱·오류 확인.

  LD_LIBRARY_PATH=/workspace/.browsers/usr/lib/x86_64-linux-gnu:/workspace/.browsers/lib/x86_64-linux-gnu \
  python3 verify-v307-live/smoke.py
"""
import json, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
Q = "season=winter&t=660&auto=0&az=164&polar=38&zoom=1.6"
URL = (ROOT / "_sun3d_v3" / "sample-sun3d-v3.html").as_uri() + "?" + Q
OUT = pathlib.Path(__file__).resolve().parent

with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    errs = []
    pg.on("console", lambda m: errs.append(m.type + ":" + m.text[:200]) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errs.append("pageerror:" + str(e)[:200]))
    pg.goto(URL)
    pg.wait_for_timeout(2500)
    first = pg.evaluate("()=>({gpu:SUN3D.gpu(), pac:SUN3D.pacing(), stats:SUN3D.gpuStats()})")
    pg.wait_for_timeout(2000)
    second = pg.evaluate("()=>SUN3D.pacing()")
    pg.screenshot(path=str(OUT / "shot-still.png"))
    print(json.dumps({"first": first, "after2s": second, "errs": errs[:8]}, ensure_ascii=False, indent=1))
    b.close()
