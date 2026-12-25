/* Catalogue de la vitrine Jungle Padel. C'est le seul fichier à modifier pour ajouter, changer ou retirer un article.
   prix     : texte affiché ("59,90 €"), ou null si le prix n'est pas encore connu
   photo    : chemin depuis la page ("boutique/mon-article.jpg"), ou null
   tailles  : liste (["S", "M", "L"]), ou [] si l'article n'en a pas
   badge    : petit texte sur la photo ("Nouveau", "Location"), ou null
   Un article sans photo s'affiche avec un visuel d'attente. */
window.CATALOGUE = {
  rayons: [
    { id: "raquettes", nom: "Raquettes" },
    { id: "vetements", nom: "Vêtements" },
    { id: "balles", nom: "Balles" }
  ],
  articles: [
    { rayon: "raquettes", nom: "Raquettes adidas", photo: "club-shop.jpg", prix: null, tailles: [], badge: null,
      texte: "Le mur de raquettes est à l'accueil. Prends-les en main et demande conseil avant de choisir." },
    { rayon: "vetements", nom: "Vêtements de padel", photo: null, prix: null, tailles: [], badge: null,
      texte: "Les tenues en vente au club. Passe à l'accueil pour voir les modèles et les tailles." },
    { rayon: "balles", nom: "Balles adidas Speed RX", photo: "boutique/balles-adidas-speed-rx.jpg", prix: null, tailles: [], badge: null,
      texte: "Le tube de balles neuves, à prendre au comptoir juste avant ta partie." },
    { rayon: "raquettes", nom: "Raquette à louer", photo: null, prix: "3 €", tailles: [], badge: "Location",
      texte: "Tu débutes ou tu as oublié la tienne ? Loue une raquette à l'accueil pour ta partie." }
  ],
  carte: [
    { nom: "Planche charcuterie", texte: "À partager après le match", prix: null },
    { nom: "Planche fromage", texte: "La même, version fromage", prix: null },
    { nom: "Planche mixte", texte: "Charcuterie et fromage", prix: null },
    { nom: "Salade à composer", texte: "Tu choisis tes ingrédients au comptoir", prix: null },
    { nom: "Softs et jus", texte: "Sodas, jus de fruits, boissons énergisantes", prix: null },
    { nom: "Bières", texte: "À la pression, bien fraîches", prix: null }
  ]
};
