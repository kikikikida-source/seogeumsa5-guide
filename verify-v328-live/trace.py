#!/usr/bin/env python3
"""v328 — 라이브 트레이스: 탭 클릭 직후 1.2초 안의 긴 이벤트(Layout·StyleRecalc·FunctionCall)."""
import os, sys, json, pathlib, threading, http.server, socketserver
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright

SITE = '/workspace/seogeumsa5-site'
OUT = pathlib.Path(SITE) / 'verify-v328-live'
MODE = sys.argv[1] if len(sys.argv) > 1 else 'https://seogeumsa5-guide.vercel.app/'
if MODE == 'local':
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def __init__(self, *a, **k): super().__init__(*a, directory=SITE, **k)
    class S(socketserver.TCPServer): allow_reuse_address = True
    httpd = S(('127.0.0.1', 0), H)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    BASE = 'http://127.0.0.1:%d/' % httpd.server_address[1]
else:
    BASE = MODE
THROTTLE = int(sys.argv[2]) if len(sys.argv) > 2 else 4

def analyze(raw_path, tag, t_click, window=1400):
    d = json.load(open(raw_path))
    ev = d['traceEvents'] if isinstance(d, dict) else d
    tr = [e for e in ev if e.get('ph') == 'X' and e.get('dur')]
    # find the click: first user timing mark or first EventDispatch 'click'
    clicks = [e for e in tr if e.get('name') == 'EventDispatch' and str(e.get('args', {}).get('data', {}).get('type', '')) == 'click']
    print('   events', len(tr), 'clicks', len(clicks), 'names sample', [e['name'] for e in tr[:12]])
    if not clicks:
        return {'error': 'no click'}
    c = clicks[0]
    t0 = c['ts']
    rows = []
    for e in tr:
        s = e['ts']; du = e['dur']
        if s < t0 - 1000 or s > t0 + window * 1000: continue
        if du < 8000: continue
        name = e['name']
        fn = (e.get('args', {}) or {}).get('data', {}) or {}
        label = fn.get('functionName') or fn.get('type') or ''
        url = (fn.get('url') or '').split('/')[-1].split('?')[0]
        rows.append({'name': name, 'ms': round(du / 1000.0, 1), 'rel': round((s - t0) / 1000.0), 'fn': label, 'url': url})
    rows.sort(key=lambda r: -r['ms'])
    top = rows[:28]
    print('\n== %s — click at %.3fs, %d events > 8ms' % (tag, t0 / 1e6, len(rows)))
    for r in top:
        print('  %7.1fms @+%5.0fms  %-18s %s %s' % (r['ms'], r['rel'], r['name'], r['fn'], r['url']))
    return {'events': rows[:60]}

def trace_case(page, cdp, tag, action, window=1400):
    raw = OUT / ('trace-%s.json' % tag)
    got = {}
    cdp.on('Tracing.tracingComplete', lambda p: got.update(p))
    cdp.send('Tracing.start', {'categories': 'devtools.timeline,blink.user_timing,v8,disabled-by-default-devtools.timeline.frame', 'transferMode': 'ReturnAsStream', 'options': 'sampling-frequency=10000'})
    page.wait_for_timeout(200)
    action()
    page.wait_for_timeout(window)
    # stop and read stream
    cdp.send('Tracing.end')
    page.wait_for_timeout(6000)
    if 'stream' in got:
        data = b''
        while True:
            r = cdp.send('IO.read', {'handle': got['stream'], 'size': 2000000})
            data += r.get('data', '').encode()
            if r.get('eof'): break
        cdp.send('IO.close', {'handle': got['stream']})
        open(raw, 'wb').write(data)
        return analyze(raw, tag, 0, window // 1000 if False else window)
    return {'error': 'no trace', 'got': list(got)}

with sync_playwright() as pw:
    br = pw.chromium.launch()
    ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True,
        has_touch=True, locale='ko-KR', service_workers='block',
        user_agent='Mozilla/5.0 (Linux; Android 14; SM-S928N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36')
    page = ctx.new_page()
    cdp = ctx.new_cdp_session(page)
    cdp.send('Emulation.setCPUThrottlingRate', {'rate': THROTTLE})
    page.goto(BASE + '?tr=v328&verify=1', wait_until='domcontentloaded', timeout=120000)
    page.wait_for_timeout(9000)
    page.evaluate("""() => { setInterval(function () {
        var m = document.getElementById('v200BriefModal');
        if (m && m.classList.contains('is-open')) { var x = m.querySelector('.x'); if (x) x.click(); }
        var n = document.querySelector('.v185-onb'); if (n && n.parentNode) n.parentNode.removeChild(n);
      }, 120); }""")
    page.wait_for_timeout(400)

    def tap(sel):
        b = page.evaluate("""(s)=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};}""", sel)
        page.touchscreen.tap(b['x'], b['y'])

    res = {}
    r1 = trace_case(page, cdp, 'first-lounge', lambda: tap('[data-tab="lounge"]'))
    print('r1 keys', list(r1.keys())[:3], r1.get('error'))
    res['first_lounge'] = r1
    page.wait_for_timeout(1500)
    page.evaluate("() => window.rvShowTab('biz',{scroll:true})")
    page.wait_for_timeout(2500)
    r2 = trace_case(page, cdp, 'seg-calc', lambda: tap('[data-subtab="biz-calc"]'))
    print('r2 keys', list(r2.keys())[:3], r2.get('error'))
    res['seg_calc'] = r2
    (OUT / 'trace-summary.json').write_text(json.dumps(res, ensure_ascii=False, indent=1))
    br.close()
