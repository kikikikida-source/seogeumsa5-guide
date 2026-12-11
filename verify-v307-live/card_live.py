#!/usr/bin/env python3
"""v307 라이브 카드(전체화면 아님) — 사용자가 실제로 보는 사업 탭의 3D 일조량 카드."""
import json, pathlib
from playwright.sync_api import sync_playwright
OUT = pathlib.Path(__file__).resolve().parent / "shots"
URL = "https://seogeumsa5-guide.vercel.app/index.html"
with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width":390,"height":844}, device_scale_factor=2)
    errs=[]
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.on("console", lambda m: errs.append(m.text[:200]) if m.type=="error" else None)
    pg.goto(URL, wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_timeout(6500)
    # 사업·계산 팬을 연다(하단 탭바에 없는 팬 — 자주 쓰는 메뉴로 열리는 화면이라 팬 상태를 직접 만든다)
    pg.evaluate('''()=>{
      document.querySelectorAll('.rv-pane').forEach(e=>e.classList.remove('is-active'));
      const p=document.getElementById('pane-biz'); if(p) p.classList.add('is-active');
      const s=document.getElementById('biz-status'); if(s) s.classList.add('is-active');
      document.querySelectorAll('.rv-tab').forEach(b=>b.classList.remove('is-active'));
      window.scrollTo(0,0);
    }''')
    pg.wait_for_timeout(1400)
    pg.evaluate("()=>{const el=document.getElementById('sun3d'); if(el) el.scrollIntoView({block:'center'});}")
    pg.wait_for_timeout(2500)
    st = pg.evaluate("()=>({gpu:SUN3D.gpu(), stats:SUN3D.gpuStats(), pacing:SUN3D.pacing()})")
    p0 = st["pacing"]
    pg.wait_for_timeout(2000)
    p1 = pg.evaluate("()=>SUN3D.pacing()")
    print(json.dumps({"gpu":{k:st["gpu"].get(k) for k in ("on","calls","triangles","ms","dpr","map")},
                      "buffer":(st["stats"] or {}).get("buffer"), "vram":(st["stats"] or {}).get("vram"),
                      "still_draws_per_s": round((p1["draws"]-p0["draws"])/2.0,1),
                      "ov_draws": p1["ovDraws"]-p0["ovDraws"], "ov_skips": p1["ovSkips"]-p0["ovSkips"]},
                     ensure_ascii=False))
    print("errs", errs[:4])
    pg.screenshot(path=str(OUT/"live-card.png"), timeout=120000)
    b.close()
