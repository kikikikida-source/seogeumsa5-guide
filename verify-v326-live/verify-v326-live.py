#!/usr/bin/env python3
"""v326 — 분양·빅데이터 비율 막대 9% 구간 양쪽 끝 캡슐(999px) 통일 라이브 검증.

사용법: python3 verify-v326-live.py [base_url] [out_dir]
  기본값: https://seogeumsa5-guide.vercel.app/  →  verify-v326-live/
  로컬:   python3 verify-v326-live.py local        →  로컬 http.server 자동 기동
"""
import os, json, sys, pathlib, threading, http.server, socketserver
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright

SITE = '/workspace/seogeumsa5-site'
arg = sys.argv[1] if len(sys.argv) > 1 else 'https://seogeumsa5-guide.vercel.app/'
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else pathlib.Path(SITE) / 'verify-v326-live'
OUT.mkdir(parents=True, exist_ok=True)

httpd = None
if arg == 'local':
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def __init__(self, *a, **k): super().__init__(*a, directory=SITE, **k)
    class S(socketserver.TCPServer): allow_reuse_address = True
    httpd = S(('127.0.0.1', 0), H)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    BASE = 'http://127.0.0.1:%d/' % httpd.server_address[1]
else:
    BASE = arg

KILL = "() => { window.__killBrief=setInterval(function(){var m=document.getElementById('v200BriefModal');if(m&&m.classList.contains('is-open')){var x=m.querySelector('.x');if(x)x.click();}},100); }"

GEO = """() => {
  const sum=document.getElementById('sg5PreSaleSum');
  if(!sum) return {err:'no sum'};
  const bar=sum.querySelector('.ig-stack-bar');
  const segs=bar?Array.from(bar.querySelectorAll(':scope > i')):[];
  const b=bar?bar.getBoundingClientRect():{left:0,right:0,width:0,height:0};
  const cs=bar?getComputedStyle(bar):null;
  return {
    build: window.SG5_BUILD_VERSION,
    bar:{w:+b.width.toFixed(1),h:+b.height.toFixed(1),gap:cs?cs.columnGap:null,radius:cs?cs.borderRadius:null},
    segs: segs.map(s=>{const q=s.getBoundingClientRect();const c=getComputedStyle(s);
      return {t:s.textContent.trim(), w:+q.width.toFixed(1), h:+q.height.toFixed(1),
        l:+(q.left-b.left).toFixed(1), r:+(b.left+b.width-q.right).toFixed(1),
        tl:c.borderTopLeftRadius, tr:c.borderTopRightRadius,
        bl:c.borderBottomLeftRadius, br:c.borderBottomRightRadius,
        inside:(q.left>=b.left-0.6&&q.right<=b.right+0.6),
        fit:(s.scrollWidth<=s.clientWidth+1), disp:c.display};}),
    out: !!sum.querySelector('.sg5-ps-out'),
    legend: Array.from(sum.querySelectorAll(':scope > span')).map(s=>s.textContent.trim().replace(/\\s+/g,' ')),
    pageOF: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    barOF: bar ? bar.scrollWidth-bar.clientWidth : null
  };
}"""

fails, notes = [], []
def chk(name, cond, detail=''):
    print(('OK   ' if cond else 'FAIL ') + name + ((' — ' + detail) if detail else ''))
    if not cond: fails.append(name + ' ' + detail)

def capsule_ok(g):
    """보이는 모든 구간이 양쪽 네 모서리 모두 999px(완전 캡슐)"""
    bad = []
    for s in g['segs']:
        if s['disp'] == 'none': continue
        if not (s['tl'] == s['tr'] == s['bl'] == s['br'] == '999px'):
            bad.append(s['t'] or '?')
    return (not bad), ','.join(bad)

with sync_playwright() as pw:
    br = pw.chromium.launch()
    ctx = br.new_context(viewport={'width':390,'height':844}, device_scale_factor=3, is_mobile=True, has_touch=True,
        locale='ko-KR', service_workers='block',
        user_agent='Mozilla/5.0 (Linux; Android 14; SM-S928N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36')
    page = ctx.new_page(); errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(BASE + '?v=326&shot=1', wait_until='domcontentloaded', timeout=90000)
    page.wait_for_timeout(9000); page.evaluate(KILL)
    page.evaluate("window.rvShowTab && window.rvShowTab('market')"); page.wait_for_timeout(1200)
    page.evaluate("window.rvShowSub && window.rvShowSub('mkt-sale',{fromUser:true})"); page.wait_for_timeout(3000)

    g = page.evaluate(GEO)
    print('BASE', BASE)
    print('INIT', json.dumps(g, ensure_ascii=False))
    chk('빌드 v326', g.get('build') == 'v326', str(g.get('build')))
    chk('막대 존재', g.get('bar') is not None and not g.get('err'), str(g.get('err','')))
    ok, bad = capsule_ok(g)
    chk('전체 — 모든 구간 네 모서리 999px 캡슐', ok, bad)
    chk('전체 — gap 3px', g['bar']['gap'] == '3px', g['bar']['gap'])
    chk('전체 — 세 구간 한 줄 안(넘침 0)', g['barOF'] == 0 and g['pageOF'] == 0, 'barOF=%s pageOF=%s' % (g['barOF'], g['pageOF']))
    chk('전체 — 9% 구간 오른쪽 끝이 막대 끝이 아님(간격 확보)', g['segs'][0]['r'] > 100, 'r=%s' % g['segs'][0]['r'])
    chk('전체 — 좁은 9% 최소 34px', g['segs'][0]['w'] >= 34, 'w=%s' % g['segs'][0]['w'])
    chk('전체 — 글씨 모두 막대 안', all(s['fit'] and s['inside'] for s in g['segs'] if s['disp'] != 'none'))
    chk('전체 — 옛 바깥 알약(.sg5-ps-out) 없음/숨김', not g['out'])

    page.evaluate("document.getElementById('sg5PreSaleSum').scrollIntoView({block:'center'})"); page.wait_for_timeout(900)
    page.screenshot(path=str(OUT/'10-bar-390.png'))
    page.locator('#sg5PreSaleSum').screenshot(path=str(OUT/'11-sum-all.png'))
    # 9% 구간 확대 (3배)
    box = page.locator('#sg5PreSaleSum .ig-stack-bar').bounding_box()
    page.screenshot(path=str(OUT/'12-bar-zoom.png'),
        clip={'x': box['x']-2, 'y': box['y']-4, 'width': 160, 'height': box['height']+8}, scale='css')

    # 15개 구 필터 전수
    n = page.evaluate("document.querySelectorAll('#sg5PreSaleChips button').length")
    notes.append('구 필터 %d개' % n)
    for i in range(n):
        label = page.evaluate("(i)=>document.querySelectorAll('#sg5PreSaleChips button')[i].textContent.trim()", i)
        page.evaluate("(i)=>document.querySelectorAll('#sg5PreSaleChips button')[i].click()", i)
        page.wait_for_timeout(700)
        g2 = page.evaluate(GEO)
        ok2, bad2 = capsule_ok(g2)
        good = (ok2 and g2.get('bar') is not None and g2['pageOF'] == 0 and g2['barOF'] == 0
                and all((s['fit'] and s['inside']) for s in g2['segs'] if s['disp'] != 'none'))
        chk('필터 ' + label, good,
            'capsule=%s barOF=%s pageOF=%s segs=%s' % (ok2, g2.get('barOF'), g2.get('pageOF'),
             [(s['t'], s['w'], s['disp']) for s in g2['segs']]))
        if label in ('금정구', '부산진구'):
            page.evaluate("document.getElementById('sg5PreSaleSum').scrollIntoView({block:'center'})"); page.wait_for_timeout(350)
            page.locator('#sg5PreSaleSum').screenshot(path=str(OUT/('13-sum-%s.png' % label)))
    page.evaluate("document.querySelectorAll('#sg5PreSaleChips button')[0].click()"); page.wait_for_timeout(900)

    # 다크 테마 시각 확인
    page.evaluate("document.documentElement.setAttribute('data-theme','dark')"); page.wait_for_timeout(600)
    gd = page.evaluate(GEO)
    okd, badd = capsule_ok(gd)
    chk('다크 — 모든 구간 캡슐', okd, badd)
    page.evaluate("document.getElementById('sg5PreSaleSum').scrollIntoView({block:'center'})"); page.wait_for_timeout(400)
    page.locator('#sg5PreSaleSum').screenshot(path=str(OUT/'14-sum-dark.png'))
    page.evaluate("document.documentElement.removeAttribute('data-theme')"); page.wait_for_timeout(400)

    chk('JS 오류 0', len(errs) == 0, str(errs[:3]))
    json.dump({'base': BASE, 'init': g, 'chips': n, 'fails': fails, 'errs': errs},
              open(OUT/('report-%s.json' % ('local' if arg == 'local' else 'live')), 'w'),
              ensure_ascii=False, indent=1)
    print('SUMMARY', 'PASS' if not fails else 'FAIL(%d)' % len(fails), notes)
    br.close()

if httpd: httpd.shutdown()
sys.exit(0 if not fails else 1)
