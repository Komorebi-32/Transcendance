import { Module } from '@nestjs/common';
import { PrismaModule } from './common/prisma/prisma.module';
import { SystemModule } from './modules/system/system.module';

/**
 * Root module. Each group registers its own feature module here:
 *   A → SystemModule (+ common/ infrastructure)
 *   B → IdentityModule   C → SocialModule   D → ContentModule
 */
@Module({
  imports: [PrismaModule, SystemModule],
})
export class AppModule {}
