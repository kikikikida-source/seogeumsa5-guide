/* ============================================================================
   v308 (2026-12-12 00:05) — 사용자 "3D는 계속 버벅거리고 깜빡거리고 해상도는 낮아지고 …
         차라리 움직이는 차량을 없애면 어떨까?"
   · 움직이는 차량·신호 위상 루프를 걷었다(도로·보도·신호등 폴대는 그대로).
   · 정지 상태는 그리지 않는다(0fps) — 탭·전체화면·테마·크기 변경 때 정확히 한 번 다시 그린다.
   · 해상도 복원: GPU 버퍼 Math.min(DPR, 2.5) · 그림자 1536² · 2D 오버레이 2.5.
   · 자동 회전 기본 OFF(손가락·프리셋·시간 재생에만 움직인다).
   ────────────────────────────────────────────────────────────────
   v307 (2026-12-11 22:12) — 사용자 제보 "버벅대네?! 막 팅기기도 하고"
   · GPU 버퍼 1.75(데스크탑 2.0) · MSAA 없음 · 그림자 1024² → VRAM 약 120MB → 7MB
   · 정지 프레임은 다시 그리지 않는다(preserveDrawingBuffer) · 차량만 30fps
   · 2D 오버레이(배지·이름표)는 카메라·태양·선택이 바뀔 때만 다시 그린다
   · WebGL 컨텍스트를 잃으면 90프레임 뒤 Canvas 2D(v305)로 내려선다
   ────────────────────────────────────────────────────────────────────────────
   v306 (2026-12-11) — 3D 일조량을 WebGL(Three.js) GPU 엔진으로 전면 교체
   · three.min.js(로컬 번들 assets/three.min.js)를 먼저 불러온 뒤 페이로드를 부팅한다.
     three 가 없거나 WebGL 이 없으면 엔진이 스스로 Canvas 2D(v305)로 돌아간다.
   · 장면(지형·경계·도로·건물·나무·차·그림자·창가 방)은 GPU, 2D 캔버스는 배지·이름표만.
   ────────────────────────────────────────────────────────────────────────────
   v305 (2026-12-11) — 3D 지도 버벅임 근본 해법(페이로드 sg5-v306-sun3d.js)
   · 정지 화면은 오프스크린 한 장을 복사하고 차·신호등·배지만 얹는다(draw 1ms 대).
   · 동작 중에는 해상도를 바꾸지 않는다(버퍼 재할당 = 드래그 시작/끝의 '툭' 제거).
     대신 묶어 그리는 크기·수목 밀도를 줄인다(손끝 아래에서만).
   · 단지 뷰 자동 회전은 60fps 상한(느린 기기는 30fps) — 120Hz 화면에서 두 배 오래 간다.
   ============================================================================
   서금사5구역 안내 — 3D 일조량 시뮬레이터 카드 (#sun3d) · v304
   - _sun3d_v3/sample-sun3d-v3.html 을 Shadow DOM 안에 그대로 올린다.
     (샘플의 CSS·id 가 앱 화면과 섞이지 않는다)
   - 테마는 앱(html[data-theme])을 따라가고, 화면 밖에서는 rAF 를 멈춘다.

   v264
   · 창가가 예시 4베이(작은방1·거실·작은방2·큰방) 구조가 되고, 방/4베이 전환·
     가까이/중간/멀리 거리 전환·상하좌우 이동·확대축소·하단 독 접기가 붙었다.
   · '크게 보기'는 카드 더미를 스크롤하는 확장이 아니라 **진짜 전체화면**이다.
     상단 닫기 바 + 화면을 꽉 채우는 3D 뷰. 계절·시간은 하단 유리 독,
     동·층·지형·표는 아래에서 올라오는 시트로만 둔다.
   · 열고 닫을 때 카드 자리를 같은 높이의 빈 슬롯으로 잡아 두어
     페이지가 접히거나 스크롤이 튀지 않는다(닫으면 정확히 원래 자리).

   v266
   · 전체화면 첫 진입에 직방식 제스처 가이드(한 손가락 돌리기·두 손가락
     확대/이동·동 배지 탭 세대 진입)를 한 번 보여 주고, 한 번 닫으면 기억한다.
     상단 바의 `?` 로 언제든 다시 볼 수 있다.

   v269
   · 직방 3D 단지투어 스타일로 고도화 — 첫 화면 구도 자동 맞춤(26개동이 화면을 채움),
     두 줄 동 배지(`104동 / 29F`, 선택은 주황), 동을 누르면 `OOO동 세대 확인` 시트가
     아래에서 올라와 호수를 한 번에 고른다. 계절은 봄·여름·가을·겨울 4종(조경 색 연동),
     주변은 국토부 건물통합정보 1,281동 매스, 창가는 원목 마루·3분할 창틀·바닥 나침반.
   v268
   · 옆 구역(서금사6구역) 개략 경계·라벨을 3D 장면에 얹고, 라벨/영역을 누르면
     6구역 요약 시트(전체화면은 아래에서 올라오는 시트, 카드는 카드 안 펼침)를 연다.
     시트를 닫을 때 6구역 열림 상태(z6-open·z6-inline)도 함께 되돌린다.
   v268
   · 옆 구역(서금사6구역)에 배치도에서 딴 경계·동 매스(20개동)가 3D 장면에 선다.
     6구역 시트에 '우리 창가 일조 계산에 6구역 포함' 토글이 붙는다.
   v271
   · 6구역 경계·20개동을 브이월드 공식 중심점(147.6,-85.6)에 맞춰 62m 남쪽으로 옮겼다.
     공식 중심 기준이라 5구역 남측과 겹치고, 겹치는 자리에서는 5구역 동 탭이 먼저다.
   v293
   · 화면 위 HUD(시각·고도·그림자)와 가까이/중간/멀리 칩을 걷어 3D 뷰를 가리지 않고,
     아래 시간 칸 안 한 줄(방위·그림자 + 거리 칩)로 옮겼다. 6구역 주황 배지 글씨도 뺐다.
   · `크게 보기`에서 캔버스가 비는 문제 — 전환 직후 0/50/150/350/600ms 에 크기·구도·한 프레임을
     다시 보장하고, 캔버스가 한 색이면(blank) 한 번 더 그린다. rAF 루프가 멈췄으면 되살린다.
   v293 (2026-12-10)
   · 태양 고도 전 구간을 smoothstep 으로 이어 여명→일출→낮→노을→황혼이 서서히 흐른다
     (건물 전체가 한꺼번에 어두워졌다 밝아지던 전환 제거). 벽면 그림자는 반그림자로.
   · 지면 그림자 길이 상한을 고도에 따라 줄이고 끝을 옅게.
   · 놀이터·연못·광장·파고라·부대복리시설·문주를 입체 매스로.
   · 5·6구역 사이 도로 확장 예정(계획) 띠·차로선·점선 경계·이름표.
   v300.3 (2026-12-11)
   · 화질: 주변 4,300동을 '코너 8점 한 번 투영 + 면·지붕·파라펫 공유'로 바꾸고,
     11px 미만 집 2,000채는 색(톤×거리)별로 모아 한 번에 채운다. 층 띠는 vEdge 계산으로
     (투영 0회), 면 clip() 을 걷었다. 화질 단계 사다리는 3.5 → 3.31 → 3.17 (2.73은 최후).
   · 배지: 옥상 폭 안에서 좌우로도 살짝 비켜 서고, 자리가 없으면 한 줄 더 물러난다.
   · 도로: 교차로 접근 차로 화살표·연석 그늘, 지하철 서동역 출입구 1~4번·역 광장·
     버스정류장(서1동 새마을금고·반송로) 표식, 단지 정문 진입로·볼라드·안내판.
   · 주변 건물: 옥상 난간·창틀 리듬(46px부터)·저층부 상가 칸·운동장 6레인.
   · 터치: 두 손가락 초점 줌(손끝 아래 지점 고정)·두 손가락 회전·극한 틸트 스프링 복귀·
     프리셋·동 선택 카메라 easeOutCubic 보간. 드래그 부호는 v299.1 그대로.
   v300 (2026-12-11)
   · 5·6구역 사이 도로를 계획 띠가 아니라 실제 도로 단면(보도·연석·왕복 2차로·
     중앙분리·횡단보도)으로 그리고, 그 위에 5가지 차종이 우측통행으로 달린다.
   · 세로 드래그를 뒤집었다 — 아래로 내리면 시점이 높아지고(단지) 숙여지며(1인칭),
     화면 내용이 손가락 반대(위)로 흐른다. 4베이·방·단지 세 모드가 같은 방향.
   · 화질 단계 사다리를 얇게(3.5 → 2.66), 내려가는 문턱은 올리고 올라오는 문턱은 내렸다.
     60Hz 화면에서 한 번 내려간 단계에 갇히던 문제도 함께 고쳤다.
   · 주변 4,300동을 그릴 때마다 만들던 쓰레기를 없애 그리는 시간을 줄이고,
     남는 여유로 입면 디테일을 620m 안쪽 모든 동으로 넓혔다.
   · 도로에 보도블럭 이음매·넓은 간선 중앙분리대·도로변 가로수 420그루.
    6구역 계획 매스에 세대 세로 이음매·옥상 파라펫.
   v295 (2026-12-11)
   · 동 배지를 직방 3D 단지투어처럼 옥상 꼭대기에 단단히 고정 — 회전·이동에서 배지가
     이웃 자리로 튀던 v294 의 오프셋 탐색(LB_OFF)·지시선을 걷었다. 겹칠 때는 카드 한 장
     높이 안에서만 비켜 서고, 가까운 동의 카드가 앞에 온다.
   · 주변 환경: 멀리 보이는 집까지 '벽 + 기울어진 지붕면'으로 세우고, 해 반대쪽 방향
     지면 그림자·발치 음영 띠·옥상 파라펫을 보강. 입면 디테일 예산을 가까운 건물에 먼저 배정.
     6구역 계획 매스도 층선·발치 음영을 넣어 평평한 판으로 보이지 않게.
   · 단지 조경: 블록 안뜰·구역 전체에 수목 군락을 채우고, 보행로 양옆 생울타리 띠·보도블록
     이음선·따뜻한 베이지 포장으로 길과 녹지가 구분되게. 발치 관목 220그루.
   v294 (2026-12-11)
   · 3D 지도 드래그 방향을 뒤집었다 — 지도를 손으로 잡고 돌리는 감각(손가락을 따라 장면이 움직임).
     수평 az = az0 + dx·0.26, 수직 polar = polar0 − dy·0.20 (v293 은 둘 다 반대 부호).
   · 화질: 기기 DPR 을 3 까지 사용(버퍼 비율 1:1 변환) + 그리기 시간이 예산을 넘으면
     3 → 2.4 → 2.0 → 1.6 으로 스스로 내렸다 올리는 화질 단계. 배지·얇은 선을 픽셀 격자에 정렬.
   · 도로: 중앙선(간선 복선)·차로 점선·측대 안전선·연석 보도·교차로 횡단보도·정지선.
   · 주변 건물: 1층 현관/쇼윈도 띠·슬래브 경계·건물별 색감 톤 변주.
   · 터치: 핀치에서 손가락 하나를 떼도 바로 이어서 돌릴 수 있게, 관성은 시간상수 감쇠(멈춘 채 놓으면 안 돔).
   v272
   · 카드 위 긴 설명·i 안내 박스를 걷고(고지는 시트 한 줄로), 창가 나침반을 동·서·남·북
     화살표로 또렷하게, 창틀 그림자·햇살 그라데이션, 재생 중 드래그해도 계속, 단지 뷰
     저속 자동 회전, 주변 건물 반경 830m 4,317동, HUD·거리 칩 겹침과 창가 진입 시
     시트 비침을 고쳤다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__sg5v308s3) return;
  window.__sg5v308s3 = 1;

  var D = document;
  var mount = D.getElementById('sun3dMount');
  if (!mount) return;

  var P = window.__SG5_SUN3D;
  if (!P) {
    mount.innerHTML = '<p class="s3-fail">3D 일조량 화면을 불러오지 못했습니다. 페이지를 새로고침해 주세요.</p>';
    return;
  }

  var host = D.createElement('div');
  host.id = 'sun3dHost';
  host.className = 's3-host';
  host.setAttribute('data-theme', D.documentElement.getAttribute('data-theme') || 'light');

  var root;
  try {
    root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : null;
  } catch (e) { root = null; }

  if (!root) {
    mount.innerHTML = '<p class="s3-fail">이 브라우저에서는 3D 일조량을 표시할 수 없습니다.</p>';
    return;
  }

  var st = D.createElement('style');
  st.textContent = P.css;
  root.appendChild(st);

  var wrap = D.createElement('div');
  wrap.className = 'wrap';
  wrap.innerHTML = P.html;
  root.appendChild(wrap);

  mount.innerHTML = '';
  mount.appendChild(host);

  /* v306 — three.js(로컬 UMD 번들)를 먼저 올린다. 실패해도 부팅은 계속한다(Canvas 2D 폴백). */
  var threeReq = null;
  function loadThree(cb) {
    if (window.THREE) { cb(); return; }
    if (threeReq) { threeReq.push(cb); return; }
    threeReq = [cb];
    var done = false;
    function fire() {
      if (done) return;
      done = true;
      var list = threeReq || []; threeReq = null;
      for (var i = 0; i < list.length; i++) { try { list[i](); } catch (e) {} }
    }
    try {
      var el = D.createElement('script');
      el.src = '/assets/three.min.js';
      el.async = true;
      el.onload = fire;
      el.onerror = fire;
      D.head.appendChild(el);
      setTimeout(fire, 2600);   /* 느린 회선·오프라인 — 기다리지 않고 2D 로 연다 */
    } catch (e) { fire(); }
  }

  function boot() {
    loadThree(function () {
      try {
        P.run(root);
      } catch (e) {
        host.setAttribute('data-fail', '1');
        console.warn('sun3d', e);
      }
      syncTheme();
      watch();
    });
  }

  function syncTheme() {
    var t = D.documentElement.getAttribute('data-theme') || 'light';
    host.setAttribute('data-theme', t);
    if (window.SUN3D && window.SUN3D.setTheme) {
      try { window.SUN3D.setTheme(t); } catch (e) {}
    }
  }

  /* 앱 테마가 바뀌면 3D 장면도 다시 그린다 */
  try {
    new MutationObserver(syncTheme).observe(D.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  } catch (e) {}

  /* ── 화면에 보일 때마다 다시 그린다 (v303) ────────────────────────────
     예전에는 페이지 생애에 한 번(seen)만 다시 그렸다. 두 번째부터는 setVisible(true)
     만 불렀는데, 그것만으로는 '그릴 이유'가 생기지 않아 지난 화면이 그대로 남았고,
     그 사이 캔버스 버퍼가 바뀌었으면(전체화면·팬 재부착·주소창) 하얀 화면이 굳었다. */
  var pokeT = 0, seen = false;
  function poke(delay) {
    clearTimeout(pokeT);
    pokeT = setTimeout(function () {
      try { window.SUN3D && window.SUN3D.setVisible && window.SUN3D.setVisible(true); } catch (e) {}
      repaintSafe();
    }, delay === undefined ? 60 : delay);
  }

  function watch() {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (ents) {
        for (var i = 0; i < ents.length; i++) {
          var e = ents[i];
          var on = e.isIntersecting && e.intersectionRatio > 0;
          /* 전체화면 동안에는 host 가 오버레이 안으로 옮겨 다니며 잠깐 '밖'으로
             보고될 수 있다 — 그때는 끄지 않는다 */
          if (isFs) continue;
          try { window.SUN3D && window.SUN3D.setVisible && window.SUN3D.setVisible(on); } catch (err) {}
          if (on) { seen = true; poke(); }
        }
      }, { rootMargin: '120px' });
      io.observe(host);
    } else {
      setTimeout(function () { seen = true; poke(300); }, 300);
    }
    /* 탭 이동으로 display 가 바뀔 때 */
    var lastW = 0;
    setInterval(function () {
      if (isFs) return;
      var r = host.getBoundingClientRect();
      if (r.width > 0 && Math.abs(r.width - lastW) > 2) {
        lastW = r.width;
        poke(0);
      }
    }, 900);
    /* v303 — 마지막 안전망. 화면에 보이는데 캔버스가 비었거나 화면과 어긋났으면 다시 그린다.
       (판단은 엔진의 needsPaint 하나에만 맡긴다 — 여기서 픽셀을 읽지 않는다) */
    setInterval(function () {
      try {
        if (D.visibilityState === 'hidden') return;
        repair();
        var S = window.SUN3D;
        if (!S) return;
        if (S.revive && S.revive()) return;                 /* '안 보임'으로 굳은 것을 깨웠다 */
        if (S.needsPaint && S.needsPaint()) repaintSafe();
      } catch (e) {}
    }, 800);
  }

  /* ── 구조 되돌림 (v303) ──────────────────────────────────────────────
     '크게 보기' 상태와 실제 DOM 이 어긋나면(host 가 오버레이에 남았는데 닫힌 상태 등)
     버튼을 눌러도 화면이 뜨지 않는다. 감시가 800ms 마다 이 함수로 되돌린다. */
  var fsBusy = 0;
  function repair() {
    if (fsBusy) return;                     /* 여는/닫는 전환 중에는 건드리지 않는다 */
    try {
      if (isFs) {
        if (!ov.classList.contains('is-on')) ov.classList.add('is-on');
        if (host.parentNode !== ovBody) ovBody.appendChild(host);
        if (!host.classList.contains('s3-fs')) host.classList.add('s3-fs');
      } else {
        if (host.parentNode !== mount) {
          host.classList.remove('s3-fs');
          host.style.transition = ''; host.style.transform = ''; host.style.transformOrigin = '';
          if (slot.parentNode) slot.parentNode.removeChild(slot);
          mount.appendChild(host);
          D.body.style.overflow = bodyOverflow0 || '';
          D.body.classList.remove('s3-fs-lock');
          ov.classList.remove('is-on'); ov.style.opacity = ''; ov.style.transition = '';
          try { window.scrollTo(0, scroll0 || 0); } catch (e) {}
        } else if (ov.classList.contains('is-on')) {
          ov.classList.remove('is-on'); ov.style.opacity = ''; ov.style.transition = '';
          D.body.style.overflow = bodyOverflow0 || '';
          D.body.classList.remove('s3-fs-lock');
        }
      }
    } catch (e) {}
  }

  /* ── 전체화면 ─────────────────────────────────────────────── */
  var ov = D.createElement('div');
  ov.className = 's3-overlay';
  ov.id = 'sun3dOverlay';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-label', '3D 일조량 크게 보기');
  ov.innerHTML = '<div class="s3-ov-bar">'
    + '<b id="sun3dFsTitle">3D 일조량 체감</b>'
    + '<span class="s3-ov-hint">동 배지를 눌러 세대까지</span>'
    + '<button type="button" class="s3-ov-more" data-s3-sheet aria-label="동·층·일조 자세히 열기">동·층</button>'
    + '<button type="button" class="s3-ov-help" data-s3-guide aria-label="사용법 보기">?</button>'
    + '<button type="button" class="s3-ov-x" data-s3-full aria-label="닫기">'
    + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'
    + '</div><div class="s3-ov-body"></div>';
  D.body.appendChild(ov);
  var ovBody = ov.querySelector('.s3-ov-body');

  /* ── v266 · 직방식 제스처 가이드 ─────────────────────────────
     전체화면을 처음 열 때 한 번만 보여 주고, 닫으면 localStorage 에 기억한다.
     상단 바의 `?` 로 언제든 다시 볼 수 있다. */
  var GUIDE_KEY = 'sg5_sun3d_guide_v266';
  var guideOn = false, guideIdx = 0, guideSeen = false;
  try { guideSeen = localStorage.getItem(GUIDE_KEY) === '1'; } catch (e) {}

  var GS = [
    { t: '한 손가락으로 돌리기',
      s: '단지를 잡고 끌면 위에서 빌 돌려 볼 수 있어요. 위아래로 끌면 더 높이/낮게 볼 수 있습니다.',
      art: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M30 76c-8-8-13-19-13-31a43 43 0 0 1 11-28"/><path d="M20 44l3-14 14 3"/><path d="M90 70c7 9 11 20 11 31a43 43 0 0 1-11 26" opacity=".45"/><rect x="47" y="42" width="26" height="42" rx="3"/><path d="M47 54h26M47 66h26M47 78h26" opacity=".6"/><path d="M60 30v-8"/><circle cx="60" cy="20" r="3.4"/></svg>' },
    { t: '두 손가락으로 확대·이동',
      s: '벌리면 확대, 오므리면 축소. 두 손가락으로 밀면 화면이 움직여요.',
      art: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M44 44L24 24M24 40V24h16"/><path d="M76 76l20 20M100 80v20H80"/><circle cx="50" cy="50" r="4"/><circle cx="70" cy="70" r="4"/><path d="M76 44l20-20M96 40V24H80" opacity=".45"/><path d="M44 76L24 96M24 80v16h16" opacity=".45"/></svg>' },
    { t: '동 배지를 눌러 세대 진입',
      s: '동 배지를 한 번 누르면 그 동이 선택되고, 한 번 더 누르면 창가(세대)로 들어가요.',
      art: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><rect x="26" y="34" width="68" height="26" rx="13"/><text x="60" y="52" font-size="13" font-weight="800" text-anchor="middle" fill="currentColor" stroke="none" font-family="-apple-system,system-ui,sans-serif">104동</text><path d="M60 66v10"/><path d="M52 84c0-4.4 3.6-8 8-8s8 3.6 8 8-3.6 8-8 8-8-3.6-8-8Z"/><path d="M60 92v8"/><path d="M50 100h20" opacity=".55"/></svg>' }
  ];

  var guide = D.createElement('div');
  guide.className = 's3-guide';
  guide.id = 'sun3dGuide';
  guide.setAttribute('aria-hidden', 'true');
  guide.innerHTML = '<div class="s3-g-wrap">'
    + '<div class="s3-g-art" id="sun3dGArt"></div>'
    + '<b id="sun3dGTitle"></b>'
    + '<p id="sun3dGSub"></p>'
    + '<div class="s3-g-dots" id="sun3dGDots"></div>'
    + '<div class="s3-g-row">'
    + '<button type="button" class="s3-g-skip" data-s3-gskip>건너뛰기</button>'
    + '<button type="button" class="s3-g-next" data-s3-gnext>다음</button>'
    + '</div></div>';
  ovBody.appendChild(guide);

  var gArt = guide.querySelector('#sun3dGArt'), gT = guide.querySelector('#sun3dGTitle'),
      gS = guide.querySelector('#sun3dGSub'), gDots = guide.querySelector('#sun3dGDots'),
      gNext = guide.querySelector('[data-s3-gnext]'), gSkip = guide.querySelector('[data-s3-gskip]');

  function gRender() {
    var it = GS[guideIdx];
    gArt.innerHTML = it.art;
    gT.textContent = it.t;
    gS.textContent = it.s;
    var h = '';
    for (var i = 0; i < GS.length; i++) h += '<i' + (i === guideIdx ? ' class="on"' : '') + '></i>';
    gDots.innerHTML = h;
    gNext.textContent = guideIdx === GS.length - 1 ? '시작하기' : '다음';
    gSkip.style.visibility = guideIdx === GS.length - 1 ? 'hidden' : 'visible';
  }
  function showGuide(force) {
    if (!force && guideSeen) return;
    guideIdx = 0; gRender();
    guideOn = true;
    guide.classList.add('is-on');
    guide.setAttribute('aria-hidden', 'false');
  }
  function hideGuide(remember) {
    guideOn = false;
    guide.classList.remove('is-on');
    guide.setAttribute('aria-hidden', 'true');
    if (remember) { guideSeen = true; try { localStorage.setItem(GUIDE_KEY, '1'); } catch (e) {} }
  }
  guide.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-s3-gnext]')) {
      e.stopPropagation();
      if (guideIdx < GS.length - 1) { guideIdx++; gRender(); } else hideGuide(true);
      return;
    }
    if (t.closest('[data-s3-gskip]')) { e.stopPropagation(); hideGuide(true); return; }
    if (!t.closest('.s3-g-wrap')) hideGuide(true);
  });

  /* 전체화면 동안 카드 자리를 지켜 주는 빈 슬롯 */
  var slot = D.createElement('div');
  slot.className = 's3-slot';
  slot.setAttribute('aria-hidden', 'true');

  var isFs = false, scroll0 = 0, bodyOverflow0 = '', gen = 0;

  function reduce() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  function setFs(on, opts) {
    if (on === isFs) { repair(); return; }
    opts = opts || {};
    isFs = on;
    var my = ++gen;
    fsBusy++; clearTimeout(setFs.__t); setFs.__t = setTimeout(function () { fsBusy = 0; }, 620);

    if (on) {
      closeSheet();
      scroll0 = window.pageYOffset || D.documentElement.scrollTop || 0;
      var r0 = host.getBoundingClientRect();
      slot.style.height = Math.round(Math.max(120, r0.height)) + 'px';
      if (!slot.parentNode) mount.appendChild(slot);

      ovBody.appendChild(host);
      host.classList.add('s3-fs');
      ov.classList.add('is-on');
      bodyOverflow0 = D.body.style.overflow;
      D.body.style.overflow = 'hidden';
      D.body.classList.add('s3-fs-lock');

      /* 카드 자리에서 화면으로 떠오르는 느낌 (FLIP) */
      var r1 = host.getBoundingClientRect();
      if (!reduce() && r1.width) {
        var ox = ((r0.left + r0.width / 2) - r1.left) / r1.width * 100;
        var oy = ((r0.top + r0.height / 2) - r1.top) / r1.height * 100;
        host.style.transformOrigin = ox + '% ' + oy + '%';
        host.style.transition = 'none';
        host.style.transform = 'scale(.94)';
        ov.style.transition = 'none';
        ov.style.opacity = '0';
        // 다음 프레임에 애니메이션
        void host.offsetHeight;
        requestAnimationFrame(function () {
          host.style.transition = 'transform .34s cubic-bezier(.32,.72,0,1)';
          host.style.transform = 'none';
          ov.style.transition = 'opacity .22s ease';
          ov.style.opacity = '1';
        });
      }
      /* v266 — 첫 진입 가이드 (FLIP 이 끝난 뒤) */
      setTimeout(function () { if (isFs) showGuide(false); }, 420);
    } else {
      closeSheet();
      hideGuide(false);
      if (!opts.instant && !reduce()) {
        ov.style.transition = 'opacity .2s ease';
        ov.style.opacity = '0';
        host.style.transition = 'transform .24s cubic-bezier(.4,0,.6,1)';
        host.style.transform = 'scale(.96)';
      }
      var finish = function () {
        if (my !== gen) return;
        host.classList.remove('s3-fs');
        host.style.transition = '';
        host.style.transform = '';
        host.style.transformOrigin = '';
        ov.classList.remove('is-on');
        ov.style.transition = '';
        ov.style.opacity = '';
        mount.appendChild(host);
        if (slot.parentNode) slot.parentNode.removeChild(slot);
        D.body.style.overflow = bodyOverflow0;
        D.body.classList.remove('s3-fs-lock');
        try { window.scrollTo(0, scroll0); } catch (e) {}
        try { window.SUN3D && window.SUN3D.resized && window.SUN3D.resized(); } catch (e) {}
        /* 늦게 줄어든/늘어난 레이아웃(이미지·폰트)에 밀리지 않게 한 번 더 */
        setTimeout(function () { try { window.scrollTo(0, scroll0); } catch (e) {} }, 70);
      };
      if (opts.instant || reduce()) finish();
      else setTimeout(finish, 210);
    }

    /* v273 — 전환 직후 여러 시점에 다시 재고 그린다.
       캔버스 버퍼가 0/1px 로 잡히거나(빈 화면), FLIP 스케일이 끝난 뒤 버퍼·화면 크기가
       어긋나 흐려지는 것을 함께 막는다. 마지막에 한 색짜리 캔버스인지 보고 한 번 더 그린다. */
    if (on) {
      /* v303 — 전환 모션이 끝나는 지점(≈340ms)·그 뒤 늦게 줄어든 레이아웃까지 다시 본다 */
      [0, 50, 150, 350, 600, 900, 1400].forEach(function (ms) {
        setTimeout(function () { if (isFs) repaintSafe(); }, ms);
      });
    } else {
      [90, 260, 700, 1200].forEach(function (ms) {
        setTimeout(function () { if (!isFs) repaintSafe(); }, ms);
      });
    }
  }

  /* 크기·구도·한 프레임을 다시 보장한다. 실패하거나 캔버스가 비어 있으면 한 번 더. */
  function repaintSafe(tries) {
    /* v292 — 전환 모션 중에는 다시 그리지 않고, 모션이 끝난 뒤 한 번만 부른다.
       repaint 는 장면 전체를 다시 그리고 캔버스 전체 getImageData 로 빈 화면까지
       검사한다 — 전환 첫 프레임과 겹치면 그 프레임이 통째로 사라진다. */
    if (window.SG5V292 && SG5V292.hold && SG5V292.hold()) {
      if (SG5V292.defer) SG5V292.defer(function () { repaintSafe(tries); });
      return;
    }
    tries = tries || 0;
    var ok = false;
    try { ok = !!(window.SUN3D && window.SUN3D.repaint && window.SUN3D.repaint()); } catch (e) {}
    try { window.SUN3D && window.SUN3D.syncDock && window.SUN3D.syncDock(); } catch (e) {}
    var blank = false;
    try { blank = !!(window.SUN3D && window.SUN3D.blank && window.SUN3D.blank()); } catch (e) {}
    if ((!ok || blank) && tries < 4) {
      setTimeout(function () { repaintSafe(tries + 1); }, 90);
    }
  }

  function closeSheet() {
    try { if (window.SUN3D && window.SUN3D.setSheet) window.SUN3D.setSheet(false); } catch (e) {}
    /* v268 — 6구역 시트 상태도 함께 되돌린다 */
    if (root) { try { root.host.classList.remove('unit-open', 'z6-open', 'z6-inline'); } catch (e) {} }
  }

  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-s3-guide]')) {
      e.preventDefault();
      e.stopPropagation();
      if (guideOn) hideGuide(true); else showGuide(true);
      return;
    }
    if (t.closest('[data-s3-sheet]')) {
      e.preventDefault();
      e.stopPropagation();
      try { window.SUN3D && window.SUN3D.setSheet && window.SUN3D.setSheet(true); } catch (err) {}
      return;
    }
    if (t.closest('[data-s3-full]')) {
      e.preventDefault();
      e.stopPropagation();
      setFs(!isFs);
    }
  }, true);

  D.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (guideOn) { hideGuide(true); return; }
    if (isFs) setFs(false);
  });

  /* 방향 전환·창 크기 */
  window.addEventListener('resize', function () {
    repaintSafe();
    setTimeout(function () { repaintSafe(); }, 240);
  });
  window.addEventListener('orientationchange', function () {
    setTimeout(function () { repaintSafe(); }, 260);
    setTimeout(function () { repaintSafe(); }, 720);
  });
  /* v303 — 앱으로 돌아왔을 때·팬이 다시 붙었을 때·뒤로가기 캐시에서 복원됐을 때 */
  ['pageshow', 'focus'].forEach(function (ev) {
    window.addEventListener(ev, function () { setTimeout(function () { repaintSafe(); }, 80); });
  });
  D.addEventListener('visibilitychange', function () {
    if (D.visibilityState !== 'visible') return;
    setTimeout(function () { repaintSafe(); }, 120);
    setTimeout(function () { repaintSafe(); }, 600);
  });
  D.addEventListener('sg5:mounted', function () {
    setTimeout(function () { repaintSafe(); }, 60);
    setTimeout(function () { repaintSafe(); }, 420);
  });

  var CSS = `
.s3-host{display:block;margin-top:10px}
.s3-host[data-fail]{opacity:.6}
.s3-bar{display:flex;align-items:center;gap:8px;margin:0 0 2px;flex-wrap:wrap}
.s3-bar .s3-badge{font-size:10.5px;font-weight:800;color:#0A84FF;background:rgba(10,132,255,.1);
  padding:4px 9px;border-radius:999px;letter-spacing:-.01em}
.s3-bar .s3-full-btn{margin-left:auto;border:.5px solid rgba(60,60,67,.16);background:#fff;color:#3C4149;
  font:inherit;font-size:11px;font-weight:800;letter-spacing:-.02em;padding:6px 11px;border-radius:999px;
  display:inline-flex;align-items:center;gap:4px;cursor:pointer;white-space:nowrap;flex:0 0 auto}
:root[data-theme="dark"] .s3-bar .s3-full-btn{background:#1C1C1E;color:#E6E8EC;border-color:rgba(255,255,255,.16)}
.s3-bar .s3-full-btn svg{width:12px;height:12px}
.s3-bar .s3-full-btn:active{transform:scale(.96)}
.s3-slot{display:block}

/* 전체화면 */
.s3-overlay{position:fixed;inset:0;z-index:2147483200;display:none;background:#EFEFF3;
  padding:calc(4px + env(safe-area-inset-top)) 8px calc(6px + env(safe-area-inset-bottom))}
:root[data-theme="dark"] .s3-overlay{background:#000}
.s3-overlay.is-on{display:flex;flex-direction:column;gap:4px}
.s3-ov-bar{display:flex;align-items:center;gap:8px;height:40px;flex:none;padding:0 4px 0 6px}
.s3-ov-bar b{font-size:14px;font-weight:800;letter-spacing:-.03em;flex:none}
.s3-ov-bar .s3-ov-hint{flex:1 1 auto;min-width:0;font-size:10px;font-weight:700;color:#8A909B;
  letter-spacing:-.01em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.s3-ov-bar .s3-ov-x{margin-left:auto;width:34px;height:34px;border-radius:50%;border:0;
  background:rgba(118,118,128,.14);color:inherit;display:grid;place-items:center;cursor:pointer;flex:none}
.s3-ov-bar .s3-ov-x svg{width:16px;height:16px}
.s3-ov-body{flex:1 1 auto;min-height:0;position:relative;overflow:hidden;border-radius:20px;
  background:#EFEFF3;touch-action:pan-y;overscroll-behavior:contain}
:root[data-theme="dark"] .s3-ov-body{background:#000}
.s3-ov-body .s3-host{margin:0;height:100%;border-radius:20px;overflow:hidden;will-change:transform}
.s3-ov-bar .s3-ov-help{margin-left:auto;width:30px;height:30px;border-radius:50%;border:0;
  background:rgba(118,118,128,.14);color:inherit;font:800 13px/1 -apple-system,system-ui,sans-serif;
  display:grid;place-items:center;cursor:pointer;flex:none}
.s3-ov-bar .s3-ov-help:active{transform:scale(.94)}
.s3-ov-bar .s3-ov-more{flex:none;height:26px;padding:0 9px;border:.5px solid rgba(60,60,67,.16);
  border-radius:999px;background:rgba(118,118,128,.12);color:inherit;font:800 10.5px/1 -apple-system,system-ui,sans-serif;
  letter-spacing:-.02em;cursor:pointer;white-space:nowrap}
:root[data-theme="dark"] .s3-ov-bar .s3-ov-more{border-color:rgba(255,255,255,.16);background:rgba(255,255,255,.12)}
.s3-ov-bar .s3-ov-more:active{transform:scale(.95)}
.s3-ov-bar .s3-ov-x{margin-left:6px}

/* v266 — 전체화면 첫 진입 제스처 가이드 */
.s3-guide{position:absolute;inset:0;z-index:9;display:none;align-items:center;justify-content:center;
  padding:22px;background:rgba(10,12,18,.62);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);
  opacity:0;transition:opacity .26s ease;border-radius:20px}
.s3-guide.is-on{display:flex;opacity:1}
.s3-g-wrap{width:100%;max-width:300px;text-align:center;color:#fff;
  transform:translateY(8px);transition:transform .32s cubic-bezier(.32,.72,0,1)}
.s3-guide.is-on .s3-g-wrap{transform:none}
.s3-g-art{width:88px;height:88px;margin:0 auto 14px;color:#fff;opacity:.95}
.s3-g-art svg{width:100%;height:100%}
.s3-g-wrap b{display:block;font-size:17px;font-weight:800;letter-spacing:-.03em}
.s3-g-wrap p{margin:7px 0 0;font-size:12px;line-height:1.5;color:rgba(255,255,255,.72);
  letter-spacing:-.01em;word-break:keep-all}
.s3-g-dots{display:flex;gap:6px;justify-content:center;margin:16px 0 15px}
.s3-g-dots i{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.30);transition:background .2s}
.s3-g-dots i.on{background:#fff}
.s3-g-row{display:flex;gap:8px}
.s3-g-row button{flex:1 1 0;border:0;border-radius:13px;padding:11px 0;font:inherit;font-size:13px;
  font-weight:800;letter-spacing:-.02em;cursor:pointer}
.s3-g-row button:active{transform:scale(.98)}
.s3-g-skip{background:rgba(255,255,255,.14);color:#fff}
.s3-g-next{background:#fff;color:#0B0B0F}
@media (max-width:360px){ .s3-g-art{width:72px;height:72px;margin-bottom:10px} .s3-g-wrap p{font-size:11.5px} }
@media (prefers-reduced-motion: reduce){ .s3-guide,.s3-g-wrap{transition:none!important} }

.s3-fail{font-size:12px;font-weight:700;color:#8A909B;padding:14px;text-align:center}
/* 뒤 화면이 흔들리지 않게 — touch-action 은 시트 스크롤까지 막으므로 걸지 않는다 */
body.s3-fs-lock{overscroll-behavior:none}
/* v259 — v250 목차 바가 '아주 크게' 360px 화면에서 4px 넘치던 것(이전부터 있던 것) */
@media (max-width:400px){
  .rv-pane.is-active .v250-nav{margin-left:0;margin-right:0}
}
@media (prefers-reduced-motion: reduce){
  .s3-overlay,.s3-ov-body .s3-host{transition:none!important}
}
`;
  var s2 = D.createElement('style');
  s2.id = 'sg5Sun3dCss';
  s2.textContent = CSS;
  D.head.appendChild(s2);

  /* 폰트·문맥이 준비된 뒤에 부팅 */
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);

  window.sg5Sun3d = {
    open: function () { setFs(true); },
    close: function () { setFs(false); },
    isOpen: function () { return isFs; },
    root: function () { return root; }
  };
})();
