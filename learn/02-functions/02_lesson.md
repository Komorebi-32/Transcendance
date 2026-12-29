# 02. Functions

A **function** is a named piece of code you can run whenever you need it, with different inputs.
`formatFileSize` turns any number of bytes into readable text; `uploadFile` checks and sends any
file. Functions are the main building block of the project: almost every file is a handful of
them. This module also covers `if` and loops, which live inside functions, and two pieces of
syntax you'll see on nearly every line of the project: **destructuring** and **`...`**.

```bash
node learn/02-functions/02_playground.ts
```

## 1. Declaring and calling a function

```ts
function toKilobytes(bytes: number): number {
  return bytes / 1024;
}

toKilobytes(2048); // 2
```

Piece by piece:

| Part                   | Meaning                                                      |
| ---------------------- | ------------------------------------------------------------ |
| `function`             | "here's a function"                                          |
| `toKilobytes`          | its name                                                     |
| `(bytes: number)`      | its **parameter**: an input named `bytes`, which is a number |
| `: number` after `)`   | its **return type**: it gives back a number                  |
| `{ … }`                | its **body**: the code that runs                             |
| `return bytes / 1024;` | gives the result back, and ends the function                 |

`toKilobytes(2048)` **calls** the function: it runs the body with `bytes` set to `2048`. The value
you pass, `2048`, is called an **argument**.

Several parameters are separated by commas. Here is
[`apps/web/src/ui/file-size.ts`](../../apps/web/src/ui/file-size.ts) again:

```ts
export function formatFileSize(bytes: number, language?: string): string {
```

A function that gives nothing back has the return type **`void`**:

```ts
function logSize(bytes: number): void {
  console.log(bytes, 'bytes');
}
```

**Always write the types of parameters**: TypeScript can't guess what callers will pass. The
return type can be inferred, but writing it on exported functions documents them and catches
mistakes inside the body.

<details>
<summary><b>Question:</b> In <code>formatFileSize(2097152, 'fr')</code>, what are the arguments, and which parameters receive them?</summary>

`2097152` goes into `bytes`, `'fr'` into `language`, in order. The result is `'2 Mo'`.

</details>

## 2. Optional parameters and default values

A `?` after a parameter's name makes it **optional**: callers may leave it out, and then it's
`undefined`. That's `language?: string` above. Inside the function, its type is
`string | undefined`.

A **default value** is used when the argument is left out:

```ts
function formatPercent(progress: number, decimals = 0): string { … }

formatPercent(0.5);    // decimals is 0
formatPercent(0.5, 1); // decimals is 1
```

With a default value, you don't need to write the type: TypeScript infers `number` from `0`.

## 3. Deciding: `if` and `else`

```ts
if (condition) {
  // runs when the condition is truthy
} else if (otherCondition) {
  // runs when the first is falsy and this one truthy
} else {
  // runs otherwise
}
```

The project often uses `if` to **return early**: check what's wrong first, and stop. That's
`uploadFile` in [`upload.data.ts`](../../apps/web/src/features/content/upload.data.ts), shortened:

```ts
export async function uploadFile(file: File, …) {
  if (!FILE_MIME_TYPES.includes(file.type)) throw …; // wrong type: stop here
  if (file.size > FILE_MAX_SIZE) throw …;            // too large: stop here
  // from here on, the file is fine: send it
}
```

`throw` stops the function with an error (Module 08). `return` stops it with a result. Both are
"early exits", which keep the normal path of the function unindented and easy to read.

When the body is one statement, braces are optional: `if (file) void sendFile(file);`. Writing
the braces is never wrong, and safer while you learn.

## 4. Repeating: loops

A `for` loop repeats code while a counter changes. From the upload test page:

```ts
for (let step = 1; step <= 10; step++) {
  onProgress(step / 10);
}
```

Read the three parts between parentheses as: **start** with `step` at 1; **continue** while
`step <= 10`; **after each turn**, `step++` adds 1 to `step`. The body runs 10 times, with `step`
from 1 to 10, so the progress goes 0.1, 0.2, … 1.

Related shortcuts: `count += 5` means `count = count + 5`; `count++` means `count = count + 1`.

A `while` loop repeats as long as a condition is true:

```ts
let size = 5_000_000;
while (size > 1024) {
  size = size / 1024;
}
```

Module 03 shows the loop you'll use most often, over the items of a list: `for (const file of files)`.

## 5. Arrow functions

There's a second way to write a function, used a lot in the project: the **arrow function**.

```ts
const toKilobytes = (bytes: number): number => bytes / 1024;
```

Same parameters, same types; then `=>` and the result. With a single expression after `=>`,
there's no `return` and no braces: the expression **is** the result. With several statements,
use braces and `return`:

```ts
const toKilobytes = (bytes: number): number => {
  const kilobytes = bytes / 1024;
  return Math.round(kilobytes);
};
```

In [`UploadField.tsx`](../../apps/web/src/ui/UploadField.tsx):

```ts
const size = (bytes: number) => formatFileSize(bytes, i18n.resolvedLanguage);
```

A short helper: "the size of these bytes, in the member's language". Its return type is inferred.

**Which to use?** The project uses `function` for the main functions of a file, and arrows for
small helpers and for functions passed to other functions, as in the next section.

## 6. Functions are values

A function can be stored in a variable, as you just saw, and **passed to another function** like
any value. A function passed this way is often called a **callback**: the receiver "calls it
back" when the time comes.

`AddContentPage.tsx` hands two functions to the upload field:

```tsx
<UploadField upload={uploadFile} remove={deleteFile} … />
```

`UploadField` decides when to call them: `uploadFile` when a file is dropped, `deleteFile` when
the Remove button is clicked.

Note the difference:

- `uploadFile` is the function itself: "here's how to upload".
- `uploadFile(file, options)` **calls** it, right now, and gives its result.

A **function type** describes what a function takes and gives back. In `UploadField.tsx`:

```ts
onProgress: (progress: number) => void;
```

"`onProgress` is a function that takes a number and gives back nothing". It looks like an arrow
function, but it's a type: there's no body.

<details>
<summary><b>Question:</b> What would go wrong with <code>&lt;UploadField upload={uploadFile()} … /&gt;</code>?</summary>

`uploadFile()` would call the function immediately, while the page is being drawn, with no file
at all, and hand its result to the field instead of the function. TypeScript catches it:
`uploadFile` expects a file argument, and its result isn't the function type `upload` expects.

</details>

## 7. Scope and closures

A variable created inside a function exists only inside it: that's its **scope**.

```ts
function toKilobytes(bytes: number) {
  const kilobytes = bytes / 1024;
  return kilobytes;
}
console.log(kilobytes); // error: Cannot find name 'kilobytes'
```

But a function created inside another one can **see the variables around it**, even later, when
it's called from somewhere else. That's a **closure**. In `UploadField.tsx`:

```ts
async function sendFile(file: File) {
  const controller = new AbortController();
  const { signal } = controller;
  const showProgress = (progress: number) => {
    if (!signal.aborted) setState({ step: 'uploading', file, progress });
  };
  // … showProgress is handed to `upload`, which calls it as the file is sent
}
```

`showProgress` only receives `progress`, yet it uses `signal` and `file`: it remembers them from
`sendFile`. Whoever calls it doesn't need to know about them.

## 8. Just enough objects and arrays

Module 03 covers them in depth. For now:

```ts
const file = { name: 'photo.png', size: 348160 }; // an object: named values
file.name; // 'photo.png'

const types = ['image/png', 'image/jpeg']; // an array: a numbered list
types[0]; // 'image/png': numbering starts at 0
```

An object's type is written like the object, with types instead of values:

```ts
{
  name: string;
  size: number;
}
```

An array's type is the type of its items followed by `[]`: `string[]` is a list of strings.

## 9. Destructuring: taking values out

**Destructuring** takes values out of an object or an array, straight into variables.

**Objects:** the names between braces must match the object's property names.

```ts
const { signal } = controller;
// is short for:
const signal = controller.signal;
```

It works on parameters too. From `upload.data.ts`:

```ts
export async function uploadFile(
  file: File,
  { signal, onProgress }: UploadOptions,
): Promise<UploadedFile> { … }
```

The second argument is one object with two properties; the function takes out both, `signal` and
`onProgress`, as if they were separate parameters. The order doesn't matter: the names do.
And at the top of almost every React component:

```ts
const { t, i18n } = useTranslation(['content', 'errors']);
```

**Arrays:** the names between brackets are given by position, so you choose them.

```ts
const [value, unit] = bytes < MB ? [bytes / KB, 'kilobyte'] : [bytes / MB, 'megabyte'];
```

That's `file-size.ts`: the ternary chooses a two-item array, and destructuring names its items
`value` and `unit`. In React you'll see it everywhere:

```ts
const [state, setState] = useState<State>({ step: 'empty' });
```

## 10. Spread: `...`

`...` **spreads** the items of an array, or the properties of an object, into a new one.

```ts
const pngs = ['a.png', 'b.png'];
const all = ['c.pdf', ...pngs]; // ['c.pdf', 'a.png', 'b.png']

const file = { name: 'photo.png', size: 348160 };
const renamed = { ...file, name: 'cat.png' }; // { name: 'cat.png', size: 348160 }
```

In the object, properties written after the spread replace the copied ones.

**Spreading never changes the original**: it builds a new array or object. That matters in React,
which only notices a change when it gets a new value. The upload test page adds a log entry this
way:

```ts
setLog((entries) => [{ time: new Date(), message }, ...entries]);
```

"The new list is: the new entry, then all the old ones". And `router.tsx` assembles every group's
pages with `...identityRoutes, ...roomRoutes, ...contentRoutes`.

<details>
<summary><b>Question:</b> After <code>const copy = [...pngs, 'd.png']</code>, how many items does <code>pngs</code> have?</summary>

Still 2. `copy` is a new array with 3 items; `pngs` is unchanged.

</details>

## Quiz

<details>
<summary><b>1.</b> What does <code>const half = (n: number) => n / 2;</code> give for <code>half(5)</code>?</summary>

`2.5`. Single expression after `=>`: it's the result, no `return` needed.

</details>

<details>
<summary><b>2.</b> What does this return: <code>const f = (n: number) => { n * 2; };</code> <code>f(3)</code>?</summary>

`undefined`. With braces, you need `return`. The braces turned `n * 2` into a statement whose
result is thrown away. A classic mistake: TypeScript infers the return type `void`, which is a
clue.

</details>

<details>
<summary><b>3.</b> In <code>function toKb(bytes: number) { … }</code>, is <code>bytes</code> a parameter or an argument?</summary>

A parameter: the name in the function's definition. The value you pass when calling it,
`toKb(2048)`, is the argument.

</details>

<details>
<summary><b>4.</b> What are <code>a</code> and <code>b</code> after <code>const { size: a, name: b } = { name: 'x', size: 3 }</code>?</summary>

`a` is `3`, `b` is `'x'`. `size: a` means "take `size`, and call it `a`": renaming while
destructuring. Order doesn't matter for objects, only names.

</details>

<details>
<summary><b>5.</b> How many times does <code>for (let i = 0; i &lt; 3; i++)</code> run its body?</summary>

3 times, with `i` being 0, 1, 2. When `i` reaches 3, `i < 3` is false and the loop stops.

</details>

## Exercises

```bash
pnpm learn 02
```

This time you write whole function bodies, and in exercise 2 a whole function.

### Hints

<details><summary>Exercise 2</summary>

Copy the shape of exercise 1, starting with `export function`. A PDF's type is
`'application/pdf'`. Until your function exists, the test file has a red underline on its
name: that's expected.

</details>

<details><summary>Exercise 4</summary>

Two `if`s that `return` early, then `return 'ok'` at the end. Check the type first.

</details>

<details><summary>Exercise 5</summary>

A `for` loop from 1 to `steps`. Inside, call `onProgress(…)` with `step / steps`.

</details>

<details><summary>Exercise 8</summary>

First line: `const [value, unit] = sizeParts(bytes);`. Then return a template literal.

</details>

<details><summary>Exercise 9</summary>

An array that starts with `entry`, then spreads `log`. Don't call anything that changes `log`.

</details>

<details><summary>Exercise 10 ⭐</summary>

Inside `makeCounter`, create a `let count = 0`. Return an arrow function that adds 1 to `count`
and returns it. Each call of the arrow function sees the same `count`: that's a closure.

</details>
