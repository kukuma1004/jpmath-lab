// 볼링장 그리기. 규칙과 물리는 모르고, 받은 자세를 그리기만 한다.
import * as THREE from './vendor/three.module.min.js';
import { BOARD_H, BOARD_W, COLOR, approachTexture, ballTexture, canvasTexture, laneTexture, muralTexture, neonTexture, paintBoard, pinTexture, rand, softDot, wallTexture } from './art.js';

const { lerp, clamp, damp } = THREE.MathUtils;
export const BALL_R = 0.108;
const PIVOT = 0.164, GAP = 1.5, FRONT = 0.58, DECK_END = -13.1;
const MASK_Z = -11.96, MASK_Y0 = 0.74, MASK_H = 1.83;
const smooth = t => t * t * (3 - 2 * t);
const C = (h) => new THREE.Color(h);

// 18m를 다 그리면 핀이 점처럼 작다. 구르는 길만 2/3로 줄이고 핀 자리는 실제 크기로 둔다.
export const sceneZ = z => z > -18 ? z * (2 / 3) : z + 6;

class Boxes { // 같은 재질의 상자를 한 번에 그린다
  constructor(root) { this.root = root; this.map = new Map(); this.geometry = new THREE.BoxGeometry(1, 1, 1); }
  add(m, w, h, d, x, y, z) { if (!this.map.has(m)) this.map.set(m, []); this.map.get(m).push(new THREE.Matrix4().makeScale(w, h, d).setPosition(x, y, z)); }
  done() { for (const [m, list] of this.map) { const o = new THREE.InstancedMesh(this.geometry, m, list.length); list.forEach((x, i) => o.setMatrixAt(i, x)); o.receiveShadow = false; this.root.add(o); } }
}

const PROFILE = [[0, 0], [0.030, 0], [0.036, 0.008], [0.041, 0.024], [0.050, 0.058], [0.057, 0.096], [0.060, 0.128], [0.058, 0.150], [0.052, 0.174], [0.044, 0.202], [0.035, 0.226], [0.029, 0.247], [0.026, 0.268], [0.027, 0.286], [0.032, 0.307], [0.035, 0.326], [0.033, 0.345], [0.026, 0.362], [0.015, 0.373], [0, 0.378]];
function pinGeometry(segments) {
  const pts = PROFILE.map(([r, y]) => new THREE.Vector2(r * 1.06, y * 1.11 - PIVOT));
  const g = new THREE.LatheGeometry(pts, segments);
  // 무늬를 높이에 맞춘다
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setY(i, (p.getY(i) + PIVOT) / (0.378 * 1.11));
  return g;
}
function flipY(source) { // 바닥에 비친 모습용
  const g = source.clone().scale(1, -1, 1), idx = g.index.array;
  for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; }
  g.computeVertexNormals();
  return g;
}

export class Alley {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    gl.toneMapping = THREE.NeutralToneMapping;
    gl.toneMappingExposure = 1.02;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.05, 60);
    this.eye = new THREE.Vector3(0, 0.8, 2.4);
    this.look = new THREE.Vector3(0, 0.2, -4);
    this.fov = 40;
    this.night = this.nightGoal = 0;
    this.time = this.shake = this.flash = this.wave = 0;
    this.quality = 1;
    this.slow = 0;
    this.dummy = new THREE.Object3D();
    this.trail = [];
    this.build();
    this.applyNight();
  }

  build() {
    const s = this.scene;
    s.background = C('#ffe9c2');
    s.fog = new THREE.Fog('#ffe9c2', 18, 46);
    const env = canvasTexture(256, 128, g => {
      g.fillStyle = '#c9a679'; g.fillRect(0, 0, 256, 128);
      g.fillStyle = '#fff4dc'; g.fillRect(0, 0, 256, 62);
      g.fillStyle = '#ffffff'; for (const x of [20, 92, 164, 232]) g.fillRect(x, 14, 22, 30);
      g.fillStyle = '#7a4a2b'; g.fillRect(0, 96, 256, 32);
    });
    env.mapping = THREE.EquirectangularReflectionMapping;
    s.environment = env;
    this.hemi = new THREE.HemisphereLight(0xfff4de, 0xc89a68, 1.7);
    this.sun = new THREE.DirectionalLight(0xfff0d4, 1.9);
    this.sun.position.set(-1.7, 4.4, -9.6);
    this.sun.target.position.set(0, 0, -12.45);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    Object.assign(this.sun.shadow.camera, { left: -1.15, right: 1.15, top: 1.15, bottom: -1.15, near: 1, far: 9 });
    this.sun.shadow.bias = -0.0015;
    this.sun.shadow.normalBias = 0.012;
    this.sun.shadow.radius = 3;
    this.deck = new THREE.PointLight(0xffe2b0, 1.6, 4.2, 1.6);
    this.deck.position.set(0, 0.66, -11.75);
    s.add(this.hemi, this.sun, this.sun.target, this.deck);

    const flat = (c, rough = 0.7, metal = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal });
    const m = this.mat = {
      cream: flat('#fbeed3'), white: flat('#fffaf0', 0.5), teal: flat(COLOR.teal, 0.45), deep: flat(COLOR.deep, 0.5), coral: flat(COLOR.coral, 0.42), mustard: flat(COLOR.mustard, 0.45),
      plum: flat(COLOR.plum, 0.7), wood: flat('#c98b4a', 0.55), gutter: flat('#7d6a70', 0.4, 0.15), chrome: flat('#e9e2d6', 0.2, 0.65), beam: flat('#e0b277', 0.6),
    };
    const box = new Boxes(s);

    // 레인 다섯. 비침은 레인 아래에 뒤집어 놓은 물건이 들여다보이게 해서 만든다.
    const lane = this.laneMat = new THREE.MeshStandardMaterial({ map: laneTexture(true), roughness: 0.34, transparent: true, envMapIntensity: 0.55 });
    lane.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
        float facing = saturate(dot(normalize(vViewPosition), normal));
        diffuseColor.a = 1.0 - (0.07 + 0.5 * pow(1.0 - facing, 5.0));
        #include <opaque_fragment>`);
    };
    const laneGeo = new THREE.PlaneGeometry(1.1, FRONT - DECK_END).rotateX(-Math.PI / 2).translate(0, 0, (FRONT + DECK_END) / 2);
    const lanes = new THREE.InstancedMesh(laneGeo, lane, 5);
    for (let i = 0; i < 5; i++) lanes.setMatrixAt(i, new THREE.Matrix4().makeTranslation((i - 2) * GAP, 0, 0));
    lanes.receiveShadow = true;
    lanes.renderOrder = 1;
    s.add(lanes);
    const floor = approachTexture();
    floor.wrapS = floor.wrapT = THREE.RepeatWrapping;
    floor.repeat.set(7, 4);
    this.floorMat = new THREE.MeshStandardMaterial({ map: floor, roughness: 0.5 });
    const approach = new THREE.Mesh(new THREE.PlaneGeometry(13, 7).rotateX(-Math.PI / 2), this.floorMat);
    approach.position.set(0, 0.001, FRONT + 3.5);
    s.add(approach);
    box.add(m.coral, 13, 0.012, 0.05, 0, 0.004, FRONT + 0.02);
    for (const side of [-1, 1]) { box.add(m.deep, 1.0, 0.06, 15, side * 4.24, -0.03, -6.9); box.add(m.mustard, 0.05, 0.07, 15, side * 3.8, -0.02, -6.9); }

    const strip = canvasTexture(32, 128, g => { g.fillStyle = '#4a3a3a'; g.fillRect(0, 0, 32, 128); for (const [y, c] of [[32, '#fff'], [96, '#8a7f78']]) { g.fillStyle = c; g.beginPath(); g.ellipse(16, y, 13, 22, 0, 0, 7); g.fill(); } });
    strip.wrapT = THREE.RepeatWrapping;
    strip.repeat.set(1, 60);
    this.strip = strip;
    this.stripMat = new THREE.MeshBasicMaterial({ map: strip, color: COLOR.mustard, toneMapped: false });
    const stripGeo = new THREE.PlaneGeometry(0.045, 13.5).rotateX(-Math.PI / 2);
    const strips = new THREE.InstancedMesh(stripGeo, this.stripMat, 10);
    const glowTex = softDot('rgba(255,255,255,.9)', 'rgba(255,255,255,0)', 0);
    this.glowMat = new THREE.MeshBasicMaterial({ map: glowTex, color: '#27e8ff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const glows = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.62, 19).rotateX(-Math.PI / 2), this.glowMat, 10);
    const mid = -6.35, len = 13.9;
    for (let i = 0; i < 5; i++) for (const side of [-1, 1]) {
      const cx = (i - 2) * GAP, k = i * 2 + (side > 0 ? 1 : 0);
      box.add(m.gutter, 0.13, 0.02, len, cx + side * 0.618, -0.075, mid);
      box.add(m.wood, 0.014, 0.09, len, cx + side * 0.558, -0.047, mid);
      box.add(m.deep, 0.075, 0.13, len, cx + side * 0.7145, -0.045, mid);
      strips.setMatrixAt(k, new THREE.Matrix4().makeTranslation(cx + side * 0.715, 0.0225, mid));
      glows.setMatrixAt(k, new THREE.Matrix4().makeTranslation(cx + side * 0.6, 0.026, mid));
    }
    glows.renderOrder = 3;
    s.add(strips, glows);

    // 핀 자리: 옆판, 뒤 커튼
    for (let i = -2; i <= 2; i++) {
      for (const side of [-1, 1]) box.add(m.white, 0.05, 0.86, 1.95, i * GAP + side * 0.725, 0.34, -12.9);
      box.add(m.plum, 1.42, 0.05, 1.1, i * GAP, -0.14, -13.6);
    }
    box.add(m.plum, 9, 1.2, 0.1, 0, 0.3, -13.95);
    const curtain = canvasTexture(256, 64, g => { for (let x = 0; x < 256; x += 8) { const k = g.createLinearGradient(x, 0, x + 8, 0); k.addColorStop(0, '#2c1a36'); k.addColorStop(0.5, '#6a4079'); k.addColorStop(1, '#2c1a36'); g.fillStyle = k; g.fillRect(x, 0, 8, 64); } });
    this.curtainMat = new THREE.MeshBasicMaterial({ map: curtain, side: THREE.DoubleSide });
    for (const flip of [1, -1]) { const c = new THREE.Mesh(new THREE.PlaneGeometry(9, flip > 0 ? 0.95 : 1.9), this.curtainMat); c.position.set(0, flip > 0 ? 0.42 : -0.95, -13.88); c.scale.y = flip; s.add(c); }

    // 벽화와 그 비침, 네온
    this.muralMat = new THREE.MeshBasicMaterial({ map: muralTexture(), side: THREE.DoubleSide, fog: false });
    this.neonMat = new THREE.MeshBasicMaterial({ map: neonTexture(), transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
    const wide = new THREE.PlaneGeometry(9, MASK_H);
    for (const flip of [1, -1]) {
      const y = flip * (MASK_Y0 + MASK_H / 2);
      const a = new THREE.Mesh(wide, this.muralMat), b = new THREE.Mesh(wide, this.neonMat);
      a.position.set(0, y, MASK_Z); b.position.set(0, y, MASK_Z + 0.012);
      a.scale.y = b.scale.y = flip;
      s.add(a, b);
    }
    box.add(m.mustard, 9.1, 0.05, 0.12, 0, MASK_Y0 - 0.02, MASK_Z);
    box.add(m.wood, 9.1, 0.07, 0.16, 0, MASK_Y0 + MASK_H + 0.03, MASK_Z);
    box.add(m.cream, 14, 2.6, 0.1, 0, MASK_Y0 + MASK_H + 1.35, MASK_Z - 0.1);
    for (let i = -22; i <= 22; i++) box.add(m.beam, 0.07, 1.5, 0.05, i * 0.21, MASK_Y0 + MASK_H + 0.82, MASK_Z);

    // 가운데 안내판: 소식이 생기면 뒤집힌다
    this.boardCtx = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = BOARD_W; c.height = BOARD_H; return c.getContext('2d'); });
    this.boardTex = this.boardCtx.map(c => { const t = new THREE.CanvasTexture(c.canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; });
    this.board = new THREE.Group();
    const face = new THREE.PlaneGeometry(1.86, 1.86 * BOARD_H / BOARD_W);
    this.boardMat = this.boardTex.map(map => new THREE.MeshBasicMaterial({ map, fog: false }));
    this.boardMat.forEach((mm, i) => { const f = new THREE.Mesh(face, mm); f.position.z = i ? -0.03 : 0.03; f.rotation.x = i ? Math.PI : 0; this.board.add(f); });
    const rim = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.86 * BOARD_H / BOARD_W + 0.04, 0.055), m.wood);
    this.board.add(rim);
    this.board.position.set(0, MASK_Y0 + 1.0, MASK_Z + 0.14);
    this.boardMirror = new THREE.Mesh(face, this.boardMat[0]);
    this.boardMirror.position.set(0, -MASK_Y0 - 1.0, MASK_Z + 0.14);
    this.mirrorBoardMat = this.boardMat.map(b => new THREE.MeshBasicMaterial({ map: b.map, side: THREE.DoubleSide, fog: false }));
    this.boardMirror.scale.y = -1;
    s.add(this.board, this.boardMirror);
    this.boardSide = 0; this.boardTurn = 0; this.boardGoal = 0;
    this.boardNow = { text: '21', tone: 'home' };
    this.redrawBoard();

    // 옆벽, 천장, 등
    const wall = wallTexture();
    wall.wrapS = THREE.RepeatWrapping;
    wall.repeat.set(4, 1);
    this.wallMat = new THREE.MeshStandardMaterial({ map: wall, roughness: 0.8 });
    for (const side of [-1, 1]) {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(22, 3.6), this.wallMat);
      w.rotation.y = -side * Math.PI / 2;
      w.position.set(side * 4.7, 1.7, -3);
      s.add(w);
    }
    for (let i = 0; i < 9; i++) box.add(m.beam, 10, 0.16, 0.12, 0, 3.62, 1 - i * 1.6);
    box.add(m.cream, 11, 0.1, 24, 0, 3.8, -5);
    const lamp = this.lampMat = new THREE.MeshBasicMaterial({ color: '#fff6dc', toneMapped: false });
    const globes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 18, 12), lamp, 12);
    for (let i = 0; i < 12; i++) { const x = (i % 2 ? 1 : -1) * 2.25, z = -0.5 - (i >> 1) * 2.05; globes.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, 3.02, z)); box.add(m.coral, 0.012, 0.5, 0.012, x, 3.36, z); box.add(m.mustard, 0.1, 0.05, 0.1, x, 3.15, z); }
    s.add(globes);

    // 공 돌려주는 기계
    const hood = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
    const throat = new THREE.CircleGeometry(1, 28, 0, Math.PI);
    const spare = new THREE.SphereGeometry(0.105, 20, 14);
    ['cherry', 'lemon', 'sea', 'galaxy', 'melon', 'gold'].forEach((id, i) => {
      const side = i < 3 ? -1 : 1, b = new THREE.Mesh(spare, new THREE.MeshStandardMaterial({ map: ballTexture(id), roughness: 0.2 }));
      b.position.set(side * 1.42, 0.3, 1.02 + (i % 3) * 0.225);
      b.rotation.set(i, i * 2, 0);
      s.add(b);
    });
    for (const side of [-1, 1]) {
      const h = new THREE.Mesh(hood, m.coral); h.scale.set(0.24, 0.4, 0.3); h.position.set(side * 1.42, 0.14, 0.72); s.add(h);
      const t = new THREE.Mesh(throat, m.plum); t.scale.set(0.17, 0.3, 1); t.position.set(side * 1.42, 0.16, 1.012); s.add(t);
      box.add(m.cream, 0.44, 0.16, 1.15, side * 1.42, 0.08, 1.12);
      box.add(m.mustard, 0.46, 0.03, 1.17, side * 1.42, 0.17, 1.12);
      for (const e of [-1, 1]) box.add(m.chrome, 0.018, 0.018, 0.8, side * 1.42 + e * 0.075, 0.205, 1.25);
    }

    // 핀
    const pin = pinGeometry(28), pinMap = pinTexture();
    this.pinMat = new THREE.MeshStandardMaterial({ map: pinMap, roughness: 0.22, emissive: '#7a8cff', emissiveMap: pinMap, emissiveIntensity: 0 });
    this.pins = new THREE.InstancedMesh(pin, this.pinMat, 10);
    this.pins.castShadow = this.pins.receiveShadow = true;
    this.pins.frustumCulled = false;
    this.mirrorPins = new THREE.InstancedMesh(flipY(pin), this.pinMat, 10);
    this.mirrorPins.frustumCulled = false;
    const far = pinGeometry(12), others = new THREE.InstancedMesh(far, this.pinMat, 40), othersMirror = new THREE.InstancedMesh(flipY(far), this.pinMat, 40);
    let k = 0;
    for (const l of [-2, -1, 1, 2]) for (let r = 0; r < 4; r++) for (let c = 0; c <= r; c++) {
      const x = l * GAP + (c - r / 2) * 0.305, z = -12 - r * 0.2641;
      others.setMatrixAt(k, new THREE.Matrix4().makeTranslation(x, PIVOT, z));
      othersMirror.setMatrixAt(k++, new THREE.Matrix4().makeTranslation(x, -PIVOT, z));
    }
    s.add(this.pins, this.mirrorPins, others, othersMirror);
    const dark = softDot('rgba(60,28,16,.62)', 'rgba(60,28,16,0)', 0.12);
    this.pinShade = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 0.17).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: dark, transparent: true, depthWrite: false }), 50);
    this.pinShade.renderOrder = 2;
    this.pinShade.frustumCulled = false;
    for (let i = 0; i < 40; i++) { const mm = new THREE.Matrix4(); others.getMatrixAt(i, mm); mm.elements[13] = 0.004; this.pinShade.setMatrixAt(10 + i, mm); }
    s.add(this.pinShade);

    // 쓸어 내는 막대
    this.sweep = new THREE.Group();
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.24, 0.05), m.coral), line = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.05, 0.056), m.cream);
    this.sweep.add(bar, line);
    this.sweep.visible = false;
    s.add(this.sweep);

    // 공
    this.ball = new THREE.Group();
    this.ballMat = new THREE.MeshPhysicalMaterial({ roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.8, emissive: '#ffffff', emissiveIntensity: 0 });
    const shell = new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 44, 30), this.ballMat);
    shell.castShadow = true;
    this.ball.add(shell);
    const hole = new THREE.MeshBasicMaterial({ color: '#160c14' }), fwd = new THREE.Vector3(0, 0, 1);
    for (const [x, y, z, r] of [[-0.2, 0.83, 0.53, 0.0125], [0.1, 0.85, 0.52, 0.0125], [-0.04, 0.6, 0.8, 0.0145]]) {
      const g = new THREE.CircleGeometry(r, 18), v = g.attributes.position;
      for (let i = 0; i < v.count; i++) v.setZ(i, Math.sqrt(BALL_R ** 2 - v.getX(i) ** 2 - v.getY(i) ** 2) + 0.0006);
      const h = new THREE.Mesh(g, hole);
      h.quaternion.setFromUnitVectors(fwd, new THREE.Vector3(x, y, z).normalize());
      this.ball.add(h);
    }
    this.mirrorBall = new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 28, 20), this.ballMat);
    this.ballShade = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.34).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: dark, transparent: true, depthWrite: false }));
    this.ballShade.renderOrder = 2;
    s.add(this.ball, this.mirrorBall, this.ballShade);
    this.ballMaps = {};

    // 구른 자국
    const N = this.trailN = 26, rib = this.ribbon = new THREE.BufferGeometry(), idx = [];
    rib.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3).setUsage(THREE.DynamicDrawUsage));
    const col = new Float32Array(N * 8);
    for (let i = 0; i < N; i++) { const a = (1 - i / (N - 1)) ** 1.6; for (const o of [0, 4]) { col.fill(1, i * 8 + o, i * 8 + o + 3); col[i * 8 + o + 3] = a; } if (i < N - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }
    rib.setAttribute('color', new THREE.BufferAttribute(col, 4));
    rib.setIndex(idx);
    this.trailMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    this.trailMesh = new THREE.Mesh(rib, this.trailMat);
    this.trailMesh.frustumCulled = false; this.trailMesh.renderOrder = 4; this.trailMesh.visible = false;
    s.add(this.trailMesh);

    // 조준 점선, 포켓 표시
    this.guideMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false });
    this.guide = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2), this.guideMat, 48);
    this.guide.frustumCulled = false; this.guide.renderOrder = 5;
    this.guideEdge = new THREE.InstancedMesh(this.guide.geometry, new THREE.MeshBasicMaterial({ color: COLOR.plum, transparent: true, opacity: 0.55, depthWrite: false }), 48);
    this.guideEdge.frustumCulled = false; this.guideEdge.renderOrder = 4;
    this.pocket = new THREE.Mesh(new THREE.RingGeometry(0.075, 0.1, 30).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: COLOR.coral, transparent: true, depthWrite: false, toneMapped: false }));
    this.pocket.renderOrder = 5;
    s.add(this.guideEdge, this.guide, this.pocket);

    // 부딪힐 때 번쩍임
    const star = canvasTexture(256, 256, g => { g.translate(128, 128); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 24; i++) { const r = i % 2 ? 48 : i % 4 ? 96 : 124; g.lineTo(Math.cos(i / 24 * 6.2832) * r, Math.sin(i / 24 * 6.2832) * r); } g.fill(); });
    this.star = new THREE.Sprite(new THREE.SpriteMaterial({ map: star, color: '#fff3c4', transparent: true, depthWrite: false, depthTest: false, toneMapped: false }));
    this.star.visible = false; this.star.renderOrder = 8;
    s.add(this.star);

    // 색종이
    const n = this.paperN = 150;
    this.paper = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.05, 0.032), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), n);
    this.paper.frustumCulled = false; this.paper.visible = false;
    this.bits = Array.from({ length: n }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Vector3(), w: new THREE.Vector3() }));
    const pal = [COLOR.coral, COLOR.mustard, COLOR.teal, '#ffffff', '#ff8ab0', '#6fd3c4'];
    for (let i = 0; i < n; i++) this.paper.setColorAt(i, C(pal[i % pal.length]));
    s.add(this.paper);
    box.done();
    this.keep = { bg: [C('#ffe9c2'), C('#160a2c')], hemi: [C(0xfff4de), C(0x7a5cff)], ground: [C(0xc89a68), C(0x2b1450)], mural: [C('#ffffff'), C('#2a1550')], strip: [C(COLOR.mustard), C('#27e8ff')], lane: [C('#ffffff'), C('#8f7bd6')], lamp: [C('#fff6dc'), C('#ff5fa8')], cur: [C('#ffffff'), C('#5a3a9c')], wall: [C('#ffffff'), C('#54409a')], deck: [C(0xffe2b0), C(0x9d7bff)] };
  }

  redrawBoard() {
    const night = this.nightGoal > 0.5;
    paintBoard(this.boardCtx[this.boardSide], { ...this.boardNow, night });
    this.boardTex[this.boardSide].needsUpdate = true;
  }
  setBoard(next) {
    if (next.text === this.boardNow.text && next.sub === this.boardNow.sub && next.tone === this.boardNow.tone) return;
    this.boardNow = next;
    this.boardSide ^= 1;
    this.boardGoal++;
    this.redrawBoard();
  }
  setNight(on) {
    if (this.nightGoal === +on) return;
    this.nightGoal = +on;
    this.redrawBoard();
  }
  applyNight() {
    const n = this.night, k = this.keep, mix = (c, [a, b]) => c.copy(a).lerp(b, n);
    mix(this.scene.background, k.bg); mix(this.scene.fog.color, k.bg);
    mix(this.hemi.color, k.hemi); mix(this.hemi.groundColor, k.ground);
    this.hemi.intensity = lerp(1.7, 0.62, n);
    this.sun.intensity = lerp(1.9, 0.5, n);
    this.scene.environmentIntensity = lerp(0.62, 0.16, n);
    mix(this.deck.color, k.deck);
    mix(this.muralMat.color, k.mural); mix(this.stripMat.color, k.strip); mix(this.laneMat.color, k.lane); mix(this.lampMat.color, k.lamp); mix(this.curtainMat.color, k.cur); mix(this.wallMat.color, k.wall);
    this.neonMat.opacity = n;
    this.pinMat.emissiveIntensity = n * 0.75;
    this.ballMat.emissiveIntensity = n * 0.4;
    this.trailMat.blending = n > 0.5 ? THREE.AdditiveBlending : THREE.NormalBlending;
  }

  setBall(id) {
    if (this.ballId === id) return;
    this.ballId = id;
    this.ballMat.map = this.ballMaps[id] ??= ballTexture(id);
    this.ballMat.emissiveMap = this.ballMat.map;
    this.ballMat.needsUpdate = true;
    this.trailMat.color.set({ sea: '#4fe0cf', cherry: '#ff6a5c', lemon: '#ffe14a', melon: '#5fd06f', basket: '#ff9a4a', moon: '#e8ecff', galaxy: '#d77bff', pi: '#ffb03a', gold: '#ffd54a' }[id] ?? '#fff');
  }

  hit(x, z, power) {
    this.shake = this.reduced ? 0 : 0.35 + power * 0.65;
    this.star.position.set(x, 0.2, sceneZ(z) + 0.06);
    this.star.material.rotation = Math.random() * 6;
    this.flash = 1;
    this.starSize = 0.3 + power * 0.4;
  }
  celebrate(level) { // 1 스페어, 2 스트라이크, 3 이상 연속
    this.wave = 1;
    if (this.reduced) return;
    const r = Math.random, n = Math.min(this.paperN, 60 + level * 30);
    this.bits.forEach((b, i) => {
      if (i >= n) { b.p.y = -9; return; }
      const side = i % 2 ? 1 : -1;
      b.p.set(side * (0.62 + r() * 0.1), 0.35 + r() * 0.2, -11.4 + r() * 0.3);
      b.v.set(-side * (0.2 + r() * 1.15), 1.9 + r() * 1.7, 0.5 + r() * 1.5);
      b.r.set(r() * 6, r() * 6, r() * 6);
      b.w.set(r() * 9 - 4, r() * 9 - 4, r() * 9 - 4);
    });
    this.paper.visible = true;
    this.paperAge = 0;
  }

  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w || !h) return false;
    const ratio = Math.min(devicePixelRatio || 1, w < 700 ? 2 : 1.5) * this.quality;
    if (w === this.w && h === this.h && ratio === this.ratio) return true;
    Object.assign(this, { w, h, ratio });
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    return true;
  }
  // 버벅이면 해상도를 낮춘다
  watch(dt) {
    this.slow = damp(this.slow, dt > 0.026 ? 1 : 0, 1.2, dt);
    if (this.slow > 0.82 && this.quality > 0.5) { this.quality *= 0.82; this.slow = 0.2; if (this.quality < 0.7) this.renderer.shadowMap.autoUpdate = true; }
  }

  // 화면 비율마다 보여야 할 폭이 들어오는 각도
  fit(width, distance, most) {
    return Math.min(most, 2 * Math.atan(width / 2 / distance / this.camera.aspect) * 180 / Math.PI);
  }
  standFov() { return clamp(this.fit(1.78, 6.9, 34), 30, 34); }
  // 던지는 자리: 아래 안내 글이 공을 가리지 않게 공 높이를 맞춘다
  stand(p, q) {
    p.set(0, 3.05, 6.3);
    const up = clamp(112 / this.h, 0.12, 0.29), pitch = Math.atan(2.92 / 6.3) - Math.atan(Math.tan(this.standFov() * Math.PI / 360) * (1 - 2 * up));
    q.set(0, 3.05 - 11.9 * Math.tan(pitch), -5.6);
  }
  pinFov() { return Math.max(29, this.fit(1.38, 2.72, 60)); }
  direct(view, dt) {
    const p = this._p ??= new THREE.Vector3(), q = this._q ??= new THREE.Vector3(), b = this.ball.position, tall = this.camera.aspect < 0.9;
    let fov, rate = 4.5;
    if (view.shot === 'title') {
      const t = this.reduced ? 0 : this.time * 0.22;
      p.set(Math.sin(t) * 0.3, (tall ? 0.37 : 0.5) + Math.sin(t * 0.7) * 0.03, 1.9);
      // 공이 글자와 단추 사이 빈자리 한가운데, 알맞은 크기로 오게 한다
      const { y = 0.5, room = 200 } = view.focus ?? {}, size = clamp(room * 0.78, 70, Math.min(this.h * 0.32, 300));
      const half = Math.atan(clamp(this.h * 0.0675 / size, 0.3, 0.62));
      const pitch = Math.atan((p.y - 0.13) / 1.9) + Math.atan(Math.tan(half) * (1 - 2 * y));
      q.set(tall ? 0 : 0.42, p.y - 3.5 * Math.tan(pitch), -1.6);
      fov = half * 360 / Math.PI; rate = 3;
    } else if (view.shot === 'roll') {
      const z = Math.max(-9.7, b.z + (tall ? 2.5 : 2.1)), near = clamp((-b.z - 7.5) / 4, 0, 1);
      p.set(lerp(b.x * 0.45, view.side * 0.42, near), lerp(0.82, 1.0, near), z);
      q.set(lerp(b.x * 0.7, 0, near), 0.1, Math.min(z - 2.6, lerp(b.z - 2.4, -12.4, near)));
      fov = lerp(tall ? 50 : 40, this.pinFov(), near); rate = 7;
    } else if (view.shot === 'pins') {
      p.set(view.side * 0.42, 1.0, -9.7); q.set(0, 0.12, -12.42);
      fov = this.pinFov(); rate = 6;
    } else {
      this.stand(p, q); fov = this.standFov(); rate = 4.2;
    }
    if (this.reduced && view.shot !== 'aim' && view.shot !== 'title') { this.stand(p, q); fov = this.standFov(); }
    const f = this.cut || this.reduced ? 1 : 1 - Math.exp(-dt * rate);
    this.cut = false;
    this.eye.lerp(p, f); this.look.lerp(q, f); this.fov = lerp(this.fov, fov, f);
    this.shake *= Math.exp(-dt * 6);
    const j = this.shake * 0.02;
    this.camera.position.set(this.eye.x + Math.sin(this.time * 71) * j, this.eye.y + Math.sin(this.time * 93) * j, this.eye.z);
    this.camera.fov = this.fov;
    this.camera.updateProjectionMatrix();
    this.camera.lookAt(this.look);
  }

  pose(view, dt) {
    const d = this.dummy, a = this._a ??= new THREE.Quaternion(), c = this._c ??= new THREE.Quaternion();
    const read = (o, now, next, k) => {
      o.position.set(now[0], now[1], sceneZ(now[2]));
      o.quaternion.set(now[3], now[4], now[5], now[6]);
      if (next && k > 0) { o.position.lerp(p0.set(next[0], next[1], sceneZ(next[2])), k); a.copy(o.quaternion); o.quaternion.copy(a.slerp(c.set(next[3], next[4], next[5], next[6]), k)); }
    };
    const p0 = this._p0 ??= new THREE.Vector3();
    for (let i = 0; i < 10; i++) {
      const now = view.pins[i];
      d.scale.setScalar(now ? 1 : 0);
      if (now) read(d, now, view.next?.pins[i], view.blend); else { d.position.set(0, -5, 0); d.quaternion.identity(); }
      if (now && view.lift?.[i]) d.position.y += view.lift[i];
      if (view.sweepZ != null && now && !view.lift?.[i]) d.position.z = Math.min(d.position.z, view.sweepZ - 0.07);
      d.updateMatrix();
      this.pins.setMatrixAt(i, d.matrix);
      const { x, y, z } = d.position, up = now ? 1 - 2 * (d.quaternion.x ** 2 + d.quaternion.z ** 2) : 0;
      d.position.y = -y; d.quaternion.x *= -1; d.quaternion.z *= -1;
      if (y < 0.03 || z < DECK_END) d.scale.setScalar(0);
      d.updateMatrix();
      this.mirrorPins.setMatrixAt(i, d.matrix);
      const on = now && z > DECK_END && Math.abs(x) < 0.55 && y < 0.3;
      d.position.set(x, 0.0042, z); d.quaternion.identity(); d.scale.setScalar(on ? 0.9 + 0.7 * (1 - Math.abs(up)) : 0);
      d.updateMatrix();
      this.pinShade.setMatrixAt(i, d.matrix);
    }
    this.pins.instanceMatrix.needsUpdate = this.mirrorPins.instanceMatrix.needsUpdate = this.pinShade.instanceMatrix.needsUpdate = true;

    const ball = this.ball, size = 1.2;
    ball.visible = Boolean(view.ball);
    if (view.ball) {
      read(ball, view.ball, view.next?.ball, view.blend);
      ball.scale.setScalar(size);
      ball.position.y += BALL_R * (size - 1);
      ball.position.z += view.ballZ ?? 0;
      if (view.ballSpin) ball.rotateY(view.ballSpin);
    }
    const { x, y, z } = ball.position, on = ball.visible && Math.abs(x) < 0.56 && y > 0.05 && z > DECK_END && z < 3;
    this.mirrorBall.visible = on && z < FRONT;
    this.mirrorBall.position.set(x, -y, z);
    this.mirrorBall.quaternion.set(-ball.quaternion.x, ball.quaternion.y, -ball.quaternion.z, ball.quaternion.w);
    this.mirrorBall.scale.setScalar(size);
    this.ballShade.visible = on;
    this.ballShade.position.set(x + 0.02, 0.005, z + 0.02);

    // 자국
    if (view.shot === 'roll' && on && !this.reduced) { this.trail.unshift([x, z]); if (this.trail.length > this.trailN) this.trail.pop(); } else if (this.trail.length) this.trail.splice(-2);
    this.trailMesh.visible = this.trail.length > 2;
    if (this.trailMesh.visible) {
      const pos = this.ribbon.attributes.position, col = this.ribbon.attributes.color;
      for (let i = 0; i < this.trailN; i++) { const t = this.trail[Math.min(i, this.trail.length - 1)], w = 0.075 * (1 - 0.75 * i / this.trailN); pos.setXYZ(i * 2, t[0] - w, 0.008, t[1]); pos.setXYZ(i * 2 + 1, t[0] + w, 0.008, t[1]); const al = Math.max(0, 1 - i / (this.trail.length - 1)) ** 1.6; col.setW(i * 2, al); col.setW(i * 2 + 1, al); }
      pos.needsUpdate = col.needsUpdate = true;
    }

    this.sweep.visible = view.sweepZ != null;
    if (this.sweep.visible) this.sweep.position.set(0, view.sweepY ?? 0.14, view.sweepZ);

    // 점선
    const pts = view.guide;
    let n = 0;
    if (pts?.length > 1) {
      let left = 0.16, last = [pts[0].x, sceneZ(pts[0].z)];
      const march = (this.time * 0.55) % 0.34;
      left += march;
      for (let i = 1; i < pts.length && n < 48; i++) {
        const cur = [pts[i].x, sceneZ(pts[i].z)];
        let len = Math.hypot(cur[0] - last[0], cur[1] - last[1]);
        while (len >= left && n < 48) {
          const k = left / len;
          last = [lerp(last[0], cur[0], k), lerp(last[1], cur[1], k)];
          len -= left; left = 0.34;
          if (Math.abs(last[0]) > 0.56) { i = 1e9; break; }
          const r = lerp(0.026, 0.017, n / 40);
          d.position.set(last[0], 0.0125, last[1]); d.quaternion.identity(); d.scale.set(r, 1, r * 1.9); d.updateMatrix();
          this.guide.setMatrixAt(n, d.matrix);
          d.position.y = 0.0115; d.scale.set(r * 1.45, 1, r * 2.35); d.updateMatrix();
          this.guideEdge.setMatrixAt(n++, d.matrix);
        }
        left -= len; last = cur;
      }
    }
    this.guide.count = this.guideEdge.count = n;
    this.guide.visible = this.guideEdge.visible = n > 0;
    this.guide.instanceMatrix.needsUpdate = this.guideEdge.instanceMatrix.needsUpdate = true;
    this.guideMat.color.set(view.held ? '#fff36b' : '#ffffff');
    this.pocket.visible = Boolean(view.pocket);
    if (view.pocket) { const k = (this.time * 0.8) % 1; this.pocket.position.set(view.pocket, 0.013, -11.82); this.pocket.scale.setScalar(0.7 + k * 0.7); this.pocket.material.opacity = 1 - k * k; }
  }

  effects(dt) {
    if (Math.abs(this.night - this.nightGoal) > 0.002) { this.night = damp(this.night, this.nightGoal, 3.2, dt); this.applyNight(); }
    this.wave *= Math.exp(-dt * 1.1);
    this.strip.offset.y -= dt * (0.25 + this.wave * 7 + this.night * 1.6);
    this.glowMat.opacity = this.night * (0.34 + 0.1 * Math.sin(this.time * 6)) + this.wave * 0.2;
    if (this.night > 0.02) this.glowMat.color.setHSL((this.time * 0.09) % 1, 1, 0.6);
    else this.glowMat.color.set('#ffd36a');
    this.deck.intensity = lerp(1.6, 1.9, this.night) + this.wave * 3;
    this.flash = Math.max(0, this.flash - dt * 5.5);
    this.star.visible = this.flash > 0 && !this.reduced;
    if (this.star.visible) { this.star.scale.setScalar(this.starSize * (1.5 - this.flash * 0.8)); this.star.material.opacity = this.flash; }
    // 안내판 뒤집기
    this.boardTurn = damp(this.boardTurn, this.boardGoal, 9, dt);
    if (this.boardGoal - this.boardTurn < 0.002) this.boardTurn = this.boardGoal;
    this.board.rotation.x = this.boardTurn * Math.PI;
    this.board.visible = this.boardMirror.visible = this.shotName !== 'title';
    const shown = Math.round(this.boardTurn) & 1;
    this.boardMirror.material = this.mirrorBoardMat[shown];
    this.boardMirror.scale.y = -Math.max(0.02, Math.abs(Math.cos(this.board.rotation.x)));
    if (this.paper.visible) {
      const d = this.dummy;
      this.paperAge += dt;
      this.bits.forEach((b, i) => {
        b.v.y -= 3.6 * dt; b.v.multiplyScalar(Math.exp(-dt * 1.1));
        b.p.addScaledVector(b.v, dt); b.r.addScaledVector(b.w, dt);
        if (b.p.y < 0.01) { b.p.y = 0.01; b.w.setScalar(0); b.v.set(0, 0, 0); }
        d.position.copy(b.p); d.rotation.set(b.r.x, b.r.y, b.r.z); d.scale.setScalar(this.paperAge > 2.6 ? Math.max(0, 1 - (this.paperAge - 2.6) * 2) : 1); d.updateMatrix();
        this.paper.setMatrixAt(i, d.matrix);
      });
      this.paper.instanceMatrix.needsUpdate = true;
      if (this.paperAge > 3.2) this.paper.visible = false;
    }
  }

  draw(view, dt, show = true) {
    if (!this.resize()) return;
    this.time += dt;
    this.shotName = view.shot;
    this.pose(view, dt);
    this.effects(dt);
    this.direct(view, dt);
    if (show) this.renderer.render(this.scene, this.camera);
    this.drawn = true;
  }

  // 바닥의 한 점이 화면 어디인가 (캔버스 안 px)
  toScreen(x, y, z) {
    const v = new THREE.Vector3(x, y, z).project(this.camera);
    return { x: (v.x + 1) * this.w / 2, y: (1 - v.y) * this.h / 2 };
  }
  get info() { const { render, memory } = this.renderer.info; return { calls: render.calls, triangles: render.triangles, textures: memory.textures, ratio: this.ratio }; }
}
