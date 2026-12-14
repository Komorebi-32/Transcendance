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

Not written yet: the upload API (`POST`, `GET` and `DELETE /api/files`) comes next.
