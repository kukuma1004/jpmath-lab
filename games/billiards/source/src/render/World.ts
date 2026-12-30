import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { BallState, TableConfig, Vec2 } from '../physics/types';
import { TABLE } from '../physics/config';
import { MaterialKit, ballTexture, poolBallTexture } from './MaterialKit';
import { createTable, createCue, createRoom } from './TableFactory';
import { disposeModel } from './Geometry';
import { Ribbon } from './Ribbon';

export type View = 'top' | 'eye' | 'chase' | 'title';
export interface Insets { top: number; right: number; bottom: number; left: number }
export interface Guide { cue: Vec2[]; ghost: Vec2 | null; after: Vec2[]; object: Vec2[] }
const UP = new THREE.Vector3(0, 1, 0);
const CAROM: Record<string, [string, string]> = { white: ['#f7efda', '#d44436'], yellow: ['#efbb21', '#a53b24'], red: ['#b52227', '#f4d6ad'], red2: ['#b52227', '#f4d6ad'] };
const GOLD = 0xffce76, MINT = 0x65eac1;

/** Presentation only: reads ball states, never writes them. */
export class World {
  readonly renderer: THREE.WebGLRenderer;
  readonly camera = new THREE.PerspectiveCamera(34, 1, .03, 30);
  readonly scene = new THREE.Scene();
  readonly mats: MaterialKit;
  readonly room: THREE.Group;
  private table: TableConfig = TABLE;
  private tableRoot: THREE.Group;
  private readonly key = new THREE.SpotLight(0xffefdc, 34, 12, .66, .68, 1.3);
  private readonly shadowGeometry = new THREE.PlaneGeometry(1, 1);
  private readonly shadowMaterial: THREE.MeshBasicMaterial;
  private readonly shadows = new Map<string, THREE.Mesh>();
  private readonly balls = new Map<string, THREE.Mesh<THREE.SphereGeometry, THREE.MeshPhysicalMaterial>>();
  private readonly ballMats = new Map<string, THREE.MeshPhysicalMaterial>();
  private ballGeometry = new THREE.SphereGeometry(TABLE.ballRadius, 40, 28);
  private readonly poolTilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
  private readonly falls = new Map<string, { t: number; from: Vec2; to: Vec2; speed: Vec2 }>();
  private readonly wasPocketed = new Map<string, boolean>();
  private readonly cue: THREE.Group;
  private readonly aimLine = new Ribbon(0xffc85e, .0048, .047, 8);
  private readonly afterLine = new Ribbon(0xffc85e, .0056, 0, 400);
  private readonly objectLine = new Ribbon(MINT, .0056, 0, 60);
  private readonly ghost: THREE.Mesh;
  readonly trail = new Ribbon(0xf6e7bd, .0075, 0, 900, .0026);
  readonly memory = new Ribbon(0xf6e7bd, .0042, .03, 900, .0024);
  private readonly hints: THREE.Mesh[] = [];
  private readonly rings: { mesh: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>; t: number; size: number }[] = [];
  private readonly stamps: { mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>; t: number }[] = [];
  private readonly digitTextures: THREE.Texture[] = [];
  private readonly dust: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private readonly dustState: { p: THREE.Vector3; v: THREE.Vector3; t: number; life: number }[] = [];
  private dustNext = 0;
  private readonly pocketMark: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  private readonly place: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  private readonly kitchen: THREE.Mesh;
  view: View = 'title';
  private insets: Insets = { top: 0, right: 0, bottom: 0, left: 0 };
  private width = 1; private height = 1; portrait = true;
  private topPos = new THREE.Vector3(); private topTarget = new THREE.Vector3(); private topUp = new THREE.Vector3(1, 0, 0);
  private shiftX = 0; private shiftY = 0; private viewShift = new THREE.Vector2();
  private readonly pos = new THREE.Vector3(3, 2, 3); private readonly look = new THREE.Vector3(); private readonly up = new THREE.Vector3(0, 1, 0);
  private readonly wantPos = new THREE.Vector3(); private readonly wantLook = new THREE.Vector3(); private readonly wantUp = new THREE.Vector3(0, 1, 0);
  private wantFov = 34; private snap = true;
  private focusPoint: Vec2 | null = null; private focusAmount = 0;
  private aimId = 'white'; private angle = 0; private pull = 0; private stroke: number | null = null; private tip = { x: 0, y: 0 }; private cueShown = false;
  private follow = 0; private kick = 0; private time = 0; private eyeTurn = 0; private eyeLift = 0; zoomed = 1;
  private dpr = 1; private slow = 0; private readonly pointer = new THREE.Vector2(); private readonly ray = new THREE.Raycaster(); private readonly hit = new THREE.Vector3();
  private readonly plane = new THREE.Plane(UP.clone(), 0);
  reduced = false;

  constructor(readonly canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    // The club's own light: one warm lamp over the table, walnut and parquet falling away into the dark.
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1;
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene.background = new THREE.Color(0x11191b); this.scene.fog = new THREE.Fog(0x11191b, 6, 17);
    this.mats = new MaterialKit();
    const pmrem = new THREE.PMREMGenerator(this.renderer), env = new RoomEnvironment();
    this.scene.environment = pmrem.fromScene(env, .05).texture; this.scene.environmentIntensity = .5; env.dispose(); pmrem.dispose();
    this.room = createRoom(this.mats); this.scene.add(this.room);
    this.tableRoot = createTable(this.table, this.mats); this.scene.add(this.tableRoot);
    this.scene.add(new THREE.HemisphereLight(0xc9dce8, 0x493221, .5));
    this.key.position.set(-.7, 3.7, .45); this.key.castShadow = true; this.key.shadow.mapSize.set(1024, 1024);
    this.key.shadow.camera.near = .3; this.key.shadow.camera.far = 7; this.key.shadow.bias = -.00004; this.key.shadow.normalBias = .001;
    const fill = new THREE.DirectionalLight(0xb8d8eb, .49); fill.position.set(2, 3, -1.5);
    this.scene.add(this.key, this.key.target, fill);
    this.shadowMaterial = new THREE.MeshBasicMaterial({ map: this.mats.shadowMap, transparent: true, depthWrite: false, opacity: .82 });
    this.cue = createCue(this.mats); this.scene.add(this.cue);
    this.ghost = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 40), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: .95, depthTest: false, toneMapped: false }));
    this.ghost.rotation.x = -Math.PI / 2; this.ghost.renderOrder = 5; this.ghost.visible = false;
    this.scene.add(this.memory, this.trail, this.aimLine, this.afterLine, this.objectLine, this.ghost);
    this.trail.fade = 0; this.memory.fade = 0; this.aimLine.fade = 0;
    for (let i = 0; i < 15; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(1.32, 1.5, 36), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.visible = false; this.hints.push(m); this.scene.add(m); }
    for (let i = 0; i < 8; i++) { const mesh = new THREE.Mesh(new THREE.RingGeometry(.82, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); mesh.rotation.x = -Math.PI / 2; mesh.visible = false; this.rings.push({ mesh, t: 1, size: .1 }); this.scene.add(mesh); }
    for (let i = 0; i < 10; i++) this.digitTextures.push(digitTexture(String(i)));
    for (let i = 0; i < 9; i++) { const mesh = new THREE.Mesh(new THREE.PlaneGeometry(.17, .17), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false })); mesh.visible = false; mesh.renderOrder = 6; this.stamps.push({ mesh, t: 9 }); this.scene.add(mesh); }
    const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(90 * 3), 3)); dustGeo.setAttribute('a', new THREE.BufferAttribute(new Float32Array(90), 1));
    for (let i = 0; i < 90; i++) this.dustState.push({ p: new THREE.Vector3(), v: new THREE.Vector3(), t: 1, life: 1 });
    this.dust = new THREE.Points(dustGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uS: { value: 1 } }, vertexShader: 'attribute float a;varying float vA;uniform float uS;void main(){vA=a;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=uS*(1.6-a)/-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.62,.83,1.,smoothstep(.5,.0,d)*vA*.55);}' }));
    this.dust.frustumCulled = false; this.scene.add(this.dust);
    this.pocketMark = new THREE.Mesh(new THREE.RingGeometry(1.12, 1.32, 48), new THREE.MeshBasicMaterial({ color: 0xe0bc73, transparent: true, depthTest: false, toneMapped: false })); this.pocketMark.rotation.x = -Math.PI / 2; this.pocketMark.visible = false; this.pocketMark.renderOrder = 4; this.scene.add(this.pocketMark);
    this.place = new THREE.Mesh(new THREE.RingGeometry(1.3, 1.6, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); this.place.rotation.x = -Math.PI / 2; this.place.visible = false; this.scene.add(this.place);
    this.kitchen = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .16, depthWrite: false })); this.kitchen.rotation.x = -Math.PI / 2; this.kitchen.position.y = .0012; this.kitchen.visible = false; this.scene.add(this.kitchen);
  }

  /** null is the club's own blue baize; the others are the same cloth dyed. */
  setCloth(color: number | null) {
    const { cloth, cushion } = this.mats;
    if (color === null) { cloth.color.setHex(0x024b80); cushion.color.setHex(0x053e71); cloth.sheenColor.setHex(0x31607e); cushion.sheenColor.setHex(0x275570); return; }
    cloth.color.setHex(color); cushion.color.setHex(color).multiplyScalar(.8); cloth.sheenColor.setHex(color).lerp(new THREE.Color(0xffffff), .25); cushion.sheenColor.copy(cloth.sheenColor).multiplyScalar(.8);
  }

  setTable(table: TableConfig) {
    if (table.width === this.table.width && table.kind === this.table.kind) return;
    this.scene.remove(this.tableRoot); disposeModel(this.tableRoot, this.mats);
    this.table = table; this.tableRoot = createTable(table, this.mats); this.scene.add(this.tableRoot);
    this.clearBalls();
    this.ballGeometry.dispose(); this.ballGeometry = new THREE.SphereGeometry(table.ballRadius, 40, 28);
    this.trail.erase(); this.memory.erase(); this.fitTop();
  }

  private material(ball: BallState) {
    const key = ball.color === 'pool' ? `n${ball.number}` : ball.color; let m = this.ballMats.get(key);
    if (!m) { m = new THREE.MeshPhysicalMaterial({ map: ball.color === 'pool' ? poolBallTexture(ball.number ?? 1) : ballTexture(...CAROM[ball.color]), color: 0xffffff, metalness: 0, roughness: .2, clearcoat: 1, clearcoatRoughness: .1, envMapIntensity: .78 }); this.ballMats.set(key, m); }
    return m;
  }
  private clearBalls() { for (const m of [...this.balls.values(), ...this.shadows.values()]) this.scene.remove(m); this.balls.clear(); this.shadows.clear(); this.wasPocketed.clear(); this.falls.clear(); }
  sync(states: readonly BallState[]) {
    if (this.balls.size && states.some(s => !this.balls.has(s.id)) || this.balls.size > states.length) this.clearBalls();
    const r = this.table.ballRadius;
    for (const ball of states) {
      let mesh = this.balls.get(ball.id), shade = this.shadows.get(ball.id);
      if (!mesh || !shade) {
        mesh = new THREE.Mesh(this.ballGeometry, this.material(ball)); mesh.castShadow = mesh.receiveShadow = true; this.balls.set(ball.id, mesh);
        shade = new THREE.Mesh(this.shadowGeometry, this.shadowMaterial); shade.rotation.x = -Math.PI / 2; shade.scale.setScalar(r * 3.8); this.shadows.set(ball.id, shade); this.scene.add(mesh, shade);
      }
      mesh.quaternion.set(ball.orientation.x, ball.orientation.y, ball.orientation.z, ball.orientation.w);
      if (ball.color === 'pool') mesh.quaternion.multiply(this.poolTilt);
      const before = this.wasPocketed.get(ball.id);
      if (ball.pocketed) {
        if (before === false) { const p = this.table.pockets!.find(q => q.id === ball.pocketId)!; this.falls.set(ball.id, { t: 0, from: { ...ball.position }, to: { x: p.x, z: p.z }, speed: { x: 0, z: 0 } }); }
        if (!this.falls.has(ball.id)) mesh.visible = false;
      } else { this.falls.delete(ball.id); mesh.visible = true; mesh.position.set(ball.position.x, r, ball.position.z); }
      shade.visible = !ball.pocketed; shade.position.set(ball.position.x + .009, .0014, ball.position.z + .005);
      this.wasPocketed.set(ball.id, !!ball.pocketed);
    }
  }
  position(id: string) { return this.balls.get(id)?.position ?? null; }

  setAim(id: string, angle: number, pull: number, tip: { x: number; y: number }, shown: boolean, stroke: number | null) {
    this.aimId = id; this.angle = angle; this.pull = pull; this.tip = tip; this.cueShown = shown; this.stroke = stroke;
  }
  setGuide(g: Guide | null, color = 0xffc85e, objectColor = MINT) {
    if (!g) { this.aimLine.erase(); this.afterLine.erase(); this.objectLine.erase(); this.ghost.visible = false; return; }
    this.aimLine.setPath(g.cue); this.afterLine.color = color; this.afterLine.setPath(g.after); this.objectLine.color = objectColor; this.objectLine.setPath(g.object);
    this.ghost.visible = !!g.ghost; if (g.ghost) { this.ghost.position.set(g.ghost.x, this.table.ballRadius, g.ghost.z); this.ghost.scale.setScalar(this.table.ballRadius); }
  }
  setHints(ids: readonly string[], selected: string | null) {
    this.hints.forEach((m, i) => { const p = ids[i] ? this.balls.get(ids[i]) : null; m.visible = !!p?.visible && ids[i] !== undefined; if (!p) return; m.position.set(p.position.x, .003, p.position.z); m.scale.setScalar(this.table.ballRadius * (ids[i] === selected ? 1.18 : 1)); (m.material as THREE.MeshBasicMaterial).color.setHex(ids[i] === selected ? 0xf1c777 : 0xc4d5cf); });
  }
  setPocket(id: string | null) { const p = this.table.pockets?.find(q => q.id === id); this.pocketMark.visible = !!p; if (p) { this.pocketMark.position.set(p.x, .075, p.z); this.pocketMark.scale.setScalar(p.radius); } }
  setPlacing(p: Vec2 | null, ok = true, kitchen = false) {
    this.place.visible = !!p; if (p) { this.place.position.set(p.x, .003, p.z); this.place.scale.setScalar(this.table.ballRadius); this.place.material.color.setHex(ok ? 0xcce0bd : 0xe57058); }
    this.kitchen.visible = !!p && kitchen; if (kitchen) { this.kitchen.scale.set(this.table.width / 4, this.table.height, 1); this.kitchen.position.x = -this.table.width * 3 / 8; }
  }

  // ---- effects -------------------------------------------------------------
  ring(p: Vec2, strength: number, color = 0xf6e7bd) { const r = this.rings.reduce((a, b) => a.t > b.t ? a : b); r.t = 0; r.size = .03 + Math.min(.075, strength * .026); r.mesh.position.set(p.x, .004, p.z); r.mesh.material.color.setHex(color); r.mesh.visible = true; }
  stamp(p: Vec2, n: number, color = 0xffffff) {
    const s = this.stamps.reduce((a, b) => a.t > b.t ? a : b); s.t = 0; s.mesh.visible = true; s.mesh.material.map = this.digitTextures[Math.min(9, n)]; s.mesh.material.color.setHex(color); s.mesh.material.needsUpdate = true;
    const hx = this.table.width / 2, hz = this.table.height / 2; s.mesh.position.set(THREE.MathUtils.clamp(p.x * 1.0, -hx + .02, hx - .02) + Math.sign(p.x) * (Math.abs(p.x) > hx - .06 ? .13 : 0), .09, p.z + Math.sign(p.z) * (Math.abs(p.z) > hz - .06 ? .13 : 0));
  }
  clearStamps() { for (const s of this.stamps) { s.t = 9; s.mesh.visible = false; } }
  puff(p: Vec2, angle: number, amount: number) {
    for (let i = 0; i < 5 + amount * 14; i++) { const d = this.dustState[this.dustNext++ % 90]; d.p.set(p.x - Math.cos(angle) * .04, this.table.ballRadius * 1.1, p.z - Math.sin(angle) * .04); const a = angle + (Math.random() - .5) * 2.4, s = (.05 + Math.random() * .4) * (.4 + amount); d.v.set(Math.cos(a) * s, .06 + Math.random() * .3, Math.sin(a) * s); d.t = 0; d.life = .5 + Math.random() * .6; }
  }
  bump(amount: number) { if (!this.reduced) this.kick = Math.min(1, this.kick + amount); }
  focus(p: Vec2 | null, amount = 1) { this.focusPoint = p; this.focusAmount = p ? amount : 0; }

  // ---- camera --------------------------------------------------------------
  setView(view: View, snap = false) { if (view !== this.view) { this.eyeTurn = 0; this.eyeLift = 0; } this.view = view; if (snap) this.snap = true; }
  orbit(dx: number, dy: number) { this.eyeTurn += dx * .004; this.eyeLift = THREE.MathUtils.clamp(this.eyeLift + dy * .003, -.1, .8); }
  setInsets(i: Insets) { this.insets = i; this.fitTop(); }
  resize(width: number, height: number) {
    this.width = Math.max(1, width); this.height = Math.max(1, height); this.portrait = height > width * 1.02;
    this.dpr = Math.min(devicePixelRatio || 1, width < 700 ? 1.5 : 2, this.dprCap); this.renderer.setPixelRatio(this.dpr); this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height; this.fitTop(); this.snap = true;
  }
  private dprCap = 2;
  set sharp(v: boolean) { this.dprCap = v ? 2 : 1; this.renderer.shadowMap.enabled = v; this.key.castShadow = v; this.resize(this.width, this.height); }

  /** Find the closest camera that shows the whole table inside the HUD's free rectangle. */
  private fitTop() {
    const { top, right, bottom, left } = this.insets, w = Math.max(60, this.width - left - right), h = Math.max(60, this.height - top - bottom);
    const elevation = this.portrait ? 1.40 : 1.27, az = this.portrait ? new THREE.Vector3(-1, 0, 0) : new THREE.Vector3(0, 0, 1);
    const dir = az.clone().multiplyScalar(Math.cos(elevation)).addScaledVector(UP, Math.sin(elevation));
    const cam = new THREE.PerspectiveCamera(34, this.width / this.height, .03, 30), hx = this.table.width / 2 + .225, hz = this.table.height / 2 + .225, v = new THREE.Vector3();
    cam.up.copy(UP);
    let lo = 1, hi = 26, box = { x0: 0, x1: 0, y0: 0, y1: 0 };
    for (let k = 0; k < 26; k++) {
      const d = (lo + hi) / 2; cam.position.copy(dir).multiplyScalar(d); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
      box = { x0: 9, x1: -9, y0: 9, y1: -9 };
      for (const x of [-hx, hx]) for (const z of [-hz, hz]) for (const y of [-.15, .07]) { v.set(x, y, z).project(cam); box.x0 = Math.min(box.x0, v.x); box.x1 = Math.max(box.x1, v.x); box.y0 = Math.min(box.y0, v.y); box.y1 = Math.max(box.y1, v.y); }
      if ((box.x1 - box.x0) / 2 * this.width > w || (box.y1 - box.y0) / 2 * this.height > h) lo = d; else hi = d;
    }
    this.topPos.copy(dir).multiplyScalar(hi); this.topTarget.set(0, 0, 0);
    const cx = (box.x0 + box.x1) / 2 * this.width / 2, cy = -(box.y0 + box.y1) / 2 * this.height / 2;
    this.shiftX = cx - (left - right) / 2; this.shiftY = cy - (top - bottom) / 2;
  }

  update(dt: number) {
    this.time += dt; const r = this.table.ballRadius;
    // Balls dropping through the pockets.
    for (const [id, f] of this.falls) {
      f.t += dt; const mesh = this.balls.get(id)!; const k = 1 - Math.exp(-f.t * 15);
      mesh.position.set(f.from.x + (f.to.x - f.from.x) * k, r - 4.2 * f.t * f.t, f.from.z + (f.to.z - f.from.z) * k); mesh.visible = f.t < .3;
      if (f.t > .3) this.falls.delete(id);
    }
    for (const ringState of this.rings) if (ringState.mesh.visible) { ringState.t += dt / .34; const e = 1 - Math.pow(1 - Math.min(1, ringState.t), 3); ringState.mesh.scale.setScalar(r + ringState.size * e); ringState.mesh.material.opacity = .55 * (1 - ringState.t); if (ringState.t >= 1) ringState.mesh.visible = false; }
    for (const s of this.stamps) if (s.mesh.visible) { s.t += dt; const pop = s.t < .16 ? .4 + .9 * Math.sin(s.t / .16 * 1.9) : 1; s.mesh.scale.setScalar(Math.max(.2, pop)); s.mesh.quaternion.copy(this.camera.quaternion); s.mesh.material.opacity = THREE.MathUtils.clamp((4.2 - s.t) * 2, 0, 1); if (s.t > 4.2) s.mesh.visible = false; }
    const dp = this.dust.geometry.getAttribute('position') as THREE.BufferAttribute, da = this.dust.geometry.getAttribute('a') as THREE.BufferAttribute;
    this.dustState.forEach((d, i) => { if (d.t < 1) { d.t += dt / d.life; d.p.addScaledVector(d.v, dt); d.v.multiplyScalar(Math.exp(-dt * 5)); d.v.y -= dt * .1; } dp.setXYZ(i, d.p.x, d.t < 1 ? d.p.y : -9, d.p.z); da.setX(i, Math.max(0, 1 - d.t)); });
    dp.needsUpdate = da.needsUpdate = true; this.dust.material.uniforms.uS.value = this.height * this.dpr * .07;
    this.pocketMark.material.opacity = .65 + .35 * Math.sin(this.time * 5); this.ghost.material = this.ghost.material;
    this.placeCue(); this.placeCamera(dt);
    // From high above, the haze has to start beyond the table or it would grey the cloth.
    const fog = this.scene.fog as THREE.Fog; fog.near = Math.max(6, this.camera.position.length() + 1.6); fog.far = fog.near + 11;
  }

  private placeCue() {
    const ball = this.balls.get(this.aimId); this.cue.visible = this.cueShown && !!ball?.visible; if (!ball || !this.cue.visible) return;
    const r = this.table.ballRadius, dx = Math.cos(this.angle), dz = Math.sin(this.angle), side = this.tip.x * r, up = this.tip.y * r, depth = Math.sqrt(Math.max(r * r * .2, r * r - side * side - up * up));
    const gap = this.stroke === null ? .016 + this.pull * .34 + (this.pull ? 0 : Math.sin(this.time * 2.2) * .004 + .006) : this.stroke;
    // Lift the butt just enough to clear the rail behind the ball.
    const hx = this.table.width / 2, hz = this.table.height / 2;
    const back = Math.min(dx > 0 ? (ball.position.x + hx) / Math.max(1e-4, dx) : (hx - ball.position.x) / Math.max(1e-4, -dx), dz > 0 ? (ball.position.z + hz) / Math.max(1e-4, dz) : (hz - ball.position.z) / Math.max(1e-4, -dz));
    const tilt = THREE.MathUtils.clamp(Math.atan2(.086 - r - up, Math.max(.05, back - gap)), .045, .5);
    const c = Math.cos(tilt), s = Math.sin(tilt), reach = depth + gap;
    this.cue.position.set(ball.position.x - dx * reach * c - dz * side, r + up + reach * s * .9, ball.position.z - dz * reach * c + dx * side);
    this.cue.quaternion.setFromAxisAngle(UP, -this.angle).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -tilt));
  }

  private placeCamera(dt: number) {
    const p = this.wantPos, t = this.wantLook, u = this.wantUp; let shift = 0, lift = 0; let fov = 34; let rate = 5.5;
    const ball = this.balls.get(this.aimId)?.position ?? this.look;
    if (this.view === 'title') {
      const a = this.time * .05, sway = Math.sin(a) * .22; const tall = this.portrait;
      p.set(-3.05 + Math.cos(a) * .1, tall ? 1.55 : 1.12, tall ? .75 + sway : 1.75 + sway); t.set(tall ? .55 : 1.2, tall ? -.05 : -.1, tall ? -.02 : -.75); u.copy(UP); fov = tall ? 60 : 46; rate = 3; lift = tall ? this.height * .2 : 0;
    } else if (this.view === 'eye') {
      const a = this.angle + this.eyeTurn, l = this.portrait ? .74 : .82, dx = Math.cos(this.angle), dz = Math.sin(this.angle), hx = this.table.width / 2, hz = this.table.height / 2,
        behind = Math.min((dx > 0 ? ball.x + hx : hx - ball.x) / Math.max(1e-4, Math.abs(dx)), (dz > 0 ? ball.z + hz : hz - ball.z) / Math.max(1e-4, Math.abs(dz))),
        rise = .30 + Math.max(0, .75 - behind) * .42 + this.eyeLift; p.set(ball.x - Math.cos(a) * l, .03 + rise, ball.z - Math.sin(a) * l); t.set(ball.x + Math.cos(a) * .75, .0, ball.z + Math.sin(a) * .75); u.copy(UP); fov = this.portrait ? 56 : 44; rate = 9; shift = 1;
    } else if (this.view === 'chase') {
      const c = this.focusPoint ?? { x: ball.x, z: ball.z }; this.follow += dt * .16; const a = this.angle + Math.sin(this.follow) * .5 - .5;
      p.set(THREE.MathUtils.clamp(c.x - Math.cos(a) * 1.05, -2.3, 2.3), .52, THREE.MathUtils.clamp(c.z - Math.sin(a) * 1.05, -1.5, 1.5)); t.set(c.x, .02, c.z); u.copy(UP); fov = this.portrait ? 54 : 40; rate = 3.4;
    } else {
      shift = 1; p.copy(this.topPos).multiplyScalar(this.zoomed); t.copy(this.topTarget); u.copy(UP);
      if (this.focusPoint && !this.reduced) { const k = this.focusAmount; t.lerp(this.tmp.set(this.focusPoint.x, 0, this.focusPoint.z), .72 * k); p.multiplyScalar(1 - .42 * k).add(this.tmp.set(this.focusPoint.x, 0, this.focusPoint.z).multiplyScalar(.72 * k)); rate = 6.5; }
    }
    this.wantFov = fov; const k = this.snap || this.reduced ? 1 : 1 - Math.exp(-dt * rate); this.snap = false;
    this.pos.lerp(p, k); this.look.lerp(t, k); this.up.lerp(u, k).normalize(); this.camera.fov += (this.wantFov - this.camera.fov) * k;
    this.viewShift.x += (this.shiftX * shift - this.viewShift.x) * k; this.viewShift.y += (this.shiftY * shift * (this.view === 'eye' ? .6 : 1) + lift - this.viewShift.y) * k;
    this.camera.position.copy(this.pos); this.camera.up.copy(this.up);
    if (this.kick > .001) { this.kick *= Math.exp(-dt * 9); const a = this.kick * .012 * this.pos.length() * .3; this.camera.position.x += Math.sin(this.time * 71) * a; this.camera.position.z += Math.cos(this.time * 83) * a; }
    this.camera.lookAt(this.look);
    this.camera.setViewOffset(this.width, this.height, this.viewShift.x, this.viewShift.y, this.width, this.height);
  }
  private readonly tmp = new THREE.Vector3();
  settleCamera() { this.snap = true; }

  /** Keep the frame rate: if the phone struggles, spend fewer pixels rather than fewer frames. */
  measure(ms: number) {
    this.slow = this.slow * .97 + (ms > 25 ? 1 : 0) * .03;
    if (this.slow > .6 && this.dpr > 1) { this.slow = 0; this.dprCap = Math.max(1, this.dpr - .34); const keep = this.snap; this.resize(this.width, this.height); this.snap = keep; }
  }
  render() { this.renderer.render(this.scene, this.camera); }

  toTable(x: number, y: number, h = 0): Vec2 | null {
    const b = this.canvas.getBoundingClientRect(); this.pointer.set((x - b.left) / b.width * 2 - 1, 1 - (y - b.top) / b.height * 2);
    this.camera.updateMatrixWorld(); this.ray.setFromCamera(this.pointer, this.camera); this.plane.constant = -h;
    return this.ray.ray.intersectPlane(this.plane, this.hit) ? { x: this.hit.x, z: this.hit.z } : null;
  }
  toScreen(p: Vec2, h = 0) { const b = this.canvas.getBoundingClientRect(), v = this.tmp.set(p.x, h, p.z).project(this.camera); return { x: b.left + (v.x + 1) / 2 * b.width, y: b.top + (1 - v.y) / 2 * b.height }; }
  info() { const i = this.renderer.info; return { calls: i.render.calls, triangles: i.render.triangles, dpr: this.dpr, textures: i.memory.textures }; }
}
function digitTexture(s: string) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!; g.font = '500 96px Pretendard, "Noto Sans KR", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = 'rgba(12,22,25,.85)'; g.strokeText(s, 64, 70); g.fillStyle = '#fff'; g.fillText(s, 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
