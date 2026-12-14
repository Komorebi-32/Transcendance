[English](adding-a-feature.md) · **Français** (traduction : la version anglaise fait foi)

# Ajouter une fonctionnalité

_Responsable : groupe A, Plateforme et données (Merve)_

Chaque fonctionnalité traverse les mêmes couches, dans le même ordre : le contrat partagé, la table, l'API, la page, les textes, les tests. Ce guide les parcourt avec un exemple qui fonctionne, que tu peux ouvrir, lancer et copier.

**L'exemple : les notes.** N'importe qui peut publier une courte note et voir la liste. Ça ne fait pas partie du produit, c'est seulement une référence : il sera retiré (avec une migration) quand chaque groupe aura un vrai module à montrer. Les extraits ci-dessous restent dans ce guide après ça.

Pour l'essayer : `make`, puis https://localhost:8443/notes (ou le lien sur la page d'accueil).

---

## Les étapes en un coup d'œil

| #   | Étape               | Où (ta fonctionnalité)                                | Exemple                                        |
| --- | ------------------- | ----------------------------------------------------- | ---------------------------------------------- |
| 1   | Contrat partagé     | `packages/shared/src/`                                | `notes.ts`                                     |
| 2   | Table + migration   | `apps/api/prisma/`                                    | `model Note`, `migrations/…_add_notes/`        |
| 3   | Service             | `apps/api/src/modules/<domaine>/`                     | `notes.service.ts`                             |
| 4   | Contrôleur          | même dossier                                          | `notes.controller.ts`                          |
| 5   | Module              | même dossier + `app.module.ts`                        | `notes.module.ts`                              |
| 6   | Tests de l'API      | même dossier, `*.spec.ts`                             | `notes.spec.ts`                                |
| 7   | Page                | `apps/web/src/features/<domaine>/`                    | `notes.data.ts`, `NotesPage.tsx`, `routes.tsx` |
| 8   | Textes              | `apps/web/src/i18n/locales/<langue>/<namespace>.json` | `common.json`, bloc `notes`                    |
| 9   | Tests du web        | à côté du code, `*.test.ts`                           | `notes.data.test.ts`                           |
| 10  | Essayer, puis la PR | —                                                     | —                                              |

Ton `<domaine>` et ton namespace : `identity` et `room` (Benjamin), `social` (Amandine), `content` (Samira).

Avant de commencer : ouvre une issue, crée sa branche (CONTRIBUTING §2), et vérifie dans [database.fr.md](database.fr.md) quelles tables sont les tiennes.

---

## 1. Le contrat partagé

**Ce qui passe sur le réseau est écrit une seule fois**, sous forme de schémas Zod dans `@ft/shared`. L'API vérifie les requêtes avec, l'application web vérifie les réponses et les formulaires avec, et les types TypeScript en découlent. Si un côté change la forme, l'autre ne compile plus.

```ts
// packages/shared/src/notes.ts
export const NoteSchema = z.object({
  id: UuidSchema,
  text: z.string(),
  createdAt: IsoDateTimeSchema, // les dates voyagent en chaînes ISO, jamais en objets Date
});
export type Note = z.infer<typeof NoteSchema>;

export const CreateNoteSchema = z.object({
  text: z.string().trim().min(1).max(NOTE_MAX_LENGTH),
});
export type CreateNote = z.infer<typeof CreateNoteSchema>;

export const NotePageSchema = paginatedSchema(NoteSchema); // { items, page, pageSize, total }
```

- **En général trois schémas :** ce que l'API renvoie (`Note`), ce qu'elle accepte (`CreateNote`, plus tard `UpdateNote`), et une page de liste (`NotePage`).
- **Les règles vivent dans le schéma** (`trim`, `min`, `max`, `z.email()`…) : l'API et le formulaire appliquent exactement les mêmes.
- Exporte le fichier depuis `packages/shared/src/index.ts`, puis recompile : `pnpm --filter @ft/shared build` (`pnpm dev` le fait à chaque sauvegarde).
- Chaque export de `@ft/shared` est un contrat : le modifier plus tard suit [contracts.fr.md](contracts.fr.md#modifier-un-contrat).

## 2. La table et sa migration

```prisma
// apps/api/prisma/schema.prisma
model Note {
  id        String   @id @default(uuid(7)) @db.Uuid
  text      String   @db.VarChar(280)
  createdAt DateTime @default(now()) @map("created_at") @db.Timestamptz(3)

  @@index([createdAt]) // la liste est triée par date
  @@map("notes")
}
```

Puis, avec la base de données lancée (`make db`) :

```bash
pnpm db migrate dev --name add_notes   # crée et applique la migration
pnpm db generate                       # le code voit maintenant prisma.note
```

**Lis le `migration.sql` généré** avant de committer : il doit créer ce que tu voulais et ne rien supprimer. Committe `schema.prisma` et le dossier de la migration ensemble. Noms, ids et dates suivent [database.fr.md](database.fr.md) ; ajoute un `@@index` sur ce par quoi tu tries ou filtres.

## 3. Le service : la logique

Le service fait le travail : il parle à la base de données, et transforme les lignes de la base en formes de l'API.

```ts
// apps/api/src/modules/notes/notes.service.ts
@Injectable()
export class NotesService {
  constructor(
    private readonly prisma: PrismaService, // global : rien à importer
    private readonly events: AppEventsService, // global aussi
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
    this.events.emit('note.created', { note: row }); // seulement une fois enregistrée
    return toNote(row);
  }
}

/** Ligne de la base → forme de l'API : la Date devient une chaîne ISO. */
function toNote(row: NoteRow): Note {
  return { id: row.id, text: row.text, createdAt: row.createdAt.toISOString() };
}
```

- **Transforme toujours les lignes en forme partagée** (`toNote`). Une ligne peut contenir des champs que le navigateur ne doit jamais voir (un hash de mot de passe, l'e-mail d'un propriétaire), et ses dates sont des objets `Date`.
- **Erreurs :** lève une `ApiException` avec un code de la liste partagée. Le filtre global la transforme au format partagé `ApiError`, avec le bon statut. Voir [contracts.fr.md](contracts.fr.md#les-erreurs).
- **Listes :** `$transaction` lance la requête de la page et le comptage ensemble, pour que `total` corresponde à la page.
- **Mises à jour en direct :** émets un événement interne après l'enregistrement. L'événement et son contenu vont d'abord dans `AppEvents` ([contracts.fr.md](contracts.fr.md#mises-à-jour-en-direct--qui-envoie-quoi)) ; le module d'Amandine en fait un événement WebSocket.

## 4. Le contrôleur : les routes HTTP

Le contrôleur relie seulement les URL au service, et vérifie chaque entrée avec son schéma partagé.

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

Une entrée invalide n'atteint jamais le service : `ZodValidationPipe` répond 400 `validation_failed`, avec une entrée `details` par champ faux.

Les routes qui ont besoin du membre connecté utiliseront le `@CurrentUser()` de Benjamin (`auth.ts`, à venir).

## 5. Le module

```ts
// apps/api/src/modules/notes/notes.module.ts
@Module({ controllers: [NotesController], providers: [NotesService] })
export class NotesModule {}
```

Ajoute-le aux `imports` de `apps/api/src/app.module.ts`. C'est le seul fichier commun de l'API que tu modifies.

## 6. Les tests de l'API

Les tests de l'API tournent avec Vitest : `pnpm --filter @ft/api test`, et la CI les lance sur chaque PR. Nomme-les `*.spec.ts`, à côté du code (ils restent hors du build).

**Tu as modifié un schéma partagé ? Recompile-le d'abord :** `pnpm --filter @ft/shared build`. L'API et l'application web importent `@ft/shared` depuis sa copie compilée (`packages/shared/dist/`) : tant que tu ne l'as pas fait, les tests tournent encore avec l'ancienne règle, et passent alors qu'ils ne devraient pas. `pnpm dev` le recompile à chaque sauvegarde ; lancer les tests seuls, non.

L'exemple démarre le vrai contrôleur, la validation et le filtre d'erreurs, et remplace seulement la base de données par une liste en mémoire : pas besoin de Postgres.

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
configureApp(app); // même préfixe /api et même format d'erreur que main.ts
await app.listen(0);

it('returns a 404 in the shared format', async () => {
  const res = await fetch(`${url}/0193b5d4-0000-7000-8000-00000000ffff`);
  expect(res.status).toBe(404);
  expect(ApiErrorSchema.parse(await res.json()).code).toBe('not_found');
});
```

Teste au moins : un succès par route, un échec de validation (avec le `path` du champ), un introuvable, et, pour les écritures, que rien n'est enregistré ni émis quand l'entrée est invalide. Vérifie les réponses avec les schémas partagés (`NotePageSchema.parse(...)`) : ça teste aussi le contrat.

## 7. La page

Trois fichiers dans `apps/web/src/features/<domaine>/` :

**`notes.data.ts` : ce que la page charge et envoie.** Le `loader` d'une route tourne avant que la page s'affiche ; son `action` tourne quand un formulaire est envoyé. Les garder à part du composant les rend faciles à tester.

```ts
export function notesLoader({ request }: LoaderFunctionArgs): Promise<NotePage> {
  const raw = new URL(request.url).searchParams.get('page') ?? undefined;
  const page = PageQuerySchema.shape.page.catch(1).parse(raw); // un ?page faux donne la page 1
  const query = new URLSearchParams({ page: String(page), pageSize: String(NOTES_PAGE_SIZE) });
  return api.get(`/notes?${query}`, NotePageSchema, { signal: request.signal });
}

export async function notesAction({ request }: ActionFunctionArgs): Promise<NotesActionResult> {
  const form = await request.formData();
  const parsed = CreateNoteSchema.safeParse({ text: form.get('text') }); // mêmes règles que l'API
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

- **Les formulaires sont vérifiés deux fois** (le sujet demande les deux) : dans l'action avec le schéma partagé, pour que le membre voie une erreur tout de suite et dans sa langue, puis par l'API, qui ne fait jamais confiance au navigateur.
- **Un chargement qui échoue** lève une erreur, et la page d'erreur de la route s'affiche. **Un envoi qui échoue** renvoie `formError` : le message apparaît à côté du formulaire et le membre garde ce qu'il a écrit.
- Après une action, le router recharge tout seul les données de la page : la nouvelle note apparaît.

**`NotesPage.tsx` : le composant.** Il lit les données, et affiche le formulaire et ses erreurs.

```tsx
const { t } = useTranslation(['common', 'errors']); // les tiens : ['content', 'errors']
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

L'accessibilité vient avec : chaque champ a son `<label>` ; `aria-invalid` et `aria-describedby` permettent à un lecteur d'écran d'annoncer l'erreur avec le champ ; `noValidate` désactive les bulles du navigateur, qui ne sont pas traduites. Les dates sont formatées avec `Intl.DateTimeFormat(i18n.resolvedLanguage, …)`.

**`routes.tsx` : la route.** Le fichier de ton groupe existe déjà ; ajoute une entrée :

```tsx
export const notesRoutes: RouteObject[] = [
  { path: 'notes', element: <NotesPage />, loader: notesLoader, action: notesAction },
];
```

Tu ne modifies jamais `app/router.tsx` : il inclut déjà la liste de ton groupe (voir [contracts.fr.md](contracts.fr.md#lapplication-web--pages-et-appels-à-lapi)).

## 8. Les textes

Chaque texte de la page va dans ton namespace, dans les 3 langues ([i18n.fr.md](i18n.fr.md)). L'exemple garde ses textes dans `common` (un bloc `notes`), parce que le groupe A n'a pas de namespace à lui pour les fonctionnalités.

**Les messages de validation sont déjà traduits.** L'application web donne à Zod un message par type de problème : obligatoire, trop court, trop long, mauvais format, invalide (« Saisissez au plus 280 caractères. », « Enter at most 280 characters. »…). Chaque schéma partagé vérifié dans l'application web les utilise : un formulaire n'a pas besoin de ses propres textes pour ça. Voir [i18n.fr.md](i18n.fr.md#messages-de-validation-des-formulaires).

## 9. Les tests du web

Teste le loader et l'action sans navigateur, en simulant `fetch` (`pnpm --filter @ft/web test`) :

```ts
it('stops an empty note before any request', async () => {
  const fetchMock = mockFetch(async () => json(note, 201));
  const result = await send('   ');
  expect(result.fieldErrors?.text).toHaveLength(1);
  expect(fetchMock).not.toHaveBeenCalled();
});
```

Voir `apps/web/src/features/notes/notes.data.test.ts` pour le fichier entier : la page depuis l'URL, les vérifications, un envoi réussi, un échec de l'API.

## 10. Essayer, puis ouvrir la PR

```bash
pnpm format && pnpm lint && pnpm typecheck && pnpm test
make            # puis ouvre ta page sur https://localhost:8443
```

Essaie avec la console du navigateur ouverte : un succès, chaque type d'entrée invalide, une autre langue, le clavier seul (Tab, Entrée), et `docker compose stop api` pour les messages d'erreur. Puis ouvre la PR (CONTRIBUTING §4). Si tu as ajouté un contrat (un fichier partagé, un événement, une route qu'un autre groupe appelle), liste-le dans [contracts.fr.md](contracts.fr.md).

---

## Où ça va ?

| J'ai besoin…                                                  | Ça va dans                                                                                                          |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| D'un type utilisé par l'API et l'application web              | `packages/shared/src/` (étape 1)                                                                                    |
| D'un nouveau code d'erreur                                    | `packages/shared/src/errors.ts` + `errors.json` dans les 3 langues ([contracts.fr.md](contracts.fr.md#les-erreurs)) |
| De prévenir le module d'un autre groupe qu'une chose a changé | Un événement interne dans `AppEvents` (étape 3)                                                                     |
| Du membre connecté                                            | `@CurrentUser()` du `auth.ts` de Benjamin (à venir)                                                                 |
| D'une nouvelle variable d'environnement                       | `.env.example` + `EnvSchema` ([contracts.fr.md](contracts.fr.md#les-variables-denvironnement))                      |
| D'une page                                                    | Ton `features/<domaine>/routes.tsx` (étape 7)                                                                       |
| D'un texte à l'écran                                          | Ton namespace, 3 langues (étape 8)                                                                                  |

Quelque chose dans ce guide ne colle pas à ta fonctionnalité, ou n'est pas clair ? Dis-le à Merve : c'est le guide ou la base qu'il faut corriger, pas ta fonctionnalité.
