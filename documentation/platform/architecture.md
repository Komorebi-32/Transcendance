**English** · [Français](architecture.fr.md)

# Architecture

_Owner: Group A, Platform and data (Merve)_

How the parts of Showcase Room work together. For each file and its role, see [base-overview.md](base-overview.md).

## The containers

`make` starts three containers. The proxy is the only door: the browser never talks to the API or the database directly.

```mermaid
flowchart LR
  browser["Browser<br/>React app"]
  subgraph docker["Docker network"]
    proxy["proxy<br/>nginx, HTTPS"]
    api["api<br/>NestJS"]
    db[("db<br/>PostgreSQL")]
    uploads[/"uploads volume<br/>files"/]
  end
  browser -- "HTTPS :8443" --> proxy
  proxy -- "/api, /socket.io" --> api
  api -- "Prisma" --> db
  api --> uploads
```

| Container | Role                                                                                                   |
| --------- | ------------------------------------------------------------------------------------------------------ |
| `proxy`   | Serves the built React app, handles HTTPS, and forwards `/api` and `/socket.io` to the API             |
| `api`     | All the logic: checks every request, applies the rules, saves the data. Applies migrations at start-up |
| `db`      | Stores everything except uploaded files, and refuses invalid data with its own rules                   |

They start in order, each one waiting until the previous one is healthy: `db`, then `api`, then `proxy`. The data lives in volumes, so replacing the containers doesn't delete it; only `make clean` does.

PostgreSQL also listens on this computer only (`127.0.0.1`), for `pnpm dev`.

## One request, from the click to the database

A member adds a book. This is the path of `POST /api/contents`. (Samira is building the page; the example page `/notes` already works this way.)

```mermaid
sequenceDiagram
  participant P as Page (React)
  participant N as proxy (nginx)
  participant C as Controller
  participant S as Service
  participant D as PostgreSQL
  P->>P: checks the form with the shared schema
  P->>N: POST /api/contents
  N->>C: forwards the request
  C->>C: checks the body with the same schema
  C->>S: create(content)
  S->>D: saves it with Prisma
  D-->>S: the saved row
  S-->>C: the content
  C-->>P: 201 and the content, as JSON
  P->>P: checks the answer with the shared schema
```

- **The page checks first** to answer fast, **the API checks again** because anyone can call it without our page. Both use the same schema, from `@ft/shared`.
- **The database has the last word:** for example, it refuses a rating of 9 even if the API had a bug.
- **Every error has the same shape** (`ApiError`), made in one place, the error filter. A 5xx is also written to the server log.

## The three packages

```mermaid
flowchart LR
  web["apps/web<br/>React"] --> shared["packages/shared<br/>types and Zod schemas"]
  api["apps/api<br/>NestJS"] --> shared
```

`apps/web` and `apps/api` never import each other. What both must agree on is in `@ft/shared`, so a change that breaks one side doesn't compile ([contracts.md](contracts.md)).

## How the modules talk to each other

In the API, each group has its own module and never edits the others. A module announces what happened, without knowing who listens:

```mermaid
flowchart LR
  content["ContentModule<br/>(Samira)"] -- "content.created" --> bus(["internal event bus"])
  bus --> social["SocialModule<br/>(Amandine)"]
  social -- "Socket.IO" --> browsers["Connected browsers"]
```

Only `SocialModule` talks to Socket.IO. **State on December 25, 2026:** contents announce `content.created` and the live connection works, but nothing forwards the event to the browsers yet.

## Security, in short

| Where    | What protects us                                                                                        |
| -------- | ------------------------------------------------------------------------------------------------------- |
| Proxy    | HTTPS only: plain HTTP is redirected. Requests over 11 MB are refused                                   |
| API      | Every input is checked with a schema. No SQL written by hand with members' text. Real file type checked |
| Answers  | An unexpected error shows nothing about the server's internals                                          |
| Database | Its own rules, and not reachable from the network                                                       |
| Secrets  | In `.env`, never in Git                                                                                 |

**Not there yet:** login. Until then, files and contents belong to the demo member Ada (search the code for `TEMPORARY`).

## Why these choices?

| Question                           | Short answer                                                            | Details                                               |
| ---------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------- |
| Why one repository for everything? | A shared type and the code that uses it change in the same pull request | [0001](../decisions/0001-monorepo-pnpm-typescript.md) |
| Why Prisma?                        | Typed database access, and migrations kept in Git                       | [0002](../decisions/0002-orm-prisma.md)               |
| Why UUIDs?                         | Ids that nobody can guess by counting                                   | [0003](../decisions/0003-ids-and-timestamps.md)       |
| Why no container for the web app?  | Once built, it's only files: nginx serves them                          | [0004](../decisions/0004-docker-stack.md)             |
| Why Socket.IO?                     | It reconnects by itself and can group members by room                   | [0005](../decisions/0005-Socket-IO.md)                |
