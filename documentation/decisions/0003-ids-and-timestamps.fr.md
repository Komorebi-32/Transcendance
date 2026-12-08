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
