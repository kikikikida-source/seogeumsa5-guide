#!/usr/bin/env python3
"""S.dirty 를 정의 프로퍼티로 감싸 '누가 dirty 를 세우는가'를 스택으로 잡는다."""
import functools, http.server, json, pathlib, socketserver, threading, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(("127.0.0.1", 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f"http://127.0.0.1:{srv.server_address[1]}/index.html"


HOOK = """()=>{
  const S=window.SUN3D.state;
  window.__dlog=[];
  let v=S.dirty;
  Object.defineProperty(S,'dirty',{
    configurable:true,
    get(){ return v; },
    set(nv){ if(nv===true){ try{ const st=(new Error()).stack.split('\\n').slice(2,5)
        .map(function(x){return x.trim().replace(/https?:\\/\\/[^ )]+/g,'').slice(0,40);}).join(' < ');
        window.__dlog.push(st); if(window.__dlog.length>200) window.__dlog.shift(); }catch(e){} }
      v=nv; }
  });
  return true;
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
    print(pg.evaluate(HOOK))
    pg.wait_for_text_timeout = None
    pg.wait_for_timeout(4000)
    d = pg.evaluate("()=>({n:window.__dlog.length, log:window.__dlog.slice(-14), draws:SUN3D.pacing().draws})")
    print(json.dumps(d, ensure_ascii=False, indent=1))
    b.close()
