import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import {
  CreateNoteSchema,
  PageQuerySchema,
  UuidSchema,
  type CreateNote,
  type Note,
  type NotePage,
  type PageQuery,
  type Uuid,
} from '@ft/shared';
import { ZodValidationPipe } from '../../common/validation/zod-validation.pipe';
import { NotesService } from './notes.service';

/**
 * EXAMPLE feature (adding-a-feature.md): the HTTP routes of notes, under /api/notes.
 * Each input is checked with its shared schema before the handler runs: an invalid
 * one never reaches the service, it becomes a 400 validation_failed with field details.
 */
@Controller('notes')
export class NotesController {
  constructor(private readonly notes: NotesService) {}

  @Get()
  list(@Query(new ZodValidationPipe(PageQuerySchema)) query: PageQuery): Promise<NotePage> {
    return this.notes.list(query);
  }

  @Get(':id')
  get(@Param('id', new ZodValidationPipe(UuidSchema)) id: Uuid): Promise<Note> {
    return this.notes.get(id);
  }

  @Post() // 201 Created by default
  create(@Body(new ZodValidationPipe(CreateNoteSchema)) body: CreateNote): Promise<Note> {
    return this.notes.create(body);
  }
}
