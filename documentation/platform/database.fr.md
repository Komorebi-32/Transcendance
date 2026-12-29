[English](database.md) · **Français** (traduction : la version anglaise fait foi)

# Base de données

_Responsable : groupe A, Plateforme et données (Merve)_

PostgreSQL 18, utilisé via Prisma 7.10. Les tables et leurs règles viennent de [database_schema.fr.md](../database_schema.fr.md) ; cette page explique comment les utiliser et les modifier. Pourquoi Prisma : [décision 0002](../decisions/0002-orm-prisma.fr.md). Identifiants et dates : [décision 0003](../decisions/0003-ids-and-timestamps.fr.md).

---

## Où sont les choses

```
apps/api/
├─ prisma.config.ts            réglages de Prisma : schéma, migrations, seed, URL de la base
├─ prisma/
│  ├─ schema.prisma            les tables, dans le langage de Prisma
│  ├─ migrations/              un dossier par changement, appliqués dans l'ordre
│  └─ seed.ts                  les données de démo
└─ src/
   ├─ common/env.ts            lit .env et construit l'URL de la base
   ├─ common/prisma/           PrismaService, et la vérification que les enums correspondent à @ft/shared
   └─ generated/prisma/        le client généré (pas dans git : `prisma generate` le reconstruit)
packages/shared/src/enums.ts   les enums de la base, pour Zod et l'application web
```

## Commandes

Démarre d'abord la base : make db (ou make dev, qui l'inclut). Il applique aussi toute migration pas encore appliquée, y compris celles des autres après un git pull.

| Commande                                                        | Fait                                                                                                                                                    |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `make seed`                                                     | Remplit la base avec les données de démo : Ada, Bao et Chloé, leurs chambres, des contenus, une amitié et un chat. Sans risque si on le lance deux fois |
| `pnpm db studio`                                                | Parcourir et modifier les tables dans le navigateur                                                                                                     |
| `pnpm db migrate dev --name <quoi>`                             | Crée une migration à partir de ton changement de schéma et l'applique                                                                                   |
| `pnpm db generate`                                              | Reconstruit le client après avoir récupéré le changement de schéma de quelqu'un                                                                         |
| `pnpm db validate`                                              | Vérifie `schema.prisma`                                                                                                                                 |
| `docker compose exec db psql -U transcendence -d transcendence` | Accès SQL direct (avec les valeurs de ton `.env`)                                                                                                       |

`pnpm db …` est un raccourci pour `pnpm --filter @ft/api exec prisma …`.

## Les tables (schéma A)

Absente du diagramme : `notes`, la table de la fonctionnalité d'exemple temporaire ([adding-a-feature.fr.md](adding-a-feature.fr.md)), sans lien avec les autres.

Le diagramme est généré à partir de `schema.prisma`. Chaque trait entre deux tables est une clé étrangère : la patte d'oie (`{`) est le côté « plusieurs », `|` veut dire exactement un, `o` veut dire facultatif.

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

| Table                                 | Propriétaire | Contient                                                            |
| ------------------------------------- | ------------ | ------------------------------------------------------------------- |
| `users`, `oauth_accounts`, `sessions` | Benjamin (B) | Les comptes, les connexions 42/Google, les sessions actives         |
| `rooms`                               | Benjamin (B) | Une chambre par membre, son slug et sa visibilité                   |
| `contents`, `content_tags`, `files`   | Samira (D)   | Les éléments partagés des 7 types, leurs tags, les fichiers envoyés |
| `friendships`, `messages`             | Amandine (C) | Les amis et les demandes, le chat privé                             |

Les colonnes de profil de `users` (`display_name`, `bio`, `avatar_file_id`) font exception : elles appartiennent à Amandine (C), qui porte la gestion utilisateur standard. Benjamin garde le reste de la table : e-mail, mot de passe et données de connexion. Décidé le 11 déc. : `users` reste une seule table avec deux propriétaires, au lieu d'être découpée. L'ORM reste simple, avec un seul modèle `User`, et les deux parties servent à des moments différents : d'abord le compte, ensuite le profil.

Chaque groupe ne modifie que ses propres tables (modules_and_workload.fr.md §6.4). Merve relit chaque migration.

**Conventions** (toutes les tables) : identifiants UUID v7, dates `timestamptz`, noms en snake_case en SQL et en camelCase en TypeScript (`owner_id` ↔ `ownerId`, via `@map`).

**Enums** : `ContentType`, `RoomVisibility`, `FriendshipStatus`, `TagSource`. Ils existent dans `schema.prisma` et dans `packages/shared/src/enums.ts` ; le build de l'API échoue si les deux diffèrent.

**Règles dans la base**, ajoutées à la main dans la première migration parce que Prisma ne sait pas les exprimer :

- une seule amitié par paire de membres, quel que soit le sens
- personne ne peut s'ajouter soi-même en ami ni s'envoyer un message
- `rating` est entre 1 et 5
- les e-mails sont stockés en minuscules

L'API vérifie les mêmes règles avec Zod d'abord, pour donner une erreur claire ; la base est la dernière ligne de défense.

## Utiliser la base dans ton module

Injecte `PrismaService` dans ton service. Il est global : pas besoin d'importer un module.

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

- **Choisis les champs que tu renvoies** avec `select`. N'envoie jamais `passwordHash` ni `tokenHash` au navigateur.
- **Plusieurs écritures qui vont ensemble** se font dans `this.prisma.$transaction(async (tx) => { … })` : soit toutes réussissent, soit aucune.
- **Les dates** reviennent en objets `Date` : convertis-les avec `.toISOString()` avant de les envoyer (contracts.md).
- **Mises à jour en direct** : n'annonce un changement qu'une fois l'écriture réussie (contracts.md, « Live updates »).

## Modifier le schéma

1. Modifie `apps/api/prisma/schema.prisma`, uniquement tes propres tables.
2. Lance `pnpm db migrate dev --name add_room_theme` (un nom court qui dit ce qui change), puis `pnpm db generate` pour que ton code voie les nouveaux champs.
3. **Lis le `migration.sql` généré.** Vérifie qu'il fait ce que tu voulais, et qu'il ne supprime rien sans que tu l'aies voulu.
4. Si tu as changé un enum, change aussi `packages/shared/src/enums.ts` ; `pnpm typecheck` te dit s'ils diffèrent.
5. Commite `schema.prisma` et le nouveau dossier de migration ensemble, dans le même commit.

**Règles :**

- **Ne modifie et ne supprime jamais une migration déjà sur `main`.** Les autres l'ont appliquée. Pour changer quelque chose, ajoute une nouvelle migration.
- **Une règle que Prisma ne sait pas exprimer** (une contrainte, un index spécial) : lance `pnpm db migrate dev --create-only --name <quoi>`, ajoute ton SQL à la fin du fichier généré, puis lance `pnpm db migrate dev` pour l'appliquer.
- **Si `migrate dev` demande de réinitialiser la base**, ta base locale ne correspond plus aux migrations (souvent après un changement de branche). Sur ta machine, tu peux accepter sans risque : tu ne perds que des données locales. Relance `make seed` ensuite.
- **Après avoir récupéré le changement de schéma de quelqu'un**, lance `pnpm db migrate dev` pour appliquer sa migration, puis `pnpm db generate` pour reconstruire le client.

## Dans Docker

Quand le conteneur `api` démarre, il lance `prisma migrate deploy` avant l'API : chaque migration pas encore appliquée l'est, donc `make` sur une machine neuve crée toutes les tables. `migrate deploy` ne crée jamais de migration et ne pose jamais de question. Au démarrage suivant, il affiche « No pending migrations to apply ».

Les données de démo ne sont pas chargées automatiquement : lance `make seed` une fois la stack démarrée.

## Dépannage

| Tu vois                                                                                                   | Cause                                               | Solution                         |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | -------------------------------- |
| `Database settings missing: set POSTGRES_USER…`                                                           | Pas de `.env`                                       | `cp .env.example .env`           |
| `Can't reach database server at localhost:5432`                                                           | La base ne tourne pas                               | `make db`                        |
| `The table public.users does not exist`                                                                   | Les migrations ne sont pas appliquées à cette base  | `pnpm db migrate dev`            |
| `Module '…/generated/prisma/client' not found`, ou une erreur de type sur un champ que tu viens d'ajouter | Le client n'est pas à jour                          | `pnpm db generate`               |
| `Type 'true' is not assignable to type 'never'` dans `enums.check.ts`                                     | Un enum diffère entre `schema.prisma` et `enums.ts` | Rends les deux listes identiques |
