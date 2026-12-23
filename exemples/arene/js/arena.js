// Arène Solstice : données des places (pures) puis construction de la scène 3D.
// Unités : mètres, Y vers le haut, la cage à l'origine.
import * as THREE from 'three';

const { sin, cos, tan, atan2, PI, floor, abs, max, min, hypot } = Math;
export const TAN8 = tan(PI / 8), COS8 = cos(PI / 8);

// ---------- Palette ZAHR (valeurs linéaires) ----------
const EMERALD = [0.05, 0.46, 0.245];
const CHAMPAGNE = [0.78, 0.66, 0.36];
const GOLD = [1.0, 0.44, 0.07];
export const FOG = 0x040806;

const clamp01 = x => min(1, max(0, x));
const smoothstep = (a, b, x) => { x = clamp01((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const WHITE = [1, 1, 1];

/** 1 = moitié dorée (x > 0), 0 = moitié émeraude (x < 0). */
export const warmth = (x, z) => smoothstep(-0.32, 0.32, sin(atan2(x, z)));
export function hue(x, z) {
  const t = warmth(x, z);
  return t < 0.5 ? mix3(EMERALD, CHAMPAGNE, t * 2) : mix3(CHAMPAGNE, GOLD, t * 2 - 1);
}

// ---------- Aléatoire stable ----------
export function fnv(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}
export function mulberry32(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Blocs et places ----------
const RINGS = [
  { name: 'Anneau bas', rows: 14, d0: 14, depth: 0.9, y0: 0.9, rise: 0.38, rate: 0.42 },
  { name: 'Anneau haut', rows: 16, d0: 28.6, depth: 0.85, y0: 8.6, rise: 0.55, rate: 0.55 },
];
const SIDES = ['sud', 'sud-est', 'est', 'nord-est', 'nord', 'nord-ouest', 'ouest', 'sud-ouest'];
const GATES = ['S', 'S', 'E', 'E', 'N', 'N', 'O', 'O'];
const PRICES = { 1: [390, 320], 2: [190, 145], 3: [110, 95], 4: [80, 65] };
const PITCH = 0.55;

export function createBlocks() {
  const blocks = [];
  RINGS.forEach((ring, ri) => {
    for (let k = 0; k < 8; k++) for (let h = 0; h < 2; h++) {
      const id = 'B' + String(ri * 16 + k * 2 + h + 1).padStart(2, '0');
      const n = [sin(k * PI / 4), cos(k * PI / 4)], t = [cos(k * PI / 4), -sin(k * PI / 4)];
      const s = h === 0 ? 1 : -1;
      const face = k % 2 === 0;
      const rnd = mulberry32(fnv('solstice-07-' + id));
      const tone = mulberry32(fnv('teinte-' + id));
      const seats = [];
      const c = [0, 0, 0];
      for (let r = 0; r < ring.rows; r++) {
        const df = ring.d0 + r * ring.depth, y = ring.y0 + r * ring.rise;
        const uMax = TAN8 * df - 1.0, span = uMax - 0.7;
        const count = floor(span / PITCH) + 1;
        const pad = (span - (count - 1) * PITCH) / 2;
        const cat = ri === 0 ? (r < 4 ? 1 : 2) : (r < 8 ? 3 : 4);
        for (let i = 0; i < count; i++) {
          // place 1 = la plus à gauche vue de la cage (côté +t)
          const inner = s > 0 ? count - 1 - i : i;
          const u = s * (0.7 + pad + inner * PITCH), d = df + 0.5;
          const x = n[0] * d + t[0] * u, z = n[1] * d + t[1] * u;
          const half = (count - 1) / 2;
          const centrality = 1 - abs(i - half) / half;
          const free = rnd() < ring.rate - (cat === 1 ? 0.12 : 0) - centrality * 0.08;
          seats.push({ index: seats.length, row: r + 1, num: i + 1, count, x, y, z, cat, price: PRICES[cat][face ? 0 : 1], free, booked: false, tone: tone(), hue: hue(x, z) });
          c[0] += x; c[1] += y; c[2] += z;
        }
      }
      const at = (d, u, y) => new THREE.Vector3(n[0] * d + t[0] * u, y, n[1] * d + t[1] * u);
      const dA = ring.d0 + 0.1, dB = ring.d0 + ring.rows * ring.depth - 0.05;
      const yA = ring.y0 + 0.75, yB = ring.y0 + (ring.rows - 1) * ring.rise + 0.85;
      const quad = [at(dA, s * 0.35, yA), at(dA, s * (TAN8 * dA - 0.5), yA), at(dB, s * (TAN8 * dB - 0.5), yB), at(dB, s * 0.35, yB)];
      const center = quad.reduce((a, v) => a.add(v), new THREE.Vector3()).multiplyScalar(0.25);
      blocks.push({
        id, ring: ri, k, h, n, t, face, seats, quad, center,
        ringName: ring.name, facing: face ? 'Face à la cage' : 'En biais', side: SIDES[k], gate: GATES[k],
        centroid: new THREE.Vector3(c[0], c[1], c[2]).divideScalar(seats.length),
        anchor: at(dB - 0.5, s * TAN8 * dB * 0.5, yB + 0.9),
      });
    }
  });
  return blocks;
}

// ---------- Outils géométrie ----------
const basic = (o = {}) => new THREE.MeshBasicMaterial(o);
const rgb = (c, k = 1) => new THREE.Color(c[0] * k, c[1] * k, c[2] * k);

/** Révolution octogonale : 8 pans plats, subdivisés pour que le dégradé d'or et d'émeraude soit fin.
 *  pts : [apothème, y] ; shade : une valeur par point ; white : part de blanc par point. */
function octLathe(pts, shade, white = 0, sub = 8) {
  const pos = [], col = [], idx = [];
  const cols = 8 * sub + 1;
  for (let c = 0; c < cols; c++) {
    const k = min(7, floor(c / sub)), f = (c - k * sub) / sub;
    const a = k * PI / 4, u = (f * 2 - 1) * TAN8;
    const dx = sin(a) + cos(a) * u, dz = cos(a) - sin(a) * u;
    const h = hue(dx, dz);
    pts.forEach(([d, y], i) => {
      pos.push(dx * d, y, dz * d);
      const w = Array.isArray(white) ? white[i] : white, s = Array.isArray(shade) ? shade[i] : shade;
      const m = mix3(h, WHITE, w);
      col.push(m[0] * s, m[1] * s, m[2] * s);
    });
  }
  const P = pts.length;
  for (let c = 0; c < cols - 1; c++) for (let i = 0; i < P - 1; i++) {
    const a = c * P + i, b = a + P;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}

function merge(parts) { // [{geo, color:[r,g,b] | fn(x,y,z)}] -> une géométrie colorée par sommet
  const pos = [], col = [];
  for (const { geo, color } of parts) {
    const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      pos.push(x, y, z);
      col.push(...(typeof color === 'function' ? color(x, y, z) : color));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

function dots(points, size, color, seg = 10) { // petites sphères lumineuses instanciées
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(size, seg, 8), basic({ color }), points.length);
  const M = new THREE.Matrix4();
  points.forEach((p, i) => m.setMatrixAt(i, M.makeTranslation(p[0], p[1], p[2])));
  return m;
}

/** Goutte du logo ZAHR (tracé exact de l'emblème), pointe vers le centre ; inset > 0 la rétrécit. */
const HALF = atan2(24.28, 37.15);
export const GARDEN = 1.5; // échelle des gouttes au sol
export function petalPath(P, s, inset = 0) {
  const r = 29 - inset, cy = 61, tip = 8 + inset / sin(HALF);
  P.moveTo(0, tip * s);
  P.lineTo(cos(HALF) * r * s, (cy - sin(HALF) * r) * s);
  P.absarc(0, cy * s, r * s, -HALF, PI + HALF, false);
  P.lineTo(0, tip * s);
  return P;
}

// ---------- La scène ----------
export function buildArena(scene, blocks) {
  scene.background = new THREE.Color(FOG);
  scene.fog = new THREE.Fog(FOG, 260, 700);
  const add = (geo, mat) => { const m = new THREE.Mesh(geo, mat); scene.add(m); return m; };
  const vc = (o = {}) => basic({ vertexColors: true, side: THREE.DoubleSide, forceSinglePass: true, ...o });

  const bowlMat = vc();
  // Cuvette
  {
    const p = [], sh = [], wh = [];
    const seg = (a, b, s, w = 0, s2 = s) => { p.push(a, b); sh.push(s, s2); wh.push(w, w); };
    seg([14, 0], [14, 0.7], 0.11);
    let y = 0.7;
    const rows = R => { for (let r = 0; r < R.rows; r++) {
      const d = R.d0 + r * R.depth, ty = R.y0 + r * R.rise;
      seg([d, y], [d, ty], 0.16); seg([d, ty], [d + R.depth, ty], 0.075); y = ty;
    } };
    rows(RINGS[0]);
    seg([26.6, y], [28.6, y], 0.05);
    seg([28.6, y], [28.6, 8.6], 0.2); y = 8.6;
    rows(RINGS[1]);
    seg([42.2, y], [42.2, 19.2], 0.11);
    seg([42.2, 19.2], [43.3, 19.2], 0.16, 0.4);
    seg([43.3, 19.2], [43.4, 0], 0.04, 0.12, 0.012);
    add(octLathe(p, sh, wh), bowlMat);
  }
  // Sol autour de la cage : halo doux
  {
    const g = octLathe([[0.01, 0.01], [5, 0.01], [9, 0.01], [14, 0.01]], [0.1, 0.1, 0.045, 0.03], [0.55, 0.55, 0.3, 0.1]);
    add(g, vc());
  }
  // Rubans LED
  const band = (d, a, b, k, w) => add(octLathe([[d, a], [d, b]], k, w), vc());
  band(13.96, 0.35, 0.65, 2.0, 0);
  band(28.54, 8.1, 8.38, 1.9, 0.15);
  band(42.14, 18.75, 19.0, 1.3, 0.2);
  band(43.5, 16.6, 16.85, 0.9, 0.75);

  // Lignes d'escalier (32)
  {
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.22, 1), basic(), 32);
    const o = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0);
    let i = 0;
    RINGS.forEach(R => { for (let j = 0; j < 16; j++) {
      const corner = j % 2 === 1, a = j * PI / 8, q = corner ? 1 / COS8 : 1;
      const dA = R.d0 * q, dB = (R.d0 + (R.rows - 1) * R.depth + 0.6) * q;
      const A = new THREE.Vector3(sin(a) * dA, R.y0 + 0.2, cos(a) * dA);
      const B = new THREE.Vector3(sin(a) * dB, R.y0 + (R.rows - 1) * R.rise + 0.28, cos(a) * dB);
      o.position.copy(A).add(B).multiplyScalar(0.5);
      o.up.copy(up); o.lookAt(B); o.scale.set(1, 1, A.distanceTo(B)); o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i++, rgb(mix3(hue(sin(a), cos(a)), WHITE, 0.35), corner ? 0.95 : 0.6));
    } });
    scene.add(m);
  }

  // Sièges : un InstancedMesh par bloc
  const chair = (() => {
    const seat = new THREE.BoxGeometry(0.44, 0.07, 0.36); seat.translate(0, 0.34, 0);
    const back = new THREE.BoxGeometry(0.44, 0.46, 0.06); back.rotateX(0.16); back.translate(0, 0.6, 0.2);
    const shade = zMid => (x, y, z) => { let s = 0.38 + 0.62 * clamp01((y - 0.36) / 0.45); if (z > zMid) s *= 0.5; return [s, s, s]; };
    return merge([{ geo: seat, color: shade(9) }, { geo: back, color: (x, y, z) => shade(0.2 + (y - 0.6) * 0.161)(x, y, z) }]);
  })();
  const hitMeshes = [];
  for (const b of blocks) {
    const m = new THREE.InstancedMesh(chair, basic({ vertexColors: true }), b.seats.length);
    const M = new THREE.Matrix4().makeRotationY(b.k * PI / 4);
    b.seats.forEach((s, i) => { M.setPosition(s.x, s.y, s.z); m.setMatrixAt(i, M); m.setColorAt(i, new THREE.Color(0, 0, 0)); });
    m.computeBoundingSphere(); m.userData.block = b;
    scene.add(m); b.mesh = m;

    const q = new THREE.BufferGeometry().setFromPoints([b.quad[0], b.quad[1], b.quad[2], b.quad[0], b.quad[2], b.quad[3]]);
    const hit = new THREE.Mesh(q, basic({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: false }));
    hit.userData.block = b; b.hit = hit; hitMeshes.push(hit); scene.add(hit);
  }

  // Cage
  {
    add(octLathe([[0.01, 1], [4.9, 1], [4.9, 0]], 0.012, 1), vc());
    // tapis crème marqué de l'emblème à quatre gouttes
    const cv = document.createElement('canvas'); cv.width = cv.height = 1024;
    const g = cv.getContext('2d');
    g.fillStyle = '#efeadb'; g.fillRect(0, 0, 1024, 1024);
    g.translate(512, 512);
    for (let i = 0; i < 4; i++) {
      g.beginPath(); g.moveTo(0, -8 * 3.6); g.lineTo(cos(HALF) * 29 * 3.6, -(61 - sin(HALF) * 29) * 3.6);
      g.arc(0, -61 * 3.6, 29 * 3.6, HALF, PI - HALF, true); g.closePath();
      g.fillStyle = 'rgba(184,138,60,.16)'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#a87a30'; g.stroke();
      g.rotate(PI / 2);
    }
    g.lineWidth = 7; g.strokeStyle = '#b88a3c';
    g.beginPath(); for (let i = 0; i < 8; i++) { const a = PI / 8 + i * PI / 4; g.lineTo(cos(a) * 478, sin(a) * 478); } g.closePath(); g.stroke();
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const mat = new THREE.CircleGeometry(4.75 / COS8, 8, PI / 8); mat.rotateX(-PI / 2); mat.translate(0, 1.02, 0);
    add(mat, basic({ map: tex, color: new THREE.Color(0.95, 0.93, 0.87) }));

    const ring = (d, a, b, c, o) => { const m = add(octLathe([[d, a], [d, b]], 1, 1, 1), basic({ color: rgb(c), side: THREE.DoubleSide, forceSinglePass: true, ...o })); return m; };
    ring(4.72, 1.05, 2.85, [0.35, 0.36, 0.33], { transparent: true, opacity: 0.28, depthWrite: false });
    ring(4.74, 2.82, 2.98, [2.2, 2.05, 1.6]);
    ring(4.95, 0.86, 0.97, [1.15, 0.9, 0.42]);
    const posts = [];
    for (let i = 0; i < 8; i++) {
      const a = PI / 8 + i * PI / 4, c = new THREE.CylinderGeometry(0.13, 0.13, 2.05, 8);
      c.translate(sin(a) * 4.76 / COS8, 2.0, cos(a) * 4.76 / COS8); posts.push({ geo: c, color: [0.01, 0.012, 0.011] });
    }
    add(merge(posts), vc());
    [[0.75, 0.3, [1.5, 0.72, 0.16]], [-0.75, -0.3, [0.2, 1.05, 0.6]]].forEach(([x, z, c]) => {
      const f = new THREE.CapsuleGeometry(0.24, 1.1, 4, 10); f.translate(x, 1.85, z); add(f, basic({ color: rgb(c) }));
    });
  }

  // Couronne de projecteurs
  const rig = new THREE.Group(); rig.position.y = 21; scene.add(rig);
  const beamMat = basic({ vertexColors: true, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: false });
  {
    const dark = vc();
    rig.add(new THREE.Mesh(octLathe([[6.8, -0.3], [7.3, -0.3], [7.3, 0.3], [6.8, 0.3], [6.8, -0.3]], 0.025, 1, 1), dark));
    const bulbs = [];
    for (let i = 0; i < 40; i++) {
      const k = floor(i / 5), a = k * PI / 4, u = ((i % 5 + 0.5) / 5 * 2 - 1) * TAN8 * 7.05;
      bulbs.push([sin(a) * 7.05 + cos(a) * u, -0.42, cos(a) * 7.05 - sin(a) * u]);
    }
    rig.add(dots(bulbs, 0.16, new THREE.Color(4, 3.8, 3.2)));
    const parts = [{ geo: new THREE.CylinderGeometry(1.5, 1.2, 1.1, 8), color: [0.02, 0.024, 0.021] }];
    for (let i = 0; i < 4; i++) { const g = new THREE.BoxGeometry(5.8, 0.18, 0.18); g.translate(4.1, 0.1, 0); g.rotateY(i * PI / 2 + PI / 8); parts.push({ geo: g, color: [0.03, 0.034, 0.03] }); }
    rig.add(new THREE.Mesh(merge(parts), dark));
    const disc = new THREE.CircleGeometry(0.95, 24); disc.rotateX(PI / 2); disc.translate(0, -0.58, 0);
    rig.add(new THREE.Mesh(disc, basic({ color: new THREE.Color(2.4, 2.25, 1.8) })));
    for (let i = 0; i < 8; i++) {
      const g = new THREE.CylinderGeometry(0.25, 2.2, 20, 20, 1, true); g.translate(0, -10, 0);
      const p = g.attributes.position, c = [];
      for (let j = 0; j < p.count; j++) { const v = p.getY(j) > -1 ? 1 : 0.08; c.push(v, v * 0.94, v * 0.78); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
      const m = new THREE.Mesh(g, beamMat), a = PI / 8 + i * PI / 4;
      const from = new THREE.Vector3(sin(a) * 7, -0.4, cos(a) * 7), to = new THREE.Vector3(sin(a) * 1.3, -20, cos(a) * 1.3);
      m.position.copy(from);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), to.sub(from).normalize());
      rig.add(m);
    }
  }

  // Extérieur
  {
    // socle et pelouse sauge
    const box = new THREE.BoxGeometry(104, 1.4, 104); box.translate(0, -0.78, 0); add(box, basic({ color: 0x060b08 }));
    const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d');
    const gr = g.createRadialGradient(256, 256, 190, 256, 256, 362);
    gr.addColorStop(0, '#7dbb95'); gr.addColorStop(0.5, '#3f7f5e'); gr.addColorStop(1, '#14301f');
    g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    const r = mulberry32(7); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${r() > .5 ? '255,255,220' : '0,20,10'},${r() * .07})`; g.fillRect(r() * 512, r() * 512, 2, 2); }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const lawn = new THREE.PlaneGeometry(104, 104); lawn.rotateX(-PI / 2); lawn.translate(0, -0.05, 0);
    add(lawn, basic({ map: tex, color: 0x5d6e5f }));
    const bars = [-1, 1].flatMap(s => { const h = new THREE.BoxGeometry(104, 0.12, 0.2); h.translate(0, 0, s * 51.9); const v = new THREE.BoxGeometry(0.2, 0.12, 104); v.translate(s * 51.9, 0, 0); return [h, v]; });
    add(merge(bars.map(geo => ({ geo, color: [0.5, 0.46, 0.32] }))), vc());
    // parvis
    add(octLathe([[43.4, 0.06], [49.5, 0.06], [49.5, -0.1]], [0.05, 0.035, 0.03], 0.75), vc());
    add(octLathe([[49.2, 0.1], [49.5, 0.1]], 1, 1, 1), basic({ color: new THREE.Color(1.25, 0.76, 0.28), side: THREE.DoubleSide, forceSinglePass: true }));
    // mâts
    const mast = [], caps = [];
    for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, x = sin(a) * 60, z = cos(a) * 60; const c = new THREE.CylinderGeometry(0.35, 0.6, 14, 8); c.translate(x, 7, z); mast.push({ geo: c, color: [0.02, 0.026, 0.022] }); caps.push([x, 14.4, z]); }
    add(merge(mast), vc()); scene.add(dots(caps, 0.85, new THREE.Color(3, 2.6, 1.8), 14));
    // allées lumineuses
    const circle = (n, r) => Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * PI * 2; return [sin(a) * r, -0.9, cos(a) * r]; });
    const warm = new THREE.Color(2.3, 1.35, 0.55);
    scene.add(dots(circle(72, 62), 0.34, warm)); scene.add(dots(circle(48, 75), 0.4, warm));
    // sol
    const gnd = new THREE.CircleGeometry(900, 48); gnd.rotateX(-PI / 2); gnd.translate(0, -1.6, 0); add(gnd, basic({ color: 0x050a07 }));

    // SIGNATURE : les quatre gouttes de l'emblème ZAHR en jardins cernés d'or, l'arène au centre
    const S = GARDEN, inPetal = (x, z) => { for (const [a, b] of [[x, z], [x, -z], [z, x], [z, -x]]) if (hypot(a, b - 61 * S) < 29 * S + 3 || (b > 0 && b < 61 * S && abs(a) < b * 0.65 + 3)) return true; return false; };
    for (let i = 0; i < 4; i++) {
      const fill = new THREE.ShapeGeometry(petalPath(new THREE.Shape(), S), 48);
      const p = fill.attributes.position, c = [];
      for (let j = 0; j < p.count; j++) { const e = smoothstep(40, 135, p.getY(j)); const b = 0.35 + 0.65 * e; c.push(0.012 * b, 0.05 * b, 0.03 * b); }
      fill.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
      const line = petalPath(new THREE.Shape(), S); line.holes.push(petalPath(new THREE.Path(), S, 0.3));
      const lg = new THREE.ShapeGeometry(line, 64);
      const line2 = petalPath(new THREE.Shape(), S, 3.2); line2.holes.push(petalPath(new THREE.Path(), S, 3.4));
      const lg2 = new THREE.ShapeGeometry(line2, 64);
      [[fill, vc(), -1.45], [lg, basic({ color: new THREE.Color(1.15, 0.66, 0.2), side: THREE.DoubleSide, forceSinglePass: true }), -1.3], [lg2, basic({ color: new THREE.Color(0.07, 0.19, 0.12), side: THREE.DoubleSide, forceSinglePass: true }), -1.3]].forEach(([geo, mat, y]) => {
        geo.rotateX(-PI / 2); geo.rotateY(i * PI / 2); geo.translate(0, y, 0); add(geo, mat); mat.userData.garden = true;
      });
    }

    // parking au nord-ouest, entre deux gouttes
    const rc = mulberry32(fnv('parking')), tail = [], head = [];
    for (let row = 0; row < 4; row++) for (let i = 0; i < 5; i++) {
      if (rc() < 0.3) continue;
      const x = -88 - row * 7, z = -52 - i * 5.2, L = rc() < 0.6 ? tail : head;
      L.push([x, -1, z - 0.7], [x, -1, z + 0.7]);
    }
    scene.add(dots(tail, 0.2, new THREE.Color(2.2, 0.12, 0.06), 6)); scene.add(dots(head, 0.22, new THREE.Color(2, 1.9, 1.6), 6));
    // arbres
    const rt = mulberry32(fnv('arbres')), trees = [];
    while (trees.length < 46) { const a = rt() * PI * 2, r = 84 + rt() * 80, x = sin(a) * r, z = cos(a) * r; if (!inPetal(x, z) && !(x < -82 && x > -122 && z < -50 && z > -106)) trees.push([x, 0.6, z]); }
    scene.add(dots(trees, 2.5, new THREE.Color(0.007, 0.022, 0.013), 12));
  }

  // Allumage : intensité générale et intensité des jardins (utilisées par l'ouverture)
  const seatMats = new Set(blocks.flatMap(b => [b.mesh.material, b.hit.material])), lit = new Set();
  scene.traverse(o => { if (o.material && !seatMats.has(o.material)) lit.add(o.material); });
  const base = [...lit].map(m => [m, m.color.clone()]);
  const api = { rig, beamMat, bowlMat, hitMeshes, power: 1,
    setPower(p, garden) { api.power = p; for (const [m, c] of base) m.color.copy(c).multiplyScalar(m.userData.garden ? garden : p); } };
  return api;
}

// ---------- Couleurs des sièges selon l'état ----------
const col = new THREE.Color();
export function seatColor(s, mode, hot, dim = 1) {
  const h = s.hue, v = 0.85 + 0.3 * s.tone, open = s.free && !s.booked;
  if (mode === 'hover') { const k = 1.1 * (open ? 1 : 0.7), m = mix3(h, WHITE, 0.5); return col.setRGB(m[0] * k, m[1] * k, m[2] * k); }
  if (mode === 'active') {
    if (hot) return col.setRGB(1.9, 1.85, 2.0);
    if (s.booked) return col.setRGB(2.0, 1.35, 0.35);
    if (open) { const k = 0.88 + 0.24 * s.tone; return col.setRGB(0.12 * k, 1.05 * k, 0.38 * k); }
    return col.setRGB(h[0] * 0.16, h[1] * 0.16, h[2] * 0.16);
  }
  if (s.booked) return col.setRGB(2.0 * dim, 1.35 * dim, 0.35 * dim);
  const k = v * (open ? 0.36 : 0.26) * dim;
  return col.setRGB(h[0] * k, h[1] * k, h[2] * k);
}
export function paintBlock(b, mode, hotSeat = null, dim = 1) {
  if (!b.mesh) return;
  b.seats.forEach((s, i) => b.mesh.setColorAt(i, seatColor(s, mode, s === hotSeat, dim)));
  b.mesh.instanceColor.needsUpdate = true;
}
