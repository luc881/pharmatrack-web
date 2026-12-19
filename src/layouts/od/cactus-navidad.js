// ----------------------------------------------------------------------
// Cactus navideño: serie de foquitos enrollada y estrella en la punta. Se
// monta sobre buildCactus (three-scenes.js).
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

const OFF = [0.35, 0.2, 0.06];
const ON = [1, 0.78, 0.36];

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

// Agrega las luces al grupo que gira y devuelve el paso de animación: se
// encienden de abajo hacia arriba y luego laten despacio, cada una a su ritmo.
export function addCactusLights(THREE, group) {
  const points = PATH.map((p) => new THREE.Vector3(...p));
  const cord = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 450, 0.007, 4),
    new THREE.MeshStandardMaterial({ color: 0x1d2a20, roughness: 0.8 })
  );

  const bulbs = points.filter((_, i) => i % 2 === 0);
  const geometry = new THREE.BufferGeometry().setFromPoints(bulbs);
  geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(bulbs.length * 3), 3));
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.026, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), bulbs.length);
  const m = new THREE.Matrix4();
  bulbs.forEach((p, i) => mesh.setMatrixAt(i, m.makeTranslation(p)));
  const glow = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({ size: 0.24, map: glowTexture(THREE), vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.75 })
  );

  const star = new THREE.Mesh(
    starGeometry(THREE),
    new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.75, roughness: 0.28, emissive: 0x8a5a12, emissiveIntensity: 0.5 })
  );
  star.position.set(TIP[0], TIP[1] + 0.15, TIP[2]);

  group.add(cord, mesh, glow, star);

  const color = new THREE.Color();
  let start = 0;
  return (t) => {
    start ||= t;
    const s = (t - start) / 1000;
    // la estrella mira siempre de frente (de canto parecía un palito)
    star.rotation.y = Math.sin(s * 0.6) * 0.35 - group.rotation.y;
    for (let i = 0; i < bulbs.length; i += 1) {
      const lit = Math.min(1, Math.max(0, (s - 0.6 - i * 0.04) * 3));
      const k = lit * (0.8 + 0.2 * Math.sin(s * 1.4 + i * 2.4));
      color.setRGB(...OFF.map((c, j) => c + (ON[j] - c) * k), THREE.SRGBColorSpace);
      mesh.setColorAt(i, color);
      geometry.attributes.color.setXYZ(i, color.r * k, color.g * k, color.b * k);
    }
    mesh.instanceColor.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;
  };
}
