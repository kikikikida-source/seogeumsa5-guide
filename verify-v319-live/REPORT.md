# v319 라이브 검증 — 제목 뒤 한 템포(0.7초) 쉬고 본문 · Edge 1회 재시도

검증 시각: 2026-12-12 08:38~08:42 (KST) · 대상: https://seogeumsa5-guide.vercel.app (Vercel production, icn1)
빌드 확인: `window.SG5_BUILD_VERSION = 'v319'` · `sw.js VERSION = 'v319'` · `js/sg5-v314-news-audio.js?v=319` (라이브에서 직접 읽어 확인)
검증 화면: Playwright Chromium, 390×844 (is_mobile, dsf 2) — 추가로 360×800, 다크 테마. `--autoplay-policy=no-user-gesture-required`

## 1) 제목 청크 분리 — `chunks[0]` = 기사 제목 단독 (26 / 26)

`articlePlan()` 로 제목과 본문을 처음부터 따로 만들고, `chunksFor()` 가 `제목 청크 + 본문 청크` 를 잇는다.

| 검사 | 결과 |
|---|---|
| `chunks[0]` 이 기사 제목과 글자 단위로 일치 | **26 / 26** |
| `S.titleN` = 제목 청크 수 = 1 | **26 / 26** |
| `chunks[1]` 이 본문 첫 문단으로 시작 | **26 / 26** |
| `chunks[1]` 앞에 제목이 또 붙어 있음 | **0건** |
| 기사당 묶음 수 | 5~7개 (예: 1번 기사 7개 = 제목 35자 + 본문 6묶음) |
| 제목 청크 길이 | 25~49자 (본문 165자 상한과 무관) |

- `/api/tts` 요청 본문도 같은 순서를 보인다(`tts-network.json`). 1번 기사:
  ①35자 `‘AI 부채 공포’에 코스피 5% 급락…외국인 2.7조 팔아치워` (36,432B)
  ②119자 `외국인 매도 행렬이 7거래일 연속…` ③106자 `개장 직후 4%대 급락으로…` ④144자 …
  → **제목만 따로 요청·재생**되고, 제목을 읽는 동안 본문 묶음은 프리페치된다.
- 본문 없는 국제 기사 4건은 예전 v318과 같이 `제목 + 요약 한 줄`(제목 청크 + 요약 청크)이다.
- 예외 검사 1건: 14·23번 기사는 본문 첫 문단이 165자보다 짧아 `chunks[1]` 이 그 문단 + 다음 문장을 함께 담는다(정상 동작, 검증 스크립트의 문자열 비교 방식 차이).

## 2) 제목 → 본문 한 템포 실측 (목표 700ms, 허용 650~750ms)

`sg5NewsAudio.timing()` 의 `ended`(제목 묶음 종료) → `start`(본문 첫 묶음 재생 시작) 시각 차이. 15ms 간격 in-page 폴링으로 기록.

| 회차 | 기사 | ended → start | gap 타이머 → start |
|---|---|---|---|
| 1 | 1번(전체 듣기 시작) | **725.8ms** | 725.8ms |
| 2 | 2번(`›` 다음 기사) | **709.8ms** | 709.7ms |
| 3 | 3번(`›`) | **711.2ms** | 711.2ms |
| 4 | 4번 · 한 템포 중 일시정지 → 이어 듣기 | — | **714.9ms** |

- 3회 모두 **709.8~725.8ms** 로 700ms 한 템포가 정확히 걸린다(초과분 10~26ms는 `<audio>.play()` 시작 지연).
- 기사 경계(1번 본문 끝 → 2번 제목 시작)는 한 템포를 넣지 않는다: article 1 마지막 묶음 `ended 55,948.2` → article 2 제목 `start 56,079.5` = **131ms**(프리페치된 blob 바로 재생, 예전과 같음).
- 첫 소리까지: 지면 🎧 전체 듣기 클릭 → 첫 제목 소리 **1.24초**. 첫 묶음이 165자가 아니라 제목 35자(6.07초 분량)라 v318(첫 묶음 165자, 예: 25.75초 분량)보다 첫 재생이 훨씬 빨리 시작한다.

## 3) 일시정지·정지·기사 전환 시 한 템포 처리

| 조작 | 결과 |
|---|---|
| 한 템포 중 일시정지 | `gapActive:false`, `heldGap:true`, `chunk:1`, `paused:true` — 타이머 취소(05-gap-paused.png) |
| 이어 듣기 | `gap`→`start` **714.9ms** 뒤 **본문 1번 묶음부터** 재개(제목을 다시 읽지 않음, TTS 재요청 0건) |
| 한 템포 중 정지 | `chunk:0`, `playing:false` 로 리셋, 남은 오디오는 제목 끝(9초)에서 멈춤 — 본문이 시작되지 않음(로컬 실측) |
| 다음 기사로 넘기기 | `playAt()` 이 `cancelGap()` 으로 예약된 한 템포를 버리고 새 기사 제목부터 |
| 본문 중간 일시정지/이어 듣기 | `playing↔paused` 정상, 묶음 번호 유지(13·14.png) |

## 4) `/api/tts` — 전 호출 Edge Neural 일관 (재시도 배선 포함)

주 검증 실행에서 잡은 **19건** 응답 전부:

| 항목 | 값 |
|---|---|
| `content-type` | `audio/mpeg` (19/19 — JSON 폴백 0건) |
| `x-tts-engine` | `edge-neural` (19/19) |
| `x-tts-voice` | `ko-KR-SunHiNeural` (19/19) |
| `x-tts-attempt` | `1` (19/19 — 첫 시도 성공, 재시도 미발동) |
| 바이트 | 32,688 ~ 154,080 (제목 32,688~43,920 / 본문 66,096~154,080) |

- `api/tts.js`: `engine:'edge'`·아나운서 요청은 Edge 1차(상한 5.0s) → 실패 또는 1,500B 미만이면 **200ms 뒤 1회 재시도(상한 6.5s)** → 그래도 실패할 때만 Google/Gemini 폴백. 최악 11.7초로 함수 `maxDuration 30s` 안.
- 재시도 배선 단위 시험(quickjs, Edge 호출 대체): 1차 실패 → 200ms 뒤 재시도 성공(`attempt:2`), 1차 성공 → 재시도 없음(`attempt:1`), 둘 다 실패 → `null`(폴백 경로). 실패 주입은 합성한 것이라 실제 Edge 장애에서의 재시도 성공은 아직 관측하지 못했다.
- 클라이언트 요청 상한을 14초 → 20초로 늘려, 재시도 왕복 중에 요청이 끊기지 않게 했다.

## 5) 회귀 — 배속·미니 컨트롤·전체 이어 듣기

- 배속 칩: `1.0× → 1.25× → 1.5× → 1.75× → 2.0× → 1.0×` 순환, 누를 때마다 `state.rate`·`<audio>.playbackRate`·`preservesPitch:true`·localStorage(`sg5_news_audio_rate_v1`)가 즉시 일치, **새 TTS 요청 0건**, 재생 `currentTime` 계속 진행(2.22→2.97→3.88→4.94→5.64초).
- 다음 기사로 넘어가도 배속 유지(1.5×·2.0× 실측), 2.0× 전체 듣기에서 기사 1 → 기사 2 **자동 전환**(38.2초 뒤 idx 2, `playing:true`).
- 미니 컨트롤: 제목 재생 중 `1 / 26 · 1/7`, 본문에서 `1/7`→`2/7` 로 진행, 막대 390px **370×30 한 줄**(scrollWidth 368 / clientWidth 368), 360px **340×30 한 줄**(338/338), 페이지 가로 넘침 0px.
- 헤드폰 버튼: 재생 중 파란 파형(`is-on`), 일시정지 시 회색 파형(`is-paused`).
- 페이지 오류 0건.

## 6) 스크린샷

| 파일 | 내용 |
|---|---|
| 01-newspaper.png | 지면 머리줄 🎧 |
| 02-title-playing.png | 제목 재생 중 — `1 / 26 · 1/7`, `1.0×` 칩 |
| 03-body-playing.png | 한 템포 뒤 본문 재생(`2/7`) |
| 04-next-article-body.png | `›` 로 다음 기사 본문 |
| 05-gap-paused.png | **한 템포 중 일시정지**(▶, `4/26 · 2/7`) |
| 06-resumed-body.png | 이어 듣기로 본문 재개 |
| 07-rate-1.5x.png | `1.5×` |
| 08-bar-390.png / 09-bar-360.png | 390·360px 미니 컨트롤 한 줄 |
| 10-dark.png | 다크 테마 |
| 11-continuous-2.0x.png | 2.0× 전체 듣기 |
| 12-auto-advance-a2.png | 2번째 기사 자동 전환 |
| 13-paused-body.png / 14-resume-body.png | 본문 중간 일시정지·이어 듣기 |

## 7) 배포물

- `js/sg5-v314-news-audio.js` — `articlePlan()`(제목/본문 분리), `chunksFor()` 제목 단독 청크, `gapThen()/cancelGap()` 700ms 한 템포, `onChunkEnded()` 경계 처리, `pause/resume` 의 `heldGap`, 기기 음성 `speakNext()` 동일 700ms, `unlockAudio()` 무음 `pause()` 경합 수정, 요청 상한 20초, 디버그 API(`state().titleChunks·gapActive·heldGap`, `timing()`, `parts()`, `chunks()` 실청크).
- `api/tts.js` — `synthesizeEdgeFirst()`(200ms 간격 1회 재시도, `attempt` 반환), `synthesizeEdgeNeural(text, persona, totalTimeout)`, `x-tts-attempt` 헤더.
- `index.html` — `SG5_BUILD_VERSION = 'v319'`, 스크립트 `?v=319`. `sw.js` — `VERSION = 'v319'`.
- 커밋 `6427042` → `origin/main` 푸시(Vercel 자동 배포, 08:37 KST 라이브 반영).

## 8) 남은 확인 (실기기)

- 폰(갤럭시 S26 Ultra / 삼성인터넷·전용 APK)에서 0.7초 쉼이 실제로 자연스럽게 들리는지, 제목과 본문 사이 호흡이 길거나 짧지 않은지는 귀로만 판정된다.
- 기기 음성(speechSynthesis) 폴백의 700ms는 코드 경로만 같게 맞췄고, 헤드리스 Chromium에 한국어 음성이 없어 실측하지 못했다.
