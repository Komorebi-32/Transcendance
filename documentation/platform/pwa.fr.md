[English](pwa.md) · **Français** (traduction : la version anglaise fait foi)

# Application installable et mode hors ligne (PWA)

_Responsable : groupe A, Plateforme et données (Merve)_

Showcase Room est une Progressive Web App : les membres peuvent l'installer, et l'application installée s'ouvre sans connexion.

## Comment ça marche

| Fichier                              | Rôle                                                                                              |
| ------------------------------------ | ------------------------------------------------------------------------------------------------- |
| `apps/web/public/manifest.json`      | Nom, couleurs et icônes : ce qu'il faut au navigateur pour installer le site                      |
| `apps/web/service-worker/sw.js`      | Le service worker : garde les fichiers de l'application et répond quand il n'y a pas de connexion |
| `apps/web/service-worker/plugin.ts`  | À la fin d'un build, écrit `dist/sw.js` avec la liste des fichiers et une version                 |
| `apps/web/src/app/service-worker.ts` | Démarre le service worker, seulement dans l'application installée                                 |

Ce que le service worker fait de chaque requête :

| Requête                                        | Réponse                                                                           |
| ---------------------------------------------- | --------------------------------------------------------------------------------- |
| Une page                                       | Le réseau d'abord, donc le dernier build. Sans connexion : la copie gardée        |
| Un fichier de l'application (JS, CSS, polices) | La copie gardée. Un fichier modifié change de nom, donc elle n'est jamais périmée |
| `/api`, `/socket.io`, le reste                 | Pas touché et jamais gardé : les données des membres restent sur le serveur       |

Une page qui a besoin de l'API affiche « Pas de connexion » avec « Réessayer » (`RouteErrorPage`). Tu n'as rien à faire pour tes propres pages, tant qu'elles appellent l'API avec `api` dans un loader.

## Décisions

- **Seulement dans l'application installée.** Chrome refuse un service worker quand il ne reconnaît pas le certificat, et affiche dans la console une erreur qu'aucun code ne peut cacher. Dans un onglet normal on n'essaie pas, donc la console reste vide.
- **Écrit par nous, environ 75 lignes.** `vite-plugin-pwa` ajouterait 250 paquets et 3 alertes de sécurité.
- **Pas avec `pnpm dev`.** Il afficherait d'anciens fichiers pendant que tu codes. Teste-le avec `make`.

## Le montrer (évaluation)

**Avant :** [fais confiance au certificat](getting-started.fr.md#faire-confiance-au-certificat) dans le navigateur que tu vas utiliser, et vérifie que la barre d'adresse n'affiche pas « Non sécurisé ».

1. Ouvre https://localhost:8443 dans Chrome et clique sur le bouton d'installation dans la barre d'adresse. L'application s'ouvre dans sa propre fenêtre.
2. Dans cette fenêtre, F12 → Application → Service workers affiche `sw.js`, activé.
3. Lance `make down`, puis recharge l'application : elle s'ouvre et affiche « Pas de connexion ». Couper le Wi-Fi ne suffit pas, car le site tourne sur cet ordinateur.
4. Lance `make`, attends que `make ps` montre l'API « healthy », puis clique sur « Réessayer ».

## Dépannage

| Tu vois                                     | Cause                                                             | Solution                                                                                                                       |
| ------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Pas de bouton d'installation                | Firefox sous Linux ne le propose pas, une fenêtre privée non plus | Utilise une fenêtre Chrome normale                                                                                             |
| Pas de `sw.js` dans l'application installée | Ce navigateur ne reconnaît pas le certificat                      | [Fais confiance au certificat](getting-started.fr.md#faire-confiance-au-certificat) : Chrome et Chromium ont chacun leur liste |
| La page d'erreur de Chrome sans connexion   | L'application n'a jamais été ouverte pendant que le site tournait | Ouvre-la une fois avec le site lancé, puis réessaie                                                                            |
