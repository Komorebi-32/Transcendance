[English](modules_and_workload.md) · **Français** (traduction : la version anglaise fait foi)

# À quoi sert ce doc

Les modules que nous avons choisis pour le projet et l'estimation de la charge de travail, pour une équipe de 4. L'analyse de chaque module possible (et la raison pour laquelle les autres n'ont pas été choisis) est dans [modules_analysis.fr.md](modules_analysis.fr.md).

Sources : `en.subject.transcenDANCE.pdf` (v21.1), [modules_analysis.fr.md](modules_analysis.fr.md), `ft_transcendence Architecture and Tech Stack Proposal-1.pdf` (Merve, 10 nov. 2026). Dernière mise à jour : 30 déc. 2026.

# Modules et charge de travail

Objectif : atteindre les **14 points requis** (majeur = 2, mineur = 1) avec des modules qui collent à notre idée, une **showcase room** où chaque membre partage livres, films, musique, photos, jeux et peintures à travers des objets cliquables, dans une pièce cosy, dessinée comme une seule image 2D. En plus, nous prévoyons **7 points de buffer** : ils protègent les 14 si un module échoue à l'évaluation, et ils rapportent le bonus (5 points au maximum).

## 1. Comment lire les estimations

- **1 j-p (jour-personne) = 6 heures de travail concentré**, pour un développeur qui apprend encore la stack. Ça inclut les tests et la préparation de la démo.
- Chaque module a une fourchette (par ex. 4-6). Les totaux utilisent le **milieu** (5). Chaque chiffre a une marge d'environ ±50 % : c'est une aide à la planification, pas une promesse.
- Heures par personne = j-p × 6 ÷ 4 personnes. Les semaines calendaires supposent que toute l'équipe travaille en parallèle, 5 jours par semaine, et ajoutent une marge de +30 % pour l'intégration, les dépendances bloquées et la préparation de l'évaluation.

## 2. Modules choisis

### 2.1 Core : les 14 points requis

| Module | Type | Pts | j-p (fourchette) | Retenu dans les totaux | Ce qu'il couvre |
|---|---|---|---|---|---|
| Frameworks, front + back | Majeur | 2 | 6-10 | 8 | React + NestJS, tous deux en TypeScript : mise en place du projet, types partagés, branchement de la session d'auth, courbe d'apprentissage |
| Fonctionnalités temps réel (WebSockets) | Majeur | 2 | 4-6 | 5 | Présence dans une pièce, chat en direct, visiteurs qui voient de nouveaux contenus apparaître |
| Interaction utilisateur | Majeur | 2 | 6-8 | 7 | Chat, profils, amis |
| Gestion utilisateur standard | Majeur | 2 | 4-6 | 5 | Modification du profil, avatar, amis avec statut en ligne, page de profil |
| ORM | Mineur | 1 | 1-2 | 1,5 | Accès à la base de données par des modèles typés |
| Upload et gestion de fichiers | Mineur | 1 | 4-6 | 5 | Photos et œuvres : validation des deux côtés, contrôle d'accès, aperçu, progression, suppression |
| OAuth 2.0 | Mineur | 1 | 1-3 | 2 | Connexion avec 42 (ou Google, GitHub). La première connexion crée le compte ; il n'est jamais lié à un compte email existant ([décision 0006](decisions/0006-accounts-and-room-access.fr.md)) |
| Design system personnalisé | Mineur | 1 | 4-6 | 5 | L'identité visuelle du site : 10+ composants réutilisables, palette, typographie, icônes |
| Recherche avancée | Mineur | 1 | 3-4 | 3,5 | Trouver des pièces, des membres et des éléments par catégorie ou par tag, avec filtres, tri et pagination |
| Reconnaissance et tagging d'images | Mineur | 1 | 3-5 | 4 | Tags automatiques sur les photos et les peintures uploadées, qui alimentent la recherche |
| **Total** | | **14** | **36-56** | **46** | |

La proposition prévoyait une pièce en 3D avancée (2 pts). Nous construisons la pièce en 2D, donc Recherche avancée + Reconnaissance d'images la remplacent : les tags alimentent la recherche, donc les deux modules se soutiennent.

### 2.2 Buffer : 7 points en plus

| Module | Type | Pts | j-p (fourchette) | Retenu dans les totaux | Ce qu'il couvre |
|---|---|---|---|---|---|
| Plusieurs langues | Mineur | 1 | 2-3 | 2,5 | Au moins 3 langues avec un sélecteur ; tout le texte de l'interface passe par l'i18n dès le premier jour |
| Progressive Web App | Mineur | 1 | 2-3 | 2,5 | App installable avec support hors ligne (manifest, service worker) |
| Conformité RGPD | Mineur | 1 | 3-4 | 3,5 | Les membres peuvent demander, exporter et supprimer leurs données, avec une confirmation par email |
| Navigateurs supplémentaires | Mineur | 1 | 2-3 | 2,5 | Support complet de 2 navigateurs de plus (par ex. Firefox, Safari), limites documentées |
| Système de notifications | Mineur | 1 | 3-4 | 3,5 | Une notification pour chaque action de création, de modification et de suppression, affichée en direct. Périmètre à définir d'abord |
| Authentification à deux facteurs (2FA) | Mineur | 1 | 2-3 | 2,5 | Une deuxième étape de connexion avec un code d'une app d'authentification (TOTP), et des codes de récupération pour les membres qui perdent leur téléphone |
| IA de modération de contenu | Mineur | 1 | 3-5 | 4 | Messages du chat, textes du profil et textes des contenus vérifiés par IA avant d'être enregistrés ; un texte signalé est refusé et son auteur averti. Pas de vérification d'image |
| **Total** | | **7** | **18-25** | **21** | |

### 2.3 Stretch : seulement s'il reste du temps (non compté)

| Élément | Type | Pts | j-p (fourchette) | Qui | Notes |
|---|---|---|---|---|---|
| Graphismes 3D avancés : une version 3D de la pièce | Majeur | 2 | 15-25 (≈ 20) | Matthieu | Réutilise les données des hotspots de la pièce 2D. À commencer seulement quand le core est prêt pour la démo. Voir le §3 pour savoir quand elle ajoute vraiment des points. |
| Menu galaxie | pas un module | - | non estimé | - | Un menu animé où les icônes des catégories tournent en orbite comme des planètes. Le MVP liste les catégories dans le menu latéral (voir [front.fr.md](front.fr.md)). |
| Coffre au trésor | pas un module | - | non estimé | - | Les membres ajoutent leurs propres catégories. Le MVP livre les 7 catégories fixes (voir [front.fr.md](front.fr.md)). |
| Visiteurs sans compte | pas un module | - | non estimé | - | Ils pourraient voir les pièces publiques, en lecture seule. D'ici là, il faut un compte pour voir une pièce ([décision 0006](decisions/0006-accounts-and-room-access.fr.md)). |

## 3. Règles du bonus et utilisation du buffer

Ce que dit le sujet (p. 30) :
- Le bonus n'est pris en compte **que si les 14 points requis sont validés**.
- Chaque module validé au-delà des 14 points compte en bonus : **majeur = 2, mineur = 1**.
- **5 points de bonus au maximum** (par ex. 5 mineurs, ou 2 majeurs + 1 mineur).
- Chaque module en plus doit être entièrement fonctionnel, respecter les exigences du module, apporter une vraie valeur au projet, et être **justifié dans le README**.

Ce que ça signifie pour nous (notre lecture des règles) :
- Nous prévoyons 14 + 7 = **21 points**, et au plus **19** peuvent compter (14 + 5).
- Si tous les modules passent, 5 points du buffer comptent en bonus et **2 sont en réserve**.
- Si un module échoue, le buffer complète d'abord les 14 points, et le reste compte quand même en bonus. Nous pouvons perdre jusqu'à 2 points (un majeur ou deux mineurs) et atteindre quand même 14 + 5.
- Le stretch 3D (2 pts) n'ajoute des points que si moins de 5 points en plus sont validés. C'est un choix produit plus qu'un choix de points.
- Chaque module du buffer demande une justification produit dans le README. Les nôtres en ont une : protéger les données personnelles (RGPD), protéger les comptes (2FA), garder le chat et les textes publics propres (modération), suivre l'activité (notifications), toucher plus de membres (langues, navigateurs, app mobile).

## 4. Partie obligatoire

La partie obligatoire s'applique quels que soient les modules choisis.

| Élément obligatoire | j-p (fourchette) | Retenu dans les totaux |
|---|---|---|
| Docker Compose, lancement en une commande, HTTPS (reverse proxy), CI | 3-4 | 3,5 |
| Schéma de base de données et migrations | 2 | 2 |
| Auth email + mot de passe avec hachage salé, sessions | 2-3 | 2,5 |
| Validation des formulaires et des saisies des deux côtés | 2 | 2 |
| Politique de confidentialité et Conditions d'utilisation (avec un vrai contenu) | 1 | 1 |
| README avec toutes les sections requises | 1-2 | 1,5 |
| **Total** | **11-14** | **12,5** |

Du travail produit qui n'est ni un module ni obligatoire, mais qui est nécessaire : **page de la pièce, hotspots et menu latéral ≈ 3,5 j-p** (une estimation grossière). Le dessin de la pièce n'est pas estimé.

Le **mot de passe oublié** n'est ni un module ni obligatoire non plus (décidé le 29 déc.). Le groupe B le construit avec les modules du buffer, car il envoie des emails comme le RGPD. Il n'est pas encore estimé.

## 5. Charge totale pour 4 personnes

| Scénario | Points | j-p | Par personne | Heures par personne | Semaines à 6 h/jour (+30 %) | Semaines à 4 h/jour (+30 %) |
|---|---|---|---|---|---|---|
| Partie requise seulement : obligatoire + 14 points core + page de la pièce | 14 | 62 | 15,5 | ≈ 93 | 4,0 | 6,0 |
| Avec le bonus complet : + les 5 modules du buffer les moins chers | 14 + 5 | 75,5 | ≈ 18,9 | ≈ 113 | 4,9 | 7,4 |
| **Plan complet, notre objectif : + les 7 modules du buffer** | **14 + 7** | **83** | **≈ 20,75** | **≈ 125** | **5,4** | **8,1** |
| Stretch : pièce en 3D (Matthieu, en plus de sa part) | + 2 | + 20 | - | + 120 pour Matthieu | environ 4 semaines de plus pour une personne à 6 h/jour | |

Comment les chiffres sont construits :
- Partie requise : 46 (core) + 12,5 (obligatoire) + 3,5 (page de la pièce) = 62 j-p.
- Les 5 modules du buffer les moins chers : plusieurs langues, PWA, 2FA, navigateurs supplémentaires (2,5 chacun) + RGPD ou notifications (3,5) = 13,5 j-p.
- Plan complet : 62 + 21 (tous les modules du buffer) = 83 j-p.
- Semaines : j-p × 6 h ÷ (4 personnes × heures par jour × 5 jours), puis +30 %. Exemple : 83 j-p à 6 h/jour = 4,15 semaines, 5,4 avec la marge.

Non inclus : le dessin de la pièce, le mot de passe oublié, les codes de récupération de la 2FA, le menu galaxie, le coffre au trésor, les visiteurs sans compte, et le temps d'apprentissage au-delà de ce que chaque estimation de module contient déjà.

## 6. Répartition du travail pour 4 personnes

### 6.1 Comment les groupes sont construits

Chaque groupe possède un domaine du produit de bout en bout : ses tables de base de données, ses endpoints d'API, ses événements WebSocket et ses pages front. Les groupes ne communiquent entre eux que par quelques contrats convenus (§6.3), ce qui leur permet de travailler en parallèle avec des stubs. Les lignes de découpe sont choisies pour éviter les recouvrements :
- **Comptes contre profils.** Identité possède les comptes : inscription, connexion, mot de passe oublié, OAuth et 2FA. Social possède les données du profil, la page de profil, les amis, le statut en ligne et le chat. Gestion utilisateur standard et Interaction utilisateur incluent toutes deux les amis, donc un seul groupe porte les deux modules (décidé le 10 déc.). Une exception, décidée le 30 déc. : Plateforme construit la page de modification du profil, avec l'upload de l'avatar.
- **Contenu contre mises à jour en direct.** Contenu possède les éléments que les utilisateurs partagent. Social diffuse les changements et les transforme en notifications.
- **Pages légales → A.** Plateforme écrit les pages Politique de confidentialité et Conditions d'utilisation. Elles sont passées de Social à A le 30 déc.

Les modules du buffer vont au groupe dont ils prolongent le travail core, puis changent de groupe si l'un d'eux devient trop chargé :
- **Plusieurs langues → A.** L'i18n doit exister avant que quiconque écrive du texte d'interface, et c'est A qui met en place le front. Le groupe B, son foyer naturel, porte déjà la pièce.
- **PWA → A.** Le manifest et le service worker sont de la configuration de build. La PWA est passée de Contenu à A pour faire de la place à la modération.
- **2FA → B.** Elle prolonge le parcours de connexion qu'Identité possède.
- **Notifications → C.** Elles sont livrées en direct par le hub WebSocket que Social possède.
- **Navigateurs supplémentaires → C.** Le module demande de documenter les limites des navigateurs, ce qui va bien au responsable des docs.
- **RGPD → D.** Il porte sur les données des utilisateurs et les uploads. Chaque groupe exporte et supprime ses propres tables (§6.3).
- **IA de modération de contenu → D.** Depuis le 11 déc., elle ne vérifie que des textes : les messages du chat, les textes du profil et ceux des contenus, pas les images. Une seule vérification de texte par IA sert aux trois. D porte les formulaires des contenus, donc il peut faire la démo du module même si le chat (C) a du retard.

### 6.2 La répartition

| Groupe | Responsable | Thème | Modules core (j-p) | Modules du buffer (j-p) | Éléments obligatoires (j-p) | Total |
|---|---|---|---|---|---|---|
| **A. Plateforme et données** | Merve | Les fondations sur lesquelles tout le monde construit | Frameworks front + back (8), ORM (1,5), page de modification du profil avec l'upload de l'avatar (1,5, une partie de Gestion utilisateur standard) | Plusieurs langues (2,5), PWA (2,5) | Docker Compose + HTTPS + CI (3,5), schéma de base de données et migrations (2), Politique de confidentialité et Conditions d'utilisation (1), validation de ses propres formulaires (0,5) | **23** |
| **B. Identité, kit UI et pièce** | Benjamin | Les comptes, l'identité visuelle et la pièce | OAuth 2.0 (2), Design system personnalisé (5), page de la pièce + hotspots + menu latéral (3,5, pas un module) | 2FA (2,5) | Auth email + mot de passe (2,5), validation de ses propres formulaires (0,5) | **16** |
| **C. Social et docs** | Amandine | Les profils, et tout ce qui se passe en direct entre utilisateurs | Fonctionnalités temps réel (5), Interaction utilisateur : chat, amis (7), Gestion utilisateur standard : page de profil, amis, statut en ligne (3,5, la page de modification du profil est dans A) | Notifications (3,5), Navigateurs supplémentaires (2,5) | README (1,5), validation de ses propres formulaires (0,5) | **23,5** |
| **D. Contenu** | Samira | Ce que les utilisateurs partagent et comment on le parcourt | Upload de fichiers (5), Reconnaissance d'images (4), Recherche avancée (3,5) | RGPD (3,5), IA de modération de contenu (4) | Validation de ses propres formulaires (0,5) | **20,5** |
| | | | | | **Total** | **83** |

Environ **20,75 j-p (≈ 125 h) par personne** en moyenne, mais les groupes ne sont pas égaux, et c'est voulu : de 16 (B) à 23,5 (C). Le groupe B a moins de j-p sur le papier pour deux raisons : le front demandera sans doute plus de code que ces estimations, et Benjamin est aussi Project Manager et Product Owner (§6.4). Les 2 j-p de validation des formulaires sont répartis équitablement (0,5 par groupe), puisque chaque groupe valide ses propres formulaires et endpoints. Le groupe B est le plus exposé : le dessin de la pièce n'est pas compté. S'il déborde, D peut prendre les pages de contenus (listes et vues détaillées) vers lesquelles la pièce mène. Le stretch 3D vient en plus, pour Matthieu, seulement une fois le core prêt pour la démo.

### 6.3 Contrats entre groupes

| Fournisseur | Consommateur | Ce qui est convenu |
|---|---|---|
| Plateforme (A) | tout le monde | Structure du dépôt, configuration Docker, workflow des migrations, types partagés, format d'erreur de l'API. Premier livrable : rien d'autre ne peut commencer sans lui. |
| Identité (B) | Social, Contenu | Un guard d'utilisateur authentifié et un id d'utilisateur sur chaque requête. Social et Contenu ne touchent jamais aux tables d'identifiants. |
| Design system (B) | tous ceux qui ont des pages | Une petite liste de composants (boutons, champs, cartes, modale...) publiée tôt, même inachevée. |
| chaque groupe | Social (C) | Un événement pour chaque création, modification et suppression (qui, quoi, quel élément). Social le diffuse en direct et le transforme en notifications. |
| chaque groupe | Responsable RGPD (D) | Pour un utilisateur : exporter les données de ses propres tables, et les supprimer. Le responsable RGPD ne fait qu'orchestrer et envoyer les emails de confirmation. |
| Responsable i18n (A) | tous ceux qui ont des pages | La configuration des traductions, prête avant l'écriture du texte d'interface. Chaque groupe ajoute ses propres clés. |
| Contenu (D) | Pièce (B) | La liste des types de contenus et les routes de leurs pages. Le groupe de la pièce possède la correspondance hotspot → type, et les mêmes données alimentent la pièce et les catégories du menu latéral. |

### 6.4 Propriété des tables et des démos

- Chaque groupe possède ses tables et écrit ses propres migrations. Plateforme les relit pour la cohérence. Une exception, décidée le 11 déc. : la table `users` a deux propriétaires, B pour les colonnes du compte et de la connexion, C pour les colonnes du profil ([platform/database.fr.md](platform/database.fr.md)).
- Chaque module a un responsable nommé qui en fait la démo à l'évaluation, et une deuxième personne d'un autre groupe qui l'a relu et peut l'expliquer, car chaque membre doit pouvoir expliquer tout le projet (sujet p. 6).
- Rôles : Benjamin est Project Manager et Product Owner (décidé le 10 déc.). Reste à décider en équipe : le Technical Lead, suggéré = Plateforme.

### 6.5 Ce que cette répartition ne supprime pas

- **L'intégration.** Le travail en parallèle avec des stubs ne marche que si les contrats ci-dessus sont écrits dès la semaine 1. Prévoir une session d'intégration commune pour chaque module, pas une seule à la fin.
- **Tout le monde doit contribuer à la partie obligatoire** (sujet p. 4). Chaque groupe valide ses propres formulaires, mais Contenu n'a rien d'autre. Lui donner aussi une part visible, par exemple la démo HTTPS. S'assurer que chaque membre y a des commits.

## 7. Risques et mises en garde

- **Recouvrement sur les amis.** Interaction utilisateur et Gestion utilisateur standard incluent toutes deux les amis. Un évaluateur peut le contester. Le buffer existe en partie pour ça. Les deux modules sont maintenant dans le groupe C, donc le même groupe montre les amis pour les deux.
- **Les services d'IA face à la stack.** La reconnaissance d'images et la modération de contenu demandent toutes deux un modèle. Avec NestJS, on peut appeler une API hébergée (le plus simple, et un seul fournisseur peut faire les deux), faire tourner un petit conteneur Python à côté du backend, ou utiliser un runtime de modèle en Node (plus lourd à mettre en place et à expliquer). À décider avant de commencer. Une API hébergée doit être mentionnée dans la politique de confidentialité. Le modèle de modération doit être une vraie IA et gérer nos 3 langues : une liste de mots interdits ne suffit pas. Il tourne à chaque message du chat, donc il doit répondre vite.
- **NestJS à l'évaluation.** Les décorateurs et l'injection de dépendances cachent beaucoup de comportement. Chacun doit pouvoir expliquer sa partie, donc prévoir du temps de review et éviter le code généré que personne ne sait expliquer.
- **Périmètre des notifications.** La formulation dit « all creation, update, and deletion actions ». Définir le périmètre exact, en pensant à la lecture des évaluateurs, avant de le construire.
- **Conditions du bonus.** Les points de bonus ne comptent qu'une fois les 14 points validés, et chaque module en plus demande une justification dans le README et une vraie valeur produit (§3).
- **Les modules personnalisés peuvent être refusés** avec 0 point. Aucun n'est dans le plan.
- **Coût du dessin 2D.** La proposition dit que la 2D demande un bon dessin pour ne pas ressembler à une simple galerie. Prévoir du temps pour l'image de la pièce (pas dans les estimations). On la génère dans quatre styles et on en choisit un (voir [front.fr.md](front.fr.md) §3).
- **Une pièce fixe, c'est peu en soi.** Sans objets à placer, la profondeur du produit vient des contenus : des types et des attributs bien modélisés, l'intégration des médias, la recherche et les tags. C'est là qu'il faut investir.
- **Une démo multi-utilisateur sans histoire de conflit de disposition.** Montrer la concurrence autrement : des contraintes d'unicité sur les inscriptions et les demandes d'amis, et deux utilisateurs qui ajoutent des contenus ou envoient des messages en même temps, pendant qu'un visiteur voit les mises à jour et les notifications en direct.
- **Le stretch ne doit pas manger le plan.** La pièce en 3D, le menu galaxie et le coffre au trésor ne commencent qu'une fois les modules core prêts pour la démo.

## 8. Modèle de données

Le modèle de données est dans [database_schema.fr.md](database_schema.fr.md), en deux versions : le schéma A pour la partie requise (9 tables) et le schéma B pour la partie requise plus les modules du buffer et le mot de passe oublié (15 tables, plus 2 nouvelles colonnes).
