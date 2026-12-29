**English** · [Français](contracts.fr.md)

# Contracts between groups

_Owner: Group A, Platform and data (Merve)_

A contract is a place where one group's code meets another's: a shared type, an API route, a WebSocket event, a shared table. Each one has an owner, who writes it, and users, who rely on it. Agree before changing one ([Changing a contract](#changing-a-contract)).

| Group | Area                      | Who      |
| ----- | ------------------------- | -------- |
| A     | Platform and data         | Merve    |
| B     | Identity, UI kit and room | Benjamin |
| C     | Social and docs           | Amandine |
| D     | Content                   | Samira   |

---

## The shared package: `@ft/shared`

Types and Zod schemas used by both the API and the web app live in `packages/shared/src/`. Import them from `@ft/shared` in either app:

```ts
import { ApiErrorSchema, PageQuerySchema, type Uuid } from '@ft/shared';
```

After changing a shared file, rebuild it with `pnpm --filter @ft/shared build`. `pnpm dev` rebuilds it on every save.

| File                              | Contains                                                                                                                      | Owner                                        | Used by                         |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------- |
| `errors.ts`                       | Error codes, HTTP status per code, the `ApiError` shape                                                                       | Merve                                        | Everyone                        |
| `common.ts`                       | `Uuid`, `IsoDateTime`, `SortOrder`, pagination query and result                                                               | Merve                                        | Everyone                        |
| `ws-events.ts`                    | Socket.IO event maps and the `Ack` reply type                                                                                 | Amandine (pattern by Merve)                  | Benjamin, Samira                |
| `health.ts`                       | `GET /api/health` response                                                                                                    | Merve                                        | Docker, CI                      |
| `notes.ts` _(example, temporary)_ | The example feature of [adding-a-feature.md](adding-a-feature.md): `Note`, `CreateNote`, `NotePage`. Removed with the example | Merve                                        | Nobody: not part of the product |
| `enums.ts` _(Day 4)_              | `ContentType`, `RoomVisibility`, `FriendshipStatus`… mirrored from the database                                               | Merve creates it, each group owns its values | Everyone                        |
| `content/*.ts` _(to come)_        | One Zod schema per content type (`details`)                                                                                   | Samira                                       | Benjamin, Amandine              |
| `social/profiles.ts`              | The public profile of a member: `Profile`, `BIO_MAX_LENGTH`                                                                   | Merve                                        | Everyone                        |
| `auth.ts` _(to come)_             | The logged-in user on a request                                                                                               | Benjamin                                     | Amandine, Samira                |

Naming in every file: a Zod schema `XxxSchema` and its type `Xxx = z.infer<typeof XxxSchema>`.

---

## Errors

Every error from the API, REST or WebSocket, has this shape:

```json
{
  "statusCode": 400,
  "code": "validation_failed",
  "message": "Request body is invalid",
  "details": [{ "path": "email", "message": "Invalid email address" }]
}
```

| Field        | Meaning                                                                                            |
| ------------ | -------------------------------------------------------------------------------------------------- |
| `statusCode` | The HTTP status                                                                                    |
| `code`       | One of the codes below. The web app shows `t('errors:<code>')` ([i18n.md](i18n.md#error-messages)) |
| `message`    | English, for developers and logs. **Never shown to users as is**                                   |
| `details`    | Validation errors only: one entry per invalid field, for forms                                     |

| Code                     | Status | When                                                        |
| ------------------------ | ------ | ----------------------------------------------------------- |
| `validation_failed`      | 400    | Input does not match the schema                             |
| `unauthenticated`        | 401    | Not logged in                                               |
| `forbidden`              | 403    | Logged in, but not allowed                                  |
| `not_found`              | 404    | The thing does not exist                                    |
| `conflict`               | 409    | E.g. email already used                                     |
| `payload_too_large`      | 413    | Upload too big                                              |
| `unsupported_media_type` | 415    | Wrong file type                                             |
| `rate_limited`           | 429    | Too many requests                                           |
| `internal`               | 500    | Anything unexpected; the real error stays in the server log |

**In the API:** throw NestJS's built-in exceptions (`NotFoundException`, `ConflictException`, `ForbiddenException`…). The global exception filter (`apps/api/src/common/errors/`) turns every exception into this shape and picks the code that goes with the status. When the code itself matters, throw `new ApiException('conflict', 'Email already used')`. Never build error responses by hand. An unexpected error becomes a 500 `internal`: its details go to the server log only, never to the client.

**Validating a request:** put your Zod schema in `@ft/shared`, then plug it into the route with `ZodValidationPipe` (`apps/api/src/common/validation/`):

```ts
@Post()
create(@Body(new ZodValidationPipe(CreateContentSchema)) input: CreateContent) { … }

@Get()
list(@Query(new ZodValidationPipe(PageQuerySchema)) query: PageQuery) { … }

@Get(':id')
findOne(@Param('id', new ZodValidationPipe(UuidSchema)) id: Uuid) { … }
```

Your handler receives the parsed value: defaults applied, query text turned into numbers. Invalid input becomes a 400 `validation_failed` error with one `details` entry per invalid field, which the web app shows next to the form fields.

**In the web app:** check failed responses with `ApiErrorSchema`, show `t('errors.' + error.code)`, and show each `details` entry next to its form field.

**Need a new code?** Add it to `ErrorCodeSchema` **and** `ERROR_STATUS` in `errors.ts` (the build fails if one is missing), plus its message in `errors.json` in the 3 languages (`pnpm test` fails if one is missing). Adding a code breaks nobody, so a small pull request is enough.

---

## Ids, dates and pagination

- **Ids** are UUIDs, typed `Uuid` (a plain string). Validate ids that come from outside, such as route parameters, with `UuidSchema`. See [decision 0003](../decisions/0003-ids-and-timestamps.md).
- **Dates** travel as ISO 8601 strings in UTC (`2026-12-03T12:00:00.000Z`), typed `IsoDateTime`. Never send `Date` objects: convert at the edges.
- **Lists** are paginated by page number. Read the query with `PageQuerySchema`: it turns `?page=2&pageSize=20` into numbers, applies the defaults (page 1, 20 items) and caps `pageSize` at 100. Return a `Paginated<T>`:

```json
{ "items": [], "page": 2, "pageSize": 20, "total": 57 }
```

The web app computes the number of pages from `total`. Describe the response with `paginatedSchema(YourItemSchema)`. A feed that changes all the time, such as chat history, may use its own cursor instead.

## The web app: pages and API calls

**Pages.** Each group adds its pages to its own `apps/web/src/features/<area>/routes.tsx`. `apps/web/src/app/router.tsx` includes the four lists inside the shared layout (the page, then the footer), so nobody edits it to add a page.

```tsx
// apps/web/src/features/social/routes.tsx
export const socialRoutes: RouteObject[] = [{ path: 'privacy', element: <PrivacyPage /> }];
```

Paths already taken: `/` (a temporary home page, until Benjamin's welcome page replaces it), `/privacy` and `/terms` (linked from the footer of every page: Amandine's legal pages use them). Any unknown path shows the not-found page.

**API calls.** Use `api` from `apps/web/src/app/api/client.ts`, never `fetch` directly. Give it the shared schema of the response: the data is checked before the page uses it.

```tsx
export function roomLoader({ params, request }: LoaderFunctionArgs) {
  return api.get(`/rooms/${params.id}`, RoomSchema, { signal: request.signal });
}
```

- `api.get(path, schema)`, `api.post(path, body, schema?)`, and the same for `patch`, `put` and `delete`. The path has no `/api` prefix. A `FormData` body is sent as is.
- A file with a progress bar: `api.upload(path, form, schema, { signal, onProgress })`, where `onProgress` gets 0 to 1 (`method: 'PUT'` to replace a file). Errors and the schema check work as for the other methods. Through the proxy, a request body can be up to 11 MB.
- Load a page's data in its route's `loader`. If the call fails, the error page shows the translated message inside the layout. Passing `request.signal` cancels the call when the member leaves the page.
- Every failure throws an `ApiRequestError`, with the fields of the [error format](#errors): `statusCode`, `code`, `message`, `details`. Show `t(errorMessageKey(error))`, with `'errors'` listed in `useTranslation`. For `validation_failed`, show each `details` message next to its field.
- The web app adds one code of its own: `network`, when the browser never reached the API (`statusCode` 0). An error body that is not an `ApiError`, such as a proxy error page, becomes `internal`.

---

## WebSocket events (Socket.IO)

All events are listed in `ws-events.ts`, in two maps: `ServerToClientEvents` and `ClientToServerEvents`. Socket.IO checks every `emit` and `on` against them, so a wrong event name or payload does not compile.

**Naming:** `<area>.<name>`, lower case.

- Server → client: what happened, in the past tense: `content.created`, `friend.online`
- Client → server: what to do, as a verb: `chat.send`, `room.join`

**Adding an event:** add one line to the right map, with a shared type for the payload:

```ts
export interface ServerToClientEvents {
  'app.error': (error: ApiError) => void;
  'content.created': (event: ContentCreatedEvent) => void;
}
```

**Asking for a reply:** a client event that needs an answer takes an `ack` callback, which receives an `Ack<T>`: either `{ ok: true, data }` or `{ ok: false, error }`, with the same `ApiError` as REST.

```ts
socket.emit('chat.send', input, (reply) => {
  if (reply.ok) showMessage(reply.data);
  else showError(reply.error.code);
});
```

The server validates every client payload with its Zod schema before using it.

### Live updates: who sends what

**Only Amandine's module (group C) talks to Socket.IO.** Nobody else emits WebSocket events. The other groups announce their changes inside the API, and Amandine's module sends them live to the people allowed to see them and turns them into notifications. Content owns the items; Social only broadcasts them (overview slides 15 and 18). Room visibility (public, friends only, private) is therefore checked in one place.

For example, when someone uploads a photo:

1. **Samira's upload service announces the change** on the API's internal event bus, once the photo is saved:

   ```ts
   this.events.emit('content.created', { content, roomId, ownerId }); // events: AppEventsService
   ```

2. **Amandine's module listens** with `@OnAppEvent`. It checks who may see the room, sends the public part of the event to those people over Socket.IO, and creates the notification:

   ```ts
   @OnAppEvent('content.created')
   handleContentCreated(event: AppEvents['content.created']) { … }
   ```

**Two kinds of events, two maps:**

|            | Internal events                                                                          | WebSocket events                                                               |
| ---------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Between    | The groups' modules, inside the API                                                      | The API and the browsers                                                       |
| Defined in | `AppEvents` in `apps/api/src/common/events/app-events.ts` (owner: Merve)                 | `ServerToClientEvents` in `packages/shared/src/ws-events.ts` (owner: Amandine) |
| Payload    | What the server needs: the item, plus routing information such as the room and its owner | Only what the browsers may see                                                 |
| Sent by    | Any group's service, through `AppEventsService`                                          | Amandine's module only                                                         |

Both usually use the same name (`content.created`), so an event is easy to follow from one side to the other.

**Rules:**

- **Emit only after the save has succeeded.** An event sent before the database write is confirmed could show people something that then fails to save.
- **Emit only through `AppEventsService`, listen only with `@OnAppEvent`.** Both accept only the names listed in `AppEvents`, and check the payload against its type, so a misspelled event or a wrong payload does not compile. NestJS's plain `EventEmitter2` and `@OnEvent` accept any string: a typo would compile, run, and reach no listener, silently.
- **A listener that fails does not break the sender.** If a handler throws, the error is logged and stops there: Samira's upload still answers normally. So each listener deals with its own errors: the sender never hears about them.

Samira's module never imports Amandine's code, and Amandine's never imports Samira's, so both are written in parallel. Until Amandine's listener exists, the event simply has no listener: nothing breaks. Profile changes work the same way.

**To add a live update:**

1. Add the internal event and its payload to `AppEvents` (a small pull request, Merve reviews).
2. Propose the WebSocket event and its public payload to Amandine, who adds it to `ws-events.ts`.
3. Emit the internal event from your service.

The event bus is global: inject `AppEventsService` in any service without importing its module. `OnAppEvent` comes from `common/events/app-events.service.ts`, and the `AppEvents` type from `common/events/app-events.ts`.

---

## Environment variables

The API reads its environment once, at startup, and checks it with a Zod schema in `apps/api/src/common/config/app-config.ts`. If a variable is wrong, the API refuses to start and lists each problem:

```text
Error: Invalid environment variables:
  - API_PORT: Too big: expected number to be <=65535
```

Modules never read `process.env` themselves. They inject the checked config:

```ts
constructor(@Inject(APP_CONFIG) private readonly config: AppConfig) {}
```

The variables the API reads today:

| Variable                                            | Default          | What for                                                         |
| --------------------------------------------------- | ---------------- | ---------------------------------------------------------------- |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | none, required   | With `pnpm dev`, the API builds its database URL from them       |
| `DB_PORT`                                           | `5432`           | With `pnpm dev`, the port where `make db` publishes the database |
| `DATABASE_URL`                                      | built from above | Set by `docker-compose.yml` in Docker; never in `.env`           |
| `API_PORT`                                          | `3000`           | With `pnpm dev` only: in Docker the proxy expects `3000`         |
| `NODE_ENV`                                          | `development`    | The mode the API runs in                                         |

The other variables in `.env.example` (`HTTPS_PORT`, `HTTP_PORT`) are for Docker Compose, not the API.

**To add a variable** (for example Samira's upload size limit):

1. Add it to `EnvSchema`, with its type and, if it has one, its default.
2. Add it to the `AppConfig` interface and to the object `loadConfig` returns.
3. Add it to `.env.example` under a comment naming your group. If it has a default, leave the line commented out.
4. If the API needs it in Docker too, add it to the `api` service in `docker-compose.yml` (ask Merve).

---

## Other contracts

| Contract                                                               | Where                                                                                                                                                        | Owner                                                | Used by                                                                                      |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Routes through the proxy: `/` web, `/api` REST, `/socket.io` WebSocket | `infra/proxy/default.conf.template`                                                                                                                          | Merve                                                | Everyone                                                                                     |
| Services, ports, volumes                                               | `docker-compose.yml`                                                                                                                                         | Merve                                                | Everyone; the uploads volume (/app/uploads, set as UPLOAD_DIR) holds Samira's uploaded files |
| Environment variables                                                  | `.env.example` and `EnvSchema` ([Environment variables](#environment-variables))                                                                             | Each group for its own                               | Everyone                                                                                     |
| Database schema _(Day 4)_                                              | Prisma schema; each group changes only its own tables, through migrations                                                                                    | Merve reviews                                        | Everyone                                                                                     |
| Page URLs                                                              | Each group's `apps/web/src/features/<area>/routes.tsx`; the footer links to `/privacy` and `/terms` ([The web app](#the-web-app-pages-and-api-calls))        | Each group for its own pages                         | Everyone                                                                                     |
| Translations                                                           | `apps/web/src/i18n/locales/<language>/<namespace>.json`, one namespace per group ([i18n.md](i18n.md))                                                        | Each group for its own; `common` and `errors`: Merve | Everyone                                                                                     | —   |
| The logged-in user on a request                                        | Auth guard                                                                                                                                                   | Benjamin                                             | Amandine, Samira                                                                             |
| Internal events between modules                                        | `AppEvents` in `apps/api/src/common/events/app-events.ts`                                                                                                    | Merve                                                | Everyone                                                                                     |
| A live update and a notification for each create, update and delete    | Each group announces its changes through `AppEventsService`; only Amandine's module sends them over Socket.IO ([Live updates](#live-updates-who-sends-what)) | Amandine                                             | Everyone                                                                                     |

Overview slide 18 and [modules_and_workload.md](../modules_and_workload.md) §6.3 list the same contracts from the team's point of view.

---

## Changing a contract

- **Adding** something that nobody uses yet (an error code, an optional field, a new event) breaks no one: a normal pull request, with the owner as reviewer.
- **Changing or removing** something others use is a breaking change. Agree first: open a **Contract change** issue, and each group that uses it ticks its box. Then the pull request uses `!` in its title and a `BREAKING CHANGE:` footer (CONTRIBUTING §3.2), and you tell the group directly.

---

## Documenting your own contracts

This file holds the overview, the rules, and the platform contracts (errors, ids, pagination, internal events). Each group documents the contracts it owns in its own file, next to its work, and links it here:

| File                                  | Owner    | Contains                                               |
| ------------------------------------- | -------- | ------------------------------------------------------ |
| `documentation/contracts/identity.md` | Benjamin | The auth guard and the logged-in user                  |
| `documentation/contracts/realtime.md` | Amandine | Every WebSocket event: its payload and who receives it |
| `documentation/contracts/social.md`   | Amandine | Profile and friends routes                             |
| `documentation/contracts/content.md`  | Samira   | Content schemas, upload routes and limits              |

Create your file when you write your first contract, and update it in the same pull request as the code it describes.
