#!/usr/bin/env python3
"""v306 ↔ v307 같은 카메라 비교 — 그림·실루엣 회귀 확인용 스크린샷.

카메라를 SUN3D.setCam 으로 고정(자동 회전 끔)한 뒤 3D 뷰(#viz)만 잘라 저장한다.

  LD_LIBRARY_PATH=/workspace/.browsers/usr/lib/x86_64-linux-gnu:/workspace/.browsers/lib/x86_64-linux-gnu \
  python3 verify-v307-live/compare.py
"""
import json, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(__file__).resolve().parent / "shots"
OUT.mkdir(exist_ok=True)

VIEWS = {
    "plan":  dict(season="winter", t=660, az=164, polar=38, zoom=1.6),
    "low":   dict(season="winter", t=780, az=205, polar=16, zoom=1.6),
    "near":  dict(season="winter", t=600, az=140, polar=46, zoom=4.0),
}


def grab(pw, base, tag, v):
    q = "season=%s&t=%d&auto=0" % (v["season"], v["t"])
    url = (pathlib.Path(base) / "sample-sun3d-v3.html").as_uri() + "?" + q
    b = pw.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    pg.goto(url)
    pg.wait_for_timeout(2400)
    try:
        pg.evaluate("()=>SUN3D.gpuLock&&SUN3D.gpuLock(true)")
    except Exception:
        pass
    pg.evaluate(
        """(v)=>{ SUN3D.setCam({auto:false, az:v.az, polar:v.polar, zoom:v.zoom});
                  SUN3D.setTime(v.t); }""", v)
    pg.wait_for_timeout(900)
    info = pg.evaluate("()=>SUN3D.gpu()")
    p = OUT / f"{tag}.png"
    el = pg.query_selector("#viz")
    (el or pg).screenshot(path=str(p))
    b.close()
    return {"file": str(p.relative_to(ROOT)), "tri": info.get("triangles"), "calls": info.get("calls")}


with sync_playwright() as pw:
    res = {}
    for k, v in VIEWS.items():
        res["v306_" + k] = grab(pw, ROOT / "_v306base", f"v306-{k}", v)
        res["v307_" + k] = grab(pw, ROOT / "_sun3d_v3", f"v307-{k}", v)
    print(json.dumps(res, ensure_ascii=False, indent=1))
    (pathlib.Path(__file__).resolve().parent / "compare.json").write_text(
        json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")
