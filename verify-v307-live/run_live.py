#!/usr/bin/env python3
"""v307 라이브/로컬 검증 — 3D 일조량 v307 (WebGL 초경량화 · 팅김 방지)

재는 것
  · renderer.info (draw call · 삼각형) · GPU 버퍼 해상도/DPR · VRAM 추정 · 그림자 맵
  · 정지/드래그 프레임 시간 · 오버레이 다시 그린 횟수(페이싱)
  · 크게 보기 5회 왕복 · 시점 세그먼트 5회 왕복 — 빈 화면 0건
  · 콘솔 오류 0건 · 가로 넘침 · 스크린샷 5장 이상

  사용: python3 verify-v307-live/run_live.py [URL] [OUTDIR]
        (기본 URL = https://seogeumsa5-guide.vercel.app/index.html)
"""
import base64, functools, http.server, json, pathlib, socketserver, sys, threading, time

from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
ARG = sys.argv[1] if len(sys.argv) > 1 else "https://seogeumsa5-guide.vercel.app/index.html"
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else HERE
SHOTS = OUT / "shots"
SHOTS.mkdir(parents=True, exist_ok=True)
LOCAL = not ARG.startswith("http")   # local | index.html → 로컬 서버로 띄운다 

summary = {"url": None, "shots": [], "errors": []}


def note(m):
    print(m, flush=True)


def serve():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, f"http://127.0.0.1:{port}/index.html"


def shot(pg, name, clip=None):
    try:
        pg.evaluate("()=>{ try{ window.SUN3D.repaint(); }catch(e){} }")
    except Exception:
        pass
    pg.wait_for_timeout(450)
    p = SHOTS / name
    kw = {"path": str(p), "timeout": 120000}
    if clip:
        kw["clip"] = clip
    pg.screenshot(**kw)
    summary["shots"].append(str(p.relative_to(OUT)))
    note("shot " + name)


def shot_canvas(pg, name):
    """WebGL 레이어 그 자체 — 헤드리스가 페이지 캡처에서 3D 를 흰 장으로 잡을 때의 증거."""
    try:
        pg.evaluate("()=>{ try{ window.SUN3D.repaint(); }catch(e){} }")
    except Exception:
        pass
    pg.wait_for_timeout(350)
    d = pg.evaluate("""()=>{ try{
        const c=document.getElementById('sun3dHost').shadowRoot.getElementById('gcv');
        return {url:c.toDataURL('image/png'), w:c.width, h:c.height};
      }catch(e){ return null; } }""")
    if not d or not d.get("url", "").startswith("data:image"):
        return None
    (SHOTS / name).write_bytes(base64.b64decode(d["url"].split(",", 1)[1]))
    summary["shots"].append(str((SHOTS / name).relative_to(OUT)))
    note(f"shot(canvas) {name} {d['w']}x{d['h']}")
    return [d["w"], d["h"]]


def gather(pg):
    return pg.evaluate("""()=>{
      const S=window.SUN3D||{};
      return {gpu:(S.gpu?S.gpu():null), stats:(S.gpuStats?S.gpuStats():null),
              pacing:(S.pacing?S.pacing():null), diag:(S.diag?S.diag():null),
              quality:(S.quality?S.quality():null), errors:(S.errors?S.errors():null),
              drag:(S.dragGain?S.dragGain():null), alive:(S.alive?S.alive():null),
              visible:(S.visible?S.visible():null),
              canvases:document.querySelectorAll('canvas').length,
              hosts:document.querySelectorAll('#sun3dHost').length}; }""")


JS_STATE = """()=>{
  const b=document.querySelector('#sun3dHost').getBoundingClientRect();
  const vh=window.innerHeight||800;
  const onScreen = b.width>8 && b.height>8 && b.bottom>-2 && b.top<vh+2;
  return {blank:window.SUN3D.blank(), buf:window.SUN3D.diag().buf, gpu:window.SUN3D.gpu(),
          fs:window.SUN3D.isFullscreen(), onScreen:onScreen,
          visible:window.SUN3D.visible(), rect:[Math.round(b.top),Math.round(b.height)]};
}"""


def raf(pg, ms=1200):
    return pg.evaluate("""(ms)=>new Promise(res=>{
        const t=[]; function f(ts){ t.push(ts);
          if(ts-(t[0]||ts)<ms) requestAnimationFrame(f);
          else { const d=[]; for(let i=1;i<t.length;i++) d.push(t[i]-t[i-1]);
            d.sort((a,b)=>a-b);
            const q=p=>+d[Math.min(d.length-1,Math.floor(d.length*p))].toFixed(1);
            res({n:d.length, med:q(0.5), p95:q(0.95), max:q(0.999)}); } }
        requestAnimationFrame(f); })""", ms)


with sync_playwright() as pw:
    httpd = None
    if LOCAL:
        httpd, base = serve()
        url = base if ARG.startswith("local") else base.rsplit("/", 1)[0] + "/" + ARG
        time.sleep(0.5)
    else:
        url = ARG
    summary["url"] = url

    browser = pw.chromium.launch(args=["--no-sandbox"])
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    pg = ctx.new_page()
    if len(sys.argv) > 3 and sys.argv[3] == "nopdb":
        pg.add_init_script("window.__SG5_PRESERVE=false")
    errs = []
    pg.on("pageerror", lambda e: errs.append("pageerror:" + str(e)[:300]))
    pg.on("console", lambda m: errs.append("console:" + m.text[:300]) if m.type == "error" else None)

    pg.goto(url, wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_timeout(9000)
    summary["boot"] = pg.evaluate("()=>({host:!!document.getElementById('sun3dHost'), "
                                  "sun3d:!!window.SUN3D, three:!!window.THREE, "
                                  "ver:(window.SG5_BUILD_VERSION||null), "
                                  "title:document.title, href:location.href, "
                                  "len:(document.body?document.body.innerHTML.length:0)})")
    note("errs-early " + json.dumps(errs[:6], ensure_ascii=False))
    note("boot " + json.dumps(summary["boot"], ensure_ascii=False))

    pg.evaluate("()=>{ try{ window.sg5Sun3d.open(); }catch(e){} }")
    pg.wait_for_timeout(2600)
    try:
        pg.evaluate("""()=>{ const g=document.getElementById('sun3dGuide');
          if(g){ const b=g.querySelector('[data-s3-gskip]'); if(b) b.click(); } }""")
    except Exception:
        pass
    pg.wait_for_timeout(900)

    summary["first"] = gather(pg)
    note("gpu " + json.dumps(summary["first"]["gpu"], ensure_ascii=False))
    note("stats " + json.dumps(summary["first"]["stats"], ensure_ascii=False))

    # ── 정지 프레임 (카메라 고정) ────────────────────────────────
    pg.evaluate("()=>SUN3D.setCam({auto:false})")
    pg.wait_for_timeout(1200)
    p0 = pg.evaluate("()=>SUN3D.pacing()")
    pg.wait_for_timeout(2000)
    p1 = pg.evaluate("()=>SUN3D.pacing()")
    summary["still"] = {
        "draws_per_s": round((p1["draws"] - p0["draws"]) / 2.0, 1),
        "ov_draws_per_s": round((p1["ovDraws"] - p0["ovDraws"]) / 2.0, 1),
        "ov_skips": p1["ovSkips"] - p0["ovSkips"],
        "raf": raf(pg, 1500), "p0": p0, "p1": p1,
    }
    note("still " + json.dumps(summary["still"], ensure_ascii=False))
    shot(pg, "live-full.png")
    summary["canvas_full"] = shot_canvas(pg, "live-canvas-full.png")

    # ── 크게 보기 5회 왕복 ──────────────────────────────────────
    fs = []
    for i in range(5):
        st = pg.evaluate(JS_STATE)
        fs.append({"round": i + 1, "blank": st["blank"], "fs": st["fs"], "buf": st["buf"],
                   "calls": st["gpu"].get("calls"), "tri": st["gpu"].get("triangles"),
                   "onScreen": st["onScreen"]})
        pg.evaluate("()=>window.sg5Sun3d.close()")
        pg.wait_for_timeout(900)
        st2 = pg.evaluate(JS_STATE)
        fs.append({"round": i + 1, "closed": True, "blank": st2["blank"],
                   "onScreen": st2["onScreen"]})
        pg.evaluate("()=>window.sg5Sun3d.open()")
        pg.wait_for_timeout(1300)
    summary["fullscreen"] = fs
    summary["blank_count"] = sum(1 for r in fs if r.get("blank"))
    summary["blank_on_screen"] = sum(1 for r in fs if r.get("blank") and r.get("onScreen"))
    note("fullscreen " + json.dumps(fs, ensure_ascii=False))

    # ── 드래그(회전) 방향 · 프레임 ──────────────────────────────
    box = pg.evaluate("""()=>{ const b=document.querySelector('#sun3dHost').getBoundingClientRect();
        return {x:b.x,y:b.y,w:b.width,h:b.height}; }""")
    before = pg.evaluate("()=>SUN3D.camera()")
    cx, cy = box["x"] + box["w"] * 0.5, box["y"] + box["h"] * 0.42
    pg.mouse.move(cx, cy)
    pg.mouse.down()
    rr = raf(pg, 1000)
    for i in range(30):
        pg.mouse.move(cx + (i % 2) * 44 - 22, cy + (i % 4) * 7 - 10)
        pg.wait_for_timeout(16)
    pg.mouse.up()
    pg.wait_for_timeout(400)
    after = pg.evaluate("()=>SUN3D.camera()")
    summary["drag"] = {"az0": round(before["az"], 2), "az1": round(after["az"], 2),
                       "polar0": round(before["polar"], 2), "polar1": round(after["polar"], 2),
                       "raf": rr, "gain": pg.evaluate("()=>SUN3D.dragGain()")}
    note("drag " + json.dumps(summary["drag"], ensure_ascii=False))
    shot(pg, "live-drag.png")

    # ── 시점 세그먼트 5회 왕복 ──────────────────────────────────
    seg = []
    for i in range(5):
        for v in ["s", "se", "sw", "all"]:
            pg.evaluate("""(v)=>{ const r=window.sg5Sun3d.root();
                const b=r.querySelector('[data-view="'+v+'"]'); if(b) b.click(); }""", v)
            pg.wait_for_timeout(520)
            seg.append({"round": i + 1, "view": v,
                        "blank": pg.evaluate("()=>SUN3D.blank()"),
                        "calls": pg.evaluate("()=>SUN3D.gpu().calls")})
    summary["segments"] = seg
    summary["seg_blank"] = sum(1 for s in seg if s["blank"])
    note("segments blank=" + str(summary["seg_blank"]) + "/" + str(len(seg)))

    # ── 창가(1인칭) · 4베이 ─────────────────────────────────────
    pg.evaluate("""()=>{ const r=window.sg5Sun3d.root();
        const b=r.querySelector('[data-view="window"]'); if(b) b.click(); }""")
    pg.wait_for_timeout(1400)
    summary["window"] = pg.evaluate("()=>({blank:SUN3D.blank(), gpu:SUN3D.gpu(), mode:SUN3D.state.mode})")
    shot(pg, "live-window.png")
    summary["canvas_window"] = shot_canvas(pg, "live-canvas-window.png")
    pg.evaluate("""()=>{ const r=window.sg5Sun3d.root();
        const b=r.querySelector('[data-bay="-1"]'); if(b) b.click(); }""")
    pg.wait_for_timeout(1000)
    summary["bay4"] = pg.evaluate("()=>({blank:SUN3D.blank(), mode:SUN3D.state.mode})")
    shot(pg, "live-bay4.png")
    pg.evaluate("""()=>{ const r=window.sg5Sun3d.root();
        const b=r.querySelector('[data-view="all"]'); if(b) b.click(); }""")
    pg.wait_for_timeout(900)

    # ── 다크 모드 ───────────────────────────────────────────────
    pg.evaluate("()=>document.documentElement.setAttribute('data-theme','dark')")
    pg.wait_for_timeout(1600)
    summary["dark"] = pg.evaluate("()=>({blank:SUN3D.blank(), gpu:SUN3D.gpu(), theme:SUN3D.state.theme})")
    shot(pg, "live-dark.png")
    pg.evaluate("()=>document.documentElement.setAttribute('data-theme','light')")
    pg.wait_for_timeout(900)

    # ── 닫고 카드 화면 · 가로 넘침 ──────────────────────────────
    pg.evaluate("()=>window.sg5Sun3d.close()")
    pg.wait_for_timeout(1200)
    summary["card"] = pg.evaluate("()=>({blank:SUN3D.blank(), gpu:SUN3D.gpu()})")
    shot(pg, "live-card.png")

    over = {}
    for w in (320, 360, 390):
        pg.set_viewport_size({"width": w, "height": 844})
        pg.wait_for_timeout(800)
        over[w] = pg.evaluate("()=>document.documentElement.scrollWidth - document.documentElement.clientWidth")
    summary["overflow"] = over
    pg.set_viewport_size({"width": 390, "height": 844})
    pg.wait_for_timeout(700)
    shot(pg, "live-page.png")

    summary["final"] = gather(pg)
    summary["console_errors"] = errs[:15]
    summary["console_error_count"] = len(errs)
    browser.close()
    if httpd:
        httpd.shutdown()

(OUT / "summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
print(json.dumps({k: v for k, v in summary.items()
                  if k in ("boot", "still", "blank_count", "seg_blank", "drag", "window",
                           "bay4", "dark", "card", "overflow", "console_error_count")},
                 ensure_ascii=False, indent=1))
