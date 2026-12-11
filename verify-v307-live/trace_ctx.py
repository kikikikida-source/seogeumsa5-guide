#!/usr/bin/env python3
"""v307 컨텍스트 상실 추적 — 어느 동작에서 WebGL 컨텍스트를 잃는지 본다."""
import functools, http.server, json, pathlib, socketserver, sys, threading, time

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
socketserver.TCPServer.allow_reuse_address = True
httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()
PAGE = sys.argv[1] if len(sys.argv) > 1 else "index.html"
url = f"http://127.0.0.1:{httpd.server_address[1]}/{PAGE}"
time.sleep(0.4)

logs = []
with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    if len(sys.argv) > 2 and sys.argv[2] == "nopdb":
        pg.add_init_script("window.__SG5_PRESERVE=false")
    pg.on("console", lambda m: logs.append(m.type + ":" + m.text[:300]))
    pg.on("pageerror", lambda e: logs.append("pageerror:" + str(e)[:300]))
    pg.goto(url, wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_timeout(5000)
    pg.evaluate("()=>{ try{ window.sg5Sun3d.open(); }catch(e){} }")
    pg.wait_for_timeout(2500)
    pg.evaluate("""()=>{ const g=document.getElementById('sun3dGuide');
        if(g){ const b=g.querySelector('[data-s3-gskip]'); if(b) b.click(); } }""")
    pg.wait_for_timeout(600)
    steps = []

    def rec(tag):
        st = pg.evaluate("()=>({gpu:SUN3D.gpu(), lost:(SUN3D.gpu().lost), st:SUN3D.state.mode})")
        steps.append({"step": tag, "on": st["gpu"].get("on"), "lost": st["gpu"].get("lost"),
                      "tri": st["gpu"].get("triangles")})
        print(tag, st["gpu"].get("on"), st["gpu"].get("lost"), flush=True)

    rec("open")
    for i in range(3):
        pg.evaluate("()=>window.sg5Sun3d.close()"); pg.wait_for_timeout(700)
        pg.evaluate("()=>window.sg5Sun3d.open()"); pg.wait_for_timeout(1200)
        rec(f"fs{i}")
    for v in ["s", "se", "sw", "all", "window", "all"]:
        pg.evaluate("""(v)=>{ const r=window.sg5Sun3d.root(); const b=r.querySelector('[data-view="'+v+'"]'); if(b) b.click(); }""", v)
        pg.wait_for_timeout(1100)
        rec("view:" + v)
    pg.evaluate("()=>document.documentElement.setAttribute('data-theme','dark')")
    pg.wait_for_timeout(1600)
    rec("dark")
    pg.evaluate("()=>document.documentElement.setAttribute('data-theme','light')")
    pg.wait_for_timeout(1200)
    rec("light")
    for v in ["spring", "summer", "autumn", "winter"]:
        pg.evaluate("""(v)=>{ const r=window.sg5Sun3d.root(); const b=r.querySelector('[data-season="'+v+'"]'); if(b) b.click(); }""", v)
        pg.wait_for_timeout(1200)
        rec("season:" + v)
    print(json.dumps(steps, ensure_ascii=False, indent=1))
    print("LOGS:")
    for l in logs[-25:]:
        print(" ", l)
    b.close()
httpd.shutdown()
