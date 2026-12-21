**English** · [Français](clean-code.fr.md)

# Clean code

The rules for all the code of this repo, written by a person or by an AI. The goal: any member can read any file, change it safely and explain it at evaluation.

They apply to the code you add or change. Don't rewrite old code just to match them: do that in its own `refactor` pull request.

Rules marked **[lint]** are checked by `pnpm lint`. The others are checked in review.

## 1. Names

A name says what the thing is or does, so the reader doesn't have to open it.

| What | Form | Example |
|---|---|---|
| Variable, function | `camelCase` | `pageCount`, `formatFileSize` |
| Function | Starts with a verb | `readError`, `removeFile`, `toNote` |
| Boolean | Reads as yes or no | `isImage`, `canSee`, `sending` |
| List | Plural | `notes`, `rows` |
| Fixed constant | `UPPER_SNAKE_CASE` | `NOTE_MAX_LENGTH` |
| Type, class, component | `PascalCase` | `NotePage`, `NotesService`, `UploadField` |
| Component props | `<Component>Props` | `UploadFieldProps` |
| Zod schema and its type | `XxxSchema` and `Xxx` | `NoteSchema`, `Note` |
| React hook | `use` + what it gives | `useOnlineFriends` |
| Component file | `PascalCase.tsx` | `NotesPage.tsx` |
| Other file | `kebab-case.ts`, then its role | `file-size.ts`, `notes.service.ts`, `notes.data.ts` |

- **Whole words, in English**: `message`, not `msg`. Common short forms are fine: `id`, `url`, `props`, `ref`.
- **No single letters**, except `t` (translations), `a` and `b` in a sort, and `_` for an unused parameter.
- **No empty words**: `data`, `info`, `temp`, `handleStuff`. Say which data.
- **Units in the name** when the type doesn't show them: `timeoutMs`, `maxSizeBytes`.
- **No unexplained numbers or strings**: give them a named constant.
- **One word per idea**: if the code says `remove`, don't add `delete` and `destroy` for the same action.

## 2. Functions

**One function, one goal.** Make it as small as that goal allows.

Test: describe the function in one sentence. If you need "and", it probably has two goals.

- **One level of detail.** A function either coordinates steps or does one step.
- **Split when a part deserves its own name**, is used twice, or needs its own test. Don't split a clear function into pieces that only make sense together: the reader then has to jump around.
- **Return early.** Handle the refusals first, then the normal case, without nesting.
- **No boolean parameter that switches the behaviour**: write two functions.
- **No hidden effects.** A function named `getX` doesn't change anything. Keep calculations apart from what talks to the database, the network or the screen.

| Limit **[lint]** | Maximum |
|---|---|
| Lines per function, without blank lines and comments | 40 |
| Lines per component (`.tsx`) | 80 |
| Parameters | 3. Beyond that, pass one object |
| Nested blocks | 3 |
| Complexity (number of paths through the function) | 10 |

These are ceilings, not targets: most functions should be far below. They don't apply to tests, except nesting and complexity.

```ts
// ❌ Two goals, nested, and names that say nothing
async function handle(d: Note, f: boolean) {
  if (d) {
    if (d.text.length <= 280) {
      await save(d);
      if (f) await notify(d);
    }
  }
}

// ✅ One goal each; the caller chooses whether to notify
async function saveNote(note: Note): Promise<void> {
  if (note.text.length > NOTE_MAX_LENGTH) {
    throw new ApiException('validation_failed', 'Note too long');
  }
  await save(note);
}
```

## 3. React components

- A component **shows** things. Loading and sending go to the feature's `*.data.ts` file, reusable stateful logic to a `useXxx` hook, and calculations to plain functions.
- Split a component when a part of the page has its own name: `NoteForm`, `NoteList`.
- Don't store in state what you can calculate from props or other state.
- Use `useEffect` only to connect to something outside React (a socket, a timer, the DOM), and clean it up.
- UI text goes through [i18n](platform/i18n.md). Colours, spacing and fonts come from the tokens in `apps/web/src/ui/tokens.css`.

## 4. Docstrings

We use [TSDoc](https://tsdoc.org), the standard for TypeScript: a `/** … */` block just above the code. Editors show it on hover.

**Write one when the name and the types don't tell the whole story**: a rule, a side effect, a special case, a unit, an error the caller must handle. `getNote(id: Uuid): Promise<Note>` needs none.

The syntax, always in this order:

```ts
/**
 * One sentence: what it does, starting with a verb.
 *
 * Optional: why it exists, or what may surprise the caller.
 *
 * @param viewerId - Who is asking. Not always the owner of the file.
 * @returns `false` too when the room does not exist.
 * @throws {@link ApiException} `not_found` when the file does not exist.
 */
```

- If one sentence is enough, use one line: `/** Saves the file under a generated name and returns its id. */`
- Add a tag only when it says more than the signature. Never a line like `@param id - The id`.
- Never repeat the types: TypeScript already has them.
- Changed the code? Update its docstring in the same commit. A wrong docstring is worse than none.

## 5. Comments

- **Say why, not what.** If a comment explains what the code does, try a better name first.
- No commented-out code: Git keeps the history.
- Temporary code says when it goes away: `TEMPORARY until login exists: …`. If there is an issue, add its number.
- Comments and docstrings are in English.

## 6. Types

- No `any` **[lint]**. For a value you don't know, use `unknown`, then check it.
- No `!` to silence a possible `null` **[lint]**: handle the case.
- Avoid `as`, which turns off the check. If you have no other choice, a comment says why it is safe. `as const` is fine.
- Data from outside (request, form, URL, API response) is checked with a Zod schema.
- What the front and the back share lives in `@ft/shared`: the type comes from the schema (`z.infer`), never written a second time. See [contracts.md](platform/contracts.md).

## 7. Errors

- **API:** throw an `ApiException` with a code from the shared list, or the matching NestJS exception.
- **Web:** every failed call throws an `ApiRequestError`. Show `t(errorMessageKey(error))`, never `error.message`.
- **Never swallow an error.** A `catch` handles it or throws it again. If ignoring it is right, a comment says why.
- Catch only where you can do something useful. Otherwise let it go up: the API filter and the route error page handle it.
- Never put a password, a token or a personal detail in an error or a log.

## 8. Where code goes

- Follow the layers of [adding-a-feature.md](platform/adding-a-feature.md): the controller handles HTTP, the service holds the logic, the page shows the result.
- Code stays in its feature. It moves to a shared place (`apps/web/src/ui/`, `apps/api/src/common/`, `packages/shared/`) when a second feature needs it.
- **Search before you write**: the helper or component may exist.
- **No code "for later"**: no option, parameter or layer that nothing uses today.
- Two similar pieces of code can stay apart. Merge them when they must always change together.
- Delete unused code.

## 9. Tests

- Test what can break: business rules, permissions, validation, error cases. Don't test the framework.
- A bug fix comes with a test that fails without the fix.
- The name says the behaviour: `refuses a file over the size limit`, not `test upload 2`.
- One behaviour per test: prepare, act, check.
- Test the result, not the internal steps, so a refactor doesn't break the test.
- Files sit next to the code: `*.spec.ts` in the API, `*.test.ts` in the web app.

## 10. Rules for AI assistants

An AI follows all the rules above, and these:

1. **Stay in scope.** Do what was asked. Report other problems instead of fixing them.
2. **Read first.** Look at the neighbouring files, and reuse their patterns and helpers.
3. **Ask before** adding a dependency, changing a contract (shared types, API route, WebSocket event, shared table) or making a choice the request doesn't settle.
4. **Never cheat the checks**: no disabled lint rule, `@ts-ignore`, skipped test or weakened check to make them pass.
5. **Run the checks** (§11) and report the real result, including what failed or was not run.
6. **Invent nothing.** Check in the code or the docs that a function, an option or a package exists.
7. **Prefer the simple version.** A member must be able to explain every line at evaluation.

The person who commits the code is responsible for it, whoever wrote it.

## 11. Before you open a pull request

```bash
pnpm format && pnpm lint && pnpm typecheck && pnpm build && pnpm test
```

- [ ] No new lint warning in the files you changed
- [ ] Each function has one goal, and its name says it
- [ ] Docstrings where the signature is not enough, and still true
- [ ] No unused, commented-out or "for later" code
- [ ] You can explain every line

The limits of §2 and the `!` rule are warnings for now, because some older code exceeds them. Warnings don't fail CI. They become errors once that code is fixed.

Commits, branches and reviews: [CONTRIBUTING.md](../CONTRIBUTING.md).

## 12. How AI tools find these rules

| File | Role |
|---|---|
| `AGENTS.md` | The short version, read by many AI coding tools. **Edit the rules for AIs in that file and in this doc, nowhere else** |
| `CLAUDE.md` | Makes Claude Code load `AGENTS.md` |
| `.gemini/settings.json` | Makes Gemini CLI load `AGENTS.md` |
| `eslint.config.mjs` | Checks the measurable rules, whoever wrote the code |

Your tool reads another file? Make that file point to `AGENTS.md`, don't copy the rules. In a browser chat, which doesn't see the repo, paste `AGENTS.md` at the start.
