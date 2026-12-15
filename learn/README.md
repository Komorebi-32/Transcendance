# Learn TypeScript with the Showcase Room

A course for someone who has never written JavaScript or TypeScript. Every example comes from
this project's own code, mostly from the upload field of branch `feat/6-upload-field`. By the
end, you can read and write the front-end code of the Showcase Room.

> This folder lives on the `learn/typescript` branch only. It is never merged into `main`.

## How each module works

Each module is a folder with the same files:

| File               | What it is for                                                      |
| ------------------ | ------------------------------------------------------------------- |
| `lesson.md`        | The lesson. Read it in VS Code's preview: **Ctrl+Shift+V**          |
| `playground.ts`    | From Module 01: examples you run and change freely: `node learn/<module>/playground.ts` |
| `exercises.ts`     | **Your work.** Small functions to complete                          |
| `exercises.test.ts`| Checks your work. Don't change it                                   |
| `solutions.ts`     | One possible answer to each exercise. Look only after trying        |

The loop, for each module:

1. Read `lesson.md`. Answer each **Question** in your head before you open its answer.
2. Run the playground, change a line, run it again.
3. Start the tests for the module and leave them running:

   ```bash
   pnpm learn 01        # the module's number
   ```

   Every exercise starts red. Each time you save `exercises.ts`, the tests run again.
   Turn them green one by one. Press `q` to stop.

4. Compare with `solutions.ts`. Different code can be just as right: if your tests pass, it works.
5. Tick the module below.

Stuck for more than 15 minutes? Open the exercise's **Hint**, then ask Claude: paste the
exercise and your code, and say what you expected.

## Modules

- [ ] [00. How the project runs](00-how-the-project-runs/lesson.md): the tools, the folders, reading errors
- [ ] [01. Values and variables](01-values-and-variables/lesson.md): strings, numbers, `const`, `let`, operators
- [ ] [02. Functions](02-functions/lesson.md): functions, arrows, `if`, loops, destructuring, `...`
- [ ] 03. Arrays and objects
- [ ] 04. `import` and `export`
- [ ] 05. TypeScript types: `interface`, `type`, optional fields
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

Modules 03 to 15 are written one at a time, adapted to how the previous ones went.
