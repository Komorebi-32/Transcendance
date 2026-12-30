import { Module } from '@nestjs/common';
import { ProfilesController } from './profiles.controller';
import { ProfilesService } from './profiles.service';
import { RealtimeGateway } from './realtime.gateway';

@Module({
  controllers: [ProfilesController],
  providers: [ProfilesService, RealtimeGateway],
})
export class SocialModule {}
