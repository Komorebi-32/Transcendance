import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { ApiErrorSchema, FILE_MAX_SIZE, UploadedFileSchema } from '@ft/shared';
import { configureApp } from '../../app.setup';
import { APP_CONFIG } from '../../common/config/app-config';
import { PrismaService } from '../../common/prisma/prisma.service';
import { FilesController } from './files.controller';
import { FilesService } from './files.service';

/**
 * HTTP tests of POST, GET and DELETE /api/files. The real controller, upload
 * limits and error filter run; the database is replaced by in-memory data and
 * the files go to a temporary folder, so the tests need no Postgres.
 */

/** The demo member who owns the files until login exists. */
const ADA = { id: '0193b5d4-0000-7000-8000-00000000ada0', email: 'ada@example.com' };

/** Another member, whose room visibility changes from test to test. */
const BAO = '0193b5d4-0000-7000-8000-000000000ba0';

/** A visibility for Bao's room, whether Ada is Bao's friend, Bao's avatar, and a content's file. */
const world = { visibility: 'public', friends: false, avatarFileId: '', contentFileId: '' };

/** One row of the files table, as the service writes it. */
interface FileRow {
  id: string;
  ownerId: string;
  mimeType: string;
  size: number;
  storagePath: string;
  checksum: string;
}

/** The few Prisma calls the files service makes, on an array. */
function fakePrisma(rows: FileRow[]) {
  return {
    user: {
      findUnique: async ({ where }: { where: { email: string } }) =>
        where.email === ADA.email ? ADA : null,
      count: async ({ where }: { where: { avatarFileId: string } }) =>
        where.avatarFileId === world.avatarFileId ? 1 : 0,
    },
    file: {
      create: async ({ data }: { data: Omit<FileRow, 'id'> }) => {
        const row = { id: crypto.randomUUID(), ...data };
        rows.push(row);
        return row;
      },
      findUnique: async ({ where }: { where: { id: string } }) =>
        rows.find((row) => row.id === where.id) ?? null,
      delete: async ({ where }: { where: { id: string } }) =>
        rows.splice(
          rows.findIndex((row) => row.id === where.id),
          1,
        )[0],
    },
    content: {
      count: async ({ where }: { where: { fileId: string } }) =>
        where.fileId === world.contentFileId ? 1 : 0,
    },
    room: {
      findUnique: async ({ where }: { where: { ownerId: string } }) =>
        where.ownerId === BAO ? { ownerId: BAO, visibility: world.visibility } : null,
    },
    friendship: {
      findFirst: async () => (world.friends ? { status: 'accepted' } : null),
    },
  };
}

/** A real 1×1 PNG image: the API reads the content, not the name. */
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
);

/** The start of a GIF image: a type the API refuses. */
const GIF = Buffer.from('GIF89a\x01\x00\x01\x00\x00\x00\x00;', 'latin1');

describe('/api/files', () => {
  let app: INestApplication;
  let url: string;
  let dir: string;
  const rows: FileRow[] = [];

  beforeAll(async () => {
    dir = await mkdtemp(join(tmpdir(), 'uploads-test-'));
    const moduleRef = await Test.createTestingModule({
      controllers: [FilesController],
      providers: [
        FilesService,
        { provide: PrismaService, useValue: fakePrisma(rows) },
        { provide: APP_CONFIG, useValue: { uploadDir: dir } },
      ],
    }).compile();
    app = moduleRef.createNestApplication({ logger: false });
    configureApp(app); // the same /api prefix and error filter as main.ts
    await app.listen(0); // any free port
    url = `${await app.getUrl()}/api/files`;
  });

  afterAll(async () => {
    await app.close();
    await rm(dir, { recursive: true, force: true });
  });

  beforeEach(async () => {
    rows.splice(0, rows.length);
    await rm(dir, { recursive: true, force: true });
    Object.assign(world, {
      visibility: 'public',
      friends: false,
      avatarFileId: '',
      contentFileId: '',
    });
  });

  /** Sends one file the way the upload field does: a form with a "file" part. */
  const upload = (bytes: Buffer, type: string, name: string) => {
    const form = new FormData();
    form.append('file', new Blob([new Uint8Array(bytes)], { type }), name);
    return fetch(url, { method: 'POST', body: form });
  };

  it('stores a PNG under a generated name and returns its id', async () => {
    const res = await upload(PNG, 'image/png', 'photo.png');
    expect(res.status).toBe(201);
    const { id } = UploadedFileSchema.parse(await res.json());
    expect(rows).toEqual([
      expect.objectContaining({ id, ownerId: ADA.id, mimeType: 'image/png', size: PNG.length }),
    ]);
    const [row] = rows;
    expect(row?.storagePath).not.toContain('photo');
    expect(await readFile(join(dir, row?.storagePath ?? ''))).toEqual(PNG);
  });

  it('refuses a file over the size limit with a 413, and saves nothing', async () => {
    const big = Buffer.concat([PNG, Buffer.alloc(FILE_MAX_SIZE)]);
    const res = await upload(big, 'image/png', 'big.png');
    expect(res.status).toBe(413);
    expect(ApiErrorSchema.parse(await res.json()).code).toBe('payload_too_large');
    expect(rows).toHaveLength(0);
  });

  it('refuses a GIF renamed as a PNG with a 415, and saves nothing', async () => {
    const res = await upload(GIF, 'image/png', 'fake.png');
    expect(res.status).toBe(415);
    expect(ApiErrorSchema.parse(await res.json()).code).toBe('unsupported_media_type');
    expect(rows).toHaveLength(0);
    expect(await readdir(dir).catch(() => [])).toEqual([]);
  });

  it('refuses a request without a file with a 400, and saves nothing', async () => {
    const res = await fetch(url, { method: 'POST', body: new FormData() });
    expect(res.status).toBe(400);
    expect(ApiErrorSchema.parse(await res.json()).code).toBe('validation_failed');
    expect(rows).toHaveLength(0);
  });

  /** Puts a PNG on disk and in the table, owned by `ownerId`, and returns its id. */
  const stored = async (ownerId: string) => {
    const row = {
      id: crypto.randomUUID(),
      ownerId,
      mimeType: 'image/png',
      size: PNG.length,
      storagePath: crypto.randomUUID(),
      checksum: 'unused',
    };
    rows.push(row);
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, row.storagePath), PNG);
    return row.id;
  };

  it('sends back an own file with its type', async () => {
    const res = await fetch(`${url}/${await stored(ADA.id)}`);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/png');
    expect(Buffer.from(await res.arrayBuffer())).toEqual(PNG);
  });

  it('refuses an id that is not a UUID with a 400', async () => {
    const res = await fetch(`${url}/..%2F..%2Fetc%2Fpasswd`);
    expect(res.status).toBe(400);
    expect(ApiErrorSchema.parse(await res.json()).code).toBe('validation_failed');
  });

  it('answers 404 for an unknown file', async () => {
    const res = await fetch(`${url}/${crypto.randomUUID()}`);
    expect(res.status).toBe(404);
    expect(ApiErrorSchema.parse(await res.json()).code).toBe('not_found');
  });

  it('answers 403 when the room showing the file is private', async () => {
    world.visibility = 'private';
    const res = await fetch(`${url}/${await stored(BAO)}`);
    expect(res.status).toBe(403);
    expect(ApiErrorSchema.parse(await res.json()).code).toBe('forbidden');
  });

  it('shows an avatar to everyone, even when the room is private', async () => {
    world.visibility = 'private';
    world.avatarFileId = await stored(BAO);
    expect((await fetch(`${url}/${world.avatarFileId}`)).status).toBe(200);
  });

  it('lets only friends see a file of a friends-only room', async () => {
    world.visibility = 'friends_only';
    const id = await stored(BAO);
    expect((await fetch(`${url}/${id}`)).status).toBe(403);
    world.friends = true;
    expect((await fetch(`${url}/${id}`)).status).toBe(200);
  });

  it('deletes an own file: its row and the file on disk', async () => {
    const id = await stored(ADA.id);
    const res = await fetch(`${url}/${id}`, { method: 'DELETE' });
    expect(res.status).toBe(204);
    expect(rows).toHaveLength(0);
    expect(await readdir(dir)).toEqual([]);
  });

  it('deletes a former avatar, but keeps it when a content shows it', async () => {
    const files = app.get(FilesService);
    const oldFileId = await stored(ADA.id);
    world.contentFileId = oldFileId;
    await files.removeOldAvatar({ oldFileId });
    expect(rows).toHaveLength(1);
    world.contentFileId = '';
    await files.removeOldAvatar({ oldFileId });
    expect(rows).toHaveLength(0);
  });

  it('refuses to delete with an id that is not a UUID', async () => {
    const res = await fetch(`${url}/abc`, { method: 'DELETE' });
    expect(res.status).toBe(400);
    expect(ApiErrorSchema.parse(await res.json()).code).toBe('validation_failed');
  });

  it('answers 404 when deleting an unknown file', async () => {
    const res = await fetch(`${url}/${crypto.randomUUID()}`, { method: 'DELETE' });
    expect(res.status).toBe(404);
    expect(ApiErrorSchema.parse(await res.json()).code).toBe('not_found');
  });

  it("refuses to delete another member's file, and keeps it", async () => {
    const id = await stored(BAO);
    const res = await fetch(`${url}/${id}`, { method: 'DELETE' });
    expect(res.status).toBe(403);
    expect(ApiErrorSchema.parse(await res.json()).code).toBe('forbidden');
    expect(rows).toHaveLength(1);
    expect(await readdir(dir)).toHaveLength(1);
  });
});
