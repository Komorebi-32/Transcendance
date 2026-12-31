import type { ApiError } from './errors';
import type { Uuid } from './common';

/**
 * Socket.IO events between the API and the web app.
 * Owner: C (social). Pattern set by A (platform).
 *
 * Naming: `<area>.<name>`, lower case.
 *   - server → client: what happened, in the past tense: `content.created`, `friend.online`
 *   - client → server: what to do, as a verb: `chat.send`, `room.join`
 * Payloads: shared types; the server validates every client payload with its Zod schema.
 *
 * Both maps plug into Socket.IO's generics, so a wrong event name or payload
 * does not compile, on either side:
 *   server: `Server<ClientToServerEvents, ServerToClientEvents>`
 *   client: `Socket<ServerToClientEvents, ClientToServerEvents>`
 */

/** The reply to a client event that asks for one (a Socket.IO acknowledgement). */
export type Ack<T = void> = { ok: true; data: T } | { ok: false; error: ApiError };

export interface FriendPresenceEvent {
  userId: Uuid;
}
/**
 * Events the server sends. Add yours here, e.g.
 *   'content.created': (event: ContentCreatedEvent) => void;
 */
export interface ServerToClientEvents {
  /** An error outside any acknowledgement. Same shape as REST errors. */
  'app.error': (error: ApiError) => void;
  'friend.online': (event: FriendPresenceEvent) => void;
  'friend.offline': (event: FriendPresenceEvent) => void;
}

/**
 * Events the client sends. Add yours here, e.g.
 *   'chat.send': (input: ChatSendInput, ack: (reply: Ack<ChatMessage>) => void) => void;
 */

export interface PresenceList {
  userIds: Uuid[];
}

export interface ClientToServerEvents {
  'presence.list': (ack: (reply: Ack<PresenceList>) => void) => void;
}


