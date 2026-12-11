#!/usr/bin/env python3
"""v313 검증 — 390×844 · 로컬/라이브 공용.

  python3 verify-v313-live/check.py --local
  python3 verify-v313-live/check.py --live

항목
 ① 진입 카드(라이트/다크) 스크린샷 + 카톡 공유 버튼(카드를 열지 않는다)
 ② 전체화면 3D — 그림자 bias/normalBias, 그림자 유무 픽셀 비교, 뜬 건물 0
 ③ 자동 회전(az 증가)
 ④ '자주 쓰는 메뉴' 8개 한 페이지 스냅 — 무작위 스와이프 10회 offBy 0
 ⑤ 콘솔 오류 0 · 가로 넘침 0
"""
import functools, http.server, json, os, pathlib, random, socketserver, sys, threading, time

os.environ["LD_LIBRARY_PATH"] = "/workspace/libs/root/usr/lib/x86_64-linux-gnu"
from playwright.sync_api import sync_playwright  # noqa: E402

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
OUT = HERE / "live"
OUT.mkdir(parents=True, exist_ok=True)
LIVE = "https://seogeumsa5-guide.vercel.app/index.html"


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    h = functools.partial(Quiet, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(("127.0.0.1", 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, "http://127.0.0.1:%d/index.html" % srv.server_address[1]


rep = {"mode": None}


def state(pg):
    return pg.evaluate("""() => { const vp=document.getElementById('anQuickVp');
      const pgs=vp.querySelectorAll('.an-quick-page'); const cur=Math.round(vp.scrollLeft);
      const off=[...pgs].map(p=>Math.round(p.offsetLeft));
      let near=0,bd=1e9; off.forEach((o,i)=>{const d=Math.abs(cur-o); if(d<bd){bd=d;near=i;}});
      const dots=[...document.querySelectorAll('.an-qdot')];
      return {scroll:cur, near:near, offBy:cur-off[near],
              dot:dots.findIndex(d=>d.classList.contains('is-on')), pageW:Math.round(vp.clientWidth)}; }""")



def menu_check(pw, url):
    """'자주 쓰는 메뉴' 스냅 — 터치 좌표가 CSS px 인 별도 컨텍스트(DSF 1)에서 잰다."""
    b2 = pw.chromium.launch(args=["--no-sandbox"])
    ctx = b2.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1,
                         has_touch=True, is_mobile=True)
    pg = ctx.new_page()
    pg.add_init_script("try{localStorage.setItem('sg5_brief_intro_v1','1');"
                       "localStorage.setItem('sg5_onb_v1',JSON.stringify({done:true,own:'owner'}));"
                       "localStorage.setItem('sg5_terms_v1','1');}catch(e){}")
    pg.goto(url, wait_until="domcontentloaded", timeout=180000)
    pg.wait_for_timeout(9000)
    out = {}
    try:
        pg.evaluate("() => { const q=document.getElementById('anQuick'); if(q) q.scrollIntoView({block:'center'}); }")
        pg.wait_for_timeout(800)
        box = pg.evaluate("() => { const r=document.getElementById('anQuickVp').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; }")
        cdp = ctx.new_cdp_session(pg)
        out["menuInit"] = state(pg)
        out["vpBox"] = pg.evaluate("""() => { const r=document.getElementById('anQuickVp').getBoundingClientRect();
            const el=document.elementFromPoint(r.x+r.width/2, r.y+r.height/2);
            return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),
                    hit: el ? (el.className||el.tagName) : null}; }""")

        def drag(direction, steps=20, gap=16):
            """direction<0 = 다음 페이지(손가락 왼쪽), >0 = 이전(오른쪽). 가장자리→반대 가장자리."""
            r = pg.evaluate("() => { const r=document.getElementById('anQuickVp').getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; }")
            cy = r["y"] + r["h"] / 2
            if direction < 0:
                x0, x1 = r["x"] + r["w"] - 20, r["x"] + 20
            else:
                x0, x1 = r["x"] + 20, r["x"] + r["w"] - 20
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x0, "y": cy, "id": 1}]})
            for k in range(1, steps + 1):
                cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x0 + (x1 - x0) * k / steps, "y": cy, "id": 1}]})
                pg.wait_for_timeout(gap)
            during = pg.evaluate("() => Math.round(document.getElementById('anQuickVp').scrollLeft)")
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            out.setdefault("_drags", []).append({"dir": "next" if direction < 0 else "prev", "during": during})

        random.seed(7)
        runs = []
        for i in range(10):
            d = random.choice([-1, 1])
            drag(d)
            pg.wait_for_timeout(850)
            st = state(pg)
            st["dir"] = "next" if d < 0 else "prev"
            runs.append(st)
        out["menuRuns"] = runs
        out["menu"] = {"intermediate": sum(1 for r in runs if abs(r["offBy"]) > 1),
                       "dotSync": all(r["dot"] == r["near"] for r in runs),
                       "maxOffBy": max(abs(r["offBy"]) for r in runs)}
        pg.screenshot(path=str(OUT / "9-menu.png"))
        pg.evaluate("() => { const d=document.querySelectorAll('.an-qdot'); if(d[d.length-1]) d[d.length-1].click(); }")
        pg.wait_for_timeout(900)
        out["menuDotClick"] = state(pg)




    finally:
        b2.close()
    return out


with sync_playwright() as pw:
    srv = None
    if "--live" in sys.argv:
        url = LIVE
        rep["mode"] = "live"
    else:
        srv, url = serve()
        rep["mode"] = "local"
    time.sleep(0.3)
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
    pg.on("response", lambda r: fails.append("HTTP%d %s" % (r.status, r.url[:90])) if r.status >= 400 else None)
    pg.goto(url, wait_until="domcontentloaded", timeout=180000)
    pg.wait_for_timeout(9500)
    rep["build"] = pg.evaluate("() => window.SG5_BUILD_VERSION")

    # ── ① 카드 ────────────────────────────────────────────────
    pg.evaluate("() => { if(window.sg5JumpTo) window.sg5JumpTo('sun3d',{flash:false}); }")
    pg.wait_for_timeout(1000)
    rep["card"] = pg.evaluate("""() => { const m=document.getElementById('sun3dMount');
      const c=m.querySelector('.s3c'); const k=m.querySelector('[data-s3-share]');
      return { card:!!c, h:c?Math.round(c.getBoundingClientRect().height):0, kakao:!!k,
               kakaoPx:k?(()=>{const r=k.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)];})():null,
               tag:(m.querySelector('.s3c-tag')||{}).textContent||null,
               cta:(m.querySelector('.s3c-cta')||{}).textContent||null,
               canvases:m.querySelectorAll('canvas').length }; }""")
    for theme in ("light", "dark"):
        pg.evaluate("(t)=>document.documentElement.setAttribute('data-theme',t)", theme)
        pg.wait_for_timeout(500)
        el = pg.query_selector('.s3c')
        box = el.bounding_box()
        pg.screenshot(path=str(OUT / ("card-%s.png" % theme)),
                      clip={"x": box["x"] - 5, "y": box["y"] - 5, "width": box["width"] + 10, "height": box["height"] + 10})
    rep["share"] = pg.evaluate("""() => { const m=document.getElementById('sun3dMount');
      const k=m.querySelector('[data-s3-share]'); let called=null;
      const o=window.sg5ShareLinkVia; window.sg5ShareLinkVia=function(u,t,ti){ called={u:u,ti:ti}; return Promise.resolve('copy'); };
      k.click(); window.sg5ShareLinkVia=o;
      const ov=document.getElementById('sun3dOverlay');
      return { url:called&&called.u, overlayOpened: ov?ov.classList.contains('is-on'):null }; }""")
    pg.evaluate("()=>document.documentElement.setAttribute('data-theme','light')")
    pg.wait_for_timeout(300)
    pg.screenshot(path=str(OUT / "1-card-context.png"))

    # ── ② 3D 전체화면 ─────────────────────────────────────────
    pg.evaluate("() => { if(window.sg5JumpTo) window.sg5JumpTo('sun3d',{flash:false}); }")
    for _ in range(20):
        pg.wait_for_timeout(250)
        if pg.evaluate("() => !!document.querySelector('.s3c')"):
            break
    pg.evaluate("() => document.querySelector('.s3c').click()")
    ok = False
    for _ in range(60):
        pg.wait_for_timeout(200)
        try:
            if pg.evaluate("() => !!(window.SUN3D && !SUN3D.blank())"):
                ok = True
                break
        except Exception:
            pass
    rep["fsOpen"] = ok
    pg.wait_for_timeout(900)
    rep["gpu"] = pg.evaluate("""() => { const g=SUN3D.gpuStats(); return {calls:g.calls, tris:g.triangles, ms:g.ms, shadow:g.shadow}; }""")
    rep["float"] = pg.evaluate("""() => { let bad=0,max=-1e9,worse=null,out=0;
      for(const b of SUN3D.neighbors){ const g=SUN3D.ground(b.x,b.z); if(!g) continue;
        const gy=(b._gy!==undefined? b._gy : g.surf); const gap=gy-g.surf;
        if(!g.inBox) out++;
        if(gap>max){ max=gap; worse={x:Math.round(b.x),z:Math.round(b.z),gap:+gap.toFixed(2)}; }
        if(gap>1.0) bad++; }
      return {n:SUN3D.neighbors.length, outside:out, floating:bad, maxGap:+max.toFixed(2), worst:worse}; }""")
    # 자동 회전
    pg.evaluate("() => { const S=SUN3D.state; S.auto=true; S.autoPause=0; }")
    pg.wait_for_timeout(300)
    a0 = pg.evaluate("() => +SUN3D.state.az.toFixed(2)")
    pg.wait_for_timeout(4000)
    a1 = pg.evaluate("() => +SUN3D.state.az.toFixed(2)")
    rep["auto"] = {"on": pg.evaluate("() => SUN3D.auto()"), "az0": a0, "az1": a1,
                   "degPerSec": round(((a1 - a0 + 360) % 360) / 4.0, 2)}
    # 그림자 — normalBias 300(사실상 끔)과 픽셀 비교
    pg.evaluate("() => SUN3D.setTime(840)")
    pg.evaluate("""() => { const S=SUN3D.state; S.auto=false; S.autoPause=1e15;
        S.az=S.azT=20; S.polar=S.polarT=42; S.zoom=S.zoomT=1.9; S.dirty=true; }""")
    pg.wait_for_timeout(1600)
    pg.screenshot(path=str(OUT / "2-shadow-on.png"))
    # 지면 그림자(gshadow)를 꺼서 같은 시점과 비교한다
    pg.evaluate("() => { SUN3D.gpuVis('gshadow', false); SUN3D.repaint(); }")
    pg.wait_for_timeout(1400)
    pg.evaluate("""() => { const S=SUN3D.state; S.az=S.azT=20; S.polar=S.polarT=42; S.zoom=S.zoomT=1.9; S.dirty=true; }""")
    pg.wait_for_timeout(900)
    pg.screenshot(path=str(OUT / "3-shadow-off.png"))
    pg.evaluate("() => { SUN3D.gpuVis('gshadow', true); SUN3D.repaint(); }")
    pg.wait_for_timeout(1400)
    pg.evaluate("""() => { const S=SUN3D.state; S.az=S.azT=20; S.polar=S.polarT=42; S.zoom=S.zoomT=1.9; S.dirty=true; }""")
    pg.wait_for_timeout(900)
    pg.screenshot(path=str(OUT / "4-shadow-back.png"))
    # 원경(허공 뜬 조각) 각도 — 사용자 제보 사진과 비슷한 낮은 시점 4방위
    for tag, az in (("5-horizon-n", 0), ("6-horizon-e", 90), ("7-horizon-w", 270), ("8-horizon-sw", 225)):
        pg.evaluate("""(a) => { const S=SUN3D.state; S.auto=false; S.autoPause=1e15;
            S.az=S.azT=a; S.polar=S.polarT=17; S.zoom=S.zoomT=1.15; S.dirty=true; }""", az)
        pg.wait_for_timeout(1200)
        pg.screenshot(path=str(OUT / (tag + ".png")))
    rep["overflowFs"] = pg.evaluate("() => document.documentElement.scrollWidth - innerWidth")
    pg.evaluate("() => document.querySelector('[data-s3-close]').click()")
    pg.wait_for_timeout(900)

    rep["menu"] = None
    rep["overflowHome"] = pg.evaluate("() => document.documentElement.scrollWidth - innerWidth")
    rep["errors"] = errs[:6]
    rep["consoleErrors"] = cerrs[:6]
    rep["httpFails"] = [f for f in fails if "/api/" not in f][:6]
    b.close()
    rep.update(menu_check(pw, url))
    print(json.dumps(rep, ensure_ascii=False, indent=1))
    if srv:
        srv.shutdown()

# 그림자 픽셀 비교
try:
    import numpy as np
    from PIL import Image
    a = np.asarray(Image.open(OUT / "2-shadow-on.png").convert("L"), dtype=int)
    c = np.asarray(Image.open(OUT / "3-shadow-off.png").convert("L"), dtype=int)
    d = np.abs(a - c)
    print("\nSHADOW diff: mean=%.2f  px>8=%.2f%%" % (d.mean(), (d > 8).mean() * 100))
except Exception as e:
    print("shadow diff fail:", e)
