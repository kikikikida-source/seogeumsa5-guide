/* ══════════════════════════════════════════════════════════════════════════
   서금사5구역 · 3D 일조량 — WebGL(Three.js) GPU 엔진 v317
   ─────────────────────────────────────────────────────────────────────────
   v317 (2026-12-12 사용자 제보 3건 + 직방 3D 수준 디테일)
     · 창가/시점 칩(.ctlbar)이 눌리지 않던 문제: v306 이 #cv 에 준 z-index:1 이
       칩(z-index:auto)을 캔버스 아래로 깔았다. 캔버스는 z-index:0, 칩·줌·나침반은 4~6.
     · 창가 마루 햇살: 단색 판(additive) → 버텍스 페이드 셰이더. 창에서 멀어질수록
       부드럽게 옅어지고, 멀리언(창틀) 자리는 소프트 그림자 띠로 남는다. 마루 결도 비친다.
     · 학교 운동장: 12m 격자(patchInto)로 쪼개 경사면에서 지글거리던 것을 한 장의
       평평한 트랙/잔디/라인 3단 판으로 바꿨다(지형과의 틈은 스커트로 막는다).
     · 직방 수준 디테일: 계절 수목(봄 벚꽃·여름 녹음·가을 단풍·겨울 상록/낙엽),
       정자·놀이터 기구, 저층부 석재 기단(1~3층)과 상층 밝은 입면의 톤 분리,
       창밖 베란다 타일·난간, 하늘의 시간대별 해 궤적 라벨(07·09·12·15·17시).
   ─────────────────────────────────────────────────────────────────────────
   v307 (원본)
   v305까지의 Canvas 2D 렌더러를 GPU 3D로 바꾼다. 데이터·일조 계산·UI는
   원본(sample-sun3d-v3.html) 것을 그대로 넘겨받아 쓴다.

   v308 (2026-12-12 00:05 사용자 "3D는 계속 버벅거리고 깜빡거리고 해상도는 낮아지고 …
         차라리 움직이는 차량을 없애면 어떨까?") — 차량 제거 · 깜빡임 0 · 해상도 복원
     · 움직이는 차량(InstancedMesh 3장·updateCars)과 신호등 위상 갱신(updateSignals)을 걷었다.
       도로·보도·횡단보도·회전교차로·신호등 폴대·가로등은 그대로 선다(정적 배경).
       장면에 움직이는 것이 없으므로 정지 상태에서는 render 자체를 부르지 않는다(0fps 유휴).
     · 해상도: GPU 버퍼 1.75 → Math.min(DPR, 2.5), 그림자 1024² → 1536²(창가 1024²), PCF 유지.
       MSAA 는 DPR 1.5 미만(일반 모니터)에서만 — 폰은 DPR 2.5 자체가 계단을 지운다.
   v307 (2026-12-11 22:12 사용자 제보 "버벅대네?! 막 팅기기도 하고") — 팅김·버벅임 근본 해법
     · VRAM/필레이트: MSAA 끔(폰), 그림자 2048²·PCFSoft → 1024²·PCF, 삼각형 21.7만 → 10만 이하.
       주변동 벽은 아래면을 뺀 5면(12→10 삼각형), 지붕은 판 1장(12→2), 수목 왕관 20→8면.
       우리 동 층 띠는 층마다 한 장(2×층수) 대신 한 장에 텍스처를 층수만큼 반복(2)으로.
     · preserveDrawingBuffer — 건너뛴 프레임에도 지난 화면이 남는다(정지 시 재렌더 불필요).
     · 컨텍스트 상실 시 스스로 '잃음'을 알려 앱이 Canvas 2D 로 내려앉게 한다(state()).

   · 지형: SRTM 30m 격자를 72×72 메쉬로 올리고 등고선(같은 CONTOURS 자료)을 얹는다.
   · 건물: 우리 26개동(49윙)·6구역 20동은 동별 병합 메쉬, 주변 4,234동은
     InstancedMesh, 수목 1,469그루도 InstancedMesh — 프레임마다 JS 루프를 돌지 않는다.
   · 태양: DirectionalLight + PCFSoftShadowMap. 해가 움직일 때만 그림자 지도를 다시 그린다.
   · 차량: v308 에서 걷었다(정적 배경만 남긴다).
   · 창가: 방(벽·바닥·천장·창틀)을 3D 메쉬로 세우고, 좁힌 그림자 카메라로 창을 통해
     들어오는 햇빛 웅덩이를 실제 그림자로 만든다.

   window.__SG5_GPU_ENGINE(M) → 엔진 객체
   M = { THREE, canvas, data, hgt, groundAt, sunVec, floorH, roofH }
   ══════════════════════════════════════════════════════════════════════════ */
window.__SG5_GPU_ENGINE = function (M) {
  /* v313 (2026-12-12) — 사용자 제보 3건
     ① "그림자가 안 보여" — v311 이 빗살무늬를 잡으려고 normalBias 를 2.8m(!)까지 올려
        건물·바닥 그림자가 밀려 사라졌다. 이제 앞면 컬링(shadowSide=BackSide)으로 자가
        음영을 원천에서 없애고 bias·normalBias 를 0.0002·0.3 수준으로 되돌린다.
     ② "직방처럼 천천히 움직이는 형태" — 자동 회전(샘플 쪽 S.auto)을 기본 ON.
     ③ "3D 허공에 떠 있는 건물 조각" — 지면을 surfY() 하나로 통일. 지형 격자 밖은
        가장자리 높이 그대로 1,200m 평탄(주변 건물 반경)으로 이어 붙여, 주변동이
        전부 제 지면 위에 선다. */
  var THREE = M.THREE;
  if (!THREE) return { ok: false, reason: 'no-three' };
  var D = M.data;
  var canvas = M.canvas;

  /* v307 — 폰(기기 DPR 2 이상)은 MSAA 를 끈다. DPR 1.75 로 그리면 계단이 눈에 띄지 않고,
     4× MSAA 버퍼(가장 큰 VRAM 소모)를 통째로 아낀다. 일반 모니터(DPR 1)만 MSAA. */
  var AA = (window.devicePixelRatio || 1) < 1.5;
  /* 검증용 스위치 — window.__SG5_PRESERVE=false 면 preserveDrawingBuffer 를 끈다 */
  var PD = (window.__SG5_PRESERVE !== false);
  var renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas, antialias: AA, alpha: false,
      powerPreference: 'default', stencil: false,
      /* v307 — 건너뛴 프레임에도 지난 화면이 남는다(정지·창가에서 매 프레임 다시 그리지 않는다) */
      preserveDrawingBuffer: PD
    });
  } catch (e) { return { ok: false, reason: 'no-webgl' }; }
  if (!renderer || !renderer.getContext()) return { ok: false, reason: 'no-gl' };

  renderer.setClearColor(0xbfd8ef, 1);
  renderer.shadowMap.enabled = true;
  /* v308 — 차량·상시 재렌더가 사라져 여유가 생겼다. 그림자 지도를 1024² → 1536² 로 올린다
     (PCF 4-tap 유지 · VRAM 약 9.4MB). 그림자는 해가 움직일 때만 다시 그린다. */
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;      /* 해가 움직일 때만 다시 그린다 */
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.physicallyCorrectLights = false;

  var scene = new THREE.Scene();
  scene.matrixWorldAutoUpdate = true;
  var camera = new THREE.PerspectiveCamera(45, 1, 0.35, 6000);
  camera.matrixAutoUpdate = true;

  /* ── 기본 조명 ─────────────────────────────────────────────── */
  var hemi = new THREE.HemisphereLight(0xdfeaf7, 0x8d9484, 0.52);
  scene.add(hemi);
  var amb = new THREE.AmbientLight(0xffffff, 0.10);
  scene.add(amb);
  var sun = new THREE.DirectionalLight(0xfff2dc, 0.95);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.bias = -0.00035;      /* v313 — v311 의 -0.0006 은 그림자를 해 쪽으로 밀었다 */
  sun.shadow.normalBias = 0.28;    /* v313 — v311 은 1.6m(멀리선 2.8m). 0.28m 로 되돌린다 */
  var sc = sun.shadow.camera;
  sc.left = -900; sc.right = 900; sc.top = 900; sc.bottom = -900;
  sc.near = 1; sc.far = 3600;
  scene.add(sun);
  scene.add(sun.target);

  /* ── 하늘 (그라데이션 + 해 번짐) ───────────────────────────── */
  var skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      cTop: { value: new THREE.Color(0x76ace8) },
      cMid: { value: new THREE.Color(0x9ec7f1) },
      cHor: { value: new THREE.Color(0xcbe0f4) },
      sunDir: { value: new THREE.Vector3(0, 1, 0) },
      sunCol: { value: new THREE.Color(0xffd9a0) },
      sunAmt: { value: 0.0 }
    },
    vertexShader:
      'varying vec3 vDir;\n' +
      'void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader:
      'uniform vec3 cTop, cMid, cHor, sunCol; uniform vec3 sunDir; uniform float sunAmt; varying vec3 vDir;\n' +
      'void main(){\n' +
      '  vec3 d = normalize(vDir);\n' +
      '  float h = clamp(d.y, -1.0, 1.0);\n' +
      '  vec3 c = mix(cHor, cMid, smoothstep(-0.02, 0.14, h));\n' +
      '  c = mix(c, cTop, smoothstep(0.06, 0.42, h));\n' +
      '  float sd = max(dot(d, normalize(sunDir)), 0.0);\n' +
      '  c += sunCol * (pow(sd, 90.0) * 1.25 + pow(sd, 9.0) * 0.34 + pow(sd, 2.5) * 0.07) * sunAmt;\n' +
      '  gl_FragColor = vec4(pow(clamp(c, 0.0, 1.0), vec3(0.4545)), 1.0);\n' +
      '}'
  });
  var skyDome = new THREE.Mesh(new THREE.SphereGeometry(9000, 28, 16), skyMat);
  skyDome.frustumCulled = false;
  skyDome.renderOrder = -10;
  scene.add(skyDome);
  scene.fog = new THREE.Fog(0xcfe0f0, 620, 3200);

  /* 해 원반(창가·단지 공통) */
  var sunDisc = new THREE.Mesh(
    new THREE.CircleGeometry(58, 24),
    new THREE.MeshBasicMaterial({ color: 0xffe6b8, transparent: true, opacity: 0.95, depthWrite: false, fog: false })
  );
  sunDisc.frustumCulled = false; sunDisc.renderOrder = -9;
  scene.add(sunDisc);

  var V3 = new THREE.Vector3();
  var dummy = new THREE.Object3D();
  var tmpC = new THREE.Color();

  function C(rgb, k) {
    k = (k === undefined ? 1 : k);
    return new THREE.Color(cl(rgb[0] * k) / 255, cl(rgb[1] * k) / 255, cl(rgb[2] * k) / 255);
  }
  function cl(v) { return v < 0 ? 0 : (v > 255 ? 255 : v); }
  function nrm(rgb) { return [cl(rgb[0]) / 255, cl(rgb[1]) / 255, cl(rgb[2]) / 255]; }
  /* 앨버도는 sRGB 로 적고 조명은 linear 로 계산한다 — 그대로 넣으면 하얗게 타 버린다 */
  /* 색은 0~1(정규화)과 0~255 어느 쪽으로도 들어온다 — 한 함수에서 받아 linear 로 바꾼다 */
  function linAny(c) {
    var k = (c[0] > 1.01 || c[1] > 1.01 || c[2] > 1.01) ? 1 / 255 : 1;
    function q(v) { v = v * k; v = v < 0 ? 0 : (v > 1 ? 1 : v); return Math.pow(v, 2.2); }
    return [q(c[0]), q(c[1]), q(c[2])];
  }
  var lin = linAny, linN = linAny;
  function matCol(hex) { return new THREE.Color(hex).convertSRGBToLinear(); }
  /* InstancedMesh 의 instanceColor 는 material.vertexColors 가 켜져 있어야 곱해진다.
     정점 색을 흰색으로 깔아 두면 instanceColor 만으로 색이 정해진다. */
  function whiteColors(geo) {
    var n = geo.attributes.position.count, arr = new Float32Array(n * 3);
    for (var i = 0; i < arr.length; i++) arr[i] = 1;
    geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    return geo;
  }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

  /* ══ 지오메트리 빌더 ══════════════════════════════════════════ */
  function GB() { this.p = []; this.c = []; this.uv = []; this.i = []; this.n = 0; }
  GB.prototype.v = function (x, y, z, col, u, v) {
    this.p.push(x, y, z);
    var q = linN(col);
    this.c.push(q[0], q[1], q[2]);
    this.uv.push(u || 0, v || 0);
    return this.n++;
  };
  GB.prototype.quad = function (a, b, c, d, col, uv) {
    var i0 = this.v(a[0], a[1], a[2], col, uv ? uv[0] : 0, uv ? uv[1] : 0);
    var i1 = this.v(b[0], b[1], b[2], col, uv ? uv[2] : 1, uv ? uv[1] : 0);
    var i2 = this.v(c[0], c[1], c[2], col, uv ? uv[2] : 1, uv ? uv[3] : 1);
    var i3 = this.v(d[0], d[1], d[2], col, uv ? uv[0] : 0, uv ? uv[3] : 1);
    this.i.push(i0, i1, i2, i0, i2, i3);
  };
  GB.prototype.tri = function (a, b, c, col) {
    var i0 = this.v(a[0], a[1], a[2], col), i1 = this.v(b[0], b[1], b[2], col), i2 = this.v(c[0], c[1], c[2], col);
    this.i.push(i0, i1, i2);
  };
  GB.prototype.geo = function () {
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(this.i), 1));
    g.computeVertexNormals();
    return g;
  };
  GB.prototype.mesh = function (mat, shadow) {
    if (!this.i.length) return null;
    var m = new THREE.Mesh(this.geo(), mat);
    if (shadow !== false) { m.castShadow = true; m.receiveShadow = true; }
    return m;
  };

  /* ══ 창호 텍스처 (한 칸 = 한 층 × 3.2m) ═════════════════════ */
  function facadeTexture() {
    /* 한 칸 = 2개 층 × 2개 베이(6m). 창은 밝은 유리 + 얇은 흰 창틀, 벽은 따뜻한 회백색.
       거리에서 반복될 때 검은 줄무늬(모아레)가 생기지 않도록 대비를 낮게 잡는다. */
    var S = 256, c = document.createElement('canvas');
    c.width = S; c.height = S;
    var x = c.getContext('2d');
    /* v311 — 128² → 256². 벽 바탕에 옅은 세로 결(피니시)을 넣어 단색 판처럼 보이지 않게. */
    x.fillStyle = '#f6f3ec'; x.fillRect(0, 0, S, S);
    for (var gx = 0; gx < 8; gx++) {
      x.fillStyle = (gx % 2) ? 'rgba(255,255,255,0.34)' : 'rgba(222,218,208,0.26)';
      x.fillRect(S * gx / 8, 0, S / 16, S);
    }
    /* 층 슬래브 두 줄 — 위쪽은 그늘, 아래는 하이라이트(층 경계를 또렷하게) */
    x.fillStyle = '#d6d2c9'; x.fillRect(0, S * 0.45, S, S * 0.055);
    x.fillStyle = 'rgba(255,255,255,0.75)'; x.fillRect(0, S * 0.505, S, S * 0.012);
    x.fillStyle = '#dcd9d1'; x.fillRect(0, S * 0.95, S, S * 0.04);
    x.fillStyle = 'rgba(255,255,255,0.6)'; x.fillRect(0, S * 0.99, S, S * 0.008);
    /* 베이 두 개 × 층 두 개 = 창 네 짝 */
    for (var fy = 0; fy < 2; fy++) {
      for (var fx = 0; fx < 2; fx++) {
        var wx = S * (0.06 + fx * 0.5), ww = S * 0.40;
        var wy = S * (0.06 + fy * 0.5), wh = S * 0.34;
        /* 유리 — 위에서 아래로 밝아지는 하늘 반사 + 좌우 코너의 살짝 어두운 면 */
        var g = x.createLinearGradient(wx, wy, wx + ww * 0.35, wy + wh);
        g.addColorStop(0, '#dfeaf4');
        g.addColorStop(0.45, '#b9cfe1');
        g.addColorStop(1, '#9fb9cf');
        x.fillStyle = g; x.fillRect(wx, wy, ww, wh);
        /* 대각 하이라이트 한 줄 — 유리가 판처럼 보이지 않게 */
        x.save();
        x.beginPath(); x.rect(wx, wy, ww, wh); x.clip();
        x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineWidth = 5;
        x.beginPath(); x.moveTo(wx - ww * 0.2, wy + wh); x.lineTo(wx + ww * 0.55, wy); x.stroke();
        x.restore();
        /* 창틀 — 두 겹(굵은 흰 테 + 얇은 그늘) */
        x.strokeStyle = 'rgba(255,255,255,0.95)'; x.lineWidth = 3.2;
        x.strokeRect(wx, wy, ww, wh);
        x.strokeStyle = 'rgba(120,132,144,0.20)'; x.lineWidth = 1;
        x.strokeRect(wx + 1.9, wy + 1.9, ww - 3.8, wh - 3.8);
        /* 가운데 설주 + 가로 창대 */
        x.fillStyle = 'rgba(255,255,255,0.92)'; x.fillRect(wx + ww * 0.49, wy, 2.2, wh);
        x.fillStyle = 'rgba(255,255,255,0.55)'; x.fillRect(wx, wy + wh * 0.52, ww, 1.4);
        /* 발코니 파라펫 + 난간 살(3줄) */
        x.fillStyle = '#f2efe7'; x.fillRect(wx - 2, wy + wh, ww + 4, S * 0.042);
        x.fillStyle = 'rgba(150,148,142,0.30)'; x.fillRect(wx - 2, wy + wh + S * 0.040, ww + 4, 1.2);
        x.fillStyle = 'rgba(120,122,126,0.20)';
        for (var rl = 1; rl <= 3; rl++) x.fillRect(wx, wy + wh - rl * 3.4, ww, 1);
      }
    }
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    t.encoding = THREE.sRGBEncoding;
    return t;
  }
  var FACADE = facadeTexture();

  /* ══ v311 · 1층 기단(출입구 코어·상가) 텍스처 ═════════════════
     동마다 아래 4.2m 를 따로 덮는다. 유리 출입문 + 캐노피 + 석재 띠. */
  function podiumTexture() {
    /* v317 — 직방처럼 1~3층은 짙은 그레이 석재 기단. 512×256 한 장에 3개 층을 담고
       기단 높이(약 9.6m)에 그대로 맞춘다. 위층의 밝은 크림 입면과 톤이 갈린다. */
    var W = 512, H = 256, c = document.createElement('canvas');
    c.width = W; c.height = H;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#8b9098'); g.addColorStop(0.55, '#7b818a'); g.addColorStop(1, '#63686f');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    /* 석재 패널 3단 — 판 줄눈과 위/아래 그늘 */
    for (var f = 0; f < 3; f++) {
      var y0 = H * f / 3, hh = H / 3;
      x.fillStyle = 'rgba(255,255,255,0.13)'; x.fillRect(0, y0, W, 2);
      x.fillStyle = 'rgba(0,0,0,0.22)'; x.fillRect(0, y0 + hh - 2, W, 2);
      x.fillStyle = f === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
      x.fillRect(0, y0 + 2, W, hh - 4);
      for (var j = 1; j < 8; j++) {
        x.fillStyle = 'rgba(0,0,0,0.16)'; x.fillRect(W * j / 8 - 1, y0 + 3, 2, hh - 6);
        x.fillStyle = 'rgba(255,255,255,0.07)'; x.fillRect(W * j / 8 + 1, y0 + 3, 1, hh - 6);
      }
    }
    /* 1층 — 쇼윈도·출입구(짙은 유리)와 간판 띠 */
    x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(0, H * 0.655, W, 7);
    for (var d = 0; d < 3; d++) {
      var dx = W * (0.05 + d * 0.33), dw = W * 0.20;
      var gg = x.createLinearGradient(dx, H * 0.70, dx + dw, H);
      gg.addColorStop(0, 'rgba(46,58,68,0.92)'); gg.addColorStop(1, 'rgba(28,36,44,0.95)');
      x.fillStyle = gg; x.fillRect(dx, H * 0.70, dw, H * 0.28);
      x.fillStyle = 'rgba(255,255,255,0.22)'; x.fillRect(dx, H * 0.70, dw, 4);
      x.fillStyle = 'rgba(255,255,255,0.55)'; x.fillRect(dx + dw * 0.485, H * 0.70, 2, H * 0.28);
    }
    /* 2·3층 — 깊이 있는 창(이중 창틀) */
    for (var fy = 0; fy < 2; fy++) {
      for (var fx = 0; fx < 5; fx++) {
        var wx = W * (0.055 + fx * 0.19), ww = W * 0.115;
        var wy = H * (0.085 + fy * 0.315), wh = H * 0.175;
        x.fillStyle = 'rgba(24,32,40,0.30)'; x.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);
        var gw = x.createLinearGradient(wx, wy, wx + ww * 0.4, wy + wh);
        gw.addColorStop(0, 'rgba(126,150,170,0.85)'); gw.addColorStop(1, 'rgba(78,98,116,0.9)');
        x.fillStyle = gw; x.fillRect(wx, wy, ww, wh);
        x.strokeStyle = 'rgba(240,240,236,0.85)'; x.lineWidth = 2.4; x.strokeRect(wx, wy, ww, wh);
        x.fillStyle = 'rgba(240,240,236,0.8)'; x.fillRect(wx + ww / 2 - 1, wy, 2, wh);
      }
    }
    /* 맨 아래 그림자 띠 */
    x.fillStyle = 'rgba(20,22,26,0.35)'; x.fillRect(0, H - 5, W, 5);
    var t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
    t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    t.encoding = THREE.sRGBEncoding;
    return t;
  }
  var PODIUM = podiumTexture();
  var matPodium = new THREE.MeshLambertMaterial({ map: PODIUM, vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });

  /* ══ 재질 ════════════════════════════════════════════════════ */
  /* v311 — 층별 z-fighting 방지. 같은 자리에 겹치는 지형·대지·도로·차선을
     Y 오프셋과 polygonOffset 두 가지로 나눠, 경사면을 비스듬히 봐도 찢어지지 않는다. */
  var PO = { patch: [-1, -2], road: [-2, -4], line: [-4, -8], band: [-3, -6] };
  /* v313 — 그림자 패스에서 앞면을 컬링한다(뒷면으로 깊이를 기록). 닫힌 상자의
     앞·뒷면 실루엣은 빛 방향으로 같으므로 그림자 모양은 그대로면서, 자기 면이
     제 그림자를 받는 빗살무늬(Shadow acne)가 원천에서 사라진다. bias 를 키울 필요가 없다. */
  var matWall = new THREE.MeshLambertMaterial({ map: FACADE, vertexColors: true, shadowSide: THREE.BackSide });
  var matFlat = new THREE.MeshLambertMaterial({ vertexColors: true });
  var matFlat2 = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: PO.patch[0], polygonOffsetUnits: PO.patch[1] });
  var matRoad = new THREE.MeshLambertMaterial({ vertexColors: true,
    polygonOffset: true, polygonOffsetFactor: PO.road[0], polygonOffsetUnits: PO.road[1] });
  var matLine = new THREE.MeshBasicMaterial({ vertexColors: true,
    polygonOffset: true, polygonOffsetFactor: PO.line[0], polygonOffsetUnits: PO.line[1] });
  var matLineDash = new THREE.MeshBasicMaterial({ vertexColors: true });
  var matInst = new THREE.MeshLambertMaterial({ vertexColors: true, map: nbTexture() });
  var matCar = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true });
  var matGlass = new THREE.MeshLambertMaterial({ color: matCol(0x2c3a46) });
  var matLamp = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true });
  var matTree = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, shadowSide: THREE.BackSide });
  var matTrunk = new THREE.MeshLambertMaterial({ color: matCol(0x6b5a45), side: THREE.DoubleSide });
  var matWater = new THREE.MeshLambertMaterial({ color: matCol(0x8fc4e8), transparent: true, opacity: 0.88 });
  /* v317 — 창밖 베란다 바닥 타일(세라믹 격자) */
  function tileTexture() {
    var S = 256, c = document.createElement('canvas');
    c.width = S; c.height = S;
    var x = c.getContext('2d');
    x.fillStyle = '#cfc9bd'; x.fillRect(0, 0, S, S);
    for (var ty = 0; ty < 2; ty++) for (var tx = 0; tx < 2; tx++) {
      var px = S * tx / 2, py = S * ty / 2;
      var g = x.createLinearGradient(px, py, px + S / 2, py + S / 2);
      g.addColorStop(0, ty === tx ? '#e4dfd4' : '#dcd7cb');
      g.addColorStop(1, ty === tx ? '#d6d0c4' : '#cfc9bd');
      x.fillStyle = g; x.fillRect(px + 3, py + 3, S / 2 - 6, S / 2 - 6);
      x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineWidth = 1.6;
      x.strokeRect(px + 3.8, py + 3.8, S / 2 - 7.6, S / 2 - 7.6);
    }
    x.strokeStyle = 'rgba(128,124,116,0.55)'; x.lineWidth = 3;
    x.strokeRect(0, 0, S, S);
    x.beginPath(); x.moveTo(S / 2, 0); x.lineTo(S / 2, S); x.moveTo(0, S / 2); x.lineTo(S, S / 2); x.stroke();
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    t.encoding = THREE.sRGBEncoding;
    return t;
  }
  var TILE = tileTexture();
  var matTile = new THREE.MeshLambertMaterial({ map: TILE });

  /* ══ 색 팔레트 (테마·계절) ═══════════════════════════════════ */
  var THEME = 'light', SEASON = 'winter';
  function pal() {
    var dk = (THEME === 'dark');
    var LD = (M.data.LAND && M.data.LAND[SEASON]) || M.data.LAND.winter;
    return {
      dk: dk,
      grass: nrm(dk ? [30, 48, 40] : LD.grass), grass2: nrm(dk ? [24, 40, 34] : LD.grass2),
      terrLo: nrm(dk ? [26, 32, 28] : LD.terrA), terrHi: nrm(dk ? [44, 46, 40] : LD.terrB),      site: nrm(dk ? [42, 48, 58] : [188, 197, 179]),
      siteEdge: dk ? 0x2f5f96 : 0x2f7fe0,
      walk: nrm(dk ? [56, 60, 68] : [206, 198, 180]),
      road: nrm(dk ? [52, 56, 63] : [148, 153, 161]),
      roadEdge: nrm(dk ? [70, 75, 84] : [176, 182, 186]),
      lane: nrm(dk ? [150, 156, 166] : [252, 252, 252]),
      build: nrm(dk ? [78, 82, 92] : [236, 232, 222]),
      roof: nrm(dk ? [58, 62, 72] : [198, 204, 212]),
      bldg2: nrm(dk ? [66, 70, 80] : [222, 224, 226]),
      water: dk ? 0x2a4a68 : 0x8fc4e8,
      tree: nrm(dk ? [36, 54, 44] : LD.tree),
      tree2: nrm(dk ? [44, 62, 50] : LD.tree2),
      ground: nrm(dk ? [22, 26, 30] : [206, 212, 200]),
      sky: THEME === 'dark' ? { top: 0x060b16, mid: 0x0c1626, hor: 0x1b2534 } : { top: 0x76ace8, mid: 0x9ec7f1, hor: 0xcbe0f4 }
    };
  }
  var P = pal();

  /* ══ 그룹 ════════════════════════════════════════════════════ */
  var gStatic = new THREE.Group();     /* 지형·경계·도로 (테마/계절에 다시 만든다) */
  var gBuild = new THREE.Group();      /* 우리 동·6구역 (테마에 다시) */
  var gInst = new THREE.Group();       /* 주변 건물·수목 (테마/계절에 색만) */
  var gLive = new THREE.Group();       /* 신호등(정적) — v308 에서 차량은 걷었다 */
  var gRoom = new THREE.Group();       /* 창가 방 */
  scene.add(gStatic); scene.add(gBuild); scene.add(gInst); scene.add(gLive); scene.add(gRoom);

  /* ══ v317 · 하늘의 시간대별 해 궤적 라벨 ═══════════════════════
     직방 3D 단지투어처럼 창밖 하늘에 07:00·09:00·12:00·15:00·17:00 의 해 위치를
     점 + 시각으로 띄운다. 해의 위치는 샘플과 같은 NOAA 식(부산 35.2163N 129.0970E).
     스프라이트는 카메라를 따라 1,500m 하늘에 놓이므로 어느 각도에서도 같은 자리에 있다. */
  var LATD = 35.2163, LNGD = 129.0970, TZD = 9;
  function doyOf(m, d) { var c = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]; return c[m - 1] + d; }
  var SEASON_MD = { spring: [3, 21], summer: [6, 21], autumn: [9, 23], winter: [12, 21] };
  function sunAltAz(season, tmin) {
    var md = SEASON_MD[season] || SEASON_MD.winter, n = doyOf(md[0], md[1]), hh = tmin / 60;
    var g = 2 * Math.PI / 365 * (n - 1 + (hh - 12) / 24);
    var eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g)
             - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g)
            - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g)
            - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var tst = tmin + eq + 4 * LNGD - 60 * TZD;
    var ha = (tst / 4 - 180) * Math.PI / 180, lr = LATD * Math.PI / 180;
    var cosz = Math.sin(lr) * Math.sin(dec) + Math.cos(lr) * Math.cos(dec) * Math.cos(ha);
    var alt = 90 - Math.acos(Math.max(-1, Math.min(1, cosz))) * 180 / Math.PI;
    var az = Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(lr) - Math.tan(dec) * Math.cos(lr)) * 180 / Math.PI + 180;
    return { alt: alt, az: (az + 360) % 360 };
  }
  /* ══ v317 · 계절 수목 색 ══════════════════════════════════════
     직방처럼 계절마다 단지 안 나무가 달라진다.
       봄 — 벚꽃(연분홍·화이트)이 40%, 나머지는 연한 새잎
       여름 — 짙고 풍성한 녹음
       가을 — 주황·붉은빛·노란빛 단풍
       겨울 — 상록수(짙은 초록) + 낙엽수(마른 갈색) */
  function treeSeasonColor(i, kind) {
    var r = (i * 2654435761 % 1000) / 1000;      /* 그루마다 고정된 0~1 */
    var tone = (i % 5) / 5;
    var col;
    if (SEASON === 'spring') {
      if (kind === 1) col = mix([0.34, 0.52, 0.34], [0.26, 0.44, 0.30], tone);
      else if (r < 0.16) col = mix([0.97, 0.86, 0.90], [0.95, 0.78, 0.85], tone);   /* 흰 벚꽃 */
      else if (r < 0.40) col = mix([0.93, 0.72, 0.80], [0.88, 0.62, 0.74], tone);   /* 연분홍 */
      else if (r < 0.52) col = mix([0.98, 0.90, 0.62], [0.96, 0.84, 0.46], tone);   /* 개나리빛 */
      else col = mix([0.55, 0.72, 0.42], [0.44, 0.64, 0.34], tone);                 /* 새잎 */
    } else if (SEASON === 'summer') {
      if (kind === 1) col = mix([0.20, 0.40, 0.24], [0.15, 0.33, 0.20], tone);
      else col = mix([0.24, 0.48, 0.24], [0.30, 0.55, 0.27], tone);
    } else if (SEASON === 'autumn') {
      if (kind === 1) col = mix([0.24, 0.38, 0.26], [0.28, 0.42, 0.24], tone);
      else if (r < 0.30) col = mix([0.78, 0.32, 0.20], [0.70, 0.26, 0.18], tone);   /* 붉은 단풍 */
      else if (r < 0.62) col = mix([0.86, 0.52, 0.20], [0.90, 0.62, 0.22], tone);   /* 주황 */
      else if (r < 0.84) col = mix([0.88, 0.74, 0.26], [0.82, 0.66, 0.22], tone);   /* 노랑 */
      else col = mix([0.52, 0.54, 0.30], [0.46, 0.48, 0.26], tone);
    } else {
      if (kind === 1) col = mix([0.16, 0.30, 0.22], [0.20, 0.34, 0.24], tone);
      else if (kind === 2) col = mix([0.42, 0.44, 0.34], [0.48, 0.48, 0.36], tone);
      else col = mix([0.36, 0.335, 0.29], [0.41, 0.38, 0.33], tone);               /* 마른 가지 */
    }
    if (THEME === 'dark') col = mix(col, [0.07, 0.09, 0.11], 0.58);
    return col;
  }

  var WING = [], DONGMESH = [], ROOFMESH = null;
  var Z6WALL = null, Z6ROOF = null;
  var NBWALL = null, NBROOF = null, TREECROWN = null, TREETRUNK = null;
  var SIGPOLE = null, SIGLAMP = null;
  var LINE = null;

  function wipe(g) {
    while (g.children.length) {
      var c = g.children.pop();
      if (c.geometry) c.geometry.dispose();
      if (c.material && c.material !== matWall && c.material !== matFlat && c.material !== matFlat2 &&
          c.material !== matRoad && c.material !== matLine && c.material !== matInst && c.material !== matShadow &&
          c.material !== matPool && c.material !== matTile && c.material !== matPodium) {
        if (c.material.dispose) c.material.dispose();
      }
      g.remove(c);
    }
  }

  /* ══ 지형 ════════════════════════════════════════════════════ */
  var ELEV = D.ELEV;
  function eX(j, n) { return (ELEV.lon0 + (ELEV.lon1 - ELEV.lon0) * j / (n - 1) - D.O_LON) * D.KX; }
  function eZ(i, n) { return (D.O_LAT - (ELEV.lat0 + (ELEV.lat1 - ELEV.lat0) * i / (n - 1))) * D.KZ; }

  /* ══ v313 · 지면 한 가지 함수 ═══════════════════════════════════
     지형 격자(ELEV bbox) 안은 SRTM 보간값 그대로. 밖은 '가장 가까운 격자점의 높이'다
     — hgt() 가 fi·fj 를 격자 안으로 clamp 하므로 격자 밖 어디서나 가장자리 높이가 나온다.
     v311 까지는 격자 밖 건물이 이 값(예: 서쪽 90m)에 서는데 지면(스커트)은 바깥으로
     내려앉아, 원경에서 건물 조각이 허공에 뜬 것처럼 보였다.
     그래서 스커트도 같은 높이로 1,200m(주변 건물 최대 반경)까지 평탄하게 잇고,
     그 뒤에야 완만히 내려앉는다. 건물·수목은 모두 surfY() 위에 앉힌다 → 뜬 조각 0. */
  var GB_ = null;
  function bbox() {
    if (GB_) return GB_;
    var n = ELEV.n;
    var xa = eX(0, n), xb = eX(n - 1, n), za = eZ(0, n), zb = eZ(n - 1, n);
    GB_ = { x0: Math.min(xa, xb), x1: Math.max(xa, xb), z0: Math.min(za, zb), z1: Math.max(za, zb) };
    return GB_;
  }
  function inBox(x, z) {
    var b = bbox();
    return x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1;
  }
  function surfY(x, z) {
    if (inBox(x, z)) return M.groundAt(x, z);
    var b = bbox();
    return M.hgt(Math.min(Math.max(x, b.x0), b.x1), Math.min(Math.max(z, b.z0), b.z1));
  }
  /* 스커트 높이 — 가장자리 높이 he 에서 바깥 거리 d(m) 만큼 */
  var SK_FLAT = 1200;      /* 격자 밖 평탄 반경 — 주변 건물 최대 반경(≈1.2km)을 덮는다 */
  var SK_DROP = 2600;      /* 여기서부터 아래로 */
  var SK_FAR = 6000;
  function skirtY(he, d) {
    if (d <= SK_FLAT) return he;
    if (d <= SK_DROP) return he + (16 - he) * ((d - SK_FLAT) / (SK_DROP - SK_FLAT));
    return 16 + (9.2 - 16) * Math.min(1, (d - SK_DROP) / (SK_FAR - SK_DROP));
  }

  function buildTerrain() {
    var N = 60, gb = new GB(), i, j;   /* v307 — 72×72(10,368삼각형) → 60×60(7,200) */
    var g = [];
    for (i = 0; i < N; i++) {
      g[i] = [];
      for (j = 0; j < N; j++) {
        var x = eX(j * (ELEV.n - 1) / (N - 1), ELEV.n);
        var z = eZ(i * (ELEV.n - 1) / (N - 1), ELEV.n);
        g[i][j] = [x, M.hgt(x, z), z];
      }
    }
    for (i = 0; i < N - 1; i++) {
      for (j = 0; j < N - 1; j++) {
        var a = g[i][j], b = g[i][j + 1], c = g[i + 1][j + 1], d = g[i + 1][j];
        var h = (a[1] + b[1] + c[1] + d[1]) / 4;
        var t = (h - 24) / 70;
        var col = mix(P.terrLo, P.terrHi, Math.max(0, Math.min(1, t)));
        /* 잔디 얼룩 — 계절색을 조금 섞어 도시 지형이 회색 판이 되지 않게 */
        col = mix(col, P.grass, 0.42);
        gb.quad([a[0], a[1], a[2]], [b[0], b[1], b[2]], [c[0], c[1], c[2]], [d[0], d[1], d[2]], col);
      }
    }
    var m = gb.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    if (m) { m.name='terrain'; m.castShadow = false; m.receiveShadow = true; m.renderOrder = 0; gStatic.add(m); }
  }
  function buildGroundBase() {
    var g = new THREE.PlaneGeometry(9000, 9000, 1, 1);
    g.rotateX(-Math.PI / 2);
    var gc = linN(mix(P.ground, [(0xcbe0f4 >> 16 & 255) / 255, (0xcbe0f4 >> 8 & 255) / 255, (0xcbe0f4 & 255) / 255], 0.55));
    var m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: new THREE.Color(gc[0], gc[1], gc[2]) }));
    m.position.set(300, 9, 240);
    m.receiveShadow = false;
    m.renderOrder = -1; m.name='ground';
    gStatic.add(m);
  }
  /* 원경 산릉 — 2D 화면의 지평선 실루엣을 3D 로. 카메라가 낮춰 봐도 지평선이 비지 않는다 */
  function buildHills() {
    var seg = 96, arr = [], cols = [], idx = [], i;
    var inner = 3000, outer = 5200;
    var dark = P.dk ? [0.045, 0.062, 0.090] : [0.755, 0.808, 0.840];
    var far = P.dk ? [0.060, 0.082, 0.115] : [0.812, 0.868, 0.905];
    for (i = 0; i <= seg; i++) {
      var th = i / seg * Math.PI * 2;
      var h = 11 + 8 * Math.sin(th * 3 + 1.1) + 4.5 * Math.sin(th * 7 + 0.4) + 2 * Math.sin(th * 13);
      var x1 = 300 + Math.cos(th) * inner, z1 = 240 + Math.sin(th) * inner;
      var x2 = 300 + Math.cos(th) * outer, z2 = 240 + Math.sin(th) * outer;
      arr.push(x1, 8.2, z1, x1, h, z1, x2, h * 1.2, z2, x2, 7.2, z2);
      var c1 = linN(dark.map(function (v) { return v * 255; }));
      var c2 = linN(far.map(function (v) { return v * 255; }));
      cols.push(c1[0], c1[1], c1[2], c1[0], c1[1], c1[2], c2[0], c2[1], c2[2], c2[0], c2[1], c2[2]);
      if (i < seg) {
        var b0 = i * 4;
        idx.push(b0, b0 + 1, b0 + 5, b0, b0 + 5, b0 + 4);
        idx.push(b0 + 1, b0 + 2, b0 + 6, b0 + 1, b0 + 6, b0 + 5);
        idx.push(b0 + 2, b0 + 3, b0 + 7, b0 + 2, b0 + 7, b0 + 6);
      }
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
    g.computeVertexNormals();
    var m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false }));
    m.castShadow = false; m.receiveShadow = false; m.renderOrder = -2; m.name='hills';
    gStatic.add(m);
  }
  /* ══ v311 · 외곽 지형 스커트 ═══════════════════════════════════
     사용자 제보 "지형 끝이 하늘과 뚝 잘려 보인다". 지형 격자(60×60)의 네 변에서
     바깥으로 2.2km 까지 완만히 내려앉는 띠를 이어 붙이고, 색은 원경 안개색으로
     옮겨 간다 — 지도가 끝나는 자리가 아니라 먼 들판으로 이어진다. */
  function buildSkirt() {
    var N = 60, gb = new GB();
    var fog = P.sky.hor;
    var fogC = [(fog >> 16 & 255) / 255, (fog >> 8 & 255) / 255, (fog & 255) / 255];
    function px(i, j) { return [eX(j * (ELEV.n - 1) / (N - 1), ELEV.n), eZ(i * (ELEV.n - 1) / (N - 1), ELEV.n)]; }
    var sides = [
      function (k) { return px(0, k); },          /* 북 */
      function (k) { return px(N - 1, k); },      /* 남 */
      function (k) { return px(k, 0); },          /* 서 */
      function (k) { return px(k, N - 1); }       /* 동 */
    ];
    var cx = 300, cz = 240;
    /* v313 — 평탄 반경까지는 육지색 그대로, 그 뒤로만 안개색으로 옮긴다.
       1,200m 까지 건물이 서므로 그 자리는 반드시 '땅'으로 읽혀야 한다. */
    var c0 = mix(P.terrLo, P.grass, 0.45);
    var cLand = mix(c0, fogC, 0.18);
    var c1 = mix(c0, fogC, 0.52);
    var c2 = mix(c1, fogC, 0.86);
    var c3 = fogC;
    for (var si = 0; si < 4; si++) {
      for (var k = 0; k < N - 1; k++) {
        var a = sides[si](k), b = sides[si](k + 1);
        var ha = M.hgt(a[0], a[1]), hb = M.hgt(b[0], b[1]);
        /* 바깥으로 밀어 낸 점 — 중심에서 멀어지는 방향 */
        function out(p, d) {
          var vx = p[0] - cx, vz = p[1] - cz, L = Math.hypot(vx, vz) || 1;
          return [p[0] + vx / L * d, p[1] + vz / L * d];
        }
        var oa = out(a, SK_FLAT), ob = out(b, SK_FLAT);
        var fa = out(a, SK_DROP), fb = out(b, SK_DROP);
        var ga = out(a, SK_FAR), gbb = out(b, SK_FAR);
        var hA = skirtY(ha, SK_FLAT), hB = skirtY(hb, SK_FLAT);
        var fA = skirtY(ha, SK_DROP), fB = skirtY(hb, SK_DROP);
        var gA = skirtY(ha, SK_FAR), gB = skirtY(hb, SK_FAR);
        /* ① 격자 가장자리 → 평탄 지대 (같은 높이, 살짝만 낮춰 z-fight 방지) */
        gb.quad([a[0], ha - 0.25, a[1]], [b[0], hb - 0.25, b[1]],
                [ob[0], hB - 0.25, ob[1]], [oa[0], hA - 0.25, oa[1]], cLand);
        /* ② 평탄 지대 → 내려앉는 지대 */
        gb.quad([oa[0], hA - 0.25, oa[1]], [ob[0], hB - 0.25, ob[1]],
                [fb[0], fB, fb[1]], [fa[0], fA, fa[1]], c1);
        /* ③ 먼 들판 */
        gb.quad([fa[0], fA, fa[1]], [fb[0], fB, fb[1]],
                [gbb[0], gB, gbb[1]], [ga[0], gA, ga[1]], c2);
        gb.quad([ga[0], gA, ga[1]], [gbb[0], gB, gbb[1]],
                [gbb[0], gB - 0.1, gbb[1]], [ga[0], gA - 0.1, ga[1]], c3);
      }
    }
    var m = gb.mesh(matFlat2, false);
    if (m) { m.name = 'skirt'; m.castShadow = false; m.receiveShadow = false; m.renderOrder = -1; gStatic.add(m); }
  }
  function buildContours() {
    var segs = D.CONTOURS, arr = [], i, j;
    for (i = 0; i < segs.length; i++) {
      var s = segs[i].segs;
      for (j = 0; j < s.length; j++) {
        var q = s[j];
        arr.push(q[0], M.hgt(q[0], q[1]) + 0.12, q[1], q[2], M.hgt(q[2], q[3]) + 0.12, q[3]);
      }
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    var m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({
      color: matCol(P.dk ? 0x33404a : 0x9aa896), transparent: true, opacity: P.dk ? 0.30 : 0.38
    }));
    m.name='contours'; gStatic.add(m);
  }

  /* ══ 폴리곤 (구역 대지·경계) ═════════════════════════════════ */
  function pip(poly, x, z) {
    var c = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var a = poly[i], b = poly[j];
      if (((a[1] > z) !== (b[1] > z)) && (x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0])) c = !c;
    }
    return c;
  }
  /* 지형을 따라가는 면 — 큰 폴리곤을 판으로 덮으면 경사에서 떠서 도로를 가린다.
     12m 격자칸 중 중심이 폴리곤 안인 칸만 지형 높이로 깐다. */
  /* v311 — 대지·학교·운동장·블록 패치를 하나의 지오메트리에 모은다.
     예전에는 패치마다 메시 하나(드로우콜)였다. 5구역·6구역·학교·블록을 한 번에
     그리면 드로우콜이 20개 넘게 줄고, 경사면에서 겹치는 패치끼리도 순서가 안정된다. */
  var GPATCH = null, GPITCHM = null;
  function patchInto(gb, poly, col, lift, cell) {
    cell = cell || 12;
    var x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, i;
    for (i = 0; i < poly.length; i++) {
      x0 = Math.min(x0, poly[i][0]); x1 = Math.max(x1, poly[i][0]);
      z0 = Math.min(z0, poly[i][1]); z1 = Math.max(z1, poly[i][1]);
    }
    for (var x = x0; x < x1; x += cell) {
      for (var z = z0; z < z1; z += cell) {
        if (!pip(poly, x + cell / 2, z + cell / 2)) continue;
        var ax = x, bx = Math.min(x1, x + cell), az = z, bz = Math.min(z1, z + cell);
        gb.quad([ax, M.hgt(ax, az) + lift, az], [bx, M.hgt(bx, az) + lift, az],
                [bx, M.hgt(bx, bz) + lift, bz], [ax, M.hgt(ax, bz) + lift, bz], col);
      }
    }
  }
  function patchMesh(poly, col, lift, cell) {
    var gb = new GB();
    patchInto(gb, poly, col, lift, cell);
    return gb.mesh(matFlat2);
  }
  function polyBand(poly, w, lift, col, dash) {
    var gb = new GB(), i, k;
    for (i = 0; i < poly.length; i++) {
      var a = poly[i], b = poly[(i + 1) % poly.length];
      var dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
      if (L < 0.5) continue;
      var ux = dx / L, uz = dz / L, nx = -uz * w / 2, nz = ux * w / 2;
      var runs = dash ? (function () { var r = [], t = 0; while (t < L) { r.push([t, Math.min(L, t + 9)]); t += 15; } return r; })() : [[0, L]];
      for (k = 0; k < runs.length; k++) {
        var s0 = runs[k][0], s1 = runs[k][1];
        var ax = a[0] + ux * s0, az = a[1] + uz * s0;
        var bx = a[0] + ux * s1, bz = a[1] + uz * s1;
        gb.quad([ax + nx, M.hgt(ax, az) + lift, az + nz], [bx + nx, M.hgt(bx, bz) + lift, bz + nz],
                [bx - nx, M.hgt(bx, bz) + lift, bz - nz], [ax - nx, M.hgt(ax, az) + lift, az - nz], col);
      }
    }
    var m = gb.mesh(matFlat2, false);
    if (m) { m.castShadow = false; m.receiveShadow = false; }
    return m;
  }
  function polyLine(poly, colorHex, lift, dash) {
    var pts = poly.map(function (p) { return new THREE.Vector3(p[0], M.hgt(p[0], p[1]) + lift, p[1]); });
    var g = new THREE.BufferGeometry().setFromPoints(pts);
    var m;
    if (dash) {
      m = new THREE.Line(g, new THREE.LineDashedMaterial({
        color: matCol(colorHex), dashSize: 9, gapSize: 6, transparent: true, opacity: 0.95
      }));
      m.computeLineDistances();
    } else {
      m = new THREE.Line(g, new THREE.LineBasicMaterial({ color: matCol(colorHex), transparent: true, opacity: 0.95 }));
    }
    return m;
  }
  function buildDistrict() {
    /* v311 — 지형(0) < 대지·6구역·블록 패치(0.14~0.18) < 보도(0.30) < 도로(0.36) < 선(0.42) */
    patchInto(GPATCH, D.DISTRICT, P.site, 0.16, 10);
    var bl = polyBand(D.DISTRICT, 1.8, 0.48, P.dk ? [0.16, 0.42, 0.85] : [0.10, 0.42, 0.92]);
    if (bl) { bl.name = 'boundary'; gStatic.add(bl); }
    if (D.Z6 && D.Z6.length) {
      patchInto(GPATCH, D.Z6, P.dk ? [40, 34, 26] : [232, 226, 212], 0.14, 14);
      var zl = polyBand(D.Z6, 1.6, 0.46, P.dk ? [0.95, 0.55, 0.12] : [1.0, 0.58, 0.05], true);
      if (zl) { zl.name = 'boundary6'; gStatic.add(zl); }
    }
  }

  /* ══ 도로 ════════════════════════════════════════════════════ */
  function ribbon(gb, poly, w, lift, col, dashOn) {
    var i, n = poly.length;
    for (i = 0; i < n - 1; i++) {
      var a = poly[i], b = poly[i + 1];
      var dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
      if (L < 0.4) continue;
      var ux = dx / L, uz = dz / L, nx = -uz * w / 2, nz = ux * w / 2;
      var ya = M.hgt(a[0], a[1]) + lift, yb = M.hgt(b[0], b[1]) + lift;
      gb.quad([a[0] + nx, ya, a[1] + nz], [b[0] + nx, yb, b[1] + nz],
              [b[0] - nx, yb, b[1] - nz], [a[0] - nx, ya, a[1] - nz], col);
    }
  }
  function buildRoads() {
    var rd = D.ROADS || [], i, j, gbSide = new GB(), gbRoad = new GB(), gbLine = new GB();
    for (i = 0; i < rd.length; i++) {
      var r = rd[i], w = r.w;
      ribbon(gbSide, r.p, w + (w >= 9 ? 3.4 : 2.2), 0.30, P.roadEdge);
      ribbon(gbRoad, r.p, w, 0.36, P.road);
      /* 차로 구분 점선 */
      if (w >= 9) {
        var n = r.p.length;
        for (j = 0; j < n - 1; j++) {
          var a = r.p[j], b = r.p[j + 1];
          var dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
          if (L < 6) continue;
          var ux = dx / L, uz = dz / L;
          var off = 0, k, step = 7;
          for (k = 0; k < L; k += step) {
            var s0 = k, s1 = Math.min(L, k + 3.4);
            var x0 = a[0] + ux * s0, z0 = a[1] + uz * s0;
            var x1 = a[0] + ux * s1, z1 = a[1] + uz * s1;
            var nx = -uz * 0.09, nz = ux * 0.09;
            var y0 = M.hgt(x0, z0) + 0.42, y1 = M.hgt(x1, z1) + 0.42;
            gbLine.quad([x0 + nx, y0, z0 + nz], [x1 + nx, y1, z1 + nz],
                        [x1 - nx, y1, z1 - nz], [x0 - nx, y0, z0 - nz], P.lane);
          }
        }
      }
    }
    /* v311 — 중앙선: 왕복 2차로 이상은 황색 복선. (멀리서도 도로가 '길'로 읽힌다) */
    var yel = P.dk ? [0.85, 0.70, 0.22] : [0.98, 0.82, 0.28];
    for (i = 0; i < rd.length; i++) {
      var r2 = rd[i];
      if (r2.w < 9) continue;
      for (j = 0; j < r2.p.length - 1; j++) {
        var a3 = r2.p[j], b3 = r2.p[j + 1];
        var dx3 = b3[0] - a3[0], dz3 = b3[1] - a3[1], L3 = Math.hypot(dx3, dz3);
        if (L3 < 2) continue;
        var ux3 = dx3 / L3, uz3 = dz3 / L3, nx3 = -uz3, nz3 = ux3;
        for (var sgn = -1; sgn <= 1; sgn += 2) {
          var o0 = sgn * 0.34 - 0.09, o1 = sgn * 0.34 + 0.09;
          var ya0 = M.hgt(a3[0] + nx3 * o0, a3[1] + nz3 * o0) + 0.43;
          var yb0 = M.hgt(b3[0] + nx3 * o0, b3[1] + nz3 * o0) + 0.43;
          var ya1 = M.hgt(a3[0] + nx3 * o1, a3[1] + nz3 * o1) + 0.43;
          var yb1 = M.hgt(b3[0] + nx3 * o1, b3[1] + nz3 * o1) + 0.43;
          gbLine.quad([a3[0] + nx3 * o0, ya0, a3[1] + nz3 * o0], [b3[0] + nx3 * o0, yb0, b3[1] + nz3 * o0],
                      [b3[0] + nx3 * o1, yb1, b3[1] + nz3 * o1], [a3[0] + nx3 * o1, ya1, a3[1] + nz3 * o1], yel);
        }
      }
    }

    /* 5·6구역 사이 도로 — 20m 단면 + 계획(확장) 띠 */
    if (D.ROAD56 && D.ROAD56.length) {
      ribbon(gbSide, D.ROAD56, 20 + 3.6, 0.30, P.roadEdge);
      ribbon(gbRoad, D.ROAD56, 20, 0.36, P.road);
      ribbon(gbLine, D.ROAD56, 0.9, 0.44, P.dk ? [120, 126, 136] : [250, 250, 246]);
      /* 확장 예정 띠 — 북측 15m, 옅은 주황 */
      var i2, pl = D.ROAD56;
      for (i2 = 0; i2 < pl.length - 1; i2++) {
        var a2 = pl[i2], b2 = pl[i2 + 1];
        var dx2 = b2[0] - a2[0], dz2 = b2[1] - a2[1], L2 = Math.hypot(dx2, dz2);
        if (L2 < 1) continue;
        var ux2 = dx2 / L2, uz2 = dz2 / L2, nx2 = -uz2, nz2 = ux2;
        var o0 = 10, o1 = 25;
        var y0a = M.hgt(a2[0] + nx2 * o0, a2[1] + nz2 * o0) + 0.30;
        var y1a = M.hgt(b2[0] + nx2 * o0, b2[1] + nz2 * o0) + 0.30;
        var y0b = M.hgt(a2[0] + nx2 * o1, a2[1] + nz2 * o1) + 0.30;
        var y1b = M.hgt(b2[0] + nx2 * o1, b2[1] + nz2 * o1) + 0.30;
        gbLine.quad([a2[0] + nx2 * o0, y0a, a2[1] + nz2 * o0], [b2[0] + nx2 * o0, y1a, b2[1] + nz2 * o0],
                    [b2[0] + nx2 * o1, y1b, b2[1] + nz2 * o1], [a2[0] + nx2 * o1, y0b, a2[1] + nz2 * o1],
                    P.dk ? [120, 86, 40] : [255, 226, 186]);
      }
    }
    var ms = gbSide.mesh(matRoad); if (ms) { ms.name='roadside'; ms.castShadow = false; ms.receiveShadow = true; gStatic.add(ms); }
    var mr = gbRoad.mesh(matRoad); if (mr) { mr.name='road'; mr.castShadow = false; mr.receiveShadow = true; gStatic.add(mr); }
    var ml = gbLine.mesh(matLine); if (ml) { ml.name='roadline'; ml.castShadow = false; ml.receiveShadow = false; gStatic.add(ml); }
  }

  function buildWalkways() {
    var gb = new GB(), i;
    var paths = D.PATHS || [];
    for (i = 0; i < paths.length; i++) ribbon(gb, paths[i], 4.2, 0.30, P.walk);
    var m = gb.mesh(matRoad);
    if (m) { m.name='walk'; m.castShadow = false; m.receiveShadow = true; gStatic.add(m); }
  }

  /* ══ v315 · 학교 운동장(잔디구장·트랙) ══════════════════════════
     v311 리팩터링에서 o.pitch 를 황토색 단색으로만 덮어 명서초·서명초·용인고·
     대명여고 같은 학교 운동장의 녹색 잔디와 트랙이 사라졌다(사용자 제보).
     · 바깥 = 트랙(적갈색 우레탄/클레이) · 안쪽 = 잔디(인조잔디 톤, 겨울에도 초록)
     · 터치라인·레인선 = 흰 띠 · 가운데 = 하프라인과 센터서클
     · 모두 patchInto/bandInto 라 지형 경사를 따라가고, 라이트·다크 톤을 따로 둔다. */
  function polyCentroid(poly) {
    var x = 0, z = 0, i;
    for (i = 0; i < poly.length; i++) { x += poly[i][0]; z += poly[i][1]; }
    return [x / poly.length, z / poly.length];
  }
  function polyScale(poly, k) {
    var c = polyCentroid(poly), out = [], i;
    for (i = 0; i < poly.length; i++) out.push([c[0] + (poly[i][0] - c[0]) * k, c[1] + (poly[i][1] - c[1]) * k]);
    return out;
  }
  /* 같은 정점 수의 두 폴리곤 사이를 잇는 띠(선) — 지면 높이를 따라간다 */
  function bandInto(gb, polyA, polyB, col, lift) {
    var n = Math.min(polyA.length, polyB.length), i;
    for (i = 0; i < n; i++) {
      var j = (i + 1) % n, a = polyA[i], b = polyA[j], c = polyB[j], d = polyB[i];
      gb.quad([a[0], M.hgt(a[0], a[1]) + lift, a[1]], [b[0], M.hgt(b[0], b[1]) + lift, b[1]],
              [c[0], M.hgt(c[0], c[1]) + lift, c[1]], [d[0], M.hgt(d[0], d[1]) + lift, d[1]], col);
    }
  }
  /* v317 — 학교 운동장. 12m 격자로 지형을 따라가며 쪼개면 경사면에서 계단처럼
     지글거린다(사용자 제보). 운동장 영역의 가장 높은 지형에 맞춰 한 장의 평평한
     판으로 깔고, 판 아래는 스커트로 지형에 이어 붙인다. 트랙 → 잔디 → 라인 순서로
     살짝씩 띄워 겹친다. */
  function flatPoly(gb, poly, y, col) {
    var n = poly.length; if (n < 3) return;
    var c = polyCentroid(poly);
    for (var i = 0; i < n; i++) {
      var a = poly[i], b = poly[(i + 1) % n];
      gb.tri([c[0], y, c[1]], [a[0], y, a[1]], [b[0], y, b[1]], col);
    }
  }
  function flatBand(gb, A, B, y, col) {
    var n = A.length, i, j;
    for (i = 0; i < n; i++) {
      j = (i + 1) % n;
      gb.quad([A[i][0], y, A[i][1]], [B[i][0], y, B[i][1]], [B[j][0], y, B[j][1]], [A[j][0], y, A[j][1]], col);
    }
  }
  function schoolPitch(gb, poly) {
    var track = P.dk ? [92, 52, 44] : [176, 86, 64];        /* 트랙 — 적갈색 */
    var turf  = P.dk ? [34, 64, 42] : [88, 154, 84];        /* 잔디 — 인조잔디 톤 */
    var turf2 = P.dk ? [38, 72, 46] : [100, 168, 94];
    var line  = P.dk ? [176, 184, 176] : [248, 250, 244];
    var skirt = P.dk ? [46, 44, 42] : [198, 192, 180];
    var n = poly.length; if (n < 3) return;
    /* v317 — 원본 필지 모양이 삐뚤어도 운동장은 반듯해야 한다. 주축(가장 긴 변)을 기준으로
       중심·길이·폭을 재서 '스타디움'(두 직선 + 양 끝 반원) 트랙을 새로 그린다. */
    var c = polyCentroid(poly), i, j, best = 0, bx = 1, bz = 0;
    for (i = 0; i < n; i++) {
      j = (i + 1) % n;
      var dx = poly[j][0] - poly[i][0], dz = poly[j][1] - poly[i][1];
      var L2 = Math.hypot(dx, dz);
      if (L2 > best) { best = L2; bx = dx / L2; bz = dz / L2; }
    }
    var px = -bz, pz = bx, mu = 0, mv = 0;
    for (i = 0; i < n; i++) {
      var ux = poly[i][0] - c[0], uz = poly[i][1] - c[1];
      mu = Math.max(mu, Math.abs(ux * bx + uz * bz));
      mv = Math.max(mv, Math.abs(ux * px + uz * pz));
    }
    var halfW = Math.max(3.4, mv * 0.90);           /* 트랙 폭 절반 */
    var halfL = Math.max(halfW + 2.0, mu * 0.93);   /* 트랙 길이 절반 */
    function stadium(hw, hl, seg) {
      var pts = [], k, a;
      hl = Math.max(hw + 0.4, hl);
      var sx = hl - hw;
      for (k = 0; k <= seg; k++) {                    /* 오른쪽 반원 */
        a = -Math.PI / 2 + Math.PI * k / seg;
        pts.push([sx + Math.cos(a) * hw, Math.sin(a) * hw]);
      }
      for (k = 0; k <= seg; k++) {                    /* 왼쪽 반원 */
        a = Math.PI / 2 + Math.PI * k / seg;
        pts.push([-sx + Math.cos(a) * hw, Math.sin(a) * hw]);
      }
      var out = [];
      for (k = 0; k < pts.length; k++) {
        out.push([c[0] + bx * pts[k][0] + px * pts[k][1], c[1] + bz * pts[k][0] + pz * pts[k][1]]);
      }
      return out;
    }
    var outer = stadium(halfW, halfL, 10);
    /* v320.2 — 판 높이: 스타디움 안 지형의 가장 높은 곳.
       예전에는 경계 꼭짓점과 중심만 봐서, 그 사이의 경사 지형이 판을 뚫고 올라와
       운동장이 조각나 보였다. 경계를 촘촘히(변마다 4등분) + 내부 격자(25×17) 표본으로 잡는다. */
    var maxH = -1e9, m = outer.length;
    for (i = 0; i < m; i++) {
      var b1 = outer[i], b2 = outer[(i + 1) % m];
      for (var t = 0; t < 4; t++) {
        var sx2 = b1[0] + (b2[0] - b1[0]) * t / 4, sz2 = b1[1] + (b2[1] - b1[1]) * t / 4;
        maxH = Math.max(maxH, M.hgt(sx2, sz2));
      }
    }
    maxH = Math.max(maxH, M.hgt(c[0], c[1]));
    var straight = Math.max(0.1, halfL - halfW);
    for (var gu = -12; gu <= 12; gu++) {
      for (var gv = -8; gv <= 8; gv++) {
        var lu = gu / 12 * halfL, lv = gv / 8 * halfW, au = Math.abs(lu);
        var inside = au <= straight ? true : ((au - straight) * (au - straight) + lv * lv) <= halfW * halfW;
        if (!inside) continue;
        maxH = Math.max(maxH, M.hgt(c[0] + bx * lu + px * lv, c[1] + bz * lu + pz * lv));
      }
    }
    /* 대지 패치(0.17)보다 넉넉히 띄운다 — 예전 0.16 은 최고 지점에서 대지와 1cm 차이로 붙어 있었다 */
    var y = maxH + 0.30;
    for (i = 0; i < m; i++) {
      var a1 = outer[i], a2 = outer[(i + 1) % m];
      gb.quad([a1[0], M.hgt(a1[0], a1[1]) - 0.32, a1[1]], [a2[0], M.hgt(a2[0], a2[1]) - 0.32, a2[1]],
              [a2[0], y, a2[1]], [a1[0], y, a1[1]], skirt);
    }
    function scaled(k) { return stadium(halfW * k, halfL * k, 10); }
    /* v320.2 — 겹침 없는 고리 분할. 예전에는 트랙·잔디·라인을 1cm 간격으로 포개 그려
       먼 거리에서 깊이 정밀도가 모자라 삼각형 조각으로 찢어졌다(z-fighting).
       이제 모두 같은 높이 y 의 맞붙은 고리(띠)로만 채운다 — 겹치는 면이 없다. */
    flatBand(gb, outer, scaled(0.978), y, track);           /* 트랙 바깥 띠 */
    flatBand(gb, scaled(0.978), scaled(0.965), y, line);    /* 외곽 레인 라인 */
    flatBand(gb, scaled(0.965), scaled(0.855), y, track);   /* 트랙 안쪽 띠 */
    flatBand(gb, scaled(0.855), scaled(0.84), y, line);     /* 안쪽 레인 라인 */
    flatBand(gb, scaled(0.84), scaled(0.66), y, turf);      /* 잔디 바깥 고리 */
    flatPoly(gb, scaled(0.66), y, turf2);                   /* 잔디 가운데 */
    /* 하프라인 + 센터서클 — 잔디 위에 겹쳐 그리는 페인트 표시라 polygonOffset 재질(matLine)의
       별도 메시(GPITCHM)로 모은다(같은 판에 겹쳐 넣으면 여기서도 z-fighting 이 난다). */
    if (!GPITCHM) return;
    var tw = 0.22, yl = y + 0.04;
    GPITCHM.quad([c[0] - bx * tw, yl, c[1] - bz * tw], [c[0] + bx * tw, yl, c[1] + bz * tw],
                 [c[0] + bx * tw + px * halfW * 0.84, yl, c[1] + bz * tw + pz * halfW * 0.84],
                 [c[0] - bx * tw + px * halfW * 0.84, yl, c[1] - bz * tw + pz * halfW * 0.84], line);
    var cr = halfW * 0.26, off = 0.22, seg = 22, k2;
    for (k2 = 0; k2 < seg; k2++) {
      var th0 = k2 / seg * Math.PI * 2, th1 = (k2 + 1) / seg * Math.PI * 2;
      var a0 = [c[0] + Math.cos(th0) * cr, c[1] + Math.sin(th0) * cr];
      var a3 = [c[0] + Math.cos(th1) * cr, c[1] + Math.sin(th1) * cr];
      var b0 = [c[0] + Math.cos(th0) * (cr + off), c[1] + Math.sin(th0) * (cr + off)];
      var b1c = [c[0] + Math.cos(th1) * (cr + off), c[1] + Math.sin(th1) * (cr + off)];
      GPITCHM.quad([a0[0], yl, a0[1]], [b0[0], yl, b0[1]], [b1c[0], yl, b1c[1]], [a3[0], yl, a3[1]], line);
    }
  }
  /* ══ v317 · 정자(파고라)·놀이터 기구 ═══════════════════════════
     직방 3D 처럼 단지 안 살림이 창가에서도 읽히게. 낮은 폴리(수백 삼각형). */
  function buildAmenities() {
    function add(m) { m.castShadow = false; m.receiveShadow = true; gStatic.add(m); }
    function pavilion(cx, cz, r) {
      var y = M.hgt(cx, cz);
      var wood = new THREE.MeshLambertMaterial({ color: matCol(P.dk ? 0x4b4138 : 0x8a6647) });
      var roofM = new THREE.MeshLambertMaterial({ color: matCol(P.dk ? 0x5a4438 : 0x7c4634) });
      var roof = new THREE.Mesh(new THREE.ConeGeometry(r * 1.28, r * 0.58, 6), roofM);
      roof.rotation.y = Math.PI / 6;
      roof.position.set(cx, y + 2.90, cz); add(roof);
      var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.55, 6), wood);
      cap.position.set(cx, y + 3.32, cz); add(cap);
      var deckM = new THREE.MeshLambertMaterial({ color: matCol(P.dk ? 0x3c3a35 : 0xbdb098) });
      var deck = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.02, r * 1.02, 0.20, 12), deckM);
      deck.position.set(cx, y + 0.11, cz); add(deck);
      for (var i = 0; i < 6; i++) {
        var a = i / 6 * Math.PI * 2;
        var post = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.10, 2.55, 5), wood);
        post.position.set(cx + Math.cos(a) * r * 0.92, y + 1.24, cz + Math.sin(a) * r * 0.92);
        add(post);
      }
    }
    var L = D.LAWN, PZ = D.PLAZA;
    if (L) pavilion(L.x + (L.rx || 20) * 0.42, L.z - (L.rz || 20) * 0.28, 3.4);
    if (PZ) pavilion(PZ.x - (PZ.r || 12) * 0.72, PZ.z + (PZ.r || 12) * 0.52, 2.9);

    var pl = D.PLAY;
    if (pl) {
      var rot = (pl.rot || 0) * Math.PI / 180, cs = Math.cos(rot), sn = Math.sin(rot);
      function PL(lx, lz) { return [pl.x + lx * cs - lz * sn, pl.z + lx * sn + lz * cs]; }
      var yb = M.hgt(pl.x, pl.z);
      var red = new THREE.MeshLambertMaterial({ color: matCol(P.dk ? 0x8c3a34 : 0xd8503f) });
      var yel = new THREE.MeshLambertMaterial({ color: matCol(P.dk ? 0x9a7a2c : 0xf2b93c) });
      var blu = new THREE.MeshLambertMaterial({ color: matCol(P.dk ? 0x2e4a72 : 0x3f7fd0) });
      var stl = new THREE.MeshLambertMaterial({ color: matCol(0x9aa0a8) });
      /* 미끄럼틀 — 4기둥 데크 + 경사판 */
      var p0 = PL(-3.4, 0.6), p1 = PL(-1.2, 3.2);
      var c0x = (p0[0] + p1[0]) / 2, c0z = (p0[1] + p1[1]) / 2;
      for (var q = 0; q < 4; q++) {
        var lx = (q < 2 ? -3.4 : -1.2), lz = (q % 2 ? 0.6 : 3.2);
        var pp = PL(lx, lz);
        var post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.9, 5), stl);
        post.position.set(pp[0], yb + 0.95, pp[1]); add(post);
      }
      var deck = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 2.6), blu);
      deck.position.set(c0x, yb + 1.9, c0z); deck.rotation.y = -rot; add(deck);
      var roof2 = new THREE.Mesh(new THREE.ConeGeometry(1.9, 0.9, 4), red);
      roof2.position.set(c0x, yb + 2.85, c0z); roof2.rotation.y = -rot + Math.PI / 4; add(roof2);
      var rq = PL(0.6, 3.2);
      var ramp = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.10, 3.6), yel);
      ramp.position.set((rq[0] + p1[0]) / 2 + 0.2, yb + 1.0, (rq[1] + p1[1]) / 2);
      ramp.rotation.set(0.44, -rot, 0); add(ramp);
      /* 그네 — 기둥 + 상판 + 두 좌석 */
      var sw0 = PL(4.2, 2.6);
      var bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 3.4), stl);
      bar.position.set(sw0[0], yb + 2.3, sw0[1]); bar.rotation.y = -rot; add(bar);
      for (var s2 = -1; s2 <= 1; s2 += 2) {
        for (var s3 = -1; s3 <= 1; s3 += 2) {
          var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.45, 5), stl);
          leg.position.set(sw0[0] + s2 * 0.35 * Math.cos(rot), yb + 1.15, sw0[1] - s3 * 1.55 * Math.cos(rot) + s2 * 0.35 * Math.sin(rot));
          leg.rotation.z = s2 * 0.12; leg.rotation.x = s3 * 0.20; add(leg);
        }
        var seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.24), red);
        seat.position.set(sw0[0] + s2 * 0.16, yb + 0.55, sw0[1]); add(seat);
      }
      /* 스프링 놀이기구 3개 */
      for (var t3 = 0; t3 < 3; t3++) {
        var spr = PL(-1.0 + t3 * 1.5, -2.4);
        var coil = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.13, 0.55, 6), stl);
        coil.position.set(spr[0], yb + 0.28, spr[1]); add(coil);
        var seat2 = new THREE.Mesh(new THREE.SphereGeometry(0.30, 8, 6), t3 === 0 ? red : (t3 === 1 ? yel : blu));
        seat2.position.set(spr[0], yb + 0.72, spr[1]); seat2.scale.y = 0.8; add(seat2);
      }
    }
  }
  function buildGroundFeatures() {
    var i;
    /* 학교 대지·운동장 · 블록 대지 — 지형을 따라가는 면으로 깐다 */
    var LMS = D.LMS || [];
    for (i = 0; i < LMS.length; i++) {
      var o = LMS[i];
      if (o.poly) patchInto(GPATCH, o.poly, P.dk ? [40, 44, 50] : [188, 188, 176], 0.17, 12);
      if (o.pitch) schoolPitch(GPATCH, o.pitch);
    }
    var PADS = D.PADS || [];
    for (i = 0; i < PADS.length; i++) {
      patchInto(GPATCH, PADS[i], mix(P.grass, P.walk, 0.42), 0.18, 10);
    }
    /* 횡단보도 — 차도 위 흰 줄무늬 */
    var xw = D.XWALK || [], gbX = new GB();
    for (i = 0; i < xw.length; i++) {
      var c = xw[i], ux = c.ux || 0, uz = c.uz || 1, nx = -uz, nz = ux;
      var nStrip = 7, gapW = 0.9, wStripe = 0.5;
      for (var k = 0; k < nStrip; k++) {
        var off = (k - (nStrip - 1) / 2) * gapW;
        var cx = c.x + ux * off, cz = c.z + uz * off;
        var half = (c.w || 9) / 2 - 1.2;
        var p1 = [cx + nx * half, cz + nz * half], p2 = [cx - nx * half, cz - nz * half];
        var y1 = M.hgt(p1[0], p1[1]) + 0.46, y2 = M.hgt(p2[0], p2[1]) + 0.46;
        gbX.quad([p1[0] + ux * wStripe / 2, y1, p1[1] + uz * wStripe / 2],
                 [p2[0] + ux * wStripe / 2, y2, p2[1] + uz * wStripe / 2],
                 [p2[0] - ux * wStripe / 2, y2, p2[1] - uz * wStripe / 2],
                 [p1[0] - ux * wStripe / 2, y1, p1[1] - uz * wStripe / 2], P.lane);
      }
    }
    var mx = gbX.mesh(matLine, false);
    if (mx) { mx.name='crosswalk'; mx.castShadow = false; gStatic.add(mx); }
    /* 회전교차로 — 링 포장 + 중앙 교통섬 */
    if (D.RB) {
      var rb = D.RB, yb = M.hgt(rb.x, rb.z);
      var ring = new THREE.Mesh(new THREE.RingGeometry(rb.Ri, rb.Ro, 40), new THREE.MeshLambertMaterial({ color: matCol(0x9b9fa6) }));
      ring.rotation.x = -Math.PI / 2; ring.position.set(rb.x, yb + 0.40, rb.z);
      ring.receiveShadow = true; gStatic.add(ring);
      var isl = new THREE.Mesh(new THREE.CircleGeometry(rb.Ri * 0.86, 26), new THREE.MeshLambertMaterial({ color: C ? matCol(0xffffff) : matCol(0xffffff) }));
      isl.rotation.x = -Math.PI / 2; isl.position.set(rb.x, yb + 0.42, rb.z);
      isl.material.color.setRGB(P.grass[0], P.grass[1], P.grass[2]);
      isl.receiveShadow = true; gStatic.add(isl);
    }
    /* 광장·잔디·연못·놀이터 */
    var flat = new GB();
    function disc(cx, cz, rx, rz, col, lift) {
      var seg = 26, a0, prev = null, first = null;
      for (var k = 0; k <= seg; k++) {
        var th = k / seg * Math.PI * 2;
        var x = cx + Math.cos(th) * rx, z = cz + Math.sin(th) * rz;
        var pt = [x, M.hgt(x, z) + lift, z];
        if (k > 0) flat.tri([cx, M.hgt(cx, cz) + lift, cz], prev, pt, col);
        prev = pt;
      }
    }
    if (D.LAWN) disc(D.LAWN.x, D.LAWN.z, D.LAWN.rx, D.LAWN.rz, P.grass, 0.18);
    if (D.PLAZA) disc(D.PLAZA.x, D.PLAZA.z, D.PLAZA.r, D.PLAZA.r, P.walk, 0.26);
    if (D.POND) disc(D.POND.x, D.POND.z, D.POND.rx, D.POND.rz, P.dk ? [36, 66, 96] : [150, 200, 232], 0.24);
    if (D.PLAY) {
      var pw = D.PLAY.w / 2, pd = D.PLAY.d / 2, rot = (D.PLAY.rot || 0) * Math.PI / 180;
      var cx = D.PLAY.x, cz = D.PLAY.z;
      function PP(lx, lz) { return [cx + lx * Math.cos(rot) - lz * Math.sin(rot), cz + lx * Math.sin(rot) + lz * Math.cos(rot)]; }
      var q1 = PP(-pw, -pd), q2 = PP(pw, -pd), q3 = PP(pw, pd), q4 = PP(-pw, pd);
      flat.quad([q1[0], M.hgt(q1[0], q1[1]) + 0.22, q1[1]], [q2[0], M.hgt(q2[0], q2[1]) + 0.22, q2[1]],
                [q3[0], M.hgt(q3[0], q3[1]) + 0.22, q3[1]], [q4[0], M.hgt(q4[0], q4[1]) + 0.22, q4[1]],
                P.dk ? [90, 70, 56] : [212, 176, 138]);
    }
    var mf = flat.mesh(matRoad);
    if (mf) { mf.name='flats'; mf.castShadow = false; mf.receiveShadow = true; gStatic.add(mf); }
    /* 분수 — 광장 가운데 2단 물그릇 */
    if (D.PLAZA) {
      var cx2 = D.PLAZA.x, cz2 = D.PLAZA.z, y0 = M.hgt(cx2, cz2);
      var geoms = [];
      var b1 = new THREE.CylinderGeometry(2.6, 2.9, 0.7, 18);
      var b2 = new THREE.CylinderGeometry(1.2, 1.4, 0.55, 14);
      var mm1 = new THREE.Mesh(b1, new THREE.MeshLambertMaterial({ color: P.dk ? 0x555f6c : 0xe6e2d8 }));
      mm1.position.set(cx2, y0 + 0.55, cz2); mm1.castShadow = true; mm1.receiveShadow = true;
      var mm2 = new THREE.Mesh(b2, new THREE.MeshLambertMaterial({ color: P.dk ? 0x6a7482 : 0xf1eee6 }));
      mm2.position.set(cx2, y0 + 1.05, cz2); mm2.castShadow = true; mm2.receiveShadow = true;
      var mw = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, 0.14, 18), matWater);
      mw.position.set(cx2, y0 + 0.9, cz2);
      gStatic.add(mm1); gStatic.add(mm2); gStatic.add(mw);
    }
  }
  function fillPolyGeo(gb, poly, col, lift) {
    var pts = poly.map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var faces = THREE.ShapeUtils.triangulateShape(pts, []);
    if (!faces || !faces.length) return;
    var ys = pts.map(function (p) { return M.hgt(p.x, p.y) + lift; });
    for (var f = 0; f < faces.length; f++) {
      var a = faces[f][0], b = faces[f][1], c = faces[f][2];
      gb.tri([pts[a].x, ys[a], pts[a].y], [pts[b].x, ys[b], pts[b].y], [pts[c].x, ys[c], pts[c].y], col);
    }
  }

  /* ══ 우리 동 (동별 병합) ═════════════════════════════════════ */
  function wingFaces(gbWall, gbRoof, b, tint, roofTint, gbPodium) {
    var w = b.w, d = b.d, rot = (b.rot || 0) * Math.PI / 180;
    var c = Math.cos(rot), s = Math.sin(rot), hw = w / 2, hd = d / 2;
    var y0 = (b.gyLow !== undefined ? b.gyLow : b.gy) - 1.2;
    var y1 = b.gy + b.H;
    var cr = [
      [b.x - hw * c + hd * s, b.z - hw * s - hd * c],
      [b.x + hw * c + hd * s, b.z + hw * s - hd * c],
      [b.x + hw * c - hd * s, b.z + hw * s + hd * c],
      [b.x - hw * c - hd * s, b.z - hw * s + hd * c]
    ];
    var nf = Math.max(1, b.f || 10);
    var fh = (y1 - y0) / nf;                        /* 한 층 높이(층고+옥탑 분배) */
    var sides = [[0, 1, w], [1, 2, d], [2, 3, w], [3, 0, d]];
    for (var i = 0; i < 4; i++) {
      var a = cr[sides[i][0]], bb = cr[sides[i][1]], len = sides[i][2];
      var u1 = len / 9.0;      /* v311 — 베이를 조금 넓게(6m → 9m). 창호가 점처럼 보이지 않게 */
      var shade = (i === 0 || i === 2) ? 1.0 : 0.94;
      var col = [tint[0] * shade, tint[1] * shade, tint[2] * shade];
      /* v307 — 층마다 쿼드 한 장(2×층수 삼각형) 대신 면 한 장에 창호 텍스처를 층수만큼
         반복시킨다(2삼각형). 텍스처 한 칸 = 2개 층이라 v 를 층수/2 만큼 늘린다.
         49윙 × 4면 × 30층 ≈ 12,000삼각형 → 400삼각형. 층 띠는 텍스처가 그대로 만든다. */
      gbWall.quad([bb[0], y0, bb[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [bb[0], y1, bb[1]], col,
                  [u1, 0, 0, nf * 0.5]);
    }
    /* 옥상 + 파라펫 */
    gbRoof.quad([cr[0][0], y1, cr[0][1]], [cr[3][0], y1, cr[3][1]], [cr[2][0], y1, cr[2][1]], [cr[1][0], y1, cr[1][1]], roofTint);
    var t = 0.55;
    var ri = [
      [[cr[0][0], cr[0][1]], [cr[1][0], cr[1][1]]],
      [[cr[1][0], cr[1][1]], [cr[2][0], cr[2][1]]],
      [[cr[2][0], cr[2][1]], [cr[3][0], cr[3][1]]],
      [[cr[3][0], cr[3][1]], [cr[0][0], cr[0][1]]]
    ];
    for (var k = 0; k < 4; k++) {
      var p0 = ri[k][0], p1 = ri[k][1];
      gbRoof.quad([p1[0], y1, p1[1]], [p0[0], y1, p0[1]], [p0[0], y1 + t, p0[1]], [p1[0], y1 + t, p1[1]], [roofTint[0] * 1.06, roofTint[1] * 1.06, roofTint[2] * 1.06]);
    }
    /* v317 — 저층부(1~3층) 석재 기단. 직방처럼 상층의 밝은 크림 입면과 톤이 갈리고,
       기단이 벽보다 9cm 내밀어 창가에서 맞은편 동을 볼 때 층이 또렷하게 읽힌다. */
    if (gbPodium) {
      var PHT = Math.max(4.2, Math.min(11.4, (y1 - y0) * 0.30));
      var stone = P.dk ? [0.13, 0.14, 0.16] : [0.25, 0.262, 0.282];
      for (var pi = 0; pi < 4; pi++) {
        var pa = cr[sides[pi][0]], pb = cr[sides[pi][1]], plen = sides[pi][2];
        var pshade = (pi === 0 || pi === 2) ? 1.0 : 0.92;
        var pcol = [stone[0] * pshade, stone[1] * pshade, stone[2] * pshade];
        /* 바깥 법선으로 9cm 내민다 */
        var pmx = (pa[0] + pb[0]) / 2 - b.x, pmz = (pa[1] + pb[1]) / 2 - b.z;
        var pL = Math.hypot(pmx, pmz) || 1; pmx = pmx / pL * 0.09; pmz = pmz / pL * 0.09;
        var a0 = [pa[0] + pmx, pa[1] + pmz], b0 = [pb[0] + pmx, pb[1] + pmz];
        gbPodium.quad([b0[0], y0, b0[1]], [a0[0], y0, a0[1]], [a0[0], y0 + PHT, a0[1]], [b0[0], y0 + PHT, b0[1]],
                      pcol, [plen / 26, 0, 0, 1]);
        /* 기단 상단 코니스(밝은 띠) + 하단 걸레받이 */
        gbPodium.quad([b0[0], y0 + PHT, b0[1]], [a0[0], y0 + PHT, a0[1]],
                      [a0[0], y0 + PHT + 0.46, a0[1]], [b0[0], y0 + PHT + 0.46, b0[1]],
                      [roofTint[0] * 1.10, roofTint[1] * 1.10, roofTint[2] * 1.10]);
        gbPodium.quad([b0[0], y0, b0[1]], [a0[0], y0, a0[1]],
                      [a0[0], y0 + 0.42, a0[1]], [b0[0], y0 + 0.42, b0[1]],
                      [stone[0] * 0.62, stone[1] * 0.62, stone[2] * 0.64]);
      }
    }
    /* v311 — 옥탑 구조물(기계실·계단실). 회전을 따라가며 지붕 위에 상자를 하나 더.
       5면(아래면 제외) × 2삼각형 = 10삼각형. 실루엣이 회색 판에서 벗어난다. */
    if (gbRoof && w > 12 && d > 9) {
      var rr = (b.rot || 0) * Math.PI / 180, cr2 = Math.cos(rr), sr2 = Math.sin(rr);
      /* v320.2 — RP 는 [x, z] 를 돌려준다(예전엔 [x, 0, z] 를 돌려주고 아래 quad 가 q[1] 을 z 로
         써서 옥탑 구조물 5면이 모두 z=0 평면에 뜬 회색 판 조각으로 그려졌다 — 하늘에 둥둥 뜬
         '회색 사각형'의 원인). */
      function RP(lx, lz) { return [b.x + lx * cr2 + lz * sr2, b.z - lx * sr2 + lz * cr2]; }
      var bw2 = Math.min(w * 0.30, 9), bd2 = Math.min(d * 0.42, 6.2), bh2 = 3.6;
      var lx0 = w * 0.22 - bw2 / 2, lz0 = -bd2 / 2;
      var q1 = RP(lx0, lz0), q2 = RP(lx0 + bw2, lz0), q3 = RP(lx0 + bw2, lz0 + bd2), q4 = RP(lx0, lz0 + bd2);
      var cTop = [roofTint[0] * 0.94, roofTint[1] * 0.94, roofTint[2] * 0.96];
      var cSide = [roofTint[0] * 0.86, roofTint[1] * 0.86, roofTint[2] * 0.90];
      gbRoof.quad([q1[0], y1 + bh2, q1[1]], [q4[0], y1 + bh2, q4[1]], [q3[0], y1 + bh2, q3[1]], [q2[0], y1 + bh2, q2[1]], cTop);
      gbRoof.quad([q1[0], y1, q1[1]], [q2[0], y1, q2[1]], [q2[0], y1 + bh2, q2[1]], [q1[0], y1 + bh2, q1[1]], cSide);
      gbRoof.quad([q2[0], y1, q2[1]], [q3[0], y1, q3[1]], [q3[0], y1 + bh2, q3[1]], [q2[0], y1 + bh2, q2[1]], cSide);
      gbRoof.quad([q3[0], y1, q3[1]], [q4[0], y1, q4[1]], [q4[0], y1 + bh2, q4[1]], [q3[0], y1 + bh2, q3[1]], cSide);
      gbRoof.quad([q4[0], y1, q4[1]], [q1[0], y1, q1[1]], [q1[0], y1 + bh2, q1[1]], [q4[0], y1 + bh2, q4[1]], cSide);
    }
  }

  var WINGTIN = {};
  function buildOurBuildings() {
    wipe(gBuild); DONGMESH = []; ROOFMESH = null; WINGTIN = {};
    var gbRoof = new GB(), gbPod = new GB(), i, j;
    var tintBase = P.build, roofC = P.roof;
    /* 동별 메쉬 — 창가에서 그 동만 숨길 수 있게(방 안에서 자기 외벽이 창을 막지 않게) */
    for (i = 0; i < D.D.length; i++) {
      var dg = D.D[i], gbW = new GB();
      var tint = tintBase, tn = (dg.id * 5) % 7;
      tint = mix(tintBase, P.bldg2, tn / 14);
      for (j = 0; j < dg.wings.length; j++) {
        var b = D.B[dg.wings[j]];
        wingFaces(gbW, gbRoof, b, tint, roofC, gbPod);
        WINGTIN[b.id] = tn;
      }
      var m = gbW.mesh(matWall);
      if (m) {
        m.userData.dong = dg.id;
        m.castShadow = true; m.receiveShadow = true;
        gBuild.add(m);
        DONGMESH.push(m);
      }
    }
    ROOFMESH = gbRoof.mesh(matFlat);
    /* v313 — 지붕 판·파라펫은 캐스터에서 뺀다. 벽(닫힌 상자)이 같은 실루엣을 이미 내고,
       자기 자신을 받아 빗살무늬가 생기던 자리였다. */
    if (ROOFMESH) { ROOFMESH.castShadow = false; ROOFMESH.receiveShadow = true; gBuild.add(ROOFMESH); }
    /* v311 — 1층 기단은 한 메시로(드로우콜 1) */
    var PODMESH = gbPod.mesh(matPodium);
    if (PODMESH) { PODMESH.name = 'podium'; PODMESH.castShadow = false; PODMESH.receiveShadow = true; gBuild.add(PODMESH); }

    /* 6구역 20동 */
    var g6w = new GB(), g6r = new GB();
    var t6 = mix(P.build, P.dk ? [60 / 255, 52 / 255, 40 / 255] : [232 / 255, 222 / 255, 206 / 255], 0.7);
    var t6r = mix(P.roof, P.dk ? [70 / 255, 60 / 255, 46 / 255] : [226 / 255, 218 / 255, 204 / 255], 0.6);
    for (i = 0; i < D.Z6M.length; i++) wingFaces(g6w, g6r, D.Z6M[i], t6, t6r, null);
    Z6WALL = g6w.mesh(matWall);
    if (Z6WALL) { Z6WALL.castShadow = true; Z6WALL.receiveShadow = true; gBuild.add(Z6WALL); }
    Z6ROOF = g6r.mesh(matFlat);
    if (Z6ROOF) { Z6ROOF.castShadow = false; Z6ROOF.receiveShadow = true; gBuild.add(Z6ROOF); }
  }

  /* ══ 주변 건물 · 수목 — InstancedMesh ════════════════════════ */
  /* v307 — 팅김/버벅임의 가장 큰 덩어리였던 주변동 4,234채를 경량화한다.
     · 벽: 상자 12삼각형 → 아래면만 뺀 5면 10삼각형 (아래면은 위에서 절대 안 보인다)
     · 지붕: 상자 12삼각형 → 위를 향한 판 1장 2삼각형, 가까운(≤620m) 동만
     합계 101,616 → 44,000 남짓(−56%). 실루엣·지붕색은 그대로다. */
  /* ══ v311 · 주변 건물 입면 텍스처 ═════════════════════════════
     밋밋한 회색 상자에서 벗어나게 한다. 상자 UV 는 면마다 0~1 이므로
     아래 22% 를 1층 상가·현관 띠, 위쪽을 창호 격자로 그린다.
     색은 흰 바탕에 옅은 회청색만 쓴다 — instanceColor(건물별 톤)가 곱해진다. */
  function nbTexture() {
    var S = 128, c = document.createElement('canvas');
    c.width = S; c.height = S;
    var x = c.getContext('2d');
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, S, S);
    /* 창호 격자 — 3층 × 3베이 */
    for (var fy = 0; fy < 3; fy++) {
      for (var fx = 0; fx < 3; fx++) {
        var wx = S * (0.10 + fx * 0.30), wy = S * (0.12 + fy * 0.22), ww = S * 0.20, wh = S * 0.14;
        x.fillStyle = '#cfdae4'; x.fillRect(wx, wy, ww, wh);
        x.fillStyle = 'rgba(255,255,255,0.85)'; x.fillRect(wx, wy + wh * 0.5 - 0.6, ww, 1.2);
        x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = 1; x.strokeRect(wx, wy, ww, wh);
      }
    }
    /* 층 슬래브 옅은 띠 */
    x.fillStyle = 'rgba(255,255,255,0.55)';
    x.fillRect(0, S * 0.34, S, 1.4); x.fillRect(0, S * 0.56, S, 1.4);
    /* 1층 상가·현관 */
    x.fillStyle = '#e2ded7'; x.fillRect(0, S * 0.78, S, S * 0.22);
    for (var d = 0; d < 3; d++) {
      var dx = S * (0.08 + d * 0.31);
      x.fillStyle = d === 1 ? '#7f8894' : '#9aa4ad';
      x.fillRect(dx, S * 0.83, S * 0.22, S * 0.17);
      x.fillStyle = 'rgba(255,255,255,0.75)';
      x.fillRect(dx + S * 0.02, S * 0.855, S * 0.18, S * 0.02);
    }
    x.fillStyle = 'rgba(255,255,255,0.85)'; x.fillRect(0, S * 0.78, S, 1.6);
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    t.encoding = THREE.sRGBEncoding;
    return t;
  }
  var NBTEX = null;
  function nbGeo5() {
    /* BoxGeometry 의 면 순서는 +x,−x,+y,−y,+z,−z = materialIndex 0..5.
       아래면(−y = 3)만 인덱스에서 걷어낸다. */
    var g = new THREE.BoxGeometry(1, 1, 1);
    g.translate(0, 0.5, 0);
    var src = g.index.array, keep = [], ng = [], off = 0, k, gi;
    for (gi = 0; gi < g.groups.length; gi++) {
      var gr = g.groups[gi];
      if (gr.materialIndex === 3) continue;
      for (k = 0; k < gr.count; k++) keep.push(src[gr.start + k]);
      ng.push({ start: off, count: gr.count, materialIndex: ng.length });
      off += gr.count;
    }
    g.setIndex(keep);
    g.groups = ng;
    return whiteColors(g);
  }
  function nbRoofGeo() {
    /* 위를 향한 판 한 장 — 지붕색만 담당한다(두께 없음, 위에서만 보인다) */
    var g = new THREE.PlaneGeometry(1, 1, 1, 1);
    g.rotateX(-Math.PI / 2);
    return whiteColors(g);
  }
  function buildNeighbors() {
    if (NBWALL) { gInst.remove(NBWALL); NBWALL.geometry.dispose(); NBWALL.dispose(); NBWALL = null; }
    if (NBROOF) { gInst.remove(NBROOF); NBROOF.geometry.dispose(); NBROOF.dispose(); NBROOF = null; }
    var n = D.NB.length, i, nr = 0;
    var geo = nbGeo5();
    var rg = nbRoofGeo();
    NBWALL = new THREE.InstancedMesh(geo, matInst, n);
    NBROOF = new THREE.InstancedMesh(rg, new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }), n);
    NBWALL.instanceMatrix.setUsage(THREE.StaticDrawUsage);
    NBROOF.instanceMatrix.setUsage(THREE.StaticDrawUsage);
    NBWALL.castShadow = false; NBWALL.receiveShadow = true;
    /* v311 — 지붕 판은 자가 음영을 받지 않는다. 벽 상자 윗면과 2cm 차이로 겹쳐 있어
       그림자 맵 texel 이 성기면 빗살무늬가 생겼다. 판을 6cm 띄우고, 그림자 받기 끄고,
       polygonOffset 으로 깊이를 밀어 어떤 각도에서도 줄무늬가 남지 않게 한다. */
    NBROOF.material.polygonOffset = true;
    NBROOF.material.polygonOffsetFactor = -2;
    NBROOF.material.polygonOffsetUnits = -4;
    NBROOF.castShadow = false; NBROOF.receiveShadow = false;
    var tones = D.NBT || [[200, 205, 210]];
    /* 지반 중심 — 지붕 판을 달 동의 반경 문턱 */
    var cx = 0, cz = 0, cc = 0;
    for (i = 0; i < D.B.length; i++) { cx += D.B[i].x; cz += D.B[i].z; cc++; }
    cx = cc ? cx / cc : 300; cz = cc ? cz / cc : 240;
    for (i = 0; i < n; i++) {
      var b = D.NB[i];
      var gy = b._gy !== undefined ? b._gy : surfY(b.x, b.z);   /* v313 — 지면과 같은 함수 */
      b._gy = gy;
      dummy.position.set(b.x, gy - 0.4, b.z);
      dummy.rotation.set(0, (b.rot || 0) * Math.PI / 180, 0);
      dummy.scale.set(b.w, b.h + 0.4, b.d);
      dummy.updateMatrix();
      NBWALL.setMatrixAt(i, dummy.matrix);
      var tn = (i * 7) % tones.length, tc = tones[tn];
      var base = P.dk ? mix(tc.f, [18, 22, 28], 0.68) : mix(tc.f, tc.s, 0.42);
      tmpC.setRGB(nrm(base)[0], nrm(base)[1], nrm(base)[2]).convertSRGBToLinear();
      if (NBWALL.setColorAt) NBWALL.setColorAt(i, tmpC);
      /* 지붕 판은 가까운 동만 — 먼 동은 위에서 보이는 면이 벽 색 그대로여도 구분되지 않는다 */
      var dd = Math.sqrt((b.x - cx) * (b.x - cx) + (b.z - cz) * (b.z - cz));
      if (dd <= 620) {
        dummy.position.set(b.x, gy + b.h + 0.06, b.z);
        dummy.rotation.set(0, (b.rot || 0) * Math.PI / 180, 0);
        dummy.scale.set(b.w * 1.002, 1, b.d * 1.002);
        dummy.updateMatrix();
        NBROOF.setMatrixAt(nr, dummy.matrix);
        var rc = P.dk ? mix(tc.t, [20, 26, 36], 0.78) : mix(tc.t, [176, 182, 190], 0.45);
        tmpC.setRGB(nrm(rc)[0], nrm(rc)[1], nrm(rc)[2]).convertSRGBToLinear();
        if (NBROOF.setColorAt) NBROOF.setColorAt(nr, tmpC);
        nr++;
      }
    }
    NBROOF.count = nr;
    NBWALL.instanceMatrix.needsUpdate = true; NBROOF.instanceMatrix.needsUpdate = true;
    if (NBWALL.instanceColor) NBWALL.instanceColor.needsUpdate = true;
    if (NBROOF.instanceColor) NBROOF.instanceColor.needsUpdate = true;
    gInst.add(NBWALL); gInst.add(NBROOF);
  }

  /* v307 — 기둥: 서로 직각으로 선 얇은 판 두 장(4삼각형). 상자 12삼각형보다 가볍고,
     어느 방향에서 봐도 기둥 하나로 보인다(양면 재질). 1,469그루 × 12 → × 4. */
  function treeTrunkGeo() {
    var w = 0.18, p = [], idx = [], v = 0;
    function face(dx, dz) {
      var ax = -dz * w, az = dx * w, bx = dz * w, bz = -dx * w;
      p.push(ax, 0, az, bx, 0, bz, bx, 1, bz, ax, 1, az);
      idx.push(v, v + 1, v + 2, v, v + 2, v + 3);
      v += 4;
    }
    face(1, 0); face(0, 1);
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
    g.computeVertexNormals();
    return g;
  }

  function buildTrees() {
    if (TREECROWN) { gInst.remove(TREECROWN); TREECROWN.geometry.dispose(); TREECROWN.dispose(); }
    if (TREETRUNK) { gInst.remove(TREETRUNK); TREETRUNK.geometry.dispose(); TREETRUNK.dispose(); }
    var n = D.TREES.length, i;
    /* v307 — 왕관은 20면(정이십면체) → 8면(정팔면체), 기둥은 상자 → 교차 판 2장(4삼각형).
       1,469그루 × 40 → × 12삼각형. 잎의 실루엣은 거리에서 구분되지 않는다. */
    var cg = whiteColors(new THREE.OctahedronGeometry(1, 0));
    var tr = treeTrunkGeo();
    TREECROWN = new THREE.InstancedMesh(cg, matTree, n);
    TREETRUNK = new THREE.InstancedMesh(tr, matTrunk, n);
    TREECROWN.castShadow = true; TREECROWN.receiveShadow = true;
    TREETRUNK.castShadow = false; TREETRUNK.receiveShadow = true;
    for (i = 0; i < n; i++) {
      var t = D.TREES[i];
      var gy = surfY(t.x, t.z), r = t.r || 4;   /* v313 — 지면과 같은 함수 */
      var h = r * (t.kind === 1 ? 1.55 : 1.02);
      dummy.position.set(t.x, gy + r * (t.kind === 1 ? 1.55 : 1.02), t.z);
      dummy.rotation.set(0, (i * 1.7) % 6.28, 0);
      dummy.scale.set(r * (t.kind === 1 ? 0.72 : 1), h * (t.kind === 1 ? 1.25 : 0.95), r * (t.kind === 1 ? 0.72 : 1));
      dummy.updateMatrix();
      TREECROWN.setMatrixAt(i, dummy.matrix);
      dummy.position.set(t.x, gy, t.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, Math.max(1.2, r * 0.9), 1);
      dummy.updateMatrix();
      TREETRUNK.setMatrixAt(i, dummy.matrix);
      /* v317 — 계절별 수목 색(봄 벚꽃·여름 녹음·가을 단풍·겨울 상록/낙엽) */
      var col = treeSeasonColor(i, t.kind || 0);
      tmpC.setRGB(col[0], col[1], col[2]).convertSRGBToLinear();
      if (TREECROWN.setColorAt) TREECROWN.setColorAt(i, tmpC);
    }
    TREECROWN.instanceMatrix.needsUpdate = true; TREETRUNK.instanceMatrix.needsUpdate = true;
    if (TREECROWN.instanceColor) TREECROWN.instanceColor.needsUpdate = true;
    gInst.add(TREECROWN); gInst.add(TREETRUNK);
  }

  /* ══ 신호등 ══════════════════════════════════════════════════
     v308 — 신호등 폴대·등기는 정적 배경으로 그대로 둔다. 차가 없으니 위상을 돌릴
     이유도 없어 색은 한 번만 정한다(짝수 교차로 초록 · 홀수 교차로 빨강). */
  function buildSignals() {
    var n = D.SIGS ? D.SIGS.length : 0;
    if (!n) return;
    var pg = new THREE.CylinderGeometry(0.12, 0.14, 6.3, 5);
    pg.translate(0, 3.15, 0);
    SIGPOLE = new THREE.InstancedMesh(pg, new THREE.MeshLambertMaterial({ color: 0x59606b }), n);
    SIGPOLE.castShadow = true;
    var lg = whiteColors(new THREE.BoxGeometry(0.42, 1.25, 0.24));
    SIGLAMP = new THREE.InstancedMesh(lg, new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true }), n);
    for (var i = 0; i < n; i++) {
      var o = D.SIGS[i], gy = M.hgt(o.x, o.z);
      dummy.position.set(o.x, gy, o.z);
      dummy.rotation.set(0, Math.atan2(o.ux || 0, o.uz || 1), 0);
      dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      SIGPOLE.setMatrixAt(i, dummy.matrix);
      dummy.position.set(o.x, gy + 6.4, o.z);
      dummy.updateMatrix();
      SIGLAMP.setMatrixAt(i, dummy.matrix);
      var ph = (i % 2) ? 0 : 2;   /* v308 — 교차로마다 고정(짝 초록 · 홀 빨강) */
      if (ph === 2) tmpC.setRGB(0.22, 0.85, 0.36).convertSRGBToLinear();
      else tmpC.setRGB(0.92, 0.18, 0.12).convertSRGBToLinear();
      if (SIGLAMP.setColorAt) SIGLAMP.setColorAt(i, tmpC);
    }
    SIGPOLE.instanceMatrix.needsUpdate = true; SIGLAMP.instanceMatrix.needsUpdate = true;
    gLive.add(SIGPOLE); gLive.add(SIGLAMP);
  }

  /* ══ v313 · 우리 동 지면 그림자 (해 방향으로 늘어놓은 평면) ═══════
     그림자 맵(renderer.shadowMap)은 이 장면에서 깊이를 한 장도 적지 못한다
     (실측: 1536² 텍스처가 전부 255 — 캐스터가 그려지지 않는다. v306 이후 계속).
     그래서 '또렷한 건물 그림자'는 태양 방향으로 투영한 지면 폴리곤으로 직접 그린다.
     · 지붕 네 모서리를 해 방향으로 (높이/tan고도) 만큼 밀어 내린 점 + 발치 네 모서리의
       볼록껍질 → 실제 그림자와 같은 실루엣. 반투명 한 장이라 도로·잔디 위에 자연스럽게 얹힌다.
     · 우리 26개동 49윙 + 6구역 36윙 = 85장(삼각형 510개). 해가 바뀔 때만 다시 만든다. */
  var SHADOWQ = null, SHADOWKEY = '', DBGF = null;
  /* v315 — 그림자 끝단 페이드. 한 장의 반투명 면을 900m 까지 같은 진하기로 그리면
     단지 밖 주변을 일자로 뚫고 나가는 띠처럼 보인다(사용자 제보).
     버텍스마다 '발치에서 해 방향으로 간 거리'를 aFade 로 실어 보내고, 프래그먼트에서
     알파를 곱한다 — 발치 0.34 로 또렷하고, 170m 부터 그림자 끝(900m)까지 부드럽게 0.
     (MeshBasicMaterial 은 그대로 두고 onBeforeCompile 로 두 줄만 끼워 넣는다) */
  var matShadow = new THREE.MeshBasicMaterial({
    color: 0x1b2430, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12
  });
  matShadow.onBeforeCompile = function (sh) {
    matShadow.userData.fadePatch = true;
    sh.vertexShader = 'attribute float aFade;\nvarying float vFade;\n' + sh.vertexShader
      .replace('void main() {', 'void main() {\n\tvFade = aFade;');
    sh.fragmentShader = 'varying float vFade;\n' + sh.fragmentShader
      .replace('vec4 diffuseColor = vec4( diffuse, opacity );',
               'vec4 diffuseColor = vec4( diffuse, opacity * vFade );');
  };
  matShadow.needsUpdate = true;
  function shadowFade(t, f0, f1) {          /* 0..1 — t 가 f0 이하면 1, f1 이면 0 */
    if (t <= f0) return 1;
    if (t >= f1) return 0;
    var u = (t - f0) / (f1 - f0);
    return 1 - u * u * (3 - 2 * u);
  }
  function hull2(pts) {          /* 앤드루 모노톤 체인(볼록껍질) */
    if (pts.length < 3) return pts;
    var P = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
    var lo = [], up = [], i;
    for (i = 0; i < P.length; i++) {
      while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], P[i]) <= 0) lo.pop();
      lo.push(P[i]);
    }
    for (i = P.length - 1; i >= 0; i--) {
      while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], P[i]) <= 0) up.pop();
      up.push(P[i]);
    }
    lo.pop(); up.pop();
    return lo.concat(up);
  }
  function buildGroundShadows(alt, az) {
    var key = alt.toFixed(1) + '|' + az.toFixed(1);
    if (key === SHADOWKEY && SHADOWQ) return;
    SHADOWKEY = key;
    if (SHADOWQ) { gStatic.remove(SHADOWQ); SHADOWQ.geometry.dispose(); SHADOWQ = null; }
    if (alt < 2.5) return;                       /* 해가 지면 지면 그림자 없음 */
    var dir = M.sunVec(alt, az);
    if (dir.y < 0.03) return;
    var P = [], I = [], A = [], v = 0;
    /* 해의 수평 방향 단위벡터 — 그림자는 해의 반대쪽으로 뻗는다 */
    var hl = Math.hypot(dir.x, dir.z) || 1;
    var hx = -dir.x / hl, hz = -dir.z / hl;
    function wing(b, H) {
      var rot = (b.rot || 0) * Math.PI / 180, c = Math.cos(rot), s2 = Math.sin(rot);
      var hw = b.w / 2, hd = b.d / 2;
      var cs = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]];
      var base = [], roof = [], i, x, z, k, kmax = 0;
      var gy = (b.gyLow !== undefined ? b.gyLow : b.gy);
      var top = b.gy + H;
      for (i = 0; i < 4; i++) {
        x = b.x + cs[i][0] * c - cs[i][1] * s2;
        z = b.z + cs[i][0] * s2 + cs[i][1] * c;
        base.push([x, z]);
        k = Math.max(0, top - (surfY(x, z) + 1.0)) / dir.y;   /* 그 자리 지면에서의 높이 */
        if (k > 900) k = 900;
        if (k > kmax) kmax = k;
        roof.push([x - dir.x * k, z - dir.z * k]);
      }
      var hull = hull2(base.concat(roof));
      if (hull.length < 3) return;
      var y0 = 0, cnt = 0;
      for (i = 0; i < hull.length; i++) { y0 += surfY(hull[i][0], hull[i][1]); cnt++; }
      y0 = y0 / cnt + 0.75;                       /* 발치 평균 높이 + 0.75m (지면 기복 위) */
      /* 페이드 구간 — 발치 170m 까지는 그대로, 그림자 끝까지 옅어진다 */
      var f0 = 170, f1 = Math.max(f0 + 60, Math.min(900, kmax));
      DBGF = { f0: f0, f1: f1, kmax: +kmax.toFixed(1) };
      var bx = 0, bz = 0;
      for (i = 0; i < 4; i++) { bx += base[i][0] / 4; bz += base[i][1] / 4; }
      var base_i = v;
      for (i = 0; i < hull.length; i++) {
        P.push(hull[i][0], y0, hull[i][1]);
        var tt = (hull[i][0] - bx) * hx + (hull[i][1] - bz) * hz;
        A.push(shadowFade(tt < 0 ? 0 : tt, f0, f1));
        v++;
      }
      for (i = 1; i < hull.length - 1; i++) I.push(base_i, base_i + i, base_i + i + 1);
    }
    var i, j;
    for (i = 0; i < D.B.length; i++) wing(D.B[i], D.B[i].H);
    for (i = 0; i < D.Z6M.length; i++) wing(D.Z6M[i], D.Z6M[i].H);
    if (!I.length) return;
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('aFade', new THREE.Float32BufferAttribute(A, 1));
    g.setIndex(I);
    SHADOWQ = new THREE.Mesh(g, matShadow);
    SHADOWQ.name = 'gshadow';
    SHADOWQ.renderOrder = 2;
    SHADOWQ.frustumCulled = false;
    gStatic.add(SHADOWQ);
  }

  /* ══ 그림자 갱신 ════════════════════════════════════════════
     v311 — 사용자 제보(축소·이동 중 지붕과 지형·도로에 빗살무늬 음영).
     원인은 그림자 맵 한 texel 이 1.2m 나 되는 넓은 그림자 카메라(±900)와
     얕은 bias 였다. 카메라가 단지에 가까울수록 그림자 카메라를 좁혀 texel 을
     촘촘하게 만들고, bias·normalBias 를 함께 올려 자가 음영을 없앤다.
     (값은 window.__SG5_SBIAS / __SG5_SNB 로 검증 중 바꿔 볼 수 있다) */
  var lastSunKey = '';
  var SHADOW_EXT = 900;
  function sunUpdate(alt, az, mode, room, camDist) {
    var key = alt.toFixed(2) + '|' + az.toFixed(2) + '|' + mode + '|' + (room ? room.key : '') + '|' +
      (window.__SG5_SBIAS === undefined ? '' : window.__SG5_SBIAS) + '|' +
      (window.__SG5_SNB === undefined ? '' : window.__SG5_SNB) + '|' + Math.round(SHADOW_EXT);
    var dir = M.sunVec(alt, az);
    if (mode === 'window' && room) {
      /* 창가 — 방(10m)에 맞춘 좁은 그림자 카메라로 창틀 그림자·햇빛 웅덩이를 만든다 */
      var cx = room.x, cy = room.y + 1.2, cz = room.z;
      sun.target.position.set(cx, cy, cz);
      sun.position.set(cx + dir.x * 40, cy + Math.max(2, dir.y * 40), cz + dir.z * 40);
      sun.shadow.camera.left = -9; sun.shadow.camera.right = 9;
      sun.shadow.camera.top = 9; sun.shadow.camera.bottom = -9;
      sun.shadow.camera.near = 0.5; sun.shadow.camera.far = 120;
      sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.06;
      sun.shadow.mapSize.set(1024, 1024);
    } else {
      sun.target.position.set(350, 40, 250);
      /* v311 — 보이는 범위에 맞춰 조인다(가까이 볼수록 촘촘한 그림자).
         광원은 그 범위를 담을 만큼만 떨어뜨리고, 깊이 범위(near~far)를 좁게 잡는다.
         깊이 범위가 좁을수록 depth 정밀도가 올라가 지형·도로·옥상의 빗살무늬가 준다. */
      var cd = (camDist && isFinite(camDist)) ? camDist : 1200;
      var ext = Math.max(520, Math.min(980, cd * 0.78));
      SHADOW_EXT = ext;
      var L = ext * 1.62 + 380;
      sun.position.set(350 + dir.x * L, 40 + dir.y * L, 250 + dir.z * L);
      sun.shadow.camera.left = -ext; sun.shadow.camera.right = ext;
      sun.shadow.camera.top = ext; sun.shadow.camera.bottom = -ext;
      sun.shadow.camera.near = Math.max(120, L - ext * 1.62);
      sun.shadow.camera.far = L + ext * 1.62 + 320;
      /* v313 — texel 에 살짝만 비례하는 bias. v311 은 texel 1.1m × 2.0 + 0.5 = 2.8m 라
         지붕·차양·발치 같은 얇은 곳의 그림자가 통째로 사라졌다. 자가 음영은 아래
         shadowSide(앞면 컬링)가 막으므로 bias 는 '그림자가 떨어지는 거리'만 맞추면 된다. */
      var tx = (ext * 2) / Math.max(512, sun.shadow.mapSize.x);
      var ub = (window.__SG5_SBIAS !== undefined) ? +window.__SG5_SBIAS : -(0.00018 + 0.00035 * tx);
      var unb = (window.__SG5_SNB !== undefined) ? +window.__SG5_SNB : (0.16 + 0.13 * tx);
      sun.shadow.bias = ub; sun.shadow.normalBias = unb;
      sun.shadow.mapSize.set(1536, 1536);
    }
    sun.shadow.camera.updateProjectionMatrix();
    sun.target.updateMatrixWorld();

    var day = sstep(-3.0, 4.5, alt), high = sstep(6, 30, alt), dawn = sstep(-12.5, -3.5, alt);
    var warm = sstep(-2.5, 1.5, alt) * (1 - sstep(5, 16, alt));
    var dirI = sstep(-1.4, 3.5, alt);
    /* v313 — 그림자와 햇빛의 대비를 조금 벌린다(직사광 ↑, 하늘광 ↓).
       v311 은 그림자가 지면에서 거의 읽히지 않았다. */
    sun.intensity = 0.10 + 0.78 * dirI;
    sun.color.setRGB(1, 1 - 0.10 * warm, 1 - 0.30 * warm);
    hemi.intensity = 0.16 + 0.26 * day + 0.09 * high;
    amb.intensity = (THEME === 'dark' ? 0.045 : 0.05) + 0.045 * (1 - day);
    hemi.color.setHex(THEME === 'dark' ? 0x223046 : 0xdfeaf7);
    hemi.groundColor.setHex(THEME === 'dark' ? 0x0d1116 : 0x8d9484);
    skyMat.uniforms.sunDir.value.set(dir.x, dir.y, dir.z);
    skyMat.uniforms.sunAmt.value = Math.max(0, Math.min(1.2, 0.35 + 0.9 * dawn + 0.25 * (1 - high)));
    sunDisc.position.set(350 + dir.x * 3000, 40 + dir.y * 3000, 250 + dir.z * 3000);
    sunDisc.lookAt(camera.position);
    sunDisc.visible = alt > -4;
    sunDisc.material.opacity = 0.25 + 0.75 * Math.min(1, Math.max(0, (alt + 4) / 10));

    if (key !== lastSunKey) {
      lastSunKey = key;
      renderer.shadowMap.needsUpdate = true;
      buildGroundShadows(alt, az);          /* v313 — 지면 그림자(평면) 다시 만들기 */
    }
  }
  function sstep(a, b, x) { if (b <= a) return x >= b ? 1 : 0; var t = (x - a) / (b - a); t = t < 0 ? 0 : (t > 1 ? 1 : t); return t * t * (3 - 2 * t); }

  /* ══ v315 · 창가 방의 햇살 웅덩이(+창틀 그림자) ═════════════════
     사용자 제보: 204동 2002호에서 배지·수치와 미니 평면도·마루가 서로 다른 말을 한다.
     실측해 보면 이 장면의 그림자 맵은 깊이를 적지 못해(캐스터가 안 그려짐) 햇빛이
     창으로 들어와도 마루에 아무 표시가 없다 — 그래서 '햇빛'인데도 마루가 그늘과 똑같았다.
     지면 그림자와 같은 방식으로, 창 개구부를 해 방향으로 바닥에 투영한 웅덩이를
     직접 깐다. 창짝(멀리언) 사이를 따로 그려 그 틈이 창틀 그림자로 남는다. */
  var SUNPOOL = null, POOLKEY = '';
  /* v317 — 마루 햇살은 단색 판이 아니라 빛의 세기가 버텍스마다 다른 판이다.
     · 창에서 멀어질수록 서서히 옅어진다(자연스러운 그라데이션)
     · 창틀(멀리언) 자리는 소프트한 그림자 띠로 남는다
     · 마루 결 방향의 미세한 명암이 비쳐 판처럼 보이지 않는다 */
  var matPool = new THREE.ShaderMaterial({
    uniforms: {
      uCol: { value: new THREE.Color(0xffe7bb) },
      uAmt: { value: 0.62 }
    },
    vertexShader:
      'attribute float aA; attribute float aG;\n' +
      'varying float vA; varying float vG;\n' +
      'void main(){ vA = aA; vG = aG; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader:
      'uniform vec3 uCol; uniform float uAmt; varying float vA; varying float vG;\n' +
      'void main(){ float g = 0.90 + 0.10 * vG; float k = vA * uAmt * g;\n' +
      '  gl_FragColor = vec4(uCol * k, k); }',
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -16
  });
  function clipPolyRect(poly, u0, u1, d0, d1) {
    function clip(pts, inside, inter) {
      var out = [], i;
      for (i = 0; i < pts.length; i++) {
        var a = pts[i], b = pts[(i + 1) % pts.length];
        var ai = inside(a), bi = inside(b);
        if (ai) out.push(a);
        if (ai !== bi) out.push(inter(a, b));
      }
      return out;
    }
    var p = poly;
    p = clip(p, function (q) { return q[0] >= u0; }, function (a, b) { var t = (u0 - a[0]) / (b[0] - a[0]); return [u0, a[1] + (b[1] - a[1]) * t]; });
    p = clip(p, function (q) { return q[0] <= u1; }, function (a, b) { var t = (u1 - a[0]) / (b[0] - a[0]); return [u1, a[1] + (b[1] - a[1]) * t]; });
    p = clip(p, function (q) { return q[1] >= d0; }, function (a, b) { var t = (d0 - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t, d0]; });
    p = clip(p, function (q) { return q[1] <= d1; }, function (a, b) { var t = (d1 - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t, d1]; });
    return p;
  }
  function updateSunPool(room, alt, az, sunlit) {
    var key = room.key + '|' + alt.toFixed(1) + '|' + az.toFixed(1) + '|' + (sunlit ? 1 : 0) + '|' + P.dk;
    if (key === POOLKEY) return;
    POOLKEY = key;
    if (SUNPOOL) { gRoom.remove(SUNPOOL); SUNPOOL.geometry.dispose(); SUNPOOL = null; }
    if (!sunlit || alt <= 1.2) return;
    matPool.uniforms.uAmt.value = P.dk ? 0.52 : 0.66;
    matPool.uniforms.uCol.value.setHex(P.dk ? 0xffd79a : 0xffe7bb).convertSRGBToLinear();
    var b = room.b, F = room.F, bay = room.bay;
    var D0 = F.D0, DEP = D0 - 5.2, SILL = 0.28, HEAD = 2.30;
    var sv = M.sunVec(alt, az);
    if (sv.y <= 0.04) return;
    if (sv.x * F.nx + sv.z * F.nz <= 0.07) return;
    var nm = Math.max(1, bay.mul | 0), A0 = bay.wa0, A1 = bay.wa1;
    var gap = Math.min(0.075, (A1 - A0) / nm * 0.22);
    /* 창틀(멀리언) 중심선들 — 이 선에서 가까울수록 빛이 약하다(소프트 그림자) */
    var mull = [];
    for (var mi = 0; mi <= nm; mi++) mull.push(A0 + (A1 - A0) * mi / nm);
    function fadeAt(u, dep) {
      var depth = Math.max(0, D0 - dep);
      var depthF = 0.24 + 0.76 * Math.exp(-depth / 1.45);         /* 창에서 멀수록 옅게 */
      var dm = 1e9;
      for (var q = 0; q < mull.length; q++) dm = Math.min(dm, Math.abs(u - mull[q]));
      var mullF = 0.26 + 0.74 * sstep(0.0, 0.24, dm);              /* 창틀 그림자 띠(부드럽게) */
      /* 웅덩이 테두리 페더 — 방 네 벽과 만나는 자리가 칼처럼 자르이지 않게 */
      var dEdge = Math.min(u - (bay.u0 + 0.05), (bay.u1 - 0.05) - u,
                           dep - (DEP + 0.08), (D0 - 0.04) - dep);
      var edgeF = sstep(0.0, 0.30, dEdge);
      return Math.max(0, Math.min(1, depthF * mullF * edgeF));
    }
    var pos = [], aa = [], gg = [], k;
    for (k = 0; k < nm; k++) {
      var ua = A0 + (A1 - A0) * k / nm + (k === 0 ? 0 : gap);
      var ub = A0 + (A1 - A0) * (k + 1) / nm - (k === nm - 1 ? 0 : gap);
      if (ub - ua < 0.05) continue;
      var poly = [], cs = [[ua, SILL], [ub, SILL], [ub, HEAD], [ua, HEAD]], i;
      for (i = 0; i < 4; i++) {
        var u = cs[i][0], v = cs[i][1], tt = v / sv.y;
        var px = b.x + F.tx * u + F.nx * D0 - sv.x * tt;
        var pz = b.z + F.tz * u + F.nz * D0 - sv.z * tt;
        poly.push([(px - b.x) * F.tx + (pz - b.z) * F.tz, (px - b.x) * F.nx + (pz - b.z) * F.nz]);
      }
      poly = clipPolyRect(poly, bay.u0 + 0.05, bay.u1 - 0.05, DEP + 0.08, D0 - 0.04);
      if (poly.length < 3) continue;
      for (i = 1; i < poly.length - 1; i++) {
        var tri = [poly[0], poly[i], poly[i + 1]], j;
        for (j = 0; j < 3; j++) {
          var q2 = tri[j];
          pos.push(b.x + F.tx * q2[0] + F.nx * q2[1], F.baseY + 0.012, b.z + F.tz * q2[0] + F.nz * q2[1]);
          aa.push(fadeAt(q2[0], q2[1]));
          gg.push(Math.sin(q2[0] * 7.2) * 0.5 + 0.5);
        }
      }
    }
    if (!pos.length) return;
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aA', new THREE.Float32BufferAttribute(aa, 1));
    g.setAttribute('aG', new THREE.Float32BufferAttribute(gg, 1));
    SUNPOOL = new THREE.Mesh(g, matPool);
    SUNPOOL.name = 'sunpool';
    SUNPOOL.renderOrder = 3;
    SUNPOOL.frustumCulled = false;
    gRoom.add(SUNPOOL);
  }

  /* ══ 창가 방 ════════════════════════════════════════════════ */
  var ROOMKEY = '';
  function buildRoom(room) {
    wipe(gRoom);
    SUNPOOL = null; POOLKEY = '';
    var gb = new GB();
    var b = room.b, F = room.F, bay = room.bay;
    var y0 = F.baseY, D0 = F.D0, DEP = D0 - 5.2;
    function P3(u, v, dep) {
      return [b.x + F.tx * u + F.nx * dep, y0 + v, b.z + F.tz * u + F.nz * dep];
    }
    var U0 = bay.u0, U1 = bay.u1, A0 = bay.wa0, A1 = bay.wa1;
    var SILL = 0.28, HEAD = 2.30, H = 2.62;
    var cFloor = P.dk ? [0.10, 0.11, 0.13] : [0.50, 0.39, 0.28];
    var cWall = P.dk ? [0.145, 0.16, 0.185] : [0.74, 0.72, 0.68];
    var cWallL = P.dk ? [0.115, 0.13, 0.155] : [0.67, 0.655, 0.62];
    var cCeil = P.dk ? [0.10, 0.11, 0.13] : [0.60, 0.595, 0.575];
    /* 바닥 */
    gb.quad(P3(U0, 0, D0), P3(U1, 0, D0), P3(U1, 0, DEP), P3(U0, 0, DEP), cFloor);
    /* 천장 */
    gb.quad(P3(U0, H, D0), P3(U1, H, D0), P3(U1, H, DEP), P3(U0, H, DEP), cCeil);
    /* 안쪽 벽 */
    gb.quad(P3(U0, 0, DEP), P3(U1, 0, DEP), P3(U1, H, DEP), P3(U0, H, DEP), cWallL);
    /* 옆벽 */
    gb.quad(P3(U0, 0, DEP), P3(U0, H, DEP), P3(U0, H, D0), P3(U0, 0, D0), cWall);
    gb.quad(P3(U1, 0, DEP), P3(U1, H, DEP), P3(U1, H, D0), P3(U1, 0, D0), cWallL);
    /* 창호 벽 — 개구부 둘레 네 조각 */
    gb.quad(P3(U0, 0, D0), P3(A0, 0, D0), P3(A0, H, D0), P3(U0, H, D0), cWall);
    gb.quad(P3(A1, 0, D0), P3(U1, 0, D0), P3(U1, H, D0), P3(A1, H, D0), cWallL);
    gb.quad(P3(A0, 0, D0), P3(A1, 0, D0), P3(A1, SILL, D0), P3(A0, SILL, D0), cWallL);
    gb.quad(P3(A0, HEAD, D0), P3(A1, HEAD, D0), P3(A1, H, D0), P3(A0, H, D0), cWallL);
    /* 창틀 격자(멀리언) */
    var frameC = P.dk ? [0.32, 0.34, 0.37] : [0.95, 0.945, 0.93];
    var th = 0.05;
    gb.quad(P3(A0, SILL, D0), P3(A1, SILL, D0), P3(A1, SILL + 0.09, D0), P3(A0, SILL + 0.09, D0), frameC);
    gb.quad(P3(A0, HEAD - 0.09, D0), P3(A1, HEAD - 0.09, D0), P3(A1, HEAD, D0), P3(A0, HEAD, D0), frameC);
    var nm = Math.max(1, bay.mul | 0), k;
    for (k = 0; k <= nm; k++) {
      var uu = A0 + (A1 - A0) * (k / nm);
      var uw = (k === 0 || k === nm) ? th * 2.4 : th;
      gb.quad(P3(uu - uw, SILL, D0), P3(uu + uw, SILL, D0), P3(uu + uw, HEAD, D0), P3(uu - uw, HEAD, D0), frameC);
    }
    /* 창대 */
    gb.quad(P3(A0 - 0.12, SILL, D0 + 0.22), P3(A1 + 0.12, SILL, D0 + 0.22), P3(A1 + 0.12, SILL, D0), P3(A0 - 0.12, SILL, D0), frameC);
    var m = gb.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    if (m) { m.castShadow = true; m.receiveShadow = true; gRoom.add(m); }
    /* 마루 널 — 얇은 띠 */
    var gb2 = new GB(), np = Math.max(10, Math.round((U1 - U0) / 0.22));
    for (k = 0; k < np; k++) {
      var pu0 = U0 + (U1 - U0) * k / np, pu1 = U0 + (U1 - U0) * (k + 1) / np;
      var tone = P.dk ? 0.10 + (k % 4) * 0.006 : 0.52 + (k % 5) * 0.020;
      gb2.quad(P3(pu0, 0.004, D0), P3(pu1, 0.004, D0), P3(pu1, 0.004, DEP), P3(pu0, 0.004, DEP),
               [cFloor[0] * (1 + tone - cFloor[0]), cFloor[1] * (1 + tone - cFloor[0]), cFloor[2] * (1 + tone - cFloor[0])]);
    }
    var m2 = gb2.mesh(new THREE.MeshLambertMaterial({ vertexColors: true }), false);
    if (m2) { m2.receiveShadow = true; m2.castShadow = false; gRoom.add(m2); }

    /* v317 — 창밖 베란다: 세라믹 타일 바닥 + 가는 난간. 창가에 깊이가 생긴다. */
    var OUT0 = D0 + 0.04, OUT1 = D0 + 1.45;
    var T0 = A0 - 0.24, T1 = A1 + 0.24;
    var yT = SILL + 0.02;                       /* 베란다 바닥은 창턱 높이 */
    var gb3 = new GB();
    var tx = Math.max(2, Math.round((T1 - T0) / 0.64)), tz = Math.max(1, Math.round((OUT1 - OUT0) / 0.64));
    gb3.quad(P3(T0, yT, OUT0), P3(T1, yT, OUT0), P3(T1, yT, OUT1), P3(T0, yT, OUT1), [1, 1, 1], [0, 0, tx, tz]);
    var mt = gb3.mesh(matTile, false);
    if (mt) { mt.receiveShadow = true; mt.castShadow = false; gRoom.add(mt); }
    /* 난간 — 유리(연한 반투명) + 위쪽 가는 금속 손잡이 */
    var gb4 = new GB();
    var railC = P.dk ? [0.34, 0.36, 0.39] : [0.82, 0.83, 0.85];
    var railY = yT + 1.02;
    gb4.quad(P3(T0, railY, OUT1 - 0.03), P3(T1, railY, OUT1 - 0.03), P3(T1, railY + 0.05, OUT1 - 0.03), P3(T0, railY + 0.05, OUT1 - 0.03), railC);
    var mr = gb4.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), false);
    if (mr) { mr.castShadow = false; mr.receiveShadow = true; gRoom.add(mr); }
    var gbG = new GB();
    gbG.quad(P3(T0, yT + 0.04, OUT1 - 0.03), P3(T1, yT + 0.04, OUT1 - 0.03), P3(T1, railY, OUT1 - 0.03), P3(T0, railY, OUT1 - 0.03), [1, 1, 1]);
    var mg = gbG.mesh(new THREE.MeshLambertMaterial({
      color: P.dk ? 0x8fa6bb : 0xdfeaf4, transparent: true, opacity: P.dk ? 0.16 : 0.22, side: THREE.DoubleSide
    }), false);
    if (mg) { mg.castShadow = false; mg.receiveShadow = false; gRoom.add(mg); }

    /* v317 — 실내 몰딩: 걸레받이 · 천장 코브(벽과 마루의 경계를 살린다) */
    var moldC = P.dk ? [0.21, 0.22, 0.24] : [0.93, 0.925, 0.915];
    var gb5 = new GB();
    gb5.quad(P3(U0, 0, DEP), P3(U1, 0, DEP), P3(U1, 0.105, DEP), P3(U0, 0.105, DEP), moldC);
    gb5.quad(P3(U0, 0.0, D0), P3(U0, 0.105, D0), P3(U0, 0.105, DEP), P3(U0, 0.0, DEP), moldC);
    gb5.quad(P3(U1, 0.0, D0), P3(U1, 0.105, D0), P3(U1, 0.105, DEP), P3(U1, 0.0, DEP), moldC);
    gb5.quad(P3(U0, H - 0.07, DEP), P3(U1, H - 0.07, DEP), P3(U1, H, DEP), P3(U0, H, DEP), moldC);
    var mm = gb5.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), false);
    if (mm) { mm.castShadow = false; mm.receiveShadow = true; gRoom.add(mm); }
    ROOMKEY = room.key;
  }

  /* ══ v308 — 차량 갱신 함수 없음 ═══════════════════════════════
     updateCars(도로 위 142대)·updateSignals(신호 위상)을 걷었다.
     장면에 움직이는 것이 없으므로 정지 상태에서 render 자체를 부르지 않는다. */

  /* ══ 크기 ════════════════════════════════════════════════════ */
  var CSSW = 0, CSSH = 0, PIXR = 1;
  function resize(w, h, dpr) {
    var nd = dpr || 1;
    var pw = Math.max(8, Math.round(w * nd)), ph = Math.max(8, Math.round(h * nd));
    /* v307 — 버퍼가 실제로 새로 잡혔을 때만 '아직 안 그렸다'로 본다.
       (같은 크기로 다시 부르는 ResizeObserver 때문에 resizedAt 만 앞으로 가면
        멀쩡한 화면을 '빈 화면'으로 오판해 불필요한 재그리기를 만든다) */
    var changed = (pw !== canvas.width || ph !== canvas.height || nd !== PIXR);
    CSSW = w; CSSH = h; PIXR = nd;
    renderer.setPixelRatio(PIXR);
    renderer.setSize(w, h, false);
    if (canvas.width !== pw) canvas.width = pw;
    if (canvas.height !== ph) canvas.height = ph;
    if (changed) resizedAt = performance.now();
    camera.aspect = w / Math.max(1, h);
  }

  /* ══ 스태틱 빌드 ════════════════════════════════════════════ */
  function buildStatic() {
    wipe(gStatic);
    P = pal();
    GPATCH = new GB();
    GPITCHM = new GB();
    buildGroundBase();
    buildHills();
    buildTerrain();
    buildSkirt();
    buildContours();
    buildDistrict();
    buildRoads();
    buildWalkways();
    buildGroundFeatures();
    buildAmenities();
    /* v311 — 모아 둔 대지·학교·블록 패치를 한 번에 그린다 */
    var pmAll = GPATCH.mesh(matFlat2, false);
    if (pmAll) { pmAll.name = 'patches'; pmAll.castShadow = false; pmAll.receiveShadow = true; gStatic.add(pmAll); }
    GPATCH = null;
    /* v320.2 — 운동장 페인트 선(하프라인·센터서클). matLine 의 polygonOffset 으로 판 위에 얹는다 */
    var pmLine = GPITCHM.mesh(matLine, false);
    if (pmLine) { pmLine.name = 'pitchmarks'; pmLine.castShadow = false; pmLine.receiveShadow = false; gStatic.add(pmLine); }
    GPITCHM = null;
    skyMat.uniforms.cTop.value.setHex(P.sky.top).convertSRGBToLinear();
    skyMat.uniforms.cMid.value.setHex(P.sky.mid).convertSRGBToLinear();
    skyMat.uniforms.cHor.value.setHex(P.sky.hor).convertSRGBToLinear();
    skyMat.uniforms.sunCol.value.setHex(0xffd9a0).convertSRGBToLinear();
    scene.fog.color.setHex(P.sky.hor);
    renderer.setClearColor(P.sky.hor, 1);
    hemi.groundColor.setHex(THEME === 'dark' ? 0x0d1116 : 0x8d9484);
    lastSunKey = '';
  }
  function rebuildAll() {
    SHADOWKEY = ''; SHADOWQ = null;      /* v313 — 테마·계절이 바뀌면 지면 그림자도 다시 */
    buildStatic();
    buildOurBuildings();
    buildNeighbors();
    buildTrees();
    buildSignals();
    updateBlkFilter();
  }
  var blkSel = -1;
  function updateBlkFilter() {
    for (var i = 0; i < DONGMESH.length; i++) {
      var dg = D.D[i];
      DONGMESH[i].visible = (blkSel < 0 || dg.blk === blkSel);
    }
    if (ROOFMESH) ROOFMESH.visible = true;
  }

  /* ══ 렌더 ════════════════════════════════════════════════════ */
  var lastMs = 0, lastCalls = 0, lastTris = 0, frameN = 0;
  var resizedAt = 0, renderedAt = -1;
  var ctxLost = false, ctxLostN = 0, ctxRestored = 0;
  var DBG = { stat: 1, inst: 1, build: 1, live: 1, sky: 1 };
  function applyCamera(o) {
    camera.position.set(o.cam.x, o.cam.y, o.cam.z);
    camera.up.set(o.upv.x, o.upv.y, o.upv.z);
    V3.set(o.cam.x + o.fwd.x, o.cam.y + o.fwd.y, o.cam.z + o.fwd.z);
    camera.lookAt(V3);
    camera.fov = 2 * Math.atan((o.VH * 0.5) / Math.max(40, o.focal)) * 180 / Math.PI;
    camera.near = o.mode === 'window' ? 0.06 : 1.5;   /* v320.2 — 단지 뷰 근평면 0.6→1.5(깊이 정밀도 2.5배, 최소 카메라 거리 70m 라 안전) */
    camera.far = 7200;
    camera.updateProjectionMatrix();
    /* v273 의 VCY(하단 독 보정)를 그대로 재현 — 투영 중심을 위로 올린다 */
    var e = camera.projectionMatrix.elements;
    e[9] = -2 * (o.cy || 0) / Math.max(1, o.VH);
    skyDome.position.copy(camera.position);
  }
  function render(o) {
    var t0 = performance.now();
    if (ctxLost) return false;              /* v307 — 잃은 컨텍스트로 render 하면 예외가 쌓인다 */
    if (o.season !== SEASON || o.theme !== THEME) {
      SEASON = o.season; THEME = o.theme;
      rebuildAll();
      ROOMKEY = '';
    }
    if (o.blk !== blkSel) { blkSel = o.blk; updateBlkFilter(); }
    applyCamera(o);
    var camDist = Math.sqrt(Math.pow(o.cam.x - 350, 2) + Math.pow(o.cam.y - 40, 2) + Math.pow(o.cam.z - 250, 2));
    sunUpdate(o.sun.alt, o.sun.az, o.mode, o.room, camDist);
    if (o.mode === 'window') {
      gBuild.visible = true;
      if (DONGMESH[o.selDong]) DONGMESH[o.selDong].visible = false;
      if (o.room && o.room.key !== ROOMKEY) buildRoom(o.room);
      if (o.room) { try { updateSunPool(o.room, o.sun.alt, o.sun.az, o.room.sunlit !== false); } catch (e) {} }
      gRoom.visible = true;
      gLive.visible = false;
      sunDisc.visible = o.sun.alt > -4;
      if (o.sun.alt > -4) sunDisc.lookAt(camera.position);
    } else {
      gBuild.visible = true;
      if (DONGMESH[o.selDong]) DONGMESH[o.selDong].visible = blkSel < 0 || D.D[o.selDong].blk === blkSel;
      updateBlkFilter();
      gRoom.visible = false;
      gLive.visible = true;
    }
    gStatic.visible = !!DBG.stat; gInst.visible = !!DBG.inst;
    gBuild.visible = !!DBG.build; gLive.visible = !!DBG.live; skyDome.visible = !!DBG.sky;
    renderer.render(scene, camera);
    lastMs = performance.now() - t0;
    var inf = renderer.info.render;
    lastCalls = inf.calls; lastTris = inf.triangles;
    renderedAt = performance.now();
    frameN++;
  }
  function info() {
    var gl = renderer.getContext();
    var dbg = gl.getExtension('WEBGL_debug_renderer_info');
    return {
      calls: lastCalls, triangles: lastTris, ms: +lastMs.toFixed(2), frames: frameN,
      renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'webgl',
      map: sun.shadow.mapSize.x, dpr: PIXR
    };
  }
  /* v307 — 검증용 상세: 그룹별 삼각형·버퍼 해상도·GPU 메모리 추정·그림자 설정 */
  function triOf(o) {
    if (!o || !o.geometry) return 0;
    var g = o.geometry, n = g.index ? g.index.count / 3 : (g.attributes.position ? g.attributes.position.count / 3 : 0);
    if (o.isInstancedMesh) n *= o.count;
    return Math.round(n);
  }
  function groupStats(g) {
    var t = 0, c = 0;
    for (var i = 0; i < g.children.length; i++) { t += triOf(g.children[i]); c++; }
    return { tris: t, objs: c };
  }
  function stats() {
    var w = canvas.width, h = canvas.height;
    var aa = !!renderer.getContextAttributes().antialias;
    var colorB = w * h * 4 * (aa ? 4 : 1);          /* 색 버퍼(MSAA 면 ×4) */
    var depthB = w * h * 4 * (aa ? 4 : 1);          /* 깊이·스텐실 */
    var shB = sun.shadow.mapSize.x * sun.shadow.mapSize.y * 4;
    var css = { w: Math.round(CSSW), h: Math.round(CSSH) };
    return {
      triangles: lastTris, calls: lastCalls, ms: +lastMs.toFixed(2),
      buffer: { px: [w, h], css: css, dpr: PIXR },
      vram: { colorMB: +(colorB / 1048576).toFixed(1), depthMB: +(depthB / 1048576).toFixed(1),
              shadowMB: +(shB / 1048576).toFixed(1), totalMB: +((colorB + depthB + shB) / 1048576).toFixed(1) },
      aa: aa, shadow: { size: sun.shadow.mapSize.x, type: renderer.shadowMap.type === THREE.PCFSoftShadowMap ? 'PCFSoft' : (renderer.shadowMap.type === THREE.PCFShadowMap ? 'PCF' : 'basic'),
        bias: sun.shadow.bias, nBias: sun.shadow.normalBias, ext: SHADOW_EXT, map: !!sun.shadow.map,
        auto: renderer.shadowMap.autoUpdate, en: renderer.shadowMap.enabled },
      groups: { stat: groupStats(gStatic), inst: groupStats(gInst), build: groupStats(gBuild), live: groupStats(gLive), room: groupStats(gRoom) },
      counts: { nb: D.NB.length, nbRoof: NBROOF ? NBROOF.count : 0, trees: D.TREES.length, wings: D.D.length }
    };
  }

  /* ══ 시작 ════════════════════════════════════════════════════ */
  try {
    rebuildAll();
  } catch (e) {
    return { ok: false, reason: 'build-fail:' + (e && e.message) };
  }
  /* WebGL 컨텍스트 복구 */
  canvas.addEventListener('webglcontextlost', function (ev) {
    ev.preventDefault();
    /* 다음 프레임에 다시 그리면 three 가 자원을 새로 올린다 */
    ctxLost = true; ctxLostN++;
    try {
      console.warn('sg5-sun3d: webglcontextlost', (ev && ev.statusMessage) || '',
                   'tri=' + lastTris, 'buf=' + canvas.width + 'x' + canvas.height);
    } catch (e) {}
    lastSunKey = '';
  }, false);
  canvas.addEventListener('webglcontextrestored', function () {
    ctxLost = false; ctxRestored++;
    lastSunKey = '';
  }, false);

  return {
    ok: true,
    render: render,
    resize: resize,
    info: info,
    stats: stats,
    /* v307 — 컨텍스트를 잃었는가. 잃은 채 90프레임을 넘기면 앱이 Canvas 2D 로 내려선다. */
    state: function () { return { lost: ctxLost, lostN: ctxLostN, restored: ctxRestored, t: frameN }; },
    vis: function (name, on) {
      var n = 0;
      gStatic.children.forEach(function (m) { if (m.name === name) { m.visible = !!on; n++; } });
      gBuild.children.forEach(function (m) { if (m.name === name) { m.visible = !!on; n++; } });
      gInst.children.forEach(function (m) { if (m.name === name) { m.visible = !!on; n++; } });
      return n;
    },
    meshes: function () {
      var out = [];
      gStatic.children.forEach(function (m) {
        if (!m.geometry) return;
        m.geometry.computeBoundingBox();
        var bb = m.geometry.boundingBox;
        out.push({ name: m.name || '?', vis: m.visible, verts: m.geometry.attributes.position.count,
          col: m.material && m.material.color ? m.material.color.getHexString() : null,
          bb: bb ? [Math.round(bb.min.x), Math.round(bb.min.y), Math.round(bb.min.z), Math.round(bb.max.x), Math.round(bb.max.y), Math.round(bb.max.z)] : null });
      });
      return out;
    },
    debug: function () {
      return {
        cam: camera.position.toArray(), fov: camera.fov, aspect: camera.aspect,
        proj: camera.projectionMatrix.elements.slice(0, 12),
        sky: { top: skyMat.uniforms.cTop.value.getHexString(), mid: skyMat.uniforms.cMid.value.getHexString(), hor: skyMat.uniforms.cHor.value.getHexString() },
        sun: sun.position.toArray(), sunI: sun.intensity, hemiI: hemi.intensity, ambI: amb.intensity,
        groups: { stat: gStatic.children.length, build: gBuild.children.length, inst: gInst.children.length, live: gLive.children.length },
        fog: scene.fog.color.getHexString(),
        podium: null
      };
    },
    /* 버퍼가 새로 잡힌 뒤 아직 한 번도 그리지 않았으면 '빈 화면'이다 —
       v301 이후 마운트가 이 값으로 다시 그리기를 건다(흰 화면 자가 복구). */
    blank: function () { return !(renderedAt >= resizedAt && lastCalls > 0); },
    /* 2D 화면(4베이 단면)을 대신 그린 프레임 — 빈 화면 판정에서 제외한다 */
    skip: function () { renderedAt = performance.now(); return true; },
    /* v313 검증용 — 지면 함수·격자 경계·스커트 프로파일 */
    ground: function (x, z) { return { surf: surfY(x, z), n: M.groundAt(x, z), box: bbox(), inBox: inBox(x, z) }; },
    layer: function (name, on) {
      if (name in DBG) { DBG[name] = on ? 1 : 0; lastSunKey = ''; }
      if (name === 'shadow') { renderer.shadowMap.enabled = !!on; lastSunKey = ''; }
      if (name === 'shauto') { renderer.shadowMap.autoUpdate = !!on; lastSunKey = ''; }
      if (name === 'shstat') { return { ext: SHADOW_EXT, bias: sun.shadow.bias, nBias: sun.shadow.normalBias,
        near: sun.shadow.camera.near, far: sun.shadow.camera.far, size: sun.shadow.mapSize.x }; }
      if (name === 'shinfo') { return { auto: renderer.shadowMap.autoUpdate, need: renderer.shadowMap.needsUpdate, map: !!(sun.shadow && sun.shadow.map), size: sun.shadow.mapSize.x, cam: [sun.shadow.camera.left, sun.shadow.camera.right, sun.shadow.camera.near, sun.shadow.camera.far] }; }
      if (name === 'map') { matWall.map = on ? FACADE : null; matWall.needsUpdate = true; }
      /* v313 검증용 — 컬링 해제(프러스텀 의심 규명) */
      if (name === 'shnofrust') {
        var n0 = 0;
        [gBuild, gInst, gStatic].forEach(function (g) {
          g.children.forEach(function (m) { m.frustumCulled = false; n0++; });
        });
        lastSunKey = ''; return { off: n0 };
      }
      /* v313 검증용 — 그림자 맵에 실제로 깊이가 찼는지 픽셀을 읽는다 */
      if (name === 'shread') {
        var sm = sun.shadow.map;
        if (!sm) return { none: true };
        var w = Math.min(96, sm.width), h = Math.min(96, sm.height);
        var buf = new Uint8Array(4 * w * h);
        try { renderer.readRenderTargetPixels(sm, 0, 0, w, h, buf); } catch (e) { return { err: '' + e }; }
        var mn = 255, mx = 0, nz = 0;
        for (var i = 0; i < buf.length; i += 4) {
          var v = buf[i];
          if (v < mn) mn = v; if (v > mx) mx = v; if (v !== 255) nz++;
        }
        return { w: sm.width, h: sm.height, min: mn, max: mx, nonWhite: nz, total: w * h, cast: sun.castShadow };
      }
      /* v315 검증용 — 지면 그림자 페이드(aFade) 분포와 셰이더 패치 적용 여부 */
      if (name === 'gshadefade') {
        if (!SHADOWQ) return { none: true };
        var at = SHADOWQ.geometry.attributes.aFade;
        if (!at) return { attr: false };
        var a = at.array, mn2 = 9, mx2 = -9, s2 = 0;
        for (var k = 0; k < a.length; k++) { if (a[k] < mn2) mn2 = a[k]; if (a[k] > mx2) mx2 = a[k]; s2 += a[k]; }
        return { attr: true, n: a.length, min: +mn2.toFixed(3), max: +mx2.toFixed(3),
          avg: +(s2 / a.length).toFixed(3), patched: !!(matShadow.userData && matShadow.userData.fadePatch),
          opacity: matShadow.opacity, dbg: DBGF, key: SHADOWKEY };
      }
      /* v313 검증용 — 그림자 패스 앞면 컬링 on/off */
      if (name === 'shside') {
        var sd = on ? THREE.BackSide : THREE.FrontSide;
        matWall.shadowSide = sd; matTree.shadowSide = sd; lastSunKey = '';
        if (ROOFMESH) ROOFMESH.material.shadowSide = sd;
        return { side: on ? 'back' : 'front' };
      }
      return true;
    },
    setSeason: function (s) { SEASON = s; rebuildAll(); ROOMKEY = ''; },
    setTheme: function (t) { THEME = t; rebuildAll(); ROOMKEY = ''; },
    rebuildRoom: function () { ROOMKEY = ''; },
    /* v307 — 2D 로 내려설 때 GPU 메모리를 즉시 돌려준다(잃은 컨텍스트의 자원이 남지 않게) */
    dispose: function () {
      try { renderer.shadowMap.enabled = false; } catch (e) {}
      try { renderer.forceContextLoss(); } catch (e) {}
      try { renderer.dispose(); } catch (e) {}
      try { canvas.width = canvas.height = 8; } catch (e) {}
    }
  };
};
