#!/usr/bin/env python3
"""v312 — 전체화면 지도 위에 뜨는 요소 조사 (✕ 버튼 정체 · 필터 패널 위치 · 토스트)"""
import functools, http.server, json, os, pathlib, socketserver, threading
from playwright.sync_api import sync_playwright

LIB = os.environ.get("LD_LIBRARY_PATH", "")
os.environ["LD_LIBRARY_PATH"] = "/workspace/libs/root/usr/lib/x86_64-linux-gnu" + ((":" + LIB) if LIB else "")
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    h = functools.partial(Quiet, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(("127.0.0.1", 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, "http://127.0.0.1:%d/index.html" % srv.server_address[1]


srv, url = serve()
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True,
                        has_touch=True, locale="ko-KR")
    pg = ctx.new_page()
    pg.goto(url, wait_until="load")
    pg.wait_for_timeout(4000)
    pg.click('.rv-tab[data-nav-action="map"]')
    pg.wait_for_timeout(3500)
    print(json.dumps(pg.evaluate("""() => {
      function info(el){ if(!el) return null; const r=el.getBoundingClientRect(); const cs=getComputedStyle(el);
        return {tag:el.tagName, id:el.id, cls:(el.className||'').toString().slice(0,80), x:Math.round(r.x), y:Math.round(r.y), w:Math.round(r.width), h:Math.round(r.height), z:cs.zIndex, pos:cs.position, op:cs.opacity, txt:(el.textContent||'').trim().slice(0,40)}; }
      const out = {};
      out.topRight = [info(document.elementFromPoint(360,40)), info(document.elementFromPoint(360,56))];
      out.panel = info(document.getElementById('umPanel'));
      out.panelHTML = (document.getElementById('umPanel')||{}).outerHTML ? document.getElementById('umPanel').outerHTML.slice(0,200) : null;
      out.bar = info(document.querySelector('.um-bar'));
      out.toast = info(document.getElementById('jbToast'));
      out.barKids = [...document.querySelectorAll('.um-bar > *')].map(info);
      out.fsButton = info(document.getElementById('jbFs'));
      out.tabbar = info(document.querySelector('.rv-tabbar'));
      out.rail = info(document.querySelector('.um-rail'));
      out.chip = info(document.getElementById('umCountChip'));
      return out;
    }"""), ensure_ascii=False, indent=1))
    # 닫은 뒤 지도 카드 상태 (staged)
    pg.evaluate("() => { if(window.SG5_MAPFS) window.SG5_MAPFS.exit(); }")
    pg.wait_for_timeout(1200)
    print(json.dumps(pg.evaluate("""() => {
      const c=document.querySelector('.um-card'); const r=c.getBoundingClientRect(); const cs=getComputedStyle(c);
      const m=window.SG5_RG&&window.SG5_RG.map;
      return {staged:{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),op:cs.opacity,pos:cs.position,z:cs.zIndex},
              mapSize: m?m.getSize():null, entry: !!document.getElementById('sg5MapEntryCard'),
              pageOverflow: document.documentElement.scrollWidth-document.documentElement.clientWidth};
    }"""), ensure_ascii=False, indent=1))
    b.close()
srv.shutdown()
