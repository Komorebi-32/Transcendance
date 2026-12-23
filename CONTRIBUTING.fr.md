[English](CONTRIBUTING.md) · **Français** (traduction : la version anglaise fait foi)

# À quoi sert ce doc

Comment on travaille avec Git et GitHub sur Transcendance : branches, messages de commit, pull requests et issues. Lis-le une fois avant ton premier commit, puis garde-le comme référence.

Les notes qui changent souvent et n'ont pas besoin de review (comptes rendus de réunion, glossaire, guides pratiques) vont dans le [wiki](https://github.com/Komorebi-32/Transcendance/wiki), pas dans le dépôt. Le wiki est un dépôt git séparé : modifie-le directement, sans branche ni pull request. Les décisions et les docs qui décrivent le code restent dans `documentation/` et passent par des pull requests.

La plupart des docs ont une version française à côté d'eux, nommée `<nom>.fr.md`, avec un lien en haut pour changer de langue. La version anglaise fait foi. Si tu modifies un doc qui a une version française, mets les deux à jour dans la même pull request.

Sources : `documentation/en.subject.transcenDANCE.pdf` (v21.1), [Conventional Commits 1.0.0](https://www.conventionalcommits.org/fr/v1.0.0/), [modules_and_workload.fr.md](documentation/modules_and_workload.fr.md) pour les groupes. Dernière mise à jour : 10 déc. 2026.

## Pourquoi ces règles

Git fait partie de la note. Le sujet (p. 8) demande que le dépôt montre :
- des commits de tous les membres de l'équipe,
- des messages de commit clairs qui décrivent les changements,
- une vraie répartition du travail dans l'équipe.

À l'évaluation, chacun de nous explique aussi comment le travail a été réparti et quelle a été sa contribution (p. 6).

Les évaluateurs regardent le dépôt que nous rendons (p. 31). Un dépôt cloné ne contient que les commits : nos pull requests, reviews et issues restent sur GitHub. L'historique de `main` doit donc raconter l'histoire à lui seul : un commit clair par changement, avec son auteur et la partie du projet qu'il touche.

## 1. Le workflow en bref

```
issue #12 → branche feat/12-room-hotspots → commits → pull request → review → squash merge dans main
```

1. Prends une issue (ou crée-la) et assigne-toi.
2. Crée une branche depuis un `main` à jour.
3. Commite un changement à la fois (commits atomiques, §3.5), au format de commit (§3).
4. Ouvre une pull request vers `main`. Son titre suit le format de commit.
5. Un autre membre la relit et l'approuve.
6. Tu fais le squash and merge. GitHub supprime la branche et ferme l'issue.

## 2. Branches

### 2.1 `main`, la seule branche durable

- Personne ne pousse directement sur `main`. Chaque changement passe par une pull request.
- Une pull request demande **1 approbation** d'un autre membre. Idéalement quelqu'un d'un autre groupe : cette personne devient la deuxième à pouvoir expliquer le module à l'évaluation ([modules_and_workload.fr.md](documentation/modules_and_workload.fr.md) §6.4).
- `main` marche toujours : le projet démarre avec la commande unique du README, et la console du navigateur n'affiche ni erreur ni warning (sujet p. 8).
- Pas de `git push --force` sur `main`.
- Dès que la CI existe, une pull request n'est mergée que si la CI est verte.

GitHub impose ces règles (§7.3) : une erreur est bloquée au lieu de casser `main`.

### 2.2 Branches de travail

Une branche par issue, et de courte durée : vise un merge en 2 à 3 jours. Découpe un gros module en plusieurs pull requests qui laissent chacune `main` fonctionnel, par exemple d'abord l'endpoint de l'API, puis la page.

Nom : `<type>/<issue>-<nom-court>`, en minuscules, avec des mots séparés par des tirets. Le type est celui que tu utiliseras dans les commits (§3.2). Un petit changement docs ou chore sans issue n'a pas de numéro.

| Branche | Travail |
|---|---|
| `build/1-docker-compose` | Docker Compose, démarrage en une commande |
| `build/2-https-proxy` | Reverse proxy et HTTPS |
| `feat/3-db-schema-a` | Schéma A et sa première migration |
| `feat/5-auth-email-password` | Inscription et connexion par email et mot de passe |
| `feat/8-oauth-42` | Connexion avec 42 |
| `feat/10-ui-buttons-inputs` | Premiers composants du design system |
| `feat/12-room-hotspots` | Image de la pièce avec des hotspots cliquables |
| `feat/15-chat-live` | Chat en direct par WebSocket |
| `feat/18-upload-photos` | Upload de photos avec validation |
| `fix/24-chat-duplicate-messages` | Une correction de bug |
| `docs/readme-run-steps` | Un changement du README, sans issue |

## 3. Commits

Chaque commit est **atomique** : il contient un changement complet et rien d'autre (§3.5). Son message suit [Conventional Commits 1.0.0](https://www.conventionalcommits.org/fr/v1.0.0/), avec la liste de types du `config-conventional` de commitlint (§7.1).

### 3.1 Format

```
<type>(<scope>): <description>

[corps, optionnel]

[footer(s), optionnel(s)]
```

- **Description** : ce que fait le changement, à l'impératif (« add », pas « added » ni « adds »), en minuscules, sans point final. Elle doit compléter la phrase « If applied, this commit will... ». La première ligne entière fait 72 caractères au maximum.
- **Corps** : le pourquoi et le comment. Laisse une ligne vide après la première ligne, et coupe les lignes à 72 caractères.
- **Footers** : des données structurées, une par ligne, à la fin :
  - `Closes #12` ou `Fixes #24` ferme une issue, `Refs: #12` la lie sans la fermer.
  - `Co-authored-by: Prénom Nom <email>` crédite la personne avec qui tu as travaillé en binôme. Utilise l'email de son compte GitHub, ou son adresse `12345+login@users.noreply.github.com`.
  - `BREAKING CHANGE: <ce que les autres doivent changer>` (§3.2).

### 3.2 Types

| Type | Quand |
|---|---|
| `feat` | Une nouvelle fonctionnalité pour les utilisateurs |
| `fix` | Une correction de bug |
| `docs` | Documentation seule : README, `documentation/`, commentaires dans le code |
| `style` | Formatage seul (espaces, points-virgules), sans changement de comportement. Les changements de CSS sont `feat` ou `fix`, pas `style`. |
| `refactor` | Un changement de code qui ne corrige pas de bug et n'ajoute pas de fonctionnalité : renommer, déplacer, découper |
| `perf` | Une amélioration de performance |
| `test` | Ajouter ou corriger des tests |
| `build` | Docker, Dockerfiles, Compose, Makefile, dépendances (`package.json`) |
| `ci` | Configuration de la CI (GitHub Actions) |
| `chore` | Tout le reste, qui ne touche pas l'app : `.gitignore`, config de l'éditeur |
| `revert` | Annuler un commit précédent |

**Breaking change** n'est pas un type. Ajoute `!` après le type ou le scope, et explique-le dans un footer `BREAKING CHANGE:`. Utilise-le quand un autre groupe doit changer quelque chose de son côté : une route d'API renommée, un événement WebSocket modifié, une migration sur une table partagée. Ce sont les contrats de [modules_and_workload.fr.md](documentation/modules_and_workload.fr.md) §6.3 : préviens donc aussi le groupe directement.

### 3.3 Scopes

Le scope indique quelle partie du projet le commit touche. Il est en minuscules et vient du tableau ci-dessous. Omets-le quand un changement concerne tout le projet, par exemple `chore: ignore .env files`. Un seul scope par commit : si tu en as besoin de deux, le commit fait sans doute deux choses, alors découpe-le (§3.5).

Les groupes viennent de [modules_and_workload.fr.md](documentation/modules_and_workload.fr.md) §6.2. La colonne indique qui possède la zone, pas qui a le droit d'y commiter. Pour ajouter un scope, ajoute-le à ce tableau et à `commitlint.config.mjs` (§7.1) dans la même pull request.

| Scope | Ce qu'il couvre | Groupe |
|---|---|---|
| `front`, `back` | Configuration globale de l'app React ou de l'app NestJS : routing, module racine, config du lint | A |
| `docker` | Docker Compose, Dockerfiles, reverse proxy, HTTPS | A |
| `db` | Schéma, migrations, configuration de l'ORM, données de seed | A |
| `i18n` | Mise en place des traductions et clés | A |
| `pwa` | Manifest, service worker, mode hors ligne | A |
| `auth` | Inscription et connexion par email et mot de passe, sessions | B |
| `oauth` | Connexion avec 42 | B |
| `2fa` | Deuxième étape de connexion avec un code TOTP | B |
| `profile` | Page de profil, modification du profil, avatar | C |
| `ui` | Design system : composants, palette, typographie, icônes | B |
| `room` | Page de la pièce, hotspots, menu latéral | B |
| `ws` | Hub WebSocket, présence, mises à jour en direct | C |
| `chat` | Chat | C |
| `friends` | Amis et statut en ligne | C |
| `notif` | Notifications | C |
| `browsers` | Support de navigateurs supplémentaires et leurs limites documentées | C |
| `legal` | Pages Politique de confidentialité et Conditions d'utilisation | C |
| `readme` | README | C |
| `content` | Types de contenus et leurs pages (livres, films, musique...) | D |
| `upload` | Upload de fichiers : validation, stockage, aperçu, suppression | D |
| `search` | Recherche, filtres, tri, pagination | D |
| `tagging` | Reconnaissance d'images et tags | D |
| `moderation` | IA de modération de contenu | D |
| `gdpr` | Export et suppression des données | D |
| `3d` | Pièce en 3D (stretch) | Matthieu |

### 3.4 Exemples

```
feat(room): add clickable hotspots on the room image
fix(oauth): show an error when the user denies access on 42
build(docker): add nginx reverse proxy with TLS
docs(readme): add run instructions
refactor(upload): extract file validation into a pipe
test(auth): cover login with a wrong password
chore: ignore .env files
```

Un message complet, avec un corps et des footers :

```
feat(chat)!: merge chat event types into chat:message

The hub switched on five event names, one per message type. A single
event with a type field is simpler, and notifications can reuse it.

BREAKING CHANGE: clients send chat:message with { type, body }
Closes #15
Co-authored-by: Name Surname <12345+login@users.noreply.github.com>
```

À ne pas faire :

| Message | Problème |
|---|---|
| `update` | Pas de type, ne dit rien |
| `doc: add readme` | Le type est `docs` |
| `feat(Room): Added hotspots.` | Scope en majuscule, passé, majuscule au début, point final |
| `feat(room, chat): ...` | Deux scopes : découpe le commit |
| `feat(room): add hotspots and fix login typo` | Deux changements : deux commits (§3.5) |

### 3.5 Commits atomiques

**Règle : chaque commit est atomique.** Il contient un seul changement logique, complet, et rien d'autre.
- **Un changement** : sa première ligne le nomme avec un type et un scope, sans « and ».
- **Complet** : le code compile toujours et les tests passent après lui. Le changement arrive avec ce dont il a besoin : ses tests, sa migration, ses clés i18n, sa ligne dans `.env.example`.
- **Rien d'autre** : pas de correction sans rapport, pas de reformatage d'un fichier que tu as ouvert par hasard, pas de `console.log` de debug oublié.

Atomique, c'est une question de sens, pas de taille. Un commit peut toucher plusieurs fichiers, comme un endpoint et son test, et rester atomique. Un commit de deux lignes qui corrige un bug et renomme une variable ne l'est pas.

La même règle s'applique un niveau au-dessus. Une pull request fait une seule chose (une issue), parce qu'elle devient un seul commit sur `main` (§4.3).

**Pourquoi**
- **Reviews** : la personne qui relit lit la pull request commit par commit, et chaque message dit à quoi s'attendre. Un bug caché dans un commit qui renomme et reformate aussi passe inaperçu.
- **Annuler** : `git revert <commit>` retire exactement un changement. Si un commit mélange une correction et une fonctionnalité, annuler la fonctionnalité retire aussi la correction.
- **Trouver les bugs** : `git bisect` parcourt l'historique pour trouver le commit qui a cassé quelque chose. Ça ne marche que si chaque commit compile, et ça n'aide que si le commit fautif fait une seule chose.
- **Messages clairs** : un commit qui fait une seule chose est facile à nommer. La plupart des mauvais messages (« update », « fixes ») viennent de commits qui font plusieurs choses.
- **Évaluation** : un changement par commit donne gratuitement des « messages de commit clairs qui décrivent les changements » (sujet p. 8). Chacun de nous peut aussi montrer ses propres commits en expliquant sa partie.

**Comment**
1. **Planifie les étapes.** Avant de coder, découpe l'issue en étapes, un commit chacune. Pour `feat/12-room-hotspots` :
   ```
   feat(room): add the hotspot list of the living room
   feat(room): show hotspots as buttons over the room image
   feat(room): open the content list on hotspot click
   feat(room): highlight a hotspot on hover and keyboard focus
   ```
2. **Commite dès qu'une étape marche**, avant de commencer la suivante, pas en fin de journée.
3. **Regarde avant de commiter.** `git status` liste les fichiers modifiés. `git diff` montre les changements pas encore indexés. `git diff --staged` montre exactement ce que le commit contiendra.
4. **Indexe volontairement.** Nomme les fichiers : `git add src/room/Room.tsx`. Évite `git add .` et `git commit -a`, qui prennent tout, y compris les changements sans rapport. Pour ne prendre qu'une partie d'un fichier, lance `git add -p` : Git montre chaque bloc de changements et demande s'il faut l'indexer (`y` oui, `n` non, `s` le découper plus finement, `q` quitter). `git restore --staged <fichier>` retire un fichier de l'index.
5. **Garde les changements annexes à part.** Tu as repéré un bug ailleurs, ou un fichier à reformater ? Ne le glisse pas dans ton commit. Commite-le séparément (avec `git add -p` sur ces lignes seulement), ou ouvre une issue. Le reformatage et les renommages ont leur propre commit `style` ou `refactor`.
6. **Interrompu par une urgence ?** Mets ton travail en cours de côté avec `git stash`, fais et commite le changement urgent, puis récupère ton travail avec `git stash pop`.
7. **Oublié quelque chose dans ton dernier commit ?** Indexe-le, puis lance `git commit --amend --no-edit` pour l'ajouter à ce commit. Si tu l'avais déjà poussé, enchaîne avec `git push --force-with-lease`, et seulement sur ta propre branche.

Avant chaque commit, vérifie :
- [ ] La première ligne nomme un seul changement, avec un type et un scope.
- [ ] `git diff --staged` montre ce changement et rien d'autre.
- [ ] Le code compile et les tests passent.

## 4. Pull requests

### 4.1 En ouvrir une

- Branche de base : `main`. Ouvre-la tôt en draft si tu veux des retours avant qu'elle soit finie.
- **Titre** : une première ligne de commit (§3). Au merge, il devient le commit sur `main` : il compte donc plus que les commits de ta branche.
- **Description** : elle devient le corps de ce commit. Dis pourquoi et comment, comment tester, puis les footers (`Closes #12`, `Co-authored-by:`).
- Demande une review à une personne.
- Garde-la petite et atomique : une issue, un objectif (§3.5). Sous environ 400 lignes modifiées, une review prend quelques minutes au lieu de quelques heures.

### 4.2 En relire une

Fais la review sous un jour ouvré, pour que les branches restent courtes. Avant d'approuver, vérifie :
- [ ] Le projet démarre avec la commande unique, et le changement marche quand tu l'essaies.
- [ ] Aucune erreur ni warning dans la console du navigateur, dans la dernière version de Chrome (sujet p. 8).
- [ ] Les formulaires et les saisies sont validés dans le front et dans le back (p. 9).
- [ ] Aucun identifiant dans le code : ils restent dans `.env`, et les nouvelles variables sont ajoutées à `.env.example` (p. 9).
- [ ] Le texte de l'interface passe par l'i18n, jamais en dur.
- [ ] Un changement de schéma arrive avec sa migration.
- [ ] Le code suit [clean-code.fr.md](documentation/clean-code.fr.md) : des noms clairs, un but par fonction, aucun nouveau warning de lint.
- [ ] Tu comprends assez le code pour l'expliquer à l'évaluation. Sinon, demande dans la review : c'est à ça que servent les reviews.
- [ ] Le titre suit le §3.

Ensuite, approuve, ou demande des changements avec des commentaires concrets.

### 4.3 Merger

- L'auteur merge, une fois la pull request approuvée et la CI verte.
- Utilise **Squash and merge**, la seule méthode activée. Tous les commits de la branche deviennent un seul commit sur `main`, attribué à l'auteur de la pull request. Les commits atomiques de la branche ont servi à la review. Sur `main`, l'unité atomique est la pull request : une fonctionnalité entière peut être annulée en un seul commit, et les commits de suivi de la review restent hors de `main`.
- Dans la boîte de merge, vérifie le message avant de confirmer : le titre suit le §3 (GitHub ajoute le numéro de la pull request, comme `(#12)`), le corps donne le pourquoi et le comment, et les footers viennent en dernier (`Closes #12`, lignes `Co-authored-by:`).
- GitHub supprime la branche tout seul. Supprime la tienne en local (§5).

## 5. Commandes du quotidien

```bash
# Partir d'un main à jour
git switch main
git pull

# Créer ta branche
git switch -c feat/12-room-hotspots

# Travailler et commiter un changement à la fois (§3.5)
git status
git diff
git add src/room/Room.tsx    # ou git add -p pour choisir des parties d'un fichier
git commit -m "feat(room): add clickable hotspots on the room image"

# Premier push, puis ouvrir la pull request (ou l'ouvrir sur github.com)
git push -u origin feat/12-room-hotspots
gh pr create --base main

# main a avancé ? Récupérer ses changements dans ta branche
git fetch origin
git merge origin/main        # en cas de conflit : corrige les fichiers, git add, puis git commit
git push

# Après le merge : retour sur main, suppression de ta branche locale
git switch main
git pull
git branch -D feat/12-room-hotspots
```

- **Merge, pas rebase, pour mettre ta branche à jour.** La branche est squashée à la fin, donc son historique n'a pas d'importance. Un merge résout les conflits une seule fois et n'a jamais besoin de force push. Si tu préfères rebaser, lance `git rebase origin/main`, puis `git push --force-with-lease`. Fais-le seulement sur ta propre branche, jamais sur une branche où quelqu'un d'autre travaille.
- **`-D`, pas `-d`, pour supprimer la branche.** Après un squash, Git ne voit pas que tes commits sont dans `main`, donc `-d` refuse.

## 6. Issues

Une issue est un ticket : une tâche à faire, un bug à corriger ou une question à trancher. Tout ce qu'on planifie vit dans les issues, pour que chacun voie qui fait quoi. Ça nous aide aussi à répondre à « comment le travail a-t-il été organisé et réparti » à l'évaluation (p. 6).

- **Taille** : une issue pour une pull request, idéalement 1 à 3 jours de travail. Un module est une issue parente avec des sous-issues.
- **Titre** : la tâche en mots simples, par exemple « Add clickable hotspots to the room ».
- **Assignee** : la personne qui s'en charge. Assigne-toi quand tu commences, pour que deux personnes ne prennent jamais la même tâche.
- **Labels** : un type (`bug`, `enhancement`, `documentation`, `question`) et un groupe (`group:A-platform`, `group:B-identity`, `group:C-social`, `group:D-content`).
- **Milestones** : elles suivent le plan de [modules_and_workload.fr.md](documentation/modules_and_workload.fr.md) : `Foundations` (structure du dépôt, Docker, schéma, les contrats du §6.3), `Core: mandatory + 14 points`, `Buffer: 7 points`, `Stretch`. L'équipe fixe leurs échéances.
- **Fermeture** : écris `Closes #12` (ou `Fixes #24` pour un bug) dans la description de la pull request. L'issue se ferme quand la pull request est mergée dans `main`.
- **Bugs** : donne les étapes pour reproduire, ce que tu attendais, ce qui s'est passé, et le navigateur.

## 7. Vérifications automatiques et réglages du dépôt

Une règle que personne ne vérifie finit oubliée, alors des outils les vérifient pour nous. Le groupe A (Plateforme) les met en place avec la structure du dépôt et la CI.

### 7.1 commitlint et husky, sur ta machine

- **commitlint** lit un message de commit et le vérifie selon nos règles : la liste des types, les scopes du §3.3, les minuscules, la longueur de la première ligne. Il refuse `doc: update readme` ou `added stuff`.
- **husky** partage des hooks Git avec l'équipe. Un hook est un script que Git lance à un moment précis, ici `commit-msg`, juste après que tu as écrit un message. Git garde les hooks dans `.git/hooks`, qui n'est jamais poussé. husky les stocke dans le dépôt (`.husky/`) et les active pour tout le monde au `npm install`.

Ensemble : chaque `git commit` lance commitlint, et un mauvais message annule le commit en donnant la raison.

```
⧗   input: added room
✖   subject may not be empty [subject-empty]
✖   type may not be empty [type-empty]
```

`git commit --no-verify` saute le hook. C'est pour ça que la CI vérifie aussi le titre de la pull request (§7.2).

Mise en place, une seule fois, à la racine du dépôt (avec un `package.json` racine pour l'outillage) :

```bash
npm install --save-dev husky @commitlint/cli @commitlint/config-conventional
npx husky init                                            # crée .husky/ et le script "prepare"
echo 'npx --no -- commitlint --edit "$1"' > .husky/commit-msg
rm .husky/pre-commit                                      # hook d'exemple qui lance npm test, inutile pour l'instant
```

`commitlint.config.mjs` :

```js
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'header-max-length': [2, 'always', 72],
    'scope-enum': [2, 'always', [
      'front', 'back', 'docker', 'db', 'i18n', 'pwa',
      'auth', 'oauth', '2fa', 'profile', 'ui', 'room',
      'ws', 'chat', 'friends', 'notif', 'browsers', 'legal', 'readme',
      'content', 'upload', 'search', 'tagging', 'moderation', 'gdpr',
      '3d',
    ]],
  },
};
```

### 7.2 CI sur les pull requests

- **Vérification du titre** : le titre devient le commit sur `main`, donc une GitHub Action lance commitlint dessus, avec la même config :

  ```yaml
  # .github/workflows/pr-title.yml
  name: PR title
  on:
    pull_request:
      types: [opened, edited, synchronize, reopened]
  jobs:
    commitlint:
      runs-on: ubuntu-latest
      steps:
        - uses: actions/checkout@v4
        - uses: actions/setup-node@v4
          with:
            node-version: 22
        - run: npm ci
        - run: echo "$TITLE" | npx commitlint
          env:
            TITLE: ${{ github.event.pull_request.title }}
  ```

- **Vérification du build** : la CI build les conteneurs et lance le lint et les tests sur chaque pull request, pour qu'un changement cassé ne puisse pas atteindre `main`. Le groupe A l'écrit avec la configuration Docker.

### 7.3 Réglages GitHub, faits une seule fois par le propriétaire du dépôt

Le dépôt est public, donc ces protections sont gratuites. Sur un dépôt privé d'un compte gratuit, GitHub ne les appliquerait pas.

**Settings → General → Pull Requests**
- N'autorise que le squash merge : décoche « Allow merge commits » et « Allow rebase merging ».
- Message de commit par défaut pour le squash merge : **Pull request title and description**.
- Coche **Automatically delete head branches**.

**Settings → Rules → Rulesets → New branch ruleset**, cible : la branche par défaut, enforcement : Active, aucune bypass list.
- Restrict deletions.
- Block force pushes.
- Require a pull request before merging : 1 approbation requise, require conversation resolution before merging.
- Require status checks to pass : ajoute les jobs CI du §7.2 quand ils existeront.

**Issues** : crée les labels de groupe et les milestones du §6.

**Settings → General → Features → Wikis** : coche **Restrict editing to collaborators only**. Le wiki reste lisible par tout le monde.
