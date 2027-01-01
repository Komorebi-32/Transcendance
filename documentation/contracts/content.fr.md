[English](content.md) · **Français** (traduction : la version anglaise fait foi)

# Contrats des contenus

_Responsable : groupe D, Contenus (Samira)_

Les schémas, les routes et les limites d'envoi du groupe des contenus. Vue d'ensemble de tous les contrats : [contracts.fr.md](../platform/contracts.fr.md).

## Schémas des contenus

Définis une seule fois dans `packages/shared/src/content/contents.ts` (sous-issue #45), et utilisés par l'application web et par l'API.

- `CreateContentSchema` : le corps de `POST /api/contents`. Zod lit d'abord `type`, puis vérifie seulement les champs de ce type.
- `ContentSchema` : un contenu tel que l'API le renvoie. Il ajoute `id`, `ownerId`, `createdAt` et `updatedAt` ; un champ manquant vaut `null`.

### Champs communs

Tout contenu les possède, quel que soit son type.

| Champ         | Règle                                                         | Obligatoire |
| ------------- | ------------------------------------------------------------- | ----------- |
| `type`        | un des 7 types ci-dessous                                     | oui         |
| `title`       | texte, de 1 à 120 caractères                                  | oui         |
| `description` | texte, jusqu'à 2 000 caractères                               | non         |
| `creator`     | texte, jusqu'à 120 caractères (auteur, réalisateur, artiste…) | non         |
| `year`        | nombre entier, de 0 à 2100                                    | non         |
| `rating`      | nombre entier, de 1 à 5 (la note du propriétaire)             | non         |
| `fileId`      | l'id d'un fichier envoyé avant avec `POST /api/files`         | non         |
| `details`     | les champs du type, ci-dessous                                | non (`{}`)  |

### Champs de chaque type (`details`)

Tirés de [database_schema.fr.md §6](../database_schema.fr.md). Tous sont facultatifs. Un champ d'un autre type est refusé : un `book` avec `medium` échoue.

| Type         | Champs                                                                                  |
| ------------ | --------------------------------------------------------------------------------------- |
| `book`       | `pages`, `isbn` (20), `publisher` (120), `language` (40)                                |
| `movie`      | `runtime_min`, `language` (40)                                                          |
| `music`      | `album` (120), `duration_sec`, `kind` (`track`, `album` ou `playlist`), `platform` (60) |
| `meditation` | `duration_min`, `technique` (60)                                                        |
| `photo`      | `camera` (60), `location` (120), `taken_at` (une date, `2026-12-22`)                    |
| `game`       | `platform` (60), `hours_played`                                                         |
| `painting`   | `medium` (60), `width_cm`, `height_cm`                                                  |

Un nombre entre parenthèses est la longueur maximale d'un texte. Les nombres et les durées (`pages`, `runtime_min`, `duration_sec`, `duration_min`, `hours_played`) sont des entiers, 0 ou plus ; `width_cm` et `height_cm` sont des nombres supérieurs à 0.

## Limites d'envoi

Définies une seule fois dans `packages/shared/src/content/files.ts`, et utilisées par l'application web et par l'API.

| Règle           | Valeur                                                        | Constante         |
| --------------- | ------------------------------------------------------------- | ----------------- |
| Taille maximale | 10 Mo (10 485 760 octets)                                     | `FILE_MAX_SIZE`   |
| Types acceptés  | PNG, JPEG, PDF (`image/png`, `image/jpeg`, `application/pdf`) | `FILE_MIME_TYPES` |

Un fichier qui ne respecte pas une règle est refusé avant d'être envoyé :

| Problème     | Code d'erreur            | Statut |
| ------------ | ------------------------ | ------ |
| Mauvais type | `unsupported_media_type` | 415    |
| Trop gros    | `payload_too_large`      | 413    |

L'application web vérifie chaque fichier dans `uploadFile` (`apps/web/src/app/api/files.ts`), y compris les fichiers déposés sur le champ : l'attribut `accept` ne filtre que le sélecteur de fichiers.

## Recherche de contenus

Définie une seule fois dans `packages/shared/src/content/search.ts` (sous-issue #117), et utilisée par la page de recherche et par l'API (issue parente #116).

- `ContentSearchQuerySchema` : la requête de `GET /api/search/contents`, lue dans l'URL, par ex. `?q=prince&type=book&sort=year&order=desc&page=2`. Chaque champ peut être omis.
- `ContentSearchPageSchema` : une page de résultats, `paginatedSchema(ContentSchema)` ([contracts.fr.md](../platform/contracts.fr.md#identifiants-dates-et-pagination)).

| Champ              | Règle                                                                  | Par défaut     |
| ------------------ | ---------------------------------------------------------------------- | -------------- |
| `q`                | les mots cherchés, jusqu'à 100 caractères (`SEARCH_TEXT_MAX_LENGTH`)   | aucun          |
| `type`             | un des 7 types                                                         | tous les types |
| `tag`              | un tag, jusqu'à 100 caractères, mis en minuscules comme `content_tags` | aucun          |
| `sort`             | `title`, `createdAt`, `year` ou `rating` (`ContentSortSchema`)         | `title`        |
| `order`            | `asc` ou `desc`                                                        | `asc`          |
| `page`, `pageSize` | de `PageQuerySchema` : page 1 ou plus, 1 à 100 résultats par page      | 1, 20          |

Les espaces autour de `q` et de `tag` sont retirés. Un champ vide (`?q=`, `?type=`) veut dire « rien choisi », pas une erreur : les filtres marchent donc sans mots. Du HTML ou du SQL dans `q` reste du simple texte : il n'est jamais exécuté.

## Routes

### `POST /api/files`

Envoie un fichier. Code : `apps/api/src/modules/content/` (sous-issue #32).

- **Requête :** `multipart/form-data` avec une partie nommée `file`.
- **Réponse :** `201` avec `{ "id": "<uuid>" }`, vérifiée avec `UploadedFileSchema`.
- **Propriétaire du fichier :** le membre qui l'envoie. Tant que la connexion n'existe pas, chaque fichier appartient au membre de démo Ada (`make seed`).

L'API vérifie de nouveau le fichier, quoi qu'ait fait l'application web :

| Problème                                       | Code d'erreur            | Statut |
| ---------------------------------------------- | ------------------------ | ------ |
| Pas de partie nommée `file`                    | `validation_failed`      | 400    |
| Plus gros que `FILE_MAX_SIZE`                  | `payload_too_large`      | 413    |
| Un type lu dans le contenu, absent de la liste | `unsupported_media_type` | 415    |

Le type est lu dans le contenu du fichier, pas dans son nom : un GIF renommé `photo.png` est refusé.

Le fichier est enregistré sous un nom généré (un UUID) dans le dossier `UPLOAD_DIR` (par défaut `uploads`, hors de la racine web). Sa ligne dans `files` garde le type lu dans le contenu, la taille, le nom généré et une somme de contrôle SHA-256.

À travers le proxy (https://localhost:8443), nginx accepte les requêtes jusqu'à 11 Mo sur `/api/` (PR #40), et `make` garde les fichiers dans le volume `uploads`.

### `GET /api/files/:id`

Renvoie un fichier, pour qu'une page puisse l'afficher. Code : `apps/api/src/modules/content/` (sous-issue #33).

- **Réponse :** `200` avec le fichier lui-même, et son type dans `Content-Type` (`image/png`, `image/jpeg` ou `application/pdf`).
- **Qui peut le voir :** un fichier suit la visibilité de la pièce de son propriétaire. Le propriétaire le voit toujours ; pour une pièce `public`, tous les membres connectés ([décision 0006](../decisions/0006-accounts-and-room-access.fr.md)) ; pour une pièce `friends_only`, seulement les amis acceptés ; pour une pièce `private`, personne d'autre. Une exception : l'avatar d'un membre est visible par tout le monde, quelle que soit sa pièce. Tant que la connexion n'existe pas, le membre qui regarde est le membre de démo Ada.

| Problème                                  | Code d'erreur       | Statut |
| ----------------------------------------- | ------------------- | ------ |
| L'id n'est pas un UUID                    | `validation_failed` | 400    |
| La pièce n'est pas visible pour ce membre | `forbidden`         | 403    |
| Aucun fichier avec cet id                 | `not_found`         | 404    |

Le fichier est lu dans `UPLOAD_DIR`, sous le nom gardé dans sa ligne : jamais depuis un chemin envoyé dans la requête.

### `DELETE /api/files/:id`

Supprime un fichier. Code : `apps/api/src/modules/content/` (sous-issue #34). Le bouton « Supprimer » du champ d'envoi l'appelle (`deleteFile` dans `app/api/files.ts`).

- **Réponse :** `204` sans corps.
- **Qui peut le supprimer :** seulement son propriétaire. Tant que la connexion n'existe pas, le membre de démo Ada.

| Problème                            | Code d'erreur       | Statut |
| ----------------------------------- | ------------------- | ------ |
| L'id n'est pas un UUID              | `validation_failed` | 400    |
| Le membre n'est pas le propriétaire | `forbidden`         | 403    |
| Aucun fichier avec cet id           | `not_found`         | 404    |

La ligne dans `files` est supprimée d'abord, puis le fichier dans `UPLOAD_DIR`. Les contenus et les avatars qui montraient le fichier gardent leur ligne : leur `file_id` devient vide (`ON DELETE SET NULL`).

### `POST /api/contents`

Ajoute un contenu à la pièce du membre. Code : `apps/api/src/modules/content/` (sous-issue #46).

- **Requête :** du JSON, vérifié avec `CreateContentSchema` (voir [Schémas des contenus](#schémas-des-contenus)). Pour montrer un fichier, envoie-le d'abord avec `POST /api/files`, puis donne son id dans `fileId`.
- **Réponse :** `201` avec le contenu, vérifié avec `ContentSchema`.
- **Propriétaire du contenu :** le membre qui l'envoie. Tant que la connexion n'existe pas, le membre de démo Ada (`make seed`).

| Problème                                                 | Code d'erreur       | Statut |
| -------------------------------------------------------- | ------------------- | ------ |
| Un champ ne respecte pas `CreateContentSchema`           | `validation_failed` | 400    |
| `fileId` n'est pas un fichier du membre, ou n'existe pas | `validation_failed` | 400    |

Chaque erreur a une entrée `details` avec le champ (`path`), pour que le formulaire l'affiche à côté du bon champ.

Une fois le contenu enregistré, l'API émet l'événement interne `content.created` (`apps/api/src/common/events/app-events.ts`), avec le contenu, l'id de la pièce et l'id du propriétaire.
