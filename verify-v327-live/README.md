# v327 라이브 검증 — 설정 › '이웃에게 알리기 (카톡 공유)' 미작동 수정

- 검증 시각: 2026-12-12 12:27 (KST) · 라이브 https://seogeumsa5-guide.vercel.app/
- 화면: 390×844 (Galaxy S26 Ultra UA, DPR 3) · `내 정보 › 설정`
- 빌드 확인: `window.SG5_BUILD_VERSION === 'v327'` · `sw.js` `VERSION = 'v327'` (커밋 `a099916`)

## 원인 (실측)

| 확인한 것 | 결과 |
|---|---|
| `#sg5SetShareRow` 클릭 리스너 | 정상 등록(`index.html:46170`), `rvOpenShare()` 호출됨 |
| `rvOpenShare()` 실행 | `#rvShareSheet.hidden = false`, `display:flex` 로 실제 열림 |
| 그런데 약 0.9초 뒤 | `history.back()` → `popstate` → `applyView()` → `closeEntry()` 가 **시트의 X(`.rv-sheet-x`)를 클릭** → `rvCloseShare()` → `hidden=true` |
| `history.back()` 을 부른 곳 | `sg5-nav-back-js`(v166) `flush()` → `walkBack()` |

→ 설정을 **닫는 같은 틱에** 공유 시트를 열어서, 뒤로가기 기록 관리가 "설정이 X로 닫힌 것"으로 읽고
한 칸 물러나며 열려 있던 시트를 닫았다. 사용자 화면에서는 시트가 깜빡하고 사라져 '눌러도 반응 없음'으로 보였다.

증거: `evidence-history-back.json` (백스택), `evidence-history-back.py`(재현 스크립트),
`evidence-compare-approach.py`(수정 방식 비교 — '먼저 열고 닫기'는 실패, '닫고 지연해서 열기'는 CPU 4배 감속에서도 안정).

## 무엇을 고쳤나

| 이전 | 이후 |
|---|---|
| 설정 닫기 + 공유 시트 열기(같은 틱) → 시트가 곧바로 닫힘 | ① 전용 앱 카톡 인텐트 ② `navigator.share`(OS 공유 시트) ③ 링크 복사+안내 순으로 **바로 공유 시도** |
| 공유 기능이 없는 환경에서 아무 일도 없음 | 공유가 없는 환경에서만 설정을 닫고 **0.26초 뒤** QR·링크 복사 공유 시트를 연다 |
| `sharePage()`(시트의 카톡 버튼)만 따로 구현 | `window.sg5ShareSiteLink()` 하나로 통일 — 실패해도 링크 복사 + 안내 문구 보장 |
| 390px에서 서브 버튼 4개가 한 줄 → '링크 복사하기' 잘림 | 카톡은 전체 폭, 나머지 4개는 2×2 타일 |

구현: `index.html`(`sg5ShareSiteLink`, `sharePage`, `#sg5SetShareRow` 핸들러), `js/sg5-v324-ios3.js`(`#share .share-btns` 2열), `index.html` 의 `sg5-v324-ios3.js?v=327` 캐시 갱신.

## 검증 결과 (라이브 390×844, 19항목 전부 PASS)

| 항목 | 측정값 |
|---|---|
| 빌드 | `v327` / sw `v327` |
| 행 클릭 → 공유 시트 | `hidden:false, display:flex`, 카드 390×743, 투명도 1 |
| 설정 화면 | 닫힘(`display:none`) |
| 링크 클립보드 | `https://seogeumsa5-guide.vercel.app` 복사됨 |
| 안내 문구 | "링크를 복사해 두었어요. 카톡에 붙여넣기 하거나 아래 [카톡으로 공유]를 눌러 주세요." |
| 카톡 버튼 | 노란색 전체 폭, 330×48px, 라벨 '카톡으로 공유' |
| 시트 안 카톡 버튼 클릭 | 시트 유지, 링크 복사 안내 |
| 닫았다 다시 눌러도 | 시트 정상 재오픈 |
| OS 공유 시트(`navigator.share`) | `{title, text, url}` 로 호출됨, 사이트 시트는 열지 않음 |
| 전용 APK(`SG5Android`) | 카톡 공유 인텐트 인자 `https://seogeumsa5-guide.vercel.app` |
| 가로 넘침 | 0px |
| 콘솔 오류(pageerror) | 0건 |

## 설정 화면 다른 행 점검 (같은 원인으로 먹통인 행 없음)

`evidence-allrows-local.json` — 내 정보 수정(로그인 모달) · 내 평형·분담금 · 자주 쓰는 메뉴 편집 ·
다크모드(테마 변경) · 알림 받기 · 알림 테스트 · 계절 효과 · 새로고침 · 전용 앱 설치(시트) ·
홈 화면에 앱 추가(설치 안내) · 새 소식 감지(알림 모달) · 1분 브리핑 · 일정 구독(시트) ·
공지사항·FAQ(섹션 이동) · 개인정보처리방침(새 탭) · VERSION 모두 정상 반응.

## 스크린샷

- `01-settings-390.png` — 설정 화면(390×844)
- `02-share-sheet-open-390.png` — 행을 누른 뒤 열린 공유 시트(링크 복사 안내 + 카톡 버튼 + QR)
- `03-sheet-zoom.png` — 시트 카드 확대(버튼 2×2 정렬)
- `04-sheet-kaokao-tap.png` — 시트의 '카톡으로 공유'를 눌렀을 때(시트 유지 + 링크 복사 안내)
- `05-os-share-390.png` — `navigator.share` 가 있는 환경(삼성 인터넷·크롬)에서 OS 공유 시트 경로
- `06-reopen-390.png` — 닫았다가 다시 눌렀을 때

## 남은 확인(실기기)

- 삼성 인터넷에서 `navigator.share` → OS 공유 시트에 '카카오톡'이 뜨는지
- 전용 APK 웹뷰에서 카카오톡이 바로 열리는지 (인텐트 `package=com.kakao.talk`)
- 두 경우 모두 자동화에서는 스텁(stub)으로 경로만 확인했다.
