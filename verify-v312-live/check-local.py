#!/usr/bin/env python3
"""v312 로컬 검증 — 390×844.
① 불필요 카드 3종(내 도구·오늘 3줄·주간 3줄 배너) 없음
② 하단 `지도` 탭 → 처음부터 전체화면 통합 지도 (.um-card.is-fs) + 구역/실거래/역/학군 함께
③ 구역 클릭 → 재개발닷컴 스타일 상세 시트(진행현황·사업정보·구역현황·학군·실거래·인근 비교)
④ 콘솔 오류 0 · 가로 넘침 0
"""
import functools, http.server, json, os, pathlib, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

LIB = os.environ.get("LD_LIBRARY_PATH", "")
os.environ["LD_LIBRARY_PATH"] = "/workspace/libs/root/usr/lib/x86_64-linux-gnu" + ((":" + LIB) if LIB else "")

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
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


def main():
    srv, url = serve()
    errs, pages = [], []
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--no-sandbox"])
        ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                            is_mobile=True, has_touch=True, locale="ko-KR",
                            user_agent="Mozilla/5.0 (Linux; Android 14; SM-S928N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Mobile Safari/537.36")
        pg = ctx.new_page()
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        pg.on("pageerror", lambda e: pages.append(str(e)))
        pg.goto(url, wait_until="load")
        pg.wait_for_timeout(4500)
        rep["build"] = pg.evaluate("() => window.SG5_BUILD_VERSION")

        # ── ① 카드 3종
        rep["cards"] = pg.evaluate("""() => ({
          tools: !!document.getElementById('v255Tools'),
          toolsTxt: (document.body.innerText.match(/내 도구/g)||[]).length,
          today3: (document.body.innerText.match(/오늘 3줄/g)||[]).length,
          weekly: !!document.getElementById('sg5WeeklyCardBtn'),
          weeklyTxt: (document.body.innerText.match(/주간 3줄 요약 카톡 카드/g)||[]).length,
          stackCards: document.querySelectorAll('#v234Track .v234-scard').length,
          stackDots: document.querySelectorAll('#v234Dots .v234-dot').length,
          stackAria: [...document.querySelectorAll('#v234Track .v234-scard')].map(e=>e.getAttribute('aria-label'))
        })""")
        pg.screenshot(path=str(OUT / "1-home.png"))

        # ── ② 지도 탭 → 전체화면
        pg.click('.rv-tab[data-nav-action="map"]')
        pg.wait_for_timeout(2600)
        rep["fs"] = pg.evaluate("""() => {
          const c=document.querySelector('.um-card');
          const r=c?c.getBoundingClientRect():null;
          const m=window.SG5_RG&&window.SG5_RG.map;
          return {
            isFs: !!(c&&c.classList.contains('is-fs')),
            parent: c?c.parentElement.tagName:null,
            box: r?{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}:null,
            zoom: m?m.getZoom():null,
            labels: document.querySelectorAll('#rgMap .um-zlab').length,
            polys: document.querySelectorAll('#rgMap path.leaflet-interactive').length,
            pins: document.querySelectorAll('#rgMap .um-zpin').length,
            siteMarker: !!(window.SG5_RG&&window.SG5_RG.siteMarker&&m&&m.hasLayer(window.SG5_RG.siteMarker)),
            layers: window.SG5_RG?Object.keys(window.SG5_RG.layers).filter(k=>m&&m.hasLayer(window.SG5_RG.layers[k])):[],
            entryCard: !!document.getElementById('sg5MapEntryCard'),
            bar: (document.getElementById('umBarNote')||{}).textContent,
            tabsGone: !document.getElementById('umTabSite')&&!document.getElementById('umTabBusan'),
            panelHidden: (document.getElementById('umPanel')||{}).hidden,
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
          };
        }""")
        pg.screenshot(path=str(OUT / "2-fs-map.png"))

        # 구역 라벨 클릭 (서금사5)
        clicked = pg.evaluate("""() => {
          const lab=[...document.querySelectorAll('#rgMap .um-zlab')].find(e=>/서금사5/.test(e.textContent));
          if(!lab) return null; lab.scrollIntoView(); return lab.textContent;
        }""")
        rep["labelClick"] = clicked
        if clicked:
            pg.evaluate("""() => { const lab=[...document.querySelectorAll('#rgMap .um-zlab')].find(e=>/서금사5/.test(e.textContent)); lab.dispatchEvent(new MouseEvent('click',{bubbles:true})); }""")
            pg.wait_for_timeout(1200)
            rep["sheet"] = pg.evaluate("""() => {
              const s=document.getElementById('jbSheet');
              const body=document.getElementById('jbBody');
              return { open: !!(s&&!s.hidden), title:(document.getElementById('jbTitle')||{}).textContent,
                       sections:[...document.querySelectorAll('#jbBody .jb-sec h3')].map(e=>e.textContent),
                       kpis:[...document.querySelectorAll('#jbBody .jb-kpi')].map(e=>e.textContent.trim()),
                       tables:document.querySelectorAll('#jbBody .jb-rvt').length,
                       len:(body?body.innerText.length:0),
                       snippet: body?body.innerText.slice(0,600):'' };
            }""")
            pg.screenshot(path=str(OUT / "3-sheet-own.png"))
            pg.evaluate("() => { const c=document.getElementById('jbClose'); if(c) c.click(); }")
            pg.wait_for_timeout(500)

        # 다른 구역(사직4) 상세 — 지도 밖에서 직접 호출
        rep["other"] = pg.evaluate("""() => {
          const z=(window.SG5_BUSAN_ZONES||[]).find(q=>q.n==='사직4');
          if(!z) return 'no-zone';
          window.SG5_OPEN_ZONE(z,[z.la,z.ln]);
          const s=document.getElementById('jbSheet');
          return { title:(document.getElementById('jbTitle')||{}).textContent,
                   sections:[...document.querySelectorAll('#jbBody .jb-sec h3')].map(e=>e.textContent),
                   rows:document.querySelectorAll('#jbBody .jb-row').length,
                   tables:document.querySelectorAll('#jbBody .jb-rvt').length,
                   txt:(document.getElementById('jbBody')||{}).innerText.slice(0,900) };
        }""")
        pg.wait_for_timeout(600)
        pg.screenshot(path=str(OUT / "4-sheet-sajik4.png"))
        pg.evaluate("() => { const c=document.getElementById('jbClose'); if(c) c.click(); }")
        pg.wait_for_timeout(400)

        # 전체 보기(385곳) 상태 — 줌아웃 시 버블
        pg.evaluate("() => { const a=window.sg5Unified; if(a&&a.map) a.map.setView([35.18,129.08],11,{animate:false}); }")
        pg.wait_for_timeout(1500)
        rep["zoomout"] = pg.evaluate("""() => ({ labels: document.querySelectorAll('#rgMap .um-zlab').length,
            count: (document.getElementById('umCount')||{}).textContent })""")
        pg.screenshot(path=str(OUT / "5-fs-zoomout.png"))

        # 닫기 → 홈 복귀
        pg.evaluate("() => { if(window.SG5_MAPFS) window.SG5_MAPFS.exit(); }")
        pg.wait_for_timeout(900)
        rep["closed"] = pg.evaluate("""() => ({ isFs: !!document.querySelector('.um-card.is-fs'),
            homeVisible: (()=>{const p=document.querySelector('#pane-home');return p?getComputedStyle(p).opacity:null})(),
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth })""")
        pg.screenshot(path=str(OUT / "6-home-return.png"))

        # 진입 카드 클릭 → 다시 전체화면
        pg.evaluate("() => document.getElementById('location').scrollIntoView()")
        pg.wait_for_timeout(900)
        pg.screenshot(path=str(OUT / "7-entry-card.png"))
        pg.evaluate("() => document.getElementById('sg5MapEntryCard').click()")
        pg.wait_for_timeout(1800)
        rep["reopen"] = pg.evaluate("() => ({ isFs: !!document.querySelector('.um-card.is-fs'), zoom: window.SG5_RG&&window.SG5_RG.map?window.SG5_RG.map.getZoom():null })")
        pg.screenshot(path=str(OUT / "8-reopen.png"))

        # 다른 탭을 누르면 지도가 닫히고 그 화면으로
        pg.evaluate("() => document.getElementById('location').scrollIntoView()")
        pg.wait_for_timeout(600)
        pg.evaluate("() => document.getElementById('sg5MapEntryCard').click()")
        pg.wait_for_timeout(1500)
        before = pg.evaluate("() => !!document.querySelector('.um-card.is-fs')")
        pg.click('.rv-tab[data-tab="lounge"]')
        pg.wait_for_timeout(1200)
        rep["tabexit"] = {"before": before,
                          "afterFs": pg.evaluate("() => !!document.querySelector('.um-card.is-fs')"),
                          "pane": pg.evaluate("() => (document.querySelector('.rv-pane.is-active')||{}).id")}
        pg.screenshot(path=str(OUT / "11-tab-exit.png"))

        # 다크 테마
        pg.evaluate("() => { document.documentElement.setAttribute('data-theme','dark'); }")
        pg.wait_for_timeout(700)
        pg.click('.rv-tab[data-nav-action="map"]')
        pg.wait_for_timeout(2200)
        pg.screenshot(path=str(OUT / "12-dark-map.png"))
        rep["dark"] = pg.evaluate("""() => {
          const z=(window.SG5_BUSAN_ZONES||[]).find(q=>q.n==='사직4');
          window.SG5_OPEN_ZONE(z,[z.la,z.ln]);
          return { open:!document.getElementById('jbSheet').hidden,
                   sections:[...document.querySelectorAll('#jbBody .jb-sec h3')].map(e=>e.textContent) };
        }""")
        pg.wait_for_timeout(900)
        pg.screenshot(path=str(OUT / "13-dark-sheet.png"))
        pg.evaluate("() => { const c=document.getElementById('jbClose'); if(c) c.click(); if(window.SG5_MAPFS) window.SG5_MAPFS.exit(); document.documentElement.removeAttribute('data-theme'); }")
        pg.wait_for_timeout(600)

        rep["errors"] = errs[:20]
        rep["pageerrors"] = pages[:10]
        b.close()
    srv.shutdown()
    print(json.dumps(rep, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
