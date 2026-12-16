/* 서금사5구역 · 3D 일조량 체감 시뮬레이터 카드 페이로드 (v313 · WebGL/Three.js)
   원본: _sun3d_v3/sample-sun3d-v3.html (실제 경계·SRTM 지형·창가 시점·줌)
   build_sun3d.py 가 생성합니다. 직접 고치지 말고 원본을 고친 뒤 다시 만드세요. */
window.__SG5_SUN3D = {
  css: "/* ══════════════════════════════════════════════════════════════════\n   서금사5구역 · 3D 일조량 v3 (로컬 샘플)\n   실제 구역 경계(브이월드) + SRTM 표고 + 층·라인별 창가 시점 + 핀치 줌 + 궤도 카메라 고정\n   ══════════════════════════════════════════════════════════════════ */\n*,*::before,*::after{box-sizing:border-box}\n:host{\n  --font:-apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"SF Pro Display\",\"Apple SD Gothic Neo\",\"Pretendard\",\"Noto Sans KR\",system-ui,sans-serif;\n  --page:#EFEFF3;\n  --page-2:#E3E5EA;\n  --ink:#0E1013;\n  --ink-2:#585C65;\n  --ink-3:#888D96;\n  --line:rgba(60,60,67,.12);\n  --card:rgba(255,255,255,.92);\n  --card-solid:#fff;\n  --glass:rgba(255,255,255,.62);\n  --glass-solid:rgba(255,255,255,.88);\n  --glass-ov:rgba(255,255,255,.86);\n  --glass-edge:rgba(255,255,255,.75);\n  --hair:rgba(28,34,48,.10);\n  --chip:rgba(120,120,128,.10);\n  --chip-ink:#3C4149;\n  --chip-on:#0E1013;\n  --chip-on-bg:#fff;\n  --blue:#007AFF;\n  --blue-soft:rgba(0,122,255,.12);\n  --amber:#FF9500;\n  --amber-soft:rgba(255,149,0,.14);\n  --slate:#5B6B80;\n  --slate-soft:rgba(91,107,128,.14);\n  --shadow-s:0 1px 2px rgba(16,24,40,.08),0 4px 14px -8px rgba(16,24,40,.30);\n  --shadow-m:0 2px 5px rgba(16,24,40,.08),0 16px 36px -20px rgba(16,24,40,.45);\n  --seg-bg:rgba(120,120,128,.12);\n  --seg-knob:#fff;\n  --fsx:1;\n}\n:host([data-theme=\"dark\"]){\n  --page:#000;\n  --page-2:#0B0C0F;\n  --ink:#F3F3F6;\n  --ink-2:#A8ACB5;\n  --ink-3:#7C818B;\n  --line:rgba(255,255,255,.12);\n  --card:rgba(28,29,34,.92);\n  --card-solid:#1C1D22;\n  --glass:rgba(28,30,36,.58);\n  --glass-solid:rgba(38,41,48,.88);\n  --glass-ov:rgba(30,32,38,.86);\n  --glass-edge:rgba(255,255,255,.16);\n  --hair:rgba(255,255,255,.14);\n  --chip:rgba(255,255,255,.09);\n  --chip-ink:#C9CDD5;\n  --chip-on:#fff;\n  --chip-on-bg:rgba(255,255,255,.16);\n  --blue:#0A84FF;\n  --blue-soft:rgba(10,132,255,.20);\n  --amber:#FFB340;\n  --amber-soft:rgba(255,179,64,.18);\n  --slate:#9DB0C7;\n  --slate-soft:rgba(157,176,199,.16);\n  --shadow-s:0 1px 2px rgba(0,0,0,.5),0 6px 18px -10px rgba(0,0,0,.9);\n  --shadow-m:0 2px 6px rgba(0,0,0,.55),0 18px 40px -20px rgba(0,0,0,1);\n  --seg-bg:rgba(255,255,255,.10);\n  --seg-knob:rgba(255,255,255,.18);\n}\n:host(.fs-xl){--fsx:1.16}\n:host{margin:0;padding:0}\n:host{\n  background:\n    radial-gradient(120% 60% at 50% 0%, rgba(0,122,255,.06), transparent 70%),\n    var(--page);\n  color:var(--ink);\n  font-family:var(--font);\n  -webkit-font-smoothing:antialiased;\n  -webkit-text-size-adjust:100%;\n  overflow-x:hidden;\n  padding-bottom:calc(18px + env(safe-area-inset-bottom));\n}\n.wrap{\n  max-width:440px; margin:0 auto;\n  padding:calc(10px + env(safe-area-inset-top)) 12px 0;\n  display:flex; flex-direction:column; gap:10px;\n}\n\n/* ── 머리말 ─────────────────────────────────────────────── */\n.head{display:flex; align-items:center; gap:10px; padding:2px 4px 0; min-width:0}\n.head-l{flex:1 1 auto; min-width:0}\n.kicker{\n  display:inline-flex; align-items:center; gap:4px;\n  font-size:calc(9.5px * var(--fsx)); font-weight:800; letter-spacing:.04em;\n  color:var(--blue); text-transform:uppercase; margin-bottom:2px;\n}\n.head h1{\n  margin:0; font-size:calc(18px * var(--fsx)); font-weight:800; letter-spacing:-.035em;\n  line-height:1.18; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\n}\n.head p{\n  margin:2px 0 0; font-size:calc(10.5px * var(--fsx)); font-weight:600;\n  color:var(--ink-3); letter-spacing:-.02em; white-space:nowrap;\n  overflow:hidden; text-overflow:ellipsis;\n}\n.theme-btn{\n  flex:none; width:58px; height:30px; border:0; padding:2px; border-radius:999px;\n  display:flex; align-items:center; position:relative; cursor:pointer;\n  background:var(--glass); -webkit-backdrop-filter:blur(16px) saturate(180%);\n  backdrop-filter:blur(16px) saturate(180%);\n  box-shadow:inset 0 .5px 0 var(--glass-edge),inset 0 0 0 .5px var(--hair),var(--shadow-s);\n  font-family:inherit;\n}\n.theme-btn i{\n  position:absolute; top:2px; left:2px; width:26px; height:26px; border-radius:50%;\n  background:var(--glass-solid); box-shadow:0 1px 3px rgba(16,24,40,.22);\n  transition:transform .3s cubic-bezier(.32,.72,0,1);\n}\n:host([data-theme=\"dark\"]) .theme-btn i{transform:translateX(28px)}\n.theme-btn span{flex:1; display:flex; align-items:center; justify-content:center; color:var(--ink-2); z-index:1}\n.theme-btn svg{width:13px; height:13px}\n:host([data-theme=\"light\"]) .theme-btn .m-sun{color:#0E1013}\n:host([data-theme=\"dark\"]) .theme-btn .m-moon{color:#F3F3F6}\n\n/* ── 고지 배너 ──────────────────────────────────────────── */\n.notice{\n  display:flex; gap:8px; align-items:flex-start;\n  padding:9px 11px; border-radius:14px;\n  background:var(--card); border:.5px solid var(--line);\n  box-shadow:var(--shadow-s);\n  font-size:calc(10.5px * var(--fsx)); line-height:1.42; color:var(--ink-2);\n  letter-spacing:-.015em; word-break:keep-all;\n}\n.notice b{color:var(--ink); font-weight:700}\n.notice .ni{\n  flex:none; width:15px; height:15px; border-radius:50%; margin-top:1px;\n  background:var(--blue-soft); color:var(--blue);\n  display:flex; align-items:center; justify-content:center;\n  font-size:10px; font-weight:900; font-style:normal;\n}\n\n/* ── 3D 뷰 ──────────────────────────────────────────────── */\n.viz{\n  position:relative; border-radius:22px; overflow:hidden; isolation:isolate;\n  height:clamp(320px, 46vh, 410px);\n  background:#DCEBFA;\n  box-shadow:\n    inset 0 0 0 .5px rgba(255,255,255,.7),\n    0 0 0 .5px rgba(30,40,60,.14),\n    0 16px 38px -20px rgba(16,24,40,.55),\n    0 2px 6px rgba(16,24,40,.06);\n  touch-action:pan-y;\n}\n:host([data-theme=\"dark\"]) .viz{\n  background:#0A101C;\n  box-shadow:inset 0 0 0 .5px rgba(255,255,255,.10),0 0 0 .5px rgba(0,0,0,.9),\n    0 18px 44px -20px rgba(0,0,0,.95);\n}\n/* v306 — WebGL(Three.js) GPU 3D 레이어. 2D 캔버스는 배지·이름표·태양궤적 오버레이만 얹는다. */\n#gcv{position:absolute; inset:0; width:100%; height:100%; display:block; z-index:0;\n  pointer-events:none; background:#DCEBFA}\n/* 필터를 걸면 WebGL 캔버스가 합성 레이어로 한 번 더 복사된다(캡처·성능 모두 손해) —\n   색은 팔레트에서 맞춘다. */\n:host([data-theme=\"dark\"]) #gcv{background:#060B16}\n#cv{display:block; width:100%; height:100%; touch-action:none; cursor:grab;\n  /* v317 — 캔버스는 맨 아래(z 0). 위에 얹히는 시점·방 칩(z 6)이 클릭을 받아야 한다.\n     v306 의 z-index:1 이 칩을 캔버스 아래로 깔아 '눌러도 반응 없음'을 만들었다. */\n  position:relative; z-index:0; background:transparent;\n  /* v272 — 과하게 바랜 톤을 조금 살린다(합성 단계라 프레임 비용 없음) */\n  filter:saturate(1.26) contrast(1.03)}\n#cv:active{cursor:grabbing}\n\n/* v273 — 시간·고도·그림자 HUD 를 3D 화면 위에서 걷고 아래 칸(시간 패널) 안 한 줄로 옮겼다.\n   화면 위에는 나침반만 남겨 일조량 뷰를 가리지 않는다. */\n.s3meta{\n  display:flex; align-items:center; gap:8px; margin:8px 2px 0;\n}\n.s3meta .mi{\n  flex:1 1 auto; min-width:0; display:flex; align-items:baseline; gap:6px;\n  font-size:calc(10px * var(--fsx)); font-weight:800; color:var(--ink-2);\n  letter-spacing:-.01em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\n}\n.s3meta .mi b{\n  font-weight:900; color:var(--ink); font-size:calc(10.5px * var(--fsx));\n  letter-spacing:-.02em; font-variant-numeric:tabular-nums;\n}\n.s3meta .mi i{\n  font-style:normal; font-weight:700; color:var(--ink-3);\n  font-variant-numeric:tabular-nums; overflow:hidden; text-overflow:ellipsis;\n}\n.s3meta .mi em{font-style:normal; color:var(--amber); font-size:11px; font-weight:900}\n\n.compass{\n  position:absolute; z-index:5; right:10px; top:10px; width:42px; height:42px; border-radius:50%;\n  background:var(--glass-ov);\n  box-shadow:inset 0 .5px 0 var(--glass-edge),inset 0 0 0 .5px var(--hair),var(--shadow-s);\n  pointer-events:none; display:grid; place-items:center;\n}\n.compass .dial{position:relative; width:30px; height:30px}\n.compass .n{\n  position:absolute; left:50%; top:0; transform:translateX(-50%);\n  font-size:7.5px; font-weight:900; color:var(--amber); letter-spacing:0;\n}\n.compass .s{\n  position:absolute; left:50%; bottom:0; transform:translateX(-50%);\n  font-size:7.5px; font-weight:900; color:var(--ink-3); letter-spacing:0;\n}\n.compass .nd{\n  position:absolute; left:50%; top:9px; width:1px; height:5px;\n  transform:translateX(-50%); background:var(--amber); border-radius:1px;\n}\n.compass .sundot{\n  position:absolute; left:50%; top:50%; width:5px; height:5px; border-radius:50%;\n  margin:-2.5px 0 0 -2.5px; background:#FFD60A; box-shadow:0 0 4px rgba(255,214,10,.9);\n}\n\n/* v264 — 화면 위 조작 묶음(시점 칩 · 창가 방 칩)은 한 줄씩 쌓아 올린다 */\n.ctlbar{\n  position:absolute; z-index:6; left:8px; right:8px; bottom:9px;\n  display:flex; flex-direction:column; align-items:center; gap:5px;\n  pointer-events:none;\n}\n.ctlbar>*{pointer-events:auto}\n.views,.bays{\n  display:flex; gap:3px; padding:3px; border-radius:12px;\n  background:var(--glass-ov);\n  box-shadow:inset 0 .5px 0 var(--glass-edge),inset 0 0 0 .5px var(--hair),var(--shadow-s);\n  max-width:100%;\n}\n.views button,.bays button{\n  border:0; background:transparent; font-family:inherit; cursor:pointer;\n  padding:5px 7px; border-radius:9px;\n  font-size:calc(10.5px * var(--fsx)); font-weight:700; letter-spacing:-.02em;\n  color:var(--ink-2); white-space:nowrap; transition:background .18s,color .18s;\n}\n.bays button{padding:4px 6px; font-size:calc(10px * var(--fsx)); font-weight:800}\n.views button[aria-pressed=\"true\"],.bays button[aria-pressed=\"true\"]{background:var(--chip-on-bg); color:var(--chip-on); box-shadow:var(--shadow-s)}\n.bays button[aria-pressed=\"true\"]{background:var(--blue); color:#fff}\n:host([data-theme=\"light\"]) .views button[aria-pressed=\"true\"]{color:#0E1013}\n:host([data-theme=\"dark\"]) .views button[aria-pressed=\"true\"]{color:#fff}\n\n/* 창가 방 칩은 창가 모드에서만 */\n.wctl{display:none; flex-direction:column; align-items:center; gap:4px; max-width:100%}\n.viz.win .wctl{display:flex}\n\n/* 거리 프리셋 — v273 부터 아래 칸(시간 패널) 안 가로 칩으로 */\n.dists{\n  display:flex; flex:none; gap:2px; padding:2px; border-radius:11px; background:var(--seg-bg);\n}\n.dists button{\n  padding:4px 8px; border:0; border-radius:8px; cursor:pointer;\n  background:transparent; font-family:inherit; font-size:calc(9.5px * var(--fsx));\n  font-weight:800; letter-spacing:-.02em; color:var(--ink-2); white-space:nowrap;\n  transition:background .18s,color .18s;\n}\n.dists button[aria-pressed=\"true\"]{background:var(--blue); color:#fff; box-shadow:var(--shadow-s)}\n\n.zoomctl{\n  position:absolute; z-index:5; right:10px; bottom:48px; display:flex; align-items:center; gap:4px;\n  transition:opacity .25s;\n}\n.zoomctl button{\n  width:26px; height:26px; border:0; border-radius:9px; cursor:pointer;\n  font-family:inherit; font-size:15px; font-weight:700; line-height:1;\n  color:var(--ink); background:var(--glass-ov);\n  box-shadow:inset 0 .5px 0 var(--glass-edge),inset 0 0 0 .5px var(--hair),var(--shadow-s);\n  display:grid; place-items:center; padding:0;\n}\n.zoomctl button:active{transform:scale(.94)}\n.viz.win .zoomctl{bottom:78px}\n.zoombadge{\n  min-width:38px; height:22px; border-radius:8px; display:grid; place-items:center;\n  font-size:calc(9.5px * var(--fsx)); font-weight:800; font-variant-numeric:tabular-nums;\n  color:var(--ink-2); background:var(--glass-ov);\n  box-shadow:inset 0 .5px 0 var(--glass-edge),inset 0 0 0 .5px var(--hair),var(--shadow-s);\n  letter-spacing:-.01em;\n}\n\n.drag-hint{\n  position:absolute; left:50%; top:50%; transform:translate(-50%,-50%);\n  padding:6px 12px; border-radius:999px; pointer-events:none;\n  font-size:calc(10px * var(--fsx)); font-weight:700; color:var(--ink-2);\n  background:var(--glass-ov);\n  box-shadow:inset 0 .5px 0 var(--glass-edge),inset 0 0 0 .5px var(--hair),var(--shadow-s);\n  letter-spacing:-.01em; transition:opacity .5s; white-space:nowrap;\n}\n.drag-hint.off{opacity:0}\n.vis-badge{\n  position:absolute; left:10px; top:82px; pointer-events:none;\n  padding:3px 7px; border-radius:7px;\n  font-size:calc(8px * var(--fsx)); font-weight:800; letter-spacing:-.01em;\n  color:var(--ink-3); background:var(--glass-ov);\n  box-shadow:inset 0 0 0 .5px var(--hair); white-space:nowrap;\n}\n\n/* ── 패널 공통 ──────────────────────────────────────────── */\n.panel{\n  padding:11px 12px 12px; border-radius:18px;\n  background:var(--card); border:.5px solid var(--line);\n  box-shadow:var(--shadow-s);\n}\n.p-lab{\n  font-size:calc(9.5px * var(--fsx)); font-weight:800; color:var(--ink-3);\n  letter-spacing:.02em; text-transform:uppercase; margin:0 2px 7px;\n}\n/* v275 — 계절 칩은 글자 한 줄(봄·여름·가을·겨울)만. 밑의 남중고도·절기 숫자는 걷었다 */\n.seasons{display:grid; grid-template-columns:repeat(4,1fr); gap:5px}\n.season{\n  border:.5px solid var(--line); background:var(--chip); cursor:pointer;\n  border-radius:10px; padding:5px 3px; font-family:inherit; color:var(--ink-2);\n  display:flex; align-items:center; justify-content:center;\n  transition:background .18s,color .18s,border-color .18s;\n}\n.season b{font-size:calc(11.5px * var(--fsx)); font-weight:800; letter-spacing:-.03em; line-height:1.12}\n.season[aria-pressed=\"true\"]{background:var(--blue); border-color:transparent; color:#fff}\n.sundetail{\n  margin:8px 2px 0; font-size:calc(9.5px * var(--fsx)); font-weight:700;\n  color:var(--ink-3); letter-spacing:-.01em;\n}\n.sundetail b{color:var(--amber)}\n\n.timebar{display:flex; align-items:center; gap:9px; margin-top:9px}\n.play{\n  flex:none; display:flex; align-items:center; gap:4px; cursor:pointer;\n  border:0; border-radius:11px; padding:7px 9px; font-family:inherit;\n  background:var(--chip); color:var(--ink-2);\n  font-size:calc(9.5px * var(--fsx)); font-weight:800; letter-spacing:-.02em;\n  white-space:nowrap;\n}\n.play svg{width:11px; height:11px; fill:currentColor}\n.play em{font-style:normal}\n.play.playing{background:var(--blue); color:#fff}\n.timewrap{flex:1 1 auto; min-width:0}\n.timeline{display:flex; align-items:baseline; justify-content:space-between; gap:8px}\n.timeline b{\n  font-size:calc(15px * var(--fsx)); font-weight:800; letter-spacing:-.03em;\n  font-variant-numeric:tabular-nums;\n}\n.timeline span{\n  font-size:calc(9px * var(--fsx)); font-weight:700; color:var(--ink-3);\n  letter-spacing:-.01em; white-space:nowrap;\n}\n/* v275 — 그림자 길이는 전체화면 시간 줄에서만(카드에는 이미 방위·그림자 줄이 있다) */\n.timeline .sh{display:none}\ninput[type=range]{\n  -webkit-appearance:none; appearance:none; width:100%; height:22px;\n  background:transparent; margin:0; font-family:inherit;\n}\ninput[type=range]::-webkit-slider-runnable-track{\n  height:4px; border-radius:2px; background:var(--seg-bg);\n}\ninput[type=range]::-webkit-slider-thumb{\n  -webkit-appearance:none; appearance:none; width:18px; height:18px; border-radius:50%;\n  background:#fff; border:.5px solid rgba(0,0,0,.06);\n  box-shadow:0 1px 4px rgba(16,24,40,.28),0 4px 10px -4px rgba(16,24,40,.4);\n  margin-top:-7px;\n}\ninput[type=range]::-moz-range-track{height:4px; border-radius:2px; background:var(--seg-bg)}\ninput[type=range]::-moz-range-thumb{\n  width:18px; height:18px; border:0; border-radius:50%; background:#fff;\n  box-shadow:0 1px 4px rgba(16,24,40,.28);\n}\n.strip{display:grid; grid-template-columns:repeat(12,1fr); gap:3px; margin-top:2px}\n.strip button{\n  height:13px; border:0; border-radius:3px; background:var(--seg-bg);\n  cursor:pointer; padding:0;\n}\n.strip button.on{background:rgba(255,180,60,.85)}\n.strip button.night{background:rgba(90,105,140,.20)}\n.strip button.now{outline:1.6px solid var(--ink); outline-offset:1px}\n.striplab{\n  display:grid; grid-template-columns:repeat(12,1fr); gap:3px; margin-top:3px;\n  font-size:calc(7.5px * var(--fsx)); font-weight:700; color:var(--ink-3);\n  font-variant-numeric:tabular-nums; text-align:center;\n}\n\n.blkbar{display:grid; grid-template-columns:repeat(4,1fr); gap:4px; margin-bottom:8px}\n.blkbar button{\n  border:.5px solid var(--line); background:var(--chip); cursor:pointer;\n  border-radius:9px; padding:5px 2px; font-family:inherit;\n  font-size:calc(10px * var(--fsx)); font-weight:800; color:var(--ink-2); letter-spacing:-.02em;\n}\n.blkbar button[aria-pressed=\"true\"]{background:var(--chip-on-bg); color:var(--chip-on); border-color:transparent; box-shadow:var(--shadow-s)}\n:host([data-theme=\"light\"]) .blkbar button[aria-pressed=\"true\"]{color:#0E1013}\n:host([data-theme=\"dark\"]) .blkbar button[aria-pressed=\"true\"]{color:#fff}\n\n.selectwrap{position:relative; min-width:0}\n.selectwrap select{\n  width:100%; -webkit-appearance:none; appearance:none;\n  padding:9px 30px 9px 11px; border-radius:11px; border:.5px solid var(--line);\n  background:var(--chip); color:var(--ink); font-family:inherit;\n  font-size:calc(11.5px * var(--fsx)); font-weight:800; letter-spacing:-.02em;\n  cursor:pointer;\n}\n.selectwrap::after{\n  content:\"\"; position:absolute; right:12px; top:50%; width:6px; height:6px;\n  border-right:1.7px solid var(--ink-3); border-bottom:1.7px solid var(--ink-3);\n  transform:translateY(-70%) rotate(45deg); pointer-events:none;\n}\n\n.floorsrow{display:flex; align-items:center; gap:9px; margin-top:8px}\n.floorsrow .flab{\n  flex:none; font-size:calc(9.5px * var(--fsx)); font-weight:800; color:var(--ink-3);\n  letter-spacing:.02em; width:16px;\n}\n.floorsrow .timewrap{flex:1 1 auto; min-width:0}\n.fval{\n  flex:none; display:flex; align-items:baseline; gap:1px; min-width:52px; justify-content:flex-end;\n  font-variant-numeric:tabular-nums;\n}\n.fval b{font-size:calc(15px * var(--fsx)); font-weight:800; letter-spacing:-.03em}\n.fval small{font-size:calc(9px * var(--fsx)); font-weight:700; color:var(--ink-3)}\n\n.linebar{display:grid; grid-template-columns:repeat(3,1fr); gap:5px; margin-top:9px}\n.linebar button{\n  border:.5px solid var(--line); background:var(--chip); cursor:pointer;\n  border-radius:10px; padding:6px 2px; font-family:inherit;\n  display:flex; flex-direction:column; align-items:center; gap:0;\n  color:var(--ink-2);\n}\n.linebar button b{font-size:calc(11px * var(--fsx)); font-weight:800; letter-spacing:-.02em; font-variant-numeric:tabular-nums}\n.linebar button i{font-style:normal; font-size:calc(8px * var(--fsx)); font-weight:700; opacity:.7}\n.linebar button[aria-pressed=\"true\"]{background:var(--blue); border-color:transparent; color:#fff}\n.linebar button[aria-pressed=\"true\"] i{opacity:.85}\n\n.verdict{\n  display:flex; align-items:center; gap:9px; margin-top:10px;\n  padding:9px 10px; border-radius:14px; background:var(--chip);\n  transition:background .25s;\n}\n.verdict[data-state=\"sun\"]{background:var(--amber-soft)}\n.verdict[data-state=\"night\"]{background:rgba(90,105,140,.14)}\n.verdict .vi{\n  flex:none; width:34px; height:34px; border-radius:50%; display:grid; place-items:center;\n  font-size:17px; background:rgba(255,255,255,.65); box-shadow:0 1px 3px rgba(16,24,40,.10);\n}\n:host([data-theme=\"dark\"]) .verdict .vi{background:rgba(255,255,255,.10)}\n.verdict .vt{min-width:0; flex:1 1 auto}\n.verdict .vt b{display:block; font-size:calc(13px * var(--fsx)); font-weight:800; letter-spacing:-.03em}\n.verdict .vt span{\n  display:block; font-size:calc(9.5px * var(--fsx)); font-weight:600; color:var(--ink-2);\n  margin-top:2px; letter-spacing:-.015em; word-break:keep-all;\n}\n\n.stats{display:grid; grid-template-columns:1fr 1fr; gap:7px; margin-top:8px}\n.stats.four{grid-template-columns:1fr 1fr}\n.stat{\n  padding:9px 10px 10px; border-radius:13px; background:var(--chip);\n  min-width:0;\n}\n.stat b{\n  display:block; font-size:calc(15px * var(--fsx)); font-weight:800; letter-spacing:-.035em;\n  font-variant-numeric:tabular-nums; line-height:1.1;\n}\n.stat span{\n  display:block; font-size:calc(9px * var(--fsx)); font-weight:700; color:var(--ink-3);\n  margin-top:3px; letter-spacing:-.01em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\n}\n\n.tbl{width:100%; border-collapse:collapse; margin-top:8px; font-variant-numeric:tabular-nums}\n.tbl th,.tbl td{\n  padding:6px 3px; text-align:right; font-size:calc(10.5px * var(--fsx));\n  letter-spacing:-.02em;\n}\n.tbl th{\n  font-size:calc(8.5px * var(--fsx)); font-weight:800; color:var(--ink-3);\n  border-bottom:.5px solid var(--line); padding-bottom:7px;\n}\n.tbl th:first-child,.tbl td:first-child{text-align:left; font-weight:800; white-space:nowrap}\n.tbl td{border-bottom:.5px solid var(--line); font-weight:700; color:var(--ink-2)}\n.tbl tr:last-child td{border-bottom:0}\n.tbl td.hi{color:var(--ink); font-weight:800}\n.tbl .sw{display:inline-block; width:6px; height:6px; border-radius:50%; margin-right:5px; vertical-align:1px}\n.tbl .sw.w{background:#6FA8DC}\n.tbl .sw.e{background:#9BC08A}\n.tbl .sw.s{background:#F2B45C}\n\n.note{\n  margin:9px 2px 0; font-size:calc(9px * var(--fsx)); line-height:1.5;\n  color:var(--ink-3); letter-spacing:-.01em; word-break:keep-all;\n}\n.note b{color:var(--ink-2)}\n.foot{\n  margin:2px 4px 0; font-size:calc(8.5px * var(--fsx)); line-height:1.55;\n  color:var(--ink-3); letter-spacing:-.01em; word-break:keep-all;\n}\n.foot b{color:var(--ink-2)}\n\n/* ══════════════════════════════════════════════════════════════════\n   앱 카드 보정 · 전체화면 (v262)\n   · 카드: 앱 섹션 안에 들어가는 높이·여백만 손본다\n   · .s3-fs: 마운트가 '크게 보기'에서 host 에 붙이는 전체화면 클래스\n     — 3D 뷰가 화면을 꽉 채우고, 계절·시간·동/층은 하단 유리 독/\n       시트로만 올린다(카드 더미를 스크롤하던 v259 방식을 버린다)\n   ══════════════════════════════════════════════════════════════════ */\n:host{display:block;background:none;color:var(--ink);font-family:inherit;\n  -webkit-text-size-adjust:100%;contain:content}\n:host .wrap{max-width:none;padding:0;gap:10px}\n:host .viz{height:clamp(286px,42vh,368px)}\n:host .foot{margin-bottom:0}\n:host .notice{margin-top:0}\n:host .lower{display:flex;flex-direction:column;gap:10px}\n\n/* 전체화면 시트 머리 · 스크림은 카드에서는 숨긴다 */\n.fshead,.fsscrim{display:none}\n\n:host(.s3-fs){position:relative;height:100%;background:var(--page);contain:layout paint}\n:host(.s3-fs) .wrap{position:absolute;inset:0;display:block;padding:0;gap:0}\n:host(.s3-fs) .viz{position:absolute;inset:0;height:auto;border-radius:0;box-shadow:none}\n:host(.s3-fs) .notice,:host(.s3-fs) .foot{display:none}\n:host(.s3-fs) .vis-badge{display:none}\n:host(.s3-fs) .drag-hint{display:none}\n/* 독·시트가 가리지 않게 뷰 프리셋·줌은 독 위로 */\n:host(.s3-fs) .ctlbar{bottom:calc(var(--s3-dock, 140px) + 10px)}\n:host(.s3-fs) .zoomctl{bottom:calc(var(--s3-dock, 140px) + 46px)}\n:host(.s3-fs) .viz.win .zoomctl{bottom:calc(var(--s3-dock, 140px) + 84px)}\n\n/* v264 — 아래 독 접기/펼치기 (v275 — 손잡이 줄을 더 얇게) */\n.dockfold{display:none}\n:host(.s3-fs) .dockfold{\n  display:flex; align-items:center; justify-content:center; gap:5px;\n  margin:-2px auto 3px; padding:0 10px; height:12px; width:auto;\n  border:0; background:none; font-family:inherit; cursor:pointer;\n  color:var(--ink-3); font-size:calc(9px * var(--fsx)); font-weight:800; letter-spacing:-.01em;\n}\n:host(.s3-fs) .dockfold i{display:block; width:34px; height:4px; border-radius:2px; background:var(--seg-bg)}\n:host(.s3-fs) .dockfold em{font-style:normal; opacity:.9}\n:host(.s3-fs) .dockfold b{font-weight:900; font-size:10px; line-height:1; margin-top:-2px; transition:transform .25s}\n:host(.s3-fs.dock-min) .dockfold b{transform:rotate(180deg)}\n/* 접힌 독 — 시간·재생 한 줄만 */\n:host(.s3-fs.dock-min) .panel[data-s3=\"time\"] .p-lab,\n:host(.s3-fs.dock-min) .panel[data-s3=\"time\"] .seasons,\n:host(.s3-fs.dock-min) .panel[data-s3=\"time\"] .sundetail,\n:host(.s3-fs.dock-min) .panel[data-s3=\"time\"] .s3meta,\n:host(.s3-fs.dock-min) .panel[data-s3=\"time\"] .strip,\n:host(.s3-fs.dock-min) .panel[data-s3=\"time\"] .striplab{display:none}\n:host(.s3-fs.dock-min) .panel[data-s3=\"time\"]{padding:5px 10px 6px; border-radius:18px}\n:host(.s3-fs.dock-min) .panel[data-s3=\"time\"] .timebar{margin-top:0}\n:host(.s3-fs.dock-min) .panel[data-s3=\"time\"] .dockfold{margin:0 auto 2px; height:10px}\n:host(.s3-fs.dock-min) .panel[data-s3=\"time\"] .play{padding:5px 8px}\n\n/* 하단 유리 독 — 계절 · 시간 (v275 · 반투명 유리 + 컴팩트 4줄)\n   뒤의 3D 화면이 은은하게 비치도록 락색 배경 + backdrop-filter 를 쓴다.\n   봄·여름·가을·겨울 / 일출·일몰 · 보는 거리 / 시간·방위·고도·그림자 / 슬라이더 */\n:host(.s3-fs) .panel[data-s3=\"time\"]{\n  position:absolute;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:6;\n  display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;\n  column-gap:8px;row-gap:0;\n  padding:6px 10px 7px;border-radius:20px;\n  /* v276 — 뒤의 3D 건물·지형·마루가 훨씬 투명하게 비치도록 유리 알파를 낮춘다(0.62 → 0.38).\n     내부 글자·버튼 가독성은 아래 칸 자체 배경(--seg-bg)과 글자색이 맡는다. */\n  background:rgba(255,255,255,.38);\n  -webkit-backdrop-filter:blur(14px) saturate(150%);\n  backdrop-filter:blur(14px) saturate(150%);\n  border:.5px solid rgba(255,255,255,.62);\n  box-shadow:inset 0 .5px 0 rgba(255,255,255,.72),\n    0 1px 2px rgba(16,24,40,.10),0 16px 38px -18px rgba(16,24,40,.45);\n}\n:host(.s3-fs[data-theme=\"dark\"]) .panel[data-s3=\"time\"]{\n  background:rgba(20,24,32,.42);\n  -webkit-backdrop-filter:blur(14px) saturate(150%);\n  backdrop-filter:blur(14px) saturate(150%);\n  border-color:rgba(255,255,255,.14);\n  box-shadow:inset 0 .5px 0 rgba(255,255,255,.12),\n    0 1px 2px rgba(0,0,0,.45),0 16px 40px -18px rgba(0,0,0,.85);\n}\n:host(.s3-fs) .panel[data-s3=\"time\"] .p-lab,\n:host(.s3-fs) .panel[data-s3=\"time\"] .strip,\n:host(.s3-fs) .panel[data-s3=\"time\"] .striplab{display:none}\n/* 줄 배치 — 접기 / 계절 / 일출·일몰 + 거리 칩 / 시간·슬라이더 */\n:host(.s3-fs) .panel[data-s3=\"time\"] .dockfold{grid-column:1/-1;grid-row:1}\n:host(.s3-fs) .panel[data-s3=\"time\"] .seasons{grid-column:1/-1;grid-row:2}\n:host(.s3-fs) .panel[data-s3=\"time\"] .sundetail{grid-column:1;grid-row:3;margin:5px 0 0;min-width:0;\n  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n:host(.s3-fs) .panel[data-s3=\"time\"] .s3meta{grid-column:2;grid-row:3;margin:5px 0 0}\n:host(.s3-fs) .panel[data-s3=\"time\"] .s3meta .mi{display:none}\n:host(.s3-fs) .panel[data-s3=\"time\"] .timebar{grid-column:1/-1;grid-row:4;margin-top:5px}\n:host(.s3-fs) .panel[data-s3=\"time\"] .timeline .sh{display:inline}\n:host(.s3-fs) .panel[data-s3=\"time\"] .timebar .play{padding:5px 8px}\n:host(.s3-fs) .panel[data-s3=\"time\"] .timeline b{font-size:calc(14px * var(--fsx))}\n:host(.s3-fs) .panel[data-s3=\"time\"] input[type=range]{height:20px}\n\n/* 시트 — 동·층·지형·표 (아래에서 올라온다) */\n:host(.s3-fs) .lower{\n  position:absolute;left:0;right:0;bottom:0;z-index:8;height:min(76%, 580px);\n  margin:0;padding:8px 12px calc(16px + env(safe-area-inset-bottom));\n  display:flex;flex-direction:column;gap:10px;\n  background:var(--page);border-radius:24px 24px 0 0;\n  box-shadow:0 -16px 44px rgba(0,0,0,.28);\n  overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;\n  transform:translateY(103%);transition:transform .38s cubic-bezier(.32,.72,0,1);\n  will-change:transform}\n:host(.s3-fs.unit-open) .lower{transform:none}\n:host(.s3-fs) .fshead{display:flex;align-items:center;gap:8px;position:sticky;top:0;z-index:2;\n  margin:-8px -12px 0;padding:8px 12px 7px;background:var(--page)}\n:host(.s3-fs) .fshead .grab{width:34px;height:4px;border-radius:2px;background:var(--line);flex:none}\n:host(.s3-fs) .fshead b{flex:1 1 auto;min-width:0;font-size:calc(12px * var(--fsx));font-weight:800;\n  letter-spacing:-.03em;text-align:center}\n:host(.s3-fs) .fshead .fsx{flex:none;width:30px;height:30px;border-radius:50%;border:0;\n  background:rgba(118,118,128,.14);color:var(--ink);display:grid;place-items:center;cursor:pointer;font-size:13px;font-weight:800}\n:host(.s3-fs) .fsscrim{display:block;position:absolute;inset:0;z-index:7;background:rgba(0,0,0,.30);\n  opacity:0;pointer-events:none;transition:opacity .3s ease}\n:host(.s3-fs.unit-open) .fsscrim{opacity:1;pointer-events:auto}\n\n:host(.s3-fs.sheet-shut) .lower{transition:none!important; transform:translateY(103%)!important; visibility:hidden}\n:host(.s3-fs.sheet-shut) .fsscrim{transition:none!important; opacity:0!important}\n\n@media (prefers-reduced-motion: reduce){\n  :host(.s3-fs) .lower{transition:none}\n}\n\n/* ══════════════════════════════════════════════════════════════════\n   v266 · 직방 3D 단지투어 스타일 — 동·호수 중심 표기\n   ══════════════════════════════════════════════════════════════════ */\n.hud-u{display:flex;align-items:center;gap:5px;margin:0 0 5px;\n  font-size:calc(9.5px * var(--fsx));font-weight:800;letter-spacing:-.021em;\n  white-space:nowrap;color:var(--ink);font-variant-numeric:tabular-nums}\n.hud-u i{flex:none;width:5px;height:5px;border-radius:50%;background:var(--blue)}\n.linebar button{padding:6px 1px 5px}\n.linebar button b{font-size:calc(12px * var(--fsx));letter-spacing:-.03em}\n.linebar button i{font-size:calc(7.5px * var(--fsx));letter-spacing:-.02em;opacity:.66}\n.linebar button[aria-pressed=\\\"true\\\"] i{opacity:.9}\n.hon{margin:7px 2px 0;font-size:calc(8.5px * var(--fsx));line-height:1.45;\n  color:var(--ink-3);letter-spacing:-.01em;word-break:keep-all}\n.hon b{color:var(--blue);font-weight:800}\n/* 창가 미니 평면도가 서면 확대·축소 버튼을 그 위로 올린다 */\n.viz.win .zoomctl{bottom:calc(78px + var(--planH, 0px))}\n:host(.s3-fs) .viz.win .zoomctl{bottom:calc(var(--s3-dock, 180px) + 84px + var(--planH, 0px))}\n\n/* ══════════════════════════════════════════════════════════════════\n   v268 · 6구역 배치도에서 딴 경계·동 매스(20개동)\n   · 경계·동 배지는 부산시 정비사업 통합홈페이지 6구역 배치도(2018-12-10 등록)를\n     축척 환산(0.13049 m/px, 정북)해 만들었다.\n   · v271 — 무게중심을 브이월드 공식 중심(147.6,-85.6)에 맞춰 62m 남쪽으로 옮겼다가,\n     v298 — 30M 도로 북측·5구역과 겹치지 않는 v268 자리(중심 147.6,-147.6)로 되돌렸다.\n   · 창가(1인칭)에서도 6구역 매스가 보이고, 시트 토글로 우리 창가 일조 계산에\n     포함/제외를 바꿀 수 있다(기본 포함).\n   v267 · 옆 구역(서금사6구역) 요약 시트\n   · 카드에서는 카드 안에 펼치고(z6-inline), 전체화면에서는 v265 시트를 그대로 쓴다(z6-open)\n   ══════════════════════════════════════════════════════════════════ */\n.z6panel{display:none}\n:host(.z6-inline) .z6panel{display:block}\n:host(.s3-fs.z6-open) .z6panel{display:block}\n:host(.s3-fs.z6-open) .panel[data-s3=\"unit\"],\n:host(.s3-fs.z6-open) .panel[data-s3=\"terrain\"],\n:host(.s3-fs.z6-open) .panel[data-s3=\"tbl\"]{display:none}\n.z6t{margin:1px 2px 0}\n.z6t b{display:block;font-size:calc(13px * var(--fsx));font-weight:800;letter-spacing:-.03em}\n.z6t em{display:block;margin-top:2px;font-style:normal;font-size:calc(9.5px * var(--fsx));\n  font-weight:700;color:var(--ink-3);letter-spacing:-.01em}\n.z6t .stats{margin-top:8px}\n.z6rows{margin-top:9px;border-top:.5px solid var(--line)}\n.z6row{display:flex;align-items:baseline;gap:10px;padding:6px 2px;border-bottom:.5px solid var(--line)}\n.z6row:last-child{border-bottom:0}\n.z6row b{flex:none;font-size:calc(9px * var(--fsx));font-weight:800;color:var(--ink-3);letter-spacing:-.01em}\n.z6row span{flex:1 1 auto;min-width:0;text-align:right;font-size:calc(11px * var(--fsx));\n  font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums}\n.z6close{display:none}\n/* v268 — 6구역 매스를 우리 창가 일조 계산에 넣을지 */\n.z6tg{display:flex;align-items:center;gap:9px;margin:10px 2px 0;padding:10px 11px;\n  border-radius:12px;background:var(--chip, rgba(120,130,150,.10));cursor:pointer;-webkit-tap-highlight-color:transparent}\n.z6tg input{position:absolute;opacity:0;width:0;height:0}\n.z6tg i{flex:none;position:relative;width:34px;height:20px;border-radius:10px;\n  background:rgba(120,130,150,.35);transition:background .18s ease}\n.z6tg i::after{content:\"\";position:absolute;left:2px;top:2px;width:16px;height:16px;border-radius:50%;\n  background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.28);transition:transform .18s ease}\n.z6tg input:checked + i{background:#0A84FF}\n.z6tg input:checked + i::after{transform:translateX(14px)}\n.z6tg span{font-size:calc(11px * var(--fsx));font-weight:700;letter-spacing:-.02em;color:var(--ink)}\n.z6tg em{margin-left:auto;font-style:normal;font-size:calc(9.5px * var(--fsx));font-weight:800;color:var(--ink-3)}\n:host(.z6-inline) .z6close{display:block;width:100%;margin:10px 0 2px;padding:10px 0;\n  border:.5px solid var(--line);background:var(--chip);color:var(--ink-2);font:inherit;\n  font-size:calc(11px * var(--fsx));font-weight:800;letter-spacing:-.02em;border-radius:12px;cursor:pointer}\n:host(.z6-inline) .z6close:active{transform:scale(.99)}\n@media (max-width:360px){ .z6row span{font-size:calc(10.5px * var(--fsx))} }\n/* ══════════════════════════════════════════════════════════════════\n   v269 · `OOO동 세대 확인` 시트 — 동 배지를 누르면 아래에서 올라온다\n   · 층마다 예시 호수 3개(전면 좌·중·우). 호수를 누르면 그 세대 창가 뷰로 바로.\n   ══════════════════════════════════════════════════════════════════ */\n.usheet{\n  position:absolute; left:0; right:0; bottom:0; z-index:9; max-height:66%;\n  display:flex; flex-direction:column; overflow:hidden;\n  background:var(--card-solid); border-radius:22px 22px 0 0;\n  box-shadow:0 -12px 34px rgba(0,0,0,.26), inset 0 .5px 0 var(--glass-edge);\n  transform:translateY(103%); transition:transform .34s cubic-bezier(.32,.72,0,1);\n  will-change:transform;\n}\n.viz.usheet-open .usheet{transform:none}\n.usheet-h{flex:none;display:flex;align-items:center;gap:8px;padding:12px 14px 7px}\n.usheet-h b{flex:1 1 auto;min-width:0;font-size:calc(14px * var(--fsx));font-weight:800;letter-spacing:-.03em}\n.usheet-h .uh-sub{flex:none;font-size:calc(9px * var(--fsx));font-weight:700;color:var(--ink-3);letter-spacing:-.01em}\n.usheet-h button{flex:none;width:30px;height:30px;border:0;border-radius:50%;cursor:pointer;\n  background:var(--chip);color:var(--ink);font-family:inherit;font-size:13px;font-weight:800}\n.usheet-b{overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;\n  padding:0 10px calc(16px + env(safe-area-inset-bottom))}\n.urow{display:flex;align-items:center;gap:6px;padding:3px 2px}\n.urow b{width:34px;flex:none;font-size:calc(9.5px * var(--fsx));font-weight:800;color:var(--ink-3);\n  letter-spacing:-.02em;font-variant-numeric:tabular-nums}\n.urow button{\n  flex:1 1 0;border:.5px solid var(--line);background:var(--chip);border-radius:9px;\n  padding:8px 0;cursor:pointer;font-family:inherit;color:var(--ink);\n  font-size:calc(11px * var(--fsx));font-weight:800;letter-spacing:-.02em;\n  font-variant-numeric:tabular-nums;transition:background .15s,color .15s;\n}\n.urow button:active{transform:scale(.97)}\n.urow button.on{background:var(--blue);color:#fff;border-color:transparent}\n/* 세대 시트가 열리면 화면 위 동작 칩은 잠시 숨긴다 */\n.viz.usheet-open .ctlbar,.viz.usheet-open .zoomctl{opacity:0;pointer-events:none}\n.viz.usheet-open .ctlbar,.viz.usheet-open .zoomctl{transition:opacity .2s}\n/* 전체화면에서 세대 시트가 열리면 하단 시간 독은 잠시 숨긴다(시트를 가리지 않게) */\n:host(.s3-fs) .viz.usheet-open ~ .panel[data-s3=\"time\"]{opacity:0;pointer-events:none;transition:opacity .2s}\n",
  html: "\n\n\n  <section class=\"viz\" id=\"viz\">\n    <canvas id=\"gcv\" aria-hidden=\"true\"></canvas>\n    <canvas id=\"cv\" aria-label=\"3D 일조량 시뮬레이터\"></canvas>\n    <div class=\"compass\"><div class=\"dial\" id=\"dial\"><div class=\"n\">N</div><div class=\"nd\"></div><div class=\"s\">S</div><i class=\"sundot\" id=\"sundot\"></i></div></div>\n    <div class=\"ctlbar\" id=\"ctlbar\">\n      <div class=\"wctl\" id=\"wctl\">\n        <div class=\"bays\" id=\"bays\" role=\"group\" aria-label=\"창가 구조\">\n          <button type=\"button\" data-bay=\"-1\" aria-pressed=\"false\">4베이</button>\n          <button type=\"button\" data-bay=\"0\" aria-pressed=\"false\">작은방1</button>\n          <button type=\"button\" data-bay=\"1\" aria-pressed=\"true\">거실</button>\n          <button type=\"button\" data-bay=\"2\" aria-pressed=\"false\">작은방2</button>\n          <button type=\"button\" data-bay=\"3\" aria-pressed=\"false\">큰방</button>\n        </div>\n      </div>\n      <div class=\"views\" id=\"views\">\n        <button data-view=\"all\" aria-pressed=\"true\">전체</button>\n        <button data-view=\"s\" aria-pressed=\"false\">남향</button>\n        <button data-view=\"se\" aria-pressed=\"false\">남동향</button>\n        <button data-view=\"sw\" aria-pressed=\"false\">남서향</button>\n        <button data-view=\"window\" aria-pressed=\"false\">창가</button>\n      </div>\n    </div>\n    <div class=\"zoomctl\">\n      <div class=\"zoombadge\" id=\"zoomBadge\">1.0×</div>\n      <button id=\"zoomOut\" aria-label=\"축소\">−</button>\n      <button id=\"zoomIn\" aria-label=\"확대\">+</button>\n    </div>\n    <div class=\"drag-hint\" id=\"dragHint\">손가락으로 돌려 보세요 · 두 손가락 확대</div>\n    <div class=\"usheet\" id=\"uSheet\" aria-hidden=\"true\">\n      <div class=\"usheet-h\">\n        <b id=\"uSheetT\">104동 세대 확인</b>\n        <span class=\"uh-sub\" id=\"uSheetS\">예시 호수 · 실제 아님</span>\n        <button type=\"button\" id=\"uSheetX\" aria-label=\"세대 시트 닫기\">✕</button>\n      </div>\n      <div class=\"usheet-b\" id=\"uSheetB\"></div>\n    </div>\n  </section>\n\n  <section class=\"panel\" data-s3=\"time\">\n    <button type=\"button\" class=\"dockfold\" id=\"dockFold\" aria-expanded=\"true\" aria-label=\"아래 독 접기\">\n      <i></i><em id=\"dockFoldTxt\">접기</em><b>⌄</b>\n    </button>\n    <div class=\"p-lab\">계절 · 남중고도</div>\n    <div class=\"seasons\" id=\"seasons\">\n      <button class=\"season\" data-season=\"spring\" aria-pressed=\"false\"><b>봄</b></button>\n      <button class=\"season\" data-season=\"summer\" aria-pressed=\"false\"><b>여름</b></button>\n      <button class=\"season\" data-season=\"autumn\" aria-pressed=\"false\"><b>가을</b></button>\n      <button class=\"season\" data-season=\"winter\" aria-pressed=\"true\"><b>겨울</b></button>\n    </div>\n    <div class=\"sundetail\" id=\"sunDetail\">일출 07:28 · 일몰 17:14 · 낮 9시간 46분</div>\n\n    <!-- v273 · 화면 위 HUD 를 걷고 아래 칸으로 — 방위·그림자 길이 + 보는 거리 칩 -->\n    <div class=\"s3meta\">\n      <span class=\"mi\"><em id=\"metaSun\">☀</em><b id=\"metaDir\">남</b><i id=\"metaShadow\">그림자 최대 275m</i></span>\n      <div class=\"dists\" id=\"dists\" role=\"group\" aria-label=\"보는 거리\">\n        <button type=\"button\" data-dist=\"0\" aria-pressed=\"false\">가까이</button>\n        <button type=\"button\" data-dist=\"1\" aria-pressed=\"true\">중간</button>\n        <button type=\"button\" data-dist=\"2\" aria-pressed=\"false\">멀리</button>\n      </div>\n    </div>\n\n    <div class=\"timebar\">\n      <button class=\"play\" id=\"playBtn\" aria-label=\"하루 해의 이동\">\n        <svg id=\"playIcon\" viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M8 5.2v13.6L19 12z\"/></svg>\n        <em id=\"playTxt\">하루 해의 이동</em>\n      </button>\n      <div class=\"timewrap\">\n        <div class=\"timeline\"><b id=\"timeLabel\">12:00</b><span id=\"sunPhase\">남중 · 고도 31.3°</span><span class=\"sh\" id=\"sunShadow\">그림자 275m</span></div>\n        <input type=\"range\" id=\"timeRange\" min=\"420\" max=\"1080\" step=\"5\" value=\"720\" aria-label=\"시간대\">\n      </div>\n    </div>\n\n    <div class=\"strip\" id=\"strip\"></div>\n    <div class=\"striplab\"><span>07</span><span></span><span>09</span><span></span><span>11</span><span></span><span>13</span><span></span><span>15</span><span></span><span>17</span><span>18</span></div>\n  </section>\n\n  <div class=\"fsscrim\" id=\"fsScrim\"></div>\n\n  <div class=\"lower\" id=\"lower\">\n  <div class=\"fshead\"><span class=\"grab\"></span><b id=\"fsSheetTitle\">동 · 층 · 일조 자세히</b><button type=\"button\" class=\"fsx\" id=\"fsSheetX\" aria-label=\"자세히 닫기\">✕</button></div>\n\n  <section class=\"panel\" data-s3=\"unit\">\n    <div class=\"p-lab\">블록 · 동 · 층 · 호수</div>\n    <div class=\"blkbar\" id=\"blkbar\">\n      <button data-blk=\"-1\" aria-pressed=\"true\">전체</button>\n      <button data-blk=\"0\" aria-pressed=\"false\">5-1BL</button>\n      <button data-blk=\"1\" aria-pressed=\"false\">5-2BL</button>\n      <button data-blk=\"2\" aria-pressed=\"false\">5-3BL</button>\n    </div>\n    <div class=\"selectwrap\"><select id=\"sb\" aria-label=\"동 선택\"></select></div>\n\n    <div class=\"floorsrow\">\n      <div class=\"flab\">층</div>\n      <div class=\"timewrap\">\n        <input type=\"range\" id=\"floorRange\" min=\"1\" max=\"37\" step=\"1\" value=\"20\" aria-label=\"층 선택\">\n      </div>\n      <div class=\"fval\"><b id=\"floorVal\">20</b><small id=\"floorMax\">/37</small></div>\n    </div>\n\n    <div class=\"linebar\" id=\"linebar\">\n      <button data-line=\"0\" aria-pressed=\"false\"><b>2001</b><i>1호 · 좌</i></button>\n      <button data-line=\"1\" aria-pressed=\"true\"><b>2002</b><i>2호 · 중앙</i></button>\n      <button data-line=\"2\" aria-pressed=\"false\"><b>2003</b><i>3호 · 우</i></button>\n    </div>\n    <p class=\"hon\">호수는 <b>전면 좌·중·우 기준 예시 호수</b>입니다 (20층 2호 → 2002호). 실제 동·호수 추첨 전이라 확정 호수가 아닙니다.</p>\n    <p class=\"note srcnote\">구역 경계·지형은 브이월드·SRTM 30m 근사, 주변 도로는 OpenStreetMap, 주변 건물 <b>4,200여 동</b>은 건물통합정보(반경 830m) 외곽 상자, 실내 4베이·호수는 예시입니다. 확정 일조권은 인가 도면 기준.</p>\n\n    <div class=\"verdict\" id=\"verdict\" data-state=\"sun\">\n      <div class=\"vi\" id=\"verdictIcon\">☀️</div>\n      <div class=\"vt\"><b id=\"verdictTitle\">햇빛이 들어요</b><span id=\"verdictSub\">동지 12:00 · 남측 창 기준</span></div>\n    </div>\n    <div class=\"stats\">\n      <div class=\"stat\"><b id=\"statNow\">3시간 40분</b><span>지금까지 받은 햇빛</span></div>\n      <div class=\"stat\"><b id=\"statDay\">4시간 20분</b><span>동지 하루 일조 시간</span></div>\n    </div>\n    <p class=\"note\">확정 호별 평면 자료가 없어 <b>전면 파사드를 좌·중앙·우 3호</b>로 나눠 봅니다(예: 20층 → 2001·2002·2003호).\n      실제 세대 배치·발코니 깊이에 따라 달라질 수 있습니다.</p>\n  </section>\n\n  <section class=\"panel\" id=\"terrainPanel\" data-s3=\"terrain\">\n    <div class=\"p-lab\">지형 · 경사</div>\n    <div class=\"stats four\">\n      <div class=\"stat\"><b id=\"terrSlope\">12.3%</b><span>구역 평균 경사도</span></div>\n      <div class=\"stat\"><b id=\"terrRelief\">63m</b><span>구역 내 고저차</span></div>\n      <div class=\"stat\"><b id=\"terrHigh\">90m</b><span>최고 표고</span></div>\n      <div class=\"stat\"><b id=\"terrLow\">28m</b><span>최저 표고</span></div>\n    </div>\n    <p class=\"note\" id=\"terrNote\">서고동저(북동쪽으로 낮아짐) · 1m 등고선 표시 · SRTM 30m(수목·건물 포함 가능)</p>\n  </section>\n\n  <section class=\"panel\" data-s3=\"tbl\">\n    <div class=\"p-lab\" id=\"tblLab\">110동 · 층별 일조 시간</div>\n    <table class=\"tbl\" id=\"tbl\">\n      <thead><tr><th>계절</th><th>5층</th><th>15층</th><th>25층</th><th>최고층</th></tr></thead>\n      <tbody></tbody>\n    </table>\n    <p class=\"note\">일출~일몰 사이 10분 간격으로 선택한 라인 창에 해가 닿는 시간을 합산했습니다.\n      동별 표고와 앞 동 그림자, 능선 지형이 만드는 그늘을 함께 반영합니다. 발코니 상부 슬래브·차양은 반영하지 않았습니다.</p>\n  </section>\n\n  <!-- v267 · 옆 구역(서금사6구역) 요약 — 라벨·영역을 누르면 열린다 -->\n  <section class=\"panel z6panel\" id=\"z6Panel\" data-s3=\"zone6\" aria-label=\"서금사6구역 요약\">\n    <div class=\"z6t\">\n      <b>서금사재정비촉진6구역</b>\n      <em>서동 302-1204 일원 · 재개발</em>\n    </div>\n    <div class=\"stats four\">\n      <div class=\"stat\"><b>136,972㎡</b><span>구역 면적</span></div>\n      <div class=\"stat\"><b>2,543세대</b><span>계획 세대수</span></div>\n      <div class=\"stat\"><b>20개동</b><span>지하7층 · 지상40층</span></div>\n      <div class=\"stat\"><b>1,330명</b><span>조합원</span></div>\n    </div>\n    <div class=\"z6rows\">\n      <div class=\"z6row\"><b>상한용적률</b><span>285.46%</span></div>\n      <div class=\"z6row\"><b>건폐율</b><span>15.73%</span></div>\n      <div class=\"z6row\"><b>시공사</b><span>현대건설</span></div>\n      <div class=\"z6row\"><b>사업시행인가</b><span>2024.12.24</span></div>\n      <div class=\"z6row\"><b>진행 단계</b><span>관리처분 진행 중 · 착공 전</span></div>\n      <div class=\"z6row\"><b>조합 사무실</b><span>서동로 129, 3층 · 051-529-5600</span></div>\n      <div class=\"z6row\"><b>참고 시세</b><span>대지 평당 850만 원대</span></div>\n    </div>\n    <p class=\"note\"><b>2018.12.10 배치도 축척 환산 · 5·6구역 사이 30M 도로 북측</b>에 맞춘 배치입니다. 경계·동 매스는 배치도 청색 구역선을 축척 환산(0.13049 m/px)해 만들고, <b>5구역 경계와 겹치지 않게</b> 도로 북측에 두었습니다(건물 발치가 구역 경계 밖으로 나가지 않음). 사업시행인가(2024.12.24) 경계와는 다를 수 있습니다. 층수는 조감도 기준 예시(최고 지상 40층). 참고 시세는 재개발닷컴(거리 0.3km) 기준.</p>\n    <label class=\"z6tg\" for=\"z6Sun\"><input type=\"checkbox\" id=\"z6Sun\" checked><i></i><span>우리 창가 일조 계산에 6구역 포함</span><em id=\"z6SunSt\">켜짐</em></label>\n    <button type=\"button\" class=\"z6close\" id=\"z6Close\">6구역 요약 접기</button>\n  </section>\n  </div>\n\n  <p class=\"foot\" id=\"footSrc\">\n    <b>2026. 08 설계변경안(28쪽) 배치도·규모 기반</b> (검토 중인 변경안 · 인가 과정에서 달라질 수 있음)<br>\n    <b>구역 경계</b> 브이월드 도시재정비/재정비촉진지구 레이어(서,금사 재정비촉진5구역, 193,895㎡)의 <b>일반화 폴리곤(수 m 오차 가능)</b> · <b>지형</b> OpenTopoData SRTM 30m 12×12 격자(지형 그늘 포함) · <b>블록 위치</b> 각 블록 대표 지번(서동 557-16·302-334·297-111) 브이월드 지오코딩 · <b>동 배치</b> 설계변경안 배치도 축척 환산 · <b>태양</b> NOAA 식(부산 35.216°N 129.097°E) · <b>주변 도로</b> OpenStreetMap(2026-12-10 조회, ODbL) · <b>5·6구역 사이 도로</b> OSM 선형 + 6구역 배치도(2018) `30M 도로` 표기, 단면(보도·차로 수·중앙분리)은 계획 예시로 확정 자료가 아닙니다.\n  </p>\n",
  run: function (R) {
/* ── v308 WebGL GPU 엔진(빌드 인라인) ─────────────────────────── */
/* ══════════════════════════════════════════════════════════════════════════
   서금사5구역 · 3D 일조량 — WebGL(Three.js) GPU 엔진 v317
   ─────────────────────────────────────────────────────────────────────────
   v317 (2026-12-12 사용자 제보 3건 + 직방 3D 수준 디테일)
     · 창가/시점 칩(.ctlbar)이 눌리지 않던 문제: v306 이 #cv 에 준 z-index:1 이
       칩(z-index:auto)을 캔버스 아래로 깔았다. 캔버스는 z-index:0, 칩·줌·나침반은 4~6.
     · 창가 마루 햇살: 단색 판(additive) → 버텍스 페이드 셰이더. 창에서 멀어질수록
       부드럽게 옅어지고, 멀리언(창틀) 자리는 소프트 그림자 띠로 남는다. 마루 결도 비친다.
     · 학교 운동장: 12m 격자(patchInto)로 쪼개 경사면에서 지글거리던 것을 한 장의
       평평한 트랙/잔디/라인 3단 판으로 바꿨다(지형과의 틈은 스커트로 막는다).
     · 직방 수준 디테일: 계절 수목(봄 벚꽃·여름 녹음·가을 단풍·겨울 상록/낙엽),
       정자·놀이터 기구, 저층부 석재 기단(1~3층)과 상층 밝은 입면의 톤 분리,
       창밖 베란다 타일·난간, 하늘의 시간대별 해 궤적 라벨(07·09·12·15·17시).
   ─────────────────────────────────────────────────────────────────────────
   v307 (원본)
   v305까지의 Canvas 2D 렌더러를 GPU 3D로 바꾼다. 데이터·일조 계산·UI는
   원본(sample-sun3d-v3.html) 것을 그대로 넘겨받아 쓴다.

   v308 (2026-12-12 00:05 사용자 "3D는 계속 버벅거리고 깜빡거리고 해상도는 낮아지고 …
         차라리 움직이는 차량을 없애면 어떨까?") — 차량 제거 · 깜빡임 0 · 해상도 복원
     · 움직이는 차량(InstancedMesh 3장·updateCars)과 신호등 위상 갱신(updateSignals)을 걷었다.
       도로·보도·횡단보도·회전교차로·신호등 폴대·가로등은 그대로 선다(정적 배경).
       장면에 움직이는 것이 없으므로 정지 상태에서는 render 자체를 부르지 않는다(0fps 유휴).
     · 해상도: GPU 버퍼 1.75 → Math.min(DPR, 2.5), 그림자 1024² → 1536²(창가 1024²), PCF 유지.
       MSAA 는 DPR 1.5 미만(일반 모니터)에서만 — 폰은 DPR 2.5 자체가 계단을 지운다.
   v307 (2026-12-11 22:12 사용자 제보 "버벅대네?! 막 팅기기도 하고") — 팅김·버벅임 근본 해법
     · VRAM/필레이트: MSAA 끔(폰), 그림자 2048²·PCFSoft → 1024²·PCF, 삼각형 21.7만 → 10만 이하.
       주변동 벽은 아래면을 뺀 5면(12→10 삼각형), 지붕은 판 1장(12→2), 수목 왕관 20→8면.
       우리 동 층 띠는 층마다 한 장(2×층수) 대신 한 장에 텍스처를 층수만큼 반복(2)으로.
     · preserveDrawingBuffer — 건너뛴 프레임에도 지난 화면이 남는다(정지 시 재렌더 불필요).
     · 컨텍스트 상실 시 스스로 '잃음'을 알려 앱이 Canvas 2D 로 내려앉게 한다(state()).

   · 지형: SRTM 30m 격자를 72×72 메쉬로 올리고 등고선(같은 CONTOURS 자료)을 얹는다.
   · 건물: 우리 26개동(49윙)·6구역 20동은 동별 병합 메쉬, 주변 4,234동은
     InstancedMesh, 수목 1,469그루도 InstancedMesh — 프레임마다 JS 루프를 돌지 않는다.
   · 태양: DirectionalLight + PCFSoftShadowMap. 해가 움직일 때만 그림자 지도를 다시 그린다.
   · 차량: v308 에서 걷었다(정적 배경만 남긴다).
   · 창가: 방(벽·바닥·천장·창틀)을 3D 메쉬로 세우고, 좁힌 그림자 카메라로 창을 통해
     들어오는 햇빛 웅덩이를 실제 그림자로 만든다.

   window.__SG5_GPU_ENGINE(M) → 엔진 객체
   M = { THREE, canvas, data, hgt, groundAt, sunVec, floorH, roofH }
   ══════════════════════════════════════════════════════════════════════════ */
window.__SG5_GPU_ENGINE = function (M) {
  /* v313 (2026-12-12) — 사용자 제보 3건
     ① "그림자가 안 보여" — v311 이 빗살무늬를 잡으려고 normalBias 를 2.8m(!)까지 올려
        건물·바닥 그림자가 밀려 사라졌다. 이제 앞면 컬링(shadowSide=BackSide)으로 자가
        음영을 원천에서 없애고 bias·normalBias 를 0.0002·0.3 수준으로 되돌린다.
     ② "직방처럼 천천히 움직이는 형태" — 자동 회전(샘플 쪽 S.auto)을 기본 ON.
     ③ "3D 허공에 떠 있는 건물 조각" — 지면을 surfY() 하나로 통일. 지형 격자 밖은
        가장자리 높이 그대로 1,200m 평탄(주변 건물 반경)으로 이어 붙여, 주변동이
        전부 제 지면 위에 선다. */
  var THREE = M.THREE;
  if (!THREE) return { ok: false, reason: 'no-three' };
  var D = M.data;
  var canvas = M.canvas;

  /* v307 — 폰(기기 DPR 2 이상)은 MSAA 를 끈다. DPR 1.75 로 그리면 계단이 눈에 띄지 않고,
     4× MSAA 버퍼(가장 큰 VRAM 소모)를 통째로 아낀다. 일반 모니터(DPR 1)만 MSAA. */
  var AA = (window.devicePixelRatio || 1) < 1.5;
  /* 검증용 스위치 — window.__SG5_PRESERVE=false 면 preserveDrawingBuffer 를 끈다 */
  var PD = (window.__SG5_PRESERVE !== false);
  var renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas, antialias: AA, alpha: false,
      powerPreference: 'default', stencil: false,
      /* v307 — 건너뛴 프레임에도 지난 화면이 남는다(정지·창가에서 매 프레임 다시 그리지 않는다) */
      preserveDrawingBuffer: PD
    });
  } catch (e) { return { ok: false, reason: 'no-webgl' }; }
  if (!renderer || !renderer.getContext()) return { ok: false, reason: 'no-gl' };

  renderer.setClearColor(0xbfd8ef, 1);
  renderer.shadowMap.enabled = true;
  /* v308 — 차량·상시 재렌더가 사라져 여유가 생겼다. 그림자 지도를 1024² → 1536² 로 올린다
     (PCF 4-tap 유지 · VRAM 약 9.4MB). 그림자는 해가 움직일 때만 다시 그린다. */
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;      /* 해가 움직일 때만 다시 그린다 */
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.physicallyCorrectLights = false;

  var scene = new THREE.Scene();
  scene.matrixWorldAutoUpdate = true;
  var camera = new THREE.PerspectiveCamera(45, 1, 0.35, 6000);
  camera.matrixAutoUpdate = true;

  /* ── 기본 조명 ─────────────────────────────────────────────── */
  var hemi = new THREE.HemisphereLight(0xdfeaf7, 0x8d9484, 0.52);
  scene.add(hemi);
  var amb = new THREE.AmbientLight(0xffffff, 0.10);
  scene.add(amb);
  var sun = new THREE.DirectionalLight(0xfff2dc, 0.95);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.bias = -0.00035;      /* v313 — v311 의 -0.0006 은 그림자를 해 쪽으로 밀었다 */
  sun.shadow.normalBias = 0.28;    /* v313 — v311 은 1.6m(멀리선 2.8m). 0.28m 로 되돌린다 */
  var sc = sun.shadow.camera;
  sc.left = -900; sc.right = 900; sc.top = 900; sc.bottom = -900;
  sc.near = 1; sc.far = 3600;
  scene.add(sun);
  scene.add(sun.target);

  /* ── 하늘 (그라데이션 + 해 번짐) ───────────────────────────── */
  var skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      cTop: { value: new THREE.Color(0x76ace8) },
      cMid: { value: new THREE.Color(0x9ec7f1) },
      cHor: { value: new THREE.Color(0xcbe0f4) },
      sunDir: { value: new THREE.Vector3(0, 1, 0) },
      sunCol: { value: new THREE.Color(0xffd9a0) },
      sunAmt: { value: 0.0 }
    },
    vertexShader:
      'varying vec3 vDir;\n' +
      'void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader:
      'uniform vec3 cTop, cMid, cHor, sunCol; uniform vec3 sunDir; uniform float sunAmt; varying vec3 vDir;\n' +
      'void main(){\n' +
      '  vec3 d = normalize(vDir);\n' +
      '  float h = clamp(d.y, -1.0, 1.0);\n' +
      '  vec3 c = mix(cHor, cMid, smoothstep(-0.02, 0.14, h));\n' +
      '  c = mix(c, cTop, smoothstep(0.06, 0.42, h));\n' +
      '  float sd = max(dot(d, normalize(sunDir)), 0.0);\n' +
      '  c += sunCol * (pow(sd, 90.0) * 1.25 + pow(sd, 9.0) * 0.34 + pow(sd, 2.5) * 0.07) * sunAmt;\n' +
      '  gl_FragColor = vec4(pow(clamp(c, 0.0, 1.0), vec3(0.4545)), 1.0);\n' +
      '}'
  });
  var skyDome = new THREE.Mesh(new THREE.SphereGeometry(9000, 28, 16), skyMat);
  skyDome.frustumCulled = false;
  skyDome.renderOrder = -10;
  scene.add(skyDome);
  scene.fog = new THREE.Fog(0xcfe0f0, 620, 3200);

  /* 해 원반(창가·단지 공통) */
  var sunDisc = new THREE.Mesh(
    new THREE.CircleGeometry(58, 24),
    new THREE.MeshBasicMaterial({ color: 0xffe6b8, transparent: true, opacity: 0.95, depthWrite: false, fog: false })
  );
  sunDisc.frustumCulled = false; sunDisc.renderOrder = -9;
  scene.add(sunDisc);

  var V3 = new THREE.Vector3();
  var dummy = new THREE.Object3D();
  var tmpC = new THREE.Color();

  function C(rgb, k) {
    k = (k === undefined ? 1 : k);
    return new THREE.Color(cl(rgb[0] * k) / 255, cl(rgb[1] * k) / 255, cl(rgb[2] * k) / 255);
  }
  function cl(v) { return v < 0 ? 0 : (v > 255 ? 255 : v); }
  function nrm(rgb) { return [cl(rgb[0]) / 255, cl(rgb[1]) / 255, cl(rgb[2]) / 255]; }
  /* 앨버도는 sRGB 로 적고 조명은 linear 로 계산한다 — 그대로 넣으면 하얗게 타 버린다 */
  /* 색은 0~1(정규화)과 0~255 어느 쪽으로도 들어온다 — 한 함수에서 받아 linear 로 바꾼다 */
  function linAny(c) {
    var k = (c[0] > 1.01 || c[1] > 1.01 || c[2] > 1.01) ? 1 / 255 : 1;
    function q(v) { v = v * k; v = v < 0 ? 0 : (v > 1 ? 1 : v); return Math.pow(v, 2.2); }
    return [q(c[0]), q(c[1]), q(c[2])];
  }
  var lin = linAny, linN = linAny;
  function matCol(hex) { return new THREE.Color(hex).convertSRGBToLinear(); }
  /* InstancedMesh 의 instanceColor 는 material.vertexColors 가 켜져 있어야 곱해진다.
     정점 색을 흰색으로 깔아 두면 instanceColor 만으로 색이 정해진다. */
  function whiteColors(geo) {
    var n = geo.attributes.position.count, arr = new Float32Array(n * 3);
    for (var i = 0; i < arr.length; i++) arr[i] = 1;
    geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    return geo;
  }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

  /* ══ 지오메트리 빌더 ══════════════════════════════════════════ */
  function GB() { this.p = []; this.c = []; this.uv = []; this.i = []; this.n = 0; }
  GB.prototype.v = function (x, y, z, col, u, v) {
    this.p.push(x, y, z);
    var q = linN(col);
    this.c.push(q[0], q[1], q[2]);
    this.uv.push(u || 0, v || 0);
    return this.n++;
  };
  GB.prototype.quad = function (a, b, c, d, col, uv) {
    var i0 = this.v(a[0], a[1], a[2], col, uv ? uv[0] : 0, uv ? uv[1] : 0);
    var i1 = this.v(b[0], b[1], b[2], col, uv ? uv[2] : 1, uv ? uv[1] : 0);
    var i2 = this.v(c[0], c[1], c[2], col, uv ? uv[2] : 1, uv ? uv[3] : 1);
    var i3 = this.v(d[0], d[1], d[2], col, uv ? uv[0] : 0, uv ? uv[3] : 1);
    this.i.push(i0, i1, i2, i0, i2, i3);
  };
  GB.prototype.tri = function (a, b, c, col) {
    var i0 = this.v(a[0], a[1], a[2], col), i1 = this.v(b[0], b[1], b[2], col), i2 = this.v(c[0], c[1], c[2], col);
    this.i.push(i0, i1, i2);
  };
  GB.prototype.geo = function () {
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(this.i), 1));
    g.computeVertexNormals();
    return g;
  };
  GB.prototype.mesh = function (mat, shadow) {
    if (!this.i.length) return null;
    var m = new THREE.Mesh(this.geo(), mat);
    if (shadow !== false) { m.castShadow = true; m.receiveShadow = true; }
    return m;
  };

  /* ══ 창호 텍스처 (한 칸 = 한 층 × 3.2m) ═════════════════════ */
  function facadeTexture() {
    /* 한 칸 = 2개 층 × 2개 베이(6m). 창은 밝은 유리 + 얇은 흰 창틀, 벽은 따뜻한 회백색.
       거리에서 반복될 때 검은 줄무늬(모아레)가 생기지 않도록 대비를 낮게 잡는다. */
    var S = 256, c = document.createElement('canvas');
    c.width = S; c.height = S;
    var x = c.getContext('2d');
    /* v311 — 128² → 256². 벽 바탕에 옅은 세로 결(피니시)을 넣어 단색 판처럼 보이지 않게. */
    x.fillStyle = '#f6f3ec'; x.fillRect(0, 0, S, S);
    for (var gx = 0; gx < 8; gx++) {
      x.fillStyle = (gx % 2) ? 'rgba(255,255,255,0.34)' : 'rgba(222,218,208,0.26)';
      x.fillRect(S * gx / 8, 0, S / 16, S);
    }
    /* 층 슬래브 두 줄 — 위쪽은 그늘, 아래는 하이라이트(층 경계를 또렷하게) */
    x.fillStyle = '#d6d2c9'; x.fillRect(0, S * 0.45, S, S * 0.055);
    x.fillStyle = 'rgba(255,255,255,0.75)'; x.fillRect(0, S * 0.505, S, S * 0.012);
    x.fillStyle = '#dcd9d1'; x.fillRect(0, S * 0.95, S, S * 0.04);
    x.fillStyle = 'rgba(255,255,255,0.6)'; x.fillRect(0, S * 0.99, S, S * 0.008);
    /* 베이 두 개 × 층 두 개 = 창 네 짝 */
    for (var fy = 0; fy < 2; fy++) {
      for (var fx = 0; fx < 2; fx++) {
        var wx = S * (0.06 + fx * 0.5), ww = S * 0.40;
        var wy = S * (0.06 + fy * 0.5), wh = S * 0.34;
        /* 유리 — 위에서 아래로 밝아지는 하늘 반사 + 좌우 코너의 살짝 어두운 면 */
        var g = x.createLinearGradient(wx, wy, wx + ww * 0.35, wy + wh);
        g.addColorStop(0, '#dfeaf4');
        g.addColorStop(0.45, '#b9cfe1');
        g.addColorStop(1, '#9fb9cf');
        x.fillStyle = g; x.fillRect(wx, wy, ww, wh);
        /* 대각 하이라이트 한 줄 — 유리가 판처럼 보이지 않게 */
        x.save();
        x.beginPath(); x.rect(wx, wy, ww, wh); x.clip();
        x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineWidth = 5;
        x.beginPath(); x.moveTo(wx - ww * 0.2, wy + wh); x.lineTo(wx + ww * 0.55, wy); x.stroke();
        x.restore();
        /* 창틀 — 두 겹(굵은 흰 테 + 얇은 그늘) */
        x.strokeStyle = 'rgba(255,255,255,0.95)'; x.lineWidth = 3.2;
        x.strokeRect(wx, wy, ww, wh);
        x.strokeStyle = 'rgba(120,132,144,0.20)'; x.lineWidth = 1;
        x.strokeRect(wx + 1.9, wy + 1.9, ww - 3.8, wh - 3.8);
        /* 가운데 설주 + 가로 창대 */
        x.fillStyle = 'rgba(255,255,255,0.92)'; x.fillRect(wx + ww * 0.49, wy, 2.2, wh);
        x.fillStyle = 'rgba(255,255,255,0.55)'; x.fillRect(wx, wy + wh * 0.52, ww, 1.4);
        /* 발코니 파라펫 + 난간 살(3줄) */
        x.fillStyle = '#f2efe7'; x.fillRect(wx - 2, wy + wh, ww + 4, S * 0.042);
        x.fillStyle = 'rgba(150,148,142,0.30)'; x.fillRect(wx - 2, wy + wh + S * 0.040, ww + 4, 1.2);
        x.fillStyle = 'rgba(120,122,126,0.20)';
        for (var rl = 1; rl <= 3; rl++) x.fillRect(wx, wy + wh - rl * 3.4, ww, 1);
      }
    }
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    t.encoding = THREE.sRGBEncoding;
    return t;
  }
  var FACADE = facadeTexture();

  /* ══ v311 · 1층 기단(출입구 코어·상가) 텍스처 ═════════════════
     동마다 아래 4.2m 를 따로 덮는다. 유리 출입문 + 캐노피 + 석재 띠. */
  function podiumTexture() {
    /* v317 — 직방처럼 1~3층은 짙은 그레이 석재 기단. 512×256 한 장에 3개 층을 담고
       기단 높이(약 9.6m)에 그대로 맞춘다. 위층의 밝은 크림 입면과 톤이 갈린다. */
    var W = 512, H = 256, c = document.createElement('canvas');
    c.width = W; c.height = H;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#8b9098'); g.addColorStop(0.55, '#7b818a'); g.addColorStop(1, '#63686f');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    /* 석재 패널 3단 — 판 줄눈과 위/아래 그늘 */
    for (var f = 0; f < 3; f++) {
      var y0 = H * f / 3, hh = H / 3;
      x.fillStyle = 'rgba(255,255,255,0.13)'; x.fillRect(0, y0, W, 2);
      x.fillStyle = 'rgba(0,0,0,0.22)'; x.fillRect(0, y0 + hh - 2, W, 2);
      x.fillStyle = f === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
      x.fillRect(0, y0 + 2, W, hh - 4);
      for (var j = 1; j < 8; j++) {
        x.fillStyle = 'rgba(0,0,0,0.16)'; x.fillRect(W * j / 8 - 1, y0 + 3, 2, hh - 6);
        x.fillStyle = 'rgba(255,255,255,0.07)'; x.fillRect(W * j / 8 + 1, y0 + 3, 1, hh - 6);
      }
    }
    /* 1층 — 쇼윈도·출입구(짙은 유리)와 간판 띠 */
    x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(0, H * 0.655, W, 7);
    for (var d = 0; d < 3; d++) {
      var dx = W * (0.05 + d * 0.33), dw = W * 0.20;
      var gg = x.createLinearGradient(dx, H * 0.70, dx + dw, H);
      gg.addColorStop(0, 'rgba(46,58,68,0.92)'); gg.addColorStop(1, 'rgba(28,36,44,0.95)');
      x.fillStyle = gg; x.fillRect(dx, H * 0.70, dw, H * 0.28);
      x.fillStyle = 'rgba(255,255,255,0.22)'; x.fillRect(dx, H * 0.70, dw, 4);
      x.fillStyle = 'rgba(255,255,255,0.55)'; x.fillRect(dx + dw * 0.485, H * 0.70, 2, H * 0.28);
    }
    /* 2·3층 — 깊이 있는 창(이중 창틀) */
    for (var fy = 0; fy < 2; fy++) {
      for (var fx = 0; fx < 5; fx++) {
        var wx = W * (0.055 + fx * 0.19), ww = W * 0.115;
        var wy = H * (0.085 + fy * 0.315), wh = H * 0.175;
        x.fillStyle = 'rgba(24,32,40,0.30)'; x.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);
        var gw = x.createLinearGradient(wx, wy, wx + ww * 0.4, wy + wh);
        gw.addColorStop(0, 'rgba(126,150,170,0.85)'); gw.addColorStop(1, 'rgba(78,98,116,0.9)');
        x.fillStyle = gw; x.fillRect(wx, wy, ww, wh);
        x.strokeStyle = 'rgba(240,240,236,0.85)'; x.lineWidth = 2.4; x.strokeRect(wx, wy, ww, wh);
        x.fillStyle = 'rgba(240,240,236,0.8)'; x.fillRect(wx + ww / 2 - 1, wy, 2, wh);
      }
    }
    /* 맨 아래 그림자 띠 */
    x.fillStyle = 'rgba(20,22,26,0.35)'; x.fillRect(0, H - 5, W, 5);
    var t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
    t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    t.encoding = THREE.sRGBEncoding;
    return t;
  }
  var PODIUM = podiumTexture();
  var matPodium = new THREE.MeshLambertMaterial({ map: PODIUM, vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });

  /* ══ 재질 ════════════════════════════════════════════════════ */
  /* v311 — 층별 z-fighting 방지. 같은 자리에 겹치는 지형·대지·도로·차선을
     Y 오프셋과 polygonOffset 두 가지로 나눠, 경사면을 비스듬히 봐도 찢어지지 않는다. */
  var PO = { patch: [-1, -2], road: [-2, -4], line: [-4, -8], band: [-3, -6] };
  /* v313 — 그림자 패스에서 앞면을 컬링한다(뒷면으로 깊이를 기록). 닫힌 상자의
     앞·뒷면 실루엣은 빛 방향으로 같으므로 그림자 모양은 그대로면서, 자기 면이
     제 그림자를 받는 빗살무늬(Shadow acne)가 원천에서 사라진다. bias 를 키울 필요가 없다. */
  var matWall = new THREE.MeshLambertMaterial({ map: FACADE, vertexColors: true, shadowSide: THREE.BackSide });
  var matFlat = new THREE.MeshLambertMaterial({ vertexColors: true });
  var matFlat2 = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: PO.patch[0], polygonOffsetUnits: PO.patch[1] });
  var matRoad = new THREE.MeshLambertMaterial({ vertexColors: true,
    polygonOffset: true, polygonOffsetFactor: PO.road[0], polygonOffsetUnits: PO.road[1] });
  var matLine = new THREE.MeshBasicMaterial({ vertexColors: true,
    polygonOffset: true, polygonOffsetFactor: PO.line[0], polygonOffsetUnits: PO.line[1] });
  var matLineDash = new THREE.MeshBasicMaterial({ vertexColors: true });
  var matInst = new THREE.MeshLambertMaterial({ vertexColors: true, map: nbTexture() });
  var matCar = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true });
  var matGlass = new THREE.MeshLambertMaterial({ color: matCol(0x2c3a46) });
  var matLamp = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true });
  var matTree = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, shadowSide: THREE.BackSide });
  var matTrunk = new THREE.MeshLambertMaterial({ color: matCol(0x6b5a45), side: THREE.DoubleSide });
  var matWater = new THREE.MeshLambertMaterial({ color: matCol(0x8fc4e8), transparent: true, opacity: 0.88 });
  /* v317 — 창밖 베란다 바닥 타일(세라믹 격자) */
  function tileTexture() {
    var S = 256, c = document.createElement('canvas');
    c.width = S; c.height = S;
    var x = c.getContext('2d');
    x.fillStyle = '#cfc9bd'; x.fillRect(0, 0, S, S);
    for (var ty = 0; ty < 2; ty++) for (var tx = 0; tx < 2; tx++) {
      var px = S * tx / 2, py = S * ty / 2;
      var g = x.createLinearGradient(px, py, px + S / 2, py + S / 2);
      g.addColorStop(0, ty === tx ? '#e4dfd4' : '#dcd7cb');
      g.addColorStop(1, ty === tx ? '#d6d0c4' : '#cfc9bd');
      x.fillStyle = g; x.fillRect(px + 3, py + 3, S / 2 - 6, S / 2 - 6);
      x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineWidth = 1.6;
      x.strokeRect(px + 3.8, py + 3.8, S / 2 - 7.6, S / 2 - 7.6);
    }
    x.strokeStyle = 'rgba(128,124,116,0.55)'; x.lineWidth = 3;
    x.strokeRect(0, 0, S, S);
    x.beginPath(); x.moveTo(S / 2, 0); x.lineTo(S / 2, S); x.moveTo(0, S / 2); x.lineTo(S, S / 2); x.stroke();
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    t.encoding = THREE.sRGBEncoding;
    return t;
  }
  var TILE = tileTexture();
  var matTile = new THREE.MeshLambertMaterial({ map: TILE });

  /* ══ 색 팔레트 (테마·계절) ═══════════════════════════════════ */
  var THEME = 'light', SEASON = 'winter';
  function pal() {
    var dk = (THEME === 'dark');
    var LD = (M.data.LAND && M.data.LAND[SEASON]) || M.data.LAND.winter;
    return {
      dk: dk,
      grass: nrm(dk ? [30, 48, 40] : LD.grass), grass2: nrm(dk ? [24, 40, 34] : LD.grass2),
      terrLo: nrm(dk ? [26, 32, 28] : LD.terrA), terrHi: nrm(dk ? [44, 46, 40] : LD.terrB),      site: nrm(dk ? [42, 48, 58] : [188, 197, 179]),
      siteEdge: dk ? 0x2f5f96 : 0x2f7fe0,
      walk: nrm(dk ? [56, 60, 68] : [206, 198, 180]),
      road: nrm(dk ? [52, 56, 63] : [148, 153, 161]),
      roadEdge: nrm(dk ? [70, 75, 84] : [176, 182, 186]),
      lane: nrm(dk ? [150, 156, 166] : [252, 252, 252]),
      build: nrm(dk ? [78, 82, 92] : [236, 232, 222]),
      roof: nrm(dk ? [58, 62, 72] : [198, 204, 212]),
      bldg2: nrm(dk ? [66, 70, 80] : [222, 224, 226]),
      water: dk ? 0x2a4a68 : 0x8fc4e8,
      tree: nrm(dk ? [36, 54, 44] : LD.tree),
      tree2: nrm(dk ? [44, 62, 50] : LD.tree2),
      ground: nrm(dk ? [22, 26, 30] : [206, 212, 200]),
      sky: THEME === 'dark' ? { top: 0x060b16, mid: 0x0c1626, hor: 0x1b2534 } : { top: 0x76ace8, mid: 0x9ec7f1, hor: 0xcbe0f4 }
    };
  }
  var P = pal();

  /* ══ 그룹 ════════════════════════════════════════════════════ */
  var gStatic = new THREE.Group();     /* 지형·경계·도로 (테마/계절에 다시 만든다) */
  var gBuild = new THREE.Group();      /* 우리 동·6구역 (테마에 다시) */
  var gInst = new THREE.Group();       /* 주변 건물·수목 (테마/계절에 색만) */
  var gLive = new THREE.Group();       /* 신호등(정적) — v308 에서 차량은 걷었다 */
  var gRoom = new THREE.Group();       /* 창가 방 */
  scene.add(gStatic); scene.add(gBuild); scene.add(gInst); scene.add(gLive); scene.add(gRoom);

  /* ══ v317 · 하늘의 시간대별 해 궤적 라벨 ═══════════════════════
     직방 3D 단지투어처럼 창밖 하늘에 07:00·09:00·12:00·15:00·17:00 의 해 위치를
     점 + 시각으로 띄운다. 해의 위치는 샘플과 같은 NOAA 식(부산 35.2163N 129.0970E).
     스프라이트는 카메라를 따라 1,500m 하늘에 놓이므로 어느 각도에서도 같은 자리에 있다. */
  var LATD = 35.2163, LNGD = 129.0970, TZD = 9;
  function doyOf(m, d) { var c = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]; return c[m - 1] + d; }
  var SEASON_MD = { spring: [3, 21], summer: [6, 21], autumn: [9, 23], winter: [12, 21] };
  function sunAltAz(season, tmin) {
    var md = SEASON_MD[season] || SEASON_MD.winter, n = doyOf(md[0], md[1]), hh = tmin / 60;
    var g = 2 * Math.PI / 365 * (n - 1 + (hh - 12) / 24);
    var eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g)
             - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g)
            - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g)
            - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var tst = tmin + eq + 4 * LNGD - 60 * TZD;
    var ha = (tst / 4 - 180) * Math.PI / 180, lr = LATD * Math.PI / 180;
    var cosz = Math.sin(lr) * Math.sin(dec) + Math.cos(lr) * Math.cos(dec) * Math.cos(ha);
    var alt = 90 - Math.acos(Math.max(-1, Math.min(1, cosz))) * 180 / Math.PI;
    var az = Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(lr) - Math.tan(dec) * Math.cos(lr)) * 180 / Math.PI + 180;
    return { alt: alt, az: (az + 360) % 360 };
  }
  /* ══ v317 · 계절 수목 색 ══════════════════════════════════════
     직방처럼 계절마다 단지 안 나무가 달라진다.
       봄 — 벚꽃(연분홍·화이트)이 40%, 나머지는 연한 새잎
       여름 — 짙고 풍성한 녹음
       가을 — 주황·붉은빛·노란빛 단풍
       겨울 — 상록수(짙은 초록) + 낙엽수(마른 갈색) */
  function treeSeasonColor(i, kind) {
    var r = (i * 2654435761 % 1000) / 1000;      /* 그루마다 고정된 0~1 */
    var tone = (i % 5) / 5;
    var col;
    if (SEASON === 'spring') {
      if (kind === 1) col = mix([0.34, 0.52, 0.34], [0.26, 0.44, 0.30], tone);
      else if (r < 0.16) col = mix([0.97, 0.86, 0.90], [0.95, 0.78, 0.85], tone);   /* 흰 벚꽃 */
      else if (r < 0.40) col = mix([0.93, 0.72, 0.80], [0.88, 0.62, 0.74], tone);   /* 연분홍 */
      else if (r < 0.52) col = mix([0.98, 0.90, 0.62], [0.96, 0.84, 0.46], tone);   /* 개나리빛 */
      else col = mix([0.55, 0.72, 0.42], [0.44, 0.64, 0.34], tone);                 /* 새잎 */
    } else if (SEASON === 'summer') {
      if (kind === 1) col = mix([0.20, 0.40, 0.24], [0.15, 0.33, 0.20], tone);
      else col = mix([0.24, 0.48, 0.24], [0.30, 0.55, 0.27], tone);
    } else if (SEASON === 'autumn') {
      if (kind === 1) col = mix([0.24, 0.38, 0.26], [0.28, 0.42, 0.24], tone);
      else if (r < 0.30) col = mix([0.78, 0.32, 0.20], [0.70, 0.26, 0.18], tone);   /* 붉은 단풍 */
      else if (r < 0.62) col = mix([0.86, 0.52, 0.20], [0.90, 0.62, 0.22], tone);   /* 주황 */
      else if (r < 0.84) col = mix([0.88, 0.74, 0.26], [0.82, 0.66, 0.22], tone);   /* 노랑 */
      else col = mix([0.52, 0.54, 0.30], [0.46, 0.48, 0.26], tone);
    } else {
      if (kind === 1) col = mix([0.16, 0.30, 0.22], [0.20, 0.34, 0.24], tone);
      else if (kind === 2) col = mix([0.42, 0.44, 0.34], [0.48, 0.48, 0.36], tone);
      else col = mix([0.36, 0.335, 0.29], [0.41, 0.38, 0.33], tone);               /* 마른 가지 */
    }
    if (THEME === 'dark') col = mix(col, [0.07, 0.09, 0.11], 0.58);
    return col;
  }

  var WING = [], DONGMESH = [], ROOFMESH = null;
  var Z6WALL = null, Z6ROOF = null;
  var NBWALL = null, NBROOF = null, TREECROWN = null, TREETRUNK = null;
  var SIGPOLE = null, SIGLAMP = null;
  var LINE = null;

  function wipe(g) {
    while (g.children.length) {
      var c = g.children.pop();
      if (c.geometry) c.geometry.dispose();
      if (c.material && c.material !== matWall && c.material !== matFlat && c.material !== matFlat2 &&
          c.material !== matRoad && c.material !== matLine && c.material !== matInst && c.material !== matShadow &&
          c.material !== matPool && c.material !== matTile && c.material !== matPodium) {
        if (c.material.dispose) c.material.dispose();
      }
      g.remove(c);
    }
  }

  /* ══ 지형 ════════════════════════════════════════════════════ */
  var ELEV = D.ELEV;
  function eX(j, n) { return (ELEV.lon0 + (ELEV.lon1 - ELEV.lon0) * j / (n - 1) - D.O_LON) * D.KX; }
  function eZ(i, n) { return (D.O_LAT - (ELEV.lat0 + (ELEV.lat1 - ELEV.lat0) * i / (n - 1))) * D.KZ; }

  /* ══ v313 · 지면 한 가지 함수 ═══════════════════════════════════
     지형 격자(ELEV bbox) 안은 SRTM 보간값 그대로. 밖은 '가장 가까운 격자점의 높이'다
     — hgt() 가 fi·fj 를 격자 안으로 clamp 하므로 격자 밖 어디서나 가장자리 높이가 나온다.
     v311 까지는 격자 밖 건물이 이 값(예: 서쪽 90m)에 서는데 지면(스커트)은 바깥으로
     내려앉아, 원경에서 건물 조각이 허공에 뜬 것처럼 보였다.
     그래서 스커트도 같은 높이로 1,200m(주변 건물 최대 반경)까지 평탄하게 잇고,
     그 뒤에야 완만히 내려앉는다. 건물·수목은 모두 surfY() 위에 앉힌다 → 뜬 조각 0. */
  var GB_ = null;
  function bbox() {
    if (GB_) return GB_;
    var n = ELEV.n;
    var xa = eX(0, n), xb = eX(n - 1, n), za = eZ(0, n), zb = eZ(n - 1, n);
    GB_ = { x0: Math.min(xa, xb), x1: Math.max(xa, xb), z0: Math.min(za, zb), z1: Math.max(za, zb) };
    return GB_;
  }
  function inBox(x, z) {
    var b = bbox();
    return x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1;
  }
  function surfY(x, z) {
    if (inBox(x, z)) return M.groundAt(x, z);
    var b = bbox();
    return M.hgt(Math.min(Math.max(x, b.x0), b.x1), Math.min(Math.max(z, b.z0), b.z1));
  }
  /* 스커트 높이 — 가장자리 높이 he 에서 바깥 거리 d(m) 만큼 */
  var SK_FLAT = 1200;      /* 격자 밖 평탄 반경 — 주변 건물 최대 반경(≈1.2km)을 덮는다 */
  var SK_DROP = 2600;      /* 여기서부터 아래로 */
  var SK_FAR = 6000;
  function skirtY(he, d) {
    if (d <= SK_FLAT) return he;
    if (d <= SK_DROP) return he + (16 - he) * ((d - SK_FLAT) / (SK_DROP - SK_FLAT));
    return 16 + (9.2 - 16) * Math.min(1, (d - SK_DROP) / (SK_FAR - SK_DROP));
  }

  function buildTerrain() {
    var N = 60, gb = new GB(), i, j;   /* v307 — 72×72(10,368삼각형) → 60×60(7,200) */
    var g = [];
    for (i = 0; i < N; i++) {
      g[i] = [];
      for (j = 0; j < N; j++) {
        var x = eX(j * (ELEV.n - 1) / (N - 1), ELEV.n);
        var z = eZ(i * (ELEV.n - 1) / (N - 1), ELEV.n);
        g[i][j] = [x, M.hgt(x, z), z];
      }
    }
    for (i = 0; i < N - 1; i++) {
      for (j = 0; j < N - 1; j++) {
        var a = g[i][j], b = g[i][j + 1], c = g[i + 1][j + 1], d = g[i + 1][j];
        var h = (a[1] + b[1] + c[1] + d[1]) / 4;
        var t = (h - 24) / 70;
        var col = mix(P.terrLo, P.terrHi, Math.max(0, Math.min(1, t)));
        /* 잔디 얼룩 — 계절색을 조금 섞어 도시 지형이 회색 판이 되지 않게 */
        col = mix(col, P.grass, 0.42);
        gb.quad([a[0], a[1], a[2]], [b[0], b[1], b[2]], [c[0], c[1], c[2]], [d[0], d[1], d[2]], col);
      }
    }
    var m = gb.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    if (m) { m.name='terrain'; m.castShadow = false; m.receiveShadow = true; m.renderOrder = 0; gStatic.add(m); }
  }
  function buildGroundBase() {
    var g = new THREE.PlaneGeometry(9000, 9000, 1, 1);
    g.rotateX(-Math.PI / 2);
    var gc = linN(mix(P.ground, [(0xcbe0f4 >> 16 & 255) / 255, (0xcbe0f4 >> 8 & 255) / 255, (0xcbe0f4 & 255) / 255], 0.55));
    var m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: new THREE.Color(gc[0], gc[1], gc[2]) }));
    m.position.set(300, 9, 240);
    m.receiveShadow = false;
    m.renderOrder = -1; m.name='ground';
    gStatic.add(m);
  }
  /* 원경 산릉 — 2D 화면의 지평선 실루엣을 3D 로. 카메라가 낮춰 봐도 지평선이 비지 않는다 */
  function buildHills() {
    var seg = 96, arr = [], cols = [], idx = [], i;
    var inner = 3000, outer = 5200;
    var dark = P.dk ? [0.045, 0.062, 0.090] : [0.755, 0.808, 0.840];
    var far = P.dk ? [0.060, 0.082, 0.115] : [0.812, 0.868, 0.905];
    for (i = 0; i <= seg; i++) {
      var th = i / seg * Math.PI * 2;
      var h = 11 + 8 * Math.sin(th * 3 + 1.1) + 4.5 * Math.sin(th * 7 + 0.4) + 2 * Math.sin(th * 13);
      var x1 = 300 + Math.cos(th) * inner, z1 = 240 + Math.sin(th) * inner;
      var x2 = 300 + Math.cos(th) * outer, z2 = 240 + Math.sin(th) * outer;
      arr.push(x1, 8.2, z1, x1, h, z1, x2, h * 1.2, z2, x2, 7.2, z2);
      var c1 = linN(dark.map(function (v) { return v * 255; }));
      var c2 = linN(far.map(function (v) { return v * 255; }));
      cols.push(c1[0], c1[1], c1[2], c1[0], c1[1], c1[2], c2[0], c2[1], c2[2], c2[0], c2[1], c2[2]);
      if (i < seg) {
        var b0 = i * 4;
        idx.push(b0, b0 + 1, b0 + 5, b0, b0 + 5, b0 + 4);
        idx.push(b0 + 1, b0 + 2, b0 + 6, b0 + 1, b0 + 6, b0 + 5);
        idx.push(b0 + 2, b0 + 3, b0 + 7, b0 + 2, b0 + 7, b0 + 6);
      }
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
    g.computeVertexNormals();
    var m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false }));
    m.castShadow = false; m.receiveShadow = false; m.renderOrder = -2; m.name='hills';
    gStatic.add(m);
  }
  /* ══ v311 · 외곽 지형 스커트 ═══════════════════════════════════
     사용자 제보 "지형 끝이 하늘과 뚝 잘려 보인다". 지형 격자(60×60)의 네 변에서
     바깥으로 2.2km 까지 완만히 내려앉는 띠를 이어 붙이고, 색은 원경 안개색으로
     옮겨 간다 — 지도가 끝나는 자리가 아니라 먼 들판으로 이어진다. */
  function buildSkirt() {
    var N = 60, gb = new GB();
    var fog = P.sky.hor;
    var fogC = [(fog >> 16 & 255) / 255, (fog >> 8 & 255) / 255, (fog & 255) / 255];
    function px(i, j) { return [eX(j * (ELEV.n - 1) / (N - 1), ELEV.n), eZ(i * (ELEV.n - 1) / (N - 1), ELEV.n)]; }
    var sides = [
      function (k) { return px(0, k); },          /* 북 */
      function (k) { return px(N - 1, k); },      /* 남 */
      function (k) { return px(k, 0); },          /* 서 */
      function (k) { return px(k, N - 1); }       /* 동 */
    ];
    var cx = 300, cz = 240;
    /* v313 — 평탄 반경까지는 육지색 그대로, 그 뒤로만 안개색으로 옮긴다.
       1,200m 까지 건물이 서므로 그 자리는 반드시 '땅'으로 읽혀야 한다. */
    var c0 = mix(P.terrLo, P.grass, 0.45);
    var cLand = mix(c0, fogC, 0.18);
    var c1 = mix(c0, fogC, 0.52);
    var c2 = mix(c1, fogC, 0.86);
    var c3 = fogC;
    for (var si = 0; si < 4; si++) {
      for (var k = 0; k < N - 1; k++) {
        var a = sides[si](k), b = sides[si](k + 1);
        var ha = M.hgt(a[0], a[1]), hb = M.hgt(b[0], b[1]);
        /* 바깥으로 밀어 낸 점 — 중심에서 멀어지는 방향 */
        function out(p, d) {
          var vx = p[0] - cx, vz = p[1] - cz, L = Math.hypot(vx, vz) || 1;
          return [p[0] + vx / L * d, p[1] + vz / L * d];
        }
        var oa = out(a, SK_FLAT), ob = out(b, SK_FLAT);
        var fa = out(a, SK_DROP), fb = out(b, SK_DROP);
        var ga = out(a, SK_FAR), gbb = out(b, SK_FAR);
        var hA = skirtY(ha, SK_FLAT), hB = skirtY(hb, SK_FLAT);
        var fA = skirtY(ha, SK_DROP), fB = skirtY(hb, SK_DROP);
        var gA = skirtY(ha, SK_FAR), gB = skirtY(hb, SK_FAR);
        /* ① 격자 가장자리 → 평탄 지대 (같은 높이, 살짝만 낮춰 z-fight 방지) */
        gb.quad([a[0], ha - 0.25, a[1]], [b[0], hb - 0.25, b[1]],
                [ob[0], hB - 0.25, ob[1]], [oa[0], hA - 0.25, oa[1]], cLand);
        /* ② 평탄 지대 → 내려앉는 지대 */
        gb.quad([oa[0], hA - 0.25, oa[1]], [ob[0], hB - 0.25, ob[1]],
                [fb[0], fB, fb[1]], [fa[0], fA, fa[1]], c1);
        /* ③ 먼 들판 */
        gb.quad([fa[0], fA, fa[1]], [fb[0], fB, fb[1]],
                [gbb[0], gB, gbb[1]], [ga[0], gA, ga[1]], c2);
        gb.quad([ga[0], gA, ga[1]], [gbb[0], gB, gbb[1]],
                [gbb[0], gB - 0.1, gbb[1]], [ga[0], gA - 0.1, ga[1]], c3);
      }
    }
    var m = gb.mesh(matFlat2, false);
    if (m) { m.name = 'skirt'; m.castShadow = false; m.receiveShadow = false; m.renderOrder = -1; gStatic.add(m); }
  }
  function buildContours() {
    var segs = D.CONTOURS, arr = [], i, j;
    for (i = 0; i < segs.length; i++) {
      var s = segs[i].segs;
      for (j = 0; j < s.length; j++) {
        var q = s[j];
        arr.push(q[0], M.hgt(q[0], q[1]) + 0.12, q[1], q[2], M.hgt(q[2], q[3]) + 0.12, q[3]);
      }
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    var m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({
      color: matCol(P.dk ? 0x33404a : 0x9aa896), transparent: true, opacity: P.dk ? 0.30 : 0.38
    }));
    m.name='contours'; gStatic.add(m);
  }

  /* ══ 폴리곤 (구역 대지·경계) ═════════════════════════════════ */
  function pip(poly, x, z) {
    var c = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var a = poly[i], b = poly[j];
      if (((a[1] > z) !== (b[1] > z)) && (x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0])) c = !c;
    }
    return c;
  }
  /* 지형을 따라가는 면 — 큰 폴리곤을 판으로 덮으면 경사에서 떠서 도로를 가린다.
     12m 격자칸 중 중심이 폴리곤 안인 칸만 지형 높이로 깐다. */
  /* v311 — 대지·학교·운동장·블록 패치를 하나의 지오메트리에 모은다.
     예전에는 패치마다 메시 하나(드로우콜)였다. 5구역·6구역·학교·블록을 한 번에
     그리면 드로우콜이 20개 넘게 줄고, 경사면에서 겹치는 패치끼리도 순서가 안정된다. */
  var GPATCH = null, GPITCHM = null;
  function patchInto(gb, poly, col, lift, cell) {
    cell = cell || 12;
    var x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, i;
    for (i = 0; i < poly.length; i++) {
      x0 = Math.min(x0, poly[i][0]); x1 = Math.max(x1, poly[i][0]);
      z0 = Math.min(z0, poly[i][1]); z1 = Math.max(z1, poly[i][1]);
    }
    for (var x = x0; x < x1; x += cell) {
      for (var z = z0; z < z1; z += cell) {
        if (!pip(poly, x + cell / 2, z + cell / 2)) continue;
        var ax = x, bx = Math.min(x1, x + cell), az = z, bz = Math.min(z1, z + cell);
        gb.quad([ax, M.hgt(ax, az) + lift, az], [bx, M.hgt(bx, az) + lift, az],
                [bx, M.hgt(bx, bz) + lift, bz], [ax, M.hgt(ax, bz) + lift, bz], col);
      }
    }
  }
  function patchMesh(poly, col, lift, cell) {
    var gb = new GB();
    patchInto(gb, poly, col, lift, cell);
    return gb.mesh(matFlat2);
  }
  function polyBand(poly, w, lift, col, dash) {
    var gb = new GB(), i, k;
    for (i = 0; i < poly.length; i++) {
      var a = poly[i], b = poly[(i + 1) % poly.length];
      var dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
      if (L < 0.5) continue;
      var ux = dx / L, uz = dz / L, nx = -uz * w / 2, nz = ux * w / 2;
      var runs = dash ? (function () { var r = [], t = 0; while (t < L) { r.push([t, Math.min(L, t + 9)]); t += 15; } return r; })() : [[0, L]];
      for (k = 0; k < runs.length; k++) {
        var s0 = runs[k][0], s1 = runs[k][1];
        var ax = a[0] + ux * s0, az = a[1] + uz * s0;
        var bx = a[0] + ux * s1, bz = a[1] + uz * s1;
        gb.quad([ax + nx, M.hgt(ax, az) + lift, az + nz], [bx + nx, M.hgt(bx, bz) + lift, bz + nz],
                [bx - nx, M.hgt(bx, bz) + lift, bz - nz], [ax - nx, M.hgt(ax, az) + lift, az - nz], col);
      }
    }
    var m = gb.mesh(matFlat2, false);
    if (m) { m.castShadow = false; m.receiveShadow = false; }
    return m;
  }
  function polyLine(poly, colorHex, lift, dash) {
    var pts = poly.map(function (p) { return new THREE.Vector3(p[0], M.hgt(p[0], p[1]) + lift, p[1]); });
    var g = new THREE.BufferGeometry().setFromPoints(pts);
    var m;
    if (dash) {
      m = new THREE.Line(g, new THREE.LineDashedMaterial({
        color: matCol(colorHex), dashSize: 9, gapSize: 6, transparent: true, opacity: 0.95
      }));
      m.computeLineDistances();
    } else {
      m = new THREE.Line(g, new THREE.LineBasicMaterial({ color: matCol(colorHex), transparent: true, opacity: 0.95 }));
    }
    return m;
  }
  function buildDistrict() {
    /* v311 — 지형(0) < 대지·6구역·블록 패치(0.14~0.18) < 보도(0.30) < 도로(0.36) < 선(0.42) */
    patchInto(GPATCH, D.DISTRICT, P.site, 0.16, 10);
    var bl = polyBand(D.DISTRICT, 1.8, 0.48, P.dk ? [0.16, 0.42, 0.85] : [0.10, 0.42, 0.92]);
    if (bl) { bl.name = 'boundary'; gStatic.add(bl); }
    if (D.Z6 && D.Z6.length) {
      patchInto(GPATCH, D.Z6, P.dk ? [40, 34, 26] : [232, 226, 212], 0.14, 14);
      var zl = polyBand(D.Z6, 1.6, 0.46, P.dk ? [0.95, 0.55, 0.12] : [1.0, 0.58, 0.05], true);
      if (zl) { zl.name = 'boundary6'; gStatic.add(zl); }
    }
  }

  /* ══ 도로 ════════════════════════════════════════════════════ */
  function ribbon(gb, poly, w, lift, col, dashOn) {
    var i, n = poly.length;
    for (i = 0; i < n - 1; i++) {
      var a = poly[i], b = poly[i + 1];
      var dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
      if (L < 0.4) continue;
      var ux = dx / L, uz = dz / L, nx = -uz * w / 2, nz = ux * w / 2;
      var ya = M.hgt(a[0], a[1]) + lift, yb = M.hgt(b[0], b[1]) + lift;
      gb.quad([a[0] + nx, ya, a[1] + nz], [b[0] + nx, yb, b[1] + nz],
              [b[0] - nx, yb, b[1] - nz], [a[0] - nx, ya, a[1] - nz], col);
    }
  }
  function buildRoads() {
    var rd = D.ROADS || [], i, j, gbSide = new GB(), gbRoad = new GB(), gbLine = new GB();
    for (i = 0; i < rd.length; i++) {
      var r = rd[i], w = r.w;
      ribbon(gbSide, r.p, w + (w >= 9 ? 3.4 : 2.2), 0.30, P.roadEdge);
      ribbon(gbRoad, r.p, w, 0.36, P.road);
      /* 차로 구분 점선 */
      if (w >= 9) {
        var n = r.p.length;
        for (j = 0; j < n - 1; j++) {
          var a = r.p[j], b = r.p[j + 1];
          var dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
          if (L < 6) continue;
          var ux = dx / L, uz = dz / L;
          var off = 0, k, step = 7;
          for (k = 0; k < L; k += step) {
            var s0 = k, s1 = Math.min(L, k + 3.4);
            var x0 = a[0] + ux * s0, z0 = a[1] + uz * s0;
            var x1 = a[0] + ux * s1, z1 = a[1] + uz * s1;
            var nx = -uz * 0.09, nz = ux * 0.09;
            var y0 = M.hgt(x0, z0) + 0.42, y1 = M.hgt(x1, z1) + 0.42;
            gbLine.quad([x0 + nx, y0, z0 + nz], [x1 + nx, y1, z1 + nz],
                        [x1 - nx, y1, z1 - nz], [x0 - nx, y0, z0 - nz], P.lane);
          }
        }
      }
    }
    /* v311 — 중앙선: 왕복 2차로 이상은 황색 복선. (멀리서도 도로가 '길'로 읽힌다) */
    var yel = P.dk ? [0.85, 0.70, 0.22] : [0.98, 0.82, 0.28];
    for (i = 0; i < rd.length; i++) {
      var r2 = rd[i];
      if (r2.w < 9) continue;
      for (j = 0; j < r2.p.length - 1; j++) {
        var a3 = r2.p[j], b3 = r2.p[j + 1];
        var dx3 = b3[0] - a3[0], dz3 = b3[1] - a3[1], L3 = Math.hypot(dx3, dz3);
        if (L3 < 2) continue;
        var ux3 = dx3 / L3, uz3 = dz3 / L3, nx3 = -uz3, nz3 = ux3;
        for (var sgn = -1; sgn <= 1; sgn += 2) {
          var o0 = sgn * 0.34 - 0.09, o1 = sgn * 0.34 + 0.09;
          var ya0 = M.hgt(a3[0] + nx3 * o0, a3[1] + nz3 * o0) + 0.43;
          var yb0 = M.hgt(b3[0] + nx3 * o0, b3[1] + nz3 * o0) + 0.43;
          var ya1 = M.hgt(a3[0] + nx3 * o1, a3[1] + nz3 * o1) + 0.43;
          var yb1 = M.hgt(b3[0] + nx3 * o1, b3[1] + nz3 * o1) + 0.43;
          gbLine.quad([a3[0] + nx3 * o0, ya0, a3[1] + nz3 * o0], [b3[0] + nx3 * o0, yb0, b3[1] + nz3 * o0],
                      [b3[0] + nx3 * o1, yb1, b3[1] + nz3 * o1], [a3[0] + nx3 * o1, ya1, a3[1] + nz3 * o1], yel);
        }
      }
    }

    /* 5·6구역 사이 도로 — 20m 단면 + 계획(확장) 띠 */
    if (D.ROAD56 && D.ROAD56.length) {
      ribbon(gbSide, D.ROAD56, 20 + 3.6, 0.30, P.roadEdge);
      ribbon(gbRoad, D.ROAD56, 20, 0.36, P.road);
      ribbon(gbLine, D.ROAD56, 0.9, 0.44, P.dk ? [120, 126, 136] : [250, 250, 246]);
      /* 확장 예정 띠 — 북측 15m, 옅은 주황 */
      var i2, pl = D.ROAD56;
      for (i2 = 0; i2 < pl.length - 1; i2++) {
        var a2 = pl[i2], b2 = pl[i2 + 1];
        var dx2 = b2[0] - a2[0], dz2 = b2[1] - a2[1], L2 = Math.hypot(dx2, dz2);
        if (L2 < 1) continue;
        var ux2 = dx2 / L2, uz2 = dz2 / L2, nx2 = -uz2, nz2 = ux2;
        var o0 = 10, o1 = 25;
        var y0a = M.hgt(a2[0] + nx2 * o0, a2[1] + nz2 * o0) + 0.30;
        var y1a = M.hgt(b2[0] + nx2 * o0, b2[1] + nz2 * o0) + 0.30;
        var y0b = M.hgt(a2[0] + nx2 * o1, a2[1] + nz2 * o1) + 0.30;
        var y1b = M.hgt(b2[0] + nx2 * o1, b2[1] + nz2 * o1) + 0.30;
        gbLine.quad([a2[0] + nx2 * o0, y0a, a2[1] + nz2 * o0], [b2[0] + nx2 * o0, y1a, b2[1] + nz2 * o0],
                    [b2[0] + nx2 * o1, y1b, b2[1] + nz2 * o1], [a2[0] + nx2 * o1, y0b, a2[1] + nz2 * o1],
                    P.dk ? [120, 86, 40] : [255, 226, 186]);
      }
    }
    var ms = gbSide.mesh(matRoad); if (ms) { ms.name='roadside'; ms.castShadow = false; ms.receiveShadow = true; gStatic.add(ms); }
    var mr = gbRoad.mesh(matRoad); if (mr) { mr.name='road'; mr.castShadow = false; mr.receiveShadow = true; gStatic.add(mr); }
    var ml = gbLine.mesh(matLine); if (ml) { ml.name='roadline'; ml.castShadow = false; ml.receiveShadow = false; gStatic.add(ml); }
  }

  function buildWalkways() {
    var gb = new GB(), i;
    var paths = D.PATHS || [];
    for (i = 0; i < paths.length; i++) ribbon(gb, paths[i], 4.2, 0.30, P.walk);
    var m = gb.mesh(matRoad);
    if (m) { m.name='walk'; m.castShadow = false; m.receiveShadow = true; gStatic.add(m); }
  }

  /* ══ v315 · 학교 운동장(잔디구장·트랙) ══════════════════════════
     v311 리팩터링에서 o.pitch 를 황토색 단색으로만 덮어 명서초·서명초·용인고·
     대명여고 같은 학교 운동장의 녹색 잔디와 트랙이 사라졌다(사용자 제보).
     · 바깥 = 트랙(적갈색 우레탄/클레이) · 안쪽 = 잔디(인조잔디 톤, 겨울에도 초록)
     · 터치라인·레인선 = 흰 띠 · 가운데 = 하프라인과 센터서클
     · 모두 patchInto/bandInto 라 지형 경사를 따라가고, 라이트·다크 톤을 따로 둔다. */
  function polyCentroid(poly) {
    var x = 0, z = 0, i;
    for (i = 0; i < poly.length; i++) { x += poly[i][0]; z += poly[i][1]; }
    return [x / poly.length, z / poly.length];
  }
  function polyScale(poly, k) {
    var c = polyCentroid(poly), out = [], i;
    for (i = 0; i < poly.length; i++) out.push([c[0] + (poly[i][0] - c[0]) * k, c[1] + (poly[i][1] - c[1]) * k]);
    return out;
  }
  /* 같은 정점 수의 두 폴리곤 사이를 잇는 띠(선) — 지면 높이를 따라간다 */
  function bandInto(gb, polyA, polyB, col, lift) {
    var n = Math.min(polyA.length, polyB.length), i;
    for (i = 0; i < n; i++) {
      var j = (i + 1) % n, a = polyA[i], b = polyA[j], c = polyB[j], d = polyB[i];
      gb.quad([a[0], M.hgt(a[0], a[1]) + lift, a[1]], [b[0], M.hgt(b[0], b[1]) + lift, b[1]],
              [c[0], M.hgt(c[0], c[1]) + lift, c[1]], [d[0], M.hgt(d[0], d[1]) + lift, d[1]], col);
    }
  }
  /* v317 — 학교 운동장. 12m 격자로 지형을 따라가며 쪼개면 경사면에서 계단처럼
     지글거린다(사용자 제보). 운동장 영역의 가장 높은 지형에 맞춰 한 장의 평평한
     판으로 깔고, 판 아래는 스커트로 지형에 이어 붙인다. 트랙 → 잔디 → 라인 순서로
     살짝씩 띄워 겹친다. */
  function flatPoly(gb, poly, y, col) {
    var n = poly.length; if (n < 3) return;
    var c = polyCentroid(poly);
    for (var i = 0; i < n; i++) {
      var a = poly[i], b = poly[(i + 1) % n];
      gb.tri([c[0], y, c[1]], [a[0], y, a[1]], [b[0], y, b[1]], col);
    }
  }
  function flatBand(gb, A, B, y, col) {
    var n = A.length, i, j;
    for (i = 0; i < n; i++) {
      j = (i + 1) % n;
      gb.quad([A[i][0], y, A[i][1]], [B[i][0], y, B[i][1]], [B[j][0], y, B[j][1]], [A[j][0], y, A[j][1]], col);
    }
  }
  function schoolPitch(gb, poly) {
    var track = P.dk ? [92, 52, 44] : [176, 86, 64];        /* 트랙 — 적갈색 */
    var turf  = P.dk ? [34, 64, 42] : [88, 154, 84];        /* 잔디 — 인조잔디 톤 */
    var turf2 = P.dk ? [38, 72, 46] : [100, 168, 94];
    var line  = P.dk ? [176, 184, 176] : [248, 250, 244];
    var skirt = P.dk ? [46, 44, 42] : [198, 192, 180];
    var n = poly.length; if (n < 3) return;
    /* v317 — 원본 필지 모양이 삐뚤어도 운동장은 반듯해야 한다. 주축(가장 긴 변)을 기준으로
       중심·길이·폭을 재서 '스타디움'(두 직선 + 양 끝 반원) 트랙을 새로 그린다. */
    var c = polyCentroid(poly), i, j, best = 0, bx = 1, bz = 0;
    for (i = 0; i < n; i++) {
      j = (i + 1) % n;
      var dx = poly[j][0] - poly[i][0], dz = poly[j][1] - poly[i][1];
      var L2 = Math.hypot(dx, dz);
      if (L2 > best) { best = L2; bx = dx / L2; bz = dz / L2; }
    }
    var px = -bz, pz = bx, mu = 0, mv = 0;
    for (i = 0; i < n; i++) {
      var ux = poly[i][0] - c[0], uz = poly[i][1] - c[1];
      mu = Math.max(mu, Math.abs(ux * bx + uz * bz));
      mv = Math.max(mv, Math.abs(ux * px + uz * pz));
    }
    var halfW = Math.max(3.4, mv * 0.90);           /* 트랙 폭 절반 */
    var halfL = Math.max(halfW + 2.0, mu * 0.93);   /* 트랙 길이 절반 */
    function stadium(hw, hl, seg) {
      var pts = [], k, a;
      hl = Math.max(hw + 0.4, hl);
      var sx = hl - hw;
      for (k = 0; k <= seg; k++) {                    /* 오른쪽 반원 */
        a = -Math.PI / 2 + Math.PI * k / seg;
        pts.push([sx + Math.cos(a) * hw, Math.sin(a) * hw]);
      }
      for (k = 0; k <= seg; k++) {                    /* 왼쪽 반원 */
        a = Math.PI / 2 + Math.PI * k / seg;
        pts.push([-sx + Math.cos(a) * hw, Math.sin(a) * hw]);
      }
      var out = [];
      for (k = 0; k < pts.length; k++) {
        out.push([c[0] + bx * pts[k][0] + px * pts[k][1], c[1] + bz * pts[k][0] + pz * pts[k][1]]);
      }
      return out;
    }
    var outer = stadium(halfW, halfL, 10);
    /* v320.2 — 판 높이: 스타디움 안 지형의 가장 높은 곳.
       예전에는 경계 꼭짓점과 중심만 봐서, 그 사이의 경사 지형이 판을 뚫고 올라와
       운동장이 조각나 보였다. 경계를 촘촘히(변마다 4등분) + 내부 격자(25×17) 표본으로 잡는다. */
    var maxH = -1e9, m = outer.length;
    for (i = 0; i < m; i++) {
      var b1 = outer[i], b2 = outer[(i + 1) % m];
      for (var t = 0; t < 4; t++) {
        var sx2 = b1[0] + (b2[0] - b1[0]) * t / 4, sz2 = b1[1] + (b2[1] - b1[1]) * t / 4;
        maxH = Math.max(maxH, M.hgt(sx2, sz2));
      }
    }
    maxH = Math.max(maxH, M.hgt(c[0], c[1]));
    var straight = Math.max(0.1, halfL - halfW);
    for (var gu = -12; gu <= 12; gu++) {
      for (var gv = -8; gv <= 8; gv++) {
        var lu = gu / 12 * halfL, lv = gv / 8 * halfW, au = Math.abs(lu);
        var inside = au <= straight ? true : ((au - straight) * (au - straight) + lv * lv) <= halfW * halfW;
        if (!inside) continue;
        maxH = Math.max(maxH, M.hgt(c[0] + bx * lu + px * lv, c[1] + bz * lu + pz * lv));
      }
    }
    /* 대지 패치(0.17)보다 넉넉히 띄운다 — 예전 0.16 은 최고 지점에서 대지와 1cm 차이로 붙어 있었다 */
    var y = maxH + 0.30;
    for (i = 0; i < m; i++) {
      var a1 = outer[i], a2 = outer[(i + 1) % m];
      gb.quad([a1[0], M.hgt(a1[0], a1[1]) - 0.32, a1[1]], [a2[0], M.hgt(a2[0], a2[1]) - 0.32, a2[1]],
              [a2[0], y, a2[1]], [a1[0], y, a1[1]], skirt);
    }
    function scaled(k) { return stadium(halfW * k, halfL * k, 10); }
    /* v320.2 — 겹침 없는 고리 분할. 예전에는 트랙·잔디·라인을 1cm 간격으로 포개 그려
       먼 거리에서 깊이 정밀도가 모자라 삼각형 조각으로 찢어졌다(z-fighting).
       이제 모두 같은 높이 y 의 맞붙은 고리(띠)로만 채운다 — 겹치는 면이 없다. */
    flatBand(gb, outer, scaled(0.978), y, track);           /* 트랙 바깥 띠 */
    flatBand(gb, scaled(0.978), scaled(0.965), y, line);    /* 외곽 레인 라인 */
    flatBand(gb, scaled(0.965), scaled(0.855), y, track);   /* 트랙 안쪽 띠 */
    flatBand(gb, scaled(0.855), scaled(0.84), y, line);     /* 안쪽 레인 라인 */
    flatBand(gb, scaled(0.84), scaled(0.66), y, turf);      /* 잔디 바깥 고리 */
    flatPoly(gb, scaled(0.66), y, turf2);                   /* 잔디 가운데 */
    /* 하프라인 + 센터서클 — 잔디 위에 겹쳐 그리는 페인트 표시라 polygonOffset 재질(matLine)의
       별도 메시(GPITCHM)로 모은다(같은 판에 겹쳐 넣으면 여기서도 z-fighting 이 난다). */
    if (!GPITCHM) return;
    var tw = 0.22, yl = y + 0.04;
    GPITCHM.quad([c[0] - bx * tw, yl, c[1] - bz * tw], [c[0] + bx * tw, yl, c[1] + bz * tw],
                 [c[0] + bx * tw + px * halfW * 0.84, yl, c[1] + bz * tw + pz * halfW * 0.84],
                 [c[0] - bx * tw + px * halfW * 0.84, yl, c[1] - bz * tw + pz * halfW * 0.84], line);
    var cr = halfW * 0.26, off = 0.22, seg = 22, k2;
    for (k2 = 0; k2 < seg; k2++) {
      var th0 = k2 / seg * Math.PI * 2, th1 = (k2 + 1) / seg * Math.PI * 2;
      var a0 = [c[0] + Math.cos(th0) * cr, c[1] + Math.sin(th0) * cr];
      var a3 = [c[0] + Math.cos(th1) * cr, c[1] + Math.sin(th1) * cr];
      var b0 = [c[0] + Math.cos(th0) * (cr + off), c[1] + Math.sin(th0) * (cr + off)];
      var b1c = [c[0] + Math.cos(th1) * (cr + off), c[1] + Math.sin(th1) * (cr + off)];
      GPITCHM.quad([a0[0], yl, a0[1]], [b0[0], yl, b0[1]], [b1c[0], yl, b1c[1]], [a3[0], yl, a3[1]], line);
    }
  }
  /* ══ v317 · 정자(파고라)·놀이터 기구 ═══════════════════════════
     직방 3D 처럼 단지 안 살림이 창가에서도 읽히게. 낮은 폴리(수백 삼각형). */
  function buildAmenities() {
    function add(m) { m.castShadow = false; m.receiveShadow = true; gStatic.add(m); }
    function pavilion(cx, cz, r) {
      var y = M.hgt(cx, cz);
      var wood = new THREE.MeshLambertMaterial({ color: matCol(P.dk ? 0x4b4138 : 0x8a6647) });
      var roofM = new THREE.MeshLambertMaterial({ color: matCol(P.dk ? 0x5a4438 : 0x7c4634) });
      var roof = new THREE.Mesh(new THREE.ConeGeometry(r * 1.28, r * 0.58, 6), roofM);
      roof.rotation.y = Math.PI / 6;
      roof.position.set(cx, y + 2.90, cz); add(roof);
      var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.55, 6), wood);
      cap.position.set(cx, y + 3.32, cz); add(cap);
      var deckM = new THREE.MeshLambertMaterial({ color: matCol(P.dk ? 0x3c3a35 : 0xbdb098) });
      var deck = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.02, r * 1.02, 0.20, 12), deckM);
      deck.position.set(cx, y + 0.11, cz); add(deck);
      for (var i = 0; i < 6; i++) {
        var a = i / 6 * Math.PI * 2;
        var post = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.10, 2.55, 5), wood);
        post.position.set(cx + Math.cos(a) * r * 0.92, y + 1.24, cz + Math.sin(a) * r * 0.92);
        add(post);
      }
    }
    var L = D.LAWN, PZ = D.PLAZA;
    if (L) pavilion(L.x + (L.rx || 20) * 0.42, L.z - (L.rz || 20) * 0.28, 3.4);
    if (PZ) pavilion(PZ.x - (PZ.r || 12) * 0.72, PZ.z + (PZ.r || 12) * 0.52, 2.9);

    var pl = D.PLAY;
    if (pl) {
      var rot = (pl.rot || 0) * Math.PI / 180, cs = Math.cos(rot), sn = Math.sin(rot);
      function PL(lx, lz) { return [pl.x + lx * cs - lz * sn, pl.z + lx * sn + lz * cs]; }
      var yb = M.hgt(pl.x, pl.z);
      var red = new THREE.MeshLambertMaterial({ color: matCol(P.dk ? 0x8c3a34 : 0xd8503f) });
      var yel = new THREE.MeshLambertMaterial({ color: matCol(P.dk ? 0x9a7a2c : 0xf2b93c) });
      var blu = new THREE.MeshLambertMaterial({ color: matCol(P.dk ? 0x2e4a72 : 0x3f7fd0) });
      var stl = new THREE.MeshLambertMaterial({ color: matCol(0x9aa0a8) });
      /* 미끄럼틀 — 4기둥 데크 + 경사판 */
      var p0 = PL(-3.4, 0.6), p1 = PL(-1.2, 3.2);
      var c0x = (p0[0] + p1[0]) / 2, c0z = (p0[1] + p1[1]) / 2;
      for (var q = 0; q < 4; q++) {
        var lx = (q < 2 ? -3.4 : -1.2), lz = (q % 2 ? 0.6 : 3.2);
        var pp = PL(lx, lz);
        var post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.9, 5), stl);
        post.position.set(pp[0], yb + 0.95, pp[1]); add(post);
      }
      var deck = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 2.6), blu);
      deck.position.set(c0x, yb + 1.9, c0z); deck.rotation.y = -rot; add(deck);
      var roof2 = new THREE.Mesh(new THREE.ConeGeometry(1.9, 0.9, 4), red);
      roof2.position.set(c0x, yb + 2.85, c0z); roof2.rotation.y = -rot + Math.PI / 4; add(roof2);
      var rq = PL(0.6, 3.2);
      var ramp = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.10, 3.6), yel);
      ramp.position.set((rq[0] + p1[0]) / 2 + 0.2, yb + 1.0, (rq[1] + p1[1]) / 2);
      ramp.rotation.set(0.44, -rot, 0); add(ramp);
      /* 그네 — 기둥 + 상판 + 두 좌석 */
      var sw0 = PL(4.2, 2.6);
      var bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 3.4), stl);
      bar.position.set(sw0[0], yb + 2.3, sw0[1]); bar.rotation.y = -rot; add(bar);
      for (var s2 = -1; s2 <= 1; s2 += 2) {
        for (var s3 = -1; s3 <= 1; s3 += 2) {
          var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.45, 5), stl);
          leg.position.set(sw0[0] + s2 * 0.35 * Math.cos(rot), yb + 1.15, sw0[1] - s3 * 1.55 * Math.cos(rot) + s2 * 0.35 * Math.sin(rot));
          leg.rotation.z = s2 * 0.12; leg.rotation.x = s3 * 0.20; add(leg);
        }
        var seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.24), red);
        seat.position.set(sw0[0] + s2 * 0.16, yb + 0.55, sw0[1]); add(seat);
      }
      /* 스프링 놀이기구 3개 */
      for (var t3 = 0; t3 < 3; t3++) {
        var spr = PL(-1.0 + t3 * 1.5, -2.4);
        var coil = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.13, 0.55, 6), stl);
        coil.position.set(spr[0], yb + 0.28, spr[1]); add(coil);
        var seat2 = new THREE.Mesh(new THREE.SphereGeometry(0.30, 8, 6), t3 === 0 ? red : (t3 === 1 ? yel : blu));
        seat2.position.set(spr[0], yb + 0.72, spr[1]); seat2.scale.y = 0.8; add(seat2);
      }
    }
  }
  function buildGroundFeatures() {
    var i;
    /* 학교 대지·운동장 · 블록 대지 — 지형을 따라가는 면으로 깐다 */
    var LMS = D.LMS || [];
    for (i = 0; i < LMS.length; i++) {
      var o = LMS[i];
      if (o.poly) patchInto(GPATCH, o.poly, P.dk ? [40, 44, 50] : [188, 188, 176], 0.17, 12);
      if (o.pitch) schoolPitch(GPATCH, o.pitch);
    }
    var PADS = D.PADS || [];
    for (i = 0; i < PADS.length; i++) {
      patchInto(GPATCH, PADS[i], mix(P.grass, P.walk, 0.42), 0.18, 10);
    }
    /* 횡단보도 — 차도 위 흰 줄무늬 */
    var xw = D.XWALK || [], gbX = new GB();
    for (i = 0; i < xw.length; i++) {
      var c = xw[i], ux = c.ux || 0, uz = c.uz || 1, nx = -uz, nz = ux;
      var nStrip = 7, gapW = 0.9, wStripe = 0.5;
      for (var k = 0; k < nStrip; k++) {
        var off = (k - (nStrip - 1) / 2) * gapW;
        var cx = c.x + ux * off, cz = c.z + uz * off;
        var half = (c.w || 9) / 2 - 1.2;
        var p1 = [cx + nx * half, cz + nz * half], p2 = [cx - nx * half, cz - nz * half];
        var y1 = M.hgt(p1[0], p1[1]) + 0.46, y2 = M.hgt(p2[0], p2[1]) + 0.46;
        gbX.quad([p1[0] + ux * wStripe / 2, y1, p1[1] + uz * wStripe / 2],
                 [p2[0] + ux * wStripe / 2, y2, p2[1] + uz * wStripe / 2],
                 [p2[0] - ux * wStripe / 2, y2, p2[1] - uz * wStripe / 2],
                 [p1[0] - ux * wStripe / 2, y1, p1[1] - uz * wStripe / 2], P.lane);
      }
    }
    var mx = gbX.mesh(matLine, false);
    if (mx) { mx.name='crosswalk'; mx.castShadow = false; gStatic.add(mx); }
    /* 회전교차로 — 링 포장 + 중앙 교통섬 */
    if (D.RB) {
      var rb = D.RB, yb = M.hgt(rb.x, rb.z);
      var ring = new THREE.Mesh(new THREE.RingGeometry(rb.Ri, rb.Ro, 40), new THREE.MeshLambertMaterial({ color: matCol(0x9b9fa6) }));
      ring.rotation.x = -Math.PI / 2; ring.position.set(rb.x, yb + 0.40, rb.z);
      ring.receiveShadow = true; gStatic.add(ring);
      var isl = new THREE.Mesh(new THREE.CircleGeometry(rb.Ri * 0.86, 26), new THREE.MeshLambertMaterial({ color: C ? matCol(0xffffff) : matCol(0xffffff) }));
      isl.rotation.x = -Math.PI / 2; isl.position.set(rb.x, yb + 0.42, rb.z);
      isl.material.color.setRGB(P.grass[0], P.grass[1], P.grass[2]);
      isl.receiveShadow = true; gStatic.add(isl);
    }
    /* 광장·잔디·연못·놀이터 */
    var flat = new GB();
    function disc(cx, cz, rx, rz, col, lift) {
      var seg = 26, a0, prev = null, first = null;
      for (var k = 0; k <= seg; k++) {
        var th = k / seg * Math.PI * 2;
        var x = cx + Math.cos(th) * rx, z = cz + Math.sin(th) * rz;
        var pt = [x, M.hgt(x, z) + lift, z];
        if (k > 0) flat.tri([cx, M.hgt(cx, cz) + lift, cz], prev, pt, col);
        prev = pt;
      }
    }
    if (D.LAWN) disc(D.LAWN.x, D.LAWN.z, D.LAWN.rx, D.LAWN.rz, P.grass, 0.18);
    if (D.PLAZA) disc(D.PLAZA.x, D.PLAZA.z, D.PLAZA.r, D.PLAZA.r, P.walk, 0.26);
    if (D.POND) disc(D.POND.x, D.POND.z, D.POND.rx, D.POND.rz, P.dk ? [36, 66, 96] : [150, 200, 232], 0.24);
    if (D.PLAY) {
      var pw = D.PLAY.w / 2, pd = D.PLAY.d / 2, rot = (D.PLAY.rot || 0) * Math.PI / 180;
      var cx = D.PLAY.x, cz = D.PLAY.z;
      function PP(lx, lz) { return [cx + lx * Math.cos(rot) - lz * Math.sin(rot), cz + lx * Math.sin(rot) + lz * Math.cos(rot)]; }
      var q1 = PP(-pw, -pd), q2 = PP(pw, -pd), q3 = PP(pw, pd), q4 = PP(-pw, pd);
      flat.quad([q1[0], M.hgt(q1[0], q1[1]) + 0.22, q1[1]], [q2[0], M.hgt(q2[0], q2[1]) + 0.22, q2[1]],
                [q3[0], M.hgt(q3[0], q3[1]) + 0.22, q3[1]], [q4[0], M.hgt(q4[0], q4[1]) + 0.22, q4[1]],
                P.dk ? [90, 70, 56] : [212, 176, 138]);
    }
    var mf = flat.mesh(matRoad);
    if (mf) { mf.name='flats'; mf.castShadow = false; mf.receiveShadow = true; gStatic.add(mf); }
    /* 분수 — 광장 가운데 2단 물그릇 */
    if (D.PLAZA) {
      var cx2 = D.PLAZA.x, cz2 = D.PLAZA.z, y0 = M.hgt(cx2, cz2);
      var geoms = [];
      var b1 = new THREE.CylinderGeometry(2.6, 2.9, 0.7, 18);
      var b2 = new THREE.CylinderGeometry(1.2, 1.4, 0.55, 14);
      var mm1 = new THREE.Mesh(b1, new THREE.MeshLambertMaterial({ color: P.dk ? 0x555f6c : 0xe6e2d8 }));
      mm1.position.set(cx2, y0 + 0.55, cz2); mm1.castShadow = true; mm1.receiveShadow = true;
      var mm2 = new THREE.Mesh(b2, new THREE.MeshLambertMaterial({ color: P.dk ? 0x6a7482 : 0xf1eee6 }));
      mm2.position.set(cx2, y0 + 1.05, cz2); mm2.castShadow = true; mm2.receiveShadow = true;
      var mw = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, 0.14, 18), matWater);
      mw.position.set(cx2, y0 + 0.9, cz2);
      gStatic.add(mm1); gStatic.add(mm2); gStatic.add(mw);
    }
  }
  function fillPolyGeo(gb, poly, col, lift) {
    var pts = poly.map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var faces = THREE.ShapeUtils.triangulateShape(pts, []);
    if (!faces || !faces.length) return;
    var ys = pts.map(function (p) { return M.hgt(p.x, p.y) + lift; });
    for (var f = 0; f < faces.length; f++) {
      var a = faces[f][0], b = faces[f][1], c = faces[f][2];
      gb.tri([pts[a].x, ys[a], pts[a].y], [pts[b].x, ys[b], pts[b].y], [pts[c].x, ys[c], pts[c].y], col);
    }
  }

  /* ══ 우리 동 (동별 병합) ═════════════════════════════════════ */
  function wingFaces(gbWall, gbRoof, b, tint, roofTint, gbPodium) {
    var w = b.w, d = b.d, rot = (b.rot || 0) * Math.PI / 180;
    var c = Math.cos(rot), s = Math.sin(rot), hw = w / 2, hd = d / 2;
    var y0 = (b.gyLow !== undefined ? b.gyLow : b.gy) - 1.2;
    var y1 = b.gy + b.H;
    var cr = [
      [b.x - hw * c + hd * s, b.z - hw * s - hd * c],
      [b.x + hw * c + hd * s, b.z + hw * s - hd * c],
      [b.x + hw * c - hd * s, b.z + hw * s + hd * c],
      [b.x - hw * c - hd * s, b.z - hw * s + hd * c]
    ];
    var nf = Math.max(1, b.f || 10);
    var fh = (y1 - y0) / nf;                        /* 한 층 높이(층고+옥탑 분배) */
    var sides = [[0, 1, w], [1, 2, d], [2, 3, w], [3, 0, d]];
    for (var i = 0; i < 4; i++) {
      var a = cr[sides[i][0]], bb = cr[sides[i][1]], len = sides[i][2];
      var u1 = len / 9.0;      /* v311 — 베이를 조금 넓게(6m → 9m). 창호가 점처럼 보이지 않게 */
      var shade = (i === 0 || i === 2) ? 1.0 : 0.94;
      var col = [tint[0] * shade, tint[1] * shade, tint[2] * shade];
      /* v307 — 층마다 쿼드 한 장(2×층수 삼각형) 대신 면 한 장에 창호 텍스처를 층수만큼
         반복시킨다(2삼각형). 텍스처 한 칸 = 2개 층이라 v 를 층수/2 만큼 늘린다.
         49윙 × 4면 × 30층 ≈ 12,000삼각형 → 400삼각형. 층 띠는 텍스처가 그대로 만든다. */
      gbWall.quad([bb[0], y0, bb[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [bb[0], y1, bb[1]], col,
                  [u1, 0, 0, nf * 0.5]);
    }
    /* 옥상 + 파라펫 */
    gbRoof.quad([cr[0][0], y1, cr[0][1]], [cr[3][0], y1, cr[3][1]], [cr[2][0], y1, cr[2][1]], [cr[1][0], y1, cr[1][1]], roofTint);
    var t = 0.55;
    var ri = [
      [[cr[0][0], cr[0][1]], [cr[1][0], cr[1][1]]],
      [[cr[1][0], cr[1][1]], [cr[2][0], cr[2][1]]],
      [[cr[2][0], cr[2][1]], [cr[3][0], cr[3][1]]],
      [[cr[3][0], cr[3][1]], [cr[0][0], cr[0][1]]]
    ];
    for (var k = 0; k < 4; k++) {
      var p0 = ri[k][0], p1 = ri[k][1];
      gbRoof.quad([p1[0], y1, p1[1]], [p0[0], y1, p0[1]], [p0[0], y1 + t, p0[1]], [p1[0], y1 + t, p1[1]], [roofTint[0] * 1.06, roofTint[1] * 1.06, roofTint[2] * 1.06]);
    }
    /* v317 — 저층부(1~3층) 석재 기단. 직방처럼 상층의 밝은 크림 입면과 톤이 갈리고,
       기단이 벽보다 9cm 내밀어 창가에서 맞은편 동을 볼 때 층이 또렷하게 읽힌다. */
    if (gbPodium) {
      var PHT = Math.max(4.2, Math.min(11.4, (y1 - y0) * 0.30));
      var stone = P.dk ? [0.13, 0.14, 0.16] : [0.25, 0.262, 0.282];
      for (var pi = 0; pi < 4; pi++) {
        var pa = cr[sides[pi][0]], pb = cr[sides[pi][1]], plen = sides[pi][2];
        var pshade = (pi === 0 || pi === 2) ? 1.0 : 0.92;
        var pcol = [stone[0] * pshade, stone[1] * pshade, stone[2] * pshade];
        /* 바깥 법선으로 9cm 내민다 */
        var pmx = (pa[0] + pb[0]) / 2 - b.x, pmz = (pa[1] + pb[1]) / 2 - b.z;
        var pL = Math.hypot(pmx, pmz) || 1; pmx = pmx / pL * 0.09; pmz = pmz / pL * 0.09;
        var a0 = [pa[0] + pmx, pa[1] + pmz], b0 = [pb[0] + pmx, pb[1] + pmz];
        gbPodium.quad([b0[0], y0, b0[1]], [a0[0], y0, a0[1]], [a0[0], y0 + PHT, a0[1]], [b0[0], y0 + PHT, b0[1]],
                      pcol, [plen / 26, 0, 0, 1]);
        /* 기단 상단 코니스(밝은 띠) + 하단 걸레받이 */
        gbPodium.quad([b0[0], y0 + PHT, b0[1]], [a0[0], y0 + PHT, a0[1]],
                      [a0[0], y0 + PHT + 0.46, a0[1]], [b0[0], y0 + PHT + 0.46, b0[1]],
                      [roofTint[0] * 1.10, roofTint[1] * 1.10, roofTint[2] * 1.10]);
        gbPodium.quad([b0[0], y0, b0[1]], [a0[0], y0, a0[1]],
                      [a0[0], y0 + 0.42, a0[1]], [b0[0], y0 + 0.42, b0[1]],
                      [stone[0] * 0.62, stone[1] * 0.62, stone[2] * 0.64]);
      }
    }
    /* v311 — 옥탑 구조물(기계실·계단실). 회전을 따라가며 지붕 위에 상자를 하나 더.
       5면(아래면 제외) × 2삼각형 = 10삼각형. 실루엣이 회색 판에서 벗어난다. */
    if (gbRoof && w > 12 && d > 9) {
      var rr = (b.rot || 0) * Math.PI / 180, cr2 = Math.cos(rr), sr2 = Math.sin(rr);
      /* v320.2 — RP 는 [x, z] 를 돌려준다(예전엔 [x, 0, z] 를 돌려주고 아래 quad 가 q[1] 을 z 로
         써서 옥탑 구조물 5면이 모두 z=0 평면에 뜬 회색 판 조각으로 그려졌다 — 하늘에 둥둥 뜬
         '회색 사각형'의 원인). */
      function RP(lx, lz) { return [b.x + lx * cr2 + lz * sr2, b.z - lx * sr2 + lz * cr2]; }
      var bw2 = Math.min(w * 0.30, 9), bd2 = Math.min(d * 0.42, 6.2), bh2 = 3.6;
      var lx0 = w * 0.22 - bw2 / 2, lz0 = -bd2 / 2;
      var q1 = RP(lx0, lz0), q2 = RP(lx0 + bw2, lz0), q3 = RP(lx0 + bw2, lz0 + bd2), q4 = RP(lx0, lz0 + bd2);
      var cTop = [roofTint[0] * 0.94, roofTint[1] * 0.94, roofTint[2] * 0.96];
      var cSide = [roofTint[0] * 0.86, roofTint[1] * 0.86, roofTint[2] * 0.90];
      gbRoof.quad([q1[0], y1 + bh2, q1[1]], [q4[0], y1 + bh2, q4[1]], [q3[0], y1 + bh2, q3[1]], [q2[0], y1 + bh2, q2[1]], cTop);
      gbRoof.quad([q1[0], y1, q1[1]], [q2[0], y1, q2[1]], [q2[0], y1 + bh2, q2[1]], [q1[0], y1 + bh2, q1[1]], cSide);
      gbRoof.quad([q2[0], y1, q2[1]], [q3[0], y1, q3[1]], [q3[0], y1 + bh2, q3[1]], [q2[0], y1 + bh2, q2[1]], cSide);
      gbRoof.quad([q3[0], y1, q3[1]], [q4[0], y1, q4[1]], [q4[0], y1 + bh2, q4[1]], [q3[0], y1 + bh2, q3[1]], cSide);
      gbRoof.quad([q4[0], y1, q4[1]], [q1[0], y1, q1[1]], [q1[0], y1 + bh2, q1[1]], [q4[0], y1 + bh2, q4[1]], cSide);
    }
  }

  var WINGTIN = {};
  function buildOurBuildings() {
    wipe(gBuild); DONGMESH = []; ROOFMESH = null; WINGTIN = {};
    var gbRoof = new GB(), gbPod = new GB(), i, j;
    var tintBase = P.build, roofC = P.roof;
    /* 동별 메쉬 — 창가에서 그 동만 숨길 수 있게(방 안에서 자기 외벽이 창을 막지 않게) */
    for (i = 0; i < D.D.length; i++) {
      var dg = D.D[i], gbW = new GB();
      var tint = tintBase, tn = (dg.id * 5) % 7;
      tint = mix(tintBase, P.bldg2, tn / 14);
      for (j = 0; j < dg.wings.length; j++) {
        var b = D.B[dg.wings[j]];
        wingFaces(gbW, gbRoof, b, tint, roofC, gbPod);
        WINGTIN[b.id] = tn;
      }
      var m = gbW.mesh(matWall);
      if (m) {
        m.userData.dong = dg.id;
        m.castShadow = true; m.receiveShadow = true;
        gBuild.add(m);
        DONGMESH.push(m);
      }
    }
    ROOFMESH = gbRoof.mesh(matFlat);
    /* v313 — 지붕 판·파라펫은 캐스터에서 뺀다. 벽(닫힌 상자)이 같은 실루엣을 이미 내고,
       자기 자신을 받아 빗살무늬가 생기던 자리였다. */
    if (ROOFMESH) { ROOFMESH.castShadow = false; ROOFMESH.receiveShadow = true; gBuild.add(ROOFMESH); }
    /* v311 — 1층 기단은 한 메시로(드로우콜 1) */
    var PODMESH = gbPod.mesh(matPodium);
    if (PODMESH) { PODMESH.name = 'podium'; PODMESH.castShadow = false; PODMESH.receiveShadow = true; gBuild.add(PODMESH); }

    /* 6구역 20동 */
    var g6w = new GB(), g6r = new GB();
    var t6 = mix(P.build, P.dk ? [60 / 255, 52 / 255, 40 / 255] : [232 / 255, 222 / 255, 206 / 255], 0.7);
    var t6r = mix(P.roof, P.dk ? [70 / 255, 60 / 255, 46 / 255] : [226 / 255, 218 / 255, 204 / 255], 0.6);
    for (i = 0; i < D.Z6M.length; i++) wingFaces(g6w, g6r, D.Z6M[i], t6, t6r, null);
    Z6WALL = g6w.mesh(matWall);
    if (Z6WALL) { Z6WALL.castShadow = true; Z6WALL.receiveShadow = true; gBuild.add(Z6WALL); }
    Z6ROOF = g6r.mesh(matFlat);
    if (Z6ROOF) { Z6ROOF.castShadow = false; Z6ROOF.receiveShadow = true; gBuild.add(Z6ROOF); }
  }

  /* ══ 주변 건물 · 수목 — InstancedMesh ════════════════════════ */
  /* v307 — 팅김/버벅임의 가장 큰 덩어리였던 주변동 4,234채를 경량화한다.
     · 벽: 상자 12삼각형 → 아래면만 뺀 5면 10삼각형 (아래면은 위에서 절대 안 보인다)
     · 지붕: 상자 12삼각형 → 위를 향한 판 1장 2삼각형, 가까운(≤620m) 동만
     합계 101,616 → 44,000 남짓(−56%). 실루엣·지붕색은 그대로다. */
  /* ══ v311 · 주변 건물 입면 텍스처 ═════════════════════════════
     밋밋한 회색 상자에서 벗어나게 한다. 상자 UV 는 면마다 0~1 이므로
     아래 22% 를 1층 상가·현관 띠, 위쪽을 창호 격자로 그린다.
     색은 흰 바탕에 옅은 회청색만 쓴다 — instanceColor(건물별 톤)가 곱해진다. */
  function nbTexture() {
    var S = 128, c = document.createElement('canvas');
    c.width = S; c.height = S;
    var x = c.getContext('2d');
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, S, S);
    /* 창호 격자 — 3층 × 3베이 */
    for (var fy = 0; fy < 3; fy++) {
      for (var fx = 0; fx < 3; fx++) {
        var wx = S * (0.10 + fx * 0.30), wy = S * (0.12 + fy * 0.22), ww = S * 0.20, wh = S * 0.14;
        x.fillStyle = '#cfdae4'; x.fillRect(wx, wy, ww, wh);
        x.fillStyle = 'rgba(255,255,255,0.85)'; x.fillRect(wx, wy + wh * 0.5 - 0.6, ww, 1.2);
        x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = 1; x.strokeRect(wx, wy, ww, wh);
      }
    }
    /* 층 슬래브 옅은 띠 */
    x.fillStyle = 'rgba(255,255,255,0.55)';
    x.fillRect(0, S * 0.34, S, 1.4); x.fillRect(0, S * 0.56, S, 1.4);
    /* 1층 상가·현관 */
    x.fillStyle = '#e2ded7'; x.fillRect(0, S * 0.78, S, S * 0.22);
    for (var d = 0; d < 3; d++) {
      var dx = S * (0.08 + d * 0.31);
      x.fillStyle = d === 1 ? '#7f8894' : '#9aa4ad';
      x.fillRect(dx, S * 0.83, S * 0.22, S * 0.17);
      x.fillStyle = 'rgba(255,255,255,0.75)';
      x.fillRect(dx + S * 0.02, S * 0.855, S * 0.18, S * 0.02);
    }
    x.fillStyle = 'rgba(255,255,255,0.85)'; x.fillRect(0, S * 0.78, S, 1.6);
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    t.encoding = THREE.sRGBEncoding;
    return t;
  }
  var NBTEX = null;
  function nbGeo5() {
    /* BoxGeometry 의 면 순서는 +x,−x,+y,−y,+z,−z = materialIndex 0..5.
       아래면(−y = 3)만 인덱스에서 걷어낸다. */
    var g = new THREE.BoxGeometry(1, 1, 1);
    g.translate(0, 0.5, 0);
    var src = g.index.array, keep = [], ng = [], off = 0, k, gi;
    for (gi = 0; gi < g.groups.length; gi++) {
      var gr = g.groups[gi];
      if (gr.materialIndex === 3) continue;
      for (k = 0; k < gr.count; k++) keep.push(src[gr.start + k]);
      ng.push({ start: off, count: gr.count, materialIndex: ng.length });
      off += gr.count;
    }
    g.setIndex(keep);
    g.groups = ng;
    return whiteColors(g);
  }
  function nbRoofGeo() {
    /* 위를 향한 판 한 장 — 지붕색만 담당한다(두께 없음, 위에서만 보인다) */
    var g = new THREE.PlaneGeometry(1, 1, 1, 1);
    g.rotateX(-Math.PI / 2);
    return whiteColors(g);
  }
  function buildNeighbors() {
    if (NBWALL) { gInst.remove(NBWALL); NBWALL.geometry.dispose(); NBWALL.dispose(); NBWALL = null; }
    if (NBROOF) { gInst.remove(NBROOF); NBROOF.geometry.dispose(); NBROOF.dispose(); NBROOF = null; }
    var n = D.NB.length, i, nr = 0;
    var geo = nbGeo5();
    var rg = nbRoofGeo();
    NBWALL = new THREE.InstancedMesh(geo, matInst, n);
    NBROOF = new THREE.InstancedMesh(rg, new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }), n);
    NBWALL.instanceMatrix.setUsage(THREE.StaticDrawUsage);
    NBROOF.instanceMatrix.setUsage(THREE.StaticDrawUsage);
    NBWALL.castShadow = false; NBWALL.receiveShadow = true;
    /* v311 — 지붕 판은 자가 음영을 받지 않는다. 벽 상자 윗면과 2cm 차이로 겹쳐 있어
       그림자 맵 texel 이 성기면 빗살무늬가 생겼다. 판을 6cm 띄우고, 그림자 받기 끄고,
       polygonOffset 으로 깊이를 밀어 어떤 각도에서도 줄무늬가 남지 않게 한다. */
    NBROOF.material.polygonOffset = true;
    NBROOF.material.polygonOffsetFactor = -2;
    NBROOF.material.polygonOffsetUnits = -4;
    NBROOF.castShadow = false; NBROOF.receiveShadow = false;
    var tones = D.NBT || [[200, 205, 210]];
    /* 지반 중심 — 지붕 판을 달 동의 반경 문턱 */
    var cx = 0, cz = 0, cc = 0;
    for (i = 0; i < D.B.length; i++) { cx += D.B[i].x; cz += D.B[i].z; cc++; }
    cx = cc ? cx / cc : 300; cz = cc ? cz / cc : 240;
    for (i = 0; i < n; i++) {
      var b = D.NB[i];
      var gy = b._gy !== undefined ? b._gy : surfY(b.x, b.z);   /* v313 — 지면과 같은 함수 */
      b._gy = gy;
      dummy.position.set(b.x, gy - 0.4, b.z);
      dummy.rotation.set(0, (b.rot || 0) * Math.PI / 180, 0);
      dummy.scale.set(b.w, b.h + 0.4, b.d);
      dummy.updateMatrix();
      NBWALL.setMatrixAt(i, dummy.matrix);
      var tn = (i * 7) % tones.length, tc = tones[tn];
      var base = P.dk ? mix(tc.f, [18, 22, 28], 0.68) : mix(tc.f, tc.s, 0.42);
      tmpC.setRGB(nrm(base)[0], nrm(base)[1], nrm(base)[2]).convertSRGBToLinear();
      if (NBWALL.setColorAt) NBWALL.setColorAt(i, tmpC);
      /* 지붕 판은 가까운 동만 — 먼 동은 위에서 보이는 면이 벽 색 그대로여도 구분되지 않는다 */
      var dd = Math.sqrt((b.x - cx) * (b.x - cx) + (b.z - cz) * (b.z - cz));
      if (dd <= 620) {
        dummy.position.set(b.x, gy + b.h + 0.06, b.z);
        dummy.rotation.set(0, (b.rot || 0) * Math.PI / 180, 0);
        dummy.scale.set(b.w * 1.002, 1, b.d * 1.002);
        dummy.updateMatrix();
        NBROOF.setMatrixAt(nr, dummy.matrix);
        var rc = P.dk ? mix(tc.t, [20, 26, 36], 0.78) : mix(tc.t, [176, 182, 190], 0.45);
        tmpC.setRGB(nrm(rc)[0], nrm(rc)[1], nrm(rc)[2]).convertSRGBToLinear();
        if (NBROOF.setColorAt) NBROOF.setColorAt(nr, tmpC);
        nr++;
      }
    }
    NBROOF.count = nr;
    NBWALL.instanceMatrix.needsUpdate = true; NBROOF.instanceMatrix.needsUpdate = true;
    if (NBWALL.instanceColor) NBWALL.instanceColor.needsUpdate = true;
    if (NBROOF.instanceColor) NBROOF.instanceColor.needsUpdate = true;
    gInst.add(NBWALL); gInst.add(NBROOF);
  }

  /* v307 — 기둥: 서로 직각으로 선 얇은 판 두 장(4삼각형). 상자 12삼각형보다 가볍고,
     어느 방향에서 봐도 기둥 하나로 보인다(양면 재질). 1,469그루 × 12 → × 4. */
  function treeTrunkGeo() {
    var w = 0.18, p = [], idx = [], v = 0;
    function face(dx, dz) {
      var ax = -dz * w, az = dx * w, bx = dz * w, bz = -dx * w;
      p.push(ax, 0, az, bx, 0, bz, bx, 1, bz, ax, 1, az);
      idx.push(v, v + 1, v + 2, v, v + 2, v + 3);
      v += 4;
    }
    face(1, 0); face(0, 1);
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
    g.computeVertexNormals();
    return g;
  }

  function buildTrees() {
    if (TREECROWN) { gInst.remove(TREECROWN); TREECROWN.geometry.dispose(); TREECROWN.dispose(); }
    if (TREETRUNK) { gInst.remove(TREETRUNK); TREETRUNK.geometry.dispose(); TREETRUNK.dispose(); }
    var n = D.TREES.length, i;
    /* v307 — 왕관은 20면(정이십면체) → 8면(정팔면체), 기둥은 상자 → 교차 판 2장(4삼각형).
       1,469그루 × 40 → × 12삼각형. 잎의 실루엣은 거리에서 구분되지 않는다. */
    var cg = whiteColors(new THREE.OctahedronGeometry(1, 0));
    var tr = treeTrunkGeo();
    TREECROWN = new THREE.InstancedMesh(cg, matTree, n);
    TREETRUNK = new THREE.InstancedMesh(tr, matTrunk, n);
    TREECROWN.castShadow = true; TREECROWN.receiveShadow = true;
    TREETRUNK.castShadow = false; TREETRUNK.receiveShadow = true;
    for (i = 0; i < n; i++) {
      var t = D.TREES[i];
      var gy = surfY(t.x, t.z), r = t.r || 4;   /* v313 — 지면과 같은 함수 */
      var h = r * (t.kind === 1 ? 1.55 : 1.02);
      dummy.position.set(t.x, gy + r * (t.kind === 1 ? 1.55 : 1.02), t.z);
      dummy.rotation.set(0, (i * 1.7) % 6.28, 0);
      dummy.scale.set(r * (t.kind === 1 ? 0.72 : 1), h * (t.kind === 1 ? 1.25 : 0.95), r * (t.kind === 1 ? 0.72 : 1));
      dummy.updateMatrix();
      TREECROWN.setMatrixAt(i, dummy.matrix);
      dummy.position.set(t.x, gy, t.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, Math.max(1.2, r * 0.9), 1);
      dummy.updateMatrix();
      TREETRUNK.setMatrixAt(i, dummy.matrix);
      /* v317 — 계절별 수목 색(봄 벚꽃·여름 녹음·가을 단풍·겨울 상록/낙엽) */
      var col = treeSeasonColor(i, t.kind || 0);
      tmpC.setRGB(col[0], col[1], col[2]).convertSRGBToLinear();
      if (TREECROWN.setColorAt) TREECROWN.setColorAt(i, tmpC);
    }
    TREECROWN.instanceMatrix.needsUpdate = true; TREETRUNK.instanceMatrix.needsUpdate = true;
    if (TREECROWN.instanceColor) TREECROWN.instanceColor.needsUpdate = true;
    gInst.add(TREECROWN); gInst.add(TREETRUNK);
  }

  /* ══ 신호등 ══════════════════════════════════════════════════
     v308 — 신호등 폴대·등기는 정적 배경으로 그대로 둔다. 차가 없으니 위상을 돌릴
     이유도 없어 색은 한 번만 정한다(짝수 교차로 초록 · 홀수 교차로 빨강). */
  function buildSignals() {
    var n = D.SIGS ? D.SIGS.length : 0;
    if (!n) return;
    var pg = new THREE.CylinderGeometry(0.12, 0.14, 6.3, 5);
    pg.translate(0, 3.15, 0);
    SIGPOLE = new THREE.InstancedMesh(pg, new THREE.MeshLambertMaterial({ color: 0x59606b }), n);
    SIGPOLE.castShadow = true;
    var lg = whiteColors(new THREE.BoxGeometry(0.42, 1.25, 0.24));
    SIGLAMP = new THREE.InstancedMesh(lg, new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true }), n);
    for (var i = 0; i < n; i++) {
      var o = D.SIGS[i], gy = M.hgt(o.x, o.z);
      dummy.position.set(o.x, gy, o.z);
      dummy.rotation.set(0, Math.atan2(o.ux || 0, o.uz || 1), 0);
      dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      SIGPOLE.setMatrixAt(i, dummy.matrix);
      dummy.position.set(o.x, gy + 6.4, o.z);
      dummy.updateMatrix();
      SIGLAMP.setMatrixAt(i, dummy.matrix);
      var ph = (i % 2) ? 0 : 2;   /* v308 — 교차로마다 고정(짝 초록 · 홀 빨강) */
      if (ph === 2) tmpC.setRGB(0.22, 0.85, 0.36).convertSRGBToLinear();
      else tmpC.setRGB(0.92, 0.18, 0.12).convertSRGBToLinear();
      if (SIGLAMP.setColorAt) SIGLAMP.setColorAt(i, tmpC);
    }
    SIGPOLE.instanceMatrix.needsUpdate = true; SIGLAMP.instanceMatrix.needsUpdate = true;
    gLive.add(SIGPOLE); gLive.add(SIGLAMP);
  }

  /* ══ v313 · 우리 동 지면 그림자 (해 방향으로 늘어놓은 평면) ═══════
     그림자 맵(renderer.shadowMap)은 이 장면에서 깊이를 한 장도 적지 못한다
     (실측: 1536² 텍스처가 전부 255 — 캐스터가 그려지지 않는다. v306 이후 계속).
     그래서 '또렷한 건물 그림자'는 태양 방향으로 투영한 지면 폴리곤으로 직접 그린다.
     · 지붕 네 모서리를 해 방향으로 (높이/tan고도) 만큼 밀어 내린 점 + 발치 네 모서리의
       볼록껍질 → 실제 그림자와 같은 실루엣. 반투명 한 장이라 도로·잔디 위에 자연스럽게 얹힌다.
     · 우리 26개동 49윙 + 6구역 36윙 = 85장(삼각형 510개). 해가 바뀔 때만 다시 만든다. */
  var SHADOWQ = null, SHADOWKEY = '', DBGF = null;
  /* v315 — 그림자 끝단 페이드. 한 장의 반투명 면을 900m 까지 같은 진하기로 그리면
     단지 밖 주변을 일자로 뚫고 나가는 띠처럼 보인다(사용자 제보).
     버텍스마다 '발치에서 해 방향으로 간 거리'를 aFade 로 실어 보내고, 프래그먼트에서
     알파를 곱한다 — 발치 0.34 로 또렷하고, 170m 부터 그림자 끝(900m)까지 부드럽게 0.
     (MeshBasicMaterial 은 그대로 두고 onBeforeCompile 로 두 줄만 끼워 넣는다) */
  var matShadow = new THREE.MeshBasicMaterial({
    color: 0x1b2430, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12
  });
  matShadow.onBeforeCompile = function (sh) {
    matShadow.userData.fadePatch = true;
    sh.vertexShader = 'attribute float aFade;\nvarying float vFade;\n' + sh.vertexShader
      .replace('void main() {', 'void main() {\n\tvFade = aFade;');
    sh.fragmentShader = 'varying float vFade;\n' + sh.fragmentShader
      .replace('vec4 diffuseColor = vec4( diffuse, opacity );',
               'vec4 diffuseColor = vec4( diffuse, opacity * vFade );');
  };
  matShadow.needsUpdate = true;
  function shadowFade(t, f0, f1) {          /* 0..1 — t 가 f0 이하면 1, f1 이면 0 */
    if (t <= f0) return 1;
    if (t >= f1) return 0;
    var u = (t - f0) / (f1 - f0);
    return 1 - u * u * (3 - 2 * u);
  }
  function hull2(pts) {          /* 앤드루 모노톤 체인(볼록껍질) */
    if (pts.length < 3) return pts;
    var P = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
    var lo = [], up = [], i;
    for (i = 0; i < P.length; i++) {
      while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], P[i]) <= 0) lo.pop();
      lo.push(P[i]);
    }
    for (i = P.length - 1; i >= 0; i--) {
      while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], P[i]) <= 0) up.pop();
      up.push(P[i]);
    }
    lo.pop(); up.pop();
    return lo.concat(up);
  }
  function buildGroundShadows(alt, az) {
    var key = alt.toFixed(1) + '|' + az.toFixed(1);
    if (key === SHADOWKEY && SHADOWQ) return;
    SHADOWKEY = key;
    if (SHADOWQ) { gStatic.remove(SHADOWQ); SHADOWQ.geometry.dispose(); SHADOWQ = null; }
    if (alt < 2.5) return;                       /* 해가 지면 지면 그림자 없음 */
    var dir = M.sunVec(alt, az);
    if (dir.y < 0.03) return;
    var P = [], I = [], A = [], v = 0;
    /* 해의 수평 방향 단위벡터 — 그림자는 해의 반대쪽으로 뻗는다 */
    var hl = Math.hypot(dir.x, dir.z) || 1;
    var hx = -dir.x / hl, hz = -dir.z / hl;
    function wing(b, H) {
      var rot = (b.rot || 0) * Math.PI / 180, c = Math.cos(rot), s2 = Math.sin(rot);
      var hw = b.w / 2, hd = b.d / 2;
      var cs = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]];
      var base = [], roof = [], i, x, z, k, kmax = 0;
      var gy = (b.gyLow !== undefined ? b.gyLow : b.gy);
      var top = b.gy + H;
      for (i = 0; i < 4; i++) {
        x = b.x + cs[i][0] * c - cs[i][1] * s2;
        z = b.z + cs[i][0] * s2 + cs[i][1] * c;
        base.push([x, z]);
        k = Math.max(0, top - (surfY(x, z) + 1.0)) / dir.y;   /* 그 자리 지면에서의 높이 */
        if (k > 900) k = 900;
        if (k > kmax) kmax = k;
        roof.push([x - dir.x * k, z - dir.z * k]);
      }
      var hull = hull2(base.concat(roof));
      if (hull.length < 3) return;
      var y0 = 0, cnt = 0;
      for (i = 0; i < hull.length; i++) { y0 += surfY(hull[i][0], hull[i][1]); cnt++; }
      y0 = y0 / cnt + 0.75;                       /* 발치 평균 높이 + 0.75m (지면 기복 위) */
      /* 페이드 구간 — 발치 170m 까지는 그대로, 그림자 끝까지 옅어진다 */
      var f0 = 170, f1 = Math.max(f0 + 60, Math.min(900, kmax));
      DBGF = { f0: f0, f1: f1, kmax: +kmax.toFixed(1) };
      var bx = 0, bz = 0;
      for (i = 0; i < 4; i++) { bx += base[i][0] / 4; bz += base[i][1] / 4; }
      var base_i = v;
      for (i = 0; i < hull.length; i++) {
        P.push(hull[i][0], y0, hull[i][1]);
        var tt = (hull[i][0] - bx) * hx + (hull[i][1] - bz) * hz;
        A.push(shadowFade(tt < 0 ? 0 : tt, f0, f1));
        v++;
      }
      for (i = 1; i < hull.length - 1; i++) I.push(base_i, base_i + i, base_i + i + 1);
    }
    var i, j;
    for (i = 0; i < D.B.length; i++) wing(D.B[i], D.B[i].H);
    for (i = 0; i < D.Z6M.length; i++) wing(D.Z6M[i], D.Z6M[i].H);
    if (!I.length) return;
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('aFade', new THREE.Float32BufferAttribute(A, 1));
    g.setIndex(I);
    SHADOWQ = new THREE.Mesh(g, matShadow);
    SHADOWQ.name = 'gshadow';
    SHADOWQ.renderOrder = 2;
    SHADOWQ.frustumCulled = false;
    gStatic.add(SHADOWQ);
  }

  /* ══ 그림자 갱신 ════════════════════════════════════════════
     v311 — 사용자 제보(축소·이동 중 지붕과 지형·도로에 빗살무늬 음영).
     원인은 그림자 맵 한 texel 이 1.2m 나 되는 넓은 그림자 카메라(±900)와
     얕은 bias 였다. 카메라가 단지에 가까울수록 그림자 카메라를 좁혀 texel 을
     촘촘하게 만들고, bias·normalBias 를 함께 올려 자가 음영을 없앤다.
     (값은 window.__SG5_SBIAS / __SG5_SNB 로 검증 중 바꿔 볼 수 있다) */
  var lastSunKey = '';
  var SHADOW_EXT = 900;
  function sunUpdate(alt, az, mode, room, camDist) {
    var key = alt.toFixed(2) + '|' + az.toFixed(2) + '|' + mode + '|' + (room ? room.key : '') + '|' +
      (window.__SG5_SBIAS === undefined ? '' : window.__SG5_SBIAS) + '|' +
      (window.__SG5_SNB === undefined ? '' : window.__SG5_SNB) + '|' + Math.round(SHADOW_EXT);
    var dir = M.sunVec(alt, az);
    if (mode === 'window' && room) {
      /* 창가 — 방(10m)에 맞춘 좁은 그림자 카메라로 창틀 그림자·햇빛 웅덩이를 만든다 */
      var cx = room.x, cy = room.y + 1.2, cz = room.z;
      sun.target.position.set(cx, cy, cz);
      sun.position.set(cx + dir.x * 40, cy + Math.max(2, dir.y * 40), cz + dir.z * 40);
      sun.shadow.camera.left = -9; sun.shadow.camera.right = 9;
      sun.shadow.camera.top = 9; sun.shadow.camera.bottom = -9;
      sun.shadow.camera.near = 0.5; sun.shadow.camera.far = 120;
      sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.06;
      sun.shadow.mapSize.set(1024, 1024);
    } else {
      sun.target.position.set(350, 40, 250);
      /* v311 — 보이는 범위에 맞춰 조인다(가까이 볼수록 촘촘한 그림자).
         광원은 그 범위를 담을 만큼만 떨어뜨리고, 깊이 범위(near~far)를 좁게 잡는다.
         깊이 범위가 좁을수록 depth 정밀도가 올라가 지형·도로·옥상의 빗살무늬가 준다. */
      var cd = (camDist && isFinite(camDist)) ? camDist : 1200;
      var ext = Math.max(520, Math.min(980, cd * 0.78));
      SHADOW_EXT = ext;
      var L = ext * 1.62 + 380;
      sun.position.set(350 + dir.x * L, 40 + dir.y * L, 250 + dir.z * L);
      sun.shadow.camera.left = -ext; sun.shadow.camera.right = ext;
      sun.shadow.camera.top = ext; sun.shadow.camera.bottom = -ext;
      sun.shadow.camera.near = Math.max(120, L - ext * 1.62);
      sun.shadow.camera.far = L + ext * 1.62 + 320;
      /* v313 — texel 에 살짝만 비례하는 bias. v311 은 texel 1.1m × 2.0 + 0.5 = 2.8m 라
         지붕·차양·발치 같은 얇은 곳의 그림자가 통째로 사라졌다. 자가 음영은 아래
         shadowSide(앞면 컬링)가 막으므로 bias 는 '그림자가 떨어지는 거리'만 맞추면 된다. */
      var tx = (ext * 2) / Math.max(512, sun.shadow.mapSize.x);
      var ub = (window.__SG5_SBIAS !== undefined) ? +window.__SG5_SBIAS : -(0.00018 + 0.00035 * tx);
      var unb = (window.__SG5_SNB !== undefined) ? +window.__SG5_SNB : (0.16 + 0.13 * tx);
      sun.shadow.bias = ub; sun.shadow.normalBias = unb;
      sun.shadow.mapSize.set(1536, 1536);
    }
    sun.shadow.camera.updateProjectionMatrix();
    sun.target.updateMatrixWorld();

    var day = sstep(-3.0, 4.5, alt), high = sstep(6, 30, alt), dawn = sstep(-12.5, -3.5, alt);
    var warm = sstep(-2.5, 1.5, alt) * (1 - sstep(5, 16, alt));
    var dirI = sstep(-1.4, 3.5, alt);
    /* v313 — 그림자와 햇빛의 대비를 조금 벌린다(직사광 ↑, 하늘광 ↓).
       v311 은 그림자가 지면에서 거의 읽히지 않았다. */
    sun.intensity = 0.10 + 0.78 * dirI;
    sun.color.setRGB(1, 1 - 0.10 * warm, 1 - 0.30 * warm);
    hemi.intensity = 0.16 + 0.26 * day + 0.09 * high;
    amb.intensity = (THEME === 'dark' ? 0.045 : 0.05) + 0.045 * (1 - day);
    hemi.color.setHex(THEME === 'dark' ? 0x223046 : 0xdfeaf7);
    hemi.groundColor.setHex(THEME === 'dark' ? 0x0d1116 : 0x8d9484);
    skyMat.uniforms.sunDir.value.set(dir.x, dir.y, dir.z);
    skyMat.uniforms.sunAmt.value = Math.max(0, Math.min(1.2, 0.35 + 0.9 * dawn + 0.25 * (1 - high)));
    sunDisc.position.set(350 + dir.x * 3000, 40 + dir.y * 3000, 250 + dir.z * 3000);
    sunDisc.lookAt(camera.position);
    sunDisc.visible = alt > -4;
    sunDisc.material.opacity = 0.25 + 0.75 * Math.min(1, Math.max(0, (alt + 4) / 10));

    if (key !== lastSunKey) {
      lastSunKey = key;
      renderer.shadowMap.needsUpdate = true;
      buildGroundShadows(alt, az);          /* v313 — 지면 그림자(평면) 다시 만들기 */
    }
  }
  function sstep(a, b, x) { if (b <= a) return x >= b ? 1 : 0; var t = (x - a) / (b - a); t = t < 0 ? 0 : (t > 1 ? 1 : t); return t * t * (3 - 2 * t); }

  /* ══ v315 · 창가 방의 햇살 웅덩이(+창틀 그림자) ═════════════════
     사용자 제보: 204동 2002호에서 배지·수치와 미니 평면도·마루가 서로 다른 말을 한다.
     실측해 보면 이 장면의 그림자 맵은 깊이를 적지 못해(캐스터가 안 그려짐) 햇빛이
     창으로 들어와도 마루에 아무 표시가 없다 — 그래서 '햇빛'인데도 마루가 그늘과 똑같았다.
     지면 그림자와 같은 방식으로, 창 개구부를 해 방향으로 바닥에 투영한 웅덩이를
     직접 깐다. 창짝(멀리언) 사이를 따로 그려 그 틈이 창틀 그림자로 남는다. */
  var SUNPOOL = null, POOLKEY = '';
  /* v317 — 마루 햇살은 단색 판이 아니라 빛의 세기가 버텍스마다 다른 판이다.
     · 창에서 멀어질수록 서서히 옅어진다(자연스러운 그라데이션)
     · 창틀(멀리언) 자리는 소프트한 그림자 띠로 남는다
     · 마루 결 방향의 미세한 명암이 비쳐 판처럼 보이지 않는다 */
  var matPool = new THREE.ShaderMaterial({
    uniforms: {
      uCol: { value: new THREE.Color(0xffe7bb) },
      uAmt: { value: 0.62 }
    },
    vertexShader:
      'attribute float aA; attribute float aG;\n' +
      'varying float vA; varying float vG;\n' +
      'void main(){ vA = aA; vG = aG; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader:
      'uniform vec3 uCol; uniform float uAmt; varying float vA; varying float vG;\n' +
      'void main(){ float g = 0.90 + 0.10 * vG; float k = vA * uAmt * g;\n' +
      '  gl_FragColor = vec4(uCol * k, k); }',
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -16
  });
  function clipPolyRect(poly, u0, u1, d0, d1) {
    function clip(pts, inside, inter) {
      var out = [], i;
      for (i = 0; i < pts.length; i++) {
        var a = pts[i], b = pts[(i + 1) % pts.length];
        var ai = inside(a), bi = inside(b);
        if (ai) out.push(a);
        if (ai !== bi) out.push(inter(a, b));
      }
      return out;
    }
    var p = poly;
    p = clip(p, function (q) { return q[0] >= u0; }, function (a, b) { var t = (u0 - a[0]) / (b[0] - a[0]); return [u0, a[1] + (b[1] - a[1]) * t]; });
    p = clip(p, function (q) { return q[0] <= u1; }, function (a, b) { var t = (u1 - a[0]) / (b[0] - a[0]); return [u1, a[1] + (b[1] - a[1]) * t]; });
    p = clip(p, function (q) { return q[1] >= d0; }, function (a, b) { var t = (d0 - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t, d0]; });
    p = clip(p, function (q) { return q[1] <= d1; }, function (a, b) { var t = (d1 - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t, d1]; });
    return p;
  }
  function updateSunPool(room, alt, az, sunlit) {
    var key = room.key + '|' + alt.toFixed(1) + '|' + az.toFixed(1) + '|' + (sunlit ? 1 : 0) + '|' + P.dk;
    if (key === POOLKEY) return;
    POOLKEY = key;
    if (SUNPOOL) { gRoom.remove(SUNPOOL); SUNPOOL.geometry.dispose(); SUNPOOL = null; }
    if (!sunlit || alt <= 1.2) return;
    matPool.uniforms.uAmt.value = P.dk ? 0.52 : 0.66;
    matPool.uniforms.uCol.value.setHex(P.dk ? 0xffd79a : 0xffe7bb).convertSRGBToLinear();
    var b = room.b, F = room.F, bay = room.bay;
    var D0 = F.D0, DEP = D0 - 5.2, SILL = 0.28, HEAD = 2.30;
    var sv = M.sunVec(alt, az);
    if (sv.y <= 0.04) return;
    if (sv.x * F.nx + sv.z * F.nz <= 0.07) return;
    var nm = Math.max(1, bay.mul | 0), A0 = bay.wa0, A1 = bay.wa1;
    var gap = Math.min(0.075, (A1 - A0) / nm * 0.22);
    /* 창틀(멀리언) 중심선들 — 이 선에서 가까울수록 빛이 약하다(소프트 그림자) */
    var mull = [];
    for (var mi = 0; mi <= nm; mi++) mull.push(A0 + (A1 - A0) * mi / nm);
    function fadeAt(u, dep) {
      var depth = Math.max(0, D0 - dep);
      var depthF = 0.24 + 0.76 * Math.exp(-depth / 1.45);         /* 창에서 멀수록 옅게 */
      var dm = 1e9;
      for (var q = 0; q < mull.length; q++) dm = Math.min(dm, Math.abs(u - mull[q]));
      var mullF = 0.26 + 0.74 * sstep(0.0, 0.24, dm);              /* 창틀 그림자 띠(부드럽게) */
      /* 웅덩이 테두리 페더 — 방 네 벽과 만나는 자리가 칼처럼 자르이지 않게 */
      var dEdge = Math.min(u - (bay.u0 + 0.05), (bay.u1 - 0.05) - u,
                           dep - (DEP + 0.08), (D0 - 0.04) - dep);
      var edgeF = sstep(0.0, 0.30, dEdge);
      return Math.max(0, Math.min(1, depthF * mullF * edgeF));
    }
    var pos = [], aa = [], gg = [], k;
    for (k = 0; k < nm; k++) {
      var ua = A0 + (A1 - A0) * k / nm + (k === 0 ? 0 : gap);
      var ub = A0 + (A1 - A0) * (k + 1) / nm - (k === nm - 1 ? 0 : gap);
      if (ub - ua < 0.05) continue;
      var poly = [], cs = [[ua, SILL], [ub, SILL], [ub, HEAD], [ua, HEAD]], i;
      for (i = 0; i < 4; i++) {
        var u = cs[i][0], v = cs[i][1], tt = v / sv.y;
        var px = b.x + F.tx * u + F.nx * D0 - sv.x * tt;
        var pz = b.z + F.tz * u + F.nz * D0 - sv.z * tt;
        poly.push([(px - b.x) * F.tx + (pz - b.z) * F.tz, (px - b.x) * F.nx + (pz - b.z) * F.nz]);
      }
      poly = clipPolyRect(poly, bay.u0 + 0.05, bay.u1 - 0.05, DEP + 0.08, D0 - 0.04);
      if (poly.length < 3) continue;
      for (i = 1; i < poly.length - 1; i++) {
        var tri = [poly[0], poly[i], poly[i + 1]], j;
        for (j = 0; j < 3; j++) {
          var q2 = tri[j];
          pos.push(b.x + F.tx * q2[0] + F.nx * q2[1], F.baseY + 0.012, b.z + F.tz * q2[0] + F.nz * q2[1]);
          aa.push(fadeAt(q2[0], q2[1]));
          gg.push(Math.sin(q2[0] * 7.2) * 0.5 + 0.5);
        }
      }
    }
    if (!pos.length) return;
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aA', new THREE.Float32BufferAttribute(aa, 1));
    g.setAttribute('aG', new THREE.Float32BufferAttribute(gg, 1));
    SUNPOOL = new THREE.Mesh(g, matPool);
    SUNPOOL.name = 'sunpool';
    SUNPOOL.renderOrder = 3;
    SUNPOOL.frustumCulled = false;
    gRoom.add(SUNPOOL);
  }

  /* ══ 창가 방 ════════════════════════════════════════════════ */
  var ROOMKEY = '';
  function buildRoom(room) {
    wipe(gRoom);
    SUNPOOL = null; POOLKEY = '';
    var gb = new GB();
    var b = room.b, F = room.F, bay = room.bay;
    var y0 = F.baseY, D0 = F.D0, DEP = D0 - 5.2;
    function P3(u, v, dep) {
      return [b.x + F.tx * u + F.nx * dep, y0 + v, b.z + F.tz * u + F.nz * dep];
    }
    var U0 = bay.u0, U1 = bay.u1, A0 = bay.wa0, A1 = bay.wa1;
    var SILL = 0.28, HEAD = 2.30, H = 2.62;
    var cFloor = P.dk ? [0.10, 0.11, 0.13] : [0.50, 0.39, 0.28];
    var cWall = P.dk ? [0.145, 0.16, 0.185] : [0.74, 0.72, 0.68];
    var cWallL = P.dk ? [0.115, 0.13, 0.155] : [0.67, 0.655, 0.62];
    var cCeil = P.dk ? [0.10, 0.11, 0.13] : [0.60, 0.595, 0.575];
    /* 바닥 */
    gb.quad(P3(U0, 0, D0), P3(U1, 0, D0), P3(U1, 0, DEP), P3(U0, 0, DEP), cFloor);
    /* 천장 */
    gb.quad(P3(U0, H, D0), P3(U1, H, D0), P3(U1, H, DEP), P3(U0, H, DEP), cCeil);
    /* 안쪽 벽 */
    gb.quad(P3(U0, 0, DEP), P3(U1, 0, DEP), P3(U1, H, DEP), P3(U0, H, DEP), cWallL);
    /* 옆벽 */
    gb.quad(P3(U0, 0, DEP), P3(U0, H, DEP), P3(U0, H, D0), P3(U0, 0, D0), cWall);
    gb.quad(P3(U1, 0, DEP), P3(U1, H, DEP), P3(U1, H, D0), P3(U1, 0, D0), cWallL);
    /* 창호 벽 — 개구부 둘레 네 조각 */
    gb.quad(P3(U0, 0, D0), P3(A0, 0, D0), P3(A0, H, D0), P3(U0, H, D0), cWall);
    gb.quad(P3(A1, 0, D0), P3(U1, 0, D0), P3(U1, H, D0), P3(A1, H, D0), cWallL);
    gb.quad(P3(A0, 0, D0), P3(A1, 0, D0), P3(A1, SILL, D0), P3(A0, SILL, D0), cWallL);
    gb.quad(P3(A0, HEAD, D0), P3(A1, HEAD, D0), P3(A1, H, D0), P3(A0, H, D0), cWallL);
    /* 창틀 격자(멀리언) */
    var frameC = P.dk ? [0.32, 0.34, 0.37] : [0.95, 0.945, 0.93];
    var th = 0.05;
    gb.quad(P3(A0, SILL, D0), P3(A1, SILL, D0), P3(A1, SILL + 0.09, D0), P3(A0, SILL + 0.09, D0), frameC);
    gb.quad(P3(A0, HEAD - 0.09, D0), P3(A1, HEAD - 0.09, D0), P3(A1, HEAD, D0), P3(A0, HEAD, D0), frameC);
    var nm = Math.max(1, bay.mul | 0), k;
    for (k = 0; k <= nm; k++) {
      var uu = A0 + (A1 - A0) * (k / nm);
      var uw = (k === 0 || k === nm) ? th * 2.4 : th;
      gb.quad(P3(uu - uw, SILL, D0), P3(uu + uw, SILL, D0), P3(uu + uw, HEAD, D0), P3(uu - uw, HEAD, D0), frameC);
    }
    /* 창대 */
    gb.quad(P3(A0 - 0.12, SILL, D0 + 0.22), P3(A1 + 0.12, SILL, D0 + 0.22), P3(A1 + 0.12, SILL, D0), P3(A0 - 0.12, SILL, D0), frameC);
    var m = gb.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    if (m) { m.castShadow = true; m.receiveShadow = true; gRoom.add(m); }
    /* 마루 널 — 얇은 띠 */
    var gb2 = new GB(), np = Math.max(10, Math.round((U1 - U0) / 0.22));
    for (k = 0; k < np; k++) {
      var pu0 = U0 + (U1 - U0) * k / np, pu1 = U0 + (U1 - U0) * (k + 1) / np;
      var tone = P.dk ? 0.10 + (k % 4) * 0.006 : 0.52 + (k % 5) * 0.020;
      gb2.quad(P3(pu0, 0.004, D0), P3(pu1, 0.004, D0), P3(pu1, 0.004, DEP), P3(pu0, 0.004, DEP),
               [cFloor[0] * (1 + tone - cFloor[0]), cFloor[1] * (1 + tone - cFloor[0]), cFloor[2] * (1 + tone - cFloor[0])]);
    }
    var m2 = gb2.mesh(new THREE.MeshLambertMaterial({ vertexColors: true }), false);
    if (m2) { m2.receiveShadow = true; m2.castShadow = false; gRoom.add(m2); }

    /* v317 — 창밖 베란다: 세라믹 타일 바닥 + 가는 난간. 창가에 깊이가 생긴다. */
    var OUT0 = D0 + 0.04, OUT1 = D0 + 1.45;
    var T0 = A0 - 0.24, T1 = A1 + 0.24;
    var yT = SILL + 0.02;                       /* 베란다 바닥은 창턱 높이 */
    var gb3 = new GB();
    var tx = Math.max(2, Math.round((T1 - T0) / 0.64)), tz = Math.max(1, Math.round((OUT1 - OUT0) / 0.64));
    gb3.quad(P3(T0, yT, OUT0), P3(T1, yT, OUT0), P3(T1, yT, OUT1), P3(T0, yT, OUT1), [1, 1, 1], [0, 0, tx, tz]);
    var mt = gb3.mesh(matTile, false);
    if (mt) { mt.receiveShadow = true; mt.castShadow = false; gRoom.add(mt); }
    /* 난간 — 유리(연한 반투명) + 위쪽 가는 금속 손잡이 */
    var gb4 = new GB();
    var railC = P.dk ? [0.34, 0.36, 0.39] : [0.82, 0.83, 0.85];
    var railY = yT + 1.02;
    gb4.quad(P3(T0, railY, OUT1 - 0.03), P3(T1, railY, OUT1 - 0.03), P3(T1, railY + 0.05, OUT1 - 0.03), P3(T0, railY + 0.05, OUT1 - 0.03), railC);
    var mr = gb4.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), false);
    if (mr) { mr.castShadow = false; mr.receiveShadow = true; gRoom.add(mr); }
    var gbG = new GB();
    gbG.quad(P3(T0, yT + 0.04, OUT1 - 0.03), P3(T1, yT + 0.04, OUT1 - 0.03), P3(T1, railY, OUT1 - 0.03), P3(T0, railY, OUT1 - 0.03), [1, 1, 1]);
    var mg = gbG.mesh(new THREE.MeshLambertMaterial({
      color: P.dk ? 0x8fa6bb : 0xdfeaf4, transparent: true, opacity: P.dk ? 0.16 : 0.22, side: THREE.DoubleSide
    }), false);
    if (mg) { mg.castShadow = false; mg.receiveShadow = false; gRoom.add(mg); }

    /* v317 — 실내 몰딩: 걸레받이 · 천장 코브(벽과 마루의 경계를 살린다) */
    var moldC = P.dk ? [0.21, 0.22, 0.24] : [0.93, 0.925, 0.915];
    var gb5 = new GB();
    gb5.quad(P3(U0, 0, DEP), P3(U1, 0, DEP), P3(U1, 0.105, DEP), P3(U0, 0.105, DEP), moldC);
    gb5.quad(P3(U0, 0.0, D0), P3(U0, 0.105, D0), P3(U0, 0.105, DEP), P3(U0, 0.0, DEP), moldC);
    gb5.quad(P3(U1, 0.0, D0), P3(U1, 0.105, D0), P3(U1, 0.105, DEP), P3(U1, 0.0, DEP), moldC);
    gb5.quad(P3(U0, H - 0.07, DEP), P3(U1, H - 0.07, DEP), P3(U1, H, DEP), P3(U0, H, DEP), moldC);
    var mm = gb5.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), false);
    if (mm) { mm.castShadow = false; mm.receiveShadow = true; gRoom.add(mm); }
    ROOMKEY = room.key;
  }

  /* ══ v308 — 차량 갱신 함수 없음 ═══════════════════════════════
     updateCars(도로 위 142대)·updateSignals(신호 위상)을 걷었다.
     장면에 움직이는 것이 없으므로 정지 상태에서 render 자체를 부르지 않는다. */

  /* ══ 크기 ════════════════════════════════════════════════════ */
  var CSSW = 0, CSSH = 0, PIXR = 1;
  function resize(w, h, dpr) {
    var nd = dpr || 1;
    var pw = Math.max(8, Math.round(w * nd)), ph = Math.max(8, Math.round(h * nd));
    /* v307 — 버퍼가 실제로 새로 잡혔을 때만 '아직 안 그렸다'로 본다.
       (같은 크기로 다시 부르는 ResizeObserver 때문에 resizedAt 만 앞으로 가면
        멀쩡한 화면을 '빈 화면'으로 오판해 불필요한 재그리기를 만든다) */
    var changed = (pw !== canvas.width || ph !== canvas.height || nd !== PIXR);
    CSSW = w; CSSH = h; PIXR = nd;
    renderer.setPixelRatio(PIXR);
    renderer.setSize(w, h, false);
    if (canvas.width !== pw) canvas.width = pw;
    if (canvas.height !== ph) canvas.height = ph;
    if (changed) resizedAt = performance.now();
    camera.aspect = w / Math.max(1, h);
  }

  /* ══ 스태틱 빌드 ════════════════════════════════════════════ */
  function buildStatic() {
    wipe(gStatic);
    P = pal();
    GPATCH = new GB();
    GPITCHM = new GB();
    buildGroundBase();
    buildHills();
    buildTerrain();
    buildSkirt();
    buildContours();
    buildDistrict();
    buildRoads();
    buildWalkways();
    buildGroundFeatures();
    buildAmenities();
    /* v311 — 모아 둔 대지·학교·블록 패치를 한 번에 그린다 */
    var pmAll = GPATCH.mesh(matFlat2, false);
    if (pmAll) { pmAll.name = 'patches'; pmAll.castShadow = false; pmAll.receiveShadow = true; gStatic.add(pmAll); }
    GPATCH = null;
    /* v320.2 — 운동장 페인트 선(하프라인·센터서클). matLine 의 polygonOffset 으로 판 위에 얹는다 */
    var pmLine = GPITCHM.mesh(matLine, false);
    if (pmLine) { pmLine.name = 'pitchmarks'; pmLine.castShadow = false; pmLine.receiveShadow = false; gStatic.add(pmLine); }
    GPITCHM = null;
    skyMat.uniforms.cTop.value.setHex(P.sky.top).convertSRGBToLinear();
    skyMat.uniforms.cMid.value.setHex(P.sky.mid).convertSRGBToLinear();
    skyMat.uniforms.cHor.value.setHex(P.sky.hor).convertSRGBToLinear();
    skyMat.uniforms.sunCol.value.setHex(0xffd9a0).convertSRGBToLinear();
    scene.fog.color.setHex(P.sky.hor);
    renderer.setClearColor(P.sky.hor, 1);
    hemi.groundColor.setHex(THEME === 'dark' ? 0x0d1116 : 0x8d9484);
    lastSunKey = '';
  }
  function rebuildAll() {
    SHADOWKEY = ''; SHADOWQ = null;      /* v313 — 테마·계절이 바뀌면 지면 그림자도 다시 */
    buildStatic();
    buildOurBuildings();
    buildNeighbors();
    buildTrees();
    buildSignals();
    updateBlkFilter();
  }
  var blkSel = -1;
  function updateBlkFilter() {
    for (var i = 0; i < DONGMESH.length; i++) {
      var dg = D.D[i];
      DONGMESH[i].visible = (blkSel < 0 || dg.blk === blkSel);
    }
    if (ROOFMESH) ROOFMESH.visible = true;
  }

  /* ══ 렌더 ════════════════════════════════════════════════════ */
  var lastMs = 0, lastCalls = 0, lastTris = 0, frameN = 0;
  var resizedAt = 0, renderedAt = -1;
  var ctxLost = false, ctxLostN = 0, ctxRestored = 0;
  var DBG = { stat: 1, inst: 1, build: 1, live: 1, sky: 1 };
  function applyCamera(o) {
    camera.position.set(o.cam.x, o.cam.y, o.cam.z);
    camera.up.set(o.upv.x, o.upv.y, o.upv.z);
    V3.set(o.cam.x + o.fwd.x, o.cam.y + o.fwd.y, o.cam.z + o.fwd.z);
    camera.lookAt(V3);
    camera.fov = 2 * Math.atan((o.VH * 0.5) / Math.max(40, o.focal)) * 180 / Math.PI;
    camera.near = o.mode === 'window' ? 0.06 : 1.5;   /* v320.2 — 단지 뷰 근평면 0.6→1.5(깊이 정밀도 2.5배, 최소 카메라 거리 70m 라 안전) */
    camera.far = 7200;
    camera.updateProjectionMatrix();
    /* v273 의 VCY(하단 독 보정)를 그대로 재현 — 투영 중심을 위로 올린다 */
    var e = camera.projectionMatrix.elements;
    e[9] = -2 * (o.cy || 0) / Math.max(1, o.VH);
    skyDome.position.copy(camera.position);
  }
  function render(o) {
    var t0 = performance.now();
    if (ctxLost) return false;              /* v307 — 잃은 컨텍스트로 render 하면 예외가 쌓인다 */
    if (o.season !== SEASON || o.theme !== THEME) {
      SEASON = o.season; THEME = o.theme;
      rebuildAll();
      ROOMKEY = '';
    }
    if (o.blk !== blkSel) { blkSel = o.blk; updateBlkFilter(); }
    applyCamera(o);
    var camDist = Math.sqrt(Math.pow(o.cam.x - 350, 2) + Math.pow(o.cam.y - 40, 2) + Math.pow(o.cam.z - 250, 2));
    sunUpdate(o.sun.alt, o.sun.az, o.mode, o.room, camDist);
    if (o.mode === 'window') {
      gBuild.visible = true;
      if (DONGMESH[o.selDong]) DONGMESH[o.selDong].visible = false;
      if (o.room && o.room.key !== ROOMKEY) buildRoom(o.room);
      if (o.room) { try { updateSunPool(o.room, o.sun.alt, o.sun.az, o.room.sunlit !== false); } catch (e) {} }
      gRoom.visible = true;
      gLive.visible = false;
      sunDisc.visible = o.sun.alt > -4;
      if (o.sun.alt > -4) sunDisc.lookAt(camera.position);
    } else {
      gBuild.visible = true;
      if (DONGMESH[o.selDong]) DONGMESH[o.selDong].visible = blkSel < 0 || D.D[o.selDong].blk === blkSel;
      updateBlkFilter();
      gRoom.visible = false;
      gLive.visible = true;
    }
    gStatic.visible = !!DBG.stat; gInst.visible = !!DBG.inst;
    gBuild.visible = !!DBG.build; gLive.visible = !!DBG.live; skyDome.visible = !!DBG.sky;
    renderer.render(scene, camera);
    lastMs = performance.now() - t0;
    var inf = renderer.info.render;
    lastCalls = inf.calls; lastTris = inf.triangles;
    renderedAt = performance.now();
    frameN++;
  }
  function info() {
    var gl = renderer.getContext();
    var dbg = gl.getExtension('WEBGL_debug_renderer_info');
    return {
      calls: lastCalls, triangles: lastTris, ms: +lastMs.toFixed(2), frames: frameN,
      renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'webgl',
      map: sun.shadow.mapSize.x, dpr: PIXR
    };
  }
  /* v307 — 검증용 상세: 그룹별 삼각형·버퍼 해상도·GPU 메모리 추정·그림자 설정 */
  function triOf(o) {
    if (!o || !o.geometry) return 0;
    var g = o.geometry, n = g.index ? g.index.count / 3 : (g.attributes.position ? g.attributes.position.count / 3 : 0);
    if (o.isInstancedMesh) n *= o.count;
    return Math.round(n);
  }
  function groupStats(g) {
    var t = 0, c = 0;
    for (var i = 0; i < g.children.length; i++) { t += triOf(g.children[i]); c++; }
    return { tris: t, objs: c };
  }
  function stats() {
    var w = canvas.width, h = canvas.height;
    var aa = !!renderer.getContextAttributes().antialias;
    var colorB = w * h * 4 * (aa ? 4 : 1);          /* 색 버퍼(MSAA 면 ×4) */
    var depthB = w * h * 4 * (aa ? 4 : 1);          /* 깊이·스텐실 */
    var shB = sun.shadow.mapSize.x * sun.shadow.mapSize.y * 4;
    var css = { w: Math.round(CSSW), h: Math.round(CSSH) };
    return {
      triangles: lastTris, calls: lastCalls, ms: +lastMs.toFixed(2),
      buffer: { px: [w, h], css: css, dpr: PIXR },
      vram: { colorMB: +(colorB / 1048576).toFixed(1), depthMB: +(depthB / 1048576).toFixed(1),
              shadowMB: +(shB / 1048576).toFixed(1), totalMB: +((colorB + depthB + shB) / 1048576).toFixed(1) },
      aa: aa, shadow: { size: sun.shadow.mapSize.x, type: renderer.shadowMap.type === THREE.PCFSoftShadowMap ? 'PCFSoft' : (renderer.shadowMap.type === THREE.PCFShadowMap ? 'PCF' : 'basic'),
        bias: sun.shadow.bias, nBias: sun.shadow.normalBias, ext: SHADOW_EXT, map: !!sun.shadow.map,
        auto: renderer.shadowMap.autoUpdate, en: renderer.shadowMap.enabled },
      groups: { stat: groupStats(gStatic), inst: groupStats(gInst), build: groupStats(gBuild), live: groupStats(gLive), room: groupStats(gRoom) },
      counts: { nb: D.NB.length, nbRoof: NBROOF ? NBROOF.count : 0, trees: D.TREES.length, wings: D.D.length }
    };
  }

  /* ══ 시작 ════════════════════════════════════════════════════ */
  try {
    rebuildAll();
  } catch (e) {
    return { ok: false, reason: 'build-fail:' + (e && e.message) };
  }
  /* WebGL 컨텍스트 복구 */
  canvas.addEventListener('webglcontextlost', function (ev) {
    ev.preventDefault();
    /* 다음 프레임에 다시 그리면 three 가 자원을 새로 올린다 */
    ctxLost = true; ctxLostN++;
    try {
      console.warn('sg5-sun3d: webglcontextlost', (ev && ev.statusMessage) || '',
                   'tri=' + lastTris, 'buf=' + canvas.width + 'x' + canvas.height);
    } catch (e) {}
    lastSunKey = '';
  }, false);
  canvas.addEventListener('webglcontextrestored', function () {
    ctxLost = false; ctxRestored++;
    lastSunKey = '';
  }, false);

  return {
    ok: true,
    render: render,
    resize: resize,
    info: info,
    stats: stats,
    /* v307 — 컨텍스트를 잃었는가. 잃은 채 90프레임을 넘기면 앱이 Canvas 2D 로 내려선다. */
    state: function () { return { lost: ctxLost, lostN: ctxLostN, restored: ctxRestored, t: frameN }; },
    vis: function (name, on) {
      var n = 0;
      gStatic.children.forEach(function (m) { if (m.name === name) { m.visible = !!on; n++; } });
      gBuild.children.forEach(function (m) { if (m.name === name) { m.visible = !!on; n++; } });
      gInst.children.forEach(function (m) { if (m.name === name) { m.visible = !!on; n++; } });
      return n;
    },
    meshes: function () {
      var out = [];
      gStatic.children.forEach(function (m) {
        if (!m.geometry) return;
        m.geometry.computeBoundingBox();
        var bb = m.geometry.boundingBox;
        out.push({ name: m.name || '?', vis: m.visible, verts: m.geometry.attributes.position.count,
          col: m.material && m.material.color ? m.material.color.getHexString() : null,
          bb: bb ? [Math.round(bb.min.x), Math.round(bb.min.y), Math.round(bb.min.z), Math.round(bb.max.x), Math.round(bb.max.y), Math.round(bb.max.z)] : null });
      });
      return out;
    },
    debug: function () {
      return {
        cam: camera.position.toArray(), fov: camera.fov, aspect: camera.aspect,
        proj: camera.projectionMatrix.elements.slice(0, 12),
        sky: { top: skyMat.uniforms.cTop.value.getHexString(), mid: skyMat.uniforms.cMid.value.getHexString(), hor: skyMat.uniforms.cHor.value.getHexString() },
        sun: sun.position.toArray(), sunI: sun.intensity, hemiI: hemi.intensity, ambI: amb.intensity,
        groups: { stat: gStatic.children.length, build: gBuild.children.length, inst: gInst.children.length, live: gLive.children.length },
        fog: scene.fog.color.getHexString(),
        podium: null
      };
    },
    /* 버퍼가 새로 잡힌 뒤 아직 한 번도 그리지 않았으면 '빈 화면'이다 —
       v301 이후 마운트가 이 값으로 다시 그리기를 건다(흰 화면 자가 복구). */
    blank: function () { return !(renderedAt >= resizedAt && lastCalls > 0); },
    /* 2D 화면(4베이 단면)을 대신 그린 프레임 — 빈 화면 판정에서 제외한다 */
    skip: function () { renderedAt = performance.now(); return true; },
    /* v313 검증용 — 지면 함수·격자 경계·스커트 프로파일 */
    ground: function (x, z) { return { surf: surfY(x, z), n: M.groundAt(x, z), box: bbox(), inBox: inBox(x, z) }; },
    layer: function (name, on) {
      if (name in DBG) { DBG[name] = on ? 1 : 0; lastSunKey = ''; }
      if (name === 'shadow') { renderer.shadowMap.enabled = !!on; lastSunKey = ''; }
      if (name === 'shauto') { renderer.shadowMap.autoUpdate = !!on; lastSunKey = ''; }
      if (name === 'shstat') { return { ext: SHADOW_EXT, bias: sun.shadow.bias, nBias: sun.shadow.normalBias,
        near: sun.shadow.camera.near, far: sun.shadow.camera.far, size: sun.shadow.mapSize.x }; }
      if (name === 'shinfo') { return { auto: renderer.shadowMap.autoUpdate, need: renderer.shadowMap.needsUpdate, map: !!(sun.shadow && sun.shadow.map), size: sun.shadow.mapSize.x, cam: [sun.shadow.camera.left, sun.shadow.camera.right, sun.shadow.camera.near, sun.shadow.camera.far] }; }
      if (name === 'map') { matWall.map = on ? FACADE : null; matWall.needsUpdate = true; }
      /* v313 검증용 — 컬링 해제(프러스텀 의심 규명) */
      if (name === 'shnofrust') {
        var n0 = 0;
        [gBuild, gInst, gStatic].forEach(function (g) {
          g.children.forEach(function (m) { m.frustumCulled = false; n0++; });
        });
        lastSunKey = ''; return { off: n0 };
      }
      /* v313 검증용 — 그림자 맵에 실제로 깊이가 찼는지 픽셀을 읽는다 */
      if (name === 'shread') {
        var sm = sun.shadow.map;
        if (!sm) return { none: true };
        var w = Math.min(96, sm.width), h = Math.min(96, sm.height);
        var buf = new Uint8Array(4 * w * h);
        try { renderer.readRenderTargetPixels(sm, 0, 0, w, h, buf); } catch (e) { return { err: '' + e }; }
        var mn = 255, mx = 0, nz = 0;
        for (var i = 0; i < buf.length; i += 4) {
          var v = buf[i];
          if (v < mn) mn = v; if (v > mx) mx = v; if (v !== 255) nz++;
        }
        return { w: sm.width, h: sm.height, min: mn, max: mx, nonWhite: nz, total: w * h, cast: sun.castShadow };
      }
      /* v315 검증용 — 지면 그림자 페이드(aFade) 분포와 셰이더 패치 적용 여부 */
      if (name === 'gshadefade') {
        if (!SHADOWQ) return { none: true };
        var at = SHADOWQ.geometry.attributes.aFade;
        if (!at) return { attr: false };
        var a = at.array, mn2 = 9, mx2 = -9, s2 = 0;
        for (var k = 0; k < a.length; k++) { if (a[k] < mn2) mn2 = a[k]; if (a[k] > mx2) mx2 = a[k]; s2 += a[k]; }
        return { attr: true, n: a.length, min: +mn2.toFixed(3), max: +mx2.toFixed(3),
          avg: +(s2 / a.length).toFixed(3), patched: !!(matShadow.userData && matShadow.userData.fadePatch),
          opacity: matShadow.opacity, dbg: DBGF, key: SHADOWKEY };
      }
      /* v313 검증용 — 그림자 패스 앞면 컬링 on/off */
      if (name === 'shside') {
        var sd = on ? THREE.BackSide : THREE.FrontSide;
        matWall.shadowSide = sd; matTree.shadowSide = sd; lastSunKey = '';
        if (ROOFMESH) ROOFMESH.material.shadowSide = sd;
        return { side: on ? 'back' : 'front' };
      }
      return true;
    },
    setSeason: function (s) { SEASON = s; rebuildAll(); ROOMKEY = ''; },
    setTheme: function (t) { THEME = t; rebuildAll(); ROOMKEY = ''; },
    rebuildRoom: function () { ROOMKEY = ''; },
    /* v307 — 2D 로 내려설 때 GPU 메모리를 즉시 돌려준다(잃은 컨텍스트의 자원이 남지 않게) */
    dispose: function () {
      try { renderer.shadowMap.enabled = false; } catch (e) {}
      try { renderer.forceContextLoss(); } catch (e) {}
      try { renderer.dispose(); } catch (e) {}
      try { canvas.width = canvas.height = 8; } catch (e) {}
    }
  };
};

/* ── 샘플 본문 ───────────────────────────────────────────────── */

(function(){
"use strict";

/* 단독 샘플에서는 문서, 앱 카드에서는 빌드가 넘겨준 ShadowRoot(R) 를 쓴다 */
/* R = ShadowRoot (run 인자) */
/* R = ShadowRoot (run 인자) */

/* ══════════════════════════════════════════════════════════════════
   서금사5구역 · 3D 일조량 v3
   · 지면: 브이월드 재정비촉진지구 실제 경계 폴리곤(60점)
   · 지형: OpenTopoData SRTM 30m 12×12 격자 (3×3 스무딩)
   · 동 배치: 2026.08 설계변경안 배치도(축척 환산) → 블록 대표 지번 위치에 맞춤
   ══════════════════════════════════════════════════════════════════ */

/* ── 상수 ─────────────────────────────────────────────── */
var LAT=35.2163, LNG=129.0970, TZ=9;
var FLOOR_H=2.9;          /* 2026.08 설계변경안 기준층 층고 2.9M */
var ROOF_H=2.0;           /* 옥탑·파라펫 */
var O_LAT=35.216347, O_LON=129.097048;         /* 원점(구역 중심) */
var KX=111320*Math.cos(O_LAT*Math.PI/180);     /* m/deg 경도 */
var KZ=110574;                                  /* m/deg 위도 */

var S={
  season:"winter", t:720, play:false,
  az:164, polar:34, zoom:1.4,               /* v269 — 첫 화면에서 단지가 화면을 채운다(자동 구도가 줌을 맞춘다) */
  azT:164, polarT:34, zoomT:1.4,
  vaz:0, vpolar:0,                          /* 관성 속도 (deg/ms) */
  tx:350, ty:70, tz:276, txT:350, tzT:276,  /* 타깃(모델 중심) */
  theme:"light", sel:3, floor:20, line:1,
  view:"all", mode:"plan",
  wyaw:180, wpitch:6, wyawT:180, wpitchT:6,
  z6sun:true,                               /* v268 — 우리 창가 일조 계산에 6구역 포함 */
  /* v264 — 창가 4베이 */
  wbay:1, wdist:1,                          /* wbay:-1 = 4베이 전체, wdist:0/1/2 = 가까이/중간/멀리 */
  wt:4.30, wtT:4.30, wu:0, wuT:0,           /* 방 안쪽으로 들어온 거리 · 좌우 이동(m) */
  wzoom:0.86, wzoomT:0.86, wManual:false,
  dockMin:false, dockH:0, cy:0, cyT:0,      /* 독 높이만큼 장면을 위로 앉힌다 */
  dirty:true, lastT:0, blk:-1,
  /* v313 — 직방 단지투어처럼 천천히 은은하게 도는 자동 회전을 기본 ON.
     손가락을 대면 그 자리에서 멈추고 6초 뒤 다시 돈다(창가 모드에서는 돌지 않는다).
     기기에서 '동작 줄이기'를 켠 사용자는 OFF 로 시작한다. */
  auto:(function(){ try{ return !window.matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return true; } })(),
  autoPause:0
};
/* v313 — 3.4°/s(한 바퀴 106초)는 '휙 도는' 느낌이었다. 초당 1.6°(한 바퀴 225초). */
var AUTO_DPS=1.6;

/* v269 — 계절 4종. 태양 적위·남중고도는 각 계절 대표 절기(춘분·하지·추분·동지) NOAA 식 그대로.
   라벨만 봄·여름·가을·겨울로 바꾸고, 조경·지붕 색도 계절에 따라 함께 움직인다. */
var SEASONS={
  spring:{label:"봄", m:3,  d:21, noonAlt:54.8, noonT:"12:28"},
  summer:{label:"여름", m:6, d:21, noonAlt:78.2, noonT:"12:24"},
  autumn:{label:"가을", m:9, d:23, noonAlt:54.8, noonT:"12:15"},
  winter:{label:"겨울", m:12, d:21, noonAlt:31.3, noonT:"12:21"}
};
/* 계절 조경 — 잔디·수목·지면·지붕눈. 봄은 연두+벚꽃, 가을은 단풍, 겨울은 마른 가지+설경 */
var LAND={
  spring:{grass:[168,206,138], grass2:[142,186,116], tree:[116,176,96], tree2:[168,204,128], blossom:true,
          terrA:[186,188,172], terrB:[218,218,198], snow:0,    firm:[244,246,234]},
  summer:{grass:[118,174,94], grass2:[96,154,80],  tree:[64,128,78],  tree2:[104,160,96], blossom:false,
          terrA:[178,184,162], terrB:[212,214,190], snow:0,    firm:[240,245,232]},
  autumn:{grass:[188,186,132], grass2:[164,158,112], tree:[196,124,64], tree2:[214,164,86],  blossom:false,
          terrA:[196,188,168], terrB:[224,214,194], snow:0,    firm:[246,244,232]},
  winter:{grass:[126,156,116], grass2:[106,134,98], tree:[96,120,84], tree2:[128,152,108], blossom:false,
          terrA:[158,172,150], terrB:[196,204,180], snow:0.22, firm:[238,242,232]}
};

/* ── 팔레트 ───────────────────────────────────────────── */
var PAL={
  light:{
    skyTop:[118,172,234], skyMid:[158,199,241], skyWarm:[255,230,192], horizon:[203,224,244],
    ground:[214,218,208], ground2:[201,207,197], site:[246,247,241], siteEdge:[196,206,199],
    paving:[252,252,248], grass:[199,221,188], road:[255,255,255], roadEdge:[216,223,227],
    water:[196,224,245], terrLo:[170,181,157], terrHi:[218,214,193],
    win:[176,196,216], roof:[184,199,217], shade:[106,127,161], lit:[246,248,250],
    edge:[30,44,68,0.42], shadow:[24,44,82,0.38],
    neighbor:[168,175,186], neighborTop:[206,211,219], neighborSide:[142,152,168],
    night:[10,16,30]
  },
  dark:{
    skyTop:[6,11,22], skyMid:[12,22,42], skyWarm:[48,33,24], horizon:[22,30,44],
    ground:[17,22,28], ground2:[13,17,22], site:[40,46,56], siteEdge:[58,66,80],
    paving:[50,57,68], grass:[30,48,40], road:[56,63,76], roadEdge:[62,70,84],
    water:[24,44,66], terrLo:[20,26,24], terrHi:[44,46,40],
    win:[18,26,40], roof:[66,75,88], shade:[32,39,50], lit:[172,178,188],
    edge:[0,0,0,0.55], shadow:[0,0,0,0.38],
    neighbor:[34,40,50], neighborTop:[44,51,62], neighborSide:[28,34,43],
    night:[4,7,14]
  }
};
/* v272 — 주변 건물 다섯 톤(회색·베이지·청회·벽돌·올리브). 위치 해시로 고정 배정 */
var NBT=[
  {s:[104,110,118], f:[206,209,212], t:[238,239,240]},   /* 콘크리트 */
  {s:[116,110,101], f:[204,198,186], t:[232,227,216]},   /* 베이지 */
  {s:[100,110,122], f:[196,204,213], t:[224,229,234]},   /* 청회색 */
  {s:[112,104,101], f:[200,190,183], t:[228,220,214]},   /* 벽돌 */
  {s:[104,112,103], f:[196,201,192], t:[224,229,220]}    /* 올리브 */
];
/* v281 — 주변 건물 입면 디테일 예산(프레임당). 4,300동을 다 정교하게 그리면
   120Hz 예산을 넘으므로 가까운 동부터 한정해 그린다. */
var NDET=0, NDET_MAX=240;
var FACE_SHADOW_OFF=0;   /* v302 — 동작 중(저부하) 외벽 그림자 생략 플래그 */
function nbTone(n){
  if(n._tn!==undefined) return n._tn;
  var h=((n.x*73.73)|0)^((n.z*31.31)|0);
  h=(h^(h>>9))&0x7fffffff;
  n._tn=h%NBT.length;
  return n._tn;
}
var LANDSEL=null;
function C(key){
  var p=PAL[S.theme], LD=LANDSEL||(LANDSEL=LAND[S.season]||LAND.spring), dk=(S.theme==="dark");
  /* v269 — 잔디·지형·대지 색은 계절을 따라간다(봄 연두·여름 녹음·가을 단풍·겨울 설경) */
  if(key==="grass")  return dk?mix(LD.grass,[16,26,20],0.62):LD.grass;
  if(key==="grass2") return dk?mix(LD.grass2,[14,22,18],0.62):LD.grass2;
  if(key==="terrLo") return dk?mix(LD.terrA,[14,18,16],0.72):LD.terrA;
  if(key==="terrHi") return dk?mix(LD.terrB,[20,22,20],0.74):LD.terrB;
  if(key==="site")   return dk?p.site:LD.firm;
  return p[key];
}
/* ══ v300 · 색 문자열 재사용 ─────────────────────────────────────
   주변 4,300동 × 면 3~4개 × 프레임마다 `rgba(r,g,b,a)` 문자열을 새로 만들면
   초당 수십만 개의 문자열이 GC 로 쌓여 프레임이 들썩인다(화질 단계가 내려가는 원인).
   같은 색·투명도는 한 번 만든 문자열을 다시 쓴다. 색 성분은 0~255 정수로 맞추고
   투명도는 1/255 눈금 — 화면에서 구분되지 않는 차이만 생긴다. */
var _CS={}, _CSN=0;
function rgba(c,a){
  var ai=(a===undefined?255:(a*255+0.5)|0);
  if(ai<0) ai=0; else if(ai>255) ai=255;
  var k=((c[0]&255)<<16|(c[1]&255)<<8|(c[2]&255))*256+ai;
  var s=_CS[k];
  if(s!==undefined) return s;
  if(_CSN>9000){ _CS={}; _CSN=0; }
  s="rgba("+(c[0]&255)+","+(c[1]&255)+","+(c[2]&255)+","+(ai/255).toFixed(3)+")";
  _CS[k]=s; _CSN++;
  return s;
}
function mix(a,b,t){
  return [Math.round(a[0]+(b[0]-a[0])*t), Math.round(a[1]+(b[1]-a[1])*t), Math.round(a[2]+(b[2]-a[2])*t)];
}
function clamp(v,a,b){ return v<a?a:(v>b?b:v); }
function rad(d){ return d*Math.PI/180; }
/* v300 — 투영 스크래치: 화면 좌표 한 점을 담는 상자를 미리 만들어 두고 돌려 쓴다.
   (매 호출 {x,y,z,k} 객체를 새로 만들면 프레임당 만 개가 넘는 쓰레기가 됐다) */
function pjBox(){ return {x:0,y:0,z:0,k:0,ok:false}; }

/* ══════════════════════════════════════════════════════════════════
   v300.3 · (사용자 2026-12-11 12:39) — 화질·주변건물·도로·터치감 고도화
   "v299.1 상하 방향은 이제 맞아요! 화질·주변건물·도로·터치감만 한 단계 더 고도화"
   ────────────────────────────────────────────────────────────────
   ① 화질 — 프레임에서 가장 비싼 '주변 4,300동'을 다시 짰다.
      · 동 하나에 코너 8점만 투영해 면·지붕·파라펫이 함께 쓴다(v299 는 면마다 4점,
        동당 30여 점 = 프레임 10만 점, 매번 객체 생성).
      · 층 띠·창틀은 vEdge(수직 모서리 계산식)로 — 층마다 4점 투영이 사라졌고,
        면 clip()(캔버스에서 가장 비싼 연산)을 걷었다.
      · 11px 미만 집 2,000채는 색(톤13 × 거리12)별로 모아 한 경로로 채운다(채우기 4,000 → 20여).
      · rgba() 문자열을 재사용(프레임당 문자열 쓰레기 0). 6구역 매스 층선도 vEdge.
      · 화질 사다리: 3.5 → 3.31 → 3.17 (2.73 은 프레임이 무너질 때만). 유예·표본 확대.
      · 선 굵기를 기기 픽셀 정수 배로(lw), 배지·이름표 글씨·테두리를 픽셀 격자에(snapPx).
   ② 배지 — 옥상 폭 안에서 좌우로도 살짝 비켜 서고, 자리가 없으면 한 줄 더 물러난다.
   ③ 도로 — 교차로 접근 차로 진행 화살표, 연석이 차도에 드리우는 그늘,
      지하철 서동역 출입구 1~4번(OSM 실좌표)·역 광장·4호선 이름표, 버스정류장
      (서1동 새마을금고·반송로) 표식, 단지 정문 진입로·차선·보행 띠·볼라드·안내판.
   ④ 주변 건물 — 옥상 난간(가로대+기둥), 창틀 리듬을 44px 부터(전 66px), 저층부 상가 칸,
      운동장 6레인·하프라인·가운데 원, 6구역 그늘면 대비 강화.
   ⑤ 터치 — 두 손가락 초점 줌(손끝 아래 지면점을 그 자리에 붙잡는다), 두 손가락 회전,
      극한 틸트 스프링 복귀(ζ0.72), 프리셋·동 선택 카메라 easeOutCubic 보간.
      드래그 부호는 **v299.1 그대로** (az=az0+dx·GAIN_AZ, polar=polar0+dy·GAIN_POL).
   ══════════════════════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════════════════════
   v299 · (사용자 2026-12-11 10:24)
   "3D 지도는 화질개선을 좀 더 진행해주고 주변 건물이나 도로상태도 디테일하게
    구현해줘. 움직임이나 터치감도 등도 더 뛰어나게 해줘. 3d 지도 움직임은 터치
    움직임의 상하 반대방향으로 가도록 해줘. 기존 터치방식과 정반대라 헷갈리네."
   ────────────────────────────────────────────────────────────────
   ① 방향 — 세로만 반전. az = az0 + dx·GAIN_AZ(그대로), polar = polar0 + dy·GAIN_POL.
      관성(vpolar)도 같은 부호. 아래로 내리면 시점이 높아지고(더 위에서 내려다봄)
      화면 내용이 위로 올라간다. 창가(4베이·방)의 wpitch 는 원래 같은 감각이라 그대로.
   ② 화질 — ① 화질 단계가 3.5 → 2.1 까지 내려가던 사다리를 3.5 → 2.66 으로 얇게
      (QSTEP 0.60 → 0.76), 내려가는 문턱은 올리고(draw>13.2 또는 실제 프레임 밀림),
      올라오는 문턱은 낮추었다. 60Hz 화면에서는 '가볍다'판정이 나지 않아 한 번
      내려간 단계에 갈혀 있던 것도 고쳤다. 배지 글자 기준선도 기기 픽셀에 붙였다.
   ③ 무거운 길 — 프레임당 4,300동 × {투영배열·결과객체·큐상자}를 새로 만들던 것을
      걷었다(projS·_kind/_d2 재사용): 프레임당 쓰레기 1.7만 개 → 0, 그리는 시간 약 10%↓.
      남는 여유로 입면 디테일 범위를 150동/430m → 420동/620m 로 넓혔다.
   ④ 도로 — 보도블럭 이음매·넓은 간선의 중앙분리대(녹지+연석)·도로변 가로수 420그루.
   ⑤ 건물 — 입면 층·창호·저층부 띠가 620m 안쪽 모든 동에, 옥탑 물탱크도 더 가까이까지.
   ⑥ 터치 — 120Hz 합쳐진 표본(coalesced)으로 손끝을 읽고, 관성 dt 를 32ms 로 막아
      한 프레임에 화면이 홑쭉 튀는 일을 없앴다.
   ══════════════════════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════════════════════
   v294 · (사용자) “3D 지도는 화질 개선을 좀 더, 주변 건물·도로도 디테일하게,
           움직임·터치감도 더 뛰어나게, 그리고 지도 움직임은 기존 터치방식과 반대로”
   ────────────────────────────────────────────────────────────────
   ① 화질 — DPR 상한 2 → 기기 DPR(최대 3.5). 그리는 시간이 예산(dt>20.5ms && draw>7.2ms)
      을 넘으면 3.5 → 3.0 → 2.5 → 2.1 로 스스로 내렸다가, 가벼워지면 다시 올린다.
      캔버스 변환은 DPR 이 아니라 실제 버퍼 비율(wpx/VW)로 — 반올림 픽셀과 1:1.
      배지·얇은 선은 기기 픽셀 격자(snapPx·lw)에 붙여 반픽셀 번짐을 없앴다.
   ② 방향 — 궤도 회전 부호를 뒤집었다(az = az0 + dx·GAIN_AZ, polar = polar0 − dy·GAIN_POL).
      v293 까지는 손가락과 장면이 반대로 미끄러졌다. 이제 지도를 '잡고 돌리는' 감각.
   ③ 도로 — 중앙선(간선 복선)·차로 점선·측대 안전선·연석 보도·교차로 횡단보도·정지선.
   ④ 건물 — 주변 저층부(현관·쇼윈도) 띠, 슬래브 경계, 건물별 색감 톤 변주.
   ⑤ 터치 — 핀치에서 한 손가락을 떼도 이어서 돌릴 수 있게, 관성은 시간상수 감쇠,
      멈춘 채 놓으면 관성 없음(놓기 직전 정지 시간에 따라 감쇠).
   ══════════════════════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════════════════════
   v293 · 연속 광량 — 해의 고도 하나로 하늘·주변광·직사광·색온도를 잇는다
   ────────────────────────────────────────────────────────────────
   v292까지는 `sun.alt <= 1` 이면 건물의 모든 면을 `shade` 한 색으로 칠하고,
   고도가 1°를 넘는 순간 전부 `lit` 으로 바꿨다. 그래서 해 뜨기 직전(07:00, 고도 -5.9°)
   단지 전체가 파랗게 뚝 끊기고, 해가 뜨면 건물 전체가 한꺼번에 밝아지는 '작위적' 전환이
   생겼다(2026-12-10 사용자 제보). 이제 -12.5° ~ +70° 전 구간을 smoothstep 으로 이어
   여명 → 일출 황금빛 → 주간 백색광 → 노을 → 황혼이 서서히 흐르고, 면의 밝기는
   태양 방향·하늘 방향과의 각도로 계속 달라진다(건물 단위 일괄 전환 없음).
   ══════════════════════════════════════════════════════════════════ */
function sstep(a,b,x){ if(b<=a) return x>=b?1:0; var t=clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); }
var LGT={alt:0,night:1,dusk:0,day:0,high:0,amb:0.26,dir:0,glow:0,warm:0,hx:0,hz:1,warmCol:[255,206,158]};
function lightModel(sun){
  var alt=sun.alt;
  var night=1-sstep(-12.5,-3.5,alt);              /* 완전한 밤 */
  var dawn =sstep(-12.5,-3.5,alt);                /* 여명·박명이 시작 */
  var day  =sstep(-3.0, 4.5, alt);                /* 해가 지평선을 넘은 뒤 */
  var high =sstep(6, 30, alt);                    /* 해가 높이 오른 낮 */
  LGT.alt=alt; LGT.night=night; LGT.day=day; LGT.high=high;
  LGT.dusk=dawn*(1-day);                          /* 지평선 빛(여명·노을) */
  /* 하늘광(반구 조도) — 밤 0.26 → 여명 0.44 → 낮 0.92 */
  LGT.amb=0.26 + 0.18*LGT.dusk + 0.40*day + 0.16*high;
  /* 직사광 — 지평선 -1.4° 에서 3.5° 까지 서서히 켜진다(0/1 스위치 없음) */
  LGT.dir=sstep(-1.4, 3.5, alt);
  /* 해가 진 쪽 하늘빛이 벽에 번지는 정도 */
  LGT.glow=LGT.dusk;
  /* 황금빛 색온도 — 지평선 위 0~12° 에서 가장 붉고, 해가 높으면 사라진다 */
  LGT.warm=sstep(-2.5, 1.5, alt)*(1-sstep(5, 16, alt));
  var a=rad(sun.az);
  LGT.hx=Math.sin(a); LGT.hz=-Math.cos(a);        /* 태양 방위의 수평 단위벡터 */
  LGT.warmCol=[255,206,158];
  return LGT;
}
/* 지면·시설 색도 같은 광량을 따른다 — 밤에 지면만 혼자 밝으면 건물과 따로 논다 */
function gcol(c,nd){
  var LM=LGT, k=(nd===undefined?0.92:nd);
  var m=LM.amb*(0.93+0.10*k)+LM.dir*0.20*k;
  var out=[c[0]*m,c[1]*m,c[2]*m];
  if(LM.warm>0.02) out=mix(out,[255,214,170],LM.warm*0.10);
  if(LM.night>0.02) out=mix(out,[24,36,60],LM.night*0.34);
  return [clamp(out[0],0,255),clamp(out[1],0,255),clamp(out[2],0,255)];
}
/* ── v291 · 안전 그리기 ─────────────────────────────────────────────
   캔버스는 반지름이 음수거나 NaN 이면 예외를 던진다. draw() 안에서 한 번 예외가 나면
   그 프레임은 그 지점에서 멈춰, 앞서 그린 지형만 남고 건물·배지·나무가 통째로 사라진다
   (2026-12-10 사용자 제보: 낮게 눕힌 시점에서 단지가 통째로 비었다).
   도형 하나가 실패해도 장면 전체가 죽지 않도록 반지름을 검사하고, 단계별로 감싼다. */
function fin(v){ return typeof v==="number"&&isFinite(v); }
function ellOk(x,y,rx,ry){ return fin(x)&&fin(y)&&fin(rx)&&fin(ry)&&rx>=0&&ry>=0; }
function ell(c,x,y,rx,ry,rot,a0,a1,ccw){
  if(!ellOk(x,y,rx,ry)) return false;
  try{ c.ellipse(x,y,rx,ry,rot,a0,a1,ccw); }catch(e){ return false; }
  return true;
}
function arcOk(c,x,y,r,a0,a1){ if(!fin(x)||!fin(y)||!fin(r)||r<0) return false;
  try{ c.arc(x,y,r,a0,a1); }catch(e){ return false; } return true; }
/* 단계 하나가 예외를 내도 다음 단계는 계속 그린다(장면이 반쯤 비는 일을 막는다) */
var STAGEERR={};
/* v298 — 단계별 소요 시간 계측. 검증할 때만 켠다(SUN3D.profOn()). 꺼져 있으면
   단계마다 전역 변수 하나를 읽는 비용뿐이다. */
var STAGET={}, STAGECT={}, PROF=false;
function stage(name,fn){
  var t0=PROF?performance.now():0;
  var c0=PROF?(window.__CN||0):0;
  try{ fn(); }
  catch(e){ STAGEERR[name]=(STAGEERR[name]||0)+1; if(!STAGEERR._msg) STAGEERR._msg=name+": "+(e&&e.message||e); }
  if(t0){
    STAGET[name]=(STAGET[name]||0)+(performance.now()-t0);
    STAGECT[name]=(STAGECT[name]||0)+((window.__CN||0)-c0);
  }
}

/* ══════════════════════════════════════════════════════════════════
   1. 실제 구역 경계 — 브이월드 재정비촉진지구 레이어
      {type:Polygon, 좌표 60점} 을 원점 기준 동·서(m)/남(m)으로 환산.
      구역 면적 193,061㎡ (속성 193,895㎡ / 고시 정비구역 194,548.10㎡)
   ══════════════════════════════════════════════════════════════════ */
var DISTRICT=[
[390.8,397.9],
[272.5,394.0],
[283.6,360.8],
[294.6,351.4],
[271.2,328.5],
[255.8,321.5],
[239.9,317.0],
[206.3,317.9],
[200.7,313.0],
[188.3,239.7],
[177.4,218.1],
[157.2,199.0],
[108.3,182.1],
[31.8,139.7],
[-65.7,129.8],
[-101.7,115.6],
[-125.3,101.3],
[-142.8,77.3],
[-115.8,-1.7],
[-181.0,-45.6],
[-173.7,-56.6],
[-180.0,-60.7],
[-171.8,-73.2],
[-178.1,-77.4],
[-149.9,-119.7],
[-66.8,-64.3],
[171.5,-3.9],
[507.8,158.8],
[537.2,166.8],
[532.9,171.3],
[556.4,224.4],
[547.9,228.9],
[580.2,291.4],
[600.4,310.3],
[593.2,327.3],
[609.4,333.3],
[606.7,341.6],
[639.6,351.3],
[635.4,367.8],
[664.4,375.5],
[666.7,367.3],
[698.9,376.5],
[690.6,405.7],
[659.7,393.8],
[648.7,436.9],
[644.6,435.4],
[643.1,441.1],
[629.2,437.1],
[617.3,467.0],
[607.4,463.4],
[597.3,498.3],
[593.3,496.5],
[588.6,511.4],
[548.9,496.7],
[552.6,483.5],
[532.0,478.0],
[534.8,467.0],
[499.0,458.2],
[429.2,414.4]
];

/* v300 — 5·6구역 사이 도로(계획 30M) 중심선. 가로수·건물을 거르는 코드가
   이 값을 먼저 읽으므로 경계 폴리곤 바로 뒤에 둔다. */
var ROAD56=[[-49,-66],[185,-5],[525,159],[781,204]];
var ROAD56_HALF=15;          /* 6구역 배치도 `30M 도로` 표기의 절반(계획 폭) */

/* ══════════════════════════════════════════════════════════════════
   v268 · 옆 구역(서금사6구역) 경계 + 동 매스 20개동
   · 출처: 부산광역시 정비사업 통합홈페이지 6구역 '배치도 및 건축물 계획'
     https://dynamice.busan.go.kr/data/busi_ara/BARA_201812101113477920.jpg
     (2018-12-10 등록 · 5233×3723). 사업시행인가(2024.12.24)안과 다를 수 있다.
   · 만든 방법(축척 환산)
     ① 배치도 청색 '6구역 경계선'을 픽셀로 따라 24점 폴리곤으로 만들고,
        면적이 고시 136,972㎡ 가 되도록 축척을 맞춤 → 0.13049 m/px(7.66 px/m).
        교차검증: 20M 도로 폭 155px ≈ 20.2m, 30M 도로 231px ≈ 30.1m.
     ② 회전은 배치도 북쪽 화살표(정북) 기준 0°.
     ③ 이동 — v298 에서 **v268 배치(중심 147.6,-147.6)로 되돌렸다**. v271 이 브이월드
        '공식 중심점'에 맞춰 62m 남쪽으로 옮겼더니 6구역 경계와 동 매스가 5·6구역 사이
        30M 도로를 넘어 5구역 북측·도로 위로 내려앉았다(사용자 제보 2026-12-11:
        "6구역 건물이 구역밖으로 튀어나온 것 같애"). 배치도에서는 6구역 남측 경계가
        곧 그 30M 도로의 북측 변이고 5-1구역은 그 남쪽이다 — 두 구역은 맞닿아 있을 뿐
        겹치지 않는다. 되돌린 자리에서 ① 6구역 남측·동 매스가 도로 중심선에서 20m 이상
        북쪽(도로 확장 15m 띠 밖) ② 5구역 경계와 겹침 0㎡ ③ 확인 지번 3곳 포함이 모두 성립한다.
        (2018 배치도 경계 ≠ 2024 인가 경계 — 고지에 적는다).
     ④ 확인된 지번 3곳(서동 302-1242·377-8·376-12)이 모두 폴리곤 안에 든다.
   · v298 — 6구역 경계 안에 있던 기존 건물(VLOT)은 경계가 옮겨진 자리를 따라
     다시 걸러 낸다(NB 필터). 계획 매스가 이웃 주택 위에 서지 않게.
   · 동 매스: 배치도 흰 매스를 성분분석해 꺾인 곳에서 1~2개 회전사각형(윙)으로
     적합. 층수는 조감도(BARA_201812101113538990.jpg) 상대 높이를 참고한 예시
     (최고 40층, 합계 2,543세대에 맞춘 배분).
   ══════════════════════════════════════════════════════════════════ */
var Z6=[
[-61.5,-301.7],
[-4.1,-297.4],
[61.1,-290.2],
[159.0,-375.7],
[426.5,-86.6],
[413.4,-55.3],
[396.5,-16.2],
[383.4,23],
[374.3,51.7],
[365.2,71.2],
[348.2,72.9],
[269.9,34.8],
[152.5,-22.1],
[54.6,-49.8],
[-43.3,-74.6],
[-102.0,-90],
[-141.1,-115.2],
[-160.7,-175.9],
[-141.1,-204.7],
[-121.6,-225],
[-127.4,-241.9],
[-42.6,-241.9],
[-42.6,-262.8],
[-60.9,-284.3]
];
var Z6_CENTER=[147.6,-147.6];
var Z6_AREA=136972;
var Z6_POLY_AREA=Math.round(polyArea(Z6));
/* 동별 매스 — 배치도 흰 매스에서 딴 윙 사각형 [x, z, 폭, 깊이, 회전°] */
var Z6B=[
  {n:"101", f:30, w:[[185.0,-295.2,26.4,14.8,126.4],[167.6,-282.2,36.1,20.3,46.4]]},
  {n:"102", f:35, w:[[228.0,-245.8,38.9,17.1,112.2],[208.8,-243.9,40.6,17.5,59.4]]},
  {n:"103", f:26, w:[[96.9,-232.3,39.3,16.5,139.7],[76.6,-222.7,29.0,10.9,51.4]]},
  {n:"104", f:40, w:[[251.6,-202.4,41.1,18.2,53.9]]},
  {n:"105", f:40, w:[[272.5,-197.4,44.3,18.0,120.2]]},
  {n:"106", f:22, w:[[-94.4,-190.3,26.9,17.7,132.2],[-105.6,-187,24.2,11.0,59.2]]},
  {n:"107", f:22, w:[[-24.4,-186.1,19.3,11.9,58.5],[-11.6,-182.4,24.4,16.7,137.4]]},
  {n:"108", f:26, w:[[79.4,-180.3,39.2,16.7,140.4],[59.2,-171.5,28.8,10.7,52.6]]},
  {n:"109", f:30, w:[[178.4,-169.2,42.8,14.2,143.2],[152.3,-159.3,31.3,15.8,49.5]]},
  {n:"110", f:35, w:[[315.5,-157.7,38.8,16.8,113.9],[295.7,-156.8,39.3,17.0,59.7]]},
  {n:"111", f:26, w:[[-100.8,-144.4,40.0,16.1,43.7],[-80.8,-134.2,30.5,10.9,128.1]]},
  {n:"112", f:30, w:[[-17.8,-136.7,40.9,16.8,139.0],[-38.1,-127.7,30.4,10.6,51.8]]},
  {n:"113", f:30, w:[[59.1,-125.6,44.4,15.1,140.1],[36.3,-114,30.3,12.0,49.1]]},
  {n:"114", f:40, w:[[338.2,-113.3,40.5,18.2,53.9]]},
  {n:"115", f:40, w:[[359.6,-108.8,43.1,17.7,119.1]]},
  {n:"116", f:30, w:[[156.3,-93.9,40.1,16.5,149.3],[134.6,-88.4,30.4,10.9,62.5]]},
  {n:"117", f:35, w:[[401.4,-71,38.9,16.7,113.7],[381.9,-69.5,39.9,17.1,60.2]]},
  {n:"118", f:22, w:[[205.8,-68.1,30.2,15.7,65.6],[229.0,-69.1,35.5,13.3,154.1]]},
  {n:"119", f:26, w:[[268.0,-36.1,30.8,15.8,65.0],[291.6,-37.1,35.2,14.3,155.0]]},
  {n:"120", f:22, w:[[329.7,-5.5,19.1,13.2,68.2],[336.7,4.5,20.5,14.4,149.2]]},
];

/* 매스 객체 — 그리기·가림·그림자 계산용 (groundAt 정의 뒤에 채운다) */
var Z6M=[];

/* ══════════════════════════════════════════════════════════════════
   2. 표고 — OpenTopoData SRTM 30m, 12×12 격자(3×3 스무딩)
      bbox 35.2105~35.2188N, 129.0940~129.1058E
   ══════════════════════════════════════════════════════════════════ */
var ELEV={
  lat0:35.2105, lat1:35.2188, lon0:129.0940, lon1:129.1058, n:12,
  g:[
[79.9,71.1,54.8,40.9,38.2,40.1,41.0,39.3,34.3,31.3,31.9,35.2],
[71.6,63.9,54.2,47.6,45.6,45.3,43.1,42.0,39.3,34.6,31.9,33.0],
[62.8,59.9,57.1,55.7,55.6,52.7,47.9,46.1,43.3,36.7,30.8,30.1],
[59.8,63.4,65.9,68.0,66.2,60.4,52.3,47.2,41.4,34.0,28.5,27.2],
[64.3,70.3,78.9,82.2,77.4,65.8,55.1,45.1,36.4,28.8,24.9,24.2],
[75.0,81.2,90.3,92.3,82.8,67.8,54.1,42.0,32.0,24.8,22.8,22.6],
[87.1,90.2,92.6,88.4,78.0,63.0,49.9,38.1,29.2,24.0,23.1,23.9],
[90.9,89.4,84.8,76.3,65.7,53.6,42.7,33.5,28.0,25.6,26.2,26.9],
[83.8,81.0,75.0,66.0,55.9,45.9,37.8,31.5,28.5,29.1,30.5,30.9],
[72.2,71.6,68.6,60.9,51.4,43.3,37.6,32.8,30.6,32.1,34.4,35.2],
[62.3,65.1,65.4,59.5,51.5,45.8,41.4,36.6,33.6,35.1,37.7,39.3],
[55.9,61.1,63.1,58.3,52.4,48.9,45.4,40.2,36.5,37.7,40.1,41.2]
  ]
};
function hgt(x,z){
  var lat=O_LAT-z/KZ, lon=O_LON+x/KX;
  var fi=(lat-ELEV.lat0)/(ELEV.lat1-ELEV.lat0)*(ELEV.n-1);
  var fj=(lon-ELEV.lon0)/(ELEV.lon1-ELEV.lon0)*(ELEV.n-1);
  fi=clamp(fi,0,ELEV.n-1.001); fj=clamp(fj,0,ELEV.n-1.001);
  var i=Math.floor(fi), j=Math.floor(fj), u=fi-i, v=fj-j, g=ELEV.g;
  return g[i][j]*(1-u)*(1-v)+g[i+1][j]*u*(1-v)+g[i][j+1]*(1-u)*v+g[i+1][j+1]*u*v;
}
/* 지면 기복을 부드럽게 보이도록 2차 보간(인접 2m 격자) */
function groundAt(x,z){
  var h=hgt(x,z);
  var k=6;
  return (h*2 + hgt(x+k,z) + hgt(x-k,z) + hgt(x,z+k) + hgt(x,z-k))/6;
}
/* v268 — 6구역 매스 실체화: Z6B 윙 사각형 → 그리기/가림용 객체 */
var Z6MOFF=9000;   /* 우리 동(B)과 id 가 겹치지 않게 */
(function(){
  var id=0;
  for(var i=0;i<Z6B.length;i++){
    var d=Z6B[i];
    for(var k=0;k<d.w.length;k++){
      var w=d.w[k];
      Z6M.push({id:Z6MOFF+id, n:d.n, x:w[0], z:w[1], w:w[2], d:w[3], rot:w[4], f:d.f,
                H:d.f*FLOOR_H+ROOF_H, gy:0});
      id++;
    }
  }
  for(var m=0;m<Z6M.length;m++) Z6M[m].gy=groundAt(Z6M[m].x,Z6M[m].z);
})();

/* ══════════════════════════════════════════════════════════════════
   3. 블록 · 동 — 2026.08 설계변경안 배치도
      블록 위치: 대표 지번 지오코딩 좌표에 맞춰 이동
        5-1BL 서동 557-16  → (47.5, 14.5)
        5-2BL 서동 302-334 → (388.2, 250.3)
        5-3BL 서동 297-111 → (498.0, 377.5)
   ══════════════════════════════════════════════════════════════════ */
var BLOCKS=[
  {id:0, name:"5-1BL", area:97599, xl:"서동 557-16 일원", shift:[120.0,90.0]},
  {id:1, name:"5-2BL", area:26059, xl:"서동 302-334 일원", shift:[5.2,71.3]},
  {id:2, name:"5-3BL", area:26025, xl:"서동 297-111 일원", shift:[-154.0,72.5]}
];
var BDATA=[
  {n:"101",blk:0,x:12.9,z:-52.7,w:30.4,rot:39.9,f:29,front:220},
  {n:"101",blk:0,x:31.9,z:-63.9,w:23.1,rot:-43.2,f:25,front:137},
  {n:"102",blk:0,x:80.3,z:-2.4,w:26.5,rot:45.3,f:29,front:225},
  {n:"102",blk:0,x:103.9,z:-18.7,w:38.9,rot:-44.4,f:29,front:136},
  {n:"103",blk:0,x:161.7,z:30.6,w:39.6,rot:83,f:23,front:263},
  {n:"103",blk:0,x:168.5,z:50.8,w:33.4,rot:38,f:27,front:218},
  {n:"104",blk:0,x:164.5,z:105.0,w:28.4,rot:15.9,f:29,front:196},
  {n:"105",blk:0,x:161.7,z:198.4,w:63.9,rot:-10.9,f:26,front:169},
  {n:"106",blk:0,x:90.5,z:129.8,w:29.5,rot:60.7,f:29,front:241},
  {n:"107",blk:0,x:62.9,z:68.3,w:30.2,rot:3.1,f:25,front:183},
  {n:"107",blk:0,x:68.0,z:81.2,w:16,rot:20,f:25,front:200},
  {n:"108",blk:0,x:-10.3,z:28.5,w:30.3,rot:43.6,f:28,front:224},
  {n:"108",blk:0,x:14.8,z:10.6,w:43.2,rot:-44.6,f:28,front:135},
  {n:"109",blk:0,x:-77.4,z:-19.4,w:31.6,rot:38.5,f:33,front:218},
  {n:"109",blk:0,x:-58.4,z:-31.4,w:23.9,rot:-45.7,f:30,front:134},
  {n:"110",blk:0,x:-177.5,z:-40.0,w:50.6,rot:-11.0,f:36,front:169},
  {n:"110",blk:0,x:-133.1,z:-41.2,w:37.4,rot:-48.9,f:36,front:131},
  /* v298 — 111동: 발치 한 모서리가 구역 경계선에 0.27m 로 붙어 있어(브이월드 경계) 3D 에서
     동이 선 밖으로 나온 것처럼 보였다. 경계 안쪽 법선(0.946,0.324) 방향으로 8.5m 들여
     경계까지 8.7m 를 둔다 — 회전·길이는 배치도 그대로. */
  {n:"111",blk:0,x:-215.3,z:-35.2,w:60.4,rot:52.3,f:29,front:232},
  {n:"112",blk:0,x:-225.9,z:-124.2,w:33.8,rot:37.4,f:30,front:217},
  {n:"112",blk:0,x:-195.5,z:-126.9,w:24.4,rot:-49.8,f:27,front:130},
  {n:"113",blk:0,x:-147.0,z:-103.6,w:57.8,rot:45.1,f:33,front:225},
  {n:"113",blk:0,x:-116.3,z:-101.0,w:24.3,rot:-44.9,f:29,front:135},
  {n:"114",blk:0,x:-65.3,z:-76.4,w:30.2,rot:40.7,f:32,front:221},
  {n:"114",blk:0,x:-42.5,z:-84.6,w:25.1,rot:-45.2,f:27,front:135},
  {n:"115",blk:0,x:151.8,z:45.6,w:37.5,rot:288,f:23,front:108},
  {n:"116",blk:0,x:84.5,z:64.6,w:43.8,rot:300,f:27,front:120},
  {n:"116",blk:0,x:114.6,z:111.1,w:45.9,rot:278,f:21,front:98},
  {n:"201",blk:1,x:330.1,z:113.8,w:30.8,rot:3,f:48,front:183},
  {n:"201",blk:1,x:356.3,z:102.7,w:16,rot:80,f:35,front:260},
  {n:"202",blk:1,x:326.9,z:175.0,w:32.6,rot:8.8,f:49,front:189},
  {n:"202",blk:1,x:330.0,z:187.4,w:16,rot:20,f:42,front:200},
  {n:"202",blk:1,x:341.9,z:145.8,w:44.3,rot:60.1,f:49,front:240},
  {n:"203",blk:1,x:338.1,z:247.6,w:26.0,rot:39.8,f:40,front:220},
  {n:"203",blk:1,x:369.7,z:238.4,w:21.3,rot:-53.5,f:49,front:127},
  {n:"204",blk:1,x:447.3,z:220.9,w:27.2,rot:350.0,f:42,front:170},
  {n:"204",blk:1,x:448.8,z:233.4,w:16,rot:20,f:40,front:200},
  {n:"204",blk:1,x:453.1,z:199.6,w:32.4,rot:29.8,f:42,front:210},
  {n:"205",blk:1,x:415.1,z:143.2,w:41.9,rot:44.4,f:49,front:224},
  {n:"205",blk:1,x:438.7,z:140.2,w:16,rot:20,f:44,front:200},
  {n:"301",blk:2,x:663.7,z:249.6,w:26.4,rot:57.6,f:49,front:238},
  {n:"301",blk:2,x:693.9,z:247.6,w:23.1,rot:-34.4,f:44,front:146},
  {n:"302",blk:2,x:738.0,z:292.0,w:24.7,rot:57.5,f:49,front:238},
  {n:"302",blk:2,x:768.0,z:291.7,w:22.0,rot:-28.3,f:31,front:152},
  {n:"303",blk:2,x:694.8,z:372.3,w:43.2,rot:65,f:49,front:245},
  {n:"303",blk:2,x:720.3,z:386.7,w:21.6,rot:0,f:33,front:180},
  {n:"304",blk:2,x:589.8,z:324.3,w:28.8,rot:63.1,f:47,front:243},
  {n:"304",blk:2,x:630.3,z:311.0,w:46.6,rot:-31.5,f:49,front:148},
  {n:"305",blk:2,x:490.5,z:289.2,w:32.8,rot:65.0,f:45,front:245},
  {n:"305",blk:2,x:530.7,z:285.6,w:45.2,rot:-30.1,f:47,front:150}
];

/* ── 동별 날개(매스) ─────────────────────────────────── */
var B=[];
(function(){
  for(var i=0;i<BDATA.length;i++){
    var d=BDATA[i], sh=BLOCKS[d.blk].shift;
    var x=d.x+sh[0], z=d.z+sh[1];
    B.push({id:B.length, name:d.n+"동", short:d.n, blk:d.blk,
            x:x, z:z, w:d.w, d:13.5, rot:d.rot, f:d.f,
            H:d.f*FLOOR_H+ROOF_H, front:d.front, gy:groundAt(x,z)});
  }
})();
var MAINID={}, D=[];
(function(){
  var map={};
  for(var i=0;i<B.length;i++){
    var b=B[i], k=b.blk+"|"+b.name;
    if(!map[k]){ map[k]={name:b.name, short:b.short, blk:b.blk, wings:[], main:i, f:b.f}; D.push(map[k]); }
    var g=map[k];
    g.wings.push(i);
    if(b.w>B[g.main].w) g.main=i;
    if(b.f>g.f) g.f=b.f;
  }
  for(var j=0;j<D.length;j++){
    var g2=D[j], m=B[g2.main], sx=0, sz=0, hmax=-1e9, hmin=1e9;
    for(var q=0;q<g2.wings.length;q++){
      var wb=B[g2.wings[q]];
      sx+=wb.x; sz+=wb.z; hmax=Math.max(hmax,wb.gy); hmin=Math.min(hmin,wb.gy);
    }
    g2.x=sx/g2.wings.length; g2.z=sz/g2.wings.length;
    g2.w=m.w; g2.d=m.d; g2.rot=m.rot; g2.front=m.front; g2.H=m.H;
    g2.gy=groundAt(g2.x,g2.z); g2.gyMax=hmax; g2.gyMin=hmin;
  }
  D.sort(function(a,b){ return a.blk-b.blk || (parseInt(a.name)-parseInt(b.name)); });
  for(var r=0;r<D.length;r++) D[r].id=r;
  for(var s=0;s<D.length;s++) MAINID[D[s].main]=1;
  /* 매스 밑면을 발치 지면까지 내린다 — 고지대 매스 밑으로 광선이 새는 것 방지 */
  for(var bi0=0;bi0<B.length;bi0++){
    var bb0=B[bi0], cs0=wingCorners(bb0,0), low0=bb0.gy;
    for(var ci=0;ci<4;ci++){ var g0=groundAt(cs0[ci][0],cs0[ci][1]); if(g0<low0) low0=g0; }
    bb0.gyLow=low0;
  }
})();
function dongSel(){ return D[S.sel]; }
function mainBox(){ return B[dongSel().main]; }

/* ── 폴리곤 유틸 ─────────────────────────────────────── */
function polyArea(p){ var a=0; for(var i=0;i<p.length;i++){var q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1];} return Math.abs(a)/2; }
function inPoly(p,x,z){
  var c=false;
  for(var i=0;i<p.length;i++){
    var a=p[i], b=p[(i+1)%p.length];
    if(((a[1]>z)!==(b[1]>z)) && (x < (b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])) c=!c;
  }
  return c;
}
function hull(pts){
  var p=pts.slice().sort(function(a,b){return a[0]-b[0]||a[1]-b[1];});
  function cross(o,a,b){return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);}
  var lo=[],up=[],i;
  for(i=0;i<p.length;i++){ while(lo.length>=2&&cross(lo[lo.length-2],lo[lo.length-1],p[i])<=0)lo.pop(); lo.push(p[i]); }
  for(i=p.length-1;i>=0;i--){ while(up.length>=2&&cross(up[up.length-2],up[up.length-1],p[i])<=0)up.pop(); up.push(p[i]); }
  lo.pop(); up.pop();
  return lo.concat(up);
}
var SITE_AREA=Math.round(polyArea(DISTRICT));

/* 구역 내 표고 통계 */
var TERRAIN=(function(){
  var hs=[], n=DISTRICT.length, i, mn=1e9, mx=-1e9;
  for(i=0;i<n;i++){ var h=groundAt(DISTRICT[i][0],DISTRICT[i][1]); hs.push(h); mn=Math.min(mn,h); mx=Math.max(mx,h); }
  /* 격자 안쪽도 함께 */
  for(var gx=-260;gx<=780;gx+=20){
    for(var gz=-260;gz<=620;gz+=20){
      if(!inPoly(DISTRICT,gx,gz)) continue;
      var h2=groundAt(gx,gz); mn=Math.min(mn,h2); mx=Math.max(mx,h2);
    }
  }
  /* 평균 경사: 최소자승 평면 */
  var mxp=0,mzp=0,mhp=0;
  for(i=0;i<n;i++){ mxp+=DISTRICT[i][0]; mzp+=DISTRICT[i][1]; mhp+=hs[i]; }
  mxp/=n; mzp/=n; mhp/=n;
  var sxx=0,szz=0,sxz=0,shx=0,shz=0;
  for(i=0;i<n;i++){
    var dx=DISTRICT[i][0]-mxp, dz=DISTRICT[i][1]-mzp, dh=hs[i]-mhp;
    sxx+=dx*dx; szz+=dz*dz; sxz+=dx*dz; shx+=dx*dh; shz+=dz*dh;
  }
  var det=sxx*szz-sxz*sxz;
  var a=(shx*szz-shz*sxz)/det, b=(shz*sxx-shx*sxz)/det;
  var slope=Math.hypot(a,b)*100;
  var az=(Math.atan2(-a,b)*180/Math.PI+360)%360;
  return {min:mn,max:mx,relief:mx-mn,slope:slope,az:az,dx:a,dz:b};
})();

/* ── 블록 대지(근사) — 소속 동 매스의 볼록껍질 + 여유폭 ────── */
var PADS=[];
(function(){
  for(var k=0;k<BLOCKS.length;k++){
    var pts=[];
    for(var i=0;i<B.length;i++){
      var b=B[i]; if(b.blk!==k) continue;
      var cs=wingCorners(b,5);
      for(var j=0;j<4;j++) pts.push(cs[j]);
    }
    PADS.push(hull(pts));
  }
})();
/* 구역 폴리곤 밖으로 나간 꼭짓점은 중심 쪽으로 당겨 넣는다(대지 근사) */
function clampPoly(poly){
  var cx=0,cz=0,i;
  for(i=0;i<poly.length;i++){ cx+=poly[i][0]; cz+=poly[i][1]; }
  cx/=poly.length; cz/=poly.length;
  var out=[];
  for(i=0;i<poly.length;i++){
    var x=poly[i][0], z=poly[i][1];
    if(!inPoly(DISTRICT,x,z)){
      var lo=0, hi=1;
      for(var k=0;k<14;k++){
        var t=(lo+hi)/2, tx=cx+(x-cx)*t, tz=cz+(z-cz)*t;
        if(inPoly(DISTRICT,tx,tz)) hi=t; else lo=t;
      }
      x=cx+(x-cx)*hi; z=cz+(z-cz)*hi;
    }
    out.push([x,z]);
  }
  return out;
}
function wingCorners(b,pad){
  var c=Math.cos(rad(b.rot)), s=Math.sin(rad(b.rot));
  var hw=b.w/2+(pad||0), hd=b.d/2+(pad||0);
  var out=[];
  var raw=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]];
  for(var i=0;i<4;i++) out.push([b.x+raw[i][0]*c-raw[i][1]*s, b.z+raw[i][0]*s+raw[i][1]*c]);
  return out;
}

/* ══════════════════════════════════════════════════════════════════
   4. 태양 위치 (NOAA)
   ══════════════════════════════════════════════════════════════════ */
function doy(m,d){ var c=[0,31,59,90,120,151,181,212,243,273,304,334]; return c[m-1]+d; }
function sunAt(tmin){
  var s=SEASONS[S.season], n=doy(s.m,s.d), hh=tmin/60;
  var g=2*Math.PI/365*(n-1+(hh-12)/24);
  var eq=229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)
        -0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g));
  var dec=0.006918-0.399912*Math.cos(g)+0.070257*Math.sin(g)
        -0.006758*Math.cos(2*g)+0.000907*Math.sin(2*g)
        -0.002697*Math.cos(3*g)+0.00148*Math.sin(3*g);
  var toff=eq+4*LNG-60*TZ;
  var tst=tmin+toff;
  var ha=rad(tst/4-180);
  var lr=rad(LAT);
  var cosz=Math.sin(lr)*Math.sin(dec)+Math.cos(lr)*Math.cos(dec)*Math.cos(ha);
  var alt=90-Math.acos(clamp(cosz,-1,1))*180/Math.PI;
  var az=Math.atan2(Math.sin(ha), Math.cos(ha)*Math.sin(lr)-Math.tan(dec)*Math.cos(lr))*180/Math.PI+180;
  return {alt:alt, az:(az+360)%360, dec:dec};
}
function eqTime(n,hh){
  var g=2*Math.PI/365*(n-1+(hh-12)/24);
  return 229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)
        -0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g));
}
function daySpan(){
  var s=SEASONS[S.season], n=doy(s.m,s.d);
  var dec=sunAt(720).dec;
  var cosH=(Math.sin(rad(-0.833))-Math.sin(rad(LAT))*Math.sin(dec))/(Math.cos(rad(LAT))*Math.cos(dec));
  var H=Math.acos(clamp(cosH,-1,1))*180/Math.PI;
  var noon=720-(eqTime(n,12)+4*LNG-60*TZ);
  return {rise:noon-H*4, set:noon+H*4, noon:noon};
}
function hhmm(m,exact){
  m=exact?Math.round(m):Math.round(m/5)*5;
  var h=Math.floor(m/60), mm=m%60;
  return (h<10?"0":"")+h+":"+(mm<10?"0":"")+mm;
}
function ampmm(m){
  var h=Math.floor(m/60), mm=Math.round(m%60);
  if(mm===60){h++;mm=0;}
  var ap=h<12?"AM":"PM", h2=h%12; if(h2===0) h2=12;
  return ap+" "+h2+":"+(mm<10?"0":"")+mm;
}
function dur(m){
  var h=Math.floor(m/60), mm=Math.round(m%60);
  if(mm===60){h++;mm=0;}
  if(h<=0) return mm+"분";
  return (mm?h+"시간 "+mm+"분":h+"시간");
}
var DIRS=[[0,"북"],[22.5,"북북동"],[45,"북동"],[67.5,"동북동"],[90,"동"],[112.5,"동남동"],
 [135,"남동"],[157.5,"남남동"],[180,"남"],[202.5,"남남서"],[225,"남서"],[247.5,"서남서"],
 [270,"서"],[292.5,"서북서"],[315,"북서"],[337.5,"북북서"]];
function dirName(az){ if(!isFinite(az)) return "남"; var q=DIRS[Math.round(((az%360)+360)%360/22.5)%16]; return q?q[1]:"남"; }
/* v266 — 예시 호수: 층*100 + (좌·중앙·우 → 1·2·3)   예) 20층 2호 = 2002호 */
function unitNo(f,line){ return clamp(Math.round(f),1,99)*100+(clamp(line,0,2)+1); }
function unitTxt(b,f,line){ return b.short+"동 "+unitNo(f,line)+"호"; }
function sunVec(alt,az){
  var a=rad(alt), z=rad(az);
  return {x:Math.cos(a)*Math.sin(z), y:Math.sin(a), z:-Math.cos(a)*Math.cos(z)};
}

/* ══════════════════════════════════════════════════════════════════
   5. 주변 블록 · 나무 · 등고선
   ══════════════════════════════════════════════════════════════════ */
/* ══════════════════════════════════════════════════════════════════
   v272 · 주변 실제 건물 매스 — 국토교통부 건물통합정보
     출처: 브이월드 LT_C_BLDGINFO (공공 건물 데이터), 2026-12-10 조회
     범위: 구역 중심 반경 830m · 건축면적 12㎡ 이상(소형 건물 포함) → 4,317동
     (v298 — 6구역 경계를 v268 자리로 되돌린 뒤 그 자리를 다시 걸러 4,234동을 그린다)
     뺀 것: 우리 구역·서금사6구역(철거 예정) 안의 기존 건물
     값: x·z(m, 중심) w·d(m, 외곽 상자) rot(주축각 0.5°) h(높이 m — height 값,
         없으면 지상층수×3), 앞 둘은 3자리·나머지는 2자리 36진수. 도면이 아니라 근사 매스다.
   ══════════════════════════════════════════════════════════════════ */
var VLOT="0nr00n0a062s030pd00o060252030n900p050422030ku00r0p070s030nz00s0c0768060lm00s0a082k030l300u06051o030mk00v07060e030no00w09086e030nd00w0c086e030ks00y0c080k060k20100i0a8w060mx0120i0c0g0e0ke0120c085g060nk0130a071k030mc01409096e030nt0150b075y060l20150d0860030mi0160e0656030la0170d065o090kq0170d070k060lt01c0e0b1e0f0kd01c08055s030n401e0e089e030mi01f050354030mw01g07024y030hw01g0b065y030kn01g0e070s060nf01j0c085c030l101j0d070a070mp01k0c0c500d0jt01k0j0910030m801l0e0d1i0f0gs01o0t0r4a190kj01p07060u040lo01q0d0a6a060ht01r080562030kt01t09060i040ou01t0u0b02190mi01x0f078e070rq01x0u0c24030ku01z07041m030lz01z0b0a1e060mu02009077y060kh0200c096u060l40200a056w030la0220d0730060iz0230c040w030kp02409066w030mk0280b0880090s30280c0374030j10292a1k100i0l802c0c061q080f502d0d0b0y0e0g902d0f099q030lo02f0b0a3a030gm02f0f0c1y060fs02g0e0910060ma02j0c0b3w0a0ei02l0i0a100d0kp02l0c096m030ny02n0u0b02190kx02q0c076m030ls02q0e088c0a0gz02r0f0b1e030g302s0a090y0a0l402u0d066i080gj02u0c0b16030ey02u0g0e620d0hm02u04045y030le02v0b086q030lv02v07048g030fm02x0g0e100e0eg02y0f0810070di0300b0a14030km0320l0a1s0d0gw0320e0a10060fz0330b0b60070ew0360f050y070gg0370c0a14030dr0380b0a60090n103c0u0b00190l103e0k098s030ea03e0h0c0y0b0d203f0f0a5u060qj03f220k8i190es03f0f0910060fg03g0f0e0w0e0gu03g0e0910060fv03h0a0a100a0dd03j0c095w060jl03j04048k030ga03m0c095w060do03n0c085w0c0kz03n05037w030fd03r0e0810060gr03t0f0b0u0c0e603t0i0a100c0fs03t0b090w0a0kd03v0n0e740b0eo03w0g0d100c0g603z0d0866060mq0410b0382030f50430a085u060fd0450a075w060da04604040y030fo0470b0b5w060lq04a1s0x7s190dm04b08060u030gl04b0c070y0c0cj04d0o085y030g904h0b07620c0gj04j0c0812030gz04k0g0e5w0h0hg04l0f06160c0f304m0g0a0w060ht04p0907180c0jv04q0d056o070fi04s0f0b5y0c0ob04t09027s030fz04u0c07100d0o304w2e0s7e190gc04x0b080y090hs04z090990030cb04z0e055y030hd0510b0a3s030i70510h0e8y0f0oo05106059c030ez0510g0a100a0gs0520b0762060fv0550c090s030dj0551t1e5y0f0h00550c0862060g90570e080u060fd0570b0a0y070j20580o0e1i0c0hu0590b0a8w060l505b060256030eb05c08065w030gn05d090912060hj05d0b0a3u060h805f0d083w030if05f0h0b8m0d0d605h0c075y030fs05h0d0b0s060g705h0b080u060fa05j0c080s070i105j0b0a8u060gw05k0g088o060kp05k0r0d00190c505m0p085y030l405m080352030dp05o05040u030er05p0y0b620f0gh05r0c07600d0g305r0c050w080ih05r0b098m060fn05r09095u060f605r0d0910060iv05s0a0938090hp05t0c0940060gs05u0c0810030i405u0d088m060hd05x0d0a8w060g005z0f0b0i030io05z090738060lk0610n0k000c0fl0620c0c62060bb06305039u030gc0630d0a5y060f30640e080q030i30640a080o030h40640b0a5y030dz06405045s030hs0650b090c030d006707049y030gn0670c0b12030e006808050m030ir068090780060he0690c0a660709c0690c091i0608y0690l0c68060ej06b0e080w070f306d0d090w030fh06e0c0912030ii06e0k081s030ft06e0d095y0709p06f0b091e060g706h0c0a12030gi06j0c0b0k060ar06j0a08520609806j0a091k060b106j0a0752060ba06k0b0756030bw06k0909000c0c906l090852060ab06l0f096i0909z06l0d096k060d406o0y09040c0bl06o0g0952060gx06p08070g0c0h806p0a0a5a0609j06p0a0a1k0608806q0e071k090ds06q0c0c52090e306r0f0950090eg06r0c0b52060ap06u0d0700060bx06u0c0804060id06u1a0m0s0c0b506v0g060a060ca06v0a08020609s06w0b091w060g806y07035g030jm07006034q030880710a080i0608v0710h0c5k090990720c0a1y060kg0721f0b00190dr0730a0702060ak0740a0902060ax0740b0a00060b80740a09000607s0740i097a0e0bx0750b0902070ca0750b0802060bk0750a0804060a30770g0b520c0ec0770s0d04060d2079120a040c08407a0e070q060dq07c0a09020609k07d0f096u060b807f0a0904060bx07f0b0a04060aw07f090952060ak07g0b0a02060ca07g0b0954060bk07g0a09040608u07h0b0a0i0807w07j0g089a0909q07k0e0a5k070a207m0d0a020607c07m0l087a0e0ei07m0g06020309707n0d0b1u0808p07q0g085e060ft07s1f0b00190dx07s0l0c520608007s0l0a9a0608v07t09045c030d407t140c020c0au07u0v05020907l07v0f084a030bp07v0p0500090jy07v0m0e4w090c807v0c06040c07107w09028y0307d07z0c09460608z07z0b0a7c060cd0820k0404030720830c0c42030cx0850k0704030c2087060654030800870l067g060bv087060402030ce0890i09020908r08a0d0c9s060f608c050350030ad08c0l072i0f0hy08e1g0b001907h08f0g084k0307q08h0f084g0c07608i0d0b4g030cu08k2i0j040i15408o05041a0308z08o08047k0307i08q09077k0307408r0c03280309z08s1m0b2k0f0ct08w0c0502030bq08z060554030ei08z1a0q560306n0920z0y2a0f0t60930b049c030sz0960603900308b0960c087e0607p0971j0c7c0c0g50991r0b001909k09b1l0b2k0f15809c05032q0308209f0b087e0610509f0d090c0305r09h0e077a0310j09h0k0936030jl09h0s0e00190zv09i09075a0308i09l0g097i0610f09l0c095a030b009m100d54090zc09m08032i0310m09n080558030ym09n0a0432030zu09p0703040307u09p0d087g060z809s0i0b2g0610509t0e08080315z09u06046a030yr09u05043g030zn09u06041g0308309w06047s0310g09z08080c030750a20k082c0c0xc0a60f0426061090a8140b140607o0a90j0h4c0f06r0a90a0a260607e0aa090976030ap0ae120c240c0zx0ah0c082g060850ai06053q0305f0ak170q7c0310c0am0d0616030720an0w0c000f1040ap0b098a0615u0ap0a071g030io0aq0s0e02190890ar0e094c0c10l0as0b078q060ga0as1l0f021904l0at0a072e0609j0at2r0d2c131160at0b098e060xe0aw0i032e031090ax0b078g060zh0ay0n0a6g0d04o0ay06046e030z80b00c026a030zs0b00d0c3m060y00b30n0i2e0611g0b40e0c8e0908c0b40c0a02090750b51l0o000f10x0b60k0c3g0610g0b80b098e030yz0ba06038o030zy0bb0d098k031720bc07051g030e00bf07064o0308d0bf0e0900090z50bf0h0882060zm0bg0c078s060vi0bg0c04780311z0bi0e08320811l0bi0d098i0610l0bi0c098i030vn0bi0707280313v0bi0f054m0313m0bj0d0d9k060em0bj0w0d6s0d1030bk0c088q061130bk0d078e060d00bl0j0a1e0d0xz0bl1a0f2e0l0bu0bl06044q030ch0bn0i0d7e0e0zr0bp0a078o060z80bp0b087y0611r0bp0c088e030we0bq0c057e0309b0bq0m082e030vg0br0g097g0310q0br0c088i030900br0d0c4k0a0990bs04049e0312a0bs0e0820060f40bt0v0e6o0c1180bu0e088k0608b0bu0g0d520e10b0bv0b093k060dk0bv0i0b1o0c0ze0bw0b087y060aw0bx0k0c7k0f0990bz0a0344030u60bz050328030720bz1l0c000f12i0bz0b078g030cu0bz0h0b1k0d0fo0c00j0a6m0b1020c10d083o0610w0c10c078i0611x0c10d078k060940c108059c030tz0c104037q0308o0c10k0b4g0d0630c206027k0305a0c20s0d2a0311e0c30f088k0613j0c30j0b0o0d0c00c30d092u0i09p0c40h0726030ba0c40d0a2o060zt0c40b093m060u60c40a0a2k090tm0c407044g0312o0c50d06880610d0c60b088q060fz0c60j0a6q0b0af0c605023w030am0c80b079a0608y0c80b04540309b0c80b0358030dc0c90h0c1k0e0b30c90a082i030960c9080752030zf0c90a092q061230c90d078i061100c90e078m060ut0ca06037k030tc0ca0j0f9m080e40ca0j0e6i0909p0ca0f090o0311i0cb0e088g030jz0cc1x0l4a190gu0cc0s0e00190ck0cd08030g030eu0cd0b021i031020ce0c068o0708h0cf0g0840060cb0cf0704700310h0cf0b088m0311l0cg0h0c3g0i0430cg1k0d7c031290cg0c088c060z80cg0a0a7e0612w0ch0g090s0c0fk0ch0o0b1q080ar0ch0b0a90061350ci100d0s0c0930ci0e0802030ed0ci05036y0314e0cj0o0c1c0909n0cj0f090q031150cj0e088m060zj0ck0e087i060af0ck0d074g060a30ck0f0b9e060eq0cl0g0b6q090po0cm0c079m050bn0cm0c074o031070cm0a098o0306y0cn2b0c000f0uu0cn07057i030bf0cn0c064o030t10co0l0c7i0a0rt0co0n0i8g060yy0co0b067o0613x0cp09086e060qh0cp0f0c9g0811f0cp0b098k030b00cq0c0b9o0310m0cq0c0990030l50cq060200030ic0cr190g52090q70cr09044i030tn0cr0v0h7i090up0cs07052i030zs0ct0e097k0912f0ct09080i090z50ct0b077k060960cu0d079w060el0cu0a051o031080cv060326031250cv08059a0909m0cw0a079y061160cw0a088g090yq0cw0c067i0611v0cx08073w060ac0cx07040a031410cx0b0b28060bt0cy0g0d4k0c0a30cz0b08020612n0cz0c075k060ex0cz0o0a6q090v20cz0k0f2g060ff0cz0h096y0c0zz0d00f087m061770d00b050i030b10d00c089o030bg0d00c094m0612y0d10e075k060aq0d20f084o0611n0d209068e0a0uf0d309087o061240d308069s070df0d31i0b1e0f0yw0d30b067i0604s0d30p097c0312c0d408065g0609b0d40c0a4u0614s0d50a04300308m0d50e0d7w0814l0d60c0636030910d60b0850070ad0d60a084s060yh0d60c077m0609m0d60a079w061470d607057q0311e0d7090784061380d70l095m0c0zf0d80d0c7i060uk0d809077q0310p0d80d08940a11t0d809058g070a20d90b069y0613i0d90l095o0c0sx0d905044c031510d90c07040410g0d9060540030vc0d9050578030u80da07072i0607j0da0r0d9y090640db1w0c020f10b0dc09082g030b20dc0c099s060370dc040420030860dc0b078q0915c0dd090754070rp0dd0c0254030ym0dd0b077i0604y0de0a09040313u0de0h0c600e12j0de0b095m060y70de0b087g060bk0de0d099m080ud0df07077g030f50df0e08740c1870df090582030us0df08077m0312b0df09065m0612u0dg0a0a5o060aq0dg0a089q060zn0dg0e087i0703a0dg06036w0314m0dg0h067e030en0dg0a072u070320dg0c052i060u20dh07077k030ec0dh0b0a84030z20dh0e077g0611c0dh09063i071210di0b093g030aa0dj0b079m0610g0dj0a077k0314j0dj09057i0303g0dj08071s030td0dj0b087u060pm0dj0704020307y0dj0e053q060pr0dj040352030s60dk0u0s000j0se0dk0s0e50061500dk0c0704040ux0dl08077m060880dl0a078u060ye0dl0a077g030900dm0a0a9s070z90dm0a067k061460dm0e0a1u060ul0dm08072k0311s0dm0a0638070u70dm08077g0609z0dm0a08500715f0dm0f08040408p0dn0b0b9w0609d0dn0d0950060b30dn0a089o0609o0dn0e0b4y060o30dn050450030nz0dn05034y0310s0dn0k0b7i0f07m0dn0h08140a03a0do0a0794030rz0do0g09020f02y0do0b061q030tw0do0c082o0612l0do0e0600030zs0dp0c057m090bl0dp0d0a9m0617t0dp0i0f7q030ew0dp0c0934060ar0dq0c089q060xx0dq0b087o0603q0dq0b070q0911j0dq0b058c0708e0dr0504560314q0dr0a087i040ab0dr0b089m0606k0ds0l0702060ur0ds08072g0303z0ds09075q030zz0ds0c057i060uf0ds08072k0305m0ds0c089y090550dt0j07080a05z0dt0b0704090em0dt0b084a031340dt0j0f0e060490dt0d070a0617x0dt0l067s030pb0dt3y0h000c0gu0du190b00190ec0du0c074i0312a0du0a05040311z0du0a0604070fk0du0t0b1q030lg0du2t14500304l0du0a095a0603d0du0e088s0302w0du09071w0307y0du06050e030tp0dv0c082k060v70dv0f082g030880dw0e060k060zg0dw0c0c2a0f0u50dw0a072i061470dw0e08080912m0dw0a0700061590dw0a084e060720dw09070y061050dw0c077e070y20dw0a077i0614z0dx0c094k0611l0dx0e047w070yo0dx0d097g0a0vz0dx06022a030l00dx0i0850080bv0dx160o4m0f09z0dy0c0b4u0608n0dy0c0c5q031660dy0i0b4k0f15k0dy0b094i060uk0dy08072g030uy0dz08082k061120dz0h0c7g0h07c0dz0b0810060ry0dz0c089y030df0e01j0a1c0f0as0e00b089u060b40e00b089q081880e00n0c2y080f40e00b093o060fc0e0070336030xs0e00e062k0613q0e10g0e5m0d0330e10c05700308y0e10c0a5u060bm0e10d0b9m061850e10g0a7i030tj0e10b082k0603h0e207073s0309b0e20f0a5o0603s0e20f090k060ty0e20a072e0604t0e20b089q0718a0e20n0c2k030ac0e20b0a9q061090e30b09020302r0e30c06780302x0e3050428030zo0e30d057g0906q0e308074w0806h0e30c0a9s060q20e405049w030i50e4070750030oa0e40504000317d0e40g0b2i030v30e408077i060sa0e505037w030us0e508077k0605a0e50c0a4y060vj0e60a072i0603a0e609072k030yv0e60b087i060xg0e60f067k0605r0e60b07500612i0e60c09040611r0e60e099w060610e60908080609m0e60b0a0m0d0ue0e60a092i060400e60a095m0314r0e60b0a2a0605j0e70b0750060zu0e70d087i031490e70j0708090yg0e70b0a2g031240e70a0704080en0e70b094i0310g0e70b0b7g060td0e80c062i060as0e80a079q0607r0e80f09160304g0e9090558070b50e90b079s060480e908070e0702v0e90906780303k0e905042q031330e90a085k030ed0e90b094q0318h0e90h0b7g0604q0e909050a030tr0ea0a082g060p60ea0f08540312s0ea0c095y060fd0ea0e084q030ux0ea08067i030340eb09062k030fn0eb0a080g0315l0eb09094a060xn0eb0b087g060520eb0b0a9g060a00ec0e0c4y060860ec090962090710ec090652060rv0ec0a0954060vc0ec0a072i060790ec0a07540606i0ec0a0808061570ec0b0a9e061010ed0b067k0303d0ed0a077s0306s0ed09079y060vr0ed0a072g060uo0ee0c072c060yo0ee09087k0602x0ee07048c030y90ee0b092k030z70ee0a097i0908h0ef09081a090f20ef0a089g0311q0ef0f068w060ad0eg0f0a4u060tm0eg0b062i061470eg0g08060603w0eg0b0910031230eg0b060c0611d0eg0b092k060s90eg0m087e0910o0eh0e077i0903l0eh0i077u0312g0eh0b0706060id0eh0t0l4y0e09y0ei07030u0305t0ei0c064u030650ei0c074y030xd0ei09072e0613o0ej0i099s060360ej080730030fm0ej09070i0304p0ej0a070g0605z0ej0a054w030v50ek0b072k0617b0ek0m0h7y0e0vl0ek0a072g060fz0ek0i0d400e05k0ek0c0904030480ek0d090a0717x0ek0c087k031090ek0b077g060rv0el090702030o30el06044w030ep0el0e0946030yy0el0a087k031500el0d07060916b0el0i0b4k0f0ec0em0a099s0303r0em08052e030zg0em0b0a2g090au0em0d0b000c06j0em080756030530en0d069o030yg0en0a087k030sy0en0b0a2i0315p0en0a084e060b70en0e0c4q0612r0en0a080u0617b0en0m0h7k0606q0en0a05580310v0en0e087i0914k0en0f084w060x60en0c072o060fa0eo0i078y060y00eo0c0b7i060780eo0b0756060w10eo0a092g0617s0ep09032o030uy0ep0b092i0315e0ep0d061m0606y0ep0a080g030u70eq0m0i7g0e03m0eq07067a031440eq0f070e060cp0eq0a024q030ve0eq09082g060t60er06052i0304i0er09065a031260er0a0608060jz0er1y0k5q1911p0er0a097i0618q0es0a09620612g0es08085a0610f0es0c077g0608e0es0b080i060fl0es09080m031120et0d077e060yq0et0a077e0605k0et0i0a04030so0eu08087m0906g0eu0b0408030z80eu0a082c091860eu0f0d2y030610eu0f089s060bq0eu0f0d9s0c0t90ev06027m030t20ev04042o060c50ev0d0c4q0f0vt0ev0b072e0613u0ev0d074y0613k0ev0d0850060ur0ev09082k060wy0ew0f0c2k0c0y80ew0b097e0614x0ew0a0858090ru0ew0f09540c17m0ew0c097i031580ew0b071m060f90ex0e0794060di0ey140a1e0f12n0ey0c075w060sx0ey08077i0310l0ey0d077g0612v0ey0a075s060wb0ez0a097g0604b0ez08076s040xn0ez0c087k0c0et0ez0b08480603v0ez0c051e030v90ez0a092k070zu0f00a0a2g0b1180f00e077k0606u0f009080a0312c0f00a050i030910f006035y0314j0f109080e030yk0f10a082g0607x0f1120u5e0i1200f109090c030eg0f10d0a92060g20f20l098m0e0sk0f20a072i060yz0f20b082g061450f20d090u090750f20b080o061370f30g0956060y50f306052e030n70f31o0a62090fk0f30a0954030d20f40504240310s0f40d087g030vl0f40b082c061540f50c081i061900f60c0b7o060v10f60b082k060xy0f60a092g0618f0f60g0d2u0317v0f70k0b2w030st0f70b077m090ny0f80l0650031020f80a077e060w40f80c092i060f90f80b0998060r80f8070552030wo0f80c062i060zm0f80c092g0612a0f80a085a0311j0f80b087e0e0t70f90t077g0f05g0f90i090a080670f90g089c0315h0f90h076m0615u0f90l0i52030yc0f909097k0717t0fa0c022y030ys0fa0a082g0910y0fb0d077k060ie0fb0m0k020h0xb0fb0c087k060tj0fb0f0b7g060ev0fb0806920a0h50fb0s0e021912j0fc0a085w060vd0fc0b092k030500fc0b0564040uw0fc0b092g030el0fd0a09940612t0fe0a085q060vx0ff0b082e0611q0ff0a097i080we0ff0c0a7g0617m0ff120f2w0314z0ff0a0a4w060zf0ff0c082o060g60fg0o0a8m0e14o0fg0a094u061150fg0g067i060zu0fg0a092k0613p0fg0i0d040c1090fh0e0a7i060xo0fh08077e060yj0fh08077g0705k0fi08070g030ea0fi0b08460608u0fi05045c030up0fj0c072i0311f0fj0b072m060v60fk0b082i030tu0fk0f0b7k030t70fk0b067k0617p0fk0s0g2w0314b0fk0d069w060b20fk0k070e0i0270fl0r0d120x17g0fl0a053m030y80fl0i0a2i030dy0fl06028m0317a0fl06053y030ff0fm0h0b900c0f10fm0a0742031280fm0d07540611r0fn0b0702030bh0fn09060g031300fn0e0a600c0vp0fo0b0a2i030zn0fo09082e030xi0fo09062k060z70fo0c092g030w60fo0b092g030d90fp0c092s030te0fp09077k0610i0fp0d097g070zy0fq0a067i060dy0fq0a078o090et0fq0a0840030x50fr0m072k0d1190fr0a062e0a0uz0fs0c092k031560fs0f079y0617l0fs06032y0314q0fs0c089u060al0fs0c085g0314b0ft0e069y061880fu0e097s030ny0fu0a0750030tk0fu09077g0613y0fu0d072y060ar0fv09045e030wv0fv0b082k060vi0fv0b092k061040fv0a067k080u70fv0b087i0c11s0fv0c06040603v0fv1h0i18120g70fw0g0g8o0d0zf0fw09097i0617d0fw0f0540090yz0fw0c0a2e060eg0fx0b0894061690fx0h0b4y090f50fx0a0834060vz0fx0d092c060dj0fz0e068y080fn0fz0b092s0613n0fz0b09720610a0g00b067i060f10g00c0432030e40g10a08900313a0g10f076q060xu0g10j0f7i0i0y50g10b086m030au0g1320j0g0311k0g20c062g070zm0g20b067e060uc0g20b077k0317y0g20d097q030wu0g20m0g2k0614b0g30e079y060ta0g40b0a2i0c0yr0g40c072k060vr0g50d082e060z70g50b097m0610s0g60m0a7e0916o0g60c0b400b0uk0g609087g030eg0g60e088o030ds0g70h098m060zs0g70b077e060vc0g704037i0318x0g80f0c2q0c11t0g80c0852060u20g80e082i0602w0g80p0c180b1530g80z0c9y0917s0g809042y0313x0g80b065s060wf0g90a082i060fx0g90b086o060xc0ga0e097c070ky0ga0g099m0313g0ga0c0a38060la0gb04040c030ce0gb0c055e030zg0gb0b092c0614c0gc0f0700060e30gc0a058w0312z0gd0d09800c0yi0gd0b092k060g60gd080622030zz0gd0a077g060vk0gd0c062g091690gd0d0a00060tv0gd0e062g060yy0ge0a097g030uc0ge09067g0617j0gf04048i0312e0gf09099a060dx0gf07042i030230gg130c14090uu0gg0b092c0312p0gg0b084e0618j0gg0c087m070xp0gg07032k030w80gh0a082c0611b0gh0f0b2e0c0ed0gh0e088w030wn0gh08087g060le0gi230q9o060xk0gi0e0c7g041980gj0f087g030z90gj0a0a2i0605g0gj1g0i18140x40gj0a072i061380gk0a087q060zp0gk0a072m060fr0gk0a076o060np0gk0z0x7k030u60gk08072u060ph0gl0b07780619b0gl0g0g7i0613o0gl0c0932060y90gm0c082k070yq0gm0b0a2k030ej0gm0404280314d0gm0b0a4y0618r0gm0a087g090op0gm0a08780602u0gm0a0966061260gm0f062g0c16m0gm0a0a400f0un0gn0b092c061430go0a0a4w060wg0go09087o061120gp0f092i060v40gp0c072i060ih0gp0s0e7s190u10gp0a062o0312v0gp0a0a2k060g20gp0j0a6s091080gq09062i0710k0gq0i082i090ox0gq0j087c060wx0gq09092i030360gq0b0a12060er0gq05031g030zi0gr0b072k060z00gr0b087i0613f0gr09082q060xd0gs0b072g0611m0gs0c097g091530gs0x0f9y090og0gs09072a060gg0gt0d0866090hh0gt0s0e7s190pa0gt0a092g030fk0gu0a081k070d90gu0g0f660a0yi0gu0a082g0609c0gu1h0m5g060w40gu0i082g080y00gv0c082i060uf0gv0b092i060uw0gw0b0a2g0314o0gw0e0b5a061880gw0c057g061010gw07062i030mu0gw0e064a0319n0gx0c077g0302q0gx090860061690gx0b095i030n00gx0g0648031900gx0e0c2g090wq0gy0a082k0610h0gy0a092g0301u0gy110d12091340gy0a0a7q060za0gy0b082g060ki0gz06044k0317v0gz0k057g0b0vf0gz0b072g061480gz0g079u0610u0gz0c097i0615q0gz0b080k050x50gz09097i0e13s0h00d074c0612o0h00n0b2g090dp0h00e0766060yr0h10b097i0618d0h10b077g030340h20a08160611d0h209097i090oo0h20a0960090xt0h20b072e090p10h30c092i060oc0h30a070s0609t0h307035i0313l0h30a073q090y80h30a087e060zw0h40a092g030ft0h40e0c6s090un0h40a0a2k060x00h409042g0315a0h50d060o0317z0h50b067m061210h50f0a2i0810b0h508072i030kj0h506032i0316h0h60g0e5u0c0gi0h60c097e0618k0h70e077i060wh0h70a082q060v70h80b092i061390h80b0788060eo0h808066o031130h80b0a7k080ks0h80v0a2k060z00h90c092g0619c0h90d067i0911u0h90c052m0302n0h90a0a68060vp0ha0b072k0f0et0ha06036o030g80ha07067g0910j0ha0c097g060eg0ha06051q030xp0ha09052g030yh0hb0a097e060480hb1h0j60141840hb0e067k031480hb0b089m0601o0hb0g08100318r0hc0c077g0317f0hc0e057g030gp0hc0c0772031050hc0a092g060uf0hc0b0a7i030wt0hc0h097c0915e0hd05045i030gs0hd0e0d20090ex0hd08061w030e10he0d0d1y060xz0he0e087e0311p0he0a072g030fy0he0d0920060zm0he0a082k0302z0hf0b0b10060js0hf0j0f2g090vh0hf0c092k0612z0hf08057q061520hf080656030gc0hf080776030dk0hg0f086a080uz0hg0b092g060zj0hg0a062g0913v0hh0e0a4e0a0g20hh080674060eb0hh07061u0717k0hi0c07760c0d40hi0f075s060kv0hi06022k030y80hi0b057g0815d0hi08055s030yp0hi0b0a7g060i40hj0a092s0619p0hj0a077m030eu0hj07071w0d1780hj08053a041010hk06047k030w00hk0a082e0e10t0hk0c0a7i0a13m0hk0c084c081580hk0504560318d0hl0c0b2a090g80hl0807700614l0hl0i0b040k0ds0hl0c09640610b0hl0c097i070ej0hl08071s0a0va0hm0b092c030gg0hm0g0672060gz0hm0f06760911h0hm0b092i0311x0hn0a092g030yd0hn0b087i030xj0hn0l0j7g0j0e80hn08061y0c1910hn0e0c7i0a0f00hn07071u0717q0hn0e077g030zc0hn0b072k0705y0ho080466030ur0ho0c092g071390ho0g082c0c19v0ho09067k061480ho0c0852060zt0ho0a097k070230ho0b0a0c0614t0ho06035e0301p0hq0a0a0m060h60hq090670090ep0hq0807200901d0hq0b0958090ge0hq080770060hu0hq0b092u060gn0hq0g0674060f60hr070620070ef0hr07071w090ib0hr0b0a7o0316k0hr0c099g0f0ho0hr05042w030vr0hr0c092e060y00hs0a072m060h40hs0g06720914k0hs06050k030d10hs05030y030at0hs080402030df0hs0a086a0610i0hs0d077q060gw0ht070670090yj0ht0a057g0617y0ht0c067i060hd0hu080578030v30hu0c082a030ev0hu07071w0a17h0hu0g0728060gk0hu08066y0611p0hu0a092e030wa0hv0b092m0f1190hv0a092i0302x0hv0a051k0414h0hv09030m040el0hv08061y0603b0hw06068c031000hw0f097k060fc0hw08071w030d00hw0e0566030z40hw0b082k0618p0hw0d077c090zk0hx09097m060gr0hy07066y0a19a0hy0b077m060e40hy0i0d1u0a0f20hy08071w091210hy0c097e060hj0hy070774030vj0hz0c092k060dr0hz0b061e070ea0hz08071s090h80i0070672091830i00c077g060es0i007071u061600i00e0652060fj0i007071y0a0i10i00c0a7q0606i0i01n0j6a1413m0i00c072i0c0y90i00a082e060kd0i00m0g2i0918v0i10b077g060220i10a095e0601m0i10a080e061670i10b0752060xq0i20b082k060gx0i2080672060eh0i2070720090f80i207071w091480i30c0c0y0611i0i30a092i030db0i309086m0316l0i30c089m0601a0i30c0b5k0615o0i30c0b460e19g0i40b087k030ey0i408071y090w00i40a092k0e0fq0i408071w090yw0i50b082c0a1730i50k0b8e0f1080i50c097m061100i50d0c7i080zr0i50a072m060zc0i609087m0a0h40i6080670091310i60d0c7i061290i60c097g060ff0i607061u060en0i708071u0c1920i70c067i060hb0i70g06700915c0i80a083m060vb0i80b0a2g060f40i807071y060m10i80907580308c0i8080666030ed0i80807220c0dl0i80a091w060iw0i9180p7q0f0hl0i90807280619m0i90b067k0611c0i909052i030mc0i90c075o0311q0i90d097g060xy0ia0a087e060vr0ia0c092k030ls0ia0d0852030ia0ia0e0a7w060xk0ia0b072k0e0fl0ib08061u060fz0ib08071w060et0ib08071w0309u0ic04034i030fb0ic07061y0901n0ic0d080e0613z0ic0e092g030yp0ic0c092k061970ic0b077i060hr0ic080676030200id09090m060ej0id07071u0d0zh0id0a087g030vk0id0b060m0316n0id0c099s060d70id0a096m071530id0b0834061180id08042g0308v0id07061k030z40id09082g0a19t0id0d077i061680ie09099y030ao0ie0804040309o0ie09069g030ll0ie090708030m90ie0l095i030ld0ie0t0g8m0f0zz0ie0a082i0908j0ie0a0766030970ie09031q0318k0if0k0a2g0c0dx0if0b09200910r0if0b0b7i070g60if07071w090af0if0706020313a0if0d097e060f00if08071w0a15y0if0d0850060a70if0a059y030hg0if070620060wu0if0u0b2i030fh0ig08071w0617s0ih0i062i060ep0ih08071y0312t0ih0c092i0809t0ih0a039e030hz0ih07062c0311x0ih0c097k0315m0ih0b0758070lz0ih0b065o060fv0ih0807220615f0ih0b087m0301e0ii0b091o0311g0ii0b087i050e50ij0707200609m0ij04039e030960ij09041q030dg0ij0a081w030hm0ij080770070gc0ij08061y0c0xs0ij09072o0c0f60ij07061y0919y0ij0b067k0614v0ik0c0a320319e0ik0d0a7o0613k0ik05052k030zr0il0a072e030530il1x0j181417m0il0k062i030yx0il0a097m030ew0il08071u0608s0il0e081g030dt0il08051u030z90il0b097e030at0il0k0a080317a0il09087o0609f0im08070s030i40im07057c030yf0im0c082i090g10im070620030a60im09089y0309v0im0a079c030ae0im0807500311b0in06022m030ht0in080774060ec0in0807240601p0in0a081q030fq0in080720080gi0in06061y090fc0in07071s0c10y0in0d087g061690in0c099q030d10io0c086a031890io0p092g0c0e10ip08071w091a30ip0d087i030f20ip07071w091310iq0b0b7e031580iq0b082i030jc0iq0k096q0a0g70iq070620030dp0iq09071u0a14n0ir0c07120702h0ir1r0u6q1k0go0ir0705720a0fx0is08071y080ei0is080720061700is0a092g030hz0is0807760317i0is09082m0319p0is0b087m0311p0it0a097i080i70it0d0670060db0it0b096w0309i0it0j060i030e70it070622090180it0a0a6k030f80it07071u0a12p0it0n082g061160it0c097i0308z0iu050366030fm0iu08061y030zj0iu0b082e090an0iu0c0b580309x0iu07074q030a60iu0906000315y0iu0b0b4y0c0ge0iu0706220a0yo0iu0b087g090ae0iv070654030y50iv0b082e0f0dw0iv08061y030z10iv0a097g0810h0iv0j0c2i0e0g30iv070570030gu0iw06056w031910iw0k0b2i0c15i0iw0g087m030ep0iw08071w061800iw09092k0601m0iw0c0a1m0309a0ix070416030j20ix07041u030cx0ix0b086e0316m0iy0c067q060ee0iy07071s090ic0iy0c0674060gk0iy060670030gy0iy06056w030ft0iy07061w060do0iy0b051w030ci0iz170d640d0bf0iz06045w030jv0iz0h0a1c0c09j0iz090400030fi0iz07076s091060iz0a082o031500j00f0a2k0d0e30j008071y0919u0j00c067k030ga0j0070774090ev0j007061y0a0h30j0060572061780j00b0a2k030bm0j10a046m030x20j10e0a7k0611e0j10c087m060d40j20a056y030av0j2080706030ek0j207071s060gp0j20807200a17q0j20c092k060ac0j20c08000312j0j20j0c2k090fz0j308061y090e80j3070372030120j30a0a6k070zb0j30b072m080b90j305045u030ye0j30a082e0a1710j307042a030ig0j4090770060ae0j4070700030yt0j40a097i080am0j4090700030di0j4070520060fo0j407071y0c0gg0j4070772060f10j40706260c16q0j40b077i030be0j409065w030dy0j50c071w0610v0j50e097k030eb0j507046y091a00j50c067k0601g0j50b091m030d80j50a056y031870j50b082k030j10j60c0920060er0j6080724091250j60f092e0319c0j60d067k080hb0j607071y090g50j707061y0c15l0j70d097u030gw0j7080720060im0j70807780910e0j80a082k060zx0j80a082m0616b0j80d092k0c0fv0j808071w0c18r0j80i0b2g0c17h0j809097k060as0j8050400030cs0j80a056c030wr0j908057g0316w0j90c067k030gn0j9090622090b70ja090414030ap0ja0e0406030e60ja08071u091a50ja0d067g070fb0ja07071w0a09t0ja06030u030ex0ja07076u070hh0jb08061y0a0gc0jb0806200c15a0jb0c082q061330jb0c0a2i0g0de0jb09086s060jp0jb0h0b18090z20jb0b082i070du0jb08061u060el0jc0a061u061140jc0b087i060bf0jc05050s0306x0jc1g0i18140dh0jc0f071y060g10jc07071y0a14h0jc0k0g640b0aj0jc0a089y0312g0jc09032e030h70jd08061w061820jd0e082i0619g0jd0c067i0601b0jd09091m031730jd0d077i060ym0jd08052o0a0gt0jd060570070b40jd070410030cz0je0a0872030iv0je0e08200609j0je08062q030av0je0c095m030bl0je070414030ww0jf0b0a7g060fh0jf07071w030990jf0a070e030zq0jf0a082m0315d0jf06063m030gi0jf070722060ho0jf07071m030xv0jf0o0b2g0c12v0jf06057u030ix0jg08071y0610p0jg0f0a2i0612d0jg09062e031060jg09082i060be0jg0d040o030f70jg08076w0616m0jg0a072g031630jg0c092g0c0g80jg07071w080e10jg07071w060et0jh070770070hd0jh07071y0c1910jh0d067i0619m0ji0e077k060ei0ji07066u0810v0ji06042g030h30ji07071u060dr0ji070770090a10jj08060a030bw0jj05040e030yv0jj0b082m060b20jj08065s030fo0jj08071y090hu0jj07061u0a0xk0jj0c072g060go0jj07061y091790jj0c077m060cn0jk0906680610g0jk09082k0309r0jk08060u030db0jk0e071y090e80jk06061y0612w0jl0a092i030fd0jl07071s0c14t0jl0b086w0g1260jl0c0a2e0317t0jl0c0a2k090ge0jl08071w090ba0jm09075u030ag0jm07065q030hj0jm070770060eo0jm0907220a0zz0jm0a072g030dx0jm08071w090150jn0b0b1q060f20jn07061y090am0jn07065o031970jn0c067m060h90jn07061u0b0jg0jn0e0b1e0c19t0jn0d067i060fv0jo0707200d0i00jo07071s090cu0jo0b0964030au0jp08070o030ee0jp07051y0616t0jp0b082i060fk0jp08071u0316c0jp0d0b7k0617g0jp0c077i060gl0jp0606700618m0jp0e092i0813j0jq0h0d66060dj0jq080620030gy0jq08061y0c1510jq0b092e060xc0jq0a072m060bk0jq0d0816030b00jq07045q030hq0jq07071y060a20jq0a099y0315s0jr0c0a2i0c0d50jr0a091k031420jr0d0d0m090f80jr07066u070e40jr07076w060hf0js07066y060g10js07071u0c0i60js07071u0919d0js0c067k060dn0js08071u030ai0js09040k030bo0jt08055k030ey0jt07066s080ek0jt07061y0a0e70jt0d071w0619x0jt0c077e030fq0ju07071w060ci0ju0b061q030h40ju06061s0909u0ju0907940312k0ju0e0c2g0f1070ju0a087m060bx0ju0d060i0310n0ju0c082m0a0hw0ju07076u090z90jv0b0a7i060y70jv0f0a7k0c0zq0jv0b0a2g0305q0jv0y0j66140ff0jv09071u0a0c80jv09075q0311d0jw0c062m0a18c0jw0d097k0600z0jw0c0a1s0814g0jw0e0866060g70jw07061w0c0gu0jw08061y060du0jw07066u090dc0jw050434030xk0jw08087k060x50jw0a082g0617m0jx0d087m060b40jx06040o030hn0jx0b061w030f40jx080620090ah0jx09050g030ce0jx0706560316j0jx0b087m060cr0jy0a060u030fx0jy07076w071730jy0b092g0609p0jy0a06300319i0jy0d067m060aq0jy08065i030hb0jy08061w071a50jy0c067g060eg0jz08071w0c0eu0jz08061u061620jz0c0a7i060i10k007061u070dz0k007071w030fl0k0070670090gd0k007061u0a09z0k00b069i030b40k0070756030ay0k00705540313u0k006025i030dn0k109071s0318t0k10g087g030h00k107061w090br0k1070600030bk0k1060552030ht0k107046s090yd0k10e067m030g30k106061u0c10e0k10a087k060d80k108033m030fb0k108061u090y00k20c042i0304f0k2210j1c140in0k207051q090h40k20e071w090hi0k208061w070bz0k30806080314r0k30e0e6c0d0ak0k30d050k030xr0k309087e0619q0k30b097e060xc0k40b097i060fs0k408071u0712h0k405042c030cr0k40b059i030e60k407071s070zi0k40c097i080hy0k407071u0a0c60k508070w030zz0k509097k0a0f20k50b061y0c0d40k50b073i030j30k507061y031900k50e077g030dv0k507076u0611a0k50l092g0d0cf0k606046w030fi0k608071w0718h0k609087g060eq0k607061w090g90k607071s091820k60d0a7e061ad0k70d067i060ho0k707076w090it0k707071w0916v0k70a092i0617a0k70b097g080bd0k7060452030ij0k808066o060av0k80807060309v0k808071g030ec0k806066u0616a0k80a0a2m060cv0k809077c030b40k80b0704030hd0k808071w0c0fz0k808071w0b0ev0k90j071u0c0ak0k90a0506030yn0k90e077g0c1350k90c0b2e0e0ck0k907042a0315l0k90m092i0b0f70k907061u090a60k9090700030fo0ka07061y0a02t0ka0b070m030e00ka09076q0610y0ka0c092i0d0cz0ka0h08240319u0ka0c067g060gt0kb0807200a0hu0kb07076s060bk0kb0a0454030fc0kb0b061y091950kb0b067g060bq0kc090754030xj0kc0b087i060zq0kc0b097k060iy0kc04036w060y10kc0a092g030di0kc0k0b26060hk0kd08051q070ce0kd09051m030bz0kd0a085e030g50kd07076u061890ke0b097m060ie0ke0605200313f0ke0k085c060e70ke0a086o090fv0ke08061y090yv0kf0b0a7g060b20kf090408030bc0kf080702030gz0kf08061y060en0kg0e071y061710kg0b0a7i031a20kg0c067m060aj0kg090802030cq0kh08072e030gp0kh07061u030fk0kh07071w0618u0kh0e082e060in0kh0d086w0c0at0kh0808580316k0kh0b092k090hq0kh07061u061380kh06035a031170ki0a087i0617r0ki0c097i070iv0ki08071s0915c0ki0o082g0c0g10ki08061w090yc0ki0b0a7e061330kj0a095g0319e0kj0e0e2i050er0kj07061w060bp0kj06065i0318h0kj0f077k060fb0kj0j061w090eg0kj07066w090h60kk07071w0c0b20kk0904000311v0kk0i0c7i0g0ca0kk09081e030fr0kl07071s0c0gw0kl08071y030bx0kl0a070i030ia0kl08071w0c10u0km0l092i0b0ex0km08071q060zx0km0a092i0d0cy0km0c092g030dz0km0a0626060j20km08061s060xt0km09087g0a0dd0kn0g072c031a80kn0c067k070fg0kn07061u090gl0kn08071u060z90ko0b052c060em0ko08071y060hc0ko08076s090ag0ko05045e0312q0ko09052g030ir0ko07061s0a0yp0ko0c072g0716u0kp0b092g060ch0kp08056o030fx0kp070722090h20kp07061y030ao0kp0b060a0310k0kp0b092k060ih0kq06061u060cs0kq0d052q0317w0kq0d087m030dv0kr09052c030fm0kr07061u030bh0kr090608030f40kr07071u090y20kr0e097g060b90kr060650030gr0kr07061u0a0c60kr070518030i60kr08076q0c12v0ks0a026u030b00ks090502030hj0ks07071s060ix0ks070770090et0ks08071u071960kt0c072e0c1af0kt0e0b7o030ea0kt0c076w0919q0kt0d067i090gh0kt07061w060in0kt07061s030z20kt0d082e060bu0ku0b060w0317g0ku0b092k0a12j0ku0b0a7i030h80ku07061y0c06e0ku1p0l0o140dp0ku080728030d40ku09076c030ej0ku07061y090yj0ku0e082i060ft0kv07061s0c0cb0kv08047g030fa0kv08076y0613y0kv0g0b0w0f0de0kw0c042c031830kw0c067k030cn0kw0a072u030gm0kw07036y0a0ic0kw07071u0a0gz0kw0b061y060f00kw07071w0a1350kw0f0d1w060e40kx08053m0311j0kx0c0b2g0c0b00ky0706060310r0ky09097i060hf0ky07076s090it0ky07061s090zj0ky0d072u0610a0ky0b082i090b90ky070756030ao0kz0e0a9y030bf0kz060558030eq0kz09061w090gd0kz07066y0a0aj0kz090850030fg0kz07071w090yw0l00a082i0319v0l00d077m060ij0l007071q090ef0l007061w0b0da0l008052g0314z0l00q0h7e0j0gs0l00b071y0614c0l00a065q070dx0l00a088m030bt0l107050g030f60l107061w0918q0l10l0e2i0c0cf0l10a052i0317p0l10a097k060c40l209071k031770l20c0b7m060cz0l206036g030ya0l30a097k0c0d50l305041u030hz0l307061s0c0zc0l30a082i060h80l30c061w0c0fn0l408076w0b0gj0l408071u0c0el0l407066u0b0ip0l408061u090ay0l409069y030ex0l408061y0912a0l50e0b2g0619l0l50c062i090fc0l507061u060ha0l607061w0c0ds0l60d072s030g80l608071w0a0yq0l60a062c0310j0l609087m0612t0l60e0b9y060dj0l7060438031a20l70d097i060dw0l709022o030d30l7070422031180l70d0b2k0i0ec0l709061s060cv0l70h0b3o0313m0l809086i060er0l808061w0915w0l8130u7e0h0al0l80c059u030gp0l807061w0915a0l80a037g030h30l80f071w0c0cb0l808087i030ds0l906062y030hv0l907061u030fi0l908061y0617x0l90a092g0613x0l90a096k0617e0l90d087i0619f0l90g072m030fw0l907076w0612h0la07027k030dc0la090588030gf0la07071u0618g0la0p0b2g090f60la0b061s060z70la0c072e060i30la0e086w090c10la07051u031480la0a081k060bm0lb09080u031210lb0a0a2i060b00lc0d069w030ei0lc06061u0a0bc0lc050450030ib0lc060520060f80lc07061y060ey0lc07051w090bt0ld080464030cw0ld07058i030yk0ld0c082o060gw0ld07071y060dl0le08048o030gk0le07066y070g30le08071s090zx0le0d082k090al0le0c059k030i20le07061w060eo0lf0606700c19v0lf0c072c030fs0lf07071y060dz0lg0b093o040hq0lg08061w0a0fe0lg08061y0b19b0lg0c072g0312l0lg080426030cl0lg0d064s0316u0lg0c0a2i0d0i80lh06051y060ef0lh0i061w0a1840lh0b097e0610w0lh0d0c2k0c0f40lh08061y0c0dm0lh0c0642030h20lh07071y0813h0lh0a071k060z10lh0b062g061290li0a067i060d60li0b082i030g90li07066q060es0li05056w0c0gr0li08061s0a0ig0li0d076y060c10li080518030b90li0c069s030320lj270m5m0c0b10lj0p079m030dg0lj0b084w0313r0lj0a0a1m061460lk0d081g060fz0lk07071u060bn0lk0b050o030hw0lk06041w060cy0ll08041w0312f0ll09077m030al0ll08074g030hn0ll08061u090fn0lm070570030fb0lm07061w0a19q0lm0f082a030ey0lm06051y090ie0lm07061w090gf0ln06061u0911r0ln0c0b7g060zq0ln0d092g030gy0ln070772090f00ln0b051w0a0ep0ln06056u060i30lo08061y090g50lo07061w061950lo0a072a080yu0lo0c082i0a16m0lo0c072e090fs0lo07056y090d40lp050426030e20lp0a098w090ht0lp07061u0a0b80lq09059s030by0lq090512030c80lq0a0640031750lq0c082m0d0440lr0d041q0318d0lr08052e0c0gm0lr08071u090cp0lr09072o031050lr0g0b7k060aw0lr09069m030eb0lr0e0d6m0317w0lr0c0a7i060fw0ls07046y0a1a70ls0c0b2g030fk0ls07076w060dp0ls0a0742030ia0ls08071u060bk0ls060604030ew0ls0c061w090gb0lt07061u060hi0lt08061w091430lt0d081i060bu0lt050410030df0lt0704360319f0lu0c077c060hl0lu0f071u0912o0lu08077a061290lu0a077c060hz0lu07061y060zj0lu0c082i0311x0lu0d087i060b60lv08049q0314q0lv0a082g0616f0lv0c062e090f60lv0c066q060gt0lw07066u060cv0lw0c057o030eo0lw0c061u090g20lw0a071u0a0d90lw06052o0316x0lw0c092k0318v0lw0c0a7a030fr0lx07071w090gi0lx07061u060ig0lx07071w0614g0lx0c0a6i060aw0lx0a049i030zy0ly0c032k031380ly0n0d6w0a0dj0ly0a0640030f40ly06066w0604y0ly08026m030bs0lz06060u030fg0lz07061u0911e0lz0e0b7k090bh0lz050504030eh0lz06056q0315m0lz0a092m0613p0lz08076y0619l0lz0e077a0310k0lz0e092g061840lz0c0c76060g80m007046w090hv0m007071u0a0i90m00f061w090cz0m00c057q0319x0m10a0a7c061ad0m10a077m060gp0m107071s090za0m10e072i0c0b70m109069c030ds0m108074e030dd0m107063i030ey0m20c061w030hl0m207061y080fw0m207041y030e40m20a08900313l0m20j076w061690m20c092i070ay0m30806920318q0m30a0326030ic0m307061w0912i0m309087e060fm0m308061u0c16q0m30c082k030gd0m407061w090ep0m40c061u0917c0m40b032m030zu0m40d082e0317g0m40b082i0h0d60m408062w030i10m407066w061930m40e087a060ha0m508061w090bk0m5040304030fc0m507066w090g40m508071u0314y0m50b092i060er0m606061u090ey0m60505720710c0m60e082g061470m609086u0813v0m70i076y090hr0m708061u090gi0m707046q0915u0m70g077i0811n0m70f087g060ef0m70c071w0c0ft0m807061q090e60m805044a030b70m80a069a031al0m80a097g030d20m8090432031280m80h0a2e060dt0m80805860315d0m90c0a7m060hh0m9070672060dg0m907043y030fi0m9070620090ex0m906066u030ga0m9070620070z20m90f0d2c0619p0ma0b087k060bq0ma0a065q031780ma0d092i0616k0ma0c082e060bh0ma080600030ia0ma0d071w0304c0ma05031i030hy0mb08061s090zl0mb0f0a28030gp0mb0b071s090dm0mb0f0746030h40mb09086s0810x0mc0b077i090f80mc07071w0919a0mc0d087e060fz0mc07061s0a18j0mc0f0c7g0914f0mc09086q081040mc0j090c0317r0mc0d0a2q0c12x0md0d091u090fo0md07061w090b70md0a062a030db0md06054i030ho0md0a071w030gg0md07061q091aa0me0h092a060el0me0a05720311t0me0d087i060ie0me08061w0302c0me0q0f2c0j0i40mf07061u0c04x0mf140e7e2i1410mf09091u080hc0mg09076s090g50mg07061u0c0fd0mg07071w090dx0mg0b097g0319x0mg0a097i0316e0mh0c072g060er0mh090674030ik0mh0a061u030bj0mh060310031700mh0e092i061130mh09067e0d0fv0mi070620061250mi0c062a060gm0mi07071o091610mi0e0d2o080hu0mi07046y0a0h00mi09051m0614o0mi09081w081390mi0d076w060bz0mj06061m030f30mj0a076u060hi0mj07071s090da0mj08059g030di0mk09054m030fk0mk07061y090dw0mk0806760319f0mk0a087i0610p0mk09087q060gc0mk08071u0a14a0ml09096w0812r0ml0e071s090hz0mm07061y0b0ie0mm0f071u070e10mm080678030g10mm08061y061190mm09077i0318v0mm0f0d7g0e0f90mn0a076u030bi0mn080710030gw0mn08072a030hp0mn06051u060fp0mn06026u0306a0mn0q0f2e1u0cr0mo0f054w030h70mo060616030iu0mo0806220c0zp0mo09076e060300mp0b040k030cy0mp0a094u031050mp09070m0c0ce0mp0c064a031a50mp0b087k060ig0mp07071q060ck0mp0a074w030fs0mp06046y090dr0mp07062c030el0mp0706760316t0mp0c092e060dc0mq07068u030zi0mq0e066g090e70mq0a086y0317f0mq0j0c7i041200mq0b081u060i60mq07061u0a0bu0mq0a076s030zx0mq0c066a0312k0mq09086w031860mr0c082i0d0c60mr080542030g80mr08071u0914i0mr09086u080ff0mr0a086u030hw0mr08051y030h30ms09061a0319n0ms0a087g0610u0ms0a0672060gl0ms07057c0315m0ms0i0d160b0j10mt07061u061680mt0b097k060fx0mt07061u060eu0mt0909240310g0mt0c0432041980mt0c0b7e041340mu0b081y070dw0mu070572030dl0mu09053w030ir0mu0707200c0ic0mu07061u0a0dg0mv07053m0313i0mv0i0a6i0a0fm0mv09066u030ec0mw07051o031am0mw05032i030gr0mw08076k030zm0mw08066g060bz0mw0a098s030i20mx070670030el0mx08046u030ha0my080562030cz0my070696030j60my0a076q090hn0my0f0b60030g30my09071w0914x0my0d0a6o0c19v0my0b097k0613t0my0g096a0c0f20my09096y030h00mz09061c031800mz0e072i060e20mz0a0728030cq0mz060598030ix0mz09081u090gi0mz080666031460mz0b096c070hf0mz080456030zs0mz09066i0311e0n00n096y070fs0n009076y030d80n009053q030ep0n108066o030hz0n10703200610d0n10c081e0a0dq0n105042a030g10n10h086w090ci0n108079o0316h0n10a092e060cb0n204044e031730n20c092m0b0fd0n209071u030i70n20b086u070dt0n20d07280304w0n20c066u0318e0n20f087c060zy0n30o076i090jd0n30a086q0d15z0n30d077o060d20n309053s030eu0n307046q030zi0n307066e0310g0n307066g060c40n406059e030de0n40d047g0317u0n50d072i0611p0n50f0f7e060ik0n50f09700c1580n50i0a6g0c0gn0n608086g031ag0n60f092i0c0dx0n605046u030zp0n606066c060gf0n606060y030jk0n609076q030hv0n708076y030ej0n706046u030ey0n707071u030zw0n70h066g090c10n709043s030cu0n7090744030eb0n709062s030h60n80c0668031070n807066g060di0n80a086s030fi0n80b07720310a0n80d061a0918o0n90b077c030740n9100v9y2612u0n9170j2m1919i0n90d0d7i0e0hn0na06035q030zf0na07066e081680na0b0a2g060hc0na0c055u030ck0na0a0848030hj0na0b065q0317n0nb0d072c0603e0nb0a097i030gv0nb0j0b6g0316u0nb0c082g0c0ca0nb090594030i10nb0a067e030fr0nb0b071s030js0nb08076q060eq0nb0c061q030dq0nc0a091c031a50nc0b087g060e60nc0e072q0314d0nd0i0b1a0c0gn0nd06041u030zl0nd08066g030d90ne08032u031840ne0a092k060fa0nf0f0622030gd0nf0d0638071060nf0d071e060ij0nf050570030d30nf06067q031120ng110820060fx0ng06056q0303w0ng100v9y2f1250nh0a081w0c17g0nh0c052g060zr0nh06061g060jz0nh09071y0311h0nh0f0c2k060ht0nh0c081c061090nh08066g060ey0nh07066q030ir0ni0b096w030e00ni0c072s0318w0ni0b097k061440ni06052e030g40ni08071g0318g0ni0a087g030cd0ni0a08420315x0nj0f0810030h00nj0a0468030di0nj0b061c030fl0nj0b086y031ad0nj0c087o060cu0nk0b063s0317x0nk0a062i030ev0nk0g0a6k030hi0nk05049m0316l0nk0d082g0a0i50nk0h0972030h40nk0c0b18030d70nk06067y030by0nk0g082w030zi0nk08066i0313t0nl0k0a2g0c1000nl07056i060e30nl0b0926031030nl0c061g060eh0nl0c0b6k0312d0nm05052c030k60nm08076o070f40nm08076y030gl0nn0a096i030if0nn09077i030zo0nn08066k090f60nn0b08240319u0nn0d087i0600x0no05031i030fs0no0b076y030jk0no0g0a1g030hq0no0b071a0313k0np0c052g070d50np0804200318o0np08087k061ak0nq0b087o061950nq0a087e090dz0nq0b061i030hj0nr080450030i20nr08041a0316c0nr0g092m030gr0ns0c066k0317s0ns0a072k070fe0ns070574030ez0ns07046m030hb0ns09055s030ct0ns0d052w031210nt0i0b2i090zz0nt0c081e0915s0nt0d0916030g20nt0e0c1c030i90nt08087c060iq0nt0e071w030gf0nt0504680319w0nt07047k030d20nt0b0420030eq0nu0b051s030dc0nu07051o030zk0nu06066i030c60nu07067s030gw0nu0c066q030do0nv0c0434030f30nv05036y030eb0nv09061u030h30nv0g075s030zd0nv0f066i060680nv07026y031020nw08066g0613s0nw06052k030ho0nw090712030gk0nw06061m0313a0nw0a097m0610p0nw0x0t6e0f0co0nx09072w030hy0nx0b076m031720nx0d092i090fi0nx0b046w0318w0nx0a092g060f90nx06052i030ii0nx09057i0318e0ny0q092g0c12h0ny0i097g0918g0ny0w0b2e0c17l0nz0b092i060j90nz0807760611u0nz0e062m060gc0nz06046g0315i0nz1m1b7i090ca0nz08072m030e70o00a051s030zt0o007056g091670o009082i030130o01b1294260zb0o008066g060zw0o00d081c090d10o10a041s030eh0o10b066m030i40o10b046u030h90o208055q030zh0o208066e091a80o20l0a2g0f13i0o20e097m060gh0o207076o030fm0o20h056s030ft0o209076o0306e0o30q0f7e2i0ip0o30a088g030f40o30a097g070ct0o3090578030gq0o40a076u030hj0o40c0810030i90o40c077c030jj0o5090922031170o50t086i0611l0o508076u030c50o508072i030hu0o507061s0316r0o60c0a7i061480o60e082k0f0hx0o60d071y030z70o608066i0912p0o60i097i090gz0o7080710030g60o70e0b0m0317c0o70b0a2i060zp0o708066g090zw0o707051e050ch0o807067w0311j0o805031g030ih0o8060630030cz0o90a0a74030zd0oa08066g0919f0oa0k0c7k0g1220oa09082c060zn0oa0f066e0c12z0oa09077c060fo0oa0a066q030h70oa07070q030hr0ob070574030iq0ob0b078s030ic0ob06047e030180ob09071k030fc0ob0b082k0315u0ob0e0a2g090gu0oc05056a030ew0oc07061w030hg0od0b0a0w060gl0od07033i031al0od0b097i060ju0od0e0b1m0314f0od08057i031020od08066g030d80od08057a030cn0od07067g030340od0q0f7e231750oe0d072g0611i0oe0c0a1g0313w0oe0f0a7i0619u0oe0b097k0c0zs0of0b066g060gy0of08055y030f20of07061y0317z0og110u78091000og0g066e0312a0og0a0a2g060i00oh0b0b7c030z20oh07071g0611h0oh0a051i030ig0oh09077q030h40oh07040q031340oh0c0a7g0816j0oi0g092i090gb0oi0a088i030500oi09087g0311s0oj0f092e0614k0oj0b092k031060oj0g066i0604j0oj08047q0310e0oj07056i0c0f90ok06062y031920ok0f082i060660ok0503260317k0ok0e0a2g090g30ok0503900311b0ok04046i0316z0ok0b072e060i90ol08072w030500om1b100w2i0gr0om0c074i0319l0om0c092i0615m0om0e097i0610d0om0g066g061430om0f087m060z00om06051e060cw0om0a076s030co0on0b066w090ja0on130o28030he0on0a080q0612u0on0f082g060gk0on0a0746031040on07066g090zg0oo09066g0310r0oo07066g0612i0oo08082g060f20oo0b0734030fy0oo07058i0311i0oo0a071g030h50oo090544030hr0oo0d081w0310j0op0g066i061a50op0c092i0c0dr0op09091a030d30op07046i030590oq0a072q030z50oq09066k0a17c0oq0a092g060em0oq08053m0316b0oq0f082g030gd0oq06064c0310x0or06056e070zm0or08066g060g40or0c069i030fr0os060316030ff0os0e062o0317k0os04042c030ev0os0l063c031210os0c097g070i10ot0e067m0316u0ot0c082e060dy0ot08076e0318t0ot0b0a2e0610g0ot07056g060ei0ou07043e031a20ou0i0a7g0f0yw0ou0b056g0814b0ou0e0b7k0713j0ou0d092i0c17v0ou0g092g0915d0ou0a072e060hm0ou07061m030f60ou07048i0319c0ov0c0a2i0611d0ov0f091i060hc0ov07030a030zd0ov07066g070cx0ow0c051c0316b0ow08052g0312p0ow0a092i060d90ow0b09140310n0ox08066i0c10q0ox0b081e0b0zr0ox0f056i070z10ox07076m060gf0ox06064u0319x0ox0a072i060eq0oy08063k030zj0oy07066c060fp0oy0a0766030g90oz07054i031620oz0f072e0a04l0oz07047c030hu0oz06041u0314n0oz0n0c7e0f0fa0oz090882030dk0oz0a076g030go0p00d0b4s030hk0p005051e030zx0p00f076g0a1050p008056i060g00p00d089q030hb0p005040e0316j0p10a097k031910p10c097g030ds0p207066c0311b0p20i07160312c0p20l092k060za0p207071g060ej0p20a098m0318i0p20b0a7m090zq0p207066g060yr0p207056g0613a0p30c082e0619t0p30b042m0310c0p309066k090et0p406058q030fx0p407059e031750p40g0b2k0613t0p50d097g090f20p507053e030zf0p508066e0611s0p50g095i0615s0p50d097e060yx0p508056k0b1ab0p60m097g0d0h80p607038i031210p609087k061530p60e097i0r0ff0p709052c030hp0p70c08640317p0p70e097m0a1020p707066e0619o0p70b082k0310i0p708066g090hg0p707051g030h00p807049w030zm0p807066e091990p90d097i060gd0p90a094e030ev0p907068q030e20p906041s0316d0p90b082g060z60pa08066c0613x0pa0d047g030yo0pa07066g0a11a0pa0j06160304u0pa0a047g030em0pa08078i030f80pa0a062i030g40pb09064c0310k0pb0g0d6g0904l0pb05052g031080pb07056g031870pb0e087g090zs0pb07071e0a0280pb120x9w2318s0pb0c087g060zc0pc07066e0613k0pc0b082g060fn0pc09061g030yu0pd08066i060fx0pd0a0798031280pe0b092k060f30pe09032g030a00pe07051w0300z0pe09039u0304i0pe06032o0314s0pe0b082k0c1450pe0b072s061600pe0d067e060zz0pf08066i0a1370pf0o082g0616n0pf0e077k0619z0pf0e092g060zj0pf08056e0811s0pf09082g030go0pg0i0h240310i0pg0c071g090ff0pg08061o0317g0pg08072g0619h0pg0c0a7i060z30pg07066g090yl0ph08066c070f10ph0e0522030hl0ph0a076o030ee0ph0f0912031040pi07066g0713p0pi09037k030zo0pi08076e0818z0pj0b097i060es0pj070376030z80pj06066g0618f0pj0d0b7i0615l0pj0i0b2g0c0fl0pj050412030yq0pj08066i061780pk0c052k030h20pk0905040316s0pl0c057i061690pl0c0a7m060g80pl0b095c030fy0pl0a0904030zv0pl06066e0617a0pm05032i0610e0pm0c071c0f0ew0pm080574031300pn0o082e0604h0pn0q0f7e231200pn0a072k060zf0pn08066c0613y0pn0b092i091170po0l09160f0he0po0b08200313i0po0a037i0311q0po0g084o060fs0po080706031aj0pp0b0a7i0g0ff0pp0a0418031010pp08066i0604d0pp0604300319r0pp0c0a2g0318p0pp0a082i031800pp0a057k030yz0pp08066g0917t0pq0g097k060zl0pq07066e0a0f00pq0a05760314g0pq0e0a2k0d0h20pr0a0602031570pr0b0a7m090a30pr08046i0312m0pr0e0c7i0616i0ps0b092i030z10ps0d0c6i090f50ps08056w031710pt0d0a7k0d15p0pt05042w0310b0pt0c061e070zs0pt08056i030yi0pt0h0c6e0c06c0pu1b100w2f0is0pv0v0n3u030ze0pv0b071g061870pv0b072i0313q0pv0c082i0915y0pv0c097i060fd0pw08071o0310d0pw07066e060gp0pw0a090a030yw0pw06056e0613a0pw0c037i030e20pw0h0c2w030zx0pw06051i0a18k0px0a062g0310y0px0h09480611s0px0g077i0618y0px0b072g030yd0px07066g0c15g0px0e087g070g50px0b0808031480py0e082g0619c0py0i0a2i0i1a80pz0c0b7o060zo0q008066a071040q007066g061070q10c071g0c17k0q10b092i060z80q108066g0912c0q20d082g060f90q20a041u0301v0q206036y031800q20b082m030yv0q30c0b1e0a0zu0q308066e0318f0q30b072e0312x0q30c0c2i061660q30c0a7k0616r0q30b0b2i0c0fi0q408076i030750q50a041g031980q60f072e030gp0q6080858031400q60d062e0c1ag0q70b087g030zl0q706066e0a11e0q70g0d4c0f1010q707066e0c0zc0q80g066g061040q80c081g0c19z0q80c0a7i060z50q809066i0c10l0q90d076o061240q90b072g0615n0q90d0a2g0613p0q90n0c2g0818x0q90q072c060zr0q907066g0317b0q90a082g0c17s0qa0a082k061880qb0a082i0318o0qc0a092a0416h0qc0c0a2g0612m0qc0c092i060zx0qd07056g061130qd0b0a400911y0qd09082i0314p0qd0u0h7g090g90qd09037q031370qe0c0c2g060ff0qe0a081c0310j0qf08061g060gd0qf0a057u0310p0qg0d0a40091030qg08076e090zk0qg0c081i0c1740qg0a092g0c1a70qh0c097i061650qh0n022g030ja0qh06027u030b50qh390k1g0l17k0qh0a072m061800qi0a082i0618h0qj0b082e0612g0qk0c072e060gg0qk0a0582031190ql0g0792060zt0ql080668091250ql09097o0318x0ql0b082i060fv0ql07069g0310i0ql0c081g0903m0ql120x9w261610ql0n0a2i0307n0ql09043e0312y0qn0c082e070ja0qn05046e0315e0qn0c082k0611p0qn0d0a3w0a14w0qo0p0a7g091000qo09076e0c17d0qo0a082k0613i0qp0e0a2i0619r0qp0k0a2i160fv0qp0603980316v0qp0a097e0c17t0qq0b082i030gk0qq0605820306s0qq09052w0309a0qq09046o031890qr0a092m060g50qr0704920314t0qs0i0a7i090b10qs0c051i0318q0qs0a082g030f70qs0b082q0312c0qt09097m0810g0qt0a091a0911c0qu0c088y0619e0qu0e0b7k0i0gd0qu0a06820310r0qu0k0d6g0612q0qu0f092m0614c0qv09047g030fx0qv0806960317k0qv09082i060f80qw0a050u030hq0qw05051o0305t0qw0q0f7e231730qx09087i061820qy0a072g0607e0qy0q0f2e0r0120qy0c0b260d18i0qz0b082i061380qz0d0b2i0911z0qz0c0986070g60r00807340311f0r10a078w0613y0r10p0c7i0615q0r20g0a2i0a03j0r20504380312i0r20d082w0619n0r20e097e0g17r0r209077k061120r30e0d6i060hn0r304046m0317b0r30b077g061a70r30m092k0g11x0r407054e0316n0r40i0d2i060f20r409071u031260r60a072q031590r70v0j2g1918a0r70c092g060dc0r70b09180311l0r70h0690071300r80c092g061910r80e0a7i0f0hi0r906056o0317x0r909087m0601c0r90b087a0c0kx0r90906140319t0ra0e097k0612o0ra08047m030la0rb0d060y030fa0rb07066i030j80rb36170w0h1480rb11097e030dz0rc07031e0313n0rd0d082g030ce0rd09041e0311m0rf0c098y091840rg09087g061980rg0e0a7c0j12t0rg0b092i060f80rg07041g030fr0rg0c098u041a20rh0e097k0617o0rh0a077i0611u0rh0c0a6a0901i0ri0i0a780f1280rj07035m0302p0rk0704660313f0rk0a092k061670rk0j0f2e030110rk0g09780b0f80rk0a031g031230rl0c08680303q0rm07048a0307o0rm09052e031550rn0e092g0d12i0ro0i0e0k0913l0rp09047q0317w0rp0a087i0604p0rp15100e2i1270rp06035m031620rp0i082i0315y0rq0a032i0314q0rr0w0b2g1519l0rt0k0d2g0318r0ru0r0p2e0c13b0rv0o0a0k0b16g0rv0j077k0617g0rv0l0d2k0907q0rx06046a0315q0rx0e0c7m0c13s0rx0b0a5i0907c0ry140e7e2014e0rz0u0f0k0b01z0rz0o0c320i16p0s00e087i0619x0s20e097i030200s30p0c340c01j0s40g0b320c02s0s50703840316x0s60b0a7i060ou0s6100o360o06f0s809072a0315f0s80f0d0i081830s90o0c7g0615v0sb0f0b0k0f01x0sb060536031760sc0a082g030120se0a097g0d12p0se09046u0716a0sf0c090m0g1360sf0d050k0312v0sf0a095a060gj0sg0r0m160i0620sg07032u0316p0sh0g090k0906a0sh040482031330si0a060q031860sj0g057i0b1790sk0p0b0k090gj0sk0l0g680i1310sl06025i0312q0sl0a078w0c0c00sl0h09240301c0sm0d097g0a02a0sm0d0b680613z0sn0d0d0m090c30sn090622031990sp0y0h7g0c13j0sp0l0e5m0m18h0sq0q0e0g0g0bs0sr0505740301j0st0c087g0614f0st0i0b5k0d02l0st0a09180712w0sw0e0c3w0914x0sw0i095m0614o0sx0m075m0n0210sy0g071a0605y0t01j14122916c0t20c095g0904f0t30704460301e0t40a082g060ir0t50g05180g02d0t60c0a1w0616l0t60f085k090id0t6370i180j0210t60l062g060q10t61i0c1g1416u0t70f075k0h0ap0t809021a030ab0t90b0b1a030by0ta0b070a0304r0ta08034c030bo0ta0804040317i0ta0e085i0301p0tb0e097m0d14n0tb07028i0302n0tb0b075s0806f0td0a056i030bh0td060658030840td0m095y0317u0td0f065g030rq0te0v0a240c02w0te0c065q0613d0tf0o0l8o0b0bu0tg0j0706060i90tg0b0318031750th0r0e5i0w08k0th0p0f5y1x16d0ti0j0a0i0713x0ti0b05920306t0ti08036a0301w0tj0d087g0715d0tk1e0z5m0o17g0tk07050i030bh0tl09075a0317m0tl0r0h5k0x0a50tl0a081a0318r0tm0j0e5m0f1870tn0s0m5k0y0510to05041a0313y0tp0a05940608v0tr0a06240317r0ts0a065g030bx0tx0c09040302c0tx06046y0313u0tx0h055o0602k0ty170v7y0f13f0ty0l080i060s30tz06038w0318m0u00a090o0d1770u10d080g030ra0u2190d2s1403a0u30e03860302l0u406045k030k60u40k0i1i0c0ae0u40p0f5y1f17k0u50d085k0717x0u50g080g081650u60s0a5g0902f0u60f065o030280u70b075o0307e0u80604080318e0u80g0a160i16n0u90l0l0k0w1960u90e0a1y0b03h0ua0e067g030fe0ua04048s0303n0ua0g081y081740ub0a070k080s80ub08053o030ag0ub040358030fo0ub0703400305g0uc0c0214030h20ud1a0s6a0615e0ue0b050i030fh0ue0c078u0717w0ug0b070k0603i0ug04046a0303z0uh0c0a1a030fr0uh06043c0318b0ui0g08180e19i0ui0d09220613p0uj0j0d3e0b0880uk120x8g231900ul0f0a1w0e17g0um0f095k0c13z0um0f0a5e031730un0b080k0a1490un0e085i0805k0up060566030f80up06064k030fj0up0n0c8w0914g0uq0h065k0717t0uq0b0a5k0c0gt0us120r68060f00ut07066q031860ut0g0b140d19e0uw0a091y060f60ux08071o031600ux0c0a5g0c16f0v00b0a5g0607p0v007066q0316q0v10a085i0c0sj0v105043o031960v10y0o200f06d0v209086i031400v20f0e8c060eu0v30h0c7q060a20v4100v8i2315d0v50s0b5k0l0fa0v605042u0317o0v70b0a18061740v70f0d0m0915z0v90c0a0i0614k0v907070g0314s0v91b0n5k091800va0c0b180616b0vb0a085i0616o0vd09090g060ej0vd0b0a2m081700vg0z0f5k0b1470vh0e0c8i030600vh0d081e0c0s20vh1p0c3q1417k0vh0b081e0309w0vh0g094i0309n0vi0d0a84030cm0vj04040c0315y0vj0b070g060bl0vk050330030es0vk05047k0317x0vk0b081a0618o0vl0i0e1a0605v0vl0c042a0316b0vm0a090i060bc0vm0s0o0y1x14h0vn0g095o0616l0vp0c0a5k0606c0vp0b082a0d0b10vr070600030eh0vs0b0818030gc0vs070202030db0vt0i0a0u041550vt0b075i0b0jp0vt06036c0315e0vu09075i0c15v0vv0b090k060ck0vw06035c030dl0vw08035q0317n0vx0g0b1e0e0680vx0i072c061660vx0b090i061940vx0b0972080jz0vy08060w030f90vy0l0i0e0908k0w00a060c0316i0w00b070k0608t0w106045a030e00w10j09100508z0w107060e0318f0w20u0f6c040ep0w205055a030a80w30704080318w0w50d0922060ct0w6170f4u031760w80v0m1o0a0ar0w8060364030aa0w909032e0306d0w906043s030el0wa0808540307c0wb0e066a030e00wc0c08640314f0wd0b0912060970wd070502030jh0wd040496030gd0wd180e281309i0we0d069i030ai0we05057k0314x0we0e0d0u060900wf06069q0309j0wg0c079a0315s0wh0c0a5s0g08s0wh0a069i0307z0wh140o060918j0wj0j0a7e0h15a0wk0d090u030el0wk0c09560d1650wm0d0c0u0614b0wm0b0710060jz0wm0p086q0308j0wn0d0a3y030960wo08050g0308z0wp05039y031780wr0d0a2q0609d0wr08065s0307l0wr0603220314t0wr0c08140618q0wt0c091u0715r0wt0b090y0617g0wt0i076a061580wu0d080u0607c0wv06041i031840wv0i061i0d08c0wv07048g0307w0wv08057s030ep0ww07069w030e90ww080508031620ww0b090w030ej0wx08068w030660wy090718030gf0wy08074a0316r0wz0p0l0y090ej0x10a099a0314r0x10c070y060840x205044e030e30x209080i0318j0x30c0a1y060650x30705100317y0x40g081g081530x40d090w0615n0x50b090q060en0x50b073s030810x50a073s0307q0x60a037q030hu0x606064m031600x70c090q030qz0x80z0u040c07p0xa0f0584030dq0xb0b0728030620xb0c0760030ht0xb180e281l07v0xc05047y0318d0xc0d0a1y0307e0xc050368030eg0xd05044o030sb0xd04034a030e50xe0a054w0315l0xe0b080s060sg0xe0a054m030eo0xg09065e030cn0xg0c087c0317v0xh0d096u0615w0xh0a080q030ec0xi080500030hm0xj160728030sc0xk080544030s10xm08074o031860xn0c0a200616o0xn0y0d0u090uo0xn0503520415i0xp0b090u060sh0xq0d074u030s90xq0b074m030rx0xr0a0852030ek0xs0e0c560h15u0xt0c090u0617k0xu0e0a64060ga0xw0m0e781o0sa0xx06039k030ey0y00a0a4i030jg0y0180e281u17u0y10b085u090d60y20s0j2a0k0sh0y30e0756030s40y407035a030lz0y407061s030s90y50907540317g0y60a080y060th0y7060354040tn0y7271e4y1i0em0y80h0c2a090ll0yc07047q0317q0ye0b075q030ex0yf09042a0317e0yg0c080e060dx0yh06027a030lo0yh07077u030e30yl0c082e030vr0yo0i0704030lt0yo08067o030w40yp0b0966030gc0yq180e281o1610yr0b085u060y70yr0b0a18060xd0ys0c081c0317r0ys0a025c030we0ys0c0816060yj0yu0b071c031670yv05035m0316e0yv0c095s060su0yw0c0936060uo0yw060402090p60yx05047u030vk0yy0d091e080wr0yy0a09140616o0yz0c085s090xn0yz0b091e030y30z00c091c060sl0z10b083a060pv0z10a077y030vt0z20a056a070yy0z20b0a160617a0z20g0b1y060yf0z20b071a060kp0z2180e28261600z20b080w060oz0z30a067i030x50z30b0b18060vz0z508056a0a0fo0z504049a030px0z5080388030sd0z70b0936060t40z70e0834060z80z70c0a6c070q90z708067u030dz0z80j0b2q0c0oo0z805056w030fv0z80c067e030w80z80a091c080pz0z808048i030xz0z80c091a0316a0z909095w060ou0za080876030ok0za0a0324030xg0zb0d0b1a040zm0zb0c071e030pb0zc0i0c7k030yb0zc0b0818060vg0zc0d074y0c0rl0zc0n0a88060kz0zc0904360316l0zc0a095q0815x0zd0b0812060wi0zd0b0a6c030sw0ze0b093a060ys0ze0b0814040j90zg0m0e78260oh0zg08066w030ha0zg0b043c040pl0zh07047o030op0zh05036o030xv0zh0b081i030qi0zh0b088a030wt0zi0b0966060q60zi070688030sl0zj0b0a34060td0zj0d082y060z10zk0b0a6a070zx0zk0a081e060pz0zk060384031670zl0a0960060ps0zl0a052c030y60zl0c0818030m50zm0a047w030x20zm0b086c030pg0zm07047u0315u0zn0c0a0y060em0zo0t080c0a0oc0zo09066k030pn0zo050524030kp0zo0b072q030ym0zp0c091c030t30zp0c0a380616i0zp0b085s060qa0zp0a0882030zh0zp0b096e070xd0zr09081c0a0qz0zr0n0986060oi0zr07056g030tw0zs0g0906060q30zs0d043a030rv0zs0n0984060zt0zt0c0918030pb0zt0b046g0310c0zt0c091o061760zt0m0k1y090pj0zt08056s030om0zt060566030xn0zv0c0b6a030yx0zv0b0966060st0zv0b0a34060ia0zw1f0p28230uh0zw0l0a080e15r0zx0c081g030q00zx07048c031630zx0b085y061590zy0e0b0s060oj0zz04039i030oe10006044s030xz1000a09680a10o1000b081k060pe10005025q030ps10009072u030zc1000a0918030li10008042m030u21010b0a86061071020d081k0316g1020b085o060td1020b0a38060lt1040c067u060zm1040b091i030q21040b057q030k41050n0b78030mm10609057w0315o1060c081a060of107070796030r91070n0a860610z1070c061o060ye1070d0a1g0d0s61070n0984060t21080a0a36060lm108050330030tu1090e0a36060pi10906046m030vm1090b091y0610i10a0a091k070f910a0804040316010a0b0960060f210a07064c0310310a0b071k030q610b06057q030pr10b09036c030lj10c08042o030yq10d0d0a68060oi10d08058o030jq10d0j0726030kv10e09082q0314y10e0e085w0811a10e0a091g0610x10e0b061m0716c10f0a075u060he10f0o032a030tl10f0d0934070q910g08079m030ki10h06037s030z210h0d07640615710i0c095y0811l10i0a095i030f010i0d075m0310c10j0b0a6k070oq10j0a043u030ke10k05037q0311v10k0b085u060ok10k09063s030lh10k2i0k7q0l0za10k0b0766060pk10l04030m0315k10m0d085w030ta10m0d0a340a0rj10m0n0a860610s10m0a071i070sg10n0n0986060zh10n0c076a0312710n0a090s070uc10o0p0c880e11810o0b071e0615s10p0d075y030xa10p2b0n1c0i0q810q08065q030kh10q0s097q0b14u10q09066a030zs10r0c0a1e030hu10r060428030ov10s08043s030el10s0a056a0315110u0a0866030e610u0a066s0311j10u0b095k0616810v0d095u070of10v04038w0311t10w0a095o030oq10w0f063s030yt10x0a0868060kq10x0e042o0314l10x0f0916030ts10x0c09880910210y0d0a560910j10y0c0a080915j10y0c08100312410y0a080u0610u10z0c0954030kg1100e057s030wp1100o061c030711101g16000m1161100b0856030z21110a0866060rt1120n0a86060sq1130n09860615s1130b085w030v41130f06020912h1130b085q0614y1130b0810060zb1140d096e0312511505030o0314o115040416030th1150b09880912s1160b085y060ys1170g071c030er118070530030ov1180a0740030zk1180c0966061631180c0b5s070jv11909033i0311f1190a085q030nf11a1i0t2q090tu11a0p0a7s0c10111a0d080e0614h11b0e08120315e11b0b0a14060pc11b08048m0310i11b0b0a0c0910t11c09085i0711p11c09090y0611411c0a0906070eo11c07067q030e511c0i067c0305g11d1d0q0e090vp11d0e0a500911z11f09085u0315p11f0a0a64030ea11f0g0572030pe11g08048s030v611h0a069y0314v11h0e0e68060p411h07053q030s411h0n0a84060ej11i08067o030z411i0b0a1c060j011i1o0g24230ox11j0805420311d11k09075o0612c11k0b085u030do11l08074q030kx11m09057s0311n11m09085u030zg11n0c081a060yk11n0a071y0312m11n0b085q030uf11n0l095s030zz11o0d0a0c0611w11o0a085y0612y11o0b090u060pa11p08053s0315a11q0b0a10090p511q09053q0310g11q0a095g0914911r0c0a12030p011r06043o030vo11r0a0956080w011r0b09000910q11s0a095e0613d11s0a080q060uu11s0f0a500615k11t0c09600311011t0b085i030z111u0a095a030u511u090478030v511u0d0b52090pj11u07043i0314k11u0a09120613s11v0b070u0312c11v0a090w030za11v0a095c0311b11w0a085o060se11x0o0a88060pf11x07053o030ta11y0s0o840611k11y08075u060zj11z0907580712k12009045w0314z120080816061461200a07140612v1200b0910060zy1200d080c0613b1200a080w0311u12108080u060p312208078m0310f1220b095a030pp1230c04300313p1230c0810060vq1230c0a000610o1230b085a0310z1240a090m0314h1240b060w061591240a0810061291240b080u060ty1250e090k0c0ub1250c095q070w51260b0b520c11912609095k030ph1260b043i031431280b0718060ur1280d0a040712i12808075o0314v1290b0714060p812908073m031381290b070q0312t1290b080u0311i12a0a085w060v612a0c08500b0in12a09063e0311r12b0b0a0u0313m12c0c08100614d12c0a06120615612d0b070y060zj12e0a090a090sn12f0u0p880312512g0b0a5q0714012h0b081a060y012h0f061y0714s12h0b0810060u712h0d080i0613612h0b080u030yp12h0b073i070tp12h0i09020a0zy12i0c0a5a0a12f12i0b085s030ka12i0t0p260j10e12i0b080a030if12i0j0g3k030iq12j09073m030pg12j0g043a030xn12k0b09820613j12k0c080u0612p12k0b090y030w412k0d0b040c14b12k0a070w060vp12k0b0a000e10t12l0b08080711a12l0b09100715312l0a0716060z612l0c0858030ya12m0d067u060uq12m0b0a000611n12n0b0a0w030v412o0d09000c0wk12o070650030hz12p0504880313x12p0b08140313412p0b070m0314q12q0b0712060j612q060522030zi12q090858070yg12s0f077s070u612s09095q0910c12s0b09080312212s0c095w030xq12s0d077y090tv12t0b0b5o0913h12t0b080u0614812t0a070w0610s12u0c080k030xa12u0e067o090hj12u05047w030yw12u0e063g070zw12w0a070e0912c12w0c085w060vp12w0c0a020711512x0a080y070hg12x05042k030z712y0a0452030yl12y0d077q0613212y0b080q030xw12y0e077y0614m12y0b08120613u12y0b0712060w312z0e0a000912m12z0c085q030tj1300a0804060zi13109085a0311g1310a0810070hc13108057q030pm13104047u0313e13109070u030wm1310g0b4u090xe1310a077q031461310a070u060yr1320a077s030un1320d0a000f10p13409090e030y01340e077y0711q134090812040he135050534030tz1350g090c070zv1360b0a06071301360b080o0313s1360b07140314j1370a0810060v21380n0f500f0hi13807078203120138080760060hb1390g062u030w213a0b09000913b13a08070y060xh13a0b067o0814113a080860030vp13a0c0900080rh13b1e0p7o0h0tm13b080656030t113b0n0a6y0c12b13b09085s030yu13c0f087s0710g13c070554030ul13c0g0802060tg13d040356030y813d0d0880070zh13d0a0950070v213d0f0a020310813e0b0906060h613e0d072u0313p13e0a070w060wm13f090700060kv13f09077m0412l13g09080w060zt13g0c080a030xl13g0c0882030tx13h0f090c0610p13h0q077o0911s13i1b08160914013j0a0814030s713j0l0c6g0b0yd13j0e067w070z213k0f09960612w13k0a090y060ti13l0c0804060gy13m0f083a030wy13m0e0a360d0zk13n0906080613913n0a085w060ue13n090706090wm13o0a0700060t313o0a0a9w0611613o0d0b7g060v513o090700060sr13o0d0906070vo13o0c0a00060uo13p090852090zx13p0b0804060ux13p0a0754060xr13q0b06820613h13q080760060gp13q0a098i030w313r0e0b000a0o213r1o0d7k090yi13r0c0780060kb13t060582030q013t09052s030tw13t0d0a0a060p413t06022o0313q13u0907600310913u0b0a2m060z713u0a078k060ti13u0c070a080xz13u0a077q030gg13v09088c0311j13v0d0c7k060wx13w0c0502030yp13y0a077u060x813y0d0830040t213y0b0800070kg13z0b08380a0sn13z0f089y060y514009077y030v8140040350030zn1400d09000612j1410r097m060ry1420f0e6e0c0gb14209043i030q81430a082o040wl1430f0950060w31430d0b02060ti1430c0802060lo1430m0h7g0e1001440b0826030v21440c0850080ur1440b0b520c0vp1440d0c02080g714409033m030m41440b0974060tv1450a0a0c080wv1450d09520a1301460p087o0610j1460y087i091181460c0826060ue1460b0802030xe146070658030x1147080252030g01470b063k030yd1480i0b7q0611t1480q087m090t01490f089y070sl1490e089w060mf14b0c0972060fv14b07062q030ti14c0c07040610y14d0b0828060ly14e0b09280613g14e0d0a30030fs14h0a052e030z114h0r0e1o0f0sz14i0d0700060sj14i0e089w060mm14j0d0874060tt14k0h0660070up14l0d09040a0l214l0n0c3a030th14l0e070a070fi14l0703720311f14l0c092k060vp14m0e0a02090w314m0d0a04090m814m0b086y060wn14m0d0b00080xn14n0g0a9s090u314n0c0b080f0v214n0b0a520d10n14o0d0928060fm14o08087g030x214p0e0d52090m014r0g042y070rm14r0v0o6c0e11t14r12097k060mw14r0c0970090fx14s0b077o030me14u0b08700612814u14087m060tf14u0f0800070t114v0a0800060sp14v0a0800060sc14v0d099y060oo14v1j0d2s0f11414w0d0a2i090y114w0e0c6s0f0f814x0a076q030zt14y0r0e1s0f12p14z0a0a2u060xm14z0b0904050u41500c0b06060uo1510e0b04060vp1510d0c00060wm1510d0a02080w31510c0a04080tq1510f0e0a060x21510e0902060mo1520a0a22060ng1520b0a72030le1530j0d380e0v21540d0b00090fp1540b0a7s0312g1550a082g060f615509042q030mx1560d096y060t71570j0a9w090xp157060354030r11570j0d2k0c0xx1580c080a060np1580c096s060fh159060472030px1590f098q030yu15c160a1q0b12615c0d097y090nx15c0d076g060na15c0b0924060fm15d0a072o030qm15d0j0b360d0ev15e08062s030w315e0d09020610m15f0r0e1o0f0vo15f0c0b04090mg15f0d066w080u315g0c0b08070wm15g0c0b00060sn15g0b079u070x115g0f0c00060tn15h0g0c02090f415h09077a030sb15h0o0c4u0d0q015i0f078g030xm15i0e0b02060v215i0c0c500a0xz15j0a0952060re15j0m0a7i0c0mo15j0g067u060t615j0e0a9w090ni15k0b096y030o815k090860060fc15l0e0a7e030of15l0g0826090my15m0i0a7o0611r15n0f0b3w090ex15n08072m030q915o0c088m0811e15p0e0b3w0c0so15p0c099y070pp15q06048m030np15r0c086u080vo15s0d0908060ym15s0z0b1m0d0nb15s0b072s060f315t06067g030px15t0c088q030wm15u0d0b02060w215u0d0b06090x215u0e0a00060ov15u0c0a56030xk15u0a0800060ex15v08031y030xv15v0b090g0611415w0c073y090v215w0c0b02060qy15w0k0a340d0oh15w080856030fc15x04043q030rx15x0l0c3w0b0n315y0a092q090o815y0d094k030mn15z0a082o060nv15z0e0a4i060qi15z0b083o060f515z0b058q030t71610c084w080tt1620f0a4y090th1620d0a52060u51620c09520c0m01621a0e3m0310v1620a098q090p81620e0d54090zl1630t0k6w0f0nk1630b072y060sx1630b084w080ev16408050q030q91640d093i030sj1640c09000a0vo1650d0902070ov1660b0904030oh166080852060ms1660a088y0910216605038o030xj166080800060w11670b0800060xs167090900060wm1670e0900060x11670f0900060pz1680b083o090nd1680c082w060mu16909087o060uo1690e0904060ri16a0k0b900b0v216a0c0a00060yg16b0x0d1o0d0qq16c0d083k070nt16e0c072s090t316e0h089w030te16e090702060sj16e0e079y030n116f09097q060p716f0d0902060po16g0c0758090oi16g090950060qi16g0e073i060ov16g0a0904060o616h0k0d4u030s116h0d0890060u516h0b0b50060ea16i07042k030ts16i0e0b56060nn16i0c082q060q816j0b0a8m060vn16j0c0802090xj16j080800060xs16j090850060w116k0d0a08080z916k08048u030x116k0f0b02080wl16k0c0b02090rp16l0c0790060un16m0d0604060n716n0b087s060td16o0a089y060o216o0c072s0310i16o060544030sm16p0a089u080t216p0b089u060v216p0c0b04080my16p0e0734070rd16p0b098y060oj16q0a0902030p716q0d0904060ou16q090954060y716r0l0e1s0d0pp16s0b0906090nv16t0b082s060nc16u0c077s030un16u0d0602060s316v0e0990060q116v0b0b06060te16x0a0802060wl16x0d0704060w116y0d0b00060vn16y0d0a02060qc16y0a0858090x116y0f0b00060uo16y070302030sn16z0b089u030z416z2f0d8m0i0tq16z090952060rp1700d0990060t31700b099q060o61700g087u030op1700f0804030xi171090802060xt17109099y060qn1710c0c0a060p61710c0708060qq1720b0548030po1730b0804060s61740f098y090rd1750a0a8y090u31750e0c540e0nn1770m0b260c0ob1770c087w030q01770b0a08060wl1770d0802060mk1780a098c080tq1790b0800060te179090900030so1790b089w060rs17a0d0990060qa17a0a0860060oq17a0c0804060t517b0b099s060xj17b090802060w317b0b0902060vq17c0c0902060xt17c090854060by17c0c0904040ql17d0b090w060rh17e0b0990060x117e0f0d02060p617e0d0a06090og17g09087w070wm17h0d0800060pn17i0d0852060ul17i0g0b1i0d0r117j0c0b0u090ts17j0j0902060sn17j0f079u080pw17j0d085s060s317k0e088s090t517l09079y030mr17l0b0b3c080uy17m0d0866090q417m0b086i060tg17n0b062k060xo17n0h0a02060qi17p0c080y060rp17p0d098u060v817q0d0868090wp17q0a0754030p617q0d0606060op17s0d032y060gi17s08082k030x017t0g0a04060ue17t0g0b1g060qz17t0d080s060vg17u0c0768060sr17v0b084q030si17v0b084w080po17v0b0906080s617v0c0a8w060t617w0b0900030vq17w0c0968060tj17x0b090k030q017x0b095s060rc17x0e0b5w060p617y0d0602060ur17z0a0a1a060ru17z0b088w060xo17z0h09060a0v21830a0a6a060qw1830e090s060ns1840u0p7y190w81850h0g12060po1850b08040c0wo1860a0812070nk186110k9s180vb1870b0768060p71870f092w090qd1880h0b5s0g0rw1890c098w060vj18a0b0768060t918a0c0a06060py18a0a095q060x018a0a0910060sx18a0b0a9o080rb18b0c0a0u090sl18b0b0a9q030ua18c0i0b1m090tl18d0a0a68060s918d06042o030pm18e080606030wk18e0b0712070qu18f0c090q060xe18h0f0b0y0d0ur18h0d081c090vx18h0a0914060ww18j0b0610060tv18j0c0924060sv18k0h080c080te18l0d090e060ug18l09066m030pu18m0a095s060s718m0g0b2u0e0r518m0c0b5o060wh18n0b0714070vd18n0i061g090w518n0d0760060q818p0e0a0s060u618p0b091g060tr18r0d0a0i060qr18r0g090u060wt18r0c0712060rp18s06042e030ue18s06046o030v418t0a086i070sv18u0g0808060tc18u0d080a080wc18v080716070p418w1207340d0vc18x08076k060vq18x0b0918060rg18y0i0f1k0d0ni18z04037u030sh1900a092s0a0ps1900b0b5w0d0u51900f081g060q61910c080s060qo1920e090s060to1930b0a5c070vx19307056a030uz1940b076o080tc1940c0902060su1940f0b0c030rv1950j0f2u0c0ui19709041m030v619809076k060u319a0e091g030us19b0d061k030qj19c0c070w090q419c0c0a18080r119d0g0c1o0d0uf19g0a0a6u060rl19g0f072u060to19i0c0b1s0c0sk19j05032k030rf19m0e072s060om19m1g1034140u219o0c0b2k070tg19p0d071s030qf19p0c0b640f0sb19q0c092w0c0r819u0c0a2u060pr19v0e082q0f0s119x0c0a2o090sk19z09097s070qt1a00l0e2q0h0sb1a509097s070rs1a50d092s090q01a60f0a7q060rg1ac0b0a7q090pr1ae06059g030qa1af0a092u060p71ai060680030pl1al0h076i0b";
var VPL=(function(){
  var out=[], s=VLOT;
  function g(i,n){ return parseInt(s.substr(i,n),36); }
  for(var i=0;i+13<s.length;i+=14){
    out.push({x:g(i,3)-850, z:g(i+3,3)-850, w:g(i+6,2), d:g(i+8,2), rot:g(i+10,2)/2, h:g(i+12,2)});
  }
  return out;
})();
var NB=(function(){
  /* v298 — 6구역(계획 대지)은 철거 예정이라 기존 건물을 그리지 않는다. VLOT 는 v271 배치
     기준으로 걸러 둔 것이라 경계를 v268 자리로 되돌린 뒤에는 계획 매스가 이웃 주택 위에
     서게 된다 — 경계가 간 자리를 따라 지금 다시 걸러 낸다(중심·모서리 포함, 경계 6m 안쪽 제외). */
  function inZ6(x,z,w,d,rot){
    if(inPoly(Z6,x,z)) return true;
    var c=Math.cos(rad(rot||0)), s=Math.sin(rad(rot||0)), hw=(w||0)/2, hd=(d||0)/2;
    var cs=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]], i;
    for(i=0;i<4;i++) if(inPoly(Z6,x+cs[i][0]*c-cs[i][1]*s, z+cs[i][0]*s+cs[i][1]*c)) return true;
    for(i=0;i<Z6.length;i++){
      var a=Z6[i], b=Z6[(i+1)%Z6.length];
      if(distSeg(x,z,a[0],a[1],b[0],b[1])<3) return true;
    }
    return false;
  }
  /* v298 — 6구역 경계를 62m 북쪽(v268 자리)으로 되돌리면서 '경계 밖'이 된 도로변 기존 건물 41동.
     VLOT 는 v271 배치 기준으로 걸러 둔 것이라 그 자리가 비어 있다(그때는 6구역 안이었다).
     같은 조회(브이월드 LT_C_BLDGINFO, 2026-12-10)의 이전 목록에서 그 띠만 되살린다 —
     반경 470m·건축면적 30㎡ 기준이라 VLOT(12㎡)보다 성기지만, 비어 보이던 자리가 메워진다. */
  var VLOT2=[
    {x:400,z:24,w:8,d:8,rot:142,h:6},{x:398,z:42,w:10,d:9,rot:149,h:3},{x:13,z:-60,w:10,d:9,rot:117,h:9},{x:21,z:-58,w:10,d:10,rot:48,h:12},
    {x:407,z:-21,w:9,d:8,rot:140,h:12},{x:375,z:57,w:8,d:9,rot:153,h:6},{x:382,z:61,w:9,d:7,rot:130,h:3},{x:370,z:68,w:16,d:6,rot:120,h:12},
    {x:410,z:12,w:18,d:16,rot:131,h:6},{x:400,z:-24,w:9,d:7,rot:130,h:9},{x:395,z:49,w:10,d:9,rot:150,h:9},{x:410,z:-29,w:9,d:7,rot:133,h:9},
    {x:389,z:46,w:8,d:8,rot:144,h:8},{x:385,z:53,w:8,d:6,rot:129,h:9},{x:383,z:34,w:14,d:10,rot:14,h:12},{x:399,z:-6,w:10,d:9,rot:140,h:9},
    {x:396,z:32,w:10,d:8,rot:128,h:3},{x:392,z:8,w:10,d:9,rot:136,h:3},{x:398,z:11,w:10,d:9,rot:60,h:6},{x:403,z:-14,w:9,d:9,rot:153,h:10},
    {x:405,z:-3,w:10,d:9,rot:148,h:11},{x:388,z:64,w:9,d:7,rot:127,h:10},{x:406,z:-37,w:13,d:10,rot:134,h:10},{x:415,z:-7,w:10,d:8,rot:134,h:6},
    {x:402,z:4,w:10,d:9,rot:134,h:7},{x:422,z:-22,w:9,d:8,rot:139,h:3},{x:396,z:1,w:9,d:8,rot:139,h:9},{x:388,z:18,w:8,d:7,rot:178,h:3},
    {x:389,z:29,w:9,d:8,rot:136,h:6},{x:384,z:24,w:10,d:7,rot:129,h:9},{x:382,z:43,w:9,d:9,rot:139,h:8},{x:380,z:74,w:18,d:15,rot:133,h:5},
    {x:419,z:-14,w:9,d:8,rot:132,h:6},{x:393,z:21,w:9,d:9,rot:146,h:6},{x:392,z:40,w:10,d:8,rot:131,h:7},{x:415,z:-25,w:9,d:9,rot:147,h:9},
    {x:-160,z:-114,w:9,d:10,rot:170,h:12},{x:412,z:-18,w:9,d:8,rot:134,h:9},{x:391,z:56,w:9,d:8,rot:139,h:12},{x:414,z:-37,w:10,d:6,rot:122,h:10},
    {x:379,z:50,w:9,d:8,rot:137,h:12},
  ];
  if(VPL.length) return VPL.filter(function(b){ return !inZ6(b.x,b.z,b.w,b.d,b.rot); })
    .concat(VLOT2.filter(function(b){ return !inPoly(Z6,b.x,b.z); }));
  var seed=20261209, out=[];
  function rnd(){ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; }
  for(var i=0;i<360;i++){
    var bx=-420+rnd()*1260, bz=-400+rnd()*1160;
    if(inPoly(DISTRICT,bx,bz)) continue;
    if(nearDistrict(bx,bz,34)) continue;
    if(inZ6(bx,bz,15,12,0)) continue;
    out.push({x:bx,z:bz,w:15+rnd()*28,d:12+rnd()*20,h:8+rnd()*20,rot:(rnd()*24-12)});
  }
  for(var i2=0;i2<420;i2++){
    var ang=rnd()*Math.PI*2, rr=520+rnd()*760;
    var x=Math.cos(ang)*rr+260, z=Math.sin(ang)*rr*0.75+230;
    if(nearDistrict(x,z,60)) continue;
    out.push({x:x,z:z,w:13+rnd()*24,d:11+rnd()*18,h:7+rnd()*20,rot:(rnd()*24-12)});
  }
  return out;
})();
/* ══════════════════════════════════════════════════════════════════
   v273 · 주변 실사 시설 — 학교(운동장 포함) · 병원 · 대단지 아파트
     출처: OpenStreetMap (Overpass, 2026-12-10 조회). 구역 중심 반경 900m.
     · 학교: OSM amenity=school 폴리곤(대지) + 같은 학교 안 leisure=pitch(운동장).
       교사동은 국토부 건물통합정보(VLOT) 매스 중 학교 대지 안에 든 건물을 그대로 쓴다.
     · 아파트: OSM landuse=residential 이름 + building=apartments 동(층수 building:levels).
     · 병원: OSM amenity=hospital 노드 위치(이름). 건물 매스는 VLOT 것을 쓴다.
     좌표는 이 파일과 같은 원점·축: x=동(m), z=남(m).
   ══════════════════════════════════════════════════════════════════ */
var LMS=[
  {n:"동현초등학교", a:14692, c:[[-437,-676]], poly:[[-479,-738],[-507,-635],[-494,-631],[-343,-622],[-322,-690],[-479,-738]], pitch:[[-474,-731],[-398,-707],[-418,-635],[-457,-632],[-489,-635],[-502,-638],[-474,-731]]},
  {n:"서동초등학교", a:15947, c:[[74,-324]], poly:[[8,-363],[-6,-356],[-30,-273],[103,-254],[152,-302],[148,-309],[148,-332],[138,-364],[8,-363]], pitch:[[22,-327],[111,-327],[102,-271],[21,-275],[22,-327]]},
  {n:"금정여자고등학교", a:16821, c:[[336,-431]], poly:[[247,-389],[273,-425],[301,-452],[335,-485],[348,-488],[393,-478],[399,-475],[403,-434],[422,-414],[324,-314],[247,-389]], pitch:[[348,-437],[382,-402],[317,-338],[284,-367],[348,-437]]},
  {n:"서곡초등학교", a:12966, c:[[705,-430]], poly:[[669,-500],[733,-468],[779,-445],[779,-437],[775,-425],[766,-402],[759,-394],[734,-384],[689,-367],[665,-385],[642,-401],[630,-416],[625,-443],[653,-486],[669,-500]], pitch:[[654,-464],[744,-418],[726,-400],[712,-391],[697,-391],[675,-401],[643,-416],[642,-432],[644,-454],[654,-464]]},
  {n:"명장초등학교", a:10539, c:[[-7,926]], poly:[[-10,854],[7,867],[9,885],[31,887],[41,954],[31,964],[14,966],[-1,967],[-40,986],[-55,987],[-93,939],[-10,854]], pitch:[[4,894],[18,896],[28,934],[-46,978],[-60,959],[4,894]]},
  {n:"부곡여자중학교", a:11175, c:[[-170,-752]], poly:[[-122,-784],[-117,-773],[-131,-706],[-140,-673],[-231,-711],[-223,-750],[-230,-775],[-215,-815],[-122,-784]], pitch:[[-193,-748],[-169,-740],[-161,-730],[-152,-723],[-163,-694],[-181,-701],[-213,-710],[-219,-716],[-219,-724],[-215,-740],[-211,-746],[-207,-749],[-203,-749],[-193,-748]]},
  {n:"동현중학교", a:10419, c:[[-449,-251]], poly:[[-516,-291],[-405,-274],[-398,-264],[-394,-250],[-389,-244],[-385,-222],[-388,-207],[-408,-203],[-533,-213],[-529,-257],[-525,-292],[-516,-291]], pitch:[[-493,-255],[-401,-242],[-392,-238],[-389,-233],[-388,-219],[-390,-210],[-402,-209],[-496,-215],[-493,-255]]},
  {n:"내성고등학교", a:13277, c:[[-383,-502]], poly:[[-315,-458],[-309,-554],[-454,-560],[-454,-550],[-443,-523],[-445,-459],[-332,-457],[-315,-458]], pitch:[[-431,-521],[-346,-516],[-346,-500],[-324,-499],[-326,-463],[-421,-466],[-422,-462],[-440,-463],[-436,-521],[-431,-521]]},
  {n:"서명초등학교", a:7874, c:[[-164,135]], poly:[[-88,143],[-112,175],[-122,189],[-222,145],[-247,134],[-232,117],[-211,89],[-163,108],[-160,104],[-88,143]], pitch:[[-192,122],[-111,166],[-113,170],[-124,186],[-208,147],[-192,122]]},
  {n:"용인고등학교", a:16142, c:[[-202,234]], poly:[[-265,260],[-150,311],[-139,311],[-134,303],[-128,292],[-105,251],[-94,238],[-98,223],[-182,188],[-258,157],[-267,157],[-278,172],[-275,180],[-264,195],[-258,223],[-265,252],[-265,260]], pitch:[[-203,226],[-133,256],[-152,298],[-221,269],[-203,226]]},
  {n:"교동초등학교", a:19353, c:[[-494,101]], poly:[[-384,108],[-384,121],[-441,198],[-488,181],[-523,162],[-547,122],[-569,89],[-575,45],[-571,31],[-546,10],[-516,35],[-384,108]], pitch:[[-425,148],[-442,181],[-508,148],[-491,115],[-425,148]]},
  {n:"대명여자고등학교", a:17311, c:[[-31,504]], poly:[[-40,419],[-16,436],[-3,460],[14,504],[22,530],[25,539],[50,558],[46,564],[-8,600],[-48,574],[-72,545],[-105,516],[-126,500],[-137,479],[-51,419],[-40,419]], pitch:[[-41,488],[-4,529],[-31,552],[-67,511],[-41,488]]},
  {n:"명서초등학교", a:7654, c:[[345,498]], poly:[[320,432],[418,478],[390,528],[378,525],[362,522],[354,526],[345,538],[338,541],[334,535],[323,518],[295,467],[308,430],[320,432]], pitch:[[323,473],[394,509],[386,523],[370,520],[361,520],[353,523],[342,534],[338,534],[326,514],[312,479],[323,473]]},
  {n:"부산정보관광고등학교", a:10702, c:[[-438,-804]], poly:[[-469,-854],[-364,-824],[-395,-728],[-496,-760],[-469,-854]], pitch:[[-448,-811],[-383,-791],[-396,-749],[-461,-769],[-448,-811]]},
  {n:"동해중학교", a:8585, c:[[-767,-79]], poly:[[-717,-113],[-735,-27],[-749,-12],[-784,-44],[-819,-75],[-817,-100],[-795,-150],[-717,-113]], pitch:[[-754,-128],[-755,-114],[-766,-64],[-774,-58],[-785,-63],[-812,-79],[-814,-103],[-794,-147],[-754,-128]]},
];
var LMA=[
  {n:"명륜2차아이파크 1단지아파트", cnt:18, lv:30, b:[[-867,-30,26],[-817,16,26],[-720,108,26],[-769,62,24],[-679,148,30],[-628,196,27],[-706,-4,29],[-662,39,30],[-612,84,29],[-591,-10,26],[-620,-32,22],[-734,32,25],[-687,78,25],[-637,124,25],[-584,160,24],[-580,124,9],[-618,21,30],[-671,-38,30]]},
  {n:"명륜2차아이파크 2단지아파트", cnt:5, lv:25, b:[[-558,249,25],[-542,214,25],[-475,237,17],[-483,273,25],[-442,291,23]]},
  {n:"명장협진태양맨션", cnt:3, lv:0, b:[[536,713,0],[532,692,0],[508,674,0]]},
  {n:"명장동양맨션", cnt:1, lv:0, b:[[401,800,0]]},
  {n:"부곡동대동다숲아파트", cnt:9, lv:15, b:[[-606,-152,15],[-660,-255,15],[-718,-278,14],[-614,-195,15],[-698,-224,15],[-673,-180,15],[-640,-130,15],[-620,-98,15],[-695,-126,15]]},
  {n:"무지개타운", cnt:5, lv:0, b:[[-635,-369,0],[-608,-393,0],[-601,-418,0],[-591,-447,0],[-594,-467,0]]},
  {n:"동래동일스위트아파트", cnt:9, lv:26, b:[[-218,348,26],[-114,413,26],[-161,375,26],[-260,314,26],[-253,408,26],[-159,422,26],[-266,365,26],[-198,440,26],[-167,498,26]]},
  {n:"온천장역동원로얄듀크아파트", cnt:3, lv:23, b:[[-707,-402,23],[-665,-423,17],[-648,-472,21]]},
];
var LMH=[
  {n:"세웅종합병원", x:657, z:241},
  {n:"부곡요양병원", x:-680, z:-517},
  {n:"큰으뜸내과", x:712, z:238},
  {n:"이만희이비인후과", x:614, z:182},
  {n:"이동규정형외과", x:582, z:213},
  {n:"새샘내과의원", x:570, z:151},
  {n:"서동한의원", x:310, z:62},
  {n:"제일병원", x:750, z:244},
  {n:"김형동한의원", x:380, z:126},
  {n:"제일한방병원", x:750, z:244},
];

/* ── v273 · 실사 시설 매칭 ─────────────────────────────────────
   ① 학교: OSM 학교 대지 안에 든 VLOT 매스(국토부 건물통합정보)를 그 학교의 교사동으로 본다.
   ② 아파트: OSM 아파트 동 좌표와 가장 가까운(12m 이내) VLOT 매스를 그 동으로 보고 층수를 붙인다.
   ③ 병원: OSM 병원 노드에서 가장 가까운(45m 이내) 매스를 그 병원 건물로 본다.
   매스 자체(위치·평면)는 실제 건물 데이터 그대로이고, 여기서는 이름·용도·층수만 얹는다. */
(function(){
  var i,j;
  for(i=0;i<LMA.length;i++){
    LMA[i].n=LMA[i].n.replace(/\s*아파트$/,"");
    LMA[i].x=0; LMA[i].z=0; LMA[i].h=0; LMA[i].tag=0;
  }
  /* ① 학교 */
  for(i=0;i<LMS.length;i++){
    var sc=LMS[i], best=null, bestA=0, list=[];
    for(j=0;j<NB.length;j++){
      var n=NB[j];
      if(!inPoly(sc.poly,n.x,n.z)) continue;
      list.push(n);
      n.lmS=i;
      var ar=n.w*n.d;
      if(ar>bestA){ bestA=ar; best=n; }
    }
    sc.nb=list.length;
    if(best){ sc.x=best.x; sc.z=best.z; sc.h=best.h; }
    else { sc.x=sc.c[0][0]; sc.z=sc.c[0][1]; sc.h=9; }
  }
  /* ② 아파트 — OSM 동 좌표 ↔ 가장 가까운 매스 */
  for(i=0;i<LMA.length;i++){
    var ap=LMA[i];
    for(j=0;j<ap.b.length;j++){
      var bx=ap.b[j][0], bz=ap.b[j][1], lv=ap.b[j][2];
      var nn=null, nd=12;
      for(var k=0;k<NB.length;k++){
        var m=NB[k];
        var dd=Math.hypot(m.x-bx,m.z-bz);
        if(dd<nd){ nd=dd; nn=m; }
      }
      if(!nn) continue;
      nn.lmA=i;
      if(lv>0){ nn.lv=lv; nn.h=Math.max(nn.h,lv*2.85); }
      if(lv>ap.h) ap.h=lv;
      ap.tag++;
      if(!ap.x){ ap.x=nn.x; ap.z=nn.z; }
    }
    if(!ap.x){ ap.x=ap.b[0][0]; ap.z=ap.b[0][1]; ap.h=ap.h||15; }
  }
  /* ③ 병원 */
  for(i=0;i<LMH.length;i++){
    var hp=LMH[i];
    hp.big=/병원$/.test(hp.n);
    var bn=null, bd=45;
    for(j=0;j<NB.length;j++){
      var q=NB[j], d2=Math.hypot(q.x-hp.x,q.z-hp.z);
      if(d2<bd){ bd=d2; bn=q; }
    }
    if(bn){ hp.bx=bn.x; hp.bz=bn.z; hp.bh=bn.h; if(!bn.lmH) bn.lmH=i; }
    else { hp.bx=hp.x; hp.bz=hp.z; hp.bh=9; }
    hp.d=Math.hypot(hp.x,hp.z);
  }
})();
/* 지면 폴리곤 채우기 — 카메라 앞면으로 자른 경로 (clipPoly 재사용) */
function fillGroundPoly(pts,col,alpha,lift){
  if(!pts||pts.length<3) return false;
  var wz=[],i;
  for(i=0;i<pts.length;i++){
    var x=pts[i][0], z=pts[i][1];
    wz.push([x,hgt(x,z)+(lift||0.12),z]);
  }
  if(!clipPoly(wz)) return false;
  ctx.fillStyle=rgba(col,alpha===undefined?1:alpha);
  ctx.fill();
  return true;
}
function strokeGroundPoly(pts,col,w,lift){
  if(!pts||pts.length<3) return;
  var wz=[],i;
  for(i=0;i<pts.length;i++){
    var x=pts[i][0], z=pts[i][1];
    wz.push([x,hgt(x,z)+(lift||0.14),z]);
  }
  if(!clipPoly(wz)) return;
  ctx.strokeStyle=col; ctx.lineWidth=w||1; ctx.stroke();
}
function shrinkPoly(pts,f){
  var cx=0,cz=0,i;
  for(i=0;i<pts.length;i++){ cx+=pts[i][0]; cz+=pts[i][1]; }
  cx/=pts.length; cz/=pts.length;
  var out=[];
  for(i=0;i<pts.length;i++) out.push([cx+(pts[i][0]-cx)*f, cz+(pts[i][1]-cz)*f]);
  return out;
}
/* 학교 대지·운동장 — 건물·그림자보다 먼저 깔린다 */
function drawSchoolGrounds(){
  if(S.mode==="window") return;
  var light=S.theme==="light";
  var LD=LAND[S.season]||LAND.spring;
  for(var s=0;s<LMS.length;s++){
    var sc=LMS[s];
    var d=Math.hypot(sc.c[0][0]-cam.x, sc.c[0][1]-cam.z);
    if(d>1500) continue;
    fillGroundPoly(sc.poly, gcol(light?[205,203,196]:[40,44,50]), 0.5, 0.10);
    strokeGroundPoly(sc.poly, light?"rgba(120,124,118,.45)":"rgba(150,160,175,.22)", 0.8);
    if(!sc.pitch) continue;
    /* 운동장 — 바깥은 흙 트랙, 안쪽은 잔디 */
    fillGroundPoly(sc.pitch, gcol(light?[196,146,120]:[72,58,52]), 0.95, 0.16);
    strokeGroundPoly(sc.pitch, light?"rgba(160,104,86,.7)":"rgba(140,110,96,.5)", 1.1, 0.17);
    var inner=shrinkPoly(sc.pitch, 0.74);
    fillGroundPoly(inner, gcol(light?mix(LD.grass2,[126,158,108],0.45):mix(LD.grass2,[26,42,34],0.55)), 0.95, 0.18);
    /* v300 — 운동장 트랙: 6레인 경계선과 잔디 필드. 전에는 흙 띠 하나뿐이라
       운동장이 '갈색 판'으로 보였다(사용자: 주변 건물·시설이 디테일했으면).
       가까운 학교만 그린다(화면에서 띠가 구분되는 거리). */
    if(d<900){
      var lane=light?"rgba(250,250,246,0.50)":"rgba(216,226,240,0.22)";
      for(var ln2=1;ln2<=6;ln2++){
        var lf=1-ln2*0.045;
        if(lf<0.72) break;
        strokeGroundPoly(shrinkPoly(sc.pitch,lf), lane, lw(0.7), 0.19);
      }
      /* 필드 — 하프라인과 가운데 원 */
      var cx2=0, cz2=0, pi2;
      for(pi2=0;pi2<inner.length;pi2++){ cx2+=inner[pi2][0]; cz2+=inner[pi2][1]; }
      cx2/=inner.length; cz2/=inner.length;
      var lnA=inner[0], lnB=inner[2];
      strokeGroundPoly([[lnA[0],lnA[1]],[lnB[0],lnB[1]]], lane, lw(0.6), 0.19);
      var fp=project([cx2,hgt(cx2,cz2)+0.7,cz2]);
      if(fp){
        var flat2=Math.max(0.22,Math.sin(rad(S.polar)));
        var rr=Math.max(2,fp.k*Math.min(9,Math.abs(lnB[0]-lnA[0])*0.16));
        ctx.beginPath(); ell(ctx,fp.x,fp.y,rr,rr*flat2,0,0,Math.PI*2);
        ctx.strokeStyle=lane; ctx.lineWidth=lw(0.6); ctx.stroke();
      }
    }
  }
}

function nearDistrict(x,z,pad){
  if(inPoly(DISTRICT,x,z)) return true;
  for(var i=0;i<DISTRICT.length;i++){
    var a=DISTRICT[i], b=DISTRICT[(i+1)%DISTRICT.length];
    if(distSeg(x,z,a[0],a[1],b[0],b[1])<pad) return true;
  }
  return false;
}
function distSeg(px,pz,x1,z1,x2,z2){
  var dx=x2-x1, dz=z2-z1, L=dx*dx+dz*dz;
  var t=L>0?clamp(((px-x1)*dx+(pz-z1)*dz)/L,0,1):0;
  return Math.hypot(px-(x1+dx*t), pz-(z1+dz*t));
}
/* ══════════════════════════════════════════════════════════════════
   v281 · 주변 도로망 · 단지 조경 배치 · 보행로
   · 도로: OpenStreetMap (Overpass, 2026-12-10 조회) 반경 820m.
     highway=primary/secondary/tertiary/residential/service/living_street,
     Douglas-Peucker 2.2m 단순화. 형식 "등급,폭m,x,z;x,z;…|…"
     등급 0=이면도로 · 1=3차 · 2=2차 · 3=간선. 좌표는 구역 원점 기준 m.
   · 조경: 동 매스(BDATA)·건물 발치와 겹치지 않는 실제 공터 좌표
     (2026.08 배치도 축척 환산 좌표계에서 여유거리를 재어 고른 자리)
   ══════════════════════════════════════════════════════════════ */
var ROADPACK="2,13.0,572,1024;461,1052;393,1091;354,1109;336,1112;288,1097;272,1084;256,1028;194,919;35,730;22,722;-24,704;-31,694;-59,628;-100,585;-340,381;-404,334;-475,308;-512,298;-589,289;-668,255;-713,227;-783,128;-886,39;-973,-50;-982,-66;-995,-101|0,6.4,-136,-546;-77,-575;-70,-585;-42,-664;-34,-677;70,-761;76,-770;75,-804;44,-812|0,7.4,-50,-745;-60,-766;-78,-777;-82,-784;-70,-812;-89,-827;-120,-827|1,10.0,194,-338;58,-203;-93,-204|1,10.0,504,773;469,670;434,641;368,601;317,517;283,465;272,455;271,366|1,10.0,481,-58;594,-174;627,-201;672,-217;708,-236|1,10.0,738,196;194,-338|1,10.0,781,204;1042,250|2,13.0,714,351;676,314;667,310;616,306;597,300;573,266|0,7.4,657,253;580,240;561,240|1,10.0,271,366;354,312|0,7.4,-144,-123;-93,-204|1,10.0,781,204;883,96|2,13.0,1094,69;781,204|1,10.0,271,366;269,337;265,332;246,324;204,322;199,318;189,285;186,236;177,220;165,208;91,177;34,138;19,133;-10,131;-59,132;-99,121;-129,102;-144,86;-149,68;-164,47;-170,44;-190,45;-199,53;-229,98;-269,139;-359,186;-389,214;-398,235|1,10.0,661,566;696,403;714,351|1,10.0,169,-417;271,-494|0,4.6,-262,-756;-279,-692|0,7.4,-7,-805;-22,-823;-30,-824;-57,-820;-70,-812|0,7.4,-356,-706;-308,-866;-295,-973|0,7.4,-316,-694;-267,-854;-257,-957|0,7.4,-392,-717;-345,-877;-332,-984|0,7.4,-560,-466;-588,-477;-608,-495|0,7.4,-396,-300;-544,-339;-600,-359;-679,-360;-717,-365;-730,-372;-746,-402;-790,-453|0,7.4,-719,-267;-731,-214;-735,-212;-769,-222;-815,-218;-879,-234|0,7.4,-744,-287;-741,-302;-744,-312;-773,-331;-832,-356|0,7.4,-547,-553;-559,-549;-608,-495|0,4.6,-470,-388;-467,-317|0,4.6,-552,-379;-543,-366;-544,-339|0,7.4,-423,-407;-452,-403;-461,-392;-470,-388;-513,-394;-538,-390;-592,-357|0,4.6,-495,-390;-495,-367;-543,-366|0,4.6,-445,-403;-436,-310|0,7.4,-538,-390;-554,-400;-560,-413;-560,-466|0,7.4,-973,-50;-1004,22;-1006,36;-993,58;-958,77;-941,77;-908,96;-901,104;-862,131;-816,156;-788,183;-748,197;-735,197|0,4.6,-777,-60;-788,-49;-796,-49;-820,-66;-837,-96;-851,-103|1,10.0,-611,280;-609,347;-632,420;-646,436;-720,467;-724,474;-727,521;-737,536;-757,551;-813,564;-838,579;-1102,657;-1162,687;-1182,689;-1312,650|0,7.4,157,636;172,683;172,750;181,766;178,779;174,781|0,7.4,349,739;352,607|0,7.4,315,728;317,517|0,7.4,260,477;235,595;236,600;245,604;245,702;229,727;257,743;292,754;307,769;351,789|0,7.4,374,541;414,593;472,627;495,638;544,648;557,650;578,646;592,651;604,661;608,670;609,704;630,722|0,7.4,245,702;367,746|0,7.4,376,703;464,663|0,7.4,305,724;292,754|0,4.6,73,564;67,570;66,581;89,621;91,633;89,642;72,664|0,7.4,153,406;203,483;252,454;272,455|0,7.4,174,781;217,781;248,796;260,809;262,834;276,850;278,882;322,923|0,7.4,434,641;407,689|0,7.4,245,604;352,607|0,7.4,283,465;279,715|0,4.6,104,647;122,674|0,7.4,-94,591;-72,579;-51,585;13,629;72,664;88,685;113,692;123,704|0,4.6,135,778;123,771;146,748|0,7.4,272,455;260,477;184,564|0,4.6,456,474;293,403;270,398|0,7.4,573,266;455,326;346,390;334,420|0,7.4,680,469;611,443;514,416;455,326;442,262|0,4.6,517,582;485,570;442,612|0,7.4,-348,-252;-348,-194;-85,-20|0,7.4,561,240;450,294;298,384|0,7.4,661,390;696,403|0,7.4,831,520;693,414|0,4.6,535,321;520,291|0,7.4,484,543;621,592|0,7.4,587,288;472,352;405,394;354,312|0,7.4,616,306;608,341;596,367;577,433;545,565|0,7.4,542,424;510,552|0,4.6,405,504;401,524;420,564;426,602|0,7.4,667,530;623,510|0,7.4,650,308;615,445|0,4.6,448,557;456,474|0,4.6,535,582;537,575;482,555;468,568|0,7.4,769,392;713,353|0,7.4,570,574;596,499;611,443|0,7.4,669,184;657,253|0,7.4,496,481;562,500|0,7.4,661,390;632,380|0,7.4,496,638;469,670|0,7.4,-397,-156;-355,-256|0,7.4,-231,-60;-277,-92|0,7.4,-149,70;-140,65;-129,35;-123,27;-109,38|0,7.4,129,101;162,43|0,7.4,220,166;260,104|0,7.4,455,237;499,146|0,7.4,304,300;272,263;271,253;351,186|0,7.4,7,-52;-41,133|0,7.4,402,211;474,246|0,7.4,-314,-36;-222,-175|0,7.4,369,237;402,211|0,7.4,-334,-111;-269,-207|0,7.4,-190,-13;-185,-9;-164,-14;-142,-5;-133,2;-117,26;-116,32|0,7.4,-243,63;-228,58;-220,45;-206,1;-198,-12;-190,-13|0,7.4,21,116;63,-37|0,7.4,-49,-66;-99,121|0,7.4,130,172;171,126;176,127;185,120|0,7.4,298,306;374,242|0,7.4,256,190;293,235|0,7.4,-248,118;-242,34;-248,22;-258,20;-265,12;-262,4;-271,-12;-251,-34;-245,-37;-231,-60|0,7.4,256,190;301,156|0,7.4,-124,-5;-77,-78|0,7.4,300,-180;326,-209|0,7.4,406,-60;332,-130;332,-141;300,-180;283,-182;256,-196;228,-193;217,-188|0,7.4,58,-203;58,-195;38,-177|0,7.4,90,-147;63,-37|0,7.4,342,70;399,-50|0,7.4,217,-188;235,-170;307,-132;323,-129|0,7.4,-14,-204;-49,-66|0,7.4,136,-85;-105,-148|0,7.4,462,-38;395,96|0,7.4,470,72;480,103;499,146|0,7.4,345,-66;290,46|0,7.4,462,-38;481,-58|0,7.4,666,126;627,164;625,176|0,7.4,522,-16;495,20|0,7.4,309,-132;238,20|0,7.4,594,-174;572,-98;522,-16|0,7.4,786,1;666,126|0,7.4,738,-46;617,78|0,7.4,478,55;140,-104|0,7.4,492,-7;478,-18;462,-38;399,-50;362,-53;345,-66;337,-78;341,-90;339,-108;323,-129|0,7.4,138,-188;89,-234|0,7.4,836,50;716,175|0,7.4,617,78;548,149;547,163|0,7.4,117,-166;239,-295|0,7.4,259,-158;185,-5|0,7.4,-142,-190;-142,-180;-166,-137|0,7.4,-407,-443;-427,-442;-446,-434|0,7.4,-420,-430;-402,-413;-389,-409;-335,-380;-296,-346;-275,-339;-282,-291;-277,-278;-262,-257;-266,-231;-291,-221|0,4.6,-25,-162;-95,-180|0,7.4,-302,-613;-304,-606;-300,-600;-244,-579;-148,-577|0,7.4,-407,-443;-432,-418|0,7.4,-316,-346;-306,-295|0,7.4,-134,-246;-127,-272;-107,-285;-105,-290;-103,-439|0,7.4,-196,-688;-214,-678;-225,-681;-239,-703|0,7.4,-306,-295;-370,-267|0,7.4,-227,-602;-337,-619;-496,-628;-538,-641|0,7.4,-337,-619;-316,-694|0,7.4,282,-252;228,-193|0,7.4,264,-423;248,-406;244,-391|0,4.6,627,-201;625,-230;610,-233;591,-231;552,-217|0,7.4,460,-434;430,-419;440,-404;286,-248|0,7.4,610,-20;622,-41|0,7.4,672,-217;664,-242;666,-254;632,-297;616,-306;607,-301;568,-307;565,-329;571,-361;584,-357|0,7.4,517,-250;404,-132|0,7.4,505,16;502,86;514,107;548,149|0,7.4,338,-302;244,-391|0,7.4,439,-325;326,-209|0,7.4,480,-462;519,-396|0,7.4,556,-213;441,-96|0,7.4,431,-495;430,-477;444,-462;470,-413;496,-341;498,-319|0,7.4,616,-306;616,-331;611,-335;608,-356;579,-387;537,-398;519,-396;483,-378|0,7.4,649,-20;622,-41;614,-52;608,-82;610,-101;642,-139|0,7.4,514,-253;518,-300;425,-390|0,7.4,478,-288;366,-170|0,7.4,596,4;506,94|0,7.4,610,-20;578,-43;545,-57|0,7.4,595,6;642,53|0,7.4,610,-101;578,-114|0,7.4,850,-62;786,1|0,7.4,733,-339;750,-320;771,-290|0,7.4,746,-165;753,-156|0,7.4,989,-19;741,-262|0,7.4,892,-67;715,-239|0,7.4,899,-14;753,-156;690,-94|0,7.4,672,-217;682,-174|0,7.4,1014,-453;859,-291;838,-288;814,-277;739,-197;718,-197;659,-160;642,-139|0,7.4,-293,422;-313,302;-305,289;-278,279;-271,280;-169,321;-53,393;18,430;23,435;36,488;56,543;66,557;111,600;122,605;137,600;164,562;172,559;184,564|1,10.0,-134,-664;-239,-703;-292,-687|1,10.0,-136,-546;-152,-586;-156,-620;-148,-644;-134,-664|0,7.4,594,-174;400,-364|0,4.6,-508,-564;-540,-531|0,4.6,-508,-564;-467,-522|0,4.6,-523,-549;-479,-505|0,7.0,-292,-687;-255,-677;-251,-672;-258,-650|0,7.0,-280,-685;-295,-635|0,7.4,623,510;596,583|0,7.4,627,512;643,455|0,7.4,717,-240;695,-303;689,-367;680,-393;641,-413;641,-455;656,-485|0,7.4,-355,-256;-388,-252;-405,-276;-456,-284|0,7.4,-388,-252;-382,-224;-385,-206|0,7.4,-774,137;-808,162|0,7.4,-611,280;-564,182;-551,173;-530,171;-482,192;-452,188|0,4.6,-521,204;-510,199;-497,202;-400,247|0,4.6,-453,220;-464,255;-462,262;-457,265;-462,285|0,4.6,-457,265;-420,277;-417,283;-420,296|0,4.6,-767,33;-768,25;-760,12;-708,-40;-586,71;-582,83;-586,99;-662,168|0,4.6,-636,145;-575,206|0,7.4,-869,-88;-760,12|0,4.6,-708,-40;-703,-66;-698,-71;-690,-74;-597,-49;-580,-34|0,4.6,-366,312;-389,343|0,4.6,-376,326;-358,328;-348,324;-333,304|0,4.6,-808,107;-828,131|0,4.6,-800,172;-809,181|0,4.6,-784,185;-790,194|0,4.6,-748,197;-750,214;-757,220|0,7.4,-750,214;-745,221|0,4.6,-713,227;-748,252;-756,266;-772,276;-792,297;-797,293;-798,269;-806,259;-807,247;-801,238|0,4.6,-637,428;-616,430;-557,476|1,10.0,313,-544;330,-589;344,-602;390,-587;499,-561;602,-514;621,-494;625,-471;622,-408;640,-390;674,-367;684,-314;708,-236|1,10.0,230,-518;257,-510;271,-494|1,10.0,271,-494;313,-544|1,10.0,230,-518;266,-523;313,-544|1,10.0,708,-236;717,-240;765,-284;880,-402|1,10.0,781,204;525,159|1,10.0,525,159;185,-5|0,4.6,244,654;164,660|0,4.6,186,660;195,736;201,746;200,783|0,6.4,-745,90;-783,128|0,4.6,207,537;204,613|0,4.6,517,582;472,627|0,4.6,41,645;40,682|0,4.6,22,633;16,651;18,668|0,4.6,-32,655;15,708;22,722|0,7.4,750,270;657,253|0,7.4,821,322;750,270|1,10.0,714,351;781,204|1,10.0,-398,235;-404,334|0,7.4,44,-812;-93,-712;-134,-664|0,7.4,184,564;176,579;157,636;122,674;126,684;123,704|0,7.4,123,704;119,706;99,785;90,796|0,7.4,72,664;69,672;65,766|0,7.4,123,704;138,725;148,753;174,781;115,825|0,7.4,171,734;149,754|0,7.4,643,455;681,317|0,7.4,-325,-123;-375,-154;-385,-164;-393,-164|0,7.4,-85,-20;162,43|1,10.0,-93,-204;-168,-282;-177,-417;-194,-443;-212,-460;-215,-472;-215,-482;-209,-500;-199,-512;-136,-546|0,7.4,657,253;648,308|0,7.4,399,-50;441,-96|0,7.4,323,-129;327,-129;366,-170|0,7.4,217,-188;148,-134|0,7.4,1012,-44;765,-284|0,7.4,568,-307;561,-286;552,-273;538,-269;517,-268|0,7.4,623,510;596,499|0,4.6,535,582;532,587;517,582|0,4.6,-289,-177;-242,-145|0,4.6,-281,-189;-233,-158|0,4.6,-349,-235;-281,-189|0,4.6,-348,-216;-289,-177|0,7.4,-608,-495;-640,-523|0,7.4,-560,-466;-564,-497;-534,-522|0,4.6,255,-50;223,14|0,4.6,274,-86;255,-50|0,4.6,247,-96;230,-62|0,4.6,230,-62;199,2|0,4.6,242,-56;210,7|0,4.6,285,-143;242,-56|0,4.6,73,139;103,149;130,172|0,4.6,76,126;109,136;139,162|0,4.6,80,114;115,123;148,152|0,4.6,85,101;124,112;157,142|0,4.6,96,70;140,82|0,4.6,100,54;148,68|0,4.6,104,40;156,54|0,4.6,109,19;167,34|0,4.6,112,5;173,21|0,4.6,116,-10;179,8|0,4.6,203,-75;169,-9|0,4.6,217,-104;203,-75|0,4.6,164,-93;142,-50;146,-44;135,-18|0,4.6,164,-126;151,-100|0,4.6,177,-87;143,-16|0,4.6,190,-113;177,-87|0,4.6,148,-134;203,-106|0,4.6,190,-81;157,-12|0,4.6,235,-170;190,-81|0,4.6,30,86;85,101|0,4.6,26,98;81,112|0,4.6,23,110;77,124|0,4.6,39,52;96,68|0,4.6,43,38;100,54|0,4.6,46,25;104,40|0,4.6,52,4;109,19|0,4.6,56,-10;112,5|0,4.6,60,-24;116,-10|0,4.6,67,-52;123,-37|0,4.6,71,-67;127,-52|0,4.6,74,-82;131,-68|0,4.6,83,-118;140,-104|0,4.6,87,-133;144,-118|0,4.6,-32,101;21,116|0,4.6,-29,87;25,103|0,4.6,-26,74;29,88|0,4.6,-36,114;-23,119|0,4.6,-17,41;38,55|0,4.6,-14,27;42,40|0,4.6,-10,12;46,25|0,4.6,-4,-10;52,4|0,4.6,-1,-23;56,-10|0,4.6,3,-38;60,-24|0,4.6,-93,98;-35,112|0,4.6,-89,84;-32,101|0,4.6,-86,72;-29,87|0,4.6,-82,58;-26,74|0,4.6,-75,29;-50,37|0,4.6,-72,18;-15,32|0,4.6,-68,4;-11,18|0,4.6,-59,-30;-2,-16|0,4.6,-55,-45;1,-31|0,4.6,10,-66;67,-52|0,4.6,14,-81;71,-67|0,4.6,74,-82;18,-96|0,4.6,26,-132;83,-118|0,4.6,30,-148;87,-133|0,4.6,90,-147;70,-163;62,-165;60,-159;53,-162;52,-159;34,-164|0,4.6,-42,-96;14,-81|0,4.6,-38,-110;18,-96|0,4.6,-29,-146;26,-132|0,4.6,-25,-162;30,-148|0,4.6,-21,-176;34,-164|0,7.4,171,-154;138,-188|0,7.4,244,-391;194,-338|0,7.4,355,-282;338,-302|0,4.6,-84,-83;-76,-88;10,-66|0,4.6,-114,-116;-42,-96|0,4.6,-38,-110;-109,-131|0,4.6,-173,-39;-124,-5|0,4.6,-124,-5;-74,26|0,4.6,-116,-18;-70,12|0,4.6,-165,-51;-116,-18|0,4.6,-96,-48;-61,-24|0,4.6,-145,-81;-96,-48|0,4.6,-88,-60;-56,-40|0,4.6,-137,-94;-88,-60|0,4.6,-231,-60;-181,-26|0,4.6,-223,-72;-173,-39|0,4.6,-215,-85;-165,-51|0,4.6,-196,-114;-145,-81|0,4.6,-187,-127;-137,-94|0,4.6,-314,-36;-274,-8;-271,-12|0,4.6,-304,-52;-262,-23|0,4.6,-295,-64;-251,-34|0,4.6,-287,-77;-239,-44|0,4.6,-270,-103;-223,-72|0,4.6,-261,-116;-215,-85|0,4.6,-242,-145;-196,-114|0,4.6,-233,-158;-187,-127|0,7.4,-289,-429;-306,-403;-379,-442;-407,-443|0,7.4,-266,-231;-249,-238;-235,-228;-203,-191;-156,-233;-142,-203;-142,-190|0,7.4,-277,-92;-325,-123|0,4.6,-317,-135;-270,-103|0,4.6,-309,-148;-261,-116|0,4.6,-367,-168;-317,-135|0,4.6,-359,-182;-309,-148|0,4.6,-348,-194;-352,-194;-375,-154|0,4.6,508,266;494,237|0,4.6,520,291;508,266|0,4.6,459,228;485,241|0,4.6,466,215;501,233|0,4.6,472,201;519,225|0,4.6,479,187;536,217|0,4.6,486,174;544,202|0,4.6,492,161;535,180|0,4.6,449,234;417,257;424,270|0,4.6,433,226;390,261|0,4.6,419,219;380,250|0,4.6,406,202;460,227|0,4.6,413,188;466,215|0,4.6,420,175;472,201|0,4.6,426,162;479,187|0,4.6,433,148;486,174|0,4.6,440,135;492,161|0,4.6,359,254;385,289|0,4.6,347,264;372,295|0,4.6,336,274;361,305|0,4.6,315,291;340,321|0,4.6,304,313;270,340|0,4.6,279,295;288,305;293,302;298,306;320,334|0,4.6,304,300;328,329|0,4.6,388,110;440,135|0,4.6,382,123;433,148|0,4.6,375,137;426,162|0,4.6,369,150;420,175|0,4.6,364,159;416,183|0,4.6,358,172;409,197|0,4.6,351,186;382,227|0,4.6,328,207;364,251|0,4.6,316,216;352,260|0,4.6,305,225;340,271|0,4.6,280,246;315,291|0,4.6,236,240;246,310|0,4.6,223,242;232,307|0,4.6,208,245;219,309|0,4.6,196,247;197,285;204,312|0,4.6,204,312;237,307;260,314|0,4.6,269,180;305,225|0,4.6,281,171;316,216|0,4.6,292,163;328,207|0,7.4,351,186;402,211|0,7.4,618,-15;610,-20|0,4.6,310,166;351,186|0,4.6,305,147;358,172|0,4.6,312,133;364,159|0,4.6,316,125;368,151|0,4.6,322,111;375,137|0,4.6,329,98;382,123|0,4.6,335,84;388,110|0,4.6,182,198;205,222;208,245|0,4.6,192,188;220,217;223,242|0,4.6,201,179;232,208;236,240|0,4.6,281,244;273,235;186,248|0,7.4,329,280;354,312|0,7.4,293,235;329,280|0,4.6,259,237;268,312;267,319|0,4.6,220,166;252,198;259,237|0,4.6,234,147;264,184|0,4.6,244,131;277,174|0,4.6,253,114;292,163|0,4.6,267,112;312,133|0,4.6,265,94;318,120|0,4.6,272,81;325,106|0,4.6,276,72;329,98|0,4.6,284,59;335,84|0,4.6,130,172;177,203|0,4.6,141,160;183,197|0,4.6,150,150;192,188|0,7.4,209,170;177,203|0,4.6,176,127;212,159|0,4.6,198,98;246,127|0,4.6,185,120;230,154|0,4.6,191,110;239,140|0,4.6,206,84;253,114|0,4.6,224,80;227,76;265,94|0,4.6,221,55;272,81|0,4.6,225,48;276,72|0,4.6,232,33;284,59|0,4.6,471,33;464,48|0,4.6,447,20;485,40|0,4.6,464,48;432,114|0,4.6,452,42;420,108|0,4.6,439,37;407,102|0,4.6,470,-28;439,37|0,4.6,411,23;380,89|0,4.6,443,-42;411,23|0,4.6,399,18;368,83|0,4.6,428,-43;399,18|0,4.6,386,12;354,76|0,4.6,414,-46;386,12|0,4.6,359,-1;328,64|0,4.6,383,-51;359,-1|0,4.6,347,-7;315,58|0,4.6,369,-52;347,-7|0,4.6,334,-13;302,52|0,4.6,356,-57;334,-13|0,4.6,307,-26;275,38|0,4.6,295,-32;262,32|0,4.6,282,-38;250,26|0,4.6,326,-63;307,-26|0,4.6,299,-72;282,-38|0,4.6,335,-114;295,-32|0,4.6,142,79;190,111|0,4.6,149,67;198,98|0,4.6,156,54;206,85|0,4.6,169,30;221,55|0,4.6,179,8;232,33|0,4.6,-521,204;-531,233;-464,255|1,10.0,194,-338;169,-417;30,-402;-63,-418;-122,-452;-204,-452|1,10.0,883,96;670,-114;610,-167;594,-174|0,7.4,949,-266;738,-46|0,7.4,129,101;243,201;256,300;260,314;270,325;269,337|0,7.4,-109,38;90,91|0,7.4,38,-177;7,-52|0,7.4,148,-134;119,-22|1,10.0,-77,-78;-291,-221|1,10.0,-291,-221;-355,-256;-388,-286;-396,-300;-407,-372;-423,-407;-459,-450;-519,-502;-536,-525;-544,-540;-548,-564;-538,-641;-627,-685;-672,-733;-770,-801|0,7.4,-231,-60;-176,-144|0,7.4,-190,-13;-126,-111|1,10.0,-270,-2101;-208,-2095;-194,-2089;-186,-2073;-183,-2023;-170,-2001;-157,-1990;-107,-1973;-96,-1966;-87,-1951;-78,-1866;-22,-1730;-13,-1702;-9,-1663;-22,-1603;-29,-1553;-27,-1529;-25,-1500;14,-1295;36,-1238;95,-1146;120,-1060;130,-1036;176,-958;177,-937;163,-882;206,-785;213,-764;210,-740;186,-709;149,-683;90,-655;73,-637;62,-618;58,-592;65,-565;77,-546;100,-526;140,-513;230,-518|1,10.0,-292,-687;-550,-765|0,7.4,352,607;368,601|0,4.6,204,613;162,615|1,10.0,372,295;548,211|1,10.0,354,312;372,295|0,7.4,402,211;446,121|0,7.4,351,186;395,96|0,7.4,301,156;405,280|0,7.4,301,156;342,70|0,7.4,260,104;301,156|0,7.4,260,104;290,46|0,7.4,212,74;260,104|0,7.4,212,74;238,20|0,7.4,185,120;212,74|0,7.4,162,43;212,74|0,7.4,162,43;185,-5|1,10.0,185,-5;-49,-66|1,10.0,-49,-66;-64,-70;-77,-78|0,7.4,90,91;119,-22|0,7.4,90,91;129,101|0,4.6,-95,-180;-105,-148|0,7.4,-105,-148;-121,-160|0,4.6,-105,-148;-117,-105|0,7.4,495,20;446,121|2,13.0,573,266;525,159|0,7.4,526,419;564,344;571,323;594,296|0,7.4,571,323;542,335;484,371|0,7.4,431,407;484,371|0,7.4,-246,100;-255,100;-263,94;-272,95";
var ROADS=null;
function roadsData(){
  if(ROADS) return ROADS;
  var out=[], rows=ROADPACK.split("|");
  for(var i=0;i<rows.length;i++){
    var r=rows[i]; if(!r) continue;
    var head=r.split(","); if(head.length<3) continue;
    var cls=+head[0], wd=+head[1];
    var seg=head.slice(2).join(",").split(";"), arr=[];
    for(var j=0;j<seg.length;j++){
      var p=seg[j].split(",");
      if(p.length<2) continue;
      arr.push([+p[0],+p[1]]);
    }
    if(arr.length>=2) out.push({c:cls,w:wd,p:arr});
  }
  ROADS=out; return out;
}
/* 단지 안 조경 — 5-2BL 안뜰(중앙 커뮤니티), 5-3BL 남측 공터(놀이터), 5-1BL 서측 구릉(숲) */
var PLAZA={x:391,z:266,r:10.4};
var LAWN ={x:391,z:266,rx:20,rz:14};
var POND ={x:409,z:249,rx:6.6,rz:4.6};
var PLAY ={x:484,z:433,w:30,d:18,rot:-28};
var COMM={x:348,z:118,w:26,d:14,rot:20};      /* v293 · 부대복리시설(경로당·커뮤니티) 근사 매스 */
var GATE={x:452,z:146,w:9,d:1.2,rot:26};        /* v293 · 단지 문주(정문) — 5-2BL 북측 진입부 */

/* 보행로 중심선 — 동 사이를 비켜 간 실제 폭 4.2m 포장로 */
var PATHS=[[[150,105],[184.9,105.6],[210.0,113.4],[241.1,115.1],[247.9,132.4],[258.0,194.2],[273.0,216.0],[294.0,237.6],[304.5,254.6],[318.0,268.1],[334.5,274.7],[366.9,275.1],[380.6,270.4],[390,261]],[[399,276],[401.4,288.2],[423.4,312.4],[440.6,324.6],[462.6,329.4],[471.2,334.3],[508.1,368.2],[508.9,409.1],[500.8,412.1],[483,432]],[[150,105],[150.6,109.5],[134.2,128.6],[108.6,138.9],[90.4,141.0],[34.9,139.9],[16.1,135.8],[3,126]],[[240,141],[244.9,144.0],[246.8,152.1],[255.8,165.0],[258.8,195.0],[262.5,205.5],[276.8,225.4],[321.4,270.4],[335.1,275.1],[366.9,275.1],[380.6,270.4],[390,261]]];
function nearFeature(x,z,pad){
  function ell(E,pd){
    var dx=(x-E.x)/(E.rx+pd), dz=(z-E.z)/(E.rz+pd);
    return dx*dx+dz*dz<1;
  }
  if(ell(LAWN,pad)||ell(POND,pad)) return true;
  var dx=x-PLAZA.x, dz=z-PLAZA.z;
  if(dx*dx+dz*dz<(PLAZA.r+pad)*(PLAZA.r+pad)) return true;
  var c=Math.cos(rad(PLAY.rot)), s2=Math.sin(rad(PLAY.rot));
  var lx=(x-PLAY.x)*c+(z-PLAY.z)*s2, lz=-(x-PLAY.x)*s2+(z-PLAY.z)*c;
  if(Math.abs(lx)<PLAY.w/2+pad && Math.abs(lz)<PLAY.d/2+pad) return true;
  return false;
}
/* v293 — 회전 사각형 안쪽인지(부대복리시설·문주 자리) */
function nearRect(R,x,z,pad){
  var c=Math.cos(rad(R.rot)), s=Math.sin(rad(R.rot));
  var dx=x-R.x, dz=z-R.z;
  var lx=dx*c+dz*s, lz=-dx*s+dz*c;
  return Math.abs(lx)<R.w/2+pad && Math.abs(lz)<R.d/2+pad;
}
function nearPath(x,z,pad){
  for(var i=0;i<PATHS.length;i++){
    var P=PATHS[i];
    for(var j=0;j<P.length-1;j++)
      if(distSeg(x,z,P[j][0],P[j][1],P[j+1][0],P[j+1][1])<pad) return true;
  }
  return false;
}
function inWing(b,x,z,pad){
  var c=Math.cos(rad(b.rot)), s2=Math.sin(rad(b.rot));
  var dx=x-b.x, dz=z-b.z;
  var lx=dx*c+dz*s2, lz=-dx*s2+dz*c;
  return Math.abs(lx)<b.w/2+pad && Math.abs(lz)<b.d/2+pad;
}
function inFoot(x,z,pad){
  for(var i=0;i<B.length;i++) if(inWing(B[i],x,z,pad)) return true;
  for(var j=0;j<Z6M.length;j++) if(inWing(Z6M[j],x,z,pad)) return true;
  return false;
}
var TREES=(function(){
  /* v281 — 가로수만 있던 것을 단지 조경 수목으로: 경계 가로수 · 보행로 가로수 ·
     서측 구릉 숲 · 중앙 잔디 둘레 · 놀이터 뒤편. 건물 발치·포장로·광장·연못 위에는
     세우지 않는다(배치 단계에서 걸러 낸다). */
  var out=[], x, z, i;
  var rnd=(function(seed){ var q=seed|0; return function(){ q=(q*1664525+1013904223)|0; return ((q>>>8)&0xFFFFFF)/0x1000000; }; })(20261210);
  function ok(px,pz){
    if(!inPoly(DISTRICT,px,pz)) return false;
    if(inFoot(px,pz,2.4)) return false;
    if(nearFeature(px,pz,3.0)) return false;
    if(nearRect(COMM,px,pz,3.2)||nearRect(GATE,px,pz,2.4)) return false;
    if(nearPath(px,pz,3.4)) return false;
    for(var n=0;n<out.length;n++){
      var o=out[n], dx=o.x-px, dz=o.z-pz;
      if(dx*dx+dz*dz<19.4) return false;
    }
    return true;
  }
  function add(px,pz,r,kind){ if(ok(px,pz)) out.push({x:px,z:pz,r:r,kind:kind||0}); }
  /* ① 구역 경계 가로수 — 안쪽 8m, 15m 간격 */
  for(i=0;i<DISTRICT.length;i++){
    var a=DISTRICT[i], b=DISTRICT[(i+1)%DISTRICT.length];
    var len=Math.hypot(b[0]-a[0],b[1]-a[1])||1, n=Math.max(1,Math.round(len/12));
    var nx=-(b[1]-a[1])/len, nz=(b[0]-a[0])/len;
    for(var j=0;j<n;j++){
      var t=(j+0.5)/n, px=a[0]+(b[0]-a[0])*t, pz=a[1]+(b[1]-a[1])*t;
      var ix=px+nx*8, iz=pz+nz*8;
      if(!inPoly(DISTRICT,ix,iz)){ ix=px-nx*8; iz=pz-nz*8; }
      add(ix,iz,4.2+rnd()*1.4,((i+j)%7===2)?1:0);
    }
  }
  /* ② 보행로 가로수 — 길 양옆 5.6m */
  for(var p=0;p<PATHS.length;p++){
    var P=PATHS[p];
    for(var q=0;q<P.length-1;q++){
      var A=P[q], Bp=P[q+1], L=Math.hypot(Bp[0]-A[0],Bp[1]-A[1])||1;
      var n2=Math.max(1,Math.floor(L/9.5));
      var ux=(Bp[0]-A[0])/L, uz=(Bp[1]-A[1])/L;
      for(var k=0;k<n2;k++){
        var tt=(k+0.5)/n2, mx=A[0]+(Bp[0]-A[0])*tt, mz=A[1]+(Bp[1]-A[1])*tt;
        var side=((p+k)%2)?1:-1;
        add(mx-uz*5.6*side, mz+ux*5.6*side, 4.0+rnd()*1.3, rnd()<0.22?1:0);
        add(mx+uz*5.6*side, mz-ux*5.6*side, 3.8+rnd()*1.2, rnd()<0.18?1:0);
      }
    }
  }
  /* ③ 서측 구릉(5-1BL 북서 사면) 숲 — 건물이 없는 사면 */
  for(x=-96;x<=86;x+=8){
    for(z=92;z<=150;z+=7){
      if(rnd()>0.72) continue;
      add(x+(rnd()-0.5)*6, z+(rnd()-0.5)*5, 4.4+rnd()*1.9, rnd()<0.30?1:0);
    }
  }
  /* ④ 중앙 잔디 둘레 */
  for(var a2=0;a2<24;a2++){
    var th=a2/24*Math.PI*2;
    add(LAWN.x+Math.cos(th)*(LAWN.rx+3.4+rnd()*2.0),
        LAWN.z+Math.sin(th)*(LAWN.rz+3.2+rnd()*1.8)*0.8,
        4.6+rnd()*1.4, a2%5===0?1:0);
  }
  /* ④-b v295 — 블록 안뜰 숲: 대지 잔디(안쪽 80%) 위에 수목·관목 군락을 흩뿌린다.
     동 사이 빈 잔디가 '초록 바닥'으로만 보이던 것을 직방 3D 같은 수목 띠로 채운다. */
  for(var pk=0;pk<PADS.length;pk++){
    var pad2=PADS[pk], pcx=0, pcz=0, ii;
    for(ii=0;ii<pad2.length;ii++){ pcx+=pad2[ii][0]; pcz+=pad2[ii][1]; }
    pcx/=pad2.length; pcz/=pad2.length;
    var inner=[];
    for(ii=0;ii<pad2.length;ii++) inner.push([pcx+(pad2[ii][0]-pcx)*0.78, pcz+(pad2[ii][1]-pcz)*0.78]);
    var bbx0=1e9,bbx1=-1e9,bbz0=1e9,bbz1=-1e9;
    for(ii=0;ii<inner.length;ii++){ bbx0=Math.min(bbx0,inner[ii][0]); bbx1=Math.max(bbx1,inner[ii][0]);
      bbz0=Math.min(bbz0,inner[ii][1]); bbz1=Math.max(bbz1,inner[ii][1]); }
    for(var gx2=bbx0;gx2<=bbx1;gx2+=13){
      for(var gz2=bbz0;gz2<=bbz1;gz2+=13){
        if(rnd()>0.62) continue;
        var px2=gx2+(rnd()-0.5)*9, pz2=gz2+(rnd()-0.5)*9;
        if(!inPoly(inner,px2,pz2)) continue;
        add(px2,pz2,3.6+rnd()*1.6, rnd()<0.26?1:(rnd()<0.34?2:0));
      }
    }
  }
  /* ④-c v295 — 구역 전체 숲: 블록 대지 밖(주차장·공터·경계 안쪽 빈 땅)에도
     수목을 흩어 단지 안이 '빈 포장면'으로 남지 않게 한다. 길·건물·시설은
     ok() 가 걸러 낸다. */
  var dx0=1e9,dx1=-1e9,dz0=1e9,dz1=-1e9;
  for(i=0;i<DISTRICT.length;i++){ dx0=Math.min(dx0,DISTRICT[i][0]); dx1=Math.max(dx1,DISTRICT[i][0]);
    dz0=Math.min(dz0,DISTRICT[i][1]); dz1=Math.max(dz1,DISTRICT[i][1]); }
  for(var gx3=dx0;gx3<=dx1;gx3+=15){
    for(var gz3=dz0;gz3<=dz1;gz3+=15){
      if(rnd()>0.46) continue;
      var px3=gx3+(rnd()-0.5)*11, pz3=gz3+(rnd()-0.5)*11;
      if(!inPoly(DISTRICT,px3,pz3)) continue;
      add(px3,pz3,3.4+rnd()*1.8, rnd()<0.28?1:(rnd()<0.30?2:0));
    }
  }
  /* ⑤ 놀이터 뒤편 */
  for(var a3=0;a3<10;a3++){
    var th3=a3/10*Math.PI*2;
    add(PLAY.x+Math.cos(th3)*(PLAY.w*0.62+2.4),
        PLAY.z+Math.sin(th3)*(PLAY.d*0.62+2.4), 3.8+rnd()*1.1, 0);
  }
  /* ⑥ v291 — 건물 발치 둘레 관목 띠(kind 2). 동을 빙 두른 낮은 수풀이 건물과 바닥을
     이어 주고, 발코니 아래가 허전하지 않게 한다. */
  var bushN=0, bushMax=180;
  for(var bi=0;bi<B.length && bushN<bushMax;bi++){
    var bb=B[bi], cr=Math.cos(rad(bb.rot)), sr=Math.sin(rad(bb.rot));
    for(var side=0;side<4 && bushN<bushMax;side++){
      for(var t4=0.18;t4<=0.86 && bushN<bushMax;t4+=0.34){
        var lx=(side<2?((side===0?-1:1)*(bb.w/2+2.7)):(t4-0.5)*bb.w*0.9);
        var lz=(side<2?((t4-0.5)*bb.d*0.9):((side===2?-1:1)*(bb.d/2+2.7)));
        var px=bb.x+lx*cr-lz*sr, pz=bb.z+lx*sr+lz*cr;
        var before=out.length;
        add(px,pz,1.5+rnd()*0.9,2);
        if(out.length>before) bushN++;
      }
    }
  }
  /* ⑦ v291 — 구역 경계 안쪽 관목 띠(가로수 사이를 매워 경계가 푸르게 읽히게) */
  for(i=0;i<DISTRICT.length;i++){
    var a4=DISTRICT[i], b4=DISTRICT[(i+1)%DISTRICT.length];
    var len4=Math.hypot(b4[0]-a4[0],b4[1]-a4[1])||1, n4=Math.max(1,Math.round(len4/7));
    var nx4=-(b4[1]-a4[1])/len4, nz4=(b4[0]-a4[0])/len4;
    for(var j4=0;j4<n4 && bushN<bushMax+60;j4++){
      var t5=(j4+0.5)/n4, px4=a4[0]+(b4[0]-a4[0])*t5, pz4=a4[1]+(b4[1]-a4[1])*t5;
      var ix4=px4+nx4*4.2, iz4=pz4+nz4*4.2;
      if(!inPoly(DISTRICT,ix4,iz4)){ ix4=px4-nx4*4.2; iz4=pz4-nz4*4.2; }
      var bf2=out.length;
      add(ix4,iz4,1.3+rnd()*0.8,2);
      if(out.length>bf2) bushN++;
    }
  }
  return out;
})();

/* ═══════════════════════════════════════════════════════════
   v298 · 도로변 가로수 — 주변 도로(OSM) 양옆 2.5m 에 11~14m 간격.
   ────────────────────────────────────────────────────────
   전에는 가로수가 단지 경계·보행로에만 있어, 구역을 벗어나면 회색 블록과
   아스팔트만 남았다(사용자 2026-12-11 "주변 건물이나 도로상태도 디테일하게").
   나무는 그리기 비용이 거의 없어(1,080그루가 0.2ms) 수백 그루를 더해도 프레임에
   영향이 없고, 거리 순으로 420그루까지 쓴다. 단지 안·6구역 위에는 세우지 않는다.
   ══════════════════════════════════════════════════════════ */
(function(){
  var RR=roadsData(), cand=[], i, s, k, side;
  for(i=0;i<RR.length;i++){
    var rd=RR[i]; if(rd.c<1) continue;
    var P=rd.p, step=rd.c>=3?11.5:13.5;
    for(s=0;s<P.length-1;s++){
      var A=P[s], Bp=P[s+1], L=Math.hypot(Bp[0]-A[0],Bp[1]-A[1])||1;
      var ux=(Bp[0]-A[0])/L, uz=(Bp[1]-A[1])/L, nx=-uz, nz=ux;
      var n=Math.floor(L/step);
      for(k=0;k<n;k++){
        var tt=(k+0.5)/n;
        var mx=A[0]+(Bp[0]-A[0])*tt, mz=A[1]+(Bp[1]-A[1])*tt;
        var off=rd.w*0.5+2.5;
        for(side=-1;side<=1;side+=2){
          if((k*2+side+i+ (s&1))%3===0) continue;   /* 한쪽만 선 구간을 섞어 반복감을 던다 */
          var px=mx+nx*off*side, pz=mz+nz*off*side;
          if(inPoly(DISTRICT,px,pz)) continue;
          if(inPoly(Z6,px,pz)) continue;
          if(inRoad56(px,pz,-2.5)) continue;   /* v300 — 확장 도로 노면·보도 위 */
          var dd=Math.hypot(px-350,pz-276);
          if(dd>640) continue;
          cand.push({x:px,z:pz,r:2.9+(((i*7+k*3+side+3)%5))*0.26,kind:0,d:dd});
        }
      }
    }
  }
  cand.sort(function(a,b){ return a.d-b.d; });
  for(i=0;i<cand.length && i<420;i++) TREES.push(cand[i]);
})();
var CONTOURS=(function(){
  var n=ELEV.n, g=ELEV.g, out=[], level;
  function X(j){ return (ELEV.lon0+(ELEV.lon1-ELEV.lon0)*j/(n-1)-O_LON)*KX; }
  function Z(i){ return (O_LAT-(ELEV.lat0+(ELEV.lat1-ELEV.lat0)*i/(n-1)))*KZ; }
  var mn=1e9,mx=-1e9,i,j;
  for(i=0;i<n;i++) for(j=0;j<n;j++){ mn=Math.min(mn,g[i][j]); mx=Math.max(mx,g[i][j]); }
  for(level=Math.ceil(mn);level<=Math.floor(mx);level++){
    var segs=[];
    for(i=0;i<n-1;i++){
      for(j=0;j<n-1;j++){
        var h00=g[i][j],h10=g[i][j+1],h11=g[i+1][j+1],h01=g[i+1][j];
        var x0=X(j),x1=X(j+1),z0=Z(i),z1=Z(i+1);
        var pts=[];
        function edge(ha,hb,ax,az,bx,bz){
          if((ha<level)===(hb<level)) return;
          var t=(level-ha)/(hb-ha);
          pts.push([ax+(bx-ax)*t, az+(bz-az)*t]);
        }
        edge(h00,h10,x0,z0,x1,z0);
        edge(h10,h11,x1,z0,x1,z1);
        edge(h11,h01,x1,z1,x0,z1);
        edge(h01,h00,x0,z1,x0,z0);
        if(pts.length===2) segs.push([pts[0][0],pts[0][1],pts[1][0],pts[1][1]]);
        else if(pts.length===4){
          segs.push([pts[0][0],pts[0][1],pts[1][0],pts[1][1]]);
          segs.push([pts[2][0],pts[2][1],pts[3][0],pts[3][1]]);
        }
      }
    }
    if(segs.length) out.push({h:level,segs:segs});
  }
  return out;
})();

/* ══════════════════════════════════════════════════════════════════
   6. 카메라 · 투영
      궤도 카메라: 타깃 고정 + 구면좌표(az/polar) + 반경(zoom)
      clamp: polar 12°~82°, 반경 = 기준거리/줌 (줌 0.6~4.0)
   ══════════════════════════════════════════════════════════════════ */
var cv=R.getElementById("cv"), ctx=cv.getContext("2d");
/* v306 — GPU(WebGL) 레이어. S3 는 init 에서 만든다 */
var gcv=R.getElementById("gcv");
var S3=null, S3REASON=null, S3INFO={calls:0,ms:0};
/* ══ v308 · GPU 버퍼 비율 — 해상도를 되돌린다(2.5) ══════════════════
   2026-12-12 00:05 사용자 "3D는 계속 버벅거리고 깜빡거리고 해상도는 낮아지고 …
     차라리 움직이는 차량을 없애면 어떨까? 그걸 없애고 나머지 해상도나
     부드러움을 유지하는 게 더 좋을 것 같은데"
   · v307 은 버벅임·팅김 때문에 버퍼 1.75(데스크탑 2.0)·MSAA 없음·그림자 1024² 로
     내려가 있었고, 느린 기기 안전판이 1.5 → 1.25 → 1.0 까지 더 내렸다 — 사용자가
     본 "해상도가 낮아지고"의 원인이다.
   · v308 은 30fps 상시 재렌더(차)를 없앴으므로, 해상도를 쓰는 시간도 '손가락을 대고
     있는 동안'뿐이다. 그래서 등급을 Math.min(DPR, 2.5) 로 고정하고 자동 하향을 걷었다.
     정지 화면은 그대로 들고 있고, 움직일 때만 2.5 배 버퍼로 그린다(갤럭시 975×2110).
   · MSAA 는 DPR 1.5 미만(일반 모니터)에서만 — 폰은 DPR 2.5 자체가 계단을 지운다. */
var GPU_DPR_CAP=2.5;
var GPU_T=0, GPU_SLOW=0, GPU_DPR=GPU_DPR_CAP, GPU_DN=0, GPU_LOCK=true;
function gpuCap(){ return GPU_DPR_CAP; }
function gpuDprNow(){
  return Math.max(1.0, Math.min(DPR||1, GPU_DPR_CAP));
}
var VW=0, VH=0, DPR=1, focal=500, VCY=0;
var cam={x:0,y:0,z:0}, fwd={x:0,y:0,z:1}, rgt={x:1,y:0,z:0}, upv={x:0,y:1,z:0};
var TARGET={x:350,y:70,z:276};
var PMIN=12, PMAX=82, ZMIN=0.58, ZMAX=4.0, NEAR=0.22;
var HIDE_DONG=null;   /* 4베이 단면에서 빼고 그릴 동 매스 */

function fitR(){ return S.blk<0 ? 1120 : Math.round(Math.max(blockSpan(S.blk),220)*1.55+240); }
function radiusNow(){
  var r=fitR()/S.zoom;
  /* v262 — 최대로 멀리 빼도 구역이 화면 안에 남도록 제한 (v264 '멀리' 프리셋 0.62배까지) */
  return clamp(r, 70, fitR()*1.72);
}
function blockSpan(k){
  var x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
  for(var i=0;i<B.length;i++){
    if(B[i].blk!==k) continue;
    x0=Math.min(x0,B[i].x-B[i].w/2); x1=Math.max(x1,B[i].x+B[i].w/2);
    z0=Math.min(z0,B[i].z-B[i].d/2); z1=Math.max(z1,B[i].z+B[i].d/2);
  }
  return Math.max(x1-x0, z1-z0);
}
function blkCenter(k){
  if(k<0){
    var x=0,z=0;
    for(var i=0;i<DISTRICT.length;i++){ x+=DISTRICT[i][0]; z+=DISTRICT[i][1]; }
    return {x:x/DISTRICT.length, z:z/DISTRICT.length};
  }
  var x=0,z=0,n=0;
  for(var j=0;j<B.length;j++){ if(B[j].blk!==k) continue; x+=B[j].x; z+=B[j].z; n++; }
  return {x:x/n, z:z/n};
}
/* v262 — 구역 경계 바운딩 박스: 타깃이 밖으로 나가지 않게 잡아 두는 울타리 */
var SITE_BB=(function(){
  var x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
  for(var i=0;i<DISTRICT.length;i++){
    var p=DISTRICT[i];
    if(p[0]<x0)x0=p[0]; if(p[0]>x1)x1=p[0];
    if(p[1]<z0)z0=p[1]; if(p[1]>z1)z1=p[1];
  }
  return {x0:x0,x1:x1,z0:z0,z1:z1};
})();
function syncTarget(){
  /* 타깃은 구역(또는 고른 블록) 안으로만 — 드래그·줌으로 시점이 밖으로 나가지 않는다 */
  var pad=26;
  S.tx=clamp(S.tx, SITE_BB.x0+pad, SITE_BB.x1-pad);
  S.tz=clamp(S.tz, SITE_BB.z0+pad, SITE_BB.z1-pad);
  TARGET.x=S.tx; TARGET.z=S.tz; TARGET.y=groundAt(S.tx,S.tz)+16;
}
function updateCam(){
  var r=radiusNow(), p=rad(S.polar), y=rad(S.az);
  cam.x=TARGET.x+r*Math.cos(p)*Math.sin(y);
  cam.y=TARGET.y+r*Math.sin(p);
  cam.z=TARGET.z-r*Math.cos(p)*Math.cos(y);
  /* v291 — 상태가 한 번이라도 비면(NaN) 카메라를 기본 구도로 돌린다.
     이전에는 NaN 이 그대로 투영으로 흘러 들어가 장면이 통째로 비었다. */
  if(!fin(cam.x)||!fin(cam.y)||!fin(cam.z)||!fin(TARGET.x)||!fin(TARGET.z)||!fin(S.az)||!fin(S.polar)){
    S.az=S.azT=164; S.polar=S.polarT=34; S.tx=S.txT=350; S.tz=S.tzT=276; S.zoom=S.zoomT=1.4;
    TARGET.x=350; TARGET.z=276; TARGET.y=groundAt(350,276)+16;
    r=radiusNow(); p=rad(S.polar); y=rad(S.az);
    cam.x=TARGET.x+r*Math.cos(p)*Math.sin(y);
    cam.y=TARGET.y+r*Math.sin(p);
    cam.z=TARGET.z-r*Math.cos(p)*Math.cos(y);
  }
  /* v262 — 어떤 각도·배율에서도 지면(지형) 아래로 내려가지 않는다 */
  var gy=groundAt(cam.x,cam.z)+8;
  if(cam.y<gy) cam.y=gy;
  var dx=TARGET.x-cam.x, dy=TARGET.y-cam.y, dz=TARGET.z-cam.z;
  var L=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;
  fwd.x=dx/L; fwd.y=dy/L; fwd.z=dz/L;
  rgt.x=-fwd.z; rgt.y=0; rgt.z=fwd.x;
  var rl=Math.sqrt(rgt.x*rgt.x+rgt.z*rgt.z)||1;
  rgt.x/=rl; rgt.z/=rl;
  upv.x=rgt.y*fwd.z-rgt.z*fwd.y;
  upv.y=rgt.z*fwd.x-rgt.x*fwd.z;
  upv.z=rgt.x*fwd.y-rgt.y*fwd.x;
}
function project(p){
  var dx=p[0]-cam.x, dy=p[1]-cam.y, dz=p[2]-cam.z;
  var zv=dx*fwd.x+dy*fwd.y+dz*fwd.z;
  if(zv<6) return null;
  var k=focal/zv;
  return {x:VW/2+(dx*rgt.x+dy*rgt.y+dz*rgt.z)*k,
          y:VCY-(dx*upv.x+dy*upv.y+dz*upv.z)*k, z:zv, k:k};
}
/* v272 — 실내 1~5m 에서도 쓰는 투영. project() 는 6m 밖만 그린다(실외 뷰 기준) */
/* v291 — 배지 앵커용 투영. 동이 카메라 뒤나 근평면 안쪽이어도 화면 밖 방향으로 점을
   내놓는다(카드가 화면 가장자리에라도 서서 '26개 동 모두'를 지킨다). */
function anchorPx(x,y,z){
  var p=project([x,y,z]);
  if(p) return p;
  var c=toCam([x,y,z]);
  if(!fin(c.x)||!fin(c.y)||!fin(c.z)) return null;
  var zz=Math.max(0.8,Math.abs(c.z));
  var px=VW/2+c.x*focal/zz, py=VCY-c.y*focal/zz;
  if(c.z<0){ px=VW/2-(px-VW/2); py=VCY-(py-VCY); }
  if(!fin(px)||!fin(py)) return null;
  return {x:clamp(px,-VW*1.5,VW*2.5), y:clamp(py,-VH*1.5,VH*2.5), z:c.z, k:focal/zz};
}
function projectNear(p,minz){
  var dx=p[0]-cam.x, dy=p[1]-cam.y, dz=p[2]-cam.z;
  var zv=dx*fwd.x+dy*fwd.y+dz*fwd.z, mn=minz||0.22;
  if(zv<mn) return null;
  var k=focal/zv;
  return {x:VW/2+(dx*rgt.x+dy*rgt.y+dz*rgt.z)*k,
          y:VCY-(dx*upv.x+dy*upv.y+dz*upv.z)*k, z:zv, k:k};
}
function toCam(p){
  var dx=p[0]-cam.x, dy=p[1]-cam.y, dz=p[2]-cam.z;
  return {x:dx*rgt.x+dy*rgt.y+dz*rgt.z, y:dx*upv.x+dy*upv.y+dz*upv.z, z:dx*fwd.x+dy*fwd.y+dz*fwd.z};
}
/* v298 — 상자 수천 개를 투영할 때마다 배열·객체를 새로 만들지 않는다.
   결과를 넘겨준 자리에 채운다(곸바로 읽고 버리는 곳에서만 쓴다).
   주변 4,300동 × 2번 × {입력배열 + 출력객체} = 프레임당 1.7만 개 쓰레기가
   GC 멈칩을 만들던 것을 없앤다. */
var PJA={x:0,y:0,z:0,k:0}, PJB={x:0,y:0,z:0,k:0};
/* v300 — 주변 건물 투영 스크래치(코너 4 + 꼭대기 4 + 파라펫 안쪽 4). */
var NBX=[], NB_CB=[], NB_CT=[], NB_IQ=[], NBX0=0;
/* v300 — vEdge 계산 결과 네 점(층 띠·창틀용) */
var EBX=[pjBox(),pjBox(),pjBox(),pjBox()];   /* 모듈 로드 시 바로 채운다(6구역 매스가 먼저 그려질 수 있다) */
function ebScratch(){ if(!EBX.length){ for(var _e=0;_e<4;_e++) EBX.push(pjBox()); } }
function nbScratch(){
  for(var _i=0;_i<12;_i++) NBX.push(pjBox());
  for(_i=0;_i<4;_i++){ NB_CB.push(NBX[_i]); NB_CT.push(NBX[4+_i]); NB_IQ.push(NBX[8+_i]); }
  NBX0=1; ebScratch();
}
/* ══ v300 · 작은 집 묶어 그리기 ──────────────────────────────────────
   11px 미만 집이 프레임에 2,000채 넘는다. 채마다 채우기 두 번씩 하면 4,000번이라
   화질 단계가 내려간다. 색(톤 13 × 거리 12칸)별로 좌표만 모아 두었다가 한 경로로 채운다.
   거리 칸이 다른 묶음이 바뀔 때 비우므로 '먼 것 먼저' 순서도 지켜진다. */
var TINYB={}, TINYN=0, TINYC=null;
function tinyFlush(){
  if(!TINYN) return;
  var keys=[], kk;
  for(kk in TINYB) if(TINYB[kk]&&TINYB[kk].n) keys.push(+kk);
  keys.sort(function(a,b){ return (b%12)-(a%12); });   /* 먼 거리 칸부터 */
  if(!TINYC) TINYC={};
  var i, b, c;
  for(var ki=0;ki<keys.length;ki++){
    kk=keys[ki]; b=TINYB[kk];
    c=TINYC[kk];
    if(!c) c=TINYC[kk]=tinyColors((kk/12)|0, kk%12);
    if(b.w.length){
      ctx.beginPath();
      for(i=0;i<b.w.length;i+=4) ctx.rect(b.w[i],b.w[i+1],b.w[i+2],b.w[i+3]);
      ctx.fillStyle=c.w; ctx.fill();
    }
    if(b.r.length){
      ctx.beginPath();
      for(i=0;i<b.r.length;i+=8){
        ctx.moveTo(b.r[i],b.r[i+1]); ctx.lineTo(b.r[i+2],b.r[i+3]);
        ctx.lineTo(b.r[i+4],b.r[i+5]); ctx.lineTo(b.r[i+6],b.r[i+7]);
        ctx.closePath();
      }
      ctx.fillStyle=c.r; ctx.fill();
    }
    b.w.length=0; b.r.length=0; b.n=0;
  }
  TINYN=0;
}
function tinyColors(tone,bk){
  var tn=NBT[tone]||NBT[0], darkT=(S.theme==="dark"), dist=bk*90+45;
  var wallC=darkT?mix(tn.f,[18,22,28],0.70):mix(tn.f,tn.s,0.46);
  if(LGT.dir>0.02 && !darkT) wallC=mix(wallC,[255,252,244],0.10*LGT.dir);
  var roofC=darkT?mix(tn.t,[20,26,36],0.80):mix(tn.t,[228,235,245],0.44);
  return {w:rgba(nfog(wallC,dist),0.95), r:rgba(nfog(roofC,dist),0.96)};
}
function projS(x,y,z,o){
  var dx=x-cam.x, dy=y-cam.y, dz=z-cam.z;
  var zv=dx*fwd.x+dy*fwd.y+dz*fwd.z;
  if(zv<6) return false;
  var k=focal/zv;
  o.x=VW/2+(dx*rgt.x+dy*rgt.y+dz*rgt.z)*k;
  o.y=VCY-(dx*upv.x+dy*upv.y+dz*upv.z)*k;
  o.z=zv; o.k=k;
  return true;
}
function scr(c){ return {x:VW/2+c.x*focal/c.z, y:VCY-c.y*focal/c.z}; }
/* v300 — 수직 모서리 위, 지면에서 t(m) 높이의 화면 좌표.
   ***건물 층 띠·창틀은 층마다 4점을 다시 project() 했다(20층 건물 한 면에 80점).***
   수직선은 카메라 공간에서 (r, u, z) 가 높이에 대해 1차식이라, 바닥 투영 한 점만 있으면
   어떤 높이든 계산으로 바로 나온다 — 투영 0회, 객체 0개.
     r = dx·rgt.x + dz·rgt.z (수직 이동과 무관: rgt.y=0)
     u = u0 + t·upv.y ,  z = z0 + t·fwd.y
   ※ rgt 는 y 성분이 없고, 위 방향은 월드 +y 다. */
function vEdge(B,t,o){
  var zv=B.z+t*fwd.y;
  if(zv<8||!fin(zv)) return false;
  var k=focal/zv;
  o.z=zv; o.k=k;
  o.x=VW/2+((B.x-VW/2)*B.z*k0f)*k;
  o.y=VCY-((VCY-B.y)*B.z*k0f)*k;
  return true;
}
var k0f=1;   /* 1/focal — vEdge 에서 쓴다(resize 끝에 갱신) */
/* 근평면 클리핑 후 채우기 */
function fill3(pts, style, stroke){
  var cp=[], i;
  for(i=0;i<pts.length;i++) cp.push(toCam(pts[i]));
  var out=[];
  for(i=0;i<cp.length;i++){
    var a=cp[i], b=cp[(i+1)%cp.length];
    var ain=a.z>=NEAR, bin=b.z>=NEAR;
    if(ain) out.push(scr(a));
    if(ain!==bin){
      var t=(NEAR-a.z)/(b.z-a.z);
      out.push(scr({x:a.x+(b.x-a.x)*t, y:a.y+(b.y-a.y)*t, z:NEAR}));
    }
  }
  if(out.length<3) return;
  ctx.beginPath();
  ctx.moveTo(out[0].x,out[0].y);
  for(i=1;i<out.length;i++) ctx.lineTo(out[i].x,out[i].y);
  ctx.closePath();
  if(style){ ctx.fillStyle=style; ctx.fill(); }
  if(stroke){ ctx.strokeStyle=stroke; ctx.lineWidth=1; ctx.stroke(); }
}

/* ══════════════════════════════════════════════════════════════════
   7. 햇빛 판정 (동·층·라인)
   ══════════════════════════════════════════════════════════════════ */
function hitBox(px,py,pz,dx,dy,dz,b){
  var c=Math.cos(rad(b.rot)), s=Math.sin(rad(b.rot));
  var rx=px-b.x, rz=pz-b.z;
  var lx=rx*c+rz*s, lz=-rx*s+rz*c;
  var vx=dx*c+dz*s, vz=-dx*s+dz*c;
  var hw=b.w/2+0.4, hd=b.d/2+0.4;
  var y0=(b.gyLow===undefined?b.gy:b.gyLow)-0.4, y1=b.gy+b.H+0.4;
  var t0=-1e9, t1=1e9, a,bb,tmp;
  if(Math.abs(vx)<1e-7){ if(Math.abs(lx)>hw) return null; }
  else { a=(-hw-lx)/vx; bb=(hw-lx)/vx; if(a>bb){tmp=a;a=bb;bb=tmp;} t0=Math.max(t0,a); t1=Math.min(t1,bb); }
  if(Math.abs(vz)<1e-7){ if(Math.abs(lz)>hd) return null; }
  else { a=(-hd-lz)/vz; bb=(hd-lz)/vz; if(a>bb){tmp=a;a=bb;bb=tmp;} t0=Math.max(t0,a); t1=Math.min(t1,bb); }
  if(Math.abs(dy)<1e-7){ if(py<y0||py>y1) return null; }
  else { a=(y0-py)/dy; bb=(y1-py)/dy; if(a>bb){tmp=a;a=bb;bb=tmp;} t0=Math.max(t0,a); t1=Math.min(t1,bb); }
  if(t1<t0||t1<0.6) return null;
  return Math.max(t0,0.6);
}
/* 선택 라인의 창 위치 — 전면 파사드를 좌·중·우 3개로 나눔 */
function unitPoint(b,f,line){
  var c=Math.cos(rad(b.rot)), s=Math.sin(rad(b.rot));
  var nx=-s, nz=c;                       /* 전면(남측) 법선 */
  var tx=c, tz=s;                        /* 파사드 방향 */
  var off=((line===undefined?1:line)-1)*b.w*0.30;
  var y=b.gy+(f-1)*FLOOR_H+1.35;
  return {x:b.x+nx*(b.d/2+0.7)+tx*off, y:y, z:b.z+nz*(b.d/2+0.7)+tz*off, nx:nx, nz:nz, tx:tx, tz:tz};
}
/* 지형(능선)이 태양 광선을 가리는지 — 8m 간격으로 지면 높이와 비교 */
function terrainShade(p,d){
  if(p.y>TERRAIN.max+1) return false;
  for(var s=6;s<=560;s+=8){
    var y=p.y+d.y*s;
    if(y<groundAt(p.x+d.x*s,p.z+d.z*s)-0.15) return true;
    if(y>TERRAIN.max+1.5) return false;
  }
  return false;
}
/* 창면과 해 방향의 코사인 문턱 (v315)
   · 0.02 이하 — 해가 창 뒤(back)
   · 0.08 이하 — 해가 창면을 스치는 각도(graze). 예전에는 문턱이 0.02 라 89° 스침까지
     '햇빛'으로 보아, 배지는 햇빛인데 마루·미니 평면도에는 아무 표시가 없는 어긋남을 만들었다.
   지금은 배지·마루·평면도가 같은 기준을 쓴다. */
var SUN_FACE_MIN=0.02, SUN_GRAZE_MIN=0.08;
function shadeAt(b,f,tmin,line){
  var sun=sunAt(tmin);
  if(sun.alt<=0.6) return {state:"night", sun:sun, occ:null};
  var p=unitPoint(b,f,line);
  var d=sunVec(sun.alt,sun.az);
  var face=p.nx*d.x+p.nz*d.z;
  if(face<=SUN_FACE_MIN) return {state:"back", sun:sun, occ:null};
  if(face<=SUN_GRAZE_MIN) return {state:"graze", sun:sun, occ:null};
  if(terrainShade(p,d)) return {state:"shade", sun:sun, occ:null, terr:true};
  var best=null,bestT=1e9;
  for(var i=0;i<B.length;i++){
    if(B[i].id===b.id) continue;
    var tt=hitBox(p.x,p.y,p.z,d.x,d.y,d.z,B[i]);
    if(tt!==null&&tt<bestT){ bestT=tt; best=B[i]; }
  }
  /* v268 — 옆 6구역 매스도 우리 창가 일조를 가릴 수 있다(시트 토글, 기본 켜짐) */
  if(S.z6sun!==false){
    for(var iz=0;iz<Z6M.length;iz++){
      var tz6=hitBox(p.x,p.y,p.z,d.x,d.y,d.z,Z6M[iz]);
      if(tz6!==null&&tz6<bestT){ bestT=tz6; best=Z6M[iz]; }
    }
  }
  return {state:best?"shade":"sun", sun:sun, occ:best, t:tmin};
}
function dayMinutes(b,f,line){
  var sp=daySpan(), lit=0, step=10;
  var start=Math.floor((sp.rise-10)/step)*step, end=Math.ceil((sp.set+10)/step)*step;
  for(var t=start;t<=end;t+=step){ if(shadeAt(b,f,t,line).state==="sun") lit+=step; }
  return lit;
}
function litUntil(b,f,tmin,line){
  var sp=daySpan(), lit=0, step=10;
  var start=Math.floor((sp.rise-10)/step)*step;
  for(var t=start;t<tmin;t+=step){ if(shadeAt(b,f,t,line).state==="sun") lit+=step; }
  return lit;
}

/* ══════════════════════════════════════════════════════════════════
   8. 렌더 — 하늘 · 지형 · 구역 · 그림자 · 건물
   ══════════════════════════════════════════════════════════════════ */
var LABELS=[];
var BADGES=[];      /* v266 — 화면에 그린 동 배지(탭 판정용) */
var PLANHIT=[];    /* v266 — 미니 평면도의 방 영역(탭 판정용) */
function syncHudVar(){ /* v273 — HUD 를 걷었으므로 화면 위에 겹치는 것이 없다(호환용 빈 함수) */ }
function syncHudSoon(){}
/* ══ v294 · 화질 단계 (DPR) ══════════════════════════════════════════
   사용자 요청 "3D 지도는 화질 개선을 좀 더 진행해주고".
   v293 까지는 DPR 을 2 로 막아 두어 갤럭시(기기 DPR 3.5)에서도 2배로만 그렸다 —
   배지 글씨·건물 외곽선·차선이 실제 픽셀보다 성기게 그려져 흐릿했다.
   v294 는 기기 DPR 을 3 까지 쓰고(선명도 2.25배), 그리는 시간이 예산을 넘으면
   한 단계씩 낮췄다가(3 → 2.4 → 2.0 → 1.6) 가벼워지면 다시 올린다 —
   기기·화면·장면(FPS)에 맞는 값을 스스로 찾는다.
   ※ 캔버스 버퍼는 정수 픽셀이라, 변환은 DPR 이 아니라 실제 비율(wpx/VW)로 잡는다.
     DPR 2.75 같은 값에서도 1:1 픽셀 대응이 되어 흐려지지 않는다. */
var DPR_MAX=2.5, DPR_LOCK=2.5;
/* ══ v308 — 2D 오버레이(배지·이름표·태양궤적) 캔버스도 기기 DPR 을 그대로 살린다(상한 2.5)
   움직일 때만 그리는 층이라 버퍼가 커도 프레임 비용이 들지 않고, 배지 글씨·얇은 선이
   쨍하게 보인다(v307 은 2.0 으로 묶어 두었다). */
/* ══ v305 · 화질은 한 번 정하고 쓰는 동안 바꾸지 않는다 (버퍼 재할당 제거)
   ────────────────────────────────────────────────────────────────
   [증상] 2026-12-11 20:00 사용자 "3d 지도가 버벅대는 원인을 파악하고 해법을 적용해줘"
     갤럭시 실기기에서 v303.1(동작 중 DPR 2.15 · 정지 후 3.0)으로도 여전히 끊긴다.
   [원인 — 계측] 손가락이 닿는 순간과 떼고 240ms 뒤에 `cv.width` 를 다시 잡았다.
     캔버스는 폭·높이를 넣는 순간 버퍼(텍스처)를 새로 만들고 전부 지운다 — 실측에서
     한 번 재할당에 25~35ms(같은 조건 그리기의 30% 추가)가 붙었고, 그 한 프레임이
     드래그 시작과 끝에서 눈에 보이는 '툭' 이었다. 해상도를 낮춰 아낀 래스터 시간보다
     재할당 비용이 더 컸다(DPR 3.0→1.0 으로 낮춰도 그리기 시간은 16% 만 줄었다 —
     이 장면은 채우기보다 경로·상태 호출(JS)이 병목이다).
   [해법] DPR 을 기기값(최대 3.0)으로 한 번 정하고 그대로 쓴다. 동작 중에는 해상도
     대신 '그리는 양'(주변동 묶음·입면 예산·나무)을 줄인다 — 재할당 0회, 선명도
     변화 0회, 드래그 시작·끝의 스파이크 0회. 아주 느린 기기만 20초에 한 번씩
     (손가락이 없고 화면이 멈춘 뒤에) 한 단계 낮춘다. */
var DPR_LIVE=DPR_LOCK, DPR_IDLE=DPR_LOCK;   /* 호환용 — v305 부터 둘은 같다 */
var QI=0, QLOCK=false, DPROVR=0;
var QSTAT={t:0,dt:16.7,draw:4,cool:0,dn:0,up:0,slow:0};
function dprCap(){ return Math.min(window.devicePixelRatio||1, DPR_MAX); }
function dprNow(){
  if(DPROVR) return DPROVR;
  return Math.max(1, Math.min(dprCap(), DPR_LOCK));
}
/* 화면 선 굵기 — 기기 픽셀 1개보다 얇게 그리면 안티앨리어싱에 먹혀 흐려진다.
   v300 — 굵기를 '기기 픽셀 정수 배'로 맞춘다(1.0·2.0·3.0 픽셀). 반 픽셀에 걸친
   선은 안티앨리어싱으로 양쪽에 번져 회색으로 흐려지는데, 정수 픽셀 선은 또렷하다. */
function lw(v){
  var px=Math.max(1, Math.round((v||0)*DPR));
  return px/DPR;
}
/* 기기 픽셀 격자에 맞추기 — 글씨·테두리가 반픽셀에 걸려 번지는 것을 막는다 */
function snapPx(v){ return Math.round(v*DPR)/DPR; }
/* v308 — 해상도 사다리 폐지. 2D 오버레이도 Math.min(DPR, 2.5) 로 고정하고,
   화면이 느려도 해상도를 바꾸지 않는다(재할당 25~35ms + 흐려지는 화면).
   움직이는 동안만 그리는 구조라 평소 부하는 사실상 0 이다. */
function qualityTick(now,dt){
  if(QLOCK||DPROVR) return;
  if(S3&&S3.ok) return;              /* GPU 경로 — 해상도는 고정 */
  if(now-(QSTAT.t||0)<900) return;
  QSTAT.t=now;
  QSTAT.dt+=(Math.min(64,dt)-QSTAT.dt)*0.30;
  QSTAT.draw+=((PERF.last||4)-QSTAT.draw)*0.30;
  QSTAT.slow=0;
}
/* v305 — 동작 중 모드는 더 이상 해상도를 바꾸지 않는다(재할당 = 끊김).
   동작 중에는 '그리는 양'만 줄인다(FASTQ). */
function setInter(on){
  on=!!on;
  if(S.inter===on) return;
  S.inter=on;
  S.dirty=true;
}
function resize(){
  var r=cv.getBoundingClientRect();
  /* v273 — 전환 중 0 크기가 들어오면 이전 크기를 그대로 쓴다(캔버스 버퍼가 1~2px 로 줄어
     화면이 비는 원인). 다음 프레임에 다시 잰다. */
  /* v297 — 숨은 화면(3D 가 display:none 인 팬)에서는 0×0 이 영원히 계속돼,
     이 재시도가 매 프레임 자기를 다시 걸었다(유휴 1.6초에 532ms·CPU 32%,
     홈이 초당 13장이던 원인). 이제 6번까지만 다시 걸고 멈춘다 —
     다시 보이면 tick 이 한 번 깨운다. */
  if(r.width<8||r.height<8){
    if(!resize._q&&(resize._n||0)<6){
      resize._n=(resize._n||0)+1; resize._q=1;
      requestAnimationFrame(function(){ resize._q=0; resize(); if(cv.width>8) draw(); });
    }
    return;
  }
  resize._n=0;
  VW=r.width; VH=r.height;
  DPR=dprNow();
  var wpx=Math.max(8,Math.round(VW*DPR)), hpx=Math.max(8,Math.round(VH*DPR));
  var realloc=false;
  if(cv.width!==wpx||cv.height!==hpx){ cv.width=wpx; cv.height=hpx; realloc=true; }
  /* 실제 버퍼 비율로 변환 — 반올림된 픽셀과 1:1 로 맞춘다 */
  ctx.setTransform(wpx/VW,0,0,hpx/VH,0,0);
  /* 픽셀 격자에 붙은 얇은 선이 흐려지지 않게 */
  ctx.imageSmoothingEnabled=true;
  /* v306 — WebGL 레이어도 같은 CSS 크기로 맞춘다(버퍼 비율은 GPU 쪽에서 한도) */
  if(S3&&S3.ok){ try{ S3.resize(VW,VH,gpuDprNow()); GPU_DPR=gpuDprNow();
      /* GPU 버퍼가 새로 잡혔으면(지난 그림이 사라졌으면) 바로 다시 그린다 */
      if(!S3.blank||S3.blank()) S.dirty=true; }catch(e){ S3REASON="resize:"+(e&&e.message); } }
  syncDockVar();
  updateFocal();
  collectUIBOX();
  /* v300 — 화질 단계·크기가 막 바뀐 직후(버퍼 재할당)의 한두 프레임은 판단에서 뺀다.
     크기가 그대로인 resize(레이아웃 재측정)에서는 유예를 늘리지 않는다 — 그러면
     화질 판단이 영영 막힌다. */
  if(realloc){
    QSTAT.cool=Math.max(QSTAT.cool||0, performance.now()+900);
    /* v301 — 버퍼가 새로 잡히면 캔버스는 '빈 종이'가 된다(폭·높이를 넣는 순간 지워진다).
       그 뒤 아무도 그리지 않으면 흰 화면이 그대로 남는다 — 반드시 다음 프레임에 다시 그린다. */
    S.dirty=true; S.reallocN=(S.reallocN||0)+1;
  }
}
/* 전체화면 하단 독 높이를 CSS 변수로 넘긴다 — 그 위로 프리셋·줌 버튼을 올린다 */
function syncDockVar(){
  var fs=!!(R.host&&R.host.classList.contains('s3-fs'));
  var d=el.dock;
  var h=0;
  if(fs&&d) h=d.offsetHeight||0;
  S.dockH=h;
  if(R.host&&fs&&h) R.host.style.setProperty('--s3-dock', h+'px');
  /* v264 — 독이 덮는 만큼 장면의 중심을 위로 올려, 가리는 영역 없이 구성한다 */
  S.cyT=fs?clamp(h*0.5,0,150):0;
  if(!fs) S.cy=0;
}
function updateFocal(){
  var fs=!!(R.host&&R.host.classList&&R.host.classList.contains("s3-fs"));
  var hf=S.mode==="window"?52:44;
  if(fs) hf=S.mode==="window"?50:38;
  focal=(VW*0.5)/Math.tan(rad(hf/2));
  if(S.mode==="window") focal*=S.wzoom;
  /* v291 — 어떤 이유로든 화각이 비면 기본값으로 돌린다(NaN 투영 → 빈 화면 방지) */
  if(!fin(focal)||focal<20) focal=Math.max(120,VH*0.62);
  VCY=VH*0.5-(S.cy||0);
  if(!fin(VCY)) VCY=VH*0.5;
  k0f=1/(focal||500);   /* v300 — vEdge(수직 모서리 높이→화면) 용 */
}
function fog(col,dist){
  var t=clamp((dist-900)/3400,0,0.30);
  return mix(col,C("horizon"),t);
}
function skyColors(sun){
  /* v293 — 고도 구간을 smoothstep 으로 이어 밤 → 여명(짙은 청보라 + 붉은 지평선)
     → 낮(푸른 하늘)까지 끊김 없이 흐른다. 해가 지평선 아래여도 하늘은 이미 밝아진다. */
  var p=PAL[S.theme], LM=lightModel(sun), dk=(S.theme==="dark");
  var dawnTop=dk?[14,18,34]:[62,86,134];
  var dawnMid=dk?[26,30,48]:[136,138,170];
  var dawnHor=dk?[52,42,46]:[248,182,148];
  var top=mix(p.night,dawnTop,LM.dusk);
  top=mix(top,p.skyTop,LM.day*(0.55+0.45*LM.day));
  var mid=mix(p.night,dawnMid,LM.dusk);
  mid=mix(mid,mix(p.skyMid,p.skyWarm,LM.warm*0.35),LM.day);
  var hor=mix(p.night,dawnHor,LM.dusk);
  hor=mix(hor,p.horizon,LM.day);
  hor=mix(hor,p.skyWarm,LM.warm*0.50);
  return {top:top,mid:mid,hor:hor,dayT:LM.day,warm:LM.warm};
}
function drawSkyLine(sc){
  var far=project([cam.x+fwd.x*60000,0,cam.z+fwd.z*60000]);
  var hY=far?far.y:VH*0.55;
  hY=clamp(hY,-VH*3,VH*1.6);
  if(hY>-1){
    var span=S.mode==="window"?180:300;
    var g=ctx.createLinearGradient(0,Math.max(0,hY-span),0,Math.max(1,hY));
    g.addColorStop(0,rgba(sc.top));
    g.addColorStop(S.mode==="window"?0.42:0.62,rgba(sc.mid));
    g.addColorStop(1,rgba(sc.hor));
    ctx.fillStyle=g; ctx.fillRect(0,0,VW,Math.min(VH,hY+1));
    drawHills(hY,sc);
  }
  return hY;
}
function drawHills(hY,sc){
  var sh=S.theme==="light";
  var far=mix(C("ground2"),C("neighbor"),0.4);
  for(var l=0;l<2;l++){
    var amp=hY*0.055+6-l*2, off=l*53+11;
    ctx.beginPath();
    ctx.moveTo(-20,hY+1.5);
    for(var x=-20;x<=VW+20;x+=14){
      var y=hY-(Math.abs(Math.sin((x+off)*0.0068))*amp*0.9+Math.sin((x+off)*0.0029)*amp*0.45+amp*0.35);
      ctx.lineTo(x,y);
    }
    ctx.lineTo(VW+20,hY+2);
    ctx.closePath();
    ctx.fillStyle=rgba(far,sh?(l===0?0.26:0.46):(l===0?0.33:0.55));
    ctx.fill();
  }
}
function drawGroundBase(hY){
  var top=Math.max(hY===undefined?0:hY,-4);
  var g=ctx.createLinearGradient(0,top,0,VH);
  g.addColorStop(0,rgba(mix(C("ground2"),C("horizon"),0.55)));
  g.addColorStop(0.22,rgba(C("ground2")));
  g.addColorStop(1,rgba(C("ground")));
  ctx.fillStyle=g;
  ctx.fillRect(0,top,VW,VH-top);
}
/* 지형 메시 — 격자 + 바깥 한 겹(평평) */
function drawTerrain(sun){
  var n=ELEV.n, g=ELEV.g, i, j;
  function X(jj){ return (ELEV.lon0+(ELEV.lon1-ELEV.lon0)*jj/(n-1)-O_LON)*KX; }
  function Z(ii){ return (O_LAT-(ELEV.lat0+(ELEV.lat1-ELEV.lat0)*ii/(n-1)))*KZ; }
  function H(ii,jj){ return g[clamp(ii,0,n-1)][clamp(jj,0,n-1)]; }
  var sd=sunVec(Math.max(sun.alt,0),sun.az);
  var lo=C("terrLo"), hi=C("terrHi");
  var minH=TERRAIN.min, maxH=TERRAIN.max;
  var cells=[];
  for(i=-1;i<n-1;i++){
    for(j=-1;j<n-1;j++){
      var x0=X(j),x1=X(j+1),z0=Z(i),z1=Z(i+1);
      var h00=H(i,j),h10=H(i,j+1),h11=H(i+1,j+1),h01=H(i+1,j);
      var cx=(x0+x1)/2, cz=(z0+z1)/2;
      var d2=(cx-cam.x)*(cx-cam.x)+(cz-cam.z)*(cz-cam.z);
      var ring=Math.min(Math.min(i+1,j+1),Math.min(n-2-i,n-2-j));
      cells.push({d2:d2,ring:ring,x0:x0,x1:x1,z0:z0,z1:z1,h00:h00,h10:h10,h11:h11,h01:h01});
    }
  }
  cells.sort(function(a,b){ return b.d2-a.d2; });
  for(var k=0;k<cells.length;k++){
    var c=cells[k];
    if(!inView(c.x0,c.z0,c.x1,c.z1)) continue;
    if(c.ring<0) continue;
    var pts=[[c.x0,c.h00,c.z0],[c.x1,c.h10,c.z0],[c.x1,c.h11,c.z1],[c.x0,c.h01,c.z1]];
    var pr0=project(pts[0]);
    if(!pr0) continue;
    var hm=(c.h00+c.h10+c.h11+c.h01)/4;
    var t=clamp((hm-minH)/Math.max(1,maxH-minH),0,1);
    var col=mix(lo,hi,t);
    var dzdx=(c.h10+c.h11-c.h00-c.h01)/2/(c.x1-c.x0);
    var dzdz=(c.h01+c.h11-c.h00-c.h10)/2/(c.z1-c.z0);
    var nx=-dzdx, ny=1, nz=-dzdz, nl=Math.sqrt(nx*nx+1+nz*nz);
    var nd=Math.max(0,(nx*sd.x+ny*sd.y+nz*sd.z)/nl);
    /* v293 — 지형도 하늘광+직사광을 연속으로 받는다(예전엔 밤에도 0.90 고정이라
       여명에 지면만 새파랗게 밝았다) */
    var LM=lightModel(sun);
    var lit=LM.amb*(0.93+0.10*nd)+LM.dir*0.22*nd;
    if(LM.warm>0.02) col=mix(col,[255,214,170],LM.warm*0.10*nd);
    if(LM.night>0.02) col=mix(col,[24,36,60],LM.night*0.30);
    col=[Math.min(255,col[0]*lit),Math.min(255,col[1]*lit),Math.min(255,col[2]*lit)];
    col=fog(col,Math.hypot(c.x0-cam.x,c.z0-cam.z));
    var a=c.ring<=0?0.10:(c.ring===1?0.62:1);
    ctx.beginPath();
    var ok=true;
    for(var q=0;q<4;q++){
      var p2=project(pts[q]);
      if(!p2){ ok=false; break; }
      if(q===0) ctx.moveTo(p2.x,p2.y); else ctx.lineTo(p2.x,p2.y);
    }
    if(!ok) continue;
    ctx.closePath();
    ctx.fillStyle=rgba(col,a);
    ctx.fill();
    ctx.strokeStyle=rgba(col,a*0.85); ctx.lineWidth=0.6; ctx.stroke();
  }
}
function inView(x0,z0,x1,z1){
  /* 거친 컬링: 카메라 앞 + 화면 근처 */
  var cx=(x0+x1)/2, cz=(z0+z1)/2;
  var dx=cx-cam.x, dz=cz-cam.z;
  return (dx*fwd.x+dz*fwd.z) > -120;
}
/* 1m 등고선 */
function drawContours(){
  var i,k;
  ctx.save();
  ctx.lineCap="round";
  for(k=0;k<CONTOURS.length;k++){
    var lv=CONTOURS[k], segs=lv.segs;
    var major=(lv.h%10===0), mid=(lv.h%5===0);
    var col=S.theme==="light"?"70,86,70":"150,170,150";
    ctx.strokeStyle="rgba("+col+","+(major?0.34:(mid?0.22:0.13))+")";
    ctx.lineWidth=major?1.1:(mid?0.8:0.55);
    ctx.beginPath();
    for(i=0;i<segs.length;i++){
      var s=segs[i];
      var a=project([s[0],hgt(s[0],s[1])+0.25,s[1]]);
      var b=project([s[2],hgt(s[2],s[3])+0.25,s[3]]);
      if(!a||!b) continue;
      ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y);
    }
    ctx.stroke();
    /* 5m·10m 라벨 */
    if(major && segs.length>3){
      var pick=segs[Math.floor(segs.length*0.5)];
      var lp=project([pick[0],hgt(pick[0],pick[1])+0.3,pick[1]]);
      if(lp && lp.k>0.42){
        ctx.font="700 8px -apple-system,system-ui,sans-serif";
        ctx.textAlign="center"; ctx.textBaseline="middle";
        ctx.fillStyle=S.theme==="light"?"rgba(58,76,58,0.62)":"rgba(178,196,178,0.55)";
        ctx.fillText(lv.h+"m",lp.x,lp.y);
      }
    }
  }
  ctx.restore();
}
function polyPathDyn(poly,dy){
  if(!poly) return false;
  var first=true, ok=false;
  for(var i=0;i<poly.length;i++){
    var y=(dy===undefined?0.3:dy)+hgt(poly[i][0],poly[i][1]);
    var pr=project([poly[i][0],y,poly[i][1]]);
    if(!pr){ first=true; continue; }
    if(first){ ctx.moveTo(pr.x,pr.y); first=false; ok=true; } else ctx.lineTo(pr.x,pr.y);
  }
  ctx.closePath();
  return ok;
}
function drawDistrict(sc){
  /* 둘레 도로 */
  var p0=project([DISTRICT[0][0],hgt(DISTRICT[0][0],DISTRICT[0][1])+0.2,DISTRICT[0][1]]);
  if(p0){
    ctx.beginPath(); polyPathDyn(DISTRICT,0.2);
    ctx.lineWidth=Math.max(7,p0.k*17);
    ctx.strokeStyle=rgba(gcol(C("road")),S.theme==="light"?0.85:0.5);
    ctx.lineJoin="round"; ctx.stroke();
    ctx.lineWidth=Math.max(1,p0.k*1.2);
    ctx.strokeStyle=S.theme==="light"?"rgba(198,205,211,0.5)":"rgba(0,0,0,0.3)";
    ctx.stroke();
    /* v266 — 도로 중심점선을 한 줄 넣어 보도와 차도를 나눠 읽히게 */
    ctx.beginPath(); polyPathDyn(DISTRICT,0.21);
    ctx.setLineDash([6,9]);
    ctx.lineWidth=Math.max(0.8,p0.k*0.9);
    ctx.strokeStyle=S.theme==="light"?"rgba(152,164,178,0.62)":"rgba(186,202,224,0.30)";
    ctx.stroke(); ctx.setLineDash([]);
  }
  /* 대지 면 */
  ctx.beginPath(); polyPathDyn(DISTRICT,0.45);
  /* v295 — 대지 바닥도 살짝 푸르게: 단지 안 빈 포장면이 흰 슬래브로 보이지 않게,
     녹지·보행로가 한 덩어리의 조경으로 읽히게 한다(직방 3D 단지투어의 톤). */
  var g=ctx.createLinearGradient(0,VH*0.2,0,VH);
  var sBase=C("site"), sGr=C("grass");
  g.addColorStop(0,rgba(gcol(mix(sBase,sGr,S.theme==="light"?0.26:0.18))));
  g.addColorStop(1,rgba(gcol(mix(sBase,mix(sGr,C("paving"),0.28),S.theme==="light"?0.34:0.22))));
  ctx.fillStyle=g; ctx.fill();
  ctx.strokeStyle=S.theme==="light"?"rgba(255,255,255,0.85)":"rgba(255,255,255,0.10)";
  ctx.lineWidth=1; ctx.stroke();
}
/* v276 — 5구역 경계(흰 테두리 + 파란 파선). 지면·그림자 위에 올려야 그림자에 묻히지 않는다. */
function drawDistrictEdge(){
  ctx.beginPath(); polyPathDyn(DISTRICT,0.7);
  ctx.lineWidth=3.4;
  ctx.strokeStyle=S.theme==="light"?"rgba(255,255,255,0.82)":"rgba(0,0,0,0.42)";
  ctx.stroke();
  ctx.beginPath(); polyPathDyn(DISTRICT,0.7);
  ctx.setLineDash([9,6]);
  ctx.lineWidth=1.6;
  ctx.strokeStyle=S.theme==="light"?"rgba(0,122,255,0.55)":"rgba(10,132,255,0.7)";
  ctx.stroke(); ctx.setLineDash([]);
}
/* v267 — 옆 구역(서금사6구역) 경계면. 착공 전이라 지면에 반투명으로만 깔고, 매스에 가려도
   읽히도록 표시한다. v276 — 5구역 경계를 침범하던 주황 점선은 걷고(6구역은 옅은 매스로만 남긴다),
   옅은 앰버 채움은 5구역 대지가 덮어 겹치는 자리에 남지 않는다(그리는 순서: 6구역 → 5구역 대지). */
var Z6_FILL=false;   /* v271 — 이번 프레임에 6구역 경계면(채움)을 그렸는지 */
function drawZone6(){
  if(S.mode==="window") return;
  var light=S.theme==="light";
  var ok=true, i;
  for(i=0;i<Z6.length;i++){ if(!project([Z6[i][0],hgt(Z6[i][0],Z6[i][1])+0.3,Z6[i][1]])){ ok=false; break; } }
  Z6_FILL=ok;
  if(ok){
    ctx.beginPath(); polyPathDyn(Z6,0.42);
    ctx.fillStyle=light?"rgba(255,150,30,0.10)":"rgba(255,166,64,0.12)";
    ctx.fill();
  }
}
/* v271 — 공식 중심으로 내려온 6구역은 우리 단지 안쪽까지 걸쳐서, 바닥에만 그린 경계선은
   우리 동·6구역 매스에 거의 가린다(공식 중심 배치가 화면에서 읽히지 않는다).
   v276 — 그 겹친 자리를 알려 주던 주황 파선이 5구역 경계를 넘어와 어지러워 걷어 냈다.
   6구역은 옅은 베이지 매스(계획 건물)만으로 남긴다. */
function drawZone6Edge(){}  /* v276 — 호환용 빈 함수 */
/* v269 — 단지 안 조경: 블록마다 잔디·광장, 동으로 이어지는 보행로.
   건물보다 먼저 그리므로 매스 밑에 깔리고, 계절 색(LAND)을 그대로 따라간다. */
/* ── v281 · 단지 조경 그리기 ────────────────────────────────────────
   전부 지면 위에 눕는 요소(포장·잔디·물·트랙)라 건물 깊이 정렬과 무관하다.
   수목만 drawTree 로 깊이 큐에 들어간다. */
/* ══════════════════════════════════════════════════════════════════
   v293 · 시설 입체 헬퍼 — 놀이대·파고라·벤치·문주·석재 테두리
   · 작은 상자 하나를 8점 투영으로 세운다(보이는 면만 골라 그린다).
   · 색은 건물과 같은 광량 모델(LGT)을 따라가서, 여명·낮·노을에 함께 변한다.
   ══════════════════════════════════════════════════════════════════ */
/* v293 — 3D 선·면 (놀이대 기둥·미끄럼틀 경사면·그네 줄) */
function line3(a,b,col,w){
  var p1=project(a), p2=project(b);
  if(!p1||!p2) return;
  ctx.beginPath(); ctx.moveTo(p1.x,p1.y); ctx.lineTo(p2.x,p2.y);
  ctx.strokeStyle=col; ctx.lineWidth=w; ctx.lineCap="round"; ctx.stroke();
}
function quad3(a,b,c2,d,col,alpha){
  var p=[project(a),project(b),project(c2),project(d)];
  for(var i=0;i<4;i++) if(!p[i]) return;
  ctx.beginPath();
  ctx.moveTo(p[0].x,p[0].y); ctx.lineTo(p[1].x,p[1].y);
  ctx.lineTo(p[2].x,p[2].y); ctx.lineTo(p[3].x,p[3].y); ctx.closePath();
  ctx.fillStyle=rgba(col,alpha===undefined?1:alpha); ctx.fill();
}
function gY(x,z){ return hgt(x,z)+0.66; }          /* 조경·시설이 앉는 지면 */
function mass3(x,z,w,d,rot,gy,h,topCol,sideCol,opt){
  opt=opt||{};
  var c=Math.cos(rad(rot)), s=Math.sin(rad(rot));
  var raw=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]];
  var bot=[],tp=[],i;
  for(i=0;i<4;i++){
    var px=x+raw[i][0]*c-raw[i][1]*s, pz=z+raw[i][0]*s+raw[i][1]*c;
    var a=project([px,gy,pz]), b2=project([px,gy+h,pz]);
    if(!a||!b2) return false;
    bot.push(a); tp.push(b2);
  }
  var LM=LGT, sd=CACHE.sd||{x:0,y:1,z:0}, al=(opt.alpha===undefined?1:opt.alpha);
  var faces=[];
  for(i=0;i<4;i++){
    var j=(i+1)%4;
    var mx=(raw[i][0]+raw[j][0])/2, mz=(raw[i][1]+raw[j][1])/2;
    var nx=mx*c-mz*s, nz=mx*s+mz*c;
    var nl=Math.sqrt(nx*nx+nz*nz)||1; nx/=nl; nz/=nl;
    faces.push({i:i,j:j,nx:nx,nz:nz,d:-(nx*fwd.x+nz*fwd.z)});
  }
  faces.sort(function(a,b){ return a.d-b.d; });
  for(i=0;i<4;i++){
    var F=faces[i];
    var nd=Math.max(0,F.nx*sd.x+F.nz*sd.z);
    var t=clamp(LM.amb*(0.52+0.34*nd)+LM.dir*Math.pow(nd,0.85)*0.95,0,1);
    var col=mix(mix(sideCol,[18,24,36],0.60),sideCol,t);
    if(LM.warm>0.02) col=mix(col,LM.warmCol,LM.warm*0.20*nd);
    if(opt.sideCol2 && nd<0.25) col=mix(col,opt.sideCol2,0.55);
    ctx.beginPath();
    ctx.moveTo(bot[F.i].x,bot[F.i].y); ctx.lineTo(bot[F.j].x,bot[F.j].y);
    ctx.lineTo(tp[F.j].x,tp[F.j].y); ctx.lineTo(tp[F.i].x,tp[F.i].y);
    ctx.closePath(); ctx.fillStyle=rgba(col,al); ctx.fill();
    if(opt.pen){ ctx.strokeStyle=rgba(mix(col,[20,24,34],0.35),al*0.55); ctx.lineWidth=0.5; ctx.stroke(); }
  }
  if(!opt.noTop){
    var tt=clamp(LM.amb*(0.72+0.32*Math.max(0,sd.y))+LM.dir*0.80,0,1.05);
    var tc=mix(mix(topCol,[18,24,36],0.55),topCol,tt);
    if(LM.warm>0.02) tc=mix(tc,LM.warmCol,LM.warm*0.12);
    ctx.beginPath();
    ctx.moveTo(tp[0].x,tp[0].y); ctx.lineTo(tp[1].x,tp[1].y);
    ctx.lineTo(tp[2].x,tp[2].y); ctx.lineTo(tp[3].x,tp[3].y); ctx.closePath();
    ctx.fillStyle=rgba(tc,al); ctx.fill();
    if(opt.edge!==false){ ctx.strokeStyle=rgba(mix(tc,[255,255,255],0.30),al*0.6); ctx.lineWidth=0.6; ctx.stroke(); }
  }
  if(opt.shadow){
    /* 접지 그림자 — 기구가 지면에 붙어 보이게 */
    var sh=project([x,gy-0.06,z]);
    if(sh){
      ctx.beginPath(); ell(ctx,sh.x,sh.y,Math.max(1.2,sh.k*w*0.55),Math.max(0.8,sh.k*w*0.26),0,0,Math.PI*2);
      ctx.fillStyle=S.theme==="light"?"rgba(42,58,86,0.16)":"rgba(0,0,0,0.34)"; ctx.fill();
    }
  }
  return true;
}
/* 원기둥·석재 테두리 — 아래 원(측면) + 위 원(윗면)으로 두께를 낸다 */
function cyl3(x,z,rx,rz,h,topCol,sideCol,alpha){
  var gy=gY(x,z);
  var gb=project([x,gy,z]), gt=project([x,gy+h,z]);
  if(!gb||!gt) return;
  var flat=Math.max(0.24,Math.sin(rad(S.polar)));
  var ax=gb.k*rx, ay=gb.k*rz*flat, al=(alpha===undefined?1:alpha);
  if(!ellOk(gb.x,gb.y,ax,ay)) return;
  var LM=LGT;
  var sb=mix(sideCol,[16,22,32],0.55), st=mix(topCol,[255,255,255],0.06);
  var k=clamp(LM.amb+LM.dir*0.55,0.1,1.1);
  sb=mix([sb[0]*k,sb[1]*k,sb[2]*k],sideCol,0.35);
  st=mix([st[0]*k,st[1]*k,st[2]*k],topCol,0.25);
  ctx.beginPath(); ell(ctx,gb.x,gb.y,ax,ay,0,0,Math.PI*2);
  ctx.fillStyle=rgba(sb,al); ctx.fill();
  ctx.beginPath(); ell(ctx,gt.x,gt.y,ax,ay,0,0,Math.PI*2);
  ctx.fillStyle=rgba(st,al); ctx.fill();
  ctx.strokeStyle=rgba(mix(st,[255,255,255],0.35),al*0.55); ctx.lineWidth=0.55; ctx.stroke();
}
/* 지면에 붙는 그림자 — 해 방향 반대로 조금 밀린 타원 */
function groundShadow(x,z,rx,rz,alpha){
  var p=project([x,gY(x,z)-0.02,z]);
  if(!p) return;
  var a=(alpha===undefined?0.18:alpha), flat=Math.max(0.24,Math.sin(rad(S.polar)));
  var off=Math.max(0.4,p.k*rx*0.22);
  var dx=-Math.cos(rad(S.az))*off*0.5, dy=off;
  ctx.beginPath(); ell(ctx,p.x+dx,p.y+dy,Math.max(0.8,p.k*rx),Math.max(0.5,p.k*rz*flat),0,0,Math.PI*2);
  ctx.fillStyle=S.theme==="light"?rgba([40,56,88],a):rgba([0,0,0],a*1.5); ctx.fill();
}
function flatEll(cx,cz,rx,rz){
  var pr=project([cx,hgt(cx,cz)+0.7,cz]);
  if(!pr) return null;
  var flat=Math.max(0.22,Math.sin(rad(S.polar)));
  return {x:pr.x,y:pr.y,rx:pr.k*rx,ry:pr.k*rz*flat,k:pr.k};
}
function drawWalkways(light){
  /* v293 — 보행로 포장도 광량을 따른다 */
  var edge=rgba(gcol(light?[190,186,172]:[30,36,44]),light?0.92:0.88);
  var fill=rgba(gcol(light?[236,231,219]:[80,86,96]),light?0.97:0.86);
  var fill2=rgba(gcol(light?[219,214,201]:[66,72,82]),light?0.9:0.8);
  ctx.save(); ctx.lineCap="round"; ctx.lineJoin="round";
  for(var i=0;i<PATHS.length;i++){
    var P=PATHS[i], pts=[], j, pr;
    for(j=0;j<P.length;j++){
      pr=project([P[j][0],hgt(P[j][0],P[j][1])+0.66,P[j][1]]);
      pts.push(pr);
    }
    function line(wd,col){
      ctx.beginPath(); var on=false;
      for(var q=0;q<pts.length;q++){
        var p2=pts[q]; if(!p2){ on=false; continue; }
        if(!on){ ctx.moveTo(p2.x,p2.y); on=true; } else ctx.lineTo(p2.x,p2.y);
      }
      ctx.lineWidth=wd; ctx.strokeStyle=col; ctx.stroke();
    }
    var kk=0, kn=0;
    for(j=0;j<pts.length;j++){ if(pts[j]){ kk+=pts[j].k; kn++; } }
    kk=kn?kk/kn:1;
    line(Math.max(1.8,kk*4.3),edge);      /* 보도 경계 */
    line(Math.max(1.2,kk*3.4),fill);      /* 포장 */
    line(Math.max(0.6,kk*0.35),fill2);    /* 중심 이음선 */
    /* v295 — 보도블록 결: 중심에서 ±1.4m 두 줄을 짧은 점선으로 그어
       포장이 블록으로 깔린 것으로 읽히게 한다(스트로크 두 번) */
    if(kk>0.55){
      ctx.setLineDash([Math.max(1.2,kk*0.9),Math.max(1.2,kk*1.1)]);
      ctx.lineWidth=Math.max(0.45,kk*0.22);
      ctx.strokeStyle=rgba(gcol(light?[224,223,213]:[58,64,74]),0.75);
      for(var jo=-1;jo<=1;jo+=2){
        var QJ=roadOffsetPts(P,jo*1.4); ctx.beginPath(); var onJ=false;
        for(var qj=0;qj<QJ.length;qj++){
          var pj=project([QJ[qj][0],hgt(QJ[qj][0],QJ[qj][1])+0.665,QJ[qj][1]]);
          if(!pj){ onJ=false; continue; }
          if(!onJ){ ctx.moveTo(pj.x,pj.y); onJ=true; } else ctx.lineTo(pj.x,pj.y);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }
  }
  ctx.restore();
}
/* ══════════════════════════════════════════════════════════════════
   v295 · 생울타리 띠 — 보행로 양옆 3.2m 에 낮게 깎은 초록 띠
   · 직방 3D 단지투조에서 단지 안을 꽉 차 보이게 하는 것은 큰 나무보다
     길을 따라 이어지는 관목 띠다. 중심선을 옆으로 비켜(roadOffsetPts)
     한 번씩 스트로크하면 길이 어디로 이어지는지도 훨씬 또렷해진다.
   ══════════════════════════════════════════════════════════════════ */
function drawHedges(light){
  var LD=LAND[S.season]||LAND.spring;
  var body=rgba(gcol(light?mix(LD.tree2,[210,230,180],0.18):mix(LD.tree,[14,30,22],0.52)),0.94);
  var top =rgba(gcol(light?mix(LD.tree,[236,248,214],0.22):mix(LD.tree2,[26,46,32],0.45)),0.9);
  var dark=rgba(gcol(light?mix(LD.tree,[26,52,34],0.42):[12,24,16]),0.85);
  ctx.save(); ctx.lineCap="round"; ctx.lineJoin="round";
  for(var i=0;i<PATHS.length;i++){
    var P=PATHS[i];
    for(var sd=-1;sd<=1;sd+=2){
      var Q=roadOffsetPts(P,sd*3.15), pts=[], kk=0, kn=0, j, pr;
      for(j=0;j<Q.length;j++){
        pr=project([Q[j][0],hgt(Q[j][0],Q[j][1])+0.70,Q[j][1]]);
        pts.push(pr); if(pr){ kk+=pr.k; kn++; }
      }
      if(!kn) continue;
      kk/=kn;
      if(kk<0.30) continue;
      ctx.beginPath();
      var on=false;
      for(j=0;j<pts.length;j++){
        var p2=pts[j]; if(!p2){ on=false; continue; }
        if(!on){ ctx.moveTo(p2.x,p2.y); on=true; } else ctx.lineTo(p2.x,p2.y);
      }
      ctx.strokeStyle=dark; ctx.lineWidth=Math.max(1.9,kk*1.85); ctx.stroke();
      ctx.strokeStyle=body; ctx.lineWidth=Math.max(1.3,kk*1.35); ctx.stroke();
      ctx.strokeStyle=top;  ctx.lineWidth=Math.max(0.5,kk*0.55); ctx.stroke();
    }
  }
  ctx.restore();
}
function drawPlaza(light){
  var E=flatEll(PLAZA.x,PLAZA.z,PLAZA.r,PLAZA.r);
  if(!E) return;
  ctx.beginPath(); ell(ctx,E.x,E.y,E.rx,E.ry,0,0,Math.PI*2);
  ctx.fillStyle=light?"rgba(242,240,232,0.98)":"rgba(84,90,100,0.9)"; ctx.fill();
  ctx.strokeStyle=light?"rgba(200,198,188,0.9)":"rgba(48,54,64,0.9)";
  ctx.lineWidth=Math.max(0.8,E.k*0.35); ctx.stroke();
  ctx.beginPath(); ell(ctx,E.x,E.y,E.rx*0.70,E.ry*0.70,0,0,Math.PI*2);
  ctx.strokeStyle=light?"rgba(206,204,194,0.85)":"rgba(60,66,76,0.8)";
  ctx.lineWidth=Math.max(0.7,E.k*0.25); ctx.stroke();
  /* 방사형 포장선 — 광장이 원형으로 읽히게 */
  ctx.strokeStyle=light?"rgba(206,204,194,0.75)":"rgba(58,64,74,0.7)";
  ctx.lineWidth=Math.max(0.5,E.k*0.2);
  for(var ra=0;ra<8;ra++){
    var th0=ra/8*Math.PI*2;
    ctx.beginPath();
    ctx.moveTo(E.x+Math.cos(th0)*E.rx*0.30, E.y+Math.sin(th0)*E.ry*0.30);
    ctx.lineTo(E.x+Math.cos(th0)*E.rx*0.70, E.y+Math.sin(th0)*E.ry*0.70);
    ctx.stroke();
  }
  /* v301 — 다단 분수: 바깥 물그릇 → 둘째 단 → 꼭대기 물기둥 + 8갈래 물줄기 + 물결 */
  var ftt=performance.now()/1000, fgy=gY(PLAZA.x,PLAZA.z);
  var stoneT=light?[228,225,212]:[74,80,90], stoneS=light?[178,176,166]:[50,56,66];
  cyl3(PLAZA.x,PLAZA.z,PLAZA.r*0.34,PLAZA.r*0.34,0.46,stoneT,stoneS,1);
  cyl3(PLAZA.x,PLAZA.z,PLAZA.r*0.30,PLAZA.r*0.30,0.52,gcol(light?[152,202,232]:[38,82,114]),gcol(light?[124,184,220]:[28,66,96]),1);
  cyl3(PLAZA.x,PLAZA.z,PLAZA.r*0.19,PLAZA.r*0.19,0.88,stoneT,stoneS,1);
  cyl3(PLAZA.x,PLAZA.z,PLAZA.r*0.16,PLAZA.r*0.16,0.93,gcol(light?[168,214,240]:[46,96,128]),gcol(light?[140,196,228]:[34,78,110]),1);
  cyl3(PLAZA.x,PLAZA.z,PLAZA.r*0.055,PLAZA.r*0.055,1.34,light?[232,244,252]:[128,190,222],light?[204,228,244]:[84,140,178],0.95);
  /* 물결 — 바깥 물그릇 물면에서 퍼져 나가는 3겹 호 */
  var fpc=project([PLAZA.x,fgy+0.54,PLAZA.z]);
  if(fpc&&fpc.k>2.5){
    for(var rp=0;rp<3;rp++){
      var ph2=((ftt*0.55+rp/3)%1);
      var rr2=PLAZA.r*(0.30*(0.25+ph2*0.72));
      ctx.beginPath();
      ell(ctx,fpc.x,fpc.y,fpc.k*rr2,fpc.k*rr2*Math.max(0.28,Math.sin(rad(S.polar))),0,0,Math.PI*2);
      ctx.strokeStyle=rgba([236,248,255],(1-ph2)*(light?0.42:0.26));
      ctx.lineWidth=Math.max(0.8,fpc.k*0.06); ctx.stroke();
    }
  }
  /* 물줄기 — 둘째 단에서 바깥 물그릇으로 떨어지는 8갈래(높이가 천천히 오르내린다) */
  if(LGT.dir>0.03&&fpc&&fpc.k>3){
    var jc=project([PLAZA.x,fgy+0.98,PLAZA.z]);
    if(jc){
      ctx.strokeStyle=rgba([226,244,255],0.30+0.45*LGT.dir);
      ctx.lineCap="round";
      for(var jt=0;jt<8;jt++){
        var ang2=jt/8*Math.PI*2+ftt*0.35;
        var wob=0.86+0.14*Math.sin(ftt*2.2+jt*1.7);
        var rr3=PLAZA.r*0.30, rr4=PLAZA.r*0.17;
        var x0=jc.x+Math.cos(ang2)*jc.k*rr4, y0=jc.y;
        var x1=jc.x+Math.cos(ang2)*jc.k*rr3, y1=fpc.y;
        ctx.lineWidth=Math.max(0.9,jc.k*0.07);
        ctx.beginPath(); ctx.moveTo(x0,y0);
        ctx.quadraticCurveTo((x0+x1)*0.5+Math.cos(ang2)*jc.k*0.35, y0-Math.max(3,jc.k*1.15*wob), x1,y1);
        ctx.stroke();
        ctx.beginPath(); arcOk(ctx,x1,y1+Math.max(0.6,jc.k*0.05),Math.max(0.7,jc.k*0.10),0,Math.PI*2);
        ctx.fillStyle=rgba([236,248,255],0.5); ctx.fill();
      }
    }
  }
  /* 벤치 네 개 — 광장 둘레 */
  for(var i=0;i<4;i++){
    var th=i/4*Math.PI*2+0.4;
    var bx=E.x+Math.cos(th)*E.rx*0.86, by=E.y+Math.sin(th)*E.ry*0.86;
    ctx.beginPath(); ell(ctx,bx,by,Math.max(1.2,E.k*1.6),Math.max(0.8,E.k*0.55),0,0,Math.PI*2);
    ctx.fillStyle=light?"rgba(150,132,108,0.85)":"rgba(40,36,30,0.8)"; ctx.fill();
  }
}
function drawPond(light){
  /* v293 — 수경시설을 입체로: 산책 데크 → 석재 단차 테두리 → 호안석 블록 → 물 →
     해 쪽 수면 하이라이트 → 파고라·벤치. 물빛은 하늘(여명·낮)을 함께 반사한다. */
  var E=flatEll(POND.x,POND.z,POND.rx,POND.rz);
  if(!E) return;
  var LM=LGT;
  /* ① 산책 데크(연석) */
  ctx.beginPath(); ell(ctx,E.x,E.y,E.rx*1.50,E.ry*1.50,0,0,Math.PI*2);
  ctx.fillStyle=rgba(gcol(light?[230,227,214]:[62,68,78]),0.96); ctx.fill();
  ctx.beginPath(); ell(ctx,E.x,E.y,E.rx*1.22,E.ry*1.22,0,0,Math.PI*2);
  ctx.fillStyle=rgba(gcol(light?[214,211,198]:[54,60,70]),0.98); ctx.fill();
  /* ② 석재 단차 테두리 — 물가를 한 단 올린 석재 링 */
  ctx.beginPath(); ell(ctx,E.x,E.y,E.rx*1.14,E.ry*1.14,0,0,Math.PI*2);
  ctx.fillStyle=rgba(gcol(light?[226,222,208]:[66,72,82]),0.98); ctx.fill();
  /* ③ 호안석 블록 18개 — 테두리를 따라가며 두께를 준다 */
  for(var i=0;i<18;i++){
    var th=i/18*Math.PI*2;
    var bx=POND.x+Math.cos(th)*POND.rx*1.09, bz=POND.z+Math.sin(th)*POND.rz*1.09;
    cyl3(bx,bz,POND.rx*0.13,POND.rz*0.20,0.30,
         mix(light?[230,227,214]:[74,80,90],[120,120,112],0.12),
         light?[196,194,182]:[52,58,68],0.96);
  }
  /* ④ 물 — 위는 하늘빛, 아래는 깊은 물빛 */
  var wt=mix(gcol(light?[166,212,238]:[38,82,112]),LGT.warm>0.05?[255,206,168]:[236,246,255],0.10+0.22*LM.day);
  var wb=gcol(light?[92,154,202]:[18,48,76]);
  var g=ctx.createLinearGradient(E.x,E.y-E.ry,E.x,E.y+E.ry);
  g.addColorStop(0,rgba(mix(wt,[255,255,255],0.16),0.98));
  g.addColorStop(0.6,rgba(wt,0.98));
  g.addColorStop(1,rgba(wb,0.98));
  ctx.beginPath(); ell(ctx,E.x,E.y,E.rx*0.99,E.ry*0.99,0,0,Math.PI*2);
  ctx.fillStyle=g; ctx.fill();
  /* 잔물결 — 물가를 따라 옅은 호 */
  ctx.beginPath(); ell(ctx,E.x,E.y,E.rx*0.86,E.ry*0.86,0,0,Math.PI*2);
  ctx.strokeStyle=rgba([255,255,255],0.22+0.16*LM.day); ctx.lineWidth=Math.max(0.5,E.k*0.22); ctx.stroke();
  ctx.beginPath(); ell(ctx,E.x,E.y,E.rx*0.62,E.ry*0.62,0,0,Math.PI*2);
  ctx.strokeStyle=rgba([255,255,255],0.14+0.10*LM.day); ctx.lineWidth=Math.max(0.4,E.k*0.16); ctx.stroke();
  /* ⑤ 해 반사 — 해가 뜬 쪽으로 길게 번지는 하이라이트 */
  if(LM.dir>0.04){
    var hx=E.x+LM.hx*E.rx*0.34, hy=E.y+LM.hz*E.ry*0.30;
    var rr=Math.max(2,E.rx*0.42);
    var hg=ctx.createRadialGradient(hx,hy,0,hx,hy,rr);
    hg.addColorStop(0,rgba(LM.warm>0.15?[255,236,196]:[255,255,255],0.55*LM.dir));
    hg.addColorStop(1,rgba(LM.warm>0.15?[255,220,170]:[220,240,255],0));
    ctx.beginPath(); ell(ctx,hx,hy,rr,rr*0.62,0,0,Math.PI*2);
    ctx.fillStyle=hg; ctx.fill();
  }
  /* ⑥ 물가 벤치 두 개 */
  mass3(POND.x-POND.rx*1.62,POND.z+POND.rz*0.55,1.7,0.48,12,gY(POND.x-POND.rx*1.62,POND.z+POND.rz*0.55),0.40,
        light?[186,148,102]:[72,56,40],light?[148,118,84]:[52,40,30],{shadow:true,pen:true});
  mass3(POND.x+POND.rx*1.62,POND.z+POND.rz*0.45,1.7,0.48,-12,gY(POND.x+POND.rx*1.62,POND.z+POND.rz*0.45),0.40,
        light?[186,148,102]:[72,56,40],light?[148,118,84]:[52,40,30],{shadow:true,pen:true});
}
function drawPlayground(light){
  /* 바닥은 지면에 눕는 판이라, 화면에서는 타원 링으로 그린다(직방의 트랙형 놀이터).
     바깥 탄성포장 → 4색 트랙 링 → 안쪽 모래놀이판 → 기구 실루엣. */
  var c=project([PLAY.x,hgt(PLAY.x,PLAY.z)+0.72,PLAY.z]);
  if(!c) return;
  var flat=Math.max(0.22,Math.sin(rad(S.polar)));
  var rx=c.k*PLAY.w/2, ry=rx*(PLAY.d/PLAY.w)*flat;
  if(!ellOk(c.x,c.y,rx,ry)) return;
  /* v291 — 트랙 링 두께를 짧은 반지름의 비율로 잡는다. 예전엔 화면 배율(c.k*3)로 잡아서
     낮게 눕힌 시점(flat 0.22)에서는 안쪽 반지름이 음수가 되어 ctx.ellipse 가 예외를 던졌다. */
  var ringW=clamp(Math.min(rx,ry)*0.15, 0.9, Math.max(1.1,c.k*3.0));
  var e=ctx.createLinearGradient(c.x,c.y-ry,c.x,c.y+ry);
  e.addColorStop(0,light?"rgba(238,222,190,0.98)":"rgba(92,84,66,0.94)");
  e.addColorStop(1,light?"rgba(224,206,172,0.98)":"rgba(78,70,54,0.94)");
  ctx.beginPath(); ell(ctx,c.x,c.y,rx,ry,0,0,Math.PI*2);
  ctx.fillStyle=e; ctx.fill();
  ctx.strokeStyle=light?"rgba(198,190,170,0.9)":"rgba(38,34,28,0.8)";
  ctx.lineWidth=Math.max(0.7,c.k*0.3); ctx.stroke();
  /* 4색 트랙 링 */
  var cols=[[206,84,74],[70,120,186],[226,180,74],[88,156,110]];
  for(var i=0;i<4;i++){
    ctx.beginPath();
    ell(ctx,c.x,c.y,Math.max(0.4,rx-ringW*0.5),Math.max(0.4,ry-ringW*0.5),0,Math.PI/2*i-0.06,Math.PI/2*(i+1)+0.06);
    ctx.strokeStyle=rgba(light?cols[i]:mix(cols[i],[40,44,40],0.45),0.98);
    ctx.lineWidth=ringW; ctx.stroke();
  }
  /* 안쪽 모래놀이판 */
  var ix=Math.max(0.6, rx-ringW*1.5), iy=Math.max(0.6, ry-ringW*0.8);
  ctx.beginPath(); ell(ctx,c.x,c.y,ix,iy,0,0,Math.PI*2);
  ctx.fillStyle=light?"rgba(236,230,210,0.97)":"rgba(62,62,56,0.9)"; ctx.fill();
  /* v293 — 바닥(탄성포장·트랙·모래판) 위에 기구를 입체로 세운다 */
  drawPlayFixtures3D(light);
}

/* ══════════════════════════════════════════════════════════════════
   v293 · 어린이 놀이터 입체 기구
   · 조합놀이대: 4기둥 + 상부 데크 + 난간 + 맞배지붕 + 미끄럼틀 + 사다리
   · 그네: A형 프레임 2조 + 가로대 + 그네 2개
   · 벤치·정원등·용수철놀이 — 기구마다 지면 그림자를 깔아 땅에 붙여 보이게
   ══════════════════════════════════════════════════════════════════ */
function drawPlayFixtures3D(light){
  var cS=Math.cos(rad(PLAY.rot)), sS=Math.sin(rad(PLAY.rot));
  function P(lx,lz){ return [PLAY.x+lx*cS-lz*sS, PLAY.z+lx*sS+lz*cS]; }
  function W(lx,lz,y){ var q=P(lx,lz); return [q[0],gY(q[0],q[1])+y,q[1]]; }
  var postC=light?[84,100,120]:[22,28,38];
  var deckC=light?[204,172,124]:[84,68,50];
  var roofC=light?[222,92,70]:[128,50,42];
  var slideC=light?[78,146,204]:[32,82,126];
  var railC=light?[246,248,250]:[168,184,202];
  var chuteC=light?[238,214,150]:[110,92,52];

  /* ① 조합놀이대 */
  var tx=1.2, tz=-1.4, tw=5.2, td=4.2, ph=1.70, rh=4.05;   /* v293 — 단지 규모에 맞게 조금 키웠다 */
  var cs=[[-tw/2,-td/2],[tw/2,-td/2],[tw/2,td/2],[-tw/2,td/2]];
  for(var i=0;i<4;i++){
    var a=cs[i];
    line3(W(tx+a[0],tz+a[1],0),W(tx+a[0],tz+a[1],rh),rgba(postC),2.4);
  }
  /* 데크 아래 그늘 + 데크 판 */
  quad3(W(tx-tw/2,tz-td/2,0.04),W(tx+tw/2,tz-td/2,0.04),W(tx+tw/2,tz+td/2,0.04),W(tx-tw/2,tz+td/2,0.04),mix(postC,[0,0,0],0.45),0.35);
  quad3(W(tx-tw/2,tz-td/2,ph),W(tx+tw/2,tz-td/2,ph),W(tx+tw/2,tz+td/2,ph),W(tx-tw/2,tz+td/2,ph),deckC,1);
  quad3(W(tx-tw/2,tz-td/2,ph-0.14),W(tx+tw/2,tz-td/2,ph-0.14),W(tx+tw/2,tz-td/2,ph),W(tx-tw/2,tz-td/2,ph),mix(deckC,[20,26,34],0.35),1);
  /* 난간 — 세 면(위 1.0m) */
  var rl=[[-tw/2,-td/2,tw/2,-td/2],[-tw/2,td/2,tw/2,td/2],[-tw/2,-td/2,-tw/2,td/2]];
  for(var r=0;r<rl.length;r++){
    var q=rl[r];
    line3(W(tx+q[0],tz+q[1],ph+0.98),W(tx+q[2],tz+q[3],ph+0.98),rgba(railC,0.95),1.6);
    for(var v=0;v<=3;v++){
      var t=v/3, lx=tx+q[0]+(q[2]-q[0])*t, lz=tz+q[1]+(q[3]-q[1])*t;
      line3(W(lx,lz,ph),W(lx,lz,ph+0.98),rgba(railC,0.75),0.9);
    }
  }
  /* 맞배지붕 — 용마루를 가운데 두고 두 면 */
  var ridge=rh+0.55;
  quad3(W(tx-tw/2-0.3,tz-td/2-0.3,rh),W(tx+tw/2+0.3,tz-td/2-0.3,rh),W(tx+tw/2+0.3,tz,ridge),W(tx-tw/2-0.3,tz,ridge),roofC,1);
  quad3(W(tx+tw/2+0.3,tz+td/2+0.3,rh),W(tx-tw/2-0.3,tz+td/2+0.3,rh),W(tx-tw/2-0.3,tz,ridge),W(tx+tw/2+0.3,tz,ridge),mix(roofC,[255,255,255],0.12),1);
  line3(W(tx-tw/2-0.3,tz,ridge),W(tx+tw/2+0.3,tz,ridge),rgba(mix(roofC,[255,255,255],0.45)),1.4);
  /* 미끄럼틀 — 데크에서 동쪽으로 내려가는 경사면 + 옆 난간 */
  var sx=tx+tw/2, ex=sx+4.5, sw2=0.55;
  quad3(W(sx,tz-sw2,ph),W(ex,tz-sw2,0.12),W(ex,tz+sw2,0.12),W(sx,tz+sw2,ph),slideC,1);
  quad3(W(sx,tz-sw2,ph),W(ex,tz-sw2,0.12),W(ex,tz-sw2,0.42),W(sx,tz-sw2,ph+0.30),mix(slideC,[255,255,255],0.18),1);
  quad3(W(ex,tz+sw2,0.12),W(sx,tz+sw2,ph),W(sx,tz+sw2,ph+0.30),W(ex,tz+sw2,0.42),mix(slideC,[20,30,46],0.30),1);
  line3(W(sx,tz-sw2,ph+0.30),W(ex,tz-sw2,0.42),rgba(railC,0.9),1.2);
  line3(W(sx,tz+sw2,ph+0.30),W(ex,tz+sw2,0.42),rgba(railC,0.9),1.2);
  /* 사다리 — 서쪽면 */
  var lx0=tx-tw/2-0.55;
  line3(W(lx0,tz-0.5,0),W(lx0,tz-0.5,ph),rgba(postC),1.4);
  line3(W(lx0,tz+0.5,0),W(lx0,tz+0.5,ph),rgba(postC),1.4);
  for(var sd=1;sd<=4;sd++){
    var yy=ph*sd/5;
    line3(W(lx0,tz-0.5,yy),W(lx0,tz+0.5,yy),rgba(chuteC,0.95),1.1);
  }

  /* ② 그네 — A형 프레임 2조 + 가로대 + 그네 2개 */
  var wx=-8.6, wz=1.0, barH=2.6, half=2.5;
  for(var s2=-1;s2<=1;s2+=2){
    var bx=wx+s2*half;
    line3(W(bx,wz-1.0,0),W(bx,wz,barH),rgba(postC),2.1);
    line3(W(bx,wz+1.0,0),W(bx,wz,barH),rgba(postC),2.1);
  }
  line3(W(wx-half,wz,barH),W(wx+half,wz,barH),rgba(postC),2.6);
  for(var sw=-1;sw<=1;sw+=2){
    var cx=wx+sw*0.85;
    line3(W(cx-0.34,wz,barH),W(cx-0.34,wz,0.55),rgba(postC,0.9),0.9);
    line3(W(cx+0.34,wz,barH),W(cx+0.34,wz,0.55),rgba(postC,0.9),0.9);
    quad3(W(cx-0.42,wz-0.2,0.5),W(cx+0.42,wz-0.2,0.5),W(cx+0.42,wz+0.2,0.5),W(cx-0.42,wz+0.2,0.5),
          light?[236,196,72]:[122,98,36],1);
  }

  /* ③ 벤치 두 개 · 용수철놀이 · 정원등 */
  function bench(bx,bz,rot){
    var q=P(bx,bz);
    mass3(q[0],q[1],1.9,0.52,PLAY.rot+rot,gY(q[0],q[1]),0.42,light?[188,150,104]:[74,58,42],light?[150,120,86]:[54,42,32],{shadow:true,pen:true});
    var bx2=P(bx+Math.sin(rad(rot))*0.28,bz+Math.cos(rad(rot))*0.28);
    mass3(bx2[0],bx2[1],1.9,0.10,PLAY.rot+rot,gY(bx2[0],bx2[1])+0.42,0.40,light?[172,136,92]:[66,52,38],light?[140,112,80]:[50,40,30],{noTop:false});
  }
  bench(4.4,3.4,0);
  bench(-1.6,4.2,0);
  /* 용수철놀이 */
  var spq=P(-3.4,-3.2);
  line3([spq[0],gY(spq[0],spq[1]),spq[1]],[spq[0],gY(spq[0],spq[1])+0.55,spq[1]],rgba(postC),2);
  cyl3(spq[0],spq[1],0.55,0.55,0.12,light?[228,132,96]:[116,64,46],light?[190,108,78]:[92,52,38],1);
  /* 정원등 */
  for(var li=0;li<2;li++){
    var lq=P(li? -6.0: 6.6, li? 4.6: 4.6);
    var lg=gY(lq[0],lq[1]);
    line3([lq[0],lg,lq[1]],[lq[0],lg+2.1,lq[1]],rgba(light?[120,126,134]:[130,138,150],0.9),1.3);
    var hp=project([lq[0],lg+2.2,lq[1]]);
    if(hp){ ctx.beginPath(); arcOk(ctx,hp.x,hp.y,Math.max(1,hp.k*0.34),0,Math.PI*2);
      ctx.fillStyle=rgba(light?[255,246,214]:[255,238,186],LGT.dir<0.4?0.95:0.6); ctx.fill(); }
  }
  /* 놀이터 전체 접지 그림자 — 기구들이 한 덩어리로 앉아 보이게 */
  groundShadow(PLAY.x+1.2,PLAY.z-0.6,7.4,4.2,0.16);
}
function drawCentralLawn(light,grass){
  var E=flatEll(LAWN.x,LAWN.z,LAWN.rx,LAWN.rz);
  if(!E) return;
  ctx.beginPath(); ell(ctx,E.x,E.y,E.rx,E.ry,0,0,Math.PI*2);
  ctx.fillStyle=rgba(light?mix(grass,[255,255,255],0.24):mix(grass,[10,20,14],0.30),0.97); ctx.fill();
  ctx.save();
  ctx.beginPath(); ell(ctx,E.x,E.y,E.rx,E.ry,0,0,Math.PI*2); ctx.clip();
  ctx.fillStyle=rgba(light?mix(grass,[255,255,255],0.42):mix(grass,[52,80,58],0.40),0.5);
  for(var i=-3;i<=3;i++){
    ctx.beginPath(); ell(ctx,E.x+i*E.rx*0.27,E.y,E.rx*0.10,E.ry*1.02,0,0,Math.PI*2); ctx.fill();
  }
  ctx.restore();
  ctx.beginPath(); ell(ctx,E.x,E.y,E.rx,E.ry,0,0,Math.PI*2);
  ctx.strokeStyle=light?"rgba(255,255,255,0.42)":"rgba(150,196,160,0.16)";
  ctx.lineWidth=Math.max(0.8,E.k*0.3); ctx.stroke();
}

/* ══════════════════════════════════════════════════════════════════
   v300 · 서금사5구역 ↔ 6구역 사이 도로 — 계획 30M 코리더를 '진짜 도로'로
   ────────────────────────────────────────────────────────────────
   v293 은 계획 띠만 옅은 청색 해칭으로 얹어 '도로'로 읽히지 않았다
   (사용자 2026-12-11 "확장된 도로도 제대로 표시되면 좋을 것 같애").
   · 자리: 두 구역 사이를 지나는 실제 도로(OSM 선형)를 그대로 따른다
     (-49,-66) → (185,-5) → (525,159) → (781,204).
   · 단면(남→북): 보도 2.0m · 연석 0.26 · 차도 15.0m(왕복 2차로 3.5m +
     중앙분리 1.0m) · 연석 0.26 · 보도 2.5m = 20.0m.
     남쪽 가장자리를 5구역 북측 경계선(−4.5~−7.3m)에 맞춰, 확장분이 5구역
     대지를 덮지 않게 했다. 6구역 매스는 중심선에서 20m 이상 북쪽이다.
   · 확장 폭·차로 수·공사 시기는 확정된 자료가 없어 수치를 단정하지 않는다.
     계획 경계(북측 15m, 6구역 배치도 `30M 도로` 표기)는 주황 점선과 노면
     이름표 `확장 예정 (계획)`으로 남긴다.
   ══════════════════════════════════════════════════════════════════ */
var ROAD56_LABEL=[300,50.4]; /* 이름표 자리(5·6구역 사이 도로) — 도로 중심선 위 */

var R56={edgeS:-5.2, walkS:2.0, curb:0.26, cw:15.0, walkN:2.5, med:1.0, lane:3.5};
var R56_SW0=R56.edgeS;                    /* -5.20 보도 남단(5구역 경계) */
var R56_SW1=R56_SW0+R56.walkS;            /* -3.20 */
var R56_CW0=R56_SW1+R56.curb;             /* -2.94 차도 남단 */
var R56_CW1=R56_CW0+R56.cw;               /* 12.06 차도 북단 */
var R56_NW0=R56_CW1+R56.curb;             /* 12.32 */
var R56_NW1=R56_NW0+R56.walkN;            /* 14.82 */
var R56_MED0=R56_CW0+2*R56.lane;          /* 4.06 중앙분리 남측 */
var R56_MED1=R56_MED0+R56.med;            /* 5.06 */
/* 차로 중심(북쪽 오프셋) — 동쪽 진행 2차로가 남측, 서쪽 진행 2차로가 북측 */
var R56_LANE=[R56_CW0+1.75, R56_CW0+5.25, R56_MED1+1.75, R56_MED1+5.25];
/* 차로 경계 점선 자리 */
var R56_LD=[R56_CW0+3.5, R56_MED1+3.5];

/* 중심선 13m 샘플 — 지형을 따라 그리고 차선·차량도 같은 선을 쓴다 */
var R56LINE=(function(){
  var out=[], acc=0, i, k, STEP=13;
  for(i=0;i<ROAD56.length-1;i++){
    var a=ROAD56[i], b=ROAD56[i+1], dx=b[0]-a[0], dz=b[1]-a[1], L=Math.hypot(dx,dz)||1;
    var n=Math.max(1,Math.round(L/STEP));
    for(k=0;k<n;k++){ var t=k/n; out.push({x:a[0]+dx*t, z:a[1]+dz*t, s:acc+L*t}); }
    acc+=L;
  }
  var lp=ROAD56[ROAD56.length-1];
  out.push({x:lp[0], z:lp[1], s:acc});
  return out;
})();
var R56LEN=R56LINE[R56LINE.length-1].s;
/* 샘플 i 의 진행·폭(북) 방향 */
function r56Tan(i){
  var n=R56LINE.length, a=R56LINE[i>0?i-1:i], b=R56LINE[i<n-1?i+1:i];
  var dx=b.x-a.x, dz=b.z-a.z, L=Math.hypot(dx,dz)||1, ux=dx/L, uz=dz/L;
  return {ux:ux, uz:uz, nx:uz, nz:-ux};
}
/* 호 길이 s·북쪽 오프셋 → 월드 좌표 */
function r56At(s,off){
  var n=R56LINE.length;
  s=((s%R56LEN)+R56LEN)%R56LEN;
  var lo=0, hi=n-1;
  while(hi-lo>1){ var m=(lo+hi)>>1; if(R56LINE[m].s<=s) lo=m; else hi=m; }
  var A=R56LINE[lo], B=R56LINE[hi], seg=(B.s-A.s)||1, t=(s-A.s)/seg;
  var T=r56Tan(lo);
  return {x:A.x+(B.x-A.x)*t+T.nx*off, z:A.z+(B.z-A.z)*t+T.nz*off, ux:T.ux, uz:T.uz, nx:T.nx, nz:T.nz};
}
/* 어떤 점이 이 도로 중심선 위 어디(s)에 붙는지 */
function r56S(x,z){
  var best=0, bd=1e9, i;
  for(i=0;i<R56LINE.length-1;i++){
    var a=R56LINE[i], b=R56LINE[i+1];
    var dx=b.x-a.x, dz=b.z-a.z, L2=dx*dx+dz*dz||1;
    var t=clamp(((x-a.x)*dx+(z-a.z)*dz)/L2,0,1);
    var px=a.x+dx*t, pz=a.z+dz*t, d=(x-px)*(x-px)+(z-pz)*(z-pz);
    if(d<bd){ bd=d; best=a.s+(b.s-a.s)*t; }
  }
  return best;
}
/* 계획 띠(도로 확장 구간) 안쪽인지 — 이 자리의 기존 건물은 도로로 편입되는 것으로 본다 */
function inRoad56(x,z,pad){
  pad=pad||0;
  for(var i=0;i<ROAD56.length-1;i++){
    var a=ROAD56[i], b=ROAD56[i+1];
    var dx=b[0]-a[0], dz=b[1]-a[1], L2=dx*dx+dz*dz;
    if(!L2) continue;
    var t=((x-a[0])*dx+(z-a[1])*dz)/L2;
    if(t<-0.02||t>1.02) continue;
    var px=a[0]+dx*t, pz=a[1]+dz*t;
    if(Math.sqrt((x-px)*(x-px)+(z-pz)*(z-pz))<ROAD56_HALF+pad) return true;
  }
  return false;
}
/* 이 코리더가 깔린 OSM 도로(10m 3구간) — 도로망 그리기에서 빼고 단면을 직접 그린다 */
var R56_SET=(function(){
  var R=roadsData(), out={}, i, j;
  for(i=0;i<R.length;i++){
    var P=R[i].p, hit=0;
    for(j=0;j<P.length;j++) if(inRoad56(P[j][0],P[j][1],-11)) hit++;
    if(hit/P.length>0.6) out[i]=1;
  }
  return out;
})();
/* 구역 경계 안쪽은 대지·조경이 이미 그 위에 있으므로 잘라 낸다 */
function clipOutsideDistrict(){
  var wz=[], i, cp=[], out=[];
  for(i=0;i<DISTRICT.length;i++) wz.push([DISTRICT[i][0],hgt(DISTRICT[i][0],DISTRICT[i][1])+0.2,DISTRICT[i][1]]);
  for(i=0;i<wz.length;i++) cp.push(toCam(wz[i]));
  for(i=0;i<cp.length;i++){
    var a=cp[i], b=cp[(i+1)%cp.length];
    var ain=a.z>=NEAR, bin=b.z>=NEAR;
    if(ain) out.push(scr(a));
    if(ain!==bin){ var tt=(NEAR-a.z)/(b.z-a.z); out.push(scr({x:a.x+(b.x-a.x)*tt,y:a.y+(b.y-a.y)*tt,z:NEAR})); }
  }
  if(out.length<3) return false;
  var pp=new Path2D();
  pp.rect(-8,-8,VW+16,VH+16);
  pp.moveTo(out[0].x,out[0].y);
  for(var k=1;k<out.length;k++) pp.lineTo(out[k].x,out[k].y);
  pp.closePath();
  ctx.clip(pp,"evenodd");
  return true;
}
/* 교차로 횡단보도 자리 — 교차 도로 폭만큼 비켜 도로를 가로지른다 */
var R56X=[{x:-49,z:-66,w:7.4},{x:185,z:-5,w:10.0},{x:395,z:96,w:7.4},{x:525,z:159,w:13.0}];

/* 이번 프레임 코리더의 화면 좌표 캐시(오프셋 → 점 배열) */
var R56P=null, R56K=1;
function r56Band(o1,o2,style){
  var A=R56P["o"+o1], B=R56P["o"+o2], n=A.length, s0=-1, k, any=false;
  for(k=0;k<n;k++){
    var okk=A[k]&&B[k];
    if(okk&&s0<0) s0=k;
    if((!okk||k===n-1)&&s0>=0){
      var e0=(okk?k:k-1), m;
      if(e0>s0){
        ctx.beginPath();
        ctx.moveTo(A[s0].x,A[s0].y);
        for(m=s0+1;m<=e0;m++) ctx.lineTo(A[m].x,A[m].y);
        for(m=e0;m>=s0;m--) ctx.lineTo(B[m].x,B[m].y);
        ctx.closePath(); ctx.fillStyle=style; ctx.fill(); any=true;
      }
      s0=-1;
    }
  }
  return any;
}
function r56Line(off,style,wd,dash,mask){
  var A=R56P["o"+off], k, on=false, runStart=null;
  /* v302 — 교차로(5·6구역 사이 도로가 만나는 곳)에서는 선을 비운다.
     mask 를 주면 교차로 폭만큼 끊고 그 바깥만 긋는다(점선이 교차로를 가로지르던 것). */
  var cuts=mask?R56X:null;
  ctx.beginPath();
  for(k=0;k<A.length;k++){
    var a=A[k];
    if(!a){ on=false; continue; }
    if(cuts){
      var sp=R56LINE[Math.min(R56LINE.length-1,Math.max(0,(R56P._i0||0)+k))];
      var cut=false;
      if(sp){ for(var ci=0;ci<cuts.length;ci++){
        var J=cuts[ci], sj=r56S(J.x,J.z);
        if(Math.abs(sp.s-sj)<J.w*0.5+5.0){ cut=true; break; } } }
      if(cut){ on=false; continue; }
    }
    if(!on){ ctx.moveTo(a.x,a.y); on=true; } else ctx.lineTo(a.x,a.y);
  }
  ctx.lineWidth=lw(wd===undefined?1:Math.max(0.9,wd*R56K));
  ctx.strokeStyle=style;
  if(dash) ctx.setLineDash(dash);
  ctx.stroke();
  if(dash) ctx.setLineDash([]);
}

function drawRoad56Road(){
  if(S.mode==="window") return;
  var light=S.theme==="light";
  var walkC=gcol(light?[236,237,236]:[56,62,72]);
  var curbC=gcol(light?[204,207,204]:[76,82,92]);
  var aspC =gcol(light?[150,156,164]:[32,37,45]);
  var medC =gcol(light?[150,178,132]:[38,52,40]);
  var whit =light?"rgba(252,252,248,0.88)":"rgba(206,214,226,0.44)";
  var planC=light?"rgba(255,132,16,0.92)":"rgba(255,178,74,0.95)";
  var N=R56LINE.length, i, j;

  /* 보이는 구간만 — 샘플별 카메라 깊이·화면 위치로 연속 구간을 만든다 */
  var runs=[], cur=null;
  for(i=0;i<N;i++){
    var p=R56LINE[i], y=hgt(p.x,p.z)+0.4, c=toCam([p.x,y,p.z]);
    var vis=false;
    if(c.z>10 && c.z<860 && fin(c.x) && fin(c.y)){
      var sx=VW/2+c.x*focal/c.z, sy=VCY-c.y*focal/c.z;
      vis = sx>-320 && sx<VW+320 && sy>-320 && sy<VH+320;
    }
    if(vis){ if(!cur){ cur={i0:i,i1:i}; runs.push(cur); } cur.i1=i; }
    else cur=null;
  }
  if(!runs.length) return;

  var OFFS=[R56_SW0,R56_SW1,R56_CW0,R56_CW1,R56_NW0,R56_NW1,R56_MED0,R56_MED1,R56_LD[0],R56_LD[1],ROAD56_HALF];
  var LIFT={}; LIFT[R56_MED0]=0.50; LIFT[R56_MED1]=0.50;

  ctx.save();
  ctx.lineCap="round"; ctx.lineJoin="round";
  clipOutsideDistrict();

  for(i=0;i<runs.length;i++){
    var run=runs[i];
    R56P={};
    var pm=R56LINE[(run.i0+run.i1)>>1];
    var pc=toCam([pm.x,hgt(pm.x,pm.z)+0.4,pm.z]);
    R56K=(pc.z>1)?focal/pc.z:1;
    R56P._i0=run.i0;
    for(j=0;j<OFFS.length;j++){
      var off=OFFS[j], arr=[], i2;
      for(i2=run.i0;i2<=run.i1;i2++){
        var q=r56At(R56LINE[i2].s, off);
        var pr=project([q.x,hgt(q.x,q.z)+(LIFT[off]||0.40),q.z]);
        arr.push(pr?{x:pr.x,y:pr.y}:null);
      }
      R56P["o"+off]=arr;
    }
    /* ① 보도(남) → 연석 → 차도(아스팔트) → 연석 → 보도(북) */
    r56Band(R56_SW0,R56_SW1,rgba(walkC,0.97));
    r56Band(R56_SW1,R56_CW0,rgba(curbC,0.98));
    r56Band(R56_CW0,R56_CW1,rgba(aspC,0.98));
    r56Band(R56_CW1,R56_NW0,rgba(curbC,0.98));
    r56Band(R56_NW0,R56_NW1,rgba(walkC,0.97));
    /* ② 중앙분리 — 녹지 띠(양쪽 경계는 흰 선으로) */
    r56Band(R56_MED0,R56_MED1,rgba(medC,0.96));
    /* ③ 차선 — 바깥 안전선(흰 실선) · 중앙분리 경계 · 차로 구분 점선 */
    r56Line(R56_CW0,whit,0.16,null,true);
    r56Line(R56_CW1,whit,0.16,null,true);
    r56Line(R56_MED0,whit,0.14,null,true);
    r56Line(R56_MED1,whit,0.14,null,true);
    var dash=[Math.max(4,R56K*5.0),Math.max(5,R56K*7.0)];
    r56Line(R56_LD[0],whit,0.14,dash,true);
    r56Line(R56_LD[1],whit,0.14,dash,true);
    /* ④ 계획 경계 — 주황 점선(북측 30M 계획 폭) */
    r56Line(ROAD56_HALF,planC,1.5,[Math.max(6,R56K*3.4),Math.max(5,R56K*3.0)],true);
  }
  /* ⑤ 교차로 횡단보도 — 교차 도로 폭만큼 비켜 도로를 가로지른다 */
  for(i=0;i<R56X.length;i++){
    var J=R56X[i], s0=r56S(J.x,J.z);
    for(var sg=-1;sg<=1;sg+=2){
      var q=r56At(s0+sg*(J.w*0.5+2.4),(R56_CW0+R56_CW1)*0.5);
      var dx=q.x-cam.x, dz=q.z-cam.z;
      if(dx*dx+dz*dz>480*480) continue;
      var pp=project([q.x,hgt(q.x,q.z)+0.46,q.z]);
      if(!pp||pp.x<-70||pp.x>VW+70||pp.y<-70||pp.y>VH+70) continue;
      zebraBand(q.x,q.z,q.ux,q.uz,R56.cw,whit,sg>0);
    }
  }
  ctx.restore();
}
/* 이름표 — 도로 위에 눕혀 쓴다(창가 1인칭에서는 그리지 않는다). */
function groundText56(x,z,text,sizeM,col){
  var y0=hgt(x,z)+0.54;
  var i0=1;                                  /* 이 지점이 속한 구간의 진행 방향 */
  for(;i0<ROAD56.length-1;i0++){
    var a=ROAD56[i0], b=ROAD56[i0+1];
    if((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1])<=0) break;
  }
  var i=Math.max(0,i0-1);
  var a=ROAD56[i], b=ROAD56[i+1];
  var dx=b[0]-a[0], dz=b[1]-a[1], L=Math.hypot(dx,dz)||1;
  dx/=L; dz/=L;
  var nx=dz, nz=-dx;                          /* 도로 폭 방향(북) */
  var p0=project([x,y0,z]);
  var pa=project([x+dx,y0,z+dz]);             /* 진행 방향 1m */
  var pb=project([x+nx,y0,z+nz]);             /* 폭 방향 1m */
  if(!p0||!pa||!pb) return;
  var ax=pa.x-p0.x, ay=pa.y-p0.y, bx=pb.x-p0.x, by=pb.y-p0.y;
  if(!isFinite(ax)||!isFinite(bx)||Math.abs(ax)+Math.abs(ay)<0.05) return;
  ctx.save();
  ctx.transform(ax,ay,bx,by,p0.x,p0.y);       /* 1m = (ax,ay) / (bx,by) */
  ctx.font="800 "+sizeM+"px -apple-system,system-ui,sans-serif";
  ctx.textAlign="center"; ctx.textBaseline="middle";
  ctx.lineJoin="round";
  ctx.lineWidth=Math.max(0.10,sizeM*0.10);
  ctx.strokeStyle=S.theme==="light"?"rgba(255,255,255,0.55)":"rgba(0,0,0,0.45)";
  ctx.strokeText(text,0,0);
  ctx.fillStyle=rgba(col,0.92);
  ctx.fillText(text,1.2,0);
  ctx.restore();
}
/* 기준점이 속한 구간의 진행·폭 방향 */
function road56Frame(x,z){
  var i=0;
  for(;i<ROAD56.length-1;i++){
    var a=ROAD56[i], b=ROAD56[i+1];
    if((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1])<=0) break;
  }
  i=Math.max(0,Math.min(i,ROAD56.length-2));
  var a=ROAD56[i], b=ROAD56[i+1];
  var dx=b[0]-a[0], dz=b[1]-a[1], L=Math.hypot(dx,dz)||1;
  return {dx:dx/L, dz:dz/L, nx:dz/L, nz:-dx/L};
}
function drawRoad56Label(){
  if(S.mode==="window") return;
  var light=S.theme==="light";
  var col=light?[40,64,104]:[214,228,246];
  var F=road56Frame(ROAD56_LABEL[0],ROAD56_LABEL[1]);
  /* 차도 위 두 줄 — 노면에 인쇄한 도로명처럼 */
  var x1=ROAD56_LABEL[0]+F.nx*1.4, z1=ROAD56_LABEL[1]+F.nz*1.4;
  var x2=ROAD56_LABEL[0]+F.nx*6.6, z2=ROAD56_LABEL[1]+F.nz*6.6;
  groundText56(x1,z1,"5·6구역 사이 도로",2.5,col);
  groundText56(x2,z2,"확장 예정 (계획)",2.5,light?[196,92,12]:[255,190,100]);
}

/* ══════════════════════════════════════════════════════════════════
   v308 · 차량 없음 — 사용자 2026-12-12 00:05
     "3D는 계속 버벅거리고 깜빡거리고 해상도는 낮아지고 … 차라리 움직이는
      차량을 없애면 어떨까? 그걸 없애고 나머지 해상도나 부드러움을 유지하는 게"
   도로·보도·횡단보도·회전교차로·신호등 폴대는 정적 배경으로 그대로 두고,
   도로 위를 달리던 차(차종 표·차선·주행·차체 그리기)만 걷었다.
   ══════════════════════════════════════════════════════════════════ */
/* ── v308 — 차선 경로(cpath)·주행 차선·차량 배치는 걷었다.
      회전교차로 자리(RB)와 '교차로 안' 판정(inRB)은 주변 건물·가로수 제외에
      계속 쓰이므로 남긴다. ─────────────────────────────────────────── */
var RB={x:271.8,z:462.1,Ro:17.5,Ri:10.0,Rr:13.8};
function inRB(x,z,pad){ return Math.hypot(x-RB.x,z-RB.z)<RB.Ro+2.2+(pad||0); }
/* 호환용 — 디버그 API·데이터 계약이 참조한다(항상 빈 배열) */
var CARLANES=[], CARS=[];

/* ══════════════════════════════════════════════════════════════════
   v308 — 차량 주행(lanePos·buildLaneStops·carStep)과 신호 위상 루프를 걷었다.
   장면에 움직이는 것이 없으므로 rAF 는 살아 있어도 그리지 않는다(0fps 유휴).
   ══════════════════════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════════════════════
   v303 · 도로를 '완성된 도로망'으로 — 층으로 나눠 그린다
   ────────────────────────────────────────────────────────────────
   [증상] 2026-12-11 18:55 사용자 캡처 — "도로상태는 아직 미완성인 것 같은데
     완벽한 모양이 만들어지면 좋을 것 같애"
     · 교차로 끝이 툭 끊기고, 중앙선·차선이 교차로 한가운데를 가로지른다.
     · 5·6구역 사이 도로 위쪽에서 점선·차로가 어긋난다.
   [원인] v301 은 길 하나를 통째로(연석 → 보도 → 아스팔트 → 차선) 그린 뒤 다음 길로
     넘어갔다. 그래서 나중에 그린 길의 '보도·연석'이 먼저 그린 길의 '아스팔트'를
     덮어 교차로에 회색 띠가 남고, 차선은 교차로를 그대로 관통했다. 점선은 길마다
     처음부터 다시 시작해 이어지지 않았다.
   [해법]
     ① 층 순서 — 全 도로 연석 → 全 도로 보도 → 全 도로 아스팔트.
        어떤 길이 나중에 그려져도 아스팔트가 마지막이라 교차로가 깨끗한 아스팔트로 채워진다.
     ② 교차로 마스크 — 차선·중앙선은 교차로 원(반지름 = 도로 폭 0.75 + 6m) 안을 비우고
        그 바깥 구간만 긋는다(교차로 한가운데를 가로지르던 선 제거).
     ③ 점선 위상 — 경로의 누적 길이로 lineDashOffset 을 맞춰 조각나도 점선 간격이
        이어지게 한다(교차로에서 끊긴 뒤 다시 시작해도 어긋나지 않는다).
     ④ 끝단 — 차도·보도 획을 둥근 캡으로 끝내고, 막다른 길에는 폭만큼 둥근 마감을 둔다.
   ══════════════════════════════════════════════════════════════════ */
var ROADX=null;
function roadJunctions(){
  if(ROADX) return ROADX;
  var CW=crosswalkData(), m={};
  for(var k=0;k<CW.length;k++){
    var c=CW[k];
    (m[c.a]||(m[c.a]=[])).push(c);
    if(c.b>=0) (m[c.b]||(m[c.b]=[])).push(c);
  }
  ROADX=m; return m;
}
function drawRoads(){
  /* 주변 실제 도로망 — OSM. 대지(구역) 안쪽은 대지·조경이 덮으므로 잘라 낸다. */
  var R=roadsData(), light=S.theme==="light";
  if(!R.length) return;
  /* v293 — 도로도 같은 광량(밤에는 아스팔트만 남고 낮에는 회색으로 뜬다) */
  var walk=gcol(light?[236,237,238]:[58,64,74]);
  var curb=gcol(light?[208,210,206]:[76,82,92]);
  var asp =gcol(light?[154,160,167]:[34,39,47]);
  var asp2=gcol(light?[138,145,153]:[26,31,39]);
  var yel =light?"rgba(238,192,66,0.95)":"rgba(216,180,88,0.58)";
  var wht =light?"rgba(252,252,248,0.90)":"rgba(208,216,228,0.44)";
  var joint=light?"rgba(120,124,120,0.72)":"rgba(0,0,0,0.34)";
  var curbSh=light?"rgba(70,78,86,0.30)":"rgba(0,0,0,0.34)";
  var medC =gcol(light?[196,199,196]:[64,70,70]);
  var medG =gcol(light?[150,178,132]:[38,52,40]);

  /* ① 보이는 길을 한 번에 모은다 — 컬링·투영은 길마다 한 번. */
  var vis=[], i, j;
  for(i=0;i<R.length;i++){
    if(R56_SET[i]) continue;      /* v300 — 5·6구역 사이 코리더는 단면을 직접 그린다 */
    var rd=R[i], P=rd.p;
    var m0=P[0], m1=P[P.length-1], mmx=(m0[0]+m1[0])/2, mmz=(m0[1]+m1[1])/2;
    var bdx=mmx-cam.x, bdz=mmz-cam.z;
    if(bdx*fwd.x+bdz*fwd.z<-60) continue;
    if(bdx*bdx+bdz*bdz>1100*1100) continue;
    var pts=[], minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9,kk=0,kn=0, pr;
    for(j=0;j<P.length;j++){
      pr=project([P[j][0],hgt(P[j][0],P[j][1])+0.32,P[j][1]]);
      pts.push(pr);
      if(pr){ if(pr.x<minx)minx=pr.x; if(pr.x>maxx)maxx=pr.x; if(pr.y<miny)miny=pr.y; if(pr.y>maxy)maxy=pr.y; kk+=pr.k; kn++; }
    }
    if(!kn) continue;
    if(maxx<-24||minx>VW+24||maxy<-24||miny>VH+24) continue;
    kk/=kn;
    /* Path2D 로 한 번만 만들어 두고 선 굵기만 바꿔 여러 층에 다시 쓴다 */
    var pth=null;
    try{
      pth=new Path2D();
      var on=false;
      for(j=0;j<pts.length;j++){
        var q=pts[j];
        if(!q){ on=false; continue; }
        if(!on){ pth.moveTo(q.x,q.y); on=true; } else pth.lineTo(q.x,q.y);
      }
    }catch(e){ pth=null; }
    vis.push({rd:rd, pts:pts, kk:kk, pth:pth, minx:minx, maxx:maxx, miny:miny, maxy:maxy,
              js:roadJunctions()[i]||null});
  }
  if(!vis.length){ stage("cross",function(){ drawCrosswalks(R, wht); });
                   stage("arrows",function(){ drawRoadArrows(R, wht); }); return; }

  ctx.save();
  ctx.beginPath(); ctx.rect(-6,-6,VW+12,VH+12);
  polyPathDyn(DISTRICT,0.2);
  ctx.clip("evenodd");
  ctx.lineCap="round"; ctx.lineJoin="round";

  function strokePath(v,wd,col){
    ctx.lineWidth=lw(Math.max(0.8,wd*v.kk));
    ctx.strokeStyle=col;
    if(v.pth) ctx.stroke(v.pth);
    else{
      ctx.beginPath(); var on=false;
      for(var q=0;q<v.pts.length;q++){
        var p2=v.pts[q]; if(!p2){ on=false; continue; }
        if(!on){ ctx.moveTo(p2.x,p2.y); on=true; } else ctx.lineTo(p2.x,p2.y);
      }
      ctx.stroke();
    }
  }
  /* ② 바닥 3층 — 연석 → 보도 → 아스팔트. 층마다 全 도로를 돌아
     교차로에서 어떤 길의 보도도 다른 길의 차도를 덮지 않게 한다. */
  var ii, v, wd;
  for(ii=0;ii<vis.length;ii++){ v=vis[ii]; strokePath(v, v.rd.w+3.0, rgba(curb,0.95)); }
  for(ii=0;ii<vis.length;ii++){ v=vis[ii]; strokePath(v, v.rd.w+2.1, rgba(walk,0.94)); }
  for(ii=0;ii<vis.length;ii++){ v=vis[ii]; strokePath(v, v.rd.w, rgba(asp,0.97)); }
  /* ③ 노면 결 — 보도블럭 이음매·연석 그늘·넓은 길 중앙분리(교차로는 비운 채) */
  for(ii=0;ii<vis.length;ii++){
    v=vis[ii]; var rd=v.rd, kk=v.kk;
    if(kk*rd.w>22){
      offRun(v, rd.w/2+1.05, 0.16, joint, false);
      offRun(v, -(rd.w/2+1.05), 0.16, joint, false);
      offRun(v, rd.w/2+0.16, 0.12, curbSh, false);
      offRun(v, -(rd.w/2+0.16), 0.12, curbSh, false);
      if(kk*rd.w>26){
        offRun(v, rd.w/2-0.30, 0.20, curbSh, false);
        offRun(v, -(rd.w/2-0.30), 0.20, curbSh, false);
      }
    }
    if(rd.c>=2 && rd.w>=17.5 && kk*rd.w>14){
      /* 중앙분리대 — 녹지 띠 + 양쪽 연석. 교차로에서는 끊는다 */
      offRun(v, 1.5, 1.5, rgba(medC,0.95), false);
      offRun(v, 0.9, 0.9, rgba(medG,0.92), false);
    }
  }
  /* ④ 차선 — 교차로 원 안은 비우고, 점선 위상은 누적 길이로 맞춘다 */
  for(ii=0;ii<vis.length;ii++){
    v=vis[ii]; var rd2=v.rd, kk2=v.kk, lanes, laneW, li, off;
    if(rd2.c>=2 && kk2*rd2.w>16){
      lanes=clamp(Math.round(rd2.w/3.25),2,4); laneW=rd2.w/lanes;
      if(rd2.w>=17.5){ /* 중앙분리대가 있으면 중앙선은 긋지 않는다 */ }
      else if(rd2.c>=3){ offRun(v,-0.30,0.22,yel,false); offRun(v,0.30,0.22,yel,false); }
      else offRun(v,0,0.22,yel,false);
      for(li=1;li<lanes;li++){
        off= -rd2.w/2+li*laneW;
        if(Math.abs(off)<1.15) continue;
        offRun(v,off,0.16,wht,true);
      }
      if(rd2.c>=3){ offRun(v,-(rd2.w/2-0.55),0.15,wht,false); offRun(v,rd2.w/2-0.55,0.15,wht,false); }
    }else if(rd2.c>=3){
      offRun(v,0.34,0.34,light?"rgba(252,250,232,0.5)":"rgba(228,214,164,0.3)",true);
    }
  }
  function roadX(v,x,z){
    var js=v.js; if(!js) return false;
    var r=Math.max(9, v.rd.w*0.75+6);
    for(var q=0;q<js.length;q++){ var c=js[q];
      var dx=c.x-x, dz=c.z-z;
      if(dx*dx+dz*dz<r*r) return true; }
    return false;
  }
  function roadX(v,x,z){
    var js=v.js; if(!js) return false;
    var r=Math.max(9, v.rd.w*0.75+6);
    for(var q=0;q<js.length;q++){ var c=js[q];
      var dx=c.x-x, dz=c.z-z;
      if(dx*dx+dz*dz<r*r) return true; }
    return false;
  }
  /* 옆으로 비킨 선 — 교차로 원 안을 비우고, 끊긴 구간마다 따로 긋는다.
     점선은 경로 시작부터 잰 화면 길이로 위상을 맞춰 조각나도 간격이 이어진다. */
  function offRun(v,off,wd,col,dash){
    var P=v.rd.p, n=P.length, q, run=[], runS=0, scr=0, prevP=null;
    if(wd>0 && wd*v.kk<0.32) return;
    function flush(arr,s0){
      var first=true, ok=false, p2;
      ctx.beginPath();
      for(var j2=0;j2<arr.length;j2++){
        p2=arr[j2];
        if(!p2){ first=true; continue; }
        if(first){ ctx.moveTo(p2.x,p2.y); first=false; }
        else ctx.lineTo(p2.x,p2.y);
        ok=true;
      }
      if(!ok) return;
      ctx.lineWidth=lw(Math.max(0.9,wd*v.kk));
      ctx.strokeStyle=col;
      if(dash){
        var on=Math.max(3,v.kk*3.2), of=Math.max(2.5,v.kk*4.0), per=on+of;
        ctx.setLineDash([on,of]);
        ctx.lineDashOffset=-(s0%per);
      }
      ctx.stroke();
      if(dash) ctx.setLineDash([]);
    }
    for(q=0;q<n;q++){
      var a=P[q>0?q-1:q], b=P[q<n-1?q+1:q];
      var dx=b[0]-a[0], dz=b[1]-a[1], L=Math.sqrt(dx*dx+dz*dz)||1;
      var x=P[q][0]-dz/L*off, z=P[q][1]+dx/L*off;
      var pr=project([x,hgt(x,z)+0.36,z]);
      if(pr && prevP) scr+=Math.hypot(pr.x-prevP.x, pr.y-prevP.y);
      if(pr) prevP=pr;
      if(roadX(v,x,z)){ if(run.length>1) flush(run,runS); run=[]; prevP=pr; continue; }
      if(!run.length) runS=scr;
      run.push(pr);
    }
    if(run.length>1) flush(run,runS);
  }
  stage("cross",function(){ drawCrosswalks(R, wht); });
  stage("arrows",function(){ drawRoadArrows(R, wht); });
  ctx.restore();
}
/* 두 구간의 평면 교차점 — OSM 길은 끝점을 공유하므로 끝점도 교차로 본다 */
function segCrossPt(a,b,c,d){
  var r0=b[0]-a[0], r1=b[1]-a[1], s0=d[0]-c[0], s1=d[1]-c[1];
  var den=r0*s1-r1*s0;
  if(Math.abs(den)<1e-7) return null;
  var t=((c[0]-a[0])*s1-(c[1]-a[1])*s0)/den;
  var u=((c[0]-a[0])*r1-(c[1]-a[1])*r0)/den;
  if(t<-0.03||t>1.03||u<-0.03||u>1.03) return null;
  return [a[0]+r0*t, a[1]+r1*t];
}
/* 폴리라인을 옆으로 비킨 좌표 — 차로선·안전선용 */
function roadOffsetPts(P,off){
  var out=[], n=P.length, i;
  for(i=0;i<n;i++){
    var a=P[i>0?i-1:i], b=P[i<n-1?i+1:i];
    var dx=b[0]-a[0], dz=b[1]-a[1], L=Math.sqrt(dx*dx+dz*dz)||1;
    out.push([P[i][0]-dz/L*off, P[i][1]+dx/L*off]);
  }
  return out;
}
/* 횡단보도 자리 — 2차로 이상 도로끼리 만나는 교차로 + 학교 앞 도로.
   한 번만 계산해 둔다(도로망은 정적 데이터). */
var CROSSW=null;
function crosswalkData(){
  if(CROSSW) return CROSSW;
  var R=roadsData(), out=[], i, j, s, u;
  for(i=0;i<R.length;i++){
    if(R[i].c<1) continue;
    for(j=i+1;j<R.length;j++){
      if(R[j].c<1) continue;
      if(R[i].c<2 && R[j].c<2) continue;          /* 동네 골목끼리 교차로는 횡단보도 없음 */
      for(s=0;s<R[i].p.length-1;s++) for(u=0;u<R[j].p.length-1;u++){
        var h=segCrossPt(R[i].p[s],R[i].p[s+1],R[j].p[u],R[j].p[u+1]);
        if(!h) continue;
        var d=Math.sqrt((h[0]-350)*(h[0]-350)+(h[1]-276)*(h[1]-276));
        if(d>680) continue;
        out.push({x:h[0],z:h[1],d:d,a:i,b:j});
      }
    }
  }
  out.sort(function(p,q){ return p.d-q.d; });
  var keep=[];
  for(i=0;i<out.length;i++){
    var dup=false;
    for(j=0;j<keep.length;j++) if(Math.hypot(out[i].x-keep[j].x,out[i].z-keep[j].z)<24){ dup=true; break; }
    if(dup) continue;
    keep.push(out[i]);
    if(keep.length>=20) break;
  }
  /* 학교 앞 — 학교 중심 62m 안의 1차로 이상 도로 위에 한 곳 */
  for(i=0;i<LMS.length;i++){
    var sc=LMS[i], best=null, bd=62;
    for(j=0;j<R.length;j++){
      if(R[j].c<1) continue;
      var Pp=R[j].p;
      for(s=0;s<Pp.length-1;s++){
        var dd=distSeg(sc.c[0][0],sc.c[0][1],Pp[s][0],Pp[s][1],Pp[s+1][0],Pp[s+1][1]);
        if(dd<bd){ bd=dd; best={r:j,s:s}; }
      }
    }
    if(!best||bd>62) continue;
    var Q=R[best.r].p, A=Q[best.s], B2=Q[best.s+1];
    var vx=B2[0]-A[0], vz=B2[1]-A[1], L2=vx*vx+vz*vz||1;
    var tt=clamp(((sc.c[0][0]-A[0])*vx+(sc.c[0][1]-A[1])*vz)/L2,0.15,0.85);
    keep.push({x:A[0]+vx*tt, z:A[1]+vz*tt, d:bd, a:best.r, b:-1, school:true});
  }
  CROSSW=keep; return CROSSW;
}
/* 그 자리의 도로가 향하는 단위 방향 */
function roadDirAt(P,x,z){
  var bi=0, bt=0, bd=1e9;
  for(var s=0;s<P.length-1;s++){
    var a=P[s], b=P[s+1], vx=b[0]-a[0], vz=b[1]-a[1], L2=vx*vx+vz*vz||1;
    var t=clamp(((x-a[0])*vx+(z-a[1])*vz)/L2,0,1);
    var px=a[0]+vx*t, pz=a[1]+vz*t;
    var d=Math.sqrt((x-px)*(x-px)+(z-pz)*(z-pz));
    if(d<bd){ bd=d; bi=s; bt=t; }
  }
  var a2=P[bi], b2=P[bi+1];
  var dx=b2[0]-a2[0], dz=b2[1]-a2[1], L=Math.sqrt(dx*dx+dz*dz)||1;
  return {ux:dx/L, uz:dz/L, vx:a2[0]+dx*bt, vz:a2[1]+dz*bt, near:bd};
}
/* 횡단보도 한 벌 — 도로 폭 방향으로 흰 줄무늬, 바깥에 정지선 */
function zebraBand(cx,cz,ux,uz,roadW,col,withStop){
  /* 횡단보도 — 흰 줄은 차도 폭을 가로질러 놓이고, 진행 방향으로 1.12m 간격으로 쌓인다
     (보행자가 줄을 밟고 건너는 실제 모양). 바깥쪽에 정지선. */
  var hw=Math.min(roadW*0.5-1.0, 6.6);
  if(hw<2.2) return;
  var nx=-uz, nz=ux;
  var lift=0.42, half=1.9;                 /* 진행 방향 3.8m 폭 */
  var p1,p2,p3,p4, ok=true;
  ctx.beginPath();
  for(var t=-half+0.28; t<half-0.10; t+=1.12){
    var t0=t-0.28, t1=t+0.28;
    var A=[cx+ux*t0-nx*hw, cz+uz*t0-nz*hw];
    var B=[cx+ux*t0+nx*hw, cz+uz*t0+nz*hw];
    var C=[cx+ux*t1+nx*hw, cz+uz*t1+nz*hw];
    var D=[cx+ux*t1-nx*hw, cz+uz*t1-nz*hw];
    p1=project([A[0],hgt(A[0],A[1])+lift,A[1]]);
    p2=project([B[0],hgt(B[0],B[1])+lift,B[1]]);
    p3=project([C[0],hgt(C[0],C[1])+lift,C[1]]);
    p4=project([D[0],hgt(D[0],D[1])+lift,D[1]]);
    if(!p1||!p2||!p3||!p4){ ok=false; continue; }
    ctx.moveTo(p1.x,p1.y); ctx.lineTo(p2.x,p2.y); ctx.lineTo(p3.x,p3.y); ctx.lineTo(p4.x,p4.y); ctx.closePath();
  }
  if(ok){ ctx.fillStyle=col; ctx.fill(); }
  if(withStop){
    var t2=half+1.20, th=0.44;
    var A2=[cx+ux*t2-nx*hw, cz+uz*t2-nz*hw];
    var B2=[cx+ux*t2+nx*hw, cz+uz*t2+nz*hw];
    var C2=[B2[0]+ux*th*2, B2[1]+uz*th*2];
    var D2=[A2[0]+ux*th*2, A2[1]+uz*th*2];
    var q1=project([A2[0],hgt(A2[0],A2[1])+lift,A2[1]]);
    var q2=project([B2[0],hgt(B2[0],B2[1])+lift,B2[1]]);
    var q3=project([C2[0],hgt(C2[0],C2[1])+lift,C2[1]]);
    var q4=project([D2[0],hgt(D2[0],D2[1])+lift,D2[1]]);
    if(q1&&q2&&q3&&q4){
      ctx.beginPath();
      ctx.moveTo(q1.x,q1.y); ctx.lineTo(q2.x,q2.y); ctx.lineTo(q3.x,q3.y); ctx.lineTo(q4.x,q4.y); ctx.closePath();
      ctx.fillStyle=col; ctx.fill();
    }
  }
  /* v301 — 보행자 대기선: 보도 쪽(양 끝)에 한 줄. 사람이 서는 자리가 읽힌다. */
  for(var wq=-1;wq<=1;wq+=2){
    var tw=wq*(half+1.95), whw=1.45;
    var A3=[cx+ux*(tw-0.14)-nx*hw, cz+uz*(tw-0.14)-nz*hw];
    var B3=[cx+ux*(tw-0.14)+nx*hw, cz+uz*(tw-0.14)+nz*hw];
    var C3=[cx+ux*(tw+0.14)+nx*hw, cz+uz*(tw+0.14)+nz*hw];
    var D3=[cx+ux*(tw+0.14)-nx*hw, cz+uz*(tw+0.14)-nz*hw];
    var r1=project([A3[0],hgt(A3[0],A3[1])+lift,A3[1]]), r2=project([B3[0],hgt(B3[0],B3[1])+lift,B3[1]]);
    var r3=project([C3[0],hgt(C3[0],C3[1])+lift,C3[1]]), r4=project([D3[0],hgt(D3[0],D3[1])+lift,D3[1]]);
    if(r1&&r2&&r3&&r4){
      ctx.beginPath(); ctx.moveTo(r1.x,r1.y); ctx.lineTo(r2.x,r2.y); ctx.lineTo(r3.x,r3.y); ctx.lineTo(r4.x,r4.y); ctx.closePath();
      ctx.fillStyle=col; ctx.globalAlpha=0.55; ctx.fill(); ctx.globalAlpha=1;
    }
  }
}
function drawCrosswalks(R,col){
  var CW=crosswalkData(), shown=0, i;
  for(i=0;i<CW.length && shown<18;i++){
    var C=CW[i], dx=C.x-cam.x, dz=C.z-cam.z;
    if(dx*dx+dz*dz>520*520) continue;
    var pc=project([C.x,hgt(C.x,C.z)+0.4,C.z]);
    if(!pc) continue;
    if(pc.x<-70||pc.x>VW+70||pc.y<-70||pc.y>VH+70) continue;
    shown++;
    var A=R[C.a], F=roadDirAt(A.p,C.x,C.z), wB=(C.b>=0?R[C.b].w:A.w);
    var dOut=wB*0.5+3.0;
    zebraBand(C.x+F.ux*dOut, C.z+F.uz*dOut, F.ux, F.uz, A.w, col, true);
    zebraBand(C.x-F.ux*dOut, C.z-F.uz*dOut, F.ux, F.uz, A.w, col, false);
    if(C.b>=0){
      var B=R[C.b], G=roadDirAt(B.p,C.x,C.z), wA=A.w;
      var eOut=wA*0.5+3.0;
      zebraBand(C.x+G.ux*eOut, C.z+G.uz*eOut, G.ux, G.uz, B.w, col, true);
      zebraBand(C.x-G.ux*eOut, C.z-G.uz*eOut, G.ux, G.uz, B.w, col, false);
    }
  }
}
/* ══════════════════════════════════════════════════════════════════
   v301 · 신호등 — 주요 교차로의 기둥 + 3색 신호등(적·황·녹 교차 점등)
   ────────────────────────────────────────────────────────────────
   · 자리: 횡단보도가 있는 교차로 중 폭 9.5m 이상 도로가 낀 곳(최대 12곳)
     + 5·6구역 사이 도로의 교차로 4곳.
   · 기둥(6.3m) → 차도 위로 뻗는 암(arm) → 가로 3색 등기(차량용) +
     기둥의 보행자 등기. 신호는 27초 주기(녹 11 · 황 3 · 적 13)로
     교차로마다 위상이 엇갈린다.
   · 그리기는 화면 좌표(투영 결과의 k)로 한다 — 1m≈k px 이므로 등기 크기도
     거리에 따라 함께 줄어든다.
   ══════════════════════════════════════════════════════════════════ */
var SIGL=null;
function signalData(){
  if(SIGL) return SIGL;
  var CW=crosswalkData(), R=roadsData(), out=[], i;
  for(i=0;i<CW.length && out.length<12;i++){
    var C=CW[i], d=Math.hypot(C.x-350,C.z-276);
    if(d>470) continue;
    var A=R[C.a], B=C.b>=0?R[C.b]:null;
    var wide=(A&&A.w>=9.5)||(B&&B.w>=9.5);
    if(!wide) continue;
    var rd=(A&&(!B||A.w>=B.w))?A:B;
    if(!rd) continue;
    var F=roadDirAt(rd.p,C.x,C.z);
    out.push({x:C.x,z:C.z,w:rd.w,ux:F.ux,uz:F.uz,ph:out.length%2});
  }
  /* 5·6구역 사이 도로 교차로 — 코리더를 가로지르는 쪽에 세운다 */
  for(i=0;i<R56X.length&&out.length<16;i++){
    var J=R56X[i], s0=r56S(J.x,J.z), q=r56At(s0,0), dup=false;
    for(var j2=0;j2<out.length;j2++) if(Math.hypot(out[j2].x-J.x,out[j2].z-J.z)<22){ dup=true; break; }
    if(dup) continue;
    out.push({x:J.x,z:J.z,w:J.w*2.2,ux:q.ux,uz:q.uz,ph:(i+1)%2,big:true});
  }
  SIGL=out; return out;
}
/* 신호 주기 — 녹 11초 · 황 3초 · 적 13초 (합 27초) */
function sigPhase(ph){
  /* v308 — 시간에 따라 색을 바꾸던 27초 주기 루프를 걷었다. 카메라를 움직일 때마다
     신호 색이 제멋대로 바뀌어 '깜빡이는' 것처럼 보이던 원인이다. 이제 교차로마다
     고정이다(짝수 = 녹 · 홀수 = 적). */
  return ((ph|0)%2) ? 0 : 2;   /* 2 = 녹 · 0 = 적 */
}
function drawSignal(o,light){
  var gy=hgt(o.x,o.z);
  var p0=project([o.x,gy+0.05,o.z]), pt=project([o.x,gy+6.3,o.z]);
  if(!p0||!pt) return;
  var k=p0.k;
  if(k*6.3<3.0) return;
  var rx=-o.uz, rz=o.ux;                       /* 진행 오른쪽 */
  var off=o.w*0.5+3.0;
  var bx=o.x+rx*off, bz=o.z+rz*off;
  var bp=project([bx,gy+0.05,bz]);
  var btp=project([bx,gy+6.3,bz]);
  if(!bp||!btp) return;
  var col=light?"#5A6472":"#8C96A6";
  ctx.strokeStyle=col; ctx.lineCap="round";
  ctx.lineWidth=Math.max(1.5,k*0.30);
  ctx.beginPath(); ctx.moveTo(bp.x,bp.y); ctx.lineTo(btp.x,btp.y); ctx.stroke();
  /* 암 — 기둥 꼭대기에서 차도 위로 */
  var armLen=Math.min(o.w*0.5+2.4, 9.5);
  var hx=bx-rx*armLen, hz=bz-rz*armLen;
  var hp=project([hx,gy+6.15,hz]);
  if(!hp) return;
  ctx.lineWidth=Math.max(1.0,k*0.18);
  ctx.beginPath(); ctx.moveTo(btp.x,btp.y); ctx.lineTo(hp.x,hp.y); ctx.stroke();
  /* 세로 매달림 */
  var hy=project([hx,gy+5.55,hz]);
  if(hy){ ctx.beginPath(); ctx.moveTo(hp.x,hp.y); ctx.lineTo(hy.x,hy.y); ctx.stroke(); }
  var hd=hy||hp;
  /* 등기(가로 3색) */
  var bw=Math.max(8.0,k*1.46), bh=Math.max(3.1,k*0.46);
  var ph=sigPhase(o.ph);
  ctx.fillStyle=light?"rgba(28,32,40,0.96)":"rgba(14,16,20,0.96)";
  ctx.beginPath();
  if(ctx.roundRect){ ctx.roundRect(hd.x-bw/2,hd.y-bh/2,bw,bh,Math.min(bh*0.34,bw*0.18)); }
  else { ctx.rect(hd.x-bw/2,hd.y-bh/2,bw,bh); }
  ctx.fill();
  var lr=Math.min(Math.max(1.3,bh*0.36),bw*0.13);
  var cols=[[226,58,46],[240,180,58],[46,196,116]];
  for(var i=0;i<3;i++){
    var lx=hd.x-bw/2+bw*(0.22+0.28*i);
    ctx.beginPath();
    arcOk(ctx,lx,hd.y,lr,0,Math.PI*2);
    if(ph===i){
      ctx.fillStyle=rgba(cols[i],0.98); ctx.fill();
      ctx.beginPath();
      var hr=Math.max(4.6,lr*2.6);
      arcOk(ctx,lx,hd.y,hr,0,Math.PI*2);
      var gr=ctx.createRadialGradient(lx,hd.y,0,lx,hd.y,hr);
      gr.addColorStop(0,rgba(cols[i],0.5));
      gr.addColorStop(1,rgba(cols[i],0));
      ctx.fillStyle=gr; ctx.fill();
    }else{
      ctx.fillStyle=rgba(mix(cols[i],[20,22,26],0.72),0.9); ctx.fill();
    }
  }
  /* 보행자 등기 — 기둥 아래쪽 작은 두 칸 */
  if(k*2.6>6){
    var pp=project([bx,gy+2.55,bz]);
    if(pp){
      var pw2=Math.max(1.4,k*0.46), ph2=Math.max(1.8,k*0.92);
      ctx.fillStyle=light?"rgba(28,32,40,0.94)":"rgba(14,16,20,0.94)";
      ctx.fillRect(pp.x-pw2/2,pp.y-ph2/2,pw2,ph2);
      var walk=(sigPhase(o.ph)===0);
      ctx.beginPath(); arcOk(ctx,pp.x,pp.y-ph2*0.22,Math.max(0.6,pw2*0.28),0,Math.PI*2);
      ctx.fillStyle=walk?rgba([236,72,60],0.95):rgba([120,60,56],0.8); ctx.fill();
      ctx.beginPath(); arcOk(ctx,pp.x,pp.y+ph2*0.22,Math.max(0.6,pw2*0.28),0,Math.PI*2);
      ctx.fillStyle=walk?rgba([70,190,120],0.95):rgba([236,72,60],0.95); ctx.fill();
    }
  }
}
/* ══════════════════════════════════════════════════════════════════
   v301 · 원형 회전교차로(로터리) — 링 포장 · 중앙 교통섬 · 회전 화살표
   · 바깥 13.6m 아스팔트 링, 그 안 7.4m 교통섬(잔디·관목·표지석),
     링 안쪽에 점선 차로선과 반시계 회전 화살표, 진입부 양보 삼각형.
   ══════════════════════════════════════════════════════════════════ */
function rbRing(r,n){ return Math.max(14,Math.round(n||34)); }
function drawRoundabout(light){
  if(S.mode==="window") return;
  var C=RB;
  if(Math.hypot(C.x-cam.x,C.z-cam.z)>620) return;
  var n=rbRing(0,34), i, a, pts=[], ok=true;
  var asp=rgba(gcol(light?[150,156,164]:[32,37,45]),0.98);
  var asp2=rgba(gcol(light?[138,144,152]:[26,31,39]),0.98);
  var whit=light?"rgba(252,252,248,0.92)":"rgba(206,214,226,0.46)";
  var grass=rgba(gcol(light?(LAND[S.season]||LAND.spring).grass2:[30,48,40]),0.97);
  var kerb=rgba(gcol(light?[204,207,204]:[76,82,92]),0.98);
  /* ① 바깥 링 포장 */
  function disc(r,fill,stroke,wd,lift){
    var pp=[];
    for(var q=0;q<=n;q++){
      var an=Math.PI*2*q/n;
      var x=C.x+Math.cos(an)*r, z=C.z+Math.sin(an)*r;
      var pr=project([x,hgt(x,z)+(lift===undefined?0.50:lift),z]);
      if(!pr) return null;
      pp.push(pr);
    }
    ctx.beginPath(); ctx.moveTo(pp[0].x,pp[0].y);
    for(var q2=1;q2<pp.length;q2++) ctx.lineTo(pp[q2].x,pp[q2].y);
    ctx.closePath();
    if(fill){ ctx.fillStyle=fill; ctx.fill(); }
    if(stroke){ ctx.strokeStyle=stroke; ctx.lineWidth=lw(wd||1); ctx.stroke(); }
    return pp;
  }
  var out=disc(RB.Ro+1.5,kerb,null,0,0.44);
  if(!out) return;
  disc(RB.Ro+0.7,asp2,null,0,0.48);
  disc(RB.Ro,asp,null,0,0.50);
  disc(RB.Ro-0.30,null,whit,1.1,0.54);      /* 바깥 가장자리 흰 선 */
  /* ② 링 차로 점선(중심선) */
  var pR=disc(RB.Rr, null, whit, 1.2, 0.54);
  if(pR){
    ctx.setLineDash([Math.max(3,rbPx(0.9)),Math.max(4,rbPx(1.3))]);
    ctx.beginPath(); ctx.moveTo(pR[0].x,pR[0].y);
    for(i=1;i<pR.length;i++) ctx.lineTo(pR[i].x,pR[i].y);
    ctx.closePath(); ctx.strokeStyle=whit; ctx.lineWidth=lw(1); ctx.stroke();
    ctx.setLineDash([]);
  }
  /* ③ 교통섬 — 연석 링 + 잔디 + 관목 */
  disc(RB.Ri+0.35,kerb,null,0,0.52);
  disc(RB.Ri,grass,light?"rgba(96,140,96,0.9)":"rgba(20,40,28,0.9)",1.1,0.56);
  /* 관목 5그루 + 표지석 */
  var bush=rgba(gcol(light?(LAND[S.season]||LAND.spring).tree2:[24,44,32]),0.95);
  for(i=0;i<5;i++){
    var ba=i/5*Math.PI*2+0.5, br=RB.Ri*0.52;
    var bxp=C.x+Math.cos(ba)*br, bzp=C.z+Math.sin(ba)*br;
    var bp2=project([bxp,hgt(bxp,bzp)+0.72,bzp]);
    if(!bp2) continue;
    var rr=Math.max(1.2,bp2.k*0.85);
    ctx.beginPath(); arcOk(ctx,bp2.x,bp2.y,rr,0,Math.PI*2);
    ctx.fillStyle=bush; ctx.fill();
    ctx.beginPath(); arcOk(ctx,bp2.x-rr*0.28,bp2.y-rr*0.30,rr*0.62,0,Math.PI*2);
    ctx.fillStyle=rgba(gcol(light?mix((LAND[S.season]||LAND.spring).tree2,[235,250,210],0.25):[40,66,44]),0.9); ctx.fill();
  }
  /* 중앙 조형물 — 낮은 석재 기단 + 3.2m 표지석(멀리서도 '로터리'로 읽힌다) */
  var mc=project([C.x,hgt(C.x,C.z)+0.95,C.z]);
  if(mc){
    ctx.beginPath(); arcOk(ctx,mc.x,mc.y,Math.max(1.4,mc.k*1.05),0,Math.PI*2);
    ctx.fillStyle=light?"rgba(196,198,192,0.98)":"rgba(96,102,112,0.95)"; ctx.fill();
    var m0=project([C.x-1.05,hgt(C.x,C.z)+0.62,C.z-1.05]), m1=project([C.x+1.05,hgt(C.x,C.z)+0.62,C.z-1.05]),
        m2=project([C.x+1.05,hgt(C.x,C.z)+0.62,C.z+1.05]), m3=project([C.x-1.05,hgt(C.x,C.z)+0.62,C.z+1.05]);
    var t0=project([C.x-0.55,hgt(C.x,C.z)+3.7,C.z-0.55]), t1=project([C.x+0.55,hgt(C.x,C.z)+3.7,C.z-0.55]),
        t2=project([C.x+0.55,hgt(C.x,C.z)+3.7,C.z+0.55]), t3=project([C.x-0.55,hgt(C.x,C.z)+3.7,C.z+0.55]);
    if(m0&&m1&&m2&&m3&&t0&&t1&&t2&&t3){
      var obC=light?"rgba(222,220,212,0.99)":"rgba(120,128,140,0.97)";
      var obS=light?"rgba(186,184,176,0.99)":"rgba(88,96,108,0.97)";
      ctx.beginPath(); ctx.moveTo(m0.x,m0.y); ctx.lineTo(m1.x,m1.y); ctx.lineTo(t1.x,t1.y); ctx.lineTo(t0.x,t0.y); ctx.closePath();
      ctx.fillStyle=obS; ctx.fill();
      ctx.beginPath(); ctx.moveTo(m1.x,m1.y); ctx.lineTo(m2.x,m2.y); ctx.lineTo(t2.x,t2.y); ctx.lineTo(t1.x,t1.y); ctx.closePath();
      ctx.fillStyle=obC; ctx.fill();
      ctx.beginPath(); ctx.moveTo(t0.x,t0.y); ctx.lineTo(t1.x,t1.y); ctx.lineTo(t2.x,t2.y); ctx.lineTo(t3.x,t3.y); ctx.closePath();
      ctx.fillStyle=light?"rgba(238,236,230,0.99)":"rgba(140,148,160,0.97)"; ctx.fill();
    }
  }
  /* ④ 회전 화살표 — 링 위 반시계 방향 셰브런 */
  for(i=0;i<4;i++){
    var aa=i/4*Math.PI*2+0.35;
    var ax=C.x+Math.cos(aa)*RB.Rr, az=C.z+Math.sin(aa)*RB.Rr;
    var ap=project([ax,hgt(ax,az)+0.56,az]);
    if(!ap||ap.k*2<6) continue;
    var fw=Math.atan2(-Math.cos(aa),Math.sin(aa));   /* 반시계 접선 */
    var s2=Math.max(2,ap.k*1.2);
    ctx.save(); ctx.translate(ap.x,ap.y); ctx.rotate(fw);
    ctx.beginPath(); ctx.moveTo(-s2*0.5,-s2*0.55); ctx.lineTo(s2*0.45,0); ctx.lineTo(-s2*0.5,s2*0.55);
    ctx.strokeStyle=whit; ctx.lineWidth=Math.max(1,lw(s2*0.22)); ctx.lineCap="round"; ctx.lineJoin="round"; ctx.stroke();
    ctx.restore();
  }
  /* ⑤ 진입부 양보 삼각형 — 갈래마다 링 바깥에 세 줄 */
  var ARM=[[3,10],[57,7.4],[89,10],[119,7.4],[149,7.4]];
  for(i=0;i<ARM.length;i++){
    var ang=rad(ARM[i][0]), dr=RB.Ro+2.2;
    for(var t=0;t<3;t++){
      var px2=C.x+Math.cos(ang)*(dr+t*1.15), pz2=C.z+Math.sin(ang)*(dr+t*1.15);
      var pp2=project([px2,hgt(px2,pz2)+0.55,pz2]);
      if(!pp2||pp2.k<4) continue;
      var s3=Math.max(1.4,pp2.k*0.55);
      ctx.beginPath();
      ctx.moveTo(pp2.x-Math.sin(ang)*s3*0.55, pp2.y-Math.cos(ang)*s3*0.55);
      ctx.lineTo(pp2.x+Math.cos(ang)*s3*0.62, pp2.y-Math.sin(ang)*s3*0.62);
      ctx.lineTo(pp2.x+Math.sin(ang)*s3*0.55, pp2.y+Math.cos(ang)*s3*0.55);
      ctx.closePath();
      ctx.fillStyle=whit; ctx.fill();
    }
  }
}
function rbPx(m){
  var p=project([RB.x,hgt(RB.x,RB.z)+0.5,RB.z]);
  return p?p.k*m:3;
}

/* ══════════════════════════════════════════════════════════════════
   v301 · 안전 시설 — 보행 펜스 · 볼라드 · 가로등 · 과속방지턱 · 단지 내 횡단보도
   ══════════════════════════════════════════════════════════════════ */
function drawSafety(light){
  if(S.mode==="window") return;
  var i;
  var postC=light?[120,128,138]:[70,78,88];
  var railC=light?[238,240,242]:[150,160,172];
  /* ① 5·6구역 사이 도로 보행 펜스 — 횡단보도 양옆 12m (차도·보도 경계) */
  for(i=0;i<R56X.length;i++){
    var J=R56X[i], s0=r56S(J.x,J.z);
    if(Math.hypot(J.x-cam.x,J.z-cam.z)>300) continue;
    for(var sg=-1;sg<=1;sg+=2){
      for(var t=0;t<7;t++){
        var s1=s0+sg*(J.w*0.5+3.4+t*1.9);
        var q=r56At(s1,R56_CW0+0.35);
        var gy=hgt(q.x,q.z);
        if(hgt(q.x,q.z)===0) continue;
        var a=project([q.x,gy+0.02,q.z]), b=project([q.x,gy+1.02,q.z]);
        if(!a||!b||a.k*1<5) continue;
        var wd=Math.max(0.9,a.k*0.10);
        ctx.strokeStyle=rgba(postC,0.95); ctx.lineWidth=wd;
        ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
        if(t<6){
          var s2=s0+sg*(J.w*0.5+3.4+(t+1)*1.9);
          var q2=r56At(s2,R56_CW0+0.35);
          var c2=project([q2.x,hgt(q2.x,q2.z)+0.95,q2.z]);
          if(c2){ ctx.strokeStyle=rgba(railC,0.92); ctx.lineWidth=Math.max(1,wd*0.8);
            ctx.beginPath(); ctx.moveTo(b.x,b.y); ctx.lineTo(c2.x,c2.y); ctx.stroke(); }
          var c3=project([q2.x,hgt(q2.x,q2.z)+0.52,q2.z]);
          if(c3){ ctx.strokeStyle=rgba(railC,0.75); ctx.lineWidth=Math.max(0.8,wd*0.6);
            ctx.beginPath(); ctx.moveTo(a.x,a.y+(b.y-a.y)*0.5); ctx.lineTo(c3.x,c3.y); ctx.stroke(); }
        }
      }
    }
  }
  /* ② 가로등 — 코리더 보도에 42m 간격(보도 남측) */
  for(var s=0;s<R56LEN;s+=42){
    var q3=r56At(s,R56_SW1-0.7);
    if(Math.hypot(q3.x-cam.x,q3.z-cam.z)>420) continue;
    var g3=hgt(q3.x,q3.z);
    var b3=project([q3.x,g3+0.02,q3.z]), t3=project([q3.x,g3+5.2,q3.z]);
    if(!b3||!t3||b3.k*5<6) continue;
    ctx.strokeStyle=rgba(postC,0.95); ctx.lineWidth=Math.max(1,b3.k*0.14);
    ctx.beginPath(); ctx.moveTo(b3.x,b3.y); ctx.lineTo(t3.x,t3.y); ctx.stroke();
    var h3=project([q3.x,g3+5.2,q3.z]);
    if(h3){
      ctx.beginPath(); arcOk(ctx,h3.x,h3.y,Math.max(1,h3.k*0.30),0,Math.PI*2);
      ctx.fillStyle=rgba(light?[255,248,222]:[255,236,180],LGT.dir<0.45?0.95:0.55); ctx.fill();
    }
    var armP=project([q3.x+0.9,g3+5.2,q3.z]);
    if(armP&&b3.k*5>10){
      ctx.strokeStyle=rgba(postC,0.9); ctx.lineWidth=Math.max(0.8,b3.k*0.09);
      ctx.beginPath(); ctx.moveTo(t3.x,t3.y); ctx.lineTo(armP.x,armP.y); ctx.stroke();
    }
  }
  /* ③ 정문 진입로 과속방지턱 2곳 + 볼라드 3개 */
  var gx=GATE.x, gz=GATE.z;
  if(Math.hypot(gx-cam.x,gz-cam.z)<260){
    for(var sb=0;sb<2;sb++){
      var sz=gz-6.0-sb*8.0;
      var band=[];
      for(var bw2=0;bw2<=6;bw2++){
        var bxp2=gx-5.0+bw2*(10.0/6), bzp2=sz;
        var pr2=project([bxp2,hgt(bxp2,bzp2)+0.74,bzp2]);
        if(!pr2){ band.length=0; break; }
        band.push(pr2);
      }
      if(band.length===7){
        ctx.beginPath(); ctx.moveTo(band[0].x,band[0].y);
        for(var bq=1;bq<band.length;bq++) ctx.lineTo(band[bq].x,band[bq].y);
        ctx.strokeStyle=light?"rgba(236,200,60,0.95)":"rgba(206,176,60,0.9)";
        ctx.lineWidth=lw(3.2); ctx.stroke();
      }
    }
  }
}

/* ══════════════════════════════════════════════════════════════════
   v300 · 지하철 출입구 · 버스정류장 · 교차로 화살표 · 단지 정문 진입부
   ────────────────────────────────────────────────────────────────
   사용자(2026-12-11 12:39) "화질·주변건물·도로·터치감만 한 단계 더 고도화".
   · 지하철: OSM(2026-12-11 조회) 4호선 서동역과 출입구 1~4번의 실제 좌표.
     노선색은 부산 4호선 공식 색 #217DCB.
   · 버스정류장: 구역 안내문에 적힌 실제 정류장 이름(서1동 새마을금고·반송로)을
     각 도로 차도 밖 보도에 앉힌 자리.
   · 교차로 화살표: 횡단보도가 있는 교차로의 접근 차로에 진행 방향 화살표.
     (정지선·횡단보도만 있어 '어느 쪽으로 가는 길인지'가 안 읽히던 것을 보완)
   · 정문 진입부: 차량 진입로 포장·보행 연결로·볼라드·안내판·정문 앞 횡단 띠.
   ══════════════════════════════════════════════════════════════════ */
var TRANSIT_EXITS=[
  {x:928.4,z:376.3,no:1,st:"서동역"},
  {x:942.4,z:388.3,no:2,st:"서동역"},
  {x:964.9,z:329.9,no:3,st:"서동역"},
  {x:979.4,z:340.9,no:4,st:"서동역"}
];
var TRANSIT_ST={st:"서동역", line:"부산 4호선", col:[33,125,203], x:951.5, z:364.2};
var BUSSTOPS=[
  {x:453.8,z:116.2,n:"서1동 새마을금고"},
  {x:754.3,z:280.9,n:"반송로"}
];
/* 세계 좌표 구조 — 가까이 왔을 때만(표식만으로는 '무엇인지'가 안 서서) */
function drawTransitMarks(light){
  if(S.mode==="window") return;
  var i, col=TRANSIT_ST.col;
  /* v300 — 역 앞 광장: 출입구 표식이 '빈 땅에 뜬 점'으로 보이지 않게 바닥을 깐다.
     서동역 출입구 1~4번을 모두 덮는 52×34m 포장(역 광장). */
  var sd0=Math.hypot(TRANSIT_ST.x-cam.x,TRANSIT_ST.z-cam.z);
  if(sd0<900){
    var px0=TRANSIT_ST.x-26, px1=TRANSIT_ST.x+26, pz0=TRANSIT_ST.z-17, pz1=TRANSIT_ST.z+17;
    var q0=project([px0,hgt(px0,pz0)+0.5,pz0]), q1=project([px1,hgt(px1,pz0)+0.5,pz0]),
        q2=project([px1,hgt(px1,pz1)+0.5,pz1]), q3=project([px0,hgt(px0,pz1)+0.5,pz1]);
    if(q0&&q1&&q2&&q3){
      ctx.beginPath();
      ctx.moveTo(q0.x,q0.y); ctx.lineTo(q1.x,q1.y); ctx.lineTo(q2.x,q2.y); ctx.lineTo(q3.x,q3.y); ctx.closePath();
      ctx.fillStyle=light?"rgba(226,228,226,0.82)":"rgba(58,64,74,0.82)"; ctx.fill();
      ctx.strokeStyle=light?"rgba(168,176,180,0.7)":"rgba(110,120,134,0.5)"; ctx.lineWidth=lw(0.9); ctx.stroke();
    }
  }
  for(i=0;i<TRANSIT_EXITS.length;i++){
    var e=TRANSIT_EXITS[i], d=Math.hypot(e.x-cam.x,e.z-cam.z);
    if(d>340) continue;
    var gy=hgt(e.x,e.z);
    var pc=project([e.x,gy+0.5,e.z]);
    if(!pc||pc.k*4<2.6) continue;
    /* 계단 입구 — 낮은 벽 + 어두운 개구부 + 노선색 띠 지붕 */
    mass3(e.x,e.z,3.6,2.6,0,gy,0.62, light?[208,212,216]:[50,54,62], light?[178,182,188]:[38,42,50], {pen:true});
    var o0=project([e.x-1.25,gy+0.64,e.z-0.9]), o1=project([e.x+1.25,gy+0.64,e.z-0.9]),
        o2=project([e.x+1.25,gy+0.64,e.z+0.9]), o3=project([e.x-1.25,gy+0.64,e.z+0.9]);
    if(o0&&o1&&o2&&o3){
      ctx.beginPath();
      ctx.moveTo(o0.x,o0.y); ctx.lineTo(o1.x,o1.y); ctx.lineTo(o2.x,o2.y); ctx.lineTo(o3.x,o3.y); ctx.closePath();
      ctx.fillStyle=light?"rgba(56,66,80,0.86)":"rgba(8,10,14,0.9)"; ctx.fill();
      /* 계단 디딤 — 개구부 안쪽에 두 줄 */
      ctx.strokeStyle=light?"rgba(190,198,208,0.5)":"rgba(150,165,185,0.35)";
      ctx.lineWidth=lw(0.7);
      for(var st2=1;st2<=2;st2++){
        var t2=st2/3;
        ctx.beginPath();
        ctx.moveTo(o0.x+(o3.x-o0.x)*t2,o0.y+(o3.y-o0.y)*t2);
        ctx.lineTo(o1.x+(o2.x-o1.x)*t2,o1.y+(o2.y-o1.y)*t2);
        ctx.stroke();
      }
    }
    mass3(e.x,e.z,3.9,2.9,0,gy+0.62,0.20, col, col, {edge:false});
    /* 노선색 표지 기둥 — 출입구 번호가 읽히는 높이 */
    line3([e.x+1.55,gy,e.z-1.15],[e.x+1.55,gy+2.5,e.z-1.15], rgba(light?[120,128,140]:[86,94,108],0.95), lw(1.1));
    mass3(e.x+1.55,e.z-1.15,0.9,0.14,0,gy+2.05,0.62, col, col, {edge:false});
  }
  /* 버스정류장 — 기둥 + 표지판 + (가까우면) 쉘터 */
  for(i=0;i<BUSSTOPS.length;i++){
    var b=BUSSTOPS[i], bd=Math.hypot(b.x-cam.x,b.z-cam.z);
    if(bd>420) continue;
    var by=hgt(b.x,b.z);
    var bp=project([b.x,by+1.3,b.z]);
    if(!bp||bp.k*3<2.2) continue;
    line3([b.x,by,b.z],[b.x,by+2.9,b.z], rgba(light?[116,124,134]:[130,140,152],0.95), lw(1.2));
    /* 표지판 — 버스 그림 대신 노란 띠 두 줄(정류장 표지의 인상) */
    var s0=project([b.x-0.62,by+2.35,b.z]), s1=project([b.x+0.62,by+2.35,b.z]),
        s2=project([b.x+0.62,by+2.92,b.z]), s3=project([b.x-0.62,by+2.92,b.z]);
    if(s0&&s1&&s2&&s3){
      ctx.beginPath();
      ctx.moveTo(s0.x,s0.y); ctx.lineTo(s1.x,s1.y); ctx.lineTo(s2.x,s2.y); ctx.lineTo(s3.x,s3.y); ctx.closePath();
      ctx.fillStyle=light?"rgba(250,226,120,0.96)":"rgba(214,188,86,0.9)";
      ctx.fill();
      ctx.strokeStyle=light?"rgba(120,104,40,0.5)":"rgba(0,0,0,0.4)"; ctx.lineWidth=lw(0.6); ctx.stroke();
    }
    if(bd<150){
      var sb=project([b.x,by,b.z]);
      if(sb && sb.k*4>6){
        mass3(b.x+2.4,b.z,4.4,1.5,0,by,2.35, light?[196,204,214]:[52,58,68], light?[150,158,170]:[40,46,56], {pen:true});
        line3([b.x+0.9,by,b.z+0.55],[b.x+0.9,by+2.34,b.z+0.55], rgba(light?[120,128,140]:[96,104,118],0.9), lw(1.4));
        line3([b.x+3.9,by,b.z+0.55],[b.x+3.9,by+2.34,b.z+0.55], rgba(light?[120,128,140]:[96,104,118],0.9), lw(1.4));
        mass3(b.x+2.4,b.z-0.35,2.6,0.42,0,by+0.44,0.08, light?[178,140,96]:[70,54,40], light?[150,118,82]:[56,44,34], {});
      }
    }
  }
}
/* 화면 표식 — 멀리서도 '역·출입구·정류장'이 읽히게. 세계 구조 위에 얹는다. */
function drawTransitLabels(){
  if(S.mode==="window") return;
  var light=S.theme==="light", i;
  var col=TRANSIT_ST.col;
  for(i=0;i<TRANSIT_EXITS.length;i++){
    var e=TRANSIT_EXITS[i], d=Math.hypot(e.x-cam.x,e.z-cam.z);
    /* v300 — 출입구 번호는 구조(계단 입구)가 보이는 거리에서만. 멀리서는 역 이름표 하나로.
       화면 가장자리(하단 독·줌 버튼)에 걸리는 표식은 그리지 않는다. */
    if(d>340) continue;
    var p=project([e.x,hgt(e.x,e.z)+1.1,e.z]);
    if(!p) continue;
    if(p.x<24||p.x>VW-24||p.y<24||p.y>VH-Math.max(24,S.dockH||0)-24) continue;
    if(boxHits(UIBOX,p.x,p.y,12,12,4)) continue;
    var r=clamp(p.k*1.9,5.0,7.6);
    var fade=clamp((980-d)/220,0,1);
    ctx.save(); ctx.globalAlpha=fade;
    ctx.beginPath(); arcOk(ctx,p.x,p.y,r,0,Math.PI*2);
    ctx.fillStyle=rgba(col,0.95); ctx.fill();
    ctx.strokeStyle="rgba(255,255,255,0.85)"; ctx.lineWidth=lw(0.9); ctx.stroke();
    ctx.font="800 "+Math.max(6.4,r*1.16).toFixed(1)+"px -apple-system,system-ui,sans-serif";
    ctx.textAlign="center"; ctx.textBaseline="middle";
    ctx.fillStyle="#fff";
    ctx.fillText(String(e.no),p.x,snapPx(p.y+0.2));
    ctx.restore();
  }
  /* 역 이름 — 화면에 여유가 있을 때만(줌이 가까울 때) */
  var D=Math.hypot(TRANSIT_ST.x-cam.x,TRANSIT_ST.z-cam.z);
  if(D<900){
    var sp=project([TRANSIT_ST.x,hgt(TRANSIT_ST.x,TRANSIT_ST.z)+3.6,TRANSIT_ST.z]);
    if(sp && sp.x>44 && sp.x<VW-44 && sp.y>20 && sp.y<VH-Math.max(30,S.dockH||0)-16
       && !boxHits(UIBOX,sp.x,sp.y,70,16,4)){
      ctx.save();
      ctx.font="800 9.4px -apple-system,system-ui,sans-serif";
      var tw=ctx.measureText(TRANSIT_ST.st).width;
      var bh=15, bul=11;                       /* 노선 불릿 지름 */
      var bw=tw+bul+16, bx=snapPx(sp.x), by=snapPx(sp.y);
      roundRect(ctx,bx-bw/2,by-bh/2,bw,bh,7.5);
      ctx.fillStyle=light?"rgba(255,255,255,0.95)":"rgba(18,22,30,0.92)"; ctx.fill();
      ctx.strokeStyle=light?"rgba(60,60,67,0.16)":"rgba(255,255,255,0.18)"; ctx.lineWidth=lw(0.9); ctx.stroke();
      /* 노선 불릿 — 부산4호선 공식 색(#217DCB)에 번호 4 */
      var cxbx=bx-bw/2+3+bul/2, cyby=by;
      ctx.beginPath(); arcOk(ctx,cxbx,cyby,bul/2,0,Math.PI*2);
      ctx.fillStyle=rgba(col,0.98); ctx.fill();
      ctx.font="800 7.2px -apple-system,system-ui,sans-serif";
      ctx.fillStyle="#fff"; ctx.textAlign="center"; ctx.textBaseline="middle";
      ctx.fillText("4",cxbx,cyby+0.3);
      ctx.font="800 9.4px -apple-system,system-ui,sans-serif";
      ctx.fillStyle=light?"#2A2F38":"#E9EDF4"; ctx.textAlign="left";
      ctx.fillText(TRANSIT_ST.st,bx-bw/2+3+bul+5,by+0.3);
      ctx.restore();
    }
  }
  /* 정류장 이름 */
  for(i=0;i<BUSSTOPS.length;i++){
    var b=BUSSTOPS[i], bd=Math.hypot(b.x-cam.x,b.z-cam.z);
    if(bd>430) continue;
    var bp=project([b.x,hgt(b.x,b.z)+3.4,b.z]);
    if(!bp||bp.x<-30||bp.x>VW+30||bp.y<-14||bp.y>VH+14) continue;
    var a2=clamp((430-bd)/160,0,1);
    ctx.save(); ctx.globalAlpha=a2;
    ctx.font="700 8.6px -apple-system,system-ui,sans-serif";
    var w2=ctx.measureText(b.n).width+12, h2=13;
    var x2=snapPx(bp.x), y2=snapPx(bp.y);
    roundRect(ctx,x2-w2/2,y2-h2/2,w2,h2,6.5);
    ctx.fillStyle=light?"rgba(255,255,255,0.92)":"rgba(20,24,32,0.88)"; ctx.fill();
    ctx.strokeStyle=light?"rgba(60,60,67,0.18)":"rgba(255,255,255,0.2)"; ctx.lineWidth=lw(0.8); ctx.stroke();
    ctx.fillStyle=light?"#3C4149":"#E7EBF2"; ctx.textAlign="center"; ctx.textBaseline="middle";
    ctx.fillText(b.n,x2,y2+0.3);
    ctx.restore();
  }
}
/* 교차로 접근 차로의 진행 화살표 — 횡단보도·정지선과 함께 읽히게 */
function drawRoadArrows(R,W){
  var CW=crosswalkData(), shown=0;
  for(var i=0;i<CW.length && shown<7;i++){
    var C=CW[i];
    if(Math.hypot(C.x-cam.x,C.z-cam.z)>430) continue;
    var A=R[C.a]; if(!A||A.c<2) continue;
    var F=roadDirAt(A.p,C.x,C.z);
    if(F.near>8) continue;
    var lanes=clamp(Math.round(A.w/3.25),2,4);
    for(var sd=-1;sd<=1;sd+=2){
      var ux=F.ux*sd, uz=F.uz*sd;
      var nx=-uz, nz=ux;
      var base=[C.x+ux*13.5, C.z+uz*13.5];
      var ln=Math.min(lanes,3);
      for(var li=0;li<ln;li++){
        var off=((li+0.5)/ln-0.5)*A.w*0.86;
        laneArrow(base[0]+nx*off, base[1]+nz*off, ux, uz, nx, nz, W);
      }
      shown++;
      if(shown>=7) break;
    }
  }
}
function laneArrow(px,pz,ux,uz,nx,nz,col){
  /* 진행 방향 3.4m 줄기 + 1.9m 촉 — 실제 차로 화살표 비율 */
  var pts=[[-3.0,-0.26],[0.2,-0.26],[0.2,-0.86],[2.2,0],[0.2,0.86],[0.2,0.26],[-3.0,0.26]];
  var P=[], i, x, z;
  for(i=0;i<pts.length;i++){
    x=px+ux*pts[i][0]+nx*pts[i][1];
    z=pz+uz*pts[i][0]+nz*pts[i][1];
    var pr=project([x,hgt(x,z)+0.44,z]);
    if(!pr) return;
    P.push(pr);
  }
  ctx.beginPath();
  ctx.moveTo(P[0].x,P[0].y);
  for(i=1;i<P.length;i++) ctx.lineTo(P[i].x,P[i].y);
  ctx.closePath();
  ctx.fillStyle=col; ctx.fill();
}
/* 정문 진입부 — 차량 진입로 포장 · 보행 연결 · 볼라드 · 안내판 · 정문 앞 띠 */
function drawEntryDetail(light){
  if(S.mode==="window") return;
  var gx=GATE.x, gz=GATE.z;
  if(Math.hypot(gx-cam.x,gz-cam.z)>520) return;
  var pave=rgba(gcol(light?[228,222,208]:[74,80,90]),0.95);
  var edge=rgba(gcol(light?[186,180,166]:[44,50,60]),0.9);
  /* 진입로 폭 11m, 정문에서 도로까지 24m */
  var z0=gz+1.0, z1=gz-24.0;
  var q=[project([gx-5.5,hgt(gx,z0)+0.68,z0]),project([gx+5.5,hgt(gx,z0)+0.68,z0]),
         project([gx+5.5,hgt(gx,z1)+0.68,z1]),project([gx-5.5,hgt(gx,z1)+0.68,z1])];
  if(q[0]&&q[1]&&q[2]&&q[3]){
    ctx.beginPath();
    ctx.moveTo(q[0].x,q[0].y); ctx.lineTo(q[1].x,q[1].y);
    ctx.lineTo(q[2].x,q[2].y); ctx.lineTo(q[3].x,q[3].y); ctx.closePath();
    ctx.fillStyle=pave; ctx.fill();
    ctx.strokeStyle=edge; ctx.lineWidth=lw(1.0); ctx.stroke();
    /* 진입로 가운데 차선 점선 */
    ctx.setLineDash([3,5]);
    ctx.strokeStyle=light?"rgba(120,120,112,0.5)":"rgba(180,190,205,0.3)";
    ctx.beginPath();
    for(var t=0.06;t<0.94;t+=0.12){
      var ax=gx, az=z0+(z1-z0)*t, az2=z0+(z1-z0)*(t+0.06);
      var pa=project([ax,hgt(ax,az)+0.7,az]), pb=project([ax,hgt(ax,az2)+0.7,az2]);
      if(pa&&pb){ ctx.moveTo(pa.x,pa.y); ctx.lineTo(pb.x,pb.y); }
    }
    ctx.stroke(); ctx.setLineDash([]);
  }
  /* 정문 앞 보행 띠 — 진입로를 건너는 사람이 읽히게 */
  var bw=WALK_CROSS(gx, gz-6.5, light);
  /* 볼라드 2개 (보행로 입구) */
  for(var b=-1;b<=1;b+=2){
    var bx=gx+b*6.6, bz=gz+0.4, by=hgt(bx,bz);
    mass3(bx,bz,0.42,0.42,0,by,0.86, light?[212,214,210]:[70,76,86], light?[164,168,166]:[54,60,70], {pen:true,shadow:true});
  }
  /* 안내판 — 진입로 서쪽 모서리 */
  var sx=gx-7.4, sz=gz-2.2, sy=hgt(sx,sz);
  mass3(sx,sz,1.9,0.16,0,sy+1.05,0.95, light?"rgba(38,64,98,0.96)":"rgba(38,52,72,0.96)", light?"rgba(52,78,112,0.96)":"rgba(30,42,58,0.96)", {pen:true});
  line3([sx-0.7,sy,sz+0.1],[sx-0.7,sy+1.06,sz+0.1], rgba(light?[120,128,140]:[90,98,112],0.9), lw(1.4));
  line3([sx+0.7,sy,sz+0.1],[sx+0.7,sy+1.06,sz+0.1], rgba(light?[120,128,140]:[90,98,112],0.9), lw(1.4));
}
/* 진입로를 가로지르는 보행 띠 — 흰 줄 두 개(운전자가 '여기는 사람이 지나는 곳'으로 읽는다) */
function WALK_CROSS(cx,cz,light){
  var col=light?"rgba(250,250,246,0.82)":"rgba(206,214,226,0.42)";
  ctx.fillStyle=col;
  var cz1=cz-1.0, cz2=cz+1.0;
  for(var k=-2;k<=2;k++){
    var x0=cx+k*2.1-0.42, x1=cx+k*2.1+0.42;
    var a=project([x0,hgt(x0,cz1)+0.72,cz1]), b=project([x1,hgt(x1,cz1)+0.72,cz1]),
        c=project([x1,hgt(x1,cz2)+0.72,cz2]), d=project([x0,hgt(x0,cz2)+0.72,cz2]);
    if(!a||!b||!c||!d) continue;
    ctx.beginPath();
    ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.lineTo(c.x,c.y); ctx.lineTo(d.x,d.y);
    ctx.closePath(); ctx.fill();
  }
  return true;
}

function drawLandscaping(){
  var LD=LAND[S.season]||LAND.spring, light=S.theme==="light";
  var grass=light?LD.grass:mix(LD.grass,[14,24,18],0.62);
  var grass2=light?LD.grass2:mix(LD.grass2,[12,22,16],0.62);
  ctx.save();
  ctx.beginPath(); polyPathDyn(DISTRICT,0.55); ctx.clip();
  for(var k=0;k<PADS.length;k++){
    var pad=PADS[k], i, cx=0, cz=0;
    for(i=0;i<pad.length;i++){ cx+=pad[i][0]; cz+=pad[i][1]; }
    cx/=pad.length; cz/=pad.length;
    /* 블록 잔디 — 대지 안쪽 80%를 잔디로(건물이 그 위에 서서 일부만 보인다) */
    var lawn=[];
    for(i=0;i<pad.length;i++) lawn.push([cx+(pad[i][0]-cx)*0.90, cz+(pad[i][1]-cz)*0.90]);
    ctx.beginPath();
    if(polyPathDyn(lawn,0.62)){
      ctx.fillStyle=rgba(gcol(k===1?grass:grass2),light?0.96:0.86); ctx.fill();
    }
    /* v272 — 잔디 결: 잔디 위 옅은 줄무늬로 넓이감을 준다 */
    ctx.save();
    ctx.beginPath(); polyPathDyn(lawn,0.625);
    ctx.clip();
    var lc=project([cx,hgt(cx,cz)+0.63,cz]);
    if(lc){
      ctx.fillStyle=rgba(gcol(mix(k===1?grass:grass2,[255,255,255],light?0.10:0.05)),0.5);
      for(var lb=0;lb<5;lb++){
        var ly=lc.y+(lb-2.4)*Math.max(2,lc.k*7);
        ctx.fillRect(lc.x-lc.k*60, ly, lc.k*120, Math.max(1.2,lc.k*4.2));
      }
    }
    ctx.restore();
  }
  /* v281 — 중앙 커뮤니티(잔디·광장·연못) → 보행로 → 놀이터 순서 */
  drawCentralLawn(light,grass);
  drawWalkways(light);
  drawHedges(light);            /* v295 — 길을 따라 이어지는 생울타리 띠 */
  drawPlaza(light);
  drawPond(light);
  drawPlayground(light);
  stage("garden",function(){ drawGardenDetail(light,grass); });
  stage("facil3d",function(){ drawFacilities3D(light,grass); });
  ctx.restore();
}
/* ══════════════════════════════════════════════════════════════════
   v291 · 조경 디테일 — 화단·생울타리·벤치·정원등·파고라
   · 모두 지면에 붙은 작은 도형이라 frame 비용이 거의 없다(투영 몇 번 + 채우기)
   · 좌표는 실제 대지 안에 고정되어 있고, 계절 색(봄꽃·가을 단풍·겨울 마른 가지)을 따른다
   ══════════════════════════════════════════════════════════════════ */
function drawGardenDetail(light,grass){
  var LD=LAND[S.season]||LAND.spring;
  var flat=Math.max(0.24,Math.sin(rad(S.polar)));
  function ground(x,z){ return project([x,hgt(x,z)+0.66,z]); }
  function disc(x,z,rx,rz,col,alpha,dy){
    var p=ground(x,z); if(!p) return;
    var a=rx*p.k, b=rz*p.k*flat;
    if(!ellOk(p.x,p.y,a,b)||a<0.6) return;
    ctx.beginPath(); ell(ctx,p.x,p.y,a,b,0,0,Math.PI*2);
    ctx.fillStyle=rgba(col,alpha===undefined?0.95:alpha); ctx.fill();
  }
  /* ① 화단 — 봄엔 벚꽃·개나리, 가을엔 국화·단풍, 겨울엔 상록 관목 */
  var petal = LD.blossom?[[236,150,178],[247,206,120],[214,132,168]]
            : (S.season==="autumn"?[[212,116,66],[230,170,74],[176,96,60]]
            : (S.season==="winter"?[[112,132,108],[132,150,120],[96,116,96]]
            :[[226,120,132],[246,196,96],[196,132,196]]));
  var BEDS=[[352,232,4.4,2.2],[430,300,3.6,1.9],[318,248,3.2,1.7],[470,470,4.4,2.2],[300,395,3.6,1.9],[452,352,3.4,1.8]];
  for(var bi=0;bi<BEDS.length;bi++){
    var bd=BEDS[bi];
    disc(bd[0],bd[1],bd[2],bd[3],mix(grass,[70,110,66],0.22),0.86,0);
    for(var pi=0;pi<petal.length;pi++){
      var px=bd[0]+(pi-1)*bd[2]*0.55, pz=bd[1]+(pi%2?bd[3]*0.35:-bd[3]*0.35);
      disc(px,pz,bd[2]*0.34,bd[3]*0.30,petal[pi],0.92,0);
    }
  }
  /* ② 생울타리 — 중앙 광장·잔디를 감싸는 낮은 초록 띠 */
  var pv=ground(PLAZA.x,PLAZA.z);
  if(pv){
    var hw=pv.k*(PLAZA.r+2.6), hh=pv.k*(PLAZA.r+2.6)*flat;
    ctx.beginPath(); ell(ctx,pv.x,pv.y-0.6,Math.max(1,hw),Math.max(0.6,hh),0,0,Math.PI*2);
    ctx.strokeStyle=rgba(mix(LD.tree,[255,255,255],0.10),0.75);
    ctx.lineWidth=Math.max(1.2,pv.k*1.5); ctx.stroke();
    ctx.beginPath(); ell(ctx,pv.x,pv.y-0.6,Math.max(1,hw*0.93),Math.max(0.6,hh*0.93),0,0,Math.PI*2);
    ctx.strokeStyle=rgba(mix(LD.tree2,[30,40,30],0.12),0.65);
    ctx.lineWidth=Math.max(0.8,pv.k*0.8); ctx.stroke();
  }
  /* ③ 벤치·정원등 — 보행로 결을 따라 여섯 자리씩 */
  var FURN=[[368,300,26],[414,300,-26],[352,262,0],[430,264,0],[388,322,0],[402,238,0]];
  for(var fi=0;fi<FURN.length;fi++){
    var f=FURN[fi], p3=ground(f[0],f[1]);
    if(!p3||p3.k<0.45) continue;
    var w=Math.max(2,p3.k*1.9), hgt2=Math.max(1.2,p3.k*0.62);
    ctx.save(); ctx.translate(p3.x,p3.y); ctx.rotate(rad(f[2]));
    ctx.fillStyle=light?"rgba(150,116,80,0.92)":"rgba(64,50,38,0.95)";
    ctx.fillRect(-w,-hgt2,w*2,hgt2);
    ctx.fillStyle=light?"rgba(255,255,255,0.18)":"rgba(255,255,255,0.06)";
    ctx.fillRect(-w,-hgt2,w*2,Math.max(0.6,hgt2*0.35));
    ctx.restore();
  }
  var LAMPS=[[344,214],[438,214],[366,342],[420,342],[308,268],[472,268],[392,196],[404,352]];
  for(var li=0;li<LAMPS.length;li++){
    var lp=ground(LAMPS[li][0],LAMPS[li][1]);
    if(!lp||lp.k<0.4) continue;
    var pole=Math.max(3,lp.k*3.0), lw=Math.max(0.7,lp.k*0.16);
    ctx.beginPath(); ctx.moveTo(lp.x,lp.y); ctx.lineTo(lp.x,lp.y-pole);
    ctx.strokeStyle=light?"rgba(96,104,112,0.75)":"rgba(150,160,175,0.55)";
    ctx.lineWidth=lw; ctx.stroke();
    ctx.beginPath(); arcOk(ctx,lp.x,lp.y-pole,Math.max(0.9,lp.k*0.42),0,Math.PI*2);
    ctx.fillStyle=light?"rgba(255,246,214,0.95)":"rgba(255,238,186,0.85)"; ctx.fill();
  }
  /* ④ 파고라(정자) — 기둥 네 개 + 루버 살 지붕 + 그 아래 벤치 (v293 입체) */
  drawPergola3D(light);
}


/* ══════════════════════════════════════════════════════════════════
   v293 · 부대복리시설 · 문주 — 지붕 파라펫·창호 띠·출입 캐노피를 입체로
   ══════════════════════════════════════════════════════════════════ */
function drawFacilities3D(light,grass){
  var LM=LGT;
  /* ① 부대복리시설(경로당·커뮤니티) — 5-1BL 북측 공터 */
  var C1=COMM, gy=gY(C1.x,C1.z);
  var wallC =light?[232,227,216]:[60,64,72];
  var wallS =light?[204,199,188]:[44,48,56];
  var roofC =light?[184,190,198]:[40,44,52];
  var glassC=light?[112,146,178]:[36,66,96];
  var c=Math.cos(rad(C1.rot)), s=Math.sin(rad(C1.rot));
  function CP(lx,lz){ return [C1.x+lx*c-lz*s, C1.z+lx*s+lz*c]; }
  function CW(lx,lz,y){ var q=CP(lx,lz); return [q[0],gy+y,q[1]]; }
  var W2=C1.w/2, D2=C1.d/2, HF=3.4;
  mass3(C1.x,C1.z,C1.w,C1.d,C1.rot,gy,HF*2,roofC,wallC,{pen:true});
  /* 창호 띠 — 1·2층 각각 한 줄(건물보다 살짝 큰 상자로 둘레를 두른다) */
  mass3(C1.x,C1.z,C1.w+0.10,C1.d+0.10,C1.rot,gy+1.55,1.25,glassC,glassC,{noTop:true,edge:false});
  mass3(C1.x,C1.z,C1.w+0.10,C1.d+0.10,C1.rot,gy+HF+1.55,1.25,glassC,glassC,{noTop:true,edge:false});
  /* 파라펫 — 지붕 둘레 0.35m 띠(보이는 두 면) */
  quad3(CW(-W2,-D2,HF*2-0.05),CW(W2,-D2,HF*2-0.05),CW(W2,-D2,HF*2+0.45),CW(-W2,-D2,HF*2+0.45),wallS,1);
  quad3(CW(W2,-D2,HF*2-0.05),CW(W2,D2,HF*2-0.05),CW(W2,D2,HF*2+0.45),CW(W2,-D2,HF*2+0.45),mix(wallS,[255,255,255],0.10),1);
  quad3(CW(W2,D2,HF*2-0.05),CW(-W2,D2,HF*2-0.05),CW(-W2,D2,HF*2+0.45),CW(W2,D2,HF*2+0.45),wallS,1);
  /* 출입 캐노피 — 남쪽 면 3.1m 높이 */
  var canopy=CP(0,D2+1.15);
  mass3(canopy[0],canopy[1],5.4,2.3,C1.rot,gy+3.05,0.20,light?[238,238,232]:[70,74,82],light?[212,212,206]:[56,60,68],{pen:true});
  mass3(canopy[0],canopy[1],5.4,0.16,C1.rot,gy+3.02,0.12,light?[120,146,176]:[44,60,82],light?[120,146,176]:[44,60,82],{noTop:true,edge:false});
  var pl1=CP(-2.2,D2+2.0), pl2=CP(2.2,D2+2.0);
  line3([pl1[0],gy,pl1[1]],[pl1[0],gy+3.05,pl1[1]],rgba(light?[120,128,138]:[90,98,110],0.95),1.8);
  line3([pl2[0],gy,pl2[1]],[pl2[0],gy+3.05,pl2[1]],rgba(light?[120,128,138]:[90,98,110],0.95),1.8);
  /* 표찰 */
  var tp=project(CW(0,D2+1.35,3.62));
  if(tp && tp.k>0.28){
    ctx.font="800 "+clamp(tp.k*1.5,7,11).toFixed(1)+"px -apple-system,system-ui,sans-serif";
    ctx.textAlign="center"; ctx.textBaseline="middle";
    ctx.fillStyle=light?"rgba(52,74,104,0.92)":"rgba(212,224,240,0.9)";
    ctx.fillText("부대복리시설",tp.x,tp.y);
  }
  /* ② 문주(정문) — 두 기둥 + 구역명 판 + 캐노피 */
  var gg=gY(GATE.x,GATE.z);
  var stone=light?[214,208,196]:[70,74,82], stone2=light?[236,232,222]:[84,88,96];
  for(var g2=-1;g2<=1;g2+=2){
    var px=GATE.x+g2*4.4;
    mass3(px,GATE.z,1.15,1.15,0,gg,2.85,stone2,stone,{pen:true,shadow:true});
    mass3(px,GATE.z,1.45,1.45,0,gg+2.85,0.28,stone2,stone,{pen:true});
  }
  mass3(GATE.x,GATE.z,7.6,0.60,0,gg+2.95,0.95,light?[54,74,104]:[46,58,78],light?[70,92,124]:[58,72,96],{pen:true});
  var sp=project([GATE.x,gg+3.42,GATE.z]);
  if(sp && sp.k>0.26){
    ctx.font="800 "+clamp(sp.k*1.7,7.5,12).toFixed(1)+"px -apple-system,system-ui,sans-serif";
    ctx.textAlign="center"; ctx.textBaseline="middle";
    ctx.fillStyle="rgba(255,255,255,0.95)";
    ctx.fillText("서금사5구역",sp.x,sp.y);
  }
  /* ③ 광장·보행로 벤치·정원등 (입체) */
  var BEN=[[372,246,8],[410,286,-14],[352,286,0]];
  for(var bi=0;bi<BEN.length;bi++){
    var bq=BEN[bi], bg=gY(bq[0],bq[1]);
    mass3(bq[0],bq[1],1.8,0.48,bq[2],bg,0.40,light?[190,152,106]:[74,58,42],light?[152,120,86]:[54,42,32],{shadow:true,pen:true});
    mass3(bq[0],bq[1],1.8,0.10,bq[2],bg+0.40,0.38,light?[174,138,94]:[66,52,38],light?[142,114,82]:[50,40,30],{});
  }
  var LAM=[[384,252],[398,280],[366,278],[418,268]];
  for(var li=0;li<LAM.length;li++){
    var lp2=LAM[li], lg2=gY(lp2[0],lp2[1]);
    line3([lp2[0],lg2,lp2[1]],[lp2[0],lg2+2.3,lp2[1]],rgba(light?[116,124,134]:[138,146,158],0.9),1.5);
    var hd=project([lp2[0],lg2+2.4,lp2[1]]);
    if(hd){
      ctx.beginPath(); arcOk(ctx,hd.x,hd.y,Math.max(1.1,hd.k*0.36),0,Math.PI*2);
      ctx.fillStyle=rgba([255,244,206],LM.dir<0.45?0.95:0.55); ctx.fill();
      if(LM.dir<0.45){
        var gl=ctx.createRadialGradient(hd.x,hd.y,0,hd.x,hd.y,Math.max(3,hd.k*2.6));
        gl.addColorStop(0,"rgba(255,238,186,0.35)"); gl.addColorStop(1,"rgba(255,236,180,0)");
        ctx.beginPath(); arcOk(ctx,hd.x,hd.y,Math.max(3,hd.k*2.6),0,Math.PI*2); ctx.fillStyle=gl; ctx.fill();
      }
    }
  }
}

/* v293 — 파고라: 기둥·보·루버 살을 3D 로 세우고, 지붕 그늘을 바닥에 깐다 */
function drawPergola3D(light){
  var cx=423, cz=287, w=6.8, d=5.8, hgt3=3.05;
  var cS=Math.cos(rad(18)), sS=Math.sin(rad(18));
  function P(lx,lz){ return [cx+lx*cS-lz*sS, cz+lx*sS+lz*cS]; }
  function W(lx,lz,y){ var q=P(lx,lz); return [q[0],gY(q[0],q[1])+y,q[1]]; }
  var wood=light?[152,116,78]:[70,54,40];
  var wood2=light?[182,142,98]:[88,68,50];
  /* 지붕 그늘 */
  var gp=project([cx,gY(cx,cz)+0.02,cz]);
  if(gp){
    ctx.beginPath(); ell(ctx,gp.x+gp.k*0.6,gp.y+gp.k*0.5,Math.max(1.4,gp.k*w*0.58),Math.max(1,gp.k*d*0.34),0,0,Math.PI*2);
    ctx.fillStyle=light?"rgba(38,52,80,0.16)":"rgba(0,0,0,0.34)"; ctx.fill();
  }
  /* 기둥 4개 */
  var ps=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]];
  for(var i=0;i<4;i++) line3(W(ps[i][0],ps[i][1],0),W(ps[i][0],ps[i][1],hgt3),rgba(wood),2.2);
  /* 보 4개 */
  for(var b=0;b<4;b++){
    var a1=ps[b], a2=ps[(b+1)%4];
    line3(W(a1[0],a1[1],hgt3),W(a2[0],a2[1],hgt3),rgba(wood2),2.0);
  }
  /* 지붕 — 테두리 보(사각 프레임) + 그 위 루버 살 */
  for(var e2=0;e2<4;e2++){
    var a1=ps[e2], a2=ps[(e2+1)%4];
    line3(W(a1[0],a1[1],hgt3+0.30),W(a2[0],a2[1],hgt3+0.30),rgba(wood),2.6);
  }
  for(var ly=-w/2+0.55; ly<=w/2-0.5; ly+=0.62){
    quad3(W(ly,-d/2+0.15,hgt3+0.26),W(ly+0.30,-d/2+0.15,hgt3+0.26),W(ly+0.30,d/2-0.15,hgt3+0.40),W(ly,d/2-0.15,hgt3+0.40),
          LGT.dir>0.2?mix(wood2,[255,240,214],0.22):wood2,0.92);
  }
  /* 지붕 위 옅은 천 — 루버 사이로 내리쬐는 빛을 부드럽게 */
  quad3(W(-w/2+0.5,-d/2+0.2,hgt3+0.44),W(w/2-0.5,-d/2+0.2,hgt3+0.44),W(w/2-0.5,d/2-0.2,hgt3+0.44),W(-w/2+0.5,d/2-0.2,hgt3+0.44),
        light?[236,228,208]:[56,52,46],0.30);
  /* 아래 벤치 */
  var bq=P(0,-d/2+0.8);
  mass3(bq[0],bq[1],3.0,0.45,18,gY(bq[0],bq[1]),0.40,light?[186,148,102]:[72,56,40],light?[150,118,84]:[52,40,30],{shadow:true,pen:true});
}
function drawPads(sc){
  /* 구역 경계 밖으로 나가는 부분은 그리지 않는다(꼭짓점을 당겨 변형하던 것 대신) */
  ctx.save();
  ctx.beginPath(); polyPathDyn(DISTRICT,0.6); ctx.clip();
  for(var k=0;k<PADS.length;k++){
    var pad=PADS[k];
    ctx.beginPath(); polyPathDyn(pad,0.6);
    ctx.fillStyle=rgba(gcol(mix(C("site"),S.theme==="light"?[224,220,207]:C("paving"),0.62)),S.theme==="light"?1:0.9);
    ctx.fill();
    ctx.strokeStyle=S.theme==="light"?"rgba(150,164,150,0.55)":"rgba(120,140,150,0.45)";
    ctx.lineWidth=1; ctx.stroke();
    /* 블록 이름 */
    var cx=0,cz=0;
    for(var i=0;i<pad.length;i++){ cx+=pad[i][0]; cz+=pad[i][1]; }
    cx/=pad.length; cz/=pad.length;
    var pr=project([cx,hgt(cx,cz)+1.2,cz]);
    if(pr){
      var fs=clamp(pr.k*40,8,18);
      ctx.font="800 "+fs.toFixed(1)+"px -apple-system,system-ui,sans-serif";
      ctx.textAlign="center"; ctx.textBaseline="middle";
      ctx.fillStyle=S.theme==="light"?"rgba(38,66,104,0.5)":"rgba(196,214,238,0.42)";
      ctx.fillText(BLOCKS[k].name,pr.x,pr.y);
    }
  }
  ctx.restore();
}
/* ══════════════════════════════════════════════════════════════════
   v262 · 프레임 캐시 — 120Hz(8.3ms) 안에 들어가게
   회전·이동 중에는 태양이 그대로라, 태양 벡터·가림·그림자·건물 모서리는
   한 번만 계산하고 프레임에서는 다시 쓰기만 한다.
   ══════════════════════════════════════════════════════════════════ */
var CACHE={ key:'', sd:null, occ:{}, roof:{}, shadow:null, shadowKey:'', fsh:{} };
function sunKey(sun){
  return S.season+'|'+(sun.alt>0?Math.round(sun.alt*3):-1)+'|'+Math.round(((sun.az%360)+360)%360*0.5);
}
function sunVecNow(sun){
  var k=sunKey(sun);
  if(CACHE.key!==k){
    CACHE.key=k; CACHE.sd=sunVec(Math.max(sun.alt,0),sun.az);
    CACHE.occ={}; CACHE.roof={}; CACHE.shadowKey=''; CACHE.shadow=null; CACHE.fsh={};
  }
  return CACHE.sd;
}
/* 건물 모서리·발치 지면 높이는 변하지 않는다 */
function cornersOf(b){
  if(!b._cs) b._cs=wingCorners(b,0);
  return b._cs;
}
/* ══════════════════════════════════════════════════════════════════
   v276 · 지면 그림자 — 최대 투영 거리 제한 + 끝단 페이드 + 단일 알파 합성
   · 해가 낮을 때 그림자가 1,000m 넘게 뻗어 화면을 가로지르는 줄무늬가 되던 것을
     지면 투영 거리 200m 상한으로 막고, 끝으로 갈수록 투명해지게 한다.
   · 건물마다 따로 칠하면 겹치는 자리가 두 번 짙어진다 → 오프스크린 레이어에 한 번 모아 그리고
     마지막에 알파 한 번으로 합성한다(우리 동이 다른 동 발치를 지나도 이중으로 뭉치지 않는다).
   ══════════════════════════════════════════════════════════════════ */
var SHADOW_LIMIT=200;          /* 지면 그림자 최대 투영 거리(m) — 고도에 따라 줄인다 */
var SHL={cv:null,cx:null,sc:0.4,lx:0,ly:0,lw:9999,lh:9999}; /* 그림자 합성용 오프스크린 캔버스(0.4배 해상도 — 그림자는 결이 부드러워 티가 안 나고 6배 싸다) */
function shadowLayerCtx(){
  if(!SHL.cv){
    SHL.cv=document.createElement('canvas');
    SHL.cx=SHL.cv.getContext('2d');
  }
  var k=SHL.sc*DPR;
  var wpx=Math.max(2,Math.round(VW*k)), hpx=Math.max(2,Math.round(VH*k));
  if(SHL.cv.width!==wpx||SHL.cv.height!==hpx){ SHL.cv.width=wpx; SHL.cv.height=hpx; }
  SHL.cx.setTransform(k,0,0,k,0,0);
  return SHL.cx;
}
function shadowPolys(sun){
  if(CACHE.shadowKey===CACHE.key && CACHE.shadow) return CACHE.shadow;
  var out=[];
  if(sun.alt<=1.4){ CACHE.shadowKey=CACHE.key; CACHE.shadow=out; return out; }
  var v=sunVecNow(sun);
  var lim=SHADOW_LIMIT=120+95*sstep(1.5,26,sun.alt);
  var hl=Math.sqrt(v.x*v.x+v.z*v.z)||1e-6;
  var ux=v.x/hl, uz=v.z/hl;              /* 수평 그림자 방향(단위) */
  function push(b,cs){
    var pts=[], j, lenFull, len, t;
    for(j=0;j<4;j++) pts.push([cs[j][0],cs[j][1]]);
    lenFull=(b.H/v.y)*hl;                 /* 지면 그림자 길이(m) — tan(고도) */
    if(!isFinite(lenFull)||lenFull<0) lenFull=lim;
    /* v293 — 고도 2° 에서는 120m, 26° 위로는 215m 까지만 뻗는다. 해가 낮을 때
       1km짜리 그림자가 화면을 가로지르던 것을 더 줄이고, 대기 감쇠처럼 끝을 옅게 한다. */
    len=Math.min(lenFull,lim);
    t=len/hl;
    for(j=0;j<4;j++) pts.push([cs[j][0]-v.x*t, cs[j][1]-v.z*t]);
    out.push({p:hull(pts), ax:b.x, az:b.z, bx:b.x-ux*len, bz:b.z-uz*len});
  }
  for(var i=0;i<B.length;i++)
    push(B[i],cornersOf(B[i]));
  /* v268 — 6구역 매스도 지면 그림자에 넣는다 */
  for(var z6=0;z6<Z6M.length;z6++)
    push(Z6M[z6],wingCorners(Z6M[z6],0));
  CACHE.shadowKey=CACHE.key; CACHE.shadow=out;
  return out;
}
function drawShadows(sun){
  var _t0=window.__T3?performance.now():0;
  var polys=shadowPolys(sun);
  if(!polys.length) return;
  var light=S.theme==="light";
  /* v293 — 고도 1.5° 아래에서는 그림자 자체를 크게 옅게(0.34) 하고, 해가 오르며
     서서히 짙어진다(1.0). 낮게 깔린 긴 그림자가 화면을 덮지 않게. */
  var altF=clamp((sun.alt-1.0)/10,0.34,1);
  var alpha=(light?0.30:0.42)*altF*(0.86+0.14*LGT.dir);
  var col=C("shadow"), lx=shadowLayerCtx();
  if(!lx) return;
  lx.clearRect(SHL.lx,SHL.ly,SHL.lw,SHL.lh);
  var minX=1e9,minY=1e9,maxX=-1e9,maxY=-1e9;
  for(var i=0;i<polys.length;i++){
    var s=polys[i], poly=s.p;
    if(!poly||poly.length<3) continue;
    var first=true, ok=false, j;
    lx.beginPath();
    for(j=0;j<poly.length;j++){
      var y=hgt(poly[j][0],poly[j][1])+0.75;
      var pr=project([poly[j][0],y,poly[j][1]]);
      if(!pr){ first=true; continue; }
      if(first){ lx.moveTo(pr.x,pr.y); first=false; ok=true; } else lx.lineTo(pr.x,pr.y);
      if(pr.x<minX) minX=pr.x; if(pr.x>maxX) maxX=pr.x;
      if(pr.y<minY) minY=pr.y; if(pr.y>maxY) maxY=pr.y;
    }
    if(!ok) continue;
    lx.closePath();
    /* 끝단 페이드 — 발치(건물 중심)에서 그림자 끝까지 알파를 줄인다 */
    var a=project([s.ax,hgt(s.ax,s.az)+0.75,s.az]);
    var b2=project([s.bx,hgt(s.bx,s.bz)+0.75,s.bz]);
    var fill;
    if(a&&b2&&(Math.abs(a.x-b2.x)+Math.abs(a.y-b2.y))>2){
      fill=lx.createLinearGradient(a.x,a.y,b2.x,b2.y);
      /* v293 — 발치에서도 살짝 옅게 시작하고, 끝의 25%에서 완전히 사라진다 */
      fill.addColorStop(0,rgba(col,0.86));
      fill.addColorStop(0.42,rgba(col,1));
      fill.addColorStop(0.72,rgba(col,0.55));
      fill.addColorStop(1,rgba(col,0));
    } else fill=rgba(col,0.9);
    lx.fillStyle=fill; lx.fill();
  }
  if(maxX<minX) return;
  var x0=clamp(Math.floor(minX)-2,0,VW), y0=clamp(Math.floor(minY)-2,0,VH);
  var x1=clamp(Math.ceil(maxX)+2,0,VW), y1=clamp(Math.ceil(maxY)+2,0,VH);
  if(x1<=x0||y1<=y0) return;
  SHL.lx=x0; SHL.ly=y0; SHL.lw=x1-x0; SHL.lh=y1-y0;
  ctx.save();
  ctx.globalAlpha=alpha;
  var _k=SHL.sc*DPR;
  ctx.drawImage(SHL.cv, x0*_k, y0*_k, (x1-x0)*_k, (y1-y0)*_k, x0, y0, x1-x0, y1-y0);
  ctx.restore();
  if(window.__T3) T3.sh+=performance.now()-_t0;
}
function faceTone(sun,nx,ny,nz,occluded){
  /* v293 — 벽면 하나하나가 태양 방향과 이루는 각(dot(N,L))과 하늘광(위로 트인 정도),
     해가 진 쪽 하늘빛(수평 방위)으로 밝기를 연속 계산한다. 고도가 임계값을 넘는다고
     건물 전체가 한꺼번에 바뀌는 일은 없다. */
  var LM=LGT, d=sunVecNow(sun);
  var nd=nx*d.x+ny*d.y+nz*d.z;
  var diff=Math.max(0,nd);
  var sky=Math.max(0,ny);                               /* 지붕 1 · 수직벽 0 */
  var hdir=0.5+0.5*(nx*LM.hx+nz*LM.hz);                 /* 해 쪽을 향한 면 */
  var ambV=LM.amb*(0.46+0.54*sky)+LM.glow*0.13*Math.max(0,hdir-0.5);
  var dir=LM.dir*Math.pow(diff,0.85);
  var tt=ambV+dir;                                      /* 0~1.8 — 부드럽게 눌러 쓴다 */
  var tone=tt/(1+tt*0.46);
  var base=mix(C("shade"),C("lit"),clamp(tone,0,1));
  if(LM.warm>0.02) base=mix(base,LM.warmCol,LM.warm*Math.min(1,diff)*0.34);
  if(LM.night>0.02) base=mix(base,[120,142,178],LM.night*0.22);
  /* v275/v293 — 가린 동은 기본 토만 조금 죽이고, 실제 그림자 경계는 외벽 그림자 폴리곤이
     부드러운 그라데이션으로 그린다(면 전체가 뚝 어두워지지 않게 폭을 줄였다) */
  if(occluded) base=mix(base,C("shade"),0.14*LM.dir+0.06);
  return base;
}

/* ════════════════════════════════════════════════
   v275 · 앞 동이 드리우는 그림자를 뒷 동 외벽에
   ─────────────────────────────────────────────
   외벽면을 폭 방향 N+1 지점으로 나누고, 각 지점에서 태양 쪽 앞 동의
   지붕 모서리 4개를 벽면에 투영해 교차 높이를 구한다. 그림자는
   바닥(0m)부터 그 높이까지 올라오고, 앞 동이 벽에 비스듬히 걸리면
   표본 사이를 잇는 사선으로 벽을 타고 올라간다.
   같은 해 위치(sunKey)에서는 면마다 한 번만 계산해 캐시한다.
   ════════════════════════════════════════════════ */
var FSH_N=5;              /* 외벽 폭 방향 표본 수(6점) */
var FSH_CASTERS=null;
var FSH_T={n:0,sum:0,max:0};   /* 검증용 — 계산에 쓴 시간 */
function castersOf(){
  if(FSH_CASTERS) return FSH_CASTERS;
  var out=[], i;
  for(i=0;i<B.length;i++) out.push(B[i]);
  for(i=0;i<Z6M.length;i++) out.push(Z6M[i]);
  for(i=0;i<NB.length;i++){
    var n=NB[i];
    /* 주변은 높은 건물만(아파트 단지 · 40m 이상) — 4천여 동을 다 더하면 값이 비싸진다 */
    if(!(n.lmA!==undefined || n.h>=40)) continue;
    out.push({id:"nb"+i, nb:n, x:n.x, z:n.z, w:n.w, d:n.d, rot:n.rot,
              f:Math.round(n.h/FLOOR_H), H:n.h,
              gy:(n._gy!==undefined?n._gy:(n._gy=groundAt(n.x,n.z))), _cs:null});
  }
  FSH_CASTERS=out;
  return out;
}
/* 건물별 차폐 후보 — 한 번만 고리고 가까운 순서로 최대 22개만 남긴다 */
var FSH_CAP_N=22;
function candOf(b){
  if(b._cand) return b._cand;
  var all=castersOf(), out=[], i;
  for(i=0;i<all.length;i++){
    var o=all[i];
    if(o===b) continue;
    var dx=o.x-b.x, dz=o.z-b.z, d2=dx*dx+dz*dz;
    var reach=(b.H+(o.H||0))*1.9+(b.w+o.w)*0.5+40;
    if(d2>reach*reach) continue;
    out.push({o:o, d2:d2});
  }
  out.sort(function(a,b2){ return a.d2-b2.d2; });
  var res=[];
  for(i=0;i<out.length&&i<FSH_CAP_N;i++) res.push(out[i].o);
  b._cand=res;
  return res;
}
function faceShadow(b,fi,gy,H,p0,p1,nx,nz,sd){
  if(!CACHE.fsh) CACHE.fsh={};
  var k=b.id+"|"+fi;
  var memo=CACHE.fsh[k];
  if(memo!==undefined) return memo;
  var t0=performance.now();
  var res=calcFaceShadow(b,gy,H,p0,p1,nx,nz,sd);
  var dt=performance.now()-t0;
  FSH_T.n++; FSH_T.sum+=dt; if(dt>FSH_T.max) FSH_T.max=dt;
  CACHE.fsh[k]=res;
  return res;
}
/* 계산용 스크래치 — 프레임마다 새 배열을 만들지 않는다 */
var FSH_QE=new Int8Array(FSH_CAP_N);            /* 후보 유효 */
var FSH_QS=new Float64Array(FSH_CAP_N);          /* 벽 폭 방향 최소 */
var FSH_QX=new Float64Array(FSH_CAP_N);          /* 벽 폭 방향 최대 */
var FSH_QQ=new Float64Array(FSH_CAP_N*8);        /* 모서리 4개의 (s,y) */
function calcFaceShadow(b,gy,H,p0,p1,nx,nz,sd){
  var dx=sd.x, dy=sd.y, dz=sd.z;
  if(dy<0.03) return null;                     /* 해가 거의 진 때 */
  var dn=dx*nx+dz*nz;
  if(dn<0.06) return null;                     /* 해가 벽을 스치는 각도 */
  var ex=p1[0]-p0[0], ez=p1[1]-p0[1];
  var L=Math.sqrt(ex*ex+ez*ez);
  if(L<1.2) return null;
  var ax=ex/L, az=ez/L;
  var cand=candOf(b), nc=cand.length, i, k;
  if(!nc) return null;
  var nq=0, q;
  for(i=0;i<nc;i++){
    var o=cand[i], oh=o.H||0;
    if(oh<2) continue;
    var topY=o.gy+oh;
    var side=(o.x-p0[0])*nx+(o.z-p0[1])*nz;    /* >0 = 벽 앞(태양 쪽) */
    if(side<=0.6) continue;
    /* 지붕이 벽에 도달하는 높이 y = topY - dy*side/dn — 0m 아래면 그림자 없음 */
    if(topY-dy*side/dn < 0.8) continue;
    var cs=o._cs||cornersOf(o);
    var ok=true, smin=1e9, smax=-1e9, base=nq*8;
    for(k=0;k<4;k++){
      var t=((p0[0]-cs[k][0])*nx+(p0[1]-cs[k][1])*nz)/dn;
      if(t>-0.5){ ok=false; break; }           /* 모서리가 벽면 뒤에 있으면 이 동은 뺀다 */
      var qx=cs[k][0]+dx*t, qz=cs[k][1]+dz*t, qy=topY+dy*t;
      var s=((qx-p0[0])*ax+(qz-p0[1])*az)/L;
      var yy=qy-gy; if(yy<0) yy=0;
      FSH_QQ[base+k*2]=s; FSH_QQ[base+k*2+1]=yy;
      if(s<smin) smin=s;
      if(s>smax) smax=s;
    }
    if(!ok) continue;
    if(smax<-0.05||smin>1.05) continue;        /* 벽 폭 밖으로 떨어진 그림자 */
    FSH_QE[nq]=1; FSH_QS[nq]=smin<0?0:smin; FSH_QX[nq]=smax>1?1:smax;
    nq++;
  }
  if(!nq) return null;
  var pts=new Float64Array((FSH_N+1)*2), any=false;
  for(i=0;i<=FSH_N;i++){
    var sc=i/FSH_N, top=0;
    for(var qi=0;qi<nq;qi++){
      if(sc<FSH_QS[qi]-1e-3||sc>FSH_QX[qi]+1e-3) continue;
      var qb=qi*8;
      for(var e=0;e<4;e++){
        var a0=FSH_QQ[qb+e*2], a1=FSH_QQ[qb+e*2+1];
        var b0=FSH_QQ[qb+(e+1)%4*2], b1=FSH_QQ[qb+((e+1)%4)*2+1];
        if((a0<=sc&&b0>=sc)||(b0<=sc&&a0>=sc)){
          var d0=b0-a0;
          var yv=(d0>-1e-6&&d0<1e-6)?(a1>b1?a1:b1):a1+(b1-a1)*(sc-a0)/d0;
          if(yv>top) top=yv;
        }
      }
    }
    if(top>H) top=H;
    if(top>0.6) any=true;
    pts[i*2]=sc; pts[i*2+1]=top>0?top:0;
  }
  if(!any) return null;
  return {pts:pts,p0:p0,p1:p1,gy:gy,H:H};
}
var FSH_PX=new Float64Array((FSH_N+2)*2);
/* 외벽 그림자용 빠른 투영 — 배열을 새로 만들지 않는다(한 프레임에 수백 번 호출) */
var FSH_PR={x:0,y:0,ok:false};
function projectS(x,y,z){
  var dx=x-cam.x, dy=y-cam.y, dz=z-cam.z;
  var cz2=dx*fwd.x+dy*fwd.y+dz*fwd.z;
  if(cz2<NEAR){ FSH_PR.ok=false; return FSH_PR; }
  FSH_PR.x=VW/2+(dx*rgt.x+dy*rgt.y+dz*rgt.z)*focal/cz2;
  FSH_PR.y=VCY-(dx*upv.x+dy*upv.y+dz*upv.z)*focal/cz2;
  FSH_PR.ok=true;
  return FSH_PR;
}
/* 여러 면의 그림자를 한 경로로 모아 한 번에 칠한다(면끼리 겹쳐도 두 번 짙어지지 않는다) */
function addFaceShadowPath(sh){
  var pts=sh.pts, p0=sh.p0, p1=sh.p1, gy=sh.gy, i, n=FSH_N+1;
  var ex=p1[0]-p0[0], ez=p1[1]-p0[1];
  var pr, first=true;
  pr=projectS(p0[0]+ex*pts[0], gy, p0[1]+ez*pts[0]);
  if(!pr.ok) return false;
  ctx.moveTo(pr.x,pr.y);
  for(i=0;i<n;i++){
    var s=pts[i*2], y=pts[i*2+1];
    pr=projectS(p0[0]+ex*s, gy+y, p0[1]+ez*s);
    if(!pr.ok) return false;
    ctx.lineTo(pr.x,pr.y);
  }
  var sl=pts[(n-1)*2];
  pr=projectS(p0[0]+ex*sl, gy, p0[1]+ez*sl);
  if(!pr.ok) return false;
  ctx.lineTo(pr.x,pr.y);
  ctx.closePath();
  return true;
}
/* v293 — 외벽 그림자의 윗변을 딱딱한 선이 아니라 반그림자(그라데이션)로 그린다.
   그림자 꼭대기에서 2.2m 아래까지 알파를 0.06 → 1.0 으로 올려, 해가 움직일 때
   그늘이 벽을 스르륵 타고 오르내리는 느낌이 난다. */
function fillFaceShadows(list,col,alpha){
  if(!list.length) return;
  if(FACE_SHADOW_OFF) return;   /* v302 — 동작 중에는 외벽 그림자 패스를 건너뛴다(비스듬한 그라데이션·클립이 비싸다) */
  if(window.__FSH_DBG){
    ctx.beginPath();
    for(var d=0;d<list.length;d++) addFaceShadowPath(list[d]);
    ctx.fillStyle="rgba(220,30,60,0.55)"; ctx.fill(); return;
  }
  var n=FSH_N+1, i, j;
  for(i=0;i<list.length;i++){
    var sh=list[i], pts=sh.pts, p0=sh.p0, p1=sh.p1, gy=sh.gy;
    var ex=p1[0]-p0[0], ez=p1[1]-p0[1];
    /* 가운데 표본의 꼭대기와 그 2.2m 아래 점으로 세로 그라데이션을 만든다 */
    var mid=Math.floor(n/2), ms=pts[mid*2], mtop=pts[mid*2+1];
    var gx=p0[0]+ex*ms, gz=p0[1]+ez*ms;
    var pa=projectS(gx,gy+mtop,gz);
    if(!pa.ok) continue;
    var ax=pa.x, ay=pa.y, bx=ax, by=ay;
    var pb=projectS(gx,gy+Math.max(0,mtop-2.2),gz);
    if(pb.ok){ bx=pb.x; by=pb.y; }
    else { by=ay+8; }
    var grad=null;
    if(Math.abs(by-ay)>1.2 && mtop>0.4){
      grad=ctx.createLinearGradient(ax,ay,bx,by);
      grad.addColorStop(0,rgba(col,alpha*0.10));
      grad.addColorStop(0.45,rgba(col,alpha*0.55));
      grad.addColorStop(1,rgba(col,alpha));
    }
    ctx.beginPath();
    if(!addFaceShadowPath(sh)) continue;
    ctx.fillStyle=grad||rgba(col,alpha);
    ctx.fill();
    /* 그림자 안쪽 결 — 아주 옅은 세로 줄무늬로 벽의 깊이를 준다 */
    if(alpha>0.2 && mtop>1.5){
      ctx.save(); ctx.clip();
      ctx.strokeStyle=rgba(col,alpha*0.20); ctx.lineWidth=1;
      for(j=1;j<n;j++){
        var s2=pts[j*2]/2+pts[(j-1)*2]/2, t2=Math.max(pts[j*2+1],pts[(j-1)*2+1]);
        if(t2<1) continue;
        var q1=projectS(p0[0]+ex*s2,gy+t2,p0[1]+ez*s2);
        var q2=projectS(p0[0]+ex*s2,gy+0.2,p0[1]+ez*s2);
        if(!q1.ok||!q2.ok) continue;
        ctx.beginPath(); ctx.moveTo(q1.x,q1.y); ctx.lineTo(q2.x,q2.y); ctx.stroke();
      }
      ctx.restore();
    }
  }
}
function drawBuilding(b,sun){
  var cs=cornersOf(b), H=b.H, gy=b.gy;
  var dim=(S.blk>=0 && b.blk!==S.blk && b.id!==mainBox().id);
  ctx.save();
  if(dim) ctx.globalAlpha=0.34;
  var sd=sunVecNow(sun);
  var occluded=false;
  if(sun.alt>1){
    var ok=CACHE.occ[b.id];
    if(ok===undefined){
      ok=false;
      for(var i=0;i<B.length;i++){
        if(B[i].id===b.id) continue;
        if(hitBox(b.x,gy+H*0.55,b.z,sd.x,sd.y,sd.z,B[i])!==null){ok=true;break;}
      }
      CACHE.occ[b.id]=ok;
    }
    occluded=ok;
  }
  /* 접지 그림자 — 멀리 작게 보이는 동은 블러 없이(블러가 제일 비싸다) */
  ctx.save();
  ctx.beginPath();
  var bp=true, pwx=0, pcx=null;
  var bx0=1e9,by0=1e9,bx1=-1e9,by1=-1e9;
  for(var ci=0;ci<4;ci++){
    var cpr=project([cs[ci][0],gy+0.2,cs[ci][1]]);
    if(!cpr){bp=false;break;}
    if(ci===0){ ctx.moveTo(cpr.x,cpr.y); pcx=cpr.x; }
    else { ctx.lineTo(cpr.x,cpr.y); if(Math.abs(cpr.x-pcx)>pwx) pwx=Math.abs(cpr.x-pcx); }
    if(cpr.x<bx0)bx0=cpr.x; if(cpr.x>bx1)bx1=cpr.x; if(cpr.y<by0)by0=cpr.y; if(cpr.y>by1)by1=cpr.y;
  }
  if(bp){
    ctx.closePath();
    ctx.fillStyle=S.theme==="light"?"rgba(40,60,95,0.13)":"rgba(0,0,0,0.42)";
    if(pwx>34){
      ctx.shadowColor=S.theme==="light"?"rgba(40,60,95,0.18)":"rgba(0,0,0,0.5)";
      ctx.shadowBlur=7;
    }
    ctx.fill();
  }
  ctx.restore();
  var faces=[],f;
  for(f=0;f<4;f++){
    var p0=cs[f], p1=cs[(f+1)%4];
    var mx=(p0[0]+p1[0])/2, mz=(p0[1]+p1[1])/2;
    var nx=mx-b.x, nz=mz-b.z, nl=Math.sqrt(nx*nx+nz*nz)||1; nx/=nl; nz/=nl;
    if((cam.x-mx)*nx+(cam.z-mz)*nz<=0) continue;
    var q=[project([p0[0],gy,p0[1]]),project([p1[0],gy,p1[1]]),
           project([p1[0],gy+H,p1[1]]),project([p0[0],gy+H,p0[1]])];
    if(!q[0]||!q[1]||!q[2]||!q[3]) continue;
    faces.push({q:q,n:[nx,0,nz],p0:p0,p1:p1});
  }
  var rq=[project([cs[0][0],gy+H,cs[0][1]]),project([cs[1][0],gy+H,cs[1][1]]),
          project([cs[2][0],gy+H,cs[2][1]]),project([cs[3][0],gy+H,cs[3][1]])];
  var roofOk=rq[0]&&rq[1]&&rq[2]&&rq[3];
  /* v305 — 차 가림 판정용 화면 사각형(지붕 코너까지) */
  if(SCSTAT){
    for(var ri2=0;ri2<4;ri2++){ var rp2=rq[ri2]; if(!rp2) continue;
      if(rp2.x<bx0)bx0=rp2.x; if(rp2.x>bx1)bx1=rp2.x; if(rp2.y<by0)by0=rp2.y; if(rp2.y>by1)by1=rp2.y; }
    if(bx1>bx0&&bp) occAdd(bx0,by0,bx1,by1,b._d2);
  }

  var shList=[];
  for(var k=0;k<faces.length;k++){
    var F=faces[k];
    var col=faceTone(sun,F.n[0],0,F.n[2],occluded);
    col=fog(col,Math.hypot(b.x-cam.x,b.z-cam.z));
    var y0=Math.min(F.q[0].y,F.q[3].y), y1=Math.max(F.q[0].y,F.q[3].y);
    ctx.beginPath();
    ctx.moveTo(F.q[0].x,F.q[0].y); ctx.lineTo(F.q[1].x,F.q[1].y);
    ctx.lineTo(F.q[2].x,F.q[2].y); ctx.lineTo(F.q[3].x,F.q[3].y);
    ctx.closePath();
    ctx.fillStyle=rgba(col); ctx.fill();
    if(y1-y0>18){
      var lg=ctx.createLinearGradient(0,y0,0,y1);
      lg.addColorStop(0,rgba(mix(col,[255,255,255],0.10),0.85));
      lg.addColorStop(0.55,rgba(col,0));
      lg.addColorStop(1,rgba(mix(col,[20,32,50],0.12),0.85));
      ctx.fillStyle=lg; ctx.fill();
    }
    var hgtPx=y1-y0, wid=Math.abs(F.q[1].x-F.q[0].x);
    /* v269 — 직방 3D처럼 층마다 창 띠 + 세로 창틀. 멀리서는 층선만, 가까이서는 격자까지. */
    if(hgtPx>26&&wid>11){
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(F.q[0].x,F.q[0].y); ctx.lineTo(F.q[1].x,F.q[1].y);
      ctx.lineTo(F.q[2].x,F.q[2].y); ctx.lineTo(F.q[3].x,F.q[3].y);
      ctx.closePath(); ctx.clip();
      var flhPx=hgtPx/Math.max(1,b.f);
      var light=S.theme==="light";
      if(flhPx>4.2){
        /* 창 띠 — 층마다 어두운 유리 띠(아래 25~75%) */
        ctx.fillStyle=light?"rgba(78,106,140,0.26)":"rgba(150,182,220,0.13)";
        var stepF=Math.max(1,Math.round(2.6/flhPx*2));   /* 픽셀이 모자라면 한 층 건너 */
        if(stepF>1) stepF=Math.max(1,Math.floor(b.f/Math.min(b.f,26)));
        for(var fl=0;fl<b.f;fl+=1){
          if(flhPx<3.2 && (fl%2)) continue;
          var yb=gy+fl*FLOOR_H+0.95, yt=yb+1.45;
          var a1=project([F.p0[0],yb,F.p0[1]]), a2=project([F.p1[0],yb,F.p1[1]]);
          var a3=project([F.p1[0],yt,F.p1[1]]), a4=project([F.p0[0],yt,F.p0[1]]);
          if(!a1||!a2||!a3||!a4) continue;
          ctx.beginPath();
          ctx.moveTo(a1.x,a1.y); ctx.lineTo(a2.x,a2.y); ctx.lineTo(a3.x,a3.y); ctx.lineTo(a4.x,a4.y);
          ctx.closePath(); ctx.fill();
          /* v272 — 층 슬래브(발코니) 그림자 한 줄 — 입면에 리듬이 생긴다 */
          ctx.beginPath(); ctx.moveTo(a1.x,a1.y); ctx.lineTo(a2.x,a2.y);
          ctx.strokeStyle=light?"rgba(46,60,80,0.20)":"rgba(0,0,0,0.30)";
          ctx.lineWidth=lw(Math.max(0.6,Math.min(1.6,flhPx*0.12))); ctx.stroke();
        }
        /* v272 — 상가·저층부(1~2층)는 톤을 달리해 입면을 나눈다 */
        if(b.f>=5){
          var pb=project([F.p0[0],gy+0.05,F.p0[1]]), pb2=project([F.p1[0],gy+0.05,F.p1[1]]);
          var pt=project([F.p1[0],gy+5.75,F.p1[1]]), pt2=project([F.p0[0],gy+5.75,F.p0[1]]);
          if(pb&&pb2&&pt&&pt2){
            ctx.beginPath(); ctx.moveTo(pb.x,pb.y); ctx.lineTo(pb2.x,pb2.y);
            ctx.lineTo(pt.x,pt.y); ctx.lineTo(pt2.x,pt2.y); ctx.closePath();
            ctx.fillStyle=light?"rgba(120,130,146,0.22)":"rgba(8,12,20,0.30)";
            ctx.fill();
            ctx.beginPath(); ctx.moveTo(pt2.x,pt2.y); ctx.lineTo(pt.x,pt.y);
            ctx.strokeStyle=light?"rgba(255,255,255,0.55)":"rgba(255,255,255,0.14)";
            ctx.lineWidth=lw(1); ctx.stroke();
          }
        }
        /* 세로 창틀 — 면 폭에 맞춰 3~6칸 */
        var fw=Math.hypot(F.p1[0]-F.p0[0],F.p1[1]-F.p0[1]);
        var nv=clamp(Math.round(fw/3.1),2,6);
        ctx.strokeStyle=light?"rgba(250,250,248,0.55)":"rgba(255,255,255,0.10)";
        ctx.lineWidth=lw(Math.max(0.5,Math.min(1.5,flhPx*0.16)));
        for(var vi=1;vi<nv;vi++){
          var t3=vi/nv;
          var ux=F.p0[0]+(F.p1[0]-F.p0[0])*t3, uz=F.p0[1]+(F.p1[1]-F.p0[1])*t3;
          var g1=project([ux,gy+0.15,uz]), g2=project([ux,gy+H-0.2,uz]);
          if(!g1||!g2) continue;
          ctx.beginPath(); ctx.moveTo(g1.x,g1.y); ctx.lineTo(g2.x,g2.y); ctx.stroke();
        }
        /* v301 — 발코니 파라펫(창 띠 위) 한 줄 + 그 아래 그늘: 층마다 내민 슬래브로 읽힌다 */
        if(flhPx>5.5){
          for(var pb2=0;pb2<b.f;pb2++){
            var yb2=gy+pb2*FLOOR_H+2.42;
            var c1p=project([F.p0[0],yb2,F.p0[1]]), c2p=project([F.p1[0],yb2,F.p1[1]]);
            if(!c1p||!c2p) continue;
            ctx.beginPath(); ctx.moveTo(c1p.x,c1p.y); ctx.lineTo(c2p.x,c2p.y);
            ctx.strokeStyle=light?"rgba(255,255,255,0.62)":"rgba(210,225,245,0.16)";
            ctx.lineWidth=lw(Math.max(0.6,Math.min(2.0,flhPx*0.10))); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(c1p.x,c1p.y+1); ctx.lineTo(c2p.x,c2p.y+1);
            ctx.strokeStyle=light?"rgba(60,80,110,0.16)":"rgba(0,0,0,0.26)";
            ctx.lineWidth=lw(Math.max(0.6,Math.min(1.6,flhPx*0.07))); ctx.stroke();
          }
        }
        /* v301 — 유리 반사광: 파사드 한쪽에 비스듬한 빛 띠(가까운 동만) */
        if(hgtPx>120&&wid>40){
          var gx0=F.q[0].x+(F.q[1].x-F.q[0].x)*0.18, gx1=F.q[0].x+(F.q[1].x-F.q[0].x)*0.42;
          var gg=ctx.createLinearGradient(gx0,y0,gx1,y1);
          gg.addColorStop(0,rgba([255,255,255],0));
          gg.addColorStop(0.5,light?"rgba(255,255,255,0.30)":"rgba(190,215,245,0.10)");
          gg.addColorStop(1,rgba([255,255,255],0));
          ctx.fillStyle=gg; ctx.fill();
        }
      }else{
        var step=Math.max(2,Math.round(b.f/Math.max(5,hgtPx/8)));
        ctx.strokeStyle=S.theme==="light"?"rgba(104,130,164,0.28)":"rgba(150,175,205,0.15)";
        ctx.lineWidth=lw(0.7);
        for(var fl2=step;fl2<b.f;fl2+=step){
          var yy=gy+fl2*FLOOR_H;
          var b1=project([F.p0[0],yy,F.p0[1]]), b2=project([F.p1[0],yy,F.p1[1]]);
          if(!b1||!b2) continue;
          ctx.beginPath(); ctx.moveTo(b1.x,b1.y); ctx.lineTo(b2.x,b2.y); ctx.stroke();
        }
      }
      ctx.restore();
    }
    /* v301 — 동 출입구: 캐노피 + 유리문 + 좌우 기둥 (가까이 보일 때만) */
    if(hgtPx>150 && wid>70 && cam.y>gy+2){
      var mxp=(F.p0[0]+F.p1[0])*0.5, mzp=(F.p0[1]+F.p1[1])*0.5;
      var fx2=(F.p1[0]-F.p0[0]), fz2=(F.p1[1]-F.p0[1]), fl2=Math.hypot(fx2,fz2)||1;
      fx2/=fl2; fz2/=fl2;
      var dx2=mx-b.x, dz2=mz-b.z, dl2=Math.hypot(dx2,dz2)||1;
      dx2/=dl2; dz2/=dl2;
      var wp0=project([mxp+fx2*2.4,gy+3.15,mzp+fz2*2.4]), wp1=project([mxp-fx2*2.4,gy+3.15,mzp-fz2*2.4]);
      var wp2=project([mxp-fx2*2.4,gy+3.55,mzp-fz2*2.4]), wp3=project([mxp+fx2*2.4,gy+3.55,mzp+fz2*2.4]);
      if(wp0&&wp1&&wp2&&wp3){
        ctx.beginPath(); ctx.moveTo(wp0.x,wp0.y); ctx.lineTo(wp1.x,wp1.y); ctx.lineTo(wp2.x,wp2.y); ctx.lineTo(wp3.x,wp3.y); ctx.closePath();
        ctx.fillStyle=light?"rgba(248,249,250,0.97)":"rgba(120,132,148,0.9)"; ctx.fill();
        ctx.strokeStyle=light?"rgba(180,190,200,0.9)":"rgba(60,70,84,0.8)"; ctx.lineWidth=lw(0.9); ctx.stroke();
      }
      var dp0=project([mxp+fx2*1.9,gy+0.02,mzp+fz2*1.9]), dp1=project([mxp-fx2*1.9,gy+0.02,mzp-fz2*1.9]);
      var dp2=project([mxp-fx2*1.9,gy+2.75,mzp-fz2*1.9]), dp3=project([mxp+fx2*1.9,gy+2.75,mzp+fz2*1.9]);
      if(dp0&&dp1&&dp2&&dp3){
        ctx.beginPath(); ctx.moveTo(dp0.x,dp0.y); ctx.lineTo(dp1.x,dp1.y); ctx.lineTo(dp2.x,dp2.y); ctx.lineTo(dp3.x,dp3.y); ctx.closePath();
        ctx.fillStyle=light?"rgba(58,78,100,0.86)":"rgba(150,190,220,0.30)"; ctx.fill();
      }
    }
    /* v275 — 앞 동이 드리우는 그림자를 이 외벽에 (바닥 0m → 교차 높이) */
    var ndS=F.n[0]*sd.x+F.n[2]*sd.z;
    if(sun.alt>1.5&&ndS>0.06&&y1-y0>12&&!window.__FSH_OFF){
      var shp=faceShadow(b,k,gy,H,F.p0,F.p1,F.n[0],F.n[2],sd);
      if(shp) shList.push(shp);
    }
    ctx.strokeStyle="rgba("+C("edge")[0]+","+C("edge")[1]+","+C("edge")[2]+","+C("edge")[3]+")";
    ctx.lineWidth=lw(0.8); ctx.stroke();
    var nd=F.n[0]*sd.x+F.n[2]*sd.z;
    if(sun.alt>1&&nd>0.2&&!occluded){
      ctx.beginPath();
      ctx.moveTo(F.q[3].x,F.q[3].y); ctx.lineTo(F.q[2].x,F.q[2].y);
      ctx.strokeStyle="rgba(255,255,255,"+(0.55*nd)+")"; ctx.lineWidth=lw(1.2); ctx.stroke();
    }
  }
  if(shList.length) fillFaceShadows(shList,C("shade"),S.theme==="light"?0.30:0.42);
  if(roofOk){
    var roofOcc=occluded;
    if(sun.alt>1){
      var rok=CACHE.roof[b.id];
      if(rok===undefined){
        rok=false;
        for(var rj=0;rj<B.length;rj++){
          if(B[rj].id===b.id) continue;
          if(hitBox(b.x,gy+H+0.3,b.z,sd.x,sd.y,sd.z,B[rj])!==null){rok=true;break;}
        }
        CACHE.roof[b.id]=rok;
      }
      roofOcc=roofOcc||rok;
    }
    /* v293 — 옥상면도 고도에 따라 연속으로 밝아진다(해가 낮으면 지붕만 어둡고,
       해가 오르면 지붕부터 하얗게 뜬다). 가림은 면 전체를 죽이지 않고 조금만 낮춘다. */
    var LM=lightModel(sun);
    var rt=clamp(LM.amb*(0.70+0.34*Math.max(0,sd.y))+LM.dir*Math.pow(Math.max(0,sd.y),0.80)*0.80,0,1.05);
    var rc=fog(mix(C("shade"),C("roof"),rt),Math.hypot(b.x-cam.x,b.z-cam.z));
    rc=mix(rc,[255,255,255],clamp(0.03+LM.dir*Math.max(0,sd.y)*0.12,0,0.20));
    rc=mix(rc,LM.warmCol,LM.warm*0.10);
    var LDS=LAND[S.season]||LAND.spring;
    if(LDS.snow>0 && S.theme==="light") rc=mix(rc,[248,250,252],LDS.snow*0.85);
    if(roofOcc) rc=mix(rc,C("shade"),0.26+0.22*LM.dir);
    ctx.beginPath();
    ctx.moveTo(rq[0].x,rq[0].y); ctx.lineTo(rq[1].x,rq[1].y);
    ctx.lineTo(rq[2].x,rq[2].y); ctx.lineTo(rq[3].x,rq[3].y); ctx.closePath();
    ctx.fillStyle=rgba(rc); ctx.fill();
    ctx.strokeStyle=S.theme==="light"?"rgba(255,255,255,0.8)":"rgba(255,255,255,0.10)";
    ctx.lineWidth=lw(0.8); ctx.stroke();
    /* v301 — 옥상 파라펫: 테두리 안쪽에 한 겹 어두운 띠(난간 그림자) */
    if(Math.abs(rq[1].x-rq[0].x)>26){
      ctx.beginPath();
      var pxc=(rq[0].x+rq[1].x+rq[2].x+rq[3].x)/4, pyc=(rq[0].y+rq[1].y+rq[2].y+rq[3].y)/4;
      for(var pq=0;pq<4;pq++){
        var qq=rq[pq], x2=pxc+(qq.x-pxc)*0.90, y2=pyc+(qq.y-pyc)*0.90;
        if(pq===0) ctx.moveTo(x2,y2); else ctx.lineTo(x2,y2);
      }
      ctx.closePath();
      ctx.strokeStyle=S.theme==="light"?"rgba(120,140,164,0.35)":"rgba(0,0,0,0.35)";
      ctx.lineWidth=lw(1.1); ctx.stroke();
    }
    var cxp=(rq[0].x+rq[2].x)/2, cyp=(rq[0].y+rq[2].y)/2;
    var rw=Math.abs(rq[1].x-rq[0].x);
    var isSel=(b.id===mainBox().id)&&S.mode!=="window";
    /* v281 — 배지 앵커는 옥상면 중심이 아니라 탑 꼭대기 중심(x,z).
       회전·이동에서 화면 위치가 튀지 않아 배지가 묶인 듯 따라온다. */
    var cw=0.34, ch=0.30;
    var core=[project([b.x-b.w*cw/2,gy+H+0.4,b.z-b.d*ch/2]),project([b.x+b.w*cw/2,gy+H+0.4,b.z-b.d*ch/2]),
              project([b.x+b.w*cw/2,gy+H+0.4,b.z+b.d*ch/2]),project([b.x-b.w*cw/2,gy+H+0.4,b.z+b.d*ch/2])];
    if(core[0]&&core[1]&&core[2]&&core[3]&&rw>16){
      ctx.beginPath();
      ctx.moveTo(core[0].x,core[0].y); ctx.lineTo(core[1].x,core[1].y);
      ctx.lineTo(core[2].x,core[2].y); ctx.lineTo(core[3].x,core[3].y); ctx.closePath();
      ctx.fillStyle=S.theme==="light"?"rgba(168,182,199,0.55)":"rgba(24,30,40,0.6)";
      ctx.fill();
    }
  }
  /* v291 — 라벨(배지)은 지붕이 화면 밖으로 잘려도, 동이 카메라 뒤여도 넣는다.
     자리 배치는 drawLabels 가 화면 가장자리로 당겨 그린다(26개 동 모두 표시). */
  if(MAINID[b.id]){
    var anc=anchorPx(b.x,gy+H+0.9,b.z);
    if(anc) LABELS.push({x:anc.x,y:anc.y,rw:roofOk?rw:24,b:b,sel:(b.id===mainBox().id)&&S.mode!=="window"});
  }
  if(b.id===mainBox().id&&S.mode!=="window"){
    ctx.beginPath();
    var outlined=false;
    for(var kk=0;kk<faces.length;kk++){
      var FF=faces[kk];
      ctx.moveTo(FF.q[0].x,FF.q[0].y); ctx.lineTo(FF.q[1].x,FF.q[1].y);
      ctx.lineTo(FF.q[2].x,FF.q[2].y); ctx.lineTo(FF.q[3].x,FF.q[3].y); ctx.closePath();
      outlined=true;
    }
    if(roofOk){
      ctx.moveTo(rq[0].x,rq[0].y); ctx.lineTo(rq[1].x,rq[1].y);
      ctx.lineTo(rq[2].x,rq[2].y); ctx.lineTo(rq[3].x,rq[3].y); ctx.closePath();
      outlined=true;
    }
    if(outlined){
      ctx.strokeStyle="rgba(0,122,255,0.85)"; ctx.lineWidth=1.6; ctx.stroke();
    }
  }
  ctx.restore();
}
function nfog(col,dist){
  /* v269 — 안개를 늦게 걸어 200~600m 저층 주택이 사라지지 않게
     v291 — 시작 거리와 한계를 조금 뒤로 밀어 주변 건물이 더 또렷하게 읽히게 */
  var t=clamp((dist-470)/3400,0,0.18);
  return mix(col,C("horizon"),t);
}
/* v281 — 옥상 위 작은 상자(물탱크·계단실)를 3면으로 그린다 */
function roofBox(x,z,w,d,rot,gy,h,topCol,sideCol){
  var c=Math.cos(rad(rot)), s=Math.sin(rad(rot));
  var raw=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]];
  var bot=[], tp=[], i;
  for(i=0;i<4;i++){
    var px=x+raw[i][0]*c-raw[i][1]*s, pz=z+raw[i][0]*s+raw[i][1]*c;
    var a=project([px,gy,pz]), b=project([px,gy+h,pz]);
    if(!a||!b) return;
    bot.push(a); tp.push(b);
  }
  for(i=0;i<4;i++){
    var j=(i+1)%4;
    ctx.beginPath();
    ctx.moveTo(bot[i].x,bot[i].y); ctx.lineTo(bot[j].x,bot[j].y);
    ctx.lineTo(tp[j].x,tp[j].y); ctx.lineTo(tp[i].x,tp[i].y); ctx.closePath();
    ctx.fillStyle=rgba(sideCol,0.98); ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(tp[0].x,tp[0].y); ctx.lineTo(tp[1].x,tp[1].y);
  ctx.lineTo(tp[2].x,tp[2].y); ctx.lineTo(tp[3].x,tp[3].y); ctx.closePath();
  ctx.fillStyle=rgba(mix(topCol,[255,255,255],0.16),0.98); ctx.fill();
  ctx.strokeStyle=S.theme==="light"?"rgba(255,255,255,0.45)":"rgba(255,255,255,0.10)";
  ctx.lineWidth=0.6; ctx.stroke();
}
function drawNeighbor(n,sun){
  var gy=n._gy!==undefined?n._gy:(n._gy=groundAt(n.x,n.z));
  /* v298 — 매 프레임 상자 객체와 투영 결과를 새로 만들지 않는다(자리는 한 번만 계산해 둔다) */
  /* v262 — 화면 밖·아주 작은 원경 동은 건너뛴다(보이지 않는 비용) */
  var mid=PJA;
  if(!projS(n.x,gy+n.h*0.5,n.z,mid)) return;
  var pixH=mid.k*n.h;
  if(pixH<2.4) return;
  if(pixH<22 && (mid.x<-90||mid.x>VW+90||mid.y<-90||mid.y>VH+90)) return;
  /* v272 — 화면 밖으로 확실히 벗어난 동은 크기와 무관하게 건너뛴다(주변 4,300동 비용) */
  if(pixH<64 && (mid.x<-140||mid.x>VW+140||mid.y<-140||mid.y>VH+140)) return;
  var cs=n._cs;
  if(!cs) cs=n._cs=wingCorners({x:n.x,z:n.z,w:n.w,d:n.d,H:n.h,rot:n.rot,gy:gy},0);
  var H=n.h, dist=Math.hypot(n.x-cam.x,n.z-cam.z);
  /* v295 — 주변 건물의 발치 그림자를 해 반대쪽으로 늘여 '누운 그림자'를 만든다.
     (v295 초안은 건물 발자국 8점을 투영해 스윕 사각형을 그렸는데, 4,300동 중
      300여 동에서 투영 8회 + 채우기가 프레임 예산을 1ms 넘게 먹었다. 그림자는
      화면에서 몇 픽셀이라 투영 없이 화면 공간에서 늘이는 것으로 같은 느낌을 낸다.) */
  /* v305 — 동작 중에는 '묶어 그리는' 크기를 11px → 20px 로 키운다. 화면이 움직이는
     동안 손끝 아래에서 20px 미만 건물의 면 명암은 눈에 담기지 않는다(멈추면 바로
     원래대로 그린다). 20px 미만은 아래 묶음 경로로 가므로 그림자·접지 타원도 건넌다. */
  var bpx=S.inter?20:11;
  if(pixH>=Math.max(10,bpx) && dist<520 && sun.alt>4){
    var pbS=projS(n.x,gy+0.2,n.z,PJB)?PJB:null;
    if(pbS){
      var shx2=(-LGT.hx*rgt.x-LGT.hz*rgt.z), shy2=0.42;
      var slp=clamp(n.h*0.42,2,26)*mid.k*0.7;
      var ew=Math.max(2,mid.k*n.w*0.58), eh=Math.max(1.2,mid.k*n.w*0.22);
      ctx.beginPath();
      ell(ctx,pbS.x+shx2*slp*0.55, pbS.y+shy2*slp*0.55, ew*1.18, eh*1.05, 0,0,Math.PI*2);
      ctx.fillStyle=S.theme==="light"?"rgba(44,58,84,0.11)":"rgba(0,0,0,0.30)";
      ctx.fill();
    }
  }
  if(pixH>=Math.max(13,bpx)){
    var pb0=projS(n.x,gy+0.2,n.z,PJB)?PJB:null;
    if(pb0){
      ctx.beginPath();
      ell(ctx,pb0.x,pb0.y,Math.max(2,mid.k*n.w*0.64),Math.max(1.3,mid.k*n.w*0.24),0,0,Math.PI*2);
      ctx.fillStyle=S.theme==="light"?"rgba(38,52,78,0.16)":"rgba(0,0,0,0.42)";
      ctx.fill();
    }
  }
  /* v262 — 아주 작게 보이는 집(9px 미만)은 한 면으로 대신한다.
     700여 동 x 3~4면 채우기가 120Hz 에서 가장 무거운 부분이었다. */
  if(pixH<bpx){
    /* v300 — 아주 작은 집은 '모아서 한 번에' 그린다.
       화면에서 11px 미만인 집이 프레임에 2,000채 넘는다(전체의 90%). 채마다
       fillRect + 지붕 사각형을 따로 채우면 상태 바꿈과 채우기 4,000번이 프레임을
       잡아먹어 화질 단계가 2.66 으로 내려갔다. 이제 색(톤 13 × 거리 12칸)별로
       좌표만 모아 두었다가 한 번의 경로로 채운다 — 채우기 4,000번 → 20여 번.
       깊이 순서는 '먼 묶음 → 가까운 묶음'으로 지킨다(묶음이 바뀔 때 비운다). */
    var pr2=projS(n.x,gy,n.z,PJB)?PJB:null;
    if(!pr2) return;
    var wpx=Math.max(1,mid.k*n.w), hpx=Math.max(1,pixH);
    var x0=pr2.x-wpx/2, y0=pr2.y-hpx;
    var bk=dist<1080?(dist/90)|0:11; if(bk>11) bk=11;
    var key=nbTone(n)*12+bk;
    var b=TINYB[key];
    if(!b) b=TINYB[key]={w:[],r:[],n:0};
    b.n++; TINYN++;
    /* 지붕면 — 위변을 가운데에서 바깥쪽으로 조금 밀어 원근을 낸다. */
    if(hpx>=4 && wpx>=2.0){
      var shx=clamp((pr2.x-VW/2)*0.010,-hpx*0.5,hpx*0.5), shy=-Math.max(0.9,hpx*0.18);
      b.r.push(x0,y0,x0+wpx,y0,x0+wpx+shx,y0+shy,x0+shx,y0+shy);
    }else if(hpx>=2.0 && wpx>=1.4){
      b.r.push(x0,y0,x0+wpx,y0,x0+wpx,y0+Math.max(0.8,hpx*0.22),x0,y0+Math.max(0.8,hpx*0.22));
    }
    b.w.push(x0,y0,wpx,hpx);
    if(SCSTAT) occAdd(x0,y0,x0+wpx,y0+hpx,n._d2);   /* v305 — 차 가림 판정용 */
    return;
  }
  /* 작은 집 묶음을 그리고 나서 이 건물(큰 것)을 그린다 — 깊이 순서 유지 */
  if(TINYN) tinyFlush();

  /* v300 — 코너 8점(아래 4 + 위 4)을 한 번만 투영해 모든 면·지붕이 함께 쓴다.
     v299 까지는 면마다 4점을 다시 project() 해 동 하나에 30여 점, 프레임당 10만 점을
     투영하며 그때마다 {x,y,z,k} 객체를 만들었다(주변 4,300동). 이제 동 하나에 8점이고,
     투영 결과는 미리 만들어 둔 상자에 채운다 — 프레임 쓰레기 0. */
  if(!NBX0) nbScratch();
  for(var ci=0;ci<4;ci++){
    NB_CB[ci].ok=projS(cs[ci][0],gy,cs[ci][1],NB_CB[ci]);
    NB_CT[ci].ok=projS(cs[ci][0],gy+H,cs[ci][1],NB_CT[ci]);
  }
  /* v305 — 차·신호등 가림 판정용 화면 사각형(코너 8점에서 바로) */
  if(SCSTAT){
    var ox0=1e9,oy0=1e9,ox1=-1e9,oy1=-1e9,cb,ct;
    for(var ci2=0;ci2<4;ci2++){
      cb=NB_CB[ci2]; ct=NB_CT[ci2];
      if(cb.ok){ if(cb.x<ox0)ox0=cb.x; if(cb.x>ox1)ox1=cb.x; if(cb.y<oy0)oy0=cb.y; if(cb.y>oy1)oy1=cb.y; }
      if(ct.ok){ if(ct.x<ox0)ox0=ct.x; if(ct.x>ox1)ox1=ct.x; if(ct.y<oy0)oy0=ct.y; if(ct.y>oy1)oy1=ct.y; }
    }
    if(ox1>ox0) occAdd(ox0,oy0,ox1,oy1,n._d2);
  }
  var stroke=(pixH>16);
  var sd=sunVecNow(sun);
  var T2=NBT[nbTone(n)];
  var nLight=S.theme==="light";
  /* v273 — 이름 붙은 실사 시설(학교·병원·아파트)은 매스는 그대로 두고 입면만 조금 더 살린다 */
  var lmS=(n.lmS!==undefined), lmA=(n.lmA!==undefined), lmH=(n.lmH!==undefined);
  var sideT=(S.theme==="dark")?mix(T2.s,[16,20,26],0.62):T2.s;
  var faceT=(S.theme==="dark")?mix(T2.f,[20,25,32],0.60):T2.f;
  for(var fi=0;fi<4;fi++){
    var jn=(fi+1)%4;
    var Q0=NB_CB[fi], Q1=NB_CB[jn], Q2=NB_CT[jn], Q3=NB_CT[fi];
    if(!Q0.ok||!Q1.ok||!Q2.ok||!Q3.ok) continue;
    var P0W=cs[fi], P1W=cs[jn];
    var mx2=(P0W[0]+P1W[0])/2, mz2=(P0W[1]+P1W[1])/2;
    var nx2=mx2-n.x, nz2=mz2-n.z, nl2=Math.sqrt(nx2*nx2+nz2*nz2)||1; nx2/=nl2; nz2/=nl2;
    if((cam.x-mx2)*nx2+(cam.z-mz2)*nz2<=0) continue;
    var NXA=nx2, NZA=nz2;
    var nd=Math.max(0,NXA*sd.x+NZA*sd.z);
    /* v293 — 주변 건물도 같은 광량 모델을 쓴다 */
    var LMn=LGT;
    /* v295 — 3면 명암 대비 강화: 그늘면은 푸른 회색으로 가라앉히고,
       해를 정면으로 받는 면은 살짝 더 밝게 올린다(밋밋한 파스텔 상자 → 입체) */
    var tnd=clamp(LMn.amb*(0.28+0.38*nd)+LMn.dir*Math.pow(nd,0.78)*0.94,0,1.14);
    var col=mix(mix(sideT,[66,82,108],0.26),faceT,clamp(tnd,0,1));
    if(tnd>1 && LMn.dir>0.15) col=mix(col,[255,251,242],Math.min(0.22,(tnd-1)*0.95));
    if(LMn.warm>0.02) col=mix(col,LMn.warmCol,LMn.warm*0.16*nd);
    if(LMn.night>0.02) col=mix(col,[34,44,64],LMn.night*0.30);
    /* v294 — 색감 톤 변주: 이웃 건물이 같은 색으로 도배되지 않게 건물마다 살짝 다른 톤 */
    if(pixH>=16){
      var tv=n._tv;
      if(tv===undefined){ var hh2=Math.floor(n.x*37.1+n.z*91.7); n._tv=tv=((hh2%13)+13)%13/13; }
      col=mix(col, tv<0.34?[238,242,248]:(tv<0.67?[228,222,210]:[214,222,232]), 0.08+0.10*tv);
    }
    if(lmS) col=mix(col, nLight?[250,248,238]:[60,64,58], 0.24);
    else if(lmH) col=mix(col, nLight?[252,252,252]:[74,78,84], 0.30);
    else if(lmA) col=mix(col, nLight?[208,220,234]:[34,42,54], 0.18);
    col=nfog(col,dist);
    ctx.beginPath();
    ctx.moveTo(Q0.x,Q0.y); ctx.lineTo(Q1.x,Q1.y);
    ctx.lineTo(Q2.x,Q2.y); ctx.lineTo(Q3.x,Q3.y); ctx.closePath();
    ctx.fillStyle=rgba(col,0.95); ctx.fill();
    if(stroke){
      ctx.strokeStyle=S.theme==="light"?"rgba(255,255,255,0.22)":"rgba(0,0,0,0.25)";
      ctx.lineWidth=0.5; ctx.stroke();
    }
    /* v295 — 발치 접지 음영 띠: 벽 아래 10% 를 살짝 어둡게 깔아 건물이 땅에 닿게 한다 */
    if(pixH>=32){
      var hb=Math.max(1.1,Math.min(pixH*0.12,9));
      ctx.beginPath();
      ctx.moveTo(Q0.x,Q0.y); ctx.lineTo(Q1.x,Q1.y);
      ctx.lineTo(Q1.x,Q1.y-hb); ctx.lineTo(Q0.x,Q0.y-hb);
      ctx.closePath();
      ctx.fillStyle=S.theme==="light"?"rgba(36,50,76,0.13)":"rgba(0,0,0,0.30)";
      ctx.fill();
    }
    /* v281 — 가까운 건물 입면: 층마다 유리 띠 + 슬래브 하이라이트 + 세로 창틀.
       밋밋한 파스텔 블록이 아니라 창호가 있는 벽으로 읽히게 한다. */
    if(pixH>=14 && n._det){
      var fw2=Math.hypot(Q1.x-Q0.x,Q1.y-Q0.y);
      if(fw2>9){
        NDET++;
        /* v300 — 층 띠·창틀을 vEdge(수직 모서리 계산식)로 그린다.
           전에는 층마다 4점을 project() 하고(20층 건물 한 면에 80점), 면 전체를 clip() 했다.
           clip 은 캔버스에서 가장 비싼 연산이고, 띠는 면 사각형 안에 정확히 들어가므로
           지금은 둘 다 쓰지 않는다 — 주변 4,300동의 입면이 같은 모양으로 싸진다. */
        var nF=Math.max(2,Math.round(n.h/3.0)), fpx=pixH/nF;
        var E=EBX;
        if(fpx>=3.4){
          /* v305 — 층 띠를 한 경로에 모아 한 번에 채운다. 15층 건물이면 채우기 15번 +
             beginPath 15번이던 것이 1번이 된다. 띠는 서로 겹치지 않고 색도 같아
             픽셀 결과는 예전과 완전히 같다(알파 합성이 겹치던 자리가 없다). */
          ctx.fillStyle=nLight?"rgba(92,120,150,0.20)":"rgba(148,184,220,0.14)";
          ctx.beginPath();
          var anyBand=false;
          for(var fl=0;fl<nF;fl++){
            if(fpx<5.2 && (fl%2)) continue;
            var yb2=n.h*(fl+0.28)/nF, yt2=n.h*(fl+0.76)/nF;
            if(!vEdge(Q0,yb2,E[0])||!vEdge(Q1,yb2,E[1])||!vEdge(Q1,yt2,E[2])||!vEdge(Q0,yt2,E[3])) continue;
            ctx.moveTo(E[0].x,E[0].y); ctx.lineTo(E[1].x,E[1].y);
            ctx.lineTo(E[2].x,E[2].y); ctx.lineTo(E[3].x,E[3].y); ctx.closePath();
            anyBand=true;
          }
          if(anyBand) ctx.fill();
          /* 층 슬래브 한 줄 — 위에서 내려오는 빛을 받는 모서리 */
          ctx.strokeStyle=nLight?"rgba(255,255,255,0.30)":"rgba(255,255,255,0.07)";
          ctx.lineWidth=lw(0.62);
          ctx.beginPath();
          for(fl=1;fl<nF;fl++){
            if(!vEdge(Q0,n.h*fl/nF,E[0])||!vEdge(Q1,n.h*fl/nF,E[1])) continue;
            ctx.moveTo(E[0].x,E[0].y); ctx.lineTo(E[1].x,E[1].y);
          }
          ctx.stroke();
        }else{
          var step2=Math.max(2,Math.round(nF/Math.max(4,pixH/9)));
          ctx.strokeStyle=nLight?"rgba(64,86,110,0.26)":"rgba(0,0,0,0.32)";
          ctx.lineWidth=lw(0.72);
          ctx.beginPath();
          for(var fl2=step2;fl2<nF;fl2+=step2){
            if(!vEdge(Q0,n.h*fl2/nF,E[0])||!vEdge(Q1,n.h*fl2/nF,E[1])) continue;
            ctx.moveTo(E[0].x,E[0].y); ctx.lineTo(E[1].x,E[1].y);
          }
          ctx.stroke();
        }
        /* 세로 창틀 — 세대 폭 3.0~3.6m 리듬. v299 까지는 66px 이상에서만 보여
           중간 거리(40~65px) 건물이 민판으로 남았다. 이제 44px 부터 한 칸씩 그린다. */
        if(pixH>=46 && fw2>18){
          var nv=clamp(Math.round(fw2/Math.max(3,mid.k*3.4)),2,7);
          ctx.strokeStyle=nLight?"rgba(255,255,255,0.24)":"rgba(255,255,255,0.06)";
          ctx.lineWidth=lw(0.7);
          ctx.beginPath();
          for(var vi=1;vi<nv;vi++){
            var t2=vi/nv;
            ctx.moveTo(Q0.x+(Q1.x-Q0.x)*t2, Q0.y+(Q1.y-Q0.y)*t2);
            ctx.lineTo(Q3.x+(Q2.x-Q3.x)*t2, Q3.y+(Q2.y-Q3.y)*t2);
          }
          ctx.stroke();
        }
        /* v294 — 저층부(1층) 구분: 상가·주택의 현관·쇼원도 띠.
           v300 — 띠 꼭대기를 vEdge 로 잡고, 그 윗변을 따라 상가 칸을 나눈다. */
        if(n.h>6.2 && fpx>=2.2){
          var tbY=Math.min(n.h*0.62,3.1);
          if(vEdge(Q0,tbY,E[2])&&vEdge(Q1,tbY,E[3])){
            var g0x=Q0.x, g0y=Q0.y, g1x=Q1.x, g1y=Q1.y;
            ctx.beginPath();
            ctx.moveTo(g0x,g0y); ctx.lineTo(g1x,g1y);
            ctx.lineTo(E[3].x,E[3].y); ctx.lineTo(E[2].x,E[2].y); ctx.closePath();
            ctx.fillStyle=nLight?"rgba(40,52,70,0.17)":"rgba(0,0,0,0.28)";
            ctx.fill();
            /* 상부 층과의 경계 — 슬래브 한 줄 */
            ctx.beginPath(); ctx.moveTo(E[2].x,E[2].y); ctx.lineTo(E[3].x,E[3].y);
            ctx.strokeStyle=nLight?"rgba(255,255,255,0.42)":"rgba(255,255,255,0.10)";
            ctx.lineWidth=lw(0.8); ctx.stroke();
            /* 출입구·쇼원도 — 일정 간격으로 세로 구멍을 낸다 */
            var fwD=Math.hypot(Q1.x-Q0.x,Q1.y-Q0.y);
            if(fwD>=22 && vEdge(Q0,tbY*0.72,E[0])&&vEdge(Q1,tbY*0.72,E[1])){
              var nD=Math.max(2,Math.min(7,Math.round(fwD/Math.max(11,mid.k*4.6))));
              var shopCol=nLight?"rgba(92,126,160,0.30)":"rgba(150,186,222,0.16)";
              ctx.fillStyle=shopCol;
              ctx.beginPath();
              for(var di=0;di<nD;di++){
                var u0=((di+0.5)/nD)-0.16, u1=((di+0.5)/nD)+0.16;
                var x0=g0x+(g1x-g0x)*u0, y0=g0y+(g1y-g0y)*u0;
                var x1=g0x+(g1x-g0x)*u1, y1=g0y+(g1y-g0y)*u1;
                var x2=E[1].x+(E[0].x-E[1].x)*u1, y2=E[1].y+(E[0].y-E[1].y)*u1;
                var x3=E[1].x+(E[0].x-E[1].x)*u0, y3=E[1].y+(E[0].y-E[1].y)*u0;
                ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); ctx.lineTo(x2,y2); ctx.lineTo(x3,y3); ctx.closePath();
              }
              ctx.fill();
            }
          }
        }
      }
      ctx.beginPath(); ctx.moveTo(Q3.x,Q3.y); ctx.lineTo(Q2.x,Q2.y);
      ctx.strokeStyle=nLight?"rgba(30,44,64,0.30)":"rgba(0,0,0,0.45)";
      ctx.lineWidth=lw(Math.max(1,pixH/40)); ctx.stroke();
    }

    /* 해를 받는 옥상 모서리는 한 줄 밝게 — 3면 명암이 또렷해진다 */
    if(pixH>=14 && nd>0.22){
      ctx.beginPath(); ctx.moveTo(Q3.x,Q3.y); ctx.lineTo(Q2.x,Q2.y);
      ctx.strokeStyle="rgba(255,255,255,"+(0.34*nd).toFixed(3)+")";
      ctx.lineWidth=Math.max(0.6,pixH/64); ctx.stroke();
    }
    /* v273 · 대단지 아파트 — 발코니 세로 띠(3.4m 간격)로 세대 폭을 읽게 한다 */
    if(lmA && pixH>=34){
      var fw3=Math.hypot(Q1.x-Q0.x,Q1.y-Q0.y);
      var stepA=mid.k*3.4;
      if(fw3>16 && stepA>2.4){
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(Q0.x,Q0.y); ctx.lineTo(Q1.x,Q1.y);
        ctx.lineTo(Q2.x,Q2.y); ctx.lineTo(Q3.x,Q3.y); ctx.closePath(); ctx.clip();
        var segw=Math.abs(Q1.x-Q0.x);
        var nseg=Math.max(1,Math.round(segw/stepA));
        for(var bi=0;bi<nseg;bi++){
          if(bi%2===0) continue;
          var bx0=Q0.x+(Q1.x-Q0.x)*(bi/nseg);
          var bx1=Q0.x+(Q1.x-Q0.x)*((bi+1)/nseg);
          ctx.beginPath();
          ctx.moveTo(bx0,Q0.y); ctx.lineTo(bx1,Q1.y);
          ctx.lineTo(bx1,Q2.y); ctx.lineTo(bx0,Q3.y); ctx.closePath();
          ctx.fillStyle=nLight?"rgba(44,62,86,0.13)":"rgba(0,0,0,0.22)";
          ctx.fill();
        }
        /* 창호 유리 띠 — 발코니 창이 유리로 읽히게 */
        var gg=ctx.createLinearGradient(0,Q3.y,0,Q0.y);
        gg.addColorStop(0,nLight?"rgba(150,196,226,0.30)":"rgba(120,170,210,0.16)");
        gg.addColorStop(0.55,nLight?"rgba(120,170,210,0.10)":"rgba(80,130,175,0.06)");
        gg.addColorStop(1,nLight?"rgba(255,255,255,0.02)":"rgba(0,0,0,0)");
        ctx.fillStyle=gg;
        ctx.fillRect(Q0.x,Math.min(Q3.y,Q0.y),Math.abs(Q1.x-Q0.x),Math.abs(Q0.y-Q3.y));
        ctx.restore();
      }
    }
    /* v273 · 학교 교사동 — 저층의 긴 창 띠와 밝은 벽면이 읽히게 창호를 한 줄 더 */
    if(lmS && pixH>=26){
      var fw4=Math.hypot(Q1.x-Q0.x,Q1.y-Q0.y);
      if(fw4>12){
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(Q0.x,Q0.y); ctx.lineTo(Q1.x,Q1.y);
        ctx.lineTo(Q2.x,Q2.y); ctx.lineTo(Q3.x,Q3.y); ctx.closePath(); ctx.clip();
        var stpS=n.h/Math.max(2,Math.round(n.h/3.4));
        ctx.strokeStyle=nLight?"rgba(70,110,160,0.30)":"rgba(150,190,230,0.20)";
        ctx.lineWidth=Math.max(1.2,Math.min(3.4,pixH/26));
        for(var fy2=stpS*0.55;fy2<n.h-0.6;fy2+=stpS){
          var yPix2=pixH*(1-fy2/n.h);
          var yy2=Q0.y-yPix2;
          ctx.beginPath(); ctx.moveTo(Q0.x,yy2); ctx.lineTo(Q1.x,yy2); ctx.stroke();
        }
        ctx.restore();
      }
    }
  }
  /* v300 — 지붕은 위 코너 4점 투영을 그대로 쓴다(다시 투영하지 않는다) */
  var rq=NB_CT;
  if(rq[0].ok&&rq[1].ok&&rq[2].ok&&rq[3].ok){
    ctx.beginPath();
    ctx.moveTo(rq[0].x,rq[0].y); ctx.lineTo(rq[1].x,rq[1].y);
    ctx.lineTo(rq[2].x,rq[2].y); ctx.lineTo(rq[3].x,rq[3].y); ctx.closePath();
    var LDN=LAND[S.season]||LAND.spring;
    var ntBase=(S.theme==="dark")?mix(T2.t,[22,27,34],0.60):T2.t;
    var ntop=nfog(mix(ntBase,(S.theme==="dark")?[26,34,48]:[222,231,242],
                      (S.theme==="dark")?0.30:0.38),dist);
    if(LDN.snow>0 && S.theme==="light") ntop=mix(ntop,[246,249,252],LDN.snow*0.8);
    ctx.fillStyle=rgba(ntop); ctx.fill();
    /* v281 — 옥상 파라펫 테두리: 1m 안쪽 옥상면을 한 겹 더 그려 테두리가 서게 한다 */
    if(pixH>=15){
      var cIn=n._ci;
      if(!cIn) cIn=n._ci=wingCorners({x:n.x,z:n.z,w:Math.max(2,n.w-2.0),d:Math.max(2,n.d-2.0),rot:n.rot},0);
      /* v300 — 파라펫 안쪽 4점도 스크래치에 채운다(project() 로 객체를 만들지 않는다) */
      var iq=NB_IQ, ipOk=true;
      for(var pi2=0;pi2<4;pi2++){
        iq[pi2]=NBX[8+pi2];
        if(!projS(cIn[pi2][0],gy+H+0.05,cIn[pi2][1],iq[pi2])) ipOk=false;
      }
      if(ipOk){
        ctx.beginPath();
        ctx.moveTo(rq[0].x,rq[0].y); ctx.lineTo(rq[1].x,rq[1].y);
        ctx.lineTo(rq[2].x,rq[2].y); ctx.lineTo(rq[3].x,rq[3].y); ctx.closePath();
        ctx.moveTo(iq[0].x,iq[0].y); ctx.lineTo(iq[3].x,iq[3].y);
        ctx.lineTo(iq[2].x,iq[2].y); ctx.lineTo(iq[1].x,iq[1].y); ctx.closePath();
        ctx.fillStyle=rgba(mix(ntop,[255,255,255],nLight?0.20:0.06),0.96);
        ctx.fill("evenodd");
        ctx.beginPath();
        ctx.moveTo(iq[0].x,iq[0].y); ctx.lineTo(iq[1].x,iq[1].y);
        ctx.lineTo(iq[2].x,iq[2].y); ctx.lineTo(iq[3].x,iq[3].y); ctx.closePath();
        ctx.strokeStyle=nLight?"rgba(40,56,74,0.22)":"rgba(0,0,0,0.34)";
        ctx.lineWidth=0.7; ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(rq[0].x,rq[0].y); ctx.lineTo(rq[1].x,rq[1].y);
        ctx.lineTo(rq[2].x,rq[2].y); ctx.lineTo(rq[3].x,rq[3].y); ctx.closePath();
        ctx.strokeStyle=nLight?"rgba(255,255,255,0.55)":"rgba(255,255,255,0.10)";
        ctx.lineWidth=0.8; ctx.stroke();
      }
    }
    /* v300 — 옥상 난간: 가까운 건물은 옥상 테두리에 1.2m 난간(가로대 + 기둥)을 세운다.
       파라펫 테두리만으로는 옥상이 '칼로 자른 판'처럼 보였다(사용자: 주변이 실체감이 없다).
       기둥은 화면 7px 간격 — 작게 보일수록 자연히 성겨진다. */
    if(pixH>=54){
      var railFaces=0;
      var railC=nLight?"rgba(244,247,250,0.88)":"rgba(196,210,230,0.40)";
      var postC=nLight?"rgba(206,215,226,0.82)":"rgba(150,165,185,0.32)";
      var E2=EBX;
      ctx.strokeStyle=railC; ctx.lineWidth=lw(0.9);
      for(var rf=0;rf<4;rf++){
        var rj2=(rf+1)%4;
        var rmx=(cs[rf][0]+cs[rj2][0])/2, rmz=(cs[rf][1]+cs[rj2][1])/2;
        var rnx=rmx-n.x, rnz=rmz-n.z, rnl=Math.sqrt(rnx*rnx+rnz*rnz)||1; rnx/=rnl; rnz/=rnl;
        if((cam.x-rmx)*rnx+(cam.z-rmz)*rnz<=0) continue;
        if(railFaces>=2) break;            /* 보이는 면 중 앞선 두 면만(비용) */
        railFaces++;
        if(!vEdge(rq[rf],1.15,E2[0])||!vEdge(rq[rj2],1.15,E2[1])) continue;
        ctx.beginPath();
        ctx.moveTo(E2[0].x,E2[0].y); ctx.lineTo(E2[1].x,E2[1].y);
        ctx.stroke();
        var rwid=Math.abs(E2[1].x-E2[0].x)+Math.abs(E2[1].y-E2[0].y);
        var np=pixH>=72?clamp(Math.round(rwid/8),0,10):0;
        if(np>1){
          ctx.strokeStyle=postC; ctx.lineWidth=lw(0.8);
          ctx.beginPath();
          for(var pk=1;pk<np;pk++){
            var pt=pk/np;
            ctx.moveTo(rq[rf].x+(rq[rj2].x-rq[rf].x)*pt, rq[rf].y+(rq[rj2].y-rq[rf].y)*pt);
            ctx.lineTo(E2[0].x+(E2[1].x-E2[0].x)*pt, E2[0].y+(E2[1].y-E2[0].y)*pt);
          }
          ctx.stroke();
          ctx.strokeStyle=railC; ctx.lineWidth=lw(0.9);
        }
      }
    }
    /* v281 — 옥탑 물탱크·계단실 실루엣(가까운 건물만) */
    if(pixH>=42 && n._det){
      NDET++;
      var hh=((n.x*31+n.z*17)|0);
      var ox=(((hh%7)-3)*0.06)*n.w, oz=((((hh>>3)%7)-3)*0.06)*n.d;
      roofBox(n.x+ox,n.z+oz,n.w*0.24,n.d*0.20,n.rot,gy+H,
              Math.max(1.8,Math.min(3.4,n.h*0.06)),ntop,
              mix(ntop,[10,16,24],0.26));
    }
    /* v273 · 아파트 옥탑 코어(엘리베이터·계단실) — 직방 3D 같은 옥상 실루엣 */
    if(lmA && pixH>=40){
      var cw2=0.34, cd2=0.30, CH=Math.max(3.0,Math.min(4.2,n.h*0.035));
      var cc=[[n.x-n.w*cw2/2,n.z-n.d*cd2/2],[n.x+n.w*cw2/2,n.z-n.d*cd2/2],
              [n.x+n.w*cw2/2,n.z+n.d*cd2/2],[n.x-n.w*cw2/2,n.z+n.d*cd2/2]];
      var ctop=[], cbot=[], okC=true;
      for(var ci=0;ci<4;ci++){
        var pb2=project([cc[ci][0],gy+H,cc[ci][1]]), pt2=project([cc[ci][0],gy+H+CH,cc[ci][1]]);
        if(!pb2||!pt2){ okC=false; break; }
        cbot.push(pb2); ctop.push(pt2);
      }
      if(okC){
        ctx.beginPath();
        ctx.moveTo(cbot[0].x,cbot[0].y); ctx.lineTo(cbot[1].x,cbot[1].y);
        ctx.lineTo(ctop[1].x,ctop[1].y); ctx.lineTo(ctop[0].x,ctop[0].y); ctx.closePath();
        ctx.fillStyle=rgba(Math.round(ntop[0]*0.92),Math.round(ntop[1]*0.92),Math.round(ntop[2]*0.94),0.98);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(ctop[0].x,ctop[0].y); ctx.lineTo(ctop[1].x,ctop[1].y);
        ctx.lineTo(ctop[2].x,ctop[2].y); ctx.lineTo(ctop[3].x,ctop[3].y); ctx.closePath();
        ctx.fillStyle=rgba(mix(ntop,[255,255,255],S.theme==="light"?0.22:0.08));
        ctx.fill();
        ctx.strokeStyle=S.theme==="light"?"rgba(255,255,255,0.55)":"rgba(255,255,255,0.10)";
        ctx.lineWidth=0.7; ctx.stroke();
      }
    }
  }
}
/* ══════════════════════════════════════════════════════════════════
   v295 · 동 배지 — 직방 3D 단지투어처럼 옥상 꼭대기에 '고정'
   ────────────────────────────────────────────────────────────────
   v291~294 는 26개 카드가 서로 겹치지 않게 화면 오프셋을 탐색하고(LB_OFF)
   지시선을 그렸다. 그래서 회전할 때 카드가 앵커에서 이웃 자리로 옮겨 다니며
   튀었고, 카드와 동의 관계가 흐려졌다(사용자 2026-12-11 "동 표시가 직방 3D처럼
   안정적으로 보였으면 좋겠어").
   이제 카드는 매 프레임 동의 옥상 중심을 그대로 투영한 한 자리에만 앉는다.
     · 위치 = 투영점 − (배지 높이/2 + 4px). 회전·이동에서도 동과 한 몸처럼 움직인다.
     · 오프셋 탐색·지시선·앵커 점은 없다(카드가 이웃 자리로 튀지 않는다).
     · 겹침은 그리기 순서로 푼다 — 먼 동 먼저, 가까운 동 나중(앞 동의 카드가 위).
     · 화면 밖으로 나간 동의 카드는 끌어오지 않고 그리지 않는다(가장자리에 쌓이지 않게).
   규격은 모든 동이 같다: 어두운 반투명 카드 두 줄(`104동` / `29F`), 고른 동만 파란 카드
   + `세대 진입 ›` 말풍선.
   ══════════════════════════════════════════════════════════════════ */
var LBSM={}, LBT=0, LBDBG=[];
function drawLabels(){
  BADGES.length=0;
  if(!LABELS.length) return;
  var now=performance.now(), dt=clamp(now-(LBT||now-16.7),4,64); LBT=now;
  var selId=mainBox().id, items=[], i;
  /* v291 — 26개 동이 한 화면에 다 서도록 카드 규격을 조금 줄인다(두 줄 구성은 유지) */
  var many=LABELS.length>18;
  var fs=VW<340?7.8:(VW<380?8.5:(many?8.8:10.0));
  var f1="700 "+fs.toFixed(1)+"px -apple-system,system-ui,sans-serif";
  var f2="600 "+(fs*0.92).toFixed(1)+"px -apple-system,system-ui,sans-serif";
  var fade=1-Math.exp(-dt/120);
  var padX=many?7.4:9.4;
  for(i=0;i<LABELS.length;i++){
    var L=LABELS[i], b=L.b, id=b.id;
    var sm=LBSM[id]||(LBSM[id]={a:0});
    /* 동의 옥상 꼭대기 중심을 그대로 투영한다 — 카메라 뒤·근평면 안쪽이면 오늘은 그리지 않는다 */
    var pr=project([b.x, b.gy+b.H+0.6, b.z]);
    if(!pr){ sm.a=0; continue; }
    sm.a+=fade*(1-sm.a); if(sm.a>0.995) sm.a=1;
    var sel=(id===selId), d=dongOfWing(b);
    var l1=b.short+"동", l2=(sel?unitFloor():b.f)+"F";
    ctx.font=f1; var w1=ctx.measureText(l1).width;
    ctx.font=f2; var w2=ctx.measureText(l2).width;
    items.push({b:b, x:pr.x, y:pr.y, sel:sel, a:sm.a, l1:l1, l2:l2, d:(d?d.id:-1),
                rw:(L.rw||0),
                w:Math.round(Math.max(w1,w2)+padX*2),
                h:Math.round(fs*1.96+(many?5.6:7.8))});
  }
  /* ── 자리 정하기(가까운 동부터) ────────────────────────────────
     가까운 동의 카드는 옥상 자리에 그대로 두고, 겹치는 먼 동의 카드만 카드 한 장
     높이(±1, ±2장) 안에서만 비켜 세운다. 후보가 다섯 개뿐이라 회전해도 카드가
     이웃 자리로 멀리 튀지 않는다(직방 3D 단지투어도 옥상 위에서 한두 칸만 밀린다). */
  items.sort(function(a,b){
    if(a.sel!==b.sel) return a.sel?-1:1;      /* 고른 동이 늘 제 옥상 자리를 먼저 차지한다 */
    return (a.b._d2||0)-(b.b._d2||0);
  });
  var gap=4, fading=false, placed=[], balBox=null;
  var CAND=[0,-1.06,1.06,-2.12,2.12];
  /* v300 — 세로로만 비키던 카드를 옥상 폭 안에서 살짝 좌우로도 비킨다.
     전체화면 첫 구도에서 `116동/101동`, `203동/201동` 처럼 이웃 동 카드가 살짝
     겹쳐 글씨가 붙어 보이던 것을, 카드가 동의 옥상 범위를 벗어나지 않는 선에서
     좌우 한 칸(최대 0.46 옥상폭) 옮겨 시인성을 살린다. 먼저 세로, 그다음 좌우. */
  var CANDX=[0,-0.42,0.42,-0.80,0.80,-1.15,1.15];
  /* v298 — 말풍선 자리를 피해도 모자란 때만 한 단계 더(±2.65·±3.18장) 물러난다.
     기본은 v295 그대로 ±1·±2장 — 말풍선을 가리는 배지만 예외로 조금 더 비킨다. */
  var CAND2=[-2.65,2.65,-3.18,3.18];
  function hitsBox(K,x,y,w,h){
    return Math.abs(K.x-x)<(K.w+w)/2+1.5 && Math.abs(K.y-y)<(K.h+h)/2+1.5;
  }
  function overlaps(x,y,w,h){
    for(var q=0;q<placed.length;q++){
      var K=placed[q];
      if(Math.abs(K.x-x)<(K.w+w)/2+1.5 && Math.abs(K.y-y)<(K.h+h)/2+1.5) return true;
    }
    return false;
  }
  for(i=0;i<items.length;i++){
    var Q=items[i];
    Q.bx=Q.x; Q.by=Q.y-Q.h/2-gap;
    if(!Q.sel){   /* 고른 동은 언제나 제 옥상 자리 */
      /* 옥상 폭의 절반까지, 옥상이 카드보다 좁으면 카드 반 폭까지 */
      var maxDx=clamp(Math.max((Q.rw||0)*0.50, Q.w*0.55), 0, Q.w*1.40);
      var got=false;
      for(var xi=0;xi<CANDX.length && !got;xi++){
        var ddx=CANDX[xi]*Q.w;
        if(Math.abs(ddx)>maxDx+0.01) continue;
        for(var ci=0;ci<CAND.length;ci++){
          var yy=Q.by+CAND[ci]*Q.h, xx=Q.bx+ddx;
          if(yy-Q.h/2<-2||yy+Q.h/2>VH+2) continue;
          if(xx-Q.w/2<-2||xx+Q.w/2>VW+2) continue;
          if(!overlaps(xx,yy,Q.w,Q.h)){ Q.by=yy; Q.bx=xx; got=true; break; }
        }
      }
      /* v300 — 위·아래 2장 안에서도 자리가 없으면 한 줄 더(±2.65·±3.18장).
         기본 자리는 그대로 두고 '정말 겹치는 카드'만 마지막 수단으로 멀리 비킨다. */
      if(!got && !Q.sel){
        for(var xj=0;xj<3 && !got;xj++){
          var ddx2=CANDX[xj]*Q.w;
          if(Math.abs(ddx2)>maxDx+0.01) continue;
          for(var yj=0;yj<CAND2.length;yj++){
            var yy2=Q.by+CAND2[yj]*Q.h, xx2=Q.bx+ddx2;
            if(yy2-Q.h/2<-2||yy2+Q.h/2>VH+2) continue;
            if(xx2-Q.w/2<-2||xx2+Q.w/2>VW+2) continue;
            if(!overlaps(xx2,yy2,Q.w,Q.h) && (!balBox||!hitsBox(balBox,xx2,yy2,Q.w,Q.h))){
              Q.bx=xx2; Q.by=yy2; got=true; break;
            }
          }
        }
      }
      /* 고른 동의 말풍선을 가릴 자리밖에 없으면 한 단계 더 비켜 선다 */
      if(balBox && hitsBox(balBox,Q.bx,Q.by,Q.w,Q.h)){
        for(var cj=0;cj<CAND2.length;cj++){
          var y2=Q.y-Q.h/2-gap+CAND2[cj]*Q.h;
          if(y2-Q.h/2<-2||y2+Q.h/2>VH+2) continue;
          if(!overlaps(Q.bx,y2,Q.w,Q.h) && !hitsBox(balBox,Q.bx,y2,Q.w,Q.h)){ Q.by=y2; break; }
        }
      }
    }
    placed.push({x:Q.bx,y:Q.by,w:Q.w,h:Q.h});
    /* 고른 동의 `세대 진입` 말풍선 자리도 비워 둔다 — 다른 카드가 그 위에 걸치지 않게 */
    if(Q.sel){
      balBox={x:Q.bx,y:Q.by+Q.h/2+11,w:64,h:17};
      placed.push(balBox);
    }
  }
  /* 먼 동부터 그린다 — 가까운 동의 카드가 앞에 와서 겹침이 자연스럽다 */
  items.sort(function(a,b){ return (b.b._d2||0)-(a.b._d2||0); });
  for(i=0;i<items.length;i++){
    var O=items[i];
    if(O.a<0.14) continue;
    var bx=O.bx, by=O.by;
    if(bx-O.w/2<-2||bx+O.w/2>VW+2||by-O.h/2<-2||by+O.h/2>VH+2) continue;
    drawBadge({x:bx,y:by,w:O.w,h:O.h,sel:O.sel,l1:O.l1,l2:O.l2,fs:fs,alpha:O.a});
    BADGES.push({x:bx,y:by,w:O.w,h:O.h,d:O.d,kind:"badge"});
    if(O.sel){
      var ex=bx, ey=by+O.h/2+11, ew=64, eh=17;
      var bubble=S.theme==="dark"?"rgba(246,248,251,.97)":"rgba(255,255,255,.97)";
      ctx.save(); ctx.globalAlpha=O.a;
      ctx.shadowColor="rgba(10,24,48,.22)"; ctx.shadowBlur=8; ctx.shadowOffsetY=2;
      roundRect(ctx,ex-ew/2,ey-eh/2,ew,eh,eh/2); ctx.fillStyle=bubble; ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(ex-4.0,ey-eh/2+0.4); ctx.lineTo(ex+4.0,ey-eh/2+0.4); ctx.lineTo(ex,ey-eh/2-4.2);
      ctx.closePath(); ctx.fillStyle=bubble; ctx.fill();
      ctx.font="700 8.6px -apple-system,system-ui,sans-serif";
      ctx.textAlign="center"; ctx.textBaseline="middle";
      ctx.fillStyle=S.theme==="dark"?"#0A84FF":"#0B72F0";
      ctx.globalAlpha=O.a;
      ctx.fillText("세대 진입 ›",ex,ey+0.5);
      ctx.globalAlpha=1;
      BADGES.push({x:ex,y:ey,w:ew,h:eh,d:O.d,kind:"enter"});
    }
    if(O.a<0.98) fading=true;
    if(window.__LBDBG) LBDBG.push({id:O.b.id,x:+bx.toFixed(1),y:+by.toFixed(1),w:O.w,h:O.h,a:+O.a.toFixed(2)});
  }
  /* 카드가 다 떠오를 때까지(투명도 감쇠) 몇 프레임 더 그린다 */
  if(fading && !LBSM._q){
    LBSM._q=1;
    /* v307 — 카메라가 그대로여도 배지 투명도가 오르는 중이면 다시 그려야 한다 */
    ovInvalidate();
    requestAnimationFrame(function(){ LBSM._q=0; try{ draw(); }catch(e){} });
  }
}
function labelBoxesHit(list,x,y,w,h,pad){
  var p=pad||0;
  for(var i=0;i<list.length;i++){
    var P=list[i];
    if(Math.abs(P.x-x)<(P.w+w)/2+p && Math.abs(P.y-y)<(P.h+h)/2+p) return true;
  }
  return false;
}
function drawBadge(O){
  /* v294 — 배지 글씨·테두리를 기기 픽셀 격자에 붙인다(반픽셀에 걸려 번지는 것을 막는다) */
  var x=snapPx(O.x), y=snapPx(O.y), w=snapPx(O.w), h=snapPx(O.h);
  var sel=O.sel, fs=O.fs, r=5.6;
  var light=S.theme==="light";
  ctx.save();
  ctx.globalAlpha=(O.alpha===undefined?1:O.alpha);
  ctx.save();
  ctx.shadowColor=sel?"rgba(8,74,168,.42)":"rgba(4,8,16,.40)";
  ctx.shadowBlur=sel?9:6; ctx.shadowOffsetY=2;
  roundRect(ctx,x-w/2,y-h/2,w,h,r);
  if(sel){
    /* 선택한 동만 선명한 파란색으로 — 26개가 모두 떠 있어도 한눈에 구분된다 */
    var g=ctx.createLinearGradient(0,y-h/2,0,y+h/2);
    g.addColorStop(0,"#3FA2FF"); g.addColorStop(1,"#0B6DE8");
    ctx.fillStyle=g;
  }else{
    /* v291 — 반투명 배지: 뒤 건물·조경이 비쳐 보이게(카드가 시야를 막지 않는다) */
    var g2=ctx.createLinearGradient(0,y-h/2,0,y+h/2);
    if(light){ g2.addColorStop(0,"rgba(24,31,44,.42)"); g2.addColorStop(1,"rgba(8,12,20,.54)"); }
    else    { g2.addColorStop(0,"rgba(42,50,64,.40)"); g2.addColorStop(1,"rgba(12,16,24,.50)"); }
    ctx.fillStyle=g2;
  }
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle=sel?"rgba(255,255,255,.66)":(light?"rgba(255,255,255,.34)":"rgba(255,255,255,.22)");
  ctx.lineWidth=lw(1); ctx.stroke();
  if(!sel){
    ctx.beginPath();
    ctx.moveTo(x-w/2+r,y-h/2+1.1); ctx.lineTo(x+w/2-r,y-h/2+1.1);
    ctx.strokeStyle="rgba(255,255,255,.20)"; ctx.lineWidth=lw(1); ctx.stroke();
  }
  /* v298 — 글자 기준선도 기기 픽셀에 붙인다(세로 반픽셀에서 글자가 번지는 것을 막는다) */
  ctx.textAlign="center"; ctx.textBaseline="middle";
  fs=Math.round(fs*DPR)/DPR;
  ctx.font="700 "+fs.toFixed(1)+"px -apple-system,system-ui,sans-serif";
  ctx.fillStyle="#fff";
  ctx.fillText(O.l1,x,snapPx(y-fs*0.46));
  ctx.font="600 "+(fs*0.94).toFixed(1)+"px -apple-system,system-ui,sans-serif";
  ctx.fillStyle=sel?"rgba(255,255,255,.96)":"rgba(228,238,250,.86)";
  ctx.fillText(O.l2,x,snapPx(y+fs*0.54));
  ctx.restore();
}

function dongOfWing(b){
  if(b._d!==undefined&&b._d!==null) return b._d;
  for(var i=0;i<D.length;i++){
    if(D[i].blk===b.blk&&D[i].name===b.name){ b._d=D[i]; b._di=i; return D[i]; }
  }
  b._d=null; return null;
}
/* ══════════════════════════════════════════════════════════════════
   v267 · 옆 구역(서금사6구역) 라벨 + 탭 판정
   · 우리 동 배지(어두운 회색·파란 알약)와 색을 가른 앰버 알약.
   · 자리 우선순위는 우리 배지·`세대 진입` 말풍선이 먼저 — 6구역 라벨이 비켜 간다.
   · 줌이 멀면 `서금사6구역`, 가까우면 `서금사6구역 · 2,543세대`.
   ══════════════════════════════════════════════════════════════════ */
var Z6_HIT=[], Z6_SCREEN=null;
/* 라벨이 비켜 줄 화면 UI(헤드업·거리·뷰·줌·나침반) — resize 때 한 번만 잰다 */
var UIBOX=[];
function collectUIBOX(){
  UIBOX.length=0;
  if(!el.viz||!cv) return;
  var rc=cv.getBoundingClientRect();
  /* v291 — 하단 유리 독(계절·시간)도 배지가 비켜 갈 자리로 잰다 */
  var qs=[".ctlbar",".zoomctl",".compass","[data-s3=\"time\"]"];
  for(var i=0;i<qs.length;i++){
    var e=el.viz.querySelector(qs[i]);
    if(!e) continue;
    var r=e.getBoundingClientRect();
    if(r.width<2||r.height<2) continue;
    if(r.bottom<rc.top+2||r.top>rc.bottom-2) continue;   /* 캔버스 밖(카드 모드의 독)은 건너뛴다 */
    UIBOX.push({x:r.x-rc.x+r.width/2, y:r.y-rc.y+r.height/2, w:r.width, h:r.height});
  }
}
function boxHits(list,x,y,w,h,pad){
  var p=pad||0;
  for(var i=0;i<list.length;i++){
    var B=list[i];
    if(Math.abs(B.x-x)<(B.w+w)/2+p && Math.abs(B.y-y)<(B.h+h)/2+p) return true;
  }
  return false;
}
/* 라벨 자리 — 6구역 안쪽 점들을 훑어 (화면에서 중심에 가깝고 덜 띄운) 자리를 고른다 */
/* ══════════════════════════════════════════════════════════════════
   v273 · 주변 실사 시설 미니 라벨 — 학교 · 병원 · 대단지 아파트
     · 작고 반투명한 한 줄 칩. 동 배지·화면 UI·다른 라벨과 겹치면 비켜 서고, 자리가 없으면 뺀다.
     · 가까운 것부터, 화면에 담기는 개수만(최대 11개). 창가(실내) 뷰에서는 그리지 않는다.
   ══════════════════════════════════════════════════════════════════ */
function drawLandmarkLabels(){
  if(S.mode==="window") return;
  var light=S.theme==="light";
  var cands=[], i;
  for(i=0;i<LMS.length;i++){
    var sc=LMS[i];
    var d=Math.hypot(sc.x-cam.x, sc.z-cam.z);
    if(d>980) continue;
    var pr=project([sc.x, groundAt(sc.x,sc.z)+sc.h+5, sc.z]);
    if(!pr) continue;
    if(pr.x<-40||pr.x>VW+40||pr.y<-40||pr.y>VH+40) continue;
    cands.push({x:pr.x, y:pr.y, t:sc.n, k:"s", d:d, fs:clamp(pr.k*7.5,8.2,10.4)});
  }
  for(i=0;i<LMA.length;i++){
    var ap=LMA[i];
    if(!ap.tag||!ap.x) continue;
    var da=Math.hypot(ap.x-cam.x, ap.z-cam.z);
    if(da>900) continue;
    var pa=project([ap.x, groundAt(ap.x,ap.z)+(ap.h||15)*2.85+6, ap.z]);
    if(!pa) continue;
    if(pa.x<-40||pa.x>VW+40||pa.y<-40||pa.y>VH+40) continue;
    cands.push({x:pa.x, y:pa.y, t:ap.n, sub:(ap.h?ap.h+"층 · ":"")+ap.tag+"개동", k:"a", d:da+40,
                fs:clamp(pa.k*7.2,8.2,10.0)});
  }
  for(i=0;i<LMH.length;i++){
    var hp=LMH[i];
    if(!hp.big) continue;                   /* 의원·한의원은 이름표를 띄우지 않는다(너무 많다) */
    var dh=Math.hypot(hp.bx-cam.x, hp.bz-cam.z);
    if(dh>900) continue;
    var ph=project([hp.bx, groundAt(hp.bx,hp.bz)+hp.bh+5, hp.bz]);
    if(!ph) continue;
    if(ph.x<-40||ph.x>VW+40||ph.y<-40||ph.y>VH+40) continue;
    cands.push({x:ph.x, y:ph.y, t:hp.n, k:"h", d:dh+20, fs:clamp(ph.k*7.2,8.2,10.0)});
  }
  if(!cands.length) return;
  cands.sort(function(a,b){ return a.d-b.d; });
  var blocks=BADGES.concat(UIBOX), placed=[], shown=0;
  for(i=0;i<cands.length && shown<11;i++){
    var c=cands[i];
    ctx.font="800 "+c.fs.toFixed(1)+"px -apple-system,system-ui,sans-serif";
    var wt=ctx.measureText(c.t).width;
    var w2=0;
    if(c.sub){
      ctx.font="700 "+(c.fs*0.84).toFixed(1)+"px -apple-system,system-ui,sans-serif";
      w2=ctx.measureText(c.sub).width+4;
    }
    var icon=(c.k==="h")?11:(c.k==="s"?5:0);
    var w=Math.ceil(Math.max(wt,w2)+icon+13), h=Math.round(c.fs+8);
    /* v300 — 이름표도 기기 픽셀 격자에 맞춘다(반 픽셀에 걸린 테두리·글씨가 번지지 않게) */
    c.x=snapPx(Math.round(c.x)); c.y=snapPx(Math.round(c.y));
    if(c.x-w/2<4||c.x+w/2>VW-4||c.y-h/2<4||c.y+h/2>VH-4) continue;
    if(boxHits(blocks,c.x,c.y,w,h,3)) continue;
    placed.push({x:c.x,y:c.y,w:w,h:h});
    /* 칩 */
    ctx.save();
    ctx.shadowColor=light?"rgba(20,30,45,.18)":"rgba(0,0,0,.5)";
    ctx.shadowBlur=5; ctx.shadowOffsetY=1.5;
    roundRect(ctx,c.x-w/2,c.y-h/2,w,h,h/2);
    if(c.k==="h") ctx.fillStyle=light?"rgba(255,255,255,.90)":"rgba(28,32,40,.86)";
    else if(c.k==="s") ctx.fillStyle=light?"rgba(247,251,246,.90)":"rgba(26,34,30,.84)";
    else ctx.fillStyle=light?"rgba(255,255,255,.88)":"rgba(26,30,38,.84)";
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle=light?"rgba(120,130,145,.35)":"rgba(255,255,255,.20)";
    ctx.lineWidth=lw(0.8); ctx.stroke();
    var x0=snapPx(c.x-w/2+6);
    if(c.k==="h"){
      ctx.fillStyle="#E8453C";
      ctx.fillRect(x0-0.5,c.y-3.2,6.4,2.1);
      ctx.fillRect(x0+1.65,c.y-4.9,2.1,6.4);
      x0+=11;
    }else if(c.k==="s"){
      ctx.beginPath(); ctx.arc(x0+2.2,c.y,2.2,0,Math.PI*2);
      ctx.fillStyle=light?"#3E8E4E":"#7BD08A"; ctx.fill();
      x0+=5+5;
    }
    ctx.textAlign="left"; ctx.textBaseline="middle";
    ctx.font="800 "+c.fs.toFixed(1)+"px -apple-system,system-ui,sans-serif";
    ctx.fillStyle=c.k==="h"?(light?"#9C2620":"#FF9A93"):(light?"#232A33":"#E9EEF6");
    ctx.fillText(c.t,x0,snapPx(c.y+(c.sub?-c.fs*0.22:0.4)));
    if(c.sub){
      ctx.font="700 "+(c.fs*0.84).toFixed(1)+"px -apple-system,system-ui,sans-serif";
      ctx.fillStyle=light?"rgba(90,100,112,.95)":"rgba(196,206,220,.85)";
      ctx.fillText(c.sub,x0,snapPx(c.y+c.fs*0.72));
    }
    shown++;
  }
}

function z6Anchors(){
  var out=[], i, j;
  for(i=0;i<=6;i++){
    for(j=0;j<=3;j++){
      var x=Z6_CENTER[0]+(i-3)*60, z=Z6_CENTER[1]+(j-1.5)*40;
      if(!inPoly(Z6,x,z)) continue;
      out.push([x,z]);
    }
  }
  return out;
}
/* v268 — 6구역 동 매스. 우리 동(회색·파랑)과 구분되게 옅은 슬레이트/베이지, 낮은 채도,
   지붕은 옅은 사선 해치('계획' 느낌). 동 이름 배지는 달지 않는다. */
function z6tone(key,nd,occluded){
  var light=S.theme==="light";
  var base={
    side: light?[184,180,168]:[52,54,58],
    lit:  light?[203,199,187]:[64,67,72],
    roof: light?[172,168,157]:[60,63,68],
    edge: light?[126,123,113]:[36,38,42]
  }[key];
  var LM=LGT;
  var lv=clamp(LM.amb*(0.40+0.30*nd)+LM.dir*Math.pow(nd,0.85)*0.80,0,1);
  /* v300 — 그늘면을 조금 더 가라앉혀 5구역(실제 동)과 6구역(계획 매스)의 입체 대비를 준다 */
  var c=mix(mix(base,[32,38,52],0.62),base,lv);
  if(LM.warm>0.02) c=mix(c,LM.warmCol,LM.warm*0.14*nd);
  if(occluded) c=mix(c,[142,142,142],0.16+0.10*LM.dir);
  return c;
}
function drawZone6Mass(m,sun){
  var gy=m.gy, H=m.H;
  var mid=project([m.x,gy+H*0.5,m.z]);
  if(!mid) return;
  var pixH=mid.k*H;
  if(pixH<2.2) return;
  if(pixH<20 && (mid.x<-90||mid.x>VW+90||mid.y<-90||mid.y>VH+90)) return;
  var cs=wingCorners(m,0);
  var light=S.theme==="light";
  var sd=sunVecNow(sun);
  /* 접지 그림자 */
  if(pixH>=22){
    var pb=project([m.x,gy+0.2,m.z]);
    if(pb){
      ctx.beginPath();
      ell(ctx,pb.x,pb.y,Math.max(2,mid.k*m.w*0.60),Math.max(1.2,mid.k*m.w*0.22),0,0,Math.PI*2);
      ctx.fillStyle=light?"rgba(40,55,80,0.09)":"rgba(0,0,0,0.30)";
      ctx.fill();
    }
  }
  var occ=false;
  if(sun.alt>1){
    var ok=CACHE.occ[m.id];
    if(ok===undefined){
      ok=false;
      for(var i=0;i<B.length;i++){ if(hitBox(m.x,gy+H*0.55,m.z,sd.x,sd.y,sd.z,B[i])!==null){ok=true;break;} }
      CACHE.occ[m.id]=ok;
    }
    occ=ok;
  }
  var faces=[];
  for(var f=0;f<4;f++){
    var p0=cs[f], p1=cs[(f+1)%4];
    var mx=(p0[0]+p1[0])/2, mz=(p0[1]+p1[1])/2;
    var nx=mx-m.x, nz=mz-m.z, nl=Math.sqrt(nx*nx+nz*nz)||1; nx/=nl; nz/=nl;
    if((cam.x-mx)*nx+(cam.z-mz)*nz<=0) continue;
    var q=[project([p0[0],gy,p0[1]]),project([p1[0],gy,p1[1]]),
           project([p1[0],gy+H,p1[1]]),project([p0[0],gy+H,p0[1]])];
    if(!q[0]||!q[1]||!q[2]||!q[3]) continue;
    faces.push({q:q,n:[nx,0,nz],p0:p0,p1:p1});
  }
  var dist=Math.hypot(m.x-cam.x,m.z-cam.z);
  var shListZ=[];
  for(var k=0;k<faces.length;k++){
    var F=faces[k];
    var nd=Math.max(0,F.n[0]*sd.x+F.n[2]*sd.z);
    var col=z6tone(nd>0.15?"lit":"side", Math.pow(nd,0.75), occ);
    col=nfog(col,dist*0.48);
    ctx.beginPath();
    ctx.moveTo(F.q[0].x,F.q[0].y); ctx.lineTo(F.q[1].x,F.q[1].y);
    ctx.lineTo(F.q[2].x,F.q[2].y); ctx.lineTo(F.q[3].x,F.q[3].y); ctx.closePath();
    ctx.fillStyle=rgba(col,0.96); ctx.fill();
    if(pixH>24){
      /* 옅은 층선 — 우리 동보다 흐리게.
         v300 — 층마다 4점을 project() 하고 면을 clip() 하던 것을 vEdge 계산으로 바꿨다
         (계획 매스 20개동 × 30층의 투영·클리핑이 프레임에서 가장 비싼 축이었다). */
      ctx.strokeStyle=light?"rgba(132,134,132,0.30)":"rgba(150,160,175,0.16)";
      ctx.lineWidth=lw(0.8);
      var step=Math.max(3,Math.round(m.f/Math.max(4,pixH/14)));
      var EZ=EBX;
      ctx.beginPath();
      for(var fl=step;fl<m.f;fl+=step){
        if(!vEdge(F.q[0],fl*FLOOR_H,EZ[0])||!vEdge(F.q[1],fl*FLOOR_H,EZ[1])) continue;
        ctx.moveTo(EZ[0].x,EZ[0].y); ctx.lineTo(EZ[1].x,EZ[1].y);
      }
      ctx.stroke();
      /* v298 — 세대 세로 이음매: 가로 층선만으로는 밋밋한 판이었다. 8m 간격의
         세로줄을 넣어 6구역 매스도 '세대가 나뉜 건물'로 읽히게 한다. */
      var fwz=Math.hypot(F.q[1].x-F.q[0].x,F.q[1].y-F.q[0].y);
      if(fwz>34 && mid.k>0.9){
        ctx.strokeStyle=light?"rgba(132,134,132,0.20)":"rgba(150,160,175,0.10)";
        ctx.lineWidth=lw(0.7);
        var nvz=clamp(Math.round(fwz/Math.max(6,mid.k*8)),2,10);
        ctx.beginPath();
        for(var vz=1;vz<nvz;vz++){
          var tz=vz/nvz;
          ctx.moveTo(F.q[0].x+(F.q[1].x-F.q[0].x)*tz, F.q[0].y+(F.q[1].y-F.q[0].y)*tz);
          ctx.lineTo(F.q[3].x+(F.q[2].x-F.q[3].x)*tz, F.q[3].y+(F.q[2].y-F.q[3].y)*tz);
        }
        ctx.stroke();
      }
    }
    ctx.strokeStyle=light?"rgba(118,115,105,0.70)":"rgba(0,0,0,0.42)";
    ctx.lineWidth=0.8; ctx.stroke();
    /* v295 — 발치 접지 음영 띠(계획 매스도 땅에 닿게) */
    if(pixH>=18){
      var hbz=Math.max(1.1,Math.min(pixH*0.11,8));
      ctx.beginPath();
      ctx.moveTo(F.q[0].x,F.q[0].y); ctx.lineTo(F.q[1].x,F.q[1].y);
      ctx.lineTo(F.q[1].x,F.q[1].y-hbz); ctx.lineTo(F.q[0].x,F.q[0].y-hbz);
      ctx.closePath();
      ctx.fillStyle=light?"rgba(58,62,74,0.12)":"rgba(0,0,0,0.28)";
      ctx.fill();
    }
    /* v275 — 6구역 매스 벽에도 우리 동(과 높은 주변 건물)의 그림자를 드리운다 */
    var ndZ=F.n[0]*sd.x+F.n[2]*sd.z;
    if(sun.alt>1.5&&ndZ>0.06&&pixH>12){
      var shz=faceShadow(m,k,gy,H,F.p0,F.p1,F.n[0],F.n[2],sd);
      if(shz) shListZ.push(shz);
    }
  }
  if(shListZ.length) fillFaceShadows(shListZ,[150,148,140],S.theme==="light"?0.22:0.34);
  /* 지붕 + 옅은 사선 해치 */
  var rq=[project([cs[0][0],gy+H,cs[0][1]]),project([cs[1][0],gy+H,cs[1][1]]),
          project([cs[2][0],gy+H,cs[2][1]]),project([cs[3][0],gy+H,cs[3][1]])];
  if(rq[0]&&rq[1]&&rq[2]&&rq[3]){
    var rc=nfog(z6tone("roof",clamp(sd.y*0.5,0,1),occ),dist*0.48);
    ctx.beginPath();
    ctx.moveTo(rq[0].x,rq[0].y); ctx.lineTo(rq[1].x,rq[1].y);
    ctx.lineTo(rq[2].x,rq[2].y); ctx.lineTo(rq[3].x,rq[3].y); ctx.closePath();
    ctx.fillStyle=rgba(rc); ctx.fill();
    var rw=Math.abs(rq[1].x-rq[0].x);
    if(rw>26){
      ctx.save(); ctx.clip();
      ctx.strokeStyle=light?"rgba(150,148,140,0.20)":"rgba(150,160,175,0.12)";
      ctx.lineWidth=0.7;
      for(var d0=-VH;d0<VW+VH;d0+=9){
        ctx.beginPath(); ctx.moveTo(rq[0].x+d0,rq[0].y-40); ctx.lineTo(rq[0].x+d0+ (rq[2].y-rq[0].y+80),rq[2].y+40); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.strokeStyle=light?"rgba(255,255,255,0.55)":"rgba(255,255,255,0.08)";
    ctx.lineWidth=0.7; ctx.stroke();
    /* v298 — 옥상 파라펫 안쪽 테두리 한 줄(계획 매스도 지붕에 두께가 생긴다) */
    if(pixH>=30){
      var iqz=wingCorners({x:m.x,z:m.z,w:Math.max(2,m.w-2.0),d:Math.max(2,m.d-2.0),rot:m.rot,gy:gy},0);
      var ip=[project([iqz[0][0],gy+H+0.02,iqz[0][1]]),project([iqz[1][0],gy+H+0.02,iqz[1][1]]),
              project([iqz[2][0],gy+H+0.02,iqz[2][1]]),project([iqz[3][0],gy+H+0.02,iqz[3][1]])];
      if(ip[0]&&ip[1]&&ip[2]&&ip[3]){
        ctx.beginPath();
        ctx.moveTo(ip[0].x,ip[0].y); ctx.lineTo(ip[1].x,ip[1].y);
        ctx.lineTo(ip[2].x,ip[2].y); ctx.lineTo(ip[3].x,ip[3].y); ctx.closePath();
        ctx.strokeStyle=light?"rgba(120,118,108,0.28)":"rgba(0,0,0,0.30)";
        ctx.lineWidth=0.8; ctx.stroke();
      }
    }
  }
}
function updateZone6Hit(){
  /* v273 — 사용자 요청: 화면 위 큰 주황 `서금사6구역` 배지 글씨를 완전히 뺀다.
     6구역 경계·동 매스(주변 맥락)는 그대로 두고, 탭 영역만 남겨 6구역 요약 시트를
     계속 열 수 있게 한다(글씨 없는 영역 판정). */
  Z6_HIT.length=0; Z6_SCREEN=null;
  if(S.mode==="window") return;
  var sp=[], all=true, i;
  for(i=0;i<Z6.length;i++){
    var pr0=project([Z6[i][0],hgt(Z6[i][0],Z6[i][1])+0.3,Z6[i][1]]);
    if(!pr0){ all=false; break; }
    sp.push([pr0.x,pr0.y]);
  }
  if(all) Z6_SCREEN=sp;
}
function toggleZone6(){
  if(!R.host) return;
  if(R.host.classList.contains("s3-fs")) setZone6(!R.host.classList.contains("z6-open"));
  else setZone6(!R.host.classList.contains("z6-inline"));
}
function drawSunPath(sun,withLabels){
  var R=S.mode==="window"?520:1500;
  var cx=S.mode==="window"?cam.x:TARGET.x, cz=S.mode==="window"?cam.z:TARGET.z;
  var cy=S.mode==="window"?cam.y:TARGET.y;
  var pts=[],i;
  for(var t=240;t<=1230;t+=5){
    var q=sunAt(t);
    if(q.alt<-1) continue;
    var v=sunVec(q.alt,q.az);
    var pr=project([cx+v.x*R,cy+v.y*R,cz+v.z*R]);
    if(pr) pts.push({p:pr,t:t});
  }
  if(pts.length<2) return;
  ctx.save();
  ctx.setLineDash([4,6]); ctx.lineWidth=S.mode==="window"?1.6:1.1;
  ctx.strokeStyle=S.theme==="light"?"rgba(255,168,58,0.55)":"rgba(255,190,110,0.5)";
  ctx.beginPath();
  for(i=0;i<pts.length;i++){ if(i===0) ctx.moveTo(pts[i].p.x,pts[i].p.y); else ctx.lineTo(pts[i].p.x,pts[i].p.y); }
  ctx.stroke();
  ctx.restore();
  /* v269 — 일출·일몰 자리에 작은 표시와 글자 */
  var sp=daySpan();
  for(var se=0;se<2;se++){
    var tm=se?sp.set:sp.rise, q3=sunAt(tm);
    if(q3.alt<-2) continue;
    var v3=sunVec(Math.max(q3.alt,0.4),q3.az);
    var p3=project([cx+v3.x*R,cy+v3.y*R,cz+v3.z*R]);
    if(!p3) continue;
    ctx.beginPath(); ctx.arc(p3.x,p3.y,2.6,0,Math.PI*2);
    ctx.fillStyle="rgba(255,168,58,0.85)"; ctx.fill();
    ctx.font="700 8px -apple-system,system-ui,sans-serif";
    ctx.textAlign="center"; ctx.textBaseline="bottom";
    ctx.lineWidth=2.4;
    ctx.strokeStyle=S.theme==="light"?"rgba(255,255,255,0.9)":"rgba(0,0,0,0.6)";
    var lab2=se?"일몰":"일출";
    ctx.strokeText(lab2,p3.x,p3.y-4);
    ctx.fillStyle=S.theme==="light"?"rgba(180,96,20,0.9)":"rgba(255,196,120,0.9)";
    ctx.fillText(lab2,p3.x,p3.y-4);
  }
  /* v317 — 직방처럼 시간대별 해 위치에 '07:00' 점·라벨. 2시간 간격(06·08·10·12·14·16·18),
     화면에서 서로 30px 안으로 붙으면 뒤엣것을 건너뛰어 빽빽하지 않게. */
  var placed=[];
  for(var h=6;h<=18;h+=2){
    var q2=sunAt(h*60);
    if(q2.alt<1) continue;
    var v2=sunVec(q2.alt,q2.az);
    var p2=project([cx+v2.x*R,cy+v2.y*R,cz+v2.z*R]);
    if(!p2) continue;
    var near=false, pj;
    for(pj=0;pj<placed.length;pj++){
      if(Math.hypot(placed[pj].x-p2.x,placed[pj].y-p2.y)<30){ near=true; break; }
    }
    if(!withLabels){
      ctx.beginPath(); ctx.arc(p2.x,p2.y,1.5,0,Math.PI*2);
      ctx.fillStyle=S.theme==="light"?"rgba(240,150,40,0.55)":"rgba(255,190,110,0.5)";
      ctx.fill();
      continue;
    }
    if(near) continue;
    placed.push({x:p2.x,y:p2.y});
    var isNow=Math.abs(S.t-h*60)<30;
    ctx.beginPath(); ctx.arc(p2.x,p2.y,isNow?5.2:3.4,0,Math.PI*2);
    ctx.fillStyle="#FFD60A"; ctx.fill();
    ctx.strokeStyle="rgba(255,255,255,0.9)"; ctx.lineWidth=1; ctx.stroke();
    var lab=hhmm(h*60,true);
    ctx.font="800 9.5px -apple-system,system-ui,sans-serif";
    ctx.textAlign="left"; ctx.textBaseline="middle";
    ctx.lineWidth=2.6; ctx.strokeStyle=S.theme==="light"?"rgba(255,255,255,0.92)":"rgba(0,0,0,0.65)";
    ctx.strokeText(lab,p2.x+7,p2.y);
    ctx.fillStyle=S.theme==="light"?"#2A3038":"#E8EDF4";
    ctx.fillText(lab,p2.x+7,p2.y);
  }
}
/* v317 — 하늘 시간대별 해 궤적 HUD (직방 3D 단지투어처럼)
   창가·단지 뷰 위쪽에 오늘 해의 반원 궤적을 얹고, 07·09·12·15·17시 위치에 점과 시각을
   띄운다. 지금 시각은 노란 점으로 강조. 하늘 전체가 화면에 다 안 들어와도 궤적을 한눈에
   읽을 수 있게 한 것 — 실제 해·그림자 계산과 같은 값(sunAt·daySpan)을 쓴다. */
function drawSunArcHud(sun){
  var sp=daySpan();
  if(!fin(sp.rise)||!fin(sp.set)||sp.set<=sp.rise) return;
  var W=Math.min(VW-120, 218), H=42;
  var x0=10, y0=8;
  var cx=x0+W/2, cy=y0+H-6, rx=W/2-13, ry=24;
  ctx.save();
  roundRect(ctx,x0,y0,W,H,13);
  ctx.fillStyle=S.theme==="light"?"rgba(255,255,255,0.62)":"rgba(18,22,30,0.50)";
  ctx.fill();
  ctx.lineWidth=1;
  ctx.strokeStyle=S.theme==="light"?"rgba(255,255,255,0.85)":"rgba(255,255,255,0.16)";
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse?ctx.ellipse(cx,cy,rx,ry,0,Math.PI,Math.PI*2):ctx.arc(cx,cy,rx,Math.PI,Math.PI*2);
  ctx.setLineDash([3,4]);
  ctx.lineWidth=1.2;
  ctx.strokeStyle=S.theme==="light"?"rgba(232,150,48,0.55)":"rgba(255,196,118,0.55)";
  ctx.stroke();
  ctx.setLineDash([]);
  var times=[420,540,720,900,1020];
  var placed=[];
  for(var i=0;i<times.length;i++){
    var t=times[i];
    if(t<sp.rise||t>sp.set) continue;
    var f=(t-sp.rise)/Math.max(1,(sp.set-sp.rise));
    var th=Math.PI+f*Math.PI;
    var px=cx+rx*Math.cos(th), py=cy+ry*Math.sin(th);
    var lab=hhmm(t,true);
    ctx.font="800 8px -apple-system,system-ui,sans-serif";
    var tw=ctx.measureText(lab).width;
    var lx=clamp(px-tw/2, x0+4, x0+W-4-tw);
    var ly=y0+H-7;
    var near=false;
    for(var j=0;j<placed.length;j++){ if(Math.abs(placed[j]-lx)<tw+12){ near=true; break; } }
    if(near) continue;
    placed.push(lx);
    var isNow=Math.abs(S.t-t)<26;
    ctx.beginPath(); arcOk(ctx,px,py,isNow?4.4:2.9,0,Math.PI*2);
    ctx.fillStyle=isNow?"#FFD60A":"rgba(255,214,90,0.92)"; ctx.fill();
    ctx.lineWidth=1.1; ctx.strokeStyle="rgba(255,255,255,0.95)"; ctx.stroke();
    if(isNow){
      ctx.beginPath(); arcOk(ctx,px,py,8.4,0,Math.PI*2);
      ctx.strokeStyle="rgba(255,214,10,0.45)"; ctx.lineWidth=2; ctx.stroke();
    }
    ctx.textAlign="left"; ctx.textBaseline="alphabetic";
    ctx.lineWidth=2.4;
    ctx.strokeStyle=S.theme==="light"?"rgba(255,255,255,0.92)":"rgba(0,0,0,0.7)";
    ctx.strokeText(lab,lx,ly);
    ctx.fillStyle=S.theme==="light"?"#3A414B":"#E8EDF4";
    ctx.fillText(lab,lx,ly);
  }
  ctx.restore();
}
/* v269 — 해: 반투명 원반 + 은은한 고리 + 글로우. 하늘에서 해가 어디 있는지 한눈에 */
function drawSun(sun){
  if(sun.alt<-3) return;
  var v=sunVec(Math.max(sun.alt,-3),sun.az), R=1500;
  var cx=S.mode==="window"?cam.x:TARGET.x, cz=S.mode==="window"?cam.z:TARGET.z;
  var cy=S.mode==="window"?cam.y:TARGET.y;
  var pr=project([cx+v.x*R,cy+v.y*R,cz+v.z*R]);
  if(!pr) return;
  var a=clamp((sun.alt+3)/10,0,1);
  var rr=clamp(pr.k*150,40,320);
  var gl=ctx.createRadialGradient(pr.x,pr.y,0,pr.x,pr.y,rr);
  gl.addColorStop(0,"rgba(255,242,206,"+(0.55*a)+")");
  gl.addColorStop(0.28,"rgba(255,218,152,"+(0.22*a)+")");
  gl.addColorStop(1,"rgba(255,214,150,0)");
  ctx.fillStyle=gl; ctx.beginPath(); arcOk(ctx,pr.x,pr.y,rr,0,Math.PI*2); ctx.fill();
  var rd=Math.max(7,pr.k*15);
  /* 원반 — 반투명 노랑 + 흰 테두리 */
  ctx.beginPath(); ctx.arc(pr.x,pr.y,rd,0,Math.PI*2);
  ctx.fillStyle="rgba(255,232,150,"+(0.88*a)+")"; ctx.fill();
  ctx.strokeStyle="rgba(255,255,255,"+(0.75*a)+")"; ctx.lineWidth=1.4; ctx.stroke();
  ctx.beginPath(); ctx.arc(pr.x,pr.y,rd*0.45,0,Math.PI*2);
  ctx.fillStyle="rgba(255,250,232,"+a+")"; ctx.fill();
  /* 고리 — 해의 크기(위치)를 은은하게 */
  ctx.beginPath(); ctx.arc(pr.x,pr.y,rd*1.85,0,Math.PI*2);
  ctx.strokeStyle="rgba(255,222,160,"+(0.28*a)+")"; ctx.lineWidth=1; ctx.stroke();
}
function drawCardinals(){
  /* v266 — 단지 경계 바깥에 또렷한 방위 표시(흰 테두리). 창가에선 미니 평면도가 대신한다 */
  if(S.mode==="window") return;
  var cx=(SITE_BB.x0+SITE_BB.x1)/2, cz=(SITE_BB.z0+SITE_BB.z1)/2;
  var rx=(SITE_BB.x1-SITE_BB.x0)/2+22, rz=(SITE_BB.z1-SITE_BB.z0)/2+18;
  var pts=[["북",0,-1],["동",1,0],["남",0,1],["서",-1,0]];
  var light=S.theme==="light";
  ctx.save();
  ctx.font="800 10px -apple-system,system-ui,sans-serif";
  ctx.textAlign="center"; ctx.textBaseline="middle";
  for(var i=0;i<pts.length;i++){
    var px=cx+pts[i][1]*rx, pz=cz+pts[i][2]*rz;
    var pr=project([px,hgt(px,pz)+1,pz]);
    if(!pr||pr.z<40) continue;
    if(pr.y>VH-28||pr.y<12||pr.x<10||pr.x>VW-10) continue;
    /* v284 — 동 배지가 있는 자리에는 방위 글자를 겹쳐 쓰지 않는다 */
    var bhit=false;
    for(var bi=0;bi<BADGES.length;bi++){
      var BB2=BADGES[bi];
      if(Math.abs(BB2.x-pr.x)<(BB2.w/2+8) && Math.abs(BB2.y-pr.y)<(BB2.h/2+8)){ bhit=true; break; }
    }
    if(bhit) continue;
    var south=pts[i][0]==="남";
    ctx.lineWidth=2.8;
    ctx.strokeStyle=light?"rgba(255,255,255,0.92)":"rgba(0,0,0,0.62)";
    ctx.strokeText(pts[i][0],pr.x,pr.y);
    ctx.fillStyle=south?(light?"rgba(226,114,18,0.95)":"rgba(255,182,92,0.95)")
      :(light?"rgba(56,76,104,0.66)":"rgba(186,206,230,0.60)");
    ctx.fillText(pts[i][0],pr.x,pr.y);
  }
  ctx.restore();
}
function drawSelection(sun){
  var b=mainBox(), f=unitFloor(), line=S.line;
  var p=unitPoint(b,f,line);
  var base=project([p.x,b.gy+0.6,p.z]);
  var top=project([p.x,p.y,p.z]);
  if(!base||!top) return;
  var col=S.theme==="dark"?"#FF6961":"#FF3B30";
  ctx.save();
  ctx.setLineDash([3,4]); ctx.lineWidth=1.2;
  ctx.strokeStyle="rgba(255,59,48,0.5)";
  ctx.beginPath(); ctx.moveTo(base.x,base.y); ctx.lineTo(top.x,top.y); ctx.stroke();
  ctx.setLineDash([]);
  /* v285 — 동 배지가 깔린 자리에는 핀 점을 찍지 않는다(배지 글자를 가리지 않게) */
  function pinFree(x,y,r){
    for(var i=0;i<BADGES.length;i++){
      var B=BADGES[i];
      if(Math.abs(B.x-x)<B.w/2+r && Math.abs(B.y-y)<B.h/2+r) return false;
    }
    return true;
  }
  if(pinFree(base.x,base.y,3)){
    ctx.beginPath(); ctx.arc(base.x,base.y,3,0,Math.PI*2); ctx.fillStyle=col; ctx.fill();
  }
  if(pinFree(top.x,top.y,9)){
    ctx.beginPath(); ctx.arc(top.x,top.y,4.2,0,Math.PI*2); ctx.fillStyle=col; ctx.fill();
    ctx.beginPath(); ctx.arc(top.x,top.y,8.5,0,Math.PI*2);
    ctx.strokeStyle="rgba(255,59,48,0.32)"; ctx.lineWidth=1.4; ctx.stroke();
  }
  if(sun.alt>2){
    var v=sunVec(sun.alt,sun.az);
    var t=(p.y-b.gy)/v.y;
    var sp=project([p.x-v.x*t,b.gy+0.5,p.z-v.z*t]);
    if(sp&&t<2000){
      ctx.setLineDash([2,5]); ctx.lineWidth=1;
      ctx.strokeStyle="rgba(255,59,48,0.3)";
      ctx.beginPath(); ctx.moveTo(top.x,top.y); ctx.lineTo(sp.x,sp.y); ctx.stroke();
      ctx.setLineDash([]);
      if(pinFree(sp.x,sp.y,3)){
        ctx.beginPath(); ctx.arc(sp.x,sp.y,2.6,0,Math.PI*2);
        ctx.fillStyle="rgba(255,59,48,0.72)"; ctx.fill();
      }
    }
  }
  /* v266 — 동·호수는 배지와 HUD 가 보여 준다(핀은 위치만) */
  ctx.restore();
}
function roundRect(c,x,y,w,h,r){
  c.beginPath();
  c.moveTo(x+r,y); c.lineTo(x+w-r,y); c.quadraticCurveTo(x+w,y,x+w,y+r);
  c.lineTo(x+w,y+h-r); c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  c.lineTo(x+r,y+h); c.quadraticCurveTo(x,y+h,x,y+h-r);
  c.lineTo(x,y+r); c.quadraticCurveTo(x,y,x+r,y);
  c.closePath();
}

/* ══════════════════════════════════════════════════════════════════
   9. 창가(1인칭) 시점
   ══════════════════════════════════════════════════════════════════ */
function unitFloor(){
  var d=dongSel();
  return clamp(Math.round(S.floor),1,Math.max(1,d.f));
}
/* v276 — 이 나무를 등 뒤에서 가리는 동(건물)을 찾는다. 카메라→나무 중심 광선이
   우리 동·6구역 매스 상자를 지나면 그 동이 가리는 것이다(그 동보다 먼저 그린다).
   먼저 건물 중심∼광선 거리로 걸러(바운딩 원) 상자 검사를 몇 개만 한다. */
function treeOccluder(x,y,z){
  var dx=x-cam.x, dy=y-cam.y, dz=z-cam.z;
  var L2=dx*dx+dy*dy+dz*dz;
  if(L2<1.5) return null;
  var L=Math.sqrt(L2), ux=dx/L, uy=dy/L, uz=dz/L;
  var best=null, bt=1e9, t, i;
  function tryBox(o){
    var bcx=o.x-cam.x, bcy=(o.gy+o.H*0.5)-cam.y, bcz=o.z-cam.z;
    var dot=bcx*ux+bcy*uy+bcz*uz;
    if(dot<=0.5||dot>=L+o._rb) return;
    var perp2=(bcx*bcx+bcy*bcy+bcz*bcz)-dot*dot;
    if(perp2>o._rb*o._rb) return;
    t=hitBox(cam.x,cam.y,cam.z,ux,uy,uz,o);
    if(t!==null && t<L-1.0 && t<bt){ bt=t; best=o; }
  }
  for(i=0;i<B.length;i++){
    var b=B[i];
    if(b._rb===undefined) b._rb=Math.sqrt(b.w*b.w+b.d*b.d)*0.5+1.2;
    tryBox(b);
  }
  for(i=0;i<Z6M.length;i++){
    var m=Z6M[i];
    if(m._rb===undefined) m._rb=Math.sqrt(m.w*m.w+m.d*m.d)*0.5+1.2;
    tryBox(m);
  }
  return best;
}
/* v281 — 조경 수목 한 그루. 그림자 → 줄기 → 3단 수관(진녹·연두·하이라이트).
   깊이 큐 안에서 불리므로 건물 앞뒤 순서가 지켜진다. */
function drawTree(tr,i,treeLight){
  var gy=groundAt(tr.x,tr.z);
  var pr=project([tr.x,gy+2.4,tr.z]);
  if(!pr) return;
  var rr=pr.k*tr.r;
  if(rr<0.5) return;
  /* v295 — 화면 밖으로 나간 나무는 그리지 않는다(가장자리에서 큰 채우기를 낭비하지 않게) */
  if(pr.x<-24||pr.x>VW+24||pr.y<-24||pr.y>VH+24) return;
  if(tr.kind===2 && rr<0.9) return;   /* v291 — 아주 작은 관목은 점 하나도 안 보인다 */
  if(SCSTAT&&rr>1.2) occAdd(pr.x-rr*1.15,pr.y-rr*2.0,pr.x+rr*1.15,pr.y+rr*0.55,tr._d2);   /* v305 */
  var LD=LAND[S.season]||LAND.spring;
  var conifer=tr.kind===1;
  var bush=tr.kind===2;
  /* v295 — 3px 미만으로 보이는 나무는 점 하나. 멀리 깔린 수백 그루가 화면에서는
     구분되지 않는데 그림자·수관 3단을 다 그리면 예산만 쓴다. */
  /* v305 — 동작 중에는 4px 미만 수목을 점 하나로(수관 2~3단·그림자를 건넌다). */
  if(rr<(S.inter?2.2:1.5)){
    ctx.beginPath(); arcOk(ctx,pr.x,pr.y-rr*0.45,Math.max(0.7,rr),0,Math.PI*2);
    ctx.fillStyle=rgba(treeLight?LD.tree:mix(LD.tree,[16,30,24],0.45),0.95); ctx.fill();
    return;
  }
  var tc=treeLight?LD.tree:mix(LD.tree,[16,30,24],0.45);
  var tc2=treeLight?LD.tree2:mix(LD.tree2,[20,36,28],0.42);
  var tc3=treeLight?mix(LD.tree2,[255,255,255],0.26):mix(LD.tree2,[64,92,66],0.30);
  /* 봄 — 가로수 일부는 벚꽃 */
  if(LD.blossom && ((i*7)%11===0)){
    tc=treeLight?[232,182,196]:[112,70,82];
    tc2=treeLight?[246,214,222]:[136,90,102];
    tc3=treeLight?[255,240,244]:[150,104,116];
  }
  /* v291 — 관목: 줄기 없이 바닥에 붙은 낮은 수풀(세 덩이를 겹쳐 잎 결을 낸다) */
  if(bush){
    var br=rr*1.15;
    if(br>2.4){
      ctx.beginPath(); ell(ctx,pr.x,pr.y+br*0.16,br*1.32,br*0.52,0,0,Math.PI*2);
      ctx.fillStyle=treeLight?"rgba(52,84,52,0.14)":"rgba(0,0,0,0.26)"; ctx.fill();
    }
    ctx.beginPath(); ell(ctx,pr.x,pr.y,br*1.10,br*0.72,0,0,Math.PI*2);
    ctx.fillStyle=rgba(tc,0.94); ctx.fill();
    if(br>1.0){
      ctx.beginPath(); arcOk(ctx,pr.x-br*0.34,pr.y-br*0.20,br*0.66,0,Math.PI*2);
      ctx.fillStyle=rgba(tc2,0.92); ctx.fill();
      ctx.beginPath(); arcOk(ctx,pr.x+br*0.36,pr.y-br*0.12,br*0.52,0,Math.PI*2);
      ctx.fillStyle=rgba(tc3,0.55); ctx.fill();
    }
    /* 봄꽃(벚꽃·개나리) 잔점 — 문박한 잔디에 색을 준다 */
    if(LD.blossom && ((i*5)%7===0)){
      ctx.fillStyle=treeLight?"rgba(246,186,120,0.85)":"rgba(150,116,70,0.7)";
      ctx.beginPath(); arcOk(ctx,pr.x+br*0.2,pr.y-br*0.28,Math.max(0.8,br*0.22),0,Math.PI*2); ctx.fill();
    }
    return;
  }
  /* 바닥 그림자 — 해 반대쪽으로 살짝 밀린 타원(v295 — 아주 작은 나무는 생략) */
  if(rr>(S.inter?7.0:2.2)){
    var tb=project([tr.x,gy+0.10,tr.z]);
    if(tb){
      ctx.beginPath();
      ell(ctx,tb.x+rr*0.18,tb.y,rr*0.98,rr*0.34,0,0,Math.PI*2);
      ctx.fillStyle=treeLight?"rgba(58,92,58,0.17)":"rgba(0,0,0,0.36)";
      ctx.fill();
    }
  }
  if(conifer){
    /* 침엽수 — 밑변 2r · 높이 3.4r 삼각 수관 */
    var y0=pr.y+rr*0.30;
    ctx.beginPath(); ctx.moveTo(pr.x-rr*0.92,y0); ctx.lineTo(pr.x+rr*0.92,y0);
    ctx.lineTo(pr.x,y0-rr*3.1); ctx.closePath();
    ctx.fillStyle=rgba(tc,0.96); ctx.fill();
    if(rr>1.8){
      ctx.beginPath(); ctx.moveTo(pr.x-rr*0.52,y0-rr*1.05); ctx.lineTo(pr.x+rr*0.52,y0-rr*1.05);
      ctx.lineTo(pr.x,y0-rr*2.6); ctx.closePath();
      ctx.fillStyle=rgba(tc2,0.78); ctx.fill();
    }
  }else{
    /* 활엽수 — 줄기 + 수관 3단 */
    if(rr>3.0){
      var base=project([tr.x,gy+0.05,tr.z]);
      if(base){
        ctx.beginPath(); ctx.moveTo(base.x,base.y); ctx.lineTo(pr.x,pr.y-rr*0.45);
        ctx.strokeStyle=treeLight?"rgba(112,88,64,0.85)":"rgba(16,16,12,0.8)";
        ctx.lineWidth=Math.max(1,rr*0.16); ctx.stroke();
      }
    }
    ctx.beginPath(); ctx.arc(pr.x,pr.y-rr*0.50,rr,0,Math.PI*2);
    ctx.fillStyle=rgba(tc,0.96); ctx.fill();
    if(rr>1.6){
      ctx.beginPath(); ctx.arc(pr.x-rr*0.24,pr.y-rr*0.92,rr*0.66,0,Math.PI*2);
      ctx.fillStyle=rgba(tc2,0.92); ctx.fill();
      if(rr>(S.inter?9.0:3.2)){
        ctx.beginPath(); ctx.arc(pr.x+rr*0.22,pr.y-rr*0.86,rr*0.42,0,Math.PI*2);
        ctx.fillStyle=rgba(tc3,0.62); ctx.fill();
      }
    }
  }
}
/* v298 — 깊이 큐의 한 항목을 그 종류대로 그린다(_kind: b 5구역 동 · n 주변 동 · z6 6구역 · t 나무) */
function massItem(it,sun,light){
  var k=it._kind;
  if(k!=="n" && TINYN) tinyFlush();   /* v300 — 묶어 둔 작은 집을 먼저 그리고 다음 것 */
  if(k==="n") drawNeighbor(it,sun);
  else if(k==="b") drawBuilding(it,sun);
  else if(k==="z6") drawZone6Mass(it,sun);
  else if(k==="sig") drawSignal(it,light);
  else drawTree(it,it._ti,light);
}
function drawScene3D(sun,sc){
  NDET=0;
  TINYC=null;   /* v300 — 작은 집 색 표는 프레임마다 다시(빛·안개가 변한다) */
  /* v291 — 단계별로 감싼다. 한 단계가 예외를 내도 뒤 단계(건물·배지)는 계속 그린다. */
  stage("terrain",function(){ drawTerrain(sun); });
  /* v302 — 동작 중에는 등고선·입면 디테일을 건너뛰거나 줄인다(래스터·투영 둘 다 절약).
     멈추면 바로 다시 그리므로 화면이 바뀌지 않고, 움직이는 동안만 성기다. */
  var FASTQ=!!S.inter;
  if(!FASTQ) stage("contours",drawContours);
  stage("zone6",function(){ drawZone6(); });
  stage("district",function(){ drawDistrict(sc); });
  stage("pads",function(){ drawPads(sc); });
  stage("landscape",drawLandscaping);
  /* v273 — 주변 학교 대지·운동장은 지면 위에 깔고, 그림자·건물은 그 위에 그린다 */
  stage("school",drawSchoolGrounds);
  /* v281 — OSM 실제 도로망(구역 밖만) */
  stage("roads",drawRoads);
  /* v301 — 원형 회전교차로(링·교통섬·회전 화살표) — 도로 위에 얹는다 */
  stage("roundabout",function(){ drawRoundabout(S.theme==="light"); });
  /* v300 — 지하철 출입구·버스정류장의 세계 좌표 구조(가까이 왔을 때) */
  stage("transit",function(){ drawTransitMarks(S.theme==="light"); });
  /* v300 — 정문 진입부: 진입로 포장·보행 띠·볼라드·안내판 */
  stage("entry",function(){ drawEntryDetail(S.theme==="light"); });
  /* v293 — 5·6구역 사이 도로 확장 예정(계획) 띠 */
  stage("road56",drawRoad56Road);
  /* 노면에 눕힌 이름표는 건물보다 먼저 그려, 동에 가리면 가린 대로 보이게 한다 */
  if(S.mode!=="window") stage("road56lbl",drawRoad56Label);
  /* v301 — 보행 펜스·가로등·과속방지턱 (보도 위에 선다) */
  stage("safety",function(){ drawSafety(S.theme==="light"); });
  stage("shadows",function(){ drawShadows(sun); });
  if(FASTQ) FACE_SHADOW_OFF=1; else FACE_SHADOW_OFF=0;
  /* v276 — 경계 파선은 그림자 위에 그린다(그림자에 묻히지 않게) */
  stage("edge",drawDistrictEdge);
  /* v298 — 매 프레임 4,300여 개의 {k,o,d2} 상자를 새로 만들지 않는다.
     대상 객체에 _kind/_d2 를 붙여 그대로 정렬한다(프레임마다 쌓이던 GC 멈칩 제거). */
  var list=[],i;
  for(i=0;i<B.length;i++){
    var b=B[i];
    if(HIDE_DONG && HIDE_DONG.indexOf(b.id)>=0) continue;
    var dx=b.x-cam.x,dz=b.z-cam.z,dy=b.gy+b.H*0.5-cam.y;
    b._d2=dx*dx+dy*dy+dz*dz; b._kind="b";
    list.push(b);
  }
  /* v269 — 창가(실내)에서는 500m 밖 주변 동·나무를 그리지 않는다(창틀에 가려 안 보이는 비용) */
  var winCut=S.mode==="window"?500*500:1e9;
  /* v302 — 동작 중에는 주변 동의 그리기 반경을 620m → 460m 로 좁힌다.
     화면이 움직이는 동안에는 먼 입면이 눈에 담기지 않고, 4,200동의 투영·채우기가 프레임을 잡아먹는다. */
  var nbCut=FASTQ?460*460:1e9;
  for(i=0;i<NB.length;i++){
    var n=NB[i];
    if(inRoad56(n.x,n.z,3)) continue;      /* v293 — 도로 확장 구간에 서던 기존 건물 */
    if(inRB(n.x,n.z,4.5)) continue;        /* v301 — 회전교차로 자리에 서던 기존 집(발치까지) */
    var ex=n.x-cam.x,ez=n.z-cam.z,ey=n.h*0.5-cam.y;
    var d2n=ex*ex+ey*ey+ez*ez;
    n._d2=d2n; n._dh=Math.sqrt(ex*ex+ez*ez);
    if(d2n>winCut) continue;
    if((n._dh*n._dh)>nbCut) continue;
    n._kind="n";
    list.push(n);
  }
  /* v268 — 6구역 매스: 창가(1인칭)에서도 그린다(창밖 이웃 단지) */
  for(i=0;i<Z6M.length;i++){
    var zm=Z6M[i];
    if(inRoad56(zm.x,zm.z,1)) continue;    /* v293 — 계획 도로 위에 걸친 6구역 매스 */
    var gx=zm.x-cam.x,gz=zm.z-cam.z,gy=zm.gy+zm.H*0.5-cam.y;
    zm._d2=gx*gx+gy*gy+gz*gz; zm._kind="z6";
    list.push(zm);
  }
  /* v301 — 신호등도 같은 깊이 큐에 — 건물·나무에 가리는 순서가 맞는다
     v308 — 색이 고정된 정적 배경이므로 캐시(SCSTAT)에도 함께 담는다 */
  var SIGS=signalData();
  for(i=0;i<SIGS.length;i++){
    var sgo=SIGS[i], sgx=sgo.x-cam.x, sgz=sgo.z-cam.z, sgd=sgx*sgx+sgz*sgz;
    if(sgd>520*520) continue;
    if(sgx*fwd.x+sgz*fwd.z<-12) continue;
    sgo._d2=sgd; sgo._kind="sig";
    list.push(sgo);
  }
  /* v276 — 조경 나무(가로수)도 같은 깊이 큐에 넣어 원근 순서대로 그린다.
     전에는 나무를 무조건 마지막에 그려서, 건물 뒤쪽 나무가 동 몸통 위에 둥둥 떴다.
     등 뒤 건물에 가리는 나무는 그 동보다 먼저(뒤) 그리도록 키를 그 동 앞으로 당긴다. */
  var _t3a=window.__T3?performance.now():0;
  for(i=0;i<TREES.length;i++){
    var tr=TREES[i];
    var tdx=tr.x-cam.x, tdz=tr.z-cam.z;
    var tnear=tdx*tdx+tdz*tdz;
    if(tnear>winCut) continue;
    /* v291 — 관목은 작아서 420m 밖에서는 점도 안 보인다(투영·정렬 비용만 든다) */
    var treeCut=FASTQ?520:760;
    if(tnear>(tr.kind===2?420*420:treeCut*treeCut)) continue;
    if(tr.kind!==2&&inRB(tr.x,tr.z,-1.2)) continue;   /* v301 — 링 위의 가로수는 걷는다 */
    if(tdx*fwd.x+tdz*fwd.z<-30) continue;      /* 카메라 뒤 */
    if(tr._gy===undefined) tr._gy=groundAt(tr.x,tr.z);
    var tgy=tr._gy;
    var tey=tgy+2.4-cam.y;
    var td2=tdx*tdx+tey*tey+tdz*tdz;
    /* 가까운 나무만 건물 가림을 검사한다(먼 나무는 화면에서 작아 순서가 티 나지 않는다) */
    if(tnear<340*340 && tr.kind!==2){
      var occ=treeOccluder(tr.x,tgy+2.6,tr.z);
      if(occ && occ._d2!==undefined && occ._d2+1<td2) td2=occ._d2+1;
    }
    tr._d2=td2; tr._kind="t";
    if(tr._ti===undefined) tr._ti=i;
    list.push(tr);
  }
  if(window.__T3) T3.tree+=performance.now()-_t3a;
  LABELS.length=0;
  list.sort(function(a,b){return b._d2-a._d2;});
  /* v295 — 입면 디테일 예산(NDET)은 먼 동부터 소모되던 것을 거꾸로 돌린다.
     그리기 순서는 먼 동 → 가까운 동이어야 가림이 맞으므로, 그리기 전에
     '가까운 건물'부터 표시(_det)해 두고 그 건물들만 층·창호를 그린다. */
  /* v298 — 입면 예산을 넓혔다(150 → 420동, 430m → 620m). 계측해 보니 층·창호를 그리는
     비용은 프레임에 거의 없고(디테일 끔/켬 차이 0.1ms 미만), 전에는 가까운 150동만
     창호가 있어 그 뒤로 밀리는 순간 벽이 민판으로 변했다. 이제 620m 안쪽은 모두 입면이 산다. */
  var dq=0, detMax=FASTQ?170:420, detDist=FASTQ?430:620;
  for(i=list.length-1;i>=0;i--){
    var qi=list[i];
    if(qi._kind!=="n") continue;
    var lm=(qi.lmA!==undefined||qi.lmS!==undefined||qi.lmH!==undefined);
    qi._det = qi._dh<detDist && (lm || dq<detMax);
    if(qi._det && !lm) dq++;
  }
  var treeLight=S.theme==="light";
  stage("mass",function(){
    if(!PROF){
      for(i=0;i<list.length;i++) massItem(list[i],sun,treeLight);
      return;
    }
    for(i=0;i<list.length;i++){
      var _ma=performance.now(), _ca=window.__CN||0;
      massItem(list[i],sun,treeLight);
      var _mk="m."+list[i]._kind;
      STAGET[_mk]=(STAGET[_mk]||0)+(performance.now()-_ma);
      STAGECT[_mk]=(STAGECT[_mk]||0)+((window.__CN||0)-_ca);
    }
  });
  if(TINYN) tinyFlush();   /* v300 — 남은 작은 집 묶음 */
  /* v271 — 6구역 경계 파선은 v276 에서 걷었다(5구역 경계 침범) */
  if(S.mode!=="window") stage("z6edge",drawZone6Edge);
  BADGES.length=0;
  if(S.mode!=="window"&&!SCSTAT){
    stage("labels",drawLabels);
    /* v302 — 동작 중에는 지형지물 이름표·먼 이름표를 건너뛴다(멈추면 바로 다시 그린다) */
    if(!FASTQ) stage("landmarks",drawLandmarkLabels);
    stage("transitlbl",drawTransitLabels);
    stage("z6hit",updateZone6Hit);
  }
}
var PERF={n:0,sum:0,max:0,last:0};
var T3={sh:0,tree:0};
/* ══════════════════════════════════════════════════════════════════
   v301 · '하얀 화면' 방지 — 지워진 캔버스를 아무도 다시 그리지 못하는 상태를 없앤다
   ────────────────────────────────────────────────────────────────
   [증상] 2026-12-11 17:25 사용자 "한번씩 크게 보기할때 화면이 안나오네"
     · 사업 현황 '일조 · 3D 체감' 카드가 통째로 하얗게 비고, 그 상태로 굳는다.
   [원인 — 코드 대조로 확인한 세 갈래]
     ① 캔버스 버퍼는 '크기를 넣는 순간' 지워진다. 그린 뒤에 크기가 바뀌면(전체화면 진입·
        복귀, 팬 재부착, 주소창 접힘) 빈 캔버스가 되는데, 다음 프레임에 다시 그린다는
        보장이 없었다 — 그리기는 '움직임·dirty·차량'이 있을 때만 돌기 때문이다.
     ② v297 전환 창이 3D 를 잠시 끄려고 setVisible(false) 를 부르는데, 세그먼트(서브탭)
        전환은 짝이 되는 restoreSun 을 부르지 않아 __visible=false 로 굳었다. 실측에서
        서브탭을 누른 뒤 프레임 수가 754 에서 멈춘 채 화면에 그대로 남았다.
        그 상태에서 ①이 겹치면 빈 캔버스가 영원히 남는다.
     ③ draw() 가 한 번 예외를 내면 컨텍스트 상태(save/clip/alpha)가 오염된 채로 남아
        이후 프레임이 전부 비어 보일 수 있었다(start 실패는 조용히 잡히고 있었다).
   [해법 — 원인을 하나씩 막고, 그래도 새면 스스로 낫게]
     · resize 재할당 ⟹ S.dirty (다음 프레임 반드시 그린다)
     · draw() 는 예외를 삼키지 않고 표시하고, 다음 draw 때 컨텍스트를 초기화한다
     · 화면에 보이는데 __visible=false 로 굳으면 0.9초 뒤 스스로 깬다
     · 400ms 마다 '캔버스가 화면과 맞는가·그려져 있는가'를 보고 어긋나면 다시 그린다
     · 마운트에는 needsPaint() 하나만 노출 — 감시 쪽은 판단을 이 함수에 맡긴다
   ══════════════════════════════════════════════════════════════════ */
var GUARD={t:0, rev:0};
/* 컨텍스트를 깨끗한 기본 상태로 — 예외로 남은 clip·alpha·transform 을 걷는다 */
function ctxReset(){
  try{
    if(ctx.reset) ctx.reset();
    else { var w=cv.width, h=cv.height; cv.width=w; cv.height=h; }
    if(!(VW>0&&VH>0)||!(cv.width>0)) return;
    ctx.setTransform(cv.width/VW,0,0,cv.height/VH,0,0);
    ctx.imageSmoothingEnabled=true;
  }catch(e){}
  S.needReset=0;
}
/* 캔버스에 실제로 무언가 그려져 있는가 — 3점만 읽는 값싼 검사(전체 픽셀을 읽지 않는다) */
function framePainted(){
  try{
    if(!(cv.width>8&&cv.height>8)) return false;
    var w=cv.width, h=cv.height, pts=[[0.5,0.5],[0.30,0.32],[0.70,0.66]];
    for(var i=0;i<pts.length;i++){
      var d=ctx.getImageData(Math.round(w*pts[i][0]),Math.round(h*pts[i][1]),1,1).data;
      if(d[3]>6) return true;
    }
    return false;
  }catch(e){ return true; }   /* 못 재면 정상으로 본다(괜한 재그리기를 만들지 않는다) */
}
/* 다시 그려야 하는 상태인가 — 마운트의 감시는 이 한 함수만 본다 */
function needsPaint(){
  try{
    var r=cv.getBoundingClientRect();
    if(!(r.width>8&&r.height>8)) return false;
    var vh=(window.innerHeight||800);
    if(r.bottom<-4||r.top>vh+4) return false;              /* 화면 밖 — 그릴 이유가 없다 */
    if(S3&&S3.ok&&!S.gpuOff){
      /* GPU 경로 — 2D 캔버스는 오버레이만이라 픽셀 검사 대신 WebGL 버퍼를 본다
         v307 — 비교 기준은 2D 오버레이 DPR 이 아니라 GPU 버퍼 비율이다(둘이 다르다). */
      if(!(gcv.width>12&&gcv.height>12)) return true;
      /* v307 — 컨텍스트를 잃었으면 다시 그릴 이유가 있다(복구 판단을 앞당긴다) */
      try{ if(S3.state&&S3.state().lost) return true; }catch(e){}
      var gd=gpuDprNow();
      if(Math.abs(r.width*gd-gcv.width)>3||Math.abs(r.height*gd-gcv.height)>3) return true;
      /* v308 — 버퍼가 새로 잡혔는데(크기 변경) 아직 한 번도 안 그렸으면 진짜 빈 화면이다.
         정지 상태에서는 아무도 그리지 않으므로, 이 판정이 빈 화면을 스스로 메우는 안전판이다. */
      try{ if(S3.blank&&S3.blank()) return true; }catch(e){}
      /* v308 — rAF 가 실제로 돌았는지(loopAlive)가 아니라 사슬이 걸려 있는지(tickAlive)를 본다.
         그리는 것이 없으면 브라우저가 프레임을 만들지 않아 heart 가 묵는데, 그걸 '루프가 죽었다'로
         읽으면 1초에 한 번씩 괜히 다시 그린다(깜빡임). */
      if(!tickAlive()) return true;
      return false;
    }
    if(!(cv.width>8&&cv.height>8)) return true;            /* 버퍼가 비었다 */
    var D2=DPR||1;
    if(Math.abs(r.width*D2-cv.width)>3||Math.abs(r.height*D2-cv.height)>3) return true;  /* 화면과 어긋남 */
    if(!tickAlive()) return true;                          /* 루프 사슬이 끊겼다 */
    if(!framePainted()) return true;                       /* 지워졌는데 안 그려졌다 */
    return false;
  }catch(e){ return false; }
}
/* 화면 안에 있는데 '안 보임'으로 굳었으면 스스로 깬다(IO 오판·전환 창 잔재) */
function reviveIfOnScreen(){
  var r;
  try{ r=cv.getBoundingClientRect(); }catch(e){ return false; }
  if(!(r.width>8&&r.height>8)) return false;
  var vh=(window.innerHeight||800);
  if(r.bottom<-8||r.top>vh+8) return false;
  var wasOff=(R.__visible===false);
  /* v308 — '안 보임'으로 굳은 것을 깨울 때만 다시 그린다. 예전에는 이 함수를 부를 때마다
     S.dirty 를 세워, 마운트의 800ms 감시가 정지 화면을 1초에 한 번씩 다시 그렸다
     (배지·이름표가 그때마다 새로 그려져 '깜빡'이는 것처럼 보이는 원인). */
  if(!wasOff) return false;
  R.__visible=true; resize._n=0; S.dirty=true;
  try{ resize(); draw(); }catch(e){}
  return wasOff;
}
/* 400ms 마다 — 캔버스가 화면과 어긋났으면 크기를 다시 잡고 다시 그린다 */
function guardFrame(now){
  if(now-(GUARD.t||0)<400) return;
  GUARD.t=now;
  try{
    if(!needsPaint()) return;
    resize._n=0;
    resize();
    /* 사슬이 걸려 있으면 다음 프레임에 tickBody 가 그리고, 끊겼으면 여기서 그리고 다시 건다 */
    if(tickAlive()) S.dirty=true;
    else { draw(); wake(); }
  }catch(e){}
}
/* v308 — 누가 그렸는지 남기는 계측(검증용). window.__SG5_WHY=1 일 때만 기록한다. */
var WHY={log:[],n:0};
function draw(){
  var _t0=performance.now();
  if(window.__SG5_WHY){
    WHY.n++;
    try{
      var fr=(new Error()).stack.split("\n").slice(1,5).map(function(x){
        return x.trim().replace(/https?:\/\/[^ )]+/g,"").slice(0,46); }).join(" < ");
      WHY.log.push({t:Math.round(_t0), at:fr});
      if(WHY.log.length>240) WHY.log.shift();
    }catch(e){}
  }
  /* v307 — 화면 크기가 0(숨은 팬·전환 중)이면 그리지 않는다. 크기가 잡히면 ResizeObserver /
     revive 가 다시 그린다(예전에는 0×0 캔버스에 30장/초를 그렸다). */
  if(!(VW>8&&VH>8)){ S.drawT=_t0; return; }
  try{
    if(S.needReset) ctxReset();
    drawInner();
    S.drawOk=(S.drawOk||0)+1; S.drawT=_t0; S.drawW=cv.width; S.drawH=cv.height;
  }catch(e){
    /* 한 번의 예외로 화면이 굳지 않게 — 표시해 두고 다음 draw 때 컨텍스트를 초기화한다 */
    S.drawErr=(S.drawErr||0)+1; S.needReset=1; S.dirty=true;
    if(!STAGEERR._msg) STAGEERR._msg="draw: "+(e&&e.message||e);
  }
  var d=performance.now()-_t0;
  PERF.n++; PERF.sum+=d; PERF.last=d; if(d>PERF.max) PERF.max=d;
}
/* ══════════════════════════════════════════════════════════════════
   v305 · 정지 화면 한 겹 캐시 + 움직이는 것만 얹기
   ────────────────────────────────────────────────────────────────
   [증상] 2026-12-11 20:00 사용자 "3d 지도가 버벅대는 원인을 파악하고 해법을 적용해줘"
   [원인 — 단계별 실측] 한 프레임 draw 22.7ms(390×844 · DPR3 · 헤드리스 1x) 중
     주변 4,200동 6.7ms(호출 1,610) · 나무 2.3ms · 6구역 매스 2.3ms · 우리 동 1.6ms
     · 그림자 1.8ms · 도로·지형·라벨 3ms · 깊이 큐 만들기·정렬 3ms.
     카메라가 멈춰 있어도 차가 움직이므로 이 전부를 매 프레임 다시 그렸다.
     게다가 단지 뷰 자동 회전이 기본으로 켜져 있어 '멈추는 순간'이 없었다.
   [해법] 카메라·태양·테마·크기가 그대로면 지형·도로·건물·나무·그림자를 오프스크린
     한 장에 그려 두고, 다음 프레임부터는 그 한 장을 1:1 로 복사한 위에
     '움직이는 것'(차·신호등·동 배지)만 얹는다. 복사라서 픽셀은 단일 패스와 같다.
     차·신호등이 건물에 가리는지는 정적 레이어를 그릴 때 화면 격자(20px)에
     건물·나무의 화면 사각형과 깊이를 적어 두고(OCC) 얹을 때 그 격자를 본다 —
     건물 뒤 차가 벽 위로 비쳐 보이지 않는다.
   ══════════════════════════════════════════════════════════════════ */
var SC={cv:null,ctx:null,key:"",n:0};   /* 정적 레이어(오프스크린 한 장) */
var SCSTAT=false;                        /* 지금 정적 레이어를 그리는 중 */
var OCC={cell:20,cols:0,rows:0,g:null,items:[],n:0};
function occReset(){
  OCC.cols=Math.ceil(VW/OCC.cell)+1; OCC.rows=Math.ceil(VH/OCC.cell)+1;
  var n=OCC.cols*OCC.rows;
  if(!OCC.g||OCC.g.length!==n) OCC.g=new Array(n);
  for(var i=0;i<n;i++) OCC.g[i]=null;
  OCC.items.length=0; OCC.n=0;
}
/* 건물·나무 하나의 화면 사각형 + 깊이(제곱거리)를 격자에 적는다 */
function occAdd(x0,y0,x1,y1,d2){
  if(!OCC.g||!(d2>=0)) return;
  var c=OCC.cell, g=OCC.g;
  var i0=Math.max(0,Math.floor(x0/c)), i1=Math.min(OCC.cols-1,Math.floor(x1/c));
  var j0=Math.max(0,Math.floor(y0/c)), j1=Math.min(OCC.rows-1,Math.floor(y1/c));
  if(i1<i0||j1<j0) return;
  var idx=OCC.items.length;
  OCC.items.push({x0:x0,y0:y0,x1:x1,y1:y1,d2:d2});
  for(var j=j0;j<=j1;j++) for(var i=i0;i<=i1;i++){
    var k=j*OCC.cols+i, arr=g[k]||(g[k]=[]);
    if(arr.length<16) arr.push(idx);
  }
}
function occHit(x,y,d2){
  if(!OCC.g) return false;
  var c=OCC.cell, i=Math.floor(x/c), j=Math.floor(y/c);
  if(i<0||j<0||i>=OCC.cols||j>=OCC.rows) return false;
  var arr=OCC.g[j*OCC.cols+i]; if(!arr) return false;
  for(var k=0;k<arr.length;k++){
    var o=OCC.items[arr[k]];
    if(o.d2<d2-2&&x>=o.x0&&x<=o.x1&&y>=o.y0&&y<=o.y1) return true;
  }
  return false;
}
function scEnsure(){
  if(!SC.cv){ SC.cv=document.createElement("canvas"); SC.ctx=SC.cv.getContext("2d"); }
  if(SC.cv.width!==cv.width||SC.cv.height!==cv.height){
    SC.cv.width=cv.width; SC.cv.height=cv.height; SC.key="";
  }
}
/* 이 그림을 만드는 데 들어가는 모든 상태 — 하나라도 바뀌면 다시 그린다 */
function sceneKey(){
  return S.az.toFixed(4)+"|"+S.polar.toFixed(4)+"|"+S.zoom.toFixed(4)+"|"+
         S.tx.toFixed(2)+"|"+S.tz.toFixed(2)+"|"+S.t.toFixed(3)+"|"+
         S.theme+"|"+S.season+"|"+S.blk+"|"+S.mode+"|"+(S.cy||0).toFixed(1)+"|"+
         VW.toFixed(1)+"|"+VH.toFixed(1)+"|"+DPR.toFixed(3)+"|"+
         (HIDE_DONG?HIDE_DONG.length:-1)+"|"+(S.z6sun===false?0:1);
}
/* 정적 레이어 만들기 — 지금까지의 단일 패스와 같은 함수를 같은 순서로 부른다 */
function buildStatic(sun,sc){
  scEnsure();
  var mctx=ctx;
  ctx=SC.ctx;
  SCSTAT=true;
  try{
    ctx.setTransform(cv.width/VW,0,0,cv.height/VH,0,0);
    ctx.imageSmoothingEnabled=true;
    ctx.clearRect(0,0,VW,VH);
    occReset();
    var hY=VH*0.55;
    stage("sky",function(){
      hY=drawSkyLine(sc);
      drawGroundBase(hY);
      drawSunPath(sun,false);
      drawSun(sun);
    });
    stage("scene",function(){ drawScene3D(sun,sc); });
    stage("cardinals",drawCardinals);
  }catch(e){ S.drawErr=(S.drawErr||0)+1; if(!STAGEERR._msg) STAGEERR._msg="static: "+(e&&e.message||e); }
  SCSTAT=false;
  ctx=mctx;
  SC.key=sceneKey(); SC.n=(SC.n||0)+1;
}
/* v308 — 움직이는 것(차·신호등 색)이 없어졌으므로 정적 레이어 위에는
   배지·이름표·선택 표시만 얹는다. */
function drawDynamicLayer(sun,sc){
  if(S.mode!=="window"){
    stage("labels",drawLabels);
    stage("landmarks",drawLandmarkLabels);
    stage("transitlbl",drawTransitLabels);
    stage("z6hit",updateZone6Hit);
  }
  stage("selection",function(){ drawSelection(sun); });
}
/* ══════════════════════════════════════════════════════════════════
   v306 · WebGL(Three.js) GPU 3D 경로
   ──────────────────────────────────────────────────────────────
   장면(지형·경계·도로·건물·나무·차·그림자·창가 방)은 gcv(WebGL)가 그리고,
   cv(2D)는 예전 그대로 배지·이름표·태양궤적·나침반·선택 표시만 얹는다.
   카메라·투영은 v305 의 궤도 카메라·focal·VCY 값을 그대로 넘겨
   배지가 3D 옥상 위에 정확히 붙는다.
   ══════════════════════════════════════════════════════════════════ */
function gpuBuildLabels(){
  /* v306 — drawScene3D 가 채우던 LABELS 를 GPU 경로에서 직접 만든다.
     26개 동의 대표 윙 옥상 꼭대기를 anchorPx 로 투영한다(카메라 뒤·근평면은
     anchorPx 가 화면 밖 방향으로 밀어 준다). */
  LABELS.length=0;
  for(var i=0;i<D.length;i++){
    var dg=D[i];
    if(S.blk>=0&&dg.blk!==S.blk) continue;
    var b=B[dg.main];
    var anc=anchorPx(b.x,b.gy+b.H+0.9,b.z);
    if(!anc) continue;
    var dx=b.x-cam.x, dy=b.gy+b.H-cam.y, dz=b.z-cam.z;
    b._d2=dx*dx+dy*dy+dz*dz;
    LABELS.push({x:anc.x,y:anc.y,rw:b.w*0.34,b:b,sel:(b.id===mainBox().id)&&S.mode!=="window"});
  }
}
/* v307 — 2D 오버레이(동 배지 26개·이름표·태양궤적·나침반·선택)를 매 프레임 다시 그리던 것을
   '바뀔 때만'으로 바꿨다. 카메라·태양·크기·선택이 그대로인 프레임(차만 움직이는 프레임)에서는
   2D 캔버스를 건드리지 않는다 — 2D 캔버스는 픽셀을 그대로 들고 있으므로 지우면 오히려 손해다.
   (v306 은 화면이 멈춰 있어도 clearRect + 배지 26개 + 이름표 + 궤적을 매 프레임 다시 그려
    갤럭시에서 DPR 3.5 캔버스(1,170×2,532)를 초당 120번 청소했다 — 버벅임의 절반이었다.) */
var OV={key:'',mode:'',w:0,h:0,n:0,skip:0};
function overlayKeyNow(){
  /* v315 — 층·호수를 바꿔도 칩(호수·일조 분)·미니 평면도가 예전 값으로 남아 있었다
     (장면 키에 층·호수가 없어 오버레이를 다시 그리지 않았다). 둘을 키에 넣는다. */
  return sceneKey()+'|'+(S.sel===undefined?'':S.sel)+'|'+S.wbay+'|'+S.floor+'|'+S.line+'|'+
    Math.round((S.wt||0)*100)+'|'+Math.round((S.wu||0)*100)+'|'+
    Math.round((S.wyaw||0)*100)+'|'+Math.round((S.wpitch||0)*100);
}
function ovInvalidate(){ OV.key=''; }
function gpuDrawInner(){
  var sun=sunAt(S.t), room=null, F=null, bay=null, st=null;
  /* 4베이 단면은 2D 단면도(방 네 개를 한눈에)를 그대로 쓴다 — GPU 방 하나로는 표현되지 않는다 */
  if(S.mode==="window" && S.wbay<0){ try{ S3.skip(); }catch(e){} ovInvalidate(); drawWindowView(); return; }
  if(S.mode==="window"){
    F=roomFrame(); bay=F.bays.list[clamp(S.wbay,0,BAY_SPEC.length-1)];
    var t=clamp(S.wt,1.0,ROOM_DEP-0.18);
    var u=bay.uc+clamp(S.wu,-(bay.w/2-0.45),(bay.w/2-0.45));
    cam.x=F.b.x+F.tx*u+F.nx*(F.D0-t);
    cam.y=F.baseY+EYE_H;
    cam.z=F.b.z+F.tz*u+F.nz*(F.D0-t);
    var wy=rad(S.wyaw), wp=rad(S.wpitch);
    fwd.x=Math.cos(wp)*Math.sin(wy); fwd.y=Math.sin(wp); fwd.z=-Math.cos(wp)*Math.cos(wy);
    camBasis(); updateFocal();
    var ar=VH/Math.max(1,VW);
    if(ar>1.5) focal*=clamp(ar/1.45,1.0,1.28);
    st=shadeAt(F.b,F.f,S.t,S.line);
    room={b:F.b, F:F, bay:bay, x:cam.x, y:F.baseY, z:cam.z,
          key:F.b.id+"|"+F.f+"|"+S.wbay+"|"+S.theme,
          sunlit: !!(st && st.state==="sun")};
  } else {
    updateCam();
  }
  /* v308 — 해상도는 고정(2.5). 자동으로 내리던 사다리를 걷었다 — 사용자가 본
     "해상도가 낮아지고"의 원인이었고, 움직이는 동안만 그리는 지금은 내릴 이유도 없다.
     느린 정도는 GPU_SLOW 로만 재어 검증에 남긴다(화면은 건드리지 않는다). */
  var _gn=performance.now(), _gdt=_gn-(GPU_T||_gn); GPU_T=_gn;
  var _busy=!!(drag||pinch||S.anim||TWEEN||S.play)||Math.abs(S.vaz)>2.4e-4||Math.abs(S.vpolar)>2.4e-4;
  if(_busy&&_gdt>0&&_gdt<400) GPU_SLOW=(_gdt>26)?GPU_SLOW+1:Math.max(0,GPU_SLOW-0.5);
  else if(!_busy) GPU_SLOW=Math.max(0,GPU_SLOW-0.5);
  /* v307 — 컨텍스트를 잃은 채로 3초를 넘기면 Canvas 2D(v305)로 내려서서 화면을 지킨다.
     three 가 곧 복구하는 경우가 흔하므로 엔진은 버리지 않고, 복구되면 GPU 로 돌아온다. */
  var _lost=null;
  try{ _lost=(S3.state&&S3.state()); }catch(e){}
  if(_lost&&_lost.lost){
    if(!S.lostAt) S.lostAt=performance.now();
    if(performance.now()-S.lostAt>3000){
      S.gpuOff=true; S3REASON="ctx-lost"; ovInvalidate(); S.dirty=true;
      S.lostAt=0; S.gpuCheckAt=performance.now()+4000;
      return;
    }
  } else if(_lost){
    if(S.lostAt){ S.lostAt=0; S.dirty=true; ovInvalidate(); try{ S3.resize(VW,VH,gpuDprNow()); }catch(e){} }
  }
  try{
    S3.render({
      cam:cam, fwd:fwd, upv:upv, VW:VW, VH:VH, focal:focal, cy:S.cy||0,
      sun:sun, season:S.season, theme:S.theme, mode:S.mode, blk:S.blk, selDong:S.sel,
      room:room
    });
    S3INFO=S3.info();
  }catch(e){ S.drawErr=(S.drawErr||0)+1; if(!STAGEERR._msg) STAGEERR._msg="gpu: "+(e&&e.message||e); }
  /* 2D 오버레이 — 배지·이름표·태양궤적·선택·나침반 (장면은 GPU)
     v307 — 카메라·태양·크기·선택이 그대로면 다시 그리지 않는다(이미 있는 픽셀을 그대로 둔다). */
  var _ok=overlayKeyNow();
  var _need=(_ok!==OV.key)||OV.mode!==S.mode||OV.w!==cv.width||OV.h!==cv.height;
  OV.mode=S.mode; OV.w=cv.width; OV.h=cv.height;
  if(!_need){ OV.skip++; }
  else {
    OV.key=_ok; OV.n++;
    ctx.save();
    ctx.setTransform(cv.width/VW,0,0,cv.height/VH,0,0);
    ctx.clearRect(0,0,VW,VH);
    if(S.mode==="window"){
      /* v317 — 창가 뷰 위쪽에 해 궤적 HUD(직방), 창밖 하늘에 궤적·시각 라벨 */
      try{ drawSunArcHud(sun); }catch(e){}
      try{ drawSunPath(sun,true); }catch(e){}
      if(F&&bay){
        try{ drawWinChip(F,bay,st); }catch(e){}
        try{ drawMiniPlan(F,bay); }catch(e){}
      }
    }else{
      stage("sun",function(){ drawSunPath(sun,true); drawSun(sun); });
      gpuBuildLabels();
      stage("labels",drawLabels);
      stage("landmarks",drawLandmarkLabels);
      stage("transitlbl",drawTransitLabels);
      stage("z6hit",updateZone6Hit);
      stage("selection",function(){ drawSelection(sun); });
      stage("cardinals",drawCardinals);
    }
    ctx.restore();
  }
}
function drawInner(){
  if(S3&&S3.ok&&!S.gpuOff){ gpuDrawInner(); return; }
  if(S.mode==="window"){ drawWindowView(); return; }
  updateCam();
  var sun=sunAt(S.t), sc=skyColors(sun);
  /* 움직이는 중(손가락·관성·프리셋·재생)에는 캐시를 쓰지 않는다 — 매 프레임 전체를
     한 번에 그리는 지금까지의 그림 그대로다. */
  var canCache=!S.inter&&!drag&&!pinch&&!S.play&&!TWEEN&&!S.drift;
  if(canCache){
    scEnsure();
    var key=sceneKey();
    /* v305 — 시간 슬라이더를 끄는 동안처럼 '한 프레임마다 장면이 바뀌는' 경우에는
       캐시를 만들었다 복사하는 것이 오히려 손해다(복사 한 번이 더 붙는다).
       연속 두 프레임 키가 바뀌면 곧바로 단일 패스로 그린다. */
    if(key!==SC.key){
      if(key===SC.prevKey) SC.hot=0; else SC.hot=(SC.hot||0)+1;
    }else SC.hot=0;
    SC.prevKey=key;
    var hotOK=(SC.hot||0)<2;
    if(key!==SC.key && hotOK) buildStatic(sun,sc);
    if(!hotOK){
      /* 단일 패스 */
      SC.key="";
      ctx.clearRect(0,0,VW,VH);
      var h0=VH*0.55;
      stage("sky",function(){ h0=drawSkyLine(sc); drawGroundBase(h0); drawSunPath(sun,false); drawSun(sun); });
      stage("scene",function(){ drawScene3D(sun,sc); });
      stage("selection",function(){ drawSelection(sun); });
      stage("cardinals",drawCardinals);
      return;
    }
    ctx.save();
    ctx.setTransform(1,0,0,1,0,0);
    ctx.globalAlpha=1; ctx.globalCompositeOperation="source-over";
    ctx.drawImage(SC.cv,0,0);
    ctx.restore();
    drawDynamicLayer(sun,sc);
    return;
  }
  SC.key="";
  ctx.clearRect(0,0,VW,VH);
  var hY=VH*0.55;
  stage("sky",function(){
    hY=drawSkyLine(sc);
    drawGroundBase(hY);
    drawSunPath(sun,false);
    drawSun(sun);
  });
  stage("scene",function(){ drawScene3D(sun,sc); });
  stage("selection",function(){ drawSelection(sun); });
  stage("cardinals",drawCardinals);
}
/* ══════════════════════════════════════════════════════════════════
   9. 창가 — 예시 4베이(판상형) 구조 (v264)
      · 작은방1 · 거실 · 작은방2 · 큰방이 남향 창을 나란히 바라보는 예시 평면
      · 방 하나는 1인칭(창가), `4베이`는 단면으로 네 방을 한눈에
   ══════════════════════════════════════════════════════════════════ */
var EYE_H=1.55;            /* 눈높이 */
var ROOM_H=2.62;           /* 실내 천장 */
var ROOM_DEP=5.2;          /* 창호 면 → 안쪽 벽 */
var WIN_SILL=0.28, WIN_HEAD=2.30;
var ZMIN_W=0.55, ZMAX_W=2.6;

/* 예시 평면 — 폭(m)·창 폭(m)·창 분할 수. 실제 평면이 정해지면 이 표만 고치면 된다 */
var BAY_SPEC=[
  {name:"작은방1", w:3.30, win:2.05, mul:1},
  {name:"거실",    w:5.20, win:4.10, mul:3},
  {name:"작은방2", w:3.30, win:2.05, mul:1},
  {name:"큰방",    w:3.60, win:2.45, mul:1}
];
var BAY_TOTAL=(function(){ var s=0; for(var i=0;i<BAY_SPEC.length;i++) s+=BAY_SPEC[i].w; return s; })();
var BAY_CACHE={};
function baysOf(b){
  var c=BAY_CACHE[b.id]; if(c) return c;
  var sc=Math.min(1,(b.w-1.9)/BAY_TOTAL);        /* 동 폭보다 넓으면 비율로 줄인다 */
  var u=-BAY_TOTAL*sc/2, list=[];
  for(var i=0;i<BAY_SPEC.length;i++){
    var sp=BAY_SPEC[i], w=sp.w*sc, wn=sp.win*sc;
    var u0=u, u1=u+w, uc=(u0+u1)/2;
    list.push({i:i, name:sp.name, u0:u0, u1:u1, uc:uc, w:w, wa0:uc-wn/2, wa1:uc+wn/2, mul:sp.mul});
    u=u1;
  }
  c={list:list, total:BAY_TOTAL*sc, scale:sc, u0:list[0].u0, u1:list[list.length-1].u1};
  BAY_CACHE[b.id]=c;
  return c;
}
/* 거리 프리셋 — 방(1인칭)은 창호 면에서 들어온 거리·화각·시선, 4베이는 궤도 거리·고도 */
var WDIST=[
  {t:3.15, z:0.80, p:-14},   /* 창문 가까이 — 창 아래 바닥 햇빛이 크게 */
  {t:4.75, z:0.86, p:-12},   /* 방 가운데 — 창틀·마루·나침반을 함께(직방 캡처 구도) */
  {t:4.85, z:0.56, p:-4}     /* 방 안쪽 — 방 전체와 웅덩이 전부 */
];
var ODIST=[
  {d:8.6,  e:32, z:0.70},    /* 가까이 — 방 두세 칸이 화면에 */
  {d:12.5, e:30, z:0.76},    /* 중간 — 4베이 전체 */
  {d:19.0, e:26, z:0.80}     /* 멀리 — 4베이를 조금 멀리서 */
];

function roomFrame(){
  var b=mainBox(), f=unitFloor();
  var cr=Math.cos(rad(b.rot)), sr=Math.sin(rad(b.rot));
  return {b:b, f:f, tx:cr, tz:sr, nx:-sr, nz:cr, D0:b.d/2,
          baseY:b.gy+(f-1)*FLOOR_H, bays:baysOf(b)};
}
function camBasis(){
  var L=Math.sqrt(fwd.x*fwd.x+fwd.y*fwd.y+fwd.z*fwd.z)||1;
  fwd.x/=L; fwd.y/=L; fwd.z/=L;
  rgt.x=-fwd.z; rgt.y=0; rgt.z=fwd.x;
  var rl=Math.sqrt(rgt.x*rgt.x+rgt.z*rgt.z)||1;
  rgt.x/=rl; rgt.z/=rl; rgt.y=0;
  upv.x=rgt.y*fwd.z-rgt.z*fwd.y;
  upv.y=rgt.z*fwd.x-rgt.x*fwd.z;
  upv.z=rgt.x*fwd.y-rgt.y*fwd.x;
}
/* 화면 좌표로 자른 폴리곤을 현재 경로로 만든다(그라데이션 채우기용) */
function clipPoly(pts){
  var cp=[], i;
  for(i=0;i<pts.length;i++) cp.push(toCam(pts[i]));
  var out=[];
  for(i=0;i<cp.length;i++){
    var a=cp[i], b2=cp[(i+1)%cp.length];
    var ain=a.z>=NEAR, bin=b2.z>=NEAR;
    if(ain) out.push(scr(a));
    if(ain!==bin){
      var tt=(NEAR-a.z)/(b2.z-a.z);
      out.push(scr({x:a.x+(b2.x-a.x)*tt, y:a.y+(b2.y-a.y)*tt, z:NEAR}));
    }
  }
  if(out.length<3) return false;
  ctx.beginPath(); ctx.moveTo(out[0].x,out[0].y);
  for(i=1;i<out.length;i++) ctx.lineTo(out[i].x,out[i].y);
  ctx.closePath();
  return true;
}
function strokeLine3(a,b,style,w){
  var cp=[toCam(a),toCam(b)];
  if(cp[0].z<NEAR&&cp[1].z<NEAR) return;
  var p0=cp[0].z>=NEAR?scr(cp[0]):null, p1=cp[1].z>=NEAR?scr(cp[1]):null;
  if(!p0||!p1){
    var t=(NEAR-cp[0].z)/(cp[1].z-cp[0].z);
    var mid=scr({x:cp[0].x+(cp[1].x-cp[0].x)*t, y:cp[0].y+(cp[1].y-cp[0].y)*t, z:NEAR});
    if(!p0) p0=mid; else p1=mid;
  }
  ctx.strokeStyle=style; ctx.lineWidth=w;
  ctx.beginPath(); ctx.moveTo(p0.x,p0.y); ctx.lineTo(p1.x,p1.y); ctx.stroke();
}
/* v272 — 창틀(멀리언·기둥·레일)이 바닥에 드리우는 그림자 띠.
   창호면 위 사각형의 네 모서리를 태양 방향으로 바닥까지 내려 사각형으로 만든다. */
function castBand(F,u0,u1,v0,v1,sv,D0){
  var b=F.b, raw=[], C=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
  for(var i=0;i<4;i++){
    var u=C[i][0], v=C[i][1], t=v/Math.max(sv.y,0.05);
    var px=b.x+F.tx*u+F.nx*D0-sv.x*t;
    var pz=b.z+F.tz*u+F.nz*D0-sv.z*t;
    raw.push([(px-b.x)*F.tx+(pz-b.z)*F.tz,(px-b.x)*F.nx+(pz-b.z)*F.nz]);
  }
  return raw;
}
/* v272 — 바닥 방위 나침반(직방 창가 캡처): 흰 원 + 화살표 살 + 동·서·남·북.
   남쪽은 주황으로 강조하고, 세계 좌표에 그리므로 카메라를 돌리면 함께 돈다. */
function drawFloorCompass(F,bay,D0,light){
  /* 창가에서 1.5m 안쪽 — 창 아래 마루에 앉아 화면 가운데 위쪽에 또렷이 보인다 */
  var cu=(bay.wa0+bay.wa1)/2, cd=1.5;
  var dep=D0-cd, R=0.40, i, a;
  var ring=[];
  for(i=0;i<28;i++){ a=i/28*Math.PI*2; ring.push([cu+Math.cos(a)*R*1.06,dep+Math.sin(a)*R*1.06]); }
  var pts=[]; for(i=0;i<ring.length;i++) pts.push([ring[i][0],0.014,ring[i][1]]);
  var world=[];
  for(i=0;i<pts.length;i++) world.push([F.b.x+F.tx*pts[i][0]+F.nx*pts[i][2], F.baseY+pts[i][1], F.b.z+F.tz*pts[i][0]+F.nz*pts[i][2]]);
  if(clipPoly(world)){
    ctx.fillStyle=light?"rgba(255,255,255,0.42)":"rgba(190,208,232,0.14)";
    ctx.fill();
    ctx.strokeStyle=light?"rgba(255,255,255,0.92)":"rgba(210,226,246,0.42)";
    ctx.lineWidth=1.6; ctx.stroke();
  }
  /* 8방위 화살표 — 남(화면 안쪽)만 주황 */
  var DIRS8=[[0,-1,"북",0],[1,0,"동",0],[0,1,"남",1],[-1,0,"서",0],
             [0.7071,-0.7071,"",0],[0.7071,0.7071,"",0],[-0.7071,0.7071,"",0],[-0.7071,-0.7071,"",0]];
  for(i=0;i<8;i++){
    var du=DIRS8[i][0], dd=DIRS8[i][1], hot=DIRS8[i][3];
    var inner=(i<4?0.34:0.66)*R, outer=(i<4?0.94:0.80)*R, hw=(i<4?0.055:0.032)*R;
    var poly=[[cu+du*inner-hw*dd, dep+dd*inner+hw*du],
              [cu+du*(outer-hw*2)-hw*dd, dep+dd*(outer-hw*2)+hw*du],
              [cu+du*outer, dep+dd*outer],
              [cu+du*(outer-hw*2)+hw*dd, dep+dd*(outer-hw*2)-hw*du],
              [cu+du*inner+hw*dd, dep+dd*inner-hw*du]];
    var w3=[]; for(var p=0;p<poly.length;p++) w3.push([F.b.x+F.tx*poly[p][0]+F.nx*poly[p][1], F.baseY+0.016, F.b.z+F.tz*poly[p][0]+F.nz*poly[p][1]]);
    if(clipPoly(w3)){
      ctx.fillStyle=hot?(light?"rgba(226,84,42,0.90)":"rgba(255,132,88,0.80)")
                       :(light?"rgba(84,96,118,0.55)":"rgba(210,226,246,0.42)");
      ctx.fill();
    }
  }
  /* 글자 — 흰 테두리를 깔아 마루·햇살 위에서도 또렷하게 */
  for(i=0;i<4;i++){
    var du2=DIRS8[i][0], dd2=DIRS8[i][1], nm=DIRS8[i][2], hot2=DIRS8[i][3];
    var lp=projectNear([F.b.x+F.tx*(cu+du2*R*0.56)+F.nx*(dep+dd2*R*0.56), F.baseY+0.02,
                        F.b.z+F.tz*(cu+du2*R*0.56)+F.nz*(dep+dd2*R*0.56)]);
    if(!lp) continue;
    var fs=clamp(lp.k*0.095,10,16);
    ctx.save();
    ctx.font="800 "+fs.toFixed(1)+"px -apple-system,system-ui,sans-serif";
    ctx.textAlign="center"; ctx.textBaseline="middle";
    ctx.lineWidth=Math.max(2,fs*0.22);
    ctx.strokeStyle=light?"rgba(255,255,255,0.92)":"rgba(10,16,26,0.72)";
    ctx.strokeText(nm,lp.x,lp.y);
    ctx.fillStyle=hot2?(light?"#E2552A":"#FF8B5E"):(light?"#4A4335":"#DCE7F6");
    ctx.fillText(nm,lp.x,lp.y);
    ctx.restore();
  }
}
/* 창호를 지나 바닥에 생기는 햇빛 웅덩이 — 방 좌표(u, 창호면에서 들어온 깊이) */
function sunPool(F,bay,st){
  if(!st || st.state!=="sun") return null;
  var sun=sunAt(S.t), sv=sunVec(Math.max(sun.alt,0.02),sun.az);
  if(sv.y<=0.02) return null;
  var b=F.b, D0=F.D0, DEP=D0-ROOM_DEP;
  var A=[[bay.wa0,WIN_SILL],[bay.wa1,WIN_SILL],[bay.wa1,WIN_HEAD],[bay.wa0,WIN_HEAD]];
  var raw=[], deep=0, i;
  for(i=0;i<4;i++){
    var u=A[i][0], v=A[i][1], tt=v/sv.y;
    if(tt>deep) deep=tt;
    var px=b.x+F.tx*u+F.nx*D0-sv.x*tt;
    var pz=b.z+F.tz*u+F.nz*D0-sv.z*tt;
    raw.push([(px-b.x)*F.tx+(pz-b.z)*F.tz, (px-b.x)*F.nx+(pz-b.z)*F.nz]);
  }
  var poly=clipRect2(raw,bay.u0+0.05,bay.u1-0.05,DEP+0.05,D0-0.02);
  if(poly.length<3) return null;
  return {poly:poly, raw:raw, deep:deep};
}

function drawWindowView(){
  /* v267 — 창가(1인칭)·단면에서는 6구역 라벨·탭 판정을 쓰지 않는다 */
  Z6_HIT.length=0; Z6_SCREEN=null;
  if(S.wbay<0) drawBayOverview(); else drawRoomView();
}
/* ── 방 하나 — 1인칭 ─────────────────────────────────── */
function drawRoomView(){
  var F=roomFrame(), bay=F.bays.list[clamp(S.wbay,0,BAY_SPEC.length-1)];
  var t=clamp(S.wt,1.0,ROOM_DEP-0.18);
  var u=bay.uc+clamp(S.wu,-(bay.w/2-0.45),(bay.w/2-0.45));
  cam.x=F.b.x+F.tx*u+F.nx*(F.D0-t);
  cam.y=F.baseY+EYE_H;
  cam.z=F.b.z+F.tz*u+F.nz*(F.D0-t);
  var wy=rad(S.wyaw), wp=rad(S.wpitch);
  fwd.x=Math.cos(wp)*Math.sin(wy); fwd.y=Math.sin(wp); fwd.z=-Math.cos(wp)*Math.cos(wy);
  camBasis();
  updateFocal();
  /* v269 — 화면이 세로로 길면(전체화면) 같은 화각에서 바닥이 더 보인다. 초점을 조금 당겨
     카드와 전체화면에서 창틀·마루 비율이 비슷하게 읽히도록 맞춘다 */
  var ar=VH/Math.max(1,VW);
  if(ar>1.5) focal*=clamp(ar/1.45,1.0,1.28);

  var sun=sunAt(S.t), sc=skyColors(sun);
  ctx.clearRect(0,0,VW,VH);
  var hY=drawSkyLine(sc);
  drawGroundBase(hY);
  drawSun(sun);
  drawScene3D(sun,sc);
  drawSunPath(sun,true);
  var st=shadeAt(F.b,F.f,S.t,S.line);
  drawRoomBox(F,bay,sun,st);
  drawWinChip(F,bay,st);
  drawMiniPlan(F,bay);
}
function drawRoomBox(F,bay,sun,st){
  var b=F.b, by=F.baseY, D0=F.D0, DEP=D0-ROOM_DEP;
  var U0=bay.u0, U1=bay.u1, A0=bay.wa0, A1=bay.wa1;
  function P(u,v,dep){ return [b.x+F.tx*u+F.nx*dep, by+v, b.z+F.tz*u+F.nz*dep]; }
  var light=S.theme==="light";
  var cFloor=light?"#B08A5E":"#1D2026";
  var cWall =light?"#D9D4CA":"#2C3038";
  var cWallL=light?"#CBC6BB":"#252930";
  var cCeil =light?"#DEDBD4":"#23262D";
  var cBack =light?"#D3CEC3":"#282C33";

  /* 안쪽 벽 · 옆벽 */
  fill3([P(U0,0,DEP),P(U1,0,DEP),P(U1,ROOM_H,DEP),P(U0,ROOM_H,DEP)], cBack);
  fill3([P(U0,0,DEP),P(U0,ROOM_H,DEP),P(U0,ROOM_H,D0),P(U0,0,D0)], cWallL);
  fill3([P(U1,0,DEP),P(U1,ROOM_H,DEP),P(U1,ROOM_H,D0),P(U1,0,D0)], cWall);

  /* 바닥 + 원근 음영 */
  var fl=[P(U0,0,D0),P(U1,0,D0),P(U1,0,DEP),P(U0,0,DEP)];
  fill3(fl, cFloor);
  if(clipPoly(fl)){
    var fg=ctx.createLinearGradient(0,VCY-VH*0.05,0,VH);
    fg.addColorStop(0,light?"rgba(120,105,80,0.02)":"rgba(0,0,0,0.05)");
    fg.addColorStop(1,light?"rgba(120,105,80,0.20)":"rgba(0,0,0,0.46)");
    ctx.fillStyle=fg; ctx.fill();
  }
  /* v269 — 원목 마루: 널을 깊이 방향으로 깔고 널마다 톤을 살짝 달리한다 */
  var nPl=Math.max(8,Math.round((U1-U0)/0.20));
  var wPl=(U1-U0)/nPl;
  for(var pz=0;pz<nPl;pz++){
    var pu0=U0+wPl*pz, pu1=pu0+wPl;
    var shade=[(pz*37)%11];
    var t0=light?(0.030+((pz*53)%7)*0.006):(0.0+((pz*53)%7)*0.010);
    var pc=light?mix([176,141,101],[208,176,132],((pz*29)%9)/9):mix([30,34,42],[38,43,52],((pz*29)%9)/9);
    fill3([P(pu0,0.002,D0),P(pu1,0.002,D0),P(pu1,0.002,DEP),P(pu0,0.002,DEP)],rgba(pc,light?0.85:0.9));
    /* 널 경계 */
    strokeLine3(P(pu0,0.004,D0),P(pu0,0.004,DEP),light?"rgba(120,92,58,0.28)":"rgba(0,0,0,0.42)",0.8);
    /* 나뭇결 — 널 안쪽 얇은 선 두 줄 */
    if((pz%2)===0){
      strokeLine3(P(pu0+wPl*0.33,0.004,D0-0.1),P(pu0+wPl*0.33,0.004,DEP+0.2),light?"rgba(126,98,62,0.14)":"rgba(255,255,255,0.05)",0.7);
      strokeLine3(P(pu0+wPl*0.72,0.004,D0-0.3),P(pu0+wPl*0.72,0.004,DEP+0.1),light?"rgba(126,98,62,0.12)":"rgba(255,255,255,0.04)",0.7);
    }
  }
  /* 천장 + 원근 음영 */
  var ce=[P(U0,ROOM_H,D0),P(U1,ROOM_H,D0),P(U1,ROOM_H,DEP),P(U0,ROOM_H,DEP)];
  fill3(ce, cCeil);
  if(clipPoly(ce)){
    var cg=ctx.createLinearGradient(0,0,0,VCY+VH*0.18);
    cg.addColorStop(0,light?"rgba(92,82,64,0.20)":"rgba(0,0,0,0.55)");
    cg.addColorStop(1,light?"rgba(255,255,255,0.03)":"rgba(0,0,0,0)");
    ctx.fillStyle=cg; ctx.fill();
  }

  /* 창호 개구부 안쪽 면(리빌) */
  var rev=0.24, cRev=light?"#C7C1B6":"#0E1013";
  fill3([P(A0,WIN_SILL,D0),P(A1,WIN_SILL,D0),P(A1,WIN_SILL,D0-rev),P(A0,WIN_SILL,D0-rev)], cRev);
  fill3([P(A0,WIN_HEAD,D0),P(A1,WIN_HEAD,D0),P(A1,WIN_HEAD,D0-rev),P(A0,WIN_HEAD,D0-rev)], cRev);
  fill3([P(A0,WIN_SILL,D0),P(A0,WIN_HEAD,D0),P(A0,WIN_HEAD,D0-rev),P(A0,WIN_SILL,D0-rev)], cRev);
  fill3([P(A1,WIN_SILL,D0),P(A1,WIN_HEAD,D0),P(A1,WIN_HEAD,D0-rev),P(A1,WIN_SILL,D0-rev)], cRev);

  /* 개구부 둘레 벽 */
  fill3([P(U0,0,D0),P(A0,0,D0),P(A0,ROOM_H,D0),P(U0,ROOM_H,D0)], cWallL);
  fill3([P(A1,0,D0),P(U1,0,D0),P(U1,ROOM_H,D0),P(A1,ROOM_H,D0)], cWall);
  fill3([P(A0,0,D0),P(A1,0,D0),P(A1,WIN_SILL,D0),P(A0,WIN_SILL,D0)], cWall);
  fill3([P(A0,WIN_HEAD,D0),P(A1,WIN_HEAD,D0),P(A1,ROOM_H,D0),P(A0,ROOM_H,D0)], cWallL);

  /* 창틀 격자 · 창대 */
  var frame=light?"rgba(246,244,239,0.98)":"rgba(74,78,86,0.98)";
  var mw=0.045, i;
  for(i=1;i<=bay.mul;i++){
    var mu=A0+(A1-A0)*i/(bay.mul+1);
    fill3([P(mu-0.05,WIN_SILL,D0-0.03),P(mu+0.05,WIN_SILL,D0-0.03),
           P(mu+0.05,WIN_HEAD,D0-0.03),P(mu-0.05,WIN_HEAD,D0-0.03)],frame);
  }
  fill3([P(A0,1.62,D0-0.03),P(A1,1.62,D0-0.03),
         P(A1,1.62+0.09,D0-0.03),P(A0,1.62+0.09,D0-0.03)],frame);
  /* 창틀 바깥 테두리도 흰색으로 한 겹 — 직방 캡처의 두꺼운 흰 프레임 */
  fill3([P(A0,WIN_SILL,D0-0.02),P(A0+0.055,WIN_SILL,D0-0.02),
         P(A0+0.055,WIN_HEAD,D0-0.02),P(A0,WIN_HEAD,D0-0.02)],frame);
  fill3([P(A1-0.055,WIN_SILL,D0-0.02),P(A1,WIN_SILL,D0-0.02),
         P(A1,WIN_HEAD,D0-0.02),P(A1-0.055,WIN_HEAD,D0-0.02)],frame);
  fill3([P(A0-0.07,WIN_SILL-0.04,D0-0.02),P(A1+0.07,WIN_SILL-0.04,D0-0.02),
         P(A1+0.07,WIN_SILL-0.04,D0-0.18),P(A0-0.07,WIN_SILL-0.04,D0-0.18)],
        light?"#F6F4EF":"#2A2E35");
  /* 개구부 테두리 */
  ctx.save();
  ctx.strokeStyle=light?"rgba(96,100,108,0.38)":"rgba(0,0,0,0.55)";
  ctx.lineWidth=1.6;
  if(clipPoly([P(A0,WIN_SILL,D0),P(A1,WIN_SILL,D0),P(A1,WIN_HEAD,D0),P(A0,WIN_HEAD,D0)])) ctx.stroke();
  ctx.restore();

  /* v272 — 방 안(그늘)은 살짝 가라앉히고, 해가 드는 자리만 밝게. 대비가 있어야 햇살로 읽힌다 */
  if(clipPoly(fl)){
    ctx.save();
    ctx.globalCompositeOperation="multiply";
    ctx.fillStyle=light?"rgba(208,198,184,0.55)":"rgba(120,126,136,0.30)";
    ctx.fill();
    ctx.restore();
  }
  /* ── v272 햇빛 — 마루 결이 비치는 부드러운 햇살 + 창틀 그림자 ─────── */
  var sv=sunVec(Math.max(sun.alt,0.02),sun.az);
  var pl=sunPool(F,bay,st);
  if(pl){
    var pts=[], q;
    for(q=0;q<pl.poly.length;q++) pts.push(P(pl.poly[q][0],0.006,pl.poly[q][1]));
    var midU=(bay.wa0+bay.wa1)/2;
    var nP=projectNear(P(midU,0.006,D0-0.04)), fP=projectNear(P(midU,0.006,DEP+0.03));
    if(clipPoly(pts)){
      ctx.save();
      ctx.globalCompositeOperation="screen";
      if(nP&&fP){
        var pg=ctx.createLinearGradient(nP.x,nP.y,fP.x,fP.y);
        pg.addColorStop(0, light?"rgba(255,247,220,0.62)":"rgba(255,226,170,0.30)");
        pg.addColorStop(0.42, light?"rgba(255,240,198,0.46)":"rgba(255,216,158,0.20)");
        pg.addColorStop(1, light?"rgba(252,230,180,0.22)":"rgba(246,206,150,0.10)");
        ctx.fillStyle=pg;
      }else ctx.fillStyle=light?"rgba(255,242,205,0.42)":"rgba(255,222,166,0.2)";
      ctx.fill();
      /* 창가 바로 앞은 해가 세게 들어와 한 번 더 밝다(방사형 감쇠) */
      if(nP){
        var rr=Math.max(60, Math.hypot((fP?fP.x:nP.x)-nP.x,(fP?fP.y:nP.y)-nP.y)*1.15);
        var rg=ctx.createRadialGradient(nP.x,nP.y,4,nP.x,nP.y,rr);
        rg.addColorStop(0, light?"rgba(255,250,228,0.34)":"rgba(255,232,182,0.16)");
        rg.addColorStop(0.55, light?"rgba(255,246,214,0.12)":"rgba(255,228,176,0.06)");
        rg.addColorStop(1, "rgba(255,244,208,0)");
        ctx.fillStyle=rg;
        ctx.fill();
      }
      ctx.restore();
    }
    /* 창틀 그림자 — 멀리언·양쪽 기둥·가로 레일이 바닥에 길게 떨어지는 띠 */
    var bands=[], bi;
    if(sv.y>0.08){
      for(bi=1;bi<=bay.mul;bi++){
        var mu=bay.wa0+(bay.wa1-bay.wa0)*bi/(bay.mul+1);
        bands.push([mu-0.042,mu+0.042,WIN_SILL,WIN_HEAD,1]);
      }
      bands.push([bay.wa0,bay.wa0+0.075,WIN_SILL,WIN_HEAD,1]);
      bands.push([bay.wa1-0.075,bay.wa1,WIN_SILL,WIN_HEAD,1]);
      bands.push([bay.wa0,bay.wa1,1.60,1.72,0]);   /* 가로 레일 */
      bands.push([bay.wa0,bay.wa1,WIN_SILL,WIN_SILL+0.10,0]);
    }
    for(bi=0;bi<bands.length;bi++){
      var bd=bands[bi], raw=castBand(F,bd[0],bd[1],bd[2],bd[3],sv,D0);
      var soft=clipRect2(raw,U0+0.02,U1-0.02,DEP+0.02,D0-0.01);
      if(soft.length<3) continue;
      var w3=[], q2;
      for(q2=0;q2<soft.length;q2++) w3.push(P(soft[q2][0],0.009,soft[q2][1]));
      if(!clipPoly(w3)) continue;
      ctx.save();
      if(light){ ctx.globalCompositeOperation="multiply"; }
      ctx.fillStyle=light?(bd[4]?"rgba(104,74,40,0.34)":"rgba(112,84,50,0.16)")
                          :(bd[4]?"rgba(0,0,0,0.26)":"rgba(0,0,0,0.14)");
      ctx.fill();
      ctx.restore();
    }
    /* 빛의 먼 경계(창 머리에서 떨어지는 선)를 밝게 — 웅덩이의 움직임이 읽힌다 */
    if(pl.deep<ROOM_DEP-0.12){
      strokeLine3(P(pl.raw[3][0],0.012,pl.raw[3][1]),P(pl.raw[2][0],0.012,pl.raw[2][1]),
        light?"rgba(255,232,172,0.55)":"rgba(255,220,150,0.4)",1.3);
    }
  }
  /* 마루 널 — 원근이 읽히도록 창호와 나란한 얇은 선 */
  var plank=light?"rgba(120,96,64,0.10)":"rgba(255,255,255,0.05)";
  for(var pk=1;pk<7;pk++){
    var pd=pk*(ROOM_DEP-0.2)/7;
    strokeLine3(P(U0,0.004,D0-pd),P(U1,0.004,D0-pd),plank,1);
  }
  /* v272 — 바닥 방위 나침반: 동·서·남·북을 또렷하게, 남은 주황 */
  drawFloorCompass(F,bay,D0,light);
  /* 벽·바닥 경계선 — 방의 깊이와 각도가 읽히게 */
  var seam=light?"rgba(120,110,95,0.30)":"rgba(255,255,255,0.10)";
  strokeLine3(P(U0,0.02,DEP),P(U1,0.02,DEP),seam,1);
  strokeLine3(P(U0,0.02,DEP),P(U0,0.02,D0),seam,1);
  strokeLine3(P(U1,0.02,DEP),P(U1,0.02,D0),seam,1);
  strokeLine3(P(U0,ROOM_H-0.02,DEP),P(U1,ROOM_H-0.02,DEP),seam,1);
  strokeLine3(P(U0,ROOM_H-0.02,D0),P(U1,ROOM_H-0.02,D0),seam,1);
  strokeLine3(P(U0,ROOM_H-0.02,D0),P(U0,ROOM_H-0.02,DEP),seam,1);
  strokeLine3(P(U1,ROOM_H-0.02,D0),P(U1,ROOM_H-0.02,DEP),seam,1);
}
/* ── 4베이 전체 — 단면(컷어웨이) ─────────────────────── */
function drawBayOverview(){
  var F=roomFrame(), BW=F.bays, M=ODIST[clamp(S.wdist,0,2)];
  var aimx=F.b.x+F.nx*(F.D0-2.15), aimz=F.b.z+F.nz*(F.D0-2.15), aimy=F.baseY+0.95;
  var R0=clamp(M.d/S.wzoom,3.6,120);
  var pol=rad(clamp(S.wpitch,8,74)), az=rad(S.wyaw);
  cam.x=aimx+R0*Math.cos(pol)*Math.sin(az);
  cam.y=aimy+R0*Math.sin(pol);
  cam.z=aimz-R0*Math.cos(pol)*Math.cos(az);
  fwd.x=aimx-cam.x; fwd.y=aimy-cam.y; fwd.z=aimz-cam.z;
  camBasis();
  updateFocal();

  var sun=sunAt(S.t), sc=skyColors(sun);
  ctx.clearRect(0,0,VW,VH);
  var hY=drawSkyLine(sc);
  drawGroundBase(hY);
  drawSun(sun);
  /* 단면 뷰는 건물을 그리지 않는다 — 옆 동이 방을 가리는 일이 없고 모형처럼 읽힌다 */
  drawTerrain(sun);
  drawDistrict(sc);
  drawPads(sc);
  drawContours();
  var st=shadeAt(F.b,F.f,S.t,S.line);
  drawBayModel(F,BW,st,sun);
  drawWinChip(F,null,st);
  drawMiniPlan(F,null);
}
function drawBayModel(F,BW,st,sun){
  var b=F.b, by=F.baseY, D0=F.D0, DEP=D0-ROOM_DEP;
  var WH=0.98;
  function P(u,v,dep){ return [b.x+F.tx*u+F.nx*dep, by+v, b.z+F.tz*u+F.nz*dep]; }
  var light=S.theme==="light", L=BW.list, i, q;
  var cFloor=light?"#BBA284":"#14171B";
  var cPart =light?"#EAE5DA":"#272B33";
  var cPara =light?"#DDD7CA":"#1F232A";

  /* 바닥 */
  fill3([P(BW.u0,0,D0),P(BW.u1,0,D0),P(BW.u1,0,DEP),P(BW.u0,0,DEP)], cFloor);
  /* 방마다 빛 웅덩이 */
  for(i=0;i<L.length;i++){
    var pl=sunPool(F,L[i],st);
    if(!pl) continue;
    var pts=[];
    for(q=0;q<pl.poly.length;q++) pts.push(P(pl.poly[q][0],0.01,pl.poly[q][1]));
    if(clipPoly(pts)){
      var pg2=ctx.createLinearGradient(0,pts[0][1],0,pts[2][1]);
      pg2.addColorStop(0, light?"rgba(255,253,238,0.99)":"rgba(255,232,178,0.46)");
      pg2.addColorStop(1, light?"rgba(255,246,212,0.92)":"rgba(255,220,150,0.30)");
      ctx.fillStyle=pg2; ctx.fill();
    }
    if(pl.deep<ROOM_DEP-0.1){
      var b0=P(pl.raw[3][0],0.012,pl.raw[3][1]), b1=P(pl.raw[2][0],0.012,pl.raw[2][1]);
      strokeLine3(b0,b1, light?"rgba(236,158,44,0.9)":"rgba(255,210,130,0.55)",1.7);
    }
  }
  /* 방 사이 벽 · 바깥 벽 · 안쪽 벽 (단면 높이) */
  for(i=0;i<=L.length;i++){
    var uu=(i===0)?BW.u0:(i===L.length?BW.u1:L[i].u0);
    fill3([P(uu,0,DEP),P(uu,WH,DEP),P(uu,WH,D0),P(uu,0,D0)], cPart);
    ctx.save();
    ctx.strokeStyle=light?"rgba(255,255,255,0.75)":"rgba(255,255,255,0.16)";
    ctx.lineWidth=1;
    if(clipPoly([P(uu,0,DEP),P(uu,WH,DEP),P(uu,WH,D0),P(uu,0,D0)])) ctx.stroke();
    ctx.restore();
  }
  fill3([P(BW.u0,0,DEP),P(BW.u1,0,DEP),P(BW.u1,WH,DEP),P(BW.u0,WH,DEP)], cPart);
  /* 창호 면 — 창이 아닌 곳은 WH, 창 자리는 창대 높이까지만 */
  for(i=0;i<L.length;i++){
    var r=L[i];
    fill3([P(r.u0,0,D0),P(r.wa0,0,D0),P(r.wa0,WH,D0),P(r.u0,WH,D0)], cPara);
    fill3([P(r.wa1,0,D0),P(r.u1,0,D0),P(r.u1,WH,D0),P(r.wa1,WH,D0)], cPara);
    fill3([P(r.wa0,0,D0),P(r.wa1,0,D0),P(r.wa1,WIN_SILL,D0),P(r.wa0,WIN_SILL,D0)], cPara);
    /* 창 자리 — 창대 위 밝은 선 + 창틀 눈금 */
    ctx.save();
    ctx.strokeStyle=light?"rgba(255,255,255,0.95)":"rgba(180,205,235,0.4)";
    ctx.lineWidth=1.4;
    if(clipPoly([P(r.wa0,WIN_SILL,D0-0.005),P(r.wa1,WIN_SILL,D0-0.005),
                 P(r.wa1,WIN_SILL+0.035,D0-0.005),P(r.wa0,WIN_SILL+0.035,D0-0.005)])) ctx.stroke();
    ctx.strokeStyle=light?"rgba(255,255,255,0.85)":"rgba(180,205,235,0.3)";
    ctx.lineWidth=1.1;
    for(var mi=1;mi<=r.mul;mi++){
      var mu2=r.wa0+(r.wa1-r.wa0)*mi/(r.mul+1);
      strokeLine3(P(mu2,WIN_SILL,D0-0.005),P(mu2,WH-0.12,D0-0.005),
        light?"rgba(255,255,255,0.7)":"rgba(180,205,235,0.22)",1);
    }
    ctx.restore();
  }
  /* 마루 널 */
  var pl2=light?"rgba(120,96,64,0.14)":"rgba(255,255,255,0.05)";
  for(i=0;i<L.length;i++){
    for(var pk2=1;pk2<5;pk2++){
      var pd2=pk2*(ROOM_DEP-0.2)/5;
      strokeLine3(P(L[i].u0+0.05,0.004,D0-pd2),P(L[i].u1-0.05,0.004,D0-pd2),pl2,0.8);
    }
  }
  /* 방 이름 */
  for(i=0;i<L.length;i++) drawBayLabel(F,L[i]);
}
function drawBayLabel(F,r){
  var b=F.b, by=F.baseY, D0=F.D0, dep=D0-ROOM_DEP+0.75;
  var pr=project([b.x+F.tx*r.uc+F.nx*dep, by+0.02, b.z+F.tz*r.uc+F.nz*dep]);
  if(!pr) return;
  var sel=(S.wbay===r.i), light=S.theme==="light";
  ctx.font="800 9.5px -apple-system,system-ui,sans-serif";
  var tw=ctx.measureText(r.name).width, w=tw+13, h=15;
  ctx.fillStyle=sel?"rgba(0,122,255,0.94)":(light?"rgba(255,255,255,0.86)":"rgba(28,30,36,0.82)");
  roundRect(ctx,pr.x-w/2,pr.y-h/2,w,h,6); ctx.fill();
  ctx.fillStyle=sel?"#fff":(light?"#3A4250":"#DDE2EA");
  ctx.textAlign="center"; ctx.textBaseline="middle";
  ctx.fillText(r.name,pr.x,pr.y+0.5);
}
/* 정보 칩 — 오른쪽 위 */
function drawWinChip(F,bay,st){
  var b=F.b, f=F.f;
  var room=(S.wbay<0)?"4베이 전체":(bay?bay.name:"거실");
  var t1=b.short+"동 "+unitNo(f,S.line)+"호 · "+room;
  var dayM=dayMinutes(b,f,S.line), nowM=litUntil(b,f,S.t,S.line);
  var t2="일조 "+dur(dayM)+" · 지금 "+dur(nowM)+(st.state==="sun"?" · 햇빛":" · 그늘");
  var t3="예시 4베이 평면 · 예시 호수";
  ctx.font="800 9.5px -apple-system,system-ui,sans-serif";
  var w1=ctx.measureText(t1).width;
  ctx.font="700 9px -apple-system,system-ui,sans-serif";
  var w2=ctx.measureText(t2).width;
  ctx.font="700 8px -apple-system,system-ui,sans-serif";
  var w3=ctx.measureText(t3).width;
  var bw=Math.min(VW-24,Math.max(w1,Math.max(w2,w3))+18), bh=44;
  var bx=VW-bw-10, by2=56;
  ctx.fillStyle=S.theme==="light"?"rgba(255,255,255,0.82)":"rgba(24,26,32,0.76)";
  roundRect(ctx,bx,by2,bw,bh,10); ctx.fill();
  ctx.textAlign="center"; ctx.textBaseline="middle";
  ctx.font="800 9.5px -apple-system,system-ui,sans-serif";
  ctx.fillStyle=S.theme==="light"?"#2A3038":"#EDF1F7";
  ctx.fillText(t1,bx+bw/2,by2+11);
  ctx.font="700 9px -apple-system,system-ui,sans-serif";
  ctx.fillStyle=st.state==="sun"?"#D97800":(S.theme==="light"?"#70757D":"#A8AEB8");
  ctx.fillText(t2,bx+bw/2,by2+24);
  ctx.font="700 8px -apple-system,system-ui,sans-serif";
  ctx.fillStyle=S.theme==="light"?"rgba(112,117,125,0.9)":"rgba(150,157,168,0.9)";
  ctx.fillText(t3,bx+bw/2,by2+35.5);
}
/* ══════════════════════════════════════════════════════════════════
   v266 · 창가 미니 평면도 — 직방처럼 지금 방·바라보는 방향·방위
     · 북쪽이 위인 예시 4베이 평면. 방을 누르면 그 방으로 시점이 간다.
     · 평면 좌표: u(정면 파사드, 밖에서 볼 때 좌→우) · dep(창에서 안쪽)
   ══════════════════════════════════════════════════════════════════ */
function planGeom(){
  var ctl=el.ctlbar?el.ctlbar.getBoundingClientRect():null;
  var cvr=cv.getBoundingClientRect();
  var bottom=ctl?Math.max(54,(cvr.bottom-ctl.top)+10):66;
  var fsNow=!!(R.host&&R.host.classList&&R.host.classList.contains("s3-fs"));
  /* v266 — 카드는 좁아서 조금 작게, 전체화면은 크게 */
  var pw=fsNow?clamp(VW*0.30,86,116):clamp(VW*0.26,72,88), ph=pw*0.78+13;
  return {x:VW-pw-16, y:VH-ph-bottom-2, w:pw, h:ph};
}
function drawMiniPlan(F,bay){
  PLANHIT.length=0;
  var G=planGeom(), BW=F.bays, b=F.b, light=S.theme==="light";
  var Fd=rad(b.front), cf=Math.cos(Fd), sf=Math.sin(Fd);
  function PP(u,dep){ return [u*(-cf)+dep*(-sf), u*(-sf)+dep*cf]; }
  var corners=[], i, j, R, pp;
  for(i=0;i<BW.list.length;i++){
    R=BW.list[i];
    var q=[[R.u0,0],[R.u1,0],[R.u1,ROOM_DEP],[R.u0,ROOM_DEP]];
    for(j=0;j<4;j++){ pp=PP(q[j][0],q[j][1]); corners.push(pp); }
  }
  var mnx=1e9,mxx=-1e9,mny=1e9,mxy=-1e9;
  for(i=0;i<corners.length;i++){
    mnx=Math.min(mnx,corners[i][0]); mxx=Math.max(mxx,corners[i][0]);
    mny=Math.min(mny,corners[i][1]); mxy=Math.max(mxy,corners[i][1]);
  }
  var padX=9, padT=7, padB=15;
  var sc=Math.min((G.w-2*padX)/Math.max(0.6,mxx-mnx),(G.h-padT-padB)/Math.max(0.6,mxy-mny));
  var ox=G.x+G.w/2-(mnx+mxx)/2*sc, oy=G.y+padT+(G.h-padT-padB)/2-(mny+mxy)/2*sc;
  function SX(a){ return ox+a*sc; }
  function SY(a){ return oy+a*sc; }

  /* 카드 */
  ctx.save();
  ctx.shadowColor=light?"rgba(16,24,40,.16)":"rgba(0,0,0,.55)";
  ctx.shadowBlur=12; ctx.shadowOffsetY=3;
  roundRect(ctx,G.x,G.y,G.w,G.h,12);
  ctx.fillStyle=light?"rgba(255,255,255,.90)":"rgba(26,28,34,.88)";
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle=light?"rgba(60,60,67,.10)":"rgba(255,255,255,.14)";
  ctx.lineWidth=1; ctx.stroke();

  /* 방 — 창가 면을 밝은 선으로, 고른 방은 파란 테두리 */
  for(i=0;i<BW.list.length;i++){
    R=BW.list[i];
    var on=(S.wbay===R.i);
    var poly2=[PP(R.u0,0),PP(R.u1,0),PP(R.u1,ROOM_DEP),PP(R.u0,ROOM_DEP)];
    var sp=[];
    for(j=0;j<4;j++) sp.push([SX(poly2[j][0]),SY(poly2[j][1])]);
    ctx.beginPath(); ctx.moveTo(sp[0][0],sp[0][1]);
    for(j=1;j<4;j++) ctx.lineTo(sp[j][0],sp[j][1]);
    ctx.closePath();
    ctx.fillStyle=on?(light?"rgba(10,132,255,.15)":"rgba(10,132,255,.26)")
      :(light?"rgba(238,240,244,.96)":"rgba(50,54,64,.92)");
    ctx.fill();
    ctx.strokeStyle=on?"rgba(10,132,255,.9)":(light?"rgba(126,134,146,.46)":"rgba(152,162,178,.38)");
    ctx.lineWidth=on?1.4:0.9; ctx.stroke();
    var w0=PP(R.wa0,0), w1=PP(R.wa1,0);
    ctx.beginPath();
    ctx.moveTo(SX(w0[0]),SY(w0[1])); ctx.lineTo(SX(w1[0]),SY(w1[1]));
    ctx.strokeStyle=on?"#0A84FF":(light?"rgba(92,152,222,.9)":"rgba(120,180,255,.82)");
    ctx.lineWidth=on?2.6:1.9; ctx.stroke();
    PLANHIT.push({i:R.i,poly:sp});
  }

  /* v315 — 해 방향 광선. 여태 이 자리의 주황 부채꼴은 '지금 보는 방향(시야)'이었는데
     태양 광선으로 읽혔다(사용자 제보: '그늘이라면서 해가 창을 뚫고 들어온다').
     시야는 슬레이트색으로 바꾸고, 해는 실제 방위각으로 따로 그린다. 배지·마루와
     같은 shadeAt 결과를 쓰므로 셋이 어긋나지 않는다. */
  var stPlan=shadeAt(F.b,F.f,S.t,S.line), sunPlan=sunAt(S.t);
  var svFace=sunVec(Math.max(sunPlan.alt,0.1),sunPlan.az);
  if(bay && sunPlan.alt>0.5 && (svFace.x*F.nx+svFace.z*F.nz)>SUN_FACE_MIN){
    var rotP=rad(F.b.rot);
    var svP=sunVec(sunPlan.alt,sunPlan.az);
    var ucP=svP.x*Math.cos(rotP)+svP.z*Math.sin(rotP);         /* 해의 평면 u 성분 */
    var dcP=svP.x*Math.sin(rotP)-svP.z*Math.cos(rotP);         /* +면 안쪽, -면 바깥 */
    var wuP=(bay.wa0+bay.wa1)/2;
    var wcP=PP(wuP,0), dP=PP(ucP,dcP);
    var dL=Math.hypot(dP[0],dP[1])||1, uxP=dP[0]/dL, uyP=dP[1]/dL;
    var px0=SX(wcP[0]), py0=SY(wcP[1]);
    var lit=(stPlan.state==="sun");
    var outPx=clamp(7*sc,9,26);
    ctx.save();
    roundRect(ctx,G.x+1,G.y+1,G.w-2,G.h-2,11); ctx.clip();
    /* 바깥 광선 — 해가 어느 쪽에서 드는지 */
    ctx.beginPath();
    ctx.moveTo(px0+uxP*outPx,py0+uyP*outPx);
    ctx.lineTo(px0+uxP*3,py0+uyP*3);
    ctx.strokeStyle=lit?"#FF9F0A":(light?"rgba(226,140,40,.5)":"rgba(255,190,110,.45)");
    ctx.lineWidth=lit?1.8:1.3; ctx.lineCap="round";
    if(!lit) ctx.setLineDash([2.2,2.2]);
    ctx.stroke(); ctx.setLineDash([]);
    /* 햇살이 들어오는 방향이면, 바닥 안쪽으로 번지는 따뜻한 쐐기 */
    if(lit){
      var angP=Math.atan2(uyP,uxP)+Math.PI;
      var inM=clamp((2.30-0.5)/Math.tan(rad(Math.max(sunPlan.alt,4))),1.4,ROOM_DEP*0.9);
      var ex=px0+Math.cos(angP)*inM*sc, ey=py0+Math.sin(angP)*inM*sc;
      var hwP=Math.max(2.4,(bay.wa1-bay.wa0)*0.32*sc);
      var nxP=-Math.sin(angP)*hwP, nyP=Math.cos(angP)*hwP;
      ctx.beginPath(); ctx.moveTo(px0,py0);
      ctx.lineTo(ex+nxP,ey+nyP); ctx.lineTo(ex-nxP,ey-nyP); ctx.closePath();
      ctx.fillStyle=light?"rgba(255,170,52,.5)":"rgba(255,198,116,.45)"; ctx.fill();
      ctx.beginPath(); ctx.arc(px0+uxP*outPx,py0+uyP*outPx,1.9,0,Math.PI*2);
      ctx.fillStyle="#FFC24D"; ctx.fill();
    } else if(stPlan.state==="shade"){
      /* 그늘 — 다른 동에 가렸다. 광선이 창 밖에서 끊긴다(가림 막대) */
      var bx0=px0+uxP*outPx*0.62, by0=py0+uyP*outPx*0.62;
      var px2=-uyP*3.0, py2=uxP*3.0;
      ctx.beginPath(); ctx.moveTo(bx0-px2,by0-py2); ctx.lineTo(bx0+px2,by0+py2);
      ctx.strokeStyle=light?"rgba(120,96,72,.85)":"rgba(220,200,170,.75)";
      ctx.lineWidth=2; ctx.stroke();
    }
    ctx.restore();
  }

  /* 지금 보는 방·시선 부채꼴 — 해가 아니다(슬레이트색) */
  if(bay){
    var ucur=bay.uc+clamp(S.wu,-(bay.w/2-0.45),(bay.w/2-0.45));
    var dp=PP(ucur,clamp(S.wt,0.8,ROOM_DEP-0.1));
    var dx=SX(dp[0]), dy=SY(dp[1]);
    var hf=Math.atan((VW*0.5)/focal)*180/Math.PI;   /* 화각 반각 */
    var rr=Math.max(15,Math.min(G.w,G.h)*0.46);
    ctx.save();
    roundRect(ctx,G.x+1,G.y+1,G.w-2,G.h-2,11); ctx.clip();
    var wg=ctx.createRadialGradient(dx,dy,0,dx,dy,rr);
    wg.addColorStop(0,light?"rgba(72,120,186,.34)":"rgba(120,168,230,.34)");
    wg.addColorStop(1,light?"rgba(72,120,186,0)":"rgba(120,168,230,0)");
    ctx.beginPath(); ctx.moveTo(dx,dy);
    for(var a=S.wyaw-hf;a<=S.wyaw+hf+0.01;a+=2){
      ctx.lineTo(dx+Math.sin(rad(a))*rr, dy-Math.cos(rad(a))*rr);
    }
    ctx.closePath(); ctx.fillStyle=wg; ctx.fill();
    ctx.beginPath(); ctx.moveTo(dx,dy);
    ctx.lineTo(dx+Math.sin(rad(S.wyaw))*rr*0.92, dy-Math.cos(rad(S.wyaw))*rr*0.92);
    ctx.strokeStyle=light?"rgba(52,110,180,.75)":"rgba(150,196,255,.8)";
    ctx.lineWidth=1.2; ctx.stroke();
    ctx.restore();
    ctx.beginPath(); ctx.arc(dx,dy,3.2,0,Math.PI*2);
    ctx.fillStyle=light?"#3E7CC4":"#8CC0FF"; ctx.fill();
    ctx.strokeStyle="rgba(255,255,255,.95)"; ctx.lineWidth=1.3; ctx.stroke();
  }

  /* 방위 — 북쪽이 위. v315: 글자가 마루(나무 바탕) 위에 그대로 얹혀 거의 안 보였다.
     각 글자에 카드색 알약 배경을 깔아 대비를 올린다. */
  (function () {
    function tag(txt, cx, cy, fg) {
      ctx.font = "800 7.5px -apple-system,system-ui,sans-serif";
      var tw = ctx.measureText(txt).width, w = tw + 9, h = 12;
      ctx.fillStyle = light ? "rgba(255,255,255,.94)" : "rgba(26,28,34,.94)";
      roundRect(ctx, cx - w / 2, cy - h / 2, w, h, 5.5); ctx.fill();
      ctx.strokeStyle = light ? "rgba(60,60,67,.14)" : "rgba(255,255,255,.22)";
      ctx.lineWidth = 0.8; ctx.stroke();
      ctx.fillStyle = fg; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(txt, cx, cy + 0.4);
    }
    tag("북", G.x + G.w / 2, G.y - 7, light ? "#E03A2C" : "#FF6E60");
    tag("남", G.x + G.w / 2, G.y + G.h + 7, light ? "#3A4250" : "#DDE2EC");
    tag("서", G.x - 7, G.y + G.h / 2, light ? "#3A4250" : "#DDE2EC");
    tag("동", G.x + G.w + 7, G.y + G.h / 2, light ? "#3A4250" : "#DDE2EC");
  })();

  /* 작은 표기 — 예시 평면 */
  ctx.font="700 6.8px -apple-system,system-ui,sans-serif";
  ctx.fillStyle=light?"rgba(122,128,138,.95)":"rgba(158,166,180,.9)";
  ctx.fillText("예시 4베이 평면",G.x+G.w/2,G.y+G.h-6.5);

  if(el.viz) el.viz.style.setProperty("--planH",Math.max(0,Math.round(VH-G.y)-70)+"px");
  PLANBOX=G;
}
var PLANBOX=null;
function inPoly2(poly,x,y){
  var c=false;
  for(var i=0,j=poly.length-1;i<poly.length;j=i++){
    var a=poly[i], b=poly[j];
    if(((a[1]>y)!==(b[1]>y)) && (x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])) c=!c;
  }
  return c;
}
function clipNear(cp){
  var out=[], i;
  for(i=0;i<cp.length;i++){
    var a=cp[i], b=cp[(i+1)%cp.length];
    var ain=a.z>=NEAR, bin=b.z>=NEAR;
    if(ain) out.push(scr(a));
    if(ain!==bin){
      var t=(NEAR-a.z)/(b.z-a.z);
      out.push(scr({x:a.x+(b.x-a.x)*t, y:a.y+(b.y-a.y)*t, z:NEAR}));
    }
  }
  return out;
}
function clipRect2(poly,u0,u1,d0,d1){
  function clip(pts,inside,inter){
    var out=[];
    for(var i=0;i<pts.length;i++){
      var a=pts[i], b=pts[(i+1)%pts.length];
      var ai=inside(a), bi=inside(b);
      if(ai) out.push(a);
      if(ai!==bi) out.push(inter(a,b));
    }
    return out;
  }
  var p=poly;
  p=clip(p,function(q){return q[0]>=u0;},function(a,b){var t=(u0-a[0])/(b[0]-a[0]);return [u0,a[1]+(b[1]-a[1])*t];});
  p=clip(p,function(q){return q[0]<=u1;},function(a,b){var t=(u1-a[0])/(b[0]-a[0]);return [u1,a[1]+(b[1]-a[1])*t];});
  p=clip(p,function(q){return q[1]>=d0;},function(a,b){var t=(d0-a[1])/(b[1]-a[1]);return [a[0]+(b[0]-a[0])*t,d0];});
  p=clip(p,function(q){return q[1]<=d1;},function(a,b){var t=(d1-a[1])/(b[1]-a[1]);return [a[0]+(b[0]-a[0])*t,d1];});
  return p;
}

/* ══════════════════════════════════════════════════════════════════
   10. UI
   ══════════════════════════════════════════════════════════════════ */
var el={
  metaSun:R.getElementById("metaSun"), metaDir:R.getElementById("metaDir"),
  metaShadow:R.getElementById("metaShadow"),
  timeLabel:R.getElementById("timeLabel"), sunPhase:R.getElementById("sunPhase"),
  verdict:R.getElementById("verdict"), verdictIcon:R.getElementById("verdictIcon"),
  verdictTitle:R.getElementById("verdictTitle"), verdictSub:R.getElementById("verdictSub"),
  statNow:R.getElementById("statNow"), statDay:R.getElementById("statDay"),
  tblLab:R.getElementById("tblLab"), tbl:R.querySelector("#tbl tbody"),
  dial:R.getElementById("dial"), strip:R.getElementById("strip"),
  cN:R.querySelector(".compass .n"), cS:R.querySelector(".compass .s"),
  sb:R.getElementById("sb"), timeRange:R.getElementById("timeRange"),
  sunDetail:R.getElementById("sunDetail"), dragHint:R.getElementById("dragHint"),
  sundot:R.getElementById("sundot"), viz:R.getElementById("viz"),
  floorRange:R.getElementById("floorRange"), floorVal:R.getElementById("floorVal"),
  floorMax:R.getElementById("floorMax"), zoomBadge:R.getElementById("zoomBadge"),
  terrSlope:R.getElementById("terrSlope"), terrRelief:R.getElementById("terrRelief"),
  terrHigh:R.getElementById("terrHigh"), terrLow:R.getElementById("terrLow"),
  terrNote:R.getElementById("terrNote"), visBadge:R.getElementById("visBadge"),
  fsUnitTxt:null, fsUnit:null,
  sunShadow:R.getElementById("sunShadow"),
  fsScrim:R.getElementById("fsScrim"), fsSheetX:R.getElementById("fsSheetX"),
  linebar:R.getElementById("linebar"),
  dockFold:R.getElementById("dockFold"), dockFoldTxt:R.getElementById("dockFoldTxt"),
  bays:R.getElementById("bays"), dists:R.getElementById("dists"),
  ctlbar:R.getElementById("ctlbar"),
  fsSheetTitle:R.getElementById("fsSheetTitle"),
  z6Panel:R.getElementById("z6Panel"), z6Close:R.getElementById("z6Close"),
  z6Sun:R.getElementById("z6Sun"), z6SunSt:R.getElementById("z6SunSt"),
  dock:R.querySelector('[data-s3="time"]')
};

function syncDockCss(){
  if(R.host) R.host.classList.toggle("dock-min",!!S.dockMin);
  if(el.dockFold){
    el.dockFold.setAttribute("aria-expanded",S.dockMin?"false":"true");
    el.dockFold.setAttribute("aria-label",S.dockMin?"아래 독 펼치기":"아래 독 접기");
  }
  if(el.dockFoldTxt) el.dockFoldTxt.textContent=S.dockMin?"펼치기":"접기";
}
function buildSelect(){
  var html="";
  for(var i=0;i<D.length;i++){
    if(S.blk>=0 && D[i].blk!==S.blk) continue;
    html+='<option value="'+i+'">'+D[i].name+' · '+BLOCKS[D[i].blk].name+' · 최고 '+D[i].f+'층</option>';
  }
  el.sb.innerHTML=html;
  el.sb.value=String(S.sel);
}
function buildStrip(){
  var h="";
  for(var i=0;i<12;i++) h+='<button data-h="'+(7+i)+'" aria-label="'+(7+i)+'시"></button>';
  el.strip.innerHTML=h;
}
var cacheDay={};
function dayCached(b,f,line,sn){
  var k=b.id+"|"+f+"|"+line+"|"+sn;
  if(cacheDay[k]!==undefined) return cacheDay[k];
  var keep=S.season; S.season=sn;
  var v=dayMinutes(b,f,line);
  S.season=keep;
  cacheDay[k]=v;
  return v;
}
function floorsOf(b){
  var max=b.f, fs=[5,15,25,max];
  var out=[];
  for(var i=0;i<fs.length;i++){
    var f=Math.min(fs[i],max);
    if(f<1) continue;
    if(out.indexOf(f)<0) out.push(f);
  }
  return out;
}
function setTxt(e,t){ if(e&&e.textContent!==t) e.textContent=t; }
function updateUI(){
  updateTimeUI(0, true);
  updateDetailUI();
}
/* 시간에 따라 매 프레임 바뀌는 것 — 값이 같으면 DOM 을 건드리지 않는다 */
function updateTimeUI(now, full){
  var b=mainBox(), f=unitFloor(), line=S.line;
  var sun=sunAt(S.t), sp=daySpan();
  /* v315 — 그림자 길이 숫자 수정. v293 은 화면에 그리는 길이(120~215m)를 '그림자 최대'로
     적고 고도가 높을수록 길게 만들었던 탓에, 13:55(27.2°) 215m > 16:30(7.3°) 134m 로
     태양이 낮을수록 짧아지는 거꾸로 된 수가 나왔다(사용자 제보).
     이제 단지에서 가장 높은 동(높이 H)이 자기 발치에 드리우는 물리 길이 H/tan(고도) 를
     그대로 적는다 — 낮을수록 길어진다. 화면 그림자는 900m 까지만 그으므로, 그보다 길면
     '끝은 옅게'로 밝힌다. */
  var tallH=0;
  for(var i=0;i<B.length;i++) tallH=Math.max(tallH,B[i].H);
  var shl=sun.alt>1? Math.round(tallH/Math.tan(rad(sun.alt))) : 0;
  var shTxt=shl>=200? String(Math.round(shl/10)*10) : String(shl);
  setTxt(el.metaSun,sun.alt>0.6?"☀":"☾");
  setTxt(el.metaDir,dirName(sun.az)+(sun.alt>0?"":" (지평선 아래)"));
  setTxt(el.metaShadow, sun.alt>6 ? ("그림자 최대 "+Number(shTxt).toLocaleString()+"m"+(shl>880?" · 끝은 옅게":""))
    : (sun.alt>1 ? "해가 낮아 그림자가 매우 길어요" : "해가 진 시간"));
  var sd='<b>☀</b> 일출 '+hhmm(sp.rise,1)+' · 일몰 '+hhmm(sp.set,1)+' · 낮 '+dur(sp.set-sp.rise);
  if(el.sunDetail.innerHTML!==sd) el.sunDetail.innerHTML=sd;
  setTxt(el.timeLabel,hhmm(S.t));
  setTxt(el.sunPhase,(Math.abs(S.t-sp.noon)<8?"남중":(S.t<sp.noon?"오전":"오후"))+" · 고도 "+sun.alt.toFixed(1)+"°");
  if(el.sunShadow) setTxt(el.sunShadow, sun.alt>6 ? ("그림자 "+Number(shTxt).toLocaleString()+"m"+(shl>880?" · 끝은 옅게":"")) : "");
  el.dial.style.transform="rotate("+(-(viewAz()-180))+"deg)";
  /* v291 — N·S 글자가 같이 돌아가면 납작하게 짜그러진 것처럼 보인다. 링만 돌리고
     글자는 제자리에 세워 둔다(아이폰 나침반과 같은 방식). */
  if(el.cN||el.cS){
    var cth=(viewAz()-180);
    if(el.cN) el.cN.style.transform="translateX(-50%) rotate("+cth+"deg)";
    if(el.cS) el.cS.style.transform="translateX(-50%) rotate("+cth+"deg)";
  }
  if(el.sundot){
    var sa=rad(sun.az), rr=12.5;
    el.sundot.style.transform="translate("+(rr*Math.sin(sa)).toFixed(1)+"px,"+(-rr*Math.cos(sa)).toFixed(1)+"px)";
    el.sundot.style.opacity=sun.alt>0?"1":"0.25";
  }
  if(!el.timeRange.matches(":active")){
    var tv=String(Math.round(S.t/5)*5);
    if(el.timeRange.value!==tv) el.timeRange.value=tv;
  }
  /* 무거운 부분은 재생 중 100~180ms 간격으로만 */
  if(full || now-UI_T.v>100){ updateVerdict(b,f,line,sun); UI_T.v=now; }
  if(full || now-UI_T.s>180){ updateStrip(b,f,line); UI_T.s=now; }
}
var UI_T={v:0,s:0};
function updateVerdict(b,f,line,sun){
  var v=shadeAt(b,f,S.t,line);
  var icons={sun:"☀️",shade:"🌥",back:"🌥",night:"🌙",graze:"🌤"};
  var title={sun:"햇빛이 들어와요",shade:"다른 동에 가려져 있어요",back:"해가 반대편이에요",night:"아직 해가 떠 있지 않아요",graze:"해가 창면을 스쳐 지나가요"};
  var st=v.state==="sun"?"sun":(v.state==="night"?"night":"shade");
  if(el.verdict.getAttribute("data-state")!==st) el.verdict.setAttribute("data-state",st);
  setTxt(el.verdictIcon,icons[v.state]);
  setTxt(el.verdictTitle,title[v.state]);
  var sub=SEASONS[S.season].label+" "+hhmm(S.t)+" · "+BLOCKS[b.blk].name+" "+b.name+" "+unitNo(f,line)+"호 "+f+"층 "+dirName(b.front)+" 창";
  sub+=" · 표고 "+Math.round(b.gy+(f-1)*FLOOR_H)+"m";
  if(v.state==="shade") sub+= v.occ ? (" · "+(v.occ.name===b.name?"같은 동 다른 코어":v.occ.name)+" 그림자") : " · 지형(능선)에 가림";
  setTxt(el.verdictSub,sub);
  setTxt(el.statNow,dur(litUntil(b,f,S.t,line)));
}
function updateStrip(b,f,line){
  var btns=el.strip.children;
  for(var s2=0;s2<btns.length;s2++){
    var h=7+s2, t=h*60+30;
    var st2=shadeAt(b,f,t,line);
    var cls=(st2.state==="sun"?"on":(st2.state==="night"?"night":""));
    if(Math.floor(S.t/60)===h) cls+=" now";
    if(btns[s2].className!==cls) btns[s2].className=cls;
  }
}
/* 동·층·계절이 바뀔 때만 — 표 다시 그리기 포함 */
function updateDetailUI(){
  var b=mainBox(), f=unitFloor(), line=S.line;
  setTxt(el.statDay,dur(dayCached(b,f,line,S.season)));
  setTxt(el.statDay.nextElementSibling,SEASONS[S.season].label+" 하루 일조 시간");
  /* 표 */
  setTxt(el.tblLab,BLOCKS[b.blk].name+" "+b.name+" · "+(101+line)+" 라인 층별 일조");
  var fs=floorsOf(b), head="";
  for(var hi=0;hi<fs.length;hi++) head+="<th>"+(hi===fs.length-1&&b.f>25?"최고 "+fs[hi]+"층":fs[hi]+"층")+"</th>";
  R.querySelector("#tbl thead tr").innerHTML="<th>계절</th>"+head;
  var rows=[["spring","봄","e"],["summer","여름","s"],["autumn","가을","w"],["winter","겨울","w"]];
  var th="";
  for(var r=0;r<rows.length;r++){
    th+="<tr><td><span class='sw "+rows[r][2]+"'></span>"+rows[r][1]+"</td>";
    for(var fi=0;fi<fs.length;fi++){
      var val=dayCached(b,fs[fi],line,rows[r][0]);
      th+="<td class='"+(fs[fi]===f?"hi":"")+"'>"+dur(val)+"</td>";
    }
    th+="</tr>";
  }
  el.tbl.innerHTML=th;
  setTxt(el.floorVal,String(f));
  setTxt(el.floorMax,"/"+b.f);
  buildLinebar(f);
  var zt=(S.mode==="window"?S.wzoom:S.zoom).toFixed(1)+"×";
  if(el.zoomBadge.textContent!==zt) el.zoomBadge.textContent=zt;
}
/* v266 — 101·102·103 라인 대신 "2002호" 처럼 호수로 고른다 */
function buildLinebar(f){
  if(!el.linebar) return;
  var fv=f||unitFloor(), sub=["1호 · 좌","2호 · 중앙","3호 · 우"], h="";
  for(var i=0;i<3;i++){
    h+='<button data-line="'+i+'" aria-pressed="'+(S.line===i?"true":"false")+'"><b>'+unitNo(fv,i)+'</b><i>'+sub[i]+'</i></button>';
  }
  if(el.linebar.getAttribute("data-f")!==String(fv)){
    el.linebar.setAttribute("data-f",String(fv)); el.linebar.innerHTML=h;
  } else {
    /* 값만 바뀌었으면 aria 만 맞춘다 */
    var bs=el.linebar.children;
    for(var j=0;j<bs.length;j++) bs[j].setAttribute("aria-pressed",j===S.line?"true":"false");
  }
}
function viewAz(){ return S.mode==="window"? S.wyaw : S.az; }

/* ── 상태 변경 ───────────────────────────────────────── */
function setSeason(sn){
  S.season=sn; cacheDay={};
  var bs=R.querySelectorAll("#seasons .season");
  for(var i=0;i<bs.length;i++) bs[i].setAttribute("aria-pressed", bs[i].getAttribute("data-season")===sn?"true":"false");
  var sp=daySpan();
  S.t=Math.round(sp.noon/5)*5;
  S.dirty=true; updateUI(); draw();
}
function setTime(t){
  S.t=clamp(Math.round(t/5)*5,420,1080);
  S.dirty=true; updateUI(); draw();
}
function syncBayChips(){
  var bs=R.querySelectorAll("#bays button");
  for(var i=0;i<bs.length;i++) bs[i].setAttribute("aria-pressed", +bs[i].getAttribute("data-bay")===S.wbay?"true":"false");
}
function syncDistChips(){
  var bs=R.querySelectorAll("#dists button");
  for(var i=0;i<bs.length;i++) bs[i].setAttribute("aria-pressed", +bs[i].getAttribute("data-dist")===S.wdist?"true":"false");
}
function setView(v){
  S.view=v;
  var bs=R.querySelectorAll("#views button");
  for(var i=0;i<bs.length;i++) bs[i].setAttribute("aria-pressed", bs[i].getAttribute("data-view")===v?"true":"false");
  if(v==="window"){ setMode("window"); S.dirty=true; draw(); return; }
  setMode("plan");
  var map={all:[164,34],s:[186,32],se:[150,34],sw:[222,34]};
  var m=map[v]||map.all;
  var vc=blkCenter(S.blk);
  /* v300 — 각도·고도·배율·중심을 한 번에 easeOutCubic 으로 옮긴다 */
  camTween({az:m[0], polar:m[1], zoom:(v==="all"?1.4:1.2), tx:vc.x, tz:vc.z}, 560, "view");
  S.zoomLock=false;                 /* v311 — 시점 프리셋은 구도에 맞춰 다시 잡는다 */
  S.wdist=1; syncDistChips();
  S.autoPause=0;
  S.dirty=true;
}
function focusBlock(k,instant){
  var c=blkCenter(k);
  if(instant||S.mode==="window"){
    S.txT=c.x; S.tzT=c.z;
    if(instant){ S.tx=c.x; S.tz=c.z; }
  }else{
    /* v300 — 동을 고르면 시점이 '툭' 옮겨가지 않고 520ms 동안 부드럽게 따라간다 */
    camTween({tx:c.x, tz:c.z}, 520, "block");
  }
  S.dirty=true;
}
/* 창가 모드 기본 시점 — 방이면 프리셋 거리·화각, 4베이면 궤도 거리·고도 */
function windowBase(){
  var F=roomFrame();
  S.wManual=false; S.wu=0; S.wuT=0;
  if(S.wbay<0){
    var od=ODIST[clamp(S.wdist,0,2)];
    var az=Math.atan2(F.nx,-F.nz)*180/Math.PI;
    if(az<0) az+=360;
    S.wyaw=az; S.wyawT=az;
    S.wpitch=od.e; S.wpitchT=od.e;
    S.wzoomT=clamp(od.z,ZMIN_W,ZMAX_W);
  }else{
    var wd=WDIST[clamp(S.wdist,0,2)];
    var wy=winBaseYaw();
    S.wyaw=wy; S.wyawT=wy;
    S.wt=wd.t; S.wtT=wd.t;
    S.wpitch=wd.p; S.wpitchT=wd.p;
    S.wzoomT=clamp(wd.z,ZMIN_W,ZMAX_W);
  }
  if(Math.abs(S.wzoomT-S.wzoom)<0.001) S.wzoom=S.wzoomT;
  return {F:F};
}
function setWinHint(){
  if(!el.dragHint) return;
  el.dragHint.textContent=(S.wbay<0)
    ? "끌어서 돌려 보기 · 두 손가락으로 확대·이동"
    : "끌어서 둘러보기 · 두 손가락으로 확대·이동";
}
function setMode(m){
  if(S.mode===m) return;
  if(m==="window"){ closeUnits(); shutSheetNow(); }
  S.mode=m;
  if(m==="window"){ windowBase(); setWinHint(); updateFocal(); }
  else if(el.dragHint){ el.dragHint.textContent="손가락으로 돌려 보세요 · 두 손가락 확대·이동"; }
  el.viz.classList.toggle("win",m==="window");
  if(m!=="window"&&el.viz) el.viz.style.setProperty("--planH","0px");
  updateFocal(); S.dirty=true; updateUI(); draw();
}
function setBay(i){
  S.wbay=clamp(i,-1,BAY_SPEC.length-1);
  syncBayChips();
  if(S.mode==="window"){ windowBase(); setWinHint(); }
  S.dirty=true; updateUI(); draw();
}
function setDist(i){
  S.wdist=clamp(i,0,2);
  syncDistChips();
  if(S.mode==="window"){
    if(S.wbay<0){
      var od=ODIST[S.wdist];
      S.wzoomT=clamp(od.z,ZMIN_W,ZMAX_W);
      S.wpitchT=od.e; S.wManual=false;
    }else{
      var wd=WDIST[S.wdist];
      S.wtT=wd.t; S.wpitchT=wd.p; S.wManual=false;
      S.wzoomT=clamp(wd.z,ZMIN_W,ZMAX_W);
    }
  }else{
    /* v311 — 사용자 제보 "가까이가 파랗게 선택됐는데 배율은 0.8×로 멀리 있다".
       원인: 예전에는 zoomT 만 세우고 곧바로 focusBlock→camTween 을 걸었는데,
       그 tween 의 to.zoom 이 '지금 배율'이라 같은 프레임에 zoomT 를 되돌려 놓았다
       (tick 의 TWEEN 블록이 매 프레임 S.zoomT=S.zoom 을 쓴다).
       이제 배율과 중심을 한 tween 으로 함께 옮긴다 — 배율이 실제로 따라온다. */
    var z=clamp([1.95,1.34,0.9][S.wdist],ZMIN,ZMAX);
    var to={zoom:z};
    if(S.wdist===0){ var c0=blkCenter(S.blk); to.tx=c0.x; to.tz=c0.z; }
    camTween(to,560,"dist");
    S.zoomT=z;
    S.zoomLock=true;
    S.vaz=0; S.vpolar=0;
  }
  S.dirty=true; updateUI(); draw();
}
function setBuilding(i){
  S.sel=clamp(i,0,D.length-1);
  el.sb.value=String(S.sel);
  var b=mainBox();
  if(S.floor>b.f) S.floor=b.f;
  el.floorRange.max=String(b.f);
  el.floorRange.value=String(S.floor);
  if(S.blk>=0 && D[S.sel].blk!==S.blk){
    S.blk=D[S.sel].blk;
    var bb=R.querySelectorAll("#blkbar button");
    for(var q=0;q<bb.length;q++) bb[q].setAttribute("aria-pressed", +bb[q].getAttribute("data-blk")===S.blk?"true":"false");
    buildSelect(); el.sb.value=String(S.sel);
  }
  if(S.mode!=="window") focusBlock(S.blk);
  if(S.mode==="window") windowBase();
  S.dirty=true; updateUI(); draw();
}
function setFloor(f){
  var b=mainBox();
  S.floor=clamp(Math.round(f),1,b.f);
  if(S.mode==="window") windowBase();
  S.dirty=true; updateUI(); draw();
}
function setLine(l){
  S.line=clamp(l,0,2);
  var bs=R.querySelectorAll("#linebar button");
  for(var i=0;i<bs.length;i++) bs[i].setAttribute("aria-pressed", +bs[i].getAttribute("data-line")===S.line?"true":"false");
  if(S.mode==="window") windowBase();
  S.dirty=true; updateUI(); draw();
}
function setBlk(k){
  S.blk=k;
  var bs=R.querySelectorAll("#blkbar button");
  for(var i=0;i<bs.length;i++) bs[i].setAttribute("aria-pressed", +bs[i].getAttribute("data-blk")===k?"true":"false");
  var cur=dongSel(), target=S.sel;
  if(k>=0 && cur.blk!==k){
    for(var j=0;j<D.length;j++){ if(D[j].blk===k){ target=j; break; } }
  }
  S.sel=target;
  buildSelect();
  var b=mainBox();
  if(S.floor>b.f) S.floor=b.f;
  el.floorRange.max=String(b.f);
  el.floorRange.value=String(S.floor);
  focusBlock(k);
  S.zoomT=S.mode==="window"?S.zoomT:1;
  if(S.mode==="window") windowBase();
  S.dirty=true; updateUI(); draw();
}
function setZoom(z){
  S.zoomT=clamp(z,ZMIN,ZMAX);
  S.zoom=clamp(S.zoomT,ZMIN,ZMAX);
  S.anim=false;
  S.zoomLock=true;                 /* v311 — 손으로 정한 배율은 구도 맞춤이 덮지 않는다 */
  syncZoomBadge();
  S.dirty=true;
}
/* v311 — +/− 버튼은 한 번에 '툭' 뛰지 않고 240ms 동안 부드럽게 옮긴다 */
function zoomStep(f){
  if(S.mode==="window"){ setWZoom(S.wzoom*f); updateFocal(); S.dirty=true; draw(); return; }
  camTween({zoom:clamp(S.zoom*f,ZMIN,ZMAX)},240,"zoom");
  S.dirty=true;
}
/* v291 — 배지 숫자는 실제 배율을 따라간다. 예전에는 구도 자동 맞춤(fitSiteZoom)이
   줌을 바꿀 때 배지를 다시 쓰지 않아 `1.1×` 라고 적혀 있는데 실제로는 0.6배로
   멀리서 보는(건물이 작게 보이는) 어긋난 상태가 있었다. */
function syncZoomBadge(){
  if(!el.zoomBadge) return;
  var z=(S.mode==="window"?S.wzoom:S.zoom);
  if(!fin(z)) return;
  var t=z.toFixed(1)+"×";
  if(el.zoomBadge.textContent!==t) el.zoomBadge.textContent=t;
}
/* 창가 화각 — 각 방·4베이 모두 0.55× 광각 ~ 2.6× 클로즈업 */
function setWZoom(z){
  S.wzoomT=clamp(z,ZMIN_W,ZMAX_W);
  S.wzoom=S.wzoomT;
  updateFocal();
  var t=S.wzoom.toFixed(1)+"×";
  if(el.zoomBadge.textContent!==t) el.zoomBadge.textContent=t;
  S.dirty=true;
}
/* 두 손가락 이동 — 바깥 뷰는 구역 안에서 타깃 이동, 창가 방은 실내 시점 이동 */
function panPlan(dx,dy){
  var k=radiusNow()/Math.max(60,focal);
  var fx=fwd.x, fz=fwd.z, fl=Math.sqrt(fx*fx+fz*fz)||1; fx/=fl; fz/=fl;
  S.txT=clamp(S.txT+(fx*dy-rgt.x*dx)*k, SITE_BB.x0+26, SITE_BB.x1-26);
  S.tzT=clamp(S.tzT+(fz*dy-rgt.z*dx)*k, SITE_BB.z0+26, SITE_BB.z1-26);
  S.dirty=true;
}
/* ══ v300 · 두 손가락 초점 줌 ────────────────────────────────────────
   · groundPointAt: 화면의 한 점에서 카메라 광선을 쏘아 지면과 만나는 월드 좌표.
   · keepFocal: 그 월드 점이 다시 (cx,cy) 화면 좌표에 오도록 시점(타깃)을 옮긴다.
     두 번 반복하면 충분히 수렴한다(투영이 원근이라 한 번에 정확히 풀리지 않는다). */
function groundPointAt(px,py){
  if(!focal||!fin(focal)) return null;
  var sx=(px-VW/2)/focal, sy=(VCY-py)/focal;
  var dx=fwd.x+rgt.x*sx+upv.x*sy, dy=fwd.y+rgt.y*sx+upv.y*sy, dz=fwd.z+rgt.z*sx+upv.z*sy;
  if(!fin(dx)||!fin(dy)||!fin(dz)||dy>-0.02) return null;
  var gy=TARGET.y;
  var t=(gy-cam.y)/dy;
  if(!fin(t)||t<8) return null;
  var x=cam.x+dx*t, z=cam.z+dz*t;
  if(!fin(x)||!fin(z)) return null;
  /* 지면 높이가 타깃과 다르면 한 번 더(지형 경사) */
  var gy2=groundAt(x,z)+1;
  t=(gy2-cam.y)/dy;
  if(fin(t)&&t>8){ x=cam.x+dx*t; z=cam.z+dz*t; }
  return {x:x,z:z};
}
function keepFocal(wx,wz,cx,cy){
  if(!fin(wx)||!fin(wz)) return;
  for(var it=0;it<2;it++){
    var p=project([wx,groundAt(wx,wz)+1.0,wz]);
    if(!p||!p.z) return;
    var ex=cx-p.x, ey=cy-p.y;
    if(Math.abs(ex)<0.35&&Math.abs(ey)<0.35) return;
    var k=focal/p.z;
    var a=-rgt.x*k, b=-rgt.z*k, c2=upv.x*k, d2=upv.z*k;
    var det=a*d2-b*c2;
    if(!fin(det)||Math.abs(det)<1e-6) return;
    var dtx=(ex*d2-b*ey)/det, dtz=(a*ey-ex*c2)/det;
    if(!fin(dtx)||!fin(dtz)) return;
    S.tx=clamp(S.tx+dtx, SITE_BB.x0+26, SITE_BB.x1-26);
    S.tz=clamp(S.tz+dtz, SITE_BB.z0+26, SITE_BB.z1-26);
    S.txT=S.tx; S.tzT=S.tz;
    syncTarget();
    updateCam();
  }
}
function panRoom(dx,dy){
  var F=roomFrame(), bay=F.bays.list[clamp(S.wbay,0,BAY_SPEC.length-1)];
  var k=(S.wt||3)/Math.max(80,focal);
  S.wuT=clamp(S.wuT-dx*k*2.2, -(bay.w/2-0.5), bay.w/2-0.5);
  S.wtT=clamp(S.wtT-dy*k*2.2, 1.0, ROOM_DEP-0.18);
  S.dirty=true;
}
/* ── 전체화면 시트(동·층·지형·표) ─────────────────── */
function setSheetTitle(){
  if(!el.fsSheetTitle) return;
  var z6=!!(R.host&&R.host.classList.contains("z6-open"));
  setTxt(el.fsSheetTitle, z6?"옆 구역 · 서금사6구역":"동 · 층 · 일조 자세히");
}
/* v272 — 창가로 들어갈 때는 시트를 애니메이션 없이 즉시 감춘다(내려가는 시트가 비치지 않게) */
function shutSheetNow(){
  if(!R.host) return;
  if(!R.host.classList.contains("unit-open")&&!R.host.classList.contains("z6-open")) return;
  R.host.classList.add("sheet-shut");
  R.host.classList.remove("unit-open","z6-open");
  setSheetTitle();
  setTimeout(function(){ if(R.host) R.host.classList.remove("sheet-shut"); }, 80);
}
function setSheet(on){
  if(!R.host) return;
  R.host.classList.toggle("unit-open", !!on);
  if(!on) R.host.classList.remove("z6-open","z6-inline");
  if(on){ S.play=false; updatePlay(); }
  setSheetTitle();
}
/* v267 — 6구역 요약 시트. 전체화면은 아래에서 올라오는 v265 시트를 그대로 쓰고,
   카드는 별도 화면 전환 없이 카드 안에 펼쳐 스크롤한다 */
function setZone6(on){
  if(!R.host) return;
  if(R.host.classList.contains("s3-fs")){
    R.host.classList.toggle("z6-open", !!on);
    R.host.classList.toggle("unit-open", !!on);
    if(on){ S.play=false; updatePlay(); }
    setSheetTitle();
    S.dirty=true;
  }else{
    R.host.classList.toggle("z6-inline", !!on);
    if(on&&el.z6Panel){
      try{ el.z6Panel.scrollIntoView({behavior:"smooth",block:"center"}); }
      catch(e){ try{ el.z6Panel.scrollIntoView(); }catch(e2){} }
    }
  }
}
/* v264 — 하단 독 접기/펼치기 */
function setDockMin(on){
  if(!R.host) return;
  S.dockMin=!!on;
  R.host.classList.toggle("dock-min",S.dockMin);
  if(el.dockFold){
    el.dockFold.setAttribute("aria-expanded",S.dockMin?"false":"true");
    el.dockFold.setAttribute("aria-label",S.dockMin?"아래 독 펼치기":"아래 독 접기");
  }
  if(el.dockFoldTxt) el.dockFoldTxt.textContent=S.dockMin?"펼치기":"접기";
  syncDockVar(); updateFocal();
  S.dirty=true; draw();
}

/* ── 입력 ─────────────────────────────────────────────── */
/* v294 — 사용자 요청 "3d 지도 움직임은 터치 움직임의 반대방향으로 가도록… 기존 터치방식과
   정반대래 헷갈리네". v293 까지는 손가락이 오른쪽으로 가면 장면이 왼쪽으로 미끄러졌다
   (카메라가 손가락을 따라가는 방식 — 지도를 '밀어내는' 감각).
   v294 는 지도를 손으로 '잡고 돌리는' 감각으로 뒤집었다:
     · 수평: az = az0 + dx*GAIN_AZ  (v293: az0 - dx*GAIN_AZ)
     · 수직: polar = polar0 - dy*GAIN_POL  (v293: polar0 + dy*GAIN_POL)
   두 축을 같이 뒤집어, 지도·2D 지도·다른 앱처럼 화면 내용이 손가락을 따라간다.
   두 손가락 이동(panPlan)은 이미 손가락을 따라가도록 되어 있어 그대로 둔다 — 이제
   회전·이동·확대가 모두 같은 감각이 된다.
   ── v298 · 세로만 다시 뒤집는다 (사용자 2026-12-11 10:24)
     · 수평: az = az0 + dx*GAIN_AZ       (v294 그대로 — 손가락을 따라간다)
     · 수직: polar = polar0 + dy*GAIN_POL    (v294: polar0 - dy·GAIN_POL)
     아래로 내리면 시점이 높아져 더 위에서 내려다보고, 위로 쓰면 시점이 낮아진다.
     관성(vpolar)도 같은 부호로 — 놓는 순간의 흐름이 손가락과 이어진다. */
var GAIN_AZ=0.26, GAIN_POL=0.20;
/* v300 — 카메라 보간 상태. 프리셋(전체·남향·남동향·남서향)·동 포커스 이동에 쓴다.
   easeOutCubic 은 출발이 빠르고 도착이 부드러워 iOS 스크롤 감각과 가깝다. */
var TWEEN=null;
function camTween(to,dur,why){
  if(!to) return;
  var daz=fin(to.az)?(((to.az-S.az)%360)+540)%360-180:0;
  TWEEN={k:0, dur:Math.max(200,dur||560),
    from:{az:S.az, polar:S.polar, zoom:S.zoom, tx:S.tx, tz:S.tz},
    to:{az:S.az+daz,
        polar:fin(to.polar)?to.polar:S.polar,
        zoom:fin(to.zoom)?clamp(to.zoom,ZMIN,ZMAX):S.zoom,
        tx:fin(to.tx)?to.tx:S.tx, tz:fin(to.tz)?to.tz:S.tz},
    hasT:fin(to.tx)&&fin(to.tz), why:why||''};
  S.anim=true; S.vaz=0; S.vpolar=0;
}
var vaz=0, vpolar=0, lastPinch=0;
var drag=null, pinch=null, ptrs={}, lastTap=0, lastTapX=0, lastTapY=0;

function beginDrag(x,y,now){
  drag={x:x,y:y, az:S.az, polar:S.polar, wyaw:S.wyaw, wpitch:S.wpitch,
        moved:0, t:now, lx:x, ly:y, lt:now};
  S.vaz=0; S.vpolar=0; vaz=0; vpolar=0; S.anim=false; TWEEN=null;
  /* v272 — 화면을 끌어도 해의 이동(재생)은 계속 흐른다. 카메라만 움직인다.
     자동 회전만 손가락을 따라가는 동안·잠시 멈춘다 */
  S.autoPause=now+7000;
}

cv.addEventListener("pointerdown",function(e){
  try{ cv.setPointerCapture(e.pointerId); }catch(err){}
  ptrs[e.pointerId]={x:e.clientX,y:e.clientY};
  var ids=Object.keys(ptrs);
  if(ids.length===2){
    var a=ptrs[ids[0]], b=ptrs[ids[1]];
    var pmx=(a.x+b.x)/2, pmy=(a.y+b.y)/2;
    /* v300 — 두 손가락 회전(ang)·초점 줌용 지면점(wx,wz)까지 잡아 둔다 */
    var gp=(S.mode==="window")?null:groundPointAt(pmx,pmy);
    pinch={d:Math.hypot(a.x-b.x,a.y-b.y), ds:Math.hypot(a.x-b.x,a.y-b.y), z:(S.mode==="window"?S.wzoom:S.zoom),
           mx:pmx, my:pmy, az:S.az, ang:Math.atan2(b.y-a.y,b.x-a.x),
           wx:gp?gp.x:0, wz:gp?gp.z:0, wok:!!gp};
    lastPinch=performance.now();
    drag=null;
    S.zoomLock=true;               /* v311 — 핀치로 정한 배율을 구도 맞춤이 덮지 않는다 */
    return;
  }
  if(ids.length===1) beginDrag(e.clientX,e.clientY,performance.now());
});
cv.addEventListener("pointermove",function(e){
  /* v298 — 120Hz 기기는 한 프레임에 pointermove 를 두 번 보낸다. 합쳐진(coalesced)
     표본 중 마지막 자리를 쓰고, 속도도 그 표본으로 잽다 — 손끝의 미세한 떨림이
     관성 속도에 그대로 실리지 않는다. */
  var ex=e.clientX, ey=e.clientY;
  if(e.getCoalescedEvents){
    try{
      var ce=e.getCoalescedEvents();
      if(ce&&ce.length){
        var cl=ce[ce.length-1];
        if(fin(cl.clientX)&&fin(cl.clientY)){ ex=cl.clientX; ey=cl.clientY; }
      }
    }catch(err){}
  }
  if(ptrs[e.pointerId]) ptrs[e.pointerId]={x:ex,y:ey};
  var ids=Object.keys(ptrs);
  if(pinch && ids.length>=2){
    var a=ptrs[ids[0]], b=ptrs[ids[1]];
    var d2=Math.hypot(a.x-b.x,a.y-b.y);
    var mx=(a.x+b.x)/2, my=(a.y+b.y)/2;
    var pang=Math.atan2(b.y-a.y,b.x-a.x);
    var pdx=mx-pinch.mx, pdy=my-pinch.my;
    if(pinch.d>18){
      /* v311 — 손가락 거리·배율 변화를 그대로 쓰면, 두 손가락 간격이 조금만 흔들려도
         배율이 '툭' 튄다. 거리는 지수 평활(0.55)로 다듬고, 배율은 로그 비(거리비)의
         0.9승으로 옮긴다 — 손끝의 이동에 물 흐르듯 따라오고, 감도는 조금 눌러 둔다. */
      pinch.ds=(pinch.ds===undefined||!fin(pinch.ds))?d2:(pinch.ds+(d2-pinch.ds)*0.55);
      var ratio=pinch.ds/Math.max(18,pinch.d);
      ratio=ratio<0.42?0.42:(ratio>3.2?3.2:ratio);
      var zp=Math.pow(ratio,0.9);
      if(S.mode==="window"){
        setWZoom(pinch.z*zp);
        if(Math.abs(pdx)>1.2||Math.abs(pdy)>1.2){
          if(S.wbay>=0) panRoom(pdx,pdy);
        }
      }else{
        /* v300 — 두 손가락으로 돌리면 단지도 같이 돈다(한 손가락 가로와 같은 방향 감각).
           확대/축소는 '두 손가락 중심점 아래의 지면'을 그 자리에 붙잡고 한다 —
           손끝 사이의 그 집이 화면에서 미끄러지지 않는다.
           셋(회전·확대·이동)이 한 제스처에서 동시에 일어나도 서로 어긋나지 않는다. */
        if(pinch.ang!==null&&fin(pang)){
          var da=(pang-pinch.ang)*180/Math.PI;
          if(fin(da)) S.az=S.azT=pinch.az+da;
        }
        var zz=clamp(pinch.z*zp,ZMIN,ZMAX);
        if(fin(zz)){ S.zoom=zz; S.zoomT=zz; S.zoomLock=true; }
        S.anim=false; S.vaz=0; S.vpolar=0;
        syncZoomBadge();
        if(pinch.wok) keepFocal(pinch.wx,pinch.wz,mx,my);
        else if(Math.abs(pdx)>1.2||Math.abs(pdy)>1.2) panPlan(pdx*0.62,pdy*0.62);
      }
    }
    pinch.mx=mx; pinch.my=my;
    lastPinch=performance.now();   /* v300 — 핀치 뒤 손을 떼도 '탭'으로 새지 않게 */
    el.dragHint.classList.add("off");
    S.dirty=true;
    return;
  }
  if(!drag) return;
  var dx=ex-drag.x, dy=ey-drag.y;
  drag.moved=Math.max(drag.moved, Math.hypot(dx,dy));
  if(S.mode==="window"){
    if(S.wbay<0){
      /* 4베이 — 모델을 끌어 돌린다 */
      S.wyaw=drag.wyaw-dx*0.24;
      S.wpitch=clamp(drag.wpitch+dy*0.20, 8, 74);
    }else{
      var wb=winBaseYaw(), yy=drag.wyaw-dx*0.20;
      while(yy-wb>180) yy-=360; while(wb-yy>180) yy+=360;
      S.wyaw=clamp(yy, wb-92, wb+92);
      /* v298 — 1인칭도 세로 감각을 단지 시점과 맞춘다: 아래로 내리면 시점이 숙여지고
         (보는 내용이 위로 올라간다) 위로 쓰면 들어 올린다 — 4베이·단지 뷰와 같은 방향. */
      S.wpitch=clamp(drag.wpitch-dy*0.16, -68, 42);
    }
    S.wManual=true;
    S.wyawT=S.wyaw; S.wpitchT=S.wpitch;
  }else{
    /* v298 — 세로만 손가락 반대로. (사용자 2026-12-11 10:24 "3d 지도 움직임은 터치 움직임의
       상하 반대방향으로 가도록 해줘. 기존 터치방식과 정반대래 헷갈리네.")
       v294 는 가로·세로를 함께 뒤집어 '지도를 잡고 따라가는' 감각으로 만들었는데,
       세로에서는 손을 내리면 시점이 낮아져 장면이 손과 반대로 흐르는 느낌이 남았다.
       이제 위로 쓸면 시점이 낮아지고, 아래로 내리면 시점이 높아져(더 위에서 내려다봄)
       세로는 지도 앱의 기울기 감각과 같아진다:
         · 수평: az = az0 + dx*GAIN_AZ      (v294 그대로)
         · 수직: polar = polar0 + dy*GAIN_POL   (v294: polar0 - dy*GAIN_POL → 부호 반전)
       창가(4베이·방) 의 wpitch 는 원래 dy>0 에서 고도가 올라가므로 그대로 둔다(같은 감각). */
    var az=drag.az+dx*GAIN_AZ, pol=drag.polar+dy*GAIN_POL;
    if(!fin(az)) az=S.az;
    if(!fin(pol)) pol=S.polar;
    if(pol<PMIN) pol=PMIN-(PMIN-pol)*0.35;
    if(pol>PMAX) pol=PMAX+(pol-PMAX)*0.35;
    S.az=az; S.polar=pol;
    /* 관성 — 같은 부호 규칙으로 남긴다(놓는 순간 그대로 이어진다) */
    var now=performance.now(), dtl=now-drag.lt;
    if(dtl>0){
      var vax=(ex-drag.lx)*GAIN_AZ/dtl, vpo=(ey-drag.ly)*GAIN_POL/dtl;
      vaz+=(vax-vaz)*0.55; vpolar+=(vpo-vpolar)*0.55;    /* 손꿀의 건들임을 한 번 더 눌러 준다 */
      S.vaz=clamp(vaz,-1.8,1.8);
      S.vpolar=clamp(vpolar,-1.2,1.2);
    }
    drag.lx=ex; drag.ly=ey; drag.lt=now;
  }
  if(drag.moved>8){
    el.dragHint.classList.add("off");
    if(S.mode!=="window"){
      var bs=R.querySelectorAll("#views button");
      for(var i=0;i<bs.length;i++) bs[i].setAttribute("aria-pressed","false");
    }
  }
  S.dirty=true;
});
cv.addEventListener("pointerup",function(e){
  var wasDrag=drag;
  delete ptrs[e.pointerId];
  var ids=Object.keys(ptrs);
  if(pinch) lastPinch=performance.now();   /* v300 — 핀치 제스처가 끝난 직후는 탭이 아니다 */
  if(ids.length<2) pinch=null;
  /* v294 — 핑치에서 손가락 하나를 떼도 그 손가락으로 계속 돌릴 수 있게
     지금 값에서 드래그를 다시 잡는다(예전엔 한 손가락이 '먹통'이 되었다) */
  if(ids.length===1 && !drag){
    var rest=ptrs[ids[0]];
    beginDrag(rest.x,rest.y,performance.now());
    S.vaz=0; S.vpolar=0;
    return;
  }
  if(drag && ids.length===0){
    drag=null;
    /* 놓기 전 손가락이 멈춰 있었으면 관성을 줄인다(멈춰 놓고도 계속 도는 느낌 방지).
       바로 떼면 그대로 이어지고, 45ms 넘게 머물렀으면 그만큼 줄어든다. */
    var gap=performance.now()-wasDrag.lt;
    if(gap>45){ var vf=Math.exp(-(gap-45)/110); S.vaz*=vf; S.vpolar*=vf; }
    var wasTap=wasDrag.moved<8 && (performance.now()-wasDrag.t)<420 && (performance.now()-lastPinch>520);
    if(wasTap){
      S.vaz=0; S.vpolar=0;
      var now=performance.now();
      if(now-lastTap<330 && Math.hypot(e.clientX-lastTapX,e.clientY-lastTapY)<48){
        resetView(); lastTap=0;
      }else{
        lastTap=now; lastTapX=e.clientX; lastTapY=e.clientY;
        pickAt(e.clientX,e.clientY);
      }
    }
    /* 관성 유지, 경계 밖이면 스프링 복귀 */
  }
});
cv.addEventListener("pointercancel",function(e){
  delete ptrs[e.pointerId];
  if(Object.keys(ptrs).length<2) pinch=null;
  drag=null; S.vaz=0; S.vpolar=0;
});
cv.addEventListener("wheel",function(e){
  e.preventDefault();
  /* v262 — 이벤트마다 그리지 않고 다음 프레임에 한 번만 */
  if(S.mode==="window") setWZoom(S.wzoom*Math.exp(-e.deltaY*0.0016));
  else setZoom(S.zoom*Math.exp(-e.deltaY*0.0016));
},{passive:false});

function winBaseYaw(){
  var b=mainBox();
  var cr=Math.cos(rad(b.rot)), sr=Math.sin(rad(b.rot));
  return (Math.atan2(-sr,-cr)*180/Math.PI+360)%360;
}
/* v269 — 첫 화면 구도: 단지(26개동)가 화면을 채우되 잘리지 않게 줌을 맞춘다.
   v273 — ① 화면 위 HUD 를 걷었으니 왼쪽 여백을 없애고
          ② 전체화면에서는 하단 유리 독이 덮는 높이까지 빼고, 남은 영역의 *가운데*에
             단지가 오도록 시야 중심(S.cy)을 같이 맞춘다.
             (독 높이를 빼지 않으면 단지가 화면 위로 밀려나 '빈 화면'처럼 보였다) */
function fitSiteZoom(){
  if(S.mode==="window") return;
  if(!(VW>60)||!(VH>60)) return;
  var fs=!!(R.host&&R.host.classList&&R.host.classList.contains("s3-fs"));
  /* v275 — 하단 독이 반투명 유리라 그 뒤로도 조금 비친다. 독 높이 전부를 빼면 위가 휑하므로
     88%만 빼고, 남은 여백은 단지를 조금 더 크게 잡는 데 쓴다. */
  var dock=(fs&&el.dock)?(el.dock.offsetHeight||0)*0.88:0;
  var padT=Math.max(26, VH*0.05), padB=Math.max(38, VH*0.055), padS=8;
  var availW=Math.max(120, VW-padS*2);
  var availH=Math.max(140, VH-padT-padB-dock);
  var yMid=padT+availH/2;
  S.fitDock=dock;
  /* v294 — 구도를 매번 0 에서 다시 잡는다. 이전에는 S.cy 가 누적되고, 루프 안에서
     updateFocal() 이 없어 바뀐 S.cy 가 화면에 반영되지 않았다 → 보정값이 계속 쌓여
     한계값(±1200)까지 달리고, 구도를 다시 맞출 때마다 단지가 조금씩 작아졌다. */
  S.cy=0; S.cyT=0;
  updateFocal();
  for(var pass=0;pass<5;pass++){
    updateCam();
    var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9, i, any=false;
    for(i=0;i<B.length;i++){
      var b=B[i], cs=cornersOf(b), q;
      for(q=0;q<4;q++){
        var base=project([cs[q][0],b.gy,cs[q][1]]), top=project([cs[q][0],b.gy+b.H,cs[q][1]]);
        if(base){ x0=Math.min(x0,base.x); x1=Math.max(x1,base.x); y0=Math.min(y0,base.y); y1=Math.max(y1,base.y); any=true; }
        if(top){ x0=Math.min(x0,top.x); x1=Math.max(x1,top.x); y0=Math.min(y0,top.y); y1=Math.max(y1,top.y); any=true; }
      }
    }
    if(!any) return;
    var w=Math.max(1,x1-x0), h=Math.max(1,y1-y0);
    var sc=Math.min(availW/w, availH/h);
    if(!isFinite(sc)||sc<=0) return;
    /* 한 번에 1.18배 넘게 움직이지 않는다(과보정 방지) */
    sc=clamp(sc,0.85,1.18);
    /* v311 — '가까이/중간/멀리'로 사용자가 고른 배율은 구도 맞춤이 덮지 않는다.
       (전에는 창 크기가 다시 재어질 때마다 fit 배율로 되돌아가, 칩은 가까이인데
        화면은 멀리 있던 원인의 하나였다) */
    if(!S.zoomLock){ S.zoom=clamp(S.zoom*sc, 0.85, 2.4); S.zoomT=S.zoom; }
    /* 세로 중심 보정 — 단지 상자가 남은 영역 가운데에 오도록 시야를 올린다/내린다 */
    updateCam();
    var yc=0, ycAny=false;
    var cx0=1e9,cx1=-1e9,cy0=1e9,cy1=-1e9;
    for(i=0;i<B.length;i++){
      var b2=B[i], cs2=cornersOf(b2), q2;
      for(q2=0;q2<4;q2++){
        var pb=project([cs2[q2][0],b2.gy,cs2[q2][1]]), pt=project([cs2[q2][0],b2.gy+b2.H,cs2[q2][1]]);
        if(pb){ cx0=Math.min(cx0,pb.x); cx1=Math.max(cx1,pb.x); cy0=Math.min(cy0,pb.y); cy1=Math.max(cy1,pb.y); ycAny=true; }
        if(pt){ cx0=Math.min(cx0,pt.x); cx1=Math.max(cx1,pt.x); cy0=Math.min(cy0,pt.y); cy1=Math.max(cy1,pt.y); ycAny=true; }
      }
    }
    if(!ycAny) return;
    yc=(cy0+cy1)/2;
    var dy=yc-yMid;
    S.cy=clamp((S.cy||0)+dy,-1200,1200);
    S.cyT=S.cy;
    updateFocal();          /* v294 — 바뀐 S.cy 를 VCY 에 반영한 뒤 다음 패스를 잰다 */
    if(Math.abs(dy)<1.5&&(S.zoomLock||Math.abs(sc-1)<0.015)) break;
  }
  S.anim=false; S.vaz=0; S.vpolar=0;
  syncZoomBadge();
}
function resetView(){
  if(S.mode==="window"){
    windowBase();
    S.dirty=true; updateUI(); draw();
    return;
  }
  var map={all:[164,34],s:[186,32],se:[150,34],sw:[222,34]};
  var m=map[S.view]||map.all;
  S.zoomLock=false;                 /* v311 */
  camTween({az:m[0], polar:m[1], zoom:(S.view==="all"?1.4:1.2), tx:S.tx, tz:S.tz}, 520, "reset");
  S.dirty=true;
}
/* v269 — 동 배지를 누르면 올라오는 `세대 확인` 시트 */
function buildUnits(){
  var d=dongSel(), H=d.f, l, f, h="";
  for(f=H;f>=1;f--){
    h+='<div class="urow"><b>'+f+'F</b>';
    for(l=0;l<3;l++){
      var on=(f===unitFloor()&&l===S.line);
      h+='<button type="button" data-f="'+f+'" data-l="'+l+'"'+(on?' class="on"':'')+'>'+unitNo(f,l)+'호</button>';
    }
    h+='</div>';
  }
  var body=R.getElementById("uSheetB"); if(body) body.innerHTML=h;
  var tt=R.getElementById("uSheetT"); if(tt) tt.textContent=d.short+"동 세대 확인";
}
function openUnits(){
  if(S.mode==="window") return;
  buildUnits();
  var sh=R.getElementById("uSheet");
  if(!sh) return;
  sh.setAttribute("aria-hidden","false");
  el.viz.classList.add("usheet-open");
  var body=R.getElementById("uSheetB");
  if(body){
    var cur=body.querySelector("button.on");
    if(cur){
      var r=cur.getBoundingClientRect(), p=body.getBoundingClientRect();
      body.scrollTop+=Math.round(r.top-p.top)-Math.round(p.height*0.4);
    }else body.scrollTop=0;
  }
}
function swallowViz(ms){
  var wrap=el.viz; if(!wrap||wrap.__sw) return;
  wrap.__sw=1;
  var stop=function(ev){ ev.stopPropagation(); ev.preventDefault(); };
  wrap.addEventListener("pointerup",stop,true);
  wrap.addEventListener("click",stop,true);
  setTimeout(function(){
    wrap.removeEventListener("pointerup",stop,true);
    wrap.removeEventListener("click",stop,true);
    wrap.__sw=0;
  }, ms||420);
}
function closeUnits(){
  var sh=R.getElementById("uSheet");
  if(sh) sh.setAttribute("aria-hidden","true");
  if(el.viz) el.viz.classList.remove("usheet-open");
}
function pickAt(cx,cy){
  var r=cv.getBoundingClientRect(), x=cx-r.left, y=cy-r.top;
  if(S.mode==="window"){
    /* v266 — 미니 평면도의 방을 누르면 그 방으로 (지금 방이면 시점 초기화) */
    for(var pi=0;pi<PLANHIT.length;pi++){
      if(!inPoly2(PLANHIT[pi].poly,x,y)) continue;
      if(PLANHIT[pi].i===S.wbay){ windowBase(); S.dirty=true; }
      else setBay(PLANHIT[pi].i);
      return;
    }
    if(S.wbay>=0) return;
    var F=roomFrame(), L=F.bays.list, bi=-1, bd=1e9, dep=F.D0-2.0;
    for(var k=0;k<L.length;k++){
      var pr=project([F.b.x+F.tx*L[k].uc+F.nx*dep, F.baseY+0.02, F.b.z+F.tz*L[k].uc+F.nz*dep]);
      if(!pr) continue;
      var dk=Math.hypot(pr.x-x,pr.y-y);
      if(dk<bd){ bd=dk; bi=k; }
    }
    if(bi>=0 && bd<52) setBay(bi);
    return;
  }
  /* v266 — 동 배지가 건물보다 먼저다. 선택된 동 배지를 다시 누르면 세대 진입 */
  for(var bi0=BADGES.length-1;bi0>=0;bi0--){
    var B0=BADGES[bi0];
    if(Math.abs(x-B0.x)>B0.w/2+4||Math.abs(y-B0.y)>B0.h/2+4) continue;
    if(B0.kind==="enter"){ closeUnits(); setView("window"); return; }
    if(B0.d===S.sel){ openUnits(); return; }
    if(B0.d>=0){ setBuilding(B0.d); openUnits(); }
    return;
  }
  /* v267 — 옆 구역(6구역) 라벨·영역을 누르면 요약 시트 */
  for(var zi=0;zi<Z6_HIT.length;zi++){
    var Z6b=Z6_HIT[zi];
    if(Math.abs(x-Z6b.x)<=Z6b.w/2+8 && Math.abs(y-Z6b.y)<=Z6b.h/2+8){ toggleZone6(); return; }
  }
  /* v271 — 5구역 동이 6구역 경계 안으로 들어온 자리에서는 동이 먼저다.
     (v268까지는 6구역 화면 폴리곤이 먼저라 101·102·103·112·113·114동이 눌리지 않았다) */
  var best=-1,bestD=1e9;
  for(var i=0;i<B.length;i++){
    var b=B[i];
    var pr=project([b.x,b.gy+b.H*0.6,b.z]);
    if(!pr) continue;
    var sz=Math.max(12,pr.k*Math.max(b.w,b.d)*0.55);
    var d=Math.hypot(pr.x-x,pr.y-y);
    if(d<sz&&d<bestD){bestD=d;best=i;}
  }
  if(best>=0){
    var nm=B[best].name, bk=B[best].blk;
    for(var d2=0;d2<D.length;d2++){ if(D[d2].name===nm&&D[d2].blk===bk){ setBuilding(d2); openUnits(); return; } }
    return;
  }
  /* 동이 없는 자리에서만 6구역 영역 탭 → 6구역 요약 */
  if(Z6_SCREEN && inPoly2(Z6_SCREEN,x,y)){ toggleZone6(); return; }
}

/* ── 버튼 ─────────────────────────────────────────────── */
  (function(){
    var sh=R.getElementById("uSheet");
    if(sh) sh.addEventListener("click",function(e){
      var chip=e.target.closest?e.target.closest("button[data-f]"):null;
      if(chip){
        /* 시트가 내려가는 동안 같은 자리에 있던 '동·호수 고르기'가 눌리지 않게 0.42초 삼킨다 */
        swallowViz(420);
        setFloor(+chip.getAttribute("data-f"));
        setLine(+chip.getAttribute("data-l"));
        closeUnits(); setView("window");
        return;
      }
      if(e.target.id==="uSheetX") closeUnits();
    });
  })();
  if(el.fsSheetX) el.fsSheetX.addEventListener("click",function(){ setSheet(false); });
  if(el.fsScrim) el.fsScrim.addEventListener("click",function(){ setSheet(false); });
R.getElementById("blkbar").addEventListener("click",function(e){
  var t=e.target.closest("[data-blk]"); if(!t) return; setBlk(+t.getAttribute("data-blk"));
});
R.getElementById("seasons").addEventListener("click",function(e){
  var t=e.target.closest("[data-season]"); if(!t) return; setSeason(t.getAttribute("data-season"));
});
R.getElementById("views").addEventListener("click",function(e){
  var t=e.target.closest("[data-view]"); if(!t) return; setView(t.getAttribute("data-view"));
});
R.getElementById("linebar").addEventListener("click",function(e){
  var t=e.target.closest("[data-line]"); if(!t) return; setLine(+t.getAttribute("data-line"));
});
el.sb.addEventListener("change",function(){ setBuilding(+el.sb.value); });
el.timeRange.addEventListener("input",function(){ S.play=false; updatePlay(); setTime(+el.timeRange.value); });
el.floorRange.addEventListener("input",function(){ setFloor(+el.floorRange.value); });
el.strip.addEventListener("click",function(e){
  var t=e.target.closest("[data-h]"); if(!t) return;
  S.play=false; updatePlay(); setTime(+t.getAttribute("data-h")*60+30);
});
R.getElementById("zoomIn").addEventListener("click",function(){ zoomStep(1.18); });
R.getElementById("zoomOut").addEventListener("click",function(){ zoomStep(1/1.18); });
R.getElementById("bays").addEventListener("click",function(e){
  var t=e.target.closest("[data-bay]"); if(!t) return; setBay(+t.getAttribute("data-bay"));
});
R.getElementById("dists").addEventListener("click",function(e){
  var t=e.target.closest("[data-dist]"); if(!t) return; setDist(+t.getAttribute("data-dist"));
});
if(el.dockFold) el.dockFold.addEventListener("click",function(){ setDockMin(!S.dockMin); });
if(el.z6Close) el.z6Close.addEventListener("click",function(){ setZone6(false); });
/* v268 — '우리 창가 일조 계산에 6구역 포함' */
function setZ6Sun(on){
  S.z6sun=!!on;
  if(el.z6Sun) el.z6Sun.checked=S.z6sun;
  if(el.z6SunSt) el.z6SunSt.textContent=S.z6sun?"켜짐":"꺼짐";
  cacheDay={};                 /* 계절 표 다시 계산 */
  S.dirty=true;
  try{ updateUI(); }catch(e){}
  try{ draw(); }catch(e){}
}
if(el.z6Sun){
  el.z6Sun.checked=(S.z6sun!==false);
  if(el.z6SunSt) el.z6SunSt.textContent=S.z6sun?"켜짐":"꺼짐";
  el.z6Sun.addEventListener("change",function(){ setZ6Sun(el.z6Sun.checked); });
}

var playBtn=R.getElementById("playBtn"), playIcon=R.getElementById("playIcon");
function updatePlay(){
  playBtn.classList.toggle("playing",S.play);
  playIcon.innerHTML=S.play?'<rect x="7" y="5" width="3.4" height="14" rx="1.2"/><rect x="13.6" y="5" width="3.4" height="14" rx="1.2"/>'
    :'<path d="M8 5.2v13.6L19 12z"/>';
}
playBtn.addEventListener("click",function(){ S.play=!S.play; updatePlay(); if(S.play) S.lastT=performance.now(); });

/* 테마는 앱(html[data-theme])을 따라간다 — 버튼 없음 */

/* ── 애니메이션 ──────────────────────────────────────── */
/* v273 — draw() 가 한 번 예외를 내면 requestAnimationFrame 줄이 끊겨 캔버스가 빈 채로
   멈추던 것을 막는다. 본문을 try 로 감싸고, 끝에 반드시 다음 프레임을 건다.
   살아 있음을 알리는 S.heart 는 마운트의 재그리기 판단에 쓴다. */
/* v308 — rAF 사슬을 하나만 유지한다. v307 은 repaintAll·setVisible·guardFrame 이
   각자 requestAnimationFrame(tick) 을 걸어, 같은 페이지에 tick 사슬이 여러 개 생길 수
   있었다(그러면 한 프레임에 tickBody 가 여러 번 돌아 그리기·보간이 겹치고, 화면이
   '깜빡'이거나 두 배 빠르게 흐르는 것처럼 보인다). 이제 wake() 하나로만 건다. */
var TICK_ON=false, DISPOSED=false;
function wake(){
  if(TICK_ON||DISPOSED) return;
  TICK_ON=true;
  requestAnimationFrame(tick);
}
function tickAlive(){ return !!TICK_ON; }
function tick(now){
  if(DISPOSED){ TICK_ON=false; return; }
  TICK_ON=false;
  wake();   /* v308 — 다음 프레임을 먼저 건다. 본문이 도는 동안에도 '사슬은 살아 있다'로 보이게
               (본문 때 tickAlive() 가 false 면 guardFrame 이 '루프가 죽었다'고 오판해 그린다) */
  /* 앱이 화면 밖(카드가 안 보임)이라고 하면 그리지 않고 시간만 맞춘다.
     v301 — 그런데 '정말 화면 안에 있는데' 안 보인다고 굳었으면 0.9초 뒤 스스로 깬다.
     (v297 전환 창은 세그먼트 전환에서 setVisible(false) 만 하고 되돌리지 않는다) */
  if(R.__visible===false){
    S.lastT=now;
    if(!S.frz) S.frz=now;
    if(now-S.frz>900&&now-(GUARD.rev||0)>700){ GUARD.rev=now; try{ reviveIfOnScreen(); }catch(e){} }
    return;
  }
  S.frz=0;
  /* v297 — 다시 보이는 순간이면 0 크기 재시도 횟수를 되살린다 */
  if(resize._n&&(cv.width<8||cv.height<8)) resize._n=0;
  /* v307 — WebGL 컨텍스트를 잃어 2D 로 내려선 뒤, three 가 복구했으면 GPU 로 돌아온다
     (4초에 한 번만 확인 — 잃은 직후에 한프레임마다 재시도하지 않는다) */
  if(S.gpuOff&&S3&&S3.ok&&now>(S.gpuCheckAt||0)){
    var gst=null;
    try{ gst=S3.state&&S3.state(); }catch(e){}
    if(gst&&!gst.lost){
      S.gpuOff=false; S3REASON=null; ovInvalidate();
      try{ S3.resize(VW,VH,gpuDprNow()); }catch(e){}
      S.dirty=true;
    } else S.gpuCheckAt=now+4000;
  }
  var dt=Math.min(64, now-(S.lastT||now)); S.lastT=now;
  S.heart=now; S.frames=(S.frames||0)+1;
  try{ guardFrame(now); }catch(e){}
  try{ qualityTick(now,dt); }catch(e){}
  try{ tickBody(now,dt); }
  catch(e){ S.tickErr=(S.tickErr||0)+1; }
}
function tickBody(now,dt){
  var moving=false;
  S.drift=false;
  /* v308 — 앱을 백그라운드에 두었다 오면 GPU 버퍼가 버려졌을 수 있다(검은 화면).
     정지 상태에서는 아무도 그리지 않으므로, 돌아온 첫 프레임에 '정확히 한 번'
     S.dirty 를 세워 다시 그린다(2D 오버레이도 함께 다시 센다 — ovInvalidate).
     이 한 줄이 0fps 유휴와 '빈 화면 없음'을 동시에 만족시키는 안전판이다. */
  var _vs=(typeof document!=="undefined"&&document.visibilityState)||"visible";
  if(_vs!==S.visState){
    S.visState=_vs;
    if(_vs==="visible"){ ovInvalidate(); S.dirty=true; }
  }
  /* v302 — '지금 화면이 움직이는 중인가'를 한 곳에서 정한다(해상도·디테일 예산이 따라온다).
     손가락·관성·프리셋 이동·재생이 모두 끝나고 240ms 가 지나야 정지 상태로 본다. */
  var busy=!!(drag||pinch||TWEEN||S.anim||S.play)||Math.abs(S.vaz)>2.4e-4||Math.abs(S.vpolar)>2.4e-4;
  if(busy) S.lastBusy=now;
  setInter(busy||(now-(S.lastBusy||0))<240);
  if(!drag && !pinch){
    /* v294 — 관성 감쇠를 시간상수로 적는다(2.4e-4 도/ms 아래로는 멈춤).
       프레임 간격이 흘들려도 이어지는 느낌이 같고, 끝에서 미세하게 떨리지 않는다.
       v298 — 관성에 쓰는 dt 는 32ms 로 막는다. 다른 탭을 다녀오거나 단지가 바쁘던
       프레임 뒤에 dt 가 60ms 를 넘으면 그 한 프레임에 화면이 홀칵 튀었다. */
    var idt=Math.min(32,dt);
    if(Math.abs(S.vaz)>2.4e-4){ S.az+=S.vaz*idt; S.vaz*=Math.exp(-idt/300); if(Math.abs(S.vaz)<=2.4e-4) S.vaz=0; moving=true; }
    else if(S.vaz) S.vaz=0;
    if(Math.abs(S.vpolar)>2.4e-4){ S.polar+=S.vpolar*idt; S.vpolar*=Math.exp(-idt/300); if(Math.abs(S.vpolar)<=2.4e-4) S.vpolar=0; moving=true; }
    else if(S.vpolar) S.vpolar=0;
  }
  /* v272 — 단지 뷰 자동 회전: 손가락을 대지 않았고 프리셋 이동 중이 아닐 때만
     v305 — 120Hz 화면에서 한 장을 두 번 그리지 않는다(최소 13ms 간격 = 60fps 상한).
     초당 3.4° 라 60fps 면 프레임당 0.4px — 눈으로는 120fps 와 구분되지 않는데
     그리는 일은 절반이 된다. 회전을 멈춘 동안(손댄 뒤 6초)은 캐시로 넘어간다. */
  if(S.mode!=="window" && S.auto && !drag && !pinch && !S.anim && now>(S.autoPause||0)){
    S.autoAcc=(S.autoAcc||0)+dt;
    /* v305 — 회전은 20ms 간격으로만 각도를 올린다. 초당 3.4° 라
       프레임당 1px 도 안 되므로 회전이 눈에 띄게 거칠어지지 않고, 각도가 그대로인
       프레임은 '정지 화면'이 되어 캐시(복사 1ms)로 넘어간다 — 차는 그대로 움직인다. */
    var autoCap=33;
    if(now-(S.autoDraw||0)>=autoCap){
      S.az+=AUTO_DPS*Math.min(120,S.autoAcc)/1000; S.autoAcc=0; S.autoDraw=now;
      S.azT=S.az; S.vaz=0;
      S.drift=true; moving=true;
    }
  }
  /* 경계 스프링 복귀 */
  if(S.az>359.9||S.az<0){ S.az=((S.az%360)+360)%360; S.azT=((S.azT%360)+360)%360; moving=true; }
  /* v300 — 극한 틸트(PMIN/PMAX)를 넘겼을 때의 복귀를 '스프링'으로.
     전에는 지수 감쇠라 손을 떼도 뻣뻣하게 되돌아왔고, 넘긴 상태에서 손가락을 더
     밀면 저항이 없었다. 이제 위치·속도를 가진 스프링(ζ≈0.72)이라 살짝 탄성 있게
     제자리로 돌아온다. dt 가 커도 8ms 이하로 나눠 적분해 튀지 않는다. */
  if(S.polar<PMIN||S.polar>PMAX){
    var plim=S.polar<PMIN?PMIN:PMAX;
    var pn=Math.min(8,Math.max(1,Math.ceil(dt/8))), ph=dt/pn;
    for(var psi=0;psi<pn;psi++){
      var pacc=(plim-S.polar)*0.0011-S.vpolar*0.048;
      S.vpolar+=pacc*ph; S.polar+=S.vpolar*ph;
    }
    if(!fin(S.polar)) S.polar=plim;
    if(Math.abs(plim-S.polar)<0.02&&Math.abs(S.vpolar)<0.0008){ S.polar=plim; S.vpolar=0; }
    moving=true;
  }
  /* v300 — 프리셋·동 포커스 카메라 보간(easeOutCubic, 기본 560ms) */
  if(TWEEN){
    TWEEN.k=Math.min(TWEEN.dur,TWEEN.k+dt);
    var twt=TWEEN.dur>0?TWEEN.k/TWEEN.dur:1;
    var twee=1-Math.pow(1-twt,3);
    var WF=TWEEN.from, WT=TWEEN.to;
    S.az=WF.az+(WT.az-WF.az)*twee;
    S.polar=WF.polar+(WT.polar-WF.polar)*twee;
    S.zoom=WF.zoom+(WT.zoom-WF.zoom)*twee;
    S.azT=S.az; S.polarT=S.polar; S.zoomT=S.zoom;
    if(TWEEN.hasT){
      S.tx=WF.tx+(WT.tx-WF.tx)*twee; S.tz=WF.tz+(WT.tz-WF.tz)*twee;
      S.txT=S.tx; S.tzT=S.tz; syncTarget();
    }
    if(S.mode!=="window"&&el.zoomBadge){
      var zt2=S.zoom.toFixed(1)+"×";
      if(el.zoomBadge.textContent!==zt2) el.zoomBadge.textContent=zt2;
    }
    moving=true;
    if(twt>=1){ TWEEN=null; S.anim=false; }
  }
  /* 프리셋 이동(구 방식 — 창가·거리 칩 등) */
  if(S.anim && !TWEEN){
    S.az+=(S.azT-S.az)*Math.min(1,dt*0.012);
    S.polar+=(S.polarT-S.polar)*Math.min(1,dt*0.012);
    S.zoom+=(S.zoomT-S.zoom)*Math.min(1,dt*0.014);
    moving=true;
    if(Math.abs(S.azT-S.az)<0.06&&Math.abs(S.polarT-S.polar)<0.06&&Math.abs(S.zoomT-S.zoom)<0.004) S.anim=false;
  }
  if(Math.abs(S.zoomT-S.zoom)>0.003){
    S.zoom+=(S.zoomT-S.zoom)*Math.min(1,dt*0.02); moving=true;
    if(S.mode!=="window"&&el.zoomBadge){
      var zb=S.zoom.toFixed(1)+"×";
      if(el.zoomBadge.textContent!==zb) el.zoomBadge.textContent=zb;
    }
  }
  if(Math.abs(S.txT-S.tx)>0.4){ S.tx+=(S.txT-S.tx)*Math.min(1,dt*0.008); moving=true; }
  else if(S.tx!==S.txT){ S.tx=S.txT; moving=true; }
  if(Math.abs(S.tzT-S.tz)>0.4){ S.tz+=(S.tzT-S.tz)*Math.min(1,dt*0.008); moving=true; }
  else if(S.tz!==S.tzT){ S.tz=S.tzT; moving=true; }
  if(Math.abs(S.wyawT-S.wyaw)>0.06){ S.wyaw+=(S.wyawT-S.wyaw)*Math.min(1,dt*0.016); moving=true; }
  if(Math.abs(S.wpitchT-S.wpitch)>0.06){ S.wpitch+=(S.wpitchT-S.wpitch)*Math.min(1,dt*0.016); moving=true; }
  /* v264 — 창가 거리/좌우 이동·화각·독 높이 보정도 같은 rAF 에서 보간 */
  if(Math.abs(S.wtT-S.wt)>0.01){ S.wt+=(S.wtT-S.wt)*Math.min(1,dt*0.011); moving=true; }
  if(Math.abs(S.wuT-S.wu)>0.01){ S.wu+=(S.wuT-S.wu)*Math.min(1,dt*0.013); moving=true; }
  if(Math.abs(S.wzoomT-S.wzoom)>0.002){
    S.wzoom+=(S.wzoomT-S.wzoom)*Math.min(1,dt*0.014);
    updateFocal();
    var zw=S.wzoom.toFixed(1)+"×";
    if(el.zoomBadge&&el.zoomBadge.textContent!==zw) el.zoomBadge.textContent=zw;
    moving=true;
  }
  if(Math.abs((S.cyT||0)-S.cy)>0.4){ S.cy+=(S.cyT-S.cy)*Math.min(1,dt*0.020); updateFocal(); moving=true; }

  /* ══ v308 · 프레임 페이싱 — 움직이는 것만 그린다(정지 = 0fps) ══════════
     2026-12-12 00:05 사용자 "3D는 계속 버벅거리고 깜빡거리고 해상도는 낮아지고
     … 차라리 움직이는 차량을 없애면 어떨까? 그걸 없애고 나머지 해상도나
     부드러움을 유지하는 게 더 좋을 것 같은데"

     차량을 걷고 나니 장면에 스스로 움직이는 것이 하나도 없다. 그래서
       · 손가락·관성·프리셋 보간·재생: 최대 주사율로 그린다(그 자리에서 바로 반응).
       · 그 밖(정지): 아무것도 그리지 않는다 — render 0회 · 2D 오버레이 0회.
         화면은 preserveDrawingBuffer 가 그대로 들고 있고, 크기 변화·탭/모달 전환·
         테마 변경·컨텍스트 복구는 각자 S.dirty 를 세워 '정확히 한 번' 다시 그린다.
     (v307 은 차만 움직여도 30fps, 창가는 0.5초마다 다시 그려 깜빡임의 씨앗이 남았다) */
  var PACE_PLAY=33;
  if(S.play){
    S.t+=dt*0.0508;
    if(S.t>1080) S.t=420;
    /* 재생은 30fps 상한 — 해가 13초에 하루를 지나므로 33ms 에 1.7분이 지나간다 */
    if(now-(S.lastDraw||0)>=PACE_PLAY||S.dirty||drag||pinch){
      updateTimeUI(now,false); draw(); S.lastDraw=now;
    }
    moving=false;
  }else if(moving||S.dirty||drag||pinch){
    draw(); S.lastDraw=now;
    if(moving){
      el.dial.style.transform="rotate("+(-(viewAz()-180))+"deg)";
      if(el.cN||el.cS){
        var cth2=(viewAz()-180);
        if(el.cN) el.cN.style.transform="translateX(-50%) rotate("+cth2+"deg)";
        if(el.cS) el.cS.style.transform="translateX(-50%) rotate("+cth2+"deg)";
      }
    }
  }
  S.dirty=false;
}

/* ── v273 · 다시 그리기 보장 ───────────────────────────────────
   `크게 보기` 전환 도중 캔버스 버퍼가 0/1px 로 잡히거나(그리기 무효), draw 예외로
   rAF 줄이 끊기면 화면이 빈 채로 남는다. 아래 세 함수로 크기·구도·한 프레임을 다시 보장한다. */
function loopAlive(){ return !!S.heart && (performance.now()-S.heart)<520; }
function repaintAll(){
  var ok=false;
  try{
    resize();
    if(cv.width>4&&cv.height>4){
      if(S.mode!=="window") fitSiteZoom();
      draw();
      ok=true;
    }
  }catch(e){ S.repaintErr=(S.repaintErr||0)+1; }
  wake();
  return ok;
}
/* 캔버스가 한 색으로만 차 있으면 '안 그려진 화면'으로 본다(마운트가 재그리기 판단에 쓴다) */
function isBlankCanvas(){
  if(S3&&S3.ok&&!S.gpuOff){
    /* v306 — 버퍼가 새로 잡힌 뒤 다시 그리지 않았으면 진짜 빈 화면이다 */
    try{ return S3.blank? S3.blank() : !(gcv.width>8&&gcv.height>8&&S3INFO.calls>0); }catch(e){ return false; }
  }
  try{
    var w=cv.width, h=cv.height;
    if(!(w>4&&h>4)) return true;
    var d=ctx.getImageData(0,0,w,h).data, seen={}, n=0;
    for(var i=0;i<d.length;i+=4*1009){
      var k=d[i]+","+d[i+1]+","+d[i+2];
      if(!seen[k]){ seen[k]=1; n++; if(n>2) return false; }
    }
    return n<=1;
  }catch(e){ return false; }
}

/* ── 초기화 ─────────────────────────────────────────── */
function init(){
  var q=new URLSearchParams(location.search);
  var th=(R.host&&R.host.getAttribute("data-theme"))||"light";
  S.theme=th;
  var NOGPU=(q.get("gpu")==="0");   /* v306 검증용 — Canvas 2D(v305) 경로로 돌린다 */

  /* 지형 카드 */
  el.terrSlope.textContent=TERRAIN.slope.toFixed(1)+"%";
  el.terrRelief.textContent=Math.round(TERRAIN.relief)+"m";
  el.terrHigh.textContent=Math.round(TERRAIN.max)+"m";
  el.terrLow.textContent=Math.round(TERRAIN.min)+"m";
  var downAz=(Math.atan2(-TERRAIN.dx,TERRAIN.dz)*180/Math.PI+360)%360;
  el.terrNote.innerHTML="<b>"+dirName(downAz)+"쪽으로 낮아지는 지형</b> · 기준 표고 "+Math.round(TERRAIN.max)+"~"+Math.round(TERRAIN.min)+"m · 1m 등고선 · SRTM 30m 격자(수목·건물 포함 가능, 근사)";

  buildSelect(); buildStrip();
  resize();
  if(q.get("season")&&SEASONS[q.get("season")]) S.season=q.get("season");
  if(q.get("b")){
    var want=q.get("b").replace(/[^0-9]/g,"");
    for(var bi=0;bi<D.length;bi++){ if(D[bi].name===want+"동") { S.sel=bi; break; } }
  }
  if(q.get("blk")){ var bk0=q.get("blk"), bkn=(bk0==="all"||bk0==="-1")?-1:qnum("blk");
    S.blk=(bkn===null)?-1:clamp(bkn,0,BLOCKS.length-1); }
  /* v266 — 주소 파라미터가 숫자가 아니면 무시한다(예전엔 NaN 이 들어와 장면이 비었다) */
  function qnum(k){ var v=q.get(k); if(v===null||v==="") return null; var n=+v; return isFinite(n)?n:null; }
  var qf=qnum("f"), ql=qnum("line"), qaz=qnum("az"), qpol=qnum("polar"), qzoom=qnum("zoom");
  if(qf!==null) S.floor=qf;
  if(ql!==null) S.line=clamp(ql,0,2);
  if(qaz!==null){ S.az=qaz; S.azT=S.az; }
  if(qpol!==null){ S.polar=qpol; S.polarT=S.polar; }
  if(qzoom!==null){ S.zoom=clamp(qzoom,ZMIN,ZMAX); S.zoomT=S.zoom; }

  var b0=mainBox();
  S.floor=clamp(S.floor,1,b0.f);
  el.floorRange.min="1"; el.floorRange.max=String(b0.f); el.floorRange.value=String(S.floor);
  el.sb.value=String(S.sel);
  var bs=R.querySelectorAll("#seasons .season");
  for(var i=0;i<bs.length;i++) bs[i].setAttribute("aria-pressed",bs[i].getAttribute("data-season")===S.season?"true":"false");
  var ls=R.querySelectorAll("#linebar button");
  for(var l2=0;l2<ls.length;l2++) ls[l2].setAttribute("aria-pressed",+ls[l2].getAttribute("data-line")===S.line?"true":"false");
  var bl=R.querySelectorAll("#blkbar button");
  for(var b2=0;b2<bl.length;b2++) bl[b2].setAttribute("aria-pressed",+bl[b2].getAttribute("data-blk")===S.blk?"true":"false");

  var qt=qnum("t");
  if(qt!==null) S.t=clamp(qt,420,1080);
  else { var sp=daySpan(); S.t=Math.round(sp.noon/5)*5; }

  focusBlock(S.blk,true); syncTarget();
  resize(); fitSiteZoom();
  syncBayChips(); syncDistChips(); syncDockCss();
  if(q.get("bay")!==null && q.get("bay")!=="") S.wbay=clamp(+q.get("bay"),-1,BAY_SPEC.length-1);
  if(q.get("dist")!==null && q.get("dist")!=="") S.wdist=clamp(+q.get("dist"),0,2);
  if(q.get("mode")==="window"){ S.mode="window"; windowBase(); S.wzoom=S.wzoomT;
    el.viz.classList.add("win"); setWinHint(); }

  updatePlay();
  /* v306 — WebGL(Three.js) GPU 엔진. three.js 나 WebGL 이 없으면 S3=null 로 두고
     기존 Canvas 2D(v305) 경로를 그대로 쓴다. */
  try{
    if(window.__SG5_GPU_ENGINE && window.THREE && gcv && !NOGPU){
      /* 횡단보도 방향 — 2D 와 같은 자료(crosswalkData·roadDirAt)에서 한 번만 만든다 */
      var XWK=[];
      try{
        var cw0=crosswalkData(), R0=roadsData();
        for(var ci=0;ci<cw0.length;ci++){
          var cc=cw0[ci], A0=R0[cc.a]; if(!A0) continue;
          var F0=roadDirAt(A0.p,cc.x,cc.z);
          XWK.push({x:cc.x,z:cc.z,ux:F0.ux,uz:F0.uz,w:A0.w});
        }
      }catch(e){}
      S3=window.__SG5_GPU_ENGINE({
        THREE:window.THREE, canvas:gcv, hgt:hgt, groundAt:groundAt, sunVec:sunVec,
        floorH:FLOOR_H, roofH:ROOF_H,
        data:{ B:B, D:D, Z6M:Z6M, NB:NB, TREES:TREES, DISTRICT:DISTRICT, Z6:Z6, ROAD56:ROAD56,
               ROADS:roadsData(), PATHS:PATHS, LMS:LMS, LAWN:LAWN, PLAZA:PLAZA, POND:POND, PLAY:PLAY,
               PADS:PADS, XWALK:XWK, RB:RB,
               COMM:COMM, GATE:GATE, ELEV:ELEV, CONTOURS:CONTOURS, NBT:NBT, LAND:LAND,
               SIGS:signalData(), O_LAT:O_LAT, O_LON:O_LON, KX:KX, KZ:KZ }
      });
      S3REASON=S3&&S3.ok?null:(S3&&S3.reason||"unknown");
      if(S3&&S3.ok){ S3.resize(VW,VH,gpuDprNow()); GPU_DPR=gpuDprNow(); }
      else if(gcv) gcv.style.display="none";
    }else{
      S3REASON=window.THREE?"no-engine":"no-three";
      if(gcv) gcv.style.display="none";
    }
  }catch(e){ S3=null; S3REASON="init:"+(e&&e.message||e); if(gcv) gcv.style.display="none"; }
  updateUI(); draw();
  wake();
  var onWinResize=function(){ if(DISPOSED) return; resize(); fitSiteZoom(); draw(); };
  window.addEventListener("resize",onWinResize);
  /* 카드↔전체화면 전환·회전·시트 열림 모두 크기 변화로 들어온다 */
  var RO=null;
  if(window.ResizeObserver && el.viz){
    RO=new ResizeObserver(function(){ if(DISPOSED) return; resize(); fitSiteZoom(); draw(); });
    RO.observe(el.viz);
  }
  setTimeout(function(){ el.dragHint.classList.add("off"); },9000);

  window.SUN3D={
    state:S, buildings:B, blocks:BLOCKS, district:DISTRICT, pads:PADS, elevation:ELEV, neighbors:NB,
    terrain:TERRAIN, area:SITE_AREA, contours:CONTOURS.length, trees:TREES, perf:PERF,
    setBlk:setBlk, setSeason:setSeason, setTime:setTime, setBuilding:setBuilding,
    setFloor:setFloor, setLine:setLine, setView:setView, setMode:setMode, setZoom:setZoom, resetView:resetView,
    setBay:setBay, setDist:setDist, setWZoom:setWZoom, setDockMin:setDockMin,
    bays:function(){ var F=roomFrame(); return F.bays; },
    winCam:function(){ return {cam:{x:cam.x,y:cam.y,z:cam.z}, fov:2*Math.atan((VW*0.5)/focal)*180/Math.PI,
      zoom:S.wzoom, bay:S.wbay, dist:S.wdist, t:S.wt, u:S.wu, yaw:S.wyaw, pitch:S.wpitch,
      cy:S.cy, cyT:S.cyT, dockH:S.dockH, dockMin:S.dockMin}; },
    sunAt:sunAt, shadeAt:shadeAt, dayMinutes:dayMinutes, litUntil:litUntil, daySpan:daySpan,
    stats:function(b,f,l){ return {day:dayCached(b,f,l,S.season)}; },
    getBuilding:function(){ return mainBox(); },
    dongs:D,
    getDong:function(){ return dongSel(); },
    getFloor:function(){ return unitFloor(); },
    getLine:function(){ return S.line; },
    verdict:function(){ return shadeAt(mainBox(),unitFloor(),S.t,S.line); },
    perf:function(){ return {n:PERF.n, avg:PERF.sum/Math.max(1,PERF.n), max:PERF.max, last:PERF.last, sh:+((PERF.n?T3.sh/PERF.n:0).toFixed(2)), tree:+((PERF.n?T3.tree/PERF.n:0).toFixed(2))}; },
    perfReset:function(){ PERF.n=0; PERF.sum=0; PERF.max=0; PERF.last=0; T3.sh=0; T3.tree=0; FSH_T.n=0; FSH_T.sum=0; FSH_T.max=0; return true; },
    camera:function(){
      return {az:S.az, polar:S.polar, zoom:S.zoom, radius:radiusNow(),
              radiusFactor:radiusNow()/fitR(), fitR:fitR(),
              target:{x:S.tx,y:TARGET.y,z:S.tz},
              cam:{x:cam.x,y:cam.y,z:cam.z}};
    },
    hgt:hgt, groundAt:groundAt, winBaseYaw:winBaseYaw,
    siteBox:function(){ return SITE_BB; },
    setSheet:setSheet,
    badges:function(){ return BADGES.slice(); },
    zone6:function(){
      var px=[]; for(var i=0;i<Z6.length;i++){ var q=project([Z6[i][0],hgt(Z6[i][0],Z6[i][1])+0.3,Z6[i][1]]); px.push(q?[Math.round(q.x),Math.round(q.y)]:null); }
      return {poly:Z6, center:Z6_CENTER, area:Z6_AREA, polyArea:Z6_POLY_AREA, buildings:Z6M.length, dongs:Z6B.length,
              centroidPx:Z6_HIT.slice(), screenPoly:Z6_SCREEN, fill:Z6_FILL, px:px};
    },
    z6dongs:function(){ return Z6B.map(function(d){ return {n:d.n,f:d.f,w:d.w}; }); },
    z6sun:function(){ return S.z6sun!==false; },
    setZ6Sun:function(on){ setZ6Sun(on); },
    isZone6Open:function(){ return !!(R.host&&R.host.classList.contains("z6-open")); },
    isZone6Inline:function(){ return !!(R.host&&R.host.classList.contains("z6-inline")); },
    setZone6:setZone6,
    labelDebug:function(){ return LBDBG.slice(); },
    planBox:function(){ return PLANBOX; }, planRooms:function(){ return PLANHIT.map(function(r){ return {i:r.i,x:r.poly[0][0]+0,y:r.poly[0][1]+0,poly:r.poly}; }); },
    isFullscreen:function(){ return !!(R.host&&R.host.classList.contains("s3-fs")); },
    syncDock:syncDockVar,
    landmarks:function(){
      return {
        schools:LMS.map(function(o){ return {n:o.n,x:Math.round(o.x),z:Math.round(o.z),nb:o.nb,pitch:!!o.pitch}; }),
        apts:LMA.map(function(o){ return {n:o.n,x:Math.round(o.x),z:Math.round(o.z),lv:o.h,tag:o.tag}; }),
        hosps:LMH.map(function(o){ return {n:o.n,x:Math.round(o.bx),z:Math.round(o.bz),big:!!o.big}; })
      };
    },
    errors:function(){ return {tick:S.tickErr||0, repaint:S.repaintErr||0, stage:STAGEERR._msg||null, stageN:STAGEERR}; },
    /* v294 검증용 — 화질 단계(DPR)·교차로 횡단보도·드래그 부호 */
    quality:function(){ return {dpr:+DPR.toFixed(2), qi:QI, cap:+dprCap().toFixed(2), lock:QLOCK, ovr:DPROVR,
      draw:+(QSTAT.draw.toFixed(2)), dt:+(QSTAT.dt.toFixed(1)), px:[cv.width,cv.height], css:[Math.round(VW),Math.round(VH)]}; },
    setDPR:function(v){ DPROVR=+v||0; QI=0; resize(); S.dirty=true; draw(); return DPR; },
    /* v305 검증용 — 정지 화면 캐시 상태(키 유효·재사용 횟수·가림 격자) */
    cache:function(){ return {valid:!!SC.key, builds:SC.n||0, size:SC.cv?[SC.cv.width,SC.cv.height]:null,
      occ:OCC.items.length, cells:OCC.cols*OCC.rows, drift:!!S.drift}; },
    /* v300 검증용 — 도로 위 자동차 상태 */
    /* v308 — 차량을 걷었다. 검증 스크립트가 기대는 모양은 유지하고 값만 0 으로 답한다. */
    cars:function(){ return {n:0, live:0, lanes:0, list:[]}; },
    signals:function(){ return signalData().map(function(s){ return {x:Math.round(s.x),z:Math.round(s.z),w:+s.w.toFixed(1),ph:s.ph,big:!!s.big}; }); },
    roundabout:function(){ return {x:RB.x,z:RB.z,Ro:RB.Ro,Ri:RB.Ri,Rr:RB.Rr}; },
    crosswalks:function(){ return crosswalkData().map(function(c){
      var r=roadsData(); return {x:Math.round(c.x),z:Math.round(c.z),a:c.a,b:c.b,cls:r[c.a]?r[c.a].c:0,w:r[c.a]?r[c.a].w:0,school:!!c.school}; }); },
    dragGain:function(){ return {az:GAIN_AZ, pol:GAIN_POL, formula:"az=az0+dx*GAIN_AZ, polar=polar0+dy*GAIN_POL"}; },
    /* v300 검증용 — 장면 규모·화면에 실제로 그려지는 주변 동 수·디테일 수 */
    scene:function(){
      var o={b:B.length, nb:NB.length, trees:TREES.length, drawn:0, p11:0, p14:0, det:0, dh620:0, det620:0, ndet:NDET};
      for(var i=0;i<NB.length;i++){
        var n=NB[i], gy=n._gy!==undefined?n._gy:groundAt(n.x,n.z);
        var m=project([n.x,gy+n.h*0.5,n.z]); if(!m) continue;
        var ph=m.k*n.h; if(ph<2.4) continue;
        o.drawn++;
        if(ph>=11) o.p11++;
        if(n._dh<620) o.dh620++;
        if(n._det) o.det620++;
        if(ph>=14){ o.p14++; if(n._det) o.det++; }
      }
      return o;
    },
    /* v300 검증용 — 지하철 출입구·버스정류장 표식 좌표 */
    transit:function(){
      return {exits:TRANSIT_EXITS.map(function(e){ return {x:e.x,z:e.z,no:e.no,st:e.st}; }),
              bus:BUSSTOPS.map(function(b2){ return {x:Math.round(b2.x),z:Math.round(b2.z),n:b2.n}; })};
    },
    /* v300 검증용 — 화면 좌표 아래의 지면점(초점 줌 확인) */
    groundPoint:function(px,py){ var g=groundPointAt(px===undefined?VW/2:px, py===undefined?VH/2:py);
      if(!g) return null; g.y=groundAt(g.x,g.z)+1.0; return g; },
    /* v300 검증용 — 카메라 보간(tween)·핀치 상태 */
    motion:function(){ return {drag:!!drag, pinch:pinch?1:0, inter:!!S.inter,
      tween:TWEEN?{t:+(TWEEN.k/TWEEN.dur).toFixed(2),dur:TWEEN.dur,why:TWEEN.why}:null,
      pinch:pinch?{z:+pinch.z.toFixed(2),az:+pinch.az.toFixed(1)}:null,
      vaz:+S.vaz.toFixed(4), vpolar:+S.vpolar.toFixed(4), anim:!!S.anim}; },
    /* v298 검증용 — 단계별 그리기 시간(ms 누적). profOn(true) 뒤 잰다. */
    profOn:function(on){ PROF=!!on; for(var pk in STAGET) delete STAGET[pk]; for(var pk6 in STAGECT) delete STAGECT[pk6]; return PROF; },
    prof:function(reset){
      var o={}, c={}; for(var pk2 in STAGET) o[pk2]=+STAGET[pk2].toFixed(1);
      for(var pk4 in STAGECT) c[pk4]=Math.round(STAGECT[pk4]/Math.max(1,PERF.n));
      var out={frames:PERF.n, avg:+(PERF.sum/Math.max(1,PERF.n)).toFixed(2), stages:o, calls:c};
      if(reset){ for(var pk3 in STAGET) delete STAGET[pk3]; for(var pk5 in STAGECT) delete STAGECT[pk5];
                 PERF.n=0; PERF.sum=0; PERF.max=0; }
      return out;
    },
    /* v275 검증용 — 외벽 그림자 캐시 상태 */
    shadowDebug:function(){
      var faces=0, n=0, maxH=0, per={}, list=[];
      for(var k in CACHE.fsh){
        faces++;
        var v=CACHE.fsh[k]; if(!v) continue;
        n++; var mh=0;
        for(var i=0;i<=FSH_N;i++) if(v.pts[i*2+1]>mh) mh=v.pts[i*2+1];
        if(mh>maxH) maxH=mh;
        per[k]=+mh.toFixed(1);
        list.push({k:k, top:+mh.toFixed(1), H:+v.H.toFixed(1), frac:+(mh/v.H).toFixed(2),
          mx:+((v.p0[0]+v.p1[0])/2).toFixed(0), mz:+((v.p0[1]+v.p1[1])/2).toFixed(0)});
      }
      return {faces:faces, withShadow:n, maxH:+maxH.toFixed(1), per:per, list:list.slice(0,80),
        calc:{n:FSH_T.n, avg:+(FSH_T.sum/Math.max(1,FSH_T.n)).toFixed(3), max:+FSH_T.max.toFixed(2)}};
    }
  };
  /* v273 — 앱(카드)이 부르는 훅: 테마·보임·강제 다시 그리기.
     `크게 보기`에서 캔버스가 비거나 루프가 멈춘 경우를 마운트가 이 훅으로 되살린다. */
  window.SUN3D.setTheme=function(t){
    S.theme=t; S.dirty=true;
    try{ R.host&&R.host.setAttribute("data-theme",t); }catch(e){}
    try{ draw(); }catch(e){}
  };
  /* v301 — 보임 상태가 바뀌면 '반드시 한 번 다시 그린다'. 예전에는 다시 보여도 그릴 이유
     (움직임·dirty)가 없으면 지난 화면 그대로 두었고, 그 사이 버퍼가 바뀌었으면 빈 화면이었다. */
  window.SUN3D.setVisible=function(v){
    var on=!!v;
    /* v308 — 이미 보이는 상태에서 또 '보임'이 오면 아무것도 하지 않는다. 예전에는 S.dirty 를
       세워, 마운트의 900ms 폭 감시·IntersectionObserver 가 부를 때마다 한 장씩 더 그렸다
       (정지 화면인데 1초에 한 번씩 다시 그리는 원인). 다시 그리기는 부른 쪽(repaint)이 맡는다. */
    if(on===R.__visible) return;
    R.__visible=on;
    if(on){
      resize._n=0; S.dirty=true; S.lastT=performance.now();
      wake();
    }
  };
  window.SUN3D.needsPaint=needsPaint;
  window.SUN3D.painted=framePainted;
  window.SUN3D.revive=reviveIfOnScreen;
  window.SUN3D.visible=function(){ return R.__visible!==false; };
  window.SUN3D.diag=function(){ return {visible:R.__visible!==false, alive:loopAlive(), tick:tickAlive(), painted:framePainted(),
    need:needsPaint(), buf:[cv.width,cv.height], drawOk:S.drawOk||0, drawErr:S.drawErr||0,
    realloc:S.reallocN||0, stageErr:STAGEERR._msg||null}; };
  window.SUN3D.resized=function(){ return repaintAll(); };
  window.SUN3D.repaint=function(){ return repaintAll(); };
  window.SUN3D.blank=isBlankCanvas;
  /* v306 — GPU 엔진 상태(검증용): draw call·삼각형·그리기 시간
     v307 — 그림자·버퍼 해상도·VRAM 추정·그룹별 삼각형(stats)도 함께 */
  window.SUN3D.gpu=function(){
    var o=S3&&S3.ok?S3.info():{ok:false,reason:S3REASON};
    o.on=!!(S3&&S3.ok&&!S.gpuOff); o.off=!!S.gpuOff; o.reason=S3REASON; o.dprCap=GPU_DPR;
    o.gpuDpr=gpuDprNow(); o.ovDpr=DPR; o.dn=GPU_DN;
    o.ovDraws=OV.n; o.ovSkips=OV.skip;
    if(S3&&S3.ok&&S3.state){ var st=S3.state(); o.lost=st.lost; o.lostN=st.lostN; }
    return o;
  };
  /* v307 — 검증용 상세 통계(그룹별 삼각형·버퍼·VRAM·그림자) */
  window.SUN3D.gpuStats=function(){ try{ return S3&&S3.ok?S3.stats():null; }catch(e){ return null; } };
  window.SUN3D.pacing=function(){
    return {frames:S.frames||0, draws:S.drawOk||0, ovDraws:OV.n, ovSkips:OV.skip,
      gpuDpr:gpuDprNow(), gpuCap:gpuCap(), dn:GPU_DN, slow:GPU_SLOW,
      whyN:WHY.n, why:(window.__SG5_WHY?WHY.log.slice(-40):[]),
      ovPx:[cv.width,cv.height], gPx:[gcv.width,gcv.height], css:[Math.round(VW),Math.round(VH)]};
  };
  window.SUN3D.gpuLock=function(on){
    /* 검증용 — 자동 사다리(느린 기기 판단)를 잠그고 지금 비율을 유지한다 */
    GPU_LOCK=!!on; if(!on) GPU_SLOW=0;
    return {lock:GPU_LOCK, dpr:gpuDprNow()};
  };
  window.SUN3D.gpuReset=function(){
    if(!(S3&&S3.ok)) return false;
    GPU_DN=0; S3.resize(VW,VH,gpuDprNow()); GPU_DPR=gpuDprNow(); S.dirty=true; return true;
  };
  window.SUN3D.gpuDebug=function(){ try{ return S3&&S3.ok?S3.debug():null; }catch(e){ return null; } };
  window.SUN3D.gpuMeshes=function(){ try{ return S3&&S3.ok?S3.meshes():null; }catch(e){ return null; } };
  /* v313 — 지면 함수(검증용): 지형·스커트·건물이 같은 값을 쓰는지 확인한다 */
  window.SUN3D.ground=function(x,z){ try{ return S3&&S3.ok?S3.ground(x,z):null; }catch(e){ return null; } };
  window.SUN3D.gpuVis=function(n,on){ try{ return S3&&S3.ok?S3.vis(n,on):null; }catch(e){ return null; } };
  /* v313 — 엔진 layer() 의 반환값까지 그대로 받는 통로(검증용) */
  window.SUN3D.gpuCall=function(n,on){ try{ return S3&&S3.ok?S3.layer(n,on):null; }catch(e){ return ''+e; } };
  window.SUN3D.gpuLayer=function(n,on){ try{ if(S3&&S3.ok){ S3.layer(n,on); S.dirty=true; draw(); return true; } }catch(e){} return false; };
  /* ══ v311 · 정리(dispose) ══════════════════════════════════════════════
     닫을 때 rAF 사슬·리스너·GPU 자원을 모두 놓는다. 앱(마운트)은 이 뒤에
     shadow host 를 DOM 에서 떼어 낸다 — 카드에는 WebGL 이 남지 않는다. */
  window.SUN3D.dispose=function(){
    if(DISPOSED) return true;
    DISPOSED=true;
    try{ S.play=false; }catch(e){}
    try{ if(RO) RO.disconnect(); }catch(e){}
    try{ window.removeEventListener("resize",onWinResize); }catch(e){}
    try{ if(S3&&S3.dispose) S3.dispose(); }catch(e){}
    try{ cv.width=cv.height=4; }catch(e){}
    try{ if(gcv){ gcv.width=gcv.height=4; } }catch(e){}
    return true;
  };
  window.SUN3D.alive=loopAlive;
  /* 검증용 — 카메라·시점을 한 번에 지정(자동 회전은 끈다) */
  /* v293 검증용 — 월드 좌표 → 화면 좌표(라벨 자리·확장 띠 확인) */
  window.SUN3D.project=function(x,y,z){ var p=project([x,y,z]); return p?{x:p.x,y:p.y,k:p.k}:null; };
  window.SUN3D.road56=function(){ return {poly:ROAD56.slice(),half:ROAD56_HALF,label:ROAD56_LABEL.slice(),inRoad:inRoad56(-40,-62)}; };
  /* v313 — 자동 회전 상태·제어(검증·앱 공용) */
  window.SUN3D.auto=function(){ return { on:!!S.auto, dps:AUTO_DPS, pauseUntil:Math.round(S.autoPause||0), now:Math.round(performance.now()) }; };
  window.SUN3D.setAuto=function(on){ S.auto=!!on; if(S.auto){ S.autoPause=0; } S.dirty=true; try{ draw(); }catch(e){} return S.auto; };
  window.SUN3D.setCam=function(o){
    o=o||{};
    if(o.az!==undefined){ S.az=S.azT=o.az; }
    if(o.polar!==undefined){ S.polar=S.polarT=o.polar; }
    if(o.zoom!==undefined){ S.zoom=S.zoomT=o.zoom; }
    if(o.tx!==undefined){ S.tx=S.txT=o.tx; }
    if(o.tz!==undefined){ S.tz=S.tzT=o.tz; }
    if(o.cy!==undefined){ S.cy=S.cyT=o.cy; }
    if(o.auto!==undefined) S.auto=!!o.auto;
    if(o.tx!==undefined||o.tz!==undefined) syncTarget();
    syncZoomBadge();
    S.dirty=true; draw();
  };
}
init();
})();
  }
};
