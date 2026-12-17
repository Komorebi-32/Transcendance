*Ce projet a été réalisé dans le cadre du cursus de 42 par bkaras-g, meelma, agouin, Samira Haddad.*

[English](README.md) · **Français** (traduction : la version anglaise fait foi)

# Showcase Room (ft_transcendence)

> **README temporaire : le projet est en cours.** Il décrit le plan et l'état de `main` au 17 décembre 2026. L'équipe le complétera au fur et à mesure des fonctionnalités.

## Description

Showcase Room est une application web où chaque membre a une pièce 2D chaleureuse, dans laquelle il partage ce qu'il aime. Les objets de la pièce sont cliquables : la bibliothèque ouvre les livres, le tourne-disque ouvre la musique, etc. Les visiteurs explorent la pièce d'un ami, voient les nouveaux contenus apparaître en direct et discutent avec lui.

C'est le dernier projet du tronc commun de 42, réalisé par une équipe de quatre personnes.

**Fonctionnalités prévues**

- Une image de la pièce avec des objets cliquables pour 7 types de contenus : livres, films, musique, méditations, photos, jeux et peintures
- Comptes, profils, amis et statut en ligne
- Chat en direct et notifications
- Envoi de photos avec des tags automatiques, et recherche par catégorie ou par tag
- Interface en anglais, en français et en espagnol

## Instructions

### Prérequis

- `git` et `make`
- Docker avec Compose v2, ou Podman avec `docker-compose`, comme sur les machines de 42 ([installation](documentation/platform/getting-started.fr.md))
- Seulement pour le développement local : Node.js 22.22 ou plus récent, et pnpm

### Lancer le projet

```bash
git clone https://github.com/Komorebi-32/Transcendance.git
cd Transcendance
make
```

Ouvre ensuite **https://localhost:8443**. Le navigateur affiche un avertissement, car le certificat est auto-signé : accepte-le une fois.

Le premier `make` crée le fichier `.env` à partir de `.env.example`. Les valeurs par défaut fonctionnent sur ta machine. Pour changer le mot de passe de la base de données, modifie `.env` avant le premier `make`.

| Commande | Effet |
|---|---|
| `make` | Construit et démarre tout |
| `make seed` | Ajoute des données de démonstration (lance d'abord `pnpm install`) |
| `make dev` | Démarre le développement local sur http://localhost:5173 (lance d'abord `pnpm install`) |
| `make logs` | Affiche les logs |
| `make down` | Arrête tout et garde les données |
| `make clean` | Arrête tout et **supprime** les données |

Plus de détails et solutions aux problèmes courants : [getting-started.fr.md](documentation/platform/getting-started.fr.md).

## Équipe

| Membre | Rôles | Responsabilités |
|---|---|---|
| Benjamin (bkaras-g) | Project Manager, Product Owner, développement | Comptes et connexion, design system, page de la pièce |
| Merve (meelma) | Développement | Plateforme : Docker, base de données, code partagé, traductions, application installable |
| Amandine (agouin) | Développement | Profils, amis, chat, mises à jour en direct, notifications, README final |
| Samira Haddad | Développement | Contenus, envoi de fichiers, recherche, tags d'images, modération, données personnelles |

Le Technical Lead n'est pas encore choisi. Matthieu ajoutera peut-être une version 3D de la pièce s'il reste du temps.

## Gestion de projet

- **Répartition :** chaque membre est responsable d'un domaine, de la base de données jusqu'aux pages. Les groupes s'accordent sur des contrats partagés (types, routes d'API, événements) pour travailler en parallèle.
- **Outils :** GitHub Issues pour les tâches, des pull requests relues par une personne avant chaque merge, et des vérifications automatiques (format, lint, types, build, tests). Les règles sont dans [CONTRIBUTING.fr.md](CONTRIBUTING.fr.md).
- **Réunions :** les décisions et les notes sont dans le [wiki](https://github.com/Komorebi-32/Transcendance/wiki).
- **Communication :** Discord, avec un canal pour les tâches du jour.

## Stack technique

| Partie | Technologies |
|---|---|
| Frontend | React 19, React Router 8, Vite 8, i18next |
| Backend | NestJS 12 sur Node.js 22 |
| Base de données | PostgreSQL 18, avec Prisma 7 comme ORM |
| Code partagé | TypeScript 6, schémas Zod utilisés des deux côtés |
| Infrastructure | Docker Compose, nginx (HTTPS), GitHub Actions |
| Tests | Vitest |

**Choix principaux**

- **Un seul dépôt :** une modification d'un type partagé et le code qui l'utilise sont relus ensemble ([décision 0001](documentation/decisions/0001-monorepo-pnpm-typescript.fr.md)).
- **PostgreSQL :** les données sont des tables liées entre elles (membres, pièces, contenus, amis). Une colonne JSON contient les champs qui changent d'un type de contenu à l'autre.
- **Prisma :** un seul fichier de schéma lisible par tous, des migrations intégrées et des requêtes typées ([décision 0002](documentation/decisions/0002-orm-prisma.fr.md)).
- **nginx en entrée :** un seul service est accessible de l'extérieur. Il gère HTTPS, sert l'application web et transmet les requêtes à l'API ([décision 0004](documentation/decisions/0004-docker-stack.fr.md)).

## Schéma de la base de données

Les neuf tables de la partie obligatoire existent déjà :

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

| Table | Champs principaux |
|---|---|
| `users` | `id` (UUID), `email` (unique), `password_hash`, `display_name`, `avatar_file_id` |
| `oauth_accounts` | `user_id`, `provider`, `provider_user_id` |
| `sessions` | `user_id`, `expires_at` |
| `rooms` | `owner_id` (unique), `slug` (unique), `title`, `visibility` (publique, amis seulement ou privée) |
| `contents` | `owner_id`, `type` (un des 7 types), `title`, `creator`, `year`, `rating` (1 à 5), `details` (JSON) |
| `content_tags` | `content_id`, `tag`, `source` (membre ou IA) |
| `files` | `owner_id`, `mime_type`, `size`, `storage_path` |
| `friendships` | `requester_id`, `addressee_id`, `status` (en attente ou acceptée) |
| `messages` | `sender_id`, `recipient_id`, `body`, `read_at` |

Les identifiants sont des UUID et les dates sont enregistrées avec leur fuseau horaire. Les modules optionnels ajouteront quatre tables. Toutes les règles sont dans [database_schema.fr.md](documentation/database_schema.fr.md).

## Fonctionnalités

**Disponibles sur `main`**

| Fonctionnalité | Description | Qui |
|---|---|---|
| Démarrage en une commande | Lance la base de données, l'API et l'application web en HTTPS | Merve |
| Base de données | Crée les neuf tables, avec des migrations et des données de démonstration | Merve |
| Base de l'API | Valide les requêtes et renvoie toutes les erreurs dans le même format | Merve |
| Base de l'application web | Pages, navigation, pages d'erreur et appels à l'API avec la progression des envois | Merve |
| Trois langues | Anglais, français et espagnol, avec un sélecteur de langue | Merve |
| Exemple | Une petite page « notes » qui montre comment ajouter une fonctionnalité. Elle sera supprimée | Merve |

**En cours, sur des branches**

| Fonctionnalité | Qui |
|---|---|
| Envoi de fichiers avec progression | Samira |
| Connexion en direct entre le navigateur et le serveur (Socket.IO) | Amandine |
| Design system et image de la pièce | Benjamin |

## Modules

Le sujet demande 14 points. Nous en prévoyons 21 : les 7 points en plus protègent le projet si un module est refusé, et 5 au maximum peuvent compter en bonus.

| Module | Type | Points | Pourquoi ce choix | Qui | État |
|---|---|---|---|---|---|
| Frameworks, front et back | Majeur | 2 | Une structure commune pour quatre personnes | Merve | Base prête |
| Temps réel | Majeur | 2 | Voir les nouveaux contenus et les messages en direct | Amandine | En cours |
| Interactions entre membres | Majeur | 2 | Le chat, les profils et les amis sont au cœur du partage | Amandine | Prévu |
| Gestion standard des utilisateurs | Majeur | 2 | Chaque membre a besoin d'un profil et d'un avatar | Amandine | Prévu |
| ORM | Mineur | 1 | Un accès typé et sûr à la base de données | Merve | Base prête |
| Envoi de fichiers | Mineur | 1 | Partager des photos et des œuvres | Samira | En cours |
| OAuth 2.0 | Mineur | 1 | Se connecter vite avec un compte 42 | Benjamin | Prévu |
| Design system | Mineur | 1 | Un style cohérent et chaleureux sur toutes les pages | Benjamin | En cours |
| Recherche avancée | Mineur | 1 | Trouver des pièces, des membres et des contenus | Samira | Prévu |
| Reconnaissance d'images | Mineur | 1 | Des tags automatiques qui alimentent la recherche | Samira | Prévu |
| **Partie obligatoire** | | **14** | | | |
| Plusieurs langues | Mineur | 1 | Toucher plus de membres | Merve | Base prête |
| Progressive Web App | Mineur | 1 | Installer l'application et l'utiliser hors ligne | Merve | Prévu |
| Double authentification | Mineur | 1 | Protéger les comptes | Benjamin | Prévu |
| Notifications | Mineur | 1 | Suivre l'activité de ses amis | Amandine | Prévu |
| Navigateurs supplémentaires | Mineur | 1 | Toucher plus de membres | Amandine | Prévu |
| Conformité RGPD | Mineur | 1 | Permettre aux membres d'exporter et de supprimer leurs données | Samira | Prévu |
| Modération par IA | Mineur | 1 | Garder un chat et des textes publics corrects | Samira | Prévu |
| **Partie supplémentaire** | | **7** | | | |

L'analyse et la charge de travail sont dans [modules_and_workload.fr.md](documentation/modules_and_workload.fr.md).

## Contributions individuelles

Voici l'état au 17 décembre 2026, d'après l'historique Git.

- **Benjamin :** planification, analyse des modules, première version du schéma de la base de données, règles Git, plan des pages et traduction des docs en français. En cours : design system et image de la pièce.
- **Merve :** toute la base technique (Docker, API, application web, base de données, traductions, vérifications automatiques) et sa documentation.
- **Amandine :** connexion en direct avec Socket.IO, en cours.
- **Samira :** envoi de fichiers, en cours.

L'équipe ajoutera les difficultés rencontrées, et leurs solutions, à la fin du projet.

## Ressources

- [Documentation de React](https://react.dev/)
- [Documentation de NestJS](https://docs.nestjs.com/)
- [Documentation de Prisma](https://www.prisma.io/docs)
- [Documentation de PostgreSQL](https://www.postgresql.org/docs/)
- [Documentation de Docker Compose](https://docs.docker.com/compose/)
- [Conventional Commits](https://www.conventionalcommits.org/fr/v1.0.0/)
- [Sujet du projet](documentation/en.subject.transcenDANCE.pdf) (PDF, en anglais) et [documentation du projet](documentation)

### Utilisation de l'IA

- **Benjamin** utilise l'IA comme assistant pédagogique, et pour générer des brouillons de l'image de la pièce à partir de prompts écrits. À part de rares morceaux de code répétitif, son code n'est pas généré par IA.
- **Ce README** a été rédigé avec Claude (Anthropic) à partir de la documentation et de l'historique Git du projet.
- Les autres membres décriront leur propre utilisation avant l'évaluation.
