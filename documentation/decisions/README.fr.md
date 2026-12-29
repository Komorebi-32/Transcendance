[English](README.md) · **Français** (traduction : la version anglaise fait foi)

# Fiches de décision (ADR)

Un fichier court par décision dont quelqu'un pourrait demander plus tard « pourquoi on a fait ça ? », y compris les évaluateurs.
Numérote-les dans l'ordre et ne réécris jamais une fiche acceptée : si une décision change, écris une nouvelle fiche qui la remplace.

| #                                           | Décision                                             | Statut   |
| ------------------------------------------- | ---------------------------------------------------- | -------- |
| [0001](0001-monorepo-pnpm-typescript.fr.md) | Monorepo avec les workspaces pnpm, TypeScript 6.0    | Acceptée |
| [0002](0002-orm-prisma.fr.md)               | Prisma comme ORM                                     | Acceptée |
| [0003](0003-ids-and-timestamps.fr.md)       | Ids UUID, `timestamptz`, chaînes ISO, enums Postgres | Acceptée |
| [0004](0004-docker-stack.fr.md)             | Stack Docker : trois services, nginx en frontal      | Acceptée |
| [0005](0005-Socket-IO.fr.md)                | Socket.IO pour la communication en temps réel        | Acceptée |
| [0006](0006-accounts-and-room-access.fr.md) | Comptes et accès aux pièces                          | Acceptée |

## Modèle

```md
# NNNN — Titre

- Statut : Proposée | Acceptée | Remplacée par NNNN
- Date : AAAA-MM-JJ
- Responsable : groupe X

## Contexte

Quel problème ou quelle question a imposé un choix ? (2–3 phrases)

## Décision

Ce qu'on a choisi, dit simplement.

## Pourquoi

Les 2 à 4 raisons qui ont fait pencher la balance. Les alternatives envisagées et pourquoi on ne les a pas retenues.

## Conséquences

Ce que ça rend plus facile, ce que ça rend plus difficile, ce que tout le monde doit faire désormais.
```
