#!/usr/bin/env python3
"""1차 배치(1~4번) 로컬 검증 — 탭 스크롤·지도 탭 상태·1/0 페이저·기사 × 겹침·내부 표기."""
import os, json, pathlib, sys
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE', 'http://127.0.0.1:8899/index.html')
OUT = pathlib.Path(__file__).parent / (os.environ.get('TAG') or 'local')
OUT.mkdir(parents=True, exist_ok=True)
log = []

def note(tag, data):
    log.append({'tag': tag, **data})
    print(tag, json.dumps(data, ensure_ascii=False)[:900], flush=True)

STATE = """() => ({
  y: Math.round(window.scrollY),
  pane: (document.querySelector('.rv-pane.is-active')||{}).id,
  tab: document.body.getAttribute('data-rv-tab'),
  tabs: [...document.querySelectorAll('.rv-tabbar .rv-tab')].map(b=>b.innerText.trim().split('\\n')[0]+(b.classList.contains('is-active')?'*':'')+'/'+(b.getAttribute('aria-current')||'-')),
  mapFs: !!(document.querySelector('.um-card.is-fs')),
  overflow: document.documentElement.style.overflow
})"""

with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True,
        user_agent='Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36')
    pg = ctx.new_page()
    cons = []
    pg.on('console', lambda m: cons.append(('console:'+m.type, m.text[:300])) if m.type == 'error' else None)
    pg.on('pageerror', lambda e: cons.append(('pageerror', str(e)[:300])))
    pg.goto(BASE, wait_until='load', timeout=120000)
    pg.wait_for_timeout(9000)
    DISMISS = """() => {
      ['v200BriefModal','a246Sheet','sg5NotiModal','sg5TickerModal','sg5BriefModal'].forEach(id=>{
        const m=document.getElementById(id);
        if(m){ m.classList.remove('is-open','show'); m.style.display='none'; m.setAttribute('aria-hidden','true'); }
      });
      document.querySelectorAll('.rv-sheet.is-open,.news-modal-backdrop.open,.sg5v-modal.is-open,.sg5-auth-backdrop.is-open').forEach(m=>{
        m.classList.remove('is-open','show'); m.style.display='none';
      });
    }"""
    pg.evaluate(DISMISS)
    pg.wait_for_timeout(600)
    note('initial', pg.evaluate(STATE))

    # 1) 탭 전환 — 모든 탭이 top 에서 열려야 한다
    for name in ['사업','시세','소통','홈']:
        try:
            pg.click('.rv-tabbar .rv-tab:has-text("%s")' % name, timeout=8000)
            pg.wait_for_timeout(1500)
            st = pg.evaluate(STATE)
            note('tab-%s' % name, st)
            pg.screenshot(path=str(OUT/('tab-%s-y%d.png' % (name, st['y']))))
        except Exception as e:
            note('tab-%s' % name, {'error': str(e)[:200]})

    # 2) 지도 탭 → 지도 전체화면 + 지도 활성
    try:
        pg.click('.rv-tabbar .rv-tab:has-text("지도")', timeout=8000)
        pg.wait_for_timeout(2200)
        st = pg.evaluate(STATE)
        note('tab-지도', st)
        pg.screenshot(path=str(OUT/'tab-지도-open.png'))
        # 닫기 ✕
        close = pg.query_selector('#umFsClose')
        if close:
            close.click()
        else:
            pg.keyboard.press('Escape')
        pg.wait_for_timeout(1600)
        st2 = pg.evaluate(STATE)
        note('map-close', st2)
        pg.screenshot(path=str(OUT/('map-closed-y%d.png' % st2['y'])))
    except Exception as e:
        note('tab-지도', {'error': str(e)[:300]})

    # 3) 지도에서 홈 탭 바로 누르기
    try:
        pg.click('.rv-tabbar .rv-tab:has-text("지도")'); pg.wait_for_timeout(2000)
        pg.click('.rv-tabbar .rv-tab:has-text("홈")'); pg.wait_for_timeout(1600)
        note('map-then-home', pg.evaluate(STATE))
        pg.screenshot(path=str(OUT/('map-then-home-y%d.png' % pg.evaluate('window.scrollY'))))
    except Exception as e:
        note('map-then-home', {'error': str(e)[:300]})

    # 2b) 사업 탭(아래로 스크롤된 상태)에서 지도 탭 → 닫기
    try:
        pg.click('.rv-tabbar .rv-tab:has-text("사업")'); pg.wait_for_timeout(1500)
        pg.evaluate("() => window.scrollTo(0, 3000)"); pg.wait_for_timeout(800)
        note('biz-scrolled', pg.evaluate(STATE))
        pg.click('.rv-tabbar .rv-tab:has-text("지도")'); pg.wait_for_timeout(2200)
        note('biz-to-map', pg.evaluate(STATE))
        pg.screenshot(path=str(OUT/'biz-to-map.png'))
        pg.keyboard.press('Escape'); pg.wait_for_timeout(1500)
        note('map-esc-close', pg.evaluate(STATE))
    except Exception as e:
        note('biz-to-map', {'error': str(e)[:300]})

    # 4) 소통 탭 제목이 잘리지 않는지
    try:
        pg.click('.rv-tabbar .rv-tab:has-text("소통")'); pg.wait_for_timeout(1500)
        note('lounge-top', pg.evaluate("""() => {
          const p=(document.querySelector('.rv-pane.is-active')||{});
          const h=p.querySelector('.rv-ptitle,#commentsTitle,h1,h2');
          const r=h?h.getBoundingClientRect():null;
          return {y:Math.round(window.scrollY), title:h?h.textContent.trim().slice(0,40):'', top:r?Math.round(r.top):null};
        }"""))
        pg.screenshot(path=str(OUT/'lounge-top.png'))
    except Exception as e:
        note('lounge-top', {'error': str(e)[:200]})

    # 5) 1/0 페이저
    try:
        pg.click('.rv-tabbar .rv-tab:has-text("사업")'); pg.wait_for_timeout(2000)
        hits = pg.evaluate("""() => {
          const out=[];
          document.querySelectorAll('*').forEach(el=>{
            if (el.children.length) return;
            const t=(el.textContent||'').trim();
            if (/^\\d+\\s*\\/\\s*0$/.test(t)) { const r=el.getBoundingClientRect();
              out.push({cls:el.className.toString().slice(0,60), t, y:Math.round(r.top+window.scrollY)}); }
          });
          return out;
        }""")
        note('pager-1-0', {'hits': hits})
        navs = pg.evaluate("""() => [...document.querySelectorAll('#a120Lineup .a120-nav')].map(n=>n.textContent.trim())""")
        note('lineup-navs', {'navs': navs})
        pg.evaluate("() => { const c=document.getElementById('a120Lineup'); if(c) c.scrollIntoView({block:'start'}); }")
        pg.wait_for_timeout(700)
        pg.screenshot(path=str(OUT/'lineup.png'))
    except Exception as e:
        note('pager-1-0', {'error': str(e)[:300]})

    # 6) 기사 뷰어 × 겹침
    try:
        pg.click('.rv-tabbar .rv-tab:has-text("시세")'); pg.wait_for_timeout(2500)
        h = pg.query_selector('#newsPaperRoot .np-item')
        if h:
            try: h.click(force=True, timeout=4000)
            except Exception: pg.evaluate("() => document.querySelector('#newsPaperRoot .np-item').click()")
        pg.wait_for_timeout(1800)
        opened = pg.evaluate("() => !!document.querySelector('.news-modal-backdrop.open')")
        note('news-open', {'opened': opened})
        pg.screenshot(path=str(OUT/'news-open.png'))
        # 본문을 아래로 스크롤
        pg.evaluate("""() => { const sl=document.querySelector('#newsModalCard .nm-slide'); if(sl) sl.scrollTop = 520; }""")
        pg.wait_for_timeout(900)
        geo = pg.evaluate("""() => {
          const card=document.getElementById('newsModalCard');
          const x=card.querySelector('.news-modal-close');
          const sl=card.querySelector('.nm-slide');
          const top=card.querySelector('.nm-topbar');
          const rx=x.getBoundingClientRect(), rt=top?top.getBoundingClientRect():null, rs=sl?sl.getBoundingClientRect():null;
          /* 본문 글자 중 × 바로 아래에 오는 것 — 겹침 판정 */
          let overlap=0;
          card.querySelectorAll('.nm-slide p, .nm-slide h3, .nm-slide h4, .nm-slide li').forEach(p=>{
            const r=p.getBoundingClientRect();
            if(!(r.right<rx.left||r.left>rx.right||r.bottom<rx.top||r.top>rx.bottom)) overlap++;
          });
          /* 겹친 것이 어느 슬라이드인지도 */
          const sls=[...card.querySelectorAll('.nm-slide')];
          let idx=-1, hit='';
          if(overlap){
            card.querySelectorAll('.nm-slide p, .nm-slide h3, .nm-slide h4, .nm-slide li').forEach(p=>{
              const r=p.getBoundingClientRect();
              if(!(r.right<rx.left||r.left>rx.right||r.bottom<rx.top||r.top>rx.bottom) && !hit){
                idx = sls.indexOf(p.closest('.nm-slide')); hit = p.textContent.trim().slice(0,30)+' / top='+Math.round(r.top);
              }
            });
          }
          return {close:{x:Math.round(rx.x),y:Math.round(rx.y),w:Math.round(rx.width),h:Math.round(rx.height),bottom:Math.round(rx.bottom)},
                  topbar:rt?{y:Math.round(rt.y),h:Math.round(rt.height)}:null,
                  stage:rs?{top:Math.round(rs.top),h:Math.round(rs.height)}:null,
                  overlap:overlap, overlapSlide:idx, overlapText:hit};
        }""")
        note('news-close-geometry', geo)
        pg.screenshot(path=str(OUT/'news-scrolled.png'))
        pg.keyboard.press('Escape'); pg.wait_for_timeout(800)
    except Exception as e:
        note('news', {'error': str(e)[:300]})

    # 7) 내부 표기
    try:
        hits = pg.evaluate("""() => {
          const pats=[/Apple News/, /Apple 스펙/, /iOS파일/, /busan_zone_detail\\.json/, /\\bUID\\b/, /서버 목록/];
          const out=[];
          const w=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          let n;
          while(n=w.nextNode()){
            const t=n.nodeValue||'';
            for(const pt of pats){ if(pt.test(t)){ const el=n.parentElement; const r=el.getBoundingClientRect();
              out.push({t:t.trim().slice(0,100), cls:(el.className||'').toString().slice(0,60), y:Math.round(r.top+window.scrollY)}); break; } }
          }
          return out;
        }""")
        note('internal-labels', {'n': len(hits), 'hits': hits[:20]})
    except Exception as e:
        note('internal-labels', {'error': str(e)[:200]})

    # 8) 가로 넘침
    for tab in ['home','biz','market','lounge']:
        try:
            pg.evaluate("(t)=>window.rvShowTab(t,{scroll:true})", tab)
            pg.wait_for_timeout(1200)
            ov = pg.evaluate("() => ({doc:document.documentElement.scrollWidth, vw:window.innerWidth, over:document.documentElement.scrollWidth-window.innerWidth})")
            note('overflow-%s' % tab, ov)
        except Exception as e:
            note('overflow-%s' % tab, {'error': str(e)[:200]})

    note('console', {'n': len(cons), 'items': cons[:15]})
    (pathlib.Path(__file__).parent/('log-%s.json' % (os.environ.get('TAG') or 'local'))).write_text(json.dumps(log, ensure_ascii=False, indent=1))
    b.close()
