// États, caméra et interface : overview -> block -> seat -> ticket
import * as THREE from 'three';
import { EffectComposer } from './vendor/postprocessing/EffectComposer.js';
import { RenderPass } from './vendor/postprocessing/RenderPass.js';
import { UnrealBloomPass } from './vendor/postprocessing/UnrealBloomPass.js';
import { OutputPass } from './vendor/postprocessing/OutputPass.js';
import { createBlocks, buildArena, paintBlock, warmth, fnv, mulberry32 } from './arena.js';
import { createIntro, LAND, END } from './intro.js';
import { createTicket, mapSeat } from './ticket.js';

const $ = s => document.querySelector(s);
const body = document.body, V3 = THREE.Vector3;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const coarse = matchMedia('(hover: none)');
const pad2 = n => String(n).padStart(2, '0');
const euro = n => n + '\u00a0€';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const later = ms => new Promise(r => setTimeout(r, ms));

const blocks = createBlocks();
const byId = Object.fromEntries(blocks.map(b => [b.id, b]));

let state = 'overview', busy = false, ready = false;
let block = null, seat = null, hoverBlock = null, hoverSeat = null, viewShown = false;
const tickets = [];

// ---------- Données dérivées ----------
const open = s => s.free && !s.booked;
const freeCount = b => b.seats.filter(open).length;
const fromPrice = b => { const f = b.seats.filter(open); return Math.min(...(f.length ? f : b.seats).map(s => s.price)); };
const places = n => n + (n > 1 ? ' places libres' : ' place libre');
function advised(b) {
  const row = b.ring ? 6 : 8;
  let best = null, score = Infinity;
  for (const s of b.seats) if (open(s)) {
    const d = Math.hypot((s.row - row) * 0.9, (s.num - (s.count + 1) / 2) * 0.55);
    if (d < score) { score = d; best = s; }
  }
  return best;
}
const photoOf = (b, s) => b.ring ? 'high' : s.row <= 5 ? 'ringside' : 'mid';
const photoURL = n => `./assets/views/${n}.webp`;

// ---------- WebGL ----------
let renderer = null, composer, scene, arena, bloom;
const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 900);
camera.rotation.order = 'YXZ';
if (!new URLSearchParams(location.search).has('nogl')) {
  try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
  catch { renderer = null; }
}
const gl = !!renderer;
if (gl) {
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  $('#stage').append(renderer.domElement);
  scene = new THREE.Scene();
  arena = buildArena(scene, blocks);
  composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  composer.addPass(new RenderPass(scene, camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.62, 0.45, 0.86);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
} else body.classList.add('no-gl');

const ticket = createTicket(blocks, { gl, reduced });
let quality = 1, slow = 0, seen = 0; // finesse du rendu, abaissée si la machine peine
let W = 1, H = 1, aspect = 1;
function resize() {
  W = innerWidth; H = innerHeight; aspect = W / H;
  if (!gl) return;
  const pr = Math.min(devicePixelRatio || 1, W <= 760 ? 2 : 1.6) * quality;
  renderer.setPixelRatio(pr); renderer.setSize(W, H, false);
  composer.setPixelRatio(pr); composer.setSize(W, H);
  camera.aspect = aspect; camera.fov = aspect < 0.8 ? 50 : 38; camera.updateProjectionMatrix();
  if (!flight && !intro) applyPose();
  dirty = true;
}

// ---------- Poses : { pos, look } ----------
let intro = false, opening = null, openT = 0, landed = null, since = 0, clock = 0, dirty = true, flight = null;
function overviewPose(t = 0, w = 0) {
  const tall = aspect < 0.8;
  const D = 150 * Math.pow(Math.max(1, 1.55 / aspect), tall ? 0.34 : 0.85);
  const el = (tall ? 56 : 44) * Math.PI / 180 + w * 0.02 * Math.sin(0.07 * t), az = w * 0.14 * Math.sin(0.045 * t);
  const look = tall ? new V3(0, 4, 6) : new V3(0, 1, 3);
  return { look, pos: new V3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(D).add(look) };
}
function blockPose(b) {
  let d = b.ring ? 31 : 25;
  if (aspect < 1.3 && aspect >= 0.8) d *= Math.pow(1.3 / aspect, 0.55);
  const c = b.centroid;
  return { look: c.clone().add(new V3(0, b.ring ? 0.9 : 0.6, 0)), pos: new V3(c.x - b.n[0] * d, c.y + (b.ring ? 7 : 5), c.z - b.n[1] * d) };
}
const seatPose = (b, s) => ({ look: new V3(0, 2.6, 0), pos: new V3(s.x - b.n[0] * 0.05, s.y + 1.15, s.z - b.n[1] * 0.05) });
const targetPose = () => state === 'overview' ? overviewPose() : state === 'block' ? blockPose(block) : seatPose(block, seat);

function angles(pos, look) {
  const d = look.clone().sub(pos);
  return { yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) };
}
const curLook = new V3(0, 1, 3);
function setCam(pos, look) {
  camera.position.copy(pos); curLook.copy(look);
  const a = angles(pos, look); camera.rotation.set(a.pitch, a.yaw, 0);
}
function applyPose() { const p = targetPose(); setCam(p.pos, p.look); }

// ---------- Vols ----------
async function fly(dur, arc) {
  hoverOff();
  if (!gl || reduced.matches) {
    const f = $('#flash'); f.classList.add('on');
    if (gl) { applyPose(); dirty = true; }
    since = clock;
    await later(60); f.classList.remove('on');
    return;
  }
  const to = targetPose(), from = camera.position.clone(), look0 = curLook.clone();
  const mid = from.clone().add(to.pos).multiplyScalar(0.5); mid.y += arc;
  const yaw0 = camera.rotation.y, pitch0 = camera.rotation.x, end = angles(to.pos, to.look);
  const turn = Math.atan2(Math.sin(end.yaw - yaw0), Math.cos(end.yaw - yaw0));
  await new Promise(done => { flight = { t: 0, dur, arc, from, mid, to, look0, yaw0, pitch0, end, turn, done }; });
  setCam(to.pos, to.look); since = clock; par.set(0, 0);
}
const look = new V3();
function stepFlight(dt) {
  const f = flight; f.t = Math.min(1, f.t + dt / f.dur);
  const e = f.t < 0.5 ? 4 * f.t ** 3 : 1 - (-2 * f.t + 2) ** 3 / 2, i = 1 - e;
  camera.position.set(0, 0, 0).addScaledVector(f.from, i * i).addScaledVector(f.mid, 2 * i * e).addScaledVector(f.to.pos, e * e);
  look.lerpVectors(f.look0, f.to.look, e);
  if (f.arc && Math.abs(f.turn) < 1.8) { const a = angles(camera.position, look); camera.rotation.set(a.pitch, a.yaw, 0); }
  // demi-tour : la visée croise la caméra, on interpole donc le cap pour éviter le basculement
  else camera.rotation.set(f.pitch0 + (f.end.pitch - f.pitch0) * e - (f.arc ? 0.35 * Math.sin(Math.PI * e) : 0), f.yaw0 + f.turn * e, 0);
  if (f.t >= 1) { flight = null; f.done(); }
}

// ---------- Couleurs ----------
function repaint() {
  if (!gl) return;
  for (const b of blocks) {
    if (state === 'overview') paintBlock(b, b === hoverBlock ? 'hover' : 'idle');
    else paintBlock(b, b === block ? 'active' : 'idle', seat || hoverSeat, b === block ? 1 : 0.5);
    b.hit.material.opacity = state === 'overview' && b === hoverBlock ? 0.11 : 0;
  }
  dirty = true;
}
function hoverOff() {
  if (hoverBlock || hoverSeat) { hoverBlock = hoverSeat = null; repaint(); }
  $('#tag').classList.remove('on'); $('#tip').classList.remove('on');
  body.style.cursor = '';
}
function setHoverBlock(b) {
  if (b === hoverBlock) return;
  const old = hoverBlock; hoverBlock = b;
  if (gl) for (const x of [old, b]) if (x) { paintBlock(x, x === b ? 'hover' : 'idle'); x.hit.material.opacity = x === b ? 0.11 : 0; }
  body.style.cursor = b ? 'pointer' : '';
  $('#tag').classList.toggle('on', !!b && gl);
  if (b) {
    $('#tag b').textContent = b.id;
    $('#tag .l1').textContent = `${b.ringName} · ${b.facing}`.toUpperCase();
    $('#tag .l2').textContent = `${b.seats.length} PLACES · DÈS ${euro(fromPrice(b))}`;
  }
  panel();
}
function setHoverSeat(s) {
  if (s === hoverSeat) return;
  hoverSeat = s; paintBlock(block, 'active', s && open(s) ? s : null);
  body.style.cursor = s && (open(s) || s.booked) ? 'pointer' : '';
  const tip = $('#tip'); tip.classList.toggle('on', !!s);
  if (s) {
    tip.classList.toggle('off', !s.free || s.booked);
    $('#tip span').textContent = `RANG ${s.row} · PLACE ${s.num}`;
    $('#tip b').textContent = s.booked ? 'Ton billet' : s.free ? euro(s.price) : 'Déjà prise';
  }
}

// ---------- Interface ----------
function panel() {
  const o = state === 'overview', b = o ? hoverBlock : block, id = $('#pid');
  id.textContent = b ? b.id : '07'; id.classList.toggle('out', !b);
  let l = 'Choisis ton bloc', m = '32 blocs · 2 anneaux · dès ' + euro(65);
  if (b && o) { l = `${b.ringName} · ${b.facing}`; m = `${b.seats.length} places · ${places(freeCount(b))} · dès ${euro(fromPrice(b))}`; }
  else if (state === 'block') { l = `${b.ringName} · ${b.facing}`; m = `Côté ${b.side} · ${places(freeCount(b))} · dès ${euro(fromPrice(b))}`; }
  else if (b) { l = `Rang ${seat.row} · Place ${seat.num}`; m = `Côté ${b.side} · ${b.facing} · Catégorie ${seat.cat}`; }
  $('#pline').textContent = l; $('#pmeta').textContent = m;
}
function ui() {
  body.dataset.state = state;
  panel();
  $('#back').hidden = state === 'overview';
  $('#back span').textContent = state === 'block' || !gl ? 'Tous les blocs' : 'Bloc ' + (block?.id || '');
  $('#advise').hidden = state !== 'block' || !advised(block);
  const c = coarse.matches;
  $('#hint span').textContent = state === 'overview' ? (c ? 'TOUCHE UN BLOC POUR Y DESCENDRE' : 'SURVOLE UN BLOC, CLIQUE POUR Y DESCENDRE')
    : state === 'block' ? (c ? 'TOUCHE UNE PLACE LIBRE' : 'CHOISIS UNE PLACE LIBRE') : 'VUE DEPUIS TA PLACE';
  $('#cta').hidden = state !== 'seat' && state !== 'ticket';
  $('#cta').classList.toggle('on', state === 'seat' && viewShown);
  if (seat) $('#cta span').textContent = `${seat.booked ? 'VOIR MON BILLET' : 'RÉSERVER'} · ${euro(seat.price)}`;
  $('#ticket').inert = state !== 'ticket'; $('#ui').inert = state === 'ticket';
  $('#mine').hidden = !tickets.length; $('#mine em').textContent = tickets.length;
}
function setState(s) { state = s; ui(); repaint(); }

const preloaded = {};
function preload(n) { if (!preloaded[n]) { const i = preloaded[n] = new Image(); i.src = photoURL(n); } return preloaded[n]; }
async function showView() {
  const n = photoOf(block, seat), img = $('#photo'), vid = $('#loop');
  // Les photos ont l'or à gauche : on les retourne quand la gauche de cette place est la moitié émeraude.
  const rx = block.n[1], rz = -block.n[0]; // droite du spectateur
  const mirror = warmth(-rx, -rz) < warmth(rx, rz);
  img.classList.toggle('mirror', mirror); vid.classList.toggle('mirror', mirror);
  const p = preload(n); await Promise.race([p.decode().catch(() => {}), later(4000)]);
  img.src = photoURL(n);
  $('#view').classList.add('on'); viewShown = true; ui();
  await later(reduced.matches ? 60 : 800);
  if (n === 'mid' && viewShown && !reduced.matches) {
    vid.onplaying = () => { if (viewShown) vid.classList.add('on'); };
    vid.currentTime = 0; vid.play().catch(() => {});
  }
}
function hideView() {
  $('#view').classList.remove('on'); viewShown = false; dirty = true;
  const v = $('#loop'); v.classList.remove('on'); setTimeout(() => { if (!viewShown) v.pause(); }, 600);
}

// ---------- Navigation ----------
async function run(fn) { if (busy) return false; busy = true; try { await fn(); } finally { busy = false; dirty = true; pointerMoved = true; } return true; }

const pickBlock = id => run(async () => {
  const b = byId[id]; if (!b) return;
  if (state === 'ticket') return;
  if (viewShown) hideView();
  const wasBlock = state !== 'overview';
  block = b; seat = null; hoverBlock = null;
  if (!gl) { const s = advised(b); if (!s) return; seat = s; setState('seat'); await fly(); await showView(); return; }
  setState('block');
  const a = advised(b); if (a) preload(photoOf(b, a));
  setTimeout(ticket.warm, 2100); // prépare la 3D du billet une fois la caméra posée
  await fly(1.9, wasBlock ? 8 : 14);
});
const goSeat = s => run(async () => {
  if (state !== 'block' || !s || !(open(s) || s.booked)) return;
  hoverSeat = null; seat = s; setState('seat');
  preload(photoOf(block, s));
  await fly(1.35, 0); await showView();
});
const pickSeat = (row, num) => { const s = block?.seats.find(s => s.row === row && s.num === num); return s ? goSeat(s) : Promise.resolve(false); };
const toBlock = () => run(async () => {
  hideView(); if (!gl) { seat = block = null; setState('overview'); await fly(); return; }
  seat = null; setState('block'); await fly(1.1, 0);
});
const toOverview = () => run(async () => { block = seat = null; setState('overview'); await fly(1.7, 22); });
async function back() {
  if (busy) return false;
  if (state === 'ticket') { ticket.close(); setState('seat'); if ($('#loop').classList.contains('on')) $('#loop').play().catch(() => {}); $('#cta').focus({ preventScroll: true }); return true; }
  if (state === 'seat') { const id = block.id; await toBlock(); if (!gl) focusItem(id); return true; }
  if (state === 'block') return toOverview();
  return false;
}
const focusItem = id => $(`#list button[data-id="${id}"]`)?.focus();

// ---------- Billet ----------
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2800); }
function book() {
  if (busy || state !== 'seat' || !viewShown) return false;
  const first = !seat.booked;
  if (first) {
    seat.booked = true;
    tickets.push({ block, seat, no: `AS-${block.id}-${pad2(seat.row)}-${pad2(seat.num)}` });
  }
  showTicket(tickets.find(t => t.seat === seat), first); return true;
}
function showTicket({ block: b, seat: s, no }, first = false) {
  mapSeat(b, s); $('#t-img').src = $('#photo').src; $('#t-img').className = $('#photo').className;
  $('#t-m').textContent = `${b.id} · Côté ${b.side}`;
  $('#t-b').textContent = b.id; $('#t-r').textContent = s.row; $('#t-p').textContent = s.num;
  $('#t-a').textContent = `${b.ringName} · Côté ${b.side} · ${b.facing} · Catégorie ${s.cat}`;
  $('#t-e').textContent = euro(s.price); $('#t-n').textContent = 'N° ' + no;
  $('#t-g').textContent = `PORTE ${b.gate} · ADMIS 1`;
  drawQR(no); setState('ticket'); ticket.open(first, first && (() => toast('Billet ajouté à « Mes billets » · démonstration, rien n’est vendu')));
  $('#loop').pause(); // fond figé derrière le billet : le flou n'est calculé qu'une fois $('#ticket').scrollTop = 0; $('#t-back').focus({ preventScroll: true });
}
const reopen = () => run(async () => {
  const t = tickets.at(-1); if (!t || state === 'ticket') return;
  if (seat !== t.seat || !viewShown) {
    if (viewShown) hideView();
    block = t.block; seat = t.seat; setState('seat'); hoverOff();
    // retour direct à la place : une coupe, pas un vol
    const f = $('#flash'); f.classList.add('on'); if (gl) { applyPose(); since = clock; }
    await showView(); f.classList.remove('on');
  }
  showTicket(t);
});
function drawQR(no) {
  const N = 25, c = $('#qr'), g = c.getContext('2d'), m = c.width / (N + 0), r = mulberry32(fnv(no));
  g.clearRect(0, 0, c.width, c.height); g.fillStyle = '#14201a';
  const inF = (x, y) => (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
  const cell = (x, y) => g.fillRect(Math.floor(x * m), Math.floor(y * m), Math.ceil(m), Math.ceil(m));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = r() < 0.48;
    if (inF(x, y)) continue;
    if (x === 6 || y === 6 ? (x + y) % 2 === 0 : v) cell(x, y);
  }
  for (const [fx, fy] of [[0, 0], [N - 7, 0], [0, N - 7]]) for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) {
    const e = Math.max(Math.abs(x - 3), Math.abs(y - 3)); if (e !== 2) cell(fx + x, fy + y);
  }
}

// ---------- Pointage ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), tmp = new V3();
const mouse = { x: -1, y: -1, inside: false }; let pointerMoved = false, touch = false;
const project = v => { tmp.copy(v).project(camera); return { x: (tmp.x + 1) / 2 * W, y: (1 - tmp.y) / 2 * H, front: tmp.z < 1 }; };
function aim(x, y) { camera.updateMatrixWorld(); ndc.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(ndc, camera); }
function blockAt(x, y) { aim(x, y); return ray.intersectObjects(arena.hitMeshes, false)[0]?.object.userData.block || null; }
const seatPoint = s => new V3(s.x, s.y + 0.6, s.z);
function seatAt(x, y, snap) {
  aim(x, y);
  const i = ray.intersectObject(block.mesh, false)[0], direct = i ? block.seats[i.instanceId] : null;
  if (direct && (open(direct) || direct.booked)) return direct;
  let best = null, d = snap;
  for (const s of block.seats) if (open(s) || s.booked) { const p = project(seatPoint(s)), e = Math.hypot(p.x - x, p.y - y); if (p.front && e < d) { d = e; best = s; } }
  // au survol, une place prise bien visée reste lisible (« Déjà prise »)
  return snap < 16 && direct ? direct : best || direct;
}
function hover() {
  pointerMoved = false;
  if (!mouse.inside || touch || busy) return;
  if (state === 'overview') setHoverBlock(blockAt(mouse.x, mouse.y));
  else if (state === 'block') setHoverSeat(seatAt(mouse.x, mouse.y, 14));
}
if (gl) {
  const el = renderer.domElement; let down = null;
  el.addEventListener('pointermove', e => { touch = e.pointerType === 'touch'; mouse.x = e.clientX; mouse.y = e.clientY; mouse.inside = !touch; pointerMoved = true; });
  el.addEventListener('pointerleave', () => { mouse.inside = false; if (!busy) { hoverOff(); panel(); } });
  el.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  el.addEventListener('pointerup', e => {
    if (!down || e.button || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 12 || busy) return;
    down = null; touch = e.pointerType === 'touch';
    if (state === 'overview') { const b = blockAt(e.clientX, e.clientY); if (b) pickBlock(b.id); }
    else if (state === 'block') { const s = seatAt(e.clientX, e.clientY, touch ? 30 : 16); if (s && (open(s) || s.booked)) goSeat(s); }
  });
}

// ---------- Boucle ----------
const par = new THREE.Vector2(), right = new V3(), upv = new V3(), wp = new V3();
let last = 0, level = 1, hiddenAt = 0;
function pin(el, v, dy) { const p = project(v); el.style.transform = `translate(${p.x.toFixed(1)}px,${(p.y + dy).toFixed(1)}px) translate(-50%,-100%)`; }
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(opening ? 0.4 : 0.05, (now - last) / 1000 || 0); last = now; clock += dt;
  if (flight) stepFlight(dt);
  const covered = viewShown && !flight;
  if (covered) hiddenAt += dt; else hiddenAt = 0;
  if (hiddenAt > 1 && !dirty) return; // la photo couvre l'écran : on ne rend plus la 3D
  const calm = reduced.matches;
  if (!flight && !intro && !covered && (state === 'overview' || state === 'block')) {
    const t = clock - since, base = state === 'overview' ? overviewPose(t, calm ? 0 : clamp(t / 4, 0, 1)) : blockPose(block);
    setCam(base.pos, base.look);
    if (!calm) {
      const k = 1 - Math.exp(-3 * dt), on = mouse.inside ? 1 : 0;
      par.x += ((mouse.x / W * 2 - 1) * on - par.x) * k; par.y += ((1 - mouse.y / H * 2) * on - par.y) * k;
      const [ax, ay] = state === 'overview' ? [2.2, 1.1] : [0.35, 0.35];
      right.setFromMatrixColumn(camera.matrix, 0); upv.set(0, 1, 0);
      wp.copy(camera.position).addScaledVector(right, par.x * ax).addScaledVector(upv, par.y * ay);
      setCam(wp, base.look);
    }
  }
  const goal = state === 'overview' ? 1 : 0.05;
  level += (goal - level) * (calm ? 1 : 1 - Math.exp(-2.4 * dt));
  if (opening) {
    openT += dt; opening.update(openT);
    body.classList.toggle('w1', openT > 1.1); body.classList.toggle('w2', openT > 3.2);
    if (openT >= LAND && landed) { landed(); landed = null; }
    if (openT >= END) { opening.dispose(); opening = null; }
  }
  bloom.strength = 0.3 + 0.32 * level + (opening ? opening.pulse : 0); // le halo se calme près des sièges
  arena.bowlMat.color.setScalar((0.4 + 0.6 * level) * arena.power);
  if (!calm) arena.rig.rotation.y += 0.06 * dt;
  arena.beamMat.opacity = level * (0.12 + (calm ? 0 : 0.03 * Math.sin(1.3 * clock)));
  camera.updateMatrixWorld();
  if (pointerMoved) hover();
  if (hoverBlock) pin($('#tag'), hoverBlock.anchor, 4);
  if (hoverSeat) { wp.set(hoverSeat.x, hoverSeat.y + 0.95, hoverSeat.z); pin($('#tip'), wp, -10); }
  composer.render(dt); dirty = false;
  if (dt > 0) { slow += dt; if (++seen >= 24 || slow > 0.8) { if (slow / seen > 0.026 && quality > 0.5) { quality = Math.max(0.5, quality - (slow / seen > 0.05 ? 0.3 : 0.2)); resize(); } slow = seen = 0; } }
}

// ---------- Branchements ----------
$('#back').onclick = back;
$('#advise').onclick = () => { const s = advised(block); if (s) goSeat(s).then(() => $('#cta').focus({ preventScroll: true })); };
$('#cta').onclick = book;
$('#mine').onclick = reopen;
$('#t-back').onclick = back;
$('#t-change').onclick = async () => { if (busy) return; const id = block.id; ticket.close(); setState('seat'); await toBlock(); if (gl) $('#back').focus({ preventScroll: true }); else focusItem(id); };
$('#t-flip').onclick = ticket.flip; $('.card').onclick = ticket.flip;
$('#ticket').onclick = e => { if (!e.target.closest('.card,.links')) back(); };
const skip = () => { if (landed) { openT = Math.max(openT, LAND); quick = true; } };
let quick = false;
addEventListener('pointerdown', skip); addEventListener('keydown', skip);
addEventListener('keydown', e => { if (e.key === 'Escape' && !document.fullscreenElement) back(); });
addEventListener('resize', resize);
coarse.addEventListener('change', ui);

const full = $('#full');
if (!document.fullscreenEnabled) full.hidden = true;
full.onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
document.addEventListener('fullscreenchange', () => { full.lastElementChild.textContent = document.fullscreenElement ? 'QUITTER LE PLEIN ÉCRAN' : 'PLEIN ÉCRAN'; });

for (const b of blocks) {
  const li = document.createElement('li'), bt = document.createElement('button');
  bt.type = 'button'; bt.dataset.id = b.id;
  bt.innerHTML = `<b>${b.id}</b> · ${b.ringName} · ${b.facing.toLowerCase().replace(/^./, c => c.toUpperCase())} · côté ${b.side} · dès ${euro(fromPrice(b))}`;
  bt.onfocus = () => { if (state === 'overview' && !busy) { mouse.inside = false; setHoverBlock(b); } };
  bt.onblur = () => { if (state === 'overview' && !busy) setHoverBlock(null); };
  bt.onclick = async () => { if (busy) return; const p = pickBlock(b.id); $('#back').focus({ preventScroll: true }); await p; };
  li.append(bt); $('#list ul').append(li);
}

// ---------- Crochet de test ----------
window.solstice = {
  get state() { return state; }, get busy() { return busy; }, get ready() { return ready; }, get gl() { return gl; },
  get block() { return block?.id || null; }, get seat() { return seat ? { row: seat.row, num: seat.num, price: seat.price, booked: seat.booked } : null; },
  get viewShown() { return viewShown; }, get tickets() { return tickets.map(t => t.no); },
  blocks: () => blocks.map(b => ({ id: b.id, seats: b.seats.length, free: freeCount(b), from: fromPrice(b), side: b.side })),
  blockScreen: id => project(byId[id].center),
  seatScreen: (row, num) => { const s = block?.seats.find(s => s.row === row && s.num === num); return s ? project(seatPoint(s)) : null; },
  freeSeat: id => { const b = id ? byId[id] : block, s = b && advised(b); return s ? { row: s.row, num: s.num, price: s.price } : null; },
  pickBlock, pickSeat, book, back,
};

// ---------- Démarrage ----------
resize(); ui(); repaint();
(async () => {
  await Promise.race([document.fonts.ready, later(3000)]);
  if (gl) {
    if (reduced.matches) applyPose();
    else { // ouverture : l'emblème vu du ciel, puis la plongée vers l'arène
      const h = aspect < 0.8 ? 470 : 380;
      setCam(new V3(0, h, 1), new V3(0, 0, 0));
      busy = intro = true; body.classList.add('intro');
      opening = createIntro(scene, arena, blocks, h, aspect < 0.8); opening.update(0);
    }
    composer.render(0);
    requestAnimationFrame(t => { last = t; requestAnimationFrame(frame); });
  }
  await later(gl ? 250 : 100);
  body.classList.remove('loading'); openT = 0; body.classList.remove('w1', 'w2');
  if (gl && !reduced.matches) {
    await new Promise(r => { landed = r; });
    body.classList.add('landing');
    const p = fly(quick ? 1.6 : 2.7, 0.01); intro = false; await later(quick ? 700 : 1700);
    body.classList.remove('intro', 'landing', 'w1', 'w2'); await p; busy = false;
  }
  ready = true; pointerMoved = true;
})();
