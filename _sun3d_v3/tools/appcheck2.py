#!/usr/bin/env python3
"""앱(index.html) 안의 3D 카드 검증 —
   python3 _sun3d_v3/tools/appcheck2.py <outprefix> <theme> <camjson> [gap_ms]
   · 처음 안내 모달을 걷고 #sun3d 로 이동, 지정 카메라로 두 장(이동 확인)을 찍는다."""
import sys, pathlib, json, subprocess, time
from playwright.sync_api import sync_playwright

out = sys.argv[1]
theme = sys.argv[2] if len(sys.argv) > 2 else "light"
cam = json.loads(sys.argv[3] if len(sys.argv) > 3 else "{}")
gap = int(sys.argv[4]) if len(sys.argv) > 4 else 1500

srv = subprocess.Popen(["python3", "-m", "http.server", "8099"], cwd="/workspace/gh-sg5",
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.0)

with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 384, "height": 832}, device_scale_factor=3.5, is_mobile=True, has_touch=True)
    errs = []
    pg.on("pageerror", lambda e: errs.append("page:" + str(e)))
    pg.on("console", lambda m: errs.append("console:" + m.type + ":" + m.text) if m.type == "error" else None)
    pg.goto("http://127.0.0.1:8099/index.html", wait_until="load")
    pg.wait_for_timeout(1400)
    pg.add_style_tag(content="#sg5BriefModal,.sg5v-modal,.sg5bf-ovl{display:none!important}")
    pg.evaluate("""() => { try{ if(window.closeModal) closeModal('sg5BriefModal'); }catch(e){}
      document.querySelectorAll('.sg5v-modal').forEach(function(e){ e.classList.remove('is-open'); }); }""")
    if theme == "dark":
        pg.evaluate("document.documentElement.setAttribute('data-theme','dark')")
        pg.wait_for_timeout(500)
    pg.evaluate("""() => { if (window.rvGoSection) window.rvGoSection('sun3d'); }""")
    pg.wait_for_timeout(900)
    if cam:
        pg.evaluate("c => { try { SUN3D.setCam(c); } catch(e){} }", cam)
        pg.wait_for_timeout(600)
        pg.evaluate("c => { try { SUN3D.setCam(c); } catch(e){} }", cam)
    pg.wait_for_timeout(1200)
    info1 = pg.evaluate("""() => {
      const S=window.SUN3D;
      return { perf:S.perf(), err:S.errors(), q:S.quality(), cars:{n:S.cars().n,live:S.cars().live},
               cam:S.camera(), docW:document.documentElement.scrollWidth, vw:innerWidth };
    }""")
    box = pg.evaluate("""() => { const c=document.querySelector('#sun3dMount');
        if(!c) return null; const r=c.getBoundingClientRect();
        const top=Math.max(0,r.y), bot=Math.min(innerHeight, r.bottom);
        if(bot-top<40) return null;
        return {x:Math.round(r.x),y:Math.round(top),w:Math.round(r.width),h:Math.round(bot-top)}; }""")
    if box:
        pg.screenshot(path=out + "-1.png", clip={"x": box["x"], "y": box["y"], "width": box["w"], "height": box["h"]})
    else:
        pg.screenshot(path=out + "-1.png")
    pg.wait_for_timeout(gap)
    pos1 = pg.evaluate("() => { const S=window.SUN3D; return S.cars().list.filter(c=>c.vis).map(c=>[c.x,c.z]); }")
    if box:
        pg.screenshot(path=out + "-2.png", clip={"x": box["x"], "y": box["y"], "width": box["w"], "height": box["h"]})
    else:
        pg.screenshot(path=out + "-2.png")
    pg.wait_for_timeout(300)
    pos2 = pg.evaluate("() => { const S=window.SUN3D; return S.cars().list.filter(c=>c.vis).map(c=>[c.x,c.z]); }")
    info2 = pg.evaluate("""() => { const S=window.SUN3D; return {perf:S.perf(), cars:{n:S.cars().n,live:S.cars().live}, q:S.quality()}; }""")
    el = pg.query_selector("#sun3dMount")
    if el:
        el.screenshot(path=out + "-card.png")
    moved = sum(1 for a, b2 in zip(sorted(pos1), sorted(pos2)) if a != b2)
    print(json.dumps({"errors": errs[:6], "box": box, "info": info1, "info2": info2,
                      "carsMoved": moved, "carsBefore": len(pos1), "carsAfter": len(pos2)},
                     ensure_ascii=False)[:2400])
    b.close()
srv.terminate()
