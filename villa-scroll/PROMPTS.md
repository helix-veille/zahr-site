# Villa ZAHR : le film au scroll (prompts prêts à coller)

But : **un seul plan-séquence fluide**, comme le site Vellora. La caméra avance sans jamais couper, du terrain vide jusqu'à la piscine de nuit, et c'est le scroll qui la fait avancer.

---

## La règle d'or de la fluidité (à respecter absolument)

1. **D'abord les 11 images, ensuite les vidéos.** Les images sont les « jonctions » du film.
2. **Chaque vidéo part d'une image et arrive sur la suivante** (mode *image de début + image de fin*) :
   vidéo T1 = image 01 → image 02, vidéo T2 = image 02 → image 03, etc.
   La dernière image d'une vidéo est donc exactement la première de la suivante : aucune coupure visible.
3. **Même mouvement partout** : travelling avant lent, vitesse constante, caméra stabilisée, hauteur d'œil. Pas de zoom, pas de rotation brusque, pas d'accélération.
4. **Réglages identiques pour toutes les vidéos** : 16:9, 1080p, 8 secondes, son coupé.
5. **Pas de personnes, pas de texte** dans les images : les textes, c'est le site qui les ajoute.
6. Une image ratée (porte bizarre, voiture avec deux avants, logo déformé) : on la refait **avant** de faire les vidéos.

**Où le faire :**
- **Images** : Gemini (modèle d'image le plus avancé, « Nano Banana Pro ») ou Higgsfield (Nano Banana Pro / Soul).
- **Vidéos** : Google Flow (labs.google/flow, mode « Frames to Video », Veo) ou Higgsfield (mode « Start & End frame », avec Veo ou Kling). Il faut absolument un mode qui accepte **image de début ET image de fin**.

**Garder la même villa d'une image à l'autre :**
- **Dans Gemini**, fais toutes les images dans **la même conversation**, et à partir de l'image 02, joins l'image 01 validée comme référence.
- **Dans Higgsfield**, mets l'image 01 en image de référence pour toutes les suivantes.

---

## ÉTAPE 1 · Les 11 images (16:9)

Chaque prompt est complet : tu le colles tel quel.

### 00 · Le terrain vide
```
Ultra-photorealistic architectural photograph, 16:9. An untouched clifftop plot on the coast of the Var, French Riviera, at golden hour. Ochre earth, pale limestone rocks, a few olive trees and umbrella pines, the Mediterranean Sea far below stretching to the horizon, sky in orange and soft pink. Wide shot, camera slightly elevated, perfectly centered composition: the empty space in the middle is waiting for a building. Calm, majestic, silent. Editorial architecture photography, 24mm lens, straight verticals, soft HDR, 8K. No people, no text, no logos.
```

### 01 · La villa terminée (même cadrage que 00)
```
Use the attached image as the exact base: same camera position, same framing, same cliff, same trees, same sea, same golden hour light. Now an ultra-luxury contemporary architect villa stands in the center: three long horizontal cantilevered volumes in pale cut limestone and black walnut wood slats, ultra-thin black steel frames, floor-to-ceiling glass walls glowing warm amber from inside, a long black marble infinity pool that merges with the sea. Architectural Digest cover quality, ultra-photorealistic, 8K. No people, no text.
```

### 02 · L'arrivée par l'allée
```
Ultra-photorealistic architectural photograph, 16:9, same villa as the attached reference (pale limestone, black walnut, black steel, floor-to-ceiling glass). Eye-level view standing at the start of a long straight driveway of pale gravel, lined with tall Italian cypress trees and bronze fire bowls with real flames. At the end of the driveway, a monumental 5-meter black walnut pivot door, with in its center a brushed brass emblem: a flower made of four rounded teardrop petals meeting at the center, like a four-leaf clover, lit by a grazing spotlight. Golden hour, long shadows, perfect one-point symmetry, camera in the axis of the driveway. 24mm lens, 8K. No people, no text, no letters.
```

### 03 · Le hall
```
Ultra-photorealistic interior architecture photograph, 16:9, same villa as the attached reference. A monumental double-height entrance hall seen from just inside the open walnut pivot door, camera in the central axis at eye level. Mirror-polished Nero Marquina black marble floor with white veins, with a large brushed brass inlay in the center of the floor: a flower of four rounded teardrop petals meeting at the center (four-leaf clover shape). At the back, a monolithic backlit golden onyx reception counter glowing warm. Black walnut slatted ceiling with a hidden amber LED strip, a large sculptural chandelier in brass and hand-blown glass, pale limestone walls. Warm, hushed, luxurious. 24mm lens, 8K. No people, no text.
```

### 04 · La galerie d'art
```
Ultra-photorealistic interior photograph, 16:9, same villa as the attached reference. A long private art gallery, one-point perspective running deep toward the back, camera at eye level in the center. Warm grey lime plaster walls, polished black marble floor reflecting the lights, black walnut ceiling. On both walls, large contemporary abstract paintings in thin brass frames, each lit by a museum spotlight, colors in sage green, deep green-black, off-white and gold. Bronze sculptures on black plinths. At the far end, a floor-to-ceiling window onto the Mediterranean at sunset. 24mm lens, 8K. No people, no text.
```

### 05 · Le warehouse (garage des voitures)
```
Ultra-photorealistic cinematic photograph, 16:9, the underground collector's garage of the same luxury villa. Warehouse style: ultra-glossy black polished concrete floor reflecting everything, raw concrete walls, black steel beams. Graphic neon lines on the ceiling in vivid pink and green, warm amber LED strips at floor level. Three modern hypercars with no badges and no license plates, parked side by side on illuminated turntables: one in sage green, one in satin black, one in champagne gold. A cream bouclé sofa and a wall of switched-off black screens on the side. Night mood, Need-for-Speed-meets-luxury-gallery atmosphere. Camera at eye level, centered. 24mm lens, 8K. No people, no text, no brand logos.
```

### 06 · Le bureau (écran des automatisations)
```
Ultra-photorealistic interior photograph, 16:9, same villa as the attached reference. A glass-walled office at the top of the villa, floating above the Mediterranean at sunset. A monolithic desk in black marble and black walnut, a cognac leather chair. On the main wall, a very large switched-off black screen with a thin brass frame, perfectly front-facing. Black walnut shelves with bronze objects and a small brushed brass sculpture of a four-petal flower (four rounded teardrop petals meeting at the center). Golden grazing light. Camera at eye level, centered on the screen. 24mm lens, 8K. No people, no text.
```

### 07 · L'atelier (identité de marque)
```
Ultra-photorealistic interior photograph, 16:9, same villa as the attached reference. A bright creative design studio: a large black walnut table covered with sage green and gold color swatches, premium paper, black business cards, marble and brass samples. Lime plaster walls, a large black steel industrial glass wall, soft natural light. On the back wall, a large brushed brass emblem: a flower of four rounded teardrop petals meeting at the center. Camera at eye level. 24mm lens, 8K. No people, no text, no letters.
```

### 08 · Le salon ouvert sur la terrasse
```
Ultra-photorealistic interior photograph, 16:9, same villa as the attached reference. A huge living room whose floor-to-ceiling glass walls are fully slid open, so the inside and the terrace become one space. Low cream bouclé sofas, black marble coffee table, a suspended black steel fireplace with a real fire, pale limestone floor continuing outside. Beyond, the black marble infinity pool and the Mediterranean at sunset. Camera at eye level, centered, looking toward the sea. 24mm lens, 8K. No people, no text.
```

### 09 · La piscine
```
Ultra-photorealistic architectural photograph, 16:9, same villa as the attached reference. The long, narrow infinity pool at the edge of the cliff at sunset, lined with black marble, dark mirror-like water merging with the Mediterranean at the horizon. On the bottom of the pool, a large mosaic in gold tiles of a flower with four rounded teardrop petals meeting at the center, lit from below. Pale limestone deck, black walnut sun loungers with cream cushions, ecru parasols, umbrella pines, two bronze fire bowls with real flames. Orange and pink sky, sun touching the horizon. Camera at eye level at the start of the pool, looking along it toward the sea. 24mm lens, 8K. No people, no text.
```

### 10 · Final, heure bleue
```
Ultra-photorealistic architectural photograph, 16:9, same villa as the attached reference. View of the whole villa from the far end of the infinity pool, at blue hour. The villa is fully lit from inside with warm amber light, the fire bowls are burning, the gold four-petal mosaic glows at the bottom of the pool, the first star appears in a deep blue sky. Absolute calm, final image of a film. 24mm lens, 8K. No people, no text.
```

---

## ÉTAPE 2 · Les 10 vidéos (image de début → image de fin)

**Réglages pour toutes les vidéos : 16:9, 1080p, 8 s, son coupé.**
Chaque prompt contient déjà la consigne de fluidité.

| Vidéo | Début | Fin |
|---|---|---|
| T0 | 00 | 01 |
| T1 | 01 | 02 |
| T2 | 02 | 03 |
| T3 | 03 | 04 |
| T4 | 04 | 05 |
| T5 | 05 | 06 |
| T6 | 06 | 07 |
| T7 | 07 | 08 |
| T8 | 08 | 09 |
| T9 | 09 | 10 |

### T0 · La villa se construit
```
Locked-off static camera, no camera movement at all. Hyper-smooth time-lapse of an ultra-luxury villa building itself on the empty clifftop: foundations rise from the earth, limestone walls and black walnut volumes assemble piece by piece, glass panels slide into place, the infinity pool fills with water, warm lights turn on inside. Golden hour light stays constant. Single continuous shot, no cuts, no people, photorealistic, consistent architecture.
```

### T1 · On descend vers l'allée
```
Single continuous drone shot, smooth and slow: the camera glides forward and descends from the wide aerial view of the villa down to eye level, landing gently at the start of the cypress-lined gravel driveway facing the walnut door. Constant speed, steady gimbal, no cuts, no people, no text, photorealistic, consistent architecture and golden hour light.
```

### T2 · La porte s'ouvre, on entre
```
Single continuous shot, slow steady dolly forward at constant speed along the gravel driveway between the cypress trees and fire bowls. The huge walnut pivot door with the brass four-petal emblem slowly swings open and the camera glides through it into the double-height black marble hall. Steady gimbal, eye level, no cuts, no people, no text, photorealistic, consistent architecture and lighting.
```

### T3 · Du hall à la galerie
```
Single continuous shot, slow steady dolly forward at constant speed across the black marble hall, passing over the brass four-petal floor inlay and beside the glowing onyx counter, then a gentle curve into the long art gallery. Steady gimbal, eye level, no cuts, no people, no text, photorealistic, consistent architecture and lighting.
```

### T4 · On descend au warehouse
```
Single continuous shot, slow steady dolly forward at constant speed down the art gallery, then the camera smoothly descends a floating black steel and walnut staircase and arrives in the underground garage lit with pink and green neon, facing the three hypercars. Steady gimbal, no cuts, no people, no text, photorealistic, consistent architecture and lighting.
```

### T5 · L'ascenseur vitré monte au bureau
```
Single continuous shot: the camera enters a glass elevator in the neon garage and rises smoothly through the villa, floors passing by, until it opens onto the glass office at the top, facing the large black screen and the sea at sunset. Constant speed, steady gimbal, no cuts, no people, no text, photorealistic, consistent architecture and lighting.
```

### T6 · Du bureau à l'atelier
```
Single continuous shot, slow steady lateral dolly at constant speed: the camera slides away from the office desk, through a wide walnut opening, into the bright design studio next door with the brass four-petal emblem on the wall. Steady gimbal, eye level, no cuts, no people, no text, photorealistic, consistent architecture and lighting.
```

### T7 · De l'atelier au salon
```
Single continuous shot, slow steady dolly forward at constant speed through a black walnut corridor that opens onto the huge living room, glass walls fully open onto the terrace, fireplace burning, sea at sunset. Steady gimbal, eye level, no cuts, no people, no text, photorealistic, consistent architecture and lighting.
```

### T8 · On sort vers la piscine
```
Single continuous shot, slow steady dolly forward at constant speed: the camera crosses the living room, steps out onto the limestone terrace and glides along the edge of the black marble infinity pool toward the horizon, the gold four-petal mosaic shimmering under the water. Sunset. Steady gimbal, eye level, no cuts, no people, no text, photorealistic, consistent architecture and lighting.
```

### T9 · L'heure bleue
```
Single continuous shot, slow smooth orbit at constant speed: the camera turns from facing the sea to facing the villa from the far end of the pool, while the sky shifts from sunset to deep blue hour and all the warm lights of the villa come on. Steady gimbal, no cuts, no people, no text, photorealistic, consistent architecture.
```

---

## ÉTAPE 3 · Tu m'envoies tout, je monte le site

Envoie-moi **les 10 vidéos (T0 à T9)** et **les 11 images**, dans cette conversation ou dans le dépôt, dossier `villa-scroll/`.
De mon côté :
1. Je les assemble en un seul plan-séquence et je lisse les raccords.
2. Je découpe le film en images que le scroll fait défiler, comme sur les sites d'Apple : c'est ce qui rend l'avancée fluide au moindre mouvement de molette ou de doigt.
3. J'ajoute par-dessus :
   - **Intro** : « ZAHR » en lettres géantes sur le terrain vide, qui s'écartent au premier scroll → « De rien, une forme. »
   - **Hall** : « Ici, la chance se construit. » + qui est Redha.
   - **Galerie** : tes vraies œuvres et les sites exemples défilent à l'horizontale sur le mur.
   - **Warehouse** : les 3 voitures = les 3 formules, cliquables.
   - **Bureau** : le film se met en pause, l'écran interactif s'ouvre sur le côté (automatisations, ZAHR Pilote).
   - **Atelier** : logos, chartes, cartes de visite.
   - **Piscine → heure bleue** : avis, méthode, contact.
   - Titres en capitales larges + italique fin (« LA CHANCE *se construit.* »).
