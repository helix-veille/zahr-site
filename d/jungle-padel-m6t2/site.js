(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mod = (a, n) => ((a % n) + n) % n;
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const style = (el, k, v) => { if (el['_' + k] !== v) { el['_' + k] = v; el.style[k] = v; } };

/* ---------- réserver : l'app du téléphone, ou la réservation en ligne sur ordinateur ---------- */
const ua = navigator.userAgent;
const app = /Android/i.test(ua) ? 'https://play.google.com/store/apps/details?id=com.livexperience.junglepadel' : /iPhone|iPad|iPod/i.test(ua) ? 'https://apps.apple.com/fr/app/id6763499773' : '';
if (app) $$('[data-resa]').forEach(a => a.href = app);

/* ---------- ouvert ou fermé, à l'heure du club ---------- */
{ const [h, m] = new Date().toLocaleTimeString('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' }).split(':').map(Number), t = h * 60 + m;
  $('#open').textContent = t >= 450 && t < 1350 ? 'Ouvert maintenant' : 'Fermé, 7j/7'; }

/* ---------- onglets et décor selon la section ---------- */
const tabs = $('#tabs'), pill = $('#pill'), links = $$('#tabs a'), secs = $$('main > section'), rms = $$('.rm');
function placePill() { const on = tabs.querySelector('.on'); pill.style.width = on.offsetWidth + 'px'; pill.style.transform = `translateX(${on.offsetLeft}px)`; }
let cur = null;
function sync() {
  const y = innerHeight * .45, s = secs.filter(x => x.getBoundingClientRect().top <= y).pop() || secs[0];
  if (s === cur) return; cur = s;
  links.forEach(a => { const on = a.hash === '#' + s.id; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
  rms.forEach(r => r.classList.toggle('on', r.dataset.rm === s.dataset.room));
  placePill(); const on = tabs.querySelector('.on');
  tabs.scrollTo({ left: on.offsetLeft - (tabs.clientWidth - on.offsetWidth) / 2, behavior: RM ? 'auto' : 'smooth' });
}
addEventListener('scroll', sync, { passive: true });

/* ---------- vidéos ---------- */
$$('.vid').forEach(w => { const v = w.querySelector('video');
  w.querySelector('.play').addEventListener('click', () => { v.controls = true; v.play().then(() => w.classList.add('on')).catch(() => {}); });
  new IntersectionObserver(e => { if (!e[0].isIntersecting && !v.paused) v.pause(); }).observe(w); });

/* ---------- carte du bar ---------- */
const CAT = window.CATALOGUE;
$('#carte').innerHTML = CAT.carte.map(c => `<div><dt>${esc(c.nom)}<small>${esc(c.texte)}</small></dt>${c.prix ? `<dd>${esc(c.prix)}</dd>` : ''}</div>`).join('');
if (CAT.carte.some(c => !c.prix)) $('#cnote').textContent = 'Carte et prix du jour au comptoir.';

/* ---------- cabine : cartes en arc ---------- */
const ITEMS = CAT.articles, N = ITEMS.length, NC = N * 2, HALF = N;
const prix = it => it.prix || 'Prix au club';
const IMGS = ITEMS.map(() => null);
const need = i => { if (!IMGS[i]) { IMGS[i] = new Image(); IMGS[i].src = ITEMS[i].grand; } return IMGS[i]; };
const arc = $('#arc'), cards = [];
for (let i = 0; i < NC; i++) {
  const it = ITEMS[i % N], el = document.createElement('button');
  el.type = 'button'; el.className = 'card glass'; el.setAttribute('aria-label', 'Essayer : ' + it.nom);
  if (i >= N) { el.tabIndex = -1; el.setAttribute('aria-hidden', 'true'); }
  el.innerHTML = `<span class="g"><img src="${esc(it.carte)}" alt="" draggable="false" loading="lazy"></span><span class="nm">${esc(it.nom)}</span><span class="sheen"></span>`;
  el.addEventListener('pointerenter', () => { if (RM) return; el.classList.remove('shine'); void el.offsetWidth; el.classList.add('shine'); });
  el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goTo(i); } });
  arc.appendChild(el); cards.push({ el, seed: i * 1.7 });
}
const doors = $$('#doors .card');

let W, H, XS = [], phone, tall;
function size() {
  W = innerWidth; H = $('#boutique').clientHeight; phone = W < 768; tall = !phone && H > W;
  document.documentElement.style.setProperty('--CW', (phone ? Math.min(W * .32, 170) : tall ? W * .23 : Math.min(W * .15, H * .32)).toFixed(1) + 'px');
  XS = (phone ? [0, .345, .5, .56, .6, .62, .64] : tall ? [0, .33, .46, .53, .58, .6, .62] : [0, .235, .365, .45, .5, .53, .55]).map(v => v * W);
  placePill();
}
const xAt = a => { const i = Math.min(Math.floor(a), XS.length - 2), f = a - i; return XS[i] + (XS[i + 1] - XS[i]) * Math.min(f, 1); };

let pos = 0, target = 0, shown = -1, sx = 0, sy = 0, tsx = 0, tsy = 0, dragging = false;
const place = (c, u, t, seed) => {
  const a = Math.abs(u), sg = Math.sign(u) || 1; let s, z, op = 1, ry;
  if (a < 1) { s = .55 + .45 * a; z = -260 * (1 - a); op = a; ry = -sg * 16 * a; }
  else { s = 1 / (1 + .3 * Math.pow(a - 1, 1.15)); z = -110 * (a - 1); ry = -sg * (16 + 9 * Math.min(2, a - 1)); }
  if (a > 3.4) op = Math.max(0, 1 - (a - 3.4) / .8);
  const bob = RM ? 0 : Math.sin(t * 1.1 + seed) * H * .006 * Math.min(1, a);
  style(c, 'transform', `translate(${(sg * xAt(a)).toFixed(1)}px,${(bob - (1 - s) * H * .04).toFixed(1)}px) perspective(1300px) translateZ(${z.toFixed(1)}px) rotateY(${(ry + sx * 10).toFixed(2)}deg) rotateX(${(-sy * 6).toFixed(2)}deg) scale(${s.toFixed(4)})`);
  style(c, 'opacity', op.toFixed(3)); style(c, 'zIndex', a < 1 ? '1' : String(Math.round(100 - 10 * a))); style(c, 'visibility', op < .01 ? 'hidden' : 'visible');
};
const room = $('.room'), ghosts = $$('.ghost'), seen = new Map();
const vis = new IntersectionObserver(es => { es.forEach(e => seen.set(e.target, e.isIntersecting)); go(); });
vis.observe($('#accueil')); vis.observe($('#boutique'));
let raf = 0;
const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
function frame(now) {
  raf = 0; const t = now / 1000, a = seen.get($('#accueil')), b = seen.get($('#boutique'));
  if (!a && !b) return;
  sx += (tsx - sx) * .06; sy += (tsy - sy) * .06;
  if (a) doors.forEach((d, i) => place(d, +d.dataset.u, t, i * 1.7));
  if (b) {
    if (!dragging) pos += RM ? target - pos : (target - pos) * .11;
    cards.forEach((c, i) => place(c.el, mod(i - pos + HALF, NC) - HALF, t, c.seed));
    if (!dragging) { const i = mod(Math.round(target), N); if (i !== shown) tryOn(i); }
    moveCursor();
  }
  style(room, 'transform', `translate3d(${(-sx * 22).toFixed(1)}px,${(-sy * 14).toFixed(1)}px,0)`);
  ghosts.forEach(g => style(g, 'transform', `translate(calc(-50% - ${(sx * 40).toFixed(1)}px),${(-sy * 16).toFixed(1)}px)`));
  go();
}

/* ---------- essayage : le scan ---------- */
const mCur = $('#mCur'), mNext = $('#mNext'), grid = $('#grid'), scan = $('#scan'); let anims = [];
function tryOn(idx) {
  shown = idx; const it = ITEMS[idx], url = `url("${it.grand}")`, img = need(idx);
  need(mod(idx + 1, N)); need(mod(idx - 1, N));
  roll($('#lnName'), it.nom); roll($('#lnPrice'), prix(it)); roll($('#lnSize'), it.tailles || 'Au club'); roll($('#lnNo'), `${idx + 1} sur ${N}`);
  $('#thumbImg').src = it.carte;
  const start = () => {
    if (shown !== idx) return;
    anims.forEach(a => a.cancel()); anims = [];
    const done = () => { mCur.style.backgroundImage = url; mCur.style.opacity = 1; anims.forEach(a => a.cancel()); anims = []; };
    if (RM) return done();
    mNext.style.backgroundImage = url; grid.style.setProperty('--mask', url);
    const E = 'cubic-bezier(.65,0,.35,1)', o = { duration: 950, easing: E, fill: 'forwards' };
    const clip = mNext.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], o);
    anims.push(clip, mCur.animate([{ clipPath: 'inset(0% 0 0 0)' }, { clipPath: 'inset(100% 0 0 0)' }], o),
      grid.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)', offset: .5 }, { clipPath: 'inset(100% 0 0 0)' }], { ...o, duration: 1092 }),
      scan.animate([{ top: '0%', transform: 'scaleX(.2)', opacity: 0 }, { top: '6%', transform: 'scaleX(1)', opacity: 1, offset: .08 }, { top: '94%', transform: 'scaleX(1)', opacity: 1, offset: .92 }, { top: '100%', transform: 'scaleX(.2)', opacity: 0 }], o));
    clip.onfinish = done;
  };
  img.complete ? start() : img.addEventListener('load', start, { once: true });
}
const ROLL = 'cubic-bezier(.2,.8,.2,1)';
function roll(box, text) {
  const old = box.querySelector('span:last-child'); if (old.textContent === text) return;
  const nu = document.createElement('span'); nu.textContent = text;
  if (RM || !old.textContent) { box.replaceChildren(nu); return; }
  box.appendChild(nu);
  old.animate([{ transform: 'none' }, { transform: 'translateY(-110%)' }], { duration: 620, easing: ROLL, fill: 'forwards' }).onfinish = () => old.remove();
  nu.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], { duration: 620, easing: ROLL });
}

/* ---------- glisser, toucher, flèches ---------- */
const stage = $('#stage'); let p0, x0, lastX, lastT, vel, moved, downCard;
const goTo = i => { target = Math.round(pos + mod(i - pos + HALF, NC) - HALF); };
const step = d => { target = Math.round(target) + d; };
stage.addEventListener('pointerdown', e => { dragging = true; p0 = pos; x0 = lastX = e.clientX; lastT = performance.now(); vel = moved = 0; downCard = e.target.closest('.card'); stage.setPointerCapture(e.pointerId); });
stage.addEventListener('pointermove', e => { if (!dragging) return;
  const now = performance.now(), v = (e.clientX - lastX) / Math.max(1, now - lastT); vel = vel * .6 + v * .4; lastX = e.clientX; lastT = now;
  moved = Math.max(moved, Math.abs(e.clientX - x0)); pos = p0 - (e.clientX - x0) / XS[1]; });
stage.addEventListener('pointerup', () => { if (!dragging) return; dragging = false;
  if (performance.now() - lastT > 90) vel = 0;
  if (moved < 6) { if (downCard) goTo(cards.findIndex(c => c.el === downCard)); } else target = Math.round(pos - vel * 3.2); });
stage.addEventListener('pointercancel', () => { dragging = false; target = Math.round(pos); });
$('#prev').addEventListener('click', () => step(-1)); $('#next').addEventListener('click', () => step(1));
addEventListener('keydown', e => { if (cur && cur.id === 'boutique' && !fiche.open) { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); } });

/* ---------- curseur de la cabine ---------- */
const c = $('#cur'); let mx = 0, my = 0, cx = 0, cy = 0;
addEventListener('pointermove', e => { tsx = (e.clientX / innerWidth - .5) * 2 * .5; tsy = (e.clientY / innerHeight - .5) * 2 * .5; mx = e.clientX; my = e.clientY;
  if (e.pointerType !== 'mouse') return; const s = e.target.closest && e.target.closest('#stage'); c.classList.toggle('in', !!s);
  const el = s && document.elementFromPoint(mx, my), k = el && el.closest('.card'); c.classList.toggle('try', !!k && !dragging); c.classList.toggle('drag', dragging || (!!s && !k)); }, { passive: true });
function moveCursor() { cx += (mx - cx) * .28; cy += (my - cy) * .28; style(c, 'transform', `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px)`); }

/* ---------- fiche article ---------- */
const fiche = $('#fiche');
$('#see').addEventListener('click', () => { const it = ITEMS[Math.max(0, shown)];
  fiche.innerHTML = `<button type="button" class="fx" aria-label="Fermer"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><div class="fg"><div><img class="fbig" src="${esc(it.photos[0])}" alt="${esc(it.nom)}">${it.photos.length > 1 ? `<div class="fv">${it.photos.map((u, i) => `<button type="button" data-u="${esc(u)}" aria-pressed="${!i}" aria-label="Photo ${i + 1} sur ${it.photos.length}"><img src="${esc(u)}" alt=""></button>`).join('')}</div>` : ''}</div>
  <div class="ft"><h3 id="fnom">${esc(it.nom)}</h3><p class="fp">${esc(prix(it))}${it.tailles ? ' · ' + esc(it.tailles) : ''}</p><p>${esc(it.texte)}</p><p>En vente à l'accueil, tous les jours de 7h30 à 22h30.</p><div class="stores"><a class="btn" href="tel:+33685849948">Appeler le club</a><a class="btn line" href="mailto:junglepadel.flassans@gmail.com?subject=${encodeURIComponent('Boutique : ' + it.nom)}">Écrire au club</a></div></div></div>`;
  fiche.showModal(); });
fiche.addEventListener('click', e => { if (e.target === fiche || e.target.closest('.fx')) return fiche.close();
  const b = e.target.closest('.fv button'); if (!b) return; fiche.querySelector('.fbig').src = b.dataset.u;
  fiche.querySelectorAll('.fv button').forEach(x => x.setAttribute('aria-pressed', x === b)); });

addEventListener('resize', size); size(); sync(); document.fonts && document.fonts.ready.then(placePill); go();
})();
