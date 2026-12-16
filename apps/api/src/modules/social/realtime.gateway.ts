import { Logger } from '@nestjs/common';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import type { ClientToServerEvents, ServerToClientEvents } from '@ft/shared';


@WebSocketGateway()
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {

  @WebSocketServer()
  server!: Server<ClientToServerEvents, ServerToClientEvents>;

  private readonly logger = new Logger(RealtimeGateway.name);

  // Called by NestJS each time a client opens a connection
  handleConnection(client: Socket): void {
    this.logger.log(`connected: ${client.id}`);
  }

  // Called by NestJS each time a client connection closes
  handleDisconnect(client: Socket): void {
    this.logger.log(`disconnected: ${client.id}`);
  }
}
