#!/usr/bin/env python3
"""v309 라이브 검증 — 390×844 모바일 뷰포트.

① 홈 '이어서 하기' 없음(최근 기록을 심어 둔 상태에서도)
② 하단 탭바: 파란 물방울 없음 + 반투명 유리 캡슐 한 장
③ 2D 지도 구역명 배지 아래 사업단계 박스
④ 시세·뉴스 › 뉴스·속보에서 '서.금사 지구 43%' 카드 없음
+ v308 3D 일조 회귀 없음 · 콘솔 오류 0 · 가로 넘침 0
"""
import json, pathlib, sys, time
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "https://seogeumsa5-guide.vercel.app/"
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else pathlib.Path("verify-v309-live/live")
OUT.mkdir(parents=True, exist_ok=True)

with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    pg = ctx.new_page()
    errs, cerrs, fails = [], [], []
    # 최근 방문 기록을 심어 둔다 — 카드가 살아 있었다면 바로 나타났을 조건
    pg.add_init_script("""
      try{
        localStorage.setItem('sg5_brief_intro_v1','1');
        localStorage.setItem('sg5_recent_v212', JSON.stringify([
          {id:'archive',label:'자료실·PDF',ts:Date.now()},
          {id:'news',label:'오늘의 신문',ts:Date.now()-1000},
          {id:'location',label:'우리 동',ts:Date.now()-2000}
        ]));
      }catch(e){}
    """)
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.on("console", lambda m: cerrs.append(m.text[:200]) if m.type == "error" else None)
    pg.on("response", lambda r: fails.append("HTTP%d %s" % (r.status, r.url[:100])) if r.status >= 400 else None)
    pg.goto(URL, wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_timeout(11000)

    rep = {"url": URL}

    # ① 홈
    rep["home"] = pg.evaluate("""()=>{
      const r=document.getElementById('sg5V212Recent');
      return {recentInDom: !!r, recentVisible: !!(r && r.getBoundingClientRect().height>0),
              textOnHome: document.getElementById('pane-home').innerText.includes('이어서 하기'),
              ov: document.documentElement.scrollWidth-innerWidth};
    }""")
    pg.screenshot(path=str(OUT / "1-home.png"))

    # ② 탭바
    rep["tabbar"] = pg.evaluate("""()=>{
      const bar=document.querySelector('nav.rv-tabbar'), inner=bar.querySelector('.rv-tabbar-in');
      const cs=getComputedStyle(bar), ci=getComputedStyle(inner);
      const drop=document.querySelector('.sg5-liq-drop');
      return {outerBg: cs.backgroundColor, outerImg: cs.backgroundImage, outerShadow: cs.boxShadow,
              innerImg: ci.backgroundImage.slice(0,80), innerRadius: ci.borderRadius,
              innerBlur: ci.backdropFilter || ci.webkitBackdropFilter,
              dropInDom: !!drop, activeColor: (()=>{const a=bar.querySelector('.rv-tab.is-active');return a?getComputedStyle(a).color:null})(),
              tabs: [...bar.querySelectorAll('.rv-tab')].length};
    }""")
    pg.screenshot(path=str(OUT / "2-tabbar.png"))

    # ③ 지도 — 홈 › 입지 지도에서 부산정비사업현황 보기
    pg.evaluate("()=>{ const s=document.getElementById('busanRdev'); if(s) s.scrollIntoView({block:'center'}); }")
    pg.wait_for_timeout(1200)
    pg.evaluate("()=>{ const b=document.getElementById('bxMapGo'); if(b) b.click(); }")
    pg.wait_for_timeout(5000)
    for _ in range(3):
        pg.evaluate("()=>{ const z=document.querySelector('.leaflet-control-zoom-in'); if(z) z.click(); }")
        pg.wait_for_timeout(1200)
    pg.wait_for_timeout(2000)
    rep["map"] = pg.evaluate("""()=>{
      const labs=[...document.querySelectorAll('.um-zlab')].filter(e=>e.offsetParent!==null);
      const withStage=labs.filter(e=>e.querySelector('.um-zlab-st'));
      const me=labs.find(e=>e.classList.contains('is-mine'));
      return {labels: labs.length, withStage: withStage.length,
              sample: withStage.slice(0,6).map(e=>[e.querySelector('.um-zlab-t').textContent, e.querySelector('.um-zlab-st').textContent]),
              mine: me? [me.querySelector('.um-zlab-t').textContent, (me.querySelector('.um-zlab-st')||{}).textContent] : null,
              ov: document.documentElement.scrollWidth-innerWidth};
    }""")
    pg.screenshot(path=str(OUT / "3-map-stage.png"))

    # 다크 모드 지도 라벨
    pg.evaluate("()=>{ document.documentElement.setAttribute('data-theme','dark'); }")
    pg.wait_for_timeout(1500)
    pg.screenshot(path=str(OUT / "3-map-stage-dark.png"))
    rep["mapDark"] = pg.evaluate("""()=>{
      const st=document.querySelector('.um-zlab-st'); if(!st) return null;
      const cs=getComputedStyle(st); return {bg: cs.backgroundColor, color: cs.color};
    }""")
    pg.evaluate("()=>{ document.documentElement.setAttribute('data-theme','light'); }")
    pg.wait_for_timeout(800)

    # ④ 시세·뉴스 › 뉴스·속보
    pg.evaluate("()=>{ location.hash='daily'; }")
    pg.wait_for_timeout(2200)
    pg.evaluate("()=>{ const s=document.querySelector('[data-subtab=\"mkt-news\"]'); if(s) s.click(); }")
    pg.wait_for_timeout(1800)
    rep["market"] = pg.evaluate("""()=>{
      const d=document.getElementById('sg5DistrictShare');
      const chip=document.getElementById('v242RgChip');
      const pane=document.getElementById('pane-market');
      return {districtInDom: !!d, chipInDom: !!chip,
              text8800: pane.innerText.includes('8,800세대'),
              text43: pane.innerText.includes('우리가 43%'),
              ov: document.documentElement.scrollWidth-innerWidth};
    }""")
    pg.screenshot(path=str(OUT / "4-market-news.png"))

    # v308 3D 회귀
    pg.evaluate("()=>{ location.hash='sun3d'; }")
    pg.wait_for_timeout(1500)
    opened = pg.evaluate("()=>{ try{ if(window.sg5Sun3d&&window.sg5Sun3d.open){window.sg5Sun3d.open();return true;} }catch(e){return 'err';} return false; }")
    pg.wait_for_timeout(3500)
    rep["sun3d"] = pg.evaluate("""(o)=>({opened:o, canvas: !!document.querySelector('#sun3d canvas, .s3-canvas canvas'),
      ver: window.SG5_BUILD_VERSION})""", opened)
    pg.screenshot(path=str(OUT / "5-sun3d.png"))

    rep["errors"] = errs
    rep["consoleErrors"] = list(dict.fromkeys(cerrs))[:6]
    rep["httpProblems"] = list(dict.fromkeys(fails))[:8]
    print(json.dumps(rep, ensure_ascii=False, indent=1))
    b.close()
