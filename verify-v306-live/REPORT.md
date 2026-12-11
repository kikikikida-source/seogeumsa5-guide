# v306 · WebGL(Three.js) GPU 3D 엔진 — 라이브 검증

- 검증 대상: https://seogeumsa5-guide.vercel.app/index.html (Vercel 자동 배포)
- 엔진: `three` r128 UMD 로컬 번들(`assets/three.min.js`) + `js/sg5-v306-sun3d.js`(GPU 엔진 인라인)
- 검증 도구: Playwright Chromium(159), 390×844 · DPR 2 · Android UA 없음(데스크톱 UA)
  - ※ 이 환경은 **소프트웨어 GL(SwiftShader)** 이다. 아래 `renderer` 값이 그대로 찍혀 있다.
    기기 GPU 절대 성능이 아니라 **같은 조건에서 두 경로(v305 Canvas 2D ↔ v306 WebGL)를
    나란히 비교**하기 위한 값이다.
- 재현: `LD_LIBRARY_PATH=/workspace/.browsers/usr/lib/x86_64-linux-gnu:/workspace/.browsers/lib/x86_64-linux-gnu python3 verify-v306-live/run_live.py`

## 1. 결과 요약 (summary.json)

| 항목 | 값 | 판정 |
| --- | --- | --- |
| GPU 경로 활성 | `SUN3D.gpu().on = true` (reason null) | ✅ |
| draw call (`renderer.info.render.calls`) | **78** (기본·회전) / 75(재진입) / 34(창가) | ✅ 예산 50~80 |
| 삼각형 | **216,990** (층 띠를 층마다 그린 뒤) | — |
| JS 렌더 제출 시간 | **0.5~1.2ms**/프레임 (renderer.render 호출 구간) | ✅ |
| 크게 보기 왕복 3회 | 매 회 `blank=false`, calls 75 | ✅ 빈 화면 0건 |
| 시점 세그먼트 왕복(남향·남동향·전체 ×3) | 매 회 `blank=false` | ✅ |
| 콘솔 오류·페이지 오류 | **0건** | ✅ |
| 가로 넘침 320 / 360 / 390 | **0px / 0px / 0px** (`scrollWidth=clientWidth`) | ✅ |
| 드래그 회전( v299.1 방향 ) | az 171.3 → 193.2 (`dx=+84px × 0.26`), polar 34 → 26.65 (`dy=−37px × 0.20`) | ✅ 유지 |
| 다크 모드 | `live-dark.png` (건물·지형·경계 어두운 팔레트) | ✅ |
| 창가(1인칭) | 3D 방·창틀·바깥 도시·바닥 햇빛 웅덩이 (`live-window.png`) | ✅ |
| 4베이 단면 | 기존 2D 단면도 그대로(빈 화면 판정 제외 처리) | ✅ |

`frame_ms`(rAF 간격)는 median 16.7ms(60Hz 상한)로 찍혔으나 p95가 6.7초로 튄다 — 헤드리스에서
스크린샷·GC가 rAF 를 멈추는 구간이 섞여 **신뢰할 수 없는 값**이다. 기기 체감 FPS 는
Galaxy S26 Ultra 에서만 확인할 수 있고, 이 검증에서는 **draw call·삼각형·JS 제출 시간**을
근거로 삼는다.

## 2. v305(Canvas 2D) ↔ v306(WebGL) 같은 조건 비교 (bench.json)

로컬 샘플을 같은 뷰포트(390×844)·DPR 2·같은 시점(`winter 11:00, az164 polar38 zoom1.6`)으로 열고
`SUN3D.perfReset()` 뒤 36프레임 회전 드래그를 돌려 잰 값.

| 항목 | v305 Canvas 2D | v306 WebGL | 비고 |
| --- | --- | --- | --- |
| 정지 draw() 평균 | **10.1ms** | **13.1ms**(첫 프레임 컴파일 포함, 최대 186ms) | 첫 프레임은 셰이더 컴파일 |
| 드래그 draw() 평균 | **6.47ms** | **2.65ms** (renderer.render 제출) | JS 쪽 부하 −59% |
| 드래그 draw() 최대 | 27.8ms | **5.2ms** | 한 프레임 튐 −81% |
| draw call | 25,198(캔버스 path 호출, v305 문서값) | **78**(GPU draw call) | 호출 단위가 다름 |
| 래스터 주체 | CPU(JS) | GPU | 헤드리스는 GPU가 소프트웨어(GL) |

- v305 의 Canvas 2D 는 **화면에 보이는 모든 선·면을 JS 로 path 에 쌓아** 그린다(그래서 기기에서 끊겼다).
- v306 은 지형·건물·수목·차량을 **GPU 메모리에 올려 두고 카메라만 움직인다.** 프레임마다 하는 일은
  차량 인스턴스 행렬 갱신(142대)과 draw call 78번 제출뿐이다.
- 헤드리스 SwiftShader 는 3D 래스터를 CPU 로 하므로 rAF 가 266ms 까지 떨어진다(벤치). 이는
  **소프트웨어 GL 의 한계**이고, 기기 GPU 에서는 반대 순서가 된다. 기기 확인이 남아 있다.

## 3. 스크린샷

| 파일 | 내용 | 캡처 |
| --- | --- | --- |
| `shots/live-full.png` | 크게 보기 전체 — 겨울 12:20, 26개동 배지·6구역·경계·도로·수목·그림자 | 페이지 |
| `shots/live-page.png` | 앱 화면 안에서 본 카드(맥락) | 페이지 |
| `shots/live-close-fountain.png` | 광장·분수 방향 (3.6×) | 캔버스 |
| `shots/live-road-traffic.png` | 5·6구역 사이 도로·차량 (3.2×) | 캔버스 |
| `shots/live-window.png` | 창가 1인칭 — 105동 1502호 거실, 창틀·바닥 햇빛 웅덩이 | 캔버스 |
| `shots/live-dark.png` | 다크 모드 | 캔버스 |

**캔버스** = 헤드리스 Chromium 이 페이지 캡처에서 WebGL 레이어를 흰 장으로 잡는 경우가 있어
`gcv.toDataURL()`(그 프레임의 실제 버퍼)로 저장한 것. 화면에 보이는 것과 같은 그림이다.

## 4. 남은 확인·한계

1. **기기 GPU 체감 FPS**: 헤드리스 소프트웨어 GL 로는 측정 불가. Galaxy S26 Ultra 에서
   크게 보기 → 드래그·핀치·자동 회전 체감 확인이 필요하다.
2. **그림자 세밀도**: 단지 뷰 그림자 지도는 2048²가 1,800m 를 덮어 텍셀 ≈0.88m. 건물 그림자
   윤곽은 1m 안팎으로 부드러워진다(창가 뷰는 방 10m 에 맞춘 좁은 카메라라 1cm 급).
3. **4베이 단면**: 3D 방 하나로는 네 방을 한눈에 보여 줄 수 없어 기존 2D 단면도를 그대로 쓴다
   (v305 와 픽셀 동일).
4. **창가 4베이 진입 시 흰 장 캡처**: 헤드리스 Chromium 이 WebGL 레이어를 캡처하지 못하는
   경우가 있어, `live-window.png` 는 캔버스 자체(`gcv.toDataURL`)를 저장했다.
5. 주변 실사 시설(학교 운동장 트랙 6레인·병원 `＋`·대단지 아파트 입면)은 v305 만큼 정교하지
   않다 — 학교 대지·운동장 면과 병원/아파트 매스는 GPU 에 있지만 트랙 레인·표식은 없다.
