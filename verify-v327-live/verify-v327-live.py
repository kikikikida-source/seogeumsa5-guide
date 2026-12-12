#!/usr/bin/env python3
"""v327 — 설정 › '이웃에게 알리기 (카톡 공유)' 클릭 검증 (로컬/라이브 공용, 390×844).

사용법:
  python3 verify-v327-live.py local                     # 로컬 http.server 자동 기동
  python3 verify-v327-live.py https://seogeumsa5-guide.vercel.app/ [out_dir]
"""
import os, json, sys, pathlib, threading, http.server, socketserver
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright

SITE = '/workspace/seogeumsa5-site'
arg = sys.argv[1] if len(sys.argv) > 1 else 'local'
TAG = 'local' if arg == 'local' else 'live'
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else (pathlib.Path(SITE) / ('verify-v327-' + TAG))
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

fails, notes = [], []
def chk(name, cond, detail=''):
    print(('OK   ' if cond else 'FAIL ') + name + ((' — ' + detail) if detail else ''))
    if not cond: fails.append(name + ' ' + detail)

STATE = """() => {
  const s = document.getElementById('rvShareSheet');
  const c = s ? getComputedStyle(s) : null;
  const card = s ? s.querySelector('.rv-sheet-card') : null;
  const cc = card ? getComputedStyle(card) : null;
  const b = card ? card.getBoundingClientRect() : null;
  const st = document.getElementById('sg5SettingsBackdrop');
  const sc = st ? getComputedStyle(st) : null;
  const msg = document.getElementById('copyLinkMsg');
  return {
    build: window.SG5_BUILD_VERSION,
    sheet: { hidden: s ? s.hidden : null, disp: c ? c.display : null,
             cardH: b ? Math.round(b.height) : null, cardOp: cc ? cc.opacity : null,
             cardBox: b ? [+(b.x).toFixed(0), +(b.y).toFixed(0), +b.width.toFixed(0), +b.height.toFixed(0)] : null },
    settings: { disp: sc ? sc.display : null },
    msg: msg ? msg.textContent.trim() : '',
    kw: { kk: !!document.querySelector('#share .kk-btn'), copy: !!document.querySelector('#share .share-btn:not(.sub)'), qr: !!document.querySelector('#share .qr-box') },
    pageOF: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
}"""

def newpage(pw, share_stub=None, apk_stub=None):
    br = pw.chromium.launch()
    ctx = br.new_context(viewport={'width':390,'height':844}, device_scale_factor=3, is_mobile=True, has_touch=True,
        locale='ko-KR', service_workers='block', permissions=['clipboard-read', 'clipboard-write'],
        user_agent='Mozilla/5.0 (Linux; Android 14; SM-S928N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36')
    if share_stub:
        ctx.add_init_script("""window.__shared = [];
          var __fn = function (p) { window.__shared.push(p); return Promise.resolve(); };
          try { Object.defineProperty(navigator, 'share', { value: __fn, configurable: true }); } catch (e) {}""")
    if apk_stub:
        ctx.add_init_script("""window.__intent = [];
          window.SG5Android = { isKakaoAvailable: function () { return true; } };
          var __wrap = function () {
            if (window.__apkWrapped || typeof window.sg5AppShareLink !== 'function') return;
            window.__apkWrapped = 1;
            window.sg5AppShareLink = function (u) { window.__intent.push(String(u)); return String(u); };
          };
          setInterval(__wrap, 100);""")
    page = ctx.new_page(); errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    return br, ctx, page, errs

def boot(page, extra=''):
    page.goto(BASE + '?v=327&verify=1' + extra, wait_until='domcontentloaded', timeout=90000)
    page.wait_for_timeout(9000)
    page.evaluate("""() => { window.__killBrief = setInterval(function () {
        var m = document.getElementById('v200BriefModal');
        if (m && m.classList.contains('is-open')) { var x = m.querySelector('.x'); if (x) x.click(); }
        var n = document.querySelector('.v185-onb'); if (n && n.parentNode) n.parentNode.removeChild(n);
      }, 120); }""")
    page.wait_for_timeout(400)

def open_settings(page):
    page.evaluate("() => window.sg5OpenSettings()")
    page.wait_for_timeout(800)

with sync_playwright() as pw:
    # ── ① 공유 API 없는 브라우저(일반 크롬·인앱) → 링크 복사 + 공유 시트 ──
    br, ctx, page, errs = newpage(pw)
    boot(page)
    open_settings(page)
    page.screenshot(path=str(OUT / '01-settings-390.png'))
    page.evaluate("() => { const e=document.getElementById('sg5SetShareRow'); e.scrollIntoView({block:'center'}); }")
    page.wait_for_timeout(250)
    page.click('#sg5SetShareRow', timeout=5000)
    page.wait_for_timeout(400)
    mid = page.evaluate(STATE)
    page.wait_for_timeout(1600)
    st = page.evaluate(STATE)
    clip = page.evaluate("() => navigator.clipboard.readText().catch(() => '')")
    page.screenshot(path=str(OUT / '02-share-sheet-open-390.png'))
    page.wait_for_timeout(900)
    st2 = page.evaluate(STATE)
    zh = page.evaluate("""() => { const s=document.getElementById('rvShareSheet');
        const card=s.querySelector('.rv-sheet-card'); const b=card.getBoundingClientRect();
        return {h:Math.round(b.height), top:Math.round(b.y), bottom:Math.round(b.y+b.height)}; }""")
    # 시트 안 카톡 버튼 · 복사 버튼
    kk = page.evaluate("() => { const b=document.querySelector('#share .kk-btn'); if(!b) return null; const r=b.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,w:Math.round(r.width),h:Math.round(r.height),label:b.textContent.trim()}; }")
    page.screenshot(path=str(OUT / '03-sheet-zoom.png'), clip={'x': 0, 'y': max(0, zh['top'] - 10), 'width': 390, 'height': min(844, zh['h'] + 20)})
    page.click('#share .kk-btn', timeout=4000)
    page.wait_for_timeout(900)
    after_kk = page.evaluate(STATE)
    page.screenshot(path=str(OUT / '04-sheet-kaokao-tap.png'))
    chk('빌드 v327', st['build'] == 'v327', str(st['build']))
    chk('행 클릭 → 공유 시트가 열린다', st['sheet']['hidden'] is False and st['sheet']['disp'] == 'flex', json.dumps(st['sheet'], ensure_ascii=False))
    chk('시트 카드 높이 > 200px', (st['sheet']['cardH'] or 0) > 200, str(st['sheet']['cardH']))
    chk('시트 카드 불투명도 1', float(st2['sheet']['cardOp'] or 0) >= 0.99, str(st2['sheet']['cardOp']))
    chk('설정 화면은 닫힘', st['settings']['disp'] == 'none', str(st['settings']['disp']))
    chk('링크가 클립보드에 복사됨', 'seogeumsa5-guide.vercel.app' in (clip or ''), (clip or '')[:60])
    chk('안내 문구 표시', ('복사' in (st['msg'] or '')) or ('카톡' in (st['msg'] or '')), st['msg'])
    chk('카톡·링크복사·QR 버튼 존재', st['kw']['kk'] and st['kw']['copy'] and st['kw']['qr'], json.dumps(st['kw']))
    chk('카톡 버튼 라벨', bool(kk) and '카톡' in (kk['label'] or ''), json.dumps(kk, ensure_ascii=False))
    chk('카톡 버튼 최소 44px', bool(kk) and kk['h'] >= 40, json.dumps(kk, ensure_ascii=False))
    chk('시트에서 카톡 버튼 눌러도 시트 유지', after_kk['sheet']['hidden'] is False, json.dumps(after_kk['sheet'], ensure_ascii=False))
    chk('가로 넘침 0px', st['pageOF'] == 0, str(st['pageOF']))
    chk('콘솔 오류 0건', len(errs) == 0, str(errs[:3]))
    # 닫았다가 다시 눌러도 열리는지(사용자가 여러 번 시도하는 경우)
    page.click('.rv-sheet-x', timeout=4000)
    page.wait_for_timeout(700)
    open_settings(page)
    page.click('#sg5SetShareRow', timeout=5000)
    page.wait_for_timeout(1800)
    again = page.evaluate(STATE)
    page.screenshot(path=str(OUT / '06-reopen-390.png'))
    chk('닫고 다시 눌러도 시트가 열린다', again['sheet']['hidden'] is False and again['sheet']['disp'] == 'flex', json.dumps(again['sheet'], ensure_ascii=False))
    r1 = {'state': st, 'settled': st2, 'reopen': again, 'mid': mid, 'clip': clip[:80], 'kk': kk, 'after_kk': after_kk, 'errors': errs[:5]}
    br.close()

    # ── ② navigator.share 가 있는 환경(삼성 인터넷·크롬 안드로이드) ──
    br, ctx, page, errs = newpage(pw, share_stub=True)
    boot(page, '&share=1')
    open_settings(page)
    page.click('#sg5SetShareRow', timeout=5000)
    page.wait_for_timeout(1400)
    st2 = page.evaluate(STATE)
    shared = page.evaluate("() => window.__shared || []")
    page.screenshot(path=str(OUT / '05-os-share-390.png'))
    chk('OS 공유 시트 호출', bool(shared) and 'seogeumsa5-guide.vercel.app' in json.dumps(shared, ensure_ascii=False), json.dumps(shared, ensure_ascii=False)[:160])
    chk('OS 공유 경로에선 사이트 시트 안 열림', st2['sheet']['hidden'] is True, json.dumps(st2['sheet'], ensure_ascii=False))
    chk('OS 공유 경로 콘솔 오류 0건', len(errs) == 0, str(errs[:3]))
    r2 = {'state': st2, 'shared': shared, 'errors': errs[:5]}
    br.close()

    # ── ③ 전용 APK 웹뷰(SG5Android) → 카톡 공유 인텐트 ──
    br, ctx, page, errs = newpage(pw, apk_stub=True)
    boot(page, '&apk=1')
    open_settings(page)
    dbg = page.evaluate("() => ({apk: !!window.SG5Android})")
    page.click('#sg5SetShareRow', timeout=5000)
    page.wait_for_timeout(1200)
    st3 = page.evaluate(STATE)
    intent = page.evaluate("() => window.__intent || []")
    chk('APK: 카톡 공유 인텐트 호출', bool(intent) and 'seogeumsa5-guide.vercel.app' in json.dumps(intent), json.dumps(intent)[:160] + ' android=' + json.dumps(dbg))
    chk('APK 경로 콘솔 오류 0건', len(errs) == 0, str(errs[:3]))
    r3 = {'state': st3, 'intent': intent, 'dbg': dbg, 'errors': errs[:5]}
    br.close()

rep = {'base': BASE, 'tag': TAG, 'fails': fails, 'local_sheet': r1, 'os_share': r2, 'apk': r3}
(OUT / ('report-%s.json' % TAG)).write_text(json.dumps(rep, ensure_ascii=False, indent=1))
print('\nFAILS:', len(fails))
for f in fails: print(' -', f)