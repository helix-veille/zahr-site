/* Catalogue de la vitrine Jungle Padel. C'est le seul fichier à modifier pour ajouter, changer ou retirer un article.
   prix     : texte affiché ("59,90 €"), ou null si le prix n'est pas encore connu
   photos   : liste de chemins depuis la page (["boutique/mon-article.jpg"]), la première sert de couverture ; [] si aucune
   tailles  : liste (["S", "M", "L"]), ou [] si l'article n'en a pas
   badge    : petit texte sur la photo ("Nouveau", "Location"), ou null
   Un article sans photo s'affiche avec un visuel d'attente. */
window.CATALOGUE = {
  rayons: [
    { id: "vetements", nom: "Vêtements" },
    { id: "raquettes", nom: "Raquettes" },
    { id: "balles", nom: "Balles" }
  ],
  articles: [
    { rayon: "vetements", nom: "Ensemble t‑shirt et short", photos: ["boutique/ensemble-1.jpg", "boutique/ensemble-2.jpg", "boutique/ensemble-4.jpg", "boutique/ensemble-3.jpg"], prix: null, tailles: [], badge: null,
      texte: "« Jungle Padel » devant, « À jamais les premiers » dans le dos, et le short assorti. Le t-shirt et le short sont vendus ensemble." },
    { rayon: "vetements", nom: "Pull à capuche", photos: ["boutique/pull-3.jpg", "boutique/pull-2.jpg", "boutique/pull-1.jpg", "boutique/pull-4.jpg"], prix: null, tailles: [], badge: null,
      texte: "Noir, avec une grande poche devant, le gorille sur le cœur et « Jungle Padel » le long de la manche." },
    { rayon: "vetements", nom: "Doudoune sans manches", photos: ["boutique/doudoune-3.jpg", "boutique/doudoune-1.jpg", "boutique/doudoune-4.jpg", "boutique/doudoune-2.jpg"], prix: null, tailles: [], badge: null,
      texte: "Noire, zip orange et gorille sur le cœur. Elle tient chaud à l'échauffement et laisse les bras libres." },
    { rayon: "vetements", nom: "Casquette", photos: ["boutique/casquette-4.jpg", "boutique/casquette-3.jpg", "boutique/casquette-1.jpg", "boutique/casquette-2.jpg"], prix: null, tailles: [], badge: null,
      texte: "Noire, avec un filet à l'arrière et le gorille du club devant." },
    { rayon: "raquettes", nom: "Raquettes adidas", photos: ["club-shop.jpg"], prix: null, tailles: [], badge: null,
      texte: "Le mur de raquettes est à l'accueil. Prends-les en main et demande conseil avant de choisir." },
    { rayon: "balles", nom: "Balles adidas Speed RX", photos: ["boutique/balles-adidas-speed-rx.jpg"], prix: null, tailles: [], badge: null,
      texte: "Le tube de balles neuves, à prendre au comptoir juste avant ta partie." },
    { rayon: "raquettes", nom: "Raquette à louer", photos: [], prix: "3 €", tailles: [], badge: "Location",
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
