#!/usr/bin/env python3
"""정지 상태에 누가 그리는지 캔다 — draw 호출 스택(마지막 40개)을 본다."""
import functools, http.server, json, pathlib, socketserver, threading, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(("127.0.0.1", 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f"http://127.0.0.1:{srv.server_address[1]}/index.html"


with sync_playwright() as pw:
    srv, url = serve()
    time.sleep(0.4)
    b = pw.chromium.launch(args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    pg = ctx.new_page()
    pg.add_init_script("window.__SG5_WHY=1")
    pg.goto(url, wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("()=>{ try{ window.sg5Sun3d.open(); }catch(e){} }")
    pg.wait_for_timeout(2400)
    pg.evaluate("""()=>{ const g=document.getElementById('sun3dGuide');
        if(g){ const bb=g.querySelector('[data-s3-gskip]'); if(bb) bb.click(); } }""")
    pg.wait_for_timeout(2500)
    pg.evaluate("()=>SUN3D.setCam({auto:false})")
    pg.wait_for_timeout(2000)
    pg.evaluate("()=>{ window.__SG5_WHY=0; }")
    pg.evaluate("()=>{ try{ const P=SUN3D.pacing(); window.__w0=P.whyN; }catch(e){} }")
    pg.evaluate("()=>{ window.__SG5_WHY=1; }")
    pg.wait_for_timeout(4000)
    d = pg.evaluate("()=>({whyN:SUN3D.pacing().whyN, why:SUN3D.pacing().why, f:SUN3D.gpu().frames, draws:SUN3D.pacing().draws})")
    print(json.dumps(d, ensure_ascii=False, indent=1)[:4000])
    b.close()
