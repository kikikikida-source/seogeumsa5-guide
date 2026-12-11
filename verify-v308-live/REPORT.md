# v308 · 3D 움직이는 차량 제거 · 깜빡임 0 · 고해상도 복원 — 라이브 검증

- 사용자 요청 (2026-12-12 00:05): **"3D는 계속 버벅거리고 깜빡거리고 해상도는 낮아지고
  문제가 해소가 안되는 것 같애. 차라리 움직이는 차량을 없애면 어떨까? 그걸 없애고
  나머지 해상도나 부드러움을 유지하는 게 더 좋을 것 같은데"**
- 대상: https://seogeumsa5-guide.vercel.app/index.html (커밋 `0f495cc`, Vercel 자동 배포)
- 엔진: `_sun3d_v3/gpu-v308.js` → `js/sg5-v308-sun3d.js`(인라인) + `js/sg5-v308-sun3d-mount.js`
- 재현:
  `LD_LIBRARY_PATH=/workspace/.browsers/usr/lib/x86_64-linux-gnu:/workspace/.browsers/lib/x86_64-linux-gnu python3 verify-v308-live/run_live.py index.html`
  `… python3 verify-v308-live/run_live.py https://seogeumsa5-guide.vercel.app/index.html verify-v308-live/live`
  `… python3 verify-v308-live/bench.py https://seogeumsa5-guide.vercel.app/index.html v308-live`
  `… python3 verify-v308-live/fallback2d.py` · `window_cmp.py` · `dirty.py` · `why.py`
- 검증 환경: Playwright Chromium **소프트웨어 GL(SwiftShader)** · 390×844 · DPR 2
  (절대 ms 는 기기 GPU 값이 아니다 — 같은 조건에서 v307 ↔ v308 을 나란히 비교하기 위한 값)

## 1. 결과 요약 (라이브 `verify-v308-live/live/summary.json`)

| 항목 | v307 | **v308 (지금)** | 판정 |
| --- | --- | --- | --- |
| 정지 3초 `renderer.info.render.frames` 증가 | +18 (30fps 재렌더) | **+0** (`frames 15 → 15`) | ✅ 완전 정지 |
| 정지 3초 `draw()` 호출 | 18 | **0** | ✅ |
| 정지 3초 2D 오버레이 다시 그리기 | 0.5회/초 | **0회** | ✅ |
| 창가(1인칭) 정지 3초 frames 증가 | 0.5초마다 1회(≈6) | **+0** (`375 → 375`) | ✅ |
| 크게 보기 5회 왕복 빈 화면 | 0/5 (v307 검증) | **0/10** (`blank 0`) | ✅ |
| 시점 세그먼트 10회 왕복(40클릭) 빈 화면 | 0/20 | **0/40** | ✅ |
| GPU 버퍼 (폰 390px · DPR2 헤드리스) | 655×1383 · DPR 1.75 | **748×1580 · DPR 2.0** | ✅ (+31% 픽셀) |
| GPU 버퍼 (갤럭시 DPR3.5 기준 계산) | 683×1477 · DPR 1.75 | **975×2110 · DPR 2.5** | ✅ (+124% 픽셀) |
| 2D 오버레이 버퍼 | DPR 2.0 (780×1688) | **DPR 2.0 헤드리스 / 폰 2.5** | ✅ 배지·얇은 선 선명 |
| 그림자 지도 | 1024² PCF | **1536² PCF** (창가 1024²) | ✅ |
| VRAM 추정 | 10.9MB | **18MB** (v306 은 약 120MB) | ✅ |
| 삼각형 / 드로우콜 | 96,454 / 73 | **95,776 / 76** | ✅ 차량 3 draw 제거 |
| `renderer.render` 제출 | 0.4ms | **0.3~2.1ms** | ✅ |
| 같은 소프트웨어 GL 프레임 간격 (rAF 중앙값) | **999.9ms** (p95 2,916ms) | **750.1ms** (p95 1,033ms) | ✅ 해상도를 올렸는데 더 빠르고 고름 |
| 드래그 방향 (v299.1) | az +0.26/px · polar +0.20/px | **az 180→185.75 (dx +22 → +5.72) · polar 34→33.4** | ✅ 유지 |
| 콘솔 오류 | 0 | **0** | ✅ |
| 가로 넘침 320 / 360 / 390 | 0 / 0 / 0 | **0 / 0 / 0 px** | ✅ |
| 2D 폴백(`?gpu=0`) | 정상 | **정상 · 정지 0 draw · 오류 0** | ✅ |

프레임 간격 비교는 같은 스크립트(`bench.py`)로 **배포 전 라이브(v307)** 와 **배포 후 라이브(v308)**
를 같은 조건에서 잰 값이다. v307 은 차를 30fps 로 계속 그리면서 프레임이 1초~3초씩 튀었고,
v308 은 같은 장면을 2.5배 버퍼로 그리는데도 0.75초·편차 0.47초로 고르다(소프트웨어 렌더러라
절대값이 크다. 실제 GPU 에서는 1/100 수준).

## 2. 무엇을 바꿨나

| # | v307 의 상태 | v308 의 해법 |
| --- | --- | --- |
| 1 | 도로 위 차량 142대(차체·캐빈·후미등 InstancedMesh 3장) + `carStep` 앞차추종·신호정지·버스정류 | **차량·차선·주행 코드 전부 제거**. 도로·보도·횡단보도·회전교차로·신호등 폴대·가로등은 정적 배경으로 유지 |
| 2 | 신호등 27초 주기 위상(`sigPhase`)이 그릴 때마다 색을 바꿈 | **교차로마다 고정**(짝 초록·홀 빨강). 3D·2D 양쪽 같은 규칙 |
| 3 | 화면이 멈춰도 차 때문에 30fps 재렌더(창가는 0.5초마다) | **정지 = 0fps**. `S3.render`·2D 오버레이 모두 부르지 않는다 |
| 4 | `repaintAll`·`setVisible`·`guardFrame` 이 각자 `requestAnimationFrame(tick)` 을 걸어 **tick 사슬이 여러 개** 생길 수 있었다(한 프레임에 여러 번 보간·그리기 → 깜빡임·두 배 속도) | `wake()` 하나로 **사슬 1개 보장**(`TICK_ON`), tick 진입에서 다음 프레임을 먼저 건다 |
| 5 | `revive()`(마운트 800ms 감시)·`setVisible(true)` 가 **매번 `S.dirty`** 를 세워 정지 화면을 1초에 한 번씩 다시 그림 | 실제로 '안 보임 → 보임'으로 바뀔 때만 다시 그린다 |
| 6 | `needsPaint()` 가 `loopAlive()`(최근 520ms 내 tick) 를 봐서, 그리는 것이 없어 프레임이 안 나오면 '루프가 죽었다'고 오판 → 주기적 재그리기 | `tickAlive()`(사슬이 걸려 있나)로 판정 + **버퍼가 새로 잡혔는데 안 그렸으면**(`S3.blank`) 다시 그린다 |
| 7 | GPU 버퍼 1.75 · 느린 기기 자동 하향(1.75→1.0) → 사용자가 본 "해상도가 낮아지고" | **`Math.min(DPR, 2.5)` 고정**, 자동 하향 폐지. 2D 오버레이도 2.5 |
| 8 | 그림자 1024² | **1536² PCF**(창가 1024²). 해가 움직일 때만 다시 그린다 |
| 9 | 단지 뷰 자동 회전 기본 ON | **기본 OFF**. 손가락·프리셋·시간 재생에만 움직인다(`SUN3D.setCam({auto:true})` 로 켤 수 있다) |

### 카드(작게 보기) 유휴 — 라이브 `/verify-v308-live/card_idle.py`
사업 현황 탭의 `일조 · 3D 체감` 카드가 화면에 보인 상태에서 4초간
`draws 17 → 17`, `frames 17 → 17` (**+0**), `blank:false`, GPU on · 오류 0.
→ 카드에서도 정지 중에는 한 장도 다시 그리지 않는다(`shots/live-card3d.png`).

## 3. 회귀 점검

- **v299.1 드래그 방향**: `az = az0 + dx·0.26`, `polar = polar0 + dy·0.20` — 실측 az 180→185.75(dx +22),
  polar 34→33.4. ✅
- **일조량 계산·5·6구역 배치·동 배지 26개·창가 1인칭/4베이·다크 모드·크게 보기/세그먼트**: 계산 코드는
  손대지 않았다. 배지·이름표·태양궤적은 그대로(오버레이는 카메라·태양·선택이 바뀔 때만 다시 그린다).
- **3D 창가 방**: v307 페이로드와 v308 페이로드를 **같은 스크립트·같은 조건**으로 찍어 비교
  (`ab/window-v307-gpu-1220.png` ↔ `ab/window-v308-gpu-1220.png`) — 동일. 
  (참고: 예전 v307 검증의 `live-window.png` 가 밝은 마루·바닥 나침반으로 보였던 것은 그 순간
  **WebGL 컨텍스트를 잃어 Canvas 2D 로 내려섰기 때문**(`on:false, reason:ctx-lost`)이고, v308 은
  컨텍스트를 잃지 않아 3D 방으로 그린 것이다. 3D 방에는 바닥 나침반 그림이 원래 없다.)
- **2D 폴백**(`?gpu=0`): `blank:false`, 정지 3초 draw 0, 오류 0 — 차량 코드를 걷은 뒤에도 도로·건물·
  신호등이 그대로 그려진다(`shots/live-fallback2d.png`).

## 4. 스크린샷 (`shots/`, `live/shots/`)

| 파일 | 내용 |
| --- | --- |
| `live/shots/live-full.png` | 크게 보기 · 겨울 12:20 — 26개동 배지·경계·도로·수목·그림자 (차량 없음) |
| `live/shots/live-canvas-full.png` | 위 장면의 WebGL 버퍼 그대로(748×1580) |
| `live/shots/live-near.png` | 가까이 — 층 띠·창호 텍스처 |
| `live/shots/live-drag.png` | 드래그 직후 |
| `live/shots/live-window.png` | 창가 1인칭(104동 2002호 거실) |
| `live/shots/live-canvas-window.png` | 창가 WebGL 버퍼 그대로 |
| `live/shots/live-bay4.png` | 4베이 단면(2D) |
| `live/shots/live-dark.png` | 다크 모드 |
| `live/shots/live-card.png` · `live-page.png` | 카드로 돌아온 화면 · 390px 페이지 |
| `shots/live-card3d.png` | 사업 현황 탭의 3D 카드(작게 보기) — 324px, 배지 26개·도로·수목 |
| `shots/live-fallback2d.png` | `?gpu=0` 2D 폴백 |
| `ab/window-v307-gpu-1220.png` · `ab/window-v308-gpu-1220.png` | 3D 창가 방 A/B(동일) |

## 5. 남은 것 / 한계

- **실기기 체감은 갤럭시 S26 Ultra 에서 사용자가 확인해야 한다.** 헤드리스는 소프트웨어 GL 이라
  절대 프레임 시간이 의미가 없고, 해상도를 1.75 → 2.5 로 올린 대가는 기기 GPU 에서만 정확히 잰다.
- '하루 해의 이동'(재생) 중에는 해가 매 프레임 움직이므로 그림자 지도(1536²)도 매 프레임 다시 그린다.
  재생 중에만 끊긴다면 다음 판에서 그림자 갱신을 2프레임에 한 번으로 늦추는 방법이 있다.
- 3D 창가 방에는 2D 폴백에 있는 바닥 방위 나침반 그림이 없다(원래 v307 3D 방도 같다). 필요하면 별도 작업.
