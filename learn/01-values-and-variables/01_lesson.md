# 01. Values and variables

Programs work with **values**: a file name, a size in bytes, "is the upload done?". This module
covers the basic kinds of values, how to keep them in **variables**, and the **operators** that
combine them. Almost every line of the project uses these.

Keep the playground open while you read and run it after each section:

```bash
node learn/01-values-and-variables/01_playground.ts
```

## 1. Statements, comments and `console.log`

A program is a list of **statements**, run from top to bottom. Each one usually ends with `;`.

```ts
const KB = 1024; // a statement that creates a value named KB
```

Everything after `//` is a **comment**: the computer ignores it, it's for humans. Comments on
several lines go between `/*` and `*/`. The project uses `/** … */` above functions to describe
them: VS Code shows that text when you hover over the function.

`console.log(…)` prints values in the terminal (or the browser's console). It's how you look
inside a program:

```ts
console.log('Hello'); // Hello
console.log(1024 * 2); // 2048
console.log('size:', 1024); // size: 1024
```

## 2. The basic kinds of values

| Kind        | Examples                      | In the project                          |
| ----------- | ----------------------------- | --------------------------------------- |
| `string`    | `'photo.png'`, `"image/jpeg"` | a file's name and type                  |
| `number`    | `1024`, `0.5`, `-3`           | a size in bytes, a progress from 0 to 1 |
| `boolean`   | `true`, `false`               | "is it an image?", "is it removing?"    |
| `undefined` | `undefined`                   | "no value yet": an error not set        |
| `null`      | `null`                        | "deliberately empty"                    |

- A **string** is text, between quotes. `'…'` and `"…"` mean the same thing. The project uses
  single quotes (Prettier enforces it).
- A **number** can be whole or decimal. JavaScript has a single kind of number for both.
- A **boolean** is only ever `true` or `false`: the answer to a yes/no question.
- **`undefined`** and **`null`** both mean "nothing". In practice, you meet `undefined` far more
  often: it's what you get when something has no value. Treat them as "empty".

`typeof` tells you the kind of a value:

```ts
typeof 'photo.png'; // 'string'
typeof 1024; // 'number'
typeof true; // 'boolean'
typeof undefined; // 'undefined'
```

<details>
<summary><b>Question:</b> What kind of value is <code>'1024'</code>? And <code>1024</code>?</summary>

`'1024'` is a **string** (it's in quotes): four characters of text. `1024` is a **number**.
`'1024' + 1` gives `'10241'` (text glued together), while `1024 + 1` gives `1025`.

</details>

## 3. Variables: `const` and `let`

A **variable** is a name given to a value, so you can use it later.

```ts
const KB = 1024;
const MB = 1024 * KB;
```

That's the start of [`apps/web/src/ui/file-size.ts`](../../apps/web/src/ui/file-size.ts).

- **`const`** creates a variable that can never be given another value. Use it by default.
- **`let`** creates a variable you can change later. Use it only when you need to.

```ts
let progress = 0;
progress = 0.5; // fine: progress was made with let

const name = 'photo.png';
name = 'cat.png'; // error: Cannot assign to 'name' because it is a constant
```

You may see **`var`** in old code on the internet: it's the old way, with surprising rules.
Never use it.

**Names.** A name can't have spaces or start with a digit. The project's conventions:

- `camelCase` for ordinary values: `previewUrl`, `isImage`, `showProgress`
- `UPPER_SNAKE_CASE` for fixed settings: `FILE_MAX_SIZE`, `FILE_MIME_TYPES`
- names that read as a yes/no question for booleans: `isImage`, `removing`

<details>
<summary><b>Question:</b> Why does the project almost always use <code>const</code>?</summary>

Because a value that can't change is easier to follow: when you read `const MB = 1024 * KB`, you
know `MB` is 1048576 everywhere below, with no need to check if some line changed it. `let` is a
signal to the reader: "watch out, this one changes".

</details>

## 4. Types: written or guessed

This is where TypeScript comes in. You can write a variable's type after its name:

```ts
const maxSize: number = 10 * 1024 * 1024;
```

But most of the time you don't need to: TypeScript **infers** (guesses) the type from the value.

```ts
const maxSize = 10 * 1024 * 1024; // TypeScript knows it's a number
```

**Try it:** in [`01_playground.ts`](01_playground.ts), hover over a variable name. VS Code shows the
type it inferred.

Once the type is known, TypeScript stops you from mixing things up:

```ts
let progress = 0;
progress = 'half'; // error: Type 'string' is not assignable to type 'number'
```

The rule in the project: let TypeScript infer variable types, and write the types of function
parameters (Module 02).

### "A string or nothing": `string | undefined`

Sometimes a value may be missing. `|` means **or**:

```ts
let nickname: string | undefined;
```

Read it: "`nickname` is a string, or undefined". Module 06 covers `|` in depth. For now,
you only need to read it.

## 5. Strings

Glue strings together with `+`, or better, with a **template literal**: text between backticks
`` ` `` where `${…}` inserts a value.

```ts
const name = 'photo.png';
const kilobytes = 340;

name + ' (' + kilobytes + ' kB)'; // 'photo.png (340 kB)'
`${name} (${kilobytes} kB)`; // 'photo.png (340 kB)', easier to read
```

The project uses template literals a lot. In `UploadField.tsx`:

```ts
aria-describedby={error ? `${ids.hint} ${ids.error}` : ids.hint}
```

A string also has **properties** (values attached to it) and **methods** (actions it can do),
reached with a dot:

```ts
'photo.png'.length; // 9: the number of characters
'image/png'.startsWith('image/'); // true
'  hello '.trim(); // 'hello': spaces removed at both ends
```

`file.type.startsWith('image/')`, in `UploadField.tsx`, asks: "does the file's type start with
`image/`?". That's how the field decides whether to show a preview.

## 6. Numbers

| Operator | Meaning   | Example     | Result  |
| -------- | --------- | ----------- | ------- |
| `+`      | add       | `1024 + 1`  | `1025`  |
| `-`      | subtract  | `10 - 3`    | `7`     |
| `*`      | multiply  | `10 * 1024` | `10240` |
| `/`      | divide    | `3 / 2`     | `1.5`   |
| `%`      | remainder | `10 % 3`    | `1`     |

Usual math rules apply: `*` and `/` before `+` and `-`; parentheses first.

`Math` holds useful functions: `Math.round(1.6)` is `2`, `Math.floor(1.6)` is `1`,
`Math.max(3, 8)` is `8`.

Two surprises worth knowing:

```ts
0.1 + 0.2; // 0.30000000000000004: decimals are stored approximately
'abc' * 2; // NaN: "Not a Number", the result of impossible math (TypeScript refuses this line)
```

## 7. Comparing: booleans

Comparisons give a boolean:

| Operator  | Meaning             | Example                     | Result |
| --------- | ------------------- | --------------------------- | ------ |
| `===`     | is equal to         | `file.type === 'image/png'` |        |
| `!==`     | is not equal to     | `2 !== 3`                   | `true` |
| `<` `>`   | less, more than     | `file.size > FILE_MAX_SIZE` |        |
| `<=` `>=` | less, more or equal | `3 >= 3`                    | `true` |

**Always use `===` and `!==`**, with three characters. The two-character versions, `==` and
`!=`, convert values before comparing, so `'1' == 1` is `true`. That causes bugs; `===` doesn't
convert, so `'1' === 1` is `false`.

From [`upload.data.ts`](../../apps/web/src/features/content/upload.data.ts):

```ts
if (file.size > FILE_MAX_SIZE)
```

"If the file's size is more than the largest allowed size", then refuse it.

## 8. Combining booleans: `&&`, `||`, `!`

| Operator   | Reads   | `true` when…         |
| ---------- | ------- | -------------------- |
| `a && b`   | a AND b | both are true        |
| `a \|\| b` | a OR b  | at least one is true |
| `!a`       | NOT a   | a is false           |

```ts
const isImage = type === 'image/png' || type === 'image/jpeg';
const canSend = isImage && size <= FILE_MAX_SIZE;
```

### Truthy and falsy

In a yes/no position, JavaScript accepts any value, not just booleans. These six count as
**false**, and are called **falsy**:

```
false   0   ''   null   undefined   NaN
```

Everything else is **truthy**: `'a'`, `42`, `'0'`, `'false'`, even an empty list `[]`.

That's why `UploadField.tsx` can write `{error && <span>…</span>}`: show the span only if there
is an error.

## 9. Choosing a value: `condition ? a : b`

The **ternary operator** picks one of two values: "condition ? value if true : value if false".

```ts
const unit = bytes < MB ? 'kilobyte' : 'megabyte';
```

`file-size.ts` uses exactly this to choose between kB and MB. And `UploadField.tsx`:

```ts
const previewUrl = isImage ? URL.createObjectURL(file) : undefined;
```

"If it's an image, make a preview address; otherwise, no preview."

## 10. Handling "nothing": `||`, `??` and `?.`

**`a || b`** gives `a` if it's truthy, otherwise `b`. It's often used for a fallback value. The
upload test page writes:

```ts
file.type || 'unknown type';
```

The browser gives an empty string `''` as the type of a file it can't identify. `''` is falsy,
so the text becomes `'unknown type'`.

**`a ?? b`** ("nullish coalescing") gives `a` unless it's `null` or `undefined`. Unlike `||`, it
keeps `0` and `''`:

```ts
0 || 50; // 50: 0 is falsy, so || replaces it
0 ?? 50; // 0:  0 is a real value, ?? keeps it
```

Use `??` when `0` or `''` are valid values that must not be replaced.

**`a?.b`** ("optional chaining") reads `b` only if `a` exists; otherwise it gives `undefined`
instead of crashing.

```ts
let name: string | undefined;
name.length; // crash: Cannot read properties of undefined
name?.length; // undefined, no crash
```

The project uses it in `UploadField.tsx`:

```ts
sending.current?.abort(); // stop the upload, if one is running
event.target.files?.[0]; // the first file, if there is a list of files
```

<details>
<summary><b>Question:</b> What is <code>name?.length ?? 0</code> when <code>name</code> is undefined? And when it is <code>'cat'</code>?</summary>

When `name` is undefined: `name?.length` is `undefined`, and `undefined ?? 0` is `0`.
When `name` is `'cat'`: `name?.length` is `3`, and `3 ?? 0` is `3`.
It's "the length of the name, or 0 if there's no name".

</details>

## Quiz: predict, then check

Write down your answers, then check them by adding `console.log(…)` lines to the playground.

If you copy questions 3 and 4 exactly as written, VS Code underlines them in red, for example
"This kind of expression is always falsy". With a fixed value like `''`, TypeScript already
knows the answer, and code like that is usually a mistake. Node still runs these lines. To avoid
the underline, put the value in a variable first, as the playground does:

```ts
const type = '';
console.log(type ?? 'unknown type');
```

<details>
<summary><b>1.</b> <code>'10' + 5</code></summary>

`'105'`. One side is a string, so `+` glues text: 5 becomes `'5'`.

</details>

<details>
<summary><b>2.</b> <code>10 * 1024 * 1024 === 10485760</code></summary>

`true`. That's `FILE_MAX_SIZE`.

</details>

<details>
<summary><b>3.</b> <code>'' || 'unknown type'</code> and <code>'' ?? 'unknown type'</code></summary>

`'unknown type'` and `''`. `||` replaces any falsy value, `??` only `null` and `undefined`.

In the terminal, `console.log('')` prints an empty line. That blank line is the empty string.

</details>

<details>
<summary><b>4.</b> <code>!!'false'</code></summary>

`true`. `'false'` is a non-empty string, so it's truthy. `!` turns it into `false`, the second
`!` into `true`. `!!x` is a common trick to turn any value into its boolean.

</details>

<details>
<summary><b>5.</b> <code>const unit = 2_000_000 &lt; 1024 * 1024 ? 'kB' : 'MB'</code></summary>

`'MB'`. 1024 × 1024 is 1048576, and 2000000 is not less than that. (The `_` in `2_000_000` is
allowed in numbers to make them easier to read.)

</details>

## Exercises

```bash
pnpm learn 01
```

Open [`01_exercises.ts`](01_exercises.ts). Each exercise is a small function already written for you,
except the part after `return`: **`return` gives back the result**. You write that result. How
functions work is the subject of Module 02; for now, just fill in the blank.

### Hints

<details><summary>Exercise 2</summary>

A `const` can't be reassigned. Which keyword creates a variable that can change?

</details>

<details><summary>Exercise 3</summary>

`` `${name} (…)` ``: put the variables inside `${}`, and write the rest as plain text.

</details>

<details><summary>Exercise 6</summary>

Two comparisons with `===`, joined by `||`.

</details>

<details><summary>Exercise 8</summary>

A volume of `0` means muted: it must stay `0`. Which operator keeps `0`?

</details>

<details><summary>Exercise 10 ⭐</summary>

Multiply by 100, then round with `Math.round(…)`, then put it in a template literal with `%`.

</details>
