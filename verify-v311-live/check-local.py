#!/usr/bin/env python3
"""v311 로컬 검증 — 390×844.
① 카드에는 WebGL 이 없다 ② 카드 클릭 → 처음부터 전체화면 3D(5회 왕복, 흰 화면 0)
③ 가까이/중간/멀리 실제 배율·화면 차이 ④ 핀치·드래그 튐 없음 ⑤ 홈 복귀 opacity 1
⑥ 콘솔 오류 0 · 가로 넘침 0 · 드로우콜/삼각형 예산
"""
import functools, http.server, json, os, pathlib, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

LIB = os.environ.get("LD_LIBRARY_PATH", "")
os.environ["LD_LIBRARY_PATH"] = "/workspace/libs/root/usr/lib/x86_64-linux-gnu" + ((":" + LIB) if LIB else "")

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent / "seogeumsa5-site"
OUT = HERE / "live"
OUT.mkdir(parents=True, exist_ok=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    h = functools.partial(Quiet, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(("127.0.0.1", 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, "http://127.0.0.1:%d/index.html" % srv.server_address[1]


rep = {}


def zoom_state(pg):
    return pg.evaluate("""() => { const S=window.SUN3D&&window.SUN3D.state; if(!S) return null;
      return {zoom:+S.zoom.toFixed(3), zoomT:+S.zoomT.toFixed(3), dist:S.wdist, mode:S.mode,
              az:+S.az.toFixed(1), polar:+S.polar.toFixed(1)}; }""")


with sync_playwright() as pw:
    httpd, url = serve()
    time.sleep(0.4)
    b = pw.chromium.launch(args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                        has_touch=True, is_mobile=True)
    pg = ctx.new_page()
    pg.add_init_script("try{localStorage.setItem('sg5_brief_intro_v1','1');"
                       "localStorage.setItem('sg5_onb_v1',JSON.stringify({done:true,own:'owner'}));"
                       "localStorage.setItem('sg5_terms_v1','1');"
                       "localStorage.setItem('sg5_sun3d_guide_v266','1');}catch(e){}")
    errs, cerrs, fails = [], [], []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.on("console", lambda m: cerrs.append(m.text[:200]) if m.type == "error" else None)
    pg.on("response", lambda r: fails.append("HTTP%d %s" % (r.status, r.url[:80])) if r.status >= 400 else None)
    cdp = ctx.new_cdp_session(pg)
    pg.goto(url, wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_timeout(9000)

    rep["build"] = pg.evaluate("() => window.SG5_BUILD_VERSION")

    # ① 카드 — WebGL 없음
    rep["card"] = pg.evaluate("""() => {
      const m=document.getElementById('sun3dMount');
      const c=m.querySelector('[data-s3-open]');
      return { hasCard: !!c, cta: c?(c.querySelector('.s3c-cta')||{}).textContent:null,
               canvases: m.querySelectorAll('canvas').length,
               host: !!document.getElementById('sun3dHost'),
               sun3d: !!window.SUN3D,
               h: c?Math.round(c.getBoundingClientRect().height):0,
               ovOn: (() => { const o=document.getElementById('sun3dOverlay'); return o?o.classList.contains('is-on'):null; })() };
    }""")
    pg.evaluate("() => { if(window.sg5JumpTo) window.sg5JumpTo('sun3d',{flash:false}); }")
    pg.wait_for_timeout(700)
    pg.screenshot(path=str(OUT / "1-card.png"))
    print("AFTER", json.dumps(pg.evaluate("""() => {
      const m=document.getElementById('sun3dMount');
      return {n:document.querySelectorAll('[data-s3-open]').length,
              secH:(document.getElementById('sun3d')||{}).offsetHeight,
              cardH:(m&&m.firstElementChild)?m.firstElementChild.offsetHeight:-1};
    }"""), ensure_ascii=False))

    print("CARD", json.dumps(rep["card"], ensure_ascii=False))
    print("ERRS", errs[:4], cerrs[:4])
    # ② 5회 왕복
    trips = []
    for i in range(5):
        pg.evaluate("() => document.querySelector('[data-s3-open]').click()")
        ok = False
        blank = True
        t0 = time.time()
        for _ in range(40):
            pg.wait_for_timeout(150)
            st = pg.evaluate("""() => {
              const o=document.getElementById('sun3dOverlay');
              const h=document.getElementById('sun3dHost');
              if(!o||!o.classList.contains('is-on')||!h||!window.SUN3D) return {ready:false};
              let blank=true;
              try{ blank = !!(window.SUN3D.blank&&window.SUN3D.blank()); }catch(e){}
              const g=window.SUN3D.gpuStats?window.SUN3D.gpuStats():null;
              return {ready:true, blank:blank, gpu: !!g, calls: g?g.calls:0,
                      loadOff: (document.getElementById('sun3dLoad')||{}).className};
            }""")
            if st.get("ready"):
                blank = st.get("blank")
                if not blank:
                    ok = st
                    break
        trips.append({"i": i, "ok": bool(ok), "blank": blank, "ms": int((time.time() - t0) * 1000),
                      "calls": (ok or {}).get("calls") if isinstance(ok, dict) else None})
        if i == 0:
            pg.wait_for_timeout(400)
            pg.screenshot(path=str(OUT / "2-first-open.png"))
        pg.evaluate("() => document.querySelector('[data-s3-close]').click()")
        pg.wait_for_timeout(700)
        trips[-1]["hostAfterClose"] = pg.evaluate("() => !!document.getElementById('sun3dHost')")
        trips[-1]["sun3dAfterClose"] = pg.evaluate("() => !!window.SUN3D")
    rep["trips"] = trips

    # ③ 프리셋
    pg.evaluate("() => document.querySelector('[data-s3-open]').click()")
    pg.wait_for_timeout(2600)
    pg.evaluate("() => { window.SUN3D.state.auto=false; }")
    presets = {}
    for name, idx in (("near", 0), ("mid", 1), ("far", 2)):
        pg.evaluate("""(i) => { const h=document.getElementById('sun3dHost');
            const bs=h.shadowRoot.querySelectorAll('#dists button'); if(bs[i]) bs[i].click(); }""", idx)
        for _ in range(24):
            pg.wait_for_timeout(250)
            st = pg.evaluate("() => { const S=window.SUN3D.state; return {a:!!S.anim, done:Math.abs(S.zoomT-S.zoom)<0.01}; }")
            if not st["a"] and st["done"]:
                break
        presets[name] = zoom_state(pg)
        presets[name]["badge"] = pg.evaluate("""() => { const h=document.getElementById('sun3dHost');
            return h.shadowRoot.getElementById('zoomBadge').textContent; }""")
        pg.screenshot(path=str(OUT / ("3-preset-%s.png" % name)))
    rep["presets"] = presets

    # ④ 핀치
    st0 = zoom_state(pg)
    x, y = 195, 400
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [
        {"x": x - 24, "y": y, "id": 1}, {"x": x + 24, "y": y, "id": 2}]})
    seq = []
    for k in range(14):
        d = 24 + k * 7
        cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [
            {"x": x - d, "y": y, "id": 1}, {"x": x + d, "y": y, "id": 2}]})
        pg.wait_for_timeout(120)
        st = zoom_state(pg)
        seq.append(st["zoom"])
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    pg.wait_for_timeout(400)
    rep["pinch"] = {"start": st0["zoom"], "seq": seq, "end": zoom_state(pg)["zoom"],
                    "monotonic": all(seq[i + 1] >= seq[i] - 0.02 for i in range(len(seq) - 1)),
                    "maxJump": round(max([abs(seq[i + 1] - seq[i]) for i in range(len(seq) - 1)] or [0]), 3)}
    pg.screenshot(path=str(OUT / "4-pinch.png"))

    # 드래그 방향
    a0 = zoom_state(pg)
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 200, "y": 400, "id": 1}]})
    for k in range(1, 7):
        cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": 200 + k * 14, "y": 400, "id": 1}]})
        pg.wait_for_timeout(30)
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    pg.wait_for_timeout(400)
    a1 = zoom_state(pg)
    rep["drag"] = {"az0": a0["az"], "az1": a1["az"], "dir": "right→az+" if a1["az"] > a0["az"] else "right→az-"}

    rep["perf"] = pg.evaluate("""() => { try{ const g=SUN3D.gpuStats();
        return {calls:g.calls, tris:g.triangles, ms:g.ms, shadow:g.shadow}; }catch(e){ return ''+e; } }""")
    pg.evaluate("() => document.querySelector('[data-s3-close]').click()")
    pg.wait_for_timeout(800)

    # ⑤ 홈 복귀 opacity
    rep["home0"] = pg.evaluate("() => getComputedStyle(document.getElementById('pane-home')).opacity")
    pg.click('.rv-tab[data-tab="lounge"]')
    pg.wait_for_timeout(1500)
    pg.click('.rv-tab[data-tab="home"]')
    pg.wait_for_timeout(1600)
    rep["homeBack"] = pg.evaluate("""() => { const p=document.getElementById('pane-home');
        return {opacity:getComputedStyle(p).opacity, active:p.classList.contains('is-active'),
                show:p.classList.contains('v311-show'), healed:window.__sg5v311Healed||0,
                anims:(p.getAnimations?p.getAnimations():[]).length}; }""")
    pg.screenshot(path=str(OUT / "5-home-back.png"))

    rep["overflow"] = pg.evaluate("() => document.documentElement.scrollWidth - innerWidth")
    rep["errors"] = errs
    rep["consoleErrors"] = cerrs[:6]
    rep["httpFails"] = fails[:6]
    print(json.dumps(rep, ensure_ascii=False, indent=1))
    b.close()
    httpd.shutdown()
