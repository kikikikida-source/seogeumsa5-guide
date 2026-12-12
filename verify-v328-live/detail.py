#!/usr/bin/env python3
"""v328 — 녹화 프레임에서 '화면이 바뀌는 구간'을 찾아 40ms 간격 몽타주로 뽑는다."""
import sys, pathlib, subprocess, json, numpy as np, cv2

VIS = pathlib.Path('/workspace/seogeumsa5-site/verify-v328-live/vis')
case = sys.argv[1]
tag = sys.argv[2] if len(sys.argv) > 2 else 'local'
n_show = int(sys.argv[3]) if len(sys.argv) > 3 else 12
fr = VIS / ('fr-%s-%s' % (case, tag))
files = sorted(fr.glob('f*.png'))
prev = None
diffs = []
for f in files:
    img = cv2.imread(str(f), cv2.IMREAD_GRAYSCALE)
    img = cv2.resize(img, (98, 211))
    if prev is not None:
        diffs.append(float(np.mean(np.abs(img.astype('int16') - prev.astype('int16')))))
    else:
        diffs.append(0.0)
    prev = img
# find the burst: first index where diff > 3, and window until diff settles
tj = VIS / ('tap-%s-%s.json' % (case, tag))
if tj.exists():
    start = max(0, int(json.loads(tj.read_text())['tap'] * 25) - 3)
else:
    start = next((i for i, d in enumerate(diffs) if d > 2.0), 0)
print('frames', len(files), 'burst start', start, 'diffs', [round(d, 1) for d in diffs[start - 2:start + 30]])
pick = files[max(0, start - 2): start - 2 + n_show]
while len(pick) < n_show:
    pick.append(pick[-1])
cols = 4
rows = (n_show + cols - 1) // cols
args = []
for p in pick: args += ['-i', str(p)]
filt = ''
for r in range(rows):
    row = ''.join('[%d]' % (r * cols + c) for c in range(cols))
    filt += row + 'hstack=inputs=%d[r%d];' % (cols, r)
filt += ''.join('[r%d]' % r for r in range(rows)) + 'vstack=inputs=%d[o]' % rows
out = VIS / ('%s-%s-detail.png' % (case, tag))
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error'] + args + ['-filter_complex', filt, '-map', '[o]', str(out)], check=True)
print('->', out)
