import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { io, type Socket } from 'socket.io-client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { configureApp } from '../../app.setup';
import { RealtimeGateway } from './realtime.gateway';
import { FriendshipService } from './friendship.service';
import { PresenceService } from './presence.service';

/** The gateway accepts Socket.IO connections at /socket.io, as the proxy expects. */
describe('RealtimeGateway', () => {
  let app: INestApplication;
  let url: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        RealtimeGateway,
        PresenceService,
        { provide: FriendshipService, useValue: { getFriendIds: async () => [] } },
      ],
    }).compile();
    app = moduleRef.createNestApplication({ logger: false });
    configureApp(app);
    await app.listen(0);
    url = await app.getUrl();
  });

  afterAll(() => app.close());

  it('accepts a connection', async () => {
    const client: Socket = io(url, {
      transports: ['websocket'],
      reconnection: false,
      auth: { userId: '0193b5d4-0000-7000-8000-000000000001' },
    });
    await new Promise<void>((resolve, reject) => {
      client.on('connect', () => resolve());
      client.on('connect_error', (error) => reject(error));
    });
    expect(client.connected).toBe(true);
    client.disconnect();
  });
  it('disconnects a client without a user', async () => {
    const client: Socket = io(url, { transports: ['websocket'], reconnection: false });
    const reason = await new Promise<string>((resolve) => client.on('disconnect', resolve));
    expect(reason).toBe('io server disconnect');
  });
});
