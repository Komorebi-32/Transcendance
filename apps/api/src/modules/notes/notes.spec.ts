import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiErrorSchema, NOTE_MAX_LENGTH, NotePageSchema, NoteSchema } from '@ft/shared';
import { configureApp } from '../../app.setup';
import { AppEventsService } from '../../common/events/app-events.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import type { Note as NoteRow } from '../../generated/prisma/client';
import { NotesController } from './notes.controller';
import { NotesService } from './notes.service';

/**
 * EXAMPLE feature: HTTP tests of /api/notes. The real controller, validation and
 * error filter run; only the database is replaced by an in-memory list, so the
 * tests need no Postgres. Every response is checked against its shared schema.
 */

/** The few Prisma calls the notes service makes, on an array. */
function fakePrisma(rows: NoteRow[]) {
  const newestFirst = () =>
    [...rows].sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id.localeCompare(a.id),
    );
  return {
    note: {
      findMany: async ({ skip, take }: { skip: number; take: number }) =>
        newestFirst().slice(skip, skip + take),
      count: async () => rows.length,
      findUnique: async ({ where }: { where: { id: string } }) =>
        rows.find((row) => row.id === where.id) ?? null,
      create: async ({ data }: { data: { text: string } }) => {
        const row = { id: crypto.randomUUID(), text: data.text, createdAt: new Date() };
        rows.push(row);
        return row;
      },
    },
    $transaction: (calls: Promise<unknown>[]) => Promise.all(calls),
  };
}

const OLD = {
  id: '0193b5d4-0000-7000-8000-000000000001',
  text: 'First',
  createdAt: new Date('2026-12-01T10:00:00Z'),
};
const NEW = {
  id: '0193b5d4-0000-7000-8000-000000000002',
  text: 'Second',
  createdAt: new Date('2026-12-02T10:00:00Z'),
};

describe('/api/notes', () => {
  let app: INestApplication;
  let url: string;
  let rows: NoteRow[];
  const events = { emit: vi.fn() };

  beforeAll(async () => {
    rows = [];
    const moduleRef = await Test.createTestingModule({
      controllers: [NotesController],
      providers: [
        NotesService,
        { provide: PrismaService, useValue: fakePrisma(rows) },
        { provide: AppEventsService, useValue: events },
      ],
    }).compile();
    app = moduleRef.createNestApplication({ logger: false });
    configureApp(app); // the same /api prefix and error filter as main.ts
    await app.listen(0); // any free port
    url = `${await app.getUrl()}/api/notes`;
  });

  afterAll(() => app.close());

  beforeEach(() => {
    rows.splice(0, rows.length, { ...OLD }, { ...NEW });
    events.emit.mockClear();
  });

  const post = (body: unknown) =>
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

  it('lists notes newest first, one page at a time', async () => {
    const res = await fetch(`${url}?page=2&pageSize=1`);
    expect(res.status).toBe(200);
    const page = NotePageSchema.parse(await res.json());
    expect(page).toEqual({
      items: [{ id: OLD.id, text: 'First', createdAt: '2026-12-01T10:00:00.000Z' }],
      page: 2,
      pageSize: 1,
      total: 2,
    });
  });

  it('refuses an invalid page query', async () => {
    const res = await fetch(`${url}?pageSize=500`);
    expect(res.status).toBe(400);
    const error = ApiErrorSchema.parse(await res.json());
    expect(error.code).toBe('validation_failed');
    expect(error.details?.[0]?.path).toBe('pageSize');
  });

  it('returns one note', async () => {
    const res = await fetch(`${url}/${NEW.id}`);
    expect(res.status).toBe(200);
    expect(NoteSchema.parse(await res.json()).text).toBe('Second');
  });

  it('returns a 404 in the shared format for a note that does not exist', async () => {
    const res = await fetch(`${url}/0193b5d4-0000-7000-8000-00000000ffff`);
    expect(res.status).toBe(404);
    expect(ApiErrorSchema.parse(await res.json()).code).toBe('not_found');
  });

  it('refuses an id that is not a UUID', async () => {
    const res = await fetch(`${url}/abc`);
    expect(res.status).toBe(400);
    expect(ApiErrorSchema.parse(await res.json()).code).toBe('validation_failed');
  });

  it('creates a note, trimmed, and announces it', async () => {
    const res = await post({ text: '  Hello  ' });
    expect(res.status).toBe(201);
    const note = NoteSchema.parse(await res.json());
    expect(note.text).toBe('Hello');
    expect(rows).toHaveLength(3);
    expect(events.emit).toHaveBeenCalledWith('note.created', {
      note: expect.objectContaining({ id: note.id, text: 'Hello' }),
    });
  });

  it.each([
    ['empty', '   '],
    ['too long', 'x'.repeat(NOTE_MAX_LENGTH + 1)],
  ])('refuses an %s note, with the field in the details, and saves nothing', async (_, text) => {
    const res = await post({ text });
    expect(res.status).toBe(400);
    const error = ApiErrorSchema.parse(await res.json());
    expect(error.code).toBe('validation_failed');
    expect(error.details?.map((d) => d.path)).toEqual(['text']);
    expect(rows).toHaveLength(2);
    expect(events.emit).not.toHaveBeenCalled();
  });
});
