import { Module } from '@nestjs/common';
import { FilesController } from './files.controller';
import { FilesService } from './files.service';

/**
 * Content feature. Owner: D (Samira). For now: file upload (issue #6).
 * PrismaService and APP_CONFIG are global, so nothing else needs importing.
 */
@Module({
  controllers: [FilesController],
  providers: [FilesService],
})
export class ContentModule {}
