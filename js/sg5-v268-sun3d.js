/* 서금사5구역 · 3D 일조량 체감 시뮬레이터 카드 페이로드 (v268)
   원본: _sun3d_v3/sample-sun3d-v3.html (실제 경계·SRTM 지형·창가 시점·줌)
   build_sun3d.py 가 생성합니다. 직접 고치지 말고 원본을 고친 뒤 다시 만드세요. */
window.__SG5_SUN3D = {
  css: "/* ══════════════════════════════════════════════════════════════════\n   서금사5구역 · 3D 일조량 v3 (로컬 샘플)\n   실제 구역 경계(브이월드) + SRTM 표고 + 층·라인별 창가 시점 + 핀치 줌 + 궤도 카메라 고정\n   ══════════════════════════════════════════════════════════════════ */\n*,*::before,*::after{box-sizing:border-box}\n:host{\n  --font:-apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"SF Pro Display\",\"Apple SD Gothic Neo\",\"Pretendard\",\"Noto Sans KR\",system-ui,sans-serif;\n  --page:#EFEFF3;\n  --page-2:#E3E5EA;\n  --ink:#0E1013;\n  --ink-2:#585C65;\n  --ink-3:#888D96;\n  --line:rgba(60,60,67,.12);\n  --card:rgba(255,255,255,.92);\n  --card-solid:#fff;\n  --glass:rgba(255,255,255,.62);\n  --glass-solid:rgba(255,255,255,.88);\n  --glass-ov:rgba(255,255,255,.86);\n  --glass-edge:rgba(255,255,255,.75);\n  --hair:rgba(28,34,48,.10);\n  --chip:rgba(120,120,128,.10);\n  --chip-ink:#3C4149;\n  --chip-on:#0E1013;\n  --chip-on-bg:#fff;\n  --blue:#007AFF;\n  --blue-soft:rgba(0,122,255,.12);\n  --amber:#FF9500;\n  --amber-soft:rgba(255,149,0,.14);\n  --slate:#5B6B80;\n  --slate-soft:rgba(91,107,128,.14);\n  --shadow-s:0 1px 2px rgba(16,24,40,.08),0 4px 14px -8px rgba(16,24,40,.30);\n  --shadow-m:0 2px 5px rgba(16,24,40,.08),0 16px 36px -20px rgba(16,24,40,.45);\n  --seg-bg:rgba(120,120,128,.12);\n  --seg-knob:#fff;\n  --fsx:1;\n}\n:host([data-theme=\"dark\"]){\n  --page:#000;\n  --page-2:#0B0C0F;\n  --ink:#F3F3F6;\n  --ink-2:#A8ACB5;\n  --ink-3:#7C818B;\n  --line:rgba(255,255,255,.12);\n  --card:rgba(28,29,34,.92);\n  --card-solid:#1C1D22;\n  --glass:rgba(28,30,36,.58);\n  --glass-solid:rgba(38,41,48,.88);\n  --glass-ov:rgba(30,32,38,.86);\n  --glass-edge:rgba(255,255,255,.16);\n  --hair:rgba(255,255,255,.14);\n  --chip:rgba(255,255,255,.09);\n  --chip-ink:#C9CDD5;\n  --chip-on:#fff;\n  --chip-on-bg:rgba(255,255,255,.16);\n  --blue:#0A84FF;\n  --blue-soft:rgba(10,132,255,.20);\n  --amber:#FFB340;\n  --amber-soft:rgba(255,179,64,.18);\n  --slate:#9DB0C7;\n  --slate-soft:rgba(157,176,199,.16);\n  --shadow-s:0 1px 2px rgba(0,0,0,.5),0 6px 18px -10px rgba(0,0,0,.9);\n  --shadow-m:0 2px 6px rgba(0,0,0,.55),0 18px 40px -20px rgba(0,0,0,1);\n  --seg-bg:rgba(255,255,255,.10);\n  --seg-knob:rgba(255,255,255,.18);\n}\n:host(.fs-xl){--fsx:1.16}\n:host{margin:0;padding:0}\n:host{\n  background:\n    radial-gradient(120% 60% at 50% 0%, rgba(0,122,255,.06), transparent 70%),\n    var(--page);\n  color:var(--ink);\n  font-family:var(--font);\n  -webkit-font-smoothing:antialiased;\n  -webkit-text-size-adjust:100%;\n  overflow-x:hidden;\n  padding-bottom:calc(18px + env(safe-area-inset-bottom));\n}\n.wrap{\n  max-width:440px; margin:0 auto;\n  padding:calc(10px + env(safe-area-inset-top)) 12px 0;\n  display:flex; flex-direction:column; gap:10px;\n}\n\n/* ── 머리말 ─────────────────────────────────────────────── */\n.head{display:flex; align-items:center; gap:10px; padding:2px 4px 0; min-width:0}\n.head-l{flex:1 1 auto; min-width:0}\n.kicker{\n  display:inline-flex; align-items:center; gap:4px;\n  font-size:calc(9.5px * var(--fsx)); font-weight:800; letter-spacing:.04em;\n  color:var(--blue); text-transform:uppercase; margin-bottom:2px;\n}\n.head h1{\n  margin:0; font-size:calc(18px * var(--fsx)); font-weight:800; letter-spacing:-.035em;\n  line-height:1.18; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\n}\n.head p{\n  margin:2px 0 0; font-size:calc(10.5px * var(--fsx)); font-weight:600;\n  color:var(--ink-3); letter-spacing:-.02em; white-space:nowrap;\n  overflow:hidden; text-overflow:ellipsis;\n}\n.theme-btn{\n  flex:none; width:58px; height:30px; border:0; padding:2px; border-radius:999px;\n  display:flex; align-items:center; position:relative; cursor:pointer;\n  background:var(--glass); -webkit-backdrop-filter:blur(16px) saturate(180%);\n  backdrop-filter:blur(16px) saturate(180%);\n  box-shadow:inset 0 .5px 0 var(--glass-edge),inset 0 0 0 .5px var(--hair),var(--shadow-s);\n  font-family:inherit;\n}\n.theme-btn i{\n  position:absolute; top:2px; left:2px; width:26px; height:26px; border-radius:50%;\n  background:var(--glass-solid); box-shadow:0 1px 3px rgba(16,24,40,.22);\n  transition:transform .3s cubic-bezier(.32,.72,0,1);\n}\n:host([data-theme=\"dark\"]) .theme-btn i{transform:translateX(28px)}\n.theme-btn span{flex:1; display:flex; align-items:center; justify-content:center; color:var(--ink-2); z-index:1}\n.theme-btn svg{width:13px; height:13px}\n:host([data-theme=\"light\"]) .theme-btn .m-sun{color:#0E1013}\n:host([data-theme=\"dark\"]) .theme-btn .m-moon{color:#F3F3F6}\n\n/* ── 고지 배너 ──────────────────────────────────────────── */\n.notice{\n  display:flex; gap:8px; align-items:flex-start;\n  padding:9px 11px; border-radius:14px;\n  background:var(--card); border:.5px solid var(--line);\n  box-shadow:var(--shadow-s);\n  font-size:calc(10.5px * var(--fsx)); line-height:1.42; color:var(--ink-2);\n  letter-spacing:-.015em; word-break:keep-all;\n}\n.notice b{color:var(--ink); font-weight:700}\n.notice .ni{\n  flex:none; width:15px; height:15px; border-radius:50%; margin-top:1px;\n  background:var(--blue-soft); color:var(--blue);\n  display:flex; align-items:center; justify-content:center;\n  font-size:10px; font-weight:900; font-style:normal;\n}\n\n/* ── 3D 뷰 ──────────────────────────────────────────────── */\n.viz{\n  position:relative; border-radius:22px; overflow:hidden; isolation:isolate;\n  height:clamp(320px, 46vh, 410px);\n  background:#DCEBFA;\n  box-shadow:\n    inset 0 0 0 .5px rgba(255,255,255,.7),\n    0 0 0 .5px rgba(30,40,60,.14),\n    0 16px 38px -20px rgba(16,24,40,.55),\n    0 2px 6px rgba(16,24,40,.06);\n  touch-action:pan-y;\n}\n:host([data-theme=\"dark\"]) .viz{\n  background:#0A101C;\n  box-shadow:inset 0 0 0 .5px rgba(255,255,255,.10),0 0 0 .5px rgba(0,0,0,.9),\n    0 18px 44px -20px rgba(0,0,0,.95);\n}\n#cv{display:block; width:100%; height:100%; touch-action:none; cursor:grab}\n#cv:active{cursor:grabbing}\n\n.hud{\n  position:absolute; left:10px; top:10px; pointer-events:none;\n  padding:8px 11px 9px; border-radius:16px;\n  background:var(--glass-ov);\n  box-shadow:inset 0 .5px 0 var(--glass-edge),inset 0 0 0 .5px var(--hair),var(--shadow-s);\n  min-width:104px;\n}\n.hud-t{\n  font-size:calc(23px * var(--fsx)); font-weight:800; letter-spacing:-.04em;\n  line-height:1; font-variant-numeric:tabular-nums;\n}\n.hud-s{\n  margin-top:4px; font-size:calc(9.5px * var(--fsx)); font-weight:700; color:var(--ink-2);\n  letter-spacing:-.01em; display:flex; align-items:center; gap:4px; white-space:nowrap;\n}\n.hud-s em{font-style:normal; color:var(--amber); font-size:11px}\n.hud-x{\n  margin-top:3px; font-size:calc(9px * var(--fsx)); font-weight:600; color:var(--ink-3);\n  letter-spacing:-.01em; white-space:nowrap; font-variant-numeric:tabular-nums;\n}\n\n.compass{\n  position:absolute; right:10px; top:10px; width:42px; height:42px; border-radius:50%;\n  background:var(--glass-ov);\n  box-shadow:inset 0 .5px 0 var(--glass-edge),inset 0 0 0 .5px var(--hair),var(--shadow-s);\n  pointer-events:none; display:grid; place-items:center;\n}\n.compass .dial{position:relative; width:30px; height:30px}\n.compass .n{\n  position:absolute; left:50%; top:0; transform:translateX(-50%);\n  font-size:7.5px; font-weight:900; color:var(--amber); letter-spacing:0;\n}\n.compass .s{\n  position:absolute; left:50%; bottom:0; transform:translateX(-50%);\n  font-size:7.5px; font-weight:900; color:var(--ink-3); letter-spacing:0;\n}\n.compass .nd{\n  position:absolute; left:50%; top:9px; width:1px; height:5px;\n  transform:translateX(-50%); background:var(--amber); border-radius:1px;\n}\n.compass .sundot{\n  position:absolute; left:50%; top:50%; width:5px; height:5px; border-radius:50%;\n  margin:-2.5px 0 0 -2.5px; background:#FFD60A; box-shadow:0 0 4px rgba(255,214,10,.9);\n}\n\n/* v264 — 화면 위 조작 묶음(시점 칩 · 창가 방 칩)은 한 줄씩 쌓아 올린다 */\n.ctlbar{\n  position:absolute; left:8px; right:8px; bottom:9px;\n  display:flex; flex-direction:column; align-items:center; gap:5px;\n  pointer-events:none;\n}\n.ctlbar>*{pointer-events:auto}\n.views,.bays{\n  display:flex; gap:3px; padding:3px; border-radius:12px;\n  background:var(--glass-ov);\n  box-shadow:inset 0 .5px 0 var(--glass-edge),inset 0 0 0 .5px var(--hair),var(--shadow-s);\n  max-width:100%;\n}\n.views button,.bays button{\n  border:0; background:transparent; font-family:inherit; cursor:pointer;\n  padding:5px 7px; border-radius:9px;\n  font-size:calc(10.5px * var(--fsx)); font-weight:700; letter-spacing:-.02em;\n  color:var(--ink-2); white-space:nowrap; transition:background .18s,color .18s;\n}\n.bays button{padding:4px 6px; font-size:calc(10px * var(--fsx)); font-weight:800}\n.views button[aria-pressed=\"true\"],.bays button[aria-pressed=\"true\"]{background:var(--chip-on-bg); color:var(--chip-on); box-shadow:var(--shadow-s)}\n.bays button[aria-pressed=\"true\"]{background:var(--blue); color:#fff}\n:host([data-theme=\"light\"]) .views button[aria-pressed=\"true\"]{color:#0E1013}\n:host([data-theme=\"dark\"]) .views button[aria-pressed=\"true\"]{color:#fff}\n\n/* 창가 방 칩은 창가 모드에서만 */\n.wctl{display:none; flex-direction:column; align-items:center; gap:4px; max-width:100%}\n.viz.win .wctl{display:flex}\n\n/* 거리 프리셋 — 왼쪽 위 HUD 아래에 세로로 */\n.dists{\n  position:absolute; left:10px; top:96px; display:flex; flex-direction:column; gap:2px;\n  padding:3px; border-radius:12px; background:var(--glass-ov);\n  box-shadow:inset 0 .5px 0 var(--glass-edge),inset 0 0 0 .5px var(--hair),var(--shadow-s);\n}\n.dists button{\n  width:48px; padding:4px 0; border:0; border-radius:9px; cursor:pointer;\n  background:transparent; font-family:inherit; font-size:calc(9.5px * var(--fsx));\n  font-weight:800; letter-spacing:-.02em; color:var(--ink-2);\n}\n.dists button[aria-pressed=\"true\"]{background:var(--blue); color:#fff; box-shadow:var(--shadow-s)}\n\n.zoomctl{\n  position:absolute; right:10px; bottom:48px; display:flex; align-items:center; gap:4px;\n  transition:opacity .25s;\n}\n.zoomctl button{\n  width:26px; height:26px; border:0; border-radius:9px; cursor:pointer;\n  font-family:inherit; font-size:15px; font-weight:700; line-height:1;\n  color:var(--ink); background:var(--glass-ov);\n  box-shadow:inset 0 .5px 0 var(--glass-edge),inset 0 0 0 .5px var(--hair),var(--shadow-s);\n  display:grid; place-items:center; padding:0;\n}\n.zoomctl button:active{transform:scale(.94)}\n.viz.win .zoomctl{bottom:78px}\n.zoombadge{\n  min-width:38px; height:22px; border-radius:8px; display:grid; place-items:center;\n  font-size:calc(9.5px * var(--fsx)); font-weight:800; font-variant-numeric:tabular-nums;\n  color:var(--ink-2); background:var(--glass-ov);\n  box-shadow:inset 0 .5px 0 var(--glass-edge),inset 0 0 0 .5px var(--hair),var(--shadow-s);\n  letter-spacing:-.01em;\n}\n\n.drag-hint{\n  position:absolute; left:50%; top:50%; transform:translate(-50%,-50%);\n  padding:6px 12px; border-radius:999px; pointer-events:none;\n  font-size:calc(10px * var(--fsx)); font-weight:700; color:var(--ink-2);\n  background:var(--glass-ov);\n  box-shadow:inset 0 .5px 0 var(--glass-edge),inset 0 0 0 .5px var(--hair),var(--shadow-s);\n  letter-spacing:-.01em; transition:opacity .5s; white-space:nowrap;\n}\n.drag-hint.off{opacity:0}\n.vis-badge{\n  position:absolute; left:10px; top:82px; pointer-events:none;\n  padding:3px 7px; border-radius:7px;\n  font-size:calc(8px * var(--fsx)); font-weight:800; letter-spacing:-.01em;\n  color:var(--ink-3); background:var(--glass-ov);\n  box-shadow:inset 0 0 0 .5px var(--hair); white-space:nowrap;\n}\n\n/* ── 패널 공통 ──────────────────────────────────────────── */\n.panel{\n  padding:11px 12px 12px; border-radius:18px;\n  background:var(--card); border:.5px solid var(--line);\n  box-shadow:var(--shadow-s);\n}\n.p-lab{\n  font-size:calc(9.5px * var(--fsx)); font-weight:800; color:var(--ink-3);\n  letter-spacing:.02em; text-transform:uppercase; margin:0 2px 7px;\n}\n.seasons{display:grid; grid-template-columns:repeat(3,1fr); gap:6px}\n.season{\n  border:.5px solid var(--line); background:var(--chip); cursor:pointer;\n  border-radius:12px; padding:7px 4px 6px; font-family:inherit; color:var(--ink-2);\n  display:flex; flex-direction:column; align-items:center; gap:1px;\n  transition:background .18s,color .18s,border-color .18s;\n}\n.season b{font-size:calc(12px * var(--fsx)); font-weight:800; letter-spacing:-.03em}\n.season i{\n  font-style:normal; font-size:calc(8.5px * var(--fsx)); font-weight:700;\n  opacity:.72; letter-spacing:-.01em; font-variant-numeric:tabular-nums;\n}\n.season[aria-pressed=\"true\"]{background:var(--blue); border-color:transparent; color:#fff}\n.season[aria-pressed=\"true\"] i{opacity:.85}\n.sundetail{\n  margin:8px 2px 0; font-size:calc(9.5px * var(--fsx)); font-weight:700;\n  color:var(--ink-3); letter-spacing:-.01em;\n}\n.sundetail b{color:var(--amber)}\n\n.timebar{display:flex; align-items:center; gap:9px; margin-top:9px}\n.play{\n  flex:none; display:flex; align-items:center; gap:4px; cursor:pointer;\n  border:0; border-radius:11px; padding:7px 9px; font-family:inherit;\n  background:var(--chip); color:var(--ink-2);\n  font-size:calc(9.5px * var(--fsx)); font-weight:800; letter-spacing:-.02em;\n  white-space:nowrap;\n}\n.play svg{width:11px; height:11px; fill:currentColor}\n.play em{font-style:normal}\n.play.playing{background:var(--blue); color:#fff}\n.timewrap{flex:1 1 auto; min-width:0}\n.timeline{display:flex; align-items:baseline; justify-content:space-between; gap:8px}\n.timeline b{\n  font-size:calc(15px * var(--fsx)); font-weight:800; letter-spacing:-.03em;\n  font-variant-numeric:tabular-nums;\n}\n.timeline span{\n  font-size:calc(9px * var(--fsx)); font-weight:700; color:var(--ink-3);\n  letter-spacing:-.01em; white-space:nowrap;\n}\ninput[type=range]{\n  -webkit-appearance:none; appearance:none; width:100%; height:22px;\n  background:transparent; margin:0; font-family:inherit;\n}\ninput[type=range]::-webkit-slider-runnable-track{\n  height:4px; border-radius:2px; background:var(--seg-bg);\n}\ninput[type=range]::-webkit-slider-thumb{\n  -webkit-appearance:none; appearance:none; width:18px; height:18px; border-radius:50%;\n  background:#fff; border:.5px solid rgba(0,0,0,.06);\n  box-shadow:0 1px 4px rgba(16,24,40,.28),0 4px 10px -4px rgba(16,24,40,.4);\n  margin-top:-7px;\n}\ninput[type=range]::-moz-range-track{height:4px; border-radius:2px; background:var(--seg-bg)}\ninput[type=range]::-moz-range-thumb{\n  width:18px; height:18px; border:0; border-radius:50%; background:#fff;\n  box-shadow:0 1px 4px rgba(16,24,40,.28);\n}\n.strip{display:grid; grid-template-columns:repeat(12,1fr); gap:3px; margin-top:2px}\n.strip button{\n  height:13px; border:0; border-radius:3px; background:var(--seg-bg);\n  cursor:pointer; padding:0;\n}\n.strip button.on{background:rgba(255,180,60,.85)}\n.strip button.night{background:rgba(90,105,140,.20)}\n.strip button.now{outline:1.6px solid var(--ink); outline-offset:1px}\n.striplab{\n  display:grid; grid-template-columns:repeat(12,1fr); gap:3px; margin-top:3px;\n  font-size:calc(7.5px * var(--fsx)); font-weight:700; color:var(--ink-3);\n  font-variant-numeric:tabular-nums; text-align:center;\n}\n\n.blkbar{display:grid; grid-template-columns:repeat(4,1fr); gap:4px; margin-bottom:8px}\n.blkbar button{\n  border:.5px solid var(--line); background:var(--chip); cursor:pointer;\n  border-radius:9px; padding:5px 2px; font-family:inherit;\n  font-size:calc(10px * var(--fsx)); font-weight:800; color:var(--ink-2); letter-spacing:-.02em;\n}\n.blkbar button[aria-pressed=\"true\"]{background:var(--chip-on-bg); color:var(--chip-on); border-color:transparent; box-shadow:var(--shadow-s)}\n:host([data-theme=\"light\"]) .blkbar button[aria-pressed=\"true\"]{color:#0E1013}\n:host([data-theme=\"dark\"]) .blkbar button[aria-pressed=\"true\"]{color:#fff}\n\n.selectwrap{position:relative; min-width:0}\n.selectwrap select{\n  width:100%; -webkit-appearance:none; appearance:none;\n  padding:9px 30px 9px 11px; border-radius:11px; border:.5px solid var(--line);\n  background:var(--chip); color:var(--ink); font-family:inherit;\n  font-size:calc(11.5px * var(--fsx)); font-weight:800; letter-spacing:-.02em;\n  cursor:pointer;\n}\n.selectwrap::after{\n  content:\"\"; position:absolute; right:12px; top:50%; width:6px; height:6px;\n  border-right:1.7px solid var(--ink-3); border-bottom:1.7px solid var(--ink-3);\n  transform:translateY(-70%) rotate(45deg); pointer-events:none;\n}\n\n.floorsrow{display:flex; align-items:center; gap:9px; margin-top:8px}\n.floorsrow .flab{\n  flex:none; font-size:calc(9.5px * var(--fsx)); font-weight:800; color:var(--ink-3);\n  letter-spacing:.02em; width:16px;\n}\n.floorsrow .timewrap{flex:1 1 auto; min-width:0}\n.fval{\n  flex:none; display:flex; align-items:baseline; gap:1px; min-width:52px; justify-content:flex-end;\n  font-variant-numeric:tabular-nums;\n}\n.fval b{font-size:calc(15px * var(--fsx)); font-weight:800; letter-spacing:-.03em}\n.fval small{font-size:calc(9px * var(--fsx)); font-weight:700; color:var(--ink-3)}\n\n.linebar{display:grid; grid-template-columns:repeat(3,1fr); gap:5px; margin-top:9px}\n.linebar button{\n  border:.5px solid var(--line); background:var(--chip); cursor:pointer;\n  border-radius:10px; padding:6px 2px; font-family:inherit;\n  display:flex; flex-direction:column; align-items:center; gap:0;\n  color:var(--ink-2);\n}\n.linebar button b{font-size:calc(11px * var(--fsx)); font-weight:800; letter-spacing:-.02em; font-variant-numeric:tabular-nums}\n.linebar button i{font-style:normal; font-size:calc(8px * var(--fsx)); font-weight:700; opacity:.7}\n.linebar button[aria-pressed=\"true\"]{background:var(--blue); border-color:transparent; color:#fff}\n.linebar button[aria-pressed=\"true\"] i{opacity:.85}\n\n.verdict{\n  display:flex; align-items:center; gap:9px; margin-top:10px;\n  padding:9px 10px; border-radius:14px; background:var(--chip);\n  transition:background .25s;\n}\n.verdict[data-state=\"sun\"]{background:var(--amber-soft)}\n.verdict[data-state=\"night\"]{background:rgba(90,105,140,.14)}\n.verdict .vi{\n  flex:none; width:34px; height:34px; border-radius:50%; display:grid; place-items:center;\n  font-size:17px; background:rgba(255,255,255,.65); box-shadow:0 1px 3px rgba(16,24,40,.10);\n}\n:host([data-theme=\"dark\"]) .verdict .vi{background:rgba(255,255,255,.10)}\n.verdict .vt{min-width:0; flex:1 1 auto}\n.verdict .vt b{display:block; font-size:calc(13px * var(--fsx)); font-weight:800; letter-spacing:-.03em}\n.verdict .vt span{\n  display:block; font-size:calc(9.5px * var(--fsx)); font-weight:600; color:var(--ink-2);\n  margin-top:2px; letter-spacing:-.015em; word-break:keep-all;\n}\n\n.stats{display:grid; grid-template-columns:1fr 1fr; gap:7px; margin-top:8px}\n.stats.four{grid-template-columns:1fr 1fr}\n.stat{\n  padding:9px 10px 10px; border-radius:13px; background:var(--chip);\n  min-width:0;\n}\n.stat b{\n  display:block; font-size:calc(15px * var(--fsx)); font-weight:800; letter-spacing:-.035em;\n  font-variant-numeric:tabular-nums; line-height:1.1;\n}\n.stat span{\n  display:block; font-size:calc(9px * var(--fsx)); font-weight:700; color:var(--ink-3);\n  margin-top:3px; letter-spacing:-.01em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\n}\n\n.tbl{width:100%; border-collapse:collapse; margin-top:8px; font-variant-numeric:tabular-nums}\n.tbl th,.tbl td{\n  padding:6px 3px; text-align:right; font-size:calc(10.5px * var(--fsx));\n  letter-spacing:-.02em;\n}\n.tbl th{\n  font-size:calc(8.5px * var(--fsx)); font-weight:800; color:var(--ink-3);\n  border-bottom:.5px solid var(--line); padding-bottom:7px;\n}\n.tbl th:first-child,.tbl td:first-child{text-align:left; font-weight:800; white-space:nowrap}\n.tbl td{border-bottom:.5px solid var(--line); font-weight:700; color:var(--ink-2)}\n.tbl tr:last-child td{border-bottom:0}\n.tbl td.hi{color:var(--ink); font-weight:800}\n.tbl .sw{display:inline-block; width:6px; height:6px; border-radius:50%; margin-right:5px; vertical-align:1px}\n.tbl .sw.w{background:#6FA8DC}\n.tbl .sw.e{background:#9BC08A}\n.tbl .sw.s{background:#F2B45C}\n\n.note{\n  margin:9px 2px 0; font-size:calc(9px * var(--fsx)); line-height:1.5;\n  color:var(--ink-3); letter-spacing:-.01em; word-break:keep-all;\n}\n.note b{color:var(--ink-2)}\n.foot{\n  margin:2px 4px 0; font-size:calc(8.5px * var(--fsx)); line-height:1.55;\n  color:var(--ink-3); letter-spacing:-.01em; word-break:keep-all;\n}\n.foot b{color:var(--ink-2)}\n\n/* ══════════════════════════════════════════════════════════════════\n   앱 카드 보정 · 전체화면 (v262)\n   · 카드: 앱 섹션 안에 들어가는 높이·여백만 손본다\n   · .s3-fs: 마운트가 '크게 보기'에서 host 에 붙이는 전체화면 클래스\n     — 3D 뷰가 화면을 꽉 채우고, 계절·시간·동/층은 하단 유리 독/\n       시트로만 올린다(카드 더미를 스크롤하던 v259 방식을 버린다)\n   ══════════════════════════════════════════════════════════════════ */\n:host{display:block;background:none;color:var(--ink);font-family:inherit;\n  -webkit-text-size-adjust:100%;contain:content}\n:host .wrap{max-width:none;padding:0;gap:10px}\n:host .viz{height:clamp(286px,42vh,368px)}\n:host .foot{margin-bottom:0}\n:host .notice{margin-top:0}\n:host .lower{display:flex;flex-direction:column;gap:10px}\n\n/* 전체화면 시트 머리 · 하단 독의 동·층 버튼은 카드에서는 숨긴다 */\n.fshead,.fsscrim,.fsunit{display:none}\n\n:host(.s3-fs){position:relative;height:100%;background:var(--page);contain:layout paint}\n:host(.s3-fs) .wrap{position:absolute;inset:0;display:block;padding:0;gap:0}\n:host(.s3-fs) .viz{position:absolute;inset:0;height:auto;border-radius:0;box-shadow:none}\n:host(.s3-fs) .notice,:host(.s3-fs) .foot{display:none}\n:host(.s3-fs) .vis-badge{display:none}\n:host(.s3-fs) .drag-hint{display:none}\n/* 독·시트가 가리지 않게 뷰 프리셋·줌은 독 위로 */\n:host(.s3-fs) .ctlbar{bottom:calc(var(--s3-dock, 180px) + 10px)}\n:host(.s3-fs) .zoomctl{bottom:calc(var(--s3-dock, 180px) + 46px)}\n:host(.s3-fs) .viz.win .zoomctl{bottom:calc(var(--s3-dock, 180px) + 84px)}\n:host(.s3-fs) .dists{top:104px}\n\n/* v264 — 아래 독 접기/펼치기 */\n.dockfold{display:none}\n:host(.s3-fs) .dockfold{\n  display:flex; align-items:center; justify-content:center; gap:5px;\n  margin:-3px auto 5px; padding:0 10px; height:15px; width:auto;\n  border:0; background:none; font-family:inherit; cursor:pointer;\n  color:var(--ink-3); font-size:calc(9px * var(--fsx)); font-weight:800; letter-spacing:-.01em;\n}\n:host(.s3-fs) .dockfold i{display:block; width:34px; height:4px; border-radius:2px; background:var(--seg-bg)}\n:host(.s3-fs) .dockfold em{font-style:normal; opacity:.9}\n:host(.s3-fs) .dockfold b{font-weight:900; font-size:10px; line-height:1; margin-top:-2px; transition:transform .25s}\n:host(.s3-fs.dock-min) .dockfold b{transform:rotate(180deg)}\n/* 접힌 독 — 시간·재생 한 줄만 */\n:host(.s3-fs.dock-min) .panel[data-s3=\"time\"] .p-lab,\n:host(.s3-fs.dock-min) .panel[data-s3=\"time\"] .seasons,\n:host(.s3-fs.dock-min) .panel[data-s3=\"time\"] .sundetail,\n:host(.s3-fs.dock-min) .panel[data-s3=\"time\"] .fsunit,\n:host(.s3-fs.dock-min) .panel[data-s3=\"time\"] .strip,\n:host(.s3-fs.dock-min) .panel[data-s3=\"time\"] .striplab{display:none}\n:host(.s3-fs.dock-min) .panel[data-s3=\"time\"]{padding:6px 10px 7px; border-radius:18px}\n:host(.s3-fs.dock-min) .panel[data-s3=\"time\"] .timebar{margin-top:0}\n:host(.s3-fs.dock-min) .panel[data-s3=\"time\"] .dockfold{margin:0 auto 3px; height:11px}\n:host(.s3-fs.dock-min) .panel[data-s3=\"time\"] .play{padding:5px 8px}\n\n/* 하단 유리 독 — 계절 · 시간 */\n:host(.s3-fs) .panel[data-s3=\"time\"]{\n  position:absolute;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:6;\n  padding:9px 11px 10px;border-radius:22px;\n  background:var(--dock, rgba(252,252,250,.95));border:.5px solid var(--hair);\n  box-shadow:0 1px 2px rgba(16,24,40,.10),0 14px 34px -16px rgba(16,24,40,.55);\n}\n:host([data-theme=\"dark\"]) .panel[data-s3=\"time\"]{background:rgba(24,25,30,.95)}\n:host(.s3-fs) .panel[data-s3=\"time\"] .p-lab,\n:host(.s3-fs) .panel[data-s3=\"time\"] .strip,\n:host(.s3-fs) .panel[data-s3=\"time\"] .striplab{display:none}\n:host(.s3-fs) .panel[data-s3=\"time\"] .sundetail{margin:6px 2px 0}\n:host(.s3-fs) .panel[data-s3=\"time\"] .seasons .season{padding:5px 3px 4px;border-radius:10px}\n:host(.s3-fs) .panel[data-s3=\"time\"] .timebar{margin-top:7px}\n\n/* 동·층 고르기 (전체화면 전용) */\n:host(.s3-fs) .fsunit{display:flex;align-items:center;gap:8px;width:100%;margin-top:8px;\n  border:.5px solid var(--line);background:var(--chip);color:var(--ink);font-family:inherit;\n  border-radius:13px;padding:8px 11px;cursor:pointer;text-align:left}\n:host(.s3-fs) .fsunit span{flex:1 1 auto;min-width:0;font-size:calc(11px * var(--fsx));font-weight:800;\n  letter-spacing:-.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n:host(.s3-fs) .fsunit em{flex:none;font-style:normal;font-size:calc(9.5px * var(--fsx));font-weight:800;\n  color:var(--blue);letter-spacing:-.01em}\n:host(.s3-fs) .fsunit i{flex:none;font-style:normal;color:var(--ink-3);font-size:13px;font-weight:800}\n:host(.s3-fs) .fsunit:active{transform:scale(.985)}\n\n/* 시트 — 동·층·지형·표 (아래에서 올라온다) */\n:host(.s3-fs) .lower{\n  position:absolute;left:0;right:0;bottom:0;z-index:8;height:min(76%, 580px);\n  margin:0;padding:8px 12px calc(16px + env(safe-area-inset-bottom));\n  display:flex;flex-direction:column;gap:10px;\n  background:var(--page);border-radius:24px 24px 0 0;\n  box-shadow:0 -16px 44px rgba(0,0,0,.28);\n  overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;\n  transform:translateY(103%);transition:transform .38s cubic-bezier(.32,.72,0,1);\n  will-change:transform}\n:host(.s3-fs.unit-open) .lower{transform:none}\n:host(.s3-fs) .fshead{display:flex;align-items:center;gap:8px;position:sticky;top:0;z-index:2;\n  margin:-8px -12px 0;padding:8px 12px 7px;background:var(--page)}\n:host(.s3-fs) .fshead .grab{width:34px;height:4px;border-radius:2px;background:var(--line);flex:none}\n:host(.s3-fs) .fshead b{flex:1 1 auto;min-width:0;font-size:calc(12px * var(--fsx));font-weight:800;\n  letter-spacing:-.03em;text-align:center}\n:host(.s3-fs) .fshead .fsx{flex:none;width:30px;height:30px;border-radius:50%;border:0;\n  background:rgba(118,118,128,.14);color:var(--ink);display:grid;place-items:center;cursor:pointer;font-size:13px;font-weight:800}\n:host(.s3-fs) .fsscrim{display:block;position:absolute;inset:0;z-index:7;background:rgba(0,0,0,.30);\n  opacity:0;pointer-events:none;transition:opacity .3s ease}\n:host(.s3-fs.unit-open) .fsscrim{opacity:1;pointer-events:auto}\n\n@media (prefers-reduced-motion: reduce){\n  :host(.s3-fs) .lower{transition:none}\n}\n\n/* ══════════════════════════════════════════════════════════════════\n   v266 · 직방 3D 단지투어 스타일 — 동·호수 중심 표기\n   ══════════════════════════════════════════════════════════════════ */\n.hud-u{display:flex;align-items:center;gap:5px;margin:0 0 5px;\n  font-size:calc(9.5px * var(--fsx));font-weight:800;letter-spacing:-.021em;\n  white-space:nowrap;color:var(--ink);font-variant-numeric:tabular-nums}\n.hud-u i{flex:none;width:5px;height:5px;border-radius:50%;background:var(--blue)}\n.linebar button{padding:6px 1px 5px}\n.linebar button b{font-size:calc(12px * var(--fsx));letter-spacing:-.03em}\n.linebar button i{font-size:calc(7.5px * var(--fsx));letter-spacing:-.02em;opacity:.66}\n.linebar button[aria-pressed=\\\"true\\\"] i{opacity:.9}\n.hon{margin:7px 2px 0;font-size:calc(8.5px * var(--fsx));line-height:1.45;\n  color:var(--ink-3);letter-spacing:-.01em;word-break:keep-all}\n.hon b{color:var(--blue);font-weight:800}\n/* 창가 미니 평면도가 서면 확대·축소 버튼을 그 위로 올린다 */\n.viz.win .zoomctl{bottom:calc(78px + var(--planH, 0px))}\n:host(.s3-fs) .viz.win .zoomctl{bottom:calc(var(--s3-dock, 180px) + 84px + var(--planH, 0px))}\n\n/* ══════════════════════════════════════════════════════════════════\n   v268 · 6구역 배치도에서 딴 경계·동 매스(20개동)\n   · 경계·동 배치는 부산시 정비사업 통합홈페이지 6구역 배치도(2018-12-10 등록)를\n     축척 환산(0.13049 m/px, 정북)해 만들었다. 5구역과 겹침 0㎡.\n   · 창가(1인칭)에서도 6구역 매스가 보이고, 시트 토글로 우리 창가 일조 계산에\n     포함/제외를 바꿀 수 있다(기본 포함).\n   v267 · 옆 구역(서금사6구역) 요약 시트\n   · 카드에서는 카드 안에 펼치고(z6-inline), 전체화면에서는 v265 시트를 그대로 쓴다(z6-open)\n   ══════════════════════════════════════════════════════════════════ */\n.z6panel{display:none}\n:host(.z6-inline) .z6panel{display:block}\n:host(.s3-fs.z6-open) .z6panel{display:block}\n:host(.s3-fs.z6-open) .panel[data-s3=\"unit\"],\n:host(.s3-fs.z6-open) .panel[data-s3=\"terrain\"],\n:host(.s3-fs.z6-open) .panel[data-s3=\"tbl\"]{display:none}\n.z6t{margin:1px 2px 0}\n.z6t b{display:block;font-size:calc(13px * var(--fsx));font-weight:800;letter-spacing:-.03em}\n.z6t em{display:block;margin-top:2px;font-style:normal;font-size:calc(9.5px * var(--fsx));\n  font-weight:700;color:var(--ink-3);letter-spacing:-.01em}\n.z6t .stats{margin-top:8px}\n.z6rows{margin-top:9px;border-top:.5px solid var(--line)}\n.z6row{display:flex;align-items:baseline;gap:10px;padding:6px 2px;border-bottom:.5px solid var(--line)}\n.z6row:last-child{border-bottom:0}\n.z6row b{flex:none;font-size:calc(9px * var(--fsx));font-weight:800;color:var(--ink-3);letter-spacing:-.01em}\n.z6row span{flex:1 1 auto;min-width:0;text-align:right;font-size:calc(11px * var(--fsx));\n  font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums}\n.z6close{display:none}\n/* v268 — 6구역 매스를 우리 창가 일조 계산에 넣을지 */\n.z6tg{display:flex;align-items:center;gap:9px;margin:10px 2px 0;padding:10px 11px;\n  border-radius:12px;background:var(--chip, rgba(120,130,150,.10));cursor:pointer;-webkit-tap-highlight-color:transparent}\n.z6tg input{position:absolute;opacity:0;width:0;height:0}\n.z6tg i{flex:none;position:relative;width:34px;height:20px;border-radius:10px;\n  background:rgba(120,130,150,.35);transition:background .18s ease}\n.z6tg i::after{content:\"\";position:absolute;left:2px;top:2px;width:16px;height:16px;border-radius:50%;\n  background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.28);transition:transform .18s ease}\n.z6tg input:checked + i{background:#0A84FF}\n.z6tg input:checked + i::after{transform:translateX(14px)}\n.z6tg span{font-size:calc(11px * var(--fsx));font-weight:700;letter-spacing:-.02em;color:var(--ink)}\n.z6tg em{margin-left:auto;font-style:normal;font-size:calc(9.5px * var(--fsx));font-weight:800;color:var(--ink-3)}\n:host(.z6-inline) .z6close{display:block;width:100%;margin:10px 0 2px;padding:10px 0;\n  border:.5px solid var(--line);background:var(--chip);color:var(--ink-2);font:inherit;\n  font-size:calc(11px * var(--fsx));font-weight:800;letter-spacing:-.02em;border-radius:12px;cursor:pointer}\n:host(.z6-inline) .z6close:active{transform:scale(.99)}\n@media (max-width:360px){ .z6row span{font-size:calc(10.5px * var(--fsx))} }\n",
  html: "\n\n\n  <div class=\"notice\">\n    <i class=\"ni\">i</i>\n    <div><b>실제 구역 경계(브이월드) + SRTM 30m 표고</b> 위에 2026. 08 설계변경안 배치도(26개동)를 올린 <b>체감용</b> 화면입니다.<br>\n      구역 경계는 브이월드 재정비촉진지구 레이어, 지형은 30m 격자 표고의 근사입니다. 확정 일조권은 인가·관리처분 도면으로만 확인됩니다.<br>\n      옆 <b>서금사6구역</b>은 배치도(2018-12-10 등록) 축척 환산으로 <b>경계·동 배치</b>를 그렸습니다(20개동 · 층수는 조감도 기준 예시).</div>\n  </div>\n\n  <section class=\"viz\" id=\"viz\">\n    <canvas id=\"cv\" aria-label=\"3D 일조량 시뮬레이터\"></canvas>\n    <div class=\"hud\">\n      <div class=\"hud-u\"><i></i><span id=\"hudUnit\">104동 2002호</span></div>\n      <div class=\"hud-t\" id=\"hudTime\">12:00</div>\n      <div class=\"hud-s\"><em id=\"hudSun\">☀</em><span id=\"hudAlt\">고도 31.3° · 남</span></div>\n      <div class=\"hud-x\" id=\"hudShadow\">그림자 최대 225m</div>\n    </div>\n    <div class=\"compass\"><div class=\"dial\" id=\"dial\"><div class=\"n\">N</div><div class=\"nd\"></div><div class=\"s\">S</div><i class=\"sundot\" id=\"sundot\"></i></div></div>\n    <div class=\"ctlbar\" id=\"ctlbar\">\n      <div class=\"wctl\" id=\"wctl\">\n        <div class=\"bays\" id=\"bays\" role=\"group\" aria-label=\"창가 구조\">\n          <button type=\"button\" data-bay=\"-1\" aria-pressed=\"false\">4베이</button>\n          <button type=\"button\" data-bay=\"0\" aria-pressed=\"false\">작은방1</button>\n          <button type=\"button\" data-bay=\"1\" aria-pressed=\"true\">거실</button>\n          <button type=\"button\" data-bay=\"2\" aria-pressed=\"false\">작은방2</button>\n          <button type=\"button\" data-bay=\"3\" aria-pressed=\"false\">큰방</button>\n        </div>\n      </div>\n      <div class=\"views\" id=\"views\">\n        <button data-view=\"all\" aria-pressed=\"true\">전체</button>\n        <button data-view=\"s\" aria-pressed=\"false\">남향</button>\n        <button data-view=\"se\" aria-pressed=\"false\">남동향</button>\n        <button data-view=\"sw\" aria-pressed=\"false\">남서향</button>\n        <button data-view=\"window\" aria-pressed=\"false\">창가</button>\n      </div>\n    </div>\n    <div class=\"dists\" id=\"dists\" role=\"group\" aria-label=\"보는 거리\">\n      <button type=\"button\" data-dist=\"0\" aria-pressed=\"false\">가까이</button>\n      <button type=\"button\" data-dist=\"1\" aria-pressed=\"true\">중간</button>\n      <button type=\"button\" data-dist=\"2\" aria-pressed=\"false\">멀리</button>\n    </div>\n    <div class=\"zoomctl\">\n      <div class=\"zoombadge\" id=\"zoomBadge\">1.0×</div>\n      <button id=\"zoomOut\" aria-label=\"축소\">−</button>\n      <button id=\"zoomIn\" aria-label=\"확대\">+</button>\n    </div>\n    <div class=\"drag-hint\" id=\"dragHint\">손가락으로 돌려 보세요 · 두 손가락 확대</div>\n  </section>\n\n  <section class=\"panel\" data-s3=\"time\">\n    <button type=\"button\" class=\"dockfold\" id=\"dockFold\" aria-expanded=\"true\" aria-label=\"아래 독 접기\">\n      <i></i><em id=\"dockFoldTxt\">접기</em><b>⌄</b>\n    </button>\n    <div class=\"p-lab\">계절 · 남중고도</div>\n    <div class=\"seasons\" id=\"seasons\">\n      <button class=\"season\" data-season=\"winter\" aria-pressed=\"true\"><b>동지</b><i>31.3° · 12.21</i></button>\n      <button class=\"season\" data-season=\"equinox\" aria-pressed=\"false\"><b>춘추분</b><i>54.8° · 9.23</i></button>\n      <button class=\"season\" data-season=\"summer\" aria-pressed=\"false\"><b>하지</b><i>78.2° · 6.21</i></button>\n    </div>\n    <div class=\"sundetail\" id=\"sunDetail\">일출 07:28 · 일몰 17:14 · 낮 9시간 46분</div>\n\n    <div class=\"timebar\">\n      <button class=\"play\" id=\"playBtn\" aria-label=\"하루 해의 이동\">\n        <svg id=\"playIcon\" viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M8 5.2v13.6L19 12z\"/></svg>\n        <em id=\"playTxt\">하루 해의 이동</em>\n      </button>\n      <div class=\"timewrap\">\n        <div class=\"timeline\"><b id=\"timeLabel\">12:00</b><span id=\"sunPhase\">남중 · 고도 31.3°</span></div>\n        <input type=\"range\" id=\"timeRange\" min=\"420\" max=\"1080\" step=\"5\" value=\"720\" aria-label=\"시간대\">\n      </div>\n    </div>\n\n    <div class=\"strip\" id=\"strip\"></div>\n    <div class=\"striplab\"><span>07</span><span></span><span>09</span><span></span><span>11</span><span></span><span>13</span><span></span><span>15</span><span></span><span>17</span><span>18</span></div>\n\n    <button type=\"button\" class=\"fsunit\" id=\"fsUnit\">\n      <span id=\"fsUnitTxt\">104동 2002호 · 20층</span><em>동·호수 고르기</em><i>›</i>\n    </button>\n  </section>\n\n  <div class=\"fsscrim\" id=\"fsScrim\"></div>\n\n  <div class=\"lower\" id=\"lower\">\n  <div class=\"fshead\"><span class=\"grab\"></span><b id=\"fsSheetTitle\">동 · 층 · 일조 자세히</b><button type=\"button\" class=\"fsx\" id=\"fsSheetX\" aria-label=\"자세히 닫기\">✕</button></div>\n\n  <section class=\"panel\" data-s3=\"unit\">\n    <div class=\"p-lab\">블록 · 동 · 층 · 호수</div>\n    <div class=\"blkbar\" id=\"blkbar\">\n      <button data-blk=\"-1\" aria-pressed=\"true\">전체</button>\n      <button data-blk=\"0\" aria-pressed=\"false\">5-1BL</button>\n      <button data-blk=\"1\" aria-pressed=\"false\">5-2BL</button>\n      <button data-blk=\"2\" aria-pressed=\"false\">5-3BL</button>\n    </div>\n    <div class=\"selectwrap\"><select id=\"sb\" aria-label=\"동 선택\"></select></div>\n\n    <div class=\"floorsrow\">\n      <div class=\"flab\">층</div>\n      <div class=\"timewrap\">\n        <input type=\"range\" id=\"floorRange\" min=\"1\" max=\"37\" step=\"1\" value=\"20\" aria-label=\"층 선택\">\n      </div>\n      <div class=\"fval\"><b id=\"floorVal\">20</b><small id=\"floorMax\">/37</small></div>\n    </div>\n\n    <div class=\"linebar\" id=\"linebar\">\n      <button data-line=\"0\" aria-pressed=\"false\"><b>2001</b><i>1호 · 좌</i></button>\n      <button data-line=\"1\" aria-pressed=\"true\"><b>2002</b><i>2호 · 중앙</i></button>\n      <button data-line=\"2\" aria-pressed=\"false\"><b>2003</b><i>3호 · 우</i></button>\n    </div>\n    <p class=\"hon\">호수는 <b>전면 좌·중·우 기준 예시 호수</b>입니다 (20층 2호 → 2002호). 실제 동·호수 추첨 전이라 확정 호수가 아닙니다.</p>\n\n    <div class=\"verdict\" id=\"verdict\" data-state=\"sun\">\n      <div class=\"vi\" id=\"verdictIcon\">☀️</div>\n      <div class=\"vt\"><b id=\"verdictTitle\">햇빛이 들어요</b><span id=\"verdictSub\">동지 12:00 · 남측 창 기준</span></div>\n    </div>\n    <div class=\"stats\">\n      <div class=\"stat\"><b id=\"statNow\">3시간 40분</b><span>지금까지 받은 햇빛</span></div>\n      <div class=\"stat\"><b id=\"statDay\">4시간 20분</b><span>동지 하루 일조 시간</span></div>\n    </div>\n    <p class=\"note\">확정 호별 평면 자료가 없어 <b>전면 파사드를 좌·중앙·우 3호</b>로 나눠 봅니다(예: 20층 → 2001·2002·2003호).\n      실제 세대 배치·발코니 깊이에 따라 달라질 수 있습니다.</p>\n  </section>\n\n  <section class=\"panel\" id=\"terrainPanel\" data-s3=\"terrain\">\n    <div class=\"p-lab\">지형 · 경사</div>\n    <div class=\"stats four\">\n      <div class=\"stat\"><b id=\"terrSlope\">12.3%</b><span>구역 평균 경사도</span></div>\n      <div class=\"stat\"><b id=\"terrRelief\">63m</b><span>구역 내 고저차</span></div>\n      <div class=\"stat\"><b id=\"terrHigh\">90m</b><span>최고 표고</span></div>\n      <div class=\"stat\"><b id=\"terrLow\">28m</b><span>최저 표고</span></div>\n    </div>\n    <p class=\"note\" id=\"terrNote\">서고동저(북동쪽으로 낮아짐) · 1m 등고선 표시 · SRTM 30m(수목·건물 포함 가능)</p>\n  </section>\n\n  <section class=\"panel\" data-s3=\"tbl\">\n    <div class=\"p-lab\" id=\"tblLab\">110동 · 층별 일조 시간</div>\n    <table class=\"tbl\" id=\"tbl\">\n      <thead><tr><th>계절</th><th>5층</th><th>15층</th><th>25층</th><th>최고층</th></tr></thead>\n      <tbody></tbody>\n    </table>\n    <p class=\"note\">일출~일몰 사이 10분 간격으로 선택한 라인 창에 해가 닿는 시간을 합산했습니다.\n      동별 표고와 앞 동 그림자, 능선 지형이 만드는 그늘을 함께 반영합니다. 발코니 상부 슬래브·차양은 반영하지 않았습니다.</p>\n  </section>\n\n  <!-- v267 · 옆 구역(서금사6구역) 요약 — 라벨·영역을 누르면 열린다 -->\n  <section class=\"panel z6panel\" id=\"z6Panel\" data-s3=\"zone6\" aria-label=\"서금사6구역 요약\">\n    <div class=\"z6t\">\n      <b>서금사재정비촉진6구역</b>\n      <em>서동 302-1204 일원 · 재개발</em>\n    </div>\n    <div class=\"stats four\">\n      <div class=\"stat\"><b>136,972㎡</b><span>구역 면적</span></div>\n      <div class=\"stat\"><b>2,543세대</b><span>계획 세대수</span></div>\n      <div class=\"stat\"><b>20개동</b><span>지하7층 · 지상40층</span></div>\n      <div class=\"stat\"><b>1,330명</b><span>조합원</span></div>\n    </div>\n    <div class=\"z6rows\">\n      <div class=\"z6row\"><b>상한용적률</b><span>285.46%</span></div>\n      <div class=\"z6row\"><b>건폐율</b><span>15.73%</span></div>\n      <div class=\"z6row\"><b>시공사</b><span>현대건설</span></div>\n      <div class=\"z6row\"><b>사업시행인가</b><span>2024.12.24</span></div>\n      <div class=\"z6row\"><b>진행 단계</b><span>관리처분 진행 중 · 착공 전</span></div>\n      <div class=\"z6row\"><b>조합 사무실</b><span>서동로 129, 3층 · 051-529-5600</span></div>\n      <div class=\"z6row\"><b>참고 시세</b><span>대지 평당 850만 원대</span></div>\n    </div>\n    <p class=\"note\"><b>경계·동 배치는 6구역 배치도 축척 환산</b>입니다. 부산광역시 정비사업 통합홈페이지 6구역 배치도(2018-12-10 등록) 기준이며 <b>사업시행인가(2024.12.24)안과 다를 수 있음</b>. 층수는 조감도 기준 예시(최고 지상 40층). 참고 시세는 재개발닷컴(거리 0.3km) 기준.</p>\n    <label class=\"z6tg\" for=\"z6Sun\"><input type=\"checkbox\" id=\"z6Sun\" checked><i></i><span>우리 창가 일조 계산에 6구역 포함</span><em id=\"z6SunSt\">켜짐</em></label>\n    <button type=\"button\" class=\"z6close\" id=\"z6Close\">6구역 요약 접기</button>\n  </section>\n  </div>\n\n  <p class=\"foot\" id=\"footSrc\">\n    <b>2026. 08 설계변경안(28쪽) 배치도·규모 기반</b> (검토 중인 변경안 · 인가 과정에서 달라질 수 있음)<br>\n    <b>구역 경계</b> 브이월드 도시재정비/재정비촉진지구 레이어(서,금사 재정비촉진5구역, 193,895㎡)의 <b>일반화 폴리곤(수 m 오차 가능)</b> · <b>지형</b> OpenTopoData SRTM 30m 12×12 격자(지형 그늘 포함) · <b>블록 위치</b> 각 블록 대표 지번(서동 557-16·302-334·297-111) 브이월드 지오코딩 · <b>동 배치</b> 설계변경안 배치도 축척 환산 · <b>태양</b> NOAA 식(부산 35.216°N 129.097°E).\n  </p>\n",
  run: function (R) {
(function(){
"use strict";

/* 단독 샘플에서는 문서, 앱 카드에서는 빌드가 넘겨준 ShadowRoot(R) 를 쓴다 */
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
  az:202, polar:42, zoom:1,                 /* 궤도 카메라 (구면좌표) */
  azT:202, polarT:42, zoomT:1,
  vaz:0, vpolar:0,                          /* 관성 속도 (deg/ms) */
  tx:350, ty:70, tz:276, txT:350, tzT:276,  /* 타깃(모델 중심) */
  theme:"light", sel:3, floor:20, line:1,
  view:"all", mode:"plan",
  wyaw:180, wpitch:6, wyawT:180, wpitchT:6,
  z6sun:true,                               /* v268 — 우리 창가 일조 계산에 6구역 포함 */
  /* v264 — 창가 4베이 */
  wbay:1, wdist:1,                          /* wbay:-1 = 4베이 전체, wdist:0/1/2 = 가까이/중간/멀리 */
  wt:4.55, wtT:4.55, wu:0, wuT:0,           /* 방 안쪽으로 들어온 거리 · 좌우 이동(m) */
  wzoom:0.78, wzoomT:0.78, wManual:false,
  dockMin:false, dockH:0, cy:0, cyT:0,      /* 독 높이만큼 장면을 위로 앉힌다 */
  dirty:true, lastT:0, blk:-1
};

var SEASONS={
  winter:{label:"동지", m:12, d:21, noonAlt:31.3, noonT:"12:21"},
  equinox:{label:"춘추분", m:9, d:23, noonAlt:54.8, noonT:"12:15"},
  summer:{label:"하지", m:6, d:21, noonAlt:78.2, noonT:"12:24"}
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
    neighbor:[176,184,196], neighborTop:[196,204,214], neighborSide:[156,166,180],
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
function C(key){ var p=PAL[S.theme]; return p[key]; }
function rgba(c,a){ return "rgba("+c[0]+","+c[1]+","+c[2]+","+(a===undefined?1:a)+")"; }
function mix(a,b,t){
  return [Math.round(a[0]+(b[0]-a[0])*t), Math.round(a[1]+(b[1]-a[1])*t), Math.round(a[2]+(b[2]-a[2])*t)];
}
function clamp(v,a,b){ return v<a?a:(v>b?b:v); }
function rad(d){ return d*Math.PI/180; }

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
     ③ 이동은 5구역 북쪽 경계(30M 도로)와의 관계로 잡았다 — 6구역 남쪽 경계가
        도로 안쪽(중심선)에 오고 5구역과 겹침 0㎡. 이때 폴리곤 무게중심은
        (147.6, -147.6)로, 브이월드 공식 중심점(147.6, -85.6)보다 약 62m 북쪽이다
        (2018 배치도 경계 ≠ 2024 인가 경계 — 고지에 적는다).
     ④ 확인된 지번 3곳(서동 302-1242·377-8·376-12)이 모두 폴리곤 안에 든다.
   · 동 매스: 배치도 흰 매스를 성분분석해 꺾인 곳에서 1~2개 회전사각형(윙)으로
     적합. 층수는 조감도(BARA_201812101113538990.jpg) 상대 높이를 참고한 예시
     (최고 40층, 합계 2,543세대에 맞춘 배분).
   ══════════════════════════════════════════════════════════════════ */
var Z6=[
[-61.5,-301.7],[-4.1,-297.4],[61.1,-290.2],[159.0,-375.7],[426.5,-86.6],[413.4,-55.3],[396.5,-16.2],[383.4,23.0],[374.3,51.7],[365.2,71.2],[348.2,72.9],[269.9,34.8],[152.5,-22.1],[54.6,-49.8],[-43.3,-74.6],[-102.0,-90.0],[-141.1,-115.2],[-160.7,-175.9],[-141.1,-204.7],[-121.6,-225.0],[-127.4,-241.9],[-42.6,-241.9],[-42.6,-262.8],[-60.9,-284.3]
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
  {n:"106", f:22, w:[[-94.4,-190.3,26.9,17.7,132.2],[-105.6,-187.0,24.2,11.0,59.2]]},
  {n:"107", f:22, w:[[-24.4,-186.1,19.3,11.9,58.5],[-11.6,-182.4,24.4,16.7,137.4]]},
  {n:"108", f:26, w:[[79.4,-180.3,39.2,16.7,140.4],[59.2,-171.5,28.8,10.7,52.6]]},
  {n:"109", f:30, w:[[178.4,-169.2,42.8,14.2,143.2],[152.3,-159.3,31.3,15.8,49.5]]},
  {n:"110", f:35, w:[[315.5,-157.7,38.8,16.8,113.9],[295.7,-156.8,39.3,17.0,59.7]]},
  {n:"111", f:26, w:[[-100.8,-144.4,40.0,16.1,43.7],[-80.8,-134.2,30.5,10.9,128.1]]},
  {n:"112", f:30, w:[[-17.8,-136.7,40.9,16.8,139.0],[-38.1,-127.7,30.4,10.6,51.8]]},
  {n:"113", f:30, w:[[59.1,-125.6,44.4,15.1,140.1],[36.3,-114.0,30.3,12.0,49.1]]},
  {n:"114", f:40, w:[[338.2,-113.3,40.5,18.2,53.9]]},
  {n:"115", f:40, w:[[359.6,-108.8,43.1,17.7,119.1]]},
  {n:"116", f:30, w:[[156.3,-93.9,40.1,16.5,149.3],[134.6,-88.4,30.4,10.9,62.5]]},
  {n:"117", f:35, w:[[401.4,-71.0,38.9,16.7,113.7],[381.9,-69.5,39.9,17.1,60.2]]},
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
  {n:"111",blk:0,x:-223.3,z:-38.0,w:60.4,rot:52.3,f:29,front:232},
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
var NB=(function(){
  var seed=20261209, out=[];
  function rnd(){ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; }
  for(var i=0;i<360;i++){
    var bx=-420+rnd()*1260, bz=-400+rnd()*1160;
    if(inPoly(DISTRICT,bx,bz)) continue;
    if(nearDistrict(bx,bz,34)) continue;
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
var TREES=(function(){
  var out=[];
  for(var i=0;i<DISTRICT.length;i++){
    var a=DISTRICT[i], b=DISTRICT[(i+1)%DISTRICT.length];
    var len=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.max(1,Math.round(len/26));
    for(var j=0;j<n;j++){
      var t=(j+0.5)/n, px=a[0]+(b[0]-a[0])*t, pz=a[1]+(b[1]-a[1])*t;
      /* 안쪽으로 8m */
      var nx=-(b[1]-a[1])/len, nz=(b[0]-a[0])/len;
      var ix=px+nx*9, iz=pz+nz*9;
      if(!inPoly(DISTRICT,ix,iz)){ ix=px-nx*9; iz=pz-nz*9; }
      if(!inPoly(DISTRICT,ix,iz)) continue;
      out.push({x:ix,z:iz,r:3.2+((i*7+j*5)%5)*0.45});
    }
  }
  return out;
})();

/* 등고선 1m — 격자에서 미리 계산 */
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
function toCam(p){
  var dx=p[0]-cam.x, dy=p[1]-cam.y, dz=p[2]-cam.z;
  return {x:dx*rgt.x+dy*rgt.y+dz*rgt.z, y:dx*upv.x+dy*upv.y+dz*upv.z, z:dx*fwd.x+dy*fwd.y+dz*fwd.z};
}
function scr(c){ return {x:VW/2+c.x*focal/c.z, y:VCY-c.y*focal/c.z}; }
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
function shadeAt(b,f,tmin,line){
  var sun=sunAt(tmin);
  if(sun.alt<=0.6) return {state:"night", sun:sun, occ:null};
  var p=unitPoint(b,f,line);
  var d=sunVec(sun.alt,sun.az);
  if(p.nx*d.x+p.nz*d.z<=0.02) return {state:"back", sun:sun, occ:null};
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
function resize(){
  var r=cv.getBoundingClientRect();
  VW=Math.max(1,r.width); VH=Math.max(1,r.height);
  /* DPR 2 상한 — 3x 폰에서도 같이 1.44배 적게 그림(선명도는 충분, 120Hz 여유) */
  DPR=Math.min(window.devicePixelRatio||1,2);
  var wpx=Math.round(VW*DPR), hpx=Math.round(VH*DPR);
  if(cv.width!==wpx||cv.height!==hpx){ cv.width=wpx; cv.height=hpx; }
  ctx.setTransform(DPR,0,0,DPR,0,0);
  syncDockVar();
  updateFocal();
  collectUIBOX();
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
  VCY=VH*0.5-(S.cy||0);
}
function fog(col,dist){
  var t=clamp((dist-900)/3400,0,0.30);
  return mix(col,C("horizon"),t);
}
function skyColors(sun){
  var p=PAL[S.theme], alt=sun.alt;
  var dayT=clamp((alt+7)/24,0,1);
  var warmT=clamp(1-Math.abs(alt-4)/15,0,1)*dayT;
  var top=mix(p.night,p.skyTop,clamp((alt+12)/14,0,1));
  var mid=mix(p.night,mix(p.skyMid,p.skyWarm,warmT*0.55),clamp((alt+9)/12,0,1));
  var hor=mix(mix(p.night,p.horizon,dayT),p.skyWarm,warmT*0.75);
  return {top:top,mid:mid,hor:hor,dayT:dayT,warm:warmT};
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
    var lit=0.90+0.16*nd*(sun.alt>2?1:0.2);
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
    ctx.strokeStyle=rgba(C("road"),S.theme==="light"?0.85:0.5);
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
  var g=ctx.createLinearGradient(0,VH*0.2,0,VH);
  g.addColorStop(0,rgba(C("site")));
  g.addColorStop(1,rgba(mix(C("site"),C("paving"),0.5)));
  ctx.fillStyle=g; ctx.fill();
  ctx.strokeStyle=S.theme==="light"?"rgba(255,255,255,0.85)":"rgba(255,255,255,0.10)";
  ctx.lineWidth=1; ctx.stroke();
  /* 실제 경계 — 흰 테두리 위에 파란 파선 */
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
   읽히도록 파선을 5구역보다 조금 두껍게 긋는다 */
function drawZone6(){
  if(S.mode==="window") return;
  var light=S.theme==="light";
  var ok=true, i;
  for(i=0;i<Z6.length;i++){ if(!project([Z6[i][0],hgt(Z6[i][0],Z6[i][1])+0.3,Z6[i][1]])){ ok=false; break; } }
  if(ok){
    ctx.beginPath(); polyPathDyn(Z6,0.42);
    ctx.fillStyle=light?"rgba(255,150,30,0.10)":"rgba(255,166,64,0.12)";
    ctx.fill();
  }
  /* 경계 — 흰 밑선 위에 앰버 파선(다른 구역 파선 1.6 → 1.9) */
  ctx.beginPath(); polyPathDyn(Z6,0.5);
  ctx.lineWidth=3.2;
  ctx.strokeStyle=light?"rgba(255,255,255,0.72)":"rgba(0,0,0,0.36)";
  ctx.stroke();
  ctx.beginPath(); polyPathDyn(Z6,0.5);
  ctx.setLineDash([10,7]);
  ctx.lineWidth=1.9;
  ctx.strokeStyle=light?"rgba(222,124,16,0.92)":"rgba(255,178,96,0.94)";
  ctx.stroke(); ctx.setLineDash([]);
}
function drawPads(sc){
  /* 구역 경계 밖으로 나가는 부분은 그리지 않는다(꼭짓점을 당겨 변형하던 것 대신) */
  ctx.save();
  ctx.beginPath(); polyPathDyn(DISTRICT,0.6); ctx.clip();
  for(var k=0;k<PADS.length;k++){
    var pad=PADS[k];
    ctx.beginPath(); polyPathDyn(pad,0.6);
    ctx.fillStyle=rgba(mix(C("site"),C("paving"),0.55),S.theme==="light"?1:0.9);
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
var CACHE={ key:'', sd:null, occ:{}, roof:{}, shadow:null, shadowKey:'' };
function sunKey(sun){
  return S.season+'|'+(sun.alt>0?Math.round(sun.alt*3):-1)+'|'+Math.round(((sun.az%360)+360)%360*0.5);
}
function sunVecNow(sun){
  var k=sunKey(sun);
  if(CACHE.key!==k){
    CACHE.key=k; CACHE.sd=sunVec(Math.max(sun.alt,0),sun.az);
    CACHE.occ={}; CACHE.roof={}; CACHE.shadowKey=''; CACHE.shadow=null;
  }
  return CACHE.sd;
}
/* 건물 모서리·발치 지면 높이는 변하지 않는다 */
function cornersOf(b){
  if(!b._cs) b._cs=wingCorners(b,0);
  return b._cs;
}
function shadowPolys(sun){
  if(CACHE.shadowKey===CACHE.key && CACHE.shadow) return CACHE.shadow;
  var out=[];
  if(sun.alt<=1.4){ CACHE.shadowKey=CACHE.key; CACHE.shadow=out; return out; }
  var v=sunVecNow(sun);
  for(var i=0;i<B.length;i++){
    var b=B[i], cs=cornersOf(b), pts=[], j;
    for(j=0;j<4;j++) pts.push([cs[j][0],cs[j][1]]);
    var tTop=b.H/v.y;
    if(tTop>1600) tTop=1600;
    for(j=0;j<4;j++) pts.push([cs[j][0]-v.x*tTop, cs[j][1]-v.z*tTop]);
    out.push(hull(pts));
  }
  /* v268 — 6구역 매스도 지면 그림자에 넣는다 */
  for(var z6=0;z6<Z6M.length;z6++){
    var zm=Z6M[z6], cs2=wingCorners(zm,0), pts2=[], j2;
    for(j2=0;j2<4;j2++) pts2.push([cs2[j2][0],cs2[j2][1]]);
    var t2=zm.H/v.y;
    if(t2>1600) t2=1600;
    for(j2=0;j2<4;j2++) pts2.push([cs2[j2][0]-v.x*t2, cs2[j2][1]-v.z*t2]);
    out.push(hull(pts2));
  }
  CACHE.shadowKey=CACHE.key; CACHE.shadow=out;
  return out;
}
function drawShadows(sun){
  var polys=shadowPolys(sun);
  if(!polys.length) return;
  ctx.save();
  ctx.fillStyle=rgba(C("shadow"),S.theme==="light"?0.30:0.46);
  for(var i=0;i<polys.length;i++){
    var poly=polys[i];
    if(!poly||poly.length<3) continue;
    ctx.beginPath();
    var first=true, ok=false;
    for(var j=0;j<poly.length;j++){
      var y=hgt(poly[j][0],poly[j][1])+0.75;
      var pr=project([poly[j][0],y,poly[j][1]]);
      if(!pr){ first=true; continue; }
      if(first){ ctx.moveTo(pr.x,pr.y); first=false; ok=true; } else ctx.lineTo(pr.x,pr.y);
    }
    if(!ok) continue;
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function faceTone(sun,nx,ny,nz,occluded){
  var d=sunVecNow(sun);
  var nd=Math.max(0,nx*d.x+ny*d.y+nz*d.z);
  var litT=sun.alt<=1?0:Math.pow(nd,0.75);
  var base=mix(C("shade"),C("lit"),litT);
  if(S.theme==="light") base=mix(base,[255,252,243],litT*0.45);
  if(occluded) base=mix(base,C("shade"),0.55);
  return base;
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
  for(var ci=0;ci<4;ci++){
    var cpr=project([cs[ci][0],gy+0.2,cs[ci][1]]);
    if(!cpr){bp=false;break;}
    if(ci===0){ ctx.moveTo(cpr.x,cpr.y); pcx=cpr.x; }
    else { ctx.lineTo(cpr.x,cpr.y); if(Math.abs(cpr.x-pcx)>pwx) pwx=Math.abs(cpr.x-pcx); }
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
    if(hgtPx>30&&wid>13){
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(F.q[0].x,F.q[0].y); ctx.lineTo(F.q[1].x,F.q[1].y);
      ctx.lineTo(F.q[2].x,F.q[2].y); ctx.lineTo(F.q[3].x,F.q[3].y);
      ctx.closePath(); ctx.clip();
      var step=Math.max(2,Math.round(b.f/Math.max(5,hgtPx/8)));
      ctx.strokeStyle=S.theme==="light"?"rgba(104,130,164,0.28)":"rgba(150,175,205,0.15)";
      ctx.lineWidth=0.7;
      for(var fl=step;fl<b.f;fl+=step){
        var yy=gy+fl*FLOOR_H;
        var a1=project([F.p0[0],yy,F.p0[1]]), a2=project([F.p1[0],yy,F.p1[1]]);
        if(!a1||!a2) continue;
        ctx.beginPath(); ctx.moveTo(a1.x,a1.y); ctx.lineTo(a2.x,a2.y); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.strokeStyle="rgba("+C("edge")[0]+","+C("edge")[1]+","+C("edge")[2]+","+C("edge")[3]+")";
    ctx.lineWidth=0.8; ctx.stroke();
    var nd=F.n[0]*sd.x+F.n[2]*sd.z;
    if(sun.alt>1&&nd>0.2&&!occluded){
      ctx.beginPath();
      ctx.moveTo(F.q[3].x,F.q[3].y); ctx.lineTo(F.q[2].x,F.q[2].y);
      ctx.strokeStyle="rgba(255,255,255,"+(0.55*nd)+")"; ctx.lineWidth=1.2; ctx.stroke();
    }
  }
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
    var rc=fog(mix(C("roof"),[255,255,255],clamp(sd.y*0.45,0,0.2)),Math.hypot(b.x-cam.x,b.z-cam.z));
    if(roofOcc) rc=mix(rc,C("shade"),0.62);
    ctx.beginPath();
    ctx.moveTo(rq[0].x,rq[0].y); ctx.lineTo(rq[1].x,rq[1].y);
    ctx.lineTo(rq[2].x,rq[2].y); ctx.lineTo(rq[3].x,rq[3].y); ctx.closePath();
    ctx.fillStyle=rgba(rc); ctx.fill();
    ctx.strokeStyle=S.theme==="light"?"rgba(255,255,255,0.8)":"rgba(255,255,255,0.10)";
    ctx.lineWidth=0.8; ctx.stroke();
    var cxp=(rq[0].x+rq[2].x)/2, cyp=(rq[0].y+rq[2].y)/2;
    var rw=Math.abs(rq[1].x-rq[0].x);
    var isSel=(b.id===mainBox().id)&&S.mode!=="window";
    if(MAINID[b.id]) LABELS.push({x:cxp,y:cyp,rw:rw,b:b,sel:isSel});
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
  var t=clamp((dist-160)/1300,0,0.42);
  return mix(col,C("horizon"),t);
}
function drawNeighbor(n,sun){
  var gy=n._gy!==undefined?n._gy:(n._gy=groundAt(n.x,n.z));
  var b={x:n.x,z:n.z,w:n.w,d:n.d,H:n.h,rot:n.rot,gy:gy};
  /* v262 — 화면 밖·아주 작은 원경 동은 건너뛴다(보이지 않는 비용) */
  var mid=project([n.x,gy+n.h*0.5,n.z]);
  if(!mid) return;
  var pixH=mid.k*n.h;
  if(pixH<2.4) return;
  if(pixH<22 && (mid.x<-90||mid.x>VW+90||mid.y<-90||mid.y>VH+90)) return;
  /* v266 — 주변 건물 접지 그림자: 회색 매스가 지면에 붙어 보이게 */
  if(pixH>=26){
    var pb0=project([n.x,gy+0.2,n.z]);
    if(pb0){
      ctx.beginPath();
      ctx.ellipse(pb0.x,pb0.y,Math.max(2,mid.k*n.w*0.62),Math.max(1.3,mid.k*n.w*0.23),0,0,Math.PI*2);
      ctx.fillStyle=S.theme==="light"?"rgba(40,55,80,0.10)":"rgba(0,0,0,0.32)";
      ctx.fill();
    }
  }
  var cs=n._cs||(n._cs=wingCorners(b,0)), H=b.H, dist=Math.hypot(n.x-cam.x,n.z-cam.z);
  /* v262 — 아주 작게 보이는 집(9px 미만)은 한 면으로 대신한다.
     700여 동 x 3~4면 채우기가 120Hz 에서 가장 무거운 부분이었다. */
  if(pixH<9){
    var pr2=project([n.x,gy,n.z]);
    if(!pr2) return;
    var wpx=Math.max(1,mid.k*n.w), hpx=Math.max(1,pixH);
    var cd=nfog(mix(C("neighborSide"),C("neighbor"),0.42),dist);
    ctx.fillStyle=rgba(cd,0.95);
    ctx.fillRect(pr2.x-wpx/2, pr2.y-hpx, wpx, hpx);
    return;
  }
  var faces=[], stroke=(pixH>16);
  for(var f=0;f<4;f++){
    var p0=cs[f], p1=cs[(f+1)%4];
    var mx=(p0[0]+p1[0])/2, mz=(p0[1]+p1[1])/2;
    var nx=mx-n.x, nz=mz-n.z, nl=Math.sqrt(nx*nx+nz*nz)||1; nx/=nl; nz/=nl;
    if((cam.x-mx)*nx+(cam.z-mz)*nz<=0) continue;
    var q=[project([p0[0],b.gy,p0[1]]),project([p1[0],b.gy,p1[1]]),
           project([p1[0],b.gy+H,p1[1]]),project([p0[0],b.gy+H,p0[1]])];
    if(!q[0]||!q[1]||!q[2]||!q[3]) continue;
    faces.push({q:q,n:[nx,0,nz]});
  }
  var sd=sunVecNow(sun);
  for(var k=0;k<faces.length;k++){
    var F=faces[k];
    var nd=Math.max(0,F.n[0]*sd.x+F.n[2]*sd.z);
    var col=mix(C("neighborSide"),C("neighbor"),nd*0.75);
    col=nfog(col,dist);
    ctx.beginPath();
    ctx.moveTo(F.q[0].x,F.q[0].y); ctx.lineTo(F.q[1].x,F.q[1].y);
    ctx.lineTo(F.q[2].x,F.q[2].y); ctx.lineTo(F.q[3].x,F.q[3].y); ctx.closePath();
    ctx.fillStyle=rgba(col,0.95); ctx.fill();
    if(stroke){
      ctx.strokeStyle=S.theme==="light"?"rgba(255,255,255,0.22)":"rgba(0,0,0,0.25)";
      ctx.lineWidth=0.5; ctx.stroke();
    }
  }
  var rq=[project([cs[0][0],b.gy+H,cs[0][1]]),project([cs[1][0],b.gy+H,cs[1][1]]),
          project([cs[2][0],b.gy+H,cs[2][1]]),project([cs[3][0],b.gy+H,cs[3][1]])];
  if(rq[0]&&rq[1]&&rq[2]&&rq[3]){
    ctx.beginPath();
    ctx.moveTo(rq[0].x,rq[0].y); ctx.lineTo(rq[1].x,rq[1].y);
    ctx.lineTo(rq[2].x,rq[2].y); ctx.lineTo(rq[3].x,rq[3].y); ctx.closePath();
    ctx.fillStyle=rgba(nfog(C("neighborTop"),dist)); ctx.fill();
  }
}
function drawLabels(){
  /* ══════════════════════════════════════════════════════════════
     v266 · 직방 스타일 동 배지 — 어두운 알약 위에 "104동 · 45F"
     · 예전엔 지붕 위 얇은 숫자라 잘 안 보였고 rw<11 이면 통째로 사라졌다.
     · 지금은 화면 크기와 상관없이 배지를 띄우고, 자리가 모자르면
       동 번호만 남기고, 그것도 겹치면 그때만 빠진다(선택 동·큰 동 우선).
     ══════════════════════════════════════════════════════════════ */
  BADGES.length=0;
  if(!LABELS.length) return;
  var items=LABELS.slice(), selId=mainBox().id, i;
  items.sort(function(a,b){
    var as=(a.b.id===selId)?1:0, bs=(b.b.id===selId)?1:0;
    if(as!==bs) return bs-as;              /* 선택 동을 먼저 자리잡게 */
    return b.rw-a.rw;                       /* 가까운(큰) 동 우선 */
  });
  var placed=[], out=[];
  for(i=0;i<items.length;i++){
    var L=items[i], isSel=(L.b.id===selId), d=dongOfWing(L.b);
    if(L.x<3||L.x>VW-3||L.y<-40||L.y>VH+40) continue;   /* 화면 밖 배지는 반쪽으로 잘리지 않게 뺀다 */
    var fs0=clamp(L.rw*0.26,8.6,11.4);
    var full=isSel?(L.b.short+"동 · "+unitFloor()+"층"):(L.b.short+"동 · "+(d?d.f:L.b.f)+"F");
    var short=L.b.short+"동";
    /* 제자리 → 동 번호만 → 한 칸 위 → 한 칸 아래 */
    var tries=[[full,fs0,0],[short,Math.max(8.2,fs0-0.5),0],
               [short,Math.max(8.2,fs0-0.5),-1],[short,Math.max(8.2,fs0-0.5),1],
               [short,Math.max(8,fs0-0.8),-2],[short,Math.max(8,fs0-0.8),2]];
    var picked=null;
    for(var ti=0;ti<tries.length&&!picked;ti++){
      var tf=tries[ti];
      ctx.font="800 "+tf[1].toFixed(1)+"px -apple-system,system-ui,sans-serif";
      var w2=ctx.measureText(tf[0]).width+(ti===0?15:12), h2=tf[1]+(ti===0?10:7);
      var y2=L.y+tf[2]*(h2+3);
      if(L.x-w2/2<2||L.x+w2/2>VW-2) continue;      /* 화면 밖으로 잘리면 뺀다 */
      if(labelBoxesHit(placed,L.x,y2,w2,h2,ti===0?2.5:1.5)) continue;
      picked={x:L.x,y:y2,w:w2,h:h2,text:tf[0],fs:tf[1],sel:isSel,
              d:(d?(d.id===undefined?-1:d.id):-1),compact:ti>0};
    }
    if(!picked) continue;
    placed.push({x:picked.x,y:picked.y,w:picked.w,h:picked.h});
    /* 선택 동의 '세대 진입' 말풍선 자리도 미리 비워 둔다 */
    if(picked.sel) placed.push({x:picked.x,y:picked.y+picked.h/2+12,w:68,h:20});
    out.push(picked);
  }
  /* 선택 동 배지가 맨 위에 오도록 역순으로 */
  for(i=out.length-1;i>=0;i--){
    var O=out[i];
    drawBadge(O);
    BADGES.push({x:O.x,y:O.y,w:O.w,h:O.h,d:O.d,kind:"badge"});
    if(O.sel){
      var ex=O.x, ey=O.y+O.h/2+12, ew=68, eh=19;
      var bubble=S.theme==="dark"?"rgba(246,248,251,.97)":"rgba(255,255,255,.97)";
      ctx.save();
      ctx.shadowColor="rgba(10,24,48,.22)"; ctx.shadowBlur=8; ctx.shadowOffsetY=2;
      roundRect(ctx,ex-ew/2,ey-eh/2,ew,eh,eh/2); ctx.fillStyle=bubble; ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(ex-4.5,ey-eh/2+0.6); ctx.lineTo(ex+4.5,ey-eh/2+0.6); ctx.lineTo(ex,ey-eh/2-4.8);
      ctx.closePath(); ctx.fillStyle=bubble; ctx.fill();
      ctx.font="800 9px -apple-system,system-ui,sans-serif";
      ctx.textAlign="center"; ctx.textBaseline="middle";
      ctx.fillStyle=S.theme==="dark"?"#0A84FF":"#0B72F0";
      ctx.fillText("세대 진입 ›",ex,ey+0.5);
      BADGES.push({x:ex,y:ey,w:ew,h:eh,d:O.d,kind:"enter"});
    }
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
  var x=O.x, y=O.y, w=O.w, h=O.h, sel=O.sel;
  ctx.save();
  ctx.shadowColor=sel?"rgba(0,70,180,.30)":"rgba(0,0,0,.32)";
  ctx.shadowBlur=sel?9:6; ctx.shadowOffsetY=2;
  roundRect(ctx,x-w/2,y-h/2,w,h,h/2);
  ctx.fillStyle=sel?"#0B72F0":(S.theme==="dark"?"rgba(46,50,60,.92)":"rgba(20,23,31,.78)");
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle=sel?"rgba(255,255,255,.38)":"rgba(255,255,255,.18)";
  ctx.lineWidth=1; ctx.stroke();
  ctx.font="800 "+O.fs.toFixed(1)+"px -apple-system,system-ui,sans-serif";
  ctx.textAlign="center"; ctx.textBaseline="middle";
  ctx.fillStyle=sel?"#fff":"rgba(247,249,252,.96)";
  ctx.fillText(O.text,x,y+0.5);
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
  var qs=[".hud",".dists",".ctlbar",".zoomctl",".compass"];
  for(var i=0;i<qs.length;i++){
    var e=el.viz.querySelector(qs[i]);
    if(!e) continue;
    var r=e.getBoundingClientRect();
    if(r.width<2||r.height<2) continue;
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
  var c=mix(base,[255,252,244], clamp(nd,0,1)*(key==="roof"?0.16:0.24));
  if(occluded) c=mix(c,[142,142,142],0.28);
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
      ctx.ellipse(pb.x,pb.y,Math.max(2,mid.k*m.w*0.60),Math.max(1.2,mid.k*m.w*0.22),0,0,Math.PI*2);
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
      /* 옅은 층선 — 우리 동보다 흐리게 */
      ctx.save(); ctx.clip();
      ctx.strokeStyle=light?"rgba(150,152,150,0.22)":"rgba(150,160,175,0.12)";
      ctx.lineWidth=0.6;
      var step=Math.max(3,Math.round(m.f/Math.max(4,pixH/14)));
      for(var fl=step;fl<m.f;fl+=step){
        var yy=gy+fl*FLOOR_H;
        var a1=project([F.p0[0],yy,F.p0[1]]), a2=project([F.p1[0],yy,F.p1[1]]);
        if(!a1||!a2) continue;
        ctx.beginPath(); ctx.moveTo(a1.x,a1.y); ctx.lineTo(a2.x,a2.y); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.strokeStyle=light?"rgba(118,115,105,0.70)":"rgba(0,0,0,0.42)";
    ctx.lineWidth=0.8; ctx.stroke();
  }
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
  }
}
function drawZone6Label(){
  Z6_HIT.length=0; Z6_SCREEN=null;
  if(S.mode==="window") return;
  var light=S.theme==="light";
  /* 탭 판정용 — 6구역 화면 폴리곤(모든 꼭짓점이 앞에 있을 때만) */
  var sp=[], all=true, i;
  for(i=0;i<Z6.length;i++){
    var pr0=project([Z6[i][0],hgt(Z6[i][0],Z6[i][1])+0.3,Z6[i][1]]);
    if(!pr0){ all=false; break; }
    sp.push([pr0.x,pr0.y]);
  }
  if(all) Z6_SCREEN=sp;
  var pc=project([Z6_CENTER[0],hgt(Z6_CENTER[0],Z6_CENTER[1])+1.0,Z6_CENTER[1]]);
  if(!pc) return;
  var near=pc.k>=0.50;
  var label=near?"서금사6구역 · 2,543세대":"서금사6구역";
  var fs=clamp(pc.k*26,10,13.2), fs2=Math.max(7,fs*0.62);
  ctx.font="800 "+fs.toFixed(1)+"px -apple-system,system-ui,sans-serif";
  var w1=ctx.measureText(label).width;
  ctx.font="700 "+fs2.toFixed(1)+"px -apple-system,system-ui,sans-serif";
  var w2=ctx.measureText("배치도 축척 환산").width;
  var w=Math.ceil(Math.max(w1,w2))+18;
  var h=Math.round(fs+fs2+11);
  /* 우리 배지·말풍선과 화면 UI 자리를 먼저 비워 둔다 — 6구역 라벨이 비켜 간다.
     자리가 없으면 라벨만 살짝 띄우고, 띄운 만큼 얇은 지시선을 내린다 */
  var blocks=BADGES.concat(UIBOX);
  var anchors=z6Anchors(), cands=[], i2;
  var dys=[0,-34,34,-60,60,-84,84];
  for(i2=0;i2<anchors.length;i2++){
    var ap0=project([anchors[i2][0],hgt(anchors[i2][0],anchors[i2][1])+1.0,anchors[i2][1]]);
    if(!ap0) continue;
    for(var dj=0;dj<dys.length;dj++){
      cands.push({x:ap0.x, y:ap0.y+dys[dj], ax:ap0.x, ay:ap0.y, d:Math.abs(dys[dj])});
    }
  }
  /* 중심(pc)에서 가까운 순 — 띄우는 값은 0.5배 무게로만 친다 */
  cands.sort(function(a,b){
    var da=Math.hypot(a.x-pc.x,a.y-pc.y)+a.d*0.5;
    var db=Math.hypot(b.x-pc.x,b.y-pc.y)+b.d*0.5;
    return da-db;
  });
  var pick=null, lift=0;
  for(i2=0;i2<cands.length&&!pick;i2++){
    var c2=cands[i2];
    if(c2.x-w/2<8||c2.x+w/2>VW-8||c2.y-h/2<8||c2.y+h/2>VH-8) continue;
    if(boxHits(blocks,c2.x,c2.y,w,h,3)) continue;
    pick=c2; lift=c2.d?(c2.y-c2.ay):0;
  }
  if(!pick) return;   /* 자리가 없으면 우리 배지가 먼저다 */
  var x=pick.x, y=pick.y;
  if(lift){
    ctx.save();
    ctx.strokeStyle=light?"rgba(210,120,16,.72)":"rgba(255,178,96,.66)";
    ctx.lineWidth=1;
    ctx.beginPath();
    ctx.moveTo(x, y+(lift<0?h/2:-h/2));
    ctx.lineTo(pick.ax, pick.ay);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(pick.ax,pick.ay,2.2,0,Math.PI*2);
    ctx.fillStyle=light?"rgba(222,124,16,.9)":"rgba(255,178,96,.9)";
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  ctx.shadowColor="rgba(120,60,0,.26)"; ctx.shadowBlur=7; ctx.shadowOffsetY=2;
  roundRect(ctx,x-w/2,y-h/2,w,h,h/2);
  ctx.fillStyle=light?"rgba(255,148,26,.96)":"rgba(255,168,66,.96)";
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle=light?"rgba(255,255,255,.55)":"rgba(255,255,255,.32)";
  ctx.lineWidth=1; ctx.stroke();
  ctx.textAlign="center"; ctx.textBaseline="middle";
  ctx.font="800 "+fs.toFixed(1)+"px -apple-system,system-ui,sans-serif";
  ctx.fillStyle=light?"#241300":"#1B1000";
  ctx.fillText(label,x,y-h/2+5+fs/2);
  ctx.font="700 "+fs2.toFixed(1)+"px -apple-system,system-ui,sans-serif";
  ctx.fillStyle=light?"rgba(52,28,0,.60)":"rgba(40,22,0,.62)";
  ctx.fillText("배치도 축척 환산",x,y+h/2-5-fs2/2);
  Z6_HIT.push({x:x,y:y,w:w,h:h});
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
  for(var h=5;h<=20;h++){
    var q2=sunAt(h*60);
    if(q2.alt<1) continue;
    var v2=sunVec(q2.alt,q2.az);
    var p2=project([cx+v2.x*R,cy+v2.y*R,cz+v2.z*R]);
    if(!p2) continue;
    if(!withLabels){
      ctx.beginPath(); ctx.arc(p2.x,p2.y,1.5,0,Math.PI*2);
      ctx.fillStyle=S.theme==="light"?"rgba(240,150,40,0.55)":"rgba(255,190,110,0.5)";
      ctx.fill();
      continue;
    }
    var isNow=Math.abs(S.t-h*60)<30;
    ctx.beginPath(); ctx.arc(p2.x,p2.y,isNow?5.2:3.4,0,Math.PI*2);
    ctx.fillStyle="#FFD60A"; ctx.fill();
    ctx.strokeStyle="rgba(255,255,255,0.9)"; ctx.lineWidth=1; ctx.stroke();
    var lab=ampmm(h*60);
    ctx.font="800 9px -apple-system,system-ui,sans-serif";
    ctx.textAlign="left"; ctx.textBaseline="middle";
    ctx.lineWidth=2.6; ctx.strokeStyle=S.theme==="light"?"rgba(255,255,255,0.92)":"rgba(0,0,0,0.65)";
    ctx.strokeText(lab,p2.x+7,p2.y);
    ctx.fillStyle=S.theme==="light"?"#2A3038":"#E8EDF4";
    ctx.fillText(lab,p2.x+7,p2.y);
  }
}
function drawSun(sun){
  if(sun.alt<-1.5) return;
  var v=sunVec(Math.max(sun.alt,-1.5),sun.az), R=1500;
  var cx=S.mode==="window"?cam.x:TARGET.x, cz=S.mode==="window"?cam.z:TARGET.z;
  var cy=S.mode==="window"?cam.y:TARGET.y;
  var pr=project([cx+v.x*R,cy+v.y*R,cz+v.z*R]);
  if(!pr) return;
  var a=clamp((sun.alt+1.5)/10,0,1);
  var rr=clamp(pr.k*95,26,220);
  var gl=ctx.createRadialGradient(pr.x,pr.y,0,pr.x,pr.y,rr);
  gl.addColorStop(0,"rgba(255,238,196,"+(0.65*a)+")");
  gl.addColorStop(0.3,"rgba(255,214,150,"+(0.24*a)+")");
  gl.addColorStop(1,"rgba(255,214,150,0)");
  ctx.fillStyle=gl; ctx.beginPath(); ctx.arc(pr.x,pr.y,rr,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(pr.x,pr.y,Math.max(6,pr.k*10),0,Math.PI*2);
  ctx.fillStyle="rgba(255,247,222,"+a+")"; ctx.fill();
  ctx.beginPath(); ctx.arc(pr.x,pr.y,Math.max(4,pr.k*6),0,Math.PI*2);
  ctx.fillStyle="rgba(255,206,84,"+a+")"; ctx.fill();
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
  ctx.beginPath(); ctx.arc(base.x,base.y,3,0,Math.PI*2); ctx.fillStyle=col; ctx.fill();
  ctx.beginPath(); ctx.arc(top.x,top.y,4.2,0,Math.PI*2); ctx.fillStyle=col; ctx.fill();
  ctx.beginPath(); ctx.arc(top.x,top.y,8.5,0,Math.PI*2);
  ctx.strokeStyle="rgba(255,59,48,0.32)"; ctx.lineWidth=1.4; ctx.stroke();
  if(sun.alt>2){
    var v=sunVec(sun.alt,sun.az);
    var t=(p.y-b.gy)/v.y;
    var sp=project([p.x-v.x*t,b.gy+0.5,p.z-v.z*t]);
    if(sp&&t<2000){
      ctx.setLineDash([2,5]); ctx.lineWidth=1;
      ctx.strokeStyle="rgba(255,59,48,0.3)";
      ctx.beginPath(); ctx.moveTo(top.x,top.y); ctx.lineTo(sp.x,sp.y); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(sp.x,sp.y,2.6,0,Math.PI*2);
      ctx.fillStyle="rgba(255,59,48,0.72)"; ctx.fill();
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
function drawScene3D(sun,sc){
  drawTerrain(sun);
  drawDistrict(sc);
  drawZone6();
  drawPads(sc);
  drawContours();
  drawShadows(sun);
  var list=[],i;
  for(i=0;i<B.length;i++){
    var b=B[i];
    if(HIDE_DONG && HIDE_DONG.indexOf(b.id)>=0) continue;
    var dx=b.x-cam.x,dz=b.z-cam.z,dy=b.gy+b.H*0.5-cam.y;
    list.push({k:"b",o:b,d2:dx*dx+dy*dy+dz*dz});
  }
  for(i=0;i<NB.length;i++){
    var n=NB[i];
    var ex=n.x-cam.x,ez=n.z-cam.z,ey=n.h*0.5-cam.y;
    list.push({k:"n",o:n,d2:ex*ex+ey*ey+ez*ez});
  }
  /* v268 — 6구역 매스: 창가(1인칭)에서도 그린다(창밖 이웃 단지) */
  for(i=0;i<Z6M.length;i++){
    var zm=Z6M[i];
    var gx=zm.x-cam.x,gz=zm.z-cam.z,gy=zm.gy+zm.H*0.5-cam.y;
    list.push({k:"z6",o:zm,d2:gx*gx+gy*gy+gz*gz});
  }
  LABELS.length=0;
  list.sort(function(a,b){return b.d2-a.d2;});
  for(i=0;i<list.length;i++){
    if(list[i].k==="b") drawBuilding(list[i].o,sun);
    else if(list[i].k==="z6") drawZone6Mass(list[i].o,sun);
    else drawNeighbor(list[i].o,sun);
  }
  /* 나무 */
  var treeLight=S.theme==="light";
  for(i=0;i<TREES.length;i++){
    var tr=TREES[i];
    var pr=project([tr.x,groundAt(tr.x,tr.z)+2.4,tr.z]);
    if(!pr) continue;
    var rr=pr.k*tr.r;
    if(rr<0.5) continue;
    if(rr>2.2){
      var tb=project([tr.x,groundAt(tr.x,tr.z)+0.12,tr.z]);
      if(tb){
        ctx.beginPath(); ctx.ellipse(tb.x,tb.y,rr*0.92,rr*0.34,0,0,Math.PI*2);
        ctx.fillStyle=treeLight?"rgba(72,104,70,0.16)":"rgba(0,0,0,0.34)"; ctx.fill();
      }
    }
    ctx.beginPath(); ctx.arc(pr.x,pr.y-rr*0.75,rr,0,Math.PI*2);
    ctx.fillStyle=treeLight?"rgba(118,166,112,0.94)":"rgba(46,92,72,0.92)";
    ctx.fill();
    if(rr>2.6){
      ctx.beginPath(); ctx.arc(pr.x-rr*0.22,pr.y-rr*0.95,rr*0.6,0,Math.PI*2);
      ctx.fillStyle=treeLight?"rgba(156,200,146,0.85)":"rgba(72,120,96,0.8)";
      ctx.fill();
    }
  }
  BADGES.length=0;
  if(S.mode!=="window"){ drawLabels(); drawZone6Label(); }
}
var PERF={n:0,sum:0,max:0,last:0};
function draw(){
  var _t0=performance.now();
  drawInner();
  var d=performance.now()-_t0;
  PERF.n++; PERF.sum+=d; PERF.last=d; if(d>PERF.max) PERF.max=d;
}
function drawInner(){
  if(S.mode==="window"){ drawWindowView(); return; }
  updateCam();
  var sun=sunAt(S.t), sc=skyColors(sun);
  ctx.clearRect(0,0,VW,VH);
  var hY=drawSkyLine(sc);
  drawGroundBase(hY);
  drawSunPath(sun,false);
  drawSun(sun);
  drawScene3D(sun,sc);
  drawSelection(sun);
  drawCardinals();
}
/* ══════════════════════════════════════════════════════════════════
   9. 창가 — 예시 4베이(판상형) 구조 (v264)
      · 작은방1 · 거실 · 작은방2 · 큰방이 남향 창을 나란히 바라보는 예시 평면
      · 방 하나는 1인칭(창가), `4베이`는 단면으로 네 방을 한눈에
   ══════════════════════════════════════════════════════════════════ */
var EYE_H=1.45;            /* 눈높이 */
var ROOM_H=2.75;           /* 실내 천장 */
var ROOM_DEP=5.4;          /* 창호 면 → 안쪽 벽 */
var WIN_SILL=0.44, WIN_HEAD=2.42;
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
  {t:3.40, z:1.02, p:-20},   /* 창문 가까이 — 창 아래 바닥 햇빛이 크게 */
  {t:4.55, z:0.78, p:-7},    /* 방 가운데 — 창문과 웅덩이를 함께 */
  {t:5.10, z:0.58, p:-2}     /* 방 안쪽 — 방 전체와 웅덩이 전부 */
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
  var cFloor=light?"#BCA486":"#1D2026";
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
    fill3([P(mu-mw,WIN_SILL,D0-0.03),P(mu+mw,WIN_SILL,D0-0.03),
           P(mu+mw,WIN_HEAD,D0-0.03),P(mu-mw,WIN_HEAD,D0-0.03)],frame);
  }
  fill3([P(A0,1.60,D0-0.03),P(A1,1.60,D0-0.03),
         P(A1,1.60+mw*2,D0-0.03),P(A0,1.60+mw*2,D0-0.03)],frame);
  fill3([P(A0-0.07,WIN_SILL-0.04,D0-0.02),P(A1+0.07,WIN_SILL-0.04,D0-0.02),
         P(A1+0.07,WIN_SILL-0.04,D0-0.18),P(A0-0.07,WIN_SILL-0.04,D0-0.18)],
        light?"#F6F4EF":"#2A2E35");
  /* 개구부 테두리 */
  ctx.save();
  ctx.strokeStyle=light?"rgba(96,100,108,0.38)":"rgba(0,0,0,0.55)";
  ctx.lineWidth=1.6;
  if(clipPoly([P(A0,WIN_SILL,D0),P(A1,WIN_SILL,D0),P(A1,WIN_HEAD,D0),P(A0,WIN_HEAD,D0)])) ctx.stroke();
  ctx.restore();

  /* 햇빛 웅덩이 + 빛 기둥 */
  var pl=sunPool(F,bay,st);
  if(pl){
    var pts=[], q;
    for(q=0;q<pl.poly.length;q++) pts.push(P(pl.poly[q][0],0.006,pl.poly[q][1]));
    if(clipPoly(pts)){
      var pg=ctx.createLinearGradient(0,VCY-30,0,VH*0.95);
      pg.addColorStop(0, light?"rgba(255,252,236,0.95)":"rgba(255,232,182,0.52)");
      pg.addColorStop(0.45, light?"rgba(255,247,216,0.82)":"rgba(255,224,160,0.36)");
      pg.addColorStop(1, light?"rgba(250,236,196,0.60)":"rgba(248,210,142,0.22)");
      ctx.fillStyle=pg; ctx.fill();
    }
    /* 빛의 먼 경계(창 머리에서 떨어지는 선)를 밝게 — 웅덩이의 움직임이 읽힌다 */
    if(pl.deep<ROOM_DEP-0.12){
      strokeLine3(P(pl.raw[3][0],0.012,pl.raw[3][1]),P(pl.raw[2][0],0.012,pl.raw[2][1]),
        light?"rgba(255,226,160,0.85)":"rgba(255,220,150,0.5)",1.6);
    }
    if(pl.deep<ROOM_DEP-0.12){
      var A=[[A0,WIN_SILL],[A1,WIN_SILL],[A1,WIN_HEAD],[A0,WIN_HEAD]];
      var bc=light?"rgba(255,240,196,0.26)":"rgba(255,220,150,0.12)";
      for(i=0;i<4;i++){
        var j=(i+1)%4;
        fill3([P(A[i][0],A[i][1],D0),P(A[j][0],A[j][1],D0),
               P(pl.raw[j][0],0.006,pl.raw[j][1]),P(pl.raw[i][0],0.006,pl.raw[i][1])], bc);
      }
    }
  }
  /* 마루 널 — 원근이 읽히도록 창호와 나란한 얇은 선 */
  var plank=light?"rgba(120,96,64,0.10)":"rgba(255,255,255,0.05)";
  for(var pk=1;pk<7;pk++){
    var pd=pk*(ROOM_DEP-0.2)/7;
    strokeLine3(P(U0,0.004,D0-pd),P(U1,0.004,D0-pd),plank,1);
  }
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

  /* 지금 보는 방·시선 부채꼴 */
  if(bay){
    var ucur=bay.uc+clamp(S.wu,-(bay.w/2-0.45),(bay.w/2-0.45));
    var dp=PP(ucur,clamp(S.wt,0.8,ROOM_DEP-0.1));
    var dx=SX(dp[0]), dy=SY(dp[1]);
    var hf=Math.atan((VW*0.5)/focal)*180/Math.PI;   /* 화각 반각 */
    var rr=Math.max(15,Math.min(G.w,G.h)*0.46);
    ctx.save();
    roundRect(ctx,G.x+1,G.y+1,G.w-2,G.h-2,11); ctx.clip();
    var wg=ctx.createRadialGradient(dx,dy,0,dx,dy,rr);
    wg.addColorStop(0,light?"rgba(255,160,48,.55)":"rgba(255,186,104,.52)");
    wg.addColorStop(1,light?"rgba(255,160,48,0)":"rgba(255,186,104,0)");
    ctx.beginPath(); ctx.moveTo(dx,dy);
    for(var a=S.wyaw-hf;a<=S.wyaw+hf+0.01;a+=2){
      ctx.lineTo(dx+Math.sin(rad(a))*rr, dy-Math.cos(rad(a))*rr);
    }
    ctx.closePath(); ctx.fillStyle=wg; ctx.fill();
    ctx.beginPath(); ctx.moveTo(dx,dy);
    ctx.lineTo(dx+Math.sin(rad(S.wyaw))*rr*0.92, dy-Math.cos(rad(S.wyaw))*rr*0.92);
    ctx.strokeStyle=light?"rgba(226,113,18,.85)":"rgba(255,190,110,.9)";
    ctx.lineWidth=1.4; ctx.stroke();
    ctx.restore();
    ctx.beginPath(); ctx.arc(dx,dy,3.4,0,Math.PI*2);
    ctx.fillStyle="#FF9F0A"; ctx.fill();
    ctx.strokeStyle="rgba(255,255,255,.95)"; ctx.lineWidth=1.4; ctx.stroke();
  }

  /* 방위 — 북쪽이 위 */
  ctx.font="800 7.5px -apple-system,system-ui,sans-serif";
  ctx.textAlign="center"; ctx.textBaseline="middle";
  ctx.fillStyle="#FF453A"; ctx.fillText("북",G.x+G.w/2,G.y-6);
  ctx.fillStyle=light?"rgba(92,100,112,.85)":"rgba(188,198,214,.82)";
  ctx.fillText("남",G.x+G.w/2,G.y+G.h+6);
  ctx.fillText("서",G.x-6,G.y+G.h/2);
  ctx.fillText("동",G.x+G.w+6,G.y+G.h/2);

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
  hudTime:R.getElementById("hudTime"), hudAlt:R.getElementById("hudAlt"),
  hudSun:R.getElementById("hudSun"), hudShadow:R.getElementById("hudShadow"),
  timeLabel:R.getElementById("timeLabel"), sunPhase:R.getElementById("sunPhase"),
  verdict:R.getElementById("verdict"), verdictIcon:R.getElementById("verdictIcon"),
  verdictTitle:R.getElementById("verdictTitle"), verdictSub:R.getElementById("verdictSub"),
  statNow:R.getElementById("statNow"), statDay:R.getElementById("statDay"),
  tblLab:R.getElementById("tblLab"), tbl:R.querySelector("#tbl tbody"),
  dial:R.getElementById("dial"), strip:R.getElementById("strip"),
  sb:R.getElementById("sb"), timeRange:R.getElementById("timeRange"),
  sunDetail:R.getElementById("sunDetail"), dragHint:R.getElementById("dragHint"),
  sundot:R.getElementById("sundot"), viz:R.getElementById("viz"),
  floorRange:R.getElementById("floorRange"), floorVal:R.getElementById("floorVal"),
  floorMax:R.getElementById("floorMax"), zoomBadge:R.getElementById("zoomBadge"),
  terrSlope:R.getElementById("terrSlope"), terrRelief:R.getElementById("terrRelief"),
  terrHigh:R.getElementById("terrHigh"), terrLow:R.getElementById("terrLow"),
  terrNote:R.getElementById("terrNote"), visBadge:R.getElementById("visBadge"),
  dockFold:R.getElementById("dockFold"), dockFoldTxt:R.getElementById("dockFoldTxt"),
  bays:R.getElementById("bays"), dists:R.getElementById("dists"),
  fsUnitTxt:R.getElementById("fsUnitTxt"), fsUnit:R.getElementById("fsUnit"),
  fsScrim:R.getElementById("fsScrim"), fsSheetX:R.getElementById("fsSheetX"),
  hudUnit:R.getElementById("hudUnit"), linebar:R.getElementById("linebar"),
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
  var maxH=0;
  for(var i=0;i<B.length;i++) maxH=Math.max(maxH,B[i].gy+B[i].H);
  var shl=sun.alt>1? Math.round((maxH-TERRAIN.min)/Math.tan(rad(sun.alt))) : 0;
  setTxt(el.hudTime,hhmm(S.t));
  setTxt(el.hudAlt,"고도 "+sun.alt.toFixed(1)+"° · "+dirName(sun.az)+(sun.alt>0?"":" (지평선 아래)"));
  setTxt(el.hudSun,sun.alt>0.6?"☀":"☾");
  setTxt(el.hudShadow, sun.alt>6 ? ("그림자 최대 "+shl.toLocaleString()+"m")
    : (sun.alt>1 ? "해가 낮아 그림자가 매우 길어요" : "해가 진 시간"));
  var sd='<b>☀</b> 일출 '+hhmm(sp.rise,1)+' · 일몰 '+hhmm(sp.set,1)+' · 낮 '+dur(sp.set-sp.rise);
  if(el.sunDetail.innerHTML!==sd) el.sunDetail.innerHTML=sd;
  setTxt(el.timeLabel,hhmm(S.t));
  setTxt(el.sunPhase,(Math.abs(S.t-sp.noon)<8?"남중":(S.t<sp.noon?"오전":"오후"))+" · 고도 "+sun.alt.toFixed(1)+"°");
  el.dial.style.transform="rotate("+(-(viewAz()-180))+"deg)";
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
  var icons={sun:"☀️",shade:"🌥",back:"🌥",night:"🌙"};
  var title={sun:"햇빛이 들어와요",shade:"다른 동에 가려져 있어요",back:"해가 반대편이에요",night:"아직 해가 떠 있지 않아요"};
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
  var rows=[["winter","동지","w"],["equinox","춘추분","e"],["summer","하지","s"]];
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
  setTxt(el.hudUnit,unitTxt(b,f,line));
  var zt=(S.mode==="window"?S.wzoom:S.zoom).toFixed(1)+"×";
  if(el.zoomBadge.textContent!==zt) el.zoomBadge.textContent=zt;
  setTxt(el.fsUnitTxt,b.name+" "+unitNo(f,line)+"호 · "+f+"층"
    +(S.mode==="window"?" · "+(S.wbay<0?"4베이":BAY_SPEC[clamp(S.wbay,0,BAY_SPEC.length-1)].name):""));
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
  var map={all:[202,42],s:[180,38],se:[145,40],sw:[214,40]};
  var m=map[v]||map.all;
  S.azT=m[0]; S.polarT=m[1]; S.zoomT=1; S.anim=true;
  S.vaz=0; S.vpolar=0;
  S.wdist=1; syncDistChips();
  focusBlock(S.blk,true);
  S.dirty=true;
}
function focusBlock(k,instant){
  var c=blkCenter(k);
  S.txT=c.x; S.tzT=c.z;
  if(instant){ S.tx=c.x; S.tz=c.z; }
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
    var z=[1.55,1.0,0.62][S.wdist];
    S.zoomT=clamp(z,ZMIN,ZMAX); S.anim=true; S.vaz=0; S.vpolar=0;
    if(S.wdist===0) focusBlock(S.blk);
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
  var t=S.zoom.toFixed(1)+"×";
  if(el.zoomBadge.textContent!==t) el.zoomBadge.textContent=t;
  S.dirty=true;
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
var GAIN_AZ=0.26, GAIN_POL=0.20;
var drag=null, pinch=null, ptrs={}, lastTap=0, lastTapX=0, lastTapY=0;

cv.addEventListener("pointerdown",function(e){
  try{ cv.setPointerCapture(e.pointerId); }catch(err){}
  ptrs[e.pointerId]={x:e.clientX,y:e.clientY};
  var ids=Object.keys(ptrs);
  if(ids.length===2){
    var a=ptrs[ids[0]], b=ptrs[ids[1]];
    pinch={d:Math.hypot(a.x-b.x,a.y-b.y), z:(S.mode==="window"?S.wzoom:S.zoom),
           mx:(a.x+b.x)/2, my:(a.y+b.y)/2};
    drag=null;
    return;
  }
  if(ids.length===1){
    drag={x:e.clientX,y:e.clientY, az:S.az, polar:S.polar, wyaw:S.wyaw, wpitch:S.wpitch,
          moved:0, t:performance.now(), lx:e.clientX, ly:e.clientY, lt:performance.now()};
    S.vaz=0; S.vpolar=0; S.anim=false;
    if(S.play){ S.play=false; updatePlay(); }
  }
});
cv.addEventListener("pointermove",function(e){
  if(ptrs[e.pointerId]) ptrs[e.pointerId]={x:e.clientX,y:e.clientY};
  var ids=Object.keys(ptrs);
  if(pinch && ids.length>=2){
    var a=ptrs[ids[0]], b=ptrs[ids[1]];
    var d2=Math.hypot(a.x-b.x,a.y-b.y);
    if(pinch.d>12){
      if(S.mode==="window") setWZoom(pinch.z*(d2/pinch.d));
      else setZoom(pinch.z*(d2/pinch.d));
    }
    /* v264 — 두 손가락 이동 = 시점 이동(위아래·좌우) */
    var mx=(a.x+b.x)/2, my=(a.y+b.y)/2;
    var pdx=mx-pinch.mx, pdy=my-pinch.my;
    if(Math.abs(pdx)>1.2||Math.abs(pdy)>1.2){
      if(S.mode==="window"&&S.wbay>=0) panRoom(pdx,pdy);
      else if(S.mode!=="window") panPlan(pdx,pdy);
    }
    pinch.mx=mx; pinch.my=my;
    el.dragHint.classList.add("off");
    return;
  }
  if(!drag) return;
  var dx=e.clientX-drag.x, dy=e.clientY-drag.y;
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
      S.wpitch=clamp(drag.wpitch+dy*0.16, -68, 42);
    }
    S.wManual=true;
    S.wyawT=S.wyaw; S.wpitchT=S.wpitch;
  }else{
    var az=drag.az-dx*GAIN_AZ, pol=drag.polar+dy*GAIN_POL;
    if(pol<PMIN) pol=PMIN-(PMIN-pol)*0.35;
    if(pol>PMAX) pol=PMAX+(pol-PMAX)*0.35;
    S.az=az; S.polar=pol;
    var now=performance.now(), dtl=now-drag.lt;
    if(dtl>0){
      S.vaz=-(e.clientX-drag.lx)*GAIN_AZ/dtl;
      S.vpolar=(e.clientY-drag.ly)*GAIN_POL/dtl;
    }
    drag.lx=e.clientX; drag.ly=e.clientY; drag.lt=now;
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
  if(ids.length<2) pinch=null;
  if(drag && ids.length===0){
    drag=null;
    var wasTap=wasDrag.moved<8 && (performance.now()-wasDrag.t)<420;
    if(wasTap){
      var now=performance.now();
      if(now-lastTap<330 && Math.hypot(e.clientX-lastTapX,e.clientY-lastTapY)<28){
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
  drag=null;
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
function resetView(){
  if(S.mode==="window"){
    windowBase();
    S.dirty=true; updateUI(); draw();
    return;
  }
  var map={all:[202,42],s:[180,38],se:[145,40],sw:[214,40]};
  var m=map[S.view]||map.all;
  S.azT=m[0]; S.polarT=m[1]; S.zoomT=1; S.anim=true;
  S.vaz=0; S.vpolar=0;
  S.dirty=true;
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
    if(B0.kind==="enter"){ setView("window"); return; }
    if(B0.d===S.sel){ setView("window"); return; }
    if(B0.d>=0) setBuilding(B0.d);
    return;
  }
  /* v267 — 옆 구역(6구역) 라벨·영역을 누르면 요약 시트 */
  for(var zi=0;zi<Z6_HIT.length;zi++){
    var Z6b=Z6_HIT[zi];
    if(Math.abs(x-Z6b.x)<=Z6b.w/2+8 && Math.abs(y-Z6b.y)<=Z6b.h/2+8){ toggleZone6(); return; }
  }
  if(Z6_SCREEN && inPoly2(Z6_SCREEN,x,y)){ toggleZone6(); return; }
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
    for(var d2=0;d2<D.length;d2++){ if(D[d2].name===nm&&D[d2].blk===bk){ setBuilding(d2); break; } }
  }
}

/* ── 버튼 ─────────────────────────────────────────────── */
  if(el.fsUnit) el.fsUnit.addEventListener("click",function(){ setSheet(!R.host.classList.contains("unit-open")); });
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
R.getElementById("zoomIn").addEventListener("click",function(){
  if(S.mode==="window") setWZoom(S.wzoom*1.25); else setZoom(S.zoom*1.25);
  draw();
});
R.getElementById("zoomOut").addEventListener("click",function(){
  if(S.mode==="window") setWZoom(S.wzoom/1.25); else setZoom(S.zoom/1.25);
  draw();
});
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
function tick(now){
  if(R.__visible===false){ S.lastT=now; requestAnimationFrame(tick); return; }
  var dt=Math.min(64, now-(S.lastT||now)); S.lastT=now;
  var moving=false;
  if(!drag && !pinch){
    if(Math.abs(S.vaz)>1e-5){ S.az+=S.vaz*dt; S.vaz*=Math.pow(0.92,dt/16.67); moving=true; }
    else S.vaz=0;
    if(Math.abs(S.vpolar)>1e-5){ S.polar+=S.vpolar*dt; S.vpolar*=Math.pow(0.92,dt/16.67); moving=true; }
    else S.vpolar=0;
  }
  /* 경계 스프링 복귀 */
  if(S.az>359.9||S.az<0){ S.az=((S.az%360)+360)%360; S.azT=((S.azT%360)+360)%360; moving=true; }
  if(S.polar<PMIN){ S.polar+=(PMIN-S.polar)*Math.min(1,dt*0.010); S.vpolar=0; moving=true; }
  if(S.polar>PMAX){ S.polar+=(PMAX-S.polar)*Math.min(1,dt*0.010); S.vpolar=0; moving=true; }
  /* 프리셋 이동 */
  if(S.anim){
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

  if(S.play){
    S.t+=dt*0.0508;
    if(S.t>1080) S.t=420;
    /* v262 — 재생 중에는 시간 쪽 DOM 만(무거운 표·스트립은 100~180ms 간격) */
    updateTimeUI(now,false); draw(); moving=false;
  }else if(moving||S.dirty||drag||pinch){
    draw();
    if(moving){ el.dial.style.transform="rotate("+(-(viewAz()-180))+"deg)"; }
  }
  S.dirty=false;
  requestAnimationFrame(tick);
}

/* ── 초기화 ─────────────────────────────────────────── */
function init(){
  var q=new URLSearchParams(location.search);
  var th=(R.host&&R.host.getAttribute("data-theme"))||"light";
  S.theme=th;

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
  syncBayChips(); syncDistChips(); syncDockCss();
  if(q.get("bay")!==null && q.get("bay")!=="") S.wbay=clamp(+q.get("bay"),-1,BAY_SPEC.length-1);
  if(q.get("dist")!==null && q.get("dist")!=="") S.wdist=clamp(+q.get("dist"),0,2);
  if(q.get("mode")==="window"){ S.mode="window"; windowBase(); S.wzoom=S.wzoomT;
    el.viz.classList.add("win"); setWinHint(); }

  updatePlay(); updateUI(); draw();
  requestAnimationFrame(tick);
  window.addEventListener("resize",function(){ resize(); draw(); });
  /* 카드↔전체화면 전환·회전·시트 열림 모두 크기 변화로 들어온다 */
  if(window.ResizeObserver && el.viz){
    var ro=new ResizeObserver(function(){ resize(); draw(); });
    ro.observe(el.viz);
  }
  setTimeout(function(){ el.dragHint.classList.add("off"); },9000);

  window.SUN3D={
    state:S, buildings:B, blocks:BLOCKS, district:DISTRICT, pads:PADS, elevation:ELEV,
    terrain:TERRAIN, area:SITE_AREA, contours:CONTOURS.length,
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
    perf:function(){ return {n:PERF.n, avg:PERF.sum/Math.max(1,PERF.n), max:PERF.max, last:PERF.last}; },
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
    zone6:function(){ return {poly:Z6, center:Z6_CENTER, area:Z6_AREA, polyArea:Z6_POLY_AREA, buildings:Z6M.length, dongs:Z6B.length, centroidPx:Z6_HIT.slice(), screenPoly:Z6_SCREEN}; },
    z6dongs:function(){ return Z6B.map(function(d){ return {n:d.n,f:d.f,w:d.w}; }); },
    z6sun:function(){ return S.z6sun!==false; },
    setZ6Sun:function(on){ setZ6Sun(on); },
    isZone6Open:function(){ return !!(R.host&&R.host.classList.contains("z6-open")); },
    isZone6Inline:function(){ return !!(R.host&&R.host.classList.contains("z6-inline")); },
    setZone6:setZone6,
    planBox:function(){ return PLANBOX; }, planRooms:function(){ return PLANHIT.map(function(r){ return {i:r.i,x:r.poly[0][0]+0,y:r.poly[0][1]+0,poly:r.poly}; }); },
    isFullscreen:function(){ return !!(R.host&&R.host.classList.contains("s3-fs")); },
    syncDock:syncDockVar
  };
  window.SUN3D.setTheme=function(t){
    S.theme=t; S.dirty=true;
    try{ R.host&&R.host.setAttribute("data-theme",t); }catch(e){}
    try{ draw(); }catch(e){}
  };
  window.SUN3D.setVisible=function(v){ R.__visible=!!v; };
  window.SUN3D.resized=function(){ try{ resize(); draw(); }catch(e){} };
}
init();
})();

  }
};
