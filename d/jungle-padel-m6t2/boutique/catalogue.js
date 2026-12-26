/* Catalogue de la vitrine Jungle Padel. C'est le seul fichier à modifier pour ajouter, changer ou retirer un article.
   rayon   : onglet du haut
   prix    : texte affiché ("59,90 €"), ou null si le prix n'est pas encore connu
   tailles : texte affiché ("S, M, L, XL"), ou null si elles ne sont pas encore connues ou si l'article n'en a pas
   face    : le gorille qui porte l'article, fond transparent, 680 × 1288
   dos     : le même vu de dos, ou null
   cartes  : une ou deux images pour les cartes qui défilent
   photos  : photos de la fiche, dans l'ordre
   hautes  : les mêmes photos au format 9:16, dans le même ordre (page collection), à omettre s'il n'y en a pas
   campagne: les deux grandes images de la page collection ; après une barre |, la zone à garder au cadrage ("50% 88%" = vers le bas)
   cote    : numéros des deux petites photos prises dans hautes (0 = la première), sinon les deux premières */
window.CATALOGUE = {
  articles: [
    { nom: "Ensemble t‑shirt et short", rayon: "Ensemble", prix: null, tailles: null,
      face: "img/j-ensemble.webp", dos: "img/j-ensemble-dos.webp", cartes: ["boutique/ensemble-3.jpg", "boutique/ensemble-4.jpg"],
      campagne: ["campagne/ensemble.webp|50% 30%", "boutique/v/ensemble-1.webp|50% 0%"], cote: [2, 3],
      photos: ["boutique/ensemble-1.jpg", "boutique/ensemble-2.jpg", "boutique/ensemble-4.jpg", "boutique/ensemble-3.jpg"],
      hautes: ["boutique/v/ensemble-1.webp", "boutique/v/ensemble-2.webp", "boutique/v/ensemble-4.webp", "boutique/v/ensemble-3.webp"],
      texte: "« Jungle Padel » devant, « À jamais les premiers » dans le dos, et le short assorti. Le t‑shirt et le short sont vendus ensemble." },
    { nom: "Pull à capuche", rayon: "Pull", prix: null, tailles: null,
      face: "img/j-pull.webp", dos: "img/j-pull-dos.webp", cartes: ["boutique/pull-1.jpg", "boutique/pull-2.jpg"],
      campagne: ["campagne/gorille-pull.webp|50% 88%", "campagne/pull.webp"],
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
      face: "img/j-casquette.webp", dos: null, cartes: ["boutique/casquette-face.jpg"],
      campagne: ["campagne/gorille-casquette.webp|50% 40%", "boutique/v/casquette-1.webp|50% 100%"], cote: [3, 2],
      photos: ["boutique/casquette-face.jpg", "boutique/casquette-1.jpg", "boutique/casquette-2.jpg", "boutique/casquette-3.jpg"],
      hautes: ["boutique/casquette-face.jpg", "boutique/v/casquette-1.webp", "boutique/v/casquette-2.webp", "boutique/v/casquette-3.webp"],
      texte: "Noire, avec un filet à l'arrière et le gorille du club devant. Sur le terrain comme en dehors, on sait d'où tu viens." },
    { nom: "Raquette adidas Cross It", rayon: "Raquettes", prix: null, tailles: null,
      face: "img/j-raquette.webp", dos: null, cartes: ["boutique/raquette-adidas.jpg"], photos: ["boutique/raquette-adidas.jpg", "club-shop.jpg"],
      texte: "Noire, touches vert citron. Elle est sur le mur de l'accueil : prends-la en main et demande conseil avant de choisir." },
    { nom: "Raquette adidas Cross It Team", rayon: "Raquettes", prix: null, tailles: null,
      face: "img/j-raquette-team.webp", dos: null, cartes: ["boutique/raquette-cross-it-team.jpg"], photos: ["boutique/raquette-cross-it-team.jpg", "boutique/mur-raquettes.webp"],
      texte: "Noire brillante, touches rouges. Elle est sur le mur de l'accueil : prends-la en main et demande conseil avant de choisir." },
    { nom: "Raquette adidas Cross It Team Light", rayon: "Raquettes", prix: null, tailles: null,
      face: "img/j-raquette-light.webp", dos: null, cartes: ["boutique/raquette-cross-it-team-light.jpg"], photos: ["boutique/raquette-cross-it-team-light.jpg"],
      texte: "Gris clair, touches corail. Elle est sur le mur de l'accueil : prends-la en main et demande conseil avant de choisir." },
    { nom: "Raquette adidas Metalbone", rayon: "Raquettes", prix: null, tailles: null,
      face: "img/j-raquette-blanche.webp", dos: null, cartes: ["boutique/raquette-metalbone.jpg"], photos: ["boutique/raquette-metalbone.jpg", "boutique/mur-raquettes.webp"],
      texte: "Blanche, motif façon peau de serpent. Elle est sur le mur de l'accueil : prends-la en main et demande conseil avant de choisir." },
    { nom: "Balles adidas Speed RX", rayon: "Balles", prix: "7 €", tailles: null,
      face: "img/j-balles.webp", dos: null, cartes: ["boutique/balles-adidas-speed-rx.jpg"], photos: ["boutique/balles-adidas-speed-rx.jpg"],
      texte: "Le tube de balles neuves, à prendre au comptoir juste avant ta partie." }
  ],
  carte: [
    { nom: "Softs et jus", texte: "Sodas, jus de fruits, boissons énergisantes", prix: null },
    { nom: "Bières", texte: "À la pression, bien fraîches", prix: null },
    { nom: "Petite faim", texte: "Salades fraîches et planches, à demander au comptoir", prix: null }
  ]
};
