# 03. Arrays and objects

Real data is rarely a single value. A member drops **several** files; a file has a name, a size
**and** a type. **Arrays** hold lists of values, **objects** hold named values that belong
together. Most data in the project, from the API's answers to the translation files, is made of
arrays and objects nested in each other.

```bash
node learn/03-arrays-and-objects/03_playground.ts
```

## 1. Arrays: numbered lists

```ts
const types = ['image/png', 'image/jpeg', 'application/pdf'];

types[0]; // 'image/png': positions start at 0
types[2]; // 'application/pdf'
types.length; // 3
types.at(-1); // 'application/pdf': at() counts from the end with negative numbers
types[3]; // undefined: there's nothing at position 3
```

The type of an array is the type of its items followed by `[]`: `types` is a `string[]`.

### Reading an item may give `undefined`

The project's TypeScript settings say: **reading an item by position may give `undefined`**,
because nothing guarantees the position exists. So `types[0]` has the type `string | undefined`,
and TypeScript makes you check before using it. That's exactly what `UploadField.tsx` does when a
file is dropped:

```ts
const file = event.dataTransfer.files[0]; // File | undefined: maybe nothing was dropped
if (file) void sendFile(file); // inside the if, TypeScript knows it's a File
```

### `readonly` arrays

In `packages/shared/src/content/files.ts`:

```ts
export const FILE_MIME_TYPES: readonly string[] = ['image/png', 'image/jpeg', 'application/pdf'];
```

`readonly string[]` is a list nobody can change: `FILE_MIME_TYPES.push('image/gif')` is an error.
The accepted types are a rule of the project, not something a page should change by accident.

## 2. Changing an array

```ts
const files = ['a.png'];
files.push('b.png'); // adds at the end: ['a.png', 'b.png']
files.pop(); // removes the last one: ['a.png']
files[0] = 'c.png'; // replaces position 0: ['c.png']
```

Wait: `files` is a `const`, yet it changed? `const` means the **variable** always points to the
same array. The array itself can still change inside. Think of `const` as a label stuck on a box:
the label can't move to another box, but you can change what's in the box.

These methods **change the array they're called on**. Module 02 showed the other way: build a
**new** array with `...`. React needs the new-array way to notice changes, so in the front end
you'll mostly see `[...files, newFile]` rather than `files.push(newFile)`.

## 3. Going through an array: `for … of`

```ts
for (const file of files) {
  console.log(file);
}
```

"For each `file` of `files`, run the body." It's the usual loop over a list: no counter to get
wrong. Use the counting `for` of Module 02 only when you need the position.

## 4. Array methods that take a function

Arrays have methods that take a **callback** (Module 02): a function called once per item.
These are the ones you'll see all the time:

| Method            | Gives                                             | Example                                    |
| ----------------- | ------------------------------------------------- | ------------------------------------------ |
| `includes(value)` | `true` if the value is in the list                | `FILE_MIME_TYPES.includes(file.type)`      |
| `map(fn)`         | a new array: each item transformed                | `files.map((file) => file.name)`           |
| `filter(fn)`      | a new array: only the items where `fn` is true    | `files.filter((file) => file.size > 0)`    |
| `find(fn)`        | the first item where `fn` is true, or `undefined` | `files.find((file) => file.name === name)` |
| `some(fn)`        | `true` if `fn` is true for at least one item      | `files.some((file) => file.size > MAX)`    |
| `every(fn)`       | `true` if `fn` is true for all items              | `files.every((file) => file.size > 0)`     |
| `join(separator)` | one string, items glued with the separator        | `['a', 'b'].join(', ')` gives `'a, b'`     |

`map`, `filter`, `find`, `some` and `every` don't change the original array.

`uploadFile` in [`upload.data.ts`](../../apps/web/src/features/content/upload.data.ts) starts with
`includes`:

```ts
if (!FILE_MIME_TYPES.includes(file.type)) throw …;
```

And React pages use `map` to turn a list of data into a list of elements on the screen. From the
upload test page:

```tsx
{log.map((entry) => (
  <li key={…}>{entry.message}</li>
))}
```

"For each entry of the log, an `<li>` line." Module 12 explains the tags.

Methods can be **chained**: each one works on the result of the previous one.

```ts
files
  .filter((file) => file.type.startsWith('image/'))
  .map((file) => file.name)
  .join(', ');
// 'cat.png, dog.jpg': the names of the images, in one string
```

<details>
<summary><b>Question:</b> <code>files</code> is a list of file objects. What is the type of <code>files.find((file) => file.name === 'x.png')</code>?</summary>

The file object's type, **or `undefined`**: `find` gives `undefined` when no item matches. So,
as with `[0]`, TypeScript makes you check the result before using it.

</details>

## 5. Objects: named values

```ts
const file = {
  name: 'photo.png',
  size: 348160,
  type: 'image/png',
};

file.name; // 'photo.png'
file['size']; // 348160: the same as file.size
file.size = 1024; // changes a property (yes, even with const: same box, new content)
```

Each `name: value` pair is a **property**. Read one with a dot, `file.name`, or with brackets
and a string, `file['name']`. Brackets are for when the property's name is in a variable:

```ts
const ERROR_STATUS = { not_found: 404, payload_too_large: 413 };
const code = 'payload_too_large';
ERROR_STATUS[code]; // 413
```

That's how the project's error codes are mapped to HTTP statuses, in
`packages/shared/src/errors.ts`.

### Objects inside objects

Properties can hold anything: arrays, other objects, functions. Reading goes dot by dot:

```ts
state.file.name; // the name of the file in the state
event.target.files?.[0]; // the event's target's files, then the first one (if any)
```

The translation file [`en/content.json`](../../apps/web/src/i18n/locales/en/content.json) is
an object of objects. `t('addContent.file.label')` follows the dots to `"Upload a file"`.

### Shorthand: `{ file, progress }`

When a property has the same name as the variable holding its value, write the name once:

```ts
const file = …, progress = 0.5;
{ file: file, progress: progress } // long
{ file, progress }                 // the same, shorthand
```

`UploadField.tsx` uses it all the time:

```ts
setState({ step: 'uploading', file, progress });
```

And `file-size.ts` passes an options object to `Intl.NumberFormat`, with `unit` as shorthand:

```ts
new Intl.NumberFormat(language, { style: 'unit', unit, maximumFractionDigits: 1 });
```

**Options objects** like this are everywhere: instead of a function with 5 parameters in a
fixed order, one object with named properties. Easier to read, and the order doesn't matter.

### Object types

Module 02 showed how to write an object's type: `{ name: string; size: number }`. When the same
shape comes back again and again, give it a name:

```ts
type FileInfo = { name: string; size: number; type: string };

const files: FileInfo[] = [...]; // a list of FileInfo objects
```

`type FileInfo = …` names a type: Module 05 explains it, with its cousin `interface`.

## 6. Objects as dictionaries

An object can also be used as a **dictionary**: keys you don't know in advance, each with a value.

```ts
const counts: Record<string, number> = {};
counts['image/png'] = 2;
counts['application/pdf'] = 1;
counts['image/gif']; // undefined: no such key
```

`Record<string, number>` reads: "any string as a key, a number as each value". Like array items,
a missing key gives `undefined`, so `counts['image/gif'] ?? 0` is a common way to read with a
default.

To go through an object's content:

```ts
Object.keys(counts); // ['image/png', 'application/pdf']
Object.values(counts); // [2, 1]
Object.entries(counts); // [['image/png', 2], ['application/pdf', 1]]

for (const [type, count] of Object.entries(counts)) {
  console.log(type, count); // destructuring each [key, value] pair
}
```

The upload test page uses `Object.keys(outcomeLabels)` to draw one radio button per outcome.

## 7. Copies and comparisons: references

A variable doesn't hold an array or an object itself, but a **reference** to it: an arrow pointing
to it. Two variables can point to the same object:

```ts
const a = { name: 'x' };
const b = a; // b points to the SAME object
b.name = 'y';
a.name; // 'y'!
```

To get a separate copy, spread it: `const c = { ...a }`.

`===` on objects asks "is it **the same** object?", not "do they look alike?":

```ts
{ name: 'x' } === { name: 'x' }; // false: two different objects
a === b;                         // true: the same one
```

That's why the tests use two different checks: `toBe` (the same value or the same object) and
`toEqual` (the same content). And it's why React, which compares with `===`, needs new arrays
and objects to notice a change.

## 8. JSON: objects as text

**JSON** is a text format that looks like JavaScript objects and arrays. It's how data travels
between the browser and the API, and how the translation files are written.

```ts
JSON.stringify({ id: 'abc', size: 3 }); // '{"id":"abc","size":3}': object to text
JSON.parse('{"id":"abc","size":3}'); // { id: 'abc', size: 3 }: text to object
```

JSON's rules are stricter than JavaScript's: keys in double quotes, no comments, no functions.
When the API answers an upload with `{"id":"…"}`, the front end parses it into an object.

## Quiz

<details>
<summary><b>1.</b> <code>['a', 'b', 'c'].length</code> and <code>['a', 'b', 'c'][3]</code></summary>

`3` and `undefined`. Three items, at positions 0, 1 and 2.

</details>

<details>
<summary><b>2.</b> <code>[1, 2, 3].map((n) => n * 10)</code></summary>

`[10, 20, 30]`: a new array, each item transformed.

</details>

<details>
<summary><b>3.</b> <code>[5, 12, 8].filter((n) => n > 6)</code></summary>

`[12, 8]`: only the items where the callback gives `true`.

</details>

<details>
<summary><b>4.</b> After <code>const list = [1]; const other = list; other.push(2);</code>, what is <code>list</code>?</summary>

`[1, 2]`. `list` and `other` point to the same array. `const` didn't stop `push`: it only stops
`list = …`.

</details>

<details>
<summary><b>5.</b> <code>const name = 'cat.png'; const file = { name, size: 3 };</code> What is <code>file</code>?</summary>

`{ name: 'cat.png', size: 3 }`. `name` alone is the shorthand for `name: name`.

</details>

<details>
<summary><b>6.</b> <code>{ a: 1 } === { a: 1 }</code></summary>

`false`. Two objects created separately are two different objects, even with the same content.

</details>

## Exercises

```bash
pnpm learn 03
```

Open [`03_exercises.ts`](03_exercises.ts). Most exercises are one line with the right method.

### Hints

<details><summary>Exercise 1</summary>

`files.at(-1)`, or `files[files.length - 1]`. Both give `undefined` for an empty list.

</details>

<details><summary>Exercise 6</summary>

`let total = 0;`, then a `for (const file of files)` loop that adds each `file.size`.

</details>

<details><summary>Exercise 8</summary>

Two methods chained: `map` to get the names, then `join`.

</details>

<details><summary>Exercise 9</summary>

`{ ...file, name }`: copy everything, then replace `name` (shorthand for `name: name`).

</details>

<details><summary>Exercise 10</summary>

`ERROR_STATUS[code]` may be `undefined`: use `??`.

</details>

<details><summary>Exercise 11 ⭐</summary>

Start with `const counts: Record<string, number> = {};`. In a `for … of` loop, set
`counts[file.type]` to its current value (or 0) plus 1. Return `counts`.

</details>
