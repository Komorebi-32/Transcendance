import { Injectable } from '@nestjs/common';
import type { CreateNote, Note, NotePage, PageQuery, Uuid } from '@ft/shared';
import { ApiException } from '../../common/errors/api.exception';
import { AppEventsService } from '../../common/events/app-events.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import type { Note as NoteRow } from '../../generated/prisma/client';

/**
 * EXAMPLE feature (adding-a-feature.md): the business logic of notes.
 * The service talks to the database; the controller only handles HTTP.
 */
@Injectable()
export class NotesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: AppEventsService,
  ) {}

  /** One page of notes, newest first, and the total count for the page links. */
  async list({ page, pageSize }: PageQuery): Promise<NotePage> {
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.note.findMany({
        // id breaks ties, so two notes from the same millisecond keep a stable order
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.note.count(),
    ]);
    return { items: rows.map(toNote), page, pageSize, total };
  }

  async get(id: Uuid): Promise<Note> {
    const row = await this.prisma.note.findUnique({ where: { id } });
    if (!row) throw new ApiException('not_found', `Note ${id} not found`);
    return toNote(row);
  }

  async create({ text }: CreateNote): Promise<Note> {
    const row = await this.prisma.note.create({ data: { text } });
    this.events.emit('note.created', { note: row }); // only once it is saved
    return toNote(row);
  }
}

/** Database row → API shape: the Date becomes an ISO string (decision 0003). */
function toNote(row: NoteRow): Note {
  return { id: row.id, text: row.text, createdAt: row.createdAt.toISOString() };
}
