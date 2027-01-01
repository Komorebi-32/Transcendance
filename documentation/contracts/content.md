**English** · [Français](content.fr.md)

# Content contracts

_Owner: group D, Content (Samira)_

The schemas, routes and upload limits of the content group. Overview of all contracts: [contracts.md](../platform/contracts.md).

## Content schemas

Defined once in `packages/shared/src/content/contents.ts` (sub-issue #45) and used by the web app and the API.

- `CreateContentSchema`: the body of `POST /api/contents`. Zod reads `type` first, then checks the fields of that type only.
- `ContentSchema`: a content as the API sends it back. It adds `id`, `ownerId`, `createdAt` and `updatedAt`; a missing field is `null`.

### Shared fields

Every content has them, whatever its type.

| Field         | Rule                                                   | Required  |
| ------------- | ------------------------------------------------------ | --------- |
| `type`        | one of the 7 types below                               | yes       |
| `title`       | text, 1 to 120 characters                              | yes       |
| `description` | text, up to 2,000 characters                           | no        |
| `creator`     | text, up to 120 characters (author, director, artist…) | no        |
| `year`        | whole number, 0 to 2100                                | no        |
| `rating`      | whole number, 1 to 5 (the owner's own rating)          | no        |
| `fileId`      | the id of a file sent first with `POST /api/files`     | no        |
| `details`     | the fields of the type, below                          | no (`{}`) |

### Fields of each type (`details`)

From [database_schema.md §6](../database_schema.md). All are optional. A field of another type is refused: a `book` with `medium` fails.

| Type         | Fields                                                                                  |
| ------------ | --------------------------------------------------------------------------------------- |
| `book`       | `pages`, `isbn` (20), `publisher` (120), `language` (40)                                |
| `movie`      | `runtime_min`, `language` (40)                                                          |
| `music`      | `album` (120), `duration_sec`, `kind` (`track`, `album` or `playlist`), `platform` (60) |
| `meditation` | `duration_min`, `technique` (60)                                                        |
| `photo`      | `camera` (60), `location` (120), `taken_at` (a date, `2026-12-22`)                      |
| `game`       | `platform` (60), `hours_played`                                                         |
| `painting`   | `medium` (60), `width_cm`, `height_cm`                                                  |

A number in brackets is the maximum length of a text. Counts and durations (`pages`, `runtime_min`, `duration_sec`, `duration_min`, `hours_played`) are whole numbers, 0 or more; `width_cm` and `height_cm` are numbers above 0.

## Upload limits

Defined once in `packages/shared/src/content/files.ts` and used by the web app and the API.

| Rule           | Value                                                         | Constant          |
| -------------- | ------------------------------------------------------------- | ----------------- |
| Maximum size   | 10 MB (10,485,760 bytes)                                      | `FILE_MAX_SIZE`   |
| Accepted types | PNG, JPEG, PDF (`image/png`, `image/jpeg`, `application/pdf`) | `FILE_MIME_TYPES` |

A file that breaks a rule is refused before it is sent:

| Problem    | Error code               | Status |
| ---------- | ------------------------ | ------ |
| Wrong type | `unsupported_media_type` | 415    |
| Too large  | `payload_too_large`      | 413    |

The web app checks every file in `uploadFile` (`apps/web/src/app/api/files.ts`), including files dropped on the field: the `accept` attribute only filters the file picker.

## Content search

Defined once in `packages/shared/src/content/search.ts` (sub-issue #117) and used by the search page and the API (parent issue #116).

- `ContentSearchQuerySchema`: the query of `GET /api/search/contents`, read from the URL, e.g. `?q=prince&type=book&sort=year&order=desc&page=2`. Every field can be left out.
- `ContentSearchPageSchema`: one page of results, `paginatedSchema(ContentSchema)` ([contracts.md](../platform/contracts.md#ids-dates-and-pagination)).

| Field              | Rule                                                                 | Default    |
| ------------------ | -------------------------------------------------------------------- | ---------- |
| `q`                | the words searched, up to 100 characters (`SEARCH_TEXT_MAX_LENGTH`)  | none       |
| `type`             | one of the 7 types                                                   | every type |
| `tag`              | one tag, up to 100 characters, put in lower case like `content_tags` | none       |
| `sort`             | `title`, `createdAt`, `year` or `rating` (`ContentSortSchema`)       | `title`    |
| `order`            | `asc` or `desc`                                                      | `asc`      |
| `page`, `pageSize` | from `PageQuerySchema`: page 1 or more, 1 to 100 results a page      | 1, 20      |

The spaces around `q` and `tag` are removed. An empty field (`?q=`, `?type=`) means nothing chosen, not an error, so the filters work without words. HTML or SQL in `q` is kept as plain text: it is never run.

## Routes

### `POST /api/files`

Uploads one file. Code: `apps/api/src/modules/content/` (sub-issue #32).

- **Request:** `multipart/form-data` with one part named `file`.
- **Response:** `201` with `{ "id": "<uuid>" }`, checked with `UploadedFileSchema`.
- **Owner of the file:** the member who sends it. Until login exists, every file belongs to the demo member Ada (`make seed`).

The API checks the file again, whatever the web app did:

| Problem                                      | Error code               | Status |
| -------------------------------------------- | ------------------------ | ------ |
| No part named `file`                         | `validation_failed`      | 400    |
| Larger than `FILE_MAX_SIZE`                  | `payload_too_large`      | 413    |
| A type read from the content not in the list | `unsupported_media_type` | 415    |

The type is read from the content of the file, not from its name: a GIF renamed `photo.png` is refused.

The file is saved under a generated name (a UUID) in the folder `UPLOAD_DIR` (default `uploads`, outside the web root). Its row in `files` keeps the type read from the content, the size, the generated name and a SHA-256 checksum.

Through the proxy (https://localhost:8443), nginx accepts requests up to 11 MB on `/api/` (PR #40), and `make` keeps the files in the `uploads` volume.

### `GET /api/files/:id`

Sends one file back, so a page can show it. Code: `apps/api/src/modules/content/` (sub-issue #33).

- **Response:** `200` with the file itself, its type in `Content-Type` (`image/png`, `image/jpeg` or `application/pdf`).
- **Who may see it:** a file follows the visibility of its owner's room. The owner always sees it; for a `public` room, every logged-in member ([decision 0006](../decisions/0006-accounts-and-room-access.md)); for a `friends_only` room, accepted friends only; for a `private` room, nobody else. One exception: a member's avatar is visible to everyone, whatever the room. Until login exists, the viewer is the demo member Ada.

| Problem                               | Error code          | Status |
| ------------------------------------- | ------------------- | ------ |
| The id is not a UUID                  | `validation_failed` | 400    |
| The room is not visible to the viewer | `forbidden`         | 403    |
| No file with this id                  | `not_found`         | 404    |

The file is read from `UPLOAD_DIR`, under the name kept in its row: never from a path sent in the request.

### `DELETE /api/files/:id`

Deletes one file. Code: `apps/api/src/modules/content/` (sub-issue #34). The remove button of the upload field calls it (`deleteFile` in `app/api/files.ts`).

- **Response:** `204` with no body.
- **Who may delete it:** only its owner. Until login exists, the demo member Ada.

| Problem                     | Error code          | Status |
| --------------------------- | ------------------- | ------ |
| The id is not a UUID        | `validation_failed` | 400    |
| The member is not the owner | `forbidden`         | 403    |
| No file with this id        | `not_found`         | 404    |

The row in `files` is deleted first, then the file in `UPLOAD_DIR`. Contents and avatars that showed the file keep their row: their `file_id` becomes empty (`ON DELETE SET NULL`).

### `POST /api/contents`

Adds a content to the member's room. Code: `apps/api/src/modules/content/` (sub-issue #46).

- **Request:** JSON, checked with `CreateContentSchema` (see [Content schemas](#content-schemas)). To show a file, send it first with `POST /api/files`, then give its id in `fileId`.
- **Response:** `201` with the content, checked with `ContentSchema`.
- **Owner of the content:** the member who sends it. Until login exists, the demo member Ada (`make seed`).

| Problem                                                 | Error code          | Status |
| ------------------------------------------------------- | ------------------- | ------ |
| A field breaks `CreateContentSchema`                    | `validation_failed` | 400    |
| `fileId` is not a file of the member, or does not exist | `validation_failed` | 400    |

Each error has a `details` entry with the field (`path`), so the form can show it next to the right input.

Once the content is saved, the API emits the internal event `content.created` (`apps/api/src/common/events/app-events.ts`), with the content, the room id and the owner id.


