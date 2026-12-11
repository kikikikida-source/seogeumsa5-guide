#!/usr/bin/env python3
"""앱(index.html) 안의 3D 카드 검증 — python3 _sun3d_v3/tools/appcheck.py <outprefix> [theme] [query]"""
import sys, pathlib, json
from playwright.sync_api import sync_playwright

out = sys.argv[1]
theme = sys.argv[2] if len(sys.argv) > 2 else "light"
query = sys.argv[3] if len(sys.argv) > 3 else ""

import subprocess, time, os
srv = subprocess.Popen(["python3","-m","http.server","8099"], cwd="/workspace/gh-sg5",
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.0)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 384, "height": 832}, device_scale_factor=3.5, is_mobile=True, has_touch=True)
    errs = []
    pg.on("pageerror", lambda e: errs.append("page:" + str(e)))
    pg.on("console", lambda m: errs.append("console:" + m.type + ":" + m.text) if m.type == "error" else None)
    pg.goto("http://127.0.0.1:8099/index.html" + ("?" + query if query else ""), wait_until="load")
    pg.wait_for_timeout(1500)
    # 처음 방문 안내 같은 오버레이를 걷어낸다
    pg.evaluate("""() => {
      try { if (window.closeModal) closeModal('sg5BriefModal'); } catch(e){}
      document.querySelectorAll('#sg5BriefModal,.sg5bf-ovl').forEach(function(e){ e.remove(); });
    }""")
    pg.add_style_tag(content="#sg5BriefModal,.sg5v-modal{display:none!important}")
    pg.wait_for_timeout(300)
    if theme == "dark":
        pg.evaluate("document.documentElement.setAttribute('data-theme','dark')")
        pg.wait_for_timeout(600)
    # 사업·계산(status) 그룹을 열고 3D 카드로 이동
    pg.evaluate("""() => { if (window.rvGoSection) window.rvGoSection('sun3d'); }""")
    pg.wait_for_timeout(1600)
    info = pg.evaluate("""() => {
      const sec = document.getElementById('sun3d');
      const r = sec ? sec.getBoundingClientRect() : null;
      const S = window.SUN3D;
      return {
        rect: r ? {x:Math.round(r.x), y:Math.round(r.y), w:Math.round(r.width), h:Math.round(r.height)} : null,
        vw: innerWidth, docW: document.documentElement.scrollWidth,
        perf: S && S.perf ? S.perf() : null,
        err: S && S.errors ? S.errors() : null,
        quality: S && S.quality ? S.quality() : null,
        cars: S && S.cars ? {n:S.cars().n, live:S.cars().live} : null,
        cam: S && S.camera ? S.camera() : null
      };
    }""")
    pg.evaluate("""() => { try { if (window.closeModal) closeModal('sg5BriefModal'); } catch(e){}
      document.querySelectorAll('.sg5v-modal').forEach(function(e){ e.classList.remove('is-open'); }); }""")
    pg.wait_for_timeout(300)
    pg.screenshot(path=out + "-page.png")
    el = pg.query_selector("#sun3dMount") or pg.query_selector("#sun3d")
    if el:
        el.screenshot(path=out + "-card.png")
    print(json.dumps({"errors": errs[:6], "info": info}, ensure_ascii=False)[:2200])
    b.close()
srv.terminate()
