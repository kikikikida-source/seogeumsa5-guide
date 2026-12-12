#!/usr/bin/env python3
"""v328 — 전환을 '영상'으로: 탭 한 번을 녹화해 프레임 스트립으로 뽑는다(눈으로 확인용).

  python3 visual.py local|live [case ...]
결과: verify-v328-live/vis/<case>-<tag>.mp4, <case>-<tag>-strip.png
"""
import os, sys, json, pathlib, threading, http.server, socketserver, subprocess, shutil, time
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright

SITE = '/workspace/seogeumsa5-site'
OUT = pathlib.Path(SITE) / 'verify-v328-live'
VIS = OUT / 'vis'
VIS.mkdir(parents=True, exist_ok=True)

raw = [a for a in sys.argv[1:] if a != '--plain']
MODE = raw[0] if raw else 'local'
TAG = 'local' if MODE == 'local' else 'live'
CASES = raw[1:] or ['first', 'home', 'revisit', 'seg', 'sheet']

httpd = None
if MODE == 'local':
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def __init__(self, *a, **k): super().__init__(*a, directory=SITE, **k)
    class S(socketserver.TCPServer): allow_reuse_address = True
    httpd = S(('127.0.0.1', 0), H)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    BASE = 'http://127.0.0.1:%d/' % httpd.server_address[1]
else:
    BASE = 'https://seogeumsa5-guide.vercel.app/'

def make_ctx(pw, vdir):
    br = pw.chromium.launch(args=['--force-device-scale-factor=2'])
    ctx = br.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True,
        locale='ko-KR', service_workers='block', record_video_dir=str(vdir),
        record_video_size={'width': 390, 'height': 844},
        user_agent='Mozilla/5.0 (Linux; Android 14; SM-S928N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36')
    return br, ctx

PLAIN = '--plain' in sys.argv
if PLAIN:
    TAG = TAG + '-plain'

def prep(page, extra=''):
    page.goto(BASE + '?vis=328' + ('&nov328=1' if PLAIN else '') + extra, wait_until='domcontentloaded', timeout=120000)
    page.wait_for_timeout(8500)
    page.evaluate("""() => { window.__kb = setInterval(function () {
        var m = document.getElementById('v200BriefModal');
        if (m && (m.classList.contains('is-open') || m.classList.contains('open'))) { var x = m.querySelector('.x'); if (x) x.click(); m.classList.remove('is-open','open'); m.style.display='none'; }
        var n = document.querySelector('.v185-onb'); if (n && n.parentNode) n.parentNode.removeChild(n);
      }, 100); }""")
    page.wait_for_timeout(400)

def tap(page, sel):
    b = page.evaluate("""(s)=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};}""", sel)
    if not b: raise SystemExit('no ' + sel)
    page.touchscreen.tap(b['x'], b['y'])

def run_case(pw, case):
    vdir = VIS / ('vid-' + case + '-' + TAG)
    if vdir.exists(): shutil.rmtree(vdir)
    vdir.mkdir(parents=True)
    br, ctx = make_ctx(pw, vdir)
    page = ctx.new_page()
    t0 = time.time()
    prep(page)
    page.evaluate("() => { try { window.scrollTo(0,0); } catch(e){} }")
    page.wait_for_timeout(300)
    tapAt = time.time()
    if case == 'first':
        tap(page, '.rv-tabbar .rv-tab[data-tab="lounge"]')
    elif case == 'home':
        page.evaluate("() => window.rvShowTab('lounge',{scroll:true})")
        page.wait_for_timeout(1200)
        page.evaluate("() => { try { window.scrollTo(0,0); } catch(e){} }")
        page.wait_for_timeout(300)
        tap(page, '.rv-tabbar .rv-tab[data-tab="home"]')
    elif case == 'revisit':
        page.evaluate("() => window.rvShowTab('lounge',{scroll:true})")
        page.wait_for_timeout(1500)
        page.evaluate("() => window.rvShowTab('home',{scroll:true})")
        page.wait_for_timeout(1500)
        page.evaluate("() => { try { window.scrollTo(0,0); } catch(e){} }")
        page.wait_for_timeout(300)
        tap(page, '.rv-tabbar .rv-tab[data-tab="lounge"]')
    elif case == 'seg':
        page.evaluate("() => window.rvShowTab('biz',{scroll:true})")
        page.wait_for_timeout(2500)
        page.evaluate("() => { try { window.scrollTo(0,0); } catch(e){} }")
        page.wait_for_timeout(300)
        tap(page, '[data-subtab="biz-calc"]')
    elif case == 'segall':
        page.evaluate("() => window.rvShowTab('biz',{scroll:true})")
        page.wait_for_timeout(1500)
        tap(page, '[data-subtab="biz-all"]')
    elif case == 'sheet':
        tap(page, '#sg5AuthTopBtn')
    page.wait_for_timeout(1500)
    path = page.video.path()
    ctx.close(); br.close()
    dst = VIS / ('%s-%s.mp4' % (case, TAG))
    shutil.copy(path, dst)
    # 프레임 스트립: 25fps → 12장
    fr = VIS / ('fr-' + case + '-' + TAG)
    if fr.exists(): shutil.rmtree(fr)
    fr.mkdir()
    subprocess.run(['xtrace' if False else 'ffmpeg', '-y', '-loglevel', 'error', '-i', str(dst),
                    '-vf', 'fps=25', str(fr / 'f%03d.png')], check=True)
    files = sorted(fr.glob('*.png'))
    n = len(files)
    pick = [files[int(i * (n - 1) / 11)] for i in range(12)] if n > 12 else files
    # 4x3 몽타주
    strip = VIS / ('%s-%s-strip.png' % (case, TAG))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error'] + sum([['-i', str(p)] for p in pick], []) +
                   ['-filter_complex', '[0][1][2][3]hstack=inputs=4[a];[4][5][6][7]hstack=inputs=4[b];[8][9][10][11]hstack=inputs=4[c];[a][b][c]vstack=inputs=3[o]',
                    '-map', '[o]', str(strip)], check=True)
    (VIS / ('tap-%s-%s.json' % (case, TAG))).write_text(json.dumps({'tap': tapAt - t0}))
    print('CASE', case, 'frames', n, 'tap at', round(tapAt - t0, 2), 's ->', strip.name)

with sync_playwright() as pw:
    for c in CASES:
        run_case(pw, c)
