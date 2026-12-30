[English](GDPR-specs.md) · **Français** (traduction : la version anglaise fait foi)

# À quoi sert ce document

Les specs du module RGPD : ce que deviennent les données d'un membre quand il les demande ou supprime son compte. Les stories sont ACCOUNT-6 à ACCOUNT-10 de la [user story map](user-story-map-building.fr.md). Pour l'instant, ce document ne couvre que les messages du chat d'un compte supprimé.

# Messages du chat d'un compte supprimé

**Statut : pas encore décidé.** L'équipe décide à la [réunion du 2027-01-XX](https://github.com/Komorebi-32/Transcendance/wiki/R%C3%A9union-2027%E2%80%9001%E2%80%90XX).

## Les deux options

| | Supprimer | Garder sous « Utilisateur supprimé » |
|---|---|---|
| **Pour le membre qui part** | Rien ne reste | Ses textes restent |
| **Pour l'ami** | Perd ce côté de la conversation | Garde toute la conversation |
| **Travail** | Simple : les lignes sont supprimées avec l'utilisateur | Plus long : `sender_id` et `recipient_id` doivent accepter une valeur vide, et le chat doit gérer un ami qui n'existe plus |

## Proposition : supprimer

La plupart des grandes apps de chat gardent les messages, donc la suppression est moins courante. Elle reste la proposition, pour deux raisons :

- Elle est plus simple à construire et à expliquer à l'évaluation.
- Elle correspond à ACCOUNT-10 : « rien sur moi ne reste sur le site ».

Le coût est que l'ami perd des messages. L'email de confirmation devrait donc prévenir le membre avant qu'il ouvre le lien.

Si l'équipe préfère garder les messages, ACCOUNT-10 doit changer, parce que sa promesse ne serait plus vraie.
