#!/usr/bin/env python3
# v394 라이브 검증 — 402×874 모바일(터치) · 서비스워커 차단(캐시 배제)
#  4단계에서 새로 그린 경계(psrc='cad' & pmeth='block')가 지도에 실제로 그려지고,
#  표·KPI·지도 패널 숫자가 데이터와 맞는지, 새 경계 구역 클릭 시 상세가 열리는지.
import json, time, math
from playwright.sync_api import sync_playwright

URL = 'https://seogeumsa5-guide.vercel.app/?cb=v394stage4a'
OUT = 'verify-map-polygons'
src = open('js/sg5-bzones-data.js', encoding='utf-8').read()
i = src.index('window.SG5_BUSAN_ZONES =')
zones = json.loads(src[i + len('window.SG5_BUSAN_ZONES ='):].strip().rstrip(';'))
NEW = [z for z in zones if z.get('pmeth') == 'block']
print('새 경계', len(NEW), '전체 경계', sum(1 for z in zones if z.get('poly')))


def ring_center(z):
    ring = z['poly']['coordinates'][0]
    return [sum(p[1] for p in ring) / len(ring), sum(p[0] for p in ring) / len(ring)]


# 가장 빽빽한 권역 찾기 — 0.01° 격자
grid = {}
for z in NEW:
    c = ring_center(z)
    k = (round(c[0] / 0.012), round(c[1] / 0.012))
    grid.setdefault(k, []).append((z['n'], c))
best = max(grid.items(), key=lambda kv: len(kv[1]))
cluster = best[1]
clat = sum(c[0] for _, c in cluster) / len(cluster)
clon = sum(c[1] for _, c in cluster) / len(cluster)
print('밀집 권역', [n for n, _ in cluster], [clat, clon])
TARGET = cluster[0][0]
TARGET_LL = cluster[0][1]
CENTER = {z['n']: ring_center(z) for z in NEW}

res = {}
with sync_playwright() as p:
    browser = p.chromium.launch()
    for theme in ('light', 'dark'):
        ctx = browser.new_context(viewport={'width': 402, 'height': 874}, device_scale_factor=2,
                                  is_mobile=True, has_touch=True, service_workers='block',
                                  locale='ko-KR', color_scheme=theme)
        ctx.add_init_script("""try{
            localStorage.setItem('sg5_brief_intro_v1','1');
            localStorage.setItem('sg5_onb_v1', JSON.stringify({own:'unknown', band:'b0', cur:'dues', done:1}));
        }catch(e){}""")
        pg = ctx.new_page()
        errs, fails = [], []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('requestfailed', lambda r: fails.append(r.url))
        pg.goto(URL, wait_until='networkidle', timeout=60000)
        pg.wait_for_function("window.__sg5BxStat && window.__sg5BxStat.poly >= 150", timeout=40000)
        for _ in range(8):
            time.sleep(0.8)
            for sel in ('#v185OnbSkip', '#v185OnbClose', '#v200BriefModal [data-v200close]'):
                try:
                    el = pg.locator(sel)
                    if el.count() and el.first.is_visible():
                        el.first.click(timeout=1500)
                except Exception:
                    pass
        pg.evaluate("(t) => document.documentElement.setAttribute('data-theme', t)", theme)
        time.sleep(0.5)
        info = pg.evaluate("""() => {
          const rows = [];
          document.querySelectorAll('.bx-tbl-r').forEach(r => {
            const c = [...r.querySelectorAll('[role=cell]')].map(x => (x.textContent||'').trim());
            if (c.length >= 5) rows.push(c);
          });
          return {
            ver: window.SG5_BUILD_VERSION, stat: window.__sg5BxStat || null,
            table: rows,
            kpi: [...document.querySelectorAll('.bx-kpi small')].map(e => (e.textContent||'').trim()).filter(t => t.includes('경계')),
            umCount: (document.getElementById('umCount')||{}).textContent || null
          };
        }""")
        try:
            pg.get_by_role('button', name='시세', exact=True).first.click(timeout=6000)
            time.sleep(1.2)
            pg.get_by_role('tab', name='분양·빅데이터').first.click(timeout=6000)
            time.sleep(1.4)
        except Exception as e:
            info['tabErr'] = str(e)[:120]
        t = pg.evaluate("""() => {
          const rows = [];
          document.querySelectorAll('.bx-tbl-r').forEach(r => {
            const c = [...r.querySelectorAll('[role=cell]')].map(x => (x.textContent||'').trim());
            if (c.length >= 5) rows.push(c);
          });
          return { table: rows,
            kpi: [...document.querySelectorAll('.bx-kpi small')].map(e => (e.textContent||'').trim()).filter(t => t.includes('경계')),
            umCount: (document.getElementById('umCount')||{}).textContent || null };
        }""")
        info.update(t)
        try:
            pg.evaluate("() => { const el = document.querySelector('.bx-tbl'); if (el) el.scrollIntoView({block:'center'}); }")
            time.sleep(1.0)
            pg.screenshot(path=f'{OUT}/stage4-table-{theme}.png')
        except Exception:
            pass
        # 지도 열기
        try:
            pg.evaluate("() => { const b = document.getElementById('bxMapGo'); if (b) b.scrollIntoView({block:'center'}); }")
            time.sleep(0.5)
            pg.click('#bxMapGo', timeout=5000)
        except Exception:
            try:
                pg.evaluate("() => { const a = document.querySelector('[data-um-mode=\\\"busan\\\"]'); if (a) a.click(); }")
            except Exception:
                pass
        time.sleep(2.8)
        if not pg.evaluate("() => !!document.querySelector('.um-card.is-fs')"):
            try:
                pg.evaluate("() => { const b = document.getElementById('jbFs'); if (b) b.click(); }")
            except Exception:
                pass
            time.sleep(1.4)
        st = pg.evaluate("""() => {
          const m = window.SG5_RG.map, b = m.getBounds();
          const z = window.SG5_BUSAN_ZONES || [];
          const vis = z.filter(q => q.la != null && b.contains([q.la, q.ln]));
          return {zoom: m.getZoom(), labels: document.querySelectorAll('.um-zlab').length,
                  fs: !!document.querySelector('.um-card.is-fs'),
                  visPoly: vis.filter(q => q.poly).length};
        }""")
        if st['labels'] < 10:
            try:
                pg.evaluate("() => { const a = document.querySelector('[data-um-mode=\\\"busan\\\"]'); if (a) a.click(); }")
            except Exception:
                pass
            time.sleep(2.0)
            st = pg.evaluate("""() => ({zoom: window.SG5_RG.map.getZoom(), labels: document.querySelectorAll('.um-zlab').length,
                  fs: !!document.querySelector('.um-card.is-fs')})""")
        info['mapBefore'] = st

        def snap(name, ll, zoom, wait=3.2):
            pg.evaluate("""([ll, z]) => { const m = window.SG5_RG.map; m.setView(ll, z, {animate:false}); m.invalidateSize(); }""", [ll, zoom])
            time.sleep(wait)
            pg.locator('#rgMap').screenshot(path=f'{OUT}/{name}.png')
            return pg.evaluate("""() => {
              const m = window.SG5_RG.map, b = m.getBounds();
              const z = window.SG5_BUSAN_ZONES || [];
              const vis = z.filter(q => q.la != null && b.contains([q.la, q.ln]));
              return {zoom: m.getZoom(), labels: document.querySelectorAll('.um-zlab').length,
                      visPoly: vis.filter(q => q.poly).length,
                      newInView: vis.filter(q => q.pmeth === 'block').map(q => q.n).slice(0, 12)};
            }""")

        info['atCluster15'] = snap(f'stage4-cluster-{theme}', [clat, clon], 15)
        info['atCluster17'] = snap(f'stage4-cluster-zoom-{theme}', TARGET_LL, 17)
        if theme == 'light':
            click = {}
            try:
                pg.locator('.um-zlab-wrap', has_text=TARGET).first.click(timeout=4000)
            except Exception:
                box = pg.locator('#rgMap').bounding_box()
                pg.mouse.click(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
            time.sleep(1.4)
            click = pg.evaluate("""() => {
              const txt = (document.body.innerText || '').replace(/\\s+/g, ' ');
              const hasCad = txt.includes('연속지적도 필지 경계');
              const hasBadge = txt.includes('필지 경계');
              const card = document.querySelector('.jb-card, .um-sheet, .um-card');
              return {cad: hasCad, badge: hasBadge, cardText: card ? (card.innerText||'').replace(/\\s+/g,' ').slice(0, 300) : null};
            }""")
            pg.locator('#rgMap').screenshot(path=f'{OUT}/stage4-popup-{TARGET.replace(" ", "_")}.png')
            info['click'] = click
            # 다른 권역(남구 대연동)도 한 장
            daeyeon = [z for z in NEW if '대연' in z['n']]
            if daeyeon:
                info['atDaeyeon'] = snap('stage4-daeyeon', CENTER[daeyeon[0]['n']], 16)
        info['theme'] = theme
        info['errors'] = errs[:6]
        info['failedRequests'] = fails[:6]
        res[theme] = info
        ctx.close()
    browser.close()

json.dump(res, open(f'{OUT}/stage4-verify.json', 'w'), ensure_ascii=False, indent=1)
for t, v in res.items():
    s = v.get('stat') or {}
    print(t, v.get('ver'), 'zones', s.get('zones'), 'poly', s.get('poly'), 'point', s.get('point'))
    print('  표합계', [r for r in v.get('table', []) if r[0] == '합계'], '| KPI', v.get('kpi'), '| 패널', v.get('umCount'))
    print('  지도', v.get('atCluster15'), '|', v.get('atCluster17'))
    if v.get('click'):
        print('  클릭', json.dumps(v['click'], ensure_ascii=False)[:400])
    print('  err', v.get('errors'), 'fail', len(v.get('failedRequests') or []))
