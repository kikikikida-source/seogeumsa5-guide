#!/usr/bin/env python3
"""라이브 검증(2) — 기본 카드 뷰 · 라이트/다크 근경 · 1.6초 간격 이동 · 성능/오류/넘침"""
import sys, json
from playwright.sync_api import sync_playwright

out = sys.argv[1] if len(sys.argv) > 1 else "/workspace/gh-sg5/_sun3d_v3/shots/v300/live"
URL = "https://seogeumsa5-guide.vercel.app/"

def open_page(p):
    b = p.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 384, "height": 832}, device_scale_factor=3.5, is_mobile=True, has_touch=True)
    errs = []
    pg.on("pageerror", lambda e: errs.append("page:" + str(e)))
    pg.on("console", lambda m: errs.append("console:" + m.type + ":" + m.text) if m.type == "error" else None)
    pg.goto(URL, wait_until="load")
    pg.wait_for_timeout(1500)
    pg.add_style_tag(content="#sg5BriefModal,.sg5v-modal{display:none!important}")
    pg.evaluate("""() => { try{ if(window.closeModal) closeModal('sg5BriefModal'); }catch(e){}
      document.querySelectorAll('.sg5v-modal').forEach(function(e){ e.classList.remove('is-open'); }); }""")
    pg.evaluate("() => { if (window.rvGoSection) rvGoSection('sun3d'); }")
    pg.wait_for_timeout(10500)   # 제스처 힌트가 사라질 때까지
    return b, pg, errs

def box_of(pg):
    return pg.evaluate("""() => { const m=document.getElementById('sun3dMount'); const r=m.getBoundingClientRect();
      const top=Math.max(0,r.y), bot=Math.min(innerHeight, r.bottom);
      return {x:Math.round(r.x), y:Math.round(top), w:Math.round(r.width), h:Math.min(560, Math.round(bot-top))}; }""")

def metrics(pg):
    return pg.evaluate("""() => { const S=window.SUN3D;
      return {build:window.SG5_BUILD_VERSION, perf:S.perf(), err:S.errors(), q:S.quality(),
              cars:{n:S.cars().n, live:S.cars().live}, cam:S.camera(),
              overflow: document.documentElement.scrollWidth - innerWidth,
              carList:S.cars().list.filter(c=>c.vis).map(c=>[c.x,c.z]) }; }""")

res = {}
with sync_playwright() as p:
    b, pg, errs = open_page(p)
    # ① 기본 카드 뷰
    bx = box_of(pg); m0 = metrics(pg)
    pg.screenshot(path=out + "-default.png", clip={"x": bx["x"], "y": bx["y"], "width": bx["w"], "height": bx["h"]})
    res["default"] = {"box": bx, "m": m0, "errors": errs[:6]}

    # ② 라이트 근경 (두 장, 1.6초 간격)
    camA = {"az": 176, "polar": 66, "zoom": 3.0, "tx": 260, "tz": 45, "auto": False}
    pg.evaluate("c => SUN3D.setCam(c)", camA); pg.wait_for_timeout(500)
    pg.evaluate("c => SUN3D.setCam(c)", camA); pg.wait_for_timeout(1200)
    bx = box_of(pg); mA = metrics(pg)
    pg.screenshot(path=out + "-light-1.png", clip={"x": bx["x"], "y": bx["y"], "width": bx["w"], "height": bx["h"]})
    pg.wait_for_timeout(1600)
    pg.screenshot(path=out + "-light-2.png", clip={"x": bx["x"], "y": bx["y"], "width": bx["w"], "height": bx["h"]})
    mA2 = metrics(pg)
    movedA = sum(1 for a, b2 in zip(sorted(mA["carList"]), sorted(mA2["carList"])) if a != b2)
    res["light"] = {"box": bx, "m": {k: v for k, v in mA.items() if k != "carList"},
                    "m2": {k: v for k, v in mA2.items() if k != "carList"},
                    "moved": movedA, "before": len(mA["carList"]), "after": len(mA2["carList"])}
    b.close()

    # ③ 다크 근경
    b, pg, errs = open_page(p)
    pg.evaluate("document.documentElement.setAttribute('data-theme','dark')")
    pg.wait_for_timeout(700)
    camB = {"az": 170, "polar": 60, "zoom": 3.2, "tx": 300, "tz": 55, "auto": False}
    pg.evaluate("c => SUN3D.setCam(c)", camB); pg.wait_for_timeout(500)
    pg.evaluate("c => SUN3D.setCam(c)", camB); pg.wait_for_timeout(1200)
    bx = box_of(pg); mB = metrics(pg)
    pg.screenshot(path=out + "-dark-1.png", clip={"x": bx["x"], "y": bx["y"], "width": bx["w"], "height": bx["h"]})
    pg.wait_for_timeout(1600)
    pg.screenshot(path=out + "-dark-2.png", clip={"x": bx["x"], "y": bx["y"], "width": bx["w"], "height": bx["h"]})
    mB2 = metrics(pg)
    movedB = sum(1 for a, b2 in zip(sorted(mB["carList"]), sorted(mB2["carList"])) if a != b2)
    res["dark"] = {"box": bx, "m": {k: v for k, v in mB.items() if k != "carList"},
                   "m2": {k: v for k, v in mB2.items() if k != "carList"},
                   "moved": movedB, "before": len(mB["carList"]), "after": len(mB2["carList"]),
                   "errors": errs[:6]}
    b.close()

print(json.dumps(res, ensure_ascii=False))
