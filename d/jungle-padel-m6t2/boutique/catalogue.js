/* Catalogue de la vitrine Jungle Padel. C'est le seul fichier à modifier pour ajouter, changer ou retirer un article.
   rayon   : onglet du haut
   prix    : texte affiché ("59,90 €"), ou null si le prix n'est pas encore connu
   tailles : texte affiché ("S, M, L, XL"), ou null si elles ne sont pas encore connues ou si l'article n'en a pas
   face    : le gorille qui porte l'article, fond transparent, 680 × 1288
   dos     : le même vu de dos, ou null
   cartes  : une ou deux images pour les cartes qui défilent
   photos  : photos de la fiche, dans l'ordre
   hautes  : les mêmes photos au format 9:16, dans le même ordre (page collection), à omettre s'il n'y en a pas
   campagne: grandes images de la page collection, à omettre s'il n'y en a pas */
window.CATALOGUE = {
  articles: [
    { nom: "Ensemble t‑shirt et short", rayon: "Ensemble", prix: null, tailles: null,
      face: "img/j-ensemble.webp", dos: "img/j-ensemble-dos.webp", cartes: ["boutique/ensemble-3.jpg", "boutique/ensemble-4.jpg"],
      campagne: ["campagne/ensemble.webp"],
      photos: ["boutique/ensemble-1.jpg", "boutique/ensemble-2.jpg", "boutique/ensemble-4.jpg", "boutique/ensemble-3.jpg"],
      hautes: ["boutique/v/ensemble-1.webp", "boutique/v/ensemble-2.webp", "boutique/v/ensemble-4.webp", "boutique/v/ensemble-3.webp"],
      texte: "« Jungle Padel » devant, « À jamais les premiers » dans le dos, et le short assorti. Le t‑shirt et le short sont vendus ensemble." },
    { nom: "Pull à capuche", rayon: "Pull", prix: null, tailles: null,
      face: "img/j-pull.webp", dos: "img/j-pull-dos.webp", cartes: ["boutique/pull-1.jpg", "boutique/pull-2.jpg"],
      campagne: ["campagne/gorille-pull.webp", "campagne/pull.webp"],
      photos: ["boutique/pull-2.jpg", "boutique/pull-1.jpg", "boutique/pull-3.jpg", "boutique/pull-4.jpg"],
      hautes: ["boutique/v/pull-2.webp", "boutique/v/pull-1.webp", "boutique/v/pull-3.webp", "boutique/v/pull-4.webp"],
      texte: "Noir, avec une grande poche devant, le gorille sur le cœur et « Jungle Padel » le long de la manche. Parfait pour arriver au club, et pour rester après le match." },
    { nom: "Doudoune sans manches", rayon: "Doudoune", prix: null, tailles: null,
      face: "img/j-doudoune.webp", dos: null, cartes: ["boutique/doudoune-2.jpg", "boutique/doudoune-3.jpg"],
      campagne: ["campagne/gorille-doudoune.webp", "campagne/doudoune.webp"],
      photos: ["boutique/doudoune-3.jpg", "boutique/doudoune-1.jpg", "boutique/doudoune-4.jpg", "boutique/doudoune-2.jpg"],
      hautes: ["boutique/v/doudoune-3.webp", "boutique/v/doudoune-1.webp", "boutique/v/doudoune-4.webp", "boutique/v/doudoune-2.webp"],
      texte: "Noire, zip orange et gorille sur le cœur. Tu gardes le chaud à l'échauffement, et les bras libres." },
    { nom: "Casquette", rayon: "Casquette", prix: null, tailles: null,
      face: "img/j-casquette.webp", dos: null, cartes: ["boutique/casquette-3.jpg", "boutique/casquette-2.jpg"],
      campagne: ["campagne/gorille-casquette.webp", "campagne/casquette.webp"],
      photos: ["boutique/casquette-4.jpg", "boutique/casquette-3.jpg", "boutique/casquette-1.jpg", "boutique/casquette-2.jpg"],
      hautes: ["boutique/v/casquette-4.webp", "boutique/v/casquette-3.webp", "boutique/v/casquette-1.webp", "boutique/v/casquette-2.webp"],
      texte: "Noire, avec un filet à l'arrière et le gorille du club devant. Sur le terrain comme en dehors, on sait d'où tu viens." },
    { nom: "Raquettes adidas", rayon: "Matériel", prix: null, tailles: null,
      face: "img/j-raquette.webp", dos: null, cartes: ["boutique/raquette-adidas.jpg"], photos: ["boutique/raquette-adidas.jpg", "club-shop.jpg"],
      texte: "Le mur de raquettes est à l'accueil. Prends-les en main et demande conseil avant de choisir." },
    { nom: "Balles adidas Speed RX", rayon: "Matériel", prix: null, tailles: null,
      face: "img/j-balles.webp", dos: null, cartes: ["boutique/balles-adidas-speed-rx.jpg"], photos: ["boutique/balles-adidas-speed-rx.jpg"],
      texte: "Le tube de balles neuves, à prendre au comptoir juste avant ta partie." }
  ],
  carte: [
    { nom: "Softs et jus", texte: "Sodas, jus de fruits, boissons énergisantes", prix: null },
    { nom: "Bières", texte: "À la pression, bien fraîches", prix: null },
    { nom: "Petite faim", texte: "Planches et salades, à demander au comptoir", prix: null }
  ]
};
