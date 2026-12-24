import * as THREE from "three";
import {
  buildBelongings, buildCamera, buildDispenser, buildNext, buildPhone, buildVBot, buildVitals, buildWater,
} from "./arbots-models";
import { drawFace, FACE_H, FACE_W, type FaceState } from "./vbot-face";

type V3 = [number, number, number];

// One entry per [data-beat] section, in page order. Everything between two entries is interpolated.
type Look = {
  eye: V3; at: V3; // camera
  shift: number; // how far right of centre the subject sits on a wide screen (share of the width)
  sun: number; sunFrom: V3; sunAt: V3; sunColor: V3; // light through the window
  sky: number; skyColor: V3; // soft light from the room
  key: number; // light on VBot from the front left
  neon: number; lamp: number; reflect: number;
  open: number; // how far the window is opened up: 1 is a window, 4 lights the whole table
};

const DAY: V3 = [1, 0.8, 0.56];
const NIGHT: V3 = [0.42, 0.6, 1];
const LOOKS: Look[] = [
  { // hero: VBot under the lit ARbots sign
    eye: [-0.55, 0.98, 5.5], at: [0, 1.02, 0], shift: 0.2,
    sun: 0, sunFrom: [-0.7, 0.5, 0.6], sunAt: [0.4, 0.9, -1], sunColor: DAY,
    sky: 0.05, skyColor: [0.8, 0.9, 1], key: 74, neon: 1, lamp: 0, reflect: 0.5, open: 1,
  },
  { // the problem: her table at night, nobody there
    eye: [-5.7, 1.5, 6.4], at: [-5.05, 0.86, -0.2], shift: 0.23,
    sun: 2.6, sunFrom: [0.75, 0.62, 0.55], sunAt: [-4.7, 0.8, -0.9], sunColor: NIGHT,
    sky: 0.1, skyColor: NIGHT, key: 0, neon: 0, lamp: 0, reflect: 0.14, open: 1,
  },
  { // 08:30, medicine
    eye: [0.55, 0.92, 4.2], at: [0.12, 0.56, 0], shift: 0.21,
    sun: 5.2, sunFrom: [-0.8, 0.42, 0.6], sunAt: [0.35, 0.85, -1], sunColor: DAY,
    sky: 0.5, skyColor: [1, 0.9, 0.78], key: 14, neon: 0, lamp: 0, reflect: 0.38, open: 1,
  },
  { // 09:12, company
    eye: [-0.95, 0.78, 3.7], at: [0.05, 0.56, 0], shift: 0.21,
    sun: 5.4, sunFrom: [-0.62, 0.58, 0.62], sunAt: [0.3, 0.8, -1], sunColor: [1, 0.88, 0.7],
    sky: 0.62, skyColor: [1, 0.94, 0.86], key: 16, neon: 0, lamp: 0, reflect: 0.42, open: 1,
  },
  { // 14:41, a fall
    eye: [0.05, 0.7, 3.3], at: [0, 0.53, 0], shift: 0.21,
    sun: 1.1, sunFrom: [0.5, 0.75, 0.6], sunAt: [0, 0.8, -1], sunColor: [1, 0.86, 0.72],
    sky: 0.16, skyColor: [0.9, 0.85, 0.85], key: 10, neon: 0, lamp: 0, reflect: 0.25, open: 1,
  },
  { // evening, the whole platform
    eye: [0.42, 2.7, 9.1], at: [0.42, 1.08, 0], shift: 0,
    sun: 2.1, sunFrom: [-0.5, 1, 0.3], sunAt: [0.4, 0, 0], sunColor: [1, 0.8, 0.6],
    sky: 0.16, skyColor: [1, 0.84, 0.7], key: 26, neon: 0, lamp: 1, reflect: 0.42, open: 7,
  },
];

const SIGN = { x: 283, y: 39, w: 639, h: 151, glow: 130, span: 2.5 }; // the lettering's place in logo.svg, room for its glow, and its width on the wall
const DEVICES = ["camera", "vitals", "imed", "phone", "next"] as const;
// Where each device ends up: [x, z, turn]. A tall screen gets a tighter ring around VBot.
const WIDE: Record<string, V3> = { camera: [-2.62, 0.05, 0.38], vitals: [-1.42, 0.3, 0.16], imed: [1.36, 0.25, -0.16], phone: [2.45, 0.1, -0.32], next: [3.5, 0, 0] };
const TALL: Record<string, V3> = { camera: [-1.12, -0.75, 0.3], vitals: [-1.0, 1.15, 0.15], imed: [1.15, -0.8, -0.2], phone: [1.05, 0.9, -0.3], next: [0, 0, 0] };

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

function blend(position: number): Look {
  const i = Math.min(LOOKS.length - 1, Math.floor(position));
  const a = LOOKS[i];
  const b = LOOKS[Math.min(LOOKS.length - 1, i + 1)];
  const t = ease(position - i);
  const out = {} as Record<string, number | V3>;
  for (const key of Object.keys(a) as (keyof Look)[]) {
    const from = a[key];
    out[key] = typeof from === "number" ? mix(from, b[key] as number, t) : mix3(from, b[key] as V3, t);
  }
  return out as Look;
}

function canvasTexture(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext("2d")!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function woodTexture() {
  const random = seeded(7);
  return canvasTexture(2048, 512, (ctx) => {
    ctx.fillStyle = "#6d4a31";
    ctx.fillRect(0, 0, 2048, 512);
    for (let i = 0; i < 1500; i++) {
      const y = random() * 512;
      const wave = 4 + random() * 5;
      const phase = y / 60;
      ctx.strokeStyle = random() > 0.45 ? `rgba(44,24,12,${random() * 0.075})` : `rgba(205,150,104,${random() * 0.06})`;
      ctx.lineWidth = 0.6 + random() * random() * 5;
      ctx.beginPath();
      for (let x = 0; x <= 2048; x += 64) ctx.lineTo(x, y + Math.sin(x / 330 + phase) * wave);
      ctx.stroke();
    }
  });
}

function glowTexture(inner: string, outer: string) {
  return canvasTexture(256, 256, (ctx) => {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  });
}

/** The ARbots lettering as a lit wall sign, with its own glow. The logo's face stays off: VBot is the face here. */
function signTexture(onReady: () => void) {
  const texture = canvasTexture((SIGN.w + SIGN.glow * 2) * 2, (SIGN.h + SIGN.glow * 2) * 2, () => {});
  const logo = new Image();
  logo.onload = () => {
    const ctx = texture.image.getContext("2d")!;
    ctx.scale(2, 2);
    ctx.shadowColor = "rgba(196,230,255,.5)";
    for (const blur of [150, 70, 26, 0]) {
      ctx.shadowBlur = blur;
      // logo.svg is drawn at twice its viewBox
      ctx.drawImage(logo, SIGN.x * 2, SIGN.y * 2, SIGN.w * 2, SIGN.h * 2, SIGN.glow, SIGN.glow, SIGN.w, SIGN.h);
    }
    texture.needsUpdate = true;
    onReady();
  };
  logo.src = "/arbots/logo.svg";
  texture.anisotropy = 8;
  return texture;
}

/** Soft panels that only show up as reflections in the plastic and the glass. */
function studio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x07080a);
  const panel = (w: number, h: number, power: number, position: V3) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide }));
    m.position.set(...position);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  panel(5, 7, 5, [-7, 3, 4]);
  panel(2, 7, 4, [8, 2, 1]);
  panel(9, 4, 3.2, [0, 8, 0]);
  panel(12, 3, 0.5, [0, -5, 6]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(room, 0.03);
  pmrem.dispose();
  return target.texture;
}

/** A window frame out of shot. It only exists to shape the sunlight. */
function windowFrame() {
  const frame = new THREE.Group();
  const bars = new THREE.Group();
  const material = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });
  const bar = (w: number, h: number, x: number, y: number, parent: THREE.Group = frame) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
    m.position.set(x, y, 0);
    m.castShadow = true;
    parent.add(m);
  };
  bar(12, 6, 0, 4.35); bar(12, 6, 0, -4.35); bar(6, 6, -4.5, 0); bar(6, 6, 4.5, 0);
  bar(0.13, 3, 0, 0, bars); bar(3.2, 0.1, 0, 0.45, bars);
  frame.add(bars);
  return { frame, bars };
}

/** How far the reader is through the beats, and how far through the current one. */
function locate(sections: HTMLElement[]) {
  const view = window.innerHeight;
  for (let i = 0; i < sections.length; i++) {
    const { top, bottom, height } = sections[i].getBoundingClientRect();
    if (top > 0 && i > 0) return { position: i - Math.min(1, top / view), inside: 0 };
    if (bottom >= view) return { position: i, inside: height > view + 1 ? clamp(-top / (height - view)) : 0 };
  }
  return { position: sections.length - 1, inside: 1 };
}

export function startScene(host: HTMLElement, canvas: HTMLCanvasElement) {
  const sections = [...host.querySelectorAll<HTMLElement>("[data-beat]")];
  const labels = new Map([...host.querySelectorAll<HTMLElement>("[data-device]")].map((el) => [el.dataset.device!, el]));
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const font = getComputedStyle(document.body).getPropertyValue("--font-geist-sans") || "sans-serif";

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#000000");
  scene.environment = studio(renderer);
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);

  // The room
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), new THREE.MeshStandardMaterial({ color: "#a79a88", roughness: 0.95, envMapIntensity: 0.25, dithering: true }));
  wall.position.set(0, 4, -2.3);
  wall.receiveShadow = true;
  const wood = woodTexture();
  wood.wrapS = wood.wrapT = THREE.RepeatWrapping;
  wood.repeat.set(2.4, 1);
  wood.anisotropy = 8;
  const table = new THREE.Mesh(new THREE.BoxGeometry(26, 0.4, 6.4), new THREE.MeshStandardMaterial({ map: wood, roughness: 0.5, dithering: true }));
  table.position.set(0, -0.2, 0.9);
  table.receiveShadow = true;
  scene.add(wall, table);

  // VBot and its face
  const faceCanvas = document.createElement("canvas");
  faceCanvas.width = FACE_W * 2;
  faceCanvas.height = FACE_H * 2;
  const faceContext = faceCanvas.getContext("2d")!;
  const faceTexture = new THREE.CanvasTexture(faceCanvas);
  faceTexture.colorSpace = THREE.SRGBColorSpace;
  faceTexture.anisotropy = 8;
  const vbot = buildVBot(faceTexture);
  scene.add(vbot);

  const shade = new THREE.MeshStandardMaterial({ color: "#d9c7a8", roughness: 0.95, side: THREE.DoubleSide, emissive: "#ffb566", emissiveIntensity: 0 });
  const belongings = buildBelongings(shade);
  scene.add(belongings);
  const water = buildWater();
  water.position.set(0.86, 0, -0.62);
  scene.add(water);

  const appTexture = new THREE.TextureLoader().load("/arbots/app/home.webp", () => { dirty = true; });
  appTexture.colorSpace = THREE.SRGBColorSpace;
  appTexture.anisotropy = 16;
  const devices: Record<string, THREE.Group> = {
    camera: buildCamera(), vitals: buildVitals(), imed: buildDispenser(), phone: buildPhone(appTexture), next: buildNext(),
  };

  // Soft contact shadows
  const contact = new THREE.MeshBasicMaterial({ map: glowTexture("rgba(0,0,0,.85)", "rgba(0,0,0,0)"), transparent: true, depthWrite: false, toneMapped: false });
  const ground = (parent: THREE.Object3D, w: number, d: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), contact);
    m.position.y = 0.004;
    parent.add(m);
  };
  ground(vbot, 1.5, 1.35);
  ground(water, 0.5, 0.5);
  ground(devices.camera, 0.8, 0.8); ground(devices.vitals, 1.8, 1.3); ground(devices.imed, 1.6, 1.6); ground(devices.phone, 0.9, 0.7);

  // A line of light from VBot to each device
  const lineMaterial = new THREE.MeshBasicMaterial({ color: "#2ee4f7", toneMapped: false, transparent: true });
  const lines: Record<string, THREE.Mesh> = {};
  for (const name of DEVICES) {
    scene.add(devices[name]);
    lines[name] = new THREE.Mesh(new THREE.BufferGeometry(), lineMaterial);
    scene.add(lines[name]);
  }

  // Lights
  const sky = new THREE.HemisphereLight(0xffffff, 0x2a1c12, 1);
  const sun = new THREE.DirectionalLight(0xffffff, 1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 3.5;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 22 });
  const { frame, bars } = windowFrame();
  const key = new THREE.SpotLight(0xfff4e6, 1, 8.6, 0.75, 1, 2); // reaches VBot, not the wall
  key.position.set(-3.2, 4.2, 4.6);
  key.target.position.set(0, 0.4, 0);
  const lamp = new THREE.PointLight(0xffa65a, 1, 0, 2);
  lamp.position.set(-5.75, 1.45, -0.6);
  const faceLight = new THREE.PointLight(0x2ee4f7, 1, 3.2, 2);
  faceLight.position.set(0, 0.42, 0.95);
  scene.add(sky, sun, sun.target, frame, key, key.target, lamp, faceLight);

  const unit = SIGN.span / SIGN.w;
  const neonMaterial = new THREE.MeshBasicMaterial({ map: signTexture(() => { dirty = true; }), toneMapped: false, transparent: true, depthWrite: false });
  const neon = new THREE.Mesh(new THREE.PlaneGeometry((SIGN.w + SIGN.glow * 2) * unit, (SIGN.h + SIGN.glow * 2) * unit), neonMaterial);
  scene.add(neon);

  let dirty = true; // the whole room needs drawing
  let glance = false; // only VBot's screen does
  let tall = false;
  let short = false; // a phone with its browser bars showing
  let tiny = false; // the smallest phones
  let ratio = 0; // pixels drawn per CSS pixel
  let pace = 1; // lowered on slow graphics chips, only used while scrolling
  let slow = 0;
  let movedAt = 0;
  let width = 1;
  let height = 1;

  function layout() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    tall = width / height < 0.85;
    short = tall && height < 760;
    tiny = tall && height < 620;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    neon.scale.setScalar(Math.min(1, camera.aspect * (tall ? 1.55 : 0.62)));
    neon.position.set(0.28, short ? 1.4 : tall ? 1.62 : 1.9, -2.2);
    for (const name of DEVICES) {
      const [x, z, turn] = (tall ? TALL : WIDE)[name];
      devices[name].rotation.y = turn;
      const start = new THREE.Vector3(Math.sign(x) * 0.42, 0.012, 0.1);
      const end = new THREE.Vector3(x, 0.012, z);
      const bend = new THREE.Vector3(x * 0.5, 0.012, z + 0.42);
      lines[name].geometry.dispose();
      lines[name].geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(start, bend, end), 80, 0.011, 6);
    }
    dirty = true;
  }
  const resize = new ResizeObserver(layout);
  resize.observe(canvas);

  // What VBot is looking at. The gaze is a spring: it darts, overshoots a touch and settles.
  const gaze = { x: 0, y: 0, vx: 0, vy: 0, toX: 0, toY: 0, near: 0, leaping: false };
  const pointer = { x: 0, y: 0, at: -Infinity };
  const onPointer = (event: PointerEvent) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.at = performance.now();
  };
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("pointerdown", onPointer, { passive: true });

  let position = -1;
  let shadowsAt = -1;
  let inside = 0;
  let blinkAt = 2600;
  let wanderAt = 0;
  let previous = 0;
  let faceKey = "";
  let faceName = "";
  const anchor = new THREE.Vector3();

  function look(now: number, step: number) {
    if (still) return;
    if (now - pointer.at < 2500) {
      // Measured from where VBot's face is on the screen, strong close by and easing off far away.
      const left = anchor.set(-0.38, 0.515, 0.47).project(camera).x;
      const right = anchor.set(0.38, 0.515, 0.47).project(camera).x;
      const face = ((right - left) / 2) * width;
      const dx = pointer.x - ((left + right + 2) / 4) * width;
      const dy = pointer.y - ((1 - anchor.y) / 2) * height;
      const reach = Math.max(face, width * 0.18);
      gaze.toX = dx / Math.hypot(dx, reach);
      gaze.toY = dy / Math.hypot(dy, reach);
      gaze.near = clamp(1 - Math.hypot(dx, dy) / (face * 0.75));
      wanderAt = now + 600;
    } else if (now > wanderAt) {
      // Nothing to follow: glance about, and keep coming back to the reader.
      const home = Math.random() < 0.5;
      gaze.toX = (Math.random() * 2 - 1) * (home ? 0.1 : 0.85);
      gaze.toY = (Math.random() * 2 - 1) * (home ? 0.08 : 0.5);
      gaze.near = 0;
      wanderAt = now + (home ? 1500 : 700) + Math.random() * 1800;
    }
    const leap = Math.hypot(gaze.toX - gaze.x, gaze.toY - gaze.y);
    if (leap > 0.8 && !gaze.leaping) {
      gaze.leaping = true;
      if (Math.random() < 0.6 && blinkAt - now > 300) blinkAt = now; // people blink on a big glance too
    } else if (leap < 0.25) gaze.leaping = false;

    if (leap < 0.002 && Math.hypot(gaze.vx, gaze.vy) < 0.02) {
      Object.assign(gaze, { x: gaze.toX, y: gaze.toY, vx: 0, vy: 0 });
      return;
    }
    for (let left = step; left > 0; left -= 1 / 120) {
      const h = Math.min(left, 1 / 120);
      gaze.vx += ((gaze.toX - gaze.x) * 190 - gaze.vx * 19) * h;
      gaze.vy += ((gaze.toY - gaze.y) * 190 - gaze.vy * 19) * h;
      gaze.x += gaze.vx * h;
      gaze.y += gaze.vy * h;
    }
  }

  /** 1 is open. Lids drop fast, rest a moment and rise slower; now and then VBot blinks twice. */
  function lids(now: number) {
    const since = still ? -1 : now - blinkAt;
    if (since < 0) return 1;
    if (since < 75) return 1 - ease(since / 75);
    if (since < 100) return 0;
    if (since < 250) return ease((since - 100) / 150);
    blinkAt = now + (Math.random() < 0.18 ? 130 : 2200 + Math.random() * 3400);
    return 1;
  }

  function paintFace(now: number) {
    const face: FaceState = {
      name: "idle", open: lids(now), gazeX: gaze.x, gazeY: gaze.y, near: gaze.near,
      dashX: clamp(Math.abs(gaze.vx) / 8), dashY: clamp(Math.abs(gaze.vy) / 8), countdown: null,
    };
    if (position > 0.3 && position < 1.6) face.name = "sleepy";
    else if (position >= 1.8 && position < 2.5) face.name = "pill";
    else if (position >= 2.5 && position < 3.5) face.name = "happy";
    else if (position >= 3.5 && position < 4.5) {
      face.name = "alert";
      if (position > 3.85 && position < 4.15 && inside < 0.72) face.countdown = Math.ceil(15 * (1 - inside / 0.7));
      if (face.countdown !== null && face.countdown <= 0) face.countdown = null;
    } else if (position >= 4.5) face.name = "happy";
    const alive = face.countdown === null && face.name !== "pill" && face.name !== "sleepy";
    const id = [face.name, face.countdown, ...(alive ? [face.open, face.gazeX, face.gazeY, face.near].map((n) => n.toFixed(3)) : [])].join();
    if (id === faceKey) return;
    faceKey = id;
    drawFace(faceContext, face, font);
    faceTexture.needsUpdate = true;
    faceLight.color.set(face.name === "alert" ? 0xffa01e : 0x2ee4f7);
    faceLight.intensity = face.name === "sleepy" ? 0.12 : face.name === "alert" ? 1.5 : 0.75;
    if (face.name === faceName) glance = true;
    else dirty = true;
    faceName = face.name;
  }

  /** Puts a device's caption on the table in front of it. A tall screen lists them below instead. */
  function place(name: string, x: number, z: number, opacity: number) {
    const label = labels.get(name);
    if (!label) return;
    if (tall) { label.removeAttribute("style"); return; }
    anchor.set(x, 0, z + (height < 500 ? 0.55 : 0.85)).project(camera);
    label.style.transform = `translate(${((anchor.x + 1) / 2) * width}px, ${((1 - anchor.y) / 2) * height}px) translateX(-50%)`;
    label.style.opacity = String(opacity);
  }

  function apply() {
    const look = blend(position);
    // Step back until everything fits: VBot on a tall screen, the row of devices on a narrow one.
    const last = ease(position - 4);
    const distance = mix(tall ? 1.6 : 1, tall ? (tiny ? 0.9 : 0.8) / camera.aspect : Math.max(1, 1.7 / camera.aspect, camera.aspect / (height < 500 ? 2.4 : 2.02)), last);
    const eye = new THREE.Vector3(...look.eye);
    const at = new THREE.Vector3(...look.at);
    if (tall) { eye.x -= 0.42 * last; at.x -= 0.42 * last; eye.y += 2.4 * last; }
    eye.sub(at).multiplyScalar(distance).add(at);
    camera.position.copy(eye);
    camera.lookAt(at);
    const right = tall ? 0 : look.shift;
    const up = tall ? mix(short ? 0.2 + 0.05 * (1 - ease(position)) : 0.2, tiny ? 0.14 : short ? 0.08 : 0.03, last) : height < 500 ? 0.06 * last : 0;
    camera.setViewOffset(width, height, -right * width, up * height, width, height);
    camera.updateMatrixWorld();

    const target = new THREE.Vector3(...look.sunAt);
    const from = new THREE.Vector3(...look.sunFrom).normalize();
    sun.target.position.copy(target);
    sun.position.copy(target).addScaledVector(from, 12);
    frame.position.copy(target).addScaledVector(from, 7);
    frame.lookAt(target);
    frame.scale.setScalar(look.open);
    bars.visible = look.open < 1.6;
    sun.intensity = look.sun;
    sun.color.setRGB(...look.sunColor);
    sky.intensity = look.sky;
    sky.color.setRGB(...look.skyColor);
    key.intensity = look.key;
    lamp.intensity = look.lamp * 34;
    shade.emissiveIntensity = look.lamp * 1.1;
    scene.environmentIntensity = look.reflect;
    neonMaterial.opacity = look.neon;
    neon.visible = look.neon > 0.01 && !tiny && height >= 500; // no wall left above VBot on the smallest screens
    // Shadows only change with the scroll position, so a blink or a glance reuses them.
    renderer.shadowMap.needsUpdate = position !== shadowsAt;
    shadowsAt = position;

    // Devices glide in from the sides, one after the other, then connect.
    const arrive = clamp((position - 4.3) / 0.68);
    DEVICES.forEach((name, i) => {
      const [x, z] = (tall ? TALL : WIDE)[name];
      const slide = ease((arrive - i * 0.1) / 0.6);
      const link = position > 4.9 ? ease((inside - 0.02 - i * 0.05) / 0.14) : 0;
      const device = devices[name];
      device.visible = slide > 0 && !(tall && name === "next");
      device.position.set(x + (1 - slide) * (Math.sign(x) || 1) * 9, 0, z);
      const line = lines[name];
      line.visible = link > 0 && device.visible;
      line.geometry.setDrawRange(0, Math.floor(80 * link) * 36);
      place(name, x, z, link);
    });
    place("vbot", 0, 0.1, position > 4.9 ? 1 : 0);
    water.visible = position > 1.2 && position < 4.4;
    belongings.visible = position > 0.15 && position < 4.3;

    host.style.setProperty("--scrim", String(1 - ease(position - 4)));
    host.dataset.ringing = String(position > 3.9 && position < 4.5 && (inside > 0.74 || position > 4.05));

    // Words fade before they would cross VBot.
    sections.forEach((section, i) => {
      const inner = section.firstElementChild as HTMLElement;
      const gone = i < position ? (position - i) * 2.4 : (i - position) * 2.4 - 0.1;
      inner.style.opacity = String(1 - ease(gone));
    });
  }

  /** A blink or a glance: redraw the rectangle around VBot's screen and keep the rest of the picture. */
  function drawScreenOnly() {
    let left = Infinity, right = -Infinity, low = Infinity, high = -Infinity;
    for (const x of [-0.38, 0.38]) for (const y of [0.24, 0.79]) {
      anchor.set(x, y, 0.47).project(camera);
      left = Math.min(left, anchor.x); right = Math.max(right, anchor.x);
      low = Math.min(low, anchor.y); high = Math.max(high, anchor.y);
    }
    renderer.setScissor(((left + 1) / 2) * width, ((low + 1) / 2) * height, ((right - left) / 2) * width, ((high - low) / 2) * height);
    renderer.setScissorTest(true);
    renderer.render(scene, camera);
    renderer.setScissorTest(false);
  }

  function tick(now: number) {
    const step = Math.min(0.1, (now - previous) / 1000);
    previous = now;
    const goal = locate(sections);
    const pull = still || position < 0 ? 1 : 1 - Math.exp(-step * 9);
    const nextPosition = Math.abs(goal.position - position) < 0.0004 ? goal.position : mix(position, goal.position, pull);
    const nextInside = Math.abs(goal.inside - inside) < 0.0004 ? goal.inside : mix(inside, goal.inside, pull);
    const scrolling = nextPosition !== position || nextInside !== inside;
    if (scrolling) { dirty = true; movedAt = now; }
    position = nextPosition;
    inside = nextInside;

    look(now, step);
    paintFace(now);

    // At rest the picture is drawn finer than the screen, so edges and small text are crisp.
    // While scrolling, a slow graphics chip gets fewer pixels instead of a stutter.
    const settled = now - movedAt > 120;
    const wanted = settled ? Math.min(2, Math.max(1.5, window.devicePixelRatio)) : Math.min(1.6, window.devicePixelRatio) * pace;
    if (ratio !== wanted) dirty = true;
    if (!dirty) {
      if (glance) drawScreenOnly();
      glance = false;
      return;
    }
    dirty = glance = false;
    if (ratio !== wanted) renderer.setPixelRatio((ratio = wanted));
    if (scrolling) {
      slow = step > 0.022 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 12 && pace > 0.7) { slow = 0; pace *= 0.85; }
    }
    apply();
    renderer.render(scene, camera);
  }

  // Draw only while the stage is on screen.
  const visible = new IntersectionObserver(([entry]) => {
    previous = performance.now();
    renderer.setAnimationLoop(entry.isIntersecting ? tick : null);
  });

  layout();
  // Compile and upload everything first, hidden objects too, so nothing stalls halfway down the page.
  let stopped = false;
  renderer.compileAsync(scene, camera).then(() => {
    if (stopped) return;
    scene.traverse((object) => { object.frustumCulled = false; });
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    scene.traverse((object) => { object.frustumCulled = true; });
    visible.observe(host);
  });
  document.fonts.ready.then(() => { faceKey = ""; });

  return () => {
    stopped = true;
    visible.disconnect();
    resize.disconnect();
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("pointerdown", onPointer);
    renderer.setAnimationLoop(null);
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh || object instanceof THREE.Line)) return;
      object.geometry.dispose();
      for (const material of [object.material].flat() as (THREE.Material & { map?: THREE.Texture | null })[]) {
        material.map?.dispose();
        material.dispose();
      }
    });
    scene.environment?.dispose();
    renderer.dispose();
  };
}
