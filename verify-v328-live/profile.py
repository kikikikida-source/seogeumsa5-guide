#!/usr/bin/env python3
"""v328 — 라이브 CPU 프로파일: 첫 탭 마운트 / 세그먼트 전환에서 무엇이 시간을 먹는가."""
import os, sys, json, pathlib, threading, http.server, socketserver
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright

SITE = '/workspace/seogeumsa5-site'
OUT = pathlib.Path(SITE) / 'verify-v328-live'
BASE = sys.argv[1] if len(sys.argv) > 1 else 'https://seogeumsa5-guide.vercel.app/'
THROTTLE = int(sys.argv[2]) if len(sys.argv) > 2 else 4

def agg(prof):
    nodes = {n['id']: n for n in prof['nodes']}
    self_t = {}
    total = 0
    for s in prof['samples']:
        dt = 1000.0 / prof['timeDeltas'][prof['samples'].index(s)] if False else 0
    # use timeDeltas aligned with samples
    for i, sid in enumerate(prof['samples']):
        dt = prof['timeDeltas'][i] / 1000.0 if i < len(prof['timeDeltas']) else 0
        n = nodes.get(sid)
        if not n: continue
        total += dt
        cf = n['callFrame']
        key = '%s @ %s:%s' % (cf['functionName'] or '(anon)', (cf['url'] or '').split('/')[-1], cf.get('lineNumber', 0))
        self_t[key] = self_t.get(key, 0) + dt
    top = sorted(self_t.items(), key=lambda kv: -kv[1])[:18]
    return {'totalMs': round(total), 'top': [(k, round(v)) for k, v in top]}

with sync_playwright() as pw:
    br = pw.chromium.launch()
    ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True,
        has_touch=True, locale='ko-KR', service_workers='block',
        user_agent='Mozilla/5.0 (Linux; Android 14; SM-S928N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36')
    page = ctx.new_page()
    cdp = ctx.new_cdp_session(page)
    cdp.send('Emulation.setCPUThrottlingRate', {'rate': THROTTLE})
    cdp.send('Profiler.enable')
    page.goto(BASE + '?p=v328&verify=1', wait_until='domcontentloaded', timeout=120000)
    page.wait_for_timeout(9000)
    page.evaluate("""() => { setInterval(function () {
        var m = document.getElementById('v200BriefModal');
        if (m && m.classList.contains('is-open')) { var x = m.querySelector('.x'); if (x) x.click(); }
        var n = document.querySelector('.v185-onb'); if (n && n.parentNode) n.parentNode.removeChild(n);
      }, 120); }""")
    page.wait_for_timeout(600)
    res = {}

    def tap(sel):
        b = page.evaluate("""(s)=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};}""", sel)
        page.touchscreen.tap(b['x'], b['y'])

    # A) 첫 방문 커뮤니티
    cdp.send('Profiler.setSamplingInterval', {'interval': 200})
    cdp.send('Profiler.start')
    tap('[data-tab="lounge"]')
    page.wait_for_timeout(2500)
    prof = cdp.send('Profiler.stop')['profile']
    res['first_lounge'] = agg(prof)

    # B) 홈 복귀 후 사업 탭(첫) → 세그먼트 계산
    page.evaluate("() => window.rvShowTab('home',{scroll:true})")
    page.wait_for_timeout(1800)
    cdp.send('Profiler.start')
    page.evaluate("() => window.rvShowTab('biz',{scroll:true})")
    page.wait_for_timeout(2500)
    res['biz_open'] = agg(cdp.send('Profiler.stop')['profile'])
    page.wait_for_timeout(400)
    cdp.send('Profiler.start')
    tap('[data-subtab="biz-calc"]')
    page.wait_for_timeout(2500)
    res['seg_calc'] = agg(cdp.send('Profiler.stop')['profile'])

    # C) 홈 → 지도 탭
    page.evaluate("() => window.rvShowTab('home',{scroll:true})")
    page.wait_for_timeout(1500)
    page.evaluate("() => window.scrollTo(0,0)")
    page.wait_for_timeout(300)
    cdp.send('Profiler.start')
    tap('[data-nav-action="map"]')
    page.wait_for_timeout(2000)
    res['map_tab'] = agg(cdp.send('Profiler.stop')['profile'])

    (OUT / 'profile-live.json').write_text(json.dumps(res, ensure_ascii=False, indent=1))
    for k, v in res.items():
        print('==', k, v['totalMs'], 'ms')
        for fn, ms in v['top'][:12]:
            print('   %6d  %s' % (ms, fn))
    br.close()
