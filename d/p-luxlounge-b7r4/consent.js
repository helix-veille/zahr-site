/* Bandeau cookies LUX : Accepter / Refuser / Personnaliser, aussi simple de refuser que d'accepter.
   Aucun traceur n'est chargé avant le consentement. Le choix est gardé 6 mois (stockage local du navigateur).
   Pour ajouter plus tard une mesure d'audience : window.luxCookies.onConsent('audience', () => { ...charger l'outil... }) */
(function () {
  var KEY = 'lux-consent', MAX = 182 * 24 * 3600 * 1000, cbs = {};
  function read() { try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && Date.now() - v.t < MAX) return v; } catch (e) {} return null; }
  function save(c) { var v = {t: Date.now(), audience: !!c.audience}; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} fire(v); close(); }
  function fire(v) { Object.keys(cbs).forEach(function (k) { if (v[k]) cbs[k].forEach(function (f) { try { f(); } catch (e) {} }); }); }
  var css = '#lux-ck{position:fixed;left:max(12px,env(safe-area-inset-left,0px));right:max(12px,env(safe-area-inset-right,0px));bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:9999;max-width:560px;margin:0 auto;background:#170c0a;color:#f1e6d6;border:1px solid rgba(207,174,120,.55);box-shadow:0 20px 60px rgba(0,0,0,.6);padding:20px 20px 16px;font:14px/1.55 Inter,system-ui,sans-serif}' +
    '#lux-ck h2{font:600 19px/1.2 Tinos,"Times New Roman",serif;margin:0 0 8px;color:#cfae78}#lux-ck p{margin:0 0 12px;color:rgba(241,230,214,.8)}#lux-ck a{color:#cfae78}' +
    '#lux-ck .r{display:flex;flex-wrap:wrap;gap:8px}#lux-ck button{flex:1 1 140px;min-height:44px;border:1px solid #cfae78;background:transparent;color:#f1e6d6;font:600 12px/1 Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}' +
    '#lux-ck button.p{background:#cfae78;color:#0e0706}#lux-ck button:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    '#lux-ck .opt{border-top:1px solid rgba(241,230,214,.16);margin:4px 0 12px;padding-top:10px}#lux-ck label{display:flex;gap:10px;align-items:flex-start;margin:8px 0}#lux-ck input{margin-top:4px;accent-color:#cfae78;width:18px;height:18px}#lux-ck small{display:block;color:rgba(241,230,214,.6)}';
  var el;
  function open(withOptions) {
    close(); var cur = read() || {audience: false};
    var st = document.createElement('style'); st.textContent = css; st.id = 'lux-ck-css'; document.head.appendChild(st);
    el = document.createElement('div'); el.id = 'lux-ck'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'false'); el.setAttribute('aria-labelledby', 'lux-ck-t');
    el.innerHTML = '<h2 id="lux-ck-t">Vos choix sur les cookies</h2>' +
      '<p>Le LUX utilise uniquement ce qui est nécessaire au fonctionnement du site. Avec votre accord, nous pourrions mesurer l’audience pour améliorer le site. Vous pouvez changer d’avis à tout moment via « Gérer les cookies » en bas de page. <a href="cookies.html">En savoir plus</a></p>' +
      '<div class="opt" ' + (withOptions ? '' : 'hidden') + '><label><input type="checkbox" checked disabled> <span>Nécessaires<small>Mémoriser vos choix sur les cookies. Toujours actifs.</small></span></label>' +
      '<label><input type="checkbox" id="lux-ck-a"' + (cur.audience ? ' checked' : '') + '> <span>Mesure d’audience<small>Statistiques anonymes de visite. Désactivée sans votre accord.</small></span></label></div>' +
      '<div class="r"><button type="button" data-a="refuse">Tout refuser</button><button type="button" data-a="custom">' + (withOptions ? 'Enregistrer mes choix' : 'Personnaliser') + '</button><button type="button" class="p" data-a="accept">Tout accepter</button></div>';
    document.body.appendChild(el);
    el.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a'); if (!a) return;
      if (a === 'accept') save({audience: true});
      else if (a === 'refuse') save({audience: false});
      else if (!withOptions) open(true);
      else save({audience: document.getElementById('lux-ck-a').checked});
    });
  }
  function close() { if (el) { el.remove(); el = null; } var s = document.getElementById('lux-ck-css'); if (s) s.remove(); }
  window.luxCookies = {
    open: function () { open(true); },
    onConsent: function (k, f) { (cbs[k] = cbs[k] || []).push(f); var v = read(); if (v && v[k]) f(); }
  };
  document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-cookies]'); if (t) { e.preventDefault(); open(true); } });
  function init() { if (!read()) open(false); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
