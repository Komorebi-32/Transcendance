# 05. TypeScript types: `interface`, `type`, optional fields

So far, types were mostly simple: `number`, `string`, `string[]`. Real code passes around
objects: a file, a member, the settings of a component. This module shows how to **describe the
shape of an object once, give it a name, and use it everywhere**. It's the part of TypeScript
you'll write most often, and the part that catches the most mistakes.

```bash
node learn/05-typescript-types/05_playground.ts
```

## 1. Naming a shape: `interface`

Module 02 wrote object types inline: `{ name: string; size: number }`. When the same shape is
used in several places, name it with an **interface**:

```ts
interface FileInfo {
  name: string;
  size: number;
  type: string;
}

function describeFile(file: FileInfo): string {
  return `${file.name}, ${file.size} bytes`;
}

const files: FileInfo[] = [];
```

Each line inside is a **property**: its name, `:`, its type. The interface creates no value and
runs no code: it's a description, removed before the code runs.

The upload field's settings are an interface. From
[`UploadField.tsx`](../../apps/web/src/ui/UploadField.tsx):

```ts
interface UploadFieldProps {
  label: string;
  /** The accepted formats and size, shown in the drop zone. */
  hint: string;
  /** The formats the file picker offers. A dropped file can still be anything: check it in `upload`. */
  accept: string;
  /** Checks and sends the file. To refuse it, throw an ApiRequestError: its message shows under the field. */
  upload: (file: File, options: UploadOptions) => Promise<UploadedFile>;
  /** Deletes the uploaded file. */
  remove: (id: string) => Promise<void>;
  /** Called with the file's id once it is uploaded, and with undefined once it is removed. */
  onChange?: (fileId: string | undefined) => void;
}
```

Every page that uses `<UploadField>` must give the first five things, with these types. The last
one, `onChange?`, has a `?`: it's optional, as section 3 explains. The
`/** … */` comments document each property: VS Code shows them when you hover over the property,
wherever it's used.

`Promise<UploadedFile>` means "an `UploadedFile`, but later": sending a file takes time. Modules
07 and 09 explain it.

## 2. The other way: `type`

`type` gives a name to **any** type, not just object shapes:

```ts
type FileInfo = { name: string; size: number; type: string }; // an object shape, like interface
type Bytes = number; // a simple type
type Formatter = (bytes: number) => string; // a function type
type Step = 'empty' | 'uploading' | 'done'; // a union (Module 06)
```

**`interface` or `type`?** For an object shape, both work. The project's habit, which you can
follow:

- **`interface`** for object shapes: `UploadFieldProps`, `UploadOptions`, `UploadedFile`;
- **`type`** for everything else: unions like `State` in `UploadField.tsx`, function types.

Naming convention: types and interfaces use **PascalCase**, a capital at the start of each word:
`FileInfo`, `UploadOptions`.

## 3. Optional properties: `?`

A `?` after a property's name means it may be **missing**:

```ts
interface Member {
  nickname: string;
  avatarUrl?: string; // a member may have no avatar
}

const ada: Member = { nickname: 'Ada' }; // fine: no avatar
const bao: Member = { nickname: 'Bao', avatarUrl: '/a/bao.png' }; // fine too
```

Reading an optional property gives `string | undefined`, so TypeScript makes you handle the
missing case:

```ts
member.avatarUrl.length; // error: 'member.avatarUrl' is possibly 'undefined'
member.avatarUrl?.length ?? 0; // fine: Module 01's tools
```

`UploadField.tsx` has one in its state: `{ step: 'done'; file: File; id: string; previewUrl?: string }`.
A PDF has no preview, so there's no `previewUrl`.

A property that holds a function can be optional too, like `onChange?` in `UploadFieldProps`
(section 1). The page may not have given it, so `UploadField.tsx` calls it with `?.`:

```ts
onChange?.(id); // calls onChange if the page gave one, otherwise does nothing
```

Same idea for function parameters (Module 02): `language?: string`.

## 4. `readonly`: set once

```ts
interface UploadedFile {
  readonly id: string;
}

const uploaded: UploadedFile = { id: 'f3a…' };
uploaded.id = 'other'; // error: Cannot assign to 'id' because it is a read-only property
```

An uploaded file's id is given by the server; changing it on the front end would always be a
bug. `readonly` makes TypeScript refuse it. `ApiRequestError` in
[`api-error.ts`](../../apps/web/src/app/api/api-error.ts) marks its fields `readonly` for the
same reason: an error describes what happened, it doesn't change afterwards.

Module 03's `readonly string[]` is the same idea for arrays.

## 5. Properties that are functions

A property can hold a function. Its type is a function type (Module 02):

```ts
export interface UploadOptions {
  /** Call it as the file is sent, with the part already sent: 0 to 1. */
  onProgress: (progress: number) => void;
  /** Aborted when the member leaves the page. */
  signal: AbortSignal;
}
```

That's the second argument `UploadField` gives to `upload`: a function to report progress, and a
**signal** that says "stop" when the member leaves the page. `AbortSignal` is a type built into
the browser (and Node): you use it without importing it.

## 6. Building on other types

**Lists and nesting.** A property's type can be any type, including another interface or a list:

```ts
interface Room {
  name: string;
  owner: Member; // an object inside the object
  members: Member[]; // a list of objects
}
```

**`extends`.** An interface can start from another one and add properties:

```ts
interface UploadedFileDetails extends UploadedFile {
  name: string;
  size: number;
}
// UploadedFileDetails has: readonly id, name, size
```

**`&`**, the intersection, combines types into one with all their properties. You'll meet it in
`api-error.ts`:

```ts
constructor(error: Omit<ApiError, 'code'> & { code: ClientErrorCode }, …)
```

"`ApiError` without its `code`, plus a `code` of a wider type". `Omit` is a helper type,
covered in Module 07.

## 7. Types are about shape, not names

TypeScript checks the **shape** of a value, not the name of its type. Any object with a `name`
and a `size` of the right types is accepted where a `{ name: string; size: number }` is
expected, even one with **more** properties:

```ts
const browserFile = { name: 'cat.png', size: 2048, type: 'image/png', lastModified: 1702 };
describeFile(browserFile); // fine: it has everything describeFile needs
```

One exception, and it's a useful one: an object **written directly** where a type is expected
may not have extra properties. That catches typos:

```ts
const member: Member = { nickname: 'Ada', avatarURL: '/a.png' };
// error: Object literal may only specify known properties,
//        but 'avatarURL' does not exist in type 'Member'. Did you mean to write 'avatarUrl'?
```

Without that check, the typo would silently create a property nobody reads, and Ada would have
no avatar.

## 8. When you don't know the type: `unknown`, not `any`

Sometimes a value can be anything: data parsed from JSON, or an error caught with `catch` (Module
08). Two types say "anything", and they're opposites:

- **`any`** switches TypeScript off for that value. Anything goes: `value.foo.bar()` compiles,
  then crashes when it runs. **Don't use `any`.**
- **`unknown`** means "could be anything, so prove what it is before using it". TypeScript
  refuses to use the value until you've checked:

```ts
function messageOf(error: unknown): string {
  error.length; // error: 'error' is of type 'unknown'
  if (typeof error === 'string') return error; // inside the if, TypeScript knows: a string
  return 'Unknown error';
}
```

That's the project's own pattern. `errorMessageKey` in `api-error.ts` takes an `error: unknown`,
and checks what it is before reading it. Module 06 is all about these checks, called
**narrowing**.

**`as`** forces a type: `value as FileInfo`. TypeScript believes you, without checking. The
upload test page uses it once, with a comment explaining why. Treat it like `any`: a last
resort. If you're wrong, the crash happens at runtime, where types can't help.

## 9. How this module's exercises are checked

Until now, the tests **ran** your code. But types disappear before code runs: a test can't see
whether `FileInfo` has the right properties. So this module adds a second kind of test file,
[`05_exercises.test-d.ts`](05_exercises.test-d.ts) (`d` for declarations). Vitest doesn't run it:
it asks the type checker whether it's correct.

```ts
expectTypeOf<exercises.FileInfo>().toEqualTypeOf<{ name: string; size: number; type: string }>();
```

"`FileInfo` must be exactly this shape". Both kinds of tests run with `pnpm learn 05`; type
tests show `TS` next to their file name. Vitest also prints a warning that type testing is
"experimental": that's normal. Type errors **in your own exercise file** appear under
"Unhandled Source Error", with the line to look at.

## Quiz

<details>
<summary><b>1.</b> <code>interface A { x: number }</code>. Is <code>const a: A = { x: 1, y: 2 }</code> accepted?</summary>

No: an object literal written directly may not have extra properties, and `y` isn't in `A`.
But `const b = { x: 1, y: 2 }; const a: A = b;` is accepted: `b` has the shape `A` needs, and
the extra check only applies to literals.

</details>

<details>
<summary><b>2.</b> <code>interface Member { avatarUrl?: string }</code>. What's the type of <code>member.avatarUrl</code>?</summary>

`string | undefined`: the property may be missing.

</details>

<details>
<summary><b>3.</b> Does an interface exist when the code runs?</summary>

No. Like all types, it's removed. That's why `import type` (Module 04) is the right way to
import one, and why this module needs type tests.

</details>

<details>
<summary><b>4.</b> <code>let x: unknown = 'hi'; x.toUpperCase();</code> Accepted?</summary>

No: `unknown` must be checked first. `if (typeof x === 'string') x.toUpperCase();` is accepted.
With `any`, the bad version would compile too, and you'd lose that protection.

</details>

<details>
<summary><b>5.</b> <code>type Size = number; interface Size2 { value: number }</code>. Which of the two could be written with the other keyword?</summary>

`Size2`: an object shape can be a `type` too, `type Size2 = { value: number }`. `Size` can't be
an interface: an interface always describes an object.

</details>

## Exercises

```bash
pnpm learn 05
```

In [`05_exercises.ts`](05_exercises.ts), you write the types yourself. **Do the exercises in
order**: later ones use the types of earlier ones, so until those exist, VS Code underlines the
later ones with "Cannot find name".

### Hints

<details><summary>Exercise 1</summary>

```ts
export interface FileInfo {
  …
}
```

One line per property, `name: type;`.

</details>

<details><summary>Exercise 5</summary>

`export type Formatter = …;` with a function type, then give `formatKb` the type `: Formatter`
after its name. Its parameter's type then comes from `Formatter`: you can drop `: number`.

</details>

<details><summary>Exercise 6</summary>

Two mistakes. Hover over each red underline: one value has the wrong type, and one property
isn't part of `FileInfo`.

</details>

<details><summary>Exercise 9</summary>

`if (typeof error === 'string') return error;` handles text. Do the same with `'number'`, using
a template literal.

</details>

<details><summary>Exercise 10 ⭐</summary>

Combine everything: a `readonly` id, a list of `Member`, an optional number, and a function type
for `onJoin`.

</details>
