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

/* ---------- onglets et décor selon la section ---------- */
const tabs = $('#tabs'), links = $$('#tabs a'), secs = $$('main > section'), rms = $$('.rm');
function placePill() { $$('.tabs').forEach(t => { const on = t.querySelector('.on'), p = t.querySelector('.pill'); if (on) { p.style.width = on.offsetWidth + 'px'; p.style.transform = `translateX(${on.offsetLeft}px)`; } }); }
let cur = null;
function sync() {
  const y = innerHeight * .45, s = secs.filter(x => x.getBoundingClientRect().top <= y).pop() || secs[0], id = s.id === 'shooting' ? 'accueil' : s.id;
  if (s === cur) return; cur = s;
  links.forEach(a => { const on = a.hash === '#' + id; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
  rms.forEach(r => r.classList.toggle('on', r.dataset.rm === s.dataset.room));
  document.body.classList.toggle('in-scene', s.id === 'accueil');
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
const IMGS = {};
const need = u => { if (u && !IMGS[u]) { IMGS[u] = new Image(); IMGS[u].src = u; } return IMGS[u]; };
const arc = $('#arc'), cards = [];
for (let i = 0; i < NC; i++) {
  // chaque article a deux cartes dans l'arc : on y met deux photos différentes
  const it = ITEMS[i % N], el = document.createElement('button'), src = it.cartes[i < N ? 0 : it.cartes.length - 1];
  el.type = 'button'; el.className = 'card glass'; el.setAttribute('aria-label', 'Essayer : ' + it.nom);
  if (i >= N) { el.tabIndex = -1; el.setAttribute('aria-hidden', 'true'); }
  el.innerHTML = `<span class="g"><img src="${esc(src)}" alt="" draggable="false"></span><span class="nm">${esc(it.nom)}</span><span class="sheen"></span>`;
  el.addEventListener('pointerenter', () => { if (RM) return; el.classList.remove('shine'); void el.offsetWidth; el.classList.add('shine'); });
  el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goTo(i); } });
  arc.appendChild(el); cards.push({ el, seed: i * 1.7 });
}

/* ---------- rayons ---------- */
const cats = $('#cats'), RAYONS = [...new Set(ITEMS.map(i => i.rayon))];
RAYONS.forEach((n, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; if (!i) b.className = 'on'; b.setAttribute('aria-pressed', String(!i));
  b.addEventListener('click', () => goTo(ITEMS.findIndex(x => x.rayon === n))); cats.appendChild(b); });
function setRayon(n) { cats.querySelectorAll('button').forEach(b => { const on = b.textContent === n; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); placePill(); }

let W, H, XS = [], phone, tall;
function size() {
  W = innerWidth; H = $('#accueil').clientHeight; phone = W < 768; tall = !phone && H > W;
  document.documentElement.style.setProperty('--CW', (phone ? Math.min(W * .32, 170) : tall ? W * .2 : Math.min(W * .148, H * .33)).toFixed(1) + 'px');
  XS = (phone ? [0, .345, .5, .56, .6, .62, .64] : tall ? [0, .33, .46, .53, .58, .6, .62] : [0, .215, .345, .432, .49, .52, .54]).map(v => v * W);
  placePill();
}
const xAt = a => { const i = Math.min(Math.floor(a), XS.length - 2), f = a - i; return XS[i] + (XS[i + 1] - XS[i]) * Math.min(f, 1); };

let pos = 0, target = 0, shown = -1, dos = false, intro = RM ? 1 : 0, sx = 0, sy = 0, tsx = 0, tsy = 0, dragging = false;
const place = (c, u, t, seed) => {
  const a = Math.abs(u), sg = Math.sign(u) || 1; let s, z, op = 1, ry;
  if (a < 1) { s = .55 + .45 * a; z = -260 * (1 - a); op = a; ry = -sg * 16 * a; }
  else { s = 1 / (1 + .3 * Math.pow(a - 1, 1.15)); z = -110 * (a - 1); ry = -sg * (16 + 9 * Math.min(2, a - 1)); }
  if (a > 3.4) op = Math.max(0, 1 - (a - 3.4) / .8);
  const ie = 1 - Math.pow(1 - intro, 3); op *= ie;
  const bob = RM ? 0 : Math.sin(t * 1.1 + seed) * H * .006 * Math.min(1, a);
  style(c, 'transform', `translate(${(sg * xAt(a) * ie).toFixed(1)}px,${(bob - (1 - s) * H * .04).toFixed(1)}px) perspective(1300px) translateZ(${z.toFixed(1)}px) rotateY(${(ry + sx * 10).toFixed(2)}deg) rotateX(${(-sy * 6).toFixed(2)}deg) scale(${(s * (.6 + .4 * ie)).toFixed(4)})`);
  style(c, 'opacity', op.toFixed(3)); style(c, 'zIndex', a < 1 ? '1' : String(Math.round(100 - 10 * a))); style(c, 'visibility', op < .01 ? 'hidden' : 'visible');
};
const room = $('.room'), ghost = $('.ghost'), letters = [...ghost.children]; let seen = true;
new IntersectionObserver(e => { seen = e[0].isIntersecting; go(); }).observe($('#accueil'));
let raf = 0;
const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
function frame(now) {
  raf = 0; if (!seen) return;
  if (intro < 1) { intro = Math.min(1, intro + .012); const k = Math.pow(1 - intro, 3); letters.forEach((l, i) => style(l, 'transform', `translateY(${(k * (60 + 30 * i)).toFixed(1)}px)`)); }
  sx += (tsx - sx) * .06; sy += (tsy - sy) * .06;
  if (!dragging) pos += RM ? target - pos : (target - pos) * .11;
  cards.forEach((c, i) => place(c.el, mod(i - pos + HALF, NC) - HALF, now / 1000, c.seed));
  if (!dragging) { const i = mod(Math.round(target), N); if (i !== shown) { dos = false; tryOn(i); } }
  moveCursor();
  style(room, 'transform', `translate3d(${(-sx * 22).toFixed(1)}px,${(-sy * 14).toFixed(1)}px,0)`);
  style(ghost, 'transform', `translate(calc(-50% - ${(sx * 40).toFixed(1)}px),${(-sy * 16).toFixed(1)}px)`);
  go();
}

/* ---------- essayage : le scan ---------- */
const mCur = $('#mCur'), mNext = $('#mNext'), grid = $('#grid'), scan = $('#scan'), vues = $$('#vues button'); let anims = [];
function tryOn(idx) {
  const it = ITEMS[idx], src = dos ? it.dos : it.face, url = `url("${src}")`, img = need(src), changed = idx !== shown;
  shown = idx; need(it.dos); need(ITEMS[mod(idx + 1, N)].face); need(ITEMS[mod(idx - 1, N)].face);
  if (changed) {
    setRayon(it.rayon); roll($('#lnName'), it.nom); roll($('#lnPrice'), prix(it) + (it.tailles ? ' · ' + it.tailles : ''));
    $('#thumbImg').src = it.cartes[0]; $('#vues').hidden = !it.dos;
    $('#dots').innerHTML = it.photos.map((u, i) => `<button type="button" data-i="${i}" aria-label="Photo ${i + 1} : ${esc(it.nom)}"><img src="${esc(u)}" alt=""></button>`).join('');
  }
  vues.forEach((b, i) => { const on = !!i === dos; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  const start = () => {
    if (shown !== idx || src !== (dos ? it.dos : it.face)) return;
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
vues.forEach((b, i) => b.addEventListener('click', () => { if (dos !== !!i) { dos = !!i; tryOn(shown); } }));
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
addEventListener('keydown', e => { if (cur && cur.id === 'accueil' && !fiche.open) { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); } });

/* ---------- curseur de la cabine ---------- */
const c = $('#cur'); let mx = 0, my = 0, cx = 0, cy = 0;
addEventListener('pointermove', e => { tsx = (e.clientX / innerWidth - .5) * 2 * .5; tsy = (e.clientY / innerHeight - .5) * 2 * .5; mx = e.clientX; my = e.clientY;
  if (e.pointerType !== 'mouse') return; const s = e.target.closest && e.target.closest('#stage'); c.classList.toggle('in', !!s);
  const el = s && document.elementFromPoint(mx, my), k = el && el.closest('.card'); c.classList.toggle('try', !!k && !dragging); c.classList.toggle('drag', dragging || (!!s && !k)); }, { passive: true });
function moveCursor() { cx += (mx - cx) * .28; cy += (my - cy) * .28; style(c, 'transform', `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px)`); }

/* ---------- fiche article ---------- */
const fiche = $('#fiche');
function ouvre(it, k = 0) {
  fiche.innerHTML = `<button type="button" class="fx" aria-label="Fermer"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><div class="fg"><div><img class="fbig" src="${esc(it.photos[k])}" alt="${esc(it.nom)}">${it.photos.length > 1 ? `<div class="fv">${it.photos.map((u, i) => `<button type="button" data-u="${esc(u)}" aria-pressed="${i === k}" aria-label="Photo ${i + 1} sur ${it.photos.length}"><img src="${esc(u)}" alt=""></button>`).join('')}</div>` : ''}</div>
  <div class="ft"><h3 id="fnom">${esc(it.nom)}</h3><p class="fp">${esc(prix(it))}${it.tailles ? ' · ' + esc(it.tailles) : ''}</p><p>${esc(it.texte)}</p><p>En vente à l'accueil du club, tous les jours.</p><div class="stores"><a class="btn" href="tel:+33685849948">Appeler le club</a><a class="btn line" href="mailto:junglepadel.flassans@gmail.com?subject=${encodeURIComponent('Boutique : ' + it.nom)}">Écrire au club</a></div></div></div>`;
  fiche.showModal(); }
$('#see').addEventListener('click', () => ouvre(ITEMS[Math.max(0, shown)]));
$('#dots').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ouvre(ITEMS[shown], +b.dataset.i); });
fiche.addEventListener('click', e => { if (e.target === fiche || e.target.closest('.fx')) return fiche.close();
  const b = e.target.closest('.fv button'); if (!b) return; fiche.querySelector('.fbig').src = b.dataset.u;
  fiche.querySelectorAll('.fv button').forEach(x => x.setAttribute('aria-pressed', x === b)); });

/* ---------- la collection, un chapitre par vêtement ---------- */
$('#chaps').innerHTML = ITEMS.map((it, i) => !it.campagne ? '' : `<article class="chap${it.campagne.length < 2 ? ' solo' : ''}"><h3 class="mot" aria-hidden="true">${esc(it.rayon)}</h3><div class="cg">
  ${it.campagne.map(u => `<button type="button" class="gd" data-art="${i}" aria-label="${esc(it.nom)}, voir l'article"><img src="${esc(u)}" width="756" height="1344" alt="" loading="lazy"></button>`).join('')}
  <div class="cote"><div class="glass pan"><h3>${esc(it.nom)}</h3><p>${esc(it.texte)}</p><p class="fp">${esc(prix(it))}${it.tailles ? ' · ' + esc(it.tailles) : ''}</p><div class="stores"><button type="button" class="btn" data-art="${i}" aria-haspopup="dialog">Voir l'article</button></div></div>
  <div class="pt">${it.hautes.slice(0, 2).map((u, k) => `<button type="button" data-art="${i}" data-p="${k}" aria-label="${esc(it.nom)}, photo ${k + 1}"><img src="${esc(u)}" width="720" height="1280" alt="" loading="lazy"></button>`).join('')}</div></div>
</div></article>`).join('') + `<article class="chap"><h3 class="mot" aria-hidden="true">Raquettes</h3><div class="rq">${ITEMS.map((it, i) => it.rayon !== 'Raquettes' ? '' : `<button type="button" data-art="${i}" aria-haspopup="dialog"><img src="${esc(it.photos[0])}" width="895" height="1119" alt="" loading="lazy"><span><b>${esc(it.nom)}</b>${esc(prix(it))}</span></button>`).join('')}</div></article>`;
$$('[data-art]').forEach(b => b.addEventListener('click', () => ouvre(ITEMS[b.dataset.art], +b.dataset.p || 0)));

addEventListener('resize', size); size(); sync(); document.fonts && document.fonts.ready.then(placePill); go();
})();
