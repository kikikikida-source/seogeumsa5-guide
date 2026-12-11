/* ============================================================================
   v314 (2026-12-12) — 오늘의 신문 아나운서 음성 듣기 (사용자 요청 #16223)

   · 각 기사 슬라이드에 🔊 듣기 — 그 기사 제목+요약을 아나운서 목소리로 읽는다.
   · 모달 위 막대의 ▶ = `전체 뉴스 이어 듣기` — 1번부터 끝까지 끊김 없이 이어 읽는다.
     다음 기사 오디오를 **미리 받아 두고**(prefetch) 끝나는 순간 바로 재생해
     기사 사이 공백을 없앤다.
   · 목소리: 여성(anchor) / 남성(anchor_m) — /api/tts 의 Gemini TTS + Edge Neural 폴백.
   · API 가 429·실패면 기기 음성(speechSynthesis, ko-KR)으로 안전하게 넘어간다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5NewsAudio) return;
  window.__sg5NewsAudio = 1;

  var D = document, W = window;

  /* ── 0) 스타일 ─────────────────────────────────────────────────────── */
  var css = D.getElementById('sg5V314NewsAudioCss');
  if (!css) {
    css = D.createElement('style');
    css.id = 'sg5V314NewsAudioCss';
    (D.head || D.documentElement).appendChild(css);
  }
  css.textContent = [
    '#newsModalCard .nm-audio{display:flex;align-items:center;gap:6px;margin:2px 0 8px;padding:7px 8px;border-radius:14px;',
    '  background:linear-gradient(180deg,#F4F9FF,#EAF2FF);border:1px solid #D3E3FA;box-shadow:0 2px 8px -6px rgba(10,45,110,.5);}',
    '#newsModalCard .nm-audio[hidden]{display:none}',
    '#newsModalCard .nm-audio-play{flex:0 0 auto;width:36px;height:36px;border-radius:12px;border:0;background:#1688f0;color:#fff;',
    '  display:inline-flex;align-items:center;justify-content:center;font-size:13px;cursor:pointer;box-shadow:0 4px 10px -6px rgba(22,136,240,.9);}',
    '#newsModalCard .nm-audio-play:active{transform:scale(.94)}',
    '#newsModalCard .nm-audio-play.is-on{background:#0F295C}',
    '#newsModalCard .nm-audio-info{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:1px;line-height:1.2}',
    '#newsModalCard .nm-audio-info b{font-size:12px;font-weight:900;letter-spacing:-.02em;color:#0F295C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#newsModalCard .nm-audio-info span{font-size:10.5px;font-weight:800;color:#5C7090;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#newsModalCard .nm-audio-seg{flex:0 0 auto;display:inline-flex;padding:2px;border-radius:9px;background:#DCE8F8;gap:2px}',
    '#newsModalCard .nm-audio-seg button{border:0;background:transparent;color:#4A5F7E;font-family:inherit;font-size:10.5px;font-weight:900;',
    '  padding:3px 6px;border-radius:7px;cursor:pointer;letter-spacing:-.02em}',
    '#newsModalCard .nm-audio-seg button.is-on{background:#fff;color:#0B5CD6;box-shadow:0 1px 3px rgba(15,41,92,.18)}',
    '#newsModalCard .nm-audio-nav{flex:0 0 auto;display:flex;align-items:center;gap:1px}',
    '#newsModalCard .nm-audio-skip,#newsModalCard .nm-audio-stop{border:0;background:transparent;color:#405776;font-family:inherit;',
    '  width:24px;height:30px;border-radius:8px;font-size:14px;font-weight:900;cursor:pointer;line-height:1}',
    '#newsModalCard .nm-audio-stop{font-size:10px;color:#8A5A5A}',
    '#newsModalCard .nm-audio-skip:active,#newsModalCard .nm-audio-stop:active{background:#D8E6FA}',
    '#newsModalCard .nm-listen{display:inline-flex;align-items:center;gap:4px;border-color:#BCD6FF;background:#EDF4FF;color:#0B5CD6;font-weight:900}',
    '#newsModalCard .nm-listen.is-on{background:#0F295C;border-color:#0F295C;color:#fff}',
    ':root[data-theme="dark"] #newsModalCard .nm-audio{background:linear-gradient(180deg,#16273F,#132135);border-color:#25405F}',
    ':root[data-theme="dark"] #newsModalCard .nm-audio-info b{color:#E6F0FB}',
    ':root[data-theme="dark"] #newsModalCard .nm-audio-info span{color:#9FB3CA}',
    ':root[data-theme="dark"] #newsModalCard .nm-audio-seg{background:#23364F}',
    ':root[data-theme="dark"] #newsModalCard .nm-audio-seg button{color:#B8C9DE}',
    ':root[data-theme="dark"] #newsModalCard .nm-audio-seg button.is-on{background:#0F295C;color:#DCEBFF}',
    ':root[data-theme="dark"] #newsModalCard .nm-audio-skip,:root[data-theme="dark"] #newsModalCard .nm-audio-stop{color:#B8C9DE}',
    ':root[data-theme="dark"] #newsModalCard .nm-listen{background:#18304F;border-color:#2A4A72;color:#CFE4FF}'
  ].join('\n');

  /* ── 1) 상태 ───────────────────────────────────────────────────────── */
  var S = {
    voice: 'f',
    playing: false,       /* 오디오가 실제로 재생 중 */
    continuous: false,    /* 전체 이어 듣기 모드 */
    idx: -1,              /* 지금 듣는(또는 준비한) 기사 번호 */
    token: 0,             /* 재생 세대 — 늦게 도착한 옛 요청을 버린다 */
    suppressSync: false,
    cache: {},            /* idx|voice → {url, engine} */
    pending: {}           /* idx|voice → Promise */
  };
  var audio = null;
  var speechUtt = null;

  function $(id) { return D.getElementById(id); }
  function list() { return (W.sg5NewsList && W.sg5NewsList()) || []; }
  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* 기사 하나를 아나운서가 읽을 문장으로 — 제목 다음에 요약·본문. 700자 제한에 맞춘다. */
  function articleText(item) {
    if (!item) return '';
    var parts = [norm(item.title)];
    var sum = norm(item.summary);
    if (sum && sum !== parts[0]) parts.push(sum);
    var body = Array.isArray(item.body) ? item.body : [];
    for (var i = 0; i < body.length; i++) {
      var p = norm(body[i]);
      if (!p || p === sum) continue;
      parts.push(p);
    }
    var out = parts.filter(Boolean).join(' ');
    if (out.length <= 640) return out;
    var cut = out.slice(0, 640);
    var dot = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('다. '), cut.lastIndexOf('요. '));
    if (dot > 240) cut = cut.slice(0, dot + 1);
    return cut;
  }

  function persona() { return S.voice === 'm' ? 'anchor_m' : 'anchor'; }

  /* ── 2) 오디오 받기 (같은 기사·같은 목소리는 한 번만) ───────────────── */
  function loadAudio(idx, voice) {
    var key = idx + '|' + voice;
    if (S.cache[key]) return Promise.resolve(S.cache[key]);
    if (S.pending[key]) return S.pending[key];
    var item = list()[idx];
    var text = articleText(item);
    if (!text) return Promise.resolve(null);
    var p = fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ persona: voice === 'm' ? 'anchor_m' : 'anchor', text: text })
    }).then(function (r) {
      if (!r.ok) throw new Error('tts_http_' + r.status);
      return r.json();
    }).then(function (d) {
      if (!d || !d.audioBase64) throw new Error('tts_empty');
      var rec = { url: 'data:' + (d.mimeType || 'audio/wav') + ';base64,' + d.audioBase64, engine: d.engine || '' };
      S.cache[key] = rec;
      delete S.pending[key];
      return rec;
    })['catch'](function () {
      delete S.pending[key];
      return null;
    });
    S.pending[key] = p;
    return p;
  }

  /* 다음 기사 오디오를 미리 받는다 — 끝나는 순간 바로 이어지게 */
  function prefetch(idx) {
    var n = idx + 1;
    if (n < 0 || n > list().length - 1) return;
    if (S.cache[n + '|' + S.voice] || S.pending[n + '|' + S.voice]) return;
    loadAudio(n, S.voice);
  }

  /* ── 3) 재생 ───────────────────────────────────────────────────────── */
  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = 'auto';
    audio.setAttribute('playsinline', '');
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', function () { if (S.playing) fallbackSpeak(); });
    return audio;
  }

  function setPlayBtn(on) {
    var b = $('newsAudioPlay');
    if (!b) return;
    b.classList.toggle('is-on', !!on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    var ico = b.querySelector('.nm-audio-play-ico');
    if (ico) ico.textContent = on ? '❚❚' : '▶';
  }

  function setMeta(text, sub) {
    var now = $('newsAudioNow'), meta = $('newsAudioMeta');
    if (now && text != null) now.textContent = text;
    if (meta && sub != null) meta.textContent = sub;
  }

  function shortTitle(item) {
    var t = norm(item && item.title);
    return t.length > 34 ? t.slice(0, 33) + '…' : t;
  }

  function paintState(state) {
    var total = list().length;
    var item = list()[S.idx];
    if (state === 'playing') {
      setPlayBtn(true);
      setMeta(S.idx + 1 + ' / ' + total + ' · ' + (S.voice === 'm' ? '남성' : '여성') + ' 아나운서',
        shortTitle(item) || '아나운서가 기사를 읽고 있습니다');
    } else if (state === 'loading') {
      setPlayBtn(true);
      setMeta(S.idx + 1 + ' / ' + total + ' · 준비 중…', '아나운서 음성을 만드는 중입니다');
    } else if (state === 'paused') {
      setPlayBtn(false);
      setMeta(S.idx + 1 + ' / ' + total + ' · 일시정지', shortTitle(item));
    } else {
      setPlayBtn(false);
      setMeta('전체 뉴스 이어 듣기', total ? ('총 ' + total + '건 · ' + (S.voice === 'm' ? '남성' : '여성') + ' 아나운서') : '아나운서가 기사를 읽어 줍니다');
    }
  }

  function showBar() {
    var bar = $('newsAudioBar');
    if (bar) bar.hidden = false;
    paintState(S.playing ? 'playing' : 'idle');
  }
  function hideBar() {
    var bar = $('newsAudioBar');
    if (bar) bar.hidden = true;
  }

  function stopAudio(quiet) {
    S.token++;
    S.playing = false;
    if (audio) {
      try { audio.pause(); } catch (e) {}
      try { audio.removeAttribute('src'); } catch (e) {}
    }
    if ('speechSynthesis' in W) { try { W.speechSynthesis.cancel(); } catch (e) {} }
    speechUtt = null;
    paintState(quiet ? 'idle' : 'paused');
  }

  function goToModal(idx) {
    if (!(W.sg5NewsList && W.sg5NewsList().length)) return;
    if (typeof W.openNewsModal !== 'function') return;
    if (W.sg5NewsIndexNow && W.sg5NewsIndexNow() === idx) return;
    S.suppressSync = true;
    try { W.openNewsModal(idx); } catch (e) {}
    setTimeout(function () { S.suppressSync = false; }, 700);
  }

  /* idx 기사를 읽는다. continuous 이면 끝난 뒤 다음 기사로 넘어간다. */
  function playAt(idx, continuous) {
    var items = list();
    if (!items.length) return;
    idx = Math.max(0, Math.min(items.length - 1, Number(idx) || 0));
    S.idx = idx;
    S.continuous = !!continuous;
    var my = ++S.token;
    var voice = S.voice;
    S.playing = true;
    paintState('loading');
    goToModal(idx);
    markListenBtn();

    var fallback = function () {
      if (my !== S.token) return;
      fallbackSpeak(my);
    };

    loadAudio(idx, voice).then(function (rec) {
      if (my !== S.token || !S.playing) return;
      if (!rec) { fallback(); return; }
      var a = ensureAudio();
      try { a.pause(); } catch (e) {}
      a.src = rec.url;
      var p = a.play();
      if (p && p.then) {
        p.then(function () {
          if (my !== S.token) return;
          paintState('playing');
          prefetch(idx);
        })['catch'](function () { fallback(); });
      } else {
        paintState('playing');
        prefetch(idx);
      }
    });
  }

  function onEnded() {
    if (!S.playing) return;
    var last = list().length - 1;
    if (!S.continuous) {
      S.playing = false;
      paintState('idle');
      markListenBtn();
      return;
    }
    if (S.idx >= last) {
      S.playing = false;
      S.continuous = false;
      setPlayBtn(false);
      setMeta('전체 뉴스 듣기 끝', '마지막 ' + (last + 1) + '번 기사까지 들었습니다');
      markListenBtn();
      return;
    }
    /* 다음 기사 — 미리 받아 둔 오디오가 있으면 곧바로 이어진다 */
    playAt(S.idx + 1, true);
  }

  /* ── 4) 기기 음성 폴백 (API 429·실패 시) ───────────────────────────── */
  function fallbackSpeak(myToken) {
    var item = list()[S.idx];
    var text = articleText(item);
    S.playing = false;
    markListenBtn();
    if (!('speechSynthesis' in W) || !text) {
      paintState('paused');
      setMeta('음성을 불러오지 못했습니다', '잠시 뒤 다시 눌러 주세요');
      return;
    }
    try { W.speechSynthesis.cancel(); } catch (e) {}
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    u.rate = 1.0;
    u.pitch = S.voice === 'm' ? 0.92 : 1.02;
    var ko = null;
    try {
      var vs = W.speechSynthesis.getVoices() || [];
      for (var i = 0; i < vs.length; i++) if (/^ko/i.test(vs[i].lang)) { ko = vs[i]; break; }
    } catch (e) {}
    if (ko) u.voice = ko;
    speechUtt = u;
    u.onend = function () { if (myToken != null && myToken !== S.token) return; onEnded(); };
    W.speechSynthesis.speak(u);
    paintState('playing');
    setMeta(S.idx + 1 + ' / ' + list().length + ' · 기기 음성', shortTitle(item));
  }

  function markListenBtn() {
    var stage = $('newsFlipStage');
    if (!stage) return;
    var btns = stage.querySelectorAll('[data-news-listen]');
    for (var i = 0; i < btns.length; i++) {
      var on = S.playing && Number(btns[i].getAttribute('data-news-listen')) === S.idx;
      btns[i].classList.toggle('is-on', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  /* ── 5) 버튼 연결 ──────────────────────────────────────────────────── */
  function togglePlay() {
    if (!list().length) return;
    if (S.playing) { stopAudio(); return; }
    var idx = (S.idx >= 0) ? S.idx : (W.sg5NewsIndexNow ? Math.max(0, W.sg5NewsIndexNow()) : 0);
    playAt(idx, true);
  }

  function step(dir) {
    var total = list().length;
    if (!total) return;
    var idx = Math.max(0, Math.min(total - 1, (S.idx >= 0 ? S.idx : 0) + dir));
    if (idx === S.idx && S.playing) return;
    if (S.playing || S.continuous) playAt(idx, S.continuous || dir !== 0);
    else { S.idx = idx; goToModal(idx); paintState('paused'); }
  }

  function bind() {
    var play = $('newsAudioPlay');
    if (play) play.addEventListener('click', togglePlay);
    var prev = $('newsAudioPrev');
    if (prev) prev.addEventListener('click', function () { step(-1); });
    var next = $('newsAudioNext');
    if (next) next.addEventListener('click', function () { step(1); });
    var stop = $('newsAudioStop');
    if (stop) stop.addEventListener('click', function () { S.continuous = false; stopAudio(); });

    var seg = document.querySelectorAll('#newsAudioBar [data-audio-voice]');
    for (var i = 0; i < seg.length; i++) {
      seg[i].addEventListener('click', function () {
        var v = this.getAttribute('data-audio-voice') === 'm' ? 'm' : 'f';
        if (v === S.voice) return;
        S.voice = v;
        for (var j = 0; j < seg.length; j++) {
          var on = seg[j].getAttribute('data-audio-voice') === v;
          seg[j].classList.toggle('is-on', on);
          seg[j].setAttribute('aria-pressed', on ? 'true' : 'false');
        }
        if (S.playing) playAt(S.idx, S.continuous);   /* 같은 기사를 새 목소리로 다시 */
        else paintState('idle');
      });
    }

    /* 각 기사 카드의 🔊 듣기 — 그 기사만 읽는다 */
    D.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-news-listen]');
      if (!b) return;
      e.preventDefault();
      var idx = Number(b.getAttribute('data-news-listen'));
      if (!isFinite(idx)) return;
      if (S.playing && S.idx === idx) { stopAudio(); return; }
      playAt(idx, false);
    }, true);
  }

  /* ── 6) 뉴스 모달에서 부르는 훅 ────────────────────────────────────── */
  var api = {
    opened: function (idx) {
      S.idx = (typeof idx === 'number' && idx >= 0) ? idx : (S.idx >= 0 ? S.idx : 0);
      showBar();
      markListenBtn();
    },
    closed: function () {
      S.continuous = false;
      stopAudio(true);
      hideBar();
    },
    synced: function (idx) {
      if (S.suppressSync) return;
      if (typeof idx !== 'number' || idx < 0) return;
      if (idx === S.idx) { markListenBtn(); return; }
      S.idx = idx;
      if (S.playing) { playAt(idx, S.continuous); return; }
      paintState('paused');
      markListenBtn();
    }
  };
  window.sg5NewsAudio = api;

  /* 지면 머리줄의 `▶ 전체 듣기` — 모달을 열고 1번부터 이어 읽는다 */
  window.sg5NewsListenAll = function () {
    var items = list();
    if (!items.length) return;
    if (typeof W.openNewsModal !== 'function') return;
    var start = (S.idx >= 0 && S.playing) ? S.idx : 0;
    try { W.openNewsModal(start); } catch (e) {}
    setTimeout(function () { playAt(start, true); }, 60);
  };

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', bind);
  else bind();
})();
