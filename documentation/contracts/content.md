**English** · [Français](content.fr.md)

# Content contracts

_Owner: group D, Content (Samira)_

The schemas, routes and upload limits of the content group. Overview of all contracts: [contracts.md](../platform/contracts.md).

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

The web app checks every file in `uploadFile` (`apps/web/src/features/content/upload.data.ts`), including files dropped on the field: the `accept` attribute only filters the file picker.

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
- **Who may see it:** a file follows the visibility of its owner's room. The owner always sees it; for a `public` room, everyone; for a `friends_only` room, accepted friends only; for a `private` room, nobody else. Until login exists, the viewer is the demo member Ada.

| Problem                               | Error code          | Status |
| ------------------------------------- | ------------------- | ------ |
| The id is not a UUID                  | `validation_failed` | 400    |
| The room is not visible to the viewer | `forbidden`         | 403    |
| No file with this id                  | `not_found`         | 404    |

The file is read from `UPLOAD_DIR`, under the name kept in its row: never from a path sent in the request.

### `DELETE /api/files/:id`

Deletes one file. Code: `apps/api/src/modules/content/` (sub-issue #34). The remove button of the upload field calls it (`deleteFile` in `upload.data.ts`).

- **Response:** `204` with no body.
- **Who may delete it:** only its owner. Until login exists, the demo member Ada.

| Problem                     | Error code          | Status |
| --------------------------- | ------------------- | ------ |
| The id is not a UUID        | `validation_failed` | 400    |
| The member is not the owner | `forbidden`         | 403    |
| No file with this id        | `not_found`         | 404    |

The row in `files` is deleted first, then the file in `UPLOAD_DIR`. Contents and avatars that showed the file keep their row: their `file_id` becomes empty (`ON DELETE SET NULL`).

