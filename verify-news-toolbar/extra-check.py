import os, sys, json
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/usr/lib/x86_64-linux-gnu")
sys.path.insert(0, '/workspace')
from playwright.sync_api import sync_playwright

OUT = '/workspace/seogeumsa5-site/verify-news-toolbar'
URL = 'https://seogeumsa5-guide.vercel.app/?v=v365xl'
UA = ('Mozilla/5.0 (Linux; Android 15; SM-S948N) AppleWebKit/537.36 (KHTML, like Gecko) '
      'Chrome/131.0.0.0 Mobile Safari/537.36')

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 360, 'height': 800}, is_mobile=True, has_touch=True,
                        device_scale_factor=2, user_agent=UA, service_workers='block')
    ctx.add_init_script("try{localStorage.setItem('sg5_brief_intro_v1','1');localStorage.setItem('sg5_sun3d_guide_v266','1');}catch(e){}")
    pg = ctx.new_page()
    pg.goto(URL, wait_until='load', timeout=120000)
    pg.wait_for_timeout(6000)
    pg.keyboard.press('Escape')
    pg.evaluate("()=>window.rvShowTab('market')")
    pg.wait_for_timeout(1500)
    pg.evaluate("()=>window.openNewsModal(1)")
    pg.wait_for_timeout(1500)
    # 시트를 360 에서 열어 본다
    pg.click('#newsFlipStage .nm-slide[data-nm-idx="1"] [data-nm-fs]')
    pg.wait_for_timeout(400)
    print('POP360', pg.evaluate("""()=>{const e=document.getElementById('sg5NmFsPop');const r=e.getBoundingClientRect();
      return {x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1),open:e.classList.contains('is-open')};}"""))
    pg.screenshot(path=OUT+'/live-12-360-popover.png')
    pg.click('#sg5NmFsPop .nm-fs-opt[data-step="3"]')
    pg.wait_for_timeout(500)
    xl = pg.evaluate("""()=>{const p=document.querySelector('#newsFlipStage .nm-slide[data-nm-idx="1"] .nm-body p');
      const slide=document.querySelector('#newsFlipStage .nm-slide[data-nm-idx="1"]');
      return {step:document.getElementById('newsModalCard').getAttribute('data-nm-fsstep'),
              body:getComputedStyle(p).fontSize,
              slideOverflowX: slide.scrollWidth - slide.clientWidth,
              pageOverflow: Math.max(0, document.documentElement.scrollWidth-document.documentElement.clientWidth),
              ls:localStorage.getItem('sg5_news_fs_v1')};}""")
    print('XL360', json.dumps(xl, ensure_ascii=False))
    pg.screenshot(path=OUT+'/live-13-360-xlarge.png')
    # 작게도 한 번
    pg.click('#newsFlipStage .nm-slide[data-nm-idx="1"] [data-nm-fs]')
    pg.wait_for_timeout(350)
    pg.click('#sg5NmFsPop .nm-fs-opt[data-step="0"]')
    pg.wait_for_timeout(400)
    print('SMALL', pg.evaluate("""()=>{const p=document.querySelector('#newsFlipStage .nm-slide[data-nm-idx="1"] .nm-body p');
      return {step:document.getElementById('newsModalCard').getAttribute('data-nm-fsstep'), body:getComputedStyle(p).fontSize};}"""))
    pg.screenshot(path=OUT+'/live-14-360-small.png')
    # 보통으로 되돌려 둔다
    pg.evaluate("()=>{localStorage.setItem('sg5_news_fs_v1','1');}")
    b.close()
