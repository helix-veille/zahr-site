/* Catalogue de la vitrine Jungle Padel. C'est le seul fichier à modifier pour ajouter, changer ou retirer un article.
   prix    : texte affiché ("59,90 €"), ou null si le prix n'est pas encore connu
   tailles : texte affiché ("S, M, L, XL"), ou null si elles ne sont pas encore connues ou si l'article n'en a pas
   photos  : la première s'affiche dans la grille, la deuxième au survol, toutes dans la fiche */
window.CATALOGUE = {
  articles: [
    { nom: "Ensemble t‑shirt et short", prix: null, tailles: null,
      photos: ["photos/ensemble-1.webp", "photos/ensemble-2.webp", "photos/ensemble-3.webp", "photos/ensemble-4.webp"],
      texte: "« Jungle Padel » devant, « À jamais les premiers » dans le dos, et le short assorti. Le t‑shirt et le short sont vendus ensemble." },
    { nom: "Pull à capuche", prix: null, tailles: null,
      photos: ["photos/pull-3.webp", "photos/pull-4.webp", "photos/pull-2.webp", "photos/pull-1.webp"],
      texte: "Noir, avec une grande poche devant, le gorille sur le cœur et « Jungle Padel » le long de la manche. Parfait pour arriver au club, et pour rester après le match." },
    { nom: "Doudoune sans manches", prix: null, tailles: null,
      photos: ["photos/doudoune-4.webp", "photos/doudoune-3.webp", "photos/doudoune-2.webp", "photos/doudoune-1.webp"],
      texte: "Noire, zip orange et gorille sur le cœur. Tu gardes le chaud à l'échauffement, et les bras libres." },
    { nom: "Casquette", prix: null, tailles: null,
      photos: ["photos/casquette-4.webp", "photos/casquette-3.webp", "photos/casquette-1.webp", "photos/casquette-2.webp"],
      texte: "Noire, avec un filet à l'arrière et le gorille du club devant. Sur le terrain comme en dehors, on sait d'où tu viens." },
    { nom: "Raquettes adidas", prix: null, tailles: null, photos: ["photos/mur-raquettes.webp"],
      texte: "Le mur de raquettes est à l'accueil. Prends-les en main et demande conseil avant de choisir." },
    { nom: "Balles adidas Speed RX", prix: null, tailles: null, photos: ["photos/mur-balles.webp"],
      texte: "Le tube de balles neuves, à prendre au comptoir juste avant ta partie." }
  ],
  carte: [
    { nom: "Softs et jus", texte: "Sodas, jus de fruits, boissons énergisantes", prix: null },
    { nom: "Bières", texte: "À la pression, bien fraîches", prix: null },
    { nom: "Petite faim", texte: "Planches et salades, à demander au comptoir", prix: null }
  ]
};
