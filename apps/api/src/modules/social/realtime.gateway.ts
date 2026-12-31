import { Logger } from '@nestjs/common';
import {
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import type {
  Ack,
  ClientToServerEvents,
  PresenceList,
  ServerToClientEvents,
  Uuid,
} from '@ft/shared';
import { FriendshipService } from './friendship.service';
import { PresenceService } from './presence.service';
import { getUserId } from './socket.user';

@WebSocketGateway()
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server<ClientToServerEvents, ServerToClientEvents>;

  private readonly logger = new Logger(RealtimeGateway.name);

  constructor(
    private readonly presence: PresenceService,
    private readonly friendships: FriendshipService,
  ) {}

  // Called by NestJS each time a client opens a connection
  async handleConnection(client: Socket): Promise<void> {
    const userId = getUserId(client);
    if (!userId) {
      client.disconnect(true);
      return;
    }
    client.data.userId = userId;
    // One Socket.IO room per member, shared by all their connections
    void client.join(`user:${userId}`);
    if (this.presence.add(userId, client.id)) await this.notifyFriends(userId, true);
  }

  // Called by NestJS each time a client connection closes
  async handleDisconnect(client: Socket): Promise<void> {
    const userId: Uuid | undefined = client.data.userId;
    if (userId && this.presence.remove(userId, client.id)) {
      await this.notifyFriends(userId, false);
    }
  }

  @SubscribeMessage('presence.list')
  async listOnlineFriends(@ConnectedSocket() client: Socket): Promise<Ack<PresenceList>> {
    try {
      const friendIds = await this.friendships.getFriendIds(client.data.userId);
      const userIds = friendIds.filter((id) => this.presence.isOnline(id));
      return { ok: true, data: { userIds } };
    } catch (error) {
      this.logger.error('Presence: unable to list online friends', error);
      const message = 'Could not list online friends';
      return { ok: false, error: { statusCode: 500, code: 'internal', message } };
    }
  }

  private async notifyFriends(userId: Uuid, online: boolean): Promise<void> {
    try {
      const friendIds = await this.friendships.getFriendIds(userId);
      // The state changed during the query: a newer notification handles it
      if (this.presence.isOnline(userId) !== online) return;
      if (friendIds.length === 0) return;
      const rooms = friendIds.map((id) => `user:${id}`);
      this.server.to(rooms).emit(online ? 'friend.online' : 'friend.offline', { userId });
    } catch (error) {
      this.logger.error(`Presence: unable to notify the friends of ${userId}`, error);
    }
  }
}
