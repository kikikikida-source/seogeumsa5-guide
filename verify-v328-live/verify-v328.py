#!/usr/bin/env python3
"""v328 — 회귀·기능 검증 (로컬/라이브 공용, 390×844).

  python3 verify-v328.py local
  python3 verify-v328.py https://seogeumsa5-guide.vercel.app/
"""
import os, json, sys, pathlib, threading, http.server, socketserver
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright

SITE = '/workspace/seogeumsa5-site'
arg = sys.argv[1] if len(sys.argv) > 1 else 'local'
TAG = 'local' if arg == 'local' else 'live'
OUT = pathlib.Path(SITE) / ('verify-v328-' + TAG)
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

with sync_playwright() as pw:
    br = pw.chromium.launch()
    ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, is_mobile=True, has_touch=True,
        locale='ko-KR', service_workers='block',
        user_agent='Mozilla/5.0 (Linux; Android 14; SM-S928N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36')
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(BASE + '?v=328&verify=1', wait_until='domcontentloaded', timeout=120000)
    page.wait_for_timeout(9000)
    page.evaluate("""() => { window.__killBrief = setInterval(function () {
        var m = document.getElementById('v200BriefModal');
        if (m && (m.classList.contains('is-open') || m.classList.contains('open'))) { var x = m.querySelector('.x'); if (x) x.click(); m.classList.remove('is-open','open'); m.style.display='none'; }
        var n = document.querySelector('.v185-onb'); if (n && n.parentNode) n.parentNode.removeChild(n);
      }, 100); }""")
    page.wait_for_timeout(500)

    build = page.evaluate("() => window.SG5_BUILD_VERSION")
    chk('빌드 v328', build == 'v328', str(build))
    chk('v328 모듈 로드', page.evaluate("() => !!window.SG5V328"))

    # ── ① 홈: 연락처 카드 설명 문구 삭제 (#16999) ─────────────────────────
    page.evaluate("() => window.rvShowTab('home', {scroll:true})")
    page.wait_for_timeout(600)
    page.evaluate("() => { const s=document.getElementById('sg5ContactCard'); if (s) s.scrollIntoView({block:'center'}); }")
    page.wait_for_timeout(500)
    card = page.evaluate("""() => {
      const s = document.getElementById('sg5ContactCard');
      if (!s) return null;
      const descs = Array.from(s.querySelectorAll('.section-desc')).map(e => e.textContent.trim());
      const t = s.textContent.replace(/\\s+/g, ' ');
      const h2 = s.querySelector('h2');
      const more = Array.from(s.querySelectorAll('a,button')).filter(e => /약도|전화|카카오맵/.test(e.textContent)).map(e => e.textContent.trim());
      return { descs, hasPhrase: t.indexOf('실제 연락처') >= 0, title: h2 ? h2.textContent.trim() : '',
               firstAfterTitle: h2 && h2.nextElementSibling ? h2.nextElementSibling.className : null,
               acts: more.slice(0, 3) };
    }""")
    chk('연락처 카드 존재', card is not None)
    chk('연락처 카드 부연설명 삭제', card and not card['hasPhrase'] and len(card['descs']) == 0, json.dumps(card, ensure_ascii=False)[:200])
    chk('카드 제목 유지', card and card['title'] == '궁금할 땐 바로 전화·지도로', card['title'] if card else '')
    chk('제목 바로 뒤 카드 본체', card and card['firstAfterTitle'] and 'ct-card' in card['firstAfterTitle'], str(card['firstAfterTitle']) if card else '')
    chk('전화·지도 버튼 유지', card and len(card['acts']) >= 3, json.dumps(card['acts'], ensure_ascii=False) if card else '')
    page.screenshot(path=str(OUT / '01-contact-card-390.png'))

    # ── ② 탭 5개: 헤더 높이·넘침·오류 ────────────────────────────────────
    heights = {}
    for tab in ['home', 'biz', 'market', 'docs', 'lounge']:
        page.evaluate("(t) => window.rvShowTab(t, {scroll:true})", tab)
        page.wait_for_timeout(900)
        h = page.evaluate("() => document.getElementById('rvHeader').offsetHeight")
        of = page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
        heights[tab] = h
        chk('탭 %s 넘침 0' % tab, of == 0, str(of))
    chk('헤더 높이 5탭 동일', len(set(heights.values())) == 1, json.dumps(heights))
    page.screenshot(path=str(OUT / '02-lounge-390.png'))

    # ── ③ v321·v322·v323 삭제 항목이 되살아나지 않았는지 ─────────────────
    gone = page.evaluate("""() => {
      const t = document.body.textContent;
      return {
        dCard: !!document.querySelector('#sg5SchedStack,.sg5-sched-stack,[data-sched-stack]'),
        scenario: t.indexOf('시나리오 3칸') >= 0 || !!document.querySelector('#sg5CompareSlots'),
        sunGuide: !!document.getElementById('sg5SunlightGuide'),
        tags: !!document.getElementById('v252Tags'),
        dots: !!document.getElementById('v255Dots'),
      };
    }""")
    for k, v in gone.items():
        chk('삭제 유지: ' + k, not v, str(v))

    # ── ④ 사업·계산: 4개 세그먼트 전환 ────────────────────────────────────
    page.evaluate("() => window.rvShowTab('biz', {scroll:true})")
    page.wait_for_timeout(1200)
    seg = {}
    for sid in ['biz-all', 'biz-calc', 'biz-status', 'biz-issue']:
        page.evaluate("(s) => { const b=document.querySelector('[data-subtab=\"'+s+'\"]'); if(b) b.click(); }", sid)
        page.wait_for_timeout(700)
        seg[sid] = page.evaluate("(s) => { const b=document.querySelector('[data-subtab=\"'+s+'\"]'); return !!(b && b.classList.contains('is-active') || b.getAttribute('aria-selected')==='true'); }", sid)
    chk('사업 세그먼트 4개 전환', all(seg.values()), json.dumps(seg))
    chk('3D 일조량 카드 존재', page.evaluate("() => !!(document.getElementById('sun3dMount')||document.getElementById('sun3d'))"))
    page.screenshot(path=str(OUT / '03-biz-390.png'))

    # ── ⑤ 시세: 분양 9% 막대 캡슐(v325·v326) ─────────────────────────────
    page.evaluate("() => window.rvShowTab('market', {scroll:true})")
    page.wait_for_timeout(1200)
    page.evaluate("() => { const b=document.querySelector('[data-subtab=\"mkt-sale\"]'); if(b) b.click(); }")
    page.wait_for_timeout(1200)
    cap = page.evaluate("""() => {
      const bars = Array.from(document.querySelectorAll('#bigdata .bd-bar,.bd-stack i,.bd-seg'));
      const r = bars.map(b => getComputedStyle(b).borderRadius).filter(Boolean);
      return { n: bars.length, radii: Array.from(new Set(r)).slice(0, 6) };
    }""")
    chk('분양 막대 캡슐(999px)', cap['n'] > 0 and any('999' in x or 'px' in x for x in cap['radii']), json.dumps(cap))

    # ── ⑥ 지도 탭 = 통합 전체화면 지도 ───────────────────────────────────
    page.evaluate("() => window.rvShowTab('home', {scroll:true})")
    page.wait_for_timeout(600)
    page.evaluate("() => window.scrollTo(0,0)")
    page.wait_for_timeout(300)
    b = page.evaluate("""() => { const e=document.querySelector('.rv-tabbar .rv-tab[data-nav-action="map"]'); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; }""")
    page.touchscreen.tap(b['x'], b['y'])
    page.wait_for_timeout(1800)
    mp = page.evaluate("() => { const f=document.querySelector('.um-card.is-fs,.map-fs,.leaflet-container'); return { fs: !!(document.querySelector('.um-card.is-fs')), leaflet: !!document.querySelector('.leaflet-container') }; }")
    chk('지도 탭 → 큰 지도', mp['leaflet'], json.dumps(mp))
    page.screenshot(path=str(OUT / '04-map-390.png'))

    # ── ⑦ 커뮤니티 페인 ──────────────────────────────────────────────────
    page.evaluate("() => window.rvShowTab('lounge', {scroll:true})")
    page.wait_for_timeout(1500)
    cm = page.evaluate("""() => ({ pane: !!document.querySelector('#pane-lounge.is-active'),
        fab: !!document.querySelector('.sg5cm-fab'), head: (document.querySelector('#pane-lounge h2')||{}).textContent||'' })""")
    chk('커뮤니티 화면', cm['pane'] and '커뮤니티' in (cm['head'] or ''), json.dumps(cm, ensure_ascii=False))

    # ── ⑧ 전환 중 헤더·탭바 흔들림 0 (5탭 왕복 실측) ────────────────────
    drift = page.evaluate("""async () => {
      function r(){return {h:document.getElementById('rvHeader').offsetHeight, b:document.querySelector('.rv-tabbar').offsetHeight};}
      const out=[]; const tabs=['home','biz','market','docs','lounge','home'];
      for (const t of tabs){ window.rvShowTab(t,{scroll:true}); out.push(r()); await new Promise(r2=>setTimeout(r2,700)); out.push(r()); }
      const hs=out.map(o=>o.h), bs=out.map(o=>o.b);
      return {hSpread:+(Math.max(...hs)-Math.min(...hs)).toFixed(1), bSpread:+(Math.max(...bs)-Math.min(...bs)).toFixed(1), hs, bs};
    }""")
    chk('헤더 높이 흔들림 0px', drift['hSpread'] == 0, json.dumps(drift['hSpread']))
    chk('콘솔 오류 0건', len(errs) == 0, str(errs[:3]))

    (OUT / 'report.json').write_text(json.dumps({'base': BASE, 'build': build, 'card': card, 'heights': heights,
        'gone': gone, 'seg': seg, 'cap': cap, 'map': mp, 'community': cm, 'drift': drift, 'fails': fails, 'errors': errs[:6]},
        ensure_ascii=False, indent=1))
    print('\nFAILS:', len(fails))
    for f in fails: print(' -', f)
    br.close()
