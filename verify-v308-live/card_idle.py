#!/usr/bin/env python3
"""카드(작게 보기) 상태의 정지 유휴 — 화면에 보이는 카드에서도 draw 0 인지 본다."""
import functools, http.server, json, pathlib, socketserver, threading, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL_ARG = __import__("sys").argv[1] if len(__import__("sys").argv) > 1 else "index.html"
LOCAL = not URL_ARG.startswith("http")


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
        url = URL_ARG
    b = pw.chromium.launch(args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.goto(url, wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_timeout(9000)
    # 앱 네비게이션으로 '3D 일조량 체감' 카드가 있는 화면으로 간다
    for act in ["()=>{ location.hash='#sun3d'; }",
                "()=>{ const s=document.getElementById('sun3d'); if(s){ s.scrollIntoView({block:'center'}); } }"]:
        try:
            pg.evaluate(act)
        except Exception:
            pass
        pg.wait_for_timeout(1500)
        r0 = pg.evaluate("()=>{ const m=document.getElementById('sun3dMount'); const b=m.getBoundingClientRect(); return [Math.round(b.width),Math.round(b.height)]; }")
        if r0[0] > 40:
            break
    pg.wait_for_timeout(3500)
    r = pg.evaluate("""()=>{ const m=document.getElementById('sun3dMount'); const b=m.getBoundingClientRect();
        return {top:Math.round(b.top), h:Math.round(b.height), w:Math.round(b.width)}; }""")
    d0 = pg.evaluate("()=>SUN3D.pacing().draws")
    f0 = pg.evaluate("()=>SUN3D.gpu().frames")
    pg.wait_for_timeout(4000)
    d1 = pg.evaluate("()=>SUN3D.pacing().draws")
    f1 = pg.evaluate("()=>SUN3D.gpu().frames")
    print(json.dumps({"card": r, "draws": [d0, d1], "frames": [f0, f1],
                      "blank": pg.evaluate("()=>SUN3D.blank()"),
                      "gpu": pg.evaluate("()=>{const g=SUN3D.gpu(); return {on:g.on, calls:g.calls, tri:g.triangles};}"),
                      "errs": errs[:3]}, ensure_ascii=False))
    pg.screenshot(path=str(ROOT / "verify-v308-live" / "shots" / "live-card3d.png"), timeout=120000)
    b.close()
