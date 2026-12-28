import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiErrorSchema, ContentSchema } from '@ft/shared';
import { configureApp } from '../../app.setup';
import { AppEventsService } from '../../common/events/app-events.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import { ContentsController } from './contents.controller';
import { ContentsService } from './contents.service';

/**
 * HTTP tests of POST /api/contents. The real controller, validation and error
 * filter run; the database is replaced by in-memory data, so the tests need no
 * Postgres. Every success is checked against ContentSchema.
 */

/** The demo member who owns the contents until login exists, and her room. */
const ADA = { id: '0193b5d4-0000-7000-8000-00000000ada0', email: 'ada@example.com' };
const ADA_ROOM = '0193b5d4-0000-7000-8000-0000000a0000';

/** A file of Ada, and a file of another member. */
const ADA_FILE = { id: '0193b5d4-0000-7000-8000-0000000f0001', ownerId: ADA.id };
const BAO_FILE = { id: '0193b5d4-0000-7000-8000-0000000f0002', ownerId: 'someone-else' };

/** The few Prisma calls the contents service makes, on an array. */
function fakePrisma(rows: object[]) {
  return {
    user: {
      findUnique: async ({ where }: { where: { email: string } }) =>
        where.email === ADA.email ? ADA : null,
    },
    file: {
      findUnique: async ({ where }: { where: { id: string } }) =>
        [ADA_FILE, BAO_FILE].find((file) => file.id === where.id) ?? null,
    },
    room: {
      findUnique: async ({ where }: { where: { ownerId: string } }) =>
        where.ownerId === ADA.id ? { id: ADA_ROOM, ownerId: ADA.id } : null,
    },
    content: {
      create: async ({ data }: { data: Record<string, unknown> }) => {
        const now = new Date();
        const row = {
          id: crypto.randomUUID(),
          description: null,
          creator: null,
          year: null,
          rating: null,
          fileId: null,
          ...data,
          createdAt: now,
          updatedAt: now,
        };
        rows.push(row);
        return row;
      },
    },
  };
}

describe('POST /api/contents', () => {
  let app: INestApplication;
  let url: string;
  const rows: object[] = [];
  const events = { emit: vi.fn() };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [ContentsController],
      providers: [
        ContentsService,
        { provide: PrismaService, useValue: fakePrisma(rows) },
        { provide: AppEventsService, useValue: events },
      ],
    }).compile();
    app = moduleRef.createNestApplication({ logger: false });
    configureApp(app); // the same /api prefix and error filter as main.ts
    await app.listen(0); // any free port
    url = `${await app.getUrl()}/api/contents`;
  });

  afterAll(() => app.close());

  beforeEach(() => {
    rows.length = 0;
    events.emit.mockClear();
  });

  const post = (body: unknown) =>
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

  it('saves a content of the demo member and announces it', async () => {
    const res = await post({ type: 'book', title: '  Dune  ', rating: 5, details: { pages: 412 } });
    expect(res.status).toBe(201);
    const content = ContentSchema.parse(await res.json());
    expect(content).toMatchObject({ type: 'book', title: 'Dune', rating: 5, ownerId: ADA.id });
    expect(content.type === 'book' && content.details.pages).toBe(412);
    expect(rows).toHaveLength(1);
    expect(events.emit).toHaveBeenCalledWith('content.created', {
      content: expect.objectContaining({ id: content.id, title: 'Dune' }),
      roomId: ADA_ROOM,
      ownerId: ADA.id,
    });
  });

  it('saves empty details when they are left out', async () => {
    const res = await post({ type: 'painting', title: 'Harbour' });
    expect(res.status).toBe(201);
    expect(ContentSchema.parse(await res.json()).details).toEqual({});
  });

  it('accepts a file of the same member', async () => {
    const res = await post({ type: 'photo', title: 'Sunset', fileId: ADA_FILE.id });
    expect(res.status).toBe(201);
    expect(ContentSchema.parse(await res.json()).fileId).toBe(ADA_FILE.id);
  });

  it.each([
    ['an empty title', { type: 'book', title: ' ' }, 'title'],
    [
      'a field of another type',
      { type: 'book', title: 'Dune', details: { medium: 'oil' } },
      'details',
    ],
    ['an unknown type', { type: 'poem', title: 'Ode' }, 'type'],
  ])('refuses %s, with the field in the details, and saves nothing', async (_, body, path) => {
    const res = await post(body);
    expect(res.status).toBe(400);
    const error = ApiErrorSchema.parse(await res.json());
    expect(error.code).toBe('validation_failed');
    expect(error.details?.map((d) => d.path)).toEqual([path]);
    expect(rows).toHaveLength(0);
    expect(events.emit).not.toHaveBeenCalled();
  });

  it.each([
    ['a file of another member', BAO_FILE.id],
    ['a file that does not exist', '0193b5d4-0000-7000-8000-00000000ffff'],
  ])('refuses %s, and saves nothing', async (_, fileId) => {
    const res = await post({ type: 'photo', title: 'Sunset', fileId });
    expect(res.status).toBe(400);
    const error = ApiErrorSchema.parse(await res.json());
    expect(error.code).toBe('validation_failed');
    expect(error.details?.map((d) => d.path)).toEqual(['fileId']);
    expect(rows).toHaveLength(0);
    expect(events.emit).not.toHaveBeenCalled();
  });
});
