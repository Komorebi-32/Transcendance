**English** · [Français](realtime.fr.md)

# Real-time contract (WebSocket)

_Owner: group C, Social (Amandine)_

Every WebSocket event of the app: its payload and who receives it. The types live in `packages/shared/src/ws-events.ts`.

## Presence

**Status:** planned (issue #42)

A member is **online** while at least one of their Socket.IO connections is open. Several tabs count as one member. Presence is kept in the API's memory: it is rebuilt when clients reconnect after a restart.

| Event            | Direction       | Payload                                 | Who receives it / when                                                |
| ---------------- | --------------- | --------------------------------------- | --------------------------------------------------------------------- |
| `friend.online`  | server → client | `{ userId: Uuid }`                      | Accepted friends, when the member's first connection opens            |
| `friend.offline` | server → client | `{ userId: Uuid }`                      | Accepted friends, when the member's last connection closes            |
| `presence.list`  | client → server | nothing; ack: `Ack<{ userIds: Uuid[] }>` | The caller gets the friends who are online now, on connect or reconnect |

**Rules**

- Only accepted friends learn that a member is online.
- The server takes the user id from the session, never from a value sent by the client.
- A connection without a valid session is closed.

**Temporary:** until group B's session check exists, development trusts a `userId` sent at connection, and production refuses every connection.
