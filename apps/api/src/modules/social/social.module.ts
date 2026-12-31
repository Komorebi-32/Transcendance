import { Module } from '@nestjs/common';
import { RealtimeGateway } from './realtime.gateway';
import { PresenceService } from './presence.service';
import { FriendshipService } from './friendship.service';

@Module({
  providers: [RealtimeGateway, PresenceService, FriendshipService],
})
export class SocialModule {}
