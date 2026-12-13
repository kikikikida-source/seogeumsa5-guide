# 오늘의 재개발 4컷 만화 — 라이브 검증 화면

`v338`(2026-12-13)에서 추가한 **오늘의 재개발 4컷 만화** 코너의 라이브 검증 기록입니다.
최종 라이브 버전: `v343` · https://seogeumsa5-guide.vercel.app/?view=comic

## 무엇이 붙었나

| 위치 | 화면 |
|---|---|
| 시세·뉴스 › 오늘의 신문 지면 | 마스트헤드(날짜·날씨) 아래 `오늘의 재개발 4컷 만화` 카드 — 썸네일 + 회차 + 제목 + 한 줄 요약 |
| 카드 누르기 | 전용 뷰어(오른쪽에서 밀려 들어오는 iOS push) — 4컷 크게 보기, 이전 화/다음 화, 공유 3종 |
| `?view=comic` | 시세·뉴스 화면으로 들어와 뷰어가 바로 열림 (단톡방 링크용) |
| 공유 | ① 만화 이미지 공유 ② 이미지 저장 ③ 신문+만화+날씨 함께 공유 |

- 소스: `js/sg5-v338-comic.js` (CSS·마크업 모두 이 파일에서 주입), `data/comics.json`, `assets/comics/`
- 카드는 `#newsPaperRoot` 의 자식 변화를 지켜보며(MutationObserver) 지면이 다시 그려져도 스스로 다시 붙습니다(중복 0).
  · v338~v348 은 `renderNewspaperScrap()` 을 감싸는 방식이었는데, `loadNewspaperScrap()` 이 같은 스크립트 안의
    지역 함수를 부르기 때문에 감싼 함수가 불리지 않아 **오늘 아침 지면 갱신 뒤 카드가 사라진 채로 남았습니다**(v349에서 고침).

## 매일 07:00 자동 작업과의 계약

`data/comics.json` **맨 앞**에 오늘 회차를 넣고 이미지를 `assets/comics/ep{NN}-{YYYY-MM-DD}.png` 로 넣으면
사이트가 알아서 오늘의 만화로 보여 주고, 나머지는 이전 화로 넘겨 봅니다. 코드 수정은 필요 없습니다.

```json
[{ "ep": 1, "date": "2026-12-13", "title": "비례율, 그게 뭔가요?",
   "summary": "우리 동네 사업 수익성 점수! 100% 넘으면 내 권리가액이 올라가요.",
   "image": "assets/comics/ep01-2026-12-13.png" }]
```

- 정렬은 `ep` → `date` 내림차순이라 순서가 뒤집혀 들어와도 안전합니다.
- `data/*.json` 은 서비스워커가 Network-First, 이미지는 Stale-While-Revalidate → 파일 이름이 날짜별로 달라 새 회차는 항상 새로 받습니다.

## 공유 문구(실제 라이브 값, 2026-12-13)

```
📰 [서금사5구역 오늘의 신문] 2026. 12. 13 (일)

🌧️ 오늘 서동 날씨: 비 7°~12° · 미세먼지 좋음

▸ 오늘의 헤드라인
• [경제] …
(전체 26건)

🖍 오늘의 재개발 4컷 만화 — 제1화 「비례율, 그게 뭔가요?」
우리 동네 사업 수익성 점수! 100% 넘으면 내 권리가액이 올라가요.

👉 신문·만화 함께 보기
https://seogeumsa5-guide.vercel.app/?view=comic
```

- 날씨는 **신문 상단 날씨 카드와 같은 값**을 씁니다(지면 날짜가 오늘일 때). 지면이 오늘 자가 아니거나 카드가 없으면
  사이트 날씨 모듈 값 → `localStorage sg5.wx.v3` → Open-Meteo 직접 조회 순으로 내려가고, 전부 실패하면 날씨 줄을 **조용히 뺍니다**
  (어제 예보를 '오늘'로 보내지 않기 위해 `daily[0].date` 가 오늘인 값만 사용).

## 390×844 라이브 검증 결과 (라이트·다크 동일)

| 항목 | 결과 |
|---|---|
| 지면 안 카드 | `insidePaper: true` · `afterSubhead: true` · 294×111.5px |
| 썸네일 | `naturalWidth 1080` |
| 뷰어 | 열림 · `img naturalWidth 1080 / naturalHeight 1080` · `complete: true` |
| 회차 표기 | `제1화 · 2026. 12. 13.` · `1 / 1` · 이전/다음 비활성 (1화뿐) |
| 이미지 저장 | `서금사5_재개발만화_1화_비례율.png` (702KB PNG) |
| 이미지 공유 | 헤드리스에는 `navigator.share` 가 없어 사이트 공통 미리보기 시트로 폴백(정상). 삼성인터넷·크롬 안드로이드는 `navigator.canShare({files})` → 카톡 공유창, 전용 APK 는 `SG5Android.shareImages` |
| 함께 공유 | 시트 열림 · 날씨 줄 포함 확인 |
| `?view=comic` | `tab=market` · 뷰어 자동 열림 · 이미지 1080 로드 |
| 닫기 | `is-open` 해제 · body 잠금 해제 |
| 가로 넘침 | `scrollWidth 390 / clientWidth 390` (0px) |
| 콘솔 오류 | 0건 (라이트·다크·딥링크 모두) |

## 화면

| 파일 | 내용 |
|---|---|
| `live-light-newspaper.png` | 라이트 — 신문 지면과 만화 카드 |
| `live-light-card.png` · `live-dark-card.png` | 카드 확대 |
| `live-light-viewer.png` · `live-dark-viewer.png` | 만화 뷰어 |
| `live-light-share-sheet.png` · `live-dark-share-sheet.png` | 신문+만화+날씨 함께 공유 시트 |
| `live-image-share.png` | 이미지 공유 폴백(미리보기 시트) |
| `live-deeplink.png` | `?view=comic` 진입 |
| `live-downloaded.png` | 저장된 PNG(실물) |
| `local/` | 배포 전 로컬 스모크 — 360px·3회차 넘기기·지면 재렌더·키보드 접근성 포함 |

## v349 — 만화 카드가 사라지던 문제 (2026-12-13)

- 증상: 사용자 제보 "만화가 안보여" — 지면은 정상(26건)인데 `#sg5ComicCard` 가 DOM 에 없음.
- 원인: 지면이 두 번 그려짐(초기 렌더 → `/api/extra-news` → Apps Script 최신 지면). 두 번째 렌더가
  `root.innerHTML` 을 새로 만들면서 카드를 지웠고, 카드를 다시 붙이던 경로(감싼 `window.renderNewspaperScrap`)는
  내부 호출이라 실행되지 않았다. 라이브 계측: 카드 +8.1초 삽입 → -8.4초 삭제 → 이후 재삽입 없음.
- 수정: `mountCard()` 가 매번 들어갈 자리를 다시 정하고(#newsPaperRoot `.np-subhead` 아래 → 없으면 `#news`),
  `#newsPaperRoot`·`#news` 의 childList 를 MutationObserver 로 지켜 카드가 없으면 다시 붙인다(자기 변경으로
  자기를 깨우는 고리는 '이미 제자리면 반환'으로 막음). 렌더 함수 감싸기는 그대로 둠.
- 라이브 검증(v349, 402×874 라이트·다크, 홈 › 오늘의 신문 경로와 `#news` 딥링크): 카드 있음·지면 내부·
  썸네일 1080·중복 1·뷰어 열림(1/1)·콘솔 오류 0건·가로 넘침 0.

## 남은 확인(실기기)

- 삼성인터넷에서 `📤 만화 이미지 공유` → 카카오톡 공유창에 **이미지 파일**이 그대로 넘어가는지(헤드리스로는 재현 불가).
- 전용 APK 에서 같은 버튼이 `SG5Android.shareImages` 로 넘어가는지.
