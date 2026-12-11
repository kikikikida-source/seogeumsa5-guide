#!/usr/bin/env python3
"""v310 로컬 확인 — ① 단지정보 카드 삭제 + 핵심 수치에 안전마진
② A4 한 장 요약 없음 ③ 단톡방 1장 요약 없음 ④ 상단 요약 알약 없음
⑤ 태그 카드 클릭 → 확인 화면 이동. 390×844.
"""
import functools, http.server, json, pathlib, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "verify-v310-live"
OUT.mkdir(parents=True, exist_ok=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    h = functools.partial(Quiet, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(("127.0.0.1", 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, "http://127.0.0.1:%d/index.html" % srv.server_address[1]


rep = {}

with sync_playwright() as pw:
    httpd, url = serve()
    time.sleep(0.4)
    b = pw.chromium.launch(args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    pg = ctx.new_page()
    pg.add_init_script("try{localStorage.setItem('sg5_brief_intro_v1','1');}catch(e){}")
    errs, cerrs, fails = [], [], []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.on("console", lambda m: cerrs.append(m.text[:200]) if m.type == "error" else None)
    pg.on("response", lambda r: fails.append("HTTP%d %s" % (r.status, r.url[:90])) if r.status >= 400 else None)
    pg.goto(url, wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_timeout(9000)

    # ① 단지 정보 카드 / 핵심 수치 안전마진
    print("--- 1) stats", flush=True)
    rep["stats"] = pg.evaluate("""() => {
      const home = document.getElementById('pane-home');
      const an = document.querySelector('#pane-home .an-stats');
      const cards = [...document.querySelectorAll('#apNumbers .ap-card')];
      const margin = cards.find(c => (c.querySelector('.ap-tag')||{}).textContent === '예상 안전마진');
      const mr = margin ? margin.getBoundingClientRect() : null;
      return {
        anStatsInDom: !!an,
        text숫자로보기: (home.innerText || '').includes('숫자로 보기'),
        cards: cards.length,
        tags: cards.map(c => (c.querySelector('.ap-tag')||{}).textContent),
        margin: margin ? {
          num: (margin.querySelector('.ap-num')||{}).textContent,
          line: (margin.querySelector('.ap-line')||{}).textContent,
          w: Math.round(mr.width), h: Math.round(mr.height),
          gridColumn: getComputedStyle(margin).gridColumn,
          color: getComputedStyle(margin.querySelector('.ap-num')).color
        } : null,
        idHolder: !!(document.getElementById('v250SpecMargin') && document.getElementById('v250SpecMarginSub')),
        ov: document.documentElement.scrollWidth - innerWidth
      };
    }""")
    pg.evaluate("() => { const s = document.getElementById('apNumbers'); if (s) s.scrollIntoView({block:'center'}); }")
    pg.wait_for_timeout(900)
    pg.screenshot(path=str(OUT / "1-core-stats.png"))

    # ② A4 / ③ share card
    rep["removed"] = pg.evaluate("""() => {
      const home = document.getElementById('pane-home');
      const t = home.innerText || '';
      return {
        a4: !!document.getElementById('sg5A4Brief'),
        a4Text: t.includes('A4 한 장 요약') || t.includes('총회·사무실 배포용'),
        share: !!document.getElementById('sg5ShareCard'),
        shareText: t.includes('단톡방 1장 요약') || (t.includes('오늘 내용, 이미지 한 장으로')),
        tagSec: !!document.getElementById('v252Tags'),
        tagOrder: (() => {
          const sec = document.getElementById('v252Tags');
          const tick = document.getElementById('sg5TickerBar');
          if (!sec || !tick) return null;
          return !!(sec.compareDocumentPosition(tick) & Node.DOCUMENT_POSITION_FOLLOWING);
        })()
      };
    }""")

    # ⑥ 속보 28개월 제외 · 공지 카드/피드 카드 삭제 (홈은 처음 로드 상태 그대로)
    pg.evaluate("() => window.scrollTo(0, 0)")
    pg.wait_for_timeout(700)
    rep["remove6"] = pg.evaluate("""() => {
      const bar = document.getElementById('sg5TickerBar');
      const tk = bar ? [...bar.querySelectorAll('.sg5tk-item')].map(e => e.innerText.replace(/\\s+/g,' ')) : [];
      const home = document.getElementById('pane-home');
      const t = home ? home.innerText : '';
      return {
        tickerItems: tk,
        ticker28: tk.some(x => x.includes('28개월')),
        noticeCard: !!document.getElementById('anNotice'),
        noticeText: t.includes('놓치면 안 되는 소식'),
        feedCard: !!document.getElementById('phFeed'),
        feedText: t.includes('오늘 올라온 이야기'),
        hiddenData: (() => { const d=document.getElementById('sg5NoticeData'); if(!d) return null;
          const r=d.getBoundingClientRect(); return {hidden:d.hidden, h:Math.round(r.height), months:(document.getElementById('anDelayMonths')||{}).textContent}; })()
      };
    }""")
    pg.screenshot(path=str(OUT / "6-home-top.png"))

    # 공지 링크 → 공지 모달
    rep["noticeJump"] = pg.evaluate("""() => {
      const a = [...document.querySelectorAll('#anQuick .an-q')].find(e => e.innerText.includes('공지사항'));
      if (!a) return {err:'no quick menu'};
      a.click();
      const m = document.getElementById('sg5NoticeModal');
      return {opened: !!(m && m.classList.contains('open')), href: a.getAttribute('href')};
    }""")
    pg.wait_for_timeout(900)
    pg.screenshot(path=str(OUT / "6-notice-modal.png"))
    pg.evaluate("() => { const m=document.getElementById('sg5NoticeModal'); if(m) m.classList.remove('open'); }")

    # ④ 상단 플로팅 알약
    pg.evaluate("() => window.scrollTo(0, 0)")
    pg.wait_for_timeout(400)
    pg.evaluate("() => window.scrollTo(0, 1200)")
    pg.wait_for_timeout(1400)
    rep["capsule"] = pg.evaluate("""() => {
      const el = document.getElementById('sg5StickyKpiCapsule');
      const fixedPills = [...document.querySelectorAll('body *')].filter(e => {
        const cs = getComputedStyle(e);
        if (cs.position !== 'fixed' || cs.display === 'none' || parseFloat(cs.opacity) < 0.05) return false;
        const r = e.getBoundingClientRect();
        return r.top > 40 && r.top < 160 && r.height > 20 && r.height < 70 && r.width > 90;
      }).map(e => (e.id || e.className || e.tagName) + ' @' + Math.round(e.getBoundingClientRect().top));
      return { inDom: !!el, fixedPills };
    }""")
    pg.screenshot(path=str(OUT / "4-scrolled.png"))

    # ⑤ 태그 카드 클릭 이동
    def tag_click(go, after):
        sel = '#v252TagList .v252-tagcard[data-v252go="%s"]' % go
        if after:
            sel += '[data-v252after="%s"]' % after
        card = pg.query_selector(sel)
        if not card:
            return {"err": "no card " + sel}
        pg.evaluate("(sel) => { const c=document.querySelector(sel); if(c) c.scrollIntoView({block:'center'}); }", sel)
        pg.wait_for_timeout(600)
        label = card.query_selector('.v252-taggo')
        res = {"go": card.get_attribute('data-v252go'), "after": card.get_attribute('data-v252after'),
               "goLabel": label.inner_text().strip() if label else None,
               "title": card.query_selector('.v252-tagcard-h b').inner_text().strip()}
        pg.evaluate("(sel) => { const c=document.querySelector(sel); if(c) c.click(); }", sel)
        pg.wait_for_timeout(1800)
        res.update(pg.evaluate("""() => {
          const tabs = document.body.getAttribute('data-rv-tab') || 'home';
          const vis = [...document.querySelectorAll('section[id]')].filter(s => {
            const r = s.getBoundingClientRect();
            return r.height > 60 && r.top > -60 && r.top < 260;
          }).map(s => s.id).slice(0, 4);
          const sub = [...document.querySelectorAll('.rv-subpane')].filter(p => p.offsetParent !== null && p.getBoundingClientRect().height > 0).map(p => p.id);
          return { tab: tabs, sectionAtTop: vis, subpanes: sub,
                   hakgunOpen: (() => { const b=document.getElementById('umHakgunBtn'); return b ? b.getAttribute('aria-expanded') : null; })(),
                   stationOn: (() => { const b=document.querySelector('[data-um-layer=\"station\"]'); return b ? b.getAttribute('aria-pressed') : null; })() };
        }"""))
        return res

    rep["tagCards"] = {}
    for go, after, name in [("location", "station", "교통"), ("location", "edu", "학군"),
                            ("sun3d", "", "일조"), ("progress", "", "상품"), ("safetyMargin", "", "사업성")]:
        rep["tagCards"][name] = tag_click(go, after)
        shot = "5-tag-%s%s.png" % (go, ("-" + after) if after else "")
        pg.screenshot(path=str(OUT / shot))
        pg.evaluate("() => { if (window.scrollTo) window.scrollTo(0,0); }")
        pg.wait_for_timeout(400)

    rep["console"] = {"pageerror": errs, "consoleError": cerrs, "http4xx": sorted(set(fails))[:10]}
    b.close()
    httpd.shutdown()

print(json.dumps(rep, ensure_ascii=False, indent=1))
