**English** · [Français](social.fr.md)

# Social contracts

_Owner: group C, Social and docs (Amandine). Profiles: Merve._

The schemas and routes of the social group. Overview of all contracts: [contracts.md](../platform/contracts.md).

## Profile

Defined once in `packages/shared/src/social/profiles.ts` (issue #102) and used by the web app and the API. `ProfileSchema` is the **public** profile of a member: everyone can read it, so it never holds the email or the password hash.

| Field | Value |
| --- | --- |
| `id` | the member's id |
| `displayName` | text |
| `bio` | text, up to 280 characters (`BIO_MAX_LENGTH`), or `null` |
| `avatarFileId` | the id of the picture, read with `GET /api/files/:id`; `null` is the default avatar |

## Routes

### `GET /api/users/:id`

Gives the public profile of one member. Code: `apps/api/src/modules/social/` (issue #102).

- **Response:** `200` with the profile, as in `ProfileSchema`.
- **Who may see it:** everyone.

| Problem | Error code | Status |
| --- | --- | --- |
| The id is not a UUID | `validation_failed` | 400 |
| No member with this id | `not_found` | 404 |

The API reads only these four columns of `users` (`PROFILE_COLUMNS`): the private ones never leave the database.