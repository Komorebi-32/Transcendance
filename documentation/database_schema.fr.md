[English](database_schema.md) · **Français** (traduction : la version anglaise fait foi)

# À quoi sert ce doc

Le schéma de la base de données, en deux versions : le **schéma A** pour la partie requise du projet (partie obligatoire + les 14 points core), et le **schéma B** pour la partie requise plus les 7 modules du buffer et le mot de passe oublié. Les modules eux-mêmes sont listés dans [modules_and_workload.fr.md](modules_and_workload.fr.md).

Dernière mise à jour : 29 décembre

# Schéma de la base de données

Sources : l'esquisse du modèle de données dans `ft_transcendence Architecture and Tech Stack Proposal-1.pdf` (« la proposition »), ajustée à notre périmètre MVP, et le plan des modules dans [modules_and_workload.fr.md](modules_and_workload.fr.md) §2.

Hypothèses :
- **Pièce fixe, pas d'objets à placer.** La pièce est une illustration avec des hotspots fixes. Les utilisateurs ajoutent des contenus mais ne les positionnent jamais.
- **PostgreSQL**, comme dans la proposition, avec React + NestJS en TypeScript. L'ORM n'est pas encore choisi.
- **Le schéma B, c'est le schéma A plus des ajouts.** Rien dans le schéma A ne change de forme quand un module du buffer est ajouté, donc le buffer peut être construit module par module sans retravailler les tables core.

## 1. Changements par rapport au schéma de la proposition

| Table de la proposition | Notre statut | Pourquoi |
|---|---|---|
| users, oauth_accounts, sessions | Gardées (schéma A) | Inchangées. |
| rooms | Gardée, simplifiée (schéma A) | Une par utilisateur. On garde owner (unique), slug, title, visibility. On retire `version` : il n'y a pas de sauvegardes de disposition à protéger. |
| catalog_items | Retirée | Pas de meubles à placer. Les hotspots sont fixes et définis dans la config du front. |
| room_objects | Retirée pour l'instant | Pas de positions, de rotation ni d'échelle. Elle peut revenir plus tard sous la forme d'une table qui pointe vers `contents`, sans changer `contents`. |
| contents | Gardée, désormais centrale (schéma A) | C'est exactement ce qu'un visiteur voit. Elle reçoit des colonnes communes plus des attributs par type (§6). |
| content_tags | Ajoutée (schéma A) | Des tags en many-to-many, alimentés par les utilisateurs et par la reconnaissance d'images. |
| guestbook_entries | Retirée | Pas demandée par le sujet ni par nos notes, et elle ajoute un endpoint, une interface et des règles de modération. Le chat, la présence et les contenus en direct suffisent pour le module temps réel. |
| files, friendships, messages | Gardées (schéma A) | Inchangées. |
| account_requests, notifications, user_totp, recovery_codes, moderation_actions | Ajoutées (schéma B seulement) | Nécessaires aux modules du buffer RGPD, notifications, 2FA et modération de contenu (§4). |
| password_resets | Ajoutée (schéma B seulement) | Nécessaire au mot de passe oublié ([décision 0006](decisions/0006-accounts-and-room-access.fr.md)). |

Un hotspot est une entrée de la config du front : `platine vinyle → type "music"`, `bibliothèque → type "book"`, etc. Cliquer dessus appelle l'API avec un filtre de type (par ex. `GET /api/rooms/:slug/contents?type=book`). Une pièce, c'est donc les contenus de son propriétaire plus un réglage de visibilité. La visibilité est appliquée à chaque requête de contenus et de fichiers.

## 2. Les deux schémas en un coup d'œil

| | Schéma A : partie requise | Schéma B : partie requise + buffer |
|---|---|---|
| Modules couverts | Partie obligatoire + les 14 points core | + les 7 modules du buffer et le mot de passe oublié |
| Tables | 9 | 15 (les 9 du schéma A + 6 nouvelles) |
| Nouvelles tables | - | `account_requests`, `notifications`, `user_totp`, `recovery_codes`, `password_resets`, `moderation_actions` |
| Nouvelles colonnes sur les tables du schéma A | - | `users.locale`, `sessions.mfa_verified` |

Quel module a besoin de quoi :

| Module | Bloc | Tables et colonnes utilisées |
|---|---|---|
| Partie obligatoire (auth email + mot de passe, système de gestion des utilisateurs) | Obligatoire | users, sessions |
| Gestion utilisateur standard, Interaction utilisateur | Core | users, files (avatar), friendships, messages |
| OAuth 2.0 | Core | oauth_accounts |
| Fonctionnalités temps réel | Core | messages ; la présence reste en mémoire |
| Upload de fichiers | Core | files |
| Recherche avancée | Core | contents, content_tags |
| Reconnaissance et tagging d'images | Core | content_tags (`source = ai`) |
| Conformité RGPD | Buffer | **account_requests** |
| Système de notifications | Buffer | **notifications** |
| Authentification à deux facteurs | Buffer | **user_totp**, **recovery_codes**, **sessions.mfa_verified** |
| Mot de passe oublié (pas un module) | Avec le buffer | **password_resets** |
| IA de modération de contenu | Buffer | **moderation_actions** |
| Plusieurs langues | Buffer | **users.locale** (les traductions restent dans des fichiers du front) |
| PWA, Navigateurs supplémentaires | Buffer | Rien : aucun changement dans la base |

## 3. Schéma A : partie requise (partie obligatoire + 14 points core)

| Table | Champs clés | Relations et règles |
|---|---|---|
| users | id, email (unique), password_hash (nullable), display_name, bio (nullable), avatar_file_id (nullable), created_at, last_seen_at (optionnel) | Une pièce par utilisateur, créée à l'inscription. L'email est unique, comparé sans tenir compte de la casse. `password_hash` est en Argon2id ou en bcrypt, jamais renvoyé par l'API et jamais écrit dans les logs. Il est null pour les comptes qui n'utilisent que OAuth. `display_name` fait 1 à 50 caractères (`DISPLAY_NAME_MAX_LENGTH` dans `@ft/shared`), à l'inscription comme dans le profil. Un `avatar_file_id` null signifie l'avatar par défaut. `users` et `files` se référencent mutuellement, donc rends la FK de l'avatar nullable avec `ON DELETE SET NULL` et ajoute-la une fois les deux tables créées. |
| oauth_accounts | id, user_id, provider, provider_user_id, created_at | Unique sur (provider, provider_user_id). Un membre ne peut pas lier un compte 42 à un compte email existant : une première connexion 42 avec un email qui a déjà un compte est refusée ([décision 0006](decisions/0006-accounts-and-room-access.fr.md)). Supprimée avec l'utilisateur. |
| sessions | id, user_id, expires_at, created_at | `id` est un long jeton aléatoire (n'en stocker que le hash). Supprimée à la déconnexion. Vérifiée à chaque requête et à chaque handshake WebSocket. Les lignes expirées sont purgées régulièrement. |
| rooms | id, owner_id (unique), slug (unique), title, visibility, theme (optionnel), created_at | `visibility` vaut public, amis seulement ou privé. Le slug est l'URL de partage. Pas de colonne `version`. Il faut un compte pour voir une pièce, quelle qu'elle soit : « public » veut dire tous les membres ([décision 0006](decisions/0006-accounts-and-room-access.fr.md)). |
| contents | id, owner_id, type, title, description, creator, year, rating, file_id (nullable), provider, external_id, source_url, details (JSONB), details_version, created_at, updated_at | `type` est un enum (book, movie, music, meditation, photo, game, painting). `details` est validé avec le schéma de son `type` (§6). `rating` va de 1 à 5. `file_id` doit pointer vers un fichier du même utilisateur. Unique sur (owner_id, provider, external_id) quand `provider` n'est pas null, pour qu'un même film ne puisse pas être ajouté deux fois. La visibilité vient de la pièce du propriétaire. |
| content_tags | content_id, tag, source, confidence (nullable) | Clé primaire (content_id, tag). `source` vaut user ou ai. Les tags sont stockés en minuscules et sans espaces autour. Supprimés avec le contenu. Index sur `tag` pour la recherche. Un utilisateur peut retirer un tag ajouté par l'IA. |
| files | id, owner_id, mime_type, size, storage_path, thumbnail_path, checksum, created_at | Le type et la taille sont validés des deux côtés. Stockés hors de la racine web et servis uniquement par le backend, après un contrôle d'accès qui suit la visibilité de la pièce qui les affiche. Le fichier sur le disque est supprimé avec sa ligne. Référencé par `contents.file_id` et `users.avatar_file_id`. |
| friendships | id, requester_id, addressee_id, status, created_at | Unique sur la paire non ordonnée, pour que A→B et B→A ne puissent pas exister ensemble (par ex. un index unique sur le plus petit et le plus grand des deux ids). `status` vaut pending ou accepted. requester ≠ addressee (contrainte check). L'acceptation se fait dans une transaction. Chacun des deux peut retirer une amitié, et une demande en attente peut être annulée ou refusée en supprimant la ligne. |
| messages | id, sender_id, recipient_id, body, created_at, read_at (nullable) | Chat direct entre deux utilisateurs. sender ≠ recipient. La longueur du corps est limitée. Enregistré d'abord, puis diffusé par le WebSocket. Index sur (sender_id, recipient_id, created_at) pour l'historique. |

Ce qui n'est pas stocké dans la base :
- **La présence et le statut en ligne** vivent en mémoire dans le hub WebSocket. `last_seen_at` est optionnel, si tu veux afficher « vu pour la dernière fois ».
- **Les hotspots** sont de la configuration du front.
- **Les traductions** restent dans des fichiers du front.

```mermaid
erDiagram
    users ||--o{ oauth_accounts : "possède"
    users ||--o{ sessions : "possède"
    users ||--|| rooms : "est propriétaire de"
    users ||--o{ contents : "est propriétaire de"
    users ||--o{ files : "uploade"
    files |o--o{ contents : "attaché à"
    contents ||--o{ content_tags : "tagué avec"
    users ||--o{ friendships : "demande"
    users ||--o{ friendships : "reçoit"
    users ||--o{ messages : "envoie"
    users ||--o{ messages : "reçoit"
```

## 4. Schéma B : partie requise + modules du buffer

Le schéma B garde toutes les tables du schéma A inchangées et ajoute ce qui suit.

### 4.1 Nouvelles tables

| Table | Module | Champs clés | Relations et règles |
|---|---|---|---|
| account_requests | RGPD | id, user_id, kind, token_hash, created_at, expires_at, confirmed_at (nullable) | `kind` vaut export ou deletion. Le jeton est à usage unique, stocké haché, envoyé par email et valable peu de temps. Un export ou une suppression ne s'exécute qu'après confirmation. Une suppression retire les lignes de l'utilisateur dans toutes les tables et ses fichiers sur le disque. Ce qui arrive à ses messages dans l'historique de l'autre personne (suppression ou anonymisation) se décide avec ce module. |
| notifications | Système de notifications | id, recipient_id, actor_id (nullable), type, payload (JSONB), created_at, read_at (nullable) | Une ligne par destinataire. `type` est un enum (demande d'ami, ami accepté, nouveau message, contenu créé, modifié ou supprimé, avertissement de modération...). `payload` contient ce que la notification affiche et ce vers quoi elle mène (par ex. l'id et le titre du contenu), pour qu'elle garde son sens après la suppression de l'élément. Créée dans la même transaction que l'action qui la provoque, puis poussée par le WebSocket. Index sur (recipient_id, read_at, created_at) pour la liste des non lues. Supprimée avec le destinataire ; `actor_id` passe à null si le compte de l'auteur de l'action est supprimé. |
| user_totp | 2FA | user_id (clé primaire), secret_encrypted, enabled_at (nullable), last_used_step (nullable), created_at | Au plus une par utilisateur. Le secret TOTP est chiffré avec une clé de `.env`, jamais stocké en clair et jamais renvoyé après la configuration. `enabled_at` n'est rempli qu'une fois que l'utilisateur a confirmé un premier code, pour qu'une configuration inachevée ne le bloque pas. `last_used_step` refuse un code déjà utilisé dans la même fenêtre de 30 secondes. Supprimée avec l'utilisateur, ou quand il désactive la 2FA. |
| recovery_codes | 2FA | id, user_id, code_hash, created_at, used_at (nullable) | Plusieurs par utilisateur, créés à l'activation de la 2FA et affichés une seule fois. Seul leur hash est stocké. Chaque code sert une fois, à la place du code de l'app. `user_id` pointe vers `user_totp`, donc les codes sont supprimés avec elle. |
| password_resets | Mot de passe oublié | id, user_id, token_hash, created_at, expires_at, used_at (nullable) | Le jeton est à usage unique, stocké haché, envoyé par email et valable peu de temps. La réponse est la même que l'email ait un compte ou non. Changer le mot de passe avec le lien déconnecte le membre de tous ses appareils : quelqu'un qui a volé le compte est donc déconnecté aussi. Un membre qui se connecte avec 42 n'a pas de mot de passe : l'email lui dit de se connecter avec 42, sans lien. Possédée par le groupe B, comme les autres tables de connexion. Supprimée avec l'utilisateur. |
| moderation_actions | IA de modération de contenu | id, user_id, target_kind, content_id (nullable), action, reason, score (nullable), created_at | Une ligne par décision automatique : le journal derrière « auto moderation, auto deletion, auto warning ». `target_kind` vaut message, profile ou content. `content_id` n'est rempli que quand le texte d'un contenu existant est modifié. `action` vaut rejected ou warned. `reason` est la catégorie renvoyée par le modèle (par ex. violence, haine, harcèlement). Un texte refusé n'est pas stocké. Quand le module de notifications existe, chaque avertissement crée aussi une notification pour l'auteur. |

### 4.2 Nouvelles colonnes sur les tables du schéma A

| Colonne | Module | Règles |
|---|---|---|
| users.locale (nullable) | Plusieurs langues | La langue préférée du membre (par ex. `fr`, `en`, `es`), utilisée par l'interface et par les emails comme les confirmations RGPD. Null signifie « utiliser la langue du navigateur ». |
| sessions.mfa_verified | 2FA | Faux après l'étape du mot de passe pour un utilisateur qui a activé la 2FA. Tant qu'il n'est pas vrai, la session ne peut appeler que l'endpoint « vérifier le code », avec un code de l'app ou un code de récupération. Toujours vrai pour les utilisateurs sans 2FA. |

Aucune colonne de statut n'est nécessaire : les messages du chat, les textes du profil et les textes des contenus sont vérifiés avant d'être enregistrés, et refusés s'ils sont signalés (c'est journalisé dans `moderation_actions`). Les images ne sont pas vérifiées (décidé le 11 déc.).

### 4.3 Diagramme

```mermaid
erDiagram
    users ||--o{ oauth_accounts : "possède"
    users ||--o{ sessions : "possède"
    users ||--|| rooms : "est propriétaire de"
    users ||--o{ contents : "est propriétaire de"
    users ||--o{ files : "uploade"
    files |o--o{ contents : "attaché à"
    contents ||--o{ content_tags : "tagué avec"
    users ||--o{ friendships : "demande"
    users ||--o{ friendships : "reçoit"
    users ||--o{ messages : "envoie"
    users ||--o{ messages : "reçoit"
    users ||--o{ account_requests : "fait (RGPD)"
    users ||--o{ notifications : "reçoit (notifications)"
    users |o--o{ notifications : "déclenche (notifications)"
    users ||--o| user_totp : "se sécurise avec (2FA)"
    user_totp ||--o{ recovery_codes : "possède (2FA)"
    users ||--o{ password_resets : "fait (mot de passe oublié)"
    users ||--o{ moderation_actions : "fait l'objet de (modération)"
    contents |o--o{ moderation_actions : "concerne (modération)"
```

Les types de données (ids uuid ou serial, types de timestamp, enums) ne sont pas fixés ici. Fixe-les une fois l'ORM choisi, puisque le README exige les champs clés **et** les types de données.

## 5. Une seule table `contents`

Une seule table, pas une par type. Tous les types partagent la propriété, la visibilité, les tags, la recherche et le panneau de détail, et une seule table signifie une seule vraie cible de clé étrangère et pas de requêtes `UNION`.

## 6. Attributs propres à chaque type (pages pour les livres, technique pour les peintures)

| Option | Comment | Verdict |
|---|---|---|
| **A. Colonne JSONB validée par type (recommandée)** | Une colonne JSONB `details` contient les attributs propres au type. L'app la valide avec un schéma choisi selon `type`. | Flexible, une seule table, facile à expliquer. La base n'impose pas la forme, donc la validation dans le code est obligatoire. |
| B. Colonnes nullables clairsemées | `pages`, `medium`, `camera`, ... toutes sur `contents`, à `NULL` quand elles ne s'appliquent pas. | Bien pour 2 ou 3 attributs. Avec 7 types, la table devient large et pleine de `NULL`, et on ne sait plus quelles colonnes vont avec quel type. |
| C. Table de base + tables de détail 1:1 | `contents` plus `book_details`, `painting_details`, ... | La plus stricte (colonnes typées, contraintes dans la base). Plus de tables, de jointures et de migrations pour chaque nouveau type. N'y passer que si les contraintes dans la base deviennent importantes. |
| D. Entité-attribut-valeur | Une table de lignes (contenu, nom d'attribut, valeur). | À éviter. Les requêtes et la validation sont pénibles, et c'est difficile à expliquer à l'évaluation. |

**Règle pratique pour savoir ce qui va où :**
- **Une vraie colonne** si l'attribut s'applique à la plupart des types, ou sert à trier, filtrer ou chercher sur tous les contenus. Ça donne `title`, `description`, `creator` (auteur, réalisateur, artiste, photographe, développeur), `year`, et la note personnelle du propriétaire, `rating` (1-5).
- **La table des tags** pour tout ce qui ressemble à une liste et se partage, comme les genres et les thèmes. C'est aussi là que la reconnaissance d'images écrit ses labels.
- **Le JSONB `details`** pour le reste, c'est-à-dire les attributs qui n'ont de sens que pour un ou deux types.

Attributs suggérés par type :

| Type | Colonnes partagées | `details` (propre au type) |
|---|---|---|
| book | title, creator (auteur), year, rating | pages, isbn, publisher, language |
| movie | title, creator (réalisateur), year, rating | runtime_min, language |
| music | title, creator (artiste), year, rating | album, duration_sec, kind (track / album / playlist), platform |
| meditation | title, creator (enseignant ou source), rating | duration_min, technique |
| photo | title, creator (photographe), year, rating | camera, location, taken_at |
| game | title, creator (développeur), year, rating | platform, hours_played |
| painting / drawing | title, creator (artiste), year, rating | medium, width_cm, height_cm |

Les fournisseurs externes entrent dans la même forme : l'intégration des médias stocke `provider` et `external_id` dans leurs propres colonnes, et normalise les métadonnées récupérées dans les colonnes partagées et dans `details`.

**Valide avec une union discriminée**, pour que chaque type ait ses propres attributs autorisés (cet exemple utilise Zod ; vérifie la doc actuelle pour l'API exacte) :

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

- **Partage les schémas entre le front et le back** dans un seul package TypeScript. Ça répond à l'exigence de « validation des deux côtés » du sujet, avec une seule source de vérité. `.strict()` refuse les clés inconnues, pour que le JSON ne devienne pas un fourre-tout.
- **Génère les formulaires à partir des mêmes définitions.** Une petite config de champs par type (label, type de champ, validation) peut générer le formulaire « ajouter un contenu » et le panneau de détail. Ajouter un attribut ne touche alors qu'un seul endroit.
- **Indexe à la demande.** Si la recherche ou les filtres commencent à utiliser un champ JSON (par ex. `medium`), PostgreSQL peut l'indexer (`details->>'medium'`). S'il s'avère nécessaire partout, promeus-le en vraie colonne.
- **README.** Documente `contents` et ce tableau des attributs par type dans la section Database Schema, pour qu'un évaluateur voie un schéma clair même si une partie vit en JSON.
