**English** · [Français](database_schema.fr.md)

# What is this doc

The database schema, in two versions: **schema A** for the required part of the project (mandatory part + the 14 core points), and **schema B** for the required part plus the 7 buffer modules and the forgotten password. The modules themselves are listed in [modules_and_workload.md](modules_and_workload.md).

last update 29th of December

# Database schema

Sources: the data model sketch in `ft_transcendence Architecture and Tech Stack Proposal-1.pdf` ("the proposal"), adjusted to our MVP scope, and the module plan in [modules_and_workload.md](modules_and_workload.md) §2.

Assumptions:
- **Fixed room, no placeable objects.** The room is an illustration with fixed hotspots. Users add contents but never position them.
- **PostgreSQL**, as in the proposal, with React + NestJS in TypeScript. The ORM is not chosen yet.
- **Schema B is schema A plus additions.** Nothing in schema A changes shape when a buffer module is added, so the buffer can be built module by module without reworking the core tables.

## 1. Changes to the proposal's schema

| Proposal table | Our status | Why |
|---|---|---|
| users, oauth_accounts, sessions | Keep (schema A) | Unchanged. |
| rooms | Keep, simplified (schema A) | One per user. Keep owner (unique), slug, title, visibility. Drop `version`: there are no layout saves to protect. |
| catalog_items | Drop | No furniture to place. The hotspots are fixed and defined in frontend config. |
| room_objects | Drop for now | No positions, rotation or scale. It can come back later as a table that points at `contents`, without changing `contents`. |
| contents | Keep, now central (schema A) | It is exactly what a visitor sees. Gets common columns plus per-type attributes (§6). |
| content_tags | Add (schema A) | Many-to-many tags, fed by users and by image recognition. |
| guestbook_entries | Drop | Not required by the subject or our notes, and it adds an endpoint, a UI and moderation rules. Chat, presence and live contents are enough for the real-time module. |
| files, friendships, messages | Keep (schema A) | Unchanged. |
| account_requests, notifications, user_totp, recovery_codes, moderation_actions | Add (schema B only) | Needed by the GDPR, notification, 2FA and content moderation buffer modules (§4). |
| password_resets | Add (schema B only) | Needed by the forgotten password ([decision 0006](decisions/0006-accounts-and-room-access.md)). |

A hotspot is a frontend config entry: `vinyl player → type "music"`, `bookshelf → type "book"`, and so on. Clicking it calls the API with a type filter (e.g. `GET /api/rooms/:slug/contents?type=book`). A room is therefore the owner's contents plus a visibility setting. Visibility is enforced on every contents and file request.

## 2. The two schemas at a glance

| | Schema A: required part | Schema B: required part + buffer |
|---|---|---|
| Modules covered | Mandatory part + the 14 core points | + the 7 buffer modules and the forgotten password |
| Tables | 9 | 15 (the 9 of schema A + 6 new) |
| New tables | - | `account_requests`, `notifications`, `user_totp`, `recovery_codes`, `password_resets`, `moderation_actions` |
| New columns on schema A tables | - | `users.locale`, `sessions.mfa_verified` |

Which module needs what:

| Module | Block | Tables and columns it relies on |
|---|---|---|
| Mandatory part (email + password auth, user management system) | Mandatory | users, sessions |
| Standard user management, User interaction | Core | users, files (avatar), friendships, messages |
| OAuth 2.0 | Core | oauth_accounts |
| Real-time features | Core | messages; presence stays in memory |
| File upload | Core | files |
| Advanced search | Core | contents, content_tags |
| Image recognition and tagging | Core | content_tags (`source = ai`) |
| GDPR compliance | Buffer | **account_requests** |
| Notification system | Buffer | **notifications** |
| Two-factor authentication | Buffer | **user_totp**, **recovery_codes**, **sessions.mfa_verified** |
| Forgotten password (not a module) | With the buffer | **password_resets** |
| Content moderation AI | Buffer | **moderation_actions** |
| Multiple languages | Buffer | **users.locale** (translations stay in frontend files) |
| PWA, Additional browsers | Buffer | Nothing: no database change |

## 3. Schema A: required part (mandatory part + 14 core points)

| Table | Key fields | Relations and rules |
|---|---|---|
| users | id, email (unique), password_hash (nullable), display_name, bio (nullable), avatar_file_id (nullable), created_at, last_seen_at (optional) | One room per user, created at sign-up. Email is unique, compared case-insensitively. `password_hash` is Argon2id or bcrypt, never returned by the API and never logged. It is null for accounts that only use OAuth. `display_name` is 1 to 50 characters (`DISPLAY_NAME_MAX_LENGTH` in `@ft/shared`), at sign-up and in the profile. A null `avatar_file_id` means the default avatar. `users` and `files` reference each other, so make the avatar FK nullable with `ON DELETE SET NULL` and add it after both tables exist. |
| oauth_accounts | id, user_id, provider, provider_user_id, created_at | Unique on (provider, provider_user_id). A member cannot link a 42 account to an existing email account: a first 42 login with an email that already has an account is refused ([decision 0006](decisions/0006-accounts-and-room-access.md)). Deleted with the user. |
| sessions | id, user_id, expires_at, created_at | `id` is a long random token (store only its hash). Deleted on logout. Checked on every request and on every WebSocket handshake. Expired rows are purged periodically. |
| rooms | id, owner_id (unique), slug (unique), title, visibility, theme (optional), created_at | `visibility` is public, friends only or private. The slug is the share URL. No `version` column. An account is needed to view any room: "public" means every member ([decision 0006](decisions/0006-accounts-and-room-access.md)). |
| contents | id, owner_id, type, title, description, creator, year, rating, file_id (nullable), provider, external_id, source_url, details (JSONB), details_version, created_at, updated_at | `type` is an enum (book, movie, music, meditation, photo, game, painting). `details` is validated against the schema for its `type` (§6). `rating` is 1-5. `file_id` must point to a file owned by the same user. Unique on (owner_id, provider, external_id) when `provider` is not null, so the same movie cannot be added twice. Visibility comes from the owner's room. |
| content_tags | content_id, tag, source, confidence (nullable) | Primary key (content_id, tag). `source` is user or ai. Tags are stored lowercase and trimmed. Deleted with the content. Index on `tag` for search. A user can remove an AI tag. |
| files | id, owner_id, mime_type, size, storage_path, thumbnail_path, checksum, created_at | Type and size are validated on both sides. Stored outside the web root and served only by the backend after an access check that follows the visibility of the room showing it. The file on disk is deleted with its row. Referenced by `contents.file_id` and `users.avatar_file_id`. |
| friendships | id, requester_id, addressee_id, status, created_at | Unique on the unordered pair, so A→B and B→A cannot both exist (e.g. a unique index on the least and greatest of the two ids). `status` is pending or accepted. requester ≠ addressee (check constraint). Accepting runs in a transaction. Either side can remove a friendship, and a pending request can be cancelled or declined by deleting the row. |
| messages | id, sender_id, recipient_id, body, created_at, read_at (nullable) | Direct chat between two users. sender ≠ recipient. Body length is limited. Saved first, then broadcast over the WebSocket. Index on (sender_id, recipient_id, created_at) for history. |

Not stored in the database:
- **Presence and online status** live in memory in the WebSocket hub. `last_seen_at` is optional if you want a "last seen" display.
- **Hotspots** are frontend configuration.
- **Translations** stay in frontend files.

```mermaid
erDiagram
    users ||--o{ oauth_accounts : has
    users ||--o{ sessions : has
    users ||--|| rooms : owns
    users ||--o{ contents : owns
    users ||--o{ files : uploads
    files |o--o{ contents : "attached to"
    contents ||--o{ content_tags : "tagged with"
    users ||--o{ friendships : requests
    users ||--o{ friendships : receives
    users ||--o{ messages : sends
    users ||--o{ messages : receives
```

## 4. Schema B: required part + buffer modules

Schema B keeps every table of schema A unchanged and adds the following.

### 4.1 New tables

| Table | Module | Key fields | Relations and rules |
|---|---|---|---|
| account_requests | GDPR | id, user_id, kind, token_hash, created_at, expires_at, confirmed_at (nullable) | `kind` is export or deletion. The token is single-use, stored hashed, sent by email and valid for a short time. An export or a deletion runs only after confirmation. A deletion removes the user's rows in every table and their files on disk. What happens to their messages in the other person's history (delete or anonymise) is decided with this module. |
| notifications | Notification system | id, recipient_id, actor_id (nullable), type, payload (JSONB), created_at, read_at (nullable) | One row per recipient. `type` is an enum (friend request, friend accepted, new message, content created, updated or deleted, moderation warning...). `payload` holds what the notification displays and links to (e.g. the content id and title), so it still makes sense after the item is deleted. Created in the same transaction as the action that causes it, then pushed over the WebSocket. Index on (recipient_id, read_at, created_at) for the unread list. Deleted with the recipient; `actor_id` is set to null if the actor's account is deleted. |
| user_totp | 2FA | user_id (primary key), secret_encrypted, enabled_at (nullable), last_used_step (nullable), created_at | At most one per user. The TOTP secret is encrypted with a key from `.env`, never stored in plain text and never returned after setup. `enabled_at` is set only once the user has confirmed a first code, so an unfinished setup does not lock them out. `last_used_step` rejects a code that was already used in the same 30-second window. Deleted with the user, or when they turn off 2FA. |
| recovery_codes | 2FA | id, user_id, code_hash, created_at, used_at (nullable) | Several per user, created when 2FA is turned on and shown once. Only their hash is stored. Each code works once, in place of the code from the app. `user_id` points to `user_totp`, so the codes are deleted with it. |
| password_resets | Forgotten password | id, user_id, token_hash, created_at, expires_at, used_at (nullable) | The token is single-use, stored hashed, sent by email and valid for a short time. The answer is the same whether the email has an account or not. Changing the password with the link logs the member out on every device, so someone who stole the account is out too. A member who logs in with 42 has no password: the email tells them to log in with 42, with no link. Owned by group B, like the other login tables. Deleted with the user. |
| moderation_actions | Content moderation AI | id, user_id, target_kind, content_id (nullable), action, reason, score (nullable), created_at | One row per automatic decision: the log behind "auto moderation, auto deletion, auto warning". `target_kind` is message, profile or content. `content_id` is set only when the text of an existing content is edited. `action` is rejected or warned. `reason` is the category returned by the model (e.g. violence, hate, harassment). A refused text is not stored. When the notification module exists, each warning also creates a notification for the author. |

### 4.2 New columns on schema A tables

| Column | Module | Rules |
|---|---|---|
| users.locale (nullable) | Multiple languages | The member's preferred language (e.g. `fr`, `en`, `es`), used by the UI and by emails such as the GDPR confirmations. Null means "use the browser language". |
| sessions.mfa_verified | 2FA | False after the password step for a user with 2FA enabled. Until it is true, the session can only call the "verify code" endpoint, with a code from the app or a recovery code. Always true for users without 2FA. |

No status column is needed: chat messages, profile texts and content texts are checked before being saved, and refused if flagged (logged in `moderation_actions`). Images are not checked (decided Dec 11).

### 4.3 Diagram

```mermaid
erDiagram
    users ||--o{ oauth_accounts : has
    users ||--o{ sessions : has
    users ||--|| rooms : owns
    users ||--o{ contents : owns
    users ||--o{ files : uploads
    files |o--o{ contents : "attached to"
    contents ||--o{ content_tags : "tagged with"
    users ||--o{ friendships : requests
    users ||--o{ friendships : receives
    users ||--o{ messages : sends
    users ||--o{ messages : receives
    users ||--o{ account_requests : "makes (GDPR)"
    users ||--o{ notifications : "receives (notifications)"
    users |o--o{ notifications : "triggers (notifications)"
    users ||--o| user_totp : "secures with (2FA)"
    user_totp ||--o{ recovery_codes : "has (2FA)"
    users ||--o{ password_resets : "makes (forgotten password)"
    users ||--o{ moderation_actions : "is subject of (moderation)"
    contents |o--o{ moderation_actions : "concerns (moderation)"
```

Data types (uuid or serial ids, timestamp types, enums) are not set here. Fix them once the ORM is chosen, since the README requires key fields **and** data types.

## 5. One unified `contents` table

One table, not one per type. All types share ownership, visibility, tags, search and the detail panel, and a single table means one real foreign key target and no `UNION` queries.

## 6. Type-specific attributes (pages for books, medium for paintings)

| Option | How | Verdict |
|---|---|---|
| **A. JSONB column validated per type (recommended)** | A `details` JSONB column holds the type-specific attributes. The app validates it with a schema chosen by `type`. | Flexible, one table, easy to explain. The DB does not enforce the shape, so validation in code is mandatory. |
| B. Sparse nullable columns | `pages`, `medium`, `camera`, ... all on `contents`, `NULL` when not applicable. | Fine for 2-3 attributes. With 7 types the table becomes wide and mostly `NULL`, and it is unclear which columns belong to which type. |
| C. Base table + 1:1 detail tables | `contents` plus `book_details`, `painting_details`, ... | Strictest (typed columns, DB constraints). More tables, joins and migrations for each new type. Switch to this only if constraints in the DB become important. |
| D. Entity-attribute-value | A table of (content, attribute name, value) rows. | Avoid. Queries and validation are painful and it is hard to explain at evaluation. |

**Rule of thumb for what goes where:**
- **Real column** if the attribute applies to most types, or is used to sort, filter or search across all contents. That gives `title`, `description`, `creator` (author, director, artist, photographer, developer), `year`, and the owner's own `rating` (1-5).
- **Tags table** for anything list-like and shared, such as genres and themes. This is also where image recognition writes its labels.
- **`details` JSONB** for the rest, i.e. attributes that only make sense for one or two types.

Suggested attributes per type:

| Type | Shared columns | `details` (type-specific) |
|---|---|---|
| book | title, creator (author), year, rating | pages, isbn, publisher, language |
| movie | title, creator (director), year, rating | runtime_min, language |
| music | title, creator (artist), year, rating | album, duration_sec, kind (track / album / playlist), platform |
| meditation | title, creator (teacher or source), rating | duration_min, technique |
| photo | title, creator (photographer), year, rating | camera, location, taken_at |
| game | title, creator (developer), year, rating | platform, hours_played |
| painting / drawing | title, creator (artist), year, rating | medium, width_cm, height_cm |

External providers fit the same shape: the media integration stores `provider` and `external_id` in their own columns and normalizes the fetched metadata into the shared columns and `details`.

**Validate with a discriminated union**, so each type has its own allowed attributes (this example uses Zod; check the current docs for the exact API):

```ts
const common = {
  title: z.string().min(1).max(120),
  description: z.string().max(2000).optional(),
  creator: z.string().max(120).optional(),
  year: z.number().int().min(0).max(2100).optional(),
  rating: z.number().int().min(1).max(5).optional(),
};

const book = z.object({
  ...common,
  type: z.literal('book'),
  details: z.object({
    pages: z.number().int().positive().optional(),
    isbn: z.string().optional(),
    publisher: z.string().optional(),
  }).strict(),
});

const painting = z.object({
  ...common,
  type: z.literal('painting'),
  details: z.object({
    medium: z.string().max(60).optional(),
    width_cm: z.number().positive().optional(),
    height_cm: z.number().positive().optional(),
  }).strict(),
});

export const contentInput = z.discriminatedUnion('type', [book, painting /* , movie, ... */]);
```

- **Share the schemas between frontend and backend** in one TypeScript package. This gives the "validation on both sides" requirement from the subject, with one source of truth. `.strict()` rejects unknown keys, so the JSON cannot become a junk drawer.
- **Drive the forms from the same definitions.** A small per-type field config (label, input kind, validation) can generate the "add content" form and the detail panel. Adding an attribute then touches one place.
- **Index on demand.** If search or filters start using a JSON field (e.g. `medium`), PostgreSQL can index it (`details->>'medium'`). If it turns out to be needed everywhere, promote it to a real column.
- **README.** Document `contents` and this per-type attribute table in the Database Schema section, so an evaluator sees a clear schema even though part of it lives in JSON.
