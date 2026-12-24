import * as THREE from "three";

// One unit is VBot's width. Everything stands on the table, whose top is y = 0.
const N = 4.6; // how square the body is: 2 is a ball, higher is boxier

const plastic = (color = "#eef0f1", roughness = 0.42) =>
  new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 0.35, clearcoatRoughness: 0.35 });
// Dark glass. It mirrors the studio panels but not the lamps, whose glare would sit on VBot's eyes.
const gloss = (color = "#050709") => {
  const material = new THREE.MeshPhysicalMaterial({ color, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <lights_fragment_end>",
      "#include <lights_fragment_end>\nreflectedLight.directSpecular = vec3(0.0);\nclearcoatSpecularDirect = vec3(0.0);",
    );
  };
  return material;
};

function mesh(geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** A pillowed box with continuous curvature (a superellipsoid) and exact normals. */
export function pillow(hx: number, hy: number, hz: number, n = N, segments = 40) {
  const geometry = new THREE.BoxGeometry(2, 2, 2, segments, segments, segments);
  const position = geometry.attributes.position;
  const normal = geometry.attributes.normal;
  const p = new THREE.Vector3();
  const q = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i);
    p.multiplyScalar(Math.pow(Math.abs(p.x) ** n + Math.abs(p.y) ** n + Math.abs(p.z) ** n, -1 / n));
    q.set(
      (Math.sign(p.x) * Math.abs(p.x) ** (n - 1)) / hx,
      (Math.sign(p.y) * Math.abs(p.y) ** (n - 1)) / hy,
      (Math.sign(p.z) * Math.abs(p.z) ** (n - 1)) / hz,
    ).normalize();
    position.setXYZ(i, p.x * hx, p.y * hy, p.z * hz);
    normal.setXYZ(i, q.x, q.y, q.z);
  }
  return geometry;
}

function roundedOutline(w: number, h: number, r: number, perCorner = 14) {
  const points: THREE.Vector2[] = [];
  const corners = [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]];
  for (const [cx, cy, quarter] of corners) {
    for (let i = 0; i <= perCorner; i++) {
      const a = (quarter + i / perCorner) * (Math.PI / 2);
      points.push(new THREE.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
    }
  }
  return points;
}

/** A rounded rectangle laid on the front of a pillow, following its curve. */
function curvedPanel(w: number, h: number, r: number, half: [number, number, number], lift: number, cy: number) {
  const outline = roundedOutline(w, h, r);
  const rings = 14;
  const [hx, hy, hz] = half;
  const depth = (x: number, y: number) =>
    hz * Math.pow(Math.max(0, 1 - Math.abs(x / hx) ** N - Math.abs(y / hy) ** N), 1 / N) + lift;
  const positions: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  for (let k = 0; k <= rings; k++) {
    for (const point of outline) {
      const x = (point.x * k) / rings;
      const y = (point.y * k) / rings;
      positions.push(x, y + cy, depth(x, y + cy));
      uvs.push(x / w + 0.5, y / h + 0.5);
    }
  }
  const count = outline.length;
  for (let k = 0; k < rings; k++) {
    for (let j = 0; j < count; j++) {
      const a = k * count + j;
      const b = k * count + ((j + 1) % count);
      index.push(a, a + count, b, b, a + count, b + count);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const edge = outline.map((o) => new THREE.Vector3(o.x, o.y + cy, depth(o.x, o.y + cy)));
  return { geometry, edge };
}

export function buildVBot(face: THREE.Texture) {
  const group = new THREE.Group();
  const half: [number, number, number] = [0.52, 0.5, 0.46];
  const body = new THREE.Group();
  body.position.y = 0.5;
  body.add(mesh(pillow(...half, N, 48), plastic()));

  const glass = curvedPanel(0.79, 0.53, 0.15, half, 0.004, 0.015);
  body.add(mesh(glass.geometry, gloss()));
  const lip = new THREE.CatmullRomCurve3(glass.edge, true);
  body.add(mesh(new THREE.TubeGeometry(lip, 220, 0.0065, 8, true), plastic("#aeb4b8", 0.35)));

  const screen = curvedPanel(0.705, 0.47, 0.11, half, 0.008, 0.005);
  const display = new THREE.Mesh(
    screen.geometry,
    new THREE.MeshBasicMaterial({ map: face, transparent: true, blending: THREE.AdditiveBlending, toneMapped: false, depthWrite: false }),
  );
  body.add(display);

  const lens = mesh(new THREE.CircleGeometry(0.0125, 24), new THREE.MeshBasicMaterial({ color: "#1d2b38" }), 0, 0.252, 0.4655);
  lens.castShadow = false;
  body.add(lens);

  // SOS button: small, centred, just behind the front edge, as in the vbot repo's enclosure.py
  const button = mesh(pillow(0.042, 0.02, 0.03, 4, 20), plastic("#c92a24", 0.4), 0, 0.472, 0.325);
  button.rotation.x = 0.4;
  body.add(button);
  group.add(body);

  const cable = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.12, -0.42), new THREE.Vector3(0.03, 0.03, -0.75),
    new THREE.Vector3(0.12, 0.02, -1.4), new THREE.Vector3(0.05, 0.02, -2.25),
  ]);
  group.add(mesh(new THREE.TubeGeometry(cable, 60, 0.018, 8), plastic("#d9dcdd", 0.6)));
  return group;
}

function lathe(points: [number, number][], segments = 64) {
  return new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segments);
}

/** iMed: a covered wheel of daily doses above a cup. */
export function buildDispenser() {
  const g = new THREE.Group();
  const white = plastic();
  g.add(mesh(lathe([[0, 0], [0.5, 0], [0.545, 0.012], [0.56, 0.05], [0.56, 0.4], [0.545, 0.44], [0.51, 0.452], [0.485, 0.44], [0.48, 0.36], [0, 0.36]]), white));
  const divider = new THREE.BoxGeometry(0.33, 0.085, 0.012);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const d = mesh(divider, white, Math.cos(a) * 0.31, 0.4, Math.sin(a) * 0.31);
    d.rotation.y = -a;
    g.add(d);
  }
  g.add(mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.12, 40), plastic("#dfe3e4", 0.5), 0, 0.41, 0));
  const pill = new THREE.CapsuleGeometry(0.026, 0.05, 4, 12);
  const colors = ["#2fb9d6", "#f0a53a", "#e8e2d4", "#d9574a"].map((c) => plastic(c, 0.3));
  for (let i = 0; i < 28; i++) {
    const a = ((Math.floor(i / 2) + 0.5) / 14) * Math.PI * 2;
    const r = i % 2 ? 0.27 : 0.38;
    const p = mesh(pill, colors[(i * 7) % 4], Math.cos(a) * r, 0.388, Math.sin(a) * r);
    p.rotation.set(Math.PI / 2, 0, a + i);
    g.add(p);
  }
  const lid = new THREE.Mesh(
    lathe([[0, 0.53], [0.3, 0.525], [0.46, 0.5], [0.5, 0.465], [0.505, 0.44]]),
    new THREE.MeshPhysicalMaterial({ color: "#dff6ff", transparent: true, opacity: 0.16, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }),
  );
  g.add(lid);
  g.add(mesh(pillow(0.19, 0.135, 0.06, 5, 20), gloss("#0b0e10"), 0, 0.2, 0.53));
  g.add(mesh(lathe([[0, 0.02], [0.085, 0.02], [0.095, 0.03], [0.115, 0.17], [0.105, 0.17], [0.085, 0.04], [0, 0.04]], 40), plastic("#ffffff", 0.3), 0, 0, 0.71));
  return g;
}

/** Vitals Kit: cuff, fingertip oximeter and thermometer in one tray. */
export function buildVitals() {
  const g = new THREE.Group();
  g.add(mesh(pillow(0.68, 0.07, 0.44, 6, 32), plastic(), 0, 0.07, 0));
  const well = mesh(pillow(0.6, 0.03, 0.36, 8, 20), plastic("#c9ced0", 0.7), 0, 0.122, 0);
  g.add(well);

  const fabric = new THREE.MeshStandardMaterial({ color: "#26313a", roughness: 0.95 });
  const cuff = mesh(lathe([[0.13, -0.24], [0.2, -0.24], [0.215, -0.22], [0.215, 0.22], [0.2, 0.24], [0.13, 0.24], [0.13, -0.24]], 48), fabric, -0.33, 0.36, -0.02);
  cuff.rotation.set(Math.PI / 2, 0, 0.12);
  g.add(cuff);
  const hose = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.2, 0.42, 0.22), new THREE.Vector3(-0.05, 0.3, 0.36), new THREE.Vector3(0.08, 0.17, 0.22), new THREE.Vector3(0.02, 0.17, -0.1),
  ]);
  g.add(mesh(new THREE.TubeGeometry(hose, 40, 0.02, 8), fabric));

  const clip = new THREE.Group();
  clip.add(mesh(pillow(0.1, 0.055, 0.19, 4, 20), plastic("#f6f7f7"), 0, 0.055, 0));
  const top = mesh(pillow(0.1, 0.055, 0.19, 4, 20), plastic("#f6f7f7"), 0, 0.165, 0);
  top.rotation.x = -0.07;
  clip.add(top);
  const read = mesh(pillow(0.065, 0.012, 0.1, 5, 12), gloss(), 0, 0.216, -0.02);
  read.rotation.x = -0.07;
  clip.add(read);
  const bar = new THREE.MeshBasicMaterial({ color: "#2ee4f7", toneMapped: false });
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.004, 0.03 + (i % 3) * 0.02), bar);
    b.position.set(-0.03 + i * 0.02, 0.231, -0.02);
    clip.add(b);
  }
  clip.position.set(0.22, 0.14, 0.04);
  clip.rotation.y = -0.35;
  g.add(clip);

  const stick = mesh(new THREE.CapsuleGeometry(0.032, 0.42, 6, 16), plastic("#ffffff", 0.3), 0.49, 0.18, 0);
  stick.rotation.set(Math.PI / 2, 0, -0.1);
  g.add(stick);
  const tip = mesh(new THREE.CapsuleGeometry(0.016, 0.08, 6, 12), new THREE.MeshStandardMaterial({ color: "#c7ccd0", metalness: 1, roughness: 0.25 }), 0.49, 0.18, -0.29);
  tip.rotation.x = Math.PI / 2;
  g.add(tip);
  return g;
}

export function buildCamera() {
  const g = new THREE.Group();
  const white = plastic();
  g.add(mesh(lathe([[0, 0], [0.24, 0], [0.265, 0.012], [0.265, 0.035], [0.24, 0.055], [0.05, 0.075], [0.038, 0.12], [0.038, 0.46], [0, 0.46]]), white));
  const head = new THREE.Group();
  head.add(mesh(pillow(0.29, 0.29, 0.22, 3.4, 32), white));
  const disc = mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.03, 56), gloss(), 0, 0, 0.207);
  disc.rotation.x = Math.PI / 2;
  head.add(disc);
  const iris = mesh(new THREE.SphereGeometry(0.088, 32, 20), new THREE.MeshPhysicalMaterial({ color: "#0a1a26", roughness: 0.04, clearcoat: 1, metalness: 0.3 }), 0, 0, 0.19);
  head.add(iris);
  const ring = mesh(new THREE.TorusGeometry(0.098, 0.008, 10, 48), new THREE.MeshStandardMaterial({ color: "#3a4248", metalness: 1, roughness: 0.3 }), 0, 0, 0.226);
  head.add(ring);
  const light = new THREE.Mesh(new THREE.CircleGeometry(0.009, 16), new THREE.MeshBasicMaterial({ color: "#35e07a", toneMapped: false }));
  light.position.set(0, -0.15, 0.2245);
  head.add(light);
  head.position.y = 0.68;
  head.rotation.x = 0.06;
  g.add(head);
  return g;
}

export function buildPhone(screen: THREE.Texture) {
  const g = new THREE.Group();
  const w = 0.72;
  const h = 1.58;
  const outline = new THREE.Shape(roundedOutline(w, h, 0.085));
  const shell = new THREE.ExtrudeGeometry(outline, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 5, curveSegments: 12 });
  const phone = new THREE.Group();
  phone.add(mesh(shell, gloss("#0b0c0a")));
  const face = new THREE.ShapeGeometry(new THREE.Shape(roundedOutline(w - 0.03, h - 0.03, 0.075)), 12);
  const uv = face.attributes.uv;
  const p = face.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / (w - 0.03) + 0.5, p.getY(i) / (h - 0.03) + 0.5);
  const glass = new THREE.Mesh(face, new THREE.MeshBasicMaterial({ map: screen, toneMapped: false }));
  glass.position.z = 0.0535;
  phone.add(glass);
  phone.position.set(0, h / 2 + 0.05, 0);
  phone.rotation.x = -0.2;
  g.add(phone);
  g.add(mesh(pillow(0.26, 0.05, 0.2, 5, 20), new THREE.MeshStandardMaterial({ color: "#6b4a30", roughness: 0.6 }), 0, 0.05, 0.08));
  return g;
}

/** The outline of a device nobody has built yet. */
export function buildNext() {
  const g = new THREE.Group();
  const s = 0.4;
  const outline = roundedOutline(s * 2, s * 2, 0.16).map((p) => new THREE.Vector3(p.x, 0, p.y));
  const material = new THREE.LineDashedMaterial({ color: "#8fe9f7", dashSize: 0.055, gapSize: 0.045, toneMapped: false });
  for (const y of [0.012, 0.72]) {
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([...outline, outline[0]]), material);
    line.computeLineDistances();
    line.position.y = y;
    g.add(line);
  }
  const corner = s - 0.047;
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const post = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x * corner, 0.012, z * corner), new THREE.Vector3(x * corner, 0.72, z * corner)]), material);
    post.computeLineDistances();
    g.add(post);
  }
  return g;
}

/** What is already on her table: a lamp, tea, a book and the glasses she keeps losing. */
export function buildBelongings(shade: THREE.MeshStandardMaterial) {
  const g = new THREE.Group();
  const ceramic = new THREE.MeshPhysicalMaterial({ color: "#3f5b60", roughness: 0.35, clearcoat: 0.6 });
  const lamp = new THREE.Group();
  const vase = new THREE.SplineCurve([[0.25, 0], [0.31, 0.14], [0.37, 0.36], [0.3, 0.64], [0.13, 0.84], [0.055, 0.95], [0.045, 1.08]].map(([x, y]) => new THREE.Vector2(x, y)));
  lamp.add(mesh(new THREE.LatheGeometry(vase.getPoints(48), 64), ceramic));
  lamp.add(mesh(new THREE.CylinderGeometry(0.42, 0.66, 0.78, 64, 1, true), shade, 0, 1.44, 0));
  lamp.position.set(-4.15, 0, -0.75);
  g.add(lamp);

  const porcelain = new THREE.MeshPhysicalMaterial({ color: "#e9e4d8", roughness: 0.25, clearcoat: 0.8, side: THREE.DoubleSide });
  const tea = new THREE.Group();
  tea.add(mesh(lathe([[0, 0.02], [0.17, 0.02], [0.33, 0.06], [0.34, 0.07], [0.17, 0.035], [0, 0.035]]), porcelain));
  tea.add(mesh(lathe([[0, 0.05], [0.1, 0.05], [0.17, 0.12], [0.205, 0.26], [0.21, 0.33], [0.197, 0.33], [0.19, 0.26], [0.155, 0.13], [0, 0.07]]), porcelain));
  tea.add(mesh(new THREE.CircleGeometry(0.193, 40).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: "#8a4f27", roughness: 0.12 }), 0, 0.285, 0));
  const handle = mesh(new THREE.TorusGeometry(0.075, 0.016, 10, 28, Math.PI * 1.15), porcelain, 0.2, 0.2, 0);
  handle.rotation.z = -Math.PI / 2 - 0.2;
  tea.add(handle);
  tea.position.set(-2.62, 0, -0.5);
  tea.rotation.y = -0.5;
  g.add(tea);

  const book = mesh(new THREE.BoxGeometry(0.95, 0.13, 0.68), new THREE.MeshStandardMaterial({ color: "#7a2f2a", roughness: 0.8 }), -3.12, 0.065, 0.28);
  book.rotation.y = 0.2;
  g.add(book);

  const wire = new THREE.MeshStandardMaterial({ color: "#a98a4e", metalness: 0.9, roughness: 0.35 });
  const specs = new THREE.Group();
  for (const side of [-1, 1]) {
    const rim = mesh(new THREE.TorusGeometry(0.14, 0.012, 10, 40), wire, side * 0.18, 0.15, 0);
    rim.scale.y = 0.85;
    specs.add(rim);
    const arm = new THREE.CatmullRomCurve3([new THREE.Vector3(side * 0.32, 0.19, 0), new THREE.Vector3(side * 0.31, 0.15, -0.36), new THREE.Vector3(side * 0.27, 0.02, -0.52)]);
    specs.add(mesh(new THREE.TubeGeometry(arm, 24, 0.009, 8), wire));
  }
  const bridge = mesh(new THREE.TorusGeometry(0.045, 0.01, 8, 20, Math.PI), wire, 0, 0.16, 0);
  specs.add(bridge);
  specs.position.set(-3.1, 0.135, 0.42);
  specs.rotation.y = 0.45;
  g.add(specs);
  g.position.x = -1.6;
  return g;
}

export function buildWater() {
  const glass = new THREE.MeshPhysicalMaterial({ color: "#eaf6fa", transparent: true, opacity: 0.24, roughness: 0.03, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  const g = new THREE.Group();
  const cup = new THREE.Mesh(lathe([[0, 0.01], [0.13, 0.01], [0.14, 0.02], [0.165, 0.46], [0.155, 0.46], [0.13, 0.05], [0, 0.05]]), glass);
  const water = new THREE.Mesh(lathe([[0, 0.05], [0.13, 0.05], [0.15, 0.33], [0, 0.33]]), glass);
  g.add(cup, water);
  return g;
}
