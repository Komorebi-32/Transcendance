import { Injectable, Logger } from '@nestjs/common';
//import type { Server, Socket } from 'socket.io';
import type {
  //ClientToServerEvents,
  //ServerToClientEvents,
  Uuid,
} from '@ft/shared';
import { FriendshipService } from './friendship.service';

//Determines whether a user has just logged in => Allows their friends to be notified
//If a user has multiple connections (Websockets), identify the last one to notify their friends that they are offline.

@Injectable()
export class PresenceService {
  private readonly logger = new Logger(PresenceService.name);
  private readonly sockets = new Map<Uuid, Set<string>>();

  constructor(private readonly friendships: FriendshipService) {}

  // return true if the user has just come online
  add(userId: Uuid, socketId: string): boolean {
    const ids = this.sockets.get(userId) ?? new Set<string>();
    const wasOffline = ids.size === 0;
    ids.add(socketId);
    this.sockets.set(userId, ids);
    return wasOffline;
  }

  // return true if the user has just come offline
  remove(userId: Uuid, socketId: string): boolean {
    const ids = this.sockets.get(userId);
    if (!ids?.delete(socketId) || ids.size > 0) return false;
    this.sockets.delete(userId);
    return true;
  }

  isOnline(userId: Uuid): boolean {
    return this.sockets.has(userId);
  }
}
