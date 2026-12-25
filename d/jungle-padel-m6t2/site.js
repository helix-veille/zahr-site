(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const { articles, carte } = window.CATALOGUE;
const prix = it => (it.prix || 'Prix au club') + (it.tailles ? ' · ' + it.tailles : '');

/* réserver : l'app du téléphone, ou la réservation en ligne sur ordinateur */
const ua = navigator.userAgent;
const app = /Android/i.test(ua) ? 'https://play.google.com/store/apps/details?id=com.livexperience.junglepadel' : /iPhone|iPad|iPod/i.test(ua) ? 'https://apps.apple.com/fr/app/id6763499773' : '';
if (app) $$('[data-resa]').forEach(a => a.href = app);

/* barre du haut */
new IntersectionObserver(e => $('#top').classList.toggle('blanc', !e[0].isIntersecting), { rootMargin: '-64px 0px 0px' }).observe($('#accueil'));

/* collection */
$('#grille').innerHTML = articles.map((it, i) => `<button type="button" class="art" data-art="${i}" data-p="0" aria-haspopup="dialog"><span class="ph">${it.photos.slice(0, 2).map((u, k) => `<img src="${esc(u)}" alt="" width="1080" height="1350" loading="lazy">`).join('')}</span><span class="tx1"><span>${esc(it.nom)}</span><span>${esc(prix(it))}</span></span></button>`).join('');

/* carte du bar */
$('#carte').innerHTML = carte.map(c => `<div><dt>${esc(c.nom)}<small>${esc(c.texte)}</small></dt>${c.prix ? `<dd>${esc(c.prix)}</dd>` : ''}</div>`).join('');
if (carte.some(c => !c.prix)) $('#cnote').textContent = 'Carte et prix du jour au comptoir.';

/* vidéos */
$$('.vid').forEach(w => { const v = w.querySelector('video');
  w.querySelector('.play').addEventListener('click', () => { v.controls = true; v.play().then(() => w.classList.add('on')).catch(() => {}); });
  new IntersectionObserver(e => { if (!e[0].isIntersecting && !v.paused) v.pause(); }).observe(w); });

/* fiche article */
const fiche = $('#fiche');
$$('[data-art]').forEach(b => b.addEventListener('click', () => ouvre(articles[b.dataset.art], +b.dataset.p)));
function ouvre(it, k) {
  fiche.innerHTML = `<button type="button" class="fx" aria-label="Fermer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button><div class="fg"><div><img class="fbig" src="${esc(it.photos[k])}" alt="${esc(it.nom)}">${it.photos.length > 1 ? `<div class="fv">${it.photos.map((u, i) => `<button type="button" data-u="${esc(u)}" aria-pressed="${i === k}" aria-label="Photo ${i + 1} sur ${it.photos.length}"><img src="${esc(u)}" alt=""></button>`).join('')}</div>` : ''}</div>
  <div class="ft"><h3 id="fnom">${esc(it.nom)}</h3><p class="fp">${esc(prix(it))}</p><p>${esc(it.texte)}</p><p>En vente à l'accueil, tous les jours de 7h30 à 22h30.</p><div class="acts"><a class="btn noir" href="tel:+33685849948">Appeler le club</a><a class="btn bord" href="mailto:junglepadel.flassans@gmail.com?subject=${encodeURIComponent('Boutique : ' + it.nom)}">Écrire au club</a></div></div></div>`;
  fiche.showModal(); fiche.scrollTop = 0;
}
fiche.addEventListener('click', e => { if (e.target === fiche || e.target.closest('.fx')) return fiche.close();
  const b = e.target.closest('.fv button'); if (!b) return; fiche.querySelector('.fbig').src = b.dataset.u;
  fiche.querySelectorAll('.fv button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
})();
