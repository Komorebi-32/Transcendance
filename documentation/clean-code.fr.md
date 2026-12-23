[English](clean-code.md) · **Français** (traduction : la version anglaise fait foi)

# Code propre

Les règles pour tout le code du dépôt, écrit par une personne ou par une IA. Le but : chaque membre peut lire n'importe quel fichier, le modifier sans risque et l'expliquer à l'évaluation.

Elles s'appliquent au code que tu ajoutes ou modifies. Ne réécris pas l'ancien code juste pour les respecter : fais-le dans une pull request `refactor` à part.

Les règles marquées **[lint]** sont vérifiées par `pnpm lint`. Les autres le sont en review.

## 1. Noms

Un nom dit ce qu'est la chose ou ce qu'elle fait, pour qu'on n'ait pas besoin de l'ouvrir.

| Quoi | Forme | Exemple |
|---|---|---|
| Variable, fonction | `camelCase` | `pageCount`, `formatFileSize` |
| Fonction | Commence par un verbe | `readError`, `removeFile`, `toNote` |
| Booléen | Se lit comme oui ou non | `isImage`, `canSee`, `sending` |
| Liste | Pluriel | `notes`, `rows` |
| Constante fixe | `UPPER_SNAKE_CASE` | `NOTE_MAX_LENGTH` |
| Type, classe, composant | `PascalCase` | `NotePage`, `NotesService`, `UploadField` |
| Props d'un composant | `<Composant>Props` | `UploadFieldProps` |
| Schéma Zod et son type | `XxxSchema` et `Xxx` | `NoteSchema`, `Note` |
| Hook React | `use` + ce qu'il donne | `useOnlineFriends` |
| Fichier de composant | `PascalCase.tsx` | `NotesPage.tsx` |
| Autre fichier | `kebab-case.ts`, puis son rôle | `file-size.ts`, `notes.service.ts`, `notes.data.ts` |

- **Des mots entiers, en anglais** : `message`, pas `msg`. Les formes courtes courantes sont acceptées : `id`, `url`, `props`, `ref`.
- **Pas de lettre seule**, sauf `t` (traductions), `a` et `b` dans un tri, et `_` pour un paramètre inutilisé.
- **Pas de mots vides** : `data`, `info`, `temp`, `handleStuff`. Dis de quelles données il s'agit.
- **L'unité dans le nom** quand le type ne la montre pas : `timeoutMs`, `maxSizeBytes`.
- **Pas de nombre ni de texte inexpliqué** : donne-lui une constante nommée.
- **Un mot par idée** : si le code dit `remove`, n'ajoute pas `delete` et `destroy` pour la même action.

## 2. Fonctions

**Une fonction, un but.** Elle est aussi petite que ce but le permet.

Le test : décris la fonction en une phrase. S'il te faut un « et », elle a sans doute deux buts.

- **Un seul niveau de détail.** Une fonction coordonne des étapes, ou bien elle en réalise une.
- **Découpe quand une partie mérite son propre nom**, sert deux fois ou a besoin de son propre test. Ne découpe pas une fonction claire en morceaux qui n'ont de sens qu'ensemble : il faudrait sauter de l'un à l'autre pour la lire.
- **Sors tôt.** Traite d'abord les refus, puis le cas normal, sans imbrication.
- **Pas de paramètre booléen qui change le comportement** : écris deux fonctions.
- **Pas d'effet caché.** Une fonction nommée `getX` ne modifie rien. Sépare les calculs de ce qui parle à la base, au réseau ou à l'écran.

| Limite **[lint]** | Maximum |
|---|---|
| Lignes par fonction, sans les lignes vides ni les commentaires | 40 |
| Lignes par composant (`.tsx`) | 80 |
| Paramètres | 4. Au-delà, passe un objet |
| Blocs imbriqués | 3 |
| Complexité (nombre de chemins dans la fonction) | 10 |

Ce sont des plafonds, pas des objectifs : la plupart des fonctions doivent être bien en dessous. Ils ne s'appliquent pas aux tests, sauf l'imbrication et la complexité.

```ts
// ❌ Deux buts, des blocs imbriqués et des noms qui ne disent rien
async function handle(d: Note, f: boolean) {
  if (d) {
    if (d.text.length <= 280) {
      await save(d);
      if (f) await notify(d);
    }
  }
}

// ✅ Un seul but ; l'appelant choisit s'il faut notifier
async function saveNote(note: Note): Promise<void> {
  if (note.text.length > NOTE_MAX_LENGTH) {
    throw new ApiException('validation_failed', 'Note too long');
  }
  await save(note);
}
```

## 3. Composants React

| Règle | Raison |
|---|---|
| Un composant **affiche**. | React rappelle un composant à chaque changement de ses props ou de son état, aussi souvent qu'il le veut. Un composant qui ne fait que transformer des données en page reste court et se lit facilement. |
| Le chargement et l'envoi vont dans le fichier `*.data.ts` de la feature. | Une requête lancée dans le composant se relancerait à chaque appel. Le routeur exécute le code de `*.data.ts` une seule fois, au bon moment : le chargement avant d'afficher la page, l'envoi quand l'utilisateur valide, et un chargement raté va sur la page d'erreur de la route. |
| La logique d'état réutilisable va dans un hook `useXxx`. | Plusieurs composants partagent la même logique, par exemple un socket et la liste qu'il remplit, sans la copier. |
| Les calculs vont dans de simples fonctions. | Une simple fonction est une fonction sans React dedans. Elle se teste sans navigateur et se réutilise partout. |
| Découpe un composant quand une partie de la page a son propre nom : `NoteForm`, `NoteList`. | Chaque partie se lit, se modifie et se réutilise seule, et la page ne fait que les assembler. |
| Ne garde pas dans un état ce que tu peux calculer à partir des props ou d'un autre état. | Une copie gardée n'est pas mise à jour quand la valeur d'origine change : les deux se désynchronisent et la page affiche une valeur fausse. Calculée pendant l'affichage, elle est toujours juste. |
| Utilise `useEffect` seulement pour te brancher à quelque chose hors de React (un socket, un minuteur, le DOM), et nettoie derrière toi. | Une action lancée pendant l'affichage se relancerait à chaque appel. React exécute un effet une fois la page dessinée, et son nettoyage quand le composant s'en va, pour qu'un socket ou un minuteur ne continue pas de tourner. Pour une valeur interne à React, un effet ajoute seulement un affichage avec une valeur fausse. |
| Le texte de l'interface passe par l'[i18n](platform/i18n.fr.md). Les couleurs, les espacements et les polices viennent des tokens de `apps/web/src/ui/tokens.css`. | Le site existe en trois langues, et un changement de design se fait une seule fois, dans les tokens. |

## 4. Docstrings

On utilise [TSDoc](https://tsdoc.org), le standard pour TypeScript : un bloc `/** … */` juste au-dessus du code. Les éditeurs l'affichent au survol.

**Écris-en une quand le nom et les types ne disent pas tout** : une règle, un effet de bord, un cas particulier, une unité, une erreur que l'appelant doit gérer. `getNote(id: Uuid): Promise<Note>` n'en a pas besoin.

La syntaxe, toujours dans cet ordre (en anglais, comme tout le code) :

```ts
/**
 * One sentence: what it does, starting with a verb.
 *
 * Optional: why it exists, or what may surprise the caller.
 *
 * @param viewerId - Who is asking. Not always the owner of the file.
 * @returns `false` too when the room does not exist.
 * @throws {@link ApiException} `not_found` when the file does not exist.
 */
```

- Si une phrase suffit, écris une seule ligne : `/** Saves the file under a generated name and returns its id. */`
- Ajoute un tag seulement s'il en dit plus que la signature. Jamais de ligne comme `@param id - The id`.
- Ne répète jamais les types : TypeScript les a déjà.
- Tu as modifié le code ? Mets sa docstring à jour dans le même commit. Une docstring fausse est pire que pas de docstring.

## 5. Commentaires

- **Dis pourquoi, pas quoi.** Si un commentaire explique ce que fait le code, cherche d'abord un meilleur nom.
- Pas de code en commentaire : Git garde l'historique.
- Le code temporaire dit quand il disparaît : `TEMPORARY until login exists: …`. S'il y a une issue, ajoute son numéro.
- Les commentaires et les docstrings sont en anglais.

## 6. Types

- Pas de `any` **[lint]**. Pour une valeur inconnue, utilise `unknown`, puis vérifie-la.
- Pas de `!` pour faire taire un `null` possible **[lint]** : traite le cas.
- Évite `as`, qui désactive la vérification. Si tu n'as pas d'autre choix, un commentaire dit pourquoi c'est sûr. `as const` est accepté.
- Les données qui viennent de l'extérieur (requête, formulaire, URL, réponse de l'API) sont vérifiées par un schéma Zod.
- Ce que le front et le back partagent est dans `@ft/shared` : le type vient du schéma (`z.infer`), il n'est jamais écrit une deuxième fois. Voir [contracts.fr.md](platform/contracts.fr.md).

## 7. Erreurs

- **API :** lance une `ApiException` avec un code de la liste partagée, ou l'exception NestJS qui correspond.
- **Web :** chaque appel raté lance une `ApiRequestError`. Affiche `t(errorMessageKey(error))`, jamais `error.message`.
- **N'avale jamais une erreur.** Un `catch` la traite ou la relance. Si l'ignorer est le bon choix, un commentaire dit pourquoi.
- Attrape une erreur seulement là où tu peux faire quelque chose d'utile. Sinon, laisse-la remonter : le filtre de l'API et la page d'erreur de la route s'en occupent.
- Ne mets jamais un mot de passe, un token ou une donnée personnelle dans une erreur ou un log.

## 8. Où va le code

- Suis les couches de [adding-a-feature.fr.md](platform/adding-a-feature.fr.md) : le controller gère HTTP, le service contient la logique, la page affiche le résultat.
- Le code reste dans sa feature. Il passe dans un endroit partagé (`apps/web/src/ui/`, `apps/api/src/common/`, `packages/shared/`) quand une deuxième feature en a besoin.
- **Cherche avant d'écrire** : la fonction ou le composant existe peut-être déjà.
- **Pas de code « pour plus tard »** : aucune option, aucun paramètre, aucune couche dont rien ne se sert aujourd'hui.
- Deux morceaux de code qui se ressemblent peuvent rester séparés. Fusionne-les quand ils doivent toujours changer ensemble.
- Supprime le code inutilisé.

## 9. Tests

- Teste ce qui peut casser : règles métier, permissions, validation, cas d'erreur. Ne teste pas le framework.
- Une correction de bug arrive avec un test qui échoue sans elle.
- Le nom dit le comportement : `refuses a file over the size limit`, pas `test upload 2`.
- Un comportement par test : préparer, agir, vérifier.
- Teste le résultat, pas les étapes internes, pour qu'un refactor ne casse pas le test.
- Les fichiers sont à côté du code : `*.spec.ts` dans l'API, `*.test.ts` dans l'application web.

## 10. Règles pour les assistants IA

Une IA suit toutes les règles ci-dessus, et les règles de comportement d'[AGENTS.md](../AGENTS.md). Elles ne sont écrites que là, pour qu'aucune copie ne puisse s'en écarter : les outils d'IA chargent ce fichier directement.

La personne qui commite le code en est responsable, quel que soit son auteur.

## 11. Avant d'ouvrir une pull request

```bash
pnpm format && pnpm lint && pnpm typecheck && pnpm build && pnpm test
```

- [ ] Aucun nouveau warning de lint dans les fichiers modifiés
- [ ] Chaque fonction a un seul but, et son nom le dit
- [ ] Des docstrings là où la signature ne suffit pas, et toujours vraies
- [ ] Pas de code inutilisé, en commentaire ou « pour plus tard »
- [ ] Tu peux expliquer chaque ligne

Les limites du §2 et la règle du `!` sont des warnings pour l'instant, car du code plus ancien les dépasse. Les warnings ne font pas échouer la CI. Ils deviendront des erreurs une fois ce code corrigé.

Commits, branches et reviews : [CONTRIBUTING.fr.md](../CONTRIBUTING.fr.md).

## 12. Comment les outils d'IA trouvent ces règles

| Fichier | Rôle |
|---|---|
| `AGENTS.md` | La version courte, lue par beaucoup d'outils de code IA. **Le seul endroit des règles de comportement pour les IA** |
| `CLAUDE.md` | Fait charger `AGENTS.md` par Claude Code |
| `.gemini/settings.json` | Fait charger `AGENTS.md` par Gemini CLI |
| `eslint.config.mjs` | Vérifie les règles mesurables, quel que soit l'auteur du code |

Ton outil lit un autre fichier ? Fais pointer ce fichier vers `AGENTS.md`, ne copie pas les règles. Dans un chat du navigateur, qui ne voit pas le dépôt, colle `AGENTS.md` au début.
