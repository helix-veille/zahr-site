// Ouverture : l'emblème ZAHR en or s'assemble dans le ciel, tombe, et devient les jardins autour de l'arène.
import * as THREE from 'three';
import { petalPath, GARDEN } from './arena.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const outCubic = x => 1 - (1 - x) ** 3;
const outBack = x => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
const inOut = x => x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;

/** Matcap « or poli » dessiné au canvas : aucun éclairage ni image à charger. */
export function goldMatcap() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#1a1006'; g.fillRect(0, 0, 256, 256);
  let r = g.createRadialGradient(104, 84, 6, 128, 128, 128);
  [[0, '#fff8df'], [.16, '#f7dc98'], [.4, '#d2a046'], [.66, '#7f531a'], [.86, '#38230b'], [1, '#c99a4a']].forEach(s => r.addColorStop(...s));
  g.fillStyle = r; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
  g.globalCompositeOperation = 'source-atop';
  // horizon sombre et reflet émeraude, comme un métal dans la nuit de l'arène
  r = g.createLinearGradient(0, 118, 0, 176); r.addColorStop(0, 'rgba(30,16,4,0)'); r.addColorStop(.45, 'rgba(30,16,4,.62)'); r.addColorStop(1, 'rgba(30,16,4,0)');
  g.fillStyle = r; g.fillRect(0, 110, 256, 80);
  r = g.createRadialGradient(150, 226, 2, 150, 226, 84); r.addColorStop(0, 'rgba(120,235,175,.6)'); r.addColorStop(1, 'rgba(120,235,175,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function goldPetalGeometry() {
  const g = new THREE.ExtrudeGeometry(petalPath(new THREE.Shape(), 1, 3), { depth: 8, bevelEnabled: true, bevelThickness: 4, bevelSize: 3, bevelSegments: 6, curveSegments: 40 });
  g.translate(0, 0, -4); return g;
}

export const LAND = 4.2, END = 6.6;

export function createIntro(scene, arena, blocks, height, tall) {
  const root = new THREE.Group(), petals = [], y0 = height - 150, s0 = tall ? 0.235 : 0.31;
  const mat = new THREE.MeshMatcapMaterial({ matcap: goldMatcap(), fog: false, transparent: true });
  const geo = goldPetalGeometry();
  for (let i = 0; i < 4; i++) {
    const pivot = new THREE.Group(), m = new THREE.Mesh(geo, mat);
    pivot.rotation.z = -i * Math.PI / 2; pivot.add(m); root.add(pivot); petals.push(m);
  }
  root.rotation.order = 'YXZ'; scene.add(root);

  const veil = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshBasicMaterial({ color: 0x020403, transparent: true, fog: false }));
  veil.rotation.x = -Math.PI / 2; veil.position.y = y0 - 80; scene.add(veil);
  const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.0, 0.36), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide, forceSinglePass: true });
  const rg = new THREE.RingGeometry(0.965, 1, 8, 1, Math.PI / 8); rg.rotateX(-Math.PI / 2);
  const rings = [0, 1].map(() => { const r = new THREE.Mesh(rg, ringMat.clone()); r.position.y = 20; r.visible = false; scene.add(r); return r; });
  let pulse = 0;

  return {
    get pulse() { return pulse; },
    update(t) {
      pulse = 0;
      petals.forEach((m, i) => {
        const a = 0.25 + i * 0.24, k = span(t, a, a + 0.95), e = outBack(k), f = outCubic(k);
        // chaque goutte passe tout près de la caméra puis se plante à sa place
        m.position.set((1 - f) * (i % 2 ? 90 : -90), (1 - e) * 210, (1 - f) * 330);
        m.rotation.set((1 - f) * -4.2, (1 - f) * (i % 2 ? 5 : -5), (1 - f) * 2.4);
        m.visible = k > 0;
        pulse = Math.max(pulse, 0.55 * Math.sin(Math.PI * span(t, a + 0.62, a + 1.05)));
      });
      const turn = inOut(span(t, 1.75, 3.15)), fall = span(t, 3.25, LAND) ** 2.6;
      const s = s0 + (GARDEN - s0) * fall;
      root.scale.set(s, s, s * (1 - 0.9 * fall));
      root.position.set(0, y0 + (0.2 - y0) * fall, (tall ? -8 : -11) * (1 - fall));
      const sway = (1 - span(t, 3.1, 3.5));
      root.rotation.set(-Math.PI / 2 + 0.34 * Math.sin(t * 1.5 + 0.6) * sway, 0, 0);
      root.children.forEach((p, i) => { p.rotation.z = -i * Math.PI / 2; });
      root.rotateY(turn * Math.PI * 2 + 0.3 * Math.sin(t * 1.1) * sway);
      veil.material.opacity = 1 - span(t, 3.3, LAND - 0.1); veil.visible = veil.material.opacity > 0;
      mat.opacity = 1 - span(t, LAND, LAND + 0.55); root.visible = mat.opacity > 0;

      // impact : onde octogonale, jardins incandescents, puis l'arène s'allume bloc par bloc
      const hit = t - LAND;
      rings.forEach((r, i) => { const k = span(hit, i * 0.16, 1.25 + i * 0.2); r.visible = k > 0 && k < 1; r.scale.setScalar(20 + 240 * outCubic(k)); r.material.opacity = (1 - k) ** 1.5; });
      if (hit > 0) pulse = Math.max(pulse, 0.9 * Math.exp(-hit * 3.2));
      arena.setPower(hit < 0 ? 0.03 : 0.03 + 0.97 * outCubic(span(hit, 0.15, 1.5)), hit < 0 ? 0 : 1 + 3.2 * Math.exp(-hit * 2.6));
      for (const b of blocks) {
        const ang = ((b.k * 2 + (1 - b.h)) / 16 + 0.5) % 1, d = 0.2 + Math.abs(ang - 0.5) * 2 * 0.9 + b.ring * 0.22, k = span(hit, d, d + 0.35);
        b.mesh.material.color.setScalar(k ? k + 1.6 * Math.sin(Math.PI * k) : 0.02);
      }
    },
    dispose() {
      arena.setPower(1, 1); blocks.forEach(b => b.mesh.material.color.setScalar(1));
      [root, veil, ...rings].forEach(o => scene.remove(o)); geo.dispose(); mat.matcap.dispose(); mat.dispose();
    },
  };
}
