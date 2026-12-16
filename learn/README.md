# Learn TypeScript with the Showcase Room

A course for someone who has never written JavaScript or TypeScript. Every example comes from
this project's own code, mostly from the upload field of branch `feat/6-upload-field`. By the
end, you can read and write the front-end code of the Showcase Room.

> This folder lives on the `learn/typescript` branch only. It is never merged into `main`.

## How each module works

Each module is a folder named after its number, `NN-…`, and its files start with the same
number, so you always know which module an open tab belongs to:

| File                   | What it is for                                                                      |
| ---------------------- | ----------------------------------------------------------------------------------- |
| `NN_lesson.md`         | The lesson. Read it in VS Code's preview: **Ctrl+Shift+V**                          |
| `NN_playground.ts`     | From Module 01: examples you run and change freely: `node learn/<folder>/NN_playground.ts` |
| `NN_exercises.ts`      | **Your work.** Small functions to complete                                          |
| `NN_exercises.test.ts` | Checks your work by running it. Don't change it                                     |
| `NN_exercises.test-d.ts` | From Module 05: checks your **types** with the type checker. Don't change it      |
| `NN_solutions.ts`      | One possible answer to each exercise. Look only after trying                        |

Some modules have a few more files, which their exercises explain.

The loop, for each module:

1. Read `NN_lesson.md`. Answer each **Question** in your head before you open its answer.
2. Run the playground, change a line, run it again.
3. Start the tests for the module and leave them running:

   ```bash
   pnpm learn 01        # the module's number
   ```

   Every exercise starts red. Each time you save `NN_exercises.ts`, the tests run again.
   Turn them green one by one. Press `q` to stop.

4. Compare with `NN_solutions.ts`. Different code can be just as right: if your tests pass, it works.
5. Tick the module below.

Stuck for more than 15 minutes? Open the exercise's **Hint**, then ask Claude: paste the
exercise and your code, and say what you expected.

## Modules

- [ ] [00. How the project runs](00-how-the-project-runs/00_lesson.md): the tools, the folders, reading errors
- [ ] [01. Values and variables](01-values-and-variables/01_lesson.md): strings, numbers, `const`, `let`, operators
- [ ] [02. Functions](02-functions/02_lesson.md): functions, arrows, `if`, loops, destructuring, `...`
- [ ] [03. Arrays and objects](03-arrays-and-objects/03_lesson.md): lists, `map`/`filter`, objects, dictionaries, JSON
- [ ] [04. `import` and `export`](04-import-and-export/04_lesson.md): modules, paths, packages, `import type`
- [ ] [05. TypeScript types](05-typescript-types/05_lesson.md): `interface`, `type`, `?`, `readonly`, `unknown`
- [ ] 06. Unions and narrowing
- [ ] 07. Generics
- [ ] 08. Classes and errors
- [ ] 09. Asynchronous code: `async`, `await`, promises
- [ ] 10. The DOM and the browser
- [ ] 11. Zod: checking data at runtime
- [ ] 12. React with TypeScript
- [ ] 13. How the project fits together: routes, translations, the API client
- [ ] 14. Tests with Vitest
- [ ] 15. Final project: rebuild the upload test page

Modules 06 to 15 are written one at a time, adapted to how the previous ones went.
