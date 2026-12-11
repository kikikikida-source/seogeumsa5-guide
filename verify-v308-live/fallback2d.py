#!/usr/bin/env python3
"""2D 폴백 경로(?gpu=0) — 차량 코드를 걷은 뒤에도 그려지는지 본다."""
import functools, http.server, json, pathlib, socketserver, threading, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'verify-v308-live' / 'shots'
OUT.mkdir(parents=True, exist_ok=True)


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(("127.0.0.1", 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f"http://127.0.0.1:{srv.server_address[1]}/index.html?gpu=0"


with sync_playwright() as pw:
    srv, url = serve()
    time.sleep(0.4)
    b = pw.chromium.launch(args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append("pageerror:" + str(e)[:300]))
    pg.on("console", lambda m: errs.append("console:" + m.text[:300]) if m.type == "error" else None)
    pg.goto(url, wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("()=>{ try{ window.sg5Sun3d.open(); }catch(e){} }")
    pg.wait_for_timeout(2600)
    pg.evaluate("""()=>{ const g=document.getElementById('sun3dGuide');
        if(g){ const bb=g.querySelector('[data-s3-gskip]'); if(bb) bb.click(); } }""")
    pg.wait_for_timeout(2000)
    print("gpu", json.dumps(pg.evaluate("()=>SUN3D.gpu()"), ensure_ascii=False))
    print("diag", json.dumps(pg.evaluate("()=>SUN3D.diag()"), ensure_ascii=False))
    pg.evaluate("()=>SUN3D.setCam({auto:false})")
    pg.wait_for_timeout(2200)
    d0 = pg.evaluate("()=>SUN3D.pacing().draws")
    pg.wait_for_timeout(3000)
    d1 = pg.evaluate("()=>SUN3D.pacing().draws")
    print("idle draws delta", d1 - d0)
    print("blank", pg.evaluate("()=>SUN3D.blank()"))
    pg.evaluate("()=>SUN3D.repaint()")
    pg.wait_for_timeout(600)
    pg.screenshot(path=str(OUT / "live-fallback2d.png"), timeout=120000)
    print("errs", json.dumps([e for e in errs if "404" not in e and "501" not in e][:6], ensure_ascii=False))
    b.close()
