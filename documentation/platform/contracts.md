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

| File                       | Contains                                                                        | Owner                                        | Used by            |
| -------------------------- | ------------------------------------------------------------------------------- | -------------------------------------------- | ------------------ |
| `errors.ts`                | Error codes, HTTP status per code, the `ApiError` shape                         | Merve                                        | Everyone           |
| `common.ts`                | `Uuid`, `IsoDateTime`, `SortOrder`, pagination query and result                 | Merve                                        | Everyone           |
| `ws-events.ts`             | Socket.IO event maps and the `Ack` reply type                                   | Amandine (pattern by Merve)                  | Benjamin, Samira   |
| `health.ts`                | `GET /api/health` response                                                      | Merve                                        | Docker, CI         |
| `enums.ts` _(Day 4)_       | `ContentType`, `RoomVisibility`, `FriendshipStatus`… mirrored from the database | Merve creates it, each group owns its values | Everyone           |
| `content/*.ts` _(to come)_ | One Zod schema per content type (`details`)                                     | Samira                                       | Benjamin, Amandine |
| `auth.ts` _(to come)_      | The logged-in user on a request                                                 | Benjamin                                     | Amandine, Samira   |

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

| Field        | Meaning                                                                   |
| ------------ | ------------------------------------------------------------------------- |
| `statusCode` | The HTTP status                                                           |
| `code`       | One of the codes below. The web app shows the translation `errors.<code>` |
| `message`    | English, for developers and logs. **Never shown to users as is**          |
| `details`    | Validation errors only: one entry per invalid field, for forms            |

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

**Need a new code?** Add it to `ErrorCodeSchema` **and** `ERROR_STATUS` in `errors.ts` (the build fails if one is missing), plus its translation. Adding a code breaks nobody, so a small pull request is enough.

---

## Ids, dates and pagination

- **Ids** are UUIDs, typed `Uuid` (a plain string). Validate ids that come from outside, such as route parameters, with `UuidSchema`. See [decision 0003](../decisions/0003-ids-and-timestamps.md).
- **Dates** travel as ISO 8601 strings in UTC (`2026-12-03T12:00:00.000Z`), typed `IsoDateTime`. Never send `Date` objects: convert at the edges.
- **Lists** are paginated by page number. Read the query with `PageQuerySchema`: it turns `?page=2&pageSize=20` into numbers, applies the defaults (page 1, 20 items) and caps `pageSize` at 100. Return a `Paginated<T>`:

```json
{ "items": [], "page": 2, "pageSize": 20, "total": 57 }
```

The web app computes the number of pages from `total`. Describe the response with `paginatedSchema(YourItemSchema)`. A feed that changes all the time, such as chat history, may use its own cursor instead.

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

2. **Amandine's module listens** with `@OnEvent('content.created')`. It checks who may see the room, sends the public part of the event to those people over Socket.IO, and creates the notification.

**Two kinds of events, two maps:**

|            | Internal events                                                                          | WebSocket events                                                               |
| ---------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Between    | The groups' modules, inside the API                                                      | The API and the browsers                                                       |
| Defined in | `AppEvents` in `apps/api/src/common/events.ts` (owner: Merve)                            | `ServerToClientEvents` in `packages/shared/src/ws-events.ts` (owner: Amandine) |
| Payload    | What the server needs: the item, plus routing information such as the room and its owner | Only what the browsers may see                                                 |
| Sent by    | Any group's service, through `AppEventsService`                                          | Amandine's module only                                                         |

Both usually use the same name (`content.created`), so an event is easy to follow from one side to the other.

**Rules:**

- **Emit only after the save has succeeded.** An event sent before the database write is confirmed could show people something that then fails to save.
- **Emit only through `AppEventsService`.** It accepts only the names and payloads listed in `AppEvents`, so a misspelled event does not compile. NestJS's plain `EventEmitter2` accepts any string: a typo would compile, run, and reach no listener, silently.

Samira's module never imports Amandine's code, and Amandine's never imports Samira's, so both are written in parallel. Until Amandine's listener exists, the event simply has no listener: nothing breaks. Benjamin's profile changes work the same way.

**To add a live update:**

1. Add the internal event and its payload to `AppEvents` (a small pull request, Merve reviews).
2. Propose the WebSocket event and its public payload to Amandine, who adds it to `ws-events.ts`.
3. Emit the internal event from your service.

Merve adds the event bus and `AppEventsService` to the API with the NestJS base.

---

## Other contracts

| Contract                                                               | Where                                                                                                                                                        | Owner                  | Used by                                     |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- | ------------------------------------------- |
| Routes through the proxy: `/` web, `/api` REST, `/socket.io` WebSocket | `infra/proxy/default.conf.template`                                                                                                                          | Merve                  | Everyone                                    |
| Services, ports, volumes                                               | `docker-compose.yml`                                                                                                                                         | Merve                  | Everyone (Samira adds the `uploads` volume) |
| Environment variables                                                  | `.env.example`, one comment per variable naming its owner                                                                                                    | Each group for its own | Everyone                                    |
| Database schema _(Day 4)_                                              | Prisma schema; each group changes only its own tables, through migrations                                                                                    | Merve reviews          | Everyone                                    |
| Translations _(Day 5)_                                                 | One file per group and language                                                                                                                              | Each group for its own | —                                           |
| The logged-in user on a request                                        | Auth guard                                                                                                                                                   | Benjamin               | Amandine, Samira                            |
| Internal events between modules                                        | `AppEvents` in `apps/api/src/common/events.ts`                                                                                                               | Merve                  | Everyone                                    |
| A live update and a notification for each create, update and delete    | Each group announces its changes through `AppEventsService`; only Amandine's module sends them over Socket.IO ([Live updates](#live-updates-who-sends-what)) | Amandine               | Everyone                                    |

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
| `documentation/contracts/identity.md` | Benjamin | The auth guard and the logged-in user, profile routes  |
| `documentation/contracts/realtime.md` | Amandine | Every WebSocket event: its payload and who receives it |
| `documentation/contracts/content.md`  | Samira   | Content schemas, upload routes and limits              |

Create your file when you write your first contract, and update it in the same pull request as the code it describes.
