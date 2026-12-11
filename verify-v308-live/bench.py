#!/usr/bin/env python3
"""그리기 한 장의 벽시계 비용 — 라이브(v307) ↔ 로컬(v308) 같은 조건 비교.

헤드리스는 소프트웨어 GL(SwiftShader) 이라 절대값은 기기 GPU 가 아니다.
같은 조건에서 두 판을 나란히 재어 '해상도를 올린 대가'만 본다.

  사용: python3 verify-v308-live/bench.py <URL> [label]
"""
import functools, http.server, json, pathlib, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
ARG = sys.argv[1] if len(sys.argv) > 1 else "local"
LABEL = sys.argv[2] if len(sys.argv) > 2 else ARG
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
    pg.goto(url, wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("()=>{ try{ window.sg5Sun3d.open(); }catch(e){} }")
    pg.wait_for_timeout(2400)
    pg.evaluate("""()=>{ const g=document.getElementById('sun3dGuide');
        if(g){ const bb=g.querySelector('[data-s3-gskip]'); if(bb) bb.click(); } }""")
    pg.wait_for_timeout(2000)
    pg.evaluate("()=>SUN3D.setCam({auto:false, az:180, polar:34})")
    pg.wait_for_timeout(1500)

    bench = """(n)=>new Promise(res=>{
        const S=window.SUN3D; const sub=[]; const ts=[];
        window.SUN3D.setCam({auto:false});
        let i=0, last=0;
        function step(t){
          if(last) ts.push(t-last);
          last=t;
          /* 카메라를 아주 조금 돌려 '매 프레임 새 장면'을 만든다(정지 캐시 회피) */
          const c=S.camera(); S.setCam({az:c.az+0.35});
          const t0=performance.now();
          S.repaint();
          sub.push(performance.now()-t0);
          if(++i>=n){
            const q=(a,p)=>{ const b=a.slice().sort((x,y)=>x-y); return +b[Math.min(b.length-1,Math.floor(b.length*p))].toFixed(1); };
            res({n:sub.length, subMed:q(sub,0.5), rafMed:q(ts,0.5), rafP95:q(ts,0.95),
                 rafMin:q(ts,0.0), rafMax:q(ts,0.999)});
          } else requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      })"""
    r = pg.evaluate(bench, 14)
    info = pg.evaluate("""()=>{ const g=SUN3D.gpu(), s=SUN3D.gpuStats();
        return {on:g.on, buffer:s.buffer, shadow:s.shadow, vram:s.vram, tri:s.triangles,
                calls:s.calls, ms:g.ms, gpuDpr:SUN3D.pacing().gpuDpr}; }""")
    print(json.dumps({"label": LABEL, "url": url, "draw": r, "info": info}, ensure_ascii=False))
    b.close()
