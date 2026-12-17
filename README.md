*This project has been created as part of the 42 curriculum by bkaras-g, meelma, agouin, Samira Haddad.*

<!-- Before the evaluation: replace "Samira Haddad" above with her 42 login. -->

**English** · [Français](README.fr.md)

# Showcase Room (ft_transcendence)

> **Temporary README: the project is in progress.** It describes the plan and the state of `main` on December 17, 2026. The team will complete it as the features are merged.

## Description

Showcase Room is a web app where each member has a cosy 2D room and uses it to share what they love. The objects in the room are clickable: the bookshelf opens the books, the vinyl player opens the music, and so on. Visitors explore the room of a friend, see new contents appear live and chat with them.

It is the last project of the 42 common core, built by a team of four.

**Key features planned**

- A room picture with clickable objects for 7 types of content: books, films, music, meditations, photos, games and paintings
- Accounts, profiles, friends and online status
- Live chat and notifications
- Photo uploads with automatic tags, and a search by category or tag
- An interface in English, French and Spanish

## Instructions

### Prerequisites

- `git` and `make`
- Docker with Compose v2, or Podman with `docker-compose`, as on the 42 machines ([setup](documentation/platform/getting-started.md#podman-42-machines))
- Only for local development: Node.js 22.22 or newer, and pnpm

### Run the project

```bash
git clone https://github.com/Komorebi-32/Transcendance.git
cd Transcendance
make
```

Then open **https://localhost:8443**. The browser shows a warning because the certificate is self-signed: accept it once.

The first `make` creates the `.env` file from `.env.example`. The default values work on your machine. To change the password of the database, edit `.env` before the first `make`.

| Command | What it does |
|---|---|
| `make` | Builds and starts everything |
| `make seed` | Adds demo data (run `pnpm install` first) |
| `make dev` | Starts the local development mode on http://localhost:5173 (run `pnpm install` first) |
| `make logs` | Shows the logs |
| `make down` | Stops everything and keeps the data |
| `make clean` | Stops everything and **deletes** the data |

More details and solutions to common problems: [getting-started.md](documentation/platform/getting-started.md).

## Team Information

| Member | Roles | Responsibilities |
|---|---|---|
| Benjamin (bkaras-g) | Project Manager, Product Owner, developer | Accounts and login, design system, room page |
| Merve (meelma) | Developer | Platform: Docker, database, shared code, translations, installable app |
| Amandine (agouin) | Developer | Profiles, friends, chat, live updates, notifications, final README |
| Samira Haddad | Developer | Contents, file upload, search, image tags, moderation, personal data |

The Technical Lead is not chosen yet. Matthieu may add a 3D version of the room if there is time.

## Project Management

- **Task distribution:** each member owns one area from the database to the pages. The groups agree on shared contracts (types, API routes, events) to work in parallel.
- **Tools:** GitHub Issues for the tasks, pull requests with one review before each merge, and automatic checks (format, lint, types, build, tests). The rules are in [CONTRIBUTING.md](CONTRIBUTING.md).
- **Meetings:** decisions and notes are in the [wiki](https://github.com/Komorebi-32/Transcendance/wiki).
- **Communication:** Discord, with a channel for the daily tasks.

## Technical Stack

| Part | Technologies |
|---|---|
| Frontend | React 19, React Router 8, Vite 8, i18next |
| Backend | NestJS 12 on Node.js 22 |
| Database | PostgreSQL 18, with Prisma 7 as the ORM |
| Shared code | TypeScript 6, Zod schemas used by both sides |
| Infrastructure | Docker Compose, nginx (HTTPS), GitHub Actions |
| Tests | Vitest |

**Main choices**

- **One repository for everything:** a change to a shared type and the code that uses it are reviewed together ([decision 0001](documentation/decisions/0001-monorepo-pnpm-typescript.md)).
- **PostgreSQL:** the data is made of linked tables (members, rooms, contents, friends). A JSON column holds the fields that differ from one type of content to another.
- **Prisma:** one schema file that everyone can read, built-in migrations and typed queries ([decision 0002](documentation/decisions/0002-orm-prisma.md)).
- **nginx in front:** only one service is reachable from outside. It handles HTTPS, serves the web app and forwards the requests to the API ([decision 0004](documentation/decisions/0004-docker-stack.md)).

## Database Schema

The nine tables of the required part already exist:

```mermaid
erDiagram
    users ||--o{ oauth_accounts : has
    users ||--o{ sessions : has
    users ||--o| rooms : owns
    users ||--o{ contents : owns
    users ||--o{ files : uploads
    files |o--o{ contents : "attached to"
    contents ||--o{ content_tags : "tagged with"
    users ||--o{ friendships : "requests and receives"
    users ||--o{ messages : "sends and receives"
```

| Table | Key fields |
|---|---|
| `users` | `id` (UUID), `email` (unique), `password_hash`, `display_name`, `avatar_file_id` |
| `oauth_accounts` | `user_id`, `provider`, `provider_user_id` |
| `sessions` | `user_id`, `expires_at` |
| `rooms` | `owner_id` (unique), `slug` (unique), `title`, `visibility` (public, friends only or private) |
| `contents` | `owner_id`, `type` (one of the 7 types), `title`, `creator`, `year`, `rating` (1 to 5), `details` (JSON) |
| `content_tags` | `content_id`, `tag`, `source` (user or AI) |
| `files` | `owner_id`, `mime_type`, `size`, `storage_path` |
| `friendships` | `requester_id`, `addressee_id`, `status` (pending or accepted) |
| `messages` | `sender_id`, `recipient_id`, `body`, `read_at` |

Ids are UUIDs and dates are stored with their time zone. The optional modules will add four tables. All the rules are in [database_schema.md](documentation/database_schema.md).

## Features List

**Available on `main`**

| Feature | What it does | Who |
|---|---|---|
| One-command start | Runs the database, the API and the web app over HTTPS | Merve |
| Database | Creates the nine tables, with migrations and demo data | Merve |
| API base | Validates the requests and returns every error in the same format | Merve |
| Web app base | Pages, navigation, error pages and calls to the API with upload progress | Merve |
| Three languages | English, French and Spanish, with a language switcher | Merve |
| Example feature | A small "notes" page that shows how to add a feature. It will be removed | Merve |

**In progress, on branches**

| Feature | Who |
|---|---|
| File upload with progress | Samira |
| Live connection between the browser and the server (Socket.IO) | Amandine |
| Design system and room picture | Benjamin |

## Modules

The subject requires 14 points. We plan 21: the 7 extra points protect the project if a module is refused, and up to 5 can count as a bonus.

| Module | Type | Points | Why we chose it | Who | Status |
|---|---|---|---|---|---|
| Frameworks, front and back | Major | 2 | A common structure for four people | Merve | Base ready |
| Real-time features | Major | 2 | See new contents and messages live | Amandine | In progress |
| User interaction | Major | 2 | Chat, profiles and friends are the heart of sharing | Amandine | Planned |
| Standard user management | Major | 2 | Each member needs a profile and an avatar | Amandine | Planned |
| ORM | Minor | 1 | Typed and safe access to the database | Merve | Base ready |
| File upload | Minor | 1 | Share photos and artworks | Samira | In progress |
| OAuth 2.0 | Minor | 1 | Log in quickly with a 42 account | Benjamin | Planned |
| Design system | Minor | 1 | A consistent, cosy look on every page | Benjamin | In progress |
| Advanced search | Minor | 1 | Find rooms, members and contents | Samira | Planned |
| Image recognition | Minor | 1 | Automatic tags that feed the search | Samira | Planned |
| **Required part** | | **14** | | | |
| Multiple languages | Minor | 1 | Reach more members | Merve | Base ready |
| Progressive Web App | Minor | 1 | Install the app and use it offline | Merve | Planned |
| Two-factor authentication | Minor | 1 | Protect the accounts | Benjamin | Planned |
| Notifications | Minor | 1 | Follow the activity of friends | Amandine | Planned |
| Additional browsers | Minor | 1 | Reach more members | Amandine | Planned |
| GDPR compliance | Minor | 1 | Let members export and delete their data | Samira | Planned |
| Content moderation AI | Minor | 1 | Keep the chat and the public texts clean | Samira | Planned |
| **Extra part** | | **7** | | | |

The analysis and the workload are in [modules_and_workload.md](documentation/modules_and_workload.md).

## Individual Contributions

This is the state on December 17, 2026, according to the Git history.

- **Benjamin:** planning, module analysis, first database design, Git rules, page plan and French translations of the docs. In progress: design system and room picture.
- **Merve:** the whole technical base (Docker, API, web app, database, translations, automatic checks) and its documentation.
- **Amandine:** live connection with Socket.IO, in progress.
- **Samira:** file upload, in progress.

The team will add the challenges it faced, and how it solved them, at the end of the project.

## Resources

- [React documentation](https://react.dev/)
- [NestJS documentation](https://docs.nestjs.com/)
- [Prisma documentation](https://www.prisma.io/docs)
- [PostgreSQL documentation](https://www.postgresql.org/docs/)
- [Docker Compose documentation](https://docs.docker.com/compose/)
- [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/)
- [Subject of the project](documentation/en.subject.transcenDANCE.pdf) (PDF) and [project documentation](documentation)

### How AI was used

- **Benjamin** uses AI as a teaching assistant, and to generate drafts of the room picture from written prompts. Apart from some rare boilerplate, his code is not generated with AI.
- **This README** was drafted with Claude (Anthropic) from the documentation and the Git history of the project.
- The other members will describe their own use before the evaluation.
