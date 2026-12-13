# 만화 상단 타이틀 배너 — 라이브 검증 화면 (v357)

만화 맨 위에 **"만화로 보는 하루 1분 재개발 상식"** 타이틀 배너를 이미지로 합성한 작업의 라이브 검증 기록입니다.
최종 라이브 버전: `v357.0` · https://seogeumsa5-guide.vercel.app/?view=comic

## 무엇이 바뀌었나

| 파일 | 내용 |
|---|---|
| `assets/comics/comic-header-banner.png` | 1600×572 타이틀 배너(크림 종이 배경 · 노란 안전모 쓴 시큰둥 고양이 · 한글 문구) |
| `assets/comics/ep01-2026-12-13.png` | 1080×1080 → **1080×1486** (배너 386px + 여백 20px 합성, 886KB) |
| `assets/comics/ep02-2026-12-13.png` | 1024×1536 → **1024×1922** (배너 366px + 여백 20px 합성, **2.38MB → 1.05MB**) |
| `scripts/add_comic_header.py` | 어떤 만화든 폭에 맞춰 배너를 붙이는 멱등 합성 스크립트 |

- 이미지 파일 자체에 배너를 넣었기 때문에 **뷰어 · 이미지 저장 · 카톡 공유 묶음** 어디서 보든 같은 배너가 나옵니다.
- 원본은 `assets/comics/_src/`(git 제외)에 백업해 두고, 다시 돌려도 배너가 두 번 붙지 않습니다(`--restore`로 원본 복구).
- 합성 결과는 팔레트 256색으로 저장해 용량을 줄였습니다(육안 차이 없음).

## 라이브 검증 (390×844 · 라이브 배포 v357.0)

| 확인한 곳 | 화면 | 결과 |
|---|---|---|
| ① 오늘의 신문 안 만화 카드 | `newspaper-light.png` · `card-light.png` | 카드 썸네일 위쪽에 배너가 그대로 보임(72px 썸네일이라 글자는 작지만 배너 그림은 유지) |
| ② 크게 보기 뷰어 — 2화(6컷) | `viewer-ep2-top-light.png` · `viewer-ep2-bottom-light.png` · `viewer-ep2-image-light.png` | 맨 위 배너 선명 · 6컷 전부 잘리지 않음 |
| ② 크게 보기 뷰어 — 1화(4컷) | `viewer-ep1-top-light.png` · `viewer-ep1-image-light.png` | 맨 위 배너 선명 · 4컷 전부 유지 |
| ③ 만화 이미지 공유(만화+전국날씨 3장) | `image-share-light.png` | 미리보기 시트 첫 장이 배너 붙은 만화 |
| ③ 신문+만화 함께 공유 | `bundle-share-preview.png` | 묶음 시트에 배너 붙은 만화가 들어감 |
| ③ 오늘의 신문 이미지 공유(29장) | `newspaper-share-comic.png` | 27번째 '오늘의 재개발 만화'(1024×1922)에 배너 — 신문 26장 → 만화 → 날씨 오전·오후 순서 |
| 이미지 저장 | `downloaded-서금사5_재개발만화_1화_비례율.png` | 내려받은 파일이 `ep01` 합성본과 **바이트 동일**(md5 `fdf25ea4…`) |
| 다크 테마 | `card-dark.png` · `viewer-ep1-top-dark.png` · `viewer-ep2-top-dark.png` · `image-share-dark.png` | 배너·여백 그대로, 깨짐 없음 |

- 빌드 `v357.0` · 콘솔 오류 0 · 가로 넘침 0(docW 390 = scrollW 390).
- 뉴스 카드의 「만화 이미지 공유」는 헤드리스에서 `navigator.canShare` 가 없어 사이트 공통 미리보기 시트로 떨어집니다(실기기에서는 OS 공유 창). 시트가 열려 있는 동안 아래 상태줄이 "만화 이미지를 준비하는 중…"으로 남는 것은 v357 이전부터 있던 표시 문제입니다.

## 배너를 다시 만들거나 바꿀 때

```bash
# 1) 배너 교체: assets/comics/comic-header-banner.png 를 바꾼 뒤
python3 scripts/add_comic_header.py            # 모든 ep*.png 를 새 배너로 다시 합성
python3 scripts/add_comic_header.py --restore  # 배너를 떼고 원본으로 되돌리기
```

새 회차(매일 07:00 자동 작업)는 만화를 만든 뒤 같은 스크립트를 한 번 돌리면 됩니다.
