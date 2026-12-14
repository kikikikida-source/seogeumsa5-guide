#!/usr/bin/env python3
"""1차 배치(1~4번) 수정 전 재현 — 라이브 390×844 실측."""
import os, json, pathlib
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE', 'https://seogeumsa5-guide.vercel.app/')
OUT = pathlib.Path(__file__).parent / 'before'
OUT.mkdir(parents=True, exist_ok=True)
log = []

def note(tag, data):
    log.append({'tag': tag, **data})
    print(tag, json.dumps(data, ensure_ascii=False)[:800], flush=True)

STATE = """() => ({
  y: Math.round(window.scrollY),
  pane: (document.querySelector('.rv-pane.is-active')||{}).id,
  tab: document.body.getAttribute('data-rv-tab'),
  tabs: [...document.querySelectorAll('.rv-tabbar .rv-tab')].map(b=>b.innerText.trim().split('\\n')[0]+(b.classList.contains('is-active')?'*':'')+'/'+(b.getAttribute('aria-current')||'-')),
  mapOpen: !!document.querySelector('.um-card.is-open, #sg5UnifiedMap.is-open, .um-card.open')
})"""

with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True,
        user_agent='Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36')
    pg = ctx.new_page()
    cons = []
    pg.on('console', lambda m: cons.append(('console:'+m.type, m.text[:300])) if m.type in ('error','warning') else None)
    pg.on('pageerror', lambda e: cons.append(('pageerror', str(e)[:300])))
    pg.goto(BASE, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("() => { document.querySelectorAll('.rv-sheet.is-open,.modal.show').forEach(m=>m.classList.remove('is-open','show')); const x=document.querySelector('#v200BriefModal .x'); if(x)x.click(); }")
    pg.wait_for_timeout(600)
    note('initial', pg.evaluate(STATE))

    seq = ['지도','홈','소통','사업','홈','시세','홈']
    for name in seq:
        try:
            pg.click('.rv-tabbar .rv-tab:has-text("%s")' % name, timeout=8000)
            pg.wait_for_timeout(1500)
            st = pg.evaluate(STATE)
            note('tab-%s' % name, st)
            pg.screenshot(path=str(OUT/('tab-%s-y%d.png' % (name, st['y']))))
        except Exception as e:
            note('tab-%s' % name, {'error': str(e)[:200]})

    # 라인업 1/0 페이저
    try:
        pg.click('.rv-tabbar .rv-tab:has-text("사업")'); pg.wait_for_timeout(1500)
        found = pg.evaluate("""() => {
          const out=[];
          document.querySelectorAll('*').forEach(el=>{
            if (el.children.length) return;
            const t=(el.textContent||'').trim();
            if (/^1\\s*\\/\\s*0$/.test(t)) {
              const r=el.getBoundingClientRect();
              out.push({tag:el.tagName, cls:el.className.toString().slice(0,80), txt:t, y:Math.round(r.top+window.scrollY), h:Math.round(r.height)});
            }
          });
          return out;
        }""")
        note('pager-1-0', {'hits': found})
        if found:
            pg.evaluate("(y)=>window.scrollTo(0, Math.max(0,y-300))", found[0]['y'])
            pg.wait_for_timeout(700)
            pg.screenshot(path=str(OUT/'pager-1-0.png'))
    except Exception as e:
        note('pager-1-0', {'error': str(e)[:200]})

    # 내부 표기
    try:
        hits = pg.evaluate("""() => {
          const pats=[/Apple News/, /Apple 스펙/, /iOS파일/, /busan_zone_detail\\.json/, /UID/, /서버 목록/, /산식/];
          const out=[];
          const w=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          let n;
          while(n=w.nextNode()){
            const t=n.nodeValue||'';
            for(const pt of pats){ if(pt.test(t)){ const el=n.parentElement; const r=el.getBoundingClientRect();
              out.push({t:t.trim().slice(0,120), cls:(el.className||'').toString().slice(0,70), y:Math.round(r.top+window.scrollY)}); break; } }
          }
          return out;
        }""")
        note('internal-labels', {'hits': hits[:40], 'n': len(hits)})
    except Exception as e:
        note('internal-labels', {'error': str(e)[:200]})

    note('console-total', {'n': len(cons), 'items': cons[:20]})
    (pathlib.Path(__file__).parent/'probe-before.json').write_text(json.dumps(log, ensure_ascii=False, indent=1))
    b.close()
