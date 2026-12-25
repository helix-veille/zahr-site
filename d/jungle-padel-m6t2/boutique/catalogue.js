/* Catalogue de la vitrine Jungle Padel. C'est le seul fichier à modifier pour ajouter, changer ou retirer un article.
   prix    : texte affiché ("59,90 €"), ou null si le prix n'est pas encore connu
   tailles : texte affiché ("S, M, L, XL"), ou null si elles ne sont pas encore connues ou si l'article n'en a pas
   grand   : image du milieu, fond transparent, 900 × 1200
   carte   : image de la petite carte, 400 × 520
   photos  : photos de la fiche, dans l'ordre */
window.CATALOGUE = {
  articles: [
    { nom: "Ensemble t‑shirt et short", prix: null, tailles: null, grand: "img/m-ensemble.webp", carte: "img/g-ensemble.webp",
      photos: ["boutique/ensemble-1.jpg", "boutique/ensemble-2.jpg", "boutique/ensemble-4.jpg", "boutique/ensemble-3.jpg"],
      texte: "« Jungle Padel » devant, « À jamais les premiers » dans le dos, et le short assorti. Le t‑shirt et le short sont vendus ensemble." },
    { nom: "Pull à capuche", prix: null, tailles: null, grand: "img/m-pull.webp", carte: "img/g-pull.webp",
      photos: ["boutique/pull-3.jpg", "boutique/pull-2.jpg", "boutique/pull-1.jpg", "boutique/pull-4.jpg"],
      texte: "Noir, avec une grande poche devant, le gorille sur le cœur et « Jungle Padel » le long de la manche." },
    { nom: "Doudoune sans manches", prix: null, tailles: null, grand: "img/m-doudoune.webp", carte: "img/g-doudoune.webp",
      photos: ["boutique/doudoune-3.jpg", "boutique/doudoune-1.jpg", "boutique/doudoune-4.jpg", "boutique/doudoune-2.jpg"],
      texte: "Noire, zip orange et gorille sur le cœur. Elle tient chaud à l'échauffement et laisse les bras libres." },
    { nom: "Casquette", prix: null, tailles: null, grand: "img/m-casquette.webp", carte: "img/g-casquette.webp",
      photos: ["boutique/casquette-4.jpg", "boutique/casquette-3.jpg", "boutique/casquette-1.jpg", "boutique/casquette-2.jpg"],
      texte: "Noire, avec un filet à l'arrière et le gorille du club devant." },
    { nom: "Raquettes adidas", prix: null, tailles: null, grand: "img/m-raquettes.webp", carte: "img/g-raquettes.webp",
      photos: ["club-shop.jpg"],
      texte: "Le mur de raquettes est à l'accueil. Prends-les en main et demande conseil avant de choisir." },
    { nom: "Balles adidas Speed RX", prix: null, tailles: null, grand: "img/m-balles.webp", carte: "img/g-balles.webp",
      photos: ["boutique/balles-adidas-speed-rx.jpg"],
      texte: "Le tube de balles neuves, à prendre au comptoir juste avant ta partie." }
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
