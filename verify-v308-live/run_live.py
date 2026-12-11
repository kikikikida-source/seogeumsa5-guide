#!/usr/bin/env python3
"""v308 라이브/로컬 검증 — 3D 일조량 v308 (차량 제거 · 깜빡임 0 · 고해상도 복원)

재는 것
  1. 정지 상태 3초간 `renderer.info.render.frames` 증가 0회 (완전 정지 = 깜빡임 0)
  2. 정지 상태 2D 오버레이 다시 그리기 0회
  3. 드래그·줌·시간 슬라이더·재생 중 프레임(부드러움) + 드래그 방향 회귀(v299.1)
  4. 크게 보기 5회 · 시점 세그먼트 10회 왕복 — 빈 화면 0건
  5. 해상도: GPU 버퍼 = Math.min(DPR, 2.5) · 그림자 1536² · 2D 오버레이 = 같은 비율
  6. 콘솔 오류 0건(로컬 API 404/501 제외) · 가로 넘침 0px
  7. 스크린샷 4장 이상(live-full · live-near · live-window · live-dark …)

  사용: python3 verify-v308-live/run_live.py [URL|index.html] [OUTDIR]
        (기본 URL = 로컬 index.html)
"""
import base64, functools, http.server, json, pathlib, socketserver, sys, threading, time

from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
ARG = sys.argv[1] if len(sys.argv) > 1 else "index.html"
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else HERE
if not OUT.is_absolute():
    OUT = ROOT / OUT
SHOTS = OUT / "shots"
SHOTS.mkdir(parents=True, exist_ok=True)
LOCAL = not ARG.startswith("http")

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
    """WebGL 레이어 자체 — 헤드리스 페이지 캡처가 3D 를 흰 장으로 잡을 때의 증거."""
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


def frames(pg):
    return pg.evaluate("()=>{ try{ const g=SUN3D.gpu(); return {f:g.frames, d:SUN3D.pacing().draws, ov:SUN3D.pacing().ovDraws}; }catch(e){ return null; } }")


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
    errs = []
    pg.on("pageerror", lambda e: errs.append("pageerror:" + str(e)[:300]))
    pg.on("console", lambda m: errs.append("console:" + m.text[:300]) if m.type == "error" else None)

    pg.goto(url, wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_timeout(9000)
    summary["boot"] = pg.evaluate("()=>({host:!!document.getElementById('sun3dHost'), "
                                  "sun3d:!!window.SUN3D, three:!!window.THREE, "
                                  "ver:(window.SG5_BUILD_VERSION||null), "
                                  "title:document.title, href:location.href})")
    note("boot " + json.dumps(summary["boot"], ensure_ascii=False))

    pg.evaluate("()=>{ try{ window.sg5Sun3d.open(); }catch(e){} }")
    pg.wait_for_timeout(2600)
    try:
        pg.evaluate("""()=>{ const g=document.getElementById('sun3dGuide');
          if(g){ const b=g.querySelector('[data-s3-gskip]'); if(b) b.click(); } }""")
    except Exception:
        pass
    pg.wait_for_timeout(1400)

    summary["first"] = gather(pg)
    note("gpu " + json.dumps(summary["first"]["gpu"], ensure_ascii=False))
    note("stats " + json.dumps(summary["first"]["stats"], ensure_ascii=False))

    # ── 1·2. 정지 3초 — frames 증가 0 · 오버레이 다시 그리기 0 ─────────
    pg.evaluate("()=>SUN3D.setCam({auto:false})")
    pg.wait_for_timeout(1600)                       # 배지 페이드·보간이 끝나기를 기다린다
    n0 = pg.evaluate("()=>SUN3D.gpu().frames")
    d0 = pg.evaluate("()=>SUN3D.pacing()")
    pg.wait_for_timeout(3000)
    n1 = pg.evaluate("()=>SUN3D.gpu().frames")
    d1 = pg.evaluate("()=>SUN3D.pacing()")
    summary["idle"] = {"frames0": n0, "frames1": n1, "delta": n1 - n0,
                       "draws": d1["draws"] - d0["draws"],
                       "ovDraws": d1["ovDraws"] - d0["ovDraws"],
                       "raf": raf(pg, 1200)}
    note("idle " + json.dumps(summary["idle"], ensure_ascii=False))
    shot(pg, "live-full.png")
    summary["canvas_full"] = shot_canvas(pg, "live-canvas-full.png")

    # ── 가까이(3.6×) ────────────────────────────────────────────
    pg.evaluate("()=>SUN3D.setCam({zoom:3.6})")
    pg.wait_for_timeout(1400)
    summary["near"] = pg.evaluate("()=>({blank:SUN3D.blank(), gpu:SUN3D.gpu()})")
    shot(pg, "live-near.png")

    # ── 3. 드래그 — 방향(v299.1) · 프레임 ─────────────────────────
    pg.evaluate("()=>SUN3D.setCam({zoom:1.0, az:180, polar:34})")
    pg.wait_for_timeout(1200)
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
    pg.wait_for_timeout(600)
    after = pg.evaluate("()=>SUN3D.camera()")
    summary["drag"] = {"az0": round(before["az"], 2), "az1": round(after["az"], 2),
                       "polar0": round(before["polar"], 2), "polar1": round(after["polar"], 2),
                       "raf": rr, "gain": pg.evaluate("()=>SUN3D.dragGain()")}
    note("drag " + json.dumps(summary["drag"], ensure_ascii=False))
    shot(pg, "live-drag.png")

    # ── 시간 슬라이더(하루 해 이동) ──────────────────────────────
    pg.evaluate("()=>{ const r=window.sg5Sun3d.root(); const s=r.querySelector('input[type=range]');"
                " if(s){ s.value=String(Math.round(Number(s.max)*0.75));"
                " s.dispatchEvent(new Event('input',{bubbles:true})); } }")
    pg.wait_for_timeout(300)
    rr2 = raf(pg, 900)
    summary["timeslider"] = {"raf": rr2, "t": pg.evaluate("()=>SUN3D.state.t"),
                             "gpu": pg.evaluate("()=>SUN3D.gpu()")}
    note("timeslider " + json.dumps(summary["timeslider"], ensure_ascii=False))

    # ── 재생(해가 하루를 지나는 동안) ────────────────────────────
    pg.evaluate("()=>{ const r=window.sg5Sun3d.root(); const b=r.querySelector('.play'); if(b) b.click(); }")
    pg.wait_for_timeout(400)
    rr3 = raf(pg, 1200)
    summary["play"] = {"raf": rr3}
    pg.evaluate("()=>{ const r=window.sg5Sun3d.root(); const b=r.querySelector('.play'); if(b) b.click(); }")
    pg.wait_for_timeout(600)
    note("play " + json.dumps(summary["play"], ensure_ascii=False))

    # ── 4a. 크게 보기 5회 왕복 ──────────────────────────────────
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
        pg.wait_for_timeout(1400)
    summary["fullscreen"] = fs
    summary["blank_count"] = sum(1 for r in fs if r.get("blank"))
    summary["blank_on_screen"] = sum(1 for r in fs if r.get("blank") and r.get("onScreen"))
    note("fullscreen blank=" + str(summary["blank_count"]) + "/" + str(len(fs)))

    # ── 4b. 시점 세그먼트 10회 왕복 ─────────────────────────────
    seg = []
    for i in range(10):
        for v in ["s", "se", "sw", "all"]:
            pg.evaluate("""(v)=>{ const r=window.sg5Sun3d.root();
                const b=r.querySelector('[data-view="'+v+'"]'); if(b) b.click(); }""", v)
            pg.wait_for_timeout(420)
            seg.append({"round": i + 1, "view": v,
                        "blank": pg.evaluate("()=>SUN3D.blank()"),
                        "calls": pg.evaluate("()=>SUN3D.gpu().calls")})
    summary["segments"] = seg
    summary["seg_blank"] = sum(1 for s in seg if s["blank"])
    note("segments blank=" + str(summary["seg_blank"]) + "/" + str(len(seg)))

    # ── 창가(1인칭) · 4베이 ─────────────────────────────────────
    pg.evaluate("""()=>{ const r=window.sg5Sun3d.root();
        const b=r.querySelector('[data-view="window"]'); if(b) b.click(); }""")
    pg.wait_for_timeout(1600)
    summary["window"] = pg.evaluate("()=>({blank:SUN3D.blank(), gpu:SUN3D.gpu(), mode:SUN3D.state.mode})")
    shot(pg, "live-window.png")
    summary["canvas_window"] = shot_canvas(pg, "live-canvas-window.png")
    # 창가 정지 3초 — 여기서도 frames 0
    w0 = pg.evaluate("()=>SUN3D.gpu().frames")
    pg.wait_for_timeout(3000)
    w1 = pg.evaluate("()=>SUN3D.gpu().frames")
    summary["idle_window"] = {"frames0": w0, "frames1": w1, "delta": w1 - w0}
    note("idle_window " + json.dumps(summary["idle_window"], ensure_ascii=False))
    pg.evaluate("""()=>{ const r=window.sg5Sun3d.root();
        const b=r.querySelector('[data-bay="-1"]'); if(b) b.click(); }""")
    pg.wait_for_timeout(1100)
    summary["bay4"] = pg.evaluate("()=>({blank:SUN3D.blank(), mode:SUN3D.state.mode})")
    shot(pg, "live-bay4.png")
    pg.evaluate("""()=>{ const r=window.sg5Sun3d.root();
        const b=r.querySelector('[data-view="all"]'); if(b) b.click(); }""")
    pg.wait_for_timeout(1000)

    # ── 다크 모드 ───────────────────────────────────────────────
    pg.evaluate("()=>document.documentElement.setAttribute('data-theme','dark')")
    pg.wait_for_timeout(1800)
    summary["dark"] = pg.evaluate("()=>({blank:SUN3D.blank(), gpu:SUN3D.gpu(), theme:SUN3D.state.theme})")
    shot(pg, "live-dark.png")
    pg.evaluate("()=>document.documentElement.setAttribute('data-theme','light')")
    pg.wait_for_timeout(1000)

    # ── 컨텍스트 유지 · 닫고 카드 화면 · 가로 넘침 ──────────────
    pg.evaluate("()=>window.sg5Sun3d.close()")
    pg.wait_for_timeout(1300)
    summary["card"] = pg.evaluate("()=>({blank:SUN3D.blank(), gpu:SUN3D.gpu()})")
    shot(pg, "live-card.png")

    over = {}
    for w in (320, 360, 390):
        pg.set_viewport_size({"width": w, "height": 844})
        pg.wait_for_timeout(900)
        over[w] = pg.evaluate("()=>document.documentElement.scrollWidth - document.documentElement.clientWidth")
    summary["overflow"] = over
    pg.set_viewport_size({"width": 390, "height": 844})
    pg.wait_for_timeout(800)
    shot(pg, "live-page.png")

    summary["final"] = gather(pg)
    # 로컬 서버에는 /api 가 없어 404·501 이 정상이다 — 그 둘만 걸러 낸다
    real = [e for e in errs if not ("Failed to load resource" in e and ("404" in e or "501" in e))]
    summary["console_errors_all"] = errs[:20]
    summary["console_errors"] = real[:15]
    note("console errors(진짜) " + json.dumps(real[:8], ensure_ascii=False))

    (OUT / "summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    note("wrote " + str(OUT / "summary.json"))
    browser.close()
