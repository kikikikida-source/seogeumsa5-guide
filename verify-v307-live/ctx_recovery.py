#!/usr/bin/env python3
"""v307 — WebGL 컨텍스트를 일부러 잃게 한 뒤 ① 2D 폴백으로 화면이 유지되는지
   ② three 가 복구하면 다시 GPU 로 돌아오는지 확인한다.

  LD_LIBRARY_PATH=... python3 verify-v307-live/ctx_recovery.py [URL]
"""
import json, pathlib, sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "https://seogeumsa5-guide.vercel.app/index.html"
OUT = pathlib.Path(__file__).resolve().parent / "shots"

with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.goto(URL, wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_timeout(8000)
    pg.evaluate("()=>{ if(window.sg5Sun3d) window.sg5Sun3d.open(); }")
    pg.wait_for_timeout(2400)
    pg.evaluate("""()=>{ const g=document.getElementById('sun3dGuide');
        if(g){ const x=g.querySelector('[data-s3-gskip]'); if(x) x.click(); } }""")
    pg.wait_for_timeout(600)
    before = pg.evaluate("()=>({gpu:SUN3D.gpu(), state:SUN3D.gpu().on})")

    # 일부러 컨텍스트를 잃게 한다
    lost = pg.evaluate("""(DELAY)=>{
      const host=document.getElementById('sun3dHost');
      const c=(host&&host.shadowRoot?host.shadowRoot:document).getElementById('gcv');
      const gl=c.getContext('webgl2')||c.getContext('webgl');
      const ext=gl&&gl.getExtension('WEBGL_lose_context');
      if(!ext) return false;
      ext.loseContext();
      setTimeout(()=>{ try{ ext.restoreContext(); }catch(e){} }, DELAY);
      return true;
    }""", int(sys.argv[2]) if len(sys.argv) > 2 else 1200)
    pg.wait_for_timeout(1500)
    during = pg.evaluate("()=>({gpu:SUN3D.gpu(), blank:SUN3D.blank(), mode:SUN3D.state.mode})")
    pg.wait_for_timeout(4200)
    after = pg.evaluate("()=>({gpu:SUN3D.gpu(), blank:SUN3D.blank(), pacing:SUN3D.pacing()})")
    pg.wait_for_timeout(2500)
    later = pg.evaluate("()=>({gpu:SUN3D.gpu(), blank:SUN3D.blank(), pacing:SUN3D.pacing()})")
    pg.screenshot(path=str(OUT / "ctx-recovery.png"), timeout=120000)
    print(json.dumps({"loseOk": lost, "before": before["gpu"].get("on"),
                      "during": {"on": during["gpu"].get("on"), "reason": during["gpu"].get("reason"),
                                 "blank": during["blank"], "mode": during["mode"]},
                      "after": {"on": after["gpu"].get("on"), "reason": after["gpu"].get("reason"),
                                "blank": after["blank"], "gpuDpr": after["pacing"]["gpuDpr"]},
                      "later": {"on": later["gpu"].get("on"), "calls": later["gpu"].get("calls"),
                                "triangles": later["gpu"].get("triangles"), "blank": later["blank"]},
                      "errs": errs[:3]}, ensure_ascii=False, indent=1))
    b.close()
