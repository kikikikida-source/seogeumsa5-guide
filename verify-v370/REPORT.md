# v370 — 카톡 링크 미리보기(OG) 1-B 적용

사용자가 고른 시안 **1-B**(애플 화이트 벤토 + 좌측 스카이라인 라인 일러스트 + 우측 블루 계획 카드)를
`assets/og-card-v3.png`(1200×630)로 올리고 OG·트위터 메타를 그 URL로 바꿨다.
파일 경로 자체가 바뀌었으므로 카카오톡 링크 스크랩 캐시도 새로 잡힌다(쿼리 `?v=370` 병기).

## 바뀐 것

| 위치 | 이전 | 이후 |
|---|---|---|
| `index.html` `og:image` · `og:image:secure_url` | `/og-cover.png` | `/assets/og-card-v3.png?v=370` |
| `index.html` `twitter:image` | `/og-cover.png` | `/assets/og-card-v3.png?v=370` |
| `index.html` `og:image:alt` | 분담금 계산·사업 일정·실거래 시세·오늘의 신문 | 3,802세대·26개동 계획 규모와 사업 단계, 분담금·3D·실거래가 |
| `sw.js` `VERSION` | v369 | v370 |
| `sw.js` PRECACHE | `/og-cover.png` | `/assets/og-card-v3.png` |
| `index.html` `SG5_BUILD_VERSION` | v369 | v370 |

`og:title`·`og:description`·`og:site_name`·`og:image:width|height(1200×630)`은 그대로 유지했다.
기존 OG 이미지 URL을 직접 참조하는 다른 JS는 없었다(`Kakao.Share` 미사용, 공유 카드는 canvas 생성).

## 검증 (2026-12-14 08:31 KST)

- 라이브 HTML: `og:image` = `https://seogeumsa5-guide.vercel.app/assets/og-card-v3.png?v=370` (facebookexternalhit UA·일반 UA 동일)
- 이미지: HTTP/2 200 · `content-type: image/png` · `content-length: 72552` · 1200×630 · sha256 `5960e3ac…905dd` = 원본 `downloads/og-1b.png`와 바이트 동일
- 외부 스크래퍼(microlink `meta=true`): image url·1200×630·72.6 kB 로 새 카드 인식
- `sw.js` 라이브 `VERSION = 'v370'`, `SG5_BUILD_VERSION = 'v370'`
- 배포: 커밋 `a60c8a4` → `origin/main`, Vercel 자동 배포 후 4차 폴링에서 반영 확인

## 카톡 2:1 크롭

카톡은 1200×630을 2:1(1200×600)로 가운데 크롭해 보여 준다. 위·아래 15px만 잘려 배지·푸터 도메인 모두 살아 있다.
시뮬레이션: `verify-v370/kakao-preview-v370.png` (스크립트 `make_preview.py`)

## 남은 것

- 이미 같은 주소로 공유된 링크는 카카오 쪽 캐시가 남아 있을 수 있다. 새로 공유하면 새 카드가 나오고,
  기존 캐시는 카카오 공유 디버거(developers.kakao.com/tool/debugger/sharing) 또는 주소에 `?` 파라미터를 붙여 다시 공유하면 갱신된다.
- 카드 문구 `사업시행인가 (6/9단계)`는 사이트 데이터의 9단계(예정구역지정→…→해제) 중 사업시행계획인가(5번째)를
  완료 5 + 현재 1로 센 표기다. `26개동`은 2026.08 설계변경안 기준(고시 원문은 28개동) — 3D와 같은 기준을 썼다.
