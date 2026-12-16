# 04. `import` and `export`

Every file of the project starts with a few `import` lines, and almost every function or type is
preceded by `export`. They're how the project is split into files that use each other: the
upload field uses `formatFileSize` from another file, the page uses the upload field, and both
sides of the app use `@ft/shared`. This module explains how files share code.

```bash
node learn/04-import-and-export/04_playground.ts
```

## 1. Every file is a module

In TypeScript (and modern JavaScript), each file is a **module**: its own little world. What
a file creates is **private** to it, unless the file **exports** it. Another file can then
**import** it.

```ts
// file-size.ts
const KB = 1024;                                   // private: only this file sees KB
export function formatFileSize(bytes: number) { … } // public: other files can import it
```

```ts
// UploadField.tsx
import { formatFileSize } from './file-size'; // takes formatFileSize from file-size.ts
```

Why not make everything visible everywhere? Because with hundreds of files, names would clash
(two files each with their own `size`), and you couldn't tell which file uses what. With modules,
the top of each file lists exactly what it needs and where it comes from.

> Remember the `export {};` at the end of the playgrounds? A file with no `import` or `export` at
> all isn't treated as a module, so its names become global and clash with other files' names.
> `export {}` exports nothing, but makes the file a module.

## 2. Named exports

Put `export` in front of what you want to share:

```ts
export const FILE_MAX_SIZE = 10 * 1024 * 1024;
export function uploadFile(…) { … }
export interface UploadOptions { … }
```

Or list them at the end of the file:

```ts
const KB = 1024;
function formatKb(bytes: number) { … }
export { KB, formatKb };
```

These are **named** exports: other files import them by their exact name.

## 3. Named imports

```ts
import { formatFileSize } from './file-size';
import { deleteFile, uploadFile } from './upload.data';
```

- The names between braces must match the exported names exactly. A typo gives an error:
  `Module './file-size' has no exported member 'formatFilesize'`.
- One import line can take several names from the same file.
- VS Code writes import lines for you: type a name that's exported somewhere, pick it in the
  suggestions, and the line appears at the top.

To use a different name in your file, **rename** with `as`:

```ts
import { formatFileSize as formatSize } from './file-size';
formatSize(2048);
```

Useful when two imports have the same name, or a name is unclear where you use it.

## 4. Paths: where is the file?

The text after `from` says where to find the module. A path that starts with `.` is **relative**
to the file doing the import:

| Path      | Means                                 |
| --------- | ------------------------------------- |
| `./x`     | `x` in the same folder                |
| `../x`    | `x` in the parent folder              |
| `../../x` | `x` two folders up                    |
| `./ui/x`  | `x` in the `ui` folder of this folder |

A worked example from the upload test page,
`apps/web/src/features/content/UploadTestPage.tsx`:

```ts
import { ApiRequestError } from '../../app/api/api-error';
```

Start from the file's folder, `apps/web/src/features/content/`. The first `../` goes up to
`features/`, the second to `src/`. Then down into `app/api/`, to the file `api-error.ts`.

**No extension in the project.** The front end writes `'./file-size'`, not `'./file-size.ts'`:
Vite and TypeScript try the possible extensions themselves. **Node is stricter**: when it runs a
file directly, as with the playgrounds, it needs the exact file name, `'./04_tools.ts'`. You'll
see both in this module.

<details>
<summary><b>Question:</b> <code>apps/web/src/ui/UploadField.tsx</code> imports <code>'../app/api/api-error'</code>. Which file is that?</summary>

From `apps/web/src/ui/`, `../` goes up to `apps/web/src/`, then `app/api/api-error`:
`apps/web/src/app/api/api-error.ts`. The same file as in the test page, reached from another
folder, so with a different path.

</details>

## 5. Packages

A path that does **not** start with `.` names a **package**:

```ts
import { useState } from 'react';
import { z } from 'zod';
import { FILE_MAX_SIZE } from '@ft/shared';
import { extname } from 'node:path';
```

- `'react'`, `'zod'`: libraries downloaded by pnpm into `node_modules`, listed in `package.json`.
- `'@ft/shared'`: a name starting with `@` is a **scoped** package, `@scope/name`. This one is
  ours: the workspace package in `packages/shared`. `apps/web/package.json` lists it as
  `"@ft/shared": "workspace:*"`, which means "take it from this repository".
- `'node:path'`: a module built into Node.js itself. Only for code running in Node: there's no
  `node:path` in the browser.

## 6. Re-exports: one door for many files

`packages/shared/src/index.ts`, the package's entry file, contains:

```ts
export * from './content/files';
export * from './errors';
```

"Export everything that `content/files.ts` exports, and everything from `errors.ts`." So other
packages import from one place, `'@ft/shared'`, without knowing in which file each thing lives.
That's a **re-export**. You can also re-export only some names:

```ts
export { formatFileSize } from './file-size';
```

## 7. Default exports

A file can also have one **default** export:

```ts
// apps/web/src/i18n/i18n.ts
export default i18n;
```

It's imported **without braces**, under any name you choose:

```ts
import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
```

A file can mix both: `import React, { useState } from 'react'`.

The project prefers **named** exports for its own code: with them, the same thing has the same
name in every file, and VS Code's auto-import and renaming work better. You'll meet default
exports in libraries and config files: `vite.config.ts` must `export default` its settings,
because Vite expects it.

## 8. Namespace imports: `import * as`

```ts
import * as sizes from './sizes';
sizes.KB;
sizes.formatKb(2048);
```

Takes everything a module exports, gathered in one object. Handy when a module exports many
things that read well with a prefix.

## 9. Importing types: `import type`

Types exist only for TypeScript, and they're removed before the code runs (Module 00). An import
that brings **only types** should say so:

```ts
import type { RouteObject } from 'react-router';
import { UploadField, type UploadedFile, type UploadOptions } from '../../ui/UploadField';
```

- `import type { … }`: the whole line is types, and it disappears entirely.
- `type` before a single name: that name is a type, the others are real values.

Why bother? Because the tool that removes the types works **one file at a time**, without
looking at the other files. It can't know that `UploadedFile` is a type and not a value. Without
`type`, it may keep the import, and at runtime there's nothing to import: crash. Node does
exactly this. The playground shows it.

The project's ESLint settings make it a rule: `consistent-type-imports` reports a type imported
without `type`.

## 10. Imports for their effect

Some imports bring no names at all:

```ts
import './upload-field.css'; // UploadField.tsx: add this CSS to the page
import './i18n/i18n'; // main.tsx: run i18n.ts, which sets up the translations
```

They run the file, or include it in the page, for its **effect**. In `main.tsx`, that import is
first, with the comment "translations must be ready before any component renders": imports run
in order, top to bottom.

## 11. You may also meet

Old code and some config files use the older system, **CommonJS**:

```js
const path = require('path');   // instead of import
module.exports = { … };         // instead of export
```

Recognize it, but don't write it: the project uses `import` and `export` everywhere.

## Quiz

<details>
<summary><b>1.</b> A file has <code>function helper() {}</code> without <code>export</code>. Can another file import it?</summary>

No. Without `export`, it's private to its file. `import { helper }` gives "has no exported
member 'helper'" (or "declares 'helper' locally, but it is not exported").

</details>

<details>
<summary><b>2.</b> Braces or no braces: <code>export default i18n</code> is imported with…</summary>

No braces: `import i18n from './i18n'`, and you could call it anything. Braces are for named
exports.

</details>

<details>
<summary><b>3.</b> Which lines disappear completely when the types are removed?</summary>

`import type { … }` lines, and `type` names inside mixed imports. Everything else stays: the
code needs those values when it runs.

</details>

<details>
<summary><b>4.</b> <code>import { z } from 'zod'</code>: a relative path or a package?</summary>

A package: the path doesn't start with `.`. It's found in `node_modules`.

</details>

<details>
<summary><b>5.</b> <code>apps/web/src/features/content/AddContentPage.tsx</code> imports <code>'../../ui/UploadField'</code>. Which file?</summary>

From `features/content/`, up twice to `src/`, then `ui/UploadField`:
`apps/web/src/ui/UploadField.tsx`.

</details>

## Exercises

```bash
pnpm learn 04
```

This module's exercises are spread over several files: [`04_exercises.ts`](04_exercises.ts),
[`04_sizes.ts`](04_sizes.ts) and [`04_greeting.ts`](04_greeting.ts). Start with exercise 1:
until it's fixed, the test file can't even load: Vitest runs **no** test at all, and shows a
single error, `Cannot find module './04_size'`. That's what one broken import does.

### Hints

<details><summary>Exercise 1</summary>

Read the error: it names the path it couldn't find. Compare it with the real file names in
the folder.

</details>

<details><summary>Exercise 3</summary>

Add `MB` to the braces of the existing import line from `'./04_sizes'`: `{ KB, MB }` style.

</details>

<details><summary>Exercise 4</summary>

`import welcome from './04_greeting';`, no braces. Then `return welcome(nickname ?? 'visitor');`.

</details>

<details><summary>Exercise 6</summary>

One line, anywhere at the top level of `04_exercises.ts`: `export { … } from '…';`.

</details>

<details><summary>Exercise 8 ⭐</summary>

New file `04_units.ts`, in this folder: import `MB` from `'./04_sizes'`, then
`export const GB = 1024 * MB;`. In `04_exercises.ts`, re-export `GB` from `'./04_units'`.

</details>
