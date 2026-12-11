#!/usr/bin/env python3
"""v309 로컬 확인 — ① 홈 이어서하기 없음 ② 하단 탭바 단일 반투명 ③ 지도 구역단계 ④ 지구비중 카드 없음."""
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
    # 처음 방문 안내 모달이 검증 화면을 가리지 않게 '이미 봤음'으로 두고 시작
    pg.add_init_script("try{localStorage.setItem('sg5_brief_intro_v1','1');}catch(e){}")
    errs, cons, fails = [], [], []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.on("console", lambda m: cons.append(m.type + ": " + m.text[:200]) if m.type == "error" else None)
    pg.on("requestfailed", lambda r: fails.append(r.url[:120]))
    pg.on("response", lambda r: fails.append("HTTP%d %s" % (r.status, r.url[:110])) if r.status >= 400 else None)
    pg.goto(url, wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_timeout(9000)

    def close_modals():
        for _ in range(5):
            open_now = pg.evaluate("""()=>{
              const m=document.querySelector('.sg5bf-hero');
              const ov=m?m.closest('.sg5h-modal,.rv-modal,[role=dialog]')||m.parentElement:null;
              const vis=ov?ov.getBoundingClientRect().height>0 && getComputedStyle(ov).display!=='none':false;
              return vis;
            }""")
            if not open_now:
                return
            pg.keyboard.press("Escape")
            pg.wait_for_timeout(250)
            pg.evaluate("()=>{ const x=document.querySelector('.sg5bf-x,[data-sg5v-close]'); if(x) x.click(); }")
            pg.wait_for_timeout(450)

    close_modals()
    pg.wait_for_timeout(400)

    rep = {"url": url}

    # ② 탭바
    rep["tabbar"] = pg.evaluate("""()=>{
      const bar=document.querySelector('nav.rv-tabbar');
      const inner=bar?bar.querySelector('.rv-tabbar-in'):null;
      const cs=e=>e?getComputedStyle(e):null;
      const drop=document.querySelector('.sg5-liq-drop');
      return {
        outerBg: cs(bar)&&cs(bar).backgroundColor, outerImg: cs(bar)&&cs(bar).backgroundImage,
        outerRadius: cs(bar)&&cs(bar).borderRadius, outerShadow: cs(bar)&&cs(bar).boxShadow,
        innerBg: cs(inner)&&cs(inner).backgroundColor, innerImg: cs(inner)&&cs(inner).backgroundImage,
        innerRadius: cs(inner)&&cs(inner).borderRadius, innerBorder: cs(inner)&&cs(inner).borderTopWidth,
        dropInDom: !!drop, dropDisplay: drop?getComputedStyle(drop).display:'(none)',
        activeColor: (()=>{const a=bar&&bar.querySelector('.rv-tab.is-active');return a?getComputedStyle(a).color:null})()
      };
    }""")

    # ① 홈 이어서하기
    rep["home"] = pg.evaluate("""()=>{
      const r=document.getElementById('sg5V212Recent');
      const txt=document.body.innerText.includes('이어서 하기');
      return {recentEl: !!r, recentVisible: !!(r && r.getBoundingClientRect().height>0), textOnHome: txt,
              overflowX: document.documentElement.scrollWidth-innerWidth};
    }""")
    pg.screenshot(path=str(OUT / "home-top.png"))

    # ④ 시세·뉴스 > 뉴스·속보
    pg.evaluate("()=>{ location.hash='daily'; }")
    pg.wait_for_timeout(2000)
    pg.evaluate("()=>{ const s=document.querySelector('[data-subtab=\"mkt-news\"]'); if(s) s.click(); }")
    pg.wait_for_timeout(1600)
    rep["marketPane"] = pg.evaluate("""()=>{
      const p=document.getElementById('pane-market');
      return {active: !!(p&&p.classList.contains('is-active')),
              paneTop: p?p.querySelector('h1,h2,section h2'):null};
    }""")
    rep["market"] = pg.evaluate("""()=>{
      const d=document.getElementById('sg5DistrictShare');
      const chip=document.getElementById('v242RgChip');
      const vis = d ? d.getBoundingClientRect().height>0 && getComputedStyle(d).display!=='none' : false;
      return {districtInDom: !!d, districtVisible: vis, chipInDom: !!chip,
              text8800: document.body.innerText.includes('8,800세대'),
              overflowX: document.documentElement.scrollWidth-innerWidth};
    }""")
    pg.screenshot(path=str(OUT / "market-news.png"))

    # ③ 지도 — 시세·뉴스 탭의 부산정비사업현황 → 통합 지도
    pg.evaluate("()=>{ location.hash='busanRdev'; }")
    pg.wait_for_timeout(2400)
    pg.evaluate("()=>{ const s=document.getElementById('busanRdev'); if(s) s.scrollIntoView({block:'start'}); }")
    pg.wait_for_timeout(1600)
    close_modals()
    rep["sectionMap"] = pg.evaluate("""()=>{
      const pills=[...document.querySelectorAll('.bx-pill')];
      const vis=pills.filter(e=>e.offsetParent!==null && !e.classList.contains('is-off'));
      return {pills: pills.length, visible: vis.length,
              stages: vis.map(e=>{const s=e.querySelector('.bx-st');return s?s.textContent:''}).slice(0,8),
              names: vis.map(e=>{const s=e.querySelector('span');return s?s.textContent:''}).slice(0,8)};
    }""")
    pg.screenshot(path=str(OUT / "map-section.png"))
    clicked = pg.evaluate("""()=>{ const b=document.getElementById('bxMapGo'); if(!b) return false; b.click(); return true; }""")
    pg.wait_for_timeout(4200)
    close_modals()
    pg.wait_for_timeout(600)
    rep["mapOpen"] = clicked
    # 구역 알약 라벨은 z>=13 에서 보인다 — 확대해 라벨을 확인한다
    for _ in range(4):
        pg.evaluate("()=>{ const z=document.querySelector('#rgMap .leaflet-control-zoom-in,.leaflet-control-zoom-in'); if(z) z.click(); }")
        pg.wait_for_timeout(1100)
    pg.wait_for_timeout(1500)
    pg.screenshot(path=str(OUT / "map-busan-zoom.png"))
    rep["mapLabels"] = pg.evaluate("""()=>{
      const p=[...document.querySelectorAll('.bx-pill .bx-st')].map(e=>e.textContent).slice(0,8);
      const u=[...document.querySelectorAll('.um-zlab .um-zlab-st')].map(e=>e.textContent).slice(0,8);
      const anyVisible=[...document.querySelectorAll('.um-zlab')].filter(e=>e.offsetParent!==null).length;
      const bxVis=[...document.querySelectorAll('.bx-pill')].filter(e=>e.offsetParent!==null && !e.classList.contains('is-off')).length;
      return {bxStages:p, umStages:u, umLabelsVisible:anyVisible, bxPillsVisible:bxVis, overflowX: document.documentElement.scrollWidth-innerWidth};
    }""")
    pg.screenshot(path=str(OUT / "map-busan.png"))

    # 다크 모드
    pg.evaluate("()=>{ document.documentElement.setAttribute('data-theme','dark'); }")
    pg.wait_for_timeout(900)
    pg.screenshot(path=str(OUT / "map-busan-dark.png"))

    rep["errors"] = errs
    rep["consoleErrors"] = cons[:6]
    rep["httpProblems"] = list(dict.fromkeys(fails))[:12]
    print(json.dumps(rep, ensure_ascii=False, indent=1))
    b.close()
