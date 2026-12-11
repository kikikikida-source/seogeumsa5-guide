#!/usr/bin/env python3
"""v305(Canvas 2D) vs v306(WebGL GPU) 같은 조건 비교 계측

로컬 샘플(_sun3d_v3/sample-sun3d-v3.html)을 같은 뷰포트·DPR·시점으로 열고
  · 정지 프레임 draw() 시간
  · 드래그(회전) 중 draw() 평균·최대, rAF 간격 중앙값
  · GPU 경로는 draw call·삼각형·렌더 제출 시간
을 잰다. 헤드리스 SwiftShader(소프트웨어 GL)라 기기 GPU 절대값은 아니고,
같은 조건의 두 경로를 나란히 비교하기 위한 값이다.

  LD_LIBRARY_PATH=... python3 verify-v306-live/bench.py [W] [H]
"""
import json, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
W = int(sys.argv[1]) if len(sys.argv) > 1 else 390
H = int(sys.argv[2]) if len(sys.argv) > 2 else 844
Q = "season=winter&t=660&auto=0&az=164&polar=38&zoom=1.6"


def run(pw, gpu_on):
    url = (ROOT / "_sun3d_v3" / "sample-sun3d-v3.html").as_uri() + "?" + Q + ("" if gpu_on else "&gpu=0")
    b = pw.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": W, "height": H}, device_scale_factor=2)
    pg.goto(url)
    pg.wait_for_timeout(2200)
    # 정지 프레임 30장
    pg.wait_for_timeout(600)
    still = pg.evaluate("()=>{ const p=window.SUN3D.perf(); return {avg:+p.avg.toFixed(2), max:+p.max.toFixed(2), n:p.n}; }")
    pg.evaluate("()=>window.SUN3D.perfReset()")
    # 드래그 36프레임
    cx, cy = 195, 300
    pg.mouse.move(cx, cy)
    pg.mouse.down()
    for i in range(36):
        pg.mouse.move(cx + ((i % 2) * 30 - 15), cy + ((i % 3) * 5 - 5))
        pg.wait_for_timeout(16)
    pg.mouse.up()
    pg.wait_for_timeout(250)
    drag = pg.evaluate("()=>{ const p=window.SUN3D.perf(); return {avg:+p.avg.toFixed(2), max:+p.max.toFixed(2), n:p.n}; }")
    gpu = pg.evaluate("()=>window.SUN3D.gpu?window.SUN3D.gpu():null")
    raf = pg.evaluate("""()=>new Promise(res=>{ const t=[]; let n=0;
      function f(ts){ t.push(ts); if(++n<30) requestAnimationFrame(f); else {
        const d=[]; for(let i=1;i<t.length;i++) d.push(t[i]-t[i-1]); d.sort((a,b)=>a-b);
        res(+d[Math.floor(d.length/2)].toFixed(1)); } } requestAnimationFrame(f); })""")
    b.close()
    return {"still": still, "drag": drag, "gpu": gpu, "raf_median_ms": raf}


with sync_playwright() as pw:
    out = {"viewport": [W, H], "dpr": 2, "query": Q,
           "v305_canvas2d": run(pw, False),
           "v306_webgl": run(pw, True)}
    print(json.dumps(out, ensure_ascii=False, indent=2))
    (pathlib.Path(__file__).resolve().parent / "bench.json").write_text(
        json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
