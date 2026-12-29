**English** · [Français](database.fr.md)

# Database

_Owner: Group A, Platform and data (Merve)_

PostgreSQL 18, accessed through Prisma 7.10. The tables and their rules come from [database_schema.md](../database_schema.md); this page explains how to use and change them. Why Prisma: [decision 0002](../decisions/0002-orm-prisma.md). Ids and dates: [decision 0003](../decisions/0003-ids-and-timestamps.md).

---

## Where things are

```
apps/api/
├─ prisma.config.ts            Prisma settings: schema, migrations, seed, database URL
├─ prisma/
│  ├─ schema.prisma            the tables, in Prisma's language
│  ├─ migrations/              one folder per change, applied in order
│  └─ seed.ts                  demo data
└─ src/
   ├─ common/env.ts            reads .env and builds the database URL
   ├─ common/prisma/           PrismaService, and the check that enums match @ft/shared
   └─ generated/prisma/        the generated client (not in git: `prisma generate` rebuilds it)
packages/shared/src/enums.ts   the database enums, for Zod and the web app
```

## Commands

Start the database first: make db (or make dev, which includes it). It also applies any migration not applied yet, including teammates' after a git pull.

| Command                                                         | Does                                                                                                                    |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `make seed`                                                     | Fill the database with demo data: Ada, Bao and Chloé, their rooms, contents, a friendship and a chat. Safe to run twice |
| `pnpm db studio`                                                | Browse and edit the tables in the browser                                                                               |
| `pnpm db migrate dev --name <what>`                             | Create a migration from your schema change and apply it                                                                 |
| `pnpm db generate`                                              | Rebuild the client after pulling someone's schema change                                                                |
| `pnpm db validate`                                              | Check `schema.prisma`                                                                                                   |
| `docker compose exec db psql -U transcendence -d transcendence` | Raw SQL access (use your `.env` values)                                                                                 |

`pnpm db …` is a shortcut for `pnpm --filter @ft/api exec prisma …`.

## The tables (schema A)

Not shown: `notes`, the table of the temporary example feature ([adding-a-feature.md](adding-a-feature.md)), with no link to the others.

The diagram is generated from `schema.prisma`. Each line between two tables is a foreign key: the crow's foot (`{`) is the "many" side, `|` means exactly one, `o` means optional.

```mermaid
erDiagram
  files |o--o{ users : "avatar_file_id"
  users ||--o{ oauth_accounts : "user_id"
  users ||--o{ sessions : "user_id"
  users ||--o| rooms : "owner_id"
  users ||--o{ contents : "owner_id"
  files |o--o{ contents : "file_id"
  contents ||--o{ content_tags : "content_id"
  users ||--o{ files : "owner_id"
  users ||--o{ friendships : "requester_id"
  users ||--o{ friendships : "addressee_id"
  users ||--o{ messages : "sender_id"
  users ||--o{ messages : "recipient_id"
  users {
    uuid id PK
    text email UK
    text password_hash
    text display_name
    text bio
    uuid avatar_file_id FK
    timestamptz created_at
    timestamptz last_seen_at
  }
  oauth_accounts {
    uuid id PK
    uuid user_id FK
    text provider
    text provider_user_id
    timestamptz created_at
  }
  sessions {
    uuid id PK
    text token_hash UK
    uuid user_id FK
    timestamptz expires_at
    timestamptz created_at
  }
  rooms {
    uuid id PK
    uuid owner_id FK, UK
    text slug UK
    text title
    room_visibility visibility
    text theme
    timestamptz created_at
  }
  contents {
    uuid id PK
    uuid owner_id FK
    content_type type
    text title
    text description
    text creator
    int year
    smallint rating
    uuid file_id FK
    text provider
    text external_id
    text source_url
    jsonb details
    int details_version
    timestamptz created_at
    timestamptz updated_at
  }
  content_tags {
    uuid content_id PK, FK
    text tag PK
    tag_source source
    real confidence
  }
  files {
    uuid id PK
    uuid owner_id FK
    text mime_type
    int size
    text storage_path
    text thumbnail_path
    text checksum
    timestamptz created_at
  }
  friendships {
    uuid id PK
    uuid requester_id FK
    uuid addressee_id FK
    friendship_status status
    timestamptz created_at
  }
  messages {
    uuid id PK
    uuid sender_id FK
    uuid recipient_id FK
    varchar body
    timestamptz created_at
    timestamptz read_at
  }
```

| Table                                 | Owner        | Holds                                            |
| ------------------------------------- | ------------ | ------------------------------------------------ |
| `users`, `oauth_accounts`, `sessions` | Benjamin (B) | Accounts, 42/Google logins, active sessions      |
| `rooms`                               | Benjamin (B) | One room per member, its slug and visibility     |
| `contents`, `content_tags`, `files`   | Samira (D)   | Shared items of the 7 types, their tags, uploads |
| `friendships`, `messages`             | Amandine (C) | Friends and requests, direct chat                |

The profile columns of `users` (`display_name`, `bio`, `avatar_file_id`) are the exception: they belong to Amandine (C), who owns Standard user management. Benjamin keeps the rest of the table: email, password and login data. Decided on Dec 11: `users` stays one table with two owners rather than being split. It keeps the ORM simple, with one `User` model, and the two parts are used at different moments: the account first, the profile after it.

Each group changes only its own tables (modules_and_workload.md §6.4). Merve reviews every migration.

**Conventions** (all tables): UUID v7 ids, `timestamptz` dates, snake_case names in SQL and camelCase in TypeScript (`owner_id` ↔ `ownerId`, through `@map`).

**Enums**: `ContentType`, `RoomVisibility`, `FriendshipStatus`, `TagSource`. They exist in `schema.prisma` and in `packages/shared/src/enums.ts`; the API build fails if the two differ.

**Rules in the database**, added by hand to the first migration because Prisma cannot express them:

- one friendship per pair of users, whatever the direction
- nobody befriends or messages themselves
- `rating` is between 1 and 5
- emails are stored in lower case

The API checks the same rules with Zod first, to give a clear error; the database is the last line of defence.

## Using the database in your module

Inject `PrismaService` in your service. It is global: no import of a module needed.

```ts
@Injectable()
export class RoomsService {
  constructor(private readonly prisma: PrismaService) {}

  findBySlug(slug: string) {
    return this.prisma.room.findUnique({
      where: { slug },
      include: { owner: { select: { id: true, displayName: true } } },
    });
  }
}
```

- **Choose the fields you return** with `select`. Never send `passwordHash` or `tokenHash` to the browser.
- **Several writes that belong together** go in `this.prisma.$transaction(async (tx) => { … })`: all succeed or none.
- **Dates** come back as `Date` objects: convert them with `.toISOString()` before sending (contracts.md).
- **Live updates**: announce a change only after the write has succeeded (contracts.md, Live updates).

## Changing the schema

1. Edit `apps/api/prisma/schema.prisma`, only your own tables.
2. Run `pnpm db migrate dev --name add_room_theme` (a short name that says what changes), then `pnpm db generate` so your code sees the new fields.
3. **Read the generated `migration.sql`.** Check that it does what you meant, and that it does not drop anything you did not intend.
4. If you changed an enum, change `packages/shared/src/enums.ts` too; `pnpm typecheck` tells you if they differ.
5. Commit `schema.prisma` and the new migration folder together, in the same commit.

**Rules:**

- **Never edit or delete a migration that is already on `main`.** Others have applied it. To change something, add a new migration.
- **A rule Prisma cannot express** (a check, a special index): run `pnpm db migrate dev --create-only --name <what>`, add your SQL at the end of the generated file, then run `pnpm db migrate dev` to apply it.
- **If `migrate dev` asks to reset the database**, it means your local database no longer matches the migrations (often after switching branches). On your machine it is safe to say yes: you lose only local data. Run `make seed` afterwards.
- **After pulling someone's schema change**, run `pnpm db migrate dev` to apply their migration, then `pnpm db generate` to rebuild the client.

## In Docker

When the `api` container starts, it runs `prisma migrate deploy` before the API: every migration not yet applied is applied, so `make` on a fresh machine creates all the tables. `migrate deploy` never creates migrations and never asks questions. A second start says "No pending migrations to apply".

The demo data is not loaded automatically: run `make seed` once the stack is up.

## Troubleshooting

| You see                                                                                   | Cause                                                  | Fix                      |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------ |
| `Database settings missing: set POSTGRES_USER…`                                           | No `.env`                                              | `cp .env.example .env`   |
| `Can't reach database server at localhost:5432`                                           | The database is not running                            | `make db`                |
| `The table public.users does not exist`                                                   | Migrations not applied to this database                | `pnpm db migrate dev`    |
| `Module '…/generated/prisma/client' not found`, or a type error on a field you just added | The client is out of date                              | `pnpm db generate`       |
| `Type 'true' is not assignable to type 'never'` in `enums.check.ts`                       | An enum differs between `schema.prisma` and `enums.ts` | Make both lists the same |
