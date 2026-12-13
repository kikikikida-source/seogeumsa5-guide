import os, sys, json
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/usr/lib/x86_64-linux-gnu")
sys.path.insert(0, '/workspace')
from playwright.sync_api import sync_playwright

OUT = '/workspace/seogeumsa5-site/verify-news-toolbar'
URL = 'https://seogeumsa5-guide.vercel.app/?v=v365live'
UA = ('Mozilla/5.0 (Linux; Android 15; SM-S948N) AppleWebKit/537.36 (KHTML, like Gecko) '
      'Chrome/131.0.0.0 Mobile Safari/537.36')

def shot(pg, name, clip=None):
    pg.screenshot(path=f'{OUT}/{name}', clip=clip)

with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True,
                        device_scale_factor=2, user_agent=UA, service_workers='block')
    ctx.add_init_script("try{localStorage.setItem('sg5_brief_intro_v1','1');localStorage.setItem('sg5_sun3d_guide_v266','1');}catch(e){}")
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.goto(URL, wait_until='load', timeout=120000)
    pg.wait_for_timeout(6000)
    pg.evaluate("()=>{try{localStorage.removeItem('sg5_news_fs_v1');}catch(e){}}")
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(500)
    print('BUILD', pg.evaluate("()=>window.SG5_BUILD_VERSION"))
    print('API', pg.evaluate("()=>fetch('/api/news-health').then(r=>r.status).catch(()=>-1)"))
    pg.evaluate("()=>window.rvShowTab('market')")
    pg.wait_for_timeout(1500)
    pg.evaluate("()=>window.openNewsModal(1)")
    pg.wait_for_timeout(1600)

    m = pg.evaluate("""()=>{
      const card=document.getElementById('newsModalCard');
      const slide=document.querySelector('#newsFlipStage .nm-slide[data-nm-idx="1"]');
      const tools=slide.querySelector('.nm-tools');
      const metaline=slide.querySelector('.nm-metaline');
      const src=slide.querySelector('.nm-source');
      const close=card.querySelector('.news-modal-close');
      const box=slide.querySelector('.nm-points-box');
      const h=slide.querySelector('.nm-pbox-h');
      const R=e=>{const r=e.getBoundingClientRect();return {x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1),r:+r.right.toFixed(1),b:+r.bottom.toFixed(1)};};
      return {
        oldHead: !!document.getElementById('newsAudioHead'),
        close:R(close), tools:tools?R(tools):null, metaline:metaline?R(metaline):null,
        src:src?{text:src.textContent,cw:src.clientWidth,sw:src.scrollWidth}:null,
        headLabel: h?h.textContent.trim():null,
        btns:[].map.call(slide.querySelectorAll('.nm-tool'),e=>{const r=e.getBoundingClientRect();return {cls:e.className.replace('nm-tool ',''),w:+r.width.toFixed(1),h:+r.height.toFixed(1),x:+r.x.toFixed(1),label:e.getAttribute('aria-label')};}),
        pageOverflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth)
      };
    }""")
    print('LIVE390', json.dumps(m, ensure_ascii=False))
    shot(pg, 'live-01-390-light.png')
    y = pg.evaluate("""()=>Math.max(0, document.querySelector('#newsFlipStage .nm-slide[data-nm-idx="1"]').getBoundingClientRect().y)""")
    shot(pg, 'live-02-390-metarow.png', clip={'x': 0, 'y': y, 'width': 390, 'height': 250})

    # 가가
    pg.click('#newsFlipStage .nm-slide[data-nm-idx="1"] [data-nm-fs]')
    pg.wait_for_timeout(400)
    shot(pg, 'live-03-390-popover.png')
    pg.click('#sg5NmFsPop .nm-fs-opt[data-step="2"]')
    pg.wait_for_timeout(400)
    fs = pg.evaluate("""()=>{const p=document.querySelector('#newsFlipStage .nm-slide[data-nm-idx="1"] .nm-body p');
      return {step:document.getElementById('newsModalCard').getAttribute('data-nm-fsstep'), body:getComputedStyle(p).fontSize, ls:localStorage.getItem('sg5_news_fs_v1')};}""")
    print('LIVE-FS', json.dumps(fs, ensure_ascii=False))
    shot(pg, 'live-04-390-fs-large.png')

    # 공유 (헤드리스 크롬엔 navigator.share 가 없다 → 클립보드 + 한 줄 알림)
    pg.click('#newsFlipStage .nm-slide[data-nm-idx="1"] [data-nm-share]')
    pg.wait_for_timeout(700)
    sh = pg.evaluate("""()=>{const t=document.getElementById('sg5NmToast');return {text:t?t.textContent:null,on:t?t.classList.contains('is-on'):null,share:typeof navigator.share};}""")
    print('LIVE-SHARE', json.dumps(sh, ensure_ascii=False))
    shot(pg, 'live-05-390-share-toast.png')

    # 듣기 — 라이브 /api/tts 로 진짜 소리
    pg.click('#newsFlipStage .nm-slide[data-nm-idx="1"] [data-news-listen]')
    pg.wait_for_timeout(6500)
    au = pg.evaluate("""()=>{const b=document.querySelector('#newsFlipStage .nm-slide[data-nm-idx="1"] .nm-tool-speak');
      const mini=document.getElementById('newsAudioMini');
      return {cls:b.className, aria:b.getAttribute('aria-pressed'), label:b.getAttribute('aria-label'),
              miniHidden:mini.hidden, st:window.sg5NewsAudio?window.sg5NewsAudio.state():null};}""")
    print('LIVE-AUDIO', json.dumps(au, ensure_ascii=False))
    barov = pg.evaluate("""()=>{const bar=document.getElementById('newsAudioMini');
      const close=document.querySelector('#newsModalCard .news-modal-close');
      const R=e=>{const r=e.getBoundingClientRect();return {x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),r:+r.right.toFixed(1),b:+r.bottom.toFixed(1)};};
      return {bar:R(bar), close:R(close), scroll:[bar.scrollWidth,bar.clientWidth], overlap:R(bar).r > R(close).x && R(bar).y < R(close).b};}""")
    print('LIVE-BAR', json.dumps(barov, ensure_ascii=False))
    shot(pg, 'live-06-390-listening.png')
    # 일시정지
    pg.click('#newsFlipStage .nm-slide[data-nm-idx="1"] [data-news-listen]')
    pg.wait_for_timeout(600)
    au2 = pg.evaluate("""()=>{const b=document.querySelector('#newsFlipStage .nm-slide[data-nm-idx="1"] .nm-tool-speak');
      const mini=document.getElementById('newsAudioMini');return {cls:b.className, label:b.getAttribute('aria-label'), miniHidden:mini.hidden, st:window.sg5NewsAudio.state()};}""")
    print('LIVE-PAUSED', json.dumps(au2, ensure_ascii=False))
    shot(pg, 'live-07-390-paused.png')
    pg.evaluate("()=>{try{window.sg5NewsAudio&&document.getElementById('newsAudioStop').click();}catch(e){}}")
    pg.wait_for_timeout(400)

    # 다크
    pg.evaluate("()=>{localStorage.setItem('sg5_theme','dark');document.documentElement.setAttribute('data-theme','dark');}")
    pg.wait_for_timeout(600)
    shot(pg, 'live-08-390-dark.png')

    # 360 다크 / 라이트
    pg.set_viewport_size({'width': 360, 'height': 800})
    pg.wait_for_timeout(800)
    m360 = pg.evaluate("""()=>{const slide=document.querySelector('#newsFlipStage .nm-slide[data-nm-idx="1"]');
      const src=slide.querySelector('.nm-source'); const tools=slide.querySelector('.nm-tools');
      const R=e=>{const r=e.getBoundingClientRect();return {x:+r.x.toFixed(1),w:+r.width.toFixed(1),r:+r.right.toFixed(1),h:+r.height.toFixed(1)};};
      return {tools:R(tools), src:{cw:src.clientWidth,sw:src.scrollWidth,text:src.textContent},
              pageOverflow:Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth),
              btns:[].map.call(slide.querySelectorAll('.nm-tool'),e=>{const r=e.getBoundingClientRect();return [+r.width.toFixed(1),+r.height.toFixed(1)];})};}""")
    print('LIVE360', json.dumps(m360, ensure_ascii=False))
    shot(pg, 'live-09-360-dark.png')
    pg.evaluate("()=>{localStorage.setItem('sg5_theme','light');document.documentElement.setAttribute('data-theme','light');}")
    pg.wait_for_timeout(500)
    shot(pg, 'live-10-360-light.png')
    # 요약본 박스
    pg.evaluate("""()=>{const s=document.querySelector('#newsFlipStage .nm-slide[data-nm-idx="1"]');s.scrollTop=s.scrollHeight;}""")
    pg.wait_for_timeout(500)
    shot(pg, 'live-11-360-summary.png')

    print('ERRORS', json.dumps([e for e in errs][:6], ensure_ascii=False))
    b.close()
