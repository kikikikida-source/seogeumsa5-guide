#!/usr/bin/env python3
"""로컬 샘플 스크린샷 — playwright chromium (LD_LIBRARY_PATH 필요)

사용: python3 _sun3d_v3/shot.py out.png "season=winter&t=630&az=164&polar=34&zoom=1.4" [width] [height]
"""
import sys, pathlib, json
from playwright.sync_api import sync_playwright

out = sys.argv[1]
query = sys.argv[2] if len(sys.argv) > 2 else ""
W = int(sys.argv[3]) if len(sys.argv) > 3 else 420
H = int(sys.argv[4]) if len(sys.argv) > 4 else 760
ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
url = (ROOT / '_sun3d_v3' / 'sample-sun3d-v3.html').as_uri() + ('?' + query if query else '')

with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--force-device-scale-factor=2"])
    pg = b.new_page(viewport={"width": W, "height": H}, device_scale_factor=2)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append("console:" + m.type + ":" + m.text) if m.type == "error" else None)
    pg.goto(url)
    pg.wait_for_timeout(600)
    if len(sys.argv) > 5 and sys.argv[5]:
        pg.add_style_tag(content=sys.argv[5])
        pg.wait_for_timeout(900)
    pg.wait_for_timeout(500)
    pg.screenshot(path=str(out))
    info = pg.evaluate("""() => {
      const c = document.querySelector('#cv');
      return {perf: (window.PERF? {n:PERF.n, avg:+(PERF.sum/Math.max(1,PERF.n)).toFixed(2), max:+PERF.max.toFixed(2), last:+PERF.last.toFixed(2)}:null)};
    }""")
    print(json.dumps({"errors": errs[:8], "info": info}, ensure_ascii=False))
    b.close()
