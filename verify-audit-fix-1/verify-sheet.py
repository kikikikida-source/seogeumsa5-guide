#!/usr/bin/env python3
"""같은 탭 안에서 시트를 닫으면 원래 위치가 유지되는지 — 여러 닫기 경로."""
import os, json, pathlib
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
BASE = os.environ.get('BASE', 'https://seogeumsa5-guide.vercel.app/')
TAG = os.environ.get('TAG') or 'live'
OUT = pathlib.Path(__file__).parent / TAG
OUT.mkdir(parents=True, exist_ok=True)
res = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True,
        user_agent='Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36')
    pg = ctx.new_page()
    pg.goto(BASE, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("() => { ['v200BriefModal','a246Sheet'].forEach(id=>{const m=document.getElementById(id); if(m){m.style.display='none';}}); }")
    pg.click('.rv-tabbar .rv-tab:has-text("사업")'); pg.wait_for_timeout(1800)

    def run(label, close_fn, wait_before=1800):
        pg.evaluate("() => window.scrollTo(0, 3000)"); pg.wait_for_timeout(600)
        y0 = pg.evaluate('window.scrollY')
        try:
            pg.click('button:has-text("목차")', timeout=6000)
        except Exception as e:
            res[label] = {'err': 'open ' + str(e)[:80]}; return
        pg.wait_for_timeout(wait_before)
        y_open = pg.evaluate('window.scrollY')
        n_open = pg.evaluate("() => [...document.querySelectorAll('.rv-sheet.is-open,[aria-modal=true]')].filter(e=>e.getBoundingClientRect().height>200).map(e=>e.id+':'+(e.className+'').slice(0,40))")
        close_fn()
        pg.wait_for_timeout(1500)
        y1 = pg.evaluate('window.scrollY')
        n1 = pg.evaluate("() => [...document.querySelectorAll('.rv-sheet.is-open,[aria-modal=true]')].filter(e=>e.getBoundingClientRect().height>200).map(e=>e.id+':'+(e.className+'').slice(0,40))")
        res[label] = {'before': y0, 'open': y_open, 'after': y1, 'overlaysOpen': n_open, 'overlaysAfter': n1}
        pg.screenshot(path=str(OUT/('sheet-%s.png' % label)))
        # 다음 회차를 위해 시트가 남아 있으면 닫기
        if n1:
            pg.keyboard.press('Escape'); pg.wait_for_timeout(800)

    run('esc', lambda: pg.keyboard.press('Escape'))
    run('x-button', lambda: pg.evaluate("""() => { const s=[...document.querySelectorAll('.rv-sheet.is-open,[aria-modal=true]')].filter(e=>e.getBoundingClientRect().height>200)[0]; if(!s) return; const x=s.querySelector('.rv-sheet-x,.x,[aria-label=\"닫기\"]'); if(x) x.click(); }"""))
    print(json.dumps(res, ensure_ascii=False, indent=1))
    b.close()
