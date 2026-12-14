#!/usr/bin/env python3
"""v374 라이브 심화 검증 — 기사 지면 경량화 · 각주 · 칩 전환 · D-17 · 1차 회귀 (390×844)."""
import os, json, pathlib
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from playwright.sync_api import sync_playwright
URL = os.environ.get('VURL', 'https://seogeumsa5-guide.vercel.app/?v=374d')
OUT = pathlib.Path(__file__).parent / 'v374-live'
OUT.mkdir(exist_ok=True)
UA = 'Mozilla/5.0 (Linux; Android 14; SAMSUNG SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
HIDE = '#v200BriefModal{display:none!important;pointer-events:none!important;visibility:hidden!important}'
res = {}
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append('pageerror:' + str(e)[:160]))
    pg.on('console', lambda m: errs.append('console:' + m.type + ':' + m.text[:160]) if m.type == 'error' else None)
    pg.goto(URL, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9500)
    pg.add_style_tag(content=HIDE)
    pg.evaluate("() => { const m=document.getElementById('v200BriefModal'); if(m) m.remove(); }")
    pg.wait_for_timeout(300)
    res['version'] = pg.evaluate("() => window.SG5_BUILD_VERSION")

    # ── 시세 · 기사 지면 ──
    pg.locator('.rv-tabbar .rv-tab[data-tab="market"]').first.click()
    pg.wait_for_timeout(2600)
    res['news'] = pg.evaluate("""() => ({
      listen: document.querySelectorAll('[data-news-listen]').length,
      list: document.querySelectorAll('.np-listen').length,
      slidesFilled: [...document.querySelectorAll('#newsFlipStage .nm-slide')].filter(s=>s.children.length).length,
      slides: document.querySelectorAll('#newsFlipStage .nm-slide').length,
      dom: document.getElementsByTagName('*').length,
      fadex: document.querySelectorAll('.sg5-fadex').length })""")
    pg.evaluate("() => window.openNewsModal && window.openNewsModal(0)")
    pg.wait_for_timeout(1600)
    res['news_open'] = pg.evaluate("""() => ({
      now: (document.getElementById('newsFlipNow')||{}).textContent,
      total: (document.getElementById('newsFlipTotal')||{}).textContent,
      title: (document.querySelector('#newsFlipStage .nm-slide[aria-hidden="false"] .nm-title')||{}).textContent,
      speak: document.querySelectorAll('.nm-tool-speak').length,
      listen: document.querySelectorAll('[data-news-listen]').length })""")
    pg.screenshot(path=str(OUT / 'news-open.png'))
    pg.locator('#newsNextBtn').click(); pg.wait_for_timeout(900)
    pg.locator('#newsNextBtn').click(); pg.wait_for_timeout(900)
    res['news_turned'] = pg.evaluate("""() => ({
      now: (document.getElementById('newsFlipNow')||{}).textContent,
      title: (document.querySelector('#newsFlipStage .nm-slide[aria-hidden="false"] .nm-title')||{}).textContent,
      filled: [...document.querySelectorAll('#newsFlipStage .nm-slide')].map((s,i)=>s.children.length?i:null).filter(x=>x!==null),
      speak: document.querySelectorAll('.nm-tool-speak').length })""")
    pg.screenshot(path=str(OUT / 'news-next.png'))
    res['article_x'] = pg.evaluate("""() => {
      const c=document.querySelector('.news-modal-close'), t=document.querySelector('#newsFlipStage .nm-slide[aria-hidden="false"] .nm-title');
      if(!c||!t) return null;
      const a=c.getBoundingClientRect(), b=t.getBoundingClientRect();
      return {close:[Math.round(a.x),Math.round(a.y),Math.round(a.width),Math.round(a.height)],
              overlap: !(a.x+a.width<b.x||a.x>b.x+b.width||a.y+a.height<b.y||a.y>b.y+b.height)};
    }""")
    pg.evaluate("() => window.closeNewsModal && window.closeNewsModal(true)")
    pg.wait_for_timeout(800)

    # ── 사업 · 각주 · D-17 · 칩 ──
    pg.locator('.rv-tabbar .rv-tab[data-tab="biz"]').first.click()
    pg.wait_for_timeout(2500)
    res['dday'] = pg.evaluate("""() => {
      const out=[];
      const w=document.createTreeWalker(document.getElementById('scheduleCal')||document.body, NodeFilter.SHOW_TEXT);
      let n;
      while((n=w.nextNode())){ const t=(n.textContent||'').trim(); if(/^D[-−]\\s?17$/.test(t)) out.push((n.parentElement.className||'')+'/'+(n.parentElement.parentElement.className||'')); }
      return out;
    }""")
    res['foot'] = pg.evaluate("""() => {
      const ds=[...document.querySelectorAll('details.sg5src')];
      return {n: ds.length, labels:[...new Set(ds.map(d=>d.querySelector('summary').textContent.replace('▾','').trim()))],
              secs:[...new Set(ds.map(d=>(d.closest('section')||{}).id))].slice(0,14)};
    }""")
    pg.screenshot(path=str(OUT / 'biz-status.png'))
    pg.locator('.rv-subtab:has-text("내 돈 계산")').first.click()
    pg.wait_for_timeout(2500)
    res['calc'] = pg.evaluate("""() => {
      const pane=document.getElementById('sg5calc-pay');
      const bar=pane.querySelector('.sg5c2-pick');
      return {docH:Math.round(document.documentElement.scrollHeight), paneH:Math.round(pane.getBoundingClientRect().height),
              chips: bar.querySelectorAll('button').length, fade: bar.classList.contains('sg5-fadex'),
              vis: [...pane.querySelectorAll(':scope > section, :scope > div')].filter(s=>getComputedStyle(s).display!=='none'&&s.getBoundingClientRect().height>0).map(s=>s.id||String(s.className).split(' ')[0])};
    }""")
    pg.screenshot(path=str(OUT / 'calc-chips.png'))
    # 칩으로 다른 계산기 열기(4번째 = 상가·근생)
    pg.evaluate("""() => { const bar=document.querySelector('#sg5calc-pay .sg5c2-pick'); const b=bar&&bar.querySelectorAll('button')[3]; if(b) b.click(); }""")
    pg.wait_for_timeout(1400)
    res['calc_pick'] = pg.evaluate("""() => {
      const pane=document.getElementById('sg5calc-pay');
      const vis=[...pane.querySelectorAll(':scope > section, :scope > div')].filter(s=>getComputedStyle(s).display!=='none'&&s.getBoundingClientRect().height>0);
      const el=vis[vis.length-1];
      return {vis: vis.map(s=>s.id||String(s.className).split(' ')[0]), svgs: el?el.querySelectorAll('svg').length:0,
              w: el?Math.round(el.getBoundingClientRect().width):0, h: el?Math.round(el.getBoundingClientRect().height):0,
              docH: Math.round(document.documentElement.scrollHeight)};
    }""")
    pg.screenshot(path=str(OUT / 'calc-picked.png'))
    # 4탭 전환 높이
    res['calc_tabs'] = pg.evaluate("""() => {
      const out=[];
      [...document.querySelectorAll('#sg5calc-tabs button, .sg5calc-tabs button')].forEach(b=>{
        b.click();
        const pane=[...document.querySelectorAll('.sg5calc-pane')].find(p=>getComputedStyle(p).display!=='none');
        out.push({tab:b.textContent.trim(), pane:pane&&pane.id, docH:Math.round(document.documentElement.scrollHeight), h:pane?Math.round(pane.getBoundingClientRect().height):0});
      });
      return out;
    }""")
    # ── 1차 회귀 ──
    res['regress'] = pg.evaluate("""() => {
      const tab=(t)=>{ const b=document.querySelector(`.rv-tabbar .rv-tab[data-tab="${t}"]`); if(b) b.click(); };
      tab('home');
      return {homeY: Math.round(scrollY), active: (document.querySelector('.rv-tabbar .rv-tab.is-active')||{}).getAttribute('data-tab'),
              zeroPager: [...document.querySelectorAll('*')].filter(e=>e.children.length===0 && /^1\\s*\\/\\s*0$/.test((e.textContent||'').trim())).length,
              docH: Math.round(document.documentElement.scrollHeight)};
    }""")
    pg.wait_for_timeout(1200)
    res['regress2'] = pg.evaluate("() => ({homeY: Math.round(scrollY), docH: Math.round(document.documentElement.scrollHeight)})")
    pg.screenshot(path=str(OUT / 'home-top.png'))
    res['errors'] = errs[:10]
    b.close()
pathlib.Path(__file__).parent.joinpath('v374-live-deep.json').write_text(json.dumps(res, ensure_ascii=False, indent=1))
print(json.dumps(res, ensure_ascii=False, indent=1)[:5000])
