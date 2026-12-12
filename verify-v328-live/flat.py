#!/usr/bin/env python3
"""v328 — 녹화 프레임에서 '화면이 가장 평평한 순간'(막이 덮인 순간)을 찾아 몽타주."""
import sys, pathlib, subprocess
import numpy as np, cv2
VIS = pathlib.Path('/workspace/seogeumsa5-site/verify-v328-live/vis')
case, tag = sys.argv[1], sys.argv[2]
n = int(sys.argv[3]) if len(sys.argv) > 3 else 16
before = int(sys.argv[4]) if len(sys.argv) > 4 else 3
fr = VIS / ('fr-%s-%s' % (case, tag))
files = sorted(fr.glob('f*.png'))
vals = []
for f in files:
    img = cv2.imread(str(f), cv2.IMREAD_GRAYSCALE)
    img = cv2.resize(img, (98, 211)).astype('float32')
    # 평평함: 이웃 픽셀 차이의 평균(작을수록 단색에 가깝다)
    vals.append(float(np.abs(np.diff(img, axis=0)).mean() + np.abs(np.diff(img, axis=1)).mean()))
lo = int(len(vals) * 0.6)
mn = lo + int(np.argmin(vals[lo:]))
start = max(0, mn - before)
print('frames', len(files), 'flattest', mn, 'score', round(vals[mn], 2),
      'series', [round(v, 1) for v in vals[max(0, mn - 12):mn + 20]])
pick = files[start:start + n]
while len(pick) < n: pick.append(pick[-1])
cols = 4; rows = (n + cols - 1) // cols
args = []
for p in pick: args += ['-i', str(p)]
filt = ''
for r in range(rows):
    filt += ''.join('[%d]' % (r * cols + c) for c in range(cols)) + 'hstack=inputs=%d[r%d];' % (cols, r)
filt += ''.join('[r%d]' % r for r in range(rows)) + 'vstack=inputs=%d[o]' % rows
out = VIS / ('win-%s-%s.png' % (case, tag))
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error'] + args + ['-filter_complex', filt, '-map', '[o]', str(out)], check=True)
print('->', out.name, 'start', start)
