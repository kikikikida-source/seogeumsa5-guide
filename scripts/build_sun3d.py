#!/usr/bin/env python3
"""_sun3d_v3/sample-sun3d-v3.html → js/sg5-v268-sun3d.js 페이로드 생성기

원본 샘플(단독 HTML)을 앱 카드용 페이로드로 바꾼다.
  · <style> 전체 → css  (단독 HTML 의 :root/html[...] 선택자를 Shadow DOM 의 :host 로 바꾼다)
  · <div class="wrap"> 안쪽 중 머리말(header)을 뺀 나머지 → html
  · 마지막 <script> → run(R) 본문 (문서 참조를 ShadowRoot R 로 바꾼다)
테마는 앱(html[data-theme])을 따라가므로 샘플의 테마 버튼·localStorage 코드는 걷어낸다.

사용: python3 scripts/build_sun3d.py [출력경로]
"""
import json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / '_sun3d_v3' / 'sample-sun3d-v3.html'
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'js' / 'sg5-v268-sun3d.js'

s = SRC.read_text(encoding='utf-8')

m = re.search(r'<style>(.*?)</style>', s, re.S)
css = m.group(1).strip('\n')

# 단독 HTML 셀렉터 → Shadow DOM
css = css.replace(':root{', ':host{', 1)
css = re.sub(r':root\[data-theme="(\w+)"\]', r':host([data-theme="\1"])', css)
css = re.sub(r'html\[data-theme="(\w+)"\]', r':host([data-theme="\1"])', css)
css = css.replace('html.fs-xl', ':host(.fs-xl)')
css = css.replace('html,body{margin:0;padding:0}\nbody{', ':host{margin:0;padding:0}\n:host{')
css = css.rstrip('\n') + '\n'

m = re.search(r'<div class="wrap">(.*?)\n</div>\n\n<script>', s, re.S)
html = re.sub(r'  <header class="head">.*?</header>\n', '', m.group(1), flags=re.S)
html = html.rstrip('\n') + '\n'

m = re.search(r'<script>\n(.*?)\n</script>\s*</body>', s, re.S)
js = m.group(1)

# --- 단독 샘플용 R 정의 → run(R) 의 인자를 그대로 쓴다
js = js.replace('var R = window.__SG5_S3_ROOT__ || window.document;',
                '/* R = ShadowRoot (run 인자) */')

# --- 테마 버튼 제거 (앱 테마를 따른다 — 문서 참조를 바꾸기 전에 걷어낸다)
js = re.sub(
    r'var themeBtn=document\.getElementById\("themeBtn"\);\n'
    r'function setTheme\(t\)\{.*?\n\}\n'
    r'themeBtn\.addEventListener\("click",function\(\)\{ setTheme\(S\.theme==="light"\?"dark":"light"\); \}\);\n',
    '/* 테마는 앱(html[data-theme])을 따라간다 — 버튼 없음 */\n', js, flags=re.S)
js = js.replace('var themeBtn=document.getElementById("themeBtn");', 'var themeBtn=null;')

# --- 문서 참조 → ShadowRoot
js = js.replace('document.getElementById', 'R.getElementById')
js = js.replace('document.querySelectorAll', 'R.querySelectorAll')
js = js.replace('document.querySelector', 'R.querySelector')

# --- 초기 테마: 주소 파라미터/localStorage 대신 host 의 data-theme
js = re.sub(
    r'  var q=new URLSearchParams\(location\.search\);\n'
    r'  var th=q\.get\("theme"\);\n'
    r'  if\(!th\)\{ try\{ th=localStorage\.getItem\("sun3d_v3_theme"\); \}catch\(e\)\{\} \}\n'
    r'  if\(!th\) th="light";\n'
    r'  S\.theme=th; document\.documentElement\.setAttribute\("data-theme",th\);\n'
    r'  if\(q\.get\("fs"\)==="xl"\) document\.documentElement\.classList\.add\("fs-xl"\);\n',
    '  var q=new URLSearchParams(location.search);\n'
    '  var th=(R.host&&R.host.getAttribute("data-theme"))||"light";\n'
    '  S.theme=th;\n', js)

# --- 화면 밖이면 rAF 정지
js = js.replace(
    'function tick(now){\n  var dt=',
    'function tick(now){\n  if(R.__visible===false){ S.lastT=now; requestAnimationFrame(tick); return; }\n  var dt=')

# --- 앱이 부르는 훅
anchor = '    syncDock:syncDockVar'
if anchor not in js:
    raise SystemExit('build_sun3d: SUN3D 훅 삽입 위치를 찾지 못했습니다')
js = js.replace(
    anchor + '\n  };\n}\ninit();',
    anchor + '\n  };\n'
    '  window.SUN3D.setTheme=function(t){\n'
    '    S.theme=t; S.dirty=true;\n'
    '    try{ R.host&&R.host.setAttribute("data-theme",t); }catch(e){}\n'
    '    try{ draw(); }catch(e){}\n'
    '  };\n'
    '  window.SUN3D.setVisible=function(v){ R.__visible=!!v; };\n'
    '  window.SUN3D.resized=function(){ try{ resize(); draw(); }catch(e){} };\n'
    '}\ninit();')

header = ('/* 서금사5구역 · 3D 일조량 체감 시뮬레이터 카드 페이로드 (v268)\n'
          '   원본: _sun3d_v3/sample-sun3d-v3.html (실제 경계·SRTM 지형·창가 시점·줌)\n'
          '   build_sun3d.py 가 생성합니다. 직접 고치지 말고 원본을 고친 뒤 다시 만드세요. */\n')

out = (header
       + 'window.__SG5_SUN3D = {\n'
       + '  css: ' + json.dumps(css, ensure_ascii=False) + ',\n'
       + '  html: ' + json.dumps(html, ensure_ascii=False) + ',\n'
       + '  run: function (R) {\n' + js + '\n  }\n};\n')

OUT.write_text(out, encoding='utf-8')
print('wrote', OUT, len(out), 'bytes')
