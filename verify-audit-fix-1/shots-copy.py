#!/usr/bin/env python3
"""표기 정리 지점 캡처 — 시세 상단 kicker · 도보 기준 줄 · 밀도 카드 각주 · 티커 · 분양 카드."""
import os, pathlib
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
BASE = os.environ.get('BASE', 'https://seogeumsa5-guide.vercel.app/')
OUT = pathlib.Path(__file__).parent / (os.environ.get('TAG') or 'live')
OUT.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True,
        user_agent='Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36')
    pg = ctx.new_page()
    pg.goto(BASE, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    clean = "() => { ['v200BriefModal','a246Sheet'].forEach(id=>{const m=document.getElementById(id); if(m){m.remove();}}); }"
    pg.evaluate(clean)
    pg.wait_for_timeout(400)
    # 홈 도보 카드
    pg.evaluate(clean)
    pg.evaluate("() => { try { window.sg5JumpTo('walkCommute', {href:false, flash:false}); } catch(e){} }")
    pg.wait_for_timeout(900)
    pg.evaluate(clean)
    pg.screenshot(path=str(OUT/'copy-walk-basis.png'))
    # 사업 밀도 카드
    pg.evaluate("() => window.rvShowTab('biz', {scroll:false})"); pg.wait_for_timeout(2200)
    pg.evaluate(clean)
    pg.evaluate("() => { try { window.sg5JumpTo('sg5Density', {href:false, flash:false}); } catch(e){} }")
    pg.wait_for_timeout(1200)
    pg.evaluate(clean)
    pg.screenshot(path=str(OUT/'copy-density-foot.png'))
    # 시세 상단 kicker
    pg.evaluate("() => window.rvShowTab('market', {scroll:false})"); pg.wait_for_timeout(2500)
    pg.evaluate(clean)
    pg.evaluate("() => { try { window.sg5JumpTo('news', {href:false, flash:false}); } catch(e){} }")
    pg.wait_for_timeout(1000)
    pg.evaluate(clean)
    pg.screenshot(path=str(OUT/'copy-news-kicker.png'))
    # 분양 캘린더 카드(지난 일정)
    pg.evaluate(clean)
    pg.evaluate("() => { try { window.sg5JumpTo('busanPreSaleCal', {href:false, flash:false}); } catch(e){} }")
    pg.wait_for_timeout(1200)
    pg.evaluate(clean)
    pg.screenshot(path=str(OUT/'copy-presale.png'))
    print('done')
    b.close()
