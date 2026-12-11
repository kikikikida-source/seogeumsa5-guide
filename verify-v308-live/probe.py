#!/usr/bin/env python3
"""정지 상태에서 needsPaint() 가 왜 true 인지 본다."""
import functools, http.server, json, pathlib, socketserver, threading, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(("127.0.0.1", 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f"http://127.0.0.1:{srv.server_address[1]}/index.html"


PROBE = """()=>{
  const host=document.getElementById('sun3dHost');
  const cv=host.shadowRoot.getElementById('cv');
  const gcv=host.shadowRoot.getElementById('gcv');
  const r=cv.getBoundingClientRect();
  const g=window.SUN3D.gpu();
  const p=window.SUN3D.pacing();
  return {need:window.SUN3D.needsPaint(), rect:[+r.width.toFixed(2),+r.height.toFixed(2)],
          gcv:[gcv.width,gcv.height], gpuDpr:p.gpuDpr, frames:g.frames, draws:p.draws,
          alive:window.SUN3D.alive(), blank:window.SUN3D.blank(), fs:window.SUN3D.isFullscreen(),
          vis:window.SUN3D.visible(),
          tickF:window.SUN3D.pacing().frames, heartAge:+(performance.now()-(window.__h||0)).toFixed(0)};
}"""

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
    pg.wait_for_timeout(2500)
    pg.evaluate('()=>{ window.__h=0; }')
    for i in range(12):
        print(i, json.dumps(pg.evaluate(PROBE), ensure_ascii=False))
        pg.wait_for_timeout(400)
    b.close()
