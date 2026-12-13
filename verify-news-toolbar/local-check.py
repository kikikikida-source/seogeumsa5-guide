import os, sys, json
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/usr/lib/x86_64-linux-gnu")
sys.path.insert(0, '/workspace')
from playwright.sync_api import sync_playwright
import serve

PORT = 8912
OUT = '/workspace/seogeumsa5-site/verify-news-toolbar'
os.makedirs(OUT, exist_ok=True)
httpd = serve.start('/workspace/seogeumsa5-site', PORT)
URL = f'http://127.0.0.1:{PORT}/index.html?v=v365local'

def shot(pg, name, clip=None):
    pg.screenshot(path=f'{OUT}/{name}', clip=clip)

with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True,
                        device_scale_factor=2, service_workers='block')
    ctx.add_init_script("try{localStorage.setItem('sg5_brief_intro_v1','1');localStorage.setItem('sg5_sun3d_guide_v266','1');}catch(e){}")
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.goto(URL, wait_until='load', timeout=120000)
    pg.wait_for_timeout(5000)
    pg.evaluate("()=>{try{localStorage.removeItem('sg5_news_fs_v1');}catch(e){}}")
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(400)
    print('BUILD', pg.evaluate("()=>window.SG5_BUILD_VERSION"))

    pg.evaluate("()=>window.rvShowTab('market')")
    pg.wait_for_timeout(1200)
    pg.evaluate("()=>window.openNewsModal(1)")
    pg.wait_for_timeout(1500)

    m = pg.evaluate("""()=>{
      const card=document.getElementById('newsModalCard');
      const slide=document.querySelector('#newsFlipStage .nm-slide[data-nm-idx="1"]');
      const tools=slide.querySelector('.nm-tools');
      const metaline=slide.querySelector('.nm-metaline');
      const src=slide.querySelector('.nm-source');
      const close=card.querySelector('.news-modal-close');
      const box=slide.querySelector('.nm-points-box');
      const h=slide.querySelector('.nm-pbox-h');
      const li=slide.querySelector('.nm-points li');
      const p1=slide.querySelector('.nm-body p');
      const R=e=>{const r=e.getBoundingClientRect();return {x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1),b:+r.bottom.toFixed(1),r:+r.right.toFixed(1)};};
      const btns=[].map.call(slide.querySelectorAll('.nm-tool'),e=>{const r=e.getBoundingClientRect();return {cls:e.className,w:+r.width.toFixed(1),h:+r.height.toFixed(1),x:+r.x.toFixed(1),y:+r.y.toFixed(1),label:e.getAttribute('aria-label')};});
      return {
        oldHead: !!document.getElementById('newsAudioHead'),
        tools: tools?R(tools):null, metaline: metaline?R(metaline):null,
        src: src?{text:src.textContent, cw:src.clientWidth, sw:src.scrollWidth, r:R(src)}:null,
        close: R(close), btns:btns,
        overlapCloseTools: tools ? (R(tools).x < R(close).r && R(tools).y < R(close).b) : null,
        box: box?R(box):null, head: h?{text:h.textContent.trim(), r:R(h)}:null,
        li1: li?R(li):null, bodyFont: p1?getComputedStyle(p1).fontSize:null,
        fsStep: card.getAttribute('data-nm-fsstep'),
        pageOverflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth)
      };
    }""")
    print('METRICS390', json.dumps(m, ensure_ascii=False))
    shot(pg, 'local-01-390-light.png')
    y = pg.evaluate("""()=>Math.max(0, document.querySelector('#newsFlipStage .nm-slide[data-nm-idx="1"]').getBoundingClientRect().y)""")
    shot(pg, 'local-02-390-metarow.png', clip={'x': 0, 'y': y, 'width': 390, 'height': 240})

    # 가가 — 시트 열기
    pg.click('#newsFlipStage .nm-slide[data-nm-idx="1"] [data-nm-fs]')
    pg.wait_for_timeout(350)
    pop = pg.evaluate("""()=>{const e=document.getElementById('sg5NmFsPop');const r=e.getBoundingClientRect();
      return {open:e.classList.contains('is-open'), x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1),
              opts:[].map.call(e.querySelectorAll('.nm-fs-opt'),b=>b.textContent.trim())};}""")
    print('POP', json.dumps(pop, ensure_ascii=False))
    shot(pg, 'local-03-390-popover.png')
    pg.click('#sg5NmFsPop .nm-fs-opt[data-step="2"]')
    pg.wait_for_timeout(350)
    fs = pg.evaluate("""()=>{const card=document.getElementById('newsModalCard');
      const p=document.querySelector('#newsFlipStage .nm-slide[data-nm-idx="1"] .nm-body p');
      const li=document.querySelector('#newsFlipStage .nm-slide[data-nm-idx="1"] .nm-points li');
      return {step:card.getAttribute('data-nm-fsstep'), body:getComputedStyle(p).fontSize, li:getComputedStyle(li).fontSize,
              ls:localStorage.getItem('sg5_news_fs_v1'), popOpen:document.getElementById('sg5NmFsPop').classList.contains('is-open'),
              label:document.querySelector('#newsFlipStage .nm-slide[data-nm-idx="1"] [data-nm-fs]').getAttribute('aria-label')};}""")
    print('FS-AFTER', json.dumps(fs, ensure_ascii=False))
    shot(pg, 'local-04-390-fs-large.png')

    # 다음 기사도 같은 크기인가
    pg.evaluate("()=>window.openNewsModal(3)")
    pg.wait_for_timeout(1400)
    fs2 = pg.evaluate("""()=>{const p=document.querySelector('#newsFlipStage .nm-slide[data-nm-idx="3"] .nm-body p');
      return {body:getComputedStyle(p).fontSize, step:document.getElementById('newsModalCard').getAttribute('data-nm-fsstep')};}""")
    print('FS-OTHER-ARTICLE', json.dumps(fs2, ensure_ascii=False))

    # 공유
    pg.click('#newsFlipStage .nm-slide[data-nm-idx="3"] [data-nm-share]')
    pg.wait_for_timeout(600)
    sh = pg.evaluate("""()=>{const t=document.getElementById('sg5NmToast');return {text:t?t.textContent:null, on:t?t.classList.contains('is-on'):null,
      popOpen:document.getElementById('sg5NmFsPop')?document.getElementById('sg5NmFsPop').classList.contains('is-open'):null,
      clip:(window.__clip||null)};}""")
    print('SHARE', json.dumps(sh, ensure_ascii=False))
    shot(pg, 'local-05-390-share-toast.png')

    # 듣기
    pg.click('#newsFlipStage .nm-slide[data-nm-idx="3"] [data-news-listen]')
    pg.wait_for_timeout(900)
    au = pg.evaluate("""()=>{const b=document.querySelector('#newsFlipStage .nm-slide[data-nm-idx="3"] .nm-tool-speak');
      const mini=document.getElementById('newsAudioMini');
      return {cls:b.className, aria:b.getAttribute('aria-pressed'), label:b.getAttribute('aria-label'),
              miniHidden:mini.hidden, st:window.sg5NewsAudio?window.sg5NewsAudio.state():null};}""")
    print('AUDIO', json.dumps(au, ensure_ascii=False))
    shot(pg, 'local-06-390-listening.png')

    # 다크 모드
    pg.evaluate("()=>{localStorage.setItem('sg5_theme','dark');document.documentElement.setAttribute('data-theme','dark');}")
    pg.wait_for_timeout(500)
    shot(pg, 'local-07-390-dark.png')

    # 360 폭 + 다크
    pg.set_viewport_size({'width': 360, 'height': 800})
    pg.wait_for_timeout(800)
    m360 = pg.evaluate("""()=>{const card=document.getElementById('newsModalCard');
      const slide=document.querySelector('#newsFlipStage .nm-slide[data-nm-idx="3"]');
      const src=slide.querySelector('.nm-source'); const toolsEl=slide.querySelector('.nm-tools');
      const R=e=>{const r=e.getBoundingClientRect();return {x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1),r:+r.right.toFixed(1)};};
      return {cardW:R(card).w, tools:R(toolsEl), src:{text:src.textContent, cw:src.clientWidth, sw:src.scrollWidth},
              pageOverflow:Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth),
              boxR:R(slide.querySelector('.nm-points-box')).r,
              btns:[].map.call(slide.querySelectorAll('.nm-tool'),e=>{const r=e.getBoundingClientRect();return [+r.width.toFixed(1),+r.height.toFixed(1)];})};}""")
    print('METRICS360', json.dumps(m360, ensure_ascii=False))
    shot(pg, 'local-08-360-dark.png')
    pg.evaluate("()=>{localStorage.setItem('sg5_theme','light');document.documentElement.setAttribute('data-theme','light');}")
    pg.wait_for_timeout(400)
    shot(pg, 'local-09-360-light.png')

    # 요약본 박스 (본문 아래)
    pg.evaluate("""()=>{const s=document.querySelector('#newsFlipStage .nm-slide[data-nm-idx="3"]');s.scrollTop=s.scrollHeight;}""")
    pg.wait_for_timeout(400)
    shot(pg, 'local-10-360-summary-box.png')

    # 새로고침해도 저장된 크기 유지
    pg.reload(wait_until='load')
    pg.wait_for_timeout(4500)
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(300)
    keep = pg.evaluate("""()=>{const c=document.getElementById('newsModalCard');return {step:c.getAttribute('data-nm-fsstep'), ls:localStorage.getItem('sg5_news_fs_v1')};}""")
    print('FS-PERSIST', json.dumps(keep, ensure_ascii=False))

    print('ERRORS', json.dumps([e for e in errs if '404' not in e and '501' not in e][:6], ensure_ascii=False))
    b.close()
