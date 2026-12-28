**English** · [Français](ci.fr.md)

# Automatic checks (CI)

_Owner: Group A, Platform and data (Merve)_

GitHub checks every pull request before it can reach `main`. The rules behind the checks are in [CONTRIBUTING.md](../../CONTRIBUTING.md) §7; this page says what each check does and what to do when it is red.

## The two checks

| Check                  | File                             | When it runs                                                           |
| ---------------------- | -------------------------------- | ---------------------------------------------------------------------- |
| `lint-typecheck-build` | `.github/workflows/ci.yml`       | A pull request is opened or gets new commits, and each merge to `main` |
| `pr-title`             | `.github/workflows/pr-title.yml` | The same, and when the title of the pull request changes               |

## When a check is red

Click the check, then the step with the red cross. Run the same command on your computer:

| Step                             | What it checks                                    | What to do                                                                                 |
| -------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `pnpm install --frozen-lockfile` | `pnpm-lock.yaml` matches the `package.json` files | Run `pnpm install` and commit `pnpm-lock.yaml`                                             |
| `pnpm format:check`              | The formatting                                    | Run `pnpm format` and commit                                                               |
| `pnpm lint`                      | Risky code and our clean code rules               | Fix the errors. Warnings don't block                                                       |
| `pnpm typecheck`                 | The types                                         | Start with the first error: the others often come from it                                  |
| `pnpm build`                     | The three packages build                          | Read the first error                                                                       |
| `pnpm test`                      | The tests of the API and the web app              | Run only yours while you fix: `pnpm --filter @ft/api test` or `pnpm --filter @ft/web test` |
| `pr-title`                       | The title follows CONTRIBUTING §3                 | Edit the title on GitHub: the check runs again by itself                                   |

**Before you push**, run them all at once:

```bash
pnpm format && pnpm lint && pnpm typecheck && pnpm build && pnpm test
```

**Green for you, red on GitHub?** Often a file you forgot to commit (`git status`), or packages that are not up to date (`pnpm install`).

## What the checks don't see

A green check doesn't mean that everything works. Try these yourself:

- **The Docker images:** CI doesn't build them. Run `make` when you change a Dockerfile, `docker-compose.yml` or nginx.
- **The real database:** the API tests use a fake one in memory. Try a new route or a migration with `make` and `make seed`.
- **The browser:** open your page in Chrome, and check that the console is empty.

## Changing the checks

The names `lint-typecheck-build` and `pr-title` are used in GitHub's settings (**Settings → Rules → Rulesets**). If you rename a job, pull requests wait forever for the old name. **State on December 25, 2026:** `pr-title` still has to be made required, by the repo owner.
