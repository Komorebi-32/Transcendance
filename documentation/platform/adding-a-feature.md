**English** · [Français](adding-a-feature.fr.md)

# Adding a feature

_Owner: Group A, Platform and data (Merve)_

Every feature goes through the same layers, in the same order: the shared contract, the table, the API, the page, the texts, the tests. This guide walks through them with a small example.

**The example: notes.** Anyone can post a short note and see the list. It was removed from the code on December 30, 2026 (issue #113): the excerpts stay here, because they are short.

**In the real code,** look at the profile (the files in the table below), then open it: `make`, `make seed`, and https://localhost:8443/profile/edit.

---

## The steps at a glance

| #   | Step              | Where (your feature)                                    | Real example: the profile                              |
| --- | ----------------- | ------------------------------------------------------- | ------------------------------------------------------ |
| 1   | Shared contract   | `packages/shared/src/`                                  | `social/profiles.ts`                                   |
| 2   | Table + migration | `apps/api/prisma/`                                      | `bio` in `model User`, `migrations/…_add_users_bio/`   |
| 3   | Service           | `apps/api/src/modules/<area>/`                          | `profiles.service.ts`                                  |
| 4   | Controller        | same folder                                             | `profiles.controller.ts`                               |
| 5   | Module            | same folder + `app.module.ts`                           | `social.module.ts`                                     |
| 6   | API tests         | same folder, `*.spec.ts`                                | `profiles.spec.ts`                                     |
| 7   | Page              | `apps/web/src/features/<area>/`                         | `profile.data.ts`, `EditProfilePage.tsx`, `routes.tsx` |
| 8   | Texts             | `apps/web/src/i18n/locales/<language>/<namespace>.json` | `social.json`                                          |
| 9   | Web tests         | next to the code, `*.test.ts`                           | `EditProfilePage.test.tsx`                             |
| 10  | Try it, then PR   | —                                                       | —                                                      |

Your `<area>` and namespace: `identity` and `room` (Benjamin), `social` (Amandine), `content` (Samira).

Before you start: open an issue, create its branch (CONTRIBUTING §2), and check in [database.md](database.md) which tables are yours.

---

## 1. The shared contract

**What goes over the network is written once**, as Zod schemas in `@ft/shared`. The API checks requests with them, the web app checks responses and forms with them, and TypeScript types come from them. If one side changes the shape, the other no longer compiles.

```ts
// packages/shared/src/notes.ts
export const NoteSchema = z.object({
  id: UuidSchema,
  text: z.string(),
  createdAt: IsoDateTimeSchema, // dates travel as ISO strings, never Date objects
});
export type Note = z.infer<typeof NoteSchema>;

export const CreateNoteSchema = z.object({
  text: z.string().trim().min(1).max(NOTE_MAX_LENGTH),
});
export type CreateNote = z.infer<typeof CreateNoteSchema>;

export const NotePageSchema = paginatedSchema(NoteSchema); // { items, page, pageSize, total }
```

- **Usually three schemas:** what the API returns (`Note`), what it accepts (`CreateNote`, and later `UpdateNote`), and a list page (`NotePage`).
- **Rules live in the schema** (`trim`, `min`, `max`, `z.email()`…), so the API and the form apply exactly the same ones.
- Export the file from `packages/shared/src/index.ts`, then rebuild: `pnpm --filter @ft/shared build` (`pnpm dev` does it on save).
- Every export of `@ft/shared` is a contract: changing one later follows [contracts.md](contracts.md#changing-a-contract).

## 2. The table and its migration

```prisma
// apps/api/prisma/schema.prisma
model Note {
  id        String   @id @default(uuid(7)) @db.Uuid
  text      String   @db.VarChar(280)
  createdAt DateTime @default(now()) @map("created_at") @db.Timestamptz(3)

  @@index([createdAt]) // the list is sorted by date
  @@map("notes")
}
```

Then, with the database running (`make db`):

```bash
pnpm db migrate dev --name add_notes   # creates and applies the migration
pnpm db generate                       # the code now sees prisma.note
```

**Read the generated `migration.sql`** before committing: it must create what you meant and drop nothing. Commit `schema.prisma` and the migration folder together. Naming, ids and timestamps follow [database.md](database.md); add an `@@index` on what you sort or filter by.

## 3. The service: the logic

The service does the work: it talks to the database, and turns database rows into API shapes.

```ts
// apps/api/src/modules/notes/notes.service.ts
@Injectable()
export class NotesService {
  constructor(
    private readonly prisma: PrismaService, // global: no import needed
    private readonly events: AppEventsService, // global too
  ) {}

  async list({ page, pageSize }: PageQuery): Promise<NotePage> {
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.note.findMany({
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.note.count(),
    ]);
    return { items: rows.map(toNote), page, pageSize, total };
  }

  async get(id: Uuid): Promise<Note> {
    const row = await this.prisma.note.findUnique({ where: { id } });
    if (!row) throw new ApiException('not_found', `Note ${id} not found`);
    return toNote(row);
  }

  async create({ text }: CreateNote): Promise<Note> {
    const row = await this.prisma.note.create({ data: { text } });
    this.events.emit('note.created', { note: row }); // only once it is saved
    return toNote(row);
  }
}

/** Database row → API shape: the Date becomes an ISO string. */
function toNote(row: NoteRow): Note {
  return { id: row.id, text: row.text, createdAt: row.createdAt.toISOString() };
}
```

- **Always map rows to the shared shape** (`toNote`). The row may hold fields the browser must never see (a password hash, an owner's email), and its dates are `Date` objects.
- **Errors:** throw `ApiException` with a code from the shared list. The global filter turns it into the shared `ApiError` format, with the right status. See [contracts.md](contracts.md#errors).
- **Lists:** `$transaction` runs the page query and the count together, so `total` matches the page.
- **Live updates:** emit an internal event after the save. The event and its payload go in `AppEvents` first ([contracts.md](contracts.md#live-updates-who-sends-what)); Amandine's module turns it into a WebSocket event.

## 4. The controller: the HTTP routes

The controller only connects URLs to the service, and checks every input with its shared schema.

```ts
// apps/api/src/modules/notes/notes.controller.ts
@Controller('notes') // → /api/notes
export class NotesController {
  constructor(private readonly notes: NotesService) {}

  @Get()
  list(@Query(new ZodValidationPipe(PageQuerySchema)) query: PageQuery): Promise<NotePage> {
    return this.notes.list(query);
  }

  @Get(':id')
  get(@Param('id', new ZodValidationPipe(UuidSchema)) id: Uuid): Promise<Note> {
    return this.notes.get(id);
  }

  @Post() // 201 Created
  create(@Body(new ZodValidationPipe(CreateNoteSchema)) body: CreateNote): Promise<Note> {
    return this.notes.create(body);
  }
}
```

An invalid input never reaches the service: `ZodValidationPipe` answers 400 `validation_failed`, with one `details` entry per wrong field.

Routes that need the logged-in member will use Benjamin's `@CurrentUser()` (`auth.ts`, to come).

## 5. The module

```ts
// apps/api/src/modules/notes/notes.module.ts
@Module({ controllers: [NotesController], providers: [NotesService] })
export class NotesModule {}
```

Add it to `imports` in `apps/api/src/app.module.ts`. That's the only shared API file you edit.

## 6. API tests

API tests run with Vitest: `pnpm --filter @ft/api test`, and CI runs them on every PR. Name them `*.spec.ts`, next to the code (they stay out of the build).

**Changed a shared schema? Rebuild it first:** `pnpm --filter @ft/shared build`. The API and the web app import `@ft/shared` from its compiled copy (`packages/shared/dist/`), so until then the tests still run with the old rule, and pass when they shouldn't. `pnpm dev` rebuilds it on every save; running the tests alone doesn't.

The example starts the real controller, validation and error filter, and replaces only the database by an in-memory list, so no Postgres is needed:

```ts
// apps/api/src/modules/notes/notes.spec.ts
const moduleRef = await Test.createTestingModule({
  controllers: [NotesController],
  providers: [
    NotesService,
    { provide: PrismaService, useValue: fakePrisma(rows) },
    { provide: AppEventsService, useValue: { emit: vi.fn() } },
  ],
}).compile();
app = moduleRef.createNestApplication({ logger: false });
configureApp(app); // same /api prefix and error format as main.ts
await app.listen(0);

it('returns a 404 in the shared format', async () => {
  const res = await fetch(`${url}/0193b5d4-0000-7000-8000-00000000ffff`);
  expect(res.status).toBe(404);
  expect(ApiErrorSchema.parse(await res.json()).code).toBe('not_found');
});
```

Test at least: a success per route, a validation failure (with the field's `path`), a not-found, and, for writes, that nothing is saved or emitted when the input is invalid. Check responses with the shared schemas (`NotePageSchema.parse(...)`): that tests the contract too.

## 7. The page

Three files in `apps/web/src/features/<area>/`:

**`notes.data.ts`: what the page loads and sends.** A route's `loader` runs before the page shows; its `action` runs when a form is sent. Keeping them apart from the component makes them easy to test.

```ts
export function notesLoader({ request }: LoaderFunctionArgs): Promise<NotePage> {
  const raw = new URL(request.url).searchParams.get('page') ?? undefined;
  const page = PageQuerySchema.shape.page.catch(1).parse(raw); // a wrong ?page means page 1
  const query = new URLSearchParams({ page: String(page), pageSize: String(NOTES_PAGE_SIZE) });
  return api.get(`/notes?${query}`, NotePageSchema, { signal: request.signal });
}

export async function notesAction({ request }: ActionFunctionArgs): Promise<NotesActionResult> {
  const form = await request.formData();
  const parsed = CreateNoteSchema.safeParse({ text: form.get('text') }); // same rules as the API
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors };

  try {
    await api.post('/notes', parsed.data, NoteSchema);
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiRequestError) return { formError: errorMessageKey(error) };
    throw error;
  }
}
```

- **Forms are checked twice** (the subject asks for both): in the action with the shared schema, so the member sees a mistake at once in their language, and again by the API, which never trusts the browser.
- **A failed load** throws, and the route's error page shows. **A failed send** returns `formError`, so the message appears next to the form and the member keeps what they typed.
- After an action, the router reloads the page's data by itself: the new note appears.

**`NotesPage.tsx`: the component.** It reads the data, and shows the form and its errors.

```tsx
const { t } = useTranslation(['common', 'errors']); // yours: ['content', 'errors']
const { items, page, pageSize, total } = useLoaderData<typeof notesLoader>();
const result = useActionData<typeof notesAction>();
const textError = result?.fieldErrors?.text?.[0];

<Form method="post" noValidate>
  <label htmlFor={ids.text}>{t('notes.form.label')}</label>
  <textarea
    id={ids.text}
    name="text"
    aria-invalid={textError ? true : undefined}
    aria-describedby={textError ? `${ids.hint} ${ids.error}` : ids.hint}
  />
  <p id={ids.hint}>{t('notes.form.hint', { count: NOTE_MAX_LENGTH })}</p>
  {textError && <p id={ids.error}>{textError}</p>}
  {result?.formError && <p role="alert">{t(result.formError)}</p>}
  <button type="submit">{t('notes.form.submit')}</button>
</Form>;
```

Accessibility comes with it: every field has a `<label>`; `aria-invalid` and `aria-describedby` let a screen reader announce the error with the field; `noValidate` turns off the browser's own untranslated bubbles. Dates are formatted with `Intl.DateTimeFormat(i18n.resolvedLanguage, …)`.

**`routes.tsx`: the route.** Your group's file already exists; add an entry:

```tsx
export const notesRoutes: RouteObject[] = [
  { path: 'notes', element: <NotesPage />, loader: notesLoader, action: notesAction },
];
```

You never edit `app/router.tsx`: it already includes your group's list (see [contracts.md](contracts.md#the-web-app-pages-and-api-calls)).

## 8. Texts

Every text of the page goes in your namespace, in the 3 languages ([i18n.md](i18n.md)). The profile keeps its texts in `social`. (a `notes` block), because group A has no namespace of its own for features.

**Validation messages are already translated.** The web app gives Zod one message per kind of problem: required, too short, too long, wrong format, invalid ("Enter at most 280 characters.", "Saisissez au plus 280 caractères."…). Every shared schema checked in the web app uses them, so a form needs no text of its own for that. See [i18n.md](i18n.md#form-validation-messages).

## 9. Web tests

Test the loader and the action without a browser, by faking `fetch` (`pnpm --filter @ft/web test`):

```ts
it('stops an empty note before any request', async () => {
  const fetchMock = mockFetch(async () => json(note, 201));
  const result = await send('   ');
  expect(result.fieldErrors?.text).toHaveLength(1);
  expect(fetchMock).not.toHaveBeenCalled();
});
```

See `apps/web/src/features/content/content.data.test.ts` for a whole file, and `EditProfilePage.test.tsx` to test the page itself.

## 10. Try it, then open the PR

```bash
pnpm format && pnpm lint && pnpm typecheck && pnpm test
make            # then open your page at https://localhost:8443
```

Try with the browser console open: a success, each kind of invalid input, another language, the keyboard alone (Tab, Enter), and `docker compose stop api` for the error messages. Then open the PR (CONTRIBUTING §4). If you added a contract (a shared file, an event, a route someone else calls), list it in [contracts.md](contracts.md).

---

## Where does it go?

| I need…                                          | Goes in                                                                                              |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| A type both the API and the web app use          | `packages/shared/src/` (step 1)                                                                      |
| A new error code                                 | `packages/shared/src/errors.ts` + `errors.json` in 3 languages ([contracts.md](contracts.md#errors)) |
| To tell another group's module something changed | An internal event in `AppEvents` (step 3)                                                            |
| The logged-in member                             | `@CurrentUser()` from Benjamin's `auth.ts` (to come)                                                 |
| A new environment variable                       | `.env.example` + `EnvSchema` ([contracts.md](contracts.md#environment-variables))                    |
| A page                                           | Your `features/<area>/routes.tsx` (step 7)                                                           |
| A text on screen                                 | Your namespace, 3 languages (step 8)                                                                 |

Something in this guide doesn't fit your feature, or is unclear? Tell Merve: the guide or the base needs fixing, not your feature.
