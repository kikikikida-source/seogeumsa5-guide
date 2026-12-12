#!/usr/bin/env python3
"""어느 요소가 '열린 시트'로 오인되어 body.ap-sheet-open 이 켜지는지 찾는다."""
import os, threading, http.server, socketserver, json
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/libs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
SITE = '/workspace/seogeumsa5-site'
MODE = os.environ.get('MODE', 'local')
httpd = None
if MODE == 'local':
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def __init__(self, *a, **k): super().__init__(*a, directory=SITE, **k)
    class S(socketserver.TCPServer): allow_reuse_address = True
    httpd = S(('127.0.0.1', 0), H); threading.Thread(target=httpd.serve_forever, daemon=True).start()
    BASE = 'http://127.0.0.1:%d/' % httpd.server_address[1]
else:
    BASE = 'https://seogeumsa5-guide.vercel.app/'
SHEETS = ['pdfModal', 'newsModal', 'sg5AptModal', 'dlModal', 'cmtPhotoModal', 'attModal', 'attZoom',
    'attFormSheet', 'sg5QuickEditModal', 'sg5NoticeModal', 'sg5RankModal', 'sg5AiChatModal',
    'sg5DirZoomModal', 'sg5AuthModal', 'sg5MyPageModal', 'sg5MemberAdminModal', 'sg5SettingsBackdrop',
    'sg5NotiModal', 'ownApplyModal', 'ownAdminModal', 'sensModal', 'myeCapModal',
    'arcUploadModal', 'arcAdminModal', 'pwaModal', 'lightbox', 'rvShareSheet']
JS = """(ids) => {
  function vis(el) {
    if (!el) return 'none';
    if (el.hasAttribute('hidden')) return 'hidden-attr';
    var cs = getComputedStyle(el);
    if (cs.display === 'none') return 'display-none';
    if (cs.visibility === 'hidden') return 'vis-hidden';
    if (Number(cs.opacity) === 0) return 'opacity0';
    if (cs.position === 'static') return 'static';
    var r = el.getBoundingClientRect();
    if (!r.width && !r.height) return 'zero';
    return 'OPEN(' + cs.position + ',' + Math.round(r.width) + 'x' + Math.round(r.height) + ')';
  }
  var out = {};
  ids.forEach(function (id) { var el = document.getElementById(id); if (el) out[id] = vis(el); });
  var cls = '.sg5is-modal.open,.jb-sheet:not([hidden]),.sky-sheet:not([hidden]),.sg5v-modal,.sg5-zoom-modal,#sg5DirZoomModal.open';
  var extra = [];
  document.querySelectorAll(cls).forEach(function (el) {
    var v = vis(el);
    if (v.indexOf('OPEN') === 0) extra.push((el.id || el.className.toString().slice(0, 40)) + ':' + v);
  });
  return { ids: out, extra: extra, body: document.body.className,
           rvAppTransform: getComputedStyle(document.querySelector('.rv-app')).transform };
}"""
with sync_playwright() as pw:
    br = pw.chromium.launch()
    ctx = br.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, locale='ko-KR', service_workers='block')
    page = ctx.new_page()
    page.goto(BASE + '?s=5', wait_until='domcontentloaded', timeout=120000)
    page.wait_for_timeout(9000)
    page.evaluate("""()=>{const el=document.querySelector('.v185-onb'); if(el) el.remove();
      const m=document.getElementById('v200BriefModal'); if(m&&m.classList.contains('is-open')){const x=m.querySelector('.x'); if(x)x.click();}}""")
    page.wait_for_timeout(600)
    for tab in ['home', 'lounge', 'biz']:
        page.evaluate("(t)=>window.rvShowTab(t,{scroll:true})", tab)
        page.wait_for_timeout(1600)
        r = page.evaluate(JS, SHEETS)
        print('==', tab, r['body'], r['rvAppTransform'])
        print('   open-by-class:', r['extra'])
        first = {k: v for k, v in r['ids'].items() if v.startswith('OPEN')}
        print('   open-by-id:', first)
    br.close()
