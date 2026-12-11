#!/usr/bin/env python3
"""정지 상태에서 '무엇이 계속 움직이는가' — S 의 보간값을 300ms 간격으로 찍는다."""
import functools, http.server, json, pathlib, socketserver, threading, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(("127.0.0.1", 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f"http://127.0.0.1:{srv.server_address[1]}/index.html"


JS = """()=>{ const S=window.SUN3D.state; 
  return {az:+S.az.toFixed(3),azT:+S.azT.toFixed(3),pol:+S.polar.toFixed(2),polT:+S.polarT.toFixed(2),
    zoom:+S.zoom.toFixed(3),zoomT:+S.zoomT.toFixed(3),tx:+S.tx.toFixed(1),txT:+S.txT.toFixed(1),
    tz:+S.tz.toFixed(1),tzT:+S.tzT.toFixed(1),wyaw:+S.wyaw.toFixed(2),wyawT:+S.wyawT.toFixed(2),
    wt:+S.wt.toFixed(2),wtT:+S.wtT.toFixed(2),wu:+S.wu.toFixed(2),wuT:+S.wuT.toFixed(2),
    cy:+S.cy.toFixed(2),cyT:+S.cyT.toFixed(2),wzoom:+S.wzoom.toFixed(3),wzoomT:+S.wzoomT.toFixed(3),
    vaz:+S.vaz.toFixed(5),vpol:+S.vpolar.toFixed(5),dirty:S.dirty,inter:S.inter,anim:S.anim,play:S.play,
    auto:S.auto,t:+S.t.toFixed(2),drift:S.drift,draws:window.SUN3D.pacing().draws}; }"""

with sync_playwright() as pw:
    srv, url = serve()
    time.sleep(0.4)
    b = pw.chromium.launch(args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    pg = ctx.new_page()
    pg.goto(url, wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("()=>{ try{ window.sg5Sun3d.open(); }catch(e){} }")
    pg.wait_for_timeout(2400)
    pg.evaluate("""()=>{ const g=document.getElementById('sun3dGuide');
        if(g){ const bb=g.querySelector('[data-s3-gskip]'); if(bb) bb.click(); } }""")
    pg.wait_for_timeout(2500)
    pg.evaluate("()=>SUN3D.setCam({auto:false})")
    pg.wait_for_timeout(3000)
    prev = None
    for i in range(10):
        cur = pg.evaluate(JS)
        if prev:
            diff = {k: cur[k] for k in cur if k in prev and cur[k] != prev[k]}
            print(i, "changed:", diff, "draws:", cur["draws"])
        else:
            print(i, "base:", cur)
        prev = cur
        pg.wait_for_timeout(300)
    b.close()
