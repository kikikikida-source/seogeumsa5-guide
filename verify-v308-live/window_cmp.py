#!/usr/bin/env python3
"""창가 화면을 v307 검증과 같은 조건(겨울 12:20)으로 찍어 비교한다.

  사용: python3 verify-v308-live/window_cmp.py [URL] [OUT]
"""
import functools, http.server, json, pathlib, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
ARG = sys.argv[1] if len(sys.argv) > 1 else "index.html"
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else (ROOT / "verify-v308-live" / "shots")
LOCAL = not ARG.startswith("http")


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(("127.0.0.1", 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f"http://127.0.0.1:{srv.server_address[1]}/index.html"


with sync_playwright() as pw:
    httpd = None
    if LOCAL:
        httpd, url = serve()
        time.sleep(0.4)
    else:
        url = ARG
    b = pw.chromium.launch(args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.goto(url, wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("()=>{ try{ window.sg5Sun3d.open(); }catch(e){} }")
    pg.wait_for_timeout(2400)
    pg.evaluate("""()=>{ const g=document.getElementById('sun3dGuide');
        if(g){ const bb=g.querySelector('[data-s3-gskip]'); if(bb) bb.click(); } }""")
    pg.wait_for_timeout(1600)
    # v307 검증과 같은 조건 — 겨울 · 12:20(t=740) · 거실(기본 bay)
    pg.evaluate("()=>{ const r=window.sg5Sun3d.root(); const s=r.querySelector('[data-season=\"winter\"]'); if(s) s.click(); }")
    pg.wait_for_timeout(700)
    pg.evaluate("()=>{ const S=window.SUN3D.state; S.t=740; S.tT=740; }")
    pg.evaluate("""()=>{ const r=window.sg5Sun3d.root();
        const b=r.querySelector('[data-view="window"]'); if(b) b.click(); }""")
    pg.wait_for_timeout(2200)
    pg.evaluate("()=>{ const S=window.SUN3D.state; S.t=740; S.tT=740; SUN3D.repaint(); }")
    pg.wait_for_timeout(900)
    pg.screenshot(path=str(OUT / "window-v308-1220.png"), timeout=120000)
    print(json.dumps(pg.evaluate("""()=>({t:SUN3D.state.t, mode:SUN3D.state.mode, wbay:SUN3D.state.wbay,
        blank:SUN3D.blank(), gpu:SUN3D.gpu(), sun:SUN3D.sky?SUN3D.sky():null})"""), ensure_ascii=False)[:600])
    print("errs", errs[:4])
    b.close()
