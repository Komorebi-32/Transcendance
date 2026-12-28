[English](architecture.md) · **Français** (traduction : la version anglaise fait foi)

# Architecture

_Responsable : groupe A, Plateforme et données (Merve)_

Comment les parties de Showcase Room fonctionnent ensemble. Pour chaque fichier et son rôle, voir [base-overview.fr.md](base-overview.fr.md).

## Les conteneurs

`make` lance trois conteneurs. Le proxy est la seule porte d'entrée : le navigateur ne parle jamais directement à l'API ni à la base de données.

```mermaid
flowchart LR
  browser["Navigateur<br/>app React"]
  subgraph docker["Réseau Docker"]
    proxy["proxy<br/>nginx, HTTPS"]
    api["api<br/>NestJS"]
    db[("db<br/>PostgreSQL")]
    uploads[/"volume uploads<br/>fichiers"/]
  end
  browser -- "HTTPS :8443" --> proxy
  proxy -- "/api, /socket.io" --> api
  api -- "Prisma" --> db
  api --> uploads
```

| Conteneur | Rôle                                                                                                                         |
| --------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `proxy`   | Sert l'app React buildée, gère HTTPS, et transmet `/api` et `/socket.io` à l'API                                             |
| `api`     | Toute la logique : vérifie chaque requête, applique les règles, enregistre les données. Applique les migrations au démarrage |
| `db`      | Garde tout sauf les fichiers envoyés, et refuse les données invalides avec ses propres règles                                |

Ils démarrent dans l'ordre, chacun attend que le précédent soit « healthy » : `db`, puis `api`, puis `proxy`. Les données sont dans des volumes, donc remplacer les conteneurs ne les supprime pas ; seul `make clean` le fait.

PostgreSQL écoute aussi sur cet ordinateur seulement (`127.0.0.1`), pour `pnpm dev`.

## Une requête, du clic à la base de données

Un membre ajoute un livre. Voici le chemin de `POST /api/contents`. (Samira construit la page ; la page d'exemple `/notes` fonctionne déjà comme ça.)

```mermaid
sequenceDiagram
  participant P as Page (React)
  participant N as proxy (nginx)
  participant C as Controller
  participant S as Service
  participant D as PostgreSQL
  P->>P: vérifie le formulaire avec le schéma partagé
  P->>N: POST /api/contents
  N->>C: transmet la requête
  C->>C: vérifie le corps avec le même schéma
  C->>S: create(content)
  S->>D: l'enregistre avec Prisma
  D-->>S: la ligne enregistrée
  S-->>C: le contenu
  C-->>P: 201 et le contenu, en JSON
  P->>P: vérifie la réponse avec le schéma partagé
```

- **La page vérifie d'abord** pour répondre vite, **l'API vérifie encore** car n'importe qui peut l'appeler sans notre page. Les deux utilisent le même schéma, de `@ft/shared`.
- **La base de données a le dernier mot :** par exemple, elle refuse une note de 9 même si l'API avait un bug.
- **Chaque erreur a la même forme** (`ApiError`), créée à un seul endroit, le filtre d'erreurs. Une 5xx est aussi écrite dans le log du serveur.

## Les trois paquets

```mermaid
flowchart LR
  web["apps/web<br/>React"] --> shared["packages/shared<br/>types et schémas Zod"]
  api["apps/api<br/>NestJS"] --> shared
```

`apps/web` et `apps/api` ne s'importent jamais. Ce sur quoi les deux doivent être d'accord est dans `@ft/shared`, donc un changement qui casse un côté ne compile pas ([contracts.fr.md](contracts.fr.md)).

## Comment les modules se parlent

Dans l'API, chaque groupe a son module et ne modifie jamais ceux des autres. Un module annonce ce qui s'est passé, sans savoir qui écoute :

```mermaid
flowchart LR
  content["ContentModule<br/>(Samira)"] -- "content.created" --> bus(["bus d'événements interne"])
  bus --> social["SocialModule<br/>(Amandine)"]
  social -- "Socket.IO" --> browsers["Navigateurs connectés"]
```

Seul `SocialModule` parle à Socket.IO. **État au 25 décembre 2026 :** les contenus annoncent `content.created` et la connexion en direct fonctionne, mais rien ne transmet encore l'événement aux navigateurs.

## La sécurité, en bref

| Où              | Ce qui nous protège                                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Proxy           | HTTPS seulement : HTTP est redirigé. Les requêtes de plus de 11 Mo sont refusées                                                |
| API             | Chaque entrée est vérifiée avec un schéma. Pas de SQL écrit à la main avec le texte des membres. Vrai type des fichiers vérifié |
| Réponses        | Une erreur inattendue ne montre rien de l'intérieur du serveur                                                                  |
| Base de données | Ses propres règles, et inaccessible depuis le réseau                                                                            |
| Secrets         | Dans `.env`, jamais dans Git                                                                                                    |

**Pas encore là :** la connexion. En attendant, les fichiers et les contenus appartiennent au membre de démo Ada (cherche `TEMPORARY` dans le code).

## Pourquoi ces choix ?

| Question                                   | Réponse courte                                                              | Détails                                                  |
| ------------------------------------------ | --------------------------------------------------------------------------- | -------------------------------------------------------- |
| Pourquoi un seul dépôt pour tout ?         | Un type partagé et le code qui l'utilise changent dans la même pull request | [0001](../decisions/0001-monorepo-pnpm-typescript.fr.md) |
| Pourquoi Prisma ?                          | Un accès typé à la base, et des migrations gardées dans Git                 | [0002](../decisions/0002-orm-prisma.fr.md)               |
| Pourquoi des UUID ?                        | Des identifiants que personne ne peut deviner en comptant                   | [0003](../decisions/0003-ids-and-timestamps.fr.md)       |
| Pourquoi pas de conteneur pour l'app web ? | Une fois buildée, ce ne sont que des fichiers : nginx les sert              | [0004](../decisions/0004-docker-stack.fr.md)             |
| Pourquoi Socket.IO ?                       | Il se reconnecte tout seul et peut regrouper les membres par room           | [0005](../decisions/0005-Socket-IO.fr.md)                |
