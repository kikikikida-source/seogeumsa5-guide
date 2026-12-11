# v311 검증 — 3D 직방형 전체화면 진입 · 가까이/감도 · 디테일 · 홈 복귀 (로컬 390×844)

기준 커밋: `7796181` (v310) → v311 작업 트리. 로컬 `python3 -m http.server` + Playwright Chromium(390×844, DPR 2, mobile/touch).

## 1. 직방 스타일 '처음부터 전체화면' 진입 (`#16121`)
- `#sun3d` 섹션의 무거운 미리보기 캔버스·`크게 보기` 버튼을 없애고, 진입 카드(배너 일러스트 + 31.3°/9시간 47분/26개동 + `전체화면 3D로 바로 보기`)만 남겼다.
- 카드 상태에서 **canvas 0개 · WebGL 0개 · `window.SUN3D` 없음** (측정 `canvases: 0, host: false, sun3d: false`).
- 카드 클릭 → 전체화면 오버레이 + 그 자리에서 엔진 생성 → 첫 프레임까지 렌더 확인.
- **5회 왕복**: 5/5 모두 `blank:false`(그려진 캔버스), 닫은 뒤 `#sun3dHost`·`window.SUN3D` 제거(false/false). 흰 화면 0건.
- 태그 카드 `일조`(`data-v252go="sun3d"`) 클릭 → 확인 화면 이동 후 전체화면 3D 자동 오픈(`7-tag-open.png`).

## 2. 가까이 / 중간 / 멀리 (`#16114`)
- 원인: `setDist` 가 `zoomT` 를 세운 직후 `focusBlock→camTween` 이 같은 프레임에 `to.zoom=현재배율` 로 tween 을 걸어, tick 의 TWEEN 블록이 매 프레임 `zoomT=zoom` 으로 되돌렸다. 게다가 `fitSiteZoom()` 이 창 크기가 다시 재어질 때마다 배율을 fit 값으로 덮었다.
- 수정: 배율·중심을 한 tween 으로 이동, `S.zoomLock` 으로 사용자가 고른 배율을 구도 맞춤이 덮지 않게.

| 프리셋 | 목표 | 실측 zoom | 배지 |
|---|---|---|---|
| 가까이 | 1.95 | **1.950** | 1.9× |
| 중간 | 1.34 | **1.340** | 1.3× |
| 멀리 | 0.90 | **0.900** | 0.9× |

## 3. 확대·축소 감도 (`#16114`)
- 핀치: 두 손가락 거리의 지수 평활(0.55) + 로그비 0.9승 + 비율 상한 0.42~3.2, 최소 간격 18px. 한 손가락이 떨어질 때 기준점 재설정(기존 유지).
- `+ / −` 버튼: 240ms easeOutCubic tween(1.18배 단계).
- 실측: 두 손가락 벌리기 0.90 → 2.564 단조 증가(역방향·튐 없음). 드래그 방향 `v299.1` 유지(오른쪽으로 끌면 `az` 증가: 164 → 185.8).

## 4. 사물 디테일 (WebGL `gpu-v311.js`)
- 입면 텍스처 128² → 256²(창틀 2겹·유리 반사 하이라이트·설주·창대·발코니 난간 3줄·층 슬래브), 1층 기단(출입구·상가) 텍스처와 메시 추가, 옥탑 기계실/계단실 매스 추가.
- 주변 4,234동 벽면에 창호 격자 + 1층 상가 띠 텍스처, 지붕 판은 자가 음영 제거·polygonOffset.
- 도로: 황색 중앙 복선 추가, 층별 Y 오프셋(지형 0 < 대지 0.14~0.19 < 보도 0.30 < 도로 0.36 < 선 0.42~0.48) + 재질별 polygonOffset.
- 지형 끝: 외곽 스커트(능선 높이를 살짝만 낮춰 900m·2.4km·6km 고리로 이어 붙임) + 원경 산릉·안개(620~3200m)로 하늘과 뚝 끊기지 않게.
- 성능: **드로우콜 50~59 (v310 87) · 삼각형 101,414~101,806 (11만 이하) · render 0.6~2ms**.

## 5. 지붕 빗살무늬·Z-fighting (`#16168` `#16180`)
- 그림자 카메라를 보이는 범위에 맞춰 조이고(ext 520~980, v310 고정 900), 광원 거리·near/far 를 ext 에 비례해 좁혀 depth 정밀도를 올림(예: ext 600 → near 400 / far 2360).
- bias 를 texel 크기에 비례(`-0.5·texel-0.0004`), normalBias `2·texel+0.5` 로 상향. 검증용 `__SG5_SBIAS` `__SG5_SNB` 오버라이드와 `SUN3D.gpuLayer('shstat')` 추가.
- 주변동 지붕 판 `receiveShadow=false` + 6cm 띄움 + polygonOffset(-2,-4).
- 패치·도로·차선 재질에 polygonOffset(패치 -1/-2, 도로 -2/-4, 차선 -4/-8), 층별 Y 오프셋으로 경사면에서도 찢어지지 않게.

## 6. 홈 복귀 빈 화면 (v310 검증에서 발견)
- 원인 실측: 탭을 떠날 때 옛 화면이 유령이 되어 `opacity 1→0` Web Animations(fill:'both')가 요소에 남고, 홈으로 돌아오면 `is-active` 인데 `opacity 0`(getAnimations: finished/fill both).
- `sg5-v311-fix.js`: 활성 화면에 남은 페이드아웃 애니메이션을 취소하고, 그래도 1 미만이면 `.v311-show` 로 보이게. `sg5:tabdone`·`data-rv-tab` 변화·0.7s 안전망에서 확인.
- 실측: 홈 → 커뮤니티 → 홈 복귀 `opacity: 1`(anims 0).

- 가로 넘침 0px · pageerror 0 · 콘솔 오류(3D 관련) 0. (로컬 404 는 `/api/*` 서버리스 미기동분)

---

## 라이브 검증 (2026-12-12 02:1x, https://seogeumsa5-guide.vercel.app · 390×844)

`python3 verify-v311-live/check-live.py` → `out-live.txt`

- BUILD_VERSION **v311**, `/js/sg5-v311-sun3d.js`·`-mount.js`·`-fix.js` 200.
- 카드 상태 WebGL 0(`canvases: 0, host: false, sun3d: false`).
- **전체화면 5회 왕복: 5/5 렌더 성공**(blank=false), 열기 1.48~1.73초(엔진 생성 포함), 닫은 뒤 host·SUN3D 제거.
- 프리셋: 가까이 **1.950**(1.9×) · 중간 **1.340**(1.3×) · 멀리 **0.900**(0.9×).
- 핀치: 0.900 → 2.564 단조 증가(역방향 없음). 드래그 오른쪽 → az 164 → 185.8(v299.1 유지).
- 성능: 드로우콜 **45~50**, 삼각형 **101,414~101,532**, render 0.6ms.
- 홈 복귀 `#pane-home` **opacity 1** · 가로 넘침 0 · pageerror 0 · HTTP 실패 0.
- 스크린샷: `live/live-1-card.png` `live-2-first-open.png` `live-3-preset-*.png` `live-4-pinch.png`
  `live-5-home-back.png` `live-full.png` `live-detail-near.png` `live-detail-far.png`
  `live-detail-z6.png` `live-detail-dark.png`
