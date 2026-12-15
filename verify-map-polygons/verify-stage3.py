#!/usr/bin/env python3
# v391 라이브 검증 — 402×874 모바일(터치) · 서비스워커 차단(캐시 배제)
#  경로: 부산 정비사업 현황 → `부산정비사업현황 지도를 엽니다` → 전체화면 통합 지도(부산 모드)
#  ① 빌드 버전·window.__sg5BxStat·표/KPI  ② 범천1-1·대평1·우암1주거환경관리 경계가 그려지는지
#  ③ 범천1-1 폴리곤 클릭 → 요약 카드의 '경계' 문구
import json, time
from playwright.sync_api import sync_playwright

URL = 'https://seogeumsa5-guide.vercel.app/?cb=v391stage3c'
def load_centroids():
    """psrc='bz' 구역의 폴리곤 중심(라벨·클릭 지점) — 데이터에서 직접 계산한다."""
    src = open('js/sg5-bzones-data.js', encoding='utf-8').read()
    i = src.index('window.SG5_BUSAN_ZONES =')
    zones = json.loads(src[i + len('window.SG5_BUSAN_ZONES ='):].strip().rstrip(';'))
    out = {}
    for z in zones:
        if z.get('psrc') != 'bz':
            continue
        rings = z['poly']['coordinates']
        ring = rings[0] if z['poly']['type'] == 'Polygon' else rings[0][0]
        lat = sum(p[1] for p in ring) / len(ring)
        lng = sum(p[0] for p in ring) / len(ring)
        out[z['n']] = {'ll': [lat, lng], 'la': z['la'], 'ln': z['ln'], 'area_expected': z.get('parea')}
    return out


CENT = load_centroids()
OUT = 'verify-map-polygons'
res = {}


def dismiss_overlays(pg, tries=4):
    """처음 오신 분 안내·브리핑 모달이 캡처를 가리지 않게 닫는다."""
    for _ in range(tries):
        clicked = False
        for sel in ('#v185OnbSkip', '#v185OnbClose', '#v200BriefModal [data-v200close]'):
            try:
                el = pg.locator(sel)
                if el.count() and el.first.is_visible():
                    el.first.click(timeout=2000)
                    clicked = True
            except Exception:
                pass
        if clicked:
            time.sleep(0.6)


def read_stat(pg):
    return pg.evaluate("""() => {
      const rows = [];
      document.querySelectorAll('.bx-tbl-r').forEach(r => {
        const c = [...r.querySelectorAll('[role=cell]')].map(x => (x.textContent||'').trim());
        if (c.length >= 5) rows.push(c);
      });
      const kpi = [...document.querySelectorAll('.bx-kpi small')].map(e => (e.textContent||'').trim()).filter(t => t.includes('경계'));
      return {
        ver: window.SG5_BUILD_VERSION,
        stat: window.__sg5BxStat || null,
        bz: (window.SG5_BUSAN_ZONES||[]).filter(z => z.psrc === 'bz').map(z => z.n),
        table: rows, kpi: kpi,
        umCount: (document.getElementById('umCountChip')||{}).textContent || null,
        bigCount: (document.getElementById('umCount')||{}).textContent || null
      };
    }""")


def labels_in_view(pg):
    return pg.evaluate("""() => {
      const m = window.SG5_RG.map, b = m.getBounds();
      const z = window.SG5_BUSAN_ZONES || [];
      const vis = z.filter(q => q.la != null && b.contains([q.la, q.ln]));
      return {
        zoom: m.getZoom(),
        labels: document.querySelectorAll('.um-zlab').length, pointLabels: document.querySelectorAll('.um-zlab.is-pt').length,
        visZones: vis.length,
        visPoly: vis.filter(q => q.poly).length,
        bzInView: vis.filter(q => q.psrc === 'bz').map(q => q.n),
        fs: !!document.querySelector('.um-card.is-fs')
      };
    }""")


def snap(pg, name, ll, zoom, wait=3.4):
    pg.evaluate("""([ll, z]) => { const m = window.SG5_RG.map; m.setView(ll, z, {animate:false}); m.invalidateSize(); }""", [ll, zoom])
    time.sleep(wait)
    pg.locator('#rgMap').screenshot(path=f'{OUT}/{name}.png')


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
        pg.wait_for_function("window.__sg5BxStat && window.__sg5BxStat.poly >= 100", timeout=30000)
        for _ in range(4):
            time.sleep(0.8)
            try:
                if pg.locator('#v200BriefModal').is_visible():
                    pg.click('#v200BriefModal [data-v200close]', timeout=2000)
            except Exception:
                pass
            if not pg.locator('#v200BriefModal').is_visible():
                break
        # 처음 오신 분 30초 안내(내 카드 3문항)는 늦게 뜬다 — 뜰 때까지 기다렸다 건너뛴다
        for _ in range(10):
            time.sleep(0.8)
            clicked = False
            for sel in ('#v185OnbSkip', '#v185OnbClose', '#v200BriefModal [data-v200close]'):
                try:
                    el = pg.locator(sel)
                    if el.count() and el.first.is_visible():
                        el.first.click(timeout=2000)
                        clicked = True
                except Exception:
                    pass
            if clicked:
                break
        pg.evaluate("(t) => document.documentElement.setAttribute('data-theme', t)", theme)
        time.sleep(0.6)
        info = read_stat(pg)

        # 부산 정비사업 현황 — 하단 `시세` 탭 → `분양·빅데이터` 탭 안에 있습니다
        try:
            pg.get_by_role('button', name='시세', exact=True).first.click(timeout=6000)
            time.sleep(1.4)
            pg.get_by_role('tab', name='분양·빅데이터').first.click(timeout=6000)
            time.sleep(1.6)
        except Exception as e:
            info['tabErr'] = str(e)[:160]
        t = read_stat(pg)
        info['table'] = t['table']
        info['kpi'] = t['kpi']
        pg.evaluate("() => { const el = document.querySelector('.bx-tbl'); if (el) el.scrollIntoView({block:'center'}); }")
        time.sleep(1.2)
        dismiss_overlays(pg)
        time.sleep(2.0)
        info['overlayGone'] = pg.evaluate("() => { const s = document.getElementById('v185Onb'); return !s || s.hidden || getComputedStyle(s).display === 'none' || !s.classList.contains('is-open'); }")
        pg.screenshot(path=f'{OUT}/stage3-table-{theme}.png')

        # `부산정비사업현황 지도를 엽니다` → 전체화면 통합 지도(부산 모드)
        opened = False
        try:
            pg.evaluate("() => { const b = document.getElementById('bxMapGo'); if (b) b.scrollIntoView({block:'center'}); }")
            time.sleep(0.6)
            pg.click('#bxMapGo', timeout=5000)
            opened = True
        except Exception:
            try:
                pg.evaluate("() => { const a = document.querySelector('[data-um-mode=\"busan\"]'); if (a) a.click(); }")
            except Exception:
                pass
        time.sleep(2.8)
        if not pg.evaluate("() => !!document.querySelector('.um-card.is-fs')"):
            try:
                pg.evaluate("() => { const b = document.getElementById('jbFs'); if (b) b.click(); }")
            except Exception:
                pass
            time.sleep(1.6)
        info['opened'] = opened
        info['mapState'] = labels_in_view(pg)
        if info['mapState']['labels'] < 10:
            try:
                pg.evaluate("() => { const a = document.querySelector('[data-um-mode=\"busan\"]'); if (a) a.click(); }")
            except Exception:
                pass
            time.sleep(2.0)
            info['mapState'] = labels_in_view(pg)

        if info['mapState']['labels'] > 10:
            snap(pg, f'stage3-overview-{theme}', [35.1475, 129.0605], 14)
            snap(pg, f'stage3-bumcheon-{theme}', CENT['범천1-1']['ll'], 16)
            info['atBumcheon'] = labels_in_view(pg)
            click = {}
            if theme == 'light':
                snap(pg, 'stage3-bumcheon-zoom', CENT['범천1-1']['ll'], 17)
                try:
                    pg.locator('.um-zlab-wrap', has_text='범천1-1').first.click(timeout=5000)
                except Exception:
                    box = pg.locator('#rgMap').bounding_box()
                    pg.mouse.click(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
                time.sleep(1.4)
                click = pg.evaluate("""() => {
                  const hits = [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && (e.textContent||'').includes('브이월드 정비구역 경계'));
                  const card = hits.length ? hits[0].closest('[class]') : null;
                  let cardEl = hits.length ? hits[0] : null;
                  for (let i = 0; i < 6 && cardEl; i++) cardEl = cardEl.parentElement;
                  const txt = cardEl ? (cardEl.innerText||'').replace(/\\s+/g,' ') : '';
                  return {boundaryHit: hits.length, cardText: txt.slice(0, 420)};
                }""")
                pg.locator('#rgMap').screenshot(path=f'{OUT}/stage3-popup-bumcheon.png')
                pg.keyboard.press('Escape')
                time.sleep(0.8)
                snap(pg, 'stage3-daepyeong', CENT['대평1']['ll'], 16)
                snap(pg, 'stage3-uam', CENT['우암1주거환경관리']['ll'], 16)
                pg.evaluate("() => { const s = document.getElementById('busanRdev'); if (s) s.scrollIntoView({block:'start'}); }")
                time.sleep(0.8)
                pg.screenshot(path=f'{OUT}/stage3-table.png')
            info['click'] = click
        info['theme'] = theme
        info['errors'] = errs[:8]
        info['failedRequests'] = fails[:8]
        res[theme] = info
        ctx.close()
    browser.close()

json.dump(res, open(f'{OUT}/stage3-verify.json', 'w'), ensure_ascii=False, indent=1)
for t, v in res.items():
    st = v['stat']
    print(t, v['ver'], 'zones', st['zones'], 'poly', st['poly'], 'point', st['point'],
          '| opened', v['opened'], '| labels', v['mapState']['labels'], '| err', len(v['errors']), 'fail', len(v['failedRequests']))
    print('   bz', v['bz'], '| 표 합계', [r for r in v['table'] if r[0] == '합계'], '| kpi', v['kpi'], '| count', v['bigCount'])
    print('   atBumcheon', v.get('atBumcheon'))
    if v.get('click'):
        print('   click', json.dumps(v['click'], ensure_ascii=False)[:500])
