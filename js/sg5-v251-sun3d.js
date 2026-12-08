/* 서금사5구역 · 3D 일조량 체감 시뮬레이터 카드 페이로드 (v251)
   원본: _sun3d/sample-sun3d.html (2026.08 설계변경안 28쪽 배치도 기반)
   build_sun3d.py 가 생성합니다. 직접 고치지 말고 원본을 고친 뒤 다시 만드세요. */
window.__SG5_SUN3D = {
  css: "/* ══════════════════════════════════════════════════════════════════\n   서금사5구역 · 3D 일조량 체감 시뮬레이터 (로컬 샘플)\n   2026.08 설계변경안 배치도(26개동·최고 49층) + 부산 위도 태양 궤적 → 3D 투시 렌더\n   ══════════════════════════════════════════════════════════════════ */\n*,*::before,*::after{box-sizing:border-box}\n:host{\n  --font:-apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"SF Pro Display\",\"Apple SD Gothic Neo\",\"Pretendard\",\"Noto Sans KR\",system-ui,sans-serif;\n  --page:#EFEFF3;\n  --page-2:#E3E5EA;\n  --ink:#0E1013;\n  --ink-2:#585C65;\n  --ink-3:#888D96;\n  --line:rgba(60,60,67,.12);\n  --card:rgba(255,255,255,.92);\n  --card-solid:#fff;\n  --glass:rgba(255,255,255,.62);\n  --glass-solid:rgba(255,255,255,.88);\n  --glass-edge:rgba(255,255,255,.75);\n  --hair:rgba(28,34,48,.10);\n  --chip:rgba(120,120,128,.10);\n  --chip-ink:#3C4149;\n  --chip-on:#0E1013;\n  --chip-on-bg:#fff;\n  --blue:#007AFF;\n  --blue-soft:rgba(0,122,255,.12);\n  --amber:#FF9500;\n  --amber-soft:rgba(255,149,0,.14);\n  --slate:#5B6B80;\n  --slate-soft:rgba(91,107,128,.14);\n  --shadow-s:0 1px 2px rgba(16,24,40,.08),0 4px 14px -8px rgba(16,24,40,.30);\n  --shadow-m:0 2px 5px rgba(16,24,40,.08),0 16px 36px -20px rgba(16,24,40,.45);\n  --seg-bg:rgba(120,120,128,.12);\n  --seg-knob:#fff;\n  --fsx:1;\n}\n:host([data-theme=\"dark\"]){\n  --page:#000;\n  --page-2:#0B0C0F;\n  --ink:#F3F3F6;\n  --ink-2:#A8ACB5;\n  --ink-3:#7C818B;\n  --line:rgba(255,255,255,.12);\n  --card:rgba(28,29,34,.92);\n  --card-solid:#1C1D22;\n  --glass:rgba(28,30,36,.58);\n  --glass-solid:rgba(38,41,48,.88);\n  --glass-edge:rgba(255,255,255,.16);\n  --hair:rgba(255,255,255,.14);\n  --chip:rgba(255,255,255,.09);\n  --chip-ink:#C9CDD5;\n  --chip-on:#fff;\n  --chip-on-bg:rgba(255,255,255,.16);\n  --blue:#0A84FF;\n  --blue-soft:rgba(10,132,255,.20);\n  --amber:#FFB340;\n  --amber-soft:rgba(255,179,64,.18);\n  --slate:#9DB0C7;\n  --slate-soft:rgba(157,176,199,.16);\n  --shadow-s:0 1px 2px rgba(0,0,0,.5),0 6px 18px -10px rgba(0,0,0,.9);\n  --shadow-m:0 2px 6px rgba(0,0,0,.55),0 18px 40px -20px rgba(0,0,0,1);\n  --seg-bg:rgba(255,255,255,.10);\n  --seg-knob:rgba(255,255,255,.18);\n}\n:host(.fs-xl){--fsx:1.16}\n:host{margin:0;padding:0}\n:host{\n  background:\n    radial-gradient(120% 60% at 50% 0%, rgba(0,122,255,.06), transparent 70%),\n    var(--page);\n  color:var(--ink);\n  font-family:var(--font);\n  -webkit-font-smoothing:antialiased;\n  -webkit-text-size-adjust:100%;\n  overflow-x:hidden;\n  padding-bottom:calc(18px + env(safe-area-inset-bottom));\n}\n.wrap{\n  max-width:440px; margin:0 auto;\n  padding:calc(10px + env(safe-area-inset-top)) 12px 0;\n  display:flex; flex-direction:column; gap:10px;\n}\n\n/* ── 머리말 ─────────────────────────────────────────────── */\n.head{display:flex; align-items:center; gap:10px; padding:2px 4px 0; min-width:0}\n.head-l{flex:1 1 auto; min-width:0}\n.kicker{\n  display:inline-flex; align-items:center; gap:4px;\n  font-size:calc(9.5px * var(--fsx)); font-weight:800; letter-spacing:.04em;\n  color:var(--blue); text-transform:uppercase; margin-bottom:2px;\n}\n.head h1{\n  margin:0; font-size:calc(18px * var(--fsx)); font-weight:800; letter-spacing:-.035em;\n  line-height:1.18; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\n}\n.head p{\n  margin:2px 0 0; font-size:calc(10.5px * var(--fsx)); font-weight:600;\n  color:var(--ink-3); letter-spacing:-.02em; white-space:nowrap;\n  overflow:hidden; text-overflow:ellipsis;\n}\n.theme-btn{\n  flex:none; width:58px; height:30px; border:0; padding:2px; border-radius:999px;\n  display:flex; align-items:center; position:relative; cursor:pointer;\n  background:var(--glass); -webkit-backdrop-filter:blur(16px) saturate(180%);\n  backdrop-filter:blur(16px) saturate(180%);\n  box-shadow:inset 0 .5px 0 var(--glass-edge),inset 0 0 0 .5px var(--hair),var(--shadow-s);\n  font-family:inherit;\n}\n.theme-btn i{\n  position:absolute; top:2px; left:2px; width:26px; height:26px; border-radius:50%;\n  background:var(--glass-solid); box-shadow:0 1px 3px rgba(16,24,40,.22);\n  transition:transform .3s cubic-bezier(.32,.72,0,1);\n}\n:host([data-theme=\"dark\"]) .theme-btn i{transform:translateX(28px)}\n.theme-btn span{flex:1; display:flex; align-items:center; justify-content:center; color:var(--ink-2); z-index:1}\n.theme-btn svg{width:13px; height:13px}\n:host([data-theme=\"light\"]) .theme-btn .m-sun{color:#0E1013}\n:host([data-theme=\"dark\"]) .theme-btn .m-moon{color:#F3F3F6}\n\n/* ── 고지 배너 ──────────────────────────────────────────── */\n.notice{\n  display:flex; gap:8px; align-items:flex-start;\n  padding:9px 11px; border-radius:14px;\n  background:var(--card); border:.5px solid var(--line);\n  box-shadow:var(--shadow-s);\n  font-size:calc(10.5px * var(--fsx)); line-height:1.42; color:var(--ink-2);\n  letter-spacing:-.015em; word-break:keep-all;\n}\n.notice b{color:var(--ink); font-weight:700}\n.notice .ni{\n  flex:none; width:15px; height:15px; border-radius:50%; margin-top:1px;\n  background:var(--blue-soft); color:var(--blue);\n  display:flex; align-items:center; justify-content:center;\n  font-size:10px; font-weight:900; font-style:normal;\n}\n\n/* ── 3D 뷰 ──────────────────────────────────────────────── */\n.viz{\n  position:relative; border-radius:22px; overflow:hidden; isolation:isolate;\n  height:clamp(300px, 41vh, 372px);\n  background:#DCEBFA;\n  box-shadow:\n    inset 0 0 0 .5px rgba(255,255,255,.7),\n    0 0 0 .5px rgba(30,40,60,.14),\n    0 16px 38px -20px rgba(16,24,40,.55),\n    0 2px 6px rgba(16,24,40,.06);\n  touch-action:pan-y;\n}\n:host([data-theme=\"dark\"]) .viz{\n  background:#0A101C;\n  box-shadow:inset 0 0 0 .5px rgba(255,255,255,.10),0 0 0 .5px rgba(0,0,0,.9),\n    0 18px 44px -20px rgba(0,0,0,.95);\n}\n#cv{display:block; width:100%; height:100%; touch-action:none; cursor:grab}\n#cv:active{cursor:grabbing}\n\n.hud{\n  position:absolute; left:10px; top:10px; pointer-events:none;\n  padding:8px 11px 9px; border-radius:16px;\n  background:var(--glass); -webkit-backdrop-filter:blur(18px) saturate(180%);\n  backdrop-filter:blur(18px) saturate(180%);\n  box-shadow:inset 0 .5px 0 var(--glass-edge),inset 0 0 0 .5px var(--hair),var(--shadow-s);\n  min-width:104px;\n}\n.hud-t{\n  font-size:calc(23px * var(--fsx)); font-weight:800; letter-spacing:-.04em;\n  line-height:1; font-variant-numeric:tabular-nums;\n}\n.hud-s{\n  margin-top:4px; font-size:calc(9.5px * var(--fsx)); font-weight:700; color:var(--ink-2);\n  letter-spacing:-.01em; display:flex; align-items:center; gap:4px; white-space:nowrap;\n}\n.hud-s em{font-style:normal; color:var(--amber); font-size:11px}\n.hud-x{\n  margin-top:3px; font-size:calc(9px * var(--fsx)); font-weight:600; color:var(--ink-3);\n  letter-spacing:-.01em; white-space:nowrap; font-variant-numeric:tabular-nums;\n}\n\n.compass{\n  position:absolute; right:10px; top:10px; width:42px; height:42px; border-radius:50%;\n  background:var(--glass); -webkit-backdrop-filter:blur(18px) saturate(180%);\n  backdrop-filter:blur(18px) saturate(180%);\n  box-shadow:inset 0 .5px 0 var(--glass-edge),inset 0 0 0 .5px var(--hair),var(--shadow-s);\n  pointer-events:none; display:grid; place-items:center;\n}\n.compass .dial{position:relative; width:30px; height:30px; transition:transform .08s linear}\n.compass .n{\n  position:absolute; left:50%; top:0; transform:translateX(-50%);\n  font-size:7.5px; font-weight:900; color:var(--amber); letter-spacing:0;\n}\n.compass .s{\n  position:absolute; left:50%; bottom:0; transform:translateX(-50%);\n  font-size:7px; font-weight:800; color:var(--ink-3);\n}\n.compass .sundot{\n  position:absolute; left:50%; top:50%; width:6px; height:6px; margin:-3px 0 0 -3px;\n  border-radius:50%; background:#FFB61E;\n  box-shadow:0 0 0 1.5px rgba(255,255,255,.85),0 1px 3px rgba(0,0,0,.25);\n}\n.compass .nd{\n  position:absolute; left:50%; top:9px; transform:translateX(-50%);\n  width:0; height:0; border-left:2.5px solid transparent; border-right:2.5px solid transparent;\n  border-bottom:8px solid var(--amber);\n}\n\n.views{\n  position:absolute; left:50%; bottom:10px; transform:translateX(-50%);\n  display:flex; gap:3px; padding:3px; border-radius:999px;\n  background:var(--glass); -webkit-backdrop-filter:blur(18px) saturate(180%);\n  backdrop-filter:blur(18px) saturate(180%);\n  box-shadow:inset 0 .5px 0 var(--glass-edge),inset 0 0 0 .5px var(--hair),var(--shadow-s);\n  max-width:calc(100% - 20px);\n}\n.views button{\n  border:0; background:transparent; font-family:inherit; cursor:pointer;\n  padding:5px 9px; border-radius:999px;\n  font-size:calc(10px * var(--fsx)); font-weight:700; letter-spacing:-.02em;\n  color:var(--ink-2); white-space:nowrap; transition:background .2s, color .2s;\n}\n.views button[aria-pressed=\"true\"]{background:var(--chip-on-bg); color:var(--chip-on); box-shadow:var(--shadow-s)}\n:host([data-theme=\"dark\"]) .views button[aria-pressed=\"true\"]{color:#fff}\n\n.vis-badge{\n  position:absolute; right:10px; bottom:46px; pointer-events:none;\n  font-size:calc(8.5px * var(--fsx)); font-weight:700; letter-spacing:-.01em;\n  color:var(--ink-2); background:var(--glass); padding:3px 7px; border-radius:7px;\n  box-shadow:inset 0 0 0 .5px var(--hair); opacity:.9;\n}\n.drag-hint{\n  position:absolute; left:10px; bottom:46px; pointer-events:none;\n  font-size:calc(9px * var(--fsx)); font-weight:700; color:var(--ink-2);\n  background:var(--glass); padding:4px 8px; border-radius:8px;\n  box-shadow:inset 0 0 0 .5px var(--hair);\n  transition:opacity .6s; opacity:1;\n}\n.drag-hint.off{opacity:0}\n\n/* ── 패널 공통 ──────────────────────────────────────────── */\n.panel{\n  background:var(--card); border:.5px solid var(--line);\n  border-radius:20px; padding:12px 12px 13px;\n  box-shadow:var(--shadow-s);\n  min-width:0;\n}\n.p-row{display:flex; align-items:center; gap:8px; min-width:0}\n.p-lab{\n  font-size:calc(10px * var(--fsx)); font-weight:800; letter-spacing:-.01em;\n  color:var(--ink-3); margin:0 0 7px;\n}\n\n/* 블록 칩 */\n.blkbar{display:flex; gap:5px; margin:0 0 7px; overflow-x:auto; -webkit-overflow-scrolling:touch; scrollbar-width:none}\n.blkbar::-webkit-scrollbar{display:none}\n.blkbar button{\n  flex:none; border:0; font-family:inherit; cursor:pointer; white-space:nowrap;\n  padding:6px 11px 7px; border-radius:999px; background:var(--chip); color:var(--ink-2);\n  font-size:calc(11.5px * var(--fsx)); font-weight:800; letter-spacing:-.02em;\n  box-shadow:inset 0 0 0 .5px transparent; transition:background .2s,color .2s,transform .16s;\n}\n.blkbar button b{font-weight:800}\n.blkbar button[aria-pressed=\"true\"]{background:var(--blue-soft); color:var(--blue); box-shadow:inset 0 0 0 1px rgba(0,122,255,.28)}\n:host([data-theme=\"dark\"]) .blkbar button[aria-pressed=\"true\"]{box-shadow:inset 0 0 0 1px rgba(10,132,255,.45)}\n.blkbar button:active{transform:scale(.97)}\n\n/* 계절 칩 */\n.seasons{display:grid; grid-template-columns:repeat(3,1fr); gap:6px}\n.season{\n  border:0; font-family:inherit; cursor:pointer; text-align:center;\n  padding:7px 4px 8px; border-radius:14px; background:var(--chip);\n  color:var(--ink-2); transition:background .22s, color .22s, transform .18s;\n  box-shadow:inset 0 0 0 .5px transparent;\n}\n.season b{\n  display:block; font-size:calc(12.5px * var(--fsx)); font-weight:800;\n  letter-spacing:-.03em; line-height:1.2;\n}\n.season i{\n  display:block; font-style:normal; font-size:calc(9.5px * var(--fsx));\n  font-weight:700; opacity:.75; margin-top:2px; font-variant-numeric:tabular-nums;\n}\n.season[aria-pressed=\"true\"]{\n  background:var(--blue-soft); color:var(--blue);\n  box-shadow:inset 0 0 0 1px rgba(0,122,255,.28);\n}\n:host([data-theme=\"dark\"]) .season[aria-pressed=\"true\"]{box-shadow:inset 0 0 0 1px rgba(10,132,255,.45)}\n.season:active{transform:scale(.97)}\n\n.sundetail{\n  margin-top:8px; font-size:calc(9.5px * var(--fsx)); font-weight:700;\n  color:var(--ink-3); letter-spacing:-.01em; font-variant-numeric:tabular-nums;\n  display:flex; align-items:center; gap:5px; white-space:nowrap; overflow:hidden;\n}\n.sundetail b{color:var(--amber); font-weight:900}\n\n/* 시간 슬라이더 */\n.timebar{margin-top:12px; display:flex; align-items:center; gap:9px}\n.play{\n  flex:none; height:40px; padding:0 12px 0 9px; border-radius:20px; border:0; cursor:pointer;\n  background:var(--blue); color:#fff; display:flex; align-items:center; gap:5px;\n  box-shadow:0 2px 8px rgba(0,122,255,.32);\n  font-family:inherit; transition:transform .16s, background .2s;\n}\n.play:active{transform:scale(.95)}\n.play svg{width:13px; height:13px; margin-left:1px; flex:none}\n.play.playing svg{margin-left:0}\n.play em{\n  font-style:normal; font-size:calc(10px * var(--fsx)); font-weight:800; letter-spacing:-.02em;\n  white-space:nowrap;\n}\n.timewrap{flex:1 1 auto; min-width:0}\n.timeline{display:flex; align-items:baseline; justify-content:space-between; gap:6px; margin-bottom:4px}\n.timeline b{\n  font-size:calc(15px * var(--fsx)); font-weight:800; letter-spacing:-.03em;\n  font-variant-numeric:tabular-nums;\n}\n.timeline span{\n  font-size:calc(9.5px * var(--fsx)); font-weight:700; color:var(--ink-3);\n  letter-spacing:-.01em; text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\n}\ninput[type=range]{\n  -webkit-appearance:none; appearance:none; width:100%; height:22px; margin:0;\n  background:transparent; display:block;\n}\ninput[type=range]::-webkit-slider-runnable-track{\n  height:6px; border-radius:3px;\n  background:linear-gradient(90deg,#BFD8F5 0%,#FFD9A0 45%,#FFC078 100%);\n}\n:host([data-theme=\"dark\"]) input[type=range]::-webkit-slider-runnable-track{\n  background:linear-gradient(90deg,#1D3050 0%,#5A4A32 45%,#7A5A2E 100%);\n}\ninput[type=range]::-webkit-slider-thumb{\n  -webkit-appearance:none; appearance:none; width:20px; height:20px; border-radius:50%;\n  background:#fff; border:0; margin-top:-7px;\n  box-shadow:0 1px 3px rgba(16,24,40,.35),0 0 0 .5px rgba(16,24,40,.10);\n  cursor:pointer;\n}\n:host([data-theme=\"dark\"]) input[type=range]::-webkit-slider-thumb{background:#F2F4F8}\ninput[type=range]::-moz-range-track{height:6px; border-radius:3px; background:#D6E6F8}\ninput[type=range]::-moz-range-thumb{width:20px;height:20px;border:0;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(16,24,40,.35)}\n\n/* 시간대 스트립 */\n.strip{display:grid; grid-template-columns:repeat(12,1fr); gap:3px; margin-top:9px}\n.strip button{\n  border:0; padding:0; height:20px; border-radius:5px; cursor:pointer;\n  background:var(--slate-soft); position:relative; font-family:inherit;\n  transition:background .2s, transform .12s;\n}\n.strip button.on{background:linear-gradient(180deg,#FFC46B,#FF9F0A)}\n.strip button.night{background:rgba(90,105,140,.16)}\n:host([data-theme=\"dark\"]) .strip button.night{background:rgba(255,255,255,.06)}\n.strip button.now{outline:1.5px solid var(--blue); outline-offset:1px}\n.strip button:active{transform:scale(.94)}\n.striplab{display:grid; grid-template-columns:repeat(12,1fr); gap:3px; margin-top:4px}\n.striplab span{\n  text-align:center; font-size:calc(8px * var(--fsx)); font-weight:700;\n  color:var(--ink-3); font-variant-numeric:tabular-nums;\n}\n\n/* ── 선택 / 결과 ────────────────────────────────────────── */\n.selrow{display:flex; gap:7px; align-items:center; min-width:0}\n.selectwrap{position:relative; flex:1 1 auto; min-width:0}\nselect#sb{\n  -webkit-appearance:none; appearance:none; width:100%; height:40px;\n  border:0; border-radius:12px; padding:0 26px 0 11px;\n  background:var(--chip); color:var(--ink);\n  font-family:inherit; font-size:calc(13px * var(--fsx)); font-weight:800; letter-spacing:-.02em;\n  cursor:pointer;\n}\n.selectwrap::after{\n  content:\"\"; position:absolute; right:11px; top:50%; width:7px; height:7px;\n  border-right:1.8px solid var(--ink-3); border-bottom:1.8px solid var(--ink-3);\n  transform:translateY(-70%) rotate(45deg); pointer-events:none;\n}\n.floors{display:flex; gap:2px; padding:2px; border-radius:12px; background:var(--seg-bg); flex:none}\n.floors button{\n  border:0; background:transparent; cursor:pointer; font-family:inherit;\n  padding:6px 8px 7px; border-radius:10px; color:var(--ink-2);\n  font-size:calc(10.5px * var(--fsx)); font-weight:800; letter-spacing:-.02em;\n  line-height:1.05; transition:background .2s, color .2s; text-align:center;\n}\n.floors button small{\n  display:block; font-size:calc(8px * var(--fsx)); font-weight:700;\n  opacity:.7; margin-top:1px;\n}\n.floors button[aria-pressed=\"true\"]{background:var(--seg-knob); color:var(--ink); box-shadow:var(--shadow-s)}\n:host([data-theme=\"light\"]) .floors button[aria-pressed=\"true\"]{background:#fff}\n\n.verdict{\n  display:flex; align-items:center; gap:9px; margin-top:10px;\n  padding:10px 11px; border-radius:14px;\n  background:var(--slate-soft);\n  transition:background .25s;\n}\n.verdict[data-state=\"sun\"]{background:var(--amber-soft)}\n.verdict[data-state=\"night\"]{background:rgba(90,105,140,.14)}\n.verdict .vi{\n  flex:none; width:34px; height:34px; border-radius:50%; display:grid; place-items:center;\n  font-size:17px; background:rgba(255,255,255,.65); box-shadow:0 1px 3px rgba(16,24,40,.10);\n}\n:host([data-theme=\"dark\"]) .verdict .vi{background:rgba(255,255,255,.10)}\n.verdict .vt{min-width:0; flex:1 1 auto}\n.verdict .vt b{display:block; font-size:calc(13px * var(--fsx)); font-weight:800; letter-spacing:-.03em}\n.verdict .vt span{\n  display:block; font-size:calc(9.5px * var(--fsx)); font-weight:600; color:var(--ink-2);\n  margin-top:2px; letter-spacing:-.015em; word-break:keep-all;\n}\n\n.stats{display:grid; grid-template-columns:1fr 1fr; gap:7px; margin-top:8px}\n.stat{\n  padding:9px 10px 10px; border-radius:13px; background:var(--chip);\n  min-width:0;\n}\n.stat b{\n  display:block; font-size:calc(15px * var(--fsx)); font-weight:800; letter-spacing:-.035em;\n  font-variant-numeric:tabular-nums; line-height:1.1;\n}\n.stat span{\n  display:block; font-size:calc(9px * var(--fsx)); font-weight:700; color:var(--ink-3);\n  margin-top:3px; letter-spacing:-.01em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\n}\n\n/* ── 표 ────────────────────────────────────────────────── */\n.tbl{width:100%; border-collapse:collapse; margin-top:8px; font-variant-numeric:tabular-nums}\n.tbl th,.tbl td{\n  padding:6px 4px; text-align:right; font-size:calc(11px * var(--fsx));\n  letter-spacing:-.02em;\n}\n.tbl th{\n  font-size:calc(9px * var(--fsx)); font-weight:800; color:var(--ink-3);\n  border-bottom:.5px solid var(--line); padding-bottom:7px;\n}\n.tbl th:first-child,.tbl td:first-child{text-align:left; font-weight:800}\n.tbl td{border-bottom:.5px solid var(--line); font-weight:700; color:var(--ink-2)}\n.tbl tr:last-child td{border-bottom:0}\n.tbl td.hi{color:var(--ink); font-weight:800}\n.tbl .sw{display:inline-block; width:6px; height:6px; border-radius:50%; margin-right:5px; vertical-align:1px}\n.tbl .sw.w{background:#6FA8DC}\n.tbl .sw.e{background:#9BC08A}\n.tbl .sw.s{background:#F2B45C}\n\n.note{\n  margin:9px 2px 0; font-size:calc(9px * var(--fsx)); line-height:1.5;\n  color:var(--ink-3); letter-spacing:-.01em; word-break:keep-all;\n}\n.foot{\n  margin:2px 4px 0; font-size:calc(8.5px * var(--fsx)); line-height:1.55;\n  color:var(--ink-3); letter-spacing:-.01em; word-break:keep-all;\n}\n.foot b{color:var(--ink-2)}\n/* ── 앱 카드 보정 (v251) ─────────────────────────────────────── */\n:host{display:block;background:none;color:var(--ink);font-family:inherit;\n  -webkit-text-size-adjust:100%;contain:content;}\n:host .wrap{max-width:none;padding:0;gap:10px;}\n:host .viz{height:clamp(286px,42vh,368px);}\n:host(.s3-fs) .viz{height:calc(100dvh - 258px);min-height:320px;}\n:host .foot{margin-bottom:0;}\n:host .notice{margin-top:0;}\n",
  html: "\n\n  <div class=\"notice\">\n    <i class=\"ni\">i</i>\n    <div><b>2026. 08 설계변경안(28쪽) 배치도·규모 기반</b> (검토 중인 변경안 · 인가 과정에서 달라질 수 있음)<br>\n      주동 26개동 · 지상 최고 49층 · 3,824세대 · 기준층 층고 2.9m · 대지 149,683㎡(5-1BL 97,599 / 2BL 26,059 / 3BL 26,025).</div>\n  </div>\n\n  <section class=\"viz\" id=\"viz\">\n    <canvas id=\"cv\" aria-label=\"3D 일조량 시뮬레이터\"></canvas>\n    <div class=\"hud\">\n      <div class=\"hud-t\" id=\"hudTime\">12:00</div>\n      <div class=\"hud-s\"><em id=\"hudSun\">☀</em><span id=\"hudAlt\">고도 31.3° · 남</span></div>\n      <div class=\"hud-x\" id=\"hudShadow\">그림자 최대 225m</div>\n    </div>\n    <div class=\"compass\"><div class=\"dial\" id=\"dial\"><div class=\"n\">N</div><div class=\"nd\"></div><div class=\"s\">S</div><i class=\"sundot\" id=\"sundot\"></i></div></div>\n    <div class=\"views\" id=\"views\">\n      <button data-view=\"all\" aria-pressed=\"true\">전체</button>\n      <button data-view=\"s\" aria-pressed=\"false\">남향</button>\n      <button data-view=\"se\" aria-pressed=\"false\">남동향</button>\n      <button data-view=\"sw\" aria-pressed=\"false\">남서향</button>\n      <button data-view=\"window\" aria-pressed=\"false\">창문</button>\n    </div>\n    <div class=\"drag-hint\" id=\"dragHint\">손가락으로 돌려 보세요</div>\n    <div class=\"vis-badge\">설계변경안 배치도 · 체감용</div>\n  </section>\n\n  <section class=\"panel\">\n    <div class=\"p-lab\">계절 · 남중고도</div>\n    <div class=\"seasons\" id=\"seasons\">\n      <button class=\"season\" data-season=\"winter\" aria-pressed=\"true\"><b>동지</b><i>31.3° · 12.21</i></button>\n      <button class=\"season\" data-season=\"equinox\" aria-pressed=\"false\"><b>춘추분</b><i>54.8° · 9.23</i></button>\n      <button class=\"season\" data-season=\"summer\" aria-pressed=\"false\"><b>하지</b><i>78.2° · 6.21</i></button>\n    </div>\n    <div class=\"sundetail\" id=\"sunDetail\">일출 07:28 · 일몰 17:14 · 낮 9시간 46분</div>\n\n    <div class=\"timebar\">\n      <button class=\"play\" id=\"playBtn\" aria-label=\"하루 해의 이동\">\n        <svg id=\"playIcon\" viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M8 5.2v13.6L19 12z\"/></svg>\n        <em id=\"playTxt\">하루 해의 이동</em>\n      </button>\n      <div class=\"timewrap\">\n        <div class=\"timeline\"><b id=\"timeLabel\">12:00</b><span id=\"sunPhase\">남중 · 고도 31.3°</span></div>\n        <input type=\"range\" id=\"timeRange\" min=\"420\" max=\"1080\" step=\"5\" value=\"720\" aria-label=\"시간대\">\n      </div>\n    </div>\n\n    <div class=\"strip\" id=\"strip\"></div>\n    <div class=\"striplab\"><span>07</span><span></span><span>09</span><span></span><span>11</span><span></span><span>13</span><span></span><span>15</span><span></span><span>17</span><span>18</span></div>\n  </section>\n\n  <section class=\"panel\">\n    <div class=\"p-lab\">블록 · 동 · 층 선택</div>\n    <div class=\"blkbar\" id=\"blkbar\">\n      <button data-blk=\"-1\" aria-pressed=\"true\">전체</button>\n      <button data-blk=\"0\" aria-pressed=\"false\">5-1BL</button>\n      <button data-blk=\"1\" aria-pressed=\"false\">2BL</button>\n      <button data-blk=\"2\" aria-pressed=\"false\">3BL</button>\n    </div>\n    <div class=\"selrow\">\n      <div class=\"selectwrap\"><select id=\"sb\" aria-label=\"동 선택\"></select></div>\n      <div class=\"floors\" id=\"floors\">\n        <button data-floor=\"5\" aria-pressed=\"false\">5<small>저층</small></button>\n        <button data-floor=\"20\" aria-pressed=\"true\">20<small>중층</small></button>\n        <button data-floor=\"40\" aria-pressed=\"false\">40<small>고층</small></button>\n      </div>\n    </div>\n    <div class=\"verdict\" id=\"verdict\" data-state=\"sun\">\n      <div class=\"vi\" id=\"verdictIcon\">☀️</div>\n      <div class=\"vt\"><b id=\"verdictTitle\">햇빛이 들어요</b><span id=\"verdictSub\">동지 12:00 · 남측 거실창 기준</span></div>\n    </div>\n    <div class=\"stats\">\n      <div class=\"stat\"><b id=\"statNow\">3시간 40분</b><span>지금까지 받은 햇빛</span></div>\n      <div class=\"stat\"><b id=\"statDay\">4시간 20분</b><span>동지 하루 일조 시간</span></div>\n    </div>\n  </section>\n\n  <section class=\"panel\">\n    <div class=\"p-lab\" id=\"tblLab\">108동 · 층별 일조 시간</div>\n    <table class=\"tbl\" id=\"tbl\">\n      <thead><tr><th>계절</th><th>5층</th><th>20층</th><th>40층</th></tr></thead>\n      <tbody></tbody>\n    </table>\n    <p class=\"note\">일출~일몰 사이 10분 간격으로 그 동의 전면(향이 더 남쪽인 쪽) 거실창에 해가 닿는 시간을 합산했습니다.\n      앞을 가리는 동의 그림자가 그대로 반영됩니다. 남향에 가까운 창은 해가 높이 뜨는 여름에 직사광이 줄어\n      하지가 동지보다 짧게 나올 수 있습니다(발코니 상부 슬래브·차양은 반영하지 않음).</p>\n  </section>\n\n  <p class=\"foot\">\n    <b>2026. 08 설계변경안(28쪽) 배치도·규모 기반</b> (검토 중인 변경안 · 인가 과정에서 달라질 수 있음)<br>\n    <b>자료</b> 동 배치·동 번호·동별 층수·층고(2.9m)·대지면적: 서금사재정비촉진5구역 설계변경안(2026.08, 28쪽) 배치도 및 설계개요 ·\n    비교 기준: 금정구 고시 제2024-113호(사업시행인가) ·\n    태양 위치: 부산 35.216°N 129.097°E, NOAA 태양 계산식(남중고도 동지 31.3°·춘추분 54.8°·하지 78.1°) ·\n    도면 축척을 주석 위치로 환산해 배치했고, 동 간 세부 치수·발코니 슬래브·차양·주변 건물 높이는 반영하지 않았습니다.\n  </p>\n",
  run: function (R) {
(function(){
"use strict";

/* ── 상수 ─────────────────────────────────────────────── */
var LAT=35.2163, LNG=129.0970, TZ=9;
var FLOOR_H=2.9;   /* 2026.08 설계변경안: 기준층 층고 3M → 2.9M */
var ROOF_H=2.0;   /* 옥탑·지붕 파라펫 */
var S={season:"winter", t:720, play:false, yaw:148, pitch:46, dist:1400,
       yawT:148, pitchT:46, distT:1400, theme:"light", sel:3, floor:20,
       view:"all", mode:"plan", wyaw:180, wpitch:12, wyawT:180, wpitchT:12,
       dirty:true, lastT:0, blk:-1, tx:0, tz:0, txT:0, tzT:0};

var SEASONS={
  winter:{label:"동지", m:12, d:21, noonAlt:31.3, noonT:"12:21"},
  equinox:{label:"춘추분", m:9, d:23, noonAlt:54.8, noonT:"12:15"},
  summer:{label:"하지", m:6, d:21, noonAlt:78.2, noonT:"12:24"}
};

/* ── 팔레트 ───────────────────────────────────────────── */
var PAL={
  light:{
    skyTop:[152,197,240], skyMid:[205,229,251], skyWarm:[255,235,206], horizon:[241,246,247],
    ground:[216,220,210], ground2:[203,209,199], site:[246,247,241], siteEdge:[196,206,199],
    paving:[252,252,248], grass:[199,221,188], road:[255,255,255], roadEdge:[216,223,227],
    water:[196,224,245],
    win:[176,196,216], roof:[184,199,217], shade:[122,143,173], lit:[255,255,255],
    edge:[30,44,68,0.42], shadow:[24,44,82,0.38],
    neighbor:[184,192,203], neighborTop:[199,207,217], neighborSide:[173,182,194],
    night:[10,16,30]
  },
  dark:{
    skyTop:[6,11,22], skyMid:[12,22,42], skyWarm:[48,33,24], horizon:[22,30,44],
    ground:[17,22,28], ground2:[13,17,22], site:[40,46,56], siteEdge:[58,66,80],
    paving:[50,57,68], grass:[30,48,40], road:[56,63,76], roadEdge:[62,70,84],
    water:[24,44,66],
    win:[18,26,40], roof:[66,75,88], shade:[32,39,50], lit:[172,178,188],
    edge:[0,0,0,0.55], shadow:[0,0,0,0.38],
    neighbor:[34,40,50], neighborTop:[44,51,62], neighborSide:[28,34,43],
    night:[4,7,14]
  }
};
function C(key){ var p=PAL[S.theme]; var v=p[key]; return v; }
function rgba(c,a){ return "rgba("+c[0]+","+c[1]+","+c[2]+","+(a===undefined?1:a)+")"; }
function mix(a,b,t){
  return [Math.round(a[0]+(b[0]-a[0])*t), Math.round(a[1]+(b[1]-a[1])*t), Math.round(a[2]+(b[2]-a[2])*t)];
}
function clamp(v,a,b){ return v<a?a:(v>b?b:v); }
function rad(d){ return d*Math.PI/180; }

/* ── 태양 위치 (NOAA) ─────────────────────────────────── */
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
  az=(az+360)%360;
  return {alt:alt, az:az, dec:dec};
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
function dur(m){
  var h=Math.floor(m/60), mm=Math.round(m%60);
  if(mm===60){h++;mm=0;}
  if(h<=0) return mm+"분";
  return (mm?h+"시간 "+mm+"분":h+"시간");
}
var DIRS=[[0,"북"],[22.5,"북북동"],[45,"북동"],[67.5,"동북동"],[90,"동"],[112.5,"동남동"],
 [135,"남동"],[157.5,"남남동"],[180,"남"],[202.5,"남남서"],[225,"남서"],[247.5,"서남서"],
 [270,"서"],[292.5,"서북서"],[315,"북서"],[337.5,"북북서"]];
function dirName(az){
  var i=Math.round(((az%360)+360)%360/22.5)%16;
  return DIRS[i][1];
}

/* ── 단지 데이터 (2026.08 설계변경안 28쪽 배치도) ──────────
   블록: 5-1BL(101~116동) · 2BL(201~205동) · 3BL(301~305동)
   좌표: 배치도 주석(동별 층수 원)의 위치를 축척 환산, 북쪽 20° 회전 보정
   ────────────────────────────────────────────────────── */
var BLOCKS=[
  {id:0, name:"5-1BL", x:0,   z:0,   rot:25, L:560, W:272, C:30, area:97599, xl:"서동 557-16 일원"},
  {id:1, name:"2BL",   x:383, z:179, rot:25, L:245, W:213, C:26, area:26059, xl:"서동 302-334 일원"},
  {id:2, name:"3BL",   x:652, z:305, rot:25, L:355, W:190, C:24, area:26025, xl:"서동 297-111 일원"}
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

var B=[];   /* 동별 날개(매스) — 그림자·렌더 */
(function(){
  for(var i=0;i<BDATA.length;i++){
    var d=BDATA[i];
    B.push({id:B.length, name:d.n+"동", short:d.n, blk:d.blk,
            x:d.x, z:d.z, w:d.w, d:13.5, rot:d.rot, f:d.f,
            H:d.f*FLOOR_H+ROOF_H, front:d.front});
  }
})();
var MAINID={};
var D=[];    /* 동 26개 — 선택·일조 판정 (대표 날개 = 가장 긴 쪽) */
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
    var g2=D[j], m=B[g2.main], sx=0, sz=0;
    for(var q=0;q<g2.wings.length;q++){ sx+=B[g2.wings[q]].x; sz+=B[g2.wings[q]].z; }
    g2.x=sx/g2.wings.length; g2.z=sz/g2.wings.length;
    g2.w=m.w; g2.d=m.d; g2.rot=m.rot; g2.front=m.front; g2.H=m.H;
  }
  D.sort(function(a,b){ return a.blk-b.blk || (parseInt(a.name)-parseInt(b.name)); });
  for(var r=0;r<D.length;r++) D[r].id=r;
  /* 대표 날개 표시 */
  for(var s=0;s<D.length;s++) MAINID[D[s].main]=1;
})();
function dongSel(){ return D[S.sel]; }
function mainBox(){ return B[dongSel().main]; }
function blockOf(b){ return BLOCKS[b.blk]; }
/* 블록 대지 폴리곤(모서리 컷) */
function blockPoly(bk){
  var hl=bk.L/2, hw=bk.W/2, c=bk.C||20;
  var p=[[-hl+c,-hw],[hl-c,-hw],[hl,-hw+c],[hl,hw-c],[hl-c,hw],[-hl+c,hw],[-hl,hw-c],[-hl,-hw+c]];
  var th=rad(bk.rot), cs=Math.cos(th), sn=Math.sin(th);
  return p.map(function(v){ return [bk.x+v[0]*cs-v[1]*sn, bk.z+v[0]*sn+v[1]*cs]; });
}
var SITE_POLY=blockPoly(BLOCKS[0]);           /* 호환용(첫 블록) */
function polyArea(p){ var a=0; for(var i=0;i<p.length;i++){var q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1];} return Math.abs(a)/2; }
var SITE_AREA=(function(){ var t=0; for(var i=0;i<BLOCKS.length;i++) t+=BLOCKS[i].area; return t; })();
var SITE_POLY_AREA=(function(){ var t=0; for(var i=0;i<BLOCKS.length;i++) t+=polyArea(blockPoly(BLOCKS[i])); return Math.round(t); })();
function inBlock(bk, x, z, pad){
  var th=rad(-bk.rot), cs=Math.cos(th), sn=Math.sin(th);
  var lx=(x-bk.x)*cs-(z-bk.z)*sn, lz=(x-bk.x)*sn+(z-bk.z)*cs;
  return Math.abs(lx)<bk.L/2+(pad||0) && Math.abs(lz)<bk.W/2+(pad||0);
}
function nearAnyBlock(x,z,pad){ for(var i=0;i<BLOCKS.length;i++){ if(inBlock(BLOCKS[i],x,z,pad)) return true; } return false; }

function corners(b){
  var c=Math.cos(rad(b.rot)), s=Math.sin(rad(b.rot)), hw=b.w/2, hd=b.d/2;
  return [[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(function(p){
    return [b.x+p[0]*c-p[1]*s, b.z+p[0]*s+p[1]*c];
  });
}

/* ── 주변 블록(맥락) ──────────────────────────────────── */
var NB=(function(){
  var seed=20261208, out=[];
  function rnd(){ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; }
  /* 단지 바로 앞뒤 근경 블록 */
  for(var i=0;i<420;i++){
    var bx=(rnd()*2-1)*760, bz=(rnd()*2-1)*520;
    if(nearAnyBlock(bx,bz,42)) continue;
    out.push({x:bx,z:bz,w:16+rnd()*30,d:13+rnd()*22,h:9+rnd()*22,rot:(rnd()*24-12)});
  }
  /* 바깥 원경 */
  for(var i2=0;i2<520;i2++){
    var ang=rnd()*Math.PI*2, rr=560+rnd()*900;
    var x=Math.cos(ang)*rr, z=Math.sin(ang)*rr*0.72+140;
    if(nearAnyBlock(x,z,50)) continue;
    var w=14+rnd()*26, d=12+rnd()*20;
    out.push({x:x,z:z,w:w,d:d,h:7+rnd()*22,rot:(rnd()*24-12)});
  }
  return out;
})();
var TREES=(function(){
  var out=[];
  for(var k=0;k<BLOCKS.length;k++){
    var bk=BLOCKS[k], p=blockPoly(bk);
    for(var i=0;i<p.length;i++){
      var a=p[i], b=p[(i+1)%p.length];
      var len=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.max(2,Math.round(len/17));
      var nx=-(b[1]-a[1])/len, nz=(b[0]-a[0])/len;   /* 안쪽 법선 */
      for(var j=1;j<n;j++){
        var t=j/n, px=a[0]+(b[0]-a[0])*t, pz=a[1]+(b[1]-a[1])*t;
        out.push({x:px+nx*10, z:pz+nz*10, r:3.6+((i*7+j*5)%5)*0.5});
      }
    }
  }
  return out;
})();

/* ── 카메라 · 투영 ───────────────────────────────────── */
var cv=R.getElementById("cv"), ctx=cv.getContext("2d");
var VW=0, VH=0, DPR=1, focal=500, cam={x:0,y:0,z:0}, fwd={x:0,y:0,z:1}, rgt={x:1,y:0,z:0}, upv={x:0,y:1,z:0};
var TARGET={x:0,y:18,z:0};
function syncTarget(){ TARGET.x=S.tx; TARGET.z=S.tz; TARGET.y=18; }

function updateCam(){
  if(S.mode==="window"){
    var bw=mainBox(), fw=Math.min(S.floor,bw.f);
    var cr=Math.cos(rad(bw.rot)), sr=Math.sin(rad(bw.rot));
    var nx0=-sr, nz0=cr;
    cam.x=bw.x+nx0*(bw.d/2+1.5);
    cam.y=fw*FLOOR_H+1.35;
    cam.z=bw.z+nz0*(bw.d/2+1.5);
    var wy=rad(S.wyaw), wp=rad(S.wpitch);
    fwd.x=Math.cos(wp)*Math.sin(wy);
    fwd.y=Math.sin(wp);
    fwd.z=-Math.cos(wp)*Math.cos(wy);
  } else {
    syncTarget();
    var y=rad(S.yaw), p=rad(S.pitch);
    cam.x=TARGET.x+S.dist*Math.cos(p)*Math.sin(y);
    cam.y=TARGET.y+S.dist*Math.sin(p);
    cam.z=TARGET.z-S.dist*Math.cos(p)*Math.cos(y);
    var dx=TARGET.x-cam.x, dy=TARGET.y-cam.y, dz=TARGET.z-cam.z;
    var L=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;
    fwd.x=dx/L; fwd.y=dy/L; fwd.z=dz/L;
  }
  /* right = normalize(fwd × worldUp), up = right × fwd */
  rgt.x=fwd.y*0-fwd.z*1; rgt.y=fwd.z*0-fwd.x*0; rgt.z=fwd.x*1-fwd.y*0;
  var rl=Math.sqrt(rgt.x*rgt.x+rgt.y*rgt.y+rgt.z*rgt.z)||1;
  rgt.x/=rl; rgt.y/=rl; rgt.z/=rl;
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
          y:VH/2-(dx*upv.x+dy*upv.y+dz*upv.z)*k, z:zv, k:k};
}
function sunVec(alt,az){
  var a=rad(alt), z=rad(az);
  return {x:Math.cos(a)*Math.sin(z), y:Math.sin(a), z:-Math.cos(a)*Math.cos(z)};
}

/* ── 햇빛 판정 ────────────────────────────────────────── */
function hitBox(px,py,pz,dx,dy,dz,b){
  var c=Math.cos(rad(b.rot)), s=Math.sin(rad(b.rot));
  var rx=px-b.x, rz=pz-b.z;
  var lx=rx*c+rz*s, lz=-rx*s+rz*c;
  var vx=dx*c+dz*s, vz=-dx*s+dz*c;
  var hw=b.w/2+0.4, hd=b.d/2+0.4, hh=b.H+0.4;
  var t0=-1e9, t1=1e9, a,bb;
  if(Math.abs(vx)<1e-7){ if(Math.abs(lx)>hw) return null; }
  else { a=(-hw-lx)/vx; bb=(hw-lx)/vx; if(a>bb){var tmp=a;a=bb;bb=tmp;} t0=Math.max(t0,a); t1=Math.min(t1,bb); }
  if(Math.abs(vz)<1e-7){ if(Math.abs(lz)>hd) return null; }
  else { a=(-hd-lz)/vz; bb=(hd-lz)/vz; if(a>bb){var t2=a;a=bb;bb=t2;} t0=Math.max(t0,a); t1=Math.min(t1,bb); }
  if(Math.abs(dy)<1e-7){ if(py<-0.4||py>hh) return null; }
  else { a=(-0.4-py)/dy; bb=(hh-py)/dy; if(a>bb){var t3=a;a=bb;bb=t3;} t0=Math.max(t0,a); t1=Math.min(t1,bb); }
  if(t1<t0||t1<0.6) return null;
  return Math.max(t0,0.6);
}
/* 세대 창(남측) 지점 */
function unitPoint(b,f){
  var c=Math.cos(rad(b.rot)), s=Math.sin(rad(b.rot));
  var nx=-s, nz=c;                       /* 남측 면 법선 */
  var y=f*FLOOR_H+1.35;
  return {x:b.x+nx*(b.d/2+0.7), y:y, z:b.z+nz*(b.d/2+0.7), nx:nx, nz:nz};
}
function shadeAt(b,f,tmin){
  var sun=sunAt(tmin);
  if(sun.alt<=0.6) return {state:"night", sun:sun, occ:null};
  var p=unitPoint(b,f);
  var d=sunVec(sun.alt,sun.az);
  if(p.nx*d.x+p.nz*d.z<=0.02) return {state:"back", sun:sun, occ:null};
  var best=null,bestT=1e9;
  for(var i=0;i<B.length;i++){
    if(B[i].id===b.id) continue;
    var tt=hitBox(p.x,p.y,p.z,d.x,d.y,d.z,B[i]);
    if(tt!==null&&tt<bestT){ bestT=tt; best=B[i]; }
  }
  return {state:best?"shade":"sun", sun:sun, occ:best, t:tmin};
}
function dayMinutes(b,f){
  var sp=daySpan();
  var lit=0, step=10, start=Math.floor((sp.rise-10)/step)*step, end=Math.ceil((sp.set+10)/step)*step;
  for(var t=start;t<=end;t+=step){ if(shadeAt(b,f,t).state==="sun") lit+=step; }
  return lit;
}
function litUntil(b,f,tmin){
  var sp=daySpan(), lit=0, step=10;
  var start=Math.floor((sp.rise-10)/step)*step;
  for(var t=start;t<tmin;t+=step){ if(shadeAt(b,f,t).state==="sun") lit+=step; }
  return lit;
}

/* ── 렌더 ─────────────────────────────────────────────── */
var LABELS=[];
function drawLabels(){
  /* 가까운 동부터 놓고, 이미 놓인 라벨과 겹치면 건너뛴다 */
  var placed=[];
  for(var i=LABELS.length-1;i>=0;i--){
    var L=LABELS[i];
    if(L.sel) continue;
    if(L.rw<11) continue;
    var fs=clamp(L.rw*0.28,8,13);
    var w=fs*1.9, h=fs+2;
    var hit=false;
    for(var k=0;k<placed.length;k++){
      var P=placed[k];
      if(Math.abs(P.x-L.x)<(P.w+w)/2+1.5 && Math.abs(P.y-L.y)<(P.h+h)/2+1) {hit=true;break;}
    }
    if(hit) continue;
    placed.push({x:L.x,y:L.y,w:w,h:h});
    ctx.font="800 "+fs.toFixed(1)+"px -apple-system,system-ui,sans-serif";
    ctx.textAlign="center"; ctx.textBaseline="middle";
    ctx.fillStyle=S.theme==="light"?"rgba(255,255,255,0.72)":"rgba(0,0,0,0.42)";
    ctx.fillText(L.b.short,L.x+0.5,L.y+0.5);
    ctx.fillStyle=S.theme==="light"?"rgba(52,68,92,0.74)":"rgba(206,218,236,0.66)";
    ctx.fillText(L.b.short,L.x,L.y);
  }
}
function resize(){
  var r=cv.getBoundingClientRect();
  VW=Math.max(1,r.width); VH=Math.max(1,r.height);
  DPR=Math.min(window.devicePixelRatio||1,2.5);
  cv.width=Math.round(VW*DPR); cv.height=Math.round(VH*DPR);
  ctx.setTransform(DPR,0,0,DPR,0,0);
  updateFocal();
}
function updateFocal(){
  /* 가로 화각 고정 → 좁은 화면에서도 단지가 같은 비율로 들어옴 */
  var hf=S.mode==="window"?76:42;
  focal=(VW*0.5)/Math.tan(rad(hf/2));
}
function fog(col,dist){
  var t=clamp((dist-1100)/3200,0,0.38);
  var hz=C("horizon");
  return mix(col,hz,t);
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

function draw(){
  updateCam();
  var sun=sunAt(S.t), sc=skyColors(sun), W=VW, H=VH;
  ctx.clearRect(0,0,W,H);

  /* 지평선 */
  var far=project([cam.x+fwd.x*60000,0,cam.z+fwd.z*60000]);
  var hY=far?far.y:H*0.55;
  hY=clamp(hY,-H*3,H*1.6);

  /* 하늘 */
  if(hY>-1){
    var g=ctx.createLinearGradient(0,Math.max(0,hY-260),0,Math.max(1,hY));
    g.addColorStop(0,rgba(sc.top));
    g.addColorStop(0.62,rgba(sc.mid));
    g.addColorStop(1,rgba(sc.hor));
    ctx.fillStyle=g; ctx.fillRect(0,0,W,Math.min(H,hY+1));
    drawHills(hY,sc);
  }
  /* 땅 */
  drawGround(hY);
  /* 태양 궤적 */
  drawSunPath(sun,S.mode==="window");
  /* 태양 */
  drawSun(sun);
  /* 방위 */
  drawCardinals();
  /* 구역 */
  drawSites(sc);
  /* 그림자 */
  drawShadows(sun);

  /* 건물 · 주변 */
  var list=[],i;
  for(i=0;i<B.length;i++){
    var b=B[i];
    var dx=b.x-cam.x,dz=b.z-cam.z,dy=b.H*0.5-cam.y;
    list.push({k:"b",o:b,d2:dx*dx+dy*dy+dz*dz});
  }
  for(i=0;i<NB.length;i++){
    var n=NB[i];
    var ex=n.x-cam.x,ez=n.z-cam.z,ey=n.h*0.5-cam.y;
    list.push({k:"n",o:n,d2:ex*ex+ey*ey+ez*ez});
  }
  LABELS.length=0;
  list.sort(function(a,b){return b.d2-a.d2;});
  for(i=0;i<list.length;i++){
    if(list[i].k==="b") drawBuilding(list[i].o,sun);
    else drawNeighbor(list[i].o,sun);
  }

  drawLabels();
  /* 선택 표시 */
  if(S.mode!=="window") drawSelection(sun);
  else drawWindowFrame();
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
    ctx.fillStyle=rgba(far,sh?(l===0?0.28:0.5):(l===0?0.35:0.6));
    ctx.fill();
  }
}

function drawGround(hY){
  var top=Math.max(hY,-4);
  var g=ctx.createLinearGradient(0,top,0,VH);
  var near=C("ground"), deep=C("ground2");
  g.addColorStop(0,rgba(mix(deep,C("horizon"),0.55)));
  g.addColorStop(0.22,rgba(deep));
  g.addColorStop(1,rgba(near));
  ctx.fillStyle=g;
  ctx.fillRect(0,top,VW,VH-top);
}

function drawRoads(){
  var w=14, col=rgba(C("road"),S.theme==="light"?0.55:0.42);
  ctx.fillStyle=col;
  var coords=[-900,-640,-430,430,640,900,-380,-140,140,380];
  var i;
  for(i=0;i<coords.length;i++){
    var c=coords[i];
    if(Math.abs(c)<330) continue;
    quad([c-w/2,-1600],[c+w/2,-1600],[c+w/2,1600],[c-w/2,1600],0.3);
  }
  for(i=0;i<5;i++){
    var z=-900+i*380;
    if(Math.abs(z)<150) continue;
    quad([-1600,z-w/2],[1600,z-w/2],[1600,z+w/2],[-1600,z+w/2],0.3);
  }
}
function quad(a,b,c,d,y){
  var p=[project([a[0],y,a[1]]),project([b[0],y,b[1]]),project([c[0],y,c[1]]),project([d[0],y,d[1]])];
  if(!p[0]||!p[1]||!p[2]||!p[3]) return;
  ctx.beginPath();
  ctx.moveTo(p[0].x,p[0].y); ctx.lineTo(p[1].x,p[1].y);
  ctx.lineTo(p[2].x,p[2].y); ctx.lineTo(p[3].x,p[3].y);
  ctx.closePath(); ctx.fill();
}

function drawSunPath(sun,labels){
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
    if(!labels){
      ctx.beginPath(); ctx.arc(p2.x,p2.y,1.5,0,Math.PI*2);
      ctx.fillStyle=S.theme==="light"?"rgba(240,150,40,0.55)":"rgba(255,190,110,0.5)";
      ctx.fill();
      continue;
    }
    /* 시각 배지 (직방 스타일) */
    var isNow=Math.abs(S.t-h*60)<30;
    ctx.beginPath(); ctx.arc(p2.x,p2.y,isNow?5.2:3.4,0,Math.PI*2);
    ctx.fillStyle="#FFD60A"; ctx.fill();
    ctx.strokeStyle="rgba(255,255,255,0.9)"; ctx.lineWidth=1; ctx.stroke();
    if(h%2===0){
      var lab=(h<10?"0":"")+h+":00";
      ctx.font="800 9px -apple-system,system-ui,sans-serif";
      ctx.textAlign="left"; ctx.textBaseline="middle";
      ctx.lineWidth=2.6; ctx.strokeStyle=S.theme==="light"?"rgba(255,255,255,0.92)":"rgba(0,0,0,0.65)";
      ctx.strokeText(lab,p2.x+7,p2.y);
      ctx.fillStyle=S.theme==="light"?"#2A3038":"#E8EDF4";
      ctx.fillText(lab,p2.x+7,p2.y);
    }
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
  var pts=[["북",0,-1],["동",1,0],["남",0,1],["서",-1,0]];
  var R=S.mode==="window"?140:330;
  ctx.font="700 10px -apple-system,system-ui,sans-serif";
  ctx.textAlign="center"; ctx.textBaseline="middle";
  for(var i=0;i<pts.length;i++){
    var pr=project([TARGET.x+pts[i][1]*R,0,TARGET.z+pts[i][2]*R]);
    if(!pr||pr.z<40) continue;
    if(pr.y>VH-46||pr.y<4) continue;
    var south=pts[i][0]==="남";
    ctx.fillStyle=south?(S.theme==="light"?"rgba(228,116,20,0.85)":"rgba(255,180,90,0.85)")
      :(S.theme==="light"?"rgba(64,84,112,0.42)":"rgba(180,200,225,0.42)");
    ctx.fillText(pts[i][0],pr.x,pr.y);
  }
}

function polyPath(poly,y){
  var first=true, ok=false;
  for(var i=0;i<poly.length;i++){
    var pr=project([poly[i][0],y,poly[i][1]]);
    if(!pr){ first=true; continue; }
    if(first){ ctx.moveTo(pr.x,pr.y); first=false; ok=true; } else ctx.lineTo(pr.x,pr.y);
  }
  ctx.closePath();
  return ok;
}

function drawSites(sc){
  var i,pr,k;
  for(k=0;k<BLOCKS.length;k++){
    var bk=BLOCKS[k], poly=blockPoly(bk);
    /* 구역 둘레 도로 */
    var p0=project([poly[0][0],0.4,poly[0][1]]);
    if(p0){
      ctx.beginPath(); polyPath(poly,0.4);
      ctx.lineWidth=Math.max(6,p0.k*16);
      ctx.strokeStyle=rgba(C("road"),S.theme==="light"?0.8:0.45);
      ctx.lineJoin="round"; ctx.stroke();
      ctx.lineWidth=Math.max(1,p0.k*1.2);
      ctx.strokeStyle=S.theme==="light"?"rgba(196,203,209,0.45)":"rgba(0,0,0,0.3)";
      ctx.stroke();
    }
    /* 바닥 그림자 림 */
    ctx.beginPath(); polyPath(poly,0.02);
    ctx.fillStyle=rgba(C("ground2"),0.8); ctx.fill();

    /* 슬래브 */
    ctx.beginPath(); polyPath(poly,2.4);
    var g=ctx.createLinearGradient(0,VH*0.25,0,VH);
    g.addColorStop(0,rgba(C("site")));
    g.addColorStop(1,rgba(mix(C("site"),C("paving"),0.65)));
    ctx.fillStyle=g; ctx.fill();
    ctx.strokeStyle=S.theme==="light"?"rgba(255,255,255,0.9)":"rgba(255,255,255,0.12)";
    ctx.lineWidth=1; ctx.stroke();

    /* 조경 띠 (블록 안쪽 띠) */
    ctx.beginPath();
    var inner=poly.map(function(p){ return [bk.x+(p[0]-bk.x)*0.965, bk.z+(p[1]-bk.z)*0.80]; });
    polyPath(inner,2.6);
    ctx.fillStyle=rgba(C("grass"),S.theme==="light"?0.7:0.5); ctx.fill();

    /* 블록 이름 */
    var bc=project([bk.x,3.2,bk.z]);
    if(bc){
      var fs2=clamp(bc.k*46,9,22);
      ctx.save();
      ctx.font="800 "+fs2.toFixed(1)+"px -apple-system,system-ui,sans-serif";
      ctx.textAlign="center"; ctx.textBaseline="middle";
      ctx.fillStyle=S.theme==="light"?"rgba(38,66,104,0.55)":"rgba(196,214,238,0.42)";
      ctx.fillText(bk.name,bc.x,bc.y);
      ctx.restore();
    }

    /* 테두리 (블록 경계) */
    ctx.beginPath(); polyPath(poly,2.5);
    ctx.setLineDash([8,7]);
    ctx.lineWidth=1.4;
    ctx.strokeStyle=S.theme==="light"?"rgba(0,122,255,0.30)":"rgba(10,132,255,0.45)";
    ctx.stroke(); ctx.setLineDash([]);
  }

  /* 나무 */
  for(i=0;i<TREES.length;i++){
    var tr=TREES[i];
    pr=project([tr.x,2.6,tr.z]);
    if(!pr) continue;
    var rr=pr.k*tr.r;
    if(rr<0.55) continue;
    ctx.beginPath(); ctx.arc(pr.x,pr.y-rr*0.75,rr,0,Math.PI*2);
    ctx.fillStyle=S.theme==="light"?"rgba(132,178,124,0.92)":"rgba(52,100,78,0.9)";
    ctx.fill();
  }
}

function shadowPolys(sun){
  var out=[];
  if(sun.alt<=1.4) return out;
  var v=sunVec(sun.alt,sun.az);
  for(var i=0;i<B.length;i++){
    var b=B[i], cs=corners(b), pts=[];
    for(var j=0;j<4;j++) pts.push([cs[j][0],cs[j][1]]);
    var tTop=b.H/v.y;
    if(tTop>1400) tTop=1400;
    for(var k=0;k<4;k++) pts.push([cs[k][0]-v.x*tTop, cs[k][1]-v.z*tTop]);
    out.push(hull(pts));
  }
  return out;
}
function hull(pts){
  var p=pts.slice().sort(function(a,b){return a[0]-b[0]||a[1]-b[1];});
  var cross=function(o,a,b){return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);};
  var lo=[],up=[];
  for(var i=0;i<p.length;i++){ while(lo.length>=2&&cross(lo[lo.length-2],lo[lo.length-1],p[i])<=0)lo.pop(); lo.push(p[i]); }
  for(var j=p.length-1;j>=0;j--){ while(up.length>=2&&cross(up[up.length-2],up[up.length-1],p[j])<=0)up.pop(); up.push(p[j]); }
  lo.pop(); up.pop();
  return lo.concat(up);
}
function drawShadows(sun){
  var polys=shadowPolys(sun);
  if(!polys.length) return;
  var path=new Path2D(), any=false;
  for(var i=0;i<polys.length;i++){
    var poly=polys[i], first=true;
    for(var j=0;j<poly.length;j++){
      var pr=project([poly[j][0],2.6,poly[j][1]]);
      if(!pr){ first=true; continue; }
      if(first){ path.moveTo(pr.x,pr.y); first=false; any=true; } else path.lineTo(pr.x,pr.y);
    }
    if(!first) path.closePath();
  }
  if(!any) return;
  ctx.save();
  ctx.fillStyle=rgba(C("shadow"),S.theme==="light"?0.21:0.44);
  ctx.shadowColor=rgba(C("shadow"),0.22);
  ctx.shadowBlur=S.mode==="window"?5:14;
  ctx.fill(path);
  ctx.restore();
}

function faceTone(sun,nx,ny,nz,occluded){
  var d=sunVec(Math.max(sun.alt,0),sun.az);
  var nd=Math.max(0,nx*d.x+ny*d.y+nz*d.z);
  var litT=sun.alt<=1?0:Math.pow(nd,0.75);
  var base=mix(C("shade"),C("lit"),litT);
  if(S.theme==="light") base=mix(base,[255,252,243],litT*0.45);
  if(occluded) base=mix(base,C("shade"),0.45);
  return base;
}

function drawBuilding(b,sun){
  var cs=corners(b), H=b.H;
  var dim=(S.blk>=0 && b.blk!==S.blk && b.id!==mainBox().id);
  ctx.save();
  if(dim) ctx.globalAlpha=0.34;
  var sd=sunVec(Math.max(sun.alt,0),sun.az);
  var occluded=false;
  if(sun.alt>1){
    for(var i=0;i<B.length;i++){
      if(B[i].id===b.id) continue;
      if(hitBox(b.x,H*0.55,b.z,sd.x,sd.y,sd.z,B[i])!==null){occluded=true;break;}
    }
  }
  /* 접지 그림자 */
  ctx.save();
  ctx.beginPath();
  var bp=true;
  for(var ci=0;ci<4;ci++){
    var cpr=project([cs[ci][0],2.5,cs[ci][1]]);
    if(!cpr){bp=false;break;}
    if(ci===0) ctx.moveTo(cpr.x,cpr.y); else ctx.lineTo(cpr.x,cpr.y);
  }
  if(bp){
    ctx.closePath();
    ctx.fillStyle=S.theme==="light"?"rgba(40,60,95,0.13)":"rgba(0,0,0,0.42)";
    ctx.shadowColor=S.theme==="light"?"rgba(40,60,95,0.18)":"rgba(0,0,0,0.5)";
    ctx.shadowBlur=7;
    ctx.fill();
  }
  ctx.restore();
  var faces=[],f;
  for(f=0;f<4;f++){
    var p0=cs[f], p1=cs[(f+1)%4];
    var mx=(p0[0]+p1[0])/2, mz=(p0[1]+p1[1])/2;
    var nx=mx-b.x, nz=mz-b.z, nl=Math.sqrt(nx*nx+nz*nz)||1; nx/=nl; nz/=nl;
    if((cam.x-mx)*nx+(cam.z-mz)*nz<=0) continue;
    var q=[project([p0[0],2.4,p0[1]]),project([p1[0],2.4,p1[1]]),project([p1[0],H,p1[1]]),project([p0[0],H,p0[1]])];
    if(!q[0]||!q[1]||!q[2]||!q[3]) continue;
    faces.push({q:q,n:[nx,0,nz],p0:p0,p1:p1});
  }
  var rq=[project([cs[0][0],H,cs[0][1]]),project([cs[1][0],H,cs[1][1]]),
          project([cs[2][0],H,cs[2][1]]),project([cs[3][0],H,cs[3][1]])];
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
    var hgt=y1-y0, wid=Math.abs(F.q[1].x-F.q[0].x);
    if(hgt>30&&wid>13){
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(F.q[0].x,F.q[0].y); ctx.lineTo(F.q[1].x,F.q[1].y);
      ctx.lineTo(F.q[2].x,F.q[2].y); ctx.lineTo(F.q[3].x,F.q[3].y);
      ctx.closePath(); ctx.clip();
      var step=Math.max(2,Math.round(b.f/Math.max(5,hgt/8)));
      ctx.strokeStyle=S.theme==="light"?"rgba(104,130,164,0.28)":"rgba(150,175,205,0.15)";
      ctx.lineWidth=0.7;
      for(var fl=step;fl<b.f;fl+=step){
        var yy=fl*FLOOR_H;
        var a1=project([F.p0[0],yy,F.p0[1]]), a2=project([F.p1[0],yy,F.p1[1]]);
        if(!a1||!a2) continue;
        ctx.beginPath(); ctx.moveTo(a1.x,a1.y); ctx.lineTo(a2.x,a2.y); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.strokeStyle="rgba("+C("edge")[0]+","+C("edge")[1]+","+C("edge")[2]+","+C("edge")[3]+")";
    ctx.lineWidth=0.8; ctx.stroke();
    /* 햇빛 받는 모서리 하이라이트 */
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
      for(var rj=0;rj<B.length;rj++){
        if(B[rj].id===b.id) continue;
        if(hitBox(b.x,H+0.3,b.z,sd.x,sd.y,sd.z,B[rj])!==null){roofOcc=true;break;}
      }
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
    var isSel=(b.id===S.sel)&&S.mode!=="window";
    if(MAINID[b.id]) LABELS.push({x:cxp,y:cyp,rw:rw,b:b,sel:isSel});
    /* 옥상 코어 */
    var cw=0.34, ch=0.30;
    var core=[project([b.x-b.w*cw/2,H+0.4,b.z-b.d*ch/2]),project([b.x+b.w*cw/2,H+0.4,b.z-b.d*ch/2]),
              project([b.x+b.w*cw/2,H+0.4,b.z+b.d*ch/2]),project([b.x-b.w*cw/2,H+0.4,b.z+b.d*ch/2])];
    if(core[0]&&core[1]&&core[2]&&core[3]&&rw>16){
      ctx.beginPath();
      ctx.moveTo(core[0].x,core[0].y); ctx.lineTo(core[1].x,core[1].y);
      ctx.lineTo(core[2].x,core[2].y); ctx.lineTo(core[3].x,core[3].y); ctx.closePath();
      ctx.fillStyle=S.theme==="light"?"rgba(168,182,199,0.55)":"rgba(24,30,40,0.6)";
      ctx.fill();
    }
  }
  /* 선택 동 외곽선 */
  if(b.id===S.sel&&S.mode!=="window"){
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
  var t=clamp((dist-160)/900,0,0.62);
  return mix(col,C("horizon"),t);
}
function drawNeighbor(n,sun){
  var b={x:n.x,z:n.z,w:n.w,d:n.d,H:n.h,rot:n.rot};
  var cs=corners(b), H=b.H, dist=Math.hypot(n.x-cam.x,n.z-cam.z);
  var faces=[];
  for(var f=0;f<4;f++){
    var p0=cs[f], p1=cs[(f+1)%4];
    var mx=(p0[0]+p1[0])/2, mz=(p0[1]+p1[1])/2;
    var nx=mx-n.x, nz=mz-n.z, nl=Math.sqrt(nx*nx+nz*nz)||1; nx/=nl; nz/=nl;
    if((cam.x-mx)*nx+(cam.z-mz)*nz<=0) continue;
    var q=[project([p0[0],0,p0[1]]),project([p1[0],0,p1[1]]),project([p1[0],H,p1[1]]),project([p0[0],H,p0[1]])];
    if(!q[0]||!q[1]||!q[2]||!q[3]) continue;
    faces.push({q:q,n:[nx,0,nz]});
  }
  var sd=sunVec(Math.max(sun.alt,0),sun.az);
  for(var k=0;k<faces.length;k++){
    var F=faces[k];
    var nd=Math.max(0,F.n[0]*sd.x+F.n[2]*sd.z);
    var col=mix(C("neighborSide"),C("neighbor"),nd*0.75);
    col=nfog(col,dist);
    ctx.beginPath();
    ctx.moveTo(F.q[0].x,F.q[0].y); ctx.lineTo(F.q[1].x,F.q[1].y);
    ctx.lineTo(F.q[2].x,F.q[2].y); ctx.lineTo(F.q[3].x,F.q[3].y); ctx.closePath();
    ctx.fillStyle=rgba(col,0.95); ctx.fill();
    ctx.strokeStyle=S.theme==="light"?"rgba(255,255,255,0.22)":"rgba(0,0,0,0.25)";
    ctx.lineWidth=0.5; ctx.stroke();
  }
  var rq=[project([cs[0][0],H,cs[0][1]]),project([cs[1][0],H,cs[1][1]]),
          project([cs[2][0],H,cs[2][1]]),project([cs[3][0],H,cs[3][1]])];
  if(rq[0]&&rq[1]&&rq[2]&&rq[3]){
    ctx.beginPath();
    ctx.moveTo(rq[0].x,rq[0].y); ctx.lineTo(rq[1].x,rq[1].y);
    ctx.lineTo(rq[2].x,rq[2].y); ctx.lineTo(rq[3].x,rq[3].y); ctx.closePath();
    ctx.fillStyle=rgba(nfog(C("neighborTop"),dist)); ctx.fill();
  }
}

function drawWindowFrame(){
  var b=mainBox(), f=Math.min(S.floor,b.f);
  var wall=S.theme==="light"?"rgba(232,230,224,":"rgba(16,18,22,";
  var t=13, sd=20, bt=34;
  ctx.save();
  ctx.fillStyle=wall+"0.97)";
  ctx.fillRect(0,0,VW,t); ctx.fillRect(0,VH-bt,VW,bt);
  ctx.fillRect(0,0,sd,VH); ctx.fillRect(VW-sd,0,sd,VH);
  /* 안쪽 그림자 */
  var ig=ctx.createLinearGradient(0,t,0,t+26);
  ig.addColorStop(0,"rgba(20,28,40,0.20)"); ig.addColorStop(1,"rgba(20,28,40,0)");
  ctx.fillStyle=ig; ctx.fillRect(sd,t,VW-2*sd,26);
  var ig2=ctx.createLinearGradient(0,0,sd+18,0);
  ig2.addColorStop(0,"rgba(20,28,40,0.16)"); ig2.addColorStop(1,"rgba(20,28,40,0)");
  ctx.fillStyle=ig2; ctx.fillRect(0,t,sd+18,VH-t-bt);
  var ig3=ctx.createLinearGradient(VW,0,VW-sd-18,0);
  ig3.addColorStop(0,"rgba(20,28,40,0.16)"); ig3.addColorStop(1,"rgba(20,28,40,0)");
  ctx.fillStyle=ig3; ctx.fillRect(VW-sd-18,t,sd+18,VH-t-bt);
  /* 창틀 하이라이트 */
  ctx.strokeStyle=S.theme==="light"?"rgba(255,255,255,0.85)":"rgba(255,255,255,0.14)";
  ctx.lineWidth=1.5;
  ctx.strokeRect(sd-0.75,t-0.75,VW-2*sd+1.5,VH-t-bt+1.5);
  ctx.beginPath();
  ctx.moveTo(sd,VH-bt+1); ctx.lineTo(VW-sd,VH-bt+1);
  ctx.strokeStyle=S.theme==="light"?"rgba(255,255,255,0.95)":"rgba(255,255,255,0.2)";
  ctx.lineWidth=2.5; ctx.stroke();
  /* 방 이름 */
  var lab=BLOCKS[b.blk].name+" "+b.name+" "+f+"층 · "+dirName(b.front)+" 창";
  ctx.font="800 10px -apple-system,system-ui,sans-serif";
  var tw=ctx.measureText(lab).width;
  var ly=t+8;
  ctx.fillStyle=S.theme==="light"?"rgba(255,255,255,0.92)":"rgba(30,34,42,0.86)";
  roundRect(ctx,VW/2-tw/2-9,ly,tw+18,19,7); ctx.fill();
  ctx.fillStyle=S.theme==="light"?"#4A5058":"#DDE3EC";
  ctx.textAlign="center"; ctx.textBaseline="middle";
  ctx.fillText(lab,VW/2,ly+9.5);
  ctx.restore();
}
function drawSelection(sun){
  var b=mainBox(), f=Math.min(S.floor,b.f);
  var p=unitPoint(b,f);
  var base=project([p.x,2.6,p.z]);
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
    var v=sunVec(sun.alt,sun.az), t=p.y/v.y;
    var sp=project([p.x-v.x*t,2.6,p.z-v.z*t]);
    if(sp&&t<2000){
      ctx.setLineDash([2,5]); ctx.lineWidth=1;
      ctx.strokeStyle="rgba(255,59,48,0.3)";
      ctx.beginPath(); ctx.moveTo(top.x,top.y); ctx.lineTo(sp.x,sp.y); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(sp.x,sp.y,2.6,0,Math.PI*2);
      ctx.fillStyle="rgba(255,59,48,0.72)"; ctx.fill();
    }
  }
  var label=b.short+"동 · "+f+"층";
  ctx.font="800 10px -apple-system,system-ui,sans-serif";
  var tw=ctx.measureText(label).width;
  var lx=clamp(top.x,VW*0.16,VW*0.84), ly=Math.max(top.y-24,14);
  ctx.fillStyle=S.theme==="light"?"rgba(255,255,255,0.96)":"rgba(30,32,38,0.94)";
  roundRect(ctx,lx-tw/2-7,ly-10,tw+14,19,6); ctx.fill();
  ctx.fillStyle=col;
  ctx.textAlign="center"; ctx.textBaseline="middle";
  ctx.fillText(label,lx,ly-0.5);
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

/* ── UI 갱신 ─────────────────────────────────────────── */
var el={
  hudTime:R.getElementById("hudTime"),
  hudAlt:R.getElementById("hudAlt"),
  hudSun:R.getElementById("hudSun"),
  hudShadow:R.getElementById("hudShadow"),
  timeLabel:R.getElementById("timeLabel"),
  sunPhase:R.getElementById("sunPhase"),
  verdict:R.getElementById("verdict"),
  verdictIcon:R.getElementById("verdictIcon"),
  verdictTitle:R.getElementById("verdictTitle"),
  verdictSub:R.getElementById("verdictSub"),
  statNow:R.getElementById("statNow"),
  statDay:R.getElementById("statDay"),
  tblLab:R.getElementById("tblLab"),
  tbl:R.querySelector("#tbl tbody"),
  dial:R.getElementById("dial"),
  strip:R.getElementById("strip"),
  sb:R.getElementById("sb"),
  timeRange:R.getElementById("timeRange"),
  sunDetail:R.getElementById("sunDetail"),
  dragHint:R.getElementById("dragHint"),
  sundot:R.getElementById("sundot"),
  viz:R.getElementById("viz")
};

function buildSelect(){
  var html="";
  for(var i=0;i<D.length;i++){
    if(S.blk>=0 && D[i].blk!==S.blk) continue;
    html+='<option value="'+i+'">'+D[i].name+' · '+BLOCKS[D[i].blk].name+' · 최고 '+D[i].f+'층</option>';
  }
  el.sb.innerHTML=html;
  el.sb.value=String(S.sel);
}
function blkCenter(k){
  if(k<0){
    var x=0,z=0; for(var i=0;i<BLOCKS.length;i++){ x+=BLOCKS[i].x; z+=BLOCKS[i].z; }
    return {x:x/BLOCKS.length, z:z/BLOCKS.length};
  }
  return {x:BLOCKS[k].x, z:BLOCKS[k].z};
}
function focusBlock(k,instant){
  var c=blkCenter(k);
  S.txT=c.x; S.tzT=c.z;
  var d = k<0 ? 1400 : Math.round(Math.max(BLOCKS[k].L,BLOCKS[k].W)*1.95+230);
  S.distT=d;
  if(instant){ S.tx=c.x; S.tz=c.z; S.dist=d; }
  S.dirty=true;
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
  focusBlock(k);
  var map={all:[148,46],s:[180,36],se:[141,40],sw:[212,40]};
  var m=map[S.view]||map.all;
  S.yawT=m[0]; S.pitchT=m[1]; S.yaw=m[0]; S.pitch=m[1];
  if(S.mode==="window") windowBase();
  S.dirty=true; updateUI(); draw();
}
function buildStrip(){
  var h="";
  for(var i=0;i<12;i++) h+='<button data-h="'+(7+i)+'" aria-label="'+(7+i)+'시"></button>';
  el.strip.innerHTML=h;
}

var cache={};
function statsFor(b){
  if(cache[b.id]) return cache[b.id];
  var r={winter:{},equinox:{},summer:{}};
  var keep=S.season;
  ["winter","equinox","summer"].forEach(function(sn){
    S.season=sn;
    var memo={};
    [5,20,40].forEach(function(f){
      var ff=Math.min(f,b.f);
      if(memo[ff]===undefined) memo[ff]=dayMinutes(b,ff);
      r[sn][f]=memo[ff];
    });
    if(memo[b.f]===undefined) memo[b.f]=dayMinutes(b,b.f);
    r[sn][b.f]=memo[b.f];
  });
  S.season=keep;
  cache[b.id]=r;
  return r;
}

function updateUI(){
  var sun=sunAt(S.t), b=mainBox(), f=Math.min(S.floor,b.f);
  var sp=daySpan();
  el.hudTime.textContent=hhmm(S.t);
  el.hudAlt.textContent="고도 "+sun.alt.toFixed(1)+"° · "+dirName(sun.az)+" "+(sun.alt>0?"":"(지평선 아래)");
  el.hudSun.textContent=sun.alt>0.6? "☀":"☾";
  var maxH=Math.max.apply(null,B.map(function(x){return x.H;}));
  var shl=sun.alt>1? Math.round(maxH/Math.tan(rad(sun.alt))) : 0;
  el.hudShadow.textContent = sun.alt>6 ? ("그림자 최대 "+shl.toLocaleString()+"m")
    : (sun.alt>1 ? "해가 낮아 그림자가 매우 길어요" : "해가 진 시간");

  el.sunDetail.innerHTML='<b>☀</b> 일출 '+hhmm(sp.rise,1)+' · 일몰 '+hhmm(sp.set,1)+' · 낮 '+dur(sp.set-sp.rise);
  el.timeLabel.textContent=hhmm(S.t);
  el.sunPhase.textContent=(Math.abs(S.t-sp.noon)<8?"남중":(S.t<sp.noon?"오전":"오후"))+" · 고도 "+sun.alt.toFixed(1)+"°";

  var v=shadeAt(b,f,S.t);
  var icons={sun:"☀️",shade:"🌥",back:"🌥",night:"🌙"};
  var title={sun:"햇빛이 들어요",shade:"다른 동에 가려져 있어요",back:"해가 반대편이에요",night:"아직 해가 떠 있지 않아요"};
  el.verdict.setAttribute("data-state",v.state==="sun"?"sun":(v.state==="night"?"night":"shade"));
  el.verdictIcon.textContent=icons[v.state];
  el.verdictTitle.textContent=title[v.state];
  var sub=SEASONS[S.season].label+" "+hhmm(S.t)+" · "+BLOCKS[b.blk].name+" "+b.name+" "+f+"층 "+dirName(b.front)+" 거실창";
  if(v.state==="shade"&&v.occ) sub+=" · "+(v.occ.name===b.name?"같은 동 다른 코어":v.occ.name)+" 그림자";
  if(S.floor>b.f) sub+=" · 이 동은 최고 "+b.f+"층";
  el.verdictSub.textContent=sub;

  el.statNow.textContent=dur(litUntil(b,f,S.t));
  var st=statsFor(b);
  el.statDay.textContent=dur(st[S.season][f]);
  el.statDay.nextElementSibling.textContent=SEASONS[S.season].label+" 하루 일조 시간";

  /* 표 */
  el.tblLab.textContent=BLOCKS[b.blk].name+" "+b.name+" · 층별 일조 시간";
  var rows=[["winter","동지","w"],["equinox","춘추분","e"],["summer","하지","s"]];
  var th="";
  rows.forEach(function(r){
    th+="<tr><td><span class='sw "+r[2]+"'></span>"+r[1]+"</td>";
    [5,20,40].forEach(function(ff){
      var val=st[r[0]][Math.min(ff,b.f)];
      var isSel=(Math.min(ff,b.f)===f);
      th+="<td class='"+(isSel?"hi":"")+"'>"+(ff>b.f?"–":dur(val))+"</td>";
    });
    th+="</tr>";
  });
  el.tbl.innerHTML=th;

  /* 스트립 */
  var btns=el.strip.children;
  for(var i=0;i<btns.length;i++){
    var h=7+i, t=h*60+30;
    var s2=shadeAt(b,f,t);
    btns[i].className=(s2.state==="sun"?"on":(s2.state==="night"?"night":""));
    if(Math.floor(S.t/60)===h) btns[i].className+=" now";
  }
  el.dial.style.transform="rotate("+(-(viewAz()-180))+"deg)";
  if(el.sundot){
    var sa=rad(sun.az), rr=12.5;
    el.sundot.style.transform="translate("+(rr*Math.sin(sa)).toFixed(1)+"px,"+(-rr*Math.cos(sa)).toFixed(1)+"px)";
    el.sundot.style.opacity=sun.alt>0?"1":"0.25";
  }
  el.timeRange.value=String(Math.round(S.t/5)*5);
}

/* ── 상호작용 ───────────────────────────────────────── */
function setSeason(sn){
  S.season=sn;
  var bs=R.querySelectorAll("#seasons .season");
  for(var i=0;i<bs.length;i++) bs[i].setAttribute("aria-pressed", bs[i].getAttribute("data-season")===sn?"true":"false");
  /* 계절별 대표 시간: 남중 */
  var sp=daySpan();
  S.t=Math.round(sp.noon/5)*5;
  if(S.mode==="window") windowBase();
  S.dirty=true; updateUI(); draw();
}
function setTime(t){
  S.t=clamp(Math.round(t/5)*5,420,1080);
  if(S.mode==="window"&&!S.wManual) S.wpitchT=clamp(sunAt(S.t).alt*0.72-6,-10,52);
  S.dirty=true; updateUI(); draw();
}
function setView(v){
  S.view=v;
  var bs=R.querySelectorAll("#views button");
  for(var i=0;i<bs.length;i++) bs[i].setAttribute("aria-pressed", bs[i].getAttribute("data-view")===v?"true":"false");
  if(v==="window"){ setMode("window"); return; }
  setMode("plan");
  var map={all:[148,46],s:[180,36],se:[141,40],sw:[212,40]};
  var m=map[v]||map.all;
  S.yawT=m[0]; S.pitchT=m[1];
  S.yaw=m[0]; S.pitch=m[1];
  focusBlock(S.blk,true);
  S.dirty=true;
}
function viewAz(){ return S.mode==="window"? S.wyaw : S.yaw; }
function windowBase(){
  var b=mainBox(), f=Math.min(S.floor,b.f);
  var wy=((180+b.rot)%360+360)%360;
  var alt=sunAt(S.t).alt;
  S.wyaw=wy; S.wyawT=wy; S.wManual=false;
  S.wpitch=clamp(alt*0.72-6,-10,52); S.wpitchT=S.wpitch;
  return {b:b,f:f,alt:alt};
}
function setMode(m){
  if(S.mode===m) return;
  S.mode=m;
  if(m==="window"){
    windowBase();
    el.dragHint.textContent="끌어서 창밖을 둘러보세요";
  }else{
    S.yaw=S.yawT; S.pitch=S.pitchT; S.dist=S.distT;
    el.dragHint.textContent="손가락으로 돌려 보세요";
  }
  el.viz.classList.toggle("win",m==="window");
  updateFocal(); S.dirty=true; updateUI(); draw();
}
function setBuilding(i){
  S.sel=clamp(i,0,D.length-1);
  el.sb.value=String(S.sel);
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
  S.floor=f;
  var bs=R.querySelectorAll("#floors button");
  for(var i=0;i<bs.length;i++) bs[i].setAttribute("aria-pressed", bs[i].getAttribute("data-floor")===String(f)?"true":"false");
  if(S.mode==="window") windowBase();
  S.dirty=true; updateUI(); draw();
}

R.getElementById("blkbar").addEventListener("click",function(e){
  var t=e.target.closest("[data-blk]"); if(!t) return; setBlk(+t.getAttribute("data-blk"));
});
R.getElementById("seasons").addEventListener("click",function(e){
  var t=e.target.closest("[data-season]"); if(!t) return; setSeason(t.getAttribute("data-season"));
});
R.getElementById("views").addEventListener("click",function(e){
  var t=e.target.closest("[data-view]"); if(!t) return; setView(t.getAttribute("data-view"));
});
R.getElementById("floors").addEventListener("click",function(e){
  var t=e.target.closest("[data-floor]"); if(!t) return; setFloor(+t.getAttribute("data-floor"));
});
el.sb.addEventListener("change",function(){ setBuilding(+el.sb.value); });
el.timeRange.addEventListener("input",function(){ S.play=false; updatePlay(); setTime(+el.timeRange.value); });
el.strip.addEventListener("click",function(e){
  var t=e.target.closest("[data-h]"); if(!t) return; S.play=false; updatePlay(); setTime(+t.getAttribute("data-h")*60+30);
});

var playBtn=R.getElementById("playBtn"), playIcon=R.getElementById("playIcon");
function updatePlay(){
  playBtn.classList.toggle("playing",S.play);
  playIcon.innerHTML=S.play?'<rect x="7" y="5" width="3.4" height="14" rx="1.2"/><rect x="13.6" y="5" width="3.4" height="14" rx="1.2"/>'
    :'<path d="M8 5.2v13.6L19 12z"/>';
}
playBtn.addEventListener("click",function(){ S.play=!S.play; updatePlay(); if(S.play) S.lastT=performance.now(); });

/* 테마는 앱(html[data-theme])을 따라간다 — 버튼 없음 */

/* 드래그 */
var drag=null;
cv.addEventListener("pointerdown",function(e){
  cv.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,yaw:S.yaw,pitch:S.pitch,wyaw:S.wyaw,wpitch:S.wpitch,moved:0,t:performance.now()};
  S.play=false; updatePlay();
});
cv.addEventListener("pointermove",function(e){
  if(!drag) return;
  var dx=e.clientX-drag.x, dy=e.clientY-drag.y;
  drag.moved=Math.max(drag.moved,Math.abs(dx)+Math.abs(dy));
  if(S.mode==="window"){
    S.wManual=true;
    S.wyawT=drag.wyaw-dx*0.26;
    S.wpitchT=clamp(drag.wpitch+dy*0.20,-16,74);
    S.wyaw=S.wyawT; S.wpitch=S.wpitchT;
  }else{
    S.yawT=drag.yaw-dx*0.38;
    S.pitchT=clamp(drag.pitch+dy*0.22,6,78);
    S.yaw=S.yawT; S.pitch=S.pitchT;
  }
  if(drag.moved>8){
    el.dragHint.classList.add("off");
    var bs=R.querySelectorAll("#views button");
    for(var i=0;i<bs.length;i++) bs[i].setAttribute("aria-pressed","false");
  }
  S.dirty=true;
});
cv.addEventListener("pointerup",function(e){
  if(!drag) return;
  var wasTap=drag.moved<8&&(performance.now()-drag.t)<500;
  drag=null;
  if(wasTap) pickAt(e.clientX,e.clientY);
});
cv.addEventListener("pointercancel",function(){ drag=null; });

function pickAt(cx,cy){
  var r=cv.getBoundingClientRect(), x=cx-r.left, y=cy-r.top;
  var best=-1,bestD=1e9;
  for(var i=0;i<B.length;i++){
    var b=B[i];
    var pr=project([b.x,b.H*0.6,b.z]);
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

/* ── 애니메이션 ──────────────────────────────────────── */
function tick(now){
  if(R.__visible===false){ requestAnimationFrame(tick); return; }
  var dt=Math.min(64,now-(S.lastT||now)); S.lastT=now;
  var moving=false;
  if(Math.abs(S.yawT-S.yaw)>0.05){ S.yaw+= (S.yawT-S.yaw)*0.18; moving=true; }
  else if(S.yaw!==S.yawT){ S.yaw=S.yawT; moving=true; }
  if(Math.abs(S.pitchT-S.pitch)>0.05){ S.pitch+=(S.pitchT-S.pitch)*0.18; moving=true; }
  else if(S.pitch!==S.pitchT){ S.pitch=S.pitchT; moving=true; }
  if(Math.abs(S.distT-S.dist)>1){ S.dist+=(S.distT-S.dist)*0.14; moving=true; }
  else if(S.dist!==S.distT){ S.dist=S.distT; moving=true; }
  if(Math.abs(S.txT-S.tx)>0.2){ S.tx+=(S.txT-S.tx)*0.16; moving=true; }
  else if(S.tx!==S.txT){ S.tx=S.txT; moving=true; }
  if(Math.abs(S.tzT-S.tz)>0.2){ S.tz+=(S.tzT-S.tz)*0.16; moving=true; }
  else if(S.tz!==S.tzT){ S.tz=S.tzT; moving=true; }
  if(Math.abs(S.wyawT-S.wyaw)>0.05){ S.wyaw+=(S.wyawT-S.wyaw)*0.2; moving=true; }
  else if(S.wyaw!==S.wyawT){ S.wyaw=S.wyawT; moving=true; }
  if(Math.abs(S.wpitchT-S.wpitch)>0.05){ S.wpitch+=(S.wpitchT-S.wpitch)*0.16; moving=true; }
  else if(S.wpitch!==S.wpitchT){ S.wpitch=S.wpitchT; moving=true; }

  if(S.play){
    S.t+=dt*0.0489;         /* 11시간(07~18시)을 약 13.5초에 */
    if(S.t>1080){ S.t=420; }
    if(S.mode==="window"&&!S.wManual) S.wpitchT=clamp(sunAt(S.t).alt*0.72-6,-10,52);
    updateUI(); draw(); moving=false;
  } else if(moving||S.dirty){
    draw();
    if(moving) el.dial.style.transform="rotate("+(-(viewAz()-180))+"deg)";
  }
  S.dirty=false;
  requestAnimationFrame(tick);
}

/* ── 초기화 ─────────────────────────────────────────── */
function init(){
  var q=new URLSearchParams(location.search);
  var th=(R.host&&R.host.getAttribute("data-theme"))||"light";
  S.theme=th;

  buildSelect(); buildStrip();
  resize();
  if(q.get("season")) S.season=q.get("season");
  if(q.get("t")) S.t=clamp(+q.get("t"),420,1080);
  if(q.get("b")){
    var want=q.get("b").replace(/[^0-9]/g,"");
    for(var bi=0;bi<D.length;bi++){ if(D[bi].name===want+"동"){ S.sel=bi; break; } }
  }
  if(q.get("blk")){ var bk0=q.get("blk"); S.blk = (bk0==="all"||bk0==="-1")? -1 : clamp(+bk0,0,BLOCKS.length-1); }
  if(q.get("f")) S.floor=+q.get("f");
  if(q.get("mode")==="window"){ S.mode="window"; windowBase(); el.viz.classList.add("win"); }
  el.sb.value=String(S.sel);
  var bs=R.querySelectorAll("#seasons .season");
  for(var i=0;i<bs.length;i++) bs[i].setAttribute("aria-pressed",bs[i].getAttribute("data-season")===S.season?"true":"false");
  var fs=R.querySelectorAll("#floors button");
  for(var j=0;j<fs.length;j++) fs[j].setAttribute("aria-pressed",fs[j].getAttribute("data-floor")===String(S.floor)?"true":"false");

  focusBlock(S.blk,true); syncTarget(); updatePlay();
  /* 최초 계절의 남중 시각 */
  var sp=daySpan(); S.t=Math.round(sp.noon/5)*5;
  updateUI(); draw();
  requestAnimationFrame(tick);
  window.addEventListener("resize",function(){ resize(); draw(); });
  setTimeout(function(){ el.dragHint.classList.add("off"); },9000);

  window.SUN3D={
    state:S, buildings:B, blocks:BLOCKS, site:SITE_POLY, area:SITE_AREA, setBlk:setBlk, blockPoly:blockPoly,
    setSeason:setSeason, setTime:setTime, setBuilding:setBuilding, setFloor:setFloor, setView:setView, setMode:setMode,
    sunAt:sunAt, shadeAt:shadeAt, dayMinutes:dayMinutes, daySpan:daySpan, stats:statsFor,
    getBuilding:function(){ return mainBox(); },
    dongs:D,
    getDong:function(){ return dongSel(); },
    getFloor:function(){ return Math.min(S.floor,dongSel().f); },
    verdict:function(){ return shadeAt(mainBox(),Math.min(S.floor,dongSel().f),S.t); }
  };
  window.SUN3D.setTheme=function(t){
    S.theme=t; S.dirty=true;
    try{ R.host&&R.host.setAttribute("data-theme",t); }catch(e){}
  };
  window.SUN3D.setVisible=function(v){ R.__visible=!!v; };
  window.SUN3D.resized=function(){ try{ resize(); draw(); }catch(e){} };
}
init();
})();
  }
};
