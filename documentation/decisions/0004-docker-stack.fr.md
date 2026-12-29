[English](0004-docker-stack.md) · **Français** (traduction : la version anglaise fait foi)

# 0004 — Stack Docker : trois services, nginx en frontal

- Statut : Acceptée
- Date : 2026-11-27
- Responsable : groupe A, Plateforme et données (Merve)

## Contexte

Le sujet demande que tout le projet démarre avec une seule commande et que chaque connexion utilise HTTPS. La stack doit aussi tourner sur les machines de 42, où `docker` est Podman en mode rootless.

## Décision

Trois services dans `docker-compose.yml`, lancés avec `make` :

- **`db`** — `postgres:18-alpine`, données dans un volume nommé, publié uniquement sur `127.0.0.1`.
- **`api`** — l'app NestJS (`apps/api/Dockerfile`), uniquement sur le réseau interne.
- **`proxy`** — nginx (`infra/proxy/`), le seul service publié : HTTPS sur le port 8443 de l'hôte, HTTP sur le 8080 qui redirige vers HTTPS. Il sert le build React et transmet `/api` et `/socket.io` à l'API.

## Pourquoi

- **Pas de conteneur web séparé.** Après `vite build`, l'app React n'est plus que des fichiers statiques qui tournent dans le navigateur. L'image du proxy les builde dans une première étape et nginx les sert : un conteneur et un saut réseau de moins. L'API exécute du code à chaque requête, donc elle garde son propre conteneur.
- **Ports 8443 et 8080 sur l'hôte.** Les ports sous 1024 demandent les droits root sur l'hôte ; Docker et Podman en mode rootless ne peuvent pas les ouvrir. `HTTPS_PORT=443` marche pour qui fait tourner Docker en root.
- **Certificat généré au démarrage du conteneur, gardé dans un volume.** Une clé dans git ou intégrée à l'image (`RUN openssl …`) serait lisible par toute personne ayant le dépôt ou l'image, et chaque rebuild en créerait une nouvelle. Générée une seule fois dans le volume `certs`, elle ne quitte jamais la machine et le navigateur n'avertit qu'une fois.
- **Healthchecks avec `depends_on: condition: service_healthy`.** Un conteneur démarré n'est pas encore prêt. La chaîne db (`pg_isready`) → api (`/api/health`) → proxy remplace les `sleep` et les boucles de nouvelles tentatives.
- **Le développement local reste `pnpm dev`.** Rebuilder les images à chaque sauvegarde est trop lent ; `make db` ne lance que la base de données pour le travail en local.
- Alternatives : un conteneur `web` qui lance `vite preview` (un conteneur de plus pour servir les mêmes fichiers), les ports 443/80 (échouent en rootless), un certificat dans l'image (un secret dans les couches).

## Conséquences

- Personne n'atteint l'API ou la base de données directement depuis le réseau de l'hôte ; tout passe par le proxy.
- La config nginx écoute en IPv4 et en IPv6 (Podman rootless transmet l'IPv6 dans le conteneur) et retire les lignes IPv6 sur les noyaux sans IPv6.
- Les noms d'images sont entièrement qualifiés (`docker.io/library/…`) pour que Podman n'ait jamais à demander quel registre utiliser.
- Postgres 18 monte son volume sur `/var/lib/postgresql`, et non sur `/var/lib/postgresql/data` comme les versions plus anciennes.
- Le groupe D ajoute le volume `uploads` avec le module d'upload de fichiers.
  _Mise à jour du 2026-12-16 : le groupe A (Merve) l'a ajouté dans #39, parce qu'il demande aussi un changement dans l'image de l'API (le dossier doit appartenir à l'utilisateur `node`)._
