#!/usr/bin/env python3
"""표기·날짜 정리 검증 — 티커 마감 표기 · 분양 '접수 마감' · 내부 표기 잔존."""
import os, json, pathlib
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
BASE = os.environ.get('BASE', 'http://127.0.0.1:8899/index.html')
OUT = pathlib.Path(__file__).parent / (os.environ.get('TAG') or 'local')
OUT.mkdir(parents=True, exist_ok=True)
log = []
def note(t, d):
    log.append({'tag': t, 'data': d}); print(t, json.dumps(d, ensure_ascii=False)[:900], flush=True)

with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True,
        user_agent='Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36')
    pg = ctx.new_page()
    errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(BASE, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.evaluate("() => { ['v200BriefModal','a246Sheet'].forEach(id=>{const m=document.getElementById(id); if(m){m.style.display='none';}}); }")
    note('pageerrors', {'n': len(errs), 'items': errs[:5]})

    note('ticker', pg.evaluate("() => [...document.querySelectorAll('#sg5TickerBar .sg5tk-item')].map(e=>e.textContent.replace(/\\s+/g,' ').trim())"))
    note('news-kicker', pg.evaluate("""() => {
      const card=document.querySelector('#news .ig3-newscat, .ig3-newscat');
      if(!card) return {found:false};
      const eb=card.querySelector('.ig3-eyebrow');
      return {found:true, kicker: eb?eb.textContent.trim():null, title:(card.querySelector('h3')||{}).textContent};
    }"""))

    pg.evaluate("() => window.rvShowTab('market', {scroll:false})"); pg.wait_for_timeout(3000)
    note('news-kicker-mounted', pg.evaluate("""() => {
      const card=document.querySelector('.ig3-newscat');
      if(!card) return {found:false};
      const eb=card.querySelector('.ig3-eyebrow');
      return {found:true, kicker: eb?eb.textContent.trim():null, title:(card.querySelector('h3')||{}).textContent};
    }"""))
    note('presale', pg.evaluate("""() => {
      const host=document.querySelector('#busanPreSaleCal .sg5ps')||document.querySelector('.sg5ps');
      const cards=[...document.querySelectorAll('.sg5ps-card')].slice(0,4).map(c=>c.textContent.replace(/\\s+/g,' ').trim().slice(0,90));
      const head=document.querySelector('.sg5ps-sec-h')?document.querySelector('.sg5ps-sec-h').textContent.replace(/\\s+/g,' ').trim():null;
      return {head, cards};
    }"""))

    pg.evaluate("() => window.rvShowTab('biz', {scroll:false})"); pg.wait_for_timeout(2500)
    note('spec-kicker', pg.evaluate("""() => {
      const el=document.querySelector('#rgSummary .ig3-spec-card .ig3-eyebrow');
      return el? el.textContent.trim() : null;
    }"""))
    note('json-paths', pg.evaluate("""() => {
      const out=[]; const w=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
      while(n=w.nextNode()){ const t=n.nodeValue||'';
        if(/busan_zone_detail\\.json/.test(t)){ const el=n.parentElement;
          if(el.closest('script,style')) continue;
          out.push(t.trim().slice(0,90)); } }
      return out;
    }"""))
    note('density-foot', pg.evaluate("""() => {
      const d=document.getElementById('sg5Density');
      if(!d) return null;
      const kpi=[...d.querySelectorAll('.sg5d-k u')].map(e=>e.textContent.trim());
      const foot=d.querySelector('.sg5c-foot');
      return {kpi, foot: foot?foot.textContent.replace(/\\s+/g,' ').trim().slice(-320):null};
    }"""))
    note('walk-basis', pg.evaluate("""() => {
      const w=document.getElementById('walkCommute');
      if(!w) return null;
      const b=w.querySelector('.wk-basis');
      const tiles=[...w.querySelectorAll('.wk-tile')].slice(0,2).map(t=>t.textContent.replace(/\\s+/g,' ').trim());
      return {basis:b?b.textContent.replace(/\\s+/g,' ').trim():null, tiles};
    }"""))
    # 캘린더 UID 문구
    note('uid-note', pg.evaluate("""() => {
      const out=[]; document.querySelectorAll('.a246-note').forEach(e=>{ if(/중복/.test(e.textContent)) out.push(e.textContent.replace(/\\s+/g,' ').trim()); });
      return out.slice(0,3);
    }"""))
    (pathlib.Path(__file__).parent/('copy-%s.json' % (os.environ.get('TAG') or 'local'))).write_text(json.dumps(log, ensure_ascii=False, indent=1))
    b.close()
