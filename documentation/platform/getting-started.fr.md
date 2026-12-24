[English](getting-started.md) · **Français** (traduction : la version anglaise fait foi)

# Prise en main

_Responsable : groupe A, Plateforme et données (Merve)_

Deux façons de lancer le projet :

|                          | Stack complète en conteneurs                    | Développement local   |
| ------------------------ | ----------------------------------------------- | --------------------- |
| Commande                 | `make`                                          | `pnpm dev`            |
| Sert à                   | L'évaluation, tester la vraie config avec HTTPS | Coder au quotidien    |
| Recharge à la sauvegarde | Non : rebuild avec `make`                       | Oui, instantanément   |
| Ouvrir                   | https://localhost:8443                          | http://localhost:5173 |

Pourquoi la stack est construite ainsi : [décision 0004](../decisions/0004-docker-stack.fr.md).

---

## Lancer la stack complète

**Il te faut :** `git`, `make`, et Docker avec Compose v2, ou Podman avec `docker-compose`, comme sur les machines de 42 (lis d'abord [Podman](#podman-machines-de-42)).

```bash
git clone https://github.com/Komorebi-32/Transcendance.git
cd Transcendance
make
```

Le premier `make` crée `.env` à partir de `.env.example`, builde les images et démarre trois services : `db`, `api` et `proxy`. Ça prend environ une minute la première fois, quelques secondes ensuite.

Ouvre **https://localhost:8443**. Le navigateur prévient que le certificat n'est pas reconnu : il est auto-signé, créé pour `localhost` au premier démarrage. Accepte-le, ou [fais confiance au certificat](#faire-confiance-au-certificat) pour supprimer l'avertissement ; tu dois voir « Showcase Room » et « API: ok ».

| Commande     | Effet                                                                                            |
| ------------ | ------------------------------------------------------------------------------------------------ |
| `make`       | Builde et démarre tout en arrière-plan                                                           |
| `make ps`    | Affiche les services et leur état                                                                |
| `make logs`  | Suit les logs de tous les services (`Ctrl+C` pour sortir)                                        |
| `make down`  | Arrête les conteneurs ; les données et le certificat sont conservés                              |
| `make db`    | Démarre uniquement la base de données et applique les migrations (pour le développement local)   |
| `make dev`   | `make db`, puis `pnpm dev` : le développement local en une commande                              |
| `make seed`  | Remplit la base avec les données de démo (Ada, Bao, Chloé). Sans risque si on le lance deux fois |
| `make clean` | Arrête tout et **supprime** les données de la base, le certificat et les fichiers uploadés       |
| `make re`    | `clean`, puis `make`                                                                             |

Seul le proxy est accessible depuis ta machine : `https://localhost:8443`, et `http://localhost:8080`, qui ne fait que rediriger vers HTTPS. L'API et la base de données restent sur le réseau Docker interne (la base est aussi publiée sur `127.0.0.1` pour le développement local).

## Faire confiance au certificat

À faire une fois par ordinateur, **et avant une évaluation** : Chrome refuse les service workers, dont le mode hors ligne a besoin, sur un site dont il ne reconnaît pas le certificat. Passer l'avertissement ne suffit pas. Pas besoin de `sudo`.

1. Projet lancé, copie le certificat hors du conteneur :

   ```bash
   docker compose exec -T proxy cat /etc/nginx/certs/cert.pem > ~/Downloads/showcase-room-cert.pem
   ```

2. Dans Chrome, ouvre `chrome://certificate-manager`, puis **Custom** sous **Local certificates** (les noms suivent la langue de Chrome). À côté de **Trusted Certificates**, clique sur **Import** et choisis le fichier.
3. Ferme toutes les fenêtres de Chrome, relance-le et ouvre https://localhost:8443 : la barre d'adresse n'affiche plus « Non sécurisé ». Ne plus voir la page d'avertissement ne suffit pas : Chrome se souvient que tu l'as passée.

`make clean` supprime le certificat, donc le `make` suivant en crée un nouveau : importe-le à nouveau. Seul `cert.pem` peut être copié. `key.pem` est la clé privée et ne doit jamais sortir du conteneur.

Chaque navigateur a sa propre liste : l'importer dans Chrome ne change rien pour Chromium. Ce qu'est le mode hors ligne et comment le montrer : [pwa.fr.md](pwa.fr.md).

**Pas de Chrome dans le menu ?** Sur les machines de 42, c'est une application Flatpak : `flatpak run com.google.Chrome`.

## Podman (machines de 42)

Sur les machines de l'école, `docker` est Podman déguisé (« Emulate Docker CLI using podman »). Les commandes `docker` simples marchent telles quelles, mais Compose a besoin du service API de Podman. Démarre-le une fois :

```bash
systemctl --user enable --now podman.socket
```

`enable` le relance à chaque connexion. Si `systemctl --user` n'est pas disponible, démarre-le plutôt pour la session en cours :

```bash
podman system service --time=0 unix:///run/user/$(id -u)/podman/podman.sock &
```

Ici, Podman tourne sans root, donc il ne peut pas utiliser les ports sous 1024. C'est pour ça que les ports par défaut sont 8443 et 8080, et non 443 et 80.

## Développement local

**Il te faut :** Node 22.22 ou plus récent, et pnpm.

```bash
pnpm install
pnpm build      # builde @ft/shared d'abord, puis les apps
pnpm dev        # API sur :3000, web sur :5173 — les deux rechargent à la sauvegarde
```

Le serveur de dev web transmet `/api` à l'API : le navigateur ne parle qu'à http://localhost:5173.

L'API a besoin de la base de données. **`make dev`** fait les deux : il démarre uniquement Postgres dans Docker (publié sur `127.0.0.1:5432`), puis lance `pnpm dev`. La première fois, remplis la base avec les données de démo : `make seed`. Tout sur la base de données : [database.fr.md](database.fr.md).

**Pas de pnpm ?** Si `corepack enable` est introuvable ou interdit (machines de 42), installe pnpm dans ton dossier personnel :

```bash
curl -fsSL https://get.pnpm.io/install.sh | sh -
```

Recharge ensuite les réglages de ton shell, pour qu'il trouve la nouvelle commande : `source ~/.bashrc` pour bash, `source ~/.zshrc` pour zsh, ou ouvre simplement un nouveau terminal. **Tu ne sais pas quel shell tu utilises ?** Lance `echo $0`. Ne te fie pas à l'apparence du prompt : un thème peut faire ressembler bash à zsh.

**Si l'installeur ne marche pas**, utilise le `npm` fourni avec Node, en lui demandant d'installer dans ton dossier personnel plutôt que dans le dossier système (où tu n'as pas les droits) :

```bash
npm config set prefix ~/.local
npm install -g pnpm@10.28.0
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc   # zsh : ~/.zshrc
source ~/.bashrc                                           # zsh : source ~/.zshrc
pnpm -v
```

N'utilise jamais `sudo` pour installer pnpm.

Il peut installer un pnpm plus récent : ce n'est pas grave. pnpm lit `packageManager` dans `package.json` et passe à la version que nous fixons. Ignore son message « Update available ».

## Configuration : `.env`

`.env` est créé à partir de `.env.example` et n'est jamais commité. Change les mots de passe qu'il contient avant de partager quoi que ce soit.

| Variable                                            | Valeur par défaut                             | Utilisée par                                                                           |
| --------------------------------------------------- | --------------------------------------------- | -------------------------------------------------------------------------------------- |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | `transcendence`, `change-me`, `transcendence` | La base de données, et le `DATABASE_URL` de l'API (construit par `docker-compose.yml`) |
| `HTTPS_PORT`                                        | `8443`                                        | Port de l'hôte pour le site                                                            |
| `HTTP_PORT`                                         | `8080`                                        | Port de l'hôte qui redirige vers HTTPS                                                 |
| `DB_PORT`                                           | `5432`                                        | Port de l'hôte pour la base de données, uniquement sur `127.0.0.1`                     |

Une nouvelle variable va aussi dans `.env.example`, avec un commentaire qui nomme le groupe responsable.

## Dépannage

| Tu vois                                                                                              | Cause                                                                                      | Solution                                                                                                  |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| `failed to connect to the docker API at unix:///run/user/…/podman.sock`                              | Le service API de Podman ne tourne pas                                                     | [Podman](#podman-machines-de-42)                                                                          |
| `required variable POSTGRES_USER is missing a value`                                                 | Pas de `.env`                                                                              | Lance `make` (il le crée) ou `cp .env.example .env`                                                       |
| `address already in use` sur 8443, 8080 ou 5432                                                      | Un autre programme utilise ce port                                                         | Change `HTTPS_PORT`, `HTTP_PORT` ou `DB_PORT` dans `.env`                                                 |
| `pnpm: command not found` (aussi sous la forme `/bin/sh: pnpm: command not found` pendant `make db`) | pnpm n'est pas installé                                                                    | [Développement local](#développement-local), « Pas de pnpm ? »                                            |
| `pnpm: command not found` juste après l'avoir installé                                               | Le shell n'a pas rechargé ses réglages, ou ils sont allés dans le fichier de l'autre shell | `echo $0` pour voir ton shell, puis `source ~/.bashrc` ou `source ~/.zshrc`, ou ouvre un nouveau terminal |
| `npm error EACCES` en installant pnpm avec npm                                                       | Pas de droits sur le dossier Node du système                                               | Utilise l'installeur pnpm ci-dessus, jamais `sudo`                                                        |
| Le navigateur avertit à nouveau pour le certificat                                                   | Le volume `certs` a été supprimé (`make clean`)                                            | [Fais confiance au certificat](#faire-confiance-au-certificat) à nouveau                                  |
| Tu veux repartir de zéro                                                                             | —                                                                                          | `make re` (supprime les données de la base), puis `make seed`                                             |
| `Can't reach database server at localhost:5432`                                                      | La base ne tourne pas                                                                      | `make db`, ou utilise `make dev`                                                                          |
| Toute autre erreur de base de données                                                                | —                                                                                          | [database.fr.md, Dépannage](database.fr.md#dépannage)                                                     |
