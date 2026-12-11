import { Module } from '@nestjs/common';
import { NotesController } from './notes.controller';
import { NotesService } from './notes.service';

/**
 * EXAMPLE feature, "notes". Owner: Merve (platform). Temporary: the reference for
 * documentation/platform/adding-a-feature.md. PrismaService and AppEventsService
 * are global, so nothing else needs importing.
 */
@Module({
  controllers: [NotesController],
  providers: [NotesService],
})
export class NotesModule {}
