#!/usr/bin/env python3
"""v328 — 롱태스크 내부 귀속: 탭 클릭 직후 650~750ms 한 덩어리 안에서 무엇이 도는가."""
import os, sys, json, pathlib
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright

SITE = '/workspace/seogeumsa5-site'
OUT = pathlib.Path(SITE) / 'verify-v328-live'
BASE = sys.argv[1] if len(sys.argv) > 1 else 'https://seogeumsa5-guide.vercel.app/'
THROTTLE = int(sys.argv[2]) if len(sys.argv) > 2 else 4

LONGMON = """() => { window.__lt=[]; new PerformanceObserver(l=>{l.getEntries().forEach(e=>window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]))}).observe({entryTypes:['longtask']}); }"""

def agg(prof, t0, t1, timeOrigin):
    nodes = {n['id']: n for n in prof['nodes']}
    self_t = {}
    for i, sid in enumerate(prof['samples']):
        ts = prof['samples'][i]
        st = prof['timeDeltas'][i] / 1000.0
        n = nodes.get(sid)
        if not n: continue
        # sample timestamp: milliseconds relative to profile start (approx): cumulative deltas
    # compute cumulative times
    cum = 0.0
    rows = []
    for i, sid in enumerate(prof['samples']):
        cum += prof['timeDeltas'][i] / 1000.0
        rows.append((cum, sid, prof['samples'][i]))
    # profile start absolute timestamp (us)
    start_us = prof.get('startTime', 0)
    out = {}
    dbg = []
    total = 0
    for cum, sid, smp in rows:
        abs_ms = smp['timestamp'] / 1000.0 - timeOrigin if isinstance(smp, dict) and 'timestamp' in smp else start_us / 1000.0 + cum - timeOrigin
        dbg.append(abs_ms)
        if abs_ms < t0 or abs_ms > t1: continue
        n = nodes.get(sid)
        if not n: continue
        dt = 0.12
        cf = n['callFrame']
        key = '%s @ %s:%s' % (cf['functionName'] or '(anon)', (cf['url'] or '').split('/')[-1].split('?')[0], cf.get('lineNumber', 0))
        out[key] = out.get(key, 0) + dt
        total += dt
    if dbg:
        print('   span', round(dbg[0]), round(dbg[-1]), 'want', round(t0), round(t1))
    return round(total), sorted(out.items(), key=lambda kv: -kv[1])[:20]

def main():
    with sync_playwright() as pw:
        br = pw.chromium.launch()
        ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True,
            has_touch=True, locale='ko-KR', service_workers='block',
            user_agent='Mozilla/5.0 (Linux; Android 14; SM-S928N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36')
        page = ctx.new_page()
        cdp = ctx.new_cdp_session(page)
        cdp.send('Emulation.setCPUThrottlingRate', {'rate': THROTTLE})
        cdp.send('Profiler.enable')
        cdp.send('Profiler.setSamplingInterval', {'interval': 120})
        page.goto(BASE + '?p2=v328&verify=1', wait_until='domcontentloaded', timeout=120000)
        page.wait_for_timeout(9000)
        page.evaluate("""() => { setInterval(function () {
            var m = document.getElementById('v200BriefModal');
            if (m && m.classList.contains('is-open')) { var x = m.querySelector('.x'); if (x) x.click(); }
            var n = document.querySelector('.v185-onb'); if (n && n.parentNode) n.parentNode.removeChild(n);
          }, 120); }""")
        page.evaluate(LONGMON)
        page.wait_for_timeout(400)
        tO = page.evaluate("() => performance.timeOrigin")

        def tap(sel):
            b = page.evaluate("""(s)=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};}""", sel)
            page.touchscreen.tap(b['x'], b['y'])

        res = {}
        # A) 첫 커뮤니티
        page.evaluate("() => { window.__lt=[]; }")
        cdp.send('Profiler.start')
        tap('[data-tab="lounge"]')
        page.wait_for_timeout(2200)
        prof = cdp.send('Profiler.stop')['profile']
        lt = page.evaluate("() => window.__lt")
        big = max(lt, key=lambda x: x[1]) if lt else None
        print('first_lounge longtask:', lt)
        if big:
            tot, top = agg(prof, big[0], big[0] + big[1], tO)
            res['first_lounge'] = {'longtask': big, 'within': top}
        # B) biz → segment calc
        page.evaluate("() => window.rvShowTab('biz',{scroll:true})")
        page.wait_for_timeout(2000)
        page.evaluate("() => { window.__lt=[]; }")
        cdp.send('Profiler.start')
        tap('[data-subtab="biz-calc"]')
        page.wait_for_timeout(2000)
        prof = cdp.send('Profiler.stop')['profile']
        lt = page.evaluate("() => window.__lt")
        big = max(lt, key=lambda x: x[1]) if lt else None
        print('seg_calc longtask:', lt)
        if big:
            tot, top = agg(prof, big[0], big[0] + big[1], tO)
            res['seg_calc'] = {'longtask': big, 'within': top}

        (OUT / 'longtask-attr.json').write_text(json.dumps(res, ensure_ascii=False, indent=1))
        for k, v in res.items():
            print('==', k, v['longtask'])
            for fn, ms in v['within'][:16]:
                print('   %7.0f  %s' % (ms, fn))
        br.close()

main()
