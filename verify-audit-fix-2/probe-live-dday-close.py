#!/usr/bin/env python3
"""라이브 — D-17 표시 위치와 기사 닫기 X 위치 재확인."""
import os, json
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from playwright.sync_api import sync_playwright
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page()
    pg.goto('https://seogeumsa5-guide.vercel.app/?v=374e', wait_until='load', timeout=120000)
    pg.wait_for_timeout(9500)
    pg.add_style_tag(content='#v200BriefModal{display:none!important;pointer-events:none!important;visibility:hidden!important}')
    pg.evaluate("() => { const m=document.getElementById('v200BriefModal'); if(m) m.remove(); }")
    pg.locator('.rv-tabbar .rv-tab[data-tab="biz"]').first.click()
    pg.wait_for_timeout(2500)
    print('DDAY', json.dumps(pg.evaluate("""() => {
      const out=[];
      const w=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n;
      while((n=w.nextNode())){ const t=(n.textContent||'').trim(); if(!/^D[-−]\\s?\\d{1,3}$/.test(t)) continue;
        const e=n.parentElement; const sec=e.closest('section');
        out.push({t, cls:String(e.className||'').slice(0,24), pcls:String((e.parentElement||{}).className||'').slice(0,24), sec:(sec||{}).id});
      }
      return out.slice(0,12);
    }"""), ensure_ascii=False))
    print('STATS', json.dumps(pg.evaluate("""() => {
      const s=document.getElementById('scStats'); const c=document.getElementById('a246CalNext');
      const ring=document.querySelector('#scheduleCal .ig2-dd');
      return {stats:((s&&s.textContent)||'').replace(/\\s+/g,' ').slice(0,60), cal:(c||{}).textContent, ring:((ring&&ring.textContent)||'').replace(/\\s+/g,' ').slice(0,50)};
    }"""), ensure_ascii=False))
    # 기사 닫기 X
    pg.locator('.rv-tabbar .rv-tab[data-tab="market"]').first.click()
    pg.wait_for_timeout(2400)
    pg.evaluate("() => window.openNewsModal && window.openNewsModal(1)")
    pg.wait_for_timeout(1500)
    print('CLOSE', json.dumps(pg.evaluate("""() => {
      const card=document.getElementById('newsModalCard');
      const xs=[...document.querySelectorAll('.news-modal-close')].map(e=>{const r=e.getBoundingClientRect();return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),disp:getComputedStyle(e).display, inCard:!!e.closest('#newsModalCard')};});
      const t=document.querySelector('#newsFlipStage .nm-slide[aria-hidden="false"] .nm-title');
      const rt=t?t.getBoundingClientRect():null;
      return {xs, title: rt?{x:Math.round(rt.x),y:Math.round(rt.y),w:Math.round(rt.width),h:Math.round(rt.height)}:null};
    }"""), ensure_ascii=False))
    b.close()
