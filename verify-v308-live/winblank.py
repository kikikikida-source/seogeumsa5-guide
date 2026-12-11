#!/usr/bin/env python3
"""창가 전환 뒤 blank() 가 왜 남는지 — 상태를 몇 초간 찍는다."""
import functools, http.server, json, pathlib, socketserver, threading, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(("127.0.0.1", 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f"http://127.0.0.1:{srv.server_address[1]}/index.html"


JS = """()=>{ const g=window.SUN3D.gpu(); const d=window.SUN3D.diag();
  return {blank:window.SUN3D.blank(), calls:g.calls, frames:g.frames, draws:SUN3D.pacing().draws,
          diag:d, mode:window.SUN3D.state.mode, wbay:window.SUN3D.state.wbay,
          dirty:window.SUN3D.state.dirty, err:SUN3D.state.drawErr}; }"""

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
    pg.wait_for_timeout(2000)
    pg.evaluate("""()=>{ const r=window.sg5Sun3d.root();
        const b=r.querySelector('[data-view="window"]'); if(b) b.click(); }""")
    for i in range(8):
        pg.wait_for_timeout(500)
        print(i, json.dumps(pg.evaluate(JS), ensure_ascii=False)[:300])
    b.close()
