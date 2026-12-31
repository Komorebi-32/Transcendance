import { Module } from '@nestjs/common';
import { ProfilesController } from './profiles.controller';
import { ProfilesService } from './profiles.service';
import { RealtimeGateway } from './realtime.gateway';
import { PresenceService } from './presence.service';
import { FriendshipService } from './friendship.service';

@Module({
  controllers: [ProfilesController],
  providers: [ProfilesService, RealtimeGateway, PresenceService, FriendshipService],
})
export class SocialModule {}
