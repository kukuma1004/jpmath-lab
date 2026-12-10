import * as THREE from 'three';

const PALE_MINT = 0xa1ffd6;
const CORAL = 0xff8f80;
const BALL_RADIUS = 0.108;
const DECK_FRONT = -12;
const PIVOT_HEIGHT = 0.164;
const PIN_TOP = 0.378;
const RETURN_Z = 0.52;

function sceneZ(z) {
  // Compress the long roll for the camera while keeping the pin rack in full scale.
  return z > -18 ? z * (2 / 3) : DECK_FRONT + (z + 18);
}

function texture(width, height, paint, colorSpace = THREE.SRGBColorSpace) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d'));
  const result = new THREE.CanvasTexture(canvas);
  result.colorSpace = colorSpace;
  return result;
}

function randomSequence(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function mapleTexture() {
  const random = randomSequence(539);
  return texture(512, 1024, (ctx) => {
    for (let board = 0; board < 39; board++) {
      const x = board * 512 / 39;
      const width = 512 / 39;
      for (let y = -180 * random(); y < 1024; y += 130 + random() * 280) {
        const red = 166 + Math.floor(random() * 39);
        ctx.fillStyle = 'rgb(' + red + ',' + (red - 47) + ',' + (red - 91) + ')';
        ctx.fillRect(x, y, width + 1, 1025 - y);
        ctx.fillStyle = 'rgba(62, 31, 20, 0.28)';
        ctx.fillRect(x, y, width, 0.65);
      }
      ctx.fillStyle = 'rgba(62, 31, 20, 0.22)';
      ctx.fillRect(x, 0, 0.65, 1024);
      for (let grain = 0; grain < 19; grain++) {
        const grainX = x + random() * width;
        const start = random() * 1024;
        ctx.strokeStyle = grain % 3 ? 'rgba(69, 35, 18, 0.13)' : 'rgba(255, 232, 168, 0.27)';
        ctx.lineWidth = 0.22 + random() * 0.8;
        ctx.beginPath();
        ctx.moveTo(grainX, start);
        ctx.quadraticCurveTo(grainX + random() * 1.9, start + 55, grainX, start + 80 + random() * 210);
        ctx.stroke();
      }
    }
    const varnish = ctx.createLinearGradient(0, 0, 512, 0);
    varnish.addColorStop(0, 'rgba(67, 23, 25, 0.14)');
    varnish.addColorStop(0.28, 'rgba(249, 188, 128, 0.03)');
    varnish.addColorStop(0.62, 'rgba(255, 230, 176, 0.25)');
    varnish.addColorStop(1, 'rgba(60, 45, 32, 0.22)');
    ctx.fillStyle = varnish;
    ctx.fillRect(0, 0, 512, 1024);
  });
}

function ballTexture(team) {
  const light = new THREE.Color(team === 0 ? 0x4aa784 : 0xd16a62);
  const pearl = new THREE.Color(team === 0 ? 0xb8ce84 : 0xffc39a);
  const dark = new THREE.Color(team === 0 ? 0x07342f : 0x512139);
  const shade = new THREE.Color();
  return texture(512, 256, (ctx) => {
    const image = ctx.createImageData(512, 256);
    for (let y = 0; y < 256; y++) {
      const v = y / 256;
      for (let x = 0; x < 512; x++) {
        const u = x / 512 * 2 * Math.PI;
        const flow = 12 * v + 1.45 * Math.sin(u + 4 * v) + 0.52 * Math.sin(3 * u - 5 * v);
        const layer = (1 + Math.sin(flow)) / 2;
        const thread = Math.pow((1 + Math.cos(flow * 8 + 0.8 * Math.sin(u))) / 2, 5);
        shade.copy(dark).lerp(light, 0.04 + 0.54 * layer)
          .lerp(pearl, layer ** 2.8 * (0.25 + 0.75 * thread)).convertLinearToSRGB();
        const offset = (y * 512 + x) * 4;
        image.data[offset] = shade.r * 255;
        image.data[offset + 1] = shade.g * 255;
        image.data[offset + 2] = shade.b * 255;
        image.data[offset + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
  });
}

function environmentTexture() {
  const map = texture(512, 256, (ctx) => {
    ctx.fillStyle = '#1b1715';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#493726';
    ctx.fillRect(0, 155, 512, 101);
    ctx.fillStyle = '#d5a16f';
    ctx.fillRect(0, 77, 512, 5);
    ctx.fillStyle = '#ffe5b6';
    ctx.fillRect(28, 35, 107, 16);
    ctx.fillRect(172, 66, 170, 11);
    ctx.fillRect(418, 51, 41, 15);
    ctx.fillStyle = '#ffd090';
    ctx.fillRect(332, 90, 69, 6);
    ctx.fillStyle = '#654329';
    ctx.fillRect(0, 183, 512, 5);
  });
  map.mapping = THREE.EquirectangularReflectionMapping;
  return map;
}

function panelTexture(number, central) {
  return texture(512, 256, (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, 256);
    gradient.addColorStop(0, central ? '#30251b' : '#1e211d');
    gradient.addColorStop(1, '#101411');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = central ? '#aa8250' : '#715837';
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, 488, 232);
    ctx.fillStyle = central ? '#ffdf9a' : '#989380';
    ctx.font = central ? '700 121px Georgia, serif' : '600 82px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.save();
    ctx.translate(256, central ? 158 : 130);
    ctx.scale(0.84, 1);
    ctx.fillText(number, 0, 0);
    ctx.restore();
    if (central) {
      ctx.fillStyle = '#f5ce9f';
      ctx.font = '700 29px Arial, sans-serif';
      ctx.fillText('L A N E', 256, 63);
      ctx.fillStyle = '#c48851';
      ctx.fillRect(20, 19, 118, 2);
      ctx.fillRect(374, 235, 118, 2);
    }
  });
}

function acousticTexture() {
  return texture(160, 128, (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, 128);
    gradient.addColorStop(0, '#44605f');
    gradient.addColorStop(0.76, '#324a49');
    gradient.addColorStop(1, '#293b3b');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 160, 128);
    for (let y = 2; y < 128; y += 4) {
      for (let x = 2; x < 160; x += 4) {
        ctx.fillStyle = 'rgba(19, 35, 31, 0.47)';
        ctx.fillRect(x, y, 1.5, 1.3);
      }
    }
    // Each wall bay meets a brass sconce at the seam. Bake its warm wash into the felt.
    for (const x of [0, 160]) {
      ctx.save();
      ctx.translate(x, 24);
      ctx.scale(0.58, 1);
      const light = ctx.createRadialGradient(0, 0, 1, 0, 0, 80);
      light.addColorStop(0, 'rgba(255, 214, 137, .40)');
      light.addColorStop(.42, 'rgba(222, 175, 104, .13)');
      light.addColorStop(1, 'rgba(222, 175, 104, 0)');
      ctx.fillStyle = light;
      ctx.fillRect(-80, -80, 160, 160);
      ctx.restore();
    }
    ctx.fillStyle = '#53605a';
    ctx.fillRect(0, 2, 160, 1.5);
    ctx.fillStyle = '#111b19';
    ctx.fillRect(0, 124, 160, 1.7);
  });
}

function standard(color, roughness, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function lit(color, intensity = 0.85) {
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.45 });
}

function plane(scene, width, depth, material, x, y, z) {
  const object = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material);
  object.rotation.x = -Math.PI / 2;
  object.position.set(x, y, z);
  scene.add(object);
  return object;
}

class BoxBatches {
  constructor(scene) {
    this.scene = scene;
    this.geometry = new THREE.BoxGeometry(1, 1, 1);
    this.entries = new Map();
  }

  add(material, w, h, d, x, y, z) {
    let matrices = this.entries.get(material);
    if (!matrices) {
      matrices = [];
      this.entries.set(material, matrices);
    }
    const matrix = new THREE.Matrix4().makeScale(w, h, d);
    matrix.setPosition(x, y, z);
    matrices.push(matrix);
  }

  finish() {
    for (const [material, matrices] of this.entries) {
      const mesh = new THREE.InstancedMesh(this.geometry, material, matrices.length);
      matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix));
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      this.scene.add(mesh);
    }
  }
}

function addFixtureLight(scene) {
  // Wide bounced light and narrow streaks share one soft mask on all five lanes.
  const glow = texture(64, 128, (ctx) => {
    ctx.scale(32, 64);
    const fade = ctx.createRadialGradient(1, 1, 0, 1, 1, 1);
    fade.addColorStop(0, '#ffffff');
    fade.addColorStop(0.14, '#ffffffab');
    fade.addColorStop(0.50, '#ffffff36');
    fade.addColorStop(1, '#ffffff00');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 2, 2);
  });
  const material = new THREE.MeshBasicMaterial({
    map: glow, color: 0xffd5ab, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, toneMapped: false,
  });
  const matrices = [];
  const colors = [];
  const stamp = new THREE.Object3D();
  function add(x, y, z, w, h, intensity) {
    stamp.position.set(x, y, z);
    stamp.scale.set(w, h, 1);
    stamp.updateMatrix();
    matrices.push(stamp.matrix.clone());
    colors.push(new THREE.Color().setScalar(intensity));
  }
  for (const side of [-1, 1]) {
    stamp.rotation.set(0, -side * Math.PI / 2, 0);
    for (let bay = 0; bay < 8; bay++) {
      const z = 2.5 - bay * 2.4;
      add(side * 3.80, 1.96, z, 0.91, 1.58, 0.28);
      add(side * 3.80, 2.03, z, 0.32, 0.84, 0.52);
    }
  }
  stamp.rotation.set(-Math.PI / 2, 0, 0);
  for (let lane = -2; lane <= 2; lane++) {
    const center = lane * 1.50;
    for (let bay = 0; bay < 5; bay++) {
      const z = -1.45 - bay * 2.50;
      const x = center + (lane < 0 ? -1 : 1) * (0.15 + 0.10 * Math.sin(bay + lane));
      add(x, 0.003, z, 0.58, 3.35, 0.065);
      add(x, 0.004, z, 0.17, 2.55, 0.065);
      add(x, 0.005, z, 0.063, 1.83, 0.065);
    }
    const deckGain = lane === 0 ? 1 : 0.75;
    add(center - 0.08, 0.006, -12.13, 0.73, 1.85, 0.13 * deckGain);
    add(center - 0.08, 0.007, -11.91, 0.22, 1.48, 0.16 * deckGain);
    for (const side of [-1, 1]) {
      add(center + side * 0.695, 0.005, -11.93, 0.038, 1.56, 0.28 * deckGain);
    }
  }
  // Spill on the pinsetter valance and pit gives each practical lamp a visible source.
  stamp.rotation.set(0, 0, 0);
  for (let lane = -2; lane <= 2; lane++) {
    const x = lane * 1.50;
    const gain = lane === 0 ? 1 : 0.52;
    add(x, 0.609, -13.627, 0.94, 0.14, 0.37 * gain);
    add(x, 0.609, -13.624, 0.52, 0.046, 0.80 * gain);
    add(x, 0.29, -14.105, 1.22, 0.52, 0.105 * gain);
  }
  const lights = new THREE.InstancedMesh(new THREE.PlaneGeometry(), material, matrices.length);
  matrices.forEach((matrix, index) => {
    lights.setMatrixAt(index, matrix);
    lights.setColorAt(index, colors[index]);
  });
  scene.add(lights);
}

function buildAlley(scene) {
  const maple = mapleTexture();
  maple.anisotropy = 4;
  const brightWood = new THREE.MeshPhysicalMaterial({
    color: 0xb2a48f, map: maple, roughness: 0.48, clearcoat: 0.19,
    clearcoatRoughness: 0.38, specularIntensity: 0.53,
  });
  const sideWood = new THREE.MeshPhysicalMaterial({
    color: 0x746b60, map: maple, roughness: 0.41, clearcoat: 0.24, specularIntensity: 0.34,
  });
  const approach = new THREE.MeshStandardMaterial({ color: 0x8c7968, map: maple, roughness: 0.57 });
  new THREE.TextureLoader().load(import.meta.env.BASE_URL + 'maple-albedo.webp', (albedo) => {
    albedo.colorSpace = THREE.SRGBColorSpace;
    albedo.anisotropy = 4;
    for (const surface of [brightWood, sideWood, approach]) {
      surface.map = albedo;
      surface.needsUpdate = true;
    }
    maple.dispose();
  }, undefined, () => { /* The locally painted maple remains available offline. */ });
  const carpet = standard(0x101a29, 0.9);
  const panel = standard(0x201f1b, 0.81);
  const acoustic = new THREE.MeshStandardMaterial({ map: acousticTexture(), roughness: 0.87 });
  const darkMetal = standard(0x393735, 0.48, 0.29);
  const gutter = standard(0x25221d, 0.33, 0.25);
  const casing = standard(0x544b42, 0.45, 0.23);
  const brass = standard(0x92744e, 0.38, 0.38);
  const ivory = lit(0xffdfab, 1.60);
  const mint = lit(0xffb957, 1.32);
  const dimMint = lit(0xb88a51, 0.30);
  const rearPanel = standard(0x494038, 0.64);
  const pit = standard(0x141510, 0.95);
  const floorPedestal = standard(0x332d24, 0.61, 0.19);
  const box = new BoxBatches(scene);
  const laneEnd = -13.1;
  const foulZ = 0.58;
  const laneLength = foulZ - laneEnd;

  box.add(carpet, 13, 0.08, 23, 0, -0.17, -5.5);
  box.add(panel, 13, 0.12, 23, 0, 3.10, -5.5);
  box.add(panel, 13, 3.3, 0.30, 0, 1.55, -15.2);
  for (const side of [-1, 1]) {
    box.add(panel, 0.24, 3.35, 22, side * 4.05, 1.52, -5.5);
    box.add(darkMetal, 0.12, 0.54, 22, side * 3.94, 0.38, -5.5);
    box.add(dimMint, 0.035, 0.025, 19, side * 3.87, 0.67, -5.5);
    box.add(darkMetal, 0.10, 0.11, 19, side * 3.50, 2.90, -5.5);
    for (let bay = 0; bay < 8; bay++) {
      const z = 2.5 - bay * 2.4;
      box.add(casing, 0.075, 2.1, 0.042, side * 3.86, 1.73, z);
      box.add(acoustic, 0.035, 1.82, 2.30, side * 3.87, 1.47, z - 1.15);
      box.add(darkMetal, 0.064, 0.035, 2.31, side * 3.85, 0.55, z - 1.15);
      box.add(panel, 0.062, 0.025, 2.31, side * 3.85, 2.39, z - 1.15);
      box.add(brass, 0.07, 0.44, 0.15, side * 3.79, 2.04, z);
      box.add(ivory, 0.085, 0.30, 0.11, side * 3.73, 2.04, z);
      for (const y of [1.87, 1.91, 2.17, 2.21]) {
        box.add(brass, 0.12, 0.025, 0.15, side * 3.73, y, z);
      }
      for (const edge of [-0.034, 0.034]) {
        box.add(brass, 0.012, 0.30, 0.009, side * 3.679, 2.04, z + edge);
      }
      box.add(brass, 0.045, 0.032, 0.03, side * 3.81, 0.77, z);
    }
  }
  for (let level = 0; level < 5; level++) {
    const z = level === 4 ? -13.45 : 0.65 - level * 3.3;
    box.add(darkMetal, 7.8, 0.085, 0.21, 0, 2.82, z);
    box.add(brass, 3.82, 0.065, 0.93, 0, 2.77, z - 0.18);
    box.add(panel, 3.73, 0.032, 0.85, 0, 2.727, z - 0.18);
    box.add(ivory, 3.56, 0.018, 0.70, 0, 2.70, z - 0.18);
    for (const x of [-1.21, -0.61, 0.61, 1.21]) {
      box.add(brass, 0.018, 0.019, 0.72, x, 2.686, z - 0.18);
    }
  }

  for (let lane = -2; lane <= 2; lane++) {
    const center = lane * 1.50;
    const central = lane === 0;
    const facing = central ? casing : darkMetal;
    plane(scene, 1.10, laneLength, central ? brightWood : sideWood, center, 0, (foulZ + laneEnd) / 2);
    plane(scene, 1.10, 4.40, approach, center, 0.002, foulZ + 2.2);
    box.add(panel, 1.1, 0.14, laneLength, center, -0.073, (foulZ + laneEnd) / 2);
    box.add(pit, 1.28, 0.08, 1.10, center, -0.058, -13.57);
    box.add(pit, 1.25, 0.50, 0.12, center, 0.17, -14.18);
    box.add(facing, 1.38, 0.19, 0.15, center, 0.70, -13.75);
    box.add(central ? mint : dimMint, central ? 0.49 : 0.31, 0.019, 0.027, center, 0.60, -13.647);
    box.add(facing, 1.44, 1.02, 0.14, center, 1.31, -13.88);
    box.add(rearPanel, 1.32, 0.31, 0.065, center, 1.97, -13.91);
    box.add(darkMetal, 1.36, 0.054, 0.13, center, 2.13, -13.87);
    box.add(central ? brass : casing, 1.40, 0.034, 0.10, center, 0.802, -13.761);
    for (let rib = -15; rib <= 15; rib++) {
      box.add(brass, 0.012, 0.25, 0.022, center + rib * 0.042, 1.97, -13.862);
    }
    for (const x of [-0.70, 0.70]) {
      box.add(brass, 0.022, 2.05, 0.075, center + x, 1.07, -13.765);
    }
    box.add(brass, 1.40, 0.026, 0.08, center, 1.802, -13.765);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.63), new THREE.MeshBasicMaterial({
      map: panelTexture(String(21 + lane), central),
    }));
    sign.position.set(center, 1.115, -13.799);
    scene.add(sign);

    for (const side of [-1, 1]) {
      const x = center + side * 0.626;
      box.add(gutter, 0.154, 0.037, laneLength, x, -0.049, (foulZ + laneEnd) / 2);
      box.add(casing, 0.02, 0.056, laneLength, center + side * 0.697, -0.028, (foulZ + laneEnd) / 2);
      box.add(central ? brass : gutter, 0.013, 0.016, laneLength, center + side * 0.551, -0.005, (foulZ + laneEnd) / 2);
      box.add(facing, 0.055, 0.62, 0.1, center + side * 0.696, 0.31, -13.78);
      if (side === 1 || lane === -2) {
        box.add(casing, 0.040, 0.065, laneLength + 0.2, center + side * 0.750, -0.017, -6.34);
      }

    }
  }

  box.add(brass, 1.12, 0.009, 0.032, 0, 0.0046, 0.58);
  box.add(darkMetal, 1.12, 0.008, 0.057, 0, 0.0047, 0.632);
  for (const side of [-1, 1]) {
    const x = side * 1.28;
    box.add(floorPedestal, 0.30, 0.10, 0.98, x, 0.02, RETURN_Z + 0.60);
    box.add(casing, 0.22, 0.07, 0.95, x, 0.105, RETURN_Z + 0.61);
    box.add(casing, 0.41, 0.13, 0.27, x, 0.065, RETURN_Z + 0.005);
    box.add(brass, 0.42, 0.018, 0.28, x, 0.128, RETURN_Z + 0.005);
  }
  box.finish();
  buildBallReturns(scene, { brass, pit, glow: mint });
  addFixtureLight(scene);

  const marking = new THREE.MeshBasicMaterial({ color: 0x493939, side: THREE.DoubleSide });
  const arrow = new THREE.Shape();
  arrow.moveTo(-0.029, -0.062);
  arrow.lineTo(0.029, -0.062);
  arrow.lineTo(0, 0.094);
  arrow.closePath();
  const arrowGeometry = new THREE.ShapeGeometry(arrow);
  const dotGeometry = new THREE.CircleGeometry(0.0085, 10);
  const marks = new THREE.InstancedMesh(arrowGeometry, marking, 7);
  const dots = new THREE.InstancedMesh(dotGeometry, marking, 23);
  const stamp = new THREE.Object3D();
  stamp.rotation.x = -Math.PI / 2;
  for (let index = 0; index < 7; index++) {
    stamp.position.set((index - 3) * 0.126, 0.006, -3.27 + Math.abs(index - 3) * 0.18);
    stamp.updateMatrix();
    marks.setMatrixAt(index, stamp.matrix);
  }
  let dotIndex = 0;
  for (const z of [-0.88, 0.39, 1.31]) {
    for (let index = -4; index <= 4; index++) {
      if (z !== 0.39 && Math.abs(index) % 2 === 1) continue;
      stamp.position.set(index * 0.106, 0.009, z);
      stamp.updateMatrix();
      dots.setMatrixAt(dotIndex++, stamp.matrix);
    }
  }
  dots.count = dotIndex;
  scene.add(marks, dots);

  const racks = [
    [-1.28, RETURN_Z + 0.40, 0x40596c], [-1.28, RETURN_Z + 0.64, 0x563c44], [-1.28, RETURN_Z + 0.87, 0x343950],
    [1.28, RETURN_Z + 0.43, 0x3d5a53], [1.28, RETURN_Z + 0.66, 0x4d4243], [1.28, RETURN_Z + 0.89, 0x344b63],
  ];
  const reserveGeometry = new THREE.SphereGeometry(0.094, 16, 12);
  for (const [x, z, color] of racks) {
    const prop = new THREE.Mesh(reserveGeometry, standard(color, 0.31, 0.08));
    prop.position.set(x, 0.195, z);
    scene.add(prop);
  }
}

// The two ball returns sit closest to the bowler's view, so they get rounded
// lacquer hoods with a lit throat instead of stacked boxes.
function buildBallReturns(scene, { brass, pit, glow }) {
  const lacquer = new THREE.MeshPhysicalMaterial({
    color: 0x1f3a31, roughness: 0.34, metalness: 0.06, clearcoat: 0.85, clearcoatRoughness: 0.2,
  });
  const parts = [
    // Back half of a dome, open toward the bowler.
    [new THREE.SphereGeometry(1, 30, 12, Math.PI, Math.PI, 0, Math.PI / 2), lacquer, [0.205, 0.235, 0.27], [0, 0.137, RETURN_Z + 0.14]],
    [new THREE.CircleGeometry(1, 24, 0, Math.PI), pit, [0.168, 0.196, 1], [0, 0.138, RETURN_Z + 0.08]],
    [new THREE.TorusGeometry(1, 0.075, 8, 30, Math.PI), brass, [0.207, 0.236, 0.2], [0, 0.137, RETURN_Z + 0.14]],
    [new THREE.TorusGeometry(1, 0.05, 6, 30, Math.PI), glow, [0.178, 0.205, 0.2], [0, 0.137, RETURN_Z + 0.133]],
  ];
  const rail = new THREE.CylinderGeometry(0.012, 0.012, 0.92, 10);
  rail.rotateX(Math.PI / 2);
  parts.push([rail, brass, [1, 1, 1], [-0.085, 0.155, RETURN_Z + 0.62]], [rail, brass, [1, 1, 1], [0.085, 0.155, RETURN_Z + 0.62]]);
  const stamp = new THREE.Object3D();
  for (const [geometry, material, scale, offset] of parts) {
    const mesh = new THREE.InstancedMesh(geometry, material, 2);
    [-1, 1].forEach((side, index) => {
      stamp.position.set(side * 1.28 + offset[0], offset[1], offset[2]);
      stamp.scale.set(...scale);
      stamp.updateMatrix();
      mesh.setMatrixAt(index, stamp.matrix);
    });
    mesh.computeBoundingSphere();
    scene.add(mesh);
  }
}

// Sparks thrown off the pin deck for a strike or spare.
class DeckBurst {
  constructor(scene) {
    this.count = 90;
    const geometry = new THREE.BufferGeometry();
    this.positions = new Float32Array(this.count * 3);
    this.velocities = new Float32Array(this.count * 3);
    geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3).setUsage(THREE.DynamicDrawUsage));
    const sprite = texture(32, 32, (ctx) => {
      const fade = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
      fade.addColorStop(0, '#ffffff');
      fade.addColorStop(0.3, '#ffffffcc');
      fade.addColorStop(1, '#ffffff00');
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, 32, 32);
    });
    this.material = new THREE.PointsMaterial({
      map: sprite, size: 0.05, transparent: true, depthWrite: false, opacity: 0,
      blending: THREE.AdditiveBlending, toneMapped: false,
    });
    this.points = new THREE.Points(geometry, this.material);
    this.points.frustumCulled = false;
    this.points.visible = false;
    scene.add(this.points);
    this.age = 0;
    this.life = 0;
  }

  fire(color, strength) {
    const random = randomSequence(Math.floor(performance.now()) | 1);
    for (let i = 0; i < this.count; i++) {
      const k = i * 3;
      this.positions[k] = (random() - 0.5) * 0.7;
      this.positions[k + 1] = 0.08 + random() * 0.32;
      this.positions[k + 2] = -12.35 - random() * 0.7;
      const angle = random() * Math.PI * 2;
      const spread = (0.35 + random() * 1.0) * strength;
      this.velocities[k] = Math.cos(angle) * spread;
      this.velocities[k + 1] = (1.1 + random() * 1.7) * strength;
      this.velocities[k + 2] = Math.sin(angle) * spread * 0.6 + 0.4;
    }
    this.points.geometry.attributes.position.needsUpdate = true;
    this.material.color.setHex(color);
    this.material.size = 0.038 + 0.02 * strength;
    this.age = 0;
    this.life = 1.15;
    this.points.visible = true;
  }

  update(delta) {
    if (!this.points.visible) return;
    this.age += delta;
    const t = this.age / this.life;
    if (t >= 1) {
      this.points.visible = false;
      return;
    }
    for (let i = 0; i < this.count; i++) {
      const k = i * 3;
      this.velocities[k + 1] -= 3.4 * delta;
      this.positions[k] += this.velocities[k] * delta;
      this.positions[k + 1] = Math.max(0.01, this.positions[k + 1] + this.velocities[k + 1] * delta);
      this.positions[k + 2] += this.velocities[k + 2] * delta;
    }
    this.points.geometry.attributes.position.needsUpdate = true;
    this.material.opacity = t < 0.12 ? t / 0.12 : 1 - (t - 0.12) / 0.88;
  }
}

function pinFactory() {
  const profile = [
    [0.000, 0.000], [0.030, 0.000], [0.036, 0.008], [0.041, 0.024], [0.050, 0.058],
    [0.057, 0.096], [0.060, 0.128], [0.058, 0.150], [0.052, 0.174], [0.044, 0.202],
    [0.035, 0.226], [0.029, 0.247], [0.026, 0.268], [0.027, 0.286], [0.032, 0.307],
    [0.035, 0.326], [0.033, 0.345], [0.026, 0.362], [0.015, 0.373], [0.000, PIN_TOP],
  ].map(([radius, y]) => new THREE.Vector2(radius * 1.06, y * 1.11 - PIVOT_HEIGHT));
  const map = texture(16, 512, (ctx) => {
    const glaze = ctx.createLinearGradient(0, 0, 0, 512);
    glaze.addColorStop(0, '#f6edde');
    glaze.addColorStop(0.78, '#fff9ee');
    glaze.addColorStop(1, '#d6c9ba');
    ctx.fillStyle = glaze;
    ctx.fillRect(0, 0, 16, 512);
    ctx.fillStyle = '#a52336';
    ctx.fillRect(0, 181, 16, 29);
    ctx.fillRect(0, 109, 16, 28);
    ctx.fillStyle = '#e64b50';
    ctx.fillRect(0, 181, 16, 4);
    ctx.fillRect(0, 109, 16, 4);
    ctx.fillStyle = '#b5a191';
    ctx.fillRect(0, 498, 16, 9);
  });
  const geometry = new THREE.LatheGeometry(profile, 32);
  const porcelain = new THREE.MeshPhysicalMaterial({ map, color: 0xf7e8d4, roughness: 0.27, clearcoat: 0.64, clearcoatRoughness: 0.19 });
  return () => new THREE.Mesh(geometry, porcelain);
}

function buildBall() {
  const ball = new THREE.Group();
  const coats = [0, 1].map((team) => new THREE.MeshPhysicalMaterial({
    map: ballTexture(team), roughness: 0.19, metalness: 0.075, clearcoat: 1, clearcoatRoughness: 0.13,
  }));
  const shell = new THREE.Mesh(new THREE.SphereGeometry(BALL_RADIUS, 40, 30), coats[0]);
  ball.add(shell);

  const rubber = standard(0x040a0d, 0.92);
  const edge = standard(0x49695e, 0.42, 0.1);
  const forward = new THREE.Vector3(0, 0, 1);
  const holes = [
    { x: -0.19, y: 0.81, z: 0.56, size: 0.0091 },
    { x: 0.095, y: 0.84, z: 0.55, size: 0.0091 },
    { x: -0.041, y: 0.59, z: 0.80, size: 0.011 },
  ];
  for (const hole of holes) {
    const direction = new THREE.Vector3(hole.x, hole.y, hole.z).normalize();
    for (const [material, offset, radius] of [[edge, 0.00025, hole.size + 0.0013], [rubber, 0.00058, hole.size]]) {
      const cap = new THREE.CircleGeometry(radius, 14);
      const vertices = cap.getAttribute('position');
      for (let vertex = 0; vertex < vertices.count; vertex++) {
        const x = vertices.getX(vertex);
        const y = vertices.getY(vertex);
        vertices.setZ(vertex, Math.sqrt(BALL_RADIUS * BALL_RADIUS - x * x - y * y) + offset);
      }
      cap.computeVertexNormals();
      const mark = new THREE.Mesh(cap, material);
      mark.quaternion.setFromUnitVectors(forward, direction);
      ball.add(mark);
    }
  }
  return { ball, shell, coats };
}

function contactMaterial() {
  const map = texture(64, 64, (ctx) => {
    const gradient = ctx.createRadialGradient(32, 32, 4, 32, 32, 31);
    gradient.addColorStop(0, 'rgba(23, 15, 10, 0.84)');
    gradient.addColorStop(0.42, 'rgba(30, 19, 12, 0.55)');
    gradient.addColorStop(1, 'rgba(12, 16, 21, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
  });
  return new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: 0.75 });
}

class AimGuide {
  constructor(scene) {
    this.positions = new Float32Array(6 * 3 * 192);
    this.segment = new Float32Array(18);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3).setUsage(THREE.DynamicDrawUsage));
    const material = (color, opacity) => new THREE.MeshBasicMaterial({
      color, side: THREE.DoubleSide, transparent: true, opacity, depthWrite: false,
    });
    this.ribbon = new THREE.Mesh(geometry, material(PALE_MINT, 0.89));
    this.ribbon.frustumCulled = false;
    this.start = new THREE.Mesh(new THREE.RingGeometry(0.135, 0.142, 32), material(PALE_MINT, 0.75));
    this.start.rotation.x = -Math.PI / 2;
    scene.add(this.ribbon, this.start);
  }

  draw(points, color, start) {
    const active = (points?.length ?? 0) > 1;
    this.ribbon.visible = active;
    this.start.visible = active && Boolean(start);
    if (!active) return;
    this.ribbon.material.color.setHex(color);
    this.start.material.color.setHex(color);
    if (start) this.start.position.set(start[0], 0.017, sceneZ(start[2]));

    let used = 0;
    for (let index = 1; index < points.length && index <= 192; index++) {
      const previous = points[index - 1];
      const next = points[index];
      const x1 = previous.x;
      const dz = sceneZ(next.z) - sceneZ(previous.z);
      const dx = next.x - x1;
      const length = Math.hypot(dx, dz);
      if (length < 1e-5) continue;
      const gutter = Math.abs(previous.x) > 0.60;
      if (gutter) break;
      const startZ = sceneZ(previous.z);
      const gap = Math.min(0.075 / length, 0.22);
      const x2 = x1 + dx * (1 - gap);
      const z2 = startZ + dz * (1 - gap);
      const width = 0.013 * (1 - 0.72 * index / points.length);
      const nx = dz * width / length;
      const nz = -dx * width / length;
      this.segment[0] = x1 + nx;
      this.segment[1] = 0.014;
      this.segment[2] = startZ + nz;
      this.segment[3] = x1 - nx;
      this.segment[4] = 0.014;
      this.segment[5] = startZ - nz;
      this.segment[6] = x2 - nx;
      this.segment[7] = 0.014;
      this.segment[8] = z2 - nz;
      this.segment.copyWithin(9, 0, 3);
      this.segment.copyWithin(12, 6, 9);
      this.segment[15] = x2 + nx;
      this.segment[16] = 0.014;
      this.segment[17] = z2 + nz;
      this.positions.set(this.segment, used * 3);
      used += 6;
    }
    this.ribbon.geometry.setDrawRange(0, used);
    this.ribbon.geometry.attributes.position.needsUpdate = true;
  }
}

const nextRotation = new THREE.Quaternion();

function applyPose(mesh, pose, next, blend) {
  mesh.visible = Boolean(pose);
  if (!pose) return;
  mesh.position.set(pose[0], pose[1], sceneZ(pose[2]));
  mesh.quaternion.set(pose[3], pose[4], pose[5], pose[6]);
  if (next && blend > 0) {
    mesh.position.x = THREE.MathUtils.lerp(mesh.position.x, next[0], blend);
    mesh.position.y = THREE.MathUtils.lerp(mesh.position.y, next[1], blend);
    mesh.position.z = THREE.MathUtils.lerp(mesh.position.z, sceneZ(next[2]), blend);
    mesh.quaternion.slerp(nextRotation.set(next[3], next[4], next[5], next[6]), blend);
  }
}

export class LaneScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.28;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a1915);
    this.scene.fog = new THREE.FogExp2(0x29241c, 0.013);
    this.scene.environment = environmentTexture();
    this.scene.environmentIntensity = 0.36;
    this.camera = new THREE.PerspectiveCamera(46, 1, 0.035, 65);
    this.camera.position.set(0, 1.40, 2.9);
    const ambient = new THREE.HemisphereLight(0xfff2db, 0x655947, 1.00);
    const key = new THREE.DirectionalLight(0xffe8c8, 1.14);
    key.position.set(-2.2, 4.5, 3.8);
    const rim = new THREE.DirectionalLight(0xffdbb2, 0.42);
    rim.position.set(3.2, 6.5, -3.2);
    this.deckLight = new THREE.PointLight(0xffe4c7, 2.35, 3.8, 2);
    this.deckLight.position.set(-0.12, 0.89, -12.91);
    this.scene.add(ambient, key, rim, this.deckLight);
    buildAlley(this.scene);
    const makePin = pinFactory();
    this.pins = Array.from({ length: 10 }, makePin);
    this.scene.add(...this.pins);
    const { ball, shell, coats } = buildBall();
    this.ball = ball;
    this.ballShell = shell;
    this.ballCoats = coats;
    this.scene.add(ball);
    const shadow = contactMaterial();
    this.pinShadows = this.pins.map(() => plane(this.scene, 0.21, 0.17, shadow, 0, 0.004, 0));
    // A soft lacquer reflection stays anchored to each pin as the rack breaks.
    const reflectionMap = texture(32, 128, (ctx) => {
      const fade = ctx.createLinearGradient(0, 128, 0, 0);
      fade.addColorStop(0, 'rgba(255,241,216,0)');
      fade.addColorStop(0.30, 'rgba(255,241,216,0.13)');
      fade.addColorStop(0.76, 'rgba(255,240,214,0.49)');
      fade.addColorStop(1, 'rgba(255,240,214,0.68)');
      ctx.fillStyle = fade;
      ctx.filter = 'blur(2px)';
      ctx.beginPath();
      ctx.ellipse(16, 53, 9, 51, 0, 0, 2 * Math.PI);
      ctx.fill();
    });
    const pinMirror = texture(48, 128, (ctx) => {
      ctx.filter = 'blur(1.7px)';
      const glaze = ctx.createLinearGradient(0, 0, 0, 128);
      glaze.addColorStop(0, '#f6d6a700');
      glaze.addColorStop(0.12, '#f6d6a7c9');
      glaze.addColorStop(0.43, '#fff0cbaa');
      glaze.addColorStop(0.56, '#c15b427a');
      glaze.addColorStop(0.65, '#eed3aa84');
      glaze.addColorStop(0.71, '#c15b425e');
      glaze.addColorStop(0.76, '#eed3aa5e');
      glaze.addColorStop(1, '#ffdfba00');
      ctx.fillStyle = glaze;
      ctx.beginPath();
      ctx.moveTo(13, 0);
      ctx.bezierCurveTo(-1, 31, 9, 48, 17, 65);
      ctx.bezierCurveTo(23, 81, 15, 94, 16, 108);
      ctx.bezierCurveTo(16, 129, 32, 129, 32, 108);
      ctx.bezierCurveTo(33, 94, 25, 81, 31, 65);
      ctx.bezierCurveTo(39, 48, 49, 31, 35, 0);
      ctx.fill();
    });
    const reflection = new THREE.MeshBasicMaterial({
      map: pinMirror, transparent: true, depthWrite: false, opacity: 0.73,
    });
    this.pinReflections = new THREE.InstancedMesh(new THREE.PlaneGeometry(), reflection, 10);
    this.pinReflections.frustumCulled = false;
    this.pinReflections.renderOrder = 1;
    this.pinShadows.forEach((mesh) => { mesh.renderOrder = 2; });
    this.reflectionStamp = new THREE.Object3D();
    this.reflectionStamp.rotation.x = -Math.PI / 2;
    this.scene.add(this.pinReflections);
    this.ballShadow = plane(this.scene, 0.36, 0.27, shadow, 0, 0.005, 0);
    this.ballShadow.renderOrder = 2;
    this.ballReflection = plane(this.scene, 1, 1, new THREE.MeshBasicMaterial({
      map: reflectionMap, color: PALE_MINT, transparent: true, opacity: 0.7, depthWrite: false,
    }), 0, 0.006, 0);
    // Sample the actual roll so the brief oil glint follows the bowler's break.
    const ribbon = new THREE.BufferGeometry();
    const segments = 14;
    const positions = new Float32Array((segments + 1) * 6);
    const uvs = [];
    const indices = [];
    for (let i = 0; i <= segments; i++) {
      uvs.push(0, 1 - i / segments, 1, 1 - i / segments);
      const k = i * 2;
      if (i < segments) indices.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
    }
    ribbon.setAttribute('position', new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage));
    ribbon.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    ribbon.setIndex(indices);
    this.rollGlint = new THREE.Mesh(ribbon, new THREE.MeshBasicMaterial({
      map: reflectionMap, color: PALE_MINT, transparent: true, opacity: 0.94, toneMapped: false,
      depthWrite: false, side: THREE.DoubleSide,
    }));
    this.rollGlint.frustumCulled = false;
    this.scene.add(this.rollGlint);
    this.guide = new AimGuide(this.scene);
    this.burst = new DeckBurst(this.scene);
    this.cheer = 0;
    this.deckTint = new THREE.Color(0xffe4c7);
    this.cheerTint = new THREE.Color();
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.width = 0;
    this.height = 0;
    this.pixelRatio = 0;
    this.impactEnergy = 0;
    this.lastImpact = false;
    this.frameTime = 0;
    this.rendered = false;
  }

  resize() {
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    if (width <= 0 || height <= 0) return false;
    const ratio = Math.min(window.devicePixelRatio || 1, width < 660 ? 1.4 : 1.65);
    if (width === this.width && height === this.height && ratio === this.pixelRatio) return true;
    this.width = width;
    this.height = height;
    this.pixelRatio = ratio;
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.fov = Math.max(39, Math.min(51, 50 - this.camera.aspect * 6.7));
    this.camera.updateProjectionMatrix();
    return true;
  }

  // kind is 'strike' or 'spare'; the deck lamp flares and sparks fly.
  celebrate(kind, team) {
    const gold = 0xffd27a;
    const color = kind === 'strike' ? gold : team ? CORAL : PALE_MINT;
    this.cheerTint.setHex(color);
    this.cheer = kind === 'strike' ? 1 : 0.6;
    if (!this.reducedMotion.matches) this.burst.fire(color, kind === 'strike' ? 1 : 0.7);
  }

  updateRollGlint(view, team) {
    const glint = this.rollGlint;
    glint.visible = false;
    if (!view.rollFrames || !this.ballShadow.visible || this.reducedMotion.matches) return;
    const start = view.rollStart;
    let cursor = view.rollIndex;
    if (cursor <= start) return;
    const position = glint.geometry.attributes.position;
    const segments = position.count / 2 - 1;
    const headZ = this.ball.position.z;
    const tailZ = Math.min(headZ + 1.14, sceneZ(view.rollFrames[start].ball[2]));
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const z = THREE.MathUtils.lerp(headZ, tailZ, t);
      while (cursor > start + 1 && sceneZ(view.rollFrames[cursor - 1].ball[2]) < z) cursor--;
      const a = view.rollFrames[cursor].ball;
      const b = view.rollFrames[cursor - 1].ball;
      const az = sceneZ(a[2]);
      const blend = THREE.MathUtils.clamp((z - az) / Math.max(0.00001, sceneZ(b[2]) - az), 0, 1);
      const x = THREE.MathUtils.lerp(a[0], b[0], blend);
      const width = 0.067 * (1 - 0.73 * t);
      position.setXYZ(i * 2, x - width, 0.007, z);
      position.setXYZ(i * 2 + 1, x + width, 0.007, z);
    }
    position.needsUpdate = true;
    glint.material.color.setHex(team ? CORAL : PALE_MINT);
    glint.visible = true;
  }

  draw(view, dt = 1 / 60) {
    if (!this.resize()) return;
    const delta = Math.max(0, Math.min(dt, 0.1));
    this.frameTime += delta;
    const activeTeam = view.team === 1 ? 1 : 0;
    this.ballShell.material = this.ballCoats[activeTeam];
    applyPose(this.ball, view.ball, view.nextFrame?.ball, view.blend);
    const ballScale = this.width < 500 ? 1.22 : 1.19;
    this.ball.scale.setScalar(ballScale);
    if (view.ball) this.ball.position.y += BALL_RADIUS * (ballScale - 1);
    this.ballShadow.visible = this.ball.visible &&
      Math.abs(this.ball.position.x) < 0.56 && this.ball.position.y > 0.02 && this.ball.position.z > -13.1;
    this.ballShadow.position.x = this.ball.position.x + 0.024;
    this.ballShadow.position.z = this.ball.position.z + 0.018;
    this.updateRollGlint(view, activeTeam);
    this.ballReflection.visible = this.ballShadow.visible && this.ball.position.y < 0.25;
    this.ballReflection.material.color.setHex(activeTeam ? CORAL : PALE_MINT);
    this.ballReflection.scale.set(0.20 * ballScale, 0.46 * ballScale, 1);
    this.ballReflection.position.set(this.ball.position.x, 0.006, this.ball.position.z + 0.22 * ballScale);
    for (let index = 0; index < this.pins.length; index++) {
      const pin = this.pins[index];
      const shadow = this.pinShadows[index];
      applyPose(pin, view.pins[index], view.nextFrame?.pins[index], view.blend);
      const onDeck = pin.visible && Math.abs(pin.position.x) < 0.56 && pin.position.z > -13.1;
      const elevation = Math.max(0, pin.position.y - PIVOT_HEIGHT);
      shadow.visible = onDeck && pin.position.y > -0.09;
      const upright = Math.abs(1 - 2 * (pin.quaternion.x ** 2 + pin.quaternion.z ** 2));
      const axisX = 2 * (pin.quaternion.x * pin.quaternion.y - pin.quaternion.w * pin.quaternion.z);
      const axisZ = 2 * (pin.quaternion.z * pin.quaternion.y + pin.quaternion.w * pin.quaternion.x);
      const tilt = Math.hypot(axisX, axisZ);
      shadow.position.x = pin.position.x + axisX * 0.052 + 0.018;
      shadow.position.z = pin.position.z + axisZ * 0.052 + 0.041;
      shadow.rotation.z = Math.atan2(axisX, -axisZ);
      shadow.scale.set(0.96 + elevation, 1.20 + 1.72 * tilt + elevation, 1);
      const length = 0.33 + 0.19 * upright;
      const stamp = this.reflectionStamp;
      stamp.position.set(pin.position.x + axisX * 0.06, 0.0075, pin.position.z + 0.15 + 0.08 * upright);
      stamp.rotation.z = Math.atan2(axisX * 0.62, 0.75 - axisZ * 0.38);
      stamp.scale.set(onDeck && elevation < 0.14 ? 0.17 - 0.03 * tilt : 0, length, 1);
      stamp.updateMatrix();
      this.pinReflections.setMatrixAt(index, stamp.matrix);
    }
    this.pinReflections.instanceMatrix.needsUpdate = true;
    this.guide.draw(view.rolling ? null : view.guide, activeTeam === 1 ? CORAL : PALE_MINT, view.ball);

    const animate = !this.reducedMotion.matches;
    const tracking = animate && view.rolling && (view.ball || view.impact);
    const chaseDistance = this.width < 500 ? 2.32 : 1.72;
    const targetZ = tracking ? Math.max(DECK_FRONT + (this.width < 500 ? 2.48 : 1.98), this.ball.position.z + chaseDistance) : 2.90;
    const proximity = Math.min(1, Math.max(0, (2.90 - targetZ) / 12));
    const follow = this.rendered && animate ? 1 - Math.exp(-delta * (tracking ? 9 : 4.9)) : 1;
    const camera = this.camera;
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, follow);
    const chaseHeight = this.width < 500 ? 0.80 : 0.57;
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, tracking ? chaseHeight + 0.06 * proximity : 1.40, follow);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, tracking ? this.ball.position.x * 0.31 : 0, follow);
    if (view.impact && !this.lastImpact) this.impactEnergy = 1;
    this.lastImpact = view.impact;
    this.impactEnergy *= Math.exp(-delta * 5);
    this.cheer *= Math.exp(-delta * 2.2);
    this.burst.update(delta);
    this.deckLight.intensity = 2.35 + (animate ? this.impactEnergy * 1.05 : 0) + this.cheer * 3.2;
    this.deckLight.color.copy(this.deckTint).lerp(this.cheerTint, Math.min(1, this.cheer * 0.8));
    const sway = animate ? Math.sin(this.frameTime * 47) * this.impactEnergy * 0.011 : 0;
    const focusZ = Math.max(-13.25, camera.position.z - 8.35);
    camera.lookAt(sway + camera.position.x * 0.62, 0.17, focusZ);
    this.renderer.render(this.scene, camera);
    this.rendered = true;
  }

  ballScreenPosition() {
    if (!this.rendered || !this.ball.visible) return null;
    const rect = this.canvas.getBoundingClientRect();
    const center = this.ball.position.clone().project(this.camera);
    if (center.z < -1 || center.z > 1) return null;
    const edge = this.ball.position.clone();
    edge.addScaledVector(new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0), BALL_RADIUS * this.ball.scale.x);
    edge.project(this.camera);
    return {
      x: rect.left + (center.x + 1) * rect.width / 2,
      y: rect.top + (1 - center.y) * rect.height / 2,
      radius: Math.abs(edge.x - center.x) * rect.width / 2,
    };
  }

  get diagnostics() {
    const { render, memory } = this.renderer.info;
    return {
      drawCalls: render.calls,
      triangles: render.triangles,
      geometries: memory.geometries,
      textures: memory.textures,
      pixelRatio: this.pixelRatio,
      width: this.width,
      height: this.height,
    };
  }
}
