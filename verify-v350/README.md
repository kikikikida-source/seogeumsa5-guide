# 오늘의 재개발 만화 — 다컷(4·6·8·10컷) · 1분 상식 연계 · 전국 날씨 (v350)

`v350`(2026-12-13) 작업의 로컬·라이브 검증 기록입니다.

## 무엇이 바뀌었나

| 요청 | 처리 |
|---|---|
| "꼭 4컷으로만 구성할 이유는 없고 6·8·10컷도" | 이름·카드·뷰어·공유 문구에서 **'4컷' 고정을 뗐다** → `오늘의 재개발 만화`. 회차마다 `panels`(컷 수)를 데이터로 받고, 부제에 `제2화 · 6컷 · 2026. 12. 13.`처럼 적는다. |
| 세로로 긴 6·8·10컷이 찌그러지거나 한 화면에 억지로 축소 | `.sg5cc-stage img` 의 `max-height:60vh; object-fit:contain` 을 없애고 `width:100%; height:auto` 로. 길면 뷰어 안(`.sg5cc-scroll`, `overflow-y:auto`)에서 스크롤해 읽는다. 회차를 바꾸면 스크롤은 맨 위로. |
| 1분 재개발 상식과 연계 | ① 뷰어에 **주제 배지**(`1분 상식 · 추가분담금`)와 **[1분 상식] 칩** — 누르면 만화를 보던 자리에서 그 상식의 Q·A·요점·근거가 펼쳐지고, `상식 코너에서 크게 보기 ›` 로 상식 구역의 해당 카드까지 이동·강조. ② 상식 카드(오늘의 상식 + 지난 상식)에 **[🖍 만화로 보기 · 제N화]** 칩 → 그 회차 뷰어가 열린다. |
| 오늘의 신문 공유할 때 전국 날씨도 | 공유 문구에 **오늘 서동 날씨 + 오늘 전국 날씨(서울·인천·대전·대구·광주·부산·제주)** 두 줄. 신문 텍스트 복사(`sg5CopyNewsText`)·신문+만화 함께 공유 시트·신문 카드 이미지 공유(문구) 세 곳. |

## 데이터 계약 (`data/comics.json`)

```json
[{ "ep": 2, "date": "2026-12-13", "title": "추가분담금, 얼마라고?!",
   "summary": "…", "image": "assets/comics/ep02-2026-12-13.png",
   "panels": 6, "topic": "1분 상식 · 추가분담금", "commonSenseId": "chugabundam" },
 { "ep": 1, "…": "…", "panels": 4, "topic": "1분 상식 · 비례율", "commonSenseId": "boryeoyul" }]
```

- `panels`·`topic`·`commonSenseId` 는 모두 **선택**. `panels` 가 없으면 컷 수를 적지 않고(모르는 것을 4컷으로 단정하지 않음), `topic` 이 없으면 주제 배지를 그리지 않는다. 예전 형식(ep·date·title·summary·image)만 있어도 그대로 뜬다.
- `commonSenseId` 는 `index.html` 의 `SG5_LESSON_POOL` 항목 `key` 와 맞춘다.
  - `boryeoyul` → 「관리처분인가가 늦어지면 분담금은 오르나요?」(비례율·권리가액 산식)
  - `chugabundam` → 「조합원 분양가가 일반분양가보다 얼마나 저렴한가요?」(분양가 − 권리가액 = 실제 분담금)

## 전국 날씨 (`js/sg5-v350-wxshare.js`)

- `window.sg5WxShare.lines()` → `{busan, national}`. `linesSync()` 는 기다릴 수 없는 곳(이미지 공유 직전)용으로 이미 있는 값만 돌려준다.
- 값의 출처: ① 신문 상단 날씨 카드(지면이 오늘일 때) ② `window.sg5Weather.data()`(부산+전국 10개 시·도) ③ `localStorage sg5.wx.v3` ④ 위가 비었을 때만 Open-Meteo batch 1회(4.5초 상한).
- 어느 경로든 `daily[0].date` 가 **오늘**인 값만 쓴다. 어제 예보를 '오늘'로 보내지 않는다. 오늘 값이 없으면 그 줄(또는 도시)을 조용히 뺀다.
- 전국 줄은 4곳 + 2~3곳 두 줄:
  `🌏 오늘 전국 날씨: 서울 0°~6° 구름 조금 · 인천 -1°~5° 구름 조금 · 대전 0°~5° 이슬비 · 대구 4°~7° 이슬비`
  `   · 광주 3°~8° 이슬비 · 부산 6°~12° 이슬비 · 제주 9°~13° 비`

## 검증 (로컬 402×874, Playwright · `verify-v350/run.py`)

| 항목 | 결과 |
|---|---|
| 지면 안 카드 | `insidePaper: true` · `np-masthead → np-subhead → sg5cc-card` · 썸네일 1024px |
| 카드 문구 | `오늘의 재개발 만화 · 제2화 · 6컷` / `추가분담금, 얼마라고?!` / 주제 칩 `1분 상식 · 추가분담금` |
| 회차 데이터 | 2화 `panels 6` · 1화 `panels 4` |
| 뷰어(6컷) | `제2화 · 6컷 · 2026. 12. 13.` · 이미지 1024×1536 → 화면 372×558 · `scrollHeight 798 / clientHeight 631` (세로 스크롤) |
| 뷰어(4컷) | `제1화 · 4컷 · 2026. 12. 13.` · 1080×1080 · 다음 화 활성/이전 화 비활성 |
| 1분 상식 칩 | 펼침 `hidden:false` · Q·요점 3건·근거 표시 · `aria-expanded="true"` |
| 상식 코너 이동 | `#lesson` 표시(`display:block`, 탭 `lounge`) · 해당 카드 `top 202px` 강조 |
| 상식 카드의 만화 칩 | 2개 (`만화로 보기 · 제1화`, `· 제2화`) · 누르면 2화 뷰어 열림 |
| 함께 공유 시트 | 서동 날씨 + 전국 날씨 두 줄 포함 |
| 신문 텍스트 복사 | 서동 날씨 + 전국 날씨 두 줄 포함 (클립보드 가로채 확인) |
| 가로 넘침 | 402·360px 모두 `scrollWidth == innerWidth` |
| 다크 | 뷰어·공유 시트 정상 |
| 페이지 오류 | `pageerror` 0건 (로컬 `/api/*` 404 는 정적 서버에 서버리스 함수가 없어서 — Vercel 라이브에는 있음) |

## 화면

| 파일 | 내용 |
|---|---|
| `01-newspaper-light.png` | 지면 도입부 카드 |
| `02-card-light.png` | 카드 확대 |
| `03-viewer-6cut-top.png` · `04-viewer-6cut-bottom.png` | 6컷 뷰어 위/아래(스크롤) |
| `05-share-sheet.png` | 신문+만화 함께 공유(전국 날씨 포함) |
| `06a-viewer-lesson-box.png` | 뷰어 안 1분 상식 펼침 |
| `06b-lesson-section.png` | 상식 코너로 이동(해당 카드 강조) |
| `07-chip-opens-comic.png` | 상식 카드 [만화로 보기] → 뷰어 |
| `08-viewer-4cut-ep1.png` | 1화(4컷) |
| `09-news-copy-status.png` | 신문 텍스트 복사 상태 |
| `10-dark-viewer.png` · `11-dark-share-sheet.png` | 다크 |
| `deeplink-402.png` | `?view=comic` (첫 방문 1분 브리핑 모달이 위에 뜨는 것은 기존 동작) |
| `w360-news.png` | 360px 폭 카드 |
