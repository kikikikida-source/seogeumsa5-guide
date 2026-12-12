#!/usr/bin/env python3
"""v328 — 라이브 전수 계측 (전환 경로별 프레임·긴작업·CLS·겹침).

사용법:
  python3 measure.py live            # https://seogeumsa5-guide.vercel.app/
  python3 measure.py local [base]    # 로컬 http.server (seogeumsa5-site)
  python3 measure.py live --throttle 4
결과: verify-v328-live/measure-<tag>.json + frames/*.jpg
"""
import os, sys, json, pathlib, threading, http.server, socketserver, time
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright

SITE = '/workspace/seogeumsa5-site'
OUT = pathlib.Path(SITE) / 'verify-v328-live'
(OUT / 'frames').mkdir(parents=True, exist_ok=True)

raw = sys.argv[1:]
THROTTLE = 4
if '--throttle' in raw:
    i = raw.index('--throttle'); THROTTLE = int(raw[i + 1]); del raw[i:i + 2]
args = raw
mode = args[0] if args else 'live'
TAG = mode if mode != 'local' else 'local'

httpd = None
if mode == 'local':
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def __init__(self, *a, **k): super().__init__(*a, directory=SITE, **k)
    class S(socketserver.TCPServer): allow_reuse_address = True
    httpd = S(('127.0.0.1', 0), H)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    BASE = 'http://127.0.0.1:%d/' % httpd.server_address[1]
else:
    BASE = args[1] if len(args) > 1 else 'https://seogeumsa5-guide.vercel.app/'

INSTR = r"""
window.__M = { frames: [], long: [], shifts: [], marks: [], rec: false, tap: 0 };
(function () {
  var M = window.__M;
  try {
    new PerformanceObserver(function (l) {
      l.getEntries().forEach(function (e) { M.long.push({ t: Math.round(e.startTime), d: Math.round(e.duration), name: e.name }); });
    }).observe({ entryTypes: ['longtask'] });
  } catch (e) {}
  try {
    new PerformanceObserver(function (l) {
      l.getEntries().forEach(function (e) {
        if (e.hadRecentInput) return;
        M.shifts.push({ t: Math.round(e.startTime), v: +e.value.toFixed(4) });
      });
    }).observe({ type: 'layout-shift', buffered: true });
  } catch (e) {}
  var hdr = null, bar = null;
  function loop(t) {
    hdr = document.getElementById('rvHeader') || document.querySelector('.rv-header');
    bar = document.querySelector('.rv-tabbar');
    var g = document.querySelector('.rv-pane.v270-ghost,.rv-pane.v262-ghost');
    var act = document.querySelector('.rv-pane.is-active');
    var hr = hdr ? hdr.getBoundingClientRect() : null;
    var br = bar ? bar.getBoundingClientRect() : null;
    if (M.rec) {
      M.frames.push({
        t: Math.round(t),
        tab: document.body.getAttribute('data-rv-tab') || '',
        pane: act ? act.id : '',
        ghost: g ? 1 : 0,
        gop: g ? +((getComputedStyle(g).opacity) || 0) : null,
        gh: hr ? +hr.height.toFixed(1) : null,
        gt: hr ? +hr.top.toFixed(1) : null,
        bh: br ? +br.height.toFixed(1) : null,
        bt: br ? +br.top.toFixed(1) : null,
        sy: Math.round(window.pageYOffset || 0)
      });
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  window.__Mstart = function (label) {
    M.frames.length = 0; M.long.length = 0; M.shifts.length = 0;
    M.tap = performance.now(); M.label = label; M.rec = true;
    M.marks.push({ label: label, perf: Math.round(performance.now()) });
  };
  window.__Mstop = function () { M.rec = false; return summarize(); };
  function summarize() {
    var f = M.frames, tap = M.tap;
    var after = f.filter(function (x) { return x.t >= tap; });
    var gaps = [];
    for (var i = 1; i < after.length; i++) gaps.push(after[i].t - after[i - 1].t);
    var maxGap = gaps.length ? Math.max.apply(null, gaps) : 0;
    var big = gaps.filter(function (g) { return g > 100; }).length;
    var end = tap + 950;
    var inWin = after.filter(function (x) { return x.t <= end; });
    var lt = M.long.filter(function (x) { return x.t >= tap - 60 && x.t <= end; });
    var ltSum = lt.reduce(function (a, b) { return a + b.d; }, 0);
    var ltMax = lt.length ? Math.max.apply(null, lt.map(function (x) { return x.d; })) : 0;
    var sh = M.shifts.filter(function (x) { return x.t >= tap - 60 && x.t <= end; });
    var cls = sh.reduce(function (a, b) { return a + b.v; }, 0);
    /* 헤더·탭바 흔들림 */
    var hs = after.map(function (x) { return x.gh; }).filter(function (v) { return v !== null; });
    var bhs = after.map(function (x) { return x.bh; }).filter(function (v) { return v !== null; });
    var bts = after.map(function (x) { return x.bt; }).filter(function (v) { return v !== null; });
    function spread(a) { if (!a.length) return 0; return +(Math.max.apply(null, a) - Math.min.apply(null, a)).toFixed(1); }
    var ghostFrames = after.filter(function (x) { return x.ghost; }).length;
    var firstActive = null, ghostGone = null, quietAt = null;
    for (var i = 0; i < after.length; i++) {
      if (firstActive === null && after[i].pane) firstActive = after[i].t - tap;
      if (after[i].ghost === 0 && ghostFrames) { if (ghostGone === null) ghostGone = after[i].t - tap; }
    }
    for (var j = 1; j < after.length; j++) { if (after[j].t - after[j-1].t < 40) { quietAt = after[j].t - tap; break; } }
    return {
      label: M.label, frames: after.length, within950: inWin.length, maxGap: Math.round(maxGap),
      gapsOver100: big, longTasks: lt.length, longSum: Math.round(ltSum), longMax: Math.round(ltMax),
      cls: +cls.toFixed(4), shifts: sh.length,
      firstActive: firstActive, ghostGone: ghostGone, ghostFrames: ghostFrames, quietAt: quietAt,
      headerSpread: spread(hs), barHeightSpread: spread(bhs), barTopSpread: spread(bts),
      scrollJump: (function () { var s = after.map(function (x) { return x.sy; }); return s.length ? Math.max.apply(null, s) - Math.min.apply(null, s) : 0; })(),
      timeline: after.filter(function (x, i) { return i % 3 === 0 || x.ghost || i < 6; }).slice(0, 40)
    };
  }
  window.__Msum = summarize;
  window.__Mreset = function () { M.long.length = 0; M.shifts.length = 0; M.frames.length = 0; };
})();
"""

# screencast frames
class Screencast:
    def __init__(self, cdp, outdir, name):
        self.cdp, self.outdir, self.name = cdp, outdir, name
        self.frames, self.on = [], False
        cdp.on('Page.screencastFrame', self._on)
    def _on(self, p):
        sid = p['sessionId']; md = p.get('metadata', {})
        try: self.cdp.send('Page.screencastFrameAck', {'sessionId': sid})
        except Exception: pass
        if not self.on: return
        self.frames.append({'ts': md.get('timestamp', 0), 'data': p['data']})
    def start(self):
        self.frames = []; self.on = True
        self.cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 72, 'maxWidth': 390, 'maxHeight': 844, 'everyNthFrame': 1})
    def stop(self, keep=14):
        self.on = False
        try: self.cdp.send('Page.stopScreencast')
        except Exception: pass
        n = len(self.frames)
        if not n: return []
        # keep evenly spaced frames + first 8
        idx = list(range(min(8, n)))
        step = max(1, n // keep)
        idx += [i for i in range(0, n, step)]
        idx = sorted(set([i for i in idx if i < n]))[:24]
        paths = []
        import base64
        for k, i in enumerate(idx):
            p = self.outdir / ('%s_%02d.jpg' % (self.name, k))
            p.write_bytes(base64.b64decode(self.frames[i]['data']))
            paths.append(str(p))
        span = round(self.frames[-1]['ts'] - self.frames[0]['ts'], 3) if n > 1 else 0
        return {'count': n, 'span': span, 'files': paths}

def newpage(pw, throttle):
    br = pw.chromium.launch()
    ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True,
        locale='ko-KR', service_workers='block',
        user_agent='Mozilla/5.0 (Linux; Android 14; SM-S928N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36')
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    cdp = ctx.new_cdp_session(page)
    if throttle:
        cdp.send('Emulation.setCPUThrottlingRate', {'rate': throttle})
    cdp.send('Page.enable')
    return br, ctx, page, errs, cdp

def boot(page, extra=''):
    page.goto(BASE + '?m=v328&verify=1' + extra, wait_until='domcontentloaded', timeout=120000)
    page.wait_for_timeout(9000)
    page.evaluate("""() => { window.__killBrief = setInterval(function () {
        var m = document.getElementById('v200BriefModal');
        if (m && m.classList.contains('is-open')) { var x = m.querySelector('.x'); if (x) x.click(); }
        var n = document.querySelector('.v185-onb'); if (n && n.parentNode) n.parentNode.removeChild(n);
      }, 120); }""")
    page.wait_for_timeout(500)
    page.add_script_tag(content=INSTR)
    page.wait_for_timeout(300)

def tap_sel(page, sel):
    """실제 손끝처럼: pointerdown/pointerup/click 을 요소 좌표에."""
    box = page.evaluate("""(s) => { const e=document.querySelector(s); if(!e) return null;
        const r=e.getBoundingClientRect(); return {x:r.x+r.width/2, y:r.y+r.height/2}; }""", sel)
    if not box: return False
    page.touchscreen.tap(box['x'], box['y'])
    return True

def run_case(page, cdp, name, sel, prep=None, wait=1500):
    if prep: prep()
    page.wait_for_timeout(300)
    sc = Screencast(cdp, OUT / 'frames', name + '-' + TAG)
    page.evaluate("(l) => window.__Mstart(l)", name)
    sc.start()
    ok = tap_sel(page, sel)
    page.wait_for_timeout(wait)
    info = sc.stop()
    res = page.evaluate("() => window.__Mstop()")
    res['tapOK'] = ok
    res['screencast'] = info
    page.evaluate("() => window.__Mreset()")
    print(json.dumps({k: res[k] for k in ('label','frames','within950','maxGap','gapsOver100','longTasks','longSum','longMax','cls','firstActive','ghostGone','quietAt','headerSpread','barHeightSpread','barTopSpread','scrollJump','tapOK')}, ensure_ascii=False))
    return res

def main():
    rep = {'base': BASE, 'tag': TAG, 'throttle': THROTTLE, 'cases': {}}
    with sync_playwright() as pw:
        br, ctx, page, errs, cdp = newpage(pw, THROTTLE)
        boot(page)
        rep['build'] = page.evaluate("() => window.SG5_BUILD_VERSION")
        rep['v297'] = page.evaluate("() => !!(window.SG5V297)")

        def go_home():
            page.evaluate("() => { try { window.rvShowTab('home', {scroll:true}); } catch(e){} }")
            page.wait_for_timeout(700)

        def go_tab(t):
            page.evaluate("(t) => { try { window.rvShowTab(t, {scroll:true}); } catch(e){} }", t)
            page.wait_for_timeout(800)

        def go_top():
            page.evaluate("() => window.scrollTo(0,0)")
            page.wait_for_timeout(200)

        # ① 탭: 홈 → 커뮤니티(lounge) 첫 방문, 다시 홈, 재방문
        rep['cases']['home_to_lounge_first'] = run_case(page, cdp, 'home-lounge-first', '.rv-tabbar .rv-tab[data-tab="lounge"]', prep=lambda: (go_home(), go_top()))
        rep['cases']['lounge_to_home'] = run_case(page, cdp, 'lounge-home', '.rv-tabbar .rv-tab[data-tab="home"]', prep=go_top)
        rep['cases']['home_to_lounge_revisit'] = run_case(page, cdp, 'home-lounge-re', '.rv-tabbar .rv-tab[data-tab="lounge"]', prep=go_top)
        # 지도 탭(같은 팬 안 점프)
        rep['cases']['home_to_map'] = run_case(page, cdp, 'home-map', '.rv-tabbar .rv-tab[data-nav-action="map"]', prep=lambda: (go_home(), go_top()))
        rep['cases']['map_to_lounge'] = run_case(page, cdp, 'map-lounge', '.rv-tabbar .rv-tab[data-tab="lounge"]', prep=go_top)
        # 사업(biz) 첫 방문/재방문 — 허브 타일 대신 rvShowTab 로 직접
        rep['cases']['lounge_to_biz_first'] = run_case(page, cdp, 'lounge-biz-first', '.rv-tabbar .rv-tab[data-tab="home"]',
            prep=lambda: (go_tab('lounge'), go_top()))
        rep['cases']['biz_first_via_rvshow'] = (lambda: None)()
        # ② 세그먼트: 사업 현황 → 내 돈 계산 → 전체
        def prep_biz():
            go_tab('biz'); go_top()
        rep['cases']['seg_biz_calc'] = run_case(page, cdp, 'seg-biz-calc', '[data-subtab="biz-calc"]', prep=prep_biz)
        rep['cases']['seg_biz_all'] = run_case(page, cdp, 'seg-biz-all', '[data-subtab="biz-all"]', prep=go_top)
        rep['cases']['seg_mkt_news'] = run_case(page, cdp, 'seg-mkt-news', '[data-subtab="mkt-news"]',
            prep=lambda: (go_tab('market'), go_top()))
        # ③ 시트: 설정 열기/닫기
        def prep_home():
            go_home(); go_top()
        rep['cases']['sheet_settings_open'] = run_case(page, cdp, 'sheet-settings', '#sg5AuthTopBtn',
            prep=prep_home, wait=1400)
        rep['cases']['sheet_settings_close'] = run_case(page, cdp, 'sheet-settings-close', '.rv-sheet-x',
            prep=lambda: None, wait=1200)
        # ④ 뉴스 상세(오늘의 신문) 열기 — 홈
        rep['errs'] = errs[:8]
        br.close()

    (OUT / ('measure-%s.json' % TAG)).write_text(json.dumps(rep, ensure_ascii=False, indent=1))
    print('\nbuild', rep['build'], 'cases', len(rep['cases']), 'errors', len(errs))

if __name__ == '__main__':
    main()
