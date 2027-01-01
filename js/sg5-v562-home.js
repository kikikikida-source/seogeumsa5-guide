/* ============================================================================
   v562 · 홈 「오늘의 신문」 날짜 · 부산 날씨 · 미세먼지 박스(#v562NewsWx)
   ────────────────────────────────────────────────────────────────────────────
   v567(2027-01-01 사용자 요청) — "바탕화면이랑 날씨 이모티콘도 넣어줘 /
        이모티콘은 귀엽게 애니메이션으로 움직이면 좋을 듯" (지면 헤더 캡처 + 홈 카드 캡처)
        → 홈 「오늘의 신문」 날씨 박스(#v562NewsWx)에
          ① 지면 머리(.news-paper::after)와 같은 바탕 일러스트 assets/news-watermark
             (아파트·우상향 그래프·신문 라인아트)를 ::before 로 은은히 깔고
             (라이트 multiply · 다크 invert+screen), 오른쪽에 두어 글자와 겹치지 않게 했다.
          ② 왼쪽에 날씨 문구에 따라 자동으로 바뀌는 귀여운 SVG 이모티콘(얼굴 있는 해·구름,
             구름 아래 빗방울·눈송이·번개·안개, 강풍이면 흘러가는 바람줄기)과 CSS 애니메이션.
             문구는 .np-wcard 의 .np-wcond("부산 · 맑음·강풍")를 그대로 읽어
             천둥/눈/소나기/비/안개/흐림/구름 많음/구름 조금/맑음(+강풍) 순으로 분류한다.
          ③ 정보는 두 줄 — 1줄 날짜·기온·지역날씨, 2줄 미세먼지 배지. prefers-reduced-motion 대응.
   v567(같은 날 추가 요청) — "이건 없애도 되겠네." (부산 구·군 대표 아파트 신고가 캡처)
        → 이 파일이 만들던 #v562High(대표 아파트 신고가 · 우측 스파크라인 · sg5HighFilter)와
          그 스타일을 통째로 없앴다. data/busan-newhigh.json · data/busan-newhigh-daily.json 과
          scripts/build_busan_newhigh.py 는 그대로다(홈 「시세·실거래」 신고가 탭 v566 이 daily 를 쓴다).
   v562(2027-01-01) — 원래 이 파일은 홈 정리(오늘의 신문 위로 · 소통·사랑방 맨 아래)와
        대표 아파트 신고가를 맡았고, 홈 배치(ORDER)는 js/sg5-v546-home.js 가 한다.
        이제 이 파일은 「오늘의 신문」 날짜·날씨 박스(#v562NewsWx)만 만든다.
   ─ 원칙 ─────────────────────────────────────────────────────────────────────
     · 기존 섹션·기능(오늘의 신문 29건, 4×2 퀵메뉴 스와이프, 내 리포트 시트, 기사 모달
       openNewsModal, 단지 상세 sg5AptDetail)은 그대로 둔다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5V562h) return;
  window.__sg5V562h = 1;

  var D = document, W = window;

  function $(id) { return D.getElementById(id); }
  function qs(s, r) { try { return (r || D).querySelector(s); } catch (e) { return null; } }
  function txt(n) { return n ? String(n.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  /* ── 스타일 ─────────────────────────────────────────────────────────── */
  var CSS = `
/* ① 홈 정리 — v559 텍스트 카드는 v562 부터 만들지 않는다(혹시 남아 있으면 숨김) */
html:root[data-theme] body #pane-home #v559NewsCard{display:none !important;}

/* ② 오늘의 신문 — 날짜 · 부산 날씨 · 미세먼지 박스 (v567: 지면 바탕 일러스트 + 움직이는 날씨 이모티콘) */
#v545SecNews .v562-wx{position:relative;overflow:hidden;isolation:isolate;display:flex;align-items:center;gap:10px;margin:0 0 6px;padding:10px 12px 10px 11px;border-radius:16px;border:1px solid rgba(60,60,67,.07);background:linear-gradient(135deg,#F6F8FB 0%,#ECF1F8 100%);box-sizing:border-box;}
#v545SecNews .v562-wx::before{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;background-image:url("assets/news-watermark.png");background-image:image-set(url("assets/news-watermark.webp") type("image/webp"),url("assets/news-watermark.png") type("image/png"));background-repeat:no-repeat;background-position:right -4px top;background-size:auto 150%;opacity:.24;mix-blend-mode:multiply;}
:root[data-theme="dark"] #v545SecNews .v562-wx{background:linear-gradient(135deg,#2E3034 0%,#26282C 100%);border-color:rgba(255,255,255,.07);}
:root[data-theme="dark"] #v545SecNews .v562-wx::before{filter:invert(1);opacity:.12;mix-blend-mode:screen;}
#v545SecNews .v562-wx-ico{position:relative;z-index:1;flex:0 0 auto;width:46px;height:46px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;background:radial-gradient(circle at 50% 45%,rgba(255,255,255,.95) 0%,rgba(255,255,255,.55) 55%,rgba(255,255,255,0) 74%);}
#v545SecNews .v562-wx-ico svg{display:block;width:46px;height:46px;overflow:visible;}
:root[data-theme="dark"] #v545SecNews .v562-wx-ico{background:radial-gradient(circle at 50% 45%,rgba(255,255,255,.10) 0%,rgba(255,255,255,.04) 55%,rgba(255,255,255,0) 74%);}
#v545SecNews .v562-wx-bd{position:relative;z-index:1;flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:4px;}
#v545SecNews .v562-wx-r1{display:flex;align-items:baseline;flex-wrap:wrap;gap:1px 8px;min-width:0;}
#v545SecNews .v562-wx-r2{display:flex;align-items:center;flex-wrap:wrap;gap:4px 5px;min-width:0;}
#v545SecNews .v562-wx-date{font-size:12.5px;font-weight:900;letter-spacing:-.02em;line-height:1.2;color:var(--v545-ink,#1C1C1E);white-space:nowrap;font-variant-numeric:tabular-nums;}
#v545SecNews .v562-wx-t{font-size:16px;font-weight:900;letter-spacing:-.03em;line-height:1.15;color:var(--v545-ink,#1C1C1E);font-variant-numeric:tabular-nums;white-space:nowrap;}
#v545SecNews .v562-wx-c{font-size:12.5px;font-weight:800;letter-spacing:-.02em;line-height:1.2;color:var(--v545-sub,#48484A);white-space:nowrap;}
/* v567 — 날씨 이모티콘 애니메이션 (해 회전·숨쉬기, 반짝임, 구름 부유, 빗방울, 눈송이, 번개, 바람줄기, 안개) */
@keyframes v567-rays{to{transform:rotate(360deg)}}
@keyframes v567-bob{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-1.2px) scale(1.06)}}
@keyframes v567-sp{0%,100%{opacity:.2;transform:scale(.6)}50%{opacity:1;transform:scale(1)}}
@keyframes v567-cloud-l{0%,100%{transform:translateX(-1.6px)}50%{transform:translateX(1.6px)}}
@keyframes v567-cloud-r{0%,100%{transform:translateX(1.6px)}50%{transform:translateX(-1.6px)}}
@keyframes v567-drop{0%{transform:translateY(-1.5px);opacity:0}25%{opacity:1}70%{transform:translateY(4.5px);opacity:1}100%{transform:translateY(6.5px);opacity:0}}
@keyframes v567-flake{0%{transform:translateY(-2px) rotate(0deg);opacity:0}25%{opacity:1}100%{transform:translateY(8px) rotate(140deg);opacity:0}}
@keyframes v567-bolt{0%,42%,100%{opacity:1;transform:scale(1)}52%{opacity:.3;transform:scale(.9)}62%{opacity:1;transform:scale(1.06)}72%{opacity:.45}82%{opacity:1}}
@keyframes v567-wind{0%{transform:translateX(-3.5px);opacity:0}25%{opacity:.95}75%{opacity:.95}100%{transform:translateX(4px);opacity:0}}
@keyframes v567-fog{0%,100%{transform:translateX(-2.4px)}50%{transform:translateX(2.4px)}}
#v545SecNews .v562-wx-ico .v567-rays{transform-box:view-box;animation:v567-rays 14s linear infinite;}
#v545SecNews .v562-wx-ico .v567-bob{transform-box:view-box;animation:v567-bob 3.2s ease-in-out infinite;}
#v545SecNews .v562-wx-ico .v567-sp{transform-box:fill-box;transform-origin:center;animation:v567-sp 2.2s ease-in-out infinite;}
#v545SecNews .v562-wx-ico .v567-cloud-l{animation:v567-cloud-l 4.2s ease-in-out infinite;}
#v545SecNews .v562-wx-ico .v567-cloud-r{animation:v567-cloud-r 4.8s ease-in-out infinite;}
#v545SecNews .v562-wx-ico .v567-drop{transform-box:fill-box;transform-origin:center;animation:v567-drop 1.3s ease-in infinite;}
#v545SecNews .v562-wx-ico .v567-flake{transform-box:fill-box;transform-origin:center;animation:v567-flake 2.4s linear infinite;}
#v545SecNews .v562-wx-ico .v567-bolt{transform-box:fill-box;transform-origin:center;animation:v567-bolt 1.9s ease-in-out infinite;}
#v545SecNews .v562-wx-ico .v567-wind{animation:v567-wind 2.8s ease-in-out infinite;}
#v545SecNews .v562-wx-ico .v567-fog{animation:v567-fog 3.4s ease-in-out infinite;}
@media (prefers-reduced-motion:reduce){
#v545SecNews .v562-wx-ico .v567-rays,#v545SecNews .v562-wx-ico .v567-bob,#v545SecNews .v562-wx-ico .v567-sp,#v545SecNews .v562-wx-ico .v567-cloud-l,#v545SecNews .v562-wx-ico .v567-cloud-r,#v545SecNews .v562-wx-ico .v567-drop,#v545SecNews .v562-wx-ico .v567-flake,#v545SecNews .v562-wx-ico .v567-bolt,#v545SecNews .v562-wx-ico .v567-wind,#v545SecNews .v562-wx-ico .v567-fog{animation:none !important;}
}
#v545SecNews .v562-wx-b{display:inline-flex;align-items:center;min-height:22px;padding:0 8px;border-radius:999px;background:rgba(59,74,99,.10);color:var(--v545-sub,#48484A);font-size:11px;font-weight:800;letter-spacing:-.02em;line-height:1;white-space:nowrap;}
#v545SecNews .v562-wx-b.g-good{background:#E8F7F0;color:#1B7A50;}
#v545SecNews .v562-wx-b.g-mid{background:#EBF3FF;color:#2A61C4;}
#v545SecNews .v562-wx-b.g-bad,#v545SecNews .v562-wx-b.g-worst{background:#FDEEF2;color:#BA3458;}
:root[data-theme="dark"] #v545SecNews .v562-wx-b.g-good{background:rgba(110,231,183,.18);color:#6EE7B7;}
:root[data-theme="dark"] #v545SecNews .v562-wx-b.g-mid{background:rgba(147,197,253,.18);color:#93C5FD;}
:root[data-theme="dark"] #v545SecNews .v562-wx-b.g-bad,:root[data-theme="dark"] #v545SecNews .v562-wx-b.g-worst{background:rgba(253,164,175,.18);color:#FDA4AF;}
`;
  function injectCss() {
    if ($('sg5V562Css')) return;
    var st = D.createElement('style');
    st.id = 'sg5V562Css';
    st.textContent = CSS;
    (D.head || D.documentElement).appendChild(st);
  }

  /* ── v567 · 귀여운 애니메이션 날씨 이모티콘 (SVG, 48×48) ─────────────────
     .np-wcond 의 날씨 문구(예: "부산 · 맑음·강풍")를 읽어 그림을 고른다.
       천둥·번개 → snow → 소나기 → 비 → 안개 → 흐림 → 구름 많음 → 구름 조금 → 맑음(+강풍)
     색·얼굴은 사이트의 기존 날씨 그림(NP_WICON)과 같은 노란 해·연회색 구름 계열. */
  var WX_FACE = '#5B4423';
  var WX_CLOUD_D = 'M36 20h-2.52A16 16 0 1 0 18 40h18a10 10 0 0 0 0-20z';
  function wxRayLines(cx, cy, r1, r2) {
    var out = '';
    for (var i = 0; i < 8; i++) {
      var a = (Math.PI * 2 * i) / 8 - Math.PI / 2;
      var c = Math.cos(a), s = Math.sin(a);
      out += '<line x1="' + (cx + r1 * c).toFixed(2) + '" y1="' + (cy + r1 * s).toFixed(2) + '" x2="' + (cx + r2 * c).toFixed(2) + '" y2="' + (cy + r2 * s).toFixed(2) + '"/>';
    }
    return out;
  }
  function wxSunSvg(cx, cy, r, rw) {
    var e = r * 0.32, er = Math.max(0.95, r * 0.115);
    var hx = (cx - r * 0.34).toFixed(2), hy = (cy - r * 0.42).toFixed(2);
    return '<g class="v567-bob" style="transform-origin:' + cx + 'px ' + cy + 'px">' +
      '<g class="v567-rays" style="transform-origin:' + cx + 'px ' + cy + 'px" stroke="#F0A800" stroke-width="' + (rw || 2.2) + '" stroke-linecap="round">' + wxRayLines(cx, cy, r + 3.3, r + 6.1) + '</g>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#FFD54A" stroke="#F0A800" stroke-width="1.7"/>' +
      '<ellipse cx="' + hx + '" cy="' + hy + '" rx="' + (r * 0.3).toFixed(2) + '" ry="' + (r * 0.17).toFixed(2) + '" fill="#FFF4C2" opacity=".85" transform="rotate(-28 ' + hx + ' ' + hy + ')"/>' +
      '<circle cx="' + (cx - e).toFixed(2) + '" cy="' + (cy + r * 0.04).toFixed(2) + '" r="' + er.toFixed(2) + '" fill="' + WX_FACE + '"/>' +
      '<circle cx="' + (cx + e).toFixed(2) + '" cy="' + (cy + r * 0.04).toFixed(2) + '" r="' + er.toFixed(2) + '" fill="' + WX_FACE + '"/>' +
      '<path d="M' + (cx - r * 0.18).toFixed(2) + ' ' + (cy + r * 0.3).toFixed(2) + ' Q' + cx + ' ' + (cy + r * 0.5).toFixed(2) + ' ' + (cx + r * 0.18).toFixed(2) + ' ' + (cy + r * 0.3).toFixed(2) + '" fill="none" stroke="' + WX_FACE + '" stroke-width="' + Math.max(1.2, r * 0.16).toFixed(2) + '" stroke-linecap="round"/>' +
      '<ellipse cx="' + (cx - r * 0.58).toFixed(2) + '" cy="' + (cy + r * 0.34).toFixed(2) + '" rx="' + (r * 0.17).toFixed(2) + '" ry="' + (r * 0.11).toFixed(2) + '" fill="#FF8E8E" opacity=".55"/>' +
      '<ellipse cx="' + (cx + r * 0.58).toFixed(2) + '" cy="' + (cy + r * 0.34).toFixed(2) + '" rx="' + (r * 0.17).toFixed(2) + '" ry="' + (r * 0.11).toFixed(2) + '" fill="#FF8E8E" opacity=".55"/>' +
    '</g>';
  }
  function wxSparkle(x, y, s, delay) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path class="v567-sp" style="animation-delay:' + delay + 's" d="M0 -3.4 L0.95 -0.95 L3.4 0 L0.95 0.95 L0 3.4 L-0.95 0.95 L-3.4 0 L-0.95 -0.95 Z" fill="#FFC93C"/></g>';
  }
  function wxCloudFace() {
    return '<circle cx="19.7" cy="27.4" r="1.4" fill="' + WX_FACE + '"/><circle cx="28.3" cy="27.4" r="1.4" fill="' + WX_FACE + '"/>' +
      '<path d="M21.6 30.3 Q24 32.5 26.4 30.3" fill="none" stroke="' + WX_FACE + '" stroke-width="1.5" stroke-linecap="round"/>' +
      '<ellipse cx="16.3" cy="30" rx="1.9" ry="1.2" fill="#FF9BA3" opacity=".6"/><ellipse cx="31.7" cy="30" rx="1.9" ry="1.2" fill="#FF9BA3" opacity=".6"/>';
  }
  function wxCloudSvg(tf, fill, line, opt) {
    opt = opt || {};
    var cls = opt.float === 'r' ? 'v567-cloud-r' : 'v567-cloud-l';
    return '<g transform="' + tf + '"><g class="' + cls + '"' + (opt.delay ? ' style="animation-delay:' + opt.delay + 's"' : '') + '>' +
      '<path d="' + WX_CLOUD_D + '" fill="' + fill + '" stroke="' + line + '" stroke-width="1.7" stroke-linejoin="round"/>' +
      (opt.face ? wxCloudFace() : '') +
    '</g></g>';
  }
  function wxDropSvg(x, y, s, delay) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path class="v567-drop" style="animation-delay:' + delay + 's" d="M0 -3.4 C1.8 -1.1 2.6 .3 2.6 1.5 A2.6 2.6 0 1 1 -2.6 1.5 C-2.6 .3 -1.8 -1.1 0 -3.4 Z" fill="#4CA6F5"/></g>';
  }
  function wxFlakeSvg(x, y, s, delay) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="v567-flake" style="animation-delay:' + delay + 's" stroke="#6FB5EE" stroke-width="1.8" stroke-linecap="round">' +
      '<line x1="0" y1="-3.5" x2="0" y2="3.5"/><line x1="-3" y1="-1.75" x2="3" y2="1.75"/><line x1="-3" y1="1.75" x2="3" y2="-1.75"/></g></g>';
  }
  function wxWindPath(d, delay) {
    return '<path class="v567-wind" style="animation-delay:' + delay + 's" d="' + d + '"/>';
  }
  function wxWindCurls() {
    return '<g fill="none" stroke="#8FC3F0" stroke-width="2.5" stroke-linecap="round">' +
      wxWindPath('M24 28.5 H36.5 a3.3 3.3 0 1 0 -2.7 -5.1', 0) +
      wxWindPath('M18 36.5 H41 a3.9 3.9 0 1 0 -3.2 -6', 0.5) +
      wxWindPath('M26 44 H34.5 a3 3 0 1 0 -2.4 -4.6', 1) +
    '</g>';
  }
  function wxFogBars() {
    return '<g stroke="#A9C2DA" stroke-width="2.6" stroke-linecap="round">' +
      '<line class="v567-fog" style="animation-delay:0s" x1="12" y1="37" x2="36" y2="37"/>' +
      '<line class="v567-fog" style="animation-delay:.5s" x1="16" y1="42" x2="33" y2="42"/>' +
      '<line class="v567-fog" style="animation-delay:1s" x1="19" y1="47" x2="30" y2="47"/>' +
    '</g>';
  }
  /* 날씨 문구 → 그림 종류 */
  function wxIconKind(text) {
    var s = String(text || '');
    var kind = 'clear';
    if (/천둥|번개|뇌우|⛈/.test(s)) kind = 'storm';
    else if (/눈/.test(s)) kind = 'snow';
    else if (/소나기|빗방울/.test(s)) kind = 'shower';
    else if (/비|우박|☔|🌧/.test(s)) kind = 'rain';
    else if (/안개|연무|박무|🌫/.test(s)) kind = 'fog';
    else if (/흐림|흐리|온흐림/.test(s)) kind = 'overcast';
    else if (/구름\s*많|구름많|🌥/.test(s)) kind = 'cloudy';
    else if (/구름\s*(조금|적|사이)|구름조금|⛅|🌤/.test(s)) kind = 'partly';
    if (kind === 'clear' && /강풍|돌풍|바람|🌬|💨/.test(s)) kind = 'clearwind';
    return kind;
  }
  function wxIconSvg(kind) {
    var body;
    if (kind === 'clearwind') {
      body = wxSunSvg(16.5, 16.5, 8.2, 2.1) + wxSparkle(31.5, 7.6, 0.62, 0.2) + wxSparkle(41.5, 18, 0.45, 0.9) + wxWindCurls();
    } else if (kind === 'partly') {
      body = wxSunSvg(15.5, 15.5, 7.4, 2) + wxCloudSvg('translate(4 4) scale(.86)', '#F4F8FD', '#8FA9C6', { face: true, float: 'l' });
    } else if (kind === 'cloudy') {
      body = wxCloudSvg('translate(12 -4) scale(.68)', '#DCE8F5', '#93ACC8', { float: 'r' }) + wxCloudSvg('translate(1 5) scale(.86)', '#F4F8FD', '#8FA9C6', { face: true, float: 'l', delay: .3 });
    } else if (kind === 'overcast') {
      body = wxCloudSvg('translate(11 -3) scale(.68)', '#B9C7D8', '#8899AE', { float: 'r' }) + wxCloudSvg('translate(0 5) scale(.88)', '#D9E3EE', '#7F93A8', { face: true, float: 'l', delay: .3 });
    } else if (kind === 'rain') {
      body = wxCloudSvg('translate(2 -6) scale(.9)', '#DCE8F5', '#7F98B4', { face: true, float: 'l' }) +
        wxDropSvg(16, 41, 0.9, 0) + wxDropSvg(24.5, 43, 0.9, 0.35) + wxDropSvg(33, 41, 0.9, 0.7);
    } else if (kind === 'shower') {
      body = wxSunSvg(12.5, 12.5, 6, 1.8) + wxCloudSvg('translate(8 1) scale(.78)', '#E3EDF8', '#7F98B4', { face: true, float: 'l' }) +
        wxDropSvg(25, 41, 0.9, 0.1) + wxDropSvg(33, 43, 0.9, 0.55);
    } else if (kind === 'snow') {
      body = wxCloudSvg('translate(2 -6) scale(.9)', '#E8F0FA', '#7F98B4', { face: true, float: 'l' }) +
        wxFlakeSvg(16, 40, 0.95, 0) + wxFlakeSvg(24.5, 43, 1.05, 0.7) + wxFlakeSvg(33, 40, 0.95, 1.4);
    } else if (kind === 'storm') {
      body = '<g transform="translate(6 17) scale(1.4)"><g class="v567-bolt"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" fill="#FFD23F" stroke="#E9A100" stroke-width="1.3" stroke-linejoin="round"/></g></g>' +
        wxCloudSvg('translate(2 -6) scale(.9)', '#CBD6E4', '#6F849C', { face: true, float: 'l' }) +
        wxDropSvg(16, 40, 0.8, 0.2) + wxDropSvg(33, 40, 0.8, 0.8);
    } else if (kind === 'fog') {
      body = wxCloudSvg('translate(2 -9) scale(.84)', '#E4EBF3', '#8FA3B8', { face: true, float: 'l' }) + wxFogBars();
    } else {
      body = wxSunSvg(24, 24, 11.2, 2.4) + wxSparkle(8.5, 9.5, 0.75, 0) + wxSparkle(40.5, 8.5, 0.6, 0.6) + wxSparkle(40, 40, 0.55, 1.1);
    }
    return '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">' + body + '</svg>';
  }
  /* 검증·미리보기용 (다른 기능은 쓰지 않는다) */
  W.sg5WxIcon567 = { kind: wxIconKind, svg: wxIconSvg };

  /* ── ① 오늘의 신문 — 날짜·날씨·대기질 박스 ──────────────────────────── */
  var WG = ['일', '월', '화', '수', '목', '금', '토'];
  function todayLabel() {
    var d = new Date();
    return d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + ' (' + WG[d.getDay()] + ')';
  }
  function readDate() {
    var el = qs('#newsPaperRoot .np-date');
    if (el) {
      var sp = el.querySelectorAll('span');
      for (var i = sp.length - 1; i >= 0; i--) {
        var t = txt(sp[i]);
        if (/\d{4}\.\s*\d{1,2}\.\s*\d{1,2}/.test(t)) return t;
      }
    }
    return todayLabel();
  }
  function readWeather() {
    var card = qs('#newsPaperRoot .np-wcard');
    if (!card) return null;
    var temp = txt(card.querySelector('.np-wtemp'));
    var cond = txt(card.querySelector('.np-wcond'));
    var badges = [].slice.call(card.querySelectorAll('.np-badge')).map(function (b) {
      var t = txt(b);
      if (!t) return null;
      var m = String(b.className || '').match(/g-(good|mid|bad|worst)/);
      return { t: t, g: m ? m[1] : '' };
    }).filter(function (b) { return b && /좋음|보통|나쁨|%/.test(b.t); });
    if (!temp && !cond) return null;
    return { temp: temp, cond: cond, badges: badges };
  }
  function paintNewsWx() {
    var sec = $('v545SecNews');
    if (!sec) return;
    var wx = $('v562NewsWx');
    if (!wx) {
      wx = D.createElement('div');
      wx.id = 'v562NewsWx';
      wx.className = 'v562-wx';
      wx.setAttribute('role', 'group');
      wx.setAttribute('aria-label', '오늘의 신문 날짜와 부산 날씨·대기질');
      var sh = sec.querySelector('.v545-sh');
      if (sh && sh.parentNode === sec) sec.insertBefore(wx, sh.nextSibling);
      else sec.insertBefore(wx, sec.firstChild);
    } else if (wx.parentNode !== sec) {
      var sh2 = sec.querySelector('.v545-sh');
      if (sh2 && sh2.parentNode === sec) sec.insertBefore(wx, sh2.nextSibling);
      else sec.insertBefore(wx, sec.firstChild);
    }
    var data = { d: readDate(), w: readWeather() };
    var sig = JSON.stringify(data);
    if (wx.__v562sig === sig) return;
    wx.__v562sig = sig;
    var h = '';
    if (data.w) h += '<span class="v562-wx-ico" aria-hidden="true">' + wxIconSvg(wxIconKind(data.w.cond)) + '</span>';
    h += '<span class="v562-wx-bd">';
    var r1 = '';
    if (data.d) r1 += '<span class="v562-wx-date">' + esc(data.d) + '</span>';
    if (data.w) {
      if (data.w.temp) r1 += '<span class="v562-wx-t">' + esc(data.w.temp) + '</span>';
      if (data.w.cond) r1 += '<span class="v562-wx-c">' + esc(data.w.cond) + '</span>';
    }
    if (r1) h += '<span class="v562-wx-r1">' + r1 + '</span>';
    if (data.w && data.w.badges.length) {
      h += '<span class="v562-wx-r2">' + data.w.badges.map(function (b) {
        return '<span class="v562-wx-b' + (b.g ? ' g-' + b.g : '') + '">' + esc(b.t) + '</span>';
      }).join('') + '</span>';
    }
    h += '</span>';
    wx.innerHTML = h;
  }

  /* ── 시작 ────────────────────────────────────────────────────────────── */
  function tick() {
    injectCss();
    paintNewsWx();
  }
  function start() {
    tick();
    [0, 120, 300, 700, 1200, 2000, 3200, 5000, 7500, 10500].forEach(function (ms) { setTimeout(tick, ms); });
    var nr = $('newsPaperRoot');
    if (nr && W.MutationObserver) {
      try { new W.MutationObserver(function () { paintNewsWx(); }).observe(nr, { childList: true, subtree: true }); } catch (e) {}
    }
    var pane = $('pane-home');
    if (pane && W.MutationObserver) {
      try { new W.MutationObserver(function () { paintNewsWx(); }).observe(pane, { childList: true }); } catch (e) {}
    }
    D.addEventListener('visibilitychange', function () { if (!D.hidden) tick(); });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
})();
