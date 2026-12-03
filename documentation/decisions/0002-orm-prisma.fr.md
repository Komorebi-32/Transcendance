[English](0002-orm-prisma.md) · **Français** (traduction : la version anglaise fait foi)

# 0002 — Prisma comme ORM

- Statut : Acceptée
- Date : 2026-11-23
- Responsable : groupe A, Plateforme et données (Merve)

## Contexte

Le module mineur ORM demande un accès à la base de données par des modèles typés plutôt que par du SQL brut. La slide 19 laissait le choix de l'ORM ouvert. Neuf tables requises (13 avec les modules du buffer), PostgreSQL, une API NestJS, et chaque groupe ajoutera ses propres migrations.

## Décision

Prisma, fixé sur la branche stable **7.10.x** (`prisma` et `@prisma/client` à la même version). Le schéma est dans `apps/api/prisma/schema.prisma` ; les migrations dans `apps/api/prisma/migrations/`.

## Pourquoi

- **Un seul fichier de schéma, lisible par tous** : facile à relire dans une PR et facile à expliquer à l'évaluation.
- **Migrations intégrées** (`prisma migrate dev` / `deploy`) : chaque groupe livre ses changements de schéma sous forme de fichiers de migration relus.
- **Client généré et entièrement typé** : les requêtes sont vérifiées par rapport au schéma.
- Les exemples et la documentation NestJS + Prisma sont nombreux, ce qui compte pour une équipe de 4 qui apprend NestJS.
- Alternatives : TypeORM (entités à décorateurs, typage plus faible des résultats de requêtes, outillage de migration plus sujet aux erreurs), Drizzle (excellent typage, mais une API proche du SQL et un écosystème NestJS plus petit).

## Conséquences

- Fixe des versions exactes. Au moment de l'écriture, le tag `latest` de npm pour `prisma` pointe vers une **release candidate 8.0** alors que `@prisma/client` est en 7.10.1 : un `pnpm add prisma` à l'aveugle les désynchroniserait. Ajoute toujours les deux avec une version explicite `@7.10`.
- Ne modifie jamais la base à la main et ne modifie jamais une migration déjà appliquée ; crée une nouvelle migration.
- Chaque groupe ne modifie que ses propres tables (voir `documentation/platform/database.md`, jour 4) ; le groupe A relit chaque migration.
- La colonne JSONB `details` de `contents` est typée `Json` dans Prisma et validée avec les schémas Zod par type de `@ft/shared`.
