[English](social.md) · **Français** (traduction : la version anglaise fait foi)

# Contrats du groupe social

_Responsable : groupe C, Social et docs (Amandine). Profils : Merve._

Les schémas et les routes du groupe social. Vue d'ensemble de tous les contrats : [contracts.fr.md](../platform/contracts.fr.md).

## Profil

Défini une seule fois dans `packages/shared/src/social/profiles.ts` (issue #102), et utilisé par l'application web et par l'API. `ProfileSchema` est le profil **public** d'un membre : tout membre connecté peut le lire, donc il ne contient jamais l'e-mail ni le hash du mot de passe.

| Champ | Valeur |
| --- | --- |
| `id` | l'id du membre |
| `displayName` | texte |
| `bio` | texte, 280 caractères au maximum (`BIO_MAX_LENGTH`), ou `null` |
| `avatarFileId` | l'id de l'image, lue avec `GET /api/files/:id` ; `null` est l'avatar par défaut |

## Routes

### `GET /api/users/:id`

Donne le profil public d'un membre. Code : `apps/api/src/modules/social/` (issue #102).

- **Réponse :** `200` avec le profil, comme dans `ProfileSchema`.
- **Qui peut le voir :** tout membre connecté, comme pour les pièces. Tant que la connexion n'existe pas, tout le monde.

| Problème | Code d'erreur | Statut |
| --- | --- | --- |
| L'id n'est pas un UUID | `validation_failed` | 400 |
| Aucun membre avec cet id | `not_found` | 404 |

L'API lit seulement ces quatre colonnes de `users` (`PROFILE_COLUMNS`) : les colonnes privées ne quittent jamais la base de données.

### `GET /api/users/me`

Donne le profil du membre lui-même, pour remplir la page de modification (issue #107). Même réponse que ci-dessus. Tant que la connexion n'existe pas, c'est le profil du membre de démo Ada.

### `PATCH /api/users/me`

Modifie le profil du membre lui-même. La page `/profile/edit` l'utilise. Code : `apps/api/src/modules/social/` (issue #104).

- **Requête :** JSON, vérifié avec `UpdateProfileSchema`. Envoie seulement les champs à changer : `displayName` (1 à 50 caractères, `DISPLAY_NAME_MAX_LENGTH`), `bio`, `avatarFileId`. `null` retire la bio ou l'avatar. Tout autre champ, comme `email`, est ignoré.
- **Avatar :** envoie d'abord l'image avec `POST /api/files`, puis donne son id. L'ancienne image est supprimée, sauf si un contenu l'affiche (événement interne `avatar.replaced`).
- **Réponse :** `200` avec le nouveau profil, comme dans `ProfileSchema`.
- **Le profil de qui :** du membre qui envoie la requête. Tant que la connexion n'existe pas, le membre de démo Ada (`make seed`).

| Problème | Code d'erreur | Statut |
| --- | --- | --- |
| Un champ ne respecte pas `UpdateProfileSchema` | `validation_failed` | 400 |
| `avatarFileId` n'est pas une image du membre | `validation_failed` | 400 |