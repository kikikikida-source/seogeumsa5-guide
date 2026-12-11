import crypto from 'crypto';
import tls from 'tls';

const TRUSTED_CLIENT_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
const SEC_MS_GEC_VERSION = '2-143.0.3650.75';
const EDGE_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)' +
  ' Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0';

/* ── v317 · Sec-MS-GEC v2 (edge-tts 7.4.2 strict port) ─────────────────────
   Microsoft 가 Sec-MS-GEC-Version 1-130.x 를 403 으로 막고 2-143.0.3650.75 를
   요구한다. 토큰은 `<CS64 16hex>-<SHA 64hex>` 이고, 여기 쓰인 해시는 표준
   SHA-256 이 아니라 edge_tts/drm.py 의 전용 변형이므로 1비트도 다르지 않게
   BigInt 로 그대로 옮겼다. 파이썬 `generate_sec_ms_gec_v2(ts)` 와 출력이
   완전히 같은 것을 13개 벡터(정수·소수 타임스탬프 + 6개 임의 문자열)로 확인. */
const U32 = 0xFFFFFFFFn;

const SHA256_INITIAL = [
  0x6A09E667n, 0xBB67AE85n, 0x3C6EF372n, 0xA54FF53An, 0x510E527Fn, 0x9B05688Cn, 0x1F83D9ABn, 0x5BE0CD19n,
];
const SHA256_STATE = [
  0xFD9FBEA2n, 0x91243CE7n, 0xBE499094n, 0xCD2E1E0An, 0x6C006F49n, 0x04BD35ABn, 0xFEB0A7E4n, 0x03EFFBD2n,
];
const SHA256_SCHEDULE = [
  0xEB24BF9En, 0x1558691Fn, 0xA0C09EE2n, 0x0CFA32BAn, 0xA622EE8Cn, 0xD1DD9491n, 0xC0DD25A0n, 0xF9E70AB6n,
  0xF0C31573n, 0x7058CE4En, 0x7188E606n, 0x00E5AB33n, 0xD258B060n, 0x72766564n,
];
const SHA256_ROUND_CONSTANTS = [
  0x428A2F98n, 0x71374491n, 0xB5C0FBCFn, 0xE9B5DBA5n, 0x3956C25Bn, 0x59F111F1n, 0x923F82A4n, 0xAB1C5ED5n,
  0xD807AA98n, 0x12835B01n, 0x243185BEn, 0x550C7DC3n, 0x72BE5D74n, 0x80DEB1FEn, 0x9BDC06A7n, 0xC19BF174n,
  0xE49B69C1n, 0xEFBE4786n, 0x0FC19DC6n, 0x240CA1CCn, 0x2DE92C6Fn, 0x4A7484AAn, 0x5CB0A9DCn, 0x76F988DAn,
  0x983E5152n, 0xA831C66Dn, 0xB00327C8n, 0xBF597FC7n, 0xC6E00BF3n, 0xD5A79147n, 0x06CA6351n, 0x14292967n,
  0x27B70A85n, 0x2E1B2138n, 0x4D2C6DFCn, 0x53380D13n, 0x650A7354n, 0x766A0ABBn, 0x81C2C92En, 0x92722C85n,
  0xA2BFE8A1n, 0xA81A664Bn, 0xC24B8B70n, 0xC76C51A3n, 0xD192E819n, 0xD6990624n, 0xF40E3585n, 0x106AA070n,
  0x19A4C116n, 0x1E376C08n, 0x2748774Cn, 0x34B0BCB5n, 0x391C0CB3n, 0x4ED8AA4An, 0x5B9CCA4Fn, 0x682E6FF3n,
  0x748F82EEn, 0x78A5636Fn, 0x84C87814n, 0x8CC70208n, 0x90BEFFFAn, 0xA4506CEBn, 0xBEF9A3F7n, 0xC67178F2n,
];
const SHA256_BLOCK_CONSTANTS = [
  0x428A2F98n, 0x71374491n, 0xB5C0FBCFn, 0xE9B5DBA5n, 0x3956C25Bn, 0x59F111F1n, 0x923F82A4n, 0xAB1C5ED5n,
  0xD807AA98n, 0x12835B01n, 0x243185BEn, 0x550C7DC3n, 0x72BE5D74n, 0x80DEB1FEn, 0xC9DC06A7n, 0xC19BF174n,
  0xE49B69C1n, 0xEFBE4786n, 0x0FC19DC6n, 0x240CA1CCn, 0x2DE92C6Fn, 0x4A7484AAn, 0x5CB0A9DCn, 0x76F988DAn,
  0x983E5152n, 0xA831C66Dn, 0xB00327C8n, 0xBF597FC7n, 0xC6E00BF3n, 0xD5A79147n, 0x06CA6351n, 0x14292967n,
  0x27B70A85n, 0x2E1B2138n, 0x4D2C6DFCn, 0x53380D13n, 0x650A7354n, 0x766A0ABBn, 0x81C2C92En, 0x92722C85n,
  0xA2BFE8A1n, 0xA81A664Bn, 0xC24B8B70n, 0xC76C51A3n, 0xD192E819n, 0xD6990624n, 0xF40E3585n, 0x106AA070n,
  0x19A4C116n, 0x1E376C08n, 0x2748774Cn, 0x34B0BCB5n, 0x391C0CB3n, 0x4ED8AA4An, 0x5B9CCA4Fn, 0x682E6FF3n,
  0x748F82EEn, 0x78A5636Fn, 0x84C87814n, 0x8CC70208n, 0x90BEFFFAn, 0xA4506CEBn, 0xBEF9A3F7n, 0xC67178F2n,
];
const CS64_COEFFICIENTS_FLAT = [
  0xE82E91B1n, 0xB32700D0n, 0x44DE24C6n, 0x88DFF51Dn, 0x3BEB65BCn, 0x29514038n, 0xC89C5933n, 0xB328CBDFn,
  0x8D1EC211n, 0xD405B4D5n, 0x314EF5D5n, 0x26E55F3Cn, 0xE92491B1n, 0x607801C6n, 0xF0A5B9D5n, 0x82B2C1FBn,
  0x06064CF3n, 0xFA51A3DAn, 0xDA79FA60n, 0x207CC464n, 0xBED20560n, 0x3C3C74F3n, 0x89F9C9F8n, 0xD2D14B61n,
  0x35FA38C6n, 0xBB04A2C1n, 0xCB49E3C6n, 0xC5626167n,
];
const CS64_FACTOR = 0x82893933n;
const CS64_ADJUSTMENT0 = 0xF2F90B1An;
const CS64_ADJUSTMENT1 = 0x0B1A0000n;
const SHA256_ADJUSTMENT = 0xC9DC06A7n;
const SIGMA0_ADJUSTMENT = 0x059C0B80n;
const SIGMA1_ADJUSTMENT = 0x000B92C0n;

const rol16 = (v) => { v &= U32; return ((v << 16n) | (v >> 16n)) & U32; };

function wordsLe4Even(data) {
  const pad = (4 - (data.length % 4)) % 4;
  const padded = pad ? Buffer.concat([data, Buffer.alloc(pad)]) : Buffer.from(data);
  const words = [];
  for (let i = 0; i < padded.length; i += 4) words.push(BigInt(padded.readUInt32LE(i)));
  if (words.length % 2) words.push(0n);
  return words;
}

const sigma0 = (v) => { v &= U32; return ((v >> 7n) ^ (v << 25n) ^ (v >> 18n) ^ (v << 14n) ^ (v >> 3n)) & U32; };
const sigma1 = (v) => { v &= U32; return ((v >> 17n) ^ (v << 15n) ^ (v >> 19n) ^ (v << 13n) ^ (v >> 10n)) & U32; };

function sha256Rounds(state, words, firstRound) {
  let [a, b, c, d, e, f, g, h] = state;
  const K = firstRound === 14 ? SHA256_BLOCK_CONSTANTS : SHA256_ROUND_CONSTANTS;
  for (let i = firstRound || 0; i < 64; i++) {
    const rotE = e * 0x100000001n;
    const rotA = a * 0x100000001n;
    const t1 = h + ((rotE >> 6n) ^ (rotE >> 11n) ^ (rotE >> 25n)) + (g ^ (e & (f ^ g))) + K[i] + words[i];
    const t2 = ((rotA >> 2n) ^ (rotA >> 13n) ^ (rotA >> 22n)) + ((a & b) | (c & (a | b)));
    h = g; g = f; f = e; e = (d + t1) & U32;
    d = c; c = b; b = a; a = (t1 + t2) & U32;
  }
  return [a, b, c, d, e, f, g, h];
}

function expandSchedule(words, firstWord) {
  for (let index = firstWord || 16; index < 64; index++) {
    const x = words[index - 2];
    const y = words[index - 15];
    const s1 = (x >> 17n) ^ (x << 15n) ^ (x >> 19n) ^ (x << 13n) ^ (x >> 10n);
    const s0 = (y >> 7n) ^ (y << 25n) ^ (y >> 18n) ^ (y << 14n) ^ (y >> 3n);
    words.push((s1 + words[index - 7] + s0 + words[index - 16]) & U32);
  }
}

function sha256Init(data) {
  const words = new Array(14).fill(0n);
  words.push(BigInt(data.readUIntBE(0, 3)));
  words.push(BigInt(data.readUIntBE(3, 4)));
  for (let index = 16; index < 30; index++) {
    let value = SHA256_SCHEDULE[index - 16];
    if (index - 2 >= 14) {
      value += index === 16
        ? sigma1(words[index - 2]) ^ SIGMA1_ADJUSTMENT
        : sigma1(words[index - 2]);
    }
    if (index - 7 >= 14) value += words[index - 7];
    if (index - 15 >= 14) {
      value += index === 29
        ? sigma0(words[index - 15]) ^ SIGMA0_ADJUSTMENT
        : sigma0(words[index - 15]);
    }
    words.push(value & U32);
  }
  words.push(
    (sigma1(words[28]) + words[23] + sigma0(words[15]) + words[14] + SHA256_ADJUSTMENT - SHA256_ROUND_CONSTANTS[14]) & U32
  );
  expandSchedule(words, 31);
  const working = sha256Rounds(SHA256_STATE, words, 14);
  return working.map((x, i) => (x + SHA256_INITIAL[i]) & U32);
}

function sha256Digest(data) {
  const length = 57 + data.length;
  const zeroCount = ((55 - length) % 64 + 64) % 64;
  const tail = Buffer.alloc(8);
  tail.writeBigUInt64BE(BigInt(length * 8), 0);
  const padded = Buffer.concat([data.subarray(7), Buffer.from([0x80]), Buffer.alloc(zeroCount), tail]);
  let state = sha256Init(data.subarray(0, 7));
  for (let off = 0; off < padded.length; off += 64) {
    const words = [];
    for (let i = 0; i < 16; i++) words.push(BigInt(padded.readUInt32BE(off + i * 4)));
    expandSchedule(words);
    const working = sha256Rounds(state, words);
    state = state.map((x, i) => (x + working[i]) & U32);
  }
  const out = Buffer.alloc(32);
  state.forEach((x, i) => out.writeUInt32BE(Number(x), i * 4));
  return out;
}

function cs64Digest(data, digest) {
  const keyA = BigInt(digest.readUInt32LE(0)) | 1n;
  const keyB = BigInt(digest.readUInt32LE(4)) | 1n;
  const factors = [(keyA * CS64_FACTOR) & U32, (keyB * CS64_FACTOR) & U32];
  const terms = [];
  const offsets = [];
  for (let i = 0; i < 14; i++) {
    terms.push((CS64_COEFFICIENTS_FLAT[i * 2] * factors[i % 2]) & U32);
    offsets.push(CS64_COEFFICIENTS_FLAT[i * 2 + 1]);
  }
  const words = wordsLe4Even(Buffer.concat([Buffer.from([0]), data]));
  words.forEach((word, index) => {
    let term = word * (index % 2 === 0 ? keyA : keyB);
    let offset = rol16(word) * (index % 2 === 0 ? 0xEF0569FBn : 0xC31713DBn);
    if (index === 0) {
      term += CS64_ADJUSTMENT0 * factors[0];
      offset += CS64_ADJUSTMENT1;
    }
    terms.push(term & U32);
    offsets.push(offset & U32);
  });
  let swapAcc = 0n;
  let swapLast = 0n;
  let state = 0n;
  let acc = 0n;
  for (let index = 0; index < terms.length; index += 2) {
    const x = terms[index];
    const y = terms[index + 1];
    let t = rol16((offsets[index] + x) & U32);
    let q = (t * 0x76F50F34n) & U32;
    swapAcc += (rol16(q) * 0xC3EFEA97n + q) & U32;
    t = rol16((offsets[index + 1] + y) & U32);
    q = (t * 0x1881CE3Cn) & U32;
    swapLast = (rol16(q) * 0x35BD1EC9n + q) & U32;
    swapAcc = (swapAcc + swapLast) & U32;
    state = (state * keyA + x) & U32;
    state = (rol16(state) * 0xCF98B111n) & U32;
    state = (rol16(state) * 0x87085B9Fn) & U32;
    state = (rol16(state) * 0x12CEB96Dn) & U32;
    state = (rol16(state) * 0x257E1D83n) & U32;
    acc += state;
    t = (state * keyB + y) & U32;
    t = (rol16(t) * 0xA27416F5n) & U32;
    t = (rol16(t) * 0xD38396FFn) & U32;
    state = (rol16((rol16(t) * 0x7C932B89n) & U32) * 0xBFA49F69n) & U32;
    acc = (acc + state) & U32;
  }
  const out = Buffer.alloc(8);
  out.writeUInt32LE(Number(swapLast ^ state), 0);
  out.writeUInt32LE(Number(swapAcc ^ acc), 4);
  return out;
}

/* 파이썬은 float 로 ticks 를 만들어 `:.0f` 로 찍는다. 1.34e17 은 double
   정밀도(2^53)를 넘어 16 단위로 반올림되므로, 같은 double 연산을 그대로
   써야 1비트도 어긋나지 않는다. */
function genSecMsGecV2(unixTimestamp) {
  let ticks = unixTimestamp === undefined ? Date.now() / 1000 : Number(unixTimestamp);
  ticks = ticks + 11644473600;
  ticks -= ticks % 300;
  ticks *= 1e7;
  const str = ticks.toFixed(0) + TRUSTED_CLIENT_TOKEN;
  const data = Buffer.from(str, 'ascii');
  const digest = sha256Digest(data);
  const cs64 = cs64Digest(data, digest);
  return `${cs64.toString('hex').toUpperCase()}-${digest.toString('hex').toUpperCase()}`;
}

function escapeXml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function encodeWsFrame(opcode, payloadBuf) {
  const len = payloadBuf.length;
  const mask = crypto.randomBytes(4);
  let header;
  if (len < 126) {
    header = Buffer.alloc(6);
    header[0] = 0x80 | opcode;
    header[1] = 0x80 | len;
    mask.copy(header, 2);
  } else if (len < 65536) {
    header = Buffer.alloc(8);
    header[0] = 0x80 | opcode;
    header[1] = 0x80 | 126;
    header.writeUInt16BE(len, 2);
    mask.copy(header, 4);
  } else {
    header = Buffer.alloc(14);
    header[0] = 0x80 | opcode;
    header[1] = 0x80 | 127;
    header.writeBigUInt64BE(BigInt(len), 2);
    mask.copy(header, 10);
  }
  const masked = Buffer.alloc(len);
  for (let i = 0; i < len; i++) masked[i] = payloadBuf[i] ^ mask[i & 3];
  return Buffer.concat([header, masked]);
}

/* ── v316 · Google 번역 한국어 여성 음성 ──────────────────────────────────
   Gemini TTS 가 429·실패할 때 서버 안에서 곧바로 대신 읽어 주는 2순위 엔진.
   180자 이하 문장 단위로 나눠 받아 MP3 버퍼를 이어 붙인다(한 곡처럼 재생). */
function splitForSpeech(text, max) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const sents = clean.split(/(?<=[.!?。？！])\s+/);
  const out = [];
  let buf = '';
  for (let s of sents) {
    s = s.trim();
    if (!s) continue;
    if ((buf ? buf + ' ' + s : s).length <= max) {
      buf = buf ? buf + ' ' + s : s;
      continue;
    }
    if (buf) out.push(buf);
    while (s.length > max) {
      let cut = s.lastIndexOf(',', max);
      if (cut < max * 0.55) cut = s.lastIndexOf(' ', max);
      if (cut < max * 0.55) cut = max - 1;
      out.push(s.slice(0, cut + 1).trim());
      s = s.slice(cut + 1).trim();
      if (!s) break;
    }
    buf = s;
  }
  if (buf) out.push(buf);
  return out.length ? out : [clean.slice(0, max)];
}

async function googleTtsChunk(q) {
  const query = `ie=UTF-8&q=${encodeURIComponent(q)}&tl=ko&client=tw-ob&ttsspeed=1`;
  const hosts = ['translate.google.com', 'translate.googleapis.com'];
  for (const host of hosts) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5000);
    try {
      const r = await fetch(`https://${host}/translate_tts?${query}`, {
        signal: ctrl.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
          'Referer': 'https://translate.google.com/',
          'Accept': '*/*'
        }
      });
      clearTimeout(timer);
      if (!r.ok) continue;
      const ab = await r.arrayBuffer();
      if (ab.byteLength > 1500) return Buffer.from(ab);
    } catch {
      clearTimeout(timer);
    }
  }
  return null;
}

async function synthesizeGoogleTranslate(text) {
  const parts = splitForSpeech(text, 170);
  if (!parts.length) return null;
  const bufs = [];
  for (let i = 0; i < parts.length; i++) {
    const b = await googleTtsChunk(parts[i]);
    if (!b) return null;
    bufs.push(b);
  }
  if (!bufs.length) return null;
  return { buf: Buffer.concat(bufs), mimeType: 'audio/mpeg', voice: 'ko-KR-google-female' };
}

async function synthesizeEdgeNeural(text, personaId, totalTimeout = 9000) {
  const EDGE_MAP = {
    seo: { voice: 'ko-KR-SunHiNeural', rate: '+2%', pitch: '+0Hz' },
    yeonhwa: { voice: 'ko-KR-SunHiNeural', rate: '-5%', pitch: '+5Hz' },
    han: { voice: 'ko-KR-HyunsuMultilingualNeural', rate: '-3%', pitch: '-3Hz' },
    mong: { voice: 'ko-KR-SunHiNeural', rate: '+8%', pitch: '+10Hz' },
    /* v317 · 오늘의 신문 아나운서 — 조선일보 뉴스 여성 아나운서 톤.
       SunHiNeural + 아주 살짝 빠른 또박또박한 방송 속도. */
    anchor: { voice: 'ko-KR-SunHiNeural', rate: '+2%', pitch: '+0Hz' },
    anchor_m: { voice: 'ko-KR-HyunsuMultilingualNeural', rate: '+0%', pitch: '-2Hz' }
  };
  const cfg = EDGE_MAP[personaId] || EDGE_MAP.seo;
  const reqId = crypto.randomBytes(16).toString('hex');
  const muid = crypto.randomBytes(16).toString('hex').toUpperCase();
  const wsKey = crypto.randomBytes(16).toString('base64');
  const ts = new Date().toISOString();
  const path =
    `/consumer/speech/synthesize/readaloud/edge/v1` +
    `?TrustedClientToken=${TRUSTED_CLIENT_TOKEN}&ConnectionId=${reqId}` +
    `&Sec-MS-GEC=${genSecMsGecV2()}&Sec-MS-GEC-Version=${SEC_MS_GEC_VERSION}`;

  return await new Promise((resolve) => {
    let settled = false;
    let upgraded = false;
    let rx = Buffer.alloc(0);
    const chunks = [];
    let sock;

    const done = (val) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (idleTimer) clearTimeout(idleTimer);
      try { sock && sock.destroy(); } catch {}
      resolve(val);
    };

    /* 문장 한 묶음(≈165자)은 30KB 남짓 — 2.5초로는 모자라 잘렸다.
       마지막 수신 후 1.2초가 조용하면 끝난 것으로 보고, 전체는 9초 상한. */
    let idleTimer = null;
    const bumpIdle = () => {
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => done(chunks.length ? { buf: Buffer.concat(chunks), mimeType: 'audio/mpeg', voice: cfg.voice } : null), 1200);
    };
    const timer = setTimeout(() => done(null), totalTimeout || 9000);

    sock = tls.connect(443, 'speech.platform.bing.com', { servername: 'speech.platform.bing.com' }, () => {
      const req = [
        `GET ${path} HTTP/1.1`,
        `Host: speech.platform.bing.com`,
        `Upgrade: websocket`,
        `Connection: Upgrade`,
        `Sec-WebSocket-Key: ${wsKey}`,
        `Sec-WebSocket-Version: 13`,
        `Origin: chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold`,
        `User-Agent: ${EDGE_UA}`,
        `Pragma: no-cache`,
        `Cache-Control: no-cache`,
        `Cookie: muid=${muid};`,
        ``, ``
      ].join('\r\n');
      sock.write(req);
    });

    sock.on('data', (chunk) => {
      rx = Buffer.concat([rx, chunk]);
      bumpIdle();
      if (!upgraded) {
        const idx = rx.indexOf('\r\n\r\n');
        if (idx === -1) return;
        const head = rx.subarray(0, idx).toString('utf8');
        if (!/^HTTP\/1\.1 101 /i.test(head)) return done(null);
        upgraded = true;
        rx = rx.subarray(idx + 4);

        const cfgMsg =
          `X-Timestamp:${ts}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n` +
          JSON.stringify({
            context: {
              synthesis: {
                audio: {
                  metadataoptions: { sentenceBoundaryEnabled: 'false', wordBoundaryEnabled: 'false' },
                  outputFormat: 'audio-24khz-48kbitrate-mono-mp3'
                }
              }
            }
          });
        sock.write(encodeWsFrame(0x1, Buffer.from(cfgMsg, 'utf8')));

        const ssml =
          `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='ko-KR'>` +
          `<voice name='${cfg.voice}'>` +
          `<prosody pitch='${cfg.pitch}' rate='${cfg.rate}'>${escapeXml(text)}</prosody>` +
          `</voice></speak>`;
        const ssmlMsg =
          `X-RequestId:${reqId}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${ts}\r\nPath:ssml\r\n\r\n${ssml}`;
        sock.write(encodeWsFrame(0x1, Buffer.from(ssmlMsg, 'utf8')));
      }

      while (rx.length >= 2) {
        const b0 = rx[0], b1 = rx[1];
        const opcode = b0 & 0x0f;
        const masked = (b1 & 0x80) !== 0;
        let len = b1 & 0x7f;
        let off = 2;
        if (len === 126) {
          if (rx.length < 4) break;
          len = rx.readUInt16BE(2);
          off = 4;
        } else if (len === 127) {
          if (rx.length < 10) break;
          len = Number(rx.readBigUInt64BE(2));
          off = 10;
        }
        const maskLen = masked ? 4 : 0;
        if (rx.length < off + maskLen + len) break;
        const payload = rx.subarray(off + maskLen, off + maskLen + len);
        rx = rx.subarray(off + maskLen + len);

        if (opcode === 0x8) {
          return done(chunks.length ? { buf: Buffer.concat(chunks), mimeType: 'audio/mpeg', voice: cfg.voice } : null);
        } else if (opcode === 0x9) {
          sock.write(encodeWsFrame(0xA, payload));
        } else if (opcode === 0x1) {
          if (payload.toString('utf8').includes('Path:turn.end')) {
            return done(chunks.length ? { buf: Buffer.concat(chunks), mimeType: 'audio/mpeg', voice: cfg.voice } : null);
          }
        } else if (opcode === 0x2) {
          if (payload.length >= 2) {
            const hLen = payload.readUInt16BE(0);
            if (2 + hLen < payload.length) chunks.push(payload.subarray(2 + hLen));
          }
        }
      }
    });

    sock.on('error', () => done(null));
    sock.on('close', () => done(chunks.length ? { buf: Buffer.concat(chunks), mimeType: 'audio/mpeg', voice: cfg.voice } : null));
  });
}

/* ── v319 · Edge Neural 1회 재시도 ─────────────────────────────────────
   v318 검증에서 6건 중 1건이 Edge 첫 시도에서 일시적으로 빈 응답/오류를 내며
   Google 폴백으로 떨어져 목소리가 잠깐 바뀌었다. engine:'edge' 요청은
   200ms 쉬고 Edge 를 한 번 더 부른 뒤, 그래도 안 되면 폴백으로 내려간다.
   두 시도 합계 상한 11.7초(5.0s + 0.2s + 6.5s) — 함수 maxDuration 30초 안에서 안전. */
const EDGE_FIRST_TIMEOUT = 5000;
const EDGE_RETRY_TIMEOUT = 6500;
const EDGE_RETRY_GAP_MS = 200;
const EDGE_MIN_BYTES = 1500;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function edgeOk(e) {
  return !!(e && e.buf && e.buf.length > EDGE_MIN_BYTES);
}

async function synthesizeEdgeFirst(text, personaId) {
  const first = await synthesizeEdgeNeural(text, personaId, EDGE_FIRST_TIMEOUT);
  if (edgeOk(first)) return { ...first, attempt: 1 };
  await sleep(EDGE_RETRY_GAP_MS);
  const second = await synthesizeEdgeNeural(text, personaId, EDGE_RETRY_TIMEOUT);
  if (edgeOk(second)) return { ...second, attempt: 2 };
  return null;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Expose-Headers', 'x-tts-engine, x-tts-voice, x-tts-attempt');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const apiKey = process.env.GEMINI_API_KEY;

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const personaId = String(body.persona || 'seo');
    /* v316 · engine:'google' — 오늘의 신문처럼 26건을 이어 읽을 때 한 목소리로
       끊김 없이(빠르게) 들려주도록 Google 여성 음성을 먼저 쓴다. */
    const prefer = String(body.engine || 'auto');
    const text = String(body.text || '').trim().slice(0, 700);
    if (!text) return res.status(400).json({ error: 'Empty text' });

    const GEMINI_PERSONAS = {
      seo: {
        voice: 'Kore',
        dir: '12년 경력의 따뜻하고 노련한 한국인 재개발 상담 실장처럼, 기계적이지 않게 자연스러운 호흡과 억양을 살려 다정하고 또렷하게 말하세요:'
      },
      yeonhwa: {
        voice: 'Aoede',
        dir: '마음을 어루만져 주는 따뜻하고 섬세한 한국인 명리 상담가처럼, 부드럽고 차분한 숨결과 온기를 담아 말하세요:'
      },
      han: {
        voice: 'Charon',
        dir: '차분하고 중후한 한국인 경제·세무 교수처럼, 신뢰감 있고 여유 있는 목소리로 알기 쉽게 말하세요:'
      },
      mong: {
        voice: 'Leda',
        dir: '밝고 에너지 넘치는 친근한 한국인 AI 비서처럼, 경쾌하고 상냥한 억양으로 말하세요:'
      },
      /* v314 아나운서 — 딱딱한 낭독이 아니라 실제 뉴스 읽기. 차분하게 처읽지 않고,
         보통 문장은 짧게, 앞 문장과 뒤 문장 사이를 자연스럽게 잇습니다. */
      anchor: {
        voice: 'Kore',
        dir: '대한민국 지상파 종합뉴스의 메인 여성 아나운서처럼, 차분하고 또박또박하며 신뢰감 있는 목소리로 읽으세요. 지문을 낭독하는 듯한 딱딱한 말투가 아니라, 시청자에게 뉴스를 직접 전하는 자연스러운 억양과 호흡을 살리세요:'
      },
      anchor_m: {
        voice: 'Charon',
        dir: '대한민국 지상파 종합뉴스의 메인 남성 아나운서처럼, 차분하고 중저음의 신뢰감 있는 목소리로 읽으세요. 지문을 낭독하는 듯한 딱딱한 말투가 아니라, 시청자에게 뉴스를 직접 전하는 자연스러운 억양과 호흡을 살리세요:'
      }
    };

    /* 2순위 엔진은 Gemini 와 동시에 출발시킨다 — Gemini 가 늦거나 막혀도
       기다리는 시간 없이 곧바로 소리가 난다. */
    const googleP = synthesizeGoogleTranslate(text).catch(() => null);

    /* ── v317 · Edge Neural 1순위 (오늘의 신문 아나운서) ───────────────
       `engine:'edge'` 또는 아나운서 요청은 ko-KR-SunHiNeural 을 먼저 부르고,
       성공하면 MP3 원본을 그대로 돌려준다(audio/mpeg · x-tts-engine: edge-neural).
       Edge 가 막힐 때만 Google 번역/Gemini 로 내려간다. */
    const edgeFirst = prefer === 'edge' || personaId === 'anchor' || personaId === 'anchor_m';
    if (edgeFirst) {
      const edge = await synthesizeEdgeFirst(text, personaId);
      if (edge) {
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Content-Length', String(edge.buf.length));
        res.setHeader('x-tts-engine', 'edge-neural');
        res.setHeader('x-tts-voice', edge.voice);
        res.setHeader('x-tts-attempt', String(edge.attempt));
        res.setHeader('Cache-Control', 'public, max-age=86400');
        return res.status(200).end(edge.buf);
      }
      const gEdge = await googleP;
      if (gEdge && gEdge.buf && gEdge.buf.length > 1500) {
        res.setHeader('x-tts-engine', 'google-translate');
        return res.status(200).json({
          audioBase64: gEdge.buf.toString('base64'),
          mimeType: gEdge.mimeType,
          voice: gEdge.voice,
          engine: 'google-translate',
          edgeFailed: true
        });
      }
    }

    if (prefer === 'google') {
      const g0 = await googleP;
      if (g0 && g0.buf && g0.buf.length > 1500) {
        res.setHeader('x-tts-engine', 'google-translate');
        return res.status(200).json({
          audioBase64: g0.buf.toString('base64'),
          mimeType: g0.mimeType,
          voice: g0.voice,
          engine: 'google-translate'
        });
      }
    }

    if (apiKey && prefer !== 'google') {
      const cfg = GEMINI_PERSONAS[personaId] || GEMINI_PERSONAS.seo;
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(apiKey)}`;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 6000);
      try {
        const upstream = await fetch(endpoint, {
          method: 'POST',
          signal: ctrl.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${cfg.dir}\n"${text}"` }] }],
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: cfg.voice }
                }
              }
            }
          })
        });
        clearTimeout(timer);
        if (upstream.ok) {
          const json = await upstream.json();
          const part = json?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
          if (part && part.data) {
            const mime = String(part.mimeType || '');
            const rawBuf = Buffer.from(part.data, 'base64');
            let outBuf = rawBuf;
            let outMime = mime || 'audio/wav';
            if (!mime || /L16|pcm/i.test(mime)) {
              const rateMatch = mime.match(/rate=(\d+)/i);
              const sampleRate = rateMatch ? parseInt(rateMatch[1], 10) : 24000;
              const wavHeader = Buffer.alloc(44);
              wavHeader.write('RIFF', 0);
              wavHeader.writeUInt32LE(36 + rawBuf.length, 4);
              wavHeader.write('WAVE', 8);
              wavHeader.write('fmt ', 12);
              wavHeader.writeUInt32LE(16, 16);
              wavHeader.writeUInt16LE(1, 20);
              wavHeader.writeUInt16LE(1, 22);
              wavHeader.writeUInt32LE(sampleRate, 24);
              wavHeader.writeUInt32LE(sampleRate * 2, 28);
              wavHeader.writeUInt16LE(2, 32);
              wavHeader.writeUInt16LE(16, 34);
              wavHeader.write('data', 36);
              wavHeader.writeUInt32LE(rawBuf.length, 40);
              outBuf = Buffer.concat([wavHeader, rawBuf]);
              outMime = 'audio/wav';
            }
            return res.status(200).json({
              audioBase64: outBuf.toString('base64'),
              mimeType: outMime,
              voice: cfg.voice,
              engine: 'gemini-tts'
            });
          }
        }
      } catch {
        clearTimeout(timer);
      }
    }

    const google = await googleP;
    if (google && google.buf && google.buf.length > 1500) {
      res.setHeader('x-tts-engine', 'google-translate');
      return res.status(200).json({
        audioBase64: google.buf.toString('base64'),
        mimeType: google.mimeType,
        voice: google.voice,
        engine: 'google-translate'
      });
    }

    const edge = await synthesizeEdgeNeural(text, personaId);
    if (edge && edge.buf && edge.buf.length > 1500) {
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Length', String(edge.buf.length));
      res.setHeader('x-tts-engine', 'edge-neural');
      res.setHeader('x-tts-voice', edge.voice);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.status(200).end(edge.buf);
    }

    return res.status(502).json({ error: 'TTS_UNAVAILABLE' });
  } catch {
    return res.status(500).json({ error: 'TTS_FAILED' });
  }
}
