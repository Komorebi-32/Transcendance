[English](realtime.md) · **Français** (traduction : la version anglaise fait foi)

# Contrat temps réel (WebSocket)

_Responsable : groupe C, Social (Amandine)_

Tous les événements WebSocket de l'application : leur contenu et qui les reçoit. Les types sont dans `packages/shared/src/ws-events.ts`.

## Présence

**Statut :** prévu (issue #XX)

Un membre est **en ligne** tant qu'au moins une de ses connexions Socket.IO est ouverte. Plusieurs onglets comptent pour un seul membre. La présence est gardée en mémoire par l'API : elle se reconstruit quand les clients se reconnectent après un redémarrage.

| Événement        | Sens             | Contenu                                 | Qui le reçoit / quand                                                              |
| ---------------- | ---------------- | --------------------------------------- | ---------------------------------------------------------------------------------- |
| `friend.online`  | serveur → client | `{ userId: Uuid }`                      | Les amis acceptés, à l'ouverture de la première connexion du membre                |
| `friend.offline` | serveur → client | `{ userId: Uuid }`                      | Les amis acceptés, à la fermeture de sa dernière connexion                         |
| `presence.list`  | client → serveur | rien ; ack : `Ack<{ userIds: Uuid[] }>` | L'appelant reçoit ses amis en ligne à cet instant, à la connexion ou reconnexion |

**Règles**

- Seuls les amis acceptés apprennent qu'un membre est en ligne.
- Le serveur tire l'identifiant de l'utilisateur de la session, jamais d'une valeur envoyée par le client.
- Une connexion sans session valide est coupée.

**Provisoire :** tant que la vérification de session du groupe B n'existe pas, le développement fait confiance à un `userId` envoyé à la connexion, et la production refuse toute connexion.
