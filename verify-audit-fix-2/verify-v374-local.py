#!/usr/bin/env python3
"""v374 로컬 검증 — 헤더 5안 · 계산기 4탭 한 장씩 · 각주 접힘 · 어포던스 · 기사 지면 경량화 · 1차 회귀.
사용: python3 verify-v374-local.py            (390×844)
      W=360 python3 verify-v374-local.py      (360×800)
결과: verify-audit-fix-2/v374-local-{W}.json + v374-local-{W}/*.png
"""
import os, sys, json, threading, functools, pathlib
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
W = int(os.environ.get('W', '390'))
H = int(os.environ.get('H', '844'))
DARK = os.environ.get('DARK', '') == '1'
TAG = '%d%s' % (W, '-dark' if DARK else '')
PORT = int(os.environ.get('VPORT', '8971'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/index.html' % PORT
OUT = pathlib.Path(__file__).parent
SHOT = OUT / ('v374-local-' + TAG)
SHOT.mkdir(exist_ok=True)
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'

res = {}
errs = []

with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA,
                        color_scheme='dark' if DARK else 'light')
    pg = ctx.new_page()
    pg.on('console', lambda m: errs.append('console:' + m.type + ':' + m.text[:200]) if m.type in ('error',) else None)
    pg.on('pageerror', lambda e: errs.append('pageerror:' + str(e)[:200]))
    pg.goto(BASE, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    pg.add_style_tag(content='#v200BriefModal{display:none!important;pointer-events:none!important;visibility:hidden!important}')

    def kill_brief():
        pg.evaluate("""() => {
          try { localStorage.setItem('sg5_brief_seen_v200','1'); localStorage.setItem('sg5_brief_v200','seen'); } catch(e){}
          const m=document.getElementById('v200BriefModal');
          if(m){ m.classList.remove('is-open'); m.style.display='none'; m.setAttribute('aria-hidden','true'); m.remove(); }
        }""")
    kill_brief()
    pg.wait_for_timeout(400)

    # ── 1) 헤더 5안 ────────────────────────────────────────────────
    res['header'] = pg.evaluate("""() => {
      const hd=document.getElementById('rvHeader');
      if(!hd) return {none:true};
      const cs=getComputedStyle(hd), r=hd.getBoundingClientRect();
      const t=hd.querySelector('.an-title');
      const chip=hd.querySelector('.sg5-auth-top-btn');
      const ics=[...hd.querySelectorAll('.rv-util')];
      const svg=ics[0] && ics[0].querySelector('svg');
      const lt=document.getElementById('sg5V212LargeTitle');
      const crumb=document.getElementById('sg5V212Crumb');
      const rect=e=>{const b=e.getBoundingClientRect();return {w:Math.round(b.width),h:Math.round(b.height),x:Math.round(b.x),y:Math.round(b.y)};};
      return {
        bg:cs.backgroundColor, borderBottom:cs.borderBottomWidth+' '+cs.borderBottomColor,
        shadow:cs.boxShadow, h:Math.round(r.height), top:Math.round(r.top),
        title: t? {text:t.textContent.trim().slice(0,30), color:getComputedStyle(t).color, size:getComputedStyle(t).fontSize, r:rect(t)}:null,
        chip: chip? {text:chip.textContent.trim(), color:getComputedStyle(chip).color, bg:getComputedStyle(chip).backgroundColor, size:getComputedStyle(chip).fontSize, r:rect(chip)}:null,
        icons: ics.map(e=>({r:rect(e), color:getComputedStyle(e).color, bg:getComputedStyle(e).backgroundColor, svg: svg? {w:Math.round(svg.getBoundingClientRect().width), h:Math.round(svg.getBoundingClientRect().height), color:getComputedStyle(svg).color, stroke:getComputedStyle(svg).stroke}:null})),
        largeTitle: lt? getComputedStyle(lt).display : 'absent',
        crumb: crumb? getComputedStyle(crumb).display : 'absent',
        docW: document.documentElement.clientWidth, scrollW: document.documentElement.scrollWidth
      };
    }""")
    pg.screenshot(path=str(SHOT / ('01-home-top.png')))

    # ── 2) 사업 탭 · D-Day 한 곳 · 계산기 4탭 ───────────────────────
    pg.evaluate("""() => { const b=document.querySelector('.rv-tabbar .rv-tab[data-tab="biz"]'); if(b) b.click(); }""")
    pg.wait_for_timeout(2600)
    res['biz'] = pg.evaluate("""() => {
      const txts=[];
      const w=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n;
      while((n=w.nextNode())){
        const t=(n.textContent||'').trim();
        if(!/^D[-−]\\s?\\d{1,3}$/.test(t)) continue;
        const e=n.parentElement;
        const sec=e.closest('section');
        txts.push({t, sec:(sec&&sec.id)||'', cls:(e.className||'')+'', pcls:(e.parentElement&&e.parentElement.className)||''});
      }
      const statsHost=document.getElementById('scStats');
      const cal=document.getElementById('a246CalNext');
      return {dday:txts, statsText: statsHost? statsHost.textContent.replace(/\\s+/g,' ').slice(0,90):'',
              calNext: cal? cal.textContent.trim():'', calSub: (document.getElementById('a246CalSub')||{}).textContent||''};
    }""")
    res['calc'] = pg.evaluate("""() => {
      const out={groups:{}};
      ['pay','tax','loan','misc'].forEach(g=>{
        const pane=document.getElementById('sg5calc-'+g);
        if(!pane) { out.groups[g]=null; return; }
        const bar=pane.querySelector('.sg5c2-pick');
        const chips=bar? [...bar.querySelectorAll('button')].map(b=>({k:b.getAttribute('data-k'),t:b.textContent.trim(),on:b.classList.contains('is-on'),w:Math.round(b.getBoundingClientRect().width),h:Math.round(b.getBoundingClientRect().height)})):[];
        const secs=[...pane.querySelectorAll(':scope > section, :scope > div')];
        const vis=secs.filter(s=>getComputedStyle(s).display!=='none' && s.getBoundingClientRect().height>0);
        out.groups[g]={chips, sections:secs.length, visible:vis.length,
          visIds:vis.map(s=>s.id||s.className.split(' ')[0]).slice(0,6),
          paneH: Math.round(pane.getBoundingClientRect().height)};
      });
      out.docH = Math.round(document.documentElement.scrollHeight);
      return out;
    }""")
    pg.evaluate("() => window.scrollTo(0,0)")
    pg.wait_for_timeout(500)
    pg.screenshot(path=str(SHOT / ('02-biz-top.png')))

    # 사업 현황(계산기 아님) 높이
    res['docH_biz_status'] = pg.evaluate("() => Math.round(document.documentElement.scrollHeight)")

    # 계산기 탭으로 이동: 사업 상단 서브탭 '내 돈 계산'
    opened = pg.evaluate("""() => {
      const b=[...document.querySelectorAll('.rv-subtab, .rv-subtabs button, [data-biz-tab], .v256-tab')]
        .find(e=>/내 돈 계산/.test(e.textContent||''));
      if(b){ b.click(); return b.className; }
      if(window.sg5JumpTo){ window.sg5JumpTo('sg5calc-pay'); return 'jump'; }
      return null;
    }""")
    pg.wait_for_timeout(2200)
    res['calc_open'] = opened
    res['docH_calc_pay'] = pg.evaluate("() => Math.round(document.documentElement.scrollHeight)")
    res['calc_after_open'] = pg.evaluate("""() => {
      const pane=document.getElementById('sg5calc-pay');
      if(!pane) return null;
      const secs=[...pane.querySelectorAll(':scope > section, :scope > div')];
      const vis=secs.filter(s=>getComputedStyle(s).display!=='none' && s.getBoundingClientRect().height>0);
      const tabs=[...document.querySelectorAll('#sg5calc-tabs button, .sg5calc-tabs button')].map(b=>({t:b.textContent.trim(), on:/is-on|is-active|on/.test(b.className), h:Math.round(b.getBoundingClientRect().height)}));
      return {visible:vis.length, total:secs.length, visIds:vis.map(s=>s.id||s.className.split(' ')[0]).slice(0,8), tabs};
    }""")
    pg.screenshot(path=str(SHOT / ('03-calc-pay.png')))
    # 4탭 전환 실제 클릭(세금 → 이주비) 후 높이
    res['calc_tabs_click'] = pg.evaluate("""() => {
      const out=[];
      const tabs=[...document.querySelectorAll('#sg5calc-tabs button, .sg5calc-tabs button')];
      tabs.forEach(b=>{
        b.click();
        const pane=[...document.querySelectorAll('.sg5calc-pane')].find(p=>getComputedStyle(p).display!=='none');
        const secs=pane? [...pane.querySelectorAll(':scope > section, :scope > div')]:[];
        const vis=secs.filter(s=>getComputedStyle(s).display!=='none' && s.getBoundingClientRect().height>0);
        out.push({tab:b.textContent.trim(), pane:pane&&pane.id, docH:Math.round(document.documentElement.scrollHeight), paneH:pane?Math.round(pane.getBoundingClientRect().height):0, visible:vis.length, total:secs.length});
      });
      const first=document.querySelector('#sg5calc-tabs button, .sg5calc-tabs button'); if(first) first.click();
      return out;
    }""")
    pg.wait_for_timeout(900)
    pg.screenshot(path=str(SHOT / ('04-calc-tax.png')), full_page=False)
    # 칩 전환(분담금 그룹 두 번째 칩)
    res['calc_chip_click'] = pg.evaluate("""() => {
      const pane=document.getElementById('sg5calc-pay');
      const bar=pane && pane.querySelector('.sg5c2-pick');
      if(!bar) return null;
      const btns=[...bar.querySelectorAll('button')];
      if(btns.length<2) return {n:btns.length};
      const before=Math.round(document.documentElement.scrollHeight);
      btns[1].click();
      const secs=[...pane.querySelectorAll(':scope > section, :scope > div')];
      const vis=secs.filter(s=>getComputedStyle(s).display!=='none' && s.getBoundingClientRect().height>0);
      return {n:btns.length, clicked:btns[1].textContent.trim(), on:btns[1].classList.contains('is-on'), visible:vis.length, visId:vis.map(s=>s.id||s.className.split(' ')[0]), docH:Math.round(document.documentElement.scrollHeight), before};
    }""")
    pg.wait_for_timeout(800)
    pg.screenshot(path=str(SHOT / ('05-calc-chip2.png')))
    res['calc_pager'] = pg.evaluate("""() => ({
      a120nav: document.querySelectorAll('#sg5calc-pay .a120-nav').length,
      pagerText: (document.querySelector('#sg5calc-pay .a120-nav')||{}).textContent||''
    })""")
    res['calc_chip3'] = pg.evaluate("""() => {
      const pane=document.getElementById('sg5calc-pay');
      const bar=pane && pane.querySelector('.sg5c2-pick');
      if(!bar) return null;
      const btns=[...bar.querySelectorAll('button')];
      const t=btns[3];
      if(!t) return {n:btns.length};
      t.click();
      const secs=[...pane.querySelectorAll(':scope > section, :scope > div')];
      const vis=secs.filter(s=>getComputedStyle(s).display!=='none' && s.getBoundingClientRect().height>0);
      const el=vis[vis.length-1];
      return {chip:t.textContent.trim(), on:t.classList.contains('is-on'),
              visId:vis.map(s=>s.id||String(s.className).split(' ')[0]),
              svgs: el? el.querySelectorAll('svg').length:0, tables: el? el.querySelectorAll('table').length:0,
              w0: el? Math.round(el.getBoundingClientRect().width):0, h: el? Math.round(el.getBoundingClientRect().height):0,
              docH: Math.round(document.documentElement.scrollHeight)};
    }""")
    pg.wait_for_timeout(1200)
    pg.screenshot(path=str(SHOT / ('05b-calc-chip3.png')))

    # ── 3) 각주 접힘 + 가로 페이드 ────────────────────────────────
    res['foot'] = pg.evaluate("""() => {
      const dets=[...document.querySelectorAll('details.sg5src')];
      return {n:dets.length, first: dets[0]? {label:dets[0].querySelector('summary').textContent.trim(), open:dets[0].open, h:Math.round(dets[0].getBoundingClientRect().height), sec:(dets[0].closest('section')||{}).id}:null,
              secs: [...new Set(dets.map(d=>(d.closest('section')||{}).id))].slice(0,12)};
    }""")
    if res['foot']['n']:
        res['foot_pick'] = pg.evaluate("""() => {
          const ds=[...document.querySelectorAll('details.sg5src')].filter(d=>d.getBoundingClientRect().height>0);
          const d=ds.find(x=>/출처/.test(x.querySelector('summary').textContent))||ds[0];
          if(!d) return null;
          const before=Math.round(d.getBoundingClientRect().height);
          d.open=true; d.scrollIntoView({block:'center'});
          return {label:d.querySelector('summary').textContent.trim(), before, openH:Math.round(d.getBoundingClientRect().height),
                  sec:(d.closest('section')||{}).id, body:d.querySelector('.sg5src-b').textContent.replace(/\s+/g,' ').trim().slice(0,70)};
        }""")
        pg.wait_for_timeout(800)
        pg.screenshot(path=str(SHOT / ('06-footnote-open.png')))
        res['foot_open_h'] = pg.evaluate("() => { const ds=[...document.querySelectorAll('details.sg5src')].filter(d=>d.open); return ds.length? Math.round(ds[0].getBoundingClientRect().height):0; }")
        pg.evaluate("() => { document.querySelectorAll('details.sg5src').forEach(d=>d.open=false); }")
    res['fade'] = pg.evaluate("""() => {
      const all=[...document.querySelectorAll('.sg5-fadex')];
      const pick=document.querySelector('.sg5c2-pick');
      return {n:all.length, end:all.filter(e=>e.classList.contains('sg5-fx-end')).length,
              pickHas: pick? pick.classList.contains('sg5-fadex'):null,
              pickVar: pick? getComputedStyle(pick).getPropertyValue('--sg5-fx'):null,
              sample: all.slice(0,8).map(e=>(e.className||'').toString().slice(0,40))};
    }""")
    res['touch44'] = pg.evaluate("""() => {
      const bad=[];
      document.querySelectorAll('button, a, [role=tab], summary').forEach(e=>{
        const r=e.getBoundingClientRect();
        if(r.width<1||r.height<1) return;
        if(getComputedStyle(e).visibility==='hidden'||getComputedStyle(e).display==='none') return;
        if(r.width<44||r.height<44) bad.push(((e.textContent||'').trim().slice(0,14)||e.className).toString().slice(0,22)+' '+Math.round(r.width)+'x'+Math.round(r.height));
      });
      return {count:bad.length, sample:bad.slice(0,10)};
    }""")

    # ── 4) 기사 지면 — 듣기 버튼 수 · 슬라이드 채움 · 넘김 ─────────
    pg.evaluate("""() => { const b=document.querySelector('.rv-tabbar .rv-tab[data-tab="market"]'); if(b) b.click(); }""")
    pg.wait_for_timeout(2600)
    res['news_before'] = pg.evaluate("""() => ({
      listen: document.querySelectorAll('[data-news-listen]').length,
      speak: document.querySelectorAll('.nm-tool-speak').length,
      npList: document.querySelectorAll('.np-listen').length,
      slides: document.querySelectorAll('#newsFlipStage .nm-slide').length,
      filled: [...document.querySelectorAll('#newsFlipStage .nm-slide')].filter(s=>s.children.length>0).length,
      listenNodes: document.querySelectorAll('#newsFlipStage [data-news-listen]').length,
      dom: document.getElementsByTagName('*').length
    })""")
    pg.evaluate("() => { if(window.openNewsModal) window.openNewsModal(0); }")
    pg.wait_for_timeout(1600)
    pg.screenshot(path=str(SHOT / ('07-news-open.png')))
    res['news_open'] = pg.evaluate("""() => {
      const st=document.getElementById('newsFlipStage');
      const slides=[...st.querySelectorAll('.nm-slide')];
      return {listen:document.querySelectorAll('[data-news-listen]').length,
        speak:document.querySelectorAll('.nm-tool-speak').length,
        slides:slides.length, filled:slides.filter(s=>s.children.length>0).length,
        filledIdx:slides.map((s,i)=>s.children.length?i:null).filter(x=>x!==null),
        idxNow:(document.getElementById('newsFlipNow')||{}).textContent,
        total:(document.getElementById('newsFlipTotal')||{}).textContent,
        title:(document.querySelector('#newsFlipStage .nm-slide[aria-hidden="false"] .nm-title')||{}).textContent,
        dom:document.getElementsByTagName('*').length};
    }""")
    # 다음 기사로 3번 넘기기
    for i in range(3):
        pg.evaluate("() => { const b=document.getElementById('newsNextBtn'); if(b) b.click(); }")
        pg.wait_for_timeout(900)
    res['news_turned'] = pg.evaluate("""() => {
      const st=document.getElementById('newsFlipStage');
      const slides=[...st.querySelectorAll('.nm-slide')];
      return {listen:document.querySelectorAll('[data-news-listen]').length,
        filledIdx:slides.map((s,i)=>s.children.length?i:null).filter(x=>x!==null),
        idxNow:(document.getElementById('newsFlipNow')||{}).textContent,
        title:(document.querySelector('#newsFlipStage .nm-slide[aria-hidden="false"] .nm-title')||{}).textContent,
        scrollLeft: Math.round(st.scrollLeft)};
    }""")
    pg.screenshot(path=str(SHOT / ('08-news-next.png')))
    # 8번 기사로 바로 이동(먼 곳) — 창이 따라오는지
    pg.evaluate("() => window.closeNewsModal && window.closeNewsModal(true)")
    pg.wait_for_timeout(500)
    pg.evaluate("() => window.openNewsModal && window.openNewsModal(9)")
    pg.wait_for_timeout(1500)
    res['news_far'] = pg.evaluate("""() => {
      const st=document.getElementById('newsFlipStage');
      const slides=[...st.querySelectorAll('.nm-slide')];
      return {idxNow:(document.getElementById('newsFlipNow')||{}).textContent,
        filledIdx:slides.map((s,i)=>s.children.length?i:null).filter(x=>x!==null),
        title:(document.querySelector('#newsFlipStage .nm-slide[aria-hidden="false"] .nm-title')||{}).textContent};
    }""")
    pg.screenshot(path=str(SHOT / ('09-news-far.png')))
    pg.evaluate("() => window.closeNewsModal && window.closeNewsModal(true)")
    pg.wait_for_timeout(600)

    # ── 5) 검색 딤 ────────────────────────────────────────────────
    kill_brief()
    pg.locator('#sg5TopSearch').click()
    res['search'] = pg.evaluate("""() => {
      return {clicked: true};
    }""")
    pg.wait_for_timeout(1300)
    if not pg.evaluate("() => { const d=document.getElementById('sg5SearchDim'); return !!(d && d.classList.contains('is-on')); }"):
        kill_brief()
        pg.locator('#sg5TopSearch').click()
        pg.wait_for_timeout(1200)
    res['search_dim'] = pg.evaluate("""() => {
      const d=document.getElementById('sg5SearchDim');
      return {exists:!!d, on: d? d.classList.contains('is-on'):null, op: d? getComputedStyle(d).opacity : null};
    }""")
    pg.screenshot(path=str(SHOT / ('10-search-dim.png')))

    # ── 6) 1차 회귀: 탭 전환 y · 지도 탭 활성 · 1/0 ────────────────
    pg.evaluate("""() => { const c=document.getElementById('sg5SearchDim'); if(c) c.click();
      const x=document.getElementById('sg5BackToRankBtn'); if(x&&x.offsetHeight>0) x.click(); }""")
    pg.wait_for_timeout(600)
    pg.evaluate("() => window.scrollTo(0, 1500)")
    pg.wait_for_timeout(500)
    res['regress'] = pg.evaluate("""() => {
      const out={};
      const tab=(id)=>{ const b=document.querySelector('.rv-tabbar .rv-tab[data-tab="'+id+'"]'); if(b) b.click(); };
      tab('home');
      out.homeY=Math.round(window.scrollY);
      const act=document.querySelector('.rv-tabbar .rv-tab.is-active');
      out.activeHome=act? act.getAttribute('data-tab'):null;
      out.paneHome=getComputedStyle(document.getElementById('pane-home')).display;
      // 1/0 페이저
      out.zeroPager=[...document.querySelectorAll('*')].filter(e=>e.children.length===0 && /^1\\s*\\/\\s*0$/.test((e.textContent||'').trim())).length;
      // 기사 × 겹침은 기사 열어 확인
      return out;
    }""")
    pg.wait_for_timeout(1200)
    kill_brief()
    pg.locator('.rv-tabbar .rv-tab[data-nav-action="map"]').first.click()
    pg.wait_for_timeout(1600)
    res['map'] = pg.evaluate("""() => {
      const act=document.querySelector('.rv-tabbar .rv-tab.is-active');
      return {active:act?act.getAttribute('data-tab'):null, y:Math.round(window.scrollY),
              overlay: !!document.querySelector('#umCard.is-open, .um-card.is-open, #umCard[data-open="1"]')};
    }""")
    pg.screenshot(path=str(SHOT / ('11-map.png')))
    pg.evaluate("""() => { const x=document.querySelector('#umClose, .um-close, [data-um-close]'); if(x) x.click(); }""")
    pg.wait_for_timeout(900)

    # 기사 × 겹침(본문 위 닫기 버튼이 글자를 덮는지) — 현재 상태 그대로 계측
    pg.evaluate("""() => { const b=document.querySelector('.rv-tabbar .rv-tab[data-tab=\"market\"]'); if(b) b.click(); }""")
    pg.wait_for_timeout(2200)
    pg.evaluate("() => window.openNewsModal && window.openNewsModal(1)")
    pg.wait_for_timeout(1400)
    res['article_x'] = pg.evaluate("""() => {
      const card=document.getElementById('newsModalCard');
      const x=card && card.querySelector('.news-modal-close');
      const slide=document.querySelector('#newsFlipStage .nm-slide[aria-hidden="false"]');
      const t=slide && slide.querySelector('.nm-title');
      const r=x? x.getBoundingClientRect():null, rt=t? t.getBoundingClientRect():null;
      return {close: r?{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}:null,
              title: rt?{x:Math.round(rt.x),y:Math.round(rt.y),w:Math.round(rt.width),h:Math.round(rt.height)}:null,
              overlap: (r&&rt)? !(r.x+r.width<rt.x||r.x>rt.x+rt.width||r.y+r.height<rt.y||r.y>rt.y+rt.height):null};
    }""")
    pg.screenshot(path=str(SHOT / ('12-article-x.png')))
    pg.evaluate("() => window.closeNewsModal && window.closeNewsModal(true)")

    res['walk'] = pg.evaluate("""() => {
      const c=document.getElementById('walkCommute');
      if(!c) return null;
      return {sumTiles: document.querySelectorAll('#walkCommute .wk-sum').length,
              hasChips: !!c.querySelector('.wk-chips, .wk-tab'),
              seoDongCount: (c.textContent.match(/서동역/g)||[]).length,
              h: Math.round(c.getBoundingClientRect().height)};
    }""")
    res['dom'] = pg.evaluate("""() => {
      const out={};
      ['home','biz','market','lounge'].forEach(t=>{
        const b=document.querySelector('.rv-tabbar .rv-tab[data-tab="'+t+'"]'); if(b) b.click();
        out[t]=document.getElementsByTagName('*').length;
      });
      return out;
    }""")
    res['errors'] = errs[:20]
    res['docH_home'] = pg.evaluate("""() => { const b=document.querySelector('.rv-tabbar .rv-tab[data-tab="home"]'); if(b) b.click(); return 0; }""")
    pg.wait_for_timeout(1400)
    res['docH_home'] = pg.evaluate("() => Math.round(document.documentElement.scrollHeight)")
    pg.evaluate("() => window.scrollTo(0,0)")
    pg.wait_for_timeout(500)
    if DARK:
        pg.screenshot(path=str(SHOT / ('13-dark-home.png')))
    b.close()

(OUT / ('v374-local-%s.json' % TAG)).write_text(json.dumps(res, ensure_ascii=False, indent=1))
print(json.dumps(res, ensure_ascii=False, indent=1)[:12000])
