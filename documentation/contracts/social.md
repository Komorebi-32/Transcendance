**English** · [Français](social.fr.md)

# Social contracts

_Owner: group C, Social and docs (Amandine). Profiles: Merve._

The schemas and routes of the social group. Overview of all contracts: [contracts.md](../platform/contracts.md).

## Profile

Defined once in `packages/shared/src/social/profiles.ts` (issue #102) and used by the web app and the API. `ProfileSchema` is the **public** profile of a member: every logged-in member can read it, so it never holds the email or the password hash.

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
- **Who may see it:** every logged-in member, like the rooms. Until login exists, everyone.

| Problem | Error code | Status |
| --- | --- | --- |
| The id is not a UUID | `validation_failed` | 400 |
| No member with this id | `not_found` | 404 |

The API reads only these four columns of `users` (`PROFILE_COLUMNS`): the private ones never leave the database.

### `GET /api/users/me`

Gives the member's own profile, to fill the edit page (issue #107). Same response as above. Until login exists, it is the profile of the demo member Ada.

### `PATCH /api/users/me`

Changes the member's own profile. The page `/profile/edit` uses it. Code: `apps/api/src/modules/social/` (issue #104).

- **Request:** JSON, checked with `UpdateProfileSchema`. Send only the fields to change: `displayName` (1 to 50 characters, `DISPLAY_NAME_MAX_LENGTH`), `bio`, `avatarFileId`. `null` removes the bio or the avatar. Any other field, such as `email`, is ignored.
- **Avatar:** send the picture first with `POST /api/files`, then give its id. The old picture is deleted, unless a content shows it (internal event `avatar.replaced`).
- **Response:** `200` with the new profile, as in `ProfileSchema`.
- **Whose profile:** the member who sends the request. Until login exists, the demo member Ada (`make seed`).

| Problem | Error code | Status |
| --- | --- | --- |
| A field breaks `UpdateProfileSchema` | `validation_failed` | 400 |
| `avatarFileId` is not an image of the member | `validation_failed` | 400 |