[English](base-overview.md) · **Français** (traduction : la version anglaise fait foi)

# Base de la plateforme : ce qu'il y a dans le dépôt et pourquoi

_Responsable : groupe A, Plateforme et données (Merve) · Couvre : jours 1–2 de la mise en place de la plateforme_

C'est la base sur laquelle chaque groupe construit. Trois idées la tiennent :

1. **Un dépôt, trois packages** : l'API, l'app web, et un package partagé que les deux importent.
2. **Des contrats partagés** : les formes des données sont définies une fois et vérifiées des deux côtés.
3. **Des règles d'équipe écrites** : pour que quatre personnes travaillent en parallèle sans se marcher dessus.

Comment les parties fonctionnent ensemble : [architecture.fr.md](architecture.fr.md). Les vérifications automatiques : [ci.fr.md](ci.fr.md).

Les règles du quotidien (branches, commits, pull requests, issues) sont dans [CONTRIBUTING.fr.md](../../CONTRIBUTING.fr.md). Ce doc les suit et n'ajoute que ce qui est propre à la base de la plateforme.

---

## Ce que ça change pour toi

**Le faire tourner** : guide complet, configuration de Podman et dépannage dans [getting-started.fr.md](getting-started.fr.md)

```bash
make               # la stack complète en conteneurs → https://localhost:8443
pnpm dev           # développement local avec rechargement → http://localhost:5173
```

Les deux affichent « Showcase Room » et « API: ok ».

**Où va ton code**

| Groupe                                   | API (NestJS)                              | Web (React)                                         |
| ---------------------------------------- | ----------------------------------------- | --------------------------------------------------- |
| A · Plateforme et données (Merve)        | `apps/api/src/common/`, `modules/system/` | `apps/web/src/app/`, `src/i18n/`                    |
| B · Identité, kit UI et pièce (Benjamin) | `apps/api/src/modules/identity/`          | `apps/web/src/features/identity/`, `features/room/` |
| C · Social et docs (Amandine)            | `apps/api/src/modules/social/`            | `apps/web/src/features/social/`                     |
| D · Contenu (Samira)                     | `apps/api/src/modules/content/`           | `apps/web/src/features/content/`                    |

Les types et schémas Zod dont les deux côtés ont besoin vont dans `packages/shared/src/`, mais ce dossier est un **contrat** : mets-toi d'abord d'accord sur un changement avec les groupes qui l'utilisent (le formulaire d'issue **Contract change** aide), puis suis le §3.2 de CONTRIBUTING pour les breaking changes.

**Trois règles à retenir**

- Utilise `pnpm`, jamais `npm install`.
- Ne pousse jamais sur `main` : crée une branche, puis ouvre une PR (pull request), comme au §1 de CONTRIBUTING.
- Pas de texte d'interface en dur (chaque texte passe par l'i18n : [i18n.fr.md](i18n.fr.md)) et pas de secrets dans git.

---

## Organisation du dépôt

```
apps/
  api/                 API NestJS (REST + WebSocket)
  web/                 front React + Vite
packages/
  shared/              @ft/shared — types + schémas Zod utilisés par les deux apps (le package de contrat)
infra/proxy/           nginx : HTTPS, sert le build web, transmet /api et /socket.io
documentation/
  platform/            docs de la plateforme (ce fichier, d'autres à venir)
  decisions/           fiches de décision : pourquoi on a choisi ce qu'on a choisi
scripts/               outillage ponctuel (configuration de GitHub)
docker-compose.yml     les trois services : db, api, proxy
Makefile               raccourcis : make, make ps, make logs, make down, make clean
.github/               CI, modèles d'issue et de PR, CODEOWNERS
```

Les dossiers vides contiennent un fichier `.gitkeep` : git ne suit pas les dossiers vides, ce fichier garde donc la structure prévue visible.

---

## 1. Le monorepo

**`pnpm-workspace.yaml`** : indique à pnpm que ce dépôt contient plusieurs packages (`apps/*`, `packages/*`) et les relie entre eux, pour que l'API puisse faire `import … from '@ft/shared'` comme s'il s'agissait d'une bibliothèque npm. Il liste aussi les dépendances qui ont le droit de lancer des scripts d'installation (pnpm 10 les bloque par défaut, par sécurité ; esbuild en a besoin d'un).

**`package.json` racine** : les commandes communes de l'équipe : `pnpm build`, `dev`, `lint`, `typecheck`, `test`, `format`. `build` compile `@ft/shared` en premier parce que les deux autres en dépendent. `packageManager` fixe la version exacte de pnpm et `engines` exige Node 22.22+ (React Router 8 en a besoin).

**`pnpm-lock.yaml`** : généré, jamais modifié à la main. Il enregistre la version exacte de chaque dépendance pour que tout le monde et la CI installent la même chose.

**Pourquoi un monorepo ?** Un changement de type partagé et le code qui l'utilise arrivent dans la même PR ; personne ne publie de packages pour personne.

---

## 2. Configuration de TypeScript

Il y a quatre fichiers de config : une base à la racine, puis un par package :

```
tsconfig.base.json                ← racine : règles communes à tous
packages/shared/tsconfig.json
apps/api/tsconfig.json            (+ tsconfig.build.json, utilisé seulement par `nest build`)
apps/web/tsconfig.json
```

Le fichier de chaque package commence par `"extends": "../../tsconfig.base.json"` : « prends les règles de base, puis ajoute ou remplace celles-ci ».

**La base** active `strict: true` (toutes les vérifications de sécurité de TypeScript) et `noUncheckedIndexedAccess` (`array[0]` peut être `undefined` : ça attrape de vrais bugs).

**Ce qui change : le format de module.** JavaScript a deux façons de relier des fichiers :

```js
// CommonJS — l'ancienne façon de Node.js
const { z } = require('zod');

// ESM (ES Modules) — le standard moderne, utilisé par les navigateurs et Vite
import { z } from 'zod';
```

On _écrit_ toujours `import`/`export` en TypeScript. Le réglage `module` dit ce que ça doit devenir :

| Package           | Réglage                                                                     | Résultat     | Pourquoi                                                                                                                                                                                                                                                               |
| ----------------- | --------------------------------------------------------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web`        | `"module": "ESNext"`, `"moduleResolution": "Bundler"`, `"jsx": "react-jsx"` | ESM          | Vite le bundle pour le navigateur ; `jsx` autorise les fichiers `.tsx`                                                                                                                                                                                                 |
| `apps/api`        | `"module": "NodeNext"` + options des décorateurs                            | CommonJS     | « Suis les règles de Node » : sans `"type": "module"` dans son `package.json`, Node le traite comme du CommonJS, la config habituelle de NestJS. `experimentalDecorators` et `emitDecoratorMetadata` sont nécessaires pour `@Controller` et l'injection de dépendances |
| `packages/shared` | `"module": "ESNext"` (vérification des types seulement)                     | **les deux** | Buildé par **tsup** (`tsup.config.ts`) en `dist/index.js` (ESM, pour le web) et `dist/index.cjs` (CommonJS, pour l'API)                                                                                                                                                |

Le champ `"exports"` du `package.json` du package partagé indique à chaque consommateur quel fichier charger : `"import"` → `index.js`, `"require"` → `index.cjs`. Lance `pnpm build` et regarde dans `packages/shared/dist/` pour voir les deux.

**Pourquoi TypeScript 6.0 et pas 7 ?** La CLI de NestJS et typescript-eslint ne supportent pas encore la 7. Voir la [décision 0001](../decisions/0001-monorepo-pnpm-typescript.fr.md).

---

## 3. `packages/shared` : le package de contrat

**`src/health.ts`** : l'idée centrale de la stack en miniature. Un **schéma Zod** (un validateur qui s'exécute pendant que l'app tourne), et `z.infer` le transforme en **type TypeScript** (une vérification à la compilation) :

- le **type** dit au compilateur à quoi les données _devraient_ ressembler ;
- le **schéma** vérifie pendant l'exécution à quoi elles ressemblent _vraiment_ (par ex. une réponse arrivée par le réseau).

**`src/index.ts`** : la surface publique du package. Tout ce qui est exporté ici est un contrat sur lequel les autres groupes comptent.

**Pourquoi le schéma n'est-il pas dans l'API ?** Parce que l'app web en a besoin aussi. Partagé = ce sur quoi les deux côtés doivent être d'accord (formes, validation). Tout ce qui est propre au serveur (NestJS, `process.env`, la base de données) reste dans `apps/api`, pour ne jamais finir dans le bundle du navigateur.

---

## 4. `apps/api` : NestJS

Lis les fichiers comme une chaîne :

| Fichier                                   | Rôle                                                                                                                                                                                                                           |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/main.ts`                             | Démarre l'app : la crée à partir d'`AppModule`, préfixe chaque route par `/api`, écoute sur le port 3000 en IPv4 et IPv6. C'est le préfixe `/api` qui permet au proxy d'envoyer `/api/*` à l'API et tout le reste à l'app web. |
| `src/app.setup.ts`                        | Le préfixe `/api` et le filtre d'erreurs, partagés par `main.ts` et les tests de l'API, pour que les tests lancent l'app comme en production.                                                                                  |
| `src/app.module.ts`                       | Module racine. Chaque groupe y branche son module : `IdentityModule`, `SocialModule`, `ContentModule`.                                                                                                                         |
| `src/modules/system/system.module.ts`     | Un module de fonctionnalité (du groupe A). Un module regroupe des controllers et des services liés.                                                                                                                            |
| `src/modules/system/health.controller.ts` | Gère `GET /api/health`.                                                                                                                                                                                                        |
| `src/modules/notes/`                      | La fonctionnalité d'exemple, temporaire : module, contrôleur, service et leurs tests. Parcourue dans [adding-a-feature.fr.md](adding-a-feature.fr.md).                                                                         |
| `vitest.config.mts`                       | Les tests de l'API (`*.spec.ts`) avec Vitest ; SWC les compile pour que NestJS garde les métadonnées de ses décorateurs.                                                                                                       |
| `nest-cli.json`, `tsconfig.build.json`    | Disent à `nest build` comment compiler.                                                                                                                                                                                        |

**Ce qu'est un controller :** une classe qui reçoit les requêtes HTTP d'une URL et renvoie la réponse.

```ts
@Controller('health') // cette classe gère les URL sous /health
export class HealthController {
  @Get() // cette méthode répond aux requêtes GET sur cette URL
  check(): HealthResponse {
    // le type de retour vient du contrat partagé
    return { status: 'ok', service: 'api', version: '…', time: new Date().toISOString() };
  }
}
```

Les lignes `@Something` sont des **décorateurs** : des étiquettes qui disent à NestJS quoi faire d'une classe ou d'une méthode. Tu n'appelles jamais `check()` toi-même : sur `GET /api/health`, NestJS trouve le controller et la méthode correspondants, l'appelle et envoie le résultat en JSON. Comme `check()` est typée `HealthResponse`, renvoyer une mauvaise forme ne compile pas.

**Pourquoi un endpoint de santé ?** C'est la plus petite fonctionnalité qui prouve que toute la chaîne marche (shared → API → web). Docker et la CI l'utiliseront pour vérifier que l'API est en vie.

**Pour les vraies fonctionnalités**, garde les controllers légers et mets la logique dans un service :

```
requête → Controller (route + validation des entrées) → Service (logique métier) → Prisma (base de données)
```

L'exemple complet, couche par couche : [adding-a-feature.fr.md](adding-a-feature.fr.md).

---

## 5. `apps/web` : React + Vite

| Fichier                             | Rôle                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.html`                        | L'unique page ; charge `src/main.tsx`.                                                                                                                                                                                                                                                                                                                                                                                                   |
| `src/main.tsx`                      | Démarre l'i18n en premier, puis monte le router dans la div `#root`.                                                                                                                                                                                                                                                                                                                                                                     |
| `src/app/router.tsx`                | Toutes les pages, dans le layout commun. Les groupes ne le modifient pas : il inclut chaque `features/<domaine>/routes.tsx`.                                                                                                                                                                                                                                                                                                             |
| `src/app/layout/RootLayout.tsx`     | Le cadre de chaque page : `<main>`, puis le pied de page (Politique de confidentialité, CGU, choix de la langue). Pas d'en-tête commun : chaque type de page a son propre haut de page. Son `layout.css` ne contient que la structure (le pied de page reste en bas des pages courtes, ses liens sont sur une ligne) : ni couleurs, ni polices, ni espacements, pour que le design system (Benjamin) puisse le restyler ou le remplacer. |
| `src/app/pages/`                    | La page d'accueil temporaire (son loader appelle `/api/health`), et les pages de chargement, introuvable et d'erreur.                                                                                                                                                                                                                                                                                                                    |
| `src/app/api/client.ts`             | `api.get/post/patch/put/delete` : appelle `/api`, vérifie la réponse avec le schéma partagé, lève une `ApiRequestError` à chaque échec ([contracts.fr.md](contracts.fr.md#lapplication-web--pages-et-appels-à-lapi)).                                                                                                                                                                                                                    |
| `src/features/<domaine>/routes.tsx` | Les pages de chaque groupe.                                                                                                                                                                                                                                                                                                                                                                                                              |
| `src/features/notes/`               | La page de la fonctionnalité d'exemple, temporaire : loader et action, composant, route, tests.                                                                                                                                                                                                                                                                                                                                          |
| `src/i18n/`                         | Les traductions en anglais, français et espagnol ([i18n.fr.md](i18n.fr.md)).                                                                                                                                                                                                                                                                                                                                                             |
| `vite.config.ts`                    | Plugin React ; en dev local, transmet `/api` et `/socket.io` à `localhost:3000` pour que le navigateur ne parle qu'à une seule adresse ; lance les tests avec Vitest.                                                                                                                                                                                                                                                                    |

**Alors comment le front sait-il que l'API renvoie les bonnes données ?** Le type de retour de l'API est vérifié par rapport au type partagé à la compilation, et l'app web valide la vraie réponse avec le même schéma pendant l'exécution.

---

## 6. Qualité du code

| Fichier                               | Rôle                                                                                                                                                                                                                                       |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `eslint.config.mjs`                   | Règles de lint. Une exception pour NestJS : `import type` n'est pas imposé dans l'API, parce que l'injection de dépendances a besoin des vrais imports de classes à l'exécution (les imports de type seul disparaissent à la compilation). |
| `.prettierrc.json`, `.prettierignore` | Formatage : les reviews ne parlent jamais d'espaces. Lance `pnpm format`.                                                                                                                                                                  |
| `.editorconfig`                       | Des éditeurs cohérents : 2 espaces, fins de ligne LF.                                                                                                                                                                                      |
| `.nvmrc`                              | Version de Node pour `nvm use` et la CI.                                                                                                                                                                                                   |
| `.gitignore`                          | Garde `node_modules`, les builds et `.env` hors de git. Seul `.env.example` est commité.                                                                                                                                                   |

---

## 7. Workflow d'équipe

| Fichier                            | Rôle                                                                                                                                                    |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/ci.yml`         | Tourne sur chaque PR : installation, vérification du format, lint, typecheck, build, tests. `main` exige qu'elle passe.                                 |
| `.github/CODEOWNERS`               | Demande automatiquement une review au groupe qui possède les fichiers touchés par une PR.                                                               |
| `.github/pull_request_template.md` | Description de PR sur le modèle du §4 de CONTRIBUTING : pourquoi, comment, comment tester, la checklist de review du §4.2, les footers.                 |
| `.github/ISSUE_TEMPLATE/*.yml`     | Formulaires facultatifs pour **Task / feature**, **Bug** et **Contract change** (une case d'approbation par groupe).                                    |
| `scripts/setup-github.sh`          | Crée les labels `group:` et les milestones du §6 de CONTRIBUTING, et en option les issues Foundations du groupe A.                                      |
| `CONTRIBUTING.md`                  | Les règles Git et GitHub de l'équipe (écrites par Benjamin). Version française : `CONTRIBUTING.fr.md`.                                                  |
| `documentation/decisions/`         | Fiches de décision : monorepo + TypeScript, Prisma, UUID et timestamps, la stack Docker. Des réponses toutes prêtes à « pourquoi avez-vous choisi X ? » |
| `README.md`                        | Provisoire ; le groupe C écrit la version finale.                                                                                                       |

**PR = pull request** : sur GitHub, ta demande de merger une branche dans `main`. Elle montre le diff, recueille les reviews et lance la CI. Une fois approuvée et verte, elle est mergée en squash.

---

## 8. Stack Docker

Une commande (`make`) démarre trois services. Seul le proxy est publié sur l'hôte ; les raisons sont dans la [décision 0004](../decisions/0004-docker-stack.fr.md).

| Fichier                             | Rôle                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `docker-compose.yml`                | Les services `db` (Postgres 18), `api` et `proxy`, leurs volumes (`db-data`, `certs`, et `uploads` pour les fichiers uploadés, sur `/app/uploads` dans `api`), et l'ordre de démarrage par healthchecks : db → api → proxy.                                                                                                                                                                                                                                                                 |
| `apps/api/Dockerfile`               | Deux étapes : builder l'API avec pnpm, puis n'exécuter que `dist/` et les dépendances de production (`pnpm deploy`) avec l'utilisateur non root `node`.                                                                                                                                                                                                                                                                                                                                     |
| `infra/proxy/Dockerfile`            | Deux étapes : builder l'app React, puis nginx sert `dist/`.                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `infra/proxy/default.conf.template` | Config nginx : redirection HTTP → HTTPS, `/api` et `/socket.io` vers l'API, `index.html` pour les routes côté client, en-têtes de cache (les navigateurs revérifient `index.html` à chaque visite, pour que personne ne garde un ancien build ; les fichiers à empreinte de `/assets/` sont gardés un an), et une limite de 11 Mo sur `/api/` pour les uploads (fichiers de 10 Mo + le formulaire), avec au-delà une ApiError `payload_too_large`. `${HTTPS_PORT}` est rempli au démarrage. |
| `infra/proxy/30-generate-cert.sh`   | Crée un certificat auto-signé au premier démarrage, conservé dans le volume `certs`.                                                                                                                                                                                                                                                                                                                                                                                                        |
| `infra/proxy/31-ipv6-fallback.sh`   | Retire les lignes `listen` IPv6 sur les noyaux sans IPv6.                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `.env.example`                      | Toutes les variables dont la stack a besoin ; `make` le copie en `.env` au premier lancement.                                                                                                                                                                                                                                                                                                                                                                                               |
| `.dockerignore`                     | Garde `node_modules`, les builds, les docs et les secrets hors des images.                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `Makefile`                          | Raccourcis : `make`, `make ps`, `make logs`, `make down`, `make db`, `make clean`, `make re`.                                                                                                                                                                                                                                                                                                                                                                                               |

---

## Décisions déjà prises

| Sujet            | Choix                                                                                            | Fiche                                                    |
| ---------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| Dépôt            | Monorepo, workspaces pnpm, TypeScript 6.0                                                        | [0001](../decisions/0001-monorepo-pnpm-typescript.fr.md) |
| ORM              | Prisma 7.10.x (fixé : le tag `latest` de npm pointe actuellement vers une release candidate 8.0) | [0002](../decisions/0002-orm-prisma.fr.md)               |
| Types de données | Ids UUID, `timestamptz`, chaînes ISO en JSON, enums Postgres reproduits dans `@ft/shared`        | [0003](../decisions/0003-ids-and-timestamps.fr.md)       |
| Docker           | Trois services, nginx en frontal, HTTPS sur 8443, certificat généré au premier démarrage         | [0004](../decisions/0004-docker-stack.fr.md)             |

---

## À venir du groupe A (Merve)

Fait : jour 1 (monorepo, package partagé, CI), jour 2 (stack Docker avec HTTPS), jours 3–4 (base NestJS, base de données), jour 5 (i18n, router, client de l'API, layout) et jour 6 (fonctionnalité d'exemple, [adding-a-feature.fr.md](adding-a-feature.fr.md), tests de l'API).

| Jour | Livre                                                                                                   | Débloque                                           |
| ---- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| 3    | Base NestJS (config, validation, format d'erreur) + enums, erreurs et pagination partagés               | Le travail sur l'API dans chaque groupe            |
| 4    | Schéma Prisma (9 tables requises ; les 4 tables du buffer viennent plus tard), première migration, seed | Tout ce qui touche à la base de données            |
| 5    | Router React + client API + i18n + CI                                                                   | Le travail sur l'interface dans chaque groupe      |
| 6    | Fonctionnalité d'exemple complète + `adding-a-feature.md` + `contracts.md`                              | Point de départ à copier-coller pour chaque groupe |
| 7    | Tag `v0.1.0-platform` + passation de 30 min                                                             | —                                                  |

Une question, ou quelque chose de pas clair ? Ouvre une issue avec le label `group:A-platform` ou demande à Merve sur Discord : si ce doc n'y a pas répondu, c'est le doc qui a un bug.
