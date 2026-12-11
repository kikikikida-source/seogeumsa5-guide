#!/usr/bin/env python3
"""v309 회귀 확인 — v308 3D 일조 · 탭 이동 · 스크롤 · 다크모드 · 가로 넘침 · 콘솔 오류."""
import functools, http.server, json, pathlib, socketserver, threading, time, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL_ARG = sys.argv[1] if len(sys.argv) > 1 else "index.html"
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else (ROOT / "verify-v309-live")
OUT.mkdir(parents=True, exist_ok=True)
LOCAL = not URL_ARG.startswith("http")


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    h = functools.partial(Quiet, directory=str(ROOT))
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
    pg.add_init_script("try{localStorage.setItem('sg5_brief_intro_v1','1');}catch(e){}")
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto(url, wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_timeout(9000)

    rep = {"url": url}

    # 탭 순회
    tabs = {}
    for tab in ["map", "market", "lounge", "home"]:
        pg.evaluate("(t)=>{ const b=document.querySelector('[data-tab=\"'+t+'\"]')||document.querySelector('[data-nav-action=\"'+t+'\"]'); if(b) b.click(); }", tab)
        pg.wait_for_timeout(1400)
        tabs[tab] = pg.evaluate("()=>({ov: document.documentElement.scrollWidth-innerWidth, active: (()=>{const a=document.querySelector('.rv-tab.is-active');return a?a.getAttribute('data-tab')||a.textContent.trim():null})()})")
    rep["tabs"] = tabs

    # 스크롤 후 탭바(유리) 상태
    pg.evaluate("()=>window.scrollTo(0, 1200)")
    pg.wait_for_timeout(900)
    rep["tabbarScroll"] = pg.evaluate("""()=>{
      const bar=document.querySelector('nav.rv-tabbar');const inner=bar.querySelector('.rv-tabbar-in');
      const cs=getComputedStyle(bar), ci=getComputedStyle(inner);
      return {cls: bar.className, outerBg: cs.backgroundColor, innerImg: ci.backgroundImage.slice(0,60),
              innerH: inner.getBoundingClientRect().height, drops: document.querySelectorAll('.sg5-liq-drop').length};
    }""")
    pg.screenshot(path=str(OUT / "tabbar-scrolled.png"))

    # v308 3D 일조
    pg.evaluate("()=>{ location.hash='#sun3d'; }")
    pg.wait_for_timeout(1200)
    opened = pg.evaluate("()=>{ try{ if(window.sg5Sun3d&&window.sg5Sun3d.open){window.sg5Sun3d.open(); return true;} }catch(e){return 'err:'+e.message;} return false; }")
    pg.wait_for_timeout(3000)
    rep["sun3d"] = pg.evaluate("""(o)=>({
      opened:o,
      canvas: !!document.querySelector('#sun3d canvas, .s3-canvas canvas, canvas'),
      guide: !!document.querySelector('[data-s3-gskip], #sun3dGuide'),
      ver: window.SG5_BUILD_VERSION
    })""", opened)
    pg.screenshot(path=str(OUT / "sun3d.png"))

    # 다크 모드 홈 + 탭바
    pg.evaluate("()=>{ document.documentElement.setAttribute('data-theme','dark'); }")
    pg.wait_for_timeout(1200)
    rep["dark"] = pg.evaluate("""()=>{
      const bar=document.querySelector('nav.rv-tabbar');const inner=bar.querySelector('.rv-tabbar-in');
      return {outer:getComputedStyle(bar).backgroundColor, inner:getComputedStyle(inner).backgroundImage.slice(0,70),
              ov: document.documentElement.scrollWidth-innerWidth};
    }""")
    pg.screenshot(path=str(OUT / "home-dark.png"))
    pg.evaluate("()=>{ document.documentElement.setAttribute('data-theme','light'); }")
    pg.wait_for_timeout(600)

    rep["errors"] = errs
    print(json.dumps(rep, ensure_ascii=False, indent=1))
    b.close()
