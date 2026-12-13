# v369 — 실거래·전국매물 미니 차트 설명줄 수치 동기화 검증

2026-12-14 08:25 KST · 라이브 `https://seogeumsa5-guide.vercel.app` (Vercel 자동 배포, `sw.js` VERSION `v369` 확인)

## 문제

`실거래·전국매물` 상단 칩과 바로 아래 `Apple Stocks · 오늘의 시황 미니 차트` 설명줄의 수치가 갈렸습니다.

| 위치 | 수정 전 표기 |
| --- | --- |
| 상단 칩 | 확인일 2026-12-14 · 금정구 매매 **32건** · 평균 **3억 8,025만** · 최고가 **8억 7,400만(장전동)** |
| 미니 차트 설명줄 | 이번 달 금정구 매매 **87건** · 평균 **3억 1,790만** · 최고 **7억 1,949만 (부곡동)** ← 2026-11-26 정적 폴백 `SG5_DAILY_TODAY` |

`before-fallback-caption.png` — 수정 전(v368) 화면. 칩은 이미 실제 값인데 설명줄만 11-26 값입니다.

## 원인

1. `loadDaily()`가 ① 캐시/폴백(`SG5_DAILY_TODAY`)으로 먼저 `renderDaily()` → 미니 차트가 그 값으로 그려지고,
2. Apps Script 응답(`?type=daily`)이 도착해 다시 `renderDaily()` → `dlMonthCount`·`dlMonthAvg`·`dlMonthMax`(칩)는 32건·3억 8,025만·8억 7,400만으로 갱신,
3. 그런데 `js/sg5-v240-ios3.js` `mountSpark()`의 조기 반환 조건 `data-sig`가 **metric + 그래프 path `d`** 뿐이었습니다. 금정구 평균 그래프 경로는 데이터가 바뀌어도 같으므로 `data-sig`가 동일 → 조기 반환 → 설명줄 DOM을 다시 만들지 않았습니다.

## 수정

- `js/sg5-v240-ios3.js` — `data-sig`에 캡션에 쓰는 세 수치(`dlMonthCount`·`dlMonthAvg`·`dlMonthMax`)를 포함. 캡션 생성도 같은 값(`capCnt`/`capAvg`/`capMax`)을 사용.
- `index.html` — `renderDaily()`가 값을 다 채운 뒤 `SG5V240IOS3.mount.spark`를 한 번 직접 호출(그래프 경로가 같아도 즉시 다시 그림). `SG5_BUILD_VERSION` v369, `js/sg5-v240-ios3.js?v=369`.
- `sw.js` — `VERSION` v369(캐시 이름 갱신).

## 검증 (라이브 402×874)

| 테스트 | 칩 | 설명줄 | 결과 |
| --- | --- | --- | --- |
| 라이트 | 32건 · 3억 8,025만 · 8억 7,400만 (장전동) | 이번 달 금정구 매매 32건 · 평균 3억 8,025만 · 최고 8억 7,400만 (장전동) | 일치 |
| 다크 | 32건 · 3억 8,025만 · 8억 7,400만 (장전동) | 이번 달 금정구 매매 32건 · 평균 3억 8,025만 · 최고 8억 7,400만 (장전동) | 일치 |

- `live-light-402-daily.png`, `live-dark-402-daily.png` — 섹션 전체(칩 + 미니 차트)
- `live-light-402-chips.png`, `live-dark-402-chips.png` / `live-light-402-spark.png`, `live-dark-402-spark.png` — 확대
- 데이터 출처 확인: `?type=daily` 응답 `monthCount: 32`, `monthAvg: '3억 8,025만'`, 최고가 래미안장전 8억 7,400만(장전동), `checkedAt: 2026-12-14`
- 상호작용 회귀(라이브): `월세`→`매매·전세` 전환, `3년` 기간, 단지 알약(`금정구 평균`) 이동 후에도 카드 1개·설명줄 동일·페이지 오류 0
