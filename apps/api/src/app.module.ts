import { Module } from '@nestjs/common';
import { PrismaModule } from './common/prisma/prisma.module';
import { SystemModule } from './modules/system/system.module';
import { AppEventsModule } from './common/events/app-events.module';
import { AppConfigModule } from './common/config/app-config.module';
import { SocialModule } from './modules/social/social.module';
import { NotesModule } from './modules/notes/notes.module';
import { ContentModule } from './modules/content/content.module';

/**
 * Root module. Each group registers its own feature module here:
 *   A → SystemModule (+ common/ infrastructure), NotesModule (EXAMPLE, temporary)
 *   B → IdentityModule   C → SocialModule   D → ContentModule
 */
@Module({
  imports: [
    AppConfigModule,
    AppEventsModule,
    PrismaModule,
    SystemModule,
    NotesModule,
    SocialModule,
    ContentModule,
  ],
})
export class AppModule {}
