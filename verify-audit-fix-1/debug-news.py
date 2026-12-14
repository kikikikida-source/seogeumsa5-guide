#!/usr/bin/env python3
import os, json
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
BASE = os.environ.get('BASE', 'http://127.0.0.1:8899/index.html')
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True,
        user_agent='Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36')
    pg = ctx.new_page()
    pg.goto(BASE, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("() => { ['v200BriefModal','a246Sheet'].forEach(id=>{const m=document.getElementById(id); if(m){m.style.display='none';}}); }")
    pg.evaluate("() => window.rvShowTab('market', {scroll:false})")
    pg.wait_for_timeout(3000)
    print(json.dumps(pg.evaluate("""() => {
      const paper=document.getElementById('newsPaperRoot');
      const items=paper?paper.querySelectorAll('article,.np-item,.np-card'):[];
      const sels={};
      if(paper){ [...paper.children].slice(0,6).forEach(c=>{ sels[c.tagName+'.'+String(c.className).slice(0,50)]=(sels[c.tagName+'.'+String(c.className).slice(0,50)]||0)+1; }); }
      const first=paper?paper.querySelector('article,.np-item,.np-card'):null;
      return {n:items.length, children:sels, firstCls:first?String(first.className):null, firstHtml:first?first.outerHTML.slice(0,400):null,
        newsOpen: !!document.querySelector('#newsModal.open,.news-modal-backdrop.open')};
    }"""), ensure_ascii=False, indent=1))
    # try clicking first article
    try:
        pg.click('#newsPaperRoot .np-item', timeout=5000)
        pg.wait_for_timeout(1500)
        print('opened', pg.evaluate("() => ({open:!!document.querySelector('.news-modal-backdrop.open'), n:document.querySelectorAll('#newsModalCard .nm-slide').length})"))
    except Exception as e:
        print('ERR', str(e)[:300])
    b.close()
