[English](ci.md) · **Français** (traduction : la version anglaise fait foi)

# Vérifications automatiques (CI)

_Responsable : groupe A, Plateforme et données (Merve)_

GitHub vérifie chaque pull request avant qu'elle puisse atteindre `main`. Les règles derrière ces vérifications sont dans [CONTRIBUTING.fr.md](../../CONTRIBUTING.fr.md) §7 ; cette page dit ce que fait chaque vérification et quoi faire quand elle est rouge.

## Les deux vérifications

| Vérification           | Fichier                          | Quand elle se lance                                                                      |
| ---------------------- | -------------------------------- | ---------------------------------------------------------------------------------------- |
| `lint-typecheck-build` | `.github/workflows/ci.yml`       | Une pull request est ouverte ou reçoit de nouveaux commits, et à chaque merge sur `main` |
| `pr-title`             | `.github/workflows/pr-title.yml` | Pareil, et quand le titre de la pull request change                                      |

## Quand une vérification est rouge

Clique sur la vérification, puis sur l'étape avec la croix rouge. Lance la même commande sur ton ordinateur :

| Étape                            | Ce qu'elle vérifie                                      | Quoi faire                                                                                                       |
| -------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile` | `pnpm-lock.yaml` correspond aux fichiers `package.json` | Lance `pnpm install` et commite `pnpm-lock.yaml`                                                                 |
| `pnpm format:check`              | Le formatage                                            | Lance `pnpm format` et commite                                                                                   |
| `pnpm lint`                      | Le code risqué et nos règles de clean code              | Corrige les erreurs. Les avertissements ne bloquent pas                                                          |
| `pnpm typecheck`                 | Les types                                               | Commence par la première erreur : les autres viennent souvent d'elle                                             |
| `pnpm build`                     | Les trois paquets se buildent                           | Lis la première erreur                                                                                           |
| `pnpm test`                      | Les tests de l'API et de l'app web                      | Lance seulement les tiens pendant que tu corriges : `pnpm --filter @ft/api test` ou `pnpm --filter @ft/web test` |
| `pr-title`                       | Le titre suit CONTRIBUTING §3                           | Modifie le titre sur GitHub : la vérification se relance toute seule                                             |

**Avant de pousser**, lance-les toutes d'un coup :

```bash
pnpm format && pnpm lint && pnpm typecheck && pnpm build && pnpm test
```

**Vert chez toi, rouge sur GitHub ?** Souvent un fichier que tu as oublié de commiter (`git status`), ou des paquets pas à jour (`pnpm install`).

## Ce que les vérifications ne voient pas

Une vérification verte ne veut pas dire que tout marche. Essaie toi-même :

- **Les images Docker :** la CI ne les builde pas. Lance `make` quand tu modifies un Dockerfile, `docker-compose.yml` ou nginx.
- **La vraie base de données :** les tests de l'API en utilisent une fausse, en mémoire. Essaie une nouvelle route ou une migration avec `make` et `make seed`.
- **Le navigateur :** ouvre ta page dans Chrome, et vérifie que la console est vide.

## Modifier les vérifications

Les noms `lint-typecheck-build` et `pr-title` sont utilisés dans les réglages de GitHub (**Settings → Rules → Rulesets**). Si tu renommes un job, les pull requests attendent l'ancien nom pour toujours. **État au 25 décembre 2026 :** `pr-title` doit encore être rendu obligatoire, par le propriétaire du dépôt.
