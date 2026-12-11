/* ============================================================================
   v318 (2026-12-12) — 읽기 순서(제목 → 본문) · 미니 컨트롤 배속(1.0×~2.0×)

   · 낭독 순서: 예전에는 제목 뒤에 카드 요약본(summary)을 먼저 붙여 본문과 겹치거나
     거꾸로 읽혔다. 이제 **제목 → 본문 문단(화면에 보이는 위→아래 순서 그대로)** 만
     읽는다. summary 는 본문이 비어 있는 기사에서만 폴백으로 쓴다. 메타·캡션·요약
     포인트처럼 본문과 겹치는 줄은 읽지 않는다. 본문은 640자에서 자르지 않고 끝까지 읽는다.
   · 배속: 미니 컨트롤 한 줄에 `1.0×` 칩을 넣는다. 누를 때마다
     1.0 → 1.25 → 1.5 → 1.75 → 2.0 → 1.0 으로 순환하고, <audio>.playbackRate 와
     preservesPitch 를 즉시 반영한다(서버 재요청 없음). 다음 문단·다음 기사에도 유지되고
     localStorage(sg5_news_audio_rate_v1)에 남는다. 기기 음성 폴백은 utter.rate 에 반영.
   · 아래 v316 설명은 UI 구조 그대로 유효하다.

   v316 (2026-12-12) — 오늘의 신문 🎧 아나운서 음성 (조선일보 스타일 작은 헤드폰)

   · 상단의 크고 무거운 '전체 뉴스 이어 듣기' 막대를 걷어내고, 닫기(✕) 왼쪽에
     작은 헤드폰 아이콘 하나만 둔다. 누르면 지금 기사를 여성 아나운서가 읽는다.
     재생 중에는 아이콘이 파란 파형으로 바뀌고, 그 아래 한 줄짜리 얇은 미니
     컨트롤(일시정지 · 다음 기사 · 전체 · 정지)만 슬림하게 내려온다.
   · 지면 목록: 머리줄 옆 작은 🎧 전체 듣기 + 기사 카드마다 작은 🎧.
   · 소리: 기기 음성(speechSynthesis)에 기대지 않는다. 서버 `/api/tts`
     (persona: anchor · engine: 'edge' — ko-KR-SunHiNeural 여성 아나운서 1순위,
     Edge 가 막힐 때만 Google 번역 폴백)가 돌려준 MP3 를 <audio> 로 재생한다.
     APK 웹뷰에서도 그대로 소리가 난다.
   · 긴 기사는 165자 안팎 문장 묶음(chunk)으로 나눠 첫 묶음부터 바로 재생하고,
     다음 묶음·다음 기사는 미리 받아 두어 끊김 없이 26건을 이어 읽는다.
   · speechSynthesis 는 <audio> 재생이 끝내 안 될 때만 쓰는 최후 폴백이다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5NewsAudio) return;
  window.__sg5NewsAudio = 1;

  var D = document, W = window;
  var MAX_CHUNK = 165;

  /* ── 0) 스타일 ─────────────────────────────────────────────────────── */
  var css = D.getElementById('sg5V316NewsAudioCss');
  if (!css) {
    css = D.createElement('style');
    css.id = 'sg5V316NewsAudioCss';
    (D.head || D.documentElement).appendChild(css);
  }
  css.textContent = [
    /* 닫기(✕) 왼쪽의 작은 헤드폰 — 기사 상세 모달 */
    '#newsModalCard .nm-audio-btn{position:absolute;top:12px;right:52px;z-index:6;width:32px;height:32px;',
    '  display:flex;align-items:center;justify-content:center;padding:0;border:1px solid rgba(60,50,30,.22);border-radius:50%;',
    '  background:rgba(255,255,255,.6);color:#4a4438;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .15s,color .15s,border-color .15s,transform .12s}',
    '#newsModalCard .nm-audio-btn:active{transform:scale(.93)}',
    '#newsModalCard .nm-audio-btn.is-on{background:#1688f0;border-color:#1688f0;color:#fff;box-shadow:0 4px 12px -6px rgba(22,136,240,.9)}',
    '#newsModalCard .nm-audio-btn svg.nm-audio-ico{width:17px;height:17px;display:block;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '#newsModalCard .nm-audio-waves{display:none;align-items:flex-end;gap:2px;height:14px}',
    '#newsModalCard .nm-audio-btn.is-on .nm-audio-ico{display:none}',
    '#newsModalCard .nm-audio-btn.is-on .nm-audio-waves{display:flex}',
    '#newsModalCard .nm-audio-btn.is-paused .nm-audio-waves{display:flex;opacity:.55}',
    '#newsModalCard .nm-audio-waves i{display:block;width:2.5px;border-radius:2px;background:currentColor;height:5px;',
    '  animation:sg5NmWave .9s ease-in-out infinite}',
    '#newsModalCard .nm-audio-waves i:nth-child(2){animation-delay:.18s}',
    '#newsModalCard .nm-audio-waves i:nth-child(3){animation-delay:.36s}',
    '#newsModalCard .nm-audio-btn.is-paused .nm-audio-waves i{animation-play-state:paused}',
    '@keyframes sg5NmWave{0%,100%{height:5px}50%{height:14px}}',
    /* 한 줄 미니 컨트롤 — 얇고 방해되지 않게 */
    '#newsModalCard .nm-audio-mini{flex:0 0 auto;display:flex;align-items:center;gap:2px;height:30px;margin:30px 0 6px;padding:0 6px;',
    '  border-radius:10px;background:rgba(22,136,240,.07);border:1px solid rgba(22,136,240,.16)}',
    '#newsModalCard .nm-audio-mini[hidden]{display:none}',
    '#newsModalCard .nm-mini-btn{flex:0 0 auto;width:26px;height:24px;display:inline-flex;align-items:center;justify-content:center;',
    '  padding:0;border:0;border-radius:7px;background:transparent;color:#0B5CD6;font-family:inherit;font-size:12px;font-weight:900;',
    '  line-height:1;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '#newsModalCard .nm-mini-btn:active{background:rgba(11,92,214,.14)}',
    '#newsModalCard .nm-mini-btn .nm-mini-ico{font-size:10.5px;letter-spacing:.5px}',
    '#newsModalCard .nm-mini-count{flex:0 0 auto;margin-left:2px;font-family:inherit;font-size:10.5px;font-weight:800;color:#5C7090;',
    '  font-variant-numeric:tabular-nums;letter-spacing:-.01em;white-space:nowrap;max-width:96px;overflow:hidden;text-overflow:ellipsis}',
    '#newsModalCard .nm-mini-spacer{flex:1 1 auto}',
    '#newsModalCard .nm-mini-toggle{flex:0 0 auto;height:22px;padding:0 8px;border-radius:8px;border:1px solid rgba(11,92,214,.28);',
    '  background:transparent;color:#0B5CD6;font-family:inherit;font-size:10.5px;font-weight:900;letter-spacing:-.02em;cursor:pointer}',
    '#newsModalCard .nm-mini-toggle.is-on{background:#1688f0;border-color:#1688f0;color:#fff}',
    '#newsModalCard .nm-mini-stop{color:#B4554E}',
    /* v318 · 배속 칩 — 폭을 고정해 라벨이 바뀌어도 한 줄이 흔들리지 않게 */
    '#newsModalCard .nm-mini-rate{min-width:40px;padding:0 6px;text-align:center;font-variant-numeric:tabular-nums;',
    '  white-space:nowrap;overflow:hidden}',
    '#newsModalCard .nm-mini-rate.is-fast{background:rgba(22,136,240,.16);border-color:rgba(22,136,240,.44)}',
    '#newsModalCard .nm-mini-rate:active{transform:scale(.94)}',
    ':root[data-theme="dark"] #newsModalCard .nm-mini-rate{color:#8FC3FF;border-color:rgba(143,195,255,.36)}',
    ':root[data-theme="dark"] #newsModalCard .nm-mini-rate.is-fast{background:rgba(90,160,255,.22);border-color:rgba(143,195,255,.52)}',
    ':root[data-theme="dark"] #newsModalCard .nm-audio-btn{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.24);color:#E6EEF8}',
    ':root[data-theme="dark"] #newsModalCard .nm-audio-btn.is-on{background:#1688f0;border-color:#1688f0;color:#fff}',
    ':root[data-theme="dark"] #newsModalCard .nm-audio-mini{background:rgba(90,160,255,.12);border-color:rgba(90,160,255,.24)}',
    ':root[data-theme="dark"] #newsModalCard .nm-mini-btn{color:#8FC3FF}',
    ':root[data-theme="dark"] #newsModalCard .nm-mini-count{color:#9FB3CA}',
    ':root[data-theme="dark"] #newsModalCard .nm-mini-toggle{color:#8FC3FF;border-color:rgba(143,195,255,.36)}',
    ':root[data-theme="dark"] #newsModalCard .nm-mini-toggle.is-on{background:#1688f0;border-color:#1688f0;color:#fff}',
    /* 지면 머리줄의 작은 전체 듣기 */
    '#newsPaperRoot .np-listen-all{width:32px;height:32px;border-radius:10px;border:1px solid #cfe0f7;background:#F4F8FF;color:#0B5CD6;',
    '  display:inline-flex;align-items:center;justify-content:center;padding:0;cursor:pointer;box-shadow:0 2px 6px rgba(10,60,140,.06)}',
    '#newsPaperRoot .np-listen-all:active{transform:scale(.94)}',
    '#newsPaperRoot .np-listen-all svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    /* 기사 카드 오른쪽의 작은 헤드폰 */
    '#newsPaperRoot .np-item{grid-template-columns:22px minmax(0,1fr) 26px}',
    '#newsPaperRoot .np-listen{width:26px;height:26px;align-self:start;margin-top:1px;display:inline-flex;align-items:center;justify-content:center;',
    '  padding:0;border:1px solid transparent;border-radius:8px;background:transparent;color:#8a7550;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '#newsPaperRoot .np-listen svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '#newsPaperRoot .np-listen:active{background:rgba(165,50,42,.12)}',
    '#newsPaperRoot .np-listen.is-on{background:#1688f0;border-color:#1688f0;color:#fff}',
    ':root[data-theme="dark"] #newsPaperRoot .np-listen-all{background:#16273F;border-color:#25405F;color:#8FC3FF}',
    ':root[data-theme="dark"] #newsPaperRoot .np-listen{color:#9FB3CA}',
    '@media (prefers-reduced-motion: reduce){#newsModalCard .nm-audio-waves i{animation:none;height:9px}}'
  ].join('\n');

  /* ── 1) 상태 ───────────────────────────────────────────────────────── */
  var S = {
    playing: false,     /* 지금 소리가 나고 있는가 */
    paused: false,
    cont: false,        /* 전체 이어 듣기 */
    idx: -1,            /* 지금 읽는 기사 번호 */
    chunkAt: 0,         /* 지금 읽는 문장 묶음 번호 */
    token: 0,           /* 재생 세대 — 늦게 도착한 옛 요청을 버린다 */
    urls: {},           /* "idx|k" → objectURL/dataURL */
    order: [],          /* 캐시에서 오래된 것부터 버리기 위한 키 순서 */
    pending: {},        /* "idx|k" → Promise */
    chunks: {},         /* idx → [문장 묶음] */
    suppressSync: false,
    mode: 'audio',      /* audio · device */
    lastEngine: '',     /* 마지막으로 받은 음성 엔진 (edge-neural 확인용) */
    spoken: [],         /* 기기 음성 폴백에서 읽는 묶음 */
    spokenAt: 0,
    gen: 0,             /* v318 · 기기 음성 세대 — 배속을 바꾸면 지금 묶음을 다시 읽는다 */
    unlocked: false,
    rate: 1             /* v318 · 재생 배속 (1.0 ~ 2.0) */
  };
  var audio = null;
  var speechUtt = null;

  /* ── v318 · 배속 ────────────────────────────────────────────────────── */
  var RATES = [1, 1.25, 1.5, 1.75, 2];
  var RATE_LABEL = { '1': '1.0×', '1.25': '1.25×', '1.5': '1.5×', '1.75': '1.75×', '2': '2.0×' };
  var RATE_KEY = 'sg5_news_audio_rate_v1';

  function rateIndex(r) {
    for (var i = 0; i < RATES.length; i++) if (Math.abs(RATES[i] - Number(r)) < 0.001) return i;
    return -1;
  }
  function rateLabel(r) { var i = rateIndex(r); return RATE_LABEL[String(i >= 0 ? RATES[i] : 1)] || '1.0×'; }
  function readRate() {
    try { var i = rateIndex(W.localStorage.getItem(RATE_KEY)); if (i >= 0) return RATES[i]; } catch (e) {}
    return 1;
  }
  S.rate = readRate();

  /* <audio> 에 지금 배속을 바로 입힌다 — 다음 묶음·다음 기사에도 그대로 */
  function applyRate() {
    if (!audio) return;
    try {
      audio.preservesPitch = true;
      audio.mozPreservesPitch = true;
      audio.webkitPreservesPitch = true;
      audio.defaultPlaybackRate = S.rate;
      audio.playbackRate = S.rate;
    } catch (e) {}
  }

  function $(id) { return D.getElementById(id); }
  function list() { return (W.sg5NewsList && W.sg5NewsList()) || []; }
  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function headphoneSvg(size) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"' + (size ? ' width="' + size + '" height="' + size + '"' : '') + '>' +
      '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/>' +
      '<path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/>' +
      '<path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>';
  }

  /* ── 2) 기사 → 읽을 문장 묶음 ──────────────────────────────────────
     v318 · 화면에 보이는 순서 그대로: 제목 → 본문 문단(위에서 아래로).
     카드 요약본(summary)은 본문이 비어 있을 때만 폴백으로 쓴다.
     (예전에는 제목 뒤에 summary 를 먼저 붙여, 요약과 본문이 겹치거나 거꾸로 읽혔다) */
  function articleText(item) {
    if (!item) return '';
    var title = norm(item.title);
    var sum = norm(item.summary);
    var body = Array.isArray(item.body) ? item.body : [];
    var parts = [], seen = {};
    if (title) { parts.push(title); seen[title] = 1; }
    var bodyN = 0;
    for (var i = 0; i < body.length; i++) {
      var p = norm(body[i]);
      if (!p || seen[p]) continue;          /* 같은 문단·제목 반복 금지 */
      if (p === sum) continue;              /* 요약문과 같은 문단도 한 번만 */
      seen[p] = 1;
      parts.push(p);
      bodyN++;
    }
    if (!bodyN && sum && !seen[sum]) parts.push(sum);   /* 본문 없는 기사만 요약 */
    var out = parts.join(' ').replace(/\s+/g, ' ').trim();
    /* 안전 장치 — 비정상적으로 긴 본문(4,000자 초과)만 문장 경계에서 끊는다 */
    if (out.length <= 4000) return out;
    var cut = out.slice(0, 4000);
    var dot = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('다. '), cut.lastIndexOf('요. '));
    if (dot > 1500) cut = cut.slice(0, dot + 1);
    return cut;
  }

  function splitChunks(text) {
    var clean = norm(text);
    if (!clean) return [];
    var sents = clean.split(/(?<=[.!?。？！])\s+/);
    var out = [], buf = '';
    for (var i = 0; i < sents.length; i++) {
      var s = sents[i].trim();
      if (!s) continue;
      if ((buf ? buf + ' ' + s : s).length <= MAX_CHUNK) { buf = buf ? buf + ' ' + s : s; continue; }
      if (buf) out.push(buf);
      while (s.length > MAX_CHUNK) {
        var cut = s.lastIndexOf(',', MAX_CHUNK);
        if (cut < MAX_CHUNK * 0.55) cut = s.lastIndexOf(' ', MAX_CHUNK);
        if (cut < MAX_CHUNK * 0.55) cut = MAX_CHUNK - 1;
        out.push(s.slice(0, cut + 1).trim());
        s = s.slice(cut + 1).trim();
        if (!s) break;
      }
      buf = s;
    }
    if (buf) out.push(buf);
    return out.length ? out : [clean.slice(0, MAX_CHUNK)];
  }

  function chunksFor(idx) {
    if (S.chunks[idx]) return S.chunks[idx];
    var arr = splitChunks(articleText(list()[idx]));
    S.chunks[idx] = arr;
    return arr;
  }

  /* ── 3) /api/tts 로 묶음 하나 받기 ─────────────────────────────────── */
  function cacheKey(idx, k) { return idx + '|' + k; }

  function remember(key, url) {
    if (S.urls[key]) return url;
    S.urls[key] = url;
    S.order.push(key);
    while (S.order.length > 60) {
      var old = S.order.shift();
      if (old !== key) delete S.urls[old];
    }
    return url;
  }

  function loadChunk(idx, k) {
    var key = cacheKey(idx, k);
    if (S.urls[key]) return Promise.resolve(S.urls[key]);
    if (S.pending[key]) return S.pending[key];
    var arr = chunksFor(idx);
    var text = arr[k];
    if (!text) return Promise.resolve(null);

    var ctrl = ('AbortController' in W) ? new AbortController() : null;
    var guard = setTimeout(function () { if (ctrl) { try { ctrl.abort(); } catch (e) {} } }, 14000);
    var p = fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: ctrl ? ctrl.signal : undefined,
      body: JSON.stringify({ persona: 'anchor', text: text, engine: 'edge' })
    }).then(function (r) {
      if (!r.ok) throw new Error('tts_http_' + r.status);
      var ct = String(r.headers.get('content-type') || '').toLowerCase();
      /* v317 · Edge Neural 은 MP3 원본(audio/mpeg)을 그대로 준다.
         Edge 가 막힌 경우에만 예전처럼 JSON(base64) 폴백이 온다. */
      if (ct.indexOf('audio/') === 0) {
        return r.blob().then(function (bl) {
          return { url: W.URL.createObjectURL(bl), engine: r.headers.get('x-tts-engine') || 'edge-neural' };
        });
      }
      return r.json().then(function (d) {
        if (!d || !d.audioBase64) throw new Error('tts_empty');
        return {
          url: 'data:' + (d.mimeType || 'audio/mpeg') + ';base64,' + d.audioBase64,
          engine: d.engine || 'json'
        };
      });
    }).then(function (res) {
      clearTimeout(guard);
      delete S.pending[key];
      if (!res || !res.url) throw new Error('tts_empty');
      S.lastEngine = res.engine;
      return remember(key, res.url);
    })['catch'](function () {
      clearTimeout(guard);
      delete S.pending[key];
      return null;
    });
    S.pending[key] = p;
    return p;
  }

  /* 지금 묶음 뒤 두 개, 이어 듣기면 다음 기사 첫 묶음까지 미리 받는다 */
  function prefetch(idx, k) {
    var arr = chunksFor(idx);
    if (k < arr.length) loadChunk(idx, k);
    if (k + 1 < arr.length) loadChunk(idx, k + 1);
    if (S.cont && k >= arr.length - 1) {
      var n = idx + 1;
      if (n >= 0 && n < list().length && chunksFor(n).length) loadChunk(n, 0);
    }
  }

  /* ── 4) <audio> 재생 ───────────────────────────────────────────────── */
  function silentWav() {
    var rate = 8000, n = 160, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
    function w(o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); }
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true);
    v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    var bytes = new Uint8Array(buf), s = '';
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return 'data:audio/wav;base64,' + btoa(s);
  }

  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = 'auto';
    audio.setAttribute('playsinline', '');
    audio.addEventListener('ended', onChunkEnded);
    /* v318 · 새 묶음·새 기사로 src 가 바뀌어도 배속이 다시 풀리지 않게 매번 입힌다 */
    audio.addEventListener('loadstart', applyRate);
    audio.addEventListener('loadedmetadata', applyRate);
    audio.addEventListener('play', applyRate);
    audio.addEventListener('playing', applyRate);
    audio.addEventListener('error', function () {
      if (!S.playing || S.mode !== 'audio') return;
      /* 오디오 자체가 안 열리면 그 기사만 기기 음성으로 */
      playDeviceArticle(S.idx, S.token);
    });
    applyRate();
    return audio;
  }

  /* 첫 손가락 접촉에서 오디오를 한 번 열어 둔다 — 이후 묶음은 fetch 뒤에도 재생된다 */
  function unlockAudio() {
    if (S.unlocked) return;
    S.unlocked = true;
    var a = ensureAudio();
    try {
      a.src = silentWav();
      a.volume = 0;
      var p = a.play();
      if (p && p.then) p.then(function () {
        try { a.pause(); a.volume = 1; } catch (e) {}
      })['catch'](function () { try { a.volume = 1; } catch (e) {} });
      else { try { a.pause(); a.volume = 1; } catch (e) {} }
    } catch (e) { try { a.volume = 1; } catch (e2) {} }
  }

  function paint(state) {
    var total = list().length;
    var head = $('newsAudioHead');
    var mini = $('newsAudioMini');
    if (head) {
      var on = S.playing || S.paused;
      head.classList.toggle('is-on', !!S.playing);
      head.classList.toggle('is-paused', !S.playing && !!S.paused);
      head.setAttribute('aria-pressed', S.playing ? 'true' : 'false');
      head.setAttribute('aria-label', S.playing ? '듣기 일시정지' : (S.paused ? '이어 듣기' : '이 기사 듣기'));
    }
    if (mini) mini.hidden = !(S.playing || S.paused);
    var playBtn = $('newsAudioPlay');
    if (playBtn) {
      playBtn.setAttribute('aria-label', S.playing ? '일시정지' : '이어 듣기');
      playBtn.setAttribute('aria-pressed', S.playing ? 'true' : 'false');
      var ico = playBtn.querySelector('.nm-mini-ico');
      if (ico) ico.textContent = S.playing ? '❚❚' : '▶';
    }
    var contBtn = $('newsAudioCont');
    if (contBtn) {
      contBtn.classList.toggle('is-on', !!S.cont);
      contBtn.setAttribute('aria-pressed', S.cont ? 'true' : 'false');
    }
    var rateBtn = $('newsAudioRate');
    if (rateBtn) {
      var rl = rateLabel(S.rate);
      if (rateBtn.textContent !== rl) rateBtn.textContent = rl;
      rateBtn.classList.toggle('is-fast', S.rate !== 1);
      rateBtn.setAttribute('aria-label', '재생 배속 ' + rl + ' — 누르면 다음 배속');
      rateBtn.setAttribute('title', '누를 때마다 1.0× → 1.25× → 1.5× → 1.75× → 2.0×');
    }
    var now = $('newsAudioNow');
    if (now) {
      if (S.idx >= 0 && total) {
        var arr = chunksFor(S.idx);
        now.textContent = (S.idx + 1) + ' / ' + total + (arr.length > 1 ? ' · ' + Math.min(S.chunkAt + 1, arr.length) + '/' + arr.length : '');
      } else now.textContent = total ? ('1 / ' + total) : '';
    }
    markListBtns();
  }

  function markListBtns() {
    var btns = D.querySelectorAll('[data-news-listen]');
    for (var i = 0; i < btns.length; i++) {
      var on = S.playing && Number(btns[i].getAttribute('data-news-listen')) === S.idx;
      btns[i].classList.toggle('is-on', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function goToModal(idx) {
    var items = list();
    if (!items.length || idx < 0 || idx >= items.length) return;
    if (typeof W.openNewsModal !== 'function') return;
    if (W.sg5NewsIndexNow && W.sg5NewsIndexNow() === idx) return;
    S.suppressSync = true;
    try { W.openNewsModal(idx); } catch (e) {}
    setTimeout(function () { S.suppressSync = false; }, 700);
  }

  function playChunk(my) {
    if (my !== S.token || !S.playing) return;
    var idx = S.idx, arr = chunksFor(idx), k = S.chunkAt;
    if (!arr.length || k >= arr.length) { finishArticle(); return; }
    paint('loading');
    loadChunk(idx, k).then(function (url) {
      if (my !== S.token || !S.playing) return;
      if (!url) { playDeviceArticle(idx, my); return; }
      S.mode = 'audio';
      var a = ensureAudio();
      try { a.pause(); } catch (e) {}
      a.volume = 1;
      a.src = url;
      applyRate();                    /* v318 · 새 오디오는 시작부터 이 배속으로 */
      var p = a.play();
      if (p && p.then) {
        p.then(function () {
          if (my !== S.token) return;
          paint('playing');
          prefetch(idx, k + 1);
        })['catch'](function () {
          if (my !== S.token) return;
          playDeviceArticle(idx, my);
        });
      } else {
        paint('playing');
        prefetch(idx, k + 1);
      }
    });
  }

  function onChunkEnded() {
    if (!S.playing || S.mode !== 'audio') return;
    S.chunkAt++;
    var arr = chunksFor(S.idx);
    if (S.chunkAt < arr.length) { playChunk(S.token); return; }
    finishArticle();
  }

  function finishArticle() {
    var last = list().length - 1;
    if (S.cont && S.idx < last) { playAt(S.idx + 1, true); return; }
    S.playing = false;
    S.paused = false;
    S.chunkAt = 0;
    S.cont = S.cont && S.idx < last;
    paint('idle');
    var mini = $('newsAudioMini');
    if (mini) mini.hidden = true;
  }

  function playAt(idx, cont) {
    var items = list();
    if (!items.length) return;
    idx = Math.max(0, Math.min(items.length - 1, Number(idx) || 0));
    unlockAudio();
    S.token++;
    S.idx = idx;
    S.cont = !!cont;
    S.chunkAt = 0;
    S.playing = true;
    S.paused = false;
    S.mode = 'audio';
    paint('loading');
    goToModal(idx);
    playChunk(S.token);
  }

  function pausePlayback() {
    if (!S.playing) return;
    S.playing = false;
    S.paused = true;
    try {
      if (S.mode === 'audio' && audio) audio.pause();
      else if ('speechSynthesis' in W) W.speechSynthesis.pause();
    } catch (e) {}
    paint('paused');
  }

  function resumePlayback() {
    if (S.playing) return;
    if (!S.paused) { playAt(S.idx >= 0 ? S.idx : 0, S.cont); return; }
    S.playing = true;
    S.paused = false;
    if (S.mode === 'device' && 'speechSynthesis' in W) {
      try { W.speechSynthesis.resume(); paint('playing'); return; } catch (e) {}
    }
    var a = audio;
    if (a && a.src && a.currentTime > 0) {
      var p = a.play();
      paint('playing');
      if (p && p.then) p['catch'](function () { S.playing = false; S.paused = true; playAt(S.idx, S.cont); });
      return;
    }
    playAt(S.idx >= 0 ? S.idx : 0, S.cont);
  }

  function stopAudio() {
    S.token++;
    S.playing = false;
    S.paused = false;
    S.chunkAt = 0;
    if (audio) {
      try { audio.pause(); } catch (e) {}
      try { audio.removeAttribute('src'); } catch (e) {}
    }
    if ('speechSynthesis' in W) { try { W.speechSynthesis.cancel(); } catch (e) {} }
    speechUtt = null;
    S.spoken = [];
    paint('idle');
    var mini = $('newsAudioMini');
    if (mini) mini.hidden = true;
  }

  function step(dir) {
    var total = list().length;
    if (!total) return;
    var base = S.idx >= 0 ? S.idx : (W.sg5NewsIndexNow ? W.sg5NewsIndexNow() : 0);
    var idx = Math.max(0, Math.min(total - 1, base + dir));
    if (idx === S.idx && (S.playing || S.paused)) { playAt(idx, S.cont); return; }
    if (S.playing || S.paused) playAt(idx, S.cont);
    else { S.idx = idx; goToModal(idx); paint('idle'); }
  }

  /* ── v318 · 배속 바꿔기 ─────────────────────────────────────────────── */
  function setRate(r, quiet) {
    var i = rateIndex(r);
    S.rate = i >= 0 ? RATES[i] : 1;
    try { W.localStorage.setItem(RATE_KEY, String(S.rate)); } catch (e) {}
    applyRate();
    /* 기기 음성은 진행 중인 문장의 속도를 바꿀 수 없다 — 지금 묶음을 새 속도로 다시 읽는다 */
    if (!quiet && S.mode === 'device' && S.playing && 'speechSynthesis' in W) {
      S.gen++;
      try { W.speechSynthesis.cancel(); } catch (e) {}
      speakNext(S.token);
    }
    paint(S.playing ? 'playing' : (S.paused ? 'paused' : 'idle'));
  }

  function cycleRate() {
    var i = rateIndex(S.rate);
    setRate(RATES[(i + 1) % RATES.length]);
  }

  /* ── 5) 최후 폴백: 기기 음성 ───────────────────────────────────────── */
  function playDeviceArticle(idx, my) {
    var text = articleText(list()[idx]);
    if (my !== S.token || !S.playing) return;
    if (!('speechSynthesis' in W) || !text) {
      S.playing = false;
      S.paused = false;
      paint('idle');
      var now = $('newsAudioNow');
      if (now) now.textContent = '음성을 준비하지 못했습니다 · 다시 눌러 주세요';
      var mini = $('newsAudioMini');
      if (mini) mini.hidden = false;
      return;
    }
    S.mode = 'device';
    S.gen++;
    try { W.speechSynthesis.cancel(); } catch (e) {}
    S.spoken = splitChunks(text);
    S.spokenAt = 0;
    paint('playing');
    speakNext(my);
  }

  function speakNext(my) {
    if (my !== S.token || !S.playing) return;
    var g = S.gen;
    var text = S.spoken[S.spokenAt];
    if (!text) { finishArticle(); return; }
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    u.rate = S.rate;                       /* v318 · 배속 반영 */
    try {
      var vs = W.speechSynthesis.getVoices() || [], ko = null, best = null;
      for (var i = 0; i < vs.length; i++) {
        if (!/^ko/i.test(vs[i].lang || '')) continue;
        if (!ko) ko = vs[i];
        if (/Google|Samsung|Microsoft|Natural|Premium/i.test(vs[i].name || '')) { best = vs[i]; break; }
      }
      if (best || ko) u.voice = best || ko;
    } catch (e) {}
    u.onend = function () {
      if (my !== S.token || !S.playing || g !== S.gen) return;
      S.spokenAt++;
      speakNext(my);
    };
    u.onerror = function () {
      if (my !== S.token || g !== S.gen) return;
      S.playing = false;
      S.paused = false;
      paint('idle');
    };
    speechUtt = u;
    try { W.speechSynthesis.speak(u); } catch (e) {}
  }

  /* ── 6) 버튼 ───────────────────────────────────────────────────────── */
  function toggleHead() {
    if (S.playing) { pausePlayback(); return; }
    if (S.paused) { resumePlayback(); return; }
    var idx = (S.idx >= 0) ? S.idx : (W.sg5NewsIndexNow ? Math.max(0, W.sg5NewsIndexNow()) : 0);
    if (W.sg5NewsIndexNow) idx = Math.max(0, W.sg5NewsIndexNow());
    playAt(idx, false);
  }

  function bind() {
    var head = $('newsAudioHead');
    if (head) {
      if (!head.querySelector('svg')) head.innerHTML = headphoneSvg(17) + '<span class="nm-audio-waves" aria-hidden="true"><i></i><i></i><i></i></span>';
      head.addEventListener('click', function (e) { e.preventDefault(); toggleHead(); });
    }
    var play = $('newsAudioPlay');
    if (play) play.addEventListener('click', function (e) { e.preventDefault(); if (S.playing) pausePlayback(); else resumePlayback(); });
    var next = $('newsAudioNext');
    if (next) next.addEventListener('click', function (e) { e.preventDefault(); step(1); });
    var cont = $('newsAudioCont');
    if (cont) cont.addEventListener('click', function (e) {
      e.preventDefault();
      S.cont = !S.cont;
      paint(S.playing ? 'playing' : (S.paused ? 'paused' : 'idle'));
      if (S.cont && (S.playing || S.paused)) prefetch(S.idx, S.chunkAt + 1);
    });
    var stop = $('newsAudioStop');
    if (stop) stop.addEventListener('click', function (e) { e.preventDefault(); S.cont = false; stopAudio(); });
    var rateBtn = $('newsAudioRate');
    if (rateBtn) rateBtn.addEventListener('click', function (e) { e.preventDefault(); cycleRate(); });

    /* 기사 카드의 작은 🎧 — 그 기사만 읽는다 (카드 열기와 겹치지 않게 capture) */
    D.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-news-listen]');
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      var idx = Number(b.getAttribute('data-news-listen'));
      if (!isFinite(idx)) return;
      unlockAudio();
      if (S.idx === idx && (S.playing || S.paused)) { stopAudio(); return; }
      playAt(idx, false);
    }, true);
    D.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var b = e.target.closest && e.target.closest('[data-news-listen]');
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      var idx = Number(b.getAttribute('data-news-listen'));
      if (!isFinite(idx)) return;
      playAt(idx, false);
    }, true);

    paint('idle');     /* v318 · 저장된 배속을 칩에 먼저 보여 둔다 */
  }

  /* ── 7) 뉴스 모달에서 부르는 훅 ────────────────────────────────────── */
  var api = {
    opened: function (idx) {
      if (!S.playing && !S.paused) S.idx = (typeof idx === 'number' && idx >= 0) ? idx : (S.idx >= 0 ? S.idx : 0);
      var mini = $('newsAudioMini');
      if (mini) mini.hidden = !(S.playing || S.paused);
      paint(S.playing ? 'playing' : (S.paused ? 'paused' : 'idle'));
    },
    closed: function () {
      S.cont = false;
      stopAudio();
    },
    synced: function (idx) {
      if (S.suppressSync) return;
      if (typeof idx !== 'number' || idx < 0) return;
      if (idx === S.idx) { markListBtns(); return; }
      S.idx = idx;
      S.chunkAt = 0;
      if (S.playing) { playAt(idx, S.cont); return; }
      paint(S.paused ? 'paused' : 'idle');
    },
    /* 검증용 — 화면 없이도 재생 상태를 읽을 수 있게 */
    state: function () {
      return {
        playing: S.playing, paused: S.paused, cont: S.cont, idx: S.idx, chunk: S.chunkAt,
        mode: S.mode, engine: S.lastEngine, total: list().length, chunks: S.idx >= 0 ? chunksFor(S.idx).length : 0,
        rate: S.rate, audioRate: audio ? audio.playbackRate : null,
        audioPitch: audio ? (audio.preservesPitch !== false) : null,
        head: (function () { var h = $('newsAudioHead'); return h ? h.className : ''; })()
      };
    },
    /* v318 · 검증용 — 이 기사를 어떤 문자열로 읽는지 그대로 돌려준다 */
    text: function (idx) {
      var items = list();
      var n = (typeof idx === 'number' && idx >= 0) ? idx : Math.max(0, S.idx);
      return items.length ? articleText(items[n]) : '';
    },
    chunks: function (idx) {
      var items = list();
      var n = (typeof idx === 'number' && idx >= 0) ? idx : Math.max(0, S.idx);
      return items.length ? splitChunks(articleText(items[n])) : [];
    },
    setRate: function (r) { setRate(r); return S.rate; }
  };
  window.sg5NewsAudio = api;

  /* 지면 머리줄의 작은 🎧 — 모달을 열고 1번부터 이어 읽는다 */
  window.sg5NewsListenAll = function () {
    var items = list();
    if (!items.length) return;
    unlockAudio();
    var start = (S.idx >= 0 && (S.playing || S.paused)) ? S.idx : 0;
    if (typeof W.openNewsModal === 'function') { try { W.openNewsModal(start); } catch (e) {} }
    S.suppressSync = true;
    setTimeout(function () {
      S.suppressSync = false;
      playAt(start, true);
    }, 60);
  };

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', bind);
  else bind();
})();
