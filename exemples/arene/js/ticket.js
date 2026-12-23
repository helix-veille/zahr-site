// Le billet : séquence 3D de « forge » (gouttes d'or, éclat, feuilles d'or) et carte à deux faces qui suit le pointeur.
import * as THREE from 'three';
import { TAN8 } from './arena.js';
import { goldMatcap, goldPetalGeometry } from './intro.js';

const $ = s => document.querySelector(s);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const outCubic = x => 1 - (1 - x) ** 3, outQuint = x => 1 - (1 - x) ** 5;
const BURST = 1.2, FACE = 2.75, OFF = 4.4;

// ---------- Décors dessinés ----------
const oct = (r, rot = 0) => Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + i * Math.PI / 4 + rot; return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`; }).join(' ');
function drawOrnaments(blocks) {
  let g = ''; for (let i = 0; i < 30; i++) g += `<polygon points="${oct(26 + i * 5.6, i * 0.052)}"/>`;
  document.querySelectorAll('.guilloche').forEach(s => { s.innerHTML = g; });
  let m = '';
  for (const b of blocks) {
    const s = b.h ? -1 : 1, [d0, d1] = b.ring ? [29.5, 42] : [15, 26.5];
    const p = [[d0, 0.7], [d0, TAN8 * d0 - 0.7], [d1, TAN8 * d1 - 0.7], [d1, 0.7]].map(([d, u]) => `${(b.n[0] * d + b.t[0] * u * s).toFixed(1)},${(b.n[1] * d + b.t[1] * u * s).toFixed(1)}`);
    m += `<polygon data-b="${b.id}" points="${p.join(' ')}"/>`;
  }
  $('#map').innerHTML = `${m}<polygon class="cage" points="${oct(6)}"/><line id="map-l"/><circle id="map-s" r="1.5"/>`;
}
export function mapSeat(b, s) {
  $('#map .on')?.classList.remove('on'); $(`#map [data-b="${b.id}"]`).classList.add('on');
  const c = $('#map-s'), l = $('#map-l'); c.setAttribute('cx', s.x); c.setAttribute('cy', s.z);
  l.setAttribute('x1', s.x); l.setAttribute('y1', s.z); l.setAttribute('x2', 0); l.setAttribute('y2', 0);
}

export function createTicket(blocks, { gl, reduced }) {
  drawOrnaments(blocks);
  const layer = $('#ticket'), card = $('.card'), front = $('.front'), back = $('.back'), shadow = $('.t-shadow'), sheens = document.querySelectorAll('.sheen');
  let foil = 50;
  let landed = null, fx = null, raf = 0, last = 0, t = 0, full = false, side = 0, rot = 0;
  const aim = { x: 0, y: 0 }, tilt = { x: 0, y: 0 };

  // ---------- Couche WebGL transparente, 1 unité = 1 px ----------
  function warm() {
    if (fx || !gl || reduced.matches) return;
    let r; try { r = new THREE.WebGLRenderer({ alpha: true, antialias: true, canvas: $('#fx') }); } catch { return; }
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, 10, 6000), matcap = goldMatcap();
    const root = new THREE.Group(); scene.add(root);
    const pm = new THREE.MeshMatcapMaterial({ matcap }), pg = goldPetalGeometry(), petals = [];
    for (let i = 0; i < 4; i++) { const p = new THREE.Group(), m = new THREE.Mesh(pg, pm); p.rotation.z = -i * Math.PI / 2; p.add(m); root.add(p); petals.push(m); }
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, '#fff'); gr.addColorStop(.18, 'rgba(255,240,200,.75)'); gr.addColorStop(.5, 'rgba(255,205,120,.18)'); gr.addColorStop(1, 'rgba(255,190,90,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const glow = new THREE.CanvasTexture(c); glow.colorSpace = THREE.SRGBColorSpace;
    const add = o => ({ transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, depthWrite: false, depthTest: false, ...o });
    const flash = new THREE.Sprite(new THREE.SpriteMaterial(add({ map: glow, color: 0xffe6ae }))); scene.add(flash);
    const beam = new THREE.Sprite(new THREE.SpriteMaterial(add({ map: glow, color: 0xffd98a }))); scene.add(beam);
    const rg = new THREE.RingGeometry(.97, 1, 8, 1, Math.PI / 8), ring = new THREE.Mesh(rg, new THREE.MeshBasicMaterial(add({ color: 0xffd084 }))); scene.add(ring);
    // feuilles d'or
    const NF = 150, flakes = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshMatcapMaterial({ matcap, side: THREE.DoubleSide, forceSinglePass: true }), NF); flakes.frustumCulled = false; scene.add(flakes);
    // étincelles
    const NS = 420, sp = new Float32Array(NS * 3), sc = new Float32Array(NS * 3), sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3));
    const sparks = new THREE.Points(sg, new THREE.PointsMaterial(add({ map: glow, size: 22, vertexColors: true }))); sparks.frustumCulled = false; scene.add(sparks);
    fx = { r, scene, cam, root, petals, flash, beam, ring, flakes, sparks, sp, sc, F: [], P: Array.from({ length: NS }, () => ({ life: 0 })), next: 0, o: new THREE.Object3D(), w: new THREE.Vector3() };
    size(); r.compile(scene, cam); r.render(scene, cam); r.clear(); // textures envoyées à la carte avant le clic
  }
  function size() {
    if (!fx) return; const W = innerWidth, H = innerHeight;
    fx.r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6)); fx.r.setSize(W, H, false);
    fx.cam.aspect = W / H; fx.cam.position.z = H / 2 / Math.tan(35 * Math.PI / 360); fx.cam.updateProjectionMatrix();
  }
  addEventListener('resize', size);
  const rnd = (a, b) => a + Math.random() * (b - a);
  function spark(x, y, z, v, life) {
    const p = fx.P[fx.next = (fx.next + 1) % fx.P.length], a = rnd(0, 6.283), e = rnd(-1, 1), k = rnd(.15, 1) * v, q = Math.sqrt(1 - e * e);
    Object.assign(p, { x, y, z, vx: Math.cos(a) * q * k, vy: Math.sin(a) * q * k, vz: e * k * .6, life, max: life });
  }
  function drawFx(dt) {
    const { root, petals, flash, beam, ring, flakes, o, w, cam } = fx, W = innerWidth, H = innerHeight;
    const rc = $('.wrap').getBoundingClientRect(), ch = card.offsetHeight;
    const cx = rc.left + rc.width / 2 - W / 2, cy = H / 2 - Math.min(rc.top + ch / 2, H * .55), S = Math.min(1.7, W / 300, H / 420);
    // 1. les quatre gouttes arrivent en spirale, se verrouillent, tournent de plus en plus vite
    const live = t < BURST + .5, spin = span(t, .7, BURST) ** 2, out = span(t, BURST, BURST + .5);
    root.visible = live; root.position.set(cx, cy, 0);
    root.rotation.set(.35 * Math.sin(t * 3), spin * Math.PI * 3, -spin * Math.PI * 1.5);
    root.scale.setScalar(S * (1 - .28 * Math.sin(spin * Math.PI / 2)) * (1 + out * 1.4));
    petals.forEach((m, i) => {
      const k = span(t, i * .06, .72 + i * .06), e = outCubic(k), q = 1 - e;
      m.position.set(Math.sin(q * 3.4) * 420 * q ** .6, q * 640 + out * 420, q * 460 + out * 300);
      m.rotation.set(q * 6 + out * 5, q * 5, q * 3 + out * 3); m.scale.setScalar(Math.max(.001, 1 - out));
      if (live && k < 1 && k > .02) { m.updateWorldMatrix(true, false); w.set(0, 50, 0).applyMatrix4(m.matrixWorld); for (let j = 0; j < 2; j++) spark(w.x, w.y, w.z, 90, rnd(.35, .8)); }
    });
    // 2. l'éclat
    const h = t - BURST;
    if (h >= 0 && !fx.fired) {
      fx.fired = true; for (let i = 0; i < 230; i++) spark(cx, cy, 0, 1150, rnd(.5, 1.5));
      fx.F = Array.from({ length: flakes.count }, () => { const a = rnd(0, 6.283), v = rnd(200, 1150); return { x: cx, y: cy, z: rnd(-60, 160), vx: Math.cos(a) * v * 1.15, vy: Math.sin(a) * v + 220, vz: rnd(-200, 420), a: rnd(0, 6), b: rnd(0, 6), va: rnd(-9, 9), vb: rnd(-9, 9), s: rnd(5, 15), r: rnd(.35, 1), max: rnd(1.7, 3.1) }; });
    }
    const pre = span(t, .75, BURST), fl = h < 0 ? pre * .5 : Math.exp(-h * 4.2);
    flash.position.set(cx, cy, 60); flash.scale.setScalar(h < 0 ? 120 + 320 * pre : 700 + 1500 * outCubic(span(h, 0, .6))); flash.material.opacity = fl; flash.visible = fl > .01;
    beam.position.copy(flash.position); beam.scale.set(W * 2.2 * outCubic(span(h, -.05, .35)) + 1, 26, 1); beam.material.opacity = h < -.05 ? 0 : Math.exp(-Math.max(0, h) * 3);
    const rk = span(h, 0, .95); ring.visible = rk > 0 && rk < 1; ring.position.set(cx, cy, 0); ring.scale.setScalar(80 + 900 * outCubic(rk)); ring.material.opacity = (1 - rk) ** 2 * .8;
    // 3. feuilles d'or qui retombent
    const drag = Math.exp(-2.3 * dt);
    flakes.visible = h >= 0;
    fx.F.forEach((f, i) => {
      f.vx *= drag; f.vz *= drag; f.vy = f.vy * drag - 330 * dt; f.x += f.vx * dt + Math.sin(t * 3 + f.a) * .5; f.y += f.vy * dt; f.z += f.vz * dt; f.a += f.va * dt; f.b += f.vb * dt;
      o.position.set(f.x, f.y, f.z); o.rotation.set(f.a, f.b, f.a * .5); const k = f.s * (1 - span(h, f.max - .5, f.max)); o.scale.set(Math.max(k, .001), Math.max(k * f.r, .001), 1); o.updateMatrix(); flakes.setMatrixAt(i, o.matrix);
    });
    flakes.instanceMatrix.needsUpdate = true;
    fx.P.forEach((p, i) => {
      if (p.life > 0) { p.life -= dt; const d = Math.exp(-2.6 * dt); p.vx *= d; p.vy = p.vy * d - 120 * dt; p.vz *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
      const k = p.life > 0 ? (p.life / p.max) ** 1.4 : 0; fx.sp.set([p.x || 0, p.y || 0, p.z || 0], i * 3); fx.sc.set([k, k * .78, k * .42], i * 3);
    });
    fx.sparks.geometry.attributes.position.needsUpdate = fx.sparks.geometry.attributes.color.needsUpdate = true;
    fx.r.render(fx.scene, cam);
  }

  // ---------- La carte ----------
  function setCard(rx, ry, z, s) {
    card.style.visibility = s < .01 ? 'hidden' : '';
    card.style.transform = `translateZ(${z.toFixed(1)}px) scale(${s.toFixed(4)}) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    const a = Math.abs(Math.cos(ry * Math.PI / 180));
    shadow.style.transform = `scale(${(s * Math.max(.08, a)).toFixed(3)},${s.toFixed(3)})`; shadow.style.opacity = clamp(s * s);
    // le reflet suit l'inclinaison réelle de la carte
    const f = 50 + Math.sin((ry - side * 180) * Math.PI / 180) * 190 + rx * 1.5;
    sheens.forEach(s => { s.style.transform = `translateX(${((50 - f) * .9).toFixed(2)}%)`; }); // déplacé par le compositeur, sans repeindre
    if (Math.abs(f - foil) > 4) { foil = f; card.style.setProperty('--foil', f.toFixed(0) + '%'); }
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; t += dt;
    const start = full ? BURST - .04 : 0, k = span(t, start, full ? FACE : 1.1), e = outQuint(k);
    if (k >= 1 && layer.classList.contains('anim')) { layer.classList.remove('anim'); layer.classList.add('set'); if (landed) landed(); landed = null; }
    const K = 1 - Math.exp(-7 * dt); tilt.x += (aim.x - tilt.x) * K; tilt.y += (aim.y - tilt.y) * K; rot += (side * 180 - rot) * (1 - Math.exp(-6 * dt));
    const calm = span(t, FACE - .6, FACE + .6), turns = full ? 900 : 360;
    setCard((1 - e) * 38 + tilt.y + 1.1 * Math.sin(t * .9) * calm, -(1 - e) * turns + rot + tilt.x + 2.2 * Math.sin(t * .7) * calm, (1 - e) * (full ? 260 : -300), k <= 0 ? .001 : .12 + .88 * outCubic(span(k, 0, .55)));
    if (full && fx) { if (t < OFF) drawFx(dt); else if (!fx.off) { fx.off = true; fx.r.clear(); $('#fx').hidden = true; } }
  }
  const setSide = v => { side = v; const b = v % 2 === 1; front.setAttribute('aria-hidden', b); back.setAttribute('aria-hidden', !b); };
  addEventListener('pointermove', e => { if (!raf || e.pointerType === 'touch') return; aim.x = (e.clientX / innerWidth * 2 - 1) * 11; aim.y = -(e.clientY / innerHeight * 2 - 1) * 8; });

  return {
    warm,
    open(first, onLand) {
      landed = onLand;
      warm(); cancelAnimationFrame(raf); t = 0; rot = 0; setSide(0); tilt.x = tilt.y = aim.x = aim.y = 0;
      layer.classList.remove('anim', 'set');
      if (reduced.matches) { layer.classList.add('set'); setCard(0, 0, 0, 1); if (landed) landed(); landed = null; return; }
      full = first && !!fx; if (fx) { fx.fired = fx.off = false; fx.F = []; fx.P.forEach(p => { p.life = 0; }); $('#fx').hidden = !full; }
      layer.classList.add('anim'); last = performance.now(); setCard(0, 0, 0, .001); raf = requestAnimationFrame(loop);
    },
    close() { if (landed) landed(); landed = null; cancelAnimationFrame(raf); raf = 0; $('#fx').hidden = true; },
    flip() { if (layer.classList.contains('anim')) return; setSide(side + 1); if (reduced.matches) setCard(0, side * 180, 0, 1); },
  };
}
