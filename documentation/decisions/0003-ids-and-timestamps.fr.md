[English](0003-ids-and-timestamps.md) · **Français** (traduction : la version anglaise fait foi)

# 0003 — Ids UUID, `timestamptz`, chaînes ISO, enums Postgres

- Statut : Acceptée
- Date : 2026-11-23
- Responsable : groupe A, Plateforme et données (Merve)

## Contexte

La slide 19 laissait ouverts les « types de données (ids, timestamps, enums) ». Chaque table, chaque endpoint et chaque payload WebSocket en dépend, donc il faut les fixer avant le schéma (jour 4) et le package partagé (jour 3).

## Décision

- **Ids :** UUID pour chaque clé primaire (`@id @default(uuid()) @db.Uuid`). Typés `Uuid` (une chaîne « brandée ») dans `@ft/shared`.
- **Timestamps :** `timestamptz` dans PostgreSQL (`@db.Timestamptz(3)`) ; chaque table a `createdAt` et `updatedAt`.
- **En JSON :** les timestamps sont des chaînes ISO 8601 en UTC (`2026-11-23T15:06:31.294Z`) ; les ids sont des chaînes.
- **Enums :** des enums PostgreSQL dans Prisma (par ex. `ContentType`, `RoomVisibility`, `FriendshipStatus`), reproduits en enums Zod dans `@ft/shared/enums.ts`. Les valeurs sont en snake_case minuscule (`friends_only`).
- **Nommage :** camelCase dans les modèles TypeScript/Prisma, snake_case pour les noms de tables et de colonnes SQL, via `@@map` / `@map`.

## Pourquoi

- Les UUID ne peuvent être ni devinés ni énumérés dans les URL (`/rooms/3` → `/rooms/4`), et peuvent être créés côté client si un jour c'est utile.
- `timestamptz` stocke un instant absolu ; le navigateur le formate dans le fuseau horaire et la langue de la personne qui regarde (i18n).
- Une seule définition d'enum par ensemble de valeurs, vérifiée des deux côtés, évite les bugs « `FRIENDS` contre `friends_only` » entre groupes.

## Conséquences

- Les paramètres de route qui sont des ids sont validés comme UUID (invalide → 400, pas 500).
- N'envoie jamais d'objets `Date` sur le réseau dans les types partagés : utilise `string` (ISO). Convertis aux extrémités.
- Ajouter une valeur d'enum = une migration + une modification de `enums.ts` → un changement de contrat : mets-toi d'abord d'accord avec les autres groupes, puis `!` et un footer `BREAKING CHANGE:` si leur code doit changer (CONTRIBUTING §3.2).

## Mise à jour (2026-12-03) : `Uuid` est une simple chaîne

**Avant :** la section Décision ci-dessus dit que `Uuid` est « une chaîne marquée » (_branded string_). Un type marqué est une astuce TypeScript qui fait traiter un `Uuid` par le compilateur comme différent de toute autre `string`, pour qu'on ne puisse jamais passer un e-mail là où un id est attendu.

**Maintenant :** `Uuid` est une simple `string`. `UuidSchema` (dans `packages/shared/src/common.ts`) vérifie le format UUID partout où des données entrent dans l'API : paramètres de route, corps de requête.

**Pourquoi :** Prisma renvoie chaque id sous forme de simple `string`. Avec un type marqué, chaque groupe devrait convertir les ids à la main partout où il utilise Prisma : du travail et des erreurs en plus, pour peu de bénéfice dans un projet de cette taille.

**Ce que ça change pour ton code :** type les ids en `Uuid` (ou `string`) et valide-les avec `UuidSchema` à l'entrée. Aucune conversion n'est nécessaire.
