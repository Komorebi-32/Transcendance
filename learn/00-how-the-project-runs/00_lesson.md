# 00. How the project runs

Before writing code, you need a map: what JavaScript and TypeScript are, which tools turn the
code into a working site, and where each part of the Showcase Room lives. You won't write much
code in this module. Its exercise teaches you the loop you'll use in every module after it.

## 1. JavaScript: the language of the browser

A web page is made of three languages:

| Language       | Role                      | In the project                       |
| -------------- | ------------------------- | ------------------------------------ |
| **HTML**       | What is on the page       | `apps/web/index.html`                |
| **CSS**        | What it looks like        | `apps/web/src/ui/upload-field.css`   |
| **JavaScript** | What it does when you act | everything in `.ts` and `.tsx` files |

JavaScript is the only programming language browsers understand. When you drop a file on the
upload field, JavaScript code reacts: it reads the file, sends it, moves the progress bar.

JavaScript also runs **outside** the browser, thanks to **Node.js**: a program that runs
JavaScript files on your computer or on a server. The Showcase Room uses both:

```
┌─────────────────────────────┐          ┌─────────────────────────────┐
│  Front end  (apps/web)      │  HTTP    │  Back end  (apps/api)       │
│  runs in the member's       │ ───────► │  runs in Node.js on the     │
│  browser: pages, buttons    │ ◄─────── │  server: database, files    │
└─────────────────────────────┘          └─────────────────────────────┘
```

## 2. TypeScript: JavaScript with types

TypeScript is JavaScript plus **types**: labels that say what kind of value something is.

```ts
// JavaScript: nothing says what `bytes` must be
function formatFileSize(bytes) { … }

// TypeScript: `bytes` must be a number, and the function gives back a string
function formatFileSize(bytes: number): string { … }
```

That's the real first line of `apps/web/src/ui/file-size.ts`. The `: number` and `: string` are
the types. With them, the editor stops you from calling `formatFileSize('big')`: it underlines
the mistake in red **before** you run anything.

Three facts to remember:

1. **All JavaScript is valid TypeScript.** TypeScript only adds things.
2. **Browsers and Node.js run JavaScript, not TypeScript.** Before the code runs, a tool removes
   the types. They exist only to help you while you write.
3. **The checker is called `tsc`** (TypeScript compiler). VS Code runs it constantly in the
   background: that's where the red underlines come from.

> Node.js 24, the version used here, can run a `.ts` file directly: it removes the types itself.
> You'll use that to run the playgrounds.

<details>
<summary><b>Question:</b> The browser receives the upload field's code. Does it contain <code>: number</code>?</summary>

No. The types are removed before the code reaches the browser. They help the developer, not the
browser. That's also why types can't protect you from bad data arriving **while the app runs**,
for example from the server: Module 11 (Zod) handles that.

</details>

## 3. The tools

You'll meet these names everywhere. You don't need to master them, just to know what each does.

| Tool         | What it does                                                               |
| ------------ | -------------------------------------------------------------------------- |
| **Node.js**  | Runs JavaScript (and, here, TypeScript) outside the browser                |
| **pnpm**     | Downloads the libraries the project uses, and runs its commands            |
| **Vite**     | Serves the front end while you develop, and reloads the page when you save |
| **Vitest**   | Runs the tests: code that checks other code. It checks your exercises      |
| **tsc**      | Checks the types                                                           |
| **ESLint**   | Points out suspicious code                                                 |
| **Prettier** | Formats the code: spaces, quotes, line breaks                              |

A **library** (or **package**) is code written by someone else that the project reuses. React
draws the pages, i18next translates them, Zod checks data. pnpm downloads them into the
`node_modules` folders. Never edit those folders: they're rebuilt by `pnpm install`.

### `package.json`: the ID card of a project

Open [`apps/web/package.json`](../../apps/web/package.json). It holds:

- `"name"`: the package's name, `@ft/web`
- `"scripts"`: named commands. `pnpm dev` runs the `dev` script, which runs `vite`
- `"dependencies"`: the libraries the front end needs to work
- `"devDependencies"`: the libraries needed only while developing: types, tests, tools

`pnpm-lock.yaml`, at the root, records the exact version of every library, so everyone on the
team gets the same ones.

## 4. The project's folders

The Showcase Room is a **monorepo**: one repository holding several packages.

```
Transcendence/
├── apps/
│   ├── web/        @ft/web     the front end: React, in the browser
│   └── api/        @ft/api     the back end: NestJS, in Node.js
├── packages/
│   └── shared/     @ft/shared  code both sides use
├── learn/          @ft/learn   this course
└── package.json                the commands for the whole project
```

`@ft/shared` is what keeps the two sides in agreement. For example, the largest file a member
may send is written once, in `packages/shared/src/content/files.ts`:

```ts
export const FILE_MAX_SIZE = 10 * 1024 * 1024;
```

The front end uses it to refuse a big file before sending it. The back end will use the same
value to refuse it on arrival. If someone changes it to 20 MB, both sides change together.

### How the front end starts

When a browser opens the site:

1. It loads `apps/web/index.html`, which contains `<script type="module" src="/src/main.tsx">`.
2. [`main.tsx`](../../apps/web/src/main.tsx) starts React and the **router**.
3. The router looks at the address (`/content/new`) and picks the page to show: here
   `AddContentPage`, which contains the `UploadField`.

`.tsx` files are TypeScript files that also contain HTML-looking tags, like `<UploadField />`.
That's React's JSX, covered in Module 12.

## 5. The commands you need

Run them in VS Code's terminal (**Ctrl+`**), from the `Transcendence` folder.

| Command                                               | What it does                                          |
| ----------------------------------------------------- | ----------------------------------------------------- |
| `node --version`                                      | Shows that Node.js works (you want 22 or more)        |
| `pnpm install`                                        | Downloads all the libraries. After each `git pull`    |
| `pnpm learn 00`                                       | Runs this module's exercise tests, again at each save |
| `node learn/01-values-and-variables/01_playground.ts` | Runs a file                                           |
| `cd apps/web && pnpm dev`                             | Starts the front end: open the address it shows       |

**`pnpm: command not found`?** See "No pnpm?" in
[getting-started.md](../../documentation/platform/getting-started.md).

## 6. Reading errors

Errors are not failures: they are the tools telling you exactly what's wrong. Learning to read
them is half of programming.

**In the editor.** A red wavy underline is a type error. Hover over it to read the message. All
of them are listed in the Problems panel: **Ctrl+Shift+M**. A typical one:

```
Type 'string' is not assignable to type 'number'.
```

Read it as: "you gave a string where a number was expected".

**In the tests.** A failing test shows what it expected and what it got:

```
FAIL  00-how-the-project-runs/00_exercises.test.ts > 1. projectName is "Showcase Room"
AssertionError: expected 'TODO' to be 'Showcase Room'

- Expected  "Showcase Room"
+ Received  "TODO"
```

`Expected` is the right answer, `Received` is what your code produced.

<details>
<summary><b>Question:</b> A test says <code>Expected 16, Received "16"</code>. What's the difference?</summary>

`16` is a number. `"16"` (with quotes) is a string of text that happens to contain the
characters 1 and 6. For a computer they're different things: you can't do arithmetic with
`"16"`. Module 01 explains why.

</details>

## Quiz: find your way in the project

Open the files to answer. Each answer is under its question.

<details>
<summary><b>1.</b> In <code>apps/web/package.json</code>, which library is used to translate the pages?</summary>

`i18next` (with `react-i18next`, which connects it to React). "i18n" is short for
"internationalization": i, 18 letters, n.

</details>

<details>
<summary><b>2.</b> Which command, run in <code>apps/web</code>, checks the types without running anything?</summary>

`pnpm typecheck`, which runs `tsc --noEmit -p tsconfig.json`. `--noEmit` means "check only,
don't produce JavaScript files".

</details>

<details>
<summary><b>3.</b> Which file is the very first TypeScript file the browser runs?</summary>

`apps/web/src/main.tsx`, named in `index.html`'s `<script>` tag.

</details>

<details>
<summary><b>4.</b> The file types a member can upload are written once for both sides. In which folder?</summary>

`packages/shared` (`src/content/files.ts`): the package both the front end and the back end use.

</details>

<details>
<summary><b>5.</b> Is <code>apps/api</code> code run by the member's browser?</summary>

No. The back end runs in Node.js on the server. The browser only talks to it over HTTP.

</details>

## Exercises

Open [`00_exercises.ts`](00_exercises.ts) next to this lesson, then in the terminal:

```bash
pnpm learn 00
```

Three tests are red. Follow the instructions in the file until all three are green.
