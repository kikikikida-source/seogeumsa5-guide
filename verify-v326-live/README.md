# v326 라이브 검증 — 분양·빅데이터 비율 막대 `9%` 양쪽 끝 캡슐 통일

- 검증 시각: 2026-12-12 10:5x (KST) · 라이브 https://seogeumsa5-guide.vercel.app/
- 화면: 390×844 (Galaxy S26 Ultra UA, DPR 3) · `시세·뉴스 > 분양·빅데이터`
- 빌드 확인: `window.SG5_BUILD_VERSION === 'v326'` · `sw.js` `VERSION='v326'`

## 무엇을 고쳤나
| 이전 (v325) | 이후 (v326) |
|---|---|
| `9%` 빨간 막대만 오른쪽 끝이 `border-radius: 3px`(직각에 가까움)으로 잘려, `48%` 뒤에 깔린 것처럼 보임 (첫 구간 규칙 `999px 3px 3px 999px`) | 보이는 **모든 구간의 네 모서리를 `999px`(완전 캡슐)** 로 통일 → `9%`·`48%`·`43%` 모두 같은 알약 모양 |
| 막대 사이 간격 `gap: 2px` | `gap: 3px`, 구간 `margin: 0` — 어느 막대도 옆 막대 뒤로 파고들지 않고 3px 트랙이 비쳐 분리됨 |
| `v302` `radiusSweep()` 이 3px 반경을 8px 토큰으로 깎아 구간마다 모서리가 달라짐(1번만 999px라 스윕 제외) | `radiusSweep()` 이 `.ig-stack-bar` 하위는 건드리지 않고, `psbarLayout()` 이 인라인 `border-radius:999px !important` 로 못 박음 |

구현: `js/sg5-v233-ios.js` (CSS `.ig-stack-bar` / `.ig-stack-bar i`, `psbarLayout()`), `js/sg5-v302-ios.js` (`radiusSweep()` 스킵)
보존: v325의 최소폭 34px · 0% 구간 숨김 · 구 필터 15개 · 필터 뒤 막대 재생성 그대로.

## 검증 결과 (라이브, 전부 PASS)
| 항목 | 측정값 | 결과 |
|---|---|---|
| 세 구간 네 모서리 | `tl/tr/bl/br` 모두 `999px` (9%·48%·43%) | 3/3 통과 |
| 막대 간격 | `columnGap: 3px` | 통과 |
| 폭 배분 | 9%=34.0px · 48%=143.7px · 43%=130.3px (34+3+143.7+3+130.3=314) | 한 줄 정확히 맞음 |
| 9% 오른쪽 끝 | 막대 오른쪽에서 280px 떨어짐(= 48%가 뒤를 덮지 않음) | 통과 |
| 좁은 구간 최소폭 | 9%·10% 모두 34.0px | v325 기능 유지 |
| 글씨 | 3/3 `scrollWidth <= clientWidth`, 막대 안 | 통과 |
| 막대 밖 알약 `.sg5-ps-out` | 0개 | 통과 |
| 구 필터 15개(전체~기장군) | 캡슐 아님 0건 · 넘침 0 · 0% 숨김 정상 | **0건 실패** |
| 가로 넘침 | 페이지 0px / 막대 0px | 통과 |
| 다크 테마 | 세 구간 모두 999px 캡슐 | 통과 |
| 콘솔 오류(pageerror) | 0건 | 통과 |

## 스크린샷
- `10-bar-390.png` — 전체 화면(390×844), 사용자 제보와 같은 위치
- `11-sum-all.png` — 막대 카드 확대(DPR 3)
- `12-bar-zoom.png` — `9%` + `48%` 경계 확대
- `15-bar-4x.png` — 막대 전체 4배(DPR 4) — 9% 왼쪽·오른쪽 끝 모두 둥근 캡슐
- `17-cap-9pct-zoom.png` — `9%` 오른쪽 캡슐 + 3px 간격 확대(2배 추가 확대)
- `13-sum-금정구.png`, `13-sum-부산진구.png` — 필터별(0% 구간 숨김 + 나머지 캡슐)
- `16-sum-4x.png`, `14-sum-dark.png` — 카드 4배 / 다크 테마
- `report-local.json`, `report-live.json` — 측정 원본(로컬·라이브)
- `verify-v326-live.py` — 재현 스크립트(`python3 verify-v326-live.py` = 라이브, `... local` = 로컬)
