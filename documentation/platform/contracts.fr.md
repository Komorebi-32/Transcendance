[English](contracts.md) · **Français** (traduction : la version anglaise fait foi)

# Contrats entre les groupes

_Responsable : groupe A, Plateforme et données (Merve)_

Un contrat est un endroit où le code d'un groupe rencontre celui d'un autre : un type partagé, une route d'API, un événement WebSocket, une table partagée. Chaque contrat a un propriétaire, qui l'écrit, et des utilisateurs, qui s'appuient dessus. On se met d'accord avant d'en modifier un ([Modifier un contrat](#modifier-un-contrat)).

| Groupe | Domaine                              | Qui      |
| ------ | ------------------------------------ | -------- |
| A      | Plateforme et données                | Merve    |
| B      | Identité, kit d'interface et chambre | Benjamin |
| C      | Social et documentation              | Amandine |
| D      | Contenus                             | Samira   |

---

## Le paquet partagé : `@ft/shared`

Les types et les schémas Zod utilisés à la fois par l'API et par l'application web se trouvent dans `packages/shared/src/`. On les importe depuis `@ft/shared` dans les deux applications :

```ts
import { ApiErrorSchema, PageQuerySchema, type Uuid } from '@ft/shared';
```

Après avoir modifié un fichier partagé, recompile-le avec `pnpm --filter @ft/shared build`. `pnpm dev` le recompile à chaque enregistrement.

| Fichier                            | Contient                                                                                                                                 | Propriétaire                                           | Utilisé par                |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | -------------------------- |
| `errors.ts`                        | Les codes d'erreur, le statut HTTP de chaque code, la forme `ApiError`                                                                   | Merve                                                  | Tout le monde              |
| `common.ts`                        | `Uuid`, `IsoDateTime`, `SortOrder`, la requête et le résultat paginés                                                                    | Merve                                                  | Tout le monde              |
| `ws-events.ts`                     | Les tables d'événements Socket.IO et le type de réponse `Ack`                                                                            | Amandine (structure posée par Merve)                   | Benjamin, Samira           |
| `health.ts`                        | La réponse de `GET /api/health`                                                                                                          | Merve                                                  | Docker, CI                 |
| `notes.ts` _(exemple, temporaire)_ | La fonctionnalité d'exemple d'[adding-a-feature.fr.md](adding-a-feature.fr.md) : `Note`, `CreateNote`, `NotePage`. Retiré avec l'exemple | Merve                                                  | Personne : hors du produit |
| `enums.ts` _(jour 4)_              | `ContentType`, `RoomVisibility`, `FriendshipStatus`… reflets de la base de données                                                       | Merve le crée, chaque groupe est maître de ses valeurs | Tout le monde              |
| `content/*.ts` _(à venir)_         | Un schéma Zod par type de contenu (`details`)                                                                                            | Samira                                                 | Benjamin, Amandine         |
| `social/profiles.ts`               | Le profil public d'un membre : `Profile`, `BIO_MAX_LENGTH`                                                                               | Merve                                                  | Tout le monde              |
| `auth.ts` _(à venir)_              | L'utilisateur connecté d'une requête                                                                                                     | Benjamin                                               | Amandine, Samira           |

Nommage dans tous les fichiers : un schéma Zod `XxxSchema` et son type `Xxx = z.infer<typeof XxxSchema>`.

---

## Les erreurs

Toute erreur de l'API, en REST comme en WebSocket, a cette forme :

```json
{
  "statusCode": 400,
  "code": "validation_failed",
  "message": "Request body is invalid",
  "details": [{ "path": "email", "message": "Invalid email address" }]
}
```

| Champ        | Signification                                                                                                         |
| ------------ | --------------------------------------------------------------------------------------------------------------------- |
| `statusCode` | Le statut HTTP                                                                                                        |
| `code`       | L'un des codes ci-dessous. L'application web affiche `t('errors:<code>')` ([i18n.fr.md](i18n.fr.md#messages-derreur)) |
| `message`    | En anglais, pour les développeurs et les journaux. **Jamais affiché tel quel aux utilisateurs**                       |
| `details`    | Seulement pour les erreurs de validation : une entrée par champ invalide, pour les formulaires                        |

| Code                     | Statut | Quand                                                             |
| ------------------------ | ------ | ----------------------------------------------------------------- |
| `validation_failed`      | 400    | Les données ne correspondent pas au schéma                        |
| `unauthenticated`        | 401    | Pas connecté                                                      |
| `forbidden`              | 403    | Connecté, mais pas autorisé                                       |
| `not_found`              | 404    | La ressource n'existe pas                                         |
| `conflict`               | 409    | Par exemple, adresse e-mail déjà utilisée                         |
| `payload_too_large`      | 413    | Fichier trop lourd                                                |
| `unsupported_media_type` | 415    | Mauvais type de fichier                                           |
| `rate_limited`           | 429    | Trop de requêtes                                                  |
| `internal`               | 500    | Tout imprévu ; la vraie erreur reste dans les journaux du serveur |

**Dans l'API :** lance les exceptions intégrées de NestJS (`NotFoundException`, `ConflictException`, `ForbiddenException`…). Le filtre d'exceptions global (`apps/api/src/common/errors/`) transforme chaque exception en cette forme et choisit le code qui va avec le statut. Quand le code lui-même compte, lance `new ApiException('conflict', 'Email already used')`. Ne construis jamais une réponse d'erreur à la main. Une erreur imprévue devient une 500 `internal` : ses détails vont uniquement dans les journaux du serveur, jamais au client.

**Valider une requête :** mets ton schéma Zod dans `@ft/shared`, puis branche-le sur la route avec `ZodValidationPipe` (`apps/api/src/common/validation/`) :

```ts
@Post()
create(@Body(new ZodValidationPipe(CreateContentSchema)) input: CreateContent) { … }

@Get()
list(@Query(new ZodValidationPipe(PageQuerySchema)) query: PageQuery) { … }

@Get(':id')
findOne(@Param('id', new ZodValidationPipe(UuidSchema)) id: Uuid) { … }
```

Ton handler reçoit la valeur analysée : valeurs par défaut appliquées, texte de la requête transformé en nombres. Une saisie invalide devient une erreur 400 `validation_failed`, avec une entrée `details` par champ invalide, que l'application web affiche à côté des champs du formulaire.

**Dans l'application web :** vérifie les réponses en échec avec `ApiErrorSchema`, affiche `t('errors.' + error.code)`, et affiche chaque entrée de `details` à côté de son champ de formulaire.

**Besoin d'un nouveau code ?** Ajoute-le à `ErrorCodeSchema` **et** à `ERROR_STATUS` dans `errors.ts` (la compilation échoue s'il en manque un), ainsi que son message dans `errors.json` dans les 3 langues (`pnpm test` échoue s'il en manque un). Ajouter un code ne casse rien chez personne : une petite pull request suffit.

---

## Identifiants, dates et pagination

- **Les identifiants** sont des UUID, de type `Uuid` (une simple chaîne de caractères). Valide avec `UuidSchema` ceux qui viennent de l'extérieur, comme les paramètres de route. Voir la [décision 0003](../decisions/0003-ids-and-timestamps.fr.md).
- **Les dates** circulent en chaînes ISO 8601 en UTC (`2026-12-03T12:00:00.000Z`), de type `IsoDateTime`. N'envoie jamais d'objets `Date` : convertis aux frontières.
- **Les listes** sont paginées par numéro de page. Lis la requête avec `PageQuerySchema` : il transforme `?page=2&pageSize=20` en nombres, applique les valeurs par défaut (page 1, 20 éléments) et limite `pageSize` à 100. Renvoie un `Paginated<T>` :

```json
{ "items": [], "page": 2, "pageSize": 20, "total": 57 }
```

L'application web calcule le nombre de pages à partir de `total`. Décris la réponse avec `paginatedSchema(TonSchemaDElement)`. Un flux qui change sans arrêt, comme l'historique du chat, peut utiliser son propre curseur à la place.

## L'application web : pages et appels à l'API

**Pages.** Chaque groupe ajoute ses pages dans son propre `apps/web/src/features/<domaine>/routes.tsx`. `apps/web/src/app/router.tsx` inclut les quatre listes dans le layout commun (la page, puis le pied de page) : personne ne le modifie pour ajouter une page.

```tsx
// apps/web/src/features/social/routes.tsx
export const socialRoutes: RouteObject[] = [{ path: 'privacy', element: <PrivacyPage /> }];
```

Chemins déjà pris : `/` (une page d'accueil temporaire, jusqu'à ce que la page d'accueil de Benjamin la remplace), `/privacy` et `/terms` (liés depuis le pied de chaque page : les pages légales d'Amandine les utilisent). Un chemin inconnu affiche la page introuvable.

**Appels à l'API.** Utilise `api` de `apps/web/src/app/api/client.ts`, jamais `fetch` directement. Donne-lui le schéma partagé de la réponse : les données sont vérifiées avant que la page les utilise.

```tsx
export function roomLoader({ params, request }: LoaderFunctionArgs) {
  return api.get(`/rooms/${params.id}`, RoomSchema, { signal: request.signal });
}
```

- `api.get(chemin, schéma)`, `api.post(chemin, corps, schéma?)`, et de même pour `patch`, `put` et `delete`. Le chemin n'a pas le préfixe `/api`. Un corps `FormData` est envoyé tel quel.
- Un fichier avec une barre de progression : `api.upload(chemin, form, schéma, { signal, onProgress })`, où `onProgress` reçoit 0 à 1 (`method: 'PUT'` pour remplacer un fichier). Les erreurs et la vérification du schéma marchent comme pour les autres méthodes. À travers le proxy, le corps d'une requête peut aller jusqu'à 11 Mo.
- Charge les données d'une page dans le `loader` de sa route. Si l'appel échoue, la page d'erreur affiche le message traduit, dans le layout. Passer `request.signal` annule l'appel quand le membre quitte la page.
- Chaque échec lève une `ApiRequestError`, avec les champs du [format d'erreur](#les-erreurs) : `statusCode`, `code`, `message`, `details`. Affiche `t(errorMessageKey(error))`, avec `'errors'` dans la liste de `useTranslation`. Pour `validation_failed`, affiche chaque message de `details` à côté de son champ.
- L'application web ajoute un code à elle : `network`, quand le navigateur n'a jamais atteint l'API (`statusCode` 0). Un corps d'erreur qui n'est pas une `ApiError`, comme une page d'erreur du proxy, devient `internal`.

---

## Les événements WebSocket (Socket.IO)

Tous les événements sont listés dans `ws-events.ts`, dans deux tables : `ServerToClientEvents` et `ClientToServerEvents`. Socket.IO vérifie chaque `emit` et chaque `on` par rapport à elles : un mauvais nom d'événement ou un mauvais contenu ne compile pas.

**Nommage :** `<domaine>.<nom>`, en minuscules.

- Serveur → client : ce qui s'est passé, au passé : `content.created`, `friend.online`
- Client → serveur : ce qu'il faut faire, avec un verbe : `chat.send`, `room.join`

**Ajouter un événement :** ajoute une ligne dans la bonne table, avec un type partagé pour le contenu :

```ts
export interface ServerToClientEvents {
  'app.error': (error: ApiError) => void;
  'content.created': (event: ContentCreatedEvent) => void;
}
```

**Attendre une réponse :** un événement client qui attend une réponse prend une fonction de rappel `ack`, qui reçoit un `Ack<T>` : soit `{ ok: true, data }`, soit `{ ok: false, error }`, avec le même `ApiError` qu'en REST.

```ts
socket.emit('chat.send', input, (reply) => {
  if (reply.ok) showMessage(reply.data);
  else showError(reply.error.code);
});
```

Le serveur valide chaque contenu envoyé par le client avec son schéma Zod avant de l'utiliser.

### Mises à jour en direct : qui envoie quoi

**Seul le module d'Amandine (groupe C) parle à Socket.IO.** Personne d'autre n'émet d'événements WebSocket. Les autres groupes annoncent leurs changements à l'intérieur de l'API, et le module d'Amandine les envoie en direct aux personnes autorisées à les voir, puis les transforme en notifications. Les contenus appartiennent au groupe Contenus ; le groupe Social ne fait que les diffuser (diapositives 15 et 18 de la présentation). La visibilité des chambres (publique, amis seulement, privée) est donc vérifiée à un seul endroit.

Par exemple, quand quelqu'un envoie une photo :

1. **Le service d'envoi de Samira annonce le changement** sur le bus d'événements interne de l'API, une fois la photo enregistrée :

   ```ts
   this.events.emit('content.created', { content, roomId, ownerId }); // events: AppEventsService
   ```

2. **Le module d'Amandine écoute** avec `@OnAppEvent`. Il vérifie qui peut voir la chambre, envoie la partie publique de l'événement à ces personnes via Socket.IO, et crée la notification :

   ```ts
   @OnAppEvent('content.created')
   handleContentCreated(event: AppEvents['content.created']) { … }
   ```

**Deux sortes d'événements, deux tables :**

|              | Événements internes                                                                                                | Événements WebSocket                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| Entre        | Les modules des groupes, à l'intérieur de l'API                                                                    | L'API et les navigateurs                                                                 |
| Définis dans | `AppEvents` dans `apps/api/src/common/events/app-events.ts` (propriétaire : Merve)                                 | `ServerToClientEvents` dans `packages/shared/src/ws-events.ts` (propriétaire : Amandine) |
| Contenu      | Ce dont le serveur a besoin : l'élément, plus les informations d'acheminement comme la chambre et son propriétaire | Uniquement ce que les navigateurs ont le droit de voir                                   |
| Envoyés par  | Le service de n'importe quel groupe, via `AppEventsService`                                                        | Le module d'Amandine uniquement                                                          |

Les deux portent en général le même nom (`content.created`), pour qu'un événement soit facile à suivre d'un côté à l'autre.

**Règles :**

- **N'émets qu'une fois l'enregistrement réussi.** Un événement envoyé avant que l'écriture en base soit confirmée pourrait montrer quelque chose qui, finalement, n'est pas enregistré.
- **N'émets que via `AppEventsService`, n'écoute qu'avec `@OnAppEvent`.** Les deux n'acceptent que les noms listés dans `AppEvents` et vérifient le contenu par rapport à son type : un événement mal orthographié ou un mauvais contenu ne compile pas. Le `EventEmitter2` brut de NestJS et `@OnEvent` acceptent n'importe quelle chaîne : une faute de frappe compilerait, s'exécuterait, et n'atteindrait aucun écouteur, sans le moindre message.
- **Un écouteur qui plante ne casse pas l'émetteur.** Si un écouteur lève une erreur, elle est journalisée et s'arrête là : l'envoi de Samira répond normalement. Chaque écouteur gère donc ses propres erreurs : l'émetteur n'en entend jamais parler.

Le module de Samira n'importe jamais le code d'Amandine, et inversement : les deux s'écrivent en parallèle. Tant que l'écouteur d'Amandine n'existe pas, l'événement n'a simplement pas d'écouteur : rien ne casse. Les changements de profil fonctionnent de la même façon.

**Pour ajouter une mise à jour en direct :**

1. Ajoute l'événement interne et son contenu à `AppEvents` (une petite pull request, relue par Merve).
2. Propose à Amandine l'événement WebSocket et son contenu public ; elle l'ajoute à `ws-events.ts`.
3. Émets l'événement interne depuis ton service.

Le bus d'événements est global : injecte `AppEventsService` dans n'importe quel service, sans importer son module. `OnAppEvent` vient de `common/events/app-events.service.ts`, et le type `AppEvents` de `common/events/app-events.ts`.

---

## Les variables d'environnement

L'API lit son environnement une seule fois, au démarrage, et le vérifie avec un schéma Zod dans `apps/api/src/common/config/app-config.ts`. Si une variable est incorrecte, l'API refuse de démarrer et liste chaque problème :

```text
Error: Invalid environment variables:
  - API_PORT: Too big: expected number to be <=65535
```

Les modules ne lisent jamais `process.env` eux-mêmes. Ils injectent la configuration vérifiée :

```ts
constructor(@Inject(APP_CONFIG) private readonly config: AppConfig) {}
```

Les variables que l'API lit aujourd'hui :

| Variable                                            | Valeur par défaut                   | À quoi elle sert                                                             |
| --------------------------------------------------- | ----------------------------------- | ---------------------------------------------------------------------------- |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | aucune, obligatoires                | Avec `pnpm dev`, l'API construit son URL de base de données à partir d'elles |
| `DB_PORT`                                           | `5432`                              | Avec `pnpm dev`, le port où `make db` publie la base                         |
| `DATABASE_URL`                                      | construite à partir des précédentes | Définie par `docker-compose.yml` dans Docker ; jamais dans `.env`            |
| `API_PORT`                                          | `3000`                              | Avec `pnpm dev` uniquement : dans Docker, le proxy attend `3000`             |
| `NODE_ENV`                                          | `development`                       | Le mode dans lequel l'API tourne                                             |

Les autres variables de `.env.example` (`HTTPS_PORT`, `HTTP_PORT`) servent à Docker Compose, pas à l'API.

**Pour ajouter une variable** (par exemple la taille maximale d'envoi de Samira) :

1. Ajoute-la à `EnvSchema`, avec son type et, si elle en a une, sa valeur par défaut.
2. Ajoute-la à l'interface `AppConfig` et à l'objet que renvoie `loadConfig`.
3. Ajoute-la à `.env.example` sous un commentaire qui nomme ton groupe. Si elle a une valeur par défaut, laisse la ligne en commentaire.
4. Si l'API en a aussi besoin dans Docker, ajoute-la au service `api` de `docker-compose.yml` (demande à Merve).

---

## Les autres contrats

| Contrat                                                                                         | Où                                                                                                                                                                                     | Propriétaire                                              | Utilisé par                                                                                                  |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Les routes du proxy : `/` web, `/api` REST, `/socket.io` WebSocket                              | `infra/proxy/default.conf.template`                                                                                                                                                    | Merve                                                     | Tout le monde                                                                                                |
| Services, ports, volumes                                                                        | `docker-compose.yml`                                                                                                                                                                   | Merve                                                     | Tout le monde ; le volume uploads (/app/uploads, donné par UPLOAD_DIR) garde les fichiers uploadés de Samira |
| Variables d'environnement                                                                       | `.env.example` et `EnvSchema` ([Les variables d'environnement](#les-variables-denvironnement))                                                                                         | Chaque groupe pour les siennes                            | Tout le monde                                                                                                |
| Schéma de la base _(jour 4)_                                                                    | Schéma Prisma ; chaque groupe ne modifie que ses propres tables, par des migrations                                                                                                    | Relu par Merve                                            | Tout le monde                                                                                                |
| Les adresses des pages                                                                          | Le `apps/web/src/features/<domaine>/routes.tsx` de chaque groupe ; le pied de page mène à `/privacy` et `/terms` ([L'application web](#lapplication-web--pages-et-appels-à-lapi))      | Chaque groupe pour les siennes                            | Tout le monde                                                                                                |
| Traductions                                                                                     | `apps/web/src/i18n/locales/<langue>/<namespace>.json`, un namespace par groupe ([i18n.fr.md](i18n.fr.md))                                                                              | Chaque groupe pour le sien ; `common` et `errors` : Merve | Tout le monde                                                                                                |     | Chaque groupe pour les siennes | —   |
| L'utilisateur connecté d'une requête                                                            | Le garde d'authentification                                                                                                                                                            | Benjamin                                                  | Amandine, Samira                                                                                             |
| Événements internes entre modules                                                               | `AppEvents` dans `apps/api/src/common/events/app-events.ts`                                                                                                                            | Merve                                                     | Tout le monde                                                                                                |
| Une mise à jour en direct et une notification pour chaque création, modification et suppression | Chaque groupe annonce ses changements via `AppEventsService` ; seul le module d'Amandine les envoie via Socket.IO ([Mises à jour en direct](#mises-à-jour-en-direct--qui-envoie-quoi)) | Amandine                                                  | Tout le monde                                                                                                |

La diapositive 18 de la présentation et la section §6.3 de [modules_and_workload.fr.md](../modules_and_workload.fr.md) listent les mêmes contrats, du point de vue de l'équipe.

---

## Modifier un contrat

- **Ajouter** quelque chose que personne n'utilise encore (un code d'erreur, un champ facultatif, un nouvel événement) ne casse rien : une pull request normale, avec le propriétaire comme relecteur.
- **Modifier ou supprimer** quelque chose que d'autres utilisent est un changement cassant. Mets-toi d'abord d'accord avec eux : ouvre une issue **Contract change**, et chaque groupe concerné coche sa case. Ensuite, la pull request met un `!` dans son titre et un pied de message `BREAKING CHANGE:` (CONTRIBUTING §3.2), et tu préviens le groupe directement.

---

## Documenter ses propres contrats

Ce fichier contient la vue d'ensemble, les règles et les contrats de la plateforme (erreurs, identifiants, pagination, événements internes). Chaque groupe documente les contrats qu'il possède dans son propre fichier, à côté de son travail, et le relie ici :

| Fichier                               | Propriétaire | Contient                                                    |
| ------------------------------------- | ------------ | ----------------------------------------------------------- |
| `documentation/contracts/identity.md` | Benjamin     | Le garde d'authentification et l'utilisateur connecté       |
| `documentation/contracts/realtime.md` | Amandine     | Chaque événement WebSocket : son contenu et qui le reçoit   |
| `documentation/contracts/social.md`   | Amandine     | Les routes du profil et des amis                            |
| `documentation/contracts/content.md`  | Samira       | Les schémas des contenus, les routes et les limites d'envoi |

Crée ton fichier quand tu écris ton premier contrat, et mets-le à jour dans la même pull request que le code qu'il décrit.
