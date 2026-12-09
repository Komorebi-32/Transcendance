import { Module } from '@nestjs/common';
import { PrismaModule } from './common/prisma/prisma.module';
import { SystemModule } from './modules/system/system.module';
import { AppEventsModule } from './common/events/app-events.module';

/**
 * Root module. Each group registers its own feature module here:
 *   A → SystemModule (+ common/ infrastructure)
 *   B → IdentityModule   C → SocialModule   D → ContentModule
 */
@Module({
  imports: [AppEventsModule, PrismaModule, SystemModule],
})
export class AppModule {}
