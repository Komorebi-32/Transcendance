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

| Problem                                                       | Error code               | Status |
| ------------------------------------------------------------- | ------------------------ | ------ |
| Larger than `FILE_MAX_SIZE`                                   | `payload_too_large`      | 413    |
| No file, or a type read from the content not in the list      | `unsupported_media_type` | 415    |

The type is read from the content of the file, not from its name: a GIF renamed `photo.png` is refused.

The file is saved under a generated name (a UUID) in the folder `UPLOAD_DIR` (default `uploads`, outside the web root). Its row in `files` keeps the type read from the content, the size, the generated name and a SHA-256 checksum.

Known limit: through the proxy (https://localhost:8443), requests over 1 MB are refused until the proxy limit is raised (Merve).

`GET` and `DELETE /api/files/:id` come next (sub-issues #33 and #34).
