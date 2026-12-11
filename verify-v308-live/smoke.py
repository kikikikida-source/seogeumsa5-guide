#!/usr/bin/env python3
"""v308 스모크 — 로컬 index.html 을 띄워 3D 카드가 뜨는지만 본다(오류 0 확인)."""
import functools, http.server, json, pathlib, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(("127.0.0.1", 0), h)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f"http://127.0.0.1:{port}/index.html"


with sync_playwright() as pw:
    srv, url = serve()
    time.sleep(0.4)
    b = pw.chromium.launch(args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append("pageerror:" + str(e)[:400]))
    pg.on("console", lambda m: errs.append("console:" + m.text[:400]) if m.type == "error" else None)
    pg.goto(url, wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_timeout(9000)
    print("boot", json.dumps(pg.evaluate("()=>({host:!!document.getElementById('sun3dHost'),"
                                         "sun3d:!!window.SUN3D,three:!!window.THREE,"
                                         "ver:window.SG5_BUILD_VERSION||null})"), ensure_ascii=False))
    print("errs", json.dumps(errs[:8], ensure_ascii=False))
    pg.evaluate("()=>{ try{ window.sg5Sun3d.open(); }catch(e){} }")
    pg.wait_for_timeout(2600)
    pg.evaluate("""()=>{ const g=document.getElementById('sun3dGuide');
        if(g){ const b=g.querySelector('[data-s3-gskip]'); if(b) b.click(); } }""")
    pg.wait_for_timeout(900)
    print("gpu", json.dumps(pg.evaluate("()=>SUN3D.gpu()"), ensure_ascii=False))
    print("pacing", json.dumps(pg.evaluate("()=>SUN3D.pacing()"), ensure_ascii=False))
    print("diag", json.dumps(pg.evaluate("()=>SUN3D.diag()"), ensure_ascii=False))
    print("errs2", json.dumps(errs[:10], ensure_ascii=False))
    b.close()
