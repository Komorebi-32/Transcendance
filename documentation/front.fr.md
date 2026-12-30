[English](front.md) · **Français** (traduction : la version anglaise fait foi)

# À quoi sert ce doc

Les specs du front.

# Front : détails

Contexte : le sujet (p. 9) exige un « frontend clair, responsive et accessible sur tous les appareils ». Les évaluateurs demandent à chaque membre de l'équipe d'expliquer son code (p. 2-3, p. 6), et seuls les modules entièrement démontrables comptent (p. 11).

**Décisions (24 nov.)**

| | MVP | S'il reste du temps |
|---|---|---|
| Pièce | Image 2D en pixel art avec des hotspots cliquables (§2, §3) | Pièce en 3D, construite par Matthieu (§1) |
| Menu | Menu texte simple, un lien par catégorie (§4) | Menu galaxie : les icônes des catégories tournent en orbite comme des planètes (§4) |

Les deux extras lisent la même liste de hotspots que le MVP, donc ils ne le bloquent jamais.

**Décisions (9 déc.)**

- La v1 du site a 4 pages : accueil avec inscription et connexion, création et modification du profil, showcase room, ajout d'un contenu (§5).
- Sur la page de la pièce, seuls le titre du site (en haut à gauche) et un menu d'icônes (en haut à droite) sont posés sur l'image de la pièce (§4).
- Le design system n'a qu'un thème clair. On le choisit en comparant plusieurs prototypes (§6).
- Le coffre au trésor (catégories personnalisées) vient après les modules. Le MVP a les 7 catégories fixes (§4).

**Décisions (10 déc.)**

- Un seul menu latéral mène à toutes les pages du site, sur toutes les pages sauf l'accueil. Sur la page de la pièce, il est replié dans le coin en haut à gauche, à côté du titre du site. Il remplace le menu texte du 24 nov. (§4).

**Décisions (11 déc.)**

- L'image de la pièce suit la mise en page du brouillon dessiné à la main (§3.1).
- On génère une image de la pièce par style : pixel art, illustration lo-fi, rendu 3D et briques de jeu, puis on en choisit une. Le pixel art, choisi le 24 nov., devient l'un des quatre (§3.2).
- Quel que soit son style, la pièce est un lieu douillet et chaleureux pour une séance de cocooning en hiver : une palette chaude, le soleil à travers la fenêtre et le feu dans la cheminée (§3.1). Le design system prend ensuite ses couleurs dans les tons de l'image choisie (§3.2).
- Un chat noir et une vue sur un lac et des montagnes s'ajoutent au brouillon (§3.1).
- La bibliothèque change d'ordre par rapport au brouillon : des livres sur les deux étagères du haut, les films sur la 3e, les jeux vidéo sur la 4e (§3.1).
- Le design system n'est pas encore choisi. Ses couleurs doivent aller avec l'image de la pièce : on cherche d'abord une palette de couleurs de salon cosy (§6).
- Sur téléphone, la page de la pièce garde l'image de la pièce (§4).
- La page d'accueil reste une copie de celle de Twitter 2008 (`welcome.png`, §6.1).
- L'IA de modération ne vérifie que des textes : les messages du chat, les textes du profil et ceux des contenus. Un texte signalé est refusé, avec la raison (§5.1).

**Décisions (12 déc.)**

- Le plafond sort de l'image : le mur de gauche et le mur de la fenêtre montent jusqu'au bord du haut, pour une pièce plus immersive. Un nouveau croquis, redessiné à partir du brouillon, est désormais la mise en page à suivre (§3.1).
- Deux tapis, une guirlande lumineuse autour de la fenêtre et trois objets sur le bureau (un pot à crayons, une tasse de thé chaud, une petite lampe) s'ajoutent à la pièce. La console portable peut ressembler à une Game Boy, sans son logo ni son nom (§3.1).

**Décisions (20 déc.)**

- L'image de la pièce est celle en briques de jeu : `design/prototypes/showcase_room/lego_v2.png` (§3.2).
- Le design system est le prototype Toy bricks room : https://www.figma.com/design/8y3gcvJmxqYaaiKc65vmYI (§6). Il met fin à la comparaison de prototypes décidée le 9 déc.

**Décisions (29 déc.)**

- Les membres ajoutent un contenu uniquement avec le bouton « Ajouter un contenu » du menu (§4). Dans la pièce, ils ne font que parcourir les contenus.

Détails et raisons : [décision 0006](decisions/0006-accounts-and-room-access.fr.md).

- Il faut un compte pour voir une pièce, même publique. Dans ce doc, un « visiteur » est un membre dans la pièce de quelqu'un d'autre (§5.1).
- Le formulaire de connexion a un lien « Mot de passe oublié ? » (§5.2).
- La 2FA vient avec des codes de récupération (§5.1, §5.2).

**Décisions (30 déc.)**

- Le nom affiché a une seule limite partout : 50 caractères, `DISPLAY_NAME_MAX_LENGTH` dans `@ft/shared`. Le profil l'utilise déjà, et le formulaire d'inscription doit utiliser la même constante (§5.1).
- Le menu galaxie, s'il reste du temps, est pour la version mobile seulement (§4). Les grands écrans gardent l'image de la pièce et le menu latéral.

## 1. Pourquoi la 2D est plus facile à expliquer que la 3D

**2D (une image plate, quel que soit son style : §3.2)**
- Modèle : une image de fond + une liste de zones cliquables. Chaque objet (platine vinyle, bibliothèque...) a une position, un label et une page cible.
- Peu de concepts : coordonnées, mise à l'échelle, événements de survol et de clic.
- Le debug est visuel (une zone mal placée se voit tout de suite).
- Le dessin est séparé du code (la pièce n'est qu'un PNG / SVG).

**3D low poly (par ex. React Three Fiber)**
- Il faut une scène, une caméra, des lumières, des meshes, des matériaux, une boucle de rendu, du raycasting pour les clics, le chargement de modèles glTF.
- Le code 3D écrit en « vibe coding » est souvent dense et difficile à justifier ligne par ligne.
- Des sujets en plus à expliquer : performance, taille des modèles, appareils mobiles.

**3D isométrique**
- Soit une vraie scène 3D avec une caméra orthographique (même complexité que le low poly), soit des sprites 2D triés par profondeur, avec des maths pas évidentes.
- La plus difficile à justifier.

**Compromis et décision**
- Seule une vraie 3D peut valider le module majeur « advanced 3D graphics with Three.js / Babylon.js » (2 pts, p. 17).
- Les 14 points sont atteignables sans elle, donc la 3D est une amélioration facultative.
- **Décision : 2D pour le MVP. S'il reste du temps, Matthieu construit une version 3D de la pièce** (par ex. avec React Three Fiber). Elle compterait comme module bonus, mais le bonus est plafonné à 5 points : elle n'ajoute donc des points que si les modules du buffer ne remplissent pas déjà ce plafond (voir [modules_and_workload.fr.md](modules_and_workload.fr.md)).
- Garder les objets cliquables sous forme de données (`{id, label, x, y, w, h, route}`) pour que la scène 3D puisse les réutiliser : seule la vue de la pièce change, pas les données ni les pages derrière.

## 2. Options de stack pour la version 2D (avec React)

### Option 1 : image + hotspots DOM / SVG (recommandée)

La pièce est un PNG ou un SVG, et chaque objet est un `<button>` positionné par-dessus.

```tsx
const objects = [
  { id: 'vinyl', label: 'Music', x: 12, y: 58, w: 14, h: 12, route: '/music' },
  { id: 'shelf', label: 'Books', x: 60, y: 20, w: 20, h: 35, route: '/books' },
];

function Room() {
  const navigate = useNavigate();
  return (
    <div className="room">
      <img src="/room.png" alt="Your cosy living room" />
      {objects.map(o => (
        <button
          key={o.id}
          aria-label={o.label}
          onClick={() => navigate(o.route)}
          style={{ left: `${o.x}%`, top: `${o.y}%`, width: `${o.w}%`, height: `${o.h}%` }}
        />
      ))}
    </div>
  );
}
```

- Positions en pourcentages + `aspect-ratio` CSS sur le conteneur : les hotspots suivent la taille de l'écran.
- Effets de survol, d'infobulle et de halo en CSS pur. Seule une image en pixel art demanderait `image-rendering: pixelated` (§3.2) : l'image en briques de jeu choisie n'en a pas besoin.
- De vrais boutons DOM : l'accessibilité au clavier et aux lecteurs d'écran marche d'office.
- React Router pour la navigation. Le même tableau `objects` alimente les catégories du menu latéral (§4).

### Option 2 : sprites en calques + animation CSS

- Même structure, mais chaque objet est son propre PNG transparent ou sa propre sprite sheet.
- Permet d'animer (disque qui tourne, lampe qui vacille) avec des animations CSS `steps()`.
- Toujours du React et du CSS simples.

### Option 3 : Canvas / Phaser / PixiJS

- Tout est dessiné dans un `<canvas>` : utile pour des personnages qui marchent ou des animations complexes.
- Le contenu d'un canvas est invisible pour les lecteurs d'écran : il faudrait une couche DOM parallèle pour l'accessibilité.
- Disproportionné pour une showcase room avec des objets cliquables.

## 3. L'image de la pièce

La pièce est une seule image. Un croquis, redessiné à partir d'un brouillon fait à la main, fixe ce qu'il y a dans la pièce et où (§3.1). Quatre modèles de style en donnent quatre versions, et celle en briques de jeu est choisie (§3.2). Les zones cliquables suivent ensuite les objets de l'image choisie (§3.3).

### 3.1 Mise en page et ambiance

Trois images de `design/inspirations/showcase_room/` fixent la mise en page :
- `showcase_room_sketch_v2.png` est la mise en page à suivre. Chaque image de la pièce a les mêmes objets aux mêmes places.
- `showcase_room_sketch.png` est la première version du croquis, sans les tapis, le chat, la chaise, la guirlande lumineuse et les petits objets du bureau.
- `showcase_room_draft.jpeg` est le brouillon d'origine au crayon, annoté en français. Le croquis est redessiné à partir de lui, avec quatre changements : pas de plafond, pas de notes, les étagères de la bibliothèque dans leur nouvel ordre (voir le tableau), et un format 16:9.

Deux éléments ne sont pas dessinés dans le croquis et s'ajoutent dans l'image : le sujet du tableau, et le lac avec des montagnes vu par la fenêtre.

**Ambiance**
- Un salon vraiment agréable et douillet, fait pour une séance de cocooning en hiver. L'ambiance est la même dans tous les styles (§3.2), du pixel art au rendu 3D.
- Une palette douillette et chaude, avec des tons comme le bois couleur miel et le noyer, l'ambre, la terracotta, le rouge profond et la crème. Les couleurs froides n'apparaissent que dehors, dans la vue d'hiver par la fenêtre : elles rendent l'intérieur encore plus chaleureux.
- Deux lumières chaudes renforcent l'ambiance : les rayons du soleil à travers la fenêtre et le feu dans la cheminée. La guirlande et la lampe du bureau n'ajoutent que de petites lueurs.

**Caméra et lumière**
- Perspective à un point de fuite : on est dans la pièce, face au mur du fond. Le mur du fond est vu de face, le mur de gauche s'enfonce en biais, et le mur de droite est hors champ.
- Les deux murs remplissent l'image jusqu'à son bord du haut : le plafond est hors champ, pour se sentir dans la pièce. Le sol n'occupe que le cinquième du bas : un parquet en bois, les lames dirigées vers le mur du fond.
- La lumière : un soleil d'hiver bas. La note du brouillon dit « un beau soleil d'automne ou d'hiver qui filtre à travers les carreaux » ; on garde l'hiver. Ses rayons traversent la pièce et laissent des taches de lumière sur le sol. Le feu ajoute une lueur chaude en bas à gauche, là où le chat est couché.

**Les objets, de gauche à droite**

| Où | Objet | Catégorie |
|---|---|---|
| Mur de gauche, moitié haute | Un grand tableau impressionniste, au format paysage. La note dit « par exemple » : un autre style de peinture est possible | Peintures |
| Mur de gauche, sous le tableau | Une cheminée où brûle un feu. Sur son manteau, à mi-hauteur environ : un porte-encens avec un bâton qui fume, une petite statue de Bouddha assis sur un socle rond, et une bougie | Méditation (les objets posés sur le manteau) |
| Sol, à côté de la cheminée | Un tapis à motifs aux couleurs chaudes, avec un chat noir couché dessus, à la chaleur du feu | Aucune |
| Mur du fond, en haut à gauche | Trois petits cadres photo en groupe libre : deux côte à côte, le troisième sous celui de droite | Photographie |
| Sol, à gauche du bureau | Une chaise de bureau vintage | Aucune |
| Mur du fond, au centre droit | Une grande fenêtre à deux battants, avec les poignées au milieu, 8 carreaux (4 × 2). Une tringle en haut, un rideau rassemblé à droite. Par les carreaux : un lac, avec des montagnes enneigées au loin. Une guirlande lumineuse entoure la fenêtre | Aucune : c'est la source de lumière |
| Sous la fenêtre, à gauche | Un bureau en bois : un espace pour les jambes à gauche, une colonne de trois tiroirs à droite, une rangée de tiroirs sous le plateau | Aucune |
| Sur le bureau, au milieu, devant | Une machine à écrire avec une feuille | Aucune |
| Sur le bureau, autour de la machine à écrire | Au fond, près du mur : un pot à crayons à gauche, et à droite une lampe vintage à abat-jour frangé (son modèle est `lamp.jpeg`, sans le câble). Devant, juste à droite de la machine à écrire : une tasse de thé chaud | Aucune |
| À droite du bureau | La chaîne hi-fi : une platine vinyle posée sur un grand meuble rempli de vinyles, entre deux enceintes sur de petits socles | Musique |
| Bord droit, deux étagères du haut | Une grande bibliothèque vue de face, du sol jusqu'aux trois quarts environ de la hauteur de l'image, avec une fleur en pot dessus. Étagère du haut et 2e étagère : des rangées complètes de livres | Livres (une seule zone pour les deux étagères) |
| Bibliothèque, 3e étagère | Un projecteur de cinéma ancien à deux bobines, un pot de pop-corn, et quelques DVD de films à droite | Films |
| Bibliothèque, 4e étagère | Deux petites figurines de jeu vidéo et une console portable qui ressemble à une Game Boy | Jeux vidéo |
| Bibliothèque, en bas, au niveau du sol | Un coffre au trésor : couvercle bombé, planches de bois, une serrure | Coffre au trésor, après les modules (§4) |
| Sol, en bas à droite | Un second tapis à motifs, aux mêmes couleurs chaudes | Aucune |

Chacune des 7 catégories a un objet. Le coffre attend son hotspot (§4).

**Règles pour chaque image de la pièce**
- Même mise en page dans tous les styles : seul le style change, pour ne comparer que les styles.
- Format paysage 16:9, la forme de la plupart des écrans d'ordinateur. Le croquis est déjà à ce format.
- Les deux coins du haut restent calmes : le titre du site et le menu latéral replié couvrent le coin en haut à gauche, le menu d'icônes celui en haut à droite (§4). Aucun objet cliquable dessous.
- Un seul angle de caméra pour toute la pièce (§3.3).
- Chaque objet cliquable (les 7 objets de catégorie) est entièrement visible : rien ne se tient devant, ni le chat ni la chaise, et il ne chevauche aucun autre, pour avoir sa propre zone cliquable. La bibliothèque porte trois zones : les livres (les deux étagères du haut), les films et les jeux vidéo. Elles doivent être bien séparées.
- Pas de logo, pas de nom de marque, pas de personnage protégé. Le brouillon cite Mario et Luigi : l'image montre à la place des figurines génériques. La console portable peut ressembler à une Game Boy, sans son logo ni son nom. Les dos des livres et les boîtiers de DVD restent vierges.

### 3.2 Styles : un prototype par style

Les quatre images de `design/inspirations/showcase_room/design/` sont des modèles de style. Chacune inspire une image de la pièce, avec la mise en page du §3.1. On génère les quatre, on les compare, et on en choisit une (ou on en mélange deux). Comme les captures du §6.1, ce ne sont que des références : rien n'en entre dans le site. Chaque modèle donne sa façon de dessiner ; les couleurs suivent toujours la palette chaude du §3.1.

| Fichier | Style | Ce qu'on en prend | Ce qu'on laisse |
|---|---|---|---|
| `pixel_art.png` | Pixel art | De gros pixels carrés (le modèle fait 240 × 240 pixels, agrandi 20 fois), une petite palette (le modèle a 14 couleurs), des aplats sans dégradés, des contours prune foncé au lieu du noir | Ses tons froids (vert sauge, bleu gris, mauve) : notre palette est chaude. Sa vue de face, à plat : la pièce garde la perspective du croquis. La boutique, ses enseignes et ses ballons |
| `lofi.png` | Illustration lo-fi, le style douillet des vidéos de musique « lo-fi » | Une illustration numérique peinte aux formes nettes, la lumière chaude de l'intérieur contre le bleu froid du dehors (ici, la vue d'hiver par la fenêtre), des guirlandes lumineuses, des plantes, un tapis, un fouillis douillet | La nuit : notre lumière est un soleil d'hiver bas (§3.1). Le magasin de disques, les textes de la miniature |
| `3D.png` | Rendu 3D | L'aspect d'un jeu vidéo du début des années 2000, pas d'un rendu moderne : des formes simples aux faces plates visibles, de petites textures photo un peu floues (bois usé, métal, carrelage), des ombres peintes sur les surfaces, une seule lumière forte avec un faisceau visible et de la poussière dans l'air (ici, le soleil à travers les carreaux, avec le feu comme seconde lumière, plus chaude) | L'ambiance sombre et sale, et ses tons gris : notre pièce est chaude et ensoleillée. Le menu en papier, qui fait partie de l'interface du jeu |
| `Lego.png` | Briques de jeu | Une pièce construite en briques de jeu en plastique à tenons : plastique brillant, figurines-jouets | Ses couleurs primaires vives (bleu, jaune, rouge) : nos briques prennent la palette chaude. Le logo de la marque et ses minifigurines (marques déposées). Le site autour |

- Le rendu 3D reste une image plate, un PNG qui a seulement l'air en 3D. Ce n'est pas la vraie pièce en 3D du §1, que Matthieu construit s'il reste du temps. Les zones cliquables marchent de la même façon sur les quatre images.
- Seule l'image en pixel art demande une mise à l'échelle entière et `image-rendering: pixelated` (§2, §3.3).
- La pièce et le design system se choisissent ensemble : le menu d'icônes et le menu latéral sont posés sur l'image de la pièce (§4), donc leurs styles doivent bien aller ensemble. C'est le cas : le design system choisi, Toy bricks room, prend ses couleurs dans l'image en briques de jeu (§6).
- Les quatre images sont rangées dans `design/prototypes/showcase_room/`, un fichier par style, à côté de `prompts.md` : les quatre prompts qui les génèrent, avec leur mode d'emploi.

**Choix (20 déc.) : briques de jeu.** L'image de la pièce du site est `design/prototypes/showcase_room/lego_v2.png`, la deuxième version de l'image en briques de jeu. Les zones cliquables (§3.3) suivent ses objets. `lego.png`, la première version, et les trois autres styles restent comme trace de la comparaison.

### 3.3 La perspective et les zones cliquables

- L'image n'est que des pixels : elle peut être dessinée en isométrique, en perspective à un point de fuite ou en vue de trois-quarts. Le code ne change pas.
- Les objets en biais rentrent mal dans des rectangles. Deux solutions :
  - **Des polygones SVG** par-dessus l'image (plus propre, recommandé) :
    ```tsx
    <svg viewBox="0 0 1600 900" className="room-overlay">
      <a href="/music" aria-label="Music">
        <polygon points="320,540 410,500 470,540 380,585" />
      </a>
    </svg>
    ```
    Les données deviennent `{ id, label, points, route }`. Le `viewBox` garde le tout responsive.
  - Des rectangles avec `clip-path: polygon(...)` (le contour de focus est coupé aussi).
- Les objets cubiques vus de face peuvent garder de simples rectangles.
- Dans le croquis (§3.1), tout ce qui est sur le mur du fond et dans la bibliothèque est vu de face : des rectangles suffisent. Le tableau et la cheminée sont sur le mur de gauche, en biais : il leur faut des polygones.

Points d'attention :
- **Chevauchement / profondeur :** ordonne les zones de l'arrière vers l'avant dans le DOM, pour que l'objet de devant gagne le clic.
- **Surbrillance au survol :** il faut soit un PNG découpé par objet, aligné avec le fond, soit un contour / halo CSS sur le polygone.
- **Cohérence du dessin :** un seul angle de caméra pour toute la pièce (les images générées par IA mélangent souvent les angles).
- **Mise à l'échelle du pixel art (style pixel art seulement) :** évite les facteurs non entiers (flou / déformation), ou exporte en plus haute résolution.
- **Mobile :** une image large devient petite sur un téléphone, donc le menu latéral y est la navigation principale (§4).
- **Trouver les coordonnées des polygones :** ouvre l'image dans un éditeur, ou utilise un petit outil qui affiche les positions des clics en pourcentages.

## 4. Page de la pièce et menus

**Mise en page de la pièce**
- L'image de la pièce remplit la page. Seuls trois éléments sont posés dessus : le titre du site et le menu latéral, replié, en haut à gauche, et le menu d'icônes en haut à droite.
- Le menu d'icônes mène aux pages qui n'ont pas d'objet dans la pièce : la recherche, les notifications, amis et chat, et l'avatar du membre, qui ouvre son profil, les paramètres du compte et la déconnexion (§5). Les catégories n'y sont jamais : ce sont des objets de la pièce, et des liens du menu latéral.
- Chaque icône est un vrai lien avec un label, affiché au survol et au focus, pour que le menu marche au clavier et avec les lecteurs d'écran.

**Menu latéral**

Décision (10 déc.) : un seul menu latéral mène à toutes les pages du site. C'est le même composant sur toutes les pages sauf l'accueil : déplié à gauche, sous l'en-tête, sur la plupart des pages (mise en page au §6.1), et replié dans le coin en haut à gauche de la page de la pièce, pour que la pièce garde tout l'écran tant que le membre ne l'ouvre pas.

- Il contient le bouton « Ajouter un contenu », seul moyen d'ajouter un contenu, les 7 catégories (livres, films, musique, méditation, photographie, jeux vidéo, peintures), puis les autres pages du §5 (recherche, amis et chat, profil, paramètres du compte...). Les catégories sont générées à partir de la liste des hotspots, donc la pièce et le menu affichent toujours les mêmes. Le coffre au trésor n'est pas dans le MVP (voir plus bas).
- Un simple `<nav>` avec des listes de liens : il marche au clavier et avec les lecteurs d'écran sans effort supplémentaire.
- C'est la navigation principale sur téléphone, où l'image de la pièce devient petite. Sur les grands écrans, la pièce est une façon plus riche d'atteindre les catégories, et le menu latéral garantit qu'aucune page n'est accessible uniquement en cliquant sur l'image.
- Sur la page de la pièce, il répète certains liens du menu d'icônes (recherche, amis et chat). Ce n'est pas un problème : les icônes sont des raccourcis.

**S'il reste du temps : menu galaxie (version mobile seulement)**
- C'est une façon plus amusante de parcourir les catégories sur téléphone, où l'image de la pièce est petite. Le menu latéral reste à côté, pour les autres pages.
- L'avatar du membre est au centre, et les icônes des catégories tournent autour comme des planètes, sur un ou deux anneaux.
- Construit avec des animations CSS (ou SVG) : chaque planète est un élément positionné qui tourne autour du centre. Pas besoin de moteur de jeu.
- Chaque icône reste un vrai lien avec un label, toujours affiché parce qu'un écran tactile n'a pas de survol, donc elle reste accessible.
- Respecter `prefers-reduced-motion` : les orbites s'arrêtent et les icônes restent en place.
- S'il n'est pas prêt à temps, le menu latéral liste déjà les catégories. Rien d'autre n'en dépend.

**Après les modules : le coffre au trésor**
- Le coffre permettrait aux membres d'ajouter leurs propres catégories (chant, théâtre...).
- Il attend que les modules soient terminés. Chaque catégorie a ses propres champs, vérifiés par son propre schéma (voir [database_schema.fr.md](database_schema.fr.md)). Une catégorie personnalisée demanderait un formulaire conçu par le membre, une validation sans schéma fixe et ses propres filtres de recherche.
- La base de données n'aurait pas besoin de changer pendant l'exécution : la colonne JSONB `details` peut contenir des champs libres. Le coût est dans les formulaires, la validation et la recherche.
- Version la plus simple, le moment venu : un type « autre » qui n'utilise que les champs communs, plus un nom de catégorie choisi par le membre.
- Le coffre reste dans le dessin de la pièce, pour que l'image ne change pas quand il arrivera. Il n'aura son hotspot qu'une fois construit.

## 5. Pages

Pages identifiées le 9 déc. La v1 est la première version du site que l'on construit : 4 pages. Les autres pages viennent de la partie obligatoire et des modules choisis ([modules_and_workload.fr.md](modules_and_workload.fr.md)) : sans elles, le module ne peut pas être validé.

Chaque page se termine par un pied de page : les liens vers la Politique de confidentialité et les Conditions d'utilisation, et le sélecteur de langue.

### 5.1 Pages principales

| Page | Ce qu'elle fait | Demandée par | v1 |
|---|---|---|---|
| Accueil | Présente le site et contient les formulaires d'inscription et de connexion. Dans le formulaire d'inscription, le nom affiché suit la même règle que dans le profil : 1 à 50 caractères, avec `DISPLAY_NAME_MAX_LENGTH` de `@ft/shared` | Partie obligatoire (authentification), OAuth 2.0 | Oui |
| Création et modification du profil | Une seule page : vide quand le membre crée son profil, remplie avec ses infos actuelles pour les modifier. Contient l'upload de l'avatar. Ses textes sont vérifiés par l'IA de modération : un texte signalé est refusé, avec la raison | Gestion utilisateur standard, IA de modération de contenu | Oui |
| Showcase room | L'image de la pièce, avec le titre du site et le menu d'icônes (§4). Les visiteurs voient la même page en lecture seule : le nom du propriétaire, pas de boutons d'ajout, et seulement si la visibilité de la pièce le permet (publique, c'est-à-dire tous les membres, amis seulement ou privée) | Le produit (pas un module) | Oui, sa propre pièce seulement. Le mode visiteur vient plus tard |
| Ajout et modification d'un contenu | Un formulaire pour ajouter un contenu à une catégorie (médium artistique) : les champs communs, puis les champs de sa catégorie. Montre la progression de l'upload, un aperçu, un bouton de suppression et les tags proposés par la reconnaissance d'images. La même page, pré-remplie, modifie un contenu. Ses textes sont vérifiés par l'IA de modération : un texte signalé est refusé dans le formulaire, avec la raison | Upload et gestion de fichiers, Reconnaissance et tagging d'images, IA de modération de contenu | Oui, ajout seulement. La modification vient plus tard |
| Liste des contenus | Une page par catégorie : ses contenus, chacun avec une courte description. Un seul modèle de page sert pour toutes les catégories | Le produit | Non |
| Détail d'un contenu | Une longue description d'un contenu. Peut-être pas dans le MVP, mais le formulaire d'ajout collecte déjà les infos détaillées, pour que la page puisse venir plus tard | Le produit | Non |
| Profil | Les infos de n'importe quel membre : avatar, nom, statut en ligne, un bouton pour l'ajouter ou le retirer des amis, et un lien vers sa pièce, caché quand la pièce est fermée au membre qui regarde le profil. Sur son propre profil, un bouton Modifier mène à la page de modification | Gestion utilisateur standard, Interaction utilisateur | Non |
| Amis et chat | Les amis du membre avec leur statut en ligne, les demandes d'amis (reçues et envoyées), et le chat. Un message du chat signalé par l'IA de modération est refusé et son auteur averti | Interaction utilisateur, Fonctionnalités temps réel, IA de modération de contenu | Non |
| Recherche | Trouve des pièces, des membres et des contenus par catégorie ou par tag, avec des filtres, du tri et de la pagination. C'est aussi comme ça que les membres trouvent les autres pièces | Recherche avancée | Non |
| Paramètres du compte | Les réglages privés, à part du profil public : mot de passe, visibilité de la pièce, activation de la 2FA avec ses codes de récupération, et les actions RGPD (demander, exporter et supprimer ses données) | 2FA, Conformité RGPD | Non |
| Politique de confidentialité | Un vrai contenu, pas un texte provisoire. Liée depuis le pied de page de chaque page | Partie obligatoire : le projet est refusé sans elle | Non |
| Conditions d'utilisation | Mêmes règles que la Politique de confidentialité | Partie obligatoire : le projet est refusé sans elles | Non |

### 5.2 Petits écrans

Ce sont des états ou des panneaux plutôt que des pages entières, mais chacun demande un design. Aucun n'est dans la v1.

| Écran | Ce qu'il fait | Demandé par |
|---|---|---|
| Code 2FA | Demande le code de l'application d'authentification après le mot de passe, à la connexion. Un lien permet d'utiliser un code de récupération à la place | 2FA |
| Mot de passe oublié | Deux étapes : demander l'email, puis choisir un nouveau mot de passe depuis le lien reçu par email. La première étape ne dit jamais si l'email a un compte | Le produit |
| Retour de 42 | Affiché pendant que la connexion 42 se termine, avec un message d'erreur si le membre a refusé l'accès, ou si l'email a déjà un compte (il faut alors se connecter avec le mot de passe) | OAuth 2.0 |
| Confirmation RGPD | Là où mène le lien de l'email de confirmation : confirme l'export (et donne le téléchargement) ou la suppression | Conformité RGPD |
| Notifications | Une liste déroulante sous l'icône cloche du menu d'icônes, mise à jour en direct | Système de notifications |
| Erreurs | Page introuvable, pièce non accessible (privée ou amis seulement), et une page hors ligne pour l'app installée | Le produit, PWA |

## 6. Prototypes du design system

Le module Custom design system (mineur, sujet p. 12) demande au moins 10 composants réutilisables, une palette de couleurs, une typographie et des icônes. Avant de le construire, on a comparé huit prototypes, et choisi Toy bricks room le 20 déc. (voir la fin de cette section).

- Les six premiers prototypes partent chacun d'une image de `design/inspirations/design_system_inspirations/` (§6.1). Les deux derniers partent plutôt d'une image de la pièce (§3.2) : `pixel_art.png` et `lego.png`, dans `design/prototypes/showcase_room/`. Leurs couleurs sont prises dans l'image, et leurs polices et leur style de composants suivent sa façon de dessiner.
- Chacun montre les 4 pages de la v1 (§5), construites uniquement avec ses propres composants, pour juger le style sur de vraies pages et pas sur une liste de composants.
- Tous les prototypes partagent les mêmes mises en page, tirées de `design/inspirations/elements_layout/`, et le même style d'icônes, tiré de `design/inspirations/icons/` (§6.1). Seuls les couleurs, la typographie et le style des composants changent d'un prototype à l'autre.
- Thème clair uniquement : pas de mode sombre.
- Les six prototypes tirés d'une capture de site utilisent une image de pièce provisoire, car l'image de la pièce n'était pas choisie quand ils ont été faits. Les deux prototypes tirés d'une image de la pièce montrent leur propre image.
- Les prototypes sont faits dans Figma, un fichier par prototype. Les fichiers Figma sont les originaux ; ce document garde leurs liens :
  - Twitter 2008 : https://www.figma.com/design/1Z1490G7u4EmAY5Ua873Dx
  - CSS Zen Garden 2003 : https://www.figma.com/design/zl26ifbfQtLtE7cjUytsue
  - cubadust 2004 : https://www.figma.com/design/mcnYPcC0S7jZoD5dX224Nb
  - cubadust 2007 : https://www.figma.com/design/A5hCWuuwkBu1sjTwd7NCZE
  - CSS Zen Garden 2003 Blue : https://www.figma.com/design/nnqHn5dtfOwlhMLVFpMv8n
  - CSS Zen Garden 2003 Orange : https://www.figma.com/design/mKCTBLlp6DidqvINQvmnFV
  - Pixel art room : https://www.figma.com/design/tRaHFXfxqnjhX1RTQd5VRl
  - Toy bricks room : https://www.figma.com/design/8y3gcvJmxqYaaiKc65vmYI
- Chaque fichier a quatre pages : Cover (couverture), Foundations (couleurs, typographie, espacements, effets, icônes), Components (composants) et Screens (les 4 pages de la v1 en version ordinateur, 1440 px de large, et en version mobile, 390 px de large, plus la page de la pièce avec son menu latéral ouvert).
- Les sept autres prototypes sont des copies du fichier Twitter 2008, avec leurs propres couleurs, polices et style de composants : ils partagent donc ses composants et ses mises en page.
- **Choix (20 déc.) : Toy bricks room** (https://www.figma.com/design/8y3gcvJmxqYaaiKc65vmYI). C'est le design system du site : ses couleurs, sa typographie, ses composants et ses icônes sont ceux qu'on construit en composants React. Sa pièce est l'image approuvée, `lego_v2.png` (§3.2) : là où le fichier Figma montre encore `lego.png`, `lego_v2.png` la remplace. Les sept autres fichiers restent comme trace de la comparaison.

### 6.1 Images d'inspiration

Les images sont dans `design/inspirations/`. Trois dossiers aux rôles différents guident les prototypes du design system ; le quatrième, `showcase_room/`, guide l'image de la pièce (§3). Les captures ne sont que des références : leurs logos, photos et textes n'entrent jamais dans le site.

**`design_system_inspirations/` : le style.** Chaque image inspire un prototype : sa palette de couleurs, sa typographie et le style de ses composants, pas sa mise en page ni ses icônes. Il y a 6 images, toutes des captures de sites web de 2003 à 2008 : trois designs du CSS Zen Garden (`CSS_Zen_Garden_2003.png`, `CSS_Zen_Garden_2003_blue.png`, `CSS_Zen_Garden_2003_orange.png`), deux versions de cubadust (`cubadust_2004.png`, `cubadust_2007.png`) et Twitter (`twitter_2008.png`).

**`elements_layout/` : la place des éléments.** Chaque image montre où vont les éléments à l'écran, pour une page entière ou pour une partie d'une page. Elle guide la mise en page de tous les prototypes, jamais leurs couleurs, leur typographie ou le style de leurs contenus.

- La page Accueil suit `welcome.png` en entier.
- Toutes les autres pages, sauf la Showcase room, ont l'en-tête et le menu latéral gauche de `left_side_menu_and_header.png`, avec le contenu de la page à droite.
- Dans ce contenu, les formulaires suivent `forms.png` et la liste des contenus suit `content_list.png`. Ces deux images sont recadrées sur la partie à suivre : elles ne disent rien du reste de la page.

| Image | Sert pour | Mise en page montrée |
|---|---|---|
| `welcome.png` | Accueil | Logo en haut à gauche, sélecteur de langue en haut à droite. Une carte : la présentation et un grand bouton d'inscription à gauche, le formulaire de connexion à droite. Liens de pied de page en bas. Même image que `twitter_2008.png` |
| `left_side_menu_and_header.png` | L'en-tête et le menu latéral gauche de toutes les pages, sauf Accueil et Showcase room | Un en-tête sur toute la largeur : le titre du site à gauche, un court slogan à droite. En dessous, une colonne de menu à gauche : quelques sections, chacune avec un titre et une liste de liens. Le contenu de la page occupe le reste de la largeur |
| `forms.png` | Les formulaires seulement (création et modification du profil, ajout d'un contenu), pas la page autour | Le formulaire dans une carte avec une barre de titre. Un champ par ligne, avec son label au-dessus. Les champs obligatoires sont signalés et une légende explique le signe ; les champs facultatifs le disent dans leur label. Une grande zone de texte avec un compteur de caractères en dessous. Le bouton en bas à gauche |
| `content_list.png` | La partie de la page Liste des contenus qui liste les contenus, pas la page autour | Une liste sous une barre de titre. Un contenu par ligne : son image à gauche ; son titre, son créateur et de petits boutons d'action à droite. Une ligne pointillée entre deux contenus |
| `responsive_menu.png` | Menu galaxie, version mobile seulement (§4) | Les éléments tournent en orbite autour d'un logo central, chacun avec son label. Liens légaux en bas |

La page Showcase room n'a pas d'image de mise en page : l'image de la pièce remplit la page, avec le titre du site et le menu latéral replié dans le coin en haut à gauche, et le menu d'icônes dans le coin en haut à droite (§4).

**`icons/` : le style des icônes.** Chaque prototype dessine ses icônes dans le style de ces modèles, quelles que soient ses couleurs : le style brillant de la fin des années 2000 appelé Frutiger Aero, avec des dégradés vifs, un reflet blanc et une ombre douce. Il y a un modèle pour chaque icône du menu d'icônes (§4), sauf l'avatar, qui est la photo du membre.

| Fichier | Icône | Source |
|---|---|---|
| `chat_friends.png` | Amis et chat | Icône « Msn messenger » de Double-J Design, sur [Icon-Icons.com](https://icon-icons.com/authors/42-double-j-design) |
| `search.png` | Recherche | Icône « Xmag search find export » d'Everaldo, sur [Icon-Icons.com](https://icon-icons.com/authors/28-everaldo) |
| `notifications.svg`, `notifications.png` | Notifications | Dessinée pour le projet dans le même style : une cloche dorée avec un battant bleu aqua. Le SVG est la source modifiable |

Les deux icônes téléchargées restent sous la licence de leurs auteurs : la vérifier avant que l'un de ces fichiers entre dans le site.

## 7. Arguments pour l'évaluation

- « La pièce est une image, et chaque objet cliquable est un rectangle ou un polygone stocké dans une liste. »
- L'accessibilité (module majeur WCAG 2.1 AA) est assurée par de vrais boutons / liens avec des labels, pas par un canvas.
- Limite à mentionner : la pièce est fixe, donc on ne peut ni la faire tourner ni s'y déplacer (contrairement à une vraie 3D).
- La pièce en 3D et le menu galaxie sont des extras : ils réutilisent les données des hotspots, donc le MVP ne dépend jamais d'eux.
