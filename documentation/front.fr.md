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

- Sur la page de la pièce, seuls le titre du site (en haut à gauche) et un menu d'icônes (en haut à droite) sont posés sur l'image de la pièce (§4).

## 1. Pourquoi la 2D est plus facile à expliquer que la 3D

**2D (pixel art)**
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
- Effets de survol, d'infobulle et de halo en CSS pur. Le pixel art demande `image-rendering: pixelated`.
- De vrais boutons DOM : l'accessibilité au clavier et aux lecteurs d'écran marche d'office.
- React Router pour la navigation. Le même tableau `objects` peut alimenter le menu mobile.

### Option 2 : sprites en calques + animation CSS

- Même structure, mais chaque objet est son propre PNG transparent ou sa propre sprite sheet.
- Permet d'animer (disque qui tourne, lampe qui vacille) avec des animations CSS `steps()`.
- Toujours du React et du CSS simples.

### Option 3 : Canvas / Phaser / PixiJS

- Tout est dessiné dans un `<canvas>` : utile pour des personnages qui marchent ou des animations complexes.
- Le contenu d'un canvas est invisible pour les lecteurs d'écran : il faudrait une couche DOM parallèle pour l'accessibilité.
- Disproportionné pour une showcase room avec des objets cliquables.

## 3. La perspective dans le PNG (aspect pseudo-3D)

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

Points d'attention :
- **Chevauchement / profondeur :** ordonne les zones de l'arrière vers l'avant dans le DOM, pour que l'objet de devant gagne le clic.
- **Surbrillance au survol :** il faut soit un PNG découpé par objet, aligné avec le fond, soit un contour / halo CSS sur le polygone.
- **Cohérence du dessin :** un seul angle de caméra pour toute la pièce (les images générées par IA mélangent souvent les angles).
- **Mise à l'échelle du pixel art :** évite les facteurs non entiers (flou / déformation), ou exporte en plus haute résolution.
- **Mobile :** une image large devient petite sur un téléphone, donc garde le menu mobile en solution de repli.
- **Trouver les coordonnées des polygones :** ouvre l'image dans un éditeur, ou utilise un petit outil qui affiche les positions des clics en pourcentages.

## 4. Page de la pièce et menus

**Mise en page de la pièce**
- La page montre l'image de la pièce, avec seulement deux éléments par-dessus : le titre du site en haut à gauche, et un menu d'icônes en haut à droite.
- Le menu d'icônes mène aux pages qui n'ont pas d'objet dans la pièce, comme la page de profil et la page amis et chat. Les catégories n'y sont jamais : elles restent dans la pièce et dans le menu des catégories ci-dessous.
- Chaque icône est un vrai lien avec un label, affiché au survol et au focus, pour que le menu marche au clavier et avec les lecteurs d'écran.

**Menu des catégories**

Décision : le menu des catégories est la navigation principale sur téléphone, et la pièce est une couche plus riche par-dessus sur les grands écrans. Les deux sont générés à partir de la même liste `objects` (hotspots), donc ils affichent toujours les mêmes catégories.

**MVP : menu texte simple**
- Un lien texte par catégorie (livres, films, musique, méditation, photographie, jeux vidéo, peintures, et le coffre au trésor pour les catégories personnalisées), généré à partir de la liste des hotspots.
- Un simple `<nav>` avec une liste de liens : il marche au clavier et avec les lecteurs d'écran sans effort supplémentaire.
- Sur grand écran, il reste accessible à côté de la pièce (par ex. un menu latéral repliable), pour qu'aucune page ne soit accessible uniquement en cliquant sur l'image.

**S'il reste du temps : menu galaxie**
- L'avatar du membre est au centre, et les icônes des catégories tournent autour comme des planètes, sur un ou deux anneaux.
- Construit avec des animations CSS (ou SVG) : chaque planète est un élément positionné qui tourne autour du centre. Pas besoin de moteur de jeu.
- Chaque icône reste un vrai lien avec un label (affiché au survol et au focus, toujours affiché sur les écrans tactiles), donc elle reste accessible.
- Respecter `prefers-reduced-motion` : les orbites s'arrêtent et les icônes restent en place.
- S'il n'est pas prêt à temps, le menu texte part tel quel. Rien d'autre n'en dépend.

## 5. Arguments pour l'évaluation

- « La pièce est une image, et chaque objet cliquable est un rectangle ou un polygone stocké dans une liste. »
- L'accessibilité (module majeur WCAG 2.1 AA) est assurée par de vrais boutons / liens avec des labels, pas par un canvas.
- Limite à mentionner : la pièce est fixe, donc on ne peut ni la faire tourner ni s'y déplacer (contrairement à une vraie 3D).
- La pièce en 3D et le menu galaxie sont des extras : ils réutilisent les données des hotspots, donc le MVP ne dépend jamais d'eux.
