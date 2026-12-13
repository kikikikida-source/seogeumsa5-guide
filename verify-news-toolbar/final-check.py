import os, sys, json
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/usr/lib/x86_64-linux-gnu")
sys.path.insert(0, '/workspace')
from playwright.sync_api import sync_playwright

OUT = '/workspace/seogeumsa5-site/verify-news-toolbar'
URL = 'https://seogeumsa5-guide.vercel.app/?v=v365final'
UA = ('Mozilla/5.0 (Linux; Android 15; SM-S948N) AppleWebKit/537.36 (KHTML, like Gecko) '
      'Chrome/131.0.0.0 Mobile Safari/537.36')

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True,
                        device_scale_factor=2, user_agent=UA, service_workers='block')
    ctx.add_init_script("try{localStorage.setItem('sg5_brief_intro_v1','1');localStorage.setItem('sg5_sun3d_guide_v266','1');}catch(e){}")
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(URL, wait_until='load', timeout=120000)
    pg.wait_for_timeout(6000)
    pg.keyboard.press('Escape')
    print('BUILD', pg.evaluate("()=>window.SG5_BUILD_VERSION"))
    pg.evaluate("()=>window.rvShowTab('market')")
    pg.wait_for_timeout(1500)
    pg.evaluate("()=>window.openNewsModal(0)")
    pg.wait_for_timeout(1500)
    rep = pg.evaluate("""()=>{
      const out={slides:0, tools:0, speak:0, fs:0, share:0, label:0, boxHidden:0, boxShown:0, imgShare:0, oldHead:!!document.getElementById('newsAudioHead')};
      const slides=document.querySelectorAll('#newsFlipStage .nm-slide');
      out.slides=slides.length;
      slides.forEach(s=>{
        if(s.querySelector('.nm-tools')) out.tools++;
        if(s.querySelector('.nm-tool-speak')) out.speak++;
        if(s.querySelector('[data-nm-fs]')) out.fs++;
        if(s.querySelector('[data-nm-share]')) out.share++;
        if(s.querySelector('.nm-pbox-h')) out.label++;
        const box=s.querySelector('.nm-points-box');
        if(box){ box.hidden ? out.boxHidden++ : out.boxShown++; }
        if(s.querySelector('.nm-share-img')) out.imgShare++;
      });
      return out;
    }""")
    print('SLIDES', json.dumps(rep, ensure_ascii=False))
    pg.screenshot(path=OUT+'/live-15-final-390.png')
    print('ERRORS', json.dumps(errs[:5], ensure_ascii=False))
    b.close()
