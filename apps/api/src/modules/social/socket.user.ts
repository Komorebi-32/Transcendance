import { UuidSchema, type Uuid } from '@ft/shared';
import type { Socket } from 'socket.io';

/**
 * TEMPORARY : identifies which user is behind a connection. In development, you take the client at their word.
 * In production, you reject everything.
 * To be replaced by the session verification from Group B (Benjamin).
 */
export function getUserId(client: Socket): Uuid | null {
  if (process.env.NODE_ENV === 'production') return null;

  const result = UuidSchema.safeParse(client.handshake.auth.userId);
  return result.success ? result.data : null;
}
