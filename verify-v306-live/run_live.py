#!/usr/bin/env python3
"""v306 라이브 검증 — WebGL(Three.js) GPU 3D 엔진

실행:
  LD_LIBRARY_PATH=/workspace/.browsers/usr/lib/x86_64-linux-gnu:/workspace/.browsers/lib/x86_64-linux-gnu \
  python3 verify-v306-live/run_live.py [URL]

하는 일
  1) 라이브 페이지에서 3D 일조량 카드를 GPU 경로로 띄운다(SUN3D.gpu().on 확인)
  2) 크게 보기 왕복 3회 · 계절/시점 세그먼트 왕복 3회 — 빈 화면 0건·콘솔 오류 0건
  3) 드래그 회전 방향(v299.1: az=az0+dx·GAIN_AZ, polar=polar0+dy·GAIN_POL) 확인
  4) 스크린샷 5장 이상 저장(live-full / live-close-fountain / live-road-traffic / live-window / live-dark)
  5) 320/360/390 가로 넘침 측정, draw call·삼각형·프레임 시간 기록 → summary.json
"""
import json, pathlib, sys, time

from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "https://seogeumsa5-guide.vercel.app/index.html"
OUT = pathlib.Path(__file__).resolve().parent
SHOTS = OUT / "shots"
SHOTS.mkdir(parents=True, exist_ok=True)

summary = {"url": URL, "runs": [], "errors": [], "shots": []}


def note(msg):
    print(msg, flush=True)


def dismiss_guide(pg):
    try:
        pg.evaluate("""()=>{ const g=document.getElementById('sun3dGuide');
          if(!g) return; const b=g.querySelector('[data-s3-gskip]'); if(b) b.click(); }""")
    except Exception:
        pass


def gpu(pg):
    return pg.evaluate("()=>{const S=window.SUN3D; return S&&S.gpu?S.gpu():null;}")


def blank(pg):
    return pg.evaluate("()=>{try{return window.SUN3D.blank();}catch(e){return null;}}")


def shot_canvas(pg, name):
    """WebGL 레이어만 저장 — 헤드리스에서 페이지 캡처가 흰 장을 잡는 경우의 증거용"""
    import base64
    d = pg.evaluate("""()=>{ try{ window.SUN3D.repaint(); }catch(e){}
        const c=document.getElementById('sun3dHost').shadowRoot.getElementById('gcv');
        return {url:c.toDataURL('image/png'), w:c.width, h:c.height}; }""")
    data = base64.b64decode(d["url"].split(",")[1])
    p = SHOTS / name
    p.write_bytes(data)
    summary["shots"].append(str(p.relative_to(OUT)))
    note("shot(canvas) " + name + " " + str([d["w"], d["h"]]))


def shot(pg, name, clip=None):
    try:
        pg.evaluate("()=>{ try{ window.SUN3D.repaint(); }catch(e){} }")
    except Exception:
        pass
    pg.wait_for_timeout(700)
    p = SHOTS / name
    kw = {"path": str(p), "timeout": 120000, "animations": "disabled"}
    if clip:
        kw["clip"] = clip
    pg.screenshot(**kw)
    summary["shots"].append(str(p.relative_to(OUT)))
    note("shot " + name)


with sync_playwright() as pw:
    browser = pw.chromium.launch(args=["--no-sandbox"])
    page = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    errs = []
    page.on("pageerror", lambda e: errs.append("pageerror:" + str(e)))
    page.on("console", lambda m: errs.append("console:" + m.text) if m.type == "error" else None)

    page.goto(URL, wait_until="domcontentloaded", timeout=90000)
    page.wait_for_timeout(6000)
    page.evaluate("()=>{ try{ window.sg5Sun3d.open(); }catch(e){} }")
    page.wait_for_timeout(2200)
    dismiss_guide(page)
    page.wait_for_timeout(900)

    g0 = gpu(page)
    note("gpu " + json.dumps(g0, ensure_ascii=False))
    summary["gpu_initial"] = g0

    # ── 1) 기본(전체) 뷰
    shot(page, "live-full.png")

    # ── 2) 드래그 회전 방향 + 프레임
    c0 = page.evaluate("()=>SUN3D.camera()")
    page.mouse.move(195, 470)
    page.mouse.down()
    for i in range(18):
        page.mouse.move(195 + 8 + i * 4, 470 - i * 1.5)
        page.wait_for_timeout(12)
    page.mouse.up()
    page.wait_for_timeout(500)
    c1 = page.evaluate("()=>SUN3D.camera()")
    gain = page.evaluate("()=>SUN3D.dragGain()")
    summary["drag"] = {"az0": round(c0["az"], 2), "az1": round(c1["az"], 2),
                       "polar0": round(c0["polar"], 2), "polar1": round(c1["polar"], 2),
                       "gain": gain}
    note("drag " + json.dumps(summary["drag"], ensure_ascii=False))

    fps = page.evaluate("""()=>new Promise(res=>{
      const t=[]; let n=0;
      function f(ts){ t.push(ts); if(++n<60) requestAnimationFrame(f); else {
        const d=[]; for(let i=1;i<t.length;i++) d.push(t[i]-t[i-1]);
        d.sort((a,b)=>a-b);
        res({median:+d[Math.floor(d.length/2)].toFixed(1), p95:+d[Math.floor(d.length*0.95)].toFixed(1),
             max:+d[d.length-1].toFixed(1)}); } }
      requestAnimationFrame(f); })""")
    summary["frame_ms"] = fps
    note("frame " + json.dumps(fps))

    # ── 3) 분수(광장) 가까이 · 도로·차량
    page.evaluate("""()=>{ SUN3D.setCam({az:210, polar:44, zoom:2.6, tx:391, tz:266}); }""")
    page.wait_for_timeout(1400)
    shot(page, "live-close-fountain.png")
    page.evaluate("""()=>{ SUN3D.setCam({az:150, polar:24, zoom:2.1, tx:-60, tz:-40}); }""")
    page.wait_for_timeout(1400)
    shot(page, "live-road-traffic.png")

    # ── 4) 창가(1인칭) — 105동 15층 거실
    page.evaluate("""()=>{ SUN3D.setBuilding(4); SUN3D.setFloor(15); SUN3D.setBay(1); SUN3D.setMode('window'); }""")
    page.wait_for_timeout(2200)
    page.evaluate("()=>{ try{ SUN3D.repaint(); }catch(e){} }")
    page.wait_for_timeout(900)
    shot_canvas(page, "live-window.png")
    page.evaluate("()=>SUN3D.setMode('plan')")
    page.wait_for_timeout(900)

    # ── 5) 다크
    page.evaluate("""()=>{ document.documentElement.setAttribute('data-theme','dark');
      try{ SUN3D.setTheme('dark'); }catch(e){} }""")
    page.wait_for_timeout(1600)
    shot(page, "live-dark.png")
    page.evaluate("""()=>{ document.documentElement.setAttribute('data-theme','light');
      try{ SUN3D.setTheme('light'); }catch(e){} }""")
    page.wait_for_timeout(1000)

    # ── 6) 크게 보기 왕복 3회 · 세그먼트 3회
    blanks = []
    for r in range(3):
        page.evaluate("()=>window.sg5Sun3d.close()")
        page.wait_for_timeout(700)
        page.evaluate("()=>window.sg5Sun3d.open()")
        page.wait_for_timeout(1600)
        dismiss_guide(page)
        page.wait_for_timeout(600)
        blanks.append({"round": r + 1, "blank": blank(page), "calls": (gpu(page) or {}).get("calls")})
        # 세그먼트(시점 프리셋) 왕복
        for v in ["s", "se", "all"]:
            page.evaluate("(v)=>SUN3D.setView(v)", v)
            page.wait_for_timeout(420)
        blanks[-1]["after_views"] = blank(page)
    summary["open_close"] = blanks
    note("open/close " + json.dumps(blanks, ensure_ascii=False))

    # ── 7) 가로 넘침(320/360/390)
    overflow = []
    for w in (320, 360, 390):
        page.set_viewport_size({"width": w, "height": 780})
        page.wait_for_timeout(900)
        o = page.evaluate("""()=>{ const d=document.documentElement;
          return {w:innerWidth, sw:d.scrollWidth, cw:d.clientWidth,
                  over:Math.max(0, d.scrollWidth-d.clientWidth)}; }""")
        overflow.append(o)
    summary["overflow"] = overflow
    note("overflow " + json.dumps(overflow, ensure_ascii=False))
    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_timeout(700)

    summary["errors"] = errs[:20]
    summary["gpu_final"] = gpu(page)
    summary["fps_stats"] = page.evaluate("()=>{ const p=window.SUN3D.perf(); return {n:p.n, avg:+p.avg.toFixed(2), max:+p.max.toFixed(1)}; }")

    (OUT / "summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    note(json.dumps({k: summary[k] for k in ("gpu_initial", "errors", "overflow", "open_close")},
                    ensure_ascii=False)[:2000])
    browser.close()
