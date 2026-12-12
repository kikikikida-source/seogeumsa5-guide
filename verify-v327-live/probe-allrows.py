#!/usr/bin/env python3
"""v327 — 설정 화면의 모든 행을 하나씩 눌러 '먹통'인 행이 있는지 점검."""
import os, json, sys, pathlib, threading, http.server, socketserver
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright

SITE = '/workspace/seogeumsa5-site'
arg = sys.argv[1] if len(sys.argv) > 1 else 'local'
OUT = pathlib.Path(SITE) / 'verify-v327-live'; OUT.mkdir(parents=True, exist_ok=True)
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

# 설정 화면에서 누를 행 (id 또는 텍스트 일부)
ROWS = [
    ('내 정보 수정', '#sg5SetProfileRow', 'auth'),
    ('내 평형·분담금', '#sg5SetMyBoxRow', 'calc'),
    ('자주 쓰는 메뉴 편집', '#sg5SetMenuEditRow', 'quickedit'),
    ('다크모드', '#sg5SetThemeRow', 'theme'),
    ('알림 받기', '#sg5SetPushRow', 'push'),
    ('알림 테스트', '#sg5SetPushTestRow', 'pushtest'),
    ('계절 효과', '#sg5SetSeasonRow', 'season'),
    ('최신 내용으로 새로고침', '#sg5SetRefreshRow', 'reload'),
    ('전용 앱 설치', '#sg5SetApkRow', 'apk'),
    ('이웃에게 알리기', '#sg5SetShareRow', 'share'),
    ('홈 화면에 앱 추가', '#sg5SetInstallRow', 'install'),
    ('새 소식 감지', '[data-set-noti]', 'noti'),
    ('일정 구독', '#sg5SetFeedRow', 'feed'),
    ('공지사항', '[data-set-go="anNotice"]', 'go'),
    ('FAQ', '[data-set-go="faq"]', 'go'),
    ('개인정보처리방침', '#sg5SetPrivacyRow', 'newtab'),
    ('VERSION', '#sg5SetVerRow', 'reload'),
]

STATE = """() => {
  const ids = ['sg5SettingsBackdrop','rvShareSheet','sg5AuthModal','sg5QuickEditModal','sg5ApkSheet','sg5InstallGuide','sg5RankModal','sg5NoticeModal','sg5FeedSheet','v200BriefModal'];
  const vis = {};
  ids.forEach(id => { const el = document.getElementById(id); if (!el) return;
    const c = getComputedStyle(el); const b = el.getBoundingClientRect();
    vis[id] = (c.display !== 'none' && c.visibility !== 'hidden' && b.height > 2 && b.width > 2); });
  return { vis, theme: document.documentElement.getAttribute('data-theme'),
    fs: document.documentElement.getAttribute('data-fs'), tab: document.body.getAttribute('data-rv-tab'),
    scrollY: Math.round(window.scrollY), body: document.body.className,
    url: location.pathname + location.hash };
}"""

def session(row):
    label, sel, kind = row
    with sync_playwright() as pw:
        br = pw.chromium.launch()
        ctx = br.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True,
            locale='ko-KR', service_workers='block',
            user_agent='Mozilla/5.0 (Linux; Android 14; SM-S928N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36')
        page = ctx.new_page(); errs = []
        page.on('pageerror', lambda e: errs.append(str(e)))
        page.goto(BASE + '?v=327&row=' + kind, wait_until='domcontentloaded', timeout=90000)
        page.wait_for_timeout(8500)
        page.evaluate("() => { try{var m=document.getElementById('v200BriefModal'); if(m&&m.classList.contains('is-open')){var x=m.querySelector('.x'); if(x)x.click();}}catch(e){} try{var n=document.getElementById('sg5Onb')||document.querySelector('.v185-onb'); if(n&&n.parentNode) n.parentNode.removeChild(n);}catch(e){} }")
        page.wait_for_timeout(300)
        page.evaluate("() => window.sg5OpenSettings()")
        page.wait_for_timeout(700)
        before = page.evaluate(STATE)
        found = page.evaluate("(sel) => { const e=document.querySelector(sel); if(!e) return null; const b=e.getBoundingClientRect(); return {exists:true, x:b.x+b.width/2, y:b.y+b.height/2}; }", sel)
        if not found:
            br.close()
            return {'row': label, 'sel': sel, 'kind': kind, 'missing': True, 'errors': errs[:3]}
        # 스크롤해서 보이게
        page.evaluate("(sel) => { const e=document.querySelector(sel); if(e) e.scrollIntoView({block:'center'}); }", sel)
        page.wait_for_timeout(250)
        try:
            page.click(sel, timeout=4000)
            clicked = True; cerr = None
        except Exception as e:
            clicked = False; cerr = str(e)[:160]
        page.wait_for_timeout(1800)
        after = page.evaluate(STATE)
        shot = OUT / ('row-%s.png' % kind)
        page.screenshot(path=str(shot))
        br.close()
        changed = {k: (before[k], after[k]) for k in before if k in ('theme','fs','tab') and before[k] != after[k]}
        return {'row': label, 'sel': sel, 'kind': kind, 'clicked': clicked, 'clickErr': cerr,
                'before': before['vis'], 'after': after['vis'], 'changed': changed,
                'url': (before['url'], after['url']), 'errors': errs[:3]}

results = []
for r in ROWS:
    try:
        results.append(session(r))
    except Exception as e:
        results.append({'row': r[0], 'error': str(e)[:200]})
    print(json.dumps(results[-1], ensure_ascii=False))
(OUT / 'report-allrows-local.json').write_text(json.dumps(results, ensure_ascii=False, indent=1))
