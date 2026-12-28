import { Module } from '@nestjs/common';
import { ContentsController } from './contents.controller';
import { ContentsService } from './contents.service';
import { FilesController } from './files.controller';
import { FilesService } from './files.service';

/**
 * Content feature. Owner: D (Samira). File upload (issue #6) and contents (issue #44).
 * PrismaService, APP_CONFIG and AppEventsService are global, so nothing else needs importing.
 */
@Module({
  controllers: [FilesController, ContentsController],
  providers: [FilesService, ContentsService],
})
export class ContentModule {}
