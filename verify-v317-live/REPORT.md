# v317 라이브 검증 — 조선일보급 여성 아나운서(ko-KR-SunHiNeural) TTS 복구

검증 시각: 2026-12-12 07:56~08:03 (KST) · 대상: https://seogeumsa5-guide.vercel.app (Vercel production, icn1)
빌드 확인: `window.SG5_BUILD_VERSION = 'v317'` · `sw.js VERSION = 'v317'`

## 1) 근본 원인
- `api/tts.js` 의 Edge Neural 은 `Sec-MS-GEC-Version: 1-130.0.2849.68` + 구형 SHA-256 토큰을 보내고 있었다.
  Microsoft 가 이 조합을 차단(403)하고 `2-143.0.3650.75` + **Sec-MS-GEC v2** 를 요구한다.
- v2 토큰은 `<CS64 16hex>-<SHA 64hex>` 이고, 여기 쓰인 해시는 표준 SHA-256 이 아니라
  `edge_tts/drm.py` 의 전용 변형(CS64 믹싱 + 사전계산 상수)이다. 그래서 표준 crypto 로는 절대 맞출 수 없다.

## 2) 포팅 검증 (배포 전, 1비트 일치)
- `edge-tts==7.4.2` 의 `generate_sec_ms_gec_v2` · `_sha256_digest` · `_cs64_digest` ·
  `_sha256_init` · `_sha256_rounds` 를 BigInt 로 `api/tts.js` 에 그대로 옮겼다.
  - 64비트 `e * 0x100000001` 회전 트릭, `>>> 0` 마스크, 사전계산 블록상수(`0xC9DC06A7` 등)까지 동일.
  - ticks 는 파이썬과 같이 **double** 로 계산하고 `toFixed(0)` — 1.34e17 이 2^53 을 넘어
    16 단위로 반올림되는 성질까지 같게 맞췄다.
- 파이썬 vs JS 비교 **13개 벡터 전부 일치**:
  - `_token_hash` 6건(임의 문자열 18~70자 + 고정 토큰) → cs64·sha 모두 동일
  - `generate_sec_ms_gec_v2` 7건(1700000000, 1700000299, 1700000300, 1765000000,
    1800000000, 1600000000, 1700000000.75) → 문자열 완전 동일
- JS 가 만든 토큰으로 마이크로소프트에 **실제 핸드셰이크**까지 확인:
  `HTTP/1.1 101 Switching Protocols` → `Path:turn.end` → **29,088 bytes MP3**.

## 3) 라이브 API 실측
`POST /api/tts {"text":"미국 중앙은행 연방준비제도가 기준금리를 인상했습니다.","persona":"anchor","engine":"edge"}`

```
HTTP/2 200
content-type: audio/mpeg
x-tts-engine: edge-neural
x-tts-voice: ko-KR-SunHiNeural
content-length: 29088
```
- 본문 앞 4바이트 `ff f3 64 c4` = MP3 프레임 싱크 (실제 오디오)
- 길이별 응답: 29자 29,088B/0.76s · 30자 30,384B/0.99s · 85자 78,336B/1.59s
- `engine:'google'` 을 보내도 persona 가 anchor 면 Edge 가 1순위(설계대로)
- 회귀: 채팅 음성 `persona:'seo'`(engine 없음) → 기존 그대로 JSON `google-translate` 200

## 4) 390×844 라이브 UI (스크린샷)
| 파일 | 내용 |
|---|---|
| 01-newspaper-headphone.png | 지면 머리줄 🎧 |
| 02-modal-opening.png | 🎧 누른 직후 모달 |
| 03-playing-mini-controls.png | 재생 중 — 닫기(✕) 왼쪽 파란 파형 + 슬림 미니 컨트롤 `1 / 26 · 1/5` |
| 04-continuous-next-article.png | 이어 듣기로 다음 묶음/기사 진행 |
| 05-stopped-idle.png | 정지 후 유휴 |
| 06-card-headphone-list.png | 기사 카드별 작은 🎧 |
| 07-card-playing.png | 4번째 기사 카드 🎧 → `4 / 26 · 1/5` 재생 |

측정값:
- `sg5NewsAudio.state()` → `{playing:true, mode:'audio', engine:'edge-neural', total:26, chunks:5}`
- 실제 `<audio>` 재생: `src=blob:https://seogeumsa5-guide.vercel.app/...`, `currentTime 2.88s`,
  `duration 19.92s`, `readyState 4`, `paused false`, `error null`
- `/api/tts` 응답 4건 모두 `200 · audio/mpeg · x-tts-engine: edge-neural` (85~122KB) — `tts-network.json`
- 페이지 오류 0건, 가로 넘침 0px

## 5) 배포물
- `api/tts.js` — Sec-MS-GEC v2 포터, Edge 1순위 + MP3 원본 응답, 실패 시 Google 번역 → Gemini 폴백
- `js/sg5-v314-news-audio.js` — `engine:'edge'`, `audio/mpeg` 원본/blob 과 JSON(base64) 폴백 모두 처리,
  v316 헤드폰 UI·165자 청크·프리페치 구조 유지
- `index.html` / `sw.js` — v317
