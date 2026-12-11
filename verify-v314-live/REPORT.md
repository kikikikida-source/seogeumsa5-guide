# v314 라이브 검증 (2026-12-12, 390×844)

배포: `https://seogeumsa5-guide.vercel.app/` · `SG5_BUILD_VERSION = v314` · 커밋 `01b072e` (이후 polish 포함)
검증: Playwright Chromium, 390×844 · is_mobile · DPR 2 · service worker 차단(캐시 회피)

## 결과 요약

| 항목 | 결과 | 근거 |
|---|---|---|
| 버전 | v314 | `window.SG5_BUILD_VERSION === 'v314'` |
| 커뮤니티 명칭 | `서금사5구역 커뮤니티. 익명으로 묻고 답하는 공간` | `#comments h2` |
| 커뮤니티 피드 | 지난 사랑방 글 3건(읽기 전용) 표시 · 필터(최신글/인기글/자유/질문) · 검색(‘진행’ 2건) | 스크린샷 01, 02 |
| `+ 글쓰기` | 커뮤니티 탭에서 우하단 FAB 표시 → 작성 모달(익명/닉네임·자유/질문·제목·본문·사진) | 스크린샷 03 |
| 커뮤니티 저장 | live Supabase `qa_items` 글 삽입·조회·삭제 `{ok:true,inserted:true,read:true,deleted:true}` · 글+댓글+좋아요(PATCH) `{ok:true,out:{post:true,comment:true,like:true}}` — 확인 뒤 임시 코드 제거, 보드에는 흔적 없음 | API 응답 |
| 커뮤니티 API | `GET /api/qa?type=community` 200 · 잘못된 글 400 · 없는 글 좋아요 404 | curl |
| 일반 Q&A | `GET /api/qa` 정상(운영진 답변 20여 건) — 예약 닉네임 필터 변경 후에도 그대로 | curl |
| 오늘의 신문 | 모달 상단 `전체 뉴스 이어 듣기` 막대(▶/일시정지·이전·다음·여/남·정지) + 기사마다 `🔊 듣기`, 26건 | 스크린샷 04, 05 |
| 신문 음성 API | `POST /api/tts {persona:'anchor'}` 200 · `engine: gemini-tts` · `voice: Kore` (짧은 문장) | curl |
| 구역 상세 시트 | `재개발닷컴` 0건 · 그래프 2 SVG(평당가·거래량 추이+사업단계 연표 / 기존 건축물·노후도) · 인근 평당가·공급세대·사업단계 막대 | 스크린샷 06~08 |
| 삭제 3종 | `#dataTrust` 없음 · `이 숫자, 언제 확인한 값인가요?` · `사이트 정정 이력` · `정정 제보 큐` · `숫자의 근거` 모두 0건 | DOM 검사 |
| 레이아웃 | 가로 넘침 0px · 페이지 오류 0건 | Playwright |
| 기존 기능 회귀 | 하단 5탭 전환·3D 일조량 마운트·전체화면 지도·신문 목록·구역 시트 정상 | 로컬 회귀 |

## 남은 한계 (중요)

- **아나운서 음성 API 는 무료 한도가 매우 낮다.** Gemini TTS(`gemini-2.5-flash-preview-tts`)는 문장 하나(46자)는 5.5초에 200 OK 이지만, 연이은 요청은 0.5초 만에 429/실패한다. 26건을 이어 읽기에는 부족하다.
- **Edge Neural 폴백은 현재 403.** `speech.platform.bing.com` 웹소켓이 403(토큰·버전 거부)을 돌려준다. 코드는 살아 있지만 실제로는 응답하지 않는다.
- 그래서 앱은 **API 가 7초 안에 못 주면 기기(휴대폰)의 한국어 TTS 로 자동 전환**해 문장 단위로 이어 읽는다. 헤드리스 검증 환경에는 TTS 음성이 없어 “이 기기에서 음성을 재생하지 못했습니다”가 떴고, 실제 갤럭시에서는 삼성/구글 한국어 음성으로 읽는다.
- 아나운서 목소리를 실제로 쓰려면 유료 TTS 키(Google Cloud TTS·Naver Clova Voice 등)나 Gemini TTS 할당량 상향이 필요하다.

## 스크린샷

- `01-community-feed.png` — 커뮤니티 탭 진입(피드·필터·검색·FAB)
- `02-community-legacy-detail.png` — 지난 사랑방 글 상세(읽기 전용)
- `03-community-write.png` — 글쓰기 모달
- `04-news-audio-bar.png` — 오늘의 신문 음성 막대
- `05-news-listen-button.png` — 기사별 `🔊 듣기`
- `06-zone-sheet.png` · `07-zone-graphs.png` · `08-zone-mix.png` — 구역 상세·그래프
- `09-community-after-tab.png` — 커뮤니티 탭 바로 진입
