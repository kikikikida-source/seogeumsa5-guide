#!/usr/bin/env python3
"""라이브 검증 — python3 _sun3d_v3/tools/livecheck.py <outprefix>
   라이트/다크 근경 2장 + 1.6초 간격 이동 확인 + 성능·오류·가로 넘침."""
import sys, json
from playwright.sync_api import sync_playwright

out = sys.argv[1] if len(sys.argv) > 1 else "/workspace/gh-sg5/_sun3d_v3/shots/v300/live"
URL = "https://seogeumsa5-guide.vercel.app/"

def shots(theme, cam, tag):
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--no-sandbox"])
        pg = b.new_page(viewport={"width": 384, "height": 832}, device_scale_factor=3.5, is_mobile=True, has_touch=True)
        errs = []
        pg.on("pageerror", lambda e: errs.append("page:" + str(e)))
        pg.on("console", lambda m: errs.append("console:" + m.type + ":" + m.text) if m.type == "error" else None)
        pg.goto(URL, wait_until="load")
        pg.wait_for_timeout(2200)
        pg.add_style_tag(content="#sg5BriefModal,.sg5v-modal{display:none!important}")
        pg.evaluate("""() => { try{ if(window.closeModal) closeModal('sg5BriefModal'); }catch(e){}
          document.querySelectorAll('.sg5v-modal').forEach(function(e){ e.classList.remove('is-open'); }); }""")
        if theme == "dark":
            pg.evaluate("document.documentElement.setAttribute('data-theme','dark')")
            pg.wait_for_timeout(600)
        pg.evaluate("() => { if (window.rvGoSection) rvGoSection('sun3d'); }")
        pg.wait_for_timeout(1200)
        pg.evaluate("c => { try { SUN3D.setCam(c); } catch(e){} }", cam)
        pg.wait_for_timeout(500)
        pg.evaluate("c => { try { SUN3D.setCam(c); } catch(e){} }", cam)
        pg.wait_for_timeout(1100)
        info = pg.evaluate("""() => { const S=window.SUN3D;
          return {build:window.SG5_BUILD_VERSION, perf:S.perf(), err:S.errors(), q:S.quality(),
                  cars:{n:S.cars().n, live:S.cars().live}, cam:S.camera(),
                  overflow: document.documentElement.scrollWidth - innerWidth,
                  src:(document.querySelector('script[src*="sun3d"]')||{}).src }; }""")
        box = pg.evaluate("""() => { const m=document.getElementById('sun3dMount'); const r=m.getBoundingClientRect();
          const top=Math.max(0,r.y), bot=Math.min(innerHeight,r.bottom);
          return {x:Math.round(r.x), y:Math.round(top), w:Math.round(r.width), h:Math.round(bot-top)}; }""")
        box["h"] = min(box["h"], 560)
        if not box.get("w") or not box.get("h"):
            box = {"x":0,"y":0,"width":384,"height":560,"w":384}
        pg.screenshot(path=out + "-" + tag + "-1.png", clip={"x":box["x"],"y":box["y"],"width":box["w"],"height":box["h"]})
        pos1 = pg.evaluate("() => window.SUN3D.cars().list.filter(c=>c.vis).map(c=>[c.x,c.z])")
        pg.wait_for_timeout(1600)
        pg.screenshot(path=out + "-" + tag + "-2.png", clip={"x":box["x"],"y":box["y"],"width":box["w"],"height":box["h"]})
        pos2 = pg.evaluate("() => window.SUN3D.cars().list.filter(c=>c.vis).map(c=>[c.x,c.z])")
        moved = sum(1 for a, b2 in zip(sorted(pos1), sorted(pos2)) if a != b2)
        perf2 = pg.evaluate("() => ({perf:window.SUN3D.perf(), q:window.SUN3D.quality(), cars:{n:SUN3D.cars().n, live:SUN3D.cars().live}})")
        b.close()
        return {"theme": theme, "errors": errs[:8], "info": info, "box": box,
                "moved": moved, "before": len(pos1), "after": len(pos2), "after2": perf2}

res = []
res.append(shots("light", {"az":178, "polar":68, "zoom":2.6, "tx":250, "tz":40, "auto": False}, "light"))
res.append(shots("dark", {"az":178, "polar":66, "zoom":2.6, "tx":250, "tz":40, "auto": False}, "dark"))
for r in res:
    print(json.dumps(r, ensure_ascii=False)[:1800])
