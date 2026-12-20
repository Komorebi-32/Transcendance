[English](modules_analysis.md) · **Français** (traduction : la version anglaise fait foi)

# À quoi sert ce doc

L'analyse de chaque module du sujet, et de son adéquation avec notre idée. C'est la référence pour choisir ou échanger des modules. Les modules choisis et les estimations de charge sont dans [modules_and_workload.fr.md](modules_and_workload.fr.md).

Sources : `en.subject.transcenDANCE.pdf` (v21.1), `notes.md`, `ft_transcendence Architecture and Tech Stack Proposal-1.pdf` (Merve, 10 nov. 2026 ; « la proposition » ci-dessous).

# Analyse des modules

Notre idée : une **showcase room** (une vitrine) où chaque utilisateur partage livres, films, musique, photos, jeux et peintures à travers des objets cliquables, dans une pièce cosy, dessinée comme une seule image 2D.

## 1. Comment lire les tableaux

**Pertinence** (pour notre idée)
- **Essentielle** : le produit ne marche pas sans, ou c'est déjà obligatoire.
- **Élevée** : une vraie valeur pour le produit, et le module s'intègre naturellement.
- **Moyenne** : utile, mais on l'ajouterait surtout pour les points.
- **Faible** : intégration forcée ; ne vaut le coup que s'il manque des points.
- **N/A** : demande un jeu ou une technologie que nous n'avons pas (le sujet dit que ces modules demandent au moins un jeu).

**Temps** : une estimation grossière en jours-personne (j-p) pour un développeur qui apprend encore la stack. **1 j-p = 6 heures de travail concentré** (pas 8, car les réunions, les détours de debug et les changements de contexte grignotent la journée). Ça inclut les tests et la préparation de la démo, avec une marge d'environ ±50 %. Ce n'est pas une promesse.

**Complexité** : Faible, Moy. ou Élevée. Elle couvre la difficulté technique, mais aussi le risque d'un résultat partiel, qui vaut 0.

**Dans la proposition** : où le module apparaît dans la proposition : Core (plan à 14 points), Buffer, Stretch, ou « absent ».

**Notre plan** : **Core** (les 14 points requis), **Buffer** (des points en plus : une marge de sécurité et le bonus), **Stretch** (seulement s'il reste du temps, non compté), **Non**, ou **–** quand le module demande un jeu.

## 2. Tous les modules évalués

### Web

| Module | Pts | Pertinence | Temps (j-p) | Complexité | Dans la proposition | Notre plan | Notes |
|---|---|---|---|---|---|---|---|
| Framework frontend + backend (majeur) | 2 | Essentielle | 6-10 (mise en place de la stack et apprentissage, partagés par l'équipe) | Moy. | Core | Core | React + NestJS, tous deux en TypeScript. Pas de fonctionnalité propre, mais la mise en place est réelle : scaffolding des deux côtés, contrat d'API et types partagés, branchement de la session d'auth, courbe d'apprentissage de Nest (modules, injection de dépendances, décorateurs, difficiles à expliquer ligne par ligne à l'évaluation). Compte une seule fois pour les deux, donc ne pas réclamer en plus les modules mineurs frontend et backend. |
| Fonctionnalités temps réel, WebSockets | 2 | Élevée | 4-6 | Moy. | Core | Core | Présence dans une pièce, chat en direct, et visiteurs qui voient de nouveaux contenus apparaître. La logique de reconnexion est la partie difficile. Nous avons l'expérience de ft_irc. Pas de synchro du placement d'objets (la pièce est fixe), donc la démo doit quand même montrer des mises à jour entre clients, des déconnexions propres et de la diffusion. |
| Interaction utilisateur (chat, profil, amis) | 2 | Élevée | 6-8 | Moy. | Core | Core | Nécessaire de toute façon pour le partage entre membres. Recouvre la gestion utilisateur standard sur les amis. |
| API publique (clé, limitation de débit, docs, 5+ endpoints) | 2 | Moyenne | 5-7 | Moy. | Stretch | Non | S'intègre naturellement : « lire et gérer les contenus de la vitrine ». La doc OpenAPI peut aussi servir de documentation. Candidat si un module majeur manque. |
| ORM | 1 | Élevée | 1-2 | Faible | Core | Core | Presque gratuit une fois la stack choisie. |
| Upload et gestion de fichiers | 1 | Essentielle | 4-6 | Moy. | Core | Core | Nécessaire pour les œuvres et les photos. Demande une validation des deux côtés, du contrôle d'accès, un aperçu, une barre de progression et la suppression. |
| Design system personnalisé (10+ composants) | 1 | Élevée | 4-6 | Faible-Moy. | Core | Core | L'identité visuelle du site fait partie du produit. Une palette, une typographie et des icônes sont nécessaires de toute façon. |
| Recherche avancée (filtres, tri, pagination) | 1 | Moyenne | 3-4 | Faible-Moy. | Buffer | Core | Trouver des pièces, des utilisateurs et des éléments par catégorie ou par tag. Va bien avec le tagging d'images. Avec une pièce fixe, les listes filtrées et la recherche sont le principal moyen de parcourir le contenu. |
| Système de notifications | 1 | Moyenne | 3-4 | Faible-Moy. | Buffer | Buffer | La formulation couvre TOUTES les actions de création, de modification et de suppression, donc il faut d'abord se mettre d'accord sur le périmètre. Livré en direct par le hub WebSocket. |
| Progressive Web App | 1 | Moyenne à élevée | 2-3 | Faible-Moy. | absent | Buffer | Répond à la question du mobile. Demande un manifest, un service worker et le support hors ligne. |
| Server-Side Rendering | 1 | Faible à moyenne | 3-5 | Moy. | absent | Non | Presque gratuit avec Next.js, pénible avec Vite. Utile pour les aperçus de liens vers des pièces partagées. |
| Fonctionnalités collaboratives en temps réel | 1 | Faible | 4-6 | Moy.-Élevée | Buffer | Non | La pièce n'est pas modifiable dans le MVP, donc il y a peu de choses à faire en collaboration. |

### Accessibilité et internationalisation

| Module | Pts | Pertinence | Temps (j-p) | Complexité | Dans la proposition | Notre plan | Notes |
|---|---|---|---|---|---|---|---|
| WCAG 2.1 AA, lecteurs d'écran, clavier | 2 | Moyenne à élevée | 6-10 | Moy.-Élevée | absent | Non | La pièce 2D avec de vrais boutons et un menu latéral de repli rend ça plausible. Le coût, c'est un audit complet. |
| Plusieurs langues (3) | 1 | Élevée | 2-3 | Faible | Buffer | Buffer | Peu coûteux si tout le texte passe par l'i18n dès le premier jour. Les notes sont déjà en FR/EN. |
| Langue RTL | 1 | Moyenne | 2-4 | Moy. | absent | Non | Il faut inverser la mise en page, et une image de pièce inversée est bizarre. |
| Navigateurs supplémentaires (2) | 1 | Moyenne | 2-3 | Faible | Buffer | Buffer | Moins risqué en 2D qu'en WebGL. |

### Gestion des utilisateurs

| Module | Pts | Pertinence | Temps (j-p) | Complexité | Dans la proposition | Notre plan | Notes |
|---|---|---|---|---|---|---|---|
| Gestion utilisateur standard | 2 | Essentielle | 4-6 | Moy. | Core | Core | Modification du profil, avatar, amis avec statut en ligne, page de profil. |
| OAuth 2.0 | 1 | Élevée | 1-3 | Faible-Moy. | Core | Core | La connexion avec 42 est le fournisseur évident. |
| 2FA | 1 | Moyenne | 2-3 | Faible-Moy. | Buffer | Buffer | Des bibliothèques TOTP existent. Demande un secret par utilisateur et une deuxième étape de connexion. |
| Permissions avancées (rôles, CRUD des utilisateurs) | 2 | Moyenne | 5-7 | Moy. | absent | Non | Correspond à admin, modérateur, utilisateur et invité, et aux règles de visibilité. |
| Système d'organisations | 2 | Faible | 5-7 | Moy. | absent | Non | Pourrait prendre la forme de « clubs » ou de pièces partagées, mais c'est forcé. |
| Tableau de bord de l'activité des utilisateurs | 1 | Faible à moyenne | 3-4 | Faible-Moy. | absent | Non | Par ex. les visites de ma pièce. Demande un journal d'événements. |
| Statistiques de jeu et historique des matchs | 1 | N/A | - | - | - | – | Demande un jeu. |

### Intelligence artificielle

| Module | Pts | Pertinence | Temps (j-p) | Complexité | Dans la proposition | Notre plan | Notes |
|---|---|---|---|---|---|---|---|
| Reconnaissance et tagging d'images | 1 | Élevée | 3-5 | Moy. | Stretch | Core | Tague les œuvres et les photos uploadées et alimente la recherche. Une API hébergée ou un petit modèle ; peut demander un conteneur Python si le backend n'est pas en Python. |
| Système de recommandation (ML) | 2 | Élevée (pour l'idée), coûteux | 8-12 | Élevée | Question ouverte | Non | « Des pièces qui pourraient te plaire » colle parfaitement, mais c'est le module d'IA le plus difficile. Demande des données et une histoire d'amélioration continue. |
| IA de modération de contenu | 1 | Moyenne | 3-5 | Moy. | Question ouverte | Buffer | Le chat et les textes publics la rendent légitime. Depuis le 11 déc., elle ne vérifie que des textes (chat, profil, contenus), pas les images. Une API de modération externe est la voie la moins chère. |
| Analyse de sentiment | 1 | Faible à moyenne | 2-3 | Faible-Moy. | absent | Non | Par ex. sur les messages du chat ou les descriptions des contenus. |
| Intégration voix / parole | 1 | Faible à moyenne | 3-4 | Moy. | absent | Non | Angle accessibilité (synthèse vocale des descriptions). |
| Interface système LLM | 2 | Faible à moyenne | 6-8 | Élevée | absent | Non | Streaming, gestion des erreurs et limitation de débit obligatoires. Pas d'usage naturel dans le produit. |
| RAG | 2 | Faible | 8-10 | Élevée | absent | Non | Pas de jeu de données à interroger. |
| Adversaire IA | 2 | N/A | - | - | - | – | Demande un jeu. |

### Cybersécurité

| Module | Pts | Pertinence | Temps (j-p) | Complexité | Dans la proposition | Notre plan | Notes |
|---|---|---|---|---|---|---|---|
| WAF/ModSecurity (durci) + HashiCorp Vault | 2 | Faible à moyenne | 6-8 | Élevée | absent | Non | Du travail d'infra indépendant du produit, avec le risque de casser l'app avec des règles strictes. |

### Jeu et expérience utilisateur

| Module | Pts | Pertinence | Temps (j-p) | Complexité | Dans la proposition | Notre plan | Notes |
|---|---|---|---|---|---|---|---|
| Graphismes 3D avancés (Three.js / Babylon) | 2 | Faible pour le MVP | 15-25 | Élevée | Core | Stretch | La pièce de la proposition est en 3D. Nous construisons la 2D pour le MVP ; Matthieu pourra construire une pièce en 3D s'il reste du temps. Elle compterait en bonus, dans la limite des 5 points. |
| Gamification (3 parmi : succès, badges, classements, XP, défis quotidiens, récompenses) | 1 | Moyenne | 4-6 | Moy. | absent | Non | Ne demande pas de jeu. Par ex. des badges « collectionneur » et un niveau de complétion du profil. S'en tenir à 3 fonctionnalités bien faites. |
| Chat avancé | 1 | Faible à moyenne | 3-5 | Moy. | absent | Non | Demande d'abord un chat de base. Plusieurs points mentionnent des jeux (invitations, annonces de tournoi), donc un évaluateur pourrait le contester. |
| Jeu web, joueurs à distance, multijoueur 3+, deuxième jeu, tournoi, personnalisation, spectateur | 2 / 2 / 2 / 2 / 1 / 1 / 1 | N/A | - | - | - | – | Nous ne construisons pas de jeu. |

### DevOps

| Module | Pts | Pertinence | Temps (j-p) | Complexité | Dans la proposition | Notre plan | Notes |
|---|---|---|---|---|---|---|---|
| Health check, page de statut, sauvegardes automatiques et reprise après sinistre | 1 | Moyenne | 2-3 | Faible-Moy. | absent | Non | Un point d'infra bon marché ; sauvegarder la base et le volume des médias a du sens pour du contenu d'utilisateurs. |
| Prometheus + Grafana | 2 | Faible (pour le produit) | 4-6 | Moy. | absent | Non | Indépendant du code produit. Moins de pièces mobiles qu'ELK. |
| Gestion des logs ELK | 2 | Faible (pour le produit) | 5-8 | Élevée | absent | Non | Gourmand en mémoire (Elasticsearch). Indépendant du code produit. |
| Backend en microservices | 2 | Faible (et rejeté) | 8-12 | Élevée | Rejeté | Non | Nos notes et la proposition choisissent toutes deux un monolithe modulaire. |

### Données et analytique

| Module | Pts | Pertinence | Temps (j-p) | Complexité | Dans la proposition | Notre plan | Notes |
|---|---|---|---|---|---|---|---|
| Conformité RGPD | 1 | Élevée | 3-4 | Moy. | Buffer | Buffer | Nous stockons des données personnelles et des uploads, et les pages de politique de confidentialité sont obligatoires de toute façon. Demande l'envoi d'emails pour les confirmations. |
| Export et import de données | 1 | Moyenne | 3-4 | Faible-Moy. | absent | Non | « Exporter ma vitrine » est une fonctionnalité produit raisonnable. |
| Tableau de bord analytique avancé | 2 | Faible à moyenne | 6-8 | Moy. | absent | Non | Graphiques, mises à jour en temps réel, export PDF/CSV. |

### Blockchain

| Module | Pts | Pertinence | Temps (j-p) | Complexité | Dans la proposition | Notre plan | Notes |
|---|---|---|---|---|---|---|---|
| Scores de tournoi sur blockchain / backend ICP | 2 / 1 | N/A | - | - | - | – | Pas de tournois. Le backend ICP est aussi incompatible avec le SSR. |

### Modules au choix (candidats, à justifier dans le README)

| Module | Pts | Pertinence | Temps (j-p) | Complexité | Dans la proposition | Notre plan | Notes |
|---|---|---|---|---|---|---|---|
| Éditeur de pièce (glisser-déposer des objets, sauvegarder des dispositions) | 2 | Après le MVP | 10-15 | Élevée | Stretch | Non | Hors périmètre : la pièce du MVP n'est pas modifiable. La proposition le signale aussi comme refusable. Il demanderait la table `room_objects` et une version de disposition (voir [database_schema.fr.md](database_schema.fr.md)). |
| Intégration de médias externes (YouTube / Spotify / oEmbed depuis les objets cliquables) | 1 | Élevée | 3-4 | Moy. | absent | Non | C'est le cœur de notre idée (la platine vinyle ouvre une playlist), donc on la construit de toute façon. Risque à l'évaluation : elle peut être jugée trop petite pour compter comme module. Demande une justification solide dans le README. |

## 3. Comparaison avec la proposition

| Sujet | Proposition | Nos notes | Verdict |
|---|---|---|---|
| Rendu | Pièce en 3D (React Three Fiber), la 2D comme porte de sortie | Pixel art 2D, hotspots sur une image | **Diverge.** Le module de 3D avancée (2 pts) sort du plan à 14 points. La 3D reste un stretch, par Matthieu s'il reste du temps. |
| Architecture | Monolithe modulaire | Pareil (« Amandine dit que les microservices, c'est pénible ») | D'accord. |
| Frontend | React + TypeScript | React + TypeScript (Vite + React Router) | D'accord, sans Three.js. |
| Backend | Go + Gin + GORM | NestJS + TypeScript | Diverge. NestJS est le candidat A « le moins risqué » de la proposition elle-même, sans la couche 3D : un seul langage des deux côtés, des types partagés, les gateways WebSocket et la validation intégrées. |
| Édition de la pièce | « La placer dans la pièce » dans le produit minimum | Non modifiable dans le MVP | Diverge. C'est une réduction du périmètre. Elle retire le stretch de l'éditeur de pièce, les tables `catalog_items` et `room_objects`, et la version de disposition de la pièce (voir [database_schema.fr.md](database_schema.fr.md)). |
| Temps réel | Un hub WebSocket par pièce, qui diffuse la présence, les changements d'objets, les entrées du livre d'or et le chat | Même hub par pièce | D'accord, mais en plus restreint : pas de diffusion des changements d'objets ni de livre d'or. Restent la présence, le chat, les nouveaux contenus et les notifications. |
| Reconnaissance d'images | Idée de stretch | Listée dans les notes de réunion | D'accord, et promue dans le plan core. |
| Modules core | 9 modules = 14 pts | 10 modules = 14 pts | 8 des 9 restent valables. La 3D avancée est remplacée par Recherche avancée + Reconnaissance d'images. |

Le plan core de la proposition avec notre décision 2D :

| Module core de la proposition | Pts | Toujours valable en 2D ? |
|---|---|---|
| Frameworks (front + back) | 2 | Oui |
| Fonctionnalités temps réel | 2 | Oui |
| Interaction utilisateur | 2 | Oui |
| Gestion utilisateur standard | 2 | Oui |
| **Graphismes 3D avancés** | **2** | **Non : remplacé** |
| ORM | 1 | Oui |
| Upload de fichiers | 1 | Oui |
| OAuth 2.0 | 1 | Oui |
| Design system personnalisé | 1 | Oui |
| **Total toujours valable** | **12** | Il manque 2 points |

## 4. Les modules les plus durs et les plus sûrs

**Les plus durs (coût et risque de finir avec 0 point) :** la 3D avancée, les microservices, ELK, WAF + Vault, RAG et le système de recommandation ML, l'éditeur de pièce, la conformité WCAG complète.

**Les plus sûrs (peu d'effort, critères d'acceptation clairs) :** ORM, plusieurs langues, navigateurs supplémentaires, OAuth, PWA, RGPD, 2FA, health check et sauvegardes, recherche avancée.

Ces deux listes viennent de notre lecture du sujet et des estimations ci-dessus. La question aux experts dans les notes vaut toujours la peine d'être posée : leur avis sur la sévérité des évaluateurs pour chaque module est plus fiable que le nôtre.
