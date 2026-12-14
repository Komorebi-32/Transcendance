import type { ApiError } from './errors';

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

/**
 * Events the server sends. Add yours here, e.g.
 *   'content.created': (event: ContentCreatedEvent) => void;
 */
export interface ServerToClientEvents {
  /** An error outside any acknowledgement. Same shape as REST errors. */
  'app.error': (error: ApiError) => void;

  //'user.online' :
  //'user.offline' :
  //'notification.created' :
  //'content.created' :
  //'content.updated'
  //'chat.message_received' :
  //friend.request_received' :
}

/**
 * Events the client sends. Add yours here, e.g.
 *   'chat.send': (input: ChatSendInput, ack: (reply: Ack<ChatMessage>) => void) => void;
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- group C adds the first events
export interface ClientToServerEvents {

  //'chat.send': (input: ChatSendInput, ack: (reply: Ack<ChatMessage>) => void) => void;

  //'room.join' :
  //'room.leave' :
  //'chat.send' : //maybe not needed
  //'friend.request' :
}
