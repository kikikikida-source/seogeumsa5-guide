# 전국날씨 지도 카드 + 공유용 PNG (v351)

`v351`(2026-12-13) 작업 기록입니다. 사용자가 전국날씨 지도 캡처 2장을 보내며
"오늘의 날씨는 이렇게 구성되면 좋을 것 같애. 이미지도 깔끔하고 보기 좋네.
뉴스기사, 만화 공유할때 같이 공유할 수 있으면 좋을 것 같애."라고 요청한 것에 대한 구현입니다.

## 무엇이 바뀌었나

| 요청 | 처리 |
|---|---|
| 오늘의 신문에 지도형 전국날씨 | 지면 머리(부제) **바로 아래**에 `전국날씨` 카드. 요일 탭 7개(오늘~+6일) + 오늘은 `현재 \| 오전 \| 오후` 세그먼트. 지도 위 아이콘·`도시 기온°` 17곳. |
| 화면 구성(캡처와 같이) | 하늘색 그라데이션 + 흰 대한민국 지도(시도 경계 옅게) + 도시별 날씨 아이콘/기온. 세그먼트는 캡처처럼 지도 위 왼쪽에 떠 있는 흰 알약. 날짜·요일 탭은 카드 머리. |
| 뉴스·만화 공유할 때 같이 | 오늘 전국날씨 **PNG 2장(오전·오후)** 을 만들어 ① 신문 카톡 공유(전체 기사 스크랩) ② 기사 한 건 이미지 공유 ③ 만화 이미지 공유 ④ 신문+만화 함께 공유(이미지)에 함께 보낸다. 전용 앱은 `SG5Android.shareImages`, 브라우저는 `navigator.share({files})`, 둘 다 안 되면 미리보기 시트에서 장별 저장/전체 저장. |
| 다크 모드 | 딥스카이(남색) 하늘 + 남색 땅 + 밝은 경계선, 글자는 흰색(어두운 후광). |

## 파일

| 파일 | 내용 |
|---|---|
| `js/sg5-v351-wxmap.js` | 카드 렌더(SVG) · Open-Meteo batch · 캔버스 PNG · 공유(`sg5WxMap`) |
| `js/sg5-v351-wxmap-geo.js` | 지도 경로(자동 생성). GADM 2013 대한민국 시도 경계를 메르카토르로 투영해 1000×1696 좌표계의 SVG 경로로 정리 |
| `index.html` | 스크립트 2줄, `SG5_BUILD_VERSION v351`, 신문/기사/지면 공유에 날씨 그림 합류, 묶음 미리보기 설명·파일명 |
| `js/sg5-v338-comic.js` | 만화 이미지 공유 = 만화 + 날씨 2장, 함께 공유 시트에 `만화 + 전국날씨 이미지로 보내기`, 지면 카드 자리 규칙(날씨 카드 다음) |
| `sw.js` | `VERSION v351`, 두 파일 프리캐시 |

지도 경로 생성기: `wxmap-build/gen_geo.py`(작업 공간, 저장소 밖) — GADM 2013 시도 경계(공개 데이터) 0.006° 단순화.

## 데이터 계약

- Open-Meteo forecast **한 번**(17개 좌표 batch):
  `current=temperature_2m,weather_code,is_day` ·
  `hourly=temperature_2m,weather_code,precipitation_probability` ·
  `daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` ·
  `timezone=Asia/Seoul&forecast_days=7`
- `현재`=current, `오전`=그날 09시(없으면 10시), `오후`=그날 15시. 그 밖의 날은 하루 예보(최저/최고).
- **날짜 검증**: hourly 시간 문자열과 daily[0].date 가 오늘(서울 날짜)인 값만 쓴다. 어제 예보를 '오늘'로 그리지 않는다. 값이 없으면 그 도시의 그 시간대를 조용히 하루 예보로 대체한다.
- 캐시: `localStorage 'sg5.wxmap.v1'` 25분. 실패하면 캐시로 그리고 발에 `저장해 둔 예보`라고 적는다. 자료가 아예 없으면 `다시 시도` 버튼.
- 백령·울릉/독도는 지도 폭을 지키려고 가장자리에 자리를 줄여 점으로 찍는다(카드·PNG 발에 그렇게 적음). 독도 점은 울릉 옆 작은 점.

## 공개 API

```js
window.sg5WxMap.images()      // → Promise<[{dataUrl, blob, name, label, kind:'weather'}]>  오늘 오전·오후 2장
window.sg5WxMap.imagesFast()  // 값이 이미 있을 때만(조회 없음)
window.sg5WxMap.one('am')     // 한 장(현재 보기) — 카드의 공유 버튼
window.sg5WxMap.shareSet(items, title)  // 앱 → OS 공유 시트 → 미리보기 시트
```

## 검증 (라이브 https://seogeumsa5-guide.vercel.app, 402×874 · 라이트/다크, 360px·아주 크게)

| 항목 | 라이트 | 다크 |
|---|---|---|
| 빌드 | `v351` · `sg5WxMap` 로드 | 동일 |
| 카드 자리 | `#newsPaperRoot` 안 · `np-subhead` 다음, 만화 카드 다음 | 동일 |
| 지도 | viewBox `0 0 1000 1696` · 라벨 17곳 | 동일 |
| 현재/오전/오후 | 오전 `백령3°·서울1°·수원-1°·부산9°·제주12°` → 오후 `백령5°·서울6°·수원6°·부산11°` | 동일 |
| 다음 날(12.14 월) | `서울2°/8°` 형식(최저/최고) · 세그먼트 숨김 | 동일 |
| 공유 PNG | `서금사5-전국날씨-20261213-오전.png` · `-오후.png` (1080×1912) | 동일 |
| 신문 카톡 공유 묶음 | 28장 = **전국날씨 2장 + 기사 26장** · 머리 `📰 신문 스크랩 + 🌦 전국날씨 (28장)` · 장별 `전국날씨 이미지 저장` | 동일 |
| 만화 이미지 공유 | 만화 1 + 전국날씨 2 = 3장 미리보기(장별 저장·전체 저장) | 동일 |
| 함께 공유 시트 | `만화 + 전국날씨 이미지로 보내기` 버튼 | 동일 |
| 가로 넘침 | 402·360·360(아주 크게) 모두 `scrollWidth == innerWidth` | 동일 |
| 페이지 오류 | `pageerror` 0건 | 0건 |

360px **아주 크게**에서는 카드 폭이 248px로 줄어 요일 탭 날짜를 일(14·15…)만 보여 주고,
지도 글자를 키워(37→46) 겹침 없이 읽히게 했다(컨테이너 쿼리).

## 화면

| 파일 | 내용 |
|---|---|
| `card-light-402.png` · `card-dark-402.png` | 카드(오전) 라이트/다크 |
| `card-light-402-pm.png` · `card-dark-402-pm.png` | 카드(오후) |
| `card-light-360.png` | 360px |
| `card-light-360-xlarge.png` | 360px · 아주 크게 |
| `png-am.png` · `png-pm.png` | 공유용 PNG(1080×1912) |
| `live-light-map-am.png` · `live-light-map-pm.png` · `live-light-map-day1.png` | 라이브 화면(오전/오후/다음 날) |
| `live-light-share-sheet.png` · `live-dark-share-sheet.png` | 신문 공유 묶음(전국날씨 먼저) |
