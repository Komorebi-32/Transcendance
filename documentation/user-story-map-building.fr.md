[English](user-story-map-building.md) · **Français** (traduction : la version anglaise fait foi)

# À quoi sert ce doc

Des instructions pour qu'une IA génère la User Story Map de ce projet dans FigJam, le tableau blanc de Figma. L'équipe peut aussi le lire comme la liste de tout ce qu'un utilisateur peut faire sur le site.

- Les §1 à §3 sont le contenu de la carte.
- Le §4 dit comment la dessiner.

Ce doc est la source et les deux tableaux, anglais et français, en sont des copies (§4.2). Pour changer une story, change-la d'abord ici, puis sur les tableaux.

Sources : [modules_and_workload.fr.md](modules_and_workload.fr.md), [front.fr.md](front.fr.md), [database_schema.fr.md](database_schema.fr.md), `en.subject.transcenDANCE.pdf`. Dernière mise à jour : 30 déc. 2026.

# 1. Personas et releases

**Personas**

- **Membre** : une personne qui a un compte. Chaque story parle d'un membre, sauf indication contraire.
- **Nouveau membre** : une personne qui crée son compte.
- **Visiteur** : une personne sans compte. Seulement dans la release 4.

Ce que les membres peuvent faire ou non avec leur compte est fixé dans la [décision 0006](decisions/0006-accounts-and-room-access.fr.md).

**Releases** (proposition, à valider avec toute l'équipe à la prochaine réunion)

| Release | Nom | Ce qu'elle contient |
|---|---|---|
| 1 | v1 : les quatre pages | Accueil, Création et modification du profil, Showcase room (sa propre pièce seulement), Ajout d'un contenu |
| 2 | Core | Le reste de la partie obligatoire et des 14 points core |
| 3 | Buffer | Les 7 modules du buffer, et le mot de passe oublié |
| 4 | S'il reste du temps | Des extras dont aucun module n'a besoin |

Le mot de passe oublié est dans la release 3 parce qu'il doit envoyer des emails, comme le module RGPD.

**Hors de la carte** : le travail technique qui n'est pas une action d'utilisateur, comme Docker, l'ORM, le design system ou le support de navigateurs supplémentaires.

# 2. Activités et étapes

Les deux lignes du haut de la carte, dans l'ordre où un membre les rencontre. Les éléments numérotés sont les activités. Les éléments en dessous sont leurs étapes, et chaque étape est une colonne de la carte.

1. **S'inscrire et se connecter** (`JOIN`)
    - S'inscrire
    - Se connecter
    - Retrouver l'accès
    - Se déconnecter
2. **Gérer mon profil** (`PROF`)
    - Modifier mes infos
    - Gérer mon avatar ✅
    - Voir mon profil
3. **Explorer ma pièce** (`ROOM`)
    - Entrer dans ma pièce
    - Me déplacer
    - Parcourir une catégorie
4. **Gérer mes contenus** (`CONT`)
    - Ajouter un contenu
    - Joindre un fichier ✅
    - Taguer un contenu
    - Ouvrir un contenu
    - Modifier ou supprimer un contenu
5. **Rechercher** (`FIND`)
    - Tout rechercher
    - Filtrer et trier
    - Parcourir les résultats
6. **Visiter une pièce** (`VISIT`)
    - Ouvrir une pièce
    - Regarder autour de moi
    - Voir les mises à jour en direct
7. **Gérer mes amis** (`FRIEND`)
    - Voir le profil d'un membre
    - Demander en ami
    - Répondre à une demande
    - Suivre mes amis
8. **Discuter avec un ami** (`CHAT`)
    - Échanger des messages
    - Lire l'historique
9. **Suivre mes notifications** (`NOTIF`)
    - Être notifié
    - Consulter les notifications
10. **Gérer mon compte** (`ACCOUNT`)
    - Changer mon mot de passe
    - Régler la visibilité de ma pièce
    - Gérer la 2FA
    - Gérer mes données
    - Supprimer mon compte
11. **Utiliser le site à ma façon** (`SITE`)
    - Choisir une langue ✅
    - Installer l'app ✅
    - Lire les pages légales

# 3. User stories par release

- **ID** : le code de l'activité et un numéro. Un ID ne change jamais, même si la story passe dans une autre release. L'ID d'une story supprimée n'est pas réutilisé.
- **Étape** : la colonne de la carte, écrite exactement comme au §2, sans son ✅.
- **Groupe** : le groupe qui réalise la story : A (Merve), B (Benjamin), C (Amandine) ou D (Samira), selon la répartition de [modules_and_workload.fr.md](modules_and_workload.fr.md) §6.2. La pièce en 3D est un stretch pour Matthieu, qui n'a pas de groupe. Sur les tableaux, c'est la couleur du sticky qui le montre (§4.2).
- **Terminé quand** : ce qui doit marcher. Cette colonne reste dans ce doc et n'est pas copiée sur le tableau.
- **✅ et un numéro** : la story est terminée. Le numéro mène à la pull request qui l'a terminée (§4.2).

## Release 1 : v1, les quatre pages

Chaque story concerne un membre, sauf indication contraire.

| ID | Étape | Groupe | Story | Terminé quand |
|---|---|---|---|---|
| JOIN-1 | S'inscrire | B | En tant que nouveau membre, je veux m'inscrire avec mon email et un mot de passe, pour avoir ma propre pièce. | Le formulaire montre ses erreurs à côté de chaque champ. Un email déjà utilisé est refusé. La pièce est créée avec le compte. |
| JOIN-2 | Se connecter | B | Je veux me connecter avec mon email et mon mot de passe, pour retrouver ma pièce. | De mauvais identifiants affichent un seul message, qui ne dit pas quel champ est faux. |
| JOIN-3 | Se déconnecter | B | Je veux me déconnecter, pour que personne d'autre n'utilise mon compte sur cet appareil. | La session est supprimée et la page d'accueil s'ouvre. |
| PROF-1 ✅ [#110](https://github.com/Komorebi-32/Transcendance/pull/110) | Modifier mes infos | A | Je veux remplir et modifier mon profil, pour que les autres sachent qui je suis. | La même page crée et modifie le profil. |
| PROF-2 ✅ [#110](https://github.com/Komorebi-32/Transcendance/pull/110) | Gérer mon avatar | A | Je veux uploader ou remplacer mon avatar, pour que les autres me reconnaissent. | Le type et la taille du fichier sont vérifiés, et un aperçu est affiché. |
| PROF-3 ✅ [#110](https://github.com/Komorebi-32/Transcendance/pull/110) | Gérer mon avatar | A | Je veux retirer mon avatar, pour que ma photo ne soit plus affichée. | L'avatar par défaut le remplace. |
| ROOM-1 | Entrer dans ma pièce | B | Je veux arriver dans ma pièce après la connexion, pour me sentir chez moi. | L'image de la pièce remplit la page, avec le titre du site et les menus par-dessus. |
| ROOM-3 | Me déplacer | B | Je veux un menu latéral, pour atteindre toutes les pages sans passer par l'image. | Il est replié sur la page de la pièce et marche sur un téléphone. |
| CONT-1 | Ajouter un contenu | D | Je veux ajouter un contenu à l'une des 7 catégories, pour partager ce que j'aime. | Le formulaire montre les champs communs, puis ceux de la catégorie. Seul le titre est obligatoire. Le formulaire s'ouvre depuis le bouton « Ajouter un contenu » du menu, et de nulle part dans la pièce. |
| CONT-2 ✅ [#99](https://github.com/Komorebi-32/Transcendance/pull/99) | Joindre un fichier | D | Je veux joindre un fichier à un contenu, pour que les autres le voient. | Un mauvais type ou un fichier trop lourd est refusé. La progression de l'upload et un aperçu sont affichés. |
| CONT-3 ✅ [#99](https://github.com/Komorebi-32/Transcendance/pull/99) | Joindre un fichier | D | Je veux retirer un fichier joint, pour corriger une erreur. | Le fichier est aussi supprimé du serveur. |

## Release 2 : core

Chaque story concerne un membre, sauf indication contraire.

| ID | Étape | Groupe | Story | Terminé quand |
|---|---|---|---|---|
| JOIN-4 | Se connecter | B | Je veux me connecter avec mon compte 42, pour ne pas avoir un mot de passe de plus. | La première connexion crée le compte et sa pièce. Refuser l'accès chez 42 affiche un message clair. Un email qui a déjà un compte n'est pas lié : un message demande de se connecter avec le mot de passe. |
| PROF-4 | Voir mon profil | C | Je veux voir ma page de profil, pour savoir ce que les autres voient. | Un bouton Modifier mène à la page de modification. |
| ROOM-4 | Parcourir une catégorie | B | Je veux cliquer sur un objet de ma pièce, pour voir les contenus de sa catégorie. | Chacune des 7 catégories s'ouvre depuis son objet et depuis le menu latéral. |
| CONT-4 | Taguer un contenu | D | Je veux ajouter mes propres tags à un contenu, pour qu'il soit plus facile à trouver. | On peut ajouter et retirer des tags. |
| CONT-5 | Taguer un contenu | D | Je veux des tags proposés par l'IA pour mes photos et mes peintures, pour les taguer plus vite. | Le membre garde ou retire chaque tag proposé. |
| CONT-6 | Modifier ou supprimer un contenu | D | Je veux modifier un contenu, pour qu'il reste juste. | Le formulaire d'ajout s'ouvre, déjà rempli. |
| CONT-7 | Modifier ou supprimer un contenu | D | Je veux supprimer un contenu, pour que ma pièce ne montre que ce que j'aime. | Une confirmation est demandée d'abord. Le fichier joint est supprimé aussi. |
| CONT-10 | Ouvrir un contenu | D | Je veux ouvrir un contenu, pour voir tous ses détails. | La page montre les champs communs, ceux de la catégorie, le fichier et les tags. |
| FIND-1 | Tout rechercher | D | Je veux une seule barre de recherche pour les pièces, les membres et les contenus, pour tout trouver au même endroit. | Les résultats ne montrent que ce que le membre a le droit de voir. |
| FIND-2 | Filtrer et trier | D | Je veux choisir entre pièces, membres et contenus, pour ne voir que ce que je cherche. | Un bouton « Recherche avancée » à côté de la barre ouvre les filtres. |
| FIND-3 | Filtrer et trier | D | Je veux filtrer les contenus par catégorie et par tag, pour réduire les résultats. | Ces filtres n'apparaissent que quand on cherche des contenus. |
| FIND-4 | Filtrer et trier | D | Je veux trier les résultats, pour avoir les meilleurs en premier. | Tout se trie par nom. Les contenus se trient aussi par date d'ajout, année et note. |
| FIND-5 | Parcourir les résultats | D | Je veux des résultats répartis en plusieurs pages, pour qu'une longue liste reste lisible. | Les résultats ont leur propre page. Les filtres sont gardés d'une page à l'autre. |
| VISIT-1 | Ouvrir une pièce | B | Je veux ouvrir une pièce publique ou celle d'un ami, pour découvrir ce que l'autre aime. | Le nom du propriétaire est affiché. Une pièce « amis seulement » ne s'ouvre que pour les amis acceptés. |
| VISIT-3 | Regarder autour de moi | B | Je veux parcourir les contenus de la pièce que je visite, pour mieux connaître son propriétaire. | La pièce est en lecture seule : on ne peut rien ajouter, modifier ou supprimer. |
| VISIT-4 | Voir les mises à jour en direct | C | Je veux voir qui d'autre est dans la pièce, pour ne pas me sentir seul. | La liste se met à jour quand quelqu'un entre ou sort. |
| VISIT-5 | Voir les mises à jour en direct | C | Je veux que les nouveaux contenus apparaissent pendant ma visite, pour toujours voir les derniers. | Ils apparaissent sans recharger la page. |
| FRIEND-1 | Voir le profil d'un membre | C | Je veux voir le profil de quelqu'un, pour décider de visiter sa pièce ou de l'ajouter en ami. | Il montre l'avatar, le nom, le statut en ligne et un lien vers la pièce. Le lien est caché quand la pièce est fermée au membre. |
| FRIEND-2 | Demander en ami | C | Je veux envoyer une demande d'ami, pour qu'on partage nos pièces. | Il ne peut pas y avoir deux demandes en même temps entre deux membres. |
| FRIEND-3 | Demander en ami | C | Je veux annuler une demande envoyée, pour pouvoir changer d'avis. | Seule une demande en attente peut être annulée. |
| FRIEND-4 | Répondre à une demande | C | Je veux accepter ou refuser une demande, pour choisir qui voit ma pièce réservée aux amis. | Les demandes reçues et envoyées sont listées séparément. |
| FRIEND-5 | Suivre mes amis | C | Je veux voir mes amis et qui est en ligne, pour savoir avec qui je peux parler. | Le statut en ligne se met à jour en direct. |
| FRIEND-6 | Suivre mes amis | C | Je veux retirer un ami, pour qu'il ne voie plus ma pièce réservée aux amis. | L'amitié disparaît aussitôt pour les deux membres. |
| CHAT-1 | Échanger des messages | C | Je veux envoyer des messages à un ami et recevoir les siens en direct, pour qu'on puisse discuter. | Les messages arrivent sans recharger la page. |
| CHAT-2 | Lire l'historique | C | Je veux lire nos anciens messages, pour reprendre la conversation. | Les messages sont toujours là après une déconnexion et une reconnexion. |
| ACCOUNT-1 | Changer mon mot de passe | B | Je veux changer mon mot de passe, pour que mon compte reste sûr. | Le mot de passe actuel est demandé d'abord. |
| ACCOUNT-2 | Régler la visibilité de ma pièce | B | Je veux rendre ma pièce publique, réservée aux amis ou privée, pour choisir qui entre. | Le changement s'applique aussitôt à la pièce, à ses contenus et à ses fichiers. |
| SITE-1 | Lire les pages légales | A | Je veux lire la Politique de confidentialité, pour savoir comment mes données sont utilisées. | Elle est liée depuis le pied de page de chaque page, et s'ouvre sans compte. |
| SITE-2 | Lire les pages légales | A | Je veux lire les Conditions d'utilisation, pour connaître les règles. | Elles sont liées depuis le pied de page de chaque page, et s'ouvrent sans compte. |

## Release 3 : buffer

Chaque story concerne un membre, sauf indication contraire.

| ID | Étape | Groupe | Story | Terminé quand |
|---|---|---|---|---|
| JOIN-5 | Se connecter | B | En tant que membre avec la 2FA, je veux entrer un code de mon app d'authentification, pour que mon mot de passe seul ne suffise pas. | Rien d'autre n'est accessible tant que le code n'est pas accepté. |
| JOIN-6 | Retrouver l'accès | B | Je veux choisir un nouveau mot de passe quand j'ai oublié le mien, pour ne pas perdre ma pièce. | Un lien est envoyé par email. Il marche une fois et expire. La page ne dit jamais si un email a un compte. |
| JOIN-7 | Retrouver l'accès | B | En tant que membre qui a perdu son téléphone, je veux me connecter avec un code de récupération, pour ne pas être bloqué. | Chaque code marche une fois. |
| PROF-5 | Modifier mes infos | D | Je veux savoir pourquoi un texte de mon profil est refusé, pour le corriger. | La raison donnée par l'IA de modération est affichée et le texte reste dans le formulaire. |
| CONT-8 | Ajouter un contenu | D | Je veux savoir pourquoi le texte d'un contenu est refusé, pour le corriger. | La raison donnée par l'IA de modération est affichée et le formulaire reste rempli. |
| CHAT-3 | Échanger des messages | D | Je veux savoir pourquoi un message est refusé, pour le reformuler. | Le message n'est pas envoyé et la raison donnée par l'IA de modération est affichée. |
| NOTIF-1 | Être notifié | C | Je veux des notifications en direct, pour ne pas rater ce qui me concerne. | Elles apparaissent sans recharger la page. L'équipe doit encore se mettre d'accord sur les actions qui notifient, et qui elles notifient. |
| NOTIF-2 | Consulter les notifications | C | Je veux ouvrir la liste de mes notifications, pour rattraper ce que j'ai manqué. | Elle s'ouvre depuis l'icône cloche. Chaque notification mène à ce dont elle parle. |
| NOTIF-3 | Consulter les notifications | C | Je veux marquer des notifications comme lues, pour ne voir que ce qui est nouveau. | Le nombre de notifications non lues se met à jour. |
| ACCOUNT-3 | Gérer la 2FA | B | Je veux activer la 2FA, pour mieux protéger mon compte. | Le membre scanne un QR code, puis entre un premier code. La 2FA n'est active qu'une fois ce code accepté. |
| ACCOUNT-4 | Gérer la 2FA | B | Je veux des codes de récupération quand j'active la 2FA, pour pouvoir me connecter sans mon téléphone. | Les codes sont affichés une seule fois, avec un rappel de les garder. |
| ACCOUNT-5 | Gérer la 2FA | B | Je veux désactiver la 2FA, pour changer de téléphone ou ne plus l'utiliser. | Un code valide est demandé d'abord. |
| ACCOUNT-6 | Gérer mes données | D | RGPD : Je veux demander une copie de mes données, pour savoir ce que le site garde. | Une popup dit qu'un email a été envoyé. L'export ne commence qu'une fois le lien de l'email ouvert. |
| ACCOUNT-7 | Gérer mes données | D | RGPD : Je veux télécharger mes données, pour les garder. | La page ouverte depuis l'email donne le fichier, dans un format lisible. |
| ACCOUNT-8 | Supprimer mon compte | D | Je veux supprimer mon compte, pour quitter le site définitivement. | Une popup dit qu'un email a été envoyé. Une fois le lien de l'email ouvert, le compte est fermé, le membre est déconnecté et la suppression de ses données commence (ACCOUNT-10). |
| ACCOUNT-9 | Supprimer mon compte | D | En tant qu'ancien membre, je veux un email quand mes données sont supprimées, pour être sûr que c'est fait. | L'email est envoyé une fois la suppression terminée. |
| ACCOUNT-10 | Gérer mes données | D | RGPD : Je veux que toutes mes données soient supprimées avec mon compte, pour que rien sur moi ne reste sur le site. | Le profil, la pièce, les contenus, les fichiers, les amitiés et les notifications sont supprimés. L'équipe doit encore décider si les messages du chat sont supprimés ou anonymisés. |
| SITE-3 ✅ [#27](https://github.com/Komorebi-32/Transcendance/pull/27) | Choisir une langue | A | Je veux le site en anglais, en français ou en espagnol, pour le lire confortablement. | Le sélecteur est dans le pied de page et le choix est retenu. |
| SITE-4 ✅ [#86](https://github.com/Komorebi-32/Transcendance/pull/86) | Installer l'app | A | Je veux installer le site comme une app, pour l'ouvrir comme n'importe quelle autre. | Elle s'installe depuis Chrome et s'ouvre dans sa propre fenêtre. |
| SITE-5 ✅ [#88](https://github.com/Komorebi-32/Transcendance/pull/88) | Installer l'app | A | Je veux que l'app installée s'ouvre hors ligne, pour comprendre ce qui se passe. | Elle dit « Pas de connexion » et propose de réessayer. |

## Release 4 : s'il reste du temps

Chaque story concerne un membre, sauf indication contraire.

| ID | Étape | Groupe | Story | Terminé quand |
|---|---|---|---|---|
| ROOM-6 | Entrer dans ma pièce | Matthieu | Je veux explorer ma pièce en 3D, pour qu'elle paraisse plus réelle. | Les mêmes objets ouvrent les mêmes pages qu'en 2D. |
| ROOM-7 | Me déplacer | B | Version mobile : Je veux un menu où les catégories tournent en orbite comme des planètes, pour naviguer de façon plus amusante. | Chaque planète est un vrai lien. Le mouvement s'arrête pour les membres qui préfèrent moins d'animations. |
| CONT-9 | Ajouter un contenu | D | Je veux créer ma propre catégorie dans le coffre au trésor, pour partager d'autres passions. | La catégorie a un nom et utilise les champs communs. |
| VISIT-6 | Ouvrir une pièce | B | En tant que visiteur, je veux voir une pièce publique sans compte, pour découvrir le site avant de m'inscrire. | Seules les pièces publiques s'ouvrent, en lecture seule. |

# 4. Comment dessiner la carte

## 4.1 Avant de dessiner

1. Utilise l'équipe 42AI dans Figma pour dessiner les tableaux.
2. Charge les skills `figma-create-new-file`, `figma-use` et `figma-use-figjam`, avec ses références sur les sections, les stickies, les formes, le texte, les couleurs et les positions.
3. Si un tableau existe déjà dans une langue, lis-le avec `get_figjam` et mets-le à jour au lieu d'en créer un autre dans cette langue. Mets à jour les ✅ depuis ce doc (§4.2). Ne supprime jamais un sticky qui n'est pas dans ce doc : il vient peut-être d'un coéquipier. Signale-le dans ton compte rendu.
4. Sinon, crée un fichier **FigJam** nommé `Showcase Room - User Story Map` pour le tableau anglais, ou `Showcase Room - User Story Map (FR)` pour le tableau français.

## 4.2 Ce que devient chaque élément

Il y a **deux tableaux** : un [en anglais](https://www.figma.com/board/cuVwovaLS4oiSva7a0YfSb) et un [en français](https://www.figma.com/board/5db5qSzm4sVxK9Y0tLMRP7). Le tableau français est la traduction du tableau anglais : s'ils diffèrent, le tableau anglais fait foi, et le français est corrigé.

| Élément | Objet FigJam | Couleur | Texte |
|---|---|---|---|
| Titre | Texte, en haut à gauche | Par défaut | `Showcase Room - User Story Map` |
| Légende | Du texte et un exemple de chaque élément, à droite du titre | La même que l'élément | Le nom de l'élément |
| Activité (§2) | Rectangle avec texte, aussi large que toutes ses étapes | Bleu | Le nom de l'activité, sans son code |
| Étape (§2) | Rectangle avec texte, 240 px de large | Bleu clair | Le nom de l'étape |
| Release (§3) | Section, aussi large que toute la carte | 1 : vert clair, 2 : jaune clair, 3 : orange clair, 4 : gris clair | `Release 1 - v1: the four pages`, et ainsi de suite |
| Story du groupe A | Sticky carré | Violet `#D3BDFF` | L'ID sur la première ligne, puis la story |
| Story du groupe B | Sticky carré | Bleu `#A8DAFF` | L'ID sur la première ligne, puis la story |
| Story du groupe C | Sticky carré | Vert `#B3EFBD` | L'ID sur la première ligne, puis la story |
| Story du groupe D | Sticky carré | Jaune `#FFE299` | L'ID sur la première ligne, puis la story |
| Story de la pièce en 3D (ROOM-6, sans groupe) | Sticky carré | Gris `#E6E6E6` | L'ID sur la première ligne, puis la story |

- Copie les textes mot pour mot : depuis la [version anglaise](user-story-map-building.md) de ce doc pour le tableau anglais, depuis la version française pour le tableau français. N'abrège, ne reformule, n'ajoute et ne fusionne aucune story.
- La table donne les textes du tableau anglais. Les deux tableaux ont les mêmes éléments, les mêmes ID, les mêmes couleurs, la même mise en page et les mêmes ✅.
- La couleur d'un sticky montre le groupe de sa story (la colonne Groupe du §3). Les couleurs sont proches de celles des labels `group:` sur GitHub.
- **Terminé** : sur les tableaux, un ✅ se met devant le texte, avec le numéro de la pull request pour une story : par exemple `✅ PROF-1 #110` ou `✅ Gérer mon avatar`. Ajoute un exemple à la légende, sur un sticky blanc, parce qu'il peut aller avec n'importe quel groupe.
    - Une story reçoit son ✅ quand tout ce que dit son « Terminé quand » marche sur `main`.
    - Une étape reçoit son ✅ quand toutes ses stories en ont un. Les stories de la release 4 ne comptent pas, parce qu'elles sont optionnelles.
    - Les ✅ se mettent d'abord dans ce doc, à côté de l'ID au §3 et à côté de l'étape au §2, dans les deux langues. Ils sont ensuite copiés sur les deux tableaux. Dans ce doc et sur les tableaux, le numéro d'une story est un lien vers sa pull request.
- Prends les couleurs dans les palettes FigJam du skill. Cache l'auteur sur les stickies.
- Pas de flèches : c'est la position qui donne le sens.

## 4.3 Mise en page

```text
Titre                            Légende
[ Activité 1                 ]  [ Activité 2        ]  ...
[ Étape ] [ Étape ] [ Étape ]   [ Étape ] [ Étape ]    ...
+- Release 1 -------------------------------------------+
| story    story                 story                  |
| story                          story                  |
+- Release 2 -------------------------------------------+
|          story    story                 story         |
+-------------------------------------------------------+
```

- **Colonnes** : une par étape, dans l'ordre du §2, de gauche à droite. 240 px de large, 24 px entre deux étapes, 72 px entre deux activités.
- **Lignes** : les activités, les étapes, puis les releases 1 à 4 de haut en bas.
- **Stories** : chacune va dans la colonne de son étape et dans la section de sa release. Plusieurs stories au même endroit sont empilées de haut en bas, dans l'ordre de leur ID, à 24 px d'écart.
- **Les places vides** restent vides : la plupart des étapes n'ont pas de story dans certaines releases.
- **Hauteur d'une release** : la plus haute pile qu'elle contient, plus 64 px au-dessus et en dessous. Les stickies grandissent avec leur texte : crée-les tous, lis leur hauteur réelle, puis place-les.
- Dans une section, les positions partent du coin de la section. Ajoute d'abord le sticky à la section, puis fixe sa position, pour qu'il reste aligné avec son étape.

Dessine dans cet ordre : les activités et les étapes, puis une release à la fois, puis le titre et la légende.

## 4.4 Vérifier les tableaux

Relis chaque tableau avec `get_figjam`, et regarde une capture d'écran de chaque release. Un tableau est prêt quand :

- [ ] Il a 11 activités, 37 étapes et 64 stories : 11 dans la release 1, 29 dans la release 2, 20 dans la release 3 et 4 dans la release 4.
- [ ] Chaque ID du §3 y est exactement une fois.
- [ ] Chaque sticky est sous son étape et dans sa release, et a la couleur de son groupe.
- [ ] Chaque étape avec un ✅ a un ✅ sur toutes ses stories des releases 1 à 3, et chaque étape dont toutes ces stories sont terminées a son ✅.
- [ ] Le tableau français a les mêmes stories et les mêmes ✅ que le tableau anglais.
- [ ] Aucun sticky n'en recouvre un autre ni ne sort de sa section, et tous les textes sont lisibles.

Donne ensuite les liens des tableaux, et signale tout ce qui manque ou diffère de ce doc.
