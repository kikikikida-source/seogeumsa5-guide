#!/usr/bin/env python3
"""v307 화면 증거 — 시나리오마다 새 브라우저로 한 장씩(헤드리스 소프트웨어 GL 의 누적 readback 으로
컨텍스트가 끊기는 것을 피한다). 각 장면의 renderer.info 도 함께 남긴다.

  LD_LIBRARY_PATH=... python3 verify-v307-live/shots_gpu.py [URL]
"""
import json, pathlib, sys

from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "https://seogeumsa5-guide.vercel.app/index.html"
OUT = pathlib.Path(__file__).resolve().parent
SHOTS = OUT / "shots"
SHOTS.mkdir(exist_ok=True)

SCENES = [
    ("live-full",    dict(theme="light", view=None,        bay=None, cam={"az": 164, "polar": 38, "zoom": 1.6})),
    ("live-near",    dict(theme="light", view=None,        bay=None, cam={"az": 140, "polar": 46, "zoom": 3.6})),
    ("live-window",  dict(theme="light", view="window",    bay="1",  cam=None)),
    ("live-bay4",    dict(theme="light", view="window",    bay="-1", cam=None)),
    ("live-dark",    dict(theme="dark",  view=None,        bay=None, cam={"az": 200, "polar": 34, "zoom": 1.5})),
]

res = {}
with sync_playwright() as pw:
    for name, sc in SCENES:
        b = pw.chromium.launch(args=["--no-sandbox"])
        pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        pg.goto(URL, wait_until="domcontentloaded", timeout=120000)
        pg.wait_for_timeout(7000)
        if sc["theme"] == "dark":
            pg.evaluate("()=>document.documentElement.setAttribute('data-theme','dark')")
            pg.wait_for_timeout(900)
        pg.evaluate("()=>window.sg5Sun3d.open()")
        pg.wait_for_timeout(2200)
        pg.evaluate("""()=>{ const g=document.getElementById('sun3dGuide');
            if(g){ const x=g.querySelector('[data-s3-gskip]'); if(x) x.click(); } }""")
        pg.wait_for_timeout(500)
        if sc["view"]:
            pg.evaluate("""(v)=>{ const r=window.sg5Sun3d.root();
                const b=r.querySelector('[data-view="'+v+'"]'); if(b) b.click(); }""", sc["view"])
            pg.wait_for_timeout(1500)
        if sc["bay"]:
            pg.evaluate("""(v)=>{ const r=window.sg5Sun3d.root();
                const b=r.querySelector('[data-bay="'+v+'"]'); if(b) b.click(); }""", sc["bay"])
            pg.wait_for_timeout(1200)
        if sc["cam"]:
            pg.evaluate("(c)=>{ SUN3D.setCam({auto:false, az:c.az, polar:c.polar, zoom:c.zoom}); }", sc["cam"])
            pg.wait_for_timeout(900)
        st = pg.evaluate("""()=>({gpu:SUN3D.gpu(), stats:SUN3D.gpuStats(), blank:SUN3D.blank(),
                                 pacing:SUN3D.pacing()})""")
        pg.screenshot(path=str(SHOTS / f"{name}.png"), timeout=120000)
        res[name] = {"gpu": {k: st["gpu"].get(k) for k in ("on", "calls", "triangles", "ms", "dpr", "map", "reason")},
                     "vram": (st["stats"] or {}).get("vram"), "blank": st["blank"],
                     "buffer": (st["stats"] or {}).get("buffer"),
                     "errs": errs[:3]}
        print(name, json.dumps(res[name], ensure_ascii=False), flush=True)
        b.close()

(OUT / "shots.json").write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")
