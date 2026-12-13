import os, asyncio, json, sys
os.environ['LD_LIBRARY_PATH'] = ('/workspace/.local/lib/chromedeps2/usr/lib/x86_64-linux-gnu:'
 '/workspace/.local/lib/chromedeps2/lib/x86_64-linux-gnu:'
 '/workspace/.local/chromedeps/root/usr/lib/x86_64-linux-gnu:' + os.environ.get('LD_LIBRARY_PATH',''))
from playwright.async_api import async_playwright

URL = "http://127.0.0.1:8819/index.html#news"
SHOT = "verify-v350"

async def run():
    errs, cons = [], []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 402, "height": 874}, device_scale_factor=2,
                                  is_mobile=True, has_touch=True,
                                  permissions=["clipboard-read", "clipboard-write"])
        pg = await ctx.new_page()
        pg.on("console", lambda m: cons.append((m.type, m.text[:300])))
        pg.on("pageerror", lambda e: errs.append(str(e)[:400]))
        await pg.goto(URL, wait_until="domcontentloaded", timeout=60000)
        for _ in range(24):
            await pg.wait_for_timeout(500)
            if await pg.evaluate("() => !!document.querySelector('#sg5ComicCard')"):
                break
        await pg.wait_for_timeout(1200)

        info = await pg.evaluate("""() => {
          const c = document.getElementById('sg5ComicCard');
          const paper = document.getElementById('newsPaperRoot');
          return {
            card: !!c,
            inPaper: c ? !!c.closest('#newsPaperRoot') : null,
            kick: c ? (c.querySelector('.sg5cc-kick')||{}).textContent : null,
            title: c ? (c.querySelector('.sg5cc-h')||{}).textContent : null,
            tag: c ? (c.querySelector('.sg5cc-tagchip')||{}).textContent : null,
            thumbW: c ? (c.querySelector('img')||{}).naturalWidth : null,
            paperKids: paper ? [...paper.children].slice(0,3).map(x=>x.className||x.id) : null,
            episodes: window.sg5Comic ? window.sg5Comic.episodes().map(e=>({ep:e.ep,panels:e.panels,topic:e.topic,img:e.image})) : null,
            wxshare: !!window.sg5WxShare
          };
        }""")
        print("CARD", json.dumps(info, ensure_ascii=False))
        await pg.screenshot(path=SHOT + "/01-newspaper-light.png")
        card = await pg.query_selector("#sg5ComicCard button")
        if card:
            await card.screenshot(path=SHOT + "/02-card-light.png")
            await card.click()
        await pg.wait_for_timeout(900)
        v = await pg.evaluate("""() => {
          const m = document.getElementById('sg5ComicModal');
          const im = document.getElementById('sg5ComicImg');
          const sc = m ? m.querySelector('.sg5cc-scroll') : null;
          const rel = document.getElementById('sg5ComicRel');
          return {
            open: m ? m.classList.contains('is-open') : null,
            meta: (document.getElementById('sg5ComicMeta')||{}).textContent,
            ep: (document.getElementById('sg5ComicEp')||{}).textContent,
            tags: [...(document.getElementById('sg5ComicTags')||{children:[]}).children].map(e=>e.textContent),
            imgNat: im ? [im.naturalWidth, im.naturalHeight] : null,
            imgBox: im ? [Math.round(im.getBoundingClientRect().width), Math.round(im.getBoundingClientRect().height)] : null,
            scrollH: sc ? [sc.scrollHeight, sc.clientHeight, sc.scrollWidth, sc.clientWidth] : null,
            rel: rel ? {hidden: rel.hidden, q: (rel.querySelector('.sg5cc-rel-q')||{}).textContent, id: rel.getAttribute('data-sg5cc-rel')} : null,
            count: (document.getElementById('sg5ComicCount')||{}).textContent
          };
        }""")
        print("VIEWER", json.dumps(v, ensure_ascii=False))
        await pg.screenshot(path=SHOT + "/03-viewer-6cut-top.png")
        await pg.evaluate("() => { const sc=document.querySelector('#sg5ComicModal .sg5cc-scroll'); sc.scrollTop = sc.scrollHeight; }")
        await pg.wait_for_timeout(400)
        await pg.screenshot(path=SHOT + "/04-viewer-6cut-bottom.png")

        # 함께 공유 시트 — 문구에 전국 날씨가 들어갔는지
        await pg.evaluate("() => { const sc=document.querySelector('#sg5ComicModal .sg5cc-scroll'); sc.scrollTop=0; }")
        await pg.click("[data-sg5cc-both]")
        await pg.wait_for_timeout(2500)
        sheet = await pg.evaluate("""() => ({open: document.getElementById('sg5ComicShare').classList.contains('is-open'),
            text: (document.getElementById('sg5ComicTa')||{}).value || ''})""")
        print("SHEET_OPEN", sheet["open"])
        print("SHEET_TEXT>>>\n" + sheet["text"] + "\n<<<")
        await pg.screenshot(path=SHOT + "/05-share-sheet.png")
        await pg.click("[data-sg5cc-sheet-close]")
        await pg.wait_for_timeout(300)
        await pg.click("[data-sg5cc-close]")
        await pg.wait_for_timeout(500)

        # 관련 1분 상식 — 뷰어 안에서 펼쳐 읽고, 상식 코너로 이동
        await pg.evaluate("() => window.sg5Comic.open(0)")
        await pg.wait_for_timeout(700)
        await pg.click("#sg5ComicRel")
        await pg.wait_for_timeout(500)
        box = await pg.evaluate("""() => { const b=document.getElementById('sg5ComicLbox');
          return {hidden: b.hidden, q: (b.querySelector('.sg5cc-lq')||{}).textContent,
                  points: [...b.querySelectorAll('.sg5cc-lul li')].length,
                  src: (b.querySelector('.sg5cc-lsrc')||{}).textContent,
                  aria: document.getElementById('sg5ComicRel').getAttribute('aria-expanded')}; }""")
        print("LESSON_BOX", json.dumps(box, ensure_ascii=False))
        await pg.evaluate("() => { const sc=document.querySelector('#sg5ComicModal .sg5cc-scroll'); sc.scrollTop = sc.scrollHeight; }")
        await pg.wait_for_timeout(400)
        await pg.screenshot(path=SHOT + "/06a-viewer-lesson-box.png")
        await pg.click("[data-sg5cc-goto-lesson]")
        await pg.wait_for_timeout(1900)
        jump = await pg.evaluate("""() => {
          const hit = document.querySelector('.sg5cc-hit');
          const rect = hit ? hit.getBoundingClientRect() : null;
          const sec = document.getElementById('lesson');
          return {disp: sec ? getComputedStyle(sec).display : null, tab: document.body.getAttribute('data-rv-tab'),
                  y: Math.round(window.pageYOffset), hit: hit ? (hit.className||'') : null,
                  viewTop: rect ? Math.round(rect.top) : null,
                  secTop: sec ? Math.round(sec.getBoundingClientRect().top) : null,
                  modalOpen: document.getElementById('sg5ComicModal').classList.contains('is-open')};
        }""")
        print("LESSON_JUMP", json.dumps(jump, ensure_ascii=False))
        await pg.screenshot(path=SHOT + "/06b-lesson-section.png")

        # 상식 카드의 [만화로 보기] → 만화 뷰어
        chipInfo = await pg.evaluate("""() => {
          const all = [...document.querySelectorAll('[data-sg5cc-comic]')];
          return {n: all.length, texts: all.slice(0,4).map(b=>b.textContent), idx: all[0]?all[0].getAttribute('data-sg5cc-comic'):null};
        }""")
        print("LESSON_CHIPS", json.dumps(chipInfo, ensure_ascii=False))
        chip = await pg.query_selector(".dl-arch-item.is-open [data-sg5cc-comic]") or await pg.query_selector(".dl-card [data-sg5cc-comic]") or await pg.query_selector("[data-sg5cc-comic]")
        if chip:
            await chip.click()
            await pg.wait_for_timeout(900)
            back = await pg.evaluate("""() => ({open: document.getElementById('sg5ComicModal').classList.contains('is-open'),
                meta: (document.getElementById('sg5ComicMeta')||{}).textContent,
                ep: (document.getElementById('sg5ComicEp')||{}).textContent})""")
            print("CHIP_TO_VIEWER", json.dumps(back, ensure_ascii=False))
            await pg.screenshot(path=SHOT + "/07-chip-opens-comic.png")
            await pg.click("[data-sg5cc-close]")
            await pg.wait_for_timeout(400)

        # 1화로 넘기기
        await pg.evaluate("() => window.sg5Comic.open(0)")
        await pg.wait_for_timeout(600)
        await pg.click("[data-sg5cc-prev]")
        await pg.wait_for_timeout(700)
        ep1 = await pg.evaluate("""() => ({meta: (document.getElementById('sg5ComicMeta')||{}).textContent,
            imgNat: (()=>{const i=document.getElementById('sg5ComicImg'); return [i.naturalWidth,i.naturalHeight];})(),
            nextDisabled: document.querySelector('[data-sg5cc-next]').disabled,
            prevDisabled: document.querySelector('[data-sg5cc-prev]').disabled})""")
        print("EP1", json.dumps(ep1, ensure_ascii=False))
        await pg.screenshot(path=SHOT + "/08-viewer-4cut-ep1.png")
        await pg.click("[data-sg5cc-close]")
        await pg.wait_for_timeout(400)

        # 신문 텍스트 복사 — clipboard 가로채기
        copy = await pg.evaluate("""async () => {
          let got = '';
          const orig = navigator.clipboard.writeText.bind(navigator.clipboard);
          navigator.clipboard.writeText = (t) => { got = t; return Promise.resolve(); };
          window.sg5CopyNewsText(null);
          await new Promise(r => setTimeout(r, 6000));
          navigator.clipboard.writeText = orig;
          return got;
        }""")
        print("NEWS_COPY>>>\n" + (copy or "") + "\n<<<")
        await pg.screenshot(path=SHOT + "/09-news-copy-status.png")

        # 다크
        await pg.evaluate("() => { document.documentElement.setAttribute('data-theme','dark'); }")
        await pg.wait_for_timeout(600)
        await pg.evaluate("() => window.sg5Comic.open(0)")
        await pg.wait_for_timeout(800)
        await pg.screenshot(path=SHOT + "/10-dark-viewer.png")
        await pg.click("[data-sg5cc-both]")
        await pg.wait_for_timeout(2200)
        await pg.screenshot(path=SHOT + "/11-dark-share-sheet.png")
        await pg.click("[data-sg5cc-sheet-close]")
        await pg.click("[data-sg5cc-close]")
        await pg.wait_for_timeout(500)
        await pg.evaluate("() => { document.documentElement.setAttribute('data-theme','light'); }")
        await pg.wait_for_timeout(400)
        await pg.screenshot(path=SHOT + "/12-dark-off.png")

        print("ERRORS", json.dumps(errs, ensure_ascii=False))
        print("CONSOLE_ERR", json.dumps([c for c in cons if c[0] in ("error",)][:10], ensure_ascii=False))
        await b.close()

asyncio.run(run())
