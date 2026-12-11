#!/usr/bin/env python3
"""_sun3d_v3/sample-sun3d-v3.html → js/sg5-v####-sun3d.js 페이로드 생성기

원본 샘플(단독 HTML)을 앱 카드용 페이로드로 바꾼다.
  · <style> 전체 → css  (단독 HTML 의 :root/html[...] 선택자를 Shadow DOM 의 :host 로 바꾼다)
  · <div class="wrap"> 안쪽 중 머리말(header)을 뺀 나머지 → html
  · 마지막 <script> → run(R) 본문 (문서 참조를 ShadowRoot R 로 바꾼다)
테마는 앱(html[data-theme])을 따라가므로 샘플의 테마 버튼·localStorage 코드는 걷어낸다.

사용: python3 scripts/build_sun3d.py [출력경로]
"""
import json, os, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = pathlib.Path(os.environ.get('SG5_SRC', str(ROOT / '_sun3d_v3' / 'sample-sun3d-v317.html')))
GPU = pathlib.Path(os.environ.get('SG5_GPU', str(ROOT / '_sun3d_v3' / 'gpu-v317.js')))
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'js' / 'sg5-v320-sun3d.js'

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

# v306 — wrap 끝에 three.js·GPU 엔진 <script> 태그가 붙으므로 wrap 경계를 표식으로 찾는다
_i0 = s.index('<div class="wrap">') + len('<div class="wrap">')
_i1 = s.index('\n</div>\n\n<!-- v307')
html = s[_i0:_i1]
html = re.sub(r'  <header class="head">.*?</header>\n', '', html, flags=re.S)
html = html.rstrip('\n') + '\n'

m = re.search(r'<script>\n(.*?)\n</script>\s*</body>', s, re.S)
js = m.group(1)

# --- v306 — WebGL GPU 엔진(gpu-v313.js)을 페이로드 안에 인라인한다.
#     샘플은 <script src="gpu-v307.js"> 로 같은 파일을 쓴다(단독 실행용). 앱에는 파일이
#     따로 배포되지 않으므로 run 본문 맨 앞에 넣어 window.__SG5_GPU_ENGINE 을 만든다.
gpu = GPU.read_text(encoding='utf-8')
js = '/* ── v308 WebGL GPU 엔진(빌드 인라인) ─────────────────────────── */\n' + gpu + '\n/* ── 샘플 본문 ───────────────────────────────────────────────── */\n' + js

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

# --- 앱이 부르는 훅(SUN3D.setTheme/setVisible/resized/repaint/blank)은 원본에 있다 (v273)
header = ('/* 서금사5구역 · 3D 일조량 체감 시뮬레이터 카드 페이로드 (v313 · WebGL/Three.js)\n'
          '   원본: _sun3d_v3/sample-sun3d-v3.html (실제 경계·SRTM 지형·창가 시점·줌)\n'
          '   build_sun3d.py 가 생성합니다. 직접 고치지 말고 원본을 고친 뒤 다시 만드세요. */\n')

out = (header
       + 'window.__SG5_SUN3D = {\n'
       + '  css: ' + json.dumps(css, ensure_ascii=False) + ',\n'
       + '  html: ' + json.dumps(html, ensure_ascii=False) + ',\n'
       + '  run: function (R) {\n' + js + '\n  }\n};\n')

OUT.write_text(out, encoding='utf-8')
print('wrote', OUT, len(out), 'bytes')
