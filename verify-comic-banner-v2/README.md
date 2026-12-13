# 만화 상단 배너 v2 — '만화로 배우는' · 2/3 슬림형 라이브 검증

`v366.3`(2026-12-14) · https://seogeumsa5-guide.vercel.app/?view=comic

## 무엇을 바꿨나

| 항목 | 이전 | 이후 |
|---|---|---|
| 배너 이미지 | `assets/comics/comic-header-banner.png` 1600×572 | **1600×380** (높이 66%) |
| 문구 | 만화로 **보는** 하루 1분 재개발 상식 | 만화로 **배우는** 하루 1분 재개발 상식 |
| 1화 이미지 | 1080×1486 | 1080×1356 |
| 2화 이미지 | 1024×1922 | 1024×1799 |
| 뷰어 390px 실측 배너 높이 | 128.7px | **85.5px** (0.664) |

- 캐릭터(노란 안전모 쓴 시큰둥 흰 고양이·팔짱), 크림색 배경, 갈색 라운드 테두리, '1분' 노란 강조는 그대로.
- 1·2화는 `assets/comics/_src/` 원본에서 `scripts/add_comic_header.py`로 새 배너에 다시 합성(멱등·상태 기록 유지).
- 만화 이미지 주소에 `?v=366.3` 캐시 버전을 붙여 서비스워커의 stale-while-revalidate 캐시에 옛 배너가 남지 않게 했다.

## 검증 (390×844 · service worker 차단 · v366.3)

- `?view=comic` → 2화 뷰어: 제목 `추가분담금, 얼마라고?!`, 이미지 `assets/comics/ep02-2026-12-13.png?v=366.3` (1024×1799) — `live-light-ep2-viewer.png`, `live-dark-ep2-viewer.png`
- 이전 화 → 1화 뷰어: `비례율, 그게 뭔가요?` (1080×1356) — `live-light-ep1-viewer.png`, `live-dark-ep1-viewer.png`
- 지면 카드 썸네일도 같은 이미지 — `live-light-newspaper.png`, `live-light-card.png`
- 이미지 저장: `서금사5_재개발만화_2화_추가분담금.png` 1024×1799 (새 배너 포함) — `live-downloaded-ep2.png`
- 가로 넘침 없음(docW 390 / scrollW 390), 콘솔 오류 0
- 라이브 자산 실측: 배너 1600×380 · ep01 1080×1356 · ep02 1024×1799

**전/후 비교**: `banner-before-after.png` — 위: 이전(1600×572, '만화로 보는'), 아래: 이후(1600×380, '만화로 배우는').
