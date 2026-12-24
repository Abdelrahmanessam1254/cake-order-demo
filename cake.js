// Live 3D cake. Exposes window.cake3d = {show(order, open), thumb(order)} for app.js.
import * as THREE from './vendor/three.module.min.js';

const canvas = document.getElementById('cake');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2;
// The slice that lifts out, as angles around the cake (0 faces the viewer).
const A = 0.85, B = 1.95, TURN = -0.95;

// tiers: [radius, height] from the bottom up; fit: how close the camera sits
const SIZES = [
  { tiers: [[.66, .56]], fit: .8 },
  { tiers: [[.9, .8]], fit: .93 },
  { tiers: [[1.14, .88]], fit: 1.04 },
  { tiers: [[1.2, .84], [.76, .74]], fit: 1.22 },
];
const COLOURS = [
  { ice: '#f58fb0', pipe: '#ffc4d5', text: '#ffffff', stand: '#fff4f6' },
  { ice: '#fff0d4', pipe: '#fffaf0', text: '#b8123a', stand: '#ffffff' },
  { ice: '#7fbce8', pipe: '#e6f4ff', text: '#ffffff', stand: '#ffffff' },
  { ice: '#5b2c1f', pipe: '#8a4a33', text: '#ffe6d6', stand: '#fff6f0' },
];
const SPONGE = [
  { cake: '#f3d591', fill: '#fff8ea' },
  { cake: '#55291a', fill: '#8d5136' },
  { cake: '#a31627', fill: '#fff6ee' },
  { cake: '#a9b862', fill: '#f2f3d2' },
];

const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(26, 1, .1, 60);

// Soft studio light: a small room of glowing panels, baked once.
{
  const room = new THREE.Scene();
  const panel = (w, h, x, y, z, power) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
  };
  room.background = new THREE.Color(.42, .4, .4);
  panel(7, 5, -6, 6, 4, 4); panel(3, 6, 7, 3, 1, 1.8); panel(8, 2, 0, 5, -7, 2.4);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(room, .035).texture;
  scene.environmentIntensity = .72;
}
const sun = new THREE.DirectionalLight('#fff3e6', 2.1);
sun.position.set(-3.4, 6, 4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 1, far: 14 });
sun.shadow.bias = -.0004; sun.shadow.normalBias = .015; sun.shadow.radius = 5;
scene.add(sun);

const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ color: '#2a0410', opacity: .28 }));
floor.rotation.x = -Math.PI / 2; floor.position.y = -.62; floor.receiveShadow = true;
scene.add(floor);

// ---------- shared shapes ----------
function piped(points, turns, height) { // a star-nozzle swirl
  const rings = 26, seg = 64, pos = [], idx = [];
  for (let i = 0; i <= rings; i++) {
    const t = i / rings, base = Math.pow(1 - t, .72) * (1 + .22 * Math.sin(t * Math.PI));
    for (let j = 0; j <= seg; j++) {
      const a = j / seg * TAU, ridge = Math.abs(Math.cos(a * points / 2 + t * turns));
      const r = base * (.8 + .2 * ridge);
      pos.push(Math.cos(a) * r, t * height, Math.sin(a) * r);
      if (i < rings && j < seg) { const k = i * (seg + 1) + j; idx.push(k, k + seg + 1, k + 1, k + 1, k + seg + 1, k + seg + 2); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const swirl = piped(7, 3.4, 1.25), shell = piped(6, 1.2, 1.5);
const cherryBall = new THREE.SphereGeometry(1, 32, 24);
{
  const p = cherryBall.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), d = Math.hypot(p.getX(i), p.getZ(i)); if (y > 0) p.setY(i, y - .3 * Math.exp(-d * d * 9)); }
  cherryBall.computeVertexNormals();
}
const stalk = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, .6, 0], [.1, 1.5, 0], [.45, 2.3, .1], [1, 2.9, .15]].map(v => new THREE.Vector3(...v))), 16, .075, 6);
const cherryMat = new THREE.MeshPhysicalMaterial({ color: '#8f0319', roughness: .22, clearcoat: 1, clearcoatRoughness: .06 });
const stalkMat = new THREE.MeshStandardMaterial({ color: '#4d6b22', roughness: .6 });

// ---------- textures ----------
function noise(size, draw) {
  const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size);
  return c;
}
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
// Faint spatula lines, so the icing doesn't look like plastic.
const spatula = new THREE.CanvasTexture(noise(512, (g, n) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 420; i++) { const v = rnd() > .5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},${.03 + rnd() * .05})`; g.fillRect(rnd() * n - 90, rnd() * n, 90 + rnd() * 300, 1 + rnd() * 4); }
}));
spatula.wrapS = spatula.wrapT = THREE.RepeatWrapping; spatula.repeat.set(3, 1);

const cuts = {};
function cutMaterial(f) {
  if (cuts[f]) return cuts[f];
  const paint = bump => {
    const t = new THREE.CanvasTexture(noise(512, (g, n) => {
      const layers = 4, band = n / layers, gap = 30;
      g.fillStyle = bump ? '#777' : SPONGE[f].cake; g.fillRect(0, 0, n, n);
      for (let i = 0; i < 5200; i++) { const d = rnd() > .5; g.fillStyle = d ? `rgba(0,0,0,${bump ? .4 : .11})` : `rgba(255,255,255,${bump ? .3 : .12})`; g.beginPath(); g.arc(rnd() * n, rnd() * n, 1 + rnd() * 3.2, 0, 7); g.fill(); }
      g.fillStyle = bump ? '#bbb' : SPONGE[f].fill;
      for (let i = 1; i < layers; i++) {
        g.beginPath(); g.moveTo(0, i * band - gap / 2);
        for (let x = 0; x <= n; x += 32) g.lineTo(x, i * band - gap / 2 + rnd() * 5);
        for (let x = n; x >= 0; x -= 32) g.lineTo(x, i * band + gap / 2 - rnd() * 5);
        g.fill();
      }
    }));
    if (!bump) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8; return t;
  };
  return cuts[f] = new THREE.MeshStandardMaterial({ map: paint(false), bumpMap: paint(true), bumpScale: 2, roughness: .95, side: THREE.DoubleSide });
}

function lettering(text, ink) {
  const c = document.createElement('canvas'); c.width = 1536; c.height = 384;
  const g = c.getContext('2d'), ar = /[\u0600-\u06ff]/.test(text);
  const font = s => ar ? `700 ${s}px "Aref Ruqaa", Pacifico, serif` : `${s}px Pacifico, "Aref Ruqaa", cursive`;
  let s = 210; g.font = font(s);
  s = Math.min(s, s * 1400 / Math.max(1, g.measureText(text).width));
  g.font = font(s); g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = ar ? 'rtl' : 'ltr';
  g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = g.fillStyle = ink;
  g.strokeText(text, 768, 196); g.fillText(text, 768, 196);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  return map;
}

// ---------- building a cake ----------
function build(o) {
  const col = COLOURS[o.c], size = SIZES[o.s], root = new THREE.Group(), slice = new THREE.Group(), body = new THREE.Group();
  root.add(body, slice);
  const own = [], inside = [], keep = x => (own.push(x), x);
  const ice = keep(new THREE.MeshPhysicalMaterial({ color: col.ice, roughness: .5, bumpMap: spatula, bumpScale: 1.1, clearcoat: .22, clearcoatRoughness: .45, side: THREE.DoubleSide }));
  const pipe = keep(new THREE.MeshPhysicalMaterial({ color: col.pipe, roughness: .46, clearcoat: .25, clearcoatRoughness: .4 }));
  const cut = cutMaterial(o.f);
  const mesh = (g, m, to) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true; to.add(x); return x; };
  const parts = [[body, B, A + TAU], [slice, A, B]];
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();

  // Spread copies of a shape round the cake, split between the body and the slice.
  const ring = (geo, mat, r, gap, place) => parts.forEach(([to, a, b]) => {
    const n = Math.max(1, Math.round((b - a) * r / gap)), im = new THREE.InstancedMesh(geo, mat, n);
    for (let i = 0; i < n; i++) {
      const ang = a + (i + .5) / n * (b - a), p = place(ang, i, n);
      e.set(p.tilt || 0, ang, 0, 'YXZ'); q.setFromEuler(e);
      m4.compose(v.set(Math.sin(ang) * p.r, p.y, Math.cos(ang) * p.r), q, sc.setScalar(p.s)); im.setMatrixAt(i, m4);
    }
    im.castShadow = im.receiveShadow = true; to.add(im); own.push(im);
  });

  let y0 = 0;
  size.tiers.forEach(([r, h], level) => {
    const last = level === size.tiers.length - 1, bev = .07, prof = [new THREE.Vector2(.0001, y0 + h)];
    for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; prof.push(new THREE.Vector2(r - bev + Math.sin(a) * bev, y0 + h - bev + Math.cos(a) * bev)); }
    prof.push(new THREE.Vector2(r, y0));
    const face = new THREE.Shape(); face.moveTo(0, 0); prof.slice().reverse().forEach(p => face.lineTo(p.x, p.y - y0)); face.lineTo(0, 0);
    for (const [to, a, b] of parts) {
      mesh(keep(new THREE.LatheGeometry(prof.slice().reverse(), Math.ceil((b - a) * 20), a - .003, b - a + .006)), ice, to);
      for (const ang of [a, b]) {
        const g = keep(new THREE.ShapeGeometry(face)), uv = g.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / r, uv.getY(i) / h);
        const cutFace = mesh(g, cut, to); cutFace.rotation.y = ang - Math.PI / 2; cutFace.position.y = y0; inside.push(cutFace);
        // the icing layer seen edge-on, over the sponge
        const rim = new THREE.Shape(), t = .035, k = prof.map(p => [p.x, p.y - y0]);
        rim.moveTo(k[0][0], k[0][1]); k.forEach(p => rim.lineTo(...p)); rim.lineTo(r - t, 0); rim.lineTo(r - t, h - bev); rim.lineTo(r - bev, h - t); rim.lineTo(0, h - t);
        for (const side of [-1, 1]) {
          const edge = mesh(keep(new THREE.ShapeGeometry(rim)), ice, to); edge.rotation.y = ang - Math.PI / 2 + side * .004; edge.position.y = y0; inside.push(edge);
        }
      }
    }
    const big = .105 + r * .035, small = .062 + r * .018;
    ring(swirl, pipe, r - big, big * 1.95, () => ({ r: r - big * 1.0, y: y0 + h - .012, s: big }));
    ring(shell, pipe, r, small * 1.7, () => ({ r: r + small * .25, y: y0 + small * .35, s: small, tilt: .95 }));
    if (h > .6) { // draped piping under the top edge
      const swags = Math.round(r * 8.4), bead = .036;
      ring(shell, pipe, r, bead * 1.25, ang => { const u = (ang * swags / TAU % 1 + 1) % 1; return { r: r + .006, y: y0 + h - .1 - .115 * Math.sin(u * Math.PI), s: bead * (.8 + .5 * Math.sin(u * Math.PI)), tilt: 1.3 }; });
    }
    if (last) { // a cherry on every other swirl
      const cs = big * .74, cr = r - big, cy = y0 + h + big * 1.35;
      parts.forEach(([to, a, b]) => {
        const n = Math.max(1, Math.round((b - a) * cr / (big * 1.95)));
        for (let i = 0; i < n; i += 2) {
          const ang = a + (i + .5) / n * (b - a), g = new THREE.Group();
          g.add(new THREE.Mesh(cherryBall, cherryMat), new THREE.Mesh(stalk, stalkMat));
          g.children.forEach(x => x.castShadow = true);
          g.position.set(Math.sin(ang) * cr, cy, Math.cos(ang) * cr); g.scale.setScalar(cs); g.rotation.set(.12, i * 2.1, .1); to.add(g);
        }
      });
    }
    if (level === 0 && o.m) {
      const span = Math.min(1.62, 1.5 / r), w = span * r, th = w / 4;
      const map = keep(lettering(o.m, col.text));
      const mat = keep(new THREE.MeshPhysicalMaterial({ map, emissive: '#fff', emissiveMap: map, emissiveIntensity: .28, transparent: true, roughness: .4, clearcoat: .5, polygonOffset: true, polygonOffsetFactor: -4, depthWrite: false }));
      const room = h > .6 ? h - .34 : h - .02;
      const label = new THREE.Mesh(keep(new THREE.CylinderGeometry(r + .008, r + .008, th, 48, 1, true, -span / 2, span)), mat);
      label.position.y = y0 + room / 2 + .07; body.add(label);
    }
    y0 += h;
  });

  // cake stand
  const R = size.tiers[0][0] + .3, L = (x, y) => new THREE.Vector2(x, y);
  const stand = mesh(keep(new THREE.LatheGeometry([L(.001, 0), L(R - .03, 0), L(R, .02), L(R + .01, -.03), L(R, -.12), L(R - .03, -.12), L(R - .05, -.05), L(.24, -.07), L(.13, -.16), L(.1, -.36), L(.17, -.5), L(.46, -.58), L(.48, -.62), L(.001, -.62)].reverse(), 96)), keep(new THREE.MeshPhysicalMaterial({ color: col.stand, roughness: .25, clearcoat: .8, clearcoatRoughness: .12, side: THREE.DoubleSide })), root);
  stand.position.y = -.002;
  root.userData = { slice, inside, height: y0, fit: size.fit, free: () => own.forEach(x => x.dispose()) };
  return root;
}

// ---------- showing it ----------
let cake, key = '', open = 0, openTo = 0, spin = -.5, spinTo = 0, drag = 0, fit = 1, fitTo = 1, mid = .4, midTo = .4, pop = 1, raf = 0, last = 0;

function frame(w, h, f, m) {
  camera.aspect = w / h;
  const need = 3.2 * f, narrow = Math.min(1, camera.aspect / 1.02);
  const d = need / 2 / Math.tan(camera.fov * Math.PI / 360) / narrow, up = .36;
  camera.position.set(0, m + Math.sin(up) * d, Math.cos(up) * d); camera.lookAt(0, m, 0); camera.updateProjectionMatrix();
}
function pose(c, o, turn, p = 1) {
  const { slice, inside } = c.userData, a = (A + B) / 2;
  slice.visible = o < .985; inside.forEach(x => x.visible = o > .002);
  slice.position.set(Math.sin(a) * o * 1.1, Math.sin(o * Math.PI) * .16, Math.cos(a) * o * 1.1);
  slice.scale.setScalar(Math.max(.001, 1 - o * o * o));
  c.rotation.y = turn; c.scale.set(1 / Math.sqrt(p), p, 1 / Math.sqrt(p));
}
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return false;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false); return true;
}
function tick(now) {
  raf = 0;
  if (!cake || !canvas.clientWidth) return;
  const dt = Math.min(.05, (now - last) / 1000 || .016), ease = k => calm ? 1 : 1 - Math.exp(-dt * k); last = now;
  open += (openTo - open) * ease(5); spin += (spinTo + drag - spin) * ease(5); fit += (fitTo - fit) * ease(6); mid += (midTo - mid) * ease(6); pop += (1 - pop) * ease(9);
  frame(canvas.clientWidth, canvas.clientHeight, fit, mid);
  pose(cake, open, spin, pop);
  renderer.render(scene, camera);
  const left = Math.abs(openTo - open) + Math.abs(spinTo + drag - spin) + Math.abs(fitTo - fit) + Math.abs(midTo - mid) + Math.abs(1 - pop);
  if (left > .002) wake();
}
function wake() { if (!raf) { if (performance.now() - last > 200) last = performance.now() - 16; raf = requestAnimationFrame(tick); } }

const id = o => [o.s, o.f, o.c, o.m].join('|');
function show(o, wantOpen) {
  const k = id(o);
  if (k !== key) {
    const shape = key.split('|')[0] !== String(o.s);
    if (cake) { scene.remove(cake); cake.userData.free(); }
    cake = build(o); scene.add(cake);
    if (key && shape && !calm) pop = .86;
    if (!key) { fit = cake.userData.fit * 1.12; mid = cake.userData.height / 2 - .2; }
    key = k; fitTo = cake.userData.fit; midTo = cake.userData.height / 2 - .2;
  }
  if (+wantOpen !== openTo) { openTo = +wantOpen; spinTo = wantOpen ? TURN : 0; drag = 0; }
  wake();
}

const shots = {};
function thumb(o) {
  const k = id(o); if (shots[k]) return shots[k];
  const c = build(o), was = cake?.visible, W = 336, H = 252;
  if (cake) cake.visible = false;
  scene.add(c); pose(c, 0, 0);
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  frame(W, H, c.userData.fit * .98, c.userData.height / 2 - .12); renderer.render(scene, camera);
  shots[k] = canvas.toDataURL('image/webp', .85);
  scene.remove(c); c.userData.free(); if (cake) cake.visible = was;
  if (resize()) wake();
  return shots[k];
}

let from = null;
canvas.addEventListener('pointerdown', e => { from = [e.clientX, drag]; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => { if (from) { drag = from[1] + (e.clientX - from[0]) * .011; wake(); } });
for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => from = null);
new ResizeObserver(() => { if (resize()) { if (raf) cancelAnimationFrame(raf); tick(performance.now()); } }).observe(canvas);

await Promise.all([document.fonts.load('40px Pacifico', 'Happy'), document.fonts.load('700 40px "Aref Ruqaa"', 'سعيد')]).catch(() => {});
window.cake3d = { show, thumb };
document.dispatchEvent(new Event('cake3d'));
