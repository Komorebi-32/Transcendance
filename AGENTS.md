# Instructions for AI coding assistants

These rules apply to every AI that writes code in this repo, whatever the model or tool.

**Before you write or change code, read [documentation/clean-code.md](documentation/clean-code.md) and follow it.** What follows is only its summary.

## The project

ft_transcendence, a 42 school team project. A pnpm monorepo in TypeScript:

- `apps/api`: NestJS, Prisma, PostgreSQL
- `apps/web`: React, React Router, Vite
- `packages/shared` (`@ft/shared`): Zod schemas and types used by both

## Code

- **Names** say what the thing is or does: whole English words, a verb for functions, yes/no for booleans.
- **One function, one goal**, as small as that goal allows. At most 40 lines (80 for a component), 3 parameters, 3 nested blocks, complexity 10. Return early.
- **Docstrings** in TSDoc (`/** … */`), only when the name and types don't tell the whole story. Never repeat the types.
- **Comments** say why, not what. No commented-out code.
- **Types**: no `any`, no `!`, no unexplained `as`. Data from outside is checked with a Zod schema.
- **Errors**: `ApiException` in the API, `ApiRequestError` in the web app. Never swallow an error.
- **UI text** goes through i18n, in English, French and Spanish. Styles use the tokens in `apps/web/src/ui/tokens.css`.
- **Tests** cover rules, permissions, validation and error cases. A bug fix comes with a test.

## Behaviour

1. Stay in scope. Report other problems instead of fixing them.
2. Read the neighbouring files first. Reuse what exists.
3. Ask before adding a dependency or changing a contract (shared types, API route, WebSocket event, shared table).
4. Never disable a lint rule, use `@ts-ignore`, or skip or weaken a test to make the checks pass.
5. Don't invent functions, options or packages: check that they exist.
6. Prefer the simple version. The team must be able to explain every line at evaluation.
7. Never put a secret in the code. A new variable goes into `.env.example`.

## Before you say it is done

```bash
pnpm format && pnpm lint && pnpm typecheck && pnpm build && pnpm test
```

Add no new lint warning. Report the real result, including what failed or was not run.

## Read when it applies

- New feature: [adding-a-feature.md](documentation/platform/adding-a-feature.md)
- Shared types, errors, API routes, events: [contracts.md](documentation/platform/contracts.md)
- Tables and migrations: [database.md](documentation/platform/database.md)
- UI text: [i18n.md](documentation/platform/i18n.md)
- UI components: [toolkit-building.md](documentation/toolkit-building.md)
- Branches, commits, pull requests: [CONTRIBUTING.md](CONTRIBUTING.md)
