[English](0006-accounts-and-room-access.md) · **Français** (traduction : la version anglaise fait foi)

# 0006 — Comptes et accès aux pièces

- Statut : Acceptée
- Date : 2026-12-29
- Responsable : groupe B, Identité, kit UI et pièce (Benjamin)

## Contexte

Lister tout ce qu'un utilisateur peut faire, pour la User Story Map ([issue 101](https://github.com/Komorebi-32/Transcendance/issues/101)), a soulevé quatre questions sur les comptes. L'une était déjà ouverte dans le schéma de la base de données : les personnes sans compte peuvent-elles voir une pièce publique ?

## Décision

- **Il faut un compte pour voir une pièce**, même publique. « Publique » veut dire tous les membres. Les visiteurs sans compte viendront plus tard, s'il reste du temps.
- **Un membre qui a oublié son mot de passe peut en choisir un nouveau**, avec un lien envoyé par email.
- **La 2FA vient avec des codes de récupération**, pour les membres qui perdent leur téléphone.
- **Un compte 42 ne peut pas être lié à un compte email existant.**

## Pourquoi

- **Compte nécessaire :** une seule règle pour toutes les pièces, tous les contenus et tous les fichiers. L'accès des visiteurs ajouterait un deuxième type d'utilisateur à concevoir et à tester.
- **Mot de passe oublié :** le sujet ne le demande pas, mais sans lui, un mot de passe oublié veut dire une pièce perdue.
- **Codes de récupération :** sans eux, un téléphone perdu bloque l'accès du membre à son compte.
- **Pas de liaison :** le sujet demande seulement une connexion avec OAuth 2.0. La liaison ajouterait des écrans et des contrôles de sécurité sans point en plus.

## Conséquences

- Chaque route qui envoie une pièce, ses contenus ou ses fichiers demande un membre connecté. Les pages ouvertes à tous sont l'accueil, avec ses écrans de connexion, la Politique de confidentialité et les Conditions d'utilisation.
- La première connexion 42 crée un compte. Si l'email en a déjà un, la connexion est refusée, avec un message qui demande de se connecter avec le mot de passe.
- Deux tables s'ajoutent au schéma B : `password_resets` et `recovery_codes` ([database_schema.fr.md](../database_schema.fr.md) §4). Elles appartiennent au groupe B.
- Le site doit pouvoir envoyer des emails pour le mot de passe oublié, comme pour le RGPD. Les groupes B et D partagent ce besoin.
- Le mot de passe oublié et les codes de récupération ne sont pas encore dans les estimations de charge ([modules_and_workload.fr.md](../modules_and_workload.fr.md) §5).
