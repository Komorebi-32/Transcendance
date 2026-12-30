import type { Uuid } from '@ft/shared';
import type { Content, Note } from '../../generated/prisma/client';

/**
 * Internal events between the API's modules: one module announces a change, others react.
 * Owner: A (platform); each event belongs to the group that emits it.
 * Contract: documentation/platform/contracts.md, "Live updates".
 *
 * A payload carries what the listeners need, the item plus routing information.
 * It never goes to a browser as is: the WebSocket events in ws-events.ts are separate.
 */
export interface AppEvents {
  /** A content was saved. Emitted by the content module (Samira); broadcast by the social module (Amandine). */
  'content.created': { content: Content; roomId: Uuid; ownerId: Uuid };

  /** A member's avatar changed or was removed. Emitted by the social module (Merve); the content module deletes the old picture. */
  'avatar.replaced': { oldFileId: Uuid };

  /** EXAMPLE feature, temporary: a note was saved. Emitted by the notes module (Merve); no listener yet. */
  'note.created': { note: Note };
}
