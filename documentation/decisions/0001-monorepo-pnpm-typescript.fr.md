[English](0001-monorepo-pnpm-typescript.md) · **Français** (traduction : la version anglaise fait foi)

# 0001 — Monorepo avec les workspaces pnpm, TypeScript 6.0

- Statut : Acceptée
- Date : 2026-11-23
- Responsable : groupe A, Plateforme et données (Merve)

## Contexte

React et NestJS doivent partager des types et des schémas Zod (slide 7 de la présentation générale : « un seul langage des deux côtés »). Quatre personnes travaillent en parallèle et ont besoin d'une seule commande pour tout installer, builder et vérifier.

## Décision

Un seul dépôt git avec les workspaces pnpm : `apps/api` (NestJS), `apps/web` (React + Vite), `packages/shared` (`@ft/shared`, types + schémas Zod). Le package partagé est buildé avec tsup à la fois en ESM (pour Vite) et en CommonJS (pour NestJS). TypeScript est fixé à `~6.0` partout.

## Pourquoi

- **Monorepo :** un changement de contrat et le code qui l'utilise arrivent dans la même PR ; aucun package interne à publier.
- **pnpm :** rapide, strict (un package ne peut importer que ce qu'il déclare), workspaces de premier ordre ; `workspace:*` relie `@ft/shared`.
- **TypeScript 6.0, pas 7 :** TypeScript 7 (la réécriture native) est sorti, mais la CLI de NestJS 12 est livrée avec TypeScript 6.0 et typescript-eslint supporte `< 6.1`. À revoir quand les deux supporteront la 7.
- Alternatives : workspaces npm/yarn (plus laxistes), Turborepo/Nx (plus d'outillage que nécessaire pour 4 personnes et une semaine de mise en place).

## Conséquences

- Utilise uniquement `pnpm`, jamais `npm install` (ça créerait un deuxième lockfile). La version est fixée dans `package.json` → `packageManager`.
- `pnpm build` builde `@ft/shared` en premier ; quand tu modifies un fichier partagé, rebuilde-le (ou laisse tourner `pnpm dev`, qui le surveille).
- Ajouter une dépendance : `pnpm --filter @ft/api add <pkg>` (ou `@ft/web`, `@ft/shared`). Outillage à la racine (commitlint, husky) : `pnpm add -D -w <pkg>`.
- Les §7.1 et §7.2 de CONTRIBUTING montrent encore des commandes npm ; il faut les remplacer par leurs équivalents pnpm (`pnpm add -D -w`, `pnpm exec`, `pnpm install --frozen-lockfile`).
