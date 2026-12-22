[English](toolkit-building.md) · **Français** (traduction : la version anglaise fait foi)

# Construire la boîte à outils

_Responsable : groupe B, Identité, kit d'interface et pièce (Benjamin). Issue : #50._

# À quoi sert ce doc

Les specs pour construire la boîte à outils (le « toolkit ») : la version React du design system approuvé, à partir de laquelle toutes les pages du site sont construites, plus les aides qui permettent à chaque groupe de construire vite des pages de test pour son module. Il dit ce qui y entre, où, comment, et dans quel ordre. Chaque étape ci-dessous devient une sous-issue de #50 et une petite pull request.

**Sources**
- Le design system : le fichier Figma _Toy bricks room_, https://www.figma.com/design/8y3gcvJmxqYaaiKc65vmYI (approuvé le 20 déc., [front.fr.md](front.fr.md) §6). Ses pages : Cover, Foundations, Components, Screens.
- L'image de la pièce : `design/prototypes/showcase_room/lego_v2.png` ([front.fr.md](front.fr.md) §3.2).
- Les pages et menus à prendre en charge : [front.fr.md](front.fr.md) §4 et §5.

## 1. Objectifs

- **La base de toutes les pages du site.** Les vraies pages sont construites avec la boîte à outils : ses mises en page les encadrent, ses composants et ses aides de formulaire les remplissent, ses états affichent le chargement, le vide et l'erreur. Une page n'ajoute que ce qui lui est propre : récupérer ses données dans son `*.data.ts`, et agencer les composants.
- **Des pages de test en quelques minutes.** Les mêmes pièces, remplies avec les données fictives de l'étape 10, donnent à n'importe quel groupe une page qui ressemble déjà au site avant que ses routes d'API existent. Transformer une page de test en vraie page revient à remplacer les données fictives par des appels à l'API : l'interface reste.
- **Un seul style.** Les pages utilisent les composants et les tokens de la boîte à outils, jamais leurs propres couleurs, polices ou espacements.
- **Valider le module Custom design system** (mineur, sujet p. 12) : au moins 10 composants réutilisables, une palette de couleurs, une typographie et des icônes, utilisés par les vraies pages, et tous montrés dans la page galerie (§5, étape 2) pour la démo.
- **Un code explicable.** Du React et du CSS simples, sans bibliothèque d'interface, pour que chaque membre de l'équipe puisse expliquer n'importe quel composant à l'évaluation.

## 2. Où elle se trouve

La boîte à outils est le dossier `apps/web/src/ui/`. Ce n'est pas un package du workspace : seule l'application web l'utilise. Si une deuxième application en a besoin un jour, le dossier devient `packages/ui` plus tard.

Le dossier existe déjà et c'est le bon endroit :
- `tokens.css` a été écrit pour le design system (noms de variables tirés de Figma, responsable : Benjamin). Ses valeurs sont provisoires, tirées du prototype cubadust 2004 : l'étape 1 les remplace.
- `UploadField.tsx`, `upload-field.css`, `file-size.ts` et `icons/upload.svg` sont arrivés avec le module d'envoi de fichiers (#43). Le champ d'envoi est aussi un composant Figma : il reste, et reçoit son nouveau style à l'étape 5b.

### Organisation du dossier (cible)

```
apps/web/src/ui/
├── index.ts               ← le seul chemin d'import pour les pages : tout ce qui est public y est exporté
├── tokens.css             ← les tokens du design (étape 1)
├── fonts.css              ← les règles @font-face (étape 1)
├── fonts/                 ← les fichiers des polices, hébergés chez nous (étape 1)
├── README.md              ← comment utiliser la boîte à outils (étape 5a, complété à l'étape 10)
├── icons/                 ← fichiers SVG + composant Icon (étape 3)
├── button/                ← un dossier par composant
│   ├── Button.tsx
│   ├── button.css
│   └── Button.test.tsx
├── …                      ← les autres composants (étapes 4 à 8)
├── layouts/               ← AppLayout, WelcomeLayout, RoomLayout (étape 9)
├── mocks/                 ← données fictives pour les pages de test (étape 10)
└── gallery/               ← la page /kit (étape 2, puis chaque étape y ajoute sa section)
```

Les fichiers actuels du champ d'envoi passent dans `ui/upload-field/` à l'étape 5b.

## 3. Règles pour chaque composant

### La frontière

- Les pages importent uniquement depuis `ui/index.ts` (`import { Button, TextField } from '../../ui'`), jamais depuis un fichier à l'intérieur du dossier d'un composant.
- La boîte à outils n'importe jamais depuis `features/`, et depuis `app/` uniquement `app/api/api-error.ts`. Elle peut aussi importer `@ft/shared` (les types), `react`, `react-router` (les liens) et `react-i18next`.
- **Pourquoi `api-error.ts` est autorisé :** il contient le seul type d'erreur que lance tout appel à l'API qui échoue (`ApiRequestError`) et `errorMessageKey`, qui transforme n'importe quelle erreur en clé de traduction. Il n'a pas d'effet de bord ni de code réseau : c'est le vocabulaire d'erreurs commun de l'application web, déjà utilisé par `UploadField` et nécessaire aux formulaires de l'étape 5a pour afficher les erreurs de l'API à côté de leurs champs. Le reste de `app/` (le client d'API, le routeur, les pages) reste hors d'atteinte.
- Les composants ne savent rien de l'API : les données arrivent par les props, les actions repartent par des callbacks.
- **Le sélecteur de langue reste celui de Merve.** `i18n/LanguageSwitcher.tsx` enregistre le choix de langue, et plus tard l'enregistrera aussi dans le compte du membre. `Footer` et le `Header` d'accueil ne l'importent pas et n'ont pas le leur : ils le reçoivent en prop (`languageSwitcher`), et `RootLayout` ou la mise en page passe `<LanguageSwitcher />`. Le toolkit le style depuis son propre CSS, ou par une prop `className` ajoutée à `LanguageSwitcher` avec Merve.

### Code

- **Du CSS simple, un fichier par composant**, importé par son `.tsx`. Les noms de classes suivent le style BEM déjà utilisé par le champ d'envoi, avec le nom du composant comme bloc : `.button`, `.button--primary`, `.button__icon`.
- **Uniquement des tokens dans le CSS :** chaque couleur, police, espacement, arrondi et ombre est un `var(--…)` de `tokens.css`. Pas de couleur en hexadécimal ni de valeur en pixels pour un espacement dans le fichier d'un composant. Les tailles propres à un composant (un bouton d'icône de 44 px) sont autorisées.
- **Les variantes Figma deviennent des props, les états Figma deviennent du CSS.** Dans Figma, `Button` a `Style` × `Size` × `State`. En React, `Style` et `Size` sont des props (`variant="primary"`, `size="large"`) ; `State` (survol, focus, désactivé) est `:hover`, `:focus-visible` et `:disabled` en CSS, jamais une prop. Les variantes `Device=Desktop / Mobile` deviennent une media query, pas une prop.
- **Étendre l'élément natif.** Un composant qui enveloppe un `<button>` accepte toutes les props d'un `<button>` : `type Props = ComponentPropsWithRef<'button'> & { variant?: …; size?: … }`, puis transmet le reste à l'élément. Avec React 19, `ref` est une prop normale : pas de `forwardRef`.
- **Les valeurs par défaut correspondent à l'usage le plus courant :** `variant="primary"`, `size="medium"`, `type="button"` (un bouton dans un formulaire n'envoie jamais le formulaire par accident).
- **Un seul point de rupture :** 768 px, écrit dans chaque media query (les variables CSS ne marchent pas dans les media queries). En dessous, la variante mobile de Figma (390 px de large) ; au-dessus, la variante ordinateur (1440 px).
- **Un court commentaire de doc** sur chaque composant et chaque prop qui n'est pas évidente, comme dans `UploadField.tsx`.

### Textes

- Les composants n'ont pas de texte écrit en dur. Les textes arrivent par les props (la page les traduit), sauf les quelques-uns qui appartiennent au composant (la mention « facultatif », le compteur de caractères, le libellé d'un bouton de fermeture). Ceux-là vont dans `apps/web/src/i18n/locales/<langue>/common.json`, dans un bloc `ui`, dans les trois langues (en, fr, es). Voir [platform/i18n.fr.md](platform/i18n.fr.md).
- Une exception : `Footer` garde les textes `footer.*` qui existent déjà dans `common.json` (`footer.label`, `footer.privacy`, `footer.terms`), pas de nouvelles clés `ui`.

### Accessibilité

Le module WCAG 2.1 AA ([front.fr.md](front.fr.md) §7) est plus simple si la boîte à outils le fait bien une fois pour toutes :
- De vrais éléments : `<button>`, `<a>`, `<input>`, `<label>`, `<nav>`, `<ul>`. Pas de `<div>` cliquable.
- Chaque champ a un `<label>` visible, relié à lui (`useId`). Les erreurs et les indications sont reliées avec `aria-describedby` ; un champ invalide a `aria-invalid="true"`.
- Chaque contrôle fait d'une seule icône a un nom accessible (`aria-label`) ; les icônes décoratives ont `aria-hidden="true"`.
- L'anneau de focus est visible sur chaque élément interactif, avec l'effet `Focus/Ring` de Figma (`--focus-ring`, étape 1).
- Le contraste du texte est d'au moins 4,5:1. L'étape 1 vérifie les tokens de texte sur leurs fonds.
- Les animations respectent `prefers-reduced-motion`.

### Tests

- Chaque composant a un `*.test.tsx` à côté de lui, avec **Vitest + Testing Library**. Les outils de test arrivent avec l'étape 4, la première étape de composants : `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom` et `jsdom` en dépendances de développement. Les fichiers de test qui affichent des composants commencent par `// @vitest-environment jsdom` (la valeur par défaut reste `node`, voir `apps/web/vite.config.ts`).
- Ce qu'un test vérifie : le composant affiche son libellé, les props changent ce qu'il faut, le clavier marche (Tab, Entrée, Espace, Échap selon le cas), les callbacks sont appelés. Pas les couleurs : la galerie sert à regarder.

### De Figma au code

Pour chaque composant, avec le plugin Figma (skill `figma-design-to-code`) :
1. `get_design_context` sur l'ensemble de variantes du composant (identifiants des nœuds au §4). Sa sortie est une référence à adapter, pas du code à coller : la réécrire avec nos tokens, nos noms de classes et des éléments natifs.
2. `get_screenshot` de l'ensemble de variantes, et le comparer avec la page galerie dans le navigateur.
3. Toute valeur qui n'est pas une variable Figma (une couleur isolée, un espacement inhabituel) est soit ramenée au token le plus proche, soit signalée dans la PR : pas de nouvelle valeur en douce.

### Pull requests

- Une étape = une sous-issue de #50 = une PR, idéalement sous 400 lignes modifiées (fichier de verrouillage à part). Une étape qui dépasse est coupée en deux (5a / 5b).
- Chaque PR ajoute ses composants à `ui/index.ts` et sa section à la galerie, pour que la personne qui relit ouvre `/kit` et voie le changement.
- Vérifications : `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm build`, `pnpm test` (les mêmes que la CI).

## 4. Ce que contient Figma

Lu dans le fichier Figma le 20 déc. Les identifiants de nœuds sont ceux des ensembles de variantes, pour `get_design_context`.

### Foundations (page `2:2`)

Les variables utilisent déjà les noms de `tokens.css` : l'étape 1 change les valeurs et ajoute les noms qui manquent. Valeurs relevées sur les composants :

| Groupe | Tokens |
|---|---|
| Couleurs de texte | `text-primary` #301308, `text-secondary` #68472b, `text-brand` #793316, `text-link` #8e4920, `text-placeholder` #7f5f3c, `text-disabled` #a9885d, `text-error` #7f2a16, `text-inverse`, `text-on-primary`, `text-on-accent` #fffaf0 |
| Fonds | `bg-page` / `bg-cloud` #f1e2c2, `bg-surface` / `bg-input` #fffaf0, `bg-subtle` #fbf3e2, `bg-notice` #f6ebd3, `bg-sidebar` #eeddb8, `bg-band` #d8b580 |
| Bordures | `border-default` #a9885d, `border-subtle` #e6cfa4, `border-sidebar` #d8b580, `border-primary` #793316, `border-focus` #2e5e78, `border-error` #b5341c |
| Actions | `action-primary` #af5016, `action-secondary` #e2b44f, `action-accent` #793316, `action-selected` #af5016 |
| Espacements | `space-2xs` 2, `xs` 4, `sm` 8, `md` 12, `lg` 16, `xl` 24 (px) |
| Arrondis | `radius-none` 0, `sm` 6, `md` 8, `full` 999 (px) |
| Styles de texte | Nunito : `Body/Default` 14/20, `Body/Strong` 14/20 gras, `Body/Small` 12/16, `Label/Default` 12/16, `Label/Strong` 12/16 gras. Fredoka : `Button/Default` 14/18 demi-gras, `Heading/H3` 15/20 demi-gras, `Brand/Site title` 44/48 gras, `Brand/Site title small` 28/32 gras |
| Effets | `Brick/Raised` (ombre intérieure blanche 0 2, ombre portée foncée 0 4, sans flou : l'effet de tenon), `Elevation/Popover` (0 4, flou 12), `Focus/Ring` (anneau de 3 px #2e5e78) |

L'étape 1 lit la page Foundations en entier : d'autres titres (H1, H2) et tokens peuvent exister sans être encore utilisés par un composant.

### Components (page `2:3`)

| Section Figma | Composant (identifiant) | Variantes dans Figma | Étape |
|---|---|---|---|
| Icons | `Icon/Search` `3:3`, `Icon/Friends and chat` `3:4`, `Icon/Notifications` `3:5` (32 px, brillantes) | — | 3 |
| | `Icon/Menu` `3:8`, `Icon/Close` `3:11`, `Icon/Chevron down` `3:14`, `Icon/Check` `3:17`, `Icon/Upload` `3:20` (24 px) | — | 3 |
| Buttons and tabs | Button `4:54` | Style : Primary, Secondary, Accent × Size : Medium, Large × State : Default, Hover, Focus, Disabled | 4 |
| | Tab `4:61` | State : Selected, Default, Hover | 4 |
| Display | Icon button `7:47` | State : Default, Hover, Focus | 4 |
| Form fields | Text field `5:20` | State : Default, Focus, Error, Disabled | 5a |
| | Text area `5:36` | State : Default, Focus, Error | 5a |
| | Select `5:62` | State : Default, Focus, Open | 5a |
| | Checkbox `5:79` | Checked : Off, On × State : Default, Focus | 5b |
| | Radio `5:87` | Selected : Off, On | 5b |
| | Upload field `5:108` | State : Empty, Uploading, Done | 5b |
| | Tag `5:116` | State : Suggested, Added | 5b |
| Display | Avatar `7:16` | Size : Small 24, Medium 40, Large 96 | 6 |
| | Notice `7:21` | Tone : Info, Error | 6 |
| | Speech bubble `7:34` | Tail : Bottom, Top | 6 |
| | Card header `13:90` | — | 6 |
| | Icon menu `7:71` | Device : Desktop, Mobile | 8 |
| Navigation and layout | Menu item `8:30` | State : Default, Hover, Current | 8 |
| | Side menu `8:103` | State : Unfolded, Overlay, Folded | 8 |
| | Header `8:152` | Type : Welcome, Member × Device : Desktop, Mobile | 8 |
| | Footer `8:175` | Device : Desktop, Mobile | 8 |
| | Background/Page `8:218` | Device : Desktop, Mobile | 8 |
| Room | Room picture `9:240` | — | Hors de la boîte à outils (§7) |

Cela fait 21 composants plus les icônes : bien au-delà des 10 que demande le module.

La page **Screens** (`2:4`) montre comment ils se combinent dans les 4 pages de la v1 : c'est la référence pour les mises en page de l'étape 9 et la page d'exemple de l'étape 10.

## 5. Les étapes, dans l'ordre

L'ordre suit les dépendances : les tokens avant tout ce qui les utilise, la galerie avant les composants pour que chaque PR de composant puisse être vue, les petits composants avant ceux qui en sont faits, les mises en page une fois leurs pièces prêtes. Les groupes ont besoin des boutons et des champs en premier ([modules_and_workload.fr.md](modules_and_workload.fr.md) §6.3 : une petite liste de composants publiée tôt), donc ils viennent juste après les bases.

### Construire d'abord, puis construire quand une page en a besoin

Les étapes se divisent en deux phases :

- **Construire d'abord (étapes 0 à 5a).** Ce dont chaque groupe a besoin avant d'écrire une page : les tokens, la galerie, les icônes, les boutons et les champs de texte. Ils sont construits à la suite, puis publiés à l'équipe avec un premier README court (étape 5a), pour que les groupes arrêtent de styler leurs propres boutons et champs.
- **Construire quand une page en a besoin (étapes 5b à 10).** Chacune de ces étapes commence quand la première page qui l'utilise est en construction, pas avant. Cette page est le premier vrai usage des composants : ils sont donc construits pour un besoin réel, et le travail du groupe B suit les pages au lieu de les devancer. L'ordre du tableau reste l'ordre des dépendances : une étape attend toujours celles dont elle dépend.

La plupart des étapes « quand une page en a besoin » arrivent quand même tôt, car les 4 pages de la v1 ([front.fr.md](front.fr.md) §5.1) les utilisent déjà : la page Welcome a besoin de l'en-tête et du pied de page (8) et de sa mise en page (9), la page de profil de l'avatar (6), la page de la pièce du menu latéral et du menu d'icônes (8), la page d'ajout d'un contenu des tags et du champ d'envoi (5b).

| Étape | Sous-issue | Dépend de | Taille | Quand |
|---|---|---|---|---|
| 0 | #52 Docs : briques de jeu approuvées, cette spec | — | docs seulement | Construire d'abord |
| 1 | #53 Tokens du design et polices | 0 | S | Construire d'abord |
| 2 | #54 Page galerie `/kit` | 1 | S | Construire d'abord |
| 3 | #55 Icônes | 2 | S | Construire d'abord |
| 4 | #56 Boutons : Button, Icon button, Tab | 3 | M | Construire d'abord |
| 5a | #57 Champs de texte : Text field, Text area, Select, aides de formulaire | 4 | M | Construire d'abord, puis publier |
| 5b | #58 Choix et envoi : Checkbox, Radio, Tag, Upload field | 5a | M | Avec le formulaire d'ajout d'un contenu ou la page des paramètres du compte |
| 6 | #59 Affichage : Avatar, Notice, Speech bubble, Card | 4 | M | Avec la page de profil (avatar) ou le chat (bulle) |
| 7 | #60 États : chargement, vide, erreur, toast | 6 | M | Avec la première page qui charge des données de l'API |
| 8 | #61 Navigation : Menu item, Side menu, Icon menu, Header, Footer, fond de page | 4, 6 | L : peut être coupée | Avec la page Welcome (en-tête, pied de page) ou la page de la pièce (menu latéral, menu d'icônes) |
| 9 | #62 Mises en page | 8 | M | Avec la première page construite dans sa mise en page, en général juste après l'étape 8 |
| 10 | #63 Données fictives, page d'exemple et README | 9 | M | Quand un groupe commence une page de test qui a besoin de données, au plus tard une fois l'étape 9 finie |

Une étape construite « quand une page en a besoin » peut aussi être découpée par composant : si seul l'avatar est nécessaire maintenant, l'étape 6 peut livrer l'avatar seul, et le reste plus tard.

Les étapes 5a et 6 n'ont besoin que de l'étape 4 : si deux personnes travaillent sur la boîte à outils, elles peuvent avancer en parallèle. L'étape 7 attend l'étape 6, car `ErrorState` est construit à partir de `Notice`.

### Quel niveau d'effort utiliser avec Claude

Pour les étapes construites avec Claude Code et Opus 5.5. Le niveau d'effort règle combien le modèle réfléchit et vérifie, donc aussi le temps et les tokens dépensés. **Par défaut : `medium`**, car cette spec tranche déjà la plupart des décisions difficiles (props, tokens du design, règles d'accessibilité, « terminé quand »).

| Niveau | À utiliser quand | Exemples |
|---|---|---|
| `low` | Il n'y a rien à décider | Renommages, déplacements de fichiers, petits changements de texte |
| `medium` | La tâche est clairement décrite et les erreurs se voient facilement | Construire un composant à partir de cette spec |
| `high` | Plusieurs parties interagissent, ou les erreurs passent facilement inaperçues | Gestion du focus, routage, bug dont la cause n'est pas claire |
| `xhigh` | `high` a été essayé et n'a pas suffi | Un bug très difficile, une grosse refonte risquée |

Si un résultat est faux parce qu'il manquait des informations au modèle, améliorer le prompt ou cette spec. S'il avait tout et a mal raisonné, augmenter l'effort.

Les niveaux ci-dessous sont un point de départ, pas une mesure : les ajuster au fil des étapes.

| Étape | Effort | Pourquoi |
|---|---|---|
| 1 Tokens, 2 Galerie, 3 Icônes | `medium` | Surtout de la transcription depuis Figma ; `low` peut suffire pour les icônes |
| 4 Boutons | `medium` | Seul le comportement au clavier de `Tabs` est délicat, et les tests le couvrent |
| 5a Champs de texte | `medium`, ou `high` pour concevoir `Field` | Tous les formulaires dépendent des props de `Field` |
| 5b Choix, 6 Affichage, 7 États | `medium` | Petits composants indépendants ; vérifier `useToast()` de près |
| 8 Navigation | `high` | Focus qui entre et qui sort, Échap, défilement bloqué, trois états, mobile |
| 9 Mises en page | `medium`, ou `high` pour le changement du routeur | Elle touche les fichiers de Merve et toutes les pages |
| 10 Données fictives, page d'exemple, README | `medium` | Surtout de l'assemblage et de la rédaction |

- **Une session par étape**, avec l'effort réglé au début (`/effort`) : le changer en cours de session peut invalider le cache du prompt, ce qui rend le message suivant plus cher.
- **Relire à part :** lancer `/code-review high` sur les étapes les plus importantes (5a, 8, 9). Le faire avant d'augmenter l'effort de la construction : une relecture neuve peut trouver ce que le premier passage a manqué.
- **Comparer avec Figma à l'œil dans `/kit` :** un écart visuel est plus rapide à repérer qu'à éviter avec plus de réflexion.

### Changements dans les fichiers de Merve (plateforme)

Trois étapes touchent des fichiers qui appartiennent à Merve. `CODEOWNERS` contient encore des noms provisoires, donc GitHub ne demande pas la relecture tout seul : la demander à la main sur ces PR. Les points 2 et 3 ont été acceptés par Merve le 22 décembre, avec les conditions ci-dessous.

| Point | La situation | Choix | Quand |
|---|---|---|---|
| 1. Route de la galerie | `/kit` doit être déclarée dans `app/router.tsx`, dont le commentaire dit « Groups don't edit this file » (les groupes ne modifient pas ce fichier) | Demander à Merve d'accepter une exception d'une ligne | Étape 2 |
| 2. Pied de page | `app/layout/RootLayout.tsx` contient le HTML brut du pied de page, à remplacer par le `Footer` stylé | **Accepté.** `Footer` garde le `LanguageSwitcher` de Merve (passé en prop, stylé par CSS ou par une `className`, pas de nouveau sélecteur), les chemins `/privacy` et `/terms` (contrat avec Amandine) et les textes `footer.*` | Étape 8 |
| 3. En-tête et menu latéral | Le commentaire de `RootLayout.tsx` dit « No shared header » (pas d'en-tête commun), mais [front.fr.md](front.fr.md) §4 et §6.1 donnent à la plupart des pages le même en-tête et le même menu latéral | **Accepté :** `AppLayout` est une route parente, et les pages sont ses enfants. Conditions : un élément d'erreur garde l'en-tête et le menu latéral quand une page échoue, et les données de la mise en page viennent d'un `loader` sur cette route, pas d'un hook qui fait des appels (étape 9). La même PR met à jour le commentaire de `RootLayout.tsx`, [platform/base-overview.fr.md](platform/base-overview.fr.md) (et sa version anglaise) et la partie « Pages » de [platform/contracts.fr.md](platform/contracts.fr.md) | Étape 9 |

### Étape 0. Docs

- `front.md` et `front.fr.md` : l'image et le design system en briques de jeu sont approuvés (20 déc.).
- Cette spec.

### Étape 1. Tokens du design et polices

**Objectif :** `tokens.css` contient les valeurs du design system en briques de jeu ; rien d'autre ne change pour l'instant.

- Lire la page Foundations (`get_variable_defs` et `get_design_context` sur la page `2:2`), puis réécrire `tokens.css` avec toutes les variables : nouvelles valeurs pour les noms existants, nouveaux noms ajoutés (§4). Retirer le commentaire « cubadust 2004 ».
- **Les styles de texte** restent des raccourcis `font`, comme aujourd'hui : `--font-body: 400 14px/20px var(--font-body-family)`. Deux familles : `--font-body-family: 'Nunito', system-ui, sans-serif` et `--font-display-family: 'Fredoka', system-ui, sans-serif` (titres, boutons, intertitres).
- **Les effets** deviennent des tokens `box-shadow` : `--shadow-brick-raised: inset 0 2px 0 #ffffff59, 0 4px 0 #30130859`, `--shadow-popover: 0 4px 12px #30130840`, `--focus-ring: 0 0 0 3px var(--color-border-focus)`.
- **Les polices sont hébergées chez nous**, pas chargées depuis Google Fonts : une requête vers Google depuis chaque page enverrait l'adresse IP du visiteur à un tiers, que la Politique de confidentialité devrait alors déclarer (module RGPD). Ajouter `@fontsource/nunito` et `@fontsource/fredoka` (ou copier leurs fichiers `.woff2` dans `ui/fonts/` avec un `fonts.css`), uniquement les graisses utilisées (400, 700 ; 600, 700). Les deux polices sont sous licence SIL Open Font License : les ajouter à `legal/credits.md`.
- **Vérification du contraste :** chaque couleur de texte sur les fonds où elle apparaît, au moins 4,5:1 (3:1 pour un texte de 18,66 px gras et plus). Une paire qui échoue est signalée dans la PR, et corrigée d'abord dans Figma.
- Pas de copie TypeScript des valeurs : `tokens.css` est la seule source, donc les deux ne peuvent pas diverger. La galerie liste les noms des tokens, pas leurs valeurs.
- Les pages actuelles (champ d'envoi, pied de page, exemple des notes) prennent le nouveau style toutes seules : les vérifier dans le navigateur.

**Terminé quand :** `tokens.css` correspond à Figma, les polices se chargent sans aucune requête externe (onglet Réseau), les paires de contraste sont vérifiées, les crédits sont à jour.

### Étape 2. Page galerie `/kit`

**Objectif :** une page montre tout ce que contient la boîte à outils, et chaque PR suivante y ajoute.

- `ui/gallery/GalleryPage.tsx` : une page avec une section par famille. Dans cette étape : les couleurs (un échantillon par token de couleur, avec son nom, lu avec `getComputedStyle` pour que la valeur affichée soit la vraie), les styles de texte (une ligne d'exemple par style), les espacements, les arrondis et les ombres.
- `ui/gallery/routes.tsx` exporte `kitRoutes` (`/kit`). `app/router.tsx` appartient à Merve (plateforme) : y ajouter `...kitRoutes` est une exception d'une ligne à sa règle « Groups don't edit this file », à convenir d'abord avec Merve.
- Chaque section est un petit composant (`ColorsSection`, `ButtonSection`…), donc une PR suivante ajoute un fichier et une ligne.
- Disponible dans tous les builds, sans lien depuis un menu : les évaluateurs peuvent l'ouvrir pour vérifier le module de design system (seuls les modules entièrement démontrables comptent, sujet p. 11). Ses textes ne sont pas traduits : c'est un outil, pas une page du site.

**Terminé quand :** `/kit` montre tous les tokens de l'étape 1, et le README (étape 5a) explique comment ajouter une section.

### Étape 3. Icônes

**Objectif :** chaque icône de Figma est un composant React, avec un nom accessible ou cachée aux lecteurs d'écran.

- Exporter les 8 icônes de Figma en SVG (`download_assets` ou `get_design_context`) dans `ui/icons/`. Les icônes d'interface de 24 px (menu, fermer, chevron bas, coche, envoi) sont d'une seule couleur : elles utilisent `currentColor` et prennent donc la couleur du texte. `icons/upload.svg` existe déjà : le remplacer par celui de Figma.
- Les trois icônes brillantes de 32 px (recherche, amis et chat, notifications) gardent leurs couleurs. **D'abord vérifier les licences** ([front.fr.md](front.fr.md) §6.1) : `chat_friends.png` et `search.png` ont été téléchargées sur Icon-Icons.com et restent sous la licence de leurs auteurs. Si la licence permet de les utiliser sur le site, les créditer dans `legal/credits.md` ; sinon, les redessiner dans le même style, comme `notifications.svg`.
- Un seul composant `Icon` : `<Icon name="close" />`, décoratif par défaut (`aria-hidden`), ou `<Icon name="close" label={t('…')} />` pour une icône qui porte un sens à elle seule. `name` est un type union : une faute de frappe ne compile pas.
- Galerie : toutes les icônes avec leur nom.

**Terminé quand :** les 8 icônes s'affichent dans la galerie, celles d'une seule couleur suivent `currentColor`, les licences sont vérifiées et créditées.

### Étape 4. Boutons : Button, Icon button, Tab

**Objectif :** les actions dont chaque page a besoin. Cette étape met aussi en place les outils de test (§3, Tests).

- `Button` : `variant` = `primary` | `secondary` | `accent`, `size` = `medium` | `large`, `icon` facultatif (un nom d'icône affiché avant le texte). L'effet brique est le token `--shadow-brick-raised` ; sur `:active`, la brique s'enfonce (ombre plus petite, `translateY`), sauf avec `prefers-reduced-motion`.
- `ButtonLink` : le même style sur un `<Link>` de React Router, pour les actions qui changent de page. Un lien qui ressemble à un bouton reste un lien : le clic droit et l'ouverture dans un nouvel onglet marchent toujours.
- `IconButton` : un bouton carré de 44 px qui contient une `Icon` ; `label` est obligatoire (il devient `aria-label`). 44 px est aussi la taille minimale d'une cible tactile.
- `Tabs` : une liste d'onglets qui suit le modèle d'onglets WAI-ARIA (`role="tablist"`, les flèches passent d'un onglet à l'autre, `aria-selected`). Utilisé par exemple sur la page de profil ou celle des amis.
- Tests : clic, clavier (Entrée et Espace sur le bouton, flèches sur les onglets), désactivé ne fait rien, `type="button"` par défaut.

**Terminé quand :** les trois composants sont dans la galerie avec toutes leurs variantes, les tests passent, et Testing Library est en place pour les étapes suivantes.

### Étape 5a. Champs de texte et aides de formulaire

**Objectif :** les formulaires de chaque groupe (profil, ajout d'un contenu, 2FA, paramètres du compte) sont construits avec eux. La mise en page suit `design/inspirations/elements_layout/forms.png` ([front.fr.md](front.fr.md) §6.1).

- `Field` : l'enveloppe commune. Il affiche le libellé au-dessus du champ, la marque d'obligation ou la mention « facultatif », l'indication et le message d'erreur, et les relie au champ (`useId`, `aria-describedby`, `aria-invalid`). Les trois champs ci-dessous l'utilisent : les règles vivent à un seul endroit.
- `TextField` (`<input>`), `TextArea` (`<textarea>`, avec un compteur de caractères facultatif : `maxLength` affiche « 12 / 280 »), `Select` (un `<select>` natif, stylé ; l'état « Open » de Figma est la liste du navigateur, ce qui donne le clavier et le support des téléphones gratuitement).
- `FormCard` : la carte avec une barre de titre de `forms.png` (elle réutilise `Card` de l'étape 6 quand il existe ; d'ici là, elle a sa propre barre de titre, déplacée dans `Card` à l'étape 6).
- `RequiredLegend` : la ligne qui explique la marque d'obligation.
- **Les erreurs de Zod :** une petite aide, `fieldErrors(zodError)`, transforme une erreur Zod en `{ nomDuChamp: message }` : une page valide avec le schéma de `@ft/shared` et passe chaque message à son champ. Le **refus de l'IA de modération** ([front.fr.md](front.fr.md) §5.1) s'affiche de la même façon : la raison revient de l'API et va dans l'`error` du champ.
- Les champs marchent aussi en mode non contrôlé : ils acceptent `value`/`onChange` ou `defaultValue`/`name`, comme les éléments natifs, donc un formulaire avec `FormData` et un formulaire avec un état React marchent tous les deux.
- **Premier README et publication :** un `ui/README.md` court (comment importer, le lien vers `/kit`, les règles du §3 qu'une page doit suivre), puis un message à l'équipe pour dire que les premiers composants sont prêts ([modules_and_workload.fr.md](modules_and_workload.fr.md) §6.3). L'étape 10 complète le README.

**Terminé quand :** un formulaire avec chaque champ, un champ obligatoire et un facultatif, une erreur et un compteur est dans la galerie ; les tests couvrent les libellés, les erreurs et le compteur ; le premier README est écrit et l'équipe est prévenue.

### Étape 5b. Choix et envoi : Checkbox, Radio, Tag, Upload field

- `Checkbox` et `RadioGroup` : des champs natifs, restylés (l'effet brique sur la case), avec leur libellé. `RadioGroup` prend une légende et des options, dans un `<fieldset>`.
- `Tag` : `state` = `suggested` | `added`. Un tag suggéré est un bouton (« ajouter ce tag »), un tag ajouté a un bouton pour le retirer. Utilisé pour les tags suggérés par la reconnaissance d'images sur la page d'ajout d'un contenu ([front.fr.md](front.fr.md) §5.1).
- `UploadField` : passe dans `ui/upload-field/`, avec le style des trois états de Figma (vide, envoi en cours, terminé). Ses props et son comportement ne changent pas (son callback `upload` lance toujours une `ApiRequestError` pour refuser un fichier) : la page d'ajout d'un contenu du groupe D n'a qu'à mettre à jour son chemin d'import.

**Terminé quand :** les quatre composants sont dans la galerie, et le champ d'envoi marche toujours sur la page d'ajout d'un contenu.

### Étape 6. Affichage : Avatar, Notice, Speech bubble, Card

- `Avatar` : `size` = `small` | `medium` | `large`, l'image avec `alt`, et une solution de repli quand il n'y a pas de photo (les initiales du membre sur une brique colorée). Pastille « en ligne » facultative, pour le statut en ligne de [front.fr.md](front.fr.md) §5.1.
- `Notice` : `tone` = `info` | `error`, un message dans un encadré. `error` utilise `role="alert"`, pour que les lecteurs d'écran le lisent quand il apparaît.
- `SpeechBubble` : `tail` = `top` | `bottom`. Utilisée par le chat (groupe C) et par les libellés au survol des zones cliquables de la pièce.
- `Card` et `CardHeader` : une surface avec une barre de titre facultative (`Card header` dans Figma). Le `FormCard` de l'étape 5a l'utilise désormais.

**Terminé quand :** les quatre composants sont dans la galerie avec leurs variantes, avec des tests pour le repli de l'avatar et le rôle de l'encadré.

### Étape 7. États : chargement, vide, erreur, toast

Aucun d'eux n'est encore dans Figma. Ils sont construits avec les tokens et les composants de l'étape 6, puis ajoutés à Figma pour que le fichier reste la référence.

- `Spinner` (avec un texte « Chargement… » caché et `role="status"`) et `Skeleton` (des briques grises qui ont la forme du contenu à venir, pour les listes).
- `EmptyState` : une icône, une phrase et un bouton d'action facultatif (« Pas encore de contenu. En ajouter un »).
- `ErrorState` : une `Notice` avec un bouton pour réessayer, pour une page dont les données n'ont pas pu se charger. `app/pages/RouteErrorPage.tsx` (Merve) peut l'utiliser.
- `Toast` : un court message dans un coin, qui disparaît tout seul (« Contenu enregistré »), avec `role="status"`, un bouton de fermeture, et un hook `useToast()` pour en afficher un de n'importe où. Ce n'est pas la liste déroulante des notifications, qui appartient au groupe C (§5.2 de front.fr.md).

**Terminé quand :** les quatre états sont dans la galerie, on peut y déclencher le toast, et le texte de chargement est lu par les lecteurs d'écran.

### Étape 8. Navigation : Menu item, Side menu, Icon menu, Header, Footer, fond de page

La plus grosse étape. Si sa PR dépasse ~400 lignes, la couper : 8a (élément de menu, menu latéral, menu d'icônes) et 8b (en-tête, pied de page, fond de page).

- `SideMenu` : un `<nav>` avec des sections, chacune avec un titre et une liste de liens `MenuItem` ([front.fr.md](front.fr.md) §4). États : `unfolded` (à côté du contenu), `folded` (un bouton dans le coin en haut à gauche de la page de la pièce) et `overlay` (ouvert par-dessus la page, sur la page de la pièce et sur téléphone). En `overlay` : Échap le ferme, le focus entre dedans à l'ouverture et revient au bouton à la fermeture, et la page derrière ne défile pas.
- Le menu latéral reçoit ses liens par les props. La liste des catégories vient de la liste des zones cliquables de la pièce ([front.fr.md](front.fr.md) §4) : la page de la pièce (Benjamin) possède cette liste et la transmet. La boîte à outils ne connaît pas les catégories.
- `MenuItem` : un `NavLink` de React Router, donc l'état `current` (`aria-current="page"`) est automatique.
- `IconMenu` : le menu d'icônes de la page de la pièce et de l'en-tête (recherche, notifications, amis et chat, l'avatar du membre). Chaque élément est un lien ou un bouton avec un libellé affiché au survol et au focus ([front.fr.md](front.fr.md) §4). Le nombre de notifications est une prop : le groupe C la fournit.
- `Header` : `type` = `welcome` (logo et sélecteur de langue, passé en prop comme dans `Footer`, `welcome.png`) | `member` (titre du site, slogan, menu d'icônes, `left_side_menu_and_header.png`).
- `Footer` : les liens vers la Politique de confidentialité et les Conditions d'utilisation, et le sélecteur de langue, stylés. `app/layout/RootLayout.tsx` (Merve) affiche déjà le HTML du pied de page : il passe à ce composant dans cette PR (accepté par Merve, §5). Ce qui reste :
  - les liens mènent à `/privacy` et `/terms` : ces chemins sont un contrat avec les pages légales d'Amandine ([platform/contracts.fr.md](platform/contracts.fr.md)) ;
  - leurs textes restent les clés `footer.*` de `common.json` ;
  - le sélecteur de langue est le `LanguageSwitcher` de Merve, passé par `RootLayout` (`<Footer languageSwitcher={<LanguageSwitcher />} />`) et stylé par le CSS du pied de page ou par une `className`. Pas de second sélecteur : celui de Merve enregistre le choix de langue, et plus tard l'enregistrera dans le compte du membre.
- `PageBackground` (`Background/Page` dans Figma) : le fond des pages, ordinateur et mobile.

**Terminé quand :** chaque composant est dans la galerie, le menu latéral marche au clavier seul (ouvrir, se déplacer, fermer avec Échap), et les variantes mobiles s'affichent sous 768 px.

### Étape 9. Mises en page

**Objectif :** une page de test, c'est une mise en page plus un contenu. Les mises en page suivent la page Screens de Figma et [front.fr.md](front.fr.md) §4 et §6.1.

- `AppLayout` : l'en-tête membre en haut, le menu latéral déplié à gauche, le contenu de la page à droite. Sur téléphone, le menu latéral passe en `overlay`, ouvert depuis l'en-tête.
- `WelcomeLayout` : l'en-tête d'accueil, une zone de carte centrée (`welcome.png`).
- `RoomLayout` : le contenu (l'image de la pièce) remplit l'écran ; le titre du site et le menu latéral plié dans le coin en haut à gauche, le menu d'icônes dans le coin en haut à droite. L'image de la pièce et ses zones cliquables n'en font pas partie : la page de la pièce les passe comme enfants (§7).
- **Le routeur ajoute `AppLayout` une seule fois** (accepté par Merve, §5). Dans `app/router.tsx`, c'est l'`element` d'une route parente, à l'intérieur de `RootLayout`, et les pages sont ses `children` :

  ```tsx
  {
    element: <AppLayoutRoute />, // lit les données du loader, affiche <AppLayout> avec la page dans <Outlet />
    loader: appLayoutLoader, // le membre et le nombre de notifications
    children: [
      {
        // Une page qui échoue affiche la page d'erreur dans AppLayout : l'en-tête et le menu latéral restent.
        errorElement: <RouteErrorPage />,
        children: [...socialRoutes, ...contentRoutes],
      },
    ],
  }
  ```

  Une page ne peut pas oublier l'en-tête et le menu latéral, et ils restent en place quand le membre passe d'une page à l'autre. Les pages ne s'enveloppent pas elles-mêmes dans `AppLayout`.
- **L'élément d'erreur est sur une route enfant sans chemin**, comme `router.tsx` le fait déjà pour `RootLayout`. React Router affiche un `errorElement` à la place de la route qui le porte : sur la route de `AppLayout` elle-même, il remplacerait l'en-tête et le menu latéral. Si `appLayoutLoader` lui-même échoue, l'erreur remonte à l'élément d'erreur des enfants de `RootLayout`, et le pied de page reste.
- **Welcome et la pièce restent en dehors de ce groupe**, chacune avec sa propre mise en page (`WelcomeLayout`, `RoomLayout`). Les autres pages du groupe B (le profil, par exemple) vont dedans : `identityRoutes` doit donc être séparée en deux listes.
- Les mises en page ne remplacent pas `RootLayout` : le pied de page y reste.
- **Les données de la mise en page viennent d'un loader, pas d'un hook qui fait des appels.** `AppLayout` (toolkit) reçoit le membre, les liens du menu latéral et le nombre de notifications en props, et ne sait rien de l'API. La route qui l'entoure les charge : `appLayoutLoader`, dans un `app-layout.data.ts`, la même règle que pour les pages dans [platform/adding-a-feature.fr.md](platform/adding-a-feature.fr.md) ; `AppLayoutRoute` les lit avec `useLoaderData()` et les passe à `AppLayout`. Les deux fichiers sont à côté de `RootLayout`, dans `app/layout/` (relecture de Merve). Tant que les routes d'API n'existent pas, le loader renvoie les données fictives de l'étape 10. Les liens du menu latéral ne sont pas chargés : ils viennent de la liste des zones cliquables de la page de la pièce (étape 8).
- **Docs et commentaires mis à jour dans cette PR**, comme Merve l'a demandé. Ils disent « No shared header » (pas d'en-tête commun, chaque type de page a sa propre zone du haut), ce qui ne correspond plus à [front.fr.md](front.fr.md) §4 et §6.1 :
  - le commentaire de `app/layout/RootLayout.tsx` ;
  - [platform/base-overview.md](platform/base-overview.md) et `base-overview.fr.md` : la ligne de `RootLayout.tsx`, et une ligne pour les nouveaux fichiers de `app/layout/` ;
  - la partie « Pages » de [platform/contracts.fr.md](platform/contracts.fr.md) (et sa version anglaise) : quelles pages vont dans `AppLayout` et lesquelles restent en dehors, et la séparation de `identityRoutes`.

**Terminé quand :** les trois mises en page sont dans la galerie en largeur ordinateur et mobile, et correspondent à la page Screens de Figma.

### Étape 10. Données fictives, page d'exemple et README

**Objectif :** un coéquipier qui n'a jamais ouvert la boîte à outils construit une page de test à partir du README seul.

- `ui/mocks/` : des données d'exemple, typées avec les types de `@ft/shared` pour rester alignées avec l'API : quelques membres (avec et sans avatar, en ligne et hors ligne), des contenus pour chacune des 7 catégories ([database_schema.fr.md](database_schema.fr.md)), des demandes d'ami, des notifications, les liens du menu latéral. Les avatars et les images sont de petites images dans `ui/mocks/images/`, faites pour le projet ou libres de droits (créditées). Les données fictives servent uniquement aux pages de test et à la galerie : une vraie page récupère ses données.
- **Page d'exemple :** `ui/gallery/ExamplePage.tsx`, à `/kit/example`, une page faite comme une page de test devrait l'être : sa route est un enfant de `AppLayout` (étape 9), et elle contient un `FormCard` avec des champs et une validation par un schéma de `@ft/shared`, une liste de contenus tirée des données fictives, un état de chargement et un état vide. Courte, commentée, faite pour être copiée.
- `ui/README.md`, complété à partir de la première version de l'étape 5a (en anglais et en français, comme les autres docs) : comment importer, la liste des composants avec une ligne chacun et un lien vers `/kit`, les règles du §3 qu'une page doit suivre (uniquement des tokens, pas de texte en dur, des libellés sur les boutons d'icône), comment ajouter un composant (dossier, test, section de galerie, `index.ts`), et à qui demander.
- Ajouter un lien vers le README dans [platform/adding-a-feature.fr.md](platform/adding-a-feature.fr.md), étape 7 (Page).

**Terminé quand :** la page d'exemple tourne, le README couvre l'import, les composants, les règles et comment en ajouter un, et l'équipe est prévenue que la boîte à outils est complète.

## 6. Après les étapes

- **Code Connect** (facultatif) : relier chaque composant Figma à son fichier React, pour que Figma montre le vrai code. Utile si le design continue de changer ; on peut s'en passer sinon.
- **Menu galaxie** ([front.fr.md](front.fr.md) §4) : un bonus, construit seulement s'il reste du temps, à partir de `MenuItem` et `Icon`.
- **Vérifications visuelles :** des captures de la galerie comparées entre deux versions. Seulement si les régressions deviennent un problème : c'est un outil de plus à expliquer.

## 7. Hors de la boîte à outils

- **L'image de la pièce et ses zones cliquables.** Elles appartiennent à la page de la pièce (`features/room/`, Benjamin) : la liste des zones, les polygones SVG et l'image sont du code produit, pas des composants réutilisables ([front.fr.md](front.fr.md) §2, §3.3). La boîte à outils donne à la page de la pièce son cadre (`RoomLayout`) et ses pièces (`SpeechBubble` pour les libellés au survol, `SideMenu`, `IconMenu`).
- **La récupération des données.** Les composants n'appellent jamais l'API. Les pages et leurs fichiers `*.data.ts` le font ([platform/adding-a-feature.fr.md](platform/adding-a-feature.fr.md)).
- **Le mode sombre.** Le design system n'a qu'un thème clair ([front.fr.md](front.fr.md), 9 déc.).
- **Une bibliothèque d'interface** (MUI, Chakra…) ou **Storybook.** Elles ajouteraient beaucoup de code et d'outils à expliquer à l'évaluation ; la page galerie fait le travail de Storybook avec du React simple.
