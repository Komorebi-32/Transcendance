[English](0005-Socket-IO.md) · **Français** (traduction : la version anglaise fait foi)

# 0005 — Socket.IO pour la communication en temps réel

- **Statut :** Acceptée
- **Date :** 2026-12-03
- **Responsable :** Groupe C, Social et Documentation (Amandine)

## Contexte

L'application a besoin d'une communication en temps réel entre le backend et les navigateurs connectés.

Cette communication est nécessaire pour les mises à jour en direct, les notifications, la présence des utilisateurs et les autres fonctionnalités sociales.

## Décision

Nous utiliserons `Socket.IO` pour gérer la communication en temps réel.

La couche WebSocket sera gérée par le groupe C (Social).

Les autres groupes annonceront leurs changements via le système d'événements internes (`AppEventsService`). Le groupe C écoutera ces événements et diffusera les mises à jour appropriées aux clients connectés via Socket.IO.

## Pourquoi

`Socket.IO` fournit des fonctionnalités qui facilitent la gestion de la communication en temps réel :

- **`Rooms` (salles) :** permettent de regrouper les utilisateurs, par exemple par salon de discussion, projet ou espace partagé. Les événements peuvent ensuite être envoyés uniquement aux utilisateurs connectés à une salle spécifique.

- **`Targeted broadcasting` (diffusion ciblée) :** permet au serveur d'envoyer des mises à jour à un utilisateur, une salle ou un groupe précis d'utilisateurs connectés, plutôt que de diffuser les informations à tout le monde.

- **`Automatic reconnection` (reconnexion automatique) :** aide les clients à se reconnecter lorsque leur connexion est temporairement interrompue.

- **`Event-based communication` (communication basée sur les événements) :** fournit une manière claire d'échanger des événements nommés entre le serveur et les clients.

Ces fonctionnalités correspondent aux besoins du projet en matière d'interactions sociales, de notifications, de présence des utilisateurs et de communication par salles.

## Conséquences

- Le groupe C est responsable de la gestion des connexions `Socket.IO`, des salles (`Rooms`) et de la diffusion des événements en temps réel.

- Les événements WebSocket et leurs payloads seront définis dans `packages/shared/src/ws-events.ts`.

- Les autres groupes devront utiliser `AppEventsService` pour annoncer les changements concernés au système d'événements internes, au lieu de communiquer directement avec `Socket.IO`.

- Le groupe C écoutera les événements internes et déterminera quels utilisateurs connectés doivent recevoir chaque mise à jour.

- La visibilité des salles et les permissions d'accès (**public, amis ou privé**) devront être vérifiées par le serveur avant l'envoi des mises à jour.

- Les événements WebSocket et les événements internes resteront deux contrats distincts : les événements internes contiendront des informations destinées au serveur, tandis que les événements WebSocket ne contiendront que les données destinées aux clients.
