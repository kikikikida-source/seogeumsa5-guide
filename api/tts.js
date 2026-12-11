import crypto from 'crypto';
import tls from 'tls';

const TRUSTED_CLIENT_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
const WIN_EPOCH_OFFSET = 11644473600n;

function genSecMsGec() {
  const ticks = BigInt(Math.floor(Date.now() / 1000)) + WIN_EPOCH_OFFSET;
  const rounded = ticks - (ticks % 300n);
  const str = `${rounded * 10000000n}${TRUSTED_CLIENT_TOKEN}`;
  return crypto.createHash('sha256').update(str, 'ascii').digest('hex').toUpperCase();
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

async function synthesizeEdgeNeural(text, personaId) {
  const EDGE_MAP = {
    seo: { voice: 'ko-KR-SunHiNeural', rate: '+2%', pitch: '+0Hz' },
    yeonhwa: { voice: 'ko-KR-SunHiNeural', rate: '-5%', pitch: '+5Hz' },
    han: { voice: 'ko-KR-HyunsuMultilingualNeural', rate: '-3%', pitch: '-3Hz' },
    mong: { voice: 'ko-KR-SunHiNeural', rate: '+8%', pitch: '+10Hz' },
    /* v314 · 오늘의 신문 아나운서 — 읽기 아니고 방송 뉴스 속도. */
    anchor: { voice: 'ko-KR-SunHiNeural', rate: '+0%', pitch: '+0Hz' },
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
    `&Sec-MS-GEC=${genSecMsGec()}&Sec-MS-GEC-Version=1-130.0.2849.68`;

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
      try { sock && sock.destroy(); } catch {}
      resolve(val);
    };

    const timer = setTimeout(() => done(null), 2500);

    sock = tls.connect(443, 'speech.platform.bing.com', { servername: 'speech.platform.bing.com' }, () => {
      const req = [
        `GET ${path} HTTP/1.1`,
        `Host: speech.platform.bing.com`,
        `Upgrade: websocket`,
        `Connection: Upgrade`,
        `Sec-WebSocket-Key: ${wsKey}`,
        `Sec-WebSocket-Version: 13`,
        `Origin: chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold`,
        `User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0`,
        `Cookie: muid=${muid};`,
        ``, ``
      ].join('\r\n');
      sock.write(req);
    });

    sock.on('data', (chunk) => {
      rx = Buffer.concat([rx, chunk]);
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

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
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

    if (prefer === 'google') {
      const g0 = await googleP;
      if (g0 && g0.buf && g0.buf.length > 1500) {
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
      return res.status(200).json({
        audioBase64: google.buf.toString('base64'),
        mimeType: google.mimeType,
        voice: google.voice,
        engine: 'google-translate'
      });
    }

    const edge = await synthesizeEdgeNeural(text, personaId);
    if (edge && edge.buf && edge.buf.length > 0) {
      return res.status(200).json({
        audioBase64: edge.buf.toString('base64'),
        mimeType: edge.mimeType,
        voice: edge.voice,
        engine: 'edge-neural'
      });
    }

    return res.status(502).json({ error: 'TTS_UNAVAILABLE' });
  } catch {
    return res.status(500).json({ error: 'TTS_FAILED' });
  }
}
