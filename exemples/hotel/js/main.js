/* ZAHR Hôtel — un seul requestAnimationFrame, deux films en images fixes sur canvas. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = x => x * x * (3 - 2 * x);
const ease3 = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const wave = (x, n, N, s) => clamp(x * (1 + s) - (N > 1 ? n / (N - 1) : 0) * s);
const pad3 = i => String(i).padStart(3, '0');
const isPhone = () => innerWidth <= 760;
try { history.scrollRestoration = 'manual'; } catch (e) {}

/* Écrit un style seulement s'il change. */
function css(el, prop, val) {
  const c = el._c || (el._c = {});
  if (c[prop] !== val) { c[prop] = val; el.style[prop] = val; }
}
function blurPx(v) { return RM ? 'none' : (v > 0.01 ? `blur(${v.toFixed(2)}px)` : 'none'); }

/* ================= FILMS (images fixes) ================= */
const BASE = new URL('../assets/frames/', document.currentScript ? document.currentScript.src : location.href).href; // marche aussi quand la page est servie ailleurs
function film(n, small, large, maxSharp) {
  return { n, small, large, img: new Array(n), ok: new Uint8Array(n), req: new Uint8Array(n),
    sharp: new Map(), sharpReq: new Set(), maxSharp, cur: -1, alpha: 0, t0: 0, dirty: true };
}
const VILLA = film(134, i => `${BASE}a/s/${pad3(i)}.webp`, i => `${BASE}a/l/${pad3(i)}.webp`, 12);
const REAL  = film(140, i => `${BASE}b3d/s/${pad3(i)}.webp`, i => `${BASE}b3d/l/${pad3(i)}.webp`, 16);
const WIRE  = film(140, i => `${BASE}bplan/s/${pad3(i)}.webp`, i => `${BASE}bplan/l/${pad3(i)}.webp`, 16);

function order(n, first, strides) {
  const seen = new Set(), out = [];
  const add = i => { if (i >= 0 && i < n && !seen.has(i)) { seen.add(i); out.push(i); } };
  first.forEach(add);
  strides.forEach(s => { for (let i = 0; i < n; i += s) add(i); add(n - 1); });
  return out;
}
const holds = [];
for (let i = 43; i <= 58; i++) holds.push(i);
for (let i = 72; i <= 87; i++) holds.push(i);
for (let i = 116; i <= 133; i++) holds.push(i);
const vQueue = order(134, [0, ...holds], [16, 8, 4, 2, 1]).map(i => [VILLA, i]);
const aQueue = [];
order(140, [0], [20, 10, 5, 2, 1]).forEach(i => { aQueue.push([REAL, i]); aQueue.push([WIRE, i]); });
const INTRO_SET = 1 + holds.length + 9; // image 0, les pauses, puis le premier passage grossier
let vLoaded = 0, active = 0, preferAlpine = false;

function nextJob() {
  const qs = preferAlpine ? [aQueue, vQueue] : [vQueue, aQueue];
  // la première image des deux films alpins passe tôt, pour qu'il y ait toujours quelque chose à dessiner
  if (!preferAlpine && vLoaded > INTRO_SET && !REAL.req[0]) qs.unshift(aQueue);
  for (const q of qs) {
    while (q.length) { const j = q.shift(); if (!j[0].req[j[1]]) return j; }
  }
  return null;
}
function pump() {
  while (active < 8) {
    const job = nextJob(); if (!job) return;
    const [f, i] = job; f.req[i] = 1; active++;
    const im = new Image(); im.decoding = 'async';
    im.onload = () => { f.img[i] = im; f.ok[i] = 1; f.dirty = true; active--; if (f === VILLA) vLoaded++; pump(); };
    im.onerror = () => { active--; pump(); };
    im.src = f.small(i);
  }
}
function nearest(f, i) {
  i = clamp(i, 0, f.n - 1);
  if (f.ok[i]) return f.img[i];
  for (let d = 1; d < f.n; d++) {
    if (i - d >= 0 && f.ok[i - d]) return f.img[i - d];
    if (i + d < f.n && f.ok[i + d]) return f.img[i + d];
  }
  return null;
}
/* Dessine la position fractionnaire : image i, puis i+1 en fondu. Image nette par-dessus au repos. */
function draw(ctx, f, pos) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  const i0 = Math.floor(pos), fr = pos - i0;
  const a = nearest(f, i0); if (!a) return;
  ctx.globalAlpha = 1; ctx.drawImage(a, 0, 0, W, H);
  if (fr > 0.004 && f.ok[i0] && i0 + 1 < f.n && f.ok[i0 + 1]) { ctx.globalAlpha = fr; ctx.drawImage(f.img[i0 + 1], 0, 0, W, H); }
  if (f.cur >= 0 && f.alpha > 0) { const s = f.sharp.get(f.cur); if (s) { ctx.globalAlpha = f.alpha; ctx.drawImage(s, 0, 0, W, H); } }
  ctx.globalAlpha = 1;
}
function sharpTick(f, pos, resting, now, dur, on = true) {
  if (!resting || !on) { if (f.cur !== -1 || f.alpha) { f.cur = -1; f.alpha = 0; f.dirty = true; } return; }
  const r = clamp(Math.round(pos), 0, f.n - 1);
  if (!f.sharp.has(r)) {
    if (!f.sharpReq.has(r)) {
      f.sharpReq.add(r);
      const im = new Image(); im.decoding = 'async';
      im.onload = () => {
        f.sharp.set(r, im); f.sharpReq.delete(r); f.dirty = true;
        while (f.sharp.size > f.maxSharp) f.sharp.delete(f.sharp.keys().next().value);
      };
      im.onerror = () => f.sharpReq.delete(r);
      im.src = f.large(r);
    }
    return;
  }
  if (f.cur !== r) { f.cur = r; f.t0 = now; f.alpha = 0; }
  const a = RM ? 1 : clamp((now - f.t0) / dur);
  if (a !== f.alpha) { f.alpha = a; f.dirty = true; }
}

/* ================= ÉLÉMENTS ================= */
const hdr = $('#hdr'), mark = $('#mark'), wm = $('#wm');
const vSec = $('#top'), vCanvas = $('#vCanvas'), vCtx = vCanvas.getContext('2d');
const rSec = $('#plan'), rStage = $('#rStage');
const layReal = $('#layReal'), layWire = $('#layWire');
const cReal = $('#cReal'), cWire = $('#cWire');
const xReal = cReal.getContext('2d'), xWire = cWire.getContext('2d');
const rVeil = $('#rVeil'), seeFirst = $('#seeFirst'), prog = $('#prog');
const rail = $$('#rail li');
const blocks = $$('#vStage .blk').map(el => {
  const [a, b] = el.dataset.in.split(',').map(Number), [c, d] = el.dataset.out.split(',').map(Number);
  return { el, a, b, c, d, intro: a < 0 };
});

/* Lettres : chaque lettre est un inline-block, groupées par mot pour garder les retours à la ligne. */
function splitLetters(el) {
  const out = [];
  const walk = node => {
    [...node.childNodes].forEach(ch => {
      if (ch.nodeType === 3) {
        const frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach(tok => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'word'; w.setAttribute('aria-hidden', 'true');
          [...tok].forEach(c => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; w.appendChild(s); out.push(s); });
          frag.appendChild(w);
        });
        ch.replaceWith(frag);
      } else if (ch.nodeType === 1 && ch.tagName !== 'BR') walk(ch);
    });
  };
  walk(el);
  return out;
}
const vLetters = splitLetters($('#vTitle'));
const rLettersN = splitLetters($('.rt-n'));
const rLettersW = splitLetters($('.rt-w'));
const rLetters = [...rLettersN, ...rLettersW];

/* Légendes mot par mot */
function prepCaps(sel) {
  return $$(sel).map(p => {
    const words = [];
    const html = p.innerHTML.split(/<br\s*\/?>/i).map(line =>
      line.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ')).join('<br>');
    p.innerHTML = html;
    $$('.w', p).forEach(w => words.push(w));
    const [a, b, c, d] = p.dataset.show.split(',').map(Number);
    return { p, words, a, b, c, d, enter: p.hasAttribute('data-enter') };
  });
}
const vCaps = prepCaps('.caps-v .cap');
const rCaps = prepCaps('.caps-r .cap');
function runCaps(caps, v, enterP) {
  caps.forEach(c => {
    const xin = c.enter ? enterP : clamp((v - c.a) / (c.b - c.a));
    const xout = clamp((v - c.c) / (c.d - c.c));
    const N = c.words.length;
    c.words.forEach((w, n) => {
      const vis = wave(xin, n, N, .8) * (1 - wave(xout, n, N, .8));
      css(w, 'opacity', vis.toFixed(3));
      css(w, 'filter', blurPx((1 - vis) * 10));
    });
  });
}

/* Compteur mécanique */
function makeOdo(el, digits, thousands) {
  let h = '';
  for (let k = digits - 1; k >= 0; k--) {
    h += `<span class="d" data-k="${k}"><i>${'0123456789'.split('').map(n => `<b>${n}</b>`).join('')}<b>0</b></i></span>`;
    if (thousands && k === 3) h += '<span class="s sp"></span>';
  }
  h += '<span class="s m">M</span>';
  el.innerHTML = h;
  const strips = $$('.d i', el).map(i => ({ i, k: +i.parentNode.dataset.k }));
  return v => strips.forEach(({ i, k }) => {
    let off;
    if (k === 0) off = v % 10;
    else {
      const p = Math.pow(10, k), below = (v % p) / p, d = Math.floor(v / p) % 10;
      off = d + (below > .9 ? (below - .9) / .1 : 0);
    }
    css(i, 'transform', `translateY(${(-off * .95).toFixed(4)}em)`);
  });
}
const vOdo = makeOdo($('#vOdo'), 4, true);
const rOdo = makeOdo($('#rOdo'), 4, true);
const vOdoWrap = $('#vOdoWrap'), rElev = $('#rElev');

/* ================= MESURES ================= */
let VH = innerHeight, vTop = 0, vLen = 1, rTop = 0, rLen = 1, phone = isPhone();
function sizeCanvases() {
  phone = isPhone();
  const vw = phone ? 1280 : 1920, vh = phone ? 720 : 1080;
  if (vCanvas.width !== vw) { vCanvas.width = vw; vCanvas.height = vh; VILLA.dirty = true; }
  const small = innerWidth < 760 || Math.max(innerWidth, innerHeight * 16 / 9) * Math.min(devicePixelRatio || 1, 2) < 1300;
  const aw = small ? 1280 : 1920, ah = Math.round(aw * 9 / 16);
  [cReal, cWire].forEach(c => { if (c.width !== aw) { c.width = aw; c.height = ah; } });
  REAL.dirty = WIRE.dirty = true;
}
function measure() {
  VH = innerHeight;
  const y = scrollY;
  vTop = vSec.getBoundingClientRect().top + y; vLen = vSec.offsetHeight - VH;
  rTop = rSec.getBoundingClientRect().top + y; rLen = rSec.offsetHeight - VH;
  sizeCanvases();
}
addEventListener('resize', measure);
addEventListener('orientationchange', () => setTimeout(measure, 200));

/* ================= VILLA : défilement → temps du film ================= */
const KU = [0, .3, 1.45, 2.1, 2.75, 3.4, 4.1, 4.45], KS = [0, 0, 2.2, 2.85, 3.5, 5.2, 7.4, 8.9];
function filmSeconds(u) {
  if (u >= KU[KU.length - 1]) return KS[KS.length - 1];
  for (let k = 0; k < KU.length - 1; k++) {
    if (u <= KU[k + 1]) {
      const x = clamp((u - KU[k]) / (KU[k + 1] - KU[k]));
      return KS[k] + (KS[k + 1] - KS[k]) * (.35 * x + .65 * smooth(x));
    }
  }
  return KS[KS.length - 1];
}
function villaFrame(u) {
  if (RM) return u < 1 ? 0 : u < 2.6 ? 30 : u < 3.4 ? 50 : u < 4.1 ? 80 : 130;
  return clamp(filmSeconds(u) * 15, 0, 133);
}

/* ================= AUTO-VISITE ================= */
const playBtn = $('#play');
let auto = null;
function stopAuto() { if (!auto) return; auto = null; playBtn.setAttribute('aria-pressed', 'false'); playBtn.setAttribute('aria-label', 'Lancer la visite automatique'); }
function startAuto() {
  const y = scrollY;
  let from, to, len;
  const inRefuge = y >= rTop - VH * .5 && y <= rTop + rLen + 2;
  if (inRefuge) { from = Math.max(y, rTop); to = rTop + rLen; len = rLen; if (to - from < 8) from = rTop; }
  else if (y <= vTop + vLen) { from = y; to = vTop + vLen; len = vLen; if (to - from < 8) from = vTop; }
  else { from = 0; to = vTop + vLen; len = vLen; }
  if (Math.abs(scrollY - from) > 2) scrollTo(0, from);
  auto = { from, to, t0: performance.now(), dur: 30000 * (to - from) / len };
  playBtn.setAttribute('aria-pressed', 'true'); playBtn.setAttribute('aria-label', 'Mettre la visite en pause');
}
playBtn.addEventListener('click', () => auto ? stopAuto() : startAuto());
['wheel', 'touchstart'].forEach(ev => addEventListener(ev, stopAuto, { passive: true }));
addEventListener('keydown', e => { if (e.target !== playBtn) stopAuto(); });

/* ================= NAVIGATION ================= */
function goTo(hash) {
  let top;
  if (hash === '#top') top = 0;
  else if (hash === '#plan') top = rTop;
  else { const t = $(hash); if (!t) return; top = t.getBoundingClientRect().top + scrollY - (phone ? 60 : 84) + 1; }
  stopAuto();
  scrollTo({ top, behavior: RM ? 'auto' : 'smooth' });
  const t = hash === '#top' ? $('#top') : $(hash);
  if (t) { if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
}
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const h = a.getAttribute('href'); if (h.length < 2) return;
  e.preventDefault();
  if (a.dataset.house) { const r = $(`input[name="house"][value="${a.dataset.house}"]`); if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } }
  goTo(h);
}));
$('.skip').addEventListener('click', e => { e.preventDefault(); goTo('#villa'); });
const navLinks = $$('.nav a').map(a => ({ a, sec: $(a.getAttribute('href')) }));
const navStops = [...navLinks, { a: null, sec: $('#reserver') }];

/* Crochets appelés à chaque image par la boucle unique. */
const hooks = [];

/* ================= BOUCLE ================= */
let last = performance.now(), uE = 0, pE = 0, introStart = 0, loaderDone = false;
let vLastPos = -1, vMoved = 0, rLastPos = -1, rMoved = 0;

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(now - last, 100); last = now;

  if (auto) {
    const k = clamp((now - auto.t0) / auto.dur);
    scrollTo(0, lerp(auto.from, auto.to, k));
    if (k >= 1) stopAuto();
  }
  const y = scrollY;

  /* ---- Villa ---- */
  const uT = clamp((y - vTop) / VH, 0, 5.2);
  uE = RM ? uT : uE + (uT - uE) * (1 - Math.exp(-8 * dt / 1000));
  if (Math.abs(uT - uE) < 1e-4) uE = uT;
  const u = uE;
  const vOnScreen = y < vTop + vLen + VH;
  const vPos = villaFrame(u);
  if (Math.abs(vPos - vLastPos) > 1e-3) { vLastPos = vPos; vMoved = now; VILLA.dirty = true; }
  sharpTick(VILLA, vPos, now - vMoved > 120, now, 300, vOnScreen);
  if (vOnScreen && VILLA.dirty) {
    VILLA.dirty = false; draw(vCtx, VILLA, vPos);
    if (phone) {
      const c = .5;
      const bandH = Math.min(VH * .52, innerWidth * .88), sc = Math.max(innerWidth / 1920, bandH / 1080), v = innerWidth / (1920 * sc);
      const p = v >= 1 ? .5 : clamp((c - v / 2) / (1 - v));
      css(vCanvas, 'objectPosition', `${(p * 100).toFixed(2)}% 50%`);
    } else css(vCanvas, 'objectPosition', '50% 50%');
  }
  if (vOnScreen) {
    const intro = loaderDone ? clamp((now - introStart) / 900) : 0;
    blocks.forEach(b => {
      const pin = b.intro ? intro : clamp((u - b.a) / (b.b - b.a));
      const pout = clamp((u - b.c) / (b.d - b.c));
      const vis = pin * (1 - pout);
      css(b.el, 'opacity', vis.toFixed(3));
      css(b.el, 'visibility', vis < .005 ? 'hidden' : 'visible');
      if (!RM) {
        css(b.el, 'transform', `translateY(${((1 - pin) * 22 - pout * 18).toFixed(2)}px)`);
        css(b.el, 'filter', blurPx((1 - vis) * 8));
      }
    });
    // le titre arrive lettre par lettre, en vague de gauche à droite
    const xl = loaderDone ? clamp((now - introStart - 250) / 1600) : 0;
    vLetters.forEach((s, n) => {
      const v = wave(xl, n, vLetters.length, .55);
      css(s, 'opacity', v.toFixed(3)); css(s, 'filter', blurPx((1 - v) * 12));
    });
    if (!phone) runCaps(vCaps, u, 0);
    // altimètre : on descend des nuages jusqu'à la terrasse
    const ov = clamp((u - .32) / .2) * (1 - clamp((u - 1.4) / .15));
    css(vOdoWrap, 'opacity', ov.toFixed(3)); css(vOdoWrap, 'filter', blurPx((1 - ov) * 8));
    vOdo(lerp(1870, 2140, smooth(clamp((u - .3) / 1.15))));
    const ch = u < 2.2 ? 0 : u < 3.0 ? 1 : u < 4.15 ? 2 : 3;
    rail.forEach((li, i) => li.classList.toggle('on', i === ch));
    const railVis = phone ? clamp((u - .3) / .3) : 1;
    css($('#rail'), 'opacity', railVis.toFixed(3));
  }

  /* ---- Refuge ---- */
  const rRectTop = rTop - y;
  const rNear = rRectTop < VH * 1.5 && rRectTop > -(rLen + VH);
  preferAlpine = rRectTop < VH * 2.5 && rRectTop > -(rLen + VH);
  const pT = clamp((y - rTop) / rLen);
  pE = RM ? pT : pE + (pT - pE) * (1 - Math.pow(.0018, dt / 1000));
  if (Math.abs(pT - pE) < 1e-5) pE = pT;
  const p = pE;
  const enter = clamp(1 - rRectTop / (VH * .7));
  let inkDark = false;
  if (rNear) {
    const W = rStage.clientWidth, H = rStage.clientHeight;
    const card = phone
      ? (() => { const w = W * .46; return { x: W - 12 - w, y: 70, w, h: w * 9 / 16, r: 6 }; })()
      : (() => { const w = clamp(W * .222, 230, 420), h = w * 9 / 16, g = clamp(W * .0095, 12, 18); return { x: W - g - w, y: H - 35 - h, w, h, r: 7 }; })();
    // sur téléphone, le film garde une bande proche de son format au lieu d'être recadré en portrait
    const full = phone ? { x: 0, y: 60, w: W, h: Math.min(W * .95, H * .52), r: 0 } : { x: 0, y: 0, w: W, h: H, r: 0 };
    const S1a = .27, S1b = .305, S2a = .525, S2b = .56, DROP = .018;
    let fullL, cardL, fullS = { ...full, blur: 0, br: 1 }, cardS, cardOp = 1, cardSc = 1, veil = 1;
    const shrink = t => ({ x: full.x + full.w * .07 * t, y: full.y + full.h * .07 * t, w: full.w * (1 - .14 * t), h: full.h * (1 - .14 * t), r: 10 * t, blur: 8 * t, br: 1 - .45 * t });
    const grow = t => ({ x: lerp(card.x, full.x, t), y: lerp(card.y, full.y, t), w: lerp(card.w, full.w, t), h: lerp(card.h, full.h, t), r: lerp(card.r, 0, t) });
    if (p < S1a) { fullL = layReal; cardL = layWire; cardS = card; cardOp = clamp((p - .02) / .03) * (enter >= 1 ? 1 : 0); }
    else if (p < S1b) { const t = ease3((p - S1a) / (S1b - S1a)); fullL = layReal; cardL = layWire; fullS = shrink(t); cardS = grow(t); veil = 1 - t; }
    else if (p < S2a) { const k = clamp((p - S1b) / DROP); fullL = layWire; cardL = layReal; cardS = card; cardOp = k; cardSc = .92 + .08 * k; veil = 0; }
    else if (p < S2b) { const t = ease3((p - S2a) / (S2b - S2a)); fullL = layWire; cardL = layReal; fullS = shrink(t); cardS = grow(t); veil = t; }
    else { const k = clamp((p - S2b) / DROP); fullL = layReal; cardL = layWire; cardS = card; cardOp = k; cardSc = .92 + .08 * k; }
    if (RM) cardSc = 1;
    const place = (el, s, z, op, sc, isCard) => {
      css(el, 'left', s.x.toFixed(1) + 'px'); css(el, 'top', s.y.toFixed(1) + 'px');
      css(el, 'width', s.w.toFixed(1) + 'px'); css(el, 'height', s.h.toFixed(1) + 'px');
      css(el, 'borderRadius', s.r.toFixed(2) + 'px'); css(el, 'zIndex', String(z));
      css(el, 'opacity', op.toFixed(3)); css(el, 'transform', sc === 1 ? 'none' : `scale(${sc.toFixed(4)})`);
      const bl = s.blur || 0, br = s.br === undefined ? 1 : s.br;
      css(el, 'filter', bl < .01 && br > .999 ? 'none' : `${RM ? '' : `blur(${bl.toFixed(2)}px) `}brightness(${br.toFixed(3)})`);
      css(el, 'boxShadow', isCard ? '0 10px 40px rgba(0,0,0,.22)' : 'none');
    };
    css(seeFirst, 'right', phone ? '14px' : (W - card.x + 16).toFixed(0) + 'px');
    place(fullL, fullS, 1, 1, 1, false);
    place(cardL, cardS, 4, cardOp, cardSc, true);
    css(rVeil, 'opacity', veil.toFixed(3));
    inkDark = false;
    if (rStage.dataset.ink !== (inkDark ? 'dark' : 'light')) rStage.dataset.ink = inkDark ? 'dark' : 'light';

    const pos = p * 149;
    if (Math.abs(pos - rLastPos) > 1e-3) { rLastPos = pos; rMoved = now; REAL.dirty = WIRE.dirty = true; }
    const resting = now - rMoved > 160;
    const wireFull = fullL === layWire;
    sharpTick(REAL, pos, resting, now, 260, !wireFull);
    sharpTick(WIRE, pos, resting, now, 260, wireFull);
    if (REAL.dirty) { REAL.dirty = false; draw(xReal, REAL, pos); }
    if (WIRE.dirty) { WIRE.dirty = false; draw(xWire, WIRE, pos); }

    // titre : arrive avec la section, repart en vague ; « Le Refuge d'altitude » revient sur la maquette
    const xOut = clamp((p - .012) / .038), xIn2 = clamp((p - .435) / .03), xOut2 = clamp((p - .545) / .04);
    const N = rLetters.length, NW = rLettersW.length;
    rLetters.forEach((s, n) => {
      let v = wave(enter, n, N, .55) * (1 - wave(xOut, n, N, .55));
      const iw = n - rLettersN.length;
      if (iw >= 0) v = Math.max(v, wave(xIn2, iw, NW, .55) * (1 - wave(xOut2, iw, NW, .55)));
      css(s, 'opacity', v.toFixed(3)); css(s, 'filter', blurPx((1 - v) * 13));
    });
    const ev = clamp((p - .05) / .025) * (1 - clamp((p - .405) / .02));
    css(rElev, 'opacity', ev.toFixed(3)); css(rElev, 'filter', blurPx((1 - ev) * 10));
    rOdo(lerp(2068, 2140, clamp((p - .04) / .38)));
    runCaps(rCaps, p, enter);
    const sf = (p < .03 && enter > .95) || (p > .445 && p < .545) || p > .965;
    if (seeFirst._on !== sf) {
      seeFirst._on = sf; seeFirst.classList.toggle('on', sf);
      css(seeFirst, 'opacity', sf ? '1' : '0');
      css(seeFirst, 'transform', sf ? 'none' : 'translateY(8px)');
    }
  }

  /* ---- En-tête, barre de progression ---- */
  const rPinned = rRectTop <= 1 && rRectTop >= -rLen - 1;
  const vStageBottom = vTop + vLen + VH - y;
  const solid = !rPinned && vStageBottom < VH * .92;
  hdr.classList.toggle('solid', solid);
  hdr.classList.toggle('dark', rPinned && inkDark);
  const mk = clamp(u / .3);
  const big = phone ? 44 : 64, small = phone ? 20 : 22;
  const mkv = lerp(big, small, RM ? 1 : smooth(mk)).toFixed(1) + 'px';
  if (mark._mk !== mkv) { mark._mk = mkv; mark.style.setProperty('--mk', mkv); }
  css(wm, 'opacity', (RM ? 1 : mk).toFixed(3));
  css(wm, 'transform', `translateX(${((1 - (RM ? 1 : mk)) * -6).toFixed(2)}px)`);
  let pr = -1;
  if (y < vTop + vLen + 1) pr = u / 5.2;
  else if (rPinned) pr = p;
  css(prog, 'opacity', pr < 0 ? '0' : '1');
  if (pr >= 0) css(prog, 'transform', `scaleX(${pr.toFixed(4)})`);
  css(prog, 'background', rPinned && inkDark ? '#101215' : '');

  // section en cours dans la navigation
  let cur = null;
  navStops.forEach(({ a, sec }) => { if (sec && sec.getBoundingClientRect().top < VH * .45) cur = a; });
  navLinks.forEach(({ a }) => { if ((a === cur) !== a.hasAttribute('aria-current')) a === cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });

  hooks.forEach(f => f(now, y));
}

/* ================= CHARGEMENT ================= */
const loader = $('#loader'), vid = $('#introVid'), ldBar = $('#ldBar'), ldPct = $('#ldPct');
let vidDone = false;
const t0 = performance.now();
function finishLoader() {
  if (loaderDone) return;
  loaderDone = true; introStart = performance.now();
  loader.classList.add('out');
  document.body.classList.remove('is-loading');
  measure();
  setTimeout(() => { try { vid.pause(); } catch (e) {} vid.removeAttribute('src'); vid.load(); }, 1000);
}
function loaderTick() {
  if (loaderDone) return;
  const k = clamp(vLoaded / INTRO_SET);
  ldBar.style.transform = `scaleX(${k})`; ldPct.textContent = Math.round(k * 100);
  const elapsed = performance.now() - t0;
  if ((vidDone && VILLA.ok[0] && (k >= 1 || elapsed > 9000)) || elapsed > 14000) { finishLoader(); return; }
  setTimeout(loaderTick, 100);
}
vid.addEventListener('ended', () => { vidDone = true; });
vid.addEventListener('error', () => { vidDone = true; });
$('#ldSkip').addEventListener('click', () => { vidDone = true; if (VILLA.ok[0]) finishLoader(); });
loader.addEventListener('click', () => { vidDone = true; if (VILLA.ok[0]) finishLoader(); });
if (RM) vidDone = true;
else vid.play().catch(() => { vidDone = true; });

measure();
scrollTo(0, 0);
pump();
loaderTick();
requestAnimationFrame(t => { last = t; frame(t); });
addEventListener('load', measure);
if (document.fonts) document.fonts.ready.then(measure);

/* ================= CHAMBRES : l'étage roule comme un compteur ================= */
const ROOMS = [
  { name: 'Chambre Vallée', the: 'la Chambre Vallée', floor: 2, max: 2, rate: 189, code: 'V', note: 'La Chambre Vallée accueille deux personnes.' },
  { name: 'Suite Cheminée', the: 'la Suite Cheminée', floor: 4, max: 3, rate: 329, code: 'C', note: 'La Suite Cheminée accueille trois personnes.' },
  { name: 'Penthouse Sommet', the: 'le Penthouse Sommet', floor: 6, max: 4, rate: 690, code: 'S', note: 'Le Penthouse Sommet accueille quatre personnes.' }
];
const floorOdo = makeOdo($('#floorOdo'), 2, false);
let floorT = 2, floorV = 2, roomSel = 0;
const roomBtns = $$('.room'), roomImgs = $$('#roomPics img'), roomBook = $('#roomBook');
function selectRoom(r, fromForm) {
  roomSel = r;
  roomBtns.forEach((b, i) => { b.classList.toggle('on', i === r); b.setAttribute('aria-selected', i === r); b.tabIndex = i === r ? 0 : -1; });
  roomImgs.forEach((im, i) => im.classList.toggle('on', i === r));
  floorT = ROOMS[r].floor;
  roomBook.textContent = `Réserver ${ROOMS[r].name.startsWith('Penthouse') ? 'le' : 'la'} ${ROOMS[r].name}`;
  if (!fromForm) { const radio = $(`input[name="room"][value="${r}"]`); if (radio) { radio.checked = true; setRoom(r); } }
}
roomBtns.forEach((b, i) => {
  b.addEventListener('click', () => selectRoom(i));
  b.addEventListener('mouseenter', () => { if (matchMedia('(hover:hover)').matches) selectRoom(i); });
  b.addEventListener('keydown', e => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
    e.preventDefault(); const n = (i + d + 3) % 3; selectRoom(n); roomBtns[n].focus();
  });
});
floorOdo(2);
hooks.push((now) => {
  if (Math.abs(floorT - floorV) < .001) return;
  floorV = RM ? floorT : floorV + (floorT - floorV) * .09;
  if (Math.abs(floorT - floorV) < .002) floorV = floorT;
  floorOdo(floorV);
});

/* ================= EXPÉRIENCES : défilement horizontal ================= */
const hsSec = $('#experiences'), hsTrack = $('#hsTrack'), hsN = $('#hsN');
let hsX = 0;
hooks.push(() => {
  const r = hsSec.getBoundingClientRect();
  const len = hsSec.offsetHeight - VH;
  if (r.top > VH || r.bottom < 0) return;
  const k = clamp(-r.top / len);
  const max = Math.max(0, hsTrack.scrollWidth - innerWidth);
  const tx = -max * (RM ? k : smooth(k) * .25 + k * .75);
  hsX = RM ? tx : hsX + (tx - hsX) * .14;
  css(hsTrack, 'transform', `translate3d(${hsX.toFixed(1)}px,0,0)`);
  const n = String(Math.min(8, 1 + Math.round(k * 7))).padStart(2, '0');
  if (hsN.textContent !== n) hsN.textContent = n;
});

/* ================= LE FILM ================= */
const player = $('#player'), filmVid = $('#filmVid'), plBtn = $('#plBtn');
plBtn.addEventListener('click', () => { filmVid.controls = true; filmVid.muted = false; filmVid.play(); });
filmVid.addEventListener('play', () => player.classList.add('playing'));
filmVid.addEventListener('ended', () => { player.classList.remove('playing'); filmVid.controls = false; });
const finVid = $('#finVid');
if (!RM && 'IntersectionObserver' in window) {
  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { finVid.preload = 'auto'; finVid.play().catch(() => {}); } else finVid.pause();
  }), { rootMargin: '200px' }).observe(finVid);
}
// le film s'arrête si on s'en va
new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting && !filmVid.paused) filmVid.pause(); })).observe(player);

/* ================= RÉSERVATION ================= */
const form = $('#form'), confirmBox = $('#confirm');
const MIN_N = 2;
const DAY = 864e5;
const today = new Date(); today.setHours(0, 0, 0, 0);
const firstMonth = new Date(today.getFullYear(), today.getMonth(), 1);
let view = 0, arr = null, dep = null, hov = null, focusD = new Date(today), guests = 2, room = 0;
const nightsBetween = (a, b) => Math.round((b - a) / DAY);
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const same = (a, b) => a && b && a.getTime() === b.getTime();
const fShort = d => d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
const fMid = d => d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const fLong = d => d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const monthsEl = $('#months'), hint = $('#hint');
const HINT = 'Deux nuits minimum. Choisissez le jour d’arrivée, puis celui du départ.';
const monthCount = () => innerWidth < 900 ? 1 : 2;
const monthOf = i => new Date(firstMonth.getFullYear(), firstMonth.getMonth() + i, 1);

function renderCal(keepFocus) {
  const n = monthCount();
  let h = '';
  for (let m = 0; m < n; m++) {
    const first = monthOf(view + m), y = first.getFullYear(), mo = first.getMonth();
    const days = new Date(y, mo + 1, 0).getDate(), lead = (first.getDay() + 6) % 7;
    h += `<div class="month"><h4>${first.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</h4><div class="grid7" role="grid">`;
    ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'].forEach(w => h += `<span class="wd" aria-hidden="true">${w}</span>`);
    for (let i = 0; i < lead; i++) h += '<span></span>';
    const end = dep || (arr && hov && hov > arr ? hov : null);
    for (let d = 1; d <= days; d++) {
      const dt = new Date(y, mo, d), t = dt.getTime();
      const cls = ['day'];
      const past = dt < today;
      if (same(dt, today)) cls.push('today');
      if (same(dt, arr) || same(dt, dep)) cls.push('sel');
      if (arr && !dep && dt > arr && nightsBetween(arr, dt) < MIN_N) cls.push('dim');
      if (arr && end && t >= arr.getTime() && t <= end.getTime()) {
        cls.push('band'); if (same(dt, arr)) cls.push('band-l'); if (same(dt, end)) cls.push('band-r');
      }
      let lbl = fLong(dt); if (same(dt, arr)) lbl += ', arrivée'; if (same(dt, dep)) lbl += ', départ';
      h += `<button type="button" class="${cls.join(' ')}" data-t="${t}" aria-label="${lbl}" aria-pressed="${same(dt, arr) || same(dt, dep)}" tabindex="${same(dt, focusD) ? 0 : -1}"${past ? ' disabled' : ''}><span>${d}</span></button>`;
    }
    h += '</div></div>';
  }
  monthsEl.innerHTML = h;
  $('#calPrev').disabled = view <= 0;
  $('#calNext').disabled = view >= 23 - (n - 1);
  if (!monthsEl.querySelector('[tabindex="0"]')) { const b = monthsEl.querySelector('.day:not(:disabled)'); if (b) b.tabIndex = 0; }
  if (keepFocus) { const b = monthsEl.querySelector('[tabindex="0"]'); if (b) b.focus(); }
}
function ensureVisible(d) {
  const idx = (d.getFullYear() - firstMonth.getFullYear()) * 12 + d.getMonth() - firstMonth.getMonth();
  const n = monthCount();
  if (idx < view) view = Math.max(0, idx);
  else if (idx > view + n - 1) view = Math.min(23, idx - n + 1);
}
function pick(d) {
  $('#eDates').textContent = '';
  if (!arr || dep || d <= arr) { arr = d; dep = null; hint.textContent = HINT; hint.classList.remove('warn'); }
  else if (nightsBetween(arr, d) < MIN_N) {
    hint.textContent = `Deux nuits minimum : départ le ${fShort(addDays(arr, MIN_N))} ou après.`;
    hint.classList.add('warn');
  } else { dep = d; hint.textContent = HINT; hint.classList.remove('warn'); }
  focusD = d; renderCal(true); refresh();
}
monthsEl.addEventListener('click', e => { const b = e.target.closest('.day'); if (b && !b.disabled) pick(new Date(+b.dataset.t)); });
monthsEl.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse' || !arr || dep) return;
  const b = e.target.closest('.day'); const d = b && !b.disabled ? new Date(+b.dataset.t) : null;
  if (!same(d, hov)) { hov = d; renderCal(false); }
});
monthsEl.addEventListener('pointerleave', () => { if (hov) { hov = null; renderCal(false); } });
monthsEl.addEventListener('keydown', e => {
  const mv = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
  if (!mv) return;
  e.preventDefault();
  let d = addDays(focusD, mv);
  if (d < today) d = new Date(today);
  const lastDay = new Date(firstMonth.getFullYear(), firstMonth.getMonth() + 24, 0);
  if (d > lastDay) d = lastDay;
  focusD = d; ensureVisible(d); renderCal(true);
});
$('#calPrev').addEventListener('click', () => { view = Math.max(0, view - 1); focusD = monthOf(view) < today ? new Date(today) : monthOf(view); renderCal(false); });
$('#calNext').addEventListener('click', () => { view = Math.min(23, view + 1); focusD = monthOf(view); renderCal(false); });
let lastCount = monthCount();
addEventListener('resize', () => { if (monthCount() !== lastCount) { lastCount = monthCount(); view = Math.min(view, 23 - (lastCount - 1)); renderCal(false); } });

const gVal = $('#gVal'), gMinus = $('#gMinus'), gPlus = $('#gPlus');
function setGuests(n) {
  guests = clamp(n, 1, ROOMS[room].max);
  gVal.textContent = guests; gMinus.disabled = guests <= 1; gPlus.disabled = guests >= ROOMS[room].max;
  $('#gNote').textContent = ROOMS[room].note; refresh();
}
function setRoom(r) { room = r; setGuests(guests); }
gMinus.addEventListener('click', () => setGuests(guests - 1));
gPlus.addEventListener('click', () => setGuests(guests + 1));
$$('input[name="room"]').forEach(r => r.addEventListener('change', () => { if (r.checked) { setRoom(+r.value); selectRoom(+r.value, true); } }));

const fmtEur = n => n.toLocaleString('fr-FR') + ' €';
function refresh() {
  $('#dIn').textContent = arr ? fShort(arr) : 'Choisir un jour';
  $('#dOut').textContent = dep ? fShort(dep) : '—';
  const s = $('#summary'), R = ROOMS[room];
  if (!arr) s.textContent = 'Choisissez vos dates pour voir la durée du séjour.';
  else if (!dep) s.textContent = 'Maintenant, choisissez le jour du départ.';
  else {
    const n = nightsBetween(arr, dep);
    s.innerHTML = `<b>${n} nuits</b> · ${guests} voyageur${guests > 1 ? 's' : ''} · ${fMid(arr)} → ${fMid(dep)}<br>${R.name}, étage ${R.floor} · ${fmtEur(n * R.rate)} (tarif d’exemple)`;
  }
}
const fName = $('#fName'), fMail = $('#fMail'), fOk = $('#fOk');
const setErr = (id, msg, input) => { $(id).textContent = msg; if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false'); };
form.addEventListener('submit', e => {
  e.preventDefault();
  let first = null;
  if (!arr || !dep) { setErr('#eDates', arr ? 'Choisissez le jour du départ.' : 'Choisissez les jours d’arrivée et de départ.'); first = first || monthsEl.querySelector('[tabindex="0"]'); } else setErr('#eDates', '');
  if (!fName.value.trim()) { setErr('#eName', 'Dites-nous qui vient.', fName); first = first || fName; } else setErr('#eName', '', fName);
  const m = fMail.value.trim();
  if (!m) { setErr('#eMail', 'Il nous faut un e-mail pour vous répondre.', fMail); first = first || fMail; }
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)) { setErr('#eMail', 'Cet e-mail semble incomplet.', fMail); first = first || fMail; }
  else setErr('#eMail', '', fMail);
  if (!fOk.checked) { setErr('#eOk', 'Cochez la case pour qu’on puisse vous répondre.'); first = first || fOk; } else setErr('#eOk', '');
  if (first) { const st = first.closest('.qs'); if (st) go(+st.dataset.step, true); setTimeout(() => first.focus(), 80); return; }
  const n = nightsBetween(arr, dep), R = ROOMS[room], fn = fName.value.trim().split(/\s+/)[0];
  $('#cH').textContent = `Merci, ${fn}.`;
  $('#keyFloor').textContent = String(R.floor).padStart(2, '0');
  $('#keyName').textContent = `${R.name} · ${fName.value.trim()}`;
  $('#cTxt').textContent = `${n} nuits pour ${guests} voyageur${guests > 1 ? 's' : ''} dans ${R.the}, arrivée le ${fLong(arr)} et départ le ${fLong(dep)}. On vous garde la chambre un jour, le temps de vous écrire à ${m} avec la confirmation.`;
  const dd = String(arr.getDate()).padStart(2, '0'), mm = String(arr.getMonth() + 1).padStart(2, '0');
  $('#cRef').textContent = `Référence ZH-${R.code}${R.floor}-${dd}${mm}-${n}N${guests}`;
  form.hidden = true; confirmBox.hidden = false; confirmBox.focus();
});
$('#cBack').addEventListener('click', () => { confirmBox.hidden = true; form.hidden = false; go(0, true); });
[fName, fMail].forEach(i => i.addEventListener('input', () => { if (i.getAttribute('aria-invalid') === 'true') i.setAttribute('aria-invalid', 'false'); }));
renderCal(false); setGuests(2);

/* ================= RÉSERVATION : une question par écran ================= */
const stepsEl = $('#steps'), stepEls = $$('.qs', stepsEl), dots = $$('#stDots li'), stN = $('#stN'), stBack = $('#stBack'), trail = $('#trail');
let cur = 0;
// les questions s'écrivent mot par mot
$$('.q', stepsEl).forEach(q => { q.innerHTML = q.textContent.trim().split(/[ \t\n]+/).map((w, i) => `<span class="w" style="--i:${i}">${w}</span>`).join(' '); });
const fitH = () => { const on = stepEls[cur]; if (on) stepsEl.style.height = on.offsetHeight + 'px'; };
if ('ResizeObserver' in window) { const ro = new ResizeObserver(fitH); stepEls.forEach(el => ro.observe(el)); }
addEventListener('resize', fitH);
const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function chips() {
  const R = ROOMS[room], c = [];
  if (cur > 0) c.push(R.name);
  if (cur > 1 && arr && dep) c.push(`${fShort(arr)} → ${fShort(dep)} · ${nightsBetween(arr, dep)} nuits`);
  if (cur > 2) c.push(`${guests} voyageur${guests > 1 ? 's' : ''}`);
  if (cur > 3 && fName.value.trim()) c.push(fName.value.trim());
  const html = c.map(t => `<span class="chip">${esc(t)}</span>`).join('');
  if (trail.innerHTML !== html) trail.innerHTML = html;
}
function recap() {
  const R = ROOMS[room], n = arr && dep ? nightsBetween(arr, dep) : 0;
  $('#recap').innerHTML = [
    ['La chambre', `${R.name}<br>étage ${R.floor}`],
    ['Les dates', arr && dep ? `${fShort(arr)} → ${fShort(dep)}` : '—'],
    ['Voyageurs', String(guests)],
    ['Total estimé', n ? fmtEur(n * R.rate) : '—']
  ].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('');
}
function go(n, quiet) {
  n = clamp(n, 0, stepEls.length - 1);
  const back = n < cur;
  stepEls.forEach((el, i) => { el.classList.toggle('on', i === n); el.classList.toggle('back', i !== n && (back ? i > n : i < n)); el.inert = i !== n; });
  dots.forEach((d, i) => { d.classList.toggle('on', i === n); d.classList.toggle('done', i < n); });
  cur = n; stN.textContent = `${n + 1} / ${stepEls.length}`; stBack.disabled = n === 0;
  if (n === 1) renderCal(false);
  if (n === 4) recap();
  chips(); fitH();
  if (!quiet) {
    const r = form.getBoundingClientRect();
    if (r.top < 0 || r.top > innerHeight * .5) scrollTo({ top: scrollY + r.top - 110, behavior: RM ? 'auto' : 'smooth' });
    setTimeout(() => {
      const f = stepEls[n].querySelector(n === 1 ? '.day[tabindex="0"]' : 'input:not([type=radio]),button:not(:disabled)');
      if (f && n !== 0) f.focus({ preventScroll: true });
    }, 450);
  }
}
function check(n) {
  if (n === 1 && (!arr || !dep)) { setErr('#eDates', arr ? 'Choisissez le jour du départ.' : 'Choisissez les jours d’arrivée et de départ.'); return false; }
  if (n === 3) {
    let ok = true;
    if (!fName.value.trim()) { setErr('#eName', 'Dites-nous qui vient.', fName); ok = false; } else setErr('#eName', '', fName);
    const m = fMail.value.trim();
    if (!m) { setErr('#eMail', 'Il nous faut un e-mail pour vous répondre.', fMail); ok = false; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)) { setErr('#eMail', 'Cet e-mail semble incomplet.', fMail); ok = false; }
    else setErr('#eMail', '', fMail);
    if (!fOk.checked) { setErr('#eOk', 'Cochez la case pour qu’on puisse vous répondre.'); ok = false; } else setErr('#eOk', '');
    if (!ok) { const f = stepEls[3].querySelector('[aria-invalid="true"]') || fOk; f.focus(); }
    return ok;
  }
  return true;
}
const next = () => { if (check(cur)) go(cur + 1); };
$$('.g-next', stepsEl).forEach(b => b.addEventListener('click', next));
stBack.addEventListener('click', () => go(cur - 1));
$$('.house', stepsEl).forEach(l => l.addEventListener('click', e => {
  if (e.target.tagName !== 'INPUT') return; // le label renvoie un clic sur la case : on ne compte que celui-là
  setTimeout(() => { if (cur === 0) go(1); }, 380);
}));
form.addEventListener('keydown', e => {
  if (e.key === 'Enter' && cur < 4 && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'BUTTON') { e.preventDefault(); next(); }
});
// les deux dates choisies : on passe à la suite tout seul
monthsEl.addEventListener('click', () => {
  if (cur === 1 && arr && dep) setTimeout(() => { if (cur === 1 && arr && dep) go(2); }, 900);
});
// reflet qui suit le doigt ou la souris
$$('.glass').forEach(g => g.addEventListener('pointermove', e => {
  const r = g.getBoundingClientRect();
  g.style.setProperty('--mx', (e.clientX - r.left) + 'px'); g.style.setProperty('--my', (e.clientY - r.top) + 'px');
}));
// le fond de la réservation glisse un peu au défilement
const resBg = $('.res-bg img');
let resPy = '';
hooks.push(() => {
  const r = resBg.parentNode.getBoundingClientRect(); if (r.bottom < 0 || r.top > VH) return;
  const v = ((r.top + r.height / 2 - VH / 2) * -.08).toFixed(1) + 'px';
  if (v !== resPy) { resPy = v; resBg.style.setProperty('--py', v); }
});
go(0, true);

// « Réserver la chambre » depuis la section chambres
roomBook.addEventListener('click', () => { const radio = $(`input[name="room"][value="${roomSel}"]`); if (radio) { radio.checked = true; setRoom(roomSel); } go(1, true); });

/* ================= MENTIONS (dialogues) ================= */
document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]');
  if (o) { const d = document.getElementById(o.dataset.open); if (d && d.showModal) d.showModal(); return; }
  const c = e.target.closest('[data-close]');
  if (c) { c.closest('dialog').close(); return; }
  if (e.target.tagName === 'DIALOG') e.target.close();
});
})();
