// ----------------------------------------------------------------------
// Adornos navideños para las escenas 3D (three-scenes.js): serie de focos,
// estrella, regalos, rama de pino con esferas y moño.
// ----------------------------------------------------------------------

// Recorrido del cordón (8 vueltas) ya pegado a la superficie del modelo. Se
// calculó una vez recorriendo los vértices de cactus.glb: hacerlo en el
// navegador trababa la página. Si cambia el modelo hay que volver a calcularlo.
// prettier-ignore
const PATH = [
  [0.32, -0.61, 0.05], [0.32, -0.6, 0.18], [0.25, -0.58, 0.32], [0.09, -0.56, 0.37], [-0.08, -0.55, 0.36], [-0.22, -0.53, 0.31],
  [-0.31, -0.51, 0.19], [-0.35, -0.49, 0.03], [-0.33, -0.47, -0.14], [-0.24, -0.45, -0.27], [-0.08, -0.43, -0.31], [0.07, -0.41, -0.27],
  [0.19, -0.4, -0.19], [0.28, -0.38, -0.09], [0.34, -0.36, 0.04], [0.36, -0.34, 0.21], [0.28, -0.32, 0.34], [0.1, -0.3, 0.38],
  [-0.07, -0.28, 0.36], [-0.22, -0.26, 0.3], [-0.31, -0.24, 0.17], [-0.35, -0.23, 0.01], [-0.34, -0.21, -0.16], [-0.25, -0.19, -0.29],
  [-0.1, -0.17, -0.33], [0.05, -0.15, -0.29], [0.17, -0.13, -0.23], [0.27, -0.11, -0.14], [0.31, -0.1, -0.02], [0.27, -0.08, 0.1],
  [0.18, -0.06, 0.19], [0.06, -0.04, 0.27], [-0.1, -0.02, 0.31], [-0.24, -0.0, 0.27], [-0.33, 0.02, 0.13], [-0.36, 0.04, -0.05],
  [-0.34, 0.06, -0.22], [-0.24, 0.07, -0.34], [-0.09, 0.09, -0.35], [0.06, 0.11, -0.3], [0.17, 0.13, -0.23], [0.27, 0.15, -0.15],
  [0.33, 0.17, -0.04], [0.3, 0.19, 0.09], [0.19, 0.2, 0.19], [0.06, 0.22, 0.27], [-0.09, 0.24, 0.32], [-0.24, 0.26, 0.27],
  [-0.33, 0.28, 0.14], [-0.36, 0.3, -0.03], [-0.35, 0.32, -0.2], [-0.26, 0.34, -0.34], [-0.1, 0.35, -0.37], [0.05, 0.37, -0.31],
  [0.16, 0.39, -0.24], [0.26, 0.41, -0.15], [0.32, 0.43, -0.03], [0.3, 0.45, 0.11], [0.2, 0.47, 0.21], [0.07, 0.49, 0.29],
  [-0.1, 0.51, 0.33], [-0.25, 0.52, 0.28], [-0.34, 0.54, 0.14], [-0.35, 0.56, -0.03], [-0.33, 0.58, -0.2], [-0.25, 0.6, -0.35],
  [-0.1, 0.62, -0.39], [0.04, 0.64, -0.33], [0.15, 0.66, -0.24], [0.25, 0.67, -0.14], [0.32, 0.69, -0.0], [0.3, 0.71, 0.14],
  [0.19, 0.73, 0.23], [0.06, 0.75, 0.28], [-0.09, 0.77, 0.32], [-0.24, 0.79, 0.31], [-0.34, 0.81, 0.2], [-0.33, 0.82, 0.07],
  [-0.27, 0.84, -0.01], [-0.16, 0.86, -0.04], [-0.04, 0.88, -0.06], [0.07, 0.9, -0.07], [0.2, 0.92, -0.06], [0.3, 0.94, 0.02],
  [0.28, 0.95, 0.14], [0.19, 0.97, 0.24], [0.1, 0.99, 0.28], [0.03, 1.01, 0.31], [-0.05, 1.03, 0.34], [-0.17, 1.05, 0.36],
  [-0.28, 1.07, 0.3], [-0.33, 1.09, 0.19], [-0.28, 1.1, 0.07], [-0.18, 1.12, 0.0], [-0.12, 1.14, -0.01], [-0.1, 1.16, 0.01],
  [-0.05, 1.18, 0.04], [0.01, 1.2, 0.1], [0.03, 1.22, 0.18], [0.01, 1.24, 0.27], [-0.04, 1.25, 0.33], [-0.11, 1.27, 0.35],
  [-0.18, 1.29, 0.35], [-0.24, 1.31, 0.32], [-0.29, 1.33, 0.24], [-0.32, 1.35, 0.16], [-0.31, 1.37, 0.08], [-0.26, 1.39, 0.03],
  [-0.19, 1.41, -0.01], [-0.11, 1.42, -0.01], [-0.05, 1.44, 0.03], [0.01, 1.46, 0.09], [0.04, 1.48, 0.14],
];
const TIP = [-0.15, 1.68, 0.17];

// los mismos colores de la serie de OdLights: rojo, verde, ámbar, azul, rosa
const COLORS = [[0.95, 0.2, 0.16], [0.18, 0.78, 0.36], [1, 0.72, 0.16], [0.25, 0.5, 1], [0.95, 0.32, 0.65]];
const OFF = 0.3; // brillo del foco apagado

const FLOOR = -1.69; // base de la maceta
// regalos: [ángulo, distancia al centro, ancho, alto, fondo, giro, papel, listón]
const GIFTS = [
  [0.2, 0.74, 0.42, 0.34, 0.4, 0.3, 0xa8231f, 0xe0b04a],
  [1.15, 0.72, 0.3, 0.5, 0.3, -0.2, 0x1f5c48, 0xf3eee2],
  [2.2, 0.76, 0.44, 0.26, 0.34, 0.5, 0xe9e2d0, 0xa8231f],
  [3.3, 0.73, 0.34, 0.4, 0.34, 0.1, 0xc9983a, 0x1f5c48],
  [4.25, 0.75, 0.42, 0.3, 0.36, -0.4, 0x1f5c48, 0xe0b04a],
  [5.3, 0.74, 0.32, 0.44, 0.32, 0.6, 0xa8231f, 0xf3eee2],
];

export function makeGift(THREE, [w, h, d], paper, ribbon, k = 1) {
  const gift = new THREE.Group();
  const unit = new THREE.BoxGeometry(1, 1, 1);
  const wrap = new THREE.MeshStandardMaterial({ color: paper, roughness: 0.55 });
  const satin = new THREE.MeshStandardMaterial({ color: ribbon, roughness: 0.35, side: THREE.DoubleSide });
  const part = (geometry, material, scale, position, rotation = [0, 0, 0]) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.scale.set(...scale);
    mesh.position.set(...position);
    mesh.rotation.set(...rotation);
    gift.add(mesh);
  };
  const band = 0.055;
  part(unit, wrap, [w, h, d], [0, h / 2, 0]);
  // tapa un poco más ancha
  part(unit, wrap, [w + 0.025, h * 0.2, d + 0.025], [0, h * 0.91, 0]);
  // listón en cruz
  part(unit, satin, [band, h * 1.02 + 0.008, d + 0.035], [0, h * 0.51, 0]);
  part(unit, satin, [w + 0.035, h * 1.02 + 0.008, band], [0, h * 0.51, 0]);
  // moño: dos lazos y el nudo
  const loop = new THREE.TorusGeometry(0.062, 0.016, 6, 18);
  [1, -1].forEach((side) => part(loop, satin, [1.25, 0.8, 1.6], [side * 0.07, h * 1.02 + 0.05, 0], [0, 0, side * 0.45]));
  part(new THREE.SphereGeometry(0.028, 10, 8), satin, [1, 1, 1], [0, h * 1.02 + 0.03, 0]);
  gift.scale.setScalar(k);
  return gift;
}

function starGeometry(THREE) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 ? 0.075 : 0.18;
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    shape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.015, bevelSegments: 1 }).center();
}

// resplandor: mancha redonda difuminada
function glowTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,0.9)');
  g.addColorStop(0.3, 'rgba(255,255,255,0.35)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

// Serie de focos por un recorrido de puntos: cordón, focos en forma de flama
// cada `every` puntos y su resplandor. `size` escala focos y cordón (1 = cactus).
// Devuelve el paso de animación: se encienden en orden y luego laten despacio.
export function addLights(THREE, parent, path, { every = 2, size = 1, glowSize = 0.24 } = {}) {
  const points = path.map((p) => new THREE.Vector3(...p));
  const cord = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), points.length * 4, 0.007 * size, 4),
    new THREE.MeshStandardMaterial({ color: 0x1d2a20, roughness: 0.8 })
  );

  const bulbs = points.filter((_, i) => i % every === 0);
  const geometry = new THREE.BufferGeometry().setFromPoints(bulbs);
  geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(bulbs.length * 3), 3));
  // foco en forma de flama: ancho arriba y en punta hacia abajo
  const flame = new THREE.LatheGeometry([[0, 0.02], [0.018, 0.018], [0.03, -0.008], [0.024, -0.04], [0.01, -0.068], [0, -0.078]].map(([x, y]) => new THREE.Vector2(x * size, y * size)), 10);
  const mesh = new THREE.InstancedMesh(flame, new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide }), bulbs.length);
  const m = new THREE.Matrix4();
  bulbs.forEach((p, i) => mesh.setMatrixAt(i, m.makeTranslation(p)));
  const glow = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({ size: glowSize, map: glowTexture(THREE), vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.75 })
  );
  parent.add(cord, mesh, glow);

  const color = new THREE.Color();
  let start = 0;
  return (t) => {
    start ||= t;
    const s = (t - start) / 1000;
    for (let i = 0; i < bulbs.length; i += 1) {
      const lit = Math.min(1, Math.max(0, (s - 0.6 - i * 0.04) * 3));
      const k = lit * (0.8 + 0.2 * Math.sin(s * 1.4 + i * 2.4));
      color.setRGB(...COLORS[i % COLORS.length].map((c) => c * (OFF + (1 - OFF) * k)), THREE.SRGBColorSpace);
      mesh.setColorAt(i, color);
      geometry.attributes.color.setXYZ(i, color.r * k, color.g * k, color.b * k);
    }
    mesh.instanceColor.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;
  };
}

// Cactus arbolito: luces, estrella en la punta y regalos alrededor de la maceta
export function addCactusDecor(THREE, group) {
  const twinkle = addLights(THREE, group, PATH);
  const star = new THREE.Mesh(
    starGeometry(THREE),
    new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.75, roughness: 0.28, emissive: 0x8a5a12, emissiveIntensity: 0.5 })
  );
  star.position.set(TIP[0], TIP[1] + 0.15, TIP[2]);
  group.add(star);

  GIFTS.forEach(([angle, dist, w, h, d, turn, paper, ribbon]) => {
    const gift = makeGift(THREE, [w, h, d], paper, ribbon);
    gift.position.set(Math.cos(angle) * dist, FLOOR, Math.sin(angle) * dist);
    gift.rotation.y = -angle + turn;
    group.add(gift);
  });

  return (t) => {
    twinkle(t);
    // la estrella mira siempre de frente (de canto parecía un palito)
    star.rotation.y = Math.sin(t * 0.0006) * 0.35 - group.rotation.y;
  };
}

// Rama de pino sobre una curva: agujas (una sola malla instanciada) que salen
// hacia afuera y hacia adelante, y esferas metálicas repartidas. `r`: grosor.
export function makePine(THREE, curve, { r = 0.05, needles = 2600, balls = [], ballSize = 0.028 } = {}) {
  const group = new THREE.Group();
  const needle = new THREE.ConeGeometry(r * 0.045, r * 1.15, 3);
  needle.translate(0, r * 0.55, 0);
  const mesh = new THREE.InstancedMesh(needle, new THREE.MeshStandardMaterial({ roughness: 0.75 }), needles);
  const dummy = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);
  const color = new THREE.Color();
  for (let i = 0; i < needles; i += 1) {
    const u = (i + Math.random()) / needles;
    const tangent = curve.getTangentAt(u);
    const out = new THREE.Vector3().randomDirection();
    out.addScaledVector(tangent, -out.dot(tangent)).normalize();
    dummy.position.copy(curve.getPointAt(u)).addScaledVector(out, r * 0.25 * Math.random());
    dummy.quaternion.setFromUnitVectors(up, out.addScaledVector(tangent, 0.4 + Math.random() * 0.7).normalize());
    dummy.scale.setScalar(0.7 + Math.random() * 0.6);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, color.setHSL(0.36 + Math.random() * 0.05, 0.42, 0.11 + Math.random() * 0.15));
  }
  group.add(mesh);

  const sphere = new THREE.SphereGeometry(ballSize, 24, 16);
  const paints = [0xb3201c, 0xd6a03c, 0xe9e2d0].map((c, i) => new THREE.MeshStandardMaterial({ color: c, metalness: i === 2 ? 0.2 : 0.65, roughness: 0.22 }));
  balls.forEach(([u, paint, scale = 1, dx = 0, dy = 0]) => {
    const ball = new THREE.Mesh(sphere, paints[paint]);
    ball.position.copy(curve.getPointAt(u)).add(new THREE.Vector3(dx, dy, r * 0.75));
    ball.scale.setScalar(scale);
    group.add(ball);
  });
  return group;
}

// Moño de listón: dos lazos, nudo y dos puntas. Mide ~1 de ancho.
export function makeBow(THREE, color = 0x9c1512) {
  const bow = new THREE.Group();
  const satin = new THREE.MeshStandardMaterial({ color, roughness: 0.8, envMapIntensity: 0.6, side: THREE.DoubleSide });
  // tira plana que sigue una curva, con el ancho en z
  const strip = (points, width) => {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)));
    const geometry = new THREE.PlaneGeometry(1, 1, 40, 1);
    const pos = geometry.attributes.position;
    const p = new THREE.Vector3();
    for (let i = 0; i < pos.count; i += 1) {
      const u = pos.getX(i) + 0.5;
      curve.getPointAt(Math.min(1, Math.max(0, u)), p);
      const pinch = 0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, u * 1.02));
      pos.setXYZ(i, p.x, p.y + pos.getY(i) * width * 0.8 * pinch, pos.getY(i) * -width * 0.6 * pinch);
    }
    geometry.computeVertexNormals();
    return new THREE.Mesh(geometry, satin);
  };
  [1, -1].forEach((s) => {
    bow.add(strip([[0, 0], [0.2 * s, 0.2], [0.46 * s, 0.22], [0.5 * s, 0.02], [0.28 * s, -0.06], [0, 0]], 0.3));
    bow.add(strip([[0, 0], [0.1 * s, -0.2], [0.17 * s, -0.42], [0.3 * s, -0.62]], 0.24));
  });
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), satin);
  knot.scale.set(1, 0.9, 0.8);
  knot.position.z = 0.06;
  bow.add(knot);
  return bow;
}
