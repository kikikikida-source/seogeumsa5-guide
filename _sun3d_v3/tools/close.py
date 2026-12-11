import sys, pathlib, json
from playwright.sync_api import sync_playwright
out = sys.argv[1]
cam = sys.argv[2]
css = sys.argv[3] if len(sys.argv) > 3 else ""
query = sys.argv[4] if len(sys.argv) > 4 else "season=spring&t=690"
ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
url = (ROOT / '_sun3d_v3' / 'sample-sun3d-v3.html').as_uri() + "?" + query
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 1000, "height": 800}, device_scale_factor=2)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(url)
    pg.wait_for_timeout(900)
    if css:
        pg.add_style_tag(content=css)
    pg.wait_for_timeout(500)
    pg.evaluate("() => { window.SUN3D.setCam(%s); }" % cam)
    pg.wait_for_timeout(700)
    pg.screenshot(path=out)
    print(json.dumps({"errors": errs[:4]}))
    b.close()
