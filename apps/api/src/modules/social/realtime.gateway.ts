// The Gateway is the NestJS component responsible for handling real-time connections.

// Logger allows us to display information in the application logs.
// import = Allows us to import an element from another module.
// We import the Logger class.
// The NestJS package where Logger is defined is '@nestjs/common'.
import { Logger } from '@nestjs/common'; // = I want to use the logger class from the package @nestjs/common
import {
  OnGatewayConnection, // Similar to an abstract interface in C++ = requires handleConnection() to be implemented.
  OnGatewayDisconnect, // Same principle = requires handleDisconnect() to be implemented.
  WebSocketGateway, // Decorator = declares a class as a WebSocket Gateway.
  WebSocketServer, // Decorator = injects the reference to the Socket.IO server associated with this Gateway.
} from '@nestjs/websockets';

// Two types: Server and Socket.
// Server = Represents the Socket.IO server. It can emit events, listen to events, and communicate with clients.
// Socket = Represents an individual client connection. Unlike the server, it only represents one connected client.
import type { Server, Socket } from 'socket.io';

// We import two types from our shared package (OUR OWN FILE).
import type { ClientToServerEvents, ServerToClientEvents } from '@ft/shared';

@WebSocketGateway() // Marks this class as a WebSocket Gateway.
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  // Declares our RealtimeGateway class and requires it to implement both OnGatewayConnection and OnGatewayDisconnect.
  @WebSocketServer()
  server!: Server<ClientToServerEvents, ServerToClientEvents>;

  private readonly logger = new Logger(RealtimeGateway.name);

  handleConnection(client: Socket): void {
    this.logger.log(`connected: ${client.id}`);
  }

  handleDisconnect(client: Socket): void {
    this.logger.log(`disconnected: ${client.id}`);
  }
}
