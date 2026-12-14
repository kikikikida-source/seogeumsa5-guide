#!/usr/bin/env python3
"""v374 깨끗한 세션 검증 — 390/360 · 라이트/다크 헤더, 지도 탭, 검색 딤. (짧은 흐름만)
결과: verify-audit-fix-2/v374-clean.json + v374-clean/*.png
"""
import os, json, threading, functools, pathlib
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/libs/usr/lib/x86_64-linux-gnu:/workspace/libs/root/usr/lib/x86_64-linux-gnu')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
PORT = int(os.environ.get('VPORT', '8999'))
SRV = ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(SimpleHTTPRequestHandler, directory='/workspace/seogeumsa5-site'))
threading.Thread(target=SRV.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:%d/index.html' % PORT
OUT = pathlib.Path(__file__).parent / 'v374-clean'
OUT.mkdir(exist_ok=True)
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'
HIDE = '#v200BriefModal{display:none!important;pointer-events:none!important;visibility:hidden!important}'
res = {}

HEADER_JS = """() => {
  const hd=document.getElementById('rvHeader');
  const cs=getComputedStyle(hd), r=hd.getBoundingClientRect();
  const t=hd.querySelector('.an-title'), chip=hd.querySelector('.sg5-auth-top-btn');
  const ics=[...hd.querySelectorAll('.rv-util')];
  const svg=ics[0]&&ics[0].querySelector('svg');
  const title=document.getElementById('sg5V212LargeTitle');
  const rect=e=>{const b=e.getBoundingClientRect();return {w:Math.round(b.width),h:Math.round(b.height),x:Math.round(b.x),y:Math.round(b.y)};};
  const rgb=s=>{const m=String(s).match(/(\\d+)[,\\s]+(\\d+)[,\\s]+(\\d+)/);return m?[+m[1],+m[2],+m[3]]:null;};
  const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
  const contrast=(a,b)=>{const l1=lum(a),l2=lum(b);const hi=Math.max(l1,l2),lo=Math.min(l1,l2);return Math.round(((hi+.05)/(lo+.05))*10)/10};
  const hbg=rgb(cs.backgroundColor), icc=rgb(getComputedStyle(ics[0]).color);
  return {bg:cs.backgroundColor, border:cs.borderBottomWidth+' '+cs.borderBottomColor, shadow:cs.boxShadow, h:Math.round(r.height),
    title:{t:t.textContent.trim(), color:getComputedStyle(t).color, size:getComputedStyle(t).fontSize, r:rect(t)},
    chip:{t:chip.textContent.trim(), color:getComputedStyle(chip).color, bg:getComputedStyle(chip).backgroundColor, r:rect(chip)},
    icons:ics.map(e=>rect(e)), iconColor: getComputedStyle(ics[0]).color,
    svg: svg? {w:Math.round(svg.getBoundingClientRect().width), color:getComputedStyle(svg).color}:null,
    contrastIcon: (hbg&&icc)? contrast(hbg,icc):null,
    largeTitle: title? getComputedStyle(title).display:'absent',
    docW: document.documentElement.clientWidth, scrollW: document.documentElement.scrollWidth,
    firstCardY: (()=>{const c=document.querySelector('#pane-home .an-quick, #pane-home section'); return c? Math.round(c.getBoundingClientRect().top):null})()};
}"""

with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    for (w, h, theme) in [(390, 844, 'light'), (360, 800, 'light'), (390, 844, 'dark')]:
        tag = '%d-%s' % (w, theme)
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA)
        ctx.add_init_script("try{localStorage.setItem('sg5_theme','%s')}catch(e){}" % theme)
        pg = ctx.new_page()
        pg.add_init_script("try{localStorage.setItem('sg5_brief_seen_v200','1')}catch(e){}")
        pg.goto(URL, wait_until='load', timeout=120000)
        pg.wait_for_timeout(8500)
        pg.add_style_tag(content=HIDE)
        pg.evaluate("() => { const m=document.getElementById('v200BriefModal'); if(m) m.remove(); }")
        pg.wait_for_timeout(300)
        res[tag] = {'header': pg.evaluate(HEADER_JS),
                    'theme': pg.evaluate("() => document.documentElement.getAttribute('data-theme')"),
                    'docH': pg.evaluate("() => Math.round(document.documentElement.scrollHeight)")}
        pg.screenshot(path=str(OUT / ('hdr-%s.png' % tag)))
        if theme == 'light':
            # 지도 탭
            pg.locator('.rv-tabbar .rv-tab[data-nav-action="map"]').first.click()
            pg.wait_for_timeout(2200)
            res[tag]['map'] = pg.evaluate("""() => {
              const act=document.querySelector('.rv-tabbar .rv-tab.is-active');
              const um=document.querySelector('.um-card');
              return {active: act? (act.getAttribute('data-nav-action')||act.getAttribute('data-tab')):null,
                      umCls: um? String(um.className).slice(0,40):null,
                      umVisible: um? getComputedStyle(um).display!=='none':false, y:Math.round(scrollY)};
            }""")
            pg.screenshot(path=str(OUT / ('map-%s.png' % tag)))
            pg.evaluate("() => { const x=document.querySelector('#umFsClose, .um-fs-x'); if(x && getComputedStyle(x).display!=='none') x.click(); }")
            pg.wait_for_timeout(900)
            # 검색 + 딤
            pg.locator('#sg5TopSearch').click()
            pg.wait_for_timeout(1300)
            res[tag]['search'] = pg.evaluate("""() => {
              const f=document.getElementById('phSearchForm'), d=document.getElementById('sg5SearchDim');
              return {formVisible: f? f.offsetHeight>0:false, formY: f? Math.round(f.getBoundingClientRect().top):null,
                      dimOn: d? d.classList.contains('is-on'):null, dimOpacity: d? getComputedStyle(d).opacity:null};
            }""")
            pg.screenshot(path=str(OUT / ('search-%s.png' % tag)))
            pg.evaluate("() => { const x=document.getElementById('sg5BackToRankBtn'); if(x && x.offsetHeight>0) x.click(); }")
            pg.wait_for_timeout(500)
            # 계산기 4탭 + 칩
            pg.locator('.rv-tabbar .rv-tab[data-tab="biz"]').first.click()
            pg.wait_for_timeout(2400)
            pg.locator('.rv-subtab:has-text("내 돈 계산")').first.click()
            pg.wait_for_timeout(2200)
            res[tag]['calc'] = pg.evaluate("""() => {
              const pane=document.getElementById('sg5calc-pay');
              const bar=pane&&pane.querySelector('.sg5c2-pick');
              const chips=bar?[...bar.querySelectorAll('button')].map(b=>b.textContent.trim()):[];
              const secs=pane?[...pane.querySelectorAll(':scope > section, :scope > div')]:[];
              const vis=secs.filter(s=>getComputedStyle(s).display!=='none'&&s.getBoundingClientRect().height>0);
              return {docH: Math.round(document.documentElement.scrollHeight), paneH: pane?Math.round(pane.getBoundingClientRect().height):0,
                      chips: chips.length, chipLabels: chips.slice(0,6), vis: vis.map(s=>s.id||String(s.className).split(' ')[0]),
                      pickFade: bar? bar.classList.contains('sg5-fadex'):null, a120nav: document.querySelectorAll('#sg5calc-pay .a120-nav').length};
            }""")
            pg.screenshot(path=str(OUT / ('calc-%s.png' % tag)))
            pg.locator('.rv-subtab:has-text("사업 현황")').first.click()
            pg.wait_for_timeout(1800)
            res[tag]['bizStatus'] = pg.evaluate("() => Math.round(document.documentElement.scrollHeight)")
            res[tag]['foot'] = pg.evaluate("""() => {
              const ds=[...document.querySelectorAll('details.sg5src')].filter(d=>d.getBoundingClientRect().height>0);
              const d=ds.find(x=>/출처/.test(x.querySelector('summary').textContent))||ds[0];
              if(!d) return null;
              const before=Math.round(d.getBoundingClientRect().height);
              d.open=true; d.scrollIntoView({block:'center'});
              return {label:d.querySelector('summary').textContent.trim(), closedH:before,
                      openH:Math.round(d.getBoundingClientRect().height), sec:(d.closest('section')||{}).id,
                      body:d.querySelector('.sg5src-b').textContent.replace(/\s+/g,' ').trim().slice(0,80), n:ds.length};
            }""")
            pg.wait_for_timeout(800)
            pg.screenshot(path=str(OUT / ('footnote-%s.png' % tag)))
            pg.evaluate("() => document.querySelectorAll('details.sg5src').forEach(d=>d.open=false)")
            pg.wait_for_timeout(300)
            pg.evaluate("() => window.scrollTo(0,0)")
            pg.wait_for_timeout(300)
            pg.screenshot(path=str(OUT / ('biz-%s.png' % tag)))
        ctx.close()
    b.close()

(pathlib.Path(__file__).parent / 'v374-clean.json').write_text(json.dumps(res, ensure_ascii=False, indent=1))
print(json.dumps(res, ensure_ascii=False, indent=1)[:6000])
