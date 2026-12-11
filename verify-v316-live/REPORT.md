# v316 라이브 검증 — API 긴급 복구 + 오늘의 신문 🎧 음성

검증 시각: 2026-12-12 07:5x (Asia/Seoul) · 라이브 https://seogeumsa5-guide.vercel.app/
배포 커밋: `b25a6fc`(긴급 복구) → `1e992d6`(v316 UI·TTS) → `6d067b7`(엔진 고정)
빌드: `window.SG5_BUILD_VERSION = 'v316'`, `sw.js CACHE_NAME = sg5-pwa-v316`

## 1. 외부 커밋 `1989474`(v315)가 지운 파일 복구 — 확인

`3bcf0ea`에서 73개 파일 복원(`api/` 12, `assets/` 24, `data/` 4, `files/` 3, `feeds/` 2,
`icons/` 6, `package.json`, `vercel.json`, `manifest.webmanifest`, 아이콘 4, `og-*`,
`robots.txt`, `sitemap.xml`, `privacy.html`, 검증용 html 2, APK 4, `.gitignore`).
`1989474`가 실제로 고친 `_sun3d_v3/`, `js/sg5-v315-sun3d.js`, `index.html`, `sw.js`는 유지.
검증 스크린샷 폴더(`verify-*`, `_v306base/`)는 계획대로 되살리지 않았다.

라이브 응답(복구 전 → 후):

| 경로 | 결과 |
|---|---|
| `GET /api/extra-news` | 404 → **200** application/json 2,478B |
| `GET /api/qa?type=community` | **200** |
| `GET /api/busan-ranking` | **200** 2,300B |
| `GET /api/article-meta` | **200** |
| `POST /api/tts` (anchor) | 502 → **200** (아래) |
| `/manifest.webmanifest` | **200** 1,156B |
| `/data/redev-zones.json` | **200** 184,155B |
| `/feeds/sg5-schedule.ics` | **200** 10,306B |
| `/assets/leaflet.js` | **200** 147,552B |
| `/files/seogeumsa5-gosi-2024-113.pdf` | **200** 385,191B |

## 2. `/api/tts` 실제 오디오 바이트

```
POST /api/tts {"persona":"anchor","text":"미국 연방준비제도가 …"}
→ 200 {"engine":"google-translate","mimeType":"audio/mpeg", …} 80,640 bytes  (170자 2묶음 이어붙임)
→ 200 {"engine":"gemini-tts","mimeType":"audio/wav"} 440,250 bytes (Gemini 가 살아 있을 때)
```
- 2순위로 **Google 번역 한국어 여성 음성**(`translate.google.com/translate_tts`, UA Mozilla)을
  서버에서 Gemini 와 동시에 출발시켜, Gemini 429/실패 시 기다림 없이 대신 읽는다.
- 신문 재생은 `engine:'google'`로 고정 → 26건을 한 목소리로 끊김 없이 읽는다(목소리 섞임 방지).
- Edge WebSocket 경로는 3순위로 남겨 두고 타임아웃을 2.5초로 줄여 Vercel 10초 한도를 지킨다.

## 3. 화면(390×844) — `01`, `03`, `05`, `09`, `10`, `14`

| 파일 | 내용 |
|---|---|
| `09-masthead-small-headphone.png`, `10-masthead-crop.png` | 지면 머리줄 — '▶ 전체 듣기' 글자 버튼이 사라지고 **32×32 작은 🎧 아이콘**(파랑 외곽선)만 남음 |
| `01-newspaper-small-headphone.png` | 기사 카드 26개 각각 우측에 작은 🎧 (`.np-listen` 26개, 가로 넘침 0) |
| `05-stopped-idle-modal.png` | 기사 상세 — 닫기(✕) **왼쪽** 작은 헤드폰(유휴 상태, 미니 컨트롤 숨김) |
| `03-playing-mini-controls.png` | 재생 중 — 헤드폰이 **파란 파형 버튼**으로 바뀌고, 아래 한 줄 30px 미니 컨트롤(일시정지·다음·`1 / 26 · 1/5`·전체·정지) |
| `14-apk-webview-no-speechSynthesis.png` | APK 웹뷰 흉내(`speechSynthesis` 제거)에서도 재생 중 |
| `11-dark-masthead.png` | 다크 테마 아이콘 대비 |
| `13-sun3d-regression.png`, `15-deal-graph.png`, `08-community.png` | v315 3D·실거래 그래프·커뮤니티 회귀 없음 |

실측 좌표: 헤드폰 `x=306,y=130` / 닫기 `x=346,y=130` (같은 줄, 바로 왼쪽), 미니 컨트롤 높이 30px, `y=179`.

## 4. 동작 검증(Playwright, 라이브)

- `#newsListenAllBtn` 클릭 → `{playing:true, cont:true, idx:0, mode:'audio', chunks:5}` — **speechSynthesis 없이 `<audio>` 재생**
- 일시정지 → `{playing:false, paused:true}`, 이어 듣기 → `playing:true`
- 다음 기사 → `idx 0 → 1` · 전체 토글 off → `cont:false` · 정지 → `{playing:false}` + 미니 컨트롤 숨김
- 카드 🎧(4번째) → `idx:3` 재생, 모달이 그 기사로 열림
- 이어 듣기 210초 관찰: `0/0 → 0/1 → 0/2 → 0/3 → 0/4 → 1/0 → 1/1` — 묶음·기사 넘김이 끊김 없이 진행
- APK 흉내(speechSynthesis=undefined): `playing:true, mode:'audio'`, 청크 0→1→2 진행, 콘솔 오류 0
- `"이 기기에서 음성을 쓸 수 없습니다"` 문구: DOM·소스 어디에도 없음
- 가로 넘침 0, pageerror 0

## 5. 회귀

- 3D 일조량: `window.sg5Sun3d.open()` → canvas 1개(1794×1574) 정상, 오류 0
- 실거래·그래프: `mkt-deal` 패널 canvas 17개, "오늘의 실거래 · 2026.12.11" 정상
- 커뮤니티: 탭 전환·댓글 영역 정상(top 309)

## 6. 남은 한계

- Google 번역 TTS는 비공식 엔드포인트라 언젠가 막히면 3순위 Edge → 최후 기기 음성으로 내려간다.
- 한 기사 읽는 길이: 640자(5묶음, 약 1분 50초) — 26건 전체 이어 듣기는 약 45~50분.
- APK 실기기 검증은 아직(웹뷰 흉내로만 확인).
