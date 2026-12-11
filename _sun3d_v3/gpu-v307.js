/* ══════════════════════════════════════════════════════════════════════════
   서금사5구역 · 3D 일조량 — WebGL(Three.js) GPU 엔진 v307
   ─────────────────────────────────────────────────────────────────────────
   v305까지의 Canvas 2D 렌더러를 GPU 3D로 바꾼다. 데이터·일조 계산·UI는
   원본(sample-sun3d-v3.html) 것을 그대로 넘겨받아 쓴다.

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
   · 차량 142대: InstancedMesh 행렬만 갱신(차체·캐빈·후미등 3 draw).
   · 창가: 방(벽·바닥·천장·창틀)을 3D 메쉬로 세우고, 좁힌 그림자 카메라로 창을 통해
     들어오는 햇빛 웅덩이를 실제 그림자로 만든다.

   window.__SG5_GPU_ENGINE(M) → 엔진 객체
   M = { THREE, canvas, data, hgt, groundAt, sunVec, floorH, roofH }
   ══════════════════════════════════════════════════════════════════════════ */
window.__SG5_GPU_ENGINE = function (M) {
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
  /* v307 — PCFSoft(9-tap) → PCF(4-tap). 그림자 지도도 1024²로(VRAM 1/4). */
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
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 1.6;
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
  var skyDome = new THREE.Mesh(new THREE.SphereGeometry(4200, 28, 16), skyMat);
  skyDome.frustumCulled = false;
  skyDome.renderOrder = -10;
  scene.add(skyDome);
  scene.fog = new THREE.Fog(0xcfe0f0, 900, 4200);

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
    var S = 128, c = document.createElement('canvas');
    c.width = S; c.height = S;
    var x = c.getContext('2d');
    x.fillStyle = '#f0eee8'; x.fillRect(0, 0, S, S);
    /* 층 슬래브 두 줄 */
    x.fillStyle = '#dcd9d1'; x.fillRect(0, S * 0.45, S, S * 0.07);
    x.fillStyle = '#dcd9d1'; x.fillRect(0, S * 0.95, S, S * 0.05);
    /* 베이 두 개 × 층 두 개 = 창 네 짝 */
    for (var fy = 0; fy < 2; fy++) {
      for (var fx = 0; fx < 2; fx++) {
        var wx = S * (0.06 + fx * 0.5), ww = S * 0.40;
        var wy = S * (0.06 + fy * 0.5), wh = S * 0.36;
        var g = x.createLinearGradient(wx, wy, wx + ww, wy + wh);
        g.addColorStop(0, '#c3d4e0');
        g.addColorStop(0.5, '#dde8f0');
        g.addColorStop(1, '#b5c8d8');
        x.fillStyle = g; x.fillRect(wx, wy, ww, wh);
        x.strokeStyle = 'rgba(255,255,255,0.85)'; x.lineWidth = 1.6;
        x.strokeRect(wx, wy, ww, wh);
        /* 가운데 설주 */
        x.fillStyle = 'rgba(255,255,255,0.7)'; x.fillRect(wx + ww * 0.49, wy, 1.4, wh);
        /* 발코니 파라펫 */
        x.fillStyle = '#eae7df'; x.fillRect(wx - 1, wy + wh, ww + 2, S * 0.035);
        x.fillStyle = 'rgba(150,148,142,0.22)'; x.fillRect(wx - 1, wy + wh + S * 0.033, ww + 2, 1);
      }
    }
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    t.encoding = THREE.sRGBEncoding;
    return t;
  }
  var FACADE = facadeTexture();

  /* ══ 재질 ════════════════════════════════════════════════════ */
  var matWall = new THREE.MeshLambertMaterial({ map: FACADE, vertexColors: true });
  var matFlat = new THREE.MeshLambertMaterial({ vertexColors: true });
  var matFlat2 = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  var matRoad = new THREE.MeshLambertMaterial({ vertexColors: true });
  var matLine = new THREE.MeshBasicMaterial({ vertexColors: true });
  var matLineDash = new THREE.MeshBasicMaterial({ vertexColors: true });
  var matInst = new THREE.MeshLambertMaterial({ vertexColors: true });
  var matCar = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true });
  var matGlass = new THREE.MeshLambertMaterial({ color: matCol(0x2c3a46) });
  var matLamp = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true });
  var matTree = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true });
  var matTrunk = new THREE.MeshLambertMaterial({ color: matCol(0x6b5a45), side: THREE.DoubleSide });
  var matWater = new THREE.MeshLambertMaterial({ color: matCol(0x8fc4e8), transparent: true, opacity: 0.88 });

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
  var gLive = new THREE.Group();       /* 차·신호등 */
  var gRoom = new THREE.Group();       /* 창가 방 */
  scene.add(gStatic); scene.add(gBuild); scene.add(gInst); scene.add(gLive); scene.add(gRoom);

  var WING = [], DONGMESH = [], ROOFMESH = null;
  var Z6WALL = null, Z6ROOF = null;
  var NBWALL = null, NBROOF = null, TREECROWN = null, TREETRUNK = null;
  var CARBODY = null, CARCABIN = null, CARTAIL = null;
  var SIGPOLE = null, SIGLAMP = null;
  var LINE = null;

  function wipe(g) {
    while (g.children.length) {
      var c = g.children.pop();
      if (c.geometry) c.geometry.dispose();
      if (c.material && c.material !== matWall && c.material !== matFlat && c.material !== matFlat2 &&
          c.material !== matRoad && c.material !== matLine && c.material !== matInst) {
        if (c.material.dispose) c.material.dispose();
      }
      g.remove(c);
    }
  }

  /* ══ 지형 ════════════════════════════════════════════════════ */
  var ELEV = D.ELEV;
  function eX(j, n) { return (ELEV.lon0 + (ELEV.lon1 - ELEV.lon0) * j / (n - 1) - D.O_LON) * D.KX; }
  function eZ(i, n) { return (D.O_LAT - (ELEV.lat0 + (ELEV.lat1 - ELEV.lat0) * i / (n - 1))) * D.KZ; }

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
    var gc = linN(P.ground);
    var m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: new THREE.Color(gc[0], gc[1], gc[2]) }));
    m.position.set(300, 16, 240);
    m.receiveShadow = false;
    m.renderOrder = -1; m.name='ground';
    gStatic.add(m);
  }
  /* 원경 산릉 — 2D 화면의 지평선 실루엣을 3D 로. 카메라가 낮춰 봐도 지평선이 비지 않는다 */
  function buildHills() {
    var seg = 96, arr = [], cols = [], idx = [], i;
    var inner = 3000, outer = 5200;
    var dark = P.dk ? [0.07, 0.09, 0.12] : [0.66, 0.71, 0.68];
    var far = P.dk ? [0.10, 0.13, 0.17] : [0.78, 0.83, 0.84];
    for (i = 0; i <= seg; i++) {
      var th = i / seg * Math.PI * 2;
      var h = 9 + 7 * Math.sin(th * 3 + 1.1) + 4 * Math.sin(th * 7 + 0.4) + 2 * Math.sin(th * 13);
      var x1 = 300 + Math.cos(th) * inner, z1 = 240 + Math.sin(th) * inner;
      var x2 = 300 + Math.cos(th) * outer, z2 = 240 + Math.sin(th) * outer;
      arr.push(x1, 6, z1, x1, h, z1, x2, h * 1.6, z2, x2, 4, z2);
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
  function patchMesh(poly, col, lift, cell) {
    cell = cell || 12;
    var x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, i;
    for (i = 0; i < poly.length; i++) {
      x0 = Math.min(x0, poly[i][0]); x1 = Math.max(x1, poly[i][0]);
      z0 = Math.min(z0, poly[i][1]); z1 = Math.max(z1, poly[i][1]);
    }
    var gb = new GB();
    for (var x = x0; x < x1; x += cell) {
      for (var z = z0; z < z1; z += cell) {
        if (!pip(poly, x + cell / 2, z + cell / 2)) continue;
        var ax = x, bx = Math.min(x1, x + cell), az = z, bz = Math.min(z1, z + cell);
        gb.quad([ax, M.hgt(ax, az) + lift, az], [bx, M.hgt(bx, az) + lift, az],
                [bx, M.hgt(bx, bz) + lift, bz], [ax, M.hgt(ax, bz) + lift, bz], col);
      }
    }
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
    var m = patchMesh(D.DISTRICT, P.site, 0.06, 10);
    if (m) { m.name='district'; m.castShadow = false; m.receiveShadow = true; gStatic.add(m); }
    var bl = polyBand(D.DISTRICT, 1.8, 0.30, P.dk ? [0.16, 0.42, 0.85] : [0.10, 0.42, 0.92]);
    if (bl) { bl.name = 'boundary'; gStatic.add(bl); }
    if (D.Z6 && D.Z6.length) {
      var z = patchMesh(D.Z6, P.dk ? [40, 34, 26] : [232, 226, 212], 0.05, 14);
      if (z) { z.name='zone6fill'; z.castShadow = false; z.receiveShadow = true; gStatic.add(z); }
      var zl = polyBand(D.Z6, 1.6, 0.28, P.dk ? [0.95, 0.55, 0.12] : [1.0, 0.58, 0.05], true);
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
      ribbon(gbSide, r.p, w + (w >= 9 ? 3.4 : 2.2), 0.16, P.roadEdge);
      ribbon(gbRoad, r.p, w, 0.20, P.road);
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
            var y0 = M.hgt(x0, z0) + 0.19, y1 = M.hgt(x1, z1) + 0.19;
            gbLine.quad([x0 + nx, y0, z0 + nz], [x1 + nx, y1, z1 + nz],
                        [x1 - nx, y1, z1 - nz], [x0 - nx, y0, z0 - nz], P.lane);
          }
        }
      }
    }
    /* 5·6구역 사이 도로 — 20m 단면 + 계획(확장) 띠 */
    if (D.ROAD56 && D.ROAD56.length) {
      ribbon(gbSide, D.ROAD56, 20 + 3.6, 0.16, P.roadEdge);
      ribbon(gbRoad, D.ROAD56, 20, 0.20, P.road);
      ribbon(gbLine, D.ROAD56, 0.9, 0.26, P.dk ? [120, 126, 136] : [250, 250, 246]);
      /* 확장 예정 띠 — 북측 15m, 옅은 주황 */
      var i2, pl = D.ROAD56;
      for (i2 = 0; i2 < pl.length - 1; i2++) {
        var a2 = pl[i2], b2 = pl[i2 + 1];
        var dx2 = b2[0] - a2[0], dz2 = b2[1] - a2[1], L2 = Math.hypot(dx2, dz2);
        if (L2 < 1) continue;
        var ux2 = dx2 / L2, uz2 = dz2 / L2, nx2 = -uz2, nz2 = ux2;
        var o0 = 10, o1 = 25;
        var y0a = M.hgt(a2[0] + nx2 * o0, a2[1] + nz2 * o0) + 0.16;
        var y1a = M.hgt(b2[0] + nx2 * o0, b2[1] + nz2 * o0) + 0.16;
        var y0b = M.hgt(a2[0] + nx2 * o1, a2[1] + nz2 * o1) + 0.16;
        var y1b = M.hgt(b2[0] + nx2 * o1, b2[1] + nz2 * o1) + 0.16;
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
    for (i = 0; i < paths.length; i++) ribbon(gb, paths[i], 4.2, 0.22, P.walk);
    var m = gb.mesh(matRoad);
    if (m) { m.name='walk'; m.castShadow = false; m.receiveShadow = true; gStatic.add(m); }
  }

  function buildGroundFeatures() {
    var i;
    /* 학교 대지·운동장 · 블록 대지 — 지형을 따라가는 면으로 깐다 */
    var LMS = D.LMS || [];
    for (i = 0; i < LMS.length; i++) {
      var o = LMS[i];
      if (o.poly) {
        var sm = patchMesh(o.poly, P.dk ? [40, 44, 50] : [188, 188, 176], 0.09, 12);
        if (sm) { sm.name = 'school'; sm.castShadow = false; sm.receiveShadow = true; gStatic.add(sm); }
      }
      if (o.pitch) {
        var pm2 = patchMesh(o.pitch, P.dk ? [74, 58, 50] : [192, 140, 112], 0.13, 8);
        if (pm2) { pm2.name = 'pitch'; pm2.castShadow = false; pm2.receiveShadow = true; gStatic.add(pm2); }
      }
    }
    var PADS = D.PADS || [];
    for (i = 0; i < PADS.length; i++) {
      var pdm = patchMesh(PADS[i], mix(P.grass, P.walk, 0.42), 0.08, 10);
      if (pdm) { pdm.name = 'pad'; pdm.castShadow = false; pdm.receiveShadow = true; gStatic.add(pdm); }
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
        var y1 = M.hgt(p1[0], p1[1]) + 0.26, y2 = M.hgt(p2[0], p2[1]) + 0.26;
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
      ring.rotation.x = -Math.PI / 2; ring.position.set(rb.x, yb + 0.24, rb.z);
      ring.receiveShadow = true; gStatic.add(ring);
      var isl = new THREE.Mesh(new THREE.CircleGeometry(rb.Ri * 0.86, 26), new THREE.MeshLambertMaterial({ color: C ? matCol(0xffffff) : matCol(0xffffff) }));
      isl.rotation.x = -Math.PI / 2; isl.position.set(rb.x, yb + 0.26, rb.z);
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
    if (D.LAWN) disc(D.LAWN.x, D.LAWN.z, D.LAWN.rx, D.LAWN.rz, P.grass, 0.12);
    if (D.PLAZA) disc(D.PLAZA.x, D.PLAZA.z, D.PLAZA.r, D.PLAZA.r, P.walk, 0.24);
    if (D.POND) disc(D.POND.x, D.POND.z, D.POND.rx, D.POND.rz, P.dk ? [36, 66, 96] : [150, 200, 232], 0.21);
    if (D.PLAY) {
      var pw = D.PLAY.w / 2, pd = D.PLAY.d / 2, rot = (D.PLAY.rot || 0) * Math.PI / 180;
      var cx = D.PLAY.x, cz = D.PLAY.z;
      function PP(lx, lz) { return [cx + lx * Math.cos(rot) - lz * Math.sin(rot), cz + lx * Math.sin(rot) + lz * Math.cos(rot)]; }
      var q1 = PP(-pw, -pd), q2 = PP(pw, -pd), q3 = PP(pw, pd), q4 = PP(-pw, pd);
      flat.quad([q1[0], M.hgt(q1[0], q1[1]) + 0.20, q1[1]], [q2[0], M.hgt(q2[0], q2[1]) + 0.20, q2[1]],
                [q3[0], M.hgt(q3[0], q3[1]) + 0.20, q3[1]], [q4[0], M.hgt(q4[0], q4[1]) + 0.20, q4[1]],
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
  function wingFaces(gbWall, gbRoof, b, tint, roofTint) {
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
      var u1 = len / 6.0;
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
  }

  var WINGTIN = {};
  function buildOurBuildings() {
    wipe(gBuild); DONGMESH = []; ROOFMESH = null; WINGTIN = {};
    var gbRoof = new GB(), i, j;
    var tintBase = P.build, roofC = P.roof;
    /* 동별 메쉬 — 창가에서 그 동만 숨길 수 있게(방 안에서 자기 외벽이 창을 막지 않게) */
    for (i = 0; i < D.D.length; i++) {
      var dg = D.D[i], gbW = new GB();
      var tint = tintBase, tn = (dg.id * 5) % 7;
      tint = mix(tintBase, P.bldg2, tn / 14);
      for (j = 0; j < dg.wings.length; j++) {
        var b = D.B[dg.wings[j]];
        wingFaces(gbW, gbRoof, b, tint, roofC);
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
    if (ROOFMESH) { ROOFMESH.castShadow = true; ROOFMESH.receiveShadow = true; gBuild.add(ROOFMESH); }

    /* 6구역 20동 */
    var g6w = new GB(), g6r = new GB();
    var t6 = mix(P.build, P.dk ? [60 / 255, 52 / 255, 40 / 255] : [232 / 255, 222 / 255, 206 / 255], 0.7);
    var t6r = mix(P.roof, P.dk ? [70 / 255, 60 / 255, 46 / 255] : [226 / 255, 218 / 255, 204 / 255], 0.6);
    for (i = 0; i < D.Z6M.length; i++) wingFaces(g6w, g6r, D.Z6M[i], t6, t6r);
    Z6WALL = g6w.mesh(matWall);
    if (Z6WALL) { Z6WALL.castShadow = true; Z6WALL.receiveShadow = true; gBuild.add(Z6WALL); }
    Z6ROOF = g6r.mesh(matFlat);
    if (Z6ROOF) { Z6ROOF.castShadow = true; Z6ROOF.receiveShadow = true; gBuild.add(Z6ROOF); }
  }

  /* ══ 주변 건물 · 수목 — InstancedMesh ════════════════════════ */
  /* v307 — 팅김/버벅임의 가장 큰 덩어리였던 주변동 4,234채를 경량화한다.
     · 벽: 상자 12삼각형 → 아래면만 뺀 5면 10삼각형 (아래면은 위에서 절대 안 보인다)
     · 지붕: 상자 12삼각형 → 위를 향한 판 1장 2삼각형, 가까운(≤620m) 동만
     합계 101,616 → 44,000 남짓(−56%). 실루엣·지붕색은 그대로다. */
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
    NBROOF.castShadow = false; NBROOF.receiveShadow = true;
    var tones = D.NBT || [[200, 205, 210]];
    /* 지반 중심 — 지붕 판을 달 동의 반경 문턱 */
    var cx = 0, cz = 0, cc = 0;
    for (i = 0; i < D.B.length; i++) { cx += D.B[i].x; cz += D.B[i].z; cc++; }
    cx = cc ? cx / cc : 300; cz = cc ? cz / cc : 240;
    for (i = 0; i < n; i++) {
      var b = D.NB[i];
      var gy = b._gy !== undefined ? b._gy : M.groundAt(b.x, b.z);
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
        dummy.position.set(b.x, gy + b.h + 0.02, b.z);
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
      var gy = M.groundAt(t.x, t.z), r = t.r || 4;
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
      var tone = (i % 5) / 5;
      var col = mix(P.tree, P.tree2, tone);
      if (t.kind === 1) col = mix(col, P.dk ? [30 / 255, 46 / 255, 38 / 255] : [58 / 255, 104 / 255, 74 / 255], 0.55);
      if (t.kind === 2) col = mix(col, P.grass2, 0.45);
      tmpC.setRGB(col[0], col[1], col[2]).convertSRGBToLinear();
      if (TREECROWN.setColorAt) TREECROWN.setColorAt(i, tmpC);
    }
    TREECROWN.instanceMatrix.needsUpdate = true; TREETRUNK.instanceMatrix.needsUpdate = true;
    if (TREECROWN.instanceColor) TREECROWN.instanceColor.needsUpdate = true;
    gInst.add(TREECROWN); gInst.add(TREETRUNK);
  }

  /* ══ 차량 · 신호등 ══════════════════════════════════════════ */
  function buildCars() {
    var n = D.CARS ? D.CARS.length : 0;
    if (!n) return;
    var bg = whiteColors(new THREE.BoxGeometry(1, 1, 1)); bg.translate(0, 0.5, 0);
    var cg = new THREE.BoxGeometry(1, 1, 1); cg.translate(0, 0.5, 0);
    var tg = whiteColors(new THREE.BoxGeometry(1, 1, 1)); tg.translate(0, 0.5, 0);
    CARBODY = new THREE.InstancedMesh(bg, new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }), n);
    CARCABIN = new THREE.InstancedMesh(cg, matGlass, n);
    CARTAIL = new THREE.InstancedMesh(tg, new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true }), n);
    CARBODY.castShadow = true; CARBODY.receiveShadow = true;
    CARCABIN.castShadow = false;
    CARBODY.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    CARCABIN.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    CARTAIL.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    CARBODY.count = 0; CARCABIN.count = 0; CARTAIL.count = 0;
    gLive.add(CARBODY); gLive.add(CARCABIN); gLive.add(CARTAIL);
  }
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
      tmpC.setRGB(0.9, 0.2, 0.15).convertSRGBToLinear();
      if (SIGLAMP.setColorAt) SIGLAMP.setColorAt(i, tmpC);
    }
    SIGPOLE.instanceMatrix.needsUpdate = true; SIGLAMP.instanceMatrix.needsUpdate = true;
    gLive.add(SIGPOLE); gLive.add(SIGLAMP);
  }

  /* ══ 그림자 갱신 ════════════════════════════════════════════ */
  var lastSunKey = '';
  function sunUpdate(alt, az, mode, room) {
    var key = alt.toFixed(2) + '|' + az.toFixed(2) + '|' + mode + '|' + (room ? room.key : '');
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
      sun.position.set(350 + dir.x * 1500, 40 + dir.y * 1500, 250 + dir.z * 1500);
      sun.shadow.camera.left = -900; sun.shadow.camera.right = 900;
      sun.shadow.camera.top = 900; sun.shadow.camera.bottom = -900;
      sun.shadow.camera.near = 1; sun.shadow.camera.far = 3600;
      sun.shadow.bias = -0.0006; sun.shadow.normalBias = 1.6;
      sun.shadow.mapSize.set(1024, 1024);
    }
    sun.shadow.camera.updateProjectionMatrix();
    sun.target.updateMatrixWorld();

    var day = sstep(-3.0, 4.5, alt), high = sstep(6, 30, alt), dawn = sstep(-12.5, -3.5, alt);
    var warm = sstep(-2.5, 1.5, alt) * (1 - sstep(5, 16, alt));
    var dirI = sstep(-1.4, 3.5, alt);
    sun.intensity = 0.08 + 0.62 * dirI;
    sun.color.setRGB(1, 1 - 0.10 * warm, 1 - 0.30 * warm);
    hemi.intensity = 0.20 + 0.30 * day + 0.10 * high;
    amb.intensity = (THEME === 'dark' ? 0.05 : 0.06) + 0.05 * (1 - day);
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
    }
  }
  function sstep(a, b, x) { if (b <= a) return x >= b ? 1 : 0; var t = (x - a) / (b - a); t = t < 0 ? 0 : (t > 1 ? 1 : t); return t * t * (3 - 2 * t); }

  /* ══ 창가 방 ════════════════════════════════════════════════ */
  var ROOMKEY = '';
  function buildRoom(room) {
    wipe(gRoom);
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
    ROOMKEY = room.key;
  }

  /* ══ 차량 갱신 ══════════════════════════════════════════════ */
  var CT = { sedan: [0.9, 1.45, 4.6], suv: [1.0, 1.7, 4.9], hatch: [0.88, 1.5, 4.0], taxi: [0.9, 1.45, 4.7], van: [1.05, 2.0, 5.4], truck: [1.1, 2.2, 5.8], bus: [1.25, 3.1, 11.0] };
  function updateCars(cars) {
    if (!CARBODY) return;
    var n = 0, i;
    for (i = 0; i < cars.length && n < 142; i++) {
      var c = cars[i];
      if (!c.vis) continue;
      var dim = CT[c.type] || CT.sedan;
      var w = dim[0], h = dim[1] * 0.55, L = c.len || dim[2];
      var ry = Math.atan2(c.ux || 0, c.uz || 1);
      var gy = c.gy || (M.hgt(c.x, c.z) + 0.36);
      dummy.position.set(c.x, gy + 0.06, c.z);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(w, h, L);
      dummy.updateMatrix();
      CARBODY.setMatrixAt(n, dummy.matrix);
      tmpC.setRGB(cl(c.col[0]) / 255, cl(c.col[1]) / 255, cl(c.col[2]) / 255).convertSRGBToLinear();
      if (CARBODY.setColorAt) CARBODY.setColorAt(n, tmpC);
      /* 캐빈 */
      dummy.position.set(c.x, gy + h + 0.06, c.z - 0.15);
      dummy.scale.set(w * 0.86, h * 0.62, L * (c.type === 'bus' ? 0.86 : 0.52));
      dummy.updateMatrix();
      CARCABIN.setMatrixAt(n, dummy.matrix);
      /* 후미등 */
      var bx = c.x - (c.ux || 0) * (L / 2), bz = c.z - (c.uz || 0) * (L / 2);
      dummy.position.set(bx, gy + h * 0.55, bz);
      dummy.scale.set(w * 0.9, 0.16, 0.08);
      dummy.updateMatrix();
      CARTAIL.setMatrixAt(n, dummy.matrix);
      tmpC.setRGB(c.brake ? 0.95 : 0.25, c.brake ? 0.15 : 0.06, c.brake ? 0.10 : 0.05).convertSRGBToLinear();
      if (CARTAIL.setColorAt) CARTAIL.setColorAt(n, tmpC);
      n++;
    }
    CARBODY.count = n; CARCABIN.count = n; CARTAIL.count = n;
    CARBODY.instanceMatrix.needsUpdate = true;
    CARCABIN.instanceMatrix.needsUpdate = true;
    CARTAIL.instanceMatrix.needsUpdate = true;
    if (CARBODY.instanceColor) CARBODY.instanceColor.needsUpdate = true;
    if (CARTAIL.instanceColor) CARTAIL.instanceColor.needsUpdate = true;
  }
  function updateSignals(sigs) {
    if (!SIGLAMP) return;
    var cols = [[0.92, 0.18, 0.12], [0.98, 0.72, 0.12], [0.22, 0.85, 0.36]];
    for (var i = 0; i < sigs.length; i++) {
      var ph = sigs[i].phase | 0;
      var c = cols[ph] || cols[0];
      tmpC.setRGB(c[0], c[1], c[2]).convertSRGBToLinear();
      if (SIGLAMP.setColorAt) SIGLAMP.setColorAt(i, tmpC);
    }
    if (SIGLAMP.instanceColor) SIGLAMP.instanceColor.needsUpdate = true;
  }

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
    buildGroundBase();
    buildHills();
    buildTerrain();
    buildContours();
    buildDistrict();
    buildRoads();
    buildWalkways();
    buildGroundFeatures();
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
    buildStatic();
    buildOurBuildings();
    buildNeighbors();
    buildTrees();
    buildCars();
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
    camera.near = o.mode === 'window' ? 0.06 : 0.6;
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
    sunUpdate(o.sun.alt, o.sun.az, o.mode, o.room);
    if (o.mode === 'window') {
      gBuild.visible = true;
      if (DONGMESH[o.selDong]) DONGMESH[o.selDong].visible = false;
      if (o.room && o.room.key !== ROOMKEY) buildRoom(o.room);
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
      if (o.cars) updateCars(o.cars);
      if (o.sigs) updateSignals(o.sigs);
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
      aa: aa, shadow: { size: sun.shadow.mapSize.x, type: renderer.shadowMap.type === THREE.PCFSoftShadowMap ? 'PCFSoft' : (renderer.shadowMap.type === THREE.PCFShadowMap ? 'PCF' : 'basic') },
      groups: { stat: groupStats(gStatic), inst: groupStats(gInst), build: groupStats(gBuild), live: groupStats(gLive), room: groupStats(gRoom) },
      counts: { nb: D.NB.length, nbRoof: NBROOF ? NBROOF.count : 0, trees: D.TREES.length, wings: D.D.length, cars: CARBODY ? CARBODY.count : 0 }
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
        fog: scene.fog.color.getHexString()
      };
    },
    /* 버퍼가 새로 잡힌 뒤 아직 한 번도 그리지 않았으면 '빈 화면'이다 —
       v301 이후 마운트가 이 값으로 다시 그리기를 건다(흰 화면 자가 복구). */
    blank: function () { return !(renderedAt >= resizedAt && lastCalls > 0); },
    /* 2D 화면(4베이 단면)을 대신 그린 프레임 — 빈 화면 판정에서 제외한다 */
    skip: function () { renderedAt = performance.now(); return true; },
    layer: function (name, on) {
      if (name in DBG) { DBG[name] = on ? 1 : 0; lastSunKey = ''; }
      if (name === 'shadow') { renderer.shadowMap.enabled = !!on; lastSunKey = ''; }
      if (name === 'shauto') { renderer.shadowMap.autoUpdate = !!on; lastSunKey = ''; }
      if (name === 'shinfo') { return { auto: renderer.shadowMap.autoUpdate, need: renderer.shadowMap.needsUpdate, map: !!(sun.shadow && sun.shadow.map), size: sun.shadow.mapSize.x, cam: [sun.shadow.camera.left, sun.shadow.camera.right, sun.shadow.camera.near, sun.shadow.camera.far] }; }
      if (name === 'map') { matWall.map = on ? FACADE : null; matWall.needsUpdate = true; }
      return true;
    },
    setSeason: function (s) { SEASON = s; rebuildAll(); ROOMKEY = ''; },
    setTheme: function (t) { THEME = t; rebuildAll(); ROOMKEY = ''; },
    rebuildRoom: function () { ROOMKEY = ''; },
    /* v307 — 2D 로 내려설 때 GPU 메모리를 즉시 돌려준다(잃은 컨텍스트의 자원이 남지 않게) */
    dispose: function () {
      try { renderer.dispose(); } catch (e) {}
      try { canvas.width = canvas.height = 8; } catch (e) {}
    }
  };
};
